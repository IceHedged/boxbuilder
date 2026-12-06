// H30, OP8 en OP6 (vanaf 0.8.6, bouwplan 0.8.6 6.2, stap H2): de recepten "opening snijden" (in de stap karton) en
// "papier in de opening insnijden" (bij het bekleden). De plaat ligt plat op de tafel, de onderrand naar de lezer. Een
// plaat met een gat bestaat uit blokken van één stuk (OP7, `gatBlokken`): de tekening toont één plaat zonder naad.
// Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import { flapVormen, gatBlokken, gatFlappen, gatLijnen, gatRuimte, type Flappen, type PlaatAssen } from "../bouwstenen/opening";
import type { Gat, Plaat, Punt2 } from "../bouwstenen/karton";
import { blokTussen, prismaBlok, type Blok3D, type Vec3 } from "../ruimte";
import { nieuwBeeld, type Beeld, type BeeldDeel, type BeeldMaat, type BeeldPapier, type Materiaal, type Richtlijn } from "./handeling";
import { delenVan, g, zin } from "./recept";

/** HM5: het uitgesneden stuk hangt zo hoog boven zijn plaats. */
const AFSTAND = 15;
/** Een vel dat op een vlak ligt, is 0,05 van dat vlak getekend (TV2: zijn vlak ligt vóór het karton). */
const ZICHT = 0.05;

const r1 = (n: number) => Math.round(n * 10) / 10 + 0;

/** De plaat plat op de tafel: x langs de lengte, de dikte omhoog (y), de onderrand naar de lezer (+z). */
function plat(p: Plaat, t: number, omgedraaid: boolean) {
  const L = p.lengte;
  const H = p.breedte;
  // omgedraaid (om de staande as van de plaat): de binnenkant boven, de linkerrand rechts
  const X = (x: number) => (omgedraaid ? L - x : x);
  const W = (x: number, y: number, h: number): Vec3 => [X(x), h, H - y];
  const assen: PlaatAssen = { u: 0, v: 2, vTegen: true, ...(omgedraaid ? { uTegen: true } : {}) };
  const blok = p.vorm
    ? prismaBlok(p.code, p.code, "plaat", 1, p.vorm.map(([x, y]) => [X(x), H - y] as [number, number]), 0, t)
    : blokTussen(p.code, p.code, "plaat", [0, 0, 0], [L, t, H]);
  return { L, H, W, assen, blok };
}

/** De delen van de plaat, met de code één keer: op het grootste deel. */
function plaatDelen(blokken: Blok3D[]): BeeldDeel[] {
  const opp = (b: Blok3D) => (b.max[0] - b.min[0]) * (b.max[2] - b.min[2]);
  const groot = blokken.reduce((a, b) => (opp(b) > opp(a) ? b : a));
  return delenVan(blokken, () => "rest").map((d) => {
    if (d.blok === groot) return d;
    const { code: _, ...zonder } = d;
    return zonder;
  });
}

/** De boog van een uitsparing (de punten van de vorm binnen haar omvattende rechthoek), van rechts naar links. */
function boogVan(p: Plaat, u: Gat): Punt2[] {
  return (p.vorm ?? []).filter(([x, y]) => x >= u.x - 1e-6 && x <= u.x + u.l + 1e-6 && y >= u.y - 1e-6);
}

/**
 * H30, OP8: "opening snijden": één beeld per plaat met een gat of een uitsparing, met de maten van OP5 (twee plaatsmaten
 * vanaf de linkerrand en de onderrand, en de lengte en hoogte). Het uitgesneden stuk hangt boven zijn plaats (actie).
 */
export function openingSnijden(x: { platen: readonly Plaat[]; stap: number; groep: string; t: number }): Beeld[] {
  const uit: Beeld[] = [];
  for (const p of x.platen) {
    const gaten = p.gaten ?? [];
    const uitsparingen = p.uitsparingen ?? [];
    if (gaten.length === 0 && uitsparingen.length === 0) continue;
    if (p.vorm && gaten.length > 0) throw new Error(`H30, OP7: een gat in een veelhoek kan niet (${p.code})`);
    const { W, assen, blok } = plat(p, x.t, false);
    const t = x.t;
    const delen = plaatDelen(gaten.length > 0 ? gatBlokken(blok, gaten, assen) : [blok]);
    // de uitgesneden stukken: boven hun plaats (HM5)
    const stukken: Blok3D[] = [];
    const richtlijnen: Richtlijn[] = [];
    gatRuimte(blok, gaten, assen).forEach((r, i) => {
      stukken.push({ ...blokTussen(`${p.code}-uit${i + 1}`, p.code, "uitgesneden", [r.min[0], t + AFSTAND, r.min[2]], [r.max[0], 2 * t + AFSTAND, r.max[2]]) });
      for (const [a, c] of [[r.min[0], r.min[2]], [r.max[0], r.min[2]], [r.max[0], r.max[2]], [r.min[0], r.max[2]]] as const) richtlijnen.push({ van: [a, t + AFSTAND, c], naar: [a, t, c] });
    });
    uitsparingen.forEach((u, i) => {
      const boog = boogVan(p, u);
      const punten = boog.map(([bx, by]) => [W(bx, by, 0)[0], W(bx, by, 0)[2]] as [number, number]);
      stukken.push(prismaBlok(`${p.code}-uit${gaten.length + i + 1}`, p.code, "uitgesneden", 1, punten, t + AFSTAND, 2 * t + AFSTAND));
      const laag = boog.reduce((a, b) => (b[1] < a[1] ? b : a));
      for (const [bx, by] of [boog[0]!, laag, boog[boog.length - 1]!]) richtlijnen.push({ van: W(bx, by, t + AFSTAND), naar: W(bx, by, t) });
    });
    // OP5: de maten van elke opening, op de buitenkant (boven)
    const maten: BeeldMaat[] = [];
    [...gaten, ...uitsparingen].forEach((o, i) => {
      const hoofd = i === 0 ? { hoofd: true } : {};
      maten.push({ van: W(0, o.y, t), naar: W(o.x, o.y, t), waarde: r1(o.x), naam: "links", opzij: [0, 0, 1] });
      maten.push({ van: W(o.x, 0, t), naar: W(o.x, o.y, t), waarde: r1(o.y), naam: "onder", opzij: [-1, 0, 0] });
      maten.push({ van: W(o.x, o.y + o.b, t), naar: W(o.x + o.l, o.y + o.b, t), waarde: r1(o.l), naam: "l", ...hoofd, opzij: [0, 0, -1] });
      maten.push({ van: W(o.x + o.l, o.y, t), naar: W(o.x + o.l, o.y + o.b, t), waarde: r1(o.b), naam: "b", opzij: [1, 0, 0] });
    });
    const eerste = gaten[0] ?? uitsparingen[0]!;
    // besluit V48: de zin van een uitsparing (halve maan) noemt het midden; de maten in het beeld blijven volgens OP5
    const midden = gaten.length === 0 ? eerste.x + eerste.l / 2 : eerste.x;
    const maat = { code: p.code, l: g(eerste.l), b: g(eerste.b), x: g(midden), y: g(eerste.y) };
    const tekst =
      gaten.length + uitsparingen.length > 1 ? zin("beeld.openingenSnijden", { code: p.code, n: gaten.length + uitsparingen.length })
      : gaten.length === 1 ? zin("beeld.openingSnijden", maat)
      : zin("beeld.uitsparingSnijden", maat);
    const b = nieuwBeeld(x.stap, uit.length, {
      soort: "snijden",
      camera: "boven-voor-rechts",
      groep: x.groep,
      zin: tekst,
      noemt: [p.code],
      delen: [...delen, ...stukken.map((s): BeeldDeel => ({ blok: s, rol: "actie" }))],
      symbolen: [{ soort: "snijden" }],
    });
    b.richtlijnen = richtlijnen;
    b.maten = maten;
    b.pijlen = stukken.map((s) => {
      const c: Vec3 = [(s.min[0] + s.max[0]) / 2, s.max[1], (s.min[2] + s.max[2]) / 2];
      return { soort: "recht", van: c, naar: [c[0], c[1] + 1, c[2]], vast: "begin" };
    });
    b.loepDelen = stukken.map((s) => s.id);
    uit.push(b);
  }
  return uit;
}

/**
 * H30, OP6: "papier in de opening insnijden". Het werkstuk ligt omgedraaid (de binnenkant boven); het papier op de
 * buitenkant is door het gat te zien. (a) Het papier in het gat insnijden van hoek naar hoek en de flappen afsnijden op
 * t + o (V33: ten hoogste de halve opening). (b) De flappen om de randen van het gat vouwen: elke flap een deel tegen de
 * rand (t) en een deel op de binnenkant.
 */
export function papierInsnijden(x: { plaat: Plaat; stap: number; groep: string; t: number; o: number; kleur: string }): Beeld[] {
  const p = x.plaat;
  const t = x.t;
  const uit: Beeld[] = [];
  const gaten = p.gaten ?? [];
  if (gaten.length === 0) return uit;
  const { W, assen, blok } = plat(p, t, true);
  const materiaal: Exclude<Materiaal, { soort: "karton" }> = { soort: "papier", rol: "buiten", kleur: x.kleur, vlak: "", stap: x.stap };
  const delen = () => plaatDelen(gatBlokken(blok, gaten, assen));
  const tafel = -ZICHT;

  // a. insnijden: het papier in het gat (actie), de sneden als lijnen erop, de lengte van een flap als maat
  const vellen: BeeldPapier[] = [];
  const lijnen: Richtlijn[] = [];
  const maten: BeeldMaat[] = [];
  const lengtes: Flappen[] = [];
  gaten.forEach((gat, i) => {
    // besluit V44: de flappen blijven 1 mm binnen de plaat
    const f = gatFlappen(gat, t, x.o, { x0: 0, y0: 0, x1: p.lengte, y1: p.breedte });
    lengtes.push(f);
    vellen.push({ id: `${p.code}-papier-gat${i + 1}`, punten: [W(gat.x, gat.y, tafel), W(gat.x + gat.l, gat.y, tafel), W(gat.x + gat.l, gat.y + gat.b, tafel), W(gat.x, gat.y + gat.b, tafel)], materiaal, actie: true, vouw: [true, true, true, true] });
    for (const [a, c] of gatLijnen(gat, f).sneden) lijnen.push({ van: W(a[0], a[1], tafel), naar: W(c[0], c[1], tafel) });
    // de flappen: van de rand van het gat tot hun eind; één maat per lengte (V44: de flappen kunnen per rand verschillen)
    const xm = gat.x + gat.l / 2;
    const ym = gat.y + gat.b / 2;
    const flapMaat: Record<keyof Flappen, () => BeeldMaat> = {
      onder: () => ({ van: W(xm, gat.y, tafel), naar: W(xm, gat.y + f.onder, tafel), waarde: r1(f.onder), naam: "flap", opzij: [1, 0, 0] }),
      links: () => ({ van: W(gat.x, ym, tafel), naar: W(gat.x + f.links, ym, tafel), waarde: r1(f.links), naam: "flap", opzij: [0, 0, -1] }),
      boven: () => ({ van: W(xm, gat.y + gat.b, tafel), naar: W(xm, gat.y + gat.b - f.boven, tafel), waarde: r1(f.boven), naam: "flap", opzij: [1, 0, 0] }),
      rechts: () => ({ van: W(gat.x + gat.l, ym, tafel), naar: W(gat.x + gat.l - f.rechts, ym, tafel), waarde: r1(f.rechts), naam: "flap", opzij: [0, 0, -1] }),
    };
    const gemeten: number[] = [];
    for (const k of ["onder", "links", "boven", "rechts"] as const) {
      if (gemeten.some((w) => Math.abs(w - f[k]) < 1e-9)) continue;
      gemeten.push(f[k]);
      maten.push({ ...flapMaat[k](), ...(i === 0 && k === "onder" ? { hoofd: true } : {}) });
    }
  });
  // V33, V44: zijn de flappen niet even lang (een smalle opening, of een gat dicht bij de plaatrand), dan noemt de zin
  // de lengtes, van kort naar lang; bij meer dan twee lengtes staan ze alleen in het beeld
  const waarden = [...new Set(lengtes.flatMap((f) => [f.onder, f.boven, f.links, f.rechts]).map((w) => Math.round(w * 1e6) / 1e6))].sort((a, b) => a - b);
  const zinA =
    waarden.length === 1 ? zin("beeld.papierInsnijden", { f: g(waarden[0]!) })
    : waarden.length === 2 ? zin("beeld.papierInsnijdenTwee", { f: g(waarden[0]!), f2: g(waarden[1]!) })
    : zin("beeld.papierInsnijdenMaten");
  const a = nieuwBeeld(x.stap, 0, { soort: "snijden", camera: "boven-voor-rechts", groep: x.groep, omgedraaid: true, zin: zinA, noemt: [p.code], delen: delen(), papier: vellen, symbolen: [{ soort: "snijden" }] });
  a.richtlijnen = lijnen;
  a.maten = maten;
  uit.push(a);

  // b. omvouwen: elke flap om de rand van het gat (een deel tegen de rand, t hoog) en op de binnenkant (boven)
  const gevouwen: BeeldPapier[] = [];
  gaten.forEach((gat, i) => {
    const f = lengtes[i]!;
    const vormen = flapVormen(gat, f);
    // per rand: de richting in het gat (loodrecht op de rand)
    const naarBinnen: Record<keyof Flappen, Punt2> = { onder: [0, 1], boven: [0, -1], links: [1, 0], rechts: [-1, 0] };
    for (const k of ["onder", "rechts", "boven", "links"] as const) {
      const [a0, a1, a2, a3] = vormen[k] as [Punt2, Punt2, Punt2, Punt2];
      const n = naarBinnen[k];
      const lengte = f[k];
      const s = Math.min(1, t / lengte);
      const tussen = (p: Punt2, q: Punt2): Punt2 => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
      const b0 = tussen(a0, a3);
      const b1 = tussen(a1, a2);
      // de diepte van een punt in de flap (vanaf de rand van het gat)
      const diepte = (q: Punt2) => (q[0] - a0[0]) * n[0] + (q[1] - a0[1]) * n[1];
      // tegen de rand: het punt op de rand, de hoogte = de diepte; een fractie in het gat (TV2)
      const opRand = (q: Punt2): Vec3 => {
        const d = diepte(q);
        return W(q[0] - n[0] * (d - ZICHT), q[1] - n[1] * (d - ZICHT), d);
      };
      // op de binnenkant: gespiegeld om de rand, naar buiten van het gat, net boven het karton
      const opVlak = (q: Punt2): Vec3 => {
        const d = diepte(q) - t;
        return W(q[0] - n[0] * (diepte(q) + d), q[1] - n[1] * (diepte(q) + d), t + ZICHT);
      };
      gevouwen.push({ id: `${p.code}-flap${i + 1}-${k}-rand`, punten: [a0, a1, b1, b0].map(opRand), materiaal, actie: true, vouw: [true, false, true, false] });
      if (lengte > t + 1e-9) gevouwen.push({ id: `${p.code}-flap${i + 1}-${k}-binnen`, punten: [b0, b1, a2, a3].map(opVlak), materiaal, actie: true, vouw: [true, false, false, false] });
    }
  });
  uit.push(nieuwBeeld(x.stap, 1, { soort: "vouwen", camera: "boven-voor-rechts", groep: x.groep, omgedraaid: true, zin: zin("beeld.papierOmvouwen"), noemt: [p.code], delen: delen(), papier: gevouwen, symbolen: [{ soort: "aandrukken" }] }));
  return uit;
}
