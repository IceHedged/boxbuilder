// Bouwplan 0.8.4, hoofdstuk 8 (MP1–MP8): materiaalprofielen.
// Een profiel = naam + dikte grijsbord (t), dikte linnen (l), speling kraag (sk), omslag (o), flap (f) en binnenbodem.
// Het ontwerp bewaart de naam (materiaalprofiel, optioneel, G2) én de waarden zelf in de instellingen (MP3):
// een ontwerp opent dus ook zonder het profiel. De rekenregels lezen alleen de instellingen.
import { isStandaardPas, PASVELDEN, pasregels, type Pasregels } from "./modulair/pasregels";
import { standaardInstellingen, type Binnenbodem, type Ontwerp } from "./ontwerp";

export interface Materiaalprofiel {
  naam: string;
  t: number;
  l: number;
  sk: number;
  o: number;
  f: number;
  binnenbodem: Binnenbodem;
  /** H27, MS4 (bouwplan 0.8.5 MK9): de groep Pasregels (MS1–MS3); een profiel zonder deze groep: de standaard. */
  pas?: Pasregels;
}

/** MP1: de zes waarden van een profiel, in deze volgorde. */
export const PROFIELVELDEN = ["t", "l", "sk", "o", "f", "binnenbodem"] as const;

/** MP2: het eerste profiel: de standaardinstellingen (H1). */
export function standaardProfiel(taal: "nl" | "en"): Materiaalprofiel {
  const s = standaardInstellingen;
  return { naam: taal === "nl" ? "Standaard" : "Standard", t: s.t, l: s.l, sk: s.sk, o: s.o, f: s.f, binnenbodem: s.binnenbodem };
}

/** MP4: een profiel kiezen zet de naam en alle zes waarden. Geen bijwerkingen: een nieuw ontwerp. */
export function pasProfielToe(o: Ontwerp, p: Materiaalprofiel): Ontwerp {
  return {
    ...o,
    materiaalprofiel: p.naam,
    instellingen: metPas({ ...o.instellingen, t: p.t, l: p.l, sk: p.sk, o: p.o, f: p.f, binnenbodem: p.binnenbodem }, p.pas),
  };
}

/** MS4: de pasregels in de instellingen; de standaard staat er niet in (een bestand zonder deze waarden = de standaard). */
function metPas(i: Ontwerp["instellingen"], pas: Pasregels | undefined): Ontwerp["instellingen"] {
  const { pas: _oud, ...rest } = i;
  void _oud;
  return pas && !isStandaardPas(pas) ? { ...rest, pas: { ...pas } } : rest;
}

/** De zes waarden van een ontwerp (ontbrekend = standaard), als profiel met deze naam. */
export function profielUit(o: Ontwerp, naam: string): Materiaalprofiel {
  const w = <K extends (typeof PROFIELVELDEN)[number]>(k: K) => (o.instellingen[k] ?? standaardInstellingen[k]) as unknown as Materiaalprofiel[K];
  const pas = pasregels(o);
  return { naam, t: w("t"), l: w("l"), sk: w("sk"), o: w("o"), f: w("f"), binnenbodem: w("binnenbodem"), ...(isStandaardPas(pas) ? {} : { pas }) };
}

export type Profielstatus =
  | { soort: "profiel"; profiel: Materiaalprofiel; gewijzigd: boolean }
  /** MP8: geen profiel (oud bestand) of een profiel dat niet meer in de lijst staat */
  | { soort: "eigen"; naam?: string };

/** MP3, MP5: het gekozen profiel en of een van de zes waarden ervan afwijkt (• naast de naam). */
export function profielStatus(o: Ontwerp, lijst: readonly Materiaalprofiel[]): Profielstatus {
  if (!o.materiaalprofiel) return { soort: "eigen" };
  const profiel = lijst.find((p) => p.naam === o.materiaalprofiel);
  if (!profiel) return { soort: "eigen", naam: o.materiaalprofiel };
  const nu = profielUit(o, profiel.naam);
  // MS4: ook een pasregel die afwijkt van het profiel telt als gewijzigd
  const pasNu = pasregels(o);
  const pasProfiel = pasregels({ instellingen: profiel.pas ? { pas: profiel.pas } : {} });
  return { soort: "profiel", profiel, gewijzigd: PROFIELVELDEN.some((k) => nu[k] !== profiel[k]) || PASVELDEN.some((k) => pasNu[k] !== pasProfiel[k]) };
}
