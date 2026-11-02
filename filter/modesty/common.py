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

# Per-person dress codes (--rules gendered), used instead of the coverage level:
#   man    a shirt (torso, sleeves at least to the elbow) and trousers to the ankle
#   woman  only face and hands visible: arms to the wrist, legs and feet, and a
#          headscarf over the hair and neck
PROFILES = {
    "man": dict(bones=LEVEL_BONES[1] + [(KN_L, AN_L), (KN_R, AN_R)], feet=False, head=False),
    "woman": dict(bones=LEVEL_BONES[2], feet=True, head=True),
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
                  conf_min=0.3, shape="skin", back_tol=7.0,
                  profile: str | None = None) -> tuple[np.ndarray, np.ndarray]:
    """Return (core, edit) boolean masks for one frame.

    core: the exposed skin that must end up covered (used for scoring).
    edit: what the generators may repaint. shape="skin" grows core a little, so the hole
          still has the outline of a bare arm; shape="garment" is a loose sleeve/trouser
          capsule along each bone plus the torso and existing clothing, so the hole has the
          outline of a garment instead (hands, feet and face stay protected).
    profile: a PROFILES key; replaces the level's bones, and can add feet and a headscarf
          (hair, plus a hood around the head and neck; the face itself stays protected).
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
    bones = prof["bones"]
    all_bones = LEVEL_BONES[2]
    hair = labels == LBL["hair"]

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
            if prof["feet"] and b_i in (AN_L, AN_R):
                beyond = t > 1.6                   # feet are covered too: only hands stay
                distal = False
            keep = ((a_i, b_i) in bones) & ~beyond
            closer = d < best_d
            best_d = np.where(closer, d, best_d)
            best_keep = np.where(closer, keep, best_keep)
            best_beyond = np.where(closer, beyond & distal, best_beyond)
            # (a bone longer than ~half the body is a mis-linked skeleton, not a limb)
            if shape == "garment" and (a_i, b_i) in bones and np.hypot(*(b - a)) < 0.45 * ph:
                # loose sleeve / trouser leg, cut square just short of the hand or foot
                r = ph * (0.075 if a_i >= HIP_L else 0.055)
                pg |= (d < r) & (t < (0.95 if distal else 1.6 if prof["feet"] else 1.5))
        # best_beyond is relative to *this* person's bones over the whole frame, so limit
        # it to their own hands/feet; otherwise one audience member protects the dancer
        hands |= limb_skin & best_beyond & (best_d < 0.12 * ph)
        limb_len = max(person_h * 0.25, 20)
        pcore = limb_skin & best_keep & (best_d < limb_len)
        core |= pcore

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
            pg |= (hood > 0) | cv2.dilate(phead.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0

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
            if prof["head"]:
                # her whole torso must be covered, skin or not: the skin tests above miss
                # a bare back when a partner's arm (other skin) sits across it
                core |= torso & (labels != LBL["bg"]) & ~hair & ~face
        # only re-dress the main people, and only if they have skin to cover; pose also
        # finds the whole (smaller, seated) audience
        if shape == "garment" and (pcore | phead).sum() >= 300 and ph >= 0.5 * max(heights):
            garment |= pg

    if level >= 3 and not profile:
        core |= hair

    core = cv2.morphologyEx(core.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    grow = int(max(5, 0.035 * person_h))
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * grow + 1, 2 * grow + 1))
    edit = cv2.dilate(core.astype(np.uint8), k) > 0
    protect = face.copy()
    if shape == "garment":
        near = cv2.dilate(garment.astype(np.uint8), k) > 0
        edit |= garment | (np.isin(labels, CLOTH_LABELS) & near)
        protect |= np.isin(labels, (LBL["lshoe"], LBL["rshoe"])) | hands
    # never repaint faces, or (for garment masks) hands and shoes
    edit &= ~protect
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


def track_ids(kps, conf_min=0.3, max_cost=0.6, max_gap=5) -> list[list[int]]:
    """Link per-frame skeletons into tracks (Hungarian matching on joint positions).

    Box overlap alone swaps dance partners, whose boxes overlap almost completely; the
    joints themselves (whose left wrist is where) tell them apart.
    Returns, per frame, a track id for every skeleton in kps[t] (-1 if too few keypoints)."""
    from scipy.optimize import linear_sum_assignment
    prev, last, ids = [], [], []                    # per track: last skeleton, last frame
    for t, people in enumerate(kps):
        row = [-1] * len(people)
        dets = [i for i, person in enumerate(people) if (person[:, 2] >= conf_min).sum() >= 5]
        live = [k for k in range(len(prev)) if t - last[k] <= max_gap]
        if live and dets:
            box = lambda q: (q[q[:, 2] >= conf_min, 0].min(), q[q[:, 2] >= conf_min, 1].min(),
                             q[q[:, 2] >= conf_min, 0].max(), q[q[:, 2] >= conf_min, 1].max())
            cost = np.array([[_kp_dist(prev[k], people[i], conf_min)
                              + 0.5 * (1 - _iou(box(prev[k]), box(people[i]))) for i in dets]
                             for k in live])
            cost = np.where(np.isfinite(cost), cost, 1e3)
            for r, c in zip(*linear_sum_assignment(cost)):
                if cost[r, c] <= max_cost:
                    k = live[r]
                    row[dets[c]], prev[k], last[k] = k, people[dets[c]], t
        for i in dets:
            if row[i] < 0:
                row[i] = len(prev)
                prev.append(people[i])
                last.append(t)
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


def classify_people(frames, kps, ids, conf_min=0.3, per_track=8,
                    repo="~/models/clip-vit-large-patch14") -> dict[int, dict]:
    """Zero-shot man / woman / child per tracked person (CLIP on head-and-shoulders crops,
    averaged over up to per_track frames, so one person cannot flip mid-clip).

    Appearance-based, so it will be wrong sometimes; the result is cached in prep/ and can
    be edited by hand. Children and low-confidence people get None (the level default)."""
    from transformers import CLIPModel, CLIPProcessor
    path = os.path.expanduser(repo)
    model = CLIPModel.from_pretrained(path, torch_dtype=torch.float16).to(DEVICE).eval()
    proc = CLIPProcessor.from_pretrained(path)
    classes = {"man": ["a photo of a man", "a photo of an adult man"],
               "woman": ["a photo of a woman", "a photo of an adult woman"],
               "child": ["a photo of a child", "a photo of a little boy", "a photo of a little girl"]}
    texts = [s for v in classes.values() for s in v]
    owner = [k for k, v in classes.items() for _ in v]
    H, W = frames[0].shape[:2]
    seen: dict[int, list] = {}
    for t, row in enumerate(ids):
        for i, k in enumerate(row):
            if k >= 0:
                seen.setdefault(k, []).append((t, i))
    out = {}
    with torch.no_grad():
        # (transformers 5 returns an output object; the projected embedding is pooler_output)
        feats = lambda o: o if torch.is_tensor(o) else o.pooler_output
        tf = feats(model.get_text_features(**proc(text=texts, return_tensors="pt",
                                                  padding=True).to(DEVICE)))
        tf = tf / tf.norm(dim=-1, keepdim=True)
        for k, hits in seen.items():
            pick = [hits[j] for j in np.linspace(0, len(hits) - 1, min(per_track, len(hits))).astype(int)]
            crops = []
            for t, i in pick:
                b = upper_body_box(kps[t][i], W, H, conf_min)
                if b is None:
                    x0, y0, bw, bh = person_box(kps[t][i], W, H, conf_min)
                    b = (x0, y0, x0 + bw, y0 + bh)
                crops.append(frames[t][b[1]:b[3], b[0]:b[2]])
            imf = feats(model.get_image_features(**proc(images=crops, return_tensors="pt").to(DEVICE)))
            imf = imf / imf.norm(dim=-1, keepdim=True)
            pr = (100 * imf @ tf.T).softmax(-1).float().mean(0).cpu().numpy()
            score = {c: float(sum(pr[j] for j, o in enumerate(owner) if o == c)) for c in classes}
            best = max(score, key=score.get)
            out[k] = dict(cls=best, p=round(score[best], 3), frames=len(hits),
                          profile=best if best in PROFILES and score[best] >= 0.6 else None)
    # A track often breaks when someone turns away, and the back-view piece cannot be
    # judged (no face). Let an unsure piece inherit from a confident track that ends just
    # before it starts (or starts just after it ends) in the same place; otherwise a
    # woman's headscarf would vanish whenever she turns round.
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


def people_masks(frames, kps, level, shape="garment", min_h=40, small_frac=0.3, conf_min=0.3,
                 profiles=None):
    """Coverage masks built one person at a time, each in its own enlarged crop.

    The frame-level parser sees the whole frame squashed to 512x512, where people in the
    background are a few pixels wide and their bare legs are never found. Here every
    detected person is cropped, scaled to PERSON_CROP, parsed and masked with only their
    own skeleton, then pasted back. People who are already covered get no mask.

    People shorter than small_frac of the frame (a seated audience) get the tighter
    skin-shaped mask: their garment capsules merge into long horizontal bands, which the
    video model fills with dark bars, and at that size an arm-shaped hole matters less.

    profiles: optional per-frame list of a PROFILES key (or None) for each skeleton.
    Returns (core, edit, hair): hair is the headscarf part of core, kept apart because the
    skin-colour score cannot see it.
    """
    parser = Parser()
    H, W = frames[0].shape[:2]
    core = np.zeros((len(frames), H, W), bool)
    edit, faces, hair = np.zeros_like(core), np.zeros_like(core), np.zeros_like(core)
    for t, (f, people) in enumerate(zip(frames, kps)):
        jobs = []
        for i, person in enumerate(people):
            ok = person[:, 2] >= conf_min
            if ok.sum() < 5 or np.ptp(person[ok, 1]) < min_h:
                continue
            prof = profiles[t][i] if profiles else None
            x0, y0, bw, bh = person_box(person, W, H, conf_min)
            crop = cv2.resize(f[y0:y0 + bh, x0:x0 + bw], PERSON_CROP, interpolation=cv2.INTER_CUBIC)
            pk = person.copy()
            pk[:, 0] = (pk[:, 0] - x0) * PERSON_CROP[0] / bw
            pk[:, 1] = (pk[:, 1] - y0) * PERSON_CROP[1] / bh
            small = np.ptp(person[ok, 1]) < small_frac * H
            jobs.append((crop, pk, (x0, y0, bw, bh), "skin" if small else shape, prof))
        if not jobs:
            continue
        for (crop, pk, (x0, y0, bw, bh), sh, prof), lab in zip(jobs, parser([j[0] for j in jobs])):
            c, e = coverage_mask(lab, pk[None], crop, level, conf_min, shape=sh, profile=prof)
            back = lambda m: cv2.resize(m.astype(np.uint8), (bw, bh),
                                        interpolation=cv2.INTER_NEAREST) > 0
            core[t, y0:y0 + bh, x0:x0 + bw] |= back(c & (lab != LBL["hair"]))
            hair[t, y0:y0 + bh, x0:x0 + bw] |= back(c & (lab == LBL["hair"]))
            edit[t, y0:y0 + bh, x0:x0 + bw] |= back(e)
            faces[t, y0:y0 + bh, x0:x0 + bw] |= back(own_faces(lab, pk[None], conf_min))
    # one person's garment must not paint over another person's face
    edit &= ~faces
    return core, temporal_stabilise(edit), hair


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
            mask_shape="skin", rules="level") -> Prepared:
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
        ids = track_ids(kps)
        if f_people.exists():
            people = {int(k): v for k, v in json.loads(f_people.read_text()).items()}
        else:
            people = classify_people(frames, kps, ids)
            f_people.write_text(json.dumps(people, indent=1))
    if mask_shape == "people":
        gendered = rules == "gendered"
        f_pm = cache / f"masks_L{level}-people{'-gendered' if gendered else ''}.npz"
        if f_pm.exists():                              # ~800 crops to parse; cache them
            m = np.load(f_pm)
            core, edit = m["core"], m["edit"]
        else:
            profiles = ([[people[k]["profile"] if k >= 0 else None for k in row] for row in ids]
                        if gendered else None)
            core, edit, hair = people_masks(frames, kps, level, profiles=profiles)
            if not gendered:
                # plus the frame-level garment mask, which sometimes catches more of the
                # main people (e.g. where partners overlap and one crop holds both). Not
                # with dress codes: it would apply the level to everyone.
                fc, fe = zip(*[coverage_mask(l, k, f, level, shape="garment")
                               for l, k, f in zip(labels, kps, frames)])
                core, edit = core | np.stack(fc), edit | temporal_stabilise(np.stack(fe))
            save_npz(f_pm, core=core, edit=edit, hair=hair)
    else:
        core, edit = zip(*[coverage_mask(l, k, f, level, shape=mask_shape)
                           for l, k, f in zip(labels, kps, frames)])
        core, edit = np.stack(core), temporal_stabilise(np.stack(edit))
    colour = dominant_garment_colour(frames, labels)
    sp_file = cache / "style_prompt.txt"
    if style_prompt is None and sp_file.exists():
        style_prompt = sp_file.read_text().strip()
    if style_prompt is None and people is not None:
        style_prompt = dress_code_prompt(colour, {v["profile"] for v in people.values()
                                                  if v["frames"] >= 10})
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


def dress_code_prompt(rgb, profiles: set) -> str:
    """One prompt for a scene with both dress codes (a single VACE pass dresses everyone;
    the masks already differ per person, e.g. only the women's heads are editable)."""
    c = colour_name(rgb)
    man = f"the men wear {c} shirts and full-length trousers"
    woman = (f"the women wear a headscarf (hijab) that covers the hair and neck, a {c} "
             f"long-sleeve top with a high round neckline and a closed back, and a long loose "
             f"skirt or full-length trousers")
    if profiles >= {"man", "woman"}:
        return f"people dressed modestly: {man}; {woman}"
    if "woman" in profiles:
        return woman.replace("the women wear", "a woman wearing")
    if "man" in profiles:
        return f"a man wearing a {c} shirt and full-length trousers"
    return default_style_prompt(rgb, 2)


def feather_composite(orig: np.ndarray, new: np.ndarray, mask: np.ndarray, px=4) -> np.ndarray:
    a = cv2.GaussianBlur(mask.astype(np.float32), (2 * px + 1, 2 * px + 1), 0)[..., None]
    a = np.maximum(a, mask[..., None].astype(np.float32) * (mask[..., None] > 0))
    return (orig * (1 - a) + new * a).clip(0, 255).astype(np.uint8)


def overlay_mask(frame, mask, colour=(255, 0, 80), alpha=0.45):
    out = frame.astype(np.float32).copy()
    out[mask] = out[mask] * (1 - alpha) + np.array(colour) * alpha
    return out.astype(np.uint8)
