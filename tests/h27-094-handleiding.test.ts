// Bouwplan 0.9, ronde 0.9.3 (versie 0.9.4), stap E: de handleiding van 27.27 (de volgorde van de stappen). De beelden
// en hun controles staan in h27-094-handleiding.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import { nieuweOntwerpen094 } from "./helpers/ontwerpen-094";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const ontwerpen = new Map(nieuweOntwerpen094());
const stappen = (naam: string) => {
  const o = ontwerpen.get(naam)!;
  return handleidingStappen(o, berekenTemplate(o));
};
const ids = (naam: string) => stappen(naam).map((s) => s.id);

describe("27.27 BE5: de volgorde van het plateau", () => {
  it("bed: lagen lijmen → bovenzijde → bedvel → onderzijde → plateau op de steunen (na de steunen)", () => {
    const lijst = ids("plateau bed");
    const plek = (id: string) => lijst.indexOf(id);
    const volgorde = ["samen.steunenPlaatsen.plateau.bak.2.1", "plateau.lagen", "plateau.buiten:plateau.boven", "plateau.buiten:plateau.bedvel", "plateau.binnen:plateau.onderzijde", "samen.plateauPlaatsen.plateau"].map(plek);
    expect(volgorde.every((i) => i >= 0)).toBe(true);
    expect([...volgorde].sort((a, b) => a - b)).toEqual(volgorde);
    // (het skelet van de algemene recepten is er niet: de lagen zijn geen wanden)
    expect(lijst).not.toContain("plateau.skelet");
  });

  it("de stap \"lagen lijmen\": soort bouw, met de vlag en de eigen kop, uitleg en droogtijd (BE5: drogen onder gewicht)", () => {
    const s = stappen("plateau bed").find((x) => x.id === "plateau.lagen")!;
    expect(s.soort).toBe("bouw");
    expect(s.lagen).toBe(true);
    expect(s.kop.sleutel).toBe("hkop.plateauLagen");
    expect(s.uitleg).toEqual({ sleutel: "huitleg.plateauLagen", waarden: { n: "3" } });
    expect(s.drogen?.sleutel).toBe("drogen.kort");
    expect(stappen("plateau bed 2 lagen").find((x) => x.id === "plateau.lagen")!.uitleg.waarden).toEqual({ n: "2" });
  });

  it("door: geen bedvel", () => {
    const lijst = ids("plateau door");
    expect(lijst).toContain("plateau.lagen");
    expect(lijst.some((x) => x.includes("bedvel"))).toBe(false);
    expect(lijst.indexOf("plateau.binnen:plateau.onderzijde")).toBeLessThan(lijst.indexOf("samen.plateauPlaatsen.plateau"));
  });
});

describe("27.27 SPI2: de acrylspiegel vlak vóór het binnenvel", () => {
  it.each([
    ["acrylspiegel klep", "klep.acrylspiegel", "klep.binnen:klep.onderzijde"],
    ["acrylspiegel ovaal", "klep.acrylspiegel", "klep.binnen:klep.onderzijde"],
    ["acrylspiegel basis", "kast.acrylspiegel", "kast.binnen:kast.binnen"],
  ])("%s: %s direct vóór %s (soort greep)", (naam, spiegel, binnen) => {
    const lijst = stappen(naam);
    const i = lijst.findIndex((s) => s.id === spiegel);
    expect(i).toBeGreaterThan(0);
    expect(lijst[i]!.soort).toBe("greep");
    expect(lijst[i]!.greep).toBe("acrylspiegel");
    expect(lijst[i]!.kop.sleutel).toBe("hkop.acrylspiegel");
    expect(lijst[i + 1]!.id).toBe(binnen);
  });

  it("zonder acrylspiegel geen stap", () => {
    expect(ids("gat cirkel").some((x) => x.endsWith(".acrylspiegel"))).toBe(false);
    expect(ids("venster ovaal").some((x) => x.endsWith(".acrylspiegel"))).toBe(false);
  });
});

describe("27.27: de nieuwe teksten van stap E staan in beide talen", () => {
  it.each([
    "hkop.plateauLagen", "huitleg.plateauLagen", "beeld.plateauLaagLijm", "beeld.plateauLaagLeggen", "beeld.plateauDrogen",
    "beeld.plateauInVak", "beeld.plateauInVakken", "beeld.plateauBedVouwen", "beeld.vrijInsnijden", "beeld.vrijInsnijdenMaten",
    "beeld.vrijInsnijdenIn", "beeld.vrijInsnijdenMatenIn", "beeld.vrijOmvouwen", "beeld.vrijOmvouwenIn", "hkop.acrylspiegel",
    "huitleg.acrylspiegel", "beeld.acrylLijm", "beeld.acrylLeggen", "rolkort.acrylspiegel", "hulp.acrylspiegel", "legenda.acrylspiegel",
  ])("%s", (k) => {
    expect((nl as Record<string, string>)[k]).toBeTruthy();
    expect((en as Record<string, string>)[k]).toBeTruthy();
  });
});
