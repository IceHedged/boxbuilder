// H25.4, HM3, N52 (plan 0.8.1, O8 en O18): één werkstuk. Wat aan een onderdeel vastzit, staat in elk beeld van een stap
// van dat onderdeel, in de stand van dat onderdeel. Kleine beelden van losse dozen; snel (W1).
import { describe, expect, it } from "vitest";
import { handleidingStappen, handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { bc27, bc29, bc30, bc31, bc3, vastGegevens } from "../src/boxbuilder/kern/instructie/controle";
import { draaiBeeld, metWatVastzit, standTussen, velOpTafel } from "../src/boxbuilder/kern/instructie/geheel";
import { openOpTafel, standVan } from "../src/boxbuilder/kern/stand";
import { nieuwBeeld, type Beeld, type BeeldDeel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { onderdelenVan, type Onderdeel } from "../src/boxbuilder/kern/onderdelen";
import { draaiMat, hoekenVan, matPunt, omhulling, schuifMat, transformeer, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenTemplate, nieuwOntwerpVan, type TemplateResultaat } from "../src/boxbuilder/kern/templates";

const doos = (id: string, min: Vec3, max: Vec3, groep = "bak"): Blok3D => ({ id, code: id, groep, materiaal: "karton", min, max });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest"): BeeldDeel => ({ blok: b, rol });
const beeld = (x: Partial<Beeld>, i = 0): Beeld => nieuwBeeld(2, i, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "bak", zin: { sleutel: "z" + i }, ...x });
const onderdeel = (id: string, soort: Onderdeel["soort"], blokken: string[]): Onderdeel => ({ id, soort, blokken, exemplaren: [blokken], scharnieren: [], vlakken: [] });

describe("standTussen: de starre beweging tussen twee standen van een blok", () => {
  const b = doos("A", [0, 0, 0], [40, 20, 10]);
  it("schuiven en draaien: elk punt komt op zijn plaats", () => {
    for (const M of [schuifMat([5, 30, -7]), draaiMat([3, 0, 4], [1, 0, 0], Math.PI / 2), draaiMat([0, 5, 0], [0, 0, 1], 2)]) {
      const T = standTussen(b, transformeer(b, M))!;
      for (const p of hoekenVan(b)) {
        const [q, w] = [matPunt(T, p), matPunt(M, p)];
        expect(Math.hypot(q[0] - w[0], q[1] - w[1], q[2] - w[2])).toBeLessThan(1e-6);
      }
    }
  });
  it("een blok met andere maten (een afgesneden wand): geen antwoord", () => {
    expect(standTussen(b, doos("A", [0, 0, 0], [40, 12, 10]))).toBeUndefined();
  });
});

describe("metWatVastzit", () => {
  const wand = doos("B1", [0, 0, 0], [100, 50, 2]);
  const schot = doos("SK", [49, 0, 2], [51, 50, 40], "schot");
  const alle = [wand, schot];
  const onderdelen = [onderdeel("bak", "bak", ["B1"]), onderdeel("schotten", "schotten", ["SK"])];
  const r = { scharnieren: [], linnenScharnieren: [] } as unknown as TemplateResultaat;
  const c = (stap: Parameters<typeof metWatVastzit>[1]["stap"]) => ({ stap, r, alle, onderdelen });
  const M = schuifMat([10, 25, 0]);
  it("het schot volgt de bak (ook als de bak opgetild is)", () => {
    const [b] = metWatVastzit([beeld({ delen: [deel(transformeer(wand, M))] })], c({ nummer: 2, soort: "bekleed", onderdeel: "bak", vast: ["SK"] }));
    const sk = b!.delen.find((d) => d.blok.id === "SK")!;
    expect(sk.rol).toBe("rest");
    expect(sk.blok.min).toEqual([59, 25, 2]);
  });
  it("beweegt de hele bak (beweging), dan beweegt het schot mee", () => {
    const w = { actie: ["B1"], richting: [0, -1, 0] as Vec3, afstand: 25, begin: [0, 25, 0] as Vec3, eind: [0, 0, 0] as Vec3 };
    const [b] = metWatVastzit([beeld({ delen: [deel(transformeer(wand, M), "actie")], beweging: w })], c({ nummer: 2, soort: "bekleed", onderdeel: "bak", vast: ["SK"] }));
    expect(b!.beweging!.actie).toEqual(["B1", "SK"]);
    expect(b!.delen.find((d) => d.blok.id === "SK")!.rol).toBe("actie");
  });
  it("niets erbij: zonder `vast`, in een skeletstap, en bij een onderdeel van losse platen", () => {
    const lijst = [beeld({ delen: [deel(wand)] })];
    expect(metWatVastzit(lijst, c({ nummer: 2, soort: "bekleed", onderdeel: "bak" }))).toBe(lijst);
    expect(metWatVastzit(lijst, c({ nummer: 2, soort: "bouw", onderdeel: "bak", vast: ["SK"] }))).toBe(lijst);
    expect(metWatVastzit([beeld({ delen: [deel(schot)] })], c({ nummer: 2, soort: "bekleed", onderdeel: "schotten", vast: ["B1"] }))[0]!.delen).toHaveLength(1);
  });
  it("het platte vel schuift weg als het onder het deel ligt dat erbij komt", () => {
    const vel = { id: "P1:a", punten: [[40, 0, 5], [70, 0, 5], [70, 0, 35], [40, 0, 35]] as Vec3[], materiaal: { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 2 }, actie: true, lijm: true };
    const [b] = metWatVastzit([beeld({ soort: "lijmen", delen: [deel(wand)], papier: [vel] })], c({ nummer: 2, soort: "bekleed", onderdeel: "bak", vast: ["SK"] }));
    const xs = b!.papier[0]!.punten.map((p) => p[0]);
    const zs = b!.papier[0]!.punten.map((p) => p[2]);
    // vrij van het schot (x 49–51, z 2–40), met 10 mm ruimte
    expect(Math.min(...xs) >= 61 || Math.max(...xs) <= 39 || Math.min(...zs) >= 50 || Math.max(...zs) <= -8).toBe(true);
  });
});

describe("N52 op echte templates", () => {
  const kabinet = () => {
    const o = nieuwOntwerpVan("o4", "nl");
    const vak = { aandeel: 1 };
    return vulBekleding({ ...o, segmenten: { ...(o.segmenten ?? {}), bakBoven: { vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: [0, 1].map(() => ({ aandeel: 1, vakken: [vak, vak] })) } } } });
  };
  it("kabinet met 2 × 2 vakken (de export van de gebruiker): de schotten blijven in de romp op de kast (BC27); de romp komt op K1", () => {
    const o = kabinet();
    const r = berekenTemplate(o);
    const { model, fouten } = maakBeeldmodel(o, r);
    expect(fouten).toEqual([]);
    expect(bc27(model, vastGegevens({ r, vlakken: handleidingVlakken(o, r) }))).toEqual([]);
    // HM4, Samenvoeging.plaat: in het beeld "op zijn plaats" staat de romp op K1 (niet op K3)
    const b = model.stappen.find((s) => s.id === "samen.rompOpK1")!.beelden.find((x) => x.soort === "aandrukken")!;
    const blok = (id: string) => b.delen.find((d) => d.blok.id === id)!.blok;
    const [a, k1, k3] = [blok("A"), blok("K1"), blok("K3")];
    const boven = (p: Blok3D, q: Blok3D) => p.min[0] < q.max[0] && p.max[0] > q.min[0] && p.min[2] < q.max[2] && p.max[2] > q.min[2];
    expect(boven(a, k1)).toBe(true);
    expect(boven(a, k3)).toBe(false);
    // de bodem A ligt op K1 (de romp staat rechtop)
    expect(a.min[1]).toBeCloseTo(k1.max[1], 1);
  });
  // SC4, SC6, O19: de export van de gebruiker, stap 5: SK en SL stonden samen op het vel van één schot
  it("kabinet met 2 × 2 vakken: elk vel van een schot toont alleen zijn eigen schot (BC29)", () => {
    const o = kabinet();
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r, { camera: false });
    expect(bc29(model)).toEqual([]);
    const s = model.stappen.find((x) => /^schotten..*buiten/.test(x.id))!;
    const codes = (b: Beeld) => [...new Set(b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok.code))];
    for (const b of s.beelden) expect(codes(b), b.id).toHaveLength(1);
    // twee vellen (SL, en SK één keer met × 2), elk met zijn eigen schot en met hetzelfde recept
    const perVel = new Map<string, Beeld[]>();
    for (const b of s.beelden) for (const vel of new Set(b.papier.filter((p) => p.actie || p.lijm).map((p) => p.id.split(":")[0]!))) perVel.set(vel, [...(perVel.get(vel) ?? []), b]);
    const recepten = [...perVel.values()].map((l) => l.map((b) => b.soort).join(">"));
    expect(recepten).toHaveLength(2);
    expect(recepten[0]).toBe(recepten[1]);
    expect([...perVel.values()].map((l) => codes(l[0]!)[0]).sort()).toEqual(["SK", "SL"]);
  });
  it.each(["d2", "d3", "d4", "d7", "o3", "bakkentoren"] as const)("%s: in elke stap van een onderdeel staat wat eraan vastzit (BC30)", (id) => {
    const o = nieuwOntwerpVan(id, "nl");
    const r = berekenTemplate(o);
    const { model } = maakBeeldmodel(o, r, { camera: false });
    const vlakken = handleidingVlakken(o, r);
    expect(bc30(model, { ...onderdelenVan(r, vlakken), stappen: handleidingStappen(o, r), karton: new Set(r.blokken.filter((b) => b.materiaal === "karton" && !b.volgt).map((b) => b.id)) })).toEqual([]);
    expect(bc27(model, vastGegevens({ r, vlakken }))).toEqual([]);
  });
});

describe("N57: het werkstuk rust op een vlak", () => {
  it("open tot de tafel: de klep van D3 zakt niet onder de bodem; een deur van D2 (staande as) gaat helemaal open", () => {
    const r = berekenTemplate(nieuwOntwerpVan("d3", "nl"));
    const s = r.scharnieren![0]!;
    const f = openOpTafel(r, s.id);
    expect(f).toBeGreaterThan(0.5);
    expect(f).toBeLessThan(1);
    const karton = r.blokken.filter((b) => b.materiaal === "karton" && !b.volgt);
    const tafel = omhulling(karton).min[1];
    const laag = (g: number) => omhulling(standVan(r, { open: 0, lades: {}, deksel: 0, scharnieren: { [s.id]: g } }, karton)).min[1];
    expect(laag(f)).toBeGreaterThanOrEqual(tafel - 0.5);
    expect(laag(1)).toBeLessThan(tafel - 0.5);
    const d2 = berekenTemplate(nieuwOntwerpVan("d2", "nl"));
    for (const x of d2.scharnieren!) expect(openOpTafel(d2, x.id)).toBe(1);
  });
  it("draaiBeeld: alleen de genoemde blokken draaien; papier, pijlen en de beweging draaien mee", () => {
    const [a, k] = [doos("A", [0, 0, 0], [10, 2, 10]), doos("K", [0, 2, 0], [10, 4, 10])];
    const vel = { id: "P1:a", punten: [[0, 4, 0], [10, 4, 0], [10, 4, 10]] as Vec3[], materiaal: { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 2 }, lijmkant: [0, -1, 0] as Vec3 };
    const Q = draaiMat([0, 2, 0], [0, 0, 1], Math.PI / 2);
    const b = draaiBeeld(beeld({ delen: [deel(a), deel(k)], papier: [vel], pijlen: [{ soort: "recht", van: [10, 4, 0], naar: [10, 5, 0] }] }), Q, new Set(["K"]));
    expect(b.delen[0]!.blok).toBe(a);
    expect(b.delen[1]!.blok.min[0]).toBeCloseTo(-2, 6);
    expect(b.papier[0]!.punten[1]!.map((x) => Math.round(x))).toEqual([-2, 12, 0]);
    expect(b.papier[0]!.lijmkant![0]).toBeCloseTo(1, 6);
    expect(b.pijlen[0]!.naar.map((x) => Math.round(x))).toEqual([-3, 12, 0]);
  });
  it("d3: in elke bekleedstap rust het werkstuk op een vlak, en er steekt geen papier door karton (BC31, BC3)", () => {
    const o = nieuwOntwerpVan("d3", "nl");
    const { model } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    const bekleed = { ...model, stappen: model.stappen.filter((s) => /buiten|binnen/.test(s.id)) };
    expect(bc31(bekleed)).toEqual([]);
    expect(bc3(bekleed)).toEqual([]);
  });
  it("d2: bij Deur buiten bekleden hangt de romp niet scheef aan de deur (gemengde stand per beeld, BC31)", () => {
    const o = nieuwOntwerpVan("d2", "nl");
    const { model } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    expect(bc31({ ...model, stappen: model.stappen.filter((s) => /buiten|binnen/.test(s.id)) })).toEqual([]);
  });
  // N57 d, BR4: "Leg vel P9 plat, lijmkant boven"
  it("velOpTafel: een plat vel met lijm zakt naar de tafel en ligt naast het werkstuk; een vel op een plaat blijft liggen", () => {
    const bak = doos("A", [0, 0, 0], [100, 40, 100]);
    const vel = (y: number) => ({ id: "P1:a", punten: [[20, y, 20], [80, y, 20], [80, y, 80], [20, y, 80]] as Vec3[], materiaal: { soort: "papier" as const, rol: "p1", kleur: "#7fb3d5", vlak: "v", stap: 2 }, actie: true, lijm: true });
    const [b] = velOpTafel([beeld({ soort: "lijmen", delen: [deel(bak)], papier: [vel(60)] })]);
    const p = b!.papier[0]!.punten;
    expect(p.map((q) => q[1])).toEqual([0, 0, 0, 0]);
    const [xs, zs] = [p.map((q) => q[0]), p.map((q) => q[2])];
    expect(Math.min(...xs) >= 110 || Math.max(...xs) <= -10 || Math.min(...zs) >= 110 || Math.max(...zs) <= -10).toBe(true);
    // (de vorm verandert niet)
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(60, 6);
    // op de plaat (≤ 6 mm boven de tafel), een ander soort beeld, of een vel dat niet plat ligt: niets verandert
    const plaat = doos("A", [0, 0, 0], [100, 2, 100]);
    const op = beeld({ soort: "lijmen", delen: [deel(plaat)], papier: [vel(2)] });
    expect(velOpTafel([op])[0]).toBe(op);
    const vouw = beeld({ soort: "vouwen", delen: [deel(bak)], papier: [vel(60)] });
    expect(velOpTafel([vouw])[0]).toBe(vouw);
    const scheef = beeld({ soort: "lijmen", delen: [deel(bak)], papier: [{ ...vel(60), punten: [[20, 60, 20], [80, 60, 20], [80, 90, 80], [20, 90, 80]] as Vec3[] }] });
    expect(velOpTafel([scheef])[0]).toBe(scheef);
  });
});
