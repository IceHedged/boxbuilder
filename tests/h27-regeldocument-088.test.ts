// Bouwplan 0.8.8, stap B (STOP 1): de concept-regels 27.22 (herstel van 0.8.7, HS14–HS20) en 25.12 (herstel van de
// tekeningen, HS21–HS28, BC35–BC40) staan in het regeldocument, elk met een voorbeeld met getallen. Deze test rekent de
// getallen na: de stand van nu met de bestaande kern, het voorstel met de formules zoals ze in het document staan (de
// code van het herstel komt in stap F, G en H; `tests/h27-herstel-088.test.ts` en `tests/h25-tekening-088.test.ts`).
// Ook: de schetsen in docs/0.8.8/schets/ en MT49 (FB2–FB4): geen rij van de tabellen "Later" verdwijnt; F1–F11, BL1 en
// BL2 zijn bewaard voor 0.9. De voorbeelden die een beeldmodel nodig hebben, staan in de zware test ernaast.
import { existsSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { rondKarton } from "../src/boxbuilder/kern/afronden";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { gatFlappen } from "../src/boxbuilder/kern/bouwstenen/opening";
import { UITSNEDE } from "../src/boxbuilder/kern/bouwstenen/uitsnede";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { SYMBOLEN, SYMBOLEN_EXTRA } from "../src/boxbuilder/kern/instructie/handeling";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { STROOK_OVERLAP } from "../src/boxbuilder/kern/uitslag";
import nl from "../src/i18n/nl.json";
import { basisdoos, MODULAIR_MATEN } from "./helpers/composities";

const heel = readFileSync("docs/Boxbuilder – bekleedregels kartonnage.md", "utf8");
const tussen = (van: string, tot: string, bron = heel) => {
  const a = bron.indexOf(van);
  if (a < 0) return "";
  const b = bron.indexOf(tot, a + van.length);
  return bron.slice(a, b < 0 ? undefined : b);
};
const h2722 = tussen("### 27.22 Herstel van 0.8.7", "\n## 28.");
const h2512 = tussen("### 25.12 Herstel van de tekeningen", "\n## 26.");
const reeks = (v: string, a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => `${v}${a + i}`);
const rij = (deel: string, c: string) => deel.split(/\r?\n/).find((r) => r.startsWith(`| ${c} |`)) ?? "";
/** Een getal zoals het document het schrijft: 34,25. */
const g = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",");
const m = (...xs: number[]) => xs.map(g).join(" × ");
const toe = (o: Ontwerp, gereedschap: unknown, pad: string): Ontwerp => {
  const x = pasToe(o, gereedschap as Gereedschap, pad);
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return x;
};
/** Alle objecten in een boom die aan `past` voldoen. */
function diep(x: unknown, past: (o: Record<string, unknown>) => boolean, uit: Record<string, unknown>[] = []): Record<string, unknown>[] {
  if (Array.isArray(x)) for (const y of x) diep(y, past, uit);
  else if (x && typeof x === "object") {
    if (past(x as Record<string, unknown>)) uit.push(x as Record<string, unknown>);
    for (const y of Object.values(x)) diep(y, past, uit);
  }
  return uit;
}

// De standaard van de voorbeelden: t = 2, o = 15; vouwkarton d = 0,5 (MD21).
const t = 2;
const o = 15;
const d = 0.5;

describe("27.22 en 25.12 staan in het regeldocument (akkoord STOP 1, 12 dec 2026)", () => {
  it("elke regel HS14–HS20 heeft een rij met een voorbeeld met getallen", () => {
    expect(h2722).toContain("**Akkoord STOP 1 van het bouwplan 0.8.8** (besluit gebruiker, 12 dec 2026");
    for (const c of reeks("HS", 14, 20)) expect(rij(h2722, c), c).toMatch(/Voorbeeld: .*\d/);
  });
  it("elke regel HS21–HS28 heeft een rij met een voorbeeld; BC35–BC40 hebben een regel", () => {
    expect(h2512).toContain("**Akkoord STOP 1 van het bouwplan 0.8.8** (besluit gebruiker, 12 dec 2026");
    for (const c of reeks("HS", 21, 28)) expect(rij(h2512, c), c).toMatch(/Voorbeeld: .*\d/);
    for (const c of reeks("BC", 35, 40)) expect(rij(h2512, c), c).toMatch(/\| HS2\d \|$/);
  });
  it("de besluiten V204–V212 (goedgekeurd bij STOP 1) staan in 27.22, elk met zijn regel", () => {
    for (const c of reeks("V", 204, 212)) expect(rij(h2722, c), c).toMatch(/\| HS\d\d[^|]* \|$/);
  });
  it("K8: een nieuw teken wordt pas gebouwd na het akkoord; het akkoord is er", () => {
    expect(h2512).toMatch(/Een nieuw teken \(HS22, HS23, HS28\) wordt pas gebouwd na het akkoord van de gebruiker \(K8\); dat akkoord is er \(12 dec 2026\)/);
    for (const teken of ["Vinkje in een cirkel", "Middenlijn", "Nummer bij een pijl"]) expect(rij(h2512, teken), teken).not.toBe("");
  });
});

describe("HS14: de straal in de uitsnede-editor", () => {
  it("V146: een afgeronde rechthoek zonder eigen straal rekent met 5; de Magneetdoos met inzet heeft er zo een van 122 × 42", () => {
    expect(UITSNEDE.straal).toBe(5);
    const uitsnedes = diep(voorbeeld("magneetInzet"), (x) => x.vorm === "afgerond" && x.l === 122 && x.b === 42);
    expect(uitsnedes.length).toBeGreaterThan(0);
    for (const u of uitsnedes) expect(u.straal).toBeUndefined();
    expect(rij(h2722, "HS14")).toContain("de uitsnede van 122 × 42 (afgerond, zonder eigen straal): het veld toont 5 (was 0)");
  });
  it("stap F: de editor toont de straal van de kern (straalVan); was `u.straal ?? 0`", () => {
    const bron = readFileSync("src/boxbuilder/ui/studio/Uitsnedeeditor.svelte", "utf8");
    expect(bron).toContain("value={straalVan(u)}");
    expect(bron).not.toMatch(/u\.straal \?\? 0/);
  });
});

describe("HS15 (K7): maten op het vel vouwkarton op 0,5", () => {
  // de formules van HS15, zoals in het document
  const zijde = (h: number) => rondKarton(h - d / 2, "in");
  const uitslag = (ril: number, h: number) => ril + 2 * zijde(h);
  const lijmlip = (h: number) => zijde(h) - 1;
  const nu = (naam: "magneetInzet") => berekenTemplate(voorbeeld(naam)).vouwkarton![0]!.maten;

  it("Lege basisdoos met inzet, hoogte 34,5: zijde 34, uitslag 266 × 196, lijmlip 12 × 33, de inzet 34,25 hoog", () => {
    expect(34.5 - d / 2).toBe(34.25);
    expect(zijde(34.5)).toBe(34);
    expect([uitslag(198, 34.5), uitslag(128, 34.5)]).toEqual([266, 196]);
    expect(lijmlip(34.5)).toBe(33);
    expect(zijde(34.5) + d / 2).toBe(34.25);
    const r = rij(h2722, "HS15");
    expect(r).toContain("zijde 34,25 → 34; uitslag 198 + 2 × 34 = 266 bij 128 + 2 × 34 = 196 (was 266,5 × 196,5); lijmlip 12 × 33 (was 33,25); de inzet is 34,25 hoog (was 34,5)");
  });
  it("Magneetdoos met inzet, hoogte 54,5: de kern (stap F) 54 en 306 × 216 (was 54,25 en 306,5 × 216,5); 54 + 108 = 162", () => {
    const v = nu("magneetInzet");
    expect(v.hoogte).toBe(54.5);
    expect([v.zijde, v.uitslag.lengte, v.uitslag.breedte, v.lijmlip.lengte]).toEqual([54, 306, 216, 53]);
    expect([v.tussenRil.lengte, v.tussenRil.breedte]).toEqual([198, 108]);
    expect(zijde(v.hoogte)).toBe(54);
    expect([uitslag(v.tussenRil.lengte, v.hoogte), uitslag(v.tussenRil.breedte, v.hoogte)]).toEqual([306, 216]);
    expect(zijde(v.hoogte) + v.tussenRil.breedte).toBe(162);
    expect(v.zijde + v.tussenRil.breedte).toBe(162);
    expect(rij(h2722, "HS15")).toContain("zijde 54 (was 54,25); uitslag 306 × 216 (was 306,5 × 216,5); op het vel van de zijde tot de tweede rillijn 54 + 108 = 162 (was 162,25)");
  });
  it("de som van de delen is het geheel, en elke maat is een veelvoud van 0,5", () => {
    for (const h of [20, 34.5, 54.5, 61]) {
      for (const ril of [198, 128, 108]) {
        expect(zijde(h) + ril + zijde(h)).toBe(uitslag(ril, h));
        for (const x of [zijde(h), uitslag(ril, h), lijmlip(h)]) expect((x * 2) % 1).toBe(0);
      }
    }
  });
  it("V204, V205: een ander vouwkarton, een plaatsmaat en een uitsnede", () => {
    expect(rondKarton(198.5 - 0.4, "in")).toBe(198);
    expect(rondKarton(15.25, "in")).toBe(15);
    expect(rondKarton(122.3, "om")).toBe(122.5);
    expect(rij(h2722, "V204")).toContain("d = 0,4: 198,5 − 0,4 = 198,1 → 198; een plaatsmaat 15,25 → 15; een uitsnede 122,3 → 122,5");
    expect(rij(h2722, "V205")).toContain("34 + 0,25 = 34,25");
  });
});

describe("HS16 (K9, O1): een opening tot de bovenrand", () => {
  const ontwerp = () => toe(toe(basisdoos(MODULAIR_MATEN[0]!, "o1"), { soort: "niveau" }, "0.0.0"), { soort: "lade", kant: "voor" }, "0.0.1");
  it("Lege basisdoos 240 × 150 × 100 met een niveau en een lade voor op niveau 2: de opening loopt van 50,5 tot 102", () => {
    expect(MODULAIR_MATEN[0]).toMatchObject({ Li: 240, Wi: 150, Hi: 100 });
    const r = berekenTemplate(ontwerp());
    const op = r.modulair!.openingen!.find((x) => x.kant === "voor")!;
    expect([op.z0, op.z1, op.wand.lengte, op.wand.hoogte, op.strookBoven]).toEqual([50.5, 102, 244, 102, 0]);
    const vlak = r.bekleding.find((v) => v.id === "bak.buiten")!;
    expect(vlak.openingen).toEqual([{ wand: "voor", z0: 50.5, z1: 102 }]);
  });
  it("stap F: het gat van 240 × 51,5 heeft aan de bovenrand geen flap (was 1: t + 0 − 1); de andere zijn 17 (t + o)", () => {
    // V53: het gat ligt tussen de zijwanden (t van elke hoek); in de strook loopt y van de bovenrand naar beneden
    const gat = { x: t, y: 0, l: 244 - 2 * t, b: 102 - 50.5 };
    expect([gat.l, gat.b]).toEqual([240, 51.5]);
    const f = gatFlappen(gat, t, o, { x0: -Infinity, y0: 0, x1: Infinity, y1: 102 });
    // de as y van de strook loopt omlaag: "onder" van het gat is de bovenrand van de wand
    expect(f).toEqual({ onder: 0, boven: 17, links: 17, rechts: 17, verstek: "onder" });
    expect(t + 0 - 1).toBe(1);
    expect(t + o).toBe(17);
    expect(rij(h2722, "HS16")).toContain("het gat is 240 breed en 51,5 hoog; de flappen: onder 17, links 17, rechts 17 (t + o), boven 0 (was 1: t + 0 − 1)");
  });
});

describe("HS17 (O2): steunen zonder papier", () => {
  const maak = (papier: boolean) => {
    const x = toe(basisdoos({ Li: 113, Wi: 78, Hi: 100 }, "v95"), { soort: "lade", kant: "achter" }, "0.0.0");
    return papier ? vulBekleding(x) : x;
  };
  it("zonder papier op de steunen: 11 stappen (stap F; was 12 met de stap 'steunen.bak.1.skelet', de oorzaak van O2)", () => {
    const x = maak(false);
    const r = berekenTemplate(x);
    const stappen = handleidingStappen(x, r);
    expect(stappen).toHaveLength(11);
    expect(stappen.map((s) => s.id)).not.toContain("steunen.bak.1.skelet");
    expect((x.bekleding ?? []).some((b) => /^steunen/.test(String(b.vlakken)))).toBe(false);
    const st = r.karton.find((k) => k.code === "ST1")!;
    expect([st.aantal, st.lengte, st.breedte]).toEqual([2, 77.5, 96.5]);
    expect(rij(h2722, "HS17")).toContain("2 steunen ST1 van 77,5 × 96,5; 11 stappen (was 12); BC23 en BC34: 0 (was 1 en 1)");
  });
  it("met papier op de steunen: 15 stappen, zonder skeletstap voor de steunen", () => {
    const x = maak(true);
    const stappen = handleidingStappen(x, berekenTemplate(x));
    expect(stappen).toHaveLength(15);
    expect(stappen.map((s) => s.id)).not.toContain("steunen.bak.1.skelet");
    expect(rij(h2722, "HS17")).toContain("Met papier op de steunen: 15 stappen, 0 fouten");
  });
});

describe("HS18 (I-5): het vel van een aanslag met uitstek", () => {
  it("Doos met luikjes met magneet, AS1: de plaat 56 hoog, het uitstek tot 25; het vel is nu 72 × 52", () => {
    const r = berekenTemplate(voorbeeld("luikjesMagneet"));
    const blok = r.blokken.find((b) => b.code === "AS1")!;
    const maat = [0, 1, 2].map((i) => Math.round((blok.max[i]! - blok.min[i]!) * 10) / 10);
    expect(maat).toEqual([25, 56, 2]);
    const vel = (r.bekleding.find((v) => v.id === "deurtje.aanslag")!.extra as { schotten: { code: string; lengte: number; breedte: number }[] }).schotten;
    expect(vel).toMatchObject([{ code: "AS1", lengte: 72, breedte: 52 }]);
  });
  it("voorstel: 56 + 2 × 8 = 72 lang; 2 × 8 + 2 = 18 langs de strook; 2 × 25 + 2 = 52 over het uitstek", () => {
    const flap = 8; // SC4
    expect(56 + 2 * flap).toBe(72);
    expect(2 * 8 + t).toBe(18);
    expect(2 * 25 + t).toBe(52);
    expect(rij(h2722, "HS18")).toContain("Nu: 72 lang; 2 × 8 + 2 = 18 breed langs de strook en 2 × 25 + 2 = 52 breed over de 20 van het uitstek");
    expect(rij(h2722, "V208")).toContain("56 + 2 × 8 = 72");
  });
});

describe("HS19 (K6, V100) en HS28: de laatste wand en de overlap", () => {
  it("de overlap van een strook is 5 (STROOK_OVERLAP); het voorstel heeft één beeld meer (8 → 9)", () => {
    expect(STROOK_OVERLAP).toBe(5);
    expect(rij(h2722, "HS19")).toContain("nu 8 beelden (3a–3h)");
    expect(rij(h2722, "HS19")).toContain("Voorstel: 9 beelden");
    expect(rij(h2512, "HS28")).toContain("pijl 1 de overlap van 5 om de hoek achter-links, pijl 2 de laatste wand erover");
  });
});

describe("HS20: de naam van de inzet", () => {
  const zin = (sleutel: keyof typeof nl, w: Record<string, string>) => (nl[sleutel] as string).replace(/\{(\w+)\}/g, (_, k: string) => w[k] ?? `{${k}}`);
  it("de zinnen met de code VK1 en de maten van HS15", () => {
    expect(zin("beeld.inzetOmtrek", { naam: "VK1", l: m(306), b: m(216) })).toBe("Snijd VK1 uit vouwkarton: de omtrek, 306 × 216 over alles, met de zijden."); // V718 (0.9.7; O-091-2 nr. 14)
    expect(zin("beeld.inzetInVak", { actie: "VK1", vak: "1", s: g(0.5) })).toBe("Zet VK1 recht in vak 1, zonder lijm; rondom 0,5 mm ruimte.");
    const r = rij(h2722, "HS20");
    expect(r).toContain('"Snijd VK1 uit vouwkarton: de omtrek, 306 × 216."');
    expect(r).toContain('"Zet VK1 recht in vak 1, zonder lijm; rondom 0,5 mm ruimte."');
  });
  it("nu noemt de zin de inzet met zijn soortnaam ('inzet'), niet met zijn code", () => {
    expect(nl["rolkort.inzet"]).toBe("inzet");
  });
});

describe("25.12: de getallen van de voorbeelden", () => {
  it("HS21: 9 vaste symbolen en 4 extra (merk, halve slag, ril, controleer) in de lijst van de legenda", () => {
    expect(SYMBOLEN).toHaveLength(9);
    // G18, HS22 (stap G): "controleer" is het vierde extra symbool; de Magneetdoos met inzet gebruikt het (V227)
    expect([...SYMBOLEN_EXTRA].sort()).toEqual(["controleer", "halveSlag", "merk", "ril"]);
    expect(rij(h2512, "HS21")).toContain("de legenda toont de 9 vaste en 3 extra (merk, ril, controleer;");
  });
  it("HS24: de lijmlip van 12 × 33 op schaal 1:4 en in een loep 3:1; de stip op een magneet", () => {
    expect([12 * 0.25, 33 * 0.25]).toEqual([3, 8.25]);
    expect([12 * 0.25 * 3, 33 * 0.25 * 3]).toEqual([9, 24.75]);
    expect(3 * 0.25 * 3).toBe(2.25);
    const r = rij(h2512, "HS24");
    expect(r).toContain("de lijmlip is 12 × 33 (HS15); op schaal 1:4 is dat 3 × 8,25 mm op papier; in een loep 3:1 is het 9 × 24,75 mm");
    expect(r).toContain("3 × 0,25 × 3 = 2,25 mm");
  });
  it("HS23: de maat 126,5 van de halve maan komt uit het verslag van de blinde lezer (B-7)", () => {
    const lezer = readFileSync("docs/0.8.7/blinde-lezer.md", "utf8");
    expect(lezer).toMatch(/Sieradendoos met halve maan 1b.*126,5/);
    expect(rij(h2512, "HS23")).toContain("Sieradendoos met halve maan 1b: de maat 126,5");
  });
  it("de vorm van de drie nieuwe tekens: 0,4 × de maat; 4 / 1 / 0,5 / 1 mm; 2,2 in 3,4 mm", () => {
    expect(rij(h2512, "Vinkje in een cirkel")).toContain("straal 0,4 × de maat van het symbool");
    expect(rij(h2512, "Middenlijn")).toContain("4 / 1 / 0,5 / 1 mm, 0,15 mm");
    expect(rij(h2512, "Nummer bij een pijl")).toContain("cijfer 2,2 mm in een cirkel van 3,4 mm");
    expect(rij(h2722, "V212")).toContain("4 / 1 / 0,5 / 1 mm, 0,15 mm dik");
  });
});

describe("de schetsen voor STOP 1 (docs/0.8.8/schets/)", () => {
  const SCHETSEN: Record<string, string[]> = {
    "symbool-controleer": ["HS22", "2g", "5 proefbeelden (2g, 3g, 25e, 27b, 28c)"],
    middenlijn: ["HS23", "70,5", "21,5", "4 / 1 / 0,5 / 1 mm"],
    "pijlen-nummers": ["HS28", "overlap 5", "cijfer 2,2 mm"],
    "loep-lijmlip": ["HS24", "lijmlip 12 × 33", "loep 3:1", "× 4", "9 × 24,75"],
    "buitenvel-o1": ["HS16", "51,5", "50,5", "17 (t + o)", "240"],
    "v100-voor-na": ["HS19", "8 beelden", "9 beelden", "3e (nieuw)"],
    "vel-aanslag": ["HS18", "72 × 52", "18 (2 × 8 + 2)", "52 (2 × 25 + 2)"],
  };
  for (const [naam, inhoud] of Object.entries(SCHETSEN)) {
    it(`${naam}: SVG en PNG bestaan; de getallen van het voorbeeld staan erin`, () => {
      const svg = readFileSync(`docs/0.8.8/schets/${naam}.svg`, "utf8");
      for (const x of inhoud) expect(svg, x).toContain(x);
      // het blad van svg-naar-png.cjs: niets valt buiten het beeld
      expect(svg).toMatch(/^<svg [^>]*width="1188" height="840"/);
      expect(existsSync(`docs/0.8.8/schets/png/${naam}.png`)).toBe(true);
      expect(statSync(`docs/0.8.8/schets/png/${naam}.png`).size).toBeGreaterThan(20000);
    });
  }
  it("elke schets die een regel noemt, bestaat", () => {
    const genoemd = [...(h2722 + h2512).matchAll(/Schets: `([a-z0-9-]+)`/g)].map((x) => x[1]!);
    expect([...new Set(genoemd)].sort()).toEqual(["buitenvel-o1", "loep-lijmlip", "middenlijn", "pijlen-nummers", "symbool-controleer", "v100-voor-na", "vel-aanslag"]);
    for (const naam of genoemd) expect(Object.keys(SCHETSEN), naam).toContain(naam);
  });
});

describe("MT49 (FB2–FB4): bewaard voor 0.9", () => {
  const SECTIES: [string, string, string][] = [
    ["27.10", "### 27.10", "### 27.11"],
    ["28.6", "### 28.6", "### 28.7"],
    ["29.6", "### 29.6", "### 29.7"],
    ["30.2", "### 30.2", "### 30.3"],
  ];
  const oud = JSON.parse(readFileSync("tests/fixtures/0.8.8/later-rijen.json", "utf8")) as Record<string, string[]>;

  it("FB2: geen rij van de tabellen van 0.8.7 in 27.10, 28.6, 29.6 en 30.2 is verdwenen", () => {
    let n = 0;
    for (const [naam, van, tot] of SECTIES) {
      const deel = tussen(van, tot);
      for (const cel of oud[naam]!) {
        expect(deel, `${naam}: ${cel.slice(0, 60)}`).toContain(`| ${cel} |`);
        n++;
      }
    }
    expect(n).toBe(40);
  });
  it("FB2: elke functie F1–F11 staat in de tabel 'Bewaard voor 0.9'; F1–F10 ook bij ten minste één rij 'Later' met '0.9 (kandidaat)'", () => {
    const bewaard = tussen("**Bewaard voor 0.9**", "### 27.11");
    const later = SECTIES.map(([, van, tot]) => tussen(van, tot)).join("\n");
    for (const f of reeks("F", 1, 11)) expect(rij(bewaard, f), f).toMatch(/\| 0\.9 \(kandidaat\) \|$/);
    // F11 komt uit het plan 0.8.5 (I3, I11, I12) en de blinde lezer (E-3): geen rij in een tabel "Later"
    for (const f of reeks("F", 1, 10)) expect(later, f).toMatch(new RegExp(`\\| 0\\.9 \\(kandidaat\\) \\((F\\d+, )*${f}[,;)]`));
    expect(rij(bewaard, "F11")).toContain("| I3, I11, I12, E-3 |");
  });
  it("BL1 (27.10 en 30.2) en BL2 (29.6) staan er nog, nu met 0.9 (kandidaat)", () => {
    for (const [van, tot] of [["### 27.10", "### 27.11"], ["### 30.2", "### 30.3"]] as const) expect(tussen(van, tot)).toMatch(/\| BL1: lades boven elkaar aan dezelfde kant.*\| 0\.9 \(kandidaat\) \(F3\)/);
    expect(tussen("### 29.6", "### 29.7")).toMatch(/\| BL2: een SVG-pad inlezen als uitsnede van een inzet.*\| 0\.9 \(kandidaat\) \(F5\)/);
  });
  it("FB4: de verwijzingen // BL1 en // BL2 staan in de code", () => {
    // 0.9.5, stap C deel 5, LK3 (V454): de verwijzing // BL1 werd een verwijzing naar LK1–LK3 (BL1 is klaar)
    expect(readFileSync("src/boxbuilder/kern/modulair/gereedschap.ts", "utf8")).toContain("// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)");
    // hotfix 0.9.1, SV10: de verwijzing // BL2 werd een verwijzing naar SV1–SV10 (BL2 is klaar)
    expect(readFileSync("src/boxbuilder/kern/bouwstenen/uitsnede.ts", "utf8")).toContain("// SV1–SV10 (hotfix 0.9.1, H29.9): een SVG-pad inlezen als uitsnede");
  });
  it("FB3: F1–F11 staan in de tabel 'Open' van het statusbestand met de staat 'bewaard'", () => {
    const status = readFileSync("docs/status/0.8.8-herstel.md", "utf8");
    for (const f of reeks("F", 1, 11)) expect(rij(status, f), f).toMatch(/\| bewaard \| 0\.9 \|$/);
  });
});
