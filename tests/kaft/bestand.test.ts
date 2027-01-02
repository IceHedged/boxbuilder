// KaftCraft, KT7 en KT8: het bestand van het boekontwerp en van de doos.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../src/boxbuilder/kern/bestand";
import { leesKaft, materialenVan, schrijfDoos, schrijfKaft } from "../../src/kaft/kern/bestand";
import { leesGarenlade, schrijfGarenlade, voegGarensSamen } from "../../src/kaft/kern/garen";
import { nieuwKaftontwerp, type Kaftvorm } from "../../src/kaft/kern/ontwerp";
import { alles, boek, papier, PATRONEN } from "./helpers/boek";

const vorm: Kaftvorm = { id: 5, vlak: "voor", vorm: "ster", hoeken: 5, binnen: 0.45, diep: 55, straal: 0, x: 1, y: 2, l: 30, b: 30, draai: 10, vast: false, hoog: true, groep: 3 };
const vol = () => boek("lotus", 297, "notebook-enkel", { W: 205, strook: true, kado: true, hoek: true, relief: [vorm], d: 1.2 });

describe("KT7: het bestand .kaftcraft", () => {
  it("KC:BS1–KC:BS3: schrijven en lezen geeft hetzelfde, met het hele patroon", () => {
    const S = vol();
    const r = leesKaft(schrijfKaft(S));
    expect(r).toEqual({ ok: true, ontwerp: S, onbekend: [] });
    if (r.ok) expect(r.ontwerp.patroon).toEqual(PATRONEN.get("lotus"));
  });
  it("KC:BS1: een onbekend veld waarschuwt; het patroon telt niet mee", () => {
    const d = { ...JSON.parse(schrijfKaft(vol())), nieuwVeld: 1 };
    d.doos.extra = true;
    d.patroon.eigenVeld = "x";
    const r = leesKaft(JSON.stringify(d));
    expect(r.ok && r.onbekend.sort()).toEqual(["doos.extra", "nieuwVeld"]);
    expect(r.ok && r.ontwerp.patroon.eigenVeld).toBe("x");
  });
  it.each([
    ["geen json", "{", "geenJson"],
    ["een ander bestand", "{}", "geenKaft"],
    ["een nieuwere versie", { versie: 2 }, "nieuwereVersie"],
    ["een maat buiten de grenzen", { W: 4000 }, "waarde"],
    ["een kapot patroon", { patroon: { name: "x" } }, "patroon"],
    ["een rugmaat die het patroon niet heeft", { maat: 123 }, "maat"],
  ])("KC:BS7: %s weigert met een reden", (_, wijzig, code) => {
    const r = leesKaft(typeof wijzig === "string" ? wijzig : JSON.stringify({ ...JSON.parse(schrijfKaft(vol())), ...wijzig }));
    expect(r).toMatchObject({ ok: false, fout: { code } });
    if (!r.ok && code === "waarde") expect(r.fout.pad).toBe("W");
  });
  it("KC:GA2: een nieuw ontwerp neemt de materialen van het vorige; zonder vorig ontwerp geen nummers van de mockup", () => {
    const S = vol();
    S.mat.voor.id = "P047";
    const nieuw = nieuwKaftontwerp(PATRONEN.get("tornado-210")!, 210, materialenVan(S));
    expect([nieuw.mat.voor.id, nieuw.mat.achter.id, nieuw.garen]).toEqual(["P047", "P047", "G001"]);
    expect(Object.values(nieuwKaftontwerp(PATRONEN.get("tornado-210")!).mat).every((m) => m.id === null)).toBe(true);
  });
});

describe("KT8: het doosbestand", () => {
  const bib = new Map([papier("P1"), papier("P2"), papier("L1", { soort: "linnen" })].map((p) => [p.id, p]));
  const doos = (soort: "clamshell" | "chitsuB" = "clamshell") => {
    const S = boek("tornado-210", 210, "notebook-vast");
    S.doos = { ...S.doos, soort, lagen: { "buitenbak.binnen": null } };
    S.mat = { ...S.mat, voor: { ...S.mat.voor, id: "P1" }, schut: { ...S.mat.schut, id: "P2" }, strook: { ...S.mat.strook, id: "L1" } };
    return { S, ...alles(S, (id) => bib.get(id)) };
  };
  it.each(["clamshell", "chitsuB"] as const)("KC:KB19, KC:KD3: %s leest zonder fout; bron = het boekblok", (soort) => {
    const { S, doos: D, platen, maat } = doos(soort);
    const r = leesOntwerp(schrijfDoos(S, D, platen));
    expect(r.ok && r.waarschuwingen).toBe(undefined);
    if (!r.ok) return;
    expect(r.ontwerp.bron).toMatchObject({ soort: "steekbinding", patroon: "tornado-210", maat: 210, breedte: 148, dikte: 12 });
    expect(r.ontwerp.parameters.T?.waarde).toBe(maat.dikte);
  });
  it("KC:KD5, KC:KD6: een vlak volgt het boek, met het nummer van de Papierlade; gum maakt het kaal", () => {
    const { doos: D } = doos();
    const van = (id: string) => D.vlakken.find((v) => v.id === id)!;
    expect([van("binnenbak.buiten").papier, van("binnenbak.binnen").papier, van("kast.buiten").papier, van("buitenbak.binnen").papier]).toEqual(["P1", "P2", "L1", null]);
    expect([van("buitenbak.binnen").eigen, van("kast.buiten").eigen]).toEqual([true, false]);
    expect(D.ontwerp.papiersoorten!.filter((p) => p.bibliotheek).map((p) => p.bibliotheek).sort()).toEqual(["L1", "P1", "P2"]);
  });
  it("KC:BS5, KC:RL12: het reliëf blijft staan na lezen en schrijven in Boxbuilder, met een melding", () => {
    const { S, doos: D, platen } = doos();
    S.relief = [{ ...vorm, vlak: platen.find((q) => q.blok === "K3" && q.hoog)!.id }, { id: 6, vlak: platen[0]!.id, vorm: "svg", naam: "maan", x: 0, y: 0, l: 20, b: 20, vast: true, paden: [[[-0.5, -0.5], [0.5, -0.5], [0, 0.5]]] }];
    const r = leesOntwerp(schrijfDoos(S, D, platen));
    expect(r.ok && r.waarschuwingen).toEqual([{ code: "relief" }]);
    if (!r.ok) return;
    expect(r.ontwerp.relief).toHaveLength(2);
    const nog = leesOntwerp(schrijfOntwerp(r.ontwerp));
    expect(nog.ok && nog.ontwerp.relief).toEqual(r.ontwerp.relief);
  });
  it("KC:KD9: een dik boek past niet in een chitsu", () => {
    const S = boek("tornado-210", 210, "enkel-vast", { T: 60, W: 100 });
    S.doos = { ...S.doos, soort: "chitsuA" };
    expect(alles(S).doos.r.meldingen.map((q) => q.code)).toContain("inhoud-te-dik");
  });
});

describe("de garens", () => {
  const lade = readFileSync("docs/ui-mockup-kaft/garen/garenlade.js", "utf8");
  it("KC:GA4: een garenlade.js lezen als JSON, met een keuring per garen", () => {
    const r = leesGarenlade(lade)!;
    expect(r.garens.map((g) => [g.id, g.dikte])).toEqual([["G001", 0.8], ["G002", 0.76], ["G003", 1.02]]);
    const fout = [{ ...r.garens[0], dikte: 0 }, { ...r.garens[1], beeld: "https://voorbeeld.nl/x.png" }, { ...r.garens[2], normaal: "data:image/svg+xml;base64,AAAA" }];
    expect(leesGarenlade(`window.GARENLADE = ${JSON.stringify({ garens: fout })};`)).toEqual({ garens: [], overgeslagen: 3 });
    expect(leesGarenlade("window.GARENLADE = alert(1);")).toBeNull();
    expect(leesGarenlade(schrijfGarenlade(r.garens))!.garens).toEqual(r.garens);
  });
  it("een garen met hetzelfde nummer vervangt het oude", () => {
    const [a, b] = leesGarenlade(lade)!.garens;
    expect(voegGarensSamen([a!, b!], [{ ...a!, naam: "Nieuw" }]).map((g) => g.naam)).toEqual(["Nieuw", b!.naam]);
  });
});
