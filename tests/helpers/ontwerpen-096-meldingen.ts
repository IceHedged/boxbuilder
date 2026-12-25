// H27.31, V630, V631 (0.9.6, stap G; de antwoorden 5b, 6a en 7b bij STOP 2): de ontwerpen van de UI-test
// tests/ui/vormen-096-meldingen.spec.ts, als bestanden in tests/fixtures/0.9.6 (Playwright kan de kern niet laden).
// tests/h27-096-zwenk-meldingen.test.ts bewaakt dat elk bestand letter voor letter is wat de gereedschappen bouwen.
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { legeRuimte } from "../../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import type { Ruimte } from "../../src/boxbuilder/kern/modulair/boom";
import { ladetoren, LEEG, reeks } from "./ladetorens";

type Stap = [Gereedschap, string];
const bouw = (basis: Ontwerp, naam: string, stappen: Stap[]): Ontwerp =>
  vulBekleding(
    stappen.reduce<Ontwerp>((o, [g, pad]) => {
      const na = pasToe(o, g, pad);
      if ("reden" in na) throw new Error(`weigering: ${na.reden}`);
      return na;
    }, { ...basis, naam }),
  );
const VAK: Gereedschap = { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } };
const NIVEAU: Gereedschap = { soort: "niveau" };
const klep = (kant: "voor" | "achter" | "links" | "rechts"): Gereedschap => ({ soort: "dek", dek: { soort: "klep", kant } });
const legeLadetoren = (): Ontwerp => {
  const o = voorbeeldRomp("ladetoren");
  const { rompen: _r, ...m } = o.modulair!;
  void _r;
  return { ...o, modulair: { ...m, ruimte: legeRuimte() } };
};

/** LC2: een klep recht boven één lade staat alleen in een bestand (het gereedschap legt boven een lade een vast dek). */
const klepOpLade = (): Ruimte => ({ ...LEEG(), inhoud: { "0.0": [{ dek: { soort: "klep" }, module: { soort: "lade", kant: "voor" } }] } }) as unknown as Ruimte;

export const MELDING_ONTWERPEN: Record<string, () => Ontwerp> = {
  // V632 (5): de lade aan de naad en een klep die van haar af scharniert (alleen kruiselings: de lade uit, de klep half open)
  "meldingen-zwenk-naadlade-kruis": () => bouw(voorbeeldRomp("zwenk"), "Zwenkdoos met lade aan de naad en klep naar rechts", [[{ soort: "lade", kant: "rechts" }, "zwenkLinks~0.0.0"], [VAK, ""], [VAK, ""], [klep("rechts"), "0.1.0"]]),
  // V627 (2b): een bestand van 0.9.6 van vóór V627: op de bovenste lade van de rechter romp een frontplaat van 3
  "meldingen-ladetoren-frontplaat": () => ({ ...ladetoren(reeks(3, 40), reeks(3, 40, {}, { frontplaat: { dikte: 3 } })), naam: "Ladetoren met frontplaat uit een bestand" }),
  // V629 (4a), V632 (4): een klep met een lipje recht boven één lade in elke romp, uit een bestand
  "meldingen-ladetoren-lipje": () => ({ ...ladetoren(klepOpLade(), klepOpLade()), naam: "Ladetoren met klep met lipje boven een lade" }),
  // V630 (5b): een lade met een lusje in de wand van de linker zwenkbak aan de naad, en een klep in het middelste vak van de doos
  "meldingen-zwenk-naadlade": () => bouw(voorbeeldRomp("zwenk"), "Zwenkdoos met lade aan de naad", [[{ soort: "lade", kant: "rechts" }, "zwenkLinks~0.0.0"], [VAK, ""], [VAK, ""], [{ soort: "dek", dek: { soort: "klep" } }, "0.1.0"]]),
  // V630 (6a): een losse bak in de doos (zij raakt de linker- en de rechterwand)
  "meldingen-zwenk-losse-bak": () => bouw(voorbeeldRomp("zwenk"), "Zwenkdoos met losse bak", [[{ soort: "bak" }, "0.0.0"]]),
  // V631 (7b): een klep onder de rand die naar de voorwand scharniert, in bak 2 van de toren
  "meldingen-toren-klep-wand": () => bouw(voorbeeldRomp("torenDeksel"), "Toren met klep onder de rand", [[NIVEAU, "laag2~0.0.0"], [VAK, "laag2~0.0.0"], [klep("voor"), "laag2~0.0.0/0.0.0"]]),
  // V631 (7b): hetzelfde in de linker romp van de ladetoren, naar de linkerwand (V633: was de achterwand; daar staat de
  // scharniersteun van 41 breed in de handleiding op haar rand, BC31, zoals in elke gewone doos: O-096-70)
  "meldingen-ladetoren-klep-wand": () => bouw(legeLadetoren(), "Ladetoren met klep onder de rand", [[NIVEAU, "0.0.0"], [VAK, "0.0.0"], [klep("links"), "0.0.0/0.0.0"]]),
};
