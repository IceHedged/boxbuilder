// Bouwplan 0.9, ronde 0.9.1 "materiaal" (versie 0.9.2), stap C: de kern van DI1–DI6, LP1–LP3 en TG1–TG2 (regeldocument
// 27.23, 27.24). De voorbeelden van 27.23 komen hier uit de echte uitvoer (`berekenTemplate`, `cellenVan`, de stuklijst
// en de indeling), met het veld in het ontwerp. MT50: eerst rood (de velden bestonden niet).
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenPapier, nietBekleed } from "../src/boxbuilder/kern/bekleding/papier";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { grijsbordKeuze, grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import { materiaalVan, tegenkasjerenKanten } from "../src/boxbuilder/kern/materiaal";
import type { Dek, Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan, draagvlakVan } from "../src/boxbuilder/kern/modulair/cellen";
import { kaderFouten, kleinsteNiveauhoogte } from "../src/boxbuilder/kern/modulair/kaders";
import { voorbeeld, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { dikteDoel, dikteVanDoel } from "../src/boxbuilder/kern/modulair/bediening";
import { GEREEDSCHAP_MODULE } from "../src/boxbuilder/kern/modulair/register";
import { handelingVan } from "../src/boxbuilder/ui/geschiedenis";
import { readFileSync } from "node:fs";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { handleidingLui } from "../src/boxbuilder/pdf/handleiding";
import { klepSteunHoek } from "../src/boxbuilder/kern/modulair/modules";
import { frontBlokken } from "../src/boxbuilder/kern/instructie/samenvoegen";
import { blokTussen } from "../src/boxbuilder/kern/ruimte";

/** Een ontwerp met een veranderd niveau `i` in vak `sleutel` van de doos. */
const metNiveau = (o: Ontwerp, sleutel: string, i: number, f: (n: Niveau) => Niveau): Ontwerp => {
  const m = o.modulair!;
  const vak = m.ruimte.inhoud[sleutel] ?? [{}];
  return { ...o, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, [sleutel]: vak.map((n, k) => (k === i ? f(n) : n)) } } } };
};
/** De losse bak op niveau 2 van vak 1 (de Naaidoos) met een eigen dikte. */
const naaiBak = (dikte: number) => metNiveau(voorbeeld("naaidoos"), "0.0", 1, (n) => ({ ...n, module: { ...(n.module as object), dikte } as Niveau["module"] }));
const kaart = (o: Ontwerp, code: string) => {
  const k = berekenTemplate(o).karton.find((x) => x.code === code);
  if (!k) throw new Error(`geen ${code}`);
  return k;
};
const cel = (o: Ontwerp, pad: string) => cellenVan(o).find((c) => c.pad === pad)!;
const vergelijk = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  return JSON.stringify({ karton: r.karton, blokken: r.blokken, bekleding: r.bekleding, meldingen: r.meldingen, hulpmiddelen: r.hulpmiddelen, modulair: r.modulair, linnen: r.linnenScharnieren });
};

describe("27.23 DI1, DI6: zonder het veld, of met de dikte t, dezelfde uitvoer", () => {
  it("de Naaidoos met dikte 2 op de losse bak geeft dezelfde uitvoer als zonder (DI6)", () => {
    expect(vergelijk(naaiBak(2))).toBe(vergelijk(voorbeeld("naaidoos")));
  });
  it.each<[VoorbeeldNaam, string, number, (n: Niveau) => Niveau]>([
    ["naaidoos", "0.0", 1, (n) => ({ ...n, dragerDikte: 2 })],
    ["luikjes", "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, dikte: 2, dragerDikte: 2 } })],
    ["luikjes", "0.2", 0, (n) => ({ ...n, deur: { ...n.deur!, dikte: 2 }, dek: { ...n.dek!, dikte: 2 } })],
    ["sieradendoos", "0.0", 0, (n) => ({ ...n, module: { ...(n.module as object), dikte: 2 } as Niveau["module"], dek: { ...n.dek!, dikte: 2 } })],
  ])("%s, vak %s, niveau %i: dikte 2 = zonder (DI6)", (naam, sleutel, i, f) => {
    expect(vergelijk(metNiveau(voorbeeld(naam), sleutel, i, f))).toBe(vergelijk(voorbeeld(naam)));
  });
});

describe("27.23 DI2, DI3: de losse bak van 1,5 in de Naaidoos", () => {
  const o = naaiBak(1.5);
  it("MA1 113 × 144, MB1 116 × 50,5 (2×), MC1 144 × 50,5 (2×), met dikte 1,5", () => {
    const r = berekenTemplate(o);
    const k = (c: string) => r.karton.find((x) => x.code === c)!;
    expect([k("MA1").lengte, k("MA1").breedte, k("MA1").aantal, k("MA1").dikte]).toEqual([113, 144, 1, 1.5]);
    expect([k("MB1").lengte, k("MB1").breedte, k("MB1").aantal, k("MB1").dikte]).toEqual([116, 50.5, 2, 1.5]);
    expect([k("MC1").lengte, k("MC1").breedte, k("MC1").aantal, k("MC1").dikte]).toEqual([144, 50.5, 2, 1.5]);
    // de rest van de doos houdt t (geen veld)
    expect(k("A").dikte).toBeUndefined();
  });
  it("de buitenmaat blijft: bekleed 116,4 × 147,4 × 50,7, speling 1,1 (V297)", () => {
    const b = cel(o, "0.0.1").bak!;
    expect(b.maten.bak.bekleed).toEqual(cel(voorbeeld("naaidoos"), "0.0.1").bak!.maten.bak.bekleed);
    expect(b.maten.speling.lengte).toBeCloseTo(1.1, 9);
    expect([b.maten.Li, b.maten.Wi, b.maten.Hi]).toEqual([113, 144, 49]);
  });
  it("het blok van de wand is 1,5 dik", () => {
    const r = berekenTemplate(o);
    const mb = r.blokken.filter((b) => b.code === "MB1");
    expect(mb.length).toBe(2);
    for (const b of mb) expect(Math.min(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2])).toBeCloseTo(1.5, 6);
  });
});

describe("27.23 DI4: stuklijst en kartonindeling", () => {
  it("de delen van 1,5 staan met dikte 1,5 in de stuklijst en op een eigen reeks vellen", () => {
    const o = naaiBak(1.5);
    const s = effectieveStuklijst(o, berekenTemplate(o));
    const dikte = (c: string) => s.karton.find((x) => x.code === c)!.dikte;
    expect([dikte("MA1"), dikte("MB1"), dikte("MC1")]).toEqual([1.5, 1.5, 1.5]);
    for (const c of ["A", "B", "C", "K1", "K2", "K3", "SK", "ST1"]) expect(dikte(c), c).toBe(2);
    const reeksen = grijsbordPerDikte(s);
    expect(reeksen.map((x) => x.dikte)).toEqual([1.5, 2]);
    const labels = (d: number) => reeksen.find((x) => x.dikte === d)!.vellen.flatMap((v) => v.aftekening.controle.map((c) => c.label));
    expect(new Set(labels(1.5))).toEqual(new Set(["MA1", "MB11", "MB12", "MC11", "MC12"]));
    expect(labels(2)).not.toContain("MA1");
  });
});

describe("27.23 DI2: de steunen van niveau 2 met dikte 3 (de cel eronder wordt smaller)", () => {
  const o = metNiveau(voorbeeld("naaidoos"), "0.0", 1, (n) => ({ ...n, dragerDikte: 3 }));
  it("cel 0.0.0 is 142,8 breed (met t: 144,8); de melding dikteCel", () => {
    expect(cel(o, "0.0.0").netto.breedte).toBeCloseTo(142.8, 9);
    const m = berekenTemplate(o).meldingen.filter((x) => x.code === "dikteCel");
    expect(m).toEqual([{ code: "dikteCel", waarden: { vak: 1, niveau: 1, dikte: 3, mm: 2, nu: 142.8, was: 144.8 } }]);
  });
  it("de steun blijft 118,5 × 47,5, dikte 3; papier 134,5 × 98; draagvlak 2,3", () => {
    const st = kaart(o, "ST1");
    expect([st.lengte, st.breedte, st.dikte]).toEqual([118.5, 47.5, 3]);
    expect(draagvlakVan(o, "0.0.1").map((d) => Math.round(d.mm * 10) / 10)).toEqual([2.3, 2.3]);
    const papier = berekenTemplate(o).bekleding.find((v) => v.id.startsWith("steunen"))!;
    expect(JSON.stringify(papier)).toContain('"lengte":134.5,"breedte":98');
  });
  it("een dunnere drager (1,5): de cel 1 groter, geen melding (V303)", () => {
    const dun = metNiveau(voorbeeld("naaidoos"), "0.0", 1, (n) => ({ ...n, dragerDikte: 1.5 }));
    expect(cel(dun, "0.0.0").netto.breedte).toBeCloseTo(145.8, 9);
    expect(berekenTemplate(dun).meldingen.some((x) => x.code === "dikteCel")).toBe(false);
  });
});

describe("27.23, Welke dikte: dek, klep, deurtje en lade", () => {
  it("DK3: een tussenbodem van 3 op niveau 1 van vak 1 (Naaidoos): steun 44, vloer 47,6", () => {
    const zonder = metNiveau(voorbeeld("naaidoos"), "0.0", 0, (n) => ({ ...n, dek: { soort: "vast" } }));
    const met = metNiveau(voorbeeld("naaidoos"), "0.0", 0, (n) => ({ ...n, dek: { soort: "vast", dikte: 3 } }));
    expect(cel(zonder, "0.0.1").vloer).toBeCloseTo(47.6, 9);
    expect(cel(met, "0.0.1").vloer).toBeCloseTo(47.6, 9);
    expect(cel(zonder, "0.0.0").dek!.top).toBe(45);
    expect(cel(met, "0.0.0").dek!.top).toBe(44);
  });
  it("DK5, DK9: een dichte bovenkant van 3 op vak 2 (Naaidoos): deksteun 95,5, het dek van 95,7 tot 99,1; dikte 3 in de stuklijst", () => {
    const met = metNiveau(voorbeeld("naaidoos"), "0.1", 0, (n) => ({ ...n, dek: { soort: "vast", dikte: 3 } as Dek }));
    const d = cel(met, "0.1.0").dek!;
    expect(d.top).toBe(95.5);
    expect(d.basis + d.top + 0.2).toBeCloseTo(95.7, 9);
    const dek = berekenTemplate(met).karton.find((k) => k.code.startsWith("DK"))!;
    expect([dek.lengte, dek.breedte, dek.dikte]).toEqual([117, 148, 3]);
    const blok = berekenTemplate(met).blokken.find((b) => b.code === dek.code)!;
    expect(blok.max[1] - blok.min[1]).toBeCloseTo(3, 9);
  });
  it("KP3, KP4, V298: een klep van 3 in de Doos met luikjes: g = 4, klep 75,5 × 84, deksteun 65,5, linnen 21,6 × 71,5", () => {
    const met = metNiveau(voorbeeld("luikjes"), "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, dikte: 3 } }));
    const kl = kaart(met, "KL1");
    expect([kl.lengte, kl.breedte, kl.dikte]).toEqual([75.5, 84, 3]);
    const k = berekenTemplate(met).modulair!.kleppen![0]!;
    expect(k.scharniersteun!.hoogte).toBe(65.5);
    expect(k.linnen!.breedte).toBeCloseTo(21.6, 9);
    expect(k.linnen!.lengte).toBe(71.5);
    expect(cel(met, "0.0.0").dek!.plaat.spleet.achter).toBe(4);
  });
  it("V298: een scharniersteun van 3 onder een klep van 2: ook g = 4; linnen (4 − 3,4) + 20 = 20,6", () => {
    const met = metNiveau(voorbeeld("luikjes"), "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, dragerDikte: 3 } }));
    expect(kaart(met, "KL1").breedte).toBe(84);
    expect(kaart(met, "KL1").dikte).toBeUndefined();
    expect(berekenTemplate(met).modulair!.kleppen![0]!.linnen!.breedte).toBeCloseTo(20.6, 9);
    expect(kaart(met, "KS1").dikte).toBe(3);
  });
  it("DT3, DT4, V299: een deurtje van 3: 64 × 53, linnen 24 × 49", () => {
    const met = metNiveau(voorbeeld("luikjes"), "0.2", 0, (n) => ({ ...n, deur: { ...n.deur!, dikte: 3 } }));
    const de = kaart(met, "DE1");
    expect([de.lengte, de.breedte, de.dikte]).toEqual([64, 53, 3]);
    const d = berekenTemplate(met).modulair!.deuren![0]!;
    expect([d.linnen.breedte, d.linnen.lengte]).toEqual([24, 49]);
    expect(d.spleet.bekleed).toBe(4);
  });
  it("LC3: een lade van 1,5 in de Sieradendoos: buiten gelijk, bodem 250 × 157, zijwand 157 × 37,5", () => {
    const met = metNiveau(voorbeeld("sieradendoos"), "0.0", 0, (n) => ({ ...n, module: { ...(n.module as object), dikte: 1.5 } as Niveau["module"] }));
    const lb = kaart(met, "LB1");
    const lz = kaart(met, "LZ1");
    const lv = kaart(met, "LV1");
    expect([lb.lengte, lb.breedte, lb.dikte]).toEqual([250, 157, 1.5]);
    expect([lz.lengte, lz.breedte, lz.dikte]).toEqual([157, 37.5, 1.5]);
    expect([lv.lengte, lv.breedte]).toEqual([253, 37.5]);
    expect(cel(met, "0.0.0").lade!.maten.diepte).toBe(cel(voorbeeld("sieradendoos"), "0.0.0").lade!.maten.diepte);
  });
  it("MR18: met een losse bak van 1,5 is de kleinste hoogte 17,7 (met t: 18,2); een niveau van 18,1 past alleen met 1,5", () => {
    expect(kleinsteNiveauhoogte(1.5, 0.2)).toBeCloseTo(17.7, 9);
    // niveau 1 van vak 1 zo hoog dat niveau 2 (met de losse bak) netto 18,1 hoog is (tussen 17,7 en 18,2)
    const hoog = (o: Ontwerp) => metNiveau(o, "0.0", 0, (n) => ({ ...n, hoogte: { waarde: 82.1, bron: "gebruiker", status: "vastgezet" } }));
    const fout = (o: Ontwerp) => kaderFouten(o).filter((f) => f.code === "niveauhoogte" || f.code === "bakhoogte").map((f) => [f.code, f.waarden.min]);
    expect(cel(hoog(naaiBak(1.5)), "0.0.1").netto.hoogte).toBeCloseTo(18.1, 9);
    expect(fout(hoog(naaiBak(1.5)))).toEqual([]);
    expect(fout(hoog(voorbeeld("naaidoos")))).not.toEqual([]);
  });
  it("MG5: een magneet 10 × 10 × 1,5 in een dekseltje van 1,5: 1,5 − 1,5 = 0 < 0,5: melding; met t (2): geen", () => {
    const tedik = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((m) => m.code === "magneet-te-dik");
    const theedoos = voorbeeld("theedoosMagneet");
    expect(tedik(theedoos)).toEqual([]);
    const dun = metNiveau(theedoos, "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, dikte: 1.5 } }));
    expect(tedik(dun)).toEqual([{ code: "magneet-te-dik", waarden: { rest: 0, minimum: 0.5 } }]);
  });
});

describe("27.23 gegevensmodel (G21): het bestand", () => {
  it("de velden blijven bewaard na opslaan en openen", () => {
    let o = naaiBak(1.5);
    o = metNiveau(o, "0.0", 1, (n) => ({ ...n, dragerDikte: 3 }));
    o = { ...o, looprichting: { "karton:A": "x" }, tegenkasjeren: ["dek.bak.1.onder"] };
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect("ontwerp" in terug ? terug.ontwerp : terug).toMatchObject({ looprichting: { "karton:A": "x" }, tegenkasjeren: ["dek.bak.1.onder"] });
    const t = ("ontwerp" in terug ? terug.ontwerp : terug) as Ontwerp;
    const n = t.modulair!.ruimte.inhoud["0.0"]![1]!;
    expect(n.dragerDikte).toBe(3);
    expect((n.module as { dikte?: number }).dikte).toBe(1.5);
  });
});

/** De Lege basisdoos met een dek in vak 1 (V309: een kaart van `herzien`). */
const legeMetDek = (dek: Dek, extra: Partial<Ontwerp> = {}): Ontwerp => {
  const o = voorbeeld("leeg");
  const m = o.modulair!;
  return { ...o, ...extra, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { "0.0": [{ dek }] } } } };
};
const indeling = (o: Ontwerp) => {
  const k = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
  return grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)), k.formaten, k.instelling).flatMap((x) => x.vellen);
};
const plaatsVan = (o: Ontwerp, label: string) => {
  for (const v of indeling(o)) for (const d of v.aftekening.delen) if (d.deel.label === label) return { vel: v.naam, gedraaid: d.gedraaid };
  throw new Error(`geen ${label}`);
};
const papierVan = (o: Ontwerp) => berekenPapier(o, berekenTemplate(o));

describe("27.23 LP1: de looprichting per deel", () => {
  it("V304: karton is vrij; zonder keuze dezelfde indeling als 0.9.1", () => {
    expect(plaatsVan(voorbeeld("leeg"), "A")).toEqual({ vel: "A5", gedraaid: true });
    expect(plaatsVan({ ...voorbeeld("leeg"), looprichting: { "karton:A": "vrij" } }, "A")).toEqual({ vel: "A5", gedraaid: true });
  });
  it("A vastgezet op x: op A5 met de lengte langs de looprichting van het vel (N21)", () => {
    expect(plaatsVan({ ...voorbeeld("leeg"), looprichting: { "karton:A": "x" } }, "A")).toEqual({ vel: "A5", gedraaid: true });
  });
  it("A vastgezet op y: niet gedraaid; 200 past niet in de breedte van A5 (148): op A4", () => {
    expect(plaatsVan({ ...voorbeeld("leeg"), looprichting: { "karton:A": "y" } }, "A")).toEqual({ vel: "A4", gedraaid: false });
  });
  it("P1 (kruis, 382 × 312): de app kiest y (H5); vastgezet op x krijgt het deel x", () => {
    const p1 = (o: Ontwerp) => papierVan(o).flatMap((r) => r.keuzes.flatMap((k) => k.optie.delen)).find((d) => d.label === "P1")!;
    expect([p1(voorbeeld("leeg")).id, p1(voorbeeld("leeg")).looprichting]).toEqual(["bak.buiten:kruis", "y"]);
    expect(p1({ ...voorbeeld("leeg"), looprichting: { "bak.buiten:kruis": "x" } }).looprichting).toBe("x");
    expect(p1({ ...voorbeeld("leeg"), looprichting: { "bak.buiten:kruis": "vrij" } }).looprichting).toBeNull();
  });
});

describe("27.23 LP3: de melding looprichtingDwars", () => {
  const meldingen = (o: Ontwerp) => [...berekenTemplate(o).meldingen, ...papierVan(o).flatMap((r) => r.meldingen)].filter((m) => m.code === "looprichtingDwars");
  it("P1 vastgezet op x: 382 > 150 en dwars op zijn vouwlijn: melding", () => {
    expect(meldingen({ ...voorbeeld("leeg"), looprichting: { "bak.buiten:kruis": "x" } })).toEqual([{ code: "looprichtingDwars", waarden: { deel: "P1" } }]);
  });
  it("P1 op y (zoals de app) of vrij: geen melding", () => {
    expect(meldingen({ ...voorbeeld("leeg"), looprichting: { "bak.buiten:kruis": "y" } })).toEqual([]);
    expect(meldingen({ ...voorbeeld("leeg"), looprichting: { "bak.buiten:kruis": "vrij" } })).toEqual([]);
  });
  it("KL1 van de Doos met luikjes (75,5 × 85) dwars op het scharnier: geen melding (85 < 150)", () => {
    expect(meldingen({ ...voorbeeld("luikjes"), looprichting: { "karton:KL1": "y" } })).toEqual([]);
  });
  it("V305: een klep van de Lege basisdoos (langer dan 150) dwars op haar scharnier: melding; langs: geen", () => {
    const o = legeMetDek({ soort: "klep" });
    const kl = kaart(o, "KL1");
    expect(Math.max(kl.lengte, kl.breedte)).toBeGreaterThan(150);
    expect(meldingen({ ...o, looprichting: { "karton:KL1": "y" } })).toEqual([{ code: "looprichtingDwars", waarden: { deel: "KL1" } }]);
    expect(meldingen({ ...o, looprichting: { "karton:KL1": "x" } })).toEqual([]);
  });
});

describe("27.23 TG1, TG2: tegenkasjeren", () => {
  const p2 = (vlakken: string, papier: string | null) => ({ papier, vlakken, methode: "automatisch" as const });
  const metBekleding = (o: Ontwerp, extra: { papier: string | null; vlakken: string; methode: "automatisch" }[]): Ontwerp => ({ ...o, bekleding: [...(o.bekleding ?? []), ...extra] });
  const krom = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((m) => m.code === "kromTrekken");
  const dicht = () => metBekleding(legeMetDek({ soort: "vast" }), [p2("dek.bak.1.boven", "p2"), p2("dek.bak.1.onder", null)]);
  it("de dichte bovenkant (198 × 128 = 253,44 cm²) met papier boven en niet onder: melding", () => {
    expect([kaart(dicht(), "DK1").lengte, kaart(dicht(), "DK1").breedte]).toEqual([198, 128]);
    expect(krom(dicht())).toEqual([{ code: "kromTrekken", waarden: { deel: "DK1", vlak: "dek.bak.1.onder" } }]);
  });
  it("beide kanten kaal of beide bekleed: geen melding", () => {
    expect(krom(legeMetDek({ soort: "vast" }))).toEqual([]);
    expect(krom(metBekleding(legeMetDek({ soort: "vast" }), [p2("dek.bak.1.boven", "p2"), p2("dek.bak.1.onder", "p2")]))).toEqual([]);
  });
  it("TG2: met Tegenkasjeren geen melding, en kraftpapier 194 × 124 bij de hulpmiddelen (V308)", () => {
    const o = { ...dicht(), tegenkasjeren: ["dek.bak.1.onder"] };
    expect(krom(o)).toEqual([]);
    expect(berekenTemplate(o).hulpmiddelen?.filter((h) => h.code === "kraft")).toEqual([{ code: "kraft", lengte: 194, breedte: 124, aantal: 1 }]);
    expect(berekenTemplate(dicht()).hulpmiddelen?.some((h) => h.code === "kraft") ?? false).toBe(false);
  });
  it("de dichte bovenkant van de Doos met luikjes (DK1 76,5 × 88 = 67,32 cm²) zonder papier onder: geen melding", () => {
    const o = metBekleding(voorbeeld("luikjes"), [p2("dek.bak.3.boven", "p2"), p2("dek.bak.3.onder", null)]);
    expect([kaart(o, "DK1").lengte, kaart(o, "DK1").breedte]).toEqual([76.5, 88]);
    expect(krom(o)).toEqual([]);
  });
  it("O-092-5 (stap H): een kale kant met kraftpapier telt niet als \"niet bekleed\" (V307)", () => {
    const o = { ...dicht(), tegenkasjeren: ["dek.bak.1.onder"] };
    const r = berekenTemplate(o);
    const kraft = tegenkasjerenKanten(o, r).map((k) => k.vlak);
    expect(kraft).toEqual(["dek.bak.1.onder"]);
    expect(nietBekleed(dicht(), alleVlakken(dicht()))).toContain("dek.bak.1.onder");
    expect(nietBekleed(o, alleVlakken(o, r))).toContain("dek.bak.1.onder");
    expect(nietBekleed(o, alleVlakken(o, r), kraft)).not.toContain("dek.bak.1.onder");
    // de andere vlakken blijven zoals ze waren
    expect(nietBekleed(o, alleVlakken(o, r), kraft)).toEqual(nietBekleed(o, alleVlakken(o, r)).filter((v) => v !== "dek.bak.1.onder"));
  });
  it("V309: een oude kaart krijgt geen melding en geen kraftpapier", () => {
    const o1 = { ...voorbeeld("leeg"), template: "o1" } as Ontwerp;
    expect(materiaalVan({ ...o1, tegenkasjeren: ["x"] }, berekenTemplate(dicht()))).toEqual({ meldingen: [], hulpmiddelen: [] });
  });
});

describe("27.23 DI5: het gereedschap Dikte (pasToe, dikteDoel)", () => {
  const naai = voorbeeld("naaidoos");
  const dikte = (o: Ontwerp, doel: "module" | "drager" | "dek" | "dekDrager" | "deur", waarde: number | null, pad: string) => pasToe(o, { soort: "dikte", doel, waarde }, pad);
  it("Dikte 1,5 op de losse bak van niveau 2 = het veld dikte (DI1); null = zonder (Zoals het ontwerp)", () => {
    const nieuw = dikte(naai, "module", 1.5, "0.0.1");
    expect(isWeigering(nieuw)).toBe(false);
    expect((nieuw as Ontwerp).modulair).toEqual(naaiBak(1.5).modulair);
    expect(dikteVanDoel(nieuw as Ontwerp, "0.0.1", "module")).toEqual({ waarde: 1.5, eigen: true });
    const terug = dikte(nieuw as Ontwerp, "module", null, "0.0.1") as Ontwerp;
    expect(terug.modulair).toEqual(naai.modulair);
    expect(dikteVanDoel(terug, "0.0.1", "module")).toEqual({ waarde: 2, eigen: false });
  });
  it("V301: 1,2 en 4,5 worden geweigerd (1 tot en met 4, stap 0,5)", () => {
    for (const w of [1.2, 4.5, 0.5]) expect(dikte(naai, "module", w, "0.0.1")).toEqual({ reden: "weiger.dikte.reden", remedie: "weiger.dikte.remedie", waarden: { min: 1, max: 4 } });
  });
  it("MA5: niveau 1 heeft geen drager; een cel zonder bak of lade heeft geen module; geen dek = geenDek", () => {
    expect(dikte(naai, "drager", 1.5, "0.0.0")).toMatchObject({ reden: "weiger.drager.reden" });
    expect(dikte(voorbeeld("leeg"), "module", 1.5, "0.0.0")).toMatchObject({ reden: "weiger.dikteGeen.reden" });
    expect(dikte(voorbeeld("leeg"), "dek", 1.5, "0.0.0")).toMatchObject({ reden: "weiger.geenDek.reden" });
  });
  it("de drager van niveau 2 (DI2) en het dek met zijn drager (DK3)", () => {
    expect((dikte(naai, "drager", 1.5, "0.0.1") as Ontwerp).modulair).toEqual(metNiveau(naai, "0.0", 1, (n) => ({ ...n, dragerDikte: 1.5 })).modulair);
    const dek = dikte(legeMetDek({ soort: "vast" }), "dek", 2.5, "0.0.0") as Ontwerp;
    expect(dek.modulair?.ruimte.inhoud["0.0"]?.[0]?.dek).toEqual({ soort: "vast", dikte: 2.5 });
  });
  it("dikteDoel: het blok van de losse bak kiest de module; een steun kiest de drager van het niveau erboven", () => {
    const r = berekenTemplate(naai);
    const bak = r.modulair!.bakken.find((b) => b.exemplaren.some((e) => e.pad === "0.0.1"))!;
    expect(dikteDoel(naai, r, bak.exemplaren.find((e) => e.pad === "0.0.1")!.blokken[0]!)).toEqual({ pad: "0.0.1", doel: "module" });
    const steun = r.modulair!.steunen.flatMap((s) => s.exemplaren.flat()).find((p) => p.eigenaar === "0.0.0");
    expect(steun).toBeDefined();
    expect(dikteDoel(naai, r, steun!.blok)).toEqual({ pad: "0.0.1", doel: "drager" });
    // een blok van de doos zelf (de bodem) heeft geen eigen dikte
    expect(dikteDoel(naai, r, r.blokken.find((b) => b.code === "A")!.id)).toBeUndefined();
  });
  it("DI5: het gereedschap staat in het register bij de modules met een eigen dikte", () => {
    expect([...GEREEDSCHAP_MODULE.dikte]).toEqual(["steun", "losseBak", "lade", "dek", "klep", "deurtje"]);
  });
  it("OM2: de handelingen looprichting (LP1) en tegenkasjeren (TG2) hebben hun eigen naam", () => {
    const o = voorbeeld("leeg");
    expect(handelingVan(o, { ...o, looprichting: { "karton:A": "x" } })).toEqual({ soort: "looprichting" });
    expect(handelingVan(o, { ...o, tegenkasjeren: ["dek.bak.1.onder"] })).toEqual({ soort: "tegenkasjeren" });
  });
});

describe("27.23 LP1: de looprichting die de app koos blijft bekend als de gebruiker het deel vastzet", () => {
  it("P1 vastgezet op x: looprichting x, appLooprichting y (H5)", () => {
    const o = { ...voorbeeld("leeg"), looprichting: { "bak.buiten:kruis": "x" as const } };
    const deel = (x: Ontwerp) => papierVan(x).flatMap((r) => r.keuzes.flatMap((k) => k.optie.delen)).find((d) => d.id === "bak.buiten:kruis")!;
    expect([deel(o).looprichting, deel(o).appLooprichting]).toEqual(["x", "y"]);
    // zonder keuze: geen appLooprichting (de uitvoer verandert niet, DI6)
    expect("appLooprichting" in deel(voorbeeld("leeg"))).toBe(false);
  });
});

describe("27.23 TG2: de stap Tegenkasjeren in de handleiding (V308)", () => {
  // tests/fixtures/0.9.2/dichte-bovenkant.boxbuilder: de dichte bovenkant DK1 198 × 128, papier boven, onder kaal
  const bestand = (leesOntwerp(readFileSync("tests/fixtures/0.9.2/dichte-bovenkant.boxbuilder", "utf8")) as { ontwerp: Ontwerp }).ontwerp;
  const o: Ontwerp = { ...bestand, tegenkasjeren: ["dek.bak.1.onder"] };
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  it("de stap komt vóór \"bovenkant bekleden\" van DK1, snijdt DK1 en heeft drogen (10 min onder gewicht)", () => {
    const i = stappen.findIndex((s) => s.kraft);
    expect(i).toBeGreaterThan(0);
    const s = stappen[i]!;
    expect([s.id, s.soort, s.vlak, s.bouw, s.kop.sleutel, s.uitleg.sleutel, s.drogen?.sleutel, s.aanzicht.omgedraaid]).toEqual(["dek.bak.1.tegenkasjeren:dek.bak.1.onder", "bekleed", "dek.bak.1.onder", ["DK1"], "hkop.tegenkasjeren", "huitleg.tegenkasjeren", "drogen.kort", true]);
    expect(stappen[i + 1]!.id).toBe("dek.bak.1.buiten:dek.bak.1.boven");
    expect(stappen[i + 1]!.bouw).toEqual([]);
    expect([dekking(o, r, stappen), volgordeFouten(o, r, stappen), gvFouten(o, r, stappen)]).toEqual([[], [], []]);
  });
  it("zonder de keuze geen stap; de handleiding is dan die van 0.9.1 (DI6)", () => {
    expect(handleidingStappen(bestand, berekenTemplate(bestand)).some((s) => s.kraft)).toBe(false);
    expect(handleidingStappen(bestand, berekenTemplate(bestand)).map((s) => s.id)).toEqual(stappen.filter((s) => !s.kraft).map((s) => s.id));
  });
  it("de beelden: omdraaien, het kraftpapier lijmen, op de kale kant (drogen), terugdraaien; Nodig: kraftpapier 194 × 124 en een gewicht", () => {
    const m = maakBeeldmodel(o, r, { camera: false });
    expect(m.fouten).toEqual([]);
    const st = m.model.stappen.find((x) => x.id === "dek.bak.1.tegenkasjeren:dek.bak.1.onder")!;
    expect(st.beelden.map((b) => [b.soort, b.zin.sleutel])).toEqual([
      ["omdraaien", "beeld.omdraaien"],
      ["lijmen", "beeld.kraftNaast"],
      ["plaatsen", "beeld.tegenkasjeren"],
      ["omdraaien", "beeld.draaiTerug"],
    ]);
    expect(st.beelden[2]!.symbolen.map((x) => x.soort)).toContain("drogen");
    expect(st.beelden[2]!.papier.every((p) => p.materiaal.rol === "kraft" && p.materiaal.kleur === "#c9a36b")).toBe(true);
    expect(st.nodig.papier).toEqual([]);
    expect(st.nodig.hulp.map((h) => h.sleutel)).toEqual(["hulp.lijm", "hulp.vouwbeen", "hulp.gewicht"]);
    // V702 (0.9.7): het kraftpapier blijft in de doos: onder Onderdelen (was: Hulpmiddelen)
    expect(st.nodig.onderdelen).toEqual([expect.objectContaining({ sleutel: "hulp.kraft", waarden: { maat: "194 × 124" } })]);
  });
});

describe("27.23 DI4, V314 (stap G, blinde lezer G-1): NODIG noemt de eigen dikte van een deel", () => {
  it("Doos met eigen dikten: TB1 3 mm, MA1 1,5 mm; een deel met t (A) zonder dikte", () => {
    const o = voorbeeld("materiaal");
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    const karton = m.model.stappen.flatMap((s) => s.nodig.karton);
    const van = (code: string) => [...new Set(karton.filter((k) => k.code === code).map((k) => k.dikte))];
    expect(van("TB1")).toEqual([3]);
    expect(van("MA1")).toEqual([1.5]);
    expect(van("A")).toEqual([undefined]);
    expect(karton.filter((k) => k.code === "A").every((k) => !("dikte" in k))).toBe(true);
  });
  it("de stappagina: \"3 mm dik\" op een eigen regel onder TB1 (breekt niet over twee regels)", () => {
    const o = voorbeeld("materiaal");
    const p = handleidingLui(o, berekenTemplate(o), "nl").paginas.find((x) => x.titel.endsWith("tegenkasjeren"))!;
    const regels = [...p.maak().matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]!);
    const i = regels.findIndex((r) => r.startsWith("TB1 ") && r.includes("117 × 148"));
    expect(i).toBeGreaterThanOrEqual(0);
    expect(regels[i]).not.toContain("dik");
    expect(regels[i + 1]).toBe("3 mm dik");
  });
  it("zonder eigen dikte: geen dikte in NODIG (DI6)", () => {
    const o = voorbeeld("leeg");
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    expect(m.model.stappen.flatMap((s) => s.nodig.karton).some((k) => "dikte" in k)).toBe(false);
  });
});

describe("27.23 DI3 (MT53, stap F): de uitslag en de recepten rekenen met de eigen dikte van het deel", () => {
  const vlak = (o: Ontwerp, id: string) => berekenTemplate(o).bekleding.find((v) => v.id === id);

  it("de vlakken van een losse bak, een lade, een dek, een klep en een deurtje met het veld dragen hun dikte", () => {
    const o = voorbeeld("materiaal");
    expect(vlak(o, "losseBak.buiten")?.extra?.t).toBe(1.5);
    expect(vlak(o, "losseBak.binnen")?.extra?.t).toBe(1.5);
    expect(vlak(o, "tussenbodem.bak.2.1.boven")?.extra?.t).toBe(3);
    expect(vlak(o, "tussenbodem.bak.2.1.onder")?.extra?.t).toBe(3);
    // de lade eronder heeft geen eigen dikte
    expect(vlak(o, "lade.buiten")?.extra?.t).toBeUndefined();
  });

  it("DI6: zonder het veld heeft geen vlak een eigen dikte (de uitslag rekent met t, zoals 0.9.1)", () => {
    for (const naam of ["naaidoos", "luikjes", "sieradendoos", "ladedoos"] as VoorbeeldNaam[]) {
      expect(berekenTemplate(voorbeeld(naam)).bekleding.filter((v) => v.extra?.t !== undefined).map((v) => v.id), naam).toEqual([]);
    }
  });

  it("H3: de losse bak van 4: het buitenvel rekent met 4 (de omslag gaat over de dikke rand), niet met t = 2", () => {
    const vel = (o: Ontwerp) => {
      const r = berekenTemplate(o);
      return berekenPapier(o, r).flatMap((p) => p.keuzes).find((k) => k.laag === "losseBak.buiten")!.optie.delen.map((d) => [d.b, d.h]);
    };
    // de buitenmaat van de bak blijft (V297); alleen de rand is dikker: 2 × (4 − 2) meer papier over de rand
    expect(vel(voorbeeld("naaidoos"))).toEqual([[251, 282]]);
    expect(vel(naaiBak(4))).toEqual([[251 + 2 * (4 - 2), 282 + 2 * (4 - 2)]]);
    expect(vel(naaiBak(2))).toEqual(vel(voorbeeld("naaidoos")));
  });

  it("de tabel \"Welke dikte\" (rij H3, H15) en V310 noemen het kruisvel van de bak van 4 zoals de kern het rekent", () => {
    const doc = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8").split(/\r?\n/);
    const r = berekenTemplate(naaiBak(4));
    const [b4, h4] = berekenPapier(naaiBak(4), r).flatMap((p) => p.keuzes).find((k) => k.laag === "losseBak.buiten")!.optie.delen.map((d) => [d.b, d.h])[0]!;
    const rij = doc.find((l) => l.startsWith("| H3, H15 (bekleding")) ?? "";
    expect(rij).toContain(`kruisvel ${b4} × ${h4} (met t: 251 × 282`);
    expect(doc.find((l) => l.startsWith("| V310 |")) ?? "").toContain(`kruisvel ${b4} × ${h4} (met t: 251 × 282)`);
  });
});

describe("MT55 (ronde 0.9.2): de kaart Doos met eigen dikten", () => {
  const o = voorbeeld("materiaal");
  const r = berekenTemplate(o);

  it("de losse bak van 1,5 (DI3: MA1 113 × 144), de tussenbodem van 3 en het kraftpapier 113 × 144 (TG2)", () => {
    const karton = (code: string) => r.karton.find((k) => k.code === code);
    expect([karton("MA1")?.lengte, karton("MA1")?.breedte, karton("MA1")?.dikte]).toEqual([113, 144, 1.5]);
    expect([karton("TB1")?.lengte, karton("TB1")?.breedte, karton("TB1")?.dikte]).toEqual([117, 148, 3]);
    expect(o.tegenkasjeren).toEqual(["tussenbodem.bak.2.1.onder"]);
    expect(materiaalVan(o, r)).toEqual({ meldingen: [], hulpmiddelen: [{ code: "kraft", lengte: 113, breedte: 144, aantal: 1 }] });
    expect(r.meldingen).toEqual([]);
  });

  it("de handleiding heeft de stap Tegenkasjeren vóór het bekleden van de bovenkant", () => {
    const ids = handleidingStappen(o, r).map((s) => s.id);
    const tk = ids.indexOf("tussenbodem.bak.2.1.tegenkasjeren:tussenbodem.bak.2.1.onder");
    expect(tk).toBeGreaterThan(0);
    expect(ids[tk + 1]).toBe("tussenbodem.bak.2.1.buiten:tussenbodem.bak.2.1.boven");
  });
});

describe("V311 (na STOP 2): dik karton in de beelden", () => {
  const graden = (r: number) => (r * 180) / Math.PI;
  const raak = (td: number) => 180 - graden(Math.atan2(td + 0.2, 0.2)) + graden(Math.asin(0.2 / Math.hypot(td + 0.2, 0.2)));
  const v311 = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8").split(/\r?\n/).find((l) => l.startsWith("| V311 |")) ?? "";

  it("(a) KP7: een klep van 2 draait tot 100° (zij raakt pas bij 100,4°: DI6); een dikkere tot 1° vóór de steun", () => {
    expect(raak(2)).toBeCloseTo(100.39, 2);
    expect(graden(klepSteunHoek(2, 0.2))).toBeCloseTo(100, 9);
    expect(graden(klepSteunHoek(1, 0.2))).toBeCloseTo(100, 9);
    expect(graden(klepSteunHoek(2.5, 0.2))).toBeCloseTo(raak(2.5) - 1, 9);
    expect(graden(klepSteunHoek(3, 0.2))).toBeCloseTo(raak(3) - 1, 9);
    expect(graden(klepSteunHoek(4, 0.2))).toBeGreaterThanOrEqual(90);
    const een = (x: number) => x.toFixed(1).replace(".", ",");
    expect(v311).toContain(`klep 2,5: ${een(raak(2.5))}° → ${een(raak(2.5) - 1)}°; klep 3: ${een(raak(3))}° → ${een(raak(3) - 1)}°`);
    expect(v311).toContain("100,4°");
  });

  it("(b) LC8: het front van een lade van 4 is de plaat aan de voorkant, niet de hele lade", () => {
    const r: [number, number, number] = [1, 0, 0];
    const lade = [
      blokTussen("LB1", "LB", "lade", [0, 0, 0], [100, 4, 40]),
      blokTussen("LZ1a", "LZ", "lade", [0, 0, -4], [100, 40, 0]),
      blokTussen("LV1b", "LV", "lade", [-4, 0, -4], [0, 40, 44]),
      blokTussen("LH1", "LH", "lade", [100, 0, -4], [104, 40, 44]),
    ];
    expect(frontBlokken(lade, r).map((b) => b.id)).toEqual(["LH1"]);
    // (een front van 2: zoals vóór V311)
    const dun = [...lade.slice(0, 3), blokTussen("LH1", "LH", "lade", [100, 0, -2], [102, 40, 42])];
    expect(frontBlokken(dun, r).map((b) => b.id)).toEqual(["LH1"]);
  });
});
