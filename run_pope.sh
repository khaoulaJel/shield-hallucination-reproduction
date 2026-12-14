#!/usr/bin/env bash
set -euo pipefail

stage=${1:?Usage: bash run_pope.sh smoke|full random|popular|adversarial vanilla|shield [attempt]}
split=${2:?Missing POPE split}
method=${3:?Missing method}
attempt=${4:-1}
seed=${POPE_SEED:-42}
case "$stage" in smoke|full) ;; *) exit 2 ;; esac
case "$split" in random|popular|adversarial) ;; *) exit 2 ;; esac
case "$method" in vanilla|shield) ;; *) exit 2 ;; esac
[[ "$attempt" =~ ^[1-9][0-9]*$ && "$seed" =~ ^[0-9]+$ ]]

root=$(cd -- "$(dirname -- "$0")" && pwd)
up="$root/upstream/SHIELD"
if [[ -x "$root/.venv/bin/python" ]]; then
    export PATH="$root/.venv/bin:$PATH"
fi
cd "$up"
test "$(git rev-parse HEAD)" = 0a60786da6a6e52c15babc9501984df7eb05a166
git apply --reverse --check "$root/patches/pope-run.patch"
python -c 'import torch; assert torch.cuda.is_available(); print(torch.__version__, torch.version.cuda, torch.cuda.get_device_name(0))'
run="$root/runs/$stage/$split/$method/seed-$seed/attempt-$attempt"
mkdir -p "$(dirname "$run")"
mkdir "$run"
export HF_HUB_CACHE="$up/checkpoints"
export HUGGINGFACE_HUB_CACHE="$HF_HUB_CACHE"
export TRANSFORMERS_CACHE="$HF_HUB_CACHE"
export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1
export POPE_OUTPUT_DIR="$run"
export POPE_VANILLA=0
if [[ "$method" == vanilla ]]; then export POPE_VANILLA=1; fi
unset POPE_LIMIT
if [[ "$stage" == smoke ]]; then export POPE_LIMIT=12; fi
nvidia-smi > "$run/gpu.txt"
python -m pip freeze > "$run/packages.txt"
{ time bash -x experiments/scripts/llava1.5_pope_coco.bash \
    "$seed" coco "$split" "$root/models/llava-v1.5-7b"; } 2>&1 | tee "$run/inference.log"
answers=("$run"/*.jsonl)
if [[ "$stage" == full ]]; then
    python "$root/check_pope.py" "$up" "$split" --predictions "${answers[0]}" \
        --method "$method" --metrics "$run/metrics.json" | tee "$run/evaluation.log"
else
    python "$root/check_pope.py" "$up" "$split" --predictions "${answers[0]}" \
        --smoke "$POPE_LIMIT" | tee "$run/smoke-validation.log"
fi
