"""Compare aligned vanilla and SHIELD prediction rows after official evaluation."""

import argparse
import json
from collections import Counter, defaultdict
from pathlib import Path

from check_pope import aligned_predictions, read_jsonl, sha256
from compare_pope import SPLITS, load_pair


OUTCOMES = {
    (True, True): "Both correct",
    (False, True): "Correction",
    (True, False): "Regression",
    (False, False): "Both incorrect",
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("upstream", type=Path)
    parser.add_argument("split", choices=SPLITS)
    parser.add_argument("vanilla_predictions", type=Path)
    parser.add_argument("vanilla_metrics", type=Path)
    parser.add_argument("shield_predictions", type=Path)
    parser.add_argument("shield_metrics", type=Path)
    args = parser.parse_args()

    vanilla, shield = load_pair(args.vanilla_metrics, args.shield_metrics)
    if vanilla["split"] != args.split:
        raise SystemExit("The official metrics are for a different split")
    experiments = args.upstream / "experiments"
    labels_file = experiments / "data" / "POPE" / "coco" / f"coco_pope_{args.split}.json"
    if sha256(labels_file) != vanilla["labels_sha256"]:
        raise SystemExit("The original label file differs from the one evaluated")
    labels = read_jsonl(labels_file)
    if len(labels) != 3000 or Counter(row["label"] for row in labels) != {"yes": 1500, "no": 1500}:
        raise SystemExit("Expected the complete balanced split")
    for path, metrics in ((args.vanilla_predictions, vanilla), (args.shield_predictions, shield)):
        if sha256(path) != metrics["predictions_sha256"]:
            raise SystemExit(f"{path.name} differs from the file recorded in the official metrics")
    base_rows = aligned_predictions(labels, args.vanilla_predictions)
    shield_rows = aligned_predictions(labels, args.shield_predictions)

    groups = defaultdict(list)
    for label, base, altered in zip(labels, base_rows, shield_rows):
        truth = label["label"]
        # The official evaluator selects a substring test using the ground truth.
        outcome = (truth in base["text"].lower().strip(), truth in altered["text"].lower().strip())
        groups[truth, outcome].append((label, base["text"], altered["text"]))

    for idx, metrics in enumerate((vanilla, shield)):
        for truth, count in (("yes", "true_pos"), ("no", "true_neg")):
            paired_count = sum(len(groups[truth, outcome]) for outcome in OUTCOMES if outcome[idx])
            if paired_count != metrics[count]:
                raise SystemExit(f"Paired parsing disagrees with official {count} for {metrics['method']}")

    print(f"# Paired POPE COCO errors — {args.split.title()}")
    print()
    print("| Outcome | Yes labels (n = 1,500) | No labels (n = 1,500) | All (n = 3,000) |")
    print("|---|---:|---:|---:|")
    for outcome, name in OUTCOMES.items():
        yes, no = (len(groups[truth, outcome]) for truth in ("yes", "no"))
        print(f"| {name} | {yes} ({yes / 1500:.2%}) | {no} ({no / 1500:.2%}) |"
              f" {yes + no} ({(yes + no) / 3000:.2%}) |")

    print()
    print("Examples use the middle row in the original question order for each nonempty"
          " outcome and label. For even counts, the later middle row is used.")
    print()
    for outcome, name in OUTCOMES.items():
        for truth in ("yes", "no"):
            rows = groups[truth, outcome]
            if rows:
                label, base, altered = rows[len(rows) // 2]
                print(f"- {name}, label {truth}, question {label['question_id']} ({label['image']})."
                      f" Question {json.dumps(label['text'])}."
                      f" Vanilla {json.dumps(base)}. SHIELD {json.dumps(altered)}.")


if __name__ == "__main__":
    main()
