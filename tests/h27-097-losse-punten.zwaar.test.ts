// Het zware deel van h27-097-losse-punten.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { verdeling } from "../src/boxbuilder/kern/instructie/camera";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import type { BeeldmodelUit } from "../src/boxbuilder/kern/instructie/stappen";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { teksten, tekstenVan } from "../src/boxbuilder/pdf/handleiding";
import { maakHandleiding08 } from "../src/boxbuilder/pdf/handleiding08";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { bc39 } from "../src/boxbuilder/teken/labelcontrole";
import { KOP_UITLEG, kopUitleg, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { basisdoos, matrix091Svg } from "./helpers/composities";
import { reeks } from "./helpers/ladetorens";
import { zwenkdoos } from "./helpers/zwenkdozen";

const tk = teksten("nl");
const zinVan = (b: Beeld) => zinTekst(tk, b.zin);
type Gemaakt = { o: Ontwerp; r: TemplateResultaat } & BeeldmodelUit;
const maak = (o: Ontwerp): Gemaakt => {
  const r = berekenTemplate(o);
  return { o, r, ...maakBeeldmodel(o, r) };
};
const beelden = (m: Beeldmodel) => m.stappen.flatMap((s) => s.beelden);
const herhaal = (b: Beeld) => b.symbolen.filter((s) => s.soort === "herhaal").map((s) => (s as { tekst?: string }).tekst);
/** Een gewone modulaire doos (één romp) met n lades boven elkaar aan de voorkant. */
const ladedoos = (n: number, hoogte: number, Hi: number, lade: object = {}): Ontwerp => {
  const o0 = basisdoos({ Li: 100, Wi: 80, Hi }, "Doos met lades");
  const o = { ...o0, bekleding: [], modulair: { ...o0.modulair!, ruimte: reeks(n, hoogte, lade) } } as Ontwerp;
  return vulBekleding(o, berekenTemplate(o));
};

// een gewone modulaire doos met vijf lage lades met een halve maan, en dezelfde doos met één lade
const maan5 = maak(ladedoos(5, 26, 140, { greep: "halveMaan" }));
const maan1 = maak(ladedoos(1, 26, 40, { greep: "halveMaan" }));
// de zwenkdoos van 0.9.6 (armen van 6 dik)
const zwenk = maak(zwenkdoos());
// D7 Middenklep (oude kaart; binnen 220 × 110 × 50)
const d7 = maak(nieuwOntwerpVan("d7", "nl"));
// het ontwerp van de matrix waar twee maten in het snijbeeld van de inzet botsten
const svg010 = maak(matrix091Svg().find((c) => c.id === "modulair-svg-010@standaard")!.maak());
const bc39Svg010 = bc39(svg010.model, tekstenVan("nl", svg010.o, svg010.r));
// de handleiding (PDF-pagina's als SVG) van de Vakkenbak en van het Ladekastje (de langste uitleg), nl en en
const o1 = maak(nieuwOntwerpVan("o1", "nl"));
const pdfO1 = maakHandleiding08(o1.o, o1.r, "nl");
const kastje = maak(nieuwOntwerpVan("modulair", "nl", "ladekastje"));
const uitlegVan = (x: Gemaakt, taal: "nl" | "en") => {
  const t = tekstenVan(taal, x.o, x.r);
  return x.model.stappen.map((s) => ({ s, t, u: kopUitleg({ stap: s, uitleg: x.stappen.find((h) => h.nummer === s.nummer)!.uitleg }, t) }));
};
const uitleg = [...uitlegVan(o1, "nl"), ...uitlegVan(o1, "en"), ...uitlegVan(kastje, "nl"), ...uitlegVan(kastje, "en"), ...uitlegVan(d7, "nl"), ...uitlegVan(zwenk, "en")];

describe("O-096-49 met O-096-96 j, V685 (HL8): het teken × n bij het papier in de boog", () => {
  const boog = (m: Beeldmodel) => beelden(m).filter((b) => b.zin.sleutel === "beeld.boogInsnijden" || b.zin.sleutel === "beeld.boogOmvouwen" || /boog/i.test(b.zin.sleutel));
  it("vijf lades met een halve maan in een doos met één romp: de stap telt × 4 en de beelden van de boog dragen × 4", () => {
    expect(maan5.fouten).toEqual([]);
    const st = maan5.model.stappen.filter((s) => s.herhaling === 4 && s.beelden.some((b) => herhaal(b).length));
    expect(st.length).toBeGreaterThan(0);
    const metTeken = boog(maan5.model).filter((b) => herhaal(b).length);
    expect(metTeken.length).toBeGreaterThanOrEqual(2);
    for (const b of metTeken) expect(herhaal(b), b.id).toEqual(["× 4"]);
    // de twee beelden van V685: insnijden en omvouwen
    const zinnen = metTeken.map(zinVan).join(" | ");
    expect(zinnen).toMatch(/insnijd|Snijd/i);
    expect(zinnen).toMatch(/vouw/i);
  });
  it("één lade: geen teken (er is niets te herhalen)", () => {
    expect(maan1.fouten).toEqual([]);
    expect(boog(maan1.model).length).toBeGreaterThan(0);
    for (const b of boog(maan1.model)) expect(herhaal(b), b.id).toEqual([]);
  });
});

describe("O-091-1, V687 (BC39): de maten in het snijbeeld van de inzet botsen niet meer", () => {
  it("modulair-svg-010@standaard: 0 × BC39 (was 3 in beeld 8b)", () => {
    expect(svg010.fouten).toEqual([]);
    expect(bc39Svg010).toEqual([]);
  });
});

describe("O-096-48, V688 (LY1, H25.8): de uitleg van een stap staat in de kop van het stapblad", () => {
  it("elke stap heeft een uitleg; zij past in de kop, 2,8 hoog, tussen het onderdeel en het kleine beeld rechtsboven", () => {
    expect(uitleg.length).toBeGreaterThan(100);
    expect(KOP_UITLEG.grootte).toBeGreaterThanOrEqual(2.8);
    for (const { s, u } of uitleg) {
      expect(u, `stap ${s.nummer}`).toBeDefined();
      expect(u!.past, `stap ${s.nummer}`).toBe(true);
      expect(u!.y).toHaveLength(u!.regels.length);
      // de bovenste regel blijft op het blad en de onderste boven de lijn van de kop (y = 22)
      expect(Math.min(...u!.y) - KOP_UITLEG.grootte).toBeGreaterThan(3);
      expect(Math.max(...u!.y)).toBeLessThan(22 - 0.8);
      // rechts van "Onderdeel: …" en links van het kleine beeld rechtsboven (x = 297 − 38 = 259)
      expect(u!.x).toBeGreaterThanOrEqual(KOP_UITLEG.vanaf);
      expect(KOP_UITLEG.tot).toBeLessThan(297 - 38);
      expect(breek(u!.regels.join(" "), KOP_UITLEG.tot - u!.x, KOP_UITLEG.grootte)).toEqual(u!.regels);
    }
  });
  it("onder de kop ten hoogste 3 regels, onder een lange kop 2; anders naast de kop (ten hoogste 6) of, als de kop daar te lang voor is, 3 regels krap", () => {
    // het eind van de kop, geschat zoals de tekenlaag het doet (6 hoog, vet: 0,6 per teken)
    const titelEind = (x: (typeof uitleg)[number]) => 22 + (zinTekst(x.t, x.s.kop) + (x.s.herhaling ? ` (× ${x.s.herhaling})` : "")).length * 6 * 0.6;
    const onder = uitleg.filter((x) => !x.u!.naast && !x.u!.krap);
    const naast = uitleg.filter((x) => x.u!.naast);
    const krap = uitleg.filter((x) => x.u!.krap);
    expect([onder.length > 0, naast.length > 0, krap.length > 0]).toEqual([true, true, true]);
    for (const x of onder) {
      expect(x.u!.regels.length).toBeLessThanOrEqual(titelEind(x) > x.u!.x - 3 ? 2 : 3);
      // 2,9 uit elkaar; de onderste regel op 20,9
      expect(x.u!.y.at(-1)).toBeCloseTo(20.9, 6);
    }
    for (const x of naast) {
      expect(x.u!.regels.length).toBeGreaterThan(2);
      expect(x.u!.regels.length).toBeLessThanOrEqual(KOP_UITLEG.regelsNaastKop);
      expect(x.u!.x).toBeGreaterThanOrEqual(titelEind(x) + 6);
      expect(x.u!.x).toBeLessThanOrEqual(KOP_UITLEG.tot - 40);
    }
    for (const x of krap) {
      expect(x.u!.regels).toHaveLength(3);
      // de bovenste regel (hoofdletters 2 hoog) blijft onder de staarten van de kop (tot 12,8)
      expect(x.u!.y.map((y) => Math.round(y * 10) / 10)).toEqual([15.7, 18.4, 21.1]);
      expect(x.u!.y[0]! - 2).toBeGreaterThan(12.8 + 0.8);
    }
    // de langste uitleg (frontplaat passen van het Ladekastje, Engels: 438 tekens; 402 voor V712) staat naast de kop
    const langste = uitleg.reduce((a, b) => (b.u!.regels.join(" ").length > a.u!.regels.join(" ").length ? b : a));
    expect(langste.u!.regels.join(" ").length).toBe(438);
    expect(langste.u!.naast).toBe(true);
  });
  it("de PDF van de Vakkenbak: de uitleg staat op de eerste pagina van elke stap; er komt geen pagina bij", () => {
    const stappen = o1.model.stappen;
    // legenda + per stap de pagina's van de verdeling van haar beelden (LY5a): de uitleg verandert dat aantal niet
    expect(pdfO1.paginas).toHaveLength(1 + stappen.reduce((n, s) => n + verdeling(s.beelden.length).length, 0));
    const bouwen = pdfO1.paginas.filter((p) => p.titel === "2. Bak bouwen");
    expect(bouwen).toHaveLength(1);
    const regels = [...bouwen[0]!.svg.matchAll(/<text[^>]*data-uitleg="1"[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]);
    expect(regels.join(" ")).toBe("Lijm de wanden om de bodem: lange wanden B over de kopse kanten van de korte wanden C. Zet de bak haaks en laat drogen.");
    for (const s of stappen) {
      const ps = pdfO1.paginas.filter((p) => p.titel.startsWith(`${s.nummer}. `));
      expect(ps[0]!.svg, `stap ${s.nummer}`).toContain('data-uitleg="1"');
      // een vervolgpagina herhaalt de uitleg niet
      for (const p of ps.slice(1)) expect(p.svg).not.toContain('data-uitleg="1"');
    }
  });
});
