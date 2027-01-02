// KaftCraft: hulpstukken voor de eigen bladen van het snijdocument (A4 staand, maten in mm). Vaste, lichte kleuren: een
// export gebruikt nooit de kleuren van het scherm (KC:KE11, IN5).
import { breedteVan, breekRegels } from "../../boxbuilder/teken/kobolijst";

export const INKT = "#222222";
export const BLAUW = "#1d4e89";
export const ROOD = "#c0392b";
export const GRIJS = "#777777";
export const KARTON = "#d8d5cd";

/** Eén pagina van het snijdocument; `maak` krijgt de voettekst. */
export interface Blad {
  titel: string;
  groep: "overzicht" | "snijplan" | "uitslagen" | "relief" | "legkaart";
  formaat: "staand" | "liggend";
  maak: (voet: string) => string;
}
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const r3 = (v: number) => Math.round(v * 1000) / 1000;

export interface Tekststijl {
  kleur?: string;
  vet?: boolean;
  anker?: "middle" | "end";
  /** Graden, om het punt zelf. */
  draai?: number;
}
export function tekst(x: number, y: number, s: string | number, grootte = 3.3, o: Tekststijl = {}): string {
  return `<text x="${r3(x)}" y="${r3(y)}" font-family="sans-serif" font-size="${r3(grootte)}" fill="${o.kleur ?? INKT}"${o.vet ? ' font-weight="bold"' : ""}${o.anker ? ` text-anchor="${o.anker}"` : ""}${o.draai ? ` transform="rotate(${o.draai} ${r3(x)} ${r3(y)})"` : ""}>${esc(String(s))}</text>`;
}
export const lijn = (x1: number, y1: number, x2: number, y2: number, kleur = INKT, dik = 0.25, streep = "") =>
  `<line x1="${r3(x1)}" y1="${r3(y1)}" x2="${r3(x2)}" y2="${r3(y2)}" stroke="${kleur}" stroke-width="${dik}"${streep ? ` stroke-dasharray="${streep}"` : ""}/>`;
export const vak = (x: number, y: number, b: number, h: number, vulling: string, kleur = INKT, dik = 0.25) =>
  `<rect x="${r3(x)}" y="${r3(y)}" width="${r3(b)}" height="${r3(h)}" fill="${vulling}" stroke="${kleur}" stroke-width="${dik}"/>`;
export const breed = (s: string, grootte: number, vet = false) => breedteVan(s, grootte, vet ? "Libron-Bold" : "Libron");
/** De grootste letter waarbij de tekst in deze breedte past. */
export const pasLetter = (s: string, ruimte: number, grootte: number, vet = false) => Math.min(grootte, (grootte * ruimte) / Math.max(breed(s, grootte, vet), 0.01));

/** Schrijft van boven naar beneden: elke alinea schuift `y` op. */
export class Pen {
  svg = "";
  constructor(public y: number) {}
  alinea(x: number, s: string, ruimte: number, grootte = 3.3, o: Tekststijl = {}): void {
    for (const r of breekRegels(s, ruimte, grootte, o.vet ? "Libron-Bold" : "Libron")) {
      this.svg += tekst(x, this.y, r, grootte, o);
      this.y += grootte * 1.4;
    }
  }
}
export const regelsVan = (s: string, ruimte: number, grootte: number) => breekRegels(s, ruimte, grootte, "Libron").length;

/** Een A4 staand met de titel, de naam van het boek en de voettekst. */
export const maakBlad = (titel: string, boek: string, groep: Blad["groep"], inhoud: string): Blad => ({
  titel,
  groep,
  formaat: "staand",
  maak: (voet) =>
    `<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297"><title>${esc(titel)}</title><rect width="210" height="297" fill="#ffffff"/>${tekst(12, 18, titel, pasLetter(titel, 186, 5, true), { vet: true })}${tekst(12, 24, boek, 3.2, { kleur: GRIJS })}${inhoud}${tekst(198, 290, voet, 2.6, { anker: "end", kleur: GRIJS })}</svg>`,
});
