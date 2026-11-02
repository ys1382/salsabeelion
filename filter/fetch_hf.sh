#!/usr/bin/env bash
# Resumable fetch of a Hugging Face repo at a pinned commit. curl -C - continues partial
# files byte-for-byte, and --speed-limit/--speed-time aborts a stalled transfer so the
# loop can resume it (hoopoe's HF downloads stall; the hf client restarts files instead).
#   ./fetch_hf.sh Wan-AI/Wan2.1-VACE-14B-diffusers db79b90c... ~/models/Wan2.1-VACE-14B-diffusers files14.txt
#   FILES is "path size" per line, from https://huggingface.co/api/models/<repo>/tree/main?recursive=1
REPO=$1 SHA=$2 DST=$3 FILES=$4
get() {
  f=$1; size=$2; out=$DST/$f; mkdir -p "$(dirname "$out")"
  for i in $(seq 1 200); do
    [ -f "$out" ] && [ "$(stat -c %s "$out")" = "$size" ] && { echo "ok $f"; return 0; }
    curl -sSL -C - --speed-limit 200000 --speed-time 60 -o "$out" \
      "https://huggingface.co/$REPO/resolve/$SHA/$f" 2>/dev/null
    sleep 2
  done
  echo "FAILED $f"
}
export -f get; export REPO SHA DST
xargs -P 3 -L 1 bash -c "get \$0 \$1" < "$FILES"
echo ALLDONE
