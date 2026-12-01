/* =========================================================
   Motor da apresentação
   → / espaço / PageDown / clique: avança etapa
   ← / PageUp: volta etapa
   Home / End: primeiro / último slide
   Esc ou G: grade de slides · P: modo apresentador · F: tela cheia
   ========================================================= */
(function () {
  gsap.registerPlugin(DrawSVGPlugin);
  gsap.defaults({ ease: "power2.out" });

  const stage = document.getElementById("stage");
  const slides = [...document.querySelectorAll(".slide")];
  const N = slides.length;
  const TOTAL_KM = 42.195;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- escala do palco ---------- */
  function fit() {
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    const k = Math.min(vw / 1920, vh / 1080);
    stage.style.transform = `translate(-50%, -50%) scale(${k})`;
    stage.style.transformOrigin = "50% 50%";
  }
  addEventListener("resize", fit); addEventListener("orientationchange", () => setTimeout(fit, 200)); fit();

  /* ---------- timelines por slide ---------- */
  const decks = slides.map((el, i) => {
    const tl = gsap.timeline({ paused: true });
    const labels = [];
    // marca o fim de uma etapa; o pequeno respiro evita que ações da etapa seguinte disparem junto
    const step = () => { const l = "s" + labels.length; tl.addLabel(l); labels.push(l); tl.to({}, { duration: .05 }); };
    (TCC.FX[el.dataset.fx] || ((e, t, s) => s()))(el, tl, step);
    if (!labels.length) step();
    return { el, tl, labels };
  });

  let cur = 0, stepIdx = 0, playing = null;

  function kmOf(i) { return i / (N - 1) * TOTAL_KM; }

  function show(i, atEnd) {
    TCC.hideTip && TCC.hideTip();
    if (playing) { playing.kill(); playing = null; }
    slides.forEach((s, j) => s.classList.toggle("active", j === i));
    const d = decks[i];
    cur = i;
    if (atEnd) {
      d.tl.seek(0, true); d.tl.seek(d.labels[d.labels.length - 1], false);
      stepIdx = d.labels.length - 1;
    } else {
      if (slides[i].dataset.fx === "seg" && TCC.resetSeg) TCC.resetSeg();
      d.tl.seek(0, true);
      stepIdx = 0;
      playTo(d, d.labels[0]);
    }
    updateCourse(true);
    broadcast();
    dispatchEvent(new CustomEvent("tcc:slide", { detail: { i, fx: slides[i].dataset.fx } }));
    history.replaceState(null, "", "#" + (i + 1));
  }

  function playTo(d, label) {
    if (reduce) { d.tl.seek(label, false); return; }
    playing = d.tl.tweenTo(label, { ease: "none" });
  }

  function next() {
    const d = decks[cur];
    if (playing && playing.isActive()) { // termina a animação em curso antes de seguir
      playing.progress(1); playing = null; return;
    }
    if (stepIdx < d.labels.length - 1) {
      stepIdx++; playTo(d, d.labels[stepIdx]); updateCourse(); broadcast();
    } else if (cur < N - 1) show(cur + 1);
    else show(0); // após a chegada: volta à capa para o período de perguntas da banca
  }

  function prev() {
    const d = decks[cur];
    if (playing) { playing.kill(); playing = null; }
    if (stepIdx > 0) {
      stepIdx--;
      d.tl.seek(0, true); d.tl.seek(d.labels[stepIdx], false);
      updateCourse(); broadcast();
    } else if (cur > 0) show(cur - 1, true);
  }

  function go(i) { if (i >= 0 && i < N) show(i); }

  /* ---------- barra-percurso ---------- */
  const csvg = document.getElementById("course-svg");
  const NS = "http://www.w3.org/2000/svg";
  const T0 = 330, T1 = 1840, TY = 40;
  const XK = km => T0 + km / TOTAL_KM * (T1 - T0);
  function E(tag, a, p) { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); (p || csvg).appendChild(n); return n; }

  const readout = E("text", { x: 60, y: 50, class: "readout" });
  const readSub = E("text", { x: 60, y: 76, class: "readout-sub" });
  E("line", { x1: T0, x2: T1, y1: TY, y2: TY, stroke: "#2B3139", "stroke-width": 6, "stroke-linecap": "round" });
  const done = E("line", { x1: T0, x2: T0, y1: TY, y2: TY, stroke: "#8CC63F", "stroke-width": 6, "stroke-linecap": "round" });
  // marcas de km
  [0, 5, 10, 15, 20, 25, 30, 35, 40].forEach(k => {
    E("line", { x1: XK(k), x2: XK(k), y1: TY + 10, y2: TY + 18, stroke: "#4A515C", "stroke-width": 2 });
    const t = E("text", { x: XK(k), y: TY + 40, "text-anchor": "middle", class: "km-label" }); t.textContent = k;
  });
  const fin = E("text", { x: T1, y: TY + 40, "text-anchor": "middle", class: "km-label" }); fin.textContent = "42,195";
  // marcas de seção (onde cada seção começa)
  const secStarts = [];
  slides.forEach((s, i) => { if (i === 0 || s.dataset.section !== slides[i - 1].dataset.section) secStarts.push(i); });
  secStarts.forEach(i => E("circle", { cx: XK(kmOf(i)), cy: TY, r: 6, fill: "#14181E", stroke: "#6B727C", "stroke-width": 2.5, class: "sec-dot", "data-i": i }));
  slides.forEach((s, i) => { if (!secStarts.includes(i)) E("circle", { cx: XK(kmOf(i)), cy: TY, r: 2.5, fill: "#4A515C" }); });
  const secName = E("text", { x: XK(0), y: TY - 18, "text-anchor": "middle", class: "sec-label on" });
  const runner = E("g", {});
  E("circle", { r: 15, fill: "rgba(140,198,63,.25)" }, runner);
  E("circle", { r: 9, fill: "#8CC63F", stroke: "#fff", "stroke-width": 3 }, runner);
  const course = { km: 0 };

  function updateCourse(slideChanged) {
    const d = decks[cur];
    // dentro do slide, o corredor avança um pouco a cada etapa
    const frac = d.labels.length > 1 ? stepIdx / (d.labels.length - 1) : 0;
    const km = cur === N - 1 ? TOTAL_KM : kmOf(cur) + frac * (kmOf(Math.min(cur + 1, N - 1)) - kmOf(cur)) * .85;
    gsap.to(course, {
      km, duration: reduce ? 0 : .8, ease: "power2.inOut", overwrite: true,
      onUpdate: () => {
        const x = XK(course.km);
        runner.setAttribute("transform", `translate(${x},${TY})`);
        done.setAttribute("x2", x);
        readout.textContent = cur === N - 1 ? "CHEGADA" : "km " + course.km.toFixed(1).replace(".", ",");
      }
    });
    if (slideChanged) {
      const sec = slides[cur].dataset.section;
      readSub.textContent = sec;
      const s0 = secStarts.filter(i => i <= cur).pop();
      const s1 = secStarts.find(i => i > cur) ?? N - 1;
      const mid = (XK(kmOf(s0)) + XK(kmOf(s1 === s0 ? s0 : s1))) / 2;
      secName.textContent = sec;
      gsap.to(secName, { attr: { x: Math.max(T0 + 60, Math.min(T1 - 60, mid)) }, duration: reduce ? 0 : .6, ease: "power2.inOut" });
      csvg.querySelectorAll(".sec-dot").forEach(c => c.setAttribute("stroke", +c.dataset.i <= cur ? "#8CC63F" : "#6B727C"));
    }
  }

  /* ---------- grade de slides ---------- */
  const ov = document.getElementById("overview"), grid = document.getElementById("ov-grid");
  grid.innerHTML = slides.map((s, i) => `<button data-i="${i}"><span class="n">km ${kmOf(i).toFixed(1).replace(".", ",")} · ${String(i + 1).padStart(2, "0")}</span><span class="s">${s.dataset.section}</span>${s.dataset.title}</button>`).join("");
  grid.querySelectorAll("button").forEach(b => b.onclick = () => { toggleOverview(false); go(+b.dataset.i); });
  function toggleOverview(force) {
    const open = force ?? !ov.classList.contains("open");
    ov.classList.toggle("open", open);
    grid.querySelectorAll("button").forEach(b => b.classList.toggle("cur", +b.dataset.i === cur));
  }

  /* ---------- modo apresentador ---------- */
  const ch = "BroadcastChannel" in window ? new BroadcastChannel("tcc-pedro-deck") : null;
  function broadcast() {
    if (!ch) return;
    const d = decks[cur];
    ch.postMessage({
      type: "state", i: cur, n: N, step: stepIdx + 1, steps: d.labels.length,
      section: slides[cur].dataset.section, title: slides[cur].dataset.title,
      next: cur < N - 1 ? slides[cur + 1].dataset.title : "—",
      notes: (TCC.notes && TCC.notes[slides[cur].dataset.fx]) || ""
    });
  }
  if (ch) ch.onmessage = e => {
    const m = e.data;
    if (m.type === "next") next();
    else if (m.type === "prev") prev();
    else if (m.type === "go") go(m.i);
    else if (m.type === "hello") broadcast();
  };

  /* ---------- teclado e clique ---------- */
  addEventListener("keydown", e => {
    if (e.target.closest && e.target.closest("button") && (e.key === " " || e.key === "Enter")) return;
    const k = e.key;
    if (ov.classList.contains("open")) { if (k === "Escape" || k === "g" || k === "G") toggleOverview(false); return; }
    if (["ArrowRight", "ArrowDown", "PageDown", " ", "Enter"].includes(k)) { e.preventDefault(); next(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp", "Backspace"].includes(k)) { e.preventDefault(); prev(); }
    else if (k === "Home") go(0);
    else if (k === "End") go(N - 1);
    else if (k === "Escape" || k === "g" || k === "G") toggleOverview(true);
    else if (k === "p" || k === "P") window.open("presenter.html", "tcc-presenter", "width=1200,height=760");
    else if (k === "f" || k === "F") { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
  });
  stage.addEventListener("click", e => {
    if (e.target.closest("button, .box-pt, circle[style*=pointer], a")) return;
    next();
  });

  if (matchMedia("(hover: none)").matches) {
    document.querySelectorAll(".hint").forEach(h => h.textContent = h.textContent.replace("passe o mouse", "toque em um ponto"));
    document.querySelectorAll(".seg-side .note").forEach(h => h.textContent = h.textContent.replace("Clique na legenda", "Toque na legenda"));
  }

  /* ---------- toque: deslizar para os lados ---------- */
  let tx = null, ty = null, swiped = false;
  addEventListener("touchstart", e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; swiped = false; }, { passive: true });
  addEventListener("touchend", e => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = true; dx < 0 ? next() : prev(); }
    tx = null;
  }, { passive: true });
  stage.addEventListener("click", e => { if (swiped) { e.stopImmediatePropagation(); swiped = false; } }, true);

  /* ---------- impressão / PDF: tudo no estado final ---------- */
  addEventListener("beforeprint", () => { TCC.printing = true; dispatchEvent(new CustomEvent("tcc:slide", { detail: { fx: "print" } })); decks.forEach(d => { d.tl.seek(0, true); d.tl.seek(d.labels[d.labels.length - 1], false); }); });
  addEventListener("afterprint", () => { TCC.printing = false; show(cur); });

  /* ---------- início ---------- */
  const start = Math.max(0, Math.min(N - 1, (parseInt(location.hash.slice(1)) || 1) - 1));
  document.fonts.ready.then(() => show(start));
  window.TCC.deck = { next, prev, go, get state() { return { cur, stepIdx, steps: decks[cur].labels.length }; } };
})();
