// H27 (modulaire doos), bouwplan 0.8.5 stap J (MU11, AR9): de controle tijdens het ontwerpen. De kern geeft het oordeel
// (één bron met de matrix: kern/instructie/proef.ts) en de cel bij een fout; de Studio wacht 400 ms rust, rekent in een
// web worker en toont "goed", het aantal fouten of "bezig". Hier zonder DOM en zonder worker.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { BEKEND_IN_BEKLEEDSTAP, beeldproef, celVanStap, oordeel, splitsBekend, type Oordeel, type ProefHulp } from "../src/boxbuilder/kern/instructie/proef";
import { veelhoekenVan } from "../src/boxbuilder/kern/instructie/raster";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../src/boxbuilder/teken/bsp";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { maakControle, RUST_MS, type ControleStaat } from "../src/boxbuilder/ui/studio/handleidingcontrole";

const tk = teksten("nl");
const hulp: ProefHulp = {
  tekst: (t) => zinTekst(tk, t as Parameters<typeof zinTekst>[1]),
  volgorde: (b) => bspStukken(veelhoekenVan(b), b.camera),
  regels: (z) => breek(z, 72, BLAD.zin).length,
};

describe("MU11: het oordeel over de handleiding van één ontwerp", () => {
  let o: Ontwerp;
  let u: Oordeel;
  let ruw: Record<string, string[]>;
  beforeAll(() => {
    const kaal = voorbeeld("naaidoos");
    o = vulBekleding(kaal, berekenTemplate(kaal));
    const r = berekenTemplate(o);
    ruw = beeldproef(o, r, hulp);
    u = splitsBekend(ruw, handleidingStappen(o, r), r);
  });
  it("oordeel() is de beeldproef, gesplitst (de worker roept alleen dit aan)", () => {
    const leeg = voorbeeld("leeg");
    const r = berekenTemplate(leeg);
    expect(oordeel(leeg, r, hulp)).toEqual(splitsBekend(beeldproef(leeg, r, hulp), handleidingStappen(leeg, r), r));
  });
  it("één bron: het oordeel telt dezelfde fouten als de beeldproef van de matrix (MT2: bekend apart)", () => {
    const totaal = Object.values(ruw).reduce((s, v) => s + v.length, 0);
    expect(u.fouten.length + u.bekend).toBe(totaal);
    // bekend zijn alleen BC2b en BC3x in een bekleedstap
    const bekleed = new Set(handleidingStappen(o, berekenTemplate(o)).filter((s) => s.soort === "bekleed").map((s) => s.nummer));
    const verwacht = BEKEND_IN_BEKLEEDSTAP.flatMap((c) => ruw[c]!).filter((f) => bekleed.has(Number(/^beeld (\d+)/.exec(f)?.[1]))).length;
    expect(u.bekend).toBe(verwacht);
    for (const f of u.fouten) expect(f.code && f.tekst).toBeTruthy();
  });
  // De rekentijd (onder 2 s op de Naaidoos) meet tests/ui/modulair.spec.ts, in de echte worker: een klok in deze
  // loop, naast alle andere tests, meet de drukte van de machine en niet de controle.
});

describe("MU11: een fout hoort bij een stap en bij een cel (een klik kiest de cel)", () => {
  const o = voorbeeld("bakInBak");
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  const stap = (id: string) => stappen.find((s) => s.id === id)!;
  it("een stap van een losse bak: de cel waarin de bak staat", () => {
    expect(celVanStap(r, stap("losseBak1.skelet"))).toBe("0.0.1");
    expect(celVanStap(r, stap("losseBak2.buiten:losseBak2.buiten"))).toBe("0.0.1/1.0.0");
    expect(celVanStap(r, stap("samen.bakPassen.losseBak2"))).toBe("0.0.1/1.0.0");
  });
  it("een stap van steunen: de cel waarvan de steun de hoogte draagt", () => {
    expect(celVanStap(r, stap("steunen.bak.1.buiten:steunen.bak.1"))).toBe("0.0.0");
    expect(celVanStap(r, stap("samen.steunenPlaatsen.bak.1"))).toBe("0.0.0");
  });
  it("een stap van de basisdoos: geen cel (de doos zelf)", () => {
    expect(celVanStap(r, stap("bak.skelet"))).toBeUndefined();
    expect(celVanStap(r, stap("kast.buiten:kast.buiten"))).toBeUndefined();
    expect(celVanStap(r, stap("klaar"))).toBeUndefined();
  });
  it("splitsBekend: BC2b in een bekleedstap is bekend; in een andere stap een fout met stap, beeld en cel", () => {
    const bak = stap("losseBak1.buiten:losseBak1.buiten").nummer;
    const passen = stap("samen.bakPassen.losseBak1").nummer;
    const ruw = { N45: ["gooit: x"], BC2b: [`beeld ${bak}a: 0 % zichtbaar`, `beeld ${passen}b: 0 % zichtbaar`], BC23: [`beeld ${bak}c: te lang`] };
    const u = splitsBekend(ruw, stappen, r);
    expect(u.bekend).toBe(1);
    expect(u.fouten).toEqual([
      { code: "N45", tekst: "gooit: x" },
      { code: "BC2b", tekst: `beeld ${passen}b: 0 % zichtbaar`, stap: passen, beeld: `${passen}b`, cel: "0.0.1" },
      { code: "BC23", tekst: `beeld ${bak}c: te lang`, stap: bak, beeld: `${bak}c`, cel: "0.0.1" },
    ]);
  });
});

describe("MU11: 400 ms rust, één vraag tegelijk, alleen het laatste antwoord telt", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  const goed = { fouten: [], bekend: 0, ms: 10 };
  function opzet() {
    const vragen: { nr: number; ontwerp: unknown }[] = [];
    const staten: ControleStaat[] = [];
    const c = maakControle<unknown>({ stuur: (nr, ontwerp) => vragen.push({ nr, ontwerp }), meld: (s) => staten.push(s) });
    return { c, vragen, staten };
  }
  it("RUST_MS is 400", () => expect(RUST_MS).toBe(400));
  it("na een wijziging: meteen 'bezig', de vraag pas na 400 ms rust", () => {
    const { c, vragen, staten } = opzet();
    c.wijzig("a");
    expect(staten.at(-1)!.soort).toBe("bezig");
    vi.advanceTimersByTime(399);
    expect(vragen).toHaveLength(0);
    vi.advanceTimersByTime(1);
    expect(vragen).toEqual([{ nr: 1, ontwerp: "a" }]);
  });
  it("drie wijzigingen binnen de rust: één vraag, met het laatste ontwerp", () => {
    const { c, vragen } = opzet();
    c.wijzig("a");
    vi.advanceTimersByTime(300);
    c.wijzig("b");
    vi.advanceTimersByTime(300);
    c.wijzig("c");
    vi.advanceTimersByTime(400);
    expect(vragen).toEqual([{ nr: 1, ontwerp: "c" }]);
  });
  it("het antwoord: 'goed' zonder fouten, 'fout' met het aantal", () => {
    const { c, vragen, staten } = opzet();
    c.wijzig("a");
    vi.advanceTimersByTime(400);
    c.antwoord(vragen[0]!.nr, goed);
    expect(staten.at(-1)).toEqual({ soort: "goed", fouten: [], bekend: 0, ms: 10 });
    c.wijzig("b");
    vi.advanceTimersByTime(400);
    c.antwoord(vragen[1]!.nr, { fouten: [{ code: "BC3", tekst: "beeld 9a: overlap", stap: 9, beeld: "9a", cel: "0.0.1" }], bekend: 2, ms: 900 });
    expect(staten.at(-1)!.soort).toBe("fout");
    expect(staten.at(-1)!.fouten).toHaveLength(1);
  });
  it("een wijziging tijdens het rekenen: het oude antwoord telt niet; daarna gaat één nieuwe vraag uit", () => {
    const { c, vragen, staten } = opzet();
    c.wijzig("a");
    vi.advanceTimersByTime(400);
    c.wijzig("b");
    vi.advanceTimersByTime(400);
    // de worker rekent nog aan vraag 1: geen tweede vraag ernaast
    expect(vragen).toHaveLength(1);
    c.antwoord(1, goed);
    expect(staten.at(-1)!.soort).toBe("bezig");
    expect(vragen).toEqual([{ nr: 1, ontwerp: "a" }, { nr: 2, ontwerp: "b" }]);
    c.antwoord(2, goed);
    expect(staten.at(-1)!.soort).toBe("goed");
  });
  it("een fout van de worker zelf: 'onbekend', niet 'goed'", () => {
    const { c, vragen, staten } = opzet();
    c.wijzig("a");
    vi.advanceTimersByTime(400);
    c.mislukt(vragen[0]!.nr);
    expect(staten.at(-1)!.soort).toBe("onbekend");
  });
  it("stop: geen vraag meer na het sluiten van de Studio", () => {
    const { c, vragen } = opzet();
    c.wijzig("a");
    c.stop();
    vi.advanceTimersByTime(1000);
    expect(vragen).toHaveLength(0);
  });
});
