"""Plot Table 3 and reproduced gains on POPE COCO in vector formats."""

import csv
import sys
from pathlib import Path

import matplotlib as mpl
import numpy as np

mpl.use("Agg")
import matplotlib.pyplot as plt

DEST = Path(__file__).resolve().parent
ROOT = DEST.parents[1]
sys.path.insert(0, str(ROOT))
from analyze_pope import SPLITS, load_split, paired_image_bootstrap


def main():
    with (ROOT / "reference/table3.csv").open(encoding="utf-8", newline="") as source:
        reference = {(row["split"], row["method"]): row for row in csv.DictReader(source)}

    splits = {name: load_split(ROOT / "upstream/SHIELD", ROOT / "results", name) for name in SPLITS}
    gains, draws = paired_image_bootstrap(splits)
    labels = [name.title() for name in splits] + ["Macro-average"]
    positions = np.arange(len(labels), dtype=float)
    positions[-1] += 0.2
    ink, accent = "#1b2832", "#006d77"
    mpl.rcParams.update({
        "font.family": "DejaVu Sans", "font.size": 9, "text.color": ink,
        "axes.labelcolor": ink, "xtick.color": ink, "ytick.color": ink, "pdf.fonttype": 42,
        "svg.fonttype": "none", "svg.hashsalt": "pope-coco-gain-comparison",
    })
    fig, axes = plt.subplots(1, 2, sharex=True, sharey=True, figsize=(7.2, 3.1))
    fig.subplots_adjust(left=0.18, right=0.985, top=0.80, bottom=0.22, wspace=0.16)

    for ax, title, key, point, draw in zip(
        axes, ("Accuracy", "Positive-class F1"), ("accuracy_pct", "f1_pct"),
        gains, draws, strict=True,
    ):
        estimate = np.r_[point, point.mean()]
        samples = np.column_stack((draw, draw.mean(axis=1)))
        low, high = np.quantile(samples, (0.025, 0.975), axis=0)
        published = [float(reference[name, "shield"][key]) - float(reference[name, "vanilla"][key])
                     for name in (*splits, "average")]

        ax.set_title(title, loc="left", fontsize=11, fontweight="semibold", pad=9)
        ax.axhspan(positions[-1] - 0.45, positions[-1] + 0.42, color="#f1f4f5", zorder=0)
        ax.axvline(0, color="#52616d", linewidth=0.9)
        ax.grid(axis="x", color="#dfe5e8", linewidth=0.65)
        ax.set_axisbelow(True)
        observed = ax.errorbar(
            estimate, positions + 0.13, xerr=(estimate - low, high - estimate), fmt="o",
            color=accent, markersize=5, linewidth=1.4, capsize=2.5, zorder=3,
            label="Reproduced gain and 95% interval",
        )
        benchmark, = ax.plot(
            published, positions - 0.13, linestyle="none", marker="D",
            markerfacecolor="white", markeredgecolor=ink, markersize=4.6, zorder=3,
            label="Published gain (Table 3)",
        )
        ax.set(xlim=(-0.15, 10.25), xticks=np.arange(0, 11, 2), ylim=(3.7, -0.5))
        ax.set_yticks(positions, labels)
        ax.tick_params(axis="both", length=0, pad=5)
        for spine in ax.spines.values():
            spine.set_visible(False)

    axes[0].get_yticklabels()[-1].set_fontweight("semibold")
    fig.supxlabel("Gain over vanilla LLaVA-1.5 7B (percentage points)", x=0.583, y=0.075, fontsize=9)
    fig.legend(
        [observed, benchmark], [observed.get_label(), benchmark.get_label()],
        loc="upper center", bbox_to_anchor=(0.58, 0.99), ncols=2, frameon=False,
    )
    title = "Published and reproduced SHIELD gains on POPE COCO"
    svg = DEST / "metric-gain-comparison.svg"
    fig.savefig(svg, metadata={"Title": title, "Date": None})
    svg.write_text("\n".join(line.rstrip() for line in svg.read_text(encoding="utf-8").splitlines())
                   + "\n", encoding="utf-8")
    fig.savefig(
        DEST / "metric-gain-comparison.pdf",
        metadata={"Title": title, "CreationDate": None, "ModDate": None},
    )


if __name__ == "__main__":
    main()
