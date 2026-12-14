# Random split reproduction

The released SHIELD method improved object-existence prediction over vanilla LLaVA-1.5 7B in one seed-42 run on all 3,000 original Random questions. Each method ran in a fresh process on one RWTH H100. Both prediction files passed question, image and order validation before the unchanged official evaluator ran. The [method and provenance notes](../../METHOD.md) describe both inference paths and the pinned release.

| Metric | Published vanilla | Reproduced vanilla | Published SHIELD | Reproduced SHIELD | Published gain | Reproduced gain |
|---|---:|---:|---:|---:|---:|---:|
| Accuracy | 83.2% | 83.80% | 91.3% | 90.30% | +8.10 pp | +6.50 pp |
| Positive-class F1 | 81.3% | 81.99% | 91.1% | 89.84% | +9.80 pp | +7.86 pp |

The reproduced gain was smaller by 1.60 points in accuracy and 1.94 points in F1. Relative to each published value, vanilla was 0.60 points higher in accuracy and 0.69 points higher in F1. SHIELD was 1.00 point lower in accuracy and 1.26 points lower in F1. [Published Table 3](https://arxiv.org/pdf/2510.16596v2#page=8)

## Exact Random evaluation

Rows show the ground truth. Columns show the evaluator's effective decision under its label-conditioned substring rule.

| Ground truth | Vanilla yes | Vanilla no | SHIELD yes | SHIELD no |
|---|---:|---:|---:|---:|
| Yes | 1106 (TP) | 394 (FN) | 1287 (TP) | 213 (FN) |
| No | 92 (FP) | 1408 (TN) | 78 (FP) | 1422 (TN) |

The ratios are exact from the confusion counts. The decimals reproduce the stored evaluation values at their original precision. The evaluator computes F1 in floating point from precision and recall.

| Metric | Vanilla exact ratio | Vanilla stored value | SHIELD exact ratio | SHIELD stored value |
|---|---:|---:|---:|---:|
| Accuracy | 2514/3000 | 0.838 | 2709/3000 | 0.903 |
| Positive-class F1 | 2212/2698 | 0.8198665678280207 | 2574/2865 | 0.8984293193717278 |
| Precision | 1106/1198 | 0.9232053422370617 | 1287/1365 | 0.9428571428571428 |
| Recall | 1106/1500 | 0.7373333333333333 | 1287/1500 | 0.858 |
| Evaluator yes-rate | 1198/3000 | 0.3993333333333333 | 1365/3000 | 0.455 |
| False-positive rate | 92/1500 | 0.06133333333333333 | 78/1500 | 0.052 |
| False-negative rate | 394/1500 | 0.26266666666666666 | 213/1500 | 0.142 |
| Unknown ground-truth labels | 0/3000 | 0.0 | 0/3000 | 0.0 |

The evaluator counted the vanilla output `0` on the no-labeled toaster question 2610 as an FP because it lacked the substring `no`. SHIELD answered `No`. Vanilla literally answered `Yes` 1197 times, and the evaluator counted 1198 effective yes decisions. SHIELD answered `Yes` 1365 times, equal to its evaluator count. [Vanilla metrics](vanilla/metrics.json) · [SHIELD metrics](shield/metrics.json) · [Official parsing rules](../../METHOD.md#evaluation-and-interpretation)

## Paired outcomes

| Outcome | Yes labels (1,500) | No labels (1,500) | All (3,000) |
|---|---:|---:|---:|
| Both correct | 1081 | 1369 | 2450 |
| SHIELD correction | 206 | 53 | 259 |
| SHIELD regression | 25 | 39 | 64 |
| Both incorrect | 188 | 39 | 227 |

SHIELD gained 181 true positives and 14 true negatives, for 195 additional correct answers. Its evaluator yes-rate increased by 5.57 points while its false-positive rate fell by 0.93 points. The gain on this split mainly reflects recovery of existing objects. The raw answer strings were identical for 1269 yes-labeled questions and 1408 no-labeled questions, for 2677 preserved answer strings including the persistent errors. The [six benchmark examples](examples.md) provide image IDs, original questions, labels, exact supplied captions and both raw answers. The [paired output](paired-errors.md) records percentages and the deterministic example selection.

## Runtime, memory and answer length

| Measurement | Vanilla | SHIELD |
|---|---:|---:|
| Question loop, displayed in progress log | 4m 16s | 36m 38s |
| Launcher wall time including initialization | 5m 5.080s | 37m 36.307s |
| Slurm job elapsed time | 6m 25s | 39m 31s |
| GPU memory at pre-inference snapshot | 0 MiB used / 95,830 MiB total | 0 MiB used / 95,830 MiB total |
| Peak GPU memory | Unavailable | Unavailable |
| Saved answers with one whitespace-delimited item | 3000/3000 | 3000/3000 |
| Median saved answer length, characters | 2 | 2 |
| Mean saved answer length, characters | 2.3986666666666667 | 2.455 |
| Character length counts | 1 character: 1, 2: 1802, 3: 1197 | 2 characters: 1635, 3: 1365 |

The archived GPU snapshots were taken before model loading, so they cannot establish runtime GPU use. Exact generated-token counts are unavailable because the runner saved decoded text after stripping special tokens and separators. [Vanilla inference log excerpt](vanilla/inference-summary.txt) · [SHIELD inference log excerpt](shield/inference-summary.txt) · [Slurm accounting](slurm-status.txt)

## Configuration used

- One full run per method, seed `42`, attempt `1`, randomized-negative POPE COCO val2014 with 500 images and 3,000 questions in release order. Both methods used the same LLaVA-1.5 7B checkpoint `4481d270cc22fd5c4d1bb5df129622006ccd9234`, CLIP ViT-L/14 at 336 px `ce19dc912ca5cd21c8a653c79e251e808ccabcd1`, FP16 LLaVA with no quantization, and the original evaluator. SHIELD also uses CLIP for the supplied initial captions and the perturbation path.
- Both runners used the `llava_v1` conversation template and the original one-word-answer instruction, with `do_sample=True`, temperature `1.0`, `top_p=1.0`, `top_k=None`, KV cache enabled and a cap of 1,024 new tokens. Transformers 4.31 applies no top-k truncation with `None`, and top-p 1.0 leaves nucleus truncation inactive. The runner creates a separator stopping criterion without supplying it to generation and strips a trailing separator from the decoded text. [Transformers 4.31 sampler](https://github.com/huggingface/transformers/blob/v4.31.0/src/transformers/generation/utils.py#L735)
- Full SHIELD used `alpha=2.0`, `beta=0.35`, visual-caption threshold `0.011`, gain gamma `3.0`, gain cutoff `0.5`, bias subtraction weight `0.1` and `32` noise images. The CW-style perturbation used `epsilon=0.14`, up to `30` steps, scaling `c=12` and learning rate `0.14`. The launcher passed `noise_step=999`, `gamma_reduce=3.0` and `reduce_per=0.0`. The active POPE feature path did not use these three values. The vanilla branch bypassed both the wrapper and SHIELD sampler even though the shared launcher printed SHIELD flags.
- Upstream SHIELD was pinned to `0a60786da6a6e52c15babc9501984df7eb05a166` and the reproduction to `fe3f21ace6e601192087924d417d0858eec772d5`. The [applied patch](../../patches/pope-run.patch) adds the explicit vanilla branch, optional smoke row limit, exclusive output creation, output routing and quoting, and honors the scheduler's GPU visibility. The full runs left the smoke limit unset. The core SHIELD modules and official evaluator retain their upstream implementation. [Vanilla provenance](vanilla/provenance.txt) · [SHIELD provenance](shield/provenance.txt)
- Each method ran as a separate process on one RWTH H100, with Python 3.10, PyTorch 2.0.1+cu118, torchvision 0.15.2+cu118 and Transformers 4.31.0. Both GPUs reported driver 580.196.11 and maximum driver CUDA 13.0. The PyTorch build used CUDA 11.8. [Vanilla package list](vanilla/packages.txt) · [SHIELD package list](shield/packages.txt)

## What explains the Table 3 gaps?

The verified arithmetic explains how the smaller gain arises. Our vanilla scores are above the printed baseline and our SHIELD scores are below the printed SHIELD scores. Their contributions to the smaller gain are 0.60 and 1.00 points for accuracy, and about 0.69 and 1.26 points for F1. Rounding the paper entries to one decimal cannot account for gaps of those sizes. Treating the one vanilla `0` as a correct `No` would raise vanilla accuracy by just 0.0333 points and F1 by about 0.0304 points under that counterfactual. It would reduce the observed improvement slightly. The official scores retain the released parsing.

Two protocol differences are confirmed. The paper specifies an attack learning rate of 0.02 unless otherwise stated and reports an RTX A6000. The released POPE script specifies 0.14 and the run logs confirm 0.14 on an H100. The paper describes sampling, `alpha=2`, `beta=0.35` and `K=32`, which agree with the active SHIELD run. The paper gives no verified Random-specific seed or number of runs. The release-derived seed 42 and our concrete package and checkpoint revisions are recorded in provenance. [Paper §4.1](https://arxiv.org/pdf/2510.16596v2#page=7) · [Pinned POPE launcher](https://github.com/hukcc/SHIELD/blob/0a60786da6a6e52c15babc9501984df7eb05a166/experiments/scripts/llava1.5_pope_coco.bash#L23)

The learning-rate difference could influence SHIELD only, since vanilla bypasses the perturbation path. Seed choice, stochastic decoding, hardware and software numerics, and other settings underspecified for Table 3 could influence one or both methods. This single matched pair does not establish any of those as a cause of the remaining gap. POPE measures object existence, and this joint intervention does not isolate the role of each component.
