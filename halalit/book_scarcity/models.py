"""SQLite schema for book scarcity (same stack as Halalit accounts)."""
from __future__ import annotations

import json
import os
import sqlite3
import time
from typing import Any

SCHEMA_VERSION = 1


def default_db_path() -> str:
    return os.environ.get(
        "HALALIT_SCARCITY_DB",
        os.environ.get(
            "HALALIT_ACCOUNTS_DB",
            os.path.expanduser("~/kids-sites/oddtrove-server/halalit_accounts.sqlite"),
        ),
    )


def connect(db_path: str | None = None) -> sqlite3.Connection:
    path = db_path or default_db_path()
    parent = os.path.dirname(path)
    if parent:
        os.makedirs(parent, exist_ok=True)
    conn = sqlite3.connect(path, timeout=30)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def init_schema(conn: sqlite3.Connection | None = None) -> None:
    own = conn is None
    conn = conn or connect()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS book_scarcity_meta (
              key TEXT PRIMARY KEY,
              value TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS book_scarcity_watchlist (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              title TEXT NOT NULL,
              author TEXT NOT NULL DEFAULT '',
              title_key TEXT NOT NULL,
              author_key TEXT NOT NULL DEFAULT '',
              match_title_re TEXT,
              match_author_re TEXT,
              isbn_13 TEXT,
              isbn_10 TEXT,
              asin TEXT,
              bookshop_sku TEXT,
              amazon_url TEXT,
              source TEXT NOT NULL DEFAULT 'affiliate',
              active INTEGER NOT NULL DEFAULT 1,
              created_at REAL NOT NULL,
              updated_at REAL NOT NULL
            );

            CREATE UNIQUE INDEX IF NOT EXISTS idx_scarcity_watch_title_key
              ON book_scarcity_watchlist(title_key, author_key);

            CREATE TABLE IF NOT EXISTS book_scarcity_snapshots (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              watchlist_id INTEGER NOT NULL REFERENCES book_scarcity_watchlist(id) ON DELETE CASCADE,
              provider TEXT NOT NULL,
              isbn TEXT,
              product_id TEXT,
              new_available INTEGER,
              new_price_low REAL,
              used_available INTEGER,
              used_price_low REAL,
              currency TEXT,
              checked_at REAL NOT NULL,
              detail_json TEXT NOT NULL DEFAULT '{}'
            );

            CREATE INDEX IF NOT EXISTS idx_scarcity_snap_watch_time
              ON book_scarcity_snapshots(watchlist_id, checked_at DESC);

            CREATE TABLE IF NOT EXISTS book_scarcity_status (
              watchlist_id INTEGER PRIMARY KEY REFERENCES book_scarcity_watchlist(id) ON DELETE CASCADE,
              status TEXT NOT NULL,
              status_label TEXT NOT NULL,
              reader_message TEXT,
              computed_at REAL NOT NULL,
              checks_used INTEGER NOT NULL DEFAULT 0,
              trend_json TEXT NOT NULL DEFAULT '{}'
            );

            CREATE TABLE IF NOT EXISTS book_scarcity_runs (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              started_at REAL NOT NULL,
              finished_at REAL,
              ok INTEGER,
              books_checked INTEGER DEFAULT 0,
              snapshots_written INTEGER DEFAULT 0,
              error_summary TEXT
            );

            CREATE TABLE IF NOT EXISTS book_scarcity_job_locks (
              lock_key TEXT PRIMARY KEY,
              holder TEXT NOT NULL,
              expires_at REAL NOT NULL
            );
            """
        )
        conn.execute(
            "INSERT OR REPLACE INTO book_scarcity_meta(key, value) VALUES ('schema_version', ?)",
            (str(SCHEMA_VERSION),),
        )
        _ensure_watchlist_columns(conn)
        conn.commit()
    finally:
        if own:
            conn.close()


def row_to_dict(row: sqlite3.Row | None) -> dict[str, Any] | None:
    if row is None:
        return None
    return {k: row[k] for k in row.keys()}


def norm_key(s: str) -> str:
    import re

    return re.sub(r"[^a-z0-9]+", " ", (s or "").lower()).strip()


def _ensure_watchlist_columns(conn: sqlite3.Connection) -> None:
    cols = {r[1] for r in conn.execute("PRAGMA table_info(book_scarcity_watchlist)").fetchall()}
    for name, decl in (
        ("match_title_re", "TEXT"),
        ("match_author_re", "TEXT"),
        ("amazon_url", "TEXT"),
    ):
        if name not in cols:
            conn.execute(f"ALTER TABLE book_scarcity_watchlist ADD COLUMN {name} {decl}")


def upsert_watchlist_item(conn: sqlite3.Connection, item: dict[str, Any]) -> int:
    now = time.time()
    title = str(item.get("title") or "").strip()[:300]
    author = str(item.get("author") or "").strip()[:200]
    if not title and not item.get("match_title_re"):
        raise ValueError("title_required")
    tkey = norm_key(item.get("match_title_re") or title)
    akey = norm_key(item.get("match_author_re") or author)
    source = str(item.get("source") or "affiliate")
    conn.execute(
        """
        INSERT INTO book_scarcity_watchlist(
          title, author, title_key, author_key, match_title_re, match_author_re,
          isbn_13, isbn_10, asin, bookshop_sku, amazon_url, source, active, created_at, updated_at
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
        ON CONFLICT(title_key, author_key) DO UPDATE SET
          title=excluded.title,
          author=excluded.author,
          match_title_re=COALESCE(excluded.match_title_re, book_scarcity_watchlist.match_title_re),
          match_author_re=COALESCE(excluded.match_author_re, book_scarcity_watchlist.match_author_re),
          isbn_13=COALESCE(excluded.isbn_13, book_scarcity_watchlist.isbn_13),
          isbn_10=COALESCE(excluded.isbn_10, book_scarcity_watchlist.isbn_10),
          asin=COALESCE(excluded.asin, book_scarcity_watchlist.asin),
          bookshop_sku=COALESCE(excluded.bookshop_sku, book_scarcity_watchlist.bookshop_sku),
          amazon_url=COALESCE(excluded.amazon_url, book_scarcity_watchlist.amazon_url),
          source=excluded.source,
          active=excluded.active,
          updated_at=excluded.updated_at
        """,
        (
            title,
            author,
            tkey,
            akey,
            item.get("match_title_re"),
            item.get("match_author_re"),
            item.get("isbn_13"),
            item.get("isbn_10"),
            item.get("asin"),
            item.get("bookshop_sku"),
            item.get("amazon_url"),
            source,
            1 if item.get("active", True) else 0,
            now,
            now,
        ),
    )
    row = conn.execute(
        "SELECT id FROM book_scarcity_watchlist WHERE title_key=? AND author_key=?",
        (tkey, akey),
    ).fetchone()
    return int(row["id"])


def insert_snapshot(conn: sqlite3.Connection, snap: dict[str, Any]) -> int:
    cur = conn.execute(
        """
        INSERT INTO book_scarcity_snapshots(
          watchlist_id, provider, isbn, product_id, new_available, new_price_low,
          used_available, used_price_low, currency, checked_at, detail_json
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?)
        """,
        (
            int(snap["watchlist_id"]),
            str(snap["provider"]),
            snap.get("isbn"),
            snap.get("product_id"),
            snap.get("new_available"),
            snap.get("new_price_low"),
            snap.get("used_available"),
            snap.get("used_price_low"),
            snap.get("currency"),
            float(snap.get("checked_at") or time.time()),
            json.dumps(snap.get("detail") or {}),
        ),
    )
    return int(cur.lastrowid)


def upsert_status(conn: sqlite3.Connection, watchlist_id: int, status: dict[str, Any]) -> None:
    now = time.time()
    conn.execute(
        """
        INSERT INTO book_scarcity_status(
          watchlist_id, status, status_label, reader_message, computed_at, checks_used, trend_json
        ) VALUES (?,?,?,?,?,?,?)
        ON CONFLICT(watchlist_id) DO UPDATE SET
          status=excluded.status,
          status_label=excluded.status_label,
          reader_message=excluded.reader_message,
          computed_at=excluded.computed_at,
          checks_used=excluded.checks_used,
          trend_json=excluded.trend_json
        """,
        (
            watchlist_id,
            status["status"],
            status["status_label"],
            status.get("reader_message"),
            now,
            int(status.get("checks_used") or 0),
            json.dumps(status.get("trend") or {}),
        ),
    )