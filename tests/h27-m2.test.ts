// Bouwplan 0.8.6, stap M2 (STOP 3, besluit gebruiker: "Stap M2, dan N"): de kleine beeldpunten die naar stap M
// verschoven waren: V43 (blinde lezer D-2, D-3, D-4, D-7), V58 (E-1), V77 (de klep in het lijmbeeld, een rechte pijl in
// 14c), V81 (F-5, F-6, F-8) en J-4 (de flappen haaks). Beelden zonder camera (snel).
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { maakBeeldmodel } from "./helpers/eens";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { kijkNaar, neemSnedeOver } from "../src/boxbuilder/kern/instructie/camera";
import { wandMaat } from "../src/boxbuilder/kern/instructie/samenvoegen";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { bc22 } from "../src/boxbuilder/kern/instructie/controle";

/** Eén keer rekenen, bij het eerste gebruik. */
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
const model = (naam: string) =>
  eens(() => {
    const o = vulBekleding(voorbeeld(naam as never));
    return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
  });
const theedoos = model("theedoos");
const luikjes = model("luikjes");
const beelden = (m: ReturnType<typeof theedoos>, stap: RegExp): Beeld[] => m.stappen.find((s) => stap.test(s.id))?.beelden ?? [];
const blok = (b: Beeld, id: string) => b.delen.find((d) => d.blok.id === id)?.blok;

describe("V81, F-5: het lipje steekt in het lijmbeeld recht uit, met de maten 15 gelijmd en 15 uit", () => {
  // H27, GP2: "Lijm 15 mm midden op de rand; 15 mm steekt uit" (beeld.lipjeLijm). Blinde lezer F-5: hoe ver steekt het
  // lipje uit? De maat "15 uit" in het beeld. Beide maten liggen loodrecht op de rand (niet langs de rand: de breedte
  // van het lipje is ook 15).
  for (const [naam, m, stap, plaat] of [
    ["theedoos", theedoos, /^dekseltje\.lipje$/, "DS1a"],
    ["luikjes (klep)", luikjes, /^klep\.lipje$/, "KL1a"],
  ] as const) {
    it(`${naam}: twee maten van 15 (l en v) op één lijn loodrecht op de rand`, () => {
      const b = beelden(m(), stap).find((x) => x.zin.sleutel === "beeld.lipjeLijm");
      const l = b!.maten.find((x) => x.naam === "l")!;
      const v = b!.maten.find((x) => x.naam === "v")!;
      expect(l.waarde).toBe(15);
      expect(v?.waarde).toBe(15);
      const onder = blok(b!, `lipje.${plaat}.onder`)!;
      const p = blok(b!, plaat)!;
      // de as loodrecht op de rand: daar raakt het gelijmde deel de rand van de plaat
      const as = [0, 1, 2].find((i) => Math.abs(onder.max[i]! - onder.min[i]! - 15) < 1e-6 && (Math.abs(onder.max[i]! - p.max[i]!) < 1e-6 || Math.abs(onder.min[i]! - p.min[i]!) < 1e-6))!;
      for (const mt of [l, v]) for (const i of [0, 1, 2].filter((k) => k !== as)) expect(mt.van[i]).toBeCloseTo(mt.naar[i]!, 6);
      // het vrije eind ligt buiten de plaat: de maat v begint op de rand en loopt naar buiten
      const rand = [p.min[as]!, p.max[as]!].find((r) => Math.abs(r - v.van[as]!) < 1e-6 || Math.abs(r - v.naar[as]!) < 1e-6);
      expect(rand).toBeDefined();
      const buiten = [v.van[as]!, v.naar[as]!].find((x) => Math.abs(x - rand!) > 1e-6)!;
      expect(buiten < p.min[as]! - 14.9 || buiten > p.max[as]! + 14.9).toBe(true);
    });
    it(`${naam}: het vrije eind is een actiedeel buiten de plaat, in het vlak van het gelijmde deel`, () => {
      const b = beelden(m(), stap).find((x) => x.zin.sleutel === "beeld.lipjeLijm");
      const vrij = blok(b!, `lipje.${plaat}.vrij`)!;
      const onder = blok(b!, `lipje.${plaat}.onder`)!;
      expect(b!.delen.find((d) => d.blok.id === vrij.id)?.rol).toBe("actie");
      const dun = [0, 1, 2].find((i) => onder.max[i]! - onder.min[i]! < 1)!;
      expect(vrij.min[dun]).toBeCloseTo(onder.min[dun]!, 6);
      expect(vrij.max[dun]).toBeCloseTo(onder.max[dun]!, 6);
      // dicht (om de rand en op de bovenzijde) is het pas als het dekseltje of de klep dicht is: niet in dit beeld
      expect(blok(b!, `lipje.${plaat}.boven`)).toBeUndefined();
    });
  }
});

describe("V81, F-6: het vaknummer bij elk dekseltje", () => {
  // Blinde lezer F-6 (Theedoos 16a): de nummers 1, 2, 3 staan niet bij de dekseltjes. HM6: elk dekseltje heeft zijn
  // eigen doelvak met zijn nummer.
  it("Theedoos 16a: drie doelvakken, met de nummers 1, 2 en 3", () => {
    const [b] = beelden(theedoos(), /^samen\.dekseltjePassen\./);
    const vakken = [b!.vak, ...(b!.vakken ?? [])].filter((x) => x !== undefined);
    expect(vakken.map((x) => x!.nummer)).toEqual(["1", "2", "3"]);
  });
  it("de doelvakken liggen elk onder hun eigen dekseltje (niet over elkaar)", () => {
    const [b] = beelden(theedoos(), /^samen\.dekseltjePassen\./);
    const vakken = [b!.vak!, ...(b!.vakken ?? [])];
    const x = vakken.map((v) => [Math.min(...v.punten.map((q) => q[0])), Math.max(...v.punten.map((q) => q[0])), Math.min(...v.punten.map((q) => q[2])), Math.max(...v.punten.map((q) => q[2]))]);
    for (let i = 0; i < x.length; i++)
      for (let j = i + 1; j < x.length; j++) {
        const [a, c] = [x[i]!, x[j]!];
        const overlap = Math.min(a[1]!, c[1]!) - Math.max(a[0]!, c[0]!) > 1 && Math.min(a[3]!, c[3]!) - Math.max(a[2]!, c[2]!) > 1;
        expect(overlap).toBe(false);
      }
  });
  it("het vaknummer staat niet onder een pijl (16a: de pijl van het tweede dekseltje eindigt midden in vak 2)", () => {
    const m = theedoos();
    const [b] = beelden(m, /^samen\.dekseltjePassen\./);
    const svg = beeldSvg(b!, { ...tekenInstelling(m, teksten("nl"), { x: 0, y: 0, b: 100, h: 80 }), letter: false });
    const nummers = [...svg.matchAll(/<text data-vaknummer="1" x="([-\d.]+)" y="([-\d.]+)" font-family="sans-serif" font-size="([\d.]+)"/g)].map((r) => ({ x: +r[1]!, y: +r[2]! - 0.35 * +r[3]! }));
    expect(nummers).toHaveLength(3);
    const lijnen = [...svg.matchAll(/<g data-pijl="recht"><path d="M([-\d.]+) ([-\d.]+) L([-\d.]+) ([-\d.]+)"/g)].map((r) => r.slice(1, 5).map(Number) as [number, number, number, number]);
    expect(lijnen.length).toBeGreaterThan(0);
    const afstand = (c: { x: number; y: number }, [x0, y0, x1, y1]: [number, number, number, number]) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      const t = Math.max(0, Math.min(1, ((c.x - x0) * dx + (c.y - y0) * dy) / (dx * dx + dy * dy || 1)));
      return Math.hypot(c.x - x0 - t * dx, c.y - y0 - t * dy);
    };
    for (const c of nummers) for (const l of lijnen) expect(afstand(c, l)).toBeGreaterThan(2.5);
  });
});

describe("V81, F-8: de naam \"lipje\" in het eerste beeld waarin het af is", () => {
  // Blinde lezer F-8 (klep 14a–14c): het vierkantje op KL1 (het lipje op de bovenkant) heeft geen naam. Het lipje is af
  // als ook de onderzijde bekleed is: de eerste samenvoeging daarna noemt het, zoals BT13 (op of naast het deel).
  for (const [naam, m, stap, plaat] of [
    ["theedoos", theedoos, /^samen\.dekseltjePassen\./, "DS1"],
    ["luikjes (klep)", luikjes, /^samen\.klepPlaatsen\./, "KL1"],
  ] as const) {
    it(`${naam}: het eerste beeld van de samenvoeging noemt het lipje, de volgende niet`, () => {
      const [eerste, ...verder] = beelden(m(), stap);
      const n = eerste!.namen?.find((x) => x.rol === "lipje");
      expect(n?.blokken.some((id) => id.startsWith(`lipje.${plaat}`))).toBe(true);
      for (const b of verder) expect(b.namen ?? []).toEqual([]);
      const svg = beeldSvg(eerste!, { ...tekenInstelling(m(), teksten("nl"), { x: 0, y: 0, b: 100, h: 80 }), letter: false });
      expect(svg).toContain('data-naam="lipje"');
      const en = beeldSvg(eerste!, { ...tekenInstelling(m(), teksten("en"), { x: 0, y: 0, b: 100, h: 80 }), letter: false });
      expect(en).toContain('data-naam="tab"');
    });
  }
  it("in het lijmbeeld van het lipje zelf geen tweede naam (BT13 noemt het al)", () => {
    for (const b of beelden(theedoos(), /^dekseltje\.lipje$/)) expect(b.namen).toBeUndefined();
  });
});

describe("V77: klep plaatsen: 14a in de stand van 14b (van achteren gezien), 14c een rechte pijl naar de wand", () => {
  // H27, KP4, V77 (besluit na stap F, in stap M2): het lijmbeeld toont de klep naast de doos in dezelfde stand als het
  // plaatsbeeld (geen halve slag: dat leek een kwart slag); de rug met de lijm is dan van achteren te zien (KH4a). Bij
  // aandrukken een rechte pijl op de hoogte van de scharniersteun naar de wand, in plaats van de wrijfpijl boven.
  const klep = () => beelden(luikjes(), /^samen\.klepPlaatsen\./);
  it("14a: de lijm op de rug van KS1a aan de kant van de wand (−z, zoals in 14b); het beeld kijkt van achteren als dat moet", () => {
    const [lijmen, plaats] = klep();
    const ks = blok(lijmen!, "KS1a")!;
    const z = lijmen!.lijm[0]!.punten!.map((q) => q[2]);
    expect(z[0]).toBeCloseTo(ks.min[2], 9);
    const ks2 = blok(plaats!, "KS1a")!;
    // dezelfde stand: dezelfde maten in x, y en z (alleen opzij geschoven)
    for (const i of [0, 1, 2]) expect(ks.max[i]! - ks.min[i]!).toBeCloseTo(ks2.max[i]! - ks2.min[i]!, 9);
    const kl = blok(lijmen!, "KL1a")!;
    const kl2 = blok(plaats!, "KL1a")!;
    // de klep ligt aan dezelfde kant van de scharniersteun als in 14b (geen halve slag)
    expect(Math.sign((kl.min[2] + kl.max[2]) / 2 - (ks.min[2] + ks.max[2]) / 2)).toBe(Math.sign((kl2.min[2] + kl2.max[2]) / 2 - (ks2.min[2] + ks2.max[2]) / 2));
    expect(lijmen!.vanBinnen).toBe(true);
    // van achteren gezien: het beeld kijkt op de rug (de buitenkant van KS1a, −z); de camera klapt om (D-3, kijkNaar)
    expect(lijmen!.kijkOp).toEqual([0, 0, -1]);
    expect(kijkNaar("boven-voor-rechts", lijmen!.kijkOp!)).toContain("achter");
  });
  it("14c: één rechte pijl, op de hoogte van KS1a, naar de wand (−z), met de punt op KS1a; geen zigzag", () => {
    const aan = klep().find((b) => b.soort === "aandrukken")!;
    const ks = blok(aan, "KS1a")!;
    expect(aan.pijlen.filter((p) => p.soort === "zigzag")).toEqual([]);
    const recht = aan.pijlen.filter((p) => p.soort === "recht");
    expect(recht).toHaveLength(1);
    const [p] = recht;
    for (const q of [p!.van, p!.naar]) {
      expect(q[1]).toBeGreaterThan(ks.min[1]!);
      expect(q[1]).toBeLessThan(ks.max[1]!);
    }
    expect(p!.naar[2]).toBeLessThan(p!.van[2]!);
    expect(p!.naar[2]).toBeCloseTo(ks.max[2]!, 6);
    expect(p!.naar[0]).toBeGreaterThan(ks.min[0]!);
    expect(p!.naar[0]).toBeLessThan(ks.max[0]!);
  });
});

describe("J-4, HT8: de flappen haaks naar buiten: het vouwsymbool met een kwartboog, geen losse pijl", () => {
  // H12.9, MR2, DT5 (blinde lezer 0.8.5 punt 3, blinde lezer J-4): "Vouw de flappen haaks naar buiten". De boogpijlen
  // om de kopse kant lazen als "om de kopse kant vouwen"; stap M2 (0.8.5) gaf per flap een rechte pijl naar buiten.
  // H25.13, HT8 (bouwplan 0.9, ronde 0.9.0; V243; akkoord bij STOP 1): de blinde lezer las ook de rechte pijlen verkeerd
  // ("glad trekken", F-1). De beelden "flappen haaks" hebben nu het vouwsymbool van VT1 met een kwartboog per vouwlijn;
  // de rechte pijlen en het symbool "aandrukken" vervallen. De boog wijst van het karton af (naar buiten).
  const afstand = (q: readonly number[], b: { min: readonly number[]; max: readonly number[] }) =>
    Math.hypot(...[0, 1, 2].map((i) => Math.max(b.min[i]! - q[i]!, 0, q[i]! - b.max[i]!)));
  for (const deel of ["schotten.", "aanslag."]) {
    it(`luikjes, ${deel}: per vouwlijn een kwartboog die van het karton af wijst; geen rechte pijl, geen boogpijl`, () => {
      const b = luikjes().stappen.filter((s) => s.id.startsWith(deel)).flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.schotFlappen")!;
      expect(b.pijlen.filter((p) => p.soort === "boog")).toEqual([]);
      expect(b.pijlen.filter((p) => p.soort === "recht")).toEqual([]);
      expect(b.symbolen.map((s) => s.soort)).not.toContain("aandrukken");
      const karton = b.delen.find((d) => d.blok.materiaal === "karton")!.blok;
      const flappen = b.papier.filter((p) => p.actie);
      const vouwen = b.vouwen ?? [];
      expect(vouwen.length).toBeGreaterThan(0);
      expect(vouwen.length).toBeLessThanOrEqual(flappen.length);
      for (const v of vouwen) {
        expect(Math.abs(v.hoek)).toBe(90);
        // de flap eindigt buiten het karton: verder van het karton dan de vouwlijn
        const midden = [0, 1, 2].map((i) => (v.van[i]! + v.naar[i]!) / 2);
        expect(afstand(v.paneel, karton)).toBeGreaterThan(afstand(midden, karton) + 3);
      }
    });
  }
});

/** De Naaidoos met richels (zoals de export van stap D: `naaidoos-richels`). */
const richels = eens(() => {
  const n = pasToe(voorbeeld("naaidoos"), { soort: "dragerSoort", dragerSoort: "richel" }, "0.0.1");
  if ("reden" in n) throw new Error(n.reden);
  const o = vulBekleding(n as Ontwerp);
  return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
});
const richelBeelden = () => richels().stappen.find((s) => s.id.startsWith("samen.richelsPlaatsen."))!.beelden;

describe("V43, D-4: het droogteken bij de lijm (de richel op de mal), niet bij \"mal weg\"", () => {
  // Blinde lezer D-4 (8c, 8f): de lezer wist niet of de mal vóór of na het drogen weg moet. De zin "als de lijm pakt"
  // blijft; het droogteken staat bij het lijmbeeld (8b, 8e).
  it("8b en 8e (lijm) hebben het droogteken; 8c en 8f (mal weg) niet", () => {
    const b = richelBeelden();
    const lijm = b.filter((x) => x.symbolen.some((s) => s.soort === "lijm"));
    const weg = b.filter((x) => x.zin.sleutel === "beeld.malWeg");
    expect(lijm.length).toBeGreaterThan(1);
    expect(weg.length).toBe(lijm.length);
    for (const x of lijm) expect(x.symbolen.map((s) => s.soort)).toContain("drogen");
    for (const x of weg) expect(x.symbolen.map((s) => s.soort)).not.toContain("drogen");
  });
});

describe("V43, D-3: richels tegen de voorwand: de camera kijkt tegen de binnenkant van de wand", () => {
  // Blinde lezer D-3 (8d, 8e): de mal en de maat aan de voorwand lijken op de buitenkant te staan (de wand staat
  // ervoor). Elk beeld van een ronde krijgt de normaal van de binnenkant van haar wand (`kijkOp`); de camera kijkt
  // ertegenaan (voor ↔ achter, links ↔ rechts omgeklapt als de wand van de camera af kijkt).
  it("de beelden van de ronde aan de voorwand kijken op −z, die aan de achterwand op +z", () => {
    const b = richelBeelden();
    const voor = b.filter((x) => JSON.stringify(x.zin).includes("wand.voor"));
    const achter = b.filter((x) => JSON.stringify(x.zin).includes("wand.achter"));
    expect(voor).toHaveLength(3);
    expect(achter).toHaveLength(3);
    for (const x of voor) expect(x.kijkOp).toEqual([0, 0, -1]);
    for (const x of achter) expect(x.kijkOp).toEqual([0, 0, 1]);
  });
  it("kijkNaar: de camera klapt om als het vlak van de camera af kijkt", () => {
    expect(kijkNaar("boven-voor-rechts", [0, 0, -1])).toBe("boven-achter-rechts");
    expect(kijkNaar("boven-voor-rechts", [0, 0, 1])).toBe("boven-voor-rechts");
    expect(kijkNaar("boven-voor-rechts", [-1, 0, 0])).toBe("boven-voor-links");
    expect(kijkNaar("boven-achter-links", [0, 0, 1])).toBe("boven-voor-links");
  });
});

const vakken = eens(() => {
  const n = pasToe(voorbeeld("naaidoos"), { soort: "vakken", bewerking: { soort: "rij-erbij" } }, "0.0.0");
  if ("reden" in n) throw new Error(n.reden);
  const o = vulBekleding(n as Ontwerp);
  return maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
});

describe("V43, D-7: schotten in een cel: 10a toont dezelfde delen als 10b; een maat tot de wand als het schot niet in het midden staat", () => {
  // Blinde lezer D-7 (10a, 10b): 10a mist de steunen (de voorwand staat ervoor; in 10b is hij laag afgesneden, MR25).
  it("10a (plaatsen) neemt de snede van 10b (aandrukken) over", () => {
    const [a, b] = vakken().stappen.find((s) => s.id === "samen.schottenPlaatsen.0.0.0")!.beelden;
    expect(a!.soort).toBe("plaatsen");
    expect(b!.soort).toBe("aandrukken");
    expect(a!.snedeAls).toBe("volgende");
  });
  it("neemSnedeOver: de rest-delen krijgen de snede (blok, vol, doorsnede, geest) van het volgende beeld; het actiedeel niet", () => {
    const blok = (id: string, h: number): Blok3D => ({ id, code: id, groep: "bak", materiaal: "karton", min: [0, 0, 0], max: [10, h, 2] });
    const deel = (id: string, h: number, rol: "rest" | "actie", x: object = {}) => ({ blok: blok(id, h), rol, ...x });
    const a = { id: "1a", groep: "g", snedeAls: "volgende", delen: [deel("B", 50, "rest"), deel("CL", 40, "actie")] } as unknown as Beeld;
    const b = { id: "1b", groep: "g", delen: [deel("B", 5, "rest", { doorsnede: true, vol: blok("B", 50) }), deel("CL", 30, "actie")] } as unknown as Beeld;
    neemSnedeOver([a, b]);
    expect(a.delen[0]!.doorsnede).toBe(true);
    expect(a.delen[0]!.blok.max[1]).toBe(5);
    expect(a.delen[0]!.vol?.max[1]).toBe(50);
    expect(a.delen[1]!.blok.max[1]).toBe(40);
  });
  it("wandMaat: een schot dichter bij de ene wand dan bij de andere krijgt de maat tot de dichtste wand", () => {
    const b = (id: string, z0: number, z1: number): Blok3D => ({ id, code: id, groep: "schot", materiaal: "karton", min: [0, 0, z0], max: [100, 50, z1] });
    const schot = b("CL1a", 30, 32);
    const m = wandMaat([schot], [b("achter", -2, 0), b("voor", 90, 92)]);
    expect(m?.waarde).toBe(30);
    expect(m?.van[2]).toBe(0);
    expect(m?.naar[2]).toBe(30);
    // in het midden: geen maat
    expect(wandMaat([b("CL1a", 44, 46)], [b("achter", -2, 0), b("voor", 90, 92)])).toBeUndefined();
  });
});

const sieradendoos = model("sieradendoos");
const ladedoos = model("ladedoos");

describe("V58, E-1: de wandstrook boven de lade: de maat van de opening eronder", () => {
  // Blinde lezer E-1 (Sieradendoos 2d): dat WB1 bovenaan komt, blijkt pas in 2e; de hoogte van de opening staat er
  // niet bij. Een maat "41,5" (de opening) in 2d, zoals de maat van een steun: van de vloer tot de onderkant van WB1.
  it("Sieradendoos 2d: de maat van de opening (41,5), verticaal, van de vloer tot de onderkant van WB1 in zijn eindstand", () => {
    const b = sieradendoos().stappen.find((s) => s.id === "bak.skelet")!.beelden.find((x) => x.zin.waarden?.actie === "WB1")!;
    const m = b.maten.find((x) => x.naam === "opening");
    expect(m?.waarde).toBe(41.5);
    expect(m!.van[0]).toBeCloseTo(m!.naar[0], 9);
    expect(m!.van[2]).toBeCloseTo(m!.naar[2], 9);
    expect(m!.naar[1]! - m!.van[1]!).toBeCloseTo(41.5, 6);
  });
  it("een wand die op de vloer staat, krijgt die maat niet", () => {
    for (const b of sieradendoos().stappen.find((s) => s.id === "bak.skelet")!.beelden) if (b.zin.waarden?.actie !== "WB1") expect(b.maten.filter((x) => x.naam === "opening")).toEqual([]);
  });
});

describe("V58, E-1: de zin noemt de opening (BC12)", () => {
  it("Sieradendoos 2d: \"…, 41,5 mm boven de tafel\" (nl en en)", () => {
    const b = sieradendoos().stappen.find((s) => s.id === "bak.skelet")!.beelden.find((x) => x.zin.waarden?.actie === "WB1")!;
    expect(b.zin).toMatchObject({ sleutel: "beeld.wandTegenRandenBoven" /* V952 */, waarden: { o: "41,5" } });
    expect(teksten("nl").t(b.zin.sleutel, b.zin.waarden as never)).toBe("Lijm de randen van C1 en C2. Zet WB1 ertegen, 41,5 mm boven de tafel.");
  });
  it("BC22, TS1: de zin heeft ten hoogste 15 woorden (matrix M2: \"… en zet hem tegen …\" had er 17)", () => {
    // de matrix toetst BC22 in het Nederlands; in het Engels alleen de nieuwe zinnen van E-1
    for (const m of [sieradendoos(), ladedoos()]) {
      expect(bc22(m, (z) => teksten("nl").t(z.sleutel, z.waarden as never))).toEqual([]);
      const en = bc22(m, (z) => teksten("en").t(z.sleutel, z.waarden as never)).filter((f) => f.includes("mm above the table"));
      expect(en).toEqual([]);
    }
    expect(teksten("en").t("beeld.wandTegenRandenBoven", { actie: "WB1", gastheer: "C1 and C2", o: "41.5" } as never).split(/\s+/).length).toBeLessThanOrEqual(15);
  });
});
