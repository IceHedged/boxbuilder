// H29.9, SV9 (hotfix 0.9.1): de ingelezen vorm op de aftekentekening en in de print 1:1 (IZ9), op ± 0,1 mm.
// SV11 g: de kaart "Inzet met eigen vorm" (de sleutel) is de uitvoer van de parser, zonder melding.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { aftekeningen, type Aftekening } from "../src/boxbuilder/kern/aftekenen";
import { leesSvgPad, svgVeelhoek } from "../src/boxbuilder/kern/svgpad";
import { svgUitsnede } from "../src/boxbuilder/kern/modulair/uitsnede-bewerking";
import { SLEUTEL_SVG } from "../src/boxbuilder/kern/modulair/voorbeeld-bomen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { berekenVouwkarton } from "../src/boxbuilder/kern/vouwkarton";
import { tekenAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { tegelsMetInhoud, verdeelInTegels } from "../src/boxbuilder/kern/tegels";
import { tegelSvg } from "../src/boxbuilder/teken/tegel";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { maakTemplateHandleiding } from "../src/boxbuilder/pdf/handleiding";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Uitsnede } from "../src/boxbuilder/kern/bouwstenen/uitsnede";

const tt = { printinstructie: "Print op werkelijke grootte (100 %)", controle: "Meet: 50 × 50 mm", overzicht: "Tegels", titel: "vel 1", getal: (n: number) => String(n).replace(".", ",") };

/** Het voorbeeld van SV9: een vorm van 60 × 30 met een gebogen inham (Q), in mm. */
const VORM = { d: "M0 0 H60 V30 H40 Q30 15 20 30 H0 Z", width: "60mm", height: "30mm", viewBox: "0 0 60 30" };

function uitsnedeVan(invoer: typeof VORM, naam: string): Uitsnede {
  const r = leesSvgPad(invoer);
  if (!r.ok) throw new Error(r.weigering.reden);
  const v = svgVeelhoek(r.waarde, r.waarde.breedte * (r.waarde.mmPerEenheid ?? 1));
  if (!v.ok) throw new Error(v.weigering.reden);
  return svgUitsnede(v.waarde, { lengte: 198, breedte: 128 }, naam);
}

/** De Lege basisdoos met inzet (de kaart), met één ingelezen uitsnede. */
function metUitsnede(u: Uitsnede): Ontwerp {
  const o = structuredClone(voorbeeld("inzetEigen"));
  const inhoud = o.modulair!.ruimte.inhoud as Record<string, { module: { uitsnedes?: Uitsnede[] } }[]>;
  inhoud["0.0"]![0]!.module.uitsnedes = [u];
  return o;
}

/** De grenzen van alle lijnen (M/L) in een stuk SVG-pad. */
function grenzen(d: string[]): { b: number; h: number; x: number; y: number } {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const s of d) for (const m of s.matchAll(/[ML]\s*(-?[\d.]+)[ ,](-?[\d.]+)/g)) {
    xs.push(Number(m[1]));
    ys.push(Number(m[2]));
  }
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  return { x, y, b: Math.max(...xs) - x, h: Math.max(...ys) - y };
}

function vel(o: Ontwerp): Aftekening {
  const r = berekenTemplate(o);
  const v = berekenVouwkarton(o, r);
  expect(v).toHaveLength(1);
  return aftekeningen(v[0]!)[0]!;
}

describe("SV9: de vorm op de aftekentekening en in de print 1:1", () => {
  const u = uitsnedeVan(VORM, "Proef");
  const a = vel(metUitsnede(u));
  const deel = a.delen.find((d) => d.sneden?.length)!;

  it("de uitsnede is een veelhoek van 60 × 30 met naam en bron (SV8)", () => {
    expect([u.vorm, u.l, u.b, u.naam, u.bron]).toEqual(["veelhoek", 60, 30, "Proef", "svg"]);
  });

  it("de aftekentekening (IZ9): de sneden van het vel vouwkarton zijn de vorm, 60 × 30", () => {
    const xs = deel.sneden!.flatMap((l) => [l.van.x, l.naar.x]);
    const ys = deel.sneden!.flatMap((l) => [l.van.y, l.naar.y]);
    // de uitslag kan gedraaid op het vel liggen (H5): de twee maten, de grootste eerst
    const m = [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].sort((p, q) => q - p);
    expect(Math.abs(m[0]! - 60)).toBeLessThanOrEqual(0.1);
    expect(Math.abs(m[1]! - 30)).toBeLessThanOrEqual(0.1);
    // de gebogen inham staat er ook: meer dan de 6 hoeken van de omvattende vorm
    expect(deel.sneden!.length).toBeGreaterThan(6);
    const svg = tekenAftekening(a, { titel: "Vouwkarton – vel 1", vanafLinks: "", vanafBoven: "", controleblok: "", details: "", getal: tt.getal, recht: "", schuin: "", naamBuiten: "", inzetPunt: () => "", inzetAantal: () => "", gedeeldeSnee: () => "", gedeeldeSchuin: () => "", snijSchuinNa: () => "", legenda: [], deelnaam: (l: string) => l, kompact: true } as unknown as Parameters<typeof tekenAftekening>[1], "#fff");
    expect(svg.match(/<path d="M[^"]*" fill="none" stroke="[^"]*" stroke-width="0.5"\/>/g)!.length).toBeGreaterThanOrEqual(deel.sneden!.length);
  });

  it("de print 1:1: A4 in mm (1 eenheid = 1 mm), de vorm 60 ± 0,1 bij 30 ± 0,1 mm", () => {
    const ind = verdeelInTegels(a.vel);
    const tegels = tegelsMetInhoud(ind, [{ x: 0, y: 0, b: a.vel.breedte, h: a.vel.hoogte }]);
    let gevonden = 0;
    for (const t of tegels) {
      const svg = tegelSvg(a, ind, t, "#fff", tt);
      // 1:1: de pagina in mm met een viewBox in dezelfde getallen, en alleen een verschuiving (geen schaal)
      expect(svg).toMatch(/width="(297|210)mm" height="(210|297)mm" viewBox="0 0 (297|210) (210|297)"/);
      expect(svg).not.toMatch(/scale\(/);
      // de sneden: het pad zonder vulling in de kleur van de snijlijn, na de omtrek van het deel
      const sneden = [...svg.matchAll(/<path d="([^"]+)" fill="none" stroke="[^"]+" stroke-width="[\d.]+"\/>/g)].map((m) => m[1]!).filter((d) => d.split("M").length - 1 === deel.sneden!.length);
      if (!sneden.length) continue;
      gevonden++;
      const g = grenzen(sneden);
      const m = [g.b, g.h].sort((p, q) => q - p);
      expect(Math.abs(m[0]! - 60)).toBeLessThanOrEqual(0.1);
      expect(Math.abs(m[1]! - 30)).toBeLessThanOrEqual(0.1);
    }
    expect(gevonden).toBeGreaterThan(0);
  });

  it("de handleiding: het recept van HS23/BC37 (de omvattende rechthoek, 60 × 30) met de mal van de print 1:1 (blinde lezer F-1)", () => {
    const o = metUitsnede(u);
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const zinnen = m.stappen.flatMap((s) => s.beelden.map((b) => b.zin)) as unknown as { sleutel: string; waarden: Record<string, string> }[];
    const snij = zinnen.filter((z) => z.sleutel === "beeld.inzetUitsnedeSvg");
    expect(snij).toHaveLength(1);
    expect([snij[0]!.waarden.l, snij[0]!.waarden.b]).toEqual(["60", "30"]);
  });

  it("blinde lezer F-1: dezelfde veelhoek zonder bron svg houdt de zin van 0.9.0 (HG2)", () => {
    const { naam: _n, bron: _b, ...gewoon } = u;
    const o = metUitsnede(gewoon);
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const sleutels = m.stappen.flatMap((s) => s.beelden.map((b) => (b.zin as unknown as { sleutel: string }).sleutel));
    expect(sleutels).toContain("beeld.inzetUitsnede");
    expect(sleutels).not.toContain("beeld.inzetUitsnedeSvg");
  });
});

describe("V296 (besluit van de gebruiker, O-091-3): de mal op de buitenkant", () => {
  const u = uitsnedeVan(VORM, "Proef");
  const malPaginas = (o: Ontwerp, taal: "nl" | "en") =>
    maakTemplateHandleiding(o, berekenTemplate(o), taal, { aftekening: true, print: true }).paginas.filter((p) => p.svg.includes('data-mal="1"'));

  it("elke tegel van het vel vouwkarton met een vorm uit een SVG zegt het, in nl en en", () => {
    const o = metUitsnede(u);
    const nl = malPaginas(o, "nl");
    expect(nl.length).toBeGreaterThan(0);
    for (const p of nl) expect(p.svg).toContain("Leg de mal op de buitenkant.");
    for (const p of malPaginas(o, "en")) expect(p.svg).toContain("Place the template on the outside.");
    // alleen de tegels (print 1:1), niet de aftekentekening of de stappen
    const tegels = maakTemplateHandleiding(o, berekenTemplate(o), "nl", { aftekening: true, print: true }).paginas.filter((p) => p.svg.includes("data-controle") && p.svg.includes("Vouwkarton"));
    expect(nl.map((p) => p.titel)).toEqual(tegels.map((p) => p.titel));
  });

  it("een uitsnede zonder bron svg: geen regel (de print van 0.9.0, HG2)", () => {
    const { naam: _n, bron: _b, ...gewoon } = u;
    expect(malPaginas(metUitsnede(gewoon), "nl")).toHaveLength(0);
  });

  it("de print toont de vorm ongespiegeld, zoals in het SVG-bestand en van boven op het plateau (de sleutel: kop boven, baard links)", () => {
    const o = structuredClone(voorbeeld("inzetEigen"));
    const a = vel(o);
    const d = a.delen.find((x) => x.sneden?.length)!;
    const pts = d.sneden!.flatMap((l) => [l.van, l.naar]);
    const [y0, y1] = [Math.min(...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y))];
    const [x0, x1] = [Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x))];
    const mx = (x0 + x1) / 2;
    // de kop (breed) in de bovenste helft, de baard (alleen links van de steel) in de onderste
    const breedte = (lo: number, hi: number) => {
      const xs = pts.filter((p) => p.y >= lo && p.y <= hi).map((p) => p.x);
      return Math.max(...xs) - Math.min(...xs);
    };
    expect(breedte(y0, y0 + (y1 - y0) * 0.3)).toBeGreaterThan(30);
    const onder = pts.filter((p) => p.y > y0 + (y1 - y0) * 0.75);
    expect(Math.min(...onder.map((p) => p.x))).toBeLessThan(mx - 8);
    expect(Math.max(...onder.map((p) => p.x))).toBeLessThan(mx + 8);
  });
});

describe("SV11 g: de kaart Inzet met eigen vorm", () => {
  it("de sleutel van de kaart is de uitvoer van de parser (svgUitsnede), in het midden van het plateau (99, 64)", () => {
    const o = voorbeeld("inzetEigen");
    const inhoud = o.modulair!.ruimte.inhoud as Record<string, { module: { uitsnedes?: Uitsnede[] } }[]>;
    const s = inhoud["0.0"]![0]!.module.uitsnedes![0]!;
    const n = uitsnedeVan(SLEUTEL_SVG, "Sleutel");
    // de omvattende rechthoek van de afgevlakte vorm is 126,85 × 44 (de echte boog: 127 × 44; de handleiding: 127 × 44)
    expect([s.x, s.y, s.naam, s.bron]).toEqual([99, 64, "Sleutel", "svg"]);
    expect(Math.abs(s.l - 127)).toBeLessThanOrEqual(0.2);
    expect(Math.abs(s.b - 44)).toBeLessThanOrEqual(0.2);
    expect([n.x, n.y, n.l, n.b]).toEqual([s.x, s.y, s.l, s.b]);
    expect(n.punten).toEqual(s.punten);
  });

  it("het bestand docs/0.9.1/sleutel.svg en de fixture hebben hetzelfde pad als de kaart", () => {
    for (const f of ["docs/0.9.1/sleutel.svg", "tests/fixtures/svg/sleutel.svg"]) expect(readFileSync(f, "utf8")).toContain(`d="${SLEUTEL_SVG.d}"`);
  });

  it("de kaart heeft geen melding (ook niet te smal, SV7)", () => {
    const r = berekenTemplate(voorbeeld("inzetEigen"));
    expect(r.meldingen.map((m) => m.code)).toEqual([]);
  });
});
