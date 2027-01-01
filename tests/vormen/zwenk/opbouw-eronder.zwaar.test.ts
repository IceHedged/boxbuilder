// 27.35 OB8, MO5, LK1, VG1 (0.9.12, fase E): een ladevak en een ladekast onder de doos, in drie maten: de invarianten, KB5,
// elke stand, elk kartonblok een plaat, het bestand heen en terug, de stappen en de Cricut. Daarna MO1: de modules in de
// romp eronder. Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { KB5_BAKKEN_DICHT, kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { maakCricut, STANDAARD_KEUZES } from "../../../src/boxbuilder/kern/cricut";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zwenkStand } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { ladekastOnder, ladevakOnder } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { MAATVARIANTEN, schaal } from "../../helpers/composities";
import { blokkenInStand, blokkenZonderPlaat, doorElkaar, STANDEN_OPBOUW } from "../../helpers/matrix-opbouw";

const ONTWERPEN = { ladevak: ladevakOnder, ladekast: ladekastOnder } as const;
const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;

for (const [naam, maak] of Object.entries(ONTWERPEN)) {
  for (const m of MAATVARIANTEN) {
    describe(`${naam}@${m.id}`, () => {
      const o = schaal(vulBekleding(maak()), m.factor);
      const r = berekenTemplate(o);
      it("gebouwd; geen twee blokken door elkaar, dicht, in de baan en in elke stand; elk kartonblok een plaat", () => {
        expect(r.meldingen.filter((x) => !x.code.startsWith("vak-"))).toEqual([]);
        expect(r.modulair!.zwenk!.onder?.romp).toBe("r2");
        expect(invarianten(r)).toEqual([]);
        expect(kb5Van(r)).toEqual([]);
        expect(blokkenZonderPlaat(r)).toEqual([]);
        for (const stand of STANDEN_OPBOUW) expect(doorElkaar(r, stand), stand).toEqual([]);
      });
      it("de romp eronder staat stil; haar lades gaan alleen in de laatste fase open, onder de armen door", () => {
        const eigen = (stand: (typeof STANDEN_OPBOUW)[number], lade: boolean) => blokkenInStand(r, stand).filter((b) => b.id.startsWith("r2~") && b.materiaal === "karton" && (b.groep === "lade") === lade);
        for (const stand of STANDEN_OPBOUW) expect(eigen(stand, false), stand).toEqual(eigen("dicht", false));
        expect(eigen("open", true)).toEqual(eigen("dicht", true));
        const voorkant = (stand: "dicht" | "allesOpen") => Math.max(...eigen(stand, true).map((b) => b.max[2]));
        // (de stand "alles open" trekt een lade voor het grootste deel uit)
        expect(voorkant("allesOpen") - voorkant("dicht")).toBeGreaterThan(0.5 * Math.max(...r.lades!.map((l) => l.afstand)));
        expect(Object.keys(zwenkStand(r, "allesOpen").lades).filter((id) => id.startsWith("r2~"))).toHaveLength(naam === "ladevak" ? 1 : 3);
      });
      it("het bestand heen en terug; de stappen en de Cricut lopen", () => {
        const terug = leesOntwerp(schrijfOntwerp(o));
        expect(terug.ok && terug.ontwerp).toEqual(o);
        expect(terug.ok && berekenTemplate(terug.ontwerp).karton).toEqual(r.karton);
        const stappen = handleidingStappen(o, r);
        expect(stappen.at(-1)!.id).toBe("klaar");
        expect(stappen.some((s) => s.id.startsWith("r2~bak.buiten"))).toBe(true);
        expect(() => maakCricut(o, r, { ...STANDAARD_KEUZES })).not.toThrow();
      });
    });
  }
}

it("KB5 toetst de lade van de romp eronder ook met de bakken dicht: een blok voor de lade is rood", () => {
  const r = berekenTemplate(ladevakOnder());
  const voor = r.blokken.find((b) => b.id === "r2~LV1a")!;
  const blok = { id: "proef", code: "X", groep: "bak", materiaal: "karton" as const, min: [-10, voor.min[1], voor.max[2] + 20] as [number, number, number], max: [10, voor.max[1], voor.max[2] + 22] as [number, number, number] };
  const fout = kb5Van({ ...r, blokken: [...r.blokken, blok] })!;
  expect(fout.some((f) => f.deel.startsWith(KB5_BAKKEN_DICHT))).toBe(true);
});

describe("MO1: de modules in de romp onder de doos: nul rood, of een weigering met reden", () => {
  const dek = (soort: string): Gereedschap => ({ soort: "dek", dek: { soort } }) as unknown as Gereedschap;
  const MODULES: [string, Gereedschap][] = [
    ["klep", dek("klep")], ["dekseltje", dek("los")], ["schuifdeksel", dek("schuif")], ["vast dek", dek("vast")],
    ["lade voor", { soort: "lade", kant: "voor" }], ["lade links", { soort: "lade", kant: "links" }], ["lade achter", { soort: "lade", kant: "achter" }],
    ["deurtje voor", { soort: "deur", kant: "voor" }], ["plateau", { soort: "plateau" }], ["losse bak", { soort: "bak" }], ["inzet", { soort: "inzet" }],
    ["niveau", { soort: "niveau" }], ["greep", { soort: "greep" }],
  ];
  for (const [naam, maak] of Object.entries(ONTWERPEN)) {
    it(naam, () => {
      const vol = maak();
      const leeg: Ontwerp = { ...vol, modulair: { ...vol.modulair!, rompen: {} } };
      const rood: string[] = [];
      const gezien: Record<string, string> = {};
      for (const [wat, basis] of [["leeg", leeg], ["met lades", vol]] as const) {
        for (const [module, g] of MODULES) {
          const x = pasToe(basis, g, "r2~0.0.0");
          const id = `${wat}: ${module}`;
          if (isW(x)) {
            if (!x.reden || !x.remedie) rood.push(`${id}: een weigering zonder reden`);
            gezien[id] = x.reden;
            continue;
          }
          gezien[id] = "ja";
          // MO5: wat de romp in haar eigen assen weet (`wandenDoor`), komt niet in het ontwerp
          const terug = leesOntwerp(schrijfOntwerp(x));
          if (!terug.ok || "wandenDoor" in x.modulair! || JSON.stringify(x).includes("wandenDoor")) rood.push(`${id}: het bestand`);
          if (x.parameters.Hi!.waarde !== basis.parameters.Hi!.waarde) rood.push(`${id}: de invoer van de doos`);
          const r = berekenTemplate(x);
          const fout = [...invarianten(r).map((f) => `${f.code} ${f.fout}`), ...blokkenZonderPlaat(r), ...STANDEN_OPBOUW.flatMap((s) => doorElkaar(r, s)), ...(kb5Van(r) ?? []).map((b) => `KB5 ${b.a} en ${b.b} (${b.deel})`)];
          if (fout.length) rood.push(`${id}: ${fout.slice(0, 3).join("; ")}`);
        }
      }
      expect(rood).toEqual([]);
      expect(gezien).toMatchObject({ "leeg: lade voor": "ja", "leeg: lade links": "ja", "leeg: deurtje voor": "ja", "met lades: greep": "ja", "leeg: klep": "weiger.klepOnderRomp.reden", "leeg: losse bak": "weiger.opbouwOnderDicht.reden", "leeg: inzet": "weiger.opbouwOnderDicht.reden" });
    }, 120_000);
  }
});
