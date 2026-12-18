/* Slide 5: the preselected claim and the experiment, drawn as a machine.
   Sources: results/FINAL_REPORT.md, METHOD.md, patches/pope-run.patch, reference/table3.csv;
   example objects: results/{random,popular,adversarial}/vanilla/predictions.jsonl, image 000000429109. */
(function () {
  const t = (x, y, s, size, color, extra) =>
    "<text x='" + x + "' y='" + y + "' style='font-size:" + (size || 18) + "px;fill:var(--" + (color || "text") + ")' " + (extra || "") + ">" + s + "</text>";
  const box = (x, y, w, h, color, extra) =>
    "<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' rx='12' style='fill:var(--panel);stroke:var(--" + (color || "line") + ");stroke-width:1.5' " + (extra || "") + "/>";
  const wire = (d, color) =>
    "<path class='flow' d='" + d + "' style='fill:none;stroke:var(--" + color + ");stroke-width:3'/>";
  const mid = "text-anchor='middle'";

  /* one split lane: the three ABSENT objects asked about for the same real image */
  const lane = (y, name, rule, words) => {
    let s = box(225, y, 470, 92) + t(241, y + 30, name, 22, "text", "font-weight='600'") + t(388, y + 30, rule, 18, "muted");
    let x = 241;
    words.forEach(w => {
      const wd = w.length * 9 + 28;
      s += "<rect x='" + x + "' y='" + (y + 46) + "' width='" + wd + "' height='32' rx='16' style='fill:none;stroke:var(--pert);stroke-width:1.5;stroke-dasharray:5 4'/>" +
        t(x + wd / 2, y + 68, w, 18, "text", mid);
      x += wd + 10;
    });
    return s;
  };

  const svg =
    "<svg viewBox='0 0 1440 650' width='1440' height='650'>" +
    /* claim */
    box(0, 0, 1440, 92, "cap") +
    t(24, 34, "PRESELECTED CLAIM · written down 14 Dec, before any run", 18, "cap", "font-weight='600' letter-spacing='1'") +
    t(24, 72, "LLaVA-1.5 7B · POPE COCO <tspan font-weight='700'>Random</tspan> · Table 3", 28) +
    t(1416, 46, "F1 81.3 → 91.1  (+9.8)", 34, "text", "text-anchor='end' font-weight='700'") +
    t(1416, 76, "accuracy 83.2 → 91.3  (+8.1)", 20, "muted", "text-anchor='end'") +

    /* step 1: images -> three splits */
    "<g data-step='1'>" +
      [3, 2, 1, 0].map(i => box(8 + i * 8, 228 - i * 8, 150, 110, "muted")).join("") +
      t(83, 280, "500", 40, "text", mid + " font-weight='700'") + t(83, 312, "COCO val2014", 18, "muted", mid) +
      t(96, 372, "1 real example:", 18, "muted", mid) +
      t(96, 398, "✓ person", 20, "clean", mid) + t(96, 424, "✓ bicycle", 20, "clean", mid) + t(96, 450, "✓ car", 20, "clean", mid) +
      t(96, 478, "present", 18, "muted", mid) +
      wire("M184 275 C205 275 200 158 225 158", "muted") + wire("M184 275 L225 275", "muted") + wire("M184 275 C205 275 200 392 225 392", "muted") +
      t(460, 118, "Same images, same present objects. Only the <tspan style='fill:var(--pert)'>absent</tspan> ones change.", 18, "text", mid) +
      lane(132, "Random", "any absent category", ["sheep", "broccoli", "tennis racket"]) +
      lane(246, "Popular", "frequent categories", ["dining table", "chair", "cup"]) +
      lane(360, "Adversarial", "co-occur with what is there", ["dining table", "motorcycle", "truck"]) +
      t(460, 482, "each split: 3,000 questions · 1,500 yes / 1,500 no", 18, "muted", mid) +
    "</g>" +

    /* step 2: two paired arms -> unchanged evaluator */
    "<g data-step='2'>" +
      wire("M695 275 C725 275 715 185 745 185", "clean") + wire("M695 275 C725 275 715 370 745 370", "van") +
      box(745, 130, 250, 112, "clean") +
      t(870, 160, "shield.wrap()", 22, "clean", mid + " class='mono'") +
      t(870, 189, "caption · re-weight · noise", 18, "text", mid) +
      t(870, 213, "perturb · contrast sampler", 18, "text", mid) +
      wire("M995 185 L1025 185", "clean") +
      box(1025, 150, 150, 70, "clean") + t(1100, 193, "LLaVA-1.5", 22, "text", mid) +
      box(745, 335, 250, 70, "van") +
      t(870, 364, "our patch: skip wrapper", 18, "text", mid) + t(870, 389, "AND sampler", 18, "text", mid + " font-weight='700'") +
      wire("M995 370 L1025 370", "van") +
      box(1025, 335, 150, 70, "van") + t(1100, 378, "LLaVA-1.5", 22, "text", mid) +
      t(960, 278, "same questions, paired", 18, "muted", mid) +
      wire("M1175 185 C1215 185 1200 275 1235 275", "clean") + wire("M1175 370 C1215 370 1200 275 1235 275", "van") +
      box(1235, 215, 205, 120, "text") +
      t(1337, 248, "official", 20, "text", mid) + t(1337, 276, "evaluator", 20, "text", mid) +
      t(1337, 312, "unchanged", 18, "cap", mid + " font-weight='700'") +
      t(960, 446, "Removing only <tspan class='mono'>--use_cd</tspan> is NOT vanilla:", 20, "pop", mid + " font-weight='700'") +
      t(960, 474, "wrap() would still re-weight, subtract noise, inject the caption.", 18, "text", mid) +
    "</g>" +

    /* step 3: frozen vs not pinned down */
    "<g data-step='3'>" +
      box(0, 506, 710, 144, "clean") +
      t(22, 538, "FROZEN", 18, "clean", "font-weight='700' letter-spacing='2'") +
      t(22, 571, "Authors' code @<tspan class='mono'>0a60786</tspan> · authors' captions", 20) +
      t(22, 601, "LLaVA-1.5 7B, pinned revision · one H100 per job", 20) +
      t(22, 631, "Seed 42 · one run per method and split", 20) +
      box(730, 506, 710, 144, "pert") +
      t(752, 538, "DIFFERENT OR UNSPECIFIED", 18, "pert", "font-weight='700' letter-spacing='2'") +
      t(752, 571, "Attack lr: <tspan font-weight='700'>0.14</tspan> in launcher (used) vs <tspan font-weight='700'>0.02</tspan> in paper", 20) +
      t(752, 601, "GPU: H100 (ours) vs RTX A6000 (paper)", 20) +
      t(752, 631, "No Table 3 seed list or repeat count identified", 20) +
    "</g>" +
    "</svg>";

  Deck.slide({
    n: 5, seconds: 45, kicker: "Our replication · design", title: "One claim, fixed in advance, tested as a paired experiment",
    cite: "Huang et al., ICLR 2026, Table 3 · code @0a60786 · our METHOD.md, pope-run.patch · example: image 000000429109",
    steps: 3,
    html: "<style>#s5 svg text{font-family:var(--sans)} #s5 svg .mono{font-family:var(--mono)}</style><div class='body'>" + svg + "</div>",
    notes: [
      "We picked one claim before running anything: on POPE Random, SHIELD lifts LLaVA's F1 by 9.8 points.",
      "Five hundred images, three yes-no splits. The present objects are identical; only how the absent ones are chosen differs.",
      "Two paired arms, same scorer. A trap: dropping the contrastive flag is not vanilla, so our patch bypasses the whole wrapper.",
      "Code and seed are frozen. The attack learning rate, the GPU and the seed list are where our setup differs from the paper, or the paper does not say."
    ]
  });
})();
