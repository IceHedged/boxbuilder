// H25.4, HM3, N52 (plan 0.8.1, O8 en O18): één werkstuk. Wat aan een onderdeel vastzit, staat in elk beeld van een stap
// van dat onderdeel, in de stand van dat onderdeel. Kleine beelden van losse dozen; snel (W1).
import { describe, expect, it } from "vitest";
import { handleidingStappen, handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { bc27, bc29, bc30, vastGegevens } from "../src/boxbuilder/kern/instructie/controle";
import { metWatVastzit, standTussen } from "../src/boxbuilder/kern/instructie/geheel";
import { nieuwBeeld, type Beeld, type BeeldDeel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { onderdelenVan, type Onderdeel } from "../src/boxbuilder/kern/onderdelen";
import { draaiMat, hoekenVan, matPunt, schuifMat, transformeer, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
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
