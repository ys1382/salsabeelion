"""Option C: inpaint one keyframe, then carry that garment through the clip with optical flow.

Classic "edit one frame, propagate" (EbSynth-style, here with RAFT flow). Consistency
comes from copying one generated look rather than re-generating it per frame. Pixels
the flow cannot explain (newly visible limb, occlusion) fall back to a shaded fill in the
propagated garment's colour.
"""
from __future__ import annotations

import cv2
import numpy as np
import torch

from .common import Prepared, feather_composite
from .inpaint_image import Inpainter
from .opt_a_overlay import fabric


class Flow:
    def __init__(self):
        from torchvision.models.optical_flow import Raft_Large_Weights, raft_large
        self.w = Raft_Large_Weights.DEFAULT
        self.model = raft_large(weights=self.w).cuda().eval()

    @torch.no_grad()
    def __call__(self, a: np.ndarray, b: np.ndarray) -> np.ndarray:
        """Flow mapping pixels of a to positions in b, (H, W, 2)."""
        h, w = a.shape[:2]
        H, W = (h + 7) // 8 * 8, (w + 7) // 8 * 8
        t = lambda x: torch.from_numpy(cv2.resize(x, (W, H))).permute(2, 0, 1)[None].cuda()
        ta, tb = self.w.transforms()(t(a), t(b))
        f = self.model(ta, tb)[-1][0].permute(1, 2, 0).cpu().numpy()
        f = cv2.resize(f, (w, h))
        f[..., 0] *= w / W
        f[..., 1] *= h / H
        return f


def warp(img: np.ndarray, flow: np.ndarray) -> np.ndarray:
    h, w = flow.shape[:2]
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    return cv2.remap(img, gx + flow[..., 0], gy + flow[..., 1], cv2.INTER_LINEAR,
                     borderMode=cv2.BORDER_CONSTANT, borderValue=0)


def pick_keyframe(p: Prepared) -> int:
    return int(np.argmax(p.core.reshape(len(p.core), -1).sum(1)))


def run(p: Prepared, seed=0, **_) -> list[np.ndarray]:
    T = len(p.frames)
    k = pick_keyframe(p)
    inp = Inpainter()
    key, _ = inp.best_of(p.frames[k], p.edit[k], p.core[k], p.style_prompt, seed=seed)
    del inp
    # fallback colour = what the keyframe's new garment actually is (parser-confirmed cloth)
    from .common import CLOTH_LABELS, Parser
    lab = Parser()([key])[0]
    cloth = p.edit[k] & np.isin(lab, CLOTH_LABELS)
    garment = tuple(np.median(key[cloth], 0)) if cloth.sum() > 50 else p.garment_rgb
    torch.cuda.empty_cache()
    flow = Flow()

    tex = [None] * T            # propagated garment RGB (float)
    val = [None] * T            # where that texture is trustworthy
    tex[k] = key.astype(np.float32)
    val[k] = p.edit[k].astype(np.float32)
    for order in (range(k + 1, T), range(k - 1, -1, -1)):
        for t in order:
            s = t - 1 if t > k else t + 1                # source frame (already done)
            f_ts = flow(p.frames[t], p.frames[s])        # t -> s, for backward warping
            f_st = flow(p.frames[s], p.frames[t])
            # forward-backward check marks occlusions
            fb = np.linalg.norm(f_ts + warp(f_st, f_ts), axis=-1)
            ok = (fb < np.maximum(2.0, 0.15 * np.linalg.norm(f_ts, axis=-1))).astype(np.float32)
            tex[t] = warp(tex[s], f_ts)
            val[t] = warp(val[s], f_ts) * ok

    out, kept = [], []
    for t in range(T):
        m = p.edit[t]
        v = (val[t] > 0.3) & m
        kept.append(v.sum() / max(m.sum(), 1))
        fill = fabric(p.frames[t], garment, m)
        a = cv2.GaussianBlur(v.astype(np.float32), (7, 7), 0)[..., None]
        new = tex[t] * a + fill * (1 - a)
        out.append(feather_composite(p.frames[t], new, m))
    print(f"keyframe {k}: propagated texture covers {np.mean(kept):.0%} of the edit region "
          f"on average ({np.mean(kept[:5] + kept[-5:]):.0%} at the clip ends)")
    return out
