// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap G: de punten G-1, G-5, G-9, G-11, G-15, G-16 en G-17 van de
// blinde lezing van de oude kaarten (V913 … V919). Elk besluit wordt op het beeldmodel nagerekend. De modellen worden één keer
// gemaakt, buiten de tests (W1).
import { describe, expect, it } from "vitest";
import { lijmOpVlak } from "../src/boxbuilder/kern/instructie/samenvoegen";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { middenVan } from "../src/boxbuilder/kern/instructie/geometrie";
import { omhulling, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, omgezetteKaarten } from "./helpers/composities";
import { maakBeeldmodel } from "./helpers/eens";

const lijst = [...composities(), ...omgezetteKaarten()];
const model = (kaart: string): Beeldmodel => {
  const o = lijst.find((c) => c.id === `${kaart}@standaard`)!.maak();
  return maakBeeldmodel(o, berekenTemplate(o)).model;
};
const M = Object.fromEntries(["o1-pennenbak", "o2", "omgezet-o2", "o3", "o3a", "o4", "o5", "d2", "d7", "magneetdoos", "bakkentoren", "modulair-toren"].map((k) => [k, model(k)])) as Record<string, Beeldmodel>;
const beelden = (k: string): Beeld[] => M[k]!.stappen.flatMap((s) => s.beelden);
const met = (k: string, sleutel: string): Beeld[] => beelden(k).filter((b) => b.zin.sleutel === sleutel);
const nl = (b: Beeld) => zinTekst(teksten("nl"), b.zin as never);
const en = (b: Beeld) => zinTekst(teksten("en"), b.zin as never);
const actie = (b: Beeld): Blok3D[] => b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
const lengte = (m: { van: Vec3; naar: Vec3 }) => Math.hypot(...m.van.map((w, i) => w - m.naar[i]!));
/** Ligt punt p op lijnstuk a–e? */
const opLijn = (p: Vec3, a: Vec3, e: Vec3) => Math.abs(lengte({ van: a, naar: p }) + lengte({ van: p, naar: e }) - lengte({ van: a, naar: e })) < 0.01;

describe("V913 (G-1): een bak op een plaat van de open kast: van de spleet en van de buitenrand", () => {
  it.each([
    ["o3a", ["K1: 2 mm van de spleet, 6,5 mm van de buitenrand", "K3: 2 mm van de spleet, 3 mm van de buitenrand"]],
    ["o3", ["K1: 2 mm van de spleet, 7 mm van de buitenrand", "K3: 2 mm van de spleet, 3 mm van de buitenrand"]],
    ["o2", ["K1: 2,2 mm van de spleet, 3,3 mm van de buitenrand"]],
    ["magneetdoos", ["K1: 2,2 mm van de spleet, 2,3 mm van de buitenrand"]],
  ])("%s: de zin noemt de plaat en haar randen, niet voor en achter", (k, zinnen) => {
    const b = met(k, "beeld.plaatsSpleetRand");
    expect(b.map((x) => /op (K.*)\.$/.exec(nl(x))![1])).toEqual(zinnen);
    for (const x of b) for (const z of [nl(x), en(x)]) expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
    expect(met(k, "beeld.plaatsVoorAchter")).toEqual([]);
  });
  it.each(["o3", "o3a"])("%s: de maat van de spleet ligt aan de kant van de andere platen, die van de buitenrand aan de vrije kant", (k) => {
    for (const b of met(k, "beeld.plaatsSpleetRand")) {
      const plaat = b.delen.find((d) => d.rol === "gastheer")!.blok;
      const buren = b.delen.map((d) => d.blok).filter((z) => /^K\d$/.test(z.id) && z.id !== plaat.id);
      const kant = Math.sign(middenVan(buren)[2] - middenVan([plaat])[2]);
      for (const m of b.maten) {
        const zij = Math.sign((m.van[2] + m.naar[2]) / 2 - middenVan([plaat])[2]);
        expect(String(m.waarde).replace(".", ",")).toBe(b.zin.waarden![zij === kant ? "spleet" : "rand"]);
      }
    }
  });
});

describe("V914 (G-5): lijm alleen waar karton ligt", () => {
  /** Ligt elk punt van een lijmvlak op het vlak van zijn gastheer? */
  const buiten = (b: Beeld) => b.lijm.filter((l) => {
    const z = b.delen.find((d) => d.blok.id === l.blok)!.blok;
    const v = vlakkenVan(z).find((f) => f.index === l.index)!;
    const uit = lijmOpVlak({ actie: { punten: l.punten! }, gastheer: v, normaal: v.normaal } as never);
    return uit !== l.punten;
  });
  it("d7: op de bovenranden van de wanden, niet over de open bak; met de contour en een loep", () => {
    const [a] = met("d7", "beeld.lijmOp").filter((b) => nl(b).includes("beide platen"));
    expect(a!.lijm).toHaveLength(6);
    expect(buiten(a!)).toEqual([]);
    for (const l of a!.lijm) expect(Math.min(...[0, 2].map((i) => Math.max(...l.punten!.map((p) => p[i]!)) - Math.min(...l.punten!.map((p) => p[i]!))))).toBeCloseTo(2, 6);
    expect(a!.omtrekLijm).toBe(true);
    expect(a!.loepAantal).toBe(6);
  });
  it.each(["bakkentoren", "modulair-toren"])("%s: het lijmvlak op de driehoek DD en op de wanden steekt nergens uit", (k) => {
    const b = beelden(k).filter((x) => x.zin.sleutel.startsWith("beeld.laagIn"));
    expect(b.length).toBeGreaterThan(1);
    expect(b.flatMap(buiten)).toEqual([]);
  });
  it("bakkentoren 13a: op de driehoek is het lijmvlak een driehoek (of de afgesneden hoek)", () => {
    const b = met("bakkentoren", "beeld.laagIn")[0]!;
    const dd = b.lijm.find((l) => l.punten!.every((p) => Math.abs(p[1] - l.punten![0]![1]) < 1e-6))!;
    const opp = (p: Vec3[]) => Math.abs(p.reduce((s, q, i) => s + q[0] * p[(i + 1) % p.length]![2] - p[(i + 1) % p.length]![0] * q[2], 0)) / 2;
    const h = omhulling(actie(b));
    expect(opp(dd.punten!)).toBeLessThan((h.max[0] - h.min[0]) * (h.max[2] - h.min[2]) * 0.6);
  });
  it("de bak van het beeld heet naar de zin, en de wachtende bakken staan op papier rechts van de helften", () => {
    met("bakkentoren", "beeld.laagIn").concat(met("bakkentoren", "beeld.laagInHoog")).forEach((b) => {
      expect(b.namen!.find((n) => n.blokken.includes(actie(b)[0]!.id))).toMatchObject({ rol: "bakNr", nr: b.zin.waarden!.n });
      // (de camera staat voor-rechts of voor-links: op papier rechts is x − z)
      if (!b.camera.endsWith("rechts") || !b.camera.includes("voor")) return;
      const u = (z: Blok3D) => { const h = omhulling([z]); return [h.min[0] - h.max[2], h.max[0] - h.min[2]] as const; };
      const wacht = b.delen.filter((d) => /^L\d/.test(d.blok.id) && Number(/^L(\d)/.exec(d.blok.id)![1]) > Number(b.zin.waarden!.n) && d.rol !== "actie").map((d) => d.blok);
      const helft = b.delen.filter((d) => /^(DD|W[LK])/.test(d.blok.code)).map((d) => d.blok);
      if (wacht.length) expect(Math.min(...wacht.map((z) => u(z)[0]))).toBeGreaterThan(Math.max(...helft.map((z) => u(z)[1])));
    });
  });
  it("een lijmvlak dat al helemaal op de gastheer ligt, blijft hetzelfde; een ander wordt afgesneden", () => {
    const vlak = (p: Vec3[]) => ({ punten: p }) as never;
    const driehoek: Vec3[] = [[0, 0, 0], [100, 0, 0], [0, 0, 100]];
    const klein: Vec3[] = [[10, 0, 10], [20, 0, 10], [20, 0, 20], [10, 0, 20]];
    expect(lijmOpVlak({ actie: vlak(klein), gastheer: vlak(driehoek), normaal: [0, 1, 0] })).toBe(klein);
    const vierkant: Vec3[] = [[0, 1, 0], [100, 1, 0], [100, 1, 100], [0, 1, 100]];
    const uit = lijmOpVlak({ actie: vlak(vierkant), gastheer: vlak(driehoek), normaal: [0, 1, 0] });
    expect(uit.every((p) => p[0] + p[2] < 100.001 && p[1] === 0)).toBe(true);
  });
});

describe("V915 (G-9): de voetlijn, en beide maten in het beeld", () => {
  it.each(["o2", "omgezet-o2", "o3", "o3a", "magneetdoos"])("%s: elke maat loopt van de rand van de plaat tot de voetlijn; één in de loep, één in het beeld zelf", (k) => {
    for (const b of met(k, "beeld.plaatsSpleetRand")) {
      expect(b.maten).toHaveLength(2);
      const plaat = omhulling([b.delen.find((d) => d.rol === "gastheer")!.blok]);
      for (const m of b.maten) {
        expect(lengte(m)).toBeCloseTo(m.waarde, 1);
        const einden = [m.van, m.naar];
        expect(einden.filter((p) => b.richtlijnen.some((r) => Math.abs(r.van[1] - r.naar[1]) < 1e-6 && opLijn(p, r.van, r.naar)))).toHaveLength(1);
        expect(einden.filter((p) => [plaat.min[2], plaat.max[2]].some((z) => Math.abs(p[2] - z) < 0.01))).toHaveLength(1);
      }
      const inLoep = b.maten.filter((m) => [m.van, m.naar].every((p) => lengte({ van: p, naar: b.loep!.midden }) <= b.loep!.straal * 1.05));
      expect(inLoep).toHaveLength(1);
      expect(b.maten.filter((m) => m.toon)).toEqual(b.maten.filter((m) => m !== inLoep[0]));
      expect(b.maten.some((m) => m.buitenLoep || m.einden || m.inVolgende)).toBe(false);
    }
  });
});

describe("V916 (G-11): een maat eindigt op een lijn die er staat", () => {
  it.each(["o1-pennenbak", "o4"])("%s: de voetlijn van het schot loopt over zijn hele lengte; de maat eindigt erop, bij een eind", (k) => {
    const b = met(k, "beeld.inzetFlappenWand")[0]!;
    const m = b.maten.find((x) => x.naam === "wand")!;
    const h = omhulling(actie(b).filter((z) => z.code === "SK"));
    const as = h.max[0] - h.min[0] < h.max[2] - h.min[2] ? 2 : 0;
    const voet = b.richtlijnen.find((r) => Math.abs(r.van[1] - r.naar[1]) < 1e-6 && [m.van, m.naar].some((p) => opLijn(p, r.van, r.naar)))!;
    expect(lengte(voet)).toBeCloseTo(h.max[as]! - h.min[as]!, 3);
    const deel = (m.van[as]! - h.min[as]!) / (h.max[as]! - h.min[as]!);
    expect(Math.min(deel, 1 - deel)).toBeCloseTo(0.12, 6);
  });
  it.each(["bakkentoren", "modulair-toren"])("%s: de hoogte van een bak staat op de wand, van de tafel tot de onderkant van de lijmbaan", (k) => {
    const b = beelden(k).filter((x) => x.zin.sleutel.startsWith("beeld.laagInHoog"));
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) {
      const m = x.maten[0]!;
      expect(lengte(m)).toBeCloseTo(m.waarde, 1);
      expect(x.lijm.some((l) => l.punten!.some((p) => lengte({ van: p, naar: m.naar }) < 0.01))).toBe(true);
    }
  });
  it("T: de zin noemt de bovenkant", () => {
    for (const k of ["o3", "o4"]) expect(nl(met(k, "beeld.plaatTussen")[0]!)).toMatch(/^Lijm T tussen de wanden, de bovenkant [\d,]+ mm onder de bovenrand\.$/);
  });
  it("d2: de maat van MD1 en MD2 staat waar de driehoek op zijn plaats ligt, aan haar punt op de bovenkant", () => {
    expect(met("d2", "beeld.plaatsVoorDeur").map((b) => b.maten.length)).toEqual([0, 0]);
    const na = met("d2", "beeld.aandrukkenMeetVoor");
    expect(na).toHaveLength(2);
    for (const b of na) {
      const h = omhulling(actie(b));
      expect(b.maten[0]!.waarde).toBe(2);
      for (const p of [b.maten[0]!.van, b.maten[0]!.naar]) expect(p[1]).toBeCloseTo(h.max[1], 6);
      expect(b.maten[0]!.van[2]).toBeCloseTo(h.max[2], 6);
    }
  });
});

describe("V917 (G-15): legplanken drogen onder gewicht: niet wrijven", () => {
  it.each(["o5", "d2"])("%s: geen zigzagpijl en geen teken aandrukken, wel drogen; elke mal heeft haar naam", (k) => {
    const b = met(k, "beeld.legplankenAan")[0]!;
    expect(b.pijlen).toEqual([]);
    expect(b.symbolen.map((s) => s.soort)).toContain("drogen");
    expect(b.symbolen.map((s) => s.soort)).not.toContain("aandrukken");
    expect(b.namen!.filter((n) => n.rol === "mal").flatMap((n) => n.blokken).sort()).toEqual(b.delen.filter((d) => d.blok.groep === "mal").map((d) => d.blok.id).sort());
  });
});

describe("V918 (G-16; O-097-64 a): d7: beide platen, met op elke plaat een pijl", () => {
  it("de zinnen zeggen 'beide platen'; elke zigzagpijl ligt boven een plaat BP, geen boven de klep", () => {
    const b = beelden("d7").filter((x) => nl(x).includes("beide platen"));
    expect(b.map(nl)).toEqual(["Smeer lijm op de bak, op de plaats van beide platen.", "Zet beide platen op de bak.", "Druk beide platen aan en laat drogen onder een gewicht."]);
    const aan = b[2]!;
    expect(aan.pijlen).toHaveLength(2);
    aan.pijlen.forEach((p, i) => {
      const h = omhulling([actie(aan)[i]!]);
      for (const q of [p.van, p.naar]) for (const as of [0, 2]) expect(q[as]! > h.min[as]! && q[as]! < h.max[as]!).toBe(true);
    });
  });
});

describe("V919 (G-17): d7: een kap gaat over de doos, niet in een vak", () => {
  it("eigen zinnen, geen opening; de linkerkap komt van links", () => {
    const b = beelden("d7").filter((x) => /^beeld\.kap/.test(x.zin.sleutel));
    expect(b.map(nl)).toEqual(["Schuif de linkerkap over de doos.", "Schuif de rechterkap over de doos.", "Schuif beide kappen tot zij elkaar raken."]);
    expect(b.some((x) => x.vak || x.vakken?.length)).toBe(false);
    expect(b.slice(0, 2).map((x) => Math.sign(middenVan(actie(x))[0]))).toEqual([-1, 1]);
    // zij raken elkaar echt (N15)
    const [l, r] = [-1, 1].map((k) => omhulling(actie(b[2]!).filter((z) => Math.sign(middenVan([z])[0]) === k)));
    expect(l!.max[0]).toBeCloseTo(r!.min[0], 6);
  });
  it("een lade houdt haar vak (V700)", () => {
    expect(met("o4", "beeld.schuifVoor")[0]!.vak).toBeDefined();
  });
});
