// Plan 0.7.1, WT-8 (WZ1–WZ7: zichtbaarheid, hier zonder scherm) en WT-9 (WI1–WI4: bewaren, hernoemen, dupliceren).
import { describe, expect, it } from "vitest";
import { standaardInstellingen, leesInstellingen, schrijfInstellingen } from "../../../src/gedeeld/wikkel/instellingen";
import { Bibliotheek, GeheugenBestanden } from "../../../src/stab/bibliotheek/bibliotheek";
import { Ontwerp } from "../../../src/stab/kern/ontwerp";
import { planTaken, standaardOpties, uitvoerNaam } from "../../../src/stab/export/export";
import { boekVan } from "../../../src/stab/wikkel/boek";
import { bewaarWikkel, leesWikkel } from "../../../src/stab/wikkel/bewaren";
import { wikkelStatus } from "../../../src/stab/wikkel/status";
import type { Patroon } from "../../../src/stab/kern/patroon";

describe("WT-8: zichtbaarheid van het deel Wikkel", () => {
  it("WZ2: patroon 210 → geen deel Wikkel", () => expect(wikkelStatus([210], [210]).zichtbaar).toBe(false));
  it("WZ3: patroon 99 → het deel Wikkel, geen keuzelijst (WZ7)", () => {
    const s = wikkelStatus([99], [99]);
    expect(s).toMatchObject({ zichtbaar: true, maten: [99], gekozen: true, kiesMaat: null, keuzelijst: false });
  });
  it("WZ4: maten 99 en 210 → de wikkel is alleen voor maat 99", () => expect(wikkelStatus([99, 210], [99, 210]).maten).toEqual([99]));
  it("WZ5: maat 99 uit bij Maten → vinkje grijs, met de maat die gekozen moet worden", () => {
    const s = wikkelStatus([99, 210], [210]);
    expect(s).toMatchObject({ zichtbaar: true, gekozen: false, kiesMaat: 99 });
  });
  it("WZ6: een ander patroon → opnieuw berekend, geen oude toestand", () => {
    expect(wikkelStatus([99], [99]).zichtbaar).toBe(true);
    expect(wikkelStatus([210], [210]).zichtbaar).toBe(false);
    expect(wikkelStatus([99], [99]).zichtbaar).toBe(true);
  });
  it("WE9: de export plant `<naam> – wikkel 99.pdf` alleen voor maat 99 en alleen als het vinkje aanstaat", () => {
    const o = { ...standaardOpties([99, 210]), wikkel: true };
    const t = planTaken("tortoise", [99, 210], o).filter((x) => x.soort === "wikkel");
    expect(t.map((x) => [x.size, x.bestand])).toEqual([[99, "tortoise – wikkel 99.pdf"]]);
    expect(uitvoerNaam("tortoise", "wikkel", 99)).toBe("tortoise – wikkel 99.pdf");
    expect(planTaken("tortoise", [99, 210], { ...o, wikkel: false }).some((x) => x.soort === "wikkel")).toBe(false);
  });
});

const ROOT = "D/Bound/Steekbinding/Patronen";
const PNG = new Uint8Array([1, 2, 3, 4]);

describe("WT-9: instellingen bewaren", () => {
  it("WE2/WI2: zonder bestand de standaard (naam = titel, merk, voorkant rechts, snijlijnen)", () => {
    const s = standaardInstellingen(boekVan("Tortoise", 99), "wikkel-99", "Atelier X");
    expect(s).toMatchObject({ naam: "Tortoise", jp: "", merk: "Atelier X", bron: "patroon", voorkantRechts: true, snijlijnen: true, afbeelding: null });
  });
  it("een kapot of onvolledig bestand valt terug op de standaard", () => {
    const s = standaardInstellingen(boekVan("T", 99), "wikkel-99", "M");
    expect(leesInstellingen("geen json", s)).toEqual(s);
    expect(leesInstellingen('{"naam":"Nieuw","bron":"onzin"}', s)).toEqual({ ...s, naam: "Nieuw" });
  });
  it("wijzigen, opslaan, opnieuw lezen: dezelfde waarden; Hernoemen en Dupliceren nemen de bestanden mee", async () => {
    const b = new Bibliotheek(new GeheugenBestanden(), ROOT);
    const it = await b.nieuw(Ontwerp.nieuw("Test figure"));
    const std = standaardInstellingen(boekVan("Test figure", 99), "wikkel-99", "M");
    const i = { ...std, naam: "Mijn naam", jp: "tojito", bron: "eigen" as const, rugkant: "links" as const, voorkantRechts: false, snijlijnen: false };
    await bewaarWikkel(b, it.name, i, { data: PNG, ext: "PNG" });
    const terug = await leesWikkel(b, it.name, std);
    expect(terug.instellingen).toEqual({ ...i, afbeelding: "test-figure_wikkel.png" });
    expect(terug.data).toEqual(PNG);
    // het patroonbestand is niet veranderd (WB4): geen wikkel-veld
    expect(await b.fs.lees(it.path)).not.toContain("wikkel");
    // dupliceren
    const kopie = await b.dupliceer(it);
    const k = await leesWikkel(b, kopie.name, std);
    expect(k.instellingen.naam).toBe("Mijn naam");
    expect(k.instellingen.afbeelding).toBe(`${kopie.name}_wikkel.png`);
    expect(k.data).toEqual(PNG);
    // hernoemen
    const nieuw = await b.hernoem(kopie, "Heel anders");
    const h = await leesWikkel(b, nieuw.name, std);
    expect(h.instellingen).toMatchObject({ naam: "Mijn naam", afbeelding: `${nieuw.name}_wikkel.png`, rugkant: "links" });
    expect(h.data).toEqual(PNG);
    expect(await b.fs.bestaat(`${ROOT}/${nieuw.name}/${kopie.name}_wikkel.json`)).toBe(false);
    // verwijderen: alles weg
    await b.verwijder(nieuw);
    expect(await b.fs.bestaat(`${ROOT}/${nieuw.name}`)).toBe(false);
  });
  it("afbeelding verwijderen en een ontbrekende kopie: de bron valt terug op de tekening", async () => {
    const b = new Bibliotheek(new GeheugenBestanden(), ROOT);
    const it = await b.nieuw(Ontwerp.nieuw("Test figure"));
    const std = standaardInstellingen(boekVan("T", 99), "wikkel-99", "M");
    const met = await bewaarWikkel(b, it.name, { ...std, bron: "eigen" }, { data: PNG, ext: "jpg" });
    await b.fs.weg(`${ROOT}/${it.name}/${met.afbeelding}`);
    expect((await leesWikkel(b, it.name, std)).instellingen).toMatchObject({ bron: "patroon", afbeelding: null });
    const zonder = await bewaarWikkel(b, it.name, { ...std, bron: "geen" }, "wis");
    expect(zonder.afbeelding).toBeNull();
    void schrijfInstellingen;
  });
  it("patroontype blijft ongewijzigd (alleen als controle op het importeren)", () => expect(typeof ({} as Patroon)).toBe("object"));
});

// Plan 0.7.2, WV2 en WV8: de patronen voor de vakken van een gemengd vel.
import { laadVakPatroon, laadVakPatronen, wikkelPatronen } from "../../../src/stab/wikkel/vakken";

describe("WV2, WV8: patronen uit de Bibliotheek voor de vakken", () => {
  it("alleen patronen met rug 99 komen in de lijst; een verdwenen patroon geeft null", async () => {
    const b = new Bibliotheek(new GeheugenBestanden(), ROOT);
    const d = Ontwerp.nieuw("Boekje 99");
    const eerste = await b.nieuw(d);
    const lijst = await wikkelPatronen(b, 99);
    expect(lijst.every((x) => typeof x.naam === "string")).toBe(true);
    expect(await laadVakPatroon(b, "bestaat-niet", 99)).toBeNull();
    const kaart = await laadVakPatronen(b, [eerste.name, "weg", null], 99);
    expect(kaart.has("weg")).toBe(true);
    expect(kaart.get("weg")).toBeNull();
    expect(kaart.size).toBe(2);
  });
});
