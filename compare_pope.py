"""Report complete vanilla–SHIELD POPE pairs using the official metrics JSONs."""

import argparse
import csv
import json
from pathlib import Path
from statistics import mean


SPLITS = ("random", "popular", "adversarial")
OUTCOMES = ("accuracy", "f1")


def load_pair(vanilla_path, shield_path):
    vanilla, shield = (
        json.loads(path.read_text(encoding="utf-8")) for path in (vanilla_path, shield_path)
    )
    if (vanilla["method"], shield["method"]) != ("vanilla", "shield"):
        raise SystemExit("Pass vanilla metrics first and SHIELD metrics second")
    for run in (vanilla, shield):
        if run["questions"] != 3000 or run["split"] not in SPLITS:
            raise SystemExit("Comparison requires a complete original POPE COCO split")
        if run["true_pos"] + run["false_neg"] != 1500 or run["true_neg"] + run["false_pos"] != 1500:
            raise SystemExit("Confusion counts do not match the balanced POPE labels")
    for key in ("split", "labels_sha256", "captions_sha256", "evaluator_sha256"):
        if vanilla[key] != shield[key]:
            raise SystemExit(f"Comparison inputs disagree on {key}")
    return vanilla, shield


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--pair", action="append", nargs=2, type=Path, required=True,
                        metavar=("VANILLA_JSON", "SHIELD_JSON"))
    args = parser.parse_args()
    pairs = {}
    for paths in args.pair:
        vanilla, shield = load_pair(*paths)
        split = vanilla["split"]
        if split in pairs:
            raise SystemExit(f"Provide one preselected run pair per split, got two for {split}")
        pairs[split] = (vanilla, shield)

    with (Path(__file__).parent / "reference" / "table3.csv").open(encoding="utf-8") as file:
        reference = {
            (row["split"], row["method"], metric): float(row[f"{metric}_pct"])
            for row in csv.DictReader(file) for metric in OUTCOMES
        }

    print("# POPE COCO reproduction comparison")
    print()
    print("| Split | Metric | Vanilla published | Vanilla reproduced | Vanilla signed (absolute) pp |"
          " SHIELD published | SHIELD reproduced | SHIELD signed (absolute) pp |"
          " Published gain (pp) | Reproduced gain (pp) | Gain difference (pp) |")
    print("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
    for split in (*SPLITS, "average"):
        if split != "average" and split not in pairs:
            continue
        if split == "average" and set(pairs) != set(SPLITS):
            continue
        runs = list(pairs.values()) if split == "average" else [pairs[split]]
        for metric in OUTCOMES:
            base_ref = reference[split, "vanilla", metric]
            shield_ref = reference[split, "shield", metric]
            base = mean(vanilla[metric] for vanilla, _ in runs) * 100
            shield = mean(shield[metric] for _, shield in runs) * 100
            base_difference = base - base_ref
            shield_difference = shield - shield_ref
            published_gain = shield_ref - base_ref
            reproduced_gain = shield - base
            print(f"| {split.title()} | {metric} | {base_ref:.1f}% | {base:.2f}% |"
                  f" {base_difference:+.2f} ({abs(base_difference):.2f}) | {shield_ref:.1f}% | {shield:.2f}% |"
                  f" {shield_difference:+.2f} ({abs(shield_difference):.2f}) | {published_gain:+.2f} |"
                  f" {reproduced_gain:+.2f} | {reproduced_gain - published_gain:+.2f} |")
    print()
    print("| Split | Method | Questions | Precision | Recall | Yes-rate | TP | FP | TN | FN | FPR | FNR |"
          " Outside one-word yes/no |")
    print("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|")
    for split in SPLITS:
        for run in pairs.get(split, ()):
            print(f"| {split.title()} | {run['method']} | {run['questions']} |"
                  f" {run['precision']:.2%} | {run['recall']:.2%} | {run['yes_proportion']:.2%} |"
                  f" {run['true_pos']} | {run['false_pos']} | {run['true_neg']} |"
                  f" {run['false_neg']} | {run['false_pos'] / 1500:.2%} |"
                  f" {run['false_neg'] / 1500:.2%} | {run['outside_one_word_yes_no']} |")
    print()
    for split in SPLITS:
        if split in pairs:
            vanilla, shield = pairs[split]
            fp = shield["false_pos"] - vanilla["false_pos"]
            fn = shield["false_neg"] - vanilla["false_neg"]
            yes = 100 * (shield["yes_proportion"] - vanilla["yes_proportion"])
            print(f"- {split.title()} changes with SHIELD were {fp:+d} false positives,"
                  f" {fn:+d} false negatives and {yes:+.2f} pp in the evaluator's yes-rate.")
    print()
    print("Published values come from Huang et al., Table 3. A reproduced average uses the"
          " three unrounded split scores. Confusion counts use the official evaluator.")


if __name__ == "__main__":
    main()
