/* Van kaft naar stukken: de borden (A, B, C …) en de uitslagen van papier, linnen, hoekjes, schutblad en kadogire. Maten in mm.
   Een uitslag ligt zoals u de kaft van buiten ziet: y omlaag van kop naar staart; bij het achterplat ligt de rug rechts.
   Regels van Boxbuilder: omslag 15 rondom (H2.1), hoek 45° op 1,5 × bord + 0,5 van de hoek van het bord, looprichting langs de rug (H5). */
const STUKKEN = (() => {
  "use strict";
  const N = { strook: ["bindstrook", "binding strip"], klapdeel: ["klapdeel", "flap panel"], rugdeel: ["rugdeel", "spine panel"], plat: ["plat", "board"], voor: ["Voor", "Front"], achter: ["Achter", "Back"], bek: ["bekleding", "covering"], onder: ["onder de binding", "under the binding"], hoek: ["hoekje", "corner"], schut: ["schutblad", "endpaper"], kado: ["Kadogire", "Kadogire"], boven: ["bovenlaag met de vorm", "top layer with the shape"], vorm: ["verhoogde vorm", "raised shape"], onderlaag: ["onderlaag", "bottom layer"], kop: ["kop", "head"], staart: ["staart", "tail"] };
  const letter = (i) => (i < 26 ? "" : String.fromCharCode(64 + Math.floor(i / 26))) + String.fromCharCode(65 + (i % 26)), OVERLAP = 5, INSPRONG = 3;
  const r = (v) => Math.round(v * 1e4) / 1e4;
  /* veelhoek en vouwlijnen in maten van de kaft [s, y] (y vanaf de kop) → eigen assen, linksboven op 0,0. De achterkant ligt gespiegeld, zoals van buiten gezien */
  function uitslag(p, vouw, spiegel) {
    const m = ([s, y]) => [spiegel ? -s : s, y], q = p.map(m), x0 = Math.min(...q.map((v) => v[0])), y0 = Math.min(...q.map((v) => v[1])), P = (v) => ({ x: r(m(v)[0] - x0), y: r(m(v)[1] - y0) });
    let c = p.map(P); if (spiegel) c = [c[0], ...c.slice(1).reverse()];          // met de klok mee
    return { contour: c, vouw: vouw.map(([a, b]) => ({ van: P(a), naar: P(b) })), b: r(Math.max(...q.map((v) => v[0])) - x0), h: r(Math.max(...q.map((v) => v[1])) - y0) };
  }
  function maak(S, m, relief = []) {
    const en = S.taal === "en" ? 1 : 0, t = (k) => N[k][en], o = S.ex.omslag, c = m.c, H = m.y1 - m.y0, hm = Math.ceil((1.5 * c + 0.5) * Math.SQRT2 * 2 - 0.2) / 2, /* langs de rand gemeten, op halve mm */ borden = [], delen = [], tel = {}; let nr = 0;
    const langs = S.ex.richting, mat = { ...S.mat, achter: S.achterZelfde ? S.mat.voor : S.mat.achter };
    // richting op het vel: "motief" = zoals in 3D (het beeld rechtop langs de rug, of een kwart gedraaid); "langs" = looprichting langs de rug
    const lr = (k) => (langs === "vrij" ? null : langs === "langs" ? "y" : (mat[k].draai || 0) % 180 ? "x" : "y");
    const bij = (soort, k, naam, u) => { tel[soort] = (tel[soort] || 0) + 1; delen.push({ code: soort + tel[soort], naam, k, mat: mat[k].id, lr: lr(k), ...u }); };
    for (const q of ["voor", "achter"]) {
      const K = m.keten[q], W = K[K.length - 1].b, sp = q === "achter", ls = m.linnen[q], hk = m.hoek;
            for (const d of K) if (!d.kneep) { const code = letter(nr++), b = { code, kant: q, soort: d.naam, naam: `${t(q)}, ${t(d.naam)}`, a: d.a, b: r(d.b - d.a), h: r(H), einde: d.b, dikte: c }; 
        // verdiept: het bord bestaat uit twee lagen (RL3); verhoogd: het bord blijft heel en de vorm komt erop (RL13)
        const hier = relief.filter((x) => x.id === (d.naam === "plat" ? q : `${q}:${d.naam}`)), laag = hier.find((x) => !x.hoog), hoog = hier.find((x) => x.hoog), n = d.naam === "plat" ? t(q) : b.naam; for (const x of hier) x.code = code;
        if (laag) borden.push({ ...b, code: code + "1", naam: `${n}, ${t("onderlaag")}`, dikte: r(c - laag.laag), teken: code }, { ...b, code: code + "2", naam: `${n}, ${t("boven")}`, dikte: laag.laag, relief: laag }); else borden.push(b);
        if (hoog) borden.push({ ...b, code: code + "V", naam: `${n}, ${t("vorm")}`, dikte: hoog.laag, relief: hoog }); }
      // de grote bekleding: aan de rug een omslag, of een rechte kant op het linnen; aan de voorkant hoeken op 45° of vrij voor de hoekjes
      const x0 = ls ? ls : -o, u = 2 * o - hm;
      const boven = hk ? [[W - hk - o, -o], [W + o, hk + o]] : [[W + o - u, -o], [W + o, -o + u]], links = ls ? [[x0, -o]] : [[-o, -o + u], [-o + u, -o]], om = (l) => l.map(([s, y]) => [s, H - y]).reverse();
      const fx1 = hk ? W - hk : W + hm, v = [[[ls ? x0 : -hm, 0], [fx1, 0]], [[ls ? x0 : -hm, H], [fx1, H]], [[W, hk || -hm], [W, H - (hk || -hm)]]]; if (!ls) v.push([[0, -hm], [0, H + hm]]);
      bij("P", q, `${t(q)}, ${t("bek")}`, uitslag([...links, ...boven, ...om(boven), ...om(links)], v, sp));
      if (ls) bij("L", "strook", `${t(q)}, ${t("onder")}`, uitslag([[-o, -o + u], [-o + u, -o], [ls + OVERLAP, -o], [ls + OVERLAP, H + o], [-o + u, H + o], [-o, H + o - u]], [[[-hm, 0], [ls + OVERLAP, 0]], [[-hm, H], [ls + OVERLAP, H]], [[0, -hm], [0, H + hm]]], sp));
      // hoekjes: driehoek met omslag, en 5 mm overlap onder het papier
      if (hk) { const D = hk + Math.ceil(OVERLAP * Math.SQRT2 - 0.2); for (const e of ["kop", "staart"]) {
        const p = [[W - D - o, -o], [W + o - u, -o], [W + o, -o + u], [W + o, D + o]], f = [[[W - D, 0], [W + hm, 0]], [[W, -hm], [W, D]]], z = ([s, y]) => [s, H - y];
        bij("H", "hoek", `${t(q)}, ${t("hoek")} ${t(e)}`, e === "kop" ? uitslag(p, f, sp) : uitslag(p.map(z).reverse(), f.map((l) => l.map(z)), sp)); } }
      if (S.ex.schut) { const a = INSPRONG; bij("S", "schut", `${t(q)}, ${t("schut")}`, uitslag([[a, a], [W - a, a], [W - a, H - a], [a, H - a]], [], sp)); }
    }
    if (S.kado) { const G = KADOGIRE.uitslag({ ...KADOGIRE.STD, t: S.T, L: Math.min(S.kL, m.H / 2), D: Math.min(S.kD, S.W) }), xs = G.P.map((q) => q[0]), ys = G.P.map((q) => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), P = (x, y) => ({ x: r(x - x0), y: r(y - y0) });
      let c = G.P.map((q) => P(...q)); const opp = c.reduce((s, q, i) => { const n = c[(i + 1) % c.length]; return s + q.x * n.y - n.x * q.y; }, 0); if (opp < 0) c.reverse();
      for (const e of ["kop", "staart"]) bij("K", "kado", `${t("kado")} ${t(e)}`, { contour: c, vouw: G.vouw.map((v) => ({ van: P(v[0], v[1]), naar: P(v[2], v[3]) })), b: r(Math.max(...xs) - x0), h: r(Math.max(...ys) - y0) }); }
    return { borden, delen, H: r(H) };
  }
  /* per materiaal een groep, met de stukken uit de Papierlade (PL10); linnen zonder voorraad = rol (PL6) */
  function groepen(st, S, relief = []) {
    const uit = new Map();
    for (const d of st.delen) {
      if (!uit.has(d.mat)) {
        const q = LADE.vind(d.mat) || {}, linnen = q.soort === "linnen", vast = S.ex.richting === "motief" ? { looprichting: "hoogte" } : q.looprichting ? { looprichting: q.looprichting } : {};
        const v = q.voorraad?.length ? q.voorraad.map((s) => ({ breedte: s.breedte, hoogte: s.hoogte, aantal: s.aantal, ...vast })) : linnen ? [{ breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true, ...vast }] : q.vel ? [{ breedte: q.vel.breedte, hoogte: q.vel.hoogte, aantal: Infinity, ...vast }] : [];
        uit.set(d.mat, { sleutel: `papier:${d.mat}`, soort: linnen ? "linnen" : "papier", naam: q.naam || d.mat, kleur: q.kleur || "#cccccc", delen: [], stukken: v, uitVoorraad: !!q.voorraad?.length, ...(v.length ? {} : { geenBestand: "geen-maat" }) });
      }
      uit.get(d.mat).delen.push({ id: d.code, code: d.code, contour: d.contour, vouwlijnen: d.vouw, naDrogenSnijden: [], sneden: [], methode: null, looprichting: d.lr });
    }
    const l = [...uit.values()];
    const per = new Map(), rechthoek = (b) => [{ x: 0, y: 0 }, { x: b.b, y: 0 }, { x: b.b, y: b.h }, { x: 0, y: b.h }], erbij = (dikte, b, sneden) => { if (!per.has(dikte)) per.set(dikte, []); per.get(dikte).push({ id: "karton:" + b.code, code: b.code, contour: rechthoek(b), vouwlijnen: [], naDrogenSnijden: [], sneden, methode: null, looprichting: S.ex.langs ? "y" : null }); };
    for (const b of st.borden) { if (b.relief ? S.ex.karton || S.ex.relief === "cricut" : S.ex.karton) erbij(b.dikte, b, b.relief ? RELIEFKERN.sneden(b.relief.c, b.relief.plaat) : []); }
    if (S.ex.relief === "cricut") for (const q of relief.filter((x) => x.waar === "doos")) erbij(q.laag, { code: q.code + (q.hoog ? "-V" : "-2"), b: q.plaat.l, h: q.plaat.b }, RELIEFKERN.sneden(q.c, q.plaat));
    for (const [dikte, delen] of per) l.push({ sleutel: `grijsbord:${dikte}`, soort: "grijsbord", naam: "", dikte, uitVoorraad: false, stukken: [...(S.ex.formaat === "A4" ? [[210, 297]] : [[148, 210], [210, 297]]), ...(delen.some((d) => { const [p, q] = [d.contour[2].x, d.contour[2].y].sort((u, v) => u - v); return p > 190 || q > 277; }) ? [[297, 420]] : [])]  /* een plaat die niet op A4 past: A3 */.map(([breedte, hoogte]) => ({ breedte, hoogte, aantal: Infinity, looprichting: "hoogte" })), delen });
    return l;
  }
  return { maak, groepen };
})();
