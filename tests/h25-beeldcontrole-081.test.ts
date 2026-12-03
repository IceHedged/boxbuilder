// Plan 0.8.1, P0 (H25.10, N48: BC2b, BC3x, BC17–BC29): elke nieuwe controle vindt een gemaakte fout en laat een goed
// beeld door. Kleine beelden van losse dozen; snel (W1 van CLAUDE.md).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BC_EXTRA, bc19, bc30, bc31, bc17, bc18, bc2, bc20, bc21, bc22, bc23, bc25, bc27, bc29, bc2b, bc3, bc32, bc33, bc3x, oppervlakInBlok, type VastGegevens } from "../src/boxbuilder/kern/instructie/controle";
import { LOEP_RUIMTE, kiesRaster, maatOpPapier, pasCameraToe, stapRaster, tekenGebied, zetLoep } from "../src/boxbuilder/kern/instructie/camera";
import { nieuwBeeld, type Beeld, type BeeldDeel, type Beeldmodel, type BeeldPapier } from "../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import type { Staat } from "../src/boxbuilder/kern/instructie/werkstuk";
import { draaiMat, transformeer, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";

const doos = (id: string, min: Vec3, max: Vec3, extra: Partial<Blok3D> = {}): Blok3D => ({ id, code: id, groep: "bak", materiaal: "karton", min, max, ...extra });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest", geest = false): BeeldDeel => ({ blok: b, rol, ...(geest ? { geest: true } : {}) });
const beeld = (x: Partial<Beeld> = {}, i = 0, stap = 1): Beeld => nieuwBeeld(stap, i, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "bak", zin: { sleutel: "z" + i }, ...x });
const stap = (nummer: number, id: string, ...b: Beeld[]) => ({ nummer, id, kop: { sleutel: "k" }, nodig: { karton: [], papier: [], hulp: [] }, beelden: b });
const model = (...b: Beeld[]): Beeldmodel => ({ kaart: "t", template: "o2", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen: [stap(1, "s", ...b)] });
const materiaal = { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 1 };
const vel = (id: string, punten: Vec3[], extra: Partial<BeeldPapier> = {}): BeeldPapier => ({ id, punten, materiaal, ...extra });
const pijl = { soort: "recht" as const, van: [0, 10, 0] as Vec3, naar: [0, 0, 0] as Vec3 };

describe("BC2b: zichtbaarheid als een geest afdekt", () => {
  // de kijker staat op (+1, +1, +1): een doos bij de kijker dekt de doos achter hem
  const achter = doos("A", [0, 0, 0], [10, 10, 10]);
  const voor = doos("V", [12, 0, 12], [40, 30, 40]);
  it("een actiedeel achter een geest: goed voor BC2, fout voor BC2b", () => {
    const m = model(beeld({ delen: [deel(achter, "actie"), deel(voor, "rest", true)] }));
    expect(bc2(m)).toEqual([]);
    expect(bc2b(m)).toHaveLength(1);
  });
  it("een vrij actiedeel is goed; een tweede beeld van achter maakt het goed", () => {
    expect(bc2b(model(beeld({ delen: [deel(achter, "actie")] })))).toEqual([]);
    const a = beeld({ delen: [deel(achter, "actie"), deel(voor, "rest", true)] }, 0);
    const b = beeld({ delen: [deel(achter, "actie"), deel(voor, "rest", true)], camera: "boven-achter-links", vanAchter: true }, 1);
    expect(bc2b(model(a, b))).toEqual([]);
  });
});

describe("BC3x: papier door karton, exacte doorsnede", () => {
  const plaat = doos("SL", [0, 0, 0], [100, 2, 60]);
  // een vel dat rechtop door de liggende plaat staat: geen hoekpunt en geen midden in de plaat
  const rechtop = vel("P1:a", [[50, -20, 5], [50, 20, 5], [50, 20, 55], [50, -20, 55]]);
  it("BC3 (hoekpunten) mist een vel door een dunne plaat; BC3x vindt het", () => {
    const m = model(beeld({ delen: [deel(plaat)], papier: [rechtop] }));
    expect(bc3(m)).toEqual([]);
    expect(bc3x(m).join()).toMatch(/snijdt door SL/);
    expect(oppervlakInBlok(rechtop.punten, plaat, 0.3)).toBeCloseTo(1.4 * 50, 5);
  });
  it("een vel op de zijde van de plaat en een vel ernaast zijn goed", () => {
    const op = vel("P1:b", [[5, 2, 5], [95, 2, 5], [95, 2, 55], [5, 2, 55]]);
    const naast = vel("P1:c", [[120, 0, 5], [200, 0, 5], [200, 0, 55], [120, 0, 55]]);
    expect(bc3x(model(beeld({ delen: [deel(plaat)], papier: [op, naast] })))).toEqual([]);
  });
});

describe("BC17: een draaiend deel in een skeletstap", () => {
  const bak = doos("B1", [0, 0, 0], [100, 50, 2]);
  const klep = doos("MK", [0, 50, 0], [100, 52, 60]);
  const r = { scharnieren: [{ id: "middenklep", blokken: ["MK"], punt: [0, 50, 0] as Vec3, as: [1, 0, 0] as Vec3, hoek: 1.9, volgorde: 1 }] };
  it("de klep in het skelet is een fout; in een samenvoegstap niet", () => {
    const m = model(beeld({ delen: [deel(bak, "gastheer"), deel(klep, "actie")] }));
    expect(bc17(m, { r, stappen: [{ nummer: 1, soort: "bouw" }] })).toHaveLength(1);
    expect(bc17(m, { r, stappen: [{ nummer: 1, soort: "samenvoegen" }] })).toEqual([]);
    expect(bc17(model(beeld({ delen: [deel(bak, "actie")] })), { r, stappen: [{ nummer: 1, soort: "bouw" }] })).toEqual([]);
  });
});

describe("BC18: panelen per vel", () => {
  const paneel = (i: number): BeeldPapier => vel(`P5:${i}`, [[i, 0, 0], [i + 1, 0, 0], [i + 1, 0, 5]]);
  it("36 panelen is een fout; 35 niet; twee vellen tellen apart", () => {
    expect(bc18(model(beeld({ papier: Array.from({ length: 36 }, (_, i) => paneel(i)) })))).toHaveLength(1);
    expect(bc18(model(beeld({ papier: Array.from({ length: 35 }, (_, i) => paneel(i)) })))).toEqual([]);
    // een paneel in zijn stand vóór de vouw (doorzichtig) is hetzelfde paneel
    expect(bc18(model(beeld({ papier: [...Array.from({ length: 35 }, (_, i) => paneel(i)), ...Array.from({ length: 6 }, (_, i) => ({ ...paneel(i), id: `P5:${i}:voor`, geest: true }))] })))).toEqual([]);
    expect(bc18(model(beeld({ papier: [...Array.from({ length: 25 }, (_, i) => paneel(i)), ...Array.from({ length: 25 }, (_, i) => ({ ...paneel(i), id: `P6:${i}` }))] })))).toEqual([]);
  });
});

describe("BC20: een strook op een vlak dat al bekleed is", () => {
  const k1 = doos("K1", [0, 0, 0], [50, 2, 40]);
  const k2 = doos("K2", [53, 0, 0], [100, 2, 40]);
  const helft = (id: string, x0: number, x1: number) => doos(id, [x0, 2, 0], [x1, 2.3, 40], { groep: "scharnier-binnen", materiaal: "papier" });
  const r = { linnenScharnieren: [{ id: "K1-K2.binnen", platen: ["K1", "K2"], stroken: [{ id: "s:K1" }, { id: "s:K2" }] }] } as never;
  const b = beeld({ zin: { sleutel: "beeld.strookLeg" }, delen: [deel(k1), deel(k2), deel(helft("s:K1", 40, 51.5), "actie"), deel(helft("s:K2", 51.5, 63), "actie")] });
  // de bovenkant van K1: het zijvlak met de normaal +y
  const staat = (bekleed: boolean): Staat[] => [{ materiaal: new Map(bekleed ? [0, 1, 2, 3, 4, 5].map((i) => [`K1#${i}`, { ...materiaal, stap: 0, vlak: "kast.binnen" }]) : []) } as unknown as Staat];
  it("op papier is een fout; op kaal karton niet", () => {
    expect(bc20(model(b), { r, staat: staat(true) })).toHaveLength(1);
    expect(bc20(model(b), { r, staat: staat(false) })).toEqual([]);
  });
});

describe("BC21: lijm zonder lijmvlak, beeld zonder actiedeel", () => {
  const a = doos("A", [0, 0, 0], [10, 10, 10]);
  const stappen = [{ nummer: 1, soort: "bouw" as const }];
  it("symbool lijm zonder arcering", () => {
    expect(bc21(model(beeld({ delen: [deel(a, "actie")], symbolen: [{ soort: "lijm" }] })), { stappen })).toHaveLength(1);
    expect(bc21(model(beeld({ delen: [deel(a, "actie")], symbolen: [{ soort: "lijm" }], lijm: [{ blok: "A", index: 0, punten: [] }] })), { stappen })).toEqual([]);
    expect(bc21(model(beeld({ papier: [vel("P1:a", [[0, 0, 0], [5, 0, 0], [5, 0, 5]], { actie: true, lijm: true })], symbolen: [{ soort: "lijm" }] })), { stappen })).toEqual([]);
  });
  it("geen actiedeel: fout, behalve bij controleren en klaar", () => {
    expect(bc21(model(beeld({ delen: [deel(a)] })), { stappen })).toHaveLength(1);
    expect(bc21(model(beeld({ delen: [deel(a)], soort: "controleren" })), { stappen })).toEqual([]);
    expect(bc21(model(beeld({ delen: [deel(a)] })), { stappen: [{ nummer: 1, soort: "klaar" }] })).toEqual([]);
  });
});

describe("BC22: lengte van de zin", () => {
  const tekst = (t: { sleutel: string }) => t.sleutel;
  it("16 woorden is een fout; 15 niet; meer dan 2 regels is een fout", () => {
    const woorden = (n: number) => Array.from({ length: n }, () => "woord").join(" ");
    expect(bc22(model(beeld({ zin: { sleutel: woorden(16) } })), tekst)).toHaveLength(1);
    expect(bc22(model(beeld({ zin: { sleutel: woorden(15) } })), tekst)).toEqual([]);
    expect(bc22(model(beeld({ zin: { sleutel: woorden(12) } })), tekst, () => 3)).toHaveLength(1);
    expect(bc22(model(beeld({ zin: { sleutel: woorden(12) } })), tekst, () => 2)).toEqual([]);
  });
});

describe("BC23: handeling zonder pijl", () => {
  it("vouwen zonder pijl; plaatsen zonder pijl en zonder richtlijnen", () => {
    expect(bc23(model(beeld({ soort: "vouwen" })))).toHaveLength(1);
    expect(bc23(model(beeld({ soort: "vouwen", pijlen: [pijl] })))).toEqual([]);
    expect(bc23(model(beeld({ soort: "plaatsen" })))).toHaveLength(1);
    expect(bc23(model(beeld({ soort: "plaatsen", richtlijnen: [{ van: [0, 10, 0], naar: [0, 0, 0] }] })))).toEqual([]);
    expect(bc23(model(beeld({ soort: "aandrukken" })))).toEqual([]);
  });
});

describe("BC27: wat vastzit, staat niet los", () => {
  const wand = doos("RA", [0, 0, 0], [100, 60, 2]);
  const schot = doos("SK", [49, 0, 2], [51, 60, 40]);
  const kast = doos("K1", [-5, -2, -5], [105, 0, 60]);
  const g: VastGegevens = {
    onderdelen: [{ id: "romp", soort: "bak", blokken: ["RA"] }, { id: "schotten", soort: "schotten", blokken: ["SK"] }, { id: "kast", soort: "kast", blokken: ["K1"] }] as VastGegevens["onderdelen"],
    samenvoegingen: [{ id: "schottenIn", delen: ["romp", "schotten"], verbinding: "inzet" }, { id: "rompOpK1", delen: ["kast", "romp"], verbinding: "lijm" }],
    dicht: [wand, schot, kast],
    draait: new Set(),
  };
  const schuif = (b: Blok3D, d: Vec3): Blok3D => ({ ...b, min: [b.min[0] + d[0], b.min[1] + d[1], b.min[2] + d[2]], max: [b.max[0] + d[0], b.max[1] + d[1], b.max[2] + d[2]] });
  const m = (later: Beeld): Beeldmodel => ({ ...model(), stappen: [stap(1, "samen.schottenIn", beeld({ delen: [deel(wand), deel(schuif(schot, [0, 80, 0]), "actie")] })), stap(2, "samen.rompOpK1", later)] });
  it("het schot blijft staan terwijl de romp beweegt: fout", () => {
    expect(bc27(m(beeld({ delen: [deel(kast), deel(schuif(wand, [0, 50, 0]), "actie"), deel(schot, "actie")] }, 0, 2)), g)).toHaveLength(1);
  });
  it("romp en schot bewegen samen: goed; vóór het samenvoegen mag het schot los staan", () => {
    expect(bc27(m(beeld({ delen: [deel(kast), deel(schuif(wand, [0, 50, 0]), "actie"), deel(schuif(schot, [0, 50, 0]), "actie")] }, 0, 2)), g)).toEqual([]);
  });
  it("HL8: het schot van bak 1 en de wand van bak 2 raken elkaar niet: geen paar", () => {
    const ver = doos("RA2", [0, 0, 300], [100, 60, 302]);
    const g2: VastGegevens = { ...g, onderdelen: [{ id: "romp", soort: "bak", blokken: ["RA", "RA2"] }, g.onderdelen[1]!, g.onderdelen[2]!] as VastGegevens["onderdelen"], dicht: [...g.dicht, ver] };
    // de romp met het schot beweegt; de tweede bak (RA2) blijft staan
    expect(bc27(m(beeld({ delen: [deel(kast), deel(schuif(wand, [0, 50, 0]), "actie"), deel(schuif(schot, [0, 50, 0]), "actie"), deel(ver)] }, 0, 2)), g2)).toEqual([]);
  });
  it("een draaiend deel telt niet mee", () => {
    expect(bc27(m(beeld({ delen: [deel(schuif(wand, [0, 50, 0]), "actie"), deel(schot, "actie")] }, 0, 2)), { ...g, draait: new Set(["SK"]) })).toEqual([]);
  });
});

describe("N48: de nieuwe controles staan in het regeldocument", () => {
  it("H25.10 en H10", () => {
    const regels = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
    expect(BC_EXTRA.filter((c) => !regels.includes(`| ${c} |`))).toEqual([]);
    expect(regels).toContain("| N48 |");
  });
});

describe("BC31 (N57): het werkstuk rust op een vlak", () => {
  const bak = doos("A", [0, 0, 0], [100, 2, 100]);
  it("een plaat plat op de tafel: goed; dezelfde plaat op een rand gekanteld: fout", () => {
    expect(bc31(model(beeld({ delen: [deel(bak)] })))).toEqual([]);
    const scheef = transformeer(bak, draaiMat([0, 0, 0], [0, 0, 1], Math.PI / 6));
    expect(bc31(model(beeld({ delen: [deel(scheef)] })))).toEqual([expect.stringContaining("staat op een rand (A)")]);
  });
  it("een deel dat beweegt (opgetild) of doorzichtig is, telt niet", () => {
    const scheef = transformeer(doos("B", [0, 0, 0], [100, 2, 100]), draaiMat([0, -40, 0], [0, 0, 1], Math.PI / 6));
    const w = { actie: ["B"], richting: [0, -1, 0] as Vec3, afstand: 25, begin: [0, 25, 0] as Vec3, eind: [0, 0, 0] as Vec3 };
    expect(bc31(model(beeld({ delen: [deel(bak), deel(scheef, "actie")], beweging: w })))).toEqual([]);
    expect(bc31(model(beeld({ delen: [deel(bak), deel(scheef, "rest", true)] })))).toEqual([]);
    expect(bc31(model(beeld({ delen: [deel(bak), deel(scheef)] })))).toHaveLength(1);
  });
  it("N57 d: een plat vel met lijm ligt op de tafel (± 6 mm), niet in de lucht", () => {
    const plat = (y: number) => vel("P1:a", [[120, y, 0], [200, y, 0], [200, y, 60], [120, y, 60]], { actie: true, lijm: true });
    expect(bc31(model(beeld({ soort: "lijmen", delen: [deel(bak)], papier: [plat(40)] })))).toEqual([expect.stringContaining("het platte vel ligt 40 mm boven de tafel")]);
    expect(bc31(model(beeld({ soort: "lijmen", delen: [deel(bak)], papier: [plat(0)] })))).toEqual([]);
    expect(bc31(model(beeld({ soort: "lijmen", delen: [deel(bak)], papier: [plat(2)] })))).toEqual([]);
    // een ander soort beeld (het vel hangt boven zijn doel) telt niet
    expect(bc31(model(beeld({ soort: "plaatsen", delen: [deel(bak)], papier: [plat(40)] })))).toEqual([]);
  });
});

describe("BC29: één plaat per vel", () => {
  const w = (actie: string[]) => ({ actie, richting: [0, -1, 0] as Vec3, afstand: 25, begin: [0, 25, 0] as Vec3, eind: [0, 0, 0] as Vec3 });
  it("SK en SL samen op één vel is een fout", () => {
    expect(bc29(model(beeld({ zin: { sleutel: "beeld.plaatOpVel" }, noemt: ["SK", "SL"], beweging: w(["SK1", "SL1"]) })))).toHaveLength(1);
    expect(bc29(model(beeld({ zin: { sleutel: "beeld.plaatOpVel" }, noemt: ["SK"], beweging: w(["SK1"]) })))).toEqual([]);
    // N52: wat aan de plaat vastzit, beweegt mee; dat is geen tweede plaat op het vel
    expect(bc29(model(beeld({ zin: { sleutel: "beeld.plaatOpVel" }, noemt: ["MK"], beweging: w(["MK", "A", "B1"]) })))).toEqual([]);
    expect(bc29(model(beeld({ zin: { sleutel: "beeld.plaatOpVel" }, noemt: ["MD"], beweging: w(["MD1", "MD2"]) })))).toHaveLength(1);
  });
});

describe("BC30: wat vastzit, staat in het beeld", () => {
  const wand = doos("B1", [0, 0, 0], [100, 50, 2]);
  const klep = doos("MK", [0, 50, 0], [100, 52, 60]);
  const g = {
    onderdelen: [{ id: "doos", soort: "bak", blokken: ["B1"] }, { id: "klep", soort: "deksel", blokken: ["MK"] }] as Parameters<typeof bc30>[1]["onderdelen"],
    samenvoegingen: [{ id: "klepScharnier", delen: ["doos", "klep"], verbinding: "linnen" as const }],
    stappen: [{ nummer: 1, soort: "samenvoegen" as const }, { nummer: 2, soort: "bekleed" as const, onderdeel: "doos" }],
    karton: new Set(["B1", "MK"]),
  };
  const m = (later: Beeld): Beeldmodel => ({ ...model(), stappen: [stap(1, "samen.klepScharnier", beeld({ delen: [deel(wand), deel(klep)] })), stap(2, "doos.buiten", later)] });
  it("de doos bekleden zonder de klep die eraan hangt: fout; met de klep: goed", () => {
    expect(bc30(m(beeld({ delen: [deel(wand)] }, 0, 2)), g)).toHaveLength(1);
    expect(bc30(m(beeld({ delen: [deel(wand), deel(klep)] }, 0, 2)), g)).toEqual([]);
  });
  it("een schuifverbinding telt niet; een stap vóór het samenvoegen ook niet", () => {
    expect(bc30(m(beeld({ delen: [deel(wand)] }, 0, 2)), { ...g, samenvoegingen: [{ id: "klepScharnier", delen: ["doos", "klep"], verbinding: "schuif" as const }] })).toEqual([]);
    expect(bc30({ ...model(), stappen: [stap(2, "doos.buiten", beeld({ delen: [deel(wand)] }, 0, 2)), stap(3, "samen.klepScharnier", beeld({ delen: [deel(wand), deel(klep)] }, 0, 3))] }, { ...g, stappen: [{ nummer: 2, soort: "bekleed" as const, onderdeel: "doos" }, { nummer: 3, soort: "samenvoegen" as const }] })).toEqual([]);
  });
});

describe("BC19: een vel ligt op zijn doel", () => {
  const ku = doos("KU", [0, 10, 0], [50, 12, 100]);
  const kb = doos("KB", [0, 0, 0], [50, 2, 100]);
  const op = (y: number, doel: string[]) => vel("P5:a", [[0, y, 0], [50, y, 0], [50, y, 100], [0, y, 100]], { doel });
  it("het vel van KU op KB: fout; op KU: goed; zonder doel: geen oordeel", () => {
    expect(bc19(model(beeld({ delen: [deel(ku), deel(kb)], papier: [{ ...op(2, ["KU"]), actie: true }] })))).toHaveLength(1);
    expect(bc19(model(beeld({ delen: [deel(ku), deel(kb)], papier: [{ ...op(12, ["KU"]), actie: true }] })))).toEqual([]);
    expect(bc19(model(beeld({ delen: [deel(ku), deel(kb)], papier: [vel("P5:a", [[0, 2, 0], [50, 2, 0], [50, 2, 100]])] })))).toEqual([]);
  });
  it("het laatste beeld van het vel telt (het vel plat op de tafel in een eerder beeld niet)", () => {
    const plat = beeld({ delen: [deel(ku)], papier: [op(-40, ["KU"])] }, 0);
    const klaar = beeld({ delen: [deel(ku)], papier: [{ ...op(12, ["KU"]), actie: true }] }, 1);
    expect(bc19(model(plat, klaar))).toEqual([]);
  });
  it("een vel dat iets groter of iets kleiner is dan zijn plaat is goed; een half vel naast de plaat niet", () => {
    const maat = (x0: number, x1: number) => ({ ...vel("P5:a", [[x0, 12, -3], [x1, 12, -3], [x1, 12, 103], [x0, 12, 103]], { doel: ["KU"] }), actie: true });
    // groter (over de dikte van de buurplaten): de plaat is helemaal gedekt
    expect(bc19(model(beeld({ delen: [deel(ku)], papier: [maat(-3, 53)] })))).toEqual([]);
    // kleiner (spiegel − 2): het vel ligt helemaal op de plaat
    expect(bc19(model(beeld({ delen: [deel(ku)], papier: [{ ...vel("P5:a", [[2, 12, 2], [48, 12, 2], [48, 12, 98], [2, 12, 98]], { doel: ["KU"] }), actie: true }] })))).toEqual([]);
    expect(bc19(model(beeld({ delen: [deel(ku)], papier: [maat(25, 75)] })))).toHaveLength(1);
  });
  it("staat de doelplaat niet in het beeld: geen oordeel", () => {
    expect(bc19(model(beeld({ delen: [deel(kb)], papier: [{ ...op(2, ["KU"]), actie: true }] })))).toEqual([]);
  });
  it("een smalle wand en zijn omslag van dezelfde grootte: het paneel dat op het doel ligt telt", () => {
    const wand = { ...op(12, ["KU"]), id: "P5:a" };
    const omslag = { ...vel("P5:b", [[0, 12, 0], [0, 40, 0], [0, 40, 100], [0, 12, 100]], { doel: ["KU"] }), actie: true };
    expect(bc19(model(beeld({ delen: [deel(ku)], papier: [omslag, wand] })))).toEqual([]);
  });
  it("een strook met meer doelplaten ligt op elke doelplaat (plat tegen één wand: fout)", () => {
    const w1 = doos("G1", [0, 0, 0], [50, 20, 2]);
    const w2 = doos("G2", [50, 0, 2], [52, 20, 52]);
    const p1 = vel("P9:a", [[0, 0, 2], [50, 0, 2], [50, 20, 2], [0, 20, 2]], { doel: ["G1", "G2"] });
    const recht = vel("P9:b", [[50, 0, 2], [100, 0, 2], [100, 20, 2], [50, 20, 2]], { doel: ["G1", "G2"] });
    const om = vel("P9:b", [[50, 0, 2], [50, 0, 52], [50, 20, 52], [50, 20, 2]], { doel: ["G1", "G2"] });
    expect(bc19(model(beeld({ delen: [deel(w1), deel(w2)], papier: [{ ...p1, actie: true }, recht] })))).toEqual([expect.stringContaining("vel P9 ligt niet op G2 (doel: G1, G2)")]);
    expect(bc19(model(beeld({ delen: [deel(w1), deel(w2)], papier: [{ ...p1, actie: true }, om] })))).toEqual([]);
  });
  it("N56 d: de doelplaten zijn exemplaren van één plaat (× 2): het vel ligt op één ervan", () => {
    const k1 = doos("KV1", [0, 0, 0], [50, 20, 2]);
    const k2 = doos("KV2", [0, 0, 60], [50, 20, 62]);
    const p = { ...vel("P21:a", [[0, 0, 2], [50, 0, 2], [50, 20, 2], [0, 20, 2]], { doel: ["KV1", "KV2"] }), actie: true };
    expect(bc19(model(beeld({ delen: [deel(k1), deel(k2)], papier: [p] })))).toHaveLength(1);
    expect(bc19(model(beeld({ delen: [deel(k1), deel(k2)], papier: [{ ...p, doelEen: true }] })))).toEqual([]);
  });
});

describe("BC32 (O7, WS5): een geplakt paneel blijft in elk later beeld", () => {
  // een wand; de omslag van het buitenvel ligt op de binnenkant (z = 2). Dat zijvlak heeft geen kleur in de staat.
  const wand = doos("B1", [0, 0, 0], [100, 50, 2]);
  const omslag = vel("P1:p9", [[0, 35, 2], [100, 35, 2], [100, 50, 2], [0, 50, 2]], { rol: "omslag" });
  const leeg = [{ materiaal: new Map() }, { materiaal: new Map() }, { materiaal: new Map() }] as unknown as Staat[];
  const twee = (later: Beeld): Beeldmodel => ({ ...model(), stappen: [stap(1, "bak.buiten", beeld({ delen: [deel(wand)], papier: [omslag] })), stap(2, "bak.binnen", later)] });
  it("de omslag ontbreekt in de volgende stap: fout; hij staat er: goed", () => {
    expect(bc32(twee(beeld({ delen: [deel(wand)] }, 0, 2)), { staat: leeg })).toEqual([expect.stringContaining("1 geplakte panelen ontbreken (P1)")]);
    expect(bc32(twee(beeld({ delen: [deel(wand)], papier: [{ ...omslag, vastOp: "B1#5" }] }, 0, 2)), { staat: leeg })).toEqual([]);
  });
  it("de wand is een geest, of een nieuw vel dekt hetzelfde zijvlak: geen fout", () => {
    expect(bc32(twee(beeld({ delen: [deel(wand, "rest", true)] }, 0, 2)), { staat: leeg })).toEqual([]);
    const nieuw = vel("P2:p1", [[0, 0, 2], [100, 0, 2], [100, 50, 2], [0, 50, 2]], { actie: true });
    expect(bc32(twee(beeld({ delen: [deel(wand)], papier: [nieuw] }, 0, 2)), { staat: leeg })).toEqual([]);
  });
  it("een paneel dat schuin over de rand staat, zit niet aan het zijvlak vast", () => {
    const schuin = vel("P1:p3", [[0, 50, 2], [100, 50, 2], [100, 60, 12], [0, 60, 12]]);
    const m: Beeldmodel = { ...model(), stappen: [stap(1, "bak.buiten", beeld({ delen: [deel(wand)], papier: [schuin] })), stap(2, "bak.binnen", beeld({ delen: [deel(wand)] }, 0, 2))] };
    expect(bc32(m, { staat: leeg })).toEqual([]);
  });
  it("BC3x: dezelfde fout van een geplakt paneel telt één keer; een nieuw blok telt opnieuw", () => {
    const dwars = doos("C1", [40, 0, 0], [42, 50, 30]);
    const fout = vel("P1:p9", [[0, 35, 10], [100, 35, 10], [100, 50, 10], [0, 50, 10]]);
    const vast = { ...fout, vastOp: "B1#5" };
    const later = doos("S1", [70, 0, 0], [72, 50, 30]);
    const m = model(beeld({ delen: [deel(dwars)], papier: [fout] }, 0), beeld({ delen: [deel(dwars)], papier: [vast] }, 1), beeld({ delen: [deel(dwars), deel(later)], papier: [vast] }, 2));
    const uit = bc3x(m);
    expect(uit).toHaveLength(2);
    expect(uit[1]).toContain("S1");
    expect(uit[1]).not.toContain("C1");
  });
});

describe("BC33 en LY3b (V8, O11): één raster per stap; de tekening vult haar kader", () => {
  const bak = doos("A", [0, 0, 0], [100, 2, 100]);
  const raster = kiesRaster([{ w: 100, h: 100 }], true, 1);
  it("BC33: een tekening van minder dan 40 % van het tekengebied is een fout", () => {
    const b = beeld({ delen: [deel(bak)], raster });
    const mp = maatOpPapier(b);
    const tg = tekenGebied({ x: 0, y: 0, b: raster.b, h: raster.h });
    const pas = Math.min(tg.b / mp.w, tg.h / mp.h);
    expect(bc33(model({ ...b, schaal: pas }))).toEqual([]);
    expect(bc33(model({ ...b, schaal: pas * 0.41 }))).toEqual([]);
    expect(bc33(model({ ...b, schaal: pas * 0.39 }))).toEqual([expect.stringContaining("39 % van het tekengebied")]);
    // schaal 1:1 is de grootste schaal: een klein deel op ware grootte is geen fout
    const klein = beeld({ delen: [deel(doos("K", [0, 0, 0], [10, 2, 10]))], raster, schaal: 1 });
    expect(bc33(model(klein))).toEqual([]);
  });
  it("LY3b: het raster van een stap is dat van de volste pagina (7 beelden: 4 + 3 → vier plaatsen)", () => {
    const maten = Array.from({ length: 7 }, () => ({ w: 120, h: 80 }));
    const r = stapRaster(maten, 7, true);
    expect(r).toEqual(kiesRaster(maten, true, 4));
    expect(r.kolommen * r.rijen).toBeGreaterThanOrEqual(4);
    expect(stapRaster(maten.slice(0, 3), 3, false)).toEqual(kiesRaster(maten.slice(0, 3), false));
  });
  it("SH1c: een klein beeld naast een groot beeld krijgt een eigen schaal en vult zijn kader", () => {
    const klein = beeld({ delen: [deel(doos("K", [0, 0, 0], [40, 2, 40]))] }, 0);
    const groot = beeld({ delen: [deel(doos("G", [0, 0, 0], [600, 2, 400]))] }, 1);
    const m = model(klein, groot);
    pasCameraToe(m);
    expect(groot.eigenSchaal).toBeUndefined();
    expect(klein.eigenSchaal).toBe(true);
    expect(klein.schaal!).toBeGreaterThan(groot.schaal!);
    expect(bc33(m)).toEqual([]);
  });
  it("LY3b, SH1a: elk beeld van een stap heeft hetzelfde raster; zonder eigen schaal ook dezelfde schaal", () => {
    const b = Array.from({ length: 7 }, (_, i) => beeld({ delen: [deel(doos("A" + i, [0, 0, 0], [60 + 20 * i, 2, 60]))] }, i));
    const m = model(...b);
    pasCameraToe(m);
    const alle = m.stappen[0]!.beelden;
    expect(new Set(alle.map((x) => JSON.stringify(x.raster))).size).toBe(1);
    expect(alle[0]!.raster!.kolommen * alle[0]!.raster!.rijen).toBe(4);
    expect(new Set(alle.filter((x) => !x.eigenSchaal).map((x) => x.schaal)).size).toBe(1);
  });
});

describe("BC25 en SH3d (O10): de loep toont een actiedeel of een maat", () => {
  // twee kleine actiedelen boven elkaar (de uiteinden van de band), 60 mm uit elkaar, en een wand
  const onder = doos("E1", [0, 0, 0], [2, 2, 2]);
  const boven = doos("E2", [0, 60, 0], [2, 62, 2]);
  const wand = doos("W", [-40, 0, -4], [40, 62, -2]);
  const delen = [deel(wand), deel(onder, "actie"), deel(boven, "actie")];
  it("BC25: een loep op een lege plaats is een fout; op een actiedeel of met een maat erin is hij goed", () => {
    const leeg = beeld({ delen, schaal: 0.3, loep: { midden: [1, 31, 1], straal: 12.5, vergroting: 4 } });
    expect(bc25(model(leeg))).toEqual([expect.stringContaining("geen actiedeel en geen maat")]);
    expect(bc25(model({ ...leeg, loep: { midden: [1, 1, 1], straal: 12.5, vergroting: 4 } }))).toEqual([]);
    expect(bc25(model({ ...leeg, maten: [{ van: [0, 30, 1], naar: [3, 30, 1], waarde: 3, naam: "j" }] }))).toEqual([]);
  });
  it("BC25: een loep die de hele tekening toont, is een fout", () => {
    const b = beeld({ delen: [deel(onder, "actie")], schaal: 0.3, loep: { midden: [1, 1, 1], straal: 50, vergroting: 2 } });
    expect(bc25(model(b))).toEqual([expect.stringContaining("groter dan de tekening")]);
  });
  it("SH3d: twee actiedelen uit elkaar: de loep staat op het eerste actiedeel, niet ertussen", () => {
    const b = beeld({ delen, schaal: 0.3 });
    zetLoep(b);
    expect(b.loep).toBeDefined();
    expect(b.loep!.midden[1]).toBeLessThan(5);
    expect(bc25(model(b))).toEqual([]);
  });
});

describe("SH3e (O10, besluit gebruiker): de vergroting volgt uit het detail", () => {
  const plaat = doos("K", [0, 0, 0], [300, 2, 200]);
  it("een maat van 3,3 mm op schaal 1:6: 15:1, de maat is 8 mm in de loep", () => {
    const b = beeld({ delen: [deel(plaat)], schaal: 1 / 6, maten: [{ van: [0, 2, 0], naar: [3.3, 2, 0], waarde: 3.3, naam: "a", hoofd: true }] });
    zetLoep(b);
    expect(b.loep!.vergroting).toBe(15);
    expect(3.3 * b.schaal! * b.loep!.vergroting).toBeGreaterThanOrEqual(8);
    expect(bc25(model(b))).toEqual([]);
  });
  it("een maatketting past in de loep: de vergroting is niet groter dan de ketting toelaat", () => {
    const maten = [
      { van: [0, 2, 0] as Vec3, naar: [3, 2, 0] as Vec3, waarde: 3, naam: "j", hoofd: true },
      { van: [3, 2, 0] as Vec3, naar: [13, 2, 0] as Vec3, waarde: 10, naam: "k" },
    ];
    const b = beeld({ delen: [deel(plaat)], schaal: 0.25, maten });
    zetLoep(b);
    // de ketting is 13 mm × 0,25 = 3,25 mm op papier: ten hoogste 8:1; de maat van 3 mm vraagt 11:1
    expect(b.loep!.vergroting).toBe(8);
    expect(13 * 0.25 * b.loep!.vergroting).toBeLessThanOrEqual(LOEP_RUIMTE);
  });
  it("een smal, lang actiedeel (4 × 20 mm op papier) vult de loep met één kleur: geen loep", () => {
    const strook = doos("S", [0, 2, 0], [0.3, 2.3, 80]);
    const b = beeld({ delen: [deel(plaat), deel(strook, "actie")], schaal: 0.25 });
    zetLoep(b);
    expect(b.loep).toBeUndefined();
  });
  it("een klein actiedeel dat in de loep past, krijgt een loep met het hele deel erin", () => {
    const pen = doos("P", [0, 2, 0], [6, 8, 6]);
    const b = beeld({ delen: [deel(plaat), deel(pen, "actie")], schaal: 0.25 });
    zetLoep(b);
    expect(b.loep).toBeDefined();
    const mp = maatOpPapier(beeld({ delen: [deel(pen)] }));
    expect(b.loep!.vergroting).toBeGreaterThanOrEqual(2);
    expect(b.loep!.vergroting).toBeLessThanOrEqual(4);
    expect(bc25(model(b))).toEqual([]);
    void mp;
  });
});
