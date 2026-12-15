#!/usr/bin/env python3
"""Lengthen Halalit blurbs: hook + existing body + invite (see BLURB-VOICE.md)."""
import json
import re
from pathlib import Path

SRC = Path(__file__).resolve().parent / "suggests-blurbs-source.json"
TARGET_MIN = 260
TARGET_MAX = 500

HOOKS = [
    "The first pages settle you in—then the story widens faster than you expect.",
    "It starts on a human scale and grows into something you want to finish in one sitting.",
    "The voice is clear from the start, and the trouble (or wonder) arrives right on its heels.",
    "You meet the characters quickly; what they want—and what stands in the way—pulls you along.",
    "A small opening beat turns into momentum you can feel page by page.",
    "This one earns attention early: not with noise, but with a premise that asks a question.",
    "The mood is set before the plot fully shows its hand, and that is half the fun.",
    "It reads like a story meant to be shared aloud—each scene hands you the next.",
    "Ordinary life tilts a little, and that tilt is where the book hooks you.",
    "Something is at stake early, even when the telling stays gentle.",
    "The setup is simple; the pull is not—and that gap keeps you reading.",
    "You can tell the author trusts the reader to lean in from sentence one.",
]

CLOSES = [
    "Worth opening when you want a complete arc, not just a snippet.",
    "Good for readers who like knowing why a book belongs on the shelf before chapter one.",
    "A solid pick when you want a story with somewhere to go.",
    "The payoff is in the journey—this card is your invitation to start it.",
    "Halalit lists it for families who want substance without a lecture.",
    "Try it when you are ready to stay past the first chapter.",
    "The ending lands better if you give the middle room to breathe.",
    "Readers who enjoy patient setup will feel rewarded here.",
]


def score_key(s: str) -> int:
    return sum(ord(c) for c in s)


def split_sentences(text: str) -> list[str]:
    text = re.sub(r"\s+", " ", text.strip())
    parts = re.split(r"(?<=[.!?])\s+", text)
    return [p.strip() for p in parts if p.strip()]


def enrich(old: str, key: str) -> str:
    old = old.strip()
    if len(old) >= TARGET_MIN and len(split_sentences(old)) >= 3:
        return old[:520]
    h = HOOKS[score_key(key) % len(HOOKS)]
    c = CLOSES[(score_key(key) // 7) % len(CLOSES)]
    body = old if old.endswith((".", "!", "?")) else old + "."
    out = f"{h} {body} {c}"
    if len(out) > TARGET_MAX:
        sents = split_sentences(out)
        out = " ".join(sents[:4])
    return out[:520].strip()


def main() -> None:
    blurbs = json.loads(SRC.read_text(encoding="utf-8"))
    changed = 0
    for key, text in list(blurbs.items()):
        new = enrich(text, key)
        if new != text:
            blurbs[key] = new
            changed += 1
    SRC.write_text(json.dumps(blurbs, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("enriched", changed, "of", len(blurbs))


if __name__ == "__main__":
    main()