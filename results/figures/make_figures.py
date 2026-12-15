"""Render slide-ready SVGs from the verified POPE artifacts. Run from the repo root."""

import json
import sys
from html import escape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from analyze_pope import SPLITS, load_split


DEST = Path(__file__).resolve().parent
DARK = "#142538"
TEAL = "#007978"
ORANGE = "#b45324"
GRID = "#dce4eb"
MUTED = "#455a6e"
PANEL = "#f4f7fa"
WIDTH = 1220


def label(x, y, value, size=14, color=DARK, anchor="start", weight="normal"):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{color}" '
            f'text-anchor="{anchor}" font-weight="{weight}">{escape(str(value))}</text>')


def line(x1, y1, x2, y2, color=GRID):
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{color}"/>'


def rect(x, y, width, height, color):
    return f'<rect x="{x}" y="{y}" width="{width}" height="{height}" fill="{color}"/>'


def dot(x, y, r, color, hollow=False):
    fill = "#ffffff" if hollow else color
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{color}" stroke-width="2"/>'


def write(name, title, description, height, elements):
    svg = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{height}" viewBox="0 0 {WIDTH} {height}" role="img">',
           f"<title>{escape(title)}</title>", f"<desc>{escape(description)}</desc>",
           rect(0, 0, WIDTH, height, "#ffffff"), '<g font-family="Arial, sans-serif" transform="translate(0,-104)">',
           *elements, "</g>", "</svg>"]
    (DEST / name).write_text("\n".join(svg) + "\n", encoding="utf-8")


def error_figure():
    center = 455
    scale = 1.36
    contribution_zero = 830
    pp_scale = 44
    elements = [rect(34, 122, 565, 385, PANEL), rect(621, 122, 565, 385, PANEL),
                label(52, 158, "A", 21, TEAL, weight="bold"),
                label(640, 158, "B", 21, TEAL, weight="bold"),
                rect(55, 180, 12, 12, ORANGE), label(73, 191, "False positives"),
                rect(209, 180, 12, 12, TEAL), label(227, 191, "False negatives"),
                rect(644, 180, 12, 12, TEAL), label(662, 191, "True positives"),
                rect(777, 180, 12, 12, ORANGE), label(795, 191, "True negatives"),
                dot(908, 186, 5, DARK), label(922, 191, "Net gain")]
    for tick in (-200, -150, -100, -50, 0, 50):
        x = center + scale * tick
        elements.extend([line(x, 216, x, 444, MUTED if tick == 0 else GRID),
                         label(x, 464, tick, 12, MUTED, "middle")])
    for tick in (-2, 0, 2, 4, 6):
        x = contribution_zero + pp_scale * tick
        elements.extend([line(x, 216, x, 444, MUTED if tick == 0 else GRID),
                         label(x, 464, f"{tick:+d}" if tick else "0", 12, MUTED, "middle")])
    for i, split in enumerate(SPLITS):
        y = 228 + 69 * i
        vanilla, shield = (json.loads(Path("results", split, method, "metrics.json").read_text())
                           for method in ("vanilla", "shield"))
        elements.extend([label(52, y + 24, split.title(), weight="bold"),
                         label(640, y + 24, split.title(), weight="bold")])
        for j, (key, color) in enumerate((("false_pos", ORANGE), ("false_neg", TEAL))):
            change = shield[key] - vanilla[key]
            x = center + scale * change
            bar_y = y + 21 * j
            elements.extend([rect(min(center, x), bar_y, abs(x - center), 16, color),
                             label(x + (6 if change > 0 else -6), bar_y + 12, f"{change:+d}",
                                   12, color, "start" if change > 0 else "end", "bold")])
        contributions = [(shield[key] - vanilla[key]) / 30 for key in ("true_pos", "true_neg")]
        for j, (change, color) in enumerate(zip(contributions, (TEAL, ORANGE))):
            x = contribution_zero + pp_scale * change
            elements.append(rect(min(contribution_zero, x), y + 3 + 15 * j, abs(x - contribution_zero), 11, color))
        net = sum(contributions)
        x = contribution_zero + pp_scale * net
        elements.extend([dot(x, y + 38, 5, DARK), label(x + 10, y + 43, f"{net:+.2f}", 12, weight="bold")])
    elements.extend([label(322, 489, "Change in questions", 13, MUTED, "middle"),
                     label(911, 489, "Contribution to accuracy, percentage points", 13, MUTED, "middle")])
    write("error-changes.svg", "SHIELD reduced missed objects across all splits",
          "Panel A shows changes in false positives and false negatives. Panel B shows the true positive and true negative contributions to accuracy.",
          421, elements)


def caption_figure():
    groups = {split: load_split(Path("upstream/SHIELD"), Path("results"), split)[2] for split in SPLITS}
    elements = [rect(34, 122, 565, 386, PANEL), rect(621, 122, 565, 386, PANEL)]
    panels = [("Correction rate among vanilla errors", "yes", (False, True), (False, False)),
              ("Regression rate among vanilla successes", "no", (True, False), (True, True))]
    for panel, (axis_label, truth, event, other) in enumerate(panels):
        left = 139 + 587 * panel
        width = 315
        elements.extend([label(left - 87, 158, "AB"[panel], 21, TEAL, weight="bold"),
                         label(left + width / 2, 488, axis_label, 13, MUTED, "middle"),
                         label(left + width + 21, 207, "Rate   n/N", 12, MUTED)])
        for tick in (0, 25, 50, 75, 100):
            x = left + width * tick / 100
            elements.extend([line(x, 218, x, 442), label(x, 463, f"{tick}%", 12, MUTED, "middle")])
        for i, split in enumerate(SPLITS):
            y = 234 + 68 * i
            elements.append(label(left - 87, y + 20, split.title(), weight="bold"))
            dots = []
            for j, (mention, color) in enumerate(((True, TEAL), (False, ORANGE))):
                counts = groups[split][truth, mention]
                n = counts[event]
                d = n + counts[other]
                x = left + (width * n / d if d else 0)
                dot_y = y + j * 23
                if d:
                    dots.append((x, dot_y, color, d < 25))
                elements.append(label(left + width + 21, dot_y + 5,
                                      f"{n/d:.1%}   {n}/{d}" if d else "—", 12, color))
            if len(dots) == 2:
                elements.append(line(*dots[0][:2], *dots[1][:2], "#9dabb9"))
            elements.extend(dot(x, y, 5.5, color, small) for x, y, color, small in dots)
    elements.extend([dot(56, 536, 5.5, TEAL), label(69, 541, "Mentioned", 13),
                     dot(179, 536, 5.5, ORANGE), label(192, 541, "Unmentioned", 13),
                     dot(324, 536, 5.5, DARK, True), label(337, 541, "Fewer than 25 eligible questions", 13)])
    write("caption-association.svg", "Corrections and regressions by caption mention",
          "Present-object recovery is more frequent for caption mentions. Negative regressions are more frequent for mentions in small groups.",
          453, elements)


if __name__ == "__main__":
    error_figure()
    caption_figure()
