// H27, 27.31 LO1, LO2, RP1, RP3 en RP5 (V531, V532, V552, V553; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C,
// nakijken van de ladetoren): zes herstelde fouten, elk met een test die vóór het herstel rood was.
// (1) LO1: de greep van een deurtje in de voorwand telt mee in de naad (twee knoppen botsten in de dichte stand).
// (2) LO1 (V553): een lade onderin die niet past, wordt gemeld en niet gebouwd (zij stak door het dak van het middendeel).
// (3) RP1, RP6: een romp zonder plaats in een ladetoren (uit een bestand) wordt gemeld (`romp-zonder-plaats`).
// (4) MG22–MG24: de magneten van een vanger, een klep of een deurtje draaien met de romp mee (zij lagen buiten hun plaat).
// (5) RP3 (b), LN2: een lade in een losse bak in een romp gaat in 3D met de bak mee omhoog, zoals in de kern.
// (6) RP5: dezelfde inhoud met de velden in een andere volgorde is dezelfde soort romp (× 2, geen codes met R).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { maakBoom, zetLadeGroep, zetScharnieren } from "../../../src/boxbuilder/drie-d/boom";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { LIPJE } from "../../../src/boxbuilder/kern/modulair/grepen";
import { ladetorenMaten, ladeUitsteek, MIDDEN_LADE } from "../../../src/boxbuilder/vormen/ladetoren/regels";
import { vangerBlokken } from "../../../src/boxbuilder/kern/modulair/module/vanger";
import { ROMP_RECHTS, rompSoorten } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { matPunt, type Vec3 } from "../../../src/boxbuilder/kern/ruimte";
import { standBij, standMatrices } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";

const isW = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isW(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const r3 = (x: number) => Math.round(x * 1000) / 1000 + 0;
const LT = voorbeeldRomp("ladetoren");
/** Een lege ladetoren: de basis gewisseld vanaf de Lege basisdoos (RP6). */
const LEEG = doe(voorbeeld("leeg"), { soort: "basis", basis: "ladetoren" }, "");
/** Het ontwerp zoals het uit een bestand komt, na een wijziging in de JSON. */
const uitBestand = (o: Ontwerp, wijzig: (x: { modulair: Record<string, unknown> & { rompen: Record<string, unknown> } }) => void): Ontwerp => {
  const x = JSON.parse(schrijfOntwerp(o));
  wijzig(x);
  const terug = leesOntwerp(JSON.stringify(x));
  if (!terug.ok) throw new Error("het bestand leest niet");
  return terug.ontwerp;
};

describe("LO1 (nakijken): de greep van een deurtje in de voorwand telt mee in de naad", () => {
  /** In beide rompen een deurtje in de voorwand (LO2: alleen de drie andere wanden zijn dicht). */
  const deurtjes = [["0.0.0"], [`${ROMP_RECHTS}~0.0.0`]].reduce((o, [pad]) => doe(o, { soort: "deur", kant: "voor" }, pad!), LEEG);

  it("zonder lades en zonder deurtjes steekt er niets uit: de naad van de formule is 0 (V623)", () => {
    expect([ladeUitsteek(LEEG), ladetorenMaten(LEEG).naadFormule]).toEqual([0, 0]);
  });

  it("GP2: een deurtje met een lipje (0,6): de naad 2 × 0,6 = 1,2 (V623)", () => {
    expect(LIPJE.dikte).toBe(0.6);
    expect([ladeUitsteek(deurtjes), ladetorenMaten(deurtjes).naadFormule]).toEqual([0.6, 1.2]);
    expect(kb5Van(berekenTemplate(deurtjes))).toEqual([]);
    expect(invarianten(berekenTemplate(deurtjes))).toEqual([]);
  });

  it("GP4: twee deurtjes met een knop van 10 tegenover elkaar: de naad 2 × 10,2 + 1 = 21,4; KB5 vindt geen botsing", () => {
    const knoppen = [["0.0.0"], [`${ROMP_RECHTS}~0.0.0`]].reduce((o, [pad]) => doe(o, { soort: "greep", greep: "knop" }, pad!), deurtjes);
    expect([ladeUitsteek(knoppen), ladetorenMaten(knoppen).naadFormule]).toEqual([10.2, 21.4]);
    const r = berekenTemplate(knoppen);
    // vóór het herstel: de naad 1,1 en vier botsingen (de knop van de ene romp in het deurtje van de andere, dicht)
    expect(r.modulair!.ladetoren!.naad).toBeGreaterThanOrEqual(21.4);
    expect(kb5Van(r)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
  });

  it("V623: het voorbeeld Ladetoren heeft lusjes: er steekt niets uit, de naad 0", () => {
    expect([ladeUitsteek(LT), ladetorenMaten(LT).naadFormule]).toEqual([0, 0]);
  });
});

describe("LO1, V553 (nakijken): een lade onderin die niet past, wordt gemeld en niet gebouwd", () => {
  it("uit een bestand: een ladevak van 500 in een middendeel van 130: de melding, geen lade, geen tussenbodem, geen fout in de invarianten", () => {
    const o = uitBestand(LT, (x) => (x.modulair.ladetoren = { lade: { hoogte: 500 } }));
    const r = berekenTemplate(o);
    expect(r.meldingen.map((m) => m.code)).toEqual(["ladetoren-ladetorenLade"]);
    expect(r.karton.filter((k) => /^N(T|L)/.test(k.code))).toEqual([]);
    expect((r.lades ?? []).some((l) => l.id === MIDDEN_LADE)).toBe(false);
    // vóór het herstel: INV1 (de lade door het dak NB2), INV5 en INV6 (de blokken 504 hoog)
    expect(invarianten(r)).toEqual([]);
  });

  it("na een lagere romp (MR22: een maat gaat door): de lade van 42 past niet meer in een middendeel van 20 hoog", () => {
    const metLade = doe(LEEG, { soort: "ladetoren", lade: {} }, "");
    expect((berekenTemplate(metLade).lades ?? []).some((l) => l.id === MIDDEN_LADE)).toBe(true);
    const laag: Ontwerp = { ...metLade, parameters: { ...metLade.parameters, Hi: { waarde: 20, bron: "gebruiker", status: "vastgezet" } } };
    const r = berekenTemplate(laag);
    expect(r.meldingen.map((m) => m.code)).toContain("ladetoren-ladetorenLade");
    expect((r.lades ?? []).some((l) => l.id === MIDDEN_LADE)).toBe(false);
    expect(invarianten(r)).toEqual([]);
  });

  it("de melding zegt in beide talen dat de lade niet gebouwd wordt", () => {
    expect((nl as Record<string, string>)["melding.ladetoren-ladetorenLade"]).toContain("wordt niet gebouwd");
    expect((en as Record<string, string>)["melding.ladetoren-ladetorenLade"]).toContain("is not built");
  });
});

describe("RP1, RP6 (nakijken): een romp zonder plaats in een ladetoren wordt gemeld", () => {
  it("uit een bestand: `laag2` met inhoud bij de basis ladetoren: bewaard, niet gebouwd, de melding `romp-zonder-plaats`", () => {
    const o = uitBestand(LT, (x) => (x.modulair.rompen.laag2 = x.modulair.rompen[ROMP_RECHTS]));
    expect(Object.keys(o.modulair!.rompen!)).toEqual([ROMP_RECHTS, "laag2"]);
    const r = berekenTemplate(o);
    expect(r.meldingen).toEqual([{ code: "romp-zonder-plaats", waarden: { romp: "laag2" } }]);
    // de toren zelf is die van het voorbeeld
    expect(r.karton).toEqual(berekenTemplate(LT).karton);
    for (const t of [nl, en] as Record<string, string>[]) expect(t["melding.romp-zonder-plaats"]).toBeTruthy();
  });
});

describe("MG22–MG24 (nakijken): de magneten draaien met de romp mee", () => {
  /** Elk magneetblok ligt binnen de plaat die het volgt. */
  const binnenPlaat = (o: Ontwerp): [string, boolean][] => {
    const r = berekenTemplate(o);
    const perId = new Map(r.blokken.map((b) => [b.id, b]));
    return vangerBlokken(r).map((m) => {
      const p = perId.get(m.volgt!)!;
      return [m.id, [0, 1, 2].every((i) => m.min[i]! >= p.min[i]! - 1e-6 && m.max[i]! <= p.max[i]! + 1e-6)];
    });
  };

  it("MG22: een ladevanger in de linker en in de rechter romp: elke magneet ligt in zijn plaat, elk paar tegenover elkaar", () => {
    const o = doe(doe(LT, { soort: "magneet" }, "0.0.0"), { soort: "magneet" }, `${ROMP_RECHTS}~0.0.1`);
    const uit = binnenPlaat(o);
    expect(uit.length).toBe(8);
    // vóór het herstel lag elk van de acht blokken buiten zijn plaat (de plaatsen stonden in de assen van de romp)
    expect(uit.filter(([, ok]) => !ok)).toEqual([]);
    const r = berekenTemplate(o);
    const blokken = vangerBlokken(r);
    const midden = (i: number, as: number) => r3((blokken[i]!.min[as]! + blokken[i]!.max[as]!) / 2);
    // de lades schuiven langs x (de fronten naar de naad): een paar ligt op dezelfde plaats langs z (de breedte van het front)
    for (let i = 0; i < blokken.length; i += 2) expect(midden(i, 2), blokken[i]!.id).toBe(midden(i + 1, 2));
    // links ligt de achtergrens (B1) op x < 0 buiten de lade, rechts op x > 0
    expect(midden(0, 0)).toBeLessThan(midden(1, 0));
    expect(midden(4, 0)).toBeGreaterThan(midden(5, 0));
    expect(r.vangers!.map((v) => [v.pad, v.assen!.a, v.assen!.h, v.assen!.d, v.assen!.naar])).toEqual([["0.0.0", 2, 1, 0, -1], [`${ROMP_RECHTS}~0.0.1`, 2, 1, 0, 1]]);
  });

  it("MG23, MG24: het paar van een klep (links) en van een deurtje (rechts): elke magneet in zijn plaat", () => {
    let o = doe(LEEG, { soort: "dek", dek: { soort: "klep" } }, "0.0.0");
    o = doe(o, { soort: "magneet" }, "0.0.0");
    o = doe(o, { soort: "deur", kant: "voor" }, `${ROMP_RECHTS}~0.0.0`);
    o = doe(o, { soort: "magneet" }, `${ROMP_RECHTS}~0.0.0`);
    const uit = binnenPlaat(o);
    expect(uit.length).toBe(6);
    expect(uit.filter(([, ok]) => !ok)).toEqual([]);
  });
});

describe("RP3 (b), LN2 (nakijken): een lade in een losse bak in een romp: de kern en 3D geven dezelfde plaats", () => {
  it("drie fasen (de romp, de bak omhoog, de lade): elk blok ligt in 3D waar de kern het legt", () => {
    let o = doe(LEEG, { soort: "bak" }, `${ROMP_RECHTS}~0.0.0`);
    o = doe(o, { soort: "niveau" }, `${ROMP_RECHTS}~0.0.0/0.0.0`);
    o = doe(o, { soort: "lade", kant: "voor" }, `${ROMP_RECHTS}~0.0.0/0.0.0`);
    const R = berekenTemplate(o);
    expect(R.lades!.map((l) => [l.id, l.fase, l.naBak, l.inScharnier])).toEqual([
      [`${ROMP_RECHTS}~0.0.0/0.0.0`, 3, `${ROMP_RECHTS}~bak.0.0.0`, "rompRechts"],
      [`${ROMP_RECHTS}~bak.0.0.0`, 2, undefined, "rompRechts"],
    ]);
    const model = new THREE.Group();
    const boom = maakBoom(model, new THREE.Group(), R.blokken, R);
    const punt = new Map<string, THREE.Object3D>();
    for (const b of R.blokken) {
      const deel = new THREE.Object3D();
      deel.position.set(b.min[0], b.min[1], b.min[2]);
      boom.plaats(b, deel);
      punt.set(b.id, deel);
    }
    const anders: string[] = [];
    for (const t of [0, 0.2, 0.5, 0.7, 0.9, 1]) {
      const stand = standBij(R, t);
      zetScharnieren(boom, 0, null, stand.scharnieren!);
      for (const x of boom.ladeGroepen.values()) zetLadeGroep(x, stand.lades[x.l.id] ?? 0);
      model.updateMatrixWorld(true);
      const matrices = standMatrices(R, stand);
      for (const b of R.blokken) {
        if (b.vorm) continue;
        const kern = matPunt(matrices.get(b.id)!, b.min as Vec3).map(r3);
        const d = punt.get(b.id)!.getWorldPosition(new THREE.Vector3());
        if (JSON.stringify(kern) !== JSON.stringify([r3(d.x), r3(d.y), r3(d.z)])) anders.push(`${b.id} bij ${t}`);
      }
    }
    // vóór het herstel: de vijf blokken van de lade bleven in 3D beneden terwijl de bak omhoog ging (20 verschillen)
    expect(anders).toEqual([]);
  });
});

describe("RP5 (nakijken): dezelfde inhoud in een andere volgorde van de velden is dezelfde soort romp", () => {
  it("de rechter romp met de velden van elk niveau omgekeerd: één soort (× 2), geen codes met R; na opslaan en lezen hetzelfde", () => {
    const keerOm = (x: unknown): unknown => (Array.isArray(x) ? x.map(keerOm) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).reverse().map(([k, v]) => [k, keerOm(v)])) : x);
    const m = LT.modulair!;
    const o: Ontwerp = { ...LT, modulair: { ...m, rompen: { [ROMP_RECHTS]: { ruimte: keerOm(m.rompen![ROMP_RECHTS]!.ruimte) as typeof m.ruimte } } } };
    expect(JSON.stringify(o.modulair!.rompen![ROMP_RECHTS]!.ruimte)).not.toBe(JSON.stringify(m.ruimte));
    expect(o.modulair!.rompen![ROMP_RECHTS]!.ruimte).toEqual(m.ruimte);
    // vóór het herstel: twee soorten, en alle delen van de rechter romp een code met R
    expect(rompSoorten(o).map((s) => s.rompen)).toEqual([["bak", ROMP_RECHTS]]);
    const r = berekenTemplate(o);
    expect(r.karton).toEqual(berekenTemplate(LT).karton);
    expect(r.karton.some((k) => k.code.endsWith("R"))).toBe(false);
    const terug = leesOntwerp(schrijfOntwerp(o));
    expect(terug.ok && berekenTemplate(terug.ontwerp).karton).toEqual(r.karton);
  });

  it("een echt andere inhoud blijft een eigen soort", () => {
    const o = doe(LT, { soort: "hoogte", waarde: 30 }, `${ROMP_RECHTS}~0.0.0`);
    expect(rompSoorten(o).map((s) => s.rompen)).toEqual([["bak"], [ROMP_RECHTS]]);
  });
});
