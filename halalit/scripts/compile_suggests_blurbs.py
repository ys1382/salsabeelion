#!/usr/bin/env python3
"""Merge halalit/scripts/suggests-blurbs-source.json → halalit-suggests-book-blurbs.js"""
import json
import time
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
SRC = Path(__file__).resolve().parent / "suggests-blurbs-source.json"
OUT = REPO / "halalit/www/halalit-suggests-book-blurbs.js"
WRAPPER = Path(__file__).resolve().parent / "suggests-book-blurbs.wrapper.js"


def main() -> None:
    blurbs = json.loads(SRC.read_text(encoding="utf-8"))
    generated = time.strftime("%Y-%m-%d")
    wrapper = WRAPPER.read_text(encoding="utf-8")
    out = wrapper.replace("__GENERATED_AT__", generated).replace(
        "__BY_KEY_JSON__", json.dumps(blurbs, indent=2, ensure_ascii=False)
    )
    OUT.write_text(out, encoding="utf-8")
    print(len(blurbs), "keys")


if __name__ == "__main__":
    main()