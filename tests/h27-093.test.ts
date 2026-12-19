// Bouwplan 0.9, ronde 0.9.2 "dek, deur en wand" (versie 0.9.3), stap B (MT50): de regels LI1–LI2, GL1, KT1–KT4,
// VZ1–VZ4, SF1–SF4, VL1–VL3, DH1–DH4 en LW1–LW4 staan in het regeldocument (27.25), elk met een voorbeeld met getallen.
// Deze test rekent de getallen na: de maten van de cellen, de steunen, de schotten en de platen met de echte functies
// van de kern (`cellenVan`, `dekPlaat`, `berekenTemplate`, `klepSteunHoek`); de nieuwe formules (de klepstop, de
// sleuf, de losse wand) met de formule van de regel. De kern van de nieuwe delen toetst stap C. Ook: de besluiten
// (27.26), het gegevensmodel, de stand 0.9.3 (27.10) en G25 (de nieuwe voorvoegsels staan alleen hier).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { cellenVan, dekPlaat, deurSpleet } from "../src/boxbuilder/kern/modulair/cellen";
import { klepSteunHoek } from "../src/boxbuilder/kern/modulair/module/klep";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Modulair, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot?: string) => {
  const a = heel.indexOf(van);
  if (a < 0) return "";
  const b = tot ? heel.indexOf(tot, a + van.length) : -1;
  return heel.slice(a, b < 0 ? undefined : b);
};
const h2725 = tussen("### 27.25 Dek, deur en wand", "### 27.26");
const h2726 = tussen("### 27.26 Besluiten 0.9.3", "### 27.27");
const stand = heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.3**")) ?? "";
const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
/** Een getal zoals het document het schrijft: 69,18. */
const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
const neer = (x: number) => rondKarton(x, "in");
/** Een hoek met één decimaal, zoals het document hem schrijft: 80,0°. */
const graad = (x: number) => x.toFixed(1).replace(".", ",");

const p = 0.2;
const t = 2;
const ts = t + 2 * p;

/** Een variant van een voorbeeld met een andere ruimte van de doos. */
function met(naam: Parameters<typeof voorbeeld>[0], ruimte: Ruimte): Ontwerp {
  const o = voorbeeld(naam, "nl") as Ontwerp & { modulair: Modulair };
  return { ...o, modulair: { ...o.modulair, ruimte } } as Ontwerp;
}
const cel = (o: Ontwerp, pad: string) => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}`);
  return c;
};
const karton = (o: Ontwerp, code: string) => {
  const k = berekenTemplate(o).karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code}`);
  return k;
};
const vastgezet = (waarde: number) => ({ waarde, bron: "template" as const, status: "vastgezet" as const });

/** KT2 (V316): de afstand tussen het punt op de klep (a van de as) en het punt op de zijkant (b onder, c vóór de as). */
const lengte = (a: number, b: number, c: number, graden: number) => {
  const r = (graden * Math.PI) / 180;
  return Math.sqrt(a * a + b * b + c * c - 2 * a * c * Math.cos(r) + 2 * a * b * Math.sin(r));
};
/** De hoek waarop een lint van vrije lengte L spant (de afstand groeit tot de grootste hoek). */
const spant = (a: number, b: number, c: number, L: number) => {
  let lo = 0;
  let hi = 180 - (Math.atan2(b, c) * 180) / Math.PI;
  for (let i = 0; i < 60; i++) {
    const m = (lo + hi) / 2;
    if (lengte(a, b, c, m) < L) lo = m;
    else hi = m;
  }
  return lo;
};

describe("27.25: de regels staan er, elk met een voorbeeld (MT50)", () => {
  it("de paragraaf staat tussen 27.24 en 28, met de bron, de test en de schetsen", () => {
    expect(h2725).toContain("**Voorstel 0.9.3**");
    expect(heel.indexOf("### 27.24 Besluiten 0.9.2")).toBeLessThan(heel.indexOf("### 27.25 Dek, deur en wand"));
    expect(heel.indexOf("### 27.26 Besluiten 0.9.3")).toBeLessThan(heel.indexOf("## 28. Magneetsluiting"));
    for (const x of ["F1", "F4a", "F11a", "I2", "I3", "I4", "I5", "30.2", "G22", "E2", "K8", "K9", "K10", "`tests/h27-093.test.ts`", "`docs/0.9.3/schets/`"]) expect(h2725, x).toContain(x);
  });
  it.each([...reeks("LI", 1, 2), "GL1", ...reeks("KT", 1, 4), ...reeks("VZ", 1, 4), ...reeks("SF", 1, 4), ...reeks("VL", 1, 3), ...reeks("DH", 1, 4), ...reeks("LW", 1, 4)])("%s heeft een rij met een voorbeeld met getallen", (c) => {
    const r = rij(h2725, c);
    expect(r, c).not.toBe("");
    expect(r).toMatch(/Voorbeeld:.*\d/);
  });
  it("de stand 0.9.3 in 27.10 noemt F1, F4a en F11a met hun regels", () => {
    for (const x of ["F1", "KT1–KT4", "VZ1–VZ4", "SF1–SF4", "VL1–VL3", "F4a", "DH1–DH4", "F11a", "LW1–LW4", "LI1, LI2 en GL1", "27.25", "V316–V355"]) expect(stand, x).toContain(x);
  });
  it("G25: LI, GL, KT, VZ, SF, VL, DH en LW staan alleen in 27.25, 27.26 en de stand 0.9.3", () => {
    const tel = (bron: string, v: string) => [...bron.matchAll(new RegExp(`(?<![A-Za-z0-9])${v}\\d`, "g"))].length;
    for (const v of ["LI", "GL", "KT", "VZ", "SF", "VL", "DH", "LW"]) {
      expect(tel(heel, v), v).toBeGreaterThan(0);
      expect(tel(heel, v), v).toBe(tel(h2725 + h2726 + stand, v));
    }
    // de voorvoegsels van eerdere rondes blijven in hun eigen paragrafen (tests/h25-090.test.ts, tests/h27-092.test.ts)
    for (const v of ["DI", "LP", "TG", "HT", "VT", "PN", "MF", "SV", "RS", "VO"]) expect(tel(h2725 + h2726 + stand, v), v).toBe(0);
  });
});

describe("27.25: de bouwstenen lint en geleider", () => {
  it("LI1: het lint is L + 2 × 20 lang", () => {
    expect(rij(h2725, "LI1")).toContain(`lint 8 × ${69 + 40} (69 + 2 × 20)`);
  });
  it("LI2: het lusje van 8 × 40 in het midden van de voorrand van de valse bodem", () => {
    const vak = cel(voorbeeld("naaidoos", "nl"), "0.1.0").netto;
    const plaat = dekPlaat("los", undefined, vak.lengte, vak.breedte, t, p);
    expect(rij(h2725, "LI2")).toContain(`de valse bodem van ${g(plaat.lengte)} × ${g(plaat.breedte)} (VZ2): het lusje in het midden van de voorrand, op ${g(plaat.lengte / 2)} van links`);
    expect(rij(h2725, "LI2")).toContain("10 steekt uit, 10 is gelijmd");
    expect(2 * (10 + 10)).toBe(40);
  });
  it("GL1: de sleuf van een plaat van 2 is 2,9 wijd en 2,4 diep", () => {
    expect(rij(h2725, "GL1")).toContain(`2 + 0,4 + 0,5 = ${g(t + 2 * p + 0.5)} wijd en ${g(ts)} diep`);
  });
});

describe("27.25: de klepstop (KT)", () => {
  const luikjes = voorbeeld("luikjes", "nl");
  const kl = cel(luikjes, "0.0.0");
  const as = kl.dek!.top + p;

  it("KT1: KL1 is 75,5 breed (1 lint); het deksel K3 van de Naaidoos 250,5 (2 linten)", () => {
    const kl1 = karton(luikjes, "KL1");
    const k3 = karton(voorbeeld("naaidoos", "nl"), "K3");
    expect(kl1.lengte).toBe(75.5);
    expect(k3.lengte).toBe(250.5);
    const linten = (breed: number) => (breed > 150 ? 2 : 1);
    expect(rij(h2725, "KT1")).toContain(`KL1 is ${g(kl1.lengte)} breed: ${linten(kl1.lengte)} lint`);
    expect(rij(h2725, "KT1")).toContain(`het deksel K3 is ${g(k3.lengte)} breed: ${linten(k3.lengte)} linten`);
    expect(rij(h2725, "KT1")).toContain("(89,5 × 66,5)");
    expect(karton(luikjes, "ST1").lengte).toBe(89.5);
  });

  it("KT2: met c = a stopt de klep op 99,1°; met de formule van het bouwplan spant het lint bij 80°", () => {
    const r = rij(h2725, "KT2");
    const L = lengte(30, 30, 30, 100);
    expect(r).toContain(`L = √(2700 + ${g(-1800 * Math.cos((100 * Math.PI) / 180), 1)} + ${g(1800 * Math.sin((100 * Math.PI) / 180), 1)}) = ${g(L)} → ${g(neer(L))}`);
    expect(r).toContain(`lint 8 × ${g(neer(L) + 40)}`);
    expect(r).toContain(`de klep stopt op ${graad(spant(30, 30, 30, neer(L)))}°`);
    expect(r).toContain(`de grootste afstand ligt bij ${g(180 - (Math.atan2(30, 30) * 180) / Math.PI)}°`);
    // de formule van het bouwplan (c = 0): de afstand is het grootst bij 90° (a + b)
    const plan = lengte(30, 30, 0, 100);
    expect(Math.sqrt(900 + 900 + 1800 * Math.sin((100 * Math.PI) / 180))).toBeCloseTo(plan, 9);
    expect(lengte(30, 30, 0, 90)).toBeCloseTo(60, 9);
    expect(lengte(30, 30, 0, 90)).toBeGreaterThan(plan);
    expect(r).toContain(`L = ${g(plan)}; het lint spant bij ${graad(spant(30, 30, 0, plan))}°`);
    expect(spant(30, 30, 0, plan)).toBeCloseTo(80, 6);
    // met c = a groeit de afstand monotoon van 90° tot 120° (het bereik van V318)
    for (let h = 90; h < 120; h++) expect(lengte(30, 30, 30, h + 1)).toBeGreaterThan(lengte(30, 30, 30, h));
  });

  it("KT3: de lus hangt (L + b) ÷ 2 onder de as; de as van KL1 ligt 66,7 boven de vloer", () => {
    const r = rij(h2725, "KT3");
    const L = neer(lengte(30, 30, 30, 100));
    const lus = (L + 30) / 2;
    expect(g(as)).toBe("66,7");
    expect(r).toContain(`(${g(L)} + 30) ÷ 2 = ${g(lus)} onder de as; de as ligt ${g(as)} boven de vloer: ${g(as)} − ${g(lus)} = ${g(as - lus)} ≥ 5`);
    expect(r).toContain(`de as op 50: ${g(50 - lus)} < 5`);
  });

  it("KT4: een klep van 3 draait vrij tot 96,2° (V311): de standaard wordt 96°", () => {
    const vrij = (klepSteunHoek(3, p) * 180) / Math.PI;
    expect(g(vrij, 1)).toBe("96,2");
    expect(rij(h2725, "KT4")).toContain(`vrij tot ${graad(vrij)}°): de standaard wordt ${Math.floor(vrij)}°`);
    expect((klepSteunHoek(t, p) * 180) / Math.PI).toBe(100);
  });
});

describe("27.25: de valse bodem (VZ)", () => {
  const naai = voorbeeld("naaidoos", "nl") as Ontwerp & { modulair: Modulair };
  const ruimte: Ruimte = { ...naai.modulair.ruimte, inhoud: { ...naai.modulair.ruimte.inhoud, "0.1": [{ hoogte: vastgezet(15), dek: { soort: "vast" } }, { drager: "rondom" }] } };
  const o = met("naaidoos", ruimte);

  it("VZ2: steunen 12, vloer 14,6, het geheime vak 113,8 × 144,8 × 12,2, de plaat 116 × 147 (zoals een tussenbodem op steunen rondom)", () => {
    const r = rij(h2725, "VZ2");
    const steun = neer(15 - p - ts);
    expect(r).toContain(`steunen 15 − 0,2 − 2,4 = ${g(15 - p - ts)} → ${g(steun)}`);
    const stukken = berekenTemplate(o).karton.map((k) => `${k.lengte}x${k.breedte}x${k.aantal}`);
    expect(stukken).toContain(`118.5x${steun}x2`);
    expect(stukken).toContain(`144.5x${steun}x2`);
    expect(r).toContain(`2 × 118,5 × ${steun} (achter, voor; zij lopen door) en 2 × 144,5 × ${steun} (links, rechts)`);
    const boven = cel(o, "0.1.1");
    expect(r).toContain(`vloer van niveau 2: ${steun} + 0,2 + 2,4 = ${g(boven.vloer)}`);
    const geheim = cel(o, "0.1.0").netto;
    expect(r).toContain(`het geheime vak ${g(geheim.lengte)} × ${g(geheim.breedte)} × ${g(geheim.hoogte)}`);
    const vak = cel(naai, "0.1.0").netto;
    const plaat = dekPlaat("los", undefined, vak.lengte, vak.breedte, t, p);
    expect(r).toContain(`de plaat ${g(vak.lengte)} − 2,4 = ${g(vak.lengte - 2.4)} → ${plaat.lengte} en ${g(vak.breedte)} − 2,4 = ${g(vak.breedte - 2.4)} → ${plaat.breedte}`);
    const speling = (vak.lengte - plaat.lengte - 2 * p) / 2;
    expect(r).toContain(`draagvlak per steun 2,4 − ${g(speling)} = ${g(ts - speling)}`);
    expect(rij(h2725, "VZ1")).toContain(`niveau 2 de rest (${g(boven.netto.hoogte)} hoog)`);
  });

  it("VZ3: de beklede plaat is 116,4 × 147,4 × 2,4", () => {
    const vak = cel(naai, "0.1.0").netto;
    const plaat = dekPlaat("los", undefined, vak.lengte, vak.breedte, t, p);
    expect(rij(h2725, "VZ3")).toContain(`plaat ${plaat.lengte} × ${plaat.breedte}: bovenzijde → lusje 8 × 40 → onderzijde; bekleed ${g(plaat.lengte + 2 * p)} × ${g(plaat.breedte + 2 * p)} × ${g(ts)}`);
  });
});

describe("27.25: het schuifdeksel (SF)", () => {
  const leeg = cel(voorbeeld("leeg", "nl"), "0.0.0").netto;
  const Hr = leeg.hoogte;
  const onderGeleider = Hr - p - 5 - p;
  const sleufOnder = onderGeleider - (ts + 0.5);
  const deksteun = neer(sleufOnder - p);
  const wand = neer(deksteun + p + t);

  it("SF2: geleider boven 5, sleuf 3,2, deksteun 61, de wand aan de schuifkant 130 × 63", () => {
    const r = rij(h2725, "SF2");
    expect(g(Hr)).toBe("69,8");
    expect(r).toContain(`beklede onderkant op 69,8 − 0,2 − 5 − 0,2 = ${g(onderGeleider)}`);
    expect(r).toContain(`sleuf 2,4 + 0,5 = 2,9 → onderkant ${g(sleufOnder)}`);
    expect(r).toContain(`deksteun ${g(sleufOnder)} − 0,2 = ${g(sleufOnder - p)} → ${deksteun} (2 × ${g(neer(leeg.lengte))} × ${deksteun}, voor en achter)`);
    expect(r).toContain(`de sleuf is dan ${g(onderGeleider)} − ${g(deksteun + p)} = ${g(onderGeleider - deksteun - p)}`);
    expect(r).toContain(`de wand C rechts ${g(deksteun + p)} + 2 = ${g(deksteun + p + t)} → ${wand}: 130 × ${wand} (was 130 × 72)`);
    const c = karton(voorbeeld("leeg", "nl"), "C");
    const b = karton(voorbeeld("leeg", "nl"), "B");
    expect(rij(h2725, "SF1")).toContain(`de korte wand C van ${c.lengte} × ${c.breedte} (de lange wand B is ${b.lengte} × ${b.breedte})`);
    expect(c.breedte).toBe(72);
  });

  it("SF3: het deksel 200,5 × 127; 1,3 onder elke geleider", () => {
    const r = rij(h2725, "SF3");
    const dwars = neer(leeg.breedte - 2 - 2 * p);
    const lang = neer(leeg.lengte - 1 + t + 2 * p - 2 * p);
    expect(r).toContain(`dwars ${g(leeg.breedte)} − 2,0 − 0,4 = ${g(leeg.breedte - 2.4)} → ${dwars}`);
    expect(r).toContain(`lang ${g(leeg.lengte)} − 1,0 + 2,4 − 0,4 = ${g(leeg.lengte - 1 + 2.4 - 0.4)} → ${g(lang)}`);
    expect(r).toContain(`deksel ${g(lang)} × ${dwars}`);
    const speling = (leeg.breedte - dwars - 2 * p) / 2;
    expect(r).toContain(`het deksel ligt 2,4 − ${g(speling)} = ${g(ts - speling)} onder elke geleider`);
    // V322: "de netto breedte (tussen de geleiders) + 2 × (de diepte − 1,0)" is gelijk aan de netto maat tussen de wanden − 2 × 1,0
    expect(leeg.breedte - 2 * ts + 2 * (ts - 1)).toBeCloseTo(leeg.breedte - 2, 9);
    expect(rij(h2725, "SF4")).toContain(`schuifweg ${g(lang)} naar rechts`);
  });
});

describe("27.25: de valklep (VL)", () => {
  const deur = cel(voorbeeld("luikjes", "nl"), "0.2.0").deur!;
  const g3 = deurSpleet(t);
  const breed = deur.gebied.x1 - deur.gebied.x0;

  it("VL1: scharnier boven: valklep 67 × 51, linnen 23 × 63", () => {
    expect([deur.gebied.x0, deur.gebied.x1, deur.gebied.y0, deur.gebied.y1]).toEqual([166, 236, 8, 64]);
    const r = rij(h2725, "VL1");
    const l = neer(breed - 0.4 - 2 - 0.4);
    const h = neer(deur.gebied.y1 - deur.gebied.y0 - 0.4 - 1 - g3 - 0.4);
    expect(r).toContain(`valklep 70 − 0,4 − 2,0 − 0,4 = ${g(breed - 2.8)} → ${l} en 56 − 0,4 − 1,0 − 3 − 0,4 = ${g(56 - 4.8)} → ${h}`);
    expect(r).toContain(`linnen ${g3 + 20} × ${l - 4}`);
  });

  it("VL2: scharnier onder: opening vanaf 10,5, valklep 67 × 48,5, a = 28,5, lint 103,5, stopt op 89,0°", () => {
    const r = rij(h2725, "VL2");
    const onder = Math.ceil((t + p + 8) * 2 - 1e-9) / 2;
    const hoog = deur.gebied.y1 - onder;
    const h = neer(hoog - 0.4 - 1 - g3 - 0.4);
    const a = h - 20;
    const L = lengte(a, a, a, 90);
    expect(r).toContain(`opening van ${g(onder)} (2,2 + 8 = ${g(t + p + 8)}) tot ${deur.gebied.y1}: 70 × ${g(hoog)}`);
    expect(r).toContain(`valklep 67 × (${g(hoog)} − 0,4 − 1,0 − 3 − 0,4 = ${g(hoog - 4.8)} → ${g(h)})`);
    expect(r).toContain(`a = b = c = ${g(h)} − 20 = ${g(a)}; L = ${g(a)} × √5 = ${g(L)} → ${g(neer(L))}`);
    expect(L).toBeCloseTo(a * Math.sqrt(5), 9);
    expect(r).toContain(`2 linten 8 × ${g(neer(L) + 40)}; de klep stopt op ${graad(spant(a, a, a, neer(L)))}°`);
  });

  it("VL3: het lipje midden op de onderrand van 67", () => {
    expect(rij(h2725, "VL3")).toContain(`lipje midden op de onderrand van 67, op ${g(67 / 2)}`);
  });
});

describe("27.25: het deurtje in een schot (DH)", () => {
  const indeling = (aandelen: number[]): Vakindeling => ({ richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: aandelen.map((aandeel) => ({ aandeel })) }] });
  const o = met("leeg", { vakindeling: indeling([2, 1]), inhoud: { "0.1": [{ dek: { soort: "vast" } }] } });
  const vak1 = cel(o, "0.0.0").netto;
  const vak2 = cel(o, "0.1.0").netto;
  const sk = karton(o, "SK");
  const g3 = deurSpleet(t);

  it("DH1: vak 1 131,47 × 129,6 en vak 2 65,73 × 124,8 (drager kort: steunen voor en achter)", () => {
    expect(rij(h2725, "DH1")).toContain(`vak 1 ${g(vak1.lengte)} × ${g(vak1.breedte)}, vak 2 ${g(vak2.lengte)} × ${g(vak2.breedte)} met een dichte bovenkant`);
  });

  it("DH2: schot 129,5 × 68,5, opening 113,5 × 52,5, deurtje 108,5 × 49,5", () => {
    const r = rij(h2725, "DH2");
    expect([sk.lengte, sk.breedte]).toEqual([129.5, neer(70 - p - 1)]);
    expect(r).toContain(`het schot SK ${g(sk.lengte)} × ${g(sk.breedte)} (hs = 70 − 0,2 − 1 = ${g(70 - p - 1)} → ${g(sk.breedte)})`);
    const ol = sk.lengte - 16;
    const oh = sk.breedte - 16;
    expect(r).toContain(`opening van 8 tot ${g(sk.lengte - 8)} en van 8 tot ${g(sk.breedte - 8)}: ${g(ol)} × ${g(oh)}`);
    expect(r).toContain(`deurtje ${g(ol)} − 0,4 − 1,0 − 3 − 0,4 = ${g(ol - 4.8)} → ${g(neer(ol - 4.8))} en ${g(oh)} − 0,4 − 2,0 − 0,4 = ${g(oh - 2.8)} → ${g(neer(oh - 2.8))}`);
  });

  it("DH3: linnen 23 × 45,5; aanslag 10 × 52,5", () => {
    const dh = neer(sk.breedte - 16 - 2.8);
    expect(rij(h2725, "DH3")).toContain(`linnen ${g3 + 20} × ${g(dh - 4)} (g + 2 × 10; ${g(dh)} − 4); aanslag 10 × ${g(sk.breedte - 16)}`);
  });

  it("DH4: vak 1 is diep genoeg (116,5); gelijke vakken (98,6) niet", () => {
    const dl = neer(sk.lengte - 16 - 4.8);
    const nodig = dl + g3 + 5;
    expect(vak1.lengte).toBeGreaterThanOrEqual(nodig);
    expect(rij(h2725, "DH4")).toContain(`vak 1 is ${g(vak1.lengte)} diep ≥ ${g(dl)} + 3 + 5 = ${g(nodig)}`);
    const gelijk = cel(met("leeg", { vakindeling: indeling([1, 1]), inhoud: {} }), "0.0.0").netto.lengte;
    expect(gelijk).toBeLessThan(nodig);
    expect(rij(h2725, "DH4")).toContain(`Met gelijke vakken (${g(gelijk)} diep): geweigerd`);
  });
});

describe("27.25: de losse tussenwand (LW)", () => {
  const o = met("leeg", { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} });
  const rij1 = cel(o, "0.0.0").netto;
  const sl = karton(o, "SL");

  it("LW1: het doorlopende schot SL 199,5 × 68,5 tussen rijen van 199,6 × 63,6", () => {
    expect(rij(h2725, "LW1")).toContain(`SL ${g(sl.lengte)} × ${g(sl.breedte)} tussen twee rijen van ${g(rij1.lengte)} × ${g(rij1.breedte)}`);
  });

  it("LW2: de wand 198 × 68, de sleuf 2,9, het lusje op 99", () => {
    const r = rij(h2725, "LW2");
    const l = neer(rij1.lengte - 1 - 2 * p);
    const h = neer(rij1.hoogte - 1 - 2 * p);
    expect(r).toContain(`${g(rij1.lengte)} − 1,0 − 0,4 = ${g(rij1.lengte - 1.4)} → ${l} en ${g(rij1.hoogte)} − 1,0 − 0,4 = ${g(rij1.hoogte - 1.4)} → ${h}: wand ${l} × ${h}; sleuf ${g(t + 2 * p + 0.5)}; 4 geleiders 5 × ${h}; lusje op ${g(l / 2)}`);
    // V327: het lusje (dubbel, 2 × 0,3) ligt plat onder een dek: met 0,5 past het niet, met 1,0 wel
    expect(2 * 0.3).toBeGreaterThan(0.5);
    expect(2 * 0.3).toBeLessThan(1.0);
  });

  it("LW3 en LW4: 68 + 15 omhoog; een losse bak naast de wand rekent met 194,8", () => {
    expect(rij(h2725, "LW3")).toContain("68 + 15 omhoog");
    expect(rij(h2725, "LW4")).toContain(`${g(rij1.lengte)} − 2 × 2,4 = ${g(rij1.lengte - 2 * ts)}`);
  });
});

/** Het hoogste V-nummer van het herstel na stap I (V356 …). */
const HERSTEL_TOT = 362;

describe("27.25 en 27.26: het gegevensmodel en de besluiten", () => {
  it("het gegevensmodel noemt elk nieuw veld en elke nieuwe melding", () => {
    for (const x of ["`DekSoort`", "`vals`", "`schuif`", "`Dek.klepstop`", "`Modulair.klepstop`", "`DeurScharnier`", "`onder`", "`boven`", "`Deur.klepstop`", "`Deur.schot`", "`Ruimte.losseWanden`", "`kern/bestand.ts`", "`klepstopLus`", "`klepValt`", "`klepstopHoek`", "`deurSchotCel`", "`losseWandSchot`"]) expect(h2725, x).toContain(x);
  });
  it.each(reeks("V", 316, 355))("%s staat in 27.26 met een regel", (v) => {
    const r = rij(h2726, v);
    expect(r, v).not.toBe("");
    expect(r.split("|").length).toBeGreaterThanOrEqual(6);
  });
  // het herstel na stap I (docs/status/0.9.4-overdracht.md, tabel A): V356 … HERSTEL_TOT, akkoord bij STOP R
  it.each(reeks("V", 356, HERSTEL_TOT))("%s (herstel na stap I) staat in 27.26 met een regel en de punt van tabel A", (v) => {
    const r = rij(h2726, v);
    expect(r, v).toMatch(/^\| V\d+ \| Herstel \((O|PH)-093-\d+/);
    expect(r.split("|").length).toBeGreaterThanOrEqual(6);
  });
  it("het hoogste V-nummer van 0.9.3 is dat van het herstel na stap I; ronde 0.9.3 (27.28) gaat verder; V335 is vervallen (G22)", () => {
    const nummers = [...h2726.matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(Math.max(...nummers)).toBe(HERSTEL_TOT);
    // ronde 0.9.3 "vrije vorm" (versie 0.9.4) begint bij het volgende nummer (W6; tests/h27-094.test.ts)
    const later = [...heel.slice(heel.indexOf("### 27.27"), heel.indexOf("## 28. Magneetsluiting")).matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(Math.min(...later)).toBe(HERSTEL_TOT + 1);
    expect(rij(h2726, "V335")).toContain("Vervallen");
  });
  it("de verschillen met het bouwplan (E2) staan als besluit: KT2, KT3, SF3, LW2 en DT7", () => {
    for (const [v, x] of [["V316", "KT2"], ["V318", "KT2"], ["V319", "KT3"], ["V322", "SF3"], ["V327", "LW2"], ["V326", "DT7"]] as const) expect(rij(h2726, v), v).toContain(x);
  });
});
