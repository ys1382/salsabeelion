"""Option E: a different outfit per person.

Option D with per-person masks dresses everyone with one prompt, so a whole dance floor
ends up in the same outfit. Here that result is only the base layer:

  1. D-gray over the whole frame covers everyone (small people stay at this layer).
  2. People are tracked through the clip.
  3. Each tracked person who is big enough to see clearly gets their own VACE pass in a
     crop that follows them. The prompt uses the colours of *their* clothes (top and
     bottoms separately), and the mask is built from their own skeleton in that crop.
  4. Results are composited back to front, so whoever is nearer the camera wins where
     people overlap.

Run with --mask people (the base layer needs everyone's mask).
"""
from __future__ import annotations

import gc

import cv2
import numpy as np
import torch
from PIL import Image
from scipy.optimize import linear_sum_assignment

from .common import (AN_L, AN_R, HIP_L, HIP_R, KN_L, KN_R, LBL, PERSON_CROP, SH_L, SH_R,
                     SKIN_LABELS, Parser, Prepared, coverage_mask, feather_composite,
                     person_box, skin_ycrcb, temporal_stabilise)
from . import opt_d_vace

CROP = PERSON_CROP                  # (W, H) = 384x512 for parsing; VACE runs at 480x640
GEN = (480, 640)


def _iou(a, b):
    x0, y0 = max(a[0], b[0]), max(a[1], b[1])
    x1, y1 = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0, x1 - x0) * max(0, y1 - y0)
    union = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
    return inter / max(union, 1e-6)


def track_people(kps, conf_min=0.3, iou_min=0.2, max_gap=5):
    """Link per-frame skeletons into tracks by keypoint-box overlap (Hungarian matching).

    Returns a list of {t: person (17, 3)} dicts."""
    tracks, boxes, last = [], [], []
    for t, people in enumerate(kps):
        dets = []
        for person in people:
            ok = person[:, 2] >= conf_min
            if ok.sum() >= 5:
                xs, ys = person[ok, 0], person[ok, 1]
                dets.append(((xs.min(), ys.min(), xs.max(), ys.max()), person))
        live = [i for i in range(len(tracks)) if t - last[i] <= max_gap]
        matched = set()
        if live and dets:
            cost = np.array([[1 - _iou(boxes[i], d[0]) for d in dets] for i in live])
            for r, c in zip(*linear_sum_assignment(cost)):
                if 1 - cost[r, c] >= iou_min:
                    i = live[r]
                    tracks[i][t], boxes[i], last[i] = dets[c][1], dets[c][0], t
                    matched.add(c)
        for c, (box, person) in enumerate(dets):
            if c not in matched:
                tracks.append({t: person})
                boxes.append(box)
                last.append(t)
    return tracks


def _crop_boxes(track, n, W, H, smooth=9):
    """One fixed-size 3:4 box per frame that follows the person (centre smoothed)."""
    ts = sorted(track)
    raw = {t: person_box(track[t], W, H) for t in ts}
    bw = min(max(b[2] for b in raw.values()), W, int(H * 0.75))
    bh = int(bw / 0.75)
    cx = np.interp(range(n), ts, [raw[t][0] + raw[t][2] / 2 for t in ts])
    cy = np.interp(range(n), ts, [raw[t][1] + raw[t][3] / 2 for t in ts])
    k = np.ones(smooth) / smooth
    cx = np.convolve(np.pad(cx, smooth // 2, mode="edge"), k, "valid")
    cy = np.convolve(np.pad(cy, smooth // 2, mode="edge"), k, "valid")
    return [(int(np.clip(x - bw / 2, 0, W - bw)), int(np.clip(y - bh / 2, 0, H - bh)), bw, bh)
            for x, y in zip(cx, cy)]


NAMES = {"black": (25, 25, 25), "white": (235, 235, 235), "grey": (128, 128, 128),
         "navy blue": (30, 40, 90), "blue": (50, 90, 180), "light blue": (140, 180, 220),
         "red": (170, 30, 35), "pink": (220, 140, 170), "green": (40, 120, 60),
         "olive": (110, 110, 60), "beige": (205, 190, 160), "brown": (110, 75, 45),
         "yellow": (220, 200, 60), "orange": (220, 120, 40), "purple": (110, 60, 140),
         "maroon": (110, 30, 45), "teal": (30, 120, 120), "denim blue": (70, 90, 120),
         "khaki": (170, 150, 110)}


def _lab(rgb):
    return cv2.cvtColor(np.uint8(rgb).reshape(1, 1, 3), cv2.COLOR_RGB2LAB)[0, 0].astype(float)


def colour_name_perceptual(rgb) -> str:
    """Nearest name in Lab, with lightness at half weight: indoor light makes a pink top
    darker, not browner (plain RGB distance calls dim pink 'brown')."""
    c = _lab(rgb)
    if np.hypot(c[1] - 128, c[2] - 128) < 15:        # near-neutral: name it by lightness
        return "black" if c[0] < 70 else "grey" if c[0] < 170 else "white"
    w = np.array([0.5, 1, 1])
    return min(NAMES, key=lambda n: np.sum(((_lab(NAMES[n]) - c) * w) ** 2))


def _body_regions(pk, shape, conf_min=0.3):
    """Where this person's own top and bottoms are: the shoulder-hip quad, and narrow bands
    along the thigh and shin bones. Tight on purpose: in a crowd the garment mask also
    takes in whoever is dancing against them."""
    h, w = shape
    top, legs = np.zeros((h, w), np.uint8), np.zeros((h, w), np.uint8)
    ok = pk[:, 2] >= conf_min
    if ok.sum() < 5:
        return top > 0, legs > 0
    ph = np.ptp(pk[ok, 1])
    if ok[[SH_L, SH_R, HIP_R, HIP_L]].all():
        cv2.fillConvexPoly(top, pk[[SH_L, SH_R, HIP_R, HIP_L], :2].astype(np.int32), 1)
    for a, b in ((HIP_L, KN_L), (HIP_R, KN_R), (KN_L, AN_L), (KN_R, AN_R)):
        if ok[a] and ok[b]:
            cv2.line(legs, tuple(map(int, pk[a, :2])), tuple(map(int, pk[b, :2])), 1,
                     max(2, int(0.04 * ph)))
    return top > 0, legs > 0


def _person_prompt(crops, labels, pks, fallback) -> str:
    """'wearing a <their top colour> long-sleeve top and <their bottoms colour> ...'"""
    # The parser labels a bare back "upper clothes", so drop pixels with the hue of this
    # person's own arm/leg skin. (The generic YCrCb skin test also matches pink and red
    # fabric, which left only shadows and hair: everyone came out "black".)
    lab = [cv2.cvtColor(c, cv2.COLOR_RGB2LAB).astype(np.float32) for c in crops]
    regions = [_body_regions(pk, c.shape[:2]) for c, pk in zip(crops, pks)]
    limb = [np.isin(l, SKIN_LABELS) & (t | g) for l, (t, g) in zip(labels, regions)]
    skin = np.concatenate([x[m] for x, m in zip(lab, limb)])
    ref = np.median(skin, 0) if len(skin) > 100 else None

    def median(ids, which):
        px = []
        for c, x, l, r in zip(crops, lab, labels, regions):
            m = np.isin(l, ids) & r[which]
            m &= (np.linalg.norm(x[..., 1:] - ref[1:], axis=-1) > 7) if ref is not None \
                else ~skin_ycrcb(c)
            px.append(c[m])
        px = np.concatenate(px) if px else np.zeros((0, 3))
        return colour_name_perceptual(np.median(px, 0)) if len(px) > 200 else None
    top = median((LBL["upper"], LBL["dress"]), 0)
    bottom = median((LBL["pants"], LBL["skirt"]), 1)
    if top is None and bottom is None:
        return fallback
    top, bottom = top or bottom, bottom or top
    return f"wearing a {top} long-sleeve top and {bottom} full-length loose trousers"


def run(p: Prepared, seed=0, vace_size="1.3B", level=2, min_frames=20, small_frac=0.3,
        **_) -> list[np.ndarray]:
    H, W = p.frames[0].shape[:2]
    n = (len(p.frames) - 1) // 4 * 4 + 1
    out = opt_d_vace.run(p, seed=seed, vace_mode="gray", vace_size=vace_size)
    gc.collect()
    torch.cuda.empty_cache()

    tracks = [tr for tr in track_people(p.kps[:n]) if len(tr) >= min_frames]
    height = lambda tr: np.median([np.ptp(q[q[:, 2] >= 0.3, 1]) for q in tr.values()])
    tracks = sorted((tr for tr in tracks if height(tr) >= small_frac * H), key=height)
    print(f"per-person passes: {len(tracks)} tracked people")
    parser = Parser()
    pipe = opt_d_vace.load(vace_size)
    for i, tr in enumerate(tracks):
        boxes = _crop_boxes(tr, n, W, H)
        crops, pks = [], []
        for t, (x0, y0, bw, bh) in enumerate(boxes):
            crops.append(cv2.resize(p.frames[t][y0:y0 + bh, x0:x0 + bw], CROP,
                                    interpolation=cv2.INTER_CUBIC))
            pk = None
            if t in tr:
                pk = tr[t].copy()
                pk[:, 0] = (pk[:, 0] - x0) * CROP[0] / bw
                pk[:, 1] = (pk[:, 1] - y0) * CROP[1] / bh
            pks.append(pk)
        labels = parser(crops)
        edit = np.zeros((n, CROP[1], CROP[0]), bool)
        for t in range(n):
            if pks[t] is not None:
                edit[t] = coverage_mask(labels[t], pks[t][None], crops[t], level,
                                        shape="garment")[1]
        edit = temporal_stabilise(edit)
        # Take over the base layer's whole region around this person (otherwise its other
        # outfit shows through as patches), and never step outside the global edit area.
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))
        for t, (x0, y0, bw, bh) in enumerate(boxes):
            g_c = cv2.resize(p.edit[t][y0:y0 + bh, x0:x0 + bw].astype(np.uint8), CROP,
                             interpolation=cv2.INTER_NEAREST) > 0
            near = cv2.dilate(edit[t].astype(np.uint8), k) > 0
            edit[t] = (edit[t] | (g_c & near)) & g_c
        if edit.mean() < 0.01:
            continue
        here = [t for t in range(n) if pks[t] is not None]
        prompt_style = _person_prompt([crops[t] for t in here], [labels[t] for t in here],
                                      [pks[t] for t in here], p.style_prompt)
        print(f"  person {i}: {len(tr)} frames, {prompt_style}")

        video, mask = [], []
        for t, (x0, y0, bw, bh) in enumerate(boxes):
            src = cv2.resize(out[t][y0:y0 + bh, x0:x0 + bw], GEN, interpolation=cv2.INTER_CUBIC)
            m = cv2.resize(edit[t].astype(np.uint8), GEN, interpolation=cv2.INTER_NEAREST) > 0
            src[m] = 127
            video.append(Image.fromarray(src))
            mask.append(Image.fromarray((m * 255).astype(np.uint8)))
        prompt = (f"A realistic video of a person {prompt_style}. The clothing moves naturally "
                  f"with the body, consistent fabric and colour in every frame.")
        g = torch.Generator("cuda").manual_seed(seed + 1 + i)
        gen = pipe(video=video, mask=mask, prompt=prompt, negative_prompt=opt_d_vace.NEG,
                   height=GEN[1], width=GEN[0], num_frames=n, num_inference_steps=30,
                   guidance_scale=5.0, generator=g, output_type="np").frames[0]
        for t, (x0, y0, bw, bh) in enumerate(boxes):
            m = cv2.resize(edit[t].astype(np.uint8), (bw, bh), interpolation=cv2.INTER_NEAREST) > 0
            if not m.any():
                continue
            g_t = cv2.resize((gen[t] * 255).clip(0, 255).astype(np.uint8), (bw, bh),
                             interpolation=cv2.INTER_AREA)
            out[t] = out[t].copy()
            region = out[t][y0:y0 + bh, x0:x0 + bw]
            comp = feather_composite(region, g_t, m)
            allowed = p.edit[t][y0:y0 + bh, x0:x0 + bw]      # the feather must not leak out
            out[t][y0:y0 + bh, x0:x0 + bw] = np.where(allowed[..., None], comp, region)
    return out
