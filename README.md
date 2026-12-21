# Reproducing SHIELD on POPE COCO

Does the released, complete SHIELD method improve positive-class F1 and accuracy over unmodified LLaVA-1.5 7B on POPE COCO without training? The first target is the complete Random split. Popular and Adversarial follow once that paired run is validated. The published Random gains are 9.8 percentage points in F1 and 8.1 in accuracy. [Paper, Table 3](https://arxiv.org/pdf/2510.16596v2#page=8)

[Published values](reference/table3.csv) transcribe all 32 LLaVA entries from Table 3, including the printed averages. The paper calls SHIELD “Ours.” The literature context is inference-time mitigation in multimodal models. [Kehkashan et al. review](https://link.springer.com/article/10.1007/s10462-026-11759-4)

## Status

December 15, 2026. All six primary runs completed on RWTH CLAIX-2023. SHIELD improved macro-average accuracy by 5.02 percentage points and positive-class F1 by 6.53 points. False positives fell on Random and rose on Popular and Adversarial. [Reproduced results and analysis](results/README.md) · [Progress log](PROGRESS.md)

## Final presentation

- [Reviewed submission PDF (18 slides)](presentation/slides.pdf)
- [Offline HTML presenter deck and instructions](presentation/README.md)

The timed talk has eight main slides, followed by a thank-you slide and nine optional visual backup slides for questions. The reproduction scripts and results are unchanged.

## Start here

| If you want to | Read |
|---|---|
| Understand the claim, baseline and implementation choices | [Method and evaluation](METHOD.md) |
| Read the authoritative scientific report | [Final reproduction report](results/FINAL_REPORT.md) |
| Reuse evidence or prepare for individual questions | [Figure and evidence index](results/EVIDENCE.md) and [technical defense guide](TECHNICAL_DEFENSE.md) |
| See the authors' target numbers | [Published Table 3 values](reference/table3.csv) |
| Set up or submit jobs on RWTH | [RWTH instructions](RWTH.md) |
| Check what has been run and validated | [Progress](PROGRESS.md) and [reproduced results](results/README.md) |

## Set up the GPU host

Use Linux, Python 3.10 and one NVIDIA GPU per method. The authors used an RTX A6000 48 GB. This reproduction is staged for an H100 on RWTH. The paper reports a peak of 18.17 GB for SHIELD on CHAIR. Allow 40–60 GB of persistent storage for checkpoints, dependencies, inputs and run files. The setup downloads the 500 required COCO images individually. [SHIELD paper, §§4.1 and 4.4](https://arxiv.org/pdf/2510.16596v2#page=10)

From the reproduction repository root, run:

```bash
bash prepare_pope.sh
```

This checks out the public upstream at `0a60786da6a6e52c15babc9501984df7eb05a166`, retains its Apache-2.0 license and NOTICE, applies the two-file patch, and creates a Python 3.10 environment using `python3.10` or Conda. It checks package consistency, stages the 500 original COCO val2014 JPEGs and validates them against the question and caption files. Place previously downloaded originals under `data/val2014` to reuse them. The labels are already in the question files. [Pinned SHIELD source](https://github.com/hukcc/SHIELD/tree/0a60786da6a6e52c15babc9501984df7eb05a166) · [COCO download information](https://cocodataset.org/#download)

Setup downloads the pinned LLaVA-1.5 7B checkpoint and verifies the CLIP revision before enabling offline inference. These public revisions were verified on December 14. [LLaVA revision](https://huggingface.co/liuhaotian/llava-v1.5-7b/tree/4481d270cc22fd5c4d1bb5df129622006ccd9234) · [CLIP revision](https://huggingface.co/openai/clip-vit-large-patch14-336/tree/ce19dc912ca5cd21c8a653c79e251e808ccabcd1)

## Run the authors' launcher

Use a GPU allocation. Each method runs in a fresh process. The extra script invokes the released launcher and records its command, runtime, raw answers and package versions. The smoke checks the first 12 questions against the original file and verifies nonempty generated answers. Review both smoke logs before starting the full Random pair. The evaluator runs only on full splits.

```bash
bash run_pope.sh smoke random vanilla
bash run_pope.sh smoke random shield
```

Once both smoke runs pass, submit vanilla and SHIELD as independent jobs on a cluster so the scheduler can run them concurrently. On a single allocated GPU, run them in sequence.

```bash
bash run_pope.sh full random vanilla
bash run_pope.sh full random shield
```

On RWTH CLAIX-2023, work under `$HPCWORK` and submit jobs using the `c23g` partition. See [the RWTH handoff](RWTH.md) for the preflight, setup and smoke submissions.

The GPU can be monitored in a second terminal with `nvidia-smi`, and `tail -f` follows the relevant inference log. For scheduler jobs, request one GPU per process, keep the log path on persistent storage and respect the GPU visibility assigned by the scheduler. On interruption preserve the partial JSONL and start the affected method and split again using a fresh attempt number. The launcher does not save RNG state for mid-split continuation. Reuse completed, validated runs. After both Random runs pass, repeat for Popular, then Adversarial. Record peak memory from GPU monitoring if available.

Use `--gt_files` and `--gen_files` if invoking the official evaluator directly. `check_pope.py` checks exact row alignment and invokes that evaluator unchanged. It captures the official confusion counts and signed and absolute differences from the published values. See [METHOD.md](METHOD.md) for interpretation.

Generate the comparison as soon as the first pair finishes. Include one `--pair` per split to add the three-split average when all three pairs are ready.

```bash
python compare_pope.py --pair \
    runs/full/random/vanilla/seed-42/attempt-1/metrics.json \
    runs/full/random/shield/seed-42/attempt-1/metrics.json > runs/random-comparison.md
```

Use `paired_errors.py` with the same two raw predictions files and their official metrics JSONs to audit question-level corrections, regressions and persistent errors. It requires matching file hashes, 3,000 aligned questions and agreement with the official confusion counts. See `python paired_errors.py --help`.

## Repository contents

- `reference/table3.csv` contains published percentages.
- `environment-pope.txt` defines the POPE Python environment.
- `patches/pope-run.patch` adds the vanilla switch, smoke limit and output routing to the pinned launcher.
- `prepare_pope.sh` stages the environment and data, and `run_pope.sh` runs one method on one split.
- `check_pope.py` validates inputs and records official evaluation metrics. `compare_pope.py` compares completed pairs with Table 3. `paired_errors.py` analyzes individual question outcomes.
- `results/` is reserved for verified full-run metrics and comparisons.
- `METHOD.md` and `PROGRESS.md` document the method, discrepancies, study status and remaining work.
- Local checkout, weights, images and run outputs are Git-ignored. Preserve raw predictions and logs with the run on persistent storage.

