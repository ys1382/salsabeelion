#!/usr/bin/env bash
# Create (or update) huggingface.co/spaces/$HF_USER/ModesTV and push the Gradio app.
# Needs: HF_TOKEN (write), HF_USER (your HF username). Optional: HF_SPACE_NAME (default ModesTV).
set -euo pipefail
TOKEN=${HF_TOKEN:-${HUGGING_FACE_HUB_TOKEN:-}}
USER=${HF_USER:-}
SPACE=${HF_SPACE_NAME:-ModesTV}
REPO_ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
HF_DIR="$(cd "$(dirname "$0")" && pwd)"
PY=${PY:-python3}

if [[ -z "$TOKEN" ]]; then
  echo "Set HF_TOKEN (Hugging Face write token from https://huggingface.co/settings/tokens)."
  exit 1
fi
if [[ -z "$USER" ]]; then
  USER="$("$PY" -c "
from huggingface_hub import whoami
print(whoami()['name'])
" 2>/dev/null)" || true
fi
if [[ -z "$USER" ]]; then
  echo "Set HF_USER to your Hugging Face username."
  exit 1
fi

export HF_TOKEN="$TOKEN"
"$PY" -m pip install -q -U huggingface_hub

"$PY" <<PY
from huggingface_hub import HfApi
api = HfApi()
repo_id = "${USER}/${SPACE}"
try:
    api.create_repo(
        repo_id,
        repo_type="space",
        space_sdk="gradio",
        exist_ok=True,
        private=False,
    )
except Exception as e:
    print("create_repo:", e)
api.request_space_hardware(repo_id=repo_id, hardware="a10g-large")
print("Space repo:", repo_id)
PY

WORKDIR=$(mktemp -d)
trap 'rm -rf "$WORKDIR"' EXIT
git clone "https://user:${TOKEN}@huggingface.co/spaces/${USER}/${SPACE}" "$WORKDIR/space"

rsync -a "$HF_DIR/app.py" "$HF_DIR/requirements.txt" "$HF_DIR/README.md" "$WORKDIR/space/"
rsync -a "$REPO_ROOT/filter/modesty" "$WORKDIR/space/modesty"

cd "$WORKDIR/space"
git add -A
if git diff --staged --quiet; then
  echo "No changes to push."
else
  git -c user.email="modes@oddtrove.art" -c user.name="ModesTV" commit -m "Sync ModesTV Space from salsabeelion filter/hf-space"
  git push
fi

echo "Live at: https://huggingface.co/spaces/${USER}/${SPACE}"