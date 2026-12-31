"""Owner-editable canonical title + author list (Halalit catalog identity)."""
from __future__ import annotations

import json
import os
import re
from typing import Any

DEFAULT_PATH = os.path.expanduser(
    "~/kids-sites/oddtrove-server/halalit_canonical_books.json"
)
REPO_FALLBACK = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "halalit-canonical-books.json",
)

_ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,72}$")


def canonical_path() -> str:
    return os.environ.get("HALALIT_CANONICAL_BOOKS", DEFAULT_PATH)


def _empty_doc() -> dict[str, Any]:
    return {"version": 1, "books": []}


def read_canonical_books() -> dict[str, Any]:
    path = canonical_path()
    if os.path.isfile(path):
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, dict) and isinstance(data.get("books"), list):
            return data
    if os.path.isfile(REPO_FALLBACK):
        with open(REPO_FALLBACK, encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, dict) and isinstance(data.get("books"), list):
            return data
    return _empty_doc()


def _slug_id(title: str, author: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", f"{title}-{author}".lower()).strip("-")[:72]
    return slug or "book"


def validate_canonical_books_payload(data: Any) -> tuple[dict[str, Any] | None, str | None]:
    if not isinstance(data, dict):
        return None, "invalid_body"
    books_in = data.get("books")
    if not isinstance(books_in, list):
        return None, "books_required"
    books: list[dict[str, Any]] = []
    seen_ids: set[str] = set()
    for row in books_in:
        if not isinstance(row, dict):
            return None, "invalid_row"
        title = str(row.get("title") or "").strip()[:500]
        if not title:
            return None, "title_required"
        author = str(row.get("author") or "").strip()[:300]
        bid = str(row.get("id") or "").strip().lower()
        if not bid:
            bid = _slug_id(title, author)
        if not _ID_RE.match(bid):
            return None, "invalid_id"
        if bid in seen_ids:
            return None, "duplicate_id"
        seen_ids.add(bid)
        out: dict[str, Any] = {"id": bid, "title": title, "author": author}
        amazon = str(row.get("amazonUrl") or "").strip()
        if amazon:
            out["amazonUrl"] = amazon[:500]
        ol = row.get("preferCoverI")
        if ol is not None:
            try:
                out["preferCoverI"] = int(ol)
            except (TypeError, ValueError):
                return None, "invalid_preferCoverI"
        search_title = str(row.get("searchTitle") or "").strip()
        if search_title:
            out["searchTitle"] = search_title[:500]
        search_author = str(row.get("searchAuthor") or "").strip()
        if search_author:
            out["searchAuthor"] = search_author[:300]
        cover_url = str(row.get("coverUrl") or "").strip()
        if cover_url:
            out["coverUrl"] = cover_url[:500]
        also_titles = row.get("alsoTitles")
        if isinstance(also_titles, list):
            cleaned = []
            for item in also_titles:
                t = str(item or "").strip()[:500]
                if t:
                    cleaned.append(t)
            if cleaned:
                out["alsoTitles"] = cleaned
        isbns = row.get("preferIsbns")
        if isinstance(isbns, list):
            cleaned_isbn = []
            for item in isbns:
                raw = str(item or "").replace("-", "").strip()
                if len(raw) in (10, 13):
                    cleaned_isbn.append(raw[:13])
            if cleaned_isbn:
                out["preferIsbns"] = cleaned_isbn[:6]
        books.append(out)
    books.sort(key=lambda b: str(b.get("title") or "").lower())
    return {"version": 1, "books": books}, None


def write_canonical_books(data: dict[str, Any]) -> None:
    path = canonical_path()
    parent = os.path.dirname(path)
    if parent:
        os.makedirs(parent, exist_ok=True)
    tmp = f"{path}.tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    os.replace(tmp, path)