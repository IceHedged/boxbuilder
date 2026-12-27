// Het zware deel van h27-097-herzien-toren.test.ts (de uitleg bij de regels staat daar). STOP 2, vraag 1 (0.9.7, stap F, W1, V906):
// deze tests zijn ongewijzigd hierheen verplaatst; zij duren meer dan 1 s of delen een voorbereiding van meer dan 1 s.
// Draait met ZWAAR=1 (`npm run test:zwaar:boxbuilder`), ook in GitHub.
import { describe, expect, it } from "vitest";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bc2b, bc2c } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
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

describe("HZ1: de Bakkentoren krijgt de recepten van de toren met twee helften (V772)", () => {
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
