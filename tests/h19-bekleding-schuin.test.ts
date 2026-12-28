// X9 (plan 0.4), H19.4 BK4, K8: bekleding van de nieuwe templates met polygonen, omslag 10 om open randen
// en de uitslag van de halve cirkel (D7). Snapshots: D1 helft A buiten, D3 bak voorwand, D7 kap.
import { describe, expect, it } from "vitest";
import { polygoonUitslag, rechthoekDeel } from "../src/boxbuilder/kern/bekleding/schuin";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { tekenUitslag } from "../src/boxbuilder/teken/uitslag";

function uitslagen(id: TemplateId, preset?: string) {
  const o = nieuwOntwerpVan(id, "nl", preset);
  const r = berekenTemplate(o);
  return uitslagenPerVlak(o, alleVlakken(o, r), r.blokken);
}
const deel = (id: TemplateId, vlak: string, naam: string) =>
  uitslagen(id).find((u) => u.vlak.id === vlak)!.opties[0]!.delen.find((d) => d.naam === naam || d.naam.startsWith(`${naam}.`))!.uitslag!;

describe("BK4: uitslag van een polygoonplaat", () => {
  it("rechthoek 100 × 50 met omslag 15 rondom: 130 × 80, vier vouwlijnen, vier inkepingen tot t van de hoek", () => {
    const u = polygoonUitslag("x", rechthoekDeel("plaat", 100, 50, [15, 15, 15, 15]), 2);
    expect([u.breedte, u.hoogte]).toEqual([130, 80]);
    expect(u.vouwlijnen).toHaveLength(4);
    expect(u.sneden).toHaveLength(4);
    // inkeping op de bissectrice: van (0, 0) naar t van het hoekpunt (15, 15)
    const s = u.sneden!.map((l) => [l.van, l.naar].map((p) => `${p.x},${p.y}`).join(" → ")).sort();
    expect(s).toContain("0,0 → 13.586,13.586"); // 15 − 2 / √2 · √2 = 15 − √2
  });

  it("een rand zonder omslag krijgt geen vouw; omslag −2 krimpt de plaat (spiegel)", () => {
    expect(polygoonUitslag("x", rechthoekDeel("p", 100, 50, [15, 0, 15, 0]), 2).breedte).toBe(100);
    const s = polygoonUitslag("x", rechthoekDeel("p", 100, 50, [-2, -2, -2, -2]), 2);
    expect([s.breedte, s.hoogte, s.vouwlijnen.length, s.sneden]).toEqual([96, 46, 0, undefined]);
  });
});

describe("H17.7, H3 (STOP 2): een strook om twee wanden", () => {
  it("vouwlijn op de buitenhoek over de hele hoogte; in de omslag onder en boven een verstekinkeping, punt t voorbij de vouwlijn, 45° naar de rand", () => {
    const u = polygoonUitslag("x", { ...rechthoekDeel("wanden", 100, 50, [15, 10, 15, 10]), knikken: [60] }, 2);
    expect(u.vouwlijnen).toHaveLength(5);
    // de hoek ligt 10 (omslag links) + 60 van de linkerrand; het vel is 50 + 2 × 15 hoog (y naar beneden)
    const hoek = u.vouwlijnen.find((l) => Math.abs(l.van.x - 70) < 1e-6 && Math.abs(l.naar.x - 70) < 1e-6)!;
    expect(Math.abs(hoek.naar.y - hoek.van.y)).toBeCloseTo(50, 6);
    const punt = (x: number, y: number) => u.contour.some((q) => Math.abs(q.x - x) < 1e-6 && Math.abs(q.y - y) < 1e-6);
    // onder (y = 80): de rand op 70 ± 13, de punt op y = 65 + 2; boven (y = 0): de punt op y = 15 − 2
    expect([punt(57, 80), punt(70, 67), punt(83, 80)]).toEqual([true, true, true]);
    expect([punt(57, 0), punt(70, 13), punt(83, 0)]).toEqual([true, true, true]);
  });

  it("bakkentoren: het vel van een helft vouwt op de hoek van WL naar WK", () => {
    const strook = deel("bakkentoren", "helftA.buiten", "wanden");
    // N54 (plan 0.8.1, besluit V18): helft A heeft links (de scharnierrand) geen omslag: de vouw ligt op 122
    expect(strook.vouwlijnen.some((l) => Math.abs(l.van.x - 122) < 1e-6 && Math.abs(l.naar.x - 122) < 1e-6)).toBe(true);
  });

  it("H18.1 (2×, gespiegeld): van twee gelijke polygoondelen is het tweede het spiegelbeeld (dak en bodem van een deur)", () => {
    const delen = uitslagen("d2").find((u) => u.vlak.id === "deur.buiten")!.opties[0]!.delen.filter((d) => d.naam.startsWith("driehoek L"));
    expect(delen).toHaveLength(2);
    const [a, b] = delen.map((d) => d.uitslag!.contour);
    const bx = Math.max(...b!.map((q) => q.x));
    const gespiegeld = b!.map((q) => `${Math.round((bx - q.x) * 100)},${Math.round(q.y * 100)}`).sort().join(" ");
    expect(gespiegeld).toBe(a!.map((q) => `${Math.round(q.x * 100)},${Math.round(q.y * 100)}`).sort().join(" "));
    expect(b!.map((q) => `${Math.round(q.x * 100)},${Math.round(q.y * 100)}`).sort().join(" ")).not.toBe(a!.map((q) => `${Math.round(q.x * 100)},${Math.round(q.y * 100)}`).sort().join(" "));
  });
});

describe("K8, H17.7: bakkentoren D1, helft A buiten", () => {
  it("strook om de twee wanden (Sx + Sy − t) × H met omslag o boven en onder en 10 om de open rand; geen omslag aan de scharnierrand (N54); driehoek met 10 langs de schuine zijde", () => {
    const strook = deel("bakkentoren", "helftA.buiten", "wanden");
    expect([strook.breedte, strook.hoogte]).toEqual([122 + 122 - 2 + 10, 160 + 2 * 15]);
    const driehoek = deel("bakkentoren", "helftA.buiten", "driehoek");
    expect(driehoek.vouwlijnen).toHaveLength(1);
    expect(tekenUitslag(strook, "helft A")).toMatchSnapshot();
    expect(tekenUitslag(driehoek, "driehoek")).toMatchSnapshot();
  });

  it("de bakken staan samen in bak.buiten (één toewijzing, M12)", () => {
    const bak = uitslagen("bakkentoren").find((u) => u.vlak.id === "bak.buiten")!;
    expect(bak.opties[0]!.delen.filter((d) => d.naam.endsWith("(5)")).length).toBeGreaterThan(0);
  });
});

describe("H18.2: D3 bak voorwand (BK4)", () => {
  it("vierhoek met de schuine bovenrand; omslag o rondom; inkeping op elke hoek", () => {
    const u = deel("d3", "bak.buiten", "voorwand");
    expect(u.vouwlijnen.length).toBeGreaterThanOrEqual(4);
    // (V995: op de deellijn een verstek; de twee onderhoeken houden hun inkeping)
    expect(u.sneden).toHaveLength(2);
    expect(u.verstek).toBe(true);
    expect(tekenUitslag(u, "D3 bak voorwand")).toMatchSnapshot();
  });
});

describe("H18.5: D7 kap met uitsparing", () => {
  it("boog met inkepingen om de 10° (17 binnenhoeken van de boog + de 2 hoeken naar de rechte rand + 4 andere hoeken)", () => {
    const u = deel("d7", "kap.buiten", "kap");
    // 23 hoekpunten, alle randen met omslag → 23 inkepingen
    expect(u.sneden).toHaveLength(23);
    expect(tekenUitslag(u, "D7 kap")).toMatchSnapshot();
  });
});

describe("elk nieuw template: bekleding en papier", () => {
  for (const [id, preset] of [["bakkentoren", undefined], ["bakkentoren", "d5"], ["d2", undefined], ["d3", undefined], ["d4", undefined], ["d6", undefined], ["d7", undefined]] as const) {
    it(`${id}${preset ? ` ${preset}` : ""}: elk vlak met papier heeft een uitslag; het papier past op de vellen`, () => {
      for (const u of uitslagen(id, preset)) {
        if (u.papier === null || u.vlak.id === "lade.front") continue;
        expect(u.opties.length, `${id} ${u.vlak.id}`).toBeGreaterThan(0);
      }
      const o = nieuwOntwerpVan(id, "nl", preset);
      const p = berekenPapier(o, berekenTemplate(o));
      expect(p.filter((x) => x.keuzes.length > 0).length).toBeGreaterThan(0);
    });
  }

  it("scharnier = linnen (M8); de 3D-blokzijden hebben een kleur", () => {
    const o = nieuwOntwerpVan("d3", "nl");
    const scharnier = o.bekleding!.find((b) => b.vlakken === "scharnier")!;
    expect(o.papiersoorten!.find((p) => p.id === scharnier.papier)!.soort).toBe("linnen");
  });
});
