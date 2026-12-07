// Bouwplan 0.8.6, stap C (akkoord bij STOP 1): 27.14 t/m 27.18 (dek, lade, klep en dekseltje, deurtje, greep), de
// aanvullingen op 27.3 (drager: steun, richel en vakken, DR1–DR12), 27.6 (MS5–MS9), 27.8 en 27.9 (MR26–MR30) en het
// nieuwe hoofdstuk H30 (opening, OP1–OP9) staan in het regeldocument. Elke regel heeft een voorbeeld met getallen. Deze
// test rekent de getallen na met de bestaande bouwstenen (bak, lade, romp, vakindeling, schotten) en met de formules van
// de regels zoals ze in het document staan. De kern van de modules komt in de stappen D t/m L (MT20).
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { bouwBak } from "../src/boxbuilder/kern/bouwstenen/bak";
import { bouwLade, LUSJE } from "../src/boxbuilder/kern/bouwstenen/lade";
import { bouwRomp } from "../src/boxbuilder/kern/bouwstenen/romp";
import { schotDikte, schotHoogte } from "../src/boxbuilder/kern/bouwstenen/schotten";
import { gelijkeIndeling, vakMaten } from "../src/boxbuilder/kern/bouwstenen/vakindeling";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot?: string) => {
  const a = heel.indexOf(van);
  if (a < 0) return "";
  const b = tot ? heel.indexOf(tot, a + van.length) : -1;
  return heel.slice(a, b < 0 ? undefined : b);
};
const h27 = tussen("## 27. Modulaire doos", "## 28. Magneetsluiting");
const h30 = tussen("## 30. Opening");
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);

/** Een getal zoals het document het schrijft: 118,6. */
const g = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",");
/** Maten zoals het document ze schrijft: 118,6 × 149,6. */
const m = (...xs: number[]) => xs.map(g).join(" × ");

// De standaard van de voorbeelden (H11): t = 2, p = 0,2, sl = 1, g = t + 1, o = 15.
const t = 2;
const p = 0.2;
const ts = schotDikte(t, p);
const spleet = t + 1;
const o = 15;
const sl = 1;
// De pasregels van 27.6 (MS1, MS3) en de nieuwe (MS5–MS7, MS9).
const MS1 = 1;
const MS3 = 1;
const MS5 = 1;
const MS6 = 0.5;
const MS7 = 0.5;
const MS9 = 12;

// ---- de formules, zoals ze in het document staan
/** MR1: de ruimtehoogte: van de beklede bodem tot de bovenrand van de wand. */
const ruimtehoogte = (Hi: number) => Hi - p;
/** MR2, DR1: de hoogte (karton) van een steun op de vloer: de niveaus eronder − p, naar beneden. */
const steun = (onder: number) => rondKarton(onder - p, "in");
/** MR17: de vloer op een steun. */
const vloer = (onder: number) => steun(onder) + p;
/** DK3: onder een tussenbodem is de steun (t + 2p) lager. */
const steunOnderDek = (onder: number) => rondKarton(onder - p - ts, "in");
/** DK3: de vloer is de bovenkant van de beklede tussenbodem. */
const vloerOpDek = (onder: number) => steunOnderDek(onder) + p + ts;
/** DK5, KP8: de deksteun van een cel met hoogte `cel` (vloer tot wandrand): het beklede dek ligt MS6 (en `lager`) onder de rand. */
const deksteun = (cel: number, lager = 0) => rondKarton(cel - MS6 - lager - ts - p, "in");
/** DK6: de maat (karton) van een dek: de netto maat − 2 × de speling − 2p, naar beneden. */
const dek = (netto: number, speling: number) => rondKarton(netto - 2 * speling - 2 * p, "in");
/** MR4, MR5: de losse bak in een cel (netto maat), met MS1 en MS3. */
const losseBak = (cel: { l: number; b: number; h: number }) =>
  bouwBak(rondKarton(cel.l - 2 * MS1 - 2 * p - 2 * t, "in"), rondKarton(cel.b - 2 * MS1 - 2 * p - 2 * t, "in"), rondKarton(cel.h - MS3 - p - t, "in"), t, p);
const binnen = (b: ReturnType<typeof bouwBak>) => m(b.A.lengte, b.A.breedte, b.B.breedte - t);
/** LC3: de lade (H11.5) in een ladevak dat al bekleed is: in H11.5 is dat vak − 2p; diepte D = Wi + t (H11.4). */
const ladeIn = (vak: { b: number; h: number; d: number }) => bouwLade({ B: vak.b + 2 * p, H: vak.h + 2 * p, D: vak.d, t, p, sl, tf: 0, r: 0 });

// ---- de voorbeelden
// Naaidoos (H27): scharnierdoos 240 × 150 × 100, 2 vakken van 118,6 × 149,6; vak 1: niveau 1 van 48.
const nBak = bouwBak(240, 150, 100, t, p);
const nVak = vakMaten(gelijkeIndeling("lengte", [2]), nBak.netto, ts);
const vak = { l: nVak.rijen[0]!.vakken[0]!, b: nVak.rijen[0]!.maat };
const nHr = ruimtehoogte(100);
// Sieradendoos (MU26): scharnierdoos 260 × 160 × 110, één vak; niveau 1 van 42 met een lade voor; niveau 2 een losse bak.
const sBak = bouwBak(260, 160, 110, t, p);
// Theedoos en Doos met luikjes (MU26): bak 240 × 90 × 70 met 3 vakken.
const tBak = bouwBak(240, 90, 70, t, p);
const tVak = vakMaten(gelijkeIndeling("lengte", [3]), tBak.netto, ts);
const tv = { l: tVak.rijen[0]!.vakken[0]!, b: tVak.rijen[0]!.maat };
const tHr = ruimtehoogte(70);
// Lege basisdoos: bak 200 × 130 × 70.
const lBak = bouwBak(200, 130, 70, t, p);
const lHr = ruimtehoogte(70);

describe("stap C: de nieuwe regels staan in het regeldocument", () => {
  it("27.14 t/m 27.18 en H30 bestaan, akkoord bij STOP 1 van 0.8.6; H29 is alleen de gevouwen inzet", () => {
    for (const kop of ["### 27.14 Dek", "### 27.15 Lade in een cel", "### 27.16 Klep en dekseltje", "### 27.17 Deurtje", "### 27.18 Greep"]) expect(h27, kop).toContain(kop);
    expect(heel).toContain("## 30. Opening (vanaf 0.8.6)");
    // H29 bleef vrij voor de gevouwen inzet; sinds bouwplan 0.8.7 (stap C) staat die er (tests/h29-regeldocument.test.ts)
    expect(heel.match(/^## 29\..*$/gm)).toEqual(["## 29. Gevouwen inzet (vanaf 0.8.7)"]);
    // STOP 1 (6 dec 2026): de gebruiker gaf akkoord op alle voorstellen; geen concept meer
    for (const deel of [h27.slice(h27.indexOf("### 27.14")), h30]) expect(deel).toMatch(/\*\*Akkoord 0\.8\.6\*\* \(besluit gebruiker, 6 dec 2026; STOP 1/);
    expect(heel).not.toMatch(/Concept 0\.8\.6/);
  });

  it.each([
    ["DR (drager, aanvulling op 27.3)", reeks("DR", 1, 12), "### 27.3 Netto maat", "### 27.4"],
    ["MS5–MS9 (aanvulling op 27.6)", reeks("MS", 5, 9), "### 27.6 Pasregels", "### 27.7"],
    ["MR26–MR28 (aanvulling op 27.8)", reeks("MR", 26, 28), "### 27.8 Weigeren", "### 27.9"],
    ["MR29, MR30 (aanvulling op 27.9)", reeks("MR", 29, 30), "### 27.9 Onderdelen", "### 27.10"],
    ["DK (dek)", reeks("DK", 1, 10), "### 27.14 Dek", "### 27.15"],
    ["LC (lade)", reeks("LC", 1, 9), "### 27.15 Lade", "### 27.16"],
    ["KP (klep en dekseltje)", reeks("KP", 1, 9), "### 27.16 Klep", "### 27.17"],
    ["DT (deurtje)", reeks("DT", 1, 8), "### 27.17 Deurtje", "### 27.18"],
    ["GP (greep)", reeks("GP", 1, 5), "### 27.18 Greep", "### 27.19"],
    ["OP (opening)", reeks("OP", 1, 9), "## 30. Opening", undefined],
  ])("%s: elke regel heeft een nummer, op zijn plaats", (_n, codes, van, tot) => {
    const deel = tussen(van, tot);
    expect(deel.length, van).toBeGreaterThan(0);
    expect(codes.filter((c) => !deel.includes(`| ${c} |`))).toEqual([]);
  });

  it("elke nieuwe regel heeft een voorbeeld met getallen", () => {
    const rijen = heel.split("\n").filter((r) => /^\| (DK|OP|LC|KP|DT|GP|DR)\d+ \|/.test(r) || /^\| (MR2[6-9]|MR30|MS[5-9]) \|/.test(r));
    expect(rijen.length).toBe(10 + 9 + 9 + 9 + 8 + 5 + 12 + 5 + 5);
    expect(rijen.filter((r) => !/Voorbeeld: .*\d/.test(r)).map((r) => r.slice(0, 7))).toEqual([]);
  });

  it("elke maat die het bouwplan 'voorstel' noemt, staat er als voorstel (STOP 1)", () => {
    const rij = (c: string) => heel.split("\n").find((r) => r.startsWith(`| ${c} |`)) ?? "";
    for (const c of ["DK5", "DK6", "OP3", "LC4", "LC6", "KP4", "KP9", "DT3", "DT5", "GP2", "GP3", "GP4", "DR2", "DR4", "DR7", "MS5", "MS6", "MS7", "MR28"]) expect(rij(c), c).toMatch(/voorstel/i);
  });

  it("de besluiten K1–K10 en de voorstellen staan in één lijst voor STOP 1, met getallen", () => {
    const lijst = tussen("### 27.19", "### 27.20");
    expect(lijst).toMatch(/STOP 1/);
    for (const k of reeks("K", 1, 10)) expect(lijst, k).toMatch(new RegExp(`\\| ${k} \\|.*\\d`));
    expect(lijst).toMatch(/\| V14 \|/);
  });

  it("de besluiten na stap E (V53–V62) staan in 27.19 en in de regels die ze noemen", () => {
    // 27.19: V53–V62 (besluit gebruiker na stap E, 6 dec 2026)
    const lijst = tussen("### 27.19", "### 27.20");
    for (const v of reeks("V", 53, 62)) expect(lijst, v).toContain(`| ${v} |`);
    const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
    // V54: MR30, klik 3 weigert; V56: BK1, de hoek o × o; V59: LT1, LT2; V60: LC6, kader-lade; V61: MR26; V62: LC1
    expect(rij("MR30")).toMatch(/klik 3 weigert.*klik 4.*klik 5/);
    expect(heel).toMatch(/Onder de zij-omslag van een volle opening vervalt de hoek o × o/);
    expect(rij("LT1")).toMatch(/V59/);
    expect(rij("LT2")).toMatch(/V59/);
    expect(rij("LC6")).toContain("`kader-lade`");
    expect(rij("MR26")).toMatch(/voor, rechts, achter, links/);
    expect(rij("LC1")).toMatch(/geen eigen gereedschap `kant`/);
  });

  it("de besluiten na stap F (V63–V81) staan in 27.19 en in de regels die ze noemen", () => {
    // 27.19: V63–V81 (besluit gebruiker na stap F, 6 dec 2026)
    const lijst = tussen("### 27.19", "### 27.20");
    for (const v of reeks("V", 63, 81)) expect(lijst, v).toContain(`| ${v} |`);
    const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
    const regels: [string, string[]][] = [
      ["KP1", ["V76"]],
      ["KP2", ["V74", "V75"]],
      ["KP3", ["V70"]],
      ["KP4", ["V77", "V80"]],
      ["KP5", ["V71"]],
      ["KP7", ["V63"]],
      ["KP8", ["V67"]],
      ["GP2", ["V64"]],
      ["GP4", ["V65", "V66", "V78"]],
      ["GP5", ["V72"]],
      ["MR13", ["V68"]],
      ["MR24", ["V79"]],
      ["MR29", ["V73"]],
    ];
    for (const [c, vs] of regels) for (const v of vs) expect(rij(c), `${c}: ${v}`).toContain(`besluit ${v}`);
    // V65: de plaats van de knop op een klep; V63: ten minste 90°
    expect(rij("GP4")).toMatch(/midden op de breedte en 15 van de vrije rand/);
    expect(rij("KP7")).toMatch(/ten minste 90°/);
  });

  it("de besluiten na stap G (V82–V92) staan in 27.19, in DK4, DK10 en GP3, en in de regels van het bouwplan", () => {
    // 27.19: V82–V92 (besluit gebruiker na stap G, STOP 2, 7 dec 2026)
    const lijst = tussen("### 27.19", "### 27.20");
    for (const v of reeks("V", 82, 92)) expect(lijst, v).toContain(`| ${v} |`);
    const rijIn = (tekst: string, c: string) => tekst.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
    const regels: [string, string[]][] = [
      ["DK4", ["V83"]],
      ["DK10", ["V83"]],
      ["GP3", ["V85", "V86"]],
    ];
    for (const [c, vs] of regels) for (const v of vs) expect(rijIn(heel, c), `${c}: ${v}`).toContain(`besluit ${v}`);
    // V83: de steunen op een tussenbodem komen na "dek plaatsen" van die tussenbodem
    expect(rijIn(heel, "DK10")).toMatch(/ná "dek plaatsen" van die tussenbodem/);
    // het bouwplan 0.8.6 (deel 2): MT19 en de regels van de bediening noemen hun besluit
    const plan = readFileSync("docs/Bound – bouwplan 0.8.6 modulaire dozen deel 2 (dek, lade, klep, deurtje, grepen, openingen).md", "utf8");
    const bouwplan: [string, string[]][] = [
      ["MT19", ["V82"]],
      ["MU14", ["V85"]],
      ["MU15", ["V84"]],
      ["MU21", ["V86", "V87"]],
      ["MU26", ["V90"]],
      ["MU29", ["V88"]],
      ["MU33", ["V89"]],
    ];
    for (const [c, vs] of bouwplan) for (const v of vs) expect(rijIn(plan, c), `${c}: ${v}`).toContain(`besluit ${v}`);
    expect(rijIn(plan, "MT19")).toContain("Klep op niveau 2");
    expect(rijIn(plan, "MT19")).not.toContain("vak 2");
  });

  it("de besluiten van spoor B (V44–V52) staan in hun regels; V52: koppelen in stap I en J", () => {
    // 27.19: V44–V52 (na stap D), bevestigd na het samenvoegen van spoor B (7 dec 2026)
    const rijIn = (tekst: string, c: string) => tekst.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
    const plan = readFileSync("docs/Bound – bouwplan 0.8.6 modulaire dozen deel 2 (dek, lade, klep, deurtje, grepen, openingen).md", "utf8");
    const regels: [string, string, string[]][] = [
      [heel, "OP5", ["V48"]],
      [heel, "OP6", ["V44", "V46", "V47"]],
      [heel, "OP7", ["V51"]],
      [heel, "OP8", ["V50"]],
      [heel, "OP9", ["V52"]],
      [heel, "GP3", ["V48"]],
      [plan, "MD14", ["V45"]],
      [plan, "MD15", ["V49"]],
    ];
    for (const [tekst, c, vs] of regels) for (const v of vs) expect(rijIn(tekst, c), `${c}: ${v}`).toContain(`besluit ${v}`);
    expect(rijIn(heel, "V52")).toMatch(/stap I \(de lade\) en stap J \(het deurtje\)/);
  });

  it("het besluit in stap I (V93) staat in 27.19 en in OP6", () => {
    // 27.19: V93 (besluit gebruiker in stap I, 7 dec 2026: "Ja, voorstel A")
    const lijst = tussen("### 27.19", "### 27.20");
    expect(lijst).toContain("| V93 |");
    const rijIn = (tekst: string, c: string) => tekst.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
    expect(rijIn(heel, "OP6")).toContain("besluit V93");
    expect(rijIn(heel, "V93")).toMatch(/het binnenkruis houdt zijn arm/);
    expect(rijIn(heel, "V93")).toMatch(/na het drogen gelijk met de rand van de opening afgesneden/);
  });

  it("de besluiten na stap I (V94–V100) staan in 27.19 met hun stap", () => {
    // 27.19: V94–V100 (besluit gebruiker na stap I, 7 dec 2026: "Neem voorstellen over en ga verder")
    const lijst = tussen("### 27.19", "### 27.20");
    const rijIn = (c: string) => lijst.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
    for (const v of ["V94", "V95", "V96", "V97", "V98", "V99", "V100"]) expect(rijIn(v), v).not.toBe("");
    expect(rijIn("V94")).toMatch(/op haar rug, het front boven/);
    expect(rijIn("V96")).toMatch(/in stap J/);
    expect(rijIn("V98")).toMatch(/in stap J/);
    for (const v of ["V94", "V95", "V99", "V100"]) expect(rijIn(v), v).toMatch(/in stap M/);
    expect(rijIn("V97")).toMatch(/zo laten/);
    expect(rijIn("V99")).toMatch(/naad achter-links/);
    expect(lijst).toContain("V94–V100 na stap I");
  });

  it("27.10 noemt wat 0.8.6 niet bouwt", () => {
    const later = tussen("### 27.10 Later", "### 27.11");
    for (const s of ["Klepstop", "Valklep", "Magneet op een klep, een deurtje of een lade", "Lade in een losse bak", "Venster in een klep", "Gevouwen inzet"]) expect(later, s).toContain(s);
  });
});

describe("stap C: drager (DR1–DR12) in de Naaidoos, vak 1, niveau 1 van 48", () => {
  const zegt = (s: string) => expect(h27, s).toContain(s);
  const top = steun(48);
  const richel = { boven: top, onder: top - MS9 };

  it("DR1: steun, richel en dragend schot hebben dezelfde bovenkant", () => {
    expect(top).toBe(47.5);
    zegt(`bovenkant (karton) op ${g(top)}; de vloer van niveau 2 ligt op ${g(vloer(48))}`);
  });

  it("DR2, DR3: de richel en de cel eronder", () => {
    zegt(`2 richels van ${m(rondKarton(vak.l, "in"), MS9)}, bovenkant op ${g(richel.boven)}, onderkant op ${g(richel.onder)}; papier ${m(rondKarton(vak.l, "in") + 2 * 8, 2 * MS9 + t)}`);
    // DR2: de cel onder de richel is ten minste 12 + 15 hoog (voorstel)
    expect(vloer(26)).toBeLessThan(MS9 + 15);
    expect(vloer(28)).toBeGreaterThanOrEqual(MS9 + 15);
    zegt(`niveau 1 van 26: de cel eronder is ${g(vloer(26))} hoog, lager dan ${MS9 + 15}: geweigerd`);
    // DR3: de cel houdt de volle maat; met steunen is zij 2 × ts smaller
    zegt(`cel niveau 1: ${m(vak.l, vak.b, vloer(48))} (met steunen: ${m(vak.l, vak.b - 2 * ts)})`);
    // een losse bak in die cel blijft onder de richels: zijn cel is zo hoog als de onderkant van de richel
    // V38: een losse bak staat tussen de richels (zoals onder steunen)
    const bak = losseBak({ l: vak.l, b: vak.b - 2 * ts, h: richel.onder });
    zegt(`losse bak in die cel: binnen ${binnen(bak)}`);
  });

  it("DR4: de mal", () => {
    zegt(`mal = ${g(top)} − ${MS9} = ${g(richel.onder)}`);
    zegt(`mal ${m(rondKarton(vak.l, "in"), richel.onder)}`);
  });

  it("DR6: dragende schotten hebben de hoogte van de steun, niet de schothoogte van H11.2", () => {
    const cel = { l: vak.l, b: vak.b - 2 * ts, h: vloer(48) };
    // H11.2: hs = Hi − p − 1 = de netto hoogte − 1, naar beneden
    const gewoon = schotHoogte(cel.h + p, p);
    expect(gewoon).toBe(46.5);
    const rijen = vakMaten(gelijkeIndeling("lengte", [1, 1]), { lengte: cel.l, breedte: cel.b }, ts);
    zegt(`dragende schotten ${g(top)} hoog in plaats van ${g(gewoon)}`);
    zegt(`schot ${m(rondKarton(cel.l, "in"), top)}; papier ${m(rondKarton(cel.l, "in") + 16, 2 * top + t)}; 2 vakken van ${m(cel.l, rijen.rijen[0]!.maat)}`);
  });

  it("DR7: 'De bak kan kantelen' bij 2 schotten zonder steunen, niet bij een kruis", () => {
    // zijden "geen": de cel heeft de volle maat; 3 rijen, 2 schotten evenwijdig aan de voorwand
    const bak = losseBak({ l: vak.l, b: vak.b, h: nHr - vloer(48) });
    const speling = (vak.b - bak.bekleed.breedte) / 2;
    const rij = (vak.b - 2 * ts) / 3;
    const dragers = [rij, vak.b - rij];
    const helft = [speling + bak.bekleed.breedte / 4, speling + (3 * bak.bekleed.breedte) / 4];
    expect(dragers[0]! > helft[0]! && dragers[1]! < helft[1]!).toBe(true);
    zegt(`de schotten dragen van ${g(dragers[0]!)} tot ${g(dragers[1]!)}; de middelste helft van de bak loopt van ${g(helft[0]!)} tot ${g(helft[1]!)}: melding`);
    // een kruis: in elke richting loopt een schot over de volle maat
    zegt("Een kruis (2 × 2 vakken): de schotten lopen in beide richtingen over de volle maat: geen melding");
  });

  it("DR8: slepen schrijft in de hoogte van het niveau", () => {
    const s = steun(52);
    zegt(`van 48 naar 52 → steun ${g(s)}, richel van ${g(s - MS9)} tot ${g(s)}, mal ${g(s - MS9)}, dragend schot ${g(s)}`);
  });

  it("DR12: het draagvlak per drager", () => {
    const bak = losseBak({ l: vak.l, b: vak.b, h: nHr - vloer(48) });
    const speling = (vak.l - bak.bekleed.lengte) / 2;
    zegt(`steun ${g(ts)} − ${g(speling)} = ${g(ts - speling)}; richel ${g(ts)} − ${g(speling)} = ${g(ts - speling)}; dragend schot ${g(ts)} over ${g(rondKarton(vak.l, "in"))}`);
  });
});

describe("stap C: dek (DK1–DK10) en pasregels (MS5–MS9)", () => {
  const zegt = (s: string) => expect(h27, s).toContain(s);

  it("DK1, DK3: de tussenbodem in de Naaidoos, vak 1", () => {
    zegt(`tussenbodem ${m(dek(vak.l, MS7), dek(vak.b, MS7))}, dikte ${t}`);
    zegt(`48 − ${g(p)} − ${g(ts)} = ${g(48 - p - ts)} → ${g(steunOnderDek(48))}; vloer ${g(steunOnderDek(48))} + ${g(p)} + ${g(ts)} = ${g(vloerOpDek(48))}`);
    // de losse bak erboven staat op de tussenbodem
    const bak = losseBak({ l: vak.l, b: vak.b, h: nHr - vloerOpDek(48) });
    zegt(`de losse bak erboven: binnen ${binnen(bak)}`);
  });

  it("DK4: een steun boven een tussenbodem staat op de tussenbodem", () => {
    const s3 = steun(30);
    zegt(`steun van niveau 3: 30 − ${g(p)} = ${g(30 - p)} → ${g(s3)}, op de tussenbodem; vloer van niveau 3 = ${g(vloerOpDek(48))} + ${g(s3)} + ${g(p)} = ${g(vloerOpDek(48) + s3 + p)}`);
  });

  it("DK2, DK5: deksteunen en de hoogte van een dichte bovenkant (Naaidoos, vak 2)", () => {
    const s = deksteun(nHr);
    zegt(`2 deksteunen van ${m(rondKarton(vak.l, "in"), s)}`);
    zegt(`${g(nHr)} − ${g(MS6)} − ${g(ts)} − ${g(p)} = ${g(nHr - MS6 - ts - p)} → ${g(s)}; het dek ligt van ${g(s + p)} tot ${g(s + p + ts)}, ${g(nHr - (s + p + ts))} onder de wandrand`);
  });

  it("DK6, MS5, MS7: de maat van een dek", () => {
    const vast = [dek(vak.l, MS7), dek(vak.b, MS7)];
    const los = [dek(vak.l, MS5), dek(vak.b, MS5)];
    zegt(`vast dek ${m(vast[0]!, vast[1]!)} (speling ${g((vak.l - vast[0]! - 2 * p) / 2)}); dekseltje ${m(los[0]!, los[1]!)} (speling ${g((vak.l - los[0]! - 2 * p) / 2)})`);
    zegt(`vak ${g(vak.l)} → dekseltje bekleed ten hoogste ${g(vak.l - 2 * MS5)}; karton ${g(los[0]!)}`);
    zegt(`vak ${g(vak.l)} → vast dek bekleed ten hoogste ${g(vak.l - 2 * MS7)}; karton ${g(vast[0]!)}`);
    zegt(`${g(nHr)} − ${g(MS6)} = ${g(nHr - MS6)}`);
  });

  it("DK8: een module onder een dek, met steunen en met richels", () => {
    const s = deksteun(nHr);
    const metSteunen = losseBak({ l: vak.l, b: vak.b - 2 * ts, h: s + p });
    zegt(`met steunen: losse bak binnen ${binnen(metSteunen)}`);
    const metRichels = losseBak({ l: vak.l, b: vak.b - 2 * ts, h: s - MS9 });
    zegt(`met richels: losse bak binnen ${binnen(metRichels)}`);
  });

  it("DK9, DK10: bekleden en volgorde", () => {
    zegt(`${t} + 2 × ${g(p)} = ${g(ts)}`);
    zegt(`2 steunen van ${m(rondKarton(vak.l, "in"), steunOnderDek(48))} → tussenbodem ${m(dek(vak.l, MS7), dek(vak.b, MS7))} → bak passen`);
  });

  it("MS8, MS9", () => {
    zegt(`sl = ${sl}`);
    zegt(`richel ${MS9} hoog`);
  });
});

describe("stap C: lade in een cel (LC1–LC9), Sieradendoos en Lege basisdoos", () => {
  const zegt = (s: string) => expect(h27, s).toContain(s);
  const netto = sBak.netto;
  const s = steunOnderDek(42);
  const metSteunen = { b: netto.lengte - 2 * ts, h: s + p, d: 160 + t };
  const metRichels = { b: netto.lengte, h: s - MS9, d: 160 + t };

  it("LC2: steunen langs de schuifrichting en een tussenbodem", () => {
    // de lade schuift naar voor: de zijden langs de schuifrichting zijn links en rechts (159,6)
    zegt(`2 steunen van ${m(rondKarton(netto.breedte, "in"), s)} (links en rechts) en een tussenbodem van ${m(dek(netto.lengte, MS7), dek(netto.breedte, MS7))}`);
  });

  it("LC3, LC9: de lade is de bouwsteen lade met het ladevak", () => {
    const l = ladeIn(metSteunen);
    zegt(`ladevak ${m(metSteunen.b, metSteunen.h)}, diepte ${g(metSteunen.d)}; lade ${m(l.lengte, l.hoogte, l.diepte)}; bodem ${m(l.bodem.lengte, l.bodem.breedte)}`);
    const r = ladeIn(metRichels);
    zegt(`met richels: ladevak ${m(metRichels.b, metRichels.h)}; lade ${m(r.lengte, r.hoogte, r.diepte)}; mal ${g(metRichels.h)}`);
    // MS8: de speling is sl, zoals H11.5
    zegt(`lade ${g(l.lengte)} (sl = ${sl})`);
  });

  it("LC4, LC9: een volle opening; de wand heeft de stroken van de romp (H11.4)", () => {
    const wand = sBak.B; // (Li + 2t) × (Hi + t)
    const bovenOpening = t + p + metSteunen.h;
    const strook = rondKarton(wand.breedte - bovenOpening, "in");
    zegt(`strook boven ${m(wand.lengte, strook)}; opening ${m(wand.lengte, wand.breedte - strook)}`);
    const strookR = rondKarton(wand.breedte - (t + p + metRichels.h), "in");
    zegt(`met richels: strook boven ${m(wand.lengte, strookR)}`);
    // LC9: dezelfde stroken als de romp met Hb + t = de strook boven
    const Hb = strook - t;
    const Hk = wand.breedte - 2 * t - Hb;
    const romp = bouwRomp(260, 160, Hk, Hb, t, p);
    expect(m(romp.voorBoven.lengte, romp.voorBoven.breedte)).toBe(m(wand.lengte, strook));
    zegt(`romp Li 260, Hk ${g(Hk)}, Hb ${g(Hb)}: voorwand boven ${m(romp.voorBoven.lengte, romp.voorBoven.breedte)}`);
  });

  it("LC4: een gedeeltelijke opening op niveau 1 is een uitsparing tot de onderrand", () => {
    // Lege basisdoos met 3 vakken; een lade voor in vak 2, niveau 1 van 30
    const v = vakMaten(gelijkeIndeling("lengte", [3]), lBak.netto, ts).rijen[0]!.vakken[0]!;
    const x0 = t + p + v + ts + ts;
    const x1 = t + p + 2 * v + ts - ts;
    const sOnder = steunOnderDek(30);
    const l = ladeIn({ b: x1 - x0, h: sOnder + p, d: 130 + t });
    const a = Math.floor(x0 * 2) / 2;
    const b = Math.ceil(x1 * 2) / 2;
    const hoog = Math.ceil((t + p + sOnder + p) * 2) / 2;
    zegt(`uitsparing ${m(b - a, hoog)}, ${g(a)} van de linkerrand; lade ${m(l.lengte, l.hoogte, l.diepte)}`);
  });

  it("LC6: de kaders van de lade (voorstel)", () => {
    const laag = ladeIn({ b: 254.8, h: steunOnderDek(19) + p, d: 162 });
    expect(laag.hoogte).toBeLessThan(15);
    expect(ladeIn({ b: 254.8, h: steunOnderDek(20) + p, d: 162 }).hoogte).toBeGreaterThanOrEqual(15);
    zegt(`niveau 1 van 19: lade ${g(laag.hoogte)} hoog: geweigerd`);
    const v6 = vakMaten(gelijkeIndeling("lengte", [6]), lBak.netto, ts).rijen[0]!.vakken[0]!;
    const smal = ladeIn({ b: v6 - 2 * ts, h: 27.2, d: 132 });
    expect(smal.lengte).toBeLessThan(30);
    zegt(`6 vakken: lade ${g(smal.lengte)} breed: geweigerd`);
  });

  it("LC7: de lade schuift over haar hele diepte", () => {
    zegt(`schuifweg ${g(ladeIn(metSteunen).diepte)}`);
  });
});

describe("stap C: klep en dekseltje (KP1–KP9), Theedoos en Doos met luikjes", () => {
  const zegt = (s: string) => expect(h27, s).toContain(s);
  const s = deksteun(tHr);

  it("KP2: de dekseltjes van de Theedoos", () => {
    zegt(`vakken ${m(tv.l, tv.b)}`);
    zegt(`2 deksteunen van ${m(rondKarton(tv.l, "in"), s)}; dekseltje ${m(dek(tv.l, MS5), dek(tv.b, MS5))}`);
  });

  it("KP3, KP4, KP5: de klep van de Doos met luikjes (scharnier achter)", () => {
    const klep = { l: dek(tv.l, MS5), b: rondKarton(tv.b - spleet - MS5 - 2 * p, "in") };
    zegt(`klep ${m(klep.l, klep.b)}; spleet ${g(spleet)}`);
    // KP5: de deksteunen haaks op het scharnier (links en rechts), de scharniersteun ertussen
    zegt(`2 deksteunen van ${m(rondKarton(tv.b, "in"), s)} en een scharniersteun van ${m(rondKarton(tv.l - 2 * ts, "in"), s)}`);
    // KP4 (voorstel): 10 op de klep, de spleet tussen de klep en de scharniersteun, 10 op de steun (BB8)
    zegt(`linnen ${m(2 * 10 + (spleet - ts), klep.l - 4)}`);
  });

  it("KP8: een knop onder het deksel", () => {
    zegt(`${g(tHr)} − ${g(MS6)} − 11 − ${g(ts)} − ${g(p)} = ${g(tHr - MS6 - 11 - ts - p)} → ${g(deksteun(tHr, 11))}`);
  });

  it("KP9: de kleinste zijde (voorstel)", () => {
    const v7 = vakMaten(gelijkeIndeling("lengte", [7]), tBak.netto, ts).rijen[0]!.vakken[0]!;
    expect(dek(v7, MS5)).toBeLessThan(30);
    zegt(`7 vakken: dekseltje ${g(dek(v7, MS5))} breed: geweigerd`);
  });
});

describe("stap C: deurtje (DT1–DT8) en opening (OP1–OP9), Doos met luikjes, vak 3", () => {
  const zegt27 = (s: string) => expect(h27, s).toContain(s);
  const zegt30 = (s: string) => expect(h30, s).toContain(s);
  const wand = tBak.B; // 244 × 72
  // vak 3 op de voorwand (vanaf de linkerrand): de dichte bovenkant rust op steunen links en rechts (drager lang)
  const v0 = t + p + 2 * tv.l + 2 * ts;
  const doorsnede = { x0: v0 + ts, x1: wand.lengte - t - p - ts, y0: t + p, y1: t + p + deksteun(tHr) + p };
  const opening = {
    x0: Math.ceil(Math.max(doorsnede.x0, 8) * 2) / 2,
    x1: Math.floor(Math.min(doorsnede.x1, wand.lengte - 8) * 2) / 2,
    y0: Math.ceil(Math.max(doorsnede.y0, 8) * 2) / 2,
    y1: Math.floor(Math.min(doorsnede.y1, wand.breedte - 8) * 2) / 2,
  };
  const ol = opening.x1 - opening.x0;
  const oh = opening.y1 - opening.y0;
  const deur = { l: rondKarton(ol - 2 * p - MS5 - spleet - 2 * p, "in"), h: rondKarton(oh - 2 * p - 2 * MS5 - 2 * p, "in") };

  it("DT2, OP5: de opening en haar plaatsmaten", () => {
    expect(m(wand.lengte, wand.breedte)).toBe("244 × 72");
    zegt27(`opening ${m(ol, oh)}, ${g(opening.x0)} van de linkerrand en ${g(opening.y0)} van de onderrand`);
    zegt30(`plaatsmaten ${g(opening.x0)} en ${g(opening.y0)}; maat ${m(ol, oh)}`);
  });

  it("DT3, DT4: het deurtje en zijn scharnier", () => {
    zegt27(`deurtje ${m(deur.l, deur.h)}`);
    zegt27(`linnen ${m(spleet + 2 * 10, deur.h - 4)}`);
  });

  it("DT5: de aanslag stopt tegen de steun (voorstel)", () => {
    const aanslag = rondKarton(doorsnede.x1 - (opening.x1 - 5), "in");
    expect(aanslag).toBeLessThan(10);
    zegt27(`aanslag ${m(aanslag, oh)}`);
  });

  it("OP2, OP4: de stuklijst noemt het gat", () => {
    zegt30(`B voor ${m(wand.lengte, wand.breedte)} met gat ${m(ol, oh)}`);
  });

  it("OP3: randen tussen twee openingen; te klein is geweigerd", () => {
    // Lege basisdoos, 3 vakken, lades voor in vak 2 en vak 3, niveau 1 van 30
    const v = vakMaten(gelijkeIndeling("lengte", [3]), lBak.netto, ts).rijen[0]!.vakken[0]!;
    const vak2 = [t + p + v + ts + ts, t + p + 2 * v + ts - ts];
    const vak3 = [t + p + 2 * v + 2 * ts + ts, lBak.B.lengte - t - p - ts];
    const eind2 = Math.ceil(vak2[1]! * 2) / 2;
    const begin3 = Math.floor(vak3[0]! * 2) / 2;
    expect(begin3 - eind2).toBeLessThan(10);
    const midden = (eind2 + begin3) / 2;
    const nieuw2 = Math.floor((midden - 5) * 2) / 2;
    const nieuw3 = Math.ceil((midden + 5) * 2) / 2;
    const eind3 = Math.floor(Math.min(Math.ceil(vak3[1]! * 2) / 2, lBak.B.lengte - 8) * 2) / 2;
    zegt30(`tussen de openingen ${g(begin3 - eind2)}: vak 2 eindigt op ${g(nieuw2)} en vak 3 begint op ${g(nieuw3)}; vak 3 eindigt op ${g(eind3)} (8 van de rand)`);
    // te klein: een deurtje in een doos van Hi = 33
    const hr = ruimtehoogte(33);
    const y1 = Math.min(t + p + deksteun(hr) + p, 33 + t - 8);
    expect(y1 - 8).toBeLessThan(20);
    zegt30(`Hi = 33: de opening is ${g(y1 - 8)} hoog, minder dan 20: geweigerd`);
  });

  it("OP6: de flappen van een gat", () => {
    zegt30(`flap ${t} + ${o} = ${t + o}`);
    zegt30(`gat 30 × 20: flap ${g(Math.min(t + o, 20 / 2))}`);
  });

  it("OP1: de drie bewerkingen", () => {
    zegt30("inkeping 10,5 × 10,5, 1,5 diep");
    zegt30("uitsparing 20 × 10");
    zegt30(`gat ${m(ol, oh)}`);
  });
});

describe("stap C: greep (GP1–GP5) en algemeen (MR26–MR30)", () => {
  const zegt = (s: string) => expect(h27, s).toContain(s);

  it("GP2, GP3, GP4", () => {
    zegt("lipje 15 × 60, gevouwen 15 × 30");
    const l = ladeIn({ b: sBak.netto.lengte - 2 * ts, h: steunOnderDek(42) + p, d: 162 });
    // GP3: halve maan, straal 10, in stappen van 10°: 19 punten; midden van het front
    zegt(`halve maan 20 × 10 in het front van ${m(l.voorAchter.lengte, l.voorAchter.breedte)}, midden op ${g(l.voorAchter.lengte / 2)}; 19 punten`);
    const bak = losseBak({ l: vak.l, b: vak.b, h: nHr - vloer(48) });
    zegt(`korte wanden van ${m(bak.B.lengte, bak.B.breedte)}, midden op ${g(bak.B.lengte / 2)}`);
    zegt("knop 10 × 10");
    expect(LUSJE.breedte).toBe(6);
  });

  it("MR27: een cel met een eigen ruimte; schotten die niets dragen", () => {
    const vl = vloerOpDek(34);
    const cel = lHr - vl;
    zegt(`cel ${g(cel)} hoog → schot ${g(schotHoogte(cel + p, p))}`);
  });

  it("MR28: de rand van het deksel (voorstel)", () => {
    // Lege basisdoos met deksel: hd = 26; de onderrand van het deksel ligt hd − t onder de bovenrand van de wand
    const wand = lBak.B.breedte;
    const grens = wand - (26 - t) - 1;
    zegt(`${g(wand)} − (26 − ${t}) − 1 = ${g(grens)}`);
    const top = (n: number) => Math.ceil((t + p + steunOnderDek(n) + p) * 2) / 2;
    expect(top(48)).toBeGreaterThan(grens);
    expect(top(46)).toBeLessThanOrEqual(grens);
    zegt(`niveau 1 van 48: opening tot ${g(top(48))}: geweigerd; van 46: tot ${g(top(46))}`);
  });
});

describe("stap C: de doorsneden (docs/0.8.6/schets/)", () => {
  it.each([
    ["steun.svg", ["47,5", "47,7", "1,3"]],
    ["richel-met-mal.svg", ["35,5", "12", "47,7"]],
    ["vakken-als-steun.svg", ["47,5", "46,5"]],
    ["plaat-op-drager.svg", ["45", "47,6", "0,7"]],
    ["lade-in-cel.svg", ["253", "258", "39,2", "27"]],
    ["klep-met-scharniersteun.svg", ["20,6", "75,5 × 85", "3"]],
    ["deurtje-met-aanslag.svg", ["70 × 56", "65 × 53", "166", "8"]],
  ])("%s bestaat en toont de maten", (naam, maten) => {
    const pad = `docs/0.8.6/schets/${naam}`;
    expect(existsSync(pad), pad).toBe(true);
    const svg = readFileSync(pad, "utf8");
    expect(svg).toMatch(/^<svg /);
    for (const maat of maten) expect(svg, `${naam}: ${maat}`).toContain(`>${maat}`);
  });
});
