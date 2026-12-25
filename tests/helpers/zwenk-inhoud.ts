// H27.31, ZN1–ZN4 (versie 0.9.6): de hulp van tests/h27-096-zwenk-inhoud.test.ts en tests/h27-096-zwenk-inhoud-2.test.ts
// (stap F, RS3: in tweeën, elk bestand onder 5 s).
import { type Ruimte } from "../../src/boxbuilder/kern/modulair/boom";
import { pasToe, zetDoosMaat, type Gereedschap, type Weigering } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { metRompRuimte, ZWENK_LINKS, ZWENK_RECHTS } from "../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zwenkMaten } from "../../src/boxbuilder/kern/modulair/zwenk";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";
import en from "../../src/i18n/en.json";
import nl from "../../src/i18n/nl.json";

export type Stap = [Gereedschap, string];
export const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
/** Een rij gereedschappen; de uitkomst is het ontwerp of de eerste weigering. */
export const stappen = (o: Ontwerp, lijst: Stap[]): Ontwerp | Weigering => {
  let x: Ontwerp | Weigering = o;
  for (const [g, pad] of lijst) {
    if (isW(x)) return x;
    x = pasToe(x, g, pad);
  }
  return x;
};
export const doe = (o: Ontwerp, lijst: Stap[]): Ontwerp => {
  const x = stappen(o, lijst);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
/** De code van de weigering ("zwenkRand"), of "" als het gereedschap het aanvaardt. */
export const code = (o: Ontwerp, lijst: Stap[]): string => {
  const x = stappen(o, lijst);
  return isW(x) ? (/^weiger\.(.+)\.reden$/.exec(x.reden)?.[1] ?? x.reden) : "";
};
export const ZD = voorbeeldRomp("zwenk");
export const M = zwenkMaten(ZD);
export const L = `${ZWENK_LINKS}~0.0.0`;
export const R = `${ZWENK_RECHTS}~0.0.0`;
export const KANTEN = ["voor", "achter", "links", "rechts"] as const;
export type K = (typeof KANTEN)[number];
export const dek = (soort: "klep" | "los" | "vast" | "schuif", pad: string, kant?: K, greep?: "knop"): Stap => [{ soort: "dek", dek: { soort, ...(kant ? { kant } : {}), ...(greep ? { greep } : {}) } } as Gereedschap, pad];
export const lade = (pad: string, kant: K): Stap => [{ soort: "lade", kant }, pad];
export const deur = (pad: string, kant: K): Stap => [{ soort: "deur", kant }, pad];
export const knop = (pad: string): Stap => [{ soort: "greep", greep: "knop" }, pad];
export const plateau = (pad: string): Stap => [{ soort: "plateau" }, pad];
export const vak = (pad = ""): Stap => [{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, pad];
export const hb = (waarde: number): Stap => [{ soort: "zwenk", hb: waarde }, ""];
/** Een doos met de basis bak en deze binnenmaten: daar gelden de regels van de zwenkniveaus niet ("uit een bestand"). */
export const kaal = (Li: number, Wi: number, Hi: number): Ontwerp => {
  let o = voorbeeld("leeg");
  for (const [naam, w] of [["Li", Li], ["Wi", Wi], ["Hi", Hi]] as const) {
    const x = zetDoosMaat(o, naam, w);
    if (isW(x)) throw new Error("weigering");
    o = x;
  }
  return o;
};
/** De ruimte van een doos met deze maten na een rij gereedschappen, buiten de regels van de zwenkniveaus om. */
export const ruimteVan = (maat: [number, number, number], lijst: Stap[]): Ruimte => doe(kaal(...maat), lijst).modulair!.ruimte;
export const DOOS: [number, number, number] = [240, 150, 60];
export const BAK: [number, number, number] = [117, 150, 38];
/** "Uit een bestand": de inhoud staat in het ontwerp zonder dat het gereedschap haar toetste. */
export const uitBestand = (romp: string, lijst: Stap[], o: Ontwerp = ZD): Ontwerp => metRompRuimte(o, romp, ruimteVan(romp === "bak" ? DOOS : BAK, lijst));
export const meldingen = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((m) => m.code.startsWith("zwenk-"));
export const teksten = [nl, en] as Record<string, string>[];
export const NIEUW = ["zwenkRand", "zwenkNaadWand", "zwenkKlepNaad", "zwenkKlepWand", "zwenkFrontplaat", "zwenkSplitpen"] as const;
