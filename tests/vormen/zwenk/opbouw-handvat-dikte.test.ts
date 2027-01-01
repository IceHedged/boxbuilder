// 27.35 MO3, MO1 (0.9.12): de dikte van het handvatschot (2 lagen, 2t) in de vakken ernaast. De rijen aan weerszijden
// zijn elk t ÷ 2 smaller: een module in zo'n vak steekt niet door het schot, elk blok van het handvat heeft een plaat en
// het schotpapier past. Alle modules in elke romp: opbouw-voorbeelden.zwaar.test.ts (MO1).
import { describe, expect, it } from "vitest";
import { schotRechthoeken } from "../../../src/boxbuilder/teken/vakdiagram";
import { vakMaten, vakRechthoeken } from "../../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { metHandvatDikte } from "../../../src/boxbuilder/kern/modulair/module/handvat";
import { metRompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import type { Ontwerp, Vakindeling } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { doos6Kaal, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { blokkenZonderPlaat } from "../../helpers/matrix-opbouw";
import { HANDVAT_RUIMTE, metMiddenbak } from "../../helpers/zwenk-modules";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x;
const doe = (o: Ontwerp, g: object, pad: string): Ontwerp => {
  const x = pasToe(o, g as Gereedschap, pad);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const D6 = metRompRuimte(doos6Kaal(), "r1", HANDVAT_RUIMTE);
const T = 2;
const TS = 2.4;

describe("MO3: een dikker doorlopend schot in de vakindeling (`schotDikker`)", () => {
  const vi: Vakindeling = HANDVAT_RUIMTE.vakindeling;
  const netto = { lengte: 60, breedte: 150 };
  it("de rijen aan weerszijden zijn elk t ÷ 2 smaller; de vakken in de rij veranderen niet", () => {
    const gewoon = vakMaten(vi, netto, TS);
    const dik = vakMaten(metHandvatDikte(HANDVAT_RUIMTE, T).vakindeling, netto, TS);
    expect(gewoon.rijen.map((r) => r.maat)).toEqual([28.8, 28.8]);
    expect(dik.rijen.map((r) => r.maat)).toEqual([27.8, 27.8]);
    expect(dik.rijen.map((r) => r.dikker)).toEqual([2, undefined]);
    expect(dik.rijen.map((r) => r.vakken)).toEqual(gewoon.rijen.map((r) => r.vakken));
    // een gewone indeling heeft het veld niet (de uitvoer van elke andere doos blijft gelijk)
    expect(gewoon.rijen.every((r) => !("dikker" in r))).toBe(true);
  });
  it("de vakken van de tweede rij beginnen na het dikke schot; het schot in het vakdiagram is ts + t breed", () => {
    const dik = vakMaten(metHandvatDikte(HANDVAT_RUIMTE, T).vakindeling, netto, TS);
    const rh = vakRechthoeken(dik);
    expect(rh.filter((v) => v.rij === 0).map((v) => [v.x, v.b])).toEqual([[0, 27.8], [0, 27.8]]);
    for (const v of rh.filter((q) => q.rij === 1)) {
      expect(v.x).toBeCloseTo(27.8 + TS + T, 9);
      expect(v.x + v.b).toBeCloseTo(60, 9);
    }
    const schot = schotRechthoeken(dik).find((s) => s.greep.soort === "rij")!;
    expect([schot.x, schot.b]).toEqual([27.8, TS + T]);
  });
  it("alleen het schot met het handvat, alleen bij doorlopend; zonder handvat: de ruimte zelf", () => {
    const { handvat: _h, ...zonder } = HANDVAT_RUIMTE;
    void _h;
    expect(metHandvatDikte(zonder, T)).toBe(zonder);
    const kruis = { ...HANDVAT_RUIMTE, vakindeling: { ...vi, methode: "kruis" as const } };
    expect(metHandvatDikte(kruis, T)).toBe(kruis);
    const mis = { ...HANDVAT_RUIMTE, handvat: { schot: 1 } };
    expect(metHandvatDikte(mis, T)).toBe(mis);
    // bij kruis telt het veld niet mee
    const rijen = vi.rijen.map((r, i) => (i === 0 ? { ...r, schotDikker: T } : r));
    expect(vakMaten({ ...vi, methode: "kruis", rijen }, netto, TS).rijen.map((r) => r.maat)).toEqual([28.8, 28.8]);
    // het veld na de laatste rij telt niet mee (daar staat geen schot)
    expect(vakMaten({ ...vi, rijen: vi.rijen.map((r, i) => (i === 1 ? { ...r, schotDikker: T } : r)) }, netto, TS).rijen.map((r) => r.maat)).toEqual([28.8, 28.8]);
  });
});

describe("MO1, MO3: een module in een vak naast het handvatschot (doos 6, de middenbak)", () => {
  for (const [naam, g] of [["niveau", { soort: "niveau" }], ["plateau", { soort: "plateau" }], ["lade links", { soort: "lade", kant: "links" }]] as const) {
    it(`${naam}: geen blok door het handvatschot (INV1); elk kartonblok heeft een plaat`, () => {
      const r = berekenTemplate(doe(D6, g, "r1~0.0.0"));
      expect(invarianten(r).map((f) => `${f.code} ${f.fout}`)).toEqual([]);
      expect(blokkenZonderPlaat(r)).toEqual([]);
      // het beklede handvatschot staat van −(t + p) tot t + p; ander karton van de middenbak blijft daarbuiten
      const hv = r.blokken.filter((b) => b.id.startsWith("r1~HV"));
      expect(hv.length).toBeGreaterThan(0);
      const top = Math.max(...hv.map((b) => b.max[1]));
      const erin = r.blokken.filter((b) => b.id.startsWith("r1~") && !b.id.startsWith("r1~HV") && b.materiaal === "karton" && b.groep !== "bak" && b.min[0] < 2.2 - 1e-6 && b.max[0] > -2.2 + 1e-6 && b.min[1] < top);
      expect(erin.map((b) => b.id)).toEqual([]);
    });
  }
  it("het papier past: het vel van het handvatschot om beide lagen, de korte schotten met hun kortere vel", () => {
    const r = berekenTemplate(doe(D6, { soort: "niveau" }, "r1~0.0.0"));
    const vlak = r.bekleding.find((v) => v.id === "r1~schotten")!;
    const hv = r.blokken.filter((b) => b.id.startsWith("r1~HV"));
    const plaat = r.karton.find((k) => k.code === "HVZM")!;
    // elk blok van het handvat hoort bij het vlak van de schotten
    expect(hv.filter((b) => !vlak.blokken.some((x) => x.id === b.id)).map((b) => b.id)).toEqual([]);
    // H11.2: (L + 2 × 8) × (2H + 2t), de bovenrand 2t
    expect(vlak.extra!.schotten!.find((s) => s.code === "HVZM")).toMatchObject({ code: "HVZM", lengte: plaat.lengte + 16, breedte: 2 * plaat.breedte + 2 * T, aantal: 1, rand: 2 * T });
    // elk kort schot heeft een vel van zijn lengte + 2 × 8
    for (const k of r.karton.filter((x) => x.code === "SKZM")) expect(vlak.extra!.schotten!.some((s) => s.code === "SKZM" && s.lengte === k.lengte + 16 && s.aantal === k.aantal)).toBe(true);
    expect(r.karton.filter((k) => k.code === "SKZM").map((k) => k.lengte)).toEqual([25.5]);
  });
  it("een handvat dat niet gebouwd wordt (een bak smaller dan 50): de vakken houden hun gewone maat", () => {
    const smal = metRompRuimte(metMaten({ Li: 300, Wi: 45, Hi: 60, hb: 60 }, metMiddenbak()), "r1", HANDVAT_RUIMTE);
    const { handvat: _h, ...zonder } = HANDVAT_RUIMTE;
    void _h;
    const r = berekenTemplate(smal);
    const kaal = berekenTemplate(metRompRuimte(smal, "r1", zonder));
    expect(r.karton.some((k) => k.code.startsWith("HV"))).toBe(false);
    expect(r.karton).toEqual(kaal.karton);
  });
});
