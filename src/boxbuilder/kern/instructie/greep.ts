// H27, GP2, GP4 (bouwplan 0.8.6, hoofdstuk 7): de recepten van de greep van een dekseltje, klep of lade. Het lipje:
// dubbel gevouwen, 15 mm gelijmd op de onderzijde, midden op de vrije rand (onder het papier van de onderzijde, KP6).
// De knop: "prik een gat en zet de knop vast" (één beeld, GP4). Eén handeling per beeld (MH1); geen opvulbeeld (MH7).
import { context, stapBlokken } from "../handleiding";
import { LIPJE } from "../modulair/grepen";
import type { Blok3D, Vec3 } from "../ruimte";
import type { Beeld } from "./handeling";
import { contactVlakken, maal, middenVan, plus, verplaats } from "./geometrie";
import { Beelden, delenVan, g, zin, type ReceptContext } from "./recept";

/** De as van de kleinste maat van een blok (de dikte van een plaat). */
function dunsteAs(b: Blok3D): 0 | 1 | 2 {
  const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  return m.indexOf(Math.min(...m)) as 0 | 1 | 2;
}

/** GP2, GP4: de stap "lipje" of "knop" van een dekseltje, klep of lade. */
export function greepStap(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  const blokken = stapBlokken(c.r, c.stap, ctx);
  const ids = new Set(c.stap.nieuw);
  const actie = blokken.filter((b) => ids.has(b.id));
  const rest = blokken.filter((b) => !ids.has(b.id));
  if (actie.length === 0) throw new Error(`HM1: de stap ${c.stap.id} heeft geen greep`);
  const lijst = c.stap.greep === "knop" ? knopBeelden(uit, actie, rest) : lipjeBeelden(uit, actie, rest);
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
  const plaatId = actie[0]!.volgt;
  const plaat = rest.find((b) => b.id === plaatId);
  const gelijmd = actie.filter((b) => b.id.endsWith(".onder"));
  const contact = plaat ? contactVlakken(gelijmd, [plaat], "alle", 0.5) : [];
  const a = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.lipjeLijm", { l: g(LIPJE.lijm), v: g(LIPJE.vrij) }),
    noemt: ["rolkort.lipje"],
    delen: [...delenVan(rest, (z) => (z === plaat ? "gastheer" : "rest")), ...delenVan(actie, () => "actie")],
    symbolen: [{ soort: "lijm" }],
  });
  a.actieNaam = { sleutel: "rolkort.lipje" };
  a.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  a.doel = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  // de gelijmde lengte (15) langs de korte maat van het lipje op de plaat; de pijl van boven op het lipje
  const lijm = gelijmd[0];
  if (lijm && plaat) {
    const d = dunsteAs(plaat);
    const m = middenVan([lijm]);
    const langs = ([0, 1, 2] as const).filter((i) => i !== d).find((i) => Math.abs(lijm.max[i] - lijm.min[i] - LIPJE.lijm) < 1e-6) ?? 0;
    const van: Vec3 = [m[0], m[1], m[2]];
    const naar: Vec3 = [m[0], m[1], m[2]];
    van[langs] = lijm.min[langs];
    naar[langs] = lijm.max[langs];
    a.maten.push({ van, naar, waarde: LIPJE.lijm, naam: "l", hoofd: true });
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
 * GP4: de knop. Eén beeld: prik een gat (midden op de plek van de knop) en zet de knop vast. De maten geven het midden
 * van de knop vanaf de dichtstbijzijnde randen van de plaat waar hij op staat.
 */
function knopBeelden(uit: Beelden, actie: Blok3D[], rest: Blok3D[]): Beeld[] {
  const knop = actie[0]!;
  const plaat = rest.find((b) => b.id === knop.volgt);
  const as = knop.prisma?.as ?? 1;
  const m = middenVan([knop]);
  // de plaats van het gat: het midden van de knop, vanaf de dichtstbijzijnde rand van de plaat, langs de twee assen van
  // de plaat (BC12: beide maten staan in de zin)
  const assen = ([0, 1, 2] as const).filter((i) => i !== as);
  const plaatsen = assen.map((i) => {
    const vanMin = plaat ? m[i] - plaat.min[i] : 0;
    const vanMax = plaat ? plaat.max[i] - m[i] : 0;
    return { i, rand: plaat ? (vanMin <= vanMax ? plaat.min[i] : plaat.max[i]) : 0, waarde: Math.round(Math.min(vanMin, vanMax) * 10) / 10 };
  });
  const a = uit.voeg({
    soort: "plaatsen",
    zin: zin("beeld.knop", { a: g(plaatsen[0]!.waarde), b: g(plaatsen[1]!.waarde) }),
    noemt: ["rolkort.knop"],
    delen: [...delenVan(rest, (z) => (z === plaat ? "gastheer" : "rest"))],
    symbolen: [],
  });
  a.actieNaam = { sleutel: "rolkort.knop" };
  if (plaat) {
    // de knop staat op de buitenkant van de plaat: de richting van de plaat naar de knop
    const naarBuiten = m[as] >= middenVan([plaat])[as] ? 1 : -1;
    const voet: Vec3 = [m[0], m[1], m[2]];
    voet[as] = naarBuiten > 0 ? knop.min[as] : knop.max[as];
    const normaal: Vec3 = [0, 0, 0];
    normaal[as] = naarBuiten;
    // (blinde lezer F) de knop hangt boven zijn gat (2 × zijn hoogte): het gat en de maten ernaar blijven zichtbaar
    const hoog = knop.max[as] - knop.min[as];
    a.delen.push(...delenVan(verplaats(actie, maal(normaal, 2 * hoog)), () => "actie"));
    a.pijlen.push({ soort: "recht", van: plus(voet, maal(normaal, 2 * hoog)), naar: voet, vast: "eind" });
    plaatsen.forEach(({ i, rand, waarde }, k) => {
      const van: Vec3 = [voet[0], voet[1], voet[2]];
      van[i] = rand;
      a.maten.push({ van, naar: voet, waarde, naam: k === 0 ? "a" : "b", ...(k === 0 ? { hoofd: true } : {}) });
    });
  } else a.delen.push(...delenVan(actie, () => "actie"));
  return uit.lijst;
}
