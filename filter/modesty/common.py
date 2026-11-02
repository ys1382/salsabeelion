"""Shared stages: video IO, body-part parsing, pose, coverage masks, compositing.

Every option consumes the same per-frame masks so they can be compared fairly.
"""
from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np
import torch

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"

# mattmdjaga/segformer_b2_clothes (ATR) label ids
LBL = dict(bg=0, hat=1, hair=2, sunglasses=3, upper=4, skirt=5, pants=6, dress=7,
           belt=8, lshoe=9, rshoe=10, face=11, lleg=12, rleg=13, larm=14, rarm=15,
           bag=16, scarf=17)
SKIN_LABELS = (LBL["lleg"], LBL["rleg"], LBL["larm"], LBL["rarm"])
CLOTH_LABELS = (LBL["upper"], LBL["skirt"], LBL["pants"], LBL["dress"], LBL["scarf"])

# COCO-17 keypoint indices
SH_L, SH_R, EL_L, EL_R, WR_L, WR_R = 5, 6, 7, 8, 9, 10
HIP_L, HIP_R, KN_L, KN_R, AN_L, AN_R = 11, 12, 13, 14, 15, 16

# Coverage levels: which bone segments' skin gets covered.
#   1 = shoulders/upper arms, thighs, exposed torso
#   2 = + forearms to the wrist, shins to the ankle (hands/feet stay visible)
#   3 = level 2 + hair (headscarf)
LEVEL_BONES = {
    1: [(SH_L, EL_L), (SH_R, EL_R), (HIP_L, KN_L), (HIP_R, KN_R)],
    2: [(SH_L, EL_L), (SH_R, EL_R), (HIP_L, KN_L), (HIP_R, KN_R),
        (EL_L, WR_L), (EL_R, WR_R), (KN_L, AN_L), (KN_R, AN_R)],
}
LEVEL_BONES[3] = LEVEL_BONES[2]


# ---------------------------------------------------------------- video IO
def read_frames(src: str | Path, max_frames: int | None = None) -> list[np.ndarray]:
    """Read RGB frames from a video file or a directory of images."""
    src = Path(src)
    frames = []
    if src.is_dir():
        for p in sorted(src.iterdir()):
            if p.suffix.lower() in (".jpg", ".jpeg", ".png"):
                frames.append(cv2.cvtColor(cv2.imread(str(p)), cv2.COLOR_BGR2RGB))
                if max_frames and len(frames) >= max_frames:
                    break
        return frames
    cap = cv2.VideoCapture(str(src))
    while True:
        ok, f = cap.read()
        if not ok or (max_frames and len(frames) >= max_frames):
            break
        frames.append(cv2.cvtColor(f, cv2.COLOR_BGR2RGB))
    return frames


def write_video(frames: list[np.ndarray], path: str | Path, fps: float = 24) -> None:
    import imageio.v2 as iio
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    iio.mimwrite(str(path), [np.asarray(f, np.uint8) for f in frames], fps=fps,
                 codec="libx264", quality=8, macro_block_size=1)


def save_npz(path, **arrays):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    np.savez_compressed(path, **arrays)


# ---------------------------------------------------------------- parsing
class Parser:
    """Per-pixel clothing/body-part labels (SegFormer-B2 trained on ATR)."""

    def __init__(self, repo="mattmdjaga/segformer_b2_clothes"):
        from transformers import AutoModelForSemanticSegmentation, SegformerImageProcessor
        self.proc = SegformerImageProcessor.from_pretrained(repo)
        self.model = AutoModelForSemanticSegmentation.from_pretrained(repo).to(DEVICE).eval()

    @torch.no_grad()
    def __call__(self, frames: list[np.ndarray], batch=8) -> np.ndarray:
        out = []
        for i in range(0, len(frames), batch):
            chunk = frames[i:i + batch]
            inp = self.proc(images=chunk, return_tensors="pt").to(DEVICE)
            logits = self.model(**inp).logits
            h, w = chunk[0].shape[:2]
            up = torch.nn.functional.interpolate(logits, size=(h, w), mode="bilinear",
                                                 align_corners=False)
            out.append(up.argmax(1).to(torch.uint8).cpu().numpy())
        return np.concatenate(out)


class Pose:
    """Multi-person COCO-17 keypoints (YOLO11-pose)."""

    def __init__(self, weights="yolo11x-pose.pt"):
        from ultralytics import YOLO
        self.model = YOLO(weights)

    def __call__(self, frames: list[np.ndarray]) -> list[np.ndarray]:
        """Returns per frame an array (people, 17, 3) of x, y, conf."""
        res = []
        for f in frames:
            r = self.model(f[..., ::-1], verbose=False, device=0 if DEVICE == "cuda" else "cpu")[0]
            if r.keypoints is None or len(r.keypoints) == 0:
                res.append(np.zeros((0, 17, 3), np.float32))
                continue
            xy = r.keypoints.xy.cpu().numpy()
            cf = r.keypoints.conf.cpu().numpy()[..., None]
            res.append(np.concatenate([xy, cf], -1).astype(np.float32))
        return res


def smooth_keypoints(kps: list[np.ndarray], conf_min=0.3) -> list[np.ndarray]:
    """Fill single-frame keypoint dropouts from neighbours (people matched by order)."""
    out = [k.copy() for k in kps]
    for t in range(1, len(kps) - 1):
        for p in range(len(out[t])):
            for j in range(17):
                if out[t][p, j, 2] >= conf_min:
                    continue
                prev = kps[t - 1][p, j] if p < len(kps[t - 1]) else None
                nxt = kps[t + 1][p, j] if p < len(kps[t + 1]) else None
                if prev is not None and nxt is not None and prev[2] >= conf_min and nxt[2] >= conf_min:
                    out[t][p, j] = (prev + nxt) / 2
    return out


# ---------------------------------------------------------------- masks
def _seg_dist(px, py, a, b):
    """Distance from pixels to segment ab, and the projection parameter t."""
    ab = b - a
    denom = max(float(ab @ ab), 1e-6)
    t = ((px - a[0]) * ab[0] + (py - a[1]) * ab[1]) / denom
    tc = np.clip(t, 0, 1)
    dx = px - (a[0] + tc * ab[0])
    dy = py - (a[1] + tc * ab[1])
    return np.sqrt(dx * dx + dy * dy), t


def skin_ycrcb(rgb: np.ndarray) -> np.ndarray:
    ycc = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb)
    return cv2.inRange(ycc, (40, 135, 85), (255, 180, 135)) > 0


def coverage_mask(labels: np.ndarray, kps: np.ndarray, rgb: np.ndarray, level: int,
                  conf_min=0.3, shape="skin", back_tol=7.0) -> tuple[np.ndarray, np.ndarray]:
    """Return (core, edit) boolean masks for one frame.

    core: the exposed skin that must end up covered (used for scoring).
    edit: what the generators may repaint. shape="skin" grows core a little, so the hole
          still has the outline of a bare arm; shape="garment" is a loose sleeve/trouser
          capsule along each bone plus the torso and existing clothing, so the hole has the
          outline of a garment instead (hands, feet and face stay protected).
    """
    h, w = labels.shape
    core = np.zeros((h, w), bool)
    person_h = 0.0
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    limb_skin = np.isin(labels, SKIN_LABELS)
    garment = np.zeros((h, w), bool)
    hands = np.zeros((h, w), bool)
    bones = LEVEL_BONES[level]
    all_bones = LEVEL_BONES[2]

    heights = [float(np.ptp(k[k[:, 2] >= conf_min, 1])) for k in kps if (k[:, 2] >= conf_min).sum() >= 5]
    for person in kps:
        ok = person[:, 2] >= conf_min
        if ok.sum() < 5:
            continue
        ys = person[ok, 1]
        ph = float(ys.max() - ys.min())
        person_h = max(person_h, ph)
        # Assign every limb-skin pixel to its nearest bone of this person, then keep
        # those whose nearest bone is in the requested level. Pixels past the wrist /
        # ankle (hands, feet) project beyond t=1 on the distal bone and are dropped.
        best_d = np.full((h, w), np.inf, np.float32)
        best_keep = np.zeros((h, w), bool)
        best_beyond = np.zeros((h, w), bool)
        pg = np.zeros((h, w), bool)                # this person's garment silhouette
        for a_i, b_i in all_bones:
            if not (ok[a_i] and ok[b_i]):
                continue
            a, b = person[a_i, :2], person[b_i, :2]
            d, t = _seg_dist(xx, yy, a, b)
            distal = b_i in (WR_L, WR_R, AN_L, AN_R)
            # hands start a little before the wrist keypoint
            beyond = t > (0.92 if distal else 1.5)
            keep = ((a_i, b_i) in bones) & ~beyond
            closer = d < best_d
            best_d = np.where(closer, d, best_d)
            best_keep = np.where(closer, keep, best_keep)
            best_beyond = np.where(closer, beyond & distal, best_beyond)
            # (a bone longer than ~half the body is a mis-linked skeleton, not a limb)
            if shape == "garment" and (a_i, b_i) in bones and np.hypot(*(b - a)) < 0.45 * ph:
                # loose sleeve / trouser leg, cut square just short of the hand or foot
                r = ph * (0.075 if a_i >= HIP_L else 0.055)
                pg |= (d < r) & (t < (0.95 if distal else 1.5))
        # best_beyond is relative to *this* person's bones over the whole frame, so limit
        # it to their own hands/feet; otherwise one audience member protects the dancer
        hands |= limb_skin & best_beyond & (best_d < 0.12 * ph)
        limb_len = max(person_h * 0.25, 20)
        pcore = limb_skin & best_keep & (best_d < limb_len)
        core |= pcore

        # Exposed torso/neckline: skin-coloured pixels inside the shoulder-hip quad
        # that the parser did not call face/hair/clothing.
        if ok[SH_L] and ok[SH_R] and ok[HIP_L] and ok[HIP_R]:
            quad = np.array([person[SH_L, :2], person[SH_R, :2],
                             person[HIP_R, :2], person[HIP_L, :2]], np.int32)
            torso = np.zeros((h, w), np.uint8)
            cv2.fillConvexPoly(torso, quad, 1)
            torso = cv2.dilate(torso, np.ones((9, 9), np.uint8)) > 0
            excluded = np.isin(labels, (LBL["face"], LBL["hair"], LBL["bg"]) + CLOTH_LABELS)
            core |= torso & skin_ycrcb(rgb) & ~excluded
            # The parser calls a bare back "upper clothes", so also take torso pixels
            # whose colour matches this person's own visible arm/leg skin.
            if pcore.sum() >= 200:
                lab = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
                ref = np.median(lab[pcore], 0)
                # chroma only: a back in shadow is darker than the arms, not a different hue
                near_ref = np.linalg.norm(lab[..., 1:] - ref[1:], axis=-1) < back_tol
                body = ~np.isin(labels, (LBL["face"], LBL["hair"], LBL["bg"]))
                core |= torso & skin_ycrcb(rgb) & near_ref & body
            pg |= cv2.dilate(torso.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0
        # only re-dress the main people, and only if they have skin to cover; pose also
        # finds the whole (smaller, seated) audience
        if shape == "garment" and pcore.sum() >= 300 and ph >= 0.5 * max(heights):
            garment |= pg

    if level >= 3:
        core |= labels == LBL["hair"]

    core = cv2.morphologyEx(core.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    grow = int(max(5, 0.035 * person_h))
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1))
    edit = cv2.dilate(core.astype(np.uint8), k) > 0
    protect = labels == LBL["face"]
    if shape == "garment":
        near = cv2.dilate(garment.astype(np.uint8), k) > 0
        edit |= garment | (np.isin(labels, CLOTH_LABELS) & near)
        protect |= np.isin(labels, (LBL["lshoe"], LBL["rshoe"])) | hands
    # never repaint faces, or (for garment masks) hands and shoes
    edit &= ~protect
    return core, edit


def temporal_stabilise(masks: np.ndarray, radius=1) -> np.ndarray:
    """Union over a small temporal window so the edit region does not pop."""
    out = masks.copy()
    for t in range(len(masks)):
        lo, hi = max(0, t - radius), min(len(masks), t + radius + 1)
        out[t] = masks[lo:hi].any(0)
    return out


PERSON_CROP = (384, 512)    # (W, H) each person is parsed and masked at


def person_box(person: np.ndarray, w: int, h: int, conf_min=0.3) -> tuple[int, int, int, int]:
    """3:4 box (x0, y0, bw, bh) around one person's keypoints, with room for head and feet."""
    ok = person[:, 2] >= conf_min
    xs, ys = person[ok, 0], person[ok, 1]
    ph = ys.max() - ys.min()
    y0, y1 = ys.min() - 0.25 * ph, ys.max() + 0.15 * ph
    cx, cy = (xs.min() + xs.max()) / 2, (y0 + y1) / 2
    bw, bh = xs.max() - xs.min() + 0.3 * ph, y1 - y0
    bw, bh = max(bw, 0.75 * bh), max(bh, bw / 0.75)
    bw, bh = min(bw, w), min(bh, h)
    x0 = int(np.clip(cx - bw / 2, 0, w - bw))
    y0 = int(np.clip(cy - bh / 2, 0, h - bh))
    return x0, y0, int(bw), int(bh)


def people_masks(frames, kps, level, shape="garment", min_h=40, small_frac=0.3, conf_min=0.3):
    """Coverage masks built one person at a time, each in its own enlarged crop.

    The frame-level parser sees the whole frame squashed to 512x512, where people in the
    background are a few pixels wide and their bare legs are never found. Here every
    detected person is cropped, scaled to PERSON_CROP, parsed and masked with only their
    own skeleton, then pasted back. People who are already covered get no mask.

    People shorter than small_frac of the frame (a seated audience) get the tighter
    skin-shaped mask: their garment capsules merge into long horizontal bands, which the
    video model fills with dark bars, and at that size an arm-shaped hole matters less.
    """
    parser = Parser()
    H, W = frames[0].shape[:2]
    core = np.zeros((len(frames), H, W), bool)
    edit, faces = np.zeros_like(core), np.zeros_like(core)
    for t, (f, people) in enumerate(zip(frames, kps)):
        jobs = []
        for person in people:
            ok = person[:, 2] >= conf_min
            if ok.sum() < 5 or np.ptp(person[ok, 1]) < min_h:
                continue
            x0, y0, bw, bh = person_box(person, W, H, conf_min)
            crop = cv2.resize(f[y0:y0 + bh, x0:x0 + bw], PERSON_CROP, interpolation=cv2.INTER_CUBIC)
            pk = person.copy()
            pk[:, 0] = (pk[:, 0] - x0) * PERSON_CROP[0] / bw
            pk[:, 1] = (pk[:, 1] - y0) * PERSON_CROP[1] / bh
            small = np.ptp(person[ok, 1]) < small_frac * H
            jobs.append((crop, pk, (x0, y0, bw, bh), "skin" if small else shape))
        if not jobs:
            continue
        for (crop, pk, (x0, y0, bw, bh), sh), lab in zip(jobs, parser([j[0] for j in jobs])):
            c, e = coverage_mask(lab, pk[None], crop, level, conf_min, shape=sh)
            back = lambda m: cv2.resize(m.astype(np.uint8), (bw, bh),
                                        interpolation=cv2.INTER_NEAREST) > 0
            core[t, y0:y0 + bh, x0:x0 + bw] |= back(c)
            edit[t, y0:y0 + bh, x0:x0 + bw] |= back(e)
            faces[t, y0:y0 + bh, x0:x0 + bw] |= back(lab == LBL["face"])
    # one person's garment must not paint over another person's face
    edit &= ~faces
    return core, temporal_stabilise(edit)


@dataclass
class Prepared:
    frames: list[np.ndarray]
    labels: np.ndarray        # (T, H, W) uint8
    core: np.ndarray          # (T, H, W) bool
    edit: np.ndarray          # (T, H, W) bool
    kps: list[np.ndarray]
    garment_rgb: tuple[int, int, int]
    style_prompt: str


def dominant_garment_colour(frames, labels) -> tuple[int, int, int]:
    """Median colour of the clothing the person already wears (for style matching)."""
    px = []
    for f, l in zip(frames[::max(1, len(frames) // 8)], labels[::max(1, len(frames) // 8)]):
        m = np.isin(l, (LBL["upper"], LBL["dress"]))
        if m.sum() < 200:
            m = np.isin(l, CLOTH_LABELS)
        px.append(f[m])
    px = np.concatenate(px) if px and sum(len(p) for p in px) else np.array([[90, 90, 110]])
    return tuple(int(v) for v in np.median(px, 0))


def prepare(frames, level, cache: Path, style_prompt: str | None = None,
            mask_shape="skin") -> Prepared:
    cache.mkdir(parents=True, exist_ok=True)
    f_lab = cache / "labels.npz"
    f_kp = cache / "kps.json"
    if f_lab.exists() and f_kp.exists():
        labels = np.load(f_lab)["labels"]
        kps = [np.array(k, np.float32).reshape(-1, 17, 3) for k in json.loads(f_kp.read_text())]
    else:
        labels = Parser()(frames)
        kps = Pose()(frames)
        save_npz(f_lab, labels=labels)
        f_kp.write_text(json.dumps([k.tolist() for k in kps]))
    kps = smooth_keypoints(kps)
    if mask_shape == "people":
        f_pm = cache / f"masks_L{level}-people.npz"     # ~800 crops to parse; cache them
        if f_pm.exists():
            m = np.load(f_pm)
            core, edit = m["core"], m["edit"]
        else:
            core, edit = people_masks(frames, kps, level)
            # plus the frame-level garment mask, which sometimes catches more of the main
            # people (e.g. where partners overlap and one crop holds both)
            fc, fe = zip(*[coverage_mask(l, k, f, level, shape="garment")
                           for l, k, f in zip(labels, kps, frames)])
            core, edit = core | np.stack(fc), edit | temporal_stabilise(np.stack(fe))
            save_npz(f_pm, core=core, edit=edit)
    else:
        core, edit = zip(*[coverage_mask(l, k, f, level, shape=mask_shape)
                           for l, k, f in zip(labels, kps, frames)])
        core, edit = np.stack(core), temporal_stabilise(np.stack(edit))
    colour = dominant_garment_colour(frames, labels)
    sp_file = cache / "style_prompt.txt"
    if style_prompt is None and sp_file.exists():
        style_prompt = sp_file.read_text().strip()
    if style_prompt is None:
        style_prompt = default_style_prompt(colour, level)
    return Prepared(frames, labels, core, edit, kps, colour, style_prompt)


def colour_name(rgb) -> str:
    names = {"black": (25, 25, 25), "white": (235, 235, 235), "grey": (128, 128, 128),
             "navy blue": (30, 40, 90), "blue": (50, 90, 180), "light blue": (140, 180, 220),
             "red": (170, 30, 35), "pink": (220, 140, 170), "green": (40, 120, 60),
             "olive": (110, 110, 60), "beige": (205, 190, 160), "brown": (110, 75, 45),
             "yellow": (220, 200, 60), "orange": (220, 120, 40), "purple": (110, 60, 140),
             "maroon": (110, 30, 45), "teal": (30, 120, 120)}
    c = np.array(rgb, float)
    return min(names, key=lambda n: np.sum((np.array(names[n]) - c) ** 2))


def default_style_prompt(rgb, level) -> str:
    c = colour_name(rgb)
    if level == 1:
        return f"wearing a {c} t-shirt with sleeves to the elbow and knee-length shorts"
    return f"wearing a {c} long-sleeve top and full-length loose trousers"


def feather_composite(orig: np.ndarray, new: np.ndarray, mask: np.ndarray, px=4) -> np.ndarray:
    a = cv2.GaussianBlur(mask.astype(np.float32), (2 * px + 1, 2 * px + 1), 0)[..., None]
    a = np.maximum(a, mask[..., None].astype(np.float32) * (mask[..., None] > 0))
    return (orig * (1 - a) + new * a).clip(0, 255).astype(np.uint8)


def overlay_mask(frame, mask, colour=(255, 0, 80), alpha=0.45):
    out = frame.astype(np.float32).copy()
    out[mask] = out[mask] * (1 - alpha) + np.array(colour) * alpha
    return out.astype(np.uint8)
