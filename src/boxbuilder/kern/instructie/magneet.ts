// H28, MG10 (vanaf 0.8.5; bouwplan 0.8.5, MM8): het recept van de magneetsluiting. Een stap van de soort `sluiting`
// (H20, fase 2: MG8), één handeling per beeld: (a) de inkepingen aftekenen · (b) de omtrek insnijden en de lagen
// wegpellen · (c) een stip op de pool die naar buiten wijst · (d) de magneet vlak in de voorwand · (e) de tweede
// magneet op de eerste, met een stip · (f) de tweede magneet in de voorklep · (g) de proef vóór het bekleden. Bij
// magneet + staalplaatje (MG3) vervallen (c) en (e). De voorklep is in deze stap nog een losse plaat: zij ligt plat
// vóór de voorwand, de binnenkant boven, de vrije rand tegen de voet van de wand. Geen DOM.
import { inkepingVan, magneetBlokken } from "../bouwstenen/magneet";
import { stapBlokken } from "../handleiding";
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
/** N38 (kleur = materiaal), BC13 (ΔE ≥ 12 van karton): de magneet staalgrijs, het staalplaatje donkerder, de stip donker. */
const KLEUR = { magneet: "#8d99a6", staal: "#66727f", stip: "#1c1c1c", inkeping: "#9a917f" } as const;

const r1 = (n: number) => Math.round(n * 10) / 10 + 0;

/** Een magneet, staalplaatje of stip als deel van een beeld, in zijn eigen kleur. */
export function deel(b: Blok3D, rol: DeelRol, stap: number): BeeldDeel {
  const kleur = b.code === "stip" ? KLEUR.stip : b.code === "staal" ? KLEUR.staal : b.code === "inkeping" ? KLEUR.inkeping : KLEUR.magneet;
  const materiaal: Materiaal = { soort: "papier", rol: "magneet", kleur, vlak: "", stap };
  return { blok: b, rol, bekleed: vlakkenVan(b).map((v) => ({ index: v.index, materiaal })) };
}

/** De stip op het vlak van een blok aan de +kant van as `as` (1 = boven, 2 = voor). */
export function stipOp(b: Blok3D, as: 1 | 2): Blok3D {
  const c = middenVan([b]);
  const [u, v] = as === 1 ? [c[0], c[2]] : [c[0], c[1]];
  const rond = Array.from({ length: 12 }, (_, k) => [u + (STIP / 2) * Math.cos((k * Math.PI) / 6), v + (STIP / 2) * Math.sin((k * Math.PI) / 6)] as [number, number]);
  return { ...prismaBlok(`${b.id}-stip`, "stip", "magneet", as, rond, b.max[as], b.max[as] + ZICHT), materiaal: "papier" };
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

/** H28, MG10: de beelden van de magneetstap. */
export function magneetStap(c: ReceptContext): Beeld[] {
  const m = c.r.magneet;
  if (!m) return [];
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
  // MF1 (0.9.0): folie heeft geen inkeping en krijgt een eigen recept (`folieRecept`, MF3)
  const ink = m.inkeping ?? inkepingVan(m);
  const inkKlep = inkepingVan({ ...(m.staal ?? { l: m.l, b: m.b, d: m.d }), vorm: m.vorm });
  const opWand = inWand.map((b): Vec3 => [middenVan([b])[0], middenVan([b])[1], voor]);
  const opKlep = inKlep.map((b): Vec3 => [middenVan([b])[0], klepPlat.max[1], middenVan([b])[2]]);
  const lijnen: Richtlijn[] = [
    ...opWand.flatMap((p) => omtrek(p, [1, 0, 0], op, ink.l, ink.b, !!ink.rond)),
    ...opKlep.flatMap((p) => omtrek(p, [1, 0, 0], n, inkKlep.l, inkKlep.b, !!inkKlep.rond)),
  ];
  const platen = (wandRol: DeelRol, klepRol: DeelRol): BeeldDeel[] => [...delenVan(werk, (z) => (z.id === m.wand ? wandRol : "rest")), ...delenVan([klepPlat], () => klepRol)];
  // HS27a (bouwplan 0.8.8): de ingesneden inkepingen, te zien tot de magneet erin ligt (met lijm: dan toont de lijm de plaats)
  const inkWand = opWand.map((p, i) => inkepingBlok(`${m.wand}-inkeping${i}`, omtrek(p, [1, 0, 0], op, ink.l, ink.b, !!ink.rond), n));
  const inkKlepB = opKlep.map((p, i) => inkepingBlok(`${m.klep}-inkeping${i}`, omtrek(p, [1, 0, 0], n, inkKlep.l, inkKlep.b, !!inkKlep.rond), op));

  // a. aftekenen (MG9, MG10): langs de lengte vanaf de middenlijn, in de hoogte vanaf de onderrand (voorwand) of de
  // vrije rand (voorklep)
  const xm = (wand.min[0] + wand.max[0]) / 2;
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
  const middenlijnen: Richtlijn[] = uitMidden.some((w) => w > 0) ? [{ van: [xm, wand.min[1], voor], naar: [xm, wand.max[1], voor] }, { van: [xk, klepPlat.max[1], klepPlat.min[2]], naar: [xk, klepPlat.max[1], klepPlat.max[2]] }] : [];
  const hoogWand: number[] = [];
  opWand.forEach((p) => {
    const w = r1(p[1] - wand.min[1]);
    if (hoogWand.includes(w)) return;
    hoogWand.push(w);
    maten.push({ van: [p[0], wand.min[1], voor], naar: p, waarde: w, naam: "hoog", ...(hoogWand.length === 1 ? { hoofd: true } : {}), opzij: [-1, 0, 0] });
  });
  const hoogKlep: number[] = [];
  opKlep.forEach((p) => {
    const w = r1(p[2] - klepPlat.min[2]);
    if (hoogKlep.includes(w)) return;
    hoogKlep.push(w);
    maten.push({ van: [p[0], p[1], klepPlat.min[2]], naar: p, waarde: w, naam: "hoog", opzij: [1, 0, 0] });
  });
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

  // b. de omtrek insnijden en de lagen wegpellen tot de diepte van de magneet (MG5)
  const maat = { l: g(ink.l), b: g(ink.b), d: g(ink.diepte), ls: g(inkKlep.l), bs: g(inkKlep.b) };
  const sleutelB = `beeld.magneetSnijden${staal ? "Staal" : ""}${ink.rond ? "Rond" : ""}`;
  const b = uit.voeg({ soort: "snijden", zin: zin(sleutelB, { ...namen, ...maat }), noemt: [wandNaam, klepNaam], delen: platen("actie", "actie"), symbolen: [{ soort: "snijden" }, ...(paren > 1 || !staal ? [{ soort: "herhaal" as const, tekst: `× ${2 * paren}` }] : [])] });
  b.richtlijnen = lijnen;
  const p0 = opWand[0]!;
  if (ink.rond) b.maten.push({ van: [p0[0] - ink.l / 2, p0[1], voor], naar: [p0[0] + ink.l / 2, p0[1], voor], waarde: r1(ink.l), naam: "l", hoofd: true, opzij: op });
  else {
    const hoek: Vec3 = [p0[0] + ink.l / 2, p0[1] + ink.b / 2, voor];
    b.maten.push({ van: [p0[0] - ink.l / 2, p0[1] + ink.b / 2, voor], naar: hoek, waarde: r1(ink.l), naam: "l", hoofd: true, opzij: op });
    b.maten.push({ van: [p0[0] + ink.l / 2, p0[1] - ink.b / 2, voor], naar: hoek, waarde: r1(ink.b), naam: "b", opzij: [1, 0, 0] });
  }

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
    dd.lijm = inWand.map((z) => ({ blok: m.wand, index: wandVlak, punten: vlakVan(z, n) }));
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
    const ff = uit.voeg({
      soort: "plaatsen",
      zin: zin(staal ? "beeld.magneetKlepStaal" : "beeld.magneetKlep", namen),
      noemt: [staal ? "staalplaatje" : "magneet"],
      delen: [...platen("rest", "gastheer"), ...inWandZ.map((z) => deel(z, "rest", stap)), ...stipsWand.map((z) => deel(z, "rest", stap)), ...begin.map((z) => deel(z, "actie", stap))],
      symbolen: [{ soort: "lijm" }],
    });
    ff.lijm = inKlep.map((z) => ({ blok: m.klep, index: klepVlak, punten: vlakVan(z, op) }));
    ff.beweging = { actie: inKlepZ.map((z) => z.id), richting: maal(op, -1), afstand: AFSTAND_LIJM, begin: middenVan(begin), eind: middenVan(inKlepZ) };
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
    const gg = uit.voeg({ soort: "controleren", zin: zin("beeld.magneetProef", namen), noemt: [klepNaam, wandNaam], delen: [...delenVan(werk, () => "rest"), ...delenVan([recht], () => "actie")] });
    void mid;
    void gg;
  }
  return uit.lijst;
}
