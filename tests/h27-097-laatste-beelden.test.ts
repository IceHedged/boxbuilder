// Ronde 0.9.7, stap D: de laatste beeldfouten zonder keuze van de gebruiker (O-097-17, -31, -34 … -37). Elke test rekent het
// beeldmodel na. De modellen worden buiten de tests gemaakt (W1).
import { describe, expect, it } from "vitest";
import { bc3x } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { matPunt } from "../src/boxbuilder/kern/ruimte";
import { composities, matrix094VrijeVorm, matrix095Lades, schaal } from "./helpers/composities";
import { matrix } from "../scripts/analyse-matrix";

type Uit = { o: Ontwerp; r: TemplateResultaat; m: Beeldmodel };
const lijst = [...composities(), ...matrix094VrijeVorm(), ...matrix095Lades()];
const maak = (id: string, w: { x?: number; t?: number; p?: Record<string, number> } = {}): Uit => {
  let n = structuredClone((lijst.find((c) => c.id === id) ?? matrix().find((c) => c.id === id))!.maak());
  if (w.x) n = schaal(n, w.x);
  for (const [k, v] of Object.entries(w.p ?? {})) n.parameters[k] = { waarde: v, bron: "gebruiker", status: "vastgezet" };
  if (w.t) n = { ...n, instellingen: { ...n.instellingen, t: w.t } };
  const o = w.t || w.p ? vulBekleding(n) : n;
  const r = berekenTemplate(o);
  return { o, r, m: maakBeeldmodel(o, r).model };
};
const beelden = (u: Uit): Beeld[] => u.m.stappen.flatMap((s) => s.beelden);
const met = (u: Uit, sleutel: string) => beelden(u).filter((b) => b.zin.sleutel === sleutel);

const O5_DUN = maak("o5@standaard", { t: 1.5 });
const O5 = maak("o5@klein");
const CHITSU = maak("chitsu-A@standaard", { p: { T: 8 } });

describe("BR5, V850: een schuine hoekflap die het karton alleen met haar vouwlijn raakt", () => {
  it("Ladekast met karton 1,5: geen papier door karton (4d; op 7f9ff2fd 0)", () => {
    expect(bc3x(O5_DUN.m)).toEqual([]);
  });
});

describe("KH5a, V856: een laag afgesneden wand houdt de nummering van zijn zijvlakken", () => {
  it("O5: het afgesneden stuk van een gedraaid blok heeft de draaiing en de maten van wat er te zien is", () => {
    const af = O5.m.stappen.flatMap((x) => {
      const heel = new Set(x.beelden.flatMap((b) => b.delen.filter((d) => !d.doorsnede && d.blok.vorm).map((d) => d.blok.id)));
      return x.beelden.flatMap((b) => b.delen.filter((d) => d.doorsnede && heel.has(d.blok.id)));
    });
    expect(af.length).toBeGreaterThan(0);
    for (const { blok } of af) {
      expect(blok.vorm, blok.id).toBeDefined();
      const [p, q] = [matPunt(blok.vorm!.matrix, blok.vorm!.min), matPunt(blok.vorm!.matrix, blok.vorm!.max)];
      for (const i of [0, 1, 2] as const) {
        expect(Math.min(p[i], q[i])).toBeCloseTo(blok.min[i], 4);
        expect(Math.max(p[i], q[i])).toBeCloseTo(blok.max[i], 4);
      }
    }
  });
});

describe("H14, BT8, V861: de maat van de spleet staat tussen twee buren", () => {
  it("Chitsu A bij een boekdikte van 8: geen maat over de smalle wand S1 heen (was 19)", () => {
    const b = met(CHITSU, "beeld.platenOpVel")[0]!;
    expect(b.maten.filter((m) => m.naam === "j").map((m) => m.waarde)).toEqual([3, 3, 3, 3]);
  });
});
