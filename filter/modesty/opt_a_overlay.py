"""Option A: shaded fabric overlay (no generative model).

Fills the edit mask with the colour of the clothing the person already wears, keeping
the original shading so folds and lighting still read. Fast and as stable as the mask,
but it paints the skin's silhouette rather than a garment's.
"""
from __future__ import annotations

import cv2
import numpy as np

from .common import Prepared, feather_composite


def fabric(frame: np.ndarray, rgb, mask: np.ndarray) -> np.ndarray:
    """rgb: one colour, or an (H, W, 3) map of colours (one per pixel)."""
    lum = cv2.cvtColor(frame, cv2.COLOR_RGB2LAB)[..., 0].astype(np.float32)
    ref = np.median(lum[mask]) if mask.any() else 128.0
    # Compress shading so skin texture does not show through, keep large-scale light.
    shade = cv2.GaussianBlur(lum, (0, 0), 3) / max(ref, 1)
    shade = np.clip(shade, 0.55, 1.35) ** 0.6
    rgb = np.asarray(rgb, np.float32)
    return np.clip((rgb if rgb.ndim == 3 else rgb[None, None]) * shade[..., None], 0, 255)


def run(p: Prepared, **_) -> list[np.ndarray]:
    # The generators get the wide edit mask to draw a silhouette into; a flat fill would
    # just paint that blob, so here use the skin itself grown slightly (sleeve thickness).
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    masks = [cv2.dilate(c.astype(np.uint8), k) > 0 for c in p.core]
    masks = [m | masks[max(i - 1, 0)] for i, m in enumerate(masks)]
    return [feather_composite(f, fabric(f, p.garment_rgb, m), m, px=2)
            for f, m in zip(p.frames, masks)]
