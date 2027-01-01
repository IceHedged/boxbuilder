// 27.35 ZO6, ZO7, AK3, AK4, AK6, BN1, BN2, MO1 (0.9.12, fase E): meer lagen zwenkbakken. Doos 4 en doos 5 (zonder het
// ladevak eronder) in drie maten door de invarianten, KB5 over de hele baan en elke stand; de lagen samen open; andere
// lengten, hoogten en armen; en de modules in elke romp. Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { kb5Van, overlapDiepte } from "../../../src/boxbuilder/kern/botsing-baan";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { transformeer, type Mat } from "../../../src/boxbuilder/kern/ruimte";
import { standInFasen, standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../../../src/boxbuilder/kern/templates/type";
import { zwenkInBeeld } from "../../../src/boxbuilder/vormen/zwenk/beeld";
import { plaatsFout } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { zwenkFouten } from "../../../src/boxbuilder/vormen/zwenk/fouten";
import { STANDAARD_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { zwenkStand } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { doos4Boven, doos5Boven, metLagen, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { MAATVARIANTEN, schaal } from "../../helpers/composities";
import { blokkenZonderPlaat, doorElkaar, STANDEN_OPBOUW } from "../../helpers/matrix-opbouw";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const rompVan = (id: string) => (id.includes("~") ? id.slice(0, id.indexOf("~")) : "");

/** BN2: alle lagen samen open, in stappen: de paren karton van twee rompen die door elkaar staan. */
function samenOpen(r: TemplateResultaat, stappen = 12): string[] {
  const n = Math.max(...r.scharnieren!.filter((s) => s.id.includes(".arm.")).map((s) => s.fase ?? 1));
  const uit: string[] = [];
  for (let i = 1; i <= stappen; i++) {
    const karton = standVan(r, standInFasen(r, 0, Array.from({ length: n }, () => i / stappen))).filter((b) => b.materiaal === "karton");
    for (let a = 0; a < karton.length; a++)
      for (let b = a + 1; b < karton.length; b++) {
        const [x, y] = [karton[a]!, karton[b]!];
        if (rompVan(x.id) === rompVan(y.id) || [0, 1, 2].some((k) => x.min[k]! >= y.max[k]! - 0.05 || y.min[k]! >= x.max[k]! - 0.05)) continue;
        if (overlapDiepte(x, y) > 0) uit.push(`${i}/${stappen}: ${x.id} en ${y.id}`);
      }
  }
  return uit;
}

/** Alles wat een ontwerp moet doorstaan. */
function rood(o: Ontwerp, r = berekenTemplate(o)): string[] {
  return [
    ...invarianten(r).map((f) => `${f.code} ${f.fout}`),
    ...blokkenZonderPlaat(r).map((b) => `geen plaat: ${b}`),
    ...STANDEN_OPBOUW.flatMap((s) => doorElkaar(r, s)),
    ...(kb5Van(r) ?? []).map((b) => `KB5 ${b.a} en ${b.b} ${b.diep} (${b.deel})`),
  ];
}

describe("hoofdstuk 8: doos 4 en doos 5 (zonder het ladevak) in drie maten", () => {
  for (const [naam, maak] of [["doos4", doos4Boven], ["doos5", doos5Boven]] as const) {
    for (const m of MAATVARIANTEN) {
      it(`${naam}@${m.id}`, () => {
        const o = schaal(vulBekleding({ ...maak(), naam }), m.factor);
        const r = berekenTemplate(o);
        expect(rood(o, r)).toEqual([]);
        const gebouwd = r.modulair!.zwenk!.bakken.length > 0;
        // klein (× 0,8): de doos van 32 hoog of de bakken zijn te laag voor de draaipunten, of de armen passen niet: gemeld
        expect(gebouwd || r.meldingen.some((x) => /^zwenk-(zwenk(Lengte|Hoogte)|opbouwMaat|armstelPlaats)/.test(x.code))).toBe(true);
        if (m.id !== "klein") expect(gebouwd).toBe(true);
        if (gebouwd) expect(samenOpen(r)).toEqual([]);
        expect(handleidingStappen(o, r).length).toBeGreaterThan(5);
      }, 60_000);
    }
  }
});

describe("AK3, AK4: andere lengten, hoogten, armen en `korter`: nul rood", () => {
  const gevallen: [string, () => Ontwerp][] = [];
  for (const Li of [200, 260, 400])
    for (const [extra, korter, breedte, hb] of [[1, 0, undefined, 40], [1, 25, undefined, 32], [3, 0, undefined, 40], [2, 12, 20, 45], [2, 30, 10, 60]] as const)
      gevallen.push([`${Li} ${extra + 1} lagen korter ${korter} breed ${breedte ?? 15} hb ${hb}`, () => metMaten({ Li, Wi: 100, Hi: 50, hb }, metLagen(STANDAARD_OPBOUW, extra, korter, breedte))]);
  it.each(gevallen)("%s", (_naam, maak) => {
    const o = maak();
    const r = berekenTemplate(o);
    expect(rood(o, r)).toEqual([]);
    if (r.modulair!.zwenk!.bakken.length) expect(samenOpen(r)).toEqual([]);
    else expect(r.meldingen.some((x) => /^zwenk-/.test(x.code))).toBe(true);
  }, 60_000);
});

describe("AK3: geen plaats voor de draaipunten", () => {
  it("geen plaats: `armstelPlaats` bij de bak, met de kleinste lengte van de doos die past; 0,5 korter past niet", () => {
    const ob = metLagen(STANDAARD_OPBOUW, 2);
    for (const n of ["r1", "r2"]) ob.knopen[n]!.korter = 60;
    const o = metMaten({ Li: 300, Wi: 100, Hi: 50, hb: 40 }, ob);
    const codes = (x: Ontwerp) => zwenkFouten(x).map((y) => y.code);
    const [f] = plaatsFout(o);
    expect(f).toMatchObject({ code: "armstelPlaats", waarden: { lengte: 300 } });
    expect(f!.romp).toMatch(/^r[1-4]$/);
    expect(codes(o)).toContain("armstelPlaats");
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toContain("zwenk-armstelPlaats");
    expect(r.modulair!.zwenk!.bakken).toEqual([]);
    const lang = (Li: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, Li: { waarde: Li, bron: "gebruiker", status: "vastgezet" } } });
    const min = Number(f!.waarden.min);
    expect(min).toBeGreaterThan(300);
    expect(plaatsFout(lang(min))).toEqual([]);
    expect(codes(lang(min))).toEqual([]);
    expect(codes(lang(min - 0.5)).length).toBeGreaterThan(0);
  });
});

describe("AK4: KB5 bewijst dat de armen echt verder naar buiten moeten", () => {
  it("met de armen van laag 2 terug in het vlak van laag 1 raken zij elkaar; waar de kern ze zet, niet", () => {
    const r = berekenTemplate(metMaten({ Li: 260, Wi: 100, Hi: 50, hb: 40 }, metLagen(STANDAARD_OPBOUW, 1)));
    const terug = new Map(r.modulair!.zwenk!.bakken.filter((b) => b.maten!.buiten).flatMap((b) => b.armen.flatMap((a) => a.blokken.map((id) => [id, -Math.sign(a.inDoos[2]) * b.maten!.buiten!] as const))));
    expect(terug.size).toBe(16);
    const fout = { ...r, blokken: r.blokken.map((b) => (terug.has(b.id) ? transformeer(b, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, terug.get(b.id)!] as Mat) : b)) };
    expect(kb5Van(r)).toEqual([]);
    const botst = kb5Van(fout)!;
    expect(botst.length).toBeGreaterThan(0);
    expect(botst.every((b) => b.a.includes("ZA.") && b.b.includes("ZA."))).toBe(true);
  }, 60_000);
});

// ---- MO1: de modules in doos 5: de doos, de middenbak, een bak die draagt op laag 1 en op laag 2, de bovenste bak
const dek = (d: Record<string, unknown>): Gereedschap => ({ soort: "dek", dek: d }) as unknown as Gereedschap;
const MODULES: [string, Gereedschap][] = [
  ["klep", dek({ soort: "klep" })],
  ["dekseltje", dek({ soort: "los" })],
  ["valse bodem", dek({ soort: "vals" })],
  ["schuifdeksel", dek({ soort: "schuif" })],
  ["schuifdeksel met knop", dek({ soort: "schuif", greep: "knop" })],
  ["lade voor", { soort: "lade", kant: "voor" }],
  ["lade links", { soort: "lade", kant: "links" }],
  ["lade rechts", { soort: "lade", kant: "rechts" }],
  ["deurtje links", { soort: "deur", kant: "links" }],
  ["deurtje rechts", { soort: "deur", kant: "rechts" }],
  ["plateau", { soort: "plateau" }],
  ["losse bak", { soort: "bak" }],
  ["inzet", { soort: "inzet" }],
  ["niveau", { soort: "niveau" }],
];

describe("MO1: de modules in elke romp: nul rood, of een weigering met reden", () => {
  const leeg = (() => {
    const o = doos5Boven();
    const { rompen: _r, ...rest } = o.modulair!;
    void _r;
    return { ...o, modulair: rest } as Ontwerp;
  })();
  const rompen = ["", "r1~", "zwenkLinks~", "r3~", "r5~"];
  it.each(rompen)("romp '%s'", (romp) => {
    const fout: string[] = [];
    let aanvaard = 0;
    for (const [naam, g] of MODULES) {
      const x = pasToe(leeg, g, `${romp}0.0.0`);
      if (isW(x)) {
        if (!x.reden || !x.remedie) fout.push(`${naam}: een weigering zonder reden`);
        continue;
      }
      aanvaard++;
      const r = berekenTemplate(x);
      // O-096-64: de schuif Alles in beeld: niets stijgt door een open bak erboven
      const beeld = standVan(r, zwenkInBeeld(r, zwenkStand(r, "allesOpen"))).filter((b) => b.materiaal === "karton");
      for (const l of r.lades ?? []) for (const a of beeld.filter((b) => l.blokken.includes(b.id))) for (const b of beeld.filter((y) => rompVan(y.id) !== rompVan(a.id))) if (overlapDiepte(a, b) > 0) fout.push(`${naam}: in beeld ${a.id} door ${b.id}`);
      const nu = rood(x, r);
      if (nu.length) fout.push(`${naam}: ${nu.slice(0, 3).join("; ")}`);
    }
    expect(fout).toEqual([]);
    expect(aanvaard).toBeGreaterThan(4);
  }, 180_000);
});
