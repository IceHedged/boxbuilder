// H27.31, ZN1–ZN4 (0.9.6, stap E): de zwenkdozen van de tests van de handleiding: het voorbeeld van ZN1 (240 × 150 × 60),
// een inzet in de doos of in een zwenkbak, een lade of een deurtje in de buitenwand, gelijke bakken met inhoud, de
// splitpen van 2 en van 8 (V567) en de hoogte van de bakken aan de grenzen (ZN2: 32; V584: 121).
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { pasToe, type Gereedschap, type Weigering } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { ZWENK_LINKS, ZWENK_RECHTS } from "../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";

type Handeling = [Gereedschap, string];
const isWeigering = (x: Ontwerp | Weigering): x is Weigering => "reden" in x && "remedie" in x;

/** De Zwenkdoos van ZN1 na een rij gereedschappen (een weigering is een fout van de test), met het standaardpapier. */
export function zwenkdoos(handelingen: Handeling[] = []): Ontwerp {
  let o: Ontwerp = voorbeeldRomp("zwenk");
  for (const [g, pad] of handelingen) {
    const x = pasToe(o, g, pad);
    if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
    o = x;
  }
  return vulBekleding(o, berekenTemplate(o));
}

export const LINKS = `${ZWENK_LINKS}~0.0.0`;
export const RECHTS = `${ZWENK_RECHTS}~0.0.0`;
const INZET: Gereedschap = { soort: "inzet" };
const VAK: Gereedschap = { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } };
const lade = (kant: "links" | "rechts"): Gereedschap => ({ soort: "lade", kant });
const deur = (kant: "links" | "rechts"): Gereedschap => ({ soort: "deur", kant });
const zwenk = (x: { hb?: number; splitpen?: number }): Handeling => [{ soort: "zwenk", ...x }, ""];

export const ZWENKDOZEN: Record<string, () => Ontwerp> = {
  "het voorbeeld (leeg)": () => zwenkdoos(),
  "een inzet in de doos": () => zwenkdoos([[INZET, "0.0.0"]]),
  "een inzet in de linker zwenkbak": () => zwenkdoos([[INZET, LINKS]]),
  "een lade in de linker zwenkbak": () => zwenkdoos([[lade("links"), LINKS]]),
  "een deurtje in de rechter zwenkbak": () => zwenkdoos([[deur("rechts"), RECHTS]]),
  "vakken in beide zwenkbakken": () => zwenkdoos([[VAK, ZWENK_LINKS + "~"], [VAK, ZWENK_RECHTS + "~"]]),
  "een lade in de doos en vakken in een zwenkbak": () => zwenkdoos([[lade("rechts"), "0.0.0"], [VAK, ZWENK_LINKS + "~"]]),
  "splitpen 2": () => zwenkdoos([zwenk({ splitpen: 2 })]),
  "splitpen 8": () => zwenkdoos([zwenk({ splitpen: 8 })]),
  "hb 32 (de laagste)": () => zwenkdoos([zwenk({ hb: 32 })]),
  "hb 121 (de hoogste)": () => zwenkdoos([zwenk({ hb: 121 })]),
};

const VAKKEN3: Handeling[] = [[VAK, ""], [VAK, ""]];
/**
 * V630 (0.9.6, stap G; de antwoorden 5b en 6a bij STOP 2): wat de app toelaat en meldt. Een EIGEN lijst: de tellingen van
 * `ZWENKDOZEN` (de eindmeting van stap E) blijven zoals zij waren.
 */
export const ZWENKDOZEN_STOP2: Record<string, () => Ontwerp> = {
  "een lade met een lusje in de wand aan de naad (links)": () => zwenkdoos([[lade("rechts"), LINKS]]),
  "een lade met een halve maan in de wand aan de naad (rechts)": () => zwenkdoos([[lade("links"), RECHTS], [{ soort: "greep", greep: "halveMaan" }, RECHTS]]),
  "een lade aan de naad en een klep in het middelste vak van de doos": () => zwenkdoos([[lade("rechts"), LINKS], ...VAKKEN3, [{ soort: "dek", dek: { soort: "klep" } }, "0.1.0"]]),
  "een losse bak in de doos": () => zwenkdoos([[{ soort: "bak" }, "0.0.0"]]),
};
