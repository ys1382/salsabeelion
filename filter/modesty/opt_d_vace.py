"""Option D: masked video inpainting with Wan 2.1 VACE (video diffusion, all frames jointly).

Variants (--vace-mode):
  gray      masked region greyed out; the model invents the garment from the prompt
  draft     masked region pre-filled with option A's shaded fabric as a hint
  anchored  one keyframe is inpainted first (SDXL) and passed in unmasked, so the model
            propagates that exact garment through the clip
  anchored2 as anchored, plus a second keyframe where the most torso/back skin shows, so
            the model also sees what the covered back looks like (skipped if no frame
            shows much back)
"""
from __future__ import annotations

import os

import numpy as np
import torch
from PIL import Image

from .common import SKIN_LABELS, Prepared, feather_composite
from .opt_a_overlay import fabric

NEG = ("bare skin, bare arms, bare legs, shorts, sleeveless, nude, flicker, blurry, "
       "deformed, extra limbs, low quality, static, text, watermark")
NEG_BACK = "open back, backless, off-shoulder, strapless, spaghetti straps, low neckline, "


def load(size="1.3B"):
    """size: "1.3B", "14B" (fp8 weight storage), or "14B-bf16" (full precision, streamed)."""
    from diffusers import AutoencoderKLWan, WanVACEPipeline
    from diffusers.schedulers.scheduling_unipc_multistep import UniPCMultistepScheduler
    base = size.split("-")[0]
    repo = f"Wan-AI/Wan2.1-VACE-{base}-diffusers"
    local = os.path.expanduser(f"~/models/Wan2.1-VACE-{base}-diffusers")  # fetch_hf.sh target
    if os.path.exists(os.path.join(local, "model_index.json")):
        repo = local
    vae = AutoencoderKLWan.from_pretrained(repo, subfolder="vae", torch_dtype=torch.float32)
    pipe = WanVACEPipeline.from_pretrained(repo, vae=vae, torch_dtype=torch.bfloat16)
    pipe.scheduler = UniPCMultistepScheduler.from_config(pipe.scheduler.config, flow_shift=3.0)
    if size == "14B":
        # ~34 GB of bf16 weights; store in fp8 so the transformer fits one 32 GB card, and
        # keep the 11 GB text encoder off the GPU while the transformer runs
        pipe.transformer.enable_layerwise_casting(storage_dtype=torch.float8_e4m3fn,
                                                  compute_dtype=torch.bfloat16)
        pipe.enable_model_cpu_offload()
    elif size == "14B-bf16":
        # same model without fp8: weights stay in (pinned) CPU RAM and each layer is
        # streamed onto the GPU just before it runs, overlapped with compute
        pipe.transformer.enable_group_offload(onload_device=torch.device("cuda"),
                                              offload_device=torch.device("cpu"),
                                              offload_type="leaf_level", use_stream=True)
        pipe.text_encoder.to("cuda")
        pipe.vae.to("cuda")
    else:
        pipe.to("cuda")
    pipe.set_progress_bar_config(disable=True)
    return pipe


def pick_back_keyframe(p: Prepared, n, away_from, min_px=800, gap=8):
    """Frame with the most uncovered torso/back skin (core that is not arm/leg), at least
    `gap` frames from the other keyframe so the two anchors constrain different poses."""
    torso = (p.core[:n] & ~np.isin(p.labels[:n], SKIN_LABELS)).reshape(n, -1).sum(1)
    torso[max(0, away_from - gap):away_from + gap + 1] = 0
    t = int(np.argmax(torso))
    return t if torso[t] >= min_px else None


def run(p: Prepared, seed=0, vace_mode="gray", vace_size="1.3B", steps=30, refine=0,
        closed_back=False, **_):
    neg = NEG_BACK + NEG if closed_back else NEG
    T = len(p.frames)
    n = (T - 1) // 4 * 4 + 1                      # Wan needs 4k+1 frames
    h, w = p.frames[0].shape[:2]
    W, H = 832, 480                                # Wan 480p bucket
    frames, edit = p.frames[:n], p.edit[:n]

    keys = {}                                      # frame index -> verified keyframe
    if vace_mode in ("anchored", "anchored2"):
        from .inpaint_image import Inpainter
        from .opt_c_keyframe_flow import pick_keyframe
        k = min(pick_keyframe(p), n - 1)
        if vace_mode == "anchored2":
            # first anchor: most arm/leg skin among frames that show little back, so the
            # back anchor below covers a different view
            limb = np.isin(p.labels[:n], SKIN_LABELS)
            limbs = (p.core[:n] & limb).reshape(n, -1).sum(1)
            back = (p.core[:n] & ~limb).reshape(n, -1).sum(1)
            if (back < 800).any():
                k = int(np.argmax(np.where(back < 800, limbs, -1)))
        inp = Inpainter()
        keys[k], _ = inp.best_of(frames[k], edit[k], p.core[k], p.style_prompt, seed=seed)
        if vace_mode == "anchored2":
            kb = pick_back_keyframe(p, n, k)
            if kb is not None:
                # SDXL also likes open backs; more candidates for the parser to choose from
                # ...and the same garment colour as the first keyframe
                ref = np.median(keys[k][p.core[k]], 0) if p.core[k].any() else None
                keys[kb], _ = inp.best_of(frames[kb], edit[kb], p.core[kb],
                                          p.style_prompt + ", with a closed back", n=8,
                                          seed=seed, ref_rgb=ref)
        print(f"keyframes: {sorted(keys)}")
        del inp
        torch.cuda.empty_cache()

    video, mask = [], []
    for t, (f, m) in enumerate(zip(frames, edit)):
        if t in keys:
            src, mm = keys[t], np.zeros_like(m)
        elif vace_mode == "draft":
            src, mm = feather_composite(f, fabric(f, p.garment_rgb, m), m, px=3), m
        else:
            src = f.copy()
            src[m] = 127
            mm = m
        video.append(Image.fromarray(src).resize((W, H), Image.LANCZOS))
        mask.append(Image.fromarray((mm * 255).astype(np.uint8)).resize((W, H), Image.NEAREST))

    pipe = load(vace_size)
    who = "a person " if p.style_prompt.startswith("wearing") else ""
    prompt = (f"A realistic video of {who}{p.style_prompt}. The clothing moves naturally "
              f"with the body, consistent fabric and colour in every frame.")
    if "headscarf" in p.style_prompt:
        neg = "uncovered hair, bare neck, " + neg
    g = torch.Generator("cuda").manual_seed(seed)
    gen = pipe(video=video, mask=mask, prompt=prompt, negative_prompt=neg, height=H, width=W,
               num_frames=n, num_inference_steps=steps, guidance_scale=5.0, generator=g,
               output_type="np").frames[0]
    out = []
    for t in range(n):
        g_t = np.asarray(Image.fromarray((gen[t] * 255).clip(0, 255).astype(np.uint8))
                         .resize((w, h), Image.LANCZOS))
        out.append(keys[t] if t in keys else feather_composite(frames[t], g_t, edit[t]))
    for _ in range(refine):
        out = refine_pass(pipe, out, edit, p, n, seed, neg)
    return out + list(p.frames[n:])


def refine_pass(pipe, out, edit, p: Prepared, n, seed, neg=NEG):
    """Closed loop: re-parse the result, and re-generate only where skin is still visible.

    Pass 1 tends to re-draw bare forearms (the model's prior for 'arm below a short
    sleeve'). Here the rest of the new outfit is already in place and unmasked, so the
    model sees the sleeve it has to continue.
    """
    import cv2
    from .common import SKIN_LABELS, Parser, skin_ycrcb
    lab = Parser()(out)
    h, w = out[0].shape[:2]
    W, H = 832, 480
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15))
    video, mask, res = [], [], []
    for t in range(n):
        r = (np.isin(lab[t], SKIN_LABELS) | skin_ycrcb(out[t])) & p.core[t]
        r = cv2.dilate(r.astype(np.uint8), k) > 0
        r &= edit[t]
        res.append(r)
        src = out[t].copy()
        src[r] = 127
        video.append(Image.fromarray(src).resize((W, H), Image.LANCZOS))
        mask.append(Image.fromarray((r * 255).astype(np.uint8)).resize((W, H), Image.NEAREST))
    print(f"refine: re-generating {np.mean([r.sum() / max(e.sum(), 1) for r, e in zip(res, edit)]):.0%} "
          f"of the edit region")
    prompt = (f"A realistic video of a person {p.style_prompt}. Long sleeves cover the arms "
              f"down to the wrists, the top has a closed back, and the trousers reach the "
              f"ankles; no bare skin on the arms, back or legs.")
    g = torch.Generator("cuda").manual_seed(seed + 1)
    gen = pipe(video=video, mask=mask, prompt=prompt, negative_prompt=neg, height=H, width=W,
               num_frames=n, num_inference_steps=30, guidance_scale=6.0, generator=g,
               output_type="np").frames[0]
    new = []
    for t in range(n):
        g_t = np.asarray(Image.fromarray((gen[t] * 255).clip(0, 255).astype(np.uint8))
                         .resize((w, h), Image.LANCZOS))
        new.append(feather_composite(out[t], g_t, res[t]))
    return new
