// H27.31, TO1–TO3 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap E): de torens van de handleidingtest en de eindmeting:
// de basis, de n, een lade, een klep, een dekseltje, een losse bak, inzetten en vakken.
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { gelijkeIndeling } from "../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { pasToe, type Gereedschap } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";

type Stap = [unknown, string];
const bouw = (naam: "toren" | "torenDeksel", p: Record<string, number>, stappen: Stap[]): Ontwerp => {
  const o0 = voorbeeldRomp(naam);
  let o: Ontwerp = { ...o0, parameters: { ...o0.parameters, ...Object.fromEntries(Object.entries(p).map(([k, waarde]) => [k, { waarde, bron: "gebruiker" as const, status: "vastgezet" as const }])) } };
  for (const [g, pad] of stappen) {
    const x = pasToe(o, g as Gereedschap, pad);
    if ("reden" in x) throw new Error(`weigering: ${x.reden}`);
    o = x;
  }
  return vulBekleding(o, berekenTemplate(o));
};
const LADE: Stap = [{ soort: "lade", kant: "voor" }, "0.0.0"];
const KLEP: Stap = [{ soort: "dek", dek: { soort: "klep" } }, "laag2~0.0.0"];
const INZET = (n: number): Stap => [{ soort: "inzet" }, `laag${n}~0.0.0`];
const VAKKEN: Stap = [{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [1, 1]) }, "laag2~"];
export const TORENS: [string, () => Ontwerp][] = [
  ["toren (dak)", () => bouw("toren", {}, [])],
  ["toren met 3 bakken", () => bouw("toren", { n: 3 }, [])],
  ["toren met een lade onderin", () => bouw("toren", {}, [LADE])],
  ["torenDeksel", () => bouw("torenDeksel", {}, [])],
  ["inzet in de middelste bak", () => bouw("torenDeksel", { n: 3 }, [INZET(2)])],
  ["klep op de bovenste bak", () => bouw("torenDeksel", {}, [KLEP])],
  ["lade onderin", () => bouw("torenDeksel", {}, [LADE])],
  ["lade onderin en klep bovenop", () => bouw("torenDeksel", {}, [LADE, KLEP])],
  ["twee lades boven elkaar in bak 1", () => bouw("torenDeksel", { hb: 90 }, [LADE, [{ soort: "lade", kant: "voor", boven: true }, "0.0.0"]])],
  ["inzetten in twee helften", () => bouw("torenDeksel", { n: 4 }, [INZET(2), INZET(3)])],
  ["twee gelijke bakken", () => bouw("torenDeksel", { n: 4 }, [INZET(2), INZET(4)])],
  ["dekseltje", () => bouw("torenDeksel", {}, [[{ soort: "dek", dek: { soort: "los" } }, "laag2~0.0.0"]])],
  ["losse bak", () => bouw("torenDeksel", {}, [[{ soort: "bak" }, "laag2~0.0.0"]])],
  ["vakken in bak 2", () => bouw("torenDeksel", {}, [VAKKEN])],
  ["lade onderin en vakken in bak 2", () => bouw("torenDeksel", {}, [LADE, VAKKEN])],
];
