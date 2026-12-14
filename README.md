# SHIELD reproduction

Does the released, complete SHIELD method improve positive-class F1 and accuracy over unmodified LLaVA-1.5 7B on POPE COCO without training? The first target is the complete Random split. Popular and Adversarial follow once that paired run is validated. The published Random gains are 9.8 percentage points in F1 and 8.1 in accuracy. [Paper, Table 3](https://arxiv.org/pdf/2510.16596v2#page=8)

[Published values](reference/table3.csv) reproduce all 32 LLaVA entries from Table 3, including the printed averages. The paper calls SHIELD “Ours.” The literature context is inference-time mitigation in multimodal models. [Kehkashan et al. review](https://link.springer.com/article/10.1007/s10462-026-11759-4)

## Status

December 14, 2026. The reference values are verified. Model predictions and experimental scores are pending. See [progress](PROGRESS.md).
