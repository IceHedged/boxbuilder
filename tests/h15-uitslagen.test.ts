// H15.3, H15.6: uitslagen per vlaktype (testwaarden uit H15.3, o = 15, t = 2) en uitzonderingen (F5) (W4).
import { metFrontplaat } from "./voorbeeld";
import { describe, expect, it } from "vitest";
import { alleVlakken, laagVoor } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { contextVan, optiesVoorVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { kraagvel, schotpapier } from "../src/boxbuilder/kern/bekleding/vormen";
import type { Ontwerp, TemplateId, Wijziging } from "../src/boxbuilder/kern/ontwerp";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { optiesVoorLaag } from "../src/boxbuilder/kern/papier";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe, pasToe, vertaalOntwerp } from "../src/boxbuilder/kern/vrij/vertaal";

const AUTO = { methode: "automatisch" as const };

function opties(o: Ontwerp, vlak: string, ander?: boolean) {
  const r = berekenTemplate(o);
  const v = alleVlakken(o, r).find((x) => x.id === vlak)!;
  return optiesVoorVlak(v, laagVoor(o, vlak) ?? AUTO, contextVan(o, pasOnderdelenToe(r.blokken, o.onderdelen), ander));
}
const eerste = (id: TemplateId, vlak: string) => opties(nieuwOntwerpVan(id, "nl"), vlak).opties[0]!;
const maat = (d: { b: number; h: number }) => [d.b, d.h];

describe("H15.3: testwaarden", () => {
  it("O1 bak.buiten, kruis: 337 × 262", () => {
    const k = eerste("o1", "bak.buiten");
    expect(k.methode).toBe("kruis");
    expect(maat(k.delen[0]!)).toEqual([337, 262]);
  });
  it("O1 bak.binnen, binnen-kruis: 269 × 194", () => {
    expect(maat(eerste("o1", "bak.binnen").delen[0]!)).toEqual([269, 194]);
  });
  it("O2 kast.buiten: 266,5 × 175,5", () => {
    const d = eerste("o2", "kast.buiten").delen[0]!;
    expect([d.uitslag!.breedte, d.uitslag!.hoogte]).toEqual([266.5, 175.5]);
  });
  it("O3 dekselbak.buiten, wand-3: 529 × 112", () => {
    expect(maat(eerste("o3", "dekselbak.buiten").delen[0]!)).toEqual([529, 112]);
  });
  it("chitsu A kast.buiten: 536 × 242", () => {
    const d = eerste("chitsu", "kast.buiten").delen[0]!;
    expect([d.uitslag!.breedte, d.uitslag!.hoogte]).toEqual([536, 242]);
  });
  it("kraagdoos: elk vlak geeft dezelfde vormen als de laag van 0.2", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    const m = berekenMaten(o);
    const paren = [["bak.buiten", "buiten-bak"], ["deksel.buiten", "buiten-deksel"], ["kraag", "kraag"], ["bak.binnenbodem", "binnenbodem"], ["deksel.binnen", "binnen-deksel"]] as const;
    for (const [vlak, laag] of paren) expect(opties(o, vlak).opties).toEqual(optiesVoorLaag(laag, m, AUTO));
  });
});

describe("H15.3: nieuwe vlaktypen", () => {
  it("bak-buiten-zonder-bodem (O2): eerst strook rondom zonder omslag onder, 2 mm overmaat, geen losse bodem", () => {
    const s = eerste("o2", "bak.buiten");
    expect(s.methode).toBe("strook");
    expect(s.delen).toHaveLength(1);
    const u = s.delen[0]!.uitslag!;
    // 5 + 2(139 + 96,5) + 2 lang; 15 + 2 + 26 + 2 hoog
    expect([u.breedte, u.hoogte]).toEqual([478, 45]);
    expect(u.naDrogenSnijden).toHaveLength(2);
    expect(opties(nieuwOntwerpVan("o2", "nl"), "bak.buiten").opties.map((x) => x.methode)).toContain("kruis");
  });

  it("BK1 (O4 romp): de opening krijgt de omslag o naar binnen en een inkeping van 45° bij de hoeken", () => {
    const s = eerste("o4", "romp.buiten");
    expect(s.methode).toBe("strook");
    const u = s.delen[0]!.uitslag!;
    const rib = 15 + 2 + 129; // rand + Hr
    const boven = rib - 47; // bovenrand opening
    expect(u.contour.some((p) => Math.abs(p.y - (boven + 15)) < 1e-6)).toBe(true);
    expect(u.sneden).toHaveLength(2);
    expect(u.vouwlijnen.some((l) => l.van.y === boven && l.naar.y === boven)).toBe(true);
  });

  // H11.2: schotpapier (lengte + 2 × 8) × (2 × hs + t); de bovenrand heeft een vouwlijn aan elke kant (hs en hs + t)
  it("schotpapier: twee vouwlijnen over de bovenrand, t uit elkaar", () => {
    const u = schotpapier("x" as never, 100, 2 * 30 + 2, 2);
    const dwars = u.vouwlijnen.filter((l) => l.van.y === l.naar.y).map((l) => l.van.y).sort((p, q) => p - q);
    expect(dwars).toEqual([30, 32]);
    expect([u.breedte, u.hoogte]).toEqual([100, 62]);
  });
  // M3a (besluit 2 december 2026): het vel van een kraagdeel van D3: geen vouwlijnen op 8; KV binnen 2 × kt korter (een T)
  it("kraagvel: alleen de twee vouwlijnen van de bovenrand; de binnenhelft is aan elk eind `korter` korter", () => {
    const u = kraagvel("x" as never, 100, 2 * 30 + 3, 3, 3);
    expect(u.vouwlijnen.filter((l) => l.van.x === l.naar.x)).toEqual([]);
    expect(u.vouwlijnen.map((l) => [l.van.x, l.naar.x, l.van.y]).sort((p, q) => p[2]! - q[2]!)).toEqual([[0, 100, 30], [3, 97, 33]]);
    expect(u.contour).toHaveLength(8);
    expect([u.breedte, u.hoogte]).toEqual([100, 63]);
    const binnen = u.contour.filter((p) => p.y === 63).map((p) => p.x).sort((p, q) => p - q);
    expect(binnen).toEqual([3, 97]);
    // zonder korter (KZ): een rechthoek
    expect(kraagvel("x" as never, 100, 63, 3, 0).contour).toHaveLength(4);
  });
  it("D3: de vellen van de kraag hebben geen vouwlijn op 8 mm; alleen KV is een T", () => {
    const delen = eerste("d3", "kraag").delen;
    expect(delen.length).toBe(4);
    for (const d of delen) {
      expect(d.naam, d.naam).toMatch(/^K[VZ]/);
      expect(d.uitslag!.vouwlijnen.filter((l) => Math.abs(l.van.x - l.naar.x) < 1e-6), d.naam).toEqual([]);
      expect(d.uitslag!.contour.length, d.naam).toBe(/^KV/.test(d.naam) ? 8 : 4);
    }
  });
  // H15.3 (besluit 2 december 2026): arm = Hi − o + 2; lager dan 3 → alleen de bodem Li × Wi, zonder armen
  it("binnen-kruis met een arm lager dan 3: alleen de bodem (O1, Hi 16 → kruis; Hi 15 → 225 × 150)", () => {
    const met = (Hi: number) => {
      const o = nieuwOntwerpVan("o1", "nl");
      return opties({ ...o, parameters: { ...o.parameters, Hi: { waarde: Hi, bron: "gebruiker", status: "vastgezet" } } }, "bak.binnen").opties[0]!.delen[0]!;
    };
    expect(maat(met(16))).toEqual([225 + 2 * 3, 150 + 2 * 3]);
    const vlak = met(15);
    expect(maat(vlak)).toEqual([225, 150]);
    expect(vlak.uitslag!.contour.length).toBe(4);
    expect(vlak.uitslag!.vouwlijnen).toEqual([]);
    expect(vlak.uitslag!.flappen).toEqual([]);
  });
  it("binnen-kruis zonder arm (O3 dekselbak.binnen, H2 punt 5): 216 + 2 × 84 breed, 150,5 + 84 hoog", () => {
    expect(maat(eerste("o3", "dekselbak.binnen").delen[0]!)).toEqual([384, 234.5]);
  });

  it("kast-binnen (O2): één vel over alle platen en spleten (BB9); binnenscharnieren van linnen bij kast.buiten", () => {
    // BB9: 102 + 26,5 + 102 − 2 × 2 (rand) + 2 × (3 + 2 × 2) (de gleuf: t omlaag, g, t omhoog) = 240,5; 145,5 − 4 = 141,5
    expect(eerste("o2", "kast.binnen").delen.map(maat)).toEqual([[240.5, 141.5]]);
    const buiten = eerste("o2", "kast.buiten").delen;
    expect(buiten.filter((d) => d.uitslag!.naam === "scharnier").map(maat)).toEqual([[141.5, 23], [141.5, 23]]); // BB8: g + 2 × 10
  });

  it("schotpapier (O1): (lengte + 2 × 8) × (2 × hs + t)", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const r = berekenTemplate(o);
    const verwacht = r.bekleding.find((v) => v.id === "schotten")!.extra!.schotten!;
    const delen = eerste("o1", "schotten").delen;
    expect(delen).toHaveLength(verwacht.reduce((s, p) => s + p.aantal, 0));
    expect(maat(delen[0]!)).toEqual([verwacht[0]!.lengte, verwacht[0]!.breedte]);
  });

  it("BK2 lade-front: O5 met frontplaat: plaat + 12 rondom, voor elke lade", () => {
    // N14: met de schakelaar Frontplaat aan
    const delen = opties(metFrontplaat(nieuwOntwerpVan("o5", "nl")), "lade.front").opties[0]!.delen;
    const l = berekenTemplate(metFrontplaat(nieuwOntwerpVan("o5", "nl"))).bekleding.find((v) => v.id === "lade.front")!.extra!.lades!;
    expect(delen.map(maat)).toEqual(l.map((x) => [x.lengte + 24, x.hoogte + 24]));
  });

  it("BK2 lade-front zonder frontplaat (O3): alleen een opleg (front − 1 rondom) als het papier anders is", () => {
    const o = nieuwOntwerpVan("o3", "nl");
    expect(opties(o, "lade.front", false).opties[0]!.delen).toEqual([]);
    const l = berekenTemplate(o).bekleding.find((v) => v.id === "lade.front")!.extra!.front!;
    expect(opties(o, "lade.front", true).opties[0]!.delen.map(maat)).toEqual([[l.lengte - 2, l.hoogte - 2]]);
  });

  it("BK3 vrij-plaat: plaat + 15 rondom", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    o.onderdelen = { V1: { code: "vrij", lengte: 50, breedte: 2, dikte: 30, positie: { x: 0, y: 2, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" } };
    expect(maat(opties(o, "vrij.V1").opties[0]!.delen[0]!)).toEqual([80, 60]);
  });
});

describe("H15.6, K13 (vervangt F5): uitzonderingen en bekleding", () => {
  const vlakW = (onderdeel: string, zijde: string, as: "x" | "y" | "z", verschuiving: number): Wijziging => ({ onderdeel, vlak: zijde, as, verschuiving, tijdstip: "2026-11-26T12:00:00Z" });
  function o1MetUitzondering(): Ontwerp {
    const o = { ...nieuwOntwerpVan("o1", "nl"), modus: "vrij" as const, wijzigingslog: [vlakW("B2", "rechts", "x", 5)] };
    return pasToe(o, vertaalOntwerp(o), { 0: "uitzondering" });
  }

  const metMethode = (o: Ontwerp, methode: "kruis" | "strook"): Ontwerp => ({ ...o, bekleding: (o.bekleding ?? []).map((b) => (b.vlakken === "bak.buiten" ? { ...b, methode } : b)) });

  it("K13: O1 met kruis, één wand 5 hoger als uitzondering → stuk per stuk, met een melding", () => {
    const r = opties(o1MetUitzondering(), "bak.buiten");
    expect(r.opties[0]!.methode).toBe("stuk");
    expect(r.opties.every((x) => x.methode === "stuk")).toBe(true);
    expect(r.meldingen).toEqual([{ code: "methode-stuk-uitzondering", waarden: { deel: "B2" } }]);
  });

  it("K13: terug naar kruis → de grootste maat van het vlak, met de oude melding (F5)", () => {
    const r = opties(metMethode(o1MetUitzondering(), "kruis"), "bak.buiten");
    expect(r.opties[0]!.methode).toBe("kruis");
    expect(maat(r.opties[0]!.delen[0]!)).toEqual([342, 262]);
    expect(r.meldingen).toEqual([{ code: "bekleding-grootste-maat", waarden: { deel: "B2" } }]);
  });

  it("strook rondom (gekozen) rekent met de eigen maat van elke wand", () => {
    const r = opties(metMethode(o1MetUitzondering(), "strook"), "bak.buiten");
    const strook = r.opties.find((x) => x.methode === "strook")!.delen[0]!;
    // 5 + 229 (achter) + 154 + 234 (voor) + 154 + 2
    expect(strook.b).toBe(5 + 229 + 154 + 234 + 154 + 2);
  });

  it("zonder uitzondering geen melding", () => {
    expect(opties(nieuwOntwerpVan("o1", "nl"), "bak.buiten").meldingen).toEqual([]);
  });
});
