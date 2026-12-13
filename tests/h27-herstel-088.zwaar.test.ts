// Bouwplan 0.8.8, stap F (MT45): de regels van 27.22 die een beeldmodel nodig hebben (> 1 s per ontwerp; daarom in de
// zware tests: `npm run test:zwaar:boxbuilder`). Elke test was eerst rood (op v0.8.7). De lichte regels staan in
// `h27-herstel-088.test.ts`.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { dekking, handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { basisdoos, matrix087Module, proefNieuw } from "./helpers/composities";
import { bc19 } from "../src/boxbuilder/kern/instructie/controle";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const rij = (c: string) => heel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";

const modellen = new Map<string, Beeldmodel>();
function model(naam: string, maak: () => Ontwerp): Beeldmodel {
  let m = modellen.get(naam);
  if (!m) {
    const o = maak();
    m = maakBeeldmodel(o, berekenTemplate(o)).model;
    modellen.set(naam, m);
  }
  return m;
}
const beelden = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);
const beeld = (m: Beeldmodel, id: string): Beeld => beelden(m).find((b) => b.id === id)!;

describe("HS17 (O2, V207): steunen zonder papier krijgen geen skelet", () => {
  const maak = (papier: boolean) => () => {
    const x = pasToe(basisdoos({ Li: 113, Wi: 78, Hi: 100 }, "v95"), { soort: "lade", kant: "achter" } as Gereedschap, "0.0.0");
    if (isWeigering(x)) throw new Error("geweigerd");
    return papier ? vulBekleding(x) : x;
  };
  const fouten = (papier: boolean) => Object.fromEntries(Object.entries(proefNieuw({ id: `v95-${papier}`, kaart: "v95", variant: "standaard", maak: maak(papier) }).fouten).filter(([, v]) => v.length));

  it("zonder papier: 11 stappen (was 12), geen stap 'steunen.bak.1.skelet'; de stap 'steunen plaatsen' bouwt ST1 (HL9)", () => {
    const x = maak(false)();
    const r = berekenTemplate(x);
    const stappen = handleidingStappen(x, r);
    expect(stappen).toHaveLength(11);
    expect(stappen.map((s) => s.id)).not.toContain("steunen.bak.1.skelet");
    expect(stappen.filter((s) => s.bouw.includes("ST1")).map((s) => s.soort)).toEqual(["samenvoegen"]);
    expect(dekking(x, r, stappen)).toEqual([]);
    expect(rij("HS17")).toContain("11 stappen (was 12)");
  });
  it("zonder papier: BC23 en BC34 zijn 0 (was 1 en 1): het ontwerp heeft geen fouten", () => {
    expect(fouten(false)).toEqual({});
  });
  it("met papier op de steunen: 15 stappen, 0 fouten, zoals in 0.8.7", () => {
    const x = maak(true)();
    expect(handleidingStappen(x, berekenTemplate(x))).toHaveLength(15);
    expect(fouten(true)).toEqual({});
  });
});

describe("HS20: het beeld en de zin noemen de inzet VK1", () => {
  const m = () => model("magneetInzet", () => voorbeeld("magneetInzet"));
  it("6a: 'Snijd VK1 uit vouwkarton: de omtrek, 306 × 216.' (HS15)", () => {
    expect(beeld(m(), "6a").zin).toEqual({ sleutel: "beeld.inzetOmtrek", waarden: { l: "306", b: "216", naam: "VK1" } });
  });
  it("7a: 'Zet VK1 recht in vak 1, …'; elk beeld van de inzet heeft het label VK1, geen soortnaam", () => {
    expect(beeld(m(), "7a").zin).toMatchObject({ sleutel: "beeld.inzetInVak", waarden: { actie: "VK1", vak: "1" } });
    for (const b of beelden(m()).filter((x) => /^beeld\.inzet/.test(x.zin.sleutel))) {
      expect(b.actieNaam, b.id).not.toEqual({ sleutel: "rolkort.inzet" });
      expect(JSON.stringify(b.zin), b.id).not.toContain("onderdeel.inzet");
    }
    for (const id of ["6a", "6d", "7a"]) expect(beeld(m(), id).actieNaam, id).toEqual({ code: "VK1" });
  });
});

describe("HS18 (V209): het vel van de aanslag met uitstek ligt in het beeld op de T van de plaat", () => {
  // (het basispaneel is de strook; tot 0.8.8 lag het midden op de omhullende rechthoek van de T: 95 %, BC19)
  const m = () => model("mm-044", () => matrix087Module().find((x) => x.id === "modulair-mm-044@klein")!.maak());
  it("BC19: geen melding voor het vel van AS1", () => {
    expect(bc19(m()).filter((t) => t.includes("AS1"))).toEqual([]);
  });
  it("de strook van het vel ligt op de strook van AS1 (x 5,5 … 15,5), niet in het midden van de omhulling", () => {
    const b = beeld(m(), "14d");
    const p1 = b.papier.find((p) => p.id.endsWith(":p1") && p.doel?.some((d) => b.delen.find((z) => z.blok.id === d)?.blok.code === "AS1"))!;
    const xs = p1.punten.map((q) => q[0]);
    expect(Math.min(...xs)).toBeCloseTo(5.5, 3);
    expect(Math.max(...xs)).toBeCloseTo(15.5, 3);
  });
});


describe("HS18, blinde lezer F: de aanslag heeft zijn code in de beelden van 'aanslag plaatsen'", () => {
  // (de lezer noemde het deel in 21b en 21c "DE1": AS1 had geen label; zoals V125 bij de scharniersteun)
  it("Doos met luikjes met magneet 21b en 21c: codeNaast AS1", () => {
    const m = model("luikjesMagneet", () => voorbeeld("luikjesMagneet"));
    expect(beeld(m, "21b").zin.sleutel).toBe("beeld.aanslagPlaats");
    expect(beeld(m, "21b").codeNaast).toEqual(["AS1"]);
    expect(beeld(m, "21c").codeNaast).toEqual(["AS1"]);
  });
});
