// H25.15 (plan 0.9.11, 6.3): de keuzes van de regel Cricut in het exportscherm, onthouden bij de andere keuzes (EX2).
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { CricutUitkomst } from "../../../src/boxbuilder/kern/cricut";
import { STANDAARD_KEUZES } from "../../../src/boxbuilder/kern/cricut/soorten";
import { cricutMatten, cricutStatus, cricutStuk, cricutTelling, cricutVoorbeeld, probeerCricut } from "../../../src/boxbuilder/ui/export/cricut";
import { lees, SLEUTEL, type Keuzes } from "../../../src/boxbuilder/ui/export/keuzes";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { testLetters } from "../../helpers/letters";
import { groteZwenkdoos, metVellen, vel } from "./export-hulp";

const eigen = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
let opslag = new Map<string, string>();
beforeEach(() => {
  opslag = new Map();
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: { getItem: (k: string) => opslag.get(k) ?? null, setItem: (k: string, v: string) => void opslag.set(k, v) } });
});
afterEach(() => {
  if (eigen) Object.defineProperty(globalThis, "localStorage", eigen);
  else delete (globalThis as { localStorage?: unknown }).localStorage;
});

describe("EX2, 6.3: de keuzes van de regel Cricut", () => {
  it("CR13: zonder bewaarde keuzes staat de regel Cricut uit; de andere regels zijn als voorheen", () => {
    const k = lees();
    expect(k.aan).toEqual({ handleiding: true, kobo: false, cricut: false, grijsbord: true, papier: true, print: false, uitslagen: false });
    expect(k.kobo).toEqual({ staand: true, liggend: false });
  });

  it("CI11, CR7a, CR11: de standaard is overmaten, bogen, grijsbord en pen aan, en geen keuze per materiaal", () => {
    expect(lees().cricut).toEqual({ overmaten: true, bogen: true, grijsbord: true, pen: true, materialen: {} });
    // een eigen kopie: een wijziging in het scherm raakt de standaard van de kern niet
    const k = lees();
    k.cricut.overmaten = false;
    k.cricut.materialen["papier:x"] = { mat: "klein" };
    expect(STANDAARD_KEUZES).toEqual({ overmaten: true, bogen: true, grijsbord: true, pen: true, materialen: {} });
    expect(lees().cricut).toEqual(STANDAARD_KEUZES);
  });

  it("EX2: een oud bewaard object zonder de velden van de Cricut krijgt de standaard, en houdt wat er stond", () => {
    opslag.set(SLEUTEL, JSON.stringify({ aan: { handleiding: false, kobo: true, grijsbord: true, papier: false, print: true, uitslagen: true }, papierUit: ["p1"], kobo: { staand: false, liggend: true } }));
    const k = lees();
    expect(k.aan).toEqual({ handleiding: false, kobo: true, cricut: false, grijsbord: true, papier: false, print: true, uitslagen: true });
    expect(k.papierUit).toEqual(["p1"]);
    expect(k.kobo).toEqual({ staand: false, liggend: true });
    expect(k.cricut).toEqual(STANDAARD_KEUZES);
  });

  it("EX2: een bewaard object met maar een deel van de keuzes van de Cricut wordt aangevuld", () => {
    opslag.set(SLEUTEL, JSON.stringify({ aan: { cricut: true }, cricut: { bogen: false } }));
    const k = lees();
    expect(k.aan.cricut).toBe(true);
    expect(k.aan.handleiding).toBe(true);
    expect(k.cricut).toEqual({ overmaten: true, bogen: false, grijsbord: true, pen: true, materialen: {} });
  });

  it("CI11, CM6, CR11: bewaarde keuzes blijven, ook per materiaal", () => {
    const bewaard: Keuzes = lees();
    bewaard.aan.cricut = true;
    bewaard.cricut = { overmaten: false, bogen: false, grijsbord: false, pen: false, materialen: { "papier:p1": { mat: "groot", rand: 12, tussen: 4, materiaal: "Cardstock" }, "grijsbord:2": { mat: "klein" } } };
    opslag.set(SLEUTEL, JSON.stringify(bewaard));
    const k = lees();
    expect(k.aan.cricut).toBe(true);
    expect(k.cricut).toEqual(bewaard.cricut);
  });

  it("EX2: onleesbare opslag geeft de standaard", () => {
    opslag.set(SLEUTEL, "{geen json");
    expect(lees().aan.cricut).toBe(false);
    expect(lees().cricut).toEqual(STANDAARD_KEUZES);
  });
});

/** Een uitkomst met alleen wat de telling leest: per materiaal de matten (keer, goed) en wat niet past of ontbreekt. */
const uitkomst = (materialen: { matten: [keer: number, goed: boolean][]; pastNiet: number; tekort: number }[]): CricutUitkomst =>
  ({
    standen: { overmaten: true, bogen: true },
    materialen: materialen.map((m) => ({
      matten: m.matten.map(([keer, goed]) => ({ keer, controle: { goed } })),
      pastNiet: Array.from({ length: m.pastNiet }, () => ({})),
      tekort: m.tekort ? { oppervlak: 1, codes: Array.from({ length: m.tekort }, () => "P1") } : null,
    })),
  }) as unknown as CricutUitkomst;

describe("6.3: de teksten van de regel Cricut in het exportscherm", () => {
  it("6.3, CR12: de statusbalk noemt het aantal matten (2× snijden telt twee keer) en het aantal delen dat niet past (CR9, CM7) of ontbreekt (CM10)", () => {
    const u = uitkomst([
      { matten: [[2, true], [1, true]], pastNiet: 1, tekort: 0 },
      { matten: [[2, true], [1, false]], pastNiet: 0, tekort: 1 },
    ]);
    expect(cricutStatus("nl", u)).toBe("Cricut: 5 matten · 2 delen passen niet");
    expect(cricutStatus("en", u)).toBe("Cricut: 5 mats · 2 parts do not fit");
    expect(cricutMatten("nl", u)).toBe("5 matten");
  });

  it("6.3: één mat en één deel staan in het enkelvoud; zonder uitkomst zijn er 0 matten", () => {
    const u = uitkomst([{ matten: [[1, true]], pastNiet: 1, tekort: 0 }]);
    expect(cricutStatus("nl", u)).toBe("Cricut: 1 mat · 1 deel past niet");
    expect(cricutStatus("en", u)).toBe("Cricut: 1 mat · 1 part does not fit");
    expect(cricutStatus("nl", uitkomst([]))).toBe("Cricut: 0 matten · 0 delen passen niet");
    expect(cricutMatten("nl", null)).toBe("0 matten");
    expect(cricutMatten("nl", 3)).toBe("3 matten");
  });

  it("6.3, CM1, CM2: de vellen van het ontwerp als tekst: maat met het aantal, zonder aantal, of de rol", () => {
    expect(cricutStuk("nl", { breedte: 500, hoogte: 700, aantal: 4 })).toBe("500 × 700 mm (4×)");
    expect(cricutStuk("nl", { breedte: 304.8, hoogte: 609.6, aantal: 2 })).toBe("304,8 × 609,6 mm (2×)");
    expect(cricutStuk("en", { breedte: 304.8, hoogte: 609.6, aantal: 2 })).toBe("304.8 × 609.6 mm (2×)");
    expect(cricutStuk("nl", { breedte: 210, hoogte: 297, aantal: Infinity })).toBe("210 × 297 mm");
    expect(cricutStuk("nl", { breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true })).toBe("rol");
    expect(cricutStuk("en", { breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true })).toBe("roll");
  });

  it("6.3: zonder uitkomst of zonder letters heeft het voorbeeld geen legkaarten", () => {
    expect(cricutVoorbeeld(null, "Doos", "nl", null)).toEqual([]);
    expect(cricutVoorbeeld(uitkomst([]), "Doos", "nl", null)).toEqual([]);
  });

  it("6.3, CR9, CM7: een echt ontwerp: de statusbalk telt de matten en de delen die niet passen zoals de uitkomst ze geeft; het voorbeeld heeft één legkaart per bestand, na de lijst", async () => {
    // de grote zwenkdoos van het plan: het kruis van 492 × 334 past op geen mat, drie kartondelen op geen vel grijsbord
    const o = metVellen(groteZwenkdoos(), [vel(500, 700)]);
    const u = probeerCricut(o, berekenTemplate(o), "nl", STANDAARD_KEUZES)!;
    const pastNiet = u.materialen.flatMap((m) => m.pastNiet.map((p) => p.code));
    expect(pastNiet).toEqual(expect.arrayContaining(["P1", "A", "B1", "B2"]));
    const matten = u.materialen.reduce((n, m) => n + m.matten.reduce((k, x) => k + x.keer, 0), 0);
    expect(matten).toBeGreaterThan(1);
    expect(cricutTelling(u)).toEqual({ matten, pastNiet: pastNiet.length, fouten: 0 });
    expect(cricutStatus("nl", u)).toBe(`Cricut: ${matten} matten · ${pastNiet.length} delen passen niet`);
    expect(cricutStatus("en", u)).toBe(`Cricut: ${matten} mats · ${pastNiet.length} parts do not fit`);
    // het voorbeeld: de lijst vooraan (met "Past niet"), dan één legkaart per snijbestand; elke pagina is A4 staand en heeft de letters erin
    const paginas = cricutVoorbeeld(u, o.naam, "nl", await testLetters());
    expect(paginas).toHaveLength(1 + u.materialen.reduce((n, m) => n + m.matten.length, 0));
    expect(paginas.every((p) => p.deel === "cricut" && p.formaat === "staand")).toBe(true);
    expect(paginas[0]!.titel).toBe("Cricut – legkaarten");
    const eerste = paginas[0]!.maak();
    expect(eerste).toMatch(/^<svg [^>]*><style>@font-face/);
    expect(eerste).toContain("Past niet");
    expect(paginas[1]!.maak()).toContain("@font-face");
  });
});
