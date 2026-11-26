/* =========================================================
   Gráficos e animações de cada slide.
   Cada função recebe (el, tl, step):
     el   = <section> do slide
     tl   = timeline GSAP pausada do slide
     step = marca o fim de uma etapa (o passador para ali)
   ========================================================= */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const A = TCC.athletes;
  const GC = ["", "var(--g1)", "var(--g2)", "var(--g3)", "var(--g4)"];
  const GHEX = ["", "#2F5D84", "#6B93B5", "#B8913F", "#C8665A"];
  const SEG = TCC.segments;

  // ---------- utilidades ----------
  function S(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  const lin = (d0, d1, r0, r1) => v => r0 + (v - d0) / (d1 - d0) * (r1 - r0);
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  const fmt = (v, d = 1) => v.toFixed(d).replace(".", ",");
  const mmss = s => { s = Math.round(s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const toSec = t => t.split(":").map(Number).reduce((a, v) => a * 60 + v, 0);
  const hms = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(x).padStart(2, "0"); };
  const pathOf = pts => pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
  const groupRel = g => SEG.map((_, s) => mean(A.filter(a => a.g === g).map(a => a.rel[s])));
  const byName = n => A.find(a => a.name.toUpperCase().includes(n.toUpperCase()));

  function quantile(sorted, p) { // método linear (igual ao padrão do numpy/Jamovi)
    const i = (sorted.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
  }

  // tooltip em coordenadas do palco
  const tip = document.getElementById("tip");
  function showTip(evt, html) {
    const st = document.getElementById("stage").getBoundingClientRect();
    const k = st.width / 1920;
    tip.innerHTML = html;
    tip.style.left = ((evt.clientX - st.left) / k) + "px";
    tip.style.top = ((evt.clientY - st.top) / k) + "px";
    gsap.to(tip, { autoAlpha: 1, duration: .15, overwrite: true });
  }
  function hideTip() { gsap.to(tip, { autoAlpha: 0, duration: .15, overwrite: true }); }
  TCC.hideTip = hideTip;

  // cabeçalho padrão (kicker + título) entra igual em todos os slides
  function header(el, tl) {
    const k = el.querySelector(".kicker"), t = el.querySelector(".title");
    if (k) tl.from(k, { autoAlpha: 0, x: -30, duration: .5 }, 0);
    if (t) tl.from(t, { autoAlpha: 0, y: 24, duration: .6 }, .08);
  }

  // eixo de segmentos (x) + grade/rotulos (y) reutilizável
  function segAxes(svg, X, Y, yTicks, yFmt, box, xTitle, yTitle) {
    const g = S("g", {}, svg);
    const grid = S("g", { class: "grid" }, g);
    yTicks.forEach(v => {
      S("line", { x1: box.l, x2: box.r, y1: Y(v), y2: Y(v) }, grid);
      const t = S("text", { x: box.l - 14, y: Y(v) + 7, "text-anchor": "end", class: "axis-t" }, g);
      t.textContent = yFmt(v); t.setAttribute("style", "font-size:21px;fill:var(--ink-2)");
    });
    SEG.forEach((s, i) => {
      const t = S("text", { x: X(i), y: box.b + 34, "text-anchor": "middle" }, g);
      t.textContent = s; t.setAttribute("style", "font-size:20px;fill:var(--ink-2)");
    });
    if (xTitle) { const t = S("text", { x: (box.l + box.r) / 2, y: box.b + 74, "text-anchor": "middle", class: "ax-title" }, g); t.textContent = xTitle; }
    if (yTitle) { const t = S("text", { x: 0, y: 0, "text-anchor": "middle", class: "ax-title", transform: `translate(${box.l - 78},${(box.t + box.b) / 2}) rotate(-90)` }, g); t.textContent = yTitle; }
    return g;
  }

  const FX = [];

  /* ---------- 01 · CAPA ---------- */
  FX[0] = (el, tl, step) => {
    const svg = el.querySelector("#cover-chart");
    const box = { l: 40, r: 720, t: 120, b: 640 };
    const X = lin(0, 8, box.l, box.r), Y = lin(90, 108, box.b, box.t);
    S("line", { x1: box.l, x2: box.r, y1: Y(100), y2: Y(100), stroke: "#8A8F98", "stroke-dasharray": "6 8", "stroke-width": 2 }, svg);
    const ref = S("text", { x: box.l, y: box.t - 18 }, svg);
    ref.textContent = "- - -  100% = média individual de cada atleta"; ref.setAttribute("style", "font-size:20px;fill:var(--ink-3)");
    SEG.forEach((s, i) => { if (i % 2 === 0 || i === 8) { const t = S("text", { x: X(i), y: box.b + 44, "text-anchor": "middle" }, svg); t.textContent = i === 8 ? "42 km" : (i * 5) + " km"; t.setAttribute("style", "font-family:var(--font-mono);font-size:18px;fill:var(--ink-3)"); } });
    const cap = S("text", { x: box.l, y: box.t - 50 }, svg);
    cap.textContent = "PACE RELATIVO POR SEGMENTO · 4 GRUPOS";
    cap.setAttribute("style", "font-family:var(--font-head);font-weight:600;font-size:22px;letter-spacing:.14em;fill:var(--ink-3)");
    const lines = [4, 3, 2, 1].map(g => {
      const pts = groupRel(g).map((v, i) => [X(i), Y(v)]);
      return S("path", { d: pathOf(pts), fill: "none", stroke: GHEX[g], "stroke-width": g === 1 ? 7 : 5, "stroke-linejoin": "round", "stroke-linecap": "round", opacity: g === 1 ? 1 : .85 }, svg);
    });
    tl.from(el.querySelector(".cover-logo"), { autoAlpha: 0, y: -20, duration: .6 }, 0)
      .from(el.querySelector(".cover-meta-top"), { autoAlpha: 0, duration: .6 }, .15)
      .from(el.querySelector(".cover-title"), { autoAlpha: 0, y: 30, duration: .8 }, .25)
      .from(el.querySelectorAll(".cover-people div"), { autoAlpha: 0, y: 16, stagger: .12, duration: .5 }, .6)
      .from([cap, ref], { autoAlpha: 0, duration: .5 }, .5)
      .fromTo(lines, { drawSVG: "0%" }, { drawSVG: "100%", duration: 2.2, stagger: .25, ease: "power2.inOut" }, .5);
    step();
  };

  /* ---------- 02 · TIMELINE ---------- */
  FX[1] = (el, tl, step) => {
    header(el, tl); step();
    const items = el.querySelectorAll(".tl-item"), bar = el.querySelector(".tl-line i");
    items.forEach((it, i) => {
      tl.to(bar, { scaleX: (i + 1) / items.length, duration: .6, ease: "power2.inOut" })
        .from(it.querySelector(".tl-year"), { autoAlpha: 0, y: 20, duration: .45 }, "<.2")
        .from(it.querySelector(".tl-dot"), { scale: 0, duration: .4, ease: "back.out(2)" }, "<")
        .from(it.querySelector(".tl-text"), { autoAlpha: 0, y: 14, duration: .45 }, "<.1");
      step();
    });
  };

  /* ---------- 03 · PACING ---------- */
  FX[2] = (el, tl, step) => {
    header(el, tl);
    tl.from(el.querySelector(".p-lead"), { autoAlpha: 0, y: 14, duration: .5 }, .3);
    step();
    const shapes = { flat: [0, 1, -1, .5, 0, -.5, 1, 0, .3], neg: [5, 4.2, 3.4, 2.6, 1.6, .6, -.6, -1.8, -3.2], pos: [-4, -3.6, -3, -2, -.6, 1, 2.6, 4.2, 6] };
    el.querySelectorAll(".pacing-card").forEach(card => {
      const svg = card.querySelector("svg"), d = shapes[card.dataset.kind];
      const X = lin(0, 8, 30, 440), Y = lin(-7, 7, 220, 20);
      S("line", { x1: 20, x2: 450, y1: Y(0), y2: Y(0), stroke: "#C9C3B6", "stroke-dasharray": "5 7", "stroke-width": 2 }, svg);
      const pts = d.map((v, i) => [X(i), Y(v)]);
      const p = S("path", { d: pathOf(pts), fill: "none", stroke: "var(--green)", "stroke-width": 6, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
      const dots = pts.map(q => S("circle", { cx: q[0], cy: q[1], r: 7, fill: "var(--paper)", stroke: "var(--green)", "stroke-width": 4 }, svg));
      tl.from(card, { autoAlpha: 0, y: 30, duration: .5 })
        .fromTo(p, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1, ease: "power1.inOut" }, "<.2")
        .from(dots, { scale: 0, transformOrigin: "50% 50%", stagger: .08, duration: .25 }, "<.1");
      step();
    });
    tl.from(el.querySelector(".pacing-axis"), { autoAlpha: 0, duration: .4 }, "<");
  };

  /* ---------- 04 · CV (demonstração com dados reais) ---------- */
  FX[3] = (el, tl, step) => {
    const who = { a: byName("GARDADI"), b: byName("JULIEN") };
    const svg = el.querySelector("#cv-chart");
    const box = { l: 110, r: 980, t: 60, b: 490 };
    const X = lin(0, 8, box.l + 40, box.r - 40), Y = lin(170, 300, box.b, box.t);
    segAxes(svg, X, Y, [180, 200, 220, 240, 260, 280, 300], v => mmss(v), box, "Segmento da prova (km)", "Pace (min:s por km)");
    const band = S("rect", { x: box.l, width: box.r - box.l, fill: "rgba(140,198,63,.20)" }, svg);
    const meanL = S("line", { x1: box.l, x2: box.r, stroke: "var(--ink)", "stroke-width": 3 }, svg);
    // legenda fixa acima do gráfico
    S("line", { x1: box.l, x2: box.l + 34, y1: 16, y2: 16, stroke: "var(--ink)", "stroke-width": 3 }, svg);
    const meanT = S("text", { x: box.l + 44, y: 23, style: "font-size:21px;font-weight:600;fill:var(--ink)" }, svg);
    S("rect", { x: box.l + 300, y: 4, width: 34, height: 24, fill: "rgba(140,198,63,.35)" }, svg);
    const bandT = S("text", { x: box.l + 344, y: 23, style: "font-size:21px;fill:var(--green);font-weight:600" }, svg);
    const stems = [], dots = [], order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    for (let i = 0; i < 9; i++) {
      stems.push(S("line", { stroke: "var(--ink-2)", "stroke-width": 3 }, svg));
      dots.push(S("circle", { r: 13, fill: "var(--g1)", stroke: "var(--paper)", "stroke-width": 3 }, svg));
    }
    const num = el.querySelector("#cv-num"), state = { who: "a" };

    function render(key, dur, posOrder) {
      if (TCC.printing) dur = 0;
      const a = who[key], m = mean(a.pace), s = sd(a.pace), col = a.g === 1 ? GHEX[1] : GHEX[4];
      const o = posOrder || order;
      const opts = { duration: dur, ease: "power2.inOut", overwrite: "auto" };
      gsap.to(band, { attr: { y: Y(m + s), height: Y(m - s) - Y(m + s) }, ...opts });
      gsap.to(meanL, { attr: { y1: Y(m), y2: Y(m) }, ...opts });
      meanT.textContent = "Média da atleta: " + mmss(m) + "/km";
      bandT.textContent = "± 1 desvio-padrão (" + Math.round(s) + " s)";
      a.pace.forEach((p, i) => {
        const x = X(o[i]);
        gsap.to(stems[i], { attr: { x1: x, x2: x, y1: Y(m), y2: Y(p) }, ...opts });
        gsap.to(dots[i], { attr: { cx: x, cy: Y(p) }, fill: col, ...opts });
      });
      const target = { v: parseFloat(num.textContent.replace(",", ".")) || 0 };
      gsap.to(target, { v: a.cv, duration: dur, ease: "power2.out", onUpdate: () => num.textContent = fmt(target.v) });
      el.querySelectorAll("#cv-toggle button").forEach(b => b.classList.toggle("on", b.dataset.who === key));
      state.who = key;
    }
    function shuffle() {
      if (TCC.printing) return;
      const o = order.slice();
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      render(state.who, .9, o);
      gsap.fromTo(el.querySelector(".cv-readout"), { boxShadow: "0 0 0 0 rgba(29,122,53,.6)" }, { boxShadow: "0 0 0 14px rgba(29,122,53,0)", duration: .9 });
    }
    el.querySelectorAll("#cv-toggle button").forEach(b => b.onclick = () => render(b.dataset.who, .8));
    el.querySelector("#cv-shuffle").onclick = shuffle;

    header(el, tl);
    tl.from([svg, el.querySelector(".cv-controls")], { autoAlpha: 0, duration: .5 }, .3)
      .call(() => render("a", .9), null, .4)
      .from(el.querySelector(".cv-readout"), { autoAlpha: 0, x: 30, duration: .5 }, .5)
      .from(el.querySelectorAll(".cv-bullets li:not(.cv-limit)"), { autoAlpha: 0, y: 14, stagger: .15, duration: .4 }, .8);
    step();
    tl.call(() => render("b", .9)).to({}, { duration: 1 });
    step();
    tl.call(shuffle).from(el.querySelector(".cv-limit"), { autoAlpha: 0, y: 14, duration: .4 }, "<.4");
    step();
    TCC.resetCV = () => render("a", 0);
  };

  /* ---------- 05 · JUSTIFICATIVA ---------- */
  FX[4] = (el, tl, step) => {
    header(el, tl); step();
    el.querySelectorAll(".just-card").forEach(c => {
      tl.from(c, { autoAlpha: 0, y: 30, duration: .5 });
      c.querySelectorAll("[data-count]").forEach(n => {
        const to = parseFloat(n.dataset.count), dec = +(n.dataset.dec || 0), o = { v: 0 };
        tl.to(o, { v: to, duration: .9, ease: "power2.out", onUpdate: () => n.textContent = fmt(o.v, dec) }, "<.1");
      });
      const hill = c.querySelector(".just-hill path");
      if (hill) tl.fromTo(hill, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1 }, "<.1");
    });
    step();
    tl.from(el.querySelector(".question"), { autoAlpha: 0, y: 30, duration: .6 })
      .from(el.querySelector(".q-mark"), { scale: .3, rotation: -20, duration: .6, ease: "back.out(2)" }, "<.1");
    step();
  };

  /* ---------- 06 · OBJETIVOS ---------- */
  FX[5] = (el, tl, step) => {
    header(el, tl);
    tl.from(el.querySelector(".obj-general"), { autoAlpha: 0, x: -30, duration: .6 }, .3);
    step();
    tl.from(el.querySelector(".obj-spec .label"), { autoAlpha: 0, duration: .3 })
      .from(el.querySelectorAll(".obj-row"), { autoAlpha: 0, x: -30, stagger: .25, duration: .5 });
    step();
  };

  /* ---------- 07 · AMOSTRA (80 pontos → 4 grupos) ---------- */
  FX[6] = (el, tl, step) => {
    const svg = el.querySelector("#sample-dots");
    const rowY = [60, 170, 280, 390], x0 = 210, dx = 39.5;
    const dots = A.map((a, i) => {
      const col = i % 16, row = Math.floor(i / 16);
      return S("circle", { cx: 230 + col * 46, cy: 70 + row * 82, r: 14, fill: "#B9B3A7" }, svg);
    });
    const labels = [1, 2, 3, 4].map(g => {
      const gt = S("g", {}, svg);
      const t1 = S("text", { x: 0, y: rowY[g - 1] - 4, style: `font-family:var(--font-head);font-weight:800;font-size:44px;fill:${GHEX[g]}` }, gt); t1.textContent = "G" + g;
      const t2 = S("text", { x: 0, y: rowY[g - 1] + 26, style: "font-size:20px;fill:var(--ink-3)" }, gt); t2.textContent = TCC.groups[g - 1].range;
      return gt;
    });
    header(el, tl);
    tl.from(el.querySelectorAll(".m-fact"), { autoAlpha: 0, x: -24, stagger: .15, duration: .5 }, .3)
      .from(el.querySelector(".sample-head"), { autoAlpha: 0, duration: .5 }, .5)
      .from(dots, { scale: 0, transformOrigin: "50% 50%", stagger: { each: .012, from: "random" }, duration: .3 }, .6);
    step();
    tl.to(dots, {
      attr: { cx: i => x0 + (i % 20) * dx, cy: i => rowY[Math.floor(i / 20)] + 4 },
      fill: i => GHEX[Math.floor(i / 20) + 1],
      duration: 1.1, ease: "power3.inOut", stagger: { each: .006, from: "start" }
    })
      .from(labels, { autoAlpha: 0, x: -20, stagger: .1, duration: .4 }, "-=.5")
      .from(el.querySelector(".sample-note"), { autoAlpha: 0, duration: .4 });
    step();
  };

  /* ---------- 08 · PIPELINE (Sifan Hassan) ---------- */
  FX[7] = (el, tl, step) => {
    const a = byName("HASSAN"), pipe = el.querySelector("#pipe");
    const cum = a.splits.map(toSec).concat(toSec(a.time));
    const seg = cum.map((c, i) => i ? c - cum[i - 1] : c);
    const m = mean(a.pace), s = sd(a.pace);
    const marks = ["km 5", "km 10", "km 15", "km 20", "km 25", "km 30", "km 35", "km 40", "chegada"];
    let html = `<div class="ph" style="text-align:left;padding-left:0">Segmento</div>` + SEG.map(x => `<div class="ph">${x}</div>`).join("");
    const rows = [
      ["1", "Tempo de passagem", "acumulado", cum.map((c, i) => `<span title="${marks[i]}">${hms(c)}</span>`)],
      ["2", "Tempo do segmento", "por subtração", seg.map(v => mmss(v))],
      ["3", "Pace", "min:s por km", a.pace.map(p => mmss(p))]
    ];
    rows.forEach((r, ri) => {
      html += `<div class="rl r${ri}"><span class="n">${r[0]}</span><span>${r[1]}<small>${r[2]}</small></span></div>`;
      r[3].forEach((v, i) => {
        const cls = ri === 2 ? (a.pace[i] < m - s ? " fast" : a.pace[i] > m + s ? " slow" : "") : "";
        html += `<div class="cell r${ri}${ri === 2 ? " pace" : ""}${cls}">${v}</div>`;
      });
    });
    pipe.innerHTML = html;
    el.querySelector("#pipe-cv").innerHTML = `DP ${fmt(s)} s ÷ média ${fmt(m)} s × 100 = <b>${fmt(a.cv)}%</b>`;
    header(el, tl);
    tl.from(el.querySelector(".pipe-head"), { autoAlpha: 0, duration: .4 }, .3)
      .from(pipe.querySelectorAll(".ph"), { autoAlpha: 0, duration: .4 }, .4);
    step();
    [0, 1, 2].forEach(ri => {
      tl.from(pipe.querySelectorAll(".r" + ri), { autoAlpha: 0, y: -16, stagger: .05, duration: .35 });
      step();
    });
    tl.from(el.querySelector(".pipe-cv"), { autoAlpha: 0, x: -20, duration: .5 })
      .from(el.querySelectorAll(".pipe-notes li"), { autoAlpha: 0, stagger: .12, duration: .3 });
    step();
  };

  /* ---------- 09 · ESTATÍSTICA ---------- */
  FX[8] = (el, tl, step) => {
    header(el, tl); step();
    const kids = el.querySelectorAll(".flow > *");
    kids.forEach((k, i) => {
      tl.from(k, k.classList.contains("flow-arrow") ? { scaleX: 0, transformOrigin: "left", duration: .3 } : { autoAlpha: 0, y: 24, duration: .45 });
      if (!k.classList.contains("flow-arrow") && i > 0) step();
    });
    tl.from(el.querySelectorAll(".flow-meta .card"), { autoAlpha: 0, y: 20, stagger: .15, duration: .4 });
    step();
  };

  /* ---------- 10 · TABELA 1 ---------- */
  FX[9] = (el, tl, step) => {
    const tb = el.querySelector("#t1 tbody");
    tb.innerHTML = TCC.groups.map(g => `<tr>
      <td><span class="chip bg-g${g.id}"></span>${g.label}<small>(${g.range})</small></td>
      <td>${g.time} ± ${g.timeSd}</td><td>${g.pace} ± ${g.paceSd}</td>
      <td class="cvcell"><span class="cv-bg"></span>${fmt(g.cv)} ± ${fmt(g.cvSd)}</td></tr>`).join("");
    header(el, tl);
    tl.from(el.querySelector(".abnt-title"), { autoAlpha: 0, duration: .4 }, .3)
      .from(el.querySelector("#t1 thead"), { autoAlpha: 0, duration: .4 }, .4)
      .from(tb.querySelectorAll("tr"), { autoAlpha: 0, x: -20, stagger: .18, duration: .4 }, .5)
      .from(el.querySelector(".abnt-foot"), { autoAlpha: 0, duration: .4 });
    step();
    tl.from(tb.querySelectorAll(".cv-bg"), { scaleX: 0, stagger: .1, duration: .5 })
      .from(el.querySelector(".t1-take"), { autoAlpha: 0, y: 14, duration: .5 }, "<.2");
    step();
  };

  /* ---------- 11 · COMPARAÇÃO ---------- */
  FX[10] = (el, tl, step) => {
    const svg = el.querySelector("#cmp-bars");
    const box = { l: 110, r: 980, t: 30, b: 520 };
    const Y = lin(0, 14, box.b, box.t), bw = 130;
    const X = g => box.l + (box.r - box.l) * (g - .5) / 4;
    const grid = S("g", { class: "grid" }, svg);
    [0, 2, 4, 6, 8, 10, 12, 14].forEach(v => {
      S("line", { x1: box.l, x2: box.r, y1: Y(v), y2: Y(v) }, grid);
      const t = S("text", { x: box.l - 14, y: Y(v) + 7, "text-anchor": "end", style: "font-size:21px;fill:var(--ink-2)" }, svg); t.textContent = v;
    });
    const yt = S("text", { "text-anchor": "middle", class: "ax-title", transform: `translate(${box.l - 66},${(box.t + box.b) / 2}) rotate(-90)` }, svg); yt.textContent = "CV do pace (%) · média ± DP";
    const bars = [], errs = [], vals = [];
    TCC.groups.forEach(g => {
      const x = X(g.id);
      bars.push(S("rect", { x: x - bw / 2, y: Y(g.cv), width: bw, height: Y(0) - Y(g.cv), fill: GHEX[g.id], rx: 3 }, svg));
      const e = S("g", { stroke: "var(--ink)", "stroke-width": 3 }, svg);
      S("line", { x1: x, x2: x, y1: Y(g.cv - g.cvSd), y2: Y(g.cv + g.cvSd) }, e);
      S("line", { x1: x - 16, x2: x + 16, y1: Y(g.cv + g.cvSd), y2: Y(g.cv + g.cvSd) }, e);
      S("line", { x1: x - 16, x2: x + 16, y1: Y(g.cv - g.cvSd), y2: Y(g.cv - g.cvSd) }, e);
      errs.push(e);
      const v = S("text", { x: x + bw / 2 + 10, y: Y(g.cv) + 8, style: "font-family:var(--font-head);font-weight:700;font-size:34px;fill:var(--ink)" }, svg); v.textContent = fmt(g.cv); vals.push(v);
      const l1 = S("text", { x, y: box.b + 40, "text-anchor": "middle", style: `font-family:var(--font-head);font-weight:800;font-size:34px;fill:${GHEX[g.id]}` }, svg); l1.textContent = g.label;
      const l2 = S("text", { x, y: box.b + 70, "text-anchor": "middle", style: "font-size:19px;fill:var(--ink-3)" }, svg); l2.textContent = g.range;
    });
    // matriz de p
    const mt = el.querySelector("#ph-matrix");
    const P = {}; TCC.posthoc.forEach(p => P[p.a + "-" + p.b] = p);
    let h = "<tr><th></th><th class='g1'>G1</th><th class='g2'>G2</th><th class='g3'>G3</th></tr>";
    [2, 3, 4].forEach(r => {
      h += `<tr><th class="g${r}">G${r}</th>`;
      [1, 2, 3].forEach(c => {
        const p = P[c + "-" + r];
        h += p ? `<td class="${p.sig ? "sig" : "ns"}">${p.p}</td>` : `<td class="void"></td>`;
      });
      h += "</tr>";
    });
    mt.innerHTML = h;
    header(el, tl);
    tl.from(bars, { scaleY: 0, transformOrigin: "50% 100%", stagger: .12, duration: .7, ease: "power3.out" }, .3)
      .from(errs, { autoAlpha: 0, stagger: .1, duration: .3 }, "-=.3")
      .from(vals, { autoAlpha: 0, stagger: .1, duration: .3 }, "<");
    step();
    tl.from(el.querySelector(".welch"), { autoAlpha: 0, x: 30, duration: .5 });
    step();
    tl.from(el.querySelector(".matrix-wrap"), { autoAlpha: 0, duration: .3 })
      .from(mt.querySelectorAll("td.sig"), { scale: .4, autoAlpha: 0, stagger: .15, duration: .35, ease: "back.out(2)" });
    step();
    tl.from(mt.querySelectorAll("td.ns"), { autoAlpha: 0, stagger: .15, duration: .35 });
    step();
  };

  /* ---------- 12 · BOXPLOT com as 80 atletas ---------- */
  FX[11] = (el, tl, step) => {
    const svg = el.querySelector("#box-chart");
    const box = { l: 110, r: 1040, t: 20, b: 540 };
    const YMAX = 16, Y0 = lin(0, YMAX, box.b, box.t + 40), X = g => box.l + (box.r - box.l) * (g - .5) / 4, bw = 150;
    const Y = v => v > YMAX ? box.t : Y0(v);
    const grid = S("g", { class: "grid" }, svg);
    [0, 2, 4, 6, 8, 10, 12, 14, 16].forEach(v => {
      S("line", { x1: box.l, x2: box.r, y1: Y(v), y2: Y(v) }, grid);
      const t = S("text", { x: box.l - 14, y: Y(v) + 7, "text-anchor": "end", style: "font-size:21px;fill:var(--ink-2)" }, svg); t.textContent = v;
    });
    const yt = S("text", { "text-anchor": "middle", class: "ax-title", transform: `translate(${box.l - 62},${(box.t + box.b) / 2}) rotate(-90)` }, svg); yt.textContent = "CV do pace (%)";
    const boxes = [], pts = [];
    let outlier = null;
    [1, 2, 3, 4].forEach(g => {
      const grp = A.filter(a => a.g === g), cv = grp.map(a => a.cv).sort((a, b) => a - b);
      const q1 = quantile(cv, .25), q2 = quantile(cv, .5), q3 = quantile(cv, .75), iqr = q3 - q1;
      const lo = cv.find(v => v >= q1 - 1.5 * iqr), hi = [...cv].reverse().find(v => v <= q3 + 1.5 * iqr);
      const x = X(g), b = S("g", {}, svg);
      S("line", { x1: x, x2: x, y1: Y(hi), y2: Y(q3), stroke: "var(--ink)", "stroke-width": 2.5 }, b);
      S("line", { x1: x, x2: x, y1: Y(q1), y2: Y(lo), stroke: "var(--ink)", "stroke-width": 2.5 }, b);
      [hi, lo].forEach(v => S("line", { x1: x - 26, x2: x + 26, y1: Y(v), y2: Y(v), stroke: "var(--ink)", "stroke-width": 2.5 }, b));
      S("rect", { x: x - bw / 2, y: Y(q3), width: bw, height: Math.max(2, Y(q1) - Y(q3)), fill: GHEX[g], "fill-opacity": .22, stroke: GHEX[g], "stroke-width": 2.5, rx: 3 }, b);
      S("line", { x1: x - bw / 2, x2: x + bw / 2, y1: Y(q2), y2: Y(q2), stroke: "var(--ink)", "stroke-width": 4 }, b);
      boxes.push(b);
      const l1 = S("text", { x, y: box.b + 40, "text-anchor": "middle", style: `font-family:var(--font-head);font-weight:800;font-size:34px;fill:${GHEX[g]}` }, svg); l1.textContent = "G" + g;
      const l2 = S("text", { x, y: box.b + 70, "text-anchor": "middle", style: "font-size:19px;fill:var(--ink-3)" }, svg); l2.textContent = TCC.groups[g - 1].range;
      // enxame determinístico: pontos não se sobrepõem
      const placed = [];
      grp.slice().sort((a, b) => a.cv - b.cv).forEach(a => {
        const y = Y(a.cv); let off = 0, k = 0;
        const ok = o => placed.every(p => (p.x - (x + o)) ** 2 + (p.y - y) ** 2 > 18 * 18);
        while (!ok(off) && k < 30) { k++; off = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 9; }
        placed.push({ x: x + off, y });
        const c = S("circle", { cx: x + off, cy: y, r: 9, fill: GHEX[g], stroke: "#fff", "stroke-width": 2, class: "box-pt" }, svg);
        c.addEventListener("mouseenter", e => { gsap.to(c, { attr: { r: 14 }, duration: .15 }); showTip(e, `<b>${a.pos}ª · ${a.name}</b> (${a.noc})${a.dq ? " *" : ""}<br><span class="t-sub">${a.time} · CV ${fmt(a.cv)}% · G${a.g}</span>`); });
        c.addEventListener("mouseleave", () => { gsap.to(c, { attr: { r: 9 }, duration: .15 }); hideTip(); });
        pts.push(c);
        if (a.cv > 20) outlier = { c, a, x: x + off, y };
      });
    });
    const ann = S("g", {}, svg);
    // quebra do eixo: a outlier fica acima da escala
    const brk = S("path", { d: `M${box.l - 12},${box.t + 26} l10,-8 l10,8`, fill: "none", stroke: "var(--ink-3)", "stroke-width": 2.5 }, svg);
    if (outlier) {
      S("circle", { cx: outlier.x, cy: outlier.y, r: 22, fill: "none", stroke: "var(--g4)", "stroke-width": 3 }, ann);
      const t1 = S("text", { x: outlier.x - 34, y: outlier.y - 4, "text-anchor": "end", style: "font-family:var(--font-head);font-weight:700;font-size:28px;fill:var(--ink)" }, ann);
      t1.textContent = outlier.a.name.replace(/^(\w)\w+ /, "$1. ").replace(/(\w)(\w*)$/, (m, f, r) => f + r.toLowerCase()) + " (" + outlier.a.noc + ")";
      const t2 = S("text", { x: outlier.x - 34, y: outlier.y + 26, "text-anchor": "end", style: "font-size:20px;fill:var(--ink-2)" }, ann);
      t2.textContent = outlier.a.pos + "ª · " + outlier.a.time + " · CV " + fmt(outlier.a.cv) + "% (fora da escala)";
    }
    header(el, tl);
    tl.from(boxes, { autoAlpha: 0, scaleY: 0, transformOrigin: "50% 100%", stagger: .12, duration: .5 }, .3)
      .from(el.querySelectorAll(".bullets li:not(.dist-out)"), { autoAlpha: 0, y: 14, stagger: .15, duration: .4 }, .6);
    step();
    tl.from(pts, { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%", stagger: .012, duration: .25 })
      .from(el.querySelector(".hint"), { autoAlpha: 0, duration: .3 });
    step();
    tl.from(ann, { autoAlpha: 0, duration: .5 })
      .from(el.querySelector(".dist-out"), { autoAlpha: 0, y: 14, duration: .4 }, "<");
    step();
  };

  /* ---------- 13 · PACE POR SEGMENTO ---------- */
  FX[12] = (el, tl, step) => {
    const svg = el.querySelector("#seg-chart");
    const box = { l: 110, r: 1040, t: 20, b: 480 };
    const X = lin(0, 8, box.l + 30, box.r - 30), Y = lin(90, 108, box.b, box.t);
    const bands = S("g", {}, svg);
    const bStart = S("rect", { x: X(0) - 40, y: box.t, width: X(2) - X(0) + 80, height: box.b - box.t, fill: "rgba(200,102,90,.10)" }, bands);
    const bEnd = S("rect", { x: X(6) + 40, y: box.t, width: X(8) - X(6) - 10, height: box.b - box.t, fill: "rgba(200,102,90,.10)" }, bands);
    const bMid = [3, 5].map(i => S("rect", { x: X(i) - 36, y: box.t, width: 72, height: box.b - box.t, fill: "rgba(20,24,30,.07)" }, bands));
    segAxes(svg, X, Y, [90, 92, 94, 96, 98, 100, 102, 104, 106, 108], v => v + "%", box, "Segmento da prova (km)", "Pace relativo à média individual");
    S("line", { x1: box.l, x2: box.r, y1: Y(100), y2: Y(100), stroke: "var(--ink)", "stroke-width": 2, "stroke-dasharray": "7 7" }, svg);
    const tS = S("text", { x: X(0) - 30, y: box.t + 30, style: "font-family:var(--font-head);font-weight:700;font-size:24px;fill:var(--g4);letter-spacing:.06em" }, bands); tS.textContent = "INÍCIO";
    const tE = S("text", { x: X(8) + 24, y: box.t + 30, "text-anchor": "end", style: "font-family:var(--font-head);font-weight:700;font-size:24px;fill:var(--g4);letter-spacing:.06em" }, bands); tE.textContent = "FINAL";
    const lines = {}, dots = {};
    [4, 3, 2, 1].forEach(g => {
      const rel = groupRel(g), pts = rel.map((v, i) => [X(i), Y(v)]);
      const gg = S("g", { "data-g": g }, svg);
      lines[g] = S("path", { d: pathOf(pts), fill: "none", stroke: GHEX[g], "stroke-width": 5, "stroke-linejoin": "round" }, gg);
      dots[g] = pts.map((p, i) => {
        const c = S("circle", { cx: p[0], cy: p[1], r: 8, fill: GHEX[g], stroke: "#fff", "stroke-width": 2, style: "cursor:pointer" }, gg);
        c.addEventListener("mouseenter", e => showTip(e, `<b>G${g}</b> · ${SEG[i]} km<br><span class="t-sub">${fmt(rel[i])}% da média individual</span>`));
        c.addEventListener("mouseleave", hideTip);
        return c;
      });
    });
    // legenda clicável
    const leg = el.querySelector("#seg-legend"), on = { 1: true, 2: true, 3: true, 4: true };
    leg.innerHTML = TCC.groups.map(g => `<button data-g="${g.id}"><span class="chip bg-g${g.id}"></span>${g.label} · ${g.range}</button>`).join("");
    leg.querySelectorAll("button").forEach(b => b.onclick = () => {
      const g = +b.dataset.g, all = Object.values(on).every(Boolean);
      if (all) { for (const k in on) on[k] = (+k === g); } else if (on[g] && Object.values(on).filter(Boolean).length === 1) { for (const k in on) on[k] = true; } else on[g] = !on[g];
      leg.querySelectorAll("button").forEach(x => x.classList.toggle("off", !on[x.dataset.g]));
      for (const k in on) gsap.to(svg.querySelector(`g[data-g="${k}"]`), { opacity: on[k] ? 1 : .08, duration: .3 });
    });
    TCC.resetSeg = () => { for (const k in on) on[k] = true; leg.querySelectorAll("button").forEach(x => x.classList.remove("off")); svg.querySelectorAll("g[data-g]").forEach(g => g.style.opacity = 1); };

    header(el, tl);
    tl.from(leg, { autoAlpha: 0, duration: .4 }, .3)
      .from(el.querySelector(".seg-key"), { autoAlpha: 0, x: 30, duration: .5 }, .4);
    [1, 2, 3, 4].forEach((g, i) => {
      tl.fromTo(lines[g], { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.3, ease: "power1.inOut" }, .5 + i * .25)
        .from(dots[g], { scale: 0, transformOrigin: "50% 50%", stagger: .1, duration: .2 }, .5 + i * .25);
    });
    tl.set([bStart, bEnd, tS, tE, ...bMid], { autoAlpha: 0 }, 0);
    step();
    tl.to([bStart, tS], { autoAlpha: 1, duration: .4 })
      .to([bEnd, tE], { autoAlpha: 1, duration: .4 })
      .from(el.querySelector(".seg-b1"), { autoAlpha: 0, y: 14, duration: .4 }, "<");
    step();
    tl.to([bStart, bEnd, tS, tE], { autoAlpha: 0, duration: .3 })
      .to(bMid, { autoAlpha: 1, duration: .4 })
      .from(el.querySelector(".seg-b2"), { autoAlpha: 0, y: 14, duration: .4 }, "<");
    step();
  };

  /* ---------- 14 · DISCUSSÃO 1 (grupo da frente) ---------- */
  FX[13] = (el, tl, step) => {
    const svg = el.querySelector("#pack-chart");
    const box = { l: 90, r: 840, t: 20, b: 400 };
    const X = lin(0, 8, box.l + 20, box.r - 20), Y = lin(88, 112, box.b, box.t);
    segAxes(svg, X, Y, [88, 94, 100, 106, 112], v => v + "%", box, null, null);
    S("line", { x1: box.l, x2: box.r, y1: Y(100), y2: Y(100), stroke: "var(--ink)", "stroke-width": 2, "stroke-dasharray": "7 7" }, svg);
    const top5 = A.filter(a => a.pos <= 5);
    const shades = ["#1C3B57", "#2F5D84", "#4677A3", "#5F8FBB", "#86AACB"];
    const lines = top5.map((a, i) => S("path", { d: pathOf(a.rel.map((v, s) => [X(s), Y(v)])), fill: "none", stroke: shades[i], "stroke-width": 4, "stroke-linejoin": "round", opacity: .9 }, svg));
    const names = S("text", { x: box.l + 10, y: box.t + 26, style: "font-size:19px;fill:var(--ink-3)" }, svg);
    names.textContent = "Hassan · Assefa · Obiri · Lokedi · Shankule";
    header(el, tl);
    tl.from(el.querySelector(".disc-main"), { autoAlpha: 0, x: -30, duration: .6 }, .3);
    step();
    tl.from(el.querySelector(".d-lit"), { autoAlpha: 0, y: 14, duration: .4 });
    step();
    tl.from(el.querySelector(".d-tat"), { autoAlpha: 0, y: 14, duration: .4 })
      .from(el.querySelector(".pack-wrap"), { autoAlpha: 0, duration: .4 }, "<")
      .fromTo(lines, { drawSVG: "0%" }, { drawSVG: "100%", duration: 1.4, stagger: .12, ease: "power1.inOut" }, "<.2")
      .from(names, { autoAlpha: 0, duration: .4 }, "<.4");
    step();
  };

  /* ---------- 15 · DISCUSSÃO 2 ---------- */
  FX[14] = (el, tl, step) => {
    header(el, tl); step();
    el.querySelectorAll(".d2").forEach(c => { tl.from(c, { autoAlpha: 0, y: 26, duration: .5 }); step(); });
  };

  /* ---------- 16 · LIMITAÇÕES ---------- */
  FX[15] = (el, tl, step) => {
    header(el, tl);
    tl.from(el.querySelectorAll(".lim"), { autoAlpha: 0, y: 26, stagger: .12, duration: .45 }, .3);
    step();
  };

  /* ---------- 17 · CONCLUSÃO ---------- */
  FX[16] = (el, tl, step) => {
    header(el, tl); step();
    el.querySelectorAll(".concl").forEach(c => { tl.from(c, { autoAlpha: 0, x: -30, duration: .5 }); step(); });
  };

  /* ---------- 18 · REFERÊNCIAS ---------- */
  FX[17] = (el, tl, step) => {
    header(el, tl);
    tl.from(el.querySelectorAll(".refs p"), { autoAlpha: 0, stagger: .03, duration: .3 }, .3);
    step();
  };

  /* ---------- 19 · OBRIGADO ---------- */
  FX[18] = (el, tl, step) => {
    tl.from(el.querySelector(".end-finish"), { scaleX: 0, transformOrigin: "left", duration: .9, ease: "power3.out" }, 0)
      .from(el.querySelector(".end-logo"), { autoAlpha: 0, y: -16, duration: .5 }, .2)
      .from(el.querySelector(".end-title"), { autoAlpha: 0, y: 40, duration: .7 }, .35)
      .from(el.querySelectorAll(".end-name, .end-mail"), { autoAlpha: 0, stagger: .15, duration: .5 }, .7);
    step();
  };

  TCC.FX = FX;
})();
