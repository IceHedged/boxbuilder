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

/** 3.4 en O7-1 (0.9.0): svg2pdf vraagt per element en per tekst dingen op die tijdens één PDF niet veranderen. Zolang
 * `f` loopt krijgt svg2pdf ze uit het geheugen; daarna is alles weer het gewone. De PDF blijft gelijk.
 *
 * 1. De breedte van een tekst (voor een omhullend kader): svg2pdf maakt per tekst een nieuw canvas
 *    (`document.createElement("canvas").getContext("2d")`); bij een stappenblad zijn dat duizenden canvassen. Hij
 *    krijgt steeds hetzelfde canvas, en dezelfde tekst in dezelfde letter wordt één keer gemeten.
 * 2. `doc.getFontList()`: per tekst één keer gevraagd; de lijst verandert niet meer na `registreerLetters`.
 *
 * (De export maakt de bestanden na elkaar; het diagram-PNG tekent niet tegelijk met een PDF.) */
async function metGeheugen<T>(doc: jsPDF, f: () => Promise<T>): Promise<T> {
  if (typeof document === "undefined") return f();
  const herstel: (() => void)[] = [];
  try {
    // 1. één canvas, en elke meting één keer
    const gewoon = document.createElement;
    const canvas = gewoon.call(document, "canvas") as HTMLCanvasElement;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const meet = ctx.measureText;
      const letterVan = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ctx), "font");
      if (letterVan?.set && letterVan.get) {
        const maten = new Map<string, TextMetrics>();
        let letter = letterVan.get.call(ctx) as string;
        Object.defineProperty(ctx, "font", { configurable: true, get: () => letter, set: (v: string) => (letter = v) });
        ctx.measureText = (tekst: string) => {
          const sleutel = `${letter}\n${tekst}`;
          let m = maten.get(sleutel);
          if (!m) {
            letterVan.set!.call(ctx, letter);
            maten.set(sleutel, (m = meet.call(ctx, tekst)));
          }
          return m;
        };
      }
    }
    document.createElement = function (this: Document, tag: string, opties?: ElementCreationOptions) {
      return tag.toLowerCase() === "canvas" ? canvas : gewoon.call(this, tag, opties);
    } as typeof document.createElement;
    herstel.push(() => (document.createElement = gewoon));

    // 2. de lijst van de letters
    const lijstVan = doc.getFontList;
    const lijst = lijstVan.call(doc);
    doc.getFontList = () => lijst;
    herstel.push(() => (doc.getFontList = lijstVan));

    return await f();
  } finally {
    for (const h of herstel.reverse()) h();
  }
}

/** O7-1 (0.9.0): een pagina inlezen. De browser leest SVG in een HTML-sjabloon ruim twee keer zo snel als via de
 * XML-lezer (lotus, alle bestanden: 0,2 s in plaats van 0,5 s) en geeft dezelfde boom: dezelfde elementen in de
 * SVG-naamruimte, dezelfde attributen en teksten. De pagina's komen uit de eigen tekenlaag (geen HTML erin). Geeft het
 * sjabloon iets anders dan precies één `<svg>` (of is er geen sjabloon, zoals in een test zonder venster), dan de
 * XML-lezer, zoals voorheen. */
export function leesSvg(tekst: string): Element {
  if (typeof document !== "undefined" && typeof document.createElement === "function") {
    const sjabloon = document.createElement("template");
    sjabloon.innerHTML = tekst;
    const k = sjabloon.content?.children;
    if (k?.length === 1 && k[0]!.localName === "svg" && k[0]!.namespaceURI === "http://www.w3.org/2000/svg") return k[0]!;
  }
  return new DOMParser().parseFromString(tekst, "image/svg+xml").documentElement;
}

/** O7-1 (0.9.0): svg2pdf leest elk kenmerk eerst uit `element.style` (ongeveer 25 keer per element); de browser maakt
 * daarvoor per element een stijlobject. Een element van de ingelezen pagina zonder `style`-attribuut krijgt hier een
 * eigen, leeg antwoord; met een `style`-attribuut blijft het de gewone weg. De PDF blijft gelijk. */
const GEEN_STIJL = { getPropertyValue: () => "" };
function zonderStijl(wortel: Element) {
  const zet = (e: Element) => {
    if (!e.hasAttribute("style")) Object.defineProperty(e, "style", { value: GEEN_STIJL, configurable: true });
  };
  zet(wortel);
  wortel.querySelectorAll("*").forEach(zet);
}

/** Zet SVG-pagina's om naar één PDF; met `patroon` komt het patroonbestand er als bijlage in. */
export async function maakStabPdf(paginas: PdfPagina[], titel: string, patroon: string | null = null, letters: LetterLader = laadLetters): Promise<Uint8Array> {
  const eerste = paginas[0]?.formaat === "staand" ? "portrait" : "landscape";
  // O7-1 (0.9.0): jsPDF schrijft elk getal standaard met 16 decimalen. "smart" houdt 16 decimalen voor getallen tussen
  // −1 en 1 (de factoren van een matrix) en schrijft de rest met 5 decimalen (0,00001 pt): de tekening blijft gelijk,
  // de pagina is korter en het inpakken gaat sneller.
  const doc = new jsPDF({ orientation: eerste, unit: "mm", format: "a4", compress: true, floatPrecision: "smart" });
  const l = await letters();
  // eerst alle pagina's lezen: dan is bekend of de reserve (DejaVu) nodig is
  const heeft = libronTekens(l);
  const elementen = paginas.map((p) => leesSvg(p.svg));
  let reserve = false;
  for (const e of elementen) if (zetReserve(e, heeft)) reserve = true;
  for (const e of elementen) zonderStijl(e);
  registreerLetters(doc, l, reserve);
  doc.setProperties({ title: titel, creator: "Bound – StabApp Studio" });
  await metGeheugen(doc, async () => {
    for (const [i, p] of paginas.entries()) {
      const staand = p.formaat === "staand";
      if (i > 0) doc.addPage("a4", staand ? "portrait" : "landscape");
      await doc.svg(elementen[i]!, { x: 0, y: 0, width: staand ? 210 : 297, height: staand ? 297 : 210 });
    }
  });
  const pdf = new Uint8Array(doc.output("arraybuffer"));
  return patroon === null ? pdf : voegBijlageToe(pdf, "pattern.json", patroon);
}
