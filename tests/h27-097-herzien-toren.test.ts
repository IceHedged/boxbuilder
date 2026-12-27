// Ronde 0.9.7, stap C2 (HZ1, HZ2; V772 … V774): de Bakkentoren (en D5) in de lijst HERZIEN. De handleiding gebruikt de
// recepten van de basis toren: de lus vastlijmen met de helften open (BC2b), het vel op DD met de lijmkant op het karton
// (O-096-46), "Zet de schotten in de bak" (O-096-32), en elk vouwbeeld heeft zelf zicht (BC2c, O-097-1). Geen maat verandert.
import { describe, expect, it } from "vitest";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { fixture08 } from "./helpers/kaarten-08";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { bc2b, bc2c } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { inHelften, inLagen } from "../src/boxbuilder/kern/modulair/romp-los";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const toren = () => nieuwOntwerpVan("bakkentoren", "nl", undefined, "Bakkentoren");
const model = (o: Ontwerp, camera = true): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o), camera ? {} : { camera: false }).model;
const stap = (m: Beeldmodel, id: string): Beeld[] => m.stappen.find((s) => s.id === id)!.beelden;

// W1: de modellen één keer, buiten de tijd van de tests
const STANDAARD = model(toren());
const metDak = (Ab: number, Db: number): Beeldmodel => {
  const o = toren();
  o.parameters.Ab = { ...o.parameters.Ab!, waarde: Ab };
  o.parameters.Db = { ...o.parameters.Db!, waarde: Db };
  return model(vulBekleding(o), false);
};
const DAK: [string, Beeldmodel][] = [["124 × 124", metDak(124, 124)], ["160 × 140", metDak(160, 140)]];
const metSchotten = (): Ontwerp => {
  const o = toren();
  o.segmenten = { laag2: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] } } } as Ontwerp["segmenten"];
  return vulBekleding(o);
};
const HOOG = ((): Beeldmodel => {
  const o = toren();
  o.parameters.n = { ...o.parameters.n!, waarde: 8 };
  o.parameters.H = { ...o.parameters.H!, waarde: 300 };
  return model(vulBekleding(o));
})();
const SCHOTTEN = model(metSchotten(), false);
const SCHOTTEN_OUD = zonderHerzien("bakkentoren", () => model(metSchotten(), false));
const DRIE = model(fixture08("bakkentoren-3-lagen-bak1-sier2"), false);

describe("HZ1: de Bakkentoren krijgt de recepten van de toren met twee helften (V772)", () => {
  it("inHelften: de basis toren en de herziene Bakkentoren; inLagen blijft de modulaire toren", () => {
    expect(HERZIEN).toContain("bakkentoren");
    expect([inHelften(toren()), inLagen(toren())]).toEqual([true, false]);
    expect(inHelften(nieuwOntwerpVan("o1", "nl", undefined, "x"))).toBe(false);
  });
  it("de lus vastlijmen: de helften staan open, geen deel is doorzichtig en de uiteinden zijn te zien (BC2b)", () => {
    const m = STANDAARD;
    const c = stap(m, "helftA.sluiting").find((b) => b.zin.sleutel === "beeld.lusVast")!;
    expect(c.delen.some((d) => d.geest)).toBe(false);
    // open: de wand met de lus (WB1) is gedraaid ten opzichte van het beeld ervoor (dicht)
    const dicht = stap(m, "helftA.sluiting").find((b) => b.zin.sleutel === "beeld.lusDoor")!;
    const wand = (b: Beeld) => b.delen.find((d) => d.blok.id === "WB1")!.blok;
    expect(wand(c).vorm).toBeDefined();
    expect(wand(c).vorm).not.toEqual(wand(dicht).vorm);
    expect(bc2b(m).filter((f) => f.startsWith(`beeld ${m.stappen.find((s) => s.id === "helftA.sluiting")!.nummer}`))).toEqual([]);
  });
  it("een hoge toren (n = 8, H = 300): helft A houdt haar camera, met WL, WK en DD in zicht (KC-L1; V675)", () => {
    const skelet = stap(HOOG, "helftA.skelet");
    expect(skelet.map((b) => b.camera)).toEqual(Array(5).fill("boven-voor-links"));
  });
  it("schotten in een bak: de lijm op de bodem en de wand en het kwastje, zoals de tekst van de stap zegt (KC-L3; N39)", () => {
    const b = SCHOTTEN.stappen.find((s) => /^samen\.schottenPlaatsen/.test(s.id))!.beelden[0]!;
    expect(b.symbolen.map((s) => s.soort)).toContain("lijm");
    const op = b.lijm.map((l) => b.delen.find((d) => d.blok.id === l.blok)!.blok.code);
    expect([...new Set(op)].sort()).toEqual(["A", "B"]);
  });
  it("O-097-1: geen beeld van de Bakkentoren leunt op een vreemd beeld van achter (BC2c); de omslag op DD in één beeld (V773)", () => {
    const m = STANDAARD;
    expect(bc2c(m)).toEqual([]);
    // de laatste vouw (vel P5, de omslagen op DD): één beeld, van de kant waar de omslag ligt, en geen tweede van achter
    const om = stap(m, "helftB.buiten:helftB.buiten").at(-1)!;
    expect(om.zin.sleutel).toBe("beeld.vouwBinnen");
    expect(om.vanAchter).toBeUndefined();
    expect(om.delen.some((d) => d.geest)).toBe(false);
  });
  it("O-096-32: schotten in bak 2: 'Zet … in …', niet 'Lijm bak 2 in helft B' (V588)", () => {
    const zinnen = (m: Beeldmodel) => m.stappen.filter((s) => /^samen\.schottenPlaatsen/.test(s.id)).flatMap((s) => s.beelden.map((b) => b.zin.sleutel));
    expect(zinnen(SCHOTTEN).length).toBeGreaterThan(0);
    expect(zinnen(SCHOTTEN).filter((s) => s === "beeld.laagIn" || s === "beeld.laagInHoog")).toEqual([]);
    expect(zinnen(SCHOTTEN).some((s) => s.startsWith("beeld.inzet"))).toBe(true);
    expect(zinnen(SCHOTTEN_OUD).some((s) => s.startsWith("beeld.laagIn"))).toBe(true);
  });
  it.each(DAK)("O-096-46: met dak, %s: het binnenvel van DD ligt in elke helft met de lijmkant op het karton: boven op de plaat", (_naam, m) => {
    for (const h of ["helftA", "helftB"]) {
      const b = stap(m, `${h}.binnen:${h}.binnen`).at(-1)!;
      expect(b.zin.sleutel, h).toBe("beeld.velOpPlaat");
      const vel = b.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[1]));
      expect(vel, h).toHaveLength(3);
      const plaat = b.delen.map((d) => d.blok).filter((z) => (h === "helftA" ? /^DA/ : /^DB/).test(z.id)).sort((x, y) => x.min[1] - y.min[1])[0]!;
      expect(Math.abs(Math.min(...vel) - plaat.max[1]), h).toBeLessThan(0.3);
    }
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
