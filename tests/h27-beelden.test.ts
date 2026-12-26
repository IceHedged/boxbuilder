// H27 (modulaire doos), bouwplan 0.8.5 stap K (MT2): de oorzaken van de rode ontwerpen uit de eerste zware loop, elk met
// één klein ontwerp. De hele matrix draait in tests/h27-matrix.zwaar.test.ts (ZWAAR=1); dit zijn de regels erachter.
// G1: een verbetering van een bestaand recept geldt alleen voor de ontwerpen van 0.8.5 (`herzien`); de 19 bestaande
// kaarten houden hun beelden (tests/referenties).
import { beforeAll, describe, expect, it } from "vitest";
import { gereedschapReeksen, modulaireMatrix, modulaireVoorbeelden, type Compositie } from "./helpers/composities";
import { bc16, bc23, bc2b, bc3x } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { HERZIEN, herzien } from "../src/boxbuilder/kern/instructie/recept";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { handleidingStappen, type HStap } from "../src/boxbuilder/kern/handleiding";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../src/boxbuilder/teken/stapblad";

const alle: Compositie[] = [...modulaireVoorbeelden(), ...modulaireMatrix(), ...gereedschapReeksen()];
function model(id: string): { m: Beeldmodel; stappen: HStap[]; beelden: (stap: RegExp) => Beeld[] } {
  const o = alle.find((c) => c.id === id)!.maak();
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  const { model: m, fouten } = maakBeeldmodel(o, r);
  expect(fouten).toEqual([]);
  return { m, stappen, beelden: (stap) => m.stappen.filter((s) => stap.test(stappen.find((x) => x.nummer === s.nummer)?.id ?? "")).flatMap((s) => s.beelden) };
}

describe("G1, HZ1: verbeteringen van bestaande recepten gelden voor de templates in de lijst HERZIEN", () => {
  it("herzien: modulair en magneetdoos, en sinds 0.9.7 (stap C2) de oude templates die op 0 staan; alleen de lijst telt", () => {
    expect(HERZIEN.slice(0, 2)).toEqual(["modulair", "magneetdoos"]);
    for (const t of ["o1", "o2", "o3a", "kraagdoos", "d2", "d4"]) expect(herzien({ template: t }), t).toBe(HERZIEN.includes(t));
    expect(herzien({ template: "bestaat-niet" })).toBe(false);
    expect(herzien({ template: "modulair" })).toBe(true);
  });
});

describe("BT6 (BC23): 'het deksel past' heeft een pijl die op het deksel eindigt", () => {
  let x: ReturnType<typeof model>;
  beforeAll(() => (x = model("modulair-bak-deksel-kort-1-geen@standaard")));
  it("de stap Deksel passen: het beeld 'zit op' heeft één pijl, vast aan het eind", () => {
    const op = x.beelden(/^samen\.dekselPassen$/).filter((b) => b.zin.sleutel === "beeld.zitOp");
    expect(op).toHaveLength(1);
    expect(op[0]!.pijlen.map((p) => p.vast)).toEqual(["eind"]);
    expect(bc23(x.m)).toEqual([]);
  });
});

describe("KH5a (BC2b): schotten aandrukken bij 2 × 2 vakken: de wand ervoor is laag afgesneden", () => {
  let x: ReturnType<typeof model>;
  beforeAll(() => (x = model("modulair-bak-kort-2x2-geen@standaard")));
  it("het beeld aandrukken gebeurt in de bak (inBak) en BC2b vindt niets in de stap", () => {
    const aan = x.beelden(/^samen\.schottenPlaatsen\.bak$/).filter((b) => b.soort === "aandrukken" && !b.vanAchter);
    expect(aan.length).toBeGreaterThan(0);
    for (const b of aan) expect(b.inBak).toBe(true);
    const nr = x.stappen.find((s) => s.id === "samen.schottenPlaatsen.bak")!.nummer;
    expect(bc2b(x.m).filter((f) => f.startsWith(`beeld ${nr}`))).toEqual([]);
  });
});

describe("MR12 (BC3x): de flap van de hoge steun ligt op het papier van de wand, achter de kopse kant van de lage steun", () => {
  let x: ReturnType<typeof model>;
  beforeAll(() => (x = model("modulair-drie-niveaus@standaard")));
  it("geen flap snijdt door een steun", () => {
    const nr = x.stappen.find((s) => s.id === "samen.steunenPlaatsen.bak.1")!.nummer;
    expect(bc3x(x.m).filter((f) => f.startsWith(`beeld ${nr}`))).toEqual([]);
  });
  it("elke flap ligt 0,1 mm buiten het eind van zijn steun (niet erin)", () => {
    const aan = x.beelden(/^samen\.steunenPlaatsen\.bak\.1$/).at(-1)!;
    const flappen = aan.papier.filter((p) => p.rol === "flap");
    expect(flappen.length).toBeGreaterThan(0);
    for (const f of flappen) {
      const steun = aan.delen.find((d) => d.blok.id === f.id.split(":")[2])!.blok;
      const lang = steun.max[0] - steun.min[0] >= steun.max[2] - steun.min[2] ? 0 : 2;
      const eind = f.id.includes(":min:") ? steun.min[lang]! - 0.1 : steun.max[lang]! + 0.1;
      for (const q of f.punten) expect(q[lang]).toBeCloseTo(eind, 5);
    }
  });
});

describe("MR20 (BC2b): een lus lijmen gebeurt binnen in de bak: de wand ervoor is laag afgesneden", () => {
  it("twee gelijke bakken: de beelden 'lus lijmen' zijn van binnen en in de bak; BC2b vindt niets", () => {
    const x = model("modulair-twee-gelijke-bakken@standaard");
    const lus = x.beelden(/\.lussen$/).filter((b) => b.soort === "lijmen" && !b.vanAchter);
    expect(lus).toHaveLength(2);
    for (const b of lus) expect([b.vanBinnen, b.inBak]).toEqual([true, true]);
    const nr = x.stappen.find((s) => /\.lussen$/.test(s.id))!.nummer;
    expect(bc2b(x.m).filter((f) => f.startsWith(`beeld ${nr}`))).toEqual([]);
  });
  it("een smalle, diepe bak (27 breed, 95 hoog): de camera kijkt naar de binnenkant van de wand met de lus", () => {
    const x = model("modulair-reeks-017@standaard");
    const stap = x.stappen.find((s) => s.id === "losseBak2.lussen")!;
    expect(bc2b(x.m).filter((f) => f.startsWith(`beeld ${stap.nummer}`))).toEqual([]);
  });
});

describe("KH4, HM6 (BC2b): een bak op de bodem van één van meer vakken: het doel is de opening van zijn vak", () => {
  let x: ReturnType<typeof model>;
  beforeAll(() => (x = model("modulair-reeks-160@klein")));
  it("het beeld 'bak in vak' heeft het doelvak met zijn nummer en geen doelvlak op de bodem", () => {
    const b = x.beelden(/^samen\.bakPassen\./).find((q) => q.soort === "plaatsen")!;
    expect(b.zin.sleutel).toBe("beeld.bakInVak");
    expect(b.doel ?? []).toEqual([]);
    expect(b.vak?.punten).toHaveLength(4);
    expect(b.vak?.nummer).toBe(String((b.zin.waarden as Record<string, unknown>).vak));
    // de streeplijn ligt op de rand van de schotten: boven de bodem
    const bodem = Math.min(...b.delen.filter((d) => d.rol !== "actie").map((d) => d.blok.min[1]));
    expect(b.vak!.punten[0]![1]).toBeGreaterThan(bodem + 20);
    const nr = x.stappen.find((s) => /^samen\.bakPassen\./.test(s.id))!.nummer;
    expect(bc2b(x.m).filter((f) => f.startsWith(`beeld ${nr}`))).toEqual([]);
  });
});

describe("H2, BR1 (BC16): het kruis om een bak die hoger is dan breed begint op de bodem", () => {
  let x: ReturnType<typeof model>;
  beforeAll(() => (x = model("modulair-reeks-026@klein")));
  it("het bodempaneel ligt onder de bak (niet op een wand) en geen flap ligt op de bodem", () => {
    const laatste = x.beelden(/^schuifbak\.buiten:/).filter((b) => !b.vanAchter).at(-1)!;
    const bodem = laatste.papier.filter((p) => p.rol === "bodem");
    expect(bodem).toHaveLength(1);
    const onder = Math.min(...laatste.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok.min[1]));
    for (const q of bodem[0]!.punten) expect(q[1]).toBeCloseTo(onder, 1);
    expect(bc16(x.m)).toEqual([]);
  });
});

describe("BC22: 'de bak past' met twee maten blijft binnen twee regels", () => {
  for (const taal of ["nl", "en"] as const) {
    it(taal, () => {
      const tk = teksten(taal);
      for (const [sleutel, actie] of [["beeld.bakPast2", "lid.losseBak#"], ["beeld.bakPast2", "lid.schuifbak#"], ["beeld.bakkenPassen2", "leden.losseBak#"]] as const) {
        const z = zinTekst(tk, { sleutel, waarden: { s: tk.g(1.1), s2: tk.g(1.2) }, sleutels: { actie: actie.replace("#", "2") } } as Parameters<typeof zinTekst>[1]);
        expect(z).not.toContain("{");
        expect(breek(z, 72, BLAD.zin).length, z).toBeLessThanOrEqual(2);
        expect(z.split(/\s+/).length, z).toBeLessThanOrEqual(15);
      }
    });
  }
});

describe("SH3: een loep van 20:1 (de speling van een losse bak) tekent zijn patronen alleen binnen de loep", () => {
  it("Naaidoos, 'de bak past': het beeld met de loep blijft klein (was 72 MB door het stippelpatroon van het papier)", async () => {
    const { voorbeeld } = await import("../src/boxbuilder/kern/modulair/voorbeelden");
    const { vulBekleding } = await import("../src/boxbuilder/kern/bekleding/toewijzing");
    const { beeldSvg } = await import("../src/boxbuilder/teken/beeld");
    const { tekenInstelling } = await import("../src/boxbuilder/teken/stapblad");
    const kaal = voorbeeld("naaidoos");
    const o = vulBekleding(kaal, berekenTemplate(kaal));
    const { model } = maakBeeldmodel(o, berekenTemplate(o));
    const b = model.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.bakPast")!;
    expect(b.loep?.vergroting).toBe(20);
    // het papier heeft een patroon (stippels): daar ging het mis
    expect(model.patroon.length).toBeGreaterThan(0);
    const svg = beeldSvg(b, tekenInstelling(model, teksten("nl"), { x: 0, y: 0, b: 140, h: 160 }));
    expect(svg).toContain('data-loep="20:1"');
    expect(svg).toContain("data-patroon");
    expect(svg.length).toBeLessThan(600_000);
    // geen stip ver buiten de pagina (A4 liggend: 297 × 210)
    const ver = [...svg.matchAll(/M(-?[\d.]+) (-?[\d.]+) h0\.01/g)].filter((m) => Math.abs(Number(m[1])) > 400 || Math.abs(Number(m[2])) > 400);
    expect(ver).toHaveLength(0);
  });
});

describe("MR20: band en lint op het voorblad heeft een naam in beide talen", () => {
  it("elke bandcode van de voorbeelden en de matrix is een sleutel `band.<code>` in nl en en", () => {
    const codes = new Set<string>();
    for (const c of alle) for (const b of berekenTemplate(c.maak()).band ?? []) codes.add(b.code);
    expect([...codes]).toContain("lus");
    for (const taal of ["nl", "en"] as const) {
      const { t } = teksten(taal);
      for (const code of codes) expect(t(`band.${code}`), `${taal} band.${code}`).not.toBe(`band.${code}`);
    }
  });
});

describe("MH5 (blinde lezer): wat de lezer zonder zin niet kon zien", () => {
  // bouwplan 0.8.6, B4 (MH9): "omdraaien" werd "halve slag" (blinde lezer 0.8.5, punt 7)
  it("MR20: het beeld van de tweede lus zegt dat de bak een halve slag gedraaid is (symbool en zin)", () => {
    const x = model("modulair-vb-naaidoos@standaard");
    const lussen = x.beelden(/\.lussen$/).filter((b) => b.soort === "lijmen");
    expect(lussen).toHaveLength(2);
    expect(lussen[0]!.symbolen.map((s) => s.soort)).not.toContain("halveSlag");
    expect(lussen[1]!.symbolen.map((s) => s.soort)).toContain("halveSlag");
    expect(teksten("nl").t("beeld.lusLijmVolgende", { l: "15", wand: "MB1" })).toMatch(/^Draai de bak een halve slag\./);
  });
  it("MR25: de maat van de hoogte staat aan het eind van de steun dat de lezer ziet (links of achter)", () => {
    const x = model("modulair-vb-schrijfdoos@standaard");
    const aan = x.beelden(/^samen\.steunenPlaatsen/).find((b) => b.soort === "aandrukken")!;
    const steunen = aan.delen.filter((d) => d.rol === "actie");
    const minX = Math.min(...steunen.map((d) => d.blok.min[0]));
    expect(aan.maten[0]!.van[0]).toBeCloseTo(minX, 3);
  });
  it("MR24: een steun die de bak niet draagt, heeft in het beeld van die bak geen code (bak op de bodem tussen steunen)", () => {
    const x = model("modulair-drie-niveaus@standaard");
    const passen = x.beelden(/^samen\.bakPassen/);
    const opBodem = passen.filter((b) => /^beeld\.bak(InVak|Past)/.test(b.zin.sleutel) && b.delen.some((d) => d.blok.groep === "steun") && !b.delen.some((d) => d.blok.groep === "steun" && d.rol === "gastheer"));
    expect(opBodem.length).toBeGreaterThan(0);
    for (const b of opBodem) expect(b.delen.filter((d) => d.blok.groep === "steun").map((d) => d.code), b.id).toEqual(b.delen.filter((d) => d.blok.groep === "steun").map(() => undefined));
    // de steunen die een bak wel dragen, houden hun code
    const opSteunen = passen.filter((b) => b.delen.some((d) => d.blok.groep === "steun" && d.rol === "gastheer"));
    expect(opSteunen.length).toBeGreaterThan(0);
    for (const b of opSteunen) for (const d of b.delen.filter((z) => z.blok.groep === "steun")) expect(!!d.code, `${b.id} ${d.blok.id}`).toBe(d.rol === "gastheer");
  });
  it("MS1: de maat van de speling staat aan de zijde waar de camera in de spleet kijkt (ook de schuifbak)", () => {
    let aantal = 0;
    for (const id of ["modulair-rondom-en-schuifbak@standaard", "modulair-vb-schrijfdoos@standaard", "modulair-drie-niveaus@standaard", "modulair-vb-naaidoos@standaard"]) {
      const x = model(id);
      for (const b of x.beelden(/^samen\.bakPassen/).filter((z) => z.soort === "schuiven")) {
        // de spleet ligt aan de verre zijde: van de wand naar de bak is naar de camera toe
        const naarCamera = [b.camera.includes("rechts") ? 1 : -1, 0, b.camera.includes("voor") ? 1 : -1];
        for (const m of b.maten.filter((z) => /^s2?$/.test(z.naam))) {
          aantal++;
          const d = [m.naar[0] - m.van[0], 0, m.naar[2] - m.van[2]];
          expect(d[0]! * naarCamera[0]! + d[2]! * naarCamera[2]!, `${id} ${b.id} ${b.camera} ${m.naam}`).toBeGreaterThan(0);
        }
      }
    }
    expect(aantal).toBeGreaterThan(4);
  });
});
