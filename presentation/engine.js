/* Dependency-free deck engine. Works from file:// with no network.
   Keys: Right/Space/PageDown next, Left/PageUp back, S next slide, A previous slide, F fullscreen.
   URL:  ?slide=4&step=2 jumps (slides are 1-based), ?print renders final states. */
(function () {
  const slides = [];
  const NS = "http://www.w3.org/2000/svg";
  window.Deck = {
    /* def: {n, seconds, title, kicker, cite, steps, html, init(el), onStep(el, step, instant)} */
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
  const only = q.get("only"); // ?print&only=6 renders a single page
  const MAIN = 9; // nine talk slides, then the closing slide and backup pages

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
    document.getElementById("progress").style.width = (100 * Math.min(cur + 1, MAIN) / MAIN) + "%";
    const loc = new URLSearchParams(location.search);
    loc.set("slide", cur + 1); loc.set("step", step);
    history.replaceState(null, "", "?" + loc.toString());
  }
  const next = () => step < (slides[cur].steps || 0) ? show(cur, step + 1) : cur < slides.length - 1 && show(cur + 1, 0);
  const prev = () => step > 0 ? show(cur, step - 1, true) : cur > 0 && show(cur - 1, slides[cur - 1].steps || 0, true);

  function start() {
    slides.sort((a, b) => a.n - b.n);
    slides.forEach((d, i) => { d.page = i + 1; });
    if (only) slides.splice(0, slides.length, ...slides.filter(d => String(d.page) === only));
    const stage = document.getElementById("stage");
    slides.forEach((d, i) => {
      const el = document.createElement("section");
      el.className = "slide"; el.id = d.id || (d.label ? "a10" : "s" + d.n);
      el.innerHTML = (d.kicker ? "<div class='kicker'>" + d.kicker + "</div>" : "") +
        (d.title ? "<h1 class='title'>" + d.title + "</h1>" : "") + d.html +
        (d.cite ? "<div class='cite'>" + d.cite + "</div>" : "") + "<div class='num'>" + (d.label || (d.page <= MAIN ? d.page + " / " + MAIN : "")) + "</div>";
      // the closing slide and the earlier backup pages are shown from their rendered pages
      if (d.reviewedOnly) {
        const img = document.createElement("img");
        img.className = "reviewed-slide visible";
        img.src = "assets/reviewed/slide-" + String(d.n).padStart(2, "0") + ".webp";
        img.alt = d.title || ("Page " + d.n);
        img.draggable = false;
        el.appendChild(img);
      }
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
    addEventListener("keydown", e => {
      const k = e.key.toLowerCase();
      if (["arrowright", " ", "pagedown", "enter"].includes(k)) { e.preventDefault(); next(); }
      else if (["arrowleft", "pageup", "backspace"].includes(k)) { e.preventDefault(); prev(); }
      else if (k === "s") show(cur + 1, 0); else if (k === "a") show(cur - 1, 0);
      else if (k === "f") document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    });
    stage.addEventListener("click", e => e.clientX < innerWidth * 0.25 ? prev() : next());
    show((+q.get("slide") || 1) - 1, +q.get("step") || 0, true);
  }
})();
