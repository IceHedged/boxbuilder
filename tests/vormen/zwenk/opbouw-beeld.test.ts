// 27.35 KL1, KL2, AK2, VG1 (0.9.12, fase D): het 3D-beeld en de standen van een opbouw met een vaste middenbak en een
// losse romp: opzij per bak, de rompen zonder armen blijven staan, een losse romp komt onder "Uit elkaar" omhoog.
import { describe, expect, it } from "vitest";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import { pasToe } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { LUCHT } from "../../../src/boxbuilder/kern/modulair/module/gedeeld";
import { uitElkaar, uitElkaarWeg } from "../../../src/boxbuilder/kern/modulair/plaats";
import { metRompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../../../src/boxbuilder/kern/ruimte";
import { standBij, standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { losseRompBakken, opzijPerRomp, ROMP_BEWEGING, zwenkInBeeld, zwenkPlafond } from "../../../src/boxbuilder/vormen/zwenk/beeld";
import { zwenkStand, type ZwenkStand } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { doos2, doos6Kaal, uitneembaar, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";
import { lade, ruimteVan } from "../../helpers/zwenk-inhoud";

const met = (o: Ontwerp, g: Parameters<typeof pasToe>[1], pad: string): Ontwerp => {
  const na = pasToe(o, g, pad);
  if ("reden" in na && "remedie" in na) throw new Error(`geweigerd: ${String(na.reden)}`);
  return na as Ontwerp;
};
/** Hoe ver de blokken van een romp (haar voorvoegsel) verschoven zijn: [dx, dy] van elk blok, afgerond op 1e-6. */
function weg(voor: string, dicht: Blok3D[], nu: Blok3D[], groep?: string): [number, number][] {
  const per = new Map(nu.map((b) => [b.id, b]));
  return dicht.filter((b) => (voor === "" ? !b.id.includes("~") : b.id.startsWith(voor)) && (groep === undefined || b.groep === groep)).map((b) => [Math.round((per.get(b.id)!.min[0] - b.min[0]) * 1e6) / 1e6 + 0, Math.round((per.get(b.id)!.min[1] - b.min[1]) * 1e6) / 1e6 + 0]);
}
const alle = (lijst: [number, number][], dx: number, dy: number) => {
  expect(lijst.length).toBeGreaterThan(0);
  for (const [x, y] of lijst) {
    expect(x).toBeCloseTo(dx, 5);
    expect(y).toBeCloseTo(dy, 5);
  }
};

describe("hoofdstuk 8, BO3: de voorbeelden van de opbouw", () => {
  it("doos 6, 2, 4 en 5, de doos met uitneembare bak en het proefstuk, elk met de werkwijze boren", () => {
    expect(VOORBEELDEN_OPBOUW.map((v) => [v.id, v.naam])).toEqual([["doos6", "opbouw.voorbeeld.doos6"], ["doos2", "opbouw.voorbeeld.doos2"], ["uitneembaar", "opbouw.voorbeeld.uitneembaar"], ["doos4", "opbouw.voorbeeld.doos4"], ["doos5", "opbouw.voorbeeld.doos5"], ["proefstuk", "opbouw.voorbeeld.proefstuk"], ["doos1", "opbouw.voorbeeld.doos1"]]);
    for (const v of VOORBEELDEN_OPBOUW) expect(v.ontwerp().modulair!.zwenk!.gaten, v.id).toBe("boren");
  });
  it("doos 2: 320 × 140 × 70, de middenbak 76 lang, de bakken 60 hoog (Hi 58; FA20): de klepstop past", () => {
    const o = doos2();
    expect([o.parameters.Li!.waarde, o.parameters.Wi!.waarde, o.parameters.Hi!.waarde, o.modulair!.zwenk!.hb]).toEqual([320, 140, 70, 60]);
    const m = rompMaten(o);
    expect(m.fouten).toEqual([]);
    expect(m.rompen.map((x) => [x.naam, x.koppeling, x.zone, x.Li, x.Hi])).toEqual([["bak", undefined, undefined, 320, 70], ["zwenkLinks", "zwenk", "links", 116.5, 58], ["zwenkRechts", "zwenk", "rechts", 116.5, 58], ["r1", "vast", "midden", 76, 58]]);
    // FA20: bij 45 was de melding klepstopLus er nog; nu is er geen enkele
    const metHb = (hb: number) => berekenTemplate({ ...o, modulair: { ...o.modulair!, zwenk: { ...o.modulair!.zwenk, hb } } }).meldingen.map((x) => x.code);
    expect([metHb(45), metHb(60)]).toEqual([["klepstopLus"], []]);
  });
  it("de doos met uitneembare bak: 240 × 150 × 60; de middenbak vast, links een losse romp, rechts een zwenkbak", () => {
    const o = uitneembaar();
    const m = rompMaten(o);
    expect(m.fouten).toEqual([]);
    expect(m.rompen.map((x) => [x.naam, x.koppeling, x.zone, x.Li])).toEqual([["bak", undefined, undefined, 240], ["r1", "vast", "midden", 56], ["r2", "los", "links", 84.5], ["zwenkRechts", "zwenk", "rechts", 86.5]]);
    const r = berekenTemplate(o);
    expect(r.meldingen).toEqual([]);
    // KL2: de losse romp heeft geen armen en geen scharnier; KL3: de zwenkbak 4 armen
    expect(r.modulair!.zwenk!.bakken.map((b) => [b.romp, b.kant, b.armen.length])).toEqual([["zwenkRechts", "rechts", 4]]);
    expect(r.modulair!.zwenk!.anderen!.map((a) => [a.romp, a.koppeling, a.ouder, a.beweegt])).toEqual([["r1", "vast", "bak", false], ["r2", "los", "bak", false]]);
    expect(r.blokken.some((b) => b.id.startsWith("r2~ZA") || b.id.startsWith("r1~ZA"))).toBe(false);
    expect((r.scharnieren ?? []).some((s) => s.id === "r1" || s.id === "r2")).toBe(false);
  });
});

describe("AK2, KL1: opzij per romp", () => {
  it("de zwenkdoos van 27.31: links −opzij en rechts +opzij van het plan; geen extra bak voor Uit elkaar", () => {
    const r = berekenTemplate(voorbeeldRomp("zwenk"));
    const plan = r.modulair!.zwenk!;
    expect([...opzijPerRomp(plan)]).toEqual([["zwenkLinks", -plan.opzij], ["zwenkRechts", plan.opzij]]);
    expect(losseRompBakken(plan, r.blokken)).toEqual([]);
    expect(r.modulair!.rompBakken).toBeUndefined();
  });
  it("doos 6: elke zwenkbak de weg opzij van haar eigen armstel; de vaste middenbak 0", () => {
    const plan = berekenTemplate(doos6Kaal()).modulair!.zwenk!;
    const o = opzijPerRomp(plan);
    expect(o.get("zwenkLinks")).toBeCloseTo(-plan.bakken[0]!.maten!.opzij, 9);
    expect(o.get("zwenkRechts")).toBeCloseTo(plan.bakken[1]!.maten!.opzij, 9);
    expect(o.get("r1")).toBe(0);
  });
  it("een bak op een bak ligt open op de som van haar eigen weg en die van haar ouder; een vaste romp op een zwenkbak gaat mee", () => {
    const plan = berekenTemplate(doos6Kaal()).modulair!.zwenk!;
    const links = plan.bakken[0]!;
    const laag2 = { ...links, romp: "r5", voor: "r5~", maten: { ...links.maten!, opzij: 50, laag: 2, ouder: "zwenkLinks" } };
    const o = opzijPerRomp({ ...plan, bakken: [...plan.bakken, laag2], anderen: [...plan.anderen!, { ...plan.anderen![0]!, romp: "r6", voor: "r6~", ouder: "zwenkRechts", beweegt: true }] });
    expect(o.get("r5")).toBeCloseTo(-links.maten!.opzij - 50, 9);
    expect(o.get("r6")).toBeCloseTo(plan.bakken[1]!.maten!.opzij, 9);
  });
});

describe("VG1, KL1, KL2: de standen bewegen de goede rompen", () => {
  const STANDEN: ZwenkStand[] = ["dicht", "half", "open", "allesOpen"];
  for (const [naam, maak, zwenkt, staat] of [["doos 6", doos6Kaal, ["zwenkLinks", "zwenkRechts"], ["r1"]], ["doos 2", doos2, ["zwenkLinks", "zwenkRechts"], ["r1"]], ["de doos met uitneembare bak", uitneembaar, ["zwenkRechts"], ["r1", "r2"]]] as const) {
    it(`${naam}: de zwenkbakken gaan opzij (half: omhoog), de doos en de rompen zonder armen blijven staan`, () => {
      const r = berekenTemplate(maak());
      const plan = r.modulair!.zwenk!;
      const opzij = opzijPerRomp(plan);
      for (const stand of STANDEN) {
        const nu = standVan(r, zwenkStand(r, stand));
        alle(weg("", r.blokken, nu), 0, 0);
        for (const romp of staat) alle(weg(`${romp}~`, r.blokken, nu), 0, 0);
        for (const romp of zwenkt) {
          const m = plan.bakken.find((b) => b.romp === romp)!.maten!;
          const [dx, dy] = stand === "dicht" ? [0, 0] : stand === "half" ? [opzij.get(romp)! / 2, m.omhoog] : [opzij.get(romp)!, 0];
          // de bak blijft recht (RP3 c): elk blok van haar karton dezelfde weg
          alle(weg(`${romp}~`, r.blokken, nu, "bak"), dx, dy);
        }
      }
    });
  }
  it("één bak: alleen die bak beweegt", () => {
    const r = berekenTemplate(doos6Kaal());
    const nu = standVan(r, zwenkStand(r, "open", "zwenkLinks"));
    alle(weg("zwenkLinks~", r.blokken, nu, "bak"), opzijPerRomp(r.modulair!.zwenk!).get("zwenkLinks")!, 0);
    alle(weg("zwenkRechts~", r.blokken, nu), 0, 0);
    alle(weg("r1~", r.blokken, nu), 0, 0);
  });
  it("de armen per armstel: open ligt elke arm gespiegeld om zijn draaipunt in de ouder, op de lengte van zijn eigen armstel", () => {
    const armen = (o: Ontwerp) => {
      const r = berekenTemplate(o);
      const open = new Map(standVan(r, zwenkStand(r, "open")).map((b) => [b.id, b]));
      const midden = (b: Blok3D, as: 0 | 1) => (b.min[as] + b.max[as]) / 2;
      for (const bak of r.modulair!.zwenk!.bakken) {
        for (const a of bak.armen) {
          for (const id of a.blokken) {
            const dicht = r.blokken.find((b) => b.id === id)!;
            expect(midden(open.get(id)!, 0) + midden(dicht, 0)).toBeCloseTo(2 * a.inDoos[0], 5);
            expect(midden(open.get(id)!, 1)).toBeCloseTo(midden(dicht, 1), 5);
          }
        }
      }
      return r.modulair!.zwenk!.bakken.map((b) => b.maten!.arm);
    };
    expect(armen(doos6Kaal())).toEqual([70.5, 70.5]);
    expect(armen(uitneembaar())).toEqual([58.5]);
  });
});

describe("KL1: de vaste middenbak is een plafond", () => {
  const r = berekenTemplate(doos6Kaal());
  const rand = rompMaten(doos6Kaal()).rompen.find((x) => x.naam === "r1")!.y;
  it("onder de middenbak: haar onderkant; onder de plaats van een open zwenkbak: vrij; in een andere romp: niets", () => {
    expect(zwenkPlafond(r, { min: [-10, 2, -10], max: [10, 50, 10] }, "")).toBeCloseTo(rand, 6);
    expect(zwenkPlafond(r, { min: [-80, 2, -10], max: [-60, 50, 10] }, "")).toBeUndefined();
    expect(zwenkPlafond(r, { min: [-10, 2, -10], max: [10, 50, 10] }, "r1~")).toBeUndefined();
  });
  it("een inzet in de doos stopt onder de middenbak; een inzet in de middenbak gaat vrij omhoog", () => {
    const inDoos = berekenTemplate(met(doos6Kaal(), { soort: "inzet" }, "0.0.0"));
    const l = inDoos.lades!.find((x) => x.id === "inzet.0.0.0")!;
    const s = zwenkInBeeld(inDoos, standBij(inDoos, 1));
    const top = Math.max(...standVan(inDoos, s).filter((b) => l.blokken.includes(b.id)).map((b) => b.max[1]));
    expect(top).toBeLessThanOrEqual(rand + 1e-6);
    expect(s.lades[l.id]).toBeGreaterThan(0);
    const inMidden = berekenTemplate(met(doos6Kaal(), { soort: "inzet" }, "r1~0.0.0"));
    const vol = standBij(inMidden, 1);
    expect(zwenkInBeeld(inMidden, vol).lades).toEqual(vol.lades);
  });
});

describe("KL2, MU9: een losse romp komt onder Uit elkaar omhoog", () => {
  const r = berekenTemplate(uitneembaar());
  const plan = r.modulair!.zwenk!;
  it("één extra bak voor Uit elkaar: de omhulling van de losse romp, tot boven de hoogste romp op de rand", () => {
    const top = Math.max(...r.blokken.filter((b) => b.id.includes("~") && b.groep === "bak").map((b) => b.max[1]));
    expect(r.modulair!.rompBakken).toEqual([{ pad: "r2", min: [-121, 62.2, -77], max: [-32.5, 102.2, 77], voor: "r2~", rand: top, beweging: `${ROMP_BEWEGING}r2` }]);
    expect(losseRompBakken(plan, r.blokken)).toEqual(r.modulair!.rompBakken);
    // geen lade en geen scharnier heeft de id van deze beweging
    expect([...(r.lades ?? []), ...(r.scharnieren ?? [])].some((x) => x.id.startsWith(ROMP_BEWEGING))).toBe(false);
  });
  it("Uit elkaar: alleen de losse romp stijgt (haar hoogte + de lucht); de doos, de middenbak en de zwenkbak niet", () => {
    const hoog = 102.2 - 62.2 + LUCHT;
    expect(uitElkaarWeg(r)).toBeCloseTo(hoog, 6);
    for (const f of [0.5, 1]) {
      const nu = uitElkaar(r, r.blokken, f);
      alle(weg("r2~", r.blokken, nu), 0, hoog * f);
      for (const voor of ["", "r1~", "zwenkRechts~"]) alle(weg(voor, r.blokken, nu), 0, 0);
    }
    expect(uitElkaar(r, r.blokken, 0)).toBe(r.blokken);
  });
  it("Uit elkaar met alles open: de zwenkbak ligt opzij en de losse romp hangt erboven", () => {
    const nu = uitElkaar(r, standVan(r, zwenkStand(r, "allesOpen")), 1);
    alle(weg("zwenkRechts~", r.blokken, nu, "bak"), opzijPerRomp(plan).get("zwenkRechts")!, 0);
    alle(weg("r2~", r.blokken, nu), 0, 52);
  });
  it("een losse bak in de losse romp gaat mee en stijgt daarna verder; een klep op de losse romp gaat mee", () => {
    const metBak = berekenTemplate(met(uitneembaar(), { soort: "bak" }, "r2~0.0.0"));
    const bak = metBak.modulair!.rompBakken!.find((b) => b.pad === "r2~0.0.0")!;
    const nu = uitElkaar(metBak, metBak.blokken, 1);
    const per = new Map(nu.map((b) => [b.id, b]));
    const wand = metBak.blokken.find((b) => b.id.startsWith("r2~") && b.groep === "bak")!;
    const los = metBak.blokken.find((b) => b.id.startsWith("r2~") && b.groep !== "bak" && b.min[1] >= bak.min[1] - 1e-6 && b.max[1] <= bak.max[1] + 1e-6 && b.min[0] >= bak.min[0] - 1e-6 && b.max[0] <= bak.max[0] + 1e-6)!;
    expect(per.get(wand.id)!.min[1] - wand.min[1]).toBeCloseTo(52, 6);
    expect(per.get(los.id)!.min[1] - los.min[1]).toBeCloseTo(52 + (bak.rand - bak.min[1] + LUCHT), 6);
    const metKlep = berekenTemplate(met(uitneembaar(), { soort: "dek", dek: { soort: "klep" } }, "r2~0.0.0"));
    alle(weg("r2~", metKlep.blokken, uitElkaar(metKlep, metKlep.blokken, 1)), 0, 52);
  });
  it("een losse bak in de doos onder de losse romp blijft liggen (zij is daar het plafond)", () => {
    const o = met(met(uitneembaar(), { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } }, ""), { soort: "bak" }, "0.0.0");
    const x = berekenTemplate(o);
    const bak = x.modulair!.rompBakken!.find((b) => b.voor === "")!;
    expect(zwenkPlafond(x, bak, "")).toBeCloseTo(62.2, 6);
  });
});

describe("ZN4, KL1: een lade in de middenbak door de wand waar een zwenkbak voor staat", () => {
  it("zij staat in het plan als lade aan de naad en doet in KB5 met de bakken dicht niet mee (zij kan open als de bak uit is)", () => {
    for (const [kant, buur] of [["links", "zwenkLinks"], ["rechts", "zwenkRechts"]] as const) {
      const r = berekenTemplate(met(doos6Kaal(), { soort: "lade", kant }, "r1~0.0.0"));
      expect(r.modulair!.zwenk!.anderen!.map((a) => a.naadLades), buur).toEqual([["r1~0.0.0"]]);
      expect(kb5Van(r), buur).toEqual([]);
      expect(invarianten(r), buur).toEqual([]);
    }
  });
  it("een lade door de voorwand van de middenbak is geen lade aan de naad; zonder lade heeft het plan het veld niet", () => {
    const r = berekenTemplate(met(doos6Kaal(), { soort: "lade", kant: "voor" }, "r1~0.0.0"));
    expect(r.modulair!.zwenk!.anderen![0]!.naadLades).toBeUndefined();
    expect(kb5Van(r)).toEqual([]);
    expect("naadLades" in berekenTemplate(doos6Kaal()).modulair!.zwenk!.anderen![0]!).toBe(false);
  });
  it("naar een romp zonder armen (de losse romp) is het geen lade aan de naad: die romp gaat niet opzij", () => {
    // (het gereedschap weigert haar, `opbouwBuurWand`; uit een bestand: gebouwd en gemeld)
    const r = berekenTemplate(metRompRuimte(uitneembaar(), "r1", ruimteVan([56, 150, 38], [lade("0.0.0", "links")])));
    expect(r.lades).toHaveLength(1);
    expect(r.meldingen.map((m) => m.code)).toContain("zwenk-opbouwBuurWand");
    expect(r.modulair!.zwenk!.anderen!.map((a) => a.naadLades)).toEqual([undefined, undefined]);
  });
});
