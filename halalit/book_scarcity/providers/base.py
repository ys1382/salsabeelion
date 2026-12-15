"""Provider adapter base — approved APIs/feeds only."""
from __future__ import annotations

from abc import ABC, abstractmethod
from typing import Any


class ScarcityProvider(ABC):
    provider_id: str = ""

    @abstractmethod
    def check_book(self, book: dict[str, Any]) -> dict[str, Any] | None:
        """
        Return snapshot fields: isbn, product_id, new_available, new_price_low,
        used_available, used_price_low, currency, detail (small JSON-safe dict).
        None = skip / not configured.
        """
        pass

    @property
    def enabled(self) -> bool:
        return True