/* Slide 2: the research landscape, ending on where SHIELD sits.
   Families: Kehkashan et al. 2026, §4 evaluation, §5 detection, §6 mitigation (SHIELD: §6.2.1).
   Placing SHIELD at inference time as well is our reading of the method. */
(function () {
  // pipeline nodes: [key, x, width, line1, line2]
  const NODES = [
    ["img", 0, 130, "image", ""],
    ["enc", 230, 220, "visual", "encoder"],
    ["pro", 540, 170, "projector", ""],
    ["llm", 800, 220, "language", "model"],
    ["dec", 1110, 170, "decoding", ""],
    ["ans", 1340, 100, "“Yes”", ""]
  ];
  // mitigation families: [key, name, strategy1, strategy2]
  const FAM = [
    ["data", "Data", "curation,", "negative sampling"],
    ["arch", "Architecture", "finer encoders,", "grounded attention"],
    ["train", "Training and RL", "preference", "optimisation"],
    ["inf", "Inference", "contrastive", "decoding"],
    ["rea", "Reasoning and verification", "external or", "iterative checks"]
  ];

  function pipeline() {
    let s = "<g class='pipe'>";
    for (let i = 0; i < NODES.length - 1; i++) {
      const a = NODES[i][1] + NODES[i][2], b = NODES[i + 1][1];
      s += "<path class='wire flow' d='M" + a + " 150 H" + b + "'/>";
      if (i > 0 && i < 4) for (let k = 0; k < 3; k++)
        s += "<rect class='tok' x='" + (a + 2) + "' y='142' width='16' height='16' rx='3' style='--d:" + (b - a - 20) + "px;animation-delay:" + (-k * 0.6) + "s'/>";
    }
    NODES.forEach(n => {
      const cx = n[1] + n[2] / 2;
      s += "<g class='node " + n[0] + "'><rect x='" + n[1] + "' y='110' width='" + n[2] + "' height='80' rx='14'/>";
      if (n[0] === "img") {
        s += "<path d='M22 175 l28 -32 l21 21 l15 -14 l28 25 z' class='art'/><circle cx='98' cy='133' r='9' class='art'/>" +
          "<text x='65' y='218' text-anchor='middle' class='small'>image</text>";
      } else if (n[4]) {
        s += "<text x='" + cx + "' y='145' text-anchor='middle'>" + n[3] + "</text><text x='" + cx + "' y='174' text-anchor='middle'>" + n[4] + "</text>";
      } else s += "<text x='" + cx + "' y='159' text-anchor='middle'>" + n[3] + "</text>";
      s += "</g>";
    });
    // the unsupported assertion and its two interacting sources
    s += "<text x='1390' y='218' text-anchor='middle' class='small pertF blink'>object absent</text>" +
      "<g class='src'>" +
      "<text x='340' y='222' text-anchor='middle' class='small pertF'>imperfect visual representation</text>" +
      "<text x='910' y='222' text-anchor='middle' class='small noiseF'>language prior</text>" +
      "<path class='inter flow' d='M482 217 H838'/>" +
      "<text x='660' y='207' text-anchor='middle' class='small mutedF'>interact</text></g>";
    return s + "</g>";
  }

  function activities() {
    const row = (y, cls, name, purpose, examples, delay) =>
      "<g class='act " + cls + "' style='animation-delay:" + delay + "s'>" +
      "<path class='tick' d='M0 " + (y - 22) + " v30'/>" +
      "<text x='18' y='" + y + "' class='head'>" + name + "</text>" +
      "<text x='232' y='" + y + "'>" + purpose + "</text>" +
      "<text x='1440' y='" + y + "' text-anchor='end' class='mutedF'>" + examples + "</text></g>";
    return "<g data-step='1' class='acts'>" +
      row(278, "ev", "Evaluation", "quantifies hallucination behaviour", "CHAIR · POPE (object level)", 0) +
      row(330, "de", "Detection", "flags potentially unsupported claims", "uncertainty · consistency · grounding", .25) +
      row(390, "mi", "Mitigation", "reduces hallucination occurrence", "", .5) +
      "</g>";
  }

  function families() {
    let s = "<g data-step='2'>";
    const x0 = 18, w = 285;
    FAM.forEach((f, i) => {
      const x = x0 + i * w;
      s += "<g class='fam " + f[0] + "' style='animation-delay:" + (i * .22) + "s'>" +
        "<path class='rule' d='M" + x + " 424 H" + (x + w - 24) + "'/>" +
        "<circle class='run' r='5' cx='" + x + "' cy='424' style='--w:" + (w - 24) + "px;animation-delay:" + (i * .5) + "s'/>" +
        "<text x='" + x + "' y='460' class='fname'>" + f[1] + "</text>" +
        "<text x='" + x + "' y='494' class='small'>" + f[2] + "</text>" +
        "<text x='" + x + "' y='520' class='small'>" + f[3] + "</text></g>";
    });
    return s + "<text x='18' y='566' class='small mutedF'>Families are complementary and can be combined.</text></g>";
  }

  function shield() {
    return "<g data-step='3' class='shield'>" +
      "<rect class='halo' x='222' y='102' width='236' height='96' rx='20'/>" +
      "<rect class='halo ours' x='1102' y='102' width='186' height='96' rx='20'/>" +
      "<path class='link draw' pathLength='1' d='M640 40 H420 C360 40 340 60 340 100'/>" +
      "<path class='link draw' pathLength='1' d='M800 40 H1120 C1180 40 1195 60 1195 100'/>" +
      "<rect class='badge' x='640' y='14' width='160' height='52' rx='26'/>" +
      "<text x='720' y='50' text-anchor='middle' class='badgeT'>SHIELD</text>" +
      "<text x='360' y='22' class='small cleanF'>review §6.2.1: visual encoders</text>" +
      "<text x='1180' y='22' text-anchor='end' class='small cleanF'>our reading: inference time</text>" +
      "<text x='720' y='92' text-anchor='middle' class='claim'>visual feature correction and contrastive decoding · <tspan class='frozen'>frozen model parameters</tspan></text>" +
      "</g>";
  }

  Deck.slide({
    n: 2, seconds: 70, steps: 3,
    kicker: "The problem · the field",
    title: "One wrong answer, several places to intervene",
    cite: "Kehkashan et al., Artificial Intelligence Review 2026 (article in press): causes §3, evaluation §4, detection §5, mitigation §6 · SHIELD: Huang et al., ICLR 2026 · pipeline schematic is ours",
    html: `
<style>
#s2 svg { position:absolute; left:80px; top:190px; overflow:visible; }
#s2 text { fill:var(--text); font:22px var(--sans); }
#s2 text.small { font-size:19px; }
#s2 text.head { font-size:25px; font-weight:600; }
#s2 text.fname { font-size:23px; font-weight:600; }
#s2 text.claim { font-size:21px; font-weight:600; fill:var(--clean); }
#s2 tspan.frozen { fill:var(--pop); }
#s2 .mutedF { fill:var(--muted); } #s2 .pertF { fill:var(--pert); } #s2 .noiseF { fill:var(--noise); } #s2 .cleanF { fill:var(--clean); }
#s2 .pipe, #s2 .shield { transition:transform .9s cubic-bezier(.6,0,.2,1), opacity .6s; }
#s2 .node rect { fill:var(--panel); stroke:var(--line); stroke-width:2.5; transition:fill .4s, stroke .4s; }
#s2 .node .art { fill:var(--muted); }
#s2 .ans rect { stroke:var(--pert); animation:s2-throb 1.6s ease-in-out infinite; }
#s2 .ans text { fill:var(--pert); font-size:28px; font-weight:700; }
#s2 .wire { stroke:var(--van); stroke-width:3; fill:none; }
#s2 .tok { fill:var(--van); animation:s2-move 1.8s linear infinite; }
@keyframes s2-move { to { transform:translateX(var(--d)); } }
@keyframes s2-throb { 50% { stroke-width:7; } }
#s2 .blink { animation:s2-blink 1.6s ease-in-out infinite; }
@keyframes s2-blink { 50% { opacity:.35; } }
#s2 .src { animation:s2-in .8s 1.1s backwards; transition:opacity .5s; }
#s2 svg[data-s="0"] .enc rect { stroke:var(--pert); }
#s2 svg[data-s="0"] .llm rect { stroke:var(--noise); }
#s2 svg[data-s="3"] .src { opacity:0; }
#s2 .inter { fill:none; stroke:var(--muted); stroke-width:2; }
#s2 .tick { stroke:var(--line); stroke-width:4; }
#s2 .mi .tick { stroke:var(--clean); stroke-width:6; }
#s2 .mi text { font-size:25px; } #s2 .mi text.head { font-size:31px; fill:var(--clean); }
#s2 .acts.on .act, #s2 [data-step="2"].on .fam { animation:s2-rise .6s backwards; }
#s2 svg[data-s="2"] .ev, #s2 svg[data-s="2"] .de, #s2 svg[data-s="3"] .ev, #s2 svg[data-s="3"] .de { opacity:.5; }
#s2 .act { transition:opacity .5s; }
@keyframes s2-in { from { opacity:0; } }
@keyframes s2-rise { from { opacity:0; transform:translateY(16px); } }
#s2 .rule { stroke:var(--line); stroke-width:3; }
#s2 .run { fill:var(--van); animation:s2-run 2.6s ease-in-out infinite; }
@keyframes s2-run { 0% { transform:translateX(0); opacity:0; } 15%,85% { opacity:1; } 100% { transform:translateX(var(--w)); opacity:0; } }
#s2 .fam { transition:opacity .6s; }
#s2 svg[data-s="3"] .fam.data, #s2 svg[data-s="3"] .fam.train, #s2 svg[data-s="3"] .fam.rea { opacity:.38; }
#s2 svg[data-s="3"] .fam.arch .rule, #s2 svg[data-s="3"] .fam.inf .rule { stroke:var(--clean); stroke-width:6; }
#s2 svg[data-s="3"] .fam.arch .run, #s2 svg[data-s="3"] .fam.inf .run { fill:var(--clean); }
#s2 svg[data-s="3"] .fam.arch text.fname, #s2 svg[data-s="3"] .fam.inf text.fname { fill:var(--clean); }
#s2 svg[data-s="3"] .enc rect, #s2 svg[data-s="3"] .dec rect { stroke:var(--clean); fill:#e2efe8; }
#s2 svg[data-s="3"] .tok { fill:var(--clean); }
#s2 .halo { fill:none; stroke:var(--clean); stroke-width:4; animation:s2-pulse 1.4s ease-in-out infinite; }
#s2 .halo.ours { stroke-dasharray:10 8; }
#s2 .link { fill:none; stroke:var(--clean); stroke-width:4; stroke-dasharray:1; }
#s2 [data-step="3"].on .draw { animation:s2-draw 1s ease backwards; }
@keyframes s2-draw { from { stroke-dashoffset:1; } }
#s2 .badge { fill:var(--clean); }
#s2 text.badgeT { fill:var(--bg); font-weight:700; font-size:28px; letter-spacing:.06em; }
@keyframes s2-pulse { 50% { stroke-width:10; stroke-opacity:.35; } }
</style>
<svg width="1440" height="640" viewBox="0 0 1440 640">${pipeline()}${activities()}${families()}${shield()}</svg>`,
    onStep(el, step, instant) {
      const svg = el.querySelector("svg"), pipe = svg.querySelector(".pipe"), sh = svg.querySelector(".shield");
      svg.dataset.s = step;
      // alone on the slide the pipeline sits in the middle, then rises to make room for the map
      const dy = step === 0 ? 150 : 0;
      [pipe, sh].forEach(g => { g.style.transition = instant ? "none" : ""; });
      pipe.style.transform = "translate(0px," + dy + "px)";
    }
  });
})();
