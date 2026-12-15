"""Provider registry."""
from __future__ import annotations

from typing import Any

from .amazon_paapi import AmazonPaapiProvider
from .bookshop import BookshopProvider
from .open_library import OpenLibraryProvider

_REGISTRY: list[Any] | None = None


def all_providers() -> list[Any]:
    global _REGISTRY
    if _REGISTRY is None:
        _REGISTRY = [
            AmazonPaapiProvider(),
            BookshopProvider(),
            OpenLibraryProvider(),
        ]
    return _REGISTRY


def enabled_providers() -> list[Any]:
    return [p for p in all_providers() if p.enabled]