// Bouwplan 0.8.4, 6.12 (OM1–OM3): ongedaan maken en opnieuw.
// Elke wijziging van het ontwerp maakt een stap (de tekst van het ontwerp ervoor). Wijzigingen kort na elkaar
// (typen, slepen) worden één stap na 400 ms rust. Hoogstens 100 stappen. Openen of Nieuw wist de geschiedenis;
// tijdens vrij boetseren (eigen log) legt de geschiedenis niets vast: het resultaat is daarna één stap.
// Gewone TypeScript (geen runes), zodat de test hem zonder Svelte kan draaien; de Studio krijgt een seintje (`bij`).
import type { Ontwerp } from "../kern/ontwerp";

export interface Stap {
  /** het ontwerp (tekst) om naar terug te gaan */
  tekst: string;
  /** de naam van de handeling ("breedte 170") */
  naam: string;
}

export interface GeschiedenisOpties {
  /** zet het ontwerp terug (ongedaan maken, opnieuw) */
  zet: (tekst: string) => void;
  /** de naam van de handeling van oud naar nieuw */
  naam: (oud: string, nieuw: string) => string;
  /** seintje na elke verandering van de stapels (voor de knoppen en het menu) */
  bij?: () => void;
  rust?: number;
  max?: number;
}

export class Geschiedenis {
  #terug: Stap[] = [];
  #vooruit: Stap[] = [];
  #huidig = "";
  #wacht: string | null = null;
  #klok: ReturnType<typeof setTimeout> | undefined;
  #o: Required<Omit<GeschiedenisOpties, "bij">> & Pick<GeschiedenisOpties, "bij">;
  /** OM3: tijdens vrij boetseren niets vastleggen */
  pauze = false;

  constructor(o: GeschiedenisOpties) {
    this.#o = { rust: 400, max: 100, ...o };
  }

  get kanTerug(): boolean {
    return this.#terug.length > 0 || this.#wacht !== null;
  }
  /** het aantal vastgelegde stappen (terug) */
  get stappen(): number {
    return this.#terug.length;
  }
  get kanOpnieuw(): boolean {
    return this.#vooruit.length > 0;
  }
  get naamTerug(): string | null {
    if (this.#wacht !== null) return this.#o.naam(this.#huidig, this.#wacht);
    return this.#terug.at(-1)?.naam ?? null;
  }
  get naamOpnieuw(): string | null {
    return this.#vooruit.at(-1)?.naam ?? null;
  }

  /** OM3: Openen of Nieuw: een lege geschiedenis vanaf dit ontwerp. */
  wis(tekst: string) {
    clearTimeout(this.#klok);
    this.#terug = [];
    this.#vooruit = [];
    this.#wacht = null;
    this.#huidig = tekst;
    this.#o.bij?.();
  }

  /** Het ontwerp is veranderd (de Studio roept dit bij elke verandering). */
  verander(tekst: string) {
    if (this.pauze) return;
    if (tekst === this.#huidig) {
      // terug naar de vastgelegde stand (of het terugzetten zelf): niets te doen
      if (this.#wacht !== null) {
        clearTimeout(this.#klok);
        this.#wacht = null;
        this.#o.bij?.();
      }
      return;
    }
    const nieuw = this.#wacht === null;
    this.#wacht = tekst;
    clearTimeout(this.#klok);
    this.#klok = setTimeout(() => this.vastleggen(), this.#o.rust);
    if (nieuw) this.#o.bij?.();
  }

  /** De wachtende wijziging nu vastleggen (ook voor ongedaan maken tijdens het wachten). */
  vastleggen() {
    clearTimeout(this.#klok);
    if (this.#wacht === null) return;
    const tekst = this.#wacht;
    this.#wacht = null;
    this.#terug.push({ tekst: this.#huidig, naam: this.#o.naam(this.#huidig, tekst) });
    if (this.#terug.length > this.#o.max) this.#terug.shift();
    this.#vooruit = [];
    this.#huidig = tekst;
    this.#o.bij?.();
  }

  ongedaan() {
    this.vastleggen();
    const stap = this.#terug.pop();
    if (!stap) return;
    this.#vooruit.push({ tekst: this.#huidig, naam: stap.naam });
    this.#huidig = stap.tekst;
    this.#o.zet(stap.tekst);
    this.#o.bij?.();
  }

  opnieuw() {
    this.vastleggen();
    const stap = this.#vooruit.pop();
    if (!stap) return;
    this.#terug.push({ tekst: this.#huidig, naam: stap.naam });
    this.#huidig = stap.tekst;
    this.#o.zet(stap.tekst);
    this.#o.bij?.();
  }
}

/** OM2: wat er veranderde, voor de naam van de handeling. */
export type Handeling =
  | { soort: "parameter"; naam: string; waarde: number }
  | { soort: "materiaalprofiel"; naam: string }
  | { soort: "keuze"; naam: string }
  | { soort: "bekleding" }
  | { soort: "papier" }
  | { soort: "vakken" }
  | { soort: "sluiting" }
  | { soort: "vrij" }
  /** H27, MU13: de opbouw van een modulaire doos (niveau, bak, gum, drager, deksel) */
  | { soort: "modulair" }
  /** H27.23, LP1: de looprichting van een deel */
  | { soort: "looprichting" }
  /** H27.23, TG2: de remedie "Tegenkasjeren" */
  | { soort: "tegenkasjeren" }
  | { soort: "anders" };

const gelijk = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export function handelingVan(oud: Ontwerp, nieuw: Ontwerp): Handeling {
  if (nieuw.materiaalprofiel !== oud.materiaalprofiel && nieuw.materiaalprofiel) return { soort: "materiaalprofiel", naam: nieuw.materiaalprofiel };
  for (const [n, p] of Object.entries(nieuw.parameters)) {
    if (p && !gelijk(p, oud.parameters[n])) return { soort: "parameter", naam: n, waarde: p.waarde };
  }
  for (const [n, w] of Object.entries(nieuw.instellingen)) {
    if (w !== (oud.instellingen as Record<string, unknown>)[n]) return typeof w === "number" ? { soort: "parameter", naam: n, waarde: w } : { soort: "keuze", naam: n };
  }
  if (nieuw.modus !== oud.modus || !gelijk(nieuw.onderdelen, oud.onderdelen)) return { soort: "vrij" };
  // H27, MU13: een wijziging van de opbouw (een nieuwe bak krijgt ook zijn papier: dat hoort bij dezelfde handeling)
  if (!gelijk(nieuw.modulair, oud.modulair)) return { soort: "modulair" };
  if (!gelijk(nieuw.bekleding, oud.bekleding) || nieuw.ladesApart !== oud.ladesApart || nieuw.bakkenApart !== oud.bakkenApart) return { soort: "bekleding" };
  if (!gelijk(nieuw.papiersoorten, oud.papiersoorten) || !gelijk(nieuw.grijsbord, oud.grijsbord)) return { soort: "papier" };
  if (!gelijk(nieuw.segmenten, oud.segmenten)) return { soort: "vakken" };
  if (!gelijk(nieuw.sluiting, oud.sluiting) || !gelijk(nieuw.lusjes, oud.lusjes)) return { soort: "sluiting" };
  if (!gelijk(nieuw.looprichting, oud.looprichting)) return { soort: "looprichting" };
  if (!gelijk(nieuw.tegenkasjeren, oud.tegenkasjeren)) return { soort: "tegenkasjeren" };
  return { soort: "anders" };
}

/**
 * MU13, MU31 (0.9.6, stap D; V581): is tussen twee opbouwen (`modulair`) de vakindeling van een ruimte die in beide
 * bestaat veranderd (de groep Vakken, de schuiven van Vakkenopties, slepen aan een schot)? Dan heet de handeling
 * "Vakken", ook als zij niet door een gereedschap ging (de naam van de vorige handeling bleef anders staan). Een nieuwe
 * of verdwenen ruimte (Bak, Gum, een eigen module) telt niet. Behalve een romp (RP1): een lege romp staat niet in het veld
 * `rompen` maar bestaat wel; krijgt of verliest zij alleen vakken ("Naar alle lagen", V831), dan is dat ook "Vakken".
 */
export function vakkenVeranderd(oud: unknown, nieuw: unknown): boolean {
  return ruimteVeranderd(oud, nieuw) || rompVakken(oud, nieuw) || rompVakken(nieuw, oud);
}

/** RP1: staat in `b` een romp met alleen vakken (meer dan één, geen inhoud) die in `a` leeg is (ontbreekt)? */
function rompVakken(a: unknown, b: unknown): boolean {
  type M = { rompen?: Record<string, { ruimte: { vakindeling: { rijen: { vakken: unknown[] }[] }; inhoud: object } }> } | null | undefined;
  // de ene opbouw ontbreekt (een andere template): geen vakken die veranderden
  if (!a || !b) return false;
  const ra = (a as M)?.rompen ?? {};
  return Object.entries((b as M)?.rompen ?? {}).some(([k, { ruimte }]) => !(k in ra) && Object.keys(ruimte.inhoud).length === 0 && ruimte.vakindeling.rijen.reduce((n, r) => n + r.vakken.length, 0) > 1);
}

function ruimteVeranderd(oud: unknown, nieuw: unknown): boolean {
  if (oud === null || nieuw === null || typeof oud !== "object" || typeof nieuw !== "object") return false;
  const a = oud as Record<string, unknown>;
  const b = nieuw as Record<string, unknown>;
  if ("vakindeling" in a && "vakindeling" in b && "inhoud" in a && "inhoud" in b && !gelijk(a.vakindeling, b.vakindeling)) return true;
  return Object.keys(b).some((k) => k !== "vakindeling" && k in a && ruimteVeranderd(a[k], b[k]));
}
