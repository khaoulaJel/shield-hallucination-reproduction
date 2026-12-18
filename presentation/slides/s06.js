/* Slide 6: the key evidence. Numbers from data.js (window.DATA), which mirrors
   results/FINAL_REPORT.md, results/comparison.md and reference/table3.csv. */
(function () {
  const D = window.DATA;
  const t = (x, y, s, size, color, extra) =>
    "<text x='" + x + "' y='" + y + "' style='font-size:" + (size || 18) + "px;fill:var(--" + (color || "text") + ")' " + (extra || "") + ">" + s + "</text>";
  const line = (x1, y1, x2, y2, color, w, extra) =>
    "<line x1='" + x1 + "' y1='" + y1 + "' x2='" + x2 + "' y2='" + y2 + "' style='stroke:var(--" + color + ");stroke-width:" + (w || 1) + "' " + (extra || "") + "/>";
  const dot = (x, y, color, hollow) =>
    "<circle cx='" + x + "' cy='" + y + "' r='9' style='fill:var(--" + (hollow ? "bg" : color) + ");stroke:var(--" + color + ");stroke-width:3'/>";
  const box = (x, y, w, h, color) =>
    "<rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' rx='12' style='fill:var(--panel);stroke:var(--" + color + ");stroke-width:1.5'/>";
  const end = "text-anchor='end'", mid = "text-anchor='middle'";

  const fx = v => 190 + (v - 76) * 36.875;   /* F1 axis 76..92 */
  const gx = v => 870 + v * 40;              /* gain axis 0..11 pp */
  const rowY = [100, 230, 360];
  const f1 = (src, method, i) => D[src][method][i][1];
  const sign = v => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(2);

  /* derived, not typed in */
  const lrF1 = D.lr.paper.f1;
  const lrGain = lrF1 - D.ours.vanilla[0][1];
  const dVan = i => D.ours.vanilla[i][1] - D.published.vanilla[i][1];
  const dShield = i => D.ours.shield[i][1] - D.published.shield[i][1];
  const short = i => D.gainF1.published[i] - D.gainF1.ours[i];
  const inside = (ci, v) => v >= ci[0] && v <= ci[1];

  let left = "", gains = "";
  D.splits.forEach((name, i) => {
    const y = rowY[i], yp = y - 22, yo = y + 22;
    const pv = f1("published", "vanilla", i), ps = f1("published", "shield", i);
    const ov = f1("ours", "vanilla", i), os = f1("ours", "shield", i);
    left += t(0, y + 7, name, 24, "text", "font-weight='600'") +
      t(176, yp + 6, "paper", 18, "muted", end) +
      line(fx(pv), yp, fx(ps), yp, "muted", 2, "stroke-dasharray='6 5'") +
      dot(fx(pv), yp, "van", true) + dot(fx(ps), yp, "clean", true) +
      t(fx(pv) - 16, yp + 6, pv.toFixed(1), 18, "muted", end) + t(fx(ps) + 16, yp + 6, ps.toFixed(1), 18, "muted") +
      "<g data-step='1'>" +
        t(176, yo + 7, "ours", 20, "text", end + " font-weight='700'") +
        "<rect class='grow' data-w='" + (fx(os) - fx(ov)) + "' x='" + fx(ov) + "' y='" + (yo - 3) + "' height='6' style='fill:var(--clean)'/>" +
        dot(fx(ov), yo, "van") +
        "<g class='slide-dot' data-dx='" + (fx(os) - fx(ov)) + "'>" + dot(fx(ov), yo, "clean") + "</g>" +
        t(fx(ov) - 16, yo + 7, ov.toFixed(2), 21, "text", end + " class='cnt' data-to='" + ov + "' data-from='" + ov + "'") +
        t(fx(os) + 16, yo + 7, os.toFixed(2), 21, "clean", "class='cnt' data-to='" + os + "' data-from='" + ov + "' font-weight='700'") +
      "</g>";

    const pg = D.gainF1.published[i], og = D.gainF1.ours[i], ci = D.ciF1[i], inn = inside(ci, pg);
    const col = inn ? "muted" : "pop";
    gains +=
      line(gx(pg), yp, gx(pg), yo + 12, col, 1.5, "stroke-dasharray='3 4'") +
      "<path d='M" + gx(pg) + " " + (yp - 10) + " l10 10 l-10 10 l-10 -10 z' style='fill:var(--bg);stroke:var(--text);stroke-width:2.5'/>" +
      t(gx(pg) - 18, yp + 6, "paper +" + pg.toFixed(1), 18, "muted", end) +
      "<rect x='" + gx(ci[0]) + "' y='" + (yo - 9) + "' width='" + (gx(ci[1]) - gx(ci[0])) + "' height='18' style='fill:var(--clean);opacity:.3'/>" +
      line(gx(ci[0]), yo - 12, gx(ci[0]), yo + 12, "clean", 3) + line(gx(ci[1]), yo - 12, gx(ci[1]), yo + 12, "clean", 3) +
      dot(gx(og), yo, "clean") +
      t(gx(ci[0]) - 12, yo + 7, "+" + og.toFixed(2), 21, "clean", end + " font-weight='700'") +
      t(1440, y - 4, inn ? "paper inside" : "paper OUTSIDE", 18, col, end + (inn ? "" : " font-weight='700'")) +
      t(1440, y + 22, "[" + ci[0].toFixed(2) + ", " + ci[1].toFixed(2) + "]", 18, "muted", end);
  });

  let axis = line(fx(76), 418, fx(92), 418, "line", 2);
  [76, 80, 84, 88, 92].forEach(v => { axis += line(fx(v), 418, fx(v), 425, "muted", 1) + t(fx(v), 446, v, 18, "muted", mid); });
  axis += "<path d='M" + (fx(76) + 14) + " 410 l-8 16 M" + (fx(76) + 24) + " 410 l-8 16' style='stroke:var(--cap);stroke-width:2.5'/>" +
    t(176, 424, "⚠ starts at 76", 18, "cap", end);

  let gaxis = line(gx(0), 418, gx(11), 418, "line", 2);
  [0, 2, 4, 6, 8, 10].forEach(v => { gaxis += line(gx(v), 418, gx(v), 425, "muted", 1) + t(gx(v), 446, v, 18, "muted", mid); });

  const gapRow = (y, num, label, color) => t(100, y, num, 20, color, end + " font-weight='700'") + t(114, y, label, 18);
  const accRows = D.splits.map((name, i) => {
    const y = 533 + i * 26, ci = D.ciAcc[i], pg = D.gainAcc.published[i], inn = inside(ci, pg);
    return t(968, y, name, 18) +
      t(1185, y, "+" + pg.toFixed(1), 18, "muted", end) +
      t(1285, y, "+" + D.gainAcc.ours[i].toFixed(2), 18, "clean", end + " font-weight='700'") +
      t(1420, y, inn ? "inside" : "outside", 18, inn ? "muted" : "pert", end);
  }).join("");

  const svg =
    "<svg viewBox='0 0 1440 650' width='1440' height='650'>" +
    t(0, 24, "F1 (%), vanilla <tspan style='fill:var(--clean)'>→ SHIELD</tspan>", 22, "text", "font-weight='600'") +
    t(420, 24, "○ paper   ● ours", 18, "muted") +
    left + axis +
    "<g data-step='2'>" +
      t(870, 24, "F1 gain (points)", 22, "text", "font-weight='600'") +
      t(1440, 24, "◇ paper   ● ours, 95% interval", 18, "muted", end) +
      gains + gaxis +
      t(1440, 64, "images resampled, seed-42 runs fixed", 18, "cap", end) +
    "</g>" +

    "<g data-step='3'>" +
      box(0, 460, 455, 148, "line") +
      t(18, 486, "Why the Random gain is short", 20, "text", "font-weight='700'") +
      gapRow(512, sign(-dVan(0)), "our vanilla is higher than printed", "van") +
      gapRow(537, sign(dShield(0)), "our SHIELD is lower", "clean") +
      gapRow(562, sign(-short(0)), "shortfall (sum differs by rounding)", "pert") +
      t(18, 594, "Popular " + sign(-dVan(1)) + " " + sign(dShield(1)) + " · Adversarial " + sign(-dVan(2)) + " " + sign(dShield(2)), 18, "muted") +
    "</g>" +

    "<g data-step='4'>" +
      /* markers on the Random rows */
      "<path d='M" + fx(lrF1) + " 137 l10 17 h-20 z' style='fill:var(--noise)'/>" +
      t(fx(lrF1) - 16, 154, "lr 0.02: " + lrF1.toFixed(2), 18, "noise", end) +
      "<path d='M" + gx(lrGain) + " 137 l10 17 h-20 z' style='fill:var(--noise)'/>" +
      t(gx(lrGain) - 16, 154, "lr 0.02: +" + lrGain.toFixed(2), 18, "noise", end) +
      box(475, 460, 455, 148, "noise") +
      t(493, 486, "Is it the paper's lr 0.02? (Random)", 20, "text", "font-weight='700'") +
      t(493, 516, "SHIELD F1: " + D.lr.released.f1.toFixed(2) + " → " + lrF1.toFixed(2), 20) +
      t(493, 543, "Shortfall: " + short(0).toFixed(2) + " → " + (D.gainF1.published[0] - lrGain).toFixed(2) + " points", 20, "pert") +
      t(493, 570, "No: the stated rate widens the gap.", 18) +
      t(493, 594, "Table 3's actual setting: unknown.", 18, "muted") +
    "</g>" +

    "<g data-step='5'>" +
      box(950, 460, 490, 148, "line") +
      t(968, 486, "Accuracy gain", 20, "text", "font-weight='700'") +
      t(1185, 486, "paper", 18, "muted", end) + t(1285, 486, "ours", 18, "clean", end) + t(1420, 486, "vs our 95%", 18, "muted", end) +
      line(968, 500, 1420, 500, "line", 1) + accRows +
      t(720, 642, "<tspan style='fill:var(--clean)'>Direction replicated 3/3</tspan>  ·  <tspan style='fill:var(--pop)'>magnitude smaller</tspan>  ·  <tspan style='fill:var(--pert)'>cause unresolved</tspan>", 28, "text", mid + " font-weight='700'") +
    "</g>" +
    "</svg>";

  Deck.slide({
    n: 6, seconds: 105, kicker: "Our replication · results", title: "SHIELD helps on all three splits, but by less than published",
    cite: "Published: Table 3 · ours: one seed-42 run per method and split, lr 0.14 · intervals: 10,000 paired image bootstraps (results/secondary-analysis.md)",
    steps: 5,
    html: "<style>#s6 svg text{font-family:var(--sans);font-variant-numeric:tabular-nums}" +
      "#s6 .slide-dot{transition:transform 1.1s ease} #s6 .grow{width:0;transition:width 1.1s ease}</style><div class='body'>" + svg + "</div>",
    notes: [
      "Here is what the paper prints: F1 for vanilla, then SHIELD, on each split. Note the axis starts at seventy-six, not zero.",
      "Now our runs, solid. On all three splits SHIELD moves right: Random goes from about 82 to about 90. So the effect is real in our setup.",
      "But how large? On the right, our gains with 95 percent intervals from resampling the 500 images, pairs kept together. On Random, the preselected claim, the published 9.8 lies outside our interval. On Popular and Adversarial it falls inside. The intervals cover image variation for our seed-42 runs only, so this is not a formal rejection of their number.",
      "Where do the 1.9 missing points come from? Plain arithmetic. Our vanilla baseline is 0.7 higher than printed, and our SHIELD is 1.3 lower. Both shrink the gain. On the other splits, the stronger baseline is most of it.",
      "The obvious suspect is the learning rate: the paper says 0.02, the launcher uses 0.14. We reran Random at 0.02. F1 dropped to 88.1, so the gap got bigger. The stated rate does not explain it.",
      "Accuracy tells the same story. Verdict: direction replicated three out of three, smaller estimates on all three, clearly smaller only on Random, cause unresolved."
    ],
    onStep(el, step, instant) {
      const on = step >= 1;
      el.querySelectorAll(".slide-dot").forEach(g => {
        g.style.transition = instant ? "none" : "";
        g.style.transform = "translateX(" + (on ? g.dataset.dx : 0) + "px)";
      });
      el.querySelectorAll(".grow").forEach(r => {
        r.style.transition = instant ? "none" : "";
        r.style.width = (on ? r.dataset.w : 0) + "px";
      });
      el.querySelectorAll(".cnt").forEach(n =>
        Deck.count(n, +n.dataset.to, { from: +n.dataset.from, ms: 1100, dp: 2, instant: instant || step !== 1 }));
    }
  });
})();
