// Ronde 0.9.6 (versie 0.9.7), stap F, na STOP 2: de bevindingen van de twee nakijkers (V908 … V912; 27.34).
import { describe, expect, it } from "vitest";
import { referentieKaarten } from "../scripts/referenties";
import { contextVan, optiesVoorVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { eenKeerOpTafel } from "../src/boxbuilder/kern/instructie/overig";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { standBij } from "../src/boxbuilder/kern/stand";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten, uitslagdeelNaam } from "../src/boxbuilder/pdf/handleiding";
import { deelNaamVan } from "../src/boxbuilder/teken/handleiding";
import { LEGENDA_ONDER, legendaPagina } from "../src/boxbuilder/teken/legenda";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import en from "../src/i18n/en.json";
import { maakBeeldmodel } from "./helpers/eens";
import { lastigeGevallen } from "./helpers/omzetten";

const tk = teksten("nl");
const kaart = (naam: string): Ontwerp => referentieKaarten().find((k) => k.naam === naam)!.o;
const model = (o: Ontwerp, camera = false) => maakBeeldmodel(o, berekenTemplate(o), { camera }).model;

describe("V908 (V888, V599; BC39): genummerde schotten in een doos met veel delen", () => {
  const eenKeer = (o: Ontwerp) => eenKeerOpTafel({ o, r: berekenTemplate(o) });
  const geval = (n: string) => zetOm(lastigeGevallen().find((g) => g.naam.startsWith(`${n} `))!.o);
  it("N49 (12 lagen, 96 delen, SK1 en SK2): elk deel één keer op de tafel; het aantal staat in de lijst", () => {
    const o = geval("N49");
    const r = berekenTemplate(o);
    expect(r.karton.filter((p) => /^SK/.test(p.code)).map((p) => p.code)).toEqual(["SK1", "SK2"]);
    expect(r.karton.reduce((n, p) => n + p.aantal, 0)).toBe(96);
    expect(eenKeer(o)).toBe(true);
  });
  it("zonder nummer, of met ten hoogste 45 delen, blijft elk exemplaar in het beeld (HS25, G22)", () => {
    for (const { naam, o } of referentieKaarten()) {
      const r = berekenTemplate(o);
      if (r.modulair?.zwenk || r.modulair?.ladetoren || (r.modulair?.ladeplanken?.length ?? 0) >= 4) continue;
      expect(eenKeerOpTafel({ o, r }), naam).toBe(r.karton.reduce((n, p) => n + p.aantal, 0) > 45 && r.karton.some((p) => /^S[KL]\d/.test(p.code)));
    }
  });
});

describe("V909 (N40, V894): de lijm van de pen ligt alleen op het lipje", () => {
  it.each(["o4", "chitsu-A", "modulair-magneetPen"])("%s: elk lijmpunt ligt binnen het lipje; de strook is zo breed als het lipje", (naam) => {
    const b = model(kaart(naam)).stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.penOpLipje")!;
    const [pen, lipje] = [b.delen.find((d) => d.rol === "actie")!.blok, b.delen.find((d) => d.rol === "gastheer")!.blok];
    const punten = b.lijm.flatMap((l) => l.punten ?? []);
    expect(punten.length).toBeGreaterThan(3);
    for (const p of punten) for (const i of [0, 2] as const) {
      expect(p[i]).toBeGreaterThanOrEqual(lipje.min[i] - 1e-6);
      expect(p[i]).toBeLessThanOrEqual(lipje.max[i] + 1e-6);
    }
    const maat = (i: 0 | 2) => Math.max(...punten.map((p) => p[i])) - Math.min(...punten.map((p) => p[i]));
    expect(maat(2)).toBeCloseTo(lipje.max[2] - lipje.min[2], 6);
    expect(maat(0)).toBeCloseTo(pen.max[0] - pen.min[0], 6);
    // de pen zelf is langer dan het lipje breed is
    expect(pen.max[2] - pen.min[2]).toBeGreaterThan(maat(2));
  });
});

describe("V910 (V895, HM4): bak 1 met een eigen papier heeft ook zijn lijmbeeld", () => {
  it("de drie bakken gaan elk in een eigen beeld de helften in; de andere bakken heten 'bak n'", () => {
    const s = model(kaart("bakkentoren-3-lagen-bak1-sier2"), true).stappen.find((x) => x.id.startsWith("samen.bakkenVerlijmen"))!;
    const zinnen = s.beelden.map((b) => zinTekst(tk, b.zin));
    expect(zinnen[0]).toMatch(/^Lijm bak 1 in helft A/);
    expect(zinnen[1]).toMatch(/^Lijm bak 2 in helft B/);
    expect(zinnen[2]).toMatch(/^Lijm bak 3 in helft A/);
    for (const [i, b] of s.beelden.slice(0, 3).entries()) expect(b.namen!.map((n) => n.nr), b.id).toEqual([i + 1, ...[1, 2, 3].filter((k) => k !== i + 1)]); // (V914: ook de bak van het beeld heeft haar naam)
  });
});

describe("V911 (H25.8, V904): de maat in de loep van de legenda is te lezen", () => {
  const vak = (x: number, y: number, tekst: string, g: number) => ({ x0: x - (tekst.length * g * 0.6) / 2, x1: x + (tekst.length * g * 0.6) / 2, y0: y - g * 0.8, y1: y });
  it.each([["o3a", "nl"], ["o3a", "en"], ["modulair-materiaal", "nl"], ["modulair-materiaal", "en"]] as const)("%s (%s): de 3 ligt in de cirkel en niet onder \"4:1\"; geen kubus over K1", (naam, taal) => {
    const o = kaart(naam);
    const m = model(o);
    const svg = legendaPagina(m, teksten(taal), [], "voet");
    const beeld = svg.slice(svg.lastIndexOf("<g clip-path", svg.indexOf('data-code="K1"')), svg.indexOf("4:1"));
    expect(beeld).not.toContain("data-kubus");
    const loep = [...svg.matchAll(/<circle cx="([\d.]+)" cy="([\d.]+)" r="([\d.]+)" fill="none" stroke="#333" stroke-width="0.4"/g)].map((x) => x.slice(1).map(Number) as [number, number, number]);
    expect(loep).toHaveLength(1);
    const [cx, cy, r] = loep[0]!;
    expect(r).toBeGreaterThanOrEqual(8);
    const plek = (t: string) => { const x = new RegExp(`<text x="([\\d.]+)" y="([\\d.]+)"[^>]*font-size="([\\d.]+)"[^>]*>${t}<`).exec(svg)!; return vak(Number(x[1]), Number(x[2]), t, Number(x[3])); };
    const [drie, schaal] = [plek("3"), plek("4:1")];
    expect(Math.hypot((drie.x0 + drie.x1) / 2 - cx, (drie.y0 + drie.y1) / 2 - cy)).toBeLessThan(r - 1);
    expect(drie.x1 < schaal.x0 || drie.x0 > schaal.x1 || drie.y1 < schaal.y0 || drie.y0 > schaal.y1).toBe(true);
    // en alle tekst blijft boven de voetzone (V736)
    const y = [...svg.matchAll(/<text x="[\d.]+" y="([\d.]+)"[^>]*>([^<]*)</g)].filter((x) => x[2] !== "voet").map((x) => Number(x[1]));
    expect(Math.max(...y)).toBeLessThanOrEqual(LEGENDA_ONDER);
  });
});

describe("V885: aan welk eind en aan welke kant de flap vervalt (bevinding 9a-4)", () => {
  it.each(["modulair-sieradendoos", "modulair-ladedoos", "modulair-magneetLade", "modulair-materiaal", "modulair-toren"])("%s: de flap ontbreekt precies waar naast de steun geen wand is", (naam) => {
    const r = berekenTemplate(kaart(naam));
    let zonder = 0;
    for (const v of r.bekleding) for (const s of (v.extra?.schotten ?? []).filter((x) => /^ST/.test(x.code))) for (const [zijde, b0] of v.blokken.entries()) {
      const b = r.blokken.find((q) => q.id === b0.id && q.code === s.code);
      if (!b) continue;
      const as = b.max[0] - b.min[0] > b.max[2] - b.min[2] ? 0 : 2;
      const dwars = as === 0 ? 2 : 0;
      const y = (b.min[1] + b.max[1]) / 2;
      /** Staat er karton van de doos (geen lade) op dit punt? */
      const wand = (langs: number, over: number) => {
        const p = [0, y, 0];
        p[as] = langs;
        p[dwars] = over;
        return r.blokken.some((q) => q.materiaal === "karton" && !/^L/.test(q.code) && q.id !== b.id && [0, 1, 2].every((i) => p[i]! > q.min[i]! && p[i]! < q.max[i]!));
      };
      const midden = (b.min[as] + b.max[as]) / 2;
      const eigenMin = wand(midden, b.min[dwars] - 1);
      expect(wand(midden, b.max[dwars] + 1), b.id).toBe(!eigenMin);
      // het midden van de flap van 8: aan de kant tegenover de eigen wand, op de wand voorbij het eind (H11.2)
      const flap = eigenMin ? b.max[dwars] + 4 : b.min[dwars] - 4;
      const [begin, eind] = [!wand(b.min[as] - 1.2, flap), !wand(b.max[as] + 1.2, flap)];
      expect(s.exemplaren?.find((x) => x.zijde === zijde)?.zonder, b.id).toBe(begin && eind ? "beide" : begin ? "begin" : eind ? "eind" : undefined);
      if (begin || eind) zonder++;
    }
    expect(zonder).toBeGreaterThan(0);
  });
});

describe("V883: de drempel van de naam op het vel (bevinding 9a-6)", () => {
  it.each([[142, "B"], [146, "C"]])("binnenmaat 140 × %i, karton 2: wand %s heet Lange wand, op het vel en in de stuklijst", (diep, lang) => {
    const o = nieuwOntwerpVan("o1", "nl");
    o.parameters.Li = { ...o.parameters.Li!, waarde: 140 };
    o.parameters.Wi = { ...o.parameters.Wi!, waarde: diep };
    const r = berekenTemplate(o);
    // B loopt over de kopse kanten van C: B = Li + 2t = 144, C = Wi
    const st = effectieveStuklijst(o, r).karton;
    const plaat = (c: string) => st.find((p) => p.code === c)!;
    expect([plaat("B").lengte, plaat("C").lengte]).toEqual([144, diep]);
    const delen = r.bekleding.flatMap((v) => optiesVoorVlak(v, { methode: "stuk" }, contextVan(o, r.blokken)).opties.filter((x) => x.methode === "stuk").flatMap((x) => x.delen)).filter((d) => d.uitslag && /^wand[BC]$/.test(d.uitslag.naam));
    expect(delen.length).toBeGreaterThan(0);
    for (const d of delen) {
      const code = d.uitslag!.naam.at(-1)!;
      const verwacht = code === lang ? "Lange wand" : "Korte wand";
      expect(uitslagdeelNaam(tk, d), d.uitslag!.laag).toMatch(new RegExp(`^${verwacht}`));
      expect(deelNaamVan(tk, o.template, code, plaat(code).naam)).toMatch(new RegExp(`^${verwacht}`));
    }
  });
});

it("V912 (V907): twee Engelse zinnen: geen 'bottom' twee keer, en 'at 90°' bij elke korte zin over flappen", () => {
  const e = en as Record<string, string>;
  expect(e["beeld.omslagOnder"]).toBe("Cut the notches and fold the lower edge onto the bottom.");
  for (const k of ["schotFlappen", "steunFlappen", "richelFlappen", "aanslagFlappen", "magneetsteunFlappen"]) expect(e[`beeld.${k}.kort`], k).toMatch(/out at 90°\.$/);
});

it("V892 (TK12): de schuif Alles bij D5: eerst het deksel af met helft B dicht, dan gaat helft B open", () => {
  const r = berekenTemplate(zetOm(nieuwOntwerpVan("bakkentoren", "nl", "d5")));
  const bij = (t: number) => { const s = standBij(r, t); return [s.lades.deksel, ...new Set(Object.values(s.scharnieren!))]; };
  expect([0.25, 0.5, 0.75, 1].map(bij)).toEqual([[0.5, 0], [1, 0], [1, 0.5], [1, 1]]);
});
