// Versie 0.9.7, stap D (V833 … V843): de ontwerpen van tests/h27-097-bediening-3d.test.ts en van
// tests/ui/bediening-3d-097.spec.ts. De Vitest-test bewaakt dat de bestanden in tests/fixtures/0.9.7/ gelijk zijn aan
// deze ontwerpen; de Playwright-test opent die bestanden in de draaiende app (zoals ontwerpen-096-3d.ts).
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import type { Gereedschap } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";
import { bouw } from "./ontwerpen-096-3d";
import { LINKS, zwenkdoos } from "./zwenkdozen";

const MIDDEN: [Gereedschap, string] = [{ soort: "indeling", vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 2 }, { aandeel: 1 }] }] } }, ""];
const papier = (o: Ontwerp): Ontwerp => vulBekleding(o, berekenTemplate(o));
const leeg = (stappen: [Gereedschap, string][]) => papier(bouw(voorbeeld("leeg"), stappen));

export const ONTWERPEN_097 = {
  /** SI3: een etiketvak op de voorwand. */
  etiket: () => leeg([[{ soort: "etiketvak", kant: "voor" }, "0.0.0"]]),
  /** GP5: een losse bak met een duimuitsparing onder een schuifdeksel met een duimuitsparing. */
  "twee-duimen": () =>
    leeg([
      [{ soort: "bak" }, "0.0.0"],
      [{ soort: "greep", greep: "duim" }, "0.0.0"],
      [{ soort: "dek", dek: { soort: "schuif" } }, "0.0.0"],
      [{ soort: "greep", greep: "duim", doel: "dek" }, "0.0.0"],
    ]),
  /** MR20: twee losse bakken op elkaar, elk met lussen. */
  "bakken-op-elkaar": () => leeg([[{ soort: "niveau" }, "0.0.0"], [{ soort: "bak" }, "0.0.0"], [{ soort: "bak" }, "0.0.1"]]),
  /** MR20: een losse bak met lussen onder een dekseltje. */
  "bak-dekseltje": () => leeg([[{ soort: "bak" }, "0.0.0"], [{ soort: "dek", dek: { soort: "los" } }, "0.0.0"]]),
  /** MU9: een klep in een losse bak. */
  "bak-klep": () => leeg([[{ soort: "bak" }, "0.0.0"], [{ soort: "dek", dek: { soort: "klep" } }, "0.0.0/0.0.0"]]),
  /** MU42, RP1: een klep met een venster in de linker zwenkbak. */
  "venster-links": () => zwenkdoos([[{ soort: "dek", dek: { soort: "klep", kant: "voor" } }, LINKS], [{ soort: "venster", aan: true }, LINKS]]),
  /** M10, V565: de toren met een los deksel. */
  "toren-los-deksel": () => papier(voorbeeldRomp("torenDeksel")),
  /** V630: een losse bak in de doos, onder de open zwenkbakken. */
  "zwenk-bak": () => zwenkdoos([[{ soort: "bak" }, "0.0.0"]]),
  /** V567, V632: een lade aan de naad en een inzet in het (brede) middelste vak van de doos: haar baan ligt voor de open lade. */
  "zwenk-naad-inzet": () => zwenkdoos([[{ soort: "lade", kant: "rechts" }, LINKS], MIDDEN, [{ soort: "inzet" }, "0.1.0"]]),
} satisfies Record<string, () => Ontwerp>;
export type Ontwerp097 = keyof typeof ONTWERPEN_097;
export const BESTAND_097 = (n: string) => `tests/fixtures/0.9.7/${n}.boxbuilder`;
