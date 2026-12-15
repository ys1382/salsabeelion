#!/usr/bin/env python3
"""
Original Halalit book cards for Book Wander (not jacket/catalog copy).
Writes halalit/www/halalit-suggests-book-blurbs.js

Env: HALALIT_GEMINI_API_KEY or GEMINI_API_KEY (if billing works).
Hand-maintained source: halalit/scripts/suggests-blurbs-source.json → compile_suggests_blurbs.py
Usage (repo root): python3 halalit/scripts/build_suggests_book_blurbs.py
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

REPO = Path(__file__).resolve().parents[2]
DATA_JS = REPO / "halalit/www/halalit-suggests-data.js"
OUT_JS = REPO / "halalit/www/halalit-suggests-book-blurbs.js"
WRAPPER = Path(__file__).resolve().parent / "suggests-book-blurbs.wrapper.js"
MODEL = os.environ.get("HALALIT_GEMINI_MODEL", "gemini-2.5-flash")
BATCH = int(os.environ.get("HALALIT_BLURB_BATCH", "8"))


def norm_key(title: str, author: str) -> str:
    def norm(s: str) -> str:
        return re.sub(r"[^a-z0-9]+", " ", (s or "").lower()).strip()

    return f"{norm(title)}|{norm(author)}"


def load_books() -> list[dict]:
    raw = DATA_JS.read_text(encoding="utf-8")
    probe = (
        raw
        + "\nconsole.log(JSON.stringify({ standalones: globalThis.HalalitSuggestsData.STANDALONES, series: globalThis.HalalitSuggestsData.SERIES }));"
    )
    snippet = subprocess.check_output(
        ["node", "-e", probe], cwd=REPO, text=True, timeout=60
    )
    data = json.loads(snippet)
    seen: dict[str, dict] = {}
    for b in data.get("standalones") or []:
        if not b.get("title"):
            continue
        k = norm_key(b["title"], b.get("author") or "")
        seen.setdefault(k, {"title": b["title"], "author": b.get("author") or ""})
    for s in data.get("series") or []:
        for b in s.get("volumes") or []:
            if not b.get("title"):
                continue
            k = norm_key(b["title"], b.get("author") or "")
            seen.setdefault(k, {"title": b["title"], "author": b.get("author") or ""})
    return list(seen.values())


def gemini_json(prompt: str, key: str) -> dict | list:
    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
        f"?key={urllib.parse.quote(key, safe='')}"
    )
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.55,
            "maxOutputTokens": 4096,
            "responseMimeType": "application/json",
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    text = (
        payload.get("candidates", [{}])[0]
        .get("content", {})
        .get("parts", [{}])[0]
        .get("text", "")
    )
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    return json.loads(text)


def blurb_prompt(batch: list[dict]) -> str:
    lines = []
    for i, b in enumerate(batch, 1):
        lines.append(f'{i}. Title: "{b["title"]}" | Author: {b["author"] or "unknown"}')
    book_list = "\n".join(lines)
    return f"""You write short book cards for Halalit, a family-friendly reading site.

For each numbered book below, write ONE original Halalit blurb (3–4 sentences, about 280–480 characters).
Voice: warm, literary, all-ages — tempt the reader to open the book without sounding like a sales pitch.
First sentence should hook (voice, stakes, or mood); last sentence should invite, not summarize themes like an essay.

Rules (strict):
- Do NOT copy, paraphrase closely, or echo publisher jacket blurbs, Amazon, Bookshop, or Wikipedia.
- Write fresh prose from your own summary of what the book is generally about.
- No spoilers beyond the opening premise; no twist endings.
- No content warnings in the blurb (vetting is separate).
- No quotation marks around the whole blurb.

Return JSON only: an array of objects with keys "title" (exact title string from input) and "blurb".

Books:
{book_list}
"""


def write_js(blurbs: dict[str, str]) -> None:
    generated = time.strftime("%Y-%m-%d")
    wrapper = WRAPPER.read_text(encoding="utf-8")
    out = (
        wrapper.replace("__GENERATED_AT__", generated).replace(
            "__BY_KEY_JSON__", json.dumps(blurbs, indent=2, ensure_ascii=False)
        )
    )
    OUT_JS.write_text(out, encoding="utf-8")


def main() -> int:
    key = os.environ.get("HALALIT_GEMINI_API_KEY") or os.environ.get("GEMINI_API_KEY") or ""
    if not key:
        print("Missing HALALIT_GEMINI_API_KEY or GEMINI_API_KEY", file=sys.stderr)
        return 1
    books = load_books()
    blurbs: dict[str, str] = {}
    if os.environ.get("HALALIT_BLURB_FRESH") == "1":
        pass
    elif OUT_JS.is_file():
        try:
            old = OUT_JS.read_text(encoding="utf-8")
            m = re.search(r"var BY_KEY = (\{[\s\S]*?\n  \});", old)
            if m:
                blurbs = json.loads(m.group(1))
        except (json.JSONDecodeError, re.error):
            pass

    for i in range(0, len(books), BATCH):
        batch = books[i : i + BATCH]
        need = [b for b in batch if not blurbs.get(norm_key(b["title"], b["author"]))]
        if not need:
            print(f"skip batch {i // BATCH + 1} (cached)", flush=True)
            continue
        print(f"batch {i // BATCH + 1}/{(len(books) + BATCH - 1) // BATCH} ({len(need)} books)", flush=True)
        try:
            rows = gemini_json(blurb_prompt(need), key)
        except (urllib.error.URLError, json.JSONDecodeError, KeyError, TimeoutError) as e:
            print(f"  gemini failed: {e}", file=sys.stderr)
            time.sleep(2)
            continue
        if not isinstance(rows, list):
            rows = rows.get("books") or rows.get("items") or []
        title_to_key = {b["title"]: norm_key(b["title"], b["author"]) for b in need}
        for row in rows:
            if not isinstance(row, dict):
                continue
            t = (row.get("title") or row.get("book") or "").strip()
            bl = (row.get("blurb") or row.get("text") or "").strip()
            if not t or not bl:
                continue
            k = title_to_key.get(t)
            if not k:
                for b in need:
                    if b["title"].lower() == t.lower():
                        k = norm_key(b["title"], b["author"])
                        break
            if k:
                blurbs[k] = re.sub(r"\s+", " ", bl).strip()
        write_js(blurbs)
        time.sleep(0.8)

    missing = [b for b in books if not blurbs.get(norm_key(b["title"], b["author"]))]
    write_js(blurbs)
    print(json.dumps({"books": len(books), "have": len(blurbs), "missing": len(missing)}))
    return 0 if not missing else 2


if __name__ == "__main__":
    raise SystemExit(main())