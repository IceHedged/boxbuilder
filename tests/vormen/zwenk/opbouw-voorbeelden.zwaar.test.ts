// 27.35 (0.9.12, fase D; hoofdstuk 8 en 10 van het plan): de voorbeelden van de opbouw (doos 6, doos 2 en de doos met
// uitneembare bak), elk in drie maten, door de matrix: rekenen zonder melding (of een weigering met reden), elk
// kartonblok een plaat in de stuklijst, geen twee blokken door elkaar (dicht: INV1; de baan: KB5; elke stand en "Uit
// elkaar": `doorElkaar`), het bestand heen en terug, en de standen bewegen de goede rompen. Daarna MO1: de modules in
// de doos, de middenbak, een zwenkbak en de losse romp. Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { uitElkaarWeg } from "../../../src/boxbuilder/kern/modulair/plaats";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { opzijPerRomp } from "../../../src/boxbuilder/vormen/zwenk/beeld";
import { VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { blokkenInStand, blokkenZonderPlaat, doorElkaar, matrixOpbouw, STANDEN_OPBOUW } from "../../helpers/matrix-opbouw";

/**
 * ZN2 (de kleinste lengte van de doos): in de maat klein (× 0,8) is de doos van doos 2 en van de doos met uitneembare
 * bak te kort voor de armen: gemeld met reden, de bakken zijn dan niet gebouwd. Elk ander ontwerp: geen melding.
 */
const GEMELD: Record<string, string[]> = { "opbouw-doos2@klein": ["zwenk-zwenkLengte", "zwenk-opbouwMaat"], "opbouw-uitneembaar@klein": ["zwenk-zwenkLengte"] };
/** KA1, KA4: een melding, geen weigering: de doos wordt gebouwd. */
const ALLEEN_MELDING: Record<string, string[]> = { "opbouw-doos2@standaard": ["klepstopLus"], "opbouw-doos2@groot": ["klepstopLus", "vak-verhouding", "vak-verhouding"] };

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
/** De grootste afwijking van de weg (dx, dy, dz) van de blokken met dit voorvoegsel ten opzichte van de verwachte weg. */
function afwijking(dicht: Blok3D[], nu: Blok3D[], voor: string, weg: [number, number, number], groep?: string): number {
  const per = new Map(nu.map((b) => [b.id, b]));
  const eigen = dicht.filter((b) => (voor === "" ? !b.id.includes("~") : b.id.startsWith(voor)) && (groep === undefined || b.groep === groep));
  if (!eigen.length) return Infinity;
  return Math.max(...eigen.flatMap((b) => [0, 1, 2].map((i) => Math.abs(per.get(b.id)!.min[i]! - b.min[i]! - weg[i]!))));
}

describe("hoofdstuk 8 en 10: elk voorbeeld van de opbouw in drie maten", () => {
  it("de lijst: 3 voorbeelden × 3 maten", () => {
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
      it("GG3: het bestand schrijven en lezen geeft hetzelfde ontwerp", () => {
        const terug = leesOntwerp(schrijfOntwerp(o));
        expect(terug.ok).toBe(true);
        if (terug.ok) expect(terug.ontwerp).toEqual(o);
        if (terug.ok) expect(berekenTemplate(terug.ontwerp).karton).toEqual(r.karton);
      });
      it.runIf(gebouwd)("VG1, KL1, KL2: de standen bewegen de goede rompen", () => {
        const opzij = opzijPerRomp(plan);
        const losse = (plan.anderen ?? []).filter((a) => a.koppeling === "los");
        for (const stand of STANDEN_OPBOUW) {
          const nu = blokkenInStand(r, stand);
          // de doos staat altijd stil (haar bak; een lade in de doos schuift wel)
          expect(afwijking(r.blokken, nu, "", [0, 0, 0], "bak"), `${stand}: de doos`).toBeLessThan(1e-6);
          for (const b of plan.bakken) {
            const weg: [number, number, number] = stand === "dicht" ? [0, 0, 0] : stand === "half" ? [opzij.get(b.romp)! / 2, b.maten!.omhoog, 0] : [opzij.get(b.romp)!, 0, 0];
            expect(afwijking(r.blokken, nu, b.voor, weg, "bak"), `${stand}: ${b.romp}`).toBeLessThan(1e-5);
          }
          for (const a of plan.anderen ?? []) {
            // KL1: een vaste romp blijft staan; KL2: een losse romp komt alleen onder Uit elkaar omhoog
            const hoog = stand === "uitElkaar" && a.koppeling === "los" ? r.modulair!.rompBakken!.find((x) => x.pad === a.romp)! : undefined;
            expect(afwijking(r.blokken, nu, a.voor, [0, hoog ? hoog.rand - hoog.min[1] + 12 : 0, 0]), `${stand}: ${a.romp}`).toBeLessThan(1e-6);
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

// ---- MO1 (hoofdstuk 10, matrix): de modules in de doos, in de middenbak, in een zwenkbak en in de losse romp
const dek = (d: Record<string, unknown>): Gereedschap => ({ soort: "dek", dek: d }) as unknown as Gereedschap;
const MODULES: [string, (cel: string) => [Gereedschap, string][]][] = [
  ["klep", (c) => [[dek({ soort: "klep" }), c]]],
  ["dekseltje", (c) => [[dek({ soort: "los" }), c]]],
  ["schuifdeksel", (c) => [[dek({ soort: "schuif" }), c]]],
  ["lade voor", (c) => [[{ soort: "lade", kant: "voor" }, c]]],
  ["lade links", (c) => [[{ soort: "lade", kant: "links" }, c]]],
  ["lade rechts", (c) => [[{ soort: "lade", kant: "rechts" }, c]]],
  ["deurtje voor", (c) => [[{ soort: "deur", kant: "voor" }, c]]],
  ["plateau", (c) => [[{ soort: "plateau" }, c]]],
  ["losse bak", (c) => [[{ soort: "bak" }, c]]],
  ["inzet", (c) => [[{ soort: "inzet" }, c]]],
  ["niveau", (c) => [[{ soort: "niveau" }, c]]],
  ["vakken", (c) => [[{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, c.replace(/0\.0\.0$/, "")]]],
];

/**
 * Bekend en gemeld (fase D, open vraag voor de regels van 7.9 en BN1): een lade door de wand van een romp waar een romp
 * ZONDER armen vlak voor staat (de middenbak naar de losse romp, de losse romp naar de middenbak). Het gereedschap
 * aanvaardt haar zoals een lade aan de naad, maar die buur gaat niet opzij: KB5 en de standen met alles open melden de
 * botsing (INV5). Zij kan pas
 * open als de losse romp van de rand is genomen. Alleen deze twee; de lijst mag niet groeien.
 */
const BEKEND: Record<string, string[]> = { uitneembaar: ["r1~lade links", "r2~lade rechts"] };

describe("MO1: de modules in elke romp van elk voorbeeld: nul rood, of een weigering met reden", () => {
  for (const v of VOORBEELDEN_OPBOUW) {
    it(v.id, () => {
      const basis = v.ontwerp();
      const rompen = ["", ...[...berekenTemplate(basis).modulair!.zwenk!.bakken, ...(berekenTemplate(basis).modulair!.zwenk!.anderen ?? [])].map((x) => x.voor)];
      const rood: string[] = [];
      const bekend: string[] = [];
      let aanvaard = 0;
      let geweigerd = 0;
      for (const romp of rompen) {
        for (const [naam, keten] of MODULES) {
          let x: Ontwerp | Weigering = basis;
          for (const [g, pad] of keten(`${romp}0.0.0`)) {
            x = pasToe(x, g, pad);
            if (isW(x)) break;
          }
          if (isW(x)) {
            // een weigering heeft een reden en een remedie
            if (!x.reden || !x.remedie) rood.push(`${romp}${naam}: een weigering zonder reden`);
            geweigerd++;
            continue;
          }
          aanvaard++;
          const r = berekenTemplate(x);
          const fout = [...invarianten(r).map((f) => `${f.code} ${f.fout}`), ...blokkenZonderPlaat(r).map((b) => `geen plaat: ${b}`), ...STANDEN_OPBOUW.flatMap((s) => doorElkaar(r, s)), ...(kb5Van(r) ?? []).map((b) => `KB5 ${b.a} en ${b.b} (${b.deel})`)];
          // (bekend: alleen de botsing van de open lade met de buur: INV5, KB5 en de standen met alles open)
          const botsing = (f: string) => f.startsWith("INV5 ") || f.startsWith("KB5 ") || f.startsWith("allesOpen: ") || f.startsWith("uitElkaar: ");
          if (fout.length && BEKEND[v.id]?.includes(`${romp}${naam}`) && fout.every(botsing)) bekend.push(`${romp}${naam}`);
          else if (fout.length) rood.push(`${romp}${naam}: ${fout.slice(0, 3).join("; ")}`);
        }
      }
      console.info(`${v.id}: aanvaard ${aanvaard}, geweigerd ${geweigerd}`);
      expect(rood).toEqual([]);
      expect(bekend).toEqual(BEKEND[v.id] ?? []);
      expect(aanvaard).toBeGreaterThan(rompen.length * 4);
    }, 180_000);
  }
});
