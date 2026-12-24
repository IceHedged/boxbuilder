// H27.31, RP5, TO1–TO3 (V585–V595; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de beeldproef en de PDF van de
// basis toren: geen tellende melding op de voorbeelden (alleen met en zonder inhoud) en geen id, sleutel of tilde in de
// export (nl en en). Zwaar (enkele minuten): draait met `npm run test:zwaar:boxbuilder`.
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../src/boxbuilder/kern/instructie/proef";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../src/boxbuilder/pdf/handleiding";
import { proef } from "./helpers/composities";
import { TORENS } from "./helpers/torens";

const ONTWERPEN = TORENS;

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

describe("TO1–TO3: de beeldproef van de basis toren", () => {
  it.each(ONTWERPEN)("%s: geen tellende melding", (naam, maak) => {
    const o = maak();
    const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
    const r = berekenTemplate(o);
    const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o);
    expect(fouten).toEqual([]);
    // ook de lichte controles (de invarianten) van de proef
    expect(Object.entries(f).filter(([c, l]) => !BEELDPROEF.includes(c) && l.length > 0)).toEqual([]);
  }, 120_000);
  it.each([["nl"], ["en"]] as const)("de export (%s): geen id, sleutel of tilde op een pagina", (taal) => {
    for (const naam of ["lade onderin en klep bovenop", "twee gelijke bakken"]) {
      const o = ONTWERPEN.find(([n]) => n === naam)![1]();
      const h = maakHandleidingVan(o, berekenTemplate(o), taal);
      const alles = h.paginas.map((p) => p.svg).join("\n");
      expect(alles.match(/>[^<]*~[^<]*</g) ?? [], naam).toEqual([]);
      expect(alles.match(/>(?:deel|onderdeel|samen|stap|lid|beeld|nodig|hulp|vlak|box)\.[A-Za-z0-9.]+</g) ?? [], naam).toEqual([]);
    }
  }, 180_000);
});

describe("V588, V591–V594: de beelden van de toren met inhoud", () => {
  const model = (naam: string) => {
    const o = ONTWERPEN.find(([n]) => n === naam)![1]();
    return maakBeeldmodel(o, berekenTemplate(o)).model.stappen;
  };
  it("gelijke bakken: × 2 op elk beeld van het bekleden, de vellen van beide bakken onder Nodig", () => {
    const s = model("twee gelijke bakken").filter((x) => x.romp && x.nodig.papier.length);
    expect(s.length).toBeGreaterThan(1);
    for (const x of s) {
      expect(x.herhaling, x.id).toBe(2);
      // (vouwkarton: beide inzetten hebben dezelfde code, VK1)
      for (const p of x.nodig.papier.filter((q) => !q.vouwkarton)) expect(p.codes.length % 2, x.id).toBe(0);
      for (const b of x.beelden) expect(b.symbolen.find((y) => y.soort === "herhaal")?.tekst, b.id).toBe("× 2");
    }
  }, 60_000);
  it("Bakken verlijmen: elke bak per laag de helften in, ook die met inhoud; Deksel passen: op de toren, zonder lijm", () => {
    const s = model("lade onderin en vakken in bak 2");
    const v = s.find((x) => x.id === "samen.bakkenVerlijmen")!;
    expect(v.beelden.length).toBe(3);
    // V588: de schotten gaan gewoon in hun bak, niet "bak 2 in helft B"
    const schot = s.filter((x) => /schotten/i.test(x.id)).flatMap((x) => x.beelden.map((b) => b.zin.sleutel));
    expect(schot.length).toBeGreaterThan(0);
    expect(schot.filter((z) => /laag|helft/i.test(z))).toEqual([]);
    const d = s.find((x) => x.id === "samen.dekselPassen")!;
    expect(d.beelden.at(-1)!.zin.sleutel).toBe("beeld.zitOpToren");
    expect(d.nodig.hulp.map((h) => h.sleutel)).not.toContain("hulp.lijm");
  }, 60_000);
});
