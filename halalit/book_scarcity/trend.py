"""Derive scarcity status from append-only provider snapshots (ignore one-off blips)."""
from __future__ import annotations

from typing import Any

STATUS_WIDELY = "widely_available"
STATUS_DECLINING = "availability_declining"
STATUS_HARDER = "getting_harder_to_find"
STATUS_SCARCE = "scarce"
STATUS_PRESERVATION = "preservation_priority"
STATUS_INSUFFICIENT = "insufficient_data"

STATUS_LABELS = {
    STATUS_WIDELY: "Widely Available",
    STATUS_DECLINING: "Availability Declining",
    STATUS_HARDER: "Getting Harder to Find",
    STATUS_SCARCE: "Scarce",
    STATUS_PRESERVATION: "Preservation Priority",
    STATUS_INSUFFICIENT: "Insufficient Data",
}

COMMERCE_PROVIDERS = frozenset({"amazon", "bookshop"})

READER_NUDGE_STATUSES = frozenset(
    {STATUS_DECLINING, STATUS_HARDER, STATUS_SCARCE, STATUS_PRESERVATION}
)

READER_MESSAGE = (
    "This title may be getting harder to find in stores. "
    "Consider buying, borrowing, requesting at your library, or recommending it "
    "while copies are still around."
)


def _availability_score(snap: dict[str, Any]) -> float | None:
    """1.0 = new in stock, 0.4 = used only, 0.0 = none known unavailable."""
    if snap.get("new_available") is True:
        return 1.0
    if snap.get("new_available") is False:
        if snap.get("used_available") is True:
            return 0.4
        return 0.0
    if snap.get("used_available") is True:
        return 0.35
    if snap.get("used_available") is False:
        return 0.0
    return None


def compute_status(snapshots: list[dict[str, Any]]) -> dict[str, Any]:
    """
    snapshots: newest-first rows from DB with provider, new_available, used_available, checked_at.
    """
    commerce = [s for s in snapshots if str(s.get("provider") or "") in COMMERCE_PROVIDERS]
    scored = []
    for s in commerce:
        sc = _availability_score(s)
        if sc is not None:
            scored.append((float(s.get("checked_at") or 0), sc))
    scored.sort(key=lambda x: x[0], reverse=True)

    if len(scored) < 3:
        return {
            "status": STATUS_INSUFFICIENT,
            "status_label": STATUS_LABELS[STATUS_INSUFFICIENT],
            "reader_message": None,
            "checks_used": len(scored),
            "trend": {"reason": "few_commerce_checks"},
        }

    recent = scored[:5]
    older_pool = scored[5:20]
    recent_avg = sum(x[1] for x in recent) / len(recent)

    if older_pool:
        older_avg = sum(x[1] for x in older_pool) / len(older_pool)
    else:
        older_avg = recent_avg

    # Ignore single blip: if only the latest check is bad but prior 3 were good, hold steady.
    if len(recent) >= 3 and recent[0][1] <= 0.1:
        prior = recent[1:4]
        if prior and sum(x[1] for x in prior) / len(prior) >= 0.75:
            recent_avg = sum(x[1] for x in prior) / len(prior)

    trend_delta = older_avg - recent_avg
    trend = {
        "recent_avg": round(recent_avg, 3),
        "older_avg": round(older_avg, 3),
        "delta": round(trend_delta, 3),
        "samples": len(scored),
    }

    status = STATUS_WIDELY
    if recent_avg >= 0.75 and trend_delta < 0.15:
        status = STATUS_WIDELY
    elif recent_avg >= 0.55 and trend_delta >= 0.2:
        status = STATUS_DECLINING
    elif recent_avg >= 0.35 and trend_delta >= 0.25:
        status = STATUS_HARDER
    elif recent_avg >= 0.15:
        status = STATUS_SCARCE
    else:
        status = STATUS_PRESERVATION

    # High but slipping slightly
    if status == STATUS_WIDELY and trend_delta >= 0.25 and older_avg >= 0.7:
        status = STATUS_DECLINING

    msg = READER_MESSAGE if status in READER_NUDGE_STATUSES else None
    return {
        "status": status,
        "status_label": STATUS_LABELS[status],
        "reader_message": msg,
        "checks_used": len(scored),
        "trend": trend,
    }