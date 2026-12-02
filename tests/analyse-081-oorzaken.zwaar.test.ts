// Analyse 0.8.1, stap 5: bewijs van de oorzaken. Dit zijn RODE tests: zij tonen de fout van 0.8.0 en worden groen in
// plan 0.8.1. Zij draaien alleen met ANALYSE081=oorzaken (niet in `npm test`, niet in CI), zodat de bouw groen blijft.
// De metingen komen in docs/0.8.1/analyse/oorzaken-metingen.json.
import { mkdirSync, writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { panelen, VOUWSOORT } from "../src/boxbuilder/kern/bekleding/vouwreeks";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { RECEPTEN } from "../src/boxbuilder/kern/instructie/bekleden";
import { alleBeelden } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan, teksten } from "../src/boxbuilder/pdf/handleiding";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { matrix } from "../scripts/analyse-matrix";

const geval = (id: string) => {
  const g = matrix().find((x) => x.id === id);
  if (!g) throw new Error(id);
  const o = g.maak();
  const r = berekenTemplate(o);
  return { o, r, ...maakBeeldmodel(o, r) };
};
const meting: Record<string, unknown> = {};

describe.skipIf(process.env.ANALYSE081 !== "oorzaken")("analyse 0.8.1: rode tests bij de oorzaken", () => {
  afterAll(() => {
    mkdirSync("docs/0.8.1/analyse", { recursive: true });
    writeFileSync("docs/0.8.1/analyse/oorzaken-metingen.json", JSON.stringify(meting, null, 1) + "\n");
  });

  // O1: BR1 is niet gebouwd. De panelen van een vel komen uit de vlakke graaf van contour en vouwlijnen
  // (bekleding/vouwreeks.ts, panelen(), r. 139–158: elke vouwlijn en hulpvouw wordt verlengd tot de contour).
  // (plan 0.8.1, P2: de grens is 35; een boog in stappen van 10° heeft 19 omslagen: het vel komt op 30)
  it("O1: een vel heeft ten hoogste 35 panelen (D7, kap, het vel met de ronde uitsparing)", () => {
    const { o, r } = geval("d7-std");
    const delen = berekenPapier(o, r).flatMap((x) => x.keuzes.flatMap((k) => k.optie.delen)).filter((d) => d.uitslag);
    const tel = delen.map((d) => ({ label: d.label, naam: d.naam, laag: d.laag, contour: d.uitslag!.contour.length, vouwlijnen: d.uitslag!.vouwlijnen.length, hulpvouwen: d.uitslag!.hulpvouwen.length, panelen: panelen(d.uitslag!).panelen.length }));
    const ergste = [...tel].sort((a, b) => b.panelen - a.panelen)[0]!;
    // proef: dezelfde uitslag zonder hulpvouwen (de vouw t verder, die volgens H6, R2 niet op de tekening hoort)
    const u = delen.find((d) => d.label === ergste.label)!.uitslag!;
    const zonderHulp = panelen({ ...u, hulpvouwen: [] }).panelen.length;
    // proef 2: zonder de korte vouwlijnen van de boog (elk stukje van de ronde uitsparing heeft een eigen vouwlijn, die
    // panelen() tot de contour verlengt): alleen de vouwlijnen van 15 mm of langer
    const lengte = (l: { van: { x: number; y: number }; naar: { x: number; y: number } }) => Math.hypot(l.naar.x - l.van.x, l.naar.y - l.van.y);
    const kort = u.vouwlijnen.filter((l) => lengte(l) < 15).length;
    const zonderBoog = panelen({ ...u, vouwlijnen: u.vouwlijnen.filter((l) => lengte(l) >= 15) }).panelen.length;
    meting.O1 = { ergste, zonderHulpvouwen: zonderHulp, korteVouwlijnen: kort, zonderKorteVouwlijnen: zonderBoog, alle: tel.filter((x) => x.panelen > 20) };
    expect(ergste.panelen, `${ergste.label} ${ergste.naam}`).toBeLessThanOrEqual(35);
  });

  // O1b: over alle standaardkaarten: hoeveel vellen vallen in meer dan 20 panelen
  it("O1b: geen vel van een standaardkaart heeft meer dan 20 panelen", () => {
    const veel: { geval: string; label?: string; naam: string; panelen: number }[] = [];
    for (const g of matrix().filter((x) => /-std$/.test(x.id))) {
      const o = g.maak();
      const r = berekenTemplate(o);
      for (const d of berekenPapier(o, r).flatMap((x) => x.keuzes.flatMap((k) => k.optie.delen))) {
        if (!d.uitslag) continue;
        const n = panelen(d.uitslag).panelen.length;
        if (n > 20) veel.push({ geval: g.id, ...(d.label ? { label: d.label } : {}), naam: d.naam, panelen: n });
      }
    }
    meting.O1b = veel;
    expect(veel).toEqual([]);
  });

  // O2: één recept "binnen" voor zes vlaktypen (vouwreeks.ts r. 27–49). Een strook binnenlinnen, een kraag en het
  // binnenvel van een platte kast krijgen de zinnen van een bak: "laat het in de opening zakken", "glad op de bodem".
  it("O2: een vlak zonder opening en zonder bodem krijgt geen zin over een opening of een bodem", () => {
    const tk = teksten("nl");
    const fout: string[] = [];
    for (const id of ["o2-sjabloon-een", "kraagdoos-std", "chitsu-A-std", "o4-sjabloon-een"]) {
      const { o, r, model, stappen } = geval(id);
      const vlakken = handleidingVlakken(o, r);
      for (const s of model.stappen) {
        const type = vlakken.find((v) => v.id === stappen.find((x) => x.nummer === s.nummer)?.vlak)?.type;
        if (type !== "binnenlinnen" && type !== "kraag" && type !== "kast-binnen") continue;
        for (const b of s.beelden) {
          const z = zinTekst(tk, b.zin);
          if (/opening zakken|op de bodem/.test(z)) fout.push(`${id} ${b.id} (${type}): ${z}`);
        }
      }
    }
    meting.O2 = { aantal: fout.length, voorbeelden: fout.slice(0, 12), binnen: Object.entries(VOUWSOORT).filter(([, s]) => s === "binnen").map(([t]) => t) };
    expect(fout).toEqual([]);
  });

  // O2b: BC14 ("elk vlaktype heeft een recept") kan niet falen: RECEPTEN is de lijst van sleutels van VOUWSOORT zelf
  // (instructie/bekleden/index.ts r. 20).
  it("O2b: de lijst van recepten is niet dezelfde lijst als de vlaktypen (anders test BC14 niets)", () => {
    const zelfde = [...RECEPTEN].sort().join() === Object.keys(VOUWSOORT).sort().join();
    meting.O2b = { recepten: RECEPTEN.size, vlaktypen: Object.keys(VOUWSOORT).length, soorten: [...new Set(Object.values(VOUWSOORT))] };
    expect(zelfde, "RECEPTEN = Object.keys(VOUWSOORT)").toBe(false);
  });

  // O3: een deel dat draait, hoort bij het onderdeel dat in één skeletstap gelijmd wordt (kern/onderdelen.ts r. 231:
  // binnendoos = groep("bak", "klep")).
  it("O3: de middenklep van D7 staat niet in het onderdeel dat als skelet gelijmd wordt", () => {
    const { o, r } = geval("d7-std");
    const { onderdelen } = onderdelenVan(r, handleidingVlakken(o, r));
    const draait = new Set((r.scharnieren ?? []).flatMap((s) => s.blokken));
    const fout = onderdelen.filter((x) => x.blokken.some((b) => draait.has(b)) && x.blokken.some((b) => !draait.has(b) && r.blokken.find((q) => q.id === b)?.materiaal === "karton")).map((x) => `${x.id}: ${x.blokken.filter((b) => draait.has(b)).join("+")} draait`);
    meting.O3 = fout;
    expect(fout).toEqual([]);
  });

  // O4: de pagina kapt een zin na twee regels af (teken/stapblad.ts r. 229: .slice(0, 2)); TS1 vraagt ≤ 15 woorden.
  it("O4: geen zin is langer dan 2 regels of 15 woorden (standaardkaarten)", () => {
    const tk = teksten("nl");
    let lang = 0;
    let woorden = 0;
    const voorbeelden: string[] = [];
    for (const g of matrix().filter((x) => /-std$/.test(x.id))) {
      const { model } = geval(g.id);
      for (const b of alleBeelden(model)) {
        const z = zinTekst(tk, b.zin);
        // het smalste kader van de pagina (3 kolommen met "Nodig"): 73 mm
        if (breek(z, 73 - 1, BLAD.zin).length > 2) lang++;
        if (z.split(/\s+/).length > 15) {
          woorden++;
          if (voorbeelden.length < 8) voorbeelden.push(`${g.id} ${b.id}: ${z}`);
        }
      }
    }
    meting.O4 = { meerDan2RegelsIn73mm: lang, meerDan15Woorden: woorden, voorbeelden };
    expect(woorden).toBe(0);
  });

  // O5: de vaste eisen van de beeldcontrole draaien alleen op de 19 kaarten en 2 fixtures (tests/helpers/kaarten-08.ts).
  // Een ontwerp daarbuiten kan de export laten stoppen (N45).
  it("O5: de export van de bakkentoren 220 × 180, 6 bakken, H 360 stopt niet", () => {
    const g = matrix().find((x) => x.id === "bakkentoren-groot")!;
    const o = g.maak();
    let fout = "";
    try {
      maakHandleidingVan(o, berekenTemplate(o), "nl");
    } catch (e) {
      fout = (e as Error).message;
    }
    meting.O5 = fout.slice(0, 300);
    expect(fout).toBe("");
  });
});
