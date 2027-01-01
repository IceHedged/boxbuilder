// 27.35 SA1–SA7, ZO8, BN1–BN3, VG1 (0.9.12, fase F): doos 1 en andere dozen met een kap door de matrix, in drie maten: de
// invarianten, KB5 over de hele baan (de trap met de kap open), elk kartonblok een plaat, geen twee rompen door elkaar in een
// stand, het bestand heen en terug en de stappen. En proefontwerpen die echt botsen. Zwaar: `npm run test:zwaar:boxbuilder`.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { kb5Van } from "../../../src/boxbuilder/kern/botsing-baan";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { invarianten } from "../../../src/boxbuilder/kern/invarianten";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../../../src/boxbuilder/kern/ruimte";
import { standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../../../src/boxbuilder/kern/templates/type";
import type { Knoop, Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { zwenkStand } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { doos1, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { MAATVARIANTEN, schaal as opMaat } from "../../helpers/composities";
import { blokkenZonderPlaat, doorElkaar, STANDEN_OPBOUW } from "../../helpers/matrix-opbouw";

const schaal = (rand: "voor" | "achter"): Knoop => ({ soort: "schaal", plaats: { rand }, koppeling: { soort: "scharnier" } });
const KAP = { r8: schaal("voor"), r9: schaal("achter") };
const ketting = (armstel: string): Knoop["koppeling"] => ({ soort: "zwenk", armstel });
const met = (ob: Opbouw, maten = { Li: 300, Wi: 180, Hi: 60, hb: 40 }): Ontwerp => metMaten(maten, ob);
const met1 = (wijzig: (o: Ontwerp) => void): Ontwerp => { const o = structuredClone(doos1()); wijzig(o); return o; };
/** Twee zwenkbakken op een vaste bak op de hele rand van de doos: de armen liggen buiten op de vaste bak en onder de kap. */
const kettingOpVast = (): Ontwerp =>
  met({ knopen: { r1: { plaats: { op: "heleRand" }, koppeling: { soort: "vast" } }, r2: { ouder: "r1", plaats: { op: "links" }, koppeling: ketting("a1") }, r3: { ouder: "r1", plaats: { op: "rechts" }, koppeling: ketting("a2") }, ...KAP }, armstellen: { a1: { soort: "ketting" }, a2: { soort: "ketting" } }, kap: { handvat: true } });

const ONTWERPEN: Record<string, () => Ontwerp> = {
  "doos 1": doos1,
  "een middenbak": () => met({ knopen: { r1: { plaats: { op: "midden" }, koppeling: { soort: "vast" } }, ...KAP } }),
  "een middenbak tussen twee losse rompen, een lint": () => met({ knopen: { r1: { plaats: { op: "midden" }, koppeling: { soort: "vast" } }, r2: { plaats: { op: "links" }, koppeling: { soort: "los" } }, r3: { plaats: { op: "rechts" }, koppeling: { soort: "los" } }, ...KAP }, kap: { sluiting: "lint", aantal: 1, handvat: true } }),
  "een ketting op een vaste bak": kettingOpVast,
  "niets op de rand": () => met({ knopen: KAP, kap: { handvat: true } }),
  "doos 1, aftekenen en prikken": () => met1((o) => { delete o.modulair!.zwenk!.gaten; delete o.modulair!.zwenk!.been; }),
  "doos 1, 4 bakjes, strip 3 lagen, voetjes": () => met1((o) => {
    o.parameters.Li!.waarde = 340;
    const ob = o.modulair!.zwenk!.opbouw!;
    ob.knopen.r6 = structuredClone(ob.knopen.r1!);
    ob.armstellen!.a1 = { soort: "trap", lagen: 3 };
    o.modulair!.voetjes = { soort: "blokjes" };
  }),
  "doos 1, karton van 3 mm": () => met1((o) => void (o.instellingen = { ...o.instellingen, t: 3 })),
};

describe("SA1–SA7, BN1, BN3: elke doos met een kap, in drie maten", () => {
  for (const [naam, maak] of Object.entries(ONTWERPEN)) for (const m of MAATVARIANTEN)
    it(`${naam} @ ${m.id}`, () => {
      const o = opMaat(vulBekleding(maak()), m.factor);
      const r = berekenTemplate(o);
      const plan = r.modulair!.zwenk!;
      const teKort = r.meldingen.some((x) => /^zwenk-(trapLengte|zwenkLengte|trapHoek)$/.test(x.code));
      // (in de kleine maat is de doos te kort voor drie bakjes: gemeld, en de doos staat er alleen)
      if (!teKort) expect(plan.kap, naam).toBeDefined();
      expect(teKort && m.factor >= 1).toBe(false);
      expect(invarianten(r)).toEqual([]);
      expect(kb5Van(r) ?? []).toEqual([]);
      expect(blokkenZonderPlaat(r)).toEqual([]);
      for (const stand of STANDEN_OPBOUW) expect(doorElkaar(r, stand), stand).toEqual([]);
      const terug = leesOntwerp(schrijfOntwerp(o));
      expect(terug.ok && terug.ontwerp).toEqual(o);
      expect(handleidingStappen(o, r).length).toBeGreaterThan(teKort ? 3 : 10);
    }, 120_000);
});

describe("de proeven zien een echte botsing", () => {
  const schuif = (r: TemplateResultaat, welke: (b: Blok3D) => boolean, d: readonly [number, number, number]): TemplateResultaat => ({ ...r, blokken: r.blokken.map((b) => (welke(b) ? { ...b, min: b.min.map((x, i) => x + d[i]!) as Blok3D["min"], max: b.max.map((x, i) => x + d[i]!) as Blok3D["max"] } : b)) });
  const r = berekenTemplate(doos1());

  it("SA2: een dak dat 3 lager ligt, staat in het bovenste bakje", () => {
    const fout = kb5Van(schuif(r, (b) => b.id.endsWith("~SD"), [0, -3, 0]))!;
    expect(fout.some((f) => f.deel === "dicht" && f.a.startsWith("r3~") && f.b === "r4~SD")).toBe(true);
  });
  it("ZO8: een lange wand die 4 naar binnen staat, raakt de strips", () => {
    const fout = kb5Van(schuif(r, (b) => b.id === "r4~SZ", [0, 0, -4]))!;
    expect(fout.some((f) => f.a.startsWith("arm.a1.") && f.b === "r4~SZ")).toBe(true);
  });
  it("BN3: met de kap dicht kan de trap niet bewegen", () => {
    const fout = kb5Van({ ...r, scharnieren: r.scharnieren!.map((s) => (s.id.endsWith(".kap") ? { ...s, hoek: 0 } : s)) })!;
    expect(fout.some((f) => f.b.startsWith("r4~") && f.a.startsWith("r3~"))).toBe(true);
  });
  it("SA5: het handvat achterstevoren (van de naad af open) draait in het dak", () => {
    const fout = kb5Van({ ...r, scharnieren: r.scharnieren!.map((s) => (s.id === "r5.handvat" ? { ...s, as: [-1, 0, 0] as [number, number, number] } : s)) })!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => [f.a, f.b].some((id) => id.includes("beugel")))).toBe(true);
  });
  it("SA3: een schaal die 20° verder opengaat, zakt door de tafel", () => {
    const laagst = (graden: number) => { const x = { ...r, scharnieren: r.scharnieren!.map((s) => (s.id === "r4.kap" ? { ...s, hoek: s.hoek + (graden * Math.PI) / 180 } : s)) }; return Math.min(...standVan(x, zwenkStand(x, "allesOpen")).filter((b) => b.materiaal === "karton").map((b) => b.min[1])); };
    expect(laagst(0)).toBeGreaterThan(-1e-3);
    expect(laagst(20)).toBeLessThan(-10);
  });
  it("FA27, BN1: een ketting op de doos zelf krijgt geen kap (`kapKetting`): de kap die er toch overheen staat, raakt de armen en de bakken", () => {
    const o = met({ knopen: { zwenkLinks: { plaats: { op: "links" }, koppeling: ketting("a1") }, zwenkRechts: { plaats: { op: "rechts" }, koppeling: ketting("a2") }, ...KAP }, armstellen: { a1: { soort: "ketting" }, a2: { soort: "ketting" } } });
    const x = berekenTemplate(o);
    expect([x.modulair!.zwenk!.kap, x.meldingen.map((m) => m.code), kb5Van(x)]).toEqual([undefined, ["zwenk-kapKetting", "zwenk-opbouwKanteltEenKant"], []]);
    const kap = berekenTemplate(met({ knopen: KAP })).blokken.filter((b) => b.groep === "schaal");
    expect(kb5Van({ ...x, blokken: [...x.blokken, ...kap] })!.some((f) => [f.a, f.b].some((id) => id.startsWith("r8~") || id.startsWith("r9~")))).toBe(true);
  });
  it("BN3: de klep op een bak onder de kap opent met de kap open, ook met de zwenkbakken dicht; zonder `eerstOpen` raakt zij het dak", () => {
    const o = kettingOpVast();
    const klep = { ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": [{ dek: { soort: "klep" } }] } } };
    const x = berekenTemplate({ ...o, modulair: { ...o.modulair!, rompen: { r2: klep, r3: klep } } } as unknown as Ontwerp);
    expect(x.scharnieren!.filter((s) => s.id.includes("klep"))).toHaveLength(2);
    expect(kb5Van(x)).toEqual([]);
    const { kap: _k, ...zonder } = x.modulair!.zwenk!;
    void _k;
    const fout = kb5Van({ ...x, modulair: { ...x.modulair!, zwenk: zonder } })!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => f.deel.startsWith("bakken dicht: "))).toBe(true);
  });
});
