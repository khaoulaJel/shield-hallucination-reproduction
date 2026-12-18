(function () {
  const W = 412, H = 330;
  const open = (cls) => `<svg class="${cls}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"></svg>`;
  const panel = (k, id, head, question, fix) => `
    <div class="card panel ${id}" data-step="${k}">
      <div class="head">${head}</div>
      ${open("v-" + id)}
      <div class="q">${question}</div>
      <div class="fix">&rarr; ${fix}</div>
    </div>`;

  Deck.slide({
    n: 3, seconds: 40,
    kicker: "Why blame the visual encoder?",
    title: "Three symptoms, three cross-examination questions",
    cite: "Huang et al., SHIELD, ICLR 2026: §3.1, Fig. 2a–c; Appendix D.1, Table 22",
    steps: 3,
    html: `<style>
      #s3 .banner { position:absolute; left:0; top:0; font-size:18px; letter-spacing:.04em; color:var(--muted); }
      #s3 .frame { position:absolute; top:40px; width:460px; height:550px; border:1px dashed var(--line); border-radius:14px; }
      #s3 .panel { position:absolute; top:40px; width:460px; height:550px; padding:18px 23px; }
      #s3 .a { left:0; --c:var(--clean); } #s3 .b { left:490px; --c:var(--noise); } #s3 .c { left:980px; --c:var(--pert); }
      #s3 .head { font:600 22px var(--sans); margin-bottom:10px; }
      #s3 svg { display:block; overflow:visible; }
      #s3 svg text { font:18px var(--sans); fill:var(--muted); }
      #s3 svg text.big { font:600 24px var(--mono); fill:var(--text); }
      #s3 svg text.ink { fill:var(--text); }
      #s3 svg text.hi { fill:var(--c); font-weight:600; }
      #s3 .q { height:76px; margin-top:16px; display:flex; align-items:center; font:italic 29px/1.2 var(--serif); color:var(--c); border-top:2px solid var(--c); padding-top:8px; }
      #s3 .fix { font:600 20px var(--sans); color:var(--c); margin-top:10px; }
      #s3 .caveat { position:absolute; left:0; right:0; top:610px; text-align:center; font-size:21px; color:var(--text); }
      /* base style = final state; .go plays the build once */
      #s3 .bar, #s3 .spike { transform-box:fill-box; transform-origin:bottom; }
      #s3 .go .spike { animation:s3-spike 1.3s .3s cubic-bezier(.3,1.5,.5,1) both; }
      #s3 .go .draw { animation:s3-draw 2.2s .5s ease-in-out both; }
      #s3 .draw { stroke-dasharray:1 1; }
      #s3 .go .pop { animation:s3-fade .4s both; }
      #s3 .go .grain { animation:s3-flicker .9s steps(1) infinite; }
      @keyframes s3-spike { from { transform:scaleY(.22); } }
      @keyframes s3-draw { from { stroke-dashoffset:1; } to { stroke-dashoffset:0; } }
      @keyframes s3-fade { from { opacity:0; } }
      @keyframes s3-flicker { 50% { opacity:.15; } }
    </style>
    <div class="body">
      <div class="banner">AUTHORS&rsquo; published diagnostics on LLaVA-1.5 &middot; not replicated by us</div>
      <div class="frame a"></div><div class="frame b"></div><div class="frame c"></div>
      ${panel(1, "a", "(a) Statistical bias", "What do you over-emphasise?", "token re-weighting")}
      ${panel(2, "b", "(b) Inherent bias", "What do you see when there is nothing?", "noise subtraction")}
      ${panel(3, "c", "(c) Vulnerability", "What changes when I disturb you?", "contrastive decoding")}
      <div class="caveat" data-step="3">Correlations and diagnostics, <b>not</b> a causal proof.</div>
    </div>`,
    notes: [
      "Why suspect the visual encoder? Three diagnostics published by the authors on LLaVA-1.5; we did not replicate them.",
      "Statistical bias: when one visual token's norm towers over the average, hallucinations become more frequent. So: what do you over-emphasise?",
      "Inherent bias: shown pure noise, the model still says yes. For person, 100% yes on a noise image, 0% with random tokens, ten questions. What do you see when there is nothing?",
      "Vulnerability: under an attack, F1 falls from 78.5 to 61.6. What changes when I disturb you? These are clues, not causal proof. Each has its fix."
    ],
    init(el) {
      const S = Deck.svg;
      const text = (svg, x, y, str, cls, anchor) => {
        const t = S("text", { x, y, class: cls || "", "text-anchor": anchor || "start" }, svg);
        t.textContent = str; return t;
      };

      /* (a) token norms (schematic) + schematic trend */
      const a = el.querySelector(".v-a");
      const hs = [22, 29, 18, 26, 33, 21, 27, 0, 24, 30, 19, 25];
      hs.forEach((h, i) => {
        const x = 26 + i * 30.5, peak = h === 0, height = peak ? 112 : h;
        S("rect", { x, y: 122 - height, width: 22, height, rx: 3, class: peak ? "spike" : "bar",
          fill: peak ? "var(--clean)" : "var(--van)" }, a);
      });
      text(a, 0, 148, "visual-token L2 norms (schematic)");
      text(a, 206, 182, "r = max‖vᵢ‖ / mean‖vᵢ‖", "ink", "middle");
      S("path", { d: "M40 200 V292 H390", fill: "none", stroke: "var(--line)", "stroke-width": 2 }, a);
      S("path", { d: "M52 280 C150 272 250 250 378 208", fill: "none", stroke: "var(--clean)", "stroke-width": 4, class: "draw", pathLength: 1 }, a);
      text(a, 215, 314, "peak-to-average ratio r →", "", "middle");
      text(a, 0, 0, "hallucinating →", "", "middle").setAttribute("transform", "translate(24 246) rotate(-90)");
      text(a, 52, 215, "schematic trend", "hi");

      /* (b) pure noise -> "Yes" */
      const b = el.querySelector(".v-b");
      let seed = 42;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      for (let r = 0; r < 11; r++) for (let c = 0; c < 11; c++) {
        const v = Math.floor(40 + rnd() * 190);
        S("rect", { x: c * 13, y: 20 + r * 13, width: 13, height: 13, fill: `rgb(${v},${v},${v})` }, b);
        if ((r * 11 + c) % 3 === 0) {
          const o = S("rect", { x: c * 13, y: 20 + r * 13, width: 13, height: 13, fill: "var(--noise)", opacity: .5, class: "grain" }, b);
          o.style.animationDelay = (-rnd()).toFixed(2) + "s";
        }
      }
      text(b, 71, 188, "pure noise", "ink", "middle");
      ["car", "chair", "dining table"].forEach((name, i) => {
        const g = S("g", { class: "pop" }, b), y = 38 + i * 54;
        g.style.animationDelay = (0.5 + i * 0.45) + "s";
        text(g, 172, y, name + "?", "ink");
        S("rect", { x: 342, y: y - 24, width: 66, height: 34, rx: 17, fill: "none", stroke: "var(--noise)", "stroke-width": 2 }, g);
        text(g, 375, y, "Yes", "hi", "middle");
      });
      text(b, 172, 188, "objects as in Fig. 2b");
      S("line", { x1: 0, x2: W, y1: 208, y2: 208, stroke: "var(--line)" }, b);
      text(b, 206, 236, "“person?” answered Yes (10 questions)", "", "middle");
      text(b, 103, 280, "100%", "big", "middle").style.fill = "var(--noise)";
      text(b, 103, 308, "noise image", "", "middle");
      text(b, 309, 280, "0%", "big", "middle");
      text(b, 309, 308, "random tokens", "", "middle");

      /* (c) Fig. 2(c) F1 curve */
      const c = el.querySelector(".v-c");
      const d = window.DATA.fig2c;
      const X = i => 30 + i * (352 / (d.length - 1)), Y = v => 50 + (80 - v) * 11;
      S("path", { d: "M18 24 V274 H400", fill: "none", stroke: "var(--line)", "stroke-width": 2 }, c);
      S("path", { d: d.map((v, i) => (i ? "L" : "M") + X(i) + " " + Y(v)).join(" "), fill: "none",
        stroke: "var(--pert)", "stroke-width": 4, "stroke-linejoin": "round", class: "draw", pathLength: 1 }, c);
      d.forEach((v, i) => {
        const dot = S("circle", { cx: X(i), cy: Y(v), r: 5, fill: "var(--pert)", class: "pop" }, c);
        dot.style.animationDelay = (0.5 + i * 0.22) + "s";
      });
      text(c, 30, 14, "F1 (axis truncated)");
      text(c, X(0) + 4, Y(d[0]) - 14, d[0].toFixed(1), "big");
      text(c, X(d.length - 1), Y(d[d.length - 1]) - 18, d[d.length - 1].toFixed(1), "big", "end");
      text(c, 209, 304, "attack steps →", "", "middle");
    },
    onStep(el, step, instant) {
      ["a", "b", "c"].forEach((id, i) => {
        const p = el.querySelector(".panel." + id);
        p.classList.toggle("go", !instant && step === i + 1);
      });
    }
  });
})();
