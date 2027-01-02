// RL6: het XML van een SVG lezen met DOMParser (de tegenhanger van `ui/svg-lezen.ts` van Boxbuilder, maar met alle paden en
// met de eenvoudige vormen). Overnemen in Boxbuilder: `src/boxbuilder/ui/relief-lezen.ts`.
import { leesRelief, type SvgRelief } from "./relief";

const NIET_GETEKEND = new Set(["defs", "symbol", "marker", "pattern", "mask", "clipPath", "metadata", "title", "desc", "style"]);
const g = (e: Element, k: string) => parseFloat(e.getAttribute(k) ?? "") || 0;
const ovaal = (x: number, y: number, a: number, b: number) => `M${x - a} ${y}A${a} ${b} 0 1 0 ${x + a} ${y}A${a} ${b} 0 1 0 ${x - a} ${y}Z`;
/** Een basisvorm als pad. */
function padVan(e: Element): string | null {
  switch (e.localName) {
    case "path": return e.getAttribute("d");
    case "rect": { const [x, y, w, h] = [g(e, "x"), g(e, "y"), g(e, "width"), g(e, "height")]; return w > 0 && h > 0 ? `M${x} ${y}h${w}v${h}h${-w}Z` : null; }
    case "circle": return g(e, "r") > 0 ? ovaal(g(e, "cx"), g(e, "cy"), g(e, "r"), g(e, "r")) : null;
    case "ellipse": return g(e, "rx") > 0 && g(e, "ry") > 0 ? ovaal(g(e, "cx"), g(e, "cy"), g(e, "rx"), g(e, "ry")) : null;
    case "polygon": { const p = (e.getAttribute("points") ?? "").trim(); return p ? `M${p}Z` : null; }
    default: return null;
  }
}
export function leesReliefTekst(tekst: string): SvgRelief {
  const doc = new DOMParser().parseFromString(tekst, "image/svg+xml"), w = doc.documentElement;
  if (!w || w.localName !== "svg" || doc.getElementsByTagName("parsererror").length) return { ok: false, weigering: { reden: "leesfout" } };
  const paden: { d: string; transformaties: string[] }[] = []; let use = false;
  const loop = (e: Element, tr: string[]) => {
    if (NIET_GETEKEND.has(e.localName) || /(^|;)\s*display\s*:\s*none/.test(e.getAttribute("style") ?? "") || e.getAttribute("display") === "none") return;
    if (e.localName === "use") use = true;
    const t = e.getAttribute("transform"), nu = t ? [t, ...tr] : tr, d = padVan(e); if (d) paden.push({ d, transformaties: nu });
    for (const k of Array.from(e.children)) loop(k, nu);
  };
  loop(w, []); if (use && !paden.length) return { ok: false, weigering: { reden: "useClip" } };
  return leesRelief(paden, { width: w.getAttribute("width"), height: w.getAttribute("height"), viewBox: w.getAttribute("viewBox") });
}
