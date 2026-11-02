"""Stage 0: parse every frame, build coverage masks, and (optionally) pick a style.

    python -m modesty.prepare --clip data/DAVIS/JPEGImages/480p/lady-running --level 2
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np

from .common import overlay_mask, prepare, read_frames, save_npz, write_video

STYLE_QUESTION = (
    "Describe what the person in this image is wearing in a few words, then propose a more "
    "modest outfit in the same style, colours and setting that covers {cover}. "
    "Answer with ONLY the outfit, as a phrase starting with 'wearing', under 25 words, "
    "for example: 'wearing a navy long-sleeve running top and black full-length leggings'."
)
COVER = {1: "the shoulders, upper arms and thighs",
         2: "the arms to the wrists and the legs to the ankles",
         3: "the arms to the wrists, the legs to the ankles, and the hair with a headscarf"}


def vlm_style(frame: np.ndarray, level: int, repo="Qwen/Qwen2.5-VL-3B-Instruct") -> str:
    """Ask a small vision-language model to choose an outfit that matches the video."""
    import torch
    from PIL import Image
    from transformers import AutoProcessor, Qwen2_5_VLForConditionalGeneration

    model = Qwen2_5_VLForConditionalGeneration.from_pretrained(
        repo, torch_dtype=torch.bfloat16, device_map="cuda")
    proc = AutoProcessor.from_pretrained(repo)
    msgs = [{"role": "user", "content": [
        {"type": "image"}, {"type": "text", "text": STYLE_QUESTION.format(cover=COVER[level])}]}]
    text = proc.apply_chat_template(msgs, add_generation_prompt=True)
    inp = proc(text=[text], images=[Image.fromarray(frame)], return_tensors="pt").to("cuda")
    out = model.generate(**inp, max_new_tokens=60, do_sample=False)
    ans = proc.batch_decode(out[:, inp.input_ids.shape[1]:], skip_special_tokens=True)[0]
    ans = ans.strip().strip('."').splitlines()[0]
    del model
    torch.cuda.empty_cache()
    return ans if ans.lower().startswith("wearing") else "wearing " + ans


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--clip", required=True)
    ap.add_argument("--level", type=int, default=2)
    ap.add_argument("--frames", type=int, default=81)
    ap.add_argument("--out", default="runs")
    ap.add_argument("--vlm-style", action="store_true")
    ap.add_argument("--mask", default="skin", choices=["skin", "garment", "people"])
    ap.add_argument("--rules", default="level", choices=["level", "gendered"],
                    help="gendered: men get shirt + trousers, women everything but face and "
                         "hands (needs --mask people)")
    args = ap.parse_args()

    name = Path(args.clip).name
    cache = Path(args.out) / name / "prep"
    frames = read_frames(args.clip, args.frames)
    style = None
    if args.vlm_style and not (cache / "style_prompt.txt").exists():
        style = vlm_style(frames[len(frames) // 2], args.level)
        cache.mkdir(parents=True, exist_ok=True)
        (cache / "style_prompt.txt").write_text(style)
    p = prepare(frames, args.level, cache, style, mask_shape=args.mask, rules=args.rules)
    stem = (f"masks_L{args.level}" + ("" if args.mask == "skin" else f"-{args.mask}")
            + ("-gendered" if args.rules == "gendered" else ""))
    if args.mask != "people":            # prepare() caches per-person masks itself (+ hair)
        save_npz(cache / f"{stem}.npz", core=p.core, edit=p.edit)
    vis = [overlay_mask(overlay_mask(f, e, (60, 140, 255), 0.35), c, (255, 0, 80), 0.5)
           for f, c, e in zip(p.frames, p.core, p.edit)]
    write_video(vis, cache / f"{stem}.mp4")
    print(f"{name}: {len(frames)} frames, garment rgb {p.garment_rgb}, "
          f"core {p.core.mean():.3%} edit {p.edit.mean():.3%}, "
          f"core inside edit {(p.core & p.edit).sum() / max(p.core.sum(), 1):.1%}, "
          f"style: {p.style_prompt}")


if __name__ == "__main__":
    main()
