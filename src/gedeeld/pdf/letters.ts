// B9, K8: Libron is het lettertype van heel Bound, ook in de PDF's (ingebed, OFL).
// Libron heeft geen pijlen (→, ⟲ …); die tekens zet Bound met DejaVu Sans (open licentie) als reserve.
import type { jsPDF } from "jspdf";
import regulierUrl from "../lettertype/Libron-Regular.ttf?url";
import vetUrl from "../lettertype/Libron-Bold.ttf?url";
import cursiefUrl from "../lettertype/Libron-Italic.ttf?url";
import vetCursiefUrl from "../lettertype/Libron-BoldItalic.ttf?url";
import reserveRegulierUrl from "../lettertype/DejaVuSans.ttf?url";
import reserveVetUrl from "../lettertype/DejaVuSans-Bold.ttf?url";
import { tekensVan } from "../lettertype/cmap";

export const LETTER = "Libron";
export const RESERVE = "DejaVuSans";

/** Lettertypen als base64 (cursief en vet-cursief: de steekbinding gebruikt ze). */
export type Letters = { regulier: string; vet: string; reserveRegulier: string; reserveVet: string; cursief?: string; vetCursief?: string };
/** In de app via fetch, in tests van schijf. */
export type LetterLader = () => Promise<Letters>;

async function alsBase64(url: string): Promise<string> {
  const bytes = new Uint8Array(await (await fetch(url)).arrayBuffer());
  // O7-1 (0.9.0): de browser zet zelf om waar dat kan (WebView2 en Chromium vanaf 140); de uitkomst is dezelfde tekst
  const snel = (bytes as Uint8Array & { toBase64?: () => string }).toBase64;
  if (typeof snel === "function") return snel.call(bytes);
  let tekst = "";
  const stuk = 0x8000;
  for (let i = 0; i < bytes.length; i += stuk) tekst += String.fromCharCode(...bytes.subarray(i, i + stuk));
  return btoa(tekst);
}

/** De @font-face-regels van Libron en de reserve, voor een los HTML-document (afdrukken, N10). */
export function letterCss(): string {
  const abs = (u: string) => new URL(u, globalThis.location?.href ?? "http://localhost/").href;
  const regel = (familie: string, url: string, gewicht: string, stijl: string) =>
    `@font-face { font-family: "${familie}"; src: url("${abs(url)}") format("truetype"); font-weight: ${gewicht}; font-style: ${stijl}; }`;
  return [
    regel(LETTER, regulierUrl, "normal", "normal"),
    regel(LETTER, vetUrl, "bold", "normal"),
    regel(LETTER, cursiefUrl, "normal", "italic"),
    regel(LETTER, vetCursiefUrl, "bold", "italic"),
    regel(RESERVE, reserveRegulierUrl, "normal", "normal"),
    regel(RESERVE, reserveVetUrl, "bold", "normal"),
  ].join("\n");
}

let geladen: Promise<Letters> | null = null;
/** Eén keer per sessie (plan 0.7, 3.4: een export maakt veel PDF's achter elkaar). */
export const laadLetters: LetterLader = () => {
  geladen ??= Promise.all([regulierUrl, vetUrl, reserveRegulierUrl, reserveVetUrl, cursiefUrl, vetCursiefUrl].map(alsBase64)).then(
    ([regulier, vet, reserveRegulier, reserveVet, cursief, vetCursief]) => ({ regulier: regulier!, vet: vet!, reserveRegulier: reserveRegulier!, reserveVet: reserveVet!, cursief, vetCursief }),
  );
  geladen.catch(() => (geladen = null)); // mislukt laden: de volgende keer opnieuw proberen
  return geladen;
};

const vanBase64 = (b: string): Uint8Array => {
  const s = atob(b);
  const u = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
  return u;
};

/** De tekens die Libron heeft (per lettertype één keer uitgerekend). */
export function libronTekens(l: Letters): Set<number> {
  let tekens = tekenSets.get(l.regulier);
  if (!tekens) tekenSets.set(l.regulier, (tekens = tekensVan(vanBase64(l.regulier))));
  return tekens;
}

/** Zet Libron en de reserve in het document; geeft de tekens die Libron heeft. Zonder `reserve` blijft DejaVu
 * erbuiten (3.4: inlezen kost tijd; de aanroeper weet dan al dat geen teken hem nodig heeft). */
export function registreerLetters(doc: jsPDF, l: Letters, reserve = true): Set<number> {
  doc.addFileToVFS("Libron-Regular.ttf", l.regulier);
  doc.addFont("Libron-Regular.ttf", LETTER, "normal");
  doc.addFileToVFS("Libron-Bold.ttf", l.vet);
  doc.addFont("Libron-Bold.ttf", LETTER, "bold");
  if (l.cursief) {
    doc.addFileToVFS("Libron-Italic.ttf", l.cursief);
    doc.addFont("Libron-Italic.ttf", LETTER, "italic");
  }
  if (l.vetCursief) {
    doc.addFileToVFS("Libron-BoldItalic.ttf", l.vetCursief);
    doc.addFont("Libron-BoldItalic.ttf", LETTER, "bolditalic");
  }
  if (reserve) {
    doc.addFileToVFS("DejaVuSans.ttf", l.reserveRegulier);
    doc.addFont("DejaVuSans.ttf", RESERVE, "normal");
    doc.addFileToVFS("DejaVuSans-Bold.ttf", l.reserveVet);
    doc.addFont("DejaVuSans-Bold.ttf", RESERVE, "bold");
  }
  doc.setFont(LETTER, "normal");
  return libronTekens(l);
}
/** De tekens van Libron, per lettertype (de base64-tekst) één keer uitgerekend. */
const tekenSets = new Map<string, Set<number>>();

/** Knipt een tekst in stukken: wat Libron heeft, en wat de reserve nodig heeft. */
export function splitsOpReserve(tekst: string, heeft: Set<number>): { tekst: string; reserve: boolean }[] {
  const uit: { tekst: string; reserve: boolean }[] = [];
  for (const c of tekst) {
    const reserve = !heeft.has(c.codePointAt(0)!) && c.trim() !== "";
    const laatste = uit[uit.length - 1];
    if (laatste && laatste.reserve === reserve) laatste.tekst += c;
    else uit.push({ tekst: c, reserve });
  }
  return uit;
}

const SVG = "http://www.w3.org/2000/svg";

/** Zet elk teken dat Libron niet heeft in een tspan met de reserveletter (in het SVG-element zelf).
 * Geeft true als er een teken met de reserve is. */
export function zetReserve(svg: Element, heeft: Set<number>): boolean {
  let gebruikt = false;
  const knopen: Text[] = [];
  const loop = (e: Element) => {
    for (const k of Array.from(e.childNodes)) {
      if (k.nodeType === 3 && (e.localName === "text" || e.localName === "tspan")) knopen.push(k as Text);
      else if (k.nodeType === 1) loop(k as Element);
    }
  };
  loop(svg);
  for (const k of knopen) {
    const stukken = splitsOpReserve(k.data, heeft);
    if (!stukken.some((s) => s.reserve)) continue;
    gebruikt = true;
    const doc = k.ownerDocument;
    for (const s of stukken) {
      if (s.reserve) {
        const t = doc.createElementNS(SVG, "tspan");
        t.setAttribute("font-family", RESERVE);
        t.textContent = s.tekst;
        k.parentNode!.insertBefore(t, k);
      } else k.parentNode!.insertBefore(doc.createTextNode(s.tekst), k);
    }
    k.remove();
  }
  return gebruikt;
}
