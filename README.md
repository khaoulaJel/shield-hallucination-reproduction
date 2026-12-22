# Cross-examining the eye: reproducing SHIELD on POPE COCO

**Khaoula Jellal · Ikram Benfellah** · Advanced AI, December 2026

SHIELD mitigates object hallucinations in vision-language models at inference time with frozen model weights. Using the authors' released implementation, we evaluated whether SHIELD improves accuracy and positive-class F1 over vanilla LLaVA-1.5 7B on POPE COCO. [Huang et al., ICLR 2026](https://arxiv.org/pdf/2510.16596v2)

**[Research brief (PDF)](brief/SHIELD_Research_Brief.pdf) · [Animated presentation](https://khaoulajel.github.io/shield-hallucination-reproduction/) · [Slides (PDF)](presentation/Jellal_Benfellah_SHIELD_Reproduction_Slides.pdf) · [Full report](results/FINAL_REPORT.md) · [Methods](METHOD.md) · [Reproduction protocol](REPRODUCE.md)**

## Primary results

POPE COCO uses 500 shared images and 3,000 questions per split. Six full runs generated **18,000 primary answers** at seed 42. The separate learning-rate sensitivity run generated another **3,000 answers**. All seven prediction files were rescored with the unchanged official evaluator after checking benchmark alignment. [Run records and CPU verification](results/EVIDENCE.md#run-records-and-verification)

| Split | F1 (%), vanilla → SHIELD | Reproduced F1 gain (pp) | Published F1 gain (pp) | Accuracy gain (pp), reproduced / published | Reproduced F1 gain, 95% interval (pp) |
|---|---:|---:|---:|---:|---:|
| Random (primary target) | 81.99 → 89.84 | **+7.86** | +9.80 | +6.50 / +8.10 | [6.58, 9.14] |
| Popular | 80.94 → 87.43 | **+6.50** | +7.60 | +5.03 / +5.60 | [5.16, 7.84] |
| Adversarial | 78.48 → 83.71 | **+5.22** | +6.10 | +3.53 / +3.60 | [3.79, 6.65] |
| Macro-average | 80.47 → 86.99 | **+6.53** | +7.80 | +5.02 / +5.70 | [5.26, 7.81] |

- **Accuracy and F1 improved on all three splits.** The reproduced gains were smaller than the printed Table 3 gains. The intervals quantify image-resampling uncertainty conditional on the saved seed-42 predictions.
- **False positives fell on Random (−14) and rose on Popular (+30) and Adversarial (+74).** Additional correct answers on present-object questions drove the F1 gains.
- **The learning-rate comparison widened the gap on Random.** At the paper's stated rate of 0.02, F1 was 88.12%, compared with 89.84% at the released launcher's 0.14. The actual Table 3 setting remains unresolved.
- **SHIELD's inference loop took 8.6–8.8× as long as vanilla's.** The measurement excludes caption generation.

![Published and reproduced accuracy and F1 gains with 95% paired image-bootstrap intervals](results/figures/metric-gain-comparison.svg)

The intervals condition on the saved seed-42 predictions. [Figure caption and vector PDF](results/figures/README.md#published-and-reproduced-gains)

## How SHIELD works

![SHIELD pipeline: caption-guided re-weighting, noise subtraction and contrastive decoding](presentation/assets/reviewed/slide-04.webp)

## Caption information in the released implementation

The corrected branch inserts selected caption embeddings into the language model input in addition to modifying visual features. The paper's equations do not specify this insertion. Recovery of present objects was higher when the supplied caption named the queried object. This observational association leaves the separate contributions of visual reweighting and caption insertion unresolved. [Source audit](METHOD.md) · [Caption association analysis](results/secondary-analysis.md)

![Recovery and regression rates by whether the caption names the object](results/figures/caption-association.svg)

## What differs from the paper

| Item | Paper | This reproduction |
|---|---|---|
| Attack learning rate | 0.02 | 0.14, the released POPE launcher's value (0.02 also tested on Random) |
| GPU | RTX A6000 | H100 |
| Seeds and repeats | not identified for Table 3 | seed 42, one run per method and split |

The causes of the remaining gap are unresolved. We did not ablate SHIELD's components, and one benchmark does not establish general reliability against hallucination.

## Repository map

| Path | Contents |
|---|---|
| [results/](results/README.md) | Raw predictions, official metrics, logs, provenance, analyses and [figures](results/figures/README.md) |
| [Evidence index](results/EVIDENCE.md) | Run IDs, timing records and steps to verify the archived results on CPU |
| [METHOD.md](METHOD.md) | Experimental protocol, baseline verification and implementation choices |
| [REPRODUCE.md](REPRODUCE.md), [RWTH.md](RWTH.md) | Setup and execution |
| `patches/pope-run.patch` | The change to the authors' launcher: vanilla switch, smoke limit, output routing |
| `check_pope.py`, `compare_pope.py`, `paired_errors.py`, `analyze_pope.py` | Validation and analysis scripts |
| [reference/table3.csv](reference/table3.csv) | Published values |
| [presentation/](presentation/README.md) | Animated presentation, PDF slides and source |

Upstream code: [hukcc/SHIELD](https://github.com/hukcc/SHIELD/tree/0a60786da6a6e52c15babc9501984df7eb05a166), pinned at `0a60786`, Apache-2.0. Survey: [Kehkashan et al., Artificial Intelligence Review](https://link.springer.com/article/10.1007/s10462-026-11759-4).
