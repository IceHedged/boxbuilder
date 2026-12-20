// Bouwplan 0.9, ronde 0.9.3 (versie 0.9.4): de nieuwe ontwerpen van 27.27 (vrij gat, venster met een vorm, acrylspiegel,
// plateau, maat van het voorwerp). Eén lijst voor de beeldcontrole (stap E) en de matrix (MT53, stap F).
import type { Dek, Niveau, VrijGat } from "../../src/boxbuilder/kern/modulair/boom";
import { voorbeeld } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import { isWeigering, pasToe } from "../../src/boxbuilder/kern/modulair/gereedschap";

import { STANDAARD_VOORWERPEN } from "../../src/boxbuilder/kern/voorwerpen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { metNiveau } from "./ontwerpen-093";

const metDek = (o: Ontwerp, vak: string, i: number, dek: Dek): Ontwerp => metNiveau(o, vak, i, (n: Niveau) => ({ ...n, dek }));
const metGaten = (o: Ontwerp, vak: string, i: number, gaten: VrijGat[]): Ontwerp => metNiveau(o, vak, i, (n: Niveau) => ({ ...n, gaten }));
const zet = (o: Ontwerp, g: Parameters<typeof pasToe>[1], pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`${g.soort}: ${x.reden}`);
  return x;
};
const fles = STANDAARD_VOORWERPEN[0]!;

/** De ontwerpen van 0.9.4, elk met papier op elk vlak (H16.2, zoals de Studio). */
export const nieuweOntwerpen094 = (): [string, Ontwerp][] => {
  const leeg = voorbeeld("leeg", "nl");
  const luik = voorbeeld("luikjes", "nl");
  const naai = voorbeeld("naaidoos", "nl");
  const lijst: [string, Ontwerp][] = [
    ["gat cirkel", metGaten(leeg, "0.0", 0, [{ kant: "voor", vorm: { vorm: "cirkel", x: 102, y: 36, l: 30, b: 30 } }])],
    ["gat ovaal", metGaten(leeg, "0.0", 0, [{ kant: "links", vorm: { vorm: "ovaal", x: 60, y: 36, l: 40, b: 24 } }])],
    ["gat afgerond", metGaten(leeg, "0.0", 0, [{ kant: "voor", vorm: { vorm: "afgerond", x: 102, y: 36, l: 50, b: 24, straal: 6 } }])],
    ["venster ovaal", metDek(luik, "0.0", 0, { soort: "klep", venster: { x: 20, y: 20, l: 35.5, b: 45, vorm: "ovaal", folie: true } })],
    ["acrylspiegel klep", metDek(luik, "0.0", 0, { soort: "klep", acrylspiegel: {} })],
    ["acrylspiegel ovaal", metDek(luik, "0.0", 0, { soort: "klep", acrylspiegel: { vorm: { vorm: "ovaal", x: 37.75, y: 42.5, l: 35.5, b: 45 } } })],
    ["acrylspiegel basis", { ...naai, modulair: { ...naai.modulair!, acrylspiegel: {} } }],
    ["plateau bed", zet(naai, { soort: "plateau", type: "bed", lagen: 3, voorwerp: fles }, "0.1.0")],
    ["plateau door", zet(naai, { soort: "plateau", type: "door", lagen: 3, voorwerp: fles }, "0.1.0")],
    ["plateau bed 2 lagen", zet(naai, { soort: "plateau", type: "bed", lagen: 2, voorwerp: fles }, "0.1.0")],
  ];
  return lijst.map(([n, o]) => [n, vulBekleding(o)]);
};
