"""Single-image diffusion inpainting (SDXL inpainting), shared by options B and C."""
from __future__ import annotations

import numpy as np
import torch
from PIL import Image

NEG = ("bare skin, bare arms, bare legs, shorts, sleeveless, nude, deformed, extra limbs, "
       "blurry, low quality, text, watermark")


class Inpainter:
    def __init__(self, repo="diffusers/stable-diffusion-xl-1.0-inpainting-0.1"):
        from diffusers import AutoPipelineForInpainting
        self.pipe = AutoPipelineForInpainting.from_pretrained(
            repo, torch_dtype=torch.float16, variant="fp16").to("cuda")
        self.pipe.set_progress_bar_config(disable=True)

    def __call__(self, frame: np.ndarray, mask: np.ndarray, prompt: str, seed=0,
                 steps=30, strength=0.99) -> np.ndarray:
        h, w = frame.shape[:2]
        # SDXL wants ~1024px; keep aspect, multiple of 8
        s = 1024 / max(h, w)
        W, H = int(round(w * s / 8) * 8), int(round(h * s / 8) * 8)
        img = Image.fromarray(frame).resize((W, H), Image.LANCZOS)
        m = Image.fromarray((mask * 255).astype(np.uint8)).resize((W, H), Image.NEAREST)
        g = torch.Generator("cuda").manual_seed(seed)
        out = self.pipe(prompt=f"photo of a person {prompt}, natural fabric, realistic",
                        negative_prompt=NEG, image=img, mask_image=m, width=W, height=H,
                        num_inference_steps=steps, strength=strength, guidance_scale=7.0,
                        generator=g).images[0]
        return np.asarray(out.resize((w, h), Image.LANCZOS))

    def best_of(self, frame, mask, core, prompt, n=4, seed=0, ref_rgb=None) -> tuple[np.ndarray, int]:
        """Generate n candidates and keep the one that leaves the least visible skin.

        SDXL inpainting regularly 're-draws' the bare limb it was asked to cover, so a
        keyframe is only accepted after the body-part parser confirms the skin is gone.
        With ref_rgb, candidates are also penalised for a garment colour (median over core)
        that differs from it, so a second keyframe matches the first.
        """
        import cv2
        from .common import SKIN_LABELS, Parser, feather_composite, skin_ycrcb
        parser = Parser()
        best, best_score, best_seed = None, np.inf, seed
        for s in range(seed, seed + n):
            img = feather_composite(frame, self(frame, mask, prompt, seed=s), mask)
            lab = parser([img])[0]
            c = max(core.sum(), 1)
            score = (np.isin(lab, SKIN_LABELS) & core).sum() / c + (skin_ycrcb(img) & core).sum() / c
            if ref_rgb is not None and core.any():
                to_lab = lambda x: cv2.cvtColor(np.uint8(x).reshape(-1, 1, 3), cv2.COLOR_RGB2LAB)
                d = np.linalg.norm(to_lab(np.median(img[core], 0)).astype(float)
                                   - to_lab(ref_rgb).astype(float))
                score += d / 50                       # ~1 per clearly different colour
            if score < best_score:
                best, best_score, best_seed = img, score, s
        del parser
        return best, best_seed
