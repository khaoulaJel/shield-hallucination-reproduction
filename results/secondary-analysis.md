# POPE caption association and paired image bootstrap

## Accuracy and F1 gains with 95% image bootstrap intervals

| Split | Accuracy gain (pp) | 95% interval (pp) | F1 gain (pp) | 95% interval (pp) |
|---|---:|---:|---:|---:|
| Random | +6.50 | [+5.43, +7.60] | +7.86 | [+6.58, +9.14] |
| Popular | +5.03 | [+3.87, +6.20] | +6.50 | [+5.16, +7.84] |
| Adversarial | +3.53 | [+2.17, +4.87] | +5.22 | [+3.79, +6.65] |
| Macro-average | +5.02 | [+3.94, +6.11] | +6.53 | [+5.26, +7.81] |

Percentile intervals use 10,000 draws of 500 images with replacement (seed 20261215). Each selected image contributes its six questions and both methods. The same image draw is shared across splits for each macro-average replicate. These intervals describe variation across images for the saved predictions. They do not measure variation across decoding seeds or give simultaneous coverage.

## Mentions in supplied captions

| Split | Label | Mention | Both correct | Corrected | Regressed | Both wrong | Correction rate among vanilla errors | Regression rate among vanilla successes |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Random | yes | yes | 466 | 49 | 0 | 8 | 49/57 (85.96%) | 0/466 (0.00%) |
| Random | yes | no | 615 | 157 | 25 | 180 | 157/337 (46.59%) | 25/640 (3.91%) |
| Random | no | yes | 1 | 0 | 1 | 1 | 0/1 (0.00%) | 1/2 (50.00%) |
| Random | no | no | 1368 | 53 | 38 | 38 | 53/91 (58.24%) | 38/1406 (2.70%) |
| Popular | yes | yes | 466 | 49 | 0 | 8 | 49/57 (85.96%) | 0/466 (0.00%) |
| Popular | yes | no | 615 | 157 | 25 | 180 | 157/337 (46.59%) | 25/640 (3.91%) |
| Popular | no | yes | 11 | 1 | 10 | 13 | 1/14 (7.14%) | 10/21 (47.62%) |
| Popular | no | no | 1284 | 47 | 68 | 66 | 47/113 (41.59%) | 68/1352 (5.03%) |
| Adversarial | yes | yes | 466 | 49 | 0 | 8 | 49/57 (85.96%) | 0/466 (0.00%) |
| Adversarial | yes | no | 615 | 157 | 26 | 179 | 157/336 (46.73%) | 26/641 (4.06%) |
| Adversarial | no | yes | 13 | 1 | 11 | 18 | 1/19 (5.26%) | 11/24 (45.83%) |
| Adversarial | no | no | 1131 | 67 | 131 | 128 | 67/195 (34.36%) | 131/1262 (10.38%) |

## Mentions after released caption preprocessing

| Split | Label | Mention | Both correct | Corrected | Regressed | Both wrong | Correction rate among vanilla errors | Regression rate among vanilla successes |
|---|---|---|---:|---:|---:|---:|---:|---:|
| Random | yes | yes | 428 | 42 | 0 | 5 | 42/47 (89.36%) | 0/428 (0.00%) |
| Random | yes | no | 653 | 164 | 25 | 183 | 164/347 (47.26%) | 25/678 (3.69%) |
| Random | no | yes | 1 | 0 | 1 | 0 | — | 1/2 (50.00%) |
| Random | no | no | 1368 | 53 | 38 | 39 | 53/92 (57.61%) | 38/1406 (2.70%) |
| Popular | yes | yes | 428 | 42 | 0 | 5 | 42/47 (89.36%) | 0/428 (0.00%) |
| Popular | yes | no | 653 | 164 | 25 | 183 | 164/347 (47.26%) | 25/678 (3.69%) |
| Popular | no | yes | 1 | 0 | 8 | 11 | 0/11 (0.00%) | 8/9 (88.89%) |
| Popular | no | no | 1294 | 48 | 70 | 68 | 48/116 (41.38%) | 70/1364 (5.13%) |
| Adversarial | yes | yes | 428 | 42 | 0 | 5 | 42/47 (89.36%) | 0/428 (0.00%) |
| Adversarial | yes | no | 653 | 164 | 26 | 182 | 164/346 (47.40%) | 26/679 (3.83%) |
| Adversarial | no | yes | 2 | 0 | 9 | 16 | 0/16 (0.00%) | 9/11 (81.82%) |
| Adversarial | no | no | 1142 | 68 | 133 | 130 | 68/198 (34.34%) | 133/1275 (10.43%) |

Pairs whose mention classification changes after caption preprocessing: Random 49, Popular 63, Adversarial 64.

A mention is an exact contiguous sequence of case-folded alphanumeric tokens from the queried phrase. Punctuation and hyphens are separators. The analysis accepts the released 'imange' question typo. Lexical matching misses synonyms, irregular inflections, coreference and paraphrases, and can count negated mentions, homonyms or caption hallucinations. These rates describe association within ground-truth labels, with denominators based on vanilla correctness. Caption mention is not randomized and may reflect object visibility, category, scene or difficulty. These counts do not establish a causal effect. Small cells make some rates unstable.
