// Ronde 0.9.7, stap C2 (HZ1, HZ2; V772 … V774): de Bakkentoren (en D5) in de lijst HERZIEN. De handleiding gebruikt de
// recepten van de basis toren: de lus vastlijmen met de helften open (BC2b), het vel op DD met de lijmkant op het karton
// (O-096-46), "Zet de schotten in de bak" (O-096-32), en elk vouwbeeld heeft zelf zicht (BC2c, O-097-1). Geen maat verandert.
import { describe, expect, it } from "vitest";
import { fixture08 } from "./helpers/kaarten-08";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { inHelften, inLagen } from "../src/boxbuilder/kern/modulair/romp-los";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const toren = () => nieuwOntwerpVan("bakkentoren", "nl", undefined, "Bakkentoren");
const model = (o: Ontwerp, camera = true): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o), camera ? {} : { camera: false }).model;

// W1: de modellen één keer, buiten de tijd van de tests
const metSchotten = (): Ontwerp => {
  const o = toren();
  o.segmenten = { laag2: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] } } } as Ontwerp["segmenten"];
  return vulBekleding(o);
};
const SCHOTTEN = model(metSchotten(), false);
const DRIE = model(fixture08("bakkentoren-3-lagen-bak1-sier2"), false);

describe("HZ1: de Bakkentoren krijgt de recepten van de toren met twee helften (V772)", () => {
  it("inHelften: de basis toren en de herziene Bakkentoren; inLagen blijft de modulaire toren", () => {
    expect(HERZIEN).toContain("bakkentoren");
    expect([inHelften(toren()), inLagen(toren())]).toEqual([true, false]);
    expect(inHelften(nieuwOntwerpVan("o1", "nl", undefined, "x"))).toBe(false);
  });
  it("schotten in een bak: de lijm op de bodem en de wand en het kwastje, zoals de tekst van de stap zegt (KC-L3; N39)", () => {
    const b = SCHOTTEN.stappen.find((s) => /^samen\.schottenPlaatsen/.test(s.id))!.beelden[0]!;
    expect(b.symbolen.map((s) => s.soort)).toContain("lijm");
    const op = b.lijm.map((l) => b.delen.find((d) => d.blok.id === l.blok)!.blok.code);
    expect([...new Set(op)].sort()).toEqual(["A", "B"]);
  });
});

describe("O-097-11 (V774): gelijke bakken in één stap: de vellen van al die bakken", () => {
  it("drie bakken, bak 1 binnen ander papier: bak 2 en 3 samen: P8, P9 buiten en P11, P12 binnen", () => {
    const m = DRIE;
    const codes = (id: string) => m.stappen.find((s) => s.id === id)!.nodig.papier.map((p) => p.codes);
    expect(codes("bak2.buiten:bak2.buiten")).toEqual([["P8", "P9"]]);
    expect(codes("bak2.binnen:bak2.binnen")).toEqual([["P11", "P12"]]);
    expect(codes("bak.buiten:bak1.buiten")).toEqual([["P7"]]);
  });
});
