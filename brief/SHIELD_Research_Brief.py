"""Editable A4 research brief. Run with Python 3 and ReportLab on Windows.

    python SHIELD_Research_Brief.py

The PDF is written beside this file. Set BRIEF_FONT_DIR to use another copy
of the Georgia and Segoe UI TrueType fonts. No external artwork is required.

Editorial sources: supplied review and arXiv:2510.16596v2; the assignment
text preserved in the project discussion; final report and archived metrics
in the local shield-reproduction checkout. Reproduced F1 gains are calculated
from unrounded values. The separate sensitivity analysis is outside the primary comparison.
"""

import os
from pathlib import Path

from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph


GROUP = "Khaoula Jellal · Ikram Benfellah"
FONT_DIR = Path(os.environ.get("BRIEF_FONT_DIR", "C:/Windows/Fonts"))
for name, filename in {
    "Sans": "segoeui.ttf",
    "SansBold": "segoeuib.ttf",
    "SansItalic": "segoeuii.ttf",
    "Serif": "georgia.ttf",
}.items():
    pdfmetrics.registerFont(TTFont(name, str(FONT_DIR / filename)))
pdfmetrics.registerFontFamily("Sans", normal="Sans", bold="SansBold", italic="SansItalic")

WIDTH, HEIGHT = A4
LEFT, RIGHT = 41, WIDTH - 41
SPAN = RIGHT - LEFT
INK = HexColor("#172b2c")
SECONDARY = HexColor("#425956")
TEAL = HexColor("#00675e")
LINE = HexColor("#bdceca")
PALE = HexColor("#eaf4f0")
RUST = HexColor("#8b3b2a")
DOI = "https://doi.org/10.1007/s10462-026-11759-4"
ARXIV = "https://arxiv.org/abs/2510.16596v2"
REPORT = "https://github.com/khaoulaJel/shield-hallucination-reproduction/blob/5eec95d6d228a810b7b53b291ac037bd4de208b5/results/FINAL_REPORT.md"


def label(canvas, copy, x, y, size=8.1, color=TEAL):
    canvas.saveState()
    mark = canvas.beginText(x, HEIGHT - y)
    mark.setFont("SansBold", size)
    mark.setFillColor(color)
    mark.setCharSpace(0.66)
    mark.textLine(copy)
    canvas.drawText(mark)
    canvas.restoreState()


def text(canvas, copy, x, y, size=10, font="Sans", color=INK, align="left"):
    canvas.setFillColor(color)
    canvas.setFont(font, size)
    alignment = {"left": canvas.drawString, "right": canvas.drawRightString,
                 "center": canvas.drawCentredString}
    alignment[align](x, HEIGHT - y, copy)


def paragraph(canvas, copy, x, top, width, size=10, leading=13.5, color=INK, font="Sans"):
    style = ParagraphStyle("brief", fontName=font, fontSize=size, leading=leading,
                           textColor=color, alignment=TA_LEFT, splitLongWords=False)
    block = Paragraph(copy, style)
    _, height = block.wrap(width, HEIGHT)
    block.drawOn(canvas, x, HEIGHT - top - height)
    return top + height


def rule(canvas, x1, x2, y, color=LINE, weight=0.6):
    canvas.setStrokeColor(color)
    canvas.setLineWidth(weight)
    canvas.line(x1, HEIGHT - y, x2, HEIGHT - y)


def stem(canvas, x, top, bottom, color=TEAL):
    canvas.setStrokeColor(color)
    canvas.setLineWidth(0.8)
    canvas.line(x, HEIGHT - top, x, HEIGHT - bottom)


def rect(canvas, x, y, width, height, color):
    canvas.setFillColor(color)
    canvas.rect(x, HEIGHT - y - height, width, height, stroke=0, fill=1)


def source_link(url, caption):
    return f'<link href="{url}" color="#00675e"><u>{caption}</u></link>'


def opening(canvas):
    rule(canvas, LEFT, RIGHT, 34, TEAL, 2.1)
    text(canvas, GROUP, LEFT, 53, 13.5, "SansBold", SECONDARY)
    text(canvas, "When vision misleads", LEFT - 2, 91, 38, "Serif", INK)
    text(canvas, "Testing SHIELD on object hallucination in vision-language models", LEFT, 111,
         13.4, "SansBold", TEAL)
    return paragraph(canvas,
        "Vision-language models can assert absent objects, driven by biased visual representations and language priors. "
        "<b>How can these unsupported claims be detected and mitigated?</b> [1]",
        LEFT, 120, SPAN, 10.8, 14)


def field_map(canvas, top):
    label(canvas, "MEASUREMENT [1, §4]", LEFT, top)
    label(canvas, "METHODS [1, §§5–6]", LEFT + 136, top)
    columns = [
        (LEFT, 120, "Evaluation", "Measure errors in captions (CHAIR) or object presence judgments (POPE)."),
        (LEFT + 136, 163, "Detection", "Flag unreliable outputs via uncertainty, consistency, knowledge checks, training-free signals or model-based detectors."),
        (LEFT + 316, SPAN - 316, "Mitigation", "Prevent or correct errors via data, <b>architecture</b>, training and alignment (including reinforcement learning), <b>inference</b>, reasoning or verification."),
    ]
    for x, width, title, body in columns:
        text(canvas, title, x, top + 18, 13.3, "Serif")
        paragraph(canvas, body, x, top + 22, width, 9.35, 11.6)
    rule(canvas, LEFT, RIGHT, top + 72, TEAL)


def arrow(canvas, start, end, y, color=TEAL):
    rule(canvas, start, end, y, color, 1)
    canvas.setStrokeColor(color)
    for delta in (-2.5, 2.5):
        canvas.line(end - 4, HEIGHT - y + delta, end, HEIGHT - y)


def landscape(canvas, x, y, disturbed=False):
    """Conceptual input drawn entirely with PDF primitives."""
    rect(canvas, x, y, 47, 32, HexColor("#dcece9"))
    canvas.setFillColor(HexColor("#ce803b"))
    canvas.circle(x + 35, HEIGHT - y - 8, 4, stroke=0, fill=1)
    for offset, peak, color in [(0, 9, "#78a89e"), (14, 16, "#347769")]:
        path = canvas.beginPath()
        path.moveTo(x + offset, HEIGHT - y - 29)
        path.lineTo(x + offset + 15, HEIGHT - y - peak)
        path.lineTo(x + offset + 33, HEIGHT - y - 29)
        path.close()
        canvas.setFillColor(HexColor(color))
        canvas.drawPath(path, stroke=0, fill=1)
    rect(canvas, x, y + 28, 47, 4, TEAL)
    if disturbed:
        for i in range(44):
            rect(canvas, x + (i * 17) % 45, y + (i * 13) % 30, 1.6, 1.6,
                 RUST if i % 2 else PALE)


def method(canvas, top):
    text(canvas, "SHIELD inference-time procedure", LEFT, top + 19, 17, "Serif")
    text(canvas, "Conceptual schematic · Huang et al. [2, §3]", RIGHT, top + 18,
         8.8, color=SECONDARY, align="right")
    paragraph(canvas, "<b>Why this work:</b> it targets encoder bias, which the review calls an underappreciated root cause [1, §6.2.1], "
              "and corrects it at inference without training, linking the architecture and inference branches above.",
              LEFT, top + 25, SPAN, 9.8, 12.2)
    y = top + 56
    rect(canvas, LEFT, y, SPAN, 101, PALE)
    text(canvas, "Original image", 78, y + 10, 8.6, "SansBold", align="center")
    canvas.saveState()
    canvas.translate(62, HEIGHT - y - 13)
    canvas.scale(0.68, 0.68)
    landscape(canvas, 0, HEIGHT)
    canvas.restoreState()
    text(canvas, "↓", 78, y + 43, 9, color=TEAL, align="center")
    text(canvas, "Vanilla model", 78, y + 51, 9, "SansBold", align="center")
    text(canvas, "“Please describe", 78, y + 62, 8.5, align="center")
    text(canvas, "this image”", 78, y + 72, 8.5, align="center")
    text(canvas, "↓", 78, y + 82, 9, color=TEAL, align="center")
    text(canvas, "Initial caption", 78, y + 94, 9, "SansBold", TEAL, "center")
    # The original image feeds both branches. The caption guides each operation separately.
    rule(canvas, 94, 114, y + 21, TEAL, 1)
    stem(canvas, 114, y + 21, y + 71)
    for offset in (21, 71):
        arrow(canvas, 114, 134, y + offset)
    rule(canvas, 110, 123, y + 91, SECONDARY)
    stem(canvas, 123, y + 32, y + 91, SECONDARY)
    for offset in (32, 82):
        arrow(canvas, 123, 134, y + offset, SECONDARY)
    rule(canvas, 138, 340, y + 50)
    text(canvas, "Same POPE question", 390, y + 53, 8.5, "SansBold", TEAL, "center")
    for direction in (-1, 1):
        tip = y + 50 + direction * 13
        stem(canvas, 415, y + 50 + direction * 6, tip)
        for dx in (-2, 2):
            canvas.line(415, HEIGHT - tip, 415 + dx, HEIGHT - tip + direction * 3)
    for i, height in enumerate([8, 14, 24, 10, 18, 12]):
        rect(canvas, 139 + i * 5, y + 37 - height, 3.6, height, TEAL)
    text(canvas, "Reweight tokens", 176, y + 20, 9.4, "SansBold", TEAL)
    text(canvas, "by caption similarity", 176, y + 33, 8.7)
    arrow(canvas, 260, 274, y + 25)
    for i in range(36):
        rect(canvas, 280 + i % 6 * 4, y + 13 + i // 6 * 4, 3.7, 3.7,
             (TEAL, LINE, SECONDARY, HexColor("#ffffff"))[(i * 13 + i // 5) % 4])
    text(canvas, "Subtract mean", 311, y + 20, 9.4, "SansBold", TEAL)
    text(canvas, "noise features", 311, y + 33, 8.7)
    landscape(canvas, 139, y + 59, True)
    text(canvas, "Optimize pixel changes", 195, y + 70, 9.4, "SansBold", RUST)
    text(canvas, "Weaken agreement with the same caption", 195, y + 83, 8.7)
    for offset, name in [(25, "Corrected"), (76, "Perturbed")]:
        arrow(canvas, 377, 390, y + offset)
        text(canvas, name, 415, y + offset - 2, 8.9, "SansBold", align="center")
        text(canvas, "logits", 415, y + offset + 9, 8.8, align="center")
        rule(canvas, 439, 449, y + offset, TEAL, 1)
    stem(canvas, 449, y + 25, y + 76)
    arrow(canvas, 449, 462, y + 50)
    rect(canvas, 465, y + 16, 82, 69, TEAL)
    white = HexColor("#ffffff")
    for offset, line in [(34, "Contrastive"), (46, "decoding"), (60, "↓"), (74, "Next token")]:
        text(canvas, line, 506, y + offset, 9.5, "SansBold", white, "center")
    return paragraph(canvas, "Motivation: dominant tokens, object claims on noise and F1 loss under perturbation [2, Fig. 2].",
                     LEFT, y + 105, SPAN, 9.3, 11.6, SECONDARY)


def random_comparison(canvas, x, top, width):
    text(canvas, "POPE COCO Random", x, top + 36, 19, "Serif")
    text(canvas, "LLaVA-1.5 · positive-class F1", x, top + 52, 9.9, "SansBold")
    positions = (x + 146, x + 209, x + width - 7)
    for heading, position in zip(("Vanilla", "SHIELD", "Gain (pp)"), positions):
        text(canvas, heading, position, top + 68, 9.15, "SansBold", align="right")
    rect(canvas, x, top + 73, width, 25, PALE)
    for row, caption, scores in (
        (91, "Published [2, Table 3]", ("81.3%", "91.1%", "+9.80")),
        (116, "Reproduced [3]", ("81.99%", "89.84%", "+7.86")),
    ):
        color = TEAL if row == 91 else INK
        text(canvas, caption, x + 5, top + row, 9, "SansBold", color)
        for position, score in zip(positions, scores):
            text(canvas, score, position, top + row, 14, "Serif", color, "right")
    rule(canvas, x, x + width, top + 123)
    paragraph(canvas,
        "<b>Accuracy</b> · Pub. 83.2% → 91.3% · Repr. 83.80% → 90.30%",
        x, top + 125, width, 9.4, 12.3, SECONDARY)
    return paragraph(canvas, "Gains use unrounded evaluator scores (0.01 pp rounding gap for F1).",
                     x, top + 137, width, 8.1, 9.4, SECONDARY)


def replication(canvas, top):
    rule(canvas, LEFT, RIGHT, top, TEAL, 1.2)
    label(canvas, "PRESELECTED REPLICATION TARGET", LEFT, top + 15)
    top = paragraph(canvas,
        "<b>Claim under test:</b> on POPE COCO Random, SHIELD raises LLaVA-1.5 7B positive-class F1 from 81.3% to "
        "91.1% (+9.8 pp) over vanilla sampling, without training [2, Table 3].",
        LEFT, top + 21, SPAN, 10, 12.4) - 14
    end = random_comparison(canvas, LEFT, top, 273)
    x = LEFT + 295
    label(canvas, "REPRODUCTION PROTOCOL [3]", x, top + 15)
    y = paragraph(canvas,
        "LLaVA-1.5 7B ran once per method and split (seed 42) on 3,000 original questions per split with the authors’ supplied initial model-generated captions and official evaluator. Vanilla bypassed SHIELD’s feature wrapper and sampler patch.",
        x, top + 20, RIGHT - x, 9.4, 11.5)
    y = paragraph(canvas,
        "The released launcher uses attack LR 0.14. Section 4.1 [2] specifies 0.02. A single-seed Random sensitivity run changing only LR to 0.02 reduced SHIELD F1 from 89.84% to 88.12%. Table 3’s actual setting remains unresolved.",
        x, y + 4, RIGHT - x, 9.3, 11.4, SECONDARY)
    base = max(end, y) + 8
    rule(canvas, LEFT, RIGHT, base)
    text(canvas, "Object recognition and false assertions", LEFT, base + 20, 16, "Serif")
    text(canvas, "SHIELD minus vanilla [3]", RIGHT, base + 19, 9.3, color=SECONDARY, align="right")
    for offset, heading in ((0, "POPE split"), (85, "F1 gain (pp)"), (165, "Δ True positives"), (360, "Δ False positives")):
        text(canvas, heading, LEFT + offset, base + 36, 9.35, "SansBold")
    for origin in (LEFT + 165, LEFT + 360):
        stem(canvas, origin, base + 41, base + 85, SECONDARY)
    for i, (split, gain, tp, fp) in enumerate([
        ("Random", "+7.86", 181, -14),
        ("Popular", "+6.50", 181, 30),
        ("Adversarial", "+5.22", 180, 74),
    ]):
        row = base + 51 + i * 16
        text(canvas, split, LEFT, row, 9.8)
        text(canvas, gain, LEFT + 133, row, 10, "SansBold", TEAL, "right")
        for offset, value, color in ((165, tp, TEAL), (360, fp, RUST if fp > 0 else TEAL)):
            origin = LEFT + offset
            length = value * 0.74
            rect(canvas, min(origin, origin + length), row - 7, abs(length), 6, color)
            text(canvas, f"{value:+d}".replace("-", "−"), origin + max(length, 0) + 5,
                 row, 9.7, "SansBold", color)
    rect(canvas, LEFT, base + 92, SPAN, 24, PALE)
    paragraph(canvas,
        "<b>Higher F1 need not mean fewer false object assertions.</b> Macro gains: F1 +6.53 pp, accuracy +5.02 pp.",
        LEFT + 9, base + 97, SPAN - 18, 10, 12.8)
    return base + 113


def references(canvas, top):
    rule(canvas, LEFT, RIGHT, top, TEAL, 1)
    entries = [
        "Kehkashan, T., Abdullah, M., Al-Shamayleh, A. S., Syed Ahmad, S. S., Ivković, N., &amp; Akhunzada, A. (2026). "
        "Hallucination in multimodal large language models: a comprehensive review of causes, detection, and mitigation. "
        f"<i>Artificial Intelligence Review</i>. Article in press. {source_link(DOI, 'doi:10.1007/s10462-026-11759-4')}.",
        "Huang, Y., Shi, L., Zhang, Y., Xu, Y., &amp; Fu, Y. (2026). SHIELD: Suppressing Hallucinations in LVLM Encoders "
        f"via Bias and Vulnerability Defense. <i>International Conference on Learning Representations (ICLR)</i>. "
        f"{source_link(ARXIV, 'arXiv:2510.16596v2')}.",
        f"Jellal, K., &amp; Benfellah, I. (2026). {source_link(REPORT, 'SHIELD reproduction on POPE COCO')}. Project report, commit 5eec95d.",
    ]
    y = top + 6
    for number, entry in enumerate(entries, start=1):
        text(canvas, f"[{number}]", LEFT, y + 9, 8.7, "SansBold", TEAL)
        y = paragraph(canvas, entry, LEFT + 17, y, SPAN - 17, 7.8, 9.1, SECONDARY) + 1
    return y


def main():
    out = Path(__file__).with_suffix(".pdf")
    canvas = Canvas(str(out), pagesize=A4, pageCompression=True)
    canvas.setTitle("When vision misleads | Testing SHIELD on object hallucination")
    canvas.setAuthor(GROUP)
    canvas.setSubject("Review map, selected method and one preselected POPE replication target")
    canvas.setCreator("ReportLab")
    opening_end = opening(canvas)
    mid_top = opening_end + 14
    rule(canvas, LEFT, RIGHT, mid_top - 11)
    field_map(canvas, mid_top)
    diagram_end = method(canvas, mid_top + 72)
    results_end = replication(canvas, diagram_end + 4)
    glossary_end = paragraph(canvas,
        "<font color='#8b3b2a'><b>POPE</b></font>: Polling-based Object Probing Evaluation (yes/no: is this object present?) · "
        "<font color='#8b3b2a'><b>CHAIR</b></font>: Caption Hallucination Assessment with Image Relevance · <font color='#8b3b2a'><b>COCO</b></font>: Common Objects in Context images · "
        "<font color='#8b3b2a'><b>LVLM</b></font>: large vision-language model · <font color='#8b3b2a'><b>LLaVA</b></font>: Large Language and Vision Assistant · "
        "<font color='#8b3b2a'><b>pp</b></font>: percentage points.",
        LEFT, results_end + 4, SPAN, 7.9, 9.4, SECONDARY)
    end = references(canvas, glossary_end + 6)
    if end > HEIGHT - 28:
        raise ValueError(f"Content exceeds bottom margin: {end:.1f} pt on {HEIGHT:.1f} pt page")
    canvas.showPage()
    canvas.save()


if __name__ == "__main__":
    main()
