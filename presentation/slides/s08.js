(function () {
  const C = window.DATA.caption;
  const pct = a => 100 * a[0] / a[1];

  const bar = (label, a, named) =>
    "<div class='brow'><span class='bl'>" + label + "</span><span class='track'><span class='fill" + (named ? " named" : "") +
    "' data-w='" + pct(a).toFixed(1) + "'></span></span><span class='mono bv'>" + Math.round(pct(a)) + "% <small>" + a[0] + "/" + a[1] + "</small></span></div>";
  const pair = (title, yes, no) => "<div class='grp'>" + title + "</div>" + bar("named", yes, true) + bar("not named", no, false);

  Deck.slide({
    n: 8, seconds: 50, steps: 3,
    kicker: "Open question · released code and our data",
    title: "Correcting the eye, or is the caption whispering the answer?",
    cite: "shield/wrapper.py @0a60786, _shield_prepare_multimodal (caption tokens not in the paper's equations) · our lexical analysis of supplied captions, one seed",
    html: "<style>" +
      "#s8 .box{position:absolute;border:1px solid var(--line);background:var(--panel);border-radius:10px;font-size:19px;display:flex;align-items:center;justify-content:center;text-align:center;height:52px}" +
      "#s8 .lab{position:absolute;left:0;font:600 19px var(--sans);width:190px}" +
      "#s8 .wire{position:absolute;height:2px;background:repeating-linear-gradient(90deg,var(--c) 0 10px,transparent 10px 20px);animation:s8-wire 1s linear infinite}" +
      "@keyframes s8-wire{to{background-position:20px 0}}" +
      "#s8 .tok{position:absolute;top:14px;width:46px;height:38px;border-radius:7px;background:var(--cap);color:#fff;font:700 18px var(--mono);display:flex;align-items:center;justify-content:center;animation:s8-in 2.6s ease-in-out infinite}" +
      "@keyframes s8-in{0%{transform:translateY(-22px);opacity:0}25%,85%{transform:none;opacity:1}100%{transform:translateX(30px);opacity:0}}" +
      "#s8 h4{font:400 24px var(--serif);margin-bottom:6px}" +
      "#s8 .grp{font-size:18px;margin:8px 0 3px}" +
      "#s8 .brow{display:flex;align-items:center;height:27px;font-size:18px}" +
      "#s8 .bl{width:100px;color:var(--muted)}" +
      "#s8 .track{width:330px;height:16px;background:var(--panel);border-radius:4px;overflow:hidden}" +
      "#s8 .fill{display:block;height:100%;width:0;background:var(--van);transition:width .9s}" +
      "#s8 .fill.named{background:var(--cap)}" +
      "#s8 .bv{margin-left:12px;font-size:21px}#s8 .bv small{font-size:18px;color:var(--muted)}" +
      "#s8 .grid{position:absolute;left:760px;top:194px;width:680px;display:grid;grid-template-columns:170px 1fr 1fr;gap:8px}" +
      "#s8 .grid .h{font-size:18px;color:var(--muted);display:flex;align-items:center;justify-content:center;text-align:center}" +
      "#s8 .run{border:2px solid var(--line);border-radius:10px;padding:8px 12px;height:66px;font-size:18px;animation:s8-run 6s infinite}" +
      "#s8 .run b{font:700 22px var(--mono);margin-right:8px}" +
      "@keyframes s8-run{0%,22%{border-color:var(--clean);background:#e2efe8}27%,100%{border-color:var(--line);background:transparent}}" +
      "#s8 .imp{position:absolute;left:760px;top:404px;width:680px;font-size:19px;line-height:29px}" +
      "#s8 .imp b{display:inline-block;width:270px;font-weight:600}" +
      "#s8 .final{position:absolute;left:0;right:0;top:582px;text-align:center;font:400 27px var(--serif);border-top:1px solid var(--line);padding-top:14px}" +
      "</style>" +
      "<div class='body'>" +
      // the two decoding branches
      "<div class='lab clean' style='top:22px'>Clean branch</div>" +
      "<div class='box' style='left:190px;top:8px;width:390px'>image tokens, re-weighted and debiased</div>" +
      "<div class='box' style='left:600px;top:8px;width:220px;border-color:var(--cap)'></div>" +
      "<div class='tok' style='left:626px'>c₁</div><div class='tok' style='left:687px;animation-delay:.25s'>c₂</div><div class='tok' style='left:748px;animation-delay:.5s'>c₃</div>" +
      "<div class='wire' style='left:826px;top:33px;width:168px;--c:var(--clean)'></div>" +
      "<div class='box clean' style='left:1000px;top:8px;width:110px'>LLM</div>" +
      "<div class='lab pert' style='top:100px'>Perturbed branch</div>" +
      "<div class='box' style='left:190px;top:86px;width:390px'>attacked-image tokens</div>" +
      "<div class='box muted' style='left:600px;top:86px;width:220px;border-style:dashed'>no caption tokens</div>" +
      "<div class='wire' style='left:826px;top:111px;width:168px;--c:var(--pert)'></div>" +
      "<div class='box pert' style='left:1000px;top:86px;width:110px'>LLM</div>" +
      "<div class='wire' style='left:1116px;top:33px;width:54px;--c:var(--clean)'></div><div class='wire' style='left:1116px;top:111px;width:54px;--c:var(--pert)'></div>" +
      "<div class='box' style='left:1176px;top:8px;width:264px;height:130px;font-size:21px'>contrast<br>clean − perturbed</div>" +
      "<div class='muted' style='position:absolute;left:600px;top:148px;font-size:18px'><span class='cap'>Caption spans</span> (patch match, mapped by position) enter the LLM input · schematic</div>" +
      // association
      "<div data-step='1' style='position:absolute;left:0;top:188px;width:720px'>" +
      "<h4>Does the caption name the queried object?</h4>" +
      pair("Present, vanilla missed it → <span class='clean'>recovered</span> (Random)", C.recoveredMentioned[0], C.recoveredUnmentioned[0]) +
      pair("Absent, vanilla was right → <span class='pert'>broken</span> (Popular)", C.brokeMentioned[1], C.brokeUnmentioned[1]) +
      pair("Absent, vanilla was right → <span class='pert'>broken</span> (Adversarial)", C.brokeMentioned[2], C.brokeUnmentioned[2]) +
      "<div style='font-size:18px;margin-top:10px' class='cap'>Association, not causation (visibility, frequency). Raw captions; same pattern after trimming.</div></div>" +
      // ablation
      "<div class='grid' data-step='2'>" +
      "<div class='h'>Proposed test<br>(not run)</div><div class='h'>re-weighting <b>&nbsp;on</b></div><div class='h'>re-weighting <b>&nbsp;off</b></div>" +
      "<div class='h cap'>caption text<br>inserted</div>" +
      "<div class='run'><b>A</b>released SHIELD</div><div class='run' style='animation-delay:1.5s'><b>B</b>without re-weighting</div>" +
      "<div class='h cap'>caption text<br>not inserted</div>" +
      "<div class='run' style='animation-delay:3s'><b>C</b>without text insertion</div><div class='run' style='animation-delay:4.5s'><b>D</b>without either</div>" +
      "</div>" +
      "<div class='imp' data-step='3'>" +
      "<div class='muted'>Fixed in A–D: noise subtraction, caption-guided perturbation</div>" +
      "<div><b>Gain drops in C, not in B</b>→ <span class='cap'>text insertion contributes</span></div>" +
      "<div><b>Gain drops in B, not in C</b>→ <span class='clean'>re-weighting contributes</span></div>" +
      "<div><b>Drops differ when combined</b>→ the two interact</div>" +
      "<div><b>Gain survives in D</b>→ subtraction or contrast contributes</div>" +
      "<div class='muted'>Evidence on contributions, not proof of mechanism</div></div>" +
      "<div class='final' data-step='3'>How much of the gain comes from correcting what the model sees, and how much from <span class='pop'>inserting caption text</span>?</div>" +
      "</div>",
    notes: [
      "One detail from the released code, absent from the paper's equations: selected pieces of the caption are fed to the language model, in the clean branch only. The contrast can therefore amplify them.",
      "In our data, when the caption names the object, recovery is 86 percent against 47. And on absent objects, breakage is far higher. This is association, not causation.",
      "The test we propose is two by two: caption text inserted or not, re-weighting on or off, everything else fixed.",
      "It would show what each part contributes. So: how much comes from correcting what the model sees, and how much from inserting caption text? [If asked about Appendix D.2: swapping in hallucinated captions moved Adversarial F1 only from 79.14 to 78.81. That shows tolerance to that caption noise, but never removes the tokens, so it does not isolate this path. Its baseline SHIELD score also differs from Table 3.]"
    ],
    onStep(el, step) {
      el.querySelectorAll(".fill").forEach(f => { f.style.width = step >= 1 ? f.dataset.w + "%" : "0"; });
    }
  });
})();
