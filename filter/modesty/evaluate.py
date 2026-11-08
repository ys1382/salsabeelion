"""Score every output under runs/<clip>/L<level>/ and build comparison sheets.

Metrics (all inside the per-frame masks from the prep stage):
  residual_skin   share of the target skin that the parser still labels arm/leg skin
  skin_colour     share of the target pixels that are still skin-coloured (YCrCb)
  flicker         flow-warped frame-to-frame error inside the covered limbs (eroded skin
                  mask), flow taken from the ORIGINAL video, divided by the same number on
                  the original (1.0 = as stable as real footage)
  flicker_self    same, but with flow re-estimated on the output itself, so a garment
                  edge that does not follow the original limb outline is not penalised
  psnr_outside    PSNR vs the original outside the edit region (did anything else change)
  sec_per_frame   wall-clock generation cost on one RTX 5090

    python -m modesty.evaluate --clip data/DAVIS/JPEGImages/480p/tennis --level 2
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import cv2
import numpy as np

from .common import LBL, SKIN_LABELS, Parser, overlay_mask, read_frames, skin_ycrcb, write_video
from .opt_c_keyframe_flow import Flow, warp


def flow_cache(frames, path: Path):
    if path.exists():
        z = np.load(path)
        return z["fwd"], z["ok"]
    fl = Flow()
    fwd, oks = [], []
    for t in range(len(frames) - 1):
        f_b = fl(frames[t + 1], frames[t])            # t+1 -> t (backward warp of frame t)
        f_f = fl(frames[t], frames[t + 1])
        ok = np.linalg.norm(f_b + warp(f_f, f_b), axis=-1) < 1.0
        fwd.append(f_b.astype(np.float16))
        oks.append(ok)
    np.savez_compressed(path, fwd=np.stack(fwd), ok=np.stack(oks))
    return np.stack(fwd), np.stack(oks)


def warp_error(frames, flows, oks, region) -> float:
    errs = []
    for t in range(len(frames) - 1):
        m = region[t + 1] & oks[t]
        if m.sum() < 50:
            continue
        w = warp(frames[t].astype(np.float32), flows[t].astype(np.float32))
        errs.append(np.abs(frames[t + 1].astype(np.float32) - w)[m].mean())
    return float(np.mean(errs)) if errs else float("nan")


_FLOW = None


def self_flicker(frames, region) -> float:
    global _FLOW
    _FLOW = _FLOW or Flow()
    errs = []
    for t in range(len(frames) - 1):
        f_b = _FLOW(frames[t + 1], frames[t])
        f_f = _FLOW(frames[t], frames[t + 1])
        m = region[t + 1] & (np.linalg.norm(f_b + warp(f_f, f_b), axis=-1) < 1.0)
        if m.sum() < 50:
            continue
        w = warp(frames[t].astype(np.float32), f_b)
        errs.append(np.abs(frames[t + 1].astype(np.float32) - w)[m].mean())
    return float(np.mean(errs)) if errs else float("nan")


def psnr_outside(a, b, edit) -> float:
    k = np.ones((15, 15), np.uint8)
    outside = ~np.stack([cv2.dilate(e.astype(np.uint8), k) > 0 for e in edit])
    mse = np.mean((a.astype(np.float32) - b.astype(np.float32))[outside] ** 2)
    return float(10 * np.log10(255 ** 2 / max(mse, 1e-6)))


def label(img, text):
    img = img.copy()
    cv2.rectangle(img, (0, 0), (img.shape[1], 26), (0, 0, 0), -1)
    cv2.putText(img, text, (6, 19), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 1, cv2.LINE_AA)
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--clip", required=True)
    ap.add_argument("--level", type=int, default=2)
    ap.add_argument("--frames", type=int, default=81)
    ap.add_argument("--out", default="runs")
    args = ap.parse_args()

    name = Path(args.clip).name
    root = Path(args.out) / name
    d = root / f"L{args.level}"
    orig = np.stack(read_frames(args.clip, args.frames))
    masks = np.load(root / "prep" / f"masks_L{args.level}.npz")
    core, edit = masks["core"], masks["edit"]
    g = root / "prep" / f"masks_L{args.level}-garment.npz"
    edit_g = np.load(g)["edit"] if g.exists() else edit
    # everyone's skin (people parsed one at a time in crops), so dressing only the main
    # people is not scored as success; only the skin-colour test works at that scale
    pm = root / "prep" / f"masks_L{args.level}-people.npz"
    core_all = core | np.load(pm)["core"] if pm.exists() else core
    edit_p = np.load(pm)["edit"] if pm.exists() else edit
    skin_all = lambda frames, c_all=core_all: float(
        sum((skin_ycrcb(o) & c).sum() for o, c in zip(frames, c_all)) / max(c_all.sum(), 1))
    # dress-code runs (-dress) are scored against their own masks; every run gets a "hair
    # still visible" score over the women's headscarf area, if that mask exists
    gd = next((root / "prep" / f"masks_L{args.level}-people-gendered{v}.npz"
               for v in ("-fit3", "-fit2", "-fit", "")
               if (root / "prep" / f"masks_L{args.level}-people-gendered{v}.npz").exists()),
              root / "prep" / f"masks_L{args.level}-people-gendered.npz")
    dress = np.load(gd) if gd.exists() else None
    hair_vis = (lambda lab: float((np.isin(lab, (LBL["hair"],)) & dress["hair"]).sum()
                                  / max(dress["hair"].sum(), 1))) if dress is not None else None
    flows, oks = flow_cache(orig, root / "prep" / "flow.npz")
    parser = Parser()

    k3 = np.ones((7, 7), np.uint8)
    inner = np.stack([cv2.erode(c.astype(np.uint8), k3) > 0 for c in core])
    base_flicker = warp_error(orig, flows, oks, inner)
    rows, results = [], []
    for f in sorted(d.glob("*.npz")):
        out = np.load(f)["frames"]
        meta = json.loads(f.with_suffix(".json").read_text())
        labels = parser(list(out))
        n_core = max(core.sum(), 1)
        r = dict(option=meta["option"],
                 residual_skin=float((np.isin(labels, SKIN_LABELS) & core).sum() / n_core),
                 skin_colour=float(sum((skin_ycrcb(o) & c).sum() for o, c in zip(out, core)) / n_core),
                 skin_colour_all=skin_all(out, dress["core"] if dress is not None and
                                          "-dress" in meta["option"] else core_all),
                 hair_visible=hair_vis(labels) if hair_vis else None,
                 flicker=warp_error(out, flows, oks, inner) / base_flicker,
                 flicker_self=self_flicker(out, inner) / base_flicker,
                 psnr_outside=psnr_outside(out, orig, dress["edit"] if "-dress" in meta["option"] else
                                           edit_p if "pmask" in meta["option"] else
                                           edit_g if "gmask" in meta["option"] else edit),
                 sec_per_frame=meta["sec_per_frame"])
        results.append(r)
        rows.append((meta["option"], out))
    base = dict(option="original", residual_skin=float((np.isin(parser(list(orig)), SKIN_LABELS) & core).sum() / max(core.sum(), 1)),
                skin_colour=float(sum((skin_ycrcb(o) & c).sum() for o, c in zip(orig, core)) / max(core.sum(), 1)),
                skin_colour_all=skin_all(orig), flicker=1.0,
                hair_visible=hair_vis(parser(list(orig))) if hair_vis else None, flicker_self=1.0, psnr_outside=float("inf"), sec_per_frame=0.0)
    results.insert(0, base)
    (d / "metrics.json").write_text(json.dumps(results, indent=1))
    for r in results:
        print(f"{name} L{args.level} {r['option']:<18} residual {r['residual_skin']:.3f} "
              f"skin-col {r['skin_colour']:.3f} everyone {r['skin_colour_all']:.3f} "
              f"hair {r['hair_visible'] if r['hair_visible'] is None else round(r['hair_visible'], 3)} flicker {r['flicker']:.2f}/{r['flicker_self']:.2f} "
              f"psnr-out {r['psnr_outside']:.1f} {r['sec_per_frame']:.2f}s/f")

    # contact sheet: rows = original, mask, each option; cols = 4 moments
    T = len(orig)
    cols = [int(T * x) for x in (0.1, 0.37, 0.63, 0.9)]
    sheet_rows = [[label(orig[t], f"original t={t}") for t in cols],
                  [label(overlay_mask(overlay_mask(orig[t], edit[t], (60, 140, 255), 0.35),
                                      core[t], (255, 0, 80), 0.5), "mask: red=skin, blue=edit")
                   for t in cols]]
    sheet_rows += [[label(o[t], opt) for t in cols] for opt, o in rows]
    sheet = np.concatenate([np.concatenate(r, 1) for r in sheet_rows], 0)
    s = 1600 / sheet.shape[1]
    cv2.imwrite(str(d / "sheet.jpg"), cv2.cvtColor(cv2.resize(sheet, None, fx=s, fy=s), cv2.COLOR_RGB2BGR),
                [cv2.IMWRITE_JPEG_QUALITY, 88])

    # temporal strip: 8 consecutive frames, cropped to the edit region, per option
    ys, xs = np.where(edit[cols[1]:cols[1] + 8].any(0))
    if len(ys):
        y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
        pad = 20
        y0, x0 = max(0, y0 - pad), max(0, x0 - pad)
        y1, x1 = min(orig.shape[1], y1 + pad), min(orig.shape[2], x1 + pad)
        strip = []
        for opt, o in [("original", orig)] + rows:
            crops = [cv2.resize(o[t, y0:y1, x0:x1], (180, int(180 * (y1 - y0) / max(x1 - x0, 1))))
                     for t in range(cols[1], min(cols[1] + 8, T))]
            strip.append(label(np.concatenate(crops, 1), opt))
        strip = np.concatenate(strip, 0)
        cv2.imwrite(str(d / "temporal_strip.jpg"), cv2.cvtColor(strip, cv2.COLOR_RGB2BGR),
                    [cv2.IMWRITE_JPEG_QUALITY, 88])

    # side-by-side video grid
    vids = [("original", orig)] + rows
    ncol = 3
    grid = []
    for t in range(T):
        tiles = [label(cv2.resize(v[t], (426, 240)), n) for n, v in vids]
        while len(tiles) % ncol:
            tiles.append(np.zeros_like(tiles[0]))
        grid.append(np.concatenate([np.concatenate(tiles[i:i + ncol], 1)
                                    for i in range(0, len(tiles), ncol)], 0))
    write_video(grid, d / "compare.mp4")


if __name__ == "__main__":
    main()
