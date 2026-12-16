# Book Wander — Halalit blurb voice

**Goal:** Substantial enough to tempt a reader, short enough to read in one glance (not an essay).

**Length:** About 3–4 sentences, roughly **280–480 characters**. Hard cap on site: **520** characters.

**Voice:**
- Original Halalit prose — never jacket, Amazon, Bookshop, or Wikipedia paste.
- Hook first (who, where, what pulls you in).
- One clear story promise; light spoilers only at the opening.
- End with invitation or tension, not a theme essay or content-warning list.

**Source file:** `suggests-blurbs-source.json` → `python3 halalit/scripts/compile_suggests_blurbs.py`

**Anchor checks:** `blurb-anchors.json` — `must` / `must_not` strings for titles that have been burned by batch mix-ups. Compile fails if a guard trips; extend the file when you fix another wrong card.

**Regenerate (when Gemini billing works):** `python3 halalit/scripts/build_suggests_book_blurbs.py` with `HALALIT_BLURB_FRESH=1`

**After a batch regenerate:** read each blurb against the real book (vet note or publisher page). Batch runs have swapped place names across listings (e.g. Arden from *The Unicorn Quest* into unrelated titles) and misread jacket lines (“Fablehaven meets…”) as character names. Do not ship blurbs that reuse another Halalit card’s plot beats.