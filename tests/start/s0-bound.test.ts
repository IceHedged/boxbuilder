// Plan 0.7, S0: Bound-skelet. Startvenster met twee modules, keuze onthouden, bestand opent de juiste module,
// versie 0.7.0, Libron overal (B9, K8).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { moduleVoorBestand, leesKeuze, bewaarKeuze, KEUZESLEUTEL } from "../../src/start/keuze";
import { tekensVan } from "../../src/gedeeld/lettertype/cmap";
import { splitsOpReserve } from "../../src/gedeeld/pdf/letters";
import { testLetters } from "../helpers/letters";
import nl from "../../src/i18n/nl.json";
import en from "../../src/i18n/en.json";

const json = (p: string) => JSON.parse(readFileSync(p, "utf8")) as Record<string, unknown>;

describe("3.1: een bestand opent de juiste module", () => {
  it(".boxbuilder → Boxbuilder", () => {
    expect(moduleVoorBestand("doos.boxbuilder", "{}")).toBe("boxbuilder");
  });
  it("KC:BS6: .kaftcraft → KaftCraft", () => {
    expect(moduleVoorBestand("Lotus 210.kaftcraft", "{}")).toBe("kaft");
  });
  it(".json met motifs of holes → Studio", () => {
    expect(moduleVoorBestand("lotus.json", JSON.stringify({ name: "lotus", motifs: [] }))).toBe("stab");
    expect(moduleVoorBestand("fig_pattern.json", JSON.stringify({ holes: [] }))).toBe("stab");
  });
  it("een ander bestand → geen module", () => {
    expect(moduleVoorBestand("x.json", JSON.stringify({ a: 1 }))).toBeNull();
    expect(moduleVoorBestand("x.json", "geen json")).toBeNull();
    expect(moduleVoorBestand("x.txt", "tekst")).toBeNull();
  });
});

describe("3.1: keuze onthouden", () => {
  it("zonder vinkje: niets bewaard", () => {
    const opslag = new Map<string, string>();
    const s = { getItem: (k: string) => opslag.get(k) ?? null, setItem: (k: string, v: string) => void opslag.set(k, v), removeItem: (k: string) => void opslag.delete(k) };
    expect(leesKeuze(s)).toBeNull();
    bewaarKeuze(s, "stab", false);
    expect(leesKeuze(s)).toBeNull();
    bewaarKeuze(s, "stab", true);
    expect(leesKeuze(s)).toBe("stab");
    expect(opslag.get(KEUZESLEUTEL)).toBe("stab");
    bewaarKeuze(s, "boxbuilder", false);
    expect(leesKeuze(s)).toBeNull();
  });
  it("een onbekende waarde telt niet", () => {
    const s = { getItem: () => "iets", setItem: () => {}, removeItem: () => {} };
    expect(leesKeuze(s)).toBeNull();
  });
});

describe("B15: versie 0.9.8 (plan 0.9.8, visuele vernieuwing), naam Bound", () => {
  it("package.json, package-lock.json, tauri.conf.json, Cargo.toml en Cargo.lock", () => {
    expect(json("package.json").version).toBe("0.9.14");
    const slot = json("package-lock.json") as { version: string; packages: Record<string, { version?: string }> };
    expect([slot.version, slot.packages[""]?.version]).toEqual(["0.9.14", "0.9.14"]);
    expect(readFileSync("src-tauri/Cargo.lock", "utf8")).toContain('name = "bound"\nversion = "0.9.14"');
    expect(json("package.json").name).toBe("bound");
    const conf = json("src-tauri/tauri.conf.json");
    expect(conf.version).toBe("0.9.14");
    expect(conf.productName).toBe("Bound");
    expect(readFileSync("src-tauri/Cargo.toml", "utf8")).toMatch(/^version = "0.9.14"$/m);
  });
  it("startvenster in beide talen", () => {
    for (const t of [nl, en] as Record<string, string>[]) {
      // Plan 0.9.8, HM8: start.vraag en start.binnenkort zijn vervallen (zie tests/start/hoofdmenu.test.ts)
      for (const k of ["start.stab", "start.boxbuilder", "start.onthoud", "start.terug"]) expect(t[k]).toBeTruthy();
    }
    expect((nl as Record<string, string>)["app.naam"]).toBe("Bound");
  });
});

describe("B9, K8: Libron overal, reserveletter alleen voor tekens die Libron niet heeft", () => {
  it("Libron is ingebouwd en heeft de gewone tekens", async () => {
    const { regulier } = await testLetters();
    const tekens = tekensVan(Uint8Array.from(Buffer.from(regulier, "base64")));
    for (const c of "AZaz09ëéü×−–…½") expect(tekens.has(c.codePointAt(0)!)).toBe(true);
    expect(tekens.has("→".codePointAt(0)!)).toBe(false);
  });
  it("splitst tekst in stukken per lettertype", () => {
    const heeft = new Set([..."ab c"].map((c) => c.codePointAt(0)!));
    expect(splitsOpReserve("ab → c", heeft)).toEqual([
      { tekst: "ab ", reserve: false },
      { tekst: "→", reserve: true },
      { tekst: " c", reserve: false },
    ]);
    expect(splitsOpReserve("abc", heeft)).toEqual([{ tekst: "abc", reserve: false }]);
  });
  it("het lettertype van de schermen is Libron", () => {
    const css = readFileSync("src/gedeeld/thema.css", "utf8");
    expect(css).toMatch(/@font-face[^}]*Libron/);
    expect(css).toMatch(/font-family:\s*"?Libron/);
  });
});
