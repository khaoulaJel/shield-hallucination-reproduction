"""Analyze caption mentions and paired image-level uncertainty on saved POPE outputs."""

import argparse
import re
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

from check_pope import aligned_predictions, read_jsonl, sha256
from compare_pope import SPLITS, load_pair


QUESTION = re.compile(r"Is there (?:an? )?(.+?) in the (?:image|imange)\?", re.IGNORECASE)
WORDS = re.compile(r"[^\W_]+", re.UNICODE)
BOOTSTRAP_SEED = 20261215
RESAMPLES = 10000
CONFUSION_FIELDS = ("true_pos", "false_pos", "true_neg", "false_neg")


def normalize(text):
    return " " + " ".join(WORDS.findall(text.casefold())) + " "


def load_split(upstream, results, split):
    root = results / split
    vanilla, shield = load_pair(root / "vanilla/metrics.json", root / "shield/metrics.json")
    if vanilla["split"] != split:
        raise SystemExit(f"Metrics in {root} identify a different split")
    experiments = upstream / "experiments"
    labels_path = experiments / "data/POPE/coco" / f"coco_pope_{split}.json"
    captions_path = experiments / "first_cap/llava15_coco_pope_first_caption.jsonl"
    if sha256(labels_path) != vanilla["labels_sha256"] or sha256(captions_path) != vanilla["captions_sha256"]:
        raise SystemExit(f"Label or caption provenance mismatch for {split}")
    labels = read_jsonl(labels_path)
    base_path, shield_path = (root / method / "predictions.jsonl" for method in ("vanilla", "shield"))
    if sha256(base_path) != vanilla["predictions_sha256"] or sha256(shield_path) != shield["predictions_sha256"]:
        raise SystemExit(f"Prediction provenance mismatch for {split}")
    base = aligned_predictions(labels, base_path)
    altered = aligned_predictions(labels, shield_path)
    captions = {row["image"]: row["text"] for row in read_jsonl(captions_path)}
    raw = defaultdict(Counter)
    prepared = defaultdict(Counter)
    trimmed = Counter()
    image_counts = defaultdict(lambda: np.zeros((2, 4), dtype=np.int64))
    for label, first, second in zip(labels, base, altered):
        truth, image = label["label"], label["image"]
        match = QUESTION.fullmatch(label["text"])
        if match is None or truth not in ("yes", "no"):
            raise SystemExit(f"Unrecognized POPE row for {split}, question {label['question_id']}")
        phrase = normalize(match[1])
        caption = captions[image]
        # Match the release's caption preprocessing before it embeds text.
        processed = ".".join(caption.replace("\n\n", "").split(".")[:-1]) + "."
        raw_match = phrase in normalize(caption)
        prepared_match = phrase in normalize(processed)
        trimmed[(truth, raw_match != prepared_match)] += 1
        outcome = tuple(truth in row["text"].lower().strip() for row in (first, second))
        raw[truth, raw_match][outcome] += 1
        prepared[truth, prepared_match][outcome] += 1
        for method, correct in enumerate(outcome):
            field = (0 if correct else 3) if truth == "yes" else (2 if correct else 1)
            image_counts[image][method, field] += 1

    images = sorted(image_counts)
    matrix = np.stack([image_counts[image] for image in images])
    if len(images) != 500 or not np.all(matrix.sum(axis=2) == 6):
        raise SystemExit(f"Image bootstrap expected 500 groups of six matched questions for {split}")
    expected = [[run[field] for field in CONFUSION_FIELDS] for run in (vanilla, shield)]
    if matrix.sum(axis=0).tolist() != expected:
        raise SystemExit(f"Paired parsing disagrees with the official confusion matrices for {split}")
    return images, matrix, raw, prepared, trimmed


def accuracy_f1_gains(counts):
    tp, fp, tn, fn = np.moveaxis(counts, -1, 0)
    accuracy = (tp + tn) / (tp + fp + tn + fn)
    f1 = 2 * tp / (2 * tp + fp + fn)
    return (accuracy[..., 1] - accuracy[..., 0]) * 100, (f1[..., 1] - f1[..., 0]) * 100


def paired_image_bootstrap(splits):
    images = next(iter(splits.values()))[0]
    if any(data[0] != images for data in splits.values()):
        raise SystemExit("Across-split bootstrap requires the same original image IDs")

    matrices = np.stack([data[1] for data in splits.values()], axis=1)
    weights = np.random.default_rng(BOOTSTRAP_SEED).multinomial(
        len(images), np.full(len(images), 1 / len(images)), size=RESAMPLES
    )
    sample_counts = (weights @ matrices.reshape(len(images), -1)).reshape(
        RESAMPLES, len(splits), 2, len(CONFUSION_FIELDS)
    )
    return accuracy_f1_gains(matrices.sum(axis=0)), accuracy_f1_gains(sample_counts)


def rate(numerator, denominator):
    return f"{numerator}/{denominator} ({numerator / denominator:.2%})" if denominator else "—"


def print_caption_table(title, splits, match_mode):
    print(f"## {title}\n")
    print("| Split | Label | Mention | Both correct | Corrected | Regressed | Both wrong |"
          " Correction rate among vanilla errors | Regression rate among vanilla successes |")
    print("|---|---|---|---:|---:|---:|---:|---:|---:|")
    for split, groups in splits.items():
        for truth in ("yes", "no"):
            for mention in (True, False):
                group = groups[match_mode][truth, mention]
                both = group[True, True]
                correction = group[False, True]
                regression = group[True, False]
                neither = group[False, False]
                print(f"| {split.title()} | {truth} | {'yes' if mention else 'no'} |"
                      f" {both} | {correction} | {regression} | {neither} |"
                      f" {rate(correction, correction + neither)} | {rate(regression, regression + both)} |")
    print()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("upstream", type=Path)
    parser.add_argument("results", type=Path)
    parser.add_argument("--split", action="append", choices=SPLITS)
    args = parser.parse_args()
    requested = set(args.split or SPLITS)
    splits = {split: load_split(args.upstream, args.results, split)
              for split in SPLITS if split in requested}
    gains, sampled = paired_image_bootstrap(splits)
    print("# POPE caption association and paired image bootstrap\n")
    print("## Accuracy and F1 gains with 95% image bootstrap intervals\n")
    print("| Split | Accuracy gain (pp) | 95% interval (pp) | F1 gain (pp) | 95% interval (pp) |")
    print("|---|---:|---:|---:|---:|")
    for index, title in enumerate(splits):
        intervals = [np.quantile(values[:, index], [0.025, 0.975]) for values in sampled]
        print(f"| {title.title()} | {gains[0][index]:+.2f} | [{intervals[0][0]:+.2f}, {intervals[0][1]:+.2f}] |"
              f" {gains[1][index]:+.2f} | [{intervals[1][0]:+.2f}, {intervals[1][1]:+.2f}] |")
    if set(splits) == set(SPLITS):
        intervals = [np.quantile(values.mean(axis=1), [0.025, 0.975]) for values in sampled]
        print(f"| Macro-average | {gains[0].mean():+.2f} | [{intervals[0][0]:+.2f}, {intervals[0][1]:+.2f}] |"
              f" {gains[1].mean():+.2f} | [{intervals[1][0]:+.2f}, {intervals[1][1]:+.2f}] |")
    print()
    print(f"Percentile intervals use {RESAMPLES:,} draws of 500 images with replacement (seed {BOOTSTRAP_SEED}). "
          "Each selected image contributes its six questions and both methods. The same image draw is shared across "
          "splits for each macro-average replicate. These intervals describe variation across images for the saved "
          "predictions. They do not measure variation across decoding seeds or give simultaneous coverage.\n")

    print_caption_table("Mentions in supplied captions", splits, 2)
    print_caption_table("Mentions after released caption preprocessing", splits, 3)
    changes = [f"{split.title()} {sum(data[4][truth, True] for truth in ('yes', 'no'))}"
               for split, data in splits.items()]
    print(f"Pairs whose mention classification changes after caption preprocessing: {', '.join(changes)}.\n")
    print("A mention is an exact contiguous sequence of case-folded alphanumeric tokens from the queried phrase. "
          "Punctuation and hyphens are separators. The analysis accepts the released 'imange' question typo. "
          "Lexical matching misses synonyms, irregular inflections, coreference and paraphrases, and can count "
          "negated mentions, homonyms or caption hallucinations. These rates describe association within ground-truth "
          "labels, with denominators based on vanilla correctness. Caption mention is not randomized and may "
          "reflect object visibility, category, scene or difficulty. These counts do not establish a causal effect. "
          "Small cells make some rates unstable.")


if __name__ == "__main__":
    main()
