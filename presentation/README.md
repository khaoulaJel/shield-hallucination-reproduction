# Cross-examining the eye: final presentation

- [Submission PDF](slides.pdf) — the reviewed 18-page deck, including slide 9 (Thank you) and the nine visual Q&A backup slides.
- Open `index.html` locally in Chrome or Edge for the offline presenter deck. Its original animations and speaker notes are retained for intermediate builds; the final state of each main slide displays its reviewed PDF layout. Slide 4 also opens with the reviewed overview. Closing and appendix slides are static.
- PDF bookmarks navigate directly to the appendix; the HTML deck has Q and H shortcuts.

| Key | Action |
|---|---|
| Right, Space, PageDown, click | Next step (starts the timer on the first press) |
| Left, PageUp | Previous step |
| S / A | Next / previous slide |
| P | Presenter notes, step counter and timer |
| T / R | Pause or resume / reset the timer |
| F | Full screen |
| H | Thank you / closing slide |
| Q | First appendix slide |

Planned length: **9:50** for slides 1–8, leaving a few seconds to thank the audience. Per slide: 0:50, 1:10, 0:40, 2:20, 0:45, 1:45, 1:30, 0:50. The timer and autoplay stop at the closing slide. Use the appendix only during questions.

Add `?auto=1` to watch the timed talk with notes showing (`?auto=3` is three times faster). Append `?source=1` to inspect or edit the original native HTML builds without the reviewed final-state overlays on slides 1–8.

`slides.pdf` is the canonical vector/text submission. `bash export_pdf.sh` writes a separate `slides-export.pdf` from the HTML final states rather than overwriting the reviewed PDF. If the canonical PDF changes, regenerate the HTML snapshots with `python render_snapshots.py` (requires PyMuPDF and Pillow); review the results before submission.

Photo on slide 1: COCO val2014, image 353096 (the reviewed final layout uses the labelled schematic illustration). Numerical appendix examples are illustrative, not measured experimental results.
