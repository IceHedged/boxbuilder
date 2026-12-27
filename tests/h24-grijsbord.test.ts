// H24 (plan 0.6, Z8): grijsbord in vellen A5 en A4 met eigen formaten (GB1–GB5).
import { describe, expect, it } from "vitest";
import type { Plaat } from "../src/boxbuilder/kern/bouwstenen/karton";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { grijsbordKeuze, grijsbordPerDikte, grijsbordVellen, STANDAARD_FORMATEN } from "../src/boxbuilder/kern/kartonindeling";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { effectieveStuklijst, teSnijden } from "../src/boxbuilder/kern/stuklijst";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { grijsbordPaginas, teksten } from "../src/boxbuilder/pdf/handleiding";
import { maakHandleidingVan } from "./helpers/eens";

const plaat = (code: string, lengte: number, breedte: number, aantal = 1): Plaat => ({ code, lengte, breedte, aantal, dikte: 2, rol: "overig" }) as unknown as Plaat;
const kraagdoos = () => berekenTemplate(nieuwOntwerpVan("kraagdoos", "nl")).karton;

describe("GB5: indeling over vellen", () => {
  it("kraagdoos standaard: aantal vellen en indeling (snapshot)", () => {
    const g = grijsbordVellen(kraagdoos());
    expect(g.meldingen).toEqual([]);
    expect(g.vellen.map((v) => `${v.naam}: ${v.aftekening.delen.map((d) => d.label).sort().join(" ")}`)).toMatchSnapshot();
    // GB1: standaard alleen A5 en A4; elk deel van de kraagdoos past op A5
    expect(g.vellen.every((v) => v.naam === "A5")).toBe(true);
  });

  it("een deel van 200 × 160 gaat op A4", () => {
    const g = grijsbordVellen([plaat("X", 200, 160), plaat("Y", 50, 40)]);
    expect(g.vellen.find((v) => v.aftekening.delen.some((d) => d.label === "X"))?.naam).toBe("A4");
    expect(g.meldingen).toEqual([]);
  });

  it("een deel van 320 × 220 geeft de melding en een vel op maat", () => {
    const g = grijsbordVellen([plaat("X", 320, 220)]);
    expect(g.meldingen).toEqual([{ code: "groter-vel", waarden: { code: "X" } }]);
    expect(g.vellen).toHaveLength(1);
    expect([g.vellen[0]!.breedte, g.vellen[0]!.hoogte]).toEqual([320, 220]);
  });

  it("met een eigen formaat 500 × 350 komt alles op één vel", () => {
    const g = grijsbordVellen(kraagdoos(), [{ naam: "eigen", breedte: 500, hoogte: 350 }]);
    expect(g.vellen).toHaveLength(1);
    expect(g.vellen[0]!.naam).toBe("eigen");
  });

  it("GB3: kleine vellen eerst; zo weinig mogelijk vellen (de kleine delen in de restruimte van A4)", () => {
    const g = grijsbordVellen([plaat("X", 200, 160), plaat("Y", 60, 60, 2)]);
    // X op A4 (210 × 297): daar is nog 210 × 135 vrij, genoeg voor de twee kleine delen
    expect(g.vellen.map((v) => v.naam)).toEqual(["A4"]);
    const h = grijsbordVellen([plaat("Y", 140, 200, 2), plaat("X", 200, 160)]);
    expect(h.vellen[0]!.naam).toBe("A5");
  });

  it("N21: de standaardvellen hebben de looprichting langs de lange zijde", () => {
    const g = grijsbordVellen([plaat("X", 100, 50)]);
    expect(g.vellen[0]!.aftekening.vel.looprichting).toBe("hoogte");
    expect(STANDAARD_FORMATEN.map((f) => `${f.naam} ${f.breedte} × ${f.hoogte}`)).toEqual(["A5 148 × 210", "A4 210 × 297"]);
  });
});

describe("GB2, GB4: bestand en PDF", () => {
  it("het ontwerp bewaart de gekozen lijst (een bestand opent met dezelfde indeling)", () => {
    const o = { ...nieuwOntwerpVan("o1", "nl"), grijsbord: { formaten: [{ naam: "eigen", breedte: 500, hoogte: 350, looprichting: "kort" as const, voorraad: 3 }] } };
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok && r.ontwerp.grijsbord).toEqual(o.grijsbord);
  });

  it("PDF: elk vel een eigen pagina met naam en maat; voorblad met de vellen; snijoverzicht met de kolom Vel", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: true, print: false });
    const titels = h.paginas.map((p) => p.titel);
    const vellen = titels.filter((t) => t.startsWith("Grijsbord – vel"));
    expect(vellen.length).toBeGreaterThan(0);
    // GB12 (plan 0.6.1): de titel kan het restdeel noemen
    expect(vellen[0]).toMatch(/^Grijsbord – vel 1 van \d+ \(A[45], (148 × 210|210 × 297)\)( · Rest \(bruikbaar\) [\d,]+ × [\d,]+)?$/);
    expect(h.paginas[0]!.svg).toMatch(/Grijsbord: \d+ × A[45]/);
    expect(h.paginas[1]!.svg).toContain(">Vel<");
  });
});

// Plan 0.6.1, W1: GB6 (geen deel kwijt, F14) en GB7 (gedeelde snede tussen rechthoeken, F15, N30).
describe("GB6: elk deel uit de stuklijst op precies één vel", () => {
  for (const k of KAARTEN) {
    it(`${k.template}${k.preset ? ` ${k.preset}` : ""}`, () => {
      const o = nieuwOntwerpVan(k.template, "nl", k.preset);
      const s = effectieveStuklijst(o, berekenTemplate(o));
      const nodig = teSnijden(s).reduce((t, r) => t + r.aantal, 0);
      const labels = grijsbordPerDikte(s).flatMap((r) => r.vellen.flatMap((v) => v.aftekening.delen.map((d) => `${r.dikte}:${d.label}`)));
      expect(labels).toHaveLength(nodig);
      expect(new Set(labels).size).toBe(nodig);
    });
  }

  it("F14: clamshell met lade: K2, G en RA staan op een vel; de kolom Vel heeft geen –", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    const g = grijsbordVellen(teSnijden(effectieveStuklijst(o, berekenTemplate(o))));
    const op = g.vellen.flatMap((v) => v.aftekening.delen.map((d) => d.label));
    for (const code of ["K1", "K2", "K3", "G", "RA", "RV"]) expect(op).toContain(code);
    // 7.3: de delen die niet op A5 passen op 4 × A4, de andere vullen de rest
    expect(g.vellen.filter((v) => v.naam === "A4")).toHaveLength(4);
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: false, print: false });
    // de kolom Vel staat onder haar kop (O-096-94, 0.9.7: zij schuift op met de echte breedte van de koppen; was x = 186 + 85)
    const x = /<text x="([\d.]+)"[^>]*>Vel<\/text>/.exec(h.paginas[1]!.svg)![1]!;
    const cellen = [...h.paginas[1]!.svg.matchAll(new RegExp(`<text x="${x.replace(".", "\\.")}"[^>]*>([^<]*)</text>`, "g"))].map((m) => m[1]);
    expect(cellen.length).toBeGreaterThan(1);
    expect(cellen).not.toContain("–");
  });
});

describe("GB7: gedeelde snede tussen rechthoeken", () => {
  it("7.3: ladekast: LV1, LV2, LV3 naast elkaar met 2 gedeelde sneden (x = 40 en x = 80)", () => {
    const o = nieuwOntwerpVan("o5", "nl");
    const g = grijsbordVellen(teSnijden(effectieveStuklijst(o, berekenTemplate(o))));
    const vel = g.vellen.find((v) => v.aftekening.delen.some((d) => d.label === "LV1"))!;
    const lv = ["LV1", "LV2", "LV3"].map((l) => vel.aftekening.delen.find((d) => d.label === l)!);
    expect(lv.every(Boolean)).toBe(true);
    const xs = lv.map((d) => d.x).sort((a, b) => a - b);
    expect(xs).toEqual([0, 40, 80]);
    const sneden = vel.aftekening.gedeeldeSneden.filter((s) => s.as === "x").map((s) => s.waarde);
    expect(sneden).toEqual(expect.arrayContaining([40, 80]));
  });

  it("tussenruimte 2 alleen naast een polygoon", () => {
    const driehoek = { ...plaat("D", 100, 100), vorm: [[0, 0], [100, 0], [0, 100]] } as unknown as Plaat;
    const g = grijsbordVellen([driehoek, plaat("R", 40, 100)]);
    const d = g.vellen[0]!.aftekening.delen;
    const [p, q] = [d.find((x) => x.label === "D")!, d.find((x) => x.label === "R")!];
    const afstand = Math.max(q.x - (p.x + p.breedte), p.x - (q.x + q.breedte), q.y - (p.y + p.hoogte), p.y - (q.y + q.hoogte));
    expect(afstand).toBeGreaterThanOrEqual(2 - 1e-9);
  });
});

// Plan 0.6.1, W7: GB8–GB13 en de testwaarden van 7.3 (t = 2, tussenruimte 0).
describe("GB9–GB13: betere indeling, formaatkeuze, velrand, rest", () => {
  const ind = (r: number, v: number) => ({ vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: Array.from({ length: r }, () => ({ aandeel: 1, vakken: Array.from({ length: v }, () => ({ aandeel: 1 })) })) } });
  const vellen = (o: Parameters<typeof berekenTemplate>[0], formaat?: string) => {
    const k = grijsbordKeuze({ ...(formaat ? { formaat } : {}) });
    return grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)), k.formaten, k.instelling).flatMap((x) => x.vellen);
  };
  const ladekast = () => vulBekleding({ ...nieuwOntwerpVan("o5", "nl"), segmenten: { lade1: ind(2, 2), lade2: ind(2, 2), lade3: ind(2, 2) } });
  const clamshell = () => vulBekleding({ ...nieuwOntwerpVan("o3", "nl"), segmenten: { bakBoven: ind(2, 1), lade1: ind(2, 2) } });

  it("7.3: ladekast standaard (3 lades, 2 × 2 vakken per lade): 13 × A5, geen A4; met A4 gekozen ten hoogste 6 × A4", () => {
    expect(vellen(ladekast()).map((v) => v.naam)).toEqual(Array(13).fill("A5"));
    const a4 = vellen(ladekast(), "A4");
    expect(a4.every((v) => v.naam === "A4")).toBe(true);
    expect(a4.length).toBeLessThanOrEqual(6);
  });

  it("7.3: clamshell met lade (export van 27 nov): alle 21 delen op een vel, 4 × A4 (K1 + RV, K3, K2 + G, RA), de rest A5; met A4 gekozen ten hoogste 7 × A4", () => {
    const v = vellen(clamshell());
    expect(v.flatMap((x) => x.aftekening.delen)).toHaveLength(21);
    const a4 = v.filter((x) => x.naam === "A4").map((x) => x.aftekening.delen.map((d) => d.label));
    expect(a4).toHaveLength(4);
    for (const groep of [["K1", "RV"], ["K3"], ["K2", "G"], ["RA"]]) expect(a4.some((x) => groep.every((c) => x.includes(c)))).toBe(true);
    expect(vellen(clamshell(), "A4").length).toBeLessThanOrEqual(7);
  });

  it("7.3: kraagdoos ≤ 4 × A5", () => {
    expect(vellen(nieuwOntwerpVan("kraagdoos", "nl")).length).toBeLessThanOrEqual(4);
  });

  it("GB11: rekentijd < 300 ms per template", () => {
    for (const k of KAARTEN) {
      const o = nieuwOntwerpVan(k.template, "nl", k.preset);
      const s = effectieveStuklijst(o, berekenTemplate(o));
      const t0 = performance.now();
      grijsbordPerDikte(s);
      expect(performance.now() - t0, `${k.template} ${k.preset ?? ""}`).toBeLessThan(300);
    }
  });

  it("GB8: velrand: het bruikbare deel begint na de rand; het snijoverzicht noemt hem", () => {
    const g = grijsbordVellen([plaat("X", 100, 50)], STANDAARD_FORMATEN, { velrand: 5 });
    const d = g.vellen[0]!.aftekening.delen[0]!;
    expect(Math.min(d.x, d.y)).toBeGreaterThanOrEqual(5);
    const o = { ...nieuwOntwerpVan("o1", "nl"), grijsbord: { velrand: 5 } };
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: false, print: false });
    expect(h.paginas[1]!.svg).toContain("Snijd eerst een rand van 5 mm recht.");
  });

  it("GB12: elk vel noemt het grootste restdeel", () => {
    const g = grijsbordVellen([plaat("X", 100, 50)]);
    expect(g.vellen[0]!.rest).toEqual({ b: 148, h: 160 });
    const o = nieuwOntwerpVan("o1", "nl");
    const h = maakHandleidingVan(o, berekenTemplate(o), "nl", { aftekening: true, print: false });
    expect(h.paginas.some((p) => /^Grijsbord – vel \d+ van \d+ .* · Rest \(bruikbaar\) \d/.test(p.titel))).toBe(true);
  });

  it("GB13: het ontwerp bewaart formaat en velrand", () => {
    const o = { ...nieuwOntwerpVan("o1", "nl"), grijsbord: { formaat: "A4", velrand: 2 } };
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok && r.ontwerp.grijsbord).toEqual({ formaat: "A4", velrand: 2 });
  });
});

describe("SM25 (H5.1, plan 0.8.3): schuine delen samen plaatsen", () => {
  const indeling = (id: TemplateId, samenPlaatsen?: boolean) => {
    const o = nieuwOntwerpVan(id, "nl");
    const k = grijsbordKeuze({ ...(samenPlaatsen === undefined ? {} : { samenPlaatsen }) });
    return grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)), k.formaten, k.instelling).flatMap((x) => x.vellen);
  };
  const plaatsen = (vellen: ReturnType<typeof indeling>) => vellen.map((v) => v.aftekening.delen.map((d) => [d.label, d.x, d.y, d.draai].join(" ")).sort().join(", "));

  // SM25: in de templates met schuine kartondelen (D3 en D6 hebben geen schuine kartondelen; zie H5.1)
  it.each([
    ["bakkentoren", 13, 11],
    ["d2", 18, 15],
    ["d3", 6, 5],
  ] as [TemplateId, number, number][])("%s: minder vellen (0.8.2: %i, nu: %i); de schuine delen liggen in paren op één vel", (id, oud, nu) => {
    const uit = indeling(id, false);
    const aan = indeling(id);
    expect(uit).toHaveLength(oud);
    expect(aan).toHaveLength(nu);
    for (const v of aan) {
      const paren = new Map<string, number>();
      for (const d of v.aftekening.delen) if (d.paar) paren.set(d.paar, (paren.get(d.paar) ?? 0) + 1);
      expect([...paren.values()].every((n) => n === 2)).toBe(true);
      // SM16: elk paar heeft één gedeelde schuine snee
      expect(v.aftekening.gedeeldeSneden.filter((s) => s.as === "schuin")).toHaveLength(paren.size);
    }
    expect(aan.some((v) => v.aftekening.delen.some((d) => d.paar))).toBe(true);
  });

  it("SM25: met alleen rechthoeken precies dezelfde indeling als met de schakelaar uit (0.8.2)", () => {
    for (const id of ["kraagdoos", "o1", "o3", "o5", "chitsu", "d4", "d6", "d7"] as TemplateId[]) {
      expect(plaatsen(indeling(id)), id).toEqual(plaatsen(indeling(id, false)));
    }
  });

  it("SM21: samenPlaatsen = false: geen paren, geen schuine gedeelde snee", () => {
    for (const v of indeling("bakkentoren", false)) {
      expect(v.aftekening.delen.every((d) => d.paar === undefined)).toBe(true);
      expect(v.aftekening.gedeeldeSneden.some((s) => s.as === "schuin")).toBe(false);
    }
  });

  it("SM21, SM22: het ontwerp bewaart samenPlaatsen; ontbreekt = aan", () => {
    const o = { ...nieuwOntwerpVan("o1", "nl"), grijsbord: { samenPlaatsen: false } };
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok && r.ontwerp.grijsbord).toEqual({ samenPlaatsen: false });
    expect(grijsbordKeuze({ samenPlaatsen: false }).instelling.samenPlaatsen).toBe(false);
    expect(grijsbordKeuze({}).instelling.samenPlaatsen).toBeUndefined();
    const p = nieuwOntwerpVan("o1", "nl");
    p.papiersoorten = [{ id: "p1", naam: "Sierpapier", kleur: "#7fb3d5", vellen: [], samenPlaatsen: false }];
    const q = leesOntwerp(schrijfOntwerp(p));
    expect(q.ok && q.ontwerp.papiersoorten?.[0]?.samenPlaatsen).toBe(false);
  });
});

describe("SM27 (kern): de handleiding tekent het paar met één schuine snee", () => {
  it("D3: een grijsbordpagina met data-snee=schuin en de snijvolgorde; met de schakelaar uit niet", () => {
    // dezelfde pagina's als in de handleiding (grijsbordPaginas), zonder de rest van de PDF
    const o = nieuwOntwerpVan("d3", "nl");
    const s = effectieveStuklijst(o, berekenTemplate(o));
    const pdf = (samenPlaatsen?: boolean) => {
      const k = grijsbordKeuze(samenPlaatsen === undefined ? {} : { samenPlaatsen });
      return grijsbordPaginas(s, teksten("nl"), { aftekening: true, print: false }, 2, k.formaten, k.instelling).inhoud.map((p) => p.maak(""));
    };
    const aan = pdf();
    const uit = pdf(false);
    expect(aan.length).toBeLessThan(uit.length);
    expect(aan.some((svg) => svg.includes('data-snee="schuin"') && svg.includes("Snijd daarna de schuine lijn."))).toBe(true);
    expect(uit.some((svg) => svg.includes('data-snee="schuin"'))).toBe(false);
  });
});
