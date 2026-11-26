// PDF samenstellen (bouwplan H1: jsPDF + svg2pdf.js, vector-PDF met meer pagina's, in de app zelf).
// Eén ingebed lettertype met open licentie: DejaVu Sans (alle tekens zoals ×, −, →, ⟲).
import { jsPDF } from "jspdf";
import "svg2pdf.js";
import regulierUrl from "dejavu-fonts-ttf/ttf/DejaVuSans.ttf?url";
import vetUrl from "dejavu-fonts-ttf/ttf/DejaVuSans-Bold.ttf?url";

const LETTER = "DejaVuSans";

async function alsBase64(url: string): Promise<string> {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let tekst = "";
  const stuk = 0x8000;
  for (let i = 0; i < bytes.length; i += stuk) tekst += String.fromCharCode(...bytes.subarray(i, i + stuk));
  return btoa(tekst);
}

/** Lettertypen als base64; in de app via fetch, in tests van schijf. */
export type LetterLader = () => Promise<{ regulier: string; vet: string }>;

const laadLetters: LetterLader = async () => {
  const [regulier, vet] = await Promise.all([alsBase64(regulierUrl), alsBase64(vetUrl)]);
  return { regulier, vet };
};

/** Zet SVG-pagina's (A4, standaard liggend 297 × 210 mm; P2: tegels ook staand) om naar één PDF. */
export async function maakPdf(
  paginas: { titel: string; svg: string; formaat?: "staand" | "liggend" }[],
  titel: string,
  letters: LetterLader = laadLetters,
): Promise<Uint8Array> {
  const eerste = paginas[0]?.formaat === "staand" ? "portrait" : "landscape";
  const doc = new jsPDF({ orientation: eerste, unit: "mm", format: "a4", compress: true });
  const { regulier, vet } = await letters();
  doc.addFileToVFS("DejaVuSans.ttf", regulier);
  doc.addFont("DejaVuSans.ttf", LETTER, "normal");
  doc.addFileToVFS("DejaVuSans-Bold.ttf", vet);
  doc.addFont("DejaVuSans-Bold.ttf", LETTER, "bold");
  doc.setFont(LETTER, "normal");
  doc.setProperties({ title: titel, creator: "Boxbuilder" });

  const parser = new DOMParser();
  for (const [i, p] of paginas.entries()) {
    const staand = p.formaat === "staand";
    if (i > 0) doc.addPage("a4", staand ? "portrait" : "landscape");
    const svg = p.svg
      .replace(/font-family="sans-serif"/g, `font-family="${LETTER}"`)
      // svg2pdf leest korte kleurcodes (#777) niet goed; schrijf ze voluit (#777777).
      .replace(/"#([0-9a-f])([0-9a-f])([0-9a-f])"/gi, '"#$1$1$2$2$3$3"');
    const element = parser.parseFromString(svg, "image/svg+xml").documentElement;
    // P1: schaal 1:1; de SVG is in mm, de pagina ook
    await doc.svg(element, { x: 0, y: 0, width: staand ? 210 : 297, height: staand ? 297 : 210 });
    // bladwijzer per pagina
    doc.outline.add(null, p.titel, { pageNumber: i + 1 });
  }
  return new Uint8Array(doc.output("arraybuffer"));
}
