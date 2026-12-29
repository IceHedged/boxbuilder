// Plan 0.9.8, DM2 (TK1, TK2, TK6, IN4, IN6): de keuze van het thema (src/gedeeld/thema.ts) zonder DOM, en het logo.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { RESERVE, THEMASLEUTEL, leesThema, themaGewijzigd, themaKleur, themaVan, themakeuzes } from "../../src/gedeeld/thema";
import nl from "../../src/i18n/nl.json";
import en from "../../src/i18n/en.json";

const wortel = join(__dirname, "..", "..");
const lees = (p: string) => readFileSync(join(wortel, p), "utf8");
const opslag = (waarde: string | null) => ({ getItem: (k: string) => (k === THEMASLEUTEL ? waarde : null) });

describe("TK1: de keuze van het thema", () => {
  it("de sleutel is bound.thema; de keuzes zijn systeem, licht, donker", () => {
    expect(THEMASLEUTEL).toBe("bound.thema");
    expect([...themakeuzes]).toEqual(["systeem", "licht", "donker"]);
  });
  it("zonder bewaarde keuze: systeem (VK4 a)", () => {
    expect(leesThema(opslag(null))).toBe("systeem");
    expect(leesThema(undefined)).toBe("systeem");
  });
  it("een bewaarde keuze komt terug", () => {
    for (const k of themakeuzes) expect(leesThema(opslag(k))).toBe(k);
  });
  it("een onbekende waarde → systeem", () => {
    for (const w of ["", "dark", "Donker", "zwart"]) expect(leesThema(opslag(w))).toBe("systeem");
  });
  it("een opslag die weigert → systeem", () => {
    expect(leesThema({ getItem: () => { throw new Error("geweigerd"); } })).toBe("systeem");
  });
});

describe("TK2: het zichtbare thema", () => {
  it("systeem volgt het systeem", () => {
    expect(themaVan("systeem", true)).toBe("donker");
    expect(themaVan("systeem", false)).toBe("licht");
  });
  it("licht en donker gaan voor het systeem", () => {
    expect(themaVan("licht", true)).toBe("licht");
    expect(themaVan("donker", false)).toBe("donker");
  });
});

describe("IN4: themaKleur zonder DOM geeft de lichte waarde", () => {
  // de declaraties van het eerste blok :root van thema.css
  const css = lees("src/gedeeld/thema.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const blok = /:root\s*\{([^{}]*)\}/.exec(css)![1]!;
  const waarde = (naam: string) => new RegExp(`${naam}\\s*:\\s*([^;]+);`).exec(blok)?.[1]?.trim();
  /** de lichte waarde: een hex, het lichte deel van light-dark(), of het token dat een naam doorgeeft (var()) */
  const licht = (w: string | undefined): string | undefined => {
    const door = /^var\((--[\w-]+)\)$/.exec(w ?? "")?.[1];
    return door ? licht(waarde(door)) : (/^light-dark\(\s*(#[0-9a-f]{6})\s*,/.exec(w ?? "")?.[1] ?? w);
  };
  // K2 (IN3): --ruimte geeft --werkvlak door, en dat is een mengsel. De reserve is de lichte uitkomst van dat mengsel;
  // tests/gedeeld/contrast.test.ts rekent haar na (daar staat het kleurrekenen).
  const MENGSEL_DOORGEGEVEN: Record<string, string> = { "--ruimte": "var(--werkvlak)" };

  it.each(Object.entries(RESERVE).filter(([naam]) => !(naam in MENGSEL_DOORGEGEVEN)))("RESERVE %s = %s, zoals in thema.css", (naam, hex) => {
    expect(licht(waarde(naam))).toBe(hex);
  });
  it.each(Object.entries(MENGSEL_DOORGEGEVEN))("RESERVE %s: thema.css geeft %s door (een mengsel; de waarde staat in TT3)", (naam, door) => {
    expect(waarde(naam)).toBe(door);
    expect(RESERVE[naam]).toMatch(/^#[0-9a-f]{6}$/);
    expect(licht(waarde(naam))).toMatch(/^color-mix\(/);
  });
  it("elk token van thema.css met een vaste waarde staat in RESERVE", () => {
    const vast = [...blok.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].filter((m) => /^#[0-9a-f]{6}$|^light-dark\(\s*#[0-9a-f]{6}\s*,/.test(m[2]!.trim())).map((m) => m[1]!);
    expect(vast.filter((naam) => !(naam in RESERVE))).toEqual([]);
  });
  it("themaKleur geeft de reserve; een mengsel of een onbekend token geeft inkt", () => {
    for (const [naam, hex] of Object.entries(RESERVE)) expect(themaKleur(naam)).toBe(hex);
    expect(themaKleur("--werkvlak")).toBe(RESERVE["--inkt"]);
    expect(themaKleur("--bestaat-niet")).toBe("#2a2620");
  });
  it("themaGewijzigd geeft de functie terug die afmeldt", () => {
    const af = themaGewijzigd(() => {});
    expect(typeof af).toBe("function");
    af();
  });
});

describe("TK6: de sleutels van het thema en de menu's in beide talen", () => {
  const SLEUTELS = ["thema.titel", "thema.systeem", "thema.licht", "thema.donker", "beeld.logoAchter", "over.titel", "menu.bestand", "menu.beeld", "menu.help", "menu.openen", "menu.afsluiten"];
  it.each(SLEUTELS)("%s", (sleutel) => {
    expect((nl as Record<string, string>)[sleutel]).toBeTruthy();
    expect((en as Record<string, string>)[sleutel]).toBeTruthy();
  });
  it("elke keuze heeft een naam (thema.<keuze>)", () => {
    for (const k of themakeuzes) expect(`thema.${k}` in nl).toBe(true);
  });
  it("4.2: de teksten van het hoofdmenu (VK6 a)", () => {
    expect(nl["app.ondertitelBound"]).toBe("Ontwerpstudio voor boekbinden en kartonnage.");
    expect(en["app.ondertitelBound"]).toBe("Design studio for bookbinding and boxmaking.");
    expect(nl["start.stabUitleg"]).toBe("Japanse steekbindingen");
    expect(en["start.stabUitleg"]).toBe("Japanese stabbinding");
    expect(nl["start.boxbuilderUitleg"]).toBe("Kartonnage");
    expect(en["start.boxbuilderUitleg"]).toBe("Boxmaking");
  });
});

describe("hoofdstuk 6, IN6: het logo", () => {
  it.each(["bound-logo.svg", "bound-logo-klein.svg"])("img/logo/%s is byte-gelijk aan de mockup (bron, niet wijzigen)", (naam) => {
    expect(readFileSync(join(wortel, "img/logo", naam)).equals(readFileSync(join(wortel, "docs/0.9.8/mockup", naam)))).toBe(true);
  });
  it("logo.ts heeft geen kleur: het logo is currentColor (TH6)", () => {
    const bron = lees("src/gedeeld/ui/raam/logo.ts");
    expect(bron).not.toMatch(/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/);
    expect(bron).toContain("currentColor");
  });
  it("logo.ts maakt van de bron een SVG zonder vaste kleur en zonder metadata", () => {
    // dezelfde bewerking als logo.ts (dat de bron met Vite leest), hier op het bestand zelf
    const bron = lees("src/gedeeld/ui/raam/logo.ts");
    for (const naam of ["bound-logo.svg", "bound-logo-klein.svg"]) {
      expect(bron).toContain(`img/logo/${naam}?raw`);
      const svg = lees(`img/logo/${naam}`);
      expect(svg.match(/ fill="[^"]*"/g)).toHaveLength(1);
      expect(svg).toContain("<svg ");
    }
  });
});
