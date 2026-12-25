// H23 (plan 0.6, Z6): vouwreeks per bekledingsvlak (VR1–VR6) en de testwaarden van plan 0.6, 3.4.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { vlakIndexen } from "../src/boxbuilder/kern/zicht";
import { panelen, VOUWSOORT, vouwreeks, type VouwFase } from "../src/boxbuilder/kern/bekleding/vouwreeks";
import { context, handleidingBlokken, handleidingStappen, stapBlokken } from "../src/boxbuilder/kern/handleiding";
import { losseRompen } from "../src/boxbuilder/kern/modulair/romp-los";
import { TEMPLATES, type Ontwerp, type TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../src/boxbuilder/kern/templates";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { kraftVel } from "../src/boxbuilder/kern/instructie/stappen";

const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });

/** De vouwreeks van elke bekleedstap van een ontwerp. */
function reeksen(o: Ontwerp): { vlak: string; fases: VouwFase[] }[] {
  const r = berekenTemplate(o);
  const keuzes = berekenPapier(o, r).flatMap((x) => x.keuzes);
  const ctx = context(r);
  // H27.31, RP5 (V585, versie 0.9.6): een romp met inhoud heeft de stappen van een losse doos; die doos zelf telt apart
  const los = losseRompen(o, r);
  return [...los.flatMap((d) => reeksen(d.ontwerp)), ...handleidingStappen(o, r)
    .filter((s) => s.soort === "bekleed" && s.romp === undefined)
    .map((s) => {
      // H27.23, TG2 (V308): de stap Tegenkasjeren bekleedt de kale kant met het kraftpapier (zoals het beeldmodel)
      const kraft = s.kraft ? kraftVel(o, r, s.vlak!) : undefined;
      const vlak = (kraft?.vlakken ?? alleVlakken(o, r)).find((v) => v.id === s.vlak)!;
      const k = (kraft?.papier.flatMap((x) => x.keuzes) ?? keuzes).find((x) => x.laag === s.vlak)!;
      const zijden = vlakIndexen(vlak, handleidingBlokken(r));
      return { vlak: vlak.id, fases: vouwreeks(vlak, k.optie.delen.map((d) => d.uitslag!).filter(Boolean), stapBlokken(r, s, ctx), { t: 2, zijden, ...(vlak.extra?.hm !== undefined ? { hm: vlak.extra.hm } : {}) }) };
    })];
}

const gevallen: [TemplateId, string | undefined][] = TEMPLATES.filter((id) => id !== "kraagdoos").flatMap((id) => [[id, undefined] as [TemplateId, undefined], ...TEMPLATE_INFO[id].presets.map((p) => [id, p.id] as [TemplateId, string])]);

describe("VR6: elk vlaktype een fasedefinitie; elke bekleedstap 1 … 6 fases (AR2); elke fase verandert iets", () => {
  it("elk vlaktype van elke template heeft een soort", () => {
    for (const id of TEMPLATES) {
      const o = nieuwOntwerpVan(id, "nl");
      for (const v of alleVlakken(o, berekenTemplate(o)).filter((x) => x.groep !== "vrij")) expect(VOUWSOORT[v.type], `${id} ${v.type}`).toBeDefined();
    }
  });

  it.each(gevallen)("%s %s", (id, preset) => {
    for (const { vlak, fases } of reeksen(nieuwOntwerpVan(id, "nl", preset))) {
      expect(fases.length, vlak).toBeGreaterThanOrEqual(1); // AR2 (plan 0.8): geen opvulfases meer
      expect(fases.length, vlak).toBeLessThanOrEqual(6);
      for (const f of fases) {
        expect(f.veranderd.length, `${vlak} ${f.tekst.sleutel}`).toBeGreaterThan(0);
        expect(f.papier.length).toBeGreaterThan(0);
        expect(f.skelet.length).toBeGreaterThan(0);
      }
    }
  });

  it("met deksel en kraag (O1, veelhoek)", () => {
    for (const [id, extra] of [["o1", { deksel: 1 }], ["veelhoek", { bovenkant: 2 }]] as const) {
      const o = nieuwOntwerpVan(id, "nl");
      for (const [k, w] of Object.entries(extra)) o.parameters[k] = vast(w);
      for (const { vlak, fases } of reeksen(vulBekleding(o))) expect(fases.length, `${id} ${vlak}`).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("VR2: waarheidsgetrouw: de panelen komen uit de echte uitslag", () => {
  it("O1 kruis: elk hoekpunt van de contour hoort bij een paneel; de panelen dekken de hele uitslag", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const r = berekenTemplate(o);
    const u = berekenPapier(o, r).flatMap((x) => x.keuzes).find((k) => k.laag === "bak.buiten")!.optie.delen[0]!.uitslag!;
    const p = panelen(u);
    const sleutel = (q: { x: number; y: number }) => `${q.x.toFixed(3)},${q.y.toFixed(3)}`;
    const hoeken = new Set(p.panelen.flatMap((x) => x.punten.map(sleutel)));
    for (const q of u.contour) expect(hoeken.has(sleutel(q)), sleutel(q)).toBe(true);
    const opp = (pts: { x: number; y: number }[]) => Math.abs(pts.reduce((s, a, i) => s + a.x * pts[(i + 1) % pts.length]!.y - pts[(i + 1) % pts.length]!.x * a.y, 0) / 2);
    expect(p.panelen.reduce((s, x) => s + opp(x.punten), 0)).toBeCloseTo(opp(u.contour), 3);
  });
});

describe("3.4: testwaarden", () => {
  it("kraagdoos (P1 kruis): a. plat · b. lange wanden omhoog, flappen om de hoek · c. korte wanden over de flappen · d. omslag", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    const r = berekenTemplate(o);
    const vlak = r.bekleding.find((v) => v.id === "bak.buiten")!;
    // de kraagdoos noemt het vlak met zijn oude laag-id (H16.3)
    const u = berekenPapier(o, r).flatMap((x) => x.keuzes).find((k) => k.laag === "buiten-bak" || k.laag === "bak.buiten")!.optie.delen[0]!.uitslag!;
    const zijden = vlakIndexen(vlak, r.blokken);
    const fases = vouwreeks(vlak, [u], r.blokken.filter((b) => b.groep === "bak"), { t: 2, zijden });
    expect(fases.map((f) => `${f.tekst.sleutel} (${f.veranderd.length})`)).toMatchInlineSnapshot(`
      [
        "vouw.plat (17)",
        "vouw.lang (6)",
        "vouw.kort (2)",
        "vouw.omslag (8)",
      ]
    `);
  });

  it("O2 kast buiten (linnen, P2): 4 fases; hoekknip 45° met hm = 3,5 (t = 2)", () => {
    const [kast] = reeksen(nieuwOntwerpVan("o2", "nl")).filter((x) => x.vlak === "kast.buiten");
    expect(kast!.fases.map((f) => f.tekst.sleutel)).toEqual(["vouw.platen", "vouw.hoeken", "vouw.langeZijden", "vouw.korteZijden"]);
    expect(kast!.fases[1]!.tekst.waarden?.hm).toBe(3.5);
  });

  it("veelhoekbak 8-hoek: strook buiten 425,9 lang, 5 fases, 8 V-inkepingen boven en onder", () => {
    const o = nieuwOntwerpVan("veelhoek", "nl");
    const r = berekenTemplate(o);
    const delen = berekenPapier(o, r).flatMap((x) => x.keuzes).find((k) => k.laag === "bak.buiten")!.optie.delen;
    const strook = delen.find((d) => d.uitslag?.naam === "strook")!.uitslag!;
    expect(strook.breedte).toBeCloseTo(425.9, 1);
    expect(strook.hulpvouwen).toHaveLength(8);
    const [bak] = reeksen(o).filter((x) => x.vlak === "bak.buiten");
    // U9: de strook zelf 5 fases (H23.3: a–e); de losse bodem komt er als eigen fase bij (VR4)
    expect(bak!.fases.filter((f) => f.tekst.sleutel !== "vouw.deel").map((f) => f.tekst.sleutel)).toEqual(["vouw.strookPlat", "vouw.strookRol", "vouw.strookRondom", "vouw.strookOnder", "vouw.strookBoven"]);
    expect(bak!.fases).toHaveLength(6);
    // de inkepingen zitten in de contour van de strook; de panelen van de reeks nemen die over
    const tips = strook.contour.filter((p, i, a) => {
      const v = a[(i + a.length - 1) % a.length]!;
      const n = a[(i + 1) % a.length]!;
      return (v.y < p.y && n.y < p.y && p.y < strook.hoogte / 2) || (v.y > p.y && n.y > p.y && p.y > strook.hoogte / 2);
    });
    expect(tips.length).toBeGreaterThanOrEqual(16);
  });

  it("VR4: een vel in 2 delen (veelhoek: strook + bodem): de reeks heeft een fase met het tweede deel", () => {
    const [bak] = reeksen(nieuwOntwerpVan("veelhoek", "nl")).filter((x) => x.vlak === "bak.buiten");
    expect(bak!.fases.at(-1)!.tekst.sleutel).toBe("vouw.deel");
    expect(bak!.fases.at(-1)!.tekst.waarden?.n).toBe(2);
  });
});
