// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap C, deel C5: het plateau van grijsbord met een bed (BE1–BE5;
// V372, V373, V379, V380, V382, V383, V387; deel C9: V402, V403). MT50: eerst rood (er was nog geen module plateau). De voorbeelden van 27.27
// (de Naaidoos, vak 2, met het flesje) komen uit de echte uitvoer: `cellenVan`, `kaderFouten`, `pasToe`,
// `berekenTemplate`, de stuklijst, de kartonindeling, de uitslag, het bouwplan en het contract.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Niveau, Plateau } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { MODULAIR } from "../src/boxbuilder/kern/modulair/bouw";
import { STANDAARD_VOORWERPEN } from "../src/boxbuilder/kern/voorwerpen";
import { plateauFlap, plateauMaten, plateauPlaat, plateauSpeling, plateauTeHoog, plateauUitsnede, PLATEAU_REGELS } from "../src/boxbuilder/kern/modulair/module/plateau";
import { PLATEAU } from "../src/boxbuilder/kern/modulair/soorten";
import { MODULES } from "../src/boxbuilder/kern/modulair/register";
import { contractFouten } from "../src/boxbuilder/kern/modulair/contract";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { onderdelenVan, vlakFase } from "../src/boxbuilder/kern/onderdelen";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { kartonAftekeningen } from "../src/boxbuilder/kern/kartonindeling";
import { plaatToevoeging } from "../src/boxbuilder/kern/bouwstenen/opening";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { vertaal } from "../src/i18n";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";
import { metNiveau, metRuimte, tweeRijen, tweeVakken } from "./helpers/ontwerpen-093";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";

const p = 0.2;
const t = 2;
const fles = STANDAARD_VOORWERPEN[0]!;
const naaidoos = () => voorbeeld("naaidoos", "nl");
/** De Naaidoos, vak 2 (118,6 × 149,6, Hc 99,8), met een plateau met het flesje, zoals de gebruiker het zet (MU). */
const metPlateau = (type: "bed" | "door", lagen: 1 | 2 | 3 = 3, o: Ontwerp = naaidoos()): Ontwerp => {
  const x = pasToe(o, { soort: "plateau", type, lagen, voorwerp: fles }, "0.1.0");
  if (isWeigering(x)) throw new Error(x.reden);
  return x;
};
/** Een plateau rechtstreeks in een niveau (zoals uit een bestand). */
const zet = (o: Ontwerp, sleutel: string, i: number, pl: Plateau, extra: Partial<Niveau> = {}): Ontwerp => metNiveau(o, sleutel, i, (n) => ({ ...n, ...extra, module: pl }));
const cel = (o: Ontwerp, pad: string) => cellenVan(o).find((c) => c.pad === pad)!;
const codes = (o: Ontwerp) => kaderFouten(o).map((f) => f.code);
const weigering = (x: object) => (isWeigering(x) ? x.reden : "ontwerp");
const vlakUit = (o: Ontwerp, r: TemplateResultaat, id: string) => uitslagenPerVlak(o, alleVlakken(o, r), r.blokken).find((x) => x.vlak.id === id)!;
const kader = (ls: { van: { x: number; y: number }; naar: { x: number; y: number } }[]) => {
  const xs = ls.flatMap((l) => [l.van.x, l.naar.x]);
  const ys = ls.flatMap((l) => [l.van.y, l.naar.y]);
  return { l: Math.max(...xs) - Math.min(...xs), b: Math.max(...ys) - Math.min(...ys) };
};
const r2 = (x: number) => Math.round(x * 100) / 100;
/** BE4: de flap in de echte uitslag: de grootste afstand van een punt van de snijlijnen binnen het gat tot de gatrand. */
const flapVan = (u: ReturnType<typeof vlakUit>): number => {
  const deel = u.opties[0]!.delen[0]!.uitslag!;
  const xs = (deel.gatRanden ?? []).flatMap((l) => [l.van.x, l.naar.x]);
  const ys = (deel.gatRanden ?? []).flatMap((l) => [l.van.y, l.naar.y]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const punten = deel.naDrogenSnijden.flatMap((l) => [l.van, l.naar]).filter((q) => q.x > x0 && q.x < x1 && q.y > y0 && q.y < y1);
  return Math.max(...punten.map((q) => Math.min(q.x - x0, x1 - q.x, q.y - y0, y1 - q.y)));
};
const rond = { id: "rond", naam: "Rond", vorm: "cirkel" as const, l: 50, b: 50, h: 20 };

describe("BE1, BE2, BE3: de maten (de Naaidoos, vak 2, het flesje 120 × 40 × 24)", () => {
  it("BE1: de plaat = de netto maat − 2 × 1,0 − 2p, naar beneden op 0,5: 116 × 147 (exact 116,2 × 147,2)", () => {
    const c = cel(naaidoos(), "0.1.0");
    expect([c.netto.lengte, c.netto.breedte, c.netto.hoogte]).toEqual([118.6, 149.6, 99.8]);
    expect(plateauPlaat(c.netto, p)).toEqual({ lengte: 116, breedte: 147, exact: { lengte: 116.2, breedte: 147.2 } });
    expect(PLATEAU_REGELS).toMatchObject({ spleet: 1, speling: 1, vrij: 3, bovenrand: 1, minSteun: 5, rand: 8 });
  });

  it("het gereedschap zet het gat midden in het plateau, met de lange zijde langs de lange zijde (V380)", () => {
    const u = plateauUitsnede(fles, { lengte: 116, breedte: 147 });
    expect(u).toMatchObject({ vorm: "afgerond", x: 58, y: 73.5, l: 122, b: 42, draai: 90, soort: "open", speling: 1, voorwerp: { id: "flesje", l: 120, b: 40, h: 24 } });
    const pl = metPlateau("bed").modulair!.ruimte.inhoud["0.1"]![0]!.module as Plateau;
    expect(pl).toMatchObject({ soort: "plateau", type: "bed", lagen: 3, uitsnede: { x: 58, y: 73.5, draai: 90 } });
    expect(pl.speling).toBeUndefined();
  });

  it("BE3: het gat (karton) 122,4 × 42,4 → 122,5 × 42,5 (afgerond, straal 5); BE2: 12,25 en 36,75 van de randen (OP3)", () => {
    const m = cel(metPlateau("bed"), "0.1.0").plateau!.maten;
    expect(m.gat!.vorm).toMatchObject({ vorm: "afgerond", x: 58, y: 73.5, l: 122.5, b: 42.5, draai: 90 });
    expect(m.gat!.vorm.straal ?? 5).toBe(5);
    expect({ x: m.gat!.x, y: m.gat!.y, l: m.gat!.l, b: m.gat!.b }).toEqual({ x: 36.75, y: 12.25, l: 42.5, b: 122.5 });
    expect(m.gatRand).toBe(12.25);
    expect(m.speling).toBe(1);
  });

  it("BE3 door, 3 lagen: P = min(27; 98,8) = 27; steun 20,4 → 20; P = 26,6; het flesje 2,6 onder de bovenkant", () => {
    const m = cel(metPlateau("door"), "0.1.0").plateau!.maten;
    expect(m).toMatchObject({ type: "door", lagen: 3, metGat: 3, diepte: 6, h: 24, doel: 27, steun: 20, P: 26.6 });
    expect(r2(m.steunExact)).toBe(20.4);
    expect(r2(m.P - m.h)).toBe(2.6);
  });

  it("BE3 bed, 3 lagen (diepte 4): P = min(98,8; 76,8) = 76,8; steun 70,2 → 70; P = 76,6; het flesje op 96,6, 3,2 onder de cel (V382)", () => {
    const m = cel(metPlateau("bed"), "0.1.0").plateau!.maten;
    expect(m).toMatchObject({ type: "bed", lagen: 3, metGat: 2, diepte: 4, doel: 76.8, steun: 70, P: 76.6 });
    expect(r2(m.P - m.diepte + m.h)).toBe(96.6);
    expect(r2(99.8 - (m.P - m.diepte + m.h))).toBe(3.2);
  });

  it("BE3: een steun lager dan 5 vervalt; het plateau ligt op de vloer (P = n × t + 2p)", () => {
    const laag = { ...fles, h: 1 };
    const m = plateauMaten({ soort: "plateau", type: "door", lagen: 1, uitsnede: plateauUitsnede(laag, { lengte: 116, breedte: 147 }) }, { lengte: 118.6, breedte: 149.6 }, 99.8, t, p);
    // P = min(1 + 3; 98,8) = 4; steun 4 − 0,2 − 2,4 = 1,4 → 1 < 5: vervalt
    expect(m).toMatchObject({ doel: 4, steun: 0, P: 2.4 });
  });

  it("BE3: de speling is vrij te geven (B15): 1,5 maakt het gat 123,4 → 123,5 × 43,5", () => {
    const o = pasToe(metPlateau("bed"), { soort: "plateau", speling: 1.5 }, "0.1.0") as Ontwerp;
    expect((o.modulair!.ruimte.inhoud["0.1"]![0]!.module as Plateau).speling).toEqual({ waarde: 1.5, bron: "gebruiker", status: "vastgezet" });
    const g = cel(o, "0.1.0").plateau!.maten.gat!;
    expect([g.vorm.l, g.vorm.b]).toEqual([123.5, 43.5]);
    const terug = pasToe(o, { soort: "plateau", speling: null }, "0.1.0") as Ontwerp;
    expect((terug.modulair!.ruimte.inhoud["0.1"]![0]!.module as Plateau).speling).toBeUndefined();
  });

  it("zonder voorwerp: geen gat; alle lagen vol (bed en door gelijk)", () => {
    const o = zet(naaidoos(), "0.1", 0, { soort: "plateau", type: "door", lagen: 2 });
    const m = cel(o, "0.1.0").plateau!.maten;
    expect(m.gat).toBeUndefined();
    expect(m.metGat).toBe(0);
    expect(codes(o)).toEqual([]);
    const r = berekenTemplate(o);
    expect(r.karton.filter((k) => k.code.startsWith("P")).map((k) => [k.code, k.aantal])).toEqual([["PV1", 2]]);
  });
});

describe("BE1, V372, V379, V387: de weigeringen", () => {
  it("plateauCel: in een losse bak, in een cel zonder vloer, met een valse bodem, naast een losse wand of met een eigen ruimte", () => {
    // de gereedschap-weigering: een cel met een losse bak, niveau 2 zonder tussenbodem, in een losse bak
    expect(weigering(pasToe(naaidoos(), { soort: "plateau" }, "0.0.1"))).toBe("weiger.plateauCel.reden");
    const tweeNiveaus = metNiveau(naaidoos(), "0.1", 0, (n) => n);
    const zonderVloer = { ...tweeNiveaus, modulair: { ...tweeNiveaus.modulair!, ruimte: { ...tweeNiveaus.modulair!.ruimte, inhoud: { ...tweeNiveaus.modulair!.ruimte.inhoud, "0.1": [{ hoogte: { waarde: 40, bron: "gebruiker" as const, status: "vastgezet" as const } }, { drager: "kort" as const }] } } } };
    expect(weigering(pasToe(zonderVloer, { soort: "plateau" }, "0.1.1"))).toBe("weiger.plateauCel.reden");
    expect(weigering(pasToe(naaidoos(), { soort: "plateau" }, "0.0.1/0.0.0"))).toBe("weiger.plateauCel.reden");
    // BE1: een cel met een eigen ruimte (het gereedschap en het bestand) en een cel in een eigen ruimte (het bestand)
    const eigen = zet(naaidoos(), "0.1", 0, undefined as never, { ruimte: { vakindeling: tweeVakken([1, 1]), inhoud: {} } });
    expect(weigering(pasToe(eigen, { soort: "plateau" }, "0.1.0"))).toBe("weiger.plateauCel.reden");
    expect(codes(zet(naaidoos(), "0.1", 0, { soort: "plateau", type: "door", lagen: 2 }, { ruimte: { vakindeling: tweeVakken([1, 1]), inhoud: {} } }))).toContain("plateauCel");
    const inEigen = zet(naaidoos(), "0.1", 0, undefined as never, { ruimte: { vakindeling: tweeVakken([1, 1]), inhoud: { "0.0": [{ module: { soort: "plateau", type: "door", lagen: 2 } }] } } });
    expect(codes(inEigen)).toEqual(["plateauCel"]);
    expect(cellenVan(inEigen).some((c) => c.plateau)).toBe(false);
    // de kaders (een bestand): een valse bodem in het vak, een losse wand ernaast, een plateau in een losse bak
    const pl: Plateau = { soort: "plateau", type: "door", lagen: 2 };
    const vals = metRuimte("leeg", { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ dek: { soort: "vals" } }, { drager: "rondom", module: pl }] } });
    expect(codes(vals)).toContain("plateauCel");
    expect(codes(vals)[0]).toBe("plateauCel");
    const wand = metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: { "1.0": [{ module: pl }] }, losseWanden: [0] });
    expect(codes(wand)).toEqual(["plateauCel"]);
    const inBak = zet(naaidoos(), "0.0", 1, { soort: "bak", lussen: true, ruimte: { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ module: pl }] } } } as never);
    expect(codes(inBak)).toEqual(["plateauCel"]);
    // V372 in de andere volgorde: een losse wand naast een plateau wordt geweigerd (MR22)
    const naast = metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: { "1.0": [{ module: pl }] } });
    expect(codes(naast)).toEqual([]);
    expect(weigering(pasToe(naast, { soort: "losseWand", wand: 0, aan: true }, ""))).toBe("weiger.plateauCel.reden");
  });

  it("celPlateau: een losse bak, een lade, een inzet of vakken in een cel met een plateau", () => {
    const o = metPlateau("bed");
    for (const g of [{ soort: "bak" }, { soort: "lade", kant: "voor" }, { soort: "inzet" }, { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }] as const) expect(weigering(pasToe(o, g as never, "0.1.0")), g.soort).toBe("weiger.celPlateau.reden");
  });

  it("plateauLagen: een bed met 1 laag; plateauHoog: een voorwerp hoger dan Hc − 3; plateauGat: minder dan 8 tot de rand (OP3)", () => {
    expect(weigering(pasToe(naaidoos(), { soort: "plateau", type: "bed", lagen: 1, voorwerp: fles }, "0.1.0"))).toBe("weiger.plateauLagen.reden");
    expect(weigering(pasToe(metPlateau("door", 1), { soort: "plateau", type: "bed" }, "0.1.0"))).toBe("weiger.plateauLagen.reden");
    expect(codes(metPlateau("door", 1))).toEqual([]);
    // Hc − 3 = 96,8: 96,8 past nog, 97 niet
    expect(codes(metPlateau("door", 3, naaidoos()))).toEqual([]);
    expect(weigering(pasToe(naaidoos(), { soort: "plateau", type: "door", lagen: 3, voorwerp: { ...fles, h: 96.8 } }, "0.1.0"))).toBe("ontwerp");
    expect(weigering(pasToe(naaidoos(), { soort: "plateau", type: "door", lagen: 3, voorwerp: { ...fles, h: 97 } }, "0.1.0"))).toBe("weiger.plateauHoog.reden");
    // het gat 122,5 in 147: 12,25 tot de rand; 128 lang: 130,5 → 8,25; 129 lang: 131,5 → 7,75 < 8
    expect(weigering(pasToe(naaidoos(), { soort: "plateau", type: "door", lagen: 3, voorwerp: { ...fles, l: 128 } }, "0.1.0"))).toBe("ontwerp");
    expect(weigering(pasToe(naaidoos(), { soort: "plateau", type: "door", lagen: 3, voorwerp: { ...fles, l: 129 } }, "0.1.0"))).toBe("weiger.plateauGat.reden");
    const melding = berekenTemplate(zet(naaidoos(), "0.1", 0, { soort: "plateau", type: "bed", lagen: 1 })).meldingen.find((m) => m.code === "kader-plateauLagen");
    expect(melding?.waarden).toEqual({ vak: 2, niveau: 1 });
  });

  it("BE1 (voorstel bij V372): geen plateau in een cel met een deurtje en geen deurtje in een cel met een plateau (de aanslag DT5)", () => {
    const luikjes = voorbeeld("luikjes", "nl");
    expect(cel(luikjes, "0.2.0").deur).toBeDefined();
    expect(weigering(pasToe(luikjes, { soort: "plateau", type: "door", lagen: 3, voorwerp: rond }, "0.2.0"))).toBe("weiger.celDeur.reden");
    expect(weigering(pasToe(luikjes, { soort: "plateau" }, "0.2.0"))).toBe("weiger.celDeur.reden");
    // uit een bestand: het kader plateauCel; het plateau wordt niet gebouwd (de invarianten blijven heel)
    const pl: Plateau = { soort: "plateau", type: "door", lagen: 3 };
    const metBeide = zet(luikjes, "0.2", 0, pl, { deur: cel(luikjes, "0.2.0").deur!.bron });
    expect(codes(metBeide)).toContain("plateauCel");
    const r = berekenTemplate(metBeide);
    expect(r.blokken.some((b) => b.groep === "plateau")).toBe(false);
    expect(invarianten(r)).toEqual([]);
    // andersom: het gereedschap deurtje in een cel met een plateau
    const o = metPlateau("door");
    expect(weigering(pasToe(o, { soort: "deur", kant: "voor" }, "0.1.0"))).toBe("weiger.celPlateau.reden");
  });

  it("BE2, VV2: een uitsnede zonder oppervlak (l = b = 0, uit een bestand) is geen gat: alle lagen vol", () => {
    const leeg = { vorm: "afgerond" as const, x: 58, y: 73.5, l: 0, b: 0, soort: "open" as const };
    const o = zet(naaidoos(), "0.1", 0, { soort: "plateau", type: "door", lagen: 2, uitsnede: leeg });
    const m = cel(o, "0.1.0").plateau!.maten;
    expect(m.gat).toBeUndefined();
    expect(m.metGat).toBe(0);
    expect(codes(o)).toEqual([]);
    expect(berekenTemplate(o).karton.filter((k) => /^P[VG]\d/.test(k.code)).map((k) => [k.code, k.aantal])).toEqual([["PV1", 2]]);
  });

  it("de teksten van de weigeringen en de meldingen staan in beide talen", () => {
    for (const c of ["plateauCel", "plateauHoog", "plateauLagen", "plateauGat"]) for (const s of [`weiger.${c}.reden`, `weiger.${c}.remedie`, `melding.kader-${c}`, `melding.kader-${c}.remedie`]) expect(Object.hasOwn(nl, s) && Object.hasOwn(en, s), s).toBe(true);
    expect(vertaal("nl", "weiger.plateauHoog.remedie" as never)).toBe("Maak de doos hoger.");
  });
});

describe("BE4, BE5: de stuklijst, de kartonindeling, de steunen en de bekleding", () => {
  // één keer berekend, in de eerste test die het vraagt (een fout breekt dan alleen de tests, niet het bestand)
  let cache: { bed: Ontwerp; door: Ontwerp; rb: TemplateResultaat; rd: TemplateResultaat } | undefined;
  const c = () => (cache ??= (() => {
    const bed = metPlateau("bed");
    const door = metPlateau("door");
    return { bed, door, rb: berekenTemplate(bed), rd: berekenTemplate(door) };
  })());

  it("het karton: bed PV1 1 × 116 × 147 en PG1 2 × 116 × 147 met gat (afgerond) 42,5 × 122,5; door PG1 3 ×", () => {
    const { bed, door, rb, rd } = c();
    const k = (r: TemplateResultaat) => r.karton.filter((x) => /^P[VG]\d/.test(x.code)).map((x) => [x.code, x.lengte, x.breedte, x.aantal, x.afronding, x.exact]);
    expect(k(rb)).toEqual([
      ["PV1", 116, 147, 1, "in", { lengte: 116.2, breedte: 147.2 }],
      ["PG1", 116, 147, 2, "in", { lengte: 116.2, breedte: 147.2 }],
    ]);
    expect(k(rd)).toEqual([["PG1", 116, 147, 3, "in", { lengte: 116.2, breedte: 147.2 }]]);
    const pg = rb.karton.find((x) => x.code === "PG1")!;
    expect(plaatToevoeging(pg)).toEqual({ sleutel: "stuklijst.metGatVorm", waarden: { vorm: "vorm.afgerond", l: 42.5, b: 122.5 } });
    expect(vertaal("nl", "deel.modulair.PV#" as never)).toBe("Plateau, volle laag");
    expect(vertaal("nl", "deel.modulair.PG#" as never)).toBe("Plateau, laag met gat");
    const s = effectieveStuklijst(bed, rb);
    expect(s.karton.filter((x) => /^P[VG]/.test(x.code)).map((x) => x.code)).toEqual(["PV1", "PG1"]);
    // OP4: de kartonindeling rekent met de omvattende rechthoek
    const a = kartonAftekeningen(rb.karton.filter((x) => x.code === "PG1"));
    expect(a.length).toBeGreaterThan(0);
  });

  it("BE5, VZ2: de steunen rondom van 70 (bed) en 20 (door): 2 × 118,5 en 2 × 144,5, id steunen.plateau.bak.2.1", () => {
    const { bed, door, rb, rd } = c();
    const st = (r: TemplateResultaat) => r.modulair!.steunen.find((s) => s.id === "steunen.plateau.bak.2.1")!;
    expect(st(rb)).toMatchObject({ plateau: 1, gastheer: "bak", vak: 2 });
    expect(st(rb).exemplaren[0]!.map((x) => [x.zijde, x.lengte, x.hoogte])).toEqual([["achter", 118.5, 70], ["voor", 118.5, 70], ["links", 144.5, 70], ["rechts", 144.5, 70]]);
    expect(st(rd).exemplaren[0]!.map((x) => x.hoogte)).toEqual([20, 20, 20, 20]);
    // de codes van de gewone steunen blijven gelijk; die van het plateau komen erna
    const voor = berekenTemplate(naaidoos()).modulair!.steunen.map((s) => [s.id, s.codes]);
    expect(rb.modulair!.steunen.map((s) => [s.id, s.codes]).slice(0, voor.length)).toEqual(voor);
    expect(st(rb).codes.every((c) => !voor.some(([, cs]) => (cs as string[]).includes(c)))).toBe(true);
    // de eigenaar van de steun is de cel van het plateau
    expect(st(rb).exemplaren[0]![0]!.eigenaar).toBe("0.1.0");
  });

  it("3D: drie lagen op de steunen (bed: de onderste vol), het gat in bolle stukken (V386), < 3000 vlakken; de invarianten", () => {
    const { bed, door, rb, rd } = c();
    const lagen = (r: TemplateResultaat) => r.blokken.filter((b) => b.groep === "plateau");
    const st = rb.blokken.filter((b) => b.id.startsWith(rb.modulair!.steunen.find((s) => s.id === "steunen.plateau.bak.2.1")!.codes[0]!));
    const steunTop = Math.max(...st.map((b) => b.max[1]));
    const vol = lagen(rb).filter((b) => b.code === "PV1");
    expect(vol).toHaveLength(1);
    expect(r2(vol[0]!.min[1] - steunTop)).toBe(0.4);
    expect(r2(vol[0]!.max[0] - vol[0]!.min[0])).toBe(116);
    expect(r2(vol[0]!.max[2] - vol[0]!.min[2])).toBe(147);
    const gat = lagen(rb).filter((b) => b.code === "PG1");
    expect(new Set(gat.map((b) => b.stuk)).size).toBe(2);
    expect(gat.every((b) => b.prisma)).toBe(true);
    const top = Math.max(...lagen(rb).map((b) => b.max[1]));
    expect(r2(top - vol[0]!.min[1])).toBe(6);
    expect(new Set(lagen(rd).filter((b) => b.code === "PG1").map((b) => b.stuk)).size).toBe(3);
    expect(rb.blokken.reduce((s, b) => s + vlakkenVan(b).length, 0)).toBeLessThan(3000);
    expect(invarianten(rb)).toEqual([]);
    expect(invarianten(rd)).toEqual([]);
    expect(onderdelenVan(rb).fouten).toEqual([]);
  });

  it("BE4, DK9: de vlakken plateau.boven, plateau.bedvel (alleen bed) en plateau.onderzijde (fase 6, na het bedvel)", () => {
    const { bed, door, rb, rd } = c();
    expect(rb.bekleding.filter((v) => v.id.startsWith("plateau.")).map((v) => [v.id, v.type])).toEqual([
      ["plateau.boven", "vrij-plaat"],
      ["plateau.bedvel", "vrij-plaat"],
      ["plateau.onderzijde", "vrij-plaat"],
    ]);
    expect(rd.bekleding.filter((v) => v.id.startsWith("plateau.")).map((v) => v.id)).toEqual(["plateau.boven", "plateau.onderzijde"]);
    for (const id of ["vlak.plateau.boven", "vlak.plateau.bedvel", "vlak.plateau.onderzijde"]) expect(Object.hasOwn(nl, id) && Object.hasOwn(en, id), id).toBe(true);
  });

  it("BE5: het bovenvel 158 × 189; BE4: de flap rondom het gat 19 (bed) en 17,25 (door, V44, V383); het bedvel 120 × 40", () => {
    const { bed, door, rb, rd } = c();
    const boven = vlakUit(bed, rb, "plateau.boven");
    const deel = boven.opties[0]!.delen[0]!.uitslag!;
    const xs = deel.contour.map((q) => q.x);
    const ys = deel.contour.map((q) => q.y);
    expect([r2(Math.max(...xs) - Math.min(...xs)), r2(Math.max(...ys) - Math.min(...ys))]).toEqual([158, 189]);
    // de gatrand (de omtrek van het gat, VV3) en de binnenste einden van de inkepingen: de flap
    const randen = kader(deel.gatRanden ?? []);
    expect([r2(randen.l), r2(randen.b)]).toEqual([42.5, 122.5]);
    expect(rb.bekleding.find((v) => v.id === "plateau.boven")!.extra!.plaat!.gat).toMatchObject({ diepte: 4, zonderRand: true });
    expect(rd.bekleding.find((v) => v.id === "plateau.boven")!.extra!.plaat!.gat).toMatchObject({ diepte: 6 });
    expect(plateauFlap(cel(bed, "0.1.0").plateau!.maten, t, 15)).toBe(19);
    expect(plateauFlap(cel(door, "0.1.0").plateau!.maten, t, 15)).toBe(17.25);
    // de echte uitslag (plaatMetVenster met de diepte): het verste einde van de flap (de binnenste snijlijn) ligt 19 (bed)
    // en 17,25 (door) binnen de gatrand
    expect(flapVan(vlakUit(bed, rb, "plateau.boven"))).toBeCloseTo(19, 6);
    expect(flapVan(vlakUit(door, rd, "plateau.boven"))).toBeCloseTo(17.25, 6);
    const bv = rb.bekleding.find((v) => v.id === "plateau.bedvel")!;
    expect(bv.extra!.plaat).toMatchObject({ lengte: 40, breedte: 120, omslag: 0 });
    expect(cel(bed, "0.1.0").plateau!.maten.bedvel).toMatchObject({ lengte: 40, breedte: 120, exact: { lengte: 40.1, breedte: 120.1 } });
    // de onderzijde: L − 4 × B − 4; bij door met een gat 1 groter rondom (zoals VN3, V367)
    expect(rb.bekleding.find((v) => v.id === "plateau.onderzijde")!.extra!.plaat).toMatchObject({ lengte: 112, breedte: 143, omslag: 0 });
    expect(rb.bekleding.find((v) => v.id === "plateau.onderzijde")!.extra!.plaat!.gat).toBeUndefined();
    const og = rd.bekleding.find((v) => v.id === "plateau.onderzijde")!.extra!.plaat!.gat!;
    expect([r2(og.l), r2(og.b)]).toEqual([44.5, 124.5]);
  });

  it("BE5: het bouwplan: lid.plateau (plaat), plateauPlaatsen na de steunen, los (schuif); het deksel erna", () => {
    const { bed, door, rb, rd } = c();
    const plan = MODULAIR.bouwplan(rb, rb.bekleding);
    const deel = plan.delen.find((d) => d.id === "plateau")!;
    expect(deel).toMatchObject({ soort: "plaat", lid: "lid.plateau" });
    const s = plan.samen.find((x) => x.id === "plateauPlaatsen.plateau")!;
    expect(s).toMatchObject({ delen: ["bak", "plateau"], verbinding: "schuif", blijftIn: true });
    expect(s.na).toContain("steunenPlaatsen.plateau.bak.2.1");
    // het deksel (de basis bak met deksel; de Naaidoos zelf is een scharnierdoos) gaat er pas op na het plateau
    const b = pasToe(naaidoos(), { soort: "basis", basis: "bak" }, "") as Ontwerp;
    const metDeksel = metPlateau("bed", 3, pasToe(b, { soort: "deksel", aan: true }, "") as Ontwerp);
    const rk = berekenTemplate(metDeksel);
    expect(MODULAIR.bouwplan(rk, rk.bekleding).samen.find((x) => x.verbinding === "schuif" && x.delen.includes("deksel"))?.na).toContain("plateauPlaatsen.plateau");
    expect(rb.modulair!.plateaus).toHaveLength(1);
    expect(rb.modulair!.plateaus![0]).toMatchObject({ id: "plateau", codes: { vol: "PV1", gat: "PG1" }, exemplaren: [{ pad: "0.1.0", vak: 2, niveau: 1, steunen: "steunen.plateau.bak.2.1" }] });
    expect((rb.lades ?? []).find((l) => l.id === "plateau.0.1.0")).toMatchObject({ richting: [0, 1, 0], naDeksel: true });
  });
});

describe("BE4: het bedvel in de vorm van het gat; BE1–BE5: een soort per steun", () => {
  it("BE4: bij een cirkel Ø 50 (gat 52,5) is het bedvel een cirkel: het gat − 2p − 2 × 1 (50 × 50), binnen het beklede bed", () => {
    const o = pasToe(naaidoos(), { soort: "plateau", type: "bed", lagen: 3, voorwerp: rond }, "0.1.0") as Ontwerp;
    const m = cel(o, "0.1.0").plateau!.maten;
    expect([m.gat!.vorm.l, m.gat!.vorm.b]).toEqual([52.5, 52.5]);
    expect(m.bedvel).toMatchObject({ lengte: 50, breedte: 50 });
    // de omtrek (in de assen van het vel) ligt ten minste 1 binnen de beklede rand van het bed (straal 26,25 − p = 26,05)
    // om het midden (25, 25), en binnen de afgeronde maat 50 × 50
    const afstand = m.bedvel!.omtrek!.map(([x, y]) => Math.hypot(x - 25, y - 25));
    expect(m.bedvel!.omtrek!.length).toBeGreaterThan(8);
    expect(Math.max(...afstand)).toBeLessThanOrEqual(26.25 - p - 1 + 1e-6);
    expect(Math.min(...afstand)).toBeGreaterThan(24.5);
    expect(m.bedvel!.omtrek!.every(([x, y]) => x >= -1e-6 && x <= 50 + 1e-6 && y >= -1e-6 && y <= 50 + 1e-6)).toBe(true);
    // de uitslag van het vlak: dezelfde vorm, 50 × 50
    const r = berekenTemplate(o);
    const deel = vlakUit(o, r, "plateau.bedvel").opties[0]!.delen[0]!.uitslag!;
    const xs = deel.contour.map((q) => q.x);
    const ys = deel.contour.map((q) => q.y);
    for (const maat of [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]) {
      expect(maat).toBeLessThanOrEqual(50 + 1e-6);
      expect(maat).toBeGreaterThan(49.9);
    }
    expect(deel.contour.length).toBeGreaterThan(8);
    // het flesje (afgerond, straal 5): 120 × 40; de hoek een boog met straal 5 − 1,25 (p + 1 + de helft van 0,1), binnen de beklede rand − 1
    const f = cel(metPlateau("bed"), "0.1.0").plateau!.maten.bedvel!;
    expect([f.lengte, f.breedte]).toEqual([40, 120]);
    const hoek = f.omtrek!.filter(([x, y]) => x < 5 && y < 5).map(([x, y]) => Math.hypot(x - 3.75, y - 3.75));
    expect(hoek.length).toBeGreaterThan(0);
    expect(Math.max(...hoek)).toBeLessThanOrEqual(3.75 + 1e-3);
  });

  it("twee gelijke vakken met hetzelfde voorwerp maar een andere hoogte h: twee soorten, elk met hun eigen steun en P", () => {
    const klein = { ...fles, l: 40, b: 20 };
    const met = (h1: number, h2: number): Ontwerp => {
      const een = pasToe(metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: {} }), { soort: "plateau", type: "door", lagen: 3, voorwerp: { ...klein, h: h1 } }, "0.0.0") as Ontwerp;
      return pasToe(een, { soort: "plateau", type: "door", lagen: 3, voorwerp: { ...klein, h: h2 } }, "0.1.0") as Ontwerp;
    };
    const o = met(24, 40);
    const zelfde = met(24, 24);
    expect(cel(o, "0.0.0").netto).toEqual(cel(o, "0.1.0").netto);
    expect(codes(o)).toEqual([]);
    const r = berekenTemplate(o);
    const soorten = r.modulair!.plateaus!;
    expect(soorten.map((s) => s.id)).toEqual(["plateau1", "plateau2"]);
    expect(soorten.map((s) => [s.maten.steun, s.maten.P])).toEqual([[20, 26.6], [36, 42.6]]);
    expect(soorten.map((s) => s.exemplaren.length)).toEqual([1, 1]);
    // gelijke steunen: één soort, × 2
    const rz = berekenTemplate(zelfde);
    expect(rz.modulair!.plateaus!.map((s) => [s.id, s.exemplaren.length])).toEqual([["plateau", 2]]);
    expect(invarianten(r)).toEqual([]);
  });
});

describe("AR3, AR4, MT52, G21: het register, het contract en het bestand", () => {
  const echt = { heeftTekst: (taal: "nl" | "en", x: string) => Object.hasOwn(taal === "nl" ? nl : en, x), bestaat: (pad: string) => existsSync(pad) };
  it("de module plateau staat in het register, vrij sinds stap D (W16: de bediening), met het gereedschap plateau", () => {
    expect(MODULES.find((m) => m.soort.id === "plateau")?.status).toBe("vrij");
  });
  it("MT52: contractFouten = 0", () => {
    expect(contractFouten(PLATEAU, echt)).toEqual([]);
  });
  it("G21: het plateau gaat heen en terug door het bestand", () => {
    const o = metPlateau("bed");
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok).toBe(true);
    if (terug.ok) expect(terug.ontwerp.modulair).toEqual(o.modulair);
  });
  it("een ontwerp zonder plateau heeft geen veld plateaus (G22)", () => {
    expect(berekenTemplate(naaidoos()).modulair!.plateaus).toBeUndefined();
    expect(cellenVan(naaidoos()).some((c) => c.plateau)).toBe(false);
  });
});

describe("C9: V403, plateauHoog bij een bed met de echte bovenkant P; V402 nagelopen", () => {
  // De Naaidoos, vak 2 (Hc 99,8, Hc − 3 = 96,8), bed met 3 lagen (diepte 4, n × t + 2p = 6,4). De steun vervalt zodra
  // doel − 6,6 < 5. Het voorwerp staat op de bodem van het bed: P − diepte + h.
  const bed = (h: number) => pasToe(naaidoos(), { soort: "plateau", type: "bed", lagen: 3, voorwerp: { ...fles, h } }, "0.1.0");

  it("V403: h 95 (≤ 96,8): doel 5,8, de steun vervalt, P = 6,4; de bovenkant 6,4 − 4 + 95 = 97,4 > 96,8: plateauHoog", () => {
    const m = plateauMaten({ soort: "plateau", type: "bed", lagen: 3, uitsnede: plateauUitsnede({ ...fles, h: 95 }, { lengte: 116, breedte: 147 }) }, { lengte: 118.6, breedte: 149.6 }, 99.8, t, p);
    expect(m).toMatchObject({ doel: 5.8, steun: 0, P: 6.4, diepte: 4 });
    expect(r2(m.P - m.diepte + m.h)).toBe(97.4);
    expect(weigering(bed(95))).toBe("weiger.plateauHoog.reden");
    // uit een bestand: het kader plateauHoog (één melding)
    const o = zet(naaidoos(), "0.1", 0, { soort: "plateau", type: "bed", lagen: 3, uitsnede: plateauUitsnede({ ...fles, h: 95 }, { lengte: 116, breedte: 147 }) });
    expect(codes(o)).toEqual(["plateauHoog"]);
  });

  it("V403: de grens: h 94,4 geeft de bovenkant precies 96,8 (past); h 94,5 geeft 96,9 (geweigerd)", () => {
    expect(weigering(bed(94.4))).toBe("ontwerp");
    expect(r2(cel(bed(94.4) as Ontwerp, "0.1.0").plateau!.maten.P)).toBe(6.4);
    expect(weigering(bed(94.5))).toBe("weiger.plateauHoog.reden");
  });

  it("V403, V410, V413, AR10: de reden van plateauHoog noemt het voorwerp (3) en het plateau (1); de remedie blijft", () => {
    // bij h 95 is het voorwerp lager dan Hc − 3 (96,8): de reden mag dat niet tegenspreken
    expect(vertaal("nl", "weiger.plateauHoog.reden" as never)).toBe("Het voorwerp of het plateau komt te dicht onder de bovenkant van de cel: het voorwerp moet ten minste 3 mm eronder blijven, het plateau ten minste 1 mm.");
    expect(vertaal("en", "weiger.plateauHoog.reden" as never)).toBe("The object or the platform comes too close to the top of the cell: the object must stay at least 3 mm below it, the platform at least 1 mm.");
    expect(vertaal("nl", "weiger.plateauHoog.remedie" as never)).toBe("Maak de doos hoger.");
    expect(vertaal("en", "weiger.plateauHoog.remedie" as never)).toBe("Make the box taller.");
  });

  it("V403: met een steun blijft het voorbeeld van BE3 (bovenkant 96,6) en een steun die net vervalt (h 92: P 6,4, 94,4) geldig", () => {
    expect(codes(metPlateau("bed"))).toEqual([]);
    const o = bed(92) as Ontwerp;
    expect(weigering(o)).toBe("ontwerp");
    const m = cel(o, "0.1.0").plateau!.maten;
    expect(m).toMatchObject({ steun: 0, P: 6.4 });
    expect(r2(m.P - m.diepte + m.h)).toBe(94.4);
  });

  it("V403 geldt alleen voor een bed: bij door staat het voorwerp op de vloer (h ≤ Hc − 3 blijft de grens)", () => {
    expect(weigering(pasToe(naaidoos(), { soort: "plateau", type: "door", lagen: 3, voorwerp: { ...fles, h: 96.8 } }, "0.1.0"))).toBe("ontwerp");
  });

  it("V402: de vlakken: boven en bedvel fase 3, de onderzijde fase 6 (na boven en bedvel, BE5)", () => {
    expect(["plateau.boven", "plateau.bedvel", "plateau.onderzijde"].map((id) => vlakFase({ id, type: "vrij-plaat" }))).toEqual([3, 3, 6]);
  });

  it("V402: de bediening begint met een bed van 3 lagen; Plateau.speling gaat voor de speling van de uitsnede (anders 1,0)", () => {
    const o = pasToe(naaidoos(), { soort: "plateau" }, "0.1.0") as Ontwerp;
    expect(o.modulair!.ruimte.inhoud["0.1"]![0]!.module).toEqual({ soort: "plateau", type: "bed", lagen: 3 });
    const u = plateauUitsnede(fles, { lengte: 116, breedte: 147 }, 2);
    expect(plateauSpeling({ soort: "plateau", type: "bed", lagen: 3, uitsnede: u })).toBe(2);
    expect(plateauSpeling({ soort: "plateau", type: "bed", lagen: 3, uitsnede: u, speling: { waarde: 1.5, bron: "gebruiker", status: "vastgezet" } })).toBe(1.5);
    expect(plateauSpeling({ soort: "plateau", type: "bed", lagen: 3 })).toBe(1);
  });
});

// Deel C13: V410, plateauHoog ook als de echte bovenkant P hoger komt dan Hc − 1,0 (BE3), ook zonder voorwerp. MT50: eerst
// rood (zonder voorwerp gaf een lage cel geen kader).
describe("C13: V410, plateauHoog als P hoger komt dan Hc − 1,0 (ook zonder voorwerp)", () => {
  // De Lege basisdoos met een lage Hi: Hc = Hi − p. Zonder gat (geen uitsnede): n × t + 2p = 6,4; de steun vervalt (doel −
  // 6,6 < 5), het plateau ligt op de vloer: P = 6,4.
  const laag = (Hi: number, type: "bed" | "door" = "bed", extra: Partial<Plateau> = {}): Ontwerp => {
    const o0 = voorbeeld("leeg", "nl");
    const o = { ...o0, parameters: { ...o0.parameters, Hi: { ...o0.parameters.Hi!, waarde: Hi } } };
    return zet(o, "0.0", 0, { soort: "plateau", type, lagen: 3, ...extra });
  };
  const leegLaag = (Hi: number): Ontwerp => {
    const o0 = voorbeeld("leeg", "nl");
    return { ...o0, parameters: { ...o0.parameters, Hi: { ...o0.parameters.Hi!, waarde: Hi } } };
  };

  it("V410: Hc 7,0 (Hi 7,2): de steun vervalt, P = 6,4 > Hc − 1,0 = 6,0: plateauHoog, ook zonder voorwerp (bed en door)", () => {
    for (const type of ["bed", "door"] as const) {
      const m = cel(laag(7.2, type), "0.0.0").plateau!.maten;
      expect(m, type).toMatchObject({ h: 0, Hc: 7, steun: 0, P: 6.4 });
      expect(codes(laag(7.2, type)), type).toEqual(["plateauHoog"]);
      expect(kaderFouten(laag(7.2, type))[0], type).toEqual({ code: "plateauHoog", pad: "0.0.0", waarden: { vak: 1, niveau: 1 } });
      // het gereedschap weigert (MR22)
      expect(weigering(pasToe(leegLaag(7.2), { soort: "plateau", type, lagen: 3 }, "0.0.0")), type).toBe("weiger.plateauHoog.reden");
    }
  });

  it("V410: de grens: Hc 7,4 (Hi 7,6) geeft P = Hc − 1,0 precies (past); Hc 7,3 (Hi 7,5) niet", () => {
    expect(codes(laag(7.6))).toEqual([]);
    expect(weigering(pasToe(leegLaag(7.6), { soort: "plateau", type: "bed", lagen: 3 }, "0.0.0"))).toBe("ontwerp");
    expect(codes(laag(7.5))).toEqual(["plateauHoog"]);
    expect(codes(laag(7.5, "door"))).toEqual(["plateauHoog"]);
  });

  it("V410: met minder lagen is het plateau dunner: 2 lagen (4,4) past in Hc 7,0; Hc 5,3 niet", () => {
    expect(codes(laag(7.2, "bed", { lagen: 2 }))).toEqual([]);
    expect(cel(laag(5.5, "bed", { lagen: 2 }), "0.0.0").plateau!.maten.P).toBe(4.4);
    expect(codes(laag(5.6, "bed", { lagen: 2 }))).toEqual([]);
    expect(codes(laag(5.5, "bed", { lagen: 2 }))).toEqual(["plateauHoog"]);
  });

  it("V410: met een steun ligt P nooit hoger dan het doel (ten hoogste Hc − 1,0): de voorbeelden van BE3 blijven geldig", () => {
    expect(codes(metPlateau("bed"))).toEqual([]);
    expect(codes(metPlateau("door"))).toEqual([]);
    const m = plateauMaten({ soort: "plateau", type: "bed", lagen: 3 }, { lengte: 118.6, breedte: 149.6 }, 99.8, t, p);
    expect(m.steun).toBeGreaterThan(0);
    expect(m.P).toBeLessThanOrEqual(m.Hc - PLATEAU_REGELS.bovenrand);
  });

  it("V410: plateauTeHoog rechtstreeks (de grens 1,0 van BE3 uit PLATEAU_REGELS)", () => {
    const m = (Hc: number) => plateauMaten({ soort: "plateau", type: "door", lagen: 3 }, { lengte: 100, breedte: 100 }, Hc, t, p);
    expect(plateauTeHoog(m(7))).toBe(true);
    expect(plateauTeHoog(m(7.4))).toBe(false);
    expect(plateauTeHoog(m(7.35))).toBe(true);
  });
});
