"""Scarcity checks, public lookup, owner dashboard."""
from __future__ import annotations

import os
import time
from typing import Any

from .models import (
    connect,
    init_schema,
    insert_snapshot,
    norm_key,
    row_to_dict,
    upsert_status,
)
from .providers import all_providers, enabled_providers
from .trend import STATUS_INSUFFICIENT, STATUS_LABELS, compute_status
from .watchlist import sync_watchlist_from_affiliates


def _book_row_to_dict(row) -> dict[str, Any]:
    d = row_to_dict(row) or {}
    return d


def _match_watchlist_row(title: str, author: str, rows) -> Any:
    import re

    tl = (title or "").lower()
    al = (author or "").lower()
    for row in rows:
        tre = row["match_title_re"]
        if tre:
            try:
                if not re.search(tre, tl, re.I):
                    continue
            except re.error:
                continue
            are = row["match_author_re"]
            if are and al and not re.search(are, al, re.I):
                continue
            return row
        tkey = row["title_key"]
        if tkey and tkey == norm_key(title):
            akey = row["author_key"]
            if not akey or akey == norm_key(author) or not author:
                return row
    return None


def lookup_scarcity(
    title: str | None,
    author: str | None = None,
    isbn: str | None = None,
) -> dict[str, Any]:
    conn = connect()
    try:
        init_schema(conn)
        row = None
        if title:
            rows = conn.execute(
                """
                SELECT w.*, s.status, s.status_label, s.reader_message, s.computed_at, s.checks_used
                FROM book_scarcity_watchlist w
                LEFT JOIN book_scarcity_status s ON s.watchlist_id = w.id
                WHERE w.active=1
                """
            ).fetchall()
            row = _match_watchlist_row(title, author or "", rows)
        if not row and isbn:
            row = conn.execute(
                """
                SELECT w.*, s.status, s.status_label, s.reader_message, s.computed_at, s.checks_used
                FROM book_scarcity_watchlist w
                LEFT JOIN book_scarcity_status s ON s.watchlist_id = w.id
                WHERE w.isbn_13=? OR w.isbn_10=?
                LIMIT 1
                """,
                (isbn, isbn),
            ).fetchone()
        if not row:
            return {
                "ok": True,
                "matched": False,
                "status": STATUS_INSUFFICIENT,
                "statusLabel": STATUS_LABELS[STATUS_INSUFFICIENT],
                "readerMessage": None,
            }
        status = row["status"] or STATUS_INSUFFICIENT
        return {
            "ok": True,
            "matched": True,
            "title": row["title"],
            "author": row["author"],
            "isbn13": row["isbn_13"],
            "asin": row["asin"],
            "status": status,
            "statusLabel": row["status_label"] or STATUS_LABELS.get(status, status),
            "readerMessage": row["reader_message"],
            "computedAt": row["computed_at"],
            "checksUsed": row["checks_used"],
        }
    finally:
        conn.close()


def _load_snapshots(conn, watchlist_id: int, limit: int = 60) -> list[dict[str, Any]]:
    rows = conn.execute(
        """
        SELECT provider, new_available, used_available, new_price_low, used_price_low,
               checked_at, isbn, product_id
        FROM book_scarcity_snapshots
        WHERE watchlist_id=?
        ORDER BY checked_at DESC
        LIMIT ?
        """,
        (watchlist_id, limit),
    ).fetchall()
    out = []
    for r in rows:
        out.append(
            {
                "provider": r["provider"],
                "new_available": None if r["new_available"] is None else bool(r["new_available"]),
                "used_available": None if r["used_available"] is None else bool(r["used_available"]),
                "checked_at": r["checked_at"],
            }
        )
    return out


def recompute_status(conn, watchlist_id: int) -> dict[str, Any]:
    snaps = _load_snapshots(conn, watchlist_id)
    result = compute_status(snaps)
    upsert_status(conn, watchlist_id, result)
    return result


def check_one_book(conn, book: dict[str, Any], providers=None) -> int:
    providers = providers or all_providers()
    written = 0
    wid = int(book["id"])
    enriched = dict(book)
    enriched["amazon_url"] = book.get("amazon_url")
    for p in providers:
        if not p.enabled and p.provider_id in ("amazon", "bookshop"):
            continue
        try:
            snap = p.check_book(enriched)
        except Exception as e:
            snap = {
                "new_available": None,
                "used_available": None,
                "detail": {"error": type(e).__name__},
            }
        if snap is None:
            continue
        if snap.get("isbn") and not enriched.get("isbn_13"):
            conn.execute(
                "UPDATE book_scarcity_watchlist SET isbn_13=?, updated_at=? WHERE id=?",
                (snap["isbn"], time.time(), wid),
            )
            enriched["isbn_13"] = snap["isbn"]
        insert_snapshot(
            conn,
            {
                "watchlist_id": wid,
                "provider": p.provider_id,
                "isbn": snap.get("isbn") or enriched.get("isbn_13"),
                "product_id": snap.get("product_id") or enriched.get("asin"),
                "new_available": snap.get("new_available"),
                "new_price_low": snap.get("new_price_low"),
                "used_available": snap.get("used_available"),
                "used_price_low": snap.get("used_price_low"),
                "currency": snap.get("currency"),
                "checked_at": time.time(),
                "detail": snap.get("detail") or {},
            },
        )
        written += 1
    recompute_status(conn, wid)
    return written


def run_scarcity_job() -> dict[str, Any]:
    from .watchlist import max_watchlist_for_job

    sync_watchlist_from_affiliates()
    conn = connect()
    started = time.time()
    run_id = None
    try:
        init_schema(conn)
        cur = conn.execute(
            "INSERT INTO book_scarcity_runs(started_at, ok) VALUES (?, NULL)",
            (started,),
        )
        run_id = int(cur.lastrowid)
        limit = max_watchlist_for_job()
        rows = conn.execute(
            """
            SELECT * FROM book_scarcity_watchlist
            WHERE active=1
            ORDER BY updated_at ASC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()
        total_snaps = 0
        for row in rows:
            book = _book_row_to_dict(row)
            delay = float(os.environ.get("HALALIT_SCARCITY_PROVIDER_DELAY", "1.5"))
            if delay > 0:
                time.sleep(delay)
            total_snaps += check_one_book(conn, book)
        conn.execute(
            """
            UPDATE book_scarcity_runs
            SET finished_at=?, ok=1, books_checked=?, snapshots_written=?
            WHERE id=?
            """,
            (time.time(), len(rows), total_snaps, run_id),
        )
        conn.commit()
        return {
            "ok": True,
            "books_checked": len(rows),
            "snapshots_written": total_snaps,
            "providers_enabled": [p.provider_id for p in enabled_providers()],
        }
    except Exception as e:
        if run_id is not None:
            conn.execute(
                "UPDATE book_scarcity_runs SET finished_at=?, ok=0, error_summary=? WHERE id=?",
                (time.time(), type(e).__name__, run_id),
            )
            conn.commit()
        return {"ok": False, "error": type(e).__name__}
    finally:
        conn.close()


def owner_dashboard() -> dict[str, Any]:
    conn = connect()
    try:
        init_schema(conn)
        counts = conn.execute(
            """
            SELECT
              (SELECT COUNT(*) FROM book_scarcity_watchlist WHERE active=1) AS watchlist,
              (SELECT COUNT(*) FROM book_scarcity_snapshots) AS snapshots,
              (SELECT COUNT(*) FROM book_scarcity_status WHERE status != ?) AS labeled
            """,
            (STATUS_INSUFFICIENT,),
        ).fetchone()
        status_rows = conn.execute(
            """
            SELECT w.title, w.author, s.status, s.status_label, s.computed_at
            FROM book_scarcity_status s
            JOIN book_scarcity_watchlist w ON w.id = s.watchlist_id
            WHERE s.status NOT IN ('widely_available', 'insufficient_data')
            ORDER BY s.computed_at DESC
            LIMIT 25
            """
        ).fetchall()
        last_run = conn.execute(
            "SELECT * FROM book_scarcity_runs ORDER BY id DESC LIMIT 1"
        ).fetchone()
        return {
            "ok": True,
            "counts": row_to_dict(counts),
            "providers": [{"id": p.provider_id, "enabled": p.enabled} for p in all_providers()],
            "atRisk": [row_to_dict(r) for r in status_rows],
            "lastRun": row_to_dict(last_run),
        }
    finally:
        conn.close()