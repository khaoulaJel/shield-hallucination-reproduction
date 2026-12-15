# Presentation evidence

| Item | Reusable material |
|---|---|
| Definitive primary table and gain comparison | [Final report table](FINAL_REPORT.md#definitive-primary-results) and [full comparison](comparison.md) |
| False-positive and false-negative changes | [Vector figure](figures/error-changes.svg) |
| Caption association with denominators | [Vector figure](figures/caption-association.svg) |
| Computational overhead | [Compact runtime table](FINAL_REPORT.md#computational-overhead) |
| Learning-rate sensitivity | [Comparison and paired outcomes](FINAL_REPORT.md#learning-rate-sensitivity) · [Raw predictions, official metrics and logs](sensitivity/random-lr-0.02/) |
| Success and failure examples | [Random examples with inspected images, supplied captions and answers](random/examples.md). The [Popular and Adversarial examples](cross-split-examples.md) use the supplied labels and captions. |

**Figure 1. Changes in errors and sources of the accuracy gain.** Panel A shows SHIELD minus vanilla false-positive and false-negative counts on 3,000 matched questions per split. Negative values indicate fewer errors. Panel B divides changes in true positives and true negatives by 3,000 to show their contributions to accuracy. Dots show the net gain. SHIELD recovered present objects across all splits, while false assertions increased on Popular and Adversarial. The figure does not isolate SHIELD's component effects. [Underlying confusion counts](comparison.md)

**Figure 2. Correction and regression rates by supplied-caption mention.** Panel A shows corrections among vanilla errors on present objects. Panel B shows regressions among vanilla successes on absent objects. Points show rates, and labels give the outcome count and denominator. Hollow points flag groups with fewer than 25 eligible questions. Positive questions are largely shared across splits. Exact lexical matches can miss paraphrases and count incorrect or negated mentions. These associations do not establish a causal effect of caption content. [Exact caption counts and matching rule](secondary-analysis.md)

From the repository root, use the [analysis environment](../environment-pope.txt) and the saved predictions and metrics:

```bash
python compare_pope.py \
  --pair results/random/{vanilla,shield}/metrics.json \
  --pair results/popular/{vanilla,shield}/metrics.json \
  --pair results/adversarial/{vanilla,shield}/metrics.json
python analyze_pope.py upstream/SHIELD results
python results/figures/make_figures.py
```

To regenerate one split's paired outcomes, pass its raw predictions and metrics in the same method order:

```bash
python paired_errors.py upstream/SHIELD random \
  results/random/vanilla/{predictions.jsonl,metrics.json} \
  results/random/shield/{predictions.jsonl,metrics.json}
```
