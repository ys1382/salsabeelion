"""ModesTV — modesty filter demo on Hugging Face Spaces (GPU).

Sync this folder as the Space root (repo subpath: filter/hf-space).
"""
from __future__ import annotations

import importlib
import sys
import tempfile
import time
from pathlib import Path

import cv2
import gradio as gr
import numpy as np

try:
    import spaces
except ImportError:  # local dev without HF runtime
    spaces = None

_ROOT = Path(__file__).resolve().parent
if (_ROOT / "modesty").is_dir():
    FILTER_ROOT = _ROOT
else:
    FILTER_ROOT = _ROOT.parent
sys.path.insert(0, str(FILTER_ROOT))

from modesty.common import prepare, read_frames, write_video  # noqa: E402

_OPTIONS = {
    "A": "opt_a_overlay",
    "D": "opt_d_vace",
}
_VACE_PIPES: dict[str, object] = {}


def _wan_frame_count(n: int) -> int:
    """Wan VACE needs 4k+1 frames."""
    if n < 5:
        return 5
    return (n - 1) // 4 * 4 + 1


def _video_fps(path: str) -> float:
    cap = cv2.VideoCapture(path)
    fps = cap.get(cv2.CAP_PROP_FPS) or 24.0
    cap.release()
    return float(fps) if fps > 1 else 24.0


def _get_vace_pipe(size: str = "1.3B"):
    if size not in _VACE_PIPES:
        from modesty.opt_d_vace import load

        _VACE_PIPES[size] = load(size)
    return _VACE_PIPES[size]


def _process(
    video_path: str | None,
    quality: str,
    level: int,
    mask_shape: str,
    rules: str,
    max_frames: int,
    seed: int,
    progress=gr.Progress(),
):
    if not video_path:
        raise gr.Error("Upload a video first.")

    fps = _video_fps(video_path)
    want = _wan_frame_count(max_frames) if quality.startswith("D") else max_frames
    progress(0.05, desc="Reading video…")
    frames = read_frames(video_path, want)
    if len(frames) < 5:
        raise gr.Error("Need at least 5 frames. Try a longer clip.")

    if quality.startswith("D"):
        frames = frames[: _wan_frame_count(len(frames))]

    work = Path(tempfile.mkdtemp(prefix="modestv_"))
    try:
        progress(0.1, desc="Parsing bodies and building masks…")
        t0 = time.time()
        p = prepare(
            frames,
            int(level),
            work / "prep",
            mask_shape=mask_shape,
            rules=rules,
        )

        if quality == "A":
            mod = importlib.import_module(f"modesty.{_OPTIONS['A']}")
            out = mod.run(p)
        else:
            vace_mode = "draft" if quality == "D-draft" else "gray"
            mod = importlib.import_module(f"modesty.{_OPTIONS['D']}")
            pipe = _get_vace_pipe("1.3B")
            progress(0.25, desc="Running video model (this can take several minutes)…")
            out = mod.run(
                p,
                seed=int(seed),
                vace_mode=vace_mode,
                vace_size="1.3B",
                mask=mask_shape,
                pipe=pipe,
            )

        out_path = work / "output.mp4"
        write_video(out, out_path, fps=fps)
        elapsed = time.time() - t0
        note = (
            f"Done in {elapsed / 60:.1f} min — {len(out)} frames @ {fps:.0f} fps. "
            f"Style: {p.style_prompt}"
        )
        return str(out_path), note
    except Exception as e:
        raise gr.Error(str(e)) from e


_gpu_process = _process
if spaces is not None:
    _gpu_process = spaces.GPU(duration=1200)(_process)


DESCRIPTION = """
**ModesTV** (research demo) covers bare arms and legs in short videos with more modest clothing.

- **Fast overlay** — shaded fabric fill (seconds). Good for a quick look at coverage.
- **Quality (VACE draft / gray)** — realistic sleeves and trousers; ~1–2 s per frame on an A10 GPU.

Upload an MP4 or WebM. Shorter clips finish sooner; quality mode works best under ~80 frames.
Research notes and benchmarks live in the parent `filter/REPORT.md` in the [salsabeelion](https://github.com/ys1382/salsabeelion) repo.
"""

with gr.Blocks(title="ModesTV Modesty Filter") as demo:
    gr.Markdown("# ModesTV — modesty filter")
    gr.Markdown(DESCRIPTION)
    with gr.Row():
        video_in = gr.Video(label="Input video", sources=["upload"], format="mp4")
        video_out = gr.Video(label="Output video")
    with gr.Row():
        quality = gr.Radio(
            choices=[
                ("Fast overlay", "A"),
                ("Quality — fabric hint (recommended)", "D-draft"),
                ("Quality — grey mask", "D-gray"),
            ],
            value="D-draft",
            label="Mode",
        )
        level = gr.Slider(1, 3, value=2, step=1, label="Coverage level")
    with gr.Row():
        mask_shape = gr.Radio(
            choices=[("Per-person (recommended)", "people"), ("Garment silhouette", "garment")],
            value="people",
            label="Mask",
        )
        rules = gr.Radio(
            choices=[("Same for everyone (level slider)", "level"), ("Dress code by person", "gendered")],
            value="level",
            label="Rules",
        )
    max_frames = gr.Slider(9, 81, value=49, step=4, label="Max frames to process")
    seed = gr.Number(value=0, precision=0, label="Seed (quality mode)")
    status = gr.Textbox(label="Status", interactive=False)
    run_btn = gr.Button("Run", variant="primary")

    run_btn.click(
        fn=_gpu_process,
        inputs=[video_in, quality, level, mask_shape, rules, max_frames, seed],
        outputs=[video_out, status],
    )

if __name__ == "__main__":
    demo.queue(default_concurrency_limit=1).launch()