// Bouwplan 0.9, ronde 0.9.4 "lades" (versie 0.9.5), stap D (W16, MT56): de bediening van de vier functies van 27.29.
// Elke keuze gaat door `pasToe` (MK4); een keuze die een regel breekt, is grijs met de reden (MB2). De UI rekent niets
// uit: wat de Studio toont (chips, het doel van een klik, de schuiven van Open en dicht, de boom van Opbouw) komt uit de
// kern. MT50: eerst rood (de functies bestonden niet).
// - FP1, V449, V465: frontplaatKeuzes (aan/uit, dikte 1–4 stap 0,5; de halve maan grijs met frontplaatMaan);
// - LN1, LN3, V444, V446: de kanten van een lade in een losse bak (grijs met de weigering);
// - LR1, V447, V459: een bakje in een lade (geen lussen, geen schuif); Niveau en Bak op een cel in een lade maken de ruimte;
// - LK1, V452, B10: lades boven elkaar: geen tussenbodem of dek in de bediening, wel de ladeplank of de bovenplaat;
// - LN2, V445, V469, B6: de schuiven van Open en dicht (drie-d.bak) en Uit elkaar zonder dubbele lift.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { maakBoom, zetLadeGroep, zetScharnieren } from "../src/boxbuilder/drie-d/boom";
import { hoekenVan, type Blok3D } from "../src/boxbuilder/kern/ruimte";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { celOp, ladeIn } from "../src/boxbuilder/kern/modulair/boom";
import {
  bakKeuzes,
  bewegingNamen,
  celVanBlok,
  dekSchakelaar,
  frontplaatKeuzes,
  greepKeuzes,
  klepKeuzes,
  ladeKanten,
  ladePlank,
  ladeRuimteDoel,
  uitElkaarStand,
  volgendeGreep,
} from "../src/boxbuilder/kern/modulair/bediening";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { opbouwBoom, uitElkaar, type OpbouwKnoop } from "../src/boxbuilder/kern/modulair/plaats";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp, Parameter } from "../src/boxbuilder/kern/ontwerp";
import { standBij, standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";

const gr = (x: Record<string, unknown>) => x as unknown as Gereedschap;
const doe = (o: Ontwerp, g: Record<string, unknown>, pad: string): Ontwerp => {
  const uit = pasToe(o, gr(g), pad);
  if (isWeigering(uit)) throw new Error(`${uit.reden} bij ${JSON.stringify(g)} op ${pad}`);
  return uit;
};
const stappen = (o: Ontwerp, lijst: [Record<string, unknown>, string][]) => lijst.reduce((x, [g, pad]) => doe(x, g, pad), o);
const veilig = <T>(f: () => T): T => {
  try {
    return f();
  } catch {
    return undefined as T;
  }
};
const alle = (k: OpbouwKnoop): OpbouwKnoop[] => [k, ...k.kinderen.flatMap(alle)];
const NIVEAU = { soort: "niveau" };
const BAK = { soort: "bak" };
const FRONTPLAAT = { soort: "frontplaat" };

// ---- de voorbeelden (elk één keer gebouwd)
const sier = voorbeeld("sieradendoos");
const sierFp = veilig(() => doe(sier, FRONTPLAAT, "0.0.0"));
const naai = voorbeeld("naaidoos");
const naai2 = doe(naai, NIVEAU, "0.0.1/0.0.0");
const naaiLade = veilig(() => doe(naai2, { soort: "lade", kant: "rechts" }, "0.0.1/0.0.0"));
const rNaai = veilig(() => berekenTemplate(naaiLade));
const bakje = veilig(() => doe(sier, BAK, "0.0.0/0.0.0"));
const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
const leeg = voorbeeld("leeg");
const lkBasis: Ontwerp = { ...leeg, parameters: { ...leeg.parameters, Li: par(160), Wi: par(123), Hi: par(132) } };
const LADE_VOOR = { soort: "lade", kant: "voor" };
const lk = veilig(() => stappen(lkBasis, [[NIVEAU, "0.0.0"], [NIVEAU, "0.0.1"], [{ soort: "hoogte", waarde: 44 }, "0.0.0"], [{ soort: "hoogte", waarde: 44 }, "0.0.1"], [LADE_VOOR, "0.0.0"], [LADE_VOOR, "0.0.1"], [LADE_VOOR, "0.0.2"]]));

describe("FP1, V465: frontplaatKeuzes (de chip en het dikteveld)", () => {
  it("een lade zonder frontplaat: de chip uit, een klik zet haar aan (standaard 3: geen veld)", () => {
    const k = frontplaatKeuzes(sier, "0.0.0")!;
    expect(k.aan).toMatchObject({ waarde: "frontplaat", aan: false, gereedschap: { soort: "frontplaat", aan: true } });
    expect(k.aan.weigering).toBeUndefined();
    expect(k.dikte).toBeUndefined();
    const na = doe(sier, k.aan.gereedschap as unknown as Record<string, unknown>, "0.0.0");
    expect(ladeIn(celOp(na.modulair!, "0.0.0")!.niveau)!.frontplaat).toEqual({});
  });
  it("met frontplaat: aan; de dikte 3 berekend, dan vrij (1–4, stap 0,5); de chip zet haar uit", () => {
    const k = frontplaatKeuzes(sierFp, "0.0.0")!;
    expect(k.aan.aan).toBe(true);
    expect(k.aan.gereedschap).toEqual({ soort: "frontplaat", aan: false });
    expect(k.dikte).toEqual({ waarde: 3, vrij: false });
    const dik = doe(sierFp, { soort: "frontplaat", dikte: 2.5 }, "0.0.0");
    expect(frontplaatKeuzes(dik, "0.0.0")!.dikte).toEqual({ waarde: 2.5, vrij: true });
    expect(isWeigering(pasToe(sierFp, gr({ soort: "frontplaat", dikte: 4.5 }), "0.0.0"))).toBe(true);
  });
  it("een cel zonder lade: geen chip (null)", () => {
    expect(frontplaatKeuzes(sier, "0.0.1")).toBeNull();
    expect(frontplaatKeuzes(sier, "9.9.9")).toBeNull();
  });
  it("FP1: grijs met de reden: een lade in een losse bak (frontplaatBak, met de uitsteek 3,4) en een halve maan (frontplaatMaan)", () => {
    const k = frontplaatKeuzes(naaiLade, "0.0.1/0.0.0")!;
    expect(k.aan.weigering).toEqual({ reden: "weiger.frontplaatBak.reden", remedie: "weiger.frontplaatBak.remedie", waarden: { uitsteek: 3.4 } });
    const maan = doe(sier, { soort: "greep", greep: "halveMaan" }, "0.0.0");
    expect(frontplaatKeuzes(maan, "0.0.0")!.aan.weigering?.reden).toBe("weiger.frontplaatMaan.reden");
  });
  it("V465: met een frontplaat is de halve maan grijs (frontplaatMaan) en slaat de cyclus van Greep haar over", () => {
    const k = greepKeuzes(sierFp, "0.0.0");
    expect(k.map((x) => [x.waarde, x.weigering?.reden ?? ""])).toEqual([
      ["lusje", ""],
      ["halveMaan", "weiger.frontplaatMaan.reden"],
      ["knop", ""],
    ]);
    expect(volgendeGreep(sierFp, "0.0.0")).toEqual({ soort: "greep", greep: "knop" });
  });
  it("MU19, MU20: een klik op de frontplaat (LF1) kiest de cel van de lade", () => {
    const r = berekenTemplate(sierFp);
    expect(celVanBlok(r, "LF1")).toBe("0.0.0");
    // de ladeplank (groep legplank) hoort bij geen cel
    expect(celVanBlok(berekenTemplate(lk), "LG1")).toBeUndefined();
  });
});

describe("LN1, LN3: een lade in een cel van een losse bak (de kanten die mogen)", () => {
  it("de bak van de Naaidoos: voor en achter (de korte wanden met de lussen) grijs met ladeGreepwand; rechts en links mogen", () => {
    const k = ladeKanten(naai2, "0.0.1/0.0.0");
    expect(k.map((x) => [x.waarde, x.weigering?.reden ?? ""])).toEqual([
      ["voor", "weiger.ladeGreepwand.reden"],
      ["rechts", ""],
      ["achter", "weiger.ladeGreepwand.reden"],
      ["links", ""],
    ]);
  });
  it("met de lade rechts: de chip rechts staat aan; een knop als greep is grijs (ladeBakKnop)", () => {
    expect(ladeKanten(naaiLade, "0.0.1/0.0.0").find((x) => x.aan)?.waarde).toBe("rechts");
    expect(greepKeuzes(naaiLade, "0.0.1/0.0.0").find((x) => x.waarde === "knop")?.weigering?.reden).toBe("weiger.ladeBakKnop.reden");
  });
  it("de greep van de bak: geen is grijs (ladeBakGreep)", () => {
    expect(greepKeuzes(naaiLade, "0.0.1").find((x) => x.waarde === "geen")?.weigering?.reden).toBe("weiger.ladeBakGreep.reden");
  });
});

describe("LR1, V447: een bakje in een lade: geen lussen en geen schuif", () => {
  it("bakKeuzes: een bakje; lussen en schuif grijs met ladeRuimte", () => {
    const k = bakKeuzes(bakje, "0.0.0/0.0.0")!;
    expect(k.bakje).toBe(true);
    expect(k.lussen).toMatchObject({ waarde: "lussen", aan: false, weigering: { reden: "weiger.ladeRuimte.reden" } });
    expect(k.schuif).toMatchObject({ waarde: "schuif", aan: false, weigering: { reden: "weiger.ladeRuimte.reden" } });
  });
  it("een losse bak in de doos: geen bakje, lussen en schuif zonder weigering (zoals nu)", () => {
    const k = bakKeuzes(sier, "0.0.1")!;
    expect(k.bakje).toBe(false);
    expect(k.lussen).toMatchObject({ aan: true, gereedschap: { soort: "lussen", aan: false } });
    expect(k.lussen.weigering).toBeUndefined();
    expect(k.schuif.weigering).toBeUndefined();
    expect(bakKeuzes(sier, "0.0.0")).toBeNull();
  });
  it("de greep van een bakje: duimuitsparing of geen; lussen grijs", () => {
    const k = greepKeuzes(bakje, "0.0.0/0.0.0");
    expect(k.find((x) => x.aan)?.waarde).toBe("duim");
    expect(k.find((x) => x.waarde === "lussen")?.weigering?.reden).toBe("weiger.ladeRuimte.reden");
  });
});

describe("V459: Niveau en Bak op een cel in een lade maken de ruimte (ladeRuimteDoel)", () => {
  const r = berekenTemplate(sier);
  const lb = r.blokken.find((b) => b.id === "LB1")!;
  const midden = (lb.min[2] + lb.max[2]) / 2;
  it("een lade zonder ruimte en zonder vakken: de cel 0.0.0/0.0.0", () => {
    expect(ladeRuimteDoel(sier, r, "0.0.0", 0, midden)).toBe("0.0.0/0.0.0");
    // Bak op dat pad: de lade krijgt een ruimte met een bakje
    const na = doe(sier, BAK, ladeRuimteDoel(sier, r, "0.0.0", 0, midden)!);
    expect(ladeIn(celOp(na.modulair!, "0.0.0")!.niveau)!.ruimte).toBeDefined();
  });
  it("een lade met twee vakken (LC5): het vak onder de muis (links vak 1, rechts vak 2)", () => {
    const twee = doe(sier, { soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0");
    const r2 = berekenTemplate(twee);
    const b = r2.blokken.find((x) => x.id === "LB1")!;
    expect(ladeRuimteDoel(twee, r2, "0.0.0", b.min[0] + 20, midden)).toBe("0.0.0/0.0.0");
    expect(ladeRuimteDoel(twee, r2, "0.0.0", b.max[0] - 20, midden)).toBe("0.0.0/0.1.0");
    // Niveau op vak 2: de vakindeling verhuist naar de ruimte (B1), het niveau staat in vak 2
    const na = doe(twee, NIVEAU, "0.0.0/0.1.0");
    const l = ladeIn(celOp(na.modulair!, "0.0.0")!.niveau)!;
    expect([l.vakindeling, l.ruimte?.vakindeling]).toEqual([undefined, gelijkeIndeling("lengte", [2])]);
    expect(Object.keys(l.ruimte!.inhoud)).toEqual(["0.1"]);
  });
  it("een lade rechts (de assen gewisseld): het vak onder de muis langs z", () => {
    const rechts = doe(doe(sier, { soort: "lade", kant: "rechts" }, "0.0.0"), { soort: "indeling", vakindeling: gelijkeIndeling("lengte", [2]) }, "0.0.0");
    const r3 = berekenTemplate(rechts);
    const b = r3.blokken.find((x) => x.id === "LB1")!;
    const x = (b.min[0] + b.max[0]) / 2;
    expect(ladeRuimteDoel(rechts, r3, "0.0.0", x, b.min[2] + 15)).toBe("0.0.0/0.0.0");
    expect(ladeRuimteDoel(rechts, r3, "0.0.0", x, b.max[2] - 15)).toBe("0.0.0/0.1.0");
  });
  it("een lade met een ruimte, of een cel zonder lade: geen ander doel (de cellen van de ruimte bestaan al)", () => {
    expect(ladeRuimteDoel(bakje, berekenTemplate(bakje), "0.0.0", 0, midden)).toBeUndefined();
    expect(ladeRuimteDoel(sier, r, "0.0.1", 0, midden)).toBeUndefined();
  });
});

describe("LK1, V452, B10: lades boven elkaar: geen tussenbodem of dek in de bediening", () => {
  it("ladePlank: tussen, tussen, boven (de bovenste lade is het bovenste niveau: de bovenplaat)", () => {
    expect(["0.0.0", "0.0.1", "0.0.2"].map((p) => ladePlank(lk, p))).toEqual(["tussen", "tussen", "boven"]);
  });
  it("geen schakelaar Tussenbodem of Dicht en geen chips van het dek op die cellen", () => {
    for (const p of ["0.0.0", "0.0.1", "0.0.2"]) {
      expect(dekSchakelaar(lk, p), p).toBeUndefined();
      expect(klepKeuzes(lk, p), p).toEqual([]);
    }
  });
  it("G22: een lade zonder groep houdt haar schakelaar en chips (LC2: grijs met ladeDek)", () => {
    expect(ladePlank(sier, "0.0.0")).toBeUndefined();
    expect(dekSchakelaar(sier, "0.0.0")?.weigering?.reden).toBe("weiger.ladeDek.reden");
    expect(klepKeuzes(sier, "0.0.0").length).toBeGreaterThan(0);
  });
  it("Opbouw: onder elke lade van de groep de ladeplank of de bovenplaat, geen tussenbodem", () => {
    const knopen = alle(opbouwBoom(lk));
    expect(knopen.filter((k) => k.soort === "ladeplank").map((k) => [k.pad, k.plank])).toEqual([
      ["0.0.0", "tussen"],
      ["0.0.1", "tussen"],
      ["0.0.2", "boven"],
    ]);
    expect(knopen.some((k) => k.soort === "dek")).toBe(false);
  });
});

describe("LR1, FP1: Opbouw toont de ruimte van een lade en de frontplaat", () => {
  it("de lade met haar frontplaat (de dikte) en haar vakken met het bakje", () => {
    const o = doe(bakje, { soort: "frontplaat", dikte: 2.5 }, "0.0.0");
    const lade = alle(opbouwBoom(o)).find((k) => k.soort === "lade")!;
    expect(lade.kinderen.map((k) => k.soort)).toEqual(["frontplaat", "vak"]);
    expect(lade.kinderen[0]).toMatchObject({ pad: "0.0.0", dikte: 2.5 });
    const niveau = lade.kinderen[1]!.kinderen[0]!;
    expect([niveau.soort, niveau.pad, niveau.kinderen.map((k) => k.soort)]).toEqual(["niveau", "0.0.0/0.0.0", ["bak"]]);
  });
  it("G22: een lade zonder ruimte en frontplaat heeft geen kinderen (zoals nu)", () => {
    expect(alle(opbouwBoom(sier)).find((k) => k.soort === "lade")!.kinderen).toEqual([]);
  });
});

describe("LN2, V469, B6: Open en dicht en Uit elkaar met een lade in een losse bak", () => {
  it("bewegingNamen: de lade (drie-d.lade) en de bak (drie-d.bak), in de volgorde van r.lades", () => {
    expect(bewegingNamen(rNaai)).toEqual([
      { id: "0.0.1/0.0.0", sleutel: "drie-d.lade" },
      { id: "bak.0.0.1", sleutel: "drie-d.bak" },
    ]);
    // G22: zonder bak zoals nu: Lade, met een nummer als er meer zijn
    expect(bewegingNamen({ lades: [{ id: "deksel", blokken: [], richting: [0, 1, 0], afstand: 1 }, { id: "0.0.0", blokken: [], richting: [0, 0, 1], afstand: 1 }] })).toEqual([
      { id: "deksel", sleutel: "drie-d.deksel" },
      { id: "0.0.0", sleutel: "drie-d.lade", nummer: 2 },
    ]);
  });
  it("de sleutel drie-d.bak staat in nl én en", () => {
    expect((nl as Record<string, string>)["drie-d.bak"]).toBe("Losse bak");
    expect((en as Record<string, string>)["drie-d.bak"]).toBeTruthy();
  });
  it("uitElkaarStand: de bak en de lade met naBak op 0 (Uit elkaar tilt de bak, geen dubbele lift); de rest volgt standBij", () => {
    const s = standBij(rNaai, 1);
    expect(s.lades).toMatchObject({ "bak.0.0.1": 1, "0.0.1/0.0.0": 0.6 });
    const u = uitElkaarStand(rNaai, s);
    expect(u.lades).toMatchObject({ "bak.0.0.1": 0, "0.0.1/0.0.0": 0 });
    expect(u.open).toBe(s.open);
    // de lade gaat met de bak omhoog: de weg van Uit elkaar (63,9), één keer
    const na = uitElkaar(rNaai, rNaai.blokken, 1);
    const dy = (id: string) => na.find((b) => b.id === id)!.min[1] - rNaai.blokken.find((b) => b.id === id)!.min[1];
    expect(Math.round(dy("LB1") * 10) / 10).toBe(63.9);
    expect(Math.round(dy("MA1") * 10) / 10).toBe(63.9);
    // G22: zonder lade in een bak verandert de stand niet
    const rSier = berekenTemplate(sier);
    expect(uitElkaarStand(rSier, standBij(rSier, 1))).toEqual(standBij(rSier, 1));
  });
});

/** OS1: de hoeken van de blokken zoals de bewegingsboom van de 3D-weergave ze toont (zoals tests/h20-stand-os1). */
function hoeken3D(r: TemplateResultaat, t: number): Map<string, THREE.Vector3[]> {
  const model = new THREE.Group();
  const deksel = new THREE.Group();
  model.add(deksel);
  const boom = maakBoom(model, deksel, r.blokken, r);
  const delen = new Map<string, THREE.Group>();
  for (const b of r.blokken) {
    const deel = new THREE.Group();
    deel.position.set((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2);
    boom.plaats(b, deel);
    delen.set(b.id, deel);
  }
  const s = standBij(r, t);
  zetScharnieren(boom, s.open, null, s.scharnieren);
  for (const x of boom.ladeGroepen.values()) zetLadeGroep(x, s.lades[x.l.id] ?? 0);
  model.updateMatrixWorld(true);
  const uit = new Map<string, THREE.Vector3[]>();
  for (const b of r.blokken) {
    const midden = new THREE.Vector3((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2);
    uit.set(b.id, hoekenVan(b).map((q) => new THREE.Vector3(...q).sub(midden).applyMatrix4(delen.get(b.id)!.matrixWorld)));
  }
  return uit;
}
const zelfde = (r: TemplateResultaat, t: number) => {
  const drie = hoeken3D(r, t);
  let grootst = 0;
  for (const b of standVan(r, t)) hoekenVan(b).forEach((q, i) => {
    const v = drie.get(b.id)![i]!;
    grootst = Math.max(grootst, Math.abs(q[0] - v.x), Math.abs(q[1] - v.y), Math.abs(q[2] - v.z));
  });
  return grootst;
};
const midden = (bs: Blok3D[], id: string) => {
  const b = bs.find((x) => x.id === id)!;
  return [0, 1, 2].map((i) => (b.min[i]! + b.max[i]!) / 2);
};

describe("AZ4, OS1 (0.9.5): 3D = standVan met de nieuwe bewegingen", () => {
  it("LN2: de lade hangt in 3D onder de bak (beide bewegingen stapelen), bij t = 1/2, 5/6 en 1", () => {
    for (const t of [0.5, 5 / 6, 1]) expect(zelfde(rNaai, t), String(t)).toBeLessThan(0.01);
    const model = new THREE.Group();
    const boom = maakBoom(model, new THREE.Group(), rNaai.blokken, rNaai);
    expect(boom.ladeGroepen.get("0.0.1/0.0.0")!.groep.parent).toBe(boom.ladeGroepen.get("bak.0.0.1")!.groep);
    // bij t = 1: de bak 63,9 omhoog, de lade daarbovenop 0,6 × 112 naar rechts
    const [dx, dy] = [0, 1].map((i) => midden(standVan(rNaai, 1), "LB1")[i]! - midden(rNaai.blokken, "LB1")[i]!);
    expect([Math.round(dx! * 10) / 10, Math.round(dy! * 10) / 10]).toEqual([67.2, 63.9]);
  });
  it("FP1: de frontplaat LF1 schuift met de lade; LR1: het bakje in een lade rechts schuift mee (langs x)", () => {
    const r = berekenTemplate(sierFp);
    expect(r.lades!.find((l) => l.id === "0.0.0")!.blokken).toContain("LF1");
    expect(zelfde(r, 1)).toBeLessThan(0.01);
    const rechts = doe(doe(sier, { soort: "lade", kant: "rechts" }, "0.0.0"), BAK, "0.0.0/0.0.0");
    const rr = berekenTemplate(rechts);
    const bakjeId = rr.blokken.find((b) => b.groep === "losseBak" && !!b.segment?.startsWith("0.0.0/"))!.id;
    const open = standVan(rr, 1);
    expect(midden(open, bakjeId)[0]! - midden(rr.blokken, bakjeId)[0]!).toBeCloseTo(midden(open, "LB1")[0]! - midden(rr.blokken, "LB1")[0]!, 6);
    expect(midden(open, "LB1")[0]! - midden(rr.blokken, "LB1")[0]!).toBeGreaterThan(50);
    expect(zelfde(rr, 1)).toBeLessThan(0.01);
  });
  it("LK1: de ladeplanken en de bovenplaat (groep legplank) staan vast; de lades schuiven; de voorwand is open", () => {
    const r = berekenTemplate(lk);
    const lg = r.blokken.filter((b) => b.groep === "legplank").map((b) => b.id);
    expect(lg).toEqual(["LG1", "LG1.2", "LG1.3"]);
    expect(r.lades!.flatMap((l) => l.blokken).some((b) => lg.includes(b))).toBe(false);
    const open = standVan(r, 1);
    for (const id of lg) expect(midden(open, id)).toEqual(midden(r.blokken, id));
    expect(zelfde(r, 1)).toBeLessThan(0.01);
    // de voorkant: geen wandplaat van de doos tussen de lades (één opening over de groep; de strook boven < 8, HS4)
    const lades = r.blokken.filter((b) => /^LV1a/.test(b.id));
    const voor = Math.max(...lades.map((b) => b.max[2]));
    const y0 = Math.min(...lades.map((b) => b.min[1]));
    const y1 = Math.max(...lades.map((b) => b.max[1]));
    const wand = r.blokken.filter((b) => b.groep === "bak" && b.min[2] >= voor - 0.01 && b.min[1] < y1 - 1 && b.max[1] > y0 + 1);
    expect(wand.map((b) => b.id)).toEqual([]);
  });
});
