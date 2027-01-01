// H27, 27.35 FA22, OB6 (0.9.12): wat vervalt als de indeling van een bak draait voor het handvat: de app vraagt dat eerst. Dit
// bestand hoort bij het venster Opbouw (het leest het gereedschap en de motor; de kern leest het niet). Geen DOM.
import { isWeigering, pasToe, type Gereedschap, type Weigering } from "../../kern/modulair/gereedschap";
import { padInRomp, rompRuimte } from "../../kern/modulair/rompen";
import type { Ontwerp } from "../../kern/ontwerp";
import { berekenTemplate } from "../../kern/templates";
import { draaiStap, metKant, WAND, type HandvatKant } from "./opbouw-handvat";

/** MR22: de kaders die in dit ontwerp gebroken zijn. */
const kaders = (o: Ontwerp): Set<string> => new Set(berekenTemplate(o).meldingen.filter((m) => m.code.startsWith("kader-")).map((m) => m.code));

/**
 * FA22, OB6: wat vervalt als het schot aan deze kant komt: de vakken ("rij.vak") waarvan de inhoud niet meekan, en een
 * losse wand als de indeling draait. Eerst alles houden; kan dat niet (het gereedschap Vakken weigert, of een kader breekt
 * naast het dikke schot), dan de vakken één voor één terug. Kan de indeling ook leeg niet: de weigering.
 */
export function handvatVervalt(o: Ontwerp, romp: string, kant: HandvatKant): string[] | Weigering {
  const ruimte = rompRuimte(o, romp);
  if (!draaiStap(o, romp, kant)) return [];
  const draai = (zonder: string[]) => {
    const { voor, naar } = draaiStap(o, romp, kant, zonder)!;
    return pasToe(voor, { soort: "indeling", vakindeling: naar } as Gereedschap, padInRomp(o, romp, ""));
  };
  const met = (zonder: string[]) => pasToe(o, { soort: "zwenk", handvat: { romp, kant, zonder, keuze: { schot: 0 } } } as Gereedschap, "");
  const wand = ruimte.losseWanden?.length ? [WAND] : [];
  const alle = Object.keys(ruimte.inhoud).sort();
  const leeg = draai([...wand, ...alle]);
  if (isWeigering(leeg)) return leeg;
  if (!alle.length) return wand;
  // een kader dat nu al breekt, of dat ook zonder inhoud breekt, ligt niet aan de inhoud
  const al = new Set([...kaders(o), ...kaders(metKant(o, romp, kant, [...wand, ...alle]))]);
  const kan = (zonder: string[]) => {
    const na = met(zonder);
    return !isWeigering(draai(zonder)) && !isWeigering(na) && ![...kaders(na)].some((c) => !al.has(c));
  };
  if (kan(wand)) return wand;
  return alle.reduce(
    (weg, sleutel) => {
      const minder = weg.filter((x) => x !== sleutel);
      return kan(minder) ? minder : weg;
    },
    [...wand, ...alle],
  );
}
