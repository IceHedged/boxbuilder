// Plan 0.7.2, deel A3 (WV2–WV4, WV8, WV9), WT-14 en WT-16: gemengd vel en de nieuwe velden van `<naam>_wikkel.json`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { wikkel99 } from "../../../src/gedeeld/wikkel/formaten/wikkel-99";
import { leesInstellingen, schrijfInstellingen, standaardInstellingen, leegVak } from "../../../src/gedeeld/wikkel/instellingen";
import { aantalVakken } from "../../../src/gedeeld/wikkel/vel";
import { maakVelSvg } from "../../../src/gedeeld/wikkel/svg";
import { expand, leesPatroon, type Instance, type Patroon } from "../../../src/stab/kern/patroon";
import { boekVan } from "../../../src/stab/wikkel/boek";
import { tekenPatroon } from "../../../src/stab/wikkel/bron-patroon";
import { gemengdeVakken, vakkenKopieer } from "../../../src/stab/wikkel/maak";

const laad = (n: string): Instance => {
  const r = leesPatroon(readFileSync(`tests/gedeeld/wikkel/data/${n}.json`, "utf8"));
  if (!r.ok) throw new Error("ongeldig");
  return expand(r.patroon as Patroon, 99);
};
const bibliotheek: Record<string, Instance> = Object.fromEntries(["yotsume-99", "asanoha-99", "kikko-99", "koki-99"].map((n) => [n, laad(n)]));
const zoek = (naam: string) => bibliotheek[naam] ?? null;
const geladen = bibliotheek["kikko-99"]!;
const std = standaardInstellingen(boekVan("Geladen", 99), "wikkel-99", "Merk");
/** De inhoud van het n-de achterpaneel (data-achter) in het SVG. */
const achter = (svg: string, n: number) => svg.split('data-achter="">')[n + 1]!.split('</g><g data-voor')[0]!;

describe("WV9: aantal vakken uit het formaat", () => it("2 × 3 = 6", () => expect(aantalVakken(wikkel99)).toBe(6)));

describe("WT-14: gemengd vel", () => {
  const namen = ["yotsume-99", "asanoha-99", "kikko-99", "koki-99"];
  const i = { ...std, gemengd: true, vakken: [...namen.map((p) => ({ ...leegVak(), patroon: p })), leegVak(), leegVak()] };
  const { vakken, meldingen } = gemengdeVakken(wikkel99, geladen, i, null, zoek);
  const svg = maakVelSvg(wikkel99, { merk: "M", binding: "x", jp: "", voorkantRechts: true, snijlijnen: true, afbeelding: "", vakken });
  it("vak 1–4: de tekening van zijn eigen patroon; vak 5 en 6: het geladen patroon", () => {
    expect(meldingen).toEqual([]);
    namen.forEach((n, k) => expect(achter(svg, k)).toBe(tekenPatroon(bibliotheek[n]!, wikkel99, true)));
    for (const k of [4, 5]) expect(achter(svg, k)).toBe(tekenPatroon(geladen, wikkel99, true));
  });
  it("WV2: de naam en de Japanse naam van een vak komen standaard uit zijn patroon", () => {
    expect(vakken.map((v) => v.binding)).toEqual(["Wikkel yotsume 99", "Wikkel asanoha 99", "Wikkel kikko 99", "Wikkel koki 99", "Geladen", "Geladen"]);
  });
  it("WV2: een eigen naam en bron per vak gaan voor; bron 'geen' → geen afbeelding", () => {
    const j = { ...i, vakken: [{ ...leegVak(), patroon: "yotsume-99", naam: "Mijn naam", jp: "tojito", bron: "geen" as const }, ...i.vakken.slice(1)] };
    const v = gemengdeVakken(wikkel99, geladen, j, null, zoek).vakken;
    expect([v[0]!.binding, v[0]!.jp, v[0]!.afbeelding]).toEqual(["Mijn naam", "tojito", ""]);
  });
  it("WV3: 'Vak kopiëren naar alle vakken' zet één vak in alle zes", () => {
    const k = vakkenKopieer(i.vakken, 1, 6);
    expect(k).toHaveLength(6);
    expect(k.every((v) => v.patroon === "asanoha-99")).toBe(true);
  });
  it("WV2: merknaam, voorkant rechts en snijlijnen gelden voor het hele vel", () => expect(svg.match(/>M</g)).toHaveLength(6));
  it("het SVG zonder vakken is gelijk aan 0.7.1 (alle wikkels gelijk)", () => {
    const a = maakVelSvg(wikkel99, { merk: "M", binding: "x", jp: "", voorkantRechts: true, snijlijnen: true, afbeelding: "<g/>" });
    const b = maakVelSvg(wikkel99, { merk: "M", binding: "x", jp: "", voorkantRechts: true, snijlijnen: true, afbeelding: "<g/>", vakken: Array(6).fill({ binding: "x", jp: "", afbeelding: "<g/>" }) });
    expect(b).toBe(a);
  });
});

describe("WT-16: oud bestand en verwijderd patroon", () => {
  it("een bestand van 0.7.1 laadt zonder fout met de standaard voor de nieuwe velden", () => {
    const oud = JSON.stringify({ formaat: "wikkel-99", naam: "Oud", jp: "", merk: "M", bron: "patroon", rugkant: "onder", voorkantRechts: true, snijlijnen: true, afbeelding: null });
    expect(leesInstellingen(oud, std)).toMatchObject({ naam: "Oud", stempel: "boven", vellen: 1, gemengd: false, vakken: [] });
  });
  it("de nieuwe velden gaan heen en terug; een ongeldige waarde valt terug op de standaard", () => {
    const i = { ...std, stempel: "onder" as const, vellen: 3, gemengd: true, vakken: [{ ...leegVak(), patroon: "x" }] };
    expect(leesInstellingen(schrijfInstellingen(i), std)).toEqual(i);
    expect(leesInstellingen('{"stempel":"midden","vellen":99,"gemengd":"ja","vakken":"x"}', std)).toMatchObject({ stempel: "boven", vellen: 1, gemengd: false, vakken: [] });
  });
  it("WV8: een verwijderd patroon → melding, dat vak gebruikt het geladen patroon", () => {
    const i = { ...std, gemengd: true, vakken: [leegVak(), { ...leegVak(), patroon: "weg-99" }] };
    const { vakken, meldingen } = gemengdeVakken(wikkel99, geladen, i, null, zoek);
    expect(meldingen).toEqual([{ vak: 2, naam: "weg-99" }]);
    expect(vakken[1]!.afbeelding).toBe(tekenPatroon(geladen, wikkel99, true));
  });
  it("WV8: het bestand bewaart de patroonnaam, niet een kopie van het patroon", () => {
    const t = schrijfInstellingen({ ...std, gemengd: true, vakken: [{ ...leegVak(), patroon: "yotsume-99" }] });
    expect(t).toContain("yotsume-99");
    expect(t).not.toContain("holes");
  });
});

describe("WD12: dubbelzijdig in het bestand", () => {
  it("standaard uit; gaat heen en terug; een oud bestand krijgt de standaard", () => {
    expect(std.dubbelzijdig).toBe(false);
    expect(leesInstellingen(schrijfInstellingen({ ...std, dubbelzijdig: true }), std).dubbelzijdig).toBe(true);
    expect(leesInstellingen('{"naam":"Oud"}', std).dubbelzijdig).toBe(false);
  });
});
