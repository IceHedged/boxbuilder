// PDF samenstellen (bouwplan H1: jsPDF + svg2pdf.js, vector-PDF met meer pagina's, in de app zelf).
// Plan 0.7, B9: lettertype Libron (ingebed); tekens die Libron niet heeft (→, ⟲) met DejaVu Sans als reserve.
import { jsPDF } from "jspdf";
import "svg2pdf.js";
import { LETTER, laadLetters, registreerLetters, zetReserve, type LetterLader } from "../../gedeeld/pdf/letters";

export type { LetterLader };

/** Zet SVG-pagina's (A4, standaard liggend 297 × 210 mm; P2: tegels ook staand) om naar één PDF. */
export async function maakPdf(
  paginas: { titel: string; svg: string; formaat?: "staand" | "liggend" }[],
  titel: string,
  letters: LetterLader = laadLetters,
): Promise<Uint8Array> {
  const eerste = paginas[0]?.formaat === "staand" ? "portrait" : "landscape";
  const doc = new jsPDF({ orientation: eerste, unit: "mm", format: "a4", compress: true });
  const heeft = registreerLetters(doc, await letters());
  doc.setProperties({ title: titel, creator: "Bound – Boxbuilder 3D Suite" });

  const parser = new DOMParser();
  for (const [i, p] of paginas.entries()) {
    const staand = p.formaat === "staand";
    if (i > 0) doc.addPage("a4", staand ? "portrait" : "landscape");
    const svg = p.svg
      .replace(/font-family="sans-serif"/g, `font-family="${LETTER}"`)
      // svg2pdf leest korte kleurcodes (#777) niet goed; schrijf ze voluit (#777777).
      .replace(/"#([0-9a-f])([0-9a-f])([0-9a-f])"/gi, '"#$1$1$2$2$3$3"');
    const element = parser.parseFromString(svg, "image/svg+xml").documentElement;
    zetReserve(element, heeft);
    // P1: schaal 1:1; de SVG is in mm, de pagina ook
    await doc.svg(element, { x: 0, y: 0, width: staand ? 210 : 297, height: staand ? 297 : 210 });
    // bladwijzer per pagina
    doc.outline.add(null, p.titel, { pageNumber: i + 1 });
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
