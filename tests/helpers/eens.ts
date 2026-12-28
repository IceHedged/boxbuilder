// RS3 (0.9.7, stap F, V882): hetzelfde één keer rekenen. `npm test` draait zonder isolatie per bestand (SD16): dit geheugen
// blijft per werker staan, ook van het ene testbestand naar het andere. De functies heten zoals in src en geven hetzelfde
// terug; een test kiest met de import. De sleutel is de hele invoer (ontwerp, resultaat, instellingen) en de lijst HERZIEN
// (zonder-herzien.ts wijzigt haar), dus een andere invoer rekent altijd opnieuw.
// De uitkomst is gedeeld: wijzig haar niet. Een test die haar moet wijzigen, werkt met een kopie of neemt de functie uit src
// (net als een test die de tijd meet). Is een uitkomst (of iets uit de invoer dat erin zit) toch blijvend gewijzigd, dan ziet
// `eens` dat aan de afdruk en rekent opnieuw. Een object uit de invoer (een blok van `r`) is in de uitkomst niet altijd
// hetzelfde object: vergelijk op id. (Geprobeerd: de uitkomst bevriezen, of elke
// vraag een kopie geven. Beide gaven in `npm test` geen duidelijke winst; daarom de uitkomst zelf.)
import { createHash } from "node:crypto";
import { HERZIEN } from "../../src/boxbuilder/kern/herzien";
import type { Taal } from "../../src/i18n";
import * as stappen from "../../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates";
import * as pdf from "../../src/boxbuilder/pdf/handleiding";
import type { Instance } from "../../src/stab/kern/patroon";
import type { Step } from "../../src/stab/kern/reeks";
import type { Draad } from "../../src/stab/kern/draad";
import * as stab from "../../src/stab/teken/stappenblad";

/** JSON die niets weglaat: `undefined`, NaN, −0, Map en Set krijgen een eigen teken; een functie hoort niet in de invoer. */
function volledig(_: string, v: unknown): unknown {
  if (v === undefined) return "\u0000undefined";
  if (typeof v === "number" && (!Number.isFinite(v) || Object.is(v, -0))) return `\u0000${Object.is(v, -0) ? "-0" : v}`;
  if (v instanceof Map) return ["\u0000Map", ...v];
  if (v instanceof Set) return ["\u0000Set", ...v];
  if (typeof v === "function" || typeof v === "symbol") throw new Error("eens.ts: een functie in de invoer heeft geen sleutel");
  return v;
}
/** Voor de afdruk van een uitkomst: ook een Map of Set telt mee (`staat[].blokken`, `staat[].materiaal`); een functie is een vaste tekst. */
const metLijsten = (_: string, v: unknown): unknown => (v instanceof Map || v instanceof Set ? [...v] : typeof v === "function" ? "\u0000functie" : v);
const sleutelVan = (x: unknown): string => createHash("sha256").update(JSON.stringify(x, volledig) ?? "").digest("base64");

const geheugen = new Map<string, { uit: unknown; afdruk: string }>();
/** Zoveel uitkomsten blijven per werker staan; de langst niet gebruikte gaat eruit. */
const HOOGSTENS = 150;
const afdrukVan = (x: unknown): string => createHash("sha1").update(JSON.stringify(x, metLijsten)).digest("base64");
function eens<T>(soort: string, invoer: readonly unknown[], maak: () => T): T {
  const sleutel = [soort, HERZIEN.join(), ...invoer.map(sleutelVan)].join("|");
  let al = geheugen.get(sleutel);
  geheugen.delete(sleutel);
  if (!al || afdrukVan(al.uit) !== al.afdruk) {
    const uit = maak();
    al = { uit, afdruk: afdrukVan(uit) };
  }
  geheugen.set(sleutel, al);
  if (geheugen.size > HOOGSTENS) geheugen.delete(geheugen.keys().next().value!);
  return al.uit as T;
}

export function maakBeeldmodel(o: Ontwerp, r: TemplateResultaat, opties: { camera?: boolean; geheel?: boolean } = {}): stappen.BeeldmodelUit {
  return eens("beeldmodel", [o, r, { camera: opties.camera !== false, geheel: opties.geheel !== false }], () => stappen.maakBeeldmodel(o, r, opties));
}

export function maakHandleidingVan(o: Ontwerp, r: TemplateResultaat, taal: Taal, keuze: pdf.Exportkeuze = { aftekening: true, print: false }): pdf.Handleiding {
  return eens("handleiding", [o, r, taal, keuze], () => pdf.maakHandleidingVan(o, r, taal, keuze));
}

/** Het stappenblad van de steekbinding (niet na `zetKetens(false)`: die stand staat niet in de sleutel). */
export function maakStappenblad(inst: Instance, steps: Step[], thread: Draad, ncols: 2 | 3 = 2, simple = false): stab.Stappenblad {
  return eens("stappenblad", [inst, steps, thread, ncols, simple], () => stab.maakStappenblad(inst, steps, thread, ncols, simple));
}
