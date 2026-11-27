/* =========================================================
   Corredora LOW POLY com esqueleto (skinning 2D) — SVG + GSAP
   - Contorno anatômico desenhado em perfil (pose de repouso)
   - Triangulação de Delaunay → facetas
   - Cada vértice é ligado a ossos (pelve, tronco, cabeça, coxa, canela, pé,
     braço, antebraço, mão) com pesos suaves → dobras sem emendas
   - Fragmentos triangulares se desprendem para trás (velocidade)
   Uso: const r = TCC.makeRunner(grupoSVG, { cycle: 1.9 });
        r.play(); r.pause(); r.setPhase(.3); r.hideFragments(true);
   ========================================================= */
window.TCC = window.TCC || {};
TCC.makeRunner = function (root, opts) {
  opts = opts || {};
  const NS = "http://www.w3.org/2000/svg";
  const E = (t, a, p) => { const n = document.createElementNS(NS, t); for (const k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; };
  const PAL = opts.palette || ["#0B3D1C", "#0F4D23", "#14602C", "#1A6E31", "#1D7A35", "#258A3E", "#2F9C48", "#3DAA52", "#55B85A", "#7BC44E", "#9FD35E", "#BFE38A"];

  let seed = opts.seed || 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const jit = a => (rnd() - .5) * 2 * a;

  /* ---------------- geometria ---------------- */
  function inside(p, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i], b = poly[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function densify(poly, maxLen) {
    const out = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maxLen));
      for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
    }
    return out;
  }
  function delaunay(P) {
    const n = P.length, pts = P.slice();
    pts.push([-1e4, -1e4], [1e4, -1e4], [0, 1e4]);
    const cc = (a, b, c) => {
      const [ax, ay] = pts[a], [bx, by] = pts[b], [cx, cy] = pts[c];
      const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
      const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / d;
      const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / d;
      return { x: ux, y: uy, r2: (ax - ux) ** 2 + (ay - uy) ** 2 };
    };
    let tris = [{ v: [n, n + 1, n + 2], c: cc(n, n + 1, n + 2) }];
    for (let i = 0; i < n; i++) {
      const [px, py] = pts[i], bad = [], keep = [];
      for (const t of tris) ((px - t.c.x) ** 2 + (py - t.c.y) ** 2 < t.c.r2 ? bad : keep).push(t);
      const edges = new Map();
      for (const t of bad) for (let k = 0; k < 3; k++) {
        const a = t.v[k], b = t.v[(k + 1) % 3], key = a < b ? a + "_" + b : b + "_" + a;
        edges.has(key) ? edges.delete(key) : edges.set(key, [a, b]);
      }
      tris = keep;
      for (const [a, b] of edges.values()) tris.push({ v: [a, b, i], c: cc(a, b, i) });
    }
    return tris.filter(t => t.v.every(x => x < n)).map(t => t.v);
  }
  function buildMesh(outline, spacing, edgeLen) {
    const ring = densify(outline, edgeLen);
    const xs = outline.map(p => p[0]), ys = outline.map(p => p[1]);
    const pts = ring.slice();
    for (let y = Math.min(...ys) + spacing * .5; y < Math.max(...ys); y += spacing * .87)
      for (let x = Math.min(...xs) + spacing * .5; x < Math.max(...xs); x += spacing) {
        const p = [x + jit(spacing * .3), y + jit(spacing * .3)];
        if (inside(p, outline) && ring.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > spacing * .45)) pts.push(p);
      }
    const nearEdge = m => {
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i], b = outline[(i + 1) % outline.length];
        const dx = b[0] - a[0], dy = b[1] - a[1];
        const t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dy) / (dx * dx + dy * dy)));
        if (Math.hypot(m[0] - a[0] - t * dx, m[1] - a[1] - t * dy) < 1.5) return true;
      }
      return false;
    };
    const ok = m => inside(m, outline) || nearEdge(m);
    const tris = delaunay(pts).filter(([a, b, c]) => {
      const A = pts[a], Bp = pts[b], C = pts[c];
      const cen = [(A[0] + Bp[0] + C[0]) / 3, (A[1] + Bp[1] + C[1]) / 3];
      if (!inside(cen, outline)) return false;
      return [[A, Bp], [Bp, C], [A, C]].every(([p, q]) => [.25, .5, .75].every(t => ok([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])));
    });
    return { pts, tris };
  }

  /* ---------------- esqueleto (pose de repouso, quadril na origem) ---------------- */
  const bones = [];
  const B = {};
  function bone(name, parent, j, e) { const b = { name, parent: parent ? B[parent] : null, j, e, a: 0, M: null }; B[name] = b; bones.push(b); }
  bone("pelvis", null, [0, 0], [-2, -70]);
  bone("chest", "pelvis", [-2, -70], [4, -196]);
  bone("head", "chest", [4, -200], [8, -262]);
  bone("tail", "head", [-18, -262], [-62, -212]);
  for (const s of ["N", "F"]) {
    bone("thigh" + s, "pelvis", [0, 0], [0, 118]);
    bone("shin" + s, "thigh" + s, [0, 118], [0, 226]);
    bone("foot" + s, "shin" + s, [0, 226], [34, 238]);
    bone("uarm" + s, "chest", [4, -196], [4, -106]);
    bone("farm" + s, "uarm" + s, [4, -106], [4, -26]);
    bone("hand" + s, "farm" + s, [4, -26], [6, 4]);
  }
  const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
  function rotAbout(j, deg) {
    const r = deg * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return [c, s, -s, c, j[0] - c * j[0] + s * j[1], j[1] - s * j[0] - c * j[1]];
  }
  let rootM = [1, 0, 0, 1, 0, 0];
  function solve() { for (const b of bones) b.M = mul(b.parent ? b.parent.M : rootM, rotAbout(b.j, b.a)); }

  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }
  function weightsFor(p, names) {
    const w = names.map(nm => { const d = segDist(p, B[nm].j, B[nm].e); return [nm, 1 / Math.pow(d + 6, 4)]; })
      .sort((x, y) => y[1] - x[1]).slice(0, 2);
    const s = w[0][1] + w[1][1];
    return w.map(([nm, v]) => [B[nm], v / s]);
  }

  /* ---------------- contornos (perfil, frente = +x) ---------------- */
  const BODY = [
    [8, -292], [-8, -289], [-20, -280], [-25, -264], [-23, -248], [-15, -236], [-11, -224], [-14, -212],
    [-22, -200], [-28, -182], [-28, -160], [-24, -136], [-17, -112], [-15, -88], [-20, -62], [-30, -40],
    [-36, -18], [-34, 4], [-26, 22], [-26, 46], [-24, 74], [-20, 98], [-15, 116], [-19, 134], [-24, 154],
    [-22, 176], [-15, 198], [-11, 214], [-15, 228], [-12, 240], [6, 242], [30, 241], [43, 236], [40, 229],
    [22, 220], [11, 210], [12, 188], [13, 160], [16, 136], [19, 120], [21, 104], [24, 78], [25, 48], [22, 20],
    [19, -4], [22, -30], [24, -58], [25, -84], [27, -108], [33, -132], [42, -150], [45, -162], [40, -176],
    [30, -190], [24, -204], [21, -218], [25, -230], [31, -236], [33, -243], [39, -251], [36, -258], [33, -268],
    [30, -281], [20, -290]
  ];
  const LEG = [
    [-30, -28], [-34, -6], [-26, 22], [-26, 46], [-24, 74], [-20, 98], [-15, 116], [-19, 134], [-24, 154],
    [-22, 176], [-15, 198], [-11, 214], [-15, 228], [-12, 240], [6, 242], [30, 241], [43, 236], [40, 229],
    [22, 220], [11, 210], [12, 188], [13, 160], [16, 136], [19, 120], [21, 104], [24, 78], [25, 48], [22, 20], [19, -10], [0, -34]
  ];
  const ARM = [
    [-6, -214], [10, -210], [19, -196], [18, -170], [15, -142], [12, -118], [11, -104], [13, -86], [12, -58],
    [9, -34], [8, -26], [14, -18], [15, -4], [11, 8], [1, 11], [-6, 4], [-6, -12], [-4, -26], [-7, -48],
    [-11, -80], [-12, -104], [-14, -128], [-16, -160], [-17, -190]
  ];
  const TAIL = [
    [-12, -276], [-28, -280], [-44, -273], [-56, -258], [-63, -238], [-63, -218], [-58, -200], [-55, -212],
    [-52, -230], [-44, -246], [-30, -255], [-18, -258]
  ];

  /* ---------------- partes ---------------- */
  const trail = E("g", {}, root);
  const fig = E("g", {}, root);
  const front = E("g", {}, root);
  const parts = [];
  function part(outline, names, dark, spacing) {
    const m = buildMesh(outline, spacing, spacing * .7);
    const xs = outline.map(p => p[0]), ys = outline.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const W = m.pts.map(p => weightsFor(p, names));
    const g = E("g", {}, fig);
    const polys = m.tris.map(([a, b, c]) => {
      const cx = (m.pts[a][0] + m.pts[b][0] + m.pts[c][0]) / 3, cy = (m.pts[a][1] + m.pts[b][1] + m.pts[c][1]) / 3;
      let v = 5.6 + ((cx - x0) / (x1 - x0) - .5) * 5 - ((cy - y0) / (y1 - y0) - .4) * 1.8 + jit(2.6) - dark;
      v = Math.max(0, Math.min(PAL.length - 1, Math.round(v)));
      return E("polygon", { fill: PAL[v], stroke: PAL[v], "stroke-width": .9, "stroke-linejoin": "round" }, g);
    });
    const out = new Float32Array(m.pts.length * 2);
    const p = {
      tris: m.tris.length,
      update() {
        for (let i = 0; i < m.pts.length; i++) {
          const [x, y] = m.pts[i]; let X = 0, Y = 0;
          for (const [b, w] of W[i]) { const M = b.M; X += w * (M[0] * x + M[2] * y + M[4]); Y += w * (M[1] * x + M[3] * y + M[5]); }
          out[2 * i] = X; out[2 * i + 1] = Y;
        }
        m.tris.forEach(([a, b, c], k) => polys[k].setAttribute("points",
          `${out[2 * a].toFixed(1)},${out[2 * a + 1].toFixed(1)} ${out[2 * b].toFixed(1)},${out[2 * b + 1].toFixed(1)} ${out[2 * c].toFixed(1)},${out[2 * c + 1].toFixed(1)}`));
      }
    };
    parts.push(p);
    return p;
  }
  part(ARM, ["uarmF", "farmF", "handF"], 2.4, 22);
  part(LEG, ["pelvis", "thighF", "shinF", "footF"], 2.4, 26);
  part(TAIL, ["head", "tail"], 1.2, 18);
  part(BODY, ["pelvis", "chest", "head", "thighN", "shinN", "footN"], 0, 26);
  part(ARM, ["uarmN", "farmN", "handN"], -.4, 22);

  /* ---------------- fragmentos de velocidade ---------------- */
  const spawns = [
    { x: -75, y: -285, w: 35, h: 85 },
    { x: -45, y: -200, w: 30, h: 130 },
    { x: -55, y: -50, w: 40, h: 90 },
    { x: -120, y: 40, w: 90, h: 150 }
  ];
  const frags = [];
  const NFR = opts.fragments ?? 46;
  for (let i = 0; i < NFR; i++) {
    const s = 7 + rnd() * 18;
    frags.push(E("polygon", { points: `0,${-s * .6} ${s * .75},${s * .45} ${-s * .55},${s * .35}`, fill: PAL[3 + Math.floor(rnd() * 8)] }, i % 7 === 0 ? front : trail));
  }
  const fragTl = gsap.timeline({ paused: true });
  frags.forEach((f, i) => {
    const pick = () => spawns[Math.floor(Math.random() * spawns.length)];
    let sp = pick();
    fragTl.fromTo(f,
      { x: () => (sp = pick(), sp.x + Math.random() * sp.w), y: () => sp.y + Math.random() * sp.h, rotation: () => Math.random() * 360, scale: () => .6 + Math.random() * .7, opacity: 0, transformOrigin: "50% 50%" },
      {
        keyframes: [{ opacity: () => .6 + Math.random() * .4, duration: .25 }, { opacity: 0, duration: .75, ease: "power1.in" }],
        x: () => "-=" + (130 + Math.random() * 230), y: () => "+=" + (Math.random() * 50 - 25),
        rotation: () => "+=" + (Math.random() * 240 - 120), scale: .25,
        duration: () => 2.6 + Math.random() * 1.8, ease: "power1.out", repeat: -1, repeatRefresh: true
      }, (i / frags.length) * 3.4);
  });

  /* ---------------- ciclo de corrida ---------------- */
  const TAU = Math.PI * 2;
  function pose(p) {
    const s = t => Math.sin(TAU * t);
    for (const [S, ph] of [["N", p], ["F", p + .5]]) {
      B["thigh" + S].a = -18 - 46 * s(ph);
      B["shin" + S].a = 10 + 102 * Math.pow(Math.max(0, Math.sin(TAU * ph + 2.2)), 1.2);
      B["foot" + S].a = -4 + 30 * Math.max(0, Math.sin(TAU * ph - .5));
      B["uarm" + S].a = 12 + 50 * s(ph);
      B["farm" + S].a = -98 - 14 * s(ph);
      B["hand" + S].a = -8;
    }
    B.pelvis.a = 0;
    B.chest.a = 2 * s(2 * p);
    B.head.a = -7;
    B.tail.a = 10 * Math.sin(TAU * 2 * p + 1.2);
    const lean = 9, bob = -8 * Math.cos(TAU * 2 * p);
    rootM = mul([1, 0, 0, 1, 0, bob], rotAbout([0, 0], lean));
  }
  const st = { p: opts.phase || 0 };
  function draw() {
    if (opts.rest) { bones.forEach(b => b.a = 0); rootM = [1, 0, 0, 1, 0, 0]; }
    else pose(st.p % 1);
    solve();
    parts.forEach(pt => pt.update());
  }
  draw();
  const loop = gsap.to(st, { p: "+=1", duration: opts.cycle || 1.9, ease: "none", repeat: -1, onUpdate: draw, paused: true });
  return {
    loop, fragTl, triCount: parts.reduce((s, p) => s + p.tris, 0),
    play() { loop.play(); fragTl.play(); },
    pause() { loop.pause(); fragTl.pause(); },
    setPhase(v) { st.p = v; draw(); },
    hideFragments(h) { trail.style.display = front.style.display = h ? "none" : ""; }
  };
};
