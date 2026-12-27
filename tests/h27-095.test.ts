// H27, 27.29 en 27.30 (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5; stap B): de regels LN1–LN3 (lade in een losse
// bak), LR1–LR3 (ruimte in een lade), FP1–FP3 (frontplaat) en LK1–LK3 (lades boven elkaar). MT50: elk voorbeeld met
// getallen wordt nagerekend, met de echte functies waar ze er zijn (bouwLade, losseBakMaten, cellenVan, de Ladekast O5)
// en met de formule van de regel waar de code nog niet bestaat (stap C). Ook de besluiten V443–V457 (akkoord bij STOP 1), het
// gegevensmodel, de stand 0.9.5 (27.10) en G25 (de nieuwe voorvoegsels staan alleen hier).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { bouwLade } from "../src/boxbuilder/kern/bouwstenen/lade";
import { cellenVan, doosMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { LADE_KADER } from "../src/boxbuilder/kern/modulair/kaders";
import { losseBakMaten } from "../src/boxbuilder/kern/modulair/losse-bak";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot?: string) => {
  const a = heel.indexOf(van);
  if (a < 0) return "";
  const b = tot ? heel.indexOf(tot, a + van.length) : -1;
  return heel.slice(a, b < 0 ? undefined : b);
};
const h2729 = tussen("### 27.29 Lades", "### 27.30");
// 0.9.6, stap B: 27.31 en 27.32 staan nu tussen 27.30 en hoofdstuk 28; 27.30 eindigt bij 27.31
const h2730 = tussen("### 27.30 Besluiten 0.9.5", "### 27.31");
const stand = heel.split(/\r?\n/).find((r) => r.startsWith("**Stand 0.9.5**")) ?? "";
const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
/** Een getal zoals het document het schrijft: 19,5. */
const g = (x: number, n = 2) => String(Math.round(x * 10 ** n) / 10 ** n).replace(".", ",");
const neer = (x: number) => rondKarton(x, "in");
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;

// ---- de standaard van de voorbeelden: t = 2, p = 0,2, ts = t + 2p, sl = 1 (MS8)
const t = 2;
const p = 0.2;
const ts = t + 2 * p;
const sl = 1;
/** LC3: de lade (H11.5) in een ladevak dat al bekleed is: in `bouwLade` het vak + 2p; tf = 0, r = 0. */
const ladeIn = (vak: { b: number; h: number; d: number }) => bouwLade({ B: vak.b + 2 * p, H: vak.h + 2 * p, D: vak.d, t, p, sl, tf: 0, r: 0 });
/** DK3: de steun onder een tussenbodem: de niveaus eronder − p − (t + 2p), naar beneden op 0,5. */
const steunOnderDek = (onder: number) => neer(onder - p - ts);
/** DK5: de deksteun van een dichte bovenkant: de cel − 0,5 − (t + 2p) − p, naar beneden op 0,5. */
const deksteun = (cel: number) => neer(cel - 0.5 - ts - p);
/** MR18: de afgeleide hoogte van een niveau: naar beneden op 1. */
const afgeleid = (Hr: number, n: number) => Math.floor(Hr / n);
/** MR18: de kleinste netto hoogte van een niveau: 15 + t + p + 1,0. */
const MR18_MIN = 15 + t + p + 1;

const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
const pasToeAlle = (o: Ontwerp, stappen: [Gereedschap, string][]): Ontwerp => stappen.reduce((x, [s, pad]) => alsOntwerp(pasToe(x, s, pad)), o);
const cel = (o: Ontwerp, pad: string) => {
  const c = cellenVan(o).find((x) => x.pad === pad);
  if (!c) throw new Error(`geen cel ${pad}; wel: ${cellenVan(o).map((x) => x.pad).join(", ")}`);
  return c;
};

// ---- de voorbeelden (elk één keer)
const sier = voorbeeld("sieradendoos");
const sierLade = cel(sier, "0.0.0").lade!;
const naai = voorbeeld("naaidoos");
const naaiBak = cel(naai, "0.0.1");
const leeg = voorbeeld("leeg");
const leeg3 = alsOntwerp(pasToe(leeg, { soort: "indeling", vakindeling: gelijkeIndeling("lengte", [3]) }, ""));
const NIVEAU = gr({ soort: "niveau" });
const hoogte = (waarde: number) => gr({ soort: "hoogte", waarde });
const lade = (kant: string) => gr({ soort: "lade", kant });
const twee = pasToeAlle(leeg3, [[NIVEAU, "0.1.0"], [hoogte(30), "0.1.0"], [NIVEAU, "0.2.0"], [hoogte(30), "0.2.0"], [lade("voor"), "0.1.0"], [lade("voor"), "0.2.0"]]);
const o5 = berekenTemplate(nieuwOntwerpVan("o5", "nl"));
const o5Karton = (code: string) => {
  const k = o5.karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code} in de Ladekast`);
  return k;
};

describe("27.29: de regels staan er, elk met een voorbeeld (MT50)", () => {
  it("de paragraaf staat tussen 27.28 en 28, met de bron, de test en de schetsen", () => {
    expect(h2729).toContain("**Voorstel 0.9.5**");
    expect(heel.indexOf("### 27.28 Besluiten 0.9.4")).toBeLessThan(heel.indexOf("### 27.29 Lades"));
    expect(heel.indexOf("### 27.29 Lades")).toBeLessThan(heel.indexOf("### 27.30 Besluiten 0.9.5"));
    expect(heel.indexOf("### 27.30 Besluiten 0.9.5")).toBeLessThan(heel.indexOf("## 28. Magneetsluiting"));
    for (const x of ["F2", "F3", "BL1", "I15", "H11.5", "G22", "E2", "`tests/h27-095.test.ts`", "`docs/0.9.5/schets/`", "`scripts/schets-095.py`", "`docs/status/0.9.5-overdracht.md`"]) expect(h2729, x).toContain(x);
  });
  it.each([...reeks("LN", 1, 3), ...reeks("LR", 1, 3), ...reeks("FP", 1, 3), ...reeks("LK", 1, 3)])("%s heeft een rij met een voorbeeld met getallen", (c) => {
    const r = rij(h2729, c);
    expect(r, c).not.toBe("");
    expect(r).toContain("Voorbeeld");
    expect(r.slice(r.indexOf("Voorbeeld"))).toMatch(/\d/);
  });
  it("twee namen (V443): K15 is linnen op rol; de frontplaat op de wand is niet de LF in de opening; de ladeplank heet LG", () => {
    expect(h2729).toContain("De letter K15 betekent in dit document linnen op rol (H16.5)");
    expect(heel).toMatch(/K15[^\n]*linnen op rol|linnen op rol[^\n]*K15/);
    expect(h2729).toContain("ligt **óp de wand**");
    expect(h2729).toContain("**ladeplank**, code LG (vrij)");
    // LG is vrij: alleen in 27.29 en 27.30 (de code van een deel, geen regel)
    const tel = (bron: string) => [...bron.matchAll(/(?<![A-Za-z0-9])LG\d/g)].length + [...bron.matchAll(/code LG\b|\(LG\)|\(ook LG\)/g)].length;
    expect(tel(heel)).toBe(tel(h2729 + h2730));
    expect(rij(h2730, "V443")).toContain("ladeplank");
  });
  it("de stand 0.9.5 in 27.10 noemt elke functie en haar regels", () => {
    for (const x of ["F2", "LN1–LN3", "LR1–LR3", "FP1–FP3", "F3", "LK1–LK3", "BL1", "27.29", "27.30", "V443–V457"]) expect(stand, x).toContain(x);
    expect(heel.indexOf("**Stand 0.9.4**")).toBeLessThan(heel.indexOf("**Stand 0.9.5**"));
    expect(heel.indexOf("**Stand 0.9.5**")).toBeLessThan(heel.indexOf("### 27.11"));
  });
  it("G25: LN, LR, FP en LK staan alleen in 27.29, 27.30 en de stand 0.9.5; de voorvoegsels van andere rondes niet", () => {
    const tel = (bron: string, v: string) => [...bron.matchAll(new RegExp(`(?<![A-Za-z0-9])${v}\\d`, "g"))].length;
    // 0.9.5, stap C deel 5, LK3 (V454): LK3 zelf zet "klaar in 0.9.5 (LK1–LK3)" in de rij van BL1 (27.10 en 30.2) en
    // "Stand 0.9.5: … (LK1)" in HS3 (27.21); die drie rijen tellen mee, verder blijft G25 gelijk
    const lk3 = heel.split(/\r?\n/).filter((r) => r.startsWith("| BL1: lades boven elkaar") || r.startsWith("| HS3 |")).join("\n");
    for (const v of ["LN", "LR", "FP", "LK"]) {
      expect(tel(heel, v), v).toBeGreaterThan(0);
      expect(tel(heel, v), v).toBe(tel(h2729 + h2730 + stand + (v === "LK" ? lk3 : ""), v));
    }
    for (const v of ["VV", "SPI", "BE", "VM", "LI", "GL", "KT", "VZ", "SF", "VL", "DH", "LW", "DI", "LP", "TG", "HT", "VT", "PN", "MF", "SV", "RS", "VO", "SI", "TO", "ZN", "LO", "EG", "OZ"]) expect(tel(h2729 + h2730 + stand, v), v).toBe(0);
  });
});

describe("27.29 LN: lade in een losse bak (de Naaidoos)", () => {
  // de bak van vak 1 (cel "0.0.1"): MR4, MR16
  const ruimte = naaiBak.bak!.ruimte;
  const L = ruimte.netto.lengte;
  const W = ruimte.netto.breedte;
  const Hr = ruimte.Hr;
  // LN1: 2 niveaus in de bak (afgeleid); de lade rechts op niveau 1; LC2: een tussenbodem op steunen langs de schuifrichting
  const h1 = afgeleid(Hr, 2);
  const steun = steunOnderDek(h1);
  const vak = { b: W - 2 * ts, h: steun + p, d: L + p + t + p };
  const l = ladeIn(vak);
  const dekBoven = steun + p + ts;
  const wandC = { lengte: W + 2 * p, hoogte: Hr + p + t };
  const strookBoven = neer(wandC.hoogte - (t + p + vak.h));

  it("de bak: ruimte 111,6 × 142,6, Hr 48,3 (MR16); de bak staat op 47,7; de rand van de doos op 99,8", () => {
    expect([r6(L), r6(W), r6(Hr)]).toEqual([111.6, 142.6, 48.3]);
    expect(r6(naaiBak.vloer)).toBe(47.7);
    expect(r6(doosMaten(naai).Hr)).toBe(99.8);
    expect(naaiBak.bak!.bron.lussen).toBe(true);
  });
  it("LN1: twee niveaus van 24; steun 21; ladevak 137,8 × 21,2, diepte 114; lade 136 × 19,5 × 112", () => {
    expect(h1).toBe(24);
    expect(steun).toBe(21);
    expect([r6(vak.b), r6(vak.h), r6(vak.d)]).toEqual([137.8, 21.2, 114]);
    expect([l.lengte, l.hoogte, l.diepte]).toEqual([136, 19.5, 112]);
    expect([l.bodem.lengte, l.bodem.breedte]).toEqual([132, 108]);
    expect([l.voorAchter.lengte, l.voorAchter.breedte, l.zij.lengte, l.zij.breedte]).toEqual([136, 19.5, 108, 19.5]);
    const r = rij(h2729, "LN1");
    for (const x of ["48,3 ÷ 2 = 24,15 → 24", `steun 24 − 0,2 − 2,4 = 21,4 → ${steun}`, `${g(vak.b)} breed en ${g(vak.h)} hoog`, `D = 111,6 + 0,2 + 2 + 0,2 = ${g(vak.d)}`, `136,4 → ${l.lengte} lang`, `19,8 → ${g(l.hoogte)} hoog`, `112,2 → ${l.diepte} diep`, `bodem ${l.bodem.lengte} × ${l.bodem.breedte}`, "zijden 108 × 19,5"]) expect(r, x).toContain(x);
  });
  it("LN1: de wand C van de bak is 143 × 50,5 (MC1); strook boven 27, opening 143 × 23,5", () => {
    expect([r6(wandC.lengte), r6(wandC.hoogte)]).toEqual([143, 50.5]);
    expect(strookBoven).toBe(27);
    expect(r6(wandC.hoogte - strookBoven)).toBe(23.5);
    expect(rij(h2729, "LN1")).toContain(`strook boven 50,5 − (2 + 0,2 + 21,2) = 27,1 → ${strookBoven}; opening 143 × 23,5`);
  });
  it("LN1: een lade in een schuifbak (de Schrijfdoos), een bak in een bak of bij een losse wand: geweigerd", () => {
    const r = rij(h2729, "LN1");
    for (const x of ["`ladeInSchuifbak`", "`ladeBakDiep`", "`ladeLosseWand`", "`deurInBak`", "MR28", "de Schrijfdoos (een schuifbak): geweigerd"]) expect(r, x).toContain(x);
    const schrijf = voorbeeld("schrijfdoos");
    expect(cellenVan(schrijf).some((c) => c.bak?.bron.schuif)).toBe(true);
  });
  // V458 (stap C): het voorbeeld van STOP 1 rekende vanaf de beklede bodem (64,1); de beweging rekent zoals "Uit elkaar"
  // vanaf het karton van de bodem van de bak (vloer + p): 63,9 (tests/h27-095-bak.test.ts, B4)
  it("LN2: de bak gaat 99,8 − 47,9 + 12 = 63,9 omhoog; daarna de lade 112 naar rechts", () => {
    const weg = doosMaten(naai).Hr - (naaiBak.vloer + 0.2) + 12;
    expect(r6(weg)).toBe(63.9);
    expect(rij(h2729, "LN2")).toContain(`99,8 − 47,9 + 12 = ${g(weg)} omhoog (de formule van "Uit elkaar", vanaf het karton; V458); daarna schuift de lade ${l.diepte} naar rechts`);
  });
  it("LN3: LC6 in de bak; het dek 24,7 onder de rand (≥ 15); met één niveau 0,7 (geweigerd)", () => {
    expect(l.hoogte).toBeGreaterThanOrEqual(LADE_KADER.hoogte);
    expect(l.lengte).toBeGreaterThanOrEqual(LADE_KADER.lengte);
    expect(r6(dekBoven)).toBe(23.6);
    expect(r6(Hr - dekBoven)).toBe(24.7);
    expect(Hr - dekBoven).toBeGreaterThanOrEqual(15);
    // één niveau: een dichte bovenkant (DK5)
    const ds = deksteun(Hr);
    expect(ds).toBe(45);
    expect(r6(Hr - (ds + p + ts))).toBe(0.7);
    const r = rij(h2729, "LN3");
    for (const x of ["dek ligt van 21,2 tot 23,6", "48,3 − 23,6 = 24,7 onder de rand (≥ 15)", "deksteun 48,3 − 0,5 − 2,4 − 0,2 = 45,2 → 45", "van 45,2 tot 47,6, 0,7 onder de rand: geweigerd (`ladeBakDek`)", "`ladeGreepwand`", "`ladeBakGreep`", "`ladeBakKnop`", "`ladeBakOnderDek`"]) expect(r, x).toContain(x);
  });
});

describe("27.29 LR: ruimte in een lade (de Sieradendoos)", () => {
  const lm = sierLade.maten;
  const netto = { l: lm.lengte - 2 * t - 2 * p, b: lm.diepte - 2 * t - 2 * p };
  const Hr = lm.hoogte - t - p;

  it("de lade van de Sieradendoos: 253 × 37,5 × 160; ruimte 248,6 × 155,6, Hr 35,3 (LD4)", () => {
    expect([lm.lengte, lm.hoogte, lm.diepte]).toEqual([253, 37.5, 160]);
    expect([r6(netto.l), r6(netto.b), r6(Hr)]).toEqual([248.6, 155.6, 35.3]);
    expect(rij(h2729, "LR1")).toContain("netto 249 − 0,4 = 248,6 × 156 − 0,4 = 155,6, Hr = 37,5 − 2 − 0,2 = 35,3");
  });
  it("LR1 (a): twee vakken van 123,1 × 155,6; schot 155,5 × 34; bakje 116,5 × 149 × 32 met speling 1,1", () => {
    const vak = (netto.l - ts) / 2;
    expect(r6(vak)).toBe(123.1);
    expect(neer(netto.b)).toBe(155.5);
    expect(neer(lm.hoogte - t - p - 1)).toBe(34);
    const b = losseBakMaten({ lengte: vak, breedte: netto.b, hoogte: Hr }, { soort: "bak", ruimte: { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: {} } } as never, t, p);
    expect([b.Li, b.Wi, b.Hi]).toEqual([116.5, 149, 32]);
    expect(r6(b.speling.lengte)).toBe(1.1);
    const r = rij(h2729, "LR1");
    for (const x of ["(248,6 − 2,4) ÷ 2 = 123,1 × 155,6", "een schot LS1 155,5 × 34", "116,7 → 116,5", "149,2 → 149", "32,1 → 32", "speling 1,1"]) expect(r, x).toContain(x);
  });
  it("LR2: één bakje vanaf H 20,5; twee afgeleide niveaus vanaf H 40,5", () => {
    // één niveau: Hr = H − t − p ≥ 15 + 1,0 + p + t
    const eenBakje = 15 + 1 + p + t + t + p;
    expect(r6(eenBakje)).toBe(20.4);
    expect(rondKarton(eenBakje, "om")).toBe(20.5);
    // twee niveaus, afgeleid: niveau 1 = ⌊Hr ÷ 2⌋, steun − p (op 0,5), vloer + p ≥ 18,2; niveau 2 = Hr − vloer ≥ 18,2
    const past = (H: number) => {
      const hr = H - t - p;
      const vloer = neer(afgeleid(hr, 2) - p) + p;
      return vloer >= MR18_MIN - 1e-9 && hr - vloer >= MR18_MIN - 1e-9;
    };
    expect(past(40.5)).toBe(true);
    expect(past(40)).toBe(false);
    expect(rij(h2729, "LR2")).toContain("H ≥ 20,5; twee niveaus met een afgeleide hoogte vanaf H = 40,5");
  });
  it("LR2: de Sieradendoos met twee niveaus: niveau 1 16,7 (< 18,2): `ladeInhoud`; met niveau 1 van de doos op 50: geen melding", () => {
    const h1 = afgeleid(Hr, 2);
    const vloer = neer(h1 - p) + p;
    expect([h1, r6(vloer)]).toEqual([17, 16.7]);
    expect(vloer).toBeLessThan(MR18_MIN);
    // het niveau van de doos op 50 (vast): de tussenbodem boven de lade (LC2, DK3)
    const steun = steunOnderDek(50);
    const l = ladeIn({ b: sierLade.vak.lengte, h: steun + p, d: sierLade.vak.diepte });
    expect([steun, l.lengte, l.hoogte, l.diepte]).toEqual([47, 253, 45.5, 160]);
    const hr = l.hoogte - t - p;
    const h1b = afgeleid(hr, 2);
    const vloerB = neer(h1b - p) + p;
    expect([r6(hr), h1b, r6(vloerB), r6(hr - vloerB)]).toEqual([43.3, 21, 20.7, 22.6]);
    const bakje = losseBakMaten({ lengte: netto.l, breedte: netto.b, hoogte: hr - vloerB }, { soort: "bak", ruimte: { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: {} } } as never, t, p);
    expect([bakje.Li, bakje.Wi, bakje.Hi]).toEqual([242, 149, 19]);
    const r = rij(h2729, "LR2");
    for (const x of ["⌊35,3 ÷ 2⌋ = 17", "16,8 → 16,5", "niveau 1 is 16,7 hoog (< 18,2): de melding `ladeInhoud`", "steun 50 − 0,2 − 2,4 = 47,4 → 47", "45,8 → 45,5 hoog", "Hr = 43,3", "⌊21,65⌋ = 21, steun 20,5, vloer 20,7", "43,3 − 20,7 = 22,6", "242,2 → 242 × 149 × 22,6 − 3,2 = 19,4 → 19"]) expect(r, x).toContain(x);
  });
  it("LR3: de cellen van de ruimte van de lade; de lade houdt LB1, LV1 en LZ1", () => {
    expect([sierLade.maten.bodem.lengte, sierLade.maten.bodem.breedte]).toEqual([249, 156]);
    expect(rij(h2729, "LR3")).toContain('de cellen "0.0.0/0.0.0" en "0.0.0/0.1.0"; de lade houdt LB1 249 × 156, LV1 253 × 37,5 en LZ1 156 × 37,5');
    expect(rij(h2729, "LR3")).toContain("`ladeVakindeling`");
  });
});

describe("27.29 FP: frontplaat", () => {
  const D_FP = 3;
  /** FP2: de opening + 2 × 3, binnen de wand (x) en ten minste 0,5 boven de onderkant (y). */
  const frontplaat = (o: { x0: number; x1: number; y0: number; y1: number }, wand: { lengte: number; hoogte: number }) => {
    const x0 = Math.max(0, o.x0 - 3);
    const x1 = Math.min(wand.lengte, o.x1 + 3);
    const y0 = Math.max(0.5, o.y0 - 3);
    const y1 = Math.min(wand.hoogte, o.y1 + 3);
    return { x0, x1, y0, y1, l: r6(x1 - x0), b: r6(y1 - y0) };
  };
  /** FP3, BK2: het vel = de plaat + 2 × 12; de hoek k = 2 × (12 − d). */
  const vel = (l: number, b: number) => ({ l: l + 24, b: b + 24, k: 2 * (12 - D_FP) });

  it("FP1: de Sieradendoos houdt haar lade (tf = 0); met de LF van H11.5 (tf = t) 158 diep; de frontplaat steekt 3,4 voor de wand", () => {
    expect(sierLade.maten.diepte).toBe(160);
    const metLF = bouwLade({ B: sierLade.vak.lengte + 2 * p, H: sierLade.vak.hoogte + 2 * p, D: sierLade.vak.diepte, t, p, sl, tf: t, r: 0 });
    expect(metLF.diepte).toBe(158);
    expect(r6(D_FP + 2 * p)).toBe(3.4);
    const r = rij(h2729, "FP1");
    for (const x of ["162 − 0,2 − 1 − 2 − 0,6 = 158,2 → 158", "de frontplaat steekt 3,4 voor de wand", "LF1 264 × 44 × 3", "`frontplaatMaan`", "`frontplaatBak`", "`frontplaatVoorklep`", "Grijsbord 3 mm"]) expect(r, x).toContain(x);
  });
  it("FP2: de Lege basisdoos met lades voor in vak 2 en 3: LF1 65 × 32 en LF2 61 × 32; ertussen 4,5, rechts 5", () => {
    const c2 = cel(twee, "0.1.0").lade!;
    const c3 = cel(twee, "0.2.0").lade!;
    expect([c2.gebied, c3.gebied]).toEqual([
      { x0: 71.5, x1: 130.5, y0: 0, y1: 29.5 },
      { x0: 141, x1: 196, y0: 0, y1: 29.5 },
    ]);
    expect([c2.wand.lengte, c2.wand.hoogte]).toEqual([204, 72]);
    const f2 = frontplaat(c2.gebied!, c2.wand);
    const f3 = frontplaat(c3.gebied!, c3.wand);
    expect([f2.l, f2.b, f2.x0, f2.x1, f2.y0, f2.y1]).toEqual([65, 32, 68.5, 133.5, 0.5, 32.5]);
    expect([f3.l, f3.b, f3.x0, f3.x1]).toEqual([61, 32, 138, 199]);
    expect(r6(f3.x0 - f2.x1)).toBe(4.5);
    expect(r6(c3.wand.lengte - f3.x1)).toBe(5);
    expect(f3.x0 - f2.x1).toBeGreaterThanOrEqual(2);
    const r = rij(h2729, "FP2");
    for (const x of ["openingen 59 × 29,5 (x 71,5 tot 130,5) en 55 × 29,5 (x 141 tot 196)", "LF1 65 × 32 (x 68,5 tot 133,5) en LF2 61 × 32 (x 138 tot 199); ertussen 4,5, rechts 5 tot de rand"]) expect(r, x).toContain(x);
  });
  it("FP2: de Sieradendoos: opening 264 × 41,5 (de hele wand); de frontplaat 264 × 44", () => {
    expect(sierLade.vol).toBe(true);
    expect([sierLade.wand.lengte, sierLade.wand.hoogte]).toEqual([264, 112]);
    const z1 = sierLade.wand.hoogte - sierLade.strookBoven;
    expect(z1).toBe(41.5);
    const f = frontplaat({ x0: 0, x1: sierLade.wand.lengte, y0: 0, y1: z1 }, sierLade.wand);
    expect([f.l, f.b, f.y0, f.y1]).toEqual([264, 44, 0.5, 44.5]);
    expect(rij(h2729, "FP2")).toContain("de frontplaat 264 × 44 (x 0 tot 264, y 0,5 tot 44,5)");
  });
  it("FP3: het vel 89 × 56 (k = 18) en 288 × 68; de zin van het recept", () => {
    expect(vel(65, 32)).toEqual({ l: 89, b: 56, k: 18 });
    expect(vel(264, 44)).toEqual({ l: 288, b: 68, k: 18 });
    const r = rij(h2729, "FP3");
    for (const x of ["vel 89 × 56, k = 18", "vel 288 × 68", '"Controleer de maat van de frontplaat tegen de opening: rondom 3 mm over de opening."']) expect(r, x).toContain(x);
  });
});

describe("27.29 LK: lades boven elkaar en de Ladekast (O5)", () => {
  // LK1: een basisdoos van binnen 160 × 123 × 132, één vak, 3 lades voor, niveaus 44, 44 en de rest
  const Li = 160;
  const Wi = 123;
  const Hi = 132;
  const Hr = Hi - p;
  const nettoL = Li - 2 * p;
  const ladevak = neer(44 - ts);
  const vloer2 = ladevak + ts;
  const vloer3 = 2 * vloer2;
  const bovenste = r6(Hr + p - ts - vloer3);
  const D = Wi - 2 * p + p + t + p;
  const lades = [ladevak, ladevak, bovenste].map((h) => ladeIn({ b: nettoL, h, d: D }));
  const plank = { l: neer(nettoL), b: neer(D - p) };
  const mal = { l: neer(nettoL - 2), b: ladevak };

  it("LK1: ladevak 41,5; vloeren 43,9 en 87,8; bovenste 41,8; lades 158 × 40 × 123", () => {
    expect([ladevak, r6(vloer2), r6(vloer3), bovenste, r6(D)]).toEqual([41.5, 43.9, 87.8, 41.8, 125]);
    for (const l of lades) expect([l.lengte, l.hoogte, l.diepte]).toEqual([158, 40, 123]);
    expect([plank.l, plank.b]).toEqual([159.5, 124.5]);
    expect([mal.l, mal.b]).toEqual([157.5, 41.5]);
    const strookBoven = r6(Hi + t - (t + p + vloer3 + bovenste));
    expect(strookBoven).toBe(2.2);
    expect(strookBoven).toBeLessThan(8);
    const r = rij(h2729, "LK1");
    for (const x of ["44 − 2,4 = 41,6 → 41,5", "vloer 2 = 43,9, vloer 3 = 87,8", "131,8 + 0,2 − 2,4 − 87,8 = 41,8", "lades 158 × 40 × 123 (3×)", "159,5 × (125 − 0,2 = 124,8 → 124,5), 3×", "mal 157,5 × 41,5", "134 − (2,2 + 87,8 + 41,8) = 2,2 < 8"]) expect(r, x).toContain(x);
    for (const x of ["HS3 vervalt", "`openingVol`", "`openingBoven`", "**ladeplank** (LG)", "**bovenplaat**"]) expect(r, x).toContain(x);
  });
  it("LK2: dezelfde lades als de Ladekast (LB, LV, LZ met een nummer), hetzelfde aantal en dezelfde buitenmaat; de planken niet", () => {
    const delen = (l: ReturnType<typeof ladeIn>) => [
      ["LB1", l.bodem.lengte, l.bodem.breedte],
      ["LV1", l.voorAchter.lengte, l.voorAchter.breedte],
      ["LZ1", l.zij.lengte, l.zij.breedte],
    ];
    // gelijke lades: één soort per deel, 3 lades
    for (const l of lades) expect(delen(l)).toEqual(delen(lades[0]!));
    const modulair = delen(lades[0]!).map(([c, a, b], i) => [c, a, b, 3 * [1, 2, 2][i]!]);
    const ladekast = ["LB", "LV", "LZ"].map((c) => {
      const k = o5Karton(c);
      return [`${c}1`, k.lengte, k.breedte, k.aantal];
    });
    expect(modulair).toEqual(ladekast);
    expect(ladekast).toEqual([["LB1", 154, 119, 3], ["LV1", 158, 40, 6], ["LZ1", 119, 40, 6]]);
    // de buitenmaat: (Li + 2t) × (Wi + 2t) × (Hi + t) = de Ladekast 164 × 127 × 134
    expect([Li + 2 * t, Wi + 2 * t, Hi + t]).toEqual([164, 127, 134]);
    expect([o5Karton("R").lengte, o5Karton("Z").lengte + 2, o5Karton("Z").breedte]).toEqual([164, 127, 134]);
    // de platen P van de Ladekast (vóór het bekleden gelijmd) zijn 0,5 groter dan de ladeplanken (V453)
    expect([o5Karton("P").lengte, o5Karton("P").breedte, o5Karton("P").aantal]).toEqual([160, 125, 4]);
    expect([r6(o5Karton("P").lengte - plank.l), r6(o5Karton("P").breedte - plank.b)]).toEqual([0.5, 0.5]);
    const r = rij(h2729, "LK2");
    for (const x of ["LB 154 × 119 (3×), LV 158 × 40 (6×), LZ 119 × 40 (6×), buitenmaat 164 × 127 × 134", "LB1 154 × 119 (3×), LV1 158 × 40 (6×), LZ1 119 × 40 (6×), buitenmaat 164 × 127 × 134", "de ladeplanken 159,5 × 124,5 (P: 160 × 125)", "**Verschil met het bouwplan (V453):**"]) expect(r, x).toContain(x);
  });
  // 0.9.5, stap C deel 5, LK3 (V454): de naam zei "staat nu één keer in de code"; stap C maakte er
  // `// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)` van (het voorbeeld: "na stap C 0")
  it("LK3: de verwijzing `// BL1` staat na stap C niet meer in de code (0), wel `// LK1–LK3`; de rij van BL1 blijft", () => {
    const code = readFileSync("src/boxbuilder/kern/modulair/gereedschap.ts", "utf8");
    expect([...code.matchAll(/\/\/ BL1/g)].length).toBe(0);
    expect(code).toContain("// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)");
    expect(heel.split(/\r?\n/).filter((r) => r.startsWith("| BL1: lades boven elkaar aan dezelfde kant")).length).toBe(2);
    expect(rij(h2729, "LK3")).toContain("`// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)`");
    expect(rij(h2729, "LK3")).toContain("na stap C 0");
  });
});

describe("27.29: raakvlakken en gegevensmodel 0.9.5 (G21)", () => {
  it("de raakvlakken van de overdracht (hoofdstuk 3) staan er, elk met een besluit", () => {
    const r = h2729.slice(h2729.indexOf("**Raakvlakken met 0.9.4**"));
    for (const v of ["V444", "V445", "V447", "V449", "V450", "V452", "V455", "V456"]) expect(r, v).toContain(v);
    for (const x of ["V276", "F-2", "O-092-4", "een vraag bij STOP 1, niet gebouwd"]) expect(r, x).toContain(x);
  });
  it("de tabel noemt elk nieuw veld; elk veld is optioneel", () => {
    const m = h2729.slice(h2729.indexOf("**Gegevensmodel 0.9.5 (G21).**"));
    for (const x of ["`Lade.ruimte`", "`Lade.frontplaat`", "`Ladebeweging`", "`naBak?: string`", "`kern/bestand.ts` (zod)", "`ladeInhoud`", "`ladeInSchuifbak`", "`frontplaatMaan`"]) expect(m, x).toContain(x);
    expect(m).toContain("Elk nieuw veld is optioneel");
  });
  // 0.9.5, stap C deel 2, LR1 (V455, G22): de naam zei "het veld bestaat nog niet; stap C"; sinds deel 1 bestaan de
  // velden en sinds deel 2 krijgt een lade een ruimte met het gereedschap (B1). De toets blijft: een oude lade (de
  // Sieradendoos) heeft geen ruimte en geen frontplaat
  it("een oude lade (de Sieradendoos) heeft geen ruimte en geen frontplaat (G22, V455)", () => {
    const bron = sierLade.bron as unknown as Record<string, unknown>;
    expect(bron.ruimte).toBeUndefined();
    expect(bron.frontplaat).toBeUndefined();
  });
});

describe("27.30: de besluiten 0.9.5 (W6)", () => {
  it.each(reeks("V", 443, 457))("%s staat in 27.30, akkoord bij STOP 1, met een regel", (v) => {
    const r = rij(h2730, v);
    expect(r, v).toMatch(new RegExp(`^\\| ${v} \\| Stap B; akkoord bij STOP 1`));
    expect(r.split("|").length, v).toBe(6);
  });
  // V474 kreeg akkoord na stap C (W7), V490 bij STOP 2 als uitbreiding van V474
  it.each(reeks("V", 458, 513).filter((v) => v !== "V474" && v !== "V490"))("%s staat in 27.30 met een akkoord (STOP 2 of 3), met een regel", (v) => {
    const r = rij(h2730, v);
    expect(r, v).toMatch(Number(v.slice(1)) < 490 ? /^\| V\d+ \| Stap [C-F]; akkoord bij STOP 2[.;]/ : /^\| V\d+ \| Stap [GH]; akkoord bij STOP 3[.;]/);
    expect(r.split("|").length, v).toBe(6);
  });
  it("na STOP 3 is geen besluit van 0.9.5 nog voorlopig", () => {
    expect([...h2730.matchAll(/^\| V\d+ \|.*voorlopig.*$/gim)].map((m) => m[0].slice(0, 80))).toEqual([]);
  });
  it("de V-nummers gaan door na 0.9.4 (V442); geen gat; 0.9.6 gaat door op V514", () => {
    const vorige = [...tussen("### 27.28 Besluiten 0.9.4", "### 27.29").matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    const nummers = [...h2730.matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(Math.max(...vorige)).toBe(442);
    expect(nummers).toEqual(nummers.map((_, i) => 443 + i));
    // 0.9.6, stap B: de besluiten van 0.9.6 (27.32) gaan door op V514; daarvóór is V513 het hoogste nummer
    const later = [...tussen("### 27.32 Besluiten 0.9.6", "## 28. Magneetsluiting").matchAll(/\| V(\d+) \|/g)].map((m) => Number(m[1]));
    expect(nummers[nummers.length - 1]).toBe(513);
    expect(Math.min(...later)).toBe(514);
  });
  it("de verschillen met het bouwplan (E2) staan als besluit: LN3, FP1 en LK2", () => {
    for (const v of ["V446", "V449", "V453"]) expect(rij(h2730, v), v).toContain("**Verschil met het bouwplan (E2):**");
    expect(rij(h2729, "LK2")).toContain("**Verschil met het bouwplan (V453):**");
  });
});
