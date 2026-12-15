"""Amazon Product Advertising API 5 — availability when credentials are configured."""
from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone
from typing import Any

from .base import ScarcityProvider


def _asin_from_url(url: str | None) -> str | None:
    if not url:
        return None
    m = re.search(r"/(?:dp|gp/product|ASIN)/([A-Z0-9]{10})", url, re.I)
    if m:
        return m.group(1).upper()
    m = re.search(r"link\.amazon/([A-Za-z0-9]{10})", url, re.I)
    if m:
        return m.group(1).upper()
    return None


class AmazonPaapiProvider(ScarcityProvider):
    provider_id = "amazon"

    def __init__(self) -> None:
        self.access_key = os.environ.get("HALALIT_AMAZON_PAAPI_ACCESS_KEY", "").strip()
        self.secret_key = os.environ.get("HALALIT_AMAZON_PAAPI_SECRET_KEY", "").strip()
        self.partner_tag = os.environ.get("HALALIT_AMAZON_ASSOCIATE_TAG", "").strip()
        self.host = os.environ.get("HALALIT_AMAZON_PAAPI_HOST", "webservices.amazon.com").strip()
        self.region = os.environ.get("HALALIT_AMAZON_PAAPI_REGION", "us-east-1").strip()
        self.marketplace = os.environ.get("HALALIT_AMAZON_PAAPI_MARKETPLACE", "www.amazon.com").strip()

    @property
    def enabled(self) -> bool:
        return bool(self.access_key and self.secret_key and self.partner_tag)

    def check_book(self, book: dict[str, Any]) -> dict[str, Any] | None:
        if not self.enabled:
            return None
        asin = (book.get("asin") or "").strip().upper() or None
        if not asin:
            asin = _asin_from_url(book.get("amazon_url"))
        if not asin and book.get("isbn_13"):
            asin = None  # GetItems can use ISBN in ItemIds on some locales — try ISBN
        item_ids = asin or book.get("isbn_13") or book.get("isbn_10")
        if not item_ids:
            return {
                "product_id": None,
                "new_available": None,
                "used_available": None,
                "detail": {"error": "no_asin_or_isbn"},
            }
        payload = {
            "ItemIds": [str(item_ids)],
            "ItemIdType": "ASIN" if asin else "ISBN",
            "PartnerTag": self.partner_tag,
            "PartnerType": "Associates",
            "Marketplace": self.marketplace,
            "Resources": [
                "Offers.Listings.Availability.Type",
                "Offers.Listings.Condition",
                "Offers.Listings.Price",
                "Offers.Summaries.LowestPrice",
            ],
        }
        try:
            body = self._signed_post(payload)
            return self._parse_offers(body, str(item_ids))
        except Exception as e:
            return {
                "product_id": str(item_ids),
                "new_available": None,
                "used_available": None,
                "detail": {"error": type(e).__name__},
            }

    def _parse_offers(self, body: dict[str, Any], product_id: str) -> dict[str, Any]:
        items = (body.get("ItemsResult") or {}).get("Items") or []
        if not items:
            errors = body.get("Errors") or []
            return {
                "product_id": product_id,
                "new_available": False,
                "used_available": None,
                "detail": {"errors": [e.get("Code") for e in errors][:3]},
            }
        item = items[0]
        asin = item.get("ASIN") or product_id
        listings = (item.get("Offers") or {}).get("Listings") or []
        new_avail = False
        used_avail = False
        new_low = None
        used_low = None
        currency = None
        for lst in listings:
            cond = (lst.get("Condition") or {}).get("Value") or ""
            price = (lst.get("Price") or {}).get("Amount")
            avail = (lst.get("Availability") or {}).get("Type")
            in_stock = avail in ("Now", "Preorderable")
            is_new = cond in ("New", "NewItem", "")
            if is_new and in_stock:
                new_avail = True
                if price is not None and (new_low is None or price < new_low):
                    new_low = float(price)
                    currency = (lst.get("Price") or {}).get("Currency")
            elif in_stock:
                used_avail = True
                if price is not None and (used_low is None or price < used_low):
                    used_low = float(price)
                    currency = currency or (lst.get("Price") or {}).get("Currency")
        if not listings:
            summaries = (item.get("Offers") or {}).get("Summaries") or []
            for s in summaries:
                if (s.get("Condition") or {}).get("Value") == "New":
                    new_avail = True
                    lp = (s.get("LowestPrice") or {}).get("Amount")
                    if lp is not None:
                        new_low = float(lp)
                        currency = (s.get("LowestPrice") or {}).get("Currency")
        return {
            "isbn": book_isbn_from_item(item),
            "product_id": asin,
            "new_available": new_avail,
            "new_price_low": new_low,
            "used_available": used_avail,
            "used_price_low": used_low,
            "currency": currency,
            "detail": {"listing_count": len(listings)},
        }

    def _signed_post(self, payload: dict[str, Any]) -> dict[str, Any]:
        path = "/paapi5/getitems"
        service = "ProductAdvertisingAPI"
        target = "com.amazon.paapi5.v1.ProductAdvertisingAPIv1.GetItems"
        amz_date = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
        date_stamp = amz_date[:8]
        body = json.dumps(payload).encode("utf-8")
        headers = {
            "Content-Encoding": "amz-1.0",
            "Content-Type": "application/json; charset=UTF-8",
            "Host": self.host,
            "X-Amz-Date": amz_date,
            "X-Amz-Target": target,
        }
        signed = _sign_headers(
            method="POST",
            path=path,
            headers=headers,
            body=body,
            access_key=self.access_key,
            secret_key=self.secret_key,
            region=self.region,
            service=service,
            amz_date=amz_date,
            date_stamp=date_stamp,
        )
        req = urllib.request.Request(
            f"https://{self.host}{path}",
            data=body,
            headers=signed,
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))


def book_isbn_from_item(item: dict[str, Any]) -> str | None:
    ids = (item.get("ItemInfo") or {}).get("ExternalIds") or {}
    eans = ids.get("EANs") or {}
    disp = eans.get("DisplayValues") or []
    if disp:
        return str(disp[0])
    return None


def _sign_headers(
    *,
    method: str,
    path: str,
    headers: dict[str, str],
    body: bytes,
    access_key: str,
    secret_key: str,
    region: str,
    service: str,
    amz_date: str,
    date_stamp: str,
) -> dict[str, str]:
    payload_hash = hashlib.sha256(body).hexdigest()
    canonical_headers = (
        f"content-encoding:{headers['Content-Encoding']}\n"
        f"content-type:{headers['Content-Type']}\n"
        f"host:{headers['Host']}\n"
        f"x-amz-date:{amz_date}\n"
        f"x-amz-target:{headers['X-Amz-Target']}\n"
    )
    signed_headers = "content-encoding;content-type;host;x-amz-date;x-amz-target"
    canonical_request = (
        f"{method}\n{path}\n\n{canonical_headers}\n{signed_headers}\n{payload_hash}"
    )
    credential_scope = f"{date_stamp}/{region}/{service}/aws4_request"
    string_to_sign = (
        "AWS4-HMAC-SHA256\n"
        f"{amz_date}\n"
        f"{credential_scope}\n"
        f"{hashlib.sha256(canonical_request.encode()).hexdigest()}"
    )

    def _hmac(key: bytes, msg: str) -> bytes:
        return hmac.new(key, msg.encode("utf-8"), hashlib.sha256).digest()

    k_date = _hmac(("AWS4" + secret_key).encode("utf-8"), date_stamp)
    k_region = _hmac(k_date, region)
    k_service = _hmac(k_region, service)
    k_signing = _hmac(k_service, "aws4_request")
    signature = hmac.new(k_signing, string_to_sign.encode("utf-8"), hashlib.sha256).hexdigest()
    auth = (
        f"AWS4-HMAC-SHA256 Credential={access_key}/{credential_scope}, "
        f"SignedHeaders={signed_headers}, Signature={signature}"
    )
    out = dict(headers)
    out["Authorization"] = auth
    return out