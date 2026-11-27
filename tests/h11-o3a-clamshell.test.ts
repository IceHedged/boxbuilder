// H11.3, H11.6 (plan 0.5, 8.1, Y6): O3a clamshell (drop-spine) en O3b clamshell met lade.
import { describe, expect, it } from "vitest";
import { TEMPLATES } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan, templateInfo } from "../src/boxbuilder/kern/templates";
import { vertaal } from "../src/i18n";

const plaat = (r: ReturnType<typeof berekenTemplate>, code: string) => {
  const p = r.karton.find((x) => x.code === code);
  if (!p) throw new Error(`geen ${code}`);
  return [p.lengte, p.breedte, p.aantal];
};

describe("O3a clamshell (H11.6, testgeval 210 × 148 × 20)", () => {
  const r = berekenTemplate(nieuwOntwerpVan("o3a", "nl"));

  it("standaard invoer = het testgeval", () => {
    expect(templateInfo("o3a").invoer).toEqual({ L: 210, W: 148, T: 20 });
  });

  it("binnenbak: bodem 212 × 149; kop/voet 149 × 23 (2×); voorwand 216 × 23", () => {
    expect(plaat(r, "A1")).toEqual([212, 149, 1]);
    expect(plaat(r, "C1")).toEqual([149, 23, 2]);
    expect(plaat(r, "B1")).toEqual([216, 23, 1]);
    expect(r.afgeleid.binnenbakL).toBe(216);
    expect(r.afgeleid.binnenbakW).toBe(151);
    expect(r.afgeleid.binnenbakH).toBe(23);
  });

  it("buitenbak binnen 217,5 × 152,5 × 24 (Q4: binnenbak buiten karton + 2p + c; hoogte + p + 0,5; naar boven)", () => {
    expect([r.afgeleid.buitenbakLi, r.afgeleid.buitenbakWi, r.afgeleid.buitenbakHi]).toEqual([217.5, 152.5, 24]);
    expect(plaat(r, "A2")).toEqual([217.5, 152.5, 1]);
    expect(plaat(r, "C2")).toEqual([152.5, 26, 2]);
    expect(plaat(r, "B2")).toEqual([221.5, 26, 1]);
  });

  it("kast: K1 = K3 = 227,5 × 159,5; K2 = 227,5 × 27; doos 227,5 × 159,5 × 31", () => {
    expect(plaat(r, "K1")).toEqual([227.5, 159.5, 1]);
    expect(plaat(r, "K3")).toEqual([227.5, 159.5, 1]);
    expect(plaat(r, "K2")).toEqual([227.5, 27, 1]);
    expect(r.buitenmaat).toEqual({ lengte: 227.5, breedte: 159.5, hoogte: 31 });
  });

  it("de buitenbak sluit over de binnenbak (KB: vrij); de deksel draait om de rug", () => {
    expect(r.scharnieren?.map((s) => s.id)).toEqual(["K3"]);
    expect(r.scharnieren![0]!.blokken).toEqual(expect.arrayContaining(["K3", "A2", "B2", "C2a", "C2b"]));
  });

  it("bekleding: binnenbak en buitenbak buiten (strook om 3 wanden) en binnen; kast", () => {
    expect(r.bekleding.map((v) => v.id)).toEqual(expect.arrayContaining(["binnenbak.buiten", "buitenbak.buiten", "binnenbak.binnen", "buitenbak.binnen", "kast.buiten"]));
  });
});

describe("N2: templatekaarten \"Clamshell\" en \"Clamshell met lade\"", () => {
  it("O3a en O3b staan in de templatekeuze, O3a eerst", () => {
    expect(TEMPLATES.indexOf("o3a")).toBe(TEMPLATES.indexOf("o3") - 1);
    expect(vertaal("nl", "template.o3a")).toBe("Clamshell");
    expect(vertaal("nl", "template.o3")).toBe("Clamshell met lade");
    expect(vertaal("en", "template.o3")).toBe("Clamshell with drawer");
  });

  it("O3b = de vroegere O3 (testwaarden H11.6 ongewijzigd)", () => {
    const r = berekenTemplate(nieuwOntwerpVan("o3", "nl"));
    expect(r.buitenmaat).toEqual({ lengte: 226, breedte: 157.5, hoogte: 101 });
  });
});
