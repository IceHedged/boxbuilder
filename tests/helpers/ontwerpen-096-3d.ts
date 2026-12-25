// 27.31 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap D; V577): de ontwerpen waarmee de 3D-weergave van de nieuwe
// basissen getest wordt. Elk ontwerp is met de gereedschappen van de kern gebouwd (geen weigering). De Vitest-test
// tests/h27-096-drie-d.test.ts rekent ermee en bewaakt dat de bestanden in tests/fixtures/0.9.6/ er letter voor letter
// gelijk aan zijn; de Playwright-test tests/ui/vormen-096-3d.spec.ts opent die bestanden in de draaiende app.
import { pasToe, type Gereedschap } from "../../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";

/** Een keten van gereedschappen; een weigering is een fout in de test. */
export function bouw(o: Ontwerp, stappen: [Gereedschap, string][]): Ontwerp {
  for (const [g, pad] of stappen) {
    const na = pasToe(o, g, pad);
    if ("reden" in na && "remedie" in na) throw new Error(`geweigerd: ${JSON.stringify(g)} op "${pad}": ${String(na.reden)}`);
    o = na as Ontwerp;
  }
  return o;
}

const DRIE_VAKKEN = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 1 }] }] } as const;

export const ONTWERPEN_3D = {
  /** TO1: het voorbeeld Toren (BT-a: vijf lege bakken, een dak); de beweging van de Bakkentoren, zonder fasen. */
  toren: () => voorbeeldRomp("toren"),
  /** TO2 (de schets): BT-e met een deksel, een gevulde klep op bak 2 (scharnier achter) en een lade met een ladevanger voor in bak 1: drie fasen. */
  "toren-deksel": () =>
    bouw(voorbeeldRomp("torenDeksel"), [
      [{ soort: "dek", dek: { soort: "klep", kant: "achter" } }, "laag2~0.0.0"],
      [{ soort: "vulling" }, "laag2~0.0.0"],
      [{ soort: "lade", kant: "voor" }, "0.0.0"],
      [{ soort: "magneet" }, "0.0.0"],
    ]),
  /** TO2 (c), MU9: BT-e met een losse bak in de bovenste bak (Uit elkaar). */
  "toren-bakken": () => bouw(voorbeeldRomp("torenDeksel"), [[{ soort: "bak" }, "laag2~0.0.0"]]),
  /** LO1–LO3: het voorbeeld Ladetoren (twee rompen met elk 5 lades), zoals de afbeelding van de gebruiker. */
  ladetoren: () => voorbeeldRomp("ladetoren"),
  /** LO1, MG22: de Ladetoren met een ladevanger op een lade van elke romp en de lade onderin het middendeel. */
  "ladetoren-vangers": () =>
    bouw(voorbeeldRomp("ladetoren"), [
      [{ soort: "magneet" }, "0.0.0"],
      [{ soort: "magneet" }, "rompRechts~0.0.1"],
      [{ soort: "ladetoren", lade: {} }, ""],
    ]),
  /** ZN1–ZN4: het voorbeeld Zwenkdoos (twee lege zwenkbakken op acht armen). */
  zwenk: () => voorbeeldRomp("zwenk"),
  /**
   * ZN1–ZN4, SI1–SI3, MU9: de Zwenkdoos met voetjes, een etiketvak op de rechterwand van de doos, drie vakken in de doos
   * met een losse bak in het middelste, een gevulde klep op de linker zwenkbak en een losse bak in de rechter.
   */
  "zwenk-sier": () =>
    bouw(voorbeeldRomp("zwenk"), [
      [{ soort: "voetjes", voetjes: { soort: "blokjes" } }, ""],
      [{ soort: "indeling", vakindeling: structuredClone(DRIE_VAKKEN) as never }, ""],
      [{ soort: "etiketvak", kant: "rechts" }, "0.2.0"],
      [{ soort: "bak" }, "0.1.0"],
      [{ soort: "dek", dek: { soort: "klep", kant: "voor" } }, "zwenkLinks~0.0.0"],
      [{ soort: "vulling" }, "zwenkLinks~0.0.0"],
      [{ soort: "bak" }, "zwenkRechts~0.0.0"],
    ]),
  /** SI1–SI3 bij de basis bak: de Lege basisdoos met een gevuld deksel, vier voetjes en een etiketvak op de voorwand. */
  sier: () =>
    bouw(voorbeeld("leeg"), [
      [{ soort: "deksel", aan: true }, ""],
      [{ soort: "vulling" }, ""],
      [{ soort: "voetjes", voetjes: { soort: "blokjes" } }, ""],
      [{ soort: "etiketvak", kant: "voor", venster: { b: 30, h: 10 }, rand: 5, plaats: { x: 80, y: 5 } }, "0.0.0"],
    ]),
} as const satisfies Record<string, () => Ontwerp>;

export type Ontwerp3D = keyof typeof ONTWERPEN_3D;

// ---- De plaatsen voor de Playwright-test (tests/ui/vormen-096-3d.spec.ts) ----
// Playwright kan de kern niet laden; de kern schrijft daarom per ontwerp en per stand op waar een paar delen staan
// (tests/fixtures/0.9.6/3d-plaatsen.json). De Vitest-test bewaakt dat het bestand gelijk is aan wat de kern nu geeft; de
// Playwright-test meet dezelfde delen in de draaiende app.
import { afInStand } from "../../src/boxbuilder/kern/botsing-baan";
import { uitElkaarStand } from "../../src/boxbuilder/kern/modulair/bediening";
import { vangerBlokken } from "../../src/boxbuilder/kern/modulair/module/vanger";
import { uitElkaar } from "../../src/boxbuilder/kern/modulair/plaats";
import { splitpenBlokken } from "../../src/boxbuilder/kern/modulair/zwenk";
import { matPunt, type Blok3D } from "../../src/boxbuilder/kern/ruimte";
import { standBij, standMatrices, zetInFasen, type Stand } from "../../src/boxbuilder/kern/stand";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates/type";

/** Eén stand voor de Playwright-test: wat de weergave moet melden en waar de delen staan (het midden, op 0,001). */
export interface Stand3D {
  open: number;
  /** De lades die niet dicht zijn, `id:stand`, gesorteerd. */
  lades: string;
  /** TO2 (a), V577: wat af is (uit beeld). */
  af: string;
  plaats: Record<string, [number, number, number]>;
}
export interface Geval3D {
  naam: Ontwerp3D;
  /** Een blok dat er is zodra het ontwerp in beeld staat. */
  eerste: string;
  /** De stand van de schuif Alles voor "halverwege". */
  half: number;
  standen: { dicht: Stand3D; half: Stand3D; open: Stand3D; uit: Stand3D };
}
export interface Plaatsen3D {
  gevallen: Geval3D[];
  /** LO2: één lade uit (de rompen open), dan de schuif Open – dicht op de helft (de lade in). */
  lade: { uit: Stand3D; half: Stand3D };
  /** TO2 (a): de lade van bak 1 uit (het deksel af), dan het deksel half terug. */
  deksel: { lade: Stand3D; terug: Stand3D };
  /** MG22: de magneten van de ladevangers van de ladetoren, dicht en open. */
  vangers: { dicht: Stand3D; open: Stand3D };
  /** ZN3: de koppen van de splitpennen, dicht en open. */
  splitpennen: { dicht: Stand3D; open: Stand3D };
  /** SI1–SI3: de blokken van de vulling, de voetjes en het etiketvak. */
  sier: Record<string, string[]>;
}

const DICHT: Stand = { open: 0, lades: {}, deksel: 0 };
const r3 = (x: number) => Math.round(x * 1000) / 1000 + 0;

function stand3D(r: TemplateResultaat, s: Stand, ids: string[], blokken: Blok3D[] = r.blokken, extra: Blok3D[] = []): Stand3D {
  const matrices = standMatrices(r, s);
  const plaats: Stand3D["plaats"] = {};
  for (const id of ids) {
    const b = blokken.find((x) => x.id === id) ?? extra.find((x) => x.id === id);
    if (!b) throw new Error(`blok ${id} bestaat niet`);
    const p = matPunt(matrices.get(b.volgt ?? b.id)!, [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2]);
    plaats[id] = [r3(p[0]), r3(p[1]), r3(p[2])];
  }
  return {
    open: r3(s.open),
    lades: Object.entries(s.lades).filter(([, f]) => f > 0).map(([id, f]) => `${id}:${r3(f)}`).sort().join(" "),
    af: afInStand(r, s).join(" "),
    plaats,
  };
}

const GEVALLEN: { naam: Ontwerp3D; delen: string[]; half: number; bakken?: string[] }[] = [
  { naam: "toren", delen: ["WA1", "L1A", "L2A", "L5A"], half: 0.5 },
  { naam: "toren-deksel", delen: ["WA1", "laag2~A", "laag2~KL1a", "laag1~LB1", "KA"], half: 0.5 },
  { naam: "toren-bakken", delen: ["L1A", "laag2~A", "KA"], half: 0.75, bakken: ["laag2~MA1"] },
  { naam: "ladetoren", delen: ["A", "rompRechts~A", "LB1", "rompRechts~LB1"], half: 0.25 },
  { naam: "ladetoren-vangers", delen: ["A", "rompRechts~A", "LB1", "rompRechts~LB2"], half: 0.25 },
  { naam: "zwenk", delen: ["A", "zwenkLinks~A", "zwenkRechts~A", "zwenkLinks~ZA.voor1.1", "zwenkRechts~ZA.achter2.2"], half: 0.5 },
  { naam: "zwenk-sier", delen: ["A", "zwenkLinks~A", "zwenkRechts~A", "zwenkLinks~ZA.voor1.1", "zwenkLinks~KL1a"], half: 0.25, bakken: ["MA1", "zwenkRechts~MA1"] },
];

/** De plaatsen van alle standen van de Playwright-test, uit de kern (`bereken`: het resultaat van een ontwerp). */
export function plaatsen3D(bereken: (naam: Ontwerp3D) => TemplateResultaat): Plaatsen3D {
  const gevallen = GEVALLEN.map((g): Geval3D => {
    const r = bereken(g.naam);
    const alle = [...g.delen, ...(g.bakken ?? [])];
    return {
      naam: g.naam,
      eerste: r.blokken[0]!.id,
      half: g.half,
      standen: {
        dicht: stand3D(r, DICHT, alle),
        half: stand3D(r, standBij(r, g.half), g.delen),
        open: stand3D(r, standBij(r, 1), g.delen),
        // Uit elkaar: de hele beweging open (het deksel van de toren af), de losse bakken omhoog (MU9)
        uit: stand3D(r, uitElkaarStand(r, standBij(r, 1)), alle, uitElkaar(r, r.blokken, 1)),
      },
    };
  });
  const toren = bereken("ladetoren");
  const s1 = zetInFasen(toren, DICHT, { lades: { "0.0.2": 0.6 } });
  // het eerste blok van een lade van de ladetoren (haar bodem)
  const ladeBlok = (id: string) => toren.lades!.find((l) => l.id === id)!.blokken[0]!;
  const dek = bereken("toren-deksel");
  const d1 = zetInFasen(dek, DICHT, { lades: { "0.0.0": 0.6 } });
  const vang = bereken("ladetoren-vangers");
  const magneten = vangerBlokken(vang);
  const zwenk = bereken("zwenk");
  const koppen = splitpenBlokken(zwenk);
  return {
    gevallen,
    lade: { uit: stand3D(toren, s1, ["A", "rompRechts~A", ladeBlok("0.0.2"), ladeBlok("0.0.0")]), half: stand3D(toren, zetInFasen(toren, s1, { scharnieren: 0.5 }), ["A", "rompRechts~A", ladeBlok("0.0.2")]) },
    deksel: { lade: stand3D(dek, d1, ["laag2~A", "laag1~LB1", "laag2~KL1a"]), terug: stand3D(dek, zetInFasen(dek, d1, { lades: { deksel: 0.5 } }), ["laag2~A", "laag1~LB1", "KA"]) },
    vangers: { dicht: stand3D(vang, DICHT, magneten.map((m) => m.id), vang.blokken, magneten), open: stand3D(vang, standBij(vang, 1), magneten.map((m) => m.id), vang.blokken, magneten) },
    splitpennen: { dicht: stand3D(zwenk, DICHT, koppen.map((k) => k.id), zwenk.blokken, koppen), open: stand3D(zwenk, standBij(zwenk, 1), koppen.map((k) => k.id), zwenk.blokken, koppen) },
    sier: Object.fromEntries((["sier", "zwenk-sier"] as const).map((n) => [n, bereken(n).blokken.filter((b) => ["vulling", "voetje", "etiketvak"].includes(b.groep)).map((b) => b.id)])),
  };
}
