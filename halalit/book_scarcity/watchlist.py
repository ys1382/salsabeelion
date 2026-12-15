"""Sync watchlist from affiliate JS exports + optional JSON override."""
from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Any

from .models import connect, init_schema, upsert_watchlist_item


def _halalit_root() -> Path:
    return Path(__file__).resolve().parent.parent


def _affiliate_www_dir() -> Path | None:
    env = os.environ.get("HALALIT_WWW_DIR", "").strip()
    if env:
        p = Path(env)
        return p if p.is_dir() else None
    root = _halalit_root()
    candidates = [
        root / "www",
        Path(os.path.expanduser("~/kids-sites/halalit")),
        Path("/root/kids-sites/halalit"),
    ]
    kids = os.environ.get("KIDS_SITES_BASE", "").strip()
    if kids:
        candidates.insert(0, Path(kids) / "halalit")
    for c in candidates:
        if c.is_dir():
            return c
    return None


def _parse_affiliate_js(path: Path) -> list[dict[str, Any]]:
    text = path.read_text(encoding="utf-8", errors="replace")
    entries: list[dict[str, Any]] = []
    # titleRe: /\bfoo\b/i blocks inside ENTRIES
    for block in re.finditer(
        r"\{\s*titleRe:\s*/([^/]+)/i([^}]*)\}",
        text,
        re.S,
    ):
        title_pat = block.group(1)
        rest = block.group(2)
        author_m = re.search(r"authorRe:\s*/([^/]+)/i", rest)
        url_m = re.search(r'url:\s*"([^"]+)"', rest)
        if not url_m:
            continue
        title_hint = title_pat.replace(r"\b", " ").replace("\\", "").replace("|", " / ")
        author_hint = ""
        author_pat = None
        if author_m:
            author_pat = author_m.group(1)
            author_hint = author_pat.replace("|", " / ")
        asin = None
        url = url_m.group(1)
        m = re.search(r"link\.amazon/([A-Za-z0-9]{10})", url, re.I)
        if m:
            asin = m.group(1).upper()
        entries.append(
            {
                "title": title_hint.strip()[:200] or "Affiliate title",
                "author": author_hint.strip()[:120],
                "match_title_re": title_pat,
                "match_author_re": author_pat,
                "asin": asin,
                "amazon_url": url,
                "source": f"affiliate:{path.name}",
            }
        )
    return entries


def load_watchlist_config() -> list[dict[str, Any]]:
    cfg_path = Path(__file__).resolve().parent / "config" / "watchlist.json"
    if cfg_path.is_file():
        try:
            data = json.loads(cfg_path.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return data
        except (json.JSONDecodeError, OSError):
            pass
    items: list[dict[str, Any]] = []
    www = _affiliate_www_dir()
    if not www:
        return items
    for name in ("halalit-amazon-affiliate.js", "halalit-bookshop-affiliate.js"):
        p = www / name
        if p.is_file():
            items.extend(_parse_affiliate_js(p))
    return items


def sync_watchlist_from_affiliates(conn=None) -> dict[str, Any]:
    own = conn is None
    conn = conn or connect()
    try:
        init_schema(conn)
        items = load_watchlist_config()
        seen = 0
        for item in items:
            if not item.get("title"):
                continue
            upsert_watchlist_item(conn, item)
            seen += 1
        conn.commit()
        return {"ok": True, "upserted": seen}
    finally:
        if own:
            conn.close()


def max_watchlist_for_job() -> int:
    return int(os.environ.get("HALALIT_SCARCITY_MAX_BOOKS_PER_RUN", "40"))