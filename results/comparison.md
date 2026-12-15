# POPE COCO reproduction comparison

| Split | Metric | Vanilla published | Vanilla reproduced | Vanilla signed (absolute) pp | SHIELD published | SHIELD reproduced | SHIELD signed (absolute) pp | Published gain (pp) | Reproduced gain (pp) | Gain difference (pp) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Random | accuracy | 83.2% | 83.80% | +0.60 (0.60) | 91.3% | 90.30% | -1.00 (1.00) | +8.10 | +6.50 | -1.60 |
| Random | f1 | 81.3% | 81.99% | +0.69 (0.69) | 91.1% | 89.84% | -1.26 (1.26) | +9.80 | +7.86 | -1.94 |
| Popular | accuracy | 81.8% | 82.63% | +0.83 (0.83) | 87.4% | 87.67% | +0.27 (0.27) | +5.60 | +5.03 | -0.57 |
| Popular | f1 | 80.0% | 80.94% | +0.94 (0.94) | 87.6% | 87.43% | -0.17 (0.17) | +7.60 | +6.50 | -1.10 |
| Adversarial | accuracy | 78.9% | 79.77% | +0.87 (0.87) | 82.5% | 83.30% | +0.80 (0.80) | +3.60 | +3.53 | -0.07 |
| Adversarial | f1 | 77.5% | 78.48% | +0.98 (0.98) | 83.6% | 83.71% | +0.11 (0.11) | +6.10 | +5.22 | -0.88 |
| Average | accuracy | 81.3% | 82.07% | +0.77 (0.77) | 87.0% | 87.09% | +0.09 (0.09) | +5.70 | +5.02 | -0.68 |
| Average | f1 | 79.6% | 80.47% | +0.87 (0.87) | 87.4% | 86.99% | -0.41 (0.41) | +7.80 | +6.53 | -1.27 |

| Split | Method | Questions | Precision | Recall | Yes-rate | TP | FP | TN | FN | FPR | FNR | Outside one-word yes/no |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Random | vanilla | 3000 | 92.32% | 73.73% | 39.93% | 1106 | 92 | 1408 | 394 | 6.13% | 26.27% | 1 |
| Random | shield | 3000 | 94.29% | 85.80% | 45.50% | 1287 | 78 | 1422 | 213 | 5.20% | 14.20% | 0 |
| Popular | vanilla | 3000 | 89.70% | 73.73% | 41.10% | 1106 | 127 | 1373 | 394 | 8.47% | 26.27% | 1 |
| Popular | shield | 3000 | 89.13% | 85.80% | 48.13% | 1287 | 157 | 1343 | 213 | 10.47% | 14.20% | 0 |
| Adversarial | vanilla | 3000 | 83.80% | 73.80% | 44.03% | 1107 | 214 | 1286 | 393 | 14.27% | 26.20% | 1 |
| Adversarial | shield | 3000 | 81.71% | 85.80% | 52.50% | 1287 | 288 | 1212 | 213 | 19.20% | 14.20% | 0 |

- Random changes with SHIELD were -14 false positives, -181 false negatives and +5.57 pp in the evaluator's yes-rate.
- Popular changes with SHIELD were +30 false positives, -181 false negatives and +7.03 pp in the evaluator's yes-rate.
- Adversarial changes with SHIELD were +74 false positives, -180 false negatives and +8.47 pp in the evaluator's yes-rate.

Published values come from Huang et al., Table 3. A reproduced average uses the three unrounded split scores. Confusion counts use the official evaluator.
