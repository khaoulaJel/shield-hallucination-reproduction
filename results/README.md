# POPE COCO reproduction results

[Definitive reproduction report](FINAL_REPORT.md) · [Presentation evidence and vector figures](EVIDENCE.md) · [Individual technical defense guide](../TECHNICAL_DEFENSE.md)

All six primary runs completed on RWTH CLAIX-2023 with seed 42. Each evaluated 3,000 newly generated predictions with the unchanged official evaluator. Both methods used the same model checkpoint, benchmark inputs, and environment. The release configuration used attack learning rate 0.14. The reproduction supports the claim that SHIELD improves object-existence accuracy and F1 on these splits for this seed. [Method and run configuration](../METHOD.md) · [Random audit and examples](random/REPORT.md)

| Split | Reproduced accuracy, vanilla → SHIELD | Accuracy gain, published → reproduced | Reproduced F1, vanilla → SHIELD | F1 gain, published → reproduced |
|---|---:|---:|---:|---:|
| Random | 83.80% → 90.30% | +8.10 → +6.50 pp | 81.99% → 89.84% | +9.80 → +7.86 pp |
| Popular | 82.63% → 87.67% | +5.60 → +5.03 pp | 80.94% → 87.43% | +7.60 → +6.50 pp |
| Adversarial | 79.77% → 83.30% | +3.60 → +3.53 pp | 78.48% → 83.71% | +6.10 → +5.22 pp |
| Macro-average | 82.07% → 87.09% | +5.70 → +5.02 pp | 80.47% → 86.99% | +7.80 → +6.53 pp |

Reproduced averages use the unrounded split scores. Published gains use the printed Table 3 values. The [complete comparison](comparison.md) lists all reference and reproduced scores, signed and absolute deviations, and confusion counts. The gains decrease from Random to Popular to Adversarial in both sets of results. Vanilla exceeded the published baseline for every split and metric. The learning rate and GPU differ from the paper's stated setup, and the runs do not identify a cause of the remaining numerical gaps. [Original Table 3](https://arxiv.org/pdf/2510.16596v2#page=8)

## What changed in the answers

| Split | SHIELD corrections / regressions | Δ true positives | Δ false positives | Δ evaluator yes-rate |
|---|---:|---:|---:|---:|
| Random | 259 / 64 | +181 | −14 | +5.57 pp |
| Popular | 254 / 103 | +181 | +30 | +7.03 pp |
| Adversarial | 274 / 168 | +180 | +74 | +8.47 pp |

SHIELD recovered roughly the same number of positive answers in each split. It reduced false positives on Random, while on Popular and Adversarial more false positives offset part of the recall gain. The result supports improved object-existence prediction by accuracy and F1 across these splits, with a trade-off on harder negative questions. Random and Popular have the same 1,500 positive image–question pairs and identical positive answers within each method. Adversarial shares these positive pairs after normalizing the release typo “imange” for matching only. The original wording was used for inference, including the typo on 43 positive and 14 negative Adversarial questions. [Random pairs](random/paired-errors.md) · [Popular pairs](popular/paired-errors.md) · [Adversarial pairs](adversarial/paired-errors.md)

## Caption mentions and uncertainty

Among positive questions missed by vanilla, SHIELD corrected 49 of 57 literal caption mentions (86.0%) in each split, compared with 157 of 337 non-mentions on Random and Popular (46.6%) and 157 of 336 on Adversarial (46.7%). These are mostly the same positive questions. Among negative questions vanilla had answered correctly, SHIELD regressed on 10 of 21 raw-caption mentions on Popular and 11 of 24 on Adversarial, versus 68 of 1352 and 131 of 1262 without a mention. Matched negative groups are small. The qualitative pattern also appears after applying the release's caption preprocessing. Exact phrase matching misses synonyms and paraphrases, can match negated or hallucinated mentions, and is confounded by object visibility, category and difficulty. The association does not establish causation. [Stratified caption results](secondary-analysis.md#mentions-in-supplied-captions)

The paired image bootstrap gives a 95% percentile interval of **[+3.94, +6.11] pp** for macro-average accuracy gain and **[+5.26, +7.81] pp** for macro-average F1 gain. Each of 10,000 draws resampled 500 images, kept both methods and all questions for each image together, and reused that image draw across splits. The intervals reflect sampling of images for the fixed seed-42 predictions. They do not measure variability across decoding seeds. [Split-specific intervals and method](secondary-analysis.md#accuracy-and-f1-gains-with-95-image-bootstrap-intervals)

## Inference overhead and evidence

| Split | Vanilla question loop | SHIELD question loop | SHIELD/vanilla |
|---|---:|---:|---:|
| Random | 4m 16s | 36m 38s | 8.59× |
| Popular | 4m 16s | 37m 24s | 8.77× |
| Adversarial | 4m 20s | 37m 29s | 8.65× |

These times are the logged question loops on an H100 per job. They exclude queue time and model initialization. Peak GPU memory was unavailable. The archived GPU records capture only pre-inference snapshots. Each split directory contains the raw answers, official metrics, provenance, package versions, and sanitized runtime excerpts. The full original logs are preserved in the run archives. [Random evidence](random/) · [Popular evidence](popular/) · [Adversarial evidence](adversarial/)

## Learning-rate sensitivity

The completed Random sensitivity run at learning rate 0.02 achieved 88.90% accuracy and 88.12% F1 on 3,000 questions, compared with 90.30% and 89.84% at the released rate of 0.14. The original evaluator reproduced the archived metrics locally. The seed, split, model revisions and remaining inference arguments match. [Full comparison](FINAL_REPORT.md#learning-rate-sensitivity) · [0.02 run evidence](sensitivity/random-lr-0.02/)
