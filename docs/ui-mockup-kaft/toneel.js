/* KaftCraft: het toneel met three.js (licht, schaduw, camera, kiezen met de muis). */
const TONEEL = (() => {
  "use strict";
  const V = (x, y, z) => new THREE.Vector3(x, y, z), klem = OMSLAG.klem;
  const proef = document.createElement("canvas"); proef.width = proef.height = 1; const pc = proef.getContext("2d", { willReadFrequently: true });
  function themaKleur(naam) { const el = document.createElement("i"); el.style.color = `var(--${naam})`; document.body.append(el); pc.fillStyle = getComputedStyle(el).color; el.remove(); pc.fillRect(0, 0, 1, 1); const d = pc.getImageData(0, 0, 1, 1).data; return new THREE.Color().setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace); }

  class Toneel {
    constructor(doek) {
      const gl = this.gl = new THREE.WebGLRenderer({ canvas: doek, antialias: true, alpha: true, preserveDrawingBuffer: true });
      gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.setClearColor(0, 0); gl.toneMapping = THREE.NoToneMapping;
      this.doek = doek; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(24, 1, 5, 9000); this.cam.up.set(0, 0, 1);
      // zachte kamer als omgeving: licht van links en boven
      const k = new THREE.Scene(), vlak = (w, h, x, y, z, c) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); k.add(m); };
      k.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ color: 0x8a867e, side: THREE.BackSide }))); vlak(40, 30, -22, 16, 26, 3.4); vlak(24, 30, 30, -10, 14, 1.3); vlak(60, 60, 0, 0, -30, 0.4);
      const pm = new THREE.PMREMGenerator(gl); this.scene.environment = pm.fromScene(k, 0.03).texture; pm.dispose();
      this.zon = new THREE.DirectionalLight(0xfffaf0, 2.1); this.zon.castShadow = true; this.onder = new THREE.AmbientLight(0xfffaf0, 0); this.scene.add(this.onder); this.zon.shadow.mapSize.set(4096, 4096); this.zon.shadow.radius = 2.2; this.scene.add(this.zon, this.zon.target);
      this.grond = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.2, depthWrite: false })); this.grond.receiveShadow = true; this.scene.add(this.grond);
      this.raster = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ transparent: true, depthWrite: false })); this.scene.add(this.raster);
      this.draai = new THREE.Group(); this.groep = new THREE.Group(); this.draai.add(this.groep); this.scene.add(this.draai);
      this.az = -104; this.el = 50; this.zoom = 1; this.flip = 0; this.pan = [0, 0]; this.metRaster = true; this.randen = []; this.straal = new THREE.Raycaster();
    }
    /* randen = punten van het model in groepmaten; zet het boek op de tafel en in het midden van het beeld */
    kader(w, h, marge) {
      const onder = klem(0.5 - this.el / 24, 0, 1), top = 1 - 2 * onder;   // van onderen gezien komt het licht ook van onderen
      this.onder.intensity = onder * 0.7;
      this.draai.rotation.set(0, this.flip * Math.PI, 0); this.draai.position.set(0, 0, 0); this.draai.updateMatrixWorld(true);
      const p = (this.vast || this.randen).map((q) => V(...q).applyMatrix4(this.groep.matrixWorld)); let laag = Infinity; for (const q of p) laag = Math.min(laag, q.z); this.draai.position.z = -laag; for (const q of p) q.z -= laag;
      const az = this.az * Math.PI / 180, el = this.el * Math.PI / 180, n = V(Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)), r = V(-Math.sin(az), Math.cos(az), 0), u = V().crossVectors(n, r);
      const [mb, mo, mz] = marge, ty = Math.tan(this.cam.fov * Math.PI / 360), tx = ty * w / h, fx = 1 - 2 * mz / w, fy = 1 - (mb + mo) / h, P = p.map((q) => [q.dot(r), q.dot(u), q.dot(n)]);
      let rc = 0, uc = 0, D = 0; const mid = (k) => (Math.min(...P.map((q) => q[k])) + Math.max(...P.map((q) => q[k]))) / 2; rc = mid(0); uc = mid(1);
      for (let k = 0; k < 6; k++) { D = Math.max(...P.map((q) => Math.max(Math.abs(q[0] - rc) / tx / fx, Math.abs(q[1] - uc) / ty / fy) + q[2])); const sx = P.map((q) => (q[0] - rc) / (D - q[2])), sy = P.map((q) => (q[1] - uc) / (D - q[2])); rc += (Math.min(...sx) + Math.max(...sx)) / 2 * D * 0.8; uc += (Math.min(...sy) + Math.max(...sy)) / 2 * D * 0.8; }
      D /= this.zoom; const doel = r.clone().multiplyScalar(rc + this.pan[0]).add(u.clone().multiplyScalar(uc + this.pan[1] + (mb - mo) / h * ty * D));
      this.schaal = h / (2 * ty * D);
      const c = this.cam; c.position.copy(doel).addScaledVector(n, D); c.lookAt(doel); c.near = Math.max(2, D / 60); c.far = D * 8; c.aspect = w / h; c.updateProjectionMatrix(); c.updateMatrixWorld();
      this.grond.position.z = -0.3; this.grond.visible = this.el > 0; this.raster.visible = this.metRaster && this.el > 0;
      const xs = p.map((q) => q.x), ys = p.map((q) => q.y), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), R = Math.max(x1 - x0, y1 - y0, 60) * 0.62 + Math.max(...p.map((q) => q.z)) * 0.7;
      const s = this.zon.shadow.camera; if (Math.abs((s.right || 0) - R) > 1) { s.left = s.bottom = -R; s.right = s.top = R; s.near = 1; s.far = R * 6; s.updateProjectionMatrix(); }
      this.zon.shadow.bias = -0.00035; this.zon.shadow.normalBias = 0.2; this.zon.target.position.set((x0 + x1) / 2, (y0 + y1) / 2, 0); this.zon.position.set((x0 + x1) / 2 - R * 1.25, (y0 + y1) / 2 - R * 0.5, R * 2.2 * top);
      if (this.metRaster) { const g = (v, f) => f(v / 10) * 10, a = g(x0, Math.floor) - 30, b = g(x1, Math.ceil) + 30, c = g(y0, Math.floor) - 30, d = g(y1, Math.ceil) + 30, id = [a, b, c, d].join(); if (id !== this.rs) { this.rs = id; const l = []; for (let x = a; x <= b; x += 10) l.push(x, c, -0.35, x, d, -0.35); for (let y = c; y <= d; y += 10) l.push(a, y, -0.35, b, y, -0.35); this.raster.geometry.dispose(); this.raster.geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(l, 3)); } }
    }
    teken(marge) {
      const w = this.doek.clientWidth, h = this.doek.clientHeight; if (!w || !h) return;
      const dpr = Math.min(devicePixelRatio || 1, 2); if (this.w !== w || this.h !== h || this.dpr !== dpr) { this.gl.setPixelRatio(dpr); this.gl.setSize(w, h, false); this.w = w; this.h = h; this.dpr = dpr; }
      this.kader(w, h, marge); this.gl.render(this.scene, this.cam);
    }
    punt(q) { const p = V(...q).applyMatrix4(this.groep.matrixWorld).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h, p.z]; }
    kies(x, y, zonder) { this.straal.setFromCamera({ x: x / this.w * 2 - 1, y: 1 - y / this.h * 2 }, this.cam); const zicht = this.groep.children.filter((g) => g.visible), t = this.straal.intersectObjects(zicht, true).find((q) => q.object.userData.deel !== undefined && (!q.object.userData.deel || !zonder?.includes(q.object.userData.deel)) && q.object.userData.deel !== null); this.raak = t || null; return t ? t.object.userData.deel : null; }
  }
  return { Toneel, themaKleur };
})();
