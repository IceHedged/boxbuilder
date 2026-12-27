// Bouwplan 0.9, ronde 0.9.1 "materiaal" (versie 0.9.2), stap B (MT50): de regels DI1–DI6, LP1–LP3 en TG1–TG2 staan in
// het regeldocument (27.23), elk met een voorbeeld met getallen. Deze test rekent de getallen na met de bouwstenen van
// H11 en de maten van H27 (`cellenVan`, `losseBakMaten`, `bouwBak`, `bouwLade`, `dekPlaat`), met de eigen dikte als t.
// De kern zelf (het veld `dikte`) toetst stap C. Ook: de tabel "Welke dikte", het gegevensmodel, de besluiten
// (27.24), de stand 0.9.2 (27.10) en G25 (DI, LP en TG staan alleen hier).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { bouwBak } from "../src/boxbuilder/kern/bouwstenen/bak";
import { bouwLade } from "../src/boxbuilder/kern/bouwstenen/lade";
import { cellenVan, dekPlaat } from "../src/boxbuilder/kern/modulair/cellen";
import { losseBakMaten } from "../src/boxbuilder/kern/modulair/losse-bak";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { LosseBak } from "../src/boxbuilder/kern/modulair/boom";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot?: string) => {
  const a = heel.indexOf(van);
  if (a < 0) return "";
  const b = tot ? heel.indexOf(tot, a + van.length) : -1;
  return heel.slice(a, b < 0 ? undefined : b);
};
const h2723 = tussen("### 27.23 Materiaal", "### 27.24");
const h2724 = tussen("### 27.24 Besluiten 0.9.2", "## 28. Magneetsluiting");
const stand = heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.2**")) ?? "";
const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
/** Een getal zoals het document het schrijft: 142,8. */
const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
const welke = (begin: string) => h2723.split(/\r?\n/).find((r) => r.startsWith(`| ${begin}`)) ?? "";

const p = 0.2;
const t = 2;
const ts = (d: number) => d + 2 * p;
const cel = (naam: Parameters<typeof voorbeeld>[0], pad: string) => {
  const c = cellenVan(voorbeeld(naam, "nl")).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad} in ${naam}`);
  return c;
};
const karton = (naam: Parameters<typeof voorbeeld>[0], code: string) => {
  const k = berekenTemplate(voorbeeld(naam, "nl")).karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code} in ${naam}`);
  return k;
};

describe("27.23: de regels staan er, elk met een voorbeeld (MT50)", () => {
  it("de paragraaf staat tussen 27.22 en 28, met de bron en de voorbeelden", () => {
    expect(h2723).toContain("**Voorstel 0.9.2**");
    expect(heel.indexOf("### 27.22 Herstel van 0.8.7")).toBeLessThan(heel.indexOf("### 27.23 Materiaal"));
    expect(heel.indexOf("### 27.24 Besluiten")).toBeLessThan(heel.indexOf("## 28. Magneetsluiting"));
    for (const x of ["F8a", "F11c", "MR10", "I12", "E6", "B3", "G22", "E2", "`tests/h27-092.test.ts`", "`docs/0.9.2/schets/`"]) expect(h2723, x).toContain(x);
  });
  it.each([...reeks("DI", 1, 6), ...reeks("LP", 1, 3), ...reeks("TG", 1, 2)])("%s heeft een rij met een voorbeeld met getallen", (c) => {
    const r = rij(h2723, c);
    expect(r, c).not.toBe("");
    expect(r).toMatch(/Voorbeeld:.*\d/);
  });
  it("de stand 0.9.2 in 27.10 noemt F8a en F11c met hun regels", () => {
    for (const x of ["F8a", "DI1–DI6", "F11c", "LP1–LP3", "TG1–TG2", "27.23", "V297–V315"]) expect(stand, x).toContain(x);
  });
  it("G25: DI, LP en TG staan alleen in 27.23, 27.24 en de stand 0.9.2", () => {
    const tel = (bron: string, v: string) => [...bron.matchAll(new RegExp(`(?<![A-Za-z0-9])${v}\\d`, "g"))].length;
    for (const v of ["DI", "LP", "TG"]) {
      expect(tel(heel, v), v).toBeGreaterThan(0);
      expect(tel(heel, v), v).toBe(tel(h2723 + h2724 + stand, v));
    }
  });
});

describe("27.23: DI, de voorbeelden rekenen na", () => {
  const naai1 = cel("naaidoos", "0.0.0");
  const naai2 = cel("naaidoos", "0.0.1");
  const bron = naai2.bak!.bron as LosseBak;

  it("DI1: zonder het veld rekent de losse bak met t = 2 (MA1 112 × 143)", () => {
    const ma1 = karton("naaidoos", "MA1");
    expect([ma1.lengte, ma1.breedte]).toEqual([112, 143]);
    expect(rij(h2723, "DI1")).toContain("MA1 112 × 143");
  });

  it("DI2: steunen van 3 maken de cel eronder 2 smaller; papier en draagvlak", () => {
    const r = rij(h2723, "DI2");
    expect(g(naai1.netto.breedte)).toBe("144,8");
    const vak = naai1.netto.breedte + 2 * ts(t);
    const smal = vak - 2 * ts(3);
    expect(r).toContain(`ts = 3 + 0,4 = ${g(ts(3))}`);
    expect(r).toContain(`${g(vak)} − 2 × ${g(ts(3))} = ${g(smal)} breed (met t: ${g(naai1.netto.breedte)})`);
    expect(r).toContain(`dus ${g(naai1.netto.breedte - smal)} smaller`);
    expect(r).toContain(`(${g(smal)} in plaats van ${g(naai1.netto.breedte)})`);
    const st = karton("naaidoos", "ST1");
    expect([st.lengte, st.breedte]).toEqual([118.5, 47.5]);
    expect(r).toContain(`= ${g(st.lengte + 16)} × ${g(2 * st.breedte + 3)}`);
    const speling = losseBakMaten(naai2.netto, bron, t, p).speling.breedte;
    expect(r).toContain(`${g(ts(3))} − ${g(speling)} = ${g(ts(3) - speling)}`);
  });

  it("DI3: de losse bak van 1,5: binnen 113 × 144 × 49, buiten gelijk, de speling blijft 1,1", () => {
    const r = rij(h2723, "DI3");
    const m = losseBakMaten(naai2.netto, bron, 1.5, p);
    const m2 = losseBakMaten(naai2.netto, bron, t, p);
    expect([m.Li, m.Wi, m.Hi]).toEqual([113, 144, 49]);
    expect([m2.Li, m2.Wi, m2.Hi]).toEqual([112, 143, 48.5]);
    expect(r).toContain(`Li = ${g(naai2.netto.lengte)} − 2 × 1,0 − 2 × 0,2 − 2 × 1,5 = ${g(naai2.netto.lengte - 2 - 0.4 - 3)} → ${m.Li}`);
    expect(r).toContain(`Wi = ${g(naai2.netto.breedte)} − 2 − 0,4 − 3 = ${g(naai2.netto.breedte - 5.4)} → ${m.Wi}`);
    expect(r).toContain(`Hi = ${g(naai2.netto.hoogte)} − 1,0 − 0,2 − 1,5 = ${g(naai2.netto.hoogte - 2.7)} → ${m.Hi}`);
    const b = bouwBak(m.Li, m.Wi, m.Hi, 1.5, p);
    expect(r).toContain(`MA1 ${b.A.lengte} × ${b.A.breedte}`);
    expect(r).toContain(`= ${b.B.lengte} × ${g(b.B.breedte)} (2×)`);
    expect(r).toContain(`MC1 ${b.C.lengte} × ${g(b.C.breedte)} (2×)`);
    expect(r).toContain(`Karton buiten ${b.karton.lengte} × ${b.karton.breedte} × ${g(b.karton.hoogte)}`);
    expect(b.bekleed).toEqual(m2.bak.bekleed);
    expect(r).toContain(`bekleed ${g(b.bekleed.lengte)} × ${g(b.bekleed.breedte)} × ${g(b.bekleed.hoogte)}`);
    expect(r).toContain(`de speling blijft ${g(m.speling.lengte)} per zijde`);
    expect(m.speling).toEqual(m2.speling);
    expect(r).toContain(`binnen ${m.Li} × ${m.Wi} × ${m.Hi} (met t = 2: ${m2.Li} × ${m2.Wi} × ${g(m2.Hi)})`);
  });

  it("DI4: de delen van 1,5 staan met hun dikte in de stuklijst; de rest blijft op 2 mm", () => {
    const r = rij(h2723, "DI4");
    for (const x of ["MA1 113 × 144 (1×)", "MB1 116 × 50,5 (2×)", "MC1 144 × 50,5 (2×)", "\"Grijsbord 1,5 mm\"", "A, B, C, K1–K3, SK en ST1"]) expect(r, x).toContain(x);
    const codes = berekenTemplate(voorbeeld("naaidoos", "nl")).karton.map((k) => k.code);
    expect(codes.sort()).toEqual(["A", "B", "C", "K1", "K2", "K3", "MA1", "MB1", "MC1", "SK", "ST1"].sort());
  });

  it("DI6: 1267 ontwerpen in de matrixhash en 36 referenties", () => {
    const hash = JSON.parse(readFileSync("tests/referenties/matrix-088.json", "utf8")) as Record<string, unknown>;
    // MT53, MT55 (stap F): de nieuwe ontwerpen van deze ronde (de reeks modulair-mat en de kaart Doos met eigen dikten)
    // komen erbij; DI6 gaat over de bestaande
    // ronde 0.9.2 (versie 0.9.3): ook de reeksen modulair-ddw en modulair-wand en de kaart dekDeurWand
    // ronde 0.9.3 (versie 0.9.4): de reeks modulair-vv en de kaart vrijeVorm; ronde 0.9.4 (versie 0.9.5, MT53, V456): de
    // reeks modulair-lade-NNN en de kaart ladekastje (MT55); stap G (V490): modulair-lade-vierkant-… (matrix095Vierkant)
    // ronde 0.9.5 (versie 0.9.6, V611, V612): de reeksen modulair-vorm en modulair-vormdoos en de vier kaarten (MT55);
    // stap G (V630): de drie ontwerpen modulair-vormzwenk; (V633): de twee ontwerpen modulair-vormklep; (0.9.7, V863): modulair-vormfront
    const nieuw096 = (id: string) => /^modulair-(vorm-\d|vormdoos-\d|vormzwenk-\d|vormklep-\d|vormfront-\d|(toren|ladetoren|zwenkdoos|sierdoos)[@.])/.test(id);
    // (0.9.7, stap C3: de omgezette kaarten `omgezet-…`)
    const nieuw = (id: string) => id.startsWith("omgezet-") || id.startsWith("modulair-mat-") || id.includes("materiaal") || /^modulair-(ddw|wand)-/.test(id) || id.includes("dekDeurWand") || /^modulair-vv-/.test(id) || id.includes("vrijeVorm") || /^modulair-lade-(\d{3}@|vierkant-)/.test(id) || id.includes("ladekastje") || nieuw096(id);
    const n = Object.keys((hash as { hashes?: Record<string, unknown> }).hashes ?? hash).filter((id) => !nieuw(id)).length;
    expect(rij(h2723, "DI6")).toContain(`de ${n} ontwerpen van de matrix`);
    const refs = readdirSync("tests/referenties").filter((f) => f.endsWith(".json") && f !== "matrix-088.json" && !nieuw(f)).length;
    expect(rij(h2723, "DI6")).toContain(`de ${refs} referenties`);
  });
});

describe("27.23: de tabel \"Welke dikte\" rekent na", () => {
  it("MR18: de kleinste hoogte van een niveau met een bak van 1,5", () => {
    expect(welke("MR18")).toContain(`15 + 1,5 + 0,2 + 1 = ${g(15 + 1.5 + p + 1)} (met t: ${g(15 + t + p + 1)})`);
  });
  it("DK3: een tussenbodem van 3: steun 44, vloer 47,6 (gelijk aan t = 2)", () => {
    const steun = rondKarton(48 - p - ts(3), "in");
    const steun2 = rondKarton(48 - p - ts(t), "in");
    expect(steun).toBe(44);
    expect(steun + p + ts(3)).toBeCloseTo(steun2 + p + ts(t), 9);
    expect(welke("DK3, DK4")).toContain(`48 − 0,2 − 3,4 = ${g(48 - p - ts(3))} → ${steun}; vloer ${steun} + 0,2 + 3,4 = ${g(steun + p + ts(3))}`);
  });
  it("DK5: een dichte bovenkant van 3 in vak 2: deksteun 95,5, het dek van 95,7 tot 99,1", () => {
    const c = cel("naaidoos", "0.1.0");
    expect(g(c.netto.hoogte)).toBe("99,8");
    const exact = c.netto.hoogte - 0.5 - ts(3) - p;
    const st = rondKarton(exact, "in");
    expect(welke("DK5, KP8")).toContain(`99,8 − 0,5 − 3,4 − 0,2 = ${g(exact)} → ${g(st)}; het dek ligt van ${g(st + p)} tot ${g(st + p + ts(3))}`);
  });
  it("DK6 en DK9: de maat hangt niet van t af; de dikte van een bekleed dek van 3", () => {
    const v = cel("naaidoos", "0.0.0");
    const vak = { b: v.netto.lengte, h: v.netto.breedte + 2 * ts(t) };
    expect([dekPlaat("vast", undefined, vak.b, vak.h, 3, p).lengte, dekPlaat("vast", undefined, vak.b, vak.h, 3, p).breedte]).toEqual([117, 148]);
    expect(welke("DK6")).toContain("vast dek 117 × 148");
    expect(welke("DK9")).toContain(`3 + 2 × 0,2 = ${g(ts(3))}`);
  });
  it("KP3, KP4: een klep van 3 in de Doos met luikjes: g = 4, klep 75,5 × 84, linnen 21,6 × 71,5", () => {
    const c = cel("luikjes", "0.0.0");
    const r = welke("KP3, KP4");
    const kl = karton("luikjes", "KL1");
    expect([kl.lengte, kl.breedte]).toEqual([75.5, 85]);
    // het vlak van de klep, terug uit de plaat van t = 2 (spleet links en rechts 1,0, achter t + 1, voor 1,0)
    const oud = c.dek!.plaat!;
    const vlak = { b: oud.exact.lengte + oud.spleet.links + oud.spleet.rechts + 2 * p, h: oud.exact.breedte + oud.spleet.achter + oud.spleet.voor + 2 * p };
    expect(g(vlak.h)).toBe("89,6");
    expect(dekPlaat("klep", "achter", vlak.b, vlak.h, t, p).breedte).toBe(kl.breedte);
    const gk = Math.max(3, t) + 1;
    // dekPlaat rekent de spleet als t + 1: met de klep van 3 als t (V298: de grootste van klep en scharniersteun)
    const d = dekPlaat("klep", "achter", vlak.b, vlak.h, Math.max(3, t), p);
    expect([d.lengte, d.breedte]).toEqual([75.5, 84]);
    expect(r).toContain(`g = 3 + 1 = ${gk}; 89,6 − 4 − 1,0 − 0,4 = ${g(vlak.h - gk - 1 - 0.4)} → ${d.breedte}; klep ${g(d.lengte)} × ${d.breedte}`);
    const st = rondKarton(c.netto.hoogte - 0.5 - ts(3) - p, "in");
    expect(r).toContain(`deksteun 69,8 − 0,5 − 3,4 − 0,2 = ${g(c.netto.hoogte - 0.5 - ts(3) - p)} → ${g(st)}`);
    expect(r).toContain(`linnen (4 − 2,4) + 2 × 10 = ${g(gk - ts(t) + 20)} breed, 75,5 − 4 = ${g(d.lengte - 4)} lang`);
  });
  it("DT3, DT4: een deurtje van 3: 64 × 53, linnen 24 × 49", () => {
    const de = karton("luikjes", "DE1");
    expect([de.lengte, de.breedte]).toEqual([65, 53]);
    const gd = 3 + 1;
    const l = rondKarton(70 - 0.4 - 1 - gd - 0.4, "in");
    expect(welke("DT3, DT4")).toContain(`70 − 0,4 − 1,0 − 4 − 0,4 = ${g(70 - 0.4 - 1 - gd - 0.4)} → ${l}; deurtje ${l} × ${de.breedte}; linnen (4 + 2 × 10) × (53 − 4) = ${gd + 20} × ${de.breedte - 4}`);
  });
  it("LC3: een lade van 1,5 in de Sieradendoos: buiten gelijk, bodem 250 × 157, zijwand 157 × 37,5", () => {
    const vak = { B: 254.8 + 2 * p, H: 39.2 + 2 * p, D: 162 };
    const l15 = bouwLade({ ...vak, t: 1.5, p, sl: 1, tf: 0, r: 0 });
    const l2 = bouwLade({ ...vak, t, p, sl: 1, tf: 0, r: 0 });
    expect([l2.lengte, l2.hoogte, l2.diepte, l2.bodem.lengte, l2.bodem.breedte]).toEqual([253, 37.5, 160, 249, 156]);
    expect([l15.lengte, l15.hoogte, l15.diepte]).toEqual([l2.lengte, l2.hoogte, l2.diepte]);
    const r = welke("LC3 (de lade");
    expect(r).toContain(`buiten ${l15.lengte} × ${g(l15.hoogte)} × ${l15.diepte} (gelijk); bodem (253 − 3) × (160 − 3) = ${l15.bodem.lengte} × ${l15.bodem.breedte}; zijwand ${l15.zij.lengte} × ${g(l15.zij.breedte)}`);
  });
  it("MG5: een magneet van 1,5 in een dekseltje van 1,5 geeft de melding", () => {
    expect(1.5 - 1.5).toBeLessThan(0.5);
    expect(welke("MG5")).toContain("1,5 − 1,5 = 0 < 0,5: melding");
  });
});

describe("27.23: LP en TG, de voorbeelden rekenen na", () => {
  it("LP1, LP3: P1 van de Lege basisdoos is 382 × 312, langer dan 150; KL1 85 < 150", () => {
    expect(rij(h2723, "LP1")).toContain("P1 (kruis, 382 × 312)");
    expect(rij(h2723, "LP3")).toContain("382 > 150");
    expect(Math.max(382, 312)).toBeGreaterThan(150);
    const kl = karton("luikjes", "KL1");
    expect(rij(h2723, "LP3")).toContain(`(${g(kl.lengte)} × ${kl.breedte})`);
    expect(Math.max(kl.lengte, kl.breedte)).toBeLessThan(150);
  });
  it("TG1, TG2: een dichte bovenkant van 198 × 128 (> 100 cm²) en DK1 76,5 × 88 (< 100 cm²); kraft 194 × 124", () => {
    const c = cel("leeg", "0.0.0");
    const d = dekPlaat("vast", undefined, c.netto.lengte, c.netto.breedte, t, p);
    expect([d.lengte, d.breedte]).toEqual([198, 128]);
    const opp = (d.lengte * d.breedte) / 100;
    expect(opp).toBeGreaterThan(100);
    expect(rij(h2723, "TG1")).toContain(`(${d.lengte} × ${d.breedte}; ${d.lengte} × ${d.breedte} = 25 344 mm² = ${g(opp)} cm² > 100)`);
    const dk = karton("luikjes", "DK1");
    expect(rij(h2723, "TG1")).toContain(`(DK1 ${g(dk.lengte)} × ${dk.breedte} = ${g((dk.lengte * dk.breedte) / 100)} cm²)`);
    expect((dk.lengte * dk.breedte) / 100).toBeLessThan(100);
    expect(rij(h2723, "TG2")).toContain(`(198 − 2 × 2) × (128 − 2 × 2) = ${d.lengte - 4} × ${d.breedte - 4}`);
  });
});

describe("27.23, 27.24: het gegevensmodel en de besluiten", () => {
  it("het gegevensmodel noemt elk nieuw veld en de drie meldingen", () => {
    const gm = tussen("**Gegevensmodel 0.9.2 (G21).**", "### 27.24");
    for (const x of ["`LosseBak.dikte`", "`Lade.dikte`", "`Dek.dikte`", "`Deur.dikte`", "`Niveau.dragerDikte`", "`Dek.dragerDikte`", "`Plaat.dikte`", "`Ontwerp.looprichting`", "`Ontwerp.tegenkasjeren`", "`dikteCel`", "`looprichtingDwars`", "`kromTrekken`"]) expect(gm, x).toContain(x);
  });
  it.each(reeks("V", 297, 315))("%s staat in 27.24", (v) => {
    expect(rij(h2724, v), v).not.toBe("");
  });
  it("V297 noemt het verschil met het bouwplan en rekent de dikke bak na", () => {
    const r = rij(h2724, "V297");
    expect(r).toContain("**Verschil met het bouwplan (E2).**");
    // de andere weg: de binnenmaat blijft (112, met t = 2), de wanden van 3 groeien naar buiten
    expect(r).toContain(`112 + 2 × 3 + 0,4 = ${g(112 + 6 + 0.4)} in een cel van ${g(cel("naaidoos", "0.0.1").netto.lengte)}: speling ${g((cel("naaidoos", "0.0.1").netto.lengte - 118.4) / 2)} < 1,0`);
  });
  it("de schetsen van de regels bestaan", () => {
    for (const s of ["looprichting.svg", "tegenkasjeren.svg"]) {
      expect(h2723).toContain(`docs/0.9.2/schets/${s}`);
      expect(existsSync(`docs/0.9.2/schets/${s}`), s).toBe(true);
    }
  });
});
