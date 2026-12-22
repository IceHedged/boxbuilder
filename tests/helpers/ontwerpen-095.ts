// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap E: kleine nieuwe ontwerpen voor elke functie van 27.29 (LR
// ruimte in een lade, FP frontplaat, LN lade in een losse bak, LK lades boven elkaar) en combinaties. Eén lijst voor de
// beeldcontroles en de volgorde van de recepten (tests/h27-095-handleiding*.test.ts).
import { gelijkeIndeling } from "../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { isWeigering, pasToe, type Gereedschap } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp, Parameter } from "../../src/boxbuilder/kern/ontwerp";
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";

const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
const zet = (o: Ontwerp, lijst: [Record<string, unknown>, string][]): Ontwerp =>
  lijst.reduce((x, [g, pad]) => {
    const n = pasToe(x, gr(g), pad);
    if (isWeigering(n)) throw new Error(`${String(g.soort)} op ${pad}: ${n.reden}`);
    return n;
  }, o);
const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });

const NIVEAU = { soort: "niveau" };
const BAK = { soort: "bak" };
const FRONTPLAAT = { soort: "frontplaat" };
const lade = (kant: string) => ({ soort: "lade", kant });
const hoogte = (waarde: number) => ({ soort: "hoogte", waarde });

/** LK1: de doos van het voorbeeld (binnen 160 × 123 × 132), één vak, n lades aan de kant `kant` op de onderste niveaus. */
export const lkDoos = (n: 2 | 3, kant: string, maat: [number, number, number] = [160, 123, 132]): Ontwerp => {
  const leeg = voorbeeld("leeg", "nl");
  const basis: Ontwerp = { ...leeg, parameters: { ...leeg.parameters, Li: par(maat[0]), Wi: par(maat[1]), Hi: par(maat[2]) } };
  const niveaus: [Record<string, unknown>, string][] =
    n === 3 ? [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"], [hoogte(44), "0.0.0"], [hoogte(44), "0.0.1"]] : [[NIVEAU, "0.0.0"]];
  const paden = n === 3 ? ["0.0.0", "0.0.1", "0.0.2"] : ["0.0.0", "0.0.1"];
  return zet(basis, [...niveaus, ...paden.map((p): [Record<string, unknown>, string] => [lade(kant), p])]);
};

/** De ontwerpen van 0.9.5, elk met papier op elk vlak (H16.2, zoals de Studio). */
export const nieuweOntwerpen095 = (): [string, Ontwerp][] => {
  const sier = voorbeeld("sieradendoos", "nl");
  const naai = voorbeeld("naaidoos", "nl");
  const LP = "0.0.1/0.0.0";
  const naaiLade = zet(naai, [[NIVEAU, LP], [lade("rechts"), LP]]);
  const naaiHoog = zet(naai, [[NIVEAU, LP], [hoogte(28), LP], [lade("rechts"), LP]]);
  const lijst: [string, Ontwerp][] = [
    // LR: een bakje in de lade; twee niveaus met een bakje op niveau 2 (het niveau van de doos op 50); twee vakken
    ["ruimte bakje", zet(sier, [[BAK, "0.0.0/0.0.0"]])],
    ["ruimte twee niveaus", zet(sier, [[hoogte(50), "0.0.0"], [NIVEAU, "0.0.0/0.0.0"], [BAK, "0.0.0/0.0.1"]])],
    // LR2, V448: de lade te laag voor haar bakje (H = 20): de melding ladeInhoud; de handleiding blijft heel
    ["ruimte te laag", zet(sier, [[hoogte(24.5), "0.0.0"], [BAK, "0.0.0/0.0.0"]])],
    ["ruimte twee vakken", zet(sier, [[BAK, "0.0.0/0.0.0"], [{ soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0"], [BAK, "0.0.0/0.1.0"]])],
    // FP: met een lusje (de standaard van de Sieradendoos), met een knop, met een eigen dikte
    ["frontplaat lusje", zet(sier, [[FRONTPLAAT, "0.0.0"]])],
    ["frontplaat knop", zet(sier, [[{ soort: "greep", greep: "knop" }, "0.0.0"], [FRONTPLAAT, "0.0.0"]])],
    ["frontplaat dikte 1,5", zet(sier, [[{ soort: "frontplaat", dikte: 1.5 }, "0.0.0"]])],
    ["frontplaat dikte 4 knop", zet(sier, [[{ soort: "greep", greep: "knop" }, "0.0.0"], [{ soort: "frontplaat", dikte: 4 }, "0.0.0"]])],
    // LN: de Naaidoos, een lade rechts in de bak van vak 1; ook met een bakje in de lade (LR1 in LN1, V473)
    ["lade in een bak", naaiLade],
    ["lade in een bak met een ruimte", zet(naaiHoog, [[BAK, `${LP}/0.0.0`]])],
    // LN1, V96: de lade op niveau 2 van de bak (een volle opening boven de onderrand), zonder eigen dikte
    ["lade in een bak niveau 2", zet({ ...naai, parameters: { ...naai.parameters, Hi: par(160) } }, [[NIVEAU, LP], [NIVEAU, LP], [hoogte(25), LP], [hoogte(30), "0.0.1/0.0.1"], [lade("rechts"), "0.0.1/0.0.1"]])],
    // LN1, 27.23: de bak met een eigen dikte (1,5) en de lade op niveau 2 (een volle opening boven de onderrand, V96)
    ["lade in een bak dikte 1,5", zet({ ...naai, parameters: { ...naai.parameters, Hi: par(160) } }, [[NIVEAU, LP], [NIVEAU, LP], [hoogte(25), LP], [hoogte(30), "0.0.1/0.0.1"], [{ soort: "dikte", doel: "module", waarde: 1.5 }, "0.0.1"], [lade("rechts"), "0.0.1/0.0.1"]])],
    // LK: 2 en 3 lades voor, links, rechts en achter
    ["lk 2 voor", lkDoos(2, "voor")],
    ["lk 3 voor", lkDoos(3, "voor")],
    ["lk 2 links", lkDoos(2, "links")],
    ["lk 3 rechts", lkDoos(3, "rechts")],
    ["lk 2 achter", lkDoos(2, "achter")],
    ["lk 3 achter", lkDoos(3, "achter")],
    // de maat "standaard" van de matrix (240 × 150 × 100): V276 (BC41 in "bak buiten bekleden") en BC2b bij het lusje achter
    ["lk 2 rechts standaard", lkDoos(2, "rechts", [240, 150, 100])],
    ["lk 2 achter standaard", lkDoos(2, "achter", [240, 150, 100])],
    ["lk 2 links standaard", lkDoos(2, "links", [240, 150, 100])],
    ["lk 2 voor standaard", lkDoos(2, "voor", [240, 150, 100])],
    // combinaties: een frontplaat op een LK-groep; een bakje in een lade met een frontplaat
    ["lk 3 voor frontplaat", zet(lkDoos(3, "voor"), [[FRONTPLAAT, "0.0.0"], [FRONTPLAAT, "0.0.1"], [FRONTPLAAT, "0.0.2"]])],
    ["frontplaat ruimte bakje", zet(sier, [[FRONTPLAAT, "0.0.0"], [BAK, "0.0.0/0.0.0"]])],
  ];
  return lijst.map(([n, o]) => [n, vulBekleding(o)]);
};
