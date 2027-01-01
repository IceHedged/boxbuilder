// 27.35, besluiten: FA18.
// 27.35 KA1, KA3, ET5 (0.9.12, fase E): de melding over kantelen noemt alleen een remedie die helpt. De app schat haar
// (kantel-remedie.ts); hier wordt elk ontwerp met de remedie echt gebouwd: dan is de melding weg, en net ervoor nog niet.
import { describe, expect, it } from "vitest";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { kantelGevallen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { metOpbouw, opbouwVan, STANDAARD_OPBOUW, zonderRomp, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { zetEronder } from "../../../src/boxbuilder/vormen/zwenk/eronder";
import { doos4, doos4Boven, doos5, doos5Boven, doos6Kaal, metLagen, metMaten, proefstukTrap, uitneembaar } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { DOOS } from "../../../src/boxbuilder/vormen/zwenk/zones";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const lang = (o: Ontwerp, Li: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, Li: { ...o.parameters.Li!, waarde: Li } } });
const zonder = (o: Ontwerp, namen: string[]): Ontwerp => metOpbouw(o, namen.reduce((ob, n) => zonderRomp(ob, n, DOOS), opbouwVan(o)));
const kantelt = (o: Ontwerp) => berekenTemplate(o).meldingen.find((m) => m.code.includes("Kantelt"));
const buiten = (o: Ontwerp) => Math.max(...kantelGevallen(o, berekenTemplate(o)).map((g) => g.buiten));
const trap = (Li: number, n: number): Ontwerp =>
  metMaten({ Li, Wi: 120, Hi: 50, hb: 30 }, { knopen: Object.fromEntries(Array.from({ length: n }, (_, i) => [`r${i + 1}`, { plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a1" } }])) as Opbouw["knopen"], armstellen: { a1: { soort: "trap" } } });
const lagen = (Li: number, extra: number, korter = 0): Ontwerp => metMaten({ Li, Wi: 150, Hi: 60, hb: 40 }, metLagen(STANDAARD_OPBOUW, extra, korter, 12));
/** De rompen van elke laag van `lagen` (links en rechts), vanaf laag 2. */
const LAAG = [["r1", "r2"], ["r3", "r4"], ["r5", "r6"]];

const GEVALLEN: Record<string, { o: Ontwerp; weg?: (n: number) => string[] }> = {
  doos4: { o: doos4(), weg: () => ["r2", "r3"] },
  doos4Boven: { o: doos4Boven(), weg: () => ["r2", "r3"] },
  doos5: { o: doos5(), weg: (n) => (n === 2 ? ["r4", "r5"] : ["r2", "r3"]) },
  doos5Boven: { o: doos5Boven(), weg: (n) => (n === 2 ? ["r4", "r5"] : ["r2", "r3"]) },
  proefstuk: { o: proefstukTrap(), weg: () => ["r3"] },
  trap4: { o: trap(300, 4), weg: (n) => (n === 3 ? ["r4"] : ["r3", "r4"]) },
  uitneembaar: { o: uitneembaar() },
  eenLaag: { o: metMaten({ Li: 200, Wi: 150, Hi: 60, hb: 40 }, STANDAARD_OPBOUW) },
  tweeLagen: { o: lagen(260, 1), weg: () => LAAG[0]! },
  drieLagen: { o: lagen(340, 2, 10), weg: (n) => LAAG.slice(n - 1).flat().filter((x) => ["r1", "r2", "r3", "r4"].includes(x)) },
  onder: { o: zetEronder(lagen(300, 1), "ladekast"), weg: () => LAAG[0]! },
  marge: { o: { ...doos6Kaal(), instellingen: { ...doos6Kaal().instellingen, kantel: { marge: 25 } } } },
};

describe("KA1, ET5: elke genoemde remedie lost het kantelen op", () => {
  for (const [naam, { o, weg }] of Object.entries(GEVALLEN))
    it(naam, () => {
      const m = kantelt(o);
      if (process.env.TOON) console.log(naam, buiten(o), JSON.stringify(m));
      if (!m) return expect(buiten(o)).toBeLessThanOrEqual(0);
      const { lengte, lagen: n } = m.waarden as { lengte?: number; lagen?: number };
      expect(m.code.replace(/^.*(Leeg|Vol|EenKant|Trap)/, "")).toBe(`${lengte ? "Lengte" : ""}${n ? "Lagen" : ""}`);
      for (const t of [nl, en] as Record<string, string>[]) expect(t[`melding.${m.code}`]).not.toMatch(/voetjes|feet/);
      if (lengte !== undefined) {
        expect(kantelt(lang(o, lengte))).toBeUndefined();
        // niet onnodig lang: 20 korter kantelt zij nog
        if (lengte - 20 > o.parameters.Li!.waarde) expect(buiten(lang(o, lengte - 20))).toBeGreaterThan(0);
      } else expect(buiten(lang(o, 600))).toBeGreaterThan(-1);
      if (n !== undefined) expect(kantelt(zonder(o, weg!(n)))).toBeUndefined();
      else if (weg) expect(buiten(zonder(o, weg(naam.startsWith("trap") ? 2 : 1)))).toBeGreaterThan(-1);
    });
});
