#!/usr/bin/env python3
"""Render the canonical, reviewed PDF to offline HTML slide images."""
from pathlib import Path
import fitz
from PIL import Image

base = Path(__file__).resolve().parent
source = base / "slides.pdf"
out = base / "assets" / "reviewed"
out.mkdir(parents=True, exist_ok=True)
with fitz.open(source) as pdf:
    if len(pdf) != 18:
        raise SystemExit("Expected 8 main slides, a closing slide and 9 appendix slides.")
    for i, page in enumerate(pdf, start=1):
        pix = page.get_pixmap(matrix=fitz.Matrix(1600 / page.rect.width, 900 / page.rect.height), alpha=False)
        img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        if img.size != (1600, 900):
            img = img.resize((1600, 900), Image.Resampling.LANCZOS)
        img.save(out / f"slide-{i:02d}.webp", format="WEBP", quality=95, method=6)
print(f"Rendered 18 slides into {out}")
