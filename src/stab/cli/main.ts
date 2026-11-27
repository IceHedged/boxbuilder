// Plan 0.7, S3b: ingang van de opdrachtregel (node). `node bound.mjs stab <opdracht> …` of, in Bound,
// `npm run bound -- stab <opdracht> …`. Gebouwd tot één bestand met `npm run build:cli` (skill/stab-binding/scripts/bound.mjs).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";
import { hoofd, letterLaderVan } from "./bound";
import { maakStabPdf } from "../pdf/pdf";

function zetDom() {
  // een stille console: jsdom meldt anders dat canvas ontbreekt (svg2pdf valt dan terug op getBBox)
  const { window } = new JSDOM("<!doctype html><html><body></body></html>", { virtualConsole: new VirtualConsole() });
  const g = globalThis as Record<string, unknown>;
  for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle"])
    if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
  const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
  proto.getBBox = function (this: { textContent: string | null }) {
    return { x: 0, y: 0, width: (this.textContent?.length ?? 0) * 1.3, height: 2.5 };
  };
}

const hier = dirname(fileURLToPath(import.meta.url));
const letters = letterLaderVan([join(hier, "..", "assets", "fonts"), join(hier, "assets", "fonts"), join(hier, "..", "..", "gedeeld", "lettertype")]);
const [groep, ...rest] = process.argv.slice(2);
if (groep !== "stab") {
  process.stderr.write("gebruik: bound stab <check|sequence|sketch|template|finalise|thread|verify|expand|renumber|extract|steps|motif> …\n");
  process.exit(2);
}
zetDom();
hoofd(rest, { out: (s) => process.stdout.write(s + "\n"), err: (s) => process.stderr.write(s + "\n") }, { pdf: (p, t, patroon) => maakStabPdf(p, t, patroon, letters) })
  .then((code) => process.exit(code))
  .catch((e: unknown) => {
    process.stderr.write(`${(e as Error).message}\n`);
    process.exit(1);
  });
