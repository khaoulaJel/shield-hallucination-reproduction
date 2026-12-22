/* Appendix A4b: the proposed ablation and the detail behind the caption association.
   Placed after the caption-pathway page. The ablation has not been run. */
(function () {
  const C = window.DATA.caption;
  const cell = a => a[0] + " / " + a[1].toLocaleString("en-US") + " <b>" + (100 * a[0] / a[1]).toFixed(1) + "%</b>";
  const split = (name, i) => "<tr><td>" + name + "</td><td>" + cell(C.recoveredMentioned[i]) + "</td><td>" + cell(C.recoveredUnmentioned[i]) +
    "</td><td>" + cell(C.brokeMentioned[i]) + "</td><td>" + cell(C.brokeUnmentioned[i]) + "</td></tr>";

  Deck.slide({
    n: 13.5, seconds: 0, steps: 0, label: "A4b / 9",
    kicker: "Appendix / Q&A",
    title: "Caption information: proposed ablation and association detail",
    cite: "Our lexical analysis of the supplied captions, seed 42 (results/secondary-analysis.md) · the ablation is a proposal and has not been run",
    html: "<style>" +
      "#a10 table{border-collapse:collapse;width:100%;font-size:18px}" +
      "#a10 th,#a10 td{border-bottom:1px solid var(--line);padding:6px 10px;text-align:left}" +
      "#a10 th{color:var(--muted);font-weight:600}" +
      "#a10 h3{font:400 24px var(--serif);margin-bottom:8px}" +
      "#a10 .grid{display:grid;grid-template-columns:170px 1fr 1fr;gap:8px;font-size:18px}" +
      "#a10 .h{display:flex;align-items:center;color:var(--muted)}" +
      "#a10 .run{border:2px solid var(--line);border-radius:10px;padding:10px 12px;animation:a10-run 6s infinite}" +
      "#a10 .run b{font:700 21px var(--mono);margin-right:8px}" +
      "@keyframes a10-run{0%,22%{border-color:var(--clean);background:#e2efe8}27%,100%{border-color:var(--line);background:transparent}}" +
      "#a10 ul{font-size:18px;line-height:1.55;padding-left:20px}" +
      "</style>" +
      "<div class='body'>" +
      "<table><tr><th>Split</th><th>recovered, mentioned</th><th>recovered, not mentioned</th><th>broken, mentioned</th><th>broken, not mentioned</th></tr>" +
      split("Random", 0) + split("Popular", 1) + split("Adversarial", 2) + "</table>" +
      "<div style='position:absolute;left:0;top:180px;width:700px'><h3>Proposed 2 × 2 ablation (unexecuted)</h3><div class='grid'>" +
      "<div></div><div class='h'>re-weighting enabled</div><div class='h'>re-weighting disabled</div>" +
      "<div class='h'>caption insertion enabled</div><div class='run'><b>A</b>released SHIELD</div><div class='run' style='animation-delay:1.5s'><b>B</b>without re-weighting</div>" +
      "<div class='h'>caption insertion disabled</div><div class='run' style='animation-delay:3s'><b>C</b>without insertion</div><div class='run' style='animation-delay:4.5s'><b>D</b>without either</div></div>" +
      "<ul style='margin-top:14px'><li>Gain lost in C but not B: consistent with a contribution of text insertion.</li>" +
      "<li>Gain lost in B but not C: consistent with a contribution of re-weighting.</li>" +
      "<li>Unequal losses when combined: the two interact.</li>" +
      "<li>Gain remaining in D: other active components contribute (noise subtraction, caption-conditioned perturbation, contrast); D does not identify which.</li></ul></div>" +
      "<div style='position:absolute;left:740px;top:180px;width:700px'><h3>Limits of the lexical match</h3><ul>" +
      "<li>Synonyms and paraphrases are missed.</li><li>Negated mentions count as mentions.</li>" +
      "<li>The supplied caption can itself be wrong.</li><li>Captions are truncated at the last full stop; raw and trimmed captions show the same pattern.</li>" +
      "<li>Positive questions are largely repeated across splits.</li><li>Mentioned negative groups are small (2, 21, 24).</li></ul>" +
      "<h3 style='margin-top:16px'>F1 against Table 3, vanilla / SHIELD (pp)</h3>" +
      "<ul><li>Random: +0.69 / −1.26</li><li>Popular: +0.94 / −0.17</li><li>Adversarial: +0.98 / +0.11</li></ul></div>" +
      "</div>"
  });
})();
