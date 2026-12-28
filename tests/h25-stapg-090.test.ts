// Bouwplan 0.9, ronde 0.9.0, stap G (MT57): het herstel van wat de blinde lezer vond (docs/0.9.0/blinde-lezer.md).
// Elk punt (G-1 …) dat de code raakt, heeft hier zijn test. Alleen kaarten met `herzien` veranderen (G22).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { pasCameraToe } from "../src/boxbuilder/kern/instructie/camera";
import { bc35, bc36 } from "../src/boxbuilder/kern/instructie/controle";
import { gebruiktInBeelden, isProefZin, legendaInhoud, PROEF_ZINNEN, stippelPapier, type Beeld, type Beeldmodel, type Vouw } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { matPunt } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg, vouwPlaatsen, type BeeldVerslag } from "../src/boxbuilder/teken/beeld";
import { legendaPagina } from "../src/boxbuilder/teken/legenda";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { herzien } from "../src/boxbuilder/kern/herzien";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { sluiting090 } from "./helpers/composities";

const modellen = new Map<string, Beeldmodel>();
function modelVan(naam: string, camera = true): Beeldmodel {
  const sleutel = `${naam}:${camera}:${herzien({ template: naam as never })}`;
  let m = modellen.get(sleutel);
  if (!m) {
    const kaal = naam === "folie-op-papier" ? { ...voorbeeld("magneetFolie", "nl"), sluiting: sluiting090("folie-papier") } : naam === "o4" || naam === "o1" || naam === "o5" ? nieuwOntwerpVan(naam, "nl", undefined, naam) : voorbeeld(naam as "leeg", "nl");
    const o = vulBekleding(kaal, berekenTemplate(kaal));
    m = maakBeeldmodel(o, berekenTemplate(o), camera ? {} : { camera: false }).model;
    modellen.set(sleutel, m);
  }
  return m;
}
const beelden = (m: Beeldmodel, sleutel: RegExp): Beeld[] => m.stappen.flatMap((s) => s.beelden).filter((b) => sleutel.test(b.zin.sleutel));
const FLAPPEN = /^beeld\.(schotFlappen|steunFlappen|aanslagFlappen|magneetsteunFlappen|flappenPlat|schotFlappenPlat|aanslagFlappenPlat)$/;

describe("G-1 (HT8, V277): de flappen haaks, zoals de schets van STOP 1", () => {
  it("een flappenpaar (een T): elke boog schuift 3,5 mm van het midden, de ene naar de ene kant, de andere naar de andere", () => {
    // twee vouwlijnen langs y, 2 mm uit elkaar (de dikte van de plaat); de flappen beginnen omhoog en gaan naar −x en +x
    const P = (p: readonly number[]) => ({ x: p[0]! + 0.5 * p[1]!, y: -p[2]! + 0.5 * p[1]! });
    const links: Vouw = { van: [0, 0, 0], naar: [0, 40, 0], vanaf: [0, 0, 1], hoek: 90, paneel: [-4, 20, 0] };
    const rechts: Vouw = { ...links, van: [2, 0, 0], naar: [2, 40, 0], hoek: -90, paneel: [6, 20, 0] };
    const l = Math.hypot(20, 20);
    const [a, b] = vouwPlaatsen([links, rechts], P, 1) as [number, number];
    expect(a).toBeCloseTo(0.5 - 3.5 / l, 9);
    expect(b).toBeCloseTo(0.5 + 3.5 / l, 9);
    // de tweede lijn loopt andersom: de bogen gaan nog steeds uit elkaar
    const om: Vouw = { ...rechts, van: rechts.naar, naar: rechts.van, hoek: 90 };
    const [c, d] = vouwPlaatsen([links, om], P, 1) as [number, number];
    expect(c).toBeCloseTo(0.5 - 3.5 / l, 9);
    expect(d).toBeCloseTo(0.5 - 3.5 / l, 9);
    // een korte lijn (4 mm op papier): geen plaats om te schuiven; de regel van V263 geldt (de tweede heeft alleen haar lijn)
    const kort = (v: Vouw): Vouw => ({ ...v, van: [v.van[0], 0, 0], naar: [v.van[0], 4 / Math.SQRT1_2 / 2, 0] });
    expect(vouwPlaatsen([kort(links), kort(rechts)], P, 1)).toEqual([0.5, null]);
    // twee vouwen van 180° op één plaats (geen T): de oude regel (V263)
    const plat: Vouw = { ...links, hoek: 180 };
    expect(vouwPlaatsen([plat], P, 1)).toEqual([0.5]);
  });

  it("Magneetdoos met pen en lus 4d: het schot is dicht en heeft zijn code; de maat 8 staat op één flap; 4 vouwen", () => {
    const [b] = beelden(modelVan("magneetPen"), FLAPPEN);
    expect(b).toBeDefined();
    const schot = b!.delen.filter((d) => d.blok.materiaal === "karton");
    expect(schot.map((d) => d.blok.code)).toEqual(["SK"]);
    expect(schot.every((d) => !d.geest)).toBe(true);
    expect(b!.dicht).toContain(schot[0]!.blok.id);
    expect(b!.codeNaast).toContain("SK");
    // het vel op de plaat is ook dicht; alleen de flappen in hun beginstand zijn doorzichtig
    expect(b!.papier.filter((p) => p.geest).every((p) => p.id.endsWith(":voor"))).toBe(true);
    const flap = b!.maten.filter((x) => x.naam === "flap");
    expect(flap).toHaveLength(1);
    expect(flap[0]!.waarde).toBeCloseTo(8, 3);
    expect(b!.vouwen).toHaveLength(4);
    expect(b!.pijlen.filter((p) => p.soort === "boog")).toHaveLength(0);
  });

  it("een kaart buiten de lijst HERZIEN houdt haar beeld: geen `dicht`, geen maat op de flap; o1 (de doos met schotten) staat sinds stap C2 in de lijst", () => {
    const kaal = nieuwOntwerpVan("o1", "nl", undefined, "o1");
    const o = vulBekleding(kaal, berekenTemplate(kaal));
    const maakM = () => maakBeeldmodel(o, berekenTemplate(o), {}).model;
    const lijst = beelden(zonderHerzien("o1", maakM), FLAPPEN);
    expect(lijst.length).toBeGreaterThan(0);
    for (const b of beelden(maakM(), FLAPPEN)) expect([b.dicht !== undefined, b.maten.some((x) => x.naam === "flap")]).toEqual([true, true]);
    for (const b of lijst) {
      expect(b.dicht).toBeUndefined();
      expect(b.maten.some((x) => x.naam === "flap")).toBe(false);
    }
  });
});

describe("G-2 (V278): een plaat met een vorm houdt die vorm als zij plat ligt", () => {
  it("Doos met luikjes met magneet, aanslag bekleden: AS1 is een T van 56 × 25, 2 dik; het vel ligt plat en de aanslag komt erop", () => {
    const m = modelVan("luikjesMagneet", false);
    const s = m.stappen.find((x) => x.id.startsWith("aanslag."))!;
    const as1 = s.beelden[0]!.delen.find((d) => d.blok.code === "AS1")!.blok;
    expect([0, 1, 2].map((i) => as1.max[i]! - as1.min[i]!)).toEqual([56, 2, 25]);
    expect(as1.prisma?.as).toBe(1);
    // de vorm ligt binnen de maten van de plaat (was: het prisma in de assen van de doos, 25 dik getekend)
    const xs = as1.prisma!.punten.map((p) => p[0]);
    const zs = as1.prisma!.punten.map((p) => p[1]);
    expect([Math.min(...xs), Math.max(...xs)]).toEqual([as1.min[0], as1.max[0]]);
    expect([Math.min(...zs), Math.max(...zs)]).toEqual([as1.min[2], as1.max[2]]);
    expect(as1.prisma!.punten).toHaveLength(8);
    // het recept van een schot: plat op het vel, over de bovenrand, de flappen haaks
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.velLijm", "beeld.plaatOpVel", "beeld.vouwOverRand", "beeld.aanslagFlappen"]);
  });
  it("HS18: de strook van de T ligt op z = 0 (de kale rand); het gevouwen vel ligt overal op het karton van de T", () => {
    const m = modelVan("luikjesMagneet", false);
    const s = m.stappen.find((x) => x.id.startsWith("aanslag."))!;
    const c = s.beelden.find((b) => b.zin.sleutel === "beeld.vouwOverRand")!;
    const as1 = c.delen.find((d) => d.blok.code === "AS1")!.blok;
    // V820 (0.9.7, stap C2): de plaat ligt bij het vouwen op haar vel, een halve slag om haar lengte in z gedraaid; de vorm draait mee
    const { prisma, matrix } = as1.vorm!;
    expect(prisma!.as).toBe(1);
    const pts = prisma!.punten.map(([x, z]): [number, number] => { const q = matPunt(matrix, [x, as1.vorm!.min[1], z]); return [q[0], q[2]]; });
    const breed = (z: number) => { const xs = pts.filter((q) => Math.abs(q[1] - z) < 1e-6).map((q) => q[0]); return xs.length ? Math.max(...xs) - Math.min(...xs) : 0; };
    // de rand waar de plaat over haar hele lengte loopt (56) ligt op z = 0; het eind van het uitstek (20) op z = 25
    expect([breed(as1.min[2]), breed(as1.max[2])]).toEqual([56, 20]);
    // de T als twee rechthoeken: de strook (x 0 … 56, z 0 … 8) en de kolom van het uitstek (x 18 … 38, z 0 … 25)
    const zs = [...new Set(pts.map((q) => Math.round(q[1] * 1000) / 1000))].sort((p, q) => p - q);
    const xs = [...new Set(pts.map((q) => Math.round(q[0] * 1000) / 1000))].sort((p, q) => p - q);
    expect([xs, zs]).toEqual([[0, 18, 38, 56], [0, 8, 25]]);
    const e = 1e-3;
    const opT = (x: number, z: number) => z >= -e && ((x >= xs[0]! - e && x <= xs[3]! + e && z <= zs[1]! + e) || (x >= xs[1]! - e && x <= xs[2]! + e && z <= zs[2]! + e));
    // elk paneel dat geen flap is (de flappen steken aan de einden uit, SC4) en geen geest van vóór de vouw
    const vel = c.papier.filter((p) => !p.geest && p.rol !== "flap");
    expect(vel.length).toBeGreaterThanOrEqual(6);
    for (const p of vel) for (const q of p.punten) expect(opT(q[0], q[2]), `${p.id} (${q.map((v) => Math.round(v * 10) / 10)})`).toBe(true);
    // in het laatste beeld staat de plaat op haar strook (56 × 2 = 112 mm², BC31): het uitstek wijst omhoog
    const d = s.beelden.at(-1)!;
    const staand = d.delen.find((x) => x.blok.code === "AS1")!.blok;
    expect([0, 1, 2].map((i) => Math.round((staand.max[i]! - staand.min[i]!) * 1000) / 1000)).toEqual([56, 25, 2]);
  });
});

describe("G-3 (PN3, V279): pen en lus op de Magneetdoos", () => {
  const stap = () => modelVan("magneetPen").stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.sluitProef"))!;
  it("de proef heeft het symbool \"controleer\" (BC36) en de namen lus en pen; een niet herziene kaart niet (G22)", () => {
    expect(isProefZin("beeld.sluitProef", true)).toBe(true);
    expect(isProefZin("beeld.sluitProef", false)).toBe(false);
    expect(PROEF_ZINNEN).not.toContain("beeld.sluitProef");
    const e = stap().beelden.find((b) => b.zin.sleutel === "beeld.sluitProef")!;
    expect(e.symbolen[0]?.soort).toBe("controleer");
    expect(e.namen?.map((n) => n.rol)).toEqual(["lus", "pen"]);
    expect(e.namen!.every((n) => n.blokken.length > 0)).toBe(true);
    expect(bc36(modelVan("magneetPen"))).toEqual([]);
    expect((nl as Record<string, string>)["rolkort.pen"]).toBe("pen");
    expect((en as Record<string, string>)["rolkort.pen"]).toBe("peg");
    // o4 heeft pen en lus. Sinds 0.9.7 (stap C2) staat zij in de lijst HERZIEN: haar proef krijgt het symbool en de namen ook
    const nu = modelVan("o4").stappen.flatMap((x) => x.beelden).filter((b) => b.zin.sleutel === "beeld.sluitProef");
    expect(nu.length).toBeGreaterThan(0);
    for (const b of nu) {
      expect(b.symbolen[0]?.soort).toBe("controleer");
      expect(b.namen?.map((n) => n.rol)).toEqual(["lus", "pen"]);
    }
    // een template buiten de lijst: de proef houdt haar beeld (G22)
    const kaal = nieuwOntwerpVan("o4", "nl", undefined, "o4");
    const o = vulBekleding(kaal, berekenTemplate(kaal));
    const oud = zonderHerzien("o4", () => maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model).stappen.flatMap((x) => x.beelden).filter((b) => b.zin.sleutel === "beeld.sluitProef");
    expect(oud.length).toBeGreaterThan(0);
    for (const b of oud) {
      expect(b.symbolen.some((x) => x.soort === "controleer")).toBe(false);
      expect(b.namen).toBeUndefined();
    }
    expect(bc36(modelVan("o4"))).toEqual([]);
  });

  it("het lipje ligt met een lijmdeel van 25 op K4: de lijm staat op de plaat (was: 0,6 × 8 mm op de snijkant); de pen heeft haar naam", () => {
    const d = stap().beelden.find((b) => b.zin.sleutel === "beeld.lipjePen")!;
    expect(d.namen?.map((n) => n.rol)).toEqual(["pen"]);
    const lijmvlak = d.delen.filter((x) => x.blok.id.endsWith("-lijmvlak"));
    expect(lijmvlak).toHaveLength(2);
    for (const x of lijmvlak) expect(Math.max(...[0, 1, 2].map((i) => x.blok.max[i]! - x.blok.min[i]!))).toBeCloseTo(25, 6);
    expect(d.lijm).toHaveLength(2);
    for (const l of d.lijm) {
      const e = [0, 1, 2].map((i) => Math.max(...l.punten!.map((q) => q[i]!)) - Math.min(...l.punten!.map((q) => q[i]!))).sort((a, b) => b - a);
      expect(e[0]! * e[1]!).toBeCloseTo(25 * 8, 3);
    }
    expect(d.maten.filter((x) => x.naam === "lipje").map((x) => x.waarde)).toEqual([24]);
  });
});

describe("G-4 (MF3, V281): de pijl van een strook folie eindigt op haar plaats", () => {
  it.each([["8e, de tweede strook", "beeld.folieKlepPlakken"], ["8b, de eerste strook (tweede lezer)", "beeld.folieLijmenPlakken"]])("Magneetdoos met magneetfolie op het papier %s: de punt van de pijl ligt op de eindstand van de strook", (_naam, sleutel) => {
    const b = modelVan("folie-op-papier", false).stappen.flatMap((x) => x.beelden).find((x) => x.zin.sleutel === sleutel)!;
    expect(b.pijlen).toHaveLength(1);
    const p = b.pijlen[0]!;
    expect(p.vast).toBe("eind");
    const r = b.beweging!.richting;
    // langs de richting van de beweging ligt de punt op de hoogte van het eind (binnen de dikte van de strook)
    const langs = [0, 1, 2].reduce((t, i) => t + (p.naar[i]! - b.beweging!.eind[i]!) * r[i]!, 0);
    expect(Math.abs(langs)).toBeLessThan(1);
    // en de pijl wijst in de richting van de beweging
    expect([0, 1, 2].reduce((t, i) => t + (p.naar[i]! - p.van[i]!) * r[i]!, 0)).toBeGreaterThan(0);
  });
});

describe("G-5 (HT3, V280): de lijn van een naam begint aan de rand van de tekst", () => {
  const tk = teksten("nl");
  function verslagen(herzien: boolean) {
    const m: Beeldmodel = structuredClone(modelVan("folie-op-papier", false));
    m.stappen = m.stappen.filter((s) => s.beelden.some((b) => b.zin.sleutel === "beeld.foliePlakken" || b.zin.sleutel === "beeld.folieKlepPlakken"));
    pasCameraToe(m);
    return kadersVanStap(m.stappen[0]!).map(({ beeld, kader }) => {
      const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
      const svg = beeldSvg(beeld, { ...tekenInstelling(m, tk, kader), herzien, verslag });
      return { verslag, svg };
    });
  }
  const namen = (v: { verslag: BeeldVerslag }[]) => v.flatMap((x) => x.verslag.teksten).filter((x) => x.soort === "naam" && x.lijn);
  const inVak = (p: { x: number; y: number }, k: { x0: number; x1: number; y0: number; y1: number }) => p.x > k.x0 && p.x < k.x1 && p.y > k.y0 && p.y < k.y1;
  it("\"strook folie\" en \"tweede strook\": het begin van de lijn ligt buiten het vak van de tekst; zonder `herzien` in het midden (G22)", () => {
    const nieuw = namen(verslagen(true));
    expect(nieuw.map((x) => x.tekst)).toEqual(expect.arrayContaining(["strook folie", "tweede strook"]));
    for (const x of nieuw) expect(inVak(x.lijn![0], x.vak), x.tekst).toBe(false);
    const oud = namen(verslagen(false));
    expect(oud.length).toBeGreaterThan(0);
    for (const x of oud) expect(inVak(x.lijn![0], x.vak), x.tekst).toBe(true);
  });
});

describe("G-6 (HS28, V282): het nummer van de volgorde staat in de legenda, ook als het aan een vouwsymbool staat", () => {
  it("Magneetdoos met pen en lus: een beeld met genummerde vouwen; de legenda heeft de regel \"Volgorde van de pijlen\"", () => {
    const m = modelVan("magneetPen");
    const metNummer = m.stappen.flatMap((s) => s.beelden).filter((b) => b.vouwen?.some((v) => v.nummer !== undefined));
    expect(metNummer.length).toBeGreaterThan(0);
    // (geen pijl heeft nog een nummer: tot stap G viel de regel daardoor uit de legenda)
    expect(m.stappen.some((s) => s.beelden.some((b) => b.pijlen.some((p) => p.nummer !== undefined)))).toBe(false);
    const svg = legendaPagina(m, teksten("nl") as never, [], "voet");
    expect(svg).toContain("data-legenda-nummer");
    expect(svg).toContain(nl["legenda.nummer"]);
    // zonder nummers geen regel (HS21: alleen wat de handleiding gebruikt)
    const zonder = { ...m, stappen: m.stappen.map((s) => ({ ...s, beelden: s.beelden.map((b) => ({ ...b, vouwen: b.vouwen?.map(({ nummer: _n, ...v }) => v) })) })) };
    expect(legendaPagina(zonder as never, teksten("nl") as never, [], "voet")).not.toContain("data-legenda-nummer");
  });
  it("paginacontrole (stap H): met twaalf regels symbolen staan zij ten minste 6 mm uit elkaar (Doos met luikjes met magneet)", () => {
    // (was 4,9 mm: de regel van V282 erbij maakte er twaalf; de zin over de tafel sloot zonder wit aan)
    const svg = legendaPagina(modelVan("luikjesMagneet"), teksten("nl") as never, [], "voet");
    const yVan = (tekst: string) => Number(new RegExp(`<text x="[^"]+" y="([^"]+)"[^>]*>${tekst.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}<`).exec(svg)![1]);
    const eerste = yVan(nl["symbool.lijm"]);
    const laatste = yVan(nl["legenda.nummer"]);
    expect((laatste - eerste) / 11).toBeGreaterThanOrEqual(6);
    expect(laatste).toBeLessThanOrEqual(194);
  });
});

describe("Paginacontrole stap H (HT3, V268, V286): de lijn van een naam eindigt op het dichtstbijzijnde stuk van het deel", () => {
  const tk = teksten("nl");
  function naamlijnen(herzien: boolean) {
    const m: Beeldmodel = structuredClone(modelVan("luikjesMagneet", false));
    m.stappen = m.stappen.filter((s) => s.beelden.some((b) => b.zin.sleutel === "beeld.steunFlappen")).slice(0, 1);
    pasCameraToe(m);
    return kadersVanStap(m.stappen[0]!)
      .filter(({ beeld }) => beeld.zin.sleutel === "beeld.steunFlappen")
      .flatMap(({ beeld, kader }) => {
        const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
        beeldSvg(beeld, { ...tekenInstelling(m, tk, kader), herzien, verslag });
        return verslag.teksten.filter((x) => x.soort === "naam" && x.lijn).map((x) => ({ ...x, codes: verslag.teksten.filter((c) => c.soort === "code") }));
      });
  }
  const lengte = (l: readonly [{ x: number; y: number }, { x: number; y: number }]) => Math.hypot(l[1].x - l[0].x, l[1].y - l[0].y);
  it("Doos met luikjes met magneet 23d: de lijn van P7 gaat naar de flap naast de tekst (< 8 mm), niet over de plaat naar de verste flap", () => {
    const nieuw = naamlijnen(true);
    expect(nieuw.map((x) => x.tekst)).toEqual(["P7, P8"]); // V896: alle vellen bij "× 2"
    expect(lengte(nieuw[0]!.lijn!)).toBeLessThan(8);
    // de lijn eindigt op het vel zelf (HS26)
    expect(nieuw[0]!.eindDelen!.some((d) => nieuw[0]!.eigenDelen!.includes(d))).toBe(true);
    // zij loopt niet onder de code van de plaat door (binnen 3 mm van het vak van ST1)
    const [a, e] = nieuw[0]!.lijn!;
    for (const c of nieuw[0]!.codes)
      for (const f of [0, 0.25, 0.5, 0.75, 1]) {
        const p = { x: a.x + (e.x - a.x) * f, y: a.y + (e.y - a.y) * f };
        expect(p.x > c.vak.x0 - 3 && p.x < c.vak.x1 + 3 && p.y > c.vak.y0 - 3 && p.y < c.vak.y1 + 3, c.tekst).toBe(false);
      }
    // G22: zonder `herzien` het oude eindpunt (het grootste stuk)
    const oud = naamlijnen(false);
    expect(oud.map((x) => x.tekst)).toEqual(["P7, P8"]); // V896: alle vellen bij "× 2"
    expect(lengte(oud[0]!.lijn!)).toBeGreaterThan(20);
  });
});

describe("Stap I (HT8, V287; besluit 1 van STOP 3): de inzet \"van boven\" bij flappen haaks", () => {
  function inzetBeelden(naam: string, taal: "nl" | "en" = "nl", herzien = true) {
    const m: Beeldmodel = structuredClone(modelVan(naam, false));
    m.stappen = m.stappen.filter((s) => s.beelden.some((b) => FLAPPEN.test(b.zin.sleutel))).slice(0, 1);
    pasCameraToe(m);
    const tk = teksten(taal);
    return kadersVanStap(m.stappen[0]!)
      .filter(({ beeld }) => FLAPPEN.test(beeld.zin.sleutel))
      .map(({ beeld, kader }) => ({ beeld, svg: beeldSvg(beeld, { ...tekenInstelling(m, tk, kader), herzien }) }));
  }
  const getallen = (d: string) => [...d.matchAll(/-?\d+(?:\.\d+)?/g)].map((x) => Number(x[0]));
  const lijnen = (svg: string, kenmerk: string) => [...svg.matchAll(new RegExp(`<path d="M([^"]+)"[^>]*${kenmerk}="1"`, "g"))].map((x) => getallen(x[1]!)).map(([x0, y0, x1, y1]) => ({ x0: x0!, y0: y0!, x1: x1!, y1: y1! }));

  it("het model: een plaat die op haar rand staat, heeft de inzet; een kaart buiten de lijst HERZIEN niet", () => {
    for (const naam of ["magneetPen", "luikjesMagneet"]) {
      const bs = beelden(modelVan(naam), FLAPPEN);
      expect(bs.length, naam).toBeGreaterThan(0);
      for (const b of bs) {
        // de vouwlijnen staan rechtop als de plaat staat: dan de inzet, met de cirkel van de loep
        const rechtop = b.vouwen!.some((v) => Math.abs(v.naar[1] - v.van[1]) > 0.99 * Math.hypot(v.naar[0] - v.van[0], v.naar[1] - v.van[1], v.naar[2] - v.van[2]));
        expect(b.inzet, `${naam} ${b.id}`).toBe(rechtop && /Flappen$/.test(b.zin.sleutel) ? "vanBoven" : undefined);
        if (b.inzet) expect(b.loep, `${naam} ${b.id}`).toBeDefined();
      }
      expect(bs.some((b) => b.inzet === "vanBoven"), naam).toBe(true);
    }
    expect(beelden(zonderHerzien("o1", () => modelVan("o1")), FLAPPEN).some((b) => b.inzet)).toBe(false);
    expect(beelden(modelVan("o1"), FLAPPEN).some((b) => b.inzet)).toBe(true);
  });

  it("Doos met luikjes met magneet 23d: de plaat als balk, twee flappen (begin gestreept, eind haaks, uit elkaar), twee kwartbogen, de maat 8, \"van boven\"", () => {
    const [x] = inzetBeelden("luikjesMagneet");
    expect(x!.beeld.inzet).toBe("vanBoven");
    const svg = x!.svg;
    expect(svg).toContain('data-inzet="vanBoven"');
    expect(svg).toContain(`>${nl["rolkort.vanBoven"]}</text>`);
    // geen vergroting onder de cirkel: het is geen loep
    expect(svg).not.toMatch(/data-loep="\d+:1"/);
    const inzet = svg.slice(svg.indexOf('data-inzet="vanBoven"'));
    expect((inzet.match(/data-inzet-plaat="1"/g) ?? []).length).toBeGreaterThan(0);
    const begin = lijnen(inzet, "data-inzet-begin");
    const eind = lijnen(inzet, "data-inzet-eind");
    expect(begin).toHaveLength(2);
    expect(eind).toHaveLength(2);
    expect((inzet.match(/data-inzet-boog="1"/g) ?? []).length).toBe(2);
    // de plaat ligt vlak op papier: de beginstand in haar verlengde (horizontaal), de eindstand haaks (verticaal), 9 mm
    for (const l of begin) {
      expect(Math.abs(l.y1 - l.y0)).toBeLessThan(0.01);
      expect(Math.abs(l.x1 - l.x0)).toBeCloseTo(9, 1);
    }
    for (const l of eind) {
      expect(Math.abs(l.x1 - l.x0)).toBeLessThan(0.01);
      expect(Math.abs(l.y1 - l.y0)).toBeCloseTo(9, 1);
    }
    // de twee flappen gaan uit elkaar: de ene omhoog, de andere omlaag; zij beginnen de dikte van de plaat uit elkaar
    expect(Math.sign(eind[0]!.y1 - eind[0]!.y0)).toBe(-Math.sign(eind[1]!.y1 - eind[1]!.y0));
    const boven = eind.find((l) => l.y1 < l.y0)!;
    const onder = eind.find((l) => l.y1 > l.y0)!;
    expect(boven.y0).toBeLessThan(onder.y0);
    // de maat van de flap staat in de inzet, niet in het beeld
    expect(inzet).toMatch(/data-maat="flap"[\s\S]*>8<\/text>/);
    expect(svg.slice(0, svg.indexOf('data-inzet="vanBoven"'))).not.toContain('data-maat="flap"');
    // in het beeld zelf houdt elke vouw alleen haar lijn
    const hoofd = svg.slice(0, svg.indexOf('data-loep="inzet"'));
    const vouwen = [...hoofd.matchAll(/<g data-vouw="90"([^>]*)>/g)];
    expect(vouwen.length).toBe(x!.beeld.vouwen!.length);
    for (const v of vouwen) expect(v[1]).toContain('data-zonder-boog="1"');
  });

  it("links en rechts zijn gelijk aan het beeld: de balk ligt aan de kant van de plaat", () => {
    for (const naam of ["luikjesMagneet", "magneetPen"]) {
      const [x] = inzetBeelden(naam);
      const svg = x!.svg;
      // het beeld: het cirkeltje van de loep (het eind met de flappen) tegenover het midden van de codes van de plaat
      const doel = /data-loep="inzet"[^>]*><circle cx="([\d.-]+)"/.exec(svg)!;
      const code = /<text data-code="[^"]+" x="([\d.-]+)"/.exec(svg)!;
      const plaatRechts = Number(code[1]) > Number(doel[1]);
      // V287 f: het cirkeltje staat op het eind bij de inzet (rechts): de plaat ligt links ervan
      expect(plaatRechts, naam).toBe(false);
      const groot = [...svg.slice(svg.indexOf('data-loep="inzet"')).matchAll(/<circle cx="([\d.-]+)" cy="[\d.-]+" r="([\d.-]+)"/g)].find((x) => Number(x[2]) > 10)!;
      expect(Number(doel[1]), naam).toBeLessThan(Number(groot[1]) - Number(groot[2]));
      const inzet = svg.slice(svg.indexOf('data-inzet="vanBoven"'));
      const balk = getallen(/<path d="([^"]+)"[^>]*data-inzet-plaat="1"/.exec(inzet)![1]!);
      const xs = balk.filter((_, i) => i % 2 === 0);
      const draai = lijnen(inzet, "data-inzet-eind")[0]!.x0;
      expect((Math.min(...xs) + Math.max(...xs)) / 2 > draai, naam).toBe(plaatRechts);
    }
  });

  it("Engels: \"from above\"; zonder `herzien` geen inzet in de tekening van een oude kaart", () => {
    const [en0] = inzetBeelden("magneetPen", "en");
    expect(en0!.svg).toContain(`>${en["rolkort.vanBoven"]}</text>`);
    expect(en0!.svg).not.toContain(nl["rolkort.vanBoven"]);
    const oud = zonderHerzien("o1", () => inzetBeelden("o1", "nl", false));
    expect(oud.length).toBeGreaterThan(0);
    for (const o of oud) expect(o.svg).not.toContain("data-inzet");
  });

  it("de legenda legt de inzet uit als de handleiding haar gebruikt (HS21), in ten hoogste vijf regels bij de loep", () => {
    const met = legendaPagina(modelVan("luikjesMagneet"), teksten("nl") as never, [], "voet");
    expect(legendaInhoud(modelVan("luikjesMagneet")).inzet).toBe(true);
    expect((met.match(/data-legenda-inzet="1"/g) ?? []).length).toBeGreaterThan(0);
    expect((met.match(/data-legenda-inzet="1"/g) ?? []).length).toBeLessThanOrEqual(3);
    expect(met.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).toContain("Gestreept: de flap vóór het");
    // een handleiding zonder flappen haaks: geen regel
    expect(legendaInhoud(modelVan("o5")).inzet).toBe(false);
    expect(legendaPagina(modelVan("o5"), teksten("nl") as never, [], "voet")).not.toContain("data-legenda-inzet");
    expect(legendaInhoud(modelVan("o1")).inzet).toBe(true);
    expect(Object.keys(en)).toContain("legenda.inzet");
  });
});

describe("V288 (stap I; besluit van de gebruiker na STOP 3: \"regels in legenda\"): gestippeld papier en magneetfolie in de legenda", () => {
  it("een kaart met papier met stippen (BT3) heeft het staal \"stippen\" direct na papier, met het patroon en de tekst", () => {
    const m = modelVan("luikjesMagneet");
    expect(stippelPapier(m)?.toLowerCase()).toBe("#e8dcc8");
    expect(legendaInhoud(m).stalen).toEqual(["karton", "papier", "stippen", "linnen"]);
    expect(bc35(m)).toEqual([]);
    const svg = legendaPagina(m, teksten("nl") as never, [], "voet");
    const tekst = [...svg.matchAll(/data-legenda-staal="stippen">([^<]*)</g)].map((x) => x[1]).join(" ");
    expect(tekst).toBe(nl["legenda.stippen"]);
    expect(nl["legenda.stippen"]).toBe("Gestippeld: papier met bijna de kleur van karton");
    expect(en["legenda.stippen"]).toBe("Dotted: paper almost the colour of board");
  });

  it("de Magneetdoos met magneetfolie heeft het staal \"magneetfolie\" (de donkere strook met het merk) als laatste; een andere kaart niet", () => {
    const m = modelVan("magneetFolie");
    expect(gebruiktInBeelden(m).stalen).toContain("magneetfolie");
    expect(legendaInhoud(m).stalen).toEqual(["karton", "papier", "stippen", "linnen", "magneetfolie"]);
    expect(bc35(m)).toEqual([]);
    const svg = legendaPagina(m, teksten("nl") as never, [], "voet");
    expect([...svg.matchAll(/data-legenda-staal="magneetfolie">([^<]*)</g)].map((x) => x[1]).join(" ")).toBe(nl["legenda.magneetfolie"]);
    // de strook in de kleur van de beelden (MF3: #4a4541) en het merk (#ffe066)
    expect(svg.toLowerCase()).toContain("#4a4541");
    expect(svg.toLowerCase()).toContain("#ffe066");
    expect(legendaInhoud(modelVan("magneetPen")).stalen).not.toContain("magneetfolie");
    expect(en["legenda.magneetfolie"]).toBe("Magnetic sheet: the dark strip; yellow: the mark");
  });

  it("een kaart buiten de lijst HERZIEN houdt haar legenda (geen stippen, ook als haar papier stippen heeft)", () => zonderHerzien("o1", () => {
    const m = modelVan("o1");
    expect(m.patroon.length).toBeGreaterThan(0);
    expect(stippelPapier(m)).toBeUndefined();
    expect(legendaInhoud(m).stalen).toEqual(["karton", "papier", "linnen"]);
    expect(legendaPagina(m, teksten("nl") as never, [], "voet")).not.toContain("data-legenda-staal");
  }));
});
