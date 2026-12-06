// Bouwplan 0.8.4, 6.6 (BG1–BG9) en 6.5 (EV6: de som in een getalveld).
import { existsSync } from "node:fs";
import { describe, expect, test } from "vitest";
import nl from "../../src/i18n/nl.json";
import en from "../../src/i18n/en.json";
import { KAARTEN, TEMPLATE_INFO, berekenTemplate, nieuwOntwerpVan } from "../../src/boxbuilder/kern/templates";
import {
  BEGRIP_ICOON,
  GROEPEN,
  KASTEN,
  PLAATS_ICOON,
  alleRegels,
  begripVan,
  groepVanVlak,
  woordSleutel,
  type Regel,
} from "../../src/boxbuilder/ui/begrippen";
import { rekenSom, stapVan } from "../../src/boxbuilder/ui/som";

const talen = [nl as Record<string, string>, en as Record<string, string>];

// 0.8.5 (H28, MG14): de 19 kaarten van 0.8 en de Magneetdoos
describe("BG9: elke parameter van alle templates heeft een regel in begrippen.ts", () => {
  for (const k of KAARTEN) {
    test(`${k.template}${k.preset ? ` (${k.preset})` : ""}`, () => {
      const info = TEMPLATE_INFO[k.template];
      const o = nieuwOntwerpVan(k.template, "nl", k.preset);
      const namen = new Set([
        ...Object.keys(info.invoer),
        ...(info.extra ?? []),
        ...info.afgeleid,
        ...Object.keys(berekenTemplate(o).afgeleid ?? {}),
        ...Object.keys(info.nieuw ?? {}),
        ...(info.schakelaars ?? []),
        ...Object.keys(info.keuzes ?? {}),
        "t", "l", "sk", "o", "f",
      ]);
      const zonder = [...namen].filter((n) => begripVan(k.template, n) === undefined);
      expect(zonder).toEqual([]);
    });
  }

  test("invoer en vast te zetten maten zijn nooit intern (anders geen veld op het scherm)", () => {
    for (const k of KAARTEN) {
      const info = TEMPLATE_INFO[k.template];
      for (const n of [...Object.keys(info.invoer), ...(info.extra ?? []), ...info.afgeleid]) expect(begripVan(k.template, n), `${k.template} ${n}`).not.toBe("intern");
    }
  });
});

describe("BG4: de richting bepaalt het woord", () => {
  test("dozen: lengte × breedte × hoogte; kasten en lades: breedte × diepte × hoogte", () => {
    const w = (t: Parameters<typeof begripVan>[0], n: string) => woordSleutel(t, begripVan(t, n) as Regel);
    expect([w("kraagdoos", "Li"), w("kraagdoos", "Wi"), w("kraagdoos", "Hi")]).toEqual(["bb.begrip.lengte", "bb.begrip.breedte", "bb.begrip.hoogte"]);
    expect([w("o3", "Li"), w("o3", "Wi")]).toEqual(["bb.begrip.breedte", "bb.begrip.diepte"]);
    expect([w("d2", "Bi"), w("d2", "D")]).toEqual(["bb.begrip.breedte", "bb.begrip.diepte"]);
    expect([w("d3", "L"), w("d3", "W"), w("d3", "H")]).toEqual(["bb.begrip.lengte", "bb.begrip.breedte", "bb.begrip.hoogte"]);
    expect(w("bakkentoren", "Ab")).toBe("bb.begrip.breedte");
    expect(KASTEN).toEqual(["o3", "o4", "o5", "d2", "d6", "bakkentoren"]);
  });

  test("het icoon volgt de richting, niet het woord", () => {
    const li = begripVan("kraagdoos", "Li") as Regel;
    const bi = begripVan("d2", "Bi") as Regel;
    expect(BEGRIP_ICOON[li.begrip]).toBe("b-x");
    expect(BEGRIP_ICOON[bi.begrip]).toBe("b-x");
    expect(BEGRIP_ICOON[(begripVan("d2", "D") as Regel).begrip]).toBe("b-z");
  });
});

test("BG7: D2 Mx, Mz, Mh heten Mantel · buiten, niet Middenbak", () => {
  for (const n of ["Mx", "Mz", "Mh"]) expect(begripVan("d2", n)).toMatchObject({ groep: "mantel", plaats: "buiten" });
  expect(begripVan("d4", "Mx")).toMatchObject({ groep: "middenbak", plaats: "binnen" });
  expect(nl["bb.groep.mantel" as keyof typeof nl]).toBe("Mantel");
});

test("BG5, BG8: elk icoon bestaat; elke sleutel bb.begrip.*, bb.groep.*, bb.plaats.* staat in nl en en", () => {
  for (const i of [...Object.values(BEGRIP_ICOON), ...Object.values(PLAATS_ICOON), ...GROEPEN.map((g) => g.icoon), "slot", "ruler"])
    expect(existsSync(`img/icons/ui/${i}.svg`), i).toBe(true);
  const sleutels = new Set<string>();
  for (const [sleutel, b] of alleRegels()) {
    if (b === "intern") continue;
    const t = sleutel.split("@")[1] ?? "kraagdoos";
    sleutels.add(woordSleutel(t as Parameters<typeof woordSleutel>[0], b));
    if (b.plaats) sleutels.add(`bb.plaats.${b.plaats}`);
  }
  for (const k of KASTEN) for (const b of ["x", "z"] as const) sleutels.add(woordSleutel(k, { groep: "kast", begrip: b }));
  for (const g of GROEPEN) sleutels.add(`bb.groep.${g.id}`);
  for (const taal of talen) for (const s of sleutels) expect(taal[s], s).toBeTruthy();
});

test("BG1: geen letter in een woord", () => {
  for (const [s, w] of Object.entries(nl).filter(([s]) => s.startsWith("bb.begrip.") || s.startsWith("bb.groep."))) expect(w, s).not.toMatch(/\b[A-Z][a-z]?\b|\b[a-z]\b/);
});

test("EV4: de groep van een vlak", () => {
  expect(groepVanVlak("lade2.buiten", ["kast", "lades", "lade"])).toBe("lade");
  expect(groepVanVlak("deksel.buiten", ["bak", "deksel", "kraag"])).toBe("deksel");
  expect(groepVanVlak("zijkant", ["bak"])).toBeUndefined();
});

describe("EV6: een som mag; de stap van de pijltjes", () => {
  test("som", () => {
    expect(rekenSom("120+2*3")).toBe(126);
    expect(rekenSom("1,5 + 2")).toBe(3.5);
    expect(rekenSom("(10-4)/2")).toBe(3);
    expect(rekenSom("-3+5")).toBe(2);
    expect(rekenSom("160")).toBe(160);
    expect(rekenSom("12,")).toBeNull();
    expect(rekenSom("2*")).toBeNull();
    expect(rekenSom("a+1")).toBeNull();
    expect(rekenSom("1/0")).toBeNull();
    expect(rekenSom("")).toBeNull();
    expect(rekenSom("0.1+0.2")).toBe(0.3);
  });
  test("pijl = 1 mm, Shift = 10, Alt = 0,1; een aantal altijd 1", () => {
    expect(stapVan({ shiftKey: false, altKey: false }, "maat")).toBe(1);
    expect(stapVan({ shiftKey: true, altKey: false }, "maat")).toBe(10);
    expect(stapVan({ shiftKey: false, altKey: true }, "maat")).toBe(0.1);
    expect(stapVan({ shiftKey: true, altKey: false }, "aantal")).toBe(1);
  });
});
