// 27.35 FA36 (0.9.12): de beeldproef (20 BC-regels), de botsingen en de PDF van een vaste bak met een handvat: met en zonder stroken linnen.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../../../src/boxbuilder/kern/instructie/proef";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../../../src/boxbuilder/pdf/handleiding";
import { HOEK_VLAK } from "../../../src/boxbuilder/vormen/zwenk/hoeklinnen";
import { HOEKSTAP } from "../../../src/boxbuilder/vormen/zwenk/hoekstap";
import { doos6 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { proef } from "../../helpers/composities";
import { moduleRood } from "../../helpers/opbouw-modules";
import { MET_STROKEN, ZONDER_STROKEN } from "../../helpers/zwenk-hoeklinnen";

const metPapier = (keuze: Record<string, string | null>): Ontwerp => { const o = vulBekleding(doos6()); return { ...o, bekleding: o.bekleding!.map((b) => (b.vlakken in keuze ? { ...b, papier: keuze[b.vlakken]! } : b)) }; };
const gevallen: [string, () => Ontwerp, boolean][] = [...Object.entries(MET_STROKEN).map(([n, [maak]]): [string, () => Ontwerp, boolean] => [n, maak, true]), ...Object.entries(ZONDER_STROKEN).map(([n, maak]): [string, () => Ontwerp, boolean] => [n, maak, false]),
  // H16.2: een andere keuze van papier voor de stroken, of geen papier waar zij op komen
  ["stroken van sierpapier", () => metPapier({ [HOEK_VLAK]: "p1" }), true],
  ["stroken op niet bekleden", () => metPapier({ [HOEK_VLAK]: null }), false],
  ["geen binnenpapier in de doos en geen buitenpapier op de bak", () => metPapier({ "bak.binnen": null, "r1~bak.buiten": null }), true],
];

describe("FA36: de beeldproef en de botsingen", () => {
  for (const [naam, maak, met] of gevallen) it(`${naam}: nul fouten, nul rood`, () => {
    const o = vulBekleding(maak());
    const r = berekenTemplate(o);
    const st = handleidingStappen(o, r);
    expect(st.filter((s) => s.id === HOEKSTAP)).toHaveLength(met ? 1 : 0);
    // (`dekking` noemt bij elke zwenkdoos met een inzet, ook zonder opbouw, een lege stap van het geheel die de handleiding niet heeft)
    const dekt = dekking(o, r, st).filter((x) => !(naam.includes("inzet") && / \(lade\.skelet\) /.test(x)));
    if (naam.includes("inzet")) expect(st.some((s) => s.id.endsWith("lade.skelet"))).toBe(false);
    expect([...dekt, ...volgordeFouten(o, r, st), ...gvFouten(o, r, st)]).toEqual([]);
    const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
    expect(splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), st, r, o).fouten).toEqual([]);
    expect(Object.entries(f).filter(([c, l]) => !BEELDPROEF.includes(c as never) && l.length)).toEqual([]);
    expect(moduleRood(o)).toEqual([]);
  }, 180_000);
  it("de PDF met de aftekentekening en de print, in twee talen: de stap en het snijvel van het linnen, en alles past", () => {
    const o = vulBekleding(doos6());
    const r = berekenTemplate(o);
    for (const [taal, kop, vel] of [["nl", "Linnen onder de bak met het handvat", /^Linnen – vel 1/], ["en", "Cloth under the tray with the handle", /^(Cloth|Linen|Book cloth|Linnen) – /]] as const) {
      const h = maakHandleidingVan(o, r, taal, { aftekening: true, print: true });
      const titels = h.paginas.map((p) => p.titel);
      expect(titels.filter((t) => t.endsWith(kop))).toHaveLength(1);
      expect(titels.some((t) => vel.test(t))).toBe(true);
      expect(h.pastNiet).toEqual([]);
    }
  }, 180_000);
});
