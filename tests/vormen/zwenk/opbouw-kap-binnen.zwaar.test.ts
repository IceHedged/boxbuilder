// 27.35 FA25, FA27, BN1 (0.9.12, fase F): een trap onder een kap en wat in de doos staat: de regel (`kapStrips`) en KB5 zeggen hetzelfde:
// wat KB5 in de baan van de strips vindt, is geweigerd; wat geweigerd is, raakt de strips echt (op de genoemde gevallen na).
// Zwaar: `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import type { Ruimte } from "../../../src/boxbuilder/kern/modulair/boom";
import { pasToe } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { onderKapFouten } from "../../../src/boxbuilder/vormen/zwenk/onder-kap";
import { metOpbouw, opbouwVan } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos1 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { isWeigering, MODULES } from "../../helpers/opbouw-modules";

/** n rijen met m vakken ("lengte": de rijen achter elkaar; "breedte": naast elkaar). */
const indeling = (richting: "lengte" | "breedte", n: number, m: number): Ruimte => ({ vakindeling: { richting, methode: "doorlopend", rijen: Array.from({ length: n }, () => ({ aandeel: 1, vakken: Array.from({ length: m }, () => ({ aandeel: 1 })) })) }, inhoud: {} }) as Ruimte;
const INDELINGEN = [["lengte", 1, 1], ["lengte", 1, 2], ["lengte", 1, 4], ["lengte", 1, 7], ["breedte", 2, 2], ["breedte", 3, 1], ["lengte", 3, 1]] as const;
/** Doos 1 zonder kap: wat daar in de doos kan, komt daarna met de kap terug. */
const zonderKap = (o: Ontwerp): Ontwerp => { const { kap: _k, ...ob } = structuredClone(opbouwVan(o)); void _k; delete ob.knopen.r4; delete ob.knopen.r5; return metOpbouw(o, ob); };
const metKap = (o: Ontwerp, t: number): Ontwerp => ({ ...metOpbouw(o, opbouwVan(doos1())), instellingen: { ...o.instellingen, t } });
/** Raakt iets in de doos de strips, de stopnokken of de armen (KB5, ook in de dichte stand)? */
const raakt = (o: Ontwerp): boolean => (kb5Van(berekenTemplate(o)) ?? []).some((b) => [b.a, b.b].some((id) => id.startsWith("arm.")) && ![b.a, b.b].some((id) => id.includes("~")));
/** Strenger dan KB5: een gevouwen inzet (vouwkarton telt in KB5 niet mee) neemt de plaats van de strips wel in. */
const STRENGER = new Set(["inzet"]);

describe("FA25: de regel en KB5", () => {
  for (const t of [2, 3]) for (const [richting, n, m] of INDELINGEN)
    it(`karton van ${t}, ${richting} ${n} × ${m}`, () => {
      const kaal = doos1();
      const leeg = zonderKap({ ...kaal, modulair: { ...kaal.modulair!, ruimte: indeling(richting, n, m) } });
      const dozen: [string, Ontwerp][] = [["leeg", leeg]];
      for (const cel of [`0.0.0`, `${n - 1}.${m - 1}.0`]) for (const [naam, keten] of MODULES) {
        if (naam === "vakken" || naam.startsWith("losse wand")) continue;
        const x = pasToe(leeg, ...(keten(cel)[0] as [Parameters<typeof pasToe>[1], string]));
        if (isWeigering(x)) continue;
        dozen.push([`${naam} in ${cel}`, x]);
        // een module onder een tussenbodem: laag in de doos
        if (naam === "niveau") { const y = pasToe(x, { soort: "bak" }, cel); if (!isWeigering(y)) dozen.push([`losse bak onder een tussenbodem in ${cel}`, y]); }
      }
      expect(dozen.length).toBeGreaterThan(5);
      for (const [naam, zonder] of dozen) {
        const o = metKap(zonder, t);
        const geweigerd = onderKapFouten(o).length > 0;
        if (raakt(o)) expect(geweigerd, `${naam}: KB5 vindt een botsing`).toBe(true);
        else if (!STRENGER.has(naam.split(" ")[0]!)) expect(geweigerd, `${naam}: vrij`).toBe(false);
      }
    }, 300_000);
});
