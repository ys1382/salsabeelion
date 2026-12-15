#!/usr/bin/env python3
"""Merge halalit/scripts/blurb-patches/*.json into suggests-blurbs-source.json"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "suggests-blurbs-source.json"
PATCH_DIR = ROOT / "blurb-patches"


def main() -> None:
    blurbs = json.loads(SRC.read_text(encoding="utf-8"))
    for path in sorted(PATCH_DIR.glob("*.json")):
        patch = json.loads(path.read_text(encoding="utf-8"))
        blurbs.update(patch)
        print(path.name, len(patch), "keys")
    SRC.write_text(json.dumps(blurbs, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("total", len(blurbs))


if __name__ == "__main__":
    main()