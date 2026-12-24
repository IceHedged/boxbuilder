// Bouwplan 0.9, H9, stap E (ronde 0.9.5 "nieuwe vormen", versie 0.9.6): de eindmeting. Elk voorbeeld van een nieuwe vorm
// (toren, ladetoren, zwenkdoos) en elke sierkeuze: 0 tellende beeldcontroles en een PDF. De tabel staat in
// docs/status/0.9.6-vormen.md, "Stap E". Gebruikt door h27-096-eindmeting.zwaar.test.ts en h27-096-eindmeting-sier.zwaar.test.ts; met `METING=1` drukt de test de
// rijen van de tabel af, met `METING_MAP=<map>` schrijft hij elke PDF weg en met `METING_F=<regex>` alleen die voorbeelden.
import { mkdirSync, writeFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { handleidingStappen } from "../../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../../src/boxbuilder/kern/instructie/proef";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../../src/boxbuilder/pdf/handleiding";
import { maakPdf } from "../../src/boxbuilder/pdf/pdf";
import { proef } from "./composities";
import { testLetters } from "./letters";

beforeAll(() => {
  const { window } = new JSDOM("<!doctype html><html><body></body></html>");
  const g = globalThis as Record<string, unknown>;
  for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
    if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
  }
  const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
  proto.getBBox ??= function (this: { textContent: string | null }) {
    return { x: 0, y: 0, width: (this.textContent?.length ?? 0) * 1.3, height: 2.5 };
  };
});

// jsdom houdt de SVG van een export vast tot de eerstvolgende beurt van de lus (WeakRef). Zonder pauze stapelden de exports
// zich in de CI op tot boven 4 GB; mét pauze komt het geheugen na elke export vrij (gemeten: 160 tot 420 MB erna).
afterEach(async () => {
  await new Promise((klaar) => setTimeout(klaar, 20));
  if (process.env.METING) console.log(`#G| ${Math.round(process.memoryUsage().heapUsed / 1e6)} MB`);
});

const F = new RegExp(process.env.METING_F ?? ".");
/** De eindmeting over een lijst van [vorm, voorbeeld, ontwerp]. Twee testbestanden: samen (70 ontwerpen) liep het geheugen vol. */
export function eindmeting(lijst: [string, string, () => Ontwerp][]): void {
  const ALLE = lijst.filter(([v, n]) => F.test(`${v}: ${n}`));
describe("stap E: de eindmeting", () => {
  it.each(ALLE)("%s, %s: de beeldcontroles 0 en de export geeft een PDF", async (vorm, naam, maak) => {
    const o = maak();
    const r = berekenTemplate(o);
    const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
    const stappen = handleidingStappen(o, r);
    const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), stappen, r, o);
    const licht = Object.entries(f).filter(([c, l]) => !BEELDPROEF.includes(c) && l.length > 0);
    // de export zoals de app hem maakt: de pagina's en daarna de PDF
    const begin = performance.now();
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl");
    const pdf = await maakPdf(h.paginas, o.naam, testLetters);
    const tijd = (performance.now() - begin) / 1000;
    const bytes = Buffer.from(pdf as Uint8Array);
    if (process.env.METING) {
      const codes = Object.entries(f).filter(([c, l]) => BEELDPROEF.includes(c) && l.length > 0).map(([c, l]) => `${c} ${l.length}`).join(", ");
      console.log(`#M| ${vorm} | ${naam} | ${stappen.length} | ${h.paginas.length} | ${fouten.length + licht.length} | ${codes || "–"} | ${tijd.toFixed(1)} |`);
    }
    if (process.env.METING_MAP) {
      const map = `${process.env.METING_MAP}/${vorm}`;
      mkdirSync(map, { recursive: true });
      writeFileSync(`${map}/${naam.replace(/[^\p{L}\d]+/gu, "-")}.pdf`, bytes);
    }
    expect(fouten).toEqual([]);
    expect(licht).toEqual([]);
    expect(bytes.subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(h.paginas.length).toBeGreaterThan(stappen.length);
  }, 240_000);
});
}
