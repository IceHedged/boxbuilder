// 27.35 (0.9.12, fase D en E; hoofdstuk 8 en 10 van het plan): de voorbeelden van de opbouw (doos 6, doos 2, de doos met
// uitneembare bak, doos 4, doos 5, het proefstuk van de trap en doos 1 met de kap), elk in drie maten, door de matrix: rekenen zonder melding
// (of een weigering met reden), elk kartonblok een plaat in de stuklijst, geen twee blokken door elkaar (dicht: INV1; de
// baan: KB5; elke stand en "Uit elkaar": `doorElkaar`), de boorgaten, de codes, de splitpennen en het snijbestand, het bestand heen en terug,
// en de standen bewegen de goede rompen. MO1 (de modules in elke romp): opbouw-modules-voorbeelden.zwaar.test.ts en
// opbouw-modules-lagen.zwaar.test.ts. Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { uitElkaarWeg } from "../../../src/boxbuilder/kern/modulair/plaats";
import type { Blok3D } from "../../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { opzijPerRomp } from "../../../src/boxbuilder/vormen/zwenk/beeld";
import { VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { blokkenInStand, blokkenZonderPlaat, codeFouten, cricutFouten, doorElkaar, gatFouten, matrixOpbouw, penFouten, STANDEN_OPBOUW } from "../../helpers/matrix-opbouw";

/**
 * ZN2, AT7 (de kleinste lengte van de doos): in de maat klein (× 0,8) is de doos van doos 2, van de doos met uitneembare
 * bak, van het proefstuk en van doos 1 te kort voor de armen: gemeld met reden, de bakken zijn dan niet gebouwd. Elk ander ontwerp: gebouwd.
 */
const GEMELD: Record<string, string[]> = { "opbouw-doos2@klein": ["zwenk-zwenkLengte", "zwenk-opbouwMaat"], "opbouw-uitneembaar@klein": ["zwenk-zwenkLengte"], "opbouw-proefstuk@klein": ["zwenk-trapLengte"], "opbouw-doos1@klein": ["zwenk-trapLengte", "zwenk-kapTrap"] };
/** KA1, KA4, AK4, BO5: een melding, geen weigering: de doos wordt gebouwd. (FA23: een vak van 1 : 5 in een bak op de rand geeft geen melding meer.) */
const ALLEEN_MELDING: Record<string, string[]> = {
  // (de klep op een bak van 40 hoog; twee volle lagen aan één kant)
  "opbouw-doos4@standaard": ["klepstopLus", "zwenk-opbouwKanteltEenKantLagen"],
  // (× 0,8: de armen van de bovenste laag liggen verder naar buiten: een been van 17)
  "opbouw-doos4@klein": ["klepstopLus", "zwenk-splitpenKortBuiten"],
  "opbouw-doos4@groot": ["klepstopLus", "zwenk-opbouwKanteltEenKantLagen"],
  "opbouw-doos5@standaard": ["zwenk-opbouwKanteltEenKantLagen"],
  "opbouw-doos5@klein": ["zwenk-splitpenKortBuiten"],
  "opbouw-doos5@groot": ["zwenk-opbouwKanteltEenKantLagen"],
  "opbouw-proefstuk@standaard": ["zwenk-opbouwKanteltTrapLengteLagen"],
};

/** De grootste afwijking van de weg (dx, dy, dz) van de blokken met dit voorvoegsel ten opzichte van de verwachte weg. */
function afwijking(dicht: Blok3D[], nu: Blok3D[], voor: string, weg: [number, number, number], groep?: string): number {
  const per = new Map(nu.map((b) => [b.id, b]));
  const eigen = dicht.filter((b) => (voor === "" ? !b.id.includes("~") : b.id.startsWith(voor)) && (groep === undefined || b.groep === groep));
  if (!eigen.length) return Infinity;
  return Math.max(...eigen.flatMap((b) => [0, 1, 2].map((i) => Math.abs(per.get(b.id)!.min[i]! - b.min[i]! - weg[i]!))));
}

describe("hoofdstuk 8 en 10: elk voorbeeld van de opbouw in drie maten", () => {
  it("de lijst: 7 voorbeelden × 3 maten", () => {
    expect(VOORBEELDEN_OPBOUW.map((v) => v.id)).toEqual(["doos6", "doos2", "uitneembaar", "doos4", "doos5", "proefstuk", "doos1"]);
    expect(matrixOpbouw().map((c) => c.id)).toEqual(VOORBEELDEN_OPBOUW.flatMap((v) => ["standaard", "klein", "groot"].map((m) => `opbouw-${v.id}@${m}`)));
  });
  for (const c of matrixOpbouw()) {
    describe(c.id, () => {
      const o = c.maak();
      const r = berekenTemplate(o);
      const plan = r.modulair!.zwenk!;
      const gebouwd = !GEMELD[c.id];
      it("rekent zonder melding (of met de weigering van de kleinste lengte)", () => {
        expect(r.meldingen.map((m) => m.code)).toEqual(GEMELD[c.id] ?? ALLEEN_MELDING[c.id] ?? []);
        expect(plan.bakken.length > 0).toBe(gebouwd);
      });
      it("RP5: elk kartonblok heeft een plaat in de stuklijst", () => {
        expect(blokkenZonderPlaat(r)).toEqual([]);
        expect(r.blokken.filter((b) => b.materiaal === "karton").length).toBeGreaterThan(4);
      });
      it("INV1–INV7 en KB5: geen twee blokken door elkaar, dicht en in de baan", () => {
        expect(invarianten(r)).toEqual([]);
        expect(kb5Van(r)).toEqual(gebouwd ? [] : null);
      });
      it("BN1: geen twee rompen door elkaar in elke stand en onder Uit elkaar", () => {
        for (const stand of STANDEN_OPBOUW) expect(doorElkaar(r, stand), stand).toEqual([]);
      });
      it("BO7, BO8, AK3: elk draaipunt één gat in elk deel, op zijn plaats; RP5, BO6, BO10: de codes, de splitpennen en het snijbestand", () => {
        expect(gatFouten(r)).toEqual([]);
        expect(codeFouten(r)).toEqual([]);
        expect(penFouten(r)).toEqual([]);
        expect(cricutFouten(o, r)).toEqual([]);
      });
      it("GG3: het bestand schrijven en lezen geeft hetzelfde ontwerp", () => {
        const terug = leesOntwerp(schrijfOntwerp(o));
        expect(terug.ok).toBe(true);
        if (terug.ok) expect(terug.ontwerp).toEqual(o);
        if (terug.ok) expect(berekenTemplate(terug.ontwerp).karton).toEqual(r.karton);
      });
      it.runIf(gebouwd)("VG1, KL1, KL2: de standen bewegen de goede rompen", () => {
        const opzij = opzijPerRomp(plan);
        // ZO6, BN2: een bak op een bak gaat ook halverwege met haar ouder mee omhoog
        const halfHoog = (romp: string | undefined): number => { const b = plan.bakken.find((x) => x.romp === romp); return b ? b.maten!.omhoog + halfHoog(b.maten!.ouder) : 0; };
        const trap = plan.trappen?.[0];
        /** AT4: de weg van bakje `nr` van een trap bij een deel van de draai van α naar β. */
        const opTrap = (nr: number, deel: number): [number, number, number] => {
          const [a, h] = [trap!.alfa, trap!.alfa + deel * (trap!.beta - trap!.alfa)].map((g) => (g * Math.PI) / 180) as [number, number];
          return [nr * trap!.d * (Math.cos(h) - Math.cos(a)), nr * trap!.d * (Math.sin(h) - Math.sin(a)), 0];
        };
        const losse = (plan.anderen ?? []).filter((a) => a.koppeling === "los");
        for (const stand of STANDEN_OPBOUW) {
          const nu = blokkenInStand(r, stand);
          // de doos staat altijd stil (haar bak; een lade in de doos schuift wel)
          expect(afwijking(r.blokken, nu, "", [0, 0, 0], "bak"), `${stand}: de doos`).toBeLessThan(1e-6);
          for (const b of plan.bakken) {
            const weg: [number, number, number] = stand === "dicht" ? [0, 0, 0] : b.trap ? opTrap(b.trap.nr, stand === "half" ? 0.5 : 1) : stand === "half" ? [opzij.get(b.romp)! / 2, halfHoog(b.romp), 0] : [opzij.get(b.romp)!, 0, 0];
            expect(afwijking(r.blokken, nu, b.voor, weg, "bak"), `${stand}: ${b.romp}`).toBeLessThan(1e-5);
          }
          // OB8: de romp onder de doos staat stil (een lade erin schuift wel)
          if (plan.onder) expect(afwijking(r.blokken, nu, plan.onder.voor, [0, 0, 0], "bak"), `${stand}: de romp eronder`).toBeLessThan(1e-6);
          for (const a of plan.anderen ?? []) {
            // KL1: een vaste romp blijft staan (een dekseltje erop gaat wel omhoog); KL2: een losse romp komt alleen onder Uit elkaar omhoog
            const hoog = stand === "uitElkaar" && a.koppeling === "los" ? r.modulair!.rompBakken!.find((x) => x.pad === a.romp)! : undefined;
            expect(afwijking(r.blokken, nu, a.voor, [0, hoog ? hoog.rand - hoog.min[1] + 12 : 0, 0], a.koppeling === "los" ? undefined : "bak"), `${stand}: ${a.romp}`).toBeLessThan(1e-6);
          }
        }
        expect(uitElkaarWeg(r) > 0).toBe(losse.length > 0);
      });
    });
  }
  it("de proef ziet een romp die door een andere steekt", () => {
    const r = berekenTemplate(matrixOpbouw()[0]!.maak());
    const fout = { ...r, blokken: r.blokken.map((b) => (b.id.startsWith("r1~") ? { ...b, min: [b.min[0] + 40, b.min[1], b.min[2]] as Blok3D["min"], max: [b.max[0] + 40, b.max[1], b.max[2]] as Blok3D["max"] } : b)) };
    expect(doorElkaar(fout, "dicht").length).toBeGreaterThan(0);
    expect(doorElkaar(fout, "open")).toEqual([]);
  });
});
