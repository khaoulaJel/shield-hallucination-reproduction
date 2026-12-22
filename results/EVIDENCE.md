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

## Run records and verification

Each directory contains 3,000 raw answers, exact metrics, evaluator output, the launcher trace, package versions and provenance. All six primary Slurm jobs exited with code zero. They account for **2 h 16 min 59 s of summed elapsed job time on one H100 per job**, excluding queue time, setup, smoke jobs, the sensitivity run and caption generation. This sum measures compute job time. Some jobs overlapped. [Random Slurm records](random/slurm-status.txt) · [Popular Slurm records](popular/slurm-status.txt) · [Adversarial Slurm records](adversarial/slurm-status.txt)

| Split | Vanilla evidence | SHIELD evidence |
|---|---|---|
| Random | [Job 6557957](random/vanilla/) | [Job 6557958](random/shield/) |
| Popular | [Job 6563228](popular/vanilla/) | [Job 6563229](popular/shield/) |
| Adversarial | [Job 6563230](adversarial/vanilla/) | [Job 6563231](adversarial/shield/) |
| Random sensitivity | [Reused primary vanilla](random/vanilla/) | [Job 6581533 at 0.02](sensitivity/random-lr-0.02/) |

### Re-score the archived answers on CPU

From the repository root, use Bash, Git and Python 3.10. This check needs only the pinned source and `tqdm`. It uses the original labels and evaluator without model weights, JPEGs or a GPU. If `upstream/SHIELD` already exists, verify that it points to the pinned commit and skip cloning.

```bash
git -c core.autocrlf=false clone https://github.com/hukcc/SHIELD.git upstream/SHIELD
git -C upstream/SHIELD checkout --detach 0a60786da6a6e52c15babc9501984df7eb05a166
python -m pip install tqdm==4.67.1
```

The validator checks all row alignments and runs the authors' evaluator. The diff checks the exact metrics and hashes against the archive, ignoring platform-specific carriage returns. The script prints its success message only after all seven records agree.

```bash
(
  set -e
  scratch=$(mktemp -d)
  verify() {
    python check_pope.py upstream/SHIELD "$1" --method "$2" \
      --predictions "$3/predictions.jsonl" --metrics "$scratch/$4.json"
    diff -u --strip-trailing-cr "$3/metrics.json" "$scratch/$4.json"
  }
  for split in random popular adversarial; do
    for method in vanilla shield; do
      verify "$split" "$method" "results/$split/$method" "$split-$method"
    done
  done
  verify random shield results/sensitivity/random-lr-0.02 random-lr-0.02
  echo "All seven archived runs verified. Recomputed metrics are in $scratch"
)
```

### Regenerate tables and figures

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
