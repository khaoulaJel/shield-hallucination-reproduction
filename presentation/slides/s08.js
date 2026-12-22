/* Slide 8: the caption pathway in the released code, what our answers show, and the open question.
   Counts from data.js (literal caption mention of the queried object). */
(function () {
  const C = window.DATA.caption;
  const pct = a => 100 * a[0] / a[1];

  const bar = (label, a, named) =>
    "<div class='brow'><span class='bl'>" + label + "</span><span class='track'><span class='fill" + (named ? " named" : "") +
    "' data-w='" + pct(a).toFixed(1) + "'></span></span><span class='mono bv'><b>" + pct(a).toFixed(1) + "%</b><small>" +
    a[0] + " / " + a[1].toLocaleString("en-US") + "</small></span></div>";

  // a moving wire of the deck's diagram: path, colour class
  const wire = (d, cls) => "<path class='w flow " + cls + "' d='" + d + "'/>";
  const node = (x, y, w, h, cls, l1, l2) =>
    "<g class='n " + cls + "'><rect x='" + x + "' y='" + y + "' width='" + w + "' height='" + h + "' rx='12'/>" +
    "<text x='" + (x + w / 2) + "' y='" + (y + h / 2 + (l2 ? -4 : 7)) + "' text-anchor='middle'>" + l1 + "</text>" +
    (l2 ? "<text x='" + (x + w / 2) + "' y='" + (y + h / 2 + 22) + "' text-anchor='middle' class='sub'>" + l2 + "</text>" : "") + "</g>";

  const diagram = "<svg class='dia' width='1440' height='190' viewBox='0 0 1440 190'>" +
    node(0, 58, 150, 70, "capn", "caption", "image only") +
    // caption pathways: visual correction and attack are in the paper's equations
    wire("M150 74 C200 74 190 36 250 36", "cap") +
    wire("M150 112 C200 112 190 150 250 150", "cap") +
    "<text x='214' y='88' class='sub'>guides re-weighting</text><text x='214' y='114' class='sub'>conditions the attack</text>" +
    "<text x='0' y='14' class='br clean'>Clean branch</text><text x='0' y='184' class='br pert'>Perturbed branch</text>" +
    node(250, 8, 330, 56, "", "corrected visual features") +
    node(250, 122, 330, 56, "", "perturbed visual features") +
    wire("M580 36 H1000", "clean") + wire("M580 150 H1000", "pert") +
    node(1000, 8, 150, 56, "llm clean", "LLM") + node(1000, 122, 150, 56, "llm pert", "LLM") +
    wire("M1150 36 C1190 36 1180 72 1220 78", "clean") + wire("M1150 150 C1190 150 1180 114 1220 108", "pert") +
    node(1220, 52, 220, 82, "", "contrast", "clean − perturbed") +
    // the additional pathway
    "<g data-step='1' class='extra'>" +
      "<path class='w flow pop' d='M135 58 C140 -6 180 -6 260 -6 H700 C760 -6 760 20 782 24'/>" +
      "<rect class='slot' x='640' y='10' width='300' height='52' rx='12'/>" +
      [0, 1, 2].map(k => "<g class='tk' style='animation-delay:" + (k * .28) + "s'><rect x='" + (672 + k * 84) + "' y='18' width='68' height='36' rx='8'/>" +
        "<text x='" + (706 + k * 84) + "' y='43' text-anchor='middle'>c" + "₁₂₃"[k] + "</text></g>").join("") +
      "<text x='790' y='90' text-anchor='middle' class='note'>selected caption embeddings also enter the LLM input</text>" +
      "<text x='790' y='114' text-anchor='middle' class='sub'>in the released code; not in the paper’s equations</text>" +
    "</g></svg>";

  Deck.slide({
    n: 8, seconds: 50, steps: 3,
    kicker: "Open question · released code and our data",
    title: "Correcting the eye, or is the caption whispering the answer?",
    cite: "shield/wrapper.py @0a60786, _shield_prepare_multimodal · our lexical analysis of the supplied captions, one seed · ablation and further counts in the appendix",
    html: "<style>" +
      "#s8 .dia{position:absolute;left:0;top:10px;overflow:visible}" +
      "#s8 .dia text{font:21px var(--sans);fill:var(--text)} #s8 .dia text.sub{font-size:16px;fill:var(--muted)}" +
      "#s8 .dia text.br{font-weight:700;font-size:19px} #s8 .dia text.br.clean{fill:var(--clean)} #s8 .dia text.br.pert{fill:var(--pert)}" +
      "#s8 .dia text.note{font-size:20px;font-weight:600;fill:var(--pop)}" +
      "#s8 .n rect{fill:var(--panel);stroke:var(--line);stroke-width:2.5} #s8 .n.capn rect{stroke:var(--cap)}" +
      "#s8 .n.llm.clean rect{stroke:var(--clean)} #s8 .n.llm.pert rect{stroke:var(--pert)}" +
      "#s8 .w{fill:none;stroke-width:3} #s8 .w.cap{stroke:var(--cap)} #s8 .w.clean{stroke:var(--clean)} #s8 .w.pert{stroke:var(--pert)} #s8 .w.pop{stroke:var(--pop);stroke-width:5}" +
      "#s8 .slot{fill:var(--panel);stroke:var(--cap);stroke-width:2.5;animation:s8-slot 1.6s ease-in-out infinite}" +
      "@keyframes s8-slot{50%{stroke-width:7}}" +
      "#s8 .tk rect{fill:var(--cap)} #s8 .dia .tk text{fill:#fff;font:700 18px var(--mono)}" +
      "#s8 .extra .tk{animation:s8-bob 2.2s ease-in-out infinite}" +
      "#s8 .extra.on .tk{animation:s8-drop .7s backwards,s8-bob 2.2s .9s ease-in-out infinite}" +
      "@keyframes s8-drop{from{transform:translateY(-18px);opacity:0}} @keyframes s8-bob{50%{transform:translateY(-3px)}}" +
      "#s8 .panel{position:absolute;top:232px;width:690px}" +
      "#s8 .panel h4{font:400 25px var(--serif);margin-bottom:4px}" +
      "#s8 .panel p{font-size:18px;color:var(--muted);margin-bottom:8px}" +
      "#s8 .brow{display:flex;align-items:center;height:42px;font-size:19px}" +
      "#s8 .bl{width:140px;color:var(--muted)}" +
      "#s8 .track{width:320px;height:22px;background:var(--panel);border-radius:5px;overflow:hidden}" +
      "#s8 .fill{display:block;height:100%;width:0;background:var(--van);transition:width 1s cubic-bezier(.3,0,.2,1)}" +
      "#s8 .fill.named{background:var(--cap)}" +
      "#s8 .bv{margin-left:12px}#s8 .bv b{font-size:25px}#s8 .bv small{font-size:17px;color:var(--muted);margin-left:10px}" +
      "#s8 .diff{font-size:19px;margin-top:4px}" +
      "#s8 .lim{position:absolute;left:0;right:0;top:450px;font-size:19px;line-height:1.5;border-top:1px solid var(--line);padding-top:12px}" +
      "#s8 .lim span{display:block}" +
      "#s8 .final{position:absolute;left:40px;right:40px;top:546px;text-align:center;font:400 32px/1.35 var(--serif)}" +
      "#s8 [data-step='3'].on.final{transition-delay:.6s}" +
      "#s8 .final .pop{animation:s8-glow 2.4s ease-in-out infinite}" +
      "@keyframes s8-glow{50%{opacity:.55}}" +
      "</style>" +
      "<div class='body'>" + diagram +
      "<div class='panel' data-step='2' style='left:0'>" +
        "<h4>Present objects that vanilla missed: <span class='clean'>recovered</span></h4><p>Random split</p>" +
        bar("mentioned", C.recoveredMentioned[0], true) + bar("not mentioned", C.recoveredUnmentioned[0], false) +
        "<div class='diff cap'>difference ≈ 39.4 points</div></div>" +
      "<div class='panel' data-step='2' style='left:750px'>" +
        "<h4>Absent objects vanilla had right: <span class='pert'>broken</span></h4><p>Adversarial split · small mentioned group</p>" +
        bar("mentioned", C.brokeMentioned[2], true) + bar("not mentioned", C.brokeUnmentioned[2], false) +
        "<div class='diff muted'>a false “Yes” also accompanies a mention more often</div></div>" +
      "<div class='lim' data-step='3'>" +
        "<span><b>Observational association.</b> Object visibility, frequency and scene difficulty may confound it.</span>" +
        "<span class='muted'>Proposed experiment, unexecuted: a controlled 2 × 2 ablation separating visual re-weighting from caption-token insertion.</span></div>" +
      "<div class='final' data-step='3'>How much of SHIELD’s improvement comes from correcting visual representations,<br>and how much comes from <span class='pop'>additional caption information</span>?</div>" +
      "</div>",
    onStep(el, step, instant) {
      el.querySelectorAll(".fill").forEach(f => {
        f.style.transition = instant ? "none" : "";
        f.style.width = step >= 2 ? f.dataset.w + "%" : "0";
      });
    }
  });
})();
