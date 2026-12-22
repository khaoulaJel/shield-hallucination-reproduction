# Cross-examining the eye: reproducing SHIELD on POPE COCO

**Khaoula Jellal · Ikram Benfellah** · Advanced AI, December 2026

Vision-language models sometimes report objects that are not in the image. SHIELD ([Huang et al., ICLR 2026](https://arxiv.org/pdf/2510.16596v2)) claims to reduce this at inference time, without updating any model weights. We reproduced that claim on LLaVA-1.5 7B using the authors' released code.

**[Brief (PDF)](brief/SHIELD_Research_Brief.pdf) · [Animated slides (HTML)](presentation/README.md#animated-slides) · [Slides (PDF)](presentation/Jellal_Benfellah_SHIELD_Reproduction_Slides.pdf) · [Full report](results/FINAL_REPORT.md) · [Method](METHOD.md) · [How to run](REPRODUCE.md)**

## Result in one table

POPE COCO uses 500 shared images and 3,000 questions per split. Six full runs generated **18,000 primary answers** at seed 42. The separate learning-rate sensitivity run generated another **3,000 answers**. All seven prediction files were rescored with the unchanged official evaluator after checking benchmark alignment. [Run records and CPU verification](results/EVIDENCE.md#run-records-and-verification)

| Split | F1: vanilla → SHIELD | F1 gain, ours | F1 gain, published | Accuracy gain, reproduced / published | 95% interval of our gain |
|---|---:|---:|---:|---:|---:|
| Random (claim chosen in advance) | 81.99 → 89.84 | **+7.86** | +9.80 | +6.50 / +8.10 | [6.58, 9.14] |
| Popular | 80.94 → 87.43 | **+6.50** | +7.60 | +5.03 / +5.60 | [5.16, 7.84] |
| Adversarial | 78.48 → 83.71 | **+5.22** | +6.10 | +3.53 / +3.60 | [3.79, 6.65] |
| Macro-average | 80.47 → 86.99 | **+6.53** | +7.80 | +5.02 / +5.70 | [5.26, 7.81] |

- **The direction replicates on all three splits. The gains are smaller than published.** Only on Random does the published gain fall outside our interval. The intervals resample images for fixed seed-42 predictions, so this is not a formal rejection of the paper's result.
- **A higher F1 does not guarantee fewer hallucinations.** False "yes" answers on absent objects fell on Random (−14) but rose on Popular (+30) and Adversarial (+74).
- **The paper's stated learning rate widened the gap in our controlled run.** Running Random at 0.02 instead of the launcher's 0.14 lowered F1 to 88.12. The actual Table 3 setting remains unresolved.
- **The cost is real.** SHIELD's question loop took 8.6 to 8.8 times longer than vanilla, excluding caption generation.

## How SHIELD works

![SHIELD pipeline: caption-guided re-weighting, noise subtraction and contrastive decoding](presentation/assets/reviewed/slide-04.webp)

## An open question

Reading the released code, we found that selected caption embeddings are also inserted into the language model's input on the corrected branch. We did not find this in the paper's equations. So: **how much of the gain comes from correcting what the model sees, and how much from inserting caption text?** In our runs, recovery was higher when the caption named the queried object. This is an association, not a causal result, and the ablation that would separate the two has not been run.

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
| [METHOD.md](METHOD.md) | Protocol, baseline audit and every implementation decision |
| [REPRODUCE.md](REPRODUCE.md), [RWTH.md](RWTH.md) | Setup and execution |
| `patches/pope-run.patch` | The change to the authors' launcher: vanilla switch, smoke limit, output routing |
| `check_pope.py`, `compare_pope.py`, `paired_errors.py`, `analyze_pope.py` | Validation and analysis scripts |
| [reference/table3.csv](reference/table3.csv) | Published values |
| [presentation/](presentation/README.md) | Slides and their animated version |

Upstream code: [hukcc/SHIELD](https://github.com/hukcc/SHIELD/tree/0a60786da6a6e52c15babc9501984df7eb05a166), pinned at `0a60786`, Apache-2.0. Survey: [Kehkashan et al., Artificial Intelligence Review](https://link.springer.com/article/10.1007/s10462-026-11759-4).
