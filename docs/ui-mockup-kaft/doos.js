/* De doos in 3D. Het ontwerp, de platen, de bekledingsvlakken en de scharnieren komen uit de kern van Boxbuilder (kern-doos.js);
   dit bestand tekent ze in de assen van het boek en legt het boek erin. Assen van Boxbuilder: x = lengte, y = omhoog, z = naar voren. */
class Doos {
  constructor(toneel, boek) { this.tn = toneel; this.boek = boek; this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; toneel.groep.add(this.g); this.mat = {}; this.tex = new Map(); this.meshes = []; this.randen = []; this.herteken = () => {}; this.kaal = this.maakMat(); this.kaal.color.set("#b9b3a6"); this.pen = this.maakMat(); this.pen.color.set("#efe6cf"); this.pen.roughness = 0.45; }
  maakMat() { return new THREE.MeshPhysicalMaterial({ roughness: 0.8, metalness: 0, specularIntensity: 0.3, envMapIntensity: 0.6 }); }

  /* het dichte boek van buiten: kaft, borden en draad, naar boven op halve mm (en het punt waar het begint) */
  static boekmaat(S, m, garen) {
    garen.computeBoundingBox(); const b = garen.boundingBox, lo = [Math.min(0, b.min.x), Math.min(m.y0, b.min.y), Math.min(-m.c, b.min.z)], hi = [Math.max(m.W, b.max.x), Math.max(m.y1, b.max.y), Math.max(m.T + m.c, b.max.z)], rv = Boek.hoogte(S, m, "voor"), ra = Boek.hoogte(S, m, "achter"); if (rv) hi[2] = Math.max(hi[2], m.T + m.c + rv); if (ra) lo[2] = Math.min(lo[2], -m.c - ra);
    for (const [q, kant] of [["voor", 1], ["achter", -1]]) { const op = OMSLAG.stand(m.keten[q], OMSLAG.hoeken(S.sch[q].soort, 0), { c: m.c, h: m.h, klap: m.klap[q] }, kant, kant > 0 ? m.T + m.c : -m.c); for (const d of m.keten[q]) for (const s of [d.a, d.b]) { const p = op(s); for (const n of [0, -m.c]) { const x = p.x + p.nx * n, z = p.z + p.nz * n; lo[0] = Math.min(lo[0], x); hi[0] = Math.max(hi[0], x); lo[2] = Math.min(lo[2], z); hi[2] = Math.max(hi[2], z); } } }
    const r = (v) => Math.ceil(v * 2 - 0.02) / 2; return { lo, hi, breedte: r(hi[0] - lo[0]), hoogte: r(hi[1] - lo[1]), dikte: r(hi[2] - lo[2]) };
  }

  bouw(D, maat) {
    this.D = D; const r = D.r, K = (id) => r.blokken.find((b) => b.id === id), clam = r.template === "o3a", t = clam ? K("K1").max[1] : K("P2").max[1];
    for (const q of this.kaders?.values() || []) q.glad.dispose(); for (const m of this.meshes) { m.geometry.dispose(); this.g.remove(m); } this.meshes = []; this.kaders = new Map(); const boven = clam ? [1, 0, 0] : [0, 0, -1], fam = clam ? "clamshell" : "chitsu";
    /* beweging: de clamshell valt open zoals een echte drop-spine: eerst het deksel, dan de rug plat op de tafel */
    this.sch = clam ? [{ id: "K2", blokken: ["K2"], punt: [0, 0, K("K2").min[2]], as: [1, 0, 0], hoek: -Math.PI / 2, volgorde: 1 }, { ...r.scharnieren[0], punt: [0, K("K3").max[1], K("K2").min[2]], hoek: -Math.PI / 2, ouder: "K2", volgorde: 2 }] : r.scharnieren.map((s) => ({ ...s, punt: s.punt.map((v, i) => (s.as[i] ? v : this.klik(r.blokken, v, i))) }));
    for (const v of D.vlakken) this.stof(v);
    const perVlak = Object.fromEntries(D.vlakken.map((v) => [v.id, v]));
    for (const b of D.blokken) {
      const per = new Map(); for (const f of DOOSKERN.vlakkenVan(b)) { const k = b.code === "pen" ? "pen" : b.volgt ? "lus" : D.zijden[b.id]?.[f.index] || (/^K[13]$/.test(b.id) ? "kast.buiten" : "kaal"); 
        // een groot vlak van een plaat kan reliëf krijgen: dat is een eigen mesh met een eigen kader (rechts, boven = naar de kop van het boek)
        const d = [0, 1, 2].reduce((x, i) => (b.max[i] - b.min[i] < b.max[x] - b.min[x] ? i : x), 0), n = f.normaal; if (/^[KPSFA]\d$/.test(b.id) && D.zijden[b.id]?.[f.index] && Math.abs(n[d]) > 0.5 && !boven[d]) {
          const rechts = [boven[1] * n[2] - boven[2] * n[1], boven[2] * n[0] - boven[0] * n[2], boven[0] * n[1] - boven[1] * n[0]], maat = (v) => v.reduce((s, q, i) => s + Math.abs(q) * (b.max[i] - b.min[i]), 0), l = maat(rechts), h = maat(boven);
          if (Math.min(l, h) >= 12) { const m = this.mesh(b, k, [f], perVlak[k]), id = `${fam}/${b.id}/${f.index}`; m.userData.vlak = id; this.kaders.set(id, { id, blok: b.id, code: b.code || b.id, index: f.index, hoog: clam ? b.id[0] === "K" : /^(P[23]|S\d)$/.test(b.id) && k === "kast.buiten", laag: k, m, f, n, rechts, boven, l, b: h, dikte: b.max[d] - b.min[d], midden: [0, 1, 2].map((i) => f.punten.reduce((s, q) => s + q[i] / f.punten.length, 0)), glad: m.geometry, staat: "" }); continue; } }
        if (!per.has(k)) per.set(k, []); per.get(k).push(f); }
      for (const [k, l] of per) this.mesh(b, k, l, perVlak[k === "lus" ? "kast.scharnieren" : k] || perVlak["kast.buiten"]);
    }
    // (de binnenkant van K1 en K3 is alleen langs de rand te zien: daar ligt de omslag van de kast)
    // linnen in de spleet tussen twee platen: dicht zit het in de naad, open houdt het de platen bij elkaar
    const buiten = perVlak["kast.scharnieren"] || perVlak["kast.buiten"], binnen = perVlak.binnenlinnen || buiten, basis = clam ? "K1" : "P2";
    for (const s of this.sch) for (const id of [s.ouder ? this.sch.find((q) => q.id === s.ouder).blokken[0] : basis, s.blokken[0]]) {
      const b = K(id), a = s.as.findIndex((v) => v), L = b.max.map((v, i) => v - b.min[i]), d = [0, 1, 2].reduce((x, i) => (L[i] < L[x] ? i : x), 0), q = 3 - a - d; if (d === a) continue;
      const van = s.punt[q], tot = van < b.min[q] - 0.05 ? b.min[q] : van > b.max[q] + 0.05 ? b.max[q] : null; if (tot === null || Math.abs(tot - van) > 3 * t) continue;
      const min = [...b.min], max = [...b.max]; min[q] = Math.min(van, tot) - 0.01; max[q] = Math.max(van, tot) + 0.01; const op = Math.abs(s.punt[d] - b.min[d]) < Math.abs(s.punt[d] - b.max[d]); op ? ((min[d] = b.min[d] + 0.03), (max[d] = b.min[d] + 0.5)) : ((max[d] = b.max[d] - 0.03), (min[d] = b.max[d] - 0.5)); min[a] += 0.05; max[a] -= 0.05;
      const blok = { id: "spleet", volgt: id, min, max }, v = DOOSKERN.vlakkenVan(blok); this.mesh(blok, buiten.id, v.filter((f) => (op ? f.normaal[d] < -0.5 : f.normaal[d] > 0.5)), buiten); this.mesh(blok, binnen.id, v.filter((f) => !(op ? f.normaal[d] < -0.5 : f.normaal[d] > 0.5)), binnen);
    }
    // de doos om het boek: het boek blijft op zijn plaats
    const M = clam ? [0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0] : [1, 0, 0, 0, 0, 0, -1, 0, 0, 1, 0, 0], z0 = clam ? K("K2").max[2] : 0, rand = clam ? 0 : (K("P2").min[0] + K("P2").max[0]) / 2;
    const plek = clam ? [maat.lo[0] - 0.4 - z0, (maat.lo[1] + maat.hi[1]) / 2, maat.lo[2] - K("A1").max[1] - 0.15] : [(maat.lo[0] + maat.hi[0]) / 2 - rand, (maat.lo[1] + maat.hi[1]) / 2, maat.lo[2] - t - 0.15];
    this.g.matrix.set(M[0], M[1], M[2], plek[0], M[4], M[5], M[6], plek[1], M[8], M[9], M[10], plek[2], 0, 0, 0, 1); this.g.matrixWorldNeedsUpdate = true;
    this.beweeg = { blokken: [...r.blokken, ...D.blokken.filter((b) => b.volgt), ...this.meshes.filter((m) => m.userData.blok.id === "spleet").map((m) => m.userData.blok)], scharnieren: this.sch }; for (const [i, m] of this.meshes.entries()) if (m.userData.blok.id === "spleet") m.userData.blok.id = "spleet" + i;
    for (const k of [...this.tex.keys()]) if (!D.vlakken.some((v) => v.papier === k)) { this.tex.get(k).then((x) => x?.tex.dispose()); this.tex.delete(k); }
  }
  /* de kern rondt het draaipunt af op 0,5; in 3D hoort het precies op de rand van de plaat */
  klik(blokken, v, i) { let b = v, d = 0.6; for (const q of blokken) for (const w of [q.min[i], q.max[i]]) if (Math.abs(w - v) < d) { d = Math.abs(w - v); b = w; } return b; }
  mesh(blok, k, vlakken, v) {
    if (!vlakken.length) return; const p = [], n = [], u = [], ix = [];
    for (const f of vlakken) { const o = p.length / 3, as = DOOSKERN.papierAssen(f.normaal, v?.draai || 0), m = v?.maat || { breedte: 100, hoogte: 100 }; f.punten.forEach((q) => { p.push(...q); n.push(...f.normaal); u.push(...DOOSKERN.uvVanPunt(q, as, v?.midden || [0, 0, 0], m)); }); for (let i = 1; i < f.punten.length - 1; i++) ix.push(o, o + i, o + i + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix);
    const m = new THREE.Mesh(g, k === "pen" ? this.pen : k === "kaal" || !v ? this.kaal : this.mat[v.id]); m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData = { blok, deel: k === "pen" || k === "kaal" ? null : "d:" + v.id }; this.g.add(m); this.meshes.push(m); return m;
  }
  /* RL8: het reliëf op de platen; alleen een vlak dat verandert krijgt nieuwe driehoeken */
  relief(S, grof) {
    this.diepst = {};
    for (const q of this.kaders.values()) {
      const l = S.relief.filter((r) => r.vlak === q.id), staat = l.length ? JSON.stringify([l, S.reliefLaag, grof]) : ""; if (staat !== q.staat) {
        q.staat = staat; if (q.m.geometry !== q.glad) q.m.geometry.dispose(); if (!l.length) { q.m.geometry = q.glad; q.diep = undefined; q.uit = 0; continue; }
        const c = RELIEFKERN.verdeel(l), o = RELIEFKERN.oppervlak({ x0: -q.l / 2, y0: -q.b / 2, x1: q.l / 2, y1: q.b / 2 }, c.laag, c.laag.length ? Math.min(S.reliefLaag, q.dikte) : S.reliefLaag, grof ? 0.8 : 0.35, c.hoog), N = o.p.length / 3, p = new Float32Array(N * 3), n = new Float32Array(N * 3), u = new Float32Array(N * 2);
        const v = this.D.vlakken.find((w) => w.id === q.laag), as = DOOSKERN.papierAssen(q.n, v?.draai || 0), mt = v?.maat || { breedte: 100, hoogte: 100 };
        for (let i = 0; i < N; i++) { const x = o.p[i * 3], y = o.p[i * 3 + 1], d = o.p[i * 3 + 2], w = [0, 1, 2].map((j) => q.midden[j] + q.rechts[j] * x + q.boven[j] * y); for (let j = 0; j < 3; j++) { p[i * 3 + j] = w[j] - q.n[j] * d; n[i * 3 + j] = q.rechts[j] * o.n[i * 3] + q.boven[j] * o.n[i * 3 + 1] + q.n[j] * o.n[i * 3 + 2]; } u.set(DOOSKERN.uvVanPunt(w, as, v?.midden || [0, 0, 0], mt), i * 2); }
        const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.BufferAttribute(n, 3)); g.setAttribute("uv", new THREE.BufferAttribute(u, 2)); g.setIndex(new THREE.BufferAttribute(o.i, 1)); q.m.geometry = g; q.diep = o.diepst; q.uit = c.hoog.length ? S.reliefLaag : 0;
      }
      if (q.diep !== undefined) this.diepst[q.id] = q.diep;
    }
  }
  /* een punt van een vlak (x, y vanaf het midden) in de assen van het boek, in de stand van nu */
  punt(q, x, y, uit = 0) { return new THREE.Vector3(...DOOSKERN.matPunt(this.M?.get(q.blok) || DOOSKERN.EENHEID, [0, 1, 2].map((i) => q.midden[i] + q.rechts[i] * x + q.boven[i] * y + q.n[i] * uit))).applyMatrix4(this.g.matrix).toArray(); }
  /* het papier op een vlak: de hele scan op ware grootte, het midden op het midden van het vlak (PR2–PR4) */
  stof(v) {
    const m = (this.mat[v.id] ??= this.maakMat()), q = v.papier && LADE.vind(v.papier); v.maat = q ? LADE.maat(v.papier) : null; m.userData.wil = v.papier;
    if (!v.papier) { m.map = m.bumpMap = null; m.color.copy(this.kaal.color); m.needsUpdate = true; return; }
    if (!this.tex.has(v.papier)) this.tex.set(v.papier, LADE.stof(v.papier).then((s) => { if (!s) return null; const t = new THREE.Texture(s.img); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.tn.gl.capabilities.getMaxAnisotropy(); t.needsUpdate = true; return { tex: t }; }));
    this.tex.get(v.papier).then((s) => { if (!s || m.userData.wil !== v.papier) return; const lin = q.soort === "linnen"; m.map = s.tex; m.bumpMap = lin ? s.tex : null; m.bumpScale = 0.9; m.roughness = lin ? 0.9 : 0.7; m.color.set("#ffffff"); m.needsUpdate = true; this.herteken(); });
  }
  stand(f) {
    const n = Math.max(...this.sch.map((s) => s.volgorde)), e = (v) => OMSLAG.zacht(v), M = DOOSKERN.standMatrices(this.beweeg, { open: f, lades: {}, deksel: 0, scharnieren: Object.fromEntries(this.sch.map((s) => { const st = [...new Set(this.sch.map((q) => q.volgorde))].sort((a, b) => b - a), i = st.indexOf(s.volgorde); return [s.id, e(OMSLAG.klem(f * st.length - i, 0, 1))]; })) }), E = DOOSKERN.EENHEID, g = this.g.matrix, r = []; void n; this.M = M;
    for (const m of this.meshes) { const q = M.get(m.userData.blok.id) || E; m.matrix.set(...q, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; }
    for (const b of this.D.r.blokken) { const q = M.get(b.id) || E; for (let i = 0; i < 8; i++) r.push(new THREE.Vector3(...DOOSKERN.matPunt(q, [i & 1 ? b.max[0] : b.min[0], i & 2 ? b.max[1] : b.min[1], i & 4 ? b.max[2] : b.min[2]])).applyMatrix4(g).toArray()); }
    for (const q of this.kaders.values()) if (q.uit) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) r.push(this.punt(q, x * q.l / 2, y * q.b / 2, q.uit));
    this.randen = r;
  }
  licht(deel, sterk, kleur) { for (const k in this.mat) { this.mat[k].emissive.copy(kleur); this.mat[k].emissiveIntensity = "d:" + k === deel ? sterk : 0; } }
}
