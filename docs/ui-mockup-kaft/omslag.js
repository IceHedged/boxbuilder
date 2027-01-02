/* De omslag als ketting van borden en knepen, in doorsnede (x = diepte vanaf de rug, z = dikte).
   Elk punt van de kaft heeft vlakke maten: s = afstand vanaf de rug, y = hoogte, n = diepte onder het linnen (n <= 0).
   Een stand (hoeken van de knepen) geeft de plaats in de ruimte. */
const OMSLAG = (() => {
  "use strict";
  const klem = (v, a, b) => Math.max(a, Math.min(b, v)), zacht = (t) => { t = klem(t, 0, 1); return t * t * (3 - 2 * t); }, N = 28;
  /* de delen van een kant. soort: geen, enkel of notebook; m: breedte (kaft), strook S, kneep k, bord c, blok T, ruimte h voor de draad */
  function delen(soort, m) {
    const { breedte: W, S, k, c, T, h } = m, fout = [];
    if (soort === "geen") return { keten: [bord("plat", 0, W)], fout };
    if (soort === "enkel") { if (W - S - k < 25) fout.push("smalplat"); return { keten: [bord("strook", 0, S), kneep(S, S + k, 0), bord("plat", S + k, Math.max(W, S + k + 10))], fout }; }
    const R = 2 * k / Math.PI;                         // een knip van 90 graden neemt R in beide richtingen
    let A = S + h - R, B = T + 2 * c + 2 * h - 2 * R;  // klapdeel tot de rug; rugdeel van voorkant tot achterkant
    B += m.erbij || 0; if (B >= 9) A += m.rug || 0;   // KR10: ruimte voor een verhoogde vorm
    if (B < 4) { fout.push("dunblok"); B = 4; } if (A < 5) A = 5; A = Math.ceil(A * 2 - 1e-6) / 2; B = Math.ceil(B * 2 - 1e-6) / 2;   // hele halve mm: zo is het bord te snijden
    const a0 = S + k, a1 = a0 + A, b0 = a1 + k, b1 = b0 + B, c0 = b1 + k;
    if (W - c0 < 25) fout.push("smalplat");
    return { keten: [bord("strook", 0, S), kneep(S, a0, 0), bord("klapdeel", a0, a1), kneep(a1, b0, 1), bord("rugdeel", b0, b1), kneep(b1, c0, 2), bord("plat", c0, Math.max(W, c0 + 10))], fout };
  }
  const bord = (naam, a, b) => ({ naam, a, b }), kneep = (a, b, nr) => ({ naam: "kneep", kneep: true, a, b, nr });

  /* hoeken in graden bij stand 0 (dicht) tot 1 (open of omgeslagen) */
  function hoeken(type, p) {
    if (type === "geen") return [0, 0, 0];
    if (type === "enkel") return [180 * zacht(p), 0, 0];
    const a = 90 * zacht((p - 0.4) / 0.6); return [180 * zacht(p / 0.52), a, a];
  }
  /* een knip van 180 graden ligt als een lus: q trekt de twee benen naar elkaar toe tot op afstand h */
  const cacheQ = new Map();
  function lusQ(ver) {
    const s = ver.toFixed(3); if (cacheQ.has(s)) return cacheQ.get(s);
    const f = (q) => { let t = 0; for (let i = 0; i < 80; i++) { const u = (i + 0.5) / 80; t += Math.sin(Math.PI * (u - q / 2 / Math.PI * Math.sin(2 * Math.PI * u))) / 80; } return t; };
    let a = 0, b = 2.6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; f(m) > ver ? (a = m) : (b = m); } cacheQ.set(s, a); return a;
  }
  /* stand van de hele ketting. kant 1 = voor (normaal naar boven), -1 = achter. Geeft op(s) -> x,z,t,n */
  function stand(keten, hk, m, kant, z0) {
    let x = 0, z = z0, f = 0; const deel = [], diep = Math.max(0, m.c - 0.7);
    for (const d of keten) {
      if (!d.kneep) { const c = Math.cos(f), s = Math.sin(f); deel.push({ d, x, z, c, s }); x += c * (d.b - d.a); z += s * (d.b - d.a); continue; }
      const th = (hk[d.nr] || 0) * Math.PI / 180 * kant, L = d.b - d.a, q = lusQ(klem((m.h + (d.nr ? 0 : m.klap || 0)) / L, 0.05, 0.63)) * zacht((Math.abs(th) - 1.7) / 1.4), dal = diep * klem(1 - Math.abs(th) / 1.1, 0, 1), P = [];
      const fi = (u) => f + th * (u - q / 2 / Math.PI * Math.sin(2 * Math.PI * u));
      for (let i = 0; i <= N; i++) { const u = i / N; if (i) { const h = fi(u - 0.5 / N); x += Math.cos(h) * L / N; z += Math.sin(h) * L / N; } const h = fi(u), g = -dal * zacht(u / 0.26) * zacht((1 - u) / 0.26) * kant; P.push([x - Math.sin(h) * g, z + Math.cos(h) * g]); }
      f += th; deel.push({ d, P });
    }
    return (s) => {
      const e = deel.find((q) => s <= q.d.b + 1e-6) || deel[deel.length - 1];
      if (!e.d.kneep) { const v = s - e.d.a; return { x: e.x + e.c * v, z: e.z + e.s * v, tx: e.c, tz: e.s, nx: -e.s * kant, nz: e.c * kant }; }
      const u = klem((s - e.d.a) / (e.d.b - e.d.a), 0, 1) * N, i = Math.min(N - 1, Math.floor(u)), w = u - i, a = e.P[i], b = e.P[i + 1], v = e.P[Math.max(0, i - 1)], y = e.P[Math.min(N, i + 2)];
      const lerp = (p, q, w) => p + (q - p) * w, g0 = [b[0] - v[0], b[1] - v[1]], g1 = [y[0] - a[0], y[1] - a[1]]; let tx = lerp(g0[0], g1[0], w), tz = lerp(g0[1], g1[1], w); const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      return { x: lerp(a[0], b[0], w), z: lerp(a[1], b[1], w), tx, tz, nx: -tz * kant, nz: tx * kant };
    };
  }

  /* de huid: driehoeken in vlakke maten, per onderdeel. Bij een nieuwe stand verandert alleen de plaats. */
  class Huid {
    constructor(keten, m, kant) { this.keten = keten; this.m = m; this.kant = kant; this.delen = new Map(); }
    lijst(k) { if (!this.delen.has(k)) this.delen.set(k, { v: [], uv: [], i: [] }); return this.delen.get(k); }
    /* veelhoek [s,y,n,uvx?,uvy?] met normaal [nt,ny,nn] in het vlak van de kaft; norm mag per punt */
    vlak(k, p, norm) { const D = this.lijst(k), o = D.v.length; p.forEach((q, i) => { const w = Array.isArray(norm[0]) ? norm[i] : norm; D.v.push([q[0], q[1], q[2], ...w]); D.uv.push((q[3] ?? q[0]) * this.kant, q[4] ?? q[1]); }); for (let i = 1; i < p.length - 1; i++) D.i.push(o, o + i, o + i + 1); }
  }
  function snij(p, as, w, groter) { // halfvlak
    const uit = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], u = groter ? a[as] - w : w - a[as], v = groter ? b[as] - w : w - b[as]; if (u >= -1e-9) uit.push(a); if ((u > 1e-9 && v < -1e-9) || (u < -1e-9 && v > 1e-9)) { const t = u / (u - v); uit.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }); return uit;
  }
  /* een veelhoek zonder de rechthoek R: daar komt het reliëf */
  function buitenom(p, R) { const m = snij(snij(p, 0, R.x0, true), 0, R.x1, false); return [snij(p, 0, R.x0, false), snij(p, 0, R.x1, true), snij(m, 1, R.y0, false), snij(m, 1, R.y1, true)].filter((q) => q.length > 2 && Math.abs(q.reduce((s, a, i) => { const b = q[(i + 1) % q.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) > 1e-4); }
  /* het oppervlak van het reliëf (kern-relief.js, RL8) in de huid; op de grens van twee materialen wordt een driehoek gesneden */
  function reliefIn(h, zones, v) {
    const punt = (i) => [v.p[i * 3], v.p[i * 3 + 1], -v.p[i * 3 + 2], v.n[i * 3], v.n[i * 3 + 1], v.n[i * 3 + 2]], n = v.p.length / 3;
    const Z = zones.map(([k, p]) => { const opp = p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) > 0 ? 1 : -1, r = p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) * opp; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, ((b[1] - a[1]) * a[0] - (b[0] - a[0]) * a[1]) / l]; }), D = h.lijst(k), nr = new Int32Array(n).fill(-1), in_ = new Uint8Array(n); for (let i = 0; i < n; i++) in_[i] = r.every((q) => q[0] * v.p[i * 3] + q[1] * v.p[i * 3 + 1] + q[2] > -1e-4) ? 1 : 0; return { k, r, D, nr, in_ }; });
    const zet = (z, i) => { if (z.nr[i] < 0) { const q = punt(i); z.nr[i] = z.D.v.length; z.D.v.push(q); z.D.uv.push([q[0] * h.kant, q[1]]); } return z.nr[i]; };
    for (let t = 0; t < v.i.length; t += 3) {
      const a = v.i[t], b = v.i[t + 1], c = v.i[t + 2], heel = Z.find((z) => z.in_[a] && z.in_[b] && z.in_[c]); if (heel) { heel.D.i.push(zet(heel, a), zet(heel, b), zet(heel, c)); continue; }
      for (const z of Z) { let p = [punt(a), punt(b), punt(c)]; for (const q of z.r) { const d = p.map((w) => q[0] * w[0] + q[1] * w[1] + q[2]), u = []; p.forEach((w, i) => { const j = (i + 1) % p.length; if (d[i] >= 0) u.push(w); if (d[i] >= 0 !== d[j] >= 0) { const f = d[i] / (d[i] - d[j]); u.push(w.map((x, e) => x + (p[j][e] - x) * f)); } }); p = u; if (p.length < 3) break; } if (p.length > 2) h.vlak(z.k, p.map((w) => w.slice(0, 3)), p.map((w) => w.slice(3))); }
    }
  }
  /* o: y0,y1 (staart en kop van de kaft), strook (breedte linnen, 0 = uit), hoek (0 = uit), namen van de onderdelen */
  function huid(keten, m, kant, o) {
    const h = new Huid(keten, m, kant), W = keten[keten.length - 1].b, { y0, y1 } = o, e = Math.min(0.45, m.c * 0.4), hk = o.hoek, sw = Math.min(o.strook, W - hk - 1);
    const zones = [[o.plat, hk ? [[sw, y0], [W - hk, y0], [W, y0 + hk], [W, y1 - hk], [W - hk, y1], [sw, y1]] : [[sw, y0], [W, y0], [W, y1], [sw, y1]]]];
    if (sw) zones.push(["strook", [[0, y0], [sw, y0], [sw, y1], [0, y1]]]);
    if (hk) zones.push(["hoek", [[W - hk, y0], [W, y0], [W, y0 + hk]]], ["hoek", [[W, y1 - hk], [W, y1], [W - hk, y1]]]);
    const br = new Set([e, W - e]); for (const d of keten) { br.add(klem(d.a, e, W - e)); br.add(klem(d.b, e, W - e)); if (d.kneep) for (let i = 1; i < 20; i++) br.add(d.a + (d.b - d.a) * i / 20); } if (sw) br.add(sw); if (hk) br.add(W - hk);
    const S = [...br].sort((a, b) => a - b).filter((v, i, l) => !i || v - l[i - 1] > 1e-6), dik = (s) => { const d = keten.find((q) => q.kneep && s > q.a && s < q.b); if (!d) return m.c; const u = (s - d.a) / (d.b - d.a), d0 = Math.min(0.7, m.c); return m.c - (m.c - d0) * zacht(Math.min(u, 1 - u) / 0.24); }; // bij een kneep loopt de binnenkant schuin naar het linnen
    const zone = (s, y) => (hk && s > W - hk && (y > y1 - 0.01 || y < y0 + 0.01) ? "hoek" : hk && s > W - 0.01 && (y > y1 - hk || y < y0 + hk) ? "hoek" : sw && s < sw ? "strook" : o.plat);
    // buitenkant; het papier ligt 0,1 op het linnen van de strook en onder de hoekjes
    for (const [k, p0] of zones) for (let i = 0; i < S.length - 1; i++) { let p = snij(snij(snij(snij(p0, 0, S[i], true), 0, S[i + 1], false), 1, y0 + e, true), 1, y1 - e, false); if (p.length > 2) for (const q of (o.relief || []).reduce((l, r) => l.flatMap((u) => buitenom(u, r.R)), [p])) h.vlak(k, q.map((q) => [q[0], q[1], 0]), [0, 0, 1]); }
    for (const r of o.relief || []) reliefIn(h, zones, r.vlak);
    // de rand rondom: een ronde kant en de dikte van het bord
    const prof = [[-e, 0], [-e * 0.29, -e * 0.29], [0, -e]], pn = [[0, 1], [0.7071, 0.7071], [1, 0]];
    const rand = (mk) => { for (let j = 0; j < 3; j++) { const a = prof[j], b = prof[j + 1] || [0, null], na = pn[j], nb = pn[j + 1] || pn[2]; mk(a, b, na, nb, j); } };
    const diepte = (b, s) => (b[1] === null ? -dik(s) : b[1]), lang = (a) => (a[1] === 0 ? 0 : e * 0.6 + (a[1] === null ? m.c : -a[1]) * (a[0] === 0 ? 1 : 0.5));
    for (const [y, r] of [[y1, 1], [y0, -1]]) for (let i = -1; i < S.length; i++) {
      const s0 = i < 0 ? 0 : S[i], s1 = i === S.length - 1 ? W : S[i + 1]; if (s1 - s0 < 1e-6) continue; const sm = (s0 + s1) / 2;
      rand((a, b, na, nb) => { const ks = (s, p) => klem(s, -p[0], W + p[0]); h.vlak(zone(sm, y), [[ks(s0, a), y + r * a[0], a[1], ks(s0, a), y + r * lang(a)], [ks(s1, a), y + r * a[0], a[1], ks(s1, a), y + r * lang(a)], [ks(s1, b), y + r * b[0], diepte(b, s1), ks(s1, b), y + r * lang(b)], [ks(s0, b), y + r * b[0], diepte(b, s0), ks(s0, b), y + r * lang(b)]], [[0, r * na[0], na[1]], [0, r * na[0], na[1]], [0, r * nb[0], nb[1]], [0, r * nb[0], nb[1]]]); });
    }
    for (const [s, r] of [[W, 1], [0, -1]]) { const Y = [y0, ...(hk && r > 0 ? [y0 + hk, y1 - hk] : []), y1]; for (let i = 0; i < Y.length - 1; i++) rand((a, b, na, nb) => { const ky = (y, p) => klem(y, y0 - p[0], y1 + p[0]); h.vlak(r < 0 && !sw ? o.plat : zone(r > 0 ? W : 0, (Y[i] + Y[i + 1]) / 2), [[s + r * a[0], ky(Y[i], a), a[1], s + r * lang(a)], [s + r * a[0], ky(Y[i + 1], a), a[1], s + r * lang(a)], [s + r * b[0], ky(Y[i + 1], b), diepte(b, s), s + r * lang(b)], [s + r * b[0], ky(Y[i], b), diepte(b, s), s + r * lang(b)]], [[r * na[0], 0, na[1]], [r * na[0], 0, na[1]], [r * nb[0], 0, nb[1]], [r * nb[0], 0, nb[1]]]); }); }
    // binnenkant: omslag van 3 mm en het schutblad
    const T = [...S, 0, W].concat(3, W - 3).sort((a, b) => a - b).filter((v, i, l) => !i || v - l[i - 1] > 1e-6);
    for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1], sm = (a + b) / 2, na = -dik(a), nb = -dik(b), dek = (k, p, q, extra) => h.vlak(k, [[a, p, na - extra, -a], [b, p, nb - extra, -b], [b, q, nb - extra, -b], [a, q, na - extra, -a]], [0, 0, -1]); const zk = zone(sm, (y0 + y1) / 2); if (sm > W - 3 || sm < 3) dek(zk, y0, y1, 0); else { dek(zk, y0, y0 + 3, 0); dek("schut", y0 + 3, y1 - 3, 0); dek(zk, y1 - 3, y1, 0); } }
    return h;
  }
  return { delen, hoeken, stand, huid, klem, zacht };
})();
