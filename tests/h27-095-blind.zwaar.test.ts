// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap G (MT57, MH13): het herstel na de blinde lezer
// (docs/0.9.5/blinde-lezer.md, G-1 … G-7, en na de tweede lezing G-17 … G-20). Eerst rood (MT50). Alleen de nieuwe keuzes van 0.9.5 (een frontplaat, een
// ruimte in een lade, een lade in een losse bak, een LK-groep) veranderen; oude ontwerpen houden hun beelden (G22).
// Zwaar: het beeldmodel van elk ontwerp > 1 s (in test:zwaar:boxbuilder).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { matrix095Lades } from "./helpers/composities";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const uitReeks = (id: string) => () => matrix095Lades().find((c) => c.id === id)!.maak();
const bron: Record<string, () => Ontwerp> = {
  ladekastje: () => voorbeeld("ladekastje", "nl"),
  "in-bak": () => nieuweOntwerpen095().find(([n]) => n === "lade in een bak met een ruimte")![1],
  "lade-012": uitReeks("modulair-lade-012@klein"),
  "lade-008": uitReeks("modulair-lade-008@klein"),
  "lade-016": uitReeks("modulair-lade-016@klein"),
  "lade-001": uitReeks("modulair-lade-001@standaard"),
  "lade-009": uitReeks("modulair-lade-009@groot"),
  "lade-023": uitReeks("modulair-lade-023@klein"),
  "lade-024": uitReeks("modulair-lade-024@groot"),
  "lade-029": uitReeks("modulair-lade-029@groot"),
  "lade-010": uitReeks("modulair-lade-010@standaard"),
  "lade-014": uitReeks("modulair-lade-014@groot"),
  "lade-021": uitReeks("modulair-lade-021@klein"),
  sieradendoos: () => voorbeeld("sieradendoos", "nl"),
};
const cache = new Map<string, ReturnType<typeof maakBeeldmodel>["model"]>();
const model = (naam: string) => {
  if (!cache.has(naam)) {
    const o = vulBekleding(bron[naam]!());
    cache.set(naam, maakBeeldmodel(o, berekenTemplate(o)).model);
  }
  return cache.get(naam)!;
};
const beelden = (naam: string, stap: RegExp): Beeld[] => {
  const st = model(naam).stappen.filter((s) => stap.test(s.id));
  expect(st.length, `${naam}: ${String(stap)}`).toBeGreaterThan(0);
  return st.flatMap((s) => s.beelden);
};
const min = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lengte = (a: Vec3) => Math.hypot(...a);
const blok = (b: Beeld, test: (code: string, id: string) => boolean) => b.delen.find((d) => !d.geest && test(d.blok.code ?? "", d.blok.id))!.blok;

describe("G-1: de lade in de losse bak helemaal in: de pijl duwt tegen het front, niet tegen het lusje (LN1)", () => {
  it("lade in een bak: het actiedeel is alleen het front; de pijl eindigt op het front, naast het lusje", () => {
    const b = beelden("in-bak", /^samen\.ladePassen$/).find((x) => x.zin.sleutel === "beeld.schuifIn")!;
    const actie = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
    expect(actie.map((z) => z.code)).toEqual(["LV1"]);
    const lusje = blok(b, (_c, id) => id.startsWith("lusje-"));
    const p = b.pijlen[0]!.naar;
    // (de lade opent naar rechts: het front ligt haaks op x; langs z ligt de pijl ten minste 10 van het lusje)
    expect(p[0]).toBeCloseTo(actie[0]!.max[0], 1);
    expect(Math.max(lusje.min[2] - p[2], p[2] - lusje.max[2])).toBeGreaterThan(10);
  }, 60000);
});

describe("G-2: het lusje door de gleuf (LT4, B8): de pijl eindigt op de gleuf, de gleuf is te zien", () => {
  it.each(["lade-012", "in-bak"])("%s: pijl van het lusje tot 4 voor het midden van de gleuf; het lusje hangt ten minste 20 van het front", (naam) => {
    const b = beelden(naam, /\.lusje$/).find((x) => x.zin.sleutel === "beeld.lusjeDoor")!;
    const gleuf = b.richtlijnen[0]!;
    const midden = gleuf.van.map((v, i) => (v + gleuf.naar[i]!) / 2) as Vec3;
    const pijl = b.pijlen[0]!;
    expect(pijl.vast).toBe("eind");
    // V924 (0.9.7, stap G, G-6): bij elke lade zoals in V636 (1): de punt van de pijl bedekte de gleuf
    expect(lengte(min(pijl.naar, midden))).toBeCloseTo(4, 6);
    expect(b.beweging!.afstand).toBeGreaterThanOrEqual(20);
    // de loep (als die er is) toont het lusje én de gleuf
    expect(b.loepPunten?.length ?? 0).toBeGreaterThan(0);
  }, 60000);
  it.each(["lade-012", "in-bak", "lade-016"])("%s: het front met de gleuf staat naar de kijker, bij het snijden en bij het insteken", (naam) => {
    for (const b of beelden(naam, /\.lusje$/).filter((x) => /lusjeSnede|lusjeDoor/.test(x.zin.sleutel))) {
      const weg = beelden(naam, /\.lusje$/).find((x) => x.zin.sleutel === "beeld.lusjeDoor" && x.id.slice(0, -1) === b.id.slice(0, -1))!.beweging!.richting;
      const kijk: Vec3 = [b.camera.includes("rechts") ? -1 : 1, 0, b.camera.includes("voor") ? -1 : 1];
      // (de beweging gaat naar het front, dus van de kijker af)
      expect(weg[0] * kijk[0] + weg[1] * kijk[1] + weg[2] * kijk[2], b.id).toBeGreaterThan(0.1);
    }
  }, 60000);
  it("lade-012: de gleuf door plaat en front heeft twee maten: van de zijrand en van de onderrand", () => {
    const b = beelden("lade-012", /\.lusje$/)[0]!;
    expect(b.zin.sleutel).toBe("beeld.lusjeSnedeFrontplaat");
    const plaat = blok(b, (c) => c === "LF1");
    const onder = b.maten.find((m) => m.naam === "o")!;
    expect(onder.waarde).toBeCloseTo(b.richtlijnen[0]!.van[1] - plaat.min[1], 1);
    expect(String(b.zin.waarden!.o)).toBe(String(onder.waarde).replace(".", ","));
    for (const t of [nl, en] as Record<string, string>[]) expect(t["beeld.lusjeSnedeFrontplaat"]).toContain("{o}");
  }, 60000);
});

describe("G-2, tweede lezing (O-095-15): de gleuf in het front van een lade in een losse bak", () => {
  it("in-bak: ook de hoogte vanaf de onderrand; het bekleedpapier van het front is te zien", () => {
    const b = beelden("in-bak", /\.lusje$/)[0]!;
    expect(b.zin.sleutel).toBe("beeld.lusjeSnedeHoogte");
    const front = blok(b, (c, id) => c === "LV1" && b.delen.some((d) => d.blok.id === id && d.rol === "actie"));
    const o = b.maten.find((m) => m.naam === "o")!;
    expect(o.waarde).toBeCloseTo(b.richtlijnen[0]!.van[1] - front.min[1], 1);
    const vel = b.papier.filter((p) => p.vastOp?.startsWith(`${front.id}#`));
    expect(vel.length).toBeGreaterThan(0);
    expect(vel.filter((p) => p.geest).map((p) => p.id)).toEqual([]);
    for (const t of [nl, en] as Record<string, string>[]) for (const v of ["{l}", "{p}", "{o}", "{front}"]) expect(t["beeld.lusjeSnedeHoogte"]).toContain(v);
  }, 60000);
  // V711 (0.9.7, stap C1; besluit 4a bij STOP 1): de zin van een lade van voor 0.9.5 noemt nu ook de hoogte
  it("sieradendoos (oud): ook de hoogte", () => {
    expect(beelden("sieradendoos", /\.lusje$/)[0]!.zin.sleutel).toBe("beeld.lusjeSnedeHoogte");
  }, 60000);
});

describe("G-3: hoeken afknippen van de frontplaat (FP3, V479): de maat ligt in het vlak van het vel, van de hoek naar buiten", () => {
  it.each([["ladekastje", 4.2], ["lade-008", 5.7], ["lade-016", 2.1]] as [string, number][])("%s: %d mm, haaks op de knip", (naam, maat) => {
    const b = beelden(naam, /^frontplaat1\.front:/).find((x) => x.zin.sleutel === "beeld.hoeken")!;
    const m = b.maten[0]!;
    expect(m.waarde).toBe(maat);
    const lf = blok(b, (c) => c.startsWith("LF"));
    const dun = [0, 1, 2].reduce((a, i) => (lf.max[i]! - lf.min[i]! < lf.max[a]! - lf.min[a]! ? i : a), 0);
    const r = min(m.naar, m.van);
    // in het vlak van de plaat, onder 45°
    expect(Math.abs(r[dun]!)).toBeLessThan(1e-6);
    const [u, v] = [0, 1, 2].filter((i) => i !== dun) as [number, number];
    expect(Math.abs(r[u]!)).toBeCloseTo(Math.abs(r[v]!), 6);
    // van een hoek van de plaat naar buiten: een bovenhoek (die is in elke camera te zien, ook als het vel achter het karton ligt)
    expect(r[1]).toBeGreaterThan(0);
    for (const i of [u, v]) {
      const hoog = r[i]! > 0;
      expect(m.van[i]!).toBeCloseTo(hoog ? lf.max[i]! : lf.min[i]!, 6);
    }
  }, 60000);
});

describe("G-4: het buitenvel van een LK-groep en van een losse bak met een lade: het vel, niet de wand", () => {
  it.each(["lade-016", "ladekastje"])("%s: elk beeld van de strook heeft de P-code van het vel, in het beeld en in de zin", (naam) => {
    const bs = beelden(naam, /^bak\.buiten:bak\.buiten/).filter((x) => /strook/i.test(x.zin.sleutel));
    expect(bs.length).toBeGreaterThan(1);
    for (const b of bs) {
      expect(b.actieNaam?.code, b.id).toMatch(/^P\d+$/);
      expect(b.zin.vel, b.id).toBe(b.actieNaam!.code);
    }
  }, 60000);
  it("in-bak: de band om de losse bak gaat om de hoek, niet omhoog", () => {
    const z = beelden("in-bak", /^losseBak1\.buiten:/).map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.bandOmHoek");
    expect(z).not.toContain("beeld.vouwOp");
    expect(z.filter((k) => k.startsWith("beeld.strookWand"))).toEqual([]);
    for (const t of [nl, en] as Record<string, string>[]) expect(t["beeld.bandOmHoek"]).toContain("{plaat}");
  }, 60000);
});

describe("G-5: de losse hoekjes bij een opening (45°, BK1) blijven na het insmeren niet op de tafel liggen", () => {
  it.each([["ladekastje", /^bak\.buiten:bak\.buiten/], ["in-bak", /^losseBak1\.buiten:/]] as [string, RegExp][])("%s: na het eerste beeld geen los driehoekje", (naam, stap) => {
    const bs = beelden(naam, stap);
    const vel = bs[0]!.papier.find((p) => p.lijm)!.id.split(":")[0]!;
    const hoekjes = (b: Beeld) => b.papier.filter((p) => p.id.startsWith(`${vel}:`) && !p.geest && p.punten.length === 3 && lengte(min(p.punten[1]!, p.punten[0]!)) < 20 && lengte(min(p.punten[2]!, p.punten[0]!)) < 20).map((p) => p.id);
    expect(bs.slice(1).flatMap((b) => hoekjes(b).map((id) => `${b.id} ${id}`))).toEqual([]);
  }, 60000);
});

describe("G-6: het vel om de ladeplank gaat om de voorrand (LK1), niet over de bovenrand", () => {
  it("ladekastje", () => {
    const z = beelden("ladekastje", /^legplank\.buiten:/).map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.vouwOmVoorrand");
    expect(z).not.toContain("beeld.vouwOverRand");
  }, 60000);
  // Tweede lezing (g2, 018, 019, 026): "vouw het vel dubbel": de plank was niet te zien
  it("ladekastje: de plank komt op de lijm van het vel; daarna gaat het vel over de plank, met de code van de plank", () => {
    const bs = beelden("ladekastje", /^legplank\.buiten:/);
    const leg = bs.find((b) => b.zin.sleutel === "beeld.plankOpVel")!;
    expect(leg.delen.filter((d) => d.rol === "actie").map((d) => d.blok.code)).toEqual(["LG1"]);
    expect(leg.papier.every((p) => p.lijm && p.lijmkant![1] > 0.99)).toBe(true);
    expect(leg.zin.waarden!.code).toMatch(/^P\d+$/);
    const laag = blok(leg, (c) => c === "LG1").min[1];
    expect(Math.max(...leg.papier.flatMap((p) => p.punten.map((q) => q[1])))).toBeLessThan(laag);
    const om = bs.find((b) => b.zin.sleutel === "beeld.vouwOmVoorrand")!;
    expect(om.zin.waarden!.plaat).toBe("LG1");
    expect(om.codeNaast).toContain("LG1");
    // de helft die omgaat, komt boven op de plank
    const plank = blok(om, (c) => c === "LG1");
    expect(Math.max(...om.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[1])))).toBeGreaterThanOrEqual(plank.max[1] - 0.01);
    for (const t of [nl, en] as Record<string, string>[]) {
      expect(t["beeld.vouwOmVoorrand"]).toContain("{plaat}");
      expect(t["beeld.plankOpVel"]).toContain("{code}");
    }
  }, 60000);
});

describe("G-20 (tweede lezing, g2-019; LK1, B10): het vel van een ladeplank vouwt om de zichtbare rand (de kant van de lades)", () => {
  it.each([["ladekastje", [0, 1]], ["lade-008", [0, 1]], ["lade-010", [-1, 0]], ["lade-014", [0, -1]], ["lade-021", [1, 0]]] as [string, [number, number]][])("%s", (naam, [nx, nz]) => {
    const b = beelden(naam, /^legplank\.buiten:/).find((x) => x.zin.sleutel === "beeld.vouwOmVoorrand")!;
    const plank = blok(b, (c) => c === "LG1");
    const v = b.vouwen![0]!;
    const af = [0, 2].map((i) => (v.van[i]! + v.naar[i]!) / 2 - (plank.min[i]! + plank.max[i]!) / 2) as [number, number];
    expect(af[0] * nx + af[1] * nz).toBeGreaterThan(20);
  }, 60000);
});

describe("G-17 (tweede lezing, g2-007; LN1, BK1): de band om een losse bak met een lade", () => {
  const stap = /^losseBak1?\.buiten:/;
  it("in-bak: het begin tegen een wand, dan om de hoek langs elke volgende wand, elke wand met haar code", () => {
    const bs = beelden("in-bak", stap);
    expect(bs.find((b) => b.zin.sleutel === "beeld.bandBegin")!.zin.waarden).toMatchObject({ code: "P2", plaat: "MB1" });
    expect(bs.filter((b) => b.zin.sleutel === "beeld.bandOmHoek").map((b) => b.zin.waarden!.plaat)).toEqual(["WB1", "MB1", "MC1"]);
  }, 60000);
  // (de opening achter, links, rechts en voor: het vel lag ook ondersteboven of vanaf de wand ertegenover)
  it.each(["in-bak", "lade-001", "lade-009", "lade-023", "lade-024", "lade-029"])("%s: geen omslag door een wand of door de bodem; de opening van het vel ligt bij de opening van de bak", (naam) => {
    const bs = beelden(naam, stap);
    const vel = `${bs.find((b) => b.zin.sleutel === "beeld.bandBegin")!.zin.waarden!.code}:`;
    const b = bs.filter((x) => x.zin.sleutel === "beeld.omslagBoven" && x.papier.some((p) => p.id.startsWith(vel))).at(-1)!;
    const karton = b.delen.map((d) => d.vol ?? d.blok).filter((z) => z.materiaal === "karton");
    const lo = [0, 1, 2].map((i) => Math.min(...karton.map((z) => z.min[i]!)));
    const hi = [0, 1, 2].map((i) => Math.max(...karton.map((z) => z.max[i]!)));
    const panelen = b.papier.filter((p) => p.id.startsWith(vel) && !p.id.endsWith(":voor"));
    const eruit = panelen.filter((p) => p.punten.some((q) => q.some((w, i) => w < lo[i]! - 3 || w > hi[i]! + 3)));
    expect(eruit.map((p) => p.id)).toEqual([]);
    // de omslagen onder de bodem liggen plat onder de bodem: drie wanden (de vierde is de opening)
    expect(panelen.filter((p) => p.punten.every((q) => Math.abs(q[1] - lo[1]!) < 0.6)).length).toBeGreaterThanOrEqual(3);
    // het midden van de opening onder WB1 is vrij; dezelfde plek op de wand ertegenover is bekleed
    const wb = karton.find((z) => z.code === "WB1")!;
    const as = wb.max[0] - wb.min[0] < 5 ? 0 : 2;
    const dwars = 2 - as;
    const y0 = (lo[1]! + wb.min[1]) / 2;
    const m0 = (lo[dwars]! + hi[dwars]!) / 2;
    const opVlak = (vlak: number) => panelen.filter((p) => {
      if (!p.punten.every((q) => Math.abs(q[as]! - vlak) < 1.5)) return false;
      let binnen = false;
      p.punten.forEach((q, i) => {
        const r = p.punten[(i + 1) % p.punten.length]!;
        if (q[1] > y0 !== r[1] > y0 && m0 < ((r[dwars]! - q[dwars]!) * (y0 - q[1])) / (r[1] - q[1]) + q[dwars]!) binnen = !binnen;
      });
      return binnen;
    }).length;
    const bijLo = Math.abs(wb.min[as]! - lo[as]!) < 0.5;
    expect(opVlak(bijLo ? lo[as]! : hi[as]!)).toBe(0);
    expect(opVlak(bijLo ? hi[as]! : lo[as]!)).toBeGreaterThan(0);
  }, 60000);
});

describe("G-18 (tweede lezing, g2-011, g2-025; FP3): de hoeken afknippen: de oranje lijn loopt ook langs de knip", () => {
  it.each(["ladekastje", "lade-008", "lade-016"])("%s: elk stuk van de omslag is een actiedeel, ook de hoekjes", (naam) => {
    const b = beelden(naam, /^frontplaat1\.front:/).find((x) => x.zin.sleutel === "beeld.hoeken")!;
    expect(b.papier.filter((p) => !p.actie).length).toBe(1);
  }, 60000);
});

describe("G-19 (tweede lezing, g2-006): de omslagen onder de bodem en om de opening in één beeld: de zin noemt beide", () => {
  it.each([["ladekastje", /^bak\.buiten:bak\.buiten/], ["in-bak", /^losseBak1\.buiten:/]] as [string, RegExp][])("%s", (naam, stap) => {
    const z = beelden(naam, stap).map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.omslagOnderOpening");
    expect(z).not.toContain("beeld.omslagOpening");
  }, 60000);
});

describe("G-10, G-13 (tweede lezing, g2-003, g2-020; LN1): de lade in de losse bak passen", () => {
  it("in-bak: de lussen en het lusje hebben hun naam; bij helemaal in staat geen meet na zonder maat", () => {
    const bs = beelden("in-bak", /^samen\.ladePassen$/);
    for (const k of ["beeld.schuifIn", "beeld.ladeLooptIn"]) {
      const b = bs.find((x) => x.zin.sleutel === k)!;
      expect(b.namen?.map((n) => n.rol), k).toEqual(["lus", "lusje"]);
      expect(b.symbolen.map((x) => x.soort), k).not.toContain("meetNa");
    }
  }, 60000);
});

describe("G-7: de frontplaat aandrukken: het lijmvlak van het front blijft te zien naast de plaat (FP3)", () => {
  it.each(["ladekastje", "lade-008"])("%s: de plaat hangt ten minste 35 van het front", (naam) => {
    const b = beelden(naam, /^samen\.frontplaatPassen/).find((x) => x.zin.sleutel === "beeld.frontplaatDrukken")!;
    expect(b.beweging!.afstand).toBeGreaterThanOrEqual(35);
  }, 60000);
});

describe("G22: een oude kaart met een lade houdt haar beelden", () => {
  it("sieradendoos: de oude zinnen en de oude pijlen", () => {
    const alle = model("sieradendoos").stappen.flatMap((s) => s.beelden);
    const sleutels = new Set(alle.map((b) => b.zin.sleutel));
    for (const s of ["beeld.bandOmHoek", "beeld.vouwOmVoorrand", "beeld.plankOpVel", "beeld.bandBegin", "beeld.omslagOnderOpening"]) expect(sleutels.has(s)).toBe(false);
    // V711 (0.9.7, stap C1; O-095-15): de snede noemt voortaan ook haar hoogte
    expect(sleutels.has("beeld.lusjeSnedeHoogte")).toBe(true);
    const lusje = alle.find((b) => b.zin.sleutel === "beeld.lusjeDoor")!;
    // V924 (0.9.7, stap G, G-6): het beeld van het lusje is dat van de nieuwe vormen: de pijl eindigt voor de snede
    expect(lusje.pijlen[0]!.vast).toBe("eind");
    expect(alle.find((b) => b.zin.sleutel === "beeld.schuif")!.delen.filter((d) => d.rol === "actie").length).toBe(2);
  }, 60000);
});
