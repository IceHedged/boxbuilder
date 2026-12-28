// H27, 27.34 (versie 0.9.7, stap D; V833 … V843): de open punten in de bediening en 3D: O-096-13, 18, 20, 21, 25, 30,
// 64, 67, 68 en O-097-9 (b). Wat de muis en het beeld doen, staat in tests/ui/bediening-3d-097.spec.ts.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { losseBakken, platteLussen } from "../src/boxbuilder/drie-d/lussen";
import { schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { KB5_GRENS, overlapDiepte } from "../src/boxbuilder/kern/botsing-baan";
import type { Gereedschap, Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { GROEP_LUS } from "../src/boxbuilder/kern/modulair/module/gedeeld";
import { klepstopLinten } from "../src/boxbuilder/kern/modulair/bediening";
import { uitElkaar, uitElkaarBanden, uitElkaarScharnieren } from "../src/boxbuilder/kern/modulair/plaats";
import { botsRegels, celMaat, deurRand, etiketGreep, inRompAssen, klepKant, klepKeuzes, vensterGreep } from "../src/boxbuilder/kern/modulair/romp-bediening";
import { ROMP_RECHTS } from "../src/boxbuilder/kern/modulair/rompen";
import { sleepEtiket } from "../src/boxbuilder/kern/modulair/sier";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zwenkInBeeld, zwenkPlafond } from "../src/boxbuilder/kern/modulair/zwenk-beeld";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { matPunt, omhulling, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { standBij, standVan, type Stand } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { deelMetRomp } from "../src/boxbuilder/teken/rompnamen";
import { bouw } from "./helpers/ontwerpen-096-3d";
import { BESTAND_097, ONTWERPEN_097, type Ontwerp097 } from "./helpers/ontwerpen-097-3d";
import { LINKS, RECHTS, zwenkdoos } from "./helpers/zwenkdozen";

const ontwerpen = new Map<string, Ontwerp>();
const uitkomsten = new Map<string, TemplateResultaat>();
const O = (n: Ontwerp097): Ontwerp => ontwerpen.get(n) ?? (ontwerpen.set(n, ONTWERPEN_097[n]()), ontwerpen.get(n)!);
const R = (n: Ontwerp097): TemplateResultaat => uitkomsten.get(n) ?? (uitkomsten.set(n, berekenTemplate(O(n))), uitkomsten.get(n)!);
const DICHT: Stand = { open: 0, lades: {}, deksel: 0 };
const talen = ["nl", "en"].map((t) => JSON.parse(readFileSync(`src/i18n/${t}.json`, "utf8")) as Record<string, string>);
const nee = (o: Ontwerp, g: Gereedschap, pad: string): Weigering => {
  const x = pasToe(o, g, pad);
  if (!isWeigering(x)) throw new Error("geen weigering");
  return x;
};
const ja = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const x = pasToe(o, g, pad);
  if (isWeigering(x)) throw new Error(`weigering: ${x.reden}`);
  return x;
};
const plat = (w: { reden: string; remedie: string }) => talen.every((t) => !!t[w.reden] && !!t[w.remedie]);

describe("de bestanden van de schermtest", () => {
  it.each(Object.keys(ONTWERPEN_097) as Ontwerp097[])("%s is gelijk aan zijn ontwerp", (n) => {
    const tekst = schrijfOntwerp(O(n));
    expect(existsSync(BESTAND_097(n)), n).toBe(true);
    expect(JSON.parse(readFileSync(BESTAND_097(n), "utf8"))).toEqual(JSON.parse(tekst));
  });
});

describe("RP1, V833 (O-096-13): de bediening in 3D per romp", () => {
  it("MU42: het venster in de klep van de linker zwenkbak heeft zijn greep, met het pad van die bak; één romp zoals altijd", () => {
    const r = R("venster-links");
    const stukken = r.blokken.filter((b) => b.stuk && b.id.startsWith("zwenkLinks~"));
    expect(stukken.length).toBeGreaterThan(0);
    const grepen = stukken.map((b) => vensterGreep(O("venster-links"), r, b)).filter((g) => g !== null);
    expect(grepen.length).toBeGreaterThan(0);
    expect(new Set(grepen.map((g) => g.pad))).toEqual(new Set([LINKS]));
    // een bestand met één romp: hetzelfde venster, het gewone pad
    const een = bouw(voorbeeld("leeg"), [[{ soort: "dek", dek: { soort: "klep" } }, "0.0.0"], [{ soort: "venster", aan: true }, "0.0.0"]]);
    const re = berekenTemplate(een);
    expect(new Set(re.blokken.map((b) => vensterGreep(een, re, b)?.pad).filter(Boolean))).toEqual(new Set(["0.0.0"]));
  });
  it("MU18: de rand van een deurtje in de rechter zwenkbak onder de muis geeft het scharnier aan die rand", () => {
    const o = zwenkdoos([[{ soort: "deur", kant: "rechts" }, RECHTS]]);
    const r = berekenTemplate(o);
    const deur = r.blokken.find((b) => b.id === "zwenkRechts~DE1a")!;
    const x = deur.max[0];
    const uit = [deur.min[2] + 1, deur.max[2] - 1, (deur.min[2] + deur.max[2]) / 2].map((z) => deurRand(o, r, RECHTS, [x, deur.min[1] + 5, z], deur.id));
    // van buiten gezien ligt −z op de rechterwand rechts
    expect(uit).toEqual(["rechts", "links", undefined]);
  });
  it("de ladetoren: een verschuiving over de assen van de doos draait mee met de romp; de kant van een klep ook", () => {
    const o = voorbeeldRomp("ladetoren");
    const r = berekenTemplate(o);
    const pad = `${ROMP_RECHTS}~0.0.4`;
    const m = r.modulair!.ladetoren!.rompen.find((x) => x.romp === ROMP_RECHTS)!.matrix;
    const d = inRompAssen(o, r, pad, [3, 4, 5]);
    const nul = matPunt(m, [0, 0, 0]);
    const terug = matPunt(m, d).map((v, i) => v - nul[i]!);
    terug.forEach((v, i) => expect(v).toBeCloseTo([3, 4, 5][i]!, 9));
    // de voorkant van de rechter romp ligt aan de naad (−x): een klik bij die rand is "voor", niet "links"
    const cel = r.modulair!.cellen.find((c) => c.pad === pad)!;
    expect(klepKant(o, r, pad, cel.min[0] + 0.5, (cel.min[2] + cel.max[2]) / 2)).toBe("voor");
    expect(celMaat(o, pad)).toBeDefined();
  });
  it("de editor van de uitsnedes vraagt de maat van de cel per romp", () => {
    expect(readFileSync("src/boxbuilder/ui/studio/Uitsnedeeditor.svelte", "utf8")).toMatch(/import \{[^}]*\bcelMaat\b[^}]*\} from "\.\.\/\.\.\/kern\/modulair\/romp-bediening"/);
  });
});

describe("GP5, V834 (O-096-20): de straal volgt het doel", () => {
  const straal = (o: Ontwerp) => {
    const n = o.modulair!.ruimte.inhoud["0.0"]![0]! as { dek?: { straal?: { waarde: number } }; module?: { straal?: { waarde: number } } };
    return [n.module?.straal?.waarde, n.dek?.straal?.waarde];
  };
  it("dek en losse bak apart; zonder doel de losse bak, zoals altijd; null geeft de standaard terug", () => {
    const o = O("twee-duimen");
    expect(straal(ja(o, { soort: "straal", waarde: 8, doel: "dek" }, "0.0.0"))).toEqual([undefined, 8]);
    expect(straal(ja(o, { soort: "straal", waarde: 6, doel: "module" }, "0.0.0"))).toEqual([6, undefined]);
    expect(straal(ja(o, { soort: "straal", waarde: 6 }, "0.0.0"))).toEqual([6, undefined]);
    const beide = ja(ja(o, { soort: "straal", waarde: 8, doel: "dek" }, "0.0.0"), { soort: "straal", waarde: 6, doel: "module" }, "0.0.0");
    expect(straal(ja(beide, { soort: "straal", waarde: null, doel: "dek" }, "0.0.0"))).toEqual([6, undefined]);
  });
  it("een doel zonder uitsparing is geweigerd (het andere deel verandert niet stil)", () => {
    const o = bouw(voorbeeld("leeg"), [[{ soort: "bak" }, "0.0.0"], [{ soort: "greep", greep: "duim" }, "0.0.0"]]);
    expect(plat(nee(o, { soort: "straal", waarde: 6, doel: "dek" }, "0.0.0"))).toBe(true);
  });
});

describe("SI3, V836 (O-096-20): het etiketvak slepen", () => {
  it("de greep is het bord; slepen langs de wand in stappen van 1 mm (fijn 0,1); achter en rechts van buiten gezien", () => {
    const o = O("etiket");
    const g = etiketGreep(o, R("etiket"), "EV1a")!;
    expect([g.pad, g.op, g.kant]).toEqual(["0.0.0", "wand", "voor"]);
    expect(etiketGreep(o, R("etiket"), "A")).toBeNull();
    const p = { x: 10, y: 5 };
    expect(sleepEtiket({ kant: "voor", plaats: p }, [3.4, 2.6, 9], false)).toEqual({ x: 13, y: 8 });
    expect(sleepEtiket({ kant: "achter", plaats: p }, [3.4, 0, 0], true)).toEqual({ x: 6.6, y: 5 });
    expect(sleepEtiket({ kant: "links", plaats: p }, [0, 0, 2], false)).toEqual({ x: 12, y: 5 });
    expect(sleepEtiket({ kant: "rechts", plaats: p }, [0, 0, 2], false)).toEqual({ x: 8, y: 5 });
  });
  it("in een zwenkbak: het pad van die bak; de nieuwe plaats gaat door de regel van de kern", () => {
    const o = zwenkdoos([[{ soort: "zwenk", hb: 60 } as Gereedschap, ""], [{ soort: "etiketvak", kant: "links" }, LINKS]]);
    const r = berekenTemplate(o);
    const bord = r.blokken.map((b) => etiketGreep(o, r, b.id)).filter((x) => x !== null);
    expect(bord.map((g) => [g.pad, g.kant])).toEqual([[LINKS, "links"]]);
    const na = ja(o, { soort: "etiketvak", kant: "links", plaats: sleepEtiket(bord[0]!, [0, 0, 5], false) } as Gereedschap, LINKS);
    const rn = berekenTemplate(na);
    const id = r.blokken.find((b) => etiketGreep(o, r, b.id))!.id;
    const plek = (x: TemplateResultaat) => x.blokken.find((b) => b.id === id)!.min;
    expect(plek(rn)[2] - plek(r)[2]).toBeCloseTo(5, 6);
    expect(nee(o, { soort: "etiketvak", kant: "links", plaats: sleepEtiket(bord[0]!, [0, 500, 0], false) } as Gereedschap, LINKS).reden).toBe("weiger.etiketPast.reden");
  });
});

describe("ZN2, MU9, V837 en V838 (O-096-64, O-096-68): Uit elkaar onder een open zwenkbak", () => {
  const kist = (r: TemplateResultaat, lijst: Blok3D[], ids: Set<string>) => omhulling(lijst.filter((b) => ids.has(b.id)));
  const raakt = (a: { min: Vec3; max: Vec3 }, b: { min: Vec3; max: Vec3 }) => [0, 1, 2].every((i) => a.min[i]! < b.max[i]! - KB5_GRENS && b.min[i]! < a.max[i]! - KB5_GRENS);
  it("een losse bak in de doos stopt onder de open zwenkbakken: zij raakt ze over de hele weg niet", () => {
    const r = R("zwenk-bak");
    const bak = r.modulair!.rompBakken!.find((b) => b.voor === "")!;
    const plafond = zwenkPlafond(r, bak, "")!;
    expect(plafond).toBeGreaterThan(bak.max[1]);
    const open = standVan(r, zwenkInBeeld(r, standBij(r, 1), true));
    const eigen = new Set(r.blokken.filter((b) => b.groep === "losseBak").map((b) => b.id));
    const zwenk = open.filter((b) => b.groep === "bak" && b.id.startsWith("zwenk"));
    for (const f of [0.25, 0.5, 0.75, 1]) {
      const nu = kist(r, uitElkaar(r, open, f), eigen);
      for (const w of zwenk) expect(raakt(nu, w), `${w.id} bij ${f}`).toBe(false);
      expect(nu.max[1]).toBeLessThanOrEqual(plafond + 1e-6);
    }
  });
  it("een inzet in het middelste vak en een lade aan de naad: de lade stopt vóór de baan van de inzet", () => {
    const r = R("zwenk-naad-inzet");
    const inzet = r.lades!.find((l) => l.richting[1] > 0.5)!;
    const lade = r.lades!.find((l) => r.modulair!.zwenk!.bakken.some((b) => b.naadLades.includes(l.id)))!;
    const dicht = omhulling(r.blokken.filter((b) => inzet.blokken.includes(b.id)));
    const front = (s: Stand) => omhulling(standVan(r, s).filter((b) => lade.blokken.includes(b.id))).max[0];
    // vóór dit herstel: de lade stond in de baan van de inzet
    expect(front(standBij(r, 1))).toBeGreaterThan(dicht.min[0]);
    const s = zwenkInBeeld(r, standBij(r, 1), false);
    expect(front(s)).toBeLessThanOrEqual(dicht.min[0] + 1e-6);
    expect(s.lades[inzet.id]).toBe(standBij(r, 1).lades[inzet.id]);
    // half open: wat al dicht staat, blijft dicht
    expect(zwenkInBeeld(r, standBij(r, 0), false).lades).toEqual(standBij(r, 0).lades);
  });
  it("G22: een doos zonder zwenkbakken houdt haar stand en haar plafond", () => {
    const r = R("bakken-op-elkaar");
    const s = standBij(r, 1);
    expect(zwenkInBeeld(r, s, true)).toBe(s);
    expect(zwenkPlafond(r, omhulling(r.blokken), "")).toBeUndefined();
  });
  it("een klep in een losse bak gaat met de bak mee omhoog, met haar as", () => {
    const r = R("bak-klep");
    const op = uitElkaar(r, r.blokken, 1);
    const stijging = (id: string) => op.find((b) => b.id === id)!.min[1] - r.blokken.find((b) => b.id === id)!.min[1];
    const s = r.scharnieren!.find((x) => /klep\./.test(x.id))!;
    const bodem = r.blokken.find((b) => b.groep === "losseBak")!;
    expect(stijging(bodem.id)).toBeGreaterThan(0);
    for (const id of s.blokken) expect(stijging(id), id).toBeCloseTo(stijging(bodem.id), 6);
    const nieuw = uitElkaarScharnieren(r, 1)!.find((x) => x.id === s.id)!;
    expect(nieuw.punt[1] - s.punt[1]).toBeCloseTo(stijging(bodem.id), 6);
    expect(uitElkaarScharnieren(r, 0)).toBe(r.scharnieren);
  });
});

describe("V846: wat de lezer van stap D vond (3D)", () => {
  const LADE = "zwenkLinks~0.0.0";
  const DRIE: Gereedschap = { soort: "indeling", vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 1 }] }] } };
  const naad = (extra: [Gereedschap, string][]) => berekenTemplate(zwenkdoos([[{ soort: "lade", kant: "rechts" }, LADE], ...extra]));
  it.each([
    ["een inzet in het vak onder de zwenkbak", [[DRIE, ""], [{ soort: "inzet" }, "0.0.0"]] as [Gereedschap, string][], false],
    ["een inzet in de hele doos", [[{ soort: "inzet" }, "0.0.0"]] as [Gereedschap, string][], false],
    ["een losse bak onder de zwenkbak, onder Uit elkaar", [[DRIE, ""], [{ soort: "bak" }, "0.0.0"]] as [Gereedschap, string][], true],
  ])("O-096-68: %s houdt een lade aan de naad niet tegen: zij stopt al onder de zwenkbak", (_n, extra, uitElkaarAan) => {
    const r = naad(extra);
    const s = standBij(r, 1);
    const z = zwenkInBeeld(r, s, uitElkaarAan);
    const lade = r.modulair!.zwenk!.bakken.flatMap((b) => b.naadLades)[0]!;
    expect(s.lades[lade]).toBeGreaterThan(0.5);
    expect(z.lades[lade]).toBe(s.lades[lade]);
    // en zij raakt niets wat er in de doos omhoog gaat
    const na = uitElkaarAan ? uitElkaar(r, standVan(r, { ...z, lades: { ...z.lades } }), 1) : standVan(r, z);
    const inLade = new Set(r.lades!.find((l) => l.id === lade)!.blokken);
    const karton = na.filter((b) => b.materiaal === "karton");
    const anders = karton.filter((b) => !b.id.includes("~"));
    expect(Math.max(0, ...karton.filter((b) => inLade.has(b.id)).flatMap((a) => anders.map((b) => overlapDiepte(a, b))))).toBeLessThanOrEqual(KB5_GRENS);
  });
  it("KT1, H21, MU9: de linten van een klepstop en de linnen stroken in een losse bak stijgen evenveel als de bak", () => {
    const r = berekenTemplate(ja(bouw(voorbeeld("leeg"), [[{ soort: "bak" }, "0.0.0"], [{ soort: "dek", dek: { soort: "klep" } }, "0.0.0/0.0.0"]]), { soort: "klepstop", klepstop: { hoek: 95 } }, "0.0.0/0.0.0"));
    const linten = klepstopLinten(r);
    expect(linten.length).toBeGreaterThan(0);
    const bodem = r.blokken.find((b) => b.groep === "losseBak")!;
    const dy = uitElkaar(r, r.blokken, 1).find((b) => b.id === bodem.id)!.min[1] - bodem.min[1];
    expect(dy).toBeGreaterThan(50);
    const op = uitElkaarBanden(r, linten, r.linnenScharnieren ?? [], 1);
    op.linten.forEach((l, i) => {
      expect(l.klep[1] - linten[i]!.klep[1]).toBeCloseTo(dy, 6);
      expect(l.zijkant[1] - linten[i]!.zijkant[1]).toBeCloseTo(dy, 6);
    });
    const klep = r.scharnieren!.find((s) => /klep\./.test(s.id))!.id;
    const mee = op.linnen.filter((s) => s.draai === klep);
    expect(mee.length).toBeGreaterThan(0);
    for (const s of mee) {
      const oud = r.linnenScharnieren!.find((x) => x.id === s.id)!;
      expect(s.as.punt[1] - oud.as.punt[1]).toBeCloseTo(dy, 6);
      s.stroken.forEach((b, i) => expect(b.min[1] - oud.stroken[i]!.min[1]).toBeCloseTo(dy, 6));
    }
    expect(uitElkaarBanden(r, linten, r.linnenScharnieren ?? [], 0).linten).toBe(linten);
  });
});

describe("MR20, HZ4, V839 (O-097-9 b): de lussen liggen in 3D plat onder een bak of een dekseltje", () => {
  const lussen = (r: TemplateResultaat) => r.blokken.filter((b) => b.groep === GROEP_LUS).map((b) => b.id).sort();
  it("twee bakken op elkaar: de lussen van de onderste liggen plat, die van de bovenste staan; opgetild staan ze alle vier", () => {
    const r = R("bakken-op-elkaar");
    const bakken = losseBakken(r);
    expect([bakken.length, lussen(r).length]).toEqual([2, 4]);
    const laag = lussen(r).sort((a, b) => r.blokken.find((x) => x.id === a)!.min[1] - r.blokken.find((x) => x.id === b)!.min[1]).slice(0, 2);
    expect([...platteLussen(r, DICHT, bakken)].sort()).toEqual(laag.sort());
    const op = uitElkaar(r, r.blokken, 1);
    expect(platteLussen({ ...r, blokken: op }, DICHT, bakken).size).toBe(0);
  });
  it("onder een dekseltje liggen beide plat; is het dekseltje uit beeld, dan staan zij", () => {
    const r = R("bak-dekseltje");
    const bakken = losseBakken(r);
    expect([...platteLussen(r, DICHT, bakken)].sort()).toEqual(lussen(r));
    const dek = r.lades!.find((l) => l.id.startsWith("dekseltje."))!;
    expect(platteLussen(r, DICHT, bakken, [dek.id]).size).toBe(0);
  });
  it("per romp: een losse bak in de doos van de zwenkniveaus heeft platte lussen onder de dichte zwenkbakken", () => {
    const r = R("zwenk-bak");
    expect([...platteLussen(r, DICHT, losseBakken(r))].sort()).toEqual(lussen(r));
  });
});

describe("V842 (O-096-25, O-096-30): de reden en de remedie noemen de echte oorzaak", () => {
  it("LO1: Dm 30 met een lade onderin noemt de diepte van het middendeel en de kleinste Dm die kan (34); die kan ook echt", () => {
    const o = voorbeeldRomp("ladetoren");
    const met = (dm: number) => ja(o, { soort: "ladetoren", dm } as Gereedschap, "");
    for (const dm of [30, 33]) {
      const w = nee(met(dm), { soort: "ladetoren", lade: {} } as Gereedschap, "");
      expect([w.reden, w.remedie, w.waarden?.dmNodig]).toEqual(["weiger.ladetorenLade.reden.diep", "weiger.ladetorenLade.remedie.diep", 34]);
      expect(plat(w)).toBe(true);
    }
    ja(met(34), { soort: "ladetoren", lade: {} } as Gereedschap, "");
    // andersom: de lade staat er, het middendeel wordt te ondiep
    expect(nee(ja(o, { soort: "ladetoren", lade: {} } as Gereedschap, ""), { soort: "ladetoren", dm: 30 } as Gereedschap, "").reden).toBe("weiger.ladetorenLade.reden.diep");
  });
  it("RP6: de ladetoren heeft rompen, geen bakken; de toren houdt zijn tekst (V574)", () => {
    const w = nee(voorbeeldRomp("ladetoren"), { soort: "basis", basis: "bak" } as Gereedschap, "");
    expect(w.reden).toBe("weiger.basisRompen.reden.ladetoren");
    expect(plat(w)).toBe(true);
    for (const t of talen) expect(t[w.reden]).not.toMatch(/\bbak(ken)?\b|\btrays?\b/i);
  });
  it("ZN2: de reden van te lage zwenkbakken noemt de grens", () => {
    const w = nee(voorbeeldRomp("zwenk"), { soort: "zwenk", hb: 31 } as Gereedschap, "");
    expect(w.reden).toBe("weiger.zwenkHoogte.reden");
    expect(w.waarden?.min).toBe(32);
    for (const t of talen) expect(t[w.reden]).toContain("{min}");
  });
  it("SF1, V334: de chip Schuifdeksel in een zwenkbak en in een bak van de toren kiest een wand die in het hele ontwerp kan", () => {
    const chip = (o: Ontwerp, pad: string) => klepKeuzes(o, pad).find((k) => k.waarde === "schuif")!;
    for (const [o, pad, kant] of [
      [voorbeeldRomp("zwenk"), LINKS, "links"],
      [voorbeeldRomp("zwenk"), RECHTS, "rechts"],
      [voorbeeldRomp("toren"), "laag2~0.0.0", "rechts"],
    ] as const) {
      const k = chip(o, pad);
      expect(k.weigering, pad).toBeUndefined();
      expect(k.gereedschap).toMatchObject({ soort: "dek", dek: { soort: "schuif", kant } });
      expect(isWeigering(pasToe(o, k.gereedschap as Gereedschap, pad)), pad).toBe(false);
    }
  });
});

describe("KB5, LO2 (O-096-30): de rompen van de ladetoren op een verschillende stand", () => {
  it("geen twee kartondelen van de twee rompen raken elkaar bij elk paar standen (0 tot 110°, dicht bij de dichte stand fijner)", () => {
    const r = berekenTemplate(voorbeeldRomp("ladetoren"));
    const lt = r.modulair!.ladetoren!;
    const max = lt.maxHoek / ((Math.abs(r.scharnieren![0]!.hoek) * 180) / Math.PI);
    const [a, b] = lt.rompen.map((x) => x.scharnier);
    const vast = r.blokken.filter((x) => x.materiaal === "karton" && !x.volgt);
    const van = (id: string) => new Set(r.scharnieren!.find((s) => s.id === id)!.blokken);
    const [A, B] = [van(a!), van(b!)];
    // per stand van één romp zijn delen in de ruimte; daarna elk paar standen
    const F = [0, 0.01, 0.02, 0.05, 0.1, 0.2, 0.4, 0.6, 0.8, 1].map((f) => f * max);
    const op = (wie: Set<string>, id: string) => F.map((f) => standVan(r, { ...DICHT, scharnieren: { [id]: f } }, vast.filter((x) => wie.has(x.id))));
    const [pa, pb] = [op(A, a!), op(B, b!)];
    const huls = (l: Blok3D[]) => omhulling(l);
    const fout: string[] = [];
    pa.forEach((la, i) =>
      pb.forEach((lb, j) => {
        const hb = huls(lb);
        for (const x of la.filter((k) => k.max[0] > hb.min[0] && k.min[0] < hb.max[0])) for (const y of lb) if (overlapDiepte(x, y) > KB5_GRENS) fout.push(`${x.id}|${y.id} ${i},${j}`);
      }),
    );
    expect([pa[0]!.length > 5, pb[0]!.length > 5]).toEqual([true, true]);
    expect(fout).toEqual([]);
  });
});

describe("V576, V580 (O-096-30): de naam van een botsend deel in een romp", () => {
  it("een klep in bak 2 van de toren die iets raakt (met de hand gemaakt paar): de regel noemt haar romp, nummer 2, en haar code", () => {
    const o = bouw(voorbeeldRomp("torenDeksel"), [[{ soort: "dek", dek: { soort: "klep", kant: "achter" } }, "laag2~0.0.0"]]);
    const r = berekenTemplate(o);
    const klep = r.blokken.find((b) => b.code === "KL1T2")!;
    const wand = r.blokken.find((b) => b.materiaal === "karton" && b.id !== klep.id)!;
    const [regel] = botsRegels(o, r, [{ a: klep.id, b: wand.id, diep: 1, deel: "alles", bij: 0.5 }]);
    expect([regel!.a, regel!.b].find((d) => d.code === "KL1T2")!.romp).toMatchObject({ nummer: 2 });
  });
  it("de romp staat vooraan, één keer, met de naam en de code", () => {
    expect(deelMetRomp("Bak 3", "Klep · Bak 3 (KL1T3)")).toBe("Bak 3 · Klep (KL1T3)");
    expect(deelMetRomp("Zwenkbak links", "Wand met gat · Zwenkbak (WG1Z)")).toBe("Zwenkbak links · Wand met gat (WG1Z)");
    expect(deelMetRomp("Zwenkbak links", "Bodem zwenkbak (AZ)")).toBe("Zwenkbak links · Bodem zwenkbak (AZ)");
    expect(readFileSync("src/boxbuilder/ui/studio/Studio.svelte", "utf8")).toContain("deelMetRomp(");
  });
});

describe("O-096-67 (open): een klep met een knop en het scharnier links boven een lade in de ladetoren", () => {
  it("het gereedschap maakt haar niet (LC2): zij staat alleen in een bestand dat met de hand is gemaakt", () => {
    const o = voorbeeldRomp("ladetoren");
    expect(nee(o, { soort: "dek", dek: { soort: "klep", kant: "links", greep: "knop" } } as Gereedschap, "0.0.4").reden).toBe("weiger.ladeDek.reden");
  });
});
