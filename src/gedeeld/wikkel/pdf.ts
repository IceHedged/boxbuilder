// Plan 0.7.1, 4.6 (WP1–WP5, WB5, WB6): het vel als PDF (A4 staand, marge 0) met jsPDF en svg2pdf, zoals de andere PDF's van Bound.
// Lettertype Sorts Mill Goudy ingebouwd (uitzondering op B9, alleen voor de gedrukte wikkel).
import { jsPDF } from "jspdf";
import "svg2pdf.js";
import regulierUrl from "../fonts/SortsMillGoudy-Regular.ttf?url";
import cursiefUrl from "../fonts/SortsMillGoudy-Italic.ttf?url";
import { NaaivolgordePastNiet, controleBinnen, maakBinnenSvg, type BinnenInhoud } from "./binnen";
import type { AfbeeldingsBron, StempelPlaats, WikkelFormaat } from "./formaat";
import { maakVelSvg, type WikkelInhoud } from "./svg";
import { velPlan } from "./vel";
import { VELLEN_STANDAARD, geldigAantalVellen } from "./vellen";

/** De lettertypen als base64. In de app via fetch, in tests van schijf. */
export interface WikkelLetters {
  regulier: string;
  cursief: string;
}
export type WikkelLetterLader = () => Promise<WikkelLetters>;

async function alsBase64(url: string): Promise<string> {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let tekst = "";
  for (let i = 0; i < bytes.length; i += 0x8000) tekst += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(tekst);
}

let geladen: Promise<WikkelLetters> | null = null;
export const laadWikkelLetters: WikkelLetterLader = () => {
  geladen ??= Promise.all([alsBase64(regulierUrl), alsBase64(cursiefUrl)]).then(([regulier, cursief]) => ({ regulier: regulier!, cursief: cursief! }));
  geladen.catch(() => (geladen = null));
  return geladen;
};

/** De @font-face-regels voor een los HTML-document (afdrukken, WK2). */
export function wikkelLetterCss(f: WikkelFormaat): string {
  const abs = (u: string) => new URL(u, globalThis.location?.href ?? "http://localhost/").href;
  const regel = (url: string, stijl: string) => `@font-face { font-family: "${f.lettertype.regulier}"; src: url("${abs(url)}") format("truetype"); font-style: ${stijl}; }`;
  return [regel(regulierUrl, "normal"), regel(cursiefUrl, "italic")].join("\n");
}

/** Plan 0.7.2, WV2: één vak van een gemengd vel in de PDF. */
export interface PdfVak {
  binding: string;
  jp: string;
  bron: AfbeeldingsBron;
}

export interface WikkelInstellingen {
  merk: string;
  binding: string;
  jp: string;
  voorkantRechts: boolean;
  snijlijnen: boolean;
  /** Plan 0.7.2, WV5: plaats van het stempelvak (weggelaten = boven). */
  stempel?: StempelPlaats;
  /** Plan 0.7.2, WV1: aantal vellen, 1–20 (weggelaten = 1). Elk vel is gelijk. */
  vellen?: number;
  /** WV2, WV4: een gemengd vel; elk vel van de PDF is gelijk aan dit vel. */
  vakken?: PdfVak[];
  /** Plan 0.7.2, WD2: dubbelzijdig; na elk vel een binnenpagina met de naaivolgorde (niet bij de buitenkant: `vakken` blijft het gemengde vel). */
  binnen?: Omit<BinnenInhoud, "voorkantRechts">;
}

/** WP5: de tekst in de metadata. */
export const AFDRUKTEKST = "Afdrukken op 100 % / werkelijke grootte, marges geen. Meet daarna een wikkel: 105 × 99 mm.";

/** Het vel als SVG, in de vorm die de PDF gebruikt (rasterbeelden laat de PDF zelf plaatsen). */
export function velSvgVoorPdf(f: WikkelFormaat, inst: WikkelInstellingen, bron: AfbeeldingsBron): string {
  const { vellen: _vellen, vakken, binnen: _binnen, ...rest } = inst;
  const inhoud: WikkelInhoud = {
    ...rest,
    afbeelding: bron.teken(f, inst.voorkantRechts, "pdf"),
    ...(vakken ? { vakken: vakken.map((v) => ({ binding: v.binding, jp: v.jp, afbeelding: v.bron.teken(f, inst.voorkantRechts, "pdf") })) } : {}),
  };
  return maakVelSvg(f, inhoud);
}

/** WP1: één pagina A4 staand, zes wikkels. WP2: het lettertype ingebouwd. */
export async function maakWikkelPdf(f: WikkelFormaat, inst: WikkelInstellingen, bron: AfbeeldingsBron, titel: string, onderwerp: string = AFDRUKTEKST, letters: WikkelLetterLader = laadWikkelLetters): Promise<Uint8Array> {
  const v = velPlan(f, inst.voorkantRechts, inst.snijlijnen);
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
  const l = await letters();
  doc.addFileToVFS("SortsMillGoudy-Regular.ttf", l.regulier);
  doc.addFont("SortsMillGoudy-Regular.ttf", f.lettertype.regulier, "normal");
  doc.addFileToVFS("SortsMillGoudy-Italic.ttf", l.cursief);
  doc.addFont("SortsMillGoudy-Italic.ttf", f.lettertype.cursief, "italic");
  doc.setProperties({ title: titel, subject: onderwerp, creator: "Bound – StabApp Studio" });
  const vellen = inst.vellen ?? VELLEN_STANDAARD;
  if (!geldigAantalVellen(vellen)) throw new Error(`Aantal vellen ${vellen} is ongeldig (1–20).`);
  // WD7: past de naaivolgorde niet, dan geen PDF
  if (inst.binnen) {
    const c = controleBinnen(f, inst.voorkantRechts, inst.binnen.titel, inst.binnen.vakken);
    if (!c.past) throw new NaaivolgordePastNiet(c.slecht);
  }
  const binnenSvg = inst.binnen ? maakBinnenSvg(f, { ...inst.binnen, voorkantRechts: inst.voorkantRechts }) : null;
  const svgTekst = velSvgVoorPdf(f, inst, bron);
  // WP1, WV2: een rasterbeeld per vak (bij een gemengd vel kan elk vak een eigen beeld hebben)
  const rasters = v.wikkels.map((_, n) => (inst.vakken ? inst.vakken[n]?.bron : bron)?.raster?.(f, inst.voorkantRechts) ?? null);
  // WV1: elk vel is gelijk
  for (let vel = 0; vel < vellen; vel++) {
    if (vel > 0) doc.addPage("a4", "portrait");
    const svg = new DOMParser().parseFromString(svgTekst, "image/svg+xml").documentElement;
    await doc.svg(svg, { x: 0, y: 0, width: v.breedte, height: v.hoogte });
    // WP1: een rasterbeeld (PNG of JPG) als beeld, op elke achterkant
    for (const [n, [wx, wy]] of v.wikkels.entries()) {
      const r = rasters[n];
      if (!r) continue;
      {
      const x = wx + v.achterX + r.cx;
      const y = wy + r.cy;
      // jsPDF draait om de linkeronderhoek van het (ongedraaide) beeld, tegen de klok in; wij draaien kloksgewijs om het midden.
      const rad = (r.rot * Math.PI) / 180;
      const [u, w] = [-r.b / 2, r.h / 2]; // de linkeronderhoek ten opzichte van het midden
      const [dx, dy] = [u * Math.cos(rad) - w * Math.sin(rad), u * Math.sin(rad) + w * Math.cos(rad)];
      doc.addImage(r.data, r.soort, x + dx, y + dy - r.h, r.b, r.h, undefined, "FAST", -r.rot);
      }
    }
    // WD2: pagina 2 = binnenkant, met buiten en binnen om en om
    if (binnenSvg) {
      doc.addPage("a4", "portrait");
      await doc.svg(new DOMParser().parseFromString(binnenSvg, "image/svg+xml").documentElement, { x: 0, y: 0, width: v.breedte, height: v.hoogte });
    }
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
