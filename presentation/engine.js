/* Dependency-free deck engine. Works from file:// with no network.
   Keys: Right/Space/PageDown next, Left/PageUp back, S next slide, A previous slide,
         T start/pause timer (and autoplay), R reset timer, P presenter notes, F fullscreen.
   URL:  ?slide=4&step=2 jumps (slides are 1-based), ?print renders final states for PDF. */
(function () {
  const slides = [];
  const NS = "http://www.w3.org/2000/svg";
  window.Deck = {
    /* def: {n, seconds, title, kicker, cite, steps, html, notes:[..per step], init(el), onStep(el, step, instant)} */
    slide(def) { slides.push(def); },
    svg(tag, attrs, parent) {
      const e = document.createElementNS(NS, tag);
      for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
      if (parent) parent.appendChild(e);
      return e;
    },
    /* Count-up number. instant=true writes the final value. */
    count(el, to, { from = 0, ms = 900, dp = 1, prefix = "", suffix = "", instant = false } = {}) {
      cancelAnimationFrame(el._raf);
      const put = v => { el.textContent = prefix + v.toFixed(dp) + suffix; };
      if (instant || print) return put(to);
      const t0 = performance.now();
      const tick = t => {
        const k = Math.max(0, Math.min(1, (t - t0) / ms));
        put(from + (to - from) * (1 - Math.pow(1 - k, 3)));
        if (k < 1) el._raf = requestAnimationFrame(tick);
      };
      el._raf = requestAnimationFrame(tick);
    },
    start
  };

  let cur = 0, step = 0, t0 = null, elapsed = 0, running = false;
  const q = new URLSearchParams(location.search);
  const print = q.has("print");
  const auto = +q.get("auto") || 0; // playback speed: 1 = the planned 9:50
  let autoTimer = 0;
  function schedule() {
    clearTimeout(autoTimer);
    const d = slides[cur];
    if (auto && running) autoTimer = setTimeout(next, 1000 * d.seconds / ((d.steps || 0) + 1) / auto);
  }

  function apply(i, s, instant) {
    const d = slides[i], el = d.el;
    el.querySelectorAll("[data-step]").forEach(n => n.classList.toggle("on", s >= +n.dataset.step));
    el.querySelectorAll("[data-until]").forEach(n => n.classList.toggle("off", s > +n.dataset.until));
    if (d.onStep) d.onStep(el, s, instant);
  }
  function show(i, s, instant) {
    cur = Math.max(0, Math.min(slides.length - 1, i));
    const d = slides[cur];
    step = Math.max(0, Math.min(d.steps || 0, s));
    slides.forEach((x, k) => x.el.classList.toggle("active", k === cur));
    apply(cur, step, instant);
    document.getElementById("progress").style.width = (100 * (cur + 1) / slides.length) + "%";
    history.replaceState(null, "", "?slide=" + (cur + 1) + "&step=" + step);
    hud();
    schedule();
  }
  const next = () => step < (slides[cur].steps || 0) ? show(cur, step + 1) : cur < slides.length - 1 && show(cur + 1, 0);
  const prev = () => step > 0 ? show(cur, step - 1, true) : cur > 0 && show(cur - 1, slides[cur - 1].steps || 0, true);

  const fmt = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
  function now() { return elapsed + (running ? (performance.now() - t0) / 1000 : 0); }
  function hud() {
    const h = document.getElementById("hud"), d = slides[cur];
    if (!d) return;
    const before = slides.slice(0, cur).reduce((a, x) => a + x.seconds, 0);
    const due = before + d.seconds, t = now();
    const notes = d.notes || [];
    h.innerHTML = "<b class='" + (t > due ? "late" : "") + "'>" + fmt(t) + " / 10:00</b> &nbsp; slide " + (cur + 1) +
      " (" + fmt(before) + "–" + fmt(due) + ") · step " + step + "/" + (d.steps || 0) + "<br>" + (notes[step] || "");
  }

  function start() {
    slides.sort((a, b) => a.n - b.n);
    const stage = document.getElementById("stage");
    slides.forEach((d, i) => {
      const el = document.createElement("section");
      el.className = "slide"; el.id = "s" + d.n;
      el.innerHTML = (d.kicker ? "<div class='kicker'>" + d.kicker + "</div>" : "") +
        (d.title ? "<h1 class='title'>" + d.title + "</h1>" : "") + d.html +
        (d.cite ? "<div class='cite'>" + d.cite + "</div>" : "") + "<div class='num'>" + (i + 1) + " / " + slides.length + "</div>";
      stage.appendChild(el); d.el = el;
      if (d.init) d.init(el);
    });
    if (print) {
      document.body.classList.add("print"); document.documentElement.classList.add("print");
      slides.forEach((d, i) => { d.el.classList.add("active"); apply(i, d.steps || 0, true); });
      return;
    }
    const fit = () => { const k = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.transform = "translate(-50%,-50%) scale(" + k + ")"; };
    addEventListener("resize", fit); fit();
    function toggle() { if (running) { elapsed = now(); running = false; } else { t0 = performance.now(); running = true; } hud(); schedule(); }
    addEventListener("keydown", e => {
      const k = e.key.toLowerCase();
      if (["arrowright", " ", "pagedown", "enter"].includes(k)) { e.preventDefault(); if (!running && !elapsed && cur === 0) toggle(); next(); }
      else if (["arrowleft", "pageup", "backspace"].includes(k)) { e.preventDefault(); prev(); }
      else if (k === "s") show(cur + 1, 0); else if (k === "a") show(cur - 1, 0);
      else if (k === "t") toggle(); else if (k === "r") { elapsed = 0; running = false; hud(); }
      else if (k === "p") { document.getElementById("hud").classList.toggle("on"); hud(); }
      else if (k === "f") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    });
    stage.addEventListener("click", e => e.clientX < innerWidth * 0.25 ? prev() : next());
    setInterval(hud, 500);
    if (auto) { t0 = performance.now(); running = true; document.getElementById("hud").classList.add("on"); }
    show((+q.get("slide") || 1) - 1, +q.get("step") || 0, !auto);
  }
})();
