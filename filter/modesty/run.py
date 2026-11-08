"""Run one covering option on one clip.

    python -m modesty.run --clip data/DAVIS/JPEGImages/480p/tennis --level 2 --option C
    python -m modesty.run --clip ... --option D --vace-mode anchored --vace-size 14B
"""
from __future__ import annotations

import argparse
import importlib
import json
import time
from pathlib import Path

import numpy as np
from PIL import Image

from .common import prepare, read_frames, write_video

OPTIONS = {"A": "opt_a_overlay", "B": "opt_b_perframe", "C": "opt_c_keyframe_flow",
           "D": "opt_d_vace", "E": "opt_e_perperson"}


def tag(args) -> str:
    t = args.option
    if args.option == "E":
        t = f"E-{args.vace_size}"
    if args.option == "D":
        t = f"D-{args.vace_mode}-{args.vace_size}" + (f"-refine{args.refine}" if args.refine else "")
    suffix = {"skin": "", "garment": "-gmask", "people": "-pmask"}[args.mask]
    return (t + suffix + ("-back" if args.closed_back else "")
            + ("-dress" if args.rules == "gendered" else "")
            + {"none": "", "fill": "-cover", "vace": "-coverv"}[args.cover]
            + {"none": "", "main": "-ref", "redrawn": "-refr"}[args.refs])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--clip", required=True)
    ap.add_argument("--level", type=int, default=2)
    ap.add_argument("--option", choices=OPTIONS, required=True)
    ap.add_argument("--frames", type=int, default=81)
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--vace-mode", default="gray", choices=["gray", "draft", "anchored", "anchored2"])
    ap.add_argument("--vace-size", default="1.3B", choices=["1.3B", "14B", "14B-bf16"])
    ap.add_argument("--mask", default="skin", choices=["skin", "garment", "people"],
                    help="edit region: grown skin, a loose garment silhouette, or garment "
                         "silhouettes built per person in enlarged crops (finds small people)")
    ap.add_argument("--rules", default="level", choices=["level", "gendered"],
                    help="gendered: men get shirt + trousers, women everything but face and "
                         "hands (needs --mask people)")
    ap.add_argument("--cover", default="none", choices=["none", "fill", "vace"],
                    help="final guarantee for leftover must-cover skin: fill it with the "
                         "surrounding fabric, or one VACE pass with that fabric as a hint "
                         "and then fill")
    ap.add_argument("--closed-back", action="store_true",
                    help="also ask for a high neckline and closed back (keyframe and video)")
    ap.add_argument("--refs", default="none", choices=["none", "main", "redrawn"],
                    help="option D with --rules gendered: give the video model cut-outs of "
                         "the main people's own clothes as reference images (main), or "
                         "only of those whose tight clothes are redrawn (redrawn)")
    ap.add_argument("--refine", type=int, default=0, help="VACE re-check-and-repaint passes")
    ap.add_argument("--out", default="runs")
    args = ap.parse_args()

    name = Path(args.clip).name
    frames = read_frames(args.clip, args.frames)
    p = prepare(frames, args.level, Path(args.out) / name / "prep", mask_shape=args.mask,
                rules=args.rules, refs=args.refs)
    if args.closed_back:
        p.style_prompt += ", with a high neckline and a closed back"
    mod = importlib.import_module(f".{OPTIONS[args.option]}", __package__)
    t0 = time.time()
    out = mod.run(p, seed=args.seed, vace_mode=args.vace_mode, vace_size=args.vace_size,
                  refine=args.refine, closed_back=args.closed_back, level=args.level,
                  cover=args.cover)
    dt = time.time() - t0
    d = Path(args.out) / name / f"L{args.level}"
    write_video(out, d / f"{tag(args)}.mp4")
    for j, r in enumerate(p.refs or []):           # what the model was shown
        Image.fromarray(r).save(d / f"{tag(args)}-ref{j}.png")
    np.savez_compressed(d / f"{tag(args)}.npz", frames=np.stack(out))
    (d / f"{tag(args)}.json").write_text(json.dumps(
        {"clip": name, "level": args.level, "option": tag(args), "frames": len(out),
         "seconds": dt, "sec_per_frame": dt / len(out), "style_prompt": p.style_prompt}))
    print(f"{name} L{args.level} {tag(args)}: {dt:.1f}s ({dt / len(out):.2f}s/frame)")


if __name__ == "__main__":
    main()
