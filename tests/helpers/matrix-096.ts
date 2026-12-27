// H27.31, MT53 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap F; V612): de matrixgroep `vorm-*`,
// paarsgewijs, met het gereedschap (MK4) zoals in de app. Twee reeksen met eigen ids; de 1568 oudere blijven gelijk (G22).
// (1) `modulair-vorm-NNN`: de nieuwe basissen (toren met dak, toren met deksel, ladetoren, zwenkniveaus), met inhoud in
//     de eerste en in een tweede romp, vulling, voetjes en etiketvak.
// (2) `modulair-vormdoos-NNN`: de bestaande basissen met 4, 8 of 12 lades boven elkaar (LO3) in het ene vak en een klep,
//     een dekseltje, een inzet of een eigen module in het andere, vulling, voetjes en etiketvak.
// Een keuze die een regel verbiedt, staat niet in de reeks (`verbodenRomp096`, `verbodenDoos096`): het gereedschap
// weigert geen stap, en elk paar dat kan, staat in een echt ontwerp (V456).
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { gelijkeIndeling } from "../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { bewaarAlsModule, plaatsModule } from "../../src/boxbuilder/kern/modulair/eigen-module";
import { pasToe, type Gereedschap } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { basisdoos, paarsgewijsGeldig, SEED, type Compositie, type Variant } from "./composities";
import { ladetoren, reeks } from "./ladetorens";

/** Eén handeling: een gereedschap op een cel, of (EG2) de eigen module "Bak met lussen" uit de Naaidoos. */
type Stap096 = [Gereedschap | "eigen", string];
export type Compositie096<T> = Compositie & { combinatie: T; maakMet: () => { o: Ontwerp; geweigerd: string[] } };

const eigen = (() => {
  let m: Parameters<typeof plaatsModule>[1] | undefined;
  return () => {
    if (!m) {
      const x = bewaarAlsModule(voorbeeld("naaidoos"), "0.0.1", "Bak met lussen");
      if (!("module" in x)) throw new Error("eigen module");
      m = x.module;
    }
    return m;
  };
})();

function maak(basis: Ontwerp, stappen: Stap096[]): { o: Ontwerp; geweigerd: string[] } {
  const geweigerd: string[] = [];
  const o = stappen.reduce((x, [g, pad]) => {
    if (g === "eigen") {
      const na = plaatsModule(x, eigen(), pad);
      if (!("reden" in na)) return vulBekleding(na);
      geweigerd.push(`eigen@${pad}: ${na.reden}`);
      return x;
    }
    const na = pasToe(x, g, pad);
    if (!("reden" in na)) return vulBekleding(na);
    geweigerd.push(`${g.soort}@${pad}: ${na.reden}`);
    return x;
  }, vulBekleding(basis));
  return { o, geweigerd };
}

const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
const metMaat = (o: Ontwerp, maten: Record<string, number>): Ontwerp => ({ ...o, parameters: { ...o.parameters, ...Object.fromEntries(Object.entries(maten).map(([k, v]) => [k, par(v)])) } });

/** LO3, V546: n lades boven elkaar in de cel `cel` ("0.0") van een romp, elk in één stap met het gereedschap. */
const lades = (n: number, kant: "voor" | "links", voor: string, cel: string, knop = false): Stap096[] =>
  Array.from({ length: n }, (_, i): Stap096 => [{ soort: "lade", kant, ...(i > 0 ? { boven: true as const } : {}) }, `${voor}${cel}.${Math.max(0, i - 1)}`]).concat(
    knop ? Array.from({ length: n }, (_, i): Stap096 => [{ soort: "greep", greep: "knop" }, `${voor}${cel}.${i}`]) : [],
  );
const VAKKEN: Gereedschap = { soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) };
/** SI3: een klein etiketvak, dat ook in de maat klein past. */
const ETIKET = { soort: "etiketvak", venster: { b: 20, h: 10 }, rand: 3 } as const;

// ---- (1) de nieuwe basissen
export const MATRIX096_ASSEN = {
  maat: ["standaard", "klein", "groot"],
  basis: ["toren-dak", "toren-deksel", "ladetoren", "zwenk"],
  eerste: ["leeg", "inzet", "bak", "vakken", "eigen", "lade", "lades-4", "lades-8", "lades-12"],
  tweede: ["leeg", "inzet", "bak", "vakken", "eigen", "lade", "klep", "dekseltje"],
  vulling: ["geen", "ja"],
  voetjes: ["geen", "blokjes", "gekocht"],
  etiketvak: ["geen", "wand", "frontplaat"],
} as const;
export type Combinatie096 = { [K in keyof typeof MATRIX096_ASSEN]: (typeof MATRIX096_ASSEN)[K][number] };

/** Een combinatie die een regel verbiedt (het gereedschap weigert haar, zoals in de app), met de regel. */
export function verbodenRomp096(c: Combinatie096): string | undefined {
  // LO1, V627 (antwoord 2b bij STOP 2): geen losse frontplaat op een lade in de ladetoren. Daarmee kan de frontplaat (met
  // haar etiketvak) in geen enkele nieuwe basis meer; zij blijft in de reeks van de bestaande basissen (`verbodenDoos096`)
  if (c.etiketvak === "frontplaat" && c.basis === "ladetoren") return "LO1, V627: ladetorenFrontplaat";
  return verbodenRompVoor627(c);
}
/** De verboden keuzes zoals vóór V627: de reeks is daarmee gemaakt (`paarsgewijs096`), zodat elk ontwerp zijn nummer houdt. */
function verbodenRompVoor627(c: Combinatie096): string | undefined {
  const reeks = c.eerste.startsWith("lades-");
  if (reeks && c.basis !== "ladetoren") return "LO3: 4 of meer lades passen niet in een bak van een toren of een zwenkdoos (te laag)";
  if (c.vulling === "ja" && c.tweede !== "klep" && c.tweede !== "dekseltje") return "SI1: een vulling zit op een klep, een dekseltje of het deksel F van de basis bak";
  const toren = c.basis === "toren-dak" || c.basis === "toren-deksel";
  if (c.basis === "toren-dak" && (c.tweede === "klep" || c.tweede === "dekseltje")) return "TO2: torenKlepDak";
  if (toren && (c.eerste === "bak" || c.eerste === "eigen") && (c.basis === "toren-dak" || c.maat === "groot")) return "TO2: torenVrijeHoogte (onder het dak, of met 3 bakken onder een andere bak)";
  if (c.basis === "toren-dak" && (c.tweede === "inzet" || c.tweede === "bak" || c.tweede === "eigen")) return "TO2: torenVrijeHoogte (onder het dak)";
  if (toren && c.tweede === "lade") return "TO2: torenLadeLaag";
  if (c.etiketvak === "frontplaat" && toren) return "TO2: torenLadeGreep (geen frontplaat)";
  if (c.etiketvak === "frontplaat" && c.basis === "zwenk") return "ZN1, V567 (5): zwenkFrontplaat";
  if (c.etiketvak === "wand" && (toren || c.basis === "ladetoren")) return "SI3: etiketBedekt (voor elke wand ligt een ander deel)";
  if (c.etiketvak === "wand" && c.basis === "zwenk" && c.tweede === "lade") return "SI3: etiketPast (de lade heeft de hele buitenwand van de zwenkbak)";
  if (c.voetjes !== "geen" && c.basis !== "zwenk") return "SI2: geen voetjes onder een toren of een ladetoren";
  if (c.etiketvak === "frontplaat" && c.eerste !== "lade" && !reeks) return "SI3: zonder lade geen frontplaat";
  return undefined;
}
/**
 * LO1, V627: de reeks van vóór V627, met in de 18 ladetorens die een frontplaat met een etiketvak hadden die keuze weg
 * (`etiketvak` "geen"): elk ontwerp houdt zijn nummer en alle andere keuzes, en de ontwerpen van de toren en de zwenkdoos
 * blijven letterlijk gelijk. Elk paar dat nog kan, komt nog voor (de test in tests/h27-matrix-096.test.ts).
 */
export function paarsgewijs096(seed = SEED): Combinatie096[] {
  const reeks = paarsgewijsGeldig(MATRIX096_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 96, (c) => !verbodenRompVoor627(c as Combinatie096)) as Combinatie096[];
  return reeks.map((c) => (verbodenRomp096(c) ? { ...c, etiketvak: "geen" as const } : c));
}

const TOREN: Record<Variant, Record<string, number>> = { standaard: { Ab: 124, Db: 124, n: 2, hb: 62 }, klein: { Ab: 110, Db: 110, n: 2, hb: 55 }, groot: { Ab: 160, Db: 140, n: 3, hb: 80 } };
const DAK: Record<Variant, Record<string, number>> = { standaard: { Ab: 124, Db: 124, n: 2, H: 126 }, klein: { Ab: 110, Db: 110, n: 2, H: 122 }, groot: { Ab: 160, Db: 140, n: 3, H: 258 } };
const ROMP: Record<Variant, { Li: number; Wi: number; Hi: number }> = { standaard: { Li: 100, Wi: 80, Hi: 132 }, klein: { Li: 80, Wi: 64, Hi: 105 }, groot: { Li: 130, Wi: 104, Hi: 172 } };
const ZWENKMAAT: Record<Variant, Record<string, number>> = { standaard: { Li: 240, Wi: 150, Hi: 60 }, klein: { Li: 192, Wi: 120, Hi: 48 }, groot: { Li: 312, Wi: 195, Hi: 78 } };

export function maakCombinatie096(c: Combinatie096, naam: string): { o: Ontwerp; geweigerd: string[] } {
  const n = c.eerste.startsWith("lades-") ? Number(c.eerste.slice(6)) : 0;
  const lt = ROMP[c.maat];
  const basis =
    c.basis === "toren-dak" ? metMaat(voorbeeldRomp("toren"), DAK[c.maat])
    : c.basis === "toren-deksel" ? metMaat(voorbeeldRomp("torenDeksel"), TOREN[c.maat])
    : c.basis === "zwenk" ? metMaat(voorbeeldRomp("zwenk"), ZWENKMAAT[c.maat])
    : (() => {
        // de ladetoren van het voorbeeld zonder haar lades: de inhoud komt uit de assen; hoog genoeg voor n lades (LO3)
        const o = voorbeeldRomp("ladetoren");
        const leeg = structuredClone(voorbeeldRomp("toren").modulair!.ruimte);
        const { rompen: _r, ...m } = o.modulair!;
        void _r;
        return metMaat({ ...o, modulair: { ...m, ruimte: leeg } }, { ...lt, Hi: Math.max(lt.Hi, n * 28) });
      })();
  // TO2: het voorvoegsel van de tweede romp; de lade van een zwenkdoos zit in een buitenwand (ZN4: links of rechts)
  const twee = c.basis.startsWith("toren") ? (c.maat === "groot" ? "laag3~" : "laag2~") : c.basis === "zwenk" ? "zwenkLinks~" : "rompRechts~";
  const kant = c.basis === "zwenk" ? "rechts" : "voor";
  const vul = (wat: string, v: string, zij: "voor" | "links" | "rechts"): Stap096[] => {
    const cel = `${v}0.0.0`;
    switch (wat) {
      case "inzet": return [[{ soort: "inzet" }, cel]];
      case "bak": return [[{ soort: "bak" }, cel]];
      case "vakken": return [[VAKKEN, v]];
      case "eigen": return [["eigen", cel]];
      case "lade": return [[{ soort: "lade", kant: zij }, cel]];
      case "klep": return [[{ soort: "dek", dek: { soort: "klep" } }, cel]];
      case "dekseltje": return [[{ soort: "dek", dek: { soort: "los" } }, cel]];
      default: return [];
    }
  };
  const eersteStappen = n ? lades(n, "voor", "", "0.0", true) : vul(c.eerste, "", kant);
  const etiket: Stap096[] =
    c.etiketvak === "geen" ? []
    : c.etiketvak === "wand" ? [[{ ...ETIKET, kant: "links" }, `${twee}0.0.0`]]
    : [[{ soort: "frontplaat", aan: true }, "0.0.0"], [ETIKET, "0.0.0"]];
  const o = maak({ ...basis, naam }, [
    ...eersteStappen,
    ...vul(c.tweede, twee, c.basis === "zwenk" ? "links" : "voor"),
    ...(c.vulling === "ja" ? ([[{ soort: "vulling" }, `${twee}0.0.0`]] as Stap096[]) : []),
    ...etiket,
    ...(c.voetjes === "geen" ? [] : ([[{ soort: "voetjes", voetjes: { soort: c.voetjes } }, ""]] as Stap096[])),
  ]);
  return o;
}
export function matrix096Rompen(): Compositie096<Combinatie096>[] {
  return paarsgewijs096().map((c, i) => {
    const kaart = `modulair-vorm-${String(i + 1).padStart(3, "0")}`;
    const maakMet = () => maakCombinatie096(c, kaart);
    return { id: `${kaart}@${c.maat}`, kaart, variant: c.maat, combinatie: c, maak: () => maakMet().o, maakMet };
  });
}

// ---- (2) de bestaande basissen met de nieuwe functies
export const MATRIX096_DOOS_ASSEN = {
  maat: ["standaard", "klein", "groot"],
  basis: ["bak", "bak-deksel", "scharnier", "magneet"],
  lades: ["geen", "4", "8", "12"],
  kant: ["voor", "links"],
  vak2: ["leeg", "klep", "dekseltje", "inzet", "eigen"],
  vulling: ["geen", "ja"],
  voetjes: ["geen", "blokjes", "gekocht"],
  etiketvak: ["geen", "wand", "frontplaat"],
} as const;
export type Combinatie096Doos = { [K in keyof typeof MATRIX096_DOOS_ASSEN]: (typeof MATRIX096_DOOS_ASSEN)[K][number] };
export function verbodenDoos096(c: Combinatie096Doos): string | undefined {
  if (c.vulling === "ja" && c.basis !== "bak-deksel" && c.vak2 !== "klep" && c.vak2 !== "dekseltje") return "SI1: een vulling zit op een klep, een dekseltje of het deksel F van de basis bak";
  if (c.basis === "bak-deksel" && c.lades !== "geen") return "MR28: ladeDeksel (de bovenste lade reikt tot de rand, onder het deksel)";
  if (c.basis === "magneet" && c.kant === "voor" && c.lades !== "geen" && c.etiketvak === "frontplaat") return "FP1: frontplaatVoorklep";
  if (c.etiketvak === "frontplaat" && c.lades === "geen") return "SI3: zonder lade geen frontplaat";
  return undefined;
}
export function paarsgewijs096Doos(seed = SEED): Combinatie096Doos[] {
  return paarsgewijsGeldig(MATRIX096_DOOS_ASSEN as unknown as Record<string, readonly string[]>, seed * 1000 + 196, (c) => !verbodenDoos096(c as Combinatie096Doos)) as Combinatie096Doos[];
}
const DOOS: Record<Variant, { Li: number; Wi: number; Hi: number }> = { standaard: { Li: 240, Wi: 150, Hi: 100 }, klein: { Li: 192, Wi: 120, Hi: 80 }, groot: { Li: 320, Wi: 220, Hi: 120 } };
export function maakCombinatie096Doos(c: Combinatie096Doos, naam: string): { o: Ontwerp; geweigerd: string[] } {
  const n = c.lades === "geen" ? 0 : Number(c.lades);
  const m = DOOS[c.maat];
  const stappen: Stap096[] = [];
  if (c.basis === "scharnier" || c.basis === "magneet") stappen.push([{ soort: "basis", basis: c.basis }, ""]);
  if (c.basis === "bak-deksel") stappen.push([{ soort: "deksel", aan: true }, ""]);
  // LO3 (ladeKetting): de reeks heeft een hele wand: links en rechts naast elkaar, of (een reeks voor) voor en achter
  const voor = c.kant === "voor";
  const [V1, V2] = voor ? ["1.0", "0.0.0"] : ["0.0", "0.1.0"];
  stappen.push([{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", voor ? [1, 1] : [2]) }, ""], ...lades(n, c.kant, "", V1));
  if (c.vak2 === "klep") stappen.push([{ soort: "dek", dek: { soort: "klep", kant: "achter" } }, V2]);
  if (c.vak2 === "dekseltje") stappen.push([{ soort: "dek", dek: { soort: "los" } }, V2]);
  if (c.vak2 === "inzet") stappen.push([{ soort: "inzet" }, V2]);
  if (c.vak2 === "eigen") stappen.push(["eigen", V2]);
  if (c.vulling === "ja") stappen.push([{ soort: "vulling" }, c.basis === "bak-deksel" ? "" : V2]);
  if (c.etiketvak === "wand") stappen.push([{ ...ETIKET, kant: "rechts" }, V2]);
  if (c.etiketvak === "frontplaat") stappen.push([{ soort: "frontplaat", aan: true }, `${V1}.0`], [ETIKET, `${V1}.0`]);
  if (c.voetjes !== "geen") stappen.push([{ soort: "voetjes", voetjes: { soort: c.voetjes } }, ""]);
  return maak(basisdoos({ ...m, Hi: Math.max(m.Hi, n * 28) }, naam), stappen);
}
export function matrix096Dozen(): Compositie096<Combinatie096Doos>[] {
  return paarsgewijs096Doos().map((c, i) => {
    const kaart = `modulair-vormdoos-${String(i + 1).padStart(3, "0")}`;
    const maakMet = () => maakCombinatie096Doos(c, kaart);
    return { id: `${kaart}@${c.maat}`, kaart, variant: c.maat, combinatie: c, maak: () => maakMet().o, maakMet };
  });
}

// ---- (3) V630 (stap G; de antwoorden 5b en 6a bij STOP 2): de zwenkdoos met een lade in de wand aan de naad
/** Een vaste keuze (geen as van een paarsgewijze reeks: de reeksen hierboven houden zo hun nummers en hun hashes, G22). */
export type Keuze096 = { keuze: string };
const ZWENK_KEUZES: [string, Variant, Stap096[]][] = [
  // ZN1, V567 (2), V630: een lade met een lusje in de wand van de linker zwenkbak aan de naad, en een inzet in de doos
  ["naadlade-lusje", "standaard", [[{ soort: "lade", kant: "rechts" }, "zwenkLinks~0.0.0"], [{ soort: "inzet" }, "0.0.0"]]],
  // een lade met een halve maan in de wand van de rechter zwenkbak aan de naad, en een losse bak in de doos (6a)
  ["naadlade-maan", "klein", [[{ soort: "lade", kant: "links" }, "zwenkRechts~0.0.0"], [{ soort: "greep", greep: "halveMaan" }, "zwenkRechts~0.0.0"], [{ soort: "bak" }, "0.0.0"]]],
  // in beide bakken een lade door de naad, en drie vakken in de doos (niets dat opengaat: geen botsing)
  ["naadlade-beide", "groot", [[{ soort: "lade", kant: "rechts" }, "zwenkLinks~0.0.0"], [{ soort: "lade", kant: "links" }, "zwenkRechts~0.0.0"], [{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [3]) }, ""]]],
];
/** V630: `modulair-vormzwenk-NNN`: de zwenkdoos met een lade door de wand aan de naad (toegestaan; zonder botsing). */
export function matrix096Zwenk(): Compositie096<Keuze096>[] {
  return ZWENK_KEUZES.map(([keuze, maat, stappen], i) => {
    const kaart = `modulair-vormzwenk-${String(i + 1).padStart(3, "0")}`;
    const maakMet = () => maak({ ...metMaat(voorbeeldRomp("zwenk"), ZWENKMAAT[maat]), naam: kaart }, stappen);
    return { id: `${kaart}@${maat}`, kaart, variant: maat, combinatie: { keuze }, maak: () => maakMet().o, maakMet };
  });
}

// ---- (4) V633 (stap G; O-096-61, het antwoord 7b bij STOP 2): een klep onder de rand die naar een wand scharniert
const NIVEAU: Gereedschap = { soort: "niveau" };
const VAK_ERBIJ: Gereedschap = { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } };
const klepOnderRand = (voor: string, kant: "voor" | "links"): Stap096[] => [[NIVEAU, `${voor}0.0.0`], [VAK_ERBIJ, `${voor}0.0.0`], [{ soort: "dek", dek: { soort: "klep", kant } }, `${voor}0.0.0/0.0.0`]];
const KLEP_KEUZES: [string, () => Ontwerp, Stap096[]][] = [
  // TO2, V631, V633: in bak 2 van de toren met een deksel, naar de voorwand (zij gaat open tot rechtop)
  ["toren-klep-voor", () => metMaat(voorbeeldRomp("torenDeksel"), TOREN.standaard), klepOnderRand("laag2~", "voor")],
  // LO2, V631, V633: in de linker romp van de ladetoren, naar de linkerwand (zij gaat open tot 92°)
  ["ladetoren-klep-links", () => {
    const o = voorbeeldRomp("ladetoren");
    const { rompen: _r, ...m } = o.modulair!;
    void _r;
    return metMaat({ ...o, modulair: { ...m, ruimte: structuredClone(voorbeeldRomp("toren").modulair!.ruimte) } }, ROMP.standaard);
  }, klepOnderRand("", "links")],
];
/** V633: `modulair-vormklep-NNN`: de toren en de ladetoren met een klep onder de rand naar een wand (toegestaan; zij stopt vóór de wand). */
export function matrix096Klep(): Compositie096<Keuze096>[] {
  return KLEP_KEUZES.map(([keuze, basis, stappen], i) => {
    const kaart = `modulair-vormklep-${String(i + 1).padStart(3, "0")}`;
    const maakMet = () => maak({ ...basis(), naam: kaart }, stappen);
    return { id: `${kaart}@standaard`, kaart, variant: "standaard" as Variant, combinatie: { keuze }, maak: () => maakMet().o, maakMet };
  });
}

// ---- (5) V863 (0.9.7, T13; O-096-69 (2)): een etiketvak op een frontplaat in een romp
/**
 * V863: `modulair-vormfront-NNN`: het gereedschap weigert een frontplaat in elke romp (TO2, ZN1, V627). Een bestand van 0.9.6 van
 * vóór V627 heeft haar nog: twee lades per romp en op de bovenste lade rechts een frontplaat van 3 met een etiketvak (SI3). Het
 * ontwerp wordt gebouwd, met de melding `ladetoren-ladetorenFrontplaat`. Aan het eind van de groep: elk ouder nummer blijft.
 */
export function matrix096Front(): Compositie096<Keuze096>[] {
  const kaart = "modulair-vormfront-001";
  const { soort: _s, ...etiket } = ETIKET;
  void _s;
  const maakMet = () => ({ o: { ...ladetoren(reeks(2, 60), reeks(2, 60, {}, { frontplaat: { dikte: 3 }, etiketvak: etiket })), naam: kaart }, geweigerd: [] as string[] });
  return [{ id: `${kaart}@standaard`, kaart, variant: "standaard", combinatie: { keuze: "ladetoren-frontplaat-etiket" }, maak: () => maakMet().o, maakMet }];
}

/** MT53, V612: de hele groep van 0.9.6 (en V863 aan het eind). */
export function matrix096Vormen(): Compositie096<Combinatie096 | Combinatie096Doos | Keuze096>[] {
  return [...matrix096Rompen(), ...matrix096Dozen(), ...matrix096Zwenk(), ...matrix096Klep(), ...matrix096Front()];
}
