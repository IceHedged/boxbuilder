// Een DOM voor svg2pdf in node (jsdom). Tekstbreedtes meet svg2pdf op een los <text>-element;
// O-096-96 l (0.9.7, V694): de stub meet zoals de browser, met de letterbreedtes van Libron (de letter van de PDF). Eerst gaf hij
// elke letter 1,3, bij elke grootte: een gecentreerde tekst ("doorsnede") lag dan in een PDF van een test naast haar kader.
import { JSDOM } from "jsdom";
import { breedtePt } from "../../src/gedeeld/lettertype/maten";

/** De maat van een tekst zoals svg2pdf haar vraagt (`getBBox` van een los <text>-element), met de breedtes van Libron. */
export function getBBoxLibron(this: { textContent: string | null; getAttribute?: (n: string) => string | null }): { x: number; y: number; width: number; height: number } {
  const tekst = this.textContent ?? "";
  const grootte = Number.parseFloat(this.getAttribute?.("font-size") ?? "");
  const vet = /bold|[6-9]00/.test(this.getAttribute?.("font-weight") ?? "");
  const cursief = /italic|oblique/.test(this.getAttribute?.("font-style") ?? "");
  const letter = vet ? (cursief ? "Libron-BoldItalic" : "Libron-Bold") : cursief ? "Libron-Italic" : "Libron";
  return { x: 0, y: 0, width: Number.isFinite(grootte) ? breedtePt(tekst, letter, grootte) : tekst.length * 1.3, height: 2.5 };
}

export function zetDom(): void {
  const g = globalThis as Record<string, unknown>;
  if (g.DOMParser) return;
  const { window } = new JSDOM("<!doctype html><html><body></body></html>");
  for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"])
    if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
  const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
  proto.getBBox = getBBoxLibron;
}
