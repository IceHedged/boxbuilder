// H28, MG22, MG25 (bouwplan 0.8.7, stap H): het recept van de ladevanger, MG10 één keer per paar, vóór het bouwen en
// bekleden van de twee platen: de achtergrens van het ladevak (wand of schot) en de achterwand van de lade (LA). Beide
// platen liggen nog los, plat op tafel, met de kant van de magneet boven en de onderrand naar de lezer: de achtergrens
// achter, de achterwand van de lade ervoor. (a) aftekenen · (b) insnijden en wegpellen · (c) een stip op de pool naar de
// lade · (d) de magneet vlak in de achtergrens · (e) de tweede magneet op de eerste, met een stip · (f) de tweede magneet
// in de lade · (g) de proef: de achterwand van de lade op de achtergrens, zoals in de dichte stand. Bij magneet +
// staalplaatje (MG3) vervallen (c) en (e). Geen DOM.
import { inkepingVan } from "../bouwstenen/magneet";
import { herzien } from "../herzien";
import { vangerAssen, vangerBlokken } from "../modulair/module/vanger";
import { transformeer, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import type { Beeld, BeeldDeel, BeeldMaat, DeelRol, Richtlijn, Tekst } from "./handeling";
import { maal, middenVan, plus, verplaats, voorPunt } from "./geometrie";
import { AFSTAND, AFSTAND_LIJM, deel, inkepingBlok, omtrek, stipOp, vlakVan, ZICHT } from "./magneet";
import { Beelden, delenVan, g, zijvlakMet, zin, type ReceptContext } from "./recept";

/** De ruimte tussen de twee platen op tafel. */
const TUSSEN = 20;
const OP: Vec3 = [0, 1, 0];
const r1 = (n: number) => Math.round(n * 10) / 10 + 0;
const kruis = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/**
 * De draaiing die een plaat plat legt: de normaal `n` van de kant met de magneet wijst omhoog, de richting `onder` naar
 * de lezer (+z; bij een staande plaat de onderrand, bij een klep of deurtje de vrije rand) en n × onder langs +x.
 */
function platLeggen(n: Vec3, onder: Vec3): [Vec3, Vec3, Vec3] {
  return [kruis(n, onder), n, onder];
}
const mat = (rij: [Vec3, Vec3, Vec3], t: Vec3): Mat => [rij[0][0], rij[0][1], rij[0][2], t[0], rij[1][0], rij[1][1], rij[1][2], t[1], rij[2][0], rij[2][1], rij[2][2], t[2]];

/** H28, MG22, MG25: de beelden van één paar van een ladevanger. */
export function vangerStap(c: ReceptContext): Beeld[] {
  const sv = c.stap.vanger;
  const v = sv ? c.r.vangers?.[sv.index] : undefined;
  if (!sv || !v) return [];
  const stap = c.stap.nummer;
  const uit = new Beelden(c, `${c.stap.id}.magneet`);
  const wand0 = c.alle.find((b) => b.id === v.wand);
  const lade0 = c.alle.find((b) => b.id === v.lade);
  const alle = vangerBlokken({ vangers: c.r.vangers, blokken: c.alle });
  const inWand0 = alle.find((b) => b.id === `vanger${sv.index + 1}.${sv.paar + 1}`);
  const inLade0 = alle.find((b) => b.id === `vanger${sv.index + 1}.${sv.paar + 1}l`);
  if (!wand0 || !lade0 || !inWand0 || !inLade0) throw new Error(`H28, MG22: de achtergrens ${v.wand}, de lade ${v.lade} of een magneet ontbreekt (${c.stap.id})`);
  // de normaal van de wand wijst naar de lade (tegen `naar` in); die van de lade naar de wand
  const as = vangerAssen(v);
  const N: Vec3 = [0, 0, 0];
  N[as.d] = as.naar;
  const module = v.module === "klep" || v.module === "deur";
  const rijW = platLeggen(maal(N, -1), as.onder);
  const rijL = platLeggen(N, as.onder);
  // de achtergrens plat, op de tafel (y = 0), midden op x = 0, de onderrand op z = 0
  const rw = transformeer(wand0, mat(rijW, [0, 0, 0]));
  const Mw = mat(rijW, [-(rw.min[0] + rw.max[0]) / 2, -rw.min[1], -rw.max[2]]);
  // de achterwand van de lade ervoor, TUSSEN verder naar de lezer
  const rl = transformeer(lade0, mat(rijL, [0, 0, 0]));
  const Ml = mat(rijL, [-(rl.min[0] + rl.max[0]) / 2, -rl.min[1], TUSSEN - rl.min[2]]);
  const wandPlat = transformeer(wand0, Mw);
  const ladePlat = transformeer(lade0, Ml);
  const inWand = transformeer(inWand0, Mw);
  const inLade = transformeer(inLade0, Ml);
  const inWandZ = verplaats([inWand], maal(OP, ZICHT))[0]!;
  const inLadeZ = verplaats([inLade], maal(OP, ZICHT))[0]!;
  const wandVlak = zijvlakMet(wandPlat, OP);
  const ladeVlak = zijvlakMet(ladePlat, OP);
  if (wandVlak === undefined || ladeVlak === undefined) throw new Error(`H28, MG22: geen vlak voor de inkeping (${c.stap.id})`);
  const staal = v.paar === "staal";
  // TS3: de naam zoals de tekening hem toont: de code op de losse plaat (B, niet B1)
  const namen = { wand: wand0.code, lade: lade0.code };
  const platen = (wandRol: DeelRol, ladeRol: DeelRol): BeeldDeel[] => [...delenVan([wandPlat], () => wandRol), ...delenVan([ladePlat], () => ladeRol)];

  // de inkepingen: het midden op het vlak van de plaat, met de omtrek (MG5: de magneet + 0,5)
  const ink = v.inkeping;
  const inkLade = inkepingVan({ ...(v.staal ?? { l: v.l, b: v.b, d: v.d }), vorm: v.vorm });
  const opWand: Vec3 = [middenVan([inWand])[0], wandPlat.max[1], middenVan([inWand])[2]];
  const opLade: Vec3 = [middenVan([inLade])[0], ladePlat.max[1], middenVan([inLade])[2]];
  const lijnen: Richtlijn[] = [...omtrek(opWand, [1, 0, 0], [0, 0, 1], ink.l, ink.b, !!ink.rond), ...omtrek(opLade, [1, 0, 0], [0, 0, 1], inkLade.l, inkLade.b, !!inkLade.rond)];
  // HS27a (bouwplan 0.8.8, blinde lezer H-3): de ingesneden inkepingen blijven te zien tot de magneet erin ligt (in het
  // beeld met de lijm toont de lijm de plaats)
  const inkW = inkepingBlok(`${wandPlat.id}-inkeping`, omtrek(opWand, [1, 0, 0], [0, 0, 1], ink.l, ink.b, !!ink.rond), OP);
  const inkL = inkepingBlok(`${ladePlat.id}-inkeping`, omtrek(opLade, [1, 0, 0], [0, 0, 1], inkLade.l, inkLade.b, !!inkLade.rond), OP);

  // a. aftekenen (MG9, MG10): langs de lengte vanaf de middenlijn, in de hoogte vanaf de onderrand (naar de lezer)
  const maten: BeeldMaat[] = [];
  const middenlijnen: Richtlijn[] = [];
  const aftekenen = (plaat: Blok3D, p: Vec3, opzij: Vec3, hoofd: boolean) => {
    const xm = (plaat.min[0] + plaat.max[0]) / 2;
    const x = r1(Math.abs(p[0] - xm));
    const y = r1(plaat.max[2] - p[2]);
    // HS23, V212 (bouwplan 0.8.8): een maat uit het midden begint op de middenlijn van de plaat
    if (x > 0) middenlijnen.push({ van: [xm, p[1], plaat.min[2]], naar: [xm, p[1], plaat.max[2]] });
    if (x > 0) maten.push({ van: [xm, p[1], p[2]], naar: p, waarde: x, naam: "midden", opzij: [0, 0, 1] });
    maten.push({ van: [p[0], p[1], plaat.max[2]], naar: p, waarde: y, naam: "hoog", ...(hoofd ? { hoofd: true } : {}), opzij });
    return { x, y };
  };
  const mw = aftekenen(wandPlat, opWand, [-1, 0, 0], true);
  const ml = aftekenen(ladePlat, opLade, [1, 0, 0], false);
  const hoogte = { yw: g(mw.y), yl: g(ml.y) };
  // BC22: ten hoogste 15 woorden; een gelijke afstand uit het midden (de gewone stand) één keer
  // MG23, MG24: een klep of deurtje ligt met de vrije rand naar de lezer: de maat is "van de rand", niet "hoog"
  const rand = module ? "Rand" : "";
  const zinA: Tekst =
    mw.x === 0 && ml.x === 0
      ? zin(`beeld.vangerAftekenen${rand}Midden`, { ...namen, ...hoogte })
      : g(mw.x) === g(ml.x)
        ? zin(`beeld.vangerAftekenen${rand}`, { ...namen, x: g(mw.x), ...hoogte })
        : zin(`beeld.vangerAftekenen${rand}Apart`, { ...namen, xw: g(mw.x), xl: g(ml.x), ...hoogte });
  // bouwplan 0.8.6, B-1 (blinde lezer): aftekenen is merken: het symbool "merk" naast "meet na"
  const a = uit.voeg({ soort: "controleren", zin: zinA, noemt: [namen.wand, namen.lade], delen: platen("actie", "actie"), symbolen: [{ soort: "merk" }, { soort: "meetNa" }] });
  a.richtlijnen = lijnen;
  a.maten = maten;
  if (middenlijnen.length) a.middenlijnen = middenlijnen;

  // b. de omtrek insnijden en de lagen wegpellen tot de diepte van de magneet (MG5)
  const maat = { l: g(ink.l), b: g(ink.b), d: g(ink.diepte), ls: g(inkLade.l), bs: g(inkLade.b) };
  const b = uit.voeg({ soort: "snijden", zin: zin(`beeld.vangerSnijden${staal ? "Staal" : ""}${ink.rond ? "Rond" : ""}`, { ...namen, ...maat }), noemt: [namen.wand, namen.lade], delen: platen("actie", "actie"), symbolen: [{ soort: "snijden" }, { soort: "herhaal", tekst: "× 2" }] });
  b.richtlijnen = lijnen;
  if (ink.rond) b.maten.push({ van: [opWand[0] - ink.l / 2, opWand[1], opWand[2]], naar: [opWand[0] + ink.l / 2, opWand[1], opWand[2]], waarde: r1(ink.l), naam: "l", hoofd: true, opzij: [0, 0, -1] });
  else {
    const hoek: Vec3 = [opWand[0] + ink.l / 2, opWand[1], opWand[2] - ink.b / 2];
    b.maten.push({ van: [opWand[0] - ink.l / 2, opWand[1], opWand[2] - ink.b / 2], naar: hoek, waarde: r1(ink.l), naam: "l", hoofd: true, opzij: [0, 0, -1] });
    b.maten.push({ van: [opWand[0] + ink.l / 2, opWand[1], opWand[2] + ink.b / 2], naar: hoek, waarde: r1(ink.b), naam: "b", opzij: [1, 0, 0] });
  }

  // c. een stip op de pool die straks naar de lade wijst: de magneet ligt los op de tafel, rechts naast de achtergrens
  const stipWand = staal ? undefined : stipOp(inWandZ, 1);
  if (!staal) {
    const los = verplaats([inWand], [wandPlat.max[0] + AFSTAND + v.l / 2 - middenVan([inWand])[0], -inWand.min[1], 0])[0]!;
    const stip = stipOp(los, 1);
    // bouwplan 0.8.6, MH9: een stip zetten is merken met potlood: het symbool "merk" en geen pijl
    const cc = uit.voeg({ soort: "controleren", zin: zin(module ? "beeld.vangerStipModule" : "beeld.vangerStip", namen), noemt: ["magneet"], delen: [...platen("rest", "rest"), deel(inkW, "rest", stap), deel(inkL, "rest", stap), deel(los, "actie", stap), deel(stip, "actie", stap)], symbolen: [{ soort: "merk" }] });
    cc.actieNaam = { sleutel: "rolkort.magneet" };
    cc.loepDelen = [los.id, stip.id];
  }

  // d. de magneet vlak in de achtergrens, met lijm in de inkeping (MG5a: aan de kant van de lade), de stip boven
  {
    const eind = [inWandZ, ...(stipWand ? [stipWand] : [])];
    const begin = verplaats(eind, maal(OP, AFSTAND_LIJM));
    const dd = uit.voeg({ soort: "plaatsen", zin: zin(staal ? "beeld.vangerLijmenStaal" : "beeld.vangerLijmen", namen), noemt: ["magneet"], delen: [...platen("gastheer", "rest"), deel(inkL, "rest", stap), ...begin.map((z) => deel(z, "actie", stap))], symbolen: [{ soort: "lijm" }] });
    dd.lijm = [{ blok: wandPlat.id, index: wandVlak, punten: vlakVan(inWand, OP) }];
    dd.beweging = { actie: eind.map((z) => z.id), richting: maal(OP, -1), afstand: AFSTAND_LIJM, begin: middenVan(begin), eind: middenVan(eind) };
    const vp = voorPunt([begin[0]!], maal(OP, -1));
    dd.pijlen = [{ soort: "recht", van: vp, naar: plus(vp, maal(OP, -1)), vast: "begin" }];
    dd.actieNaam = { sleutel: "rolkort.magneet" };
    dd.loepDelen = begin.map((z) => z.id);
  }

  // e. de tweede magneet op de eerste (hij zoekt zelf zijn pool), met een stip op de kant die boven ligt
  if (!staal) {
    const tweede = { ...verplaats([inWandZ], maal(OP, v.d))[0]!, id: inLade0.id };
    const stip = stipOp(tweede, 1);
    // bouwplan 0.8.6, B-2 (blinde lezer): de stip is merken: ook hier het symbool "merk"
    const ee = uit.voeg({ soort: "plaatsen", zin: zin("beeld.vangerTweede", namen), noemt: ["magneet"], delen: [...platen("rest", "rest"), deel(inkL, "rest", stap), deel(inWandZ, "rest", stap), deel(tweede, "actie", stap), deel(stip, "actie", stap)], symbolen: [{ soort: "merk" }] });
    const top: Vec3 = [middenVan([stip])[0], stip.max[1], middenVan([stip])[2]];
    ee.pijlen = [{ soort: "recht", van: plus(top, OP), naar: top, vast: "eind" }];
    ee.actieNaam = { sleutel: "rolkort.magneetTwee" };
    ee.loepDelen = [tweede.id, stip.id];
  }

  // f. de tweede magneet (of het staalplaatje, MG3) vlak in de achterwand van de lade; de stip naar beneden
  {
    const begin = verplaats([inLadeZ], maal(OP, AFSTAND_LIJM));
    const ff = uit.voeg({
      soort: "plaatsen",
      zin: zin(staal ? "beeld.vangerLadeStaal" : "beeld.vangerLade", namen),
      noemt: [staal ? "staalplaatje" : "magneet"],
      delen: [...platen("rest", "gastheer"), deel(inWandZ, "rest", stap), ...(stipWand ? [deel(stipWand, "rest", stap)] : []), ...begin.map((z) => deel(z, "actie", stap))],
      symbolen: [{ soort: "lijm" }],
    });
    ff.lijm = [{ blok: ladePlat.id, index: ladeVlak, punten: vlakVan(inLade, OP) }];
    ff.beweging = { actie: [inLadeZ.id], richting: maal(OP, -1), afstand: AFSTAND_LIJM, begin: middenVan(begin), eind: middenVan([inLadeZ]) };
    const vp = voorPunt([begin[0]!], maal(OP, -1));
    ff.pijlen = [{ soort: "recht", van: vp, naar: plus(vp, maal(OP, -1)), vast: "begin" }];
    ff.actieNaam = { sleutel: staal ? "rolkort.staalplaatje" : "rolkort.magneetTwee" };
    ff.loepDelen = [begin[0]!.id];
    // blinde lezer 0.8.6, B-3: de lijm in de lade staat mee in de loep
    ff.loepPunten = ff.lijm[0]!.punten;
  }

  // g. de proef: de achterwand van de lade op de achtergrens, zoals in de dichte stand (de lade ligt op haar eigen
  // plaats ten opzichte van de achtergrens). B-3 (blinde lezer): geen rechte pijl (die leest als "verplaatsen"). K-3
  // (blinde lezer 0.8.7, besluit STOP 3): ook geen symbool "aandrukken": de zin zegt controleren. HS22 (bouwplan 0.8.8,
  // blinde lezer L-3, V222): het symbool "controleer" (stappen.ts), en het deel met de eerste magneet blijft te zien: het
  // tweede deel ligt erop als geest (doorzichtig), met zijn contour in de actiekleur
  {
    const op = transformeer(lade0, Mw);
    // LG-1 (blinde lezer G, bouwplan 0.8.8, HS27; V235): de magneten staan in het beeld; door de doorzichtige lade heen te zien
    const magneten = [deel(inWandZ, "rest", stap), deel(transformeer(inLade0, Mw), "rest", stap)];
    const gg = uit.voeg({ soort: "controleren", zin: zin("beeld.vangerProef", namen), noemt: [namen.lade, namen.wand], delen: [...delenVan([wandPlat], () => "rest"), ...magneten, ...delenVan([op], () => "actie").map((x) => ({ ...x, geest: true }))] });
    // HS25: de geest houdt zijn code (zoals V125)
    if (namen.lade) gg.codeNaast = [namen.lade];
    // HT2 a (bouwplan 0.9, ronde 0.9.0; V245): het paar heeft één label "magneet" met een korte lijn (de vanger bestaat
    // alleen op de kaarten met `herzien`)
    if (herzien(c.r)) gg.namen = [{ blokken: magneten.map((x) => x.blok.id), rol: "magneet" }];
  }
  return uit.lijst;
}
