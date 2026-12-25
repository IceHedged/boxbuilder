// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap C, herstel na de controle (MT50): wat de controleur vond en
// wat echt ontbrak. LN3 (V446): een dichte bovenkant op een hoger niveau van de bak, boven de lade, telt ook voor
// `ladeBakDek`; LR3, B1: een ontwerp met een ruimte én een vakindeling op één lade (uit een bestand) krijgt een melding
// `ladeVakindeling`; FP1: LF1 op een eigen reeks vellen van haar dikte (27.23) en de reden van `frontplaatBak` met de
// echte uitsteek d + 2p; LR2 (V448): de drempels H ≥ 20,5 (één bakje) en H ≥ 40,5 (twee niveaus) met de code; LK2:
// de verwijzing in de code. Zonder de nieuwe keuze verandert niets (G22).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import type { Lade, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { ladeInhoudMeldingen, ladeVakindelingMeldingen } from "../src/boxbuilder/kern/modulair/kaders";
import { LADE } from "../src/boxbuilder/kern/modulair/soorten";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
const stappen = (o: Ontwerp, lijst: [Gereedschap, string][]): Ontwerp => lijst.reduce((x, [g, pad]) => alsOntwerp(pasToe(x, g, pad)), o);
const reden = (o: Ontwerp, g: Gereedschap, pad: string) => {
  const x = pasToe(o, g, pad);
  return isWeigering(x) ? x.reden : "toegestaan";
};
const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;

describe("LN3 (V446): ladeBakDek ook voor een dek op een hoger niveau van de bak", () => {
  const BAK = "0.0.1";
  const LP = "0.0.1/0.0.0";
  const naaiLade = stappen(voorbeeld("naaidoos"), [[gr({ soort: "niveau" }), LP], [gr({ soort: "lade", kant: "rechts" }), LP]]);
  it("een dichte bovenkant op niveau 2 van de bak (47,7 boven de vloer, grens 48,3 − 15 = 33,3): geweigerd", () => {
    expect(reden(naaiLade, gr({ soort: "dek", dek: { soort: "vast" } }), "0.0.1/0.0.1")).toBe("weiger.ladeBakDek.reden");
  });
  it("het dek direct boven de lade blijft toegestaan (24,7 onder de rand); de lussen van de bak blijven", () => {
    expect(reden(naaiLade, gr({ soort: "hoogte", waarde: 24 }), LP)).toBe("toegestaan");
    expect(reden(naaiLade, gr({ soort: "lussen", aan: true }), BAK)).toBe("toegestaan");
  });
});

describe("LR3, B1: een ruimte én een vakindeling op één lade (uit een bestand): de melding ladeVakindeling", () => {
  const sier = voorbeeld("sieradendoos");
  const ruimte: Ruimte = { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: {} };
  const m = sier.modulair!;
  const niveaus = m.ruimte.inhoud["0.0"]!;
  const metLade = (lade: (l: Lade) => Lade): Ontwerp => ({ ...sier, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, "0.0": niveaus.map((n, i) => (i === 0 ? { ...n, module: lade(n.module as Lade) } : n)) } } } });
  const beide = metLade((l) => ({ ...l, vakindeling: gelijkeIndeling("lengte", [3]), ruimte }));
  it("één melding met het vak en het niveau van de lade; de sleutels in nl en en", () => {
    expect(ladeVakindelingMeldingen(beide)).toEqual([{ code: "ladeVakindeling", waarden: { vak: 1, niveau: 1 } }]);
    for (const k of ["melding.ladeVakindeling", "melding.ladeVakindeling.remedie"]) {
      expect(NL[k], k).toBeTruthy();
      expect(EN[k], k).toBeTruthy();
    }
    expect(NL["melding.ladeVakindeling"]).toContain("{vak}");
    expect(EN["melding.ladeVakindeling"]).toContain("{niveau}");
  });
  it("berekenTemplate meldt het (geen weigering: het bestand opent); de module lade noemt de melding", () => {
    expect(berekenTemplate(beide).meldingen.filter((x) => x.code === "ladeVakindeling")).toHaveLength(1);
    expect(LADE.meldingen.map((x) => x.code)).toContain("ladeVakindeling");
  });
  it("alleen een ruimte of alleen een vakindeling: geen melding (G22)", () => {
    expect(ladeVakindelingMeldingen(sier)).toEqual([]);
    expect(ladeVakindelingMeldingen(metLade((l) => ({ ...l, ruimte })))).toEqual([]);
    expect(ladeVakindelingMeldingen(metLade((l) => ({ ...l, vakindeling: gelijkeIndeling("lengte", [3]) })))).toEqual([]);
  });
});

describe("FP1: LF1 op een eigen reeks vellen van haar dikte (27.23); de reden van frontplaatBak", () => {
  it("de Sieradendoos met een frontplaat: LF1 op de reeks van 3 mm, niet op die van 2 mm", () => {
    const o = alsOntwerp(pasToe(voorbeeld("sieradendoos"), gr({ soort: "frontplaat" }), "0.0.0"));
    const reeksen = grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)));
    const met = (d: number) => JSON.stringify(reeksen.find((x) => x.dikte === d)?.vellen ?? []).includes('"LF1');
    expect(reeksen.map((x) => x.dikte)).toContain(3);
    expect([met(2), met(3)]).toEqual([false, true]);
  });
  it("frontplaatBak noemt de echte uitsteek d + 2p (1 … 4: 1,4 … 4,4), niet vast 3,4", () => {
    const naaiLade = stappen(voorbeeld("naaidoos"), [[gr({ soort: "niveau" }), "0.0.1/0.0.0"], [gr({ soort: "lade", kant: "rechts" }), "0.0.1/0.0.0"]]);
    for (const [g, d] of [[gr({ soort: "frontplaat" }), 3], [gr({ soort: "frontplaat", dikte: 2 }), 2], [gr({ soort: "frontplaat", dikte: 4 }), 4]] as const) {
      const x = pasToe(naaiLade, g, "0.0.1/0.0.0");
      expect(isWeigering(x) && x.reden).toBe("weiger.frontplaatBak.reden");
      expect(isWeigering(x) && x.waarden).toEqual({ uitsteek: d + 0.4 });
    }
    expect(NL["weiger.frontplaatBak.reden"]).toContain("{uitsteek}");
    expect(EN["weiger.frontplaatBak.reden"]).toContain("{uitsteek}");
  });
});

describe("LR2 (V448): de drempels 20,5 (één bakje) en 40,5 (twee afgeleide niveaus) met de code", () => {
  const lade = (h: number, twee: boolean) => {
    const o = stappen(voorbeeld("sieradendoos"), [[gr({ soort: "hoogte", waarde: h }), "0.0.0"], [gr({ soort: twee ? "niveau" : "bak" }), "0.0.0/0.0.0"]]);
    return { H: cellenVan(o).find((c) => c.pad === "0.0.0")!.lade!.maten.hoogte, codes: ladeInhoudMeldingen(o).map((x) => x.code) };
  };
  it("één bakje: H = 20 geeft ladeInhoud, H = 20,5 niet", () => {
    expect(lade(24.5, false)).toEqual({ H: 20, codes: ["ladeInhoud"] });
    expect(lade(25, false)).toEqual({ H: 20.5, codes: [] });
  });
  it("twee niveaus: H = 40 geeft ladeInhoud, H = 40,5 niet", () => {
    expect(lade(44.5, true)).toEqual({ H: 40, codes: ["ladeInhoud"] });
    expect(lade(45, true)).toEqual({ H: 40.5, codes: [] });
  });
});

describe("verwijzingen in de code (CLAUDE.md)", () => {
  const soorten = readFileSync("src/boxbuilder/kern/modulair/soorten.ts", "utf8");
  it("LK2 heeft een eigen verwijzing", () => {
    expect(soorten).toMatch(/\bLK2\b/);
  });
  it("het commentaar FP1–FP3 staat boven ladeMetFrontplaat, LN1 boven ladeInBak", () => {
    const regels = soorten.split("\n");
    const boven = (f: string) => regels[regels.findIndex((r) => r.startsWith(`function ${f}()`)) - 1] ?? "";
    expect(boven("ladeMetFrontplaat")).toMatch(/^\/\*\* FP1–FP3/);
    expect(boven("ladeInBak")).toMatch(/^\/\*\* LN1/);
  });
});
