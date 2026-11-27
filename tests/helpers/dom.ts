// Een DOM voor svg2pdf in node (jsdom). Tekstbreedtes meet svg2pdf alleen bij tspans; die stub geeft een benadering.
import { JSDOM } from "jsdom";

export function zetDom(): void {
  const g = globalThis as Record<string, unknown>;
  if (g.DOMParser) return;
  const { window } = new JSDOM("<!doctype html><html><body></body></html>");
  for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"])
    if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
  const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
  proto.getBBox = function (this: { textContent: string | null }) {
    return { x: 0, y: 0, width: (this.textContent?.length ?? 0) * 1.3, height: 2.5 };
  };
}
