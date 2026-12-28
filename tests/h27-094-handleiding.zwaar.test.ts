// Bouwplan 0.9, ronde 0.9.3 (versie 0.9.4), stap E, het zware deel: de beelden van 27.27 en de beeldcontroles (H25.10)
// op de nieuwe ontwerpen (tests/helpers/ontwerpen-094.ts). Een melding in een bekleedstap van BC2b of BC3x is bekend
// (BEKEND_IN_BEKLEEDSTAP, zoals de proef); alle andere tellen.
import { describe, expect, it } from "vitest";
import { nieuweOntwerpen094 } from "./helpers/ontwerpen-094";
import { proef, BEKEND_IN_BEKLEEDSTAP, matrix094Kaart, matrix094VrijeVorm } from "./helpers/composities";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { legendaInhoud } from "../src/boxbuilder/kern/instructie/handeling";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg, type BeeldVerslag } from "../src/boxbuilder/teken/beeld";
import { labelFoutenVan } from "../src/boxbuilder/teken/labelcontrole";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";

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

// Stap G (blinde lezer, MT57): de herstellingen V431–V435 (akkoord bij STOP 3)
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

describe("Herstel na stap I (V438–V442): de open punten van 0.9.4", () => {
  const vv = (id: string) => [...matrix094VrijeVorm(), ...matrix094Kaart()].find((c) => c.id === id)!.maak();
  const modelVan = (id: string) => {
    if (!modellen.has(id)) {
      const o = id === "vrijeVorm" ? voorbeeld("vrijeVorm") : vv(id);
      modellen.set(id, maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model);
    }
    return modellen.get(id)!;
  };
  type P3 = readonly number[];
  const doos = (pts: P3[]) => ({ x0: Math.min(...pts.map((q) => q[0]!)), x1: Math.max(...pts.map((q) => q[0]!)), z0: Math.min(...pts.map((q) => q[2]!)), z1: Math.max(...pts.map((q) => q[2]!)) });

  it.each(["modulair-vv-022@standaard", "modulair-vv-008@standaard", "vrijeVorm", "modulair-vv-006@standaard"])("V439 (O-094-15): het bedvel ligt in het gat (%s): het midden op het midden van het gat, binnen de rand", (id) => {
    const b = modelVan(id).stappen.find((s) => s.id === "plateau.buiten:plateau.bedvel")!.beelden.find((x) => x.zin.sleutel === "beeld.velOpPlaat")!;
    const vel = doos(b.papier.find((p) => p.actie)!.punten);
    // het gat: de rand van het papier in het gat (de flappen van het bovenvel, al geplakt)
    const rand = b.papier.filter((p) => /-rand$/.test(p.id)).flatMap((p) => p.punten);
    expect(rand.length).toBeGreaterThan(0);
    const gat = doos(rand);
    expect(Math.abs((vel.x0 + vel.x1) / 2 - (gat.x0 + gat.x1) / 2)).toBeLessThan(0.5);
    expect(Math.abs((vel.z0 + vel.z1) / 2 - (gat.z0 + gat.z1) / 2)).toBeLessThan(0.5);
    expect(vel.x0 > gat.x0 && vel.x1 < gat.x1 && vel.z0 > gat.z0 && vel.z1 < gat.z1).toBe(true);
    expect(b.zin.waarden?.plaat).toBe("PV1");
  });
  // met de camera (de geesten), zoals in de PDF
  const metCamera = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
  const cameraModel = (id: string) => {
    if (!metCamera.has(id)) {
      const o = id === "vrijeVorm" ? voorbeeld("vrijeVorm") : vv(id);
      metCamera.set(id, maakBeeldmodel(o, berekenTemplate(o)).model);
    }
    return metCamera.get(id)!;
  };
  const getekend = (id: string, stap: string) => {
    const m = cameraModel(id);
    const st = m.stappen.find((s) => s.id === stap)!;
    return kadersVanStap(st).map(({ beeld, kader }) => {
      const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
      beeldSvg(beeld, { ...tekenInstelling(m, teksten("nl"), kader), verslag });
      return { beeld, verslag };
    });
  };

  it.each([
    ["vrijeVorm", "plateau.buiten:plateau.bedvel", "PV1"],
    ["modulair-vv-022@standaard", "plateau.buiten:plateau.bedvel", "PV1"],
    ["modulair-vv-001@standaard", "plateau.binnen:plateau.onderzijde", "PG1"],
  ])("V440 (PH-094-2): 'Leg vel … op PV1': de plaat uit de zin staat in het beeld, ook als zij doorzichtig is (%s)", (id, stap, plaat) => {
    const b = getekend(id, stap).find((x) => x.beeld.zin.sleutel === "beeld.velOpPlaat")!;
    expect(b.beeld.zin.waarden?.plaat).toBe(plaat);
    const tk = b.verslag.teksten.map((x) => x.tekst);
    expect(tk.some((x) => x === plaat || x.endsWith(` ${plaat}`)), tk.join(", ")).toBe(true);
    expect(labelFoutenVan(b.beeld.id, b.verslag)).toEqual([]);
  });

  it("V440, G22: is de plaat te zien, dan verandert het vel niet (kaart 12c: P13 blijft zonder rollabel)", () => {
    const b = cameraModel("vrijeVorm").stappen.find((s) => s.id === "plateau.binnen:plateau.onderzijde")!.beelden.find((x) => x.zin.sleutel === "beeld.velOpPlaat")!;
    expect(b.papier.find((p) => p.actie)!.kaal).toBe(true);
  });
  it.each(["vrijeVorm", "modulair-vv-001@standaard"])("V441 (PH-094-3): bij het omdraaien van een plateau staat '180°' buiten de boog, vrij van PG1 en de randen (%s)", (id) => {
    const m = cameraModel(id);
    const plateau = m.stappen.find((s) => s.id === "plateau.binnen:plateau.onderzijde")!;
    const draai = plateau.beelden.filter((b) => b.soort === "omdraaien");
    expect(draai.map((b) => b.zin.sleutel)).toEqual(["beeld.omdraaien", "beeld.draaiTerug"]);
    // beide: "Draai om" (recept bekleden) en "Draai terug" (OM1)
    for (const b of draai) expect(b.pijlen.every((p) => p.soort === "draai" && p.hoekBuiten), b.id).toBe(true);
    // G-29 (0.9.7, stap G; V938): op een kaart met `herzien` ook elk ander omdraaien (klep, deksel); een pijl die niet draait nooit
    for (const s of m.stappen) if (s !== plateau) for (const b of s.beelden) for (const p of b.pijlen) expect(!!p.hoekBuiten, `${s.id} ${b.id}`).toBe(p.soort === "draai" && (b.soort === "omdraaien" || !!b.kantel));
    for (const { beeld, verslag } of getekend(id, "plateau.binnen:plateau.onderzijde")) {
      if (beeld.soort !== "omdraaien") continue;
      const hoek = verslag.teksten.find((x) => x.tekst === "180°");
      expect(hoek, `${beeld.id}: "180°" in het verslag`).toBeDefined();
      expect(hoek!.op ?? [], `${beeld.id}: "180°" op een lijn`).toEqual([]);
      expect(labelFoutenVan(beeld.id, verslag), beeld.id).toEqual([]);
    }
  });
  it.each([
    ["modulair-vv-001@standaard", "plateau"],
    ["modulair-vv-014@klein", "plateau"],
    ["modulair-vv-kaart-door-ovaal", "plateau"],
    ["modulair-vv-001@standaard", "klep"],
    ["modulair-vv-030@standaard", "klep"],
  ] as const)("V438 (O-094-13): %s %s: het vel van de onderkant ligt na het omdraaien bovenop, het gat boven het gat", (id, wat) => {
    const st = modelVan(id).stappen.find((s) => s.id === `${wat}.binnen:${wat}.onderzijde`)!;
    if (wat === "plateau") expect(st.beelden[0]!.zin.sleutel).toBe("beeld.omdraaien");
    const b = st.beelden.find((x) => x.zin.sleutel === "beeld.velOpPlaat")!;
    const plaat = b.delen.filter((d) => (wat === "plateau" ? /^plateau\.laag/.test(d.blok.id) : d.blok.code?.startsWith("KL")));
    const boven = Math.max(...plaat.map((d) => d.blok.max[1]));
    const vel = b.papier.filter((p) => p.id.startsWith(`${b.zin.waarden!.code}:`));
    expect(Math.min(...vel.flatMap((p) => p.punten.map((q) => q[1]!)))).toBeCloseTo(boven, 2);
    // de pijl wijst omlaag, naar het vel op de plaat
    expect(b.pijlen[0]!.naar[1]).toBeLessThan(b.pijlen[0]!.van[1]);
    // het gat van het vel ligt boven het gat van de plaat, niet gespiegeld op karton
    for (const g of vel.flatMap((p) => p.gaten ?? [])) {
      const x = g.reduce((t, q) => t + q[0]!, 0) / g.length;
      const z = g.reduce((t, q) => t + q[2]!, 0) / g.length;
      expect(plaat.filter((d) => d.blok.min[0] < x && x < d.blok.max[0] && d.blok.min[2] < z && z < d.blok.max[2]).map((d) => d.blok.id)).toEqual([]);
    }
  });
});
