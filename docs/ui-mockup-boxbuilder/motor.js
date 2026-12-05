// 3D voor de mockup: de echte vormen uit de kern van Boxbuilder (standVan, vlakkenVan), per template 17 standen
// (t = 0 … 1). Tussen twee standen: lineair. Eén WebGL-renderer voor alle kaarten (geen 19 contexten).
// Voorstel voor de bouw: zo werkt ook de echte templatekaart (zie het scherm "Animaties").
const MOTOR = (() => {
  const KLEUR = { deksel: "#c9c4b8", schot: "#b9b2a4", legplank: "#b9b2a4", middendriehoek: "#b3ada0", _: "#a8a49a" };
  const RICHTING = new THREE.Vector3(1, 0.82, 1.32).normalize();
  const modellen = new Map();

  function decodeer(b64) {
    const bin = atob(b64);
    const u = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return new Int16Array(u.buffer);
  }

  /** Bouw de vaste opbouw (driehoeken, randen, blok per driehoek) uit stand 0. */
  function maak(e) {
    const ruw = decodeer(e.pos);
    const S = e.S;
    const V = ruw.length / 3 / (S + 1);
    const standen = [];
    for (let s = 0; s <= S; s++) {
      const a = new Float32Array(V * 3);
      for (let i = 0; i < V * 3; i++) a[i] = ruw[s * V * 3 + i] / 10;
      standen.push(a);
    }
    const tri = [];
    const rand = [];
    const triBlok = [];
    const vertBlok = new Int32Array(V);
    let v = 0;
    let f = 0;
    const p0 = standen[0];
    e.bf.forEach((nf, b) => {
      for (let k = 0; k < nf; k++) {
        const n = e.faces[f++];
        const idx = Array.from({ length: n }, (_, i) => v + i);
        idx.forEach((i) => (vertBlok[i] = b));
        // Newell-normaal, dan 2D in het vlak, dan driehoeken (ook hol, zoals de uitsparing van D7)
        let nx = 0, ny = 0, nz = 0;
        for (let i = 0; i < n; i++) {
          const a = idx[i] * 3, c = idx[(i + 1) % n] * 3;
          nx += (p0[a + 1] - p0[c + 1]) * (p0[a + 2] + p0[c + 2]);
          ny += (p0[a + 2] - p0[c + 2]) * (p0[a] + p0[c]);
          nz += (p0[a] - p0[c]) * (p0[a + 1] + p0[c + 1]);
        }
        const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
        const [u, w] = ax >= ay && ax >= az ? [1, 2] : ay >= az ? [2, 0] : [0, 1];
        const pts = idx.map((i) => new THREE.Vector2(p0[i * 3 + u], p0[i * 3 + w]));
        let drie = [];
        try { drie = THREE.ShapeUtils.triangulateShape(pts, []); } catch { drie = []; }
        if (!drie.length) for (let i = 1; i < n - 1; i++) drie.push([0, i, i + 1]);
        drie.forEach((d) => { tri.push(idx[d[0]], idx[d[1]], idx[d[2]]); triBlok.push(b); });
        for (let i = 0; i < n; i++) rand.push(idx[i], idx[(i + 1) % n]);
        v += n;
      }
    });
    // omvatting over alle standen (vaste kader: geen sprong, geen verschuiven)
    const doos = new THREE.Box3();
    const t = new THREE.Vector3();
    standen.forEach((a) => { for (let i = 0; i < V; i++) doos.expandByPoint(t.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2])); });
    // TK13: een model zonder beweging (Vakkenbak, Pennenbak, Veelhoekbak) blijft bij hover stil
    let beweegt = false;
    for (let s = 1; s <= S && !beweegt; s++) for (let i = 0; i < V * 3; i++) if (Math.abs(standen[s][i] - standen[0][i]) > 0.05) { beweegt = true; break; }
    return { e, S, V, standen, beweegt, tri: Int32Array.from(tri), rand: Int32Array.from(rand), triBlok: Int32Array.from(triBlok), vertBlok, doos, nu: new Float32Array(V * 3) };
  }

  function laad(lijst) { lijst.forEach((e) => modellen.set(e.sleutel, maak(e))); }

  function stand(m, t) {
    const x = Math.max(0, Math.min(1, t)) * m.S;
    const i = Math.min(m.S - 1, Math.floor(x));
    const f = x - i;
    const a = m.standen[i], b = m.standen[i + 1];
    for (let k = 0; k < a.length; k++) m.nu[k] = a[k] + (b[k] - a[k]) * f;
    return m.nu;
  }

  /** Een tafereel: mesh + randen, kleur per blok. */
  function tafereel(m, kleurVan) {
    const sc = new THREE.Scene();
    const n = m.tri.length;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    const mesh = new THREE.Mesh(g, mat);
    sc.add(mesh);
    const rp = new Float32Array(m.rand.length * 3);
    const rg = new THREE.BufferGeometry();
    rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
    const lijnen = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0x2a2620, transparent: true, opacity: 0.55 }));
    sc.add(lijnen);
    sc.add(new THREE.HemisphereLight(0xfffaf0, 0x9a9488, 2.1));
    const zon = new THREE.DirectionalLight(0xffffff, 1.6);
    zon.position.set(-0.6, 1.2, 0.9);
    sc.add(zon);
    const ts = {
      sc, mesh, lijnen,
      kleuren(fn) {
        const c = new THREE.Color();
        for (let i = 0; i < n; i++) {
          c.set(fn(m.triBlok[Math.floor(i / 3)]));
          col.set([c.r, c.g, c.b], i * 3);
        }
        g.attributes.color.needsUpdate = true;
      },
      zet(t) {
        const p = stand(m, t);
        for (let i = 0; i < n; i++) { const s = m.tri[i] * 3; pos[i * 3] = p[s]; pos[i * 3 + 1] = p[s + 1]; pos[i * 3 + 2] = p[s + 2]; }
        g.attributes.position.needsUpdate = true;
        g.computeVertexNormals();
        g.computeBoundingSphere();
        for (let i = 0; i < m.rand.length; i++) { const s = m.rand[i] * 3; rp[i * 3] = p[s]; rp[i * 3 + 1] = p[s + 1]; rp[i * 3 + 2] = p[s + 2]; }
        rg.attributes.position.needsUpdate = true;
        rg.computeBoundingSphere();
      },
    };
    ts.kleuren(kleurVan ?? ((b) => KLEUR[m.e.groep[b]] ?? KLEUR._));
    ts.zet(0);
    return ts;
  }

  /** Orthografische camera die de hele beweging omvat, met marge (vaste kader). */
  function camera(m, b, h, marge = 0.07, richting = RICHTING, alleenDicht = false) {
    const c = new THREE.OrthographicCamera(-1, 1, 1, -1, -5000, 5000);
    const mid = m.doos.getCenter(new THREE.Vector3()); // vaste kijkrichting; de uitsnede komt hieronder
    c.position.copy(mid).addScaledVector(richting, 1000);
    c.up.set(0, 1, 0);
    c.lookAt(mid);
    c.updateMatrixWorld();
    const inv = c.matrixWorldInverse;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const q = new THREE.Vector3();
    (alleenDicht ? [m.standen[0]] : m.standen).forEach((a) => { for (let i = 0; i < m.V; i++) { q.set(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]).applyMatrix4(inv); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } });
    const w = (x1 - x0) * (1 + 2 * marge), hh = (y1 - y0) * (1 + 2 * marge);
    const s = Math.max(w / b, hh / h);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    c.left = cx - (b * s) / 2; c.right = cx + (b * s) / 2; c.bottom = cy - (h * s) / 2; c.top = cy + (h * s) / 2;
    c.updateProjectionMatrix();
    return c;
  }

  // ---- gedeelde renderer voor kaarten
  let gedeeld = null;
  function renderer() {
    if (!gedeeld) {
      gedeeld = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
      gedeeld.setClearColor(0x000000, 0);
      gedeeld.outputColorSpace = THREE.SRGBColorSpace;
    }
    return gedeeld;
  }
  const zacht = (f) => f * f * (3 - 2 * f);

  /** Een kaart: een 2D-canvas dat de gedeelde renderer vult. Scherp op elke dpr, vaste kader, 60 fps bij hover. */
  // Voorstel TK1–TK3 (5 dec): stil = groot (kader van de dichte stand, vult de kaart). Hover: eerst krimpen en
  // verschuiven naar het kader van de hele beweging, dan open, stil, dicht, en weer groeien. Geen sprong.
  function kaart(canvas, sleutel, kleurVan) {
    const m = modellen.get(sleutel);
    if (!m) return null;
    const ts = tafereel(m, kleurVan);
    const ctx = canvas.getContext("2d");
    let groot = null, klein = null, cam = null;
    let w = 0, h = 0, dpr = 1;
    let loopt = 0;
    function kaders() {
      groot = camera(m, w, h, 0.06, RICHTING, true);
      klein = camera(m, w, h, 0.04, RICHTING, false);
      cam = groot.clone();
    }
    function zetKader(k) {
      for (const x of ["left", "right", "top", "bottom"]) cam[x] = groot[x] + (klein[x] - groot[x]) * k;
      cam.updateProjectionMatrix();
    }
    function teken(t, k = 0) {
      const r = renderer();
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!cw || !ch) return;
      const d = Math.min(3, (window.devicePixelRatio || 1) * (window.__schaal || 1));
      if (cw !== w || ch !== h || d !== dpr) {
        w = cw; h = ch; dpr = d;
        canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
        kaders();
      }
      zetKader(k);
      r.setPixelRatio(1);
      r.setSize(canvas.width, canvas.height, false);
      ts.zet(t);
      r.render(ts.sc, cam);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(r.domElement, 0, 0);
    }
    function speel(duur = { krimp: 350, open: 900, stil: 500, dicht: 900 }) {
      cancelAnimationFrame(loopt);
      if (!m.beweegt) return; // TK13: geen krimp, geen puls
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { teken(1, 1); return; }
      // TK14: per extra stap (chitsu: buitenste klep, dan binnenste; D5: deksel af, dan open) 450 ms langer
      const extra = 450 * ((m.e.stappen ?? 1) - 1);
      const K = duur.krimp, O = duur.open + extra, S = duur.stil, D = duur.dicht + extra;
      const fasen = [K, O, S, D, K];
      const totaal = fasen.reduce((a, b) => a + b, 0);
      const start = performance.now();
      const stap = (nu) => {
        const d = nu - start;
        let t = 0, k = 0;
        if (d < K) k = zacht(d / K);
        else if (d < K + O) { k = 1; t = zacht((d - K) / O); }
        else if (d < K + O + S) { k = 1; t = 1; }
        else if (d < K + O + S + D) { k = 1; t = 1 - zacht((d - K - O - S) / D); }
        else if (d < totaal) k = 1 - zacht((d - K - O - S - D) / K);
        teken(t, k);
        if (d < totaal) loopt = requestAnimationFrame(stap);
      };
      loopt = requestAnimationFrame(stap);
    }
    return { teken, speel, stop: () => cancelAnimationFrame(loopt), ts, m };
  }

  return { laad, modellen, tafereel, camera, kaart, stand, KLEUR, RICHTING };
})();
