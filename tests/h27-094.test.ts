// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap B (MT50): de regels VV1–VV7, SPI1–SPI3, BE1–BE5,
// VM1–VM4 en O5-1 staan in het regeldocument (27.27), elk met een voorbeeld met getallen. Deze test rekent de getallen
// na: de maten van de cellen, de platen en het venster met de echte functies van de kern (`cellenVan`, `berekenTemplate`,
// `vensterStandaard`, `folieMaat`, `rondKarton`); de nieuwe formules (de boog, de inkepingen, het plateau, de maat van het
// voorwerp) met de formule van de regel. De kern van de nieuwe delen toetst stap C. Ook: de besluiten (27.28), het
// gegevensmodel, de stand 0.9.4 (27.10) en G25 (de nieuwe voorvoegsels staan alleen hier).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { folieMaat, vensterStandaard } from "../src/boxbuilder/kern/modulair/module/venster";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { STANDAARD_VOORWERPEN } from "../src/boxbuilder/kern/voorwerpen";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot?: string) => {
  const a = heel.indexOf(van);
  if (a < 0) return "";
  const b = tot ? heel.indexOf(tot, a + van.length) : -1;
  return heel.slice(a, b < 0 ? undefined : b);
};
const h2727 = tussen("### 27.27 Vrije vorm", "### 27.28");
const h2728 = tussen("### 27.28 Besluiten 0.9.4", "## 28. Magneetsluiting");
const stand = heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.4**")) ?? "";
const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
/** Een getal zoals het document het schrijft: 2,99. */
const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
const neer = (x: number) => rondKarton(x, "in");
const op = (x: number) => rondKarton(x, "om");

const p = 0.2;
const t = 2;
const o = 15;
const ts = t + 2 * p;

const cel = (ont: Ontwerp, pad: string) => {
  const c = cellenVan(ont).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}`);
  return c;
};
const karton = (ont: Ontwerp, code: string) => {
  const k = berekenTemplate(ont).karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code}`);
  return k;
};

/** VV2: het aantal zijden van een volle cirkel met straal r: stappen van ten hoogste 10° en ten hoogste 3 mm. */
const zijden = (r: number) => Math.max(36, Math.ceil(Math.PI / Math.asin(1.5 / r)));
const zijde = (r: number, n: number) => 2 * r * Math.sin(Math.PI / n);
/** De omtrek van een ovaal (halve assen a en b) als veelhoek met n zijden (VV2: n van de grootste halve as). */
const ovaalOmtrek = (a: number, b: number) => {
  const n = zijden(Math.max(a, b));
  const pt = (i: number) => [a * Math.cos((2 * Math.PI * i) / n), b * Math.sin((2 * Math.PI * i) / n)] as const;
  let som = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pt(i);
    const [x2, y2] = pt(i + 1);
    som += Math.hypot(x2 - x1, y2 - y1);
  }
  return { n, som };
};
/** VV3: de flap: t + o, ten hoogste de helft van de kleinste zijde (V33) en t + de afstand tot de plaatrand − 1 (V44). */
const flap = (diepte: number, kleinste: number, afstand: number) => Math.min(diepte + o, kleinste / 2, t + afstand - 1);

describe("27.27: de regels staan er, elk met een voorbeeld (MT50)", () => {
  it("de paragraaf staat tussen 27.26 en 28, met de bron, de test en de schetsen", () => {
    expect(h2727).toContain("**Voorstel 0.9.4**");
    expect(heel.indexOf("### 27.26 Besluiten 0.9.3")).toBeLessThan(heel.indexOf("### 27.27 Vrije vorm"));
    expect(heel.indexOf("### 27.28 Besluiten 0.9.4")).toBeLessThan(heel.indexOf("## 28. Magneetsluiting"));
    for (const x of ["F4b", "F4c", "F4d", "F5", "F6", "O5", "I6", "I10", "I14", "MR8", "K11", "K12", "K13", "K14", "G22", "E2", "`tests/h27-094.test.ts`", "`docs/0.9.4/schets/`", "`scripts/schets-094.py`"]) expect(h2727, x).toContain(x);
  });
  it.each([...reeks("VV", 1, 7), ...reeks("SPI", 1, 3), ...reeks("BE", 1, 5), ...reeks("VM", 1, 4), "O5-1"])("%s heeft een rij met een voorbeeld met getallen", (c) => {
    const r = rij(h2727, c);
    expect(r, c).not.toBe("");
    expect(r).toContain("Voorbeeld");
    expect(r.slice(r.indexOf("Voorbeeld"))).toMatch(/\d/);
  });
  it("twee woorden die al bezet zijn: acrylspiegel en het plateau van grijsbord (V363)", () => {
    expect(h2727).toContain("De spiegel van K11 heet daarom **acrylspiegel** (SPI)");
    expect(h2727).toContain("**plateau van grijsbord**");
    for (const r of ["DT6", "VN3", "IZ3", "IZ7"]) expect(h2727, r).toContain(r);
    expect(rij(h2728, "V363")).toContain("acrylspiegel");
  });
  it("de stand 0.9.4 in 27.10 noemt elke functie en haar regels", () => {
    for (const x of ["F4b", "VV1–VV5", "F4c", "VV6", "F4d", "SPI1–SPI3", "F5", "VV7", "F6", "BE1–BE5", "VM1–VM4", "O5-1", "27.27", "27.28"]) expect(stand, x).toContain(x);
    expect(heel.indexOf("**Stand 0.9.3**")).toBeLessThan(heel.indexOf("**Stand 0.9.4**"));
  });
  it("G25: VV, SPI, BE en VM staan alleen in 27.27, 27.28 en de stand 0.9.4", () => {
    const tel = (bron: string, v: string) => [...bron.matchAll(new RegExp(`(?<![A-Za-z0-9])${v}\\d`, "g"))].length;
    for (const v of ["VV", "SPI", "BE", "VM"]) {
      expect(tel(heel, v), v).toBeGreaterThan(0);
      expect(tel(heel, v), v).toBe(tel(h2727 + h2728 + stand, v));
    }
    // de voorvoegsels van eerdere rondes blijven in hun eigen paragrafen (h25-090, h27-092, h27-093)
    for (const v of ["LI", "GL", "KT", "VZ", "SF", "VL", "DH", "LW", "DI", "LP", "TG", "HT", "VT", "PN", "MF", "SV", "RS", "VO"]) expect(tel(h2727 + h2728 + stand, v), v).toBe(0);
  });
});

describe("27.27: één vorm, de boog, het gat en het venster (VV)", () => {
  const leeg = voorbeeld("leeg", "nl");

  it("VV1, VV5: het cirkelgat Ø 30 midden op de wand B (204 × 72) van de Lege basisdoos houdt OP3", () => {
    const b = karton(leeg, "B");
    expect([b.lengte, b.breedte]).toEqual([204, 72]);
    const x = b.lengte / 2;
    const y = b.breedte / 2;
    expect(rij(h2727, "VV1")).toContain(`midden x = ${g(x)}, y = ${g(y)}; omvattende rechthoek 30 × 30, van ${g(x - 15)} tot ${g(x + 15)} en van ${g(y - 15)} tot ${g(y + 15)}; de omtrek heeft ${zijden(15)} punten`);
    expect(y - 15).toBeGreaterThanOrEqual(8);
    expect(rij(h2727, "VV5")).toContain(`${g(y - 15)} boven de onderrand en ${g(x - 15)} van de zijrand (≥ 8)`);
    // V397: de wand met een gat heet WG# (OP4)
    expect(rij(h2727, "VV5")).toContain(`"WG1 Wand met gat ${b.lengte} × ${b.breedte} met gat (cirkel) 30 × 30"`);
  });

  it("VV2: de zijden van een boog: ten hoogste 10° en ten hoogste 3", () => {
    const r = rij(h2727, "VV2");
    for (const straal of [10, 15, 20, 60]) {
      const n = zijden(straal);
      expect(zijde(straal, n)).toBeLessThanOrEqual(3);
      expect(n).toBeGreaterThanOrEqual(36);
      expect(r, String(straal)).toContain(`r = ${straal}: ${n} zijden van ${g(zijde(straal, n))}`);
    }
    expect(r).toContain(`in stappen van 10° waren ze ${g(zijde(20, 36))}`);
    // GP3: tot een straal van 17,2 is een zijde van 10° niet langer dan 3 (V364)
    expect(zijde(17.2, 36)).toBeLessThanOrEqual(3);
    expect(zijde(17.3, 36)).toBeGreaterThan(3);
    expect(r).toContain("boven 17,2");
  });

  it("VV3: het cirkelgat Ø 30: de flap is 15, 19 inkepingen, 4,95 uit elkaar, 14 lang", () => {
    const r = rij(h2727, "VV3");
    const f = flap(t, 30, 21);
    expect(f).toBe(15);
    expect(r).toContain(`flap min(2 + 15; 15; 2 + 21 − 1) = ${f}`);
    const omtrek = zijden(15) * zijde(15, zijden(15));
    const n = Math.ceil(omtrek / 5);
    expect(r).toContain(`de boog van ${g(omtrek, 1)} (${zijden(15)} zijden) krijgt ⌈${g(omtrek, 1)} ÷ 5⌉ = ${n} inkepingen, ${g(omtrek / n)} uit elkaar, elk ${15 - 1} lang`);
  });

  it("VV4: één plaat met 4 + 36 randvlakken", () => {
    expect(rij(h2727, "VV4")).toContain(`4 + ${zijden(15)} randvlakken`);
  });

  it("VV6: KL1 met een ovaal venster 35,5 × 45: flap 17, 26 inkepingen, folie 55,5 × 65, gat in het binnenvel 37,5 × 47", () => {
    const luikjes = voorbeeld("luikjes", "nl");
    const kl1 = karton(luikjes, "KL1");
    expect([kl1.lengte, kl1.breedte]).toEqual([75.5, 85]);
    const v = vensterStandaard(kl1.lengte, kl1.breedte)!;
    expect([v.l, v.b]).toEqual([35.5, 45]);
    const r = rij(h2727, "VV6");
    expect(r).toContain(`KL1 met een ovaal venster ${g(v.l)} × ${g(v.b)} op 20 van elke rand`);
    expect(r).toContain(`flap min(17; ${g(v.l / 2)}; 2 + 20 − 1) = ${flap(t, v.l, 20)}`);
    const { n, som } = ovaalOmtrek(v.b / 2, v.l / 2);
    const k = Math.ceil(som / 5);
    expect(r).toContain(`de ovaal (${n} zijden, VV2; omtrek ${g(som, 1)}) krijgt ${k} inkepingen, ${g(som / k)} uit elkaar`);
    const f = folieMaat(v);
    expect(r).toContain(`folie ${g(f.lengte)} × ${g(f.breedte)}`);
    expect(r).toContain(`gat in het binnenvel een ovaal ${g(v.l + 2)} × ${g(v.b + 2)}`);
  });

  it("VV7: de parser verandert niet; de inzet wordt niet bekleed (V368)", () => {
    expect(rij(h2727, "VV7")).toContain("De parser `kern/svgpad.ts` verandert niet");
    expect(rij(h2727, "VV7")).toContain("Inzet met eigen vorm");
    expect(rij(h2728, "V368")).toContain("Verschil met VV7");
  });
});

describe("27.27: de acrylspiegel (SPI)", () => {
  const luikjes = voorbeeld("luikjes", "nl");
  const kl1 = karton(luikjes, "KL1");
  const kl = cel(luikjes, "0.0.0");
  const d = 1;

  it("SPI1: standaard de plaat − 20 rondom; 14 rondom wordt geweigerd", () => {
    const r = rij(h2727, "SPI1");
    expect(r).toContain(`KL1 ${g(kl1.lengte)} × ${g(kl1.breedte)}: acrylspiegel ${g(kl1.lengte - 40)} × ${g(kl1.breedte - 40)} × ${d}`);
    expect(r).toContain(`een acrylspiegel van ${g(kl1.lengte - 28)} × ${g(kl1.breedte - 28)} (14 rondom): geweigerd`);
    for (const x of ["schuifdeksel", "venster", "knop", "ten minste 5"]) expect(r, x).toContain(x);
  });
  it("SPI2: het binnenvel 71,5 × 81 heeft een venster 3 kleiner rondom dan de acrylspiegel", () => {
    const bl = kl1.lengte - 4;
    const bb = kl1.breedte - 4;
    expect(rij(h2727, "SPI2")).toContain(`binnenvel ${g(bl)} × ${g(bb)} met een venster van ${g(kl1.lengte - 40 - 6)} × ${g(kl1.breedte - 40 - 6)}`);
  });
  it("SPI3: de deksteun blijft; de klep hangt d lager; DK8 en het dekseltje onder K3 rekenen met d", () => {
    const r = rij(h2727, "SPI3");
    const steun = kl.dek!.top;
    const as = steun + p;
    expect(steun).toBe(66.5);
    expect(r).toContain(`deksteun ${g(steun)} (blijft); het laagste punt van de klep dicht ${g(as)} − 1 = ${g(as - d)} boven de vloer`);
    expect(r).toContain(`de bak binnen 93,5 − 1 = ${g(93.5 - d)} hoog`);
    expect(rij(heel, "DK8")).toContain("losse bak binnen 112 × 138 × 93,5");
    const naai = cel(voorbeeld("naaidoos", "nl"), "0.1.0").netto;
    const exact = naai.hoogte - 0.5 - ts - p - d;
    expect(r).toContain(`${g(naai.hoogte)} − 0,5 − 2,4 − 0,2 − 1 = ${g(exact)} → ${g(neer(exact))} (was ${g(neer(exact + d))})`);
    expect(r).toContain(`"Acrylspiegel (rechthoek) ${g(kl1.lengte - 40)} × ${g(kl1.breedte - 40)} × 1"`);
    expect(rij(h2728, "V370")).toContain("Verschil met SPI3");
    expect(rij(h2728, "V371")).toContain("Verschil met het voorstel van de overdracht");
  });
});

describe("27.27: het plateau van grijsbord (BE)", () => {
  const naai = cel(voorbeeld("naaidoos", "nl"), "0.1.0").netto;
  const fles = STANDAARD_VOORWERPEN[0]!;
  const L = neer(naai.lengte - 2 - 2 * p);
  const B = neer(naai.breedte - 2 - 2 * p);
  const gl = op(fles.l + 2 + 2 * p);
  const gb = op(fles.b + 2 + 2 * p);
  const Hc = naai.hoogte;
  const blok = 3 * t + 2 * p;

  it("BE1: de plaat van het plateau in de Naaidoos, vak 2", () => {
    expect([naai.lengte, naai.breedte]).toEqual([118.6, 149.6]);
    expect(rij(h2727, "BE1")).toContain(`(${g(naai.lengte)} × ${g(naai.breedte)}): het plateau ${g(L)} × ${g(B)}; 3 lagen: 3 × ${g(L)} × ${g(B)}`);
  });
  it("BE2: het gat ligt midden in het plateau en houdt OP3", () => {
    expect(fles).toMatchObject({ id: "flesje", vorm: "afgerond", l: 120, b: 40, h: 24 });
    const kort = (B - gl) / 2;
    const lang = (L - gb) / 2;
    expect(Math.min(kort, lang)).toBeGreaterThanOrEqual(8);
    expect(rij(h2727, "BE2")).toContain(`het gat ligt ${g(kort)} van de korte en ${g(lang)} van de lange randen`);
  });
  it("BE3: het gat 122,5 × 42,5; door: steun 20, P 26,6; bed: steun 70, P 76,6, het flesje 3,2 onder de bovenkant", () => {
    const r = rij(h2727, "BE3");
    expect(r).toContain(`gat ${g(fles.l + 2 + 2 * p)} × ${g(fles.b + 2 + 2 * p)} → ${g(gl)} × ${g(gb)}`);
    const pDoor = Math.min(fles.h + 3, Hc - 1);
    const steunDoor = neer(pDoor - p - blok);
    expect(r).toContain(`P = min(${g(fles.h + 3)}; ${g(Hc - 1)}) = ${g(pDoor)}; steun ${g(pDoor)} − 0,2 − ${g(blok)} = ${g(pDoor - p - blok)} → ${g(steunDoor)}; P = ${g(steunDoor + p + blok)}; het flesje ${g(steunDoor + p + blok - fles.h)} onder de bovenkant`);
    const diepte = 2 * t;
    const pBed = Math.min(Hc - 1, Hc - 3 - fles.h + diepte);
    const steunBed = neer(pBed - p - blok);
    const P = steunBed + p + blok;
    expect(r).toContain(`P = min(${g(Hc - 1)}; ${g(Hc)} − 3 − ${fles.h} + ${diepte} = ${g(Hc - 3 - fles.h + diepte)}) = ${g(pBed)}; steun ${g(pBed)} − ${g(p + blok)} = ${g(pBed - p - blok)} → ${g(steunBed)}; P = ${g(P)}`);
    expect(r).toContain(`op ${g(P)} − ${diepte} + ${fles.h} = ${g(P - diepte + fles.h)}, ${g(Hc - (P - diepte + fles.h))} onder de bovenkant van de cel`);
    expect(Hc - (P - diepte + fles.h)).toBeGreaterThanOrEqual(3);
    expect(rij(h2728, "V373")).toContain("Verschil met BE3");
  });
  it("BE4: flap 19 (bed) en 17,25 (door, V44, V383); bedvel 120 × 40", () => {
    const r = rij(h2727, "BE4");
    expect(r).toContain(`bed: flap min(4 + 15; ${g(gb / 2)}) = ${Math.min(2 * t + o, gb / 2)}`);
    expect(r).toContain(`bedvel ${g(gl)} − 0,4 − 2 = ${g(gl - 2 * p - 2)} → ${g(neer(gl - 2 * p - 2))} en ${g(gb)} − 2,4 = ${g(gb - 2 * p - 2)} → ${g(neer(gb - 2 * p - 2))}: ${g(neer(gl - 2 * p - 2))} × ${g(neer(gb - 2 * p - 2))}`);
    // V383: aan de onderkant ligt de flap buiten het gat; V44 met de kleinste afstand tot de rand (12,25)
    const afst = Math.min((147 - gl) / 2, (116 - gb) / 2);
    expect(r).toContain(`Door: flap min(6 + 15; ${g(gb / 2)}; 6 + ${g(afst)} − 1) = ${g(Math.min(3 * t + o, gb / 2, 3 * t + afst - 1))}`);
  });
  it("BE5: het bovenvel 158 × 189 en de steunen rondom", () => {
    const r = rij(h2727, "BE5");
    expect(r).toContain(`bovenvel ${g(L + 2 * (3 * t + o))} × ${g(B + 2 * (3 * t + o))}`);
    expect(r).toContain("2 × 118,5 × 70 en 2 × 144,5 × 70");
    expect(rij(heel, "VZ2")).toContain("2 × 118,5 × 12 (achter, voor; zij lopen door) en 2 × 144,5 × 12");
  });
});

describe("27.27: de maat van het voorwerp (VM)", () => {
  const fles = STANDAARD_VOORWERPEN[0]!;

  it("VM1: het flesje: leeg vak 122 × 42, met een inzet 135 × 55, met een plateau 141 × 61", () => {
    const r = rij(h2727, "VM1");
    const leeg = (x: number) => x + 2;
    const inzet = (x: number) => x + 2 + 2 * 0.5 + 2 * 6;
    const plateau = (x: number) => x + 2 + 2 * p + 2 * 8 + 2 * p + 2;
    expect(r).toContain(`leeg vak ${leeg(fles.l)} × ${leeg(fles.b)}; met een inzet ${inzet(fles.l)} × ${inzet(fles.b)}; met een plateau ${g(plateau(fles.l))} → ${g(op(plateau(fles.l)))} en ${g(plateau(fles.b))} → ${g(op(plateau(fles.b)))}`);
  });
  it("VM2: de Lege basisdoos groeit: Li 222,5; Wi blijft 130; Hi 83,5", () => {
    const r = rij(h2727, "VM2");
    const li = op(220 + 2 + 2 * p);
    const hi = op(80 + 3 + p);
    expect(r).toContain(`het vak 222 × 62; Li = 222 + 0,4 = ${g(222 + 2 * p)} → ${g(li)}; Wi blijft 130 (62 past); Hi: 80 + 3 + 0,2 = ${g(83 + p)} → ${g(hi)}`);
    expect(62).toBeLessThanOrEqual(cel(voorbeeld("leeg", "nl"), "0.0.0").netto.breedte);
    expect(rij(h2728, "V375")).toContain("Verschil met VM2");
  });
  it("VM3: de rij neemt de grootste maat (42) en meldt het", () => {
    expect(rij(h2727, "VM3")).toContain(`het flesje (${fles.b + 2}) en een pen 140 × 12 × 12 (${12 + 2}): de rij is ${Math.max(fles.b + 2, 14)}`);
  });
  it("VM4: de keten naar boven: bak 222,5, cel 228,9, doos 229,5; hoogte 83,5, 86,7, 87", () => {
    const r = rij(h2727, "VM4");
    const bak = op(222 + 2 * p);
    const celL = bak + 2 * t + 2 * p + 2 * 1;
    expect(r).toContain(`de bak Li = 222 + 0,4 = ${g(222 + 2 * p)} → ${g(bak)}; de cel ${g(bak)} + 4 + 0,4 + 2 = ${g(celL)}; de doos Li = ${g(celL)} + 0,4 = ${g(celL + 2 * p)} → ${g(op(celL + 2 * p))}`);
    const bakHi = op(80 + 3 + p);
    const celH = bakHi + t + p + 1;
    expect(r).toContain(`de bak Hi ${g(bakHi)}; de cel ten minste ${g(bakHi)} + 2 + 0,2 + 1,0 = ${g(celH)}; de doos Hi = ${g(celH + p)} → ${g(op(celH + p))}`);
    // MR4 omgekeerd: de bak = de cel − 2 × MS1 − 2p − 2t
    expect(neer(celL - 2 - 2 * p - 2 * t)).toBe(bak);
  });
});

describe("27.27: BC2b per beeld en V100 (O5-1)", () => {
  it("O5-1 noemt O-093-12 (59 %) en de twee-openingen (8 → 9 beelden); alleen de kaarten met herzien", () => {
    const r = rij(h2727, "O5-1");
    for (const x of ["59 %", "60 %", "8 beelden", "met V100 9", "`herzien`", "G22", "W10", "HS19", "KH4a"]) expect(r, x).toContain(x);
    expect(rij(heel, "HS19")).toContain("Voorstel voor 0.9: eerst BC2b laten oordelen per beeld");
  });
});

describe("27.27 en 27.28: het gegevensmodel, de raakvlakken en de besluiten", () => {
  it("het gegevensmodel noemt elk nieuw veld en elke nieuwe melding", () => {
    for (const x of ["`Vorm`", "`omtrekVan(vorm, boog)`", "`Niveau.gaten`", "`DekVenster`", "`Dek.acrylspiegel`", "`Modulair.acrylspiegel`", "`Plateau {", "`Vak`", "`voorwerpMaat?: boolean`", "`Hulpmiddel`", "`kern/bestand.ts`", "`voorwerpRij`", "`voorwerpLosseWand`", "`voorwerpKruis`", "`gatRand`", "`gatDeur`", "`spiegelRand`", "`spiegelDek`", "`spiegelVenster`", "`spiegelKnop`", "`plateauCel`", "`plateauHoog`", "`voorwerpMaat`"]) expect(h2727, x).toContain(x);
  });
  it("de raakvlakken met 0.9.3 (de overdracht, hoofdstuk 3) hebben elk een besluit", () => {
    for (const v of ["V364", "V366", "V369", "V371", "V372", "V374"]) {
      expect(h2727, v).toContain(v);
      expect(rij(h2728, v), v).toContain("akkoord bij STOP 1");
    }
    for (const v of ["V366", "V369", "V371", "V372", "V374"]) expect(rij(h2728, v), v).toContain("raakvlak");
  });
  it.each(reeks("V", 363, 377))("%s staat in 27.28, akkoord bij STOP 1, met een regel", (v) => {
    const r = rij(h2728, v);
    expect(r, v).toContain("Stap B; akkoord bij STOP 1");
    expect(r.split("|").length, v).toBe(6);
  });
  // STOP 2 ("ja", 20 december 2026): de besluiten van stap C tot en met F
  it.each(reeks("V", 378, 427))("%s staat in 27.28, akkoord bij STOP 2, met een regel", (v) => {
    const r = rij(h2728, v);
    expect(r, v).toMatch(/^\| V\d+ \| Stap [C-F](;[^.]*)?; akkoord bij STOP 2\./);
    expect(r, v).not.toContain("Voorlopig");
    expect(r.split("|").length, v).toBe(6);
  });
  // STOP 3 ("Ja", 21 december 2026): de besluiten van stap G en H; V437 (stap I) is het herstel van O-094-16 zoals voorgesteld
  it.each(reeks("V", 428, 436))("%s staat in 27.28, akkoord bij STOP 3, met een regel", (v) => {
    const r = rij(h2728, v);
    expect(r, v).toMatch(/^\| V\d+ \| Stap [GH]; akkoord bij STOP 3\./);
    expect(r, v).not.toContain("Voorlopig");
    expect(r.split("|").length, v).toBe(6);
  });
  it("V437 staat in 27.28 (stap I, O-094-16), met een regel", () => {
    const r = rij(h2728, "V437");
    expect(r).toMatch(/^\| V437 \| Stap I; voorgesteld bij STOP 3 \(O-094-16\), akkoord\./);
    expect(r.split("|").length).toBe(6);
  });
  // het herstel na stap I (docs/status/0.9.5-overdracht.md, tabel A): V438 … V442, voorlopig tot STOP R
  it.each(reeks("V", 438, 442))("%s (herstel na stap I) staat in 27.28 met een regel en het punt van tabel A", (v) => {
    const r = rij(h2728, v);
    expect(r, v).toMatch(/^\| V\d+ \| Herstel \((O|PH)-094-\d+/);
    expect(r.split("|").length, v).toBe(6);
  });
  it("de V-nummers gaan door na het herstel van 0.9.3 (V362); geen gat in de reeks", () => {
    const nummers = [...h2728.matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    // stap C en verder voegen besluiten toe (W6): de reeks begint op V363 en heeft geen gat
    expect(nummers.slice(0, 15)).toEqual(reeks("V", 363, 377).map((v) => Number(v.slice(1))));
    expect(nummers).toEqual(nummers.map((_, i) => 363 + i));
    const alle = [...heel.matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(Math.max(...alle)).toBe(nummers[nummers.length - 1]);
  });
  it("de verschillen met het bouwplan (E2) staan als besluit: VV2, VV3, VV7, SPI3, BE3 en VM2", () => {
    for (const [v, x] of [["V364", "VV2"], ["V365", "VV3"], ["V368", "VV7"], ["V370", "SPI3"], ["V373", "BE3"], ["V375", "VM2"]] as const) expect(rij(h2728, v), v).toContain(`Verschil met ${x}`);
  });
});
