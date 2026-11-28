// Plan 0.7, S3: PDF's van de steekbinding samenstellen (jsPDF + svg2pdf, zoals Boxbuilder; B2).
// Libron (alle vier de snitten) ingebed; het patroonbestand als bijlage (K6).
import { jsPDF } from "jspdf";
import "svg2pdf.js";
import { laadLetters, libronTekens, registreerLetters, zetReserve, type LetterLader } from "../../gedeeld/pdf/letters";
import { voegBijlageToe } from "./bijlage";

export interface PdfPagina {
  svg: string;
  /** A4 liggend (297 × 210) of staand (210 × 297). */
  formaat: "liggend" | "staand";
  titel?: string;
}

/** 3.4: svg2pdf meet de breedte van elke tekst (voor een omhullend kader) met een nieuw canvas: per tekst
 * `document.createElement("canvas").getContext("2d")`. Bij een stappenblad zijn dat duizenden canvassen. Tijdens
 * `doc.svg()` krijgt svg2pdf daarom steeds hetzelfde canvas; svg2pdf zet bij elke meting zelf het lettertype, dus de
 * maten blijven gelijk. Daarna is `createElement` weer het gewone. (De export maakt de bestanden na elkaar; het
 * diagram-PNG tekent niet tegelijk met een PDF.) */
async function metEenCanvas<T>(f: () => Promise<T>): Promise<T> {
  if (typeof document === "undefined") return f();
  const gewoon = document.createElement;
  const canvas = gewoon.call(document, "canvas");
  document.createElement = function (this: Document, tag: string, opties?: ElementCreationOptions) {
    return tag.toLowerCase() === "canvas" ? canvas : gewoon.call(this, tag, opties);
  } as typeof document.createElement;
  try {
    return await f();
  } finally {
    document.createElement = gewoon;
  }
}

/** Zet SVG-pagina's om naar één PDF; met `patroon` komt het patroonbestand er als bijlage in. */
export async function maakStabPdf(paginas: PdfPagina[], titel: string, patroon: string | null = null, letters: LetterLader = laadLetters): Promise<Uint8Array> {
  const eerste = paginas[0]?.formaat === "staand" ? "portrait" : "landscape";
  const doc = new jsPDF({ orientation: eerste, unit: "mm", format: "a4", compress: true });
  const l = await letters();
  // eerst alle pagina's lezen: dan is bekend of de reserve (DejaVu) nodig is
  const parser = new DOMParser();
  const heeft = libronTekens(l);
  const elementen = paginas.map((p) => parser.parseFromString(p.svg, "image/svg+xml").documentElement);
  let reserve = false;
  for (const e of elementen) if (zetReserve(e, heeft)) reserve = true;
  registreerLetters(doc, l, reserve);
  doc.setProperties({ title: titel, creator: "Bound – StabApp Studio" });
  for (const [i, p] of paginas.entries()) {
    const staand = p.formaat === "staand";
    if (i > 0) doc.addPage("a4", staand ? "portrait" : "landscape");
    await metEenCanvas(() => doc.svg(elementen[i]!, { x: 0, y: 0, width: staand ? 210 : 297, height: staand ? 297 : 210 }));
  }
  const pdf = new Uint8Array(doc.output("arraybuffer"));
  return patroon === null ? pdf : voegBijlageToe(pdf, "pattern.json", patroon);
}
