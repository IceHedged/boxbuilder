// Plan 0.7, S3: PDF's van de steekbinding samenstellen (jsPDF + svg2pdf, zoals Boxbuilder; B2).
// Libron (alle vier de snitten) ingebed; het patroonbestand als bijlage (K6).
import { jsPDF } from "jspdf";
import "svg2pdf.js";
import { laadLetters, registreerLetters, zetReserve, type LetterLader } from "../../gedeeld/pdf/letters";
import { voegBijlageToe } from "./bijlage";

export interface PdfPagina {
  svg: string;
  /** A4 liggend (297 × 210) of staand (210 × 297). */
  formaat: "liggend" | "staand";
  titel?: string;
}

/** Zet SVG-pagina's om naar één PDF; met `patroon` komt het patroonbestand er als bijlage in. */
export async function maakStabPdf(paginas: PdfPagina[], titel: string, patroon: string | null = null, letters: LetterLader = laadLetters): Promise<Uint8Array> {
  const eerste = paginas[0]?.formaat === "staand" ? "portrait" : "landscape";
  const doc = new jsPDF({ orientation: eerste, unit: "mm", format: "a4", compress: true });
  const heeft = registreerLetters(doc, await letters());
  doc.setProperties({ title: titel, creator: "Bound – StabApp Studio" });
  const parser = new DOMParser();
  for (const [i, p] of paginas.entries()) {
    const staand = p.formaat === "staand";
    if (i > 0) doc.addPage("a4", staand ? "portrait" : "landscape");
    const element = parser.parseFromString(p.svg, "image/svg+xml").documentElement;
    zetReserve(element, heeft);
    await doc.svg(element, { x: 0, y: 0, width: staand ? 210 : 297, height: staand ? 297 : 210 });
  }
  const pdf = new Uint8Array(doc.output("arraybuffer"));
  return patroon === null ? pdf : voegBijlageToe(pdf, "pattern.json", patroon);
}
