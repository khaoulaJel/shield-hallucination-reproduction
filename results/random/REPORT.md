# Random split reproduction

The released SHIELD method improved object-existence prediction over vanilla LLaVA-1.5 7B in one seed-42 run on all 3,000 original Random questions. Each method ran in a fresh process on one RWTH H100. Both prediction files passed question, image and order validation before the unchanged official evaluator ran. The [method and provenance notes](../../METHOD.md) describe both inference paths and the pinned release.

| Metric | Published vanilla | Reproduced vanilla | Published SHIELD | Reproduced SHIELD | Published gain | Reproduced gain |
|---|---:|---:|---:|---:|---:|---:|
| Accuracy | 83.2% | 83.80% | 91.3% | 90.30% | +8.10 pp | +6.50 pp |
| Positive-class F1 | 81.3% | 81.99% | 91.1% | 89.84% | +9.80 pp | +7.86 pp |

The reproduced gain was smaller by 1.60 points in accuracy and 1.94 points in F1. Relative to each published value, vanilla was 0.60 points higher in accuracy and 0.69 points higher in F1. SHIELD was 1.00 point lower in accuracy and 1.26 points lower in F1. [Published Table 3](https://arxiv.org/pdf/2510.16596v2#page=8)

## Which errors changed?

| Method | TP | FP | TN | FN | Precision | Recall | False-positive rate | False-negative rate | Evaluator yes-rate |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Vanilla | 1,106 | 92 | 1,408 | 394 | 92.32% | 73.73% | 6.13% | 26.27% | 39.93% |
| SHIELD | 1,287 | 78 | 1,422 | 213 | 94.29% | 85.80% | 5.20% | 14.20% | 45.50% |

SHIELD corrected 259 questions and regressed on 64, for 195 additional correct answers. The methods were both correct on 2,450 questions and both incorrect on 227. On yes-labeled questions, SHIELD corrected 206 and regressed on 25. On no-labeled questions, it corrected 53 and regressed on 39. The net gain was therefore 181 additional true positives and 14 additional true negatives. The official yes-rate increased by 5.57 points while false positives fell by 14. The Random gain mainly reflects recovery of existing objects under this evaluator. The precision increase and lower false-positive rate also show that the additional affirmative responses did not come at an aggregate cost on absent objects.

The four corrections and regressions selected by the paired report's fixed rule were reviewed against their images. In question 1541, the food and plate dominate the frame and obscure much of the supporting surface. SHIELD changed the dining-table answer from no to yes, matching the label. In question 1116, the image shows rows of produce and no readily visible laptop. SHIELD changed yes to no. In question 1301, SHIELD changed the present-bottle answer from yes to no in a scene with small background containers. In question 1320, an open laptop dominates the image and a cropped object appears near the top of the frame. SHIELD changed the absent-bottle answer from no to yes. These are label-based outcomes. The images illustrate the difficulty of interpreting small or partly visible objects without revealing which regions the model used. [Paired outcomes and example IDs](paired-errors.md)

## Scope and limitations

Vanilla and SHIELD took 6 minutes 25 seconds and 39 minutes 31 seconds respectively in Slurm. Their question loops took about 4 minutes 16 seconds and 36 minutes 38 seconds. This uses the supplied captions and preserves the released POPE learning rate of 0.14. The paper specifies 0.02 and reports an RTX A6000. This comparison cannot determine how much either discrepancy contributes to the smaller observed gains. It also represents one seed and one sampling strategy. POPE measures object existence, and the joint intervention does not isolate the role of any SHIELD component. [Paper §4.1](https://arxiv.org/pdf/2510.16596v2#page=7)

The supplementary answer-format check flagged one vanilla answer outside the one-word yes/no format. All SHIELD answers matched that format. The official evaluator's label-dependent substring rule can affect the score of such an answer, with a maximum effect of one question on the observed Random difference. [Full comparison](comparison.md)
