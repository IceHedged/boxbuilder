// Plan 0.5, 8.3 en 8.4 (Y8): O1 vakkenbak met "Heeft deksel"; bakkentoren met deksel: hd en sd.
import { describe, expect, it } from "vitest";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { alleVlakken, pasSjabloonToe, laagVoor, sjablonenVoor } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

const zet = (o: Ontwerp, p: Record<string, number>): Ontwerp => ({
  ...o,
  parameters: { ...o.parameters, ...Object.fromEntries(Object.entries(p).map(([k, w]) => [k, { waarde: w, bron: "gebruiker" as const, status: "vastgezet" as const }])) },
});
const plaat = (r: ReturnType<typeof berekenTemplate>, code: string) => {
  const p = r.karton.find((x) => x.code === code);
  return p ? [p.lengte, p.breedte, p.aantal] : undefined;
};

describe("8.3: O1 \"Heeft deksel\"", () => {
  it("standaard uit: geen deksel, geen dekselvlakken", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o1", "nl"));
    expect(plaat(r, "F")).toBeUndefined();
    expect(r.bekleding.some((v) => v.id.startsWith("deksel"))).toBe(false);
  });

  it("testgeval 225 × 150 × 35: F 230,5 × 155,5; G 234,5 × 15; H 155,5 × 15", () => {
    const r = berekenTemplate(zet(nieuwOntwerpVan("o1", "nl"), { deksel: 1 }));
    expect(plaat(r, "F")).toEqual([230.5, 155.5, 1]);
    expect(plaat(r, "G")).toEqual([234.5, 15, 2]);
    expect(plaat(r, "H")).toEqual([155.5, 15, 2]);
    expect(r.afgeleid.hd).toBe(15);
  });

  it("hd = max(15, 0,35 × Ho), naar boven op 1; vast te zetten", () => {
    // Hi 72 (pennenbak): Ho = 72 + 2 + 0,2 = 74,2 → 0,35 × 74,2 = 25,97 → 26
    expect(berekenTemplate(zet(nieuwOntwerpVan("o1", "nl", "pennenbak"), { deksel: 1 })).afgeleid.hd).toBe(26);
    const r = berekenTemplate(zet(nieuwOntwerpVan("o1", "nl"), { deksel: 1, hd: 22 }));
    expect(plaat(r, "G")).toEqual([234.5, 22, 2]);
  });

  it("nieuwe vlakken deksel.buiten en deksel.binnen; sjabloon \"Deksel / bak / binnen\" werkt voor O1", () => {
    const o = zet(nieuwOntwerpVan("o1", "nl"), { deksel: 1 });
    const ids = alleVlakken(o).map((v) => v.id);
    expect(ids).toEqual(expect.arrayContaining(["deksel.buiten", "deksel.binnen"]));
    expect(sjablonenVoor(alleVlakken(o))).toContain("dekselBakBinnen");
    const s = pasSjabloonToe(o, "dekselBakBinnen");
    expect(laagVoor(s, "deksel.buiten")!.papier).not.toBe(laagVoor(s, "bak.buiten")!.papier);
  });
});

describe("8.4: bakkentoren met deksel", () => {
  const d5 = () => nieuwOntwerpVan("bakkentoren", "nl", "d5");

  it("BT-e blijft: H 125, hd = 0,45 × H = 56, dekselbak binnen 130,5 × 130,5", () => {
    const r = berekenTemplate(d5());
    expect(r.afgeleid.H).toBe(125);
    expect(r.afgeleid.hd).toBe(56);
    expect(plaat(r, "F")).toEqual([130.5, 130.5, 1]);
    expect(r.afgeleid.sd).toBe(1.5);
  });

  it("hd vastzetten werkt; sd verandert de dekselbak", () => {
    const r = berekenTemplate(zet(d5(), { hd: 40, sd: 2 }));
    expect(r.afgeleid.hd).toBe(40);
    expect(plaat(r, "F")).toEqual([131, 131, 1]);
    expect(plaat(r, "H")).toEqual([131, 42, 2]);
  });

  it("grens hd ≤ H; waarschuwing bij hd < 15", () => {
    expect(berekenTemplate(zet(d5(), { hd: 300 })).afgeleid.hd).toBe(125);
    const r = berekenTemplate(zet(d5(), { hd: 12 }));
    expect(r.meldingen.map((m) => m.code)).toContain("deksel-te-laag");
  });
});
