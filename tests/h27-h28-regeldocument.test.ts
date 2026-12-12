// Bouwplan 0.8.5, stap E (E1, E2): het concept van H27 (modulaire doos) en H28 (magneetsluiting) staat in het
// regeldocument. Elke regel heeft een nummer en een voorbeeld met getallen. Deze test rekent de getallen van de
// voorbeelden na met de bestaande bouwstenen (bak, kast, vakindeling, schotten, sluiting) en met de formules van H27 en
// H28 zoals ze in het document staan. De kern van de modules komt in stap F, G en H, met tests/h27-modulair.test.ts en
// tests/h28-magneet.test.ts (MT9).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { bouwBak } from "../src/boxbuilder/kern/bouwstenen/bak";
import { bouwKast } from "../src/boxbuilder/kern/bouwstenen/kast";
import { LUSJE } from "../src/boxbuilder/kern/bouwstenen/lade";
import { schotDikte, schotHoogte } from "../src/boxbuilder/kern/bouwstenen/schotten";
import { sluitingen } from "../src/boxbuilder/kern/bouwstenen/sluiting";
import { gelijkeIndeling, vakMaten } from "../src/boxbuilder/kern/bouwstenen/vakindeling";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const regels = heel.slice(Math.max(0, heel.indexOf("## 27. Modulaire doos")));
const h27 = regels.slice(0, Math.max(0, regels.indexOf("## 28. Magneetsluiting")));
const h28 = regels.slice(Math.max(0, regels.indexOf("## 28. Magneetsluiting")));
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);

/** Een getal zoals het document het schrijft: 118,6. */
const g = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",");
/** Maten zoals het document ze schrijft: 118,6 × 149,6. */
const m = (...xs: number[]) => xs.map(g).join(" × ");

// De standaard van de voorbeelden (H11): t = 2, p = 0,2, l = 0,3, uk = 1,5t, g = t + 1.
const t = 2;
const p = 0.2;
const l = 0.3;
const ts = schotDikte(t, p);
const uk = 1.5 * t;
const spleet = t + 1;

// ---- de formules van H27, zoals ze in het document staan
/** MR1: de ruimtehoogte: van de beklede bodem tot de bovenrand van de wand. */
const ruimtehoogte = (Hi: number) => Hi - p;
/** MR2: steun: hoogte (karton) = de niveaus eronder − p, naar beneden; lengte = de zijde, naar beneden. */
const steun = (onder: number, zijde: number) => ({ lengte: rondKarton(zijde, "in"), hoogte: rondKarton(onder - p, "in") });
/** MR2: het papier van een steun, zoals schotpapier (H11.2). */
const steunpapier = (s: { lengte: number; hoogte: number }) => ({ lengte: s.lengte + 2 * 8, breedte: 2 * s.hoogte + t });
/** MR17: de vloer van het niveau op een steun. */
const vloer = (onder: number) => rondKarton(onder - p, "in") + p;
/** MR4, MR5: de losse bak in een cel (netto maat), met de pasregels MS1 en MS3. */
const losseBak = (cel: { l: number; b: number; h: number }, s = 1, rand = 1) =>
  bouwBak(rondKarton(cel.l - 2 * s - 2 * p - 2 * t, "in"), rondKarton(cel.b - 2 * s - 2 * p - 2 * t, "in"), rondKarton(cel.h - rand - p - t, "in"), t, p);
/** H11.3: de kast van O2 om een bak. */
const kastO2 = (bak: ReturnType<typeof bouwBak>) => bouwKast({ L: bak.bekleed.lengte, uk, diepte: bak.bekleed.breedte + t + uk, rug: bak.bekleed.hoogte, t, g: spleet });

describe("stap E: H27 en H28 staan in het regeldocument (E1)", () => {
  it("de hoofdstukken bestaan, met het akkoord van STOP 1 (6 dec 2026)", () => {
    expect(heel).toContain("## 27. Modulaire doos (vanaf 0.8.5)");
    expect(heel).toContain("## 28. Magneetsluiting (vanaf 0.8.5)");
    for (const h of [h27, h28]) {
      expect(h).toMatch(/\*\*Status: akkoord \(besluit gebruiker, 6 dec 2026/);
      expect(h).not.toMatch(/Status: concept/);
      expect(h).not.toMatch(/Open vragen met voorstel/);
      expect(h).toMatch(/Besluiten bij STOP 1/);
    }
  });

  it.each([
    ["MA (opbouw)", reeks("MA", 1, 8), "h27"],
    // de nummers van het plan; alleen wat in 0.8.5 gebouwd wordt, heeft een eigen regel
    ["MR (rekenregels)", ["MR1", "MR2", "MR4", "MR5", "MR9", "MR12", "MR13", "MR15", "MR16", ...reeks("MR", 17, 25)], "h27"],
    ["MS (pasregels)", reeks("MS", 1, 4), "h27"],
    ["ME (eigenaar)", reeks("ME", 1, 3), "h27"],
    ["MG (magneet)", ["MG1", "MG2", "MG3", "MG4", "MG5", "MG5a", "MG6", "MG7", "MG8", "MG9", "MG10", "MG11", "MG12", ...reeks("MG", 13, 16)], "h28"],
  ])("%s: elke regel heeft een nummer", (_n, codes, waar) => {
    const tekst = waar === "h27" ? h27 : h28;
    expect(codes.filter((c) => !tekst.includes(`| ${c} |`))).toEqual([]);
  });

  it("elke regel heeft een voorbeeld met getallen (E2)", () => {
    // de 50 regels van 0.8.5; de regels van 0.8.6 (MR26–MR30, MS5–MS9) telt tests/h27-h30-regeldocument.test.ts, die van
    // 0.8.7 (MG17–MG26) tests/h29-regeldocument.test.ts
    const nieuw086 = /^\| (MR2[6-9]|MR30|MS[5-9]|MG1[7-9]|MG2\d) \|/;
    const rijen = regels.split("\n").filter((r) => /^\| (MA|MR|MS|ME|MG)\d+a? \|/.test(r) && !nieuw086.test(r));
    expect(rijen.length).toBe(50);
    expect(rijen.filter((r) => !/Voorbeeld: .*\d/.test(r)).map((r) => r.slice(0, 9))).toEqual([]);
  });

  it("wat niet in 0.8.5 komt, staat onder 'later' (E1)", () => {
    for (const c of ["MR3", "MR6", "MR7", "MR8", "MR10", "MR11", "MR14"]) expect(h27, c).toMatch(new RegExp(`### 27\\.\\d+ Later[\\s\\S]*\\b${c}\\b`));
    expect(h28).toMatch(/### 28\.\d+ Later/);
  });

  it("de botsingen met een bestaand hoofdstuk staan er, en het bestaande hoofdstuk geldt (E2)", () => {
    // (1) de randhoogte van het deksel: de regel van O1 (H11.6); de bovengrens 40 vervalt
    expect(h27).toMatch(/bovengrens (van )?40 .*vervalt/);
    expect(h27).toContain("hd = max(15; 0,35 × Ho)");
    // (2) de spleet van de voorklep: H11.3, g = t + 1
    expect(h28).toContain("g = t + 1");
    // en: de vakindeling van H12 geldt (B16), niet "4 vakken per rij en 3 rijen"
    expect(h27).toMatch(/4 vakken per rij en 3 rijen.*vervalt/);
  });
});

describe("stap E: de voorbeelden van H27 kloppen met de bouwstenen (E2)", () => {
  const zegt = (s: string) => expect(h27, s).toContain(s);

  it("Lege basisdoos: bak 200 × 130 × 70 (MA2), en met het deksel (MR15)", () => {
    const bak = bouwBak(200, 130, 70, t, p);
    zegt(`A ${m(bak.A.lengte, bak.A.breedte)}; B ${m(bak.B.lengte, bak.B.breedte)} (2×); C ${m(bak.C.lengte, bak.C.breedte)} (2×)`);
    zegt(`karton buiten ${m(bak.karton.lengte, bak.karton.breedte, bak.karton.hoogte)}`);
    expect(m(bak.karton.lengte, bak.karton.breedte, bak.karton.hoogte)).toBe("204 × 134 × 72");
    zegt(`netto ${m(bak.netto.lengte, bak.netto.breedte)}`);
    zegt(`Hr = ${g(ruimtehoogte(70))}`);
    // MR15 = H11.6 "O1 met deksel": F = karton buiten + 2p + s (1,0), naar boven; hd = max(15; 0,35 × Ho), naar boven op 1
    const Ho = bak.bekleed.hoogte;
    const hd = Math.max(15, Math.ceil(0.35 * Ho - 1e-9));
    const Fl = rondKarton(bak.karton.lengte + 2 * p + 1, "om");
    const Fb = rondKarton(bak.karton.breedte + 2 * p + 1, "om");
    const deksel = bouwBak(Fl, Fb, hd - t, t, p);
    expect(hd).toBe(26);
    zegt(`Ho = ${g(Ho)}; 0,35 × ${g(Ho)} = ${g(0.35 * Ho)} → hd = ${hd}`);
    zegt(`F ${m(deksel.A.lengte, deksel.A.breedte)}; G ${m(deksel.B.lengte, deksel.B.breedte)} (2×); H ${m(deksel.C.lengte, deksel.C.breedte)} (2×)`);
    // zonder de bovengrens 40: een bak van 150 hoog
    const hoog = Math.max(15, Math.ceil(0.35 * (150 + t + p) - 1e-9));
    expect(hoog).toBe(54);
    zegt(`Hi = 150 → Ho = ${g(150 + t + p)} → hd = ${hoog}`);
  });

  it("MA3: de gelijkheid met O1 (H11.6)", () => {
    const bak = bouwBak(225, 150, 35, t, p);
    const v = vakMaten(gelijkeIndeling("lengte", [3, 3]), bak.netto, ts);
    const hs = schotHoogte(35, p);
    zegt(`buiten ${m(bak.karton.lengte, bak.karton.breedte, bak.karton.hoogte)}; hs = ${g(hs)}; lang schot ${m(rondKarton(v.A, "in"), hs)}; kort schot ${m(rondKarton(v.rijen[0]!.maat, "in"), hs)} (4×)`);
  });

  // ---- Naaidoos: scharnierdoos 240 × 150 × 100, 2 vakken; vak 1: niveau 1 van 48, niveau 2 met een losse bak
  const nBak = bouwBak(240, 150, 100, t, p);
  const nVak = vakMaten(gelijkeIndeling("lengte", [2]), nBak.netto, ts);
  const vak = { l: nVak.rijen[0]!.vakken[0]!, b: nVak.rijen[0]!.maat };
  const Hr = ruimtehoogte(100);

  it("Naaidoos: basisdoos en vakken (MA2, MA4, MR1)", () => {
    const kast = kastO2(nBak);
    zegt(`K1 = K3 = ${m(kast.K1.lengte, kast.K1.breedte)}; K2 = ${m(kast.K2.lengte, kast.K2.breedte)}; doos ${m(kast.dicht.lengte, kast.dicht.breedte, kast.dicht.hoogte)}`);
    expect(m(kast.dicht.lengte, kast.dicht.breedte, kast.dicht.hoogte)).toBe("250,5 × 159,5 × 106,5");
    zegt(`netto ${m(nBak.netto.lengte, nBak.netto.breedte)}`);
    zegt(`elk vak ${m(vak.l, vak.b)}`);
    expect(m(vak.l, vak.b)).toBe("118,6 × 149,6");
    zegt(`Hr = ${g(Hr)}`);
  });

  it("Naaidoos: steunen, vloer en cellen (MR2, MR13, MR17)", () => {
    // MR13: de korte zijden van het vak zijn de zijden van 118,6: tegen de achterwand en de voorwand
    expect(vak.l).toBeLessThan(vak.b);
    const s = steun(48, vak.l);
    zegt(`2 steunen van ${m(s.lengte, s.hoogte)}`);
    expect(m(s.lengte, s.hoogte)).toBe("118,5 × 47,5");
    const pap = steunpapier(s);
    zegt(`papier ${m(pap.lengte, pap.breedte)}`);
    zegt(`vloer van niveau 2 = ${g(s.hoogte)} + ${g(p)} = ${g(vloer(48))}`);
    // de cel van niveau 1 is aan de zijde van de steunen 2 × ts korter (MR2)
    zegt(`cel niveau 1: ${m(vak.l, vak.b - 2 * ts, vloer(48))}`);
    zegt(`cel niveau 2: ${m(vak.l, vak.b, Hr - vloer(48))}`);
  });

  it("Naaidoos: de losse bak (MR4, MR5, MS1, MS3)", () => {
    const cel = { l: vak.l, b: vak.b, h: Hr - vloer(48) };
    const bak = losseBak(cel);
    zegt(`binnen ${m(bak.A.lengte, bak.A.breedte, bak.B.breedte - t)}`);
    expect(m(bak.A.lengte, bak.A.breedte, bak.B.breedte - t)).toBe("112 × 143 × 48,5");
    zegt(`karton buiten ${m(bak.karton.lengte, bak.karton.breedte, bak.karton.hoogte)}`);
    zegt(`bekleed ${m(bak.bekleed.lengte, bak.bekleed.breedte, bak.bekleed.hoogte)}`);
    // de speling per zijde is ten minste MS1 en de bovenrand ligt ten minste MS3 onder de wandrand
    const speling = (cel.l - bak.bekleed.lengte) / 2;
    expect(speling).toBeGreaterThanOrEqual(1 - 1e-9);
    expect((cel.b - bak.bekleed.breedte) / 2).toBeGreaterThanOrEqual(1 - 1e-9);
    zegt(`speling ${g(speling)} per zijde`);
    const onderRand = cel.h - bak.bekleed.hoogte;
    expect(onderRand).toBeGreaterThanOrEqual(1 - 1e-9);
    zegt(`${g(onderRand)} onder de wandrand`);
    // het draagvlak per steun: ts − speling (open vraag V2)
    zegt(`draagvlak per steun ${g(ts)} − ${g(speling)} = ${g(ts - speling)}`);
    // MR20: lussen zoals het lusje (LT1, LT5)
    zegt(`band ${LUSJE.breedte} breed, 2 × ${2 * LUSJE.vrij + 2 * LUSJE.lijm}`);
  });

  it("Naaidoos: slepen, speling en de kaders (ME1, ME2, MA8, MR22)", () => {
    // ME1: de niveaulijn van 48 naar 52
    const s = steun(52, vak.l);
    const bak = losseBak({ l: vak.l, b: vak.b, h: Hr - vloer(52) });
    zegt(`van 48 naar 52 → steun ${g(s.hoogte)}, bak binnen ${g(bak.B.breedte - t)} hoog`);
    // ME2: de speling van 1,0 naar 1,5
    const ruim = losseBak({ l: vak.l, b: vak.b, h: Hr - vloer(48) }, 1.5);
    zegt(`speling 1,5 → bak binnen ${m(ruim.A.lengte, ruim.A.breedte)}`);
    // MA8 (b): 11 vakken in de rij
    const smal = vakMaten(gelijkeIndeling("lengte", [11]), nBak.netto, ts).rijen[0]!.vakken[0]!;
    expect(smal).toBeLessThan(20);
    zegt(`(${g(nBak.netto.lengte)} − 10 × ${g(ts)}) ÷ 11 = ${g(smal)}`);
    // MR22: niveau 1 van 82 maakt de bak te laag (MA8 c: binnenhoogte ≥ 15)
    const laag = losseBak({ l: vak.l, b: vak.b, h: Hr - vloer(82) });
    expect(laag.B.breedte - t).toBeLessThan(15);
    zegt(`niveau 1 van 82 → de bak is binnen ${g(laag.B.breedte - t)} hoog`);
    const net = losseBak({ l: vak.l, b: vak.b, h: Hr - vloer(80) });
    expect(net.B.breedte - t).toBeGreaterThanOrEqual(15);
  });

  it("MR12, MR13: drie niveaus aan dezelfde zijde, en rondom", () => {
    const laag = steun(30, vak.l);
    const hoog = steun(60, vak.l);
    zegt(`steun van niveau 3: ${m(hoog.lengte, hoog.hoogte)}`);
    zegt(`steun van niveau 2: ${m(laag.lengte, laag.hoogte)}`);
    zegt(`cel niveau 1: ${g(vak.b - 4 * ts)} breed; cel niveau 2: ${g(vak.b - 2 * ts)}; cel niveau 3: ${g(vak.b)}`);
    zegt(`hoog ${g(vloer(30))}, ${g(vloer(60) - vloer(30))} en ${g(Hr - vloer(60))}`);
    // rondom: de steunen aan de korte zijden lopen door; die aan de lange zijden staan ertussen
    const kort = steun(48, vak.l);
    const lang = steun(48, vak.b - 2 * ts);
    zegt(`2 × ${m(kort.lengte, kort.hoogte)} en 2 × ${m(lang.lengte, lang.hoogte)}`);
    zegt(`cel niveau 1 dan ${m(vak.l - 2 * ts, vak.b - 2 * ts)}`);
  });

  it("MR18: de hoogte van een nieuw niveau", () => {
    // geen vastgezette hoogte: de vrije hoogte gelijk verdeeld, naar beneden op 1
    const h1 = Math.floor(Hr / 2 + 1e-9);
    zegt(`${g(Hr)} ÷ 2 = ${g(Hr / 2)} → ${h1}`);
    zegt(`steun ${g(steun(h1, vak.l).hoogte)}, vloer ${g(vloer(h1))}, niveau 2 = ${g(Hr - vloer(h1))}`);
    // niveau 1 vastgezet op 30, drie niveaus
    zegt(`(${g(Hr)} − 30) ÷ 2 = ${g((Hr - 30) / 2)} → ${Math.floor((Hr - 30) / 2 + 1e-9)}`);
    // de kleinste netto hoogte van een niveau: een bak van binnen 15 moet passen
    zegt(`15 + t + p + 1,0 = ${g(15 + t + p + 1)}`);
    const lageDoos = ruimtehoogte(36);
    expect(Math.floor(lageDoos / 2)).toBeLessThan(15 + t + p + 1);
    zegt(`Hi = 36 → ${g(lageDoos)} ÷ 2 = ${g(lageDoos / 2)} → ${Math.floor(lageDoos / 2)}`);
  });

  it("Schrijfdoos: scharnierdoos 280 × 120 × 70 met een schuifbak met 2 vakken (MR19)", () => {
    const bak = bouwBak(280, 120, 70, t, p);
    const kast = kastO2(bak);
    zegt(`K1 = K3 = ${m(kast.K1.lengte, kast.K1.breedte)}; K2 = ${m(kast.K2.lengte, kast.K2.breedte)}; doos ${m(kast.dicht.lengte, kast.dicht.breedte, kast.dicht.hoogte)}`);
    const hr = ruimtehoogte(70);
    const netto = bak.netto;
    // drager lang: de steunen staan tegen de lange zijden (de achterwand en de voorwand)
    const s = steun(36, netto.lengte);
    zegt(`2 steunen van ${m(s.lengte, s.hoogte)}`);
    zegt(`cel niveau 2: ${m(netto.lengte, netto.breedte, hr - vloer(36))}`);
    // MR19: in de schuifrichting de halve netto lengte (bekleed), dwars MS2
    const schuif = bouwBak(rondKarton(netto.lengte / 2 - 2 * p - 2 * t, "in"), rondKarton(netto.breedte - 2 * 1 - 2 * p - 2 * t, "in"), rondKarton(hr - vloer(36) - 1 - p - t, "in"), t, p);
    zegt(`binnen ${m(schuif.A.lengte, schuif.A.breedte, schuif.B.breedte - t)}`);
    expect(m(schuif.A.lengte, schuif.A.breedte, schuif.B.breedte - t)).toBe("135 × 113 × 30,5");
    zegt(`karton buiten ${m(schuif.karton.lengte, schuif.karton.breedte, schuif.karton.hoogte)}`);
    zegt(`schuifweg ${g(netto.lengte)} − ${g(schuif.bekleed.lengte)} = ${g(netto.lengte - schuif.bekleed.lengte)}`);
    // de 2 vakken van de schuifbak (MR16): de bak is een ruimte met een eigen vakindeling
    const v = vakMaten(gelijkeIndeling("lengte", [2]), schuif.netto, ts);
    const hs = schotHoogte(schuif.B.breedte - t, p);
    zegt(`2 vakken van ${m(v.rijen[0]!.vakken[0]!, v.rijen[0]!.maat)}; schot ${m(rondKarton(v.rijen[0]!.maat, "in"), hs)}`);
  });

  it("Bak in bak: in de losse bak van de Naaidoos 2 rijen, en in één vak een bak met 2 vakken (MR16)", () => {
    const buiten = losseBak({ l: vak.l, b: vak.b, h: Hr - vloer(48) });
    const hi = buiten.B.breedte - t;
    zegt(`ruimte van de bak: netto ${m(buiten.netto.lengte, buiten.netto.breedte)}, Hr = ${g(hi - p)}`);
    const rijen = vakMaten(gelijkeIndeling("lengte", [1, 1]), buiten.netto, ts);
    const cel = { l: rijen.rijen[0]!.vakken[0]!, b: rijen.rijen[0]!.maat, h: hi - p };
    zegt(`2 rijen: elk vak ${m(cel.l, cel.b)}`);
    const binnen = losseBak(cel);
    zegt(`de bak in de bak: binnen ${m(binnen.A.lengte, binnen.A.breedte, binnen.B.breedte - t)}, karton buiten ${m(binnen.karton.lengte, binnen.karton.breedte, binnen.karton.hoogte)}`);
    const v = vakMaten(gelijkeIndeling("lengte", [2]), binnen.netto, ts);
    expect(Math.min(v.rijen[0]!.vakken[0]!, v.rijen[0]!.maat)).toBeGreaterThanOrEqual(20);
    expect(binnen.B.breedte - t).toBeGreaterThanOrEqual(15);
    zegt(`met 2 vakken van ${m(v.rijen[0]!.vakken[0]!, v.rijen[0]!.maat)}`);
  });
});

describe("stap E: de voorbeelden van H28 kloppen met de bouwstenen (E2)", () => {
  const zegt = (s: string) => expect(h28, s).toContain(s);
  // Magneetdoos 200 × 110 × 70: de bak van O2; de kast heeft een voorklep K4 (MG14)
  const bak = bouwBak(200, 110, 70, t, p);
  const Ho = bak.bekleed.hoogte;
  const kast = bouwKast({ L: bak.bekleed.lengte, uk, diepte: bak.bekleed.breedte + 2 * t, rug: Ho, t, g: spleet, K4: Ho - 0.5 });
  const magneet = { l: 10, b: 10, d: 1.5 };
  const grootste = Math.max(magneet.l, magneet.b);

  it("MG14: de kast van de Magneetdoos", () => {
    zegt(`bak karton buiten ${m(bak.karton.lengte, bak.karton.breedte, bak.karton.hoogte)}, bekleed ${m(bak.bekleed.lengte, bak.bekleed.breedte, Ho)}`);
    zegt(`K1 = K3 = ${m(kast.K1.lengte, kast.K1.breedte)}; K2 = ${m(kast.K2.lengte, kast.K2.breedte)}; K4 = ${m(kast.K4!.lengte, kast.K4!.breedte)}`);
    expect(m(kast.K1.lengte, kast.K1.breedte)).toBe("210,5 × 118,5");
    expect(m(kast.K4!.lengte, kast.K4!.breedte)).toBe("210,5 × 72");
    zegt(`doos ${m(kast.dicht.lengte, kast.dicht.breedte, kast.dicht.hoogte)}`);
    // de vrije rand van K4 ligt 0,5 boven K1: K2 − K4
    expect(kast.K2.breedte - kast.K4!.breedte).toBe(0.5);
    // H2.1: linnen in één stuk, spleet g tussen de platen (ook K3–K4: een scharnier, geen vaste hoek), omslag 15
    expect(kast.spleten).toEqual([spleet, spleet, spleet]);
    zegt(`linnen ${m(kast.linnen.lengte, kast.linnen.breedte)}`);
  });

  it("MG2, MG12, MG13: de plaatsen van de paren", () => {
    const wand = bak.B.lengte; // de voorwand: (Li + 2t) × (Hi + t)
    expect(m(wand, bak.B.breedte)).toBe("204 × 72");
    const xs = sluitingen(wand).map((x) => Math.round(x));
    zegt(`0,22 × ${g(wand)} = ${g(0.22 * wand)} → x = ${xs.join(" en ")}`);
    expect(xs).toEqual([45, 159]);
    // y: het midden op (grootste maat ÷ 2 + 5) van de vrije rand van K4, naar boven op 1
    const vrij = kast.K2.breedte - kast.K4!.breedte;
    const y = Math.ceil(vrij + grootste / 2 + 5 - 1e-9);
    zegt(`y = ${g(vrij)} + ${g(grootste / 2 + 5)} = ${g(vrij + grootste / 2 + 5)} → ${y}`);
    // gemeten vanaf de middenlijn (MG9): in beide platen dezelfde maat
    zegt(`${g(wand / 2 - xs[0]!)} links en rechts van de middenlijn`);
    const schuin = (kast.K4!.lengte - wand) / 2;
    zegt(`in K4: ${xs.map((x) => g(x + schuin)).join(" en ")} van de rand, ${g(y - vrij)} van de vrije rand`);
    expect(kast.K4!.lengte / 2 - (xs[0]! + schuin)).toBeCloseTo(wand / 2 - xs[0]!, 9);
    // het aantal volgt S3
    expect(sluitingen(80 + 2 * t).map((x) => Math.round(x))).toEqual([42]);
    expect(sluitingen(260 + 2 * t).map((x) => Math.round(x))).toEqual([58, 132, 206]);
    zegt("Li = 80 → 1 paar op 42; Li = 260 → 3 paren op 58, 132 en 206");
  });

  it("MG5, MG6, MG7: inkeping, grenzen en tussenlaag", () => {
    zegt(`inkeping ${m(magneet.l + 0.5, magneet.b + 0.5)}, ${g(magneet.d)} diep`);
    zegt(`${g(t)} − ${g(magneet.d)} = ${g(t - magneet.d)}`);
    zegt(`${g(grootste)} ÷ 2 + 5 = ${g(grootste / 2 + 5)}`);
    // MG7: papier van de bak + omslag van het linnen (H2.1) + binnenvel van de kast (BB9) + de speling van het afronden
    const speling = kast.K1.breedte - (bak.bekleed.breedte + 2 * t);
    zegt(`${g(p)} + ${g(l)} + ${g(p)} + ${g(speling)} = ${g(p + l + p + speling)}`);
  });

  it("MG3, MG4: de stuklijst", () => {
    zegt("4 magneten blok 10 × 10 × 1,5");
    zegt(`staalplaatje ${m(magneet.l + 4, magneet.b + 4)}`);
  });
});
