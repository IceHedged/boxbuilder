// Ronde 0.9.7, stap C2, ronde 2: de herstellen na de lezers van de pakketten T9a en T9b, en de fouten uit de combinatie met ronde 1.
// Elke test rekent het beeldmodel na bij karton van 1,5, 2 en 4 mm. De modellen worden buiten de tests gemaakt (W1).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bc2 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { composities, matrix087Magneet, matrix095Lades, matrix095Vierkant, modulaireVoorbeelden } from "./helpers/composities";

const DIKTES = [1.5, 2, 4];
type Uit = { o: Ontwerp; r: TemplateResultaat; m: Beeldmodel };
const maak = (o0: Ontwerp, t: number, camera = false): Uit => {
  const n = { ...o0, instellingen: { ...o0.instellingen, t } } as Ontwerp;
  const o = vulBekleding(n, berekenTemplate(n));
  const r = berekenTemplate(o);
  return { o, r, m: maakBeeldmodel(o, r, camera ? {} : { camera: false }).model };
};
const perDikte = (o: () => Ontwerp, camera = false, diktes = DIKTES) => new Map(diktes.map((t) => [t, maak(o(), t, camera)]));
const lijst = [...composities(), ...modulaireVoorbeelden(), ...matrix095Lades(), ...matrix095Vierkant(), ...matrix087Magneet()];
const uitLijst = (id: string) => () => lijst.find((c) => c.id === id)!.maak();

// W1 (0.9.7, V906): t = 2 hier als snelle test; 1,5, 3 en 4 in h27-097-t9-drie-diktes.zwaar.test.ts
const ZWENK = perDikte(() => voorbeeldRomp("zwenk"), false, [2]);

const alle = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);
const met = (u: Uit, re: RegExp): Beeld[] => alle(u.m).filter((b) => re.test(b.zin.sleutel));

describe("V788 (O-096-83 (1); HL6, ZN2): het vel om een arm, ook bij dik karton", () => {
  it.each([2])("t = %s: een lange zijde, de andere, dan de korte; 1, 1 en 4 vouwen", (t) => {
    const b = met(ZWENK.get(t)!, /^beeld\.omslag(LangEen|LangAnder|Kort)$/).slice(0, 3);
    expect(b.map((x) => x.zin.sleutel)).toEqual(["beeld.omslagLangEen", "beeld.omslagLangAnder", "beeld.omslagKort"]);
    // (gemeten bij 3 en 4 mm: hier stond 1, 2 en 3: de strook van een lange zijde was het basispaneel)
    expect(b.map((x) => x.vouwen!.length)).toEqual([1, 1, 4]);
  });
});

describe("O-097-9 (MR20, V812): platte lussen staan achteraan in de lijst", () => {
  const DRIE = perDikte(uitLijst("modulair-drie-niveaus@standaard"), true);
  it.each(DIKTES)("t = %s (V781): een lage steun tegen een hoge: één wrijfpijl per paar, en de twee maten op twee lijnen (BC39)", (t) => {
    const m = DRIE.get(t)!.m;
    const b = alle(m).find((x) => /^beeld\.steunAanMeer/.test(x.zin.sleutel))!;
    expect(b.pijlen.filter((p) => p.soort === "zigzag")).toHaveLength(2);
    const [h1, h2] = b.maten.filter((x) => x.naam === "h");
    expect(Math.hypot(h1!.van[0] - h2!.van[0], h1!.van[2] - h2!.van[2])).toBeGreaterThan(8);
  });
  it.each(DIKTES)("t = %s: na de eerste platte lus komt geen ander karton (anders valt een oranje rand half weg)", (t) => {
    let n = 0;
    for (const b of alle(DRIE.get(t)!.m)) {
      const i = b.delen.findIndex((d) => d.blok.id.endsWith(":plat"));
      if (i < 0) continue;
      n++;
      expect(b.delen.slice(i).filter((d) => d.blok.materiaal === "karton").map((d) => d.blok.id), b.id).toEqual([]);
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe("V789 (O-3, BC2): het hele vel is alleen actiedeel als het te zien is", () => {
  const DEK = perDikte(() => voorbeeld("dekDeurWand"), true);
  it.each(DIKTES)("t = %s: 'Leg vel … op DE1' haalt 60 % zicht", (t) => {
    const m = DEK.get(t)!.m;
    const s = m.stappen.filter((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.velOpPlaat"));
    expect(s.length).toBeGreaterThan(0);
    expect(bc2({ ...m, stappen: s } as Beeldmodel)).toEqual([]);
  });
});
