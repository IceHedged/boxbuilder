// Bouwplan 0.9, ronde 0.9.3 (versie 0.9.4), stap E, het zware deel: de beelden van 27.27 en de beeldcontroles (H25.10)
// op de nieuwe ontwerpen (tests/helpers/ontwerpen-094.ts). Een melding in een bekleedstap van BC2b of BC3x is bekend
// (BEKEND_IN_BEKLEEDSTAP, zoals de proef); alle andere tellen.
import { describe, expect, it } from "vitest";
import { nieuweOntwerpen094 } from "./helpers/ontwerpen-094";
import { proef, BEKEND_IN_BEKLEEDSTAP, matrix094VrijeVorm } from "./helpers/composities";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { legendaInhoud } from "../src/boxbuilder/kern/instructie/handeling";

const ontwerpen = nieuweOntwerpen094();
const modellen = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const model = (naam: string) => {
  if (!modellen.has(naam)) {
    const o = ontwerpen.find(([n]) => n === naam)![1];
    modellen.set(naam, maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model);
  }
  return modellen.get(naam)!;
};
const beeldenVan = (naam: string, id: string) => model(naam).stappen.find((s) => s.id === id)!.beelden;
const zinnen = (naam: string, id: string) => beeldenVan(naam, id).map((b) => b.zin.sleutel);

describe("27.27: de beeldcontroles op de nieuwe ontwerpen", () => {
  it.each(ontwerpen.map(([n]) => n))("%s: geen tellende melding", (naam) => {
    const o = ontwerpen.find(([n]) => n === naam)![1];
    const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
    const bekleed = new Set(handleidingStappen(o, berekenTemplate(o)).filter((s) => s.soort === "bekleed").map((s) => s.nummer));
    const telt = Object.entries(f).flatMap(([k, v]) => ((BEKEND_IN_BEKLEEDSTAP as readonly string[]).includes(k) ? v.filter((x) => !bekleed.has(Number(/^beeld (\d+)/.exec(x)?.[1]))) : v).map((x) => `${k}: ${x}`));
    expect(telt).toEqual([]);
  }, 60000);
});

describe("27.27 VV3: het papier in een vrij gat insnijden en omvouwen", () => {
  it.each(["gat cirkel", "gat ovaal", "gat afgerond"])("%s: na het buitenvel insnijden vanuit het midden, dan omvouwen", (naam) => {
    const z = zinnen(naam, "bak.buiten:bak.buiten");
    const i = z.indexOf("beeld.vrijInsnijden");
    expect(i).toBeGreaterThan(0);
    expect(z[i + 1]).toBe("beeld.vrijOmvouwen");
    const b = beeldenVan(naam, "bak.buiten:bak.buiten")[i]!;
    expect(Number(b.zin.waarden!.n)).toBeGreaterThan(0);
    expect(b.richtlijnen.length).toBeGreaterThan(0);
  });
});

describe("27.27 BE4, BE5: de beelden van het plateau", () => {
  it("lagen lijmen (bed, 3 lagen): per laag lijm en leggen, dan drogen", () => {
    expect(zinnen("plateau bed", "plateau.lagen")).toEqual(["beeld.plateauLaagLijm", "beeld.plateauLaagLeggen", "beeld.plateauLaagLijm", "beeld.plateauLaagLeggen", "beeld.plateauDrogen"]);
    const [a] = beeldenVan("plateau bed", "plateau.lagen");
    expect(a!.zin.waarden).toEqual({ code: "PV1", n: "1" });
    expect(a!.lijm.length).toBeGreaterThan(0);
  });

  it("bed: de flap 19 (diepte 4 + 15), het papier in het bed gedrukt", () => {
    const z = beeldenVan("plateau bed", "plateau.buiten:plateau.boven");
    const snij = z.find((b) => b.zin.sleutel === "beeld.vrijInsnijden")!;
    expect(snij.zin.waarden!.f).toBe("19");
    expect(z.at(-1)!.zin.sleutel).toBe("beeld.plateauBedVouwen");
    expect(z.at(-1)!.papier.some((p) => p.id.endsWith("-bodem"))).toBe(true);
  });

  it("door: de flap 17,25 (V383) om de rand naar de onderkant", () => {
    const z = beeldenVan("plateau door", "plateau.buiten:plateau.boven");
    expect(z.find((b) => b.zin.sleutel === "beeld.vrijInsnijden")!.zin.waarden!.f).toBe("17,3");
    expect(z.at(-1)!.zin.sleutel).toBe("beeld.vrijOmvouwen");
    expect(z.at(-1)!.papier.some((p) => p.id.endsWith("-binnen"))).toBe(true);
  });

  it("plateau plaatsen: recht van boven in het vak; de zin noemt de lagen", () => {
    const [f] = beeldenVan("plateau bed", "samen.plateauPlaatsen.plateau");
    expect(f!.zin).toEqual({ sleutel: "beeld.plateauInVak", waarden: { vak: "2", codes: "PV1 + PG1" }, sleutels: { actie: "lid.plateau" } });
    expect(f!.beweging?.richting).toEqual([0, -1, 0]);
    expect(f!.doel?.length).toBeGreaterThan(0);
  });
});

describe("27.27 SPI2: de beelden van de acrylspiegel", () => {
  it.each(["acrylspiegel klep", "acrylspiegel basis"])("%s: lijm, dan leggen; de legenda heeft het staal", (naam) => {
    const id = model(naam).stappen.find((s) => s.id.endsWith(".acrylspiegel"))!.id;
    expect(zinnen(naam, id)).toEqual(["beeld.acrylLijm", "beeld.acrylLeggen"]);
    expect(legendaInhoud(model(naam)).stalen).toContain("acrylspiegel");
  });

  it("zonder acrylspiegel geen staal", () => {
    expect(legendaInhoud(model("gat cirkel")).stalen).not.toContain("acrylspiegel");
  });
});

// Stap G (blinde lezer, MT57): de herstellingen V431–V435 (voorlopig tot STOP 3)
describe("27.27, stap G: wat de blinde lezer vond (V431–V435)", () => {
  const kaart = () => model("kaart vrijeVorm");
  if (!modellen.has("kaart vrijeVorm")) {
    const o = voorbeeld("vrijeVorm");
    modellen.set("kaart vrijeVorm", maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model);
  }
  const van = (id: string) => kaart().stappen.find((s) => s.id === id)!.beelden;

  it("V431: het vel op de onderkant van een bed: omdraaien, het vel, terugdraaien", () => {
    const z = van("plateau.binnen:plateau.onderzijde").map((b) => b.zin.sleutel);
    expect(z[0]).toBe("beeld.omdraaien");
    expect(z.at(-1)).toBe("beeld.draaiTerug");
  });

  it("V432: een rond gat: het stuk is rond (een prisma, geen doos) en de zin geeft de middellijn", () => {
    const b = van("karton").find((x) => x.zin.sleutel === "beeld.openingSnijdenRond")!;
    expect(b.zin.waarden).toMatchObject({ code: "SO1", l: "20" });
    const stuk = b.delen.find((d) => d.rol === "actie")!.blok;
    expect(stuk.prisma?.punten.length).toBeGreaterThan(8);
  });

  it("V432: een ovaal gat noemt de vorm; een rechthoekig gat blijft zoals het was", () => {
    const o = ontwerpen.find(([n]) => n === "gat ovaal")![1];
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const z = m.stappen.find((s) => s.id === "karton")!.beelden.map((b) => b.zin);
    expect(z.some((t) => t.sleutel === "beeld.openingSnijdenOvaal")).toBe(true);
    expect(van("karton").some((b) => b.zin.sleutel === "beeld.openingSnijden" && b.zin.waarden?.code === "PG1")).toBe(true);
  });

  it("V433: een rechthoekige uitsnede zonder inkepingen: van hoek naar hoek, niet '0 inkepingen'", () => {
    const z = van("plateau.buiten:plateau.boven").map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.papierInsnijden");
    expect(z).not.toContain("beeld.vrijInsnijden");
  });

  it("V434: het bovenvel van het plateau ligt op PG1 (de bovenste laag), niet op PV1 onder het gat", () => {
    const b = van("plateau.buiten:plateau.boven").find((x) => x.zin.sleutel === "beeld.velOpPlaat")!;
    expect(b.zin.waarden?.plaat).toBe("PG1");
  });

  it("V434: het bedvel ligt op de bodem van het bed (PV1), ook bij drie lagen", () => {
    const o = matrix094VrijeVorm().find((c) => c.id === "modulair-vv-022@standaard")!.maak();
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const b = m.stappen.find((s) => s.id === "plateau.buiten:plateau.bedvel")!.beelden.find((x) => x.zin.sleutel === "beeld.velOpPlaat")!;
    expect(b.zin.waarden?.plaat).toBe("PV1");
  });

  it("V435: het bedvel (zonder omslag) krijgt geen beeld 'hoeken afknippen'", () => {
    const o = matrix094VrijeVorm().find((c) => c.id === "modulair-vv-008@standaard")!.maak();
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const z = m.stappen.find((s) => s.id === "plateau.buiten:plateau.bedvel")!.beelden.map((b) => b.zin.sleutel);
    expect(z.length).toBeGreaterThan(0);
    expect(z).not.toContain("beeld.hoeken");
  });
});
