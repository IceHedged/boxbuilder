// Het zware deel van h27-097-stijgingen.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { getal, vertaal, vul } from "../src/i18n";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bc19, bc3, bc41 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, matrix092Materiaal, schaal } from "./helpers/composities";
import { matrix } from "../scripts/analyse-matrix";

type Uit = { o: Ontwerp; r: TemplateResultaat; m: Beeldmodel };
const lijst = [...composities(), ...matrix092Materiaal()];
const maak = (id: string, w: { x?: number; t?: number } = {}): Uit => {
  let n = structuredClone(lijst.find((c) => c.id === id)!.maak());
  if (w.x) n = schaal(n, w.x);
  if (w.t) n = { ...n, instellingen: { ...n.instellingen, t: w.t } };
  const o = w.t ? vulBekleding(n) : n;
  const r = berekenTemplate(o);
  return { o, r, m: maakBeeldmodel(o, r).model };
};
const beelden = (u: Uit): Beeld[] => u.m.stappen.flatMap((s) => s.beelden);
const met = (u: Uit, sleutel: string) => beelden(u).filter((b) => b.zin.sleutel === sleutel);
const tekst = (b: Beeld, taal: "nl" | "en" = "nl") => zinTekst({ t: (s: string, w?: Record<string, string>) => vul(vertaal(taal, s as never), w ?? {}), g: (n: number) => getal(taal, n) }, b.zin);

const D7 = maak("d7@standaard", { x: 1.17 });
const D3 = maak("d3@standaard", { t: 4 });
const O4 = maak("o4@standaard", { x: 1.17 });
const LEG = new Map(["o5@klein", "o5@standaard", "o5@groot", "d2@klein", "d2@standaard", "d2@groot"].map((id) => [id, maak(id)] as const));
/** BC22: één legplank (een andere zin) en twee mallen van verschillende hoogte ("42 / 60 mm") uit de matrix van de analyse. */
const LEG_ZINNEN = ["o5-klein", "d2-klein", "o5-hk-per-lade"].map((id) => { const o = matrix().find((x) => x.id === id)!.maak(); return [id, maakBeeldmodel(o, berekenTemplate(o)).model] as const; });

describe("H7, V818: noemt de uitslag haar basispaneel, dan begint het vouwen daar", () => {
  it("D7 × 1,17: het kruis met de klep begint op de bodem, ook als de achterwand groter is", () => {
    // (gemeten vóór het herstel: BC3 7 en BC19 1: het kruis stond een kwartslag gedraaid op de achterwand; op 7f9ff2fd 0)
    expect(bc3(D7.m)).toEqual([]);
    expect(bc19(D7.m)).toEqual([]);
  });
});

describe("VT1, BC41, V819: een hoekvouw die met haar zijde meegaat, heeft geen eigen boogpijl", () => {
  it("D3 bij 4 mm: geen vouwsymbool dat tegen de draai van het papier in wijst", () => {
    // (gemeten vóór het herstel: BC41 1 in 7d)
    expect(bc41(D3.m)).toEqual([]);
  });
});

describe("GV3, HM7, V822 (O-095-12): de legplank van O5 en D2 op haar mal", () => {
  it.each([...LEG.keys()])("%s: de mal vult de ruimte onder elke plank, met zijn maat in de zin en in het beeld", (id) => {
    const u = LEG.get(id)!;
    const mal = u.r.hulpmiddelen!.find((h) => h.code === "mal")!.breedte;
    const n = u.r.blokken.filter((b) => b.groep === "legplank").length;
    const zet = beelden(u).filter((b) => /^beeld\.legplank(en)?OpMal$/.test(b.zin.sleutel));
    const aan = beelden(u).filter((b) => /^beeld\.legplank(en)?Aan$/.test(b.zin.sleutel));
    expect([zet.length, aan.length]).toEqual([1, 1]);
    for (const b of [zet[0]!, aan[0]!]) {
      expect(tekst(b)).toContain(`${getal("nl", mal)} mm`);
      for (const taal of ["nl", "en"] as const) expect(tekst(b, taal).split(/\s+/).length).toBeLessThanOrEqual(15);
      expect(b.maten.some((x) => x.waarde === mal)).toBe(true);
    }
    // de kast ligt op zijn rug: de mal ligt tussen twee platen, met zijn hoogte langs z
    const mallen = aan[0]!.delen.filter((d) => d.blok.groep === "mal").map((d) => d.blok);
    expect(mallen).toHaveLength(n);
    const platen = aan[0]!.delen.filter((d) => d.blok.materiaal === "karton" && d.blok.groep !== "mal").map((d) => d.vol ?? d.blok);
    for (const m of mallen) {
      expect(m.max[2] - m.min[2]).toBeCloseTo(mal, 6);
      expect(platen.some((p) => Math.abs(p.max[2] - m.min[2]) < 1e-6)).toBe(true);
      expect(platen.some((p) => Math.abs(p.min[2] - m.max[2]) < 1e-6)).toBe(true);
    }
    // en is weg als de kast weer rechtop staat
    for (const b of met(u, "beeld.rechtop")) expect(b.delen.some((d) => d.blok.groep === "mal")).toBe(false);
  });
});

describe("BC22, V822: de zinnen van de legplank zijn hoogstens 15 woorden, ook bij één plank en bij twee mallen", () => {
  it.each(LEG_ZINNEN)("%s", (_id, m) => {
    const bs = m.stappen.flatMap((s) => s.beelden).filter((b) => /^beeld\.legplank(en)?(OpMal|Aan)$/.test(b.zin.sleutel));
    expect(bs).toHaveLength(2);
    for (const b of bs) for (const taal of ["nl", "en"] as const) expect(tekst(b, taal).split(/\s+/).length, tekst(b, taal)).toBeLessThanOrEqual(15);
  });
});

describe("TS3, BC12, V823: een schot dat korter is dan de bak", () => {
  it("O4 × 1,17: de zin noemt de maat tot de voorrand die in het beeld staat", () => {
    const b = met(O4, "beeld.inzetFlappenVoor")[0]!;
    expect(tekst(b)).toContain(`${getal("nl", b.maten.find((x) => x.naam === "voor")!.waarde)} mm van de voorrand`);
    for (const taal of ["nl", "en"] as const) expect(tekst(b, taal).split(/\s+/).length).toBeLessThanOrEqual(15);
  });
});
