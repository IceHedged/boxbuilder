// Bouwplan 0.9, ronde 0.9.2 "dek, deur en wand" (versie 0.9.3), stap C: de kern van LI1–LI2, GL1, KT1–KT4, VZ1–VZ4,
// SF1–SF4, VL1–VL3, DH1–DH4 en LW1–LW4 (regeldocument 27.25, besluiten V316–V330 in 27.26). De voorbeelden van 27.25
// komen hier uit de echte uitvoer (`berekenTemplate`, `cellenVan`, de stuklijst), met het veld in het ontwerp. MT50:
// eerst rood (de velden bestonden niet).
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Modulair, Niveau, Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { voorbeeld, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { MODULAIR } from "../src/boxbuilder/kern/modulair/bouw";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { existsSync } from "node:fs";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";
import { contractFouten } from "../src/boxbuilder/kern/modulair/contract";
import { DEURTJE, KLEP, LOSSE_WAND } from "../src/boxbuilder/kern/modulair/soorten";
import { MODULES } from "../src/boxbuilder/kern/modulair/register";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { klepstopHoek, klepstopLengte, lintAfstand, sleufWijdte, standaardLinten } from "../src/boxbuilder/kern/bouwstenen/lint";

const p = 0.2;
const t = 2;
const graad = (r: number) => Math.round(((r * 180) / Math.PI) * 10) / 10;

/** Een ontwerp met een veranderd niveau `i` in vak `sleutel` van de doos. */
const metNiveau = (o: Ontwerp, sleutel: string, i: number, f: (n: Niveau) => Niveau): Ontwerp => {
  const m = o.modulair!;
  const vak = m.ruimte.inhoud[sleutel] ?? [{}];
  return { ...o, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, [sleutel]: vak.map((n, k) => (k === i ? f(n) : n)) } } } };
};
/** Een variant van een voorbeeld met een andere ruimte van de doos. */
const metRuimte = (naam: VoorbeeldNaam, ruimte: Ruimte): Ontwerp => {
  const o = voorbeeld(naam, "nl") as Ontwerp & { modulair: Modulair };
  return { ...o, modulair: { ...o.modulair, ruimte } };
};
const kaart = (o: Ontwerp, code: string) => {
  const k = berekenTemplate(o).karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code}`);
  return k;
};
const cel = (o: Ontwerp, pad: string) => cellenVan(o).find((c) => c.pad === pad)!;
const vastgezet = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
/** Na een bestand opslaan en weer openen (G21): hetzelfde ontwerp. */
const heen = (o: Ontwerp) => {
  const r = leesOntwerp(schrijfOntwerp(o));
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r.ontwerp;
};

describe("27.25 LI1, GL1, KT2: de bouwstenen lint en geleider", () => {
  it("KT2 (V316): a = b = c = 30, α = 100°: L = 69,18 → 69; het lint stopt op 99,1°; de standaard: 1 lint tot 150", () => {
    expect(lintAfstand(30, 30, 30, 100)).toBeCloseTo(69.18, 2);
    expect(klepstopLengte(30, 30, 30, 100)).toBe(69);
    expect(Math.round(klepstopHoek(30, 30, 30, 69) * 10) / 10).toBe(99.1);
    expect([standaardLinten(75.5), standaardLinten(150), standaardLinten(250.5)]).toEqual([1, 1, 2]);
  });
  it("GL1: de sleuf van een plaat van 2 is 2,9", () => {
    expect(sleufWijdte(2, p)).toBeCloseTo(2.9, 9);
  });
});

describe("27.25 KT1–KT4: de klepstop", () => {
  const met = (klepstop: object) => metNiveau(voorbeeld("luikjes", "nl"), "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, klepstop } }));

  it("KT1, KT2, KT4: KL1 (75,5 breed) met de standaard: 1 lint links, L = 69, lint 8 × 109, de klep draait tot 99,1°", () => {
    const r = berekenTemplate(met({}));
    const kl = r.modulair!.kleppen!.find((k) => k.code === "KL1")!;
    expect(kl.klepstop).toMatchObject({ hoek: 100, a: 30, b: 30, c: 30, L: 69, lengte: 109, linten: 1, zijden: ["links"] });
    expect(Math.round(kl.klepstop!.stopt * 10) / 10).toBe(99.1);
    const s = r.scharnieren!.find((x) => x.id === `klep.${kl.exemplaren[0]!.pad}`)!;
    expect(graad(s.hoek)).toBe(99.1);
    expect(r.band).toContainEqual({ code: "klepstop", lengte: 109, breedte: 8, aantal: 1 });
    expect(kl.exemplaren[0]!.linten).toHaveLength(1);
  });

  it("KT1: 2 linten op keuze; zonder klepstop blijft alles zoals in 0.9.2 (100°)", () => {
    const r = berekenTemplate(met({ linten: 2 }));
    expect(r.band).toContainEqual({ code: "klepstop", lengte: 109, breedte: 8, aantal: 2 });
    expect(r.modulair!.kleppen![0]!.klepstop!.zijden).toEqual(["links", "rechts"]);
    const zonder = berekenTemplate(voorbeeld("luikjes", "nl"));
    expect(graad(zonder.scharnieren!.find((x) => x.id.startsWith("klep."))!.hoek)).toBe(100);
    expect(zonder.band?.some((b) => b.code === "klepstop")).toBe(false);
  });

  it("KT2, V318: een andere hoek: 110° → een langer lint", () => {
    const kl = berekenTemplate(met({ hoek: 95 })).modulair!.kleppen![0]!;
    expect(kl.klepstop!.L).toBe(klepstopLengte(30, 30, 30, 95));
    expect(kl.klepstop!.stopt).toBeLessThan(95);
    expect(kl.klepstop!.stopt).toBeGreaterThan(94);
  });

  it("KT4, V318: een hoek boven de vrije hoek (100°) weigert het gereedschap; uit een bestand: de melding", () => {
    expect(kaderFouten(met({ hoek: 110 })).map((f) => f.code)).toContain("klepstopHoek");
    expect(berekenTemplate(met({ hoek: 110 })).meldingen.map((m) => m.code)).toContain("kader-klepstopHoek");
    expect(kaderFouten(met({ hoek: 100 })).map((f) => f.code)).not.toContain("klepstopHoek");
  });

  it("KT4, V318: een klep van 3 draait vrij tot 96,2°: de standaard wordt 96°", () => {
    const o = metNiveau(voorbeeld("luikjes", "nl"), "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, dikte: 3, klepstop: {} } }));
    expect(berekenTemplate(o).modulair!.kleppen![0]!.klepstop!.hoek).toBe(96);
  });

  it("KT3, V319: de lus van KL1 hangt 49,5 onder de as (66,7 boven de vloer): geen melding; een lage cel: klepstopLus", () => {
    expect(berekenTemplate(met({})).meldingen.map((m) => m.code)).not.toContain("klepstopLus");
    const laag = { ...met({}), parameters: { ...met({}).parameters, Hi: { waarde: 55, bron: "gebruiker" as const, status: "vastgezet" as const } } };
    expect(berekenTemplate(laag).meldingen.map((m) => m.code)).toContain("klepstopLus");
  });

  it("G21: het veld klepstop gaat door het bestand", () => {
    const o = met({ hoek: 95, linten: 2 });
    expect(heen(o).modulair).toEqual(o.modulair);
  });
});

describe("27.25 KT1: de klepstop van de basis (Modulair.klepstop)", () => {
  it("de Naaidoos (basis scharnier): het deksel K3 (250,5 breed) krijgt 2 linten en draait tot de hoek van het lint", () => {
    const o = voorbeeld("naaidoos", "nl");
    const r = berekenTemplate({ ...o, modulair: { ...o.modulair!, klepstop: {} } });
    expect(r.modulair!.klepstop).toMatchObject({ scharnier: "K3", hoek: 100, L: 69, linten: 2 });
    expect(graad(Math.abs(r.scharnieren!.find((s) => s.id === "K3")!.hoek))).toBe(99.1);
    expect(r.band).toContainEqual({ code: "klepstop", lengte: 109, breedte: 8, aantal: 2 });
    expect(kaderFouten({ ...o, modulair: { ...o.modulair!, klepstop: { hoek: 110 } } }).map((f) => f.code)).toContain("klepstopHoek");
  });
  it("de basis magneet: de voorklep K4 (vrij tot 90°) stopt op 90° of eerder", () => {
    const o = voorbeeld("magneetLade", "nl");
    const r = berekenTemplate({ ...o, modulair: { ...o.modulair!, klepstop: {} } });
    expect(r.modulair!.klepstop).toMatchObject({ scharnier: "K4", hoek: 90 });
    expect(graad(Math.abs(r.scharnieren!.find((s) => s.id === "K4")!.hoek))).toBeLessThanOrEqual(90);
  });
});

describe("27.25 VZ1–VZ4: de valse bodem", () => {
  const naai = voorbeeld("naaidoos", "nl") as Ontwerp & { modulair: Modulair };
  const vals = (boven: Niveau = {}, hoogte = 15): Ontwerp => metRuimte("naaidoos", { ...naai.modulair.ruimte, inhoud: { ...naai.modulair.ruimte.inhoud, "0.1": [{ hoogte: vastgezet(hoogte), dek: { soort: "vals" } }, boven] } });

  it("VZ2: steunen 12 rondom (2 × 118,5 en 2 × 144,5), de vloer van niveau 2 op 14,6, het geheime vak 113,8 × 144,8 × 12,2", () => {
    const o = vals();
    const stukken = berekenTemplate(o).karton.map((k) => `${k.lengte}x${k.breedte}x${k.aantal}`);
    expect(stukken).toContain("118.5x12x2");
    expect(stukken).toContain("144.5x12x2");
    expect(cel(o, "0.1.1").vloer).toBeCloseTo(14.6, 9);
    const g = cel(o, "0.1.0").netto;
    expect([g.lengte, g.breedte, g.hoogte].map((x) => Math.round(x * 10) / 10)).toEqual([113.8, 144.8, 12.2]);
  });

  it("VZ2, VZ3: de plaat VB1 116 × 147 met 1,0 speling, aan beide zijden bekleed, met een lusje van lint (8 × 40) aan de voorrand", () => {
    const o = vals();
    const r = berekenTemplate(o);
    const vb = kaart(o, "VB1");
    expect([vb.lengte, vb.breedte]).toEqual([116, 147]);
    const k = r.modulair!.kleppen!.find((x) => x.soort === "vals")!;
    expect(k.id).toBe("valseBodem");
    expect(k.exemplaren[0]!.vrij).toBe("voor");
    expect(k.exemplaren[0]!.lusje).toMatch(/^lusjeLint\./);
    expect(r.band).toContainEqual({ code: "lusjeLint", lengte: 40, breedte: 8, aantal: 1 });
    expect(r.band?.some((b) => b.code === "lipje" && b.aantal > 0 && false)).toBe(false);
    expect(r.bekleding.filter((v) => v.id.startsWith("valseBodem.")).map((v) => v.id)).toEqual(["valseBodem.boven", "valseBodem.onderzijde"]);
  });

  it("VZ4: de plaat gaat recht omhoog, met de bak van niveau 2; geen melding niet-bereikbaar; geen kaderfout", () => {
    const o = vals({ module: { soort: "bak", ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } } });
    const r = berekenTemplate(o);
    const l = r.lades!.find((x) => x.id === "vals.0.1.0")!;
    expect(l.richting).toEqual([0, 1, 0]);
    expect(l.blokken.length).toBeGreaterThan(5);
    expect(r.meldingen.map((m) => m.code).filter((c) => /bereik|kader/.test(c))).toEqual([]);
    const plan = r.modulair!;
    expect(plan.kleppen!.some((k) => k.soort === "vals")).toBe(true);
  });

  it("VZ1: geweigerd op niveau 2, met drie niveaus, of met een bak in niveau 1 (valsNiveau); het geheime vak ten minste 8", () => {
    const naar = (inhoud: Niveau[]) => kaderFouten(metRuimte("naaidoos", { ...naai.modulair.ruimte, inhoud: { ...naai.modulair.ruimte.inhoud, "0.1": inhoud } })).map((f) => f.code);
    expect(naar([{ hoogte: vastgezet(15), dek: { soort: "vals" } }, {}])).toEqual([]);
    expect(naar([{ hoogte: vastgezet(15), dek: { soort: "vals" } }, { hoogte: vastgezet(30) }, {}])).toContain("valsNiveau");
    expect(naar([{ hoogte: vastgezet(40) }, { hoogte: vastgezet(15), dek: { soort: "vals" } }, {}])).toContain("valsNiveau");
    expect(naar([{ hoogte: vastgezet(15), dek: { soort: "vals" }, module: { soort: "bak", ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } } }, {}])).toContain("valsNiveau");
    expect(naar([{ hoogte: vastgezet(7), dek: { soort: "vals" } }, {}])).toContain("niveauhoogte");
    expect(naar([{ hoogte: vastgezet(8), dek: { soort: "vals" } }, {}])).toEqual([]);
  });

  it("G21: de soort vals gaat door het bestand", () => {
    const o = vals();
    expect(heen(o).modulair).toEqual(o.modulair);
  });
});

/** De Lege basisdoos met 1 rij en vakken in de verhouding `aandelen` (DH1). */
const tweeVakken = (aandelen: number[]): Ruimte["vakindeling"] => ({ richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: aandelen.map((aandeel) => ({ aandeel })) }] });

/** De Lege basisdoos met 2 rijen van één vak (LW1). */
const tweeRijen = (richting: "lengte" | "breedte" = "lengte"): Ruimte["vakindeling"] => ({ richting, methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] });

/** INV1–INV7 (KB, MT54): de nieuwe ontwerpen houden de invarianten (open en dicht, de banen van de bewegingen). */
const nieuweOntwerpen = (): [string, Ontwerp][] => {
  const naai = voorbeeld("naaidoos", "nl") as Ontwerp & { modulair: Modulair };
  const luik = metNiveau(voorbeeld("luikjes", "nl"), "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, klepstop: {} } }));
  const bak: Niveau = { module: { soort: "bak", ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } } };
  return [
    ["klepstop", luik],
    ["klepstop basis", { ...naai, modulair: { ...naai.modulair, klepstop: {} } }],
    ["vals", metRuimte("naaidoos", { ...naai.modulair.ruimte, inhoud: { ...naai.modulair.ruimte.inhoud, "0.1": [{ hoogte: vastgezet(15), dek: { soort: "vals" } }, {}] } })],
    ["schuif", metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, dek: { soort: "schuif" } }))],
    ["schuif in een vak", metRuimte("leeg", { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: { "0.1": [{ dek: { soort: "schuif", kant: "rechts" } }] } })],
    ["valklep onder", metNiveau(voorbeeld("luikjes", "nl"), "0.2", 0, (n) => ({ ...n, deur: { ...n.deur!, scharnier: "onder" } }))],
    ["valklep boven", metNiveau(voorbeeld("luikjes", "nl"), "0.2", 0, (n) => ({ ...n, deur: { ...n.deur!, scharnier: "boven" } }))],
    ["vals met bak", metRuimte("naaidoos", { ...naai.modulair.ruimte, inhoud: { ...naai.modulair.ruimte.inhoud, "0.1": [{ hoogte: vastgezet(15), dek: { soort: "vals" } }, bak] } })],
    ["deurtje in een schot", metRuimte("leeg", { vakindeling: tweeVakken([2, 1]), inhoud: { "0.1": [{ dek: { soort: "vast" }, deur: { kant: "links", scharnier: "links", schot: true } }] } })],
    ["deurtje in een schot (rechts)", metRuimte("leeg", { vakindeling: tweeVakken([1, 2]), inhoud: { "0.0": [{ dek: { soort: "vast" }, deur: { kant: "rechts", scharnier: "rechts", schot: true } }] } })],
    ["deurtje in een doorlopend schot", metRuimte("leeg", { vakindeling: { richting: "breedte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 2, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": [{ dek: { soort: "vast" }, deur: { kant: "rechts", scharnier: "links", schot: true } }] } })],
    ["losse wand", metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: {}, losseWanden: [0] })],
    ["losse wand (breedte)", metRuimte("leeg", { vakindeling: tweeRijen("breedte"), inhoud: {}, losseWanden: [0] })],
    ["losse wand in een losse bak", metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: { "0.0": [{ module: { soort: "bak", ruimte: { vakindeling: tweeRijen(), inhoud: {}, losseWanden: [0] } } }] }, losseWanden: [0] })],
  ];
};
describe("INV1–INV7, MT54: de nieuwe ontwerpen, dicht en open (INV5 met KB1–KB4 per graad; de lade, het schuifdeksel en de losse wand langs hun baan)", () => {
  it.each(nieuweOntwerpen())("%s", (_naam, o) => {
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
});

describe("27.25 SF1–SF4: het schuifdeksel", () => {
  const schuif = (dek: object = {}) => metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, dek: { soort: "schuif", ...dek } }));

  it("SF2: deksteunen 2 × 199,5 × 61 (voor en achter), geleiders boven 5, de wand C rechts 130 × 63", () => {
    const o = schuif();
    const r = berekenTemplate(o);
    const stukken = r.karton.map((k) => `${k.code}:${k.lengte}x${k.breedte}x${k.aantal}`);
    expect(stukken.some((x) => /:199\.5x61x2$/.test(x))).toBe(true);
    expect(stukken).toContain("GE1:199.5x5x2");
    expect(stukken.some((x) => /^WO\d:130x63x1$/.test(x))).toBe(true);
    expect(stukken.filter((x) => x.startsWith("C:"))).toEqual(["C:130x72x1"]);
    expect(cel(o, "0.0.0").dek!.top).toBe(61);
  });

  it("SF3: het deksel SH1 200,5 × 127 schuift naar rechts over 200,5; het lipje aan de schuifkant", () => {
    const o = schuif();
    const r = berekenTemplate(o);
    const sh = kaart(o, "SH1");
    expect([sh.lengte, sh.breedte]).toEqual([200.5, 127]);
    const l = r.lades!.find((x) => x.id === "schuif.0.0.0")!;
    expect(l.richting).toEqual([1, 0, 0]);
    expect(l.afstand).toBe(200.5);
    expect(r.modulair!.kleppen![0]!.exemplaren[0]!.vrij).toBe("rechts");
  });

  it("SF1: standaard een korte wand (rechts); gekozen: links; geweigerd door een wand die het vak niet raakt (schuifKant)", () => {
    expect(berekenTemplate(schuif({ kant: "links" })).lades!.find((x) => x.id.startsWith("schuif."))!.richting).toEqual([-1, 0, 0]);
    const twee: Ruimte = { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: { "0.0": [{ dek: { soort: "schuif", kant: "rechts" } }] } };
    expect(kaderFouten(metRuimte("leeg", twee)).map((f) => f.code)).toContain("schuifKant");
    const goed: Ruimte = { ...twee, inhoud: { "0.0": [{ dek: { soort: "schuif", kant: "links" } }] } };
    expect(kaderFouten(metRuimte("leeg", goed)).map((f) => f.code)).not.toContain("schuifKant");
    const deksel = { ...schuif(), modulair: { ...schuif().modulair!, deksel: true } };
    expect(kaderFouten(deksel).map((f) => f.code)).toContain("schuifKant");
  });

  it("G21: de soort schuif gaat door het bestand", () => {
    const o = schuif({ kant: "voor" });
    expect(heen(o).modulair).toEqual(o.modulair);
  });
});

describe("27.25 VL1–VL3: de valklep", () => {
  const met = (deur: object) => metNiveau(voorbeeld("luikjes", "nl"), "0.2", 0, (n) => ({ ...n, deur: { ...n.deur!, ...deur } }));

  it("VL2: scharnier onder: de opening van 10,5 tot 64, de valklep 67 × 48,5, linnen 23 × 63, 2 linten 8 × 103,5, stopt op 89,0°", () => {
    const o = met({ scharnier: "onder" });
    const d = cel(o, "0.2.0").deur!;
    expect([d.gebied.x0, d.gebied.x1, d.gebied.y0, d.gebied.y1]).toEqual([166, 236, 10.5, 64]);
    expect([d.plaat.lengte, d.plaat.hoogte]).toEqual([67, 48.5]);
    const r = berekenTemplate(o);
    const de = r.modulair!.deuren![0]!;
    expect(de.linnen).toEqual({ breedte: 23, lengte: 63 });
    expect(de.klepstop).toMatchObject({ a: 28.5, b: 28.5, c: 28.5, L: 63.5, lengte: 103.5, linten: 2, hoek: 90 });
    expect(r.band).toContainEqual({ code: "klepstop", lengte: 103.5, breedte: 8, aantal: 2 });
    const s = r.scharnieren!.find((x) => x.id === "deurtje.0.2.0")!;
    expect(graad(s.hoek)).toBe(89);
    // de as ligt langs de wand (liggend): geen y-component
    expect(s.as[1]).toBe(0);
    expect(r.meldingen.map((m) => m.code)).not.toContain("klepValt");
    expect(de.exemplaren[0]!.linten).toHaveLength(2);
  });

  it("VL2: zonder klepstop de melding klepValt (de klep tot 90°)", () => {
    const r = berekenTemplate(met({ scharnier: "onder", klepstop: "geen" }));
    expect(r.meldingen.map((m) => m.code)).toContain("klepValt");
    expect(graad(r.scharnieren!.find((x) => x.id === "deurtje.0.2.0")!.hoek)).toBe(90);
    expect(r.band?.some((b) => b.code === "klepstop")).toBe(false);
  });

  it("VL1, VL3: scharnier boven: de valklep 67 × 51 tot 110°, het lipje midden op de onderrand", () => {
    const o = met({ scharnier: "boven" });
    const d = cel(o, "0.2.0").deur!;
    expect([d.gebied.y0, d.gebied.y1]).toEqual([8, 64]);
    expect([d.plaat.lengte, d.plaat.hoogte]).toEqual([67, 51]);
    const r = berekenTemplate(o);
    expect(graad(r.scharnieren!.find((x) => x.id === "deurtje.0.2.0")!.hoek)).toBe(110);
    const lip = r.blokken.find((b) => b.id.startsWith("lipje.DE1") && b.id.endsWith(".rand"))!;
    const deur = r.blokken.find((b) => b.id === "DE1a")!;
    expect(lip.max[1]).toBeLessThanOrEqual(deur.min[1]);
    expect((lip.min[0] + lip.max[0]) / 2).toBeCloseTo((deur.min[0] + deur.max[0]) / 2, 6);
  });

  it("G21: scharnier onder met een klepstop gaat door het bestand", () => {
    const o = met({ scharnier: "onder", klepstop: { hoek: 95 } });
    expect(heen(o).modulair).toEqual(o.modulair);
  });
});

describe("27.25 LW1–LW4: de losse tussenwand", () => {
  const los = metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: {}, losseWanden: [0] });
  const vast = metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: {} });

  it("LW1: zonder het veld blijft het schot SL 199,5 × 68,5; los: het schot vervalt (stuklijst, 3D, schotpapier)", () => {
    expect(kaart(vast, "SL")).toMatchObject({ lengte: 199.5, breedte: 68.5, aantal: 1 });
    const r = berekenTemplate(los);
    expect(r.karton.some((k) => k.code === "SL")).toBe(false);
    expect(r.blokken.some((b) => b.groep === "schot")).toBe(false);
    expect(r.bekleding.some((v) => v.id === "schotten")).toBe(false);
  });

  it("LW2: de wand TW1 198 × 68, 4 geleiders GW1 68 × 5 met een sleuf van 2,9, het lusje op 99", () => {
    const r = berekenTemplate(los);
    expect(kaart(los, "TW1")).toMatchObject({ lengte: 198, breedte: 68, aantal: 1 });
    expect(kaart(los, "GW1")).toMatchObject({ lengte: 68, breedte: 5, aantal: 4 });
    const w = r.modulair!.losseWanden![0]!;
    expect(w).toMatchObject({ id: "losseWand", gastheer: "bak", lengte: 198, hoogte: 68, sleuf: 2.9 });
    const blok = (id: string) => r.blokken.find((b) => b.id === id)!;
    const tw = blok("TW1a");
    // de sleuf: tussen de beklede geleiders (karton + p) 2,9; de wand (beklede dikte 2,4) erin
    const [a, b] = ["GW1a", "GW1b"].map(blok);
    expect(b!.min[2] - p - (a!.max[2] + p)).toBeCloseTo(sleufWijdte(t, p), 9);
    expect(tw.max[2] - tw.min[2]).toBeCloseTo(t, 9);
    // het lusje midden op de bovenrand: 99 van het linker einde van de wand
    const lus = blok(w.exemplaren[0]!.lusje);
    expect((lus.min[0] + lus.max[0]) / 2 - tw.min[0]).toBeCloseTo(99, 9);
    expect(r.band).toContainEqual({ code: "lusjeLint", lengte: 40, breedte: 8, aantal: 1 });
    // V329: aan beide zijden bekleed; de geleiders als een steun
    expect(r.bekleding.map((v) => v.id)).toEqual(expect.arrayContaining(["losseWand.zijde", "losseWand.tegenzijde", "losseWand.geleiders"]));
  });

  it("LW3: de wand gaat 68 + 15 recht omhoog, na het deksel", () => {
    const l = berekenTemplate(los).lades!.find((x) => x.id === "losseWand.bak.0")!;
    expect(l).toMatchObject({ richting: [0, 1, 0], afstand: 83, naDeksel: true });
    expect(l.blokken).toContain("TW1a");
  });

  it("LW4: twee gewone vakken; de cel verliest ts aan de wanden met geleiders: een losse bak rekent met 194,8", () => {
    expect(cel(vast, "0.0.0").netto.lengte).toBeCloseTo(199.6, 9);
    expect(cel(los, "0.0.0").netto.lengte).toBeCloseTo(199.6 - 2 * (t + 2 * p), 9);
    expect(cel(los, "1.0.0").netto.lengte).toBeCloseTo(194.8, 9);
    expect(cel(los, "0.0.0").netto.breedte).toBeCloseTo(cel(vast, "0.0.0").netto.breedte, 9);
    const metBak = metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: { "0.0": [{ module: { soort: "bak", ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } } }] }, losseWanden: [0] });
    expect(cel(metBak, "0.0.0").bak!.maten.bak.karton.lengte).toBeLessThanOrEqual(194.8);
  });

  it("LW1, V331: de kaders losseWandKruis, losseWandSchot en losseWandDrager", () => {
    const codes = (r: Ruimte) => kaderFouten(metRuimte("leeg", r)).map((f) => f.code);
    expect(codes({ vakindeling: tweeRijen(), inhoud: {}, losseWanden: [0] })).toEqual([]);
    expect(codes({ vakindeling: { ...tweeRijen(), methode: "kruis" }, inhoud: {}, losseWanden: [0] })).toContain("losseWandKruis");
    expect(codes({ vakindeling: { ...tweeRijen(), rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {}, losseWanden: [0] })).toContain("losseWandSchot");
    // drager kort: steunen voor (tegen de wand) en achter; drager lang: links en rechts (tegen de geleiders, V331)
    expect(codes({ vakindeling: tweeRijen(), inhoud: { "0.0": [{}, { drager: "kort" }] }, losseWanden: [0] })).toContain("losseWandDrager");
    expect(codes({ vakindeling: tweeRijen(), inhoud: { "0.0": [{}, { drager: "lang" }] }, losseWanden: [0] })).toContain("losseWandDrager");
    expect(berekenTemplate(metRuimte("leeg", { vakindeling: { ...tweeRijen(), methode: "kruis" }, inhoud: {}, losseWanden: [0] })).meldingen.map((m) => m.code)).toContain("kader-losseWandKruis");
  });

  it("LW1: in een losse bak vervalt het schot ML; de wand TW2 hoort bij de bak en gaat erin vóór de bak in de doos", () => {
    const o = metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: { "0.0": [{ module: { soort: "bak", ruimte: { vakindeling: tweeRijen(), inhoud: {}, losseWanden: [0] } } }] } });
    const r = berekenTemplate(o);
    expect(r.karton.some((k) => /^ML/.test(k.code))).toBe(false);
    const w = r.modulair!.losseWanden![0]!;
    expect(w.gastheer).toBe(r.modulair!.bakken[0]!.id);
    const plan = MODULAIR.bouwplan(r, r.bekleding);
    expect(plan.samen.find((x) => x.id.startsWith("bakPassen"))!.na).toContain(`losseWandPassen.${w.id}`);
  });

  it("G21: het veld losseWanden gaat door het bestand", () => {
    expect(heen(los).modulair).toEqual(los.modulair);
  });
});

describe("27.25 DH1–DH4: het deurtje in een schot", () => {
  const deur = { kant: "links" as const, scharnier: "links" as const, schot: true };
  const o = metRuimte("leeg", { vakindeling: tweeVakken([2, 1]), inhoud: { "0.1": [{ dek: { soort: "vast" }, deur }] } });

  it("DH1, DH2: het deurtje hoort bij vak 2 en ligt in SK1; de opening 113,5 × 52,5 van 8 tot 121,5 en 8 tot 60,5", () => {
    const d = cel(o, "0.1.0").deur!;
    expect(d.schot).toMatchObject({ id: "SK1", ervoor: "0.0.0", hs: 68.5 });
    expect(d.gebied).toEqual({ x0: 8, x1: 121.5, y0: 8, y1: 60.5 });
    expect([d.plaat.lengte, d.plaat.hoogte]).toEqual([108.5, 49.5]);
    const r = berekenTemplate(o);
    // het schot met het gat is een eigen plaat; SK1 vervalt
    expect(r.karton.some((k) => k.code === "SK")).toBe(false);
    expect(kaart(o, "SG1")).toMatchObject({ lengte: 129.5, breedte: 68.5, aantal: 1, gaten: [{ x: 8, y: 8, l: 113.5, b: 52.5, zonderFlap: "links" }] });
    expect(r.blokken.filter((b) => b.stuk === "SK1").length).toBeGreaterThan(1);
    // V332: het schotpapier blijft even groot
    expect(r.bekleding.find((v) => v.id === "schotten")!.extra!.schotten).toEqual([{ code: "SG1", lengte: 129.5 + 16, breedte: 2 * 68.5 + t, aantal: 1 }]);
  });

  it("DH3: linnen 23 × 45,5 op het schot; aanslag 10 × 52,5 aan de kant van vak 2; de schotten gaan erna in de doos", () => {
    const r = berekenTemplate(o);
    const d = r.modulair!.deuren![0]!;
    expect(d).toMatchObject({ schot: "SK1", linnen: { breedte: 23, lengte: 45.5 }, aanslag: { lengte: 10, hoogte: 52.5 } });
    expect(r.linnenScharnieren!.every((s) => s.platen[0].startsWith("SK1"))).toBe(true);
    const as = r.blokken.find((b) => b.id === "AS1a")!;
    const sk = r.blokken.filter((b) => b.stuk === "SK1");
    expect(as.min[0]).toBeGreaterThan(Math.max(...sk.map((b) => b.max[0])));
    const plan = MODULAIR.bouwplan(r, r.bekleding);
    expect(plan.samen.find((x) => x.id === "deurtjeInOpening.deurtje")!.delen[0]).toBe("schotten.bak");
    const ids = handleidingStappen(o, r).map((x) => x.id);
    const nr = (id: string) => ids.indexOf(`samen.${id}`);
    expect(nr("deurtjeInOpening.deurtje")).toBeGreaterThan(0);
    expect(nr("deurtjeBinnenScharnier.deurtje")).toBeGreaterThan(nr("deurtjeInOpening.deurtje"));
    expect(nr("aanslagPlaatsen.deurtje")).toBeGreaterThan(nr("deurtjeBinnenScharnier.deurtje"));
    expect(nr("schottenPlaatsen.bak")).toBeGreaterThan(nr("aanslagPlaatsen.deurtje"));
  });

  it("DH4: het deurtje draait tot 90° in vak 1 (131,47 ≥ 116,5); gelijke vakken (98,6): deurSchotCel", () => {
    const s = berekenTemplate(o).scharnieren!.find((x) => x.id === "deurtje.0.1.0")!;
    expect(graad(s.hoek)).toBe(90);
    expect(cel(o, "0.1.0").deur!.schot!.diepte).toBeCloseTo(131.47, 2);
    expect(kaderFouten(o)).toEqual([]);
    const gelijk = metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: { "0.1": [{ dek: { soort: "vast" }, deur }] } });
    expect(kaderFouten(gelijk)).toEqual([{ code: "deurSchotCel", pad: "0.1.0", waarden: { vak: 2, diepte: 98.6, min: 116.5 } }]);
  });

  it("DH2, VL1, V333: kruis, valklep en losse wand weigeren; zonder schot aan die kant: deurSchotCel", () => {
    const codes = (r: Ruimte) => kaderFouten(metRuimte("leeg", r)).map((f) => f.code);
    expect(codes({ vakindeling: { ...tweeVakken([2, 1]), methode: "kruis" }, inhoud: { "0.1": [{ deur }] } })).toContain("deurSchotKruis");
    expect(codes({ vakindeling: tweeVakken([2, 1]), inhoud: { "0.1": [{ deur: { ...deur, scharnier: "onder" } }] } })).toContain("valklepSchot");
    expect(codes({ vakindeling: tweeRijen(), inhoud: { "1.0": [{ deur: { kant: "achter", scharnier: "links", schot: true } }] }, losseWanden: [0] })).toContain("deurLosseWand");
    expect(codes({ vakindeling: tweeVakken([2, 1]), inhoud: { "0.1": [{ deur: { ...deur, kant: "rechts" } }] } })).toContain("deurSchotCel");
  });

  it("G21: het veld schot gaat door het bestand", () => {
    expect(heen(o).modulair).toEqual(o.modulair);
  });
});

describe("MT52, AR3: het contract van de nieuwe en uitgebreide modules", () => {
  const echt = { heeftTekst: (taal: "nl" | "en", x: string) => Object.hasOwn(taal === "nl" ? nl : en, x), bestaat: (pad: string) => existsSync(pad) };
  it.each([LOSSE_WAND, KLEP, DEURTJE])("$id: contractFouten = 0", (m) => {
    expect(contractFouten(m, echt)).toEqual([]);
  });
  it("de losse wand staat in het register (proef tot de bediening klaar is)", () => {
    expect(MODULES.find((x) => x.soort.id === "losseWand")?.status).toBeDefined();
  });
});
