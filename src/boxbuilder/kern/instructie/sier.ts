// H27.31, SI1–SI3 (V606–V608; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de recepten van de sierkeuzes. (1) Het
// etiketvak op een beklede wand of frontplaat: de plaats meten, lijm langs drie randen (de bovenrand blijft open voor het
// etiket) en aandrukken. (2) De voetjes: de strook om een blokje, en de voetjes met een mal onder de omgedraaide doos.
// (3) De vulling op de plaat, onder het buitenpapier. De bestaande beeldtaal (W17: geen nieuw teken). Eén handeling per
// beeld (H25). Geen DOM. Alle maten in mm.
import { VULLING } from "../modulair/boom";
import type { VoetjesPlan } from "../modulair/sier";
import { splitpenBlokken } from "../modulair/zwenk";
import { lidSleutel, omdraaien, opTafel } from "../onderdelen";
import { omhulling, type Blok3D, type Vec3 } from "../ruimte";
import { standVan } from "../stand";
import type { Beeld, BeeldPapier, BeeldSymbool } from "./handeling";
import { maal, middenVan, plus, verplaats } from "./geometrie";
import { Beelden, delenVan, g, richtlijnen, zijvlakMet, zin, type ReceptContext } from "./recept";

/** SI2, V607: het stuk van de strook dat over zijn eigen begin heen gaat. */
const OVERLAP = 5;
/** SI3, V606: de breedte van de lijmstrook langs de drie randen (hoogstens de halve rand): daarachter schuift het etiket. */
const LIJM = 6;
/** De afstand waarop een deel boven of voor zijn plaats hangt. */
const VER = 30;
/** V637 (1): zo veel verder dan 1,6 keer zijn eigen hoogte hangt het bord van een etiketvak voor de wand, bij "houd … los voor". */
export const PLAATS_VRIJ = 8;

type As = 0 | 1 | 2;
const dunsteAs = (b: Blok3D): As => {
  const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  return m.indexOf(Math.min(...m)) as As;
};
const drogen = (c: ReceptContext): BeeldSymbool[] => (c.stap.drogen ? [{ soort: "drogen", tekst: c.stap.drogen.sleutel.startsWith("drogen.kort") ? "10 min" : "24 u" }] : []);

/** Een rechthoek in het vlak haaks op as `d`, op hoogte `h`. */
function rechthoek(d: As, h: number, u: [number, number], v: [number, number]): Vec3[] {
  const [a, b] = ([0, 1, 2] as const).filter((i) => i !== d) as [As, As];
  return ([[0, 0], [1, 0], [1, 1], [0, 1]] as const).map(([i, j]) => {
    const p: Vec3 = [0, 0, 0];
    p[d] = h;
    p[a] = u[i];
    p[b] = v[j];
    return p;
  });
}

/** SI2, V607: de strook om een voetje: om de vier zijden en 5 over zijn begin, zo hoog als het voetje. */
export const voetjeStrook = (v: Pick<VoetjesPlan, "zijde">): { lengte: number } => ({ lengte: 4 * v.zijde + OVERLAP });

/** SI3, V606: "etiketvak op B1" of "op de frontplaat": plaats, lijm op drie randen, aandrukken. */
export function etiketvakPlakken(c: ReceptContext): Beeld[] {
  const s = c.samenvoegingen.find((x) => x.id === c.stap.samenvoeging)!;
  const uit = new Beelden(c, `samen.${s.id}`);
  const zicht = new Set(c.stap.zichtbaar);
  const dicht = opTafel(standVan(c.r, { open: 0, lades: {}, deksel: 0 }, c.alle).filter((b) => zicht.has(b.id)));
  const eigen = s.plakt!.exemplaren.filter((e) => zicht.has(e.drager));
  const ids = new Set(eigen.flatMap((e) => e.blokken));
  const actie = dicht.filter((b) => ids.has(b.id));
  const rest = dicht.filter((b) => !ids.has(b.id));
  const bord = actie[0];
  const gast = dicht.find((b) => b.id === eigen[0]?.drager);
  if (!bord || !gast) throw new Error(`SI3: geen etiketvak bij de stap ${c.stap.id}`);
  // (een wand met een opening bestaat uit stukken: samen de hele wand)
  const wand = dicht.filter((b) => b.id === gast.id || (gast.stuk !== undefined && b.stuk === gast.stuk));
  const wandIds = new Set(wand.map((b) => b.id));
  const code = bord.code;
  const op = String(s.kop?.waarden?.op ?? gast.code);
  const d = dunsteAs(bord);
  const langs: As = d === 0 ? 2 : 0;
  const naar = middenVan([bord])[d] >= middenVan([gast])[d] ? 1 : -1;
  const weg: Vec3 = [0, 0, 0];
  weg[d] = naar;
  const h = omhulling(wand);
  const vlakH = naar > 0 ? h.max[d] : h.min[d];
  // van buiten gezien: links is aan de kant van −x (voor), +x (achter), −z (links), +z (rechts), zoals MD15
  const linksLaag = d === 2 ? naar > 0 : naar < 0;
  const maten = actie.map((b) => ({ x: linksLaag ? b.min[langs] - h.min[langs] : h.max[langs] - b.max[langs], y: b.min[1] - h.min[1] }));
  // a. de plaats, per bord één beeld: het bord los voor de wand, met zijn afstand tot de linkerrand en de onderrand
  const wacht = omhulling(rest);
  const ha = omhulling(actie);
  // (een bord wacht rechts naast het werkstuk, HM7 a; bij de wand rechts links ervan)
  const naast = (l: Blok3D[]) => verplaats(l, d === 0 && naar > 0 ? [wacht.min[0] - 20 - ha.max[0], wacht.min[1] - ha.min[1], 0] : [wacht.max[0] + 20 - ha.min[0], wacht.min[1] - ha.min[1], 0]);
  const doel = wand.flatMap((b) => { const index = zijvlakMet(b, weg); return index === undefined ? [] : [{ blok: b.id, index }]; });
  actie.forEach((b, i) => {
    // V637 (1) (0.9.6, stap G, tweede lezing van de blinde lezer, G-10; SI3, V606): het bord hing 30 voor de wand en lag op
    // papier over zijn eigen plaats: de maten "van links" en "van onder" eindigden midden in het bord (de lezer las de
    // 2 mm van onder niet als de plaats). Het bord hangt nu 1,6 keer zijn hoogte plus 8 voor de wand (ten minste 30):
    // op papier ligt het dan onder zijn plaats. De plaats staat gestreept op de wand, en de maten lopen naar die omtrek.
    const ver = Math.max(VER, 1.6 * (b.max[1] - b.min[1]) + PLAATS_VRIJ);
    const voor = verplaats([b], maal(weg, ver));
    const a = uit.voeg({
      soort: "controleren",
      zin: zin("beeld.etiketvakPlaats", { code, op, x: g(maten[i]!.x), y: g(maten[i]!.y) }),
      noemt: [code],
      delen: [...delenVan(rest, (z) => (wandIds.has(z.id) ? "gastheer" : "rest")), ...delenVan(voor, () => "actie"), ...delenVan(naast(actie.filter((z) => z !== b)), () => "rest")],
      symbolen: [{ soort: "merk" }],
    });
    const hoek: Vec3 = [0, 0, 0];
    hoek[d] = vlakH;
    hoek[1] = b.min[1];
    hoek[langs] = linksLaag ? b.min[langs] : b.max[langs];
    const rand: Vec3 = [...hoek];
    rand[langs] = linksLaag ? h.min[langs] : h.max[langs];
    // V637 (1): de maat van links staat boven de plaats (aan de bovenrand, naar boven uitgezet): onder hangt het bord
    const omhoog: Vec3 = [0, b.max[1] - b.min[1], 0];
    if (maten[i]!.x > 0.05) a.maten.push({ van: plus(rand, omhoog), naar: plus(hoek, omhoog), waarde: Math.round(maten[i]!.x * 10) / 10, naam: "x", hoofd: true, toon: true, opzij: [0, 1, 0] });
    // V637 (1): de maat van onder staat aan de andere kant van de plaats dan de maat van links: daar hangt het bord er op
    // papier niet voor
    const ver2: Vec3 = [...hoek];
    ver2[langs] = linksLaag ? b.max[langs] : b.min[langs];
    const voet: Vec3 = [...ver2];
    voet[1] = h.min[1];
    if (maten[i]!.y > 0.05) a.maten.push({ van: voet, naar: ver2, waarde: Math.round(maten[i]!.y * 10) / 10, naam: "y", toon: true }); // (V636 (2): ook een lage plaats staat in het beeld)
    a.doel = doel;
    beweeg(a, voor, [b], maal(weg, -1), ver);
    // V637 (1): de plaats van het bord op de wand: vier gestreepte lijnen (BT7: een richtlijn, geen nieuw teken, W17)
    const plaats = langs === 0 ? rechthoek(d, vlakH, [b.min[0], b.max[0]], [b.min[1], b.max[1]]) : rechthoek(d, vlakH, [b.min[1], b.max[1]], [b.min[2], b.max[2]]);
    a.richtlijnen.push(...plaats.map((p, j) => ({ van: p, naar: plaats[(j + 1) % 4]! })));
    a.zonderLoep = true;
    a.kijkOp = weg;
    a.kiesZicht = true;
  });
  const voor = verplaats(actie, maal(weg, VER));
  // b. lijm op de wand, langs drie randen van de plaats van het bord; de bovenrand niet
  const lijm = actie.flatMap((b) => {
    const w = Math.min(LIJM, (b.venster?.rand ?? 2 * LIJM) / 2);
    const [u0, u1] = [b.min[langs], b.max[langs]];
    const [y0, y1] = [b.min[1], b.max[1]];
    const stroken: [[number, number], [number, number]][] = [[[u0, u1], [y0, y0 + w]], [[u0, u0 + w], [y0 + w, y1]], [[u1 - w, u1], [y0 + w, y1]]];
    return stroken.flatMap(([u, y]) => {
      const m = [(u[0] + u[1]) / 2, (y[0] + y[1]) / 2];
      const stuk = wand.find((z) => z.min[langs] <= m[0]! && z.max[langs] >= m[0]! && z.min[1] <= m[1]! && z.max[1] >= m[1]!) ?? gast;
      const index = zijvlakMet(stuk, weg);
      return index === undefined ? [] : [{ blok: stuk.id, index, punten: langs === 0 ? rechthoek(d, vlakH, u, y) : rechthoek(d, vlakH, y, u) }];
    });
  });
  const b = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.etiketvakLijm", { op, b: g(Math.min(LIJM, (bord.venster?.rand ?? 2 * LIJM) / 2)) }),
    noemt: [op],
    delen: [...delenVan(rest, (z) => (wandIds.has(z.id) ? "actie" : "rest")), ...delenVan(naast(actie), () => "rest")],
    symbolen: [{ soort: "lijm" }],
  });
  b.lijm = lijm;
  b.doel = lijm.map((x) => ({ blok: x.blok, index: x.index }));
  b.kijkOp = weg;
  b.kiesZicht = true;
  // c. erop drukken; het etiket schuift later van boven achter het venster
  const e = uit.voeg({
    soort: "aandrukken",
    zin: zin("beeld.etiketvakDrukken", { code, op }),
    noemt: [code],
    delen: [...delenVan(rest, (z) => (wandIds.has(z.id) ? "gastheer" : "rest")), ...delenVan(voor, () => "actie")],
    symbolen: [{ soort: "aandrukken" }, ...drogen(c)],
  });
  e.lijm = lijm;
  e.doel = b.doel;
  beweeg(e, voor, actie, maal(weg, -1));
  e.kijkOp = [...weg];
  e.kiesZicht = true;
  return uit.lijst;
  function beweeg(x: Beeld, van: Blok3D[], tot: Blok3D[], r: Vec3, afstand = VER) {
    x.beweging = { actie: tot.map((z) => z.id), richting: r, afstand, begin: middenVan(van), eind: middenVan(tot) };
    van.forEach((z, i) => {
      // (de pijl begint aan de onderrand van het bord, naast het venster)
      const p = middenVan([z]);
      p[1] = z.min[1] + (z.venster?.rand ?? 0) / 2;
      x.pijlen.push({ soort: "recht", van: p, naar: plus(p, r), vast: "begin" });
      x.richtlijnen.push(...richtlijnen([z], [tot[i]!], r));
    });
  }
}

/** SI2, V607: "voetjes plakken": de doos omdraaien, lijm op vier plekken (met de mal), de voetjes erop, terugdraaien. */
export function voetjesPlakken(c: ReceptContext): Beeld[] {
  const s = c.samenvoegingen.find((x) => x.id === c.stap.samenvoeging)!;
  const plan = c.r.modulair!.voetjes!;
  const uit = new Beelden(c, `samen.${s.id}`);
  const zicht = new Set(c.stap.zichtbaar);
  // (ZN3, V619: bij de zwenkniveaus zitten de splitpennen al in de armen)
  const koppen = splitpenBlokken(c.r).filter((b) => zicht.has(b.volgt!));
  const dicht = standVan(c.r, { open: 0, lades: {}, deksel: 0 }, [...c.alle, ...koppen]).filter((b) => zicht.has(b.id) || koppen.some((k) => k.id === b.id));
  const ids = new Set(plan.blokken);
  const doos = dicht.filter((b) => !ids.has(b.id));
  const naam = lidSleutel(c.onderdelen.find((x) => x.id === s.delen[0]));
  const lid = plan.soort === "blokjes" ? "lid.voetjes" : "lid.voetjesGekocht";
  const draai = uit.voeg({ soort: "omdraaien", zin: zin("beeld.omdraaien", {}, { actie: naam }), noemt: [naam], delen: [...delenVan(doos, () => "actie"), ...delenVan(naast(doos), () => "rest")], symbolen: [{ soort: "omdraaien" }] });
  boog(draai, doos);
  const om = omdraaien(dicht);
  const rest = om.filter((b) => !ids.has(b.id));
  const voetjes = om.filter((b) => ids.has(b.id));
  const per = s.plakt!.exemplaren.map((e) => voetjes.filter((b) => e.blokken.includes(b.id)));
  const h = omhulling(rest.filter((b) => b.id === plan.onderkant.blok));
  const boven = h.max[1];
  const onderkant = rest.filter((b) => b.materiaal === "karton" && Math.abs(b.max[1] - boven) < 0.01);
  const [ox, oz] = [(h.max[0] - h.min[0] - plan.onderkant.lengte) / 2, (h.max[2] - h.min[2] - plan.onderkant.breedte) / 2];
  const vlakken = onderkant.flatMap((b) => { const index = zijvlakMet(b, [0, 1, 0]); return index === undefined ? [] : [{ blok: b.id, index }]; });
  const plekken = per.map((l) => omhulling(l));
  // b. de lijm: vier plekken, elk zoveel van beide randen als de mal breed is
  const hoek = plan.plaatsen[0]![0];
  const b = uit.voeg({ soort: "lijmen", zin: zin("beeld.voetjesLijm", { m: g(hoek) }, { actie: naam }), noemt: [naam], delen: [...delenVan(rest, (z) => (onderkant.includes(z) ? "actie" : "rest")), ...delenVan(naast(rest), () => "rest")], symbolen: [{ soort: "merk" }, { soort: "lijm" }] });
  b.lijm = plekken.flatMap((p) => {
    const punten = rechthoek(1, boven, [p.min[0], p.max[0]], [p.min[2], p.max[2]]);
    const m = [(p.min[0] + p.max[0]) / 2, (p.min[2] + p.max[2]) / 2];
    const stuk = onderkant.find((z) => z.min[0] <= m[0]! && z.max[0] >= m[0]! && z.min[2] <= m[1]! && z.max[2] >= m[1]!) ?? onderkant[0]!;
    const index = zijvlakMet(stuk, [0, 1, 0]);
    return index === undefined ? [] : [{ blok: stuk.id, index, punten }];
  });
  b.doel = vlakken;
  // (de maten bij het voetje rechts vooraan: de twee randen die de lezer ziet)
  const voorste = [...plekken].sort((p, q) => q.max[0] + q.max[2] - p.max[0] - p.max[2])[0]!;
  const p0: Vec3 = [voorste.max[0], boven, voorste.max[2]];
  b.maten.push({ van: p0, naar: [h.max[0] - ox, boven, p0[2]], waarde: hoek, naam: "m", hoofd: true }, { van: p0, naar: [p0[0], boven, h.max[2] - oz], waarde: hoek, naam: "m" });
  b.omgedraaid = true;
  // c. de voetjes erop drukken
  const begin = verplaats(voetjes, [0, VER, 0]);
  const e = uit.voeg({ soort: "plaatsen", zin: zin("beeld.voetjesDrukken", {}, { actie: lid }), noemt: [lid], delen: [...delenVan(rest, (z) => (onderkant.includes(z) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")], symbolen: [{ soort: "aandrukken" }, ...drogen(c)] });
  e.actieNaam = { sleutel: "rolkort.voetje" };
  e.lijm = b.lijm;
  e.doel = vlakken;
  e.omgedraaid = true;
  e.beweging = { actie: voetjes.map((z) => z.id), richting: [0, -1, 0], afstand: VER, begin: middenVan(begin), eind: middenVan(voetjes) };
  for (const l of per) {
    const p = middenVan(l);
    const q: Vec3 = [p[0], omhulling(l).min[1] + VER, p[2]];
    e.pijlen.push({ soort: "recht", van: q, naar: plus(q, [0, -1, 0]), vast: "begin" });
  }
  // d. terugdraaien: de doos staat op haar voetjes. V619: van boven vallen zij (10 naar binnen) achter de wanden: de zin zegt dat
  const terug = uit.voeg({ soort: "omdraaien", zin: zin("beeld.voetjesTerug", {}, { actie: naam }), noemt: [naam], delen: delenVan(dicht, () => "actie"), symbolen: [{ soort: "omdraaien" }] });
  boog(terug, dicht);
  return uit.lijst;
  // (HM7 a: de voetjes wachten rechts naast de doos, op een rij)
  function naast(delen: Blok3D[]): Blok3D[] {
    const k = omhulling(delen);
    return s.plakt!.exemplaren.flatMap((e, i) => {
      const l = dicht.filter((b) => e.blokken.includes(b.id));
      const o = omhulling(l);
      return verplaats(l, [k.max[0] + 20 - o.min[0], k.min[1] - o.min[1], k.max[2] - (i + 1) * 2 * plan.zijde - o.min[2]]);
    });
  }
  function boog(x: Beeld, delen: Blok3D[]) {
    const k = omhulling(delen);
    const m = middenVan(delen);
    x.pijlen.push({ soort: "draai", van: [m[0], k.max[1] + 2, k.min[2]], naar: [m[0], k.min[1] + 0.3 * (k.max[1] - k.min[1]), k.max[2] + 2], tekst: "180°" });
  }
}

/** SI2, V607: de strook om een blokje: plat insmeren, om de vier zijden wikkelen, het eind over het begin. */
export function strookBeelden(c: ReceptContext, uit: Beelden, blokken: Blok3D[]): Beeld[] {
  const plan = c.r.modulair!.voetjes!;
  const materiaal = c.materiaalVan("bak.buiten", c.stap.nummer)!;
  const h = omhulling(blokken);
  const l = voetjeStrook(plan).lengte;
  const doel = blokken.map((b) => b.id);
  const m = middenVan(blokken);
  const z0 = h.max[2] + 8;
  const plat: BeeldPapier = { id: "voetjeStrook:plat", punten: [[m[0] - l / 2, 0.1, z0 + plan.hoogte], [m[0] + l / 2, 0.1, z0 + plan.hoogte], [m[0] + l / 2, 0.1, z0], [m[0] - l / 2, 0.1, z0]], materiaal, actie: true, lijm: true, lijmkant: [0, 1, 0], rol: "strook", doel, doelEen: true };
  uit.voeg({ soort: "lijmen", zin: zin("beeld.voetjeStrookLijm", { l: g(l), h: g(plan.hoogte) }), noemt: ["rolkort.strook"], delen: delenVan(blokken, () => "rest"), papier: [plat], symbolen: [{ soort: "lijm" }] });
  const e = 0.2;
  const [x0, x1, y0, y1, za, zb] = [h.min[0] - e, h.max[0] + e, h.min[1], h.max[1], h.min[2] - e, h.max[2] + e];
  const wand = (id: string, a: [number, number], b: [number, number], n: Vec3, voor: boolean, rol?: string): BeeldPapier => ({ id: `voetjeStrook:${id}`, punten: [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], materiaal, ...(voor ? { actie: true } : {}), lijmkant: n, ...(rol ? { rol } : {}), doel, doelEen: true });
  uit.voeg({
    soort: "aandrukken",
    zin: zin("beeld.voetjeStrookOm", { o: g(OVERLAP) }),
    noemt: ["rolkort.strook"],
    delen: delenVan(blokken, () => "gastheer"),
    papier: [wand("achter", [x1, za], [x0, za], [0, 0, 1], false), wand("links", [x0, za], [x0, zb], [1, 0, 0], false), wand("voor", [x0, zb], [x1, zb], [0, 0, -1], true, "strook"), wand("rechts", [x1, zb], [x1, za], [-1, 0, 0], true)],
    pijlen: [{ soort: "boog", van: [x0 - 4, m[1], zb + 6], naar: [x1 + 4, m[1], za], via: [x1 + 6, m[1], zb + 6] }],
    symbolen: [{ soort: "aandrukken" }],
  });
  return uit.lijst;
}

/** SI1, V608: de vulling: een dunne laag lijm op de plaat waar zij komt, dan de vulling erop, zonder drukken. */
export function vullingBeelden(uit: Beelden, actie: Blok3D[], rest: Blok3D[]): Beeld[] {
  const vulling = actie[0]!;
  // (de plaat onder de vulling; een plaat met een uitsparing bestaat uit stukken)
  const plaat = rest.filter((b) => b.materiaal === "karton" && Math.abs(b.max[1] - vulling.min[1]) < 0.5 && b.min[0] < vulling.max[0] && b.max[0] > vulling.min[0] && b.min[2] < vulling.max[2] && b.max[2] > vulling.min[2]);
  const code = plaat[0]?.code ?? "";
  const h = omhulling(plaat);
  const y = h.max[1];
  const randen = [
    { w: vulling.min[0] - h.min[0], van: [h.min[0], y, (vulling.min[2] + vulling.max[2]) / 2] as Vec3, naar: [vulling.min[0], y, (vulling.min[2] + vulling.max[2]) / 2] as Vec3 },
    { w: h.max[0] - vulling.max[0], van: [vulling.max[0], y, (vulling.min[2] + vulling.max[2]) / 2] as Vec3, naar: [h.max[0], y, (vulling.min[2] + vulling.max[2]) / 2] as Vec3 },
    { w: vulling.min[2] - h.min[2], van: [(vulling.min[0] + vulling.max[0]) / 2, y, h.min[2]] as Vec3, naar: [(vulling.min[0] + vulling.max[0]) / 2, y, vulling.min[2]] as Vec3 },
    { w: h.max[2] - vulling.max[2], van: [(vulling.min[0] + vulling.max[0]) / 2, y, vulling.max[2]] as Vec3, naar: [(vulling.min[0] + vulling.max[0]) / 2, y, h.max[2]] as Vec3 },
  ];
  const vrij = randen.filter((r) => Math.abs(r.w - VULLING.rand) < 0.05);
  const scharnier = randen.find((r) => Math.abs(r.w - VULLING.scharnier) < 0.05);
  const vlakken = plaat.flatMap((b) => { const index = zijvlakMet(b, [0, 1, 0]); return index === undefined ? [] : [{ blok: b.id, index }]; });
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin(scharnier ? "beeld.vullingLijmKlep" : "beeld.vullingLijm", { code, a: g(VULLING.rand), ...(scharnier ? { b: g(VULLING.scharnier) } : {}) }),
    noemt: [code],
    delen: delenVan(rest, (z) => (plaat.includes(z) ? "actie" : "rest")),
    symbolen: [{ soort: "lijm" }],
  });
  a.lijm = vlakken.map((v) => ({ ...v, punten: rechthoek(1, y, [vulling.min[0], vulling.max[0]], [vulling.min[2], vulling.max[2]]) })).slice(0, 1);
  a.doel = vlakken;
  const eerste = vrij.at(-1);
  if (eerste) a.maten.push({ van: eerste.van, naar: eerste.naar, waarde: VULLING.rand, naam: "a", hoofd: true });
  if (scharnier) a.maten.push({ van: scharnier.van, naar: scharnier.naar, waarde: VULLING.scharnier, naam: "b", toon: true }); // (V636 (2): de 10 mm van het scharnier stond alleen in de zin)
  const hoog = 20;
  const b = uit.voeg({
    soort: "plaatsen",
    zin: zin("beeld.vullingLeggen"),
    noemt: ["rolkort.vulling"],
    delen: [...delenVan(rest, (z) => (plaat.includes(z) ? "gastheer" : "rest")), ...delenVan(verplaats(actie, [0, hoog, 0]), () => "actie")],
  });
  b.actieNaam = { sleutel: "rolkort.vulling" };
  b.doel = vlakken;
  const m = middenVan([vulling]);
  b.pijlen.push({ soort: "recht", van: [m[0], m[1] + hoog, m[2]], naar: m, vast: "eind" });
  b.richtlijnen.push(...richtlijnen(verplaats(actie, [0, hoog, 0]), actie, [0, -1, 0]));
  return uit.lijst;
}
