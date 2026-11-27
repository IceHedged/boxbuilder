// H18.6 (vanaf 0.5, N8, plan 0.5, 8.7): veelhoekbak. Testwaarden VH-a … VH-d letterlijk (exacte maten, Q5).
import { describe, expect, it } from "vitest";
import { alleVlakken, laagVoor } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { contextVan, optiesVoorVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { bouwVeelhoek, veelhoekKraag } from "../src/boxbuilder/kern/bouwstenen/veelhoek";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";

const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
function ontwerp(extra: Record<string, number> = {}): Ontwerp {
  const o = nieuwOntwerpVan("veelhoek", "nl");
  for (const [k, w] of Object.entries(extra)) o.parameters[k] = par(w);
  return o;
}

describe("VH-a: n = 8, W = 120, Hi = 60, t = 2, strook", () => {
  const v = bouwVeelhoek({ n: 8, W: 120, Hi: 60, t: 2, p: 0.2, methode: "strook" });
  it("a = 49,7 (exact 49,706); g = 1,66", () => {
    expect(r1(v.a)).toBe(49.7);
    expect(Math.round(v.a * 1000) / 1000).toBe(49.706);
    expect(r2(v.g)).toBe(1.66);
  });
  it("wand 49,7 × 62 (8×); buitenzijde 51,36", () => {
    expect([r1(v.wand.breedte), v.wand.hoogte, v.wand.aantal]).toEqual([49.7, 62, 8]);
    expect(r2(v.ao)).toBe(51.36);
  });
  it("strook buiten 425,9 lang (n · ao + 15)", () => {
    expect(r1(v.strookLengte)).toBe(425.9);
  });
  it("opgezet deksel binnen 125,5", () => {
    expect(v.deksel(15).Wd).toBe(125.5);
  });
});

describe("VH-b: VH-a met kraag (u = 15, p = 0,2, db = 2,4)", () => {
  const k = veelhoekKraag({ n: 8, W: 120, Hi: 60, t: 2, p: 0.2, u: 15, db: 2.4 });
  it("Wk = 114,6; ak = 47,5; kraaghoogte 72,6; kraag buiten 119,4; dekselplaat 121", () => {
    expect(r1(k.Wk)).toBe(114.6);
    expect(r1(k.ak)).toBe(47.5);
    expect(r1(k.hoogte)).toBe(72.6);
    expect(r1(k.buiten)).toBe(119.4);
    expect(k.dekselplaat).toBe(121);
  });
  it("A10: kraag en deksel krijgen 'meet na'; hd = u + 1 + t = 18", () => {
    expect(k.hd).toBe(18);
    const r = berekenTemplate(ontwerp({ bovenkant: 2 }));
    for (const c of ["D", "F", "G"]) expect(r.karton.find((d) => d.code === c)!.meetNa, c).toBe(true);
  });
  it("Q5: de stuklijst rondt af volgens H1.1 (wand 49,5; kraag ín: 47; kraaghoogte 72,5)", () => {
    const r = berekenTemplate(ontwerp({ bovenkant: 2 }));
    expect(r.karton.find((d) => d.code === "B")).toMatchObject({ lengte: 49.5, breedte: 62, aantal: 8 });
    expect(r.karton.find((d) => d.code === "D")).toMatchObject({ lengte: 47, breedte: 72.5, aantal: 8 });
  });
});

describe("VH-c: VH-a, verstek", () => {
  it("wand binnen 49,7, buiten 51,36, kant 22,5°; geen spleet", () => {
    const v = bouwVeelhoek({ n: 8, W: 120, Hi: 60, t: 2, p: 0.2, methode: "verstek" });
    expect(r1(v.a)).toBe(49.7);
    expect(r2(v.ao)).toBe(51.36);
    expect(v.kant).toBe(22.5);
    expect(v.g).toBe(0);
    expect(r2(v.wand.breedte)).toBe(51.36);
  });
});

describe("VH4: V-groef", () => {
  it("één strook bord n · ao lang, groeven van 360°/n, 0,3 bord heel; één naad", () => {
    const v = bouwVeelhoek({ n: 8, W: 120, Hi: 60, t: 2, p: 0.2, methode: "vgroef" });
    expect(v.wand.aantal).toBe(1);
    expect(r1(v.wand.breedte)).toBe(r1(8 * v.ao));
    expect(v.groef).toEqual({ hoek: 45, heel: 0.3, aantal: 7 });
  });
});

describe("VH-d: n = 5 en n = 12 rekenen zonder fout", () => {
  for (const n of [5, 12]) {
    for (const bovenkant of [0, 1, 2]) {
      for (const hoek of [0, 1, 2]) {
        it(`n = ${n}, bovenkant ${bovenkant}, hoekmethode ${hoek}`, () => {
          const o = ontwerp({ n, bovenkant, hoek });
          const r = berekenTemplate(o);
          expect(r.karton.every((d) => Number.isFinite(d.lengte) && Number.isFinite(d.breedte) && d.lengte > 0 && d.breedte > 0)).toBe(true);
          expect(r.blokken.length).toBeGreaterThan(n);
          expect(r.blokken.every((b) => b.min.every(Number.isFinite) && b.max.every(Number.isFinite))).toBe(true);
          const p = berekenPapier(o, r);
          expect(p.length).toBeGreaterThan(0);
        });
      }
    }
  }
  it("n buiten 5–12 → melding", () => {
    expect(berekenTemplate(ontwerp({ n: 4 })).meldingen.map((m) => m.code)).toContain("veelhoek-n");
  });
});

describe("VH1, VH8: template, bodem en bekleding", () => {
  it("bodem: regelmatige n-hoek, W over de vlakken (polygoonplaat)", () => {
    const r = berekenTemplate(ontwerp());
    const A = r.karton.find((d) => d.code === "A")!;
    expect(A.vorm).toHaveLength(8);
    expect([A.lengte, A.breedte]).toEqual([120, 120]);
  });

  it("standaard: n = 8, geen bovenkant, strook", () => {
    const o = nieuwOntwerpVan("veelhoek", "nl");
    expect([o.parameters.n?.waarde, o.parameters.W?.waarde, o.parameters.Hi?.waarde]).toEqual([8, 120, 60]);
    expect(berekenTemplate(o).karton.map((d) => d.code)).toEqual(["A", "B"]);
  });

  it("VH6: opgezet deksel: plaat binnen 125,5 over de vlakken, hd = max(15, 0,35 × Ho) = 22", () => {
    const r = berekenTemplate(ontwerp({ bovenkant: 1 }));
    const F = r.karton.find((d) => d.code === "F")!;
    expect([F.lengte, F.breedte]).toEqual([125.5, 125.5]);
    expect(r.afgeleid.hd).toBe(22);
    expect(r.karton.find((d) => d.code === "G")).toMatchObject({ breedte: 22, aantal: 8 });
  });

  it("VH8: strook rondom n · ao + 15 met V-inkepingen boven en onder bij elke hoek", () => {
    const o = ontwerp();
    const r = berekenTemplate(o);
    const v = alleVlakken(o, r).find((x) => x.id === "bak.buiten")!;
    const opties = optiesVoorVlak(v, laagVoor(o, "bak.buiten") ?? { methode: "automatisch" }, contextVan(o, pasOnderdelenToe(r.blokken, o.onderdelen))).opties;
    const strook = opties[0]!.delen.find((d) => d.uitslag?.naam === "strook")!.uitslag!;
    expect(r1(strook.breedte)).toBe(425.9);
    // de strook begint op een hoek; de overlap van 15 loopt over die hoek: 8 hoeken, boven en onder 16 V-inkepingen
    expect(strook.contour.length).toBe(4 + 16 * 3);
  });

  it("vlakken: bak.buiten, bak.binnen; met deksel ook deksel.buiten en deksel.binnen; met kraag ook kraag", () => {
    expect(berekenTemplate(ontwerp()).bekleding.map((v) => v.id)).toEqual(["bak.buiten", "bak.binnen"]);
    expect(berekenTemplate(ontwerp({ bovenkant: 1 })).bekleding.map((v) => v.id)).toEqual(["bak.buiten", "bak.binnen", "deksel.buiten", "deksel.binnen"]);
    expect(berekenTemplate(ontwerp({ bovenkant: 2 })).bekleding.map((v) => v.id)).toEqual(["bak.buiten", "bak.binnen", "kraag", "deksel.buiten", "deksel.binnen"]);
  });
});
