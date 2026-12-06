// Bouwplan 0.8.5, stap D (D1; plan AR3, AR4): het contract van een module en het register. In fase 1 bestaat nog geen
// module; deze test bewijst het contract met een proefmodule die alleen hier leeft (een plankje op de bodem van een
// cel), en met elf varianten die elk één punt van AR3 breken.
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { vlak } from "../src/boxbuilder/kern/bekleding/vlakken";
import { plaat } from "../src/boxbuilder/kern/bouwstenen/karton";
import { groep } from "../src/boxbuilder/kern/bouwplan";
import { contractFouten, type ContractOmgeving, type ModuleSoort, type ModuleUitvoer } from "../src/boxbuilder/kern/modulair/contract";
import { MODULES, moduleStatus, vrijeModules, type RegisterRegel } from "../src/boxbuilder/kern/modulair/register";
import { blok } from "../src/boxbuilder/kern/ruimte";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

/** De omgeving van de proef: een eigen woordenlijst in twee talen, en de bestanden op de schijf. */
const WOORDEN = ["module.plankje", "onderdeel.plankje", "samen.plankjeLeggen.kop", "samen.plankjeLeggen.uitleg", "melding.plankje-te-klein", "melding.plankje-te-klein.remedie", "beeld.plankjeLeggen"];
const omgeving: ContractOmgeving = { heeftTekst: (_taal, sleutel) => WOORDEN.includes(sleutel), bestaat: (pad) => existsSync(pad) };

interface Cel {
  lengte: number;
  breedte: number;
  t: number;
}

function uitvoer(c: Cel): ModuleUitvoer {
  const l = c.lengte - 1;
  const b = c.breedte - 1;
  return {
    karton: [plaat("PL", l, b, "in")],
    afgeleid: { speling: 0.5 },
    blokken: [blok("PL1", "PL", "plankje", [0, c.t / 2, 0], [l, c.t, b])],
    onderdelen: [{ id: "plankje", soort: "plaat", bij: groep("plankje") }],
    samen: [{ id: "plankjeLeggen", delen: ["gastheer", "plankje"], verbinding: "lijm", plaat: "A", richting: [0, -1, 0], fase: { gastheer: 6, plankje: 6 } }],
    bekleding: [vlak("plankje.boven", "binnen", "vrij-plaat", { Lo: l, Wo: b, Ho: 0 }, [{ id: "PL1", zijde: "binnen" }], "plankjeBekleden")],
    beweging: [],
    grepen: [{ blok: "PL1", as: "x", eigenaar: "speling" }],
    maatlijnen: [{ naam: "speling", waarde: 0.5, van: [l / 2, c.t, 0], naar: [l / 2 + 0.5, c.t, 0] }],
    meldingen: c.lengte < 20 ? [{ code: "plankje-te-klein", waarden: { minimum: 20 } }] : [],
  };
}

const goed: ModuleSoort<Cel> = {
  id: "plankje",
  naam: "module.plankje",
  bereken: uitvoer,
  voorbeelden: [
    { lengte: 100, breedte: 60, t: 2 },
    { lengte: 15, breedte: 60, t: 2 },
  ],
  begrippen: { speling: { begrip: "speling", plaats: "binnen" } },
  teksten: ["beeld.plankjeLeggen"],
  meldingen: [{ code: "plankje-te-klein", remedie: "melding.plankje-te-klein.remedie" }],
  tests: ["tests/modulair-contract.test.ts"],
};

/** De proefmodule met een andere uitvoer. */
const met = (wijzig: (u: ModuleUitvoer) => ModuleUitvoer, soort: Partial<ModuleSoort<Cel>> = {}): ModuleSoort<Cel> => ({ ...goed, bereken: (c) => wijzig(uitvoer(c)), ...soort });
const punt = (m: ModuleSoort<Cel>, n: number) => contractFouten(m, omgeving).filter((f) => f.startsWith(`AR3 (${n})`));

describe("stap D: het contract van een module (AR3)", () => {
  it("een module die de elf punten levert, heeft geen fouten", () => {
    expect(contractFouten(goed, omgeving)).toEqual([]);
  });

  it("(1) maten met afronding: een plaat waarvan de maat niet de afronding van de exacte maat is", () => {
    expect(punt(met((u) => ({ ...u, karton: u.karton.map((p) => ({ ...p, lengte: p.lengte + 0.3 })) })), 1).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, karton: [] })), 1).length).toBeGreaterThan(0);
  });

  it("(2) blokken: geen blokken, of twee blokken met hetzelfde id", () => {
    expect(punt(met((u) => ({ ...u, blokken: [] })), 2).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, blokken: [...u.blokken, ...u.blokken] })), 2).length).toBeGreaterThan(0);
  });

  it("(3) onderdeel met soort: een blok zonder onderdeel, of bij twee onderdelen", () => {
    expect(punt(met((u) => ({ ...u, onderdelen: [] })), 3).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, onderdelen: [...u.onderdelen, { id: "tweede", soort: "plaat", bij: groep("plankje") }] })), 3).length).toBeGreaterThan(0);
  });

  it("(4) samenvoeging: zonder samenvoeging, zonder richting, lijm zonder plaat, zonder fase, of met een onbekend onderdeel", () => {
    expect(punt(met((u) => ({ ...u, samen: [] })), 4).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, samen: u.samen.map((s) => ({ ...s, richting: [0, 0, 0] as [number, number, number] })) })), 4).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, samen: u.samen.map(({ plaat: _p, ...s }) => s) })), 4).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, samen: u.samen.map(({ fase: _f, ...s }) => s) })), 4).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, samen: u.samen.map((s) => ({ ...s, delen: ["gastheer", "bestaat-niet"] })) })), 4).length).toBeGreaterThan(0);
  });

  it("(5) bekledingsvlakken: een type zonder recept", () => {
    expect(punt(met((u) => ({ ...u, bekleding: u.bekleding.map((v) => ({ ...v, type: "bestaat-niet" as typeof v.type })) })), 5).length).toBeGreaterThan(0);
  });

  it("(6) beweging met volgorde: een beweging van een blok dat niet bestaat, of zonder volgorde", () => {
    const schuif = (blokken: string[], volgorde: number): ModuleUitvoer["beweging"][number] => ({ soort: "schuif", schuif: { id: "plankje", blokken, richting: [0, 1, 0], afstand: 30 }, volgorde });
    expect(punt(met((u) => ({ ...u, beweging: [schuif(["PL1"], 1)] })), 6)).toEqual([]);
    expect(punt(met((u) => ({ ...u, beweging: [schuif(["weg"], 1)] })), 6).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, beweging: [schuif(["PL1"], 0)] })), 6).length).toBeGreaterThan(0);
  });

  it("(7) grepen met eigenaar: een greep op een blok dat niet bestaat, of met een eigenaar die geen maat van de module is", () => {
    expect(punt(met((u) => ({ ...u, grepen: [{ blok: "weg", as: "x" as const, eigenaar: "speling" }] })), 7).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, grepen: [{ blok: "PL1", as: "x" as const, eigenaar: "onbekend" }] })), 7).length).toBeGreaterThan(0);
  });

  it("(8) maatlijnen en begrippen: een maat zonder begrip", () => {
    expect(punt(met((u) => u, { begrippen: {} }), 8).length).toBeGreaterThan(0);
    expect(punt(met((u) => ({ ...u, maatlijnen: [{ naam: "anders", waarde: 1, punt: [0, 0, 0] as [number, number, number] }] })), 8).length).toBeGreaterThan(0);
  });

  it("(9) teksten: een sleutel die in een van de twee talen ontbreekt", () => {
    const alleenNl: ContractOmgeving = { ...omgeving, heeftTekst: (taal, s) => (taal === "nl" ? WOORDEN.includes(s) : s !== "onderdeel.plankje" && WOORDEN.includes(s)) };
    expect(contractFouten(goed, alleenNl).filter((f) => f.startsWith("AR3 (9)"))).toEqual(["AR3 (9): de tekst onderdeel.plankje ontbreekt in en"]);
    expect(punt(met((u) => u, { teksten: ["beeld.bestaatNiet"] }), 9).length).toBeGreaterThan(0);
  });

  it("(10) meldingen met remedie: een melding die de module niet noemt, of zonder remedie", () => {
    expect(punt(met((u) => u, { meldingen: [] }), 10).length).toBeGreaterThan(0);
    expect(punt(met((u) => u, { meldingen: [{ code: "plankje-te-klein", remedie: "" }] }), 10).length).toBeGreaterThan(0);
  });

  it("(11) tests: geen test, of een test die niet bestaat", () => {
    expect(punt(met((u) => u, { tests: [] }), 11).length).toBeGreaterThan(0);
    expect(punt(met((u) => u, { tests: ["tests/bestaat-niet.test.ts"] }), 11).length).toBeGreaterThan(0);
  });

  it("een module zonder voorbeeld is niet te toetsen", () => {
    expect(contractFouten({ ...goed, voorbeelden: [] }, omgeving).length).toBeGreaterThan(0);
  });
});

describe("stap D: het register (AR4)", () => {
  const echt: ContractOmgeving = { heeftTekst: (taal, s) => Object.hasOwn(taal === "nl" ? nl : en, s), bestaat: (pad) => existsSync(pad) };
  const proef: RegisterRegel = { soort: goed as ModuleSoort<unknown>, status: "proef" };
  const vrij: RegisterRegel = { soort: { ...goed, id: "plankje2" } as ModuleSoort<unknown>, status: "vrij" };

  it("de app toont alleen modules met de status vrij", () => {
    expect(vrijeModules([proef, vrij]).map((m) => m.id)).toEqual(["plankje2"]);
    expect(moduleStatus("plankje", [proef, vrij])).toBe("proef");
    expect(moduleStatus("plankje2", [proef, vrij])).toBe("vrij");
    expect(moduleStatus("bestaat-niet", [proef, vrij])).toBeUndefined();
  });

  it("elke module in het register heeft een eigen id en een status", () => {
    const ids = MODULES.map((m) => m.soort.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MODULES) expect(["proef", "vrij"], m.soort.id).toContain(m.status);
  });

  it("een module is alleen vrij als zij haar contract nakomt, met de echte teksten en tests", () => {
    for (const m of MODULES.filter((x) => x.status === "vrij")) expect(contractFouten(m.soort, echt), m.soort.id).toEqual([]);
    // de proefmodule van deze test zou niet vrij mogen: haar teksten staan niet in nl.json en en.json
    expect(contractFouten(goed, echt).some((f) => f.startsWith("AR3 (9)"))).toBe(true);
  });
});
