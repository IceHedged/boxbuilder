// Plan 0.8, W1 (H25.10, BC1–BC15): elke controle vindt een gemaakte fout en laat een goed beeld door. Kleine
// beelden van losse dozen; snel (W1 van CLAUDE.md).
import { describe, expect, it } from "vitest";
import { bc1, bc11, bc12, bc13, bc14, bc15, bc2, bc3, bc4, bc5, bc6, bc7, bc8, bc9, interneNamen } from "../src/boxbuilder/kern/instructie/controle";
import { nieuwBeeld, type Beeld, type BeeldDeel, type Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { deltaE, kiesKleuren, KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import type { Staat } from "../src/boxbuilder/kern/instructie/werkstuk";
import type { Blok3D, Vec3 } from "../src/boxbuilder/kern/ruimte";

const doos = (id: string, min: Vec3, max: Vec3, code = id): Blok3D => ({ id, code, groep: "bak", materiaal: "karton", min, max });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest", geest = false): BeeldDeel => ({ blok: b, rol, ...(geest ? { geest: true } : {}) });
const beeld = (x: Partial<Beeld> = {}, i = 0): Beeld => nieuwBeeld(1, i, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "bak", zin: { sleutel: "z" + i }, ...x });
const model = (...b: Beeld[]): Beeldmodel => ({ kaart: "t", template: "o2", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen: [{ nummer: 1, id: "s", kop: { sleutel: "k" }, nodig: { karton: [], papier: [], hulp: [] }, beelden: b }] });

describe("BC1: camera van boven", () => {
  it("een beeld van onder is een fout", () => {
    expect(bc1(model(beeld({ camera: "onder-voor-rechts" })))).toHaveLength(1);
    expect(bc1(model(beeld()))).toEqual([]);
  });
});

describe("BC2: zichtbaarheid met geest", () => {
  // de kijker staat op (+1, +1, +1): een doos bij de kijker dekt de doos achter hem
  const achter = doos("A", [0, 0, 0], [10, 10, 10]);
  const voor = doos("V", [12, 0, 12], [40, 30, 40]);
  it("verdekt actiedeel: fout; dezelfde verdekking als geest: goed", () => {
    expect(bc2(model(beeld({ delen: [deel(achter, "actie"), deel(voor)] })))).toHaveLength(1);
    expect(bc2(model(beeld({ delen: [deel(achter, "actie"), deel(voor, "rest", true)] })))).toEqual([]);
  });
  it("KH4: een tweede beeld van achter met ≥ 60 % maakt het goed", () => {
    const a = beeld({ delen: [deel(achter, "actie"), deel(voor)] }, 0);
    const b = beeld({ delen: [deel(achter, "actie"), deel(voor)], camera: "boven-achter-links", vanAchter: true }, 1);
    expect(bc2(model(a, b))).toEqual([]);
  });
});

describe("BC3: geen overlap, papier niet in karton", () => {
  it("overlap en raken", () => {
    expect(bc3(model(beeld({ delen: [deel(doos("A", [0, 0, 0], [10, 10, 10])), deel(doos("B", [5, 0, 0], [15, 10, 10]))] })))).toHaveLength(1);
    expect(bc3(model(beeld({ delen: [deel(doos("A", [0, 0, 0], [10, 10, 10])), deel(doos("B", [10, 0, 0], [20, 10, 10]))] })))).toEqual([]);
  });
  it("BR5: papier op de zijde is goed, papier 1 mm in het karton niet", () => {
    const a = doos("A", [0, 0, 0], [10, 10, 10]);
    const vel = (y: number) => ({ id: "p", punten: [[1, y, 1], [9, y, 1], [9, y, 9], [1, y, 9]] as Vec3[], materiaal: { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 1 } });
    expect(bc3(model(beeld({ delen: [deel(a)], papier: [vel(10)] })))).toEqual([]);
    expect(bc3(model(beeld({ delen: [deel(a)], papier: [vel(9)] })))).toHaveLength(1);
  });
});

describe("BC4, BC5: beweging en pijl", () => {
  const K1 = doos("K1", [0, 0, 0], [50, 2, 50]);
  const bak = doos("bak", [10, 20, 10], [40, 40, 40]);
  it("van boven neerzetten is vrij; van onder door K1 niet", () => {
    const goed = beeld({ delen: [deel(K1), deel(bak, "actie")], beweging: { actie: ["bak"], richting: [0, -1, 0], afstand: 18, begin: [25, 30, 25], eind: [25, 12, 25] } });
    expect(bc4(model(goed))).toEqual([]);
    const onder = doos("bak", [10, -30, 10], [40, -10, 40]);
    const fout = beeld({ delen: [deel(K1), deel(onder, "actie")], beweging: { actie: ["bak"], richting: [0, 1, 0], afstand: 32, begin: [25, -20, 25], eind: [25, 12, 25] } });
    expect(bc4(model(fout)).join()).toMatch(/geen vrije baan/);
  });
  it("eind − begin ≠ richting × afstand", () => {
    expect(bc4(model(beeld({ delen: [deel(bak, "actie")], beweging: { actie: ["bak"], richting: [0, -1, 0], afstand: 5, begin: [25, 30, 25], eind: [25, 12, 25] } })))).toHaveLength(1);
  });
  it("pijl tegen de beweging in", () => {
    const w = { actie: ["bak"], richting: [0, -1, 0] as Vec3, afstand: 18, begin: [25, 30, 25] as Vec3, eind: [25, 12, 25] as Vec3 };
    expect(bc5(model(beeld({ beweging: w, pijlen: [{ soort: "recht", van: [25, 30, 25], naar: [25, 14, 25] }] })))).toEqual([]);
    expect(bc5(model(beeld({ beweging: w, pijlen: [{ soort: "recht", van: [25, 30, 25], naar: [25, 40, 25] }] })))).toHaveLength(1);
  });
});

describe("BC6, BC7: schaal en loep", () => {
  it("twee schalen in één groep", () => {
    expect(bc6(model(beeld({ schaal: 0.3 }, 0), beeld({ schaal: 0.3 }, 1)))).toEqual([]);
    expect(bc6(model(beeld({ schaal: 0.3 }, 0), beeld({ schaal: 0.4 }, 1)))).toHaveLength(1);
  });
  it("een klein actiedeel zonder loep", () => {
    const klein = beeld({ schaal: 0.2, delen: [deel(doos("L", [0, 0, 0], [20, 0.4, 20]), "actie")] });
    expect(bc7(model(klein))).toHaveLength(1);
    expect(bc7(model({ ...klein, loep: { midden: [10, 0, 10], straal: 10, vergroting: 4 } }))).toEqual([]);
    expect(bc7(model(beeld({ schaal: 1, delen: [deel(doos("L", [0, 0, 0], [20, 10, 20]), "actie")] })))).toEqual([]);
  });
});

describe("BC8: tekenvolgorde tegen het orakel", () => {
  const a = doos("A", [0, 0, 0], [10, 10, 10]);
  const b = doos("B", [12, 0, 0], [22, 10, 10]);
  it("van achter naar voor is goed, omgekeerd niet", () => {
    const m = model(beeld({ delen: [deel(a), deel(b)] }));
    expect(bc8(m, () => ["A", "B"], 0.995, 400)).toEqual([]);
    expect(bc8(m, () => ["B", "A"], 0.995, 400)).toHaveLength(1);
  });
});

describe("BC9: bekleed blijft bekleed", () => {
  const a = doos("A", [0, 0, 0], [10, 10, 10]);
  const mat = { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 1 };
  const staat: Staat[] = [
    { na: 0, blokken: new Set(["A"]), materiaal: new Map([["A#0", mat]]) },
    { na: 1, blokken: new Set(["A"]), materiaal: new Map([["A#0", mat]]) },
  ];
  it("zonder papier: fout; met papier: goed", () => {
    expect(bc9(model(beeld({ delen: [deel(a)] })), { staat })).toHaveLength(1);
    expect(bc9(model(beeld({ delen: [{ ...deel(a), bekleed: [{ index: 0, materiaal: mat }] }] })), { staat })).toEqual([]);
  });
});

describe("BC11, BC12: dubbel beeld, interne namen", () => {
  it("twee gelijke beelden en een dubbele zin", () => {
    const a = beeld({ delen: [deel(doos("A", [0, 0, 0], [10, 10, 10]))] }, 0);
    const b = { ...a, id: "1b", letter: "b", zin: { sleutel: "andere" } };
    const t = (x: { sleutel: string }) => x.sleutel;
    expect(bc11(model(a, b), t)).toHaveLength(1);
    expect(bc11(model(a, { ...b, zin: a.zin, delen: [deel(doos("A", [0, 0, 0], [10, 12, 10]))] }), t)).toHaveLength(1);
  });
  it("TS4: sleutels en interne ids", () => {
    expect(interneNamen("Bekleed onderdeel.bak2 en lade.buiten met bak3")).toEqual(["onderdeel.bak2", "bak2", "bak3"]);
    expect(interneNamen("Zet helftA.binnen op de kast")).toEqual(["helftA.binnen"]);
    expect(interneNamen("Zet de bak op K1, tegen de rug.")).toEqual([]);
  });
});

describe("BC13: kleuren (CIEDE2000)", () => {
  it("ΔE", () => {
    expect(deltaE("#ffffff", "#ffffff")).toBeCloseTo(0, 6);
    expect(deltaE("#000000", "#ffffff")).toBeCloseTo(100, 0);
  });
  it("BT1–BT3: reserve bij oranje papier; patroon bij papier als karton", () => {
    const k = kiesKleuren(["#e8650f", "#d0cdc6"]);
    expect(k.actie).toBe(KLEUR.actieReserve);
    expect(k.patroon).toEqual(["#d0cdc6"]);
    const m = { ...model(), actiekleur: k.actie, lijmkleur: k.lijm, patroon: k.patroon };
    expect(bc13(m, ["#d0cdc6", "#e8650f"]).filter((x) => x.includes("karton"))).toEqual([]);
    expect(bc13({ ...m, patroon: [] }, ["#d0cdc6"])).toHaveLength(1);
  });
});

describe("BC14, BC15", () => {
  it("vlaktype zonder recept en opvulbeeld", () => {
    expect(bc14(model(beeld({ zin: { sleutel: "vouw.velLos" } })), new Set()).join("\n")).toMatch(/opvulbeeld/);
  });
  it("strook op de spleet", () => {
    const K1 = doos("K1", [0, 0, 0], [50, 2, 100]);
    const K2 = doos("K2", [53, 0, 0], [80, 2, 100]);
    const s = (dx: number) => ({ linnenScharnieren: [{ id: "s", platen: ["K1", "K2"] as [string, string], zijde: "binnen" as const, breedte: 33, lengte: 100, apart: true, vlak: "v", stap: "x", as: { punt: [51.5, 2, 0] as Vec3, richting: [0, 0, 1] as Vec3 }, stroken: [doos("s:K1", [35 + dx, 2, 0], [51.5 + dx, 2.4, 100]), doos("s:K2", [51.5 + dx, 2, 0], [68 + dx, 2.4, 100])] as [Blok3D, Blok3D] }] });
    const m = (dx: number) => model(beeld({ delen: [deel(K1), deel(K2), ...s(dx).linnenScharnieren[0]!.stroken.map((b) => deel(b, "actie"))] }));
    expect(bc15(m(0), s(0))).toEqual([]);
    expect(bc15(m(1.5), s(1.5))).toHaveLength(1);
  });
});

describe("BC3b: een kruis met inkepingen is geen overlap; een hoek wel", () => {
  it("twee schotten in een kruis, een hoek", async () => {
    const { bc3 } = await import("../src/boxbuilder/kern/instructie/controle");
    const { nieuwBeeld } = await import("../src/boxbuilder/kern/instructie/handeling");
    const blok = (id: string, min: [number, number, number], max: [number, number, number]) => ({ id, code: id, groep: "schot", materiaal: "karton" as const, min, max });
    const model = (a: ReturnType<typeof blok>, b: ReturnType<typeof blok>) => ({ kaart: "k", template: "t", actiekleur: "#e85d04", lijmkleur: "#2d6a4f", patroon: [], stappen: [{ nummer: 1, id: "s", kop: { sleutel: "k" }, nodig: { karton: [], papier: [], hulp: [] }, beelden: [{ ...nieuwBeeld(1, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "g", zin: { sleutel: "z" } }), delen: [a, b].map((x) => ({ blok: x, rol: "rest" as const })) }] }] });
    expect(bc3(model(blok("KS1", [-50, 0, -1], [50, 30, 1]), blok("KS2", [-1, 0, -40], [1, 30, 40])))).toEqual([]);
    expect(bc3(model(blok("S1", [-77, 0, -10], [-75, 22, 10]), blok("P1", [-77, 20, -10], [73, 22, 10])))).toHaveLength(1);
  });
});

describe("BC12 (W10, STOP 2): geen plaatshouder in de zin", () => {
  it("een zin met {rol} is een fout", () => {
    const f = bc12(model(beeld({ zin: { sleutel: "x" } })), { tekst: () => "Leg vel P1 tegen {rol}.", r: { karton: [] } as never });
    expect(f.join("\n")).toMatch(/plaatshouder \{rol\}/);
  });
});
