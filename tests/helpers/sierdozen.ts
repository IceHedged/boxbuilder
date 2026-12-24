// H27.31, SI1–SI3, EG2 en LO3 (0.9.6, stap E): de ontwerpen van de tests van de handleiding: elke sierkeuze op elke basis
// waar de kern haar aanvaardt, een cel met een eigen module, en een reeks lades in een gewone basisdoos.
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { bewaarAlsModule, plaatsModule } from "../../src/boxbuilder/kern/modulair/eigen-module";
import { pasToe, zetDoosMaat, type Gereedschap, type Weigering } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld, type VoorbeeldNaam } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";
import { reeks } from "./ladetorens";

export type Handeling = [Gereedschap, string];
const goed = <T extends object>(x: T | Weigering): T => {
  if ("reden" in x && "remedie" in x) throw new Error(`weigering: ${(x as Weigering).reden}`);
  return x as T;
};
/** Een ontwerp na een rij gereedschappen (een weigering is een fout van de test), met het standaardpapier. */
export function sierdoos(basis: Ontwerp, handelingen: Handeling[], maten: Record<string, number> = {}): Ontwerp {
  let o = basis;
  for (const [k, v] of Object.entries(maten)) o = goed(zetDoosMaat(o, k as "Li", v));
  for (const [g, pad] of handelingen) o = goed(pasToe(o, g, pad));
  return vulBekleding(o, berekenTemplate(o));
}
const van = (naam: VoorbeeldNaam) => voorbeeld(naam);
const C = "0.0.0";
const VOET: Handeling = [{ soort: "voetjes", voetjes: { soort: "blokjes" } }, ""];
const GEKOCHT: Handeling = [{ soort: "voetjes", voetjes: { soort: "gekocht" } }, ""];
const DEKSEL: Handeling = [{ soort: "deksel", aan: true }, ""];
const KLEP: Handeling = [{ soort: "dek", dek: { soort: "klep", kant: "achter" } }, C];
const LOS: Handeling = [{ soort: "dek", dek: { soort: "los" } }, C];
const VUL = (pad: string, dikte?: number): Handeling => [{ soort: "vulling", ...(dikte ? { dikte } : {}) }, pad];
const ETIKET = (kant: "voor" | "achter" | "links" | "rechts", pad = C): Handeling => [{ soort: "etiketvak", kant }, pad];
const LADE: Handeling = [{ soort: "lade", kant: "voor" }, C];
const FRONT: Handeling = [{ soort: "frontplaat", aan: true }, C];
const ETIKETFRONT: Handeling = [{ soort: "etiketvak", venster: { b: 40, h: 10 } }, C];
const basis = (b: "scharnier" | "magneet"): Handeling => [{ soort: "basis", basis: b }, ""];

export const SIERDOZEN: Record<string, () => Ontwerp> = {
  // SI2: de voetjes
  "bak met blokjes": () => sierdoos(van("leeg"), [VOET]),
  "bak met gekochte voetjes": () => sierdoos(van("leeg"), [GEKOCHT]),
  "bak met blokjes, een deksel en een losse bak": () => sierdoos(van("leeg"), [VOET, DEKSEL, [{ soort: "bak" }, C]]),
  "scharnier met blokjes": () => sierdoos(van("leeg"), [basis("scharnier"), VOET]),
  "scharnier met gekochte voetjes": () => sierdoos(van("leeg"), [basis("scharnier"), GEKOCHT]),
  "magneet met blokjes": () => sierdoos(van("leeg"), [basis("magneet"), VOET]),
  "magneet met gekochte voetjes": () => sierdoos(van("leeg"), [basis("magneet"), GEKOCHT]),
  "zwenk met blokjes": () => sierdoos(voorbeeldRomp("zwenk"), [VOET]),
  "zwenk met gekochte voetjes": () => sierdoos(voorbeeldRomp("zwenk"), [GEKOCHT]),
  // SI1: de vulling
  "bak met een gevuld deksel": () => sierdoos(van("leeg"), [DEKSEL, VUL("")]),
  "bak met een gevulde klep": () => sierdoos(van("leeg"), [KLEP, VUL(C)]),
  "bak met een gevuld dekseltje": () => sierdoos(van("leeg"), [LOS, VUL(C, 5)]),
  "scharnier met een gevulde klep": () => sierdoos(van("leeg"), [basis("scharnier"), KLEP, VUL(C)]),
  "magneet met een gevuld dekseltje": () => sierdoos(van("leeg"), [basis("magneet"), LOS, VUL(C)]),
  "toren met een gevulde klep": () => sierdoos(voorbeeldRomp("torenDeksel"), [[{ soort: "dek", dek: { soort: "klep" } }, "laag2~0.0.0"], VUL("laag2~0.0.0")]),
  "zwenk met een gevuld dekseltje": () => sierdoos(voorbeeldRomp("zwenk"), [[{ soort: "dek", dek: { soort: "los" } }, "zwenkLinks~0.0.0"], VUL("zwenkLinks~0.0.0")]),
  // SI3: het etiketvak
  "bak met een etiketvak voor": () => sierdoos(van("leeg"), [ETIKET("voor")]),
  "bak met een etiketvak links": () => sierdoos(van("leeg"), [ETIKET("links")]),
  "bak met twee etiketvakken": () => sierdoos(van("leeg"), [[{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, ""], [{ soort: "etiketvak", kant: "voor", plaats: { x: 10, y: 10 } }, C], [{ soort: "etiketvak", kant: "voor", plaats: { x: 110, y: 10 } }, "0.1.0"]]),
  "scharnier met een etiketvak voor": () => sierdoos(van("leeg"), [basis("scharnier"), ETIKET("voor")]),
  "magneet met een etiketvak rechts": () => sierdoos(van("leeg"), [basis("magneet"), ETIKET("rechts")]),
  "zwenk met een etiketvak links": () => sierdoos(voorbeeldRomp("zwenk"), [[{ soort: "etiketvak", kant: "links", venster: { b: 40, h: 10 }, rand: 5 }, "zwenkLinks~0.0.0"], [{ soort: "etiketvak", kant: "rechts", venster: { b: 40, h: 10 }, rand: 5 }, C]]),
  "Sieradendoos met een etiketvak op de frontplaat": () => sierdoos(van("sieradendoos"), [FRONT, ETIKETFRONT]),
  "ladetoren met een etiketvak op elke frontplaat": () => {
    const l = { frontplaat: { dikte: 2 }, greep: "knop", etiketvak: { venster: { b: 20, h: 10 }, rand: 8 } };
    const o0 = voorbeeldRomp("ladetoren");
    const o = { ...o0, modulair: { ...o0.modulair!, ruimte: reeks(2, 60, l), rompen: { rompRechts: { ruimte: reeks(2, 60, l) } } } };
    return vulBekleding(o, berekenTemplate(o));
  },
  // alles samen
  "scharnier met blokjes, een gevulde klep en een etiketvak": () => sierdoos(van("leeg"), [basis("scharnier"), KLEP, VUL(C), ETIKET("voor"), VOET]),
  "bak met blokjes, een gevuld deksel en een etiketvak": () => sierdoos(van("leeg"), [DEKSEL, VUL(""), [{ soort: "etiketvak", kant: "voor", venster: { b: 40, h: 10 }, rand: 5, plaats: { x: 77, y: 2 } }, C], VOET]),
};

/** EG2: de module "Bak met lussen" uit de Naaidoos in de Lege basisdoos, en hetzelfde met de hand. */
export const EIGEN = {
  module: (): Ontwerp => {
    const m = goed(bewaarAlsModule(van("naaidoos"), "0.0.1", "Bak met lussen"));
    const o = goed(plaatsModule(van("leeg"), (m as { module: Parameters<typeof plaatsModule>[1] }).module, C));
    return vulBekleding(o, berekenTemplate(o));
  },
  hand: (): Ontwerp => sierdoos(van("leeg"), [[{ soort: "bak" }, C]]),
};

/** LO3: n lades boven elkaar in de voorwand van de Lege basisdoos (199,6 × 129,6), elk niveau 19 hoog. */
export const reeksDoos = (n: number, kant: "voor" | "links" = "voor"): Ontwerp => {
  const o0 = van("leeg");
  const o1 = goed(zetDoosMaat(o0, "Hi", n * 19 + 5));
  const o = { ...o1, modulair: { ...o1.modulair!, ruimte: { ...o1.modulair!.ruimte, inhoud: reeks(n, 19, { kant }).inhoud } } };
  return vulBekleding(o, berekenTemplate(o));
};
for (const n of [4, 8, 9, 10, 12]) SIERDOZEN[`${n} lades boven elkaar`] = () => reeksDoos(n);
SIERDOZEN["12 lades in een korte wand"] = () => reeksDoos(12, "links");
SIERDOZEN["eigen module"] = EIGEN.module;
