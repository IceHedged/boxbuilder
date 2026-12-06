// Mockup 0.8.5 – rekenmodel van de modulaire doos (plan, hoofdstuk 5). Geen DOM, geen three.js.
// Een ontwerp is een boom: basisdoos > rijen > vakken > niveaus > module. Een losse bak heeft dezelfde boom (bak.rijen).
// Een cel = één vak op één niveau. De ref van een cel is een pad: "0.0.1/0.1.0" = in de bak van cel 0.0.1: rij 0, vak 1, niveau 0.
// Assen zoals de kern: x = lengte, y = omhoog, z = breedte (z+ = voor). Oorsprong: midden onder de bak. Maten in mm.
const CEL = (() => {
  const P = 0.2; // H7: papier + lijm per laag
  const PAS = { bak: 1.0, lade: 1.0, klep: 1.0, rand: 1.0, inzet: 0.5, richel: 12 }; // pasregels (plan 5.4, besluit B4)
  const MAGNEET = { l: 10, b: 10, d: 1.5 }; // besluit B5: blok 10 × 10 × 1,5
  const GRENS = { diep: 3, vak: 20, bakH: 15, vakken: 4, rijen: 3, niveaus: 3, niveauH: 18, magneetRand: 5, magneetGat: 3 }; // redelijke kaders
  const UK = 3;
  const kopie = (o) => JSON.parse(JSON.stringify(o));
  const som = (a) => a.reduce((s, x) => s + x, 0);
  const rond = (x) => Math.round(x * 10) / 10;
  const half = (x) => Math.round(x * 2) / 2;
  const klem = (x, a, b) => Math.max(a, Math.min(b, x));
  const leeg = () => ({ niveaus: [{}] });
  const nieuweBak = (n = 1) => ({ soort: "bak", lus: true, rijen: [{ vakken: Array.from({ length: n }, leeg) }] });
  const isKast = (o) => o.basis === "scharnier" || o.basis === "magneet";
  const heeftDeksel = (o) => o.basis === "bak" && !!o.deksel;
  /** Hoogte van de rand van het deksel: 0,35 × H, tussen 15 en 40. */
  const dekselRand = (o) => klem(Math.round(0.35 * o.H), 15, 40);

  /** Oude vorm van een bak (vakken: n) naar de nieuwe vorm (rijen). Oude basis "deksel" naar bak + deksel. */
  function norm(ruimte) {
    if (ruimte.basis === "deksel") { ruimte.basis = "bak"; ruimte.deksel = true; }
    for (const rij of ruimte.rijen) for (const vak of rij.vakken) for (const niv of vak.niveaus) {
      const m = niv.module;
      if (m?.soort !== "bak") continue;
      if (!m.rijen) m.rijen = nieuweBak(m.vakken ?? 1).rijen;
      delete m.vakken;
      norm(m);
    }
    return ruimte;
  }

  /** Verdeel een maat over delen naar aandeel, met schotten van ts ertussen. Geeft [van, tot] per deel. */
  function verdeel(van, tot, aandelen, ts) {
    const netto = tot - van - (aandelen.length - 1) * ts;
    const totaal = som(aandelen);
    let p = van;
    return aandelen.map((a) => { const m = (netto * a) / totaal; const r = [p, p + m]; p += m + ts; return r; });
  }

  /** De drager van niveau k in een vak (plan 5.1): bodem, dekplaat van een lade, steun of richel. */
  function dragerVan(vak, k) {
    if (k === 0) return "bodem";
    if (vak.niveaus[k - 1].module?.soort === "lade") return "tussenbodem";
    return vak.niveaus[k].drager ?? "steun";
  }

  /** Aan welke zijden heeft niveau k steunen: de x-einden, de z-einden, of beide (rondom, schuifbak). */
  function zijden(vak, k, kortX) {
    const d = dragerVan(vak, k);
    if (d !== "steun" && d !== "steunL" && d !== "richel") return { x: false, z: false };
    const rondom = d === "richel" || !!vak.niveaus[k].module?.schuif;
    const opX = d === "steunL" ? !kortX : kortX; // steunL: aan de 2 lange zijden
    return { x: rondom || opX, z: rondom || !opX };
  }

  // ---- buitenwanden: een lade of een deurtje gaat door de wand die de cel raakt
  const KANT = { voor: { as: 2, s: 1, wand: "B2" }, achter: { as: 2, s: -1, wand: "B1" }, rechts: { as: 0, s: 1, wand: "C2" }, links: { as: 0, s: -1, wand: "C1" } };
  const WANDNAAM = { voor: "voorwand", achter: "achterwand", links: "linker wand", rechts: "rechter wand" };
  /** De buitenwanden die vak (r, v) van de doos raakt, in de volgorde voor, achter, rechts, links. */
  function wandenVan(o, r, v) {
    const w = [];
    if (r === o.rijen.length - 1) w.push("voor");
    if (r === 0) w.push("achter");
    if (v === o.rijen[r].vakken.length - 1) w.push("rechts");
    if (v === 0) w.push("links");
    return w;
  }
  /** De wanden die vrij zijn: de rug van een kast ligt tegen de achterwand. */
  const vrijeWanden = (o, r, v) => wandenVan(o, r, v).filter((k) => !(k === "achter" && isKast(o)));
  /** De wand van een lade of een deurtje: de gekozen wand, of de eerste vrije wand. */
  const kantVan = (c, x) => (c.vrij.includes(x.kant) ? x.kant : c.vrij[0] ?? null);
  /** De cel gezien door een wand: w = langs de wand, d = naar buiten (d0 = achterin, dw = binnenvlak, du = buitenvlak). */
  function raam(c, k, t) {
    const lo = k.as === 2 ? [c.z0, c.z1, c.vz0, c.vz1] : [c.x0, c.x1, c.vx0, c.vx1];
    const w = k.as === 2 ? [c.x0, c.x1] : [c.z0, c.z1];
    const dw = k.s > 0 ? lo[3] : -lo[2];
    return { w0: w[0], w1: w[1], d0: k.s > 0 ? lo[0] : -lo[1], dw, du: dw + t };
  }
  /** Een blok in de maten van een raam: [min, max] in x, y, z. */
  function kist(k, w0, w1, y0, y1, d0, d1) {
    const a = k.s > 0 ? [d0, d1] : [-d1, -d0];
    return k.as === 2 ? [[w0, y0, a[0]], [w1, y1, a[1]]] : [[a[0], y0, w0], [a[1], y1, w1]];
  }

  /** De onderkant van wat boven de module ligt: de richels van een klep of van een dichte bovenkant, anders de rand. */
  const plafond = (c, t) => ((c.niv.klep || c.niv.dicht) && c.top ? c.y1 - 0.5 - t - PAS.richel - 1 : c.y1);
  /** MR4: buitenmaat van een losse bak = netto cel − 2 × pasregel; MR5: rand 1 onder de wand. */
  function bakMaat(c, t) {
    const s = PAS.bak, x0 = c.x0 + s;
    let x1 = c.x1 - s;
    if (c.niv.module.schuif) x1 = x0 + (x1 - x0) * 0.5;
    return { x0, x1, z0: c.z0 + s, z1: c.z1 - s, y0: c.y0, y1: plafond(c, t) - PAS.rand };
  }

  /** De cellen van één ruimte (de doos of een bak) en van de bakken erin. d = netto ruimte. */
  function ruimteIn(o, ruimte, d, ctx, uit) {
    const { ts } = uit, t = o.t;
    const rz = verdeel(d.z0, d.z1, ruimte.rijen.map((r) => r.aandeel ?? 1), ts);
    const R = { pre: ctx.pre, diep: ctx.diep, ouder: ctx.ouder, d, rz, ruimte, vakken: [] };
    uit.ruimten.push(R);
    ruimte.rijen.forEach((rij, r) => {
      const vx = verdeel(d.x0, d.x1, rij.vakken.map((v) => v.aandeel ?? 1), ts);
      rij.vakken.forEach((vak, v) => {
        const [x0, x1] = vx[v];
        const [z0, z1] = rz[r];
        const kortX = x1 - x0 > z1 - z0; // de korte zijden liggen aan de x-einden als het vak langer is dan breed
        const V = { r, v, x0, x1, z0, z1, kortX, pre: ctx.pre, diep: ctx.diep };
        uit.vakken.push(V); R.vakken.push(V);
        const wanden = ctx.diep === 0 ? wandenVan(o, r, v) : [];
        const vrij = ctx.diep === 0 ? vrijeWanden(o, r, v) : [];
        let y = d.y0;
        vak.niveaus.forEach((niv, n) => {
          const laatste = n === vak.niveaus.length - 1;
          const y1 = laatste ? d.y1 : Math.max(y + 1, Math.min(d.y1 - 15, y + (niv.h ?? 40)));
          // steunen van hogere niveaus maken deze cel smaller (MR2). Een steun staat op de bodem of op de dekplaat
          // van de hoogste lade eronder; hij loopt dus niet door een lade.
          let ix = 0, iz = 0;
          for (let k = n + 1; k < vak.niveaus.length; k++) {
            if (vak.niveaus.slice(n, k).some((q) => q.module?.soort === "lade")) continue;
            const z = zijden(vak, k, kortX);
            if (z.x) ix += ts;
            if (z.z) iz += ts;
          }
          const ref = `${ctx.pre}${r}.${v}.${n}`;
          const c = {
            ref, r, v, n, vak, niv, kortX,
            x0: x0 + ix, x1: x1 - ix, z0: z0 + iz, z1: z1 - iz, y0: y, y1,
            vx0: x0, vx1: x1, vz0: z0, vz1: z1, ry0: d.y0, ry1: d.y1,
            top: laatste, drager: dragerVan(vak, n), wanden, vrij, voor: wanden.includes("voor"),
            diep: ctx.diep, ouder: ctx.ouder, ruimte, bwPad: ctx.bwPad,
            naam: `${ctx.naam}${ruimte.rijen.length > 1 ? `rij ${r + 1} · ` : ""}vak ${v + 1} · niveau ${n + 1}`,
          };
          uit.cellen.push(c);
          if (niv.module?.soort === "bak") {
            const b = (c.bak = bakMaat(c, t));
            // een bak zonder binnenruimte heeft geen cellen (de app meldt de bak)
            if (b.x1 - b.x0 > 2 * t + 2 && b.z1 - b.z0 > 2 * t + 2 && b.y1 - b.y0 > t + 2) {
              ruimteIn(o, niv.module, { x0: b.x0 + t, x1: b.x1 - t, z0: b.z0 + t, z1: b.z1 - t, y0: b.y0 + t, y1: b.y1 },
                { pre: `${ref}/`, diep: ctx.diep + 1, ouder: ref, naam: `${c.naam} › bak › `, bwPad: [...ctx.bwPad, `bak${ref}`] }, uit);
            }
          }
          y = y1;
        });
      });
    });
  }

  /** Alle cellen (vak × niveau) met hun netto ruimte, ook de cellen in een bak. Elke cel: absolute maten, diep, ouder. */
  function indeling(o) {
    norm(o);
    const { L, W, H, t } = o;
    const uit = { cellen: [], vakken: [], ruimten: [], ts: t + 2 * P };
    ruimteIn(o, o, { x0: -L / 2, x1: L / 2, z0: -W / 2, z1: W / 2, y0: t, y1: t + H }, { pre: "", diep: 0, ouder: null, naam: "", bwPad: [] }, uit);
    uit.rz = uit.ruimten[0].rz;
    return uit;
  }

  /** Plaatsen van n sluitingen langs een rand (zoals S3 van de kern). */
  function plaatsen(rand, n) {
    const aantal = n ?? (rand < 90 ? 1 : rand <= 250 ? 2 : 3);
    if (aantal === 1) return [rand / 2];
    const eind = Math.max(0.22 * rand, 30);
    return Array.from({ length: aantal }, (_, i) => eind + ((rand - 2 * eind) * i) / (aantal - 1));
  }

  // ---- magneten in de voorwand: x = van links (buitenmaat), y = van de onderkant van de voorwand
  function magneetMaat(o) {
    const m = o.magneet ?? {};
    const l = m.l ?? MAGNEET.l, b = m.b ?? MAGNEET.b, d = m.d ?? MAGNEET.d;
    return { l, b, d, rand: o.L + 2 * o.t, top: o.t + o.H, kant: Math.max(l, b) / 2 + GRENS.magneetRand };
  }
  /** Afstand van een magneet (midden x, y) tot een opening; kleiner dan 0 = in de opening. */
  function totGat(mm, p, g) {
    const dx = Math.max(g.u0 - (p.x + mm.l / 2), p.x - mm.l / 2 - g.u1), dy = Math.max(g.v0 - (p.y + mm.b / 2), p.y - mm.b / 2 - g.v1);
    return dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
  }
  /**
   * De plaatsen van de magneetparen. Met o.magneet.pos: die maten. Zonder: automatisch, en dan boven de hoogste
   * opening als de gewone hoogte een opening raakt. gaten: openingen in de voorwand, u = wereld-x, v = wereld-y.
   */
  function magneetPlekken(o, gaten = []) {
    const m = o.magneet ?? {}, mm = magneetMaat(o);
    const op = gaten.map((g) => ({ u0: g.u0 + mm.rand / 2, u1: g.u1 + mm.rand / 2, v0: g.v0, v1: g.v1 }));
    const xs = plaatsen(mm.rand, m.n);
    let lijst, auto = true, boven = false;
    if (Array.isArray(m.pos) && m.pos.length === xs.length) { lijst = m.pos.map((p) => ({ x: p.x, y: p.y })); auto = false; }
    else {
      let y = 0.5 + Math.max(mm.l, mm.b) + 5; // MG6: midden ≥ grootste maat + 5 van de vrije rand
      if (xs.some((x) => op.some((g) => totGat(mm, { x, y }, g) < GRENS.magneetGat))) {
        boven = true;
        y = Math.min(mm.top - mm.kant, Math.max(...op.map((g) => g.v1)) + GRENS.magneetRand + mm.b / 2);
      }
      lijst = xs.map((x) => ({ x: half(x), y: half(y) }));
    }
    const meld = [];
    lijst.forEach((p, i) => {
      const r = Math.min(p.x, mm.rand - p.x, p.y, mm.top - p.y);
      if (r < mm.kant - 0.01) meld.push({ code: "magneet", tekst: `Magneet ${i + 1} ligt ${rond(r)} van de rand van de voorwand (minimum ${rond(mm.kant)}).`, remedie: "Sleep de magneet naar binnen, of klik op 'automatisch'." });
      const g = Math.min(...op.map((q) => totGat(mm, p, q)), Infinity);
      if (g < 0) meld.push({ code: "magneet", tekst: `Magneet ${i + 1} ligt in een opening van de voorwand.`, remedie: "Sleep de magneet weg van de opening, of klik op 'automatisch'." });
      else if (g < GRENS.magneetGat - 0.01) meld.push({ code: "magneet", tekst: `Magneet ${i + 1} ligt ${rond(g)} van een opening (minimum ${GRENS.magneetGat}).`, remedie: "Sleep de magneet weg van de opening, of klik op 'automatisch'." });
    });
    return { lijst, auto, boven, meld, mm };
  }
  /** Zet magneet i op (x, y). De maten krijgen stappen van 0,5. Symmetrisch: paar n−1−i spiegelt in x. */
  function magneetZet(o, i, x, y) {
    const b = bouw(o), mm = magneetMaat(o);
    const pos = b.magneten.map((p) => ({ x: p.x, y: p.y }));
    if (!pos[i]) return false;
    pos[i] = { x: half(klem(x ?? pos[i].x, mm.l / 2, mm.rand - mm.l / 2)), y: half(klem(y ?? pos[i].y, mm.b / 2, mm.top - mm.b / 2)) };
    const j = pos.length - 1 - i;
    if (o.magneet.sym !== false && j !== i) pos[j] = { x: mm.rand - pos[i].x, y: pos[i].y };
    o.magneet = { ...(o.magneet ?? {}), n: pos.length, pos };
    return true;
  }

  function bouw(o) {
    const { L, W, H, t } = o;
    const B = [];
    const bw = {};
    const meld = [];
    const blok = (id, g, min, max, x = {}) => { const b = { id, g, min, max, ...x }; B.push(b); return b; };
    const { cellen, vakken, ruimten } = indeling(o);
    const X = L / 2, Z = W / 2, top = t + H;
    const zv = Z + t; // buitenvlak van de voorwand
    const mag = o.basis === "magneet", laat = heeftDeksel(o);
    // wanneer een module opent: na de voorklep (magneetdoos, voorwand) of na het deksel
    const fase = (kant, gewoon) => (mag && kant === "voor" ? [0.35, 1] : laat ? [0.45, 1] : gewoon);

    // ---- basisdoos: bodem A, lange wanden B (achter, voor), korte wanden C. Elke wand kan openingen krijgen.
    blok("A", "bak", [-X, 0, -Z], [X, t, Z]);
    const wand = {
      achter: blok("B1", "bak", [-X - t, 0, -Z - t], [X + t, top, -Z], { as: 2, gaten: [] }),
      links: blok("C1", "bak", [-X - t, 0, -Z], [-X, top, Z], { as: 0, gaten: [] }),
      rechts: blok("C2", "bak", [X, 0, -Z], [X + t, top, Z], { as: 0, gaten: [] }),
      voor: blok("B2", "bak", [-X - t, 0, Z], [X + t, top, zv], { as: 2, gaten: [] }),
    };

    // ---- schotten tussen rijen (SL) en tussen vakken (SK), in de doos en in elke bak; 1 lager dan de wand (H11.2)
    for (const R of ruimten) {
      const pre = R.diep ? `bak${R.ouder}.` : "";
      const x = R.diep ? { cel: R.ouder, bw: `bak${R.ouder}`, mod: true } : {};
      const hs = R.d.y1 - P - 1;
      for (let r = 0; r < R.ruimte.rijen.length - 1; r++) blok(`${pre}SL${r + 1}`, "schot", [R.d.x0, R.d.y0, R.rz[r][1] + P], [R.d.x1, hs, R.rz[r][1] + P + t], x);
      R.vakken.forEach((k) => { if (k.v > 0) blok(`${pre}SK${k.r + 1}.${k.v}`, "schot", [k.x0 - P - t, R.d.y0, k.z0], [k.x0 - P, hs, k.z1], x); });
    }

    // ---- kast (scharnierdoos, magneetdoos) of een los deksel op een open bak
    let buiten = { L: L + 2 * t, W: W + 2 * t, H: top };
    const zk = zv + (mag ? 0.6 : UK);
    if (isKast(o)) {
      const zr = -Z - 2 * t; // buitenvlak van de rug
      blok("K1", "kast", [-X - t - UK, -t, zr], [X + t + UK, 0, mag ? zv : zk]);
      blok("K2", "kast", [-X - t - UK, 0, zr], [X + t + UK, top, zr + t]);
      bw.K3 = { soort: "draai", punt: [0, top, zr], as: [1, 0, 0], hoek: (-105 * Math.PI) / 180, bron: "open", fase: mag ? [0.35, 1] : [0, 1] };
      blok("K3", "kast", [-X - t - UK, top, zr], [X + t + UK, top + t, mag ? zk + t : zk], { bw: "K3" });
      buiten = { L: L + 2 * t + 2 * UK, W: zk - zr + (mag ? t : 0), H: top + 2 * t };
      if (mag) {
        // voorklep K4 (bouwsteen kast): valt over de voorwand; spleet g = t + 1 zit in het linnen
        bw.K4 = { soort: "draai", punt: [0, top + t, zk], as: [1, 0, 0], hoek: (-95 * Math.PI) / 180, bron: "open", fase: [0, 0.35], ouder: "K3" };
        blok("K4", "kast", [-X - t - UK, 0.5, zk], [X + t + UK, top - 0.5, zk + t], { bw: "K4" });
      }
    } else if (laat) {
      // deksel zonder kraag: plaat F en vier randen (G lang, H kort)
      const s = 0.75, hd = dekselRand(o);
      const a = [-X - t - s - t, top + 0.5 - hd, -Z - t - s - t], b = [X + t + s + t, top + 0.5 + t, zv + s + t];
      bw.deksel = { soort: "schuif", as: [0, 1, 0], afstand: H * 1.1 + 40, bron: "open", fase: [0, 0.6] };
      blok("F", "deksel", [a[0], top + 0.5, a[2]], [b[0], b[1], b[2]], { bw: "deksel" });
      blok("G1", "deksel", [a[0], a[1], a[2]], [b[0], top + 0.5, a[2] + t], { bw: "deksel" });
      blok("G2", "deksel", [a[0], a[1], b[2] - t], [b[0], top + 0.5, b[2]], { bw: "deksel" });
      blok("H1", "deksel", [a[0], a[1], a[2] + t], [a[0] + t, top + 0.5, b[2] - t], { bw: "deksel" });
      blok("H2", "deksel", [b[0] - t, a[1], a[2] + t], [b[0], top + 0.5, b[2] - t], { bw: "deksel" });
      buiten = { L: b[0] - a[0], W: b[2] - a[2], H: top + 0.5 + t };
    }

    // ---- per cel: drager, module, klep, dichte bovenkant, deurtje
    for (const c of cellen) {
      const { ref, niv } = c;
      const ou = c.bwPad[c.bwPad.length - 1]; // de bak waarin deze cel ligt: alles in de cel beweegt mee
      const cel = ou ? { cel: ref, bw: ou } : { cel: ref };
      const los = (id) => ({ cel: ref, bw: id, mod: true });
      // steunen: beklede stroken van grijsbord onder dit niveau (MR2). Zij dragen een bak; zij houden geen voorwerp.
      const zd = zijden(c.vak, c.n, c.kortX);
      if (zd.x || zd.z) {
        // voet: de bodem van de ruimte, of de dekplaat van de hoogste lade onder dit niveau
        let voet = c.ry0;
        for (const q of cellen) if (q.vak === c.vak && q.n < c.n && q.niv.module?.soort === "lade") voet = q.y1;
        if (zd.x) {
          blok(`ST${ref}a`, "steun", [c.x0 + P, voet, c.z0], [c.x0 + P + t, c.y0, c.z1], cel);
          blok(`ST${ref}b`, "steun", [c.x1 - P - t, voet, c.z0], [c.x1 - P, c.y0, c.z1], cel);
        }
        if (zd.z) {
          const a = zd.x ? t + 2 * P : 0;
          blok(`ST${ref}c`, "steun", [c.x0 + a, voet, c.z0 + P], [c.x1 - a, c.y0, c.z0 + P + t], cel);
          blok(`ST${ref}d`, "steun", [c.x0 + a, voet, c.z1 - P - t], [c.x1 - a, c.y0, c.z1 - P], cel);
        }
      }
      const m = niv.module;
      // een cel met een klep of een dichte bovenkant: de module blijft onder de richels
      const ym = plafond(c, t);
      if (m?.soort === "bak" && (c.bak.y1 - c.bak.y0 < t + 1 || Math.min(c.bak.x1 - c.bak.x0, c.bak.z1 - c.bak.z0) < 2 * t + 1)) {
        // geen ruimte voor een bak (de maten van de doos zijn veranderd): de app tekent hem niet en meldt het
        meld.push({ code: "bak", cel: ref, tekst: `De bak in ${c.naam} past niet meer in de cel.`, remedie: "Maak de cel groter, of haal de bak weg met de gum." });
      } else if (m?.soort === "bak") {
        const { x0, x1, z0, z1, y0, y1 } = c.bak;
        const id = `bak${ref}`;
        // uit elkaar: een bak in een bak stijgt mee met zijn ouder en zelf een kleiner stuk
        bw[id] = { soort: "schuif", as: [0, 1, 0], afstand: c.diep ? (0.7 * (c.ry1 - c.ry0) + 14) * (c.n + 1) : (H + 30) * (c.n + 1), bron: "uit", fase: [0, 1], ouder: ou };
        const x = los(id);
        blok(`${id}.A`, "losbak", [x0 + t, y0, z0 + t], [x1 - t, y0 + t, z1 - t], x);
        blok(`${id}.B1`, "losbak", [x0, y0, z0], [x1, y1, z0 + t], x);
        blok(`${id}.B2`, "losbak", [x0, y0, z1 - t], [x1, y1, z1], x);
        blok(`${id}.C1`, "losbak", [x0, y0, z0 + t], [x0 + t, y1, z1 - t], x);
        blok(`${id}.C2`, "losbak", [x1 - t, y0, z0 + t], [x1, y1, z1 - t], x);
        if (m.lus !== false) {
          const zm = (z0 + z1) / 2;
          blok(`${id}.L1`, "lint", [x0 + t, y1 - 8, zm - 5], [x0 + t + 0.6, y1 + 9, zm + 5], x);
          blok(`${id}.L2`, "lint", [x1 - t - 0.6, y1 - 8, zm - 5], [x1 - t, y1 + 9, zm + 5], x);
        }
        if (y1 - y0 - t < GRENS.bakH) meld.push({ code: "bak", cel: ref, tekst: `De bak in ${c.naam} is binnen ${rond(y1 - y0 - t)} hoog (minimum ${GRENS.bakH}).`, remedie: "Maak het niveau hoger." });
      } else if (m?.soort === "lade" && c.diep === 0) {
        // MR7: de app maakt de opening in de buitenwand en de dekplaat erboven
        const kant = kantVan(c, m);
        if (!kant) meld.push(c.wanden.length
          ? { code: "lade", cel: ref, tekst: `De rug van de kast ligt tegen de achterwand. De lade in ${c.naam} kan er niet uit.`, remedie: "Haal de lade weg met de gum, of kies de basisdoos Bak." }
          : { code: "lade", cel: ref, tekst: `De lade in ${c.naam} raakt geen buitenwand.`, remedie: "Haal de lade weg met de gum, of haal de rij of het vak ernaast weg." });
        else {
          const k = KANT[kant], F = raam(c, k, t), s = PAS.lade, id = `lade${ref}`;
          const dicht = niv.dicht && c.top; // de dichte bovenkant is dan de dekplaat
          const yt = dicht ? ym : c.y1 - t;
          const w0 = F.w0 + s, w1 = F.w1 - s, y0 = c.y0 + 0.5, y1 = Math.max(yt - s, c.y0 + t + 2), d0 = F.d0 + 1, du = F.du;
          wand[kant].gaten.push({ t: "r", u0: F.w0, u1: F.w1, v0: c.y0, v1: yt });
          if (!dicht) blok(`T${ref}`, "plaat", [c.x0, c.y1 - t, c.z0], [c.x1, c.y1, c.z1], cel);
          bw[id] = { soort: "schuif", as: k.as === 2 ? [0, 0, k.s] : [k.s, 0, 0], afstand: (du - d0) * 0.62, bron: "open", fase: fase(kant, [0, 1]) };
          const x = { ...los(id), door: k.wand };
          const K = (naam, g, a, extra = {}) => { const [min, max] = kist(k, ...a); return blok(`${id}.${naam}`, g, min, max, { ...x, ...extra }); };
          K("LB", "lade", [w0 + t, w1 - t, y0, y0 + t, d0 + t, du - t]);
          K("LV1", "lade", [w0, w1, y0, y1, d0, d0 + t]);
          // halve maan: een hap uit de bovenrand van het front (omtrek van de plaat, geen gat)
          K("LV2", "lade", [w0, w1, y0, y1, du - t, du], m.greep === "maan" ? { as: k.as, gaten: [], maan: { u: (w0 + w1) / 2, r: 9 } } : {});
          K("LZ1", "lade", [w0, w0 + t, y0, y1, d0 + t, du - t]);
          K("LZ2", "lade", [w1 - t, w1, y0, y1, d0 + t, du - t]);
          const wm = (w0 + w1) / 2, yh = (y0 + y1) / 2;
          if ((m.greep ?? "lus") === "lus") K("G", "lint", [wm - 4, wm + 4, yh - 6, yh + 6, du, du + 1.2]);
          if (m.greep === "knop") K("G", "knop", [wm - 5, wm + 5, yh - 5, yh + 5, du, du + 7]);
          if (y1 - y0 < 12) meld.push({ code: "lade", cel: ref, tekst: `De lade in ${c.naam} is ${rond(y1 - y0)} hoog (minimum 12).`, remedie: "Maak het niveau hoger." });
        }
      } else if (m?.soort === "inzet") {
        // Gevouwen inzet (plan hoofdstuk 8): één stuk vouwkarton. Geen grijsbord, geen steunen.
        const s = PAS.inzet, d = 0.5, id = `inzet${ref}`;
        const x0 = c.x0 + s, x1 = c.x1 - s, z0 = c.z0 + s, z1 = c.z1 - s;
        const vw = m.voorwerp ?? { l: 60, b: 30, h: 50 };
        const celH = ym - c.y0;
        const hp = Math.max(10, Math.min(celH - 3, vw.h - (m.boven ?? 12)));
        m._hp = hp;
        const yp = c.y0 + hp, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
        const sp = m.speling ?? 1;
        const ul = vw.l / 2 + sp, ub = vw.b / 2 + sp;
        const gat = m.vorm === "cirkel" ? { t: "o", u: xm, v: zm, ru: ul, rv: ul } : m.vorm === "ovaal" ? { t: "o", u: xm, v: zm, ru: ul, rv: ub }
          : { t: "r", u0: xm - ul, u1: xm + ul, v0: zm - ub, v1: zm + ub, r: m.vorm === "rechthoek" ? 1.5 : Math.min(ub, 10) };
        m._gat = { ...gat, plateau: [x1 - x0, z1 - z0], hp };
        bw[id] = { soort: "schuif", as: [0, 1, 0], afstand: c.diep ? (0.7 * (c.ry1 - c.ry0) + 14) * (c.n + 1) : (H + 30) * (c.n + 1), bron: "uit", fase: [0, 1], ouder: ou };
        const x = los(id);
        blok(`${id}.P`, "vouw", [x0, yp - d, z0], [x1, yp, z1], { ...x, as: 1, gaten: [gat] });
        blok(`${id}.Z1`, "vouw", [x0, c.y0, z0], [x1, yp - d, z0 + d], x);
        blok(`${id}.Z2`, "vouw", [x0, c.y0, z1 - d], [x1, yp - d, z1], x);
        blok(`${id}.Z3`, "vouw", [x0, c.y0, z0 + d], [x0 + d, yp - d, z1 - d], x);
        blok(`${id}.Z4`, "vouw", [x1 - d, c.y0, z0 + d], [x1, yp - d, z1 - d], x);
        if (m.toon !== false) {
          const rondV = m.vorm === "cirkel" || m.vorm === "ovaal";
          blok(`${id}.V`, "voorwerp", [xm - vw.l / 2, c.y0, zm - (m.vorm === "cirkel" ? vw.l : vw.b) / 2], [xm + vw.l / 2, c.y0 + vw.h, zm + (m.vorm === "cirkel" ? vw.l : vw.b) / 2], { ...cel, rondV });
        }
        if (vw.h > celH - 1) meld.push({ code: "inzet", cel: ref, tekst: `Het voorwerp is ${rond(vw.h)} hoog; de cel is ${rond(celH)} hoog. Het voorwerp raakt het deksel.`, remedie: "Maak de doos hoger of leg het voorwerp plat." });
        if (Math.min(x1 - x0 - 2 * ul, z1 - z0 - 2 * (m.vorm === "cirkel" ? ul : ub)) / 2 < 6) meld.push({ code: "inzet", cel: ref, tekst: "De uitsnede ligt minder dan 6 van de vouwlijn.", remedie: "Maak de cel groter of het voorwerp kleiner." });
      }
      const deurKant = niv.deur && c.diep === 0 && m?.soort !== "lade" ? kantVan(c, niv.deur) : null;
      if (niv.klep && c.top && Math.min(c.x1 - c.x0, c.z1 - c.z0) < 2 * PAS.klep + 1) {
        meld.push({ code: "klep", cel: ref, tekst: `De klep in ${c.naam} past niet meer in de cel.`, remedie: "Maak de cel groter, of haal de klep weg met de gum." });
      } else if (niv.klep && c.top) {
        // scharnierklep op een cel: rust op richels van 12, lipje van linnen (standaard) of knop
        const s = PAS.klep, k = niv.klep, id = `klep${ref}`;
        const x0 = c.x0 + s, x1 = c.x1 - s, z0 = c.z0 + s, z1 = c.z1 - s, y1 = c.y1 - 0.5, y0 = y1 - t;
        const g = (110 * Math.PI) / 180;
        const kant = k.kant ?? "achter";
        const as = { achter: [[0, y1, z0], [1, 0, 0], -g], voor: [[0, y1, z1], [1, 0, 0], g], links: [[x0, y1, 0], [0, 0, 1], g], rechts: [[x1, y1, 0], [0, 0, 1], -g] }[kant];
        bw[id] = { soort: "draai", punt: as[0], as: as[1], hoek: as[2], bron: "open", fase: laat ? [0.45, 1] : [0, 0.8], ouder: ou };
        const x = los(id);
        blok(`${id}.K`, "klep", [x0, y0, z0], [x1, y1, z1], x);
        const langsX = kant === "achter" || kant === "voor";
        if (langsX) { blok(`${id}.R1`, "steun", [c.x0, y0 - PAS.richel, c.z0], [c.x0 + t, y0, c.z1], cel); blok(`${id}.R2`, "steun", [c.x1 - t, y0 - PAS.richel, c.z0], [c.x1, y0, c.z1], cel); }
        else { blok(`${id}.R1`, "steun", [c.x0, y0 - PAS.richel, c.z0], [c.x1, y0, c.z0 + t], cel); blok(`${id}.R2`, "steun", [c.x0, y0 - PAS.richel, c.z1 - t], [c.x1, y0, c.z1], cel); }
        const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
        const vrij = { achter: [xm, z1 - 7], voor: [xm, z0 + 7], links: [x1 - 7, zm], rechts: [x0 + 7, zm] }[kant];
        if ((k.greep ?? "lipje") === "lipje") {
          // strook linnen over de vrije rand, 14 voorbij de rand
          const uit = { achter: [0, 14], voor: [0, -14], links: [14, 0], rechts: [-14, 0] }[kant];
          const p = [vrij[0] - (langsX ? 5 : 7), vrij[1] - (langsX ? 7 : 5)], q = [vrij[0] + (langsX ? 5 : 7), vrij[1] + (langsX ? 7 : 5)];
          blok(`${id}.G`, "lint", [Math.min(p[0], p[0] + uit[0]), y1, Math.min(p[1], p[1] + uit[1])], [Math.max(q[0], q[0] + uit[0]), y1 + 0.8, Math.max(q[1], q[1] + uit[1])], x);
        }
        else blok(`${id}.G`, "knop", [vrij[0] - 5, y1, vrij[1] - 5], [vrij[0] + 5, y1 + 7, vrij[1] + 5], x);
        if (k.magneet) {
          const md = MAGNEET.d, ml = MAGNEET.l;
          blok(`${id}.Ma`, "magneet", [vrij[0] - ml / 2, y0, vrij[1] - ml / 2], [vrij[0] + ml / 2, y0 + md, vrij[1] + ml / 2], { cel: ref, bw: id });
        }
      } else if (niv.dicht && c.top) {
        // bovenkant dicht: een vaste plaat op twee richels, zoals de klep maar zonder scharnier
        const s = PAS.klep, id = `dicht${ref}`;
        const y1 = c.y1 - 0.5, y0 = y1 - t;
        blok(`${id}.K`, "plaat", [c.x0 + s, y0, c.z0 + s], [c.x1 - s, y1, c.z1 - s], { ...cel, mod: true });
        // de richels liggen niet achter een deurtje
        if (deurKant === "links" || deurKant === "rechts") { blok(`${id}.R1`, "steun", [c.x0, y0 - PAS.richel, c.z0], [c.x1, y0, c.z0 + t], cel); blok(`${id}.R2`, "steun", [c.x0, y0 - PAS.richel, c.z1 - t], [c.x1, y0, c.z1], cel); }
        else { blok(`${id}.R1`, "steun", [c.x0, y0 - PAS.richel, c.z0], [c.x0 + t, y0, c.z1], cel); blok(`${id}.R2`, "steun", [c.x1 - t, y0 - PAS.richel, c.z0], [c.x1, y0, c.z1], cel); }
        if (!niv.deur && m?.soort !== "lade") meld.push({ code: "dicht", cel: ref, tekst: "Deze cel is niet bereikbaar.", remedie: "Geef de cel een deurtje of een lade, of haal de bovenkant weg." });
      }
      if (niv.deur && c.diep === 0 && m?.soort !== "lade") {
        // deurtje in een buitenwand van de cel: opening + plaat op een linnen scharnier
        const d = niv.deur, id = `deur${ref}`;
        if (!deurKant) meld.push(c.wanden.length
          ? { code: "deur", cel: ref, tekst: `De rug van de kast ligt tegen de achterwand. Het deurtje in ${c.naam} kan niet open.`, remedie: "Haal het deurtje weg met de gum, of kies de basisdoos Bak." }
          : { code: "deur", cel: ref, tekst: `Het deurtje in ${c.naam} raakt geen buitenwand.`, remedie: "Haal het deurtje weg met de gum, of haal de rij of het vak ernaast weg." });
        else {
          const k = KANT[deurKant], F = raam(c, k, t);
          const w0 = F.w0 + 4, w1 = F.w1 - 4, y0 = c.y0 + 4, y1 = c.y1 - 6;
          if (w1 - w0 < 4 || y1 - y0 < 4) { meld.push({ code: "deur", cel: ref, tekst: `Het deurtje in ${c.naam} past niet meer in de cel.`, remedie: "Maak de cel groter, of haal het deurtje weg met de gum." }); continue; }
          wand[deurKant].gaten.push({ t: "r", u0: w0, u1: w1, v0: y0, v1: y1 });
          // links en rechts: van buiten gezien. Het scharnier staat verticaal; de plaat draait naar buiten.
          const links = (d.scharnier ?? "links") === "links";
          const laag = links === (k.as === 2 ? k.s > 0 : k.s < 0); // het scharnier ligt aan de lage w-kant
          const wh = laag ? w0 : w1, p = laag ? 1 : -1;
          const kruis = k.as === 2 ? -p * k.s : p * k.s;
          bw[id] = { soort: "draai", punt: k.as === 2 ? [wh, 0, k.s * F.du] : [k.s * F.du, 0, wh], as: [0, 1, 0], hoek: (kruis * 115 * Math.PI) / 180, bron: "open", fase: fase(deurKant, [0, 0.8]) };
          const x = { ...los(id), door: k.wand };
          const [min, max] = kist(k, w0 + 0.5, w1 - 0.5, y0 + 0.5, y1 - 0.5, F.dw, F.du);
          blok(`${id}.D`, "klep", min, max, x);
          const wv = laag ? w1 - 8 : w0 + 8, yh = (y0 + y1) / 2;
          const [gmin, gmax] = kist(k, wv - (laag ? 0 : 12), wv + (laag ? 12 : 0), yh - 5, yh + 5, F.du, F.du + 0.8);
          blok(`${id}.G`, "lint", gmin, gmax, x);
          const steun = k.as === 2 ? c.z0 > c.vz0 + 0.01 : c.x0 > c.vx0 + 0.01;
          if (steun) meld.push({ code: "deur", cel: ref, tekst: `Een steun staat achter het deurtje in ${c.naam}.`, remedie: "Kies bij het niveau erboven een andere drager." });
        }
      }
    }
    for (const w of Object.values(wand)) if (!w.gaten.length) { delete w.as; delete w.gaten; }

    // ---- magneten: in de voorwand (a) en recht ertegenover in de voorklep (b)
    let magneten = [], voorwand = null;
    if (mag) {
      const mp = magneetPlekken(o, wand.voor.gaten ?? []), mm = mp.mm;
      magneten = mp.lijst.map((p, i) => {
        const x = -mm.rand / 2 + p.x, y = p.y;
        blok(`M${i + 1}a`, "magneet", [x - mm.l / 2, y - mm.b / 2, zv - mm.d], [x + mm.l / 2, y + mm.b / 2, zv], { paar: i });
        blok(`M${i + 1}b`, "magneet", [x - mm.l / 2, y - mm.b / 2, zk], [x + mm.l / 2, y + mm.b / 2, zk + mm.d], { bw: "K4", paar: i });
        return { x: p.x, y: p.y, wx: x, wy: y };
      });
      voorwand = { rand: mm.rand, top: mm.top, zv, l: mm.l, b: mm.b, d: mm.d, kant: mm.kant, auto: mp.auto, boven: mp.boven };
      meld.push(...mp.meld);
      if (t - mm.d < 0.5) meld.push({ code: "magneet", tekst: `Het bord is ${rond(t)} dik en de magneet ${rond(mm.d)}. Er blijft ${rond(t - mm.d)} bord over (minimum 0,5).`, remedie: "Kies een dunnere magneet of dikker bord." });
    }

    const karton = B.filter((b) => !["lint", "magneet", "knop", "vouw", "voorwerp"].includes(b.g));
    const opp = som(karton.map((b) => { const d = [0, 1, 2].map((i) => b.max[i] - b.min[i]).sort((a, c) => a - c); return d[1] * d[2]; })) / 10000;
    return { blokken: B, bw, cellen, vakken, ruimten, meldingen: meld, buiten, delen: karton.length, opp, magneten, voorwand };
  }

  const naam = (c) => c.naam;
  /** De cel van een ref (pad). Geeft { vak, niv, r, v, n, ruimte, diep, pre, ouder } of null. */
  function celVan(o, ref) {
    if (typeof ref !== "string" || !ref) return null;
    const delen = ref.split("/");
    let ruimte = o, uit = null, pre = "";
    for (let i = 0; i < delen.length; i++) {
      const [r, v, n] = delen[i].split(".").map(Number);
      const vak = ruimte?.rijen?.[r]?.vakken?.[v];
      if (!vak) return null;
      const niv = vak.niveaus[n];
      uit = { vak, niv, r, v, n, ruimte, diep: i, pre, ouder: i ? delen.slice(0, i).join("/") : null };
      if (i < delen.length - 1) {
        if (niv?.module?.soort !== "bak" || !niv.module.rijen) return null;
        ruimte = niv.module; pre += `${delen[i]}/`;
      }
    }
    return uit;
  }

  /** Haal niveau k weg; het bovenste niveau krijgt de rest van de hoogte. */
  function weg(vak, k) { vak.niveaus.splice(k, 1); delete vak.niveaus[vak.niveaus.length - 1].h; }

  /** Wat niet binnen de kaders past: te smalle vakken, te lage niveaus, te lage bakken. */
  function gebreken(o) {
    const ind = indeling(o), t = o.t, uit = [];
    const f = (reden, remedie) => uit.push({ reden, remedie });
    for (const v of ind.vakken) {
      const m = Math.min(v.x1 - v.x0, v.z1 - v.z0);
      if (m < GRENS.vak - 0.01) f(`Een vak wordt ${rond(m)} breed. Het minimum is ${GRENS.vak}.`, "Maak minder vakken, of maak de doos of de bak groter.");
    }
    for (const c of ind.cellen) {
      const h = c.y1 - c.y0, b = Math.min(c.x1 - c.x0, c.z1 - c.z0), m = c.niv.module, vrij = plafond(c, t) - c.y0;
      if (h < 15 - 0.01) f(`Een niveau wordt ${rond(h)} hoog. Het minimum is 15.`, "Maak de doos of de bak hoger, of maak minder niveaus.");
      if (b < 14) f(`Tussen de steunen blijft ${rond(b)} over. Het minimum is 14.`, "Kies een andere drager, of maak het vak groter.");
      if (m?.soort === "bak" && vrij - PAS.rand - t < GRENS.bakH - 0.01) f(`De bak wordt binnen ${rond(vrij - PAS.rand - t)} hoog. Het minimum is ${GRENS.bakH}.`, "Maak het niveau hoger, of haal de klep of de dichte bovenkant weg.");
      if (m?.soort === "inzet" && vrij < 16) f(`Voor de inzet blijft ${rond(vrij)} hoogte over. Het minimum is 16.`, "Maak het niveau hoger.");
      if (m?.soort === "lade" && (c.niv.dicht && c.top ? vrij : h - t) - PAS.lade - 0.5 < 12) f("De lade wordt lager dan 12.", "Maak het niveau hoger.");
    }
    return uit;
  }
  /** Het eerste nieuwe gebrek na een wijziging, of null. Wat al fout was, houdt een gereedschap niet tegen. */
  function keur(na, voor) {
    const a = gebreken(na), b = gebreken(voor);
    return a.length > b.length ? a.find((x) => !b.some((y) => y.reden === x.reden)) ?? a[a.length - 1] : null;
  }
  function vervang(o, k) { for (const s of Object.keys(o)) delete o[s]; Object.assign(o, k); }

  /**
   * Een gereedschap op een cel (plan 6.1). Verandert het ontwerp of geeft de reden en de remedie (MB2).
   * Geeft { ok, reden?, remedie?, sel? }. Het ontwerp verandert alleen als het daarna binnen de kaders past.
   */
  function pasToe(o, tool, ref, opt = {}) {
    norm(o);
    const k = kopie(o);
    const res = pas(k, tool, ref, opt);
    if (!res.ok) return res;
    if (tool !== "gum") { const f = keur(k, o); if (f) return { ok: false, ...f }; }
    vervang(o, k);
    return res;
  }
  const LOS = "De wand van een losse bak ligt tegen de doos.";
  /** Door welke wand: de wanden die de cel raakt, zonder de wand achter de rug van een kast. */
  function wandKeuze(o, x, wat) {
    if (x.diep > 0) return { ok: false, reden: `${LOS} ${wat === "lade" ? "Een lade kan daar niet uit." : "Een deurtje kan daar niet open."}`, remedie: "Kies een cel van de doos zelf, of geef deze cel een klep." };
    const alle = wandenVan(o, x.r, x.v);
    if (!alle.length) return { ok: false, reden: "Deze cel raakt geen buitenwand.", remedie: "Geef deze cel een klep, of kies een cel aan een wand." };
    const vrij = vrijeWanden(o, x.r, x.v);
    if (!vrij.length) return { ok: false, reden: "De rug van de kast ligt tegen de achterwand.", remedie: "Kies een cel aan de voorwand of aan een zijwand." };
    return { ok: true, vrij, alle };
  }
  function pas(o, tool, ref, opt) {
    const x = celVan(o, ref);
    if (!x || !x.niv) return { ok: false, reden: "Geen cel." };
    const { vak, niv, r, v, n, ruimte, pre } = x;
    const top = n === vak.niveaus.length - 1;
    const sel = (k) => `${pre}${r}.${v}.${k}`;
    const cel = () => indeling(o).cellen.find((c) => c.ref === ref);
    switch (tool) {
      case "niveau": {
        if (vak.niveaus.length >= GRENS.niveaus) return { ok: false, reden: `Een vak heeft ten hoogste ${GRENS.niveaus} niveaus.`, remedie: "Haal eerst een niveau weg met de gum." };
        const c = cel();
        const h = (c.y1 - c.y0) / 2;
        if (h < GRENS.niveauH) return { ok: false, reden: `Het niveau is ${rond(c.y1 - c.y0)} hoog. Twee niveaus van minder dan ${GRENS.niveauH} zijn te laag.`, remedie: x.diep ? "Maak de bak hoger." : "Maak de doos hoger." };
        // N Niveau: het nieuwe niveau rust op steunen aan de 2 korte zijden; de drager kiest u daarna
        const boven = { drager: "steun" };
        if (!top) boven.h = Math.round(c.y1 - c.y0 - h);
        const onder = { ...niv, h: Math.round(h) };
        if (onder.klep) { boven.klep = onder.klep; delete onder.klep; }
        if (onder.dicht) { boven.dicht = true; delete onder.dicht; }
        vak.niveaus.splice(n, 1, onder, boven);
        return { ok: true, sel: sel(n + 1) };
      }
      case "drager": {
        if (n === 0) return { ok: false, reden: "Dit niveau ligt op de bodem.", remedie: "Kies een hoger niveau." };
        if (vak.niveaus[n - 1].module?.soort === "lade") return { ok: false, reden: "Dit niveau rust op de dekplaat van de lade.", remedie: "Een steun is hier niet nodig." };
        if (!["steun", "steunL", "richel"].includes(opt.drager)) return { ok: false, reden: "Onbekende drager." };
        niv.drager = opt.drager;
        return { ok: true };
      }
      case "bak":
        // een cel met een bak: het gereedschap gaat door naar het eerste vak van die bak (bak in bak)
        if (niv.module?.soort === "bak") { const in1 = `${ref}/0.0.0`, res = pas(o, "bak", in1, opt); return res.ok ? { ...res, sel: res.sel ?? in1 } : res; }
        if (x.diep >= GRENS.diep) return { ok: false, reden: `Hier liggen al ${GRENS.diep} bakken in elkaar. Dat is de grens.`, remedie: "Verdeel deze bak met het gereedschap Vakken." };
        niv.module = nieuweBak();
        return { ok: true };
      case "lade": {
        const w = wandKeuze(o, x, "lade");
        if (!w.ok) return w;
        if (opt.kant && !w.vrij.includes(opt.kant)) return { ok: false, reden: opt.kant === "achter" && w.alle.includes("achter") ? "De rug van de kast ligt tegen de achterwand." : "Deze cel raakt die wand niet.", remedie: "Kies een andere wand." };
        if (niv.deur) return { ok: false, reden: "Deze cel heeft een deurtje.", remedie: "Haal het deurtje eerst weg met de gum." };
        if (niv.klep) return { ok: false, reden: "Deze cel heeft een klep. Boven een lade ligt een dekplaat.", remedie: "Haal de klep eerst weg met de gum." };
        if (niv.module?.soort === "lade") {
          // nog een klik: de volgende wand die de cel raakt (een hoekcel heeft er twee)
          const nu = w.vrij.includes(niv.module.kant) ? niv.module.kant : w.vrij[0];
          niv.module.kant = opt.kant ?? w.vrij[(w.vrij.indexOf(nu) + 1) % w.vrij.length];
          return { ok: true };
        }
        niv.module = { soort: "lade", greep: "lus", kant: opt.kant ?? w.vrij[0] };
        return { ok: true };
      }
      case "klep": {
        if (!top) return { ok: false, reden: "Een klep ligt op het bovenste niveau van een vak.", remedie: x.diep ? "Kies het bovenste niveau." : "Kies het bovenste niveau, of maak hier een deurtje." };
        if (niv.module?.soort === "lade") return { ok: false, reden: "Boven een lade ligt een dekplaat. Een klep kan hier niet open.", remedie: "Maak een niveau boven de lade en geef dat een klep." };
        if (niv.dicht) return { ok: false, reden: "De bovenkant van deze cel is dicht.", remedie: "Zet 'bovenkant dicht' eerst uit." };
        const kanten = ["achter", "links", "voor", "rechts"];
        if (niv.klep) niv.klep.kant = opt.kant ?? kanten[(kanten.indexOf(niv.klep.kant ?? "achter") + 1) % 4];
        else niv.klep = { kant: opt.kant ?? "achter", greep: "lipje" };
        return { ok: true };
      }
      case "dicht":
        if (!top) return { ok: false, reden: "De dichte bovenkant ligt op het bovenste niveau van een vak.", remedie: "Kies het bovenste niveau." };
        if (niv.klep) return { ok: false, reden: "Deze cel heeft een klep.", remedie: "Haal de klep eerst weg met de gum." };
        if (niv.dicht) delete niv.dicht; else niv.dicht = true;
        return { ok: true };
      case "deur": {
        const w = wandKeuze(o, x, "deur");
        if (!w.ok) return w;
        if (opt.kant && !w.vrij.includes(opt.kant)) return { ok: false, reden: opt.kant === "achter" && w.alle.includes("achter") ? "De rug van de kast ligt tegen de achterwand." : "Deze cel raakt die wand niet.", remedie: "Kies een andere wand." };
        if (niv.module?.soort === "lade") return { ok: false, reden: "Deze cel heeft een lade.", remedie: "Haal de lade eerst weg met de gum." };
        if (!niv.deur) { niv.deur = { kant: opt.kant ?? w.vrij[0], scharnier: "links" }; return { ok: true }; }
        // nog een klik: de volgende wand; na de laatste wand het andere scharnier
        const d = niv.deur, nu = w.vrij.includes(d.kant) ? d.kant : w.vrij[0], i = w.vrij.indexOf(nu);
        if (opt.kant) d.kant = opt.kant;
        else { d.kant = w.vrij[(i + 1) % w.vrij.length]; if (i === w.vrij.length - 1) d.scharnier = (d.scharnier ?? "links") === "links" ? "rechts" : "links"; }
        return { ok: true };
      }
      case "inzet": {
        if (niv.module?.soort === "inzet") return { ok: true };
        const c = cel(), dx = c.x1 - c.x0 - 17, dz = c.z1 - c.z0 - 17;
        if (Math.min(dx, dz) < 10) return { ok: false, reden: "Deze cel is te klein voor een gevouwen inzet.", remedie: "Kies een cel van ten minste 27 × 27." };
        const lang = dx >= dz;
        niv.module = { soort: "inzet", vorm: "afgerond", voorwerp: { l: Math.floor(Math.min(lang ? 60 : 28, dx)), b: Math.floor(Math.min(lang ? 28 : 60, dz)), h: Math.max(14, Math.floor(Math.min(60, c.y1 - c.y0 - 6))) }, speling: 1, boven: 12 };
        return { ok: true };
      }
      case "magneet":
        if (niv.klep) { niv.klep.magneet = !niv.klep.magneet; return { ok: true }; }
        if (o.basis === "magneet") { const m = { ...(o.magneet ?? {}), n: (((o.magneet?.n ?? 2)) % 3) + 1 }; delete m.pos; o.magneet = m; return { ok: true }; }
        return { ok: false, reden: "Een magneet heeft een klep of een voorklep nodig.", remedie: "Geef deze cel eerst een klep, of kies de basisdoos Magneetdoos." };
      case "greep":
        if (niv.klep) { niv.klep.greep = niv.klep.greep === "knop" ? "lipje" : "knop"; return { ok: true }; }
        if (niv.module?.soort === "lade") { const g = ["lus", "maan", "knop"]; niv.module.greep = g[(g.indexOf(niv.module.greep ?? "lus") + 1) % 3]; return { ok: true }; }
        if (niv.module?.soort === "bak") { niv.module.lus = niv.module.lus === false; return { ok: true }; }
        if (x.diep > 0 && !niv.module) { const b = celVan(o, x.ouder).niv.module; b.lus = b.lus === false; return { ok: true }; } // een leeg vak van een bak: de lussen van die bak
        return { ok: false, reden: "Deze cel heeft geen bak, lade of klep.", remedie: "Plaats eerst een module." };
      case "gum": {
        if (niv.module) { delete niv.module; return { ok: true }; }
        if (niv.klep) { delete niv.klep; return { ok: true }; }
        if (niv.deur) { delete niv.deur; return { ok: true }; }
        if (niv.dicht) { delete niv.dicht; return { ok: true }; }
        if (n > 0) { weg(vak, n); return { ok: true, sel: sel(n - 1) }; }
        if (x.diep === 0) return { ok: false, reden: "Deze cel is leeg.", remedie: "Een vak haalt u weg met 'vak weg'." };
        // een leeg vak in een bak: het schot gaat weg; het laatste lege vak: de bak gaat weg
        const rij = ruimte.rijen[r];
        if (rij.vakken.length > 1) { rij.vakken.splice(v, 1); return { ok: true, sel: `${pre}${r}.${Math.max(0, v - 1)}.0` }; }
        if (ruimte.rijen.length > 1) { ruimte.rijen.splice(r, 1); return { ok: true, sel: `${pre}${Math.max(0, r - 1)}.0.0` }; }
        delete celVan(o, x.ouder).niv.module;
        return { ok: true, sel: x.ouder };
      }
      case "vakken": {
        // W Vakken: het vak wordt 2 vakken van de halve maat; de inhoud blijft in het eerste vak
        const rij = ruimte.rijen[r];
        if (rij.vakken.length >= GRENS.vakken) return { ok: false, reden: `Een rij heeft ten hoogste ${GRENS.vakken} vakken.`, remedie: x.diep ? "Maak een rij erbij." : "Maak een rij erbij, of zet een bak in het vak." };
        const a = (vak.aandeel ?? 1) / 2;
        vak.aandeel = a;
        rij.vakken.splice(v + 1, 0, { aandeel: a, niveaus: [{}] });
        return { ok: true };
      }
    }
    return { ok: false, reden: "Onbekend gereedschap." };
  }

  /** Vak of rij erbij of weg in de ruimte van een cel (de doos of een bak). Zonder ref: de doos. */
  function ruimteDoe(o, actie, ref) {
    norm(o);
    const k = kopie(o);
    const x = ref ? celVan(k, ref) : null;
    const ruimte = x ? x.ruimte : k, r = x ? x.r : k.rijen.length - 1, rij = ruimte.rijen[r];
    const wat = x?.diep ? "bak" : "doos";
    if (actie === "vak+") { if (rij.vakken.length >= GRENS.vakken) return { ok: false, reden: `Een rij heeft ten hoogste ${GRENS.vakken} vakken.`, remedie: "Maak een rij erbij." }; rij.vakken.push(leeg()); }
    else if (actie === "vak-") { if (rij.vakken.length < 2) return { ok: false, reden: "Een rij heeft ten minste 1 vak.", remedie: "Haal de rij weg met 'rij weg'." }; rij.vakken.pop(); }
    else if (actie === "rij+") { if (ruimte.rijen.length >= GRENS.rijen) return { ok: false, reden: `Een ${wat} heeft ten hoogste ${GRENS.rijen} rijen.`, remedie: "Maak een vak erbij." }; ruimte.rijen.unshift({ vakken: [leeg()] }); }
    else if (actie === "rij-") { if (ruimte.rijen.length < 2) return { ok: false, reden: `Een ${wat} heeft ten minste 1 rij.` }; ruimte.rijen.shift(); }
    else return { ok: false, reden: "Onbekende handeling." };
    if (actie.endsWith("+")) { const f = keur(k, o); if (f) return { ok: false, ...f }; }
    vervang(o, k);
    return { ok: true };
  }

  // ---- voorbeelden (plan 6.3) en de begintoestand van de schermen van de mockup
  const bak = (n = 1, x = {}) => ({ ...nieuweBak(n), ...x });
  const VOORBEELD = {
    leeg: { naam: "Lege basisdoos", basis: "bak", L: 200, W: 130, H: 70, t: 2, rijen: [{ vakken: [leeg()] }] },
    twee: { naam: "Doos met 2 vakken", basis: "scharnier", L: 240, W: 150, H: 100, t: 2, rijen: [{ vakken: [leeg(), leeg()] }] },
    steun: { naam: "Doos met 2 vakken", basis: "scharnier", L: 240, W: 150, H: 100, t: 2, rijen: [{ vakken: [{ niveaus: [{ h: 48 }, { drager: "steun" }] }, leeg()] }] },
    naaidoos: { naam: "Naaidoos", basis: "scharnier", L: 240, W: 150, H: 100, t: 2, rijen: [{ vakken: [{ niveaus: [{ h: 48 }, { drager: "steun", module: bak(1) }] }, leeg()] }] },
    // bak in een bak: de bak op niveau 2 heeft 2 rijen; in de achterste rij ligt een kleinere bak met 2 vakken
    nest: { naam: "Doos met bak in bak", basis: "scharnier", L: 240, W: 150, H: 100, t: 2, rijen: [{ vakken: [
      { niveaus: [{ h: 48 }, { drager: "steun", module: { soort: "bak", lus: true, rijen: [{ vakken: [{ niveaus: [{ module: bak(2, { lus: false }) }] }] }, { vakken: [leeg()] }] } }] },
      leeg()] }] },
    rijen: { naam: "Doos met 4 vakken", basis: "bak", L: 240, W: 170, H: 90, t: 2, rijen: [{ vakken: [leeg(), leeg()] }, { vakken: [{ niveaus: [{ h: 40 }, { drager: "steun", module: bak(2) }] }, leeg()] }] },
    // 3 × 3: alleen de middelste cel raakt geen buitenwand. Eén lade achter, één lade rechts.
    negen: { naam: "Doos met 9 vakken", basis: "bak", L: 240, W: 210, H: 60, t: 2, rijen: [
      { vakken: [leeg(), { niveaus: [{ module: { soort: "lade", greep: "knop", kant: "achter" } }] }, leeg()] },
      { vakken: [leeg(), leeg(), { niveaus: [{ module: { soort: "lade", greep: "knop", kant: "rechts" } }] }] },
      { vakken: [leeg(), leeg(), leeg()] }] },
    thee: { naam: "Theedoos", basis: "bak", deksel: true, L: 240, W: 90, H: 70, t: 2, rijen: [{ vakken: [{ niveaus: [{ klep: { kant: "achter", greep: "lipje" } }] }, leeg(), leeg()] }] },
    luiken: { naam: "Doos met luiken", basis: "bak", L: 240, W: 90, H: 70, t: 2, rijen: [{ vakken: [{ niveaus: [{ klep: { kant: "achter", greep: "lipje" } }] }, leeg(), { niveaus: [{ deur: { kant: "voor", scharnier: "links" }, dicht: true }] }] }] },
    sieraden: { naam: "Sieradendoos", basis: "scharnier", L: 260, W: 160, H: 110, t: 2, rijen: [{ vakken: [
      { aandeel: 1.4, niveaus: [{ h: 42, module: { soort: "lade", greep: "maan", kant: "voor" } }, { module: bak(3) }] },
      { niveaus: [{ h: 55 }, { drager: "steun", klep: { kant: "achter", greep: "knop" } }] }] }] },
    schrijf: { naam: "Schrijfdoos", basis: "scharnier", L: 280, W: 120, H: 70, t: 2, rijen: [{ vakken: [{ niveaus: [{ h: 36 }, { drager: "richel", module: bak(2, { lus: false, schuif: true }) }] }] }] },
    magneet: { naam: "Magneetdoos", basis: "magneet", L: 200, W: 110, H: 70, t: 2, magneet: { n: 2, ...MAGNEET, paar: "magneet" }, rijen: [{ vakken: [leeg()] }] },
    // de lade gaat door de voorwand; de magneten staan automatisch boven de opening
    maglade: { naam: "Magneetdoos met lade", basis: "magneet", L: 200, W: 110, H: 70, t: 2, magneet: { n: 2, ...MAGNEET, paar: "magneet" }, rijen: [{ vakken: [{ niveaus: [{ h: 30, module: { soort: "lade", greep: "maan", kant: "voor" } }, {}] }] }] },
    parfum: { naam: "Magneetdoos met inzet", basis: "magneet", L: 200, W: 110, H: 70, t: 2, magneet: { n: 2, ...MAGNEET, paar: "magneet" }, rijen: [{ vakken: [{ niveaus: [{ module: { soort: "inzet", vorm: "afgerond", voorwerp: { l: 120, b: 44, h: 46 }, speling: 1, boven: 14 } }] }] }] },
  };

  return { P, PAS, MAGNEET, GRENS, KANT, WANDNAAM, kopie, indeling, bouw, pasToe, ruimteDoe, celVan, naam, dragerVan, plaatsen, wandenVan, vrijeWanden, dekselRand, heeftDeksel, isKast, magneetPlekken, magneetZet, VOORBEELD, rond };
})();
if (typeof module !== "undefined") module.exports = CEL;
