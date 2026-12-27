// 27.33, OZ1–OZ3; EK4; V643–V652 (stap C3): een zuivere functie die een ontwerp van O1 Vakkenbak, O2 Scharnierdoos of
// de Bakkentoren omzet in een modulair ontwerp (basis bak, scharnier, toren). De invoertabel:
// docs/0.9.7/stap-b/omzetten-invoertabel.md. Geen DOM, geen bijwerking. Twee aanroepen (V645): een nieuw ontwerp uit
// het menu (ui/BoxApp.svelte) en elk bestand, na het schema (kern/bestand.ts, leesOntwerp).
import type { Ontwerp, Segment, Vakindeling } from "../ontwerp";
import { BAKKENTOREN, torenMaten } from "../templates/bakkentoren";
import { O1 } from "../templates/o1-vakkenbak";
import { O2 } from "../templates/o2-scharnierdoos";
import { legeRuimte, type Modulair, type Romp } from "./boom";
import { metTorenInvoer, ruimteLeeg } from "./rompen";

/** OZ1: de templates die een modulaire basis worden, met hun basis (MA2; 27.31, TO1). */
const BASIS_VAN = { o1: "bak", o2: "scharnier", bakkentoren: "toren" } as const;
type Oud = keyof typeof BASIS_VAN;

const isOud = (t: string): t is Oud => t in BASIS_VAN;

/**
 * EK4, V647: een ontwerp in de vrije modus, met open handelingen van Vrij boetseren of
 * met eigen onderdelen houdt de oude template: een modulaire doos kent Vrij boetseren niet (V648). De
 * sluiting telt niet mee. De voorwaarde geldt bij elk openen opnieuw.
 */
export function houdtOudeTemplate(o: Ontwerp): boolean {
  return o.modus === "vrij" || (o.wijzigingslog?.length ?? 0) > 0 || Object.keys(o.onderdelen ?? {}).length > 0;
}

/**
 * OZ2, V844: een laag zonder regel in `rompen` krijgt één vak in de standaard: richting lengte, doorlopend, geen vaste maat.
 * Wijkt de laag daarvan af (ook met één vak), dan gaat haar vakindeling mee. `ruimteLeeg` kijkt alleen of er inhoud is.
 */
const isStandaardLaag = (v: Vakindeling): boolean => ruimteLeeg(legeRuimte(v)) && v.richting === "lengte" && v.methode === "doorlopend" && v.rijen[0]!.vastMm === undefined;

/** Het segment zonder zijn vakindeling (de schothoogte blijft, MA7); niets over: undefined. */
function zonderVakindeling(s: Segment | undefined): Segment | undefined {
  if (!s) return undefined;
  const { vakindeling: _v, ...rest } = s;
  void _v;
  return Object.keys(rest).length > 0 ? rest : undefined;
}

/** De segmenten met `nieuw` op de plaats van de genoemde; een segment dat leeg is, valt weg; geen segment over: geen veld. */
function metSegmenten(o: Ontwerp, nieuw: Record<string, Segment | undefined>): Pick<Ontwerp, "segmenten"> {
  const alle: Record<string, Segment> = {};
  for (const [id, s] of Object.entries(o.segmenten ?? {})) {
    if (!(id in nieuw)) alle[id] = s;
    else if (nieuw[id]) alle[id] = nieuw[id]!;
  }
  return Object.keys(alle).length > 0 ? { segmenten: alle } : {};
}

/**
 * OZ2: het modulaire ontwerp met dezelfde stuklijst en dezelfde maten. Een ontwerp van een andere template, en een
 * ontwerp dat de oude template houdt (EK4): het object zelf.
 * (1) `template: "modulair"` en `modulair.basis` uit de oude template.
 * (2) MA7: de vakindeling van het segment "bak" is de vakindeling van de ruimte van de doos; ontbreekt zij, dan de
 *     standaard van de template (O1: 3 + 3, H12.4; O2: 2 vakken), want de modulaire doos kent die standaard niet.
 * (3) MR15: de schakelaar Deksel van O1 (`parameters.deksel` = 1) is `modulair.deksel`; de parameter gaat weg.
 * (4) 27.31, TO1, RP1: de toren: laag 1 is `modulair.ruimte`, laag 2 … n een romp in `modulair.rompen`; een laag met
 *     één vak in de standaard krijgt geen regel (V844). De vakindeling van een laag boven n vervalt (antwoord 5b van STOP 1, V645); de
 *     toren gebruikte haar al niet.
 * (5) Al het andere blijft (naam, parameters, instellingen, papier, bekleding, sluiting, schothoogte). Er komt geen veld
 *     voor de kaart (antwoord 6b, V649).
 */
export function zetOm(o: Ontwerp): Ontwerp {
  if (!isOud(o.template) || houdtOudeTemplate(o)) return o;
  const { segmenten: _s, ...rest } = o;
  void _s;
  const kopie = (v: Vakindeling): Vakindeling => structuredClone(v);

  if (o.template === "bakkentoren") {
    // K3: 2 ≤ n ≤ 12 (dezelfde functie als de template; een bestand zonder Ab, Db of n krijgt daar de standaard)
    const n = torenMaten(metTorenInvoer(o)).n;
    const standaard = (id: string): Vakindeling | undefined => BAKKENTOREN.segmenten[id];
    const laag = (k: number): Vakindeling | undefined => o.segmenten?.[`laag${k}`]?.vakindeling ?? standaard(`laag${k}`);
    const eerste = laag(1);
    const rompen: Record<string, Romp> = {};
    const nieuw: Record<string, Segment | undefined> = { laag1: zonderVakindeling(o.segmenten?.laag1) };
    // Antwoord 5b van STOP 1 (V645): van een laag boven n blijft de vakindeling niet staan
    for (const id of Object.keys(o.segmenten ?? {})) if (/^laag\d+$/.test(id) && Number(id.slice(4)) > n) nieuw[id] = zonderVakindeling(o.segmenten![id]);
    for (let k = 2; k <= n; k++) {
      const v = laag(k);
      nieuw[`laag${k}`] = zonderVakindeling(o.segmenten?.[`laag${k}`]);
      if (!v) continue;
      if (!isStandaardLaag(v)) rompen[`laag${k}`] = { ruimte: legeRuimte(kopie(v)) };
    }
    const modulair: Modulair = { basis: "toren", ruimte: legeRuimte(eerste ? kopie(eerste) : undefined), ...(Object.keys(rompen).length > 0 ? { rompen } : {}) };
    return { ...rest, template: "modulair", ...metSegmenten(o, nieuw), modulair };
  }

  const info = o.template === "o1" ? O1 : O2;
  const vakindeling = kopie(o.segmenten?.bak?.vakindeling ?? info.segmenten.bak!);
  const { deksel, ...parameters } = o.parameters;
  // MR15: alleen de basis bak heeft de schakelaar; O1 leest precies de waarde 1 (o1-vakkenbak.ts:37)
  const metDeksel = o.template === "o1" && deksel?.waarde === 1;
  const modulair: Modulair = { basis: BASIS_VAN[o.template], ...(metDeksel ? { deksel: true } : {}), ruimte: legeRuimte(vakindeling) };
  return {
    ...rest,
    template: "modulair",
    // O2 leest `deksel` niet: daar blijft de parameter liggen zoals hij was
    parameters: o.template === "o1" ? parameters : o.parameters,
    ...metSegmenten(o, { bak: zonderVakindeling(o.segmenten?.bak) }),
    modulair,
  };
}
