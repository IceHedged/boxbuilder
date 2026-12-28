// Het zware deel van h27-herstel-087.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { maakBeeldmodel } from "./helpers/eens";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { gereedschapReeksen086, proefNieuw, telling, CONTROLES, matrix086 } from "./helpers/composities";

const geval = (id: string) => [...matrix086(), ...gereedschapReeksen086()].find((c) => c.id === id)!;

describe("HS1 (V122): een dek op steunen die een module afdekt: lijm op de onderkant van het dek, langs de rand", () => {
  const c = geval("modulair-reeks086-127@standaard");
  it("de matrix: geen BC2b meer in dit ontwerp", () => {
    const uit = proefNieuw(c);
    const t = telling(uit.fouten);
    expect(CONTROLES.filter((k) => t[k]! > 0).map((k) => `${k}: ${uit.fouten[k]![0]}`)).toEqual([]);
  }, 60000);
});

// ------------------------------------------------------------------ B2: HS3 en HS4
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";

describe("HS6, V125: in 'klep plaatsen' staat de code van de scharniersteun, ook als de klep haar afdekt", () => {
  it("mt12-002: het beeld beeld.klepPlaats noemt de scharniersteun in codeNaast en het SVG toont haar code", async () => {
    const { beeldSvg } = await import("../src/boxbuilder/teken/beeld");
    const { KLEUR } = await import("../src/boxbuilder/kern/instructie/kleur");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = geval("modulair-mt12-002@klein").maak();
    const m = maakBeeldmodel(o, berekenTemplate(o)).model;
    const b = m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.klepPlaats")!;
    expect(b, "een beeld 'klep plaatsen'").toBeDefined();
    const ks = b.codeNaast ?? [];
    expect(ks.length).toBe(1);
    expect(ks[0]).toMatch(/^KS/);
    const tk = teksten("nl");
    const svg = beeldSvg(b, { kader: { x: 0, y: 0, b: 110, h: 75 }, actie: KLEUR.actie, lijm: KLEUR.lijm, patroon: new Set(), rolLabel: (r) => r, opLabel: (c) => "op " + c, getal: tk.g });
    expect(svg).toContain(`data-code="${ks[0]}"`);
  }, 60000);
});

describe("HS4, HS5 samen (voorlopig V133, V134): openingen tot de bovenrand", () => {
  // de matrix na B3: 11 reeksen (klein, lade met de opening tot de bovenrand) BC3 in beeld 3c; reeks 171 BC11
  for (const id of ["modulair-reeks086-010@klein", "modulair-reeks086-171@standaard"]) {
    it(`${id}: geen fout van de beeldcontrole`, () => {
      const uit = proefNieuw(geval(id));
      const t = telling(uit.fouten);
      expect(CONTROLES.filter((k) => t[k]! > 0).map((k) => `${k}: ${uit.fouten[k]![0]}`)).toEqual([]);
    }, 60000);
  }
});

// ------------------------------------------------------------------ B5: HS7 (V124, V128, V129)
describe("HS7, V129: een maat in het vak 'Nodig' volgt het getal van de taal", () => {
  it("Ladedoos in het Engels: in de kolom Nodig geen maat met een komma; in het Nederlands wel", async () => {
    const { stapbladen } = await import("../src/boxbuilder/teken/stapblad");
    const { teksten } = await import("../src/boxbuilder/pdf/handleiding");
    const o = vulBekleding(voorbeeld("ladedoos"));
    const model = maakBeeldmodel(o, berekenTemplate(o)).model;
    const tekstVan = (taal: "nl" | "en") => model.stappen.flatMap((s) => stapbladen({ model, stap: s, template: "ladedoos" }, teksten(taal), () => "")).join("").replace(/<[^>]+>/g, " ");
    // een maat: twee getallen met × ertussen
    const maten = (t: string) => [...t.matchAll(/\d+(?:[.,]\d+)? × \d+(?:[.,]\d+)?/g)].map((m) => m[0]);
    expect(maten(tekstVan("en")).filter((m) => m.includes(","))).toEqual([]);
    expect(maten(tekstVan("nl")).some((m) => m.includes(","))).toBe(true);
  }, 60000);
});

describe("HS7, V128: BC22 (ten hoogste 15 woorden) geldt ook voor de Engelse zin; de matrix toetst beide talen", () => {
  it("de Ladedoos: geen fout van BC22 in het Engels (11c, 17c en 13a zijn korter)", () => {
    const uit = proefNieuw({ id: "ladedoos", kaart: "ladedoos", variant: "standaard", maak: () => voorbeeld("ladedoos") });
    expect(uit.fouten.BC22 ?? []).toEqual([]);
  }, 60000);
});

// ------------------------------------------------------------------ B6: HS8 (V57)
describe("HS8, V57: 'lade passen' in de oudere templates: geen lijm bij Nodig; het papier op de lade blijft te zien", () => {
  it("o3, o4, o5, d2, d6: de stap ladePassen heeft geen 'Lijm en kwast' en het eerste beeld papierMetActie", async () => {
    const { referentieKaarten } = await import("../scripts/referenties");
    const kaarten = referentieKaarten().filter((k) => ["o3", "o4", "o5", "d2", "d6"].includes(k.naam));
    expect(kaarten).toHaveLength(5);
    for (const k of kaarten) {
      const m = maakBeeldmodel(k.o, berekenTemplate(k.o)).model;
      const s = m.stappen.find((x) => x.id === "samen.ladePassen")!;
      expect(s, k.naam).toBeDefined();
      expect(s.nodig.hulp.map((h) => h.sleutel), k.naam).not.toContain("hulp.lijm");
      expect(s.beelden[0]!.papierMetActie, k.naam).toBe(true);
    }
  }, 120000);
});
