// H27, 27.31 TO2, LO2, ZN1 met RP4 (V631; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G; het antwoord 7b bij STOP 2):
// een klep die onder de rand van haar romp ligt (in de eigen ruimte van een cel, of in een losse bak onder een hoger
// niveau) en naar een wand van die romp scharniert, stoot tegen die wand: zij draait 10° voorbij rechtop (KP2) en ligt dan
// in de wand (V567 (4), V573 (3)). De zwenkniveaus weigeren zo'n klep (`zwenkKlepWand`, zwenk.ts). De toren en de
// ladetoren laten haar toe; de botsingscontrole KB5 meldt haar dan met deze reden en remedie (`botsRegels`). Dit bestand
// zoekt die kleppen, bij elke basis met meer rompen. Zuivere functies, geen DOM.
import type { Ontwerp } from "../ontwerp";
import { BASIS } from "./basis";
import { alleRuimtes, STANDAARD_MODULAIR, type Kant } from "./boom";
import { alleRuimteMaten, buitenwanden, doosMaten } from "./cellen";
import { alleRompen, meerRompen, metTorenInvoer, padInRomp, ruimteLeeg } from "./rompen";

/** V631: een klep onder de rand die naar een wand van haar romp scharniert: het pad van haar cel (met de romp) en de kant. */
export interface KlepOnderRand {
  pad: string;
  romp: string;
  kant: Kant;
}

/**
 * V631 (V567 (4), V573 (3)): de kleppen onder de rand van hun romp die naar een wand van die romp scharnieren. Een klep
 * op het bovenste niveau (op elke diepte) komt boven de rand en valt er niet onder. KP1: zonder gekozen kant scharniert
 * een klep achter. Een doos met één romp: geen (daar bestaat hetzelfde gat en blijft het, G22).
 */
export function kleppenOnderRand(ontwerp: Ontwerp): KlepOnderRand[] {
  if (ontwerp.template !== "modulair" || !meerRompen(ontwerp)) return [];
  // TO1: een toren heeft geen Li, Wi en Hi: de maten van haar bakken komen uit haar eigen invoer
  const o = BASIS[(ontwerp.modulair ?? STANDAARD_MODULAIR).basis].rompen === "lagen" ? metTorenInvoer(ontwerp) : ontwerp;
  const uit: KlepOnderRand[] = [];
  for (const r of alleRompen(o)) {
    const md = r.ontwerp.modulair ?? STANDAARD_MODULAIR;
    if (ruimteLeeg(md.ruimte)) continue;
    // de wanden van de romp die een cel raakt, en of zij bovenaan ligt, op elke diepte (zoals `zwenkFouten`)
    const raakt = new Map<string, Kant[]>();
    const bovenaan = new Map<string, boolean>();
    for (const rm of alleRuimteMaten(doosMaten(r.ontwerp))) {
      const ouder = rm.pad === "" ? undefined : (raakt.get(rm.pad) ?? []);
      const ouderBoven = rm.pad === "" || !!bovenaan.get(rm.pad);
      for (const v of rm.vakken) {
        const w = buitenwanden(v, rm.netto).map((z) => z.kant).filter((k) => !ouder || ouder.includes(k));
        for (const [j, c] of v.niveaus.entries()) {
          raakt.set(c.pad, w);
          bovenaan.set(c.pad, ouderBoven && j === v.niveaus.length - 1);
        }
      }
    }
    for (const x of alleRuimtes(md)) {
      for (const [sleutel, niveaus] of Object.entries(x.ruimte.inhoud)) {
        niveaus.forEach((niveau, i) => {
          if (niveau.dek?.soort !== "klep") return;
          const binnen = `${x.pad ? `${x.pad}/` : ""}${sleutel}.${i}`;
          const kant = niveau.dek.kant ?? "achter";
          if (!bovenaan.get(binnen) && (raakt.get(binnen) ?? []).includes(kant)) uit.push({ pad: padInRomp(o, r.romp, binnen), romp: r.romp, kant });
        });
      }
    }
  }
  return uit;
}
