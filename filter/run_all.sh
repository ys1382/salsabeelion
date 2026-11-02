#!/usr/bin/env bash
# Run every option on every test clip, then score them. Run on a CUDA box from filter/.
#   CLIPS="tennis dance-twirl" GPU=0 ./run_all.sh
set -euo pipefail
PY=${PY:-.venv/bin/python}
DAVIS=${DAVIS:-data/DAVIS/JPEGImages/480p}
CLIPS=${CLIPS:-"tennis dance-twirl lindy-hop"}
LEVEL=${LEVEL:-2}
export CUDA_VISIBLE_DEVICES=${GPU:-0}

for c in $CLIPS; do
  clip=$DAVIS/$c
  $PY -m modesty.prepare --clip "$clip" --level "$LEVEL" ${VLM_STYLE:+--vlm-style}
  for o in A B C; do
    $PY -m modesty.run --clip "$clip" --level "$LEVEL" --option $o
  done
  for m in ${VACE_MODES:-gray draft anchored}; do
    $PY -m modesty.run --clip "$clip" --level "$LEVEL" --option D --vace-mode $m \
      --vace-size "${VACE_SIZE:-1.3B}"
  done
  $PY -m modesty.evaluate --clip "$clip" --level "$LEVEL"
done
