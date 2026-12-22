/* Slide 6: published against reproduced. Numbers from data.js (window.DATA), which mirrors
   results/FINAL_REPORT.md, results/comparison.md and reference/table3.csv. */
(function () {
  const D = window.DATA;
  const t = (x, y, s, size, color, extra) =>
    "<text x='" + x + "' y='" + y + "' style='font-size:" + (size || 19) + "px;fill:var(--" + (color || "text") + ")' " + (extra || "") + ">" + s + "</text>";
  const line = (x1, y1, x2, y2, color, w, extra) =>
    "<line x1='" + x1 + "' y1='" + y1 + "' x2='" + x2 + "' y2='" + y2 + "' style='stroke:var(--" + color + ");stroke-width:" + (w || 1) + "' " + (extra || "") + "/>";
  const dot = (x, y, color, hollow) =>
    "<circle cx='" + x + "' cy='" + y + "' r='10' style='fill:var(--" + (hollow ? "bg" : color) + ");stroke:var(--" + color + ");stroke-width:3'/>";
  const end = "text-anchor='end'", mid = "text-anchor='middle'";
  const diamond = (x, y) => "<path d='M" + x + " " + (y - 11) + " l11 11 l-11 11 l-11 -11 z' style='fill:var(--bg);stroke:var(--text);stroke-width:2.5'/>";

  const fx = v => 210 + (v - 78) * 48;     /* absolute F1 axis 78..92 */
  const gx = v => 210 + v * 62;            /* gain axis 0..11 pp */
  const COLX = { gain: 1010, acc: 1440 };

  const P = D.published, O = D.ours;
  const pv = P.vanilla[0][1], ps = P.shield[0][1], ov = O.vanilla[0][1], os = O.shield[0][1];
  const lrF1 = D.lr.paper.f1;
  const YP = 74, YO = 148;

  /* Random: the preselected comparison */
  const top =
    t(0, 24, "Random split <tspan style='font-weight:400;fill:var(--muted)'>· preselected target</tspan>", 24, "text", "font-weight='700'") +
    t(fx(85), 24, "F1 (%): vanilla → SHIELD", 19, "muted", mid) +
    t(COLX.gain, 24, "F1 gain (pp)", 19, "muted", end) +
    t(COLX.acc, 24, "accuracy (%), gain (pp)", 19, "muted", end) +
    "<g class='pub'>" +
      t(0, YP + 8, "Published", 23) +
      line(fx(pv), YP, fx(ps), YP, "muted", 3, "class='flow'") +
      dot(fx(pv), YP, "van", true) + dot(fx(ps), YP, "clean", true) +
      t(fx(pv) - 18, YP + 8, pv.toFixed(1), 23, "muted", end) + t(fx(ps) + 18, YP + 8, ps.toFixed(1), 23, "muted") +
      t(COLX.gain, YP + 10, "+" + D.gainF1.published[0].toFixed(1), 32, "text", end) +
      t(COLX.acc, YP + 8, P.vanilla[0][0].toFixed(1) + " → " + P.shield[0][0].toFixed(1) + " &#160; +" + D.gainAcc.published[0].toFixed(1), 22, "muted", end) +
    "</g>" +
    "<g data-step='1'>" +
      t(0, YO + 8, "Reproduced", 23, "text", "font-weight='700'") +
      "<rect class='grow' data-w='" + (fx(os) - fx(ov)) + "' x='" + fx(ov) + "' y='" + (YO - 4) + "' height='8' style='fill:var(--clean)'/>" +
      dot(fx(ov), YO, "van") +
      "<g class='slide-dot' data-dx='" + (fx(os) - fx(ov)) + "'>" + dot(fx(ov), YO, "clean") + "</g>" +
      t(fx(ov) - 18, YO + 8, ov.toFixed(2), 25, "text", end + " class='cnt' data-to='" + ov + "' data-from='" + ov + "'") +
      t(fx(os) + 18, YO + 8, os.toFixed(2), 25, "clean", "class='cnt' data-to='" + os + "' data-from='" + ov + "' font-weight='700'") +
      t(COLX.gain, YO + 11, "+" + D.gainF1.ours[0].toFixed(2), 36, "clean", end + " font-weight='700'") +
      t(COLX.acc, YO + 8, O.vanilla[0][0].toFixed(2) + " → " + O.shield[0][0].toFixed(2) + " &#160; +" + D.gainAcc.ours[0].toFixed(2), 22, "clean", end) +
    "</g>";

  /* why the Random gain is short: baseline higher, SHIELD lower */
  const gap =
    "<g data-step='3' class='gap'>" +
      line(fx(pv), YP + 12, fx(pv), YO - 16, "van", 2, "stroke-dasharray='4 4'") +
      line(fx(ps), YP + 12, fx(ps), YO - 16, "clean", 2, "stroke-dasharray='4 4'") +
      line(fx(pv), YO + 14, fx(pv), YO + 22, "van", 2) + line(fx(ps), YO + 14, fx(ps), YO + 22, "clean", 2) +
      "<path class='nudge' d='M" + fx(pv) + " " + (YO + 22) + " H" + fx(ov) + "' style='stroke:var(--pop);stroke-width:5;fill:none'/>" +
      "<path class='nudge' d='M" + fx(ps) + " " + (YO + 22) + " H" + fx(os) + "' style='stroke:var(--pop);stroke-width:5;fill:none'/>" +
      t(fx(pv), YO + 48, "baseline +" + (ov - pv).toFixed(2), 20, "pop", mid + " font-weight='600'") +
      t(fx(ps), YO + 48, "SHIELD −" + (ps - os).toFixed(2), 20, "pop", mid + " font-weight='600'") +
      t((fx(pv) + fx(ps)) / 2, YO + 48, "shortfall " + (D.gainF1.published[0] - D.gainF1.ours[0]).toFixed(2) + " pp", 20, "pop", mid + " font-weight='700'") +
    "</g>";

  /* forest plot of F1 gains */
  const rows = D.splits.map((name, i) => ({ name, pub: D.gainF1.published[i], ours: D.gainF1.ours[i], ci: D.ciF1[i] }))
    .concat([{ name: "Macro-average", pub: 7.8, ours: 6.53, ci: [5.26, 7.81] }]);
  const rowY = [288, 330, 372, 424];
  let forest = t(0, 248, "All splits: F1 gain, SHIELD − vanilla (pp)", 22, "text", "font-weight='700'") +
    t(930, 248, "◆ reproduced [95% interval]", 19, "clean") +
    t(1440, 248, "◇ published", 19, "muted", end) +
    line(0, 397, 1440, 397, "line", 1);
  rows.forEach((r, i) => {
    const y = rowY[i], d = (i * .25) + "s";
    forest += "<g class='frow' style='animation-delay:" + d + "'>" +
      t(0, y + 7, r.name, 21, "text", i === 0 ? "font-weight='700'" : "") +
      "<g class='bar' style='transform-origin:" + gx(r.ours) + "px " + y + "px;animation-delay:" + d + "'>" +
        "<rect x='" + gx(r.ci[0]) + "' y='" + (y - 9) + "' width='" + (gx(r.ci[1]) - gx(r.ci[0])) + "' height='18' style='fill:var(--clean);opacity:.28'/>" +
        line(gx(r.ci[0]), y - 12, gx(r.ci[0]), y + 12, "clean", 3) + line(gx(r.ci[1]), y - 12, gx(r.ci[1]), y + 12, "clean", 3) +
      "</g>" +
      "<g class='pt' style='--from:" + (gx(0) - gx(r.ours)) + "px;animation-delay:" + d + "'>" + dot(gx(r.ours), y, "clean") + "</g>" +
      diamond(gx(r.pub), y) +
      t(930, y + 8, "<tspan style='font-weight:700;fill:var(--clean)'>+" + r.ours.toFixed(2) + "</tspan> &#160;[" + r.ci[0].toFixed(2) + ", " + r.ci[1].toFixed(2) + "]", 22) +
      t(1440, y + 8, "+" + r.pub.toFixed(1), 22, "muted", end) + "</g>";
  });
  forest += line(gx(0), 450, gx(11), 450, "line", 2);
  [0, 2, 4, 6, 8, 10].forEach(v => { forest += line(gx(v), 450, gx(v), 456, "muted", 1) + t(gx(v), 476, v, 17, "muted", mid); });

  /* learning-rate sensitivity */
  const lr =
    "<g data-step='4'>" +
      "<g class='lrmark' style='--from:" + (fx(os) - fx(lrF1)) + "px'><path d='M" + fx(lrF1) + " " + (YO - 13) + " l-11 -19 h22 z' style='fill:var(--noise)'/></g>" +
      t(fx(lrF1), YO - 40, "lr 0.02: " + lrF1.toFixed(2), 20, "noise", mid + " font-weight='700'") +
      "<rect x='0' y='500' width='1440' height='58' rx='10' style='fill:var(--panel);stroke:var(--noise);stroke-width:2'/>" +
      t(20, 537, "Attack learning-rate sensitivity (Random): 0.14 → 0.02", 22, "noise", "font-weight='700'") +
      t(640, 537, "F1 " + D.lr.released.f1.toFixed(2) + " → " + lrF1.toFixed(2) + " · the publication gap widened", 22) +
      t(1420, 537, "Table 3 setting unresolved", 19, "muted", end) +
    "</g>";

  const conclusion =
    "<g data-step='4' class='end'>" +
      t(720, 602, "The direction replicated on all three splits, with <tspan style='fill:var(--pop)'>smaller gains than reported</tspan>.", 30, "text", mid + " font-weight='700'") +
    "</g>";

  const note = t(0, 642, "95% paired image-bootstrap intervals, 10,000 resamples, conditional on seed 42. F1 axis above starts at 78.", 17, "muted");

  const svg = "<svg viewBox='0 0 1440 650' width='1440' height='650'>" + top + gap +
    "<g data-step='2' class='forest'>" + forest + "</g>" + lr + conclusion + note + "</svg>";

  Deck.slide({
    n: 6, seconds: 95, kicker: "Our replication · results", title: "SHIELD helps on all three splits, but by less than published",
    cite: "Published: Huang et al., ICLR 2026, Table 3 (macro-average from the printed averages) · ours: one seed-42 run per method and split, launcher lr 0.14 · results/FINAL_REPORT.md",
    steps: 4,
    html: "<style>#s6 svg text{font-family:var(--sans);font-variant-numeric:tabular-nums}" +
      "#s6 .slide-dot{transition:transform 1.1s ease} #s6 .grow{width:0;transition:width 1.1s ease}" +
      "#s6 .forest.on .frow{animation:s6-in .5s backwards}" +
      "#s6 .forest.on .pt{animation:s6-pt 1s cubic-bezier(.3,0,.2,1) backwards}" +
      "#s6 .forest.on .bar{animation:s6-bar .7s ease backwards;animation-delay:.9s!important}" +
      "#s6 [data-step='3'].on .nudge{animation:s6-nudge 1.2s ease-in-out infinite}" +
      "#s6 [data-step='4'].on .lrmark{animation:s6-pt 1.6s .2s cubic-bezier(.4,0,.2,1) backwards}" +
      "@keyframes s6-in{from{opacity:0}} @keyframes s6-pt{from{transform:translateX(var(--from))}}" +
      "@keyframes s6-bar{from{transform:scaleX(0);opacity:0}} @keyframes s6-nudge{50%{stroke-opacity:.3}}" +
      "</style><div class='body'>" + svg + "</div>",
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
