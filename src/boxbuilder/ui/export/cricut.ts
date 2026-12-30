// H25.15 (plan 0.9.11, 6.1): van de kern van de export voor de Cricut naar bestanden: per mat één snijbestand (SVG) en één
// PDF met de legkaarten, in de map Cricut. Zonder DOM; de PDF maakt de aanroeper (maakPdf), zodat een test een eigen maker geeft.
import type { Letters } from "../../../gedeeld/pdf/letters";
import { getal, vertaal, vul, type Taal } from "../../../i18n";
import { maakCricut, type CricutKeuzes, type CricutUitkomst, type Materiaalgroep, type Stuk } from "../../kern/cricut";
import type { Ontwerp } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates";
import { cricutLegkaarten, type Legkaart } from "../../teken/cricutlegkaart";
import { metLetters } from "./kobo";

export type { CricutUitkomst };

/** De map van de export voor de Cricut, in de map van de export (6.1). */
const MAP = "Cricut";

/** De naam van een materiaal op de legkaart en in de naam van het bestand. Grijsbord heeft geen eigen naam (CI3): "Grijsbord 2 mm". */
export function cricutNaam(taal: Taal, g: Materiaalgroep): string {
  if (g.soort === "grijsbord") return vul(vertaal(taal, "cricut.grijsbord"), { dikte: g.dikte === undefined ? g.sleutel.replace(/^[^:]*:/, "") : getal(taal, g.dikte) });
  return g.naam || g.sleutel;
}

/** De hele export (stap 1 tot en met 8 van de kern), met de namen van de materialen in de taal van de export. */
export function berekenCricut(ontwerp: Ontwerp, r: TemplateResultaat, taal: Taal, keuzes: CricutKeuzes): CricutUitkomst {
  return maakCricut(ontwerp, r, keuzes, (g) => cricutNaam(taal, g));
}

/**
 * Voor de statusbalk (6.3): het aantal matten (CR12: een bestand dat twee keer gesneden wordt, telt twee keer), het aantal
 * delen dat niet past (CR9, CM7) of ontbreekt (CM10), en het aantal bestanden dat de controle van stap 8 afkeurde.
 */
export function cricutTelling(u: CricutUitkomst): { matten: number; pastNiet: number; fouten: number } {
  let matten = 0;
  let pastNiet = 0;
  let fouten = 0;
  for (const m of u.materialen) {
    for (const x of m.matten) {
      if (x.controle.goed) matten += x.keer;
      else fouten++;
    }
    pastNiet += m.pastNiet.length + (m.tekort?.codes.length ?? 0);
  }
  return { matten, pastNiet, fouten };
}

export interface CricutBestand {
  naam: string;
  data: Uint8Array | string;
  mime: string;
}

/**
 * 6.1: de bestanden van de export, met de map in de naam: eerst de PDF met de legkaarten, dan per mat het snijbestand.
 * Een mat die de controle van stap 8 afkeurde, krijgt geen bestand (de legkaart meldt haar). Zonder matten is er toch de
 * PDF: haar eerste pagina zegt waarom er geen snijbestand is.
 */
export async function maakCricutBestanden(u: CricutUitkomst, ontwerpNaam: string, veilig: (s: string) => string, taal: Taal, pdf: (paginas: Legkaart[], titel: string) => Promise<Uint8Array>): Promise<CricutBestand[]> {
  const t = (sleutel: Parameters<typeof vertaal>[1]) => vertaal(taal, sleutel);
  const begin = `${MAP}/${veilig(ontwerpNaam)} – Cricut – `;
  const bestanden: CricutBestand[] = [{ naam: `${begin}${t("cricut.legkaarten")}.pdf`, data: await pdf(cricutLegkaarten(u, ontwerpNaam, taal), `${ontwerpNaam} – ${t("cricut.titel")}`), mime: "application/pdf" }];
  // twee materialen met dezelfde naam (op Windows ook als alleen de hoofdletters verschillen): het tweede krijgt een nummer,
  // zodat geen bestand een ander overschrijft
  const gezien = new Set<string>();
  for (const m of u.materialen) {
    const kaal = veilig(m.naam);
    let materiaal = kaal;
    for (let keer = 2; gezien.has(materiaal.toLowerCase()); keer++) materiaal = `${kaal} ${keer}`;
    gezien.add(materiaal.toLowerCase());
    for (const x of m.matten) {
      if (!x.controle.goed) continue;
      const mat = vul(t("cricut.matNaam"), { n: String(x.nummer), mat: t(x.indeling.mat === "klein" ? "cricut.klein" : "cricut.groot") });
      bestanden.push({ naam: `${begin}${materiaal} – ${mat}.svg`, data: x.svg, mime: "image/svg+xml" });
    }
  }
  return bestanden;
}

// ── Voor het exportscherm (6.3) ─────────────────────────────────────────────────────────────────────────────────────

/** Net na het openen of na een andere keuze: het scherm is er direct, het rekenen komt daarna. Geeft het opruimen terug. */
export function straks(doe: () => void): () => void {
  const wacht = setTimeout(doe, 50);
  return () => clearTimeout(wacht);
}

/** `berekenCricut` voor het voorbeeld: bij een fout null (de fout komt bij het exporteren als melding). */
export function probeerCricut(ontwerp: Ontwerp, r: TemplateResultaat, taal: Taal, keuzes: CricutKeuzes): CricutUitkomst | null {
  try {
    return berekenCricut(ontwerp, r, taal, keuzes);
  } catch {
    return null;
  }
}

/** 6.3: de legkaarten als pagina's van het voorbeeld. Een SVG als afbeelding ziet de letters van de app niet: zij staan erin. */
export function cricutVoorbeeld(u: CricutUitkomst | null, ontwerpNaam: string, taal: Taal, l: Letters | null): { titel: string; deel: "cricut"; formaat: "staand" | "liggend"; maak: () => string }[] {
  if (!u || !l) return [];
  return cricutLegkaarten(u, ontwerpNaam, taal).map((p) => ({ titel: p.titel, deel: "cricut" as const, formaat: p.formaat, maak: () => metLetters(p.svg, l) }));
}

/** 6.3: "5 matten" achter de regel en in de statusbalk. */
export function cricutMatten(taal: Taal, u: CricutUitkomst | number | null): string {
  const n = typeof u === "number" ? u : u ? cricutTelling(u).matten : 0;
  return n === 1 ? vertaal(taal, "box.e.cricutMat1") : vul(vertaal(taal, "box.e.cricutMatten"), { n: String(n) });
}

/** 6.3: de tekst in de statusbalk: het aantal matten en het aantal delen dat niet past (CR9, CM7) of ontbreekt (CM10). */
export function cricutStatus(taal: Taal, u: CricutUitkomst): string {
  const tel = cricutTelling(u);
  const pastNiet = tel.pastNiet === 1 ? vertaal(taal, "box.e.cricutPastNiet1") : vul(vertaal(taal, "box.e.cricutPastNiet"), { n: String(tel.pastNiet) });
  return vul(vertaal(taal, "box.e.cricutStatus"), { matten: cricutMatten(taal, tel.matten), pastNiet });
}

/** 6.3: een vel of stuk van het ontwerp als tekst (alleen lezen): "500 × 700 mm (4×)", of de rol. */
export function cricutStuk(taal: Taal, s: Stuk): string {
  if (s.rol) return vertaal(taal, "box.e.cricutRol");
  const maat = { b: getal(taal, s.breedte), h: getal(taal, s.hoogte) };
  return Number.isFinite(s.aantal) ? vul(vertaal(taal, "box.e.cricutVel"), { ...maat, n: String(s.aantal) }) : vul(vertaal(taal, "cricut.maat"), maat);
}

/** 6.1: de bestanden van de export op een ontwerp, met de PDF van `pdf/pdf` (pas geladen als zij nodig is). */
export async function exporteerCricut(ontwerp: Ontwerp, r: TemplateResultaat, taal: Taal, keuzes: CricutKeuzes, veilig: (s: string) => string): Promise<CricutBestand[]> {
  const { maakPdf } = await import("../../pdf/pdf");
  return maakCricutBestanden(berekenCricut(ontwerp, r, taal, keuzes), ontwerp.naam, veilig, taal, (paginas, titel) => maakPdf(paginas, titel));
}
