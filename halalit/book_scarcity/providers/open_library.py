"""Open Library — edition metadata only (not retail stock)."""
from __future__ import annotations

import json
import re
import urllib.parse
import urllib.request
from typing import Any

from .base import ScarcityProvider

_OL_UA = "OddTrove-Halalit-Scarcity/1.0 (family reading site; openlibrary.org usage)"


def _clean_isbn(s: str | None) -> str | None:
    if not s:
        return None
    d = re.sub(r"[^0-9Xx]", "", s)
    if len(d) == 10:
        return d.upper()
    if len(d) == 13:
        return d
    return None


class OpenLibraryProvider(ScarcityProvider):
    provider_id = "open_library"

    def check_book(self, book: dict[str, Any]) -> dict[str, Any] | None:
        isbn = _clean_isbn(book.get("isbn_13") or book.get("isbn_10"))
        if not isbn and book.get("title"):
            isbn = self._lookup_isbn(book.get("title") or "", book.get("author") or "")
        if not isbn:
            return {
                "isbn": None,
                "product_id": None,
                "new_available": None,
                "used_available": None,
                "detail": {"note": "no_isbn_for_open_library"},
            }
        url = (
            "https://openlibrary.org/api/books?bibkeys="
            + urllib.parse.quote(f"ISBN:{isbn}")
            + "&format=json&jscmd=data"
        )
        req = urllib.request.Request(url, headers={"User-Agent": _OL_UA})
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception as e:
            return {
                "isbn": isbn,
                "product_id": None,
                "new_available": None,
                "used_available": None,
                "detail": {"error": type(e).__name__},
            }
        key = f"ISBN:{isbn}"
        doc = data.get(key) if isinstance(data, dict) else None
        if not doc:
            return {
                "isbn": isbn,
                "product_id": None,
                "new_available": None,
                "used_available": None,
                "detail": {"edition_found": False},
            }
        identifiers = doc.get("identifiers") or {}
        olid = (identifiers.get("openlibrary") or [None])[0]
        return {
            "isbn": isbn,
            "product_id": olid,
            "new_available": None,
            "used_available": None,
            "detail": {
                "edition_found": True,
                "title": doc.get("title"),
                "publishers": (doc.get("publishers") or [])[:2],
            },
        }

    def _lookup_isbn(self, title: str, author: str) -> str | None:
        q = urllib.parse.urlencode({"title": title, "author": author, "limit": 3})
        url = f"https://openlibrary.org/search.json?{q}"
        req = urllib.request.Request(url, headers={"User-Agent": _OL_UA})
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except Exception:
            return None
        docs = data.get("docs") if isinstance(data, dict) else None
        if not docs:
            return None
        for doc in docs:
            for field in ("isbn",):
                vals = doc.get(field) or []
                for v in vals:
                    c = _clean_isbn(str(v))
                    if c:
                        return c
        return None