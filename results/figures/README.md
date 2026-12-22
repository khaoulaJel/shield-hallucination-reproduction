# Figures

## Published and reproduced gains

![Forest plot of accuracy and positive-class F1 gains across POPE COCO splits](metric-gain-comparison.svg)

**Published and reproduced SHIELD gains on POPE COCO.** Each panel shows the difference between SHIELD and vanilla LLaVA-1.5 7B in percentage points. Circles denote reproduced gains and bars show 95% percentile intervals from 10,000 paired image-level bootstrap draws across the 500 shared images, conditional on the saved seed-42 predictions. Diamonds mark gains calculated from the printed Table 3 scores. Macro-average intervals use the same image draw across all three splits. Table 3 supplies point estimates. The intervals describe uncertainty in the reproduced gains and are not tests of differences from the published gains. [Vector PDF](metric-gain-comparison.pdf) · [Exact results and bootstrap method](../FINAL_REPORT.md#statistical-uncertainty)

## Error decomposition and caption association

![Changes in errors](error-changes.svg)

**Figure 1. Changes in errors and sources of the accuracy gain.** Panel A shows SHIELD minus vanilla false-positive and false-negative counts on 3,000 matched questions per split. Negative values indicate fewer errors. Panel B divides changes in true positives and true negatives by 3,000 to show their contributions to accuracy. Dots show the net gain. SHIELD recovered present objects across all splits, while false assertions increased on Popular and Adversarial. The figure does not isolate SHIELD's component effects. [Underlying confusion counts](../comparison.md)

![Caption association](caption-association.svg)

**Figure 2. Correction and regression rates by supplied-caption mention.** Panel A shows corrections among vanilla errors on present objects. Panel B shows regressions among vanilla successes on absent objects. Points show rates, and labels give the outcome count and denominator. Hollow points flag groups with fewer than 25 eligible questions. Positive questions are largely shared across splits. Exact lexical matches can miss paraphrases and count incorrect or negated mentions. These associations do not establish a causal effect of caption content. [Exact caption counts and matching rule](../secondary-analysis.md)

## Regenerate

From the repository root, use the [analysis environment](../../environment-pope.txt) and the saved predictions and metrics:

```bash
python compare_pope.py \
  --pair results/random/{vanilla,shield}/metrics.json \
  --pair results/popular/{vanilla,shield}/metrics.json \
  --pair results/adversarial/{vanilla,shield}/metrics.json
python analyze_pope.py upstream/SHIELD results
python results/figures/make_figures.py
```

The gain comparison reuses the same paired bootstrap and reads the printed reference values from `reference/table3.csv`.

```bash
python -m pip install matplotlib==3.10.8
python results/figures/plot_metric_gains.py
```

To regenerate one split's paired outcomes, pass its raw predictions and metrics in the same method order:

```bash
python paired_errors.py upstream/SHIELD random \
  results/random/vanilla/{predictions.jsonl,metrics.json} \
  results/random/shield/{predictions.jsonl,metrics.json}
```
