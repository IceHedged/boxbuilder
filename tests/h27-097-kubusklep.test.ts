// Ronde 0.9.6 (versie 0.9.7), stap F, pakket V, vraag 5 (O-097-30; H19.4, BK4; V884): de Kubus (D3), het vel van de voor- en
// achterwand van de klep (P6, P7): een verstek op de deellijn. De maat van het vel blijft; geen omslag steekt nog voorbij de wand.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { Punt } from "../src/boxbuilder/kern/uitslag";
import { maakBeeldmodel } from "./helpers/eens";

const met = (maat: Partial<Record<"L" | "W" | "H" | "a" | "b" | "scharnier", number>>, t = 2): Ontwerp => {
  const o = nieuwOntwerpVan("d3", "nl");
  for (const [k, w] of Object.entries(maat)) o.parameters[k] = { ...(o.parameters[k] ?? {}), waarde: w } as (typeof o.parameters)[string];
  o.instellingen.t = t;
  return o;
};
const wanden = (o: Ontwerp, laag = "deksel.buiten") => berekenPapier(o, berekenTemplate(o)).flatMap((v) => v.keuzes.filter((k) => k.laag === laag).flatMap((k) => k.optie.delen)).filter((d) => d.naam.startsWith("voorwand"));

/** Het vel plat (y omlaag): de rechte rand x = zij, de schuine rand door de twee hoeken; vouw elke omslag om. */
function voorbij(o: Ontwerp): number {
  const t = o.instellingen.t!;
  let uit = 0;
  for (const d of wanden(o)) {
    const u = d.uitslag!;
    const om = u.vouwlijnen;
    const schuin = om.find((l) => Math.abs(l.van.x - l.naar.x) > 1 && Math.abs(l.van.y - l.naar.y) > 1)!;
    const [x0, x1] = [Math.min(schuin.van.x, schuin.naar.x), Math.max(schuin.van.x, schuin.naar.x)];
    const L = Math.hypot(schuin.naar.x - schuin.van.x, schuin.naar.y - schuin.van.y);
    const r = [(schuin.naar.x - schuin.van.x) / L, (schuin.naar.y - schuin.van.y) / L] as const;
    const n = r[0] > 0 ? [-r[1], r[0]] as const : [r[1], -r[0]] as const; // naar beneden: de kant van de omslag
    for (const p of u.contour) {
      const diep = (p.x - schuin.van.x) * n[0] + (p.y - schuin.van.y) * n[1];
      const y = schuin.van.y + ((p.x - schuin.van.x) * r[1]) / r[0];
      // een omslag van de zijrand (x buiten de wand): gevouwen ligt hij op de wand ernaast, die op de hoek van de deellijn stopt
      const zij = p.x < x0 - 0.01 ? x0 : p.x > x1 + 0.01 ? x1 : undefined;
      const hoekY = zij === undefined ? 0 : schuin.van.x === zij ? schuin.van.y : schuin.naar.y;
      if (zij !== undefined && diep < o.instellingen.o! - 0.01) uit = Math.max(uit, p.y - hoekY);
      // een omslag van de schuine rand: over de dikte naar binnen (diepte − t); hij blijft tussen de binnenkanten van de zijwanden
      if (Math.abs(diep - o.instellingen.o!) < 0.01 && y < p.y) {
        const x = p.x - n[0] * (2 * diep - t);
        uit = Math.max(uit, x0 + t - x, x - (x1 - t));
      }
    }
  }
  return uit;
}
const vlak = (c: Punt[]) => Math.abs(c.reduce((s, p, i) => { const q = c[(i + 1) % c.length]!; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;

describe("V884: het verstek in het vel van de klep van de Kubus", () => {
  it("de standaard: het vel blijft 144 × 144,479; op de deellijn twee knippen per hoek, boven de twee inkepingen van BK4", () => {
    const [p6, p7] = wanden(met({}));
    expect([p6!.b, p6!.h, p7!.b, p7!.h].map((x) => Math.round(x * 1000) / 1000)).toEqual([144, 144.479, 144, 144.479]);
    expect(p6!.uitslag!.sneden).toHaveLength(2);
    // de scherpe hoek ligt op (15; 114,374): de zij-omslag stopt haaks op de rand
    const c = p6!.uitslag!.contour.map((p) => `${p.x};${p.y}`);
    expect(c).toEqual(expect.arrayContaining(["15;114.374", "0;114.374"]));
    // langs de deellijn: (t + (o − t) × 0,602) / 0,798 = 12,3 terug vanaf de hoek
    const [d, h] = [Math.hypot(114, 86), { x: 15, y: 114.374 }];
    const langs = (2 + 13 * (86 / d)) / (114 / d);
    const punt = { x: h.x + (langs * 114 + 15 * 86) / d, y: h.y + (-langs * 86 + 15 * 114) / d };
    const dicht = Math.min(...p6!.uitslag!.contour.map((q) => Math.hypot(q.x - punt.x, q.y - punt.y)));
    expect(dicht).toBeLessThan(0.01);
    // P7 is het spiegelbeeld
    expect(vlak(p7!.uitslag!.contour)).toBeCloseTo(vlak(p6!.uitslag!.contour), 1);
  });
  it.each([[{}, 2], [{}, 1], [{}, 3], [{ scharnier: 1 }, 2], [{ L: 90, W: 90, H: 90 }, 2], [{ L: 150, W: 150, H: 150 }, 2.5], [{ L: 200, W: 120, H: 100 }, 2], [{ a: 40, b: 70 }, 2], [{ a: 90, b: 20 }, 2]] as const)("%j, karton %s: geen omslag voorbij de wand en geen punt buiten het vel", (maat, t) => {
    const o = met(maat, t);
    // (0,1: de deellijn loopt j/2 van de hoek van de zijwand)
    expect(voorbij(o)).toBeLessThan(0.1);
    for (const d of wanden(o)) for (const p of d.uitslag!.contour) {
      expect(p.x).toBeGreaterThanOrEqual(-0.001);
      expect(p.x).toBeLessThanOrEqual(d.b + 0.001);
      expect(p.y).toBeLessThanOrEqual(d.h + 0.001);
    }
  });
  it("V995 (STOP 3, vraag 8; O-097-57): het vel van de bak (P1, P2) heeft hetzelfde verstek; de velmaat blijft", () => {
    const [p1] = wanden(met({}), "bak.buiten");
    expect(p1!.uitslag!.sneden).toHaveLength(2);
    expect(p1!.uitslag!.verstek).toBe(true);
    expect([p1!.b, Math.round(p1!.h * 1000) / 1000]).toEqual([144, 144.479]);
  });
  it("het vouwbeeld volgt het vel: na het omvouwen ligt geen punt van P6 meer dan 2 buiten de wand", () => {
    const o = met({});
    const { model, fouten } = maakBeeldmodel(o, berekenTemplate(o));
    expect(fouten).toEqual([]);
    const vouw = model.stappen.find((s) => s.id.startsWith("klep.buiten"))!.beelden.filter((b) => b.soort === "vouwen" && b.papier.some((p) => p.id.startsWith("P6:")));
    const punten = vouw.at(-1)!.papier.filter((p) => p.id.startsWith("P6:") && p.rol === "omslag").flatMap((p) => p.punten);
    // de wand is 114 breed (−57 … 57); de omslag van 15 stak 18 en 25 uit
    expect(Math.max(...punten.map((q) => Math.abs(q[0])))).toBeLessThan(59);
  });
});
