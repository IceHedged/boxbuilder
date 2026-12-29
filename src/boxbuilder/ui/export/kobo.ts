// H25.14 (plan 0.9.10, KO1, KO12): de pagina's voor de Kobo (teken/kobopagina.ts) als cbz: SVG → canvas → grijs → png → zip.
// Een SVG als afbeelding ziet de letters van de app niet: Libron staat daarom als base64 in elke SVG.
import { zipSync } from "fflate";
import type { Taal } from "../../../i18n";
import { laadLetters, LETTER, libronTekens, RESERVE, type Letters } from "../../../gedeeld/pdf/letters";
import type { Ontwerp } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates";
import { koboBron, koboHandleiding, KOBO_SCHERM, type KoboStand } from "../../teken/kobopagina";

/** De letters voor een pagina: de @font-face-regels van Libron, en van de reserve als een teken haar nodig heeft. */
export function metLetters(svg: string, l: Letters): string {
  const face = (familie: string, data: string, gewicht: string) => `@font-face{font-family:"${familie}";font-weight:${gewicht};src:url(data:font/ttf;base64,${data}) format("truetype")}`;
  const heeft = libronTekens(l);
  const reserve = [...svg.replace(/<[^>]*>/g, "")].some((c) => c.trim() !== "" && !heeft.has(c.codePointAt(0)!));
  const css = [face(LETTER, l.regulier, "normal"), face(LETTER, l.vet, "bold"), ...(reserve ? [face(RESERVE, l.reserveRegulier, "normal"), face(RESERVE, l.reserveVet, "bold")] : []), `text{font-family:"${LETTER}","${RESERVE}",sans-serif}`];
  return svg.replace(/^<svg [^>]*>/, (m) => `${m}<style>${css.join("")}</style>`);
}

/** KO1, KO12: één pagina als png van 758 × 1024 in grijs; een liggende pagina een kwartslag linksom gedraaid. */
async function png(svg: string, stand: KoboStand): Promise<Uint8Array> {
  const { b, h } = KOBO_SCHERM[stand];
  const beeld = new Image();
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    beeld.src = url;
    await beeld.decode();
    const doek = document.createElement("canvas");
    doek.width = KOBO_SCHERM.staand.b;
    doek.height = KOBO_SCHERM.staand.h;
    const c = doek.getContext("2d", { willReadFrequently: true })!;
    if (stand === "liggend") {
      c.translate(0, doek.height);
      c.rotate(-Math.PI / 2);
    }
    c.drawImage(beeld, 0, 0, b, h);
    const px = c.getImageData(0, 0, doek.width, doek.height);
    const d = px.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = d[i + 1] = d[i + 2] = Math.round(0.299 * d[i]! + 0.587 * d[i + 1]! + 0.114 * d[i + 2]!);
      d[i + 3] = 255;
    }
    c.putImageData(px, 0, 0);
    const blob = await new Promise<Blob>((klaar, fout) => doek.toBlob((x) => (x ? klaar(x) : fout(new Error("png"))), "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * KO1: per stand één cbz. `voortgang` meldt na elke pagina hoe ver het is, over alle bestanden samen. Lukt een pagina niet, dan
 * een fout: er is dan geen half bestand.
 */
export async function maakKobo(ontwerp: Ontwerp, r: TemplateResultaat, taal: Taal, standen: readonly KoboStand[], voortgang: (n: number, totaal: number) => void): Promise<{ stand: KoboStand; data: Uint8Array }[]> {
  const letters = await laadLetters();
  const bron = koboBron(ontwerp, r, taal);
  const werk = standen.map((stand) => ({ stand, paginas: koboHandleiding(bron, stand).paginas }));
  const totaal = werk.reduce((n, w) => n + w.paginas.length, 0);
  const uit: { stand: KoboStand; data: Uint8Array }[] = [];
  let klaar = 0;
  for (const { stand, paginas } of werk) {
    const bestanden: Record<string, Uint8Array> = {};
    for (const [i, p] of paginas.entries()) {
      bestanden[`${String(i + 1).padStart(3, "0")}.png`] = await png(metLetters(p.maak(), letters), stand);
      voortgang(++klaar, totaal);
      // het scherm blijft bruikbaar
      await new Promise((verder) => setTimeout(verder));
    }
    uit.push({ stand, data: zipSync(bestanden, { level: 0 }) });
  }
  return uit;
}
