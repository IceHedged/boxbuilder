// H27, 27.31 ZN1–ZN4, RP4 (V567, voorlopig; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C deel 3): de lus over de
// gereedschappen in de doos en in de bakken van de zwenkniveaus. Wat het gereedschap aanvaardt, keuren de invarianten
// goed (INV1, INV5 met KB5 met de bakken open en dicht, INV6); wat nooit kan, is geweigerd. Zwaar (ruim een minuut):
// draait met `npm run test:zwaar:boxbuilder`. De regels zelf staan in tests/h27-096-zwenk-inhoud.test.ts.
import { describe, expect, it } from "vitest";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";

type Stap = [Gereedschap, string];
const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const ZD = voorbeeldRomp("zwenk");
const KANTEN = ["voor", "achter", "links", "rechts"] as const;
const dek = (d: Record<string, unknown>, pad: string): Stap => [{ soort: "dek", dek: d } as unknown as Gereedschap, pad];
const vak = (romp: string): Stap => [{ soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, romp];
const rij = (romp: string): Stap => [{ soort: "vakken", bewerking: { soort: "rij-erbij" } }, romp];

/** De ketens van gereedschappen op één cel: elk dek, elke lade en elk deurtje aan elke kant, met en zonder knop of frontplaat. */
function ketens(c: string): [string, Stap[]][] {
  const uit: [string, Stap[]][] = [];
  for (const k of KANTEN) {
    uit.push([`klep ${k}`, [dek({ soort: "klep", kant: k }, c)]]);
    uit.push([`klep met knop ${k}`, [dek({ soort: "klep", kant: k, greep: "knop" }, c)]]);
    uit.push([`schuifdeksel ${k}`, [dek({ soort: "schuif", kant: k }, c)]]);
    uit.push([`lade ${k}`, [[{ soort: "lade", kant: k }, c]]]);
    uit.push([`lade met knop ${k}`, [[{ soort: "lade", kant: k }, c], [{ soort: "greep", greep: "knop" }, c]]]);
    uit.push([`lade met halve maan ${k}`, [[{ soort: "lade", kant: k }, c], [{ soort: "greep", greep: "halveMaan" }, c]]]);
    uit.push([`lade met frontplaat ${k}`, [[{ soort: "lade", kant: k }, c], [{ soort: "frontplaat", aan: true }, c]]]);
    uit.push([`deurtje ${k}`, [[{ soort: "deur", kant: k }, c]]]);
    uit.push([`deurtje met knop ${k}`, [[{ soort: "deur", kant: k }, c], [{ soort: "greep", greep: "knop" }, c]]]);
    // V568: elke scharnierkant van het deurtje, en de knop op een schuifdeksel
    for (const scharnier of ["rechts", "onder", "boven"]) uit.push([`deurtje ${k} met het scharnier ${scharnier}`, [[{ soort: "deur", kant: k, scharnier } as Gereedschap, c]]]);
    uit.push([`schuifdeksel met knop ${k}`, [dek({ soort: "schuif", kant: k, greep: "knop" }, c)]]);
  }
  uit.push(["schuifdeksel", [dek({ soort: "schuif" }, c)]]);
  uit.push(["dekseltje", [dek({ soort: "los" }, c)]]);
  uit.push(["dekseltje met knop", [dek({ soort: "los", greep: "knop" }, c)]]);
  uit.push(["vast dek", [dek({ soort: "vast" }, c)]]);
  uit.push(["plateau", [[{ soort: "plateau" }, c]]]);
  uit.push(["klep met plateau", [dek({ soort: "klep" }, c), [{ soort: "plateau" }, c]]]);
  uit.push(["losse bak", [[{ soort: "bak" }, c]]]);
  uit.push(["losse bak met klep links", [[{ soort: "bak" }, c], dek({ soort: "klep", kant: "links" }, `${c}/0.0.0`)]]);
  uit.push(["losse bak met klep rechts", [[{ soort: "bak" }, c], dek({ soort: "klep", kant: "rechts" }, `${c}/0.0.0`)]]);
  uit.push(["losse bak met dekseltje", [[{ soort: "bak" }, c], dek({ soort: "los" }, `${c}/0.0.0`)]]);
  uit.push(["inzet", [[{ soort: "inzet" }, c]]]);
  // V568: wat in een losse bak onder een dek ligt dat beweegt, en een valse bodem onder een hoger niveau
  uit.push(["losse bak onder een dekseltje met een klep erin", [[{ soort: "bak" }, c], dek({ soort: "los" }, c), dek({ soort: "klep", kant: "voor" }, `${c}/0.0.0`)]]);
  uit.push(["losse bak onder een klep met een dekseltje met knop erin", [[{ soort: "bak" }, c], dek({ soort: "klep", kant: "voor" }, c), dek({ soort: "los", greep: "knop" }, `${c}/0.0.0`)]]);
  uit.push(["losse bak onder een dekseltje met een dekseltje erin", [[{ soort: "bak" }, c], dek({ soort: "los", greep: "knop" }, c), dek({ soort: "los", greep: "knop" }, `${c}/0.0.0`)]]);
  uit.push(["niveau met een valse bodem eronder", [[{ soort: "niveau" }, c], dek({ soort: "vals" }, c)]]);
  uit.push(["niveau met dekseltje", [[{ soort: "niveau" }, c], dek({ soort: "los" }, c.replace(/0$/, "1"))]]);
  return uit;
}

describe("V567: wat het gereedschap in de zwenkniveaus aanvaardt, keuren de invarianten goed", () => {
  for (const hb of [32, 40, 60]) {
    it(`bakken van ${hb} hoog: de doos en beide bakken, met 1 vak, 3 vakken en 2 rijen`, () => {
      let aanvaard = 0;
      let geweigerd = 0;
      const rood: string[] = [];
      for (const romp of ["", "zwenkLinks~", "zwenkRechts~"]) {
        for (const [indeling, voor, cellen] of [["1 vak", [], ["0.0.0"]], ["3 vakken", [vak(romp), vak(romp)], ["0.0.0", "0.1.0", "0.2.0"]], ["2 rijen", [rij(romp)], ["0.0.0", "1.0.0"]]] as [string, Stap[], string[]][]) {
          for (const cel of cellen) {
            for (const [naam, keten] of ketens(romp + cel)) {
              let x: Ontwerp | Weigering = ZD;
              for (const [g, pad] of [[{ soort: "zwenk", hb }, ""] as Stap, ...voor, ...keten]) {
                x = pasToe(x, g, pad);
                if (isW(x)) break;
              }
              if (isW(x)) {
                geweigerd++;
                continue;
              }
              aanvaard++;
              const fout = invarianten(berekenTemplate(x));
              if (fout.length) rood.push(`${romp}${cel} (${indeling}) ${naam}: ${fout.map((f) => `${f.code} ${f.fout}`).join("; ")}`);
            }
          }
        }
      }
      expect(rood).toEqual([]);
      // de lus toetst echt: veel is aanvaard, en de regels weigeren ook veel
      expect(aanvaard).toBeGreaterThan(100);
      console.info(`zwenk hb ${hb}: aanvaard ${aanvaard}, geweigerd ${geweigerd}`);
      expect(geweigerd).toBeGreaterThan(100);
    }, 120_000);
  }

  it("twee bakken tegelijk: een klep op elke bak, met elke scharnierkant die mag, met een knop of gevuld", () => {
    const L = "zwenkLinks~0.0.0";
    const R = "zwenkRechts~0.0.0";
    const rood: string[] = [];
    let aanvaard = 0;
    for (const a of KANTEN) {
      for (const b of KANTEN) {
        for (const extra of ["knop", "vulling"] as const) {
          let x: Ontwerp | Weigering = ZD;
          const lijst: Stap[] = [dek({ soort: "klep", kant: a, ...(extra === "knop" ? { greep: "knop" } : {}) }, L), ...(extra === "vulling" ? [[{ soort: "vulling", aan: true, dikte: 5 }, L] as Stap] : []), dek({ soort: "klep", kant: b, greep: "knop" }, R)];
          for (const [g, pad] of lijst) {
            x = pasToe(x, g, pad);
            if (isW(x)) break;
          }
          if (isW(x)) continue;
          aanvaard++;
          const fout = invarianten(berekenTemplate(x));
          if (fout.length) rood.push(`${a} ${b} ${extra}: ${fout.map((f) => `${f.code} ${f.fout}`).join("; ")}`);
        }
      }
    }
    expect(rood).toEqual([]);
    // 3 kanten per bak mogen (niet aan de naad): 3 × 3 × 2
    expect(aanvaard).toBe(18);
  }, 60_000);
});
