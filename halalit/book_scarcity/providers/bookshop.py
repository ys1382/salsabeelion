"""Bookshop.org — stub until an approved catalog API/feed is configured."""
from __future__ import annotations

import os
from typing import Any

from .base import ScarcityProvider


class BookshopProvider(ScarcityProvider):
    provider_id = "bookshop"

    def __init__(self) -> None:
        self.api_base = os.environ.get("HALALIT_BOOKSHOP_API_BASE", "").strip()
        self.api_key = os.environ.get("HALALIT_BOOKSHOP_API_KEY", "").strip()

    @property
    def enabled(self) -> bool:
        return bool(self.api_base and self.api_key)

    def check_book(self, book: dict[str, Any]) -> dict[str, Any] | None:
        if not self.enabled:
            return None
        # Placeholder for future feed — do not scrape bookshop.org HTML.
        sku = book.get("bookshop_sku")
        return {
            "product_id": sku,
            "new_available": None,
            "used_available": None,
            "detail": {"stub": True, "message": "bookshop_api_not_wired"},
        }