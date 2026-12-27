// 0.9.7, stap C1, mechanisme T7 "doorzichtig" en grijs: V742 … V747 (O-095-23, PH-095-17, PH-095-20, O-096-96 c en e).
import { beforeAll, describe, expect, it } from "vitest";
import { maakBeeldmodel } from "./helpers/eens";
import type { Beeld, Beeldmodel, Materiaal } from "../src/boxbuilder/kern/instructie/handeling";
import { buitenVel } from "../src/boxbuilder/kern/instructie/werkstuk";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { perLade } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Vec3 } from "../src/boxbuilder/kern/ruimte";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg, wegGesneden } from "../src/boxbuilder/teken/beeld";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities } from "./helpers/composities";
import { LADETORENS } from "./helpers/ladetorens";

const tk = teksten("nl");
const kaart = (id: string): Ontwerp => composities().find((c) => c.id === id)!.maak();
const bouw = (o: Ontwerp): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o)).model;
const alle = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);
const svgVan = (m: Beeldmodel, b: Beeld): string => {
  const x = m.stappen.flatMap((s) => kadersVanStap(s)).find((y) => y.beeld === b)!;
  return beeldSvg(b, tekenInstelling(m, tk, x.kader));
};
const hoog = (b: Beeld["papier"][number]) => Math.max(...b.punten.map((q) => q[1]));

const kleur = (m: Materiaal): string => (m.soort === "karton" ? "karton" : m.kleur);

let toren: Beeldmodel;
let naaidoos: Beeldmodel;
beforeAll(() => {
  toren = bouw(LADETORENS["het voorbeeld (5 lades per romp)"]!());
  naaidoos = bouw(kaart("modulair-naaidoos@standaard"));
}, 30_000);

describe("O-096-96 c, PH-095-17 (V742): beklede wanden houden de kleur van hun papier", () => {
  it("de bak die op het vel gaat, houdt haar papier: geen vel op de bak is een geest", () => {
    const bs = alle(toren).filter((b) => b.papier.some((p) => p.opActie) && b.papierMetActie);
    expect(bs.length).toBeGreaterThan(0);
    for (const b of bs) expect(b.papier.filter((p) => p.opActie && p.geest).map((p) => `${b.id} ${p.id}`)).toEqual([]);
  });
  it("de bak houdt haar contour in de actiekleur, ook waar het papier over een ribbe ligt (BT1)", () => {
    const b = alle(toren).find((x) => x.papierMetActie && x.papier.some((p) => p.opActie))!;
    const op = b.papier.find((p) => p.opActie && p.punten.every((q) => Math.abs(q[0] - p.punten[0]![0]) < 0.5) && p.punten.length >= 4)!;
    expect(op).toBeDefined();
    const lengte = (m: Beeldmodel, x: Beeld): number => [...svgVan(m, x).matchAll(/<path d="([^"]*)"[^>]*data-actie="1"/g)].flatMap((z) => [...z[1]!.matchAll(/M([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+)/g)]).reduce((n, z) => n + Math.hypot(+z[1]! - +z[3]!, +z[2]! - +z[4]!), 0);
    const met = lengte(toren, b);
    // (een kopie: het model uit `eens` is gedeeld)
    const kopie = structuredClone(toren);
    const kaal = alle(kopie).find((x) => x.id === b.id)!;
    kaal.papier = kaal.papier.filter((p) => !p.opActie);
    const zonder = lengte(kopie, kaal);
    expect(met).toBeGreaterThan(0.95 * zonder);
  });
  it("bij binnen bekleden zweeft geen papier boven een laag afgesneden wand", () => {
    for (const m of [toren, naaidoos]) {
      const bs = alle(m).filter((b) => b.delen.some((d) => d.doorsnede && d.vol && !d.vol.prisma && !d.vol.vorm));
      expect(bs.length).toBeGreaterThan(0);
      for (const b of bs)
        for (const d of b.delen.filter((x) => x.doorsnede && x.vol && !x.vol.prisma && !x.vol.vorm))
          for (const p of b.papier.filter((x) => x.vastOp?.split("#")[0] === d.blok.id && !x.actie)) expect(hoog(p), `${b.id} ${p.id}`).toBeLessThanOrEqual(d.blok.max[1] + 0.01);
    }
  });
  it("de bovenrand van het buitenvel blijft te zien boven het binnenvel, tot en met het laatste beeld van de bak", () => {
    // H15.3: het binnenvel van de bak komt niet tot de rand; het blauw erboven verdween
    const b = alle(naaidoos).find((x) => x.zin.sleutel === "beeld.schottenIn" || x.papier.some((p) => p.rand && p.vastOp?.startsWith("B1#")))!;
    const rand = b.papier.filter((p) => p.rand && p.vastOp?.startsWith("B1#"));
    expect(rand.length).toBeGreaterThan(0);
    const wand = b.delen.find((d) => d.blok.id === "B1")!;
    expect(Math.max(...rand.map(hoog))).toBeCloseTo((wand.vol ?? wand.blok).max[1], 3);
  });
  it("de rest van een ouder vel verandert de camera niet (dek met deur: steunen zetten)", () => {
    // (nakijker van T7: 25b sprong naar de voorkant, tussen 25a en 25c van achteren)
    const m = bouw(kaart("modulair-dekDeurWand@standaard"));
    const bs = alle(m).filter((b) => /^25[abc]$/.test(b.id));
    expect(bs.map((b) => b.zin.sleutel.startsWith("beeld."))).toEqual([true, true, true]);
    expect(new Set(bs.map((b) => b.camera)).size).toBe(1);
  });
  it("buitenVel: het stuk voorbij de rand van het nieuwe vel; minder dan 5 mm is niets", () => {
    const vlak = (y0: number, y1: number): Vec3[] => [[0, y0, 0], [100, y0, 0], [100, y1, 0], [0, y1, 0]];
    const r = buitenVel(vlak(80, 100), [vlak(0, 90)]);
    expect([Math.min(...r.map((q) => q[1])), Math.max(...r.map((q) => q[1]))]).toEqual([90, 100]);
    expect(buitenVel(vlak(80, 100), [vlak(0, 98)])).toEqual([]);
    expect(buitenVel(vlak(20, 40), [vlak(0, 90)])).toEqual([]);
    // een flap in de hoek (12 breed) laat de strook heel; de wand erna snijdt haar af op 90, over de hele breedte
    const flap: Vec3[] = [[0, 0, 0], [12, 0, 0], [12, 88, 0], [0, 88, 0]];
    for (const vellen of [[flap, vlak(0, 90)], [vlak(0, 90), flap]]) {
      const h = buitenVel(vlak(80, 100), vellen);
      expect([0, 1].map((i) => [Math.min(...h.map((q) => q[i]!)), Math.max(...h.map((q) => q[i]!))])).toEqual([[0, 100], [90, 100]]);
    }
  });
  it("de rand loopt door tot in de hoeken, ook boven de smalle flap van het binnenvel", () => {
    // (nakijker van T7: naast de flap van 12 breed bleef in beide hoeken een stuk zonder blauw over)
    const b = alle(naaidoos).find((x) => x.papier.some((p) => p.rand && p.vastOp?.startsWith("C1#")))!;
    const wand = b.delen.find((d) => d.blok.id === "C1")!.blok;
    for (const p of b.papier.filter((x) => x.rand && x.vastOp?.startsWith("C1#"))) {
      const z = p.punten.map((q) => q[2]);
      expect(Math.min(...z), p.id).toBeCloseTo(wand.min[2], 3);
      expect(Math.max(...z), p.id).toBeCloseTo(wand.max[2], 3);
    }
  });
});

describe("PH-095-20 (V743): het binnenvel van de kast ligt ook in de spleten", () => {
  it("na het binnenvel hebben de binnenstroken de kleur van dat vel", () => {
    const na = alle(naaidoos).filter((b) => b.groep === "samen.bakOpKast");
    expect(na.length).toBeGreaterThan(0);
    const r = berekenTemplate(kaart("modulair-naaidoos@standaard"));
    const stroken = (r.linnenScharnieren ?? []).filter((x) => x.zijde === "binnen").flatMap((x) => x.stroken.map((s) => s.id));
    expect(stroken.length).toBeGreaterThan(0);
    for (const b of na) {
      const plaat = b.delen.find((d) => d.blok.id === "K2")!.bekleed!.map((x) => kleur(x.materiaal));
      const delen = b.delen.filter((d) => stroken.includes(d.blok.id));
      expect(delen.length, b.id).toBeGreaterThan(0);
      for (const d of delen) expect(new Set(d.bekleed!.map((x) => kleur(x.materiaal))).size).toBe(1);
      for (const d of delen) expect(plaat).toContain(kleur(d.bekleed![0]!.materiaal));
      for (const d of delen) expect(d.bekleed![0]!.materiaal.soort).toBe("papier");
    }
  });
});

describe("O-095-23 (V745): de doorzichtige bodem houdt zijn code", () => {
  it("bij de omslagen onder de bodem staat de code van de bodem in het beeld", () => {
    const bs = alle(toren).filter((b) => /^beeld\.omslagOnder(Bodem|EnBoven|Opening|$)/.test(b.zin.sleutel) && b.delen.some((d) => b.codeGeest?.includes(d.blok.id) && d.geest));
    expect(bs.length).toBeGreaterThan(0);
    for (const b of bs) {
      const code = b.delen.find((d) => b.codeGeest!.includes(d.blok.id))!.blok.code!;
      expect(svgVan(toren, b), b.id).toContain(`>${code}</text>`);
    }
  });
});

describe("O-096-96 e (V746): de ladeplanken en de afgesneden wand", () => {
  it("de afgesneden wand heeft een streeplijn en het beeld het teken doorzichtig", () => {
    const bs = alle(toren).filter((b) => b.groep === "samen.legplankenPlaatsen" && b.delen.some((d) => d.doorsnede));
    expect(bs.length).toBe(2);
    for (const b of bs) {
      expect(wegGesneden(b).map((d) => d.blok.id)).toEqual(["C2"]);
      const svg = svgVan(toren, b);
      expect(svg.match(/data-weg="1"/g)).toHaveLength(1);
      expect(svg).toContain('data-symbool="geest"');
    }
  });
});

describe("K14, HL8 (V744): papier per lade: het vel van lade 2 en 3 ligt in zijn eigen lade", () => {
  it("elke aangedrukte wand van een binnenvel ligt tegen een plaat van het beeld", () => {
    const o = perLade(nieuwOntwerpVan("o5", "nl"));
    const m = bouw(o);
    const bs = alle(m).filter((b) => b.zin.sleutel === "beeld.binnenWand" && b.papier.some((p) => p.actie));
    const mis = bs.flatMap((b) => b.papier.filter((p) => p.actie && !p.geest).filter((p) => {
      const c = [0, 1, 2].map((i) => p.punten.reduce((a, q) => a + q[i]! / p.punten.length, 0));
      return !b.delen.some((d) => { const z = d.vol ?? d.blok; return z.materiaal === "karton" && [0, 1, 2].every((i) => c[i]! > z.min[i]! - 1 && c[i]! < z.max[i]! + 1); });
    }).map((p) => `${b.id} ${p.id}`));
    expect(bs.length).toBeGreaterThan(6);
    expect(mis).toEqual([]);
  });
});

describe("K14, HL8 (V744): \"schuif de lade erin\" met papier per lade", () => {
  it.each(["o5", "d2", "d6"] as const)("%s: dezelfde camera als met één papier voor alle lades", (t) => {
    const cameras = (o: Ontwerp) => alle(bouw(o)).filter((b) => /^beeld\.schuif/.test(b.zin.sleutel)).map((b) => b.camera);
    const o = nieuwOntwerpVan(t, "nl");
    const een = cameras(o);
    expect(een.length).toBeGreaterThan(0);
    expect(cameras(perLade(o))).toEqual(een);
  });
});

describe("TS1, BC22 (V747): vier wanden tegen de rand van de bodem", () => {
  it.each(["nl", "en"] as const)("de zin met vier codes heeft ten hoogste 15 woorden (%s)", (taal) => {
    const zinnen = alle(bouw(nieuwOntwerpVan("veelhoek", "nl"))).filter((b) => b.zin.sleutel === "beeld.wandenTegenRandKort").map((b) => zinTekst(teksten(taal), b.zin));
    expect(zinnen.length).toBeGreaterThan(0);
    for (const z of zinnen) expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
  });
});
