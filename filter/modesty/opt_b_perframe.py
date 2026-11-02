"""Option B: inpaint every frame independently (same prompt, same seed).

The naive baseline: each frame looks plausible on its own, but nothing ties
the garment in frame t to frame t+1, so texture and folds flicker.
"""
from __future__ import annotations

import numpy as np

from .common import Prepared, feather_composite
from .inpaint_image import Inpainter


def run(p: Prepared, seed=0, **_) -> list[np.ndarray]:
    inp = Inpainter()
    out = []
    for f, m in zip(p.frames, p.edit):
        if not m.any():
            out.append(f)
            continue
        out.append(feather_composite(f, inp(f, m, p.style_prompt, seed=seed), m))
    return out
