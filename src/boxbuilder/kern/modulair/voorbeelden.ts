// H27 (27.13), bouwplan 0.8.5, 3.5: de vier voorbeelden als ontwerp. De gegevens staan in voorbeeld-bomen.ts.
import { vulBekleding } from "../bekleding/toewijzing";
import type { Ontwerp, Parameter } from "../ontwerp";
import { nieuwOntwerpVan } from "../templates";
import { VOORBEELDEN, type VoorbeeldNaam } from "./voorbeeld-bomen";

export { VOORBEELDEN, type Voorbeeld, type VoorbeeldNaam } from "./voorbeeld-bomen";

const NAMEN: Record<VoorbeeldNaam, { nl: string; en: string }> = {
  leeg: { nl: "Lege basisdoos", en: "Empty base box" },
  naaidoos: { nl: "Naaidoos", en: "Sewing box" },
  schrijfdoos: { nl: "Schrijfdoos", en: "Writing box" },
  bakInBak: { nl: "Bak in bak", en: "Tray in tray" },
  sieradendoos: { nl: "Sieradendoos", en: "Jewellery box" },
  theedoos: { nl: "Theedoos", en: "Tea box" },
  luikjes: { nl: "Doos met luikjes", en: "Box with hatches" },
  ladedoos: { nl: "Ladedoos", en: "Drawer box" },
  magneetInzet: { nl: "Magneetdoos met inzet", en: "Magnetic box with insert" },
  magneetLade: { nl: "Magneetdoos met lade", en: "Magnetic box with drawer" },
  sieradendoosVanger: { nl: "Sieradendoos met ladevanger", en: "Jewellery box with drawer catch" },
  theedoosMagneet: { nl: "Theedoos met magneten", en: "Tea box with magnets" },
  luikjesMagneet: { nl: "Doos met luikjes met magneet", en: "Box with hatches with a magnet" },
  venster: { nl: "Doos met venster", en: "Box with a window" },
  magneetPen: { nl: "Magneetdoos met pen en lus", en: "Magnetic box with peg and loop" },
  magneetFolie: { nl: "Magneetdoos met magneetfolie", en: "Magnetic box with magnetic sheet" },
  inzetEigen: { nl: "Inzet met eigen vorm", en: "Insert with own shape" },
  materiaal: { nl: "Doos met eigen dikten", en: "Box with own board thicknesses" },
  dekDeurWand: { nl: "Doos met klepstop, valklep en geheim vak", en: "Box with check strap, drop flap and secret compartment" },
  vrijeVorm: { nl: "Doos met grijpgat, bed en acrylspiegel", en: "Box with finger hole, bed and acrylic mirror" },
  ladekastje: { nl: "Ladekastje met frontplaten", en: "Small chest of drawers with drawer fronts" },
};

/** Een voorbeeld als nieuw ontwerp. De kaarten (leeg, naaidoos, schrijfdoos, sieradendoos, theedoos, luikjes, ladedoos) zijn gelijk aan hun kaart in het hoofdmenu. */
export function voorbeeld(naam: VoorbeeldNaam, taal: "nl" | "en" = "nl"): Ontwerp {
  const v = VOORBEELDEN[naam];
  if (v.kaart) return inTaal(nieuwOntwerpVan("modulair", taal, naam, NAMEN[naam][taal]), taal);
  const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
  const o = nieuwOntwerpVan("modulair", taal, undefined, NAMEN[naam][taal]);
  const sluiting = (v as { sluiting?: Ontwerp["sluiting"] }).sluiting;
  return inTaal(vulBekleding({ ...o, parameters: { ...o.parameters, Li: par(v.invoer.Li), Wi: par(v.invoer.Wi), Hi: par(v.invoer.Hi) }, modulair: structuredClone(v.modulair), ...(sluiting ? { sluiting: structuredClone(sluiting) } : {}), bekleding: [] }), taal);
}

/** Bouwplan 0.8.8, stap I (eigen paginacontrole, Engels): de voorwerpen van een voorbeeld heten in het Engels Engels ("Put Bottle in the cut-out", was "Flesje"). */
const VOORWERP_EN: Record<string, string> = { Flesje: "Bottle", Sleutel: "Key" };
function inTaal(o: Ontwerp, taal: "nl" | "en"): Ontwerp {
  if (taal === "nl" || !o.modulair) return o;
  const tekst = JSON.stringify(o.modulair).replace(/"naam":"([^"]*)"/g, (m, n: string) => (VOORWERP_EN[n] ? `"naam":"${VOORWERP_EN[n]}"` : m));
  return { ...o, modulair: JSON.parse(tekst) as Ontwerp["modulair"] };
}
