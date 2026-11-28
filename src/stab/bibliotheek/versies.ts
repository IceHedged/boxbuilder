// Plan 0.7, S7, N8 (4.8): versies van een patroon.
// VS1 elke Opslaan maakt een versie (de autosave niet: dat blijft de reservekopie). VS2 in `<naam>.versies/` naast
// het patroon, bestandsnaam = datum en tijd; ten hoogste 50, daarna vervalt de oudste zonder naam (VS5). VS3 de lijst
// met een korte samenvatting en het verschil met de vorige. VS4 terugzetten maakt eerst een versie van de huidige stand.
import { expand, isInstance, leesPatroon, type Patroon } from "../kern/patroon";
import type { Bibliotheek } from "./bibliotheek";

export const MAX_VERSIES = 50;
const NAMEN = "namen.json";

export interface Telling {
  gaten: number;
  lijnen: number;
  omslagen: number;
}

export interface Versie extends Telling {
  /** Bestandsnaam in de map met versies. */
  bestand: string;
  /** Tijd van opslaan (ms), uit de bestandsnaam. */
  tijd: number;
  naam: string | null;
  /** Verschil met de vorige (oudere) versie; null bij de oudste. */
  verschil: Telling | null;
}

const twee = (n: number) => String(n).padStart(2, "0");
/** `2026-11-27 14.01.05.000.json`: op naam gesorteerd is ook op tijd gesorteerd (geen dubbele punt: Windows). */
export function versieBestand(t: Date): string {
  return `${t.getFullYear()}-${twee(t.getMonth() + 1)}-${twee(t.getDate())} ${twee(t.getHours())}.${twee(t.getMinutes())}.${twee(t.getSeconds())}.${String(t.getMilliseconds()).padStart(3, "0")}.json`;
}
function tijdVan(bestand: string): number | null {
  const m = /^(\d{4})-(\d\d)-(\d\d) (\d\d)\.(\d\d)\.(\d\d)\.(\d{3})\.json$/.exec(bestand);
  if (!m) return null;
  const [j, mn, d, u, mi, s, ms] = m.slice(1).map(Number) as [number, number, number, number, number, number, number];
  return new Date(j, mn - 1, d, u, mi, s, ms).getTime();
}

/** Gaten, lijnen en omslagen van een patroontekst; null als hij niet te lezen is. */
export function telling(tekst: string): Telling | null {
  const r = leesPatroon(tekst);
  if (!r.ok) return null;
  try {
    const inst = (isInstance(r.patroon) ? r.patroon : expand(r.patroon as Patroon)) as unknown as { holes?: object; lines?: unknown[]; wraps?: unknown[] };
    return { gaten: Object.keys(inst.holes ?? {}).length, lijnen: (inst.lines ?? []).length, omslagen: (inst.wraps ?? []).length };
  } catch {
    return null;
  }
}

export class Versies {
  constructor(
    private bib: Bibliotheek,
    private max = MAX_VERSIES,
  ) {}

  map(naam: string): string {
    return `${this.bib.map(naam)}/${naam}.versies`;
  }

  private async namen(naam: string): Promise<Record<string, string>> {
    const p = `${this.map(naam)}/${NAMEN}`;
    if (!(await this.bib.fs.bestaat(p))) return {};
    try {
      return JSON.parse(await this.bib.fs.lees(p)) as Record<string, string>;
    } catch {
      return {};
    }
  }

  private async bestanden(naam: string): Promise<string[]> {
    if (!(await this.bib.fs.bestaat(this.map(naam)))) return [];
    return (await this.bib.fs.bestandenIn(this.map(naam))).filter((b) => tijdVan(b) !== null).sort();
  }

  /** VS1: een versie van `tekst`; geeft de bestandsnaam. Daarna vervalt wat boven de 50 komt (VS2, VS5). */
  async maak(naam: string, tekst: string, nu = new Date()): Promise<string> {
    const map = this.map(naam);
    await this.bib.fs.maakMap(map);
    const t = new Date(nu.getTime());
    // twee keer in dezelfde milliseconde: de volgende milliseconde (zo blijven naam en tijd in volgorde)
    while (await this.bib.fs.bestaat(`${map}/${versieBestand(t)}`)) t.setMilliseconds(t.getMilliseconds() + 1);
    const bestand = versieBestand(t);
    await this.bib.fs.schrijf(`${map}/${bestand}`, tekst);
    await this.ruimOp(naam);
    return bestand;
  }

  private async ruimOp(naam: string) {
    const alle = await this.bestanden(naam);
    const namen = await this.namen(naam);
    let teVeel = alle.length - this.max;
    for (const b of alle) {
      if (teVeel <= 0) break;
      if (namen[b]) continue; // VS5: met een naam vervalt hij niet
      await this.bib.fs.weg(`${this.map(naam)}/${b}`);
      teVeel--;
    }
  }

  /** VS3: nieuwste eerst, met samenvatting en het verschil met de vorige. Onleesbare versies vallen weg. */
  async lijst(naam: string): Promise<Versie[]> {
    const namen = await this.namen(naam);
    const uit: Versie[] = [];
    let vorige: Telling | null = null;
    for (const b of await this.bestanden(naam)) {
      const t = telling(await this.bib.fs.lees(`${this.map(naam)}/${b}`));
      if (!t) continue;
      const verschil = vorige ? { gaten: t.gaten - vorige.gaten, lijnen: t.lijnen - vorige.lijnen, omslagen: t.omslagen - vorige.omslagen } : null;
      uit.push({ ...t, bestand: b, tijd: tijdVan(b)!, naam: namen[b] ?? null, verschil });
      vorige = t;
    }
    return uit.reverse();
  }

  async lees(naam: string, bestand: string): Promise<string> {
    return this.bib.fs.lees(`${this.map(naam)}/${bestand}`);
  }

  /** VS5: een naam geven (null of leeg: de naam weg). */
  async geefNaam(naam: string, bestand: string, label: string | null) {
    const namen = await this.namen(naam);
    if (label && label.trim()) namen[bestand] = label.trim();
    else delete namen[bestand];
    await this.bib.fs.maakMap(this.map(naam));
    await this.bib.fs.schrijf(`${this.map(naam)}/${NAMEN}`, JSON.stringify(namen, null, 2));
  }

  /** VS4: eerst een versie van de huidige stand (`huidig`), dan de oude versie terug in het patroonbestand. */
  async terugzetten(naam: string, bestand: string, huidig: string, nu = new Date()): Promise<string> {
    const oud = await this.lees(naam, bestand);
    await this.maak(naam, huidig, nu);
    await this.bib.fs.schrijf(this.bib.bestand(naam), oud);
    return oud;
  }
}
