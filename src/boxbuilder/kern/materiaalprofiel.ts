// Bouwplan 0.8.4, hoofdstuk 8 (MP1–MP8): materiaalprofielen.
// Een profiel = naam + dikte grijsbord (t), dikte linnen (l), speling kraag (sk), omslag (o), flap (f) en binnenbodem.
// Het ontwerp bewaart de naam (materiaalprofiel, optioneel, G2) én de waarden zelf in de instellingen (MP3):
// een ontwerp opent dus ook zonder het profiel. De rekenregels lezen alleen de instellingen.
import { standaardInstellingen, type Binnenbodem, type Ontwerp } from "./ontwerp";

export interface Materiaalprofiel {
  naam: string;
  t: number;
  l: number;
  sk: number;
  o: number;
  f: number;
  binnenbodem: Binnenbodem;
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
    instellingen: { ...o.instellingen, t: p.t, l: p.l, sk: p.sk, o: p.o, f: p.f, binnenbodem: p.binnenbodem },
  };
}

/** De zes waarden van een ontwerp (ontbrekend = standaard), als profiel met deze naam. */
export function profielUit(o: Ontwerp, naam: string): Materiaalprofiel {
  const w = <K extends (typeof PROFIELVELDEN)[number]>(k: K) => (o.instellingen[k] ?? standaardInstellingen[k]) as unknown as Materiaalprofiel[K];
  return { naam, t: w("t"), l: w("l"), sk: w("sk"), o: w("o"), f: w("f"), binnenbodem: w("binnenbodem") };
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
  return { soort: "profiel", profiel, gewijzigd: PROFIELVELDEN.some((k) => nu[k] !== profiel[k]) };
}
