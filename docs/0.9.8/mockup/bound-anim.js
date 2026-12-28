/* Bound – mockup hoofdmenu: twee 3D-illustraties (asanoha-toji en magneetdoos).
   Vlakke kleuren uit het palet (papier, inkt, vermiljoen en mengsels). Eigen kleine WebGL-tekenaar. */
(function () {
  'use strict';
  var PAPIER = [250, 245, 234], INKT = [42, 38, 32], VERM = [227, 66, 52];
  var BG = [242, 237, 226];
  var LICHT = [250, 245, 234], DONKER = [42, 38, 32];
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function ink(p) { return mix(PAPIER, INKT, p); }
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function norm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  function clamp(t) { return t < 0 ? 0 : t > 1 ? 1 : t; }
  function ease(t) { t = clamp(t); return t * t * (3 - 2 * t); }
  function seg(t, a, b) { return clamp((t - a) / (b - a)); }

  /* ---------- camera ---------- */
  function cam(n, up, zoom, tg) {
    n = norm(n);
    var u = norm(sub(up, mul(n, dot(up, n))));
    return { n: n, u: u, zoom: zoom, tg: tg };
  }
  function lerpCam(a, b, t) {
    var n = norm(lerp3(a.n, b.n, t)), u = lerp3(a.u, b.u, t);
    u = norm(sub(u, mul(n, dot(u, n))));
    return { n: n, u: u, zoom: lerp(a.zoom, b.zoom, t), tg: lerp3(a.tg, b.tg, t) };
  }

  /* ---------- tekenaar ---------- */
  var LIGHT = norm([-0.3, 0.52, 0.8]);
  function Renderer(canvas) {
    this.canvas = canvas;
    var gl = canvas.getContext('webgl', { antialias: true, alpha: true });
    this.gl = gl; this.ok = !!gl;
    if (!gl) return;
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec3 p;attribute vec3 c;uniform vec3 s;varying vec3 v;void main(){v=c;gl_Position=vec4(p.x*s.x,p.y*s.y,-p.z*s.z,1.0);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.0);}'));
    gl.linkProgram(p); gl.useProgram(p);
    this.uS = gl.getUniformLocation(p, 's');
    this.buf = new Float32Array(6 * 120000);
    this.vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    var ap = gl.getAttribLocation(p, 'p'), ac = gl.getAttribLocation(p, 'c');
    gl.enableVertexAttribArray(ap); gl.enableVertexAttribArray(ac);
    gl.vertexAttribPointer(ap, 3, gl.FLOAT, false, 24, 0);
    gl.vertexAttribPointer(ac, 3, gl.FLOAT, false, 24, 12);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    this.fade = 0;
  }
  Renderer.prototype.begin = function (c) {
    this.c = c; this.r = cross(c.u, c.n); this.i = 0; this.fade = 0;
  };
  Renderer.prototype.toCam = function (p) {
    var d = sub(p, this.c.tg), z = this.c.zoom;
    return [dot(d, this.r) * z, dot(d, this.c.u) * z, dot(d, this.c.n)];
  };
  Renderer.prototype.tri = function (a, b, c, col, flat) {
    var A = this.toCam(a), B = this.toCam(b), C = this.toCam(c);
    if (!flat) {
      var z = this.c.zoom;
      var n = norm(cross([(B[0] - A[0]) / z, (B[1] - A[1]) / z, B[2] - A[2]], [(C[0] - A[0]) / z, (C[1] - A[1]) / z, C[2] - A[2]]));
      if (n[2] < 0) n = mul(n, -1);
      var sh = Math.max(0, dot(n, LIGHT)) - 0.62;
      col = sh > 0 ? mix(col, LICHT, sh * 0.42) : mix(col, DONKER, -sh * 0.5);
    }
    if (this.fade > 0) col = mix(col, BG, this.fade);
    var f = this.buf, i = this.i, r = col[0] / 255, g = col[1] / 255, bl = col[2] / 255;
    if (i + 18 > f.length) return;
    f[i] = A[0]; f[i + 1] = A[1]; f[i + 2] = A[2]; f[i + 3] = r; f[i + 4] = g; f[i + 5] = bl;
    f[i + 6] = B[0]; f[i + 7] = B[1]; f[i + 8] = B[2]; f[i + 9] = r; f[i + 10] = g; f[i + 11] = bl;
    f[i + 12] = C[0]; f[i + 13] = C[1]; f[i + 14] = C[2]; f[i + 15] = r; f[i + 16] = g; f[i + 17] = bl;
    this.i = i + 18;
  };
  Renderer.prototype.quad = function (a, b, c, d, col, flat) { this.tri(a, b, c, col, flat); this.tri(a, c, d, col, flat); };
  Renderer.prototype.end = function () {
    var gl = this.gl, cv = this.canvas;
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    var w = cv.clientWidth || 600, h = cv.clientHeight || 340;
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform3f(this.uS, 2 / w, 2 / h, 1 / 1500);
    gl.bufferData(gl.ARRAY_BUFFER, this.buf.subarray(0, this.i), gl.DYNAMIC_DRAW);
    gl.drawArrays(gl.TRIANGLES, 0, this.i / 6);
  };

  /* ---------- hulpvormen ---------- */
  var ID = { o: [0, 0, 0], ex: [1, 0, 0], ey: [0, 1, 0], ez: [0, 0, 1] };
  function at(F, x, y, z) { return [F.o[0] + F.ex[0] * x + F.ey[0] * y + F.ez[0] * z, F.o[1] + F.ex[1] * x + F.ey[1] * y + F.ez[1] * z, F.o[2] + F.ex[2] * x + F.ey[2] * y + F.ez[2] * z]; }
  function box(R, F, x0, x1, y0, y1, z0, z1, c) {
    function g(k) { return Array.isArray(c) ? c : (c[k] || c.all); }
    function P(x, y, z) { return at(F, x, y, z); }
    R.quad(P(x0, y0, z0), P(x0, y1, z0), P(x0, y1, z1), P(x0, y0, z1), g('nx'));
    R.quad(P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), P(x1, y0, z1), g('px'));
    R.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), g('ny'));
    R.quad(P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1), g('py'));
    R.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0), g('nz'));
    R.quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), g('pz'));
  }
  function disc(R, c, a1, a2, r, col, flat) {
    var N = 14, prev = add(c, mul(a1, r));
    for (var i = 1; i <= N; i++) {
      var a = i / N * Math.PI * 2, p = add(c, add(mul(a1, Math.cos(a) * r), mul(a2, Math.sin(a) * r)));
      R.tri(c, prev, p, col, flat); prev = p;
    }
  }

  /* =====================================================================
     1. Yotsume-toji (viergatenbinding)
     Maten in mm. x = diepte vanaf de rug, y = hoogte (kop boven), z = dikte (voorkant = T).
     ===================================================================== */
  var BW = 148, BH = 210, BT = 14, TC = 0.9, E = 0.22, TW = 1.5;
  // gaten: [s (vanaf de kop), d (vanaf de rug)] – gecontroleerd met de stab-binding-toolkit
  var HOLES = { 1: [21, 15], 2: [77, 15], 3: [133, 15], 4: [189, 15] };
  // yotsume-toji; naaivolgorde van de toolkit: in = voor naar achter, uit = achter naar voor, r = om de rug, k = om de kop, s = om de staart
  var REEKS = [['in', 1], ['r'], ['k'], ['uit', 2], ['in', 3], ['uit', 4], ['r'], ['s'], ['in', 3], ['r'], ['uit', 2], ['r'], ['bind', 1]];
  function hpos(h, front) { var q = HOLES[h]; return [q[1], BH - q[0], front ? BT + E : -E]; }
  function bouwPad() {
    var S = [], cur = 1, front = true;
    function surf(a, b, n) { S.push({ a: a, b: b, n: n }); }
    function through(h, fromFront) { S.push({ a: hpos(h, fromFront), b: hpos(h, !fromFront), through: true }); }
    function nz(f) { return [0, 0, f ? 1 : -1]; }
    REEKS.forEach(function (st) {
      var k = st[0], h = st[1];
      if (k === 'in' || k === 'uit') {
        if (h !== cur) surf(hpos(cur, front), hpos(h, front), nz(front));
        through(h, front); front = !front; cur = h;
      } else if (k === 'bind') {
        surf(hpos(cur, front), hpos(h, front), nz(front)); cur = h;
      } else {
        var p = hpos(cur, front), q = hpos(cur, !front), e1, e2, n;
        if (k === 'r') { e1 = [-E, p[1], p[2]]; e2 = [-E, q[1], q[2]]; n = [-1, 0, 0]; }
        if (k === 'k') { e1 = [p[0], BH + E, p[2]]; e2 = [q[0], BH + E, q[2]]; n = [0, 1, 0]; }
        if (k === 's') { e1 = [p[0], -E, p[2]]; e2 = [q[0], -E, q[2]]; n = [0, -1, 0]; }
        surf(p, e1, nz(front)); surf(e1, e2, n); surf(e2, q, nz(!front)); through(cur, !front);
      }
    });
    var t = 0;
    S.forEach(function (s) { s.len = len(sub(s.b, s.a)); s.t0 = t; s.dur = s.len + (s.through ? 16 : 0); t += s.dur; });
    S.total = t;
    return S;
  }
  var PAD = bouwPad();
  function padPunt(tau) {
    tau = Math.max(0, Math.min(PAD.total, tau));
    for (var i = 0; i < PAD.length; i++) {
      var s = PAD[i];
      if (tau <= s.t0 + s.dur || i === PAD.length - 1) { return { p: lerp3(s.a, s.b, clamp((tau - s.t0) / s.dur)), s: s }; }
    }
  }
  function lint(R, a, b, n, w, col) {
    var d = sub(b, a); if (len(d) < 1e-4) return;
    var sd = mul(norm(cross(d, n)), w / 2);
    R.quad(add(a, sd), add(b, sd), sub(b, sd), sub(a, sd), col, true);
  }
  function tekenDraad(R, tau, wf) {
    if (wf <= 0.01) return;
    var w = TW * wf, col = VERM;
    for (var i = 0; i < PAD.length; i++) {
      var s = PAD[i]; if (s.t0 >= tau) break;
      var f = clamp((tau - s.t0) / s.dur);
      if (s.through) continue;
      var b = lerp3(s.a, s.b, f);
      lint(R, s.a, b, s.n, w, col);
      if (Math.abs(s.n[2]) > 0.5) { disc(R, s.a, [1, 0, 0], [0, 1, 0], w * 0.62, col, true); if (f >= 1) disc(R, s.b, [1, 0, 0], [0, 1, 0], w * 0.62, col, true); }
    }
    // het begineind op de voorkant en de knoop in gat 1
    var h1 = hpos(1, true), eind = 1 - seg(tau, PAD.total - 90, PAD.total - 20), knoop = seg(tau, PAD.total - 14, PAD.total);
    if (eind > 0.01) lint(R, h1, add(h1, mul(norm([0.93, -0.37, 0]), 30 * eind)), [0, 0, 1], w, col);
    if (knoop > 0.01) disc(R, add(h1, [0, 0, 0.1]), [1, 0, 0], [0, 1, 0], 2.1 * knoop * wf, col, true);
  }
  function tekenNaald(R, tau, vis, weg) {
    if (vis <= 0.01) return;
    var a = padPunt(tau), b = padPunt(tau + 7);
    var d = sub(b.p, a.p);
    if (len(d) < 0.5) d = a.s.through ? sub(a.s.b, a.s.a) : [0.2, 0, 1];
    d = norm(add(d, [0.0007, 0.0003, 0.0005]));
    var p = a.p;
    if (a.s.n) p = add(p, mul(a.s.n, 0.7));
    if (weg > 0) { p = add(p, mul([0.5, 0, 1], 46 * ease(weg))); d = norm(lerp3(d, [0.4, 0, 1], ease(weg))); }
    var L = 46, hw = 1.05;
    var s1 = norm(cross(d, Math.abs(d[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])), s2 = cross(d, s1);
    var col = PAPIER, oog = ink(0.62);
    R.fade = Math.max(1 - vis, weg);
    var m = add(p, mul(d, L * 0.72)), tip = add(p, mul(d, L)), start = sub(p, mul(d, 3.5));
    var c = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
    for (var i = 0; i < 4; i++) {
      var o1 = add(mul(s1, c[i][0] * hw), mul(s2, c[i][1] * hw)), j = (i + 1) % 4, o2 = add(mul(s1, c[j][0] * hw), mul(s2, c[j][1] * hw));
      R.quad(add(start, o1), add(start, o2), add(m, o2), add(m, o1), i % 2 ? col : oog);
      R.tri(add(m, o1), add(m, o2), tip, i % 2 ? col : oog);
    }
    R.fade = 0;
  }
  var KAFT, KAFT_BINNEN, BLAD, HOEK, LIJN, LINNEN, VOERING, BAK, BAK_BINNEN;
  function zetThema(donker) {
    PAPIER = donker ? DONKER : LICHT; INKT = donker ? LICHT : DONKER; BG = ink(0.04);
    KAFT = ink(0.84); KAFT_BINNEN = ink(0.07); BLAD = PAPIER; HOEK = ink(0.56); LIJN = ink(0.24);
    LINNEN = ink(0.86); VOERING = ink(0.17); BAK = ink(0.36); BAK_BINNEN = ink(0.04);
  }
  zetThema(false);
  function tekenBoek(R, st) {
    var W = BW, H = BH, T = BT, hx = 24;
    // achterplat, boekblok, voorplat (strook bij de rug vast, de rest scharniert)
    box(R, ID, 0, W, 0, H, 0, TC, KAFT);
    box(R, ID, 0.4, W - 0.6, 0.6, H - 0.6, TC, T - TC, BLAD);
    box(R, ID, 0, hx, 0, H, T - TC, T, KAFT);
    var ph = st.open * Math.PI / 180;
    var P = { o: [hx, 0, T - TC], ex: [Math.cos(ph), 0, Math.sin(ph)], ey: [0, 1, 0], ez: [-Math.sin(ph), 0, Math.cos(ph)] };
    box(R, P, 0, W - hx, 0, H, 0, TC, { all: KAFT, nz: KAFT_BINNEN });
    // titelstrook op het voorplat
    var z = TC + 0.12;
    R.quad(at(P, W - hx - 44, H - 118, z), at(P, W - hx - 16, H - 118, z), at(P, W - hx - 16, H - 16, z), at(P, W - hx - 44, H - 16, z), PAPIER);
    R.quad(at(P, W - hx - 34, H - 62, z + 0.1), at(P, W - hx - 26, H - 62, z + 0.1), at(P, W - hx - 26, H - 26, z + 0.1), at(P, W - hx - 34, H - 26, z + 0.1), ink(0.3));
    R.quad(at(P, W - hx - 34, H - 104, z + 0.1), at(P, W - hx - 26, H - 104, z + 0.1), at(P, W - hx - 26, H - 96, z + 0.1), at(P, W - hx - 34, H - 96, z + 0.1), VERM, true);
    // eerste blad: regels (alleen zichtbaar als het boek open is)
    if (st.open > 1) {
      for (var i = 0; i < 9; i++) {
        var yr = H - 30 - i * 18, xr = W - 18 - (i % 3 === 2 ? 34 : 0), zr = T - TC + 0.1;
        R.quad([hx + 12, yr - 4, zr], [xr, yr - 4, zr], [xr, yr, zr], [hx + 12, yr, zr], ink(0.2), true);
      }
    }
    // bladlijnen op kop, staart, voorsnede en rug
    for (var k = 1; k < 6; k++) {
      var zz = TC + k * (T - 2 * TC) / 6, d = 0.16;
      R.quad([0.4, H - 0.5, zz - d], [W - 0.6, H - 0.5, zz - d], [W - 0.6, H - 0.5, zz + d], [0.4, H - 0.5, zz + d], LIJN, true);
      R.quad([0.4, 0.5, zz - d], [W - 0.6, 0.5, zz - d], [W - 0.6, 0.5, zz + d], [0.4, 0.5, zz + d], LIJN, true);
      R.quad([W - 0.5, 0.6, zz - d], [W - 0.5, H - 0.6, zz - d], [W - 0.5, H - 0.6, zz + d], [W - 0.5, 0.6, zz + d], LIJN, true);
      R.quad([0.3, 0.6, zz - d], [0.3, H - 0.6, zz - d], [0.3, H - 0.6, zz + d], [0.3, 0.6, zz + d], LIJN, true);
    }
    // hoekstukken (kadogire) bij de rug
    [[H - 24, H], [0, 24]].forEach(function (yy) {
      var a = yy[0], b = yy[1], e = 0.1, hw = 15;
      R.quad([-e, a, -e], [-e, b, -e], [-e, b, T + e], [-e, a, T + e], HOEK);
      var ye = a > 0 ? H + e : -e;
      R.quad([-e, ye, -e], [hw, ye, -e], [hw, ye, T + e], [-e, ye, T + e], HOEK);
    });
    // gaten
    for (var h in HOLES) { disc(R, add(hpos(+h, true), [0, 0, -0.06]), [1, 0, 0], [0, 1, 0], 1.0, INKT, true); }
    tekenDraad(R, st.tau, st.w);
    tekenNaald(R, st.tau, st.naald, st.weg);
  }
  function boekCams(w, h) {
    var k = Math.min(w / 600, h / 340);
    return {
      rust: cam([-0.52, 0.25, 0.82], [0, 1, 0], 1.4 * k, [BW / 2 - 2, BH / 2, BT / 2]),
      naai: cam([-0.72, 0, 0.69], [1, 0, 0], 3.5 * k, [17, BH / 2, BT / 2]),
      toon: cam([-0.1, 0.42, 0.9], [0, 1, 0], 1.02 * k, [26, BH / 2, BT / 2 + 6])
    };
  }
  var NAAI_S = 4.6, OPEN = 152;
  function volg(c, tau) {
    var sum = 0, n = 0;
    for (var d = -70; d <= 70; d += 14) { sum += padPunt(tau + d).p[1]; n++; }
    var y = Math.max(52, Math.min(BH - 52, sum / n));
    return { n: c.n, u: c.u, zoom: c.zoom, tg: [c.tg[0], y, c.tg[2]] };
  }
  function boekStaat(t, C, snelheid) {
    var Ts = NAAI_S / snelheid, tA = 0.9, tB = tA + Ts, tC = tB + 0.55, tD = tC + 1.15, tE = tD + 0.45, tF = tE + 1.15;
    var st = { cam: C.rust, tau: PAD.total, w: 1, naald: 0, weg: 0, open: 0, klaar: t >= tF };
    if (t <= 0 || t >= tF) return st;
    if (t < tA) {
      st.cam = lerpCam(C.rust, volg(C.naai, 0), ease(t / tA)); st.w = 1 - ease(seg(t, 0.1, 0.6));
      if (t > tA - 0.28) { st.tau = 0; st.w = 1; st.naald = seg(t, tA - 0.28, tA); }
    } else if (t < tB) { st.tau = PAD.total * (t - tA) / Ts; st.cam = volg(C.naai, st.tau); st.naald = 1; }
    else if (t < tC) { st.cam = volg(C.naai, PAD.total); st.naald = 1; st.weg = seg(t, tB, tC); }
    else if (t < tD) { st.cam = lerpCam(volg(C.naai, PAD.total), C.toon, ease(seg(t, tC, tD - 0.15))); st.open = OPEN * ease(seg(t, tC + 0.35, tD)); }
    else if (t < tE) { st.cam = C.toon; st.open = OPEN; }
    else { st.cam = lerpCam(C.toon, C.rust, ease(seg(t, tE + 0.15, tF))); st.open = OPEN * (1 - ease(seg(t, tE, tE + 0.8))); }
    return st;
  }
  function boekMeng(a, b, k) {
    return { cam: lerpCam(a.cam, b.cam, k), tau: k < 0.45 ? a.tau : b.tau, w: k < 0.45 ? a.w * (1 - k / 0.45) : (k - 0.45) / 0.55, naald: a.naald * (1 - clamp(k * 3)), weg: a.weg, open: lerp(a.open, b.open, k) };
  }

  /* =====================================================================
     2. Magneetdoos
     x = breedte, y = diepte (voorkant = 0), z = hoogte. Kast: bodem, rug, deksel, voorklep. Bak op de bodem.
     ===================================================================== */
  var DL = 170, DD = 115, DH = 55, PT = 3.6, WT = 3.2, GG = 5, MM = 3, HY = DD + 0.5, EP = 0.5;
  var LEN1 = DH - GG, LEN2 = HY + EP - GG, LEN3 = DH + PT - GG / 2;
  function rotF(o, a) { var c = Math.cos(a), s = Math.sin(a); return { o: o, ex: [1, 0, 0], ey: [0, c, s], ez: [0, -s, c] }; }
  function op(F, dz) { return { o: [F.o[0], F.o[1], F.o[2] + dz], ex: F.ex, ey: F.ey, ez: F.ez }; }
  function tekenDoos(R, st) {
    var k = st.k, rad = Math.PI / 180;
    function lift(i) { return (1 - ease(k[i])) * 58; }
    var kast = { all: LINNEN, pz: VOERING };
    var F0 = ID;
    var F1 = rotF([0, HY, 0], st.a[0] * rad);
    var F2 = rotF(at(F1, 0, LEN1 + GG, 0), (st.a[0] + st.a[1]) * rad);
    var F3 = rotF(at(F2, 0, LEN2 + GG, 0), (st.a[0] + st.a[1] + st.a[2]) * rad);
    var Fs = [F0, F1, F2, F3], lens = [HY - GG / 2, LEN1, LEN2, LEN3];
    var x0 = -MM, x1 = DL + MM;
    for (var i = 0; i < 4; i++) {
      if (k[i] <= 0.01) continue;
      R.fade = 1 - k[i];
      var F = op(Fs[i], lift(i));
      if (i === 0) box(R, F, x0, x1, 0, HY - GG / 2, -PT, 0, kast);
      else box(R, F, x0, x1, GG / 2, GG / 2 + lens[i], -PT, 0, kast);
      if (i > 0) { // scharnier tussen plaat i-1 en plaat i
        var kk = Math.min(k[i], k[i - 1]); R.fade = 1 - kk;
        var A = op(Fs[i - 1], lift(i - 1)), ye = i === 1 ? HY - GG / 2 : GG / 2 + lens[i - 1];
        var a0 = at(A, x0, ye, -PT), a1 = at(A, x1, ye, -PT), b0 = at(F, x0, GG / 2, -PT), b1 = at(F, x1, GG / 2, -PT);
        var c0 = at(A, x0, ye, 0), c1 = at(A, x1, ye, 0), d0 = at(F, x0, GG / 2, 0), d1 = at(F, x1, GG / 2, 0);
        R.quad(a0, a1, b1, b0, ink(0.93)); R.quad(c0, c1, d1, d0, ink(0.34));
        R.quad(a0, b0, d0, c0, ink(0.93)); R.quad(a1, b1, d1, c1, ink(0.93));
      }
    }
    if (k[2] > 0.01) { // etiket op het deksel
      R.fade = 1 - k[2]; var FL = op(F2, lift(2)), zl = -PT - 0.15;
      R.quad(at(FL, 16, 62, zl), at(FL, 74, 62, zl), at(FL, 74, 96, zl), at(FL, 16, 96, zl), PAPIER);
      R.quad(at(FL, 22, 86, zl - 0.1), at(FL, 56, 86, zl - 0.1), at(FL, 56, 90, zl - 0.1), at(FL, 22, 90, zl - 0.1), ink(0.3));
      R.quad(at(FL, 22, 70, zl - 0.1), at(FL, 28, 70, zl - 0.1), at(FL, 28, 76, zl - 0.1), at(FL, 22, 76, zl - 0.1), VERM, true);
    }
    // bak: bodem en vier wanden
    var rim = BAK;
    function deel(i, fn) { if (k[i] <= 0.01) return; R.fade = 1 - k[i]; fn({ o: [0, 0, lift(i)], ex: ID.ex, ey: ID.ey, ez: ID.ez }); }
    deel(4, function (F) { box(R, F, 0, DL, 0, DD, 0, WT, { all: BAK, pz: BAK_BINNEN }); });
    deel(5, function (F) { box(R, F, 0, DL, DD - WT, DD, WT, DH, { all: rim, ny: BAK_BINNEN }); });
    deel(6, function (F) { box(R, F, 0, WT, WT, DD - WT, WT, DH, { all: rim, px: BAK_BINNEN }); });
    deel(7, function (F) { box(R, F, DL - WT, DL, WT, DD - WT, WT, DH, { all: rim, nx: BAK_BINNEN }); });
    deel(8, function (F) { box(R, F, 0, DL, 0, WT, WT, DH, { all: rim, py: BAK_BINNEN }); });
    R.fade = 0;
  }
  function doosCams(w, h) {
    var k = Math.min(w / 600, h / 340);
    return {
      rust: cam([0.4, -0.7, 0.59], [0, 0, 1], 1.62 * k, [DL / 2, DD / 2, DH / 2 - 3]),
      bouw: cam([0.5, -0.56, 0.66], [0, 0, 1], 0.98 * k, [DL / 2, 168, 14])
    };
  }
  var DOOS_N = 9, DOOS_STAP = 0.4;
  function doosStaat(t, C, snelheid) {
    t *= snelheid;
    var tA = 0.6, tC = tA + 0.15 + DOOS_N * DOOS_STAP + 0.45, tEnd = tC + 1.95;
    var st = { cam: C.rust, k: [], a: [90, 90, 90], klaar: t >= tEnd }, i;
    for (i = 0; i < DOOS_N; i++) st.k.push(1);
    if (t <= 0 || t >= tEnd) return st;
    if (t < tA) {
      st.cam = lerpCam(C.rust, C.bouw, ease(t / tA));
      for (i = 0; i < DOOS_N; i++) st.k[i] = 1 - ease(seg(t, 0, tA * 0.75));
      return st;
    }
    st.cam = lerpCam(C.bouw, C.rust, ease(seg(t, tC + 0.35, tEnd)));
    for (i = 0; i < DOOS_N; i++) st.k[i] = seg(t, tA + 0.15 + i * DOOS_STAP, tA + 0.15 + i * DOOS_STAP + 0.5);
    st.a = [90 * ease(seg(t, tC, tC + 0.75)), 90 * ease(seg(t, tC + 0.5, tC + 1.25)), 90 * ease(seg(t, tC + 1.05, tC + 1.7))];
    return st;
  }
  function doosMeng(a, b, k) {
    var st = { cam: lerpCam(a.cam, b.cam, k), k: [], a: [] }, i;
    for (i = 0; i < DOOS_N; i++) st.k.push(lerp(a.k[i], 1, clamp(k * 2.2)));
    for (i = 0; i < 3; i++) st.a.push(lerp(a.a[i], 90, k));
    return st;
  }

  /* ---------- koppeling met de kaart ---------- */
  function mount(canvas, soort, trigger, opts) {
    opts = opts || {};
    var R = new Renderer(canvas);
    if (!R.ok) return null;
    var staat = soort === 'boek' ? boekStaat : doosStaat, meng = soort === 'boek' ? boekMeng : doosMeng;
    var teken = soort === 'boek' ? tekenBoek : tekenDoos, cams = soort === 'boek' ? boekCams : doosCams;
    var mode = 'rust', t0 = 0, laatste = null, vanaf = null, raf = 0;
    function snelheid() { return typeof opts.snelheid === 'function' ? opts.snelheid() : (opts.snelheid || 1); }
    function C() { return cams(canvas.clientWidth || 600, canvas.clientHeight || 340); }
    function render(st) { laatste = st; zetThema(!!opts.donker); R.begin(st.cam); teken(R, st); R.end(); }
    function frame(now) {
      raf = 0;
      if (mode === 'speel') {
        var st = staat((now - t0) / 1000, C(), snelheid());
        render(st);
        if (st.klaar) { mode = 'rust'; return; }
      } else if (mode === 'terug') {
        var k = (now - t0) / 550;
        if (k >= 1) { mode = 'rust'; render(staat(0, C(), 1)); return; }
        render(meng(vanaf, staat(0, C(), 1), ease(k)));
      } else { render(staat(0, C(), 1)); return; }
      raf = requestAnimationFrame(frame);
    }
    function start() {
      if (mode === 'speel') return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      mode = 'speel'; t0 = performance.now(); if (!raf) raf = requestAnimationFrame(frame);
    }
    function stop() {
      if (mode !== 'speel') return;
      vanaf = laatste; mode = 'terug'; t0 = performance.now(); if (!raf) raf = requestAnimationFrame(frame);
    }
    if (trigger) {
      trigger.addEventListener('pointerenter', start);
      trigger.addEventListener('pointerleave', stop);
      trigger.addEventListener('focus', start);
      trigger.addEventListener('blur', stop);
      trigger.addEventListener('click', start);
    }
    if (window.ResizeObserver) new ResizeObserver(function () { if (mode === 'rust') render(staat(0, C(), 1)); }).observe(canvas);
    render(staat(0, C(), 1));
    return { toon: function (t) { mode = 'rust'; render(staat(t, C(), 1)); }, start: start, stop: stop };
  }
  window.BoundAnim = { mount: mount };
})();
