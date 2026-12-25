// Bouwplan 0.8.7, stap C (STOP 1): het nieuwe hoofdstuk H29 (gevouwen inzet, IZ1–IZ16), 28.10 (Magneetdoos als
// basisdoos, MG17–MG21), 28.11 (magneet op een module, MG22–MG26), 30.3 (venster, VN1–VN6) en 27.21 (herstel van
// 0.8.6, HS1–HS10) staan in het regeldocument. Elke regel heeft een voorbeeld met getallen. Deze test rekent de getallen
// na met de bestaande bouwstenen en met de formules zoals ze in het document staan (de kern van de inzet komt in stap D).
// Ook: BL1 en BL2 in de tabellen "Later" (bouwplan 0.8.7, 2.1, BL3) en de schetsen in docs/0.8.7/schets/.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { bouwBak } from "../src/boxbuilder/kern/bouwstenen/bak";
import { schotDikte } from "../src/boxbuilder/kern/bouwstenen/schotten";
import { gelijkeIndeling, vakMaten } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot?: string) => {
  const a = heel.indexOf(van);
  if (a < 0) return "";
  const b = tot ? heel.indexOf(tot, a + van.length) : -1;
  return heel.slice(a, b < 0 ? undefined : b);
};
const h29 = tussen("## 29. Gevouwen inzet", "## 30. Opening");
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
/** Een getal zoals het document het schrijft: 118,6. */
const g = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",");
/** Maten zoals het document ze schrijft: 118,6 × 149,6. */
const m = (...xs: number[]) => xs.map(g).join(" × ");
const op05 = (x: number) => Math.ceil(x * 2 - 1e-9) / 2;

// De standaard van de voorbeelden: t = 2, p = 0,2; vouwkarton d = 0,5 (MD21).
const t = 2;
const p = 0.2;
const ts = schotDikte(t, p);
const d = 0.5;

// ---- H29, de formules zoals ze in het document staan
/** IZ3: plateau = de netto maat van de cel − 2 × de speling (0,5), naar beneden op 0,5 (V142). */
const plateau = (netto: number, speling = 0.5) => rondKarton(netto - 2 * speling, "in");
/** IZ3, V142: de rillijn ligt in het midden van de vouw: tussen twee rillijnen de buitenmaat − d. */
const tussenRil = (P: number) => P - d;
/** IZ3, HS15 (vervangt V142): een zijde van de rillijn tot de snijrand: de hoogte − d ÷ 2, naar beneden op 0,5. */
const zijde = (h: number) => rondKarton(h - d / 2, "in");
/** IZ3: de uitslag. */
const uitslag = (P: number, h: number) => tussenRil(P) + 2 * zijde(h);
/** IZ3, V143: de lijmlip: 12 breed, zo lang als de zijde − 1. */
const lijmlip = (h: number) => zijde(h) - 1;
/** IZ7, V144: zonder voorwerp de helft van de cel; met lippen hangt het voorwerp half boven het plateau. Naar beneden op 0,5. */
const hoogteZonder = (Hc: number) => rondKarton(Hc / 2, "in");
const hoogteLippen = (Hc: number, h: number) => rondKarton(Hc - h / 2 - 3, "in");
/** IZ5: uitsnede = voorwerp + 2 × 1,0. */
const uitsnede = (x: number) => x + 2 * 1.0;
/** IZ6, K10, V145: een lip is ten hoogste de hoogte van het plateau − 2. */
const lip = (helft: number, H: number) => Math.min(helft, H - 2);

// De cellen (MR1): netto Li − 2p × Wi − 2p, Hr = Hi − p.
const leeg = { l: 200 - 2 * p, b: 130 - 2 * p, h: 70 - p };
const magneet = { l: 200 - 2 * p, b: 110 - 2 * p, h: 70 - p };
const drie = vakMaten(gelijkeIndeling("lengte", [3]), bouwBak(200, 130, 70, t, p).netto, ts);
// Het flesje van de Magneetdoos met inzet (bijlage 2): 120 × 40 × 24, op zijn kant.
const flesje = { l: 120, b: 40, h: 24 };
const fP = { l: plateau(magneet.l), b: plateau(magneet.b) };
const fH = hoogteLippen(magneet.h, flesje.h);
const fU = { l: uitsnede(flesje.l), b: uitsnede(flesje.b) };

describe("stap C: de nieuwe hoofdstukken staan in het regeldocument", () => {
  it("H29 Gevouwen inzet staat tussen H28 en H30; 28.10, 28.11, 30.3 en 27.21 bestaan; akkoord bij STOP 1 van 0.8.7 (7 dec 2026)", () => {
    expect(heel).toMatch(/^## 29\. Gevouwen inzet \(vanaf 0\.8\.7\)$/m);
    expect(heel.indexOf("## 28. Magneetsluiting")).toBeLessThan(heel.indexOf("## 29. Gevouwen inzet"));
    expect(heel.indexOf("## 29. Gevouwen inzet")).toBeLessThan(heel.indexOf("## 30. Opening"));
    for (const kop of ["### 28.10 Magneetdoos als basisdoos", "### 28.11 Magneet op een lade, klep, dekseltje of deurtje", "### 30.3 Venster", "### 27.21 Herstel van 0.8.6"]) expect(heel, kop).toContain(kop);
    for (const deel of [h29, tussen("### 28.10", "### 28.11"), tussen("### 28.11", "## 29."), tussen("### 30.3"), tussen("### 27.21", "## 28.")]) expect(deel).toMatch(/\*\*Akkoord 0\.8\.7\*\* \(besluit gebruiker, 7 dec 2026/);
  });

  it.each([
    ["IZ (inzet)", reeks("IZ", 1, 16), "## 29. Gevouwen inzet", "## 30."],
    ["MG17–MG21 (Magneetdoos als basisdoos)", reeks("MG", 17, 21), "### 28.10", "### 28.11"],
    ["MG22–MG26 (magneet op een module)", reeks("MG", 22, 26), "### 28.11", "## 29."],
    ["VN (venster)", reeks("VN", 1, 6), "### 30.3", undefined],
    ["HS (herstel)", reeks("HS", 1, 10), "### 27.21", "## 28."],
  ])("%s: elke regel heeft een nummer, op zijn plaats", (_n, codes, van, tot) => {
    const deel = tussen(van, tot);
    expect(deel.length, van).toBeGreaterThan(0);
    expect(codes.filter((c) => !deel.includes(`| ${c} |`))).toEqual([]);
  });

  it("elke nieuwe regel heeft een voorbeeld met getallen", () => {
    const rijen = heel.split(/\r?\n/).filter((r) => /^\| (IZ\d+|MG(1[7-9]|2\d)|VN\d|HS([1-9]|10)) \|/.test(r)); // HS11–HS28 zijn van 0.8.8 (h27-regeldocument-088)
    expect(rijen.length).toBe(16 + 10 + 6 + 10);
    expect(rijen.filter((r) => !/Voorbeeld: .*\d/.test(r)).map((r) => r.slice(0, 7))).toEqual([]);
  });

  it("elke maat die het bouwplan 'voorstel' noemt, staat er als voorstel (STOP 1)", () => {
    for (const c of ["IZ3", "IZ6", "IZ7", "IZ13", "MG22", "VN2", "VN3", "VN5"]) expect(rij(c), c).toMatch(/voorstel/i);
  });

  it("de besluiten V142–V154 (akkoord bij STOP 1) staan in 27.19 en noemen hun regel", () => {
    const lijst = tussen("### 27.19", "### 27.20");
    for (const v of reeks("V", 142, 154)) expect(lijst, v).toMatch(new RegExp(`\\| ${v} \\| \\*\\*Besluit 0\\.8\\.7\\*\\*`));
  });

  it("de keuzes K1–K10 van 0.8.7 staan met getallen in H29 (29.7), voor STOP 1", () => {
    const lijst = tussen("### 29.7", "### 29.8");
    for (const k of reeks("K", 1, 10)) expect(lijst, k).toMatch(new RegExp(`\\| ${k} \\|.*\\d`));
  });
});

describe("bewaard voor later (bouwplan 0.8.7, 2.1): BL1 en BL2 (BL3)", () => {
  it("BL1 staat in de tabel 'Later' van 27.10 en van 30.2", () => {
    for (const deel of [tussen("### 27.10", "### 27.11"), tussen("### 30.2", "### 30.3")]) expect(deel).toMatch(/\| BL1: lades boven elkaar aan dezelfde kant, met de constructie van de Ladekast.*\| 0\.9/);
  });
  it("BL2 staat in de tabel 'Later' van H29", () => {
    expect(tussen("### 29.6", "### 29.7")).toMatch(/\| BL2: een SVG-pad inlezen als uitsnede van een inzet.*\| (later|0\.9 \(kandidaat\))/); // bouwplan 0.8.8, FB2: bewaard voor 0.9
  });
  it("de verwijzingen in de code (BL4) en in plan 0.8.5 (I15, I16, BL6)", () => {
    // 0.9.5, stap C deel 5, LK3 (V454): de verwijzing // BL1 werd een verwijzing naar LK1–LK3 (BL1 is klaar in 0.9.5)
    expect(readFileSync("src/boxbuilder/kern/modulair/gereedschap.ts", "utf8")).toContain("// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)");
    const plan = readFileSync("docs/Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten.md", "utf8");
    expect(plan).toMatch(/\| I15 \|.*BL1/);
    expect(plan).toMatch(/\| I16 \|.*BL2/);
    const status = readFileSync("docs/status/0.8.7-inzet.md", "utf8");
    expect(status).toMatch(/\| BL1 \|.*\| bewaard \|/);
    expect(status).toMatch(/\| BL2 \|.*\| bewaard \|/);
  });
});

describe("H29: de voorbeelden rekenen na", () => {
  it("IZ3 (V142, V143), Lege basisdoos: plateau, rillijnen, zijde, uitslag en lijmlip", () => {
    const P = { l: plateau(leeg.l), b: plateau(leeg.b) };
    const H = hoogteZonder(leeg.h);
    expect([P.l, P.b, H]).toEqual([198.5, 128.5, 34.5]);
    const r = rij("IZ3");
    expect(r).toContain(m(leeg.l, leeg.b, leeg.h));
    expect(r).toContain(`plateau ${m(P.l, P.b)}`);
    expect(r).toContain(`tussen de rillijnen ${m(tussenRil(P.l), tussenRil(P.b))}`);
    expect(r).toContain(`zijde ${g(zijde(H))}`);
    expect(r).toContain(`uitslag ${m(uitslag(P.l, H), uitslag(P.b, H))}`);
    expect(r).toContain(`lijmlip 12 × ${g(lijmlip(H))}`);
    expect(rij("IZ7")).toContain(`${g(leeg.h)} ÷ 2 = ${g(leeg.h / 2)} → ${g(H)}`);
  });

  it("IZ5, IZ6, IZ7 (V144, V145), Magneetdoos met inzet: het flesje, de uitsnede, de lippen en de hoogte", () => {
    expect([fP.l, fP.b, fH, fU.l, fU.b]).toEqual([198.5, 108.5, 54.5, 122, 42]);
    expect(rij("IZ5")).toContain(`${m(flesje.l, flesje.b, flesje.h)} → uitsnede ${m(fU.l, fU.b)}`);
    expect(rij("IZ7")).toContain(`${g(magneet.h)} − ${g(flesje.h / 2)} − 3 = ${g(magneet.h - flesje.h / 2 - 3)} → ${g(fH)}`);
    expect(rij("IZ6")).toContain(`2 lippen van ${m(fU.l, lip(fU.b / 2, fH))}`);
    expect(rij("IZ6")).toContain(`ten hoogste ${g(fH - 2)}`);
    // stersnede: cirkel Ø 30 → Ø 32, 8 lippen van 16 in de Lege basisdoos (34,5); in een plateau van 12 hoog: lip 10, midden open Ø 12
    expect(lip(uitsnede(30) / 2, hoogteZonder(leeg.h))).toBe(16);
    expect(lip(uitsnede(30) / 2, 12)).toBe(10);
    expect(rij("IZ6")).toContain("8 lippen van 16");
    expect(rij("IZ6")).toContain(`midden open, Ø ${g(2 * (16 - lip(16, 12)))}`);
  });

  it("IZ3, IZ8, IZ9: de uitslag van de Magneetdoos met inzet, de plaatsmaten en de afstand tot de vouwlijn", () => {
    const u = { l: uitslag(fP.l, fH), b: uitslag(fP.b, fH) };
    expect([u.l, u.b]).toEqual([306, 216]); // HS15 (was 306,5 × 216,5)
    expect(rij("IZ8")).toContain(`uitslag ${m(u.l, u.b)} past op 500 × 700`);
    const links = (tussenRil(fP.l) - fU.l) / 2;
    const voor = (tussenRil(fP.b) - fU.b) / 2;
    expect([links, voor]).toEqual([38, 33]);
    expect(rij("IZ9")).toContain(`plaatsmaten ${g(links)} en ${g(voor)}; maat ${m(fU.l, fU.b)}`);
    expect(rij("IZ8")).toContain(`${g(links)} − 7,5 = ${g(links - 7.5)}`);
  });

  it("IZ13: kaders; IZ16: drie gelijke inzetten in de Lege basisdoos met 3 vakken", () => {
    expect(rij("IZ13")).toContain(`${g(magneet.h)} − 3 = ${g(magneet.h - 3)}`);
    expect(plateau(40.6)).toBe(39.5);
    expect(rij("IZ13")).toContain("40,6 → 39,5");
    const vak = drie.rijen[0]!.vakken[0]!;
    expect(rij("IZ16")).toContain(`${m(vak, drie.rijen[0]!.maat)} → plateau ${m(plateau(vak), plateau(drie.rijen[0]!.maat))}`);
  });

  it("IZ12: weigeringen (cel met een lade, een losse bak, een eigen ruimte, zonder vloer) staan in de rij", () => {
    expect(rij("IZ12")).toMatch(/lade.*losse bak.*eigen ruimte.*zonder vloer/);
  });
});

describe("28.10 en 28.11: de voorbeelden rekenen na", () => {
  const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
  const metLade = (h1: number): Ontwerp => {
    const o = voorbeeld("leeg");
    return {
      ...o,
      parameters: { ...o.parameters, Li: par(200), Wi: par(110), Hi: par(70) },
      modulair: { basis: "bak", ruimte: { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: { "0.0": [{ hoogte: par(h1), module: { soort: "lade", kant: "voor" }, dek: { soort: "vast" } }, {}] } } },
    } as Ontwerp;
  };

  it("MG17, MG18: de Magneetdoos als basisdoos: de bak en de kast van MG14", () => {
    const bak = bouwBak(200, 110, 70, t, p);
    expect(rij("MG17")).toContain(`bak karton buiten ${m(bak.karton.lengte, bak.karton.breedte, bak.karton.hoogte)}`);
    expect(rij("MG18")).toContain("K1 = K3 = 210,5 × 118,5; K2 = 210,5 × 72,5; K4 = 210,5 × 72");
  });

  it("MG20 (V149): de magneten boven de volle opening van een lade voor (Magneetdoos met lade)", () => {
    const r = berekenTemplate(metLade(30));
    const o = r.modulair!.openingen!.find((x) => x.kant === "voor")!;
    expect([o.z1, o.strookBoven]).toEqual([29.5, 42.5]);
    const y = op05(o.z1 + Math.max(3 + 5, 5 + 5));
    expect(y).toBe(39.5);
    expect(rij("MG20")).toContain(`${g(o.z1)} + 10 = ${g(o.z1 + 10)} → y = ${Math.ceil(o.z1 + 10)}`);
    expect(rij("MG20")).toContain(`strook boven ${m(204, o.strookBoven)}`);
    const hoog = berekenTemplate(metLade(60)).modulair!.openingen!.find((x) => x.kant === "voor")!;
    expect(hoog.z1).toBe(59.5);
    expect(rij("MG20")).toContain(`${g(hoog.z1)} + 10 = ${g(hoog.z1 + 10)} > 72 − 10 = 62`);
  });

  it("MG22 (V150): de ladevanger: de diepte van de lade en de tussenlaag", () => {
    const D = 110 + t;
    const zonder = rondKarton(D - 4 * p - 1, "in");
    const met = rondKarton(D - 4 * p - 0.1, "in");
    expect([zonder, met]).toEqual([110, 111]);
    // de lade van de Magneetdoos met lade heeft nu de stopstrook: bodem 189 × 106 (diepte 110)
    const lb = berekenTemplate(metLade(30)).karton.find((k) => k.code === "LB1")!;
    expect([lb.lengte, lb.breedte]).toEqual([189, zonder - 2 * t]);
    const laag = 2 * p + (D - 4 * p - met);
    expect(rij("MG22")).toContain(`diepte ${g(zonder)} → ${g(met)}; bodem ${m(189, met - 2 * t)}; tussenlaag ${g(laag)}`);
  });

  it("MG23 (V151): het magneetvlak onder de vrije rand van de klep (Doos met luikjes, KL1)", () => {
    const c = cellenVan(voorbeeld("luikjes")).find((x) => x.pad === "0.0.0")!;
    const plaat = c.dek!.plaat;
    expect([plaat.lengte, plaat.breedte]).toEqual([75.5, 85]);
    // de vrije rand (voor) van de klep (karton) tot het karton van het vlak tegen de voorwand (de beklede wand − p)
    const kl = berekenTemplate(voorbeeld("luikjes")).blokken.find((b) => b.code === "KL1")!;
    const spleet = (90 - 2 * p) / 2 - p - kl.max[2];
    expect(Math.round(spleet * 100) / 100).toBe(1.2);
    const breed = op05(10 + 10 + spleet);
    expect(breed).toBe(21.5);
    const lengte = rondKarton(c.netto.lengte, "in");
    const steun = rondKarton(c.draagTop! + p - ts - p, "in");
    expect([lengte, steun]).toEqual([73, 64]);
    expect(rij("MG23")).toContain(`magneetvlak ${m(lengte, breed)} op een steun van ${m(lengte, steun)}`);
    expect(rij("MG23")).toContain(`10 + 10 + ${g(spleet)} = ${g(10 + 10 + spleet)} → ${g(breed)}`);
  });

  it("MG24 (V152): de aanslag met magneet bij het deurtje (Doos met luikjes, DE1)", () => {
    const r = berekenTemplate(voorbeeld("luikjes"));
    const de = r.blokken.find((b) => b.code === "DE1")!;
    const as = r.blokken.find((b) => b.code === "AS1")!;
    const c = cellenVan(voorbeeld("luikjes")).find((x) => x.pad === "0.2.0")!;
    const rand = c.deur!.gebied.x1 - 244 / 2; // de rechterrand van de opening, in de doos
    const s = rand - de.max[0];
    expect(Math.round(s * 100) / 100).toBe(1.6);
    const voor = op05(s + 10 + 10);
    const achter = as.max[0] - rand;
    expect([voor, Math.round(achter * 100) / 100, Math.round((rand - as.min[0]) * 100) / 100]).toEqual([22, 3, 5]);
    expect(rij("MG24")).toContain(`${g(s)} + 10 + 10 = ${g(s + 20)} → ${g(voor)} voor de opening`);
    expect(rij("MG24")).toContain(`${g(voor + achter)} breed`);
  });
});

describe("30.3 venster: de voorbeelden rekenen na", () => {
  it("VN2–VN5, de klep KL1 van de Doos met luikjes (75,5 × 85)", () => {
    const v = { l: 75.5 - 40, b: 85 - 40 };
    expect(rij("VN2")).toContain(`venster ${m(v.l, v.b)}`);
    expect(rij("VN3")).toContain(`gat in de spiegel ${m(v.l + 2, v.b + 2)}`);
    expect(rij("VN3")).toContain(`flap ${g(Math.min(t + 15, v.l / 2, t + 20 - 1))}`);
    expect(rij("VN4")).toContain(`folie ${m(v.l + 20, v.b + 20)}`);
    expect(rij("VN5")).toContain("20 − 10 − 5 = 5");
    expect(rij("VN2")).toContain("55 − 40 = 15 < 20");
  });
});

describe("27.21 herstel: de voorbeelden noemen de getallen van stap B", () => {
  it("HS1–HS10", () => {
    expect(rij("HS1")).toContain("52 %");
    expect(rij("HS3")).toContain("weiger.openingBoven");
    expect(rij("HS4")).toMatch(/31,5.*82/);
    expect(rij("HS9")).toContain("midden 125,5, straal 11");
    expect(rij("HS10")).toMatch(/30 referenties.*840 van 840/);
  });
});

describe("stap C: de schetsen (docs/0.8.7/schets/)", () => {
  it.each([
    ["inzet-uitslag.svg", ["198 × 128", "34,25", "266,5 × 196,5", "12", "33,25"]],
    ["uitsnede-lippen.svg", ["122 × 42", "21", "Ø 32", "16"]],
    ["inzet-in-cel.svg", ["69,8", "54,5", "24", "12"]],
    ["ladevanger.svg", ["111", "0,6", "112"]],
    ["magneetvlak-klep.svg", ["21,5", "64", "1,2", "10"]],
    ["aanslag-magneet.svg", ["22", "25", "1,6", "10"]],
    ["venster-folie.svg", ["35,5 × 45", "37,5 × 47", "55,5 × 65", "17"]],
  ])("%s bestaat, als SVG en als PNG, en toont de maten", (naam, maten) => {
    const pad = `docs/0.8.7/schets/${naam}`;
    expect(existsSync(pad), pad).toBe(true);
    expect(existsSync(`docs/0.8.7/schets/png/${naam.replace(/\.svg$/, ".png")}`), "png").toBe(true);
    const svg = readFileSync(pad, "utf8");
    expect(svg).toMatch(/^<svg /);
    for (const maat of maten) expect(svg, `${naam}: ${maat}`).toContain(`>${maat}`);
  });
});
