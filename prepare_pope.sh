#!/usr/bin/env bash
set -euo pipefail

root=$(cd -- "$(dirname -- "$0")" && pwd)
up="$root/upstream/SHIELD"
upstream=0a60786da6a6e52c15babc9501984df7eb05a166
mkdir -p "$root/upstream" "$root/models"
if [[ ! -d "$up/.git" ]]; then
    git -c core.autocrlf=false clone --filter=blob:none --no-checkout https://github.com/hukcc/SHIELD.git "$up"
    git -C "$up" sparse-checkout set --no-cone \
        /LICENSE /NOTICE /README.md /requirements.txt /shield/ /experiments/llava/ \
        /experiments/scripts/llava1.5_pope_coco.bash \
        /experiments/eval/eval_pope.py /experiments/eval/object_hallucination_vqa_llava.py \
        /experiments/data/POPE/coco/ /experiments/first_cap/llava15_coco_pope_first_caption.jsonl
    git -C "$up" checkout --detach "$upstream"
fi
test "$(git -C "$up" rev-parse HEAD)" = "$upstream"
if ! git -C "$up" apply --reverse --check "$root/patches/pope-run.patch" 2>/dev/null; then
    git -C "$up" apply "$root/patches/pope-run.patch"
fi

if [[ ! -x "$root/.venv/bin/python" ]]; then
    if command -v python3.10 >/dev/null; then
        python3.10 -m venv "$root/.venv"
    else
        conda="${CONDA_EXE:-conda}"
        "$conda" create -y -p "$root/.venv" python=3.10 pip
    fi
fi
export PATH="$root/.venv/bin:$PATH"
python -c 'import sys; assert sys.version_info[:2] == (3, 10), sys.version'
python -m pip install torch==2.0.1 torchvision==0.15.2 --index-url https://download.pytorch.org/whl/cu118
python -m pip install -r "$root/environment-pope.txt"
python -m pip check

images="$up/experiments/data/coco/val2014"
mkdir -p "$(dirname "$images")"
if [[ -d "$root/data/val2014" && ! -e "$images" ]]; then
    ln -s "$root/data/val2014" "$images"
fi
if [[ ! -d "$root/data/val2014" ]]; then
    mkdir -p "$images"
    questions="$up/experiments/data/POPE/coco/coco_pope_random.json"
    python -c 'import json, sys; print("\n".join(sorted({json.loads(row)["image"] for row in open(sys.argv[1])})))' \
        "$questions" | xargs -P 8 -I '{}' bash -c '
        set -e
        filename="$1/$2"
        if [[ ! -f "$filename" ]]; then
            curl -fsSL --retry 4 --retry-all-errors --max-time 90 \
                -o "$filename.part" "https://s3.amazonaws.com/images.cocodataset.org/val2014/$2"
            mv -- "$filename.part" "$filename"
        fi' _ "$images" '{}'
fi
for split in random popular adversarial; do
    python "$root/check_pope.py" "$up" "$split" --images "$images"
done

export HUGGINGFACE_HUB_CACHE="$up/checkpoints"
export HF_HUB_CACHE="$up/checkpoints"
export TRANSFORMERS_CACHE="$up/checkpoints"
cd "$root"
python - <<'PY'
from pathlib import Path
from huggingface_hub import snapshot_download

llava = snapshot_download(
    "liuhaotian/llava-v1.5-7b",
    revision="4481d270cc22fd5c4d1bb5df129622006ccd9234",
    ignore_patterns=["README.md", "mm_projector.bin"],
)
model = Path("models/llava-v1.5-7b")
if model.is_symlink():
    assert model.resolve() == Path(llava), model
else:
    model.symlink_to(llava, target_is_directory=True)
clip = snapshot_download(
    "openai/clip-vit-large-patch14-336",
    allow_patterns=["*.json", "merges.txt", "pytorch_model.bin"],
)
assert Path(clip).name == "ce19dc912ca5cd21c8a653c79e251e808ccabcd1", clip
PY
