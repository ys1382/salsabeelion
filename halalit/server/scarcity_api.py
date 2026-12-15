"""HTTP handlers for book scarcity tracker."""
from __future__ import annotations

import sys
from pathlib import Path
from typing import Any

_SERVER_DIR = Path(__file__).resolve().parent
_HALALIT_ROOT = _SERVER_DIR.parent
for _p in (_SERVER_DIR, _HALALIT_ROOT):
    if (_p / "book_scarcity").is_dir() and str(_p) not in sys.path:
        sys.path.insert(0, str(_p))

from book_scarcity.service import (  # noqa: E402
    lookup_scarcity,
    owner_dashboard,
    run_scarcity_job,
)
from book_scarcity.watchlist import sync_watchlist_from_affiliates  # noqa: E402


def handle_get(path: str, handler, json_response, session_user) -> bool:
    from urllib.parse import parse_qs, urlparse

    if path == "/api/book/scarcity":
        qs = parse_qs(urlparse(handler.path).query)
        title = (qs.get("title") or [""])[0]
        author = (qs.get("author") or [""])[0]
        isbn = (qs.get("isbn") or [""])[0]
        if not title and not isbn:
            json_response(handler, 400, {"ok": False, "error": "title_or_isbn_required"})
            return True
        json_response(handler, 200, lookup_scarcity(title, author, isbn))
        return True

    if path == "/api/owner/scarcity/dashboard":
        user = session_user(handler)
        if not user or not user.get("isOwner"):
            json_response(handler, 403, {"ok": False, "error": "owner_only"})
            return True
        json_response(handler, 200, owner_dashboard())
        return True

    return False


def handle_post(path: str, handler, body: dict[str, Any], json_response, session_user) -> bool:
    if path == "/api/owner/scarcity/run":
        user = session_user(handler)
        if not user or not user.get("isOwner"):
            json_response(handler, 403, {"ok": False, "error": "owner_only"})
            return True
        result = run_scarcity_job()
        json_response(handler, 200 if result.get("ok") else 502, result)
        return True

    if path == "/api/owner/scarcity/sync-watchlist":
        user = session_user(handler)
        if not user or not user.get("isOwner"):
            json_response(handler, 403, {"ok": False, "error": "owner_only"})
            return True
        json_response(handler, 200, sync_watchlist_from_affiliates())
        return True

    return False