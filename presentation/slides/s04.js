/* Slide 4: SHIELD mechanism, one persistent diagram (1440x650 user units = body pixels).
   Facts follow the released code @0a60786 (shield/{feature,attack,sampling,wrapper}.py).
   Visual state = f(step); animation parameter t in [0,1] only replays the way into that state. */
(function () {
  const P = (window.DATA && window.DATA.params) ||
    { alpha: 2, beta: 0.35, K: 32, biasWeight: 0.1, capThreshold: 0.011, gainGamma: 3, gainCut: 0.5, eps: 0.14, steps: 30, c: 12, lr: 0.14 };
  const C = { text: "var(--text)", muted: "var(--muted)", clean: "var(--clean)", pert: "var(--pert)", noise: "var(--noise)",
    cap: "var(--cap)", van: "var(--van)", panel: "var(--panel)", line: "var(--line)", bg: "var(--bg)" };
  const clamp = v => Math.max(0, Math.min(1, v));
  const seg = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  /* ---------- drawing helpers ---------- */
  const E = (tag, attrs, parent) => Deck.svg(tag, attrs, parent);
  const G = (parent, attrs) => E("g", attrs || {}, parent);
  const R = (p, x, y, w, h, fill, o) => E("rect", Object.assign({ x, y, width: w, height: h, style: "fill:" + fill }, o || {}), p);
  const L = (p, d, stroke, w, o) => E("path", Object.assign({ d, style: "fill:none;stroke:" + stroke + ";stroke-width:" + (w || 2) }, o || {}), p);
  /* text with _{sub} and ^{sup} */
  function T(p, x, y, str, size, fill, o) {
    o = o || {};
    const e = E("text", { x, y, "text-anchor": o.a || "start",
      style: "fill:" + (fill || C.text) + ";font-size:" + size + "px;font-weight:" + (o.w || 400) +
        ";font-family:var(--" + (o.f || "sans") + ")" }, p);
    let shift = 0;
    String(str).split(/([_^]\{[^}]*\})/).forEach(s => {
      if (!s) return;
      const m = s.match(/^([_^])\{([^}]*)\}$/);
      const want = m ? (m[1] === "_" ? size * 0.22 : -size * 0.36) : 0;
      const sp = E("tspan", { dy: want - shift }, e);
      if (m) sp.setAttribute("font-size", size * 0.68);
      sp.textContent = m ? m[2] : s;
      shift = want;
    });
    return e;
  }
  function badge(p, x, y, str, color, w) {
    const g = G(p);
    R(g, x, y, w, 30, C.bg, { rx: 15, style: "fill:var(--bg);stroke:" + color + ";stroke-width:1.5" });
    T(g, x + w / 2, y + 21, str, 18, color, { a: "middle", w: 600 });
    return g;
  }
  const op = (e, v) => { e.style.opacity = v; };

  /* ---------- persistent architecture ---------- */
  const NODES = {
    img:  [0, 292, 112, 96],
    cap:  [150, 315, 180, 60],
    Ec:   [180, 57, 160, 96],
    q1:   [382, 57, 184, 96],
    q2:   [608, 57, 184, 96],
    pjc:  [848, 69, 92, 72],
    llmc: [996, 57, 136, 96],
    q3:   [180, 512, 224, 96],
    Ep:   [608, 512, 184, 96],
    pjp:  [848, 524, 92, 72],
    llmp: [996, 512, 136, 96],
    con:  [1188, 290, 136, 100],
    ans:  [1350, 305, 90, 70]
  };
  const EDGES = {
    imgc:  ["M56,292 V105 H180", C.clean],
    imgp:  ["M56,388 V560 H180", C.pert],
    e1:    ["M340,105 H382", C.clean],
    e12:   ["M566,105 H608", C.clean],
    e2p:   ["M792,105 H848", C.clean],
    pl:    ["M940,105 H996", C.clean],
    zc:    ["M1132,105 H1256 V290", C.clean],
    a_e:   ["M404,560 H608", C.pert],
    epj:   ["M792,560 H848", C.pert],
    pll:   ["M940,560 H996", C.pert],
    zp:    ["M1132,560 H1256 V390", C.pert],
    out:   ["M1324,340 H1350", C.text],
    capq1: ["M220,315 V208 H470 V153", C.cap],
    capq3: ["M240,375 V478 H292 V512", C.cap],
    thread:["M270,315 V181 H1064 V153", C.cap],
    van:   ["M56,292 V105 H1395 V305", C.van]
  };
  const ALL_CLEAN = ["imgc", "e1", "e12", "e2p", "pl", "zc"];
  const ALL_PERT = ["imgp", "a_e", "epj", "pll", "zp"];

  /* per step: lit nodes, lit edges, edges carrying packets, zoomed node */
  const VIEW = [
    { n: Object.keys(NODES), e: [...ALL_CLEAN, ...ALL_PERT, "out", "capq1", "capq3"], p: ["imgc", "imgp", "capq1", "capq3"] },
    { n: ["img", "Ec", "pjc", "llmc", "ans"], e: ["van"], p: ["van"] },
    { n: ["img", "cap", "Ec", "q1"], e: ["imgc", "e1", "capq1"], p: ["e1", "capq1"], z: "q1" },
    { n: ["Ec", "q1", "q2"], e: ["e1", "e12"], p: ["e12"], z: "q2" },
    { n: ["cap", "q1", "q2", "pjc", "llmc"], e: ["e12", "e2p", "pl", "thread"], p: ["thread", "pl"], z: "llmc" },
    { n: ["img", "cap", "q3"], e: ["imgp", "capq3"], p: ["imgp", "capq3"], z: "q3" },
    { n: ["llmc", "llmp", "con", "ans", "pjc", "pjp"], e: ["zc", "zp", "out"], p: ["zc", "zp"], z: "con" },
    { n: Object.keys(NODES), e: [...ALL_CLEAN, ...ALL_PERT, "out", "capq1", "capq3", "thread"],
      p: [] }
  ];

  function scene(p, x, y, s) { /* schematic input image, side s */
    const g = G(p, { transform: "translate(" + x + "," + y + ") scale(" + s / 100 + ")" });
    R(g, 0, 0, 100, 100, "#e4ebe4", { rx: 4 });
    R(g, 0, 58, 100, 42, "#b9d3c4");
    E("ellipse", { cx: 33, cy: 66, rx: 20, ry: 11, style: "fill:#c99a6b" }, g);
    E("circle", { cx: 52, cy: 53, r: 9, style: "fill:#c99a6b" }, g);
    [20, 28, 40, 47].forEach(a => R(g, a, 72, 4, 14, "#c99a6b"));
    E("circle", { cx: 79, cy: 70, r: 8, style: "fill:#e8e2d0" }, g);
    return g;
  }

  function buildDiagram(svg, S) {
    const base = G(svg);
    S.edge = {}; S.node = {};
    for (const k in EDGES) {
      const [d, col] = EDGES[k];
      const g = G(base);
      const path = L(g, d, col, k === "thread" ? 3.5 : 2.5);
      S.edge[k] = { g, path };
    }
    S.packets = G(base);
    const box = (k, color, title, sub, tsize) => {
      const [x, y, w, h] = NODES[k];
      const g = G(base);
      R(g, x, y, w, h, C.panel, { rx: 14, style: "fill:var(--panel);stroke:" + color + ";stroke-width:2.5" });
      T(g, x + w / 2, y + (sub ? h / 2 - 5 : h / 2 + 8), title, tsize || 22, color === C.line ? C.text : color, { a: "middle", w: 600 });
      if (sub) T(g, x + w / 2, y + h / 2 + 24, sub, 18, C.muted, { a: "middle" });
      S.node[k] = g;
      return g;
    };
    const ig = G(base);
    scene(ig, 8, 292, 96);
    T(ig, 6, 412, "image v", 18, C.muted);
    S.node.img = ig;
    box("cap", C.cap, "caption c", "from image only");
    box("Ec", C.line, "ViT encoder E", "F : 576×1024", 20);
    box("q1", C.clean, "Q1 re-weight", "over-emphasis?");
    box("q2", C.noise, "Q2 subtract", "sees nothing?");
    box("pjc", C.line, "proj.");
    box("llmc", C.line, "LLM", "LLaVA-1.5");
    box("q3", C.pert, "Q3 perturb δ", "when disturbed?");
    box("Ep", C.line, "ViT encoder E", "same weights", 20);
    box("pjp", C.line, "proj.");
    box("llmp", C.line, "LLM", "same weights");
    box("con", C.text, "contrast", "+ mask");
    box("ans", C.line, "Yes/No", null, 20);
    const lab = G(base);
    T(lab, 182, 30, "CLEAN branch", 18, C.clean, { w: 600 });
    T(lab, 182, 640, "PERTURBED branch", 18, C.pert, { w: 600 });
    T(lab, 1266, 205, "z_{clean}", 26, C.clean, { f: "serif" });
    T(lab, 1266, 485, "z_{pert}", 26, C.pert, { f: "serif" });
    T(lab, 1064, 42, "same question + history", 18, C.muted, { a: "middle" });
    T(lab, 1064, 636, "same question + history", 18, C.muted, { a: "middle" });
    S.labels = lab;
    S.vanLabel = G(base);
    T(S.vanLabel, 640, 215, "Vanilla: one pass, then sample", 34, C.van, { a: "middle", f: "serif" });
    T(S.vanLabel, 640, 255, "E → projector → LLM → softmax(z) → token", 22, C.muted, { a: "middle", f: "mono" });
    S.wedge = E("path", { d: "M0,0", style: "stroke:none" }, svg);
  }

  /* ---------- lenses (zoomed modules) ---------- */
  function lensFrame(svg, x, y, w, h, color, title, note) {
    const g = G(svg);
    R(g, x, y, w, h, C.panel, { rx: 18, style: "fill:var(--panel);stroke:" + color + ";stroke-width:2" });
    T(g, x + 26, y + 36, title, 28, color, { f: "serif" });
    if (note) T(g, x + w - 24, y + 34, note, 18, C.muted, { a: "end" });
    return { g, box: [x, y, w, h], color };
  }

  /* Q1: patch grid, links, gain rule */
  function lensQ1(svg) {
    const lf = lensFrame(svg, 10, 216, 1420, 432, C.clean, "Q1 · What do you over-emphasise?  →  token re-weighting",
      "schematic · 8×8 shown (real 24×24 = 576)");
    const g = lf.g, N = 8, cs = 30, gy = 296;
    const blob = (c, r, cx, cy, s) => Math.exp(-((c - cx) ** 2 + (r - cy) ** 2) / (2 * s * s));
    let n = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++)
      n.push(Math.max(blob(c, r, 2.4, 5.1, 1.7), 0.97 * blob(c, r, 6.1, 5.2, 1.25)) + 0.08 * rnd(r * 8 + c));
    const mn = Math.min(...n), mx = Math.max(...n);
    n = n.map(v => (v - mn) / (mx - mn));
    const W = n.map(v => { const q = Math.pow(v, P.gainGamma); return q <= P.gainCut ? 0 : q; });

    T(g, 36, 282, "caption tokens c_{j}", 18, C.cap, { w: 600 });
    const toks = [["dog", 1], ["ball", 1], ["grass", 1], ["a", 0], ["with", 0]];
    const chips = toks.map((tk, i) => {
      const cg = G(g), y = gy + i * 44;
      R(cg, 36, y, 100, 32, C.bg, { rx: 8, style: "fill:var(--bg);stroke:var(--cap);stroke-width:1.5" });
      T(cg, 86, y + 23, tk[0], 20, C.cap, { a: "middle" });
      const mark = T(cg, 146, y + 23, tk[1] ? "keep" : "drop", 18, tk[1] ? C.clean : C.muted);
      return { cg, mark, keep: tk[1], y };
    });
    T(g, 36, 536, "keep if max_{i} M_{ij} > " + P.capThreshold, 18, C.muted);

    const grid = (x, label) => {
      T(g, x, 282, label, 18, C.text, { w: 600 });
      scene(g, x, gy, N * cs);
      const cells = [];
      for (let i = 0; i < N * N; i++)
        cells.push(R(g, x + (i % N) * cs, gy + Math.floor(i / N) * cs, cs - 1, cs - 1, C.clean, { rx: 3 }));
      return cells;
    };
    const A = grid(310, "n = minmax( max_{j∈kept} M_{ij} )");
    const links = G(g);
    const tgt = [[0, 2, 5], [0, 3, 4], [1, 6, 5], [2, 1, 7], [2, 4, 7]];
    const lines = tgt.map(([ti, c, r]) => L(links, "M198," + (chips[ti].y + 16) + " C260," + (chips[ti].y + 16) + " 260," +
      (gy + r * cs + 15) + " " + (310 + c * cs + 15) + "," + (gy + r * cs + 15), C.cap, 2));

    /* gain rule plot */
    const px = 640, py = 512, pw = 300, ph = 200;
    const X = v => px + v * pw, Y = v => py - v * ph;
    T(g, px - 20, 282, "gain rule  w(n)", 18, C.text, { w: 600 });
    L(g, "M" + px + "," + Y(1.05) + " V" + py + " H" + X(1.02), C.muted, 1.5);
    let d = "";
    for (let i = 0; i <= 40; i++) d += (i ? "L" : "M") + X(i / 40) + "," + Y(Math.pow(i / 40, 3));
    L(g, d, C.muted, 1.5, { "stroke-dasharray": "4 5" });
    const cut = Math.cbrt(P.gainCut);
    L(g, "M" + px + "," + Y(P.gainCut) + " H" + X(1), C.pert, 1.5, { "stroke-dasharray": "6 5" });
    T(g, px + 4, Y(P.gainCut) - 7, "≤ 0.5 → 0", 18, C.pert);
    let d2 = "M" + px + "," + py + " H" + X(cut) + " M" + X(cut) + "," + Y(0.5);
    for (let i = 1; i <= 12; i++) { const v = lerp(cut, 1, i / 12); d2 += " L" + X(v) + "," + Y(v ** 3); }
    const rule = L(g, d2, C.clean, 3.5);
    T(g, X(cut), py + 22, "0.79", 18, C.clean, { a: "middle" });
    T(g, px, py + 22, "0", 18, C.muted, { a: "middle" });
    T(g, X(1) + 6, py + 22, "1", 18, C.muted);
    T(g, X(0.3), py + 22, "n →", 18, C.muted);
    const dots = n.map(() => E("circle", { r: 4, style: "fill:var(--clean)" }, g));

    const Bc = grid(1070, "boosted tokens  F_{i}(1 + W_{i})");
    T(g, 1326, 380, "×1.5 – 2", 24, C.clean, { w: 700 });
    T(g, 1326, 406, "kept", 18, C.muted);
    T(g, 1326, 452, "×1", 24, C.muted, { w: 700 });
    T(g, 1326, 478, "rest", 18, C.muted);
    T(g, 575, 424, "→", 34, C.muted);
    T(g, 1005, 424, "→", 34, C.muted);

    T(g, 36, 578, "M_{ij} = cos( maxpool_{768}(F_{i}), c_{j} ) : 1024-d patches are pooled to the CLIP text width", 20, C.muted);
    T(g, 36, 614, "W_{i} = n_{i}^{3} if n_{i}^{3} > 0.5, else 0", 28, C.text, { f: "serif" });
    badge(g, 790, 593, "code adds: threshold 0.011, cube, cut 0.5 (paper: norm only)", C.cap, 610);

    lf.render = t => {
      chips.forEach((c, i) => {
        op(c.cg, seg(t, 0.02 * i, 0.12 + 0.02 * i) * (c.keep ? 1 : 1 - 0.6 * seg(t, 0.2, 0.3)));
        op(c.mark, seg(t, 0.18, 0.26));
      });
      lines.forEach((l, i) => {
        const len = 420, k = seg(t, 0.25 + i * 0.02, 0.42 + i * 0.02);
        l.style.strokeDasharray = len; l.style.strokeDashoffset = len * (1 - k);
        op(l, k * (1 - 0.6 * seg(t, 0.6, 0.75)));
      });
      const heat = seg(t, 0.38, 0.55), thr = seg(t, 0.72, 0.86), out = seg(t, 0.84, 1);
      A.forEach((c, i) => op(c, 0.9 * n[i] * heat));
      op(rule, seg(t, 0.55, 0.68));
      dots.forEach((c, i) => {
        const up = seg(t, 0.56, 0.72), v = n[i];
        c.setAttribute("cx", X(v));
        c.setAttribute("cy", lerp(lerp(py, Y(v ** 3), up), Y(W[i]), thr));
        c.style.fill = thr > 0.5 && !W[i] ? "var(--muted)" : "var(--clean)";
        op(c, seg(t, 0.5, 0.58));
      });
      Bc.forEach((c, i) => {
        c.style.fill = W[i] ? "var(--clean)" : "var(--bg)";
        c.style.stroke = W[i] ? "var(--text)" : "none";
        op(c, (W[i] ? 0.45 + 0.4 * W[i] : 0.3) * out);
      });
    };
    return lf;
  }

  /* Q2: 32 noise images -> mean B -> subtract */
  function lensQ2(svg) {
    const lf = lensFrame(svg, 10, 216, 1420, 432, C.noise, "Q2 · What do you report when there is nothing to see?  →  noise subtraction",
      "schematic values");
    const g = lf.g;
    const noiseTile = (p, seed, s) => {
      const tg = G(p);
      for (let i = 0; i < 16; i++) {
        const v = Math.round(40 + 190 * rnd(seed * 17 + i));
        R(tg, (i % 4) * s / 4, Math.floor(i / 4) * s / 4, s / 4 + 0.5, s / 4 + 0.5, "rgb(" + v + "," + v + "," + (v + 20) + ")");
      }
      return tg;
    };
    T(g, 36, 282, P.K + " noise images  n_{k}", 18, C.text, { w: 600 });
    const home = i => [36 + (i % 8) * 50, 296 + Math.floor(i / 8) * 50];
    const fly = [];
    for (let i = 0; i < P.K; i++) {
      const [x, y] = home(i);
      noiseTile(g, i + 1, 42).setAttribute("transform", "translate(" + x + "," + y + ")");
      const f = noiseTile(g, i + 1, 42);
      fly.push(f);
    }
    T(g, 448, 400, "E( )", 22, C.muted);
    T(g, 456, 428, "→", 34, C.muted);
    const Bg = G(g);
    R(Bg, 512, 346, 104, 104, C.noise, { rx: 12 });
    T(Bg, 564, 414, "B", 48, C.bg, { a: "middle", f: "serif", w: 700 });
    T(Bg, 564, 476, "mean feature", 18, C.noise, { a: "middle" });

    const F = [1.1, 0.5, -0.4, 0.9, 0.3, -0.7], Bv = [3, 1, -1, 4, 0, -2];
    const chart = (x, vals, color, label) => {
      const cg = G(g);
      T(cg, x + 90, 282, label, 22, color, { a: "middle", f: "serif" });
      L(cg, "M" + x + ",410 h182", C.muted, 1.5);
      const bars = vals.map((v, i) => R(cg, x + 4 + i * 30, 410, 22, 0, color, { rx: 3 }));
      return { cg, set: k => bars.forEach((b, i) => {
        const h = Math.abs(vals[i] * k) * 80;
        b.setAttribute("height", h); b.setAttribute("y", vals[i] >= 0 ? 410 - h : 410);
      }) };
    };
    const c1 = chart(680, F, C.clean, "F_{i}(1 + W_{i})");
    const c2 = chart(940, Bv.map(v => v * P.biasWeight), C.noise, "0.1 · B_{i}");
    const c3 = chart(1200, F.map((v, i) => v - P.biasWeight * Bv[i]), C.text, "F̃_{i}");
    T(g, 901, 420, "−", 40, C.muted, { a: "middle" });
    T(g, 1161, 420, "=", 40, C.muted, { a: "middle" });
    T(g, 680, 520, "one patch token, 6 of its 1024 channels", 18, C.muted);

    T(g, 36, 528, "n_{k} = torch.rand, uniform [0,1], fed as is", 18, C.muted);
    T(g, 36, 554, "computed once per process, then cached", 18, C.muted);
    T(g, 36, 614, "F̃ = F ⊙ (1 + W) − 0.1 · B,   B = (1/32) Σ_{k} E(n_{k})", 32, C.text, { f: "serif" });
    badge(g, 940, 593, "paper Eq. 9 subtracts 1·B · code subtracts 0.1·B", C.noise, 470);

    lf.render = t => {
      fly.forEach((f, i) => {
        const [x, y] = home(i), k = seg(t, 0.12 + 0.006 * i, 0.4 + 0.006 * i);
        f.setAttribute("transform", "translate(" + lerp(x, 543, k) + "," + lerp(y, 377, k) + ")");
        op(f, k > 0 && k < 1 ? 1 : 0);
      });
      op(Bg, seg(t, 0.35, 0.6));
      op(c1.cg, seg(t, 0, 0.15)); c1.set(seg(t, 0, 0.25));
      op(c2.cg, seg(t, 0.55, 0.68)); c2.set(seg(t, 0.55, 0.75));
      op(c3.cg, seg(t, 0.76, 0.88)); c3.set(seg(t, 0.76, 1));
    };
    return lf;
  }

  /* caption appended to the clean prompt */
  function lensCap(svg) {
    const lf = lensFrame(svg, 10, 216, 1420, 432, C.cap, "Also in the released code: the caption enters the LLM prompt",
      "tokens: schematic");
    const g = lf.g;
    badge(g, 36, 270, "IN CODE · NOT IN THE PAPER’S EQUATIONS (Eq. 10)", "var(--pop)", 500);
    const block = (x, y, w, color, str) => {
      const b = G(g);
      R(b, x, y, w, 62, C.bg, { rx: 10, style: "fill:var(--bg);stroke:" + color + ";stroke-width:2.5" });
      T(b, x + w / 2, y + 39, str, 22, color, { a: "middle", w: 600 });
      return b;
    };
    T(g, 36, 364, "clean prompt", 22, C.clean, { w: 600 });
    T(g, 36, 464, "perturbed prompt", 22, C.pert, { w: 600 });
    block(240, 325, 330, C.clean, "576 image tokens");
    block(1176, 325, 230, C.muted, "question");
    block(240, 425, 330, C.pert, "576 image tokens");
    block(584, 425, 230, C.muted, "question");
    T(g, 838, 464, "no caption, no Q1, no Q2", 22, C.pert);
    const words = ["A", "dog", "plays", "with", "a", "ball", "."];
    const chips = words.map((w, i) => block(584 + i * 84, 325, 76, C.cap, w));
    T(g, 36, 534, "LLaMA embeddings of caption spans, taken at the positions CLIP kept (mapped proportionally)", 22, C.text);
    T(g, 36, 574, "inserted right after the image features, before the question", 22, C.muted);
    T(g, 36, 620, "Keep an eye on this amber token. It comes back.", 28, C.cap, { f: "serif" });
    lf.render = t => chips.forEach((c, i) => {
      const k = seg(t, 0.1 + i * 0.07, 0.45 + i * 0.07);
      c.setAttribute("transform", "translate(0," + lerp(22, 0, k) + ")");
      op(c, seg(t, 0.05 + i * 0.07, 0.15 + i * 0.07));
    });
    return lf;
  }

  /* Q3: optimise delta */
  function lensQ3(svg) {
    const lf = lensFrame(svg, 10, 0, 1420, 446, C.pert, "Q3 · What changes when I disturb you?  →  attack the image, not the model",
      "schematic");
    const g = lf.g;
    scene(g, 36, 66, 200);
    T(g, 136, 292, "v", 24, C.text, { a: "middle", f: "serif" });
    T(g, 265, 176, "→", 34, C.muted, { a: "middle" });
    scene(g, 294, 66, 200);
    const nz = G(g);
    for (let i = 0; i < 400; i++)
      R(nz, 294 + (i % 20) * 10, 66 + Math.floor(i / 20) * 10, 10, 10,
        "rgb(" + [1, 2, 3].map(k => rnd(i * 3 + k) > 0.5 ? 235 : 20).join(",") + ")");
    T(g, 394, 292, "v + c·δ  (c = " + P.c + ")", 24, C.pert, { a: "middle", f: "serif" });

    const loopText = ["CLIP logit(v + cδ, caption)", "∇_{δ} of that loss", "Adam step, lr = " + P.lr, "clip  |δ| ≤ ε = " + P.eps];
    const boxes = loopText.map((s, i) => {
      const y = 66 + i * 60;
      const r = R(g, 540, y, 290, 42, C.bg, { rx: 9, style: "fill:var(--bg);stroke:var(--line);stroke-width:2" });
      T(g, 685, y + 28, s, 20, C.text, { a: "middle" });
      if (i < 3) T(g, 685, y + 58, "↓", 18, C.muted, { a: "middle" });
      return r;
    });
    L(g, "M830,267 H852 V87 H834", C.pert, 2.5, { class: "flow" });
    L(g, "M842,81 L832,87 L842,93", C.pert, 2.5);

    const X = k => 920 + k * 15.5, Y = v => 252 - v * 6.4;
    L(g, "M920,70 V270 H1395", C.muted, 1.5);
    L(g, "M920," + Y(0) + " H1395", C.pert, 1.5, { "stroke-dasharray": "6 6" });
    T(g, 932, 86, "CLIP image–caption logit", 18, C.muted);
    T(g, 1395, Y(0) - 8, "stop early if < 0", 18, C.pert, { a: "end" });
    T(g, 1395, 294, "≤ " + P.steps + " steps", 18, C.muted, { a: "end" });
    const loss = k => 4 + 21 * Math.exp(-k / 4) + 1.2 * (rnd(k + 5) - 0.5) * (k > 0);
    let d = "";
    for (let k = 0; k <= P.steps; k++) d += (k ? "L" : "M") + X(k) + "," + Y(loss(k));
    const curve = L(g, d, C.pert, 3.5);
    const dot = E("circle", { r: 7, style: "fill:var(--pert)" }, g);
    const counter = T(g, 920, 294, "", 18, C.text, { f: "mono" });

    T(g, 36, 328, "Model weights frozen: only δ is optimised. Perturbed branch: no re-weighting, no noise subtraction, no caption tokens.", 20, C.text);
    R(g, 36, 344, 1368, 88, C.bg, { rx: 12, style: "fill:var(--bg);stroke:var(--pert);stroke-width:1.5;stroke-dasharray:7 5" });
    T(g, 54, 376, "FROM CODE, NOT MEASURED", 18, "var(--pop)", { w: 700 });
    T(g, 334, 377, "|c·δ| may reach 12 × 0.14 = 1.68 CLIP-σ ≈ 0.45 of the pixel range: not a “small” perturbation", 22, C.text);
    T(g, 334, 414, "Adam’s 1st step is ≈ lr = 0.14 = ε, so δ can hit the bound at once   (paper states lr = 0.02)", 22, C.text);

    lf.render = t => {
      const k = Math.round(P.steps * seg(t, 0.12, 0.92));
      const on = t > 0.1 && t < 0.93 ? Math.floor(t * 30) % 4 : -1;
      boxes.forEach((b, i) => { b.style.stroke = i === on ? "var(--pert)" : "var(--line)"; });
      const len = curve.getTotalLength ? curve.getTotalLength() : 900;
      curve.style.strokeDasharray = len;
      curve.style.strokeDashoffset = len * (1 - k / P.steps);
      dot.setAttribute("cx", X(k)); dot.setAttribute("cy", Y(loss(k)));
      counter.textContent = "step " + k;
      op(nz, 0.5 * clamp(k / 2));
    };
    return lf;
  }

  /* contrastive decoding with toy logits */
  function lensDec(svg) {
    const lf = lensFrame(svg, 10, 190, 1160, 310, C.text, "Contrastive decoding + plausibility mask",
      "schematic logits · object absent");
    const g = lf.g, a = P.alpha;
    const rows = [["Yes", 5.0, 6.0], ["No", 4.6, 4.0], ["The", 2.0, -2.0]];
    const zc = rows.map(r => r[1]), top = Math.max(...zc), cut = top + Math.log(P.beta);
    const z = rows.map(r => (1 + a) * r[1] - a * r[2]);
    const keep = rows.map(r => r[1] >= cut);
    const exps = z.map((v, i) => keep[i] ? Math.exp(v) : 0), sum = exps.reduce((s, v) => s + v, 0);
    const prob = exps.map(v => v / sum);
    const f1 = v => (v < 0 ? "−" : "") + Math.abs(v).toFixed(1);
    T(g, 140, 262, "z_{clean}", 22, C.clean, { f: "serif" });
    T(g, 420, 262, "z_{pert}", 22, C.pert, { f: "serif" });
    T(g, 690, 262, "z = 3·z_{clean} − 2·z_{pert}", 22, C.text, { f: "serif" });
    T(g, 1068, 262, "p(token)", 20, C.text);
    const objs = rows.map((r, i) => {
      const y = 280 + i * 56;
      T(g, 40, y + 22, r[0], 26, C.text, { w: 600 });
      const b1 = R(g, 140, y, 0, 26, C.clean, { rx: 4 });
      const t1 = T(g, 140 + r[1] * 30 + 8, y + 21, f1(r[1]), 20, C.clean, { f: "mono" });
      const b2 = R(g, 462, y, 0, 26, C.pert, { rx: 4 });
      const t2 = T(g, 462 + Math.max(0, r[2]) * 24 + 8, y + 21, f1(r[2]), 20, C.pert, { f: "mono" });
      const b3 = R(g, 690, y, 0, 26, keep[i] ? C.text : C.muted, { rx: 4 });
      const t3 = T(g, 690 + z[i] * 24 + 10, y + 21, f1(z[i]), 22, C.text, { f: "mono", w: 700 });
      const sum3 = T(g, 700, y + 46, "3×" + f1(r[1]) + " − 2×" + (r[2] < 0 ? "(" + f1(r[2]) + ")" : f1(r[2])), 18, C.muted, { f: "mono" });
      const pt = T(g, 1068, y + 22, keep[i] ? Math.round(100 * prob[i]) + " %" : "0", 26, i === 1 ? C.clean : C.muted, { w: 700 });
      let masked = null;
      if (!keep[i]) {
        masked = G(g);
        L(masked, "M686," + (y + 13) + " H" + (690 + z[i] * 24 + 70), C.pert, 4);
        T(masked, 890, y + 46, "→ masked: −∞", 20, C.pert, { w: 700 });
      }
      return { b1, t1, b2, t2, b3, t3, sum3, pt, masked, r, z: z[i] };
    });
    const cx = 140 + cut * 30;
    const cg = G(g);
    L(cg, "M" + cx + ",272 V424", C.cap, 2.5, { "stroke-dasharray": "6 5" });
    T(cg, cx - 8, 444, "cut " + cut.toFixed(2), 18, C.cap, { a: "end" });
    T(g, 40, 484, "keep only if z_{clean} ≥ max z_{clean} + ln " + P.beta + " = " + f1(top) + " − " + (-Math.log(P.beta)).toFixed(2) +
      " = " + cut.toFixed(2) + ",  then sample softmax(z)", 22, C.cap);
    lf.render = t => objs.forEach(o => {
      const k1 = seg(t, 0.02, 0.2), k2 = seg(t, 0.2, 0.4), k3 = seg(t, 0.45, 0.65), m = seg(t, 0.7, 0.82);
      o.b1.setAttribute("width", o.r[1] * 30 * k1); op(o.t1, k1);
      const w2 = Math.abs(o.r[2]) * 24 * k2;
      o.b2.setAttribute("width", w2); o.b2.setAttribute("x", o.r[2] < 0 ? 462 - w2 : 462); op(o.t2, k2);
      o.b3.setAttribute("width", o.z * 24 * k3); op(o.t3, k3); op(o.sum3, k3);
      if (o.masked) { op(o.masked, m); op(o.b3, 1 - 0.7 * m); }
      op(cg, m);
      op(o.pt, seg(t, 0.84, 1));
    });
    return lf;
  }

  /* step 7: the whole method on one page, built in reading order */
  function overview(svg) {
    const g = G(svg, { class: "ov" });
    R(g, -10, -12, 1460, 672, C.bg);
    const part = d => G(g, { class: "p", style: "animation-delay:" + d + "s" });
    const txt = (p, x, y, s, size, fill, o) => T(p, x, y, s, size, fill, o);
    const card = (p, x, y, w, h, color, title, lines) => {
      R(p, x, y, w, h, C.panel, { rx: 13, style: "fill:var(--panel);stroke:" + color + ";stroke-width:2" });
      const top = y + (h - (30 + lines.length * 22)) / 2 + 22;
      txt(p, x + w / 2, top, title, 22, color === C.line ? C.text : color, { a: "middle", w: 700 });
      lines.forEach((l, i) => txt(p, x + w / 2, top + 28 + i * 22, l, 17, C.muted, { a: "middle" }));
    };
    const arrow = (p, d, color, head) => {
      L(p, d, color, 2.5, { class: "flow" });
      const [x, y, dir] = head;
      E("path", { d: dir === "d" ? "M" + (x - 6) + "," + (y - 9) + " L" + x + "," + y + " L" + (x + 6) + "," + (y - 9) + " Z"
        : "M" + (x - 9) + "," + (y - 6) + " L" + x + "," + y + " L" + (x - 9) + "," + (y + 6) + " Z", style: "fill:" + color }, p);
    };

    const a = part(0);
    txt(a, 0, 8, "Preliminary pass: one naive caption per image", 21, C.cap, { w: 700 });
    scene(a, 0, 26, 84);
    arrow(a, "M94,68 H131", C.cap, [132, 68]);
    card(a, 133, 26, 277, 84, C.cap, "Vanilla LLaVA", ["“Please describe this image”"]);
    arrow(part(.25), "M410,68 H450", C.cap, [451, 68]);
    card(part(.3), 452, 26, 340, 84, C.cap, "Naive caption", ["“A dog with a ball” (example)"]);
    arrow(part(.55), "M792,68 H831", C.cap, [832, 68]);
    card(part(.6), 833, 26, 274, 84, C.cap, "CLIP text encoder", ["Encodes the caption"]);
    arrow(part(.85), "M1107,68 H1144", C.cap, [1145, 68]);
    card(part(.9), 1146, 26, 294, 84, C.cap, "Caption tokens", ["Compare with visual tokens"]);
    const guide = part(1.15);
    arrow(guide, "M1293,110 V128 H396 V178", C.cap, [396, 179, "d"]);
    txt(guide, 846, 148, "Semantic guide to the visual features, not ground truth", 17, C.cap, { a: "middle" });

    const c = part(1.4);
    txt(c, 0, 168, "CLEAN branch", 18, C.clean, { w: 700 });
    card(c, 0, 180, 203, 106, C.line, "Encode image", ["Original image", "576 tokens × 1,024-d"]);
    arrow(c, "M203,233 H241", C.clean, [242, 233]);
    card(part(1.65), 243, 180, 306, 106, C.clean, "Q1  Re-weight", ["Match caption tokens", "Boost the strongest patches"]);
    arrow(part(1.85), "M549,233 H583", C.clean, [584, 233]);
    card(part(1.9), 585, 180, 276, 106, C.noise, "Q2  Subtract", ["Subtract average noise", "features from visual tokens"]);
    arrow(part(2.1), "M861,233 H895", C.clean, [896, 233]);
    const llm = part(2.15);
    card(llm, 897, 180, 192, 106, C.clean, "Proj. + LLM", ["Corrected logits", "Same question"]);
    arrow(llm, "M1089,233 H1155", C.clean, [1156, 233]);

    const band = part(2.4);
    R(band, 0, 306, 1089, 42, "#efe4cc", { rx: 9, class: "band", style: "fill:#efe4cc;stroke:var(--cap)" });
    txt(band, 18, 333, "Released code: selected caption embeddings also enter the clean LLM input", 19, C.cap);

    const q = part(2.7);
    txt(q, 0, 378, "PERTURBED branch", 18, C.pert, { w: 700 });
    card(q, 0, 392, 203, 104, C.line, "Image + caption", ["Same initial image", "and naive caption"]);
    arrow(q, "M203,444 H241", C.pert, [242, 444]);
    card(part(2.95), 243, 392, 306, 104, C.pert, "Q3  Perturb image", ["Optimize a disturbance", "Reduce CLIP caption match"]);
    arrow(part(3.15), "M549,444 H583", C.pert, [584, 444]);
    card(part(3.2), 585, 392, 276, 104, C.line, "Visual encoder", ["Attacked image", "features, same weights"]);
    arrow(part(3.4), "M861,444 H895", C.pert, [896, 444]);
    const llm2 = part(3.45);
    card(llm2, 897, 392, 192, 104, C.pert, "Proj. + LLM", ["Perturbed logits", "Same question"]);
    arrow(llm2, "M1089,444 H1155", C.pert, [1156, 444]);

    const d = part(3.7);
    R(d, 1157, 180, 283, 316, C.panel, { rx: 13, style: "fill:var(--panel);stroke:var(--text);stroke-width:2.5" });
    txt(d, 1298, 214, "Contrastive decoding", 22, C.text, { a: "middle", w: 700 });
    txt(d, 1298, 243, "clean vs perturbed logits", 17, C.muted, { a: "middle" });
    L(d, "M1178,262 H1418", C.line, 1.5);
    txt(d, 1298, 296, "3 × clean − 2 × perturbed", 22, C.text, { a: "middle", f: "serif" });
    txt(d, 1298, 326, "Keep plausible clean tokens", 17, C.muted, { a: "middle" });
    txt(d, 1298, 350, "p ≥ 0.35 × max clean p", 17, C.muted, { a: "middle" });
    L(d, "M1178,376 H1418", C.line, 1.5);
    const ans = part(4.1);
    R(ans, 1184, 402, 230, 68, "#e2efe8", { rx: 10, class: "ans", style: "fill:#e2efe8;stroke:var(--clean)" });
    txt(ans, 1299, 428, "Final answer", 17, C.muted, { a: "middle" });
    txt(ans, 1299, 456, "Yes / No", 24, C.clean, { a: "middle", w: 700 });

    const note = (x, w, color, title, delay) => {
      const p = part(delay);
      R(p, x, 514, w, 136, C.panel, { rx: 12, style: "fill:var(--panel);stroke:" + color + ";stroke-width:1.5" });
      txt(p, x + 18, 541, title, 19, color, { w: 700 });
      return p;
    };
    const n1 = note(0, 468, C.clean, "Q1  Normalized best caption match (n)", 4.3);
    txt(n1, 18, 567, "Gain = 1 + n^{3} if n^{3} > 0.5; else 1", 17);
    [["Dog", 0.95, "1.86×", C.clean, 596], ["Grass", 0.40, "1.00×", C.van, 626]].forEach(r => {
      txt(n1, 18, r[4], r[0] + "   n = " + r[1].toFixed(2), 17);
      R(n1, 170, r[4] - 12, 186, 13, "var(--line)", { rx: 4 });
      R(n1, 170, r[4] - 12, 186 * r[1], 13, r[3], { rx: 4, class: "gbar" });
      txt(n1, 440, r[4], r[2], 19, r[3], { a: "end", w: 700 });
    });
    const n2 = note(487, 468, C.noise, "Q2  Estimate the default features", 4.5);
    ["Average the encoder outputs on 32 noise images.", "Corrected features = re-weighted features",
     "− 0.1 × noise-feature mean (released code)"].forEach((l, i) => txt(n2, 505, 570 + i * 27, l, 17));
    const n3 = note(973, 467, C.pert, "Q3  Expose unreliable features", 4.7);
    ["Adam reduces caption similarity (30 steps).", "Released: image + 12 × delta, abs(delta) <= 0.14."]
      .forEach((l, i) => txt(n3, 991, 570 + i * 27, l, 17));
    txt(n3, 991, 624, "Bound permits large changes; size unmeasured.", 17, C.muted);
    return g;
  }

  /* ---------- animation ---------- */
  const DUR = [0, 0, 7000, 5500, 3500, 6500, 6000, 0];
  const LENS = { 2: "q1", 3: "q2", 4: "cap", 5: "q3", 6: "dec" };

  function packetLoop(el, S) {
    cancelAnimationFrame(S.praf);
    S.packets.textContent = "";
    if (document.body.classList.contains("print")) return;
    const list = [];
    VIEW[S.step].p.forEach(k => {
      const path = S.edge[k].path, len = path.getTotalLength();
      const count = Math.max(1, Math.round(len / 130));
      for (let i = 0; i < count; i++)
        list.push({ path, len, off: i / count, c: E("circle", { r: 5, style: "fill:" + EDGES[k][1] }, S.packets) });
    });
    const tick = now => {
      if (!el.classList.contains("active")) return;
      list.forEach(q => {
        const pt = q.path.getPointAtLength((now * 0.11 + q.off * q.len) % q.len);
        q.c.setAttribute("cx", pt.x); q.c.setAttribute("cy", pt.y);
      });
      S.praf = requestAnimationFrame(tick);
    };
    S.praf = requestAnimationFrame(tick);
  }

  function wedgePath(node, box) {
    const [x, y, w, h] = NODES[node], [bx, by, bw, bh] = box;
    if (node === "con") return "M" + x + "," + y + " L" + (bx + bw) + "," + by + " V" + (by + bh) + " L" + x + "," + (y + h) + " Z";
    const down = by > y;
    const ny = down ? y + h : y, ly = down ? by : by + bh;
    const a = Math.max(bx + 20, x - 180), b = Math.min(bx + bw - 20, x + w + 180);
    return "M" + x + "," + ny + " H" + (x + w) + " L" + b + "," + ly + " H" + a + " Z";
  }

  function onStep(el, step, instant) {
    const S = el._s4;
    S.step = step;
    cancelAnimationFrame(S.raf);
    const v = VIEW[step], fin = step === 7;
    for (const k in S.node) {
      const g = S.node[k], on = v.n.includes(k), zoom = v.z === k;
      const [x, y, w, h] = NODES[k], s = zoom ? 1.1 : 1;
      g.style.transition = S.edge.van.g.style.transition = instant ? "none" : "opacity .5s, transform .5s";
      g.style.transformOrigin = (x + w / 2) + "px " + (y + h / 2) + "px";
      g.style.transform = "scale(" + s + ")";
      g.style.filter = zoom ? "drop-shadow(0 0 10px rgba(47,58,56,.28))" : "none";
      op(g, on ? 1 : step === 1 && (k === "q1" || k === "q2") ? 0.08 : 0.2);
    }
    for (const k in S.edge) {
      const g = S.edge[k].g, on = v.e.includes(k);
      g.style.transition = instant ? "none" : "opacity .5s";
      const hidden = (k === "van" && step !== 1) || (k === "thread" && step < 4);
      op(g, hidden ? 0 : on ? 1 : k === "thread" ? 0.3 : 0.15);
    }
    op(S.labels, step === 1 ? 0.25 : 1);
    op(S.vanLabel, step === 1 ? 1 : 0);
    S.eq.style.display = fin ? "" : "none";
    S.eq.classList.toggle("on", fin && !instant);

    const key = LENS[step];
    for (const k in S.lens) S.lens[k].g.style.display = k === key ? "" : "none";
    const lf = key && S.lens[key];
    if (lf) {
      S.wedge.setAttribute("d", wedgePath(v.z, lf.box));
      S.wedge.style.fill = lf.color;
      const [nx, ny, nw, nh] = NODES[v.z], ox = nx + nw / 2, oy = ny + nh / 2;
      const draw = (t, zk) => {
        const s = lerp(0.12, 1, zk);
        lf.g.setAttribute("transform", "translate(" + ox * (1 - s) + "," + oy * (1 - s) + ") scale(" + s + ")");
        op(lf.g, zk);
        op(S.wedge, 0.14 * zk);
        lf.render(t);
      };
      if (instant || document.body.classList.contains("print")) draw(1, 1);
      else {
        const t0 = performance.now();
        const tick = now => {
          const ms = Math.max(0, now - t0);
          draw(clamp((ms - 350) / DUR[step]), seg(ms, 0, 600));
          if (ms < DUR[step] + 400) S.raf = requestAnimationFrame(tick);
        };
        draw(0, 0);
        S.raf = requestAnimationFrame(tick);
      }
    } else op(S.wedge, 0);
    packetLoop(el, S);
  }

  Deck.slide({
    n: 4, seconds: 120,
    kicker: "Key work · SHIELD",
    title: "Three cross-examinations, then contrast the testimonies",
    cite: "Huang et al., ICLR 2026, §3.2, Eqs. 4–16 · released code github.com/hukcc/SHIELD @0a60786 (POPE launcher settings)",
    steps: 7,
    html: "<style>#s4 .body svg{display:block;width:100%;height:100%;overflow:visible}" +
      "#s4 .ov.on .p{animation:s4-in .55s backwards} @keyframes s4-in{from{opacity:0;transform:translateY(12px)}}" +
      "#s4 .ov.on .gbar{transform-box:fill-box;transform-origin:left;animation:s4-bar 1s 4.6s cubic-bezier(.3,0,.2,1) backwards} @keyframes s4-bar{from{transform:scaleX(0)}}" +
      "#s4 .ov .band{stroke-width:1.5;animation:s4-glow 2s ease-in-out infinite} #s4 .ov .ans{stroke-width:2;animation:s4-glow 2s ease-in-out infinite}" +
      "@keyframes s4-glow{50%{stroke-width:6}}</style>" +
      "<div class='body'><svg viewBox='0 0 1440 650' id='s4-svg'></svg></div>",
    init(el) {
      const svg = el.querySelector("#s4-svg");
      const S = el._s4 = { lens: {} };
      buildDiagram(svg, S);
      T(svg, 640, 640, "drawings and toy values are illustrative, not measured", 18, C.muted, { a: "middle" });
      S.lens.q1 = lensQ1(svg);
      S.lens.q2 = lensQ2(svg);
      S.lens.cap = lensCap(svg);
      S.lens.q3 = lensQ3(svg);
      S.lens.dec = lensDec(svg);
      S.eq = overview(svg);
    },
    onStep
  });
})();
