# Publish ModesTV on Hugging Face

1. Sign in at [huggingface.co](https://huggingface.co) and click **New Space**.
2. Name it (e.g. `ModesTV` or `modestv`), choose **Gradio**, visibility **Public**.
3. Under **Create Space**, pick **Sync from GitHub** → repo `ys1382/salsabeelion`, branch `main`.
4. Set **Space directory** (root path) to: `filter/hf-space`
5. Open the Space **Settings → Hardware** and select **A10G Large** (or A10G small for lighter tests). CPU will not run quality mode.
6. Wait for the build. The first **Run** after deploy downloads Wan VACE 1.3B, SegFormer, and YOLO — allow 15–30 minutes once.
7. Optional: enable **Persistent storage** in Settings if you want Hugging Face disk cache to survive restarts (fewer re-downloads).

Local smoke test (needs CUDA machine and deps from `requirements.txt`):

```bash
cd filter/hf-space
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pip install -e ..   # not required; app.py adds parent to PYTHONPATH
python app.py
```

No Odd Trove deploy — this is separate from oddtrove.art.