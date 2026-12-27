// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap C, deel 1 (MT51): het gegevensmodel van 27.29 (V457, G21)
// en de codes van de nieuwe weigeringen en meldingen. `Lade.ruimte` (LR1–LR3) en `Lade.frontplaat` (FP1) gaan heen en
// terug door bestand.ts; een onbekend veld geeft de melding; een bestand van 0.9.4, 0.9.3 en 0.8.8 opent met dezelfde
// uitvoer (G22, V455); celOp, ruimteOp, wijzigRuimte, alleRuimtes en zonderDikteT volgen de ruimte van een lade (LR3,
// MA7); elke nieuwe code heeft een tekst in beide talen met dezelfde velden.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { FRONTPLAAT_DIKTE, alleBakken, alleRuimtes, celOp, ladeIn, ruimteIn, ruimteOp, wijzigRuimte, zonderDikteT, type Frontplaat, type Lade, type Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Ladebeweging } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;

/** Leest een ontwerp terug via de tekst van het bestand (heen en terug). */
const heenEnTerug = (o: Ontwerp) => {
  const r = leesOntwerp(schrijfOntwerp(o));
  if (!r.ok) throw new Error(JSON.stringify(r.fouten));
  return r;
};

// LR1, voorbeeld (a): de lade van de Sieradendoos met twee vakken in één rij, in elk vak een bakje (duimuitsparing)
const ladeRuimte = (): Ruimte => ({
  vakindeling: gelijkeIndeling("lengte", [2]),
  inhoud: {
    "0.0": [{ module: { soort: "bak", duim: true, ruimte: { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: {} } } }],
    "0.1": [{ module: { soort: "bak", duim: true, dikte: 1.5, ruimte: { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: {} } } }],
  },
});

/** De Sieradendoos; de lade in cel "0.0.0" krijgt de velden van 0.9.5. */
function sieradendoosMet(velden: Partial<Lade>): Ontwerp {
  const o = structuredClone(voorbeeld("sieradendoos"));
  const n = o.modulair!.ruimte.inhoud["0.0"]![0]!;
  n.module = { ...(n.module as Lade), ...velden };
  return o;
}
const ladeVan = (o: Ontwerp) => ladeIn(o.modulair!.ruimte.inhoud["0.0"]![0]!)!;

describe("27.29, V457, G21: Lade.ruimte en Lade.frontplaat gaan heen en terug door bestand.ts", () => {
  it.each<[string, Partial<Lade>]>([
    ["LR1: een lade met een ruimte (twee vakken, twee bakjes)", { ruimte: ladeRuimte() }],
    ["FP1: een lade met een frontplaat van 3", { frontplaat: { dikte: 3 } }],
    ["FP1: een lade met een frontplaat zonder dikte (standaard 3)", { frontplaat: {} }],
    ["FP1: een frontplaat met een eigen dikte van 1,5 en een ruimte", { ruimte: ladeRuimte(), frontplaat: { dikte: 1.5 } }],
  ])("%s: zonder melding, gelijk aan het ontwerp, dezelfde tekst", (_naam, velden) => {
    const o = sieradendoosMet(velden);
    const r = heenEnTerug(o);
    expect(r.waarschuwingen).toBeUndefined();
    expect(r.ontwerp.modulair).toEqual(o.modulair);
    expect(schrijfOntwerp(heenEnTerug(r.ontwerp).ontwerp)).toBe(schrijfOntwerp(r.ontwerp));
  });
  it("de nieuwe velden staan achteraan het lade-object (de tekst van een oude lade blijft gelijk)", () => {
    const o = sieradendoosMet({ greep: "knop", dikte: 2.5, ruimte: ladeRuimte(), frontplaat: { dikte: 3 } });
    expect(Object.keys(ladeVan(heenEnTerug(o).ontwerp))).toEqual(["soort", "kant", "greep", "dikte", "ruimte", "frontplaat"]);
  });
  it("B1: een lade met een ruimte én een vakindeling opent (geen refine; de weigering ladeVakindeling is van het gereedschap)", () => {
    const o = sieradendoosMet({ vakindeling: gelijkeIndeling("lengte", [3]), ruimte: ladeRuimte() });
    const r = heenEnTerug(o);
    expect(r.waarschuwingen).toBeUndefined();
    expect(r.ontwerp.modulair).toEqual(o.modulair);
  });
  it("FP1, V449: de dikte van de frontplaat is een eigen dikte (1 tot en met 4 in stappen van 0,5)", () => {
    const geldig = (dikte: number) => leesOntwerp(schrijfOntwerp(sieradendoosMet({ frontplaat: { dikte } }))).ok;
    expect([1, 1.5, 2, 2.5, 3, 3.5, 4].map(geldig)).toEqual([true, true, true, true, true, true, true]);
    expect([0, 0.5, 2.2, 4.5, 5, -3].map(geldig)).toEqual([false, false, false, false, false, false]);
    expect(FRONTPLAAT_DIKTE).toBe(3);
  });
  it("een ruimte in een lade houdt het schema van een ruimte (een ongeldige vakindeling is geen geldig bestand)", () => {
    const o = sieradendoosMet({ ruimte: ladeRuimte() });
    (ladeVan(o).ruimte!.inhoud as Record<string, unknown>)["x"] = [];
    expect(leesOntwerp(schrijfOntwerp(o)).ok).toBe(false);
  });
});

describe("G21: een onbekend veld in een nieuw veld geeft de melding en valt weg", () => {
  const zet = (o: object) => ((o as Record<string, unknown>).kleur = "rood");
  it.each<[string, (l: Lade) => void]>([
    ["modulair.ruimte.inhoud.0.0.0.module.frontplaat.kleur", (l) => zet(l.frontplaat!)],
    ["modulair.ruimte.inhoud.0.0.0.module.ruimte.kleur", (l) => zet(l.ruimte!)],
    ["modulair.ruimte.inhoud.0.0.0.module.ruimte.inhoud.0.1.0.module.kleur", (l) => zet(l.ruimte!.inhoud["0.1"]![0]!.module!)],
  ])("%s", (pad, f) => {
    const o = sieradendoosMet({ ruimte: ladeRuimte(), frontplaat: { dikte: 3 } });
    f(ladeVan(o));
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.waarschuwingen).toEqual([{ code: "onbekend-veld", waarden: { pad } }]);
    expect(r.ontwerp.modulair).toEqual(sieradendoosMet({ ruimte: ladeRuimte(), frontplaat: { dikte: 3 } }).modulair);
  });
});

describe("G22, V455, MT51: een bestand van 0.9.4, 0.9.3, 0.9.2 en 0.8.8 opent met dezelfde uitvoer", () => {
  // de hash van berekenTemplate per bestand, gemaakt met de code van 0.9.4 (vóór stap C); de bestanden van 0.8.8 zijn
  // geschreven met de code van v0.8.8 (de Sieradendoos met ladevanger en de Ladedoos)
  const UITVOER = JSON.parse(readFileSync("tests/fixtures/0.9.4/uitvoer-094.json", "utf8")) as Record<string, string>;
  it("de lijst van de bestanden", () => {
    expect(Object.keys(UITVOER)).toHaveLength(8);
  });
  it.each(Object.keys(UITVOER))("%s: geen melding, dezelfde tekst, dezelfde uitvoer", (bestand) => {
    const tekst = readFileSync(bestand, "utf8");
    const r = leesOntwerp(tekst);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.waarschuwingen).toBeUndefined();
    const terug = heenEnTerug(r.ontwerp);
    expect(terug.waarschuwingen).toBeUndefined();
    expect(schrijfOntwerp(terug.ontwerp)).toBe(schrijfOntwerp(r.ontwerp));
    // O-096-50 (0.9.7, stap C1; V662, V679): het binnenvlak van een lade met een lusje noemt nu haar lusje (`lusje` in
    // `extra.lades`); het vel wordt daardoor 11 langer aan één kant. De hash telt dat ene veld niet mee: al het andere van de
    // uitvoer is nog gelijk aan 0.9.4 (het vel zelf rekent tests/h27-097-lades.test.ts na)
    const zonderLusje = (k: string, v: unknown) => (k === "lusje" && v !== null && typeof v === "object" && "voorwand" in v ? undefined : v);
    // V883, V885 (0.9.7, stap F): de naam van een wand volgt haar lengte (`naam` bij MB en MC), en een vel van een steun noemt het
    // eind bij de opening van een lade (`exemplaren`). Ook die twee velden tellen niet mee; al het andere is gelijk aan 0.9.4
    // (tests/h27-097-wandnamen.test.ts en tests/h27-097-steunflap.test.ts rekenen ze na)
    const zonderNieuw = (k: string, v: unknown) => (k === "exemplaren" && Array.isArray(v) && v.some((x) => typeof x === "object" && x && "zijde" in x) ? undefined : k === "naam" && /^deel\.modulair\.M[BC]\d$/.test(String(v)) ? undefined : zonderLusje(k, v));
    const hash = createHash("sha256").update(JSON.stringify(berekenTemplate(r.ontwerp), zonderNieuw)).digest("hex");
    expect(hash).toBe(UITVOER[bestand]);
  });
});

describe("LR3, MA7: het pad van een cel in een lade (de cel van de lade, '/', het pad in de ruimte)", () => {
  const o = sieradendoosMet({ ruimte: ladeRuimte() });
  const m = o.modulair!;
  it("ruimteIn: de ruimte van de lade", () => {
    expect(ruimteIn(m.ruimte.inhoud["0.0"]![0]!)).toBe(ladeVan(o).ruimte);
    // een lade zonder ruimte heeft geen ruimte (ook niet met een vakindeling, LC5)
    expect(ruimteIn({ module: { soort: "lade", kant: "voor", vakindeling: gelijkeIndeling("lengte", [2]) } })).toBeUndefined();
  });
  it("celOp vindt de cellen '0.0.0/0.0.0' en '0.0.0/0.1.0'; het pad van hun ruimte is de cel van de lade", () => {
    const c = celOp(m, "0.0.0/0.1.0")!;
    expect(c).toBeDefined();
    expect(c.ruimte).toBe(ladeVan(o).ruimte);
    expect(c.ruimtePad).toBe("0.0.0");
    expect(c.stap).toEqual({ rij: 0, vak: 1, niveau: 0 });
    expect(c.niveau.module).toMatchObject({ soort: "bak", dikte: 1.5 });
    expect(c.bakken).toBe(1);
    expect(celOp(m, "0.0.0/0.0.0")!.niveau.module).toMatchObject({ soort: "bak", duim: true });
    // een vak dat niet bestaat, en een lade zonder ruimte
    expect(celOp(m, "0.0.0/0.2.0")).toBeUndefined();
    expect(celOp(voorbeeld("sieradendoos").modulair!, "0.0.0/0.0.0")).toBeUndefined();
  });
  it("ruimteOp: de ruimte van de lade en de ruimte van een bakje in de lade", () => {
    expect(ruimteOp(m, "0.0.0")).toBe(ladeVan(o).ruimte);
    expect(ruimteOp(m, "0.0.0/0.1.0")).toBe((ladeVan(o).ruimte!.inhoud["0.1"]![0]!.module as { ruimte: Ruimte }).ruimte);
    expect(ruimteOp(voorbeeld("sieradendoos").modulair!, "0.0.0")).toBeUndefined();
  });
  it("wijzigRuimte verandert de ruimte van de lade; de rest van de lade en het origineel blijven", () => {
    const voor = JSON.stringify(m);
    const nieuw = wijzigRuimte(m, "0.0.0", (r) => ({ ...r, vakindeling: gelijkeIndeling("lengte", [3]) }));
    expect(JSON.stringify(m)).toBe(voor);
    const lade = ladeIn(nieuw.ruimte.inhoud["0.0"]![0]!)!;
    expect(lade.ruimte!.vakindeling.rijen[0]!.vakken).toHaveLength(3);
    expect(lade.kant).toBe("voor");
    expect(lade.ruimte!.inhoud).toBe(ladeVan(o).ruimte!.inhoud);
    // dieper: de ruimte van een bakje in de lade
    const dieper = wijzigRuimte(m, "0.0.0/0.0.0", (r) => ({ ...r, vakindeling: gelijkeIndeling("lengte", [2]) }));
    expect(ruimteOp(dieper, "0.0.0/0.0.0")!.vakindeling.rijen[0]!.vakken).toHaveLength(2);
    // een lade zonder ruimte: niets verandert (dezelfde boom)
    const zonder = voorbeeld("sieradendoos").modulair!;
    expect(wijzigRuimte(zonder, "0.0.0", (r) => r).ruimte).toBe(zonder.ruimte);
  });
  it("alleRuimtes: de ruimte van de lade met `lade`, diepte 1 (B3: zij telt als laag); de bakjes erin diepte 2", () => {
    const alle = alleRuimtes(m);
    const lade = alle.find((x) => x.pad === "0.0.0")!;
    expect(lade).toMatchObject({ pad: "0.0.0", segment: "0.0.0", diepte: 1 });
    expect(lade.lade).toBe(ladeVan(o));
    expect(lade.bak).toBeUndefined();
    expect(lade.cel).toBeUndefined();
    expect(alle.map((x) => x.pad)).toEqual(["", "0.0.0", "0.0.0/0.0.0", "0.0.0/0.1.0", "0.0.1"]);
    // alleBakken: de bakjes in de lade (en de bak van de doos), niet de lade
    expect(alleBakken(m).map((x) => [x.pad, x.diepte])).toEqual([["0.0.0/0.0.0", 2], ["0.0.0/0.1.0", 2], ["0.0.1", 1]]);
  });
  it("alleRuimtes zonder ruimte in de lade: gelijk aan 0.9.4", () => {
    expect(alleRuimtes(voorbeeld("sieradendoos").modulair!).map((x) => x.pad)).toEqual(["", "0.0.1"]);
  });
  it("zonderDikteT (DI6) gaat de ruimte van de lade in; zonder eigen dikte dezelfde objecten", () => {
    const t = 2;
    // de bakje van 1,5 houdt zijn dikte; een bakje met dikte t verliest haar
    const metT = sieradendoosMet({ ruimte: { ...ladeRuimte(), inhoud: { ...ladeRuimte().inhoud, "0.0": [{ module: { soort: "bak", duim: true, dikte: t, ruimte: { vakindeling: gelijkeIndeling("lengte", [1]), inhoud: {} } } }] } } });
    const uit = zonderDikteT(metT.modulair!.ruimte, t);
    const lade = ladeIn(uit.inhoud["0.0"]![0]!)!;
    expect(lade.ruimte!.inhoud["0.0"]![0]!.module).not.toHaveProperty("dikte");
    expect(lade.ruimte!.inhoud["0.1"]![0]!.module).toMatchObject({ dikte: 1.5 });
    expect(ladeIn(metT.modulair!.ruimte.inhoud["0.0"]![0]!)!.ruimte!.inhoud["0.0"]![0]!.module).toMatchObject({ dikte: t });
    // niets te veranderen: hetzelfde object
    expect(zonderDikteT(m.ruimte, t)).toBe(m.ruimte);
    // de dikte van de frontplaat blijft, ook gelijk aan t (de standaard is 3, niet t)
    const fp = sieradendoosMet({ frontplaat: { dikte: t } }).modulair!.ruimte;
    expect(zonderDikteT(fp, t)).toBe(fp);
  });
});

describe("27.29, V457: de typen (de typecontrole toetst ze; hier hun vorm)", () => {
  it("Frontplaat, Lade.ruimte en Ladebeweging.naBak zijn optioneel", () => {
    const fp: Frontplaat = {};
    const lade: Lade = { soort: "lade", kant: "voor", frontplaat: fp, ruimte: ladeRuimte() };
    const b: Ladebeweging = { id: "0.0.1/0.0.0", blokken: [], richting: [1, 0, 0], afstand: 112, naBak: "bak.0.0.1" };
    const oud: Ladebeweging = { id: "0.0.0", blokken: [], richting: [0, 0, 1], afstand: 160 };
    expect([lade.frontplaat?.dikte ?? FRONTPLAAT_DIKTE, b.naBak, oud.naBak]).toEqual([3, "bak.0.0.1", undefined]);
  });
});

describe("27.29, tabel Gegevensmodel 0.9.5: elke nieuwe code heeft een tekst met reden en remedie in beide talen", () => {
  // LN1, LN3, LR1, LR3, FP1 (V444, V446, V447, V449)
  const WEIGERINGEN = ["ladeInSchuifbak", "ladeBakDiep", "ladeLosseWand", "ladeBakGreep", "ladeGreepwand", "ladeBakDek", "ladeBakKnop", "ladeBakOnderDek", "ladeRuimte", "ladeVakindeling", "frontplaatMaan", "frontplaatBak", "frontplaatVoorklep"];
  const velden = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  const beide = (sleutel: string) => {
    expect(NL[sleutel], `nl ${sleutel}`).toBeTruthy();
    expect(EN[sleutel], `en ${sleutel}`).toBeTruthy();
    expect(velden(EN[sleutel] ?? ""), sleutel).toEqual(velden(NL[sleutel] ?? ""));
  };
  it.each(WEIGERINGEN)("weiger.%s: reden en remedie", (c) => {
    beide(`weiger.${c}.reden`);
    beide(`weiger.${c}.remedie`);
  });
  it("LR2, V448: de melding ladeInhoud met tekst en remedie", () => {
    beide("melding.ladeInhoud");
    beide("melding.ladeInhoud.remedie");
  });
  it("de remedies letterlijk uit 27.29 (LN3, FP1, LR2)", () => {
    expect(NL["weiger.ladeBakGreep.remedie"]).toBe("Kies lussen of een duimuitsparing.");
    expect(NL["weiger.ladeGreepwand.remedie"]).toBe("Zet de lade in een lange wand.");
    expect(NL["weiger.ladeBakDek.remedie"]).toBe("Zet een niveau boven de lade.");
    expect(NL["weiger.frontplaatMaan.remedie"]).toBe("Kies een lusje of een knop.");
    expect(NL["melding.ladeInhoud.remedie"]).toBe("Maak de lade hoger: maak het niveau van de lade in de doos hoger.");
  });
  it("de redenen noemen de zaak: schuifbak, bak in een bak, losse wand, korte wand, frontplaat, voorklep, ruimte", () => {
    expect(NL["weiger.ladeInSchuifbak.reden"]).toMatch(/schuifbak/);
    expect(NL["weiger.ladeBakDiep.reden"]).toMatch(/bak in een bak/);
    expect(NL["weiger.ladeLosseWand.reden"]).toMatch(/losse wand/);
    expect(NL["weiger.ladeGreepwand.reden"]).toMatch(/korte wand/);
    expect(NL["weiger.ladeBakDek.reden"]).toContain("15");
    expect(NL["weiger.frontplaatMaan.reden"]).toMatch(/frontplaat/);
    // 0.9.5, FP1 (herstel na de controle): de uitsteek is d + 2p voor elke dikte (1 … 4), niet vast 3,4: een veld
    expect(NL["weiger.frontplaatBak.reden"]).toContain("{uitsteek} mm");
    expect(NL["weiger.frontplaatVoorklep.reden"]).toMatch(/voorklep K4/);
    expect(NL["weiger.ladeVakindeling.reden"]).toMatch(/ruimte/);
    expect(EN["weiger.frontplaatBak.reden"]).toContain("{uitsteek} mm");
  });
  // 0.9.5, V454 (deel 4): ladeInBak is nu verwijderd; in de plaats komen de weigeringen van LN1 en LN3
  it("V454 (deel 4): ladeInBak bestaat niet meer; de weigeringen van LN1 en LN3 wel", () => {
    expect(NL["weiger.ladeInBak.reden"]).toBeUndefined();
    expect(EN["weiger.ladeInBak.reden"]).toBeUndefined();
    for (const k of ["ladeInSchuifbak", "ladeBakDiep", "ladeLosseWand", "ladeBakGreep", "ladeGreepwand", "ladeBakDek", "ladeBakKnop", "ladeBakOnderDek"]) beide(`weiger.${k}.reden`);
  });
  it("V443: de delen LF# (frontplaat) en LG# (ladeplank) in de stuklijst", () => {
    expect(NL["deel.modulair.LF#"]).toBe("Frontplaat lade");
    expect(EN["deel.modulair.LF#"]).toBe("Drawer front panel");
    expect(NL["deel.modulair.LG#"]).toBe("Ladeplank");
    expect(EN["deel.modulair.LG#"]).toBe("Drawer shelf");
  });
  it("FP3, V451: de samenvoeging frontplaat passen met de zin van K1", () => {
    beide("samen.frontplaatPassen.kop");
    beide("samen.frontplaatPassen.uitleg");
    expect(NL["samen.frontplaatPassen.uitleg"]).toContain("Controleer de maat van de frontplaat tegen de opening: rondom 3 mm over de opening.");
    expect(EN["samen.frontplaatPassen.uitleg"]).toContain("3 mm");
  });
});
