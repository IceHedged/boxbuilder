/* Van steekpatroon naar draad in 3D. De naaivolgorde komt uit de kern van StabApp (STABKERN.write).
   Assen: x = diepte vanaf de rug, y = langs de rug (kop boven), z = dikte (voorkant boven). Maten in mm. */
const DRAAD = (() => {
  "use strict";
  /* stukken op de kaft, in de volgorde van het naaien. face 1 = voor, -1 = achter */
  function stukken(inst) {
    const H = STABKERN.holesOf(inst), st = STABKERN.write(inst), sleutel = (a, b) => STABKERN.itemKeyStr(["line", Math.min(a, b), Math.max(a, b)]);
    const lijnen = [], om = [];
    const punten = new Map();                       // schuine omslagen naar hetzelfde punt liggen naast elkaar op de rug
    for (const s of st) for (const w of s.wrap_data) if (w.kind === "angled" || w.kind === "bridge") { const p = +w.point; if (!punten.has(p)) punten.set(p, []); punten.get(p).push(s.hole); }
    for (const l of punten.values()) l.sort((a, b) => H.get(a)[0] - H.get(b)[0] || a - b);
    const plek = (p, h, d) => { const l = punten.get(p), i = l.indexOf(h); return p + (i - (l.length - 1) / 2) * d * 0.7; };
    const wrap = (h, e, d) => om.push({ h, ...e, d });
    return (d) => {
      lijnen.length = om.length = 0; let n = 0;
      const face = (k) => (k === "front" ? 1 : -1);
      for (const s of st) {
        if (s.segment) lijnen.push({ a: s.segment[0], b: s.segment[1], f: face(s.segment[2]), key: sleutel(s.segment[0], s.segment[1]), n: n++ });
        const f0 = s.verb === "enter" ? -1 : 1;     // na het gat is de draad aan deze kant
        const rand = (k) => wrap(s.hole, { soort: k, f: f0, n: n++, key: k === "spine" ? "swrap|" + s.hole : k + s.hole }, d);
        for (const w of s.wrap_data) {
          if (w.kind === "angled") { const p = +w.point; wrap(s.hole, { soort: "spine", f: f0, n: n++, px: plek(p, s.hole, d), key: STABKERN.itemKeyStr(["wrap", s.hole, p]) }, d); }
          else if (w.kind === "bridge") { const p = +w.point; wrap(s.hole, { soort: "spine", f: f0, n: n++, px: plek(p, s.hole, d), naar: +w.to, key: STABKERN.itemKeyStr(["bridge", s.hole, +w.to]) }, d); }
          else rand(w.kind);
        }
        if (s.edge) wrap(s.hole, { soort: s.edge, f: -1, n: n++, key: s.edge + s.hole }, d);
      }
      if (!inst.hidden_knot) {
        const laatst = st[st.length - 1];
        if (inst.tie) { const [a, b] = inst.tie, ver = b === inst.knot ? a : b; lijnen.push({ a: ver, b: inst.knot, f: 1, key: sleutel(a, b), n: n++ }); }
        else if (inst.tie_wrap) wrap(inst.knot, { soort: inst.tie_wrap, f: laatst.verb === "enter" ? -1 : 1, n: n++, key: inst.tie_wrap + inst.knot }, d);
      }
      return { lijnen, om, H };
    };
  }

  function kruis(p, q, p2, q2) {
    const ax = q[0] - p[0], ay = q[1] - p[1], bx = q2[0] - p2[0], by = q2[1] - p2[1], den = ax * by - ay * bx;
    if (Math.abs(den) < 1e-9) return null;
    const t = ((p2[0] - p[0]) * by - (p2[1] - p[1]) * bx) / den, u = ((p2[0] - p[0]) * ay - (p2[1] - p[1]) * ax) / den;
    return t > 0.01 && t < 0.99 && u > 0.01 && u < 0.99 ? [t, u] : null;
  }

  /* paden: lijsten van punten [x,y,z] voor de buizen. m = { d, zv, za, yk, ys }: dikte draad, voor- en achtervlak, kop en staart van de kaft */
  function paden(inst, m) {
    const { d, zv, za, yk, ys } = m, r = d / 2, { lijnen, om, H } = stukken(inst)(d);
    const P = (h) => { const q = H.get(h); return [q[1], inst.spine - q[0]]; };
    const vlak = [];                                 // rechte stukken op een plat
    for (const l of lijnen) vlak.push({ ...l, p: P(l.a), q: P(l.b), gat: [1, 1] });
    for (const w of om) {
      const p = P(w.h), eind = w.naar ? P(w.naar) : p;
      const e = w.soort === "spine" ? [0, w.px === undefined ? p[1] : inst.spine - w.px] : w.soort === "head" ? [p[0], yk] : [p[0], ys];
      const uit = w.soort === "spine" ? [-1, 0] : w.soort === "head" ? [0, 1] : [0, -1];
      w.uit = uit; w.e = e;
      const in_ = [e[0] - uit[0] * 0.5, e[1] - uit[1] * 0.5];
      w.s1 = { f: w.f, p, q: in_, key: w.key, n: w.n, gat: [1, 0] }; w.s2 = { f: -w.f, p: in_, q: eind, key: w.key, n: w.n, gat: [0, 1] };
      vlak.push(w.s1, w.s2);
    }
    // wie ligt boven bij een kruising: de latere draad, tenzij het weefschema "onder" zegt
    const onder = new Set();
    for (const w of inst.weave || []) { const o = STABKERN.itemKeyStr(STABKERN.itemKey(w.over)), u = STABKERN.itemKeyStr(STABKERN.itemKey(w.under)); onder.add(u + "#" + o + "#1"); onder.add((w.back ?? "same") === "same" ? u + "#" + o + "#-1" : o + "#" + u + "#-1"); }
    for (const v of vlak) v.bult = [];
    for (let i = 0; i < vlak.length; i++) for (let j = 0; j < i; j++) {
      let a = vlak[i], b = vlak[j]; if (a.f !== b.f || a.key === b.key) continue;
      const k = kruis(a.p, a.q, b.p, b.q); if (!k) continue;
      const boven = onder.has(a.key + "#" + b.key + "#" + a.f) || (a.n < b.n && !onder.has(b.key + "#" + a.key + "#" + a.f)) ? b : a;
      boven.bult.push(boven === a ? k[0] : k[1]);
    }
    const z = (f, h) => (f > 0 ? zv + h : za - h);
    const recht = (v) => {                            // van gat (of rand) naar gat (of rand), met bulten over andere draden
      const dx = v.q[0] - v.p[0], dy = v.q[1] - v.p[1], L = Math.hypot(dx, dy) || 1e-6, ux = dx / L, uy = dy / L, uit = [], b = 0.75, w = 2.1 * d;
      const at = (s, h) => uit.push([v.p[0] + ux * s, v.p[1] + uy * s, z(v.f, h)]);
      const hoog = (s) => { let h = 0; for (const t of v.bult) { const e = Math.abs(s - t * L) / w; if (e < 1) h = Math.max(h, d * 0.92 * (0.5 + 0.5 * Math.cos(Math.PI * e))); } return r * 0.86 + h; };
      const s0 = v.gat[0] ? b : 0, s1 = v.gat[1] ? L - b : L;
      if (v.gat[0]) for (const a of [0, 0.35, 0.7]) at(b * a * a, -1.5 + (1.5 + r) * Math.sin(a * Math.PI / 2));
      const n = Math.max(2, Math.ceil((s1 - s0) / (v.bult.length ? 0.55 : 4)));
      if (s1 > s0) for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; at(s, hoog(s)); }
      if (v.gat[1]) for (const a of [0.7, 0.35, 0]) at(L - b * a * a, -1.5 + (1.5 + r) * Math.sin(a * Math.PI / 2));
      return uit;
    };
    const uit = lijnen.map((_, i) => recht(vlak[i]));
    for (const w of om) {
      const pad = recht(w.s1), R = 0.5 + r * 0.9, hoek = (f, om_) => { for (let i = 1; i < 6; i++) { const a = (om_ ? 6 - i : i) / 6 * Math.PI / 2; pad.push([w.e[0] - w.uit[0] * 0.5 + w.uit[0] * Math.sin(a) * R, w.e[1] - w.uit[1] * 0.5 + w.uit[1] * Math.sin(a) * R, f > 0 ? zv - 0.5 + Math.cos(a) * R : za + 0.5 - Math.cos(a) * R]); } };
      hoek(w.f, false); hoek(-w.f, true);
      uit.push(pad.concat(recht(w.s2)));
    }
    if (!inst.hidden_knot) {                          // de knoop bij gat 1, met twee korte einden
      const [x, y] = P(inst.knot), k = 0.42 * d, kn = [];
      for (let i = 0; i <= 60; i++) { const t = i / 60 * Math.PI * 2; kn.push([x + k * (Math.sin(t) + 2 * Math.sin(2 * t)), y + k * (Math.cos(t) - 2 * Math.cos(2 * t)), zv + d * 0.95 - k * 0.8 * Math.sin(3 * t)]); }
      uit.push(kn);
      for (const [hx, hy] of [[0.86, -0.5], [0.5, 0.86]]) { const e = []; for (let i = 0; i <= 10; i++) { const s = i / 10, l = 5.5 * s; e.push([x + hx * l - hy * 0.8 * s * s, y + hy * l + hx * 0.8 * s * s, zv + r + d * 0.8 * (1 - s) ** 2]); } uit.push(e); }
    }
    // lengte: het zichtbare deel plus elke doorsteek door kaft en blok (de buizen gaan zelf 1,5 mm het gat in)
    const zicht = uit.slice(0, lijnen.length + om.length), door = (vlak.reduce((n, v) => n + v.gat[0] + v.gat[1], 0) / 2) * Math.max(0, zv - za - 3);
    return { paden: uit, gaten: [...H.keys()].map(P), lengte: door + zicht.reduce((s, p) => s + p.reduce((q, v, i) => q + (i ? Math.hypot(v[0] - p[i - 1][0], v[1] - p[i - 1][1], v[2] - p[i - 1][2]) : 0), 0), 0) };
  }

  /* buizen met de garentextuur: u = rondom, v = langs de draad (1 = lengte van de scan) */
  function buis(lijst, r, lengte, rond = 10) {
    let nv = 0, ni = 0; for (const p of lijst) { nv += p.length * (rond + 1); ni += (p.length - 1) * rond * 6; }
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni);
    let o = 0, k = 0, start = 0; const t = [0, 0, 0], n = [0, 0, 0], b = [0, 0, 0];
    for (const p of lijst) {
      let s = start; start = (start + 0.381966) % 1;  // elk stuk begint op een andere plek van de scan
      n[0] = 0.013; n[1] = 0.017; n[2] = 1;
      p.forEach((q, i) => {
        const a = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 1)]; for (let e = 0; e < 3; e++) t[e] = c[e] - a[e];
        let l = Math.hypot(...t) || 1; t[0] /= l; t[1] /= l; t[2] /= l;
        let dt = n[0] * t[0] + n[1] * t[1] + n[2] * t[2]; for (let e = 0; e < 3; e++) n[e] -= t[e] * dt;
        l = Math.hypot(...n); if (l < 1e-3) { n[0] = -t[1]; n[1] = t[0]; n[2] = 0; l = Math.hypot(...n) || 1; } n[0] /= l; n[1] /= l; n[2] /= l;
        b[0] = t[1] * n[2] - t[2] * n[1]; b[1] = t[2] * n[0] - t[0] * n[2]; b[2] = t[0] * n[1] - t[1] * n[0];
        if (i) s += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1], q[2] - p[i - 1][2]) / lengte;
        for (let j = 0; j <= rond; j++) {
          const h = j / rond * Math.PI * 2, x = Math.cos(h), y = Math.sin(h), v = o + j;
          for (let e = 0; e < 3; e++) { const m = x * n[e] + y * b[e]; nor[v * 3 + e] = m; pos[v * 3 + e] = q[e] + m * r; }
          uv[v * 2] = j / rond; uv[v * 2 + 1] = s;
          if (i && j < rond) { const a = v - rond - 1; idx[k++] = a; idx[k++] = a + 1; idx[k++] = v; idx[k++] = v; idx[k++] = a + 1; idx[k++] = v + 1; }
        }
        o += rond + 1;
      });
    }
    return { pos, nor, uv, idx };
  }
  return { paden, buis };
})();
