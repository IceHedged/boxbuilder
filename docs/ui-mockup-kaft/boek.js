/* Het boek in 3D: kaft, boekblok, kadogire en draad. Bouwt uit de staat S; een andere stand verandert alleen de plaats van de kaft. */
class Boek {
  constructor(toneel) {
    this.tn = toneel; this.g = new THREE.Group(); toneel.groep.add(this.g); this.mat = {}; this.mesh = new Map(); this.stil = {}; this.herteken = () => {};
    for (const k of ["voor", "achter", "strook", "hoek", "schut", "kado", "blok", "garen"]) this.mat[k] = new THREE.MeshPhysicalMaterial({ roughness: 0.82, metalness: 0, specularIntensity: 0.3, envMapIntensity: 0.6 });
    this.mat.garen.roughness = 0.6; this.mat.garen.specularIntensity = 0.6; this.mat.blok.map = this.bladen();
    const g = document.createElement("canvas"); g.width = g.height = 64; const c = g.getContext("2d"), v = c.createRadialGradient(32, 32, 6, 32, 32, 31); v.addColorStop(0, "rgba(12,9,6,1)"); v.addColorStop(0.62, "rgba(18,14,10,.95)"); v.addColorStop(1, "rgba(20,16,12,0)"); c.fillStyle = v; c.fillRect(0, 0, 64, 64);
    this.mgat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(g), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  }
  bladen() { const c = document.createElement("canvas"); c.width = 8; c.height = 512; const x = c.getContext("2d"); let z = 7; const kans = () => (z = z * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 512; i++) { const d = i % 6 < 1 ? 0.72 : 0.92 + kans() * 0.08; x.fillStyle = `rgb(${d * 255},${d * 254},${d * 250})`; x.fillRect(0, i, 8, 1); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

  /* textuur in mm: de uv van elk punt is een maat op de kaft, dus 1 mm papier = 1 mm kaft */
  async stof(k, ref, midden, linksaf) {
    const m = this.mat[k], id = JSON.stringify([ref, midden, linksaf, LADE.bron]); m.userData.wil = id; if (m.userData.ligt === id) return;
    const s = await LADE.stof(ref.id); if (!s || m.userData.wil !== id) return;
    const t = new THREE.Texture(s.img); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = this.tn.gl.capabilities.getMaxAnisotropy(); t.minFilter = THREE.LinearMipmapLinearFilter;
    t.repeat.set(1 / s.w, 1 / s.h); t.rotation = (ref.draai || 0) * Math.PI / 180;
    // het midden van het beeld ligt op het midden van het onderdeel, plus de verschuiving
    const c = Math.cos(t.rotation), n = Math.sin(t.rotation), X = midden[0] + (ref.dx || 0) * (linksaf ? -1 : 1), Y = midden[1] + (ref.dy || 0);
    t.offset.set(0.5 - (c * X + n * Y) / s.w, 0.5 - (-n * X + c * Y) / s.h); t.needsUpdate = true;
    m.userData.ligt = id; m.map?.dispose(); m.map = t; const lin = LADE.vind(ref.id)?.soort === "linnen"; m.bumpMap = lin ? t : null; m.bumpScale = lin ? 0.9 : 1; m.roughness = lin ? 0.9 : 0.7; m.needsUpdate = true; this.herteken();
  }
  async garen(g) {
    if (this.mat.garen.userData.id === g.id) return; this.mat.garen.userData.id = g.id;
    const [a, b] = await Promise.all([LADE.beeld(g.beeld), LADE.beeld(g.normaal)]), t = (i, kleur) => { const q = new THREE.Texture(i); q.wrapS = q.wrapT = THREE.RepeatWrapping; if (kleur) q.colorSpace = THREE.SRGBColorSpace; q.anisotropy = 16; q.needsUpdate = true; return q; };
    this.mat.garen.map = t(a, true); this.mat.garen.normalMap = t(b); this.mat.garen.normalScale.set(1.1, 1.1); this.mat.garen.needsUpdate = true; this.herteken();
  }
  zet(naam, deel, geo, mat, schaduw = true) {
    const oud = this.mesh.get(naam); if (oud) { oud.geometry.dispose(); this.g.remove(oud); this.mesh.delete(naam); } if (!geo) return;
    const m = new THREE.Mesh(geo, mat); m.castShadow = schaduw; m.receiveShadow = true; m.userData.deel = deel; m.frustumCulled = false; this.mesh.set(naam, m); this.g.add(m); return m;
  }
  static vlakken(lijst) { // [ [vier punten [x,y,z,u,v]], normaal ]
    const p = [], n = [], u = [], i = []; for (const [q, m] of lijst) { const o = p.length / 3; const a = q[0], b = q[1], c = q[2], k = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], om = k[0] * m[0] + k[1] * m[1] + k[2] * m[2] < 0; for (const v of q) { p.push(v[0], v[1], v[2]); n.push(...m); u.push(v[3], v[4]); } for (let t = 1; t < q.length - 1; t++) om ? i.push(o, o + t + 1, o + t) : i.push(o, o + t, o + t + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(i); return g;
  }

  /* maten uit de staat; ook de app gebruikt dit voor de meldingen en de tabel */
  static maten(S, inst, garen) {
    const e = STABKERN.extent(inst), H = inst.spine, o = S.o, d = S.d || garen.dikte, diep = Math.ceil(e.y_max + 5), W = S.W + o, h = 2 * d + 0.6, strook = {}, k = {}, keten = {}, linnen = {}, linnenAuto = {}, fout = [];
    // KR10: een verhoogde vorm heeft ruimte nodig als een notebook omgeslagen ligt
    const hoog = (id) => (S.relief.some((r) => r.hoog && r.vlak === id) ? S.reliefLaag : 0), extra = {}, klap = {};
    for (const q of ["voor", "achter"]) { const a = q === "voor" ? "achter" : "voor", n = S.sch[q].soort === "notebook"; klap[q] = n ? hoog(q + ":klapdeel") : 0; extra[q] = n ? { klap: klap[q], rug: hoog(q + ":rugdeel"), erbij: klap[q] + hoog(q) + Math.max(hoog(a), S.sch[a].soort === "notebook" ? Math.max(hoog(a + ":klapdeel"), hoog(a + ":rugdeel")) : 0) } : {}; }
    let vrij = H / 2;                                  // grootste hoekje dat op het laatste bord past
    for (const q of ["voor", "achter"]) {
      const s = S.sch[q]; strook[q] = s.strip || diep; k[q] = s.k;
      const K = OMSLAG.delen(s.soort, { breedte: W, S: strook[q], k: s.k, c: S.c, T: S.T, h, ...extra[q] }), laatste = K.keten[K.keten.length - 1]; keten[q] = K.keten; for (const f of K.fout) if (!fout.includes(f)) fout.push(f);
      linnenAuto[q] = Math.min(Math.round((s.soort === "geen" ? strook[q] + s.k : laatste.a) + 12), Math.floor(laatste.b) - 2); linnen[q] = S.strook ? Math.min(S.strookb[q] || linnenAuto[q], laatste.b - 1) : 0;
      vrij = Math.min(vrij, laatste.b - laatste.a - 1);
    }
    return { e, H, W, o, d, diep, strook, h, T: S.T, c: S.c, k, y0: -o, y1: H + o, keten, linnen, linnenAuto, hoek: S.hoek ? Math.min(S.hoekm, vrij) : 0, fout, klap, extra };
  }

  /* de borden waar reliëf kan: het plat, en bij een notebook ook het klapdeel en het rugdeel. In de bindstrook zit de draad.
     id = "voor", "voor:klapdeel", "achter:rugdeel" …; mid = het midden, vanaf de rug; plaat = het hele bord. Bij "Vast" begint het veld voorbij de bindstrook */
  static velden(S, m) {
    return ["voor", "achter"].flatMap((q) => m.keten[q].filter((d) => !d.kneep && d.naam !== "strook").reverse().map((d) => { const a = S.sch[q].soort === "geen" ? m.strook[q] : d.a, h = m.y1 - m.y0; return { id: d.naam === "plat" ? q : `${q}:${d.naam}`, zijde: q, deel: d.naam, a, e: d.b, kant: q === "voor" ? 1 : -1, l: d.b - a, b: h, mid: (a + d.b) / 2, y: (m.y0 + m.y1) / 2, plaat: { l: d.b - d.a, b: h, mid: (d.a + d.b) / 2 } }; })).filter((v) => v.l >= 9);
  }
  /* RL14: hoe ver een verhoogde vorm buiten de kaft komt */
  static hoogte(S, m, q) { return Boek.velden(S, m).some((v) => v.zijde === q && S.relief.some((r) => r.hoog && r.vlak === v.id)) ? S.reliefLaag : 0; }
  relief(S, m, q) {
    this.diepst ??= {}; const zak = (this.rzak ??= {}), uit = [];
    for (const v of Boek.velden(S, m).filter((x) => x.zijde === q)) {
      const l = S.relief.filter((r) => r.vlak === v.id); delete this.diepst[v.id]; if (!l.length) continue;
      const id = JSON.stringify([l, v, S.reliefLaag, this.grof]); if (zak[v.id]?.id !== id) {
        const op = (c) => c.map((p) => p.map(([x, y]) => [v.mid + x * v.kant, v.y + y])), d = RELIEFKERN.verdeel(l), c = op(d.laag), h = op(d.hoog), xs = [...c, ...h].flat().map((p) => p[0]), ys = [...c, ...h].flat().map((p) => p[1]), ruim = h.length ? Math.max(2, S.reliefLaag * 1.4 + 0.4) : 2;
        const R = { x0: Math.max(v.a + 0.5, Math.min(...xs) - ruim), y0: Math.max(m.y0 + 0.5, Math.min(...ys) - ruim), x1: Math.min(v.e - 0.5, Math.max(...xs) + ruim), y1: Math.min(m.y1 - 0.5, Math.max(...ys) + ruim) };
        zak[v.id] = { id, R, vlak: RELIEFKERN.oppervlak(R, c, c.length ? Math.min(S.reliefLaag, S.c) : S.reliefLaag, this.grof ? 0.8 : 0.35, h) }; }
      this.diepst[v.id] = zak[v.id].vlak.diepst; uit.push(zak[v.id]);
    }
    return uit;
  }

  bouw(S, inst) {
    const g = LADE.garens().find((q) => q.id === S.garen) || LADE.garens()[0], m = this.m = Boek.maten(S, inst, g), { T, c, H, W, y0, y1 } = m; this.S = S;
    // kaft
    this.kaften = [];
    for (const [kant, keten, naam] of [[1, m.keten.voor, "voor"], [-1, m.keten.achter, "achter"]]) {
      const huid = OMSLAG.huid(keten, { c, h: m.h }, kant, { y0, y1, strook: m.linnen[naam], hoek: m.hoek, plat: naam, relief: this.relief(S, m, naam) }), stukken = [];
      for (const k of ["voor", "achter", "strook", "hoek", "schut"]) {
        const D = huid.delen.get(k); if (!D) { if (k !== (kant > 0 ? "achter" : "voor")) this.zet(k + kant, null); continue; }
        const geo = new THREE.BufferGeometry(), n = D.v.length, idx = []; geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(D.uv.flat(), 2));
        const st = { D, geo }; // draairichting in de vlakke maten: die is in elke stand gelijk
        for (let t = 0; t < D.i.length; t += 3) { const [a0, b, e] = [D.v[D.i[t]], D.v[D.i[t + 1]], D.v[D.i[t + 2]]], a = Math.abs(a0[5]) > 0.3 ? [a0[0], a0[1], a0[2], 0, 0, Math.sign(a0[5])] : a0 /* in een reliëf kan de normaal van één punt schuiner staan dan het vlak */, u = [0, 1, 2].map((q) => b[q] - a[q]), v = [0, 1, 2].map((q) => e[q] - a[q]), s = ((u[1] * v[2] - u[2] * v[1]) * a[3] + (u[2] * v[0] - u[0] * v[2]) * a[4] + (u[0] * v[1] - u[1] * v[0]) * a[5]) * kant; s < 0 ? idx.push(D.i[t], D.i[t + 2], D.i[t + 1]) : idx.push(D.i[t], D.i[t + 1], D.i[t + 2]); }
        geo.setIndex(idx); this.zet(k + kant, k, geo, this.mat[k]); stukken.push(st);
      }
      this.kaften.push({ kant, naam, keten, stukken });
    }
    // boekblok
    const w = S.W, u = 8, z0 = 0.02, z1 = T - 0.02, L = (a) => a * u / 60, bl = [[[[0, 0, z1, 0.5, 0.052], [w, 0, z1, 0.5, 0.052], [w, H, z1, 0.5, 0.052], [0, H, z1, 0.5, 0.052]], [0, 0, 1]], [[[0, 0, z0, 0.5, 0.052], [w, 0, z0, 0.5, 0.052], [w, H, z0, 0.5, 0.052], [0, H, z0, 0.5, 0.052]], [0, 0, -1]]];
    for (const y of [0, H]) bl.push([[[0, y, 0, 0, 0], [w, y, 0, L(w), 0], [w, y, T, L(w), T / 10], [0, y, T, 0, T / 10]], [0, y ? 1 : -1, 0]]);
    for (const x of [0, w]) bl.push([[[x, 0, 0, 0, 0], [x, H, 0, L(H), 0], [x, H, T, L(H), T / 10], [x, 0, T, 0, T / 10]], [x ? 1 : -1, 0, 0]]);
    this.zet("blok", "blok", Boek.vlakken(bl), this.mat.blok); this.mat.blok.color.set(S.blok);
    // kadogire: rugvlak, kopvlak en twee flappen op het blok, met de maten van de uitslag
    if (S.kado) {
      const G = KADOGIRE.uitslag({ ...KADOGIRE.STD, t: T, L: Math.min(S.kL, H / 2), D: Math.min(S.kD, w) }), f = [], e = 0.07;
      for (const r of [1, -1]) { const Y = (a) => (r > 0 ? H - a : a), yk = Y(-e), n = (y) => G.y0 + y; // uitslag: y0 = vouw rug|kop
        f.push([[[-e, Y(-e), 0, G.x1, -n(0)], [-e, Y(-e), T, G.x0, -n(0)], [-e, Y(G.L), T, G.x0, -n(G.L)], [-e, Y(G.L), 0, G.x1, -n(G.L)]], [-1, 0, 0]]);
        f.push([[[-e, yk, 0, G.x1, -G.y0], [-e, yk, T, G.x0, -G.y0], [G.D, yk, T, G.x0, -G.yH], [G.D, yk, 0, G.x1, -G.yH]], [0, r, 0]]);
        f.push([[[-e, Y(-e), T + e * 0.4, G.x0, -n(0)], [G.D, Y(-e), T + e * 0.4, 0, -n(0)], [G.D, Y(G.L), T + e * 0.4, 0, -n(G.L)], [-e, Y(G.L), T + e * 0.4, G.x0, -n(G.L)]], [0, 0, 1]]);
        f.push([[[-e, Y(-e), -e * 0.4, G.x1, -n(0)], [G.D, Y(-e), -e * 0.4, G.W, -n(0)], [G.D, Y(G.L), -e * 0.4, G.W, -n(G.L)], [-e, Y(G.L), -e * 0.4, G.x1, -n(G.L)]], [0, 0, -1]]); }
      this.zet("kado", "kado", Boek.vlakken(f), this.mat.kado); this.G = G;
    } else { this.zet("kado", null); this.G = null; }
    // draad
    const id = JSON.stringify([inst.name, inst.spine, m.d, T, c, m.o, g.id, !!inst.hidden_knot]);
    if (id !== this.draadId) { this.draadId = id;
      const D = this.draad = DRAAD.paden(inst, { d: m.d, zv: T + c, za: -c, yk: y1, ys: y0 }), b = DRAAD.buis(D.paden, m.d / 2, g.lengte), geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(b.pos, 3)); geo.setAttribute("normal", new THREE.BufferAttribute(b.nor, 3)); geo.setAttribute("uv", new THREE.BufferAttribute(b.uv, 2)); geo.setIndex(new THREE.BufferAttribute(b.idx, 1)); this.zet("garen", "garen", geo, this.mat.garen);
      const r = m.d * 0.62 + 0.55, gat = []; for (const [x, y] of D.gaten) for (const [z, n] of [[T + c + 0.03, 1], [-c - 0.03, -1]]) gat.push([[[x - r, y - r, z, 0, 0], [x + r, y - r, z, 1, 0], [x + r, y + r, z, 1, 1], [x - r, y + r, z, 0, 1]], [0, 0, n]]);
      const q = this.zet("gat", null, Boek.vlakken(gat), this.mgat, false); q.receiveShadow = false; q.raycast = () => {}; }
    this.garen(g); this.stoffen(S, m); this.stand(this.p || { voor: 0, achter: 0 });
  }
  stoffen(S, m) {
    const y = m.H / 2, s = m.linnen, a = S.achterZelfde ? S.mat.voor : S.mat.achter;
    this.stof("voor", S.mat.voor, [(s.voor + m.W) / 2, y]); this.stof("achter", a, [-(s.achter + m.W) / 2, y], true); this.stof("schut", S.mat.schut, [-m.W / 2, y]);
    if (S.strook) this.stof("strook", S.mat.strook, [s.voor / 2, y]); if (S.hoek) this.stof("hoek", S.mat.hoek, [m.W, y]);
    if (S.kado) this.stof("kado", S.mat.kado, [this.G.W / 2, -this.G.H / 2]);
  }
  plaats(st, op) {
    const P = st.geo.attributes.position.array, Q = st.geo.attributes.normal.array, zak = new Map();
    st.D.v.forEach((v, i) => { let k = zak.get(v[0]); if (!k) zak.set(v[0], (k = op(v[0]))); P[i * 3] = k.x + k.nx * v[2]; P[i * 3 + 1] = v[1]; P[i * 3 + 2] = k.z + k.nz * v[2]; Q[i * 3] = v[3] * k.tx + v[5] * k.nx; Q[i * 3 + 1] = v[4]; Q[i * 3 + 2] = v[3] * k.tz + v[5] * k.nz; });
    st.geo.attributes.position.needsUpdate = st.geo.attributes.normal.needsUpdate = true;
  }
  stand(p) {
    this.p = p; const { m, S } = this, z = [-m.c - m.d, m.T + m.c + m.d], r = [];
    for (const y of [m.y0, m.y1]) for (const x of [-m.d, m.W]) for (const q of z) r.push([x, y, q]);
    this.ops = {};
    for (const k of this.kaften) { const op = this.ops[k.naam] = OMSLAG.stand(k.keten, OMSLAG.hoeken(S.sch[k.naam].soort, p[k.naam]), { c: m.c, h: m.h, klap: m.klap[k.naam] }, k.kant, k.kant > 0 ? m.T + m.c : -m.c); for (const s of k.stukken) this.plaats(s, op); { for (const d of k.keten) for (const s of [d.a, d.b]) { const q = op(s); for (const y of [m.y0, m.y1]) for (const n of [0, -m.c]) r.push([q.x + q.nx * n, y, q.z + q.nz * n]); } } }
    // een verhoogde vorm komt buiten de kaft: het boek ligt op de tafel op die vorm
    for (const v of Boek.velden(S, m)) for (const w of S.relief) if (w.hoog && w.vlak === v.id) { const q = this.ops[v.zijde](v.mid + w.x * v.kant); r.push([q.x + q.nx * S.reliefLaag, v.y + w.y, q.z + q.nz * S.reliefLaag]); }
    this.randen = r;
  }
  licht(deel, sterk, kleur) { for (const k in this.mat) { const aan = k === deel; this.mat[k].emissive.copy(kleur); this.mat[k].emissiveIntensity = aan ? sterk : 0; } }
}
