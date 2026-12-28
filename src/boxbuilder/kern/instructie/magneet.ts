// H28, MG10 (vanaf 0.8.5; bouwplan 0.8.5, MM8): het recept van de magneetsluiting. Een stap van de soort `sluiting`
// (H20, fase 2: MG8), één handeling per beeld: (a) de inkepingen aftekenen · (b) de omtrek insnijden en de lagen
// wegpellen · (c) een stip op de pool die naar buiten wijst · (d) de magneet vlak in de voorwand · (e) de tweede
// magneet op de eerste, met een stip · (f) de tweede magneet in de voorklep · (g) de proef vóór het bekleden. Bij
// magneet + staalplaatje (MG3) vervallen (c) en (e). De voorklep is in deze stap nog een losse plaat: zij ligt plat
// vóór de voorwand, de binnenkant boven, de vrije rand tegen de voet van de wand. Geen DOM.
import { herzien } from "../herzien";
import { inkepingVan, magneetBlokken } from "../bouwstenen/magneet";
import { stapBlokken } from "../handleiding";
import { standVan } from "../stand";
import { omhulling, prismaBlok, transformeer, vlakAssen, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import { vlakkenVan } from "../zicht";
import type { Beeld, BeeldDeel, BeeldMaat, BeeldPijl, DeelRol, Materiaal, Richtlijn, Tekst } from "./handeling";
import { dot, maal, middenVan, min, plus, verplaats, voorPunt } from "./geometrie";
import { Beelden, delenVan, g, naamOpTekening, zijvlakMet, zin, type ReceptContext } from "./recept";

/** HM5: de afstand van het begin van een beweging tot de plaats (een magneet is klein: de kleinste afstand). */
export const AFSTAND = 15;
/** Een magneet die vlak in het bord ligt, is 0,05 hoger getekend: zo ligt zijn vlak vóór het vlak van het bord (TV2). */
export const ZICHT = 0.05;
/**
 * Blinde lezer 0.8.6, B-3 (bouwplan 0.8.7, V177, voorlopig): bij (f) ligt de magneet boven zijn lijm; op 15 (HM5) dekt
 * hij in het aanzicht van boven de lijm af. Daarom begint hij hoger: 25, zodat de lijm eronder vrij ligt.
 */
export const AFSTAND_LIJM = 15;
/** De stip op een pool: 3 mm doorsnee. */
const STIP = 3;
/** V946: zover steekt een hartlijn buiten de inkeping uit. */
const HART_UIT = 3;
/** N38 (kleur = materiaal), BC13 (ΔE ≥ 12 van karton): de magneet staalgrijs, het staalplaatje donkerder, de stip donker. */
// MF3 (0.9.0): de strook magneetfolie donker (zwartbruin, zoals de folie zelf); het merk erop licht
const KLEUR = { magneet: "#8d99a6", staal: "#66727f", stip: "#1c1c1c", inkeping: "#9a917f", folie: "#4a4541", merk: "#ffe066" } as const;

const r1 = (n: number) => Math.round(n * 10) / 10 + 0;

/** Een magneet, staalplaatje of stip als deel van een beeld, in zijn eigen kleur. */
export function deel(b: Blok3D, rol: DeelRol, stap: number): BeeldDeel {
  const kleur = b.code === "stip" ? KLEUR.stip : b.code === "staal" ? KLEUR.staal : b.code === "inkeping" ? KLEUR.inkeping : b.code === "magneetfolie" ? KLEUR.folie : b.code === "merk" ? KLEUR.merk : KLEUR.magneet;
  const materiaal: Materiaal = { soort: "papier", rol: "magneet", kleur, vlak: "", stap };
  return { blok: b, rol, bekleed: vlakkenVan(b).map((v) => ({ index: v.index, materiaal })) };
}

/** De stip op het vlak van een blok aan de +kant van as `as` (1 = boven, 2 = voor); `onder`: op het vlak aan de −kant (V920). */
export function stipOp(b: Blok3D, as: 1 | 2, onder = false): Blok3D {
  const c = middenVan([b]);
  const [u, v] = as === 1 ? [c[0], c[2]] : [c[0], c[1]];
  const rond = Array.from({ length: 12 }, (_, k) => [u + (STIP / 2) * Math.cos((k * Math.PI) / 6), v + (STIP / 2) * Math.sin((k * Math.PI) / 6)] as [number, number]);
  return { ...prismaBlok(`${b.id}-stip`, "stip", "magneet", as, rond, onder ? b.min[as] - ZICHT : b.max[as], onder ? b.min[as] : b.max[as] + ZICHT), materiaal: "papier" };
}

/**
 * HS27a (bouwplan 0.8.8, blinde lezer H-3; V234): een ingesneden inkeping blijft te zien tot de magneet erin ligt: de bodem
 * (de weggepelde lagen) donkerder, als dun vlak op de plaat, met de omtrek van de richtlijnen. Geen karton (geen code).
 * `normaal` langs een as (de voorkant van een wand, de bovenkant van een klep).
 */
export function inkepingBlok(id: string, omtrekLijnen: Richtlijn[], normaal: Vec3): Blok3D {
  const as = ([0, 1, 2] as const).find((i) => Math.abs(normaal[i]) > 0.999)!;
  const [a, b] = vlakAssen(as);
  const vlak = omtrekLijnen[0]!.van[as];
  const pts = omtrekLijnen.map((r) => [r.van[a], r.van[b]] as [number, number]);
  const z = vlak + Math.sign(normaal[as]) * ZICHT;
  return { ...prismaBlok(id, "inkeping", "magneet", as, pts, Math.min(vlak, z), Math.max(vlak, z)), materiaal: "papier" };
}

/** Het zijvlak van een blok met normaal `n` (de punten in de wereld). */
export function vlakVan(b: Blok3D, n: Vec3): Vec3[] {
  return vlakkenVan(b).find((v) => dot(v.normaal, n) > 0.999)?.punten ?? [];
}

/** De omtrek van een inkeping op een vlak: een rechthoek l × b (langs u en v) of een cirkel (12 lijnen). */
export function omtrek(midden: Vec3, u: Vec3, v: Vec3, l: number, b: number, rond: boolean): Richtlijn[] {
  const punt = (a: number, c: number): Vec3 => plus(midden, plus(maal(u, a), maal(v, c)));
  const p = rond
    ? Array.from({ length: 12 }, (_, k) => punt((l / 2) * Math.cos((k * Math.PI) / 6), (l / 2) * Math.sin((k * Math.PI) / 6)))
    : [punt(-l / 2, -b / 2), punt(l / 2, -b / 2), punt(l / 2, b / 2), punt(-l / 2, b / 2)];
  return p.map((van, i) => ({ van, naar: p[(i + 1) % p.length]! }));
}

/** Een pijl die op een punt eindigt, uit de richting `van`. */
const pijlNaar = (p: Vec3, van: Vec3): BeeldPijl => ({ soort: "recht", van: plus(p, van), naar: p, vast: "eind" });

/** MG5: de maten van een inkeping in de voorwand met het midden `p`: lang en breed, of de middellijn van een ronde. */
const inkepingMaten = (p: Vec3, ink: { l: number; b: number; rond?: boolean }, voor: number): BeeldMaat[] => {
  if (ink.rond) return [{ van: [p[0] - ink.l / 2, p[1], voor], naar: [p[0] + ink.l / 2, p[1], voor], waarde: r1(ink.l), naam: "l", opzij: [0, 1, 0] }];
  const hoek: Vec3 = [p[0] + ink.l / 2, p[1] + ink.b / 2, voor];
  return [
    { van: [p[0] - ink.l / 2, p[1] + ink.b / 2, voor], naar: hoek, waarde: r1(ink.l), naam: "l", opzij: [0, 1, 0] },
    { van: [p[0] + ink.l / 2, p[1] - ink.b / 2, voor], naar: hoek, waarde: r1(ink.b), naam: "b", opzij: [1, 0, 0] },
  ];
};

/** H28, MG10: de beelden van de magneetstap. */
export function magneetStap(c: ReceptContext): Beeld[] {
  const m = c.r.magneet;
  if (!m) return [];
  // H28.13, MF3 (0.9.0): magneetfolie heeft geen inkeping en een eigen recept
  if (m.paar === "folie") return folieStap(c);
  const stap = c.stap.nummer;
  const uit = new Beelden(c, `${c.stap.onderdeel ?? c.stap.id}.magneet`);
  // het onderdeel met de voorwand, op de tafel (zoals elke stap van een onderdeel)
  const werk = stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, { onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle });
  const wand = werk.find((b) => b.id === m.wand);
  const wand0 = c.alle.find((b) => b.id === m.wand);
  const klep0 = c.alle.find((b) => b.id === m.klep);
  const alle = magneetBlokken({ magneet: m, blokken: c.alle });
  const inWand0 = alle.filter((b) => b.volgt === m.wand);
  const inKlep0 = alle.filter((b) => b.volgt === m.klep);
  if (!wand || !wand0 || !klep0 || wand.vorm || klep0.vorm || inWand0.length === 0 || inWand0.length !== inKlep0.length) throw new Error(`H28, MG10: de voorwand ${m.wand}, de voorklep ${m.klep} of een magneet ontbreekt (${c.stap.id})`);
  // MG5a: de magneet ligt aan de buitenkant van de voorwand: de voorkant (+z) van de doos
  const n: Vec3 = [0, 0, 1];
  const op: Vec3 = [0, 1, 0];
  const d = min(wand.min, wand0.min);
  const tafel = omhulling(werk).min[1];
  const voor = wand.max[2];
  // O-097-10 (0.9.7, stap C2; V811): is de voorwand één plaat in bolle stukken (V386), dan is de hele plaat de voorwand:
  // alle stukken hebben de rol, en de maten beginnen op de rand en de middenlijn van de hele plaat
  const plaat = wand.stuk === undefined ? [wand] : werk.filter((b) => b.stuk === wand.stuk);
  const plaatIds = new Set(plaat.map((b) => b.id));
  const rand = plaat.length > 1 ? omhulling(plaat) : wand;
  /** Het stuk van de voorwand waar het midden van deze magneet op ligt. */
  const stukVan = (z: Blok3D): string => plaat.find((b) => [0, 1].every((i) => middenVan([z])[i]! >= b.min[i]! - 1e-6 && middenVan([z])[i]! <= b.max[i]! + 1e-6))?.id ?? m.wand;
  const wandVlak = zijvlakMet(wand, n);
  // de voorklep plat vóór de voorwand: een kwartslag om de x-as (y → z, z → −y), de binnenkant boven, de vrije rand
  // tegen de voet van de wand
  const M: Mat = [1, 0, 0, d[0], 0, 0, -1, klep0.max[2] + tafel, 0, 1, 0, voor - klep0.min[1]];
  const klepPlat = transformeer(klep0, M);
  const klepVlak = zijvlakMet(klepPlat, op);
  if (wandVlak === undefined || klepVlak === undefined) throw new Error(`H28, MG10: geen vlak voor de inkeping (${c.stap.id})`);
  // de magneten op hun plaats (vlak met het bord), en zoals de tekening ze toont (0,05 hoger)
  const inWand = verplaats(inWand0, d);
  const inWandZ = verplaats(inWand, maal(n, ZICHT));
  const inKlep = inKlep0.map((b) => transformeer(b, M));
  const inKlepZ = verplaats(inKlep, maal(op, ZICHT));
  const staal = m.paar === "staal";
  const paren = inWand.length;
  const wandNaam = naamOpTekening(c.alle, m.wand);
  const klepNaam = naamOpTekening(c.alle, m.klep);
  const namen = { wand: wandNaam, klep: klepNaam };

  // de inkepingen: het midden op het vlak van de plaat, met de omtrek (MG5: de magneet + 0,5)
  // (MF1: folie heeft geen inkeping en komt hier niet: `folieStap`)
  const ink = m.inkeping ?? inkepingVan(m);
  const inkKlep = inkepingVan({ ...(m.staal ?? { l: m.l, b: m.b, d: m.d }), vorm: m.vorm });
  const opWand = inWand.map((b): Vec3 => [middenVan([b])[0], middenVan([b])[1], voor]);
  const opKlep = inKlep.map((b): Vec3 => [middenVan([b])[0], klepPlat.max[1], middenVan([b])[2]]);
  const lijnen: Richtlijn[] = [
    ...opWand.flatMap((p) => omtrek(p, [1, 0, 0], op, ink.l, ink.b, !!ink.rond)),
    ...opKlep.flatMap((p) => omtrek(p, [1, 0, 0], n, inkKlep.l, inkKlep.b, !!inkKlep.rond)),
  ];
  const platen = (wandRol: DeelRol, klepRol: DeelRol): BeeldDeel[] => [...delenVan(werk, (z) => (plaatIds.has(z.id) ? wandRol : "rest")), ...delenVan([klepPlat], () => klepRol)];
  // HS27a (bouwplan 0.8.8): de ingesneden inkepingen, te zien tot de magneet erin ligt (met lijm: dan toont de lijm de plaats)
  const inkWand = opWand.map((p, i) => inkepingBlok(`${m.wand}-inkeping${i}`, omtrek(p, [1, 0, 0], op, ink.l, ink.b, !!ink.rond), n));
  const inkKlepB = opKlep.map((p, i) => inkepingBlok(`${m.klep}-inkeping${i}`, omtrek(p, [1, 0, 0], n, inkKlep.l, inkKlep.b, !!inkKlep.rond), op));

  // a. aftekenen (MG9, MG10): langs de lengte vanaf de middenlijn, in de hoogte vanaf de onderrand (voorwand) of de
  // vrije rand (voorklep)
  const xm = (rand.min[0] + rand.max[0]) / 2;
  const maten: BeeldMaat[] = [];
  const uitMidden: number[] = [];
  opWand.forEach((p) => {
    const w = r1(Math.abs(p[0] - xm));
    if (!uitMidden.includes(w)) uitMidden.push(w);
    if (w > 0) maten.push({ van: [xm, p[1], voor], naar: p, waarde: w, naam: "midden", opzij: op });
  });
  // HS23, V212 (bouwplan 0.8.8): de maat uit het midden begint op de middenlijn van de wand; de klep krijgt de zijne
  // (dezelfde afstand uit het midden, MG9)
  const xk = (klepPlat.min[0] + klepPlat.max[0]) / 2;
  const middenlijnen: Richtlijn[] = uitMidden.some((w) => w > 0) ? [{ van: [xm, rand.min[1], voor], naar: [xm, rand.max[1], voor] }, { van: [xk, klepPlat.max[1], klepPlat.min[2]], naar: [xk, klepPlat.max[1], klepPlat.max[2]] }] : [];
  // G2-3, HS23 (0.9.7, stap G; V946; zoals V923): een kort hartkruis (streep-punt) door elke inkeping: de maten lopen tot haar hart
  const kruis = (p: Vec3, v: Vec3, l: number, br: number): Richtlijn[] => [{ van: plus(p, [-l / 2 - HART_UIT, 0, 0]), naar: plus(p, [l / 2 + HART_UIT, 0, 0]) }, { van: plus(p, maal(v, -br / 2 - HART_UIT)), naar: plus(p, maal(v, br / 2 + HART_UIT)) }];
  if (herzien(c.r)) middenlijnen.push(...opWand.flatMap((p) => kruis(p, op, ink.l, ink.b)), ...opKlep.flatMap((p) => kruis(p, n, inkKlep.l, inkKlep.b)));
  const hoogWand: number[] = [];
  opWand.forEach((p) => {
    const w = r1(p[1] - rand.min[1]);
    if (hoogWand.includes(w)) return;
    hoogWand.push(w);
    maten.push({ van: [p[0], rand.min[1], voor], naar: p, waarde: w, naam: "hoog", ...(hoogWand.length === 1 ? { hoofd: true } : {}), opzij: [-1, 0, 0] });
  });
  const hoogKlep: number[] = [];
  opKlep.forEach((p) => {
    const w = r1(p[2] - klepPlat.min[2]);
    if (hoogKlep.includes(w)) return;
    hoogKlep.push(w);
    maten.push({ van: [p[0], p[1], klepPlat.min[2]], naar: p, waarde: w, naam: "hoog", opzij: [1, 0, 0] });
  });
  // SH3b, V925 (0.9.7, stap G, blinde lezer G-12): de grootte van de inkeping (MG5) staat al bij het aftekenen, in de loep; de zin noemt
  // de inkeping, en die van het snijden haar maat
  // (V946: staan beide inkepingen in de loep en zijn zij gelijk, dan staat de breedte op die van de klep: twee getallen naast één vierkant
  // bedekten het)
  if (herzien(c.r)) {
    const [l, b] = inkepingMaten(opWand[0]!, ink, voor).map((x) => ({ ...x, naam: "inkeping" }));
    const k = opKlep[0]!;
    const bijElkaar = hoogKlep[0]! <= 2 * inkKlep.b && inkKlep.l === ink.l && inkKlep.b === ink.b;
    maten.push(l!, ...(b ? [bijElkaar ? { ...b, van: plus(k, [-ink.l / 2, 0, -ink.b / 2]), naar: plus(k, [-ink.l / 2, 0, ink.b / 2]), opzij: [-1, 0, 0] as Vec3 } : b] : []));
  }
  const naast = uitMidden.filter((w) => w > 0);
  const hoogte = { yw: hoogWand.map(g).join(", "), yk: hoogKlep.map(g).join(", ") };
  const enkel = hoogWand.length === 1 && hoogKlep.length === 1;
  const zinA: Tekst =
    enkel && naast.length === 1 && uitMidden.length === 1 ? zin("beeld.magneetAftekenen", { ...namen, x: g(naast[0]!), ...hoogte })
    : enkel && naast.length === 0 ? zin("beeld.magneetAftekenenMidden", { ...namen, ...hoogte })
    : enkel && naast.length === 1 ? zin("beeld.magneetAftekenenDrie", { ...namen, x: g(naast[0]!), ...hoogte })
    : zin("beeld.magneetAftekenenBeeld", namen);
  // blinde lezer 0.8.6, B-1 (bouwplan 0.8.7, stap H): aftekenen is merken: ook het symbool "merk"
  const a = uit.voeg({ soort: "controleren", zin: zinA, noemt: [wandNaam, klepNaam], delen: platen("actie", "actie"), symbolen: [{ soort: "merk" }, { soort: "meetNa" }] });
  a.richtlijnen = lijnen;
  a.maten = maten;
  if (middenlijnen.length) a.middenlijnen = middenlijnen;
  // V946: de eerste inkeping van de voorwand en die van de klep ertegenover staan heel in de loep, met de rand waar hun hoogte begint
  if (herzien(c.r)) {
    const bij = [...opKlep].sort((p, q) => Math.abs(p[0] - opWand[0]![0]) - Math.abs(q[0] - opWand[0]![0]))[0]!;
    a.loepHeel = [...omtrek(opWand[0]!, [1, 0, 0], op, ink.l, ink.b, !!ink.rond), ...omtrek(bij, [1, 0, 0], n, inkKlep.l, inkKlep.b, !!inkKlep.rond)].map((r) => r.van);
  }

  // b. de omtrek insnijden en de lagen wegpellen tot de diepte van de magneet (MG5)
  const maat = { l: g(ink.l), b: g(ink.b), d: g(ink.diepte), ls: g(inkKlep.l), bs: g(inkKlep.b) };
  const sleutelB = `beeld.magneetSnijden${staal ? "Staal" : ""}${ink.rond ? "Rond" : ""}`;
  const b = uit.voeg({ soort: "snijden", zin: zin(sleutelB, { ...namen, ...maat }), noemt: [wandNaam, klepNaam], delen: platen("actie", "actie"), symbolen: [{ soort: "snijden" }, ...(paren > 1 || !staal ? [{ soort: "herhaal" as const, tekst: `× ${2 * paren}` }] : [])] });
  b.richtlijnen = lijnen;
  const p0 = opWand[0]!;
  b.maten.push(...inkepingMaten(p0, ink, voor).map((x, i) => (i === 0 ? { ...x, hoofd: true } : x)));

  // c. een stip op de pool die naar buiten wijst: de magneten liggen los op de tafel, vóór de voorklep
  const stipsWand = staal ? [] : inWandZ.map((z) => stipOp(z, 2));
  if (!staal) {
    const zLos = klepPlat.max[2] + AFSTAND + Math.max(m.l, m.b) / 2;
    const los = inWand.map((z) => transformeer(z, [1, 0, 0, 0, 0, 0, 1, tafel - z.min[2], 0, -1, 0, zLos + (z.min[1] + z.max[1]) / 2]));
    const stips = los.map((z) => stipOp(z, 1));
    // bouwplan 0.8.6, MH9 (blinde lezer, punt 4): een stip zetten is merken met potlood, geen plaatsen: het symbool
    // "merk" en geen pijl (een pijl leest als "leg hier iets neer")
    const cc = uit.voeg({ soort: "controleren", zin: zin("beeld.magneetStip", namen), noemt: ["magneet"], delen: [...platen("rest", "rest"), ...[...inkWand, ...inkKlepB].map((z) => deel(z, "rest", stap)), ...los.map((z) => deel(z, "actie", stap)), ...stips.map((z) => deel(z, "actie", stap))], symbolen: [{ soort: "merk" }] });
    cc.actieNaam = { sleutel: "rolkort.magneet" };
    cc.loepDelen = [los[0]!.id, stips[0]!.id];
  }

  // d. de magneet vlak in de voorwand, met lijm in de inkeping (MG5a: aan de buitenkant)
  {
    const eind = [...inWandZ, ...stipsWand];
    const begin = verplaats(eind, maal(n, AFSTAND));
    const dd = uit.voeg({ soort: "plaatsen", zin: zin(staal ? "beeld.magneetLijmenStaal" : "beeld.magneetLijmen", namen), noemt: ["magneet"], delen: [...platen("gastheer", "rest"), ...inkKlepB.map((z) => deel(z, "rest", stap)), ...begin.map((z) => deel(z, "actie", stap))], symbolen: [{ soort: "lijm" }] });
    dd.lijm = inWand.map((z) => ({ blok: stukVan(z), index: wandVlak, punten: vlakVan(z, n) }));
    dd.beweging = { actie: eind.map((z) => z.id), richting: maal(n, -1), afstand: AFSTAND, begin: middenVan(begin), eind: middenVan(eind) };
    dd.pijlen = begin.slice(0, paren).map((z) => {
      const vp = voorPunt([z], maal(n, -1));
      return { soort: "recht", van: vp, naar: plus(vp, maal(n, -1)), vast: "begin" };
    });
    dd.actieNaam = { sleutel: "rolkort.magneet" };
    dd.loepDelen = [begin[0]!.id, ...(stipsWand[0] ? [stipsWand[0].id] : [])];
  }

  // e. de tweede magneet op de eerste (hij zoekt zelf zijn pool), met een stip op de kant die naar buiten wijst
  if (!staal) {
    const tweede = inWand.map((z, i) => ({ ...verplaats([z], maal(n, m.d))[0]!, id: inKlep0[i]!.id }));
    const stips = tweede.map((z) => stipOp(z, 2));
    // blinde lezer 0.8.6, B-2: de stip is merken: het symbool "merk"
    const ee = uit.voeg({ soort: "plaatsen", zin: zin("beeld.magneetTweede", namen), noemt: ["magneet"], delen: [...platen("rest", "rest"), ...inkKlepB.map((z) => deel(z, "rest", stap)), ...inWandZ.map((z) => deel(z, "rest", stap)), ...tweede.map((z) => deel(z, "actie", stap)), ...stips.map((z) => deel(z, "actie", stap))], symbolen: [{ soort: "merk" }] });
    ee.pijlen = stips.map((z) => pijlNaar([middenVan([z])[0], middenVan([z])[1], z.max[2]], n));
    ee.actieNaam = { sleutel: "rolkort.magneetTwee" };
    ee.loepDelen = [tweede[0]!.id, stips[0]!.id];
  }

  // f. de tweede magneet (of het staalplaatje, MG3) vlak in de voorklep, aan de binnenkant (MG5a); de stip naar beneden
  {
    const begin = verplaats(inKlepZ, maal(op, AFSTAND_LIJM));
    // HT2 b, MG11, V920 (0.9.7, stap G, blinde lezer G-2): de stip van de losse magneet zit onder: een gestreepte stip op zijn onderkant,
    // met het label. De stip op de magneet in de voorwand staat niet in dit beeld: het label stond daarbij, boven de losse magneet,
    // en de lezer legde hem met de stip boven. Zo gelijmd stoten de magneten elkaar af
    const stipOnder = herzien(c.r) && !staal;
    const stips = stipOnder ? begin.map((z) => stipOp(z, 1, true)) : [];
    const ff = uit.voeg({
      soort: "plaatsen",
      zin: zin(staal ? "beeld.magneetKlepStaal" : "beeld.magneetKlep", namen),
      noemt: [staal ? "staalplaatje" : "magneet"],
      delen: [...platen("rest", "gastheer"), ...inWandZ.map((z) => deel(z, "rest", stap)), ...(stipOnder ? [] : stipsWand).map((z) => deel(z, "rest", stap)), ...begin.map((z) => deel(z, "actie", stap)), ...stips.map((z) => deel(z, "actie", stap))],
      symbolen: [{ soort: "lijm" }],
    });
    ff.lijm = inKlep.map((z) => ({ blok: m.klep, index: klepVlak, punten: vlakVan(z, op) }));
    ff.beweging = { actie: [...inKlepZ, ...stips].map((z) => z.id), richting: maal(op, -1), afstand: AFSTAND_LIJM, begin: middenVan(begin), eind: middenVan(inKlepZ) };
    ff.pijlen = begin.map((z) => {
      const vp = voorPunt([z], maal(op, -1));
      return { soort: "recht", van: vp, naar: plus(vp, maal(op, -1)), vast: "begin" };
    });
    ff.actieNaam = { sleutel: staal ? "rolkort.staalplaatje" : "rolkort.magneetTwee" };
    ff.loepDelen = [begin[0]!.id];
    // blinde lezer 0.8.6, B-3: de lijm in de voorklep staat mee in de loep
    ff.loepPunten = ff.lijm[0]!.punten;
  }

  // g. de proef vóór het bekleden: de voorklep tegen de voorwand, zoals zij straks hangt (MG2: de dichte stand)
  {
    const recht = verplaats([klep0], [d[0], d[1], voor - klep0.min[2]])[0]!;
    const mid = middenVan([recht]);
    // blinde lezer 0.8.6, B-3: een rechte pijl leest als "verplaatsen": geen pijl. Blinde lezer 0.8.7, K-3 (besluit
    // STOP 3): ook geen symbool "aandrukken": de zin zegt controleren, niet aandrukken
    // HT2 a (bouwplan 0.9, ronde 0.9.0; V245; G22: alleen de kaarten met `herzien`): elk paar heeft het label
    // "magneet" met een korte lijn; de magneet in de voorwand staat daarvoor in het beeld (de voorklep ligt ervoor)
    const nieuw = herzien(c.r);
    const gg = uit.voeg({ soort: "controleren", zin: zin("beeld.magneetProef", namen), noemt: [klepNaam, wandNaam], delen: [...delenVan(werk, () => "rest"), ...(nieuw ? inWandZ.map((z) => deel(z, "rest", stap)) : []), ...delenVan([recht], () => "actie")] });
    void mid;
    if (nieuw) gg.namen = inWandZ.map((z) => ({ blokken: [z.id], rol: "magneet" }));
  }
  return uit.lijst;
}

/** Het merk op een strook folie: een streepje van 6 × 2 op het vlak aan de +kant van as `as`, 10 uit het linkereind. */
function merkOp(b: Blok3D, as: 1 | 2): Blok3D {
  const c = middenVan([b]);
  const u = b.min[0] + 10;
  const v = as === 1 ? c[2] : c[1];
  const pts: [number, number][] = [[u - 3, v - 1], [u + 3, v - 1], [u + 3, v + 1], [u - 3, v + 1]];
  return { ...prismaBlok(`${b.id}-merk`, "merk", "magneet", as, pts, b.max[as], b.max[as] + ZICHT), materiaal: "papier" };
}

/**
 * H28.13, MF3 (bouwplan 0.9, ronde 0.9.0): het recept van de magneetfolie. Onder het papier (vóór het bekleden van de
 * voorwand en de voorklep, MG8), vijf beelden: (a) de strook aftekenen op de voorwand en op de voorklep · (b) strook 1
 * op de voorwand lijmen · (c) strook 2 op strook 1 (zij zoekt zelf haar plaats), met een merk op de kant naar je toe ·
 * (d) strook 2 met het merk naar de plaat op de voorklep lijmen · (e) de proef vóór het bekleden. De voorklep is dan
 * nog een losse plaat: zij ligt plat vóór de voorwand, zoals in `magneetStap`.
 * Op het papier (MF2, zelfklevende folie; ná het bekleden): de bak en de kast zijn klaar maar nog niet aan elkaar. Zes
 * beelden: (a) aftekenen op de voorwand · (b) strook 1 plakken · (c) strook 2 op strook 1, met een merk · (d) aftekenen
 * op de voorklep, de kast plat · (e) strook 2 plakken · (f) de proef: de bak los in de kast, dicht (V259).
 */
export function folieStap(c: ReceptContext): Beeld[] {
  const m = c.r.magneet;
  if (!m) return [];
  const stap = c.stap.nummer;
  const opPapier = m.opPapier === true;
  const groep = `${c.stap.onderdeel ?? c.stap.id}.magneet`;
  const uit = new Beelden(c, groep);
  const ctx = { onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  const werk = stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, ctx);
  const wand = werk.find((b) => b.id === m.wand);
  const wand0 = c.alle.find((b) => b.id === m.wand);
  const klep0 = c.alle.find((b) => b.id === m.klep);
  const alle = magneetBlokken({ magneet: m, blokken: c.alle });
  const opWand0 = alle.find((b) => b.volgt === m.wand);
  const opKlep0 = alle.find((b) => b.volgt === m.klep);
  if (!wand || !wand0 || !klep0 || wand.vorm || klep0.vorm || !opWand0 || !opKlep0) throw new Error(`H28, MF3: de voorwand ${m.wand}, de voorklep ${m.klep} of een strook ontbreekt (${c.stap.id})`);
  const n: Vec3 = [0, 0, 1];
  const op: Vec3 = [0, 1, 0];
  const d = min(wand.min, wand0.min);
  const tafel = omhulling(werk).min[1];
  const voor = wand.max[2];
  const wandVlak = zijvlakMet(wand, n);
  if (wandVlak === undefined) throw new Error(`H28, MF3: geen vlak voor de strook (${c.stap.id})`);
  const wandNaam = naamOpTekening(c.alle, m.wand);
  const klepNaam = naamOpTekening(c.alle, m.klep);
  const namen = { wand: wandNaam, klep: klepNaam };
  const plak = opPapier ? "Plakken" : "";

  // de voorklep plat: onder het papier een losse plaat vóór de voorwand (zoals `magneetStap`); op het papier de hele
  // kast plat (haar eigen tafereel)
  let klepPlat: Blok3D;
  let kast: Blok3D[] = [];
  let M: Mat;
  if (opPapier) {
    const kastDeel = c.onderdelen.find((x) => x.blokken.includes(m.klep));
    if (!kastDeel) throw new Error(`H28, MF3: geen onderdeel met de voorklep ${m.klep} (${c.stap.id})`);
    const bestaat = kastDeel.blokken.filter((id) => c.voor.blokken.has(id));
    kast = stapBlokken(c.r, { soort: "bekleed", onderdeel: kastDeel.id, zichtbaar: bestaat, fase: 7, aanzicht: { omgedraaid: false, stand: {} } }, ctx);
    const k = kast.find((b) => b.id === m.klep);
    // de platte kast: de plaat is gedraaid (een `vorm`), maar haar omhulling is een liggende rechthoek (U8)
    if (!k || k.max[1] - k.min[1] > Math.min(klep0.max[0] - klep0.min[0], klep0.max[1] - klep0.min[1], klep0.max[2] - klep0.min[2]) + 0.01) throw new Error(`H28, MF3: de voorklep ${m.klep} ligt niet plat (${c.stap.id})`);
    klepPlat = k;
    // de strook in de voorklep ligt op de binnenkant (boven), op haar plaats uit de vrije rand: de rand van de klep het
    // verst van de andere platen van de kast
    const midKast = middenVan(kast.filter((b) => b.materiaal === "karton" && b.id !== m.klep));
    const as = Math.abs(k.max[0] - k.min[0] - (klep0.max[0] - klep0.min[0])) < 0.01 ? 2 : 0;
    const langs = as === 2 ? 0 : 2;
    const midK = middenVan([k]);
    const naarBuiten = midK[as] >= midKast[as] ? 1 : -1;
    const vrij = naarBuiten > 0 ? k.max[as] : k.min[as];
    const yk = m.inKlep[0]!.y; // van de vrije rand tot het midden van de strook
    const mid: Vec3 = [0, k.max[1], 0];
    mid[as] = vrij - naarBuiten * yk;
    mid[langs] = (k.min[langs] + k.max[langs]) / 2;
    const half: Vec3 = [0, 0, 0];
    half[as] = m.b / 2;
    half[langs] = m.l / 2;
    M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    void M;
    const strook: Blok3D = { id: opKlep0.id, code: "magneetfolie", groep: "magneet", materiaal: "papier", min: [mid[0] - half[0], k.max[1], mid[2] - half[2]], max: [mid[0] + half[0], k.max[1] + m.d, mid[2] + half[2]], volgt: m.klep } as Blok3D;
    return folieBeelden(c, uit, { m, stap, werk, wand, wandVlak, voor, n, op, d, opWand0, klepPlat, strookKlep: strook, kast, kastDeel: kastDeel.id, klepAs: as, klepLangs: langs, klepVrij: vrij, klepBuiten: naarBuiten, namen, plak, groep, tafel });
  }
  M = [1, 0, 0, d[0], 0, 0, -1, klep0.max[2] + tafel, 0, 1, 0, voor - klep0.min[1]];
  klepPlat = transformeer(klep0, M);
  const strookKlep = transformeer(opKlep0, M);
  return folieBeelden(c, uit, { m, stap, werk, wand, wandVlak, voor, n, op, d, opWand0, klepPlat, strookKlep, kast, klepAs: 2, klepLangs: 0, klepVrij: klepPlat.min[2], klepBuiten: -1, namen, plak, groep, tafel });
}

interface FolieTafereel {
  m: NonNullable<ReceptContext["r"]["magneet"]>;
  stap: number;
  werk: Blok3D[];
  wand: Blok3D;
  wandVlak: number;
  voor: number;
  n: Vec3;
  op: Vec3;
  d: Vec3;
  opWand0: Blok3D;
  klepPlat: Blok3D;
  /** De strook op de binnenkant van de platte voorklep (boven). */
  strookKlep: Blok3D;
  /** Op het papier: de hele kast plat (met de voorklep); anders leeg (de voorklep is een losse plaat bij de bak). */
  kast: Blok3D[];
  /** Op het papier: het onderdeel met de voorklep (BC10: het werkstuk van de beelden met de kast). */
  kastDeel?: string;
  /** De as van de klep haaks op haar vrije rand, de as langs de rand, de vrije rand en de kant waar zij ligt. */
  klepAs: 0 | 2;
  klepLangs: 0 | 2;
  klepVrij: number;
  klepBuiten: 1 | -1;
  namen: { wand: string; klep: string };
  plak: "" | "Plakken";
  groep: string;
  tafel: number;
}

function folieBeelden(c: ReceptContext, uit: Beelden, t: FolieTafereel): Beeld[] {
  const { m, stap, werk, wand, wandVlak, voor, n, op, d, opWand0, klepPlat, strookKlep, kast, namen, plak } = t;
  const los = kast.length === 0; // de voorklep is een losse plaat in het tafereel van de bak
  const kastGroep = los ? {} : { groep: `${t.groep}.kast`, werkstuk: t.kastDeel };
  const klepVlak = zijvlakMet(klepPlat, op);
  if (klepVlak === undefined) throw new Error(`H28, MF3: geen vlak op de voorklep (${c.stap.id})`);
  // de strook op de voorwand, op haar plaats (op het bord), en de strook op de voorklep
  const sWand = verplaats([opWand0], d)[0]!;
  const sKlep = strookKlep;
  const mw = middenVan([sWand]);
  const mk = middenVan([sKlep]);
  const lijnWand = omtrek([mw[0], mw[1], voor], [1, 0, 0], op, m.l, m.b, false);
  const uK: Vec3 = t.klepLangs === 0 ? [1, 0, 0] : [0, 0, 1];
  const vK: Vec3 = t.klepAs === 2 ? [0, 0, 1] : [1, 0, 0];
  const lijnKlep = omtrek([mk[0], klepPlat.max[1], mk[2]], uK, vK, m.l, m.b, false);
  const bakDelen = (wandRol: DeelRol): BeeldDeel[] => delenVan(werk, (z) => (z.id === m.wand ? wandRol : "rest"));
  const klepDelen = (klepRol: DeelRol): BeeldDeel[] => (los ? delenVan([klepPlat], () => klepRol) : delenVan(kast, (z) => (z.id === m.klep ? klepRol : "rest")));
  // de maten: op de voorwand de hoogte van het midden en de afstand van het eind; op de voorklep het midden uit de
  // vrije rand en de afstand van het eind (MF1: 22 en 17)
  const matenWand: BeeldMaat[] = [
    { van: [mw[0], wand.min[1], voor], naar: [mw[0], mw[1], voor], waarde: r1(mw[1] - wand.min[1]), naam: "hoog", hoofd: true, opzij: [-1, 0, 0] },
  ];
  const randPunt = (langs: number): Vec3 => {
    const p: Vec3 = [0, klepPlat.max[1], 0];
    p[t.klepAs] = t.klepVrij;
    p[t.klepLangs] = langs;
    return p;
  };
  const opStrook = (as: number, langs: number): Vec3 => {
    const p: Vec3 = [0, klepPlat.max[1], 0];
    p[t.klepAs] = as;
    p[t.klepLangs] = langs;
    return p;
  };
  const matenKlep: BeeldMaat[] = [
    { van: randPunt(mk[t.klepLangs]), naar: opStrook(mk[t.klepAs], mk[t.klepLangs]), waarde: r1(Math.abs(mk[t.klepAs] - t.klepVrij)), naam: "hoog", ...(los ? {} : { hoofd: true }), opzij: uK },
  ];
  const naamStrook = { sleutel: "rolkort.magneetfolie" };
  const naamTwee = { sleutel: "rolkort.magneetfolieTwee" };

  // a. aftekenen (merken met potlood): op de voorwand en, als de voorklep ernaast ligt, ook op de voorklep
  // de zin noemt de hoogten; de strook ligt midden in de lengte (de middenlijn, zoals HS23), dus even ver van elk eind
  const hoogte = { yw: g(matenWand[0]!.waarde), yk: g(matenKlep[0]!.waarde) };
  const xm = (wand.min[0] + wand.max[0]) / 2;
  const lijnMiddenWand: Richtlijn = { van: [xm, wand.min[1], voor], naar: [xm, wand.max[1], voor] };
  const lk = (klepPlat.min[t.klepLangs] + klepPlat.max[t.klepLangs]) / 2;
  const opKlepRand = (as: number): Vec3 => {
    const p: Vec3 = [0, klepPlat.max[1], 0];
    p[t.klepAs] = as;
    p[t.klepLangs] = lk;
    return p;
  };
  const lijnMiddenKlep: Richtlijn = { van: opKlepRand(klepPlat.min[t.klepAs]), naar: opKlepRand(klepPlat.max[t.klepAs]) };
  const a = uit.voeg({ soort: "controleren", zin: zin(los ? "beeld.folieAftekenen" : "beeld.folieAftekenenWand", { ...namen, ...hoogte }), noemt: los ? [namen.wand, namen.klep] : [namen.wand], delen: [...bakDelen("actie"), ...(los ? klepDelen("actie") : [])], symbolen: [{ soort: "merk" }, { soort: "meetNa" }] });
  a.richtlijnen = [...lijnWand, ...(los ? lijnKlep : [])];
  a.maten = [...matenWand, ...(los ? matenKlep : [])];
  a.middenlijnen = [lijnMiddenWand, ...(los ? [lijnMiddenKlep] : [])];

  // b. strook 1 op de voorwand (lijm, of zelfklevend)
  const sWandZ = verplaats([sWand], maal(n, ZICHT))[0]!;
  {
    const begin = verplaats([sWandZ], maal(n, AFSTAND));
    const b = uit.voeg({ soort: "plaatsen", zin: zin(`beeld.folieLijmen${plak}`, namen), noemt: ["strook"], delen: [...bakDelen("gastheer"), ...(los ? klepDelen("rest") : []), ...begin.map((z) => deel(z, "actie", stap))], symbolen: [{ soort: plak ? "aandrukken" : "lijm" }] });
    if (!plak) b.lijm = [{ blok: m.wand, index: wandVlak, punten: vlakVan(sWand, n) }];
    b.richtlijnen = [...lijnWand, ...(los ? lijnKlep : [])];
    b.beweging = { actie: [sWandZ.id], richting: maal(n, -1), afstand: AFSTAND, begin: middenVan(begin), eind: middenVan([sWandZ]) };
    const vp = voorPunt(begin, maal(n, -1));
    // MF3, V281 (bouwplan 0.9, stap G, tweede lezer; alleen `herzien`): ook deze pijl eindigt op de plaats van de strook
    // (op de afgetekende lijnen op de wand); zij eindigde in het beeld op de bovenrand van de wand ("in de bak leggen")
    const vpEind = plus(vp, maal(n, -AFSTAND));
    b.pijlen = herzien(c.r) ? [{ soort: "recht", van: plus(vpEind, n), naar: vpEind, vast: "eind" }] : [{ soort: "recht", van: vp, naar: plus(vp, maal(n, -1)), vast: "begin" }];
    b.actieNaam = naamStrook;
  }

  // c. strook 2 op strook 1 (zij zoekt zelf haar plaats), met een merk op de kant naar je toe
  {
    const tweede: Blok3D = { ...verplaats([sWandZ], maal(n, m.d))[0]!, id: sKlep.id };
    const merk = merkOp(tweede, 2);
    const cc = uit.voeg({ soort: "plaatsen", zin: zin("beeld.folieTweede", namen), noemt: ["strook"], delen: [...bakDelen("rest"), ...(los ? klepDelen("rest") : []), deel(sWandZ, "rest", stap), deel(tweede, "actie", stap), deel(merk, "actie", stap)], symbolen: [{ soort: "merk" }] });
    if (los) cc.richtlijnen = lijnKlep;
    cc.pijlen = [pijlNaar([middenVan([merk])[0], middenVan([merk])[1], merk.max[2]], n)];
    cc.actieNaam = naamTwee;
    cc.loepDelen = [merk.id];
  }

  // d. (alleen op het papier) aftekenen op de voorklep, de kast plat
  if (!los) {
    const dd = uit.voeg({ ...kastGroep, soort: "controleren", zin: zin("beeld.folieAftekenenKlep", { ...namen, ...hoogte }), noemt: [namen.klep], delen: klepDelen("actie"), symbolen: [{ soort: "merk" }, { soort: "meetNa" }] });
    dd.richtlijnen = lijnKlep;
    dd.maten = matenKlep;
    dd.middenlijnen = [lijnMiddenKlep];
  }

  // d/e. strook 2 op de voorklep, aan de binnenkant, met het merk naar de plaat
  {
    const sKlepZ = verplaats([sKlep], maal(op, ZICHT))[0]!;
    const begin = verplaats([sKlepZ], maal(op, AFSTAND_LIJM));
    const ee = uit.voeg({ ...kastGroep, soort: "plaatsen", zin: zin(`beeld.folieKlep${plak}`, namen), noemt: ["strook"], delen: [...(los ? [...bakDelen("rest"), deel(sWandZ, "rest", stap)] : []), ...klepDelen("gastheer"), ...begin.map((z) => deel(z, "actie", stap))], symbolen: [{ soort: plak ? "aandrukken" : "lijm" }] });
    if (!plak) ee.lijm = [{ blok: m.klep, index: klepVlak, punten: vlakVan(sKlep, op) }];
    ee.richtlijnen = lijnKlep;
    ee.beweging = { actie: [sKlepZ.id], richting: maal(op, -1), afstand: AFSTAND_LIJM, begin: middenVan(begin), eind: middenVan([sKlepZ]) };
    const vp = voorPunt(begin, maal(op, -1));
    // MF3, V281 (bouwplan 0.9, stap G, blinde lezer G-4; alleen `herzien`): de pijl eindigt op de plaats van de strook
    // (de punt op de afgetekende lijnen), niet een vaste lengte verder (zij wees het scharnier naast de klep aan)
    const vpEind = plus(vp, maal(op, -AFSTAND_LIJM));
    ee.pijlen = herzien(c.r) ? [{ soort: "recht", van: plus(vpEind, op), naar: vpEind, vast: "eind" }] : [{ soort: "recht", van: vp, naar: plus(vp, maal(op, -1)), vast: "begin" }];
    ee.actieNaam = naamTwee;
  }

  // e/f. de proef: onder het papier de voorklep tegen de voorwand (MG2: de dichte stand); op het papier de bak los in
  // de kast, dicht
  if (los) {
    const klep0 = c.alle.find((b) => b.id === m.klep)!;
    const recht = verplaats([klep0], [d[0], d[1], voor - klep0.min[2] + 2 * m.d])[0]!;
    uit.voeg({ soort: "controleren", zin: zin("beeld.folieProef", namen), noemt: [namen.klep, namen.wand], delen: [...delenVan(werk, () => "rest"), deel(sWandZ, "rest", stap), ...delenVan([recht], () => "actie")] });
  } else {
    const dicht = standVan(c.r, { open: 0, lades: {}, deksel: 0 }, c.alle).filter((b) => c.voor.blokken.has(b.id) && (b.materiaal === "karton" || b.volgt));
    uit.voeg({ groep: `${t.groep}.proef`, soort: "controleren", zin: zin("beeld.folieProefDicht", namen), noemt: [namen.klep], delen: delenVan(dicht, (z) => (z.id === m.klep ? "actie" : "rest")) });
  }
  return uit.lijst;
}
