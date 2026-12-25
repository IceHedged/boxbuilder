// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap E, het zware deel: de beelden van 27.29 en de beeldcontroles
// (H25.10) op de nieuwe ontwerpen (tests/helpers/ontwerpen-095.ts). Een melding in een bekleedstap van BC2b of BC3x is
// bekend (BEKEND_IN_BEKLEEDSTAP, zoals de proef); alle andere tellen. Per ontwerp: 0 tellende meldingen.
import { describe, expect, it } from "vitest";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import { proef, BEKEND_IN_BEKLEEDSTAP } from "./helpers/composities";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";

const ontwerpen = nieuweOntwerpen095();
const modellen = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const model = (naam: string) => {
  if (!modellen.has(naam)) {
    const o = ontwerpen.find(([n]) => n === naam)![1];
    modellen.set(naam, maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model);
  }
  return modellen.get(naam)!;
};
const stapVan = (naam: string, id: string) => model(naam).stappen.find((s) => s.id === id)!;
const zinnen = (naam: string, id: string) => stapVan(naam, id).beelden.map((b) => b.zin.sleutel);

describe("27.29: de beeldcontroles op de nieuwe ontwerpen", () => {
  it.each(ontwerpen.map(([n]) => n))("%s: geen tellende melding", (naam) => {
    const o = ontwerpen.find(([n]) => n === naam)![1];
    const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
    const bekleed = new Set(handleidingStappen(o, berekenTemplate(o)).filter((s) => s.soort === "bekleed").map((s) => s.nummer));
    const telt = Object.entries(f).flatMap(([k, v]) => ((BEKEND_IN_BEKLEEDSTAP as readonly string[]).includes(k) ? v.filter((x) => !bekleed.has(Number(/^beeld (\d+)/.exec(x)?.[1]))) : v).map((x) => `${k}: ${x}`));
    expect(telt).toEqual([]);
  }, 60000);
});

describe("FP3, B8: de beelden van frontplaat passen, lusje en knop", () => {
  it("frontplaat passen: maat controleren, lijm op het front (lade dicht), aandrukken en drogen", () => {
    expect(zinnen("frontplaat lusje", "samen.frontplaatPassen")).toEqual(["beeld.frontplaatMaatVol", "beeld.frontplaatLijm", "beeld.frontplaatDrukken"]);
    // (herstel na de controle van stap G, G-13: deze opening is zo breed als de wand; was "beeld.frontplaatMaat")
    const [maat, lijm, druk] = stapVan("frontplaat lusje", "samen.frontplaatPassen").beelden;
    expect(maat!.symbolen.map((s) => s.soort)).toContain("controleer");
    expect(lijm!.lijm.length).toBeGreaterThan(0);
    expect(druk!.beweging).toBeDefined();
    expect(druk!.symbolen.map((s) => s.soort)).toContain("drogen");
  });
  it("het lusje: een gleuf door plaat en front (LF1 en LV1), dan door de gleuf en vastlijmen", () => {
    const [snede] = stapVan("frontplaat lusje", "lade.lusje").beelden;
    expect(snede!.zin.sleutel).toBe("beeld.lusjeSnedeFrontplaat");
    expect(snede!.zin.waarden).toMatchObject({ plaat: "LF1", front: "LV1" });
  });
  it("de knop: de pen door plaat en front; de maten eindigen op de plaat (BC37)", () => {
    const st = stapVan("frontplaat knop", "lade.knop");
    expect(st.beelden.length).toBeGreaterThan(0);
  });
});

describe("herstel na de controle van stap D/E: B8 bij meer frontplaten; FP3 de hoekmarge volgt de dikte", () => {
  it.each([1, 2, 3])("lk 3 voor frontplaat, lade %i: frontplaat passen noemt alleen de plaat (het lusje komt erna)", (n) => {
    const st = stapVan("lk 3 voor frontplaat", `samen.frontplaatPassen.lade${n}`);
    const [maat, , druk] = st.beelden;
    // (herstel na de controle van stap G, G-13: de opening is zo breed als de wand; was "rondom 3 over de opening")
    expect(maat!.zin.sleutel).toBe("beeld.frontplaatMaatVol");
    expect(maat!.zin.waarden!.code).toBe(`LF${n}`);
    expect(druk!.zin.waarden).toEqual({ code: `LF${n}` });
    expect(druk!.beweging!.actie.some((id) => id.startsWith("lusje"))).toBe(false);
  });
  it.each([
    ["frontplaat dikte 1,5", "2,1"],
    ["frontplaat lusje", "4,2"],
    ["frontplaat dikte 4 knop", "5,7"],
  ])("%s: Knip de hoeken af, %s mm van de plaat (d × √2, het vel: k = 2 × (12 − d))", (naam, hm) => {
    const z = stapVan(naam, "frontplaat.front:lade.front").beelden.map((b) => b.zin).find((x) => x.sleutel === "beeld.hoeken");
    expect(z?.waarden).toEqual({ hm });
  });
});

describe("LN1: lade passen in de losse bak; LK1: de mal bij legplanken plaatsen", () => {
  it("de zinnen van lade passen noemen de bak (nl)", () => {
    const tk = teksten("nl");
    const z = stapVan("lade in een bak", "samen.ladePassen").beelden.map((b) => zinTekst(tk, b.zin));
    expect(z).toEqual(["Schuif de lade in vak 1 van de losse bak.", "Schuif de lade helemaal in vak 1 van de losse bak.", "Schuif de lade heen en terug: zij loopt vrij in de losse bak."]);
  });
  it("lk 3 voor: de stap legplanken plaatsen noemt de mal met haar maat bij Nodig", () => {
    const tk = teksten("nl");
    const hulp = stapVan("lk 3 voor", "samen.legplankenPlaatsen").nodig.hulp.map((h) => zinTekst(tk, h));
    expect(hulp).toContain("Mal 157,5 × 41,5 (strook grijsbord, uit de rest)");
  });
});
