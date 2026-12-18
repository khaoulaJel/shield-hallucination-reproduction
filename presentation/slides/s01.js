/* Slide 1: title + hook. Observed case from our runs: results/adversarial/{vanilla,shield}/predictions.jsonl
   question 522, COCO_val2014_000000353096 (label no, vanilla Yes, SHIELD No). Hand-picked for clarity. */
(function () {
  const QUESTION = "Is there a cell phone in the image?";

  /* Fallback drawing, visible only if assets/desk.jpg fails to load. */
  function desk() {
    return "<svg viewBox='0 0 720 480' width='720' height='480' role='img' aria-label='Drawn office desk'>" +
      "<rect width='720' height='480' fill='#e6e2d6'/><rect y='350' width='720' height='130' fill='#3a3350'/>" +
      "<rect x='180' y='60' width='360' height='230' rx='8' fill='#c9d1e6'/><rect x='194' y='74' width='332' height='196' fill='#2f6fc4'/>" +
      "<rect x='335' y='290' width='50' height='52' fill='#c9d1e6'/><rect x='270' y='336' width='180' height='16' fill='#c9d1e6'/>" +
      "<rect x='80' y='190' width='50' height='150' rx='8' fill='#8f9ac0'/><rect x='590' y='190' width='50' height='150' rx='8' fill='#8f9ac0'/>" +
      "<rect x='210' y='385' width='300' height='40' rx='6' fill='#c9d1e6'/><ellipse cx='575' cy='405' rx='26' ry='18' fill='#c9d1e6'/></svg>";
  }

  Deck.slide({
    n: 1, seconds: 50, steps: 4,
    cite: "Our run: POPE COCO Adversarial, question 522, image COCO_val2014_000000353096 · hand-picked for clarity: on this split SHIELD fixed 68 false “Yes” and introduced 142",
    html: `
<style>
#s1 .line { position:absolute; left:80px; top:40px; font:600 20px var(--sans); letter-spacing:.2em; text-transform:uppercase; color:var(--muted); }
#s1 .authors { position:absolute; right:80px; top:40px; font-size:20px; color:var(--muted); }
#s1 .photo { position:absolute; left:80px; top:90px; width:720px; height:480px; border-radius:16px; overflow:hidden; border:1px solid var(--line); }
#s1 .photo svg { display:block; }
#s1 .illus { position:absolute; left:12px; bottom:12px; font-size:18px; background:rgba(255,253,248,.93); padding:4px 12px; border-radius:8px; color:var(--cap); }
#s1 .photo img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
#s1 .scan { position:absolute; top:0; bottom:0; width:120px; left:-130px; opacity:0; background:linear-gradient(90deg,transparent,rgba(47,117,100,.35)); border-right:3px solid var(--clean); }
#s1 .scanning .scan { animation:s1-scan 1.1s ease-in-out 1 forwards; }
@keyframes s1-scan { 0% { left:-130px; opacity:1; } 95% { opacity:1; } 100% { left:720px; opacity:0; } }
#s1 .stamp { position:absolute; left:135px; top:190px; width:450px; text-align:center; border:7px double var(--pert); border-radius:12px; color:var(--pert); background:rgba(255,253,248,.93); padding:12px 0; transform:rotate(-9deg) scale(2.4); opacity:0; }
#s1 .stamp b { display:block; font:700 42px var(--sans); letter-spacing:.06em; text-transform:uppercase; }
#s1 .stamp span { font-size:20px; color:var(--text); }
#s1 .stamp.on { opacity:1; transform:rotate(-9deg) scale(1); }
#s1 .stamp.slam { transition:transform .35s cubic-bezier(.5,0,.8,.4) 1.05s, opacity .15s 1.05s; }
#s1 .ask { position:absolute; left:860px; top:96px; width:660px; }
#s1 .ask small, #s1 .say small { display:block; font-size:20px; color:var(--muted); letter-spacing:.08em; text-transform:uppercase; }
#s1 .q { font:italic 38px/1.3 var(--serif); margin-top:10px; min-height:52px; white-space:nowrap; }
#s1 .say { position:absolute; left:860px; top:220px; width:660px; }
#s1 .yes { font:700 210px/1.05 var(--serif); color:var(--pert); transform-origin:left center; }
#s1 .say.on.live .yes { animation:s1-slam .6s cubic-bezier(.2,.8,.3,1.2); }
@keyframes s1-slam { 0% { transform:scale(1.9); opacity:0; } 100% { transform:scale(1); opacity:1; } }
#s1 .no { position:absolute; left:860px; top:500px; width:660px; font-size:30px; }
#s1 .no b { font:700 56px var(--serif); color:var(--clean); margin-left:14px; vertical-align:-6px; }
#s1 .thesis { position:absolute; left:80px; right:80px; top:598px; text-align:center; }
#s1 .thesis h2 { font:400 92px/1.15 var(--serif); }
#s1 .thesis p { font-size:30px; line-height:1.45; color:var(--muted); margin-top:10px; }
#s1 .thesis p em { font-style:normal; color:var(--clean); }
</style>
<div class="line">SHIELD on POPE COCO · a reproduction</div>
<!-- authors, as on the submitted brief -->
<div class="authors">Khaoula Jellal · Ikram Benfellah</div>
<div class="photo">
  ${desk()}
  <div class="illus">illustration, not the COCO photo</div>
  <img src="assets/desk.jpg" alt="COCO val2014 image 353096" onerror="this.remove()">
  <div class="scan"></div>
  <div class="stamp"><b>not in the image</b><span>POPE ground truth: no</span></div>
</div>
<div class="ask" data-step="1"><small>The question</small><div class="q"></div></div>
<div class="say" data-step="2"><small>LLaVA-1.5 7B testifies</small><div class="yes">“Yes”</div></div>
<div class="no" data-step="4">SHIELD, same question:<b>“No”</b></div>
<div class="thesis" data-step="4">
  <h2>Cross-examining the eye</h2>
  <p>Can we stop false object claims <em>at inference time</em>, with <em>frozen weights</em>,<br>without losing real objects?</p>
</div>`,
    notes: [
      "A case from our own runs: an ordinary office desk. A screen, two speakers, a keyboard, a mouse.",
      "We ask one simple question. Is there a cell phone in the image?",
      "LLaVA one point five, seven billion, says yes.",
      "The benchmark label says no. There is no phone to find, yet the model asserted one.",
      "SHIELD answers no to the same question. So our talk is a cross-examination of the model's eye. Can we stop false object claims at inference time, without retraining, and without losing the objects that really are there?"
    ],
    onStep(el, step, instant) {
      const q = el.querySelector(".q");
      clearInterval(q._t);
      if (step === 1 && !instant) {
        let i = 0;
        q.textContent = "";
        q._t = setInterval(() => { q.textContent = QUESTION.slice(0, ++i); if (i >= QUESTION.length) clearInterval(q._t); }, 45);
      } else q.textContent = step >= 1 ? QUESTION : "";
      el.querySelector(".say").classList.toggle("live", step === 2 && !instant);
      const photo = el.querySelector(".photo"), stamp = el.querySelector(".stamp");
      photo.classList.remove("scanning");
      stamp.classList.toggle("slam", step === 3 && !instant);
      if (step === 3 && !instant) { void photo.offsetWidth; photo.classList.add("scanning"); }
      stamp.classList.toggle("on", step >= 3);
    }
  });
})();
