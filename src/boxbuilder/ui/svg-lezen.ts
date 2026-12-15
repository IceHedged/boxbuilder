// H29.9, SV1–SV3, SV10 (hotfix 0.9.1): het XML van een SVG lezen in de bediening, met DOMParser. De gebruiker kiest
// een bestand of plakt tekst: een heel SVG-bestand, één `<path>`-element of alleen de waarde van `d` (SV1). Hier: de
// elementen tellen (SV2: precies één pad; de rest genegeerd met een melding), `<use>` en `clip-path` weigeren (SV3), de
// transformaties van het pad en van elke groep erboven verzamelen (van binnen naar buiten) en `width`, `height` en
// `viewBox` van de wortel. De kern (`kern/svgpad.ts`) krijgt alleen die waarden.
import type { SvgInvoer, SvgWeigering } from "../kern/svgpad";

/** SV2: deze elementen tekenen iets, maar de app gebruikt alleen het pad: zij worden genegeerd, met een melding. */
const GENEGEERD = new Set(["rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "image"]);
/** Wat hierbinnen staat, wordt niet getekend (geen vorm). */
const NIET_GETEKEND = new Set(["defs", "symbol", "marker", "pattern", "mask", "metadata", "title", "desc", "style"]);

export type SvgLezing = { ok: true; invoer: SvgInvoer; genegeerd: number } | { ok: false; weigering: SvgWeigering };

const SVG_NS = "http://www.w3.org/2000/svg";

/** SV1: wat voor tekst is het? Een heel bestand, één pad-element of alleen `d`. */
function soortVan(tekst: string): "svg" | "pad" | "d" {
  const t = tekst.trim();
  if (!t.startsWith("<")) return "d";
  return /<svg[\s>]/i.test(t) ? "svg" : "pad";
}

/** SV1–SV3: lees een SVG-bestand of plaktekst. `parser` alleen voor de tests (anders de DOMParser van het venster). */
export function leesSvgTekst(tekst: string, parser: DOMParser = new DOMParser()): SvgLezing {
  const soort = soortVan(tekst);
  if (soort === "d") return { ok: true, invoer: { d: tekst.trim() }, genegeerd: 0 };
  const bron = soort === "pad" ? `<svg xmlns="${SVG_NS}">${tekst.trim()}</svg>` : tekst;
  const doc = parser.parseFromString(bron, "image/svg+xml");
  const wortel = doc.documentElement;
  if (!wortel || wortel.localName !== "svg" || doc.getElementsByTagName("parsererror").length) return { ok: false, weigering: { reden: "leesfout" } };
  const paden: Element[] = [];
  let genegeerd = 0;
  let useClip = false;
  const loop = (e: Element, verborgen: boolean) => {
    const naam = e.localName;
    if (naam === "use" || naam === "clipPath" || e.hasAttribute("clip-path")) useClip = true;
    const weg = verborgen || NIET_GETEKEND.has(naam);
    if (!weg) {
      if (naam === "path") paden.push(e);
      else if (GENEGEERD.has(naam)) genegeerd++;
    }
    for (const k of Array.from(e.children)) loop(k, weg);
  };
  loop(wortel, false);
  // SV3: `<use>` of `clip-path`: weigering met reden
  if (useClip) return { ok: false, weigering: { reden: "useClip" } };
  // SV2: precies één pad
  if (paden.length === 0) return { ok: false, weigering: { reden: "geenPad" } };
  if (paden.length > 1) return { ok: false, weigering: { reden: "meerVormen" } };
  const pad = paden[0]!;
  // SV3: de transformaties van binnen naar buiten: het pad, dan elke groep erboven (de wortel ook, SVG 2)
  const transformaties: string[] = [];
  for (let e: Element | null = pad; e; e = e.parentElement) {
    const t = e.getAttribute("transform");
    if (t) transformaties.push(t);
    if (e === wortel) break;
  }
  return {
    ok: true,
    invoer: { d: pad.getAttribute("d") ?? "", transformaties, width: wortel.getAttribute("width"), height: wortel.getAttribute("height"), viewBox: wortel.getAttribute("viewBox") },
    genegeerd,
  };
}

/** SV6: de standaardnaam: de naam van het bestand zonder `.svg` (of leeg: dan "Eigen vorm" in de taal van de bediening). */
export function naamVanBestand(bestand?: string): string {
  return (bestand ?? "").replace(/^.*[\\/]/, "").replace(/\.svg$/i, "").trim().slice(0, 80);
}
