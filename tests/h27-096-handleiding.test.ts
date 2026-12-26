// H27.31, RP5, TO1–TO3 (V585–V595; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de handleiding van een doos met
// meer rompen, hier de basis toren. Een romp met eigen inhoud wordt als losse doos gebouwd; haar stappen staan op haar
// plaats in de handleiding, met de romp in de kop. Hier: de losse doos (V585), de volgorde en de koppen (V586), de namen
// in stuklijst, uitslag en bouwvolgorde (V592), de dichte en de open toren (V589, V595) en TO3 (de volgorde van de
// Bakkentoren). De beelden zelf en de PDF: tests/h27-096-handleiding.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { alleVlakken, vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingStappen, werkstukBlokken } from "../src/boxbuilder/kern/handleiding";
import { torenOpen } from "../src/boxbuilder/kern/instructie/overig";
import { celVanStap } from "../src/boxbuilder/kern/instructie/proef";
import { naamTabel, vellenVanGelijke } from "../src/boxbuilder/kern/instructie/rompen";
import { pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { doosDicht, inLagen, losseRompen, torenDicht } from "../src/boxbuilder/kern/modulair/romp-los";
import { lusBron } from "../src/boxbuilder/kern/modulair/lus";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { omhulling } from "../src/boxbuilder/kern/ruimte";
import { standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { laagNaam, teksten, tekstenVan } from "../src/boxbuilder/pdf/handleiding";
import { deelNaamVan, tekstVan } from "../src/boxbuilder/teken/handleiding";
import { rompnamen } from "../src/boxbuilder/teken/rompnamen";

const doe = (o: Ontwerp, g: unknown, pad: string): Ontwerp => {
  const x = pasToe(o, g as Gereedschap, pad);
  if ("reden" in x) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const met = (o: Ontwerp, p: Record<string, number>): Ontwerp => ({ ...o, parameters: { ...o.parameters, ...Object.fromEntries(Object.entries(p).map(([k, waarde]) => [k, { waarde, bron: "gebruiker" as const, status: "vastgezet" as const }])) } });
const metPapier = (o: Ontwerp): Ontwerp => vulBekleding(o, berekenTemplate(o));
const TD = voorbeeldRomp("torenDeksel");
const KLEP_LADE = doe(doe(TD, { soort: "lade", kant: "voor" }, "0.0.0"), { soort: "dek", dek: { soort: "klep" } }, "laag2~0.0.0");
/** Vier bakken; in bak 2 en bak 4 (dezelfde helft) dezelfde inzet: één soort, × 2. */
const GELIJK = metPapier(doe(doe(met(TD, { n: 4 }), { soort: "inzet" }, "laag2~0.0.0"), { soort: "inzet" }, "laag4~0.0.0"));
const BAK = doe(TD, { soort: "bak" }, "laag2~0.0.0");
const VAKKEN = doe(doe(TD, { soort: "lade", kant: "voor" }, "0.0.0"), { soort: "indeling", vakindeling: gelijkeIndeling("lengte", [1, 1]) }, "laag2~");
const tk = teksten("nl");
const kop = (s: { kop: Parameters<typeof tekstVan>[1]; herhaling?: number }) => tekstVan(tk, s.kop) + (s.herhaling ? ` (× ${s.herhaling})` : "");
const koppen = (o: Ontwerp) => handleidingStappen(o, berekenTemplate(o)).map(kop);

describe("V585: een romp met eigen inhoud is een losse doos", () => {
  it("bak 1 met een lade en bak 2 met een klep: twee losse dozen, basis bak zonder deksel, met de maten van de torenbak", () => {
    const los = losseRompen(KLEP_LADE, berekenTemplate(KLEP_LADE));
    expect(los.map((d) => [d.id, d.romp, d.voor, d.aantal])).toEqual([["torenbak1", "laag1", "laag1~", 1], ["torenbak2", "laag2", "laag2~", 1]]);
    for (const d of los) expect(d.ontwerp.modulair).toMatchObject({ basis: "bak", deksel: false, losVan: d.romp });
  });
  it("het karton van de losse dozen is precies het karton van die bakken in het geheel (maten en aantallen)", () => {
    const r = berekenTemplate(KLEP_LADE);
    for (const d of losseRompen(KLEP_LADE, r)) {
      const tabel = naamTabel(KLEP_LADE, r, d);
      const maat = (k: { lengte: number; breedte: number; aantal: number }) => [k.lengte, k.breedte, k.aantal];
      for (const k of d.r.karton) {
        const code = tabel.get(k.code) ?? k.code;
        expect(code, k.code).toMatch(/T[12]$/);
        expect(maat(r.karton.find((x) => x.code === code)!), code).toEqual(maat(k));
      }
      // en niets blijft over: elke code met T1 of T2 komt uit de losse doos
      const nr = d.romp.slice(4);
      expect(r.karton.filter((k) => k.code.endsWith(`T${nr}`)).length).toBe(d.r.karton.length);
    }
  });
  it("G22: een doos met één romp, de Bakkentoren en een toren zonder inhoud hebben geen losse dozen", () => {
    for (const o of [voorbeeld("naaidoos"), nieuwOntwerpVan("bakkentoren", "nl"), voorbeeldRomp("toren"), TD]) expect(losseRompen(o, berekenTemplate(o))).toEqual([]);
    expect([inLagen(TD), inLagen(nieuwOntwerpVan("bakkentoren", "nl")), inLagen(voorbeeld("naaidoos"))]).toEqual([true, false, false]);
  });
});

describe("TO3: een toren zonder modules heeft de stappen van de Bakkentoren met dezelfde maten", () => {
  it.each([["dak", "d1"], ["deksel", "d5"]] as const)("%s: dezelfde stappen, dezelfde volgorde, dezelfde koppen", (_naam, variant) => {
    const oud = nieuwOntwerpVan("bakkentoren", "nl", variant);
    const nieuw: Ontwerp = { ...oud, template: "modulair", modulair: { basis: "toren", ruimte: structuredClone(TD.modulair!.ruimte) } };
    expect(koppen(nieuw)).toEqual(koppen(oud));
  });
});

describe("V586: de volgorde en de koppen", () => {
  it("de stappen van een romp staan samen, met de romp in de kop, vóór Bakken verlijmen; elke stap één keer", () => {
    const s = handleidingStappen(KLEP_LADE, berekenTemplate(KLEP_LADE));
    expect(s.map((x) => x.nummer)).toEqual(s.map((_, i) => i + 1));
    expect(new Set(s.map((x) => x.id)).size).toBe(s.length);
    const plek = (id: string) => s.flatMap((x, i) => (x.romp === id ? [i] : []));
    for (const [id, naam] of [["torenbak1", "Bak 1: "], ["torenbak2", "Bak 2: "]] as const) {
      const p = plek(id);
      expect(p.length).toBeGreaterThan(5);
      expect(p.at(-1)! - p[0]!).toBe(p.length - 1);
      for (const i of p) expect(kop(s[i]!)).toMatch(new RegExp(`^${naam}`));
    }
    const verlijmen = s.findIndex((x) => x.samenvoeging === "bakkenVerlijmen");
    expect(verlijmen).toBeGreaterThan(Math.max(...plek("torenbak1"), ...plek("torenbak2")));
    // Karton snijden en Klaar staan één keer, van het geheel
    expect([s.filter((x) => x.soort === "karton").length, s.filter((x) => x.soort === "klaar").length]).toEqual([1, 1]);
    // V588: de lade zit al in haar bak: geen losse stap "lade passen" van het geheel
    expect(s.filter((x) => x.samenvoeging === "ladePassen" && x.romp === undefined)).toEqual([]);
  });
  it("RP5: gelijke bakken worden samen gebouwd (× 2), met de nummers in de kop; de stap Bakken verlijmen heeft geen × n (V588)", () => {
    const k = koppen(GELIJK);
    expect(k).toContain("Bakken 2, 4: Bak buiten bekleden (× 2)");
    expect(k).toContain("Bakken verlijmen");
  });
  it("RP5: bij gelijke bakken horen de vellen van elke bak bij de stap", () => {
    const r = berekenTemplate(GELIJK);
    const [d] = losseRompen(GELIJK, r);
    expect(d!.ook).toEqual(["laag4~"]);
    const vellen = vellenVanGelijke(GELIJK, r, d!);
    expect(vellen.size).toBeGreaterThan(1);
    const alle = [...vellen].flat(2);
    expect(new Set(alle).size).toBe(alle.length);
  });
  it("schotten in bak 2 en een lade in bak 1: de lade zit in haar bak, de schotten gaan in bak 2", () => {
    const k = koppen(VAKKEN);
    expect(k.indexOf("Bak 1: Lade passen")).toBeGreaterThan(0);
    expect(k.indexOf("Bakken verlijmen")).toBeGreaterThan(k.indexOf("Bak 1: Lade passen"));
  });
  it("MU11: de cel van een stap van een losse bak in bak 2 heeft het pad van de romp", () => {
    const r = berekenTemplate(BAK);
    const cellen = handleidingStappen(BAK, r).filter((s) => s.romp === "torenbak2").map((s) => celVanStap(r, s, BAK));
    expect(cellen).toContain("laag2~0.0.0");
    expect(cellen.filter((c) => c !== undefined && !c.startsWith("laag2~"))).toEqual([]);
  });
});

describe("V592: elke regel noemt de romp, nooit een id of een code", () => {
  it.each([["nl", /· Bak(ken)? \d/], ["en", /· Box(es)? \d/]] as const)("de stuklijst en de vlakken (%s)", (taal, romp) => {
    for (const o of [KLEP_LADE, GELIJK, BAK, VAKKEN]) {
      const r = berekenTemplate(o);
      const t = tekstenVan(taal, o, r);
      for (const k of r.karton) {
        const naam = deelNaamVan(t, r.template, k.code, k.naam);
        expect(naam, k.code).not.toBe(k.code);
        expect(naam, k.code).not.toMatch(/~|\w\.\w/);
        if (/T\d+$/.test(k.code)) expect(naam, k.code).toMatch(romp);
      }
      for (const v of alleVlakken(o, r)) expect(laagNaam(t, v.id), v.id).not.toMatch(/~|\w\.\w/);
    }
  });
  it("de voorbeelden: Klep · Bak 2, Bak 2 · Vouwkarton; bij één romp geen naamgever (G22)", () => {
    const r = berekenTemplate(KLEP_LADE);
    const t = tekstenVan("nl", KLEP_LADE, r);
    expect(deelNaamVan(t, "modulair", "KL1T2")).toBe("Klep · Bak 2");
    expect(deelNaamVan(t, "modulair", "KL1T2", undefined, true)).toBe("Klep");
    expect(laagNaam(t, "inzet.laag2~inzet")).toBe("Bak 2 · Vouwkarton");
    const o = voorbeeld("naaidoos");
    expect(rompnamen(tk.t, o, berekenTemplate(o))).toBeUndefined();
  });
});

describe("V589, V595: de open en de dichte toren in de beelden", () => {
  it("open: het deksel staat naast de toren op de tafel", () => {
    const r = berekenTemplate(TD);
    const deksel = new Set(r.lades!.find((l) => l.id === "deksel")!.blokken);
    const open = torenOpen(r, werkstukBlokken(r));
    const d = omhulling(open.filter((b) => deksel.has(b.id)));
    const rest = omhulling(open.filter((b) => !deksel.has(b.id)));
    expect(d.min[1]).toBeCloseTo(rest.min[1], 6);
    expect(d.min[0]).toBeCloseTo(rest.max[0] + 20, 6);
  });
  it("dicht: de lussen van een losse bak en van een lade steken niet uit de toren; elk blok blijft in het beeld", () => {
    for (const o of [BAK, KLEP_LADE]) {
      const r = berekenTemplate(o);
      const alle = standVan(r, 0, werkstukBlokken(r));
      // 0.9.7, stap C1 (HZ4, V659; antwoord 8a): de lus van een losse bak schoof naar beneden (`torenDicht`); zij ligt nu
      // omgevouwen op de rand (`doosDicht`): twee blokken per lus (":vast" en ":plat"). Elk blok blijft in het beeld.
      const dicht = doosDicht(o, r, alle);
      expect([...new Set(dicht.map((b) => lusBron(b.id)))]).toEqual(alle.map((b) => b.id));
      const lus = (b: { id: string }) => /(^|~)(lus\.|lusje)/.test(b.id);
      expect(dicht.filter(lus).length).toBeGreaterThan(0);
      const buiten = omhulling(dicht.filter((b) => !lus(b)));
      const l = omhulling(dicht.filter(lus));
      for (const i of [0, 1, 2] as const) {
        expect(l.min[i], `as ${i}`).toBeGreaterThan(buiten.min[i] + 1);
        expect(l.max[i], `as ${i}`).toBeLessThan(buiten.max[i] - 1);
      }
    }
  });
  it("G22: een andere doos houdt haar lusjes", () => {
    const o = voorbeeld("ladedoos");
    const r = berekenTemplate(o);
    const w = werkstukBlokken(r);
    expect(torenDicht(o, r, w)).toBe(w);
  });
});
