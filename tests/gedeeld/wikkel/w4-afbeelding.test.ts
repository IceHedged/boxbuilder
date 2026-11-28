// Plan 0.7.1, WT-7: eigen afbeelding (WA1–WA4), tegen de HTML.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { afbeeldingsPlan, eigenBron, leesAfbeelding, type Rugkant } from "../../../src/gedeeld/wikkel/afbeelding";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";

const html = JSON.parse(readFileSync("tests/gedeeld/wikkel/data/html-referentie.json", "utf8"));
const kant: Record<string, Rugkant> = { bottom: "onder", top: "boven", left: "links", right: "rechts" };
const svg = (attrs: string) => new TextEncoder().encode(`<svg xmlns="http://www.w3.org/2000/svg" ${attrs}><rect/></svg>`);
/** Een PNG-kop met alleen de maat (genoeg om te meten). */
function png(w: number, h: number): Uint8Array {
  const b = new Uint8Array(40);
  const v = new DataView(b.buffer);
  v.setUint32(0, 0x89504e47);
  v.setUint32(12, 0x49484452);
  v.setUint32(16, w);
  v.setUint32(20, h);
  return b;
}

describe("WT-7: eigen afbeelding", () => {
  it("(a) 1000 × 500, voorkant rechts, rugkant onder → rot 270, 80 × 40, begrensd", () => {
    const p = afbeeldingsPlan(1000, 500, "onder", true, wikkel99);
    expect(p.rot).toBe(270);
    expect([p.lengte, p.diepte, p.begrensd]).toEqual([80, 40, true]);
    expect(p.schaal).toBeCloseTo(0.08, 9);
  });
  it("(b) 1000 × 200 → 85 × 17, niet begrensd", () => {
    const p = afbeeldingsPlan(1000, 200, "onder", true, wikkel99);
    expect(p.rot).toBe(270);
    expect([p.lengte, p.diepte, p.begrensd]).toEqual([85, 17, false]);
  });
  it("(c) voorkant links, rugkant onder → rot 90", () => expect(afbeeldingsPlan(1000, 500, "onder", false, wikkel99).rot).toBe(90));
  it("(d) SVG met alleen width en height: maat gelezen; viewBox gaat voor", () => {
    expect(leesAfbeelding(svg('width="120" height="60"'))).toMatchObject({ soort: "svg", w: 120, h: 60 });
    expect(leesAfbeelding(svg('viewBox="0 0 300 150" width="9" height="9"'))).toMatchObject({ w: 300, h: 150 });
  });
  it("PNG: de pixelmaat; onleesbaar → null (WE5)", () => {
    expect(leesAfbeelding(png(640, 480))).toMatchObject({ soort: "png", w: 640, h: 480 });
    expect(leesAfbeelding(new TextEncoder().encode("geen afbeelding"))).toBeNull();
    expect(leesAfbeelding(svg('class="x"'))).toBeNull();
  });
  for (const [id, c] of Object.entries(html.afbeelding) as [string, { w: number; h: number; kant: string; rechts: boolean; tekst: string; transform: string; pic: string }][])
    it(`gelijk aan de HTML: geval ${id}`, () => {
      const p = afbeeldingsPlan(c.w, c.h, kant[c.kant]!, c.rechts, wikkel99);
      expect(c.transform).toContain(`rotate(${p.rot}deg)`);
      const fmt = (n: number) => n.toFixed(1).replace(".", ",");
      const verwacht = `Afbeelding wordt ${fmt(p.lengte)} mm lang en ${fmt(p.diepte)} mm diep gedrukt` + (p.begrensd ? " (begrensd op 40 mm diepte, daardoor korter dan 85 mm)." : ".");
      expect(c.tekst).toBe(verwacht);
      expect(c.pic).toContain(`width:${p.diepte.toFixed(3)}mm;height:${p.lengte.toFixed(3)}mm`);
    });
  it("de bron tekent het beeld gedraaid in het midden van het paneel; PNG gaat in de PDF als raster", () => {
    const img = leesAfbeelding(png(1000, 500))!;
    const bron = eigenBron(img, "onder");
    expect(bron.teken(wikkel99, true)).toContain("translate(25.25 49.5) rotate(270)");
    expect(bron.teken(wikkel99, true, "pdf")).toBe("");
    expect(bron.raster!(wikkel99, true)).toMatchObject({ soort: "PNG", cx: 25.25, cy: 49.5, b: 80, h: 40, rot: 270 });
  });
});
