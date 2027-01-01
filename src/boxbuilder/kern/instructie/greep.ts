// H27, GP2, GP4 (bouwplan 0.8.6, hoofdstuk 7): de recepten van de greep van een dekseltje, klep of lade. Het lipje:
// dubbel gevouwen, 15 mm gelijmd op de onderzijde, midden op de vrije rand (onder het papier van de onderzijde, KP6).
// De knop: "prik een gat en zet de knop vast" (één beeld, GP4). Eén handeling per beeld (MH1); geen opvulbeeld (MH7).
import { context, stapBlokken } from "../handleiding";
import { LIPJE } from "../modulair/grepen";
import { LINT, LUSJE_LINT, TREKKER } from "../bouwstenen/lint";
import { matPunt, matRichting, transformeer, vormVan, type Blok3D, type Vec3 } from "../ruimte";
import type { Beeld } from "./handeling";
import { contactVlakken, maal, middenVan, plus, verplaats } from "./geometrie";
import { VORM_HANDLEIDINGEN } from "../contract/vormen-handleiding";
import { Beelden, delenVan, g, herzien, zijvlakMet, zin, type ReceptContext } from "./recept";
import { strookBeelden, vullingBeelden } from "./sier";

/** De as van de kleinste maat van een blok (de dikte van een plaat). */
function dunsteAs(b: Blok3D): 0 | 1 | 2 {
  const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  return m.indexOf(Math.min(...m)) as 0 | 1 | 2;
}

/** B8, FP1 (0.9.5): de buitenste plaat onder de knop (de frontplaat vóór het front van de lade). */
function frontplaatVoor(knop: Blok3D, rest: Blok3D[]): Blok3D | undefined {
  const as = knop.prisma?.as ?? 1;
  const m = middenVan([knop]);
  const assen = ([0, 1, 2] as const).filter((i) => i !== as);
  const onder = rest.filter((b) => dunsteAs(b) === as && assen.every((i) => b.min[i]! < m[i]! && m[i]! < b.max[i]!));
  const buiten = (b: Blok3D) => (m[as]! >= (b.min[as]! + b.max[as]!) / 2 ? b.max[as]! : -b.min[as]!);
  return onder.filter((b) => buiten(b) <= (m[as]! >= (b.min[as]! + b.max[as]!) / 2 ? knop.min[as]! + 0.6 : -knop.max[as]! + 0.6)).sort((a, b) => buiten(b) - buiten(a))[0];
}

/**
 * SI1, V608, KP3 (V792; 0.9.7, stap C2; O-096-83 (2)): de vulling komt op de plaat van de klep vóór het buitenpapier en vóór het
 * binnenlinnen: de scharniersteun zit dan nog niet vast. De plaat ligt alleen op de tafel; op haar steun leek zij te zweven.
 */
function zonderSteun(c: ReceptContext, rest: Blok3D[]): Blok3D[] {
  const steunen = new Set(herzien(c.r) ? (c.r.modulair?.kleppen ?? []).flatMap((k) => k.exemplaren.map((e) => e.scharniersteun)) : []);
  return rest.filter((b) => !steunen.has(b.id));
}

/** GP2, GP4: de stap "lipje" of "knop" van een dekseltje, klep of lade. */
export function greepStap(c: ReceptContext): Beeld[] {
  // de greep van een vorm (kern/contract)
  // (27.35, BO15: een eigen stap van de vorm heet `vormstap`)
  const recept = c.stap.vormstap ?? c.stap.greep ?? "";
  const vanVorm = VORM_HANDLEIDINGEN.find((x) => x.greep?.[recept])?.greep?.[recept];
  if (vanVorm) return vanVorm(c);
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  const blokken = stapBlokken(c.r, c.stap, ctx);
  const ids = new Set(c.stap.nieuw);
  const actie = blokken.filter((b) => ids.has(b.id));
  const rest = blokken.filter((b) => !ids.has(b.id));
  if (actie.length === 0 && c.stap.greep !== "voetjeStrook") throw new Error(`HM1: de stap ${c.stap.id} heeft geen greep`);
  // H27.31, SI1, SI2 (0.9.6, stap E; V607, V608): de vulling op de plaat, en de strook om een voetje
  const lijst = c.stap.greep === "vulling" ? vullingBeelden(uit, actie, zonderSteun(c, rest)) : c.stap.greep === "voetjeStrook" ? strookBeelden(c, uit, blokken) : c.stap.greep === "knop" ? knopBeelden(uit, actie, rest, c.stap.naFrontplaat) : c.stap.greep === "folie" ? folieBeelden(uit, actie, rest) : c.stap.greep === "acrylspiegel" ? acrylBeelden(uit, actie, rest) : lipjeBeelden(uit, actie, rest);
  for (const b of lijst) {
    if (c.stap.aanzicht.omgedraaid) b.omgedraaid = true;
    // KH4, BC2b: de greep moet te zien zijn als de geest afdekt (de scharniersteun van een klep staat ervoor); anders
    // komt er een beeld van achter bij
    b.zonderGeest = true;
  }
  return lijst;
}

/**
 * GP2, KP6: het lipje. Per plaat één lipje: de strook linnen dubbel gevouwen (15 breed), 15 mm gelijmd op de
 * onderzijde, midden op de vrije rand; 15 mm steekt uit. De plaat ligt omgedraaid (de onderzijde boven).
 */
function lipjeBeelden(uit: Beelden, actie: Blok3D[], rest: Blok3D[]): Beeld[] {
  if (actie.some((b) => b.id.startsWith("trekker."))) return trekkerBeelden(uit, actie, rest);
  // H27.25, LI2 (V342): het lusje van lint (valse bodem, losse wand) gaat zoals het lipje: 10 gelijmd, 10 vrij
  const lint = actie.some((b) => b.id.startsWith("lusjeLint."));
  const M = lint ? { lijm: LUSJE_LINT.lijm, vrij: LUSJE_LINT.vrij, dikte: 2 * LINT.dikte } : LIPJE;
  const plaatId = actie[0]!.volgt;
  const plaat = rest.find((b) => b.id === plaatId);
  const gelijmd = actie.filter((b) => b.id.endsWith(".onder"));
  const contact = plaat ? contactVlakken(gelijmd, [plaat], "alle", 0.5) : [];
  // V81, F-5 (blinde lezer F, stap M2): "15 mm steekt uit": in het lijmbeeld steekt het vrije eind recht uit, in het
  // vlak van het gelijmde deel, buiten de rand. Om de rand en op de bovenzijde ligt het pas als het dicht is (3D). Kan
  // dat niet (het vrije eind zou in een ander deel steken: een deurtje in zijn wand), dan blijft het gevouwen.
  const uit_ = gelijmd[0] ? uitgevouwen(gelijmd[0], actie, rest.filter((b) => b !== plaat), M) : undefined;
  const getoond = uit_ ? [gelijmd[0]!, uit_.vrij] : actie;
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin(lint ? "beeld.lusjeLintLijm" : "beeld.lipjeLijm", { l: g(M.lijm), v: g(M.vrij) }),
    noemt: [lint ? "rolkort.lusje" : "rolkort.lipje"],
    delen: [...delenVan(rest, (z) => (z === plaat ? "gastheer" : "rest")), ...delenVan(getoond, () => "actie")],
    symbolen: [{ soort: "lijm" }],
  });
  a.actieNaam = { sleutel: lint ? "rolkort.lusje" : "rolkort.lipje" };
  a.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  a.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  // de gelijmde lengte (15) langs de korte maat van het lipje op de plaat; de pijl van boven op het lipje
  const lijm = gelijmd[0];
  if (lijm && plaat) {
    const d = dunsteAs(plaat);
    const m = middenVan([lijm]);
    // V81, F-5: de maten loodrecht op de rand (de breedte van het lipje is ook 15: de as volgt uit de rand van de plaat)
    const langs = randAs(lijm, plaat, d, M.lijm);
    const van: Vec3 = [m[0], m[1], m[2]];
    const naar: Vec3 = [m[0], m[1], m[2]];
    van[langs] = lijm.min[langs];
    naar[langs] = lijm.max[langs];
    a.maten.push({ van, naar, waarde: M.lijm, naam: "l", hoofd: true });
    if (uit_) {
      const v0: Vec3 = [m[0], m[1], m[2]];
      const v1: Vec3 = [m[0], m[1], m[2]];
      v0[langs] = uit_.rand;
      v1[langs] = uit_.rand + uit_.teken * M.vrij;
      a.maten.push({ van: v0, naar: v1, waarde: M.vrij, naam: "v" });
    }
    const boven = m[d] >= middenVan([plaat])[d] ? 1 : -1;
    const normaal: Vec3 = [0, 0, 0];
    normaal[d] = boven;
    const punt: Vec3 = [m[0], m[1], m[2]];
    punt[d] = boven > 0 ? lijm.max[d] : lijm.min[d];
    a.pijlen.push({ soort: "recht", van: plus(punt, maal(normaal, 20)), naar: punt, vast: "eind" });
  }
  return uit.lijst;
}

/**
 * O-097-10, Q6 (H10), GP2 (0.9.7, stap C2; V748): de trekker van de middenklep (D7): enkel lint, 15 gelijmd onder de klep,
 * midden op de voorrand; 25 steekt recht uit (het ligt pas om de rand als de doos dicht is). De klep staat open aan haar linnen:
 * de plaatsen zijn die van de dichte klep, met haar draaiing.
 */
function trekkerBeelden(uit: Beelden, actie: Blok3D[], rest: Blok3D[]): Beeld[] {
  const onder = actie.find((b) => b.id.endsWith(".onder"))!;
  const klep = rest.find((b) => b.id === onder.volgt)!;
  const v = vormVan(onder);
  const M = v.matrix;
  // (in de dichte stand: z langs het lint, de voorrand op max z; het gelijmde deel ligt onder de klep)
  const rand = v.max[2];
  const vrij = transformeer({ id: "trekker.vrij", code: onder.code, groep: onder.groep, materiaal: "papier", volgt: klep.id, min: [v.min[0], v.min[1], rand], max: [v.max[0], v.max[1], rand + TREKKER.vrij] }, M);
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.trekkerLijm", { l: g(TREKKER.lijm), v: g(TREKKER.vrij) }),
    noemt: ["rolkort.trekker"],
    delen: [...delenVan(rest, (z) => (z === klep ? "gastheer" : "rest")), ...delenVan([onder, vrij], () => "actie")],
    symbolen: [{ soort: "lijm" }],
  });
  a.actieNaam = { sleutel: "rolkort.trekker" };
  const contact = contactVlakken([onder], [klep], "alle", 0.5);
  a.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  a.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  const op = (z: number, y = v.min[1]): Vec3 => matPunt(M, [(v.min[0] + v.max[0]) / 2, y, z]);
  a.maten.push({ van: op(rand - TREKKER.lijm), naar: op(rand), waarde: TREKKER.lijm, naam: "l", hoofd: true });
  a.maten.push({ van: op(rand), naar: op(rand + TREKKER.vrij), waarde: TREKKER.vrij, naam: "v" });
  const m = rand - TREKKER.lijm / 2;
  a.pijlen.push({ soort: "recht", van: op(m, v.min[1] - 20), naar: op(m), vast: "eind" });
  return uit.lijst;
}

/** V81, F-5: de as loodrecht op de rand waar het lipje zit: daar raakt het gelijmde deel de rand van de plaat. */
function randAs(lijm: Blok3D, plaat: Blok3D, d: number, lengte: number = LIPJE.lijm): 0 | 1 | 2 {
  const assen = ([0, 1, 2] as const).filter((i) => i !== d && Math.abs(lijm.max[i] - lijm.min[i] - lengte) < 1e-6);
  return assen.find((i) => Math.abs(lijm.max[i] - plaat.max[i]) < 1e-6 || Math.abs(lijm.min[i] - plaat.min[i]) < 1e-6) ?? assen[0] ?? 0;
}

/**
 * V81, F-5: het vrije eind van het lipje recht uit (15), in het vlak van het gelijmde deel, aan de kant van de rand
 * (waar het deel om de rand ligt). Undefined als het in een ander deel zou steken.
 */
function uitgevouwen(onder: Blok3D, actie: Blok3D[], anderen: Blok3D[], M: { lijm: number; dikte: number } = LIPJE): { vrij: Blok3D; rand: number; teken: 1 | -1 } | undefined {
  const om = actie.find((b) => b.id.endsWith(".rand"));
  if (!om) return undefined;
  // de as loodrecht op de rand: het gelijmde deel is daar 15 lang, het deel om de rand zo dik als het linnen
  const as = ([0, 1, 2] as const).find((i) => Math.abs(onder.max[i] - onder.min[i] - M.lijm) < 1e-6 && Math.abs(om.max[i] - om.min[i] - M.dikte) < 1e-6);
  if (as === undefined) return undefined;
  const teken = middenVan([om])[as] > middenVan([onder])[as] ? 1 : -1;
  const rand = teken > 0 ? onder.max[as] : onder.min[as];
  // het gelijmde deel 15 opgeschoven (gelijmd en vrij zijn even lang, GP2); `verplaats` neemt ook de vorm van een
  // omgedraaide plaat mee
  const schuif: Vec3 = [0, 0, 0];
  schuif[as] = teken * M.lijm;
  const vrij: Blok3D = { ...verplaats([onder], schuif)[0]!, id: onder.id.replace(/\.onder$/, ".vrij") };
  const { min, max } = vrij;
  const steekt = anderen.some((b) => [0, 1, 2].every((i) => Math.min(b.max[i]!, max[i]!) - Math.max(b.min[i]!, min[i]!) > 0.05));
  return steekt ? undefined : { vrij, rand, teken };
}

/**
 * GP4: de knop. Eén beeld: prik een gat (midden op de plek van de knop) en zet de knop vast. De maten geven het midden
 * van de knop vanaf de dichtstbijzijnde randen van de plaat waar hij op staat.
 */
function knopBeelden(uit: Beelden, actie: Blok3D[], rest: Blok3D[], naFrontplaat?: true): Beeld[] {
  const inWereld = actie[0]!;
  // B8, FP1 (0.9.5): met een frontplaat staat de knop op de frontplaat (de pen gaat door frontplaat en front): de maten
  // gaan van de randen van de frontplaat, die vóór het front ligt
  const gastheer = (naFrontplaat && frontplaatVoor(inWereld, rest)) || rest.find((b) => b.id === inWereld.volgt);
  // V346 (ronde 0.9.3): een gedraaide knop (het deurtje in een schot staat open, DH4) heeft zijn prisma in
  // `vorm`: de as in de wereld is de gedraaide as van het prisma (alleen een rechte draaiing; een deurtje dat 110° open
  // staat, zie `draai`)
  const gedraaid = inWereld.vorm?.prisma ? ([0, 1, 2] as const).find((k) => Math.abs(inWereld.vorm!.matrix[k * 4 + inWereld.vorm!.prisma!.as]!) > 0.999) : undefined;
  // O-097-12 (0.9.7, stap C2; GP4, DH4, V814): een deurtje dat 110° openstaat: de maten lopen in het vlak van het deurtje.
  // Knop en plaat staan dan in hun gesloten stand (`vorm`), langs de assen; `P` en `N` zetten een punt en een richting terug
  const schuin = !!inWereld.vorm?.prisma && gedraaid === undefined;
  const draai = schuin && gastheer?.vorm && gastheer.vorm.matrix.every((v, k) => Math.abs(v - inWereld.vorm!.matrix[k]!) < 1e-6) ? inWereld.vorm!.matrix : undefined;
  const recht = (b: Blok3D): Blok3D => {
    const { vorm, ...rond } = b;
    return { ...rond, min: vorm!.min, max: vorm!.max, ...(vorm!.prisma ? { prisma: vorm!.prisma } : {}) };
  };
  const knop = draai ? recht(inWereld) : inWereld;
  const plaat = draai ? recht(gastheer!) : gastheer;
  const P = (p: Vec3): Vec3 => (draai ? matPunt(draai, p) : p);
  const N = (n: Vec3): Vec3 => (draai ? matRichting(draai, n) : n);
  const as = knop.prisma?.as ?? gedraaid ?? 1;
  const m = middenVan([knop]);
  // de plaats van het gat: het midden van de knop, vanaf de dichtstbijzijnde rand van de plaat, langs de twee assen van
  // de plaat (BC12: beide maten staan in de zin)
  const assen = ([0, 1, 2] as const).filter((i) => i !== as);
  const plaatsen = assen.map((i) => {
    const vanMin = plaat ? m[i] - plaat.min[i] : 0;
    const vanMax = plaat ? plaat.max[i] - m[i] : 0;
    return { i, laag: vanMin <= vanMax, rand: plaat ? (vanMin <= vanMax ? plaat.min[i] : plaat.max[i]) : 0, waarde: Math.round(Math.min(vanMin, vanMax) * 10) / 10 };
  });
  // V715: een staande plaat heeft een zijrand en een onder- of bovenrand, een liggende een linker- of rechter- en een voor- of
  // achterrand
  const randen = plaat && (!schuin || draai) ? plaatsen.map(({ i, laag }) => `vanRand.${i === 1 ? (laag ? "onder" : "boven") : as !== 1 ? "opzij" : i === 0 ? (laag ? "links" : "rechts") : laag ? "achter" : "voor"}`) : undefined;
  const a = uit.voeg({
    soort: "plaatsen",
    // V715 (0.9.7, stap C1; PH-095-15): de zin noemt bij elke maat haar rand (was: "van de randen")
    zin: randen ? zin("beeld.knop", { a: g(plaatsen[0]!.waarde), b: g(plaatsen[1]!.waarde) }, { randA: randen[0]!, randB: randen[1]! }) : zin("beeld.knopRanden", { a: g(plaatsen[0]!.waarde), b: g(plaatsen[1]!.waarde) }),
    noemt: ["rolkort.knop"],
    delen: [...delenVan(rest, (z) => (z === gastheer ? "gastheer" : "rest"))],
    symbolen: [],
  });
  a.actieNaam = { sleutel: "rolkort.knop" };
  // V346: zit de knop op de kant die van de camera af ligt, dan kiest het beeld de camera die hem ziet (BC2b)
  // B8, FP1 (0.9.5; herstel na de controle van stap F, BC37): de knop op een frontplaat staat op de buitenkant van de
  // lade; de camera van de groep kan haar achterkant tonen (de frontplaat een geest, de maten zonder lijn)
  if (gedraaid !== undefined || draai || naFrontplaat) a.kiesZicht = true;
  if (plaat) {
    // de knop staat op de buitenkant van de plaat: de richting van de plaat naar de knop
    const naarBuiten = m[as] >= middenVan([plaat])[as] ? 1 : -1;
    const voet: Vec3 = [m[0], m[1], m[2]];
    voet[as] = naarBuiten > 0 ? knop.min[as] : knop.max[as];
    const normaal: Vec3 = [0, 0, 0];
    normaal[as] = naarBuiten;
    // V352 (blinde lezer 0.9.3; GP4, DH4): het deurtje staat 90° open, evenwijdig aan het schot ernaast, dat
    // het verbergt. Het vlak onder de knop is dan het doel: wat het bedekt, wordt een geest (alleen gedraaid, G22)
    // B8, FP1 (herstel na de controle van stap F): met een frontplaat is haar buitenkant (onder de knop) het doel; de
    // camera kiest het zicht daarop (`kiesZicht`)
    if (naFrontplaat && gedraaid === undefined) {
      const index = zijvlakMet(plaat, normaal);
      if (index !== undefined) a.doel = [{ blok: plaat.id, index }];
    }
    if (gedraaid !== undefined || draai) {
      const index = zijvlakMet(gastheer!, N(normaal));
      if (index !== undefined) a.doel = [{ blok: plaat.id, index }];
      // BC2b: het schot ervoor wordt laag afgesneden (KH5a), zoals binnen in een bak, in plaats van een geest
      a.inBak = true;
    }
    if (draai) {
      // O-097-12: de camera kijkt tegen de buitenkant van het deurtje (V43), en de loep toont de knop met de maat naar de zijrand
      a.kijkOp = N(normaal);
      a.loepDelen = [inWereld.id];
      a.loepPunten = plaatsen.flatMap(({ i, rand, waarde }) => (waarde <= 20 ? [P(voet), P(voet.map((v, k) => (k === i ? rand : v)) as Vec3)] : []));
    }
    // (blinde lezer F) de knop hangt boven zijn gat (2 × zijn hoogte): het gat en de maten ernaar blijven zichtbaar
    const hoog = knop.max[as] - knop.min[as];
    a.delen.push(...delenVan(verplaats(actie, maal(N(normaal), 2 * hoog)), () => "actie"));
    a.pijlen.push({ soort: "recht", van: P(plus(voet, maal(normaal, 2 * hoog))), naar: P(voet), vast: "eind" });
    plaatsen.forEach(({ i, rand, waarde }, k) => {
      const van: Vec3 = [voet[0], voet[1], voet[2]];
      van[i] = rand;
      a.maten.push({ van: P(van), naar: P(voet), waarde, naam: k === 0 ? "a" : "b", ...(k === 0 ? { hoofd: true } : {}) });
      // HS23, BC37 (bouwplan 0.8.8; V233): het midden van de knop is een kruisje van twee peillijnen (2 × 4
      // mm, langs de assen van de plaat): de maten eindigen op een getekende lijn
      const [p, q]: [Vec3, Vec3] = [[voet[0], voet[1], voet[2]], [voet[0], voet[1], voet[2]]];
      p[i] -= 4;
      q[i] += 4;
      a.richtlijnen.push({ van: P(p), naar: P(q) });
    });
  } else a.delen.push(...delenVan(actie, () => "actie"));
  return uit.lijst;
}

/**
 * VN4 (bouwplan 0.8.7, tabel recepten): de folie over het venster. Het dek ligt omgedraaid (de onderzijde boven). (a)
 * Lijm rondom het venster, op de flappen; niet in het venster. (b) Leg de folie over het venster en wrijf de rand aan.
 */
function folieBeelden(uit: Beelden, actie: Blok3D[], rest: Blok3D[]): Beeld[] {
  const folie = actie[0]!;
  const plaat = rest.filter((b) => b.stuk !== undefined && b.stuk === rest.find((x) => x.id === folie.volgt)?.stuk);
  const contact = contactVlakken([folie], plaat, "alle", 0.5);
  const d = dunsteAs(folie);
  const onder = middenVan(plaat)[d] > middenVan([folie])[d] ? -1 : 1;
  const maat = { l: g(folie.max[0] - folie.min[0]), b: g(folie.max[2] - folie.min[2]) };
  const a = uit.voeg({
    soort: "lijmen",
    // BC12: de zin noemt de plaat (het actiedeel)
    zin: zin("beeld.folieLijm", { code: plaat[0]?.code ?? "" }),
    noemt: plaat[0] ? [plaat[0].code] : [],
    // BC21: in dit beeld is de plaat het actiedeel (de lijm komt erop); de folie ligt nog klaar
    delen: delenVan(rest, (z) => (plaat.includes(z) ? "actie" : "rest")),
    symbolen: [{ soort: "lijm" }],
  });
  // de lijm alleen waar de folie op de plaat ligt (de rand rondom het venster): per stuk de overlap met de folie
  a.lijm = contact.flatMap((k) => {
    const p = plaat.find((x) => x.id === k.gastheer.blok);
    if (!p) return [];
    const [u, v] = ([0, 1, 2] as const).filter((i) => i !== d) as [0 | 1 | 2, 0 | 1 | 2];
    const u0 = Math.max(p.min[u], folie.min[u]);
    const u1 = Math.min(p.max[u], folie.max[u]);
    const v0 = Math.max(p.min[v], folie.min[v]);
    const v1 = Math.min(p.max[v], folie.max[v]);
    if (u1 - u0 < 1e-6 || v1 - v0 < 1e-6) return [];
    const h = k.actie.punten[0]![d]!;
    const punt = (x: number, y: number): Vec3 => {
      const q: Vec3 = [0, 0, 0];
      q[d] = h;
      q[u] = x;
      q[v] = y;
      return q;
    };
    return [{ blok: k.gastheer.blok, index: k.gastheer.index, punten: [punt(u0, v0), punt(u1, v0), punt(u1, v1), punt(u0, v1)] }];
  });
  a.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  const normaal: Vec3 = [0, 0, 0];
  normaal[d] = onder;
  const hoog = 20;
  const b = uit.voeg({
    soort: "plaatsen",
    zin: zin("beeld.folieLeggen", maat),
    noemt: ["rolkort.folie"],
    delen: [...delenVan(rest, (z) => (plaat.includes(z) ? "gastheer" : "rest")), ...delenVan(verplaats(actie, maal(normaal, hoog)), () => "actie")],
    symbolen: [{ soort: "aandrukken" }],
  });
  b.actieNaam = { sleutel: "rolkort.folie" };
  const m = middenVan([folie]);
  const voet: Vec3 = [m[0], m[1], m[2]];
  b.pijlen.push({ soort: "recht", van: plus(voet, maal(normaal, hoog)), naar: voet, vast: "eind" });
  return uit.lijst;
}

/**
 * H27.27, SPI2 (0.9.4): de acrylspiegel op het kale karton van de binnenkant: (a) lijm op het karton waar de acrylspiegel
 * komt (alleen binnen haar omtrek); (b) de acrylspiegel erop leggen en aandrukken. Daarna het binnenvel met het venster
 * (3 kleiner rondom), de volgende stap.
 */
function acrylBeelden(uit: Beelden, actie: Blok3D[], rest: Blok3D[]): Beeld[] {
  const spiegel = actie[0]!;
  const plaat = rest.filter((b) => b.id === spiegel.volgt || (b.stuk !== undefined && b.stuk === spiegel.volgt));
  const contact = contactVlakken([spiegel], plaat, "alle", 0.5);
  const d = dunsteAs(spiegel);
  const onder = middenVan(plaat)[d] > middenVan([spiegel])[d] ? -1 : 1;
  const [u, v] = ([0, 1, 2] as const).filter((i) => i !== d) as [0 | 1 | 2, 0 | 1 | 2];
  const maat = { l: g(spiegel.max[u] - spiegel.min[u]), b: g(spiegel.max[v] - spiegel.min[v]) };
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.acrylLijm", { code: plaat[0]?.code ?? "" }),
    noemt: plaat[0] ? [plaat[0].code] : [],
    delen: delenVan(rest, (z) => (plaat.includes(z) ? "actie" : "rest")),
    symbolen: [{ soort: "lijm" }],
  });
  // de lijm binnen de omtrek van de acrylspiegel (haar zijvlak tegen het karton)
  a.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  a.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  const normaal: Vec3 = [0, 0, 0];
  normaal[d] = onder;
  const hoog = 20;
  const b = uit.voeg({
    soort: "plaatsen",
    zin: zin("beeld.acrylLeggen", maat),
    noemt: ["rolkort.acrylspiegel"],
    delen: [...delenVan(rest, (z) => (plaat.includes(z) ? "gastheer" : "rest")), ...delenVan(verplaats(actie, maal(normaal, hoog)), () => "actie")],
    symbolen: [{ soort: "aandrukken" }],
  });
  b.actieNaam = { sleutel: "rolkort.acrylspiegel" };
  const m = middenVan([spiegel]);
  b.pijlen.push({ soort: "recht", van: plus(m, maal(normaal, hoog)), naar: m, vast: "eind" });
  return uit.lijst;
}
