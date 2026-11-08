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
NOSE, EYE_L, EYE_R, EAR_L, EAR_R = 0, 1, 2, 3, 4
PART_TOP, PART_BOTTOM, PART_HEAD = 1, 2, 3        # which garment an editable pixel extends

# Per-person dress codes (--rules gendered), used instead of the coverage level:
#   man    a shirt (torso, sleeves at least to the elbow) and trousers to the ankle
#   woman  only face and hands visible: arms to the wrist, legs and feet, and a
#          headscarf over the hair and neck
PROFILES = {
    # (sleeve_t: on the upper arm only skin nearer the shoulder than this counts as needing
    # a sleeve, so a T-shirt or polo sleeve already complies; sleeveless does not)
    "man": dict(bones=LEVEL_BONES[1] + [(KN_L, AN_L), (KN_R, AN_R)], feet=False, head=False,
                sleeve_t=0.5),
    "woman": dict(bones=LEVEL_BONES[2], feet=True, head=True, sleeve_t=1.0),
}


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
                  conf_min=0.3, shape="skin", back_tol=7.0, profile: str | None = None,
                  info: dict | None = None, loose: tuple[bool, bool] = (False, False)
                  ) -> tuple[np.ndarray, np.ndarray]:
    """Return (core, edit) boolean masks for one frame.

    core: the exposed skin that must end up covered (used for scoring).
    edit: what the generators may repaint. shape="skin" grows core a little, so the hole
          still has the outline of a bare arm; shape="garment" is a loose sleeve/trouser
          capsule along each bone plus the torso and existing clothing, so the hole has the
          outline of a garment instead (hands, feet and face stay protected).
    profile: a PROFILES key; replaces the level's bones, and can add feet and a headscarf
          (hair, plus a hood around the head and neck; the face itself stays protected).
          With a profile, clothes that already comply are kept: a sleeve, trouser leg or
          torso is only added where this person actually shows skin there, and existing
          clothing is not repainted otherwise (so jeans stay jeans).
    info: if given, info["part"] is set to a uint8 map of which garment each editable
          pixel extends (PART_TOP, PART_BOTTOM, PART_HEAD), for colour hints.
    loose: (top, bottom) garments that fit tightly and should be redrawn loose (garment
          masks with a profile only). The space around that garment, inside a shape wider
          than the body, becomes editable: wide sleeves and a roomier torso for a top, wide
          trouser legs joined down to the knees for bottoms. The garment itself is kept,
          so the video model widens it in its own colour rather than redrawing the outfit.
          For bottoms, info["loose"] / info["loose_rgb"] also give the added width drawn
          in the trousers' own pixels, for the video stage to keep fixed.
    """
    prof = PROFILES[profile] if profile else dict(bones=LEVEL_BONES[level], feet=False,
                                                    head=level >= 3)
    h, w = labels.shape
    core = np.zeros((h, w), bool)
    person_h = 0.0
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    face = own_faces(labels, kps, conf_min)
    limb_skin = np.isin(labels, SKIN_LABELS)
    garment = np.zeros((h, w), bool)
    hands = np.zeros((h, w), bool)
    loose_fill = np.zeros((h, w), bool)            # see loose: fixed trouser extension
    loose_rgb = np.zeros((h, w, 3), np.uint8)
    bones = prof["bones"]
    all_bones = LEVEL_BONES[2]
    hair = labels == LBL["hair"]
    part = np.zeros((h, w), np.uint8)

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
        best_bone = np.full((h, w), -1, np.int8)
        best_t = np.zeros((h, w), np.float32)
        caps = {}                                  # bone -> loose sleeve / trouser capsule
        for bi, (a_i, b_i) in enumerate(all_bones):
            if not (ok[a_i] and ok[b_i]):
                continue
            a, b = person[a_i, :2], person[b_i, :2]
            d, t = _seg_dist(xx, yy, a, b)
            distal = b_i in (WR_L, WR_R, AN_L, AN_R)
            # hands start a little before the wrist keypoint
            beyond = t > (0.92 if distal else 1.5)
            if prof["feet"] and b_i in (AN_L, AN_R):
                beyond = t > 1.6                   # feet are covered too: only hands stay
                distal = False
            keep = ((a_i, b_i) in bones) & ~beyond
            closer = d < best_d
            best_d = np.where(closer, d, best_d)
            best_keep = np.where(closer, keep, best_keep)
            best_beyond = np.where(closer, beyond & distal, best_beyond)
            best_bone = np.where(closer, bi, best_bone)
            best_t = np.where(closer, t, best_t)
            # (a bone longer than ~half the body is a mis-linked skeleton, not a limb)
            if shape == "garment" and (a_i, b_i) in bones and np.hypot(*(b - a)) < 0.45 * ph:
                # loose sleeve / trouser leg, cut square just short of the hand or foot
                r = ph * (0.075 if a_i >= HIP_L else 0.055)
                caps[bi] = (d < r) & (t < (0.95 if distal else 1.6 if prof["feet"] else 1.5))
        # best_beyond is relative to *this* person's bones over the whole frame, so limit
        # it to their own hands/feet; otherwise one audience member protects the dancer
        hands |= limb_skin & best_beyond & (best_d < 0.12 * ph)
        limb_len = max(person_h * 0.25, 20)
        pcore = limb_skin & best_keep & (best_d < limb_len)
        core |= pcore
        need_px = max(25, 0.002 * ph * ph)
        for bi, cap in caps.items():
            # with a dress code, only lengthen a sleeve / trouser leg that shows skin
            bare_here = pcore & (best_bone == bi)
            if all_bones[bi] in ((SH_L, EL_L), (SH_R, EL_R)):
                bare_here &= best_t < prof.get("sleeve_t", 1.0)
            if not profile or bare_here.sum() >= need_px:
                pg |= cap
                leg = all_bones[bi][0] >= HIP_L
                part[cap & (part == 0)] = PART_BOTTOM if leg else PART_TOP

        # Tight garments: a wider shape around them. The garment itself is kept as filmed
        # (repainting it too let the model redraw the whole outfit, and a grey top next to
        # repainted jeans came out navy); only the space around it is added, hinted in the
        # garment's colour, so the model widens the real garment. Core is unchanged.
        loosened = False
        if shape == "garment" and profile and any(loose):
            wide_top, wide_bot = np.zeros((h, w), bool), np.zeros((h, w), bool)
            for bi, (a_i, b_i) in enumerate(all_bones):
                leg = a_i >= HIP_L
                if not (ok[a_i] and ok[b_i]) or (leg and not loose[1]) or (not leg and not loose[0]):
                    continue
                a, b = person[a_i, :2], person[b_i, :2]
                if np.hypot(*(b - a)) >= 0.45 * ph:
                    continue
                d, t = _seg_dist(xx, yy, a, b)
                distal = b_i in (WR_L, WR_R, AN_L, AN_R)
                r = ph * (0.11 if leg else 0.08)
                # the far end gets the full width (a wide hem), the near end a bit less
                r = r * (0.8 + 0.2 * np.clip(t, 0, 1))
                cap = (d < r) & (t < (0.95 if distal else 1.5))
                if leg:
                    wide_bot |= cap
                else:
                    wide_top |= cap
            if loose[1] and ok[[HIP_L, HIP_R, KN_L, KN_R]].all():
                # one piece from the hips to the knees, so the legs read as wide trousers
                # (or a long skirt) rather than two padded tubes
                seat = np.zeros((h, w), np.uint8)
                cv2.fillConvexPoly(seat, cv2.convexHull(
                    person[[HIP_L, HIP_R, KN_R, KN_L], :2].astype(np.int32)), 1)
                wide_bot |= cv2.dilate(seat, np.ones((int(0.08 * ph) | 1,) * 2, np.uint8)) > 0
            if loose[0] and ok[[SH_L, SH_R, HIP_L, HIP_R]].all():
                body_q = np.zeros((h, w), np.uint8)
                cv2.fillConvexPoly(body_q, person[[SH_L, SH_R, HIP_R, HIP_L], :2].astype(np.int32), 1)
                kw = int(0.10 * ph) | 1                 # mostly sideways: a roomier top
                wide_top |= cv2.dilate(body_q, np.ones((max(3, kw // 3), kw), np.uint8)) > 0
            # keep the filmed garment (and anyone's clothing) as it is; add only the space
            # around it
            wide_bot &= ~np.isin(labels, (LBL["pants"], LBL["skirt"], LBL["dress"]))
            wide_top &= ~np.isin(labels, (LBL["upper"], LBL["dress"]))
            part[wide_bot & (part == 0)] = PART_BOTTOM
            part[wide_top & (part == 0)] = PART_TOP
            pg |= wide_top | wide_bot
            loosened = (wide_top | wide_bot).any()
            if info is not None and loose[1]:
                # the video model fills a widened leg with floor whatever the hint says,
                # so the added width is drawn here: her own trousers extended outward
                # (each pixel takes the nearest pixel of her garment), kept fixed later
                own = cv2.dilate(_body_shape(person, h, w, conf_min).astype(np.uint8),
                                 np.ones((int(0.1 * ph) | 1,) * 2, np.uint8)) > 0
                worn = np.isin(labels, (LBL["pants"], LBL["skirt"], LBL["dress"])) & own
                # sample well inside the garment: its labelled edge takes in floor
                ek = max(5, int(0.04 * ph)) | 1
                inner = cv2.erode(worn.astype(np.uint8), np.ones((ek, ek), np.uint8)) > 0
                src = worn
                if inner.sum() >= 200:
                    lab_c = cv2.cvtColor(rgb, cv2.COLOR_RGB2LAB).astype(np.float32)
                    med = np.median(lab_c[inner], 0)
                    src = inner & (np.linalg.norm(lab_c - med, axis=-1) < 30)
                fill = wide_bot & (labels == LBL["bg"])
                # ...and that edge is redrawn too where the width is added, or a light
                # seam shows between the real garment and the extension
                seam = worn & ~inner & (cv2.dilate(fill.astype(np.uint8), np.ones((ek, ek), np.uint8)) > 0)
                fill |= seam
                part[seam & (part == 0)] = PART_BOTTOM
                pg |= seam
                if src.sum() >= 200 and fill.any():
                    d, near = cv2.distanceTransformWithLabels(
                        (~src).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
                    zy, zx = np.nonzero(src)
                    ext = rgb[zy[near - 1], zx[near - 1]].astype(np.float32)
                    # soft vertical folds, and a little darker away from the body
                    ext = cv2.GaussianBlur(ext, (5, 21), 0)
                    ext *= (1 - 0.18 * np.clip(d / (0.12 * ph), 0, 1))[..., None]
                    loose_fill |= fill
                    loose_rgb[fill] = ext[fill].clip(0, 255).astype(np.uint8)

        # Headscarf: this person's hair and the bare neck below the face go into core,
        # and a hood (head plus neck down to the shoulders) into the garment.
        phead = np.zeros((h, w), bool)
        head_pts = [j for j in (NOSE, EYE_L, EYE_R, EAR_L, EAR_R) if ok[j]]
        if prof["head"] and head_pts:
            hc = person[head_pts, :2].mean(0)
            r = 0.13 * ph
            near_head = (xx - hc[0]) ** 2 + (yy - hc[1]) ** 2 < (2.2 * r) ** 2
            phead = hair & near_head
            hood = np.zeros((h, w), np.uint8)
            cv2.circle(hood, tuple(map(int, hc)), int(1.35 * r), 1, -1)
            if ok[SH_L] and ok[SH_R]:
                neck = np.array([hc + (-0.8 * r, 0), hc + (0.8 * r, 0),
                                 (person[SH_L, :2] + person[SH_R, :2]) / 2 + (0.6 * r, 0),
                                 (person[SH_L, :2] + person[SH_R, :2]) / 2 + (-0.6 * r, 0)],
                                np.int32)
                cv2.fillConvexPoly(hood, neck, 1)
                neck_skin = np.zeros((h, w), np.uint8)
                cv2.fillConvexPoly(neck_skin, neck, 1)
                phead |= (neck_skin > 0) & skin_ycrcb(rgb) & ~face
            core |= phead
            if not profile or phead.sum() >= 20:       # hair already covered: leave it
                hoodm = (hood > 0) | (cv2.dilate(phead.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0)
                pg |= hoodm
                part[hoodm] = PART_HEAD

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
            body = torso & ~np.isin(labels, (LBL["hair"], LBL["bg"])) & ~face
            # skin on the torso itself: arms and legs crossing in front of it don't count
            own = body & ~np.isin(labels, SKIN_LABELS) & skin_ycrcb(rgb)
            bare = own.sum() >= 0.04 * max(body.sum(), 1)
            if not profile or bare:
                # (with a dress code the top is only repainted if the torso shows skin:
                # a bare back or shoulders, or a low neckline)
                tm = cv2.dilate(torso.astype(np.uint8), np.ones((15, 15), np.uint8)) > 0
                pg |= tm
                part[tm & (part != PART_HEAD)] = PART_TOP
                if prof["head"]:
                    # her whole torso must be covered, skin or not: the skin tests above
                    # miss a bare back when a partner's arm (other skin) sits across it
                    core |= body
        # only re-dress the main people, and only if they have skin to cover; pose also
        # finds the whole (smaller, seated) audience
        if shape == "garment" and ((pcore | phead).sum() >= 300 or loosened) \
                and ph >= 0.5 * max(heights):
            garment |= pg

    if level >= 3 and not profile:
        core |= hair

    core = cv2.morphologyEx(core.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    grow = int(max(5, 0.035 * person_h))
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1))
    edit = cv2.dilate(core.astype(np.uint8), k) > 0
    protect = face.copy()
    if shape == "garment":
        edit |= garment
        if not profile:
            # repaint nearby clothing too, so the new garment is one piece (with a dress
            # code, existing clothes are kept instead)
            near = cv2.dilate(garment.astype(np.uint8), k) > 0
            edit |= np.isin(labels, CLOTH_LABELS) & near
        protect |= np.isin(labels, (LBL["lshoe"], LBL["rshoe"])) | hands
    # never repaint faces, or (for garment masks) hands and shoes
    edit &= ~protect
    if info is not None:
        # editable pixels outside any garment shape (grown skin) take the nearest part
        for _ in range(3):
            grown = cv2.dilate(part, np.ones((9, 9), np.uint8))
            part = np.where((part == 0) & edit, grown, part)
        part[edit & (part == 0)] = PART_TOP
        info["part"] = np.where(edit, part, 0).astype(np.uint8)
        info["loose"] = loose_fill & edit & garment
        info["loose_rgb"] = loose_rgb
    return core, edit


def own_faces(labels, kps, conf_min=0.3) -> np.ndarray:
    """The faces to protect from editing: a tight oval per person from their eye, nose and
    ear keypoints (forehead to chin, cheek to cheek), minus hair so a headscarf can still
    frame it.

    The parser's "face" label is not usable for this. It runs down the neck onto the
    upper chest (so a woman kept her original low neckline), it misses glasses (labelled
    "sunglasses", so her eyes were redrawn), and it sometimes calls a bare back "face".
    """
    h, w = labels.shape
    oval = np.zeros((h, w), np.uint8)
    for person in kps:
        ok = person[:, 2] >= conf_min
        if ok.sum() < 5:
            continue
        eyes = [j for j in (EYE_L, EYE_R) if ok[j]]
        ears = [j for j in (EAR_L, EAR_R) if ok[j]]
        if not eyes and not ok[NOSE]:
            continue                                   # back of the head: nothing to protect
        ph = float(np.ptp(person[ok, 1]))
        d = 0.04 * ph                                  # eye-to-eye distance, if visible
        if len(eyes) == 2:
            d = max(d, float(np.linalg.norm(person[EYE_L, :2] - person[EYE_R, :2])))
        if eyes and ears:
            d = max(d, 0.6 * float(np.linalg.norm(person[eyes[0], :2] - person[ears[0], :2])))
        # a face is ~2.5 eye-distances wide; mislocated eyes (fast spins) must not make the
        # oval swallow the body, so keep it to a plausible size for this person's height
        d = float(np.clip(d, 0.03 * ph, 0.07 * ph))
        ref = person[eyes, :2].mean(0) if eyes else person[NOSE, :2] - (0, 0.5 * d)
        centre = (int(ref[0]), int(ref[1] + 0.4 * d))
        cv2.ellipse(oval, centre, (int(1.25 * d) + 2, int(1.6 * d) + 2), 0, 0, 360, 1, -1)
    return (oval > 0) & (labels != LBL["hair"])


def temporal_stabilise(masks: np.ndarray, radius=1) -> np.ndarray:
    """Union over a small temporal window so the edit region does not pop."""
    out = masks.copy()
    for t in range(len(masks)):
        lo, hi = max(0, t - radius), min(len(masks), t + radius + 1)
        out[t] = masks[lo:hi].any(0)
    return out


def _iou(a, b):
    x0, y0 = max(a[0], b[0]), max(a[1], b[1])
    x1, y1 = min(a[2], b[2]), min(a[3], b[3])
    inter = max(0, x1 - x0) * max(0, y1 - y0)
    union = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter
    return inter / max(union, 1e-6)


def _kp_dist(a, b, conf_min=0.3):
    """Mean distance between corresponding joints, in units of body height."""
    both = (a[:, 2] >= conf_min) & (b[:, 2] >= conf_min)
    if both.sum() < 4:
        return np.inf
    ok = a[:, 2] >= conf_min
    return float(np.linalg.norm(a[both, :2] - b[both, :2], axis=1).mean()
                 / max(np.ptp(a[ok, 1]), 1.0))


def _appearance(frame, person, conf_min=0.3):
    """Median Lab colour of the torso and of the legs (whatever they wear there), or None."""
    ok = person[:, 2] >= conf_min
    h, w = frame.shape[:2]
    ph = np.ptp(person[ok, 1]) if ok.sum() else 0
    out = []
    for bones in (((SH_L, HIP_L), (SH_R, HIP_R), (SH_L, HIP_R), (SH_R, HIP_L)),
                  ((HIP_L, KN_L), (HIP_R, KN_R), (KN_L, AN_L), (KN_R, AN_R))):
        m = np.zeros((h, w), np.uint8)
        for a, b in bones:
            if ok[a] and ok[b]:
                cv2.line(m, tuple(map(int, person[a, :2])), tuple(map(int, person[b, :2])), 1,
                         max(2, int(0.04 * ph)))
        px = frame[m > 0]
        out.append(cv2.cvtColor(np.median(px, 0).astype(np.uint8).reshape(1, 1, 3),
                                cv2.COLOR_RGB2LAB)[0, 0].astype(float) if len(px) >= 20 else None)
    return out


def _app_dist(a, b):
    d = [np.linalg.norm(x - y) for x, y in zip(a, b) if x is not None and y is not None]
    return float(np.mean(d)) if d else 0.0


def track_ids(kps, conf_min=0.3, max_cost=0.6, max_gap=5, frames=None) -> list[list[int]]:
    """Link per-frame skeletons into tracks (Hungarian matching on joint positions, plus
    clothing colour when frames are given).

    Box overlap alone swaps dance partners, whose boxes overlap almost completely; the
    joints themselves (whose left wrist is where) tell them apart most of the time, but
    partners' joints still cross. Clothing colour settles it: a navy T-shirt and khaki
    shorts cannot become a grey top and jeans from one frame to the next.
    Returns, per frame, a track id for every skeleton in kps[t] (-1 if too few keypoints)."""
    from scipy.optimize import linear_sum_assignment
    prev, last, look, ids = [], [], [], []          # per track: skeleton, frame, appearance
    for t, people in enumerate(kps):
        row = [-1] * len(people)
        dets = [i for i, person in enumerate(people) if (person[:, 2] >= conf_min).sum() >= 5]
        app = {i: _appearance(frames[t], people[i], conf_min) for i in dets} if frames is not None else {}
        live = [k for k in range(len(prev)) if t - last[k] <= max_gap]
        if live and dets:
            box = lambda q: (q[q[:, 2] >= conf_min, 0].min(), q[q[:, 2] >= conf_min, 1].min(),
                             q[q[:, 2] >= conf_min, 0].max(), q[q[:, 2] >= conf_min, 1].max())
            cost = np.array([[_kp_dist(prev[k], people[i], conf_min)
                              + 0.5 * (1 - _iou(box(prev[k]), box(people[i])))
                              + (_app_dist(look[k], app[i]) / 60 if app else 0.0) for i in dets]
                             for k in live])
            cost = np.where(np.isfinite(cost), cost, 1e3)
            for r, c in zip(*linear_sum_assignment(cost)):
                if cost[r, c] <= max_cost:
                    k = live[r]
                    row[dets[c]], prev[k], last[k] = k, people[dets[c]], t
                    if app:                         # slow update: lighting drifts, people don't
                        look[k] = [y if x is None else x if y is None else 0.8 * x + 0.2 * y
                                   for x, y in zip(look[k], app[dets[c]])]
        for i in dets:
            if row[i] < 0:
                row[i] = len(prev)
                prev.append(people[i])
                last.append(t)
                look.append(app.get(i, [None, None]))
        ids.append(row)
    return ids


def upper_body_box(person, w, h, conf_min=0.3):
    """Head-and-shoulders box (x0, y0, x1, y1), or None. Tighter than person_box, so a dance
    partner fills less of the crop when classifying who this is."""
    ok = person[:, 2] >= conf_min
    head = [j for j in (NOSE, EYE_L, EYE_R, EAR_L, EAR_R) if ok[j]]
    if not head or not (ok[SH_L] and ok[SH_R]):
        return None
    hy, sy = person[head, 1].min(), person[[SH_L, SH_R], 1].mean()
    yb = person[[HIP_L, HIP_R], 1].mean() if ok[HIP_L] and ok[HIP_R] else sy + 1.5 * (sy - hy)
    bh = (yb - hy) * 1.25
    bw = max(abs(person[SH_L, 0] - person[SH_R, 0]) * 1.6, bh * 0.75)
    cx = person[[SH_L, SH_R] + head, 0].mean()
    y0 = int(max(0, hy - 0.25 * (sy - hy) - 0.1 * bh))
    y1, x0, x1 = int(min(h, y0 + bh)), int(max(0, cx - bw / 2)), int(min(w, cx + bw / 2))
    return (x0, y0, x1, y1) if y1 - y0 > 10 and x1 - x0 > 10 else None


VLM_QUESTION = (
    "These are {n} crops of the same video. The person to describe is the one outlined in "
    "red; ignore everyone else. Answer with one JSON object only, no other text, with keys:\n"
    '"age": "child" (under 13), "teen" (13-19) or "adult";\n'
    '"sex": "male" or "female";\n'
    '"top": colour and garment on their upper body, e.g. "grey knit tank top";\n'
    '"bottom": colour and garment on their lower body, e.g. "dark blue jeans";\n'
    '"style": 2-4 words for their overall style, e.g. "casual summer streetwear".')


FIT_QUESTION = (
    "These are {n} crops of the same video. Look only at the person outlined in red. Answer "
    "with one JSON object only, no other text, with keys:\n"
    '"top_fit": how their upper-body garment fits: "tight" (clings to the body, shows its '
    'shape: fitted tank top, bodysuit, leotard), "regular" or "loose";\n'
    '"bottom_fit": how their lower-body garment fits: "tight" (skinny jeans, leggings, '
    'tights, pencil skirt), "regular" or "loose".')


def _vlm_path():
    """Qwen3.5-4B (vision). VLM_PATH overrides; else the HF cache snapshot (works offline)."""
    import glob
    if os.environ.get("VLM_PATH"):
        return os.environ["VLM_PATH"]
    snaps = glob.glob(os.path.expanduser(
        "~/.cache/huggingface/hub/models--Qwen--Qwen3.5-4B/snapshots/*/config.json"))
    return os.path.dirname(snaps[0]) if snaps else "Qwen/Qwen3.5-4B"


def _parse_person(ans: str) -> dict | None:
    """First JSON object in the answer (the model sometimes wraps it in a list or fences)."""
    try:
        i = ans.index("{")
        a, _ = json.JSONDecoder().raw_decode(ans[i:])
    except ValueError:
        return None
    if not isinstance(a, dict) or a.get("age") not in ("child", "teen", "adult") \
            or a.get("sex") not in ("male", "female"):
        return None
    return a


def _track_crops(frames, kps, hits, conf_min=0.3):
    """3 crops of one track (start, middle, end) with the person outlined in red and
    everyone else dimmed, for the VLM."""
    from PIL import Image
    H, W = frames[0].shape[:2]
    crops = []
    for t, i in [hits[j] for j in np.linspace(0, len(hits) - 1, 3).astype(int)]:
        person = kps[t][i]
        ok = person[:, 2] >= conf_min
        x0, y0, bw, bh = person_box(person, W, H, conf_min)
        pad = int(0.35 * bw)                    # some context around them, then outline
        X0, Y0 = max(0, x0 - pad), max(0, y0 - pad // 2)
        X1, Y1 = min(W, x0 + bw + pad), min(H, y0 + bh + pad // 2)
        im = frames[t][Y0:Y1, X0:X1].copy()
        ph = np.ptp(person[ok, 1])
        # box from head, torso and legs only: an arm reaching out to hold a partner's
        # hand would otherwise put the partner inside the box too
        core_j = ok & np.isin(np.arange(17), [0, 1, 2, 3, 4, 5, 6, 11, 12, 13, 14, 15, 16])
        xs = person[core_j if core_j.sum() >= 3 else ok, 0]
        box = (int(xs.min() - 0.1 * ph) - X0, int(person[ok, 1].min() - 0.2 * ph) - Y0,
               int(xs.max() + 0.1 * ph) - X0, int(person[ok, 1].max() + 0.08 * ph) - Y0)
        inside = np.zeros(im.shape[:2], bool)
        inside[max(0, box[1]):max(0, box[3]), max(0, box[0]):max(0, box[2])] = True
        im[~inside] = (im[~inside] * 0.35).astype(np.uint8)   # dim everyone else
        cv2.rectangle(im, box[:2], box[2:], (255, 0, 0), max(2, im.shape[0] // 120))
        s = 336 / im.shape[0]
        crops.append(Image.fromarray(cv2.resize(im, None, fx=s, fy=s,
                                                interpolation=cv2.INTER_CUBIC)))
    return crops


def _load_vlm():
    from transformers import AutoModelForImageTextToText, AutoProcessor
    path = _vlm_path()
    model = AutoModelForImageTextToText.from_pretrained(path, dtype=torch.bfloat16,
                                                        device_map=DEVICE).eval()
    return model, AutoProcessor.from_pretrained(path)


def _ask_vlm(model, proc, crops, question) -> str:
    msgs = [{"role": "user", "content": [{"type": "image"} for _ in crops]
             + [{"type": "text", "text": question.format(n=len(crops))}]}]
    text = proc.apply_chat_template(msgs, add_generation_prompt=True, enable_thinking=False)
    inp = proc(text=[text], images=crops, return_tensors="pt").to(DEVICE)
    with torch.no_grad():
        gen = model.generate(**inp, max_new_tokens=120, do_sample=False)
    return proc.batch_decode(gen[:, inp.input_ids.shape[1]:], skip_special_tokens=True)[0]


def _hits(ids):
    seen: dict[int, list] = {}
    for t, row in enumerate(ids):
        for i, k in enumerate(row):
            if k >= 0:
                seen.setdefault(k, []).append((t, i))
    return seen


def classify_fit(frames, kps, ids, people, conf_min=0.3) -> dict[int, dict]:
    """Adds top_fit / bottom_fit ("tight", "regular", "loose") to every teen or adult in
    people (as from classify_people), asked separately so the earlier verdicts stay as
    they were. Tracks that inherited their profile inherit the fit too."""
    model, proc = _load_vlm()
    seen = _hits(ids)
    for k, v in people.items():
        if v.get("profile") in ("man", "woman") and "age" in v and k in seen:
            ans = _ask_vlm(model, proc, _track_crops(frames, kps, seen[k], conf_min),
                           FIT_QUESTION)
            try:
                a, _ = json.JSONDecoder().raw_decode(ans[ans.index("{"):])
            except ValueError:
                a = {}
            for key in ("top_fit", "bottom_fit"):
                val = a.get(key) if isinstance(a, dict) else None
                v[key] = val if val in ("tight", "regular", "loose") else "regular"
    for v in people.values():
        src = v.get("inherited_from")
        if src is not None and src in people:
            v["top_fit"] = people[src].get("top_fit", "regular")
            v["bottom_fit"] = people[src].get("bottom_fit", "regular")
    del model
    torch.cuda.empty_cache()
    return people


def classify_people(frames, kps, ids, conf_min=0.3, min_frames=5) -> dict[int, dict]:
    """Per tracked person: age group, sex and what they wear, from a small vision-language
    model (Qwen3.5-4B) shown 3 crops of them with their box outlined.

    profile: "skip" for children (left exactly as filmed), "man" / "woman" for teenagers
    and adults, None if the answer could not be read (the coverage level applies).
    Appearance-based, so it will be wrong sometimes; the result is cached in prep/ and can
    be edited by hand. (CLIP zero-shot was tried first and called slim adult women
    "children" in a third of frames.)"""
    model, proc = _load_vlm()
    seen = _hits(ids)
    out = {}
    for k, hits in seen.items():
        out[k] = dict(frames=len(hits), profile=None)
        if len(hits) < min_frames:
            continue
        a = _parse_person(_ask_vlm(model, proc, _track_crops(frames, kps, hits, conf_min),
                                   VLM_QUESTION))
        if a is None:
            continue
        out[k].update({kk: a.get(kk) for kk in ("age", "sex", "top", "bottom", "style")})
        out[k]["profile"] = ("skip" if a["age"] == "child" else
                             "woman" if a["sex"] == "female" else "man")
    # A track often breaks when someone turns away, leaving short pieces that were not
    # asked about. Let an unknown piece inherit from a known track that ends just before
    # it starts (or starts just after it ends) in the same place; otherwise a woman's
    # headscarf would vanish whenever she turns round.
    ends = {k: (h[0], h[-1]) for k, h in seen.items()}
    for k, (first, last) in ends.items():
        if out[k]["profile"] is not None:
            continue
        best_d, src = 1.0, None
        for j, (f2, l2) in ends.items():
            if out[j]["profile"] is None or j == k:
                continue
            if 0 < first[0] - l2[0] <= 10:
                d = _kp_dist(kps[l2[0]][l2[1]], kps[first[0]][first[1]], conf_min)
            elif 0 < f2[0] - last[0] <= 10:
                d = _kp_dist(kps[last[0]][last[1]], kps[f2[0]][f2[1]], conf_min)
            else:
                continue
            if d < best_d:
                best_d, src = d, j
        if src is not None:
            out[k].update(profile=out[src]["profile"], inherited_from=int(src))
    del model
    torch.cuda.empty_cache()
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


def garment_colours(crop, lab, pk, conf_min=0.3):
    """Median RGB of this person's own top and bottoms, sampled on their own torso and
    legs (the crop also holds neighbours), skipping pixels with their own skin's hue."""
    h, w = lab.shape
    ok = pk[:, 2] >= conf_min
    top, legs = np.zeros((h, w), np.uint8), np.zeros((h, w), np.uint8)
    ph = np.ptp(pk[ok, 1]) if ok.sum() else h
    if ok[[SH_L, SH_R, HIP_R, HIP_L]].all():
        cv2.fillConvexPoly(top, pk[[SH_L, SH_R, HIP_R, HIP_L], :2].astype(np.int32), 1)
    for a, b in ((HIP_L, KN_L), (HIP_R, KN_R), (KN_L, AN_L), (KN_R, AN_R)):
        if ok[a] and ok[b]:
            cv2.line(legs, tuple(map(int, pk[a, :2])), tuple(map(int, pk[b, :2])), 1,
                     max(2, int(0.04 * ph)))
    labc = cv2.cvtColor(crop, cv2.COLOR_RGB2LAB).astype(np.float32)
    skin = np.isin(lab, SKIN_LABELS) & ((top | legs) > 0)
    ref = np.median(labc[skin], 0) if skin.sum() > 50 else None
    not_skin = (np.linalg.norm(labc[..., 1:] - ref[1:], axis=-1) > 7) if ref is not None \
        else ~skin_ycrcb(crop)

    def med(region, ids):
        m = (region > 0) & np.isin(lab, ids) & not_skin
        return tuple(int(v) for v in np.median(crop[m], 0)) if m.sum() > 60 else None
    t = med(top, (LBL["upper"], LBL["dress"]))
    b = med(legs, (LBL["pants"], LBL["skirt"], LBL["dress"]))
    return t or b, b or t


def _body_shape(person, h, w, conf_min=0.3):
    """Rough silhouette from the skeleton alone: thick bones plus a head disc."""
    ok = person[:, 2] >= conf_min
    m = np.zeros((h, w), np.uint8)
    if ok.sum() < 3:
        return m > 0
    ph = np.ptp(person[ok, 1])
    for a, b in LEVEL_BONES[2] + [(SH_L, SH_R), (HIP_L, HIP_R), (SH_L, HIP_L), (SH_R, HIP_R)]:
        if ok[a] and ok[b]:
            cv2.line(m, tuple(map(int, person[a, :2])), tuple(map(int, person[b, :2])), 1,
                     max(2, int(0.1 * ph)))
    if ok[[SH_L, SH_R, HIP_R, HIP_L]].all():
        cv2.fillConvexPoly(m, person[[SH_L, SH_R, HIP_R, HIP_L], :2].astype(np.int32), 1)
    head = [j for j in (NOSE, EYE_L, EYE_R, EAR_L, EAR_R) if ok[j]]
    if head:
        c = person[head, :2].mean(0)
        cv2.circle(m, (int(c[0]), int(c[1])), int(0.1 * ph) + 2, 1, -1)
    return m > 0


def people_masks(frames, kps, level, shape="garment", min_h=40, small_frac=0.3, conf_min=0.3,
                 profiles=None, tracks=None, fits=None):
    """Coverage masks built one person at a time, each in its own enlarged crop.

    The frame-level parser sees the whole frame squashed to 512x512, where people in the
    background are a few pixels wide and their bare legs are never found. Here every
    detected person is cropped, scaled to PERSON_CROP, parsed and masked with only their
    own skeleton, then pasted back. People who are already covered get no mask.

    People shorter than small_frac of the frame (a seated audience) get the tighter
    skin-shaped mask: their garment capsules merge into long horizontal bands, which the
    video model fills with dark bars, and at that size an arm-shaped hole matters less.

    profiles: optional per-frame list of a PROFILES key (or None, or "skip" for a child:
    no mask at all, and the loose masks of people around them may not cover them) for
    each skeleton.
    tracks: optional per-frame track ids (as from track_ids); each tracked person then
    gets one garment colour for the whole clip, so the hint does not flicker.
    fits: optional per-frame (top tight, bottom tight) per skeleton; see coverage_mask's
    loose.
    Returns (core, edit, hair, draft, loose, loose_rgb): hair is the headscarf part of core, kept apart
    because the skin-colour score cannot see it; draft is an RGB hint per editable pixel,
    the colour of the garment that pixel extends (top, bottoms; a headscarf takes the top's
    colour), so a video model can continue each person's own clothes. loose / loose_rgb
    are the added width of tight trousers, already drawn (see coverage_mask's loose).
    """
    parser = Parser()
    H, W = frames[0].shape[:2]
    core = np.zeros((len(frames), H, W), bool)
    edit, faces, hair = np.zeros_like(core), np.zeros_like(core), np.zeros_like(core)
    draft = np.zeros((len(frames), H, W, 3), np.uint8)
    loose, loose_rgb = np.zeros_like(core), np.zeros_like(draft)
    kid_all, front = np.zeros_like(core), np.zeros_like(core)
    fallback = (90, 90, 110)
    placed = []            # (t, box, part map, track id, top colour, bottom colour)
    for t, (f, people) in enumerate(zip(frames, kps)):
        jobs, kids = [], []                          # kids: (silhouette, height)
        for i, person in enumerate(people):
            ok = person[:, 2] >= conf_min
            if ok.sum() < 5 or np.ptp(person[ok, 1]) < min_h:
                continue
            prof = profiles[t][i] if profiles else None
            if prof == "skip":
                kids.append((_body_shape(person, H, W, conf_min), np.ptp(person[ok, 1])))
                kid_all[t] |= kids[-1][0]
                continue
            x0, y0, bw, bh = person_box(person, W, H, conf_min)
            crop = cv2.resize(f[y0:y0 + bh, x0:x0 + bw], PERSON_CROP, interpolation=cv2.INTER_CUBIC)
            pk = person.copy()
            pk[:, 0] = (pk[:, 0] - x0) * PERSON_CROP[0] / bw
            pk[:, 1] = (pk[:, 1] - y0) * PERSON_CROP[1] / bh
            small = np.ptp(person[ok, 1]) < small_frac * H
            tid = tracks[t][i] if tracks else None
            fit = fits[t][i] if fits else (False, False)
            jobs.append((crop, pk, (x0, y0, bw, bh), "skin" if small else shape, prof, tid, fit))
        if not jobs:
            continue
        # smallest (furthest) first, so where people overlap the nearer one's hint wins
        jobs.sort(key=lambda j: j[2][3])
        for (crop, pk, (x0, y0, bw, bh), sh, prof, tid, fit), lab in zip(jobs, parser([j[0] for j in jobs])):
            info = {}
            c, e = coverage_mask(lab, pk[None], crop, level, conf_min, shape=sh, profile=prof,
                                 info=info, loose=fit)
            back = lambda m: cv2.resize(m.astype(np.uint8), (bw, bh),
                                        interpolation=cv2.INTER_NEAREST) > 0
            top_c, bot_c = garment_colours(crop, lab, pk, conf_min)
            part = cv2.resize(info["part"], (bw, bh), interpolation=cv2.INTER_NEAREST)
            placed.append((t, (x0, y0, bw, bh), part, tid, top_c, bot_c))
            core[t, y0:y0 + bh, x0:x0 + bw] |= back(c & (lab != LBL["hair"]))
            hair[t, y0:y0 + bh, x0:x0 + bw] |= back(c & (lab == LBL["hair"]))
            # a child is protected from the loose masks of people around them; only
            # someone far bigger (clearly in front, like a dancer before a seated
            # audience) may cover them
            e = back(e)
            ph = np.ptp(pk[pk[:, 2] >= conf_min, 1]) * bh / PERSON_CROP[1]
            for kid, kh in kids:
                k_box = kid[y0:y0 + bh, x0:x0 + bw]
                if ph < 2.5 * kh:
                    e &= ~k_box
                else:
                    front[t, y0:y0 + bh, x0:x0 + bw] |= e & k_box
            edit[t, y0:y0 + bh, x0:x0 + bw] |= e
            lz = back(info["loose"]) & e
            if lz.any():
                ext = cv2.resize(info["loose_rgb"], (bw, bh), interpolation=cv2.INTER_LINEAR)
                loose[t, y0:y0 + bh, x0:x0 + bw] |= lz
                loose_rgb[t, y0:y0 + bh, x0:x0 + bw][lz] = ext[lz]
            faces[t, y0:y0 + bh, x0:x0 + bw] |= back(own_faces(lab, pk[None], conf_min))
    # one colour per tracked person and garment for the whole clip (median of what was
    # seen), then paint the hints smallest-first so a nearer person's hint wins
    per_track: dict = {}
    for _, _, _, tid, top_c, bot_c in placed:
        if tid is not None:
            per_track.setdefault(tid, ([], []))
            if top_c:
                per_track[tid][0].append(top_c)
            if bot_c:
                per_track[tid][1].append(bot_c)
    med = lambda cs: tuple(int(v) for v in np.median(cs, 0)) if cs else None
    per_track = {k: (med(a), med(b)) for k, (a, b) in per_track.items()}
    for t, (x0, y0, bw, bh), part, tid, top_c, bot_c in placed:
        if tid in per_track:
            top_c, bot_c = per_track[tid]
        top_c = top_c or bot_c or fallback
        bot_c = bot_c or top_c
        lut = np.array([(0, 0, 0), top_c, bot_c, top_c], np.uint8)
        sub = draft[t, y0:y0 + bh, x0:x0 + bw]
        sub[part > 0] = lut[part[part > 0]]
    # one person's garment must not paint over another person's face
    edit &= ~faces
    loose &= ~faces
    edit = temporal_stabilise(edit)
    # ...and children stay protected after the temporal union too (which would otherwise
    # bring back pixels from frames where the child was not detected), except where
    # someone clearly in front of them covers them
    edit &= ~(temporal_stabilise(kid_all) & ~temporal_stabilise(front))
    loose &= edit
    # pixels added by the temporal union take the hint of the neighbouring frame
    for t in range(len(frames)):
        miss = edit[t] & (draft[t].sum(-1) == 0)
        for u in (t - 1, t + 1):
            if miss.any() and 0 <= u < len(frames):
                src = miss & (draft[u].sum(-1) > 0)
                draft[t][src] = draft[u][src]
                miss &= ~src
    return core, edit, hair, draft, loose, loose_rgb


def reference_crops(frames, kps, ids, people, mode="main", max_n=3, conf_min=0.3):
    """Cut-outs of the main people's own clothes on white, for a video model's reference
    images (so a redrawn garment keeps its real colour and fabric, not just a colour hint).

    mode "main": the up to max_n biggest men/women (at least half the tallest one's height);
    "redrawn": only those of them with a tight verdict, whose clothes get redrawn loose.
    Each person is cut out in the frame where they are big and overlap others least (and
    not at all if they always overlap someone), once per described outfit.
    """
    H, W = frames[0].shape[:2]
    best: dict = {}                                   # track -> (score, t, i, height)
    for t, (people_t, row) in enumerate(zip(kps, ids)):
        shapes = [_body_shape(p, H, W, conf_min) for p in people_t]
        for i, (person, k) in enumerate(zip(people_t, row)):
            v = people.get(k, {}) if k >= 0 else {}
            ok = person[:, 2] >= conf_min
            if v.get("profile") not in ("man", "woman") or ok.sum() < 10:
                continue
            ph = np.ptp(person[ok, 1])
            others = np.zeros((H, W), bool)
            for j, sh in enumerate(shapes):
                if j != i:
                    others |= sh
            own = shapes[i]
            overlap = (own & others).sum() / max(own.sum(), 1)
            if overlap > 0.1:                         # a partner's clothes would get in
                continue
            score = ph * (1 - overlap) ** 2
            if k not in best or score > best[k][0]:
                best[k] = (score, t, i, max(ph, best.get(k, (0, 0, 0, 0))[3]))
    if not best:
        return []
    tallest = max(b[3] for b in best.values())
    keep = [k for k, b in best.items() if b[3] >= 0.5 * tallest]
    if mode == "redrawn":
        keep = [k for k in keep if "tight" in (people[k].get("top_fit"), people[k].get("bottom_fit"))]
    keep = sorted(keep, key=lambda k: -best[k][3])
    seen = set()                                      # one track per described outfit
    keep = [k for k in keep if not ((people[k].get("top"), people[k].get("bottom")) in seen
                                    or seen.add((people[k].get("top"), people[k].get("bottom"))))]
    keep = keep[:max_n]
    parser, out = Parser(), []
    for k in keep:
        _, t, i, _ = best[k]
        person = kps[t][i]
        x0, y0, bw, bh = person_box(person, W, H, conf_min)
        crop = cv2.resize(frames[t][y0:y0 + bh, x0:x0 + bw], PERSON_CROP, interpolation=cv2.INTER_CUBIC)
        lab = parser([crop])[0]
        own = cv2.resize(_body_shape(person, H, W, conf_min)[y0:y0 + bh, x0:x0 + bw].astype(np.uint8),
                         PERSON_CROP, interpolation=cv2.INTER_NEAREST)
        own = cv2.dilate(own, np.ones((25, 25), np.uint8)) > 0
        cloth = np.isin(lab, CLOTH_LABELS) & own
        if cloth.sum() < 500:
            continue
        img = np.full_like(crop, 255)
        img[cloth] = crop[cloth]
        ys, xs = np.nonzero(cloth)
        out.append(img[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
        print(f"reference: track {k} frame {t} ({people[k].get('top')} | {people[k].get('bottom')})")
    return out


@dataclass
class Prepared:
    frames: list[np.ndarray]
    labels: np.ndarray        # (T, H, W) uint8
    core: np.ndarray          # (T, H, W) bool
    edit: np.ndarray          # (T, H, W) bool
    kps: list[np.ndarray]
    garment_rgb: tuple[int, int, int]
    style_prompt: str
    draft: np.ndarray | None = None   # (T, H, W, 3) per-pixel garment colour hint, or None
    loose: np.ndarray | None = None   # (T, H, W) added trouser width, drawn in loose_rgb
    loose_rgb: np.ndarray | None = None
    refs: list | None = None          # RGB cut-outs of people's own clothes (reference images)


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
            mask_shape="skin", rules="level", refs="none") -> Prepared:
    """rules="gendered" (with mask_shape="people") applies PROFILES per person, chosen by
    classify_people; its verdicts are cached in prep/people.json and can be corrected."""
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
    people = None
    if rules == "gendered":
        f_people = cache / "people.json"
        ids = track_ids(kps, frames=frames)
        if f_people.exists():
            people = {int(k): v for k, v in json.loads(f_people.read_text()).items()}
        else:
            people = classify_people(frames, kps, ids)
        if any(v.get("profile") in ("man", "woman") and "bottom_fit" not in v
               for v in people.values()):
            people = classify_fit(frames, kps, ids, people)
        f_people.write_text(json.dumps(people, indent=1))
    if mask_shape == "people":
        gendered = rules == "gendered"
        f_pm = cache / f"masks_L{level}-people{'-gendered-fit3' if gendered else ''}.npz"
        if f_pm.exists():                              # ~800 crops to parse; cache them
            m = np.load(f_pm)
            core, edit = m["core"], m["edit"]
            draft = m["draft"] if "draft" in m else None
            loose = m["loose"] if "loose" in m else None
            loose_rgb = m["loose_rgb"] if "loose" in m else None
        else:
            profiles = ([[people[k]["profile"] if k >= 0 else None for k in row] for row in ids]
                        if gendered else None)
            tight = lambda v: (v.get("top_fit") == "tight", v.get("bottom_fit") == "tight")
            fits = ([[tight(people[k]) if k >= 0 else (False, False) for k in row]
                     for row in ids] if gendered else None)
            core, edit, hair, draft, loose, loose_rgb = people_masks(frames, kps, level, profiles=profiles,
                                                   tracks=ids if gendered else None, fits=fits)
            if not gendered:
                # plus the frame-level garment mask, which sometimes catches more of the
                # main people (e.g. where partners overlap and one crop holds both). Not
                # with dress codes: it would apply the level to everyone.
                fc, fe = zip(*[coverage_mask(l, k, f, level, shape="garment")
                               for l, k, f in zip(labels, kps, frames)])
                core, edit = core | np.stack(fc), edit | temporal_stabilise(np.stack(fe))
            if not gendered:
                loose = loose_rgb = None
            save_npz(f_pm, core=core, edit=edit, hair=hair, draft=draft,
                     **({"loose": loose, "loose_rgb": loose_rgb} if loose is not None else {}))
    else:
        draft = loose = loose_rgb = None
        core, edit = zip(*[coverage_mask(l, k, f, level, shape=mask_shape)
                           for l, k, f in zip(labels, kps, frames)])
        core, edit = np.stack(core), temporal_stabilise(np.stack(edit))
    colour = dominant_garment_colour(frames, labels)
    sp_file = cache / "style_prompt.txt"
    if style_prompt is None and sp_file.exists():
        style_prompt = sp_file.read_text().strip()
    if style_prompt is None and people is not None:
        style_prompt = dress_code_prompt(people)
    if style_prompt is None:
        style_prompt = default_style_prompt(colour, level)
    ref_imgs = (reference_crops(frames, kps, ids, people, refs)
                if refs != "none" and people is not None else None)
    return Prepared(frames, labels, core, edit, kps, colour, style_prompt, draft,
                    loose, loose_rgb, ref_imgs)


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


def dress_code_prompt(people: dict) -> str:
    """One prompt for the whole scene that asks for everyone's *own* clothes, lengthened
    where needed. It names no particular garment: the per-pixel colour hint binds each
    person to their own colours. (Listing the main people's outfits as examples leaked
    between people: the dancer came out in an audience member's denim jacket.)
    Children are not mentioned."""
    main = [v for v in people.values() if v.get("profile") in ("man", "woman")]
    styles = [v.get("style") or "everyday" for v in main]
    style = max(set(styles), key=styles.count) if styles else "everyday"
    out = (f"people in their own {style} clothes. Every person keeps their own clothing: the "
           f"same garments, colours, fabrics and style as they already wear, and the colours "
           f"already sketched on them. Only bare skin is covered, by extending the garment "
           f"already there: sleeves made longer, trouser legs or skirts made longer")
    if any(v["profile"] == "woman" for v in main):
        out += (". Every woman and teenage girl wears a headscarf (hijab): a simple scarf "
                "wrapped over all of her hair and her neck, in a colour that matches her own "
                "top, with her face visible; no hair shows. Her top has a high round neckline "
                "and a closed back")
    if any(v.get("top_fit") == "tight" or v.get("bottom_fit") == "tight" for v in main):
        out += (". Nothing is tight or form-fitting: tight clothes are redrawn loose in the "
                "same fabric and colour, so skinny jeans or leggings become loose, straight "
                "wide-leg trousers, and a fitted top becomes a loose, relaxed top that hangs "
                "away from the body")
    return out


def feather_composite(orig: np.ndarray, new: np.ndarray, mask: np.ndarray, px=4) -> np.ndarray:
    a = cv2.GaussianBlur(mask.astype(np.float32), (2 * px + 1, 2 * px + 1), 0)[..., None]
    a = np.maximum(a, mask[..., None].astype(np.float32) * (mask[..., None] > 0))
    return (orig * (1 - a) + new * a).clip(0, 255).astype(np.uint8)


def overlay_mask(frame, mask, colour=(255, 0, 80), alpha=0.45):
    out = frame.astype(np.float32).copy()
    out[mask] = out[mask] * (1 - alpha) + np.array(colour) * alpha
    return out.astype(np.uint8)
