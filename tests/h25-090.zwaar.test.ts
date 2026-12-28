// Bouwplan 0.9, ronde 0.9.0, stap B (STOP 1; MT50): de voorbeelden van 25.13, 28.12 en 28.13 die een beeldmodel, een
// tekening of een handleiding nodig hebben (> 1 s per ontwerp; daarom in de zware tests: `npm run
// test:zwaar:boxbuilder`). De stand van nu, zoals het document hem noemt ("was", "nu", "nulmeting"); de regels zelf
// krijgen hun tests in stap C en E (na het akkoord van STOP 1). De lichte tests ernaast (`tests/h25-090.test.ts`,
// `tests/h28-090.test.ts`) rekenen de formules.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bc41 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { VOORBEELDEN } from "../src/boxbuilder/kern/modulair/voorbeeld-bomen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { handleidingLui, teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg, type BeeldVerslag } from "../src/boxbuilder/teken/beeld";
import { labelFoutenVan } from "../src/boxbuilder/teken/labelcontrole";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";

type Naam = keyof typeof VOORBEELDEN | "magneetdoos";
/** De 14 voorbeelden van de groep Modulair en de template Magneetdoos, in de volgorde van het document. */
const NAMEN: [Naam, string][] = [
  ["leeg", "Lege basisdoos"],
  ["naaidoos", "Naaidoos"],
  ["schrijfdoos", "Schrijfdoos"],
  ["bakInBak", "Bak in bak"],
  ["sieradendoos", "Sieradendoos"],
  ["theedoos", "Theedoos"],
  ["luikjes", "Doos met luikjes"],
  ["ladedoos", "Ladedoos"],
  ["magneetInzet", "Magneetdoos met inzet"],
  ["magneetLade", "Magneetdoos met lade"],
  ["sieradendoosVanger", "Sieradendoos met ladevanger"],
  ["theedoosMagneet", "Theedoos met magneten"],
  ["luikjesMagneet", "Doos met luikjes met magneet"],
  ["venster", "Doos met venster"],
  ["magneetdoos", "Magneetdoos"],
];

interface Geval {
  o: Ontwerp;
  r: TemplateResultaat;
  m: Beeldmodel;
}
const gevallen = new Map<Naam, Geval>();
function geval(naam: Naam): Geval {
  let x = gevallen.get(naam);
  if (!x) {
    const kaal = naam === "magneetdoos" ? nieuwOntwerpVan("magneetdoos", "nl", undefined, "Magneetdoos") : voorbeeld(naam, "nl");
    const o = vulBekleding(kaal, berekenTemplate(kaal));
    const r = berekenTemplate(o);
    x = { o, r, m: maakBeeldmodel(o, r).model };
    gevallen.set(naam, x);
  }
  return x;
}
const beelden = (naam: Naam): Beeld[] => geval(naam).m.stappen.flatMap((s) => s.beelden);
const beeld = (naam: Naam, id: string): Beeld => beelden(naam).find((b) => b.id === id)!;
const pijlen = (b: Beeld, soort: string) => b.pijlen.filter((p) => p.soort === soort).length;
const symbolen = (b: Beeld) => b.symbolen.map((s) => (s.tekst ? `${s.soort}:${s.tekst}` : s.soort));
const tel = <T>(xs: T[], sleutel: (x: T) => string) => xs.reduce<Record<string, number>>((uit, x) => ({ ...uit, [sleutel(x)]: (uit[sleutel(x)] ?? 0) + 1 }), {});

describe("VT1, VT2 en HT8: de vouwbeelden van de 15 voorbeelden", () => {
  // Stap B telde hier de nulmeting (0.8.8): 675 boogpijlen en 222 rechte pijlen in de 265 vouwbeelden, 0 vouwsymbolen.
  // Stap E (na het akkoord van STOP 1): elk vouwbeeld heeft het vouwsymbool; de boogpijlen van de vouw en de rechte
  // pijlen van "flappen haaks" zijn weg. De getallen van de nulmeting blijven in het regeldocument staan ("was").
  // 0.9.7 (stap C1; V672, F-2): 24 zinnen in plaats van 23. De strook om de bak van de Ladedoos heeft de zin van de band om een
  // staande hoek (`beeld.bandOmHoek`), die in de 15 voorbeelden nog niet voorkwam; het aantal beelden (265, 1279) is gelijk
  // V717 (0.9.7, stap C1): 26 zinnen: "onder de bodem" en "onder de bodem en boven naar binnen" komen erbij; de aantallen beelden zijn gelijk
  // 0.9.7, stap C2 (ronde 2): 27 zinnen: `beeld.vouwOpEnOmslag` komt erbij (één keer in plaats van `beeld.vouwOp`); de aantallen beelden zijn gelijk
  // V1000, V1001 (0.9.7, na STOP 3): 25 zinnen: steun, aanslag en magneetsteun hebben de zin van het schot; `beeld.flappenKops` komt erbij
  it("265 vouwbeelden in 25 recepten (was 27, 26, 24, V672: was 23), per voorbeeld zoals VT2 ze noemt; 1276 beelden (V989: was 1279)", () => {
    const per = NAMEN.map(([naam, titel]) => `${titel} ${beelden(naam).filter((b) => b.soort === "vouwen").length}`);
    expect(rij("VT2")).toContain(`${per.join(", ")}; samen 265`);
    const alle = NAMEN.flatMap(([naam]) => beelden(naam));
    // V989 (na STOP 3): "Draai het deksel om" vervalt bij de drie voorbeelden met een los deksel: het ligt al op zijn kop
    expect(alle).toHaveLength(1276);
    const vouw = alle.filter((b) => b.soort === "vouwen");
    expect(vouw).toHaveLength(265);
    expect(new Set(vouw.map((b) => b.zin.sleutel)).size).toBe(25);
  }, 120000);

  // 0.9.7 (stap C1; V676, V678): 657 tekens (353 kwart, 304 half). Ladedoos 3d: de twee zijomslagen bij de opening gaan haaks
  // om de kop van de wand (was plat terug op de buitenkant): 2 half → 2 kwart (V676). Magneetdoos met lade: de strook ligt niet
  // meer ondersteboven (V678); het beeld van de omslag om de bovenrand heeft 5 halve bogen (was 4 halve en 2 kwart)
  // V885 (stap F, na STOP 2): tien flappen van steunen bij een ladeopening zijn vervallen: 10 kwartbogen minder: 647 (343, 304)
  // V1000, V1001 (na STOP 3): de 8 strookjes aan de 4 scharniersteunen zijn uitgesneden (8 halve bogen minder) en het magneetvlak heeft boven
  // geen flappen (2 kwartbogen minder): 637 (341, 296)
  it("VT1: elk vouwbeeld heeft vouwsymbolen: 637 tekens (341 kwart, 296 half) na V1000 en V1001 (V885: 647, V676 en V678: 657, stap G: 658, stap E: 660, stap B: 670); 0 boogpijlen (was 675)", () => {
    const vouw = NAMEN.flatMap(([naam]) => beelden(naam)).filter((b) => b.soort === "vouwen");
    expect(vouw.filter((b) => !b.vouwen?.length)).toEqual([]);
    expect(vouw.reduce((n, b) => n + pijlen(b, "boog"), 0)).toBe(0);
    const hoeken = tel(vouw.flatMap((b) => b.vouwen!), (v) => String(Math.abs(v.hoek)));
    // stap E, V262: de omslag achter het strookje over de bovenrand vouwt niet meer terug (per rand één vouwlijn)
    // stap G, V278 (W4): de aanslag met een uitstek (Doos met luikjes met magneet) ligt plat, zoals een steun: 658 (was 660)
    expect(hoeken).toEqual({ "90": 341, "180": 296 });
    expect(rij("VT1")).toContain("660 vouwsymbolen (356 met een kwartboog, 304 met een halve boog)");
    expect(rij("VT1")).toContain("658 vouwsymbolen (353 met een kwartboog, 305 met een halve boog)");
    expect(rij("VT1")).toContain("657 vouwsymbolen (353 met een kwartboog, 304 met een halve boog)");
    expect(rij("VT1")).toContain("647 vouwsymbolen (343 met een kwartboog, 304 met een halve boog)");
    expect(rij("VT1")).toContain("637 vouwsymbolen (341 met een kwartboog, 296 met een halve boog)");
  }, 120000);

  it("VT2: BC41 geeft 0 fouten op de 15 voorbeelden; geen ander beeld heeft een vouwlijn", () => {
    for (const [naam] of NAMEN) expect(bc41(geval(naam).m), naam).toEqual([]);
    expect(NAMEN.flatMap(([naam]) => beelden(naam)).filter((b) => b.soort !== "vouwen" && b.vouwen !== undefined)).toEqual([]);
  }, 120000);

  it("HT8: de 37 beelden \"flappen haaks\": alleen kwartbogen, geen pijl, geen \"aandrukken\" (was 222 rechte pijlen)", () => {
    const vouw = NAMEN.flatMap(([naam]) => beelden(naam)).filter((b) => b.soort === "vouwen");
    const haaks = vouw.filter((b) => /^beeld\.schotFlappen(Plat)?$/.test(b.zin.sleutel));
    expect(tel(haaks, (b) => b.zin.sleutel)).toEqual({ "beeld.schotFlappen": 36, "beeld.schotFlappenPlat": 1 });
    expect(haaks).toHaveLength(37);
    for (const b of haaks) {
      expect(b.pijlen, b.id).toEqual([]);
      expect(symbolen(b), b.id).not.toContain("aandrukken");
      expect(b.vouwen!.map((v) => Math.abs(v.hoek)).every((h) => h === 90), b.id).toBe(true);
    }
    // de rechte pijlen van de andere vouwbeelden waren er niet: alle 222 stonden in deze 37 beelden
    expect(vouw.reduce((n, b) => n + pijlen(b, "recht"), 0)).toBe(0);
  }, 120000);

  it("24 andere beelden met een boogpijl: klappen en de proef (V242)", () => {
    const ander = NAMEN.flatMap(([naam]) => beelden(naam)).filter((b) => b.soort !== "vouwen" && pijlen(b, "boog") > 0);
    expect(tel(ander, (b) => b.zin.sleutel)).toEqual({ "beeld.proef": 8, "beeld.klapHalf": 8, "beeld.klapDicht": 8 });
  }, 120000);

  it("HT8: Doos met luikjes met magneet 20d: 4 vouwlijnen met elk een kwartboog (was 6 rechte pijlen en \"aandrukken\")", () => {
    const b = beeld("luikjesMagneet", "20d");
    expect(b.zin).toMatchObject({ sleutel: "beeld.schotFlappen", waarden: { f: "8" } });
    expect([pijlen(b, "recht"), pijlen(b, "boog")]).toEqual([0, 0]);
    // (0.9.7, stap C2, HM7 c: de stap met lijm heeft het symbool "drogen" op zijn laatste beeld met een handeling)
    expect(symbolen(b)).toEqual(["drogen:10 min"]);
    expect(b.delen.map((d) => d.code)).toEqual(["AS1"]);
    const as1 = geval("luikjesMagneet").r.karton.find((k) => k.code === "AS1")!;
    expect([as1.lengte, as1.breedte].sort((a, c) => a - c)).toEqual([25, 56]);
    // per kopse kant twee flappen van 8 (voor en achter), elk met een kwartboog; het strookje van 2 mm over de rand
    // is er niet meer (V1000: uitgesneden)
    expect(b.vouwen!.map((v) => Math.abs(v.hoek))).toEqual([90, 90, 90, 90]);
    expect(b.vouwen!.map((v) => Math.round(Math.hypot(v.naar[0] - v.van[0], v.naar[1] - v.van[1], v.naar[2] - v.van[2])))).toEqual([8, 8, 8, 8]);
    expect(b.vouwen!.reduce((n, v) => n + (v.extra?.length ?? 0), 0)).toBe(0);
    expect(rij("HT8")).toContain("6 rechte pijlen en \"aandrukken\" worden 4 vouwlijnen met elk een kwartboog");
  }, 60000);

  it("VT1: Magneetdoos met inzet 6d: 2 lippen, 2 tekens met een kwartboog; Doos met venster 11d: één teken per vouwlijn", () => {
    const b = beeld("magneetInzet", "6d");
    expect(b.zin).toMatchObject({ sleutel: "beeld.inzetLippen", waarden: { n: 2 } });
    expect(pijlen(b, "boog")).toBe(0);
    expect(b.delen.filter((d) => d.rol === "actie")).toHaveLength(2);
    expect(b.vouwen!.map((v) => Math.abs(v.hoek))).toEqual([90, 90]);
    // 11d: de twee korte zijden om KL1, van je af (plat om); was 3 boogpijlen
    const d = beeld("venster", "11d");
    expect(pijlen(d, "boog")).toBe(0);
    expect(d.vouwen!.map((v) => Math.abs(v.hoek))).toEqual([180, 180]);
    // van je af: een deel van de boog ligt achter de klep en is in de tekening gestreept
    const svg = beeldSvg(d, { ...tekenInstelling(geval("venster").m, teksten("nl"), { x: 0, y: 0, b: 80, h: 60 }) });
    expect(svg.match(/data-vouwlijn="1"/g)).toHaveLength(2);
    expect(svg).toContain('data-achter="1"');
  }, 60000);
});

describe("HT1: Doos met venster, stap 11", () => {
  it("de klep is 8 stukken met één code; in 11c en 11d ligt het vel P10 erop en is de klep één vlak (HT1, stap E); 11f snijdt in, flap 17", () => {
    for (const id of ["11a", "11c", "11d", "11f"]) {
      const b = beeld("venster", id);
      const stukken = b.delen.filter((d) => d.blok.id.startsWith("KL1a-g"));
      // HT1 (stap E): onder het vel dat nog niet is ingesneden (11b–11e) is de plaat één blok zonder gat
      const onderVel = id === "11c" || id === "11d";
      expect(stukken, id).toHaveLength(onderVel ? 1 : 8);
      expect(stukken.filter((d) => d.blok.stuk), id).toHaveLength(onderVel ? 0 : 8);
      expect(stukken.filter((d) => d.code === "KL1"), id).toHaveLength(1);
      expect(b.actieNaam, id).toMatchObject({ code: "P10" });
    }
    expect(beeld("venster", "11a").zin.sleutel).toBe("beeld.velNaast");
    expect(beeld("venster", "11c").soort).toBe("vouwen");
    expect(beeld("venster", "11d").soort).toBe("vouwen");
    const f = beeld("venster", "11f");
    expect(f.zin).toMatchObject({ sleutel: "beeld.papierInsnijden", waarden: { f: "17" } });
    expect(f.soort).toBe("snijden");
  }, 60000);
});

describe("HT2: de proefbeelden van de magneten en de stip in de loep", () => {
  it.each([
    ["magneetInzet", "3c", 0.22, 4, /^magneet\d+$/, 2],
    ["sieradendoosVanger", "2c", 0.25, 3, /^vanger\d+\.\d+$/, 1],
    ["theedoosMagneet", "16c", 0.4, 2, /^vanger\d+\.\d+$/, 1],
    ["luikjesMagneet", "11c", 0.5, 2, /^vanger\d+\.\d+$/, 1],
  ] as [Naam, string, number, number, RegExp, number][])("%s %s: schaal %f, loep %i : 1", (naam, id, schaal, loep, magneet, paren) => {
    const b = beeld(naam, id);
    expect(Math.round(b.schaal! * 100) / 100).toBe(schaal);
    expect(b.loep?.vergroting).toBe(loep);
    expect(b.delen.filter((d) => magneet.test(d.blok.id))).toHaveLength(paren);
    expect(b.delen.filter((d) => d.blok.id.endsWith("-stip"))).toHaveLength(paren);
  }, 60000);

  it("de proefbeelden: Magneetdoos met inzet 3g, Sieradendoos met ladevanger 2g", () => {
    expect(beeld("magneetInzet", "3g").zin.sleutel).toBe("beeld.magneetProef");
    expect(beeld("sieradendoosVanger", "2g").zin.sleutel).toBe("beeld.vangerProef");
    expect(geval("magneetInzet").r.magneet!.plaatsen).toHaveLength(2);
  }, 60000);
});

describe("HT3: de labels (nulmeting van stap B; stap E: 0)", () => {
  const tk = teksten("nl");
  /** De paren van labels die dichter dan 1 mm bij elkaar liggen, per beeld. */
  const opLijn: string[] = [];
  const bc39: string[] = [];
  function dicht(naam: Naam): { id: string; a: string; b: string; d: number }[] {
    const { m } = geval(naam);
    const uit: { id: string; a: string; b: string; d: number }[] = [];
    for (const s of m.stappen)
      for (const { beeld: b, kader } of kadersVanStap(s)) {
        const v: BeeldVerslag = { teksten: [], hindernissen: [] };
        beeldSvg(b, { ...tekenInstelling(m, tk, kader), verslag: v, alleenPlaats: true });
        opLijn.push(...v.teksten.filter((x) => x.op).map((x) => `${naam} ${b.id}: "${x.tekst}" op ${x.op!.join()}`));
        bc39.push(...labelFoutenVan(b.id, v).map((f) => `${naam}: ${f}`));
        for (const [i, p] of v.teksten.entries())
          for (const q of v.teksten.slice(i + 1)) {
            // HT3 b: twee regels van één label (de naam van een vel boven "op B") tellen als één label
            if (p.groep !== undefined && p.groep === q.groep) continue;
            const dx = Math.max(p.vak.x0 - q.vak.x1, q.vak.x0 - p.vak.x1, 0);
            const dy = Math.max(p.vak.y0 - q.vak.y1, q.vak.y0 - p.vak.y1, 0);
            const d = Math.hypot(dx, dy);
            if (d < 1) uit.push({ id: b.id, a: p.tekst, b: q.tekst, d });
          }
      }
    return uit;
  }

  it("stap E: 0 paren van labels dichter dan 1 mm, 0 labels op een lijn, BC39 0 (nulmeting stap B: 171 paren in 142 van de 1279 beelden; met het vouwsymbool 175 in 146)", () => {
    let paren = 0;
    let metPaar = 0;
    for (const [naam] of NAMEN) {
      const x = dicht(naam);
      paren += x.length;
      metPaar += new Set(x.map((p) => p.id)).size;
    }
    // stap E, VT1: de labels wijken voor het vouwsymbool; vier paren meer (175 in 146). HT3 brengt het naar 0.
    expect([paren, metPaar]).toEqual([0, 0]);
    // HT3 a: geen label op de rand van een deel, op een maatlijn of op een middenlijn (was: 681 beelden)
    expect(opLijn).toEqual([]);
    expect(bc39).toEqual([]);
    expect(rij("HT3")).toContain("171 paren van labels dichter dan 1 mm bij elkaar, in 142 van de 1279 beelden");
  }, 180000);

  it("Doos met luikjes 27c: \"KL1\" en \"KS1\" liggen ten minste 1 mm van elkaar (was 0,11 mm)", () => {
    const { m } = geval("luikjes");
    const s = m.stappen.find((x) => x.beelden.some((b) => b.id === "27c"))!;
    const { beeld: b, kader } = kadersVanStap(s).find((x) => x.beeld.id === "27c")!;
    const v: BeeldVerslag = { teksten: [], hindernissen: [] };
    beeldSvg(b, { ...tekenInstelling(m, tk, kader), verslag: v, alleenPlaats: true });
    const [kl, ks] = ["KL1", "KS1"].map((c) => v.teksten.find((x) => x.soort === "code" && x.tekst === c)!.vak);
    const d = Math.hypot(Math.max(kl!.x0 - ks!.x1, ks!.x0 - kl!.x1, 0), Math.max(kl!.y0 - ks!.y1, ks!.y0 - kl!.y1, 0));
    expect(d).toBeGreaterThanOrEqual(1 - 1e-6);
    expect(rij("HT3")).toContain('"KL1" en "KS1" liggen 0,11 mm van elkaar; nieuw: ten minste 1 mm');
  }, 60000);

  it("Magneetdoos met inzet 7b: de codes B, C, A, B, C: 5 platen, 5 codes", () => {
    const codes = beeld("magneetInzet", "7b").delen.filter((d) => d.code).map((d) => d.code!);
    expect([...codes].sort()).toEqual(["A", "B", "B", "C", "C"]);
  }, 60000);
});

describe("HT5 en HT7: drogen en de kolom NODIG (Sieradendoos met ladevanger, Doos met venster)", () => {
  it("4e: \"10 min\"; 9c: \"24 u\"", () => {
    expect(symbolen(beeld("sieradendoosVanger", "4e"))).toContain("drogen:10 min");
    expect(symbolen(beeld("sieradendoosVanger", "9c"))).toContain("drogen:24 u");
  }, 60000);

  it("stap 4 heeft vier platen in de kolom NODIG; stap 11 van de Doos met venster twee", () => {
    const stap = (naam: Naam, nr: number) => geval(naam).m.stappen.find((s) => s.nummer === nr)!.nodig.karton.map((k) => `${k.code} ${k.maat}`);
    expect(stap("sieradendoosVanger", 4)).toEqual(["A 260 × 160", "B 264 × 112", "C 160 × 112", "WB1 264 × 70,5"]);
    expect(stap("venster", 11)).toEqual(["KL1 96 × 115", "KS1 93,5 × 56,5"]);
  }, 60000);
});

describe("HT6: de vellen (stap E: met voet en schaal; was zonder)", () => {
  const vellen = (naam: Naam) => {
    const { o, r } = geval(naam);
    const h = handleidingLui(o, r, "nl");
    return { paginas: h.paginas.length, vellen: h.paginas.filter((p) => p.deel !== "handleiding").map((p) => p.maak()) };
  };

  it("Doos met venster: 58 pagina's; de vellen zijn pagina 35 tot en met 58: 24 vellen, 24 met een voet en een schaal (was 0)", () => {
    const { o, r } = geval("venster");
    const h = handleidingLui(o, r, "nl");
    expect(h.paginas).toHaveLength(58);
    expect(h.paginas.findIndex((p) => p.deel !== "handleiding") + 1).toBe(35);
    const v = h.paginas.slice(34);
    expect(v.every((p) => p.deel !== "handleiding")).toBe(true);
    expect(v).toHaveLength(24);
    const svg = v.map((p) => p.maak());
    svg.forEach((s, i) => expect(s, `vel ${i + 1}`).toContain(`Doos met venster · Boxbuilder · pagina ${35 + i} van 58`));
    // V265: een vel dat groter getekend is dan het is, heeft "Schaal n:1"
    expect(svg.filter((s) => /Schaal (1:\d|\d[\d,]*:1)/.test(s))).toHaveLength(24);
    expect(svg.filter((s) => /Schaal \d[\d,]*:1</.test(s)).length).toBeGreaterThan(0);
    // de handleiding zelf heeft de voet wel
    expect(h.paginas[1]!.maak()).toContain("Doos met venster · Boxbuilder · pagina 2 van 58");
  }, 120000);

  it("Sieradendoos met ladevanger: \"ST1a\" en \"MB1a\" op het vel, zoals de zin (was \"ST1.1\" en \"MB1.1\")", () => {
    const tekst = vellen("sieradendoosVanger").vellen.join("\n");
    for (const c of ["ST1a", "MB1a"]) expect(tekst, c).toContain(`>${c}<`);
    for (const c of ["ST1.1", "MB1.1"]) expect(tekst, c).not.toContain(`>${c}<`);
  }, 120000);
});

describe("PN3 en MF3: de Magneetdoos (nu met magneten)", () => {
  it("10 stappen; de stap magneten heeft 7 beelden", () => {
    const { m } = geval("magneetdoos");
    expect(m.stappen).toHaveLength(10);
    const magneten = m.stappen.find((s) => s.id === "bak.magneet")!;
    expect(magneten.nummer).toBe(3);
    expect(magneten.beelden).toHaveLength(7);
  }, 60000);
});
