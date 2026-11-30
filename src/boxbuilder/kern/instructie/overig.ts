// H25 (plan 0.8): de recepten zonder eigen hoofdstuk: karton snijden (LY8), sluiting en lusje (SU2, SU3: in 0.8.0
// W8 uitgebreid met sneden en lus; nu: plaatsen met lijm), scharnierstappen van een onderdeel (SN2) en "Klaar" (WS4).
// Geen DOM.
import { eigenBlokken } from "../onderdelen";
import { omhulling, type Blok3D } from "../ruimte";
import { standVan } from "../stand";
import { stapBlokken, context, werkstukBlokken } from "../handleiding";
import type { Beeld } from "./handeling";
import { contactVlakken, maal, middenVan, plus, verplaats, voorPunt, vrijeBaan } from "./geometrie";
import { Beelden, delenVan, isStrook, richtlijnen, zin, type ReceptContext } from "./recept";
import { scharnierBeelden } from "./scharnier";
import { lidVan } from "./samenvoegen";

/** LY8: de kartondelen plat op de tafel, in de kartonkleur, met hun codes (zoals het snijoverzicht). */
export function kartonSnijden(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, "karton");
  const blokken: Blok3D[] = [];
  let x = 0;
  let z = 0;
  let rij = 0;
  const breed = 420;
  for (const d of c.r.karton) {
    if (d.aantal <= 0) continue;
    if (x > 0 && x + d.lengte > breed) {
      x = 0;
      z += rij + 15;
      rij = 0;
    }
    blokken.push({ id: `snij:${d.code}`, code: d.code, groep: "los", materiaal: "karton", min: [x, 0, z], max: [x + d.lengte, c.t, z + d.breedte] });
    x += d.lengte + 15;
    rij = Math.max(rij, d.breedte);
  }
  uit.voeg({ soort: "snijden", zin: zin("beeld.snijden"), delen: delenVan(blokken, () => "rest"), symbolen: [{ soort: "snijden" }] });
  return uit.lijst;
}

/** SU2, SU3 (basis): de sluitingsdelen of de lusjes met lijm op hun plaats. */
export function opPlaats(c: ReceptContext): Beeld[] {
  const x = c.onderdelen.find((d) => d.id === c.stap.onderdeel);
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  const blokken = stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, ctx);
  const ids = new Set(c.stap.nieuw);
  const actie = blokken.filter((b) => ids.has(b.id));
  const rest = blokken.filter((b) => !ids.has(b.id));
  if (actie.length === 0) return [];
  const naam = x ? lidVan(c, x.id) : "lid.bak";
  const baan = vrijeBaan(actie, rest);
  if ("fout" in baan) throw new Error(`HM2: ${baan.fout} (${c.stap.id})`);
  const begin = verplaats(actie, maal(baan.weg, baan.afstand));
  const contact = contactVlakken(actie, rest);
  const sleutel = c.stap.soort === "lusje" ? "beeld.lusje" : "beeld.sluitingLijm";
  const codes = [...new Set(actie.map((b) => b.code))];
  const b = uit.voeg({ soort: "plaatsen", zin: zin(sleutel, { actie: codes.join(", ") }, { gastheer: naam }), noemt: [...codes, naam], delen: [...delenVan(rest, (z) => (contact.some((k) => k.gastheer.blok === z.id) ? "gastheer" : "rest")), ...delenVan(begin, () => "actie")], symbolen: [{ soort: "lijm" }] });
  b.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  b.beweging = { actie: actie.map((z) => z.id), richting: maal(baan.weg, -1), afstand: baan.afstand, begin: middenVan(begin), eind: middenVan(actie) };
  const r0 = maal(baan.weg, -1);
  const vp = voorPunt(begin, r0);
  b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, r0), vast: "begin" });
  b.richtlijnen = richtlijnen(begin, actie, maal(baan.weg, -1));
  uit.voeg({ soort: "aandrukken", zin: zin("beeld.sluitingAan", { actie: codes.join(", ") }), noemt: codes, delen: [...delenVan(rest, () => "rest"), ...delenVan(actie, () => "actie")], symbolen: [{ soort: "aandrukken" }] });
  return uit.lijst;
}

/** SN2: de scharnierstappen van één onderdeel (kast plat, binnenscharnieren). */
export function scharnierStap(c: ReceptContext): Beeld[] {
  const x = c.onderdelen.find((d) => d.id === c.stap.onderdeel);
  const uit = new Beelden(c, c.stap.onderdeel ?? c.stap.id);
  const ids = new Set([...c.stap.zichtbaar, ...c.stap.nieuw]);
  const blokken = x ? eigenBlokken(c.r, x, c.alle).filter((b) => ids.has(b.id)) : standVan(c.r, 0, c.alle).filter((b) => ids.has(b.id));
  return scharnierBeelden(c, blokken, c.stap.scharnieren, uit);
}

/** WS4: "Klaar": de doos dicht en open, met al het papier en linnen in kleur. */
export function klaar(c: ReceptContext): Beeld[] {
  const uit = new Beelden(c, "klaar");
  const w = werkstukBlokken(c.r);
  const ook = c.alle.filter((b) => isStrook(b) && c.voor.blokken.has(b.id));
  uit.voeg({ soort: "controleren", zin: zin("beeld.klaarDicht"), delen: delenVan(standVan(c.r, 0, [...w, ...ook]), () => "rest") });
  if ((c.r.scharnieren?.length ?? 0) > 0 || (c.r.lades?.length ?? 0) > 0 || w.some((b) => b.groep === "deksel")) {
    uit.voeg({ soort: "controleren", zin: zin("beeld.klaarOpen"), delen: delenVan(standVan(c.r, 1, [...w, ...ook]), () => "rest") });
  }
  void omhulling;
  return uit.lijst;
}
