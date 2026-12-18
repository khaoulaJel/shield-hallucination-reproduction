/* Slide 2: why the error is ambiguous, then the review's map anchored on the same pipeline.
   Family names and section numbers: Kehkashan et al. 2026, §3-§6 (SHIELD: §6.2.1).
   Where a family sits along the pipeline is a layout summary of those sections. */
(function () {
  // pipeline nodes: [key, x, width, line1, line2]
  const NODES = [
    ["img", 0, 140, "image", ""],
    ["enc", 230, 210, "visual", "encoder"],
    ["pro", 540, 170, "projector", ""],
    ["llm", 810, 200, "LLM", ""],
    ["dec", 1090, 180, "decoding", ""],
    ["ans", 1340, 100, "“Yes”", ""]
  ];
  const DET = [["uncertainty", "§5.1"], ["consistency", "§5.2"], ["knowledge-grounded", "§5.3"], ["training-free", "§5.4"], ["model-based", "§5.5"]];
  // mitigation rows: [key, x0, x1, name, section, detail, offline]
  const MIT = [
    ["arch", 230, 1010, "Architecture", "§6.2", "finer encoders · grounded attention · alignment", false],
    ["data", 230, 1010, "Data", "§6.1", "curation · negative samples · long tail", true],
    ["train", 230, 1010, "Training + RL", "§6.3, §6.6", "RLHF · DPO · contrastive · reward models", true],
    ["inf", 810, 1270, "Inference", "§6.4", "contrastive decoding · OPERA", false],
    ["rea", 810, 1440, "Reasoning / verification", "§6.5", "step-by-step · tool checks", false]
  ];

  function pipeline() {
    let s = "<g class='pipe'>";
    for (let i = 0; i < NODES.length - 1; i++) {
      const a = NODES[i][1] + NODES[i][2], b = NODES[i + 1][1];
      s += "<path class='wire flow' d='M" + a + " 205 H" + b + "'/>";
      // feature tokens travelling to the next stage
      if (i > 0 && i < 4) for (let k = 0; k < 3; k++)
        s += "<rect class='tok tok" + k + "' x='" + (a + 2) + "' y='197' width='16' height='16' rx='3' style='--d:" + (b - a - 20) + "px;animation-delay:" + (-k * 0.6) + "s'/>";
    }
    NODES.forEach(n => {
      const cx = n[1] + n[2] / 2;
      s += "<g class='node " + n[0] + "'><rect x='" + n[1] + "' y='165' width='" + n[2] + "' height='80' rx='14'/>";
      if (n[0] === "img") {
        s += "<path d='M22 230 l30 -34 l22 22 l16 -15 l30 27 z' class='art'/><circle cx='105' cy='188' r='9' class='art'/>" +
          "<text x='70' y='272' text-anchor='middle' class='small'>image</text>";
      } else if (n[4]) {
        s += "<text x='" + cx + "' y='200' text-anchor='middle'>" + n[3] + "</text><text x='" + cx + "' y='229' text-anchor='middle'>" + n[4] + "</text>";
      } else s += "<text x='" + cx + "' y='214' text-anchor='middle'>" + n[3] + "</text>";
      s += "</g>";
    });
    return s + "</g>";
  }

  function causes() {
    return "<g data-step='1' data-until='2' class='causeA'>" +
        "<path d='M335 347 V390' class='lead pertS'/>" +
        "<rect class='box pertS' x='110' y='392' width='520' height='176' rx='14'/>" +
        "<text x='134' y='430' class='head pertF'>A · misleading visual features</text>" +
        "<text x='134' y='466'>the encoder hands over evidence</text><text x='134' y='494'>that favours frequent objects</text>" +
        "<text x='134' y='542' class='small mutedF'>review §3.1.2; SHIELD §3.1</text></g>" +
      "<g data-step='2' data-until='2' class='causeB'>" +
        "<path d='M910 347 V390' class='lead noiseS'/>" +
        "<rect class='box noiseS' x='710' y='392' width='520' height='176' rx='14'/>" +
        "<text x='734' y='430' class='head noiseF'>B · language prior</text>" +
        "<text x='734' y='466'>features are fine, but familiar</text><text x='734' y='494'>associations override them</text>" +
        "<text x='734' y='542' class='small mutedF'>review §3.4, language prior dominance</text></g>" +
      "<text data-step='2' data-until='2' x='720' y='625' text-anchor='middle' class='punch'>Same “Yes”. The answer alone cannot say which.</text>";
  }

  function map() {
    let s = "<g data-step='3'>" +
      "<text x='0' y='45' class='head'>Detection §5</text><text x='0' y='74' class='small mutedF'>flag a risky claim</text>";
    DET.forEach((d, i) => {
      const x = 230 + i * 210;
      s += "<g class='det' style='animation-delay:" + (i * 0.18) + "s'><rect x='" + x + "' y='18' width='198' height='68' rx='10'/>" +
        "<text x='" + (x + 99) + "' y='46' text-anchor='middle' class='small'>" + d[0] + "</text>" +
        "<text x='" + (x + 99) + "' y='73' text-anchor='middle' class='small mutedF'>" + d[1] + "</text></g>";
    });
    s += "<rect class='eval' x='1294' y='18' width='146' height='100' rx='10'/>" +
      "<text x='1367' y='46' text-anchor='middle' class='small capF'>Evaluation §4</text>" +
      "<text x='1367' y='74' text-anchor='middle' class='small'>CHAIR · POPE</text>" +
      "<text x='1367' y='102' text-anchor='middle' class='small mutedF'>measures</text>" +
      "<path d='M1390 120 V163' class='lead capS'/></g>";
    s += "<g data-step='3'><text x='0' y='325' class='head'>Mitigation §6</text>" +
      "<text x='0' y='354' class='small mutedF'>where each acts</text>";
    MIT.forEach((m, i) => {
      const y = 288 + i * 62, w = m[2] - m[1];
      s += "<g class='mit " + m[0] + (m[6] ? " offline" : "") + "' style='animation-delay:" + (0.3 + i * 0.18) + "s'>" +
        "<rect x='" + m[1] + "' y='" + y + "' width='" + w + "' height='52' rx='10'/>" +
        "<text x='" + (m[1] + 18) + "' y='" + (y + 33) + "'><tspan class='b'>" + m[3] + "</tspan>" +
        "<tspan class='small mutedF' dx='10'>" + m[4] + "</tspan>" +
        (m[0] === "rea" ? "" : "<tspan class='small' dx='18'>" + m[5] + "</tspan>") + "</text>" +
        (m[0] === "rea" ? "<text x='" + (m[2] - 14) + "' y='" + (y + 33) + "' text-anchor='end' class='small'>" + m[5] + "</text>" : "") + "</g>";
    });
    s += "<text x='230' y='636' class='small mutedF'>dashed = data or training pipeline; architecture changes usually retrain too (SHIELD does not) · causes interact (§3.7): features (§3.1) and language prior (§3.4)</text></g>";
    return s;
  }

  function shield() {
    return "<g data-step='4' class='shield'>" +
      "<rect class='halo' x='222' y='157' width='226' height='96' rx='20'/>" +
      "<rect class='halo ours' x='1082' y='157' width='196' height='96' rx='20'/>" +
      "<path class='link flow' d='M335 157 C335 118 400 134 520 134 H665'/>" +
      "<path class='link ours' d='M815 134 H1010 C1120 134 1180 118 1180 157'/>" +
      "<rect class='badge' x='665' y='112' width='150' height='44' rx='22'/>" +
      "<text x='740' y='143' text-anchor='middle' class='badgeT'>SHIELD</text>" +
      "<text x='505' y='122' text-anchor='middle' class='small cleanF'>review §6.2.1</text>" +
      "<text x='990' y='122' text-anchor='middle' class='small cleanF'>our reading: inference</text>" +
      "<text x='335' y='276' text-anchor='middle' class='small cleanF'>corrects visual tokens</text>" +
      "<text x='1180' y='276' text-anchor='middle' class='small cleanF'>contrasts scores</text>" +
      "</g>";
  }

  Deck.slide({
    n: 2, seconds: 70, steps: 4,
    kicker: "The problem · the field",
    title: "One wrong answer, several places to intervene",
    cite: "Kehkashan et al., Artificial Intelligence Review 2026 (article in press), §3–§6 · SHIELD: Huang et al., ICLR 2026 · pipeline placement is our summary · token animation is schematic",
    html: `
<style>
#s2 svg { position:absolute; left:80px; top:180px; overflow:visible; }
#s2 text { fill:var(--text); font:22px var(--sans); }
#s2 text.small, #s2 tspan.small { font-size:18px; }
#s2 text.head { font-size:24px; font-weight:600; }
#s2 tspan.b { font-weight:600; }
#s2 text.punch { font:30px var(--serif); }
#s2 .mutedF { fill:var(--muted); } #s2 .pertF { fill:var(--pert); } #s2 .noiseF { fill:var(--noise); }
#s2 .capF { fill:var(--cap); } #s2 .cleanF { fill:var(--clean); }
#s2 .pertS { stroke:var(--pert); } #s2 .noiseS { stroke:var(--noise); } #s2 .capS { stroke:var(--cap); }
#s2 .lead { fill:none; stroke-width:2.5; }
#s2 .box { fill:var(--panel); stroke-width:2; }
#s2 .pipe { transition:transform .9s cubic-bezier(.6,0,.2,1); }
#s2 .node rect { fill:var(--panel); stroke:var(--line); stroke-width:2.5; transition:fill .4s, stroke .4s; }
#s2 .node .art { fill:var(--muted); }
#s2 .ans rect, #s2 .ans text { stroke:var(--pert); } #s2 .ans text { fill:var(--pert); stroke:none; font-size:28px; font-weight:700; }
#s2 .wire { stroke:var(--van); stroke-width:3; fill:none; }
#s2 .tok { fill:var(--van); animation:s2-move 1.8s linear infinite; }
@keyframes s2-move { to { transform:translateX(var(--d)); } }
#s2 svg[data-s="1"] .enc rect { stroke:var(--pert); fill:#f6e2da; animation:s2-throb 1s ease-in-out infinite; }
#s2 svg[data-s="1"] .tok1 { fill:var(--pert); }
#s2 svg[data-s="2"] .tok { fill:var(--clean); }
#s2 svg[data-s="2"] .enc rect { stroke:var(--clean); }
#s2 svg[data-s="2"] .llm rect { stroke:var(--noise); fill:#ece5f4; animation:s2-throb 1s ease-in-out infinite; }
@keyframes s2-throb { 50% { stroke-width:8; } }
#s2 .det rect { fill:var(--panel); stroke:var(--van); }
#s2 .eval { fill:var(--panel); stroke:var(--cap); }
#s2 .mit rect { fill:var(--panel); stroke:var(--van); stroke-width:2; }
#s2 .mit.offline rect { stroke-dasharray:9 7; }
#s2 [data-step="3"].on .det, #s2 [data-step="3"].on .mit { animation:s2-in .5s backwards; }
@keyframes s2-in { from { opacity:0; } }
#s2 svg[data-s="4"] .mit.arch rect, #s2 svg[data-s="4"] .mit.inf rect { stroke:var(--clean); fill:#e2efe8; }
#s2 .halo { fill:none; stroke:var(--clean); stroke-width:4; animation:s2-pulse 1.4s ease-in-out infinite; }
#s2 .halo.ours, #s2 .link.ours { stroke-dasharray:10 8; }
#s2 .link { fill:none; stroke:var(--clean); stroke-width:4; }
#s2 .badge { fill:var(--clean); }
#s2 text.badgeT { fill:var(--bg); font-weight:700; font-size:26px; letter-spacing:.06em; }
@keyframes s2-pulse { 50% { stroke-width:10; stroke-opacity:.35; } }
</style>
<svg width="1440" height="650" viewBox="0 0 1440 650">${pipeline()}${causes()}${map()}${shield()}</svg>`,
    notes: [
      "The image is encoded, projected into the language model, then decoded. Out comes yes.",
      "One possible cause: the visual encoder passes on misleading features, evidence for something absent.",
      "Another: the features are fine, but the language model follows a familiar association. Same answer. Causes also interact, so the output cannot tell us which.",
      "A recent review by Kehkashan and colleagues organises the responses. Benchmarks such as POPE measure the errors. Five detection families flag risky claims. Mitigation changes the outcome: through data and training, which alter the weights, through architecture, or at inference and by verification.",
      "We picked SHIELD. The review discusses it under visual encoders. Reading the method, we also place it at inference: it corrects visual tokens and contrasts scores while the weights stay frozen."
    ],
    onStep(el, step, instant) {
      const svg = el.querySelector("svg"), pipe = svg.querySelector(".pipe");
      svg.dataset.s = step;
      pipe.style.transition = instant ? "none" : "";
      pipe.style.transform = "translate(0px," + (step < 3 ? 100 : 0) + "px)";
    }
  });
})();
