# SHIELD reproduction on POPE COCO

**Primary finding.** In one seed-42 run per method and split, full SHIELD improved accuracy and positive-class F1 over vanilla LLaVA-1.5 7B on Random, Popular, and Adversarial POPE COCO. The macro-average gains were **5.02 percentage points in accuracy** and **6.53 in F1**. SHIELD recovered more present objects on every split. It also asserted more absent objects on Popular and Adversarial. [Raw predictions, metrics and logs](README.md)

## Research question and setup

Does training-free SHIELD improve object-existence discrimination compared with vanilla LLaVA-1.5 7B? We selected the Table 3 comparison on COCO because the official release provides the POPE launcher, evaluator, image IDs, questions and intermediate captions. The splits share 500 COCO val2014 images and each has 1,500 yes and 1,500 no questions. Their negative examples use random, popular, or co-occurring object categories. [Paper and Table 3](https://arxiv.org/pdf/2510.16596v2#page=8)

The authors' release is pinned at `0a60786da6a6e52c15babc9501984df7eb05a166`. Production used commit `fe3f21ace6e601192087924d417d0858eec772d5`, LLaVA-1.5 7B revision `4481d270cc22fd5c4d1bb5df129622006ccd9234`, and CLIP ViT-L/14 336 revision `ce19dc912ca5cd21c8a653c79e251e808ccabcd1`. Each run used one H100, FP16 LLaVA, Python 3.10, PyTorch 2.0.1+cu118 and Transformers 4.31.0. The upstream checkout preserves Apache-2.0 and its NOTICE. [Pinned source](https://github.com/hukcc/SHIELD/tree/0a60786da6a6e52c15babc9501984df7eb05a166) · [Run provenance](random/shield/provenance.txt) · [Effective packages](random/shield/packages.txt)

## Method and validation

The released implementation boosts caption-matched visual features, subtracts cached features from 32 noise images, and contrasts the resulting clean logits with logits from a caption-conditioned perturbed image. These are the release paths corresponding to paper Eqs. 4–10 and 11–16. SHIELD reused the supplied captions. Features, perturbations and answers were computed anew. The vanilla patch bypasses the entire SHIELD wrapper and its sampler assignment while keeping the vision input, `llava_v1` prompt and shared generation settings. Each method runs in its own process. The same patch adds an optional smoke limit, output routing and exclusive file creation, and keeps the scheduler's GPU selection. [Paper §§3.2.2–3.2.4](https://arxiv.org/pdf/2510.16596v2#page=5) · [Source walkthrough](../METHOD.md) · [Patch](../patches/pope-run.patch)

The smoke produced 12 aligned new answers per method. The full checks required all 3,000 answer rows to match the original question ID, image and prompt in order. All six result files passed, and the unchanged official scorer reproduced the archived metrics locally. It treats a positive as correct if the answer contains `yes`, and a negative as correct if it contains `no`. Its reported yes-rate is therefore `(TP + FP)/N`. The raw words and exact metrics remain available. [Evidence by split](README.md) · [Official evaluator](https://github.com/hukcc/SHIELD/blob/0a60786da6a6e52c15babc9501984df7eb05a166/experiments/eval/eval_pope.py)

## Definitive primary results

Accuracy and positive-class F1 are shown in that order in each cell. Scores are percentages and gains are percentage points. The difference column subtracts the published gain from the reproduced gain. The primary SHIELD learning rate is 0.14 throughout.

| Split | Vanilla published | Vanilla reproduced | SHIELD published | SHIELD reproduced | Published gain | Reproduced gain | Gain difference |
|---|---:|---:|---:|---:|---:|---:|---:|
| Random | 83.2 / 81.3 | 83.80 / 81.99 | 91.3 / 91.1 | 90.30 / 89.84 | +8.10 / +9.80 | +6.50 / +7.86 | −1.60 / −1.94 |
| Popular | 81.8 / 80.0 | 82.63 / 80.94 | 87.4 / 87.6 | 87.67 / 87.43 | +5.60 / +7.60 | +5.03 / +6.50 | −0.57 / −1.10 |
| Adversarial | 78.9 / 77.5 | 79.77 / 78.48 | 82.5 / 83.6 | 83.30 / 83.71 | +3.60 / +6.10 | +3.53 / +5.22 | −0.07 / −0.88 |
| Macro-average | 81.3 / 79.6 | 82.07 / 80.47 | 87.0 / 87.4 | 87.09 / 86.99 | +5.70 / +7.80 | +5.02 / +6.53 | −0.68 / −1.27 |

Reproduced means and gains use unrounded scores, which can yield a displayed gain different from subtracting the displayed scores. Published averages are taken as printed. For example, the three printed SHIELD accuracy rows average to 87.0667%, while Table 3 prints 87.0%. The paper does not expose the underlying values or enough aggregation detail to resolve this difference. [Full precision evidence and cell deviations](comparison.md) · [Published reference CSV](../reference/table3.csv)

## Recognition, false assertions and paired outcomes

| Split | Method | TP | FN | FP | TN | FPR | FNR | Precision | Recall | Evaluator yes-rate |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Random | Vanilla | 1106 | 394 | 92 | 1408 | 6.13% | 26.27% | 92.32% | 73.73% | 39.93% |
| Random | SHIELD | 1287 | 213 | 78 | 1422 | 5.20% | 14.20% | 94.29% | 85.80% | 45.50% |
| Popular | Vanilla | 1106 | 394 | 127 | 1373 | 8.47% | 26.27% | 89.70% | 73.73% | 41.10% |
| Popular | SHIELD | 1287 | 213 | 157 | 1343 | 10.47% | 14.20% | 89.13% | 85.80% | 48.13% |
| Adversarial | Vanilla | 1107 | 393 | 214 | 1286 | 14.27% | 26.20% | 83.80% | 73.80% | 44.03% |
| Adversarial | SHIELD | 1287 | 213 | 288 | 1212 | 19.20% | 14.20% | 81.71% | 85.80% | 52.50% |
| All rows | Vanilla | 3319 | 1181 | 433 | 4067 | 9.62% | 26.24% | 88.46% | 73.76% | 41.69% |
| All rows | SHIELD | 3861 | 639 | 523 | 3977 | 11.62% | 14.20% | 88.07% | 85.80% | 48.71% |

The accuracy numerator changed by **+181 TP and +14 TN** on Random, **+181 TP and −30 TN** on Popular, and **+180 TP and −74 TN** on Adversarial. Summing the evaluated rows gives +542 TP and −90 TN, for 452 more correct answers. These totals count repeated items and are descriptive. Accuracy and F1 gains coexist with more false assertions on the two harder negative splits.

Each cell below gives **yes-label count / no-label count**, with one pair per question.

| Split | Both correct | SHIELD correction | SHIELD regression | Both incorrect |
|---|---:|---:|---:|---:|
| Random | 1081 / 1369 | 206 / 53 | 25 / 39 | 188 / 39 |
| Popular | 1081 / 1295 | 206 / 48 | 25 / 78 | 188 / 79 |
| Adversarial | 1081 / 1144 | 206 / 68 | 26 / 142 | 187 / 146 |
| All rows | 3243 / 3808 | 618 / 169 | 76 / 259 | 563 / 264 |

Across the evaluated rows there were 7,051 both correct, 787 corrections, 335 regressions and 827 both wrong. The [visually reviewed Random examples](random/examples.md) preserve the captions and raw answers. The [Popular and Adversarial examples](cross-split-examples.md) use the same deterministic selection rule and the released labels, with no separate visual inspection.

## Caption association

The primary lexical analysis looks for the queried object as an exact contiguous sequence of case-folded alphanumeric tokens in the supplied caption. Punctuation and hyphens are separators. It repeats the match after the released caption preprocessing, which discards the trailing segment after the last period. The Adversarial question typo `imange` is recognized for analysis and was retained at inference. Correction rates condition on vanilla errors. Regression rates condition on vanilla successes. [All counts, denominators and conditional rates](secondary-analysis.md#mentions-in-supplied-captions)

SHIELD recovered 49 of 57 vanilla misses on mentioned positives (86.0%) in each split, versus 157 of 337 (46.6%) on unmentioned positives in Random and Popular and 157 of 336 (46.7%) in Adversarial. For negatives, the regression fractions for raw-caption mentions versus non-mentions were **1/2 versus 38/1406** on Random, **10/21 versus 68/1352** on Popular, and **11/24 versus 131/1262** on Adversarial. Repeating the analysis after preprocessing preserved the qualitative pattern. Across splits, most positive questions are repeated, so these rates do not represent independent replications. A lexical match can miss synonyms, paraphrases and inflections or count negated, incorrect and truncated mentions. Visibility, frequency and scene difficulty can confound the association. The rates do not identify a causal effect of caption content.

## Statistical uncertainty

For each of 10,000 replicates, NumPy's random generator with seed `20261215` draws 500 image IDs with replacement. A draw includes the six questions attached to each selected image, both methods, and the same image multiplicities in all three splits. We sum TP, FP, TN and FN within each replicate and recompute accuracy `(TP+TN)/N` and F1 `2TP/(2TP+FP+FN)` before subtracting vanilla. The macro-average uses the three replicate gains. Intervals are the 2.5th and 97.5th percentiles.

| Split | Accuracy gain and 95% interval (pp) | F1 gain and 95% interval (pp) |
|---|---:|---:|
| Random | +6.50 [5.43, 7.60] | +7.86 [6.58, 9.14] |
| Popular | +5.03 [3.87, 6.20] | +6.50 [5.16, 7.84] |
| Adversarial | +3.53 [2.17, 4.87] | +5.22 [3.79, 6.65] |
| Macro-average | +5.02 [3.94, 6.11] | +6.53 [5.26, 7.81] |

All intervals are conditional on the saved seed-42 predictions and quantify uncertainty from resampling images. Variation across decoding seeds, models and datasets remains unmeasured. [Published and reproduced gains](figures/README.md#published-and-reproduced-gains) · [Bootstrap output and caption methods](secondary-analysis.md)

## Computational overhead

| Split | Question loop vanilla / SHIELD | Loop s/question vanilla / SHIELD | SHIELD loop ratio | Launcher wall vanilla / SHIELD | Slurm elapsed vanilla / SHIELD |
|---|---|---|---:|---|---|
| Random | 4m16s / 36m38s | 0.085 / 0.733 | 8.59× | 5m5.080s / 37m36.307s | 6m25s / 39m31s |
| Popular | 4m16s / 37m24s | 0.085 / 0.748 | 8.77× | 4m56.147s / 38m22.484s | 6m15s / 39m12s |
| Adversarial | 4m20s / 37m29s | 0.087 / 0.750 | 8.65× | 4m55.485s / 38m19.028s | 6m00s / 39m36s |

The measured question loops include inference work and exclude startup and queue time. The launcher includes model initialization and the loop. The Slurm elapsed times exclude waiting in the queue. All timings exclude initial caption generation because the release captions were supplied. Peak GPU memory was unavailable. [Random](random/) · [Popular](popular/) · [Adversarial](adversarial/)

## Learning-rate sensitivity

Slurm job `6581533` generated all 3,000 Random predictions with the paper's stated learning rate of 0.02. The unchanged official evaluator reproduced the archived metrics locally after checking question IDs, order, images and prompts. The launcher trace shows that only `--cw_lr` and the output destination differ from the primary 0.14 SHIELD run. The model revisions, upstream and patched launcher/evaluator file hashes, caption and label hashes, package listing, H100 GPU model, driver and seed 42 match. Both runs reuse the staged COCO images. The primary results retain the released rate of 0.14.

| Random configuration | Accuracy | F1 | Precision | Recall | Yes-rate | FPR | FNR | TP / FN / FP / TN | Question loop |
|---|---:|---:|---:|---:|---:|---:|---:|---|---:|
| Vanilla | 83.80% | 81.99% | 92.32% | 73.73% | 39.93% | 6.13% | 26.27% | 1106 / 394 / 92 / 1408 | 4m16s |
| SHIELD 0.14 | 90.30% | 89.84% | 94.29% | 85.80% | 45.50% | 5.20% | 14.20% | 1287 / 213 / 78 / 1422 | 36m38s |
| SHIELD 0.02 | 88.90% | 88.12% | 94.78% | 82.33% | 43.43% | 4.53% | 17.67% | 1235 / 265 / 68 / 1432 | 33m40s |

The following paired counts compare the same questions from 0.14 to 0.02 using the official evaluator's correctness rule. The counts reconcile to both confusion matrices.

| Ground truth | Both correct | Corrected at 0.02 | Regressed at 0.02 | Both incorrect |
|---|---:|---:|---:|---:|
| Present | 1,233 | 2 | 54 | 211 |
| Absent | 1,419 | 13 | 3 | 65 |
| All | 2,652 | 15 | 57 | 276 |

At 0.02, SHIELD produced 10 fewer false positives and 52 more false negatives. Relative to 0.14, accuracy fell 1.40 pp and F1 fell 1.72 pp. Relative to vanilla, 0.02 still improved accuracy by 5.10 pp and F1 by 6.13 pp. Absolute gaps from the printed Random SHIELD scores (91.3% accuracy and 91.1% F1) widened from 1.00 to 2.40 pp in accuracy and from 1.26 to 2.98 pp in F1. This establishes sensitivity in the seed-42 reproduction and leaves the authors' actual Table 3 rate and the full explanation for the publication gap unresolved.

The 0.02 question loop averaged 0.673 s per question and the launcher took 35m44.977s. These timings exclude queue and caption generation. Peak GPU memory was unavailable. [0.02 predictions, exact metrics, evaluator output and provenance](sensitivity/random-lr-0.02/) · [Primary Random evidence](random/)

## Reproducibility discrepancies and limits

| Item | Published specification | Released implementation and actual experiment |
|---|---|---|
| Learning rate | §4.1 gives 0.02 unless specified otherwise. | POPE launcher defaults to 0.14. The six primary results follow the release. Table 3's actual rate remains unresolved. |
| Hardware | The paper reports a single RTX A6000. | Each reproduction job used one CLAIX H100. We did not run a hardware-controlled comparison. |
| Seed and software | Sampling is described. No Table 3 seed list, repeat count, or full package and checkpoint revisions were identified. | The release's seed 42 was used once per method and split. Exact model and package revisions are archived. |
| Captions and method | Eq. 4 illustrates a short caption prompt. Eqs. 6–16 describe patch weighting, bias subtraction and contrastive decoding. | We used the distributed captions, whose stored prompt requests more detail, and preserved the release's preprocessing, weighted subtraction, caption fusion and CW-style path. |
| Vanilla | Sampling-based vanilla LLaVA. | The explicit bypass keeps image preprocessing and shared generation settings while preventing SHIELD wrapper and sampler installation. |

Verified differences describe the protocol, and their effect on the paper gap generally remains unmeasured. The arithmetic gap comes from a stronger reproduced baseline and, depending on the split and metric, a higher or lower reproduced SHIELD result. Sampling variability, hardware and software numerics, and underspecified paper settings are plausible contributors. This study has one generation seed. It cannot isolate individual SHIELD components or extrapolate to other tasks, architectures or forms of hallucination. [Paper §4.1](https://arxiv.org/pdf/2510.16596v2#page=7) · [Source audit](../METHOD.md#confirmed-differences-and-execution-decisions)

## Conclusion

The six verified runs reproduce the direction of the published gains in accuracy and F1 on all three POPE COCO splits under the released configuration. The behavioral evidence qualifies the interpretation. Better recognition of present objects was consistent, while fewer false assertions were observed on Random. Popular and Adversarial show that aggregate improvement can coexist with more false assertions about absent objects.

[Figures](figures/README.md)
