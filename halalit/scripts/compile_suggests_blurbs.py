#!/usr/bin/env python3
"""Merge halalit/scripts/suggests-blurbs-source.json → halalit-suggests-book-blurbs.js"""
import json
import time
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SRC = Path(__file__).resolve().parent / "suggests-blurbs-source.json"
ANCHORS = Path(__file__).resolve().parent / "blurb-anchors.json"
OUT = REPO / "halalit/www/halalit-suggests-book-blurbs.js"
WRAPPER = Path(__file__).resolve().parent / "suggests-book-blurbs.wrapper.js"


def check_anchors(blurbs: dict[str, str]) -> None:
    if not ANCHORS.is_file():
        return
    rules = json.loads(ANCHORS.read_text(encoding="utf-8"))
    errors: list[str] = []
    for key, spec in rules.items():
        text = blurbs.get(key)
        if not text:
            errors.append(f"{key}: missing blurb")
            continue
        lower = text.lower()
        for needle in spec.get("must") or []:
            if needle.lower() not in lower:
                errors.append(f"{key}: must include {needle!r}")
        for bad in spec.get("must_not") or []:
            if bad.lower() in lower:
                errors.append(f"{key}: must not include {bad!r}")
    if errors:
        raise SystemExit("Blurb anchor check failed:\n  " + "\n  ".join(errors))


def main() -> None:
    blurbs = json.loads(SRC.read_text(encoding="utf-8"))
    check_anchors(blurbs)
    generated = time.strftime("%Y-%m-%d")
    wrapper = WRAPPER.read_text(encoding="utf-8")
    out = wrapper.replace("__GENERATED_AT__", generated).replace(
        "__BY_KEY_JSON__", json.dumps(blurbs, indent=2, ensure_ascii=False)
    )
    OUT.write_text(out, encoding="utf-8")
    print(len(blurbs), "keys")


if __name__ == "__main__":
    main()