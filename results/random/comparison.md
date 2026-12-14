# POPE COCO reproduction comparison

| Split | Metric | Vanilla published | Vanilla reproduced | Vanilla signed (absolute) pp | SHIELD published | SHIELD reproduced | SHIELD signed (absolute) pp | Published gain (pp) | Reproduced gain (pp) | Gain difference (pp) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Random | accuracy | 83.2% | 83.80% | +0.60 (0.60) | 91.3% | 90.30% | -1.00 (1.00) | +8.10 | +6.50 | -1.60 |
| Random | f1 | 81.3% | 81.99% | +0.69 (0.69) | 91.1% | 89.84% | -1.26 (1.26) | +9.80 | +7.86 | -1.94 |

| Split | Method | Questions | Precision | Recall | Yes-rate | TP | FP | TN | FN | FPR | FNR | Outside one-word yes/no |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Random | vanilla | 3000 | 92.32% | 73.73% | 39.93% | 1106 | 92 | 1408 | 394 | 6.13% | 26.27% | 1 |
| Random | shield | 3000 | 94.29% | 85.80% | 45.50% | 1287 | 78 | 1422 | 213 | 5.20% | 14.20% | 0 |

- Random changes with SHIELD were -14 false positives, -181 false negatives and +5.57 pp in the evaluator's yes-rate.

Published values come from Huang et al., Table 3. A reproduced average uses the three unrounded split scores. Confusion counts use the official evaluator.
