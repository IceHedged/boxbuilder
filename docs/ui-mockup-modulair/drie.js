// Mockup 0.8.5 – 3D: blokken uit cellen.js naar three.js. Bewegingen (bw) zijn groepen met een draaipunt of een schuif.
const DRIE = (() => {
  const KLEUR = { bak: "#a8a49a", kast: "#8f8672", deksel: "#c9c4b8", schot: "#b9b2a4", steun: "#b7a67f", losbak: "#cfc9bb", lade: "#c4bca9", plaat: "#b3ada0", klep: "#d6d0c2", vouw: "#f6f1e4", lint: "#d9b98c", knop: "#6d5d48", magneet: "#e34234", voorwerp: "#7fb3d5" };
  const VERM = new THREE.Color("#e34234");
  const ACTIE = "#f2b441"; // het deel van de handeling in een beeld van de handleiding
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);

  /** Een plaat met gaten of met een hap uit de bovenrand: vorm in het vlak (u, v), uitgedrukt langs de dunne as. */
  function plaatGeo(b) {
    const as = b.as;
    const [iu, iv] = as === 2 ? [0, 1] : as === 1 ? [0, 2] : [2, 1];
    const s = new THREE.Shape();
    s.moveTo(b.min[iu], b.min[iv]); s.lineTo(b.max[iu], b.min[iv]); s.lineTo(b.max[iu], b.max[iv]);
    if (b.maan) {
      // halve maan: een halve cirkel uit de bovenrand (max v). Dit is een stuk van de omtrek, geen gat.
      const r = Math.min(b.maan.r, (b.max[iu] - b.min[iu]) / 2 - 1, b.max[iv] - b.min[iv] - 1);
      const u = Math.max(b.min[iu] + r + 0.5, Math.min(b.max[iu] - r - 0.5, b.maan.u));
      s.lineTo(u + r, b.max[iv]); s.absarc(u, b.max[iv], r, 0, Math.PI, true);
    }
    s.lineTo(b.min[iu], b.max[iv]); s.closePath();
    for (const g of b.gaten ?? []) {
      const h = new THREE.Path();
      if (g.t === "o" || g.t === "c") h.absellipse(g.u, g.v, g.ru ?? g.r, g.rv ?? g.r, 0, Math.PI * 2, true);
      else {
        const u0 = Math.max(g.u0, b.min[iu] + 0.01), u1 = Math.min(g.u1, b.max[iu] - 0.01), v0 = Math.max(g.v0, b.min[iv] + 0.01), v1 = Math.min(g.v1, b.max[iv] - 0.01);
        const r = Math.min(g.r ?? 0, (u1 - u0) / 2, (v1 - v0) / 2);
        if (r > 0.2) { h.moveTo(u0 + r, v0); h.lineTo(u1 - r, v0); h.absarc(u1 - r, v0 + r, r, -Math.PI / 2, 0); h.lineTo(u1, v1 - r); h.absarc(u1 - r, v1 - r, r, 0, Math.PI / 2); h.lineTo(u0 + r, v1); h.absarc(u0 + r, v1 - r, r, Math.PI / 2, Math.PI); h.lineTo(u0, v0 + r); h.absarc(u0 + r, v0 + r, r, Math.PI, Math.PI * 1.5); }
        else { h.moveTo(u0, v0); h.lineTo(u1, v0); h.lineTo(u1, v1); h.lineTo(u0, v1); h.closePath(); }
      }
      s.holes.push(h);
    }
    const d = b.max[as] - b.min[as];
    const geo = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 24 });
    if (as === 2) geo.translate(0, 0, b.min[2]);
    else if (as === 1) { geo.rotateX(Math.PI / 2); geo.translate(0, b.max[1], 0); }
    else { geo.rotateY(-Math.PI / 2); geo.translate(b.max[0], 0, 0); }
    return geo;
  }

  function geoVan(b) {
    if (b.gaten?.length || b.maan) return plaatGeo(b);
    const d = [0, 1, 2].map((i) => b.max[i] - b.min[i]);
    const c = [0, 1, 2].map((i) => (b.min[i] + b.max[i]) / 2);
    const geo = b.rondV ? new THREE.CylinderGeometry(d[0] / 2, d[0] / 2, d[1], 32).scale(1, 1, d[2] / d[0]) : new THREE.BoxGeometry(d[0], d[1], d[2]);
    geo.translate(c[0], c[1], c[2]);
    return geo;
  }

  /**
   * Bouw een tafereel uit een model { blokken, bw }. opt: { sel, magneten, magneetSel, geest: blokken, beeld }.
   * Per blok: actie (kleur van de handeling), geest (doorzichtig 0,25), k (eigen kleur).
   * Geeft { scene, doos, zet({ open, uit }), wis() }.
   */
  function tafereel(model, opt = {}) {
    const scene = new THREE.Scene();
    scene.add(new THREE.HemisphereLight(0xfffaf0, 0x9a9488, 2.1));
    const zon = new THREE.DirectionalLight(0xffffff, 1.5);
    zon.position.set(-0.6, 1.2, 0.9);
    scene.add(zon);
    const groepen = {};
    const wp = (id) => (id && model.bw[id]?.soort === "draai" ? model.bw[id].punt : [0, 0, 0]);
    const groep = (id) => {
      if (!id) return scene;
      if (groepen[id]) return groepen[id];
      const def = model.bw[id];
      const g = new THREE.Group();
      const ouder = groep(def.ouder);
      const p = wp(id), q = wp(def.ouder);
      g.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
      g.userData = { def, basis: g.position.clone() };
      ouder.add(g);
      return (groepen[id] = g);
    };
    const afval = [];
    const voeg = (b, geestStijl) => {
      if (b.g === "magneet" && !opt.magneten && !opt.beeld && !geestStijl) return;
      const geo = geoVan(b);
      const p = wp(b.bw);
      geo.translate(-p[0], -p[1], -p[2]);
      const kleur = new THREE.Color(b.k ?? (b.actie && b.g !== "lint" ? ACTIE : KLEUR[b.g] ?? KLEUR.bak));
      if (!geestStijl && opt.sel && b.cel === opt.sel && b.mod) kleur.lerp(VERM, 0.16);
      if (opt.magneetSel != null && b.g === "magneet" && b.paar === opt.magneetSel) kleur.set("#2a2620");
      const xray = b.g === "magneet" && !opt.beeld;
      const mat = geestStijl
        ? new THREE.MeshBasicMaterial({ color: VERM, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide })
        : b.geest
          ? new THREE.MeshLambertMaterial({ color: kleur.lerp(new THREE.Color(0xffffff), 0.45), transparent: true, opacity: 0.25, depthWrite: false })
          : b.g === "voorwerp"
            ? new THREE.MeshLambertMaterial({ color: kleur, transparent: true, opacity: 0.5, depthWrite: false })
            : new THREE.MeshLambertMaterial({ color: kleur, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, depthTest: !xray });
      const mesh = new THREE.Mesh(geo, mat);
      if (xray) mesh.renderOrder = 5;
      if (b.geest) mesh.renderOrder = 3; // doorzichtige wanden na het dichte karton
      const rand = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: geestStijl ? VERM : 0x2a2620, transparent: true, opacity: geestStijl ? 0.9 : b.geest ? 0.5 : b.g === "voorwerp" ? 0.3 : opt.beeld ? 0.85 : 0.55, depthTest: !xray }));
      if (xray) rand.renderOrder = 6;
      if (b.geest) rand.renderOrder = 4;
      const g = groep(geestStijl ? null : b.bw);
      g.add(mesh); g.add(rand);
      afval.push(geo, mat, rand.geometry, rand.material);
    };
    model.blokken.forEach((b) => voeg(b, false));
    (opt.geest ?? []).forEach((b) => voeg({ ...b, bw: undefined }, true));
    const doos = new THREE.Box3();
    model.blokken.forEach((b) => { if (b.g !== "magneet") { doos.expandByPoint(V(b.min)); doos.expandByPoint(V(b.max)); } });
    const klem = (x) => Math.max(0, Math.min(1, x));
    const zacht = (f) => f * f * (3 - 2 * f);
    function zet(st) {
      for (const g of Object.values(groepen)) {
        const { def, basis } = g.userData;
        const s = st[def.bron] ?? 0;
        const f = zacht(klem((s - def.fase[0]) / (def.fase[1] - def.fase[0] || 1)));
        if (def.soort === "draai") g.quaternion.setFromAxisAngle(V(def.as), def.hoek * f);
        else g.position.copy(basis).addScaledVector(V(def.as), def.afstand * f);
      }
    }
    return { scene, doos, zet, wis: () => afval.forEach((x) => x.dispose()) };
  }

  /** Orthografische camera rond een doos: az (om y), el (hoogte), zoom. */
  function camera(doos, b, h, az = 0.62, el = 0.5, zoom = 1, marge = 1.5) {
    const c = new THREE.OrthographicCamera(-1, 1, 1, -1, -5000, 5000);
    const mid = doos.getCenter(new THREE.Vector3());
    const r = doos.getSize(new THREE.Vector3()).length() / 2;
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    c.position.copy(mid).addScaledVector(dir, 1000);
    c.up.set(0, 1, 0);
    c.lookAt(mid);
    const hh = (r * marge) / zoom;
    const s = Math.max(hh / (h / 2), hh / (b / 2) * 0.72);
    c.left = (-b / 2) * s; c.right = (b / 2) * s; c.top = (h / 2) * s; c.bottom = (-h / 2) * s;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    return c;
  }

  let fotoR = null;
  /** Een stilstaand beeld van een model als data-URL (voor de kaarten van het hoofdmenu). */
  function foto(model, b, h, st = {}) {
    if (!fotoR) { fotoR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); fotoR.outputColorSpace = THREE.SRGBColorSpace; }
    fotoR.setClearColor(0x000000, 0);
    const t = tafereel(model);
    t.zet(st);
    fotoR.setPixelRatio(2);
    fotoR.setSize(b, h, false);
    fotoR.render(t.scene, camera(t.doos, b, h, 0.62, 0.52, 1, 1.12));
    const url = fotoR.domElement.toDataURL("image/png");
    t.wis();
    return url;
  }

  /**
   * Een beeld van de handleiding: blokken met actie of geest, vaste camera van boven-voor-rechts, dieptebuffer.
   * Geeft { url (PNG, 2×, wit), proj(p) → [x, y] in het beeld, zicht: { vol, los, aandeel } }.
   * zicht = BC2: pixels van het actiedeel in het hele beeld ÷ pixels van het actiedeel alleen (ID-doorgang, vlakke kleuren).
   * Een geest telt niet als dekking: u ziet het deel door een geest heen.
   */
  function beeld(blokken, b, h, opt = {}) {
    if (!fotoR) { fotoR = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); fotoR.outputColorSpace = THREE.SRGBColorSpace; }
    const t = tafereel({ blokken: blokken.map((q) => ({ ...q, bw: undefined })), bw: {} }, { beeld: true }); // een beeld staat stil: geen bewegingen
    if (opt.kader) { t.doos.makeEmpty(); for (const p of opt.kader) t.doos.expandByPoint(V(p)); } // een eigen uitsnede, dezelfde kijkrichting
    for (const p of opt.punten ?? []) t.doos.expandByPoint(V(p));
    const cam = camera(t.doos, b, h, opt.az ?? 0.62, opt.el ?? 0.56, 1, 1);
    // het kader strak om de doos en de punten: de 8 hoeken in het vlak van de camera
    const kader = new THREE.Box2(), d = t.doos;
    for (const x of [d.min.x, d.max.x]) for (const y of [d.min.y, d.max.y]) for (const z of [d.min.z, d.max.z]) { const v = new THREE.Vector3(x, y, z).applyMatrix4(cam.matrixWorldInverse); kader.expandByPoint(new THREE.Vector2(v.x, v.y)); }
    const km = kader.getCenter(new THREE.Vector2()), kg = kader.getSize(new THREE.Vector2()), ks = Math.max(kg.x / b, kg.y / h) * (opt.marge ?? 1.12);
    cam.left = km.x - (b * ks) / 2; cam.right = km.x + (b * ks) / 2; cam.bottom = km.y - (h * ks) / 2; cam.top = km.y + (h * ks) / 2;
    cam.updateProjectionMatrix();
    fotoR.setPixelRatio(2);
    fotoR.setSize(b, h, false);
    fotoR.setClearColor(0xffffff, 1);
    fotoR.render(t.scene, cam);
    const url = fotoR.domElement.toDataURL("image/png");
    t.wis();
    // ID-doorgang: actie = rood, ander dicht karton = zwart, geest = weg
    const gl = fotoR.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight, buf = new Uint8Array(W * H * 4);
    const tel = (alleen) => {
      const sc = new THREE.Scene(), weg = [];
      for (const q of blokken) {
        if (q.geest || (alleen && !q.actie)) continue;
        const geo = geoVan(q), mat = new THREE.MeshBasicMaterial({ color: q.actie ? 0xff0000 : 0x000000, side: THREE.DoubleSide });
        sc.add(new THREE.Mesh(geo, mat)); weg.push(geo, mat);
      }
      fotoR.setClearColor(0x000000, 1);
      fotoR.render(sc, cam);
      gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      weg.forEach((x) => x.dispose());
      let n = 0;
      for (let i = 0; i < buf.length; i += 4) if (buf[i] > 127) n++;
      return n;
    };
    const vol = tel(false), los = tel(true);
    fotoR.setClearColor(0x000000, 0);
    const proj = (p) => { const v = V(p).project(cam); return [((v.x + 1) / 2) * b, ((1 - v.y) / 2) * h]; };
    return { url, proj, zicht: { vol, los, aandeel: los ? vol / los : 0 } };
  }

  return { KLEUR, ACTIE, tafereel, camera, foto, beeld, V };
})();
