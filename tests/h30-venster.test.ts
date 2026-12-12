// Regeldocument 30.3 (bouwplan 0.8.7, stap J): het venster in een klep, een dekseltje of een dichte bovenkant. MD25,
// MD26, VN1–VN6. Het voorbeeld: de klep KL1 van de Doos met luikjes (75,5 × 85), t = 2, o = 15.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Dek, ModuleMagneet, Niveau } from "../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { vensterStandaard, VENSTER } from "../src/boxbuilder/kern/modulair/module/venster";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { gatFlappen } from "../src/boxbuilder/kern/bouwstenen/opening";
import { uitslagVanVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { contextVan } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { normaalVan, rondGat } from "../src/boxbuilder/kern/instructie/raster";

const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const isWeigering = (x: Ontwerp | Weigering): x is Weigering => "reden" in x;
const luikjes = () => voorbeeld("luikjes", "nl");
const KLEP = "0.0.0";
const DEK = "0.2.0";
const MAGNEET: ModuleMagneet = { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" };

function niveaus(o: Ontwerp): Niveau[] {
  const uit: Niveau[] = [];
  const loop = (r: { inhoud: Record<string, Niveau[]> } | undefined) => {
    for (const lijst of Object.values(r?.inhoud ?? {})) for (const n of lijst) (uit.push(n), loop(n.ruimte));
  };
  loop(o.modulair?.ruimte);
  return uit;
}
const klepDek = (o: Ontwerp): Dek => niveaus(o).find((n) => n.dek?.soort === "klep")!.dek!;
function metVenster(o: Ontwerp, v: Partial<NonNullable<Dek["venster"]>> = {}): Ontwerp {
  const k = kopie(o);
  klepDek(k).venster = { x: 20, y: 20, l: 35.5, b: 45, ...v };
  return k;
}
const ok = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};

describe("MD25: Dek.venster in het ontwerp en in het bestand", () => {
  it("MD25: { x, y, l, b, folie? } gaat heen en terug", () => {
    const o = metVenster(luikjes(), { folie: true });
    const terug = leesOntwerp(schrijfOntwerp(o));
    if (!terug.ok) throw new Error(JSON.stringify(terug.fouten));
    expect(klepDek(terug.ontwerp).venster).toEqual({ x: 20, y: 20, l: 35.5, b: 45, folie: true });
  });
});

describe("VN1, VN2, MD26: het gereedschap venster", () => {
  it("VN2: de standaard is het dek − 20 rondom; kleinste venster 20; rondom ten minste 15", () => {
    expect(VENSTER).toEqual({ rand: 20, minRand: 15, min: 20, afstand: 5, folieRand: 10, spiegelRand: 1 });
    expect(vensterStandaard(75.5, 85)).toEqual({ x: 20, y: 20, l: 35.5, b: 45 });
    // een dekseltje van 55 × 55: 55 − 40 = 15 < 20
    expect(vensterStandaard(55, 55)).toBeUndefined();
  });

  it("VN1: een klik op de klep KL1 en op de dichte bovenkant DK1 zet een venster (de standaard); een tweede: geweigerd", () => {
    const o = luikjes();
    const k = ok(pasToe(o, { soort: "venster" }, KLEP));
    expect(klepDek(k).venster).toEqual({ x: 20, y: 20, l: 35.5, b: 45 });
    const d = ok(pasToe(k, { soort: "venster" }, DEK));
    // DK1 is 76,5 × 88
    expect(niveaus(d).find((n) => n.dek?.soort === "vast")!.dek!.venster).toEqual({ x: 20, y: 20, l: 36.5, b: 48 });
    const twee = pasToe(k, { soort: "venster", aan: true }, KLEP);
    expect(isWeigering(twee) && twee.reden).toBe("weiger.vensterEen.reden");
    // nog een klik zonder keuze: uit
    expect(klepDek(ok(pasToe(k, { soort: "venster" }, KLEP))).venster).toBeUndefined();
  });

  it("VN1: in een tussenbodem en op een cel zonder dek: geweigerd, met reden", () => {
    // de Doos met luikjes, vak 1: de klep op niveau 0 → een cel zonder dek is vak 2
    const zonder = pasToe(luikjes(), { soort: "venster" }, "0.1.0");
    expect(isWeigering(zonder) && zonder.reden).toBe("weiger.vensterDek.reden");
    // een tussenbodem: een vast dek op een niveau dat niet het bovenste is
    const w2 = pasToe(voorbeeld("sieradendoos", "nl"), { soort: "venster" }, tussenPad(voorbeeld("sieradendoos", "nl")));
    expect(isWeigering(w2) && w2.reden).toBe("weiger.vensterDek.reden");
  });

  it("VN2: een maat met minder dan 15 rondom of kleiner dan 20: geweigerd; binnen de grenzen: gezet", () => {
    const k = ok(pasToe(luikjes(), { soort: "venster" }, KLEP));
    const smal = pasToe(k, { soort: "venster", maat: { x: 14, y: 20, l: 35.5, b: 45 } }, KLEP);
    expect(isWeigering(smal) && smal.reden).toBe("weiger.vensterRand.reden");
    const klein = pasToe(k, { soort: "venster", maat: { x: 20, y: 20, l: 19, b: 45 } }, KLEP);
    expect(isWeigering(klein) && klein.reden).toBe("weiger.vensterRand.reden");
    const goed = ok(pasToe(k, { soort: "venster", maat: { x: 25, y: 22, l: 30, b: 40 } }, KLEP));
    expect(klepDek(goed).venster).toEqual({ x: 25, y: 22, l: 30, b: 40 });
  });

  it("VN4: de folie aan en uit; met folie blijft het venster", () => {
    const k = ok(pasToe(luikjes(), { soort: "venster" }, KLEP));
    const f = ok(pasToe(k, { soort: "venster", folie: true }, KLEP));
    expect(klepDek(f).venster).toEqual({ x: 20, y: 20, l: 35.5, b: 45, folie: true });
    expect(klepDek(ok(pasToe(f, { soort: "venster", folie: false }, KLEP))).venster).toEqual({ x: 20, y: 20, l: 35.5, b: 45 });
  });
});

function tussenPad(o: Ontwerp): string {
  return berekenTemplate(o).modulair!.dekken!.find((d) => d.tussen)!.pad;
}

describe("VN3, VN4: karton, papier en folie (KL1)", () => {
  it("VN3, OP4: KL1 is één plaat 75,5 × 85 met een gat 35,5 × 45 op 20 en 20", () => {
    const r = berekenTemplate(metVenster(luikjes()));
    const kl = r.karton.find((x) => x.code === "KL1")!;
    expect([kl.lengte, kl.breedte, kl.aantal]).toEqual([75.5, 85, 1]);
    expect(kl.gaten).toEqual([{ x: 20, y: 20, l: 35.5, b: 45 }]);
  });

  it("VN3, OP6: het bovenvel krijgt een gat met flappen van 17 (t + o); de spiegel een gat van 37,5 × 47", () => {
    const o = metVenster(luikjes());
    const r = berekenTemplate(o);
    const gat = { x: 20, y: 20, l: 35.5, b: 45 };
    const f = gatFlappen(gat, 2, 15, { x0: 0, y0: 0, x1: 75.5, y1: 85 });
    expect([f.links, f.rechts, f.onder, f.boven]).toEqual([17, 17, 17, 17]);
    const boven = r.bekleding.find((v) => v.id === "klep.boven")!;
    expect(boven.extra?.plaat?.gat).toEqual(gat);
    const ctx = contextVan(o, r.blokken);
    const ub = uitslagVanVlak(boven, { methode: "automatisch" }, ctx).optie!.delen[0]!.uitslag!;
    // de vier randen van het gat (vouwlijnen) en de sneden van hoek naar hoek (na drogen)
    expect(ub.gatRanden).toHaveLength(4);
    const xs = ub.gatRanden!.flatMap((l) => [l.van.x, l.naar.x]);
    const ys = ub.gatRanden!.flatMap((l) => [l.van.y, l.naar.y]);
    expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(35.5, 6);
    expect(Math.max(...ys) - Math.min(...ys)).toBeCloseTo(45, 6);
    const onder = r.bekleding.find((v) => v.id === "klep.onderzijde")!;
    expect(onder.extra?.plaat?.gat).toEqual({ x: 17, y: 17, l: 37.5, b: 47 });
    const us = uitslagVanVlak(onder, { methode: "automatisch" }, ctx).optie!.delen[0]!.uitslag!;
    const sx = (us.sneden ?? []).flatMap((l) => [l.van.x, l.naar.x]);
    const sy = (us.sneden ?? []).flatMap((l) => [l.van.y, l.naar.y]);
    expect(us.sneden).toHaveLength(4);
    expect(Math.max(...sx) - Math.min(...sx)).toBeCloseTo(37.5, 6);
    expect(Math.max(...sy) - Math.min(...sy)).toBeCloseTo(47, 6);
  });

  it("VN4: met folie een vel van 55,5 × 65 bij de hulpmiddelen; zonder folie geen", () => {
    const met = berekenTemplate(metVenster(luikjes(), { folie: true }));
    expect((met.hulpmiddelen ?? []).filter((h) => h.code === "folie")).toEqual([{ code: "folie", lengte: 55.5, breedte: 65, aantal: 1 }]);
    const zonder = berekenTemplate(metVenster(luikjes()));
    expect((zonder.hulpmiddelen ?? []).filter((h) => h.code === "folie")).toEqual([]);
  });
});

describe("VN5: scharnier, lipje, knop en magneet ten minste 5 van het venster", () => {
  it("VN5: KL1 met een magneet aan de vrije rand: het venster op 20 past precies (20 − 10 − 5 = 5)", () => {
    const m = kopie(luikjes());
    klepDek(m).magneet = kopie(MAGNEET);
    const v = ok(pasToe(m, { soort: "venster" }, KLEP));
    expect(klepDek(v).venster).toEqual({ x: 20, y: 20, l: 35.5, b: 45 });
    expect((berekenTemplate(v).meldingen ?? []).filter((x) => x.code.startsWith("venster"))).toEqual([]);
  });

  it("VN5: het lipje (15 onder de klep) en het venster op 18 van de vrije rand: geweigerd, met de remedie", () => {
    const k = ok(pasToe(luikjes(), { soort: "venster" }, KLEP));
    const w = pasToe(k, { soort: "venster", maat: { x: 18, y: 18, l: 75.5 - 36, b: 85 - 36 } }, KLEP);
    expect(isWeigering(w) && w.reden).toBe("weiger.vensterAfstand.reden");
    expect(isWeigering(w) && w.remedie).toBe("weiger.vensterAfstand.remedie");
  });

  it("VN5, V188: met een knop (midden 15 van de vrije rand, Ø 10) blijft de standaard aan die rand 25 van de rand", () => {
    const o = kopie(luikjes());
    klepDek(o).greep = "knop";
    const v = klepDek(ok(pasToe(o, { soort: "venster" }, KLEP))).venster!;
    const rand = [v.x, v.y, 75.5 - v.x - v.l, 85 - v.y - v.b];
    expect(Math.max(...rand)).toBe(25);
    expect(rand.filter((x) => x === 20)).toHaveLength(3);
  });

  it("VN5: een venster dat door een latere wijziging niet meer past, geeft een melding in de kern", () => {
    const o = metVenster(luikjes(), { x: 18, y: 18, l: 75.5 - 36, b: 85 - 36 });
    expect((berekenTemplate(o).meldingen ?? []).map((m) => m.code)).toContain("venster-afstand");
  });
});

describe("VN6, OP7: in 3D is een dek met een venster één plaat; je kijkt erdoor", () => {
  it("VN6: de blokken van KL1 zijn één stuk, met een gat van 35,5 × 45; geen blok van het stuk in het gat", () => {
    const r = berekenTemplate(metVenster(luikjes()));
    const kl = r.blokken.filter((b) => b.code === "KL1");
    expect(kl.length).toBeGreaterThan(1);
    expect(new Set(kl.map((b) => b.stuk)).size).toBe(1);
    const opp = kl.reduce((s, b) => s + (b.max[0] - b.min[0]) * (b.max[2] - b.min[2]), 0);
    expect(opp).toBeCloseTo(75.5 * 85 - 35.5 * 45, 6);
    // de oppervlakte van het gat zelf: niets van de klep
    const x0 = Math.min(...kl.map((b) => b.min[0])) + 20;
    const z1 = Math.max(...kl.map((b) => b.max[2])) - 20;
    const midden: [number, number] = [x0 + 35.5 / 2, z1 - 45 / 2];
    expect(kl.some((b) => b.min[0] < midden[0] && b.max[0] > midden[0] && b.min[2] < midden[1] && b.max[2] > midden[1])).toBe(false);
  });

  it("VN6: de folie is een doorzichtig vlak onder het dek, dat met de klep meedraait; zonder folie geen", () => {
    const r = berekenTemplate(metVenster(luikjes(), { folie: true }));
    const f = r.blokken.filter((b) => b.groep === "folie");
    expect(f).toHaveLength(1);
    const kl = r.blokken.filter((b) => b.code === "KL1");
    expect(f[0]!.materiaal).toBe("papier");
    expect(f[0]!.max[1]).toBeCloseTo(Math.min(...kl.map((b) => b.min[1])), 6);
    expect(f[0]!.max[0] - f[0]!.min[0]).toBeCloseTo(55.5, 6);
    expect(f[0]!.max[2] - f[0]!.min[2]).toBeCloseTo(65, 6);
    expect(kl.map((b) => b.id)).toContain(f[0]!.volgt);
    expect(berekenTemplate(metVenster(luikjes())).blokken.filter((b) => b.groep === "folie")).toEqual([]);
  });
});

describe("Het recept: opening snijden, papier insnijden, folie, spiegel (bouwplan 0.8.7 B, tabel recepten)", () => {
  it("dekking, volgorde en GV; met en zonder folie", () => {
    for (const folie of [false, true]) {
      const o = metVenster(luikjes(), folie ? { folie } : {});
      const r = berekenTemplate(o);
      const s = handleidingStappen(o, r);
      expect(dekking(o, r, s), `folie ${folie}`).toEqual([]);
      expect(volgordeFouten(o, r, s), `folie ${folie}`).toEqual([]);
      expect(gvFouten(o, r, s), `folie ${folie}`).toEqual([]);
    }
  });
});

describe("MU42: de schakelaars Venster en Folie (bediening, door pasToe)", () => {
  it("MU42: op KL1 Venster uit → aan zet de standaard; Folie pas met een venster; uit haalt het weg", async () => {
    const { vensterKeuzes } = await import("../src/boxbuilder/kern/modulair/bediening");
    const o = luikjes();
    const k = vensterKeuzes(o, KLEP)!;
    expect(k.venster.aan).toBe(false);
    expect(k.venster.weigering).toBeUndefined();
    expect(k.folie).toBeNull();
    const met = ok(pasToe(o, k.venster.gereedschap, KLEP));
    expect(klepDek(met).venster).toEqual({ x: 20, y: 20, l: 35.5, b: 45 });
    const k2 = vensterKeuzes(met, KLEP)!;
    expect(k2.venster.aan).toBe(true);
    expect(k2.maat).toEqual({ x: 20, y: 20, l: 35.5, b: 45 });
    expect(k2.folie?.aan).toBe(false);
    const folie = ok(pasToe(met, k2.folie!.gereedschap, KLEP));
    expect(klepDek(folie).venster?.folie).toBe(true);
    expect(vensterKeuzes(folie, KLEP)!.folie?.aan).toBe(true);
    const uit = ok(pasToe(folie, vensterKeuzes(folie, KLEP)!.venster.gereedschap, KLEP));
    expect(klepDek(uit).venster).toBeUndefined();
  });
  it("MU42, VN1: een tussenbodem: de schakelaar grijs met de reden; een cel zonder dek: geen schakelaar", async () => {
    const { vensterKeuzes } = await import("../src/boxbuilder/kern/modulair/bediening");
    const s = voorbeeld("sieradendoos", "nl");
    const pad = Object.keys(berekenTemplate(s).modulair?.dekken?.reduce((a, d) => (d.tussen ? { ...a, [d.pad]: 1 } : a), {} as Record<string, number>) ?? {})[0]!;
    expect(vensterKeuzes(s, pad)?.venster.weigering?.reden).toBeTruthy();
    expect(vensterKeuzes(luikjes(), "0.1.0")).toBeNull();
  });
});

describe("MU42: het venster slepen en schalen op het dek", () => {
  it("MU42: een rand van de plaat schaalt het venster; een hoek verschuift het; stap 1 (fijn 0,1)", async () => {
    const { vensterGreep, sleepVenster } = await import("../src/boxbuilder/kern/modulair/module/venster");
    const r = berekenTemplate(metVenster(luikjes()));
    const k = r.modulair!.kleppen!.find((s) => s.venster)!;
    const x = k.exemplaren[0]!;
    const greep = (n: number) => vensterGreep(r.modulair!, { id: `${x.blok}-g${n}`, stuk: x.blok });
    expect([1, 2, 3, 4, 5, 6, 7, 8].map((n) => greep(n)?.rand)).toEqual(["midden", "voor", "midden", "links", "rechts", "midden", "achter", "midden"]);
    expect(greep(4)?.pad).toBe(KLEP);
    expect(vensterGreep(r.modulair!, { id: x.blok })).toBeNull();
    const v = { x: 20, y: 20, l: 35.5, b: 45 };
    expect(sleepVenster(v, "links", 3.2, 0, false)).toEqual({ x: 23, y: 20, l: 32.5, b: 45 });
    expect(sleepVenster(v, "rechts", -2, 9, false)).toEqual({ x: 20, y: 20, l: 33.5, b: 45 });
    // +z = naar voren: de voorrand van het venster komt dichter bij de voorrand van het dek
    expect(sleepVenster(v, "voor", 0, 2, false)).toEqual({ x: 20, y: 18, l: 35.5, b: 47 });
    expect(sleepVenster(v, "achter", 0, 2, false)).toEqual({ x: 20, y: 20, l: 35.5, b: 43 });
    expect(sleepVenster(v, "midden", 1.44, -1, true)).toEqual({ x: 21.4, y: 21, l: 35.5, b: 45 });
    // dubbelklik (zoals de magneet, MG13): terug naar de standaard; de folie blijft
    const gesleept = ok(pasToe(luikjes(), { soort: "venster", maat: { x: 23, y: 20, l: 32.5, b: 45 }, folie: true }, KLEP));
    expect(klepDek(ok(pasToe(gesleept, { soort: "venster", standaard: true }, KLEP))).venster).toEqual({ ...v, folie: true });
    // de maat gaat door pasToe (VN2): te dicht bij de rand wordt geweigerd
    expect("reden" in pasToe(luikjes(), { soort: "venster", maat: sleepVenster(v, "links", -6, 0, false) }, KLEP)).toBe(true);
  });
});

describe("MU44: Opbouw toont het venster (met de folie) en de magneet op een module", () => {
  it("MU44: klep → venster (folie); klep → magneet (de maat en het paar); zonder: geen knoop", async () => {
    const { opbouwBoom } = await import("../src/boxbuilder/kern/modulair/plaats");
    type K = ReturnType<typeof opbouwBoom>;
    const alle = (o: Ontwerp) => {
      const uit: K[] = [];
      const loop = (k: K) => (uit.push(k), k.kinderen.forEach(loop));
      loop(opbouwBoom(o));
      return uit;
    };
    expect(alle(luikjes()).some((k) => k.soort === "venster" || k.soort === "magneet")).toBe(false);
    const o = ok(pasToe(ok(pasToe(luikjes(), { soort: "venster", aan: true, folie: true }, KLEP)), { soort: "magneet" }, KLEP));
    const klep = alle(o).find((k) => k.soort === "dek" && k.pad === KLEP)!;
    expect(klep.kinderen.map((k) => [k.soort, k.pad, k.folie ?? null, k.magneet ?? null])).toEqual([
      ["magneet", KLEP, null, { vorm: "blok", l: 10, b: 10, d: 1.5, paar: "magneet" }],
      ["venster", KLEP, true, null],
    ]);
  });
});

describe("VN3 (stap J): de spiegel met een gat in het beeld", () => {
  it("een vel met een gat wordt stukken rond het gat; de gatranden zijn rand, de hulplijnen niet", () => {
    const P: [number, number, number][] = [[0, 0, 0], [10, 0, 0], [10, 0, 10], [0, 0, 10]];
    const G: [number, number, number][] = [[3, 0, 3], [7, 0, 3], [7, 0, 7], [3, 0, 7]];
    const st = rondGat(P, [true, false, false, false], [G], normaalVan(P));
    const opp = (p: number[][]) => {
      let a = 0;
      p.forEach((q, i) => {
        const r = p[(i + 1) % p.length]!;
        a += q[0]! * r[2]! - r[0]! * q[2]!;
      });
      return Math.abs(a) / 2;
    };
    let rand = 0;
    let vouw = 0;
    for (const s of st)
      s.punten.forEach((a, i) => {
        const b = s.punten[(i + 1) % s.punten.length]!;
        const l = Math.hypot(a[0] - b[0], a[2] - b[2]);
        if (!s.geenRand?.[i]) rand += l;
        if (s.vouw?.[i]) vouw += l;
      });
    expect(st.reduce((s, x) => s + opp(x.punten), 0)).toBeCloseTo(84);
    expect(rand).toBeCloseTo(40 + 16);
    expect(vouw).toBeCloseTo(10);
  });
});
