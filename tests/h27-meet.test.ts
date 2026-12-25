// Bouwplan 0.8.8, MT42 (SD1, SD4, SD24): de meetopdracht `npm run meet`. De opdracht gebruikt dezelfde functie als de
// web worker van de Studio (`werkerOordeel`), en die gebruikt `oordeel` van de kern (G6: één weg naar een oordeel). De
// tabel heeft op elke machine dezelfde vorm.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MEET_DELEN, MEET_KEREN, MEET_VOORBEELDEN, mediaan, meetTabel, type Meting } from "../scripts/meet-tabel";
import { PROEFDELEN } from "../src/boxbuilder/kern/instructie/proef";
import { VOORBEELDEN, voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { werkerOordeel } from "../src/boxbuilder/ui/studio/handleidingoordeel";

const lees = (pad: string): string => readFileSync(pad, "utf8");
/** De namen die een bestand uit een ander bestand haalt. */
const haalt = (bron: string, uit: string): string[] => (new RegExp(`import (?:type )?\\{([^}]*)\\} from "[^"]*${uit}"`).exec(bron)?.[1] ?? "").split(",").map((x) => x.trim().replace(/^type /, ""));

describe("MT42: npm run meet (SD1, SD4, SD24)", () => {
  it("SD1: de 14 voorbeelden van de tabel van stap K van 0.8.7 en de 2 kaarten van 0.9.0 (MT55), elk één keer", () => {
    expect(MEET_VOORBEELDEN).toHaveLength(21);
    // hotfix 0.9.1, SV11 g; bouwplan 0.9, MT55 (ronde 0.9.2): de Doos met eigen dikten; (versie 0.9.3) dekDeurWand; (versie 0.9.4) vrijeVorm
    // (versie 0.9.5, MT55, RS2) het Ladekastje met frontplaten
    expect(MEET_VOORBEELDEN.slice(14)).toEqual(["magneetPen", "magneetFolie", "inzetEigen", "materiaal", "dekDeurWand", "vrijeVorm", "ladekastje"]);
    expect([...MEET_VOORBEELDEN].sort()).toEqual(Object.keys(VOORBEELDEN).sort());
    expect(MEET_KEREN).toBe(5);
  });

  it("SD1: de mediaan van vijf metingen", () => {
    expect(mediaan([5, 1, 4, 2, 3])).toBe(3);
    expect(mediaan([4, 1, 2, 3])).toBe(2.5);
  });

  it("SD1: de delen zijn template, beeldmodel, beeldcontrole, BC8, extra (en de rest)", () => {
    expect(MEET_DELEN).toEqual(["template", ...PROEFDELEN, "rest"]);
    expect(PROEFDELEN).toEqual(["beeldmodel", "beeldcontrole", "BC8", "extra"]);
  });

  it("SD24: de worker en de meetopdracht rekenen met dezelfde functie; alleen die functie roept `oordeel` aan", () => {
    const werker = lees("src/boxbuilder/ui/studio/handleiding.worker.ts");
    const meet = lees("scripts/meet-proef.ts");
    const samen = lees("src/boxbuilder/ui/studio/handleidingoordeel.ts");
    expect(haalt(werker, "/handleidingoordeel")).toEqual(["werkerOordeel"]);
    expect(haalt(meet, "/handleidingoordeel")).toEqual(["werkerOordeel"]);
    expect(werker).toMatch(/werkerOordeel\(ontwerp, taal\)/);
    expect(meet).toMatch(/werkerOordeel\(o, "nl"/);
    // geen eigen weg: de worker en de meetopdracht halen niets uit de proef om zelf te rekenen
    for (const bron of [werker, meet]) {
      expect(bron).not.toMatch(/\b(oordeel|beeldproef|maakBeeldmodel|beeldcontrole|berekenTemplate)\(/);
    }
    expect(haalt(samen, "/kern/instructie/proef")).toContain("oordeel");
    expect(samen).toMatch(/return oordeel\(ontwerp, r, \{/);
    expect(lees("package.json")).toMatch(/"meet": "node scripts\/meet\.mjs"/);
  });

  it("SD1: meten verandert de uitkomst niet; de klok geeft elk deel één keer", () => {
    const delen: string[] = [];
    const u = werkerOordeel(voorbeeld("leeg"), "nl", (deel, ms) => {
      delen.push(deel);
      expect(ms).toBeGreaterThanOrEqual(0);
    });
    expect(delen).toEqual(["template", ...PROEFDELEN]);
    expect(u.fouten).toEqual([]);
    expect(u.bekend).toBe(5);
  });

  it("SD4, MT42: de tabel heeft een vaste vorm; met een nulmeting staat elke rij ernaast, met het percentage", () => {
    const rij = (totaal: number): Meting["voorbeelden"][number] => ({ id: "leeg", naam: "Lege basisdoos", totaal, delen: { template: 1, beeldmodel: totaal / 2, beeldcontrole: 2, BC8: 3, extra: 4, rest: 0 }, keren: [totaal], fouten: 0, bekend: 5 });
    const meting = (naam: string, totaal: number): Meting => ({ naam, datum: "2026-12-12T00:00:00.000Z", commit: "abc1234", machine: { platform: "linux x64", cpu: "x", kernen: 4, geheugenGb: 16, node: "v22" }, keren: 5, voorbeelden: [rij(totaal)] });
    expect(meetTabel(meting("cloud-nul", 300)).split("\n")).toEqual([
      "| Voorbeeld | totaal (ms) | template | beeldmodel | beeldcontrole | BC8 | extra | rest | fouten | bekend |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
      "| Lege basisdoos | 300 | 1 | 150 | 2 | 3 | 4 | 0 | 0 | 5 |",
    ]);
    expect(meetTabel(meting("cloud-stap-c", 150), meting("cloud-nul", 300)).split("\n")).toEqual([
      "| Voorbeeld | totaal (ms) | cloud-nul (ms) | % van nul | template | beeldmodel | beeldcontrole | BC8 | extra | rest | fouten | bekend |",
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
      "| Lege basisdoos | 150 | 300 | 50 % | 1 | 75 | 2 | 3 | 4 | 0 | 0 | 5 |",
    ]);
  });
});
