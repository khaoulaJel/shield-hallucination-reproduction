# Reproduced results

**Status on December 14, 2026**. Random is complete for both methods with 3,000 newly generated predictions per method and seed 42. Popular and Adversarial have been submitted.

| POPE COCO split | Vanilla LLaVA-1.5 7B | Full SHIELD |
|---|---|---|
| [Random](random/REPORT.md) | 83.80% accuracy, 81.99% F1 | 90.30% accuracy, 89.84% F1 |
| Popular | Submitted | Submitted |
| Adversarial | Submitted | Submitted |

The Random directory contains [exact metrics and run configuration](random/REPORT.md), [comparison tables](random/comparison.md), [paired errors](random/paired-errors.md), [examples with their supplied captions](random/examples.md), and the [vanilla](random/vanilla) and [SHIELD](random/shield) evidence directories. Each method's directory includes its byte-for-byte raw predictions, official metrics, provenance, package versions, evaluation log and inference summary. The inference summaries replace the absolute cluster path with a project placeholder. The full logs are preserved in the original run archive. [Evaluation and interpretation](../METHOD.md) · [Published reference values](../reference/table3.csv)
