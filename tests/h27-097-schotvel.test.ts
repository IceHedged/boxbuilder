// Ronde 0.9.6 (versie 0.9.7), na STOP 3, pakket C: de antwoorden 9, 10, 13, 14 en 16 (V999–V1006; O-097-58, -79, -84, -87, -63).
// H11.2, SC4, SC6, MR2, KP4, MG23, BB8, BB15, BB16, H6, H2.1.
import { beforeAll, describe, expect, it } from "vitest";
import nlJson from "../src/i18n/nl.json";
import enJson from "../src/i18n/en.json";
import { referentieKaarten } from "../scripts/referenties";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { schotpapier, schotpapierUitstek } from "../src/boxbuilder/kern/bekleding/vormen";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { opElkePlaat } from "../src/boxbuilder/kern/instructie/scharnier";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { PapierDeel } from "../src/boxbuilder/kern/papier";
import { omhulling, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import type { Punt } from "../src/boxbuilder/kern/uitslag";
import { laagNaam, teksten, tekstenVan, uitslagdeelNaam } from "../src/boxbuilder/pdf/handleiding";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { matrix087Module, modulaireVoorbeelden } from "./helpers/composities";
import { maakBeeldmodel } from "./helpers/eens";
import { schotflapFouten } from "./helpers/schotflap";

const tk = teksten("nl");
const tkEn = teksten("en");
interface Geval { o: Ontwerp; r: TemplateResultaat; m: Beeldmodel }
const gevallen = new Map<string, Geval>();
const maak = (naam: string): Ontwerp =>
  (referentieKaarten().find((k) => k.naam === naam) ?? { o: [...modulaireVoorbeelden(), ...matrix087Module()].find((c) => c.id.startsWith(naam))!.maak() }).o;
const geval = (naam: string): Geval => {
  let g = gevallen.get(naam);
  if (!g) {
    const o = maak(naam);
    const r = berekenTemplate(o);
    gevallen.set(naam, (g = { o, r, m: maakBeeldmodel(o, r, { camera: false }).model }));
  }
  return g;
};
const MATERIAAL = "modulair-materiaal";
const TWEE = "modulair-twee-openingen";
const THEEDOOS = "modulair-vb-theedoosMagneet";
beforeAll(() => {
  for (const n of [MATERIAAL, TWEE, THEEDOOS, "modulair-ladekastje", "modulair-luikjes", "modulair-ladetoren", "d2", "d3", "d4", "d7", "o1"]) geval(n);
}, 120000);

const delen = (g: Geval): (PapierDeel & { laag: string })[] => berekenPapier(g.o, g.r).flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen.map((d) => ({ ...d, laag: k.laag }))));
const vel = (g: Geval, code: RegExp) => delen(g).filter((d) => d.uitslag?.naam === "schot" && code.test(d.naam));
const stap = (g: Geval, id: RegExp) => g.m.stappen.find((s) => id.test(s.id))!;
const nl = (b: Beeld) => zinTekst(tk, b.zin);
const xy = (l: readonly Punt[]) => l.map((p) => [p.x, p.y]);
const opp = (l: readonly Punt[]) => Math.abs(l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]!; return s + p.x * q.y - q.x * p.y; }, 0)) / 2;

/** De vier plaatsen van een flap aan een staande plaat: het eind (−1, 1 langs `as`) en de kant (−1, 1 haaks erop). */
function flapPlaatsen(b: Beeld, code: string): { as: 0 | 2; plaatsen: string[] } {
  const plaat = omhulling(b.delen.filter((d) => d.blok.code === code && d.blok.materiaal === "karton").map((d) => d.blok));
  const as = plaat.max[0] - plaat.min[0] > plaat.max[2] - plaat.min[2] ? 0 : 2;
  const dwars = as === 0 ? 2 : 0;
  const c = [0, 1, 2].map((i) => (plaat.min[i]! + plaat.max[i]!) / 2);
  const m = (p: { punten: Vec3[] }, i: number) => p.punten.reduce((s, q) => s + q[i]!, 0) / p.punten.length;
  return { as, plaatsen: b.papier.filter((p) => p.rol === "flap" && !p.geest).map((p) => `${Math.sign(m(p, as) - c[as]!)},${Math.sign(m(p, dwars) - c[dwars]!)}`).sort() };
}
const ALLE = ["-1,-1", "-1,1", "1,-1", "1,1"];
/** Links of rechts: de draairichting van "naar het eind zonder flap" naar "naar de kant zonder flap", van boven gezien. Een draai van het schot verandert haar niet, een spiegelbeeld wel. */
const draai = ({ as, plaatsen }: { as: 0 | 2; plaatsen: string[] }): number => {
  const [e, k] = ALLE.find((x) => !plaatsen.includes(x))!.split(",").map(Number) as [number, number];
  return e * k * (as === 0 ? 1 : -1);
};

describe("V999 (antwoord 9; O-097-58; H11.2): een schot naast een lade", () => {
  it("Doos met eigen dikten: het vel van SK blijft 165,5 × 199; één flap van 8 minder, en geen strookje meer", () => {
    const [d] = vel(geval(MATERIAAL), /^SK$/);
    expect([d!.b, d!.h]).toEqual([165.5, 199]);
    expect(xy(d!.uitslag!.contour)).toEqual([[8, 0], [165.5, 0], [165.5, 98.5], [157.5, 98.5], [157.5, 100.5], [165.5, 100.5], [165.5, 199], [0, 199], [0, 100.5], [8, 100.5]]);
  });
  it("de flap die weg is, lag in de opening van de lade; de flap in het andere vak en die aan de achterwand blijven", () => {
    const g = geval(MATERIAAL);
    const b = stap(g, /^samen\.schottenPlaatsen/).beelden.at(-1)!;
    const f = flapPlaatsen(b, "SK");
    expect(f.plaatsen).toHaveLength(3);
    const weg = ALLE.find((x) => !f.plaatsen.includes(x))!;
    const lade = g.r.modulair!.lades![0]!.exemplaren[0]!;
    const sk = g.r.blokken.find((z) => z.code === "SK")!;
    const front = omhulling(g.r.blokken.filter((z) => g.r.lades![0]!.blokken.includes(z.id)));
    // de lade zit voor (z max), aan één kant van het schot
    expect(lade.kant).toBe("voor");
    expect(weg).toBe(`1,${Math.sign(front.min[0] + front.max[0] - sk.min[0] - sk.max[0])}`);
  });
  it("het gevouwen vel past op die plaats, en het vel op tafel (lijmkant boven) is gelijk aan de tekening: geen spiegelbeeld", () => {
    const g = geval(MATERIAAL);
    const s = stap(g, /^schotten.*:/).beelden;
    expect(draai(flapPlaatsen(s.at(-1)!, "SK"))).toBe(draai(flapPlaatsen(stap(g, /^samen\.schottenPlaatsen/).beelden.at(-1)!, "SK")));
    for (const b of s.slice(0, 2)) {
      const vlak = b.papier.filter((p) => p.id.startsWith("P6:"));
      expect(vlak.every((p) => p.lijmkant![1] > 0.99)).toBe(true);
      const [x0, z0] = [0, 2].map((i) => Math.min(...vlak.flatMap((p) => p.punten.map((q) => q[i]!)))) as [number, number];
      // linksboven (de hoek die op de tekening weg is) ligt geen papier; in de andere drie hoeken wel
      const ligt = (x: number, y: number) => vlak.some((p) => { const [a, c] = [0, 2].map((i) => p.punten.map((q) => q[i]!)) as [number[], number[]]; return Math.min(...a) < x0 + x && Math.max(...a) > x0 + x && Math.min(...c) < z0 + y && Math.max(...c) > z0 + y; });
      expect([ligt(4, 50), ligt(161, 50), ligt(4, 150), ligt(161, 150)]).toEqual([false, true, true, true]);
    }
  });
  it("een lade aan beide kanten: dat eind 8 korter (157,5); elk schot zijn eigen vel in de beelden", () => {
    const g = geval(TWEE);
    expect(vel(g, /^SK/).map((d) => [d.b, d.h, d.uitslag!.contour.length])).toEqual([[165.5, 199, 10], [157.5, 199, 8]]);
    const s = stap(g, /^schotten.*:/).beelden.filter((b) => b.zin.sleutel === "beeld.schotFlappen");
    expect(s.map((b) => b.delen.map((d) => d.blok.id))).toEqual([["SK1"], ["SK2"]]);
    expect(s.map((b) => flapPlaatsen(b, "SK").plaatsen.length)).toEqual([3, 2]);
    // (het beklede eerste schot staat niet in de beelden van het tweede)
    expect(s[1]!.papier.some((p) => p.id.startsWith("P6:"))).toBe(false);
  });
  it("een schot ín een lade houdt zijn flappen (het plakt op de wanden van de lade), en een doos zonder lade ook", () => {
    const l = vel(geval("modulair-ladekastje"), /^L[SL]/);
    expect(l.map((d) => [d.b, d.uitslag!.contour.length])).toEqual([[161.5, 12]]);
    for (const n of ["o1", "modulair-luikjes"]) for (const d of vel(geval(n), /^S[KL]/)) expect(d.uitslag!.contour, `${n} ${d.naam}`).toHaveLength(12);
  });
  it("'Let op' zegt bij het bekleden en bij het plaatsen welke kant bij de lade hoort; alleen daar", () => {
    const zin = "Aan de kant van een lade heeft een schot geen flap. Zet die kant bij de lade.";
    const heeft = (g: Geval) => g.m.stappen.filter((s) => (s.nodig.notities ?? []).some((n) => zinTekst(tk, n) === zin)).map((s) => s.id.split(".")[0]);
    expect([heeft(geval(MATERIAAL)), heeft(geval("modulair-luikjes"))]).toEqual([["schotten", "samen"], []]);
  });
  it("een looprichting in een oud bestand vindt haar vel: het id is gelijk gebleven", () => {
    const { o } = geval(MATERIAAL);
    const [d] = vel(geval(MATERIAAL), /^SK$/);
    const terug = leesOntwerp(schrijfOntwerp({ ...o, looprichting: { ...o.looprichting, [d!.id]: "y" as const } }));
    expect(terug.ok && terug.waarschuwingen).toBeFalsy();
    expect(d!.id).toMatch(/SK$/);
  });
});

describe("V1000 (antwoord 10; O-097-79; H11.2, SC6): het strookje van 8 × t is uitgesneden", () => {
  it("het vel: de buitenmaat blijft, aan elk eind een uitsnede van 8 × t op de bovenrand, en geen vouwlijn erdoor", () => {
    const u = schotpapier("buiten", 116, 82, 2);
    expect([u.breedte, u.hoogte, opp(u.contour)]).toEqual([116, 82, 116 * 82 - 2 * 8 * 2]);
    for (const p of [[8, 40], [8, 42], [108, 40], [108, 42]]) expect(xy(u.contour)).toContainEqual(p);
    for (const l of u.vouwlijnen) for (const p of [l.van, l.naar]) expect(p.x >= 8 && p.x <= 108, JSON.stringify(l)).toBe(true);
    expect(u.sneden ?? []).toEqual([]);
    const t = schotpapierUitstek("buiten", 72, 52, 2, { van: 26, tot: 46, strook: 18 });
    expect(opp(t.contour)).toBe(72 * 18 + 20 * 34 - 2 * 8 * 2);
  });
  it.each([MATERIAAL, TWEE, THEEDOOS, "modulair-luikjes", "modulair-ladekastje", "o1"])("%s: elk vel van een schot, steun, aanslag, magneetsteun, scharniersteun en magneetvlak; zin en beeld kloppen", (n) => {
    const g = geval(n);
    const v = vel(g, /./);
    expect(v.length).toBeGreaterThan(0);
    for (const d of v) expect(d.b * d.h - opp(d.uitslag!.contour), d.naam).toBeGreaterThan(8);
    expect(schotflapFouten(g.m)).toEqual([]);
  });
  it("bij elk deel dezelfde zin; niemand knipt een strookje weg, en de schaar staat er niet voor", () => {
    const zinnen = [THEEDOOS, "modulair-luikjes", "o1"].flatMap((n) => geval(n).m.stappen.filter((s) => /^(schotten|steunen|aanslag|magneetsteun)\./.test(s.id)).flatMap((s) => { expect((s.nodig.hulp ?? []).map((h) => zinTekst(tk, h as never))).not.toContain("Schaar"); return s.beelden.filter((b) => /flappen/i.test(b.zin.sleutel)).map((b) => nl(b).replace(/ \(vel .*\)/, "")); }));
    expect([...new Set(zinnen)]).toEqual(["Houd het deel rechtop. Vouw de flappen (8 mm) haaks opzij."]);
    for (const [taal, w] of [[nlJson, /strookje (op de bovenrand|tussen de)/i], [enJson, /strip (on the top edge )?between the/i]] as const) expect(Object.entries(taal).filter(([, v]) => w.test(v))).toEqual([]);
  });
  it("de magneetsteun krijgt dezelfde vier beelden als een steun: plat op het vel, over de bovenrand, rechtop bij de flappen", () => {
    const g = geval(THEEDOOS);
    const [ms, st] = [stap(g, /^magneetsteun.*:/).beelden, stap(g, /^steunen.*:/).beelden];
    expect(ms.map((b) => b.zin.sleutel)).toEqual(st.map((b) => b.zin.sleutel));
    const plaat = omhulling(ms.at(-1)!.delen.map((d) => d.blok));
    expect(plaat.max[1] - plaat.min[1]).toBeCloseTo(64, 0); // (rechtop; eerst lag zij plat in "Houd … rechtop")
  });
  it("de flappen bleven droog: bij het plaatsen krijgen zij lijm, in de zin of onder 'Let op'", () => {
    const g = geval("modulair-luikjes");
    const letOp = (id: RegExp) => (stap(g, id).nodig.notities ?? []).map((n) => zinTekst(tk, n));
    expect(letOp(/^samen\.aanslagPlaatsen/)).toEqual(["Smeer bij het plaatsen ook de flappen (8 mm) in en druk ze aan."]);
    expect(letOp(/^samen\.steunenPlaatsen/)).toEqual([]);
    expect(nl(stap(g, /^samen\.steunenPlaatsen/).beelden[0]!)).toMatch(/^Smeer lijm op de flappen van ST1 en op/);
  });
});

describe("V1001 (antwoord 10; MG23, KP4): het magneetvlak en de scharniersteun", () => {
  it("het magneetvlak heeft boven geen flap: de hoeken van die helft zijn uitgesneden, de maat blijft", () => {
    const g = geval(THEEDOOS);
    const l = vel(g, /^MV/);
    expect(l).toHaveLength(3);
    for (const d of l) {
      const hs = (d.h - 2) / 2;
      expect(xy(d.uitslag!.contour)).toEqual([[8, 0], [d.b - 8, 0], [d.b - 8, hs + 2], [d.b, hs + 2], [d.b, d.h], [0, d.h], [0, hs + 2], [8, hs + 2]]);
    }
  });
  it("in het beeld wijzen de twee flappen van het magneetvlak naar beneden", () => {
    const b = stap(geval(THEEDOOS), /^magneetvlak.*:/).beelden.at(-1)!;
    const mv = omhulling(b.delen.filter((d) => d.blok.code === "MV1").map((d) => d.blok));
    const f = b.papier.filter((p) => p.rol === "flap" && !p.geest);
    expect(f).toHaveLength(2);
    for (const p of f) expect(Math.max(...p.punten.map((q) => q[1]))).toBeLessThan(mv.min[1] + 0.1);
  });
  it("elke scharniersteun: 'Vouw de flappen (8 mm) om de kopse kant', met lijm", () => {
    const s = stap(geval("modulair-luikjes"), /klep\.scharniersteun$/);
    expect(nl(s.beelden.at(-1)!)).toBe("Vouw de flappen (8 mm) om de kopse kant en wrijf ze aan.");
    expect(s.beelden[0]!.papier.filter((p) => p.actie).every((p) => p.lijm)).toBe(true);
  });
});

describe("V1002 (antwoord 13; O-097-84; BB8, BB15, BB16): de binnenstrook van 20", () => {
  it("op elke plaat blijft (20 − t) / 2 over; bij de ladetoren 8,3", () => {
    expect([opElkePlaat(1.5), opElkePlaat(2), opElkePlaat(3), opElkePlaat(4), opElkePlaat(2, true)]).toEqual([9, 9, 9, 8, 8]);
  });
  it.each([["d2", 9, 2], ["d4", 9, 2], ["d7", 9, 1], ["modulair-ladetoren", 8, 2]] as const)("%s: de zin zegt 8 tot 9 mm, het beeld %s; de strook blijft 20", (n, maat, aantal) => {
    const g = geval(n);
    const b = g.m.stappen.flatMap((s) => s.beelden).filter((x) => x.zin.sleutel === "beeld.strookBinnenSmal");
    expect(b).toHaveLength(aantal);
    for (const x of b) {
      expect([nl(x), zinTekst(tkEn, x.zin)]).toEqual([expect.stringMatching(/^Lijm strook .* binnen, 8 tot 9 mm op elke plaat\.$/), expect.stringMatching(/^Glue strip .* inside, 8 to 9 mm on each board\.$/)]);
      expect(x.maten.length).toBeGreaterThan(0);
      expect(x.maten.map((m) => m.getoond)).toEqual(x.maten.map(() => maat));
    }
    expect(delen(g).filter((d) => Math.min(d.b, d.h) === 20 && /scharnier|strook/i.test(d.uitslag!.naam)).length).toBeGreaterThan(0);
  });
  it("het linnen van een klep (20,6 over een spleet van 0,6) houdt 10 op elke plaat", () => {
    expect(nl(stap(geval("modulair-luikjes"), /klep\.linnen$/).beelden[1]!)).toMatch(/, 10 mm op elke plaat\.$/);
  });
});

describe("V1003 (antwoord 14; O-097-87; H6, H2.1): waar een vel komt", () => {
  it("geen tekst noemt nog een merkteken", () => {
    expect(Object.entries(nlJson).filter(([, v]) => /merkteken/.test(v))).toEqual([]);
    expect(Object.entries(enJson).filter(([, v]) => /on the marks/.test(v))).toEqual([]);
  });
  it.each([
    ["o1", "beeld.opVelSkelet", "Zet de bak met de bodem op het vel, tussen de vouwlijnen.", "Place the tray bottom down on the sheet, between the fold lines."],
    ["o1", "beeld.plaatOpVel", "Leg SL plat op het vel, tussen de vouwlijnen (vel P3).", "Lay SL flat on the sheet, between the fold lines (sheet P3)."],
    ["modulair-luikjes", "beeld.opVelSkelet", "Zet de bak met de bodem op het vel, rondom 1 mm erbuiten (vel P2).", "Place the tray bottom down on the sheet, sticking out 1 mm (sheet P2)."],
    ["modulair-luikjes", "beeld.velOnderPlaat", "Leg vel P12 van onder tegen DK1, 2 mm van elke rand; wrijf glad.", "Lay sheet P12 against DK1 from below, 2 mm from each edge; smooth it."],
  ])("%s, %s: %s", (n, sleutel, z, e) => {
    const b = geval(n).m.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === sleutel)!;
    expect([nl(b), zinTekst(tkEn, b.zin)]).toEqual([z, e]);
  });
  it("de afstand in de zin is die in het beeld: het vel op de onderkant van de klep, 2 mm van elke rand", () => {
    const b = stap(geval("modulair-luikjes"), /klep\.onderzijde$/).beelden.find((x) => x.zin.sleutel === "beeld.velOpPlaat")!;
    expect(nl(b)).toMatch(/op KL1, 2 mm van elke rand, en wrijf het glad\.$/);
    const kl = omhulling(b.delen.filter((d) => d.blok.code === "KL1").map((d) => d.blok));
    const v = b.papier.filter((p) => p.actie).flatMap((p) => p.punten);
    for (const i of [0, 2] as const) for (const d of [Math.min(...v.map((q) => q[i])) - kl.min[i], kl.max[i] - Math.max(...v.map((q) => q[i]))]) expect(d).toBeCloseTo(2, 0);
  });
  it("een vel met één vouwlijn (de ladeplank; de zijwand van de Kubus): die ligt op de rand", () => {
    expect(nl(stap(geval("modulair-ladekastje"), /^legplank.*:/).beelden[1]!)).toMatch(/, vouwlijn op de rand\.$/);
    expect(nl(geval("d3").m.stappen.flatMap((s) => s.beelden).find((b) => b.zin.sleutel === "beeld.velOpPlaat" && b.zin.waarden!.plaat === "BZL")!)).toMatch(/op BZL, vouwlijn op de rand, en wrijf/);
  });
});

describe("V1004 (antwoord 16; O-097-63; HS7): de Engelse namen van vellen", () => {
  // (een code van een plaat, "DZL" of "SK2", is geen woord)
  const woorden = (s: string) => s.split(/[^A-Za-z0-9]+/).filter((w) => !/^[A-Z]+\d*([A-Z]\d*)?[a-z]?$/.test(w)).map((w) => w.toLowerCase()).filter((w) => w.length > 2);
  // elke naam van een vel en een vlak: alle 41 kaarten (de delen van een inzet heten naar hun onderdeel)
  let titels: { kaart: string; naam: string; nl: string; en: string }[] = [];
  beforeAll(() => {
    titels = referentieKaarten().flatMap(({ naam: kaart, o }) => {
      const r = berekenTemplate(o);
      const [n, e] = [tekstenVan("nl", o, r), tekstenVan("en", o, r)];
      return berekenPapier(o, r).flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen.filter((d) => d.uitslag).map((d) => ({ kaart, naam: d.uitslag!.naam, nl: `${uitslagdeelNaam(n, d, true)} ${laagNaam(n, k.laag)}`, en: `${uitslagdeelNaam(e, d, true)} ${laagNaam(e, k.laag)}` }))));
    });
  }, 60000);
  it("elke naam komt uit de taalbestanden (of is de code van een plaat)", () => {
    expect(titels.length).toBeGreaterThan(300);
    const kaal = new Set(titels.filter((x) => !/^[A-Z]{1,3}$/.test(x.naam) && !/^inzet/.test(x.naam) && !(`uitslag.deel.${x.naam}` in enJson)).map((x) => x.naam));
    // ("scharnier binnen" en "strookBuiten" gaan via deelSleutel, V974)
    expect([...kaal].filter((n) => n !== "scharnier binnen")).toEqual([]);
  });
  it("geen Nederlands woord in een Engelse titel", () => {
    // de woorden van alle Nederlandse namen, zonder die ook Engels zijn in deze lijst
    const engels = new Set(Object.entries(enJson).filter(([k]) => /^(uitslag\.deel|uitslag\.laag|vlak|laag|onderdeel)\./.test(k)).flatMap(([, v]) => woorden(v)));
    const nederlands = new Set([...titels.flatMap((x) => woorden(x.nl)), ...Object.keys(nlJson).filter((k) => k.startsWith("uitslag.deel.")).flatMap((k) => woorden(k.slice(13)))].filter((w) => !engels.has(w)));
    expect(["driehoek", "wanden", "zijwand", "kruis", "halve", "kraagvel", "legplank"].filter((w) => !nederlands.has(w))).toEqual([]);
    expect(titels.filter((x) => woorden(x.en).some((w) => nederlands.has(w))).map((x) => `${x.kaart}: ${x.en}`)).toEqual([]);
  });
  it("papier heet nooit 'Board'; het vel van een plaat heet 'Sheet'", () => {
    expect(titels.filter((x) => /\bboard\b/i.test(x.en))).toEqual([]);
    expect(titels.filter((x) => x.naam === "plaat").every((x) => x.en.startsWith("Sheet"))).toBe(true);
  });
});
