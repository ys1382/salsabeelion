---
title: ModesTV Modesty Filter
emoji: 🎬
colorFrom: indigo
colorTo: teal
sdk: gradio
sdk_version: 5.12.0
app_file: app.py
pinned: false
license: apache-2.0
short_description: Cover bare skin in short videos with realistic modest clothing (GPU demo).
models:
  - Wan-AI/Wan2.1-VACE-1.3B-diffusers
  - mattmdjaga/segformer_b2_clothes
  - ultralytics/yolo11x-pose
hardware: a10g-large
---

# ModesTV

Upload a short video; get back a version with arms and legs covered using the same pipeline described in [filter/REPORT.md](https://github.com/ys1382/salsabeelion/blob/main/filter/REPORT.md).

**Hardware:** needs a GPU Space (`a10g-large` or similar). First run downloads several GB of models.

**Repo layout:** when linking this Space to GitHub, set the Space root directory to **`filter/hf-space`** on branch `main`.