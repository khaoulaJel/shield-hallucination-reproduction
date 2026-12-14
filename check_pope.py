"""Validate the released metadata and run the authors' POPE evaluator on an exact match."""

import argparse
import csv
import hashlib
import json
import re
import runpy
import sys
from collections import Counter
from pathlib import Path


def read_jsonl(path):
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines()]


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def aligned_predictions(labels, path):
    predictions = read_jsonl(path)
    if len(predictions) != len(labels):
        raise SystemExit(f"Expected {len(labels)} predictions, got {len(predictions)} in {path.name}")
    for label, pred in zip(labels, predictions):
        expected = (label["question_id"], label["image"], label["text"])
        actual = (pred["question_id"], pred["image"], pred["prompt"])
        if expected != actual or not isinstance(pred["text"], str):
            raise SystemExit(f"Mismatched prediction for question {label['question_id']} in {path.name}")
    return predictions


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("upstream", type=Path)
    parser.add_argument("split", choices=("random", "popular", "adversarial"))
    parser.add_argument("--images", type=Path)
    parser.add_argument("--predictions", type=Path)
    parser.add_argument("--method", choices=("vanilla", "shield"))
    parser.add_argument("--metrics", type=Path)
    parser.add_argument("--smoke", type=int, metavar="ROWS")
    args = parser.parse_args()
    if args.smoke is not None:
        if not 0 < args.smoke < 3000 or not args.predictions or args.method or args.metrics:
            parser.error("--smoke requires --predictions and a row limit below 3000")
    elif bool(args.predictions) != bool(args.method) or bool(args.predictions) != bool(args.metrics):
        parser.error("--predictions, --method and --metrics must be used together")

    experiments = args.upstream / "experiments"
    labels_path = experiments / "data" / "POPE" / "coco" / f"coco_pope_{args.split}.json"
    captions_path = experiments / "first_cap" / "llava15_coco_pope_first_caption.jsonl"
    labels = read_jsonl(labels_path)
    captions = read_jsonl(captions_path)
    ids = [row["question_id"] for row in labels]
    images = Counter(row["image"] for row in labels)
    counts = Counter(row["label"] for row in labels)
    caption_images = Counter(row["image"] for row in captions if row["text"].strip())
    if len(ids) != 3000 or len(set(ids)) != 3000 or counts != {"yes": 1500, "no": 1500}:
        raise SystemExit(f"Unexpected POPE label distribution or IDs: {counts}")
    if len(images) != 500 or set(images.values()) != {6}:
        raise SystemExit("Expected six questions per image across 500 images")
    if any(caption_images[image] != 1 for image in images):
        raise SystemExit("Each benchmark image needs exactly one non-empty caption")
    if args.images:
        from PIL import Image

        for image in images:
            with Image.open(args.images / image) as jpeg:
                jpeg.load()
    summary = {
        "split": args.split,
        "questions": len(labels),
        "labels": dict(counts),
        "images": len(images),
        "image_names_sha256": hashlib.sha256("\n".join(sorted(images)).encode()).hexdigest(),
        "caption_rows": len(captions),
        "images_decoded": bool(args.images),
        "labels_sha256": sha256(labels_path),
        "captions_sha256": sha256(captions_path),
    }
    print(json.dumps(summary, sort_keys=True))
    if not args.predictions:
        return

    if args.smoke is not None:
        labels = labels[:args.smoke]
    predictions = aligned_predictions(labels, args.predictions)

    if args.smoke is not None:
        if any(not pred["text"].strip() for pred in predictions):
            raise SystemExit("Empty smoke-test prediction")
        print(f"Validated {len(predictions)} smoke predictions against original question order")
        return

    evaluator = experiments / "eval" / "eval_pope.py"
    sys.argv = [str(evaluator), "--gt_files", str(labels_path), "--gen_files", str(args.predictions)]
    official = runpy.run_path(str(evaluator), run_name="__main__")
    with (Path(__file__).parent / "reference" / "table3.csv").open() as file:
        reference = next(
            row for row in csv.DictReader(file)
            if row["split"] == args.split and row["method"] == args.method
        )
    result = {
        **summary,
        "method": args.method,
        "predictions_sha256": sha256(args.predictions),
        "evaluator_sha256": sha256(evaluator),
        **{key: official[key] for key in (
            "precision", "recall", "f1", "accuracy", "yes_proportion",
            "true_pos", "true_neg", "false_pos", "false_neg",
        )},
        "outside_one_word_yes_no": sum(
            not re.fullmatch(r"(yes|no)[.!?]?", row["text"].strip().lower())
            for row in predictions
        ),
        "false_positive_rate": official["false_pos"] / counts["no"],
        "false_negative_rate": official["false_neg"] / counts["yes"],
    }
    for metric in ("accuracy", "f1"):
        published = float(reference[f"{metric}_pct"])
        difference = result[metric] * 100 - published
        result[f"published_{metric}_pct"] = published
        result[f"difference_{metric}_pp"] = round(difference, 4)
        result[f"absolute_difference_{metric}_pp"] = round(abs(difference), 4)
    with args.metrics.open("x", encoding="utf-8") as file:
        json.dump(result, file, indent=2, sort_keys=True)
        file.write("\n")


if __name__ == "__main__":
    main()
