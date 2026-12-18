(function () {
  const D = window.DATA;
  const W = 1440, H = 390, TOP = 92, PITCH = 7.4, COLS = 44;
  // bin origins: [present/absent][says yes / says no]
  const BINX = [[0, 350], [745, 1095]];
  const COL = { van: "#7b8490", clean: "#2f7564", pert: "#ab4f3b" };

  const yesRate = (m, i) => { const c = D.confusion[m][i]; return 100 * (c[0] + c[2]) / (c[0] + c[1] + c[2] + c[3]); };
  const netTP = i => D.confusion.shield[i][0] - D.confusion.vanilla[i][0];
  const netFP = i => D.confusion.shield[i][2] - D.confusion.vanilla[i][2];
  const sign = v => (v > 0 ? "+" : "−") + Math.abs(v);

  // one dot per question: from = vanilla position, to = SHIELD position
  function layout(split) {
    const dots = [];
    D.paired[split].bothRight.forEach((_, t) => { // t: 0 present, 1 absent
      const g = k => D.paired[split][k][t];
      const right = t === 0 ? 0 : 1, wrong = 1 - right; // bin index, 0 = says yes
      const cats = { // [vanilla bin, shield bin, colour after]
        bothRight: [right, right, COL.van], bothWrong: [wrong, wrong, COL.van],
        fixed: [wrong, right, COL.clean], broke: [right, wrong, COL.pert]
      };
      const n = [[0, 0], [0, 0]];
      const place = (state, bin) => {
        const i = n[state][bin]++;
        return [BINX[t][bin] + (i % COLS) * PITCH + 4, H - 5 - Math.floor(i / COLS) * PITCH];
      };
      // stayers fill each bin first, movers sit on top where they can be seen
      ["bothRight", "bothWrong", "fixed", "broke"].forEach(k => {
        const [a, b, c] = cats[k];
        for (let j = 0; j < g(k); j++) {
          const h = ((dots.length * 2654435761) >>> 0) / 4294967296;
          dots.push({ a: place(0, a), b: place(1, b), c, move: a !== b, delay: h * 0.35 });
        }
      });
    });
    return dots;
  }

  let ctx, layouts, raf = 0, timer = 0;

  function draw(split, k) { // k: 0 = vanilla, 1 = SHIELD
    ctx.clearRect(0, 0, W, H);
    for (const pass of [false, true]) for (const d of layouts[split]) {
      if (d.move !== pass) continue;
      let u = d.move ? Math.max(0, Math.min(1, (k - d.delay) / 0.65)) : k;
      u = u < 0.5 ? 2 * u * u : 1 - Math.pow(2 - 2 * u, 2) / 2;
      const x = d.a[0] + (d.b[0] - d.a[0]) * u;
      const y = d.a[1] + (d.b[1] - d.a[1]) * u - (d.move ? 70 * Math.sin(Math.PI * u) : 0);
      ctx.fillStyle = d.move && u > 0 ? d.c : COL.van;
      ctx.globalAlpha = d.move ? 1 : 0.5;
      ctx.beginPath(); ctx.arc(x, y, d.move && u > 0 ? 3.2 : 2.7, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function counts(split, m) { // [present yes, present no, absent yes, absent no]
    const c = D.confusion[m][split];
    return [c[0], c[1], c[2], c[3]];
  }

  const bin = (i, x, label, cls) =>
    "<div class='bin' style='left:" + x + "px'><span class='" + cls + "'>" + label + "</span> <b class='mono' id='s7-n" + i + "'></b></div>";

  const col = i => "<div class='cell head' data-step='" + (i + 1) + "'>" + D.splits[i] + "</div>";
  const cell = (i, step, html) => "<div class='cell mono' data-col='" + i + "' data-step='" + step + "'>" + html + "</div>";

  Deck.slide({
    n: 7, seconds: 90, steps: 4,
    kicker: "Our results · paired answers",
    title: "Higher F1 does not guarantee fewer hallucinations",
    cite: "Our measurement · LLaVA-1.5 7B vs SHIELD on POPE COCO, one seed (42) · 3,000 questions per split, one dot each · net change = SHIELD minus vanilla",
    html: "<style>" +
      "#s7 canvas{position:absolute;left:0;top:0;width:" + W + "px;height:" + H + "px}" +
      "#s7 .phead{position:absolute;top:0;font:400 26px var(--serif);width:680px;border-bottom:1px solid var(--line);padding-bottom:6px}" +
      "#s7 .bin{position:absolute;top:48px;font-size:19px;white-space:nowrap}" +
      "#s7 .bin b{font-size:28px;margin-left:6px}" +
      "#s7 .who{position:absolute;top:394px;right:0;font:600 22px var(--sans)}" +
      "#s7 .legend{position:absolute;top:398px;left:0;font-size:18px}" +
      "#s7 .legend i{display:inline-block;width:12px;height:12px;border-radius:6px;margin:0 8px 0 0}" +
      "#s7 .board{position:absolute;left:0;top:434px;width:930px;display:grid;grid-template-columns:330px repeat(3,200px);row-gap:6px;align-items:center}" +
      "#s7 .row{font-size:19px}" +
      "#s7 .cell{font-size:32px;text-align:center;border-radius:8px;padding:2px 0}" +
      "#s7 .cell.head{font:600 20px var(--sans)}" +
      "#s7 .cell.yr{font-size:23px}" +
      "#s7 .cell.cur{background:var(--panel)}" +
      "#s7 .ask{position:absolute;left:965px;top:424px;width:475px;height:222px;border-color:var(--cap);padding:14px 20px}" +
      "#s7 .ask h3{font:400 30px/1.2 var(--serif);color:var(--cap);margin-bottom:8px}" +
      "#s7 .ask p{font-size:18px;line-height:1.4}" +
      "</style>" +
      "<div class='body'>" +
      "<div class='phead' style='left:0'>Object is <b>present</b></div>" +
      "<div class='phead' style='left:745px'>Object is <b>absent</b></div>" +
      "<div class='who' id='s7-who'></div>" +
      bin(0, BINX[0][0], "says Yes ✓", "clean") + bin(1, BINX[0][1], "says No: missed", "muted") +
      bin(2, BINX[1][0], "says Yes: hallucinated", "pert") + bin(3, BINX[1][1], "says No ✓", "clean") +
      "<canvas width='" + W * 2 + "' height='" + H * 2 + "'></canvas>" +
      "<div class='legend'><i style='background:var(--clean)'></i>corrected by SHIELD &nbsp; &nbsp;" +
      "<i style='background:var(--pert)'></i>broken by SHIELD &nbsp; &nbsp;<i style='background:var(--van)'></i>unchanged</div>" +
      "<div class='board'>" +
      "<div></div>" + col(0) + col(1) + col(2) +
      "<div class='row' data-step='1'>Present objects recovered, net</div>" +
      [0, 1, 2].map(i => cell(i, i + 1, "<span class='clean'>" + sign(netTP(i)) + "</span>")).join("") +
      "<div class='row' data-step='1'>False “Yes” on absent objects, net</div>" +
      [0, 1, 2].map(i => cell(i, i + 1, "<span class='" + (netFP(i) < 0 ? "clean" : "pert big") + "'>" + sign(netFP(i)) + "</span>")).join("") +
      "<div class='row' data-step='4'>Yes-rate (truth: 50%)</div>" +
      [0, 1, 2].map(i => "<div class='cell mono yr' data-step='4'><span class='van'>" + yesRate("vanilla", i).toFixed(1) +
        "</span> → <span class='cap'>" + yesRate("shield", i).toFixed(1) + "%</span></div>").join("") +
      "</div>" +
      "<div class='card ask' data-step='4'><h3>Is SHIELD partly just saying “Yes” more?</h3>" +
      "<p>The yes-rate rises on all three splits, and passes 50% on Adversarial.<br>" +
      "<span class='muted'>Not the whole story: on Random, misses <i>and</i> false “Yes” both fall.</span></p></div>" +
      "</div>",
    notes: [
      "Each dot is one question from the Random split, placed by vanilla LLaVA's answer. Left, the object is there; right, it is not.",
      "Now switch on SHIELD. Teal dots are corrections, red dots are regressions. A net 181 missed objects are recovered, and false assertions drop by 14. So far, a clean win.",
      "Popular negatives. The recovery is identical, plus 181. But false yeses now go up, by 30.",
      "Adversarial: plus 180 recovered, and 74 more hallucinated objects. F1 still rises, because the gain in present objects outweighs the new false positives.",
      "And SHIELD says yes more often on every split. Our data raises a question: is part of the gain simply a lower bar for yes? Not all of it, since Random improves on both sides. We cannot yet separate seeing from agreeing. And training-free is not free: about nine times vanilla's inference time, captions excluded."
    ],
    init(el) {
      ctx = el.querySelector("canvas").getContext("2d");
      ctx.scale(2, 2);
      layouts = [0, 1, 2].map(layout);
    },
    onStep(el, step, instant) {
      cancelAnimationFrame(raf); clearTimeout(timer);
      const split = step <= 1 ? 0 : step === 2 ? 1 : 2;
      const animate = !instant && step >= 1 && step <= 3 && !document.body.classList.contains("print");
      const who = el.querySelector("#s7-who");
      const label = k => {
        who.innerHTML = D.splits[split] + " · " + (k ? "<span class='clean'>SHIELD</span>" : "<span class='van'>vanilla</span>");
      };
      const numbers = (k, inst) => {
        const from = counts(split, "vanilla"), to = counts(split, k ? "shield" : "vanilla");
        to.forEach((v, i) => Deck.count(el.querySelector("#s7-n" + i), v, { from: from[i], dp: 0, ms: 1700, instant: inst }));
      };
      el.querySelectorAll("[data-col]").forEach(c => c.classList.toggle("cur", step >= 1 && step <= 3 && +c.dataset.col === split));
      if (!animate) {
        label(step >= 1 ? 1 : 0); numbers(step >= 1 ? 1 : 0, true); draw(split, step >= 1 ? 1 : 0);
        return;
      }
      label(0); numbers(0, true); draw(split, 0);
      timer = setTimeout(() => {
        label(1); numbers(1, false);
        const t0 = performance.now();
        const tick = t => {
          const k = Math.max(0, Math.min(1, (t - t0) / 1900));
          draw(split, k);
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      }, step === 1 ? 0 : 600);
    }
  });
})();
