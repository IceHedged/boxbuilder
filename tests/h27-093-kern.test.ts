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
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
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
