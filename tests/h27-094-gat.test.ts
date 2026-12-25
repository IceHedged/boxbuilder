// Bouwplan 0.9, ronde 0.9.3 "vrije vorm" (versie 0.9.4), stap C, deel C3: het vrije gat in een wand of een schot (VV4,
// VV5, V366, V379 gatVorm, V380, V386). MT50: eerst rood (Niveau.gaten werd nog niet gebouwd). De voorbeelden van 27.27
// komen uit de echte uitvoer: `cellenVan`, `kaderFouten`, `pasToe`, `berekenTemplate`, de stuklijst, de uitslag en de
// aftekentekening.
import { describe, expect, it } from "vitest";
import type { Modulair, Niveau, VrijGat } from "../src/boxbuilder/kern/modulair/boom";
import { cellenVan } from "../src/boxbuilder/kern/modulair/cellen";
import { kaderFouten } from "../src/boxbuilder/kern/modulair/kaders";
import { isWeigering, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld, VOORBEELDEN, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { MODULAIR } from "../src/boxbuilder/kern/modulair/bouw";
import { plaatToevoeging } from "../src/boxbuilder/kern/bouwstenen/opening";
import type { Vorm } from "../src/boxbuilder/kern/bouwstenen/vorm";
import { vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { stukNaden, stukRanden } from "../src/boxbuilder/kern/stuk";
import { overlapVolume } from "../src/boxbuilder/kern/instructie/geometrie";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { kartonAftekeningen } from "../src/boxbuilder/kern/kartonindeling";
import { gatenOpVel } from "../src/boxbuilder/teken/aftekentekening";
import { snijoverzicht } from "../src/boxbuilder/kern/snijoverzicht";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { metNiveau, metRuimte, tweeRijen, tweeVakken, vastgezet } from "./helpers/ontwerpen-093";
import { voorbladTemplate } from "../src/boxbuilder/teken/handleiding";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { vertaal, vul } from "../src/i18n";

/** Een tekst uit nl.json met de waarden ingevuld (een waarde die een sleutel is, wordt vertaald; een getal met een komma). */
const vt = (s: string, w: Record<string, string | number> = {}) => vul(vertaal("nl", s as never), Object.fromEntries(Object.entries(w).map(([k, v]) => [k, typeof v === "number" ? String(v).replace(".", ",") : vertaal("nl", v as never)])));

// MT55, V423 (stap F): de kaart vrijeVorm heeft een vrij gat (in een schot); de andere voorbeelden geen
const VOORBEELD_NAMEN = (Object.keys(VOORBEELDEN) as VoorbeeldNaam[]).filter((n) => n !== "vrijeVorm");
const cirkel = (x = 102, y = 36, d = 30): Vorm => ({ vorm: "cirkel", x, y, l: d, b: d });
const gat = (vorm: Vorm, kant: VrijGat["kant"] = "voor", schot?: true): VrijGat => ({ kant, vorm, ...(schot ? { schot } : {}) });
/** De Lege basisdoos met vrije gaten in de enige cel (vak 1, niveau 1). */
const leegMet = (...gaten: VrijGat[]): Ontwerp => metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, gaten }));
const cel = (o: Ontwerp, pad: string) => cellenVan(o).find((c) => c.pad === pad)!;
const codes = (o: Ontwerp) => kaderFouten(o).map((f) => f.code);
const heen = (o: Ontwerp) => {
  const r = leesOntwerp(schrijfOntwerp(o));
  if (!r.ok) throw new Error(JSON.stringify(r));
  return r.ontwerp;
};
/** Een bolle veelhoek (tegen de klok in, of met de klok mee): geen enkele draai de andere kant op. */
const bol = (p: [number, number][]) => {
  const k = p.map((a, i) => {
    const b = p[(i + 1) % p.length]!;
    const c = p[(i + 2) % p.length]!;
    return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
  });
  return k.every((x) => x >= -1e-6) || k.every((x) => x <= 1e-6);
};
const oppervlak = (p: [number, number][]) => Math.abs(p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1], 0) / 2);

describe("VV5, OP3, V380: het vrije gat in de cel (cellenVan) en de kaders", () => {
  it("het cirkelgat Ø 30 midden in de wand B voor (x 102, y 36): de omvattende rechthoek 87 … 117 × 21 … 51 op de plaat B2 204 × 72", () => {
    const g = cel(leegMet(gat(cirkel())), "0.0.0").gaten!;
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ plaat: "B2", maat: { lengte: 204, hoogte: 72 }, gebied: { x0: 87, x1: 117, y0: 21, y1: 51 } });
    expect(g[0]!.weigering).toBeUndefined();
    // VV2: de omtrek heeft 36 punten; 21 boven de onderrand en 87 van de zijrand (≥ 8)
    expect(g[0]!.omtrek).toHaveLength(36);
    expect(kaderFouten(leegMet(gat(cirkel())))).toEqual([]);
  });

  it("een gat in de wand links (C1) en in de wand achter (B1): de plaat van die wand", () => {
    expect(cel(leegMet(gat(cirkel(60, 36), "links")), "0.0.0").gaten![0]).toMatchObject({ plaat: "C1", maat: { lengte: 130, hoogte: 72 } });
    expect(cel(leegMet(gat(cirkel(), "achter")), "0.0.0").gaten![0]!.plaat).toBe("B1");
  });

  it("OP3: minder dan 8 tot de rand of 10 tot een ander gat: gatRand; kleiner dan 20: gatKlein (met vak en niveau)", () => {
    expect(kaderFouten(leegMet(gat(cirkel(102, 20))))).toEqual([{ code: "gatRand", pad: "0.0.0", waarden: { vak: 1, niveau: 1 } }]);
    expect(codes(leegMet(gat(cirkel(15, 36))))).toEqual(["gatRand"]);
    expect(codes(leegMet(gat(cirkel(102, 36, 15))))).toEqual(["gatKlein"]);
    expect(codes(leegMet(gat({ vorm: "rechthoek", x: 102, y: 36, l: 40, b: 19.5 })))).toEqual(["gatKlein"]);
    // twee gaten 5 uit elkaar (en 10 uit elkaar: goed)
    expect(codes(leegMet(gat(cirkel(80)), gat(cirkel(115))))).toEqual(["gatRand"]);
    expect(codes(leegMet(gat(cirkel(80)), gat(cirkel(120))))).toEqual([]);
    // precies 8 tot de rand mag
    expect(codes(leegMet(gat(cirkel(102, 23))))).toEqual([]);
  });

  it("V366: niet in de wand van een deurtje of een lade en niet in een schot met een deurtje: gatDeur", () => {
    const o = metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, deur: { kant: "voor", scharnier: "links" }, gaten: [gat(cirkel(30, 36, 20))] }));
    expect(codes(o)).toContain("gatDeur");
    const lade = metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, module: { soort: "lade", kant: "voor" } as Niveau["module"], gaten: [gat(cirkel())] }));
    expect(codes(lade)).toContain("gatDeur");
    // een deurtje in de andere wand: goed
    const ander = metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, deur: { kant: "achter", scharnier: "links" }, gaten: [gat(cirkel())] }));
    expect(codes(ander)).not.toContain("gatDeur");
    // het schot SK1 met een deurtje (vak 2) en een gat in hetzelfde schot vanuit vak 1
    const schot = metRuimte("leeg", { vakindeling: tweeVakken([2, 1]), inhoud: { "0.1": [{ dek: { soort: "vast" }, deur: { kant: "links", scharnier: "links", schot: true } }], "0.0": [{ gaten: [gat(cirkel(60, 30), "rechts", true)] }] } });
    expect(codes(schot)).toContain("gatDeur");
  });

  it("V379: niet in een plaat met een eigen vorm (de lage wand van een schuifdeksel): gatVorm", () => {
    const o = metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, dek: { soort: "schuif", kant: "voor" }, gaten: [gat(cirkel(102, 30))] }));
    expect(codes(o)).toContain("gatVorm");
    // de plaat wordt niet gebouwd met het gat (geen fout in gatBlokken)
    expect(() => berekenTemplate(o)).not.toThrow();
  });

  it("voorstel: een gat dat geen wand of schot van een cel van de doos raakt: gatPlaats", () => {
    // twee vakken: de rechterwand raakt vak 1 niet; geen schot aan de linkerkant
    const o = metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: { "0.0": [{ gaten: [gat(cirkel(60, 36), "rechts")] }] } });
    expect(codes(o)).toEqual(["gatPlaats"]);
    expect(codes(metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: { "0.0": [{ gaten: [gat(cirkel(60, 30), "links", true)] }] } }))).toEqual(["gatPlaats"]);
    // de methode kruis: niet in een schot
    expect(codes(metRuimte("leeg", { vakindeling: { ...tweeVakken([1, 1]), methode: "kruis" }, inhoud: { "0.0": [{ gaten: [gat(cirkel(60, 30), "rechts", true)] }] } }))).toEqual(["gatPlaats"]);
    // een losse bak
    const bak: Niveau = { module: { soort: "bak", ruimte: { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ gaten: [gat(cirkel(50, 20, 20))] }] } } } };
    expect(codes(metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, () => bak))).toEqual(["gatPlaats"]);
  });

  it("MR22: het gereedschap Gat: een gat dat niet mag, komt niet in het ontwerp; null haalt het weg", () => {
    const o = voorbeeld("leeg", "nl");
    const goed = pasToe(o, { soort: "gat", gat: gat(cirkel()) }, "0.0.0");
    expect(isWeigering(goed)).toBe(false);
    expect((goed as Ontwerp).modulair!.ruimte.inhoud["0.0"]![0]!.gaten).toEqual([gat(cirkel())]);
    const rand = pasToe(o, { soort: "gat", gat: gat(cirkel(102, 15)) }, "0.0.0");
    expect(rand).toEqual({ reden: "weiger.gatRand.reden", remedie: "weiger.gatRand.remedie", waarden: { vak: 1, niveau: 1 } });
    expect(isWeigering(pasToe(o, { soort: "gat", gat: gat(cirkel(102, 36, 10)) }, "0.0.0"))).toBe(true);
    // een tweede gat, dan het eerste vervangen, dan weg
    const twee = pasToe(goed as Ontwerp, { soort: "gat", gat: gat(cirkel(40, 36, 20), "achter") }, "0.0.0") as Ontwerp;
    expect(twee.modulair!.ruimte.inhoud["0.0"]![0]!.gaten).toHaveLength(2);
    const anders = pasToe(twee, { soort: "gat", gat: gat(cirkel(150)), index: 0 }, "0.0.0") as Ontwerp;
    expect(anders.modulair!.ruimte.inhoud["0.0"]![0]!.gaten![0]!.vorm.x).toBe(150);
    const weg = pasToe(anders, { soort: "gat", gat: null, index: 1 }, "0.0.0") as Ontwerp;
    expect(weg.modulair!.ruimte.inhoud["0.0"]![0]!.gaten).toHaveLength(1);
    const leeg = pasToe(weg, { soort: "gat", gat: null }, "0.0.0") as Ontwerp;
    expect(leeg.modulair!.ruimte.inhoud["0.0"]?.[0]?.gaten).toBeUndefined();
    // daarna een lade in dezelfde wand: gatDeur
    const lade = pasToe(goed as Ontwerp, { soort: "lade", kant: "voor" }, "0.0.0");
    expect(lade).toMatchObject({ reden: "weiger.gatDeur.reden" });
  });

  it("G21: het veld gaten gaat door het bestand; zonder gaten blijft alles als in 0.9.3", () => {
    const o = leegMet(gat(cirkel()), gat({ vorm: "ovaal", x: 40, y: 36, l: 30, b: 40, draai: 30 }, "achter"));
    expect(heen(o).modulair).toEqual(o.modulair);
    for (const naam of VOORBEELD_NAMEN) {
      const r = berekenTemplate(voorbeeld(naam, "nl"));
      expect(r.modulair?.vrijeGaten, naam).toBeUndefined();
      expect(cellenVan(voorbeeld(naam, "nl")).every((c) => c.gaten === undefined), naam).toBe(true);
    }
  });
});

describe("VV4, V386: de plaat met een vrij gat in 3D", () => {
  const o = leegMet(gat(cirkel()));
  const r = berekenTemplate(o);
  const stukken = r.blokken.filter((b) => b.stuk === "B2");

  it("de stukken van B2: elk een bol prisma (as 2), samen de plaat zonder het gat; één stuk, geen naad", () => {
    expect(r.blokken.some((b) => b.id === "B2")).toBe(false);
    expect(stukken.length).toBeGreaterThan(1);
    expect(stukken.every((b) => b.prisma?.as === 2 && b.id.startsWith("B2-v") && b.code === "WG1")).toBe(true);
    for (const b of stukken) expect(bol(b.prisma!.punten), b.id).toBe(true);
    const som = stukken.reduce((s, b) => s + oppervlak(b.prisma!.punten), 0);
    const cirkelOpp = (36 / 2) * 15 * 15 * Math.sin((2 * Math.PI) / 36);
    expect(som).toBeCloseTo(204 * 72 - cirkelOpp, 3);
    // de dikte is die van de wand
    const voor = voorbeeld("leeg", "nl");
    const B2 = berekenTemplate(voor).blokken.find((b) => b.id === "B2")!;
    for (const b of stukken) expect([b.min[2], b.max[2]]).toEqual([B2.min[2], B2.max[2]]);
    expect(stukRanden(r.blokken).get(stukken[0]!.id)!.length).toBeGreaterThan(0);
  });

  it("VV4: 4 + 36 randvlakken (de zijvlakken buiten de naden, per vlak in de ruimte) en minder dan 3000 vlakken (TV1)", () => {
    const naden = stukNaden(r.blokken);
    const vlakken = new Set<string>();
    for (const b of stukken)
      for (const v of vlakkenVan(b)) {
        if (naden.get(`${b.id}#${v.index}`) === "binnen" || Math.abs(v.normaal[2]) > 0.99) continue;
        const d = v.normaal[0] * v.punten[0]![0] + v.normaal[1] * v.punten[0]![1] + v.normaal[2] * v.punten[0]![2];
        vlakken.add([...v.normaal, d].map((x) => (Math.round(x * 1e4) / 1e4 + 0).toFixed(4)).join(","));
      }
    expect(vlakken.size).toBe(4 + 36);
    expect(r.blokken.reduce((s, b) => s + vlakkenVan(b).length, 0)).toBeLessThan(3000);
  });

  it("BC2, BC3: door het gat kijk je heen (een blok in het gat overlapt geen stuk); een blok in het karton wel", () => {
    const B2 = berekenTemplate(voorbeeld("leeg", "nl")).blokken.find((b) => b.id === "B2")!;
    const x0 = B2.min[0] + 102;
    const y0 = B2.min[1] + 36;
    const proef = (dx: number, dy: number, h: number, v = h): Blok3D => ({ id: "proef", code: "x", groep: "x", materiaal: "karton", min: [x0 + dx - h, y0 + dy - v, B2.min[2] - 1], max: [x0 + dx + h, y0 + dy + v, B2.max[2] + 1] });
    expect(stukken.reduce((s, b) => s + overlapVolume(proef(0, 0, 10), b), 0)).toBe(0);
    // een smalle staaf tot 14 van het midden (de veelhoek van 36 zijden ligt ten minste 14,94 van het midden)
    expect(stukken.reduce((s, b) => s + overlapVolume(proef(0, 0, 1, 14), b), 0)).toBe(0);
    expect(stukken.reduce((s, b) => s + overlapVolume(proef(0, 0, 14, 1), b), 0)).toBe(0);
    expect(stukken.reduce((s, b) => s + overlapVolume(proef(0, 22, 3), b), 0)).toBeGreaterThan(0);
    expect(stukken.reduce((s, b) => s + overlapVolume(proef(0, 0, 1, 16), b), 0)).toBeGreaterThan(0);
  });

  it("een gat in de wand links: de stukken liggen in het vlak van C1 (as 0)", () => {
    const rl = berekenTemplate(leegMet(gat(cirkel(65, 36), "links")));
    const st = rl.blokken.filter((b) => b.stuk === "C1");
    expect(st.length).toBeGreaterThan(1);
    expect(st.every((b) => b.prisma?.as === 0)).toBe(true);
  });
});

describe("VV5, OP4: de stuklijst en de bekleding", () => {
  const o = leegMet(gat(cirkel()));
  const r = berekenTemplate(o);

  it("de plaat B voor wordt WG1 204 × 72 met gat (cirkel) 30 × 30; B blijft één keer", () => {
    expect(r.karton.find((k) => k.code === "B")!.aantal).toBe(1);
    const wg = r.karton.find((k) => k.code === "WG1")!;
    expect(wg).toMatchObject({ lengte: 204, breedte: 72, aantal: 1, gaten: [{ x: 87, y: 21, l: 30, b: 30, vorm: cirkel() }] });
    expect(wg.gaten![0]!.omtrek).toHaveLength(36);
    const t = plaatToevoeging(wg)!;
    expect(t).toEqual({ sleutel: "stuklijst.metGatVorm", waarden: { vorm: "vorm.cirkel", l: 30, b: 30 } });
    expect(`${wg.lengte} × ${wg.breedte} ${vt(t.sleutel, t.waarden)}`).toBe("204 × 72 met gat (cirkel) 30 × 30");
    // OP4: een rechthoek houdt "met gat l × b"
    const rh = berekenTemplate(leegMet(gat({ vorm: "rechthoek", x: 102, y: 36, l: 40, b: 30 }))).karton.find((k) => k.code === "WG1")!;
    const tr = plaatToevoeging(rh)!;
    expect(vt(tr.sleutel, tr.waarden)).toBe("met gat 40 × 30");
    // een ovaal en een afgeronde rechthoek
    for (const [vorm, naam] of [["ovaal", "ovaal"], ["afgerond", "afgeronde rechthoek"]] as const) {
      const k = berekenTemplate(leegMet(gat({ vorm, x: 102, y: 36, l: 40, b: 30 }))).karton.find((x) => x.code === "WG1")!;
      const tk = plaatToevoeging(k)!;
      expect(vt(tk.sleutel, tk.waarden)).toBe(`met gat (${naam}) 40 × 30`);
    }
  });

  it("de stuklijst (maakStuklijst) en het snijoverzicht: een cirkel en een rechthoek met dezelfde omvattende rechthoek zijn twee regels", () => {
    const s = effectieveStuklijst(o, r);
    expect(s.karton.find((d) => d.code === "WG1")!.gaten![0]!.vorm).toEqual(cirkel());
    const rh = berekenTemplate(leegMet(gat({ vorm: "rechthoek", x: 102, y: 36, l: 30, b: 30 }, "achter"), gat(cirkel())));
    const regels = snijoverzicht(effectieveStuklijst(o, rh)).filter((x) => x.lengte === 204 && x.gaten?.length);
    expect(regels).toHaveLength(2);
  });

  it("VV3: de uitslag van bak.buiten heeft de omtrek van het gat als vouwlijn (36) en 19 inkepingen; het binnenkruis snijdt de cirkel", () => {
    const buiten = r.bekleding.find((v) => v.id === "bak.buiten")!;
    expect(buiten.openingen).toEqual([{ wand: "voor", z0: 21, z1: 51, x0: 87, x1: 117, vorm: cirkel() }]);
    expect(r.blokken.filter((b) => buiten.blokken.some((z) => z.id === b.id)).some((b) => b.stuk === "B2")).toBe(true);
    const u = uitslagenPerVlak(o, alleVlakken(o, r), r.blokken).find((x) => x.vlak.id === "bak.buiten")!;
    const deel = u.opties[0]!.delen[0]!.uitslag!;
    expect(deel.gatRanden).toHaveLength(36);
    // VV3: 19 inkepingen van 14 (de flap is 15: de hele cirkel; van 15 tot 1 van de rand)
    const lang = (l: { van: { x: number; y: number }; naar: { x: number; y: number } }) => Math.hypot(l.van.x - l.naar.x, l.van.y - l.naar.y);
    expect(deel.naDrogenSnijden.filter((l) => Math.abs(lang(l) - 14) < 1e-6)).toHaveLength(19);
    const binnen = uitslagenPerVlak(o, alleVlakken(o, r), r.blokken).find((x) => x.vlak.id === "bak.binnen")!;
    // V93: het binnenpapier wordt na het drogen gelijk met de rand van het gat gesneden: de cirkel (36 zijden), niet de rechthoek
    const sneden = binnen.opties[0]!.delen.flatMap((d) => d.uitslag!.naDrogenSnijden);
    expect(sneden).toHaveLength(36);
  });

  it("OP5: de aftekentekening: de plaatsmaten van de omvattende rechthoek (87, 21) en de vorm 1:1 (36 punten)", () => {
    const wg = r.karton.find((k) => k.code === "WG1")!;
    const a = kartonAftekeningen([wg])[0]!;
    const op = gatenOpVel(a, { karton: [wg] });
    expect(op.map((x) => [x.vanLinks, x.vanOnder, x.l, x.b, x.soort])).toEqual([[87, 21, 30, 30, "gat"]]);
    expect(op[0]!.omtrek).toHaveLength(36);
    // de omtrek ligt rond het midden: elk punt 15 van het midden
    for (const q of op[0]!.omtrek) expect(Math.hypot(q.x - op[0]!.midden.x, q.y - op[0]!.midden.y)).toBeCloseTo(15, 6);
  });

  it("de hele keten loopt: het bouwplan, de onderdelen, de invarianten en de handleiding van de doos met het gat", () => {
    expect(() => MODULAIR.bouwplan(r, r.bekleding)).not.toThrow();
    expect(onderdelenVan(r).fouten).toEqual([]);
    expect(invarianten(r)).toEqual([]);
    expect(handleidingStappen(o, r).length).toBeGreaterThan(0);
    expect(r.modulair!.vrijeGaten).toEqual([{ kant: "voor", pad: "0.0.0", plaat: "B2", gat: expect.objectContaining({ x: 87, y: 21, l: 30, b: 30 }) }]);
  });
});

describe("VV5, V380: het vrije gat in een schot", () => {
  // twee vakken (doorlopend): het korte schot SK1 tussen vak 1 en vak 2; het gat aan de rechterkant van vak 1
  const o = metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: { "0.0": [{ gaten: [gat(cirkel(60, 30), "rechts", true)] }] } });

  it("de plaat is het schot SK1 (gezien van links: x vanaf achter); geen kader", () => {
    const g = cel(o, "0.0.0").gaten![0]!;
    expect(g.plaat).toBe("SK1");
    expect(g.gebied).toEqual({ x0: 45, x1: 75, y0: 15, y1: 45 });
    expect(kaderFouten(o)).toEqual([]);
  });

  it("SO1 Schot met gat, in stukken (as 0); het schotpapier blijft even groot; de onderdelen kennen het schot", () => {
    const r = berekenTemplate(o);
    expect(r.karton.some((k) => k.code === "SK")).toBe(false);
    const so = r.karton.find((k) => k.code === "SO1")!;
    expect(so).toMatchObject({ aantal: 1, gaten: [{ x: 45, y: 15, l: 30, b: 30 }] });
    const st = r.blokken.filter((b) => b.stuk === "SK1");
    expect(st.length).toBeGreaterThan(1);
    expect(st.every((b) => b.prisma?.as === 0 && b.code === "SO1")).toBe(true);
    expect(r.bekleding.find((v) => v.id === "schotten")!.extra!.schotten!.map((x) => x.code)).toEqual(["SO1"]);
    expect(vertaal("nl", "deel.modulair.SO#" as never)).toBe("Schot met gat");
    expect(invarianten(r)).toEqual([]);
    const { onderdelen, fouten } = onderdelenVan(r);
    expect(fouten).toEqual([]);
    const schot = onderdelen.find((d) => d.blokken.some((id) => id.startsWith("SK1-v")));
    expect(schot).toBeDefined();
    expect(st.every((b) => schot!.blokken.includes(b.id))).toBe(true);
  });
});

describe("G22: oude ontwerpen", () => {
  it("geen enkel voorbeeld heeft een vrij gat; de kaders blijven gelijk", () => {
    for (const naam of VOORBEELD_NAMEN) {
      const o = voorbeeld(naam, "nl") as Ontwerp & { modulair?: Modulair };
      expect(kaderFouten(o).filter((f) => f.code.startsWith("gat")), naam).toEqual([]);
    }
  });
});

// Herstel na nakijken (deel C3): de omvattende rechthoek van een veelhoek, de magneetinkepingen van de plaat, de wand
// met de sluiting van de basis magneet (voorstel gatSluiting) en de draai in het snijoverzicht.
describe("herstel C3: OP3 met de echte omtrek van een veelhoek", () => {
  const veelhoek = (punten: [number, number][] | undefined, x = 102, y = 36): Vorm => ({ vorm: "veelhoek", x, y, l: 30, b: 30, ...(punten ? { punten } : {}) });

  it("OP3: een veelhoek die buiten l × b valt, wordt getoetst met haar omtrek: gatRand; zij wordt niet gebouwd", () => {
    const groot = veelhoek([[-50, -50], [50, -50], [50, 50], [-50, 50]]);
    const o = leegMet(gat(groot));
    expect(heen(o).modulair).toEqual(o.modulair);
    expect(cel(o, "0.0.0").gaten![0]!.gebied).toEqual({ x0: 52, x1: 152, y0: -14, y1: 86 });
    expect(codes(o)).toEqual(["gatRand"]);
    const r = berekenTemplate(o);
    expect(r.karton.some((k) => k.code === "WG1")).toBe(false);
    expect(invarianten(r)).toEqual([]);
  });

  it("OP3: de omvattende rechthoek van een veelhoek is die van haar punten (niet l × b)", () => {
    const drie = veelhoek([[-20, -10], [20, -10], [0, 15]]);
    expect(cel(leegMet(gat(drie)), "0.0.0").gaten![0]!.gebied).toEqual({ x0: 82, x1: 122, y0: 26, y1: 51 });
    expect(codes(leegMet(gat(drie)))).toEqual([]);
    // de cirkel Ø 30 blijft 87 … 117 × 21 … 51 (VV5)
    expect(cel(leegMet(gat(cirkel())), "0.0.0").gaten![0]!.gebied).toEqual({ x0: 87, x1: 117, y0: 21, y1: 51 });
  });

  it("OP3, VV2: een veelhoek zonder punten, met 2 punten of op één lijn is geen gat: gatKlein", () => {
    expect(codes(leegMet(gat(veelhoek(undefined))))).toEqual(["gatKlein"]);
    expect(codes(leegMet(gat(veelhoek([]))))).toEqual(["gatKlein"]);
    expect(codes(leegMet(gat(veelhoek([[-15, -15], [15, 15]]))))).toEqual(["gatKlein"]);
    expect(codes(leegMet(gat(veelhoek([[-15, -15], [0, 0], [15, 15]]))))).toEqual(["gatKlein"]);
    expect(berekenTemplate(leegMet(gat(veelhoek([[-15, -15], [15, 15]])))).karton.some((k) => k.code === "WG1")).toBe(false);
  });
});

describe("herstel C3: de basis magneet (MG20, PN2)", () => {
  const met = (naam: VoorbeeldNaam, kant: VrijGat["kant"], vorm = cirkel(100, 36, 20)) => metNiveau(voorbeeld(naam, "nl"), "0.0", 0, (n) => ({ ...n, gaten: [gat(vorm, kant)] }));

  it("MG20: een gat in de achterwand (B1): WG1 krijgt geen magneetinkepingen; B houdt die van B2", () => {
    const zonder = berekenTemplate(voorbeeld("magneetInzet", "nl"));
    const B0 = zonder.karton.find((k) => k.code === "B")!;
    expect(B0.inkepingen?.length).toBeGreaterThan(0);
    expect(B0.inkepingen!.every((k) => k.blok === "B2")).toBe(true);
    const o = met("magneetInzet", "achter");
    expect(codes(o)).toEqual([]);
    const r = berekenTemplate(o);
    const wg = r.karton.find((k) => k.code === "WG1")!;
    expect(wg.aantal).toBe(1);
    expect(wg.inkepingen).toBeUndefined();
    expect(r.karton.find((k) => k.code === "B")).toMatchObject({ aantal: 1, inkepingen: B0.inkepingen });
    // de magneten blijven in B2
    expect(r.magneet!.wand).toBe("B2");
    expect(r.blokken.some((b) => b.id === "B2")).toBe(true);
    expect(invarianten(r)).toEqual([]);
    expect(handleidingStappen(o, r).length).toBeGreaterThanOrEqual(handleidingStappen(voorbeeld("magneetInzet", "nl"), zonder).length);
  });

  it("voorstel gatSluiting: geen vrij gat in de voorwand met de magneten, de folie of de lus; ver van de sluiting ook niet", () => {
    for (const naam of ["magneetInzet", "magneetPen", "magneetFolie"] as const) {
      expect(codes(met(naam, "voor")), naam).toEqual(["gatSluiting"]);
      expect(codes(met(naam, "voor", cirkel(102, 48, 20))), naam).toEqual(["gatSluiting"]);
      // het gat wordt niet gebouwd: de sluiting wijst naar een blok dat bestaat
      const r = berekenTemplate(met(naam, "voor"));
      expect(r.karton.some((k) => k.code === "WG1"), naam).toBe(false);
      if (r.magneet) expect(r.blokken.some((b) => b.id === r.magneet!.wand), naam).toBe(true);
      if (r.sluiting) expect(r.blokken.some((b) => b.id === r.sluiting!.lusOp), naam).toBe(true);
      expect(pasToe(voorbeeld(naam, "nl"), { soort: "gat", gat: gat(cirkel(100, 36, 20)) }, "0.0.0"), naam).toMatchObject({ reden: "weiger.gatSluiting.reden" });
      // een andere wand mag
      expect(codes(met(naam, "links", cirkel(55, 36, 20))), naam).toEqual([]);
    }
    expect(vt("weiger.gatSluiting.reden")).toBe("Een vrij gat kan niet in de voorwand met de magneten, de magneetfolie of de lus.");
    expect(vt("weiger.gatPlaats.reden")).toBe("Een vrij gat kan alleen in een buitenwand van de cel of in een schot van de doos (methode doorlopend).");
  });
});

describe("herstel C3: het snijoverzicht draait een vrij gat echt (geen spiegeling)", () => {
  it("een driehoek in een staande plaat (40 × 100): (u, v) → (100 − v, u)", () => {
    const omtrek: [number, number][] = [[10, 20], [30, 20], [10, 60]];
    const regel = { code: "X", label: "X", lengte: 40, breedte: 100, dikte: 2, aantal: 1, gaten: [{ x: 10, y: 20, l: 20, b: 40, vorm: { vorm: "veelhoek", x: 20, y: 40, l: 20, b: 40, punten: [] }, omtrek }] };
    const [s] = snijoverzicht({ karton: [regel], vrij: [], meldingen: [] } as never);
    expect([s!.lengte, s!.breedte]).toEqual([100, 40]);
    expect(s!.gaten![0]).toMatchObject({ x: 40, y: 10, l: 40, b: 20, omtrek: [[80, 10], [80, 30], [40, 10]] });
    // een draai houdt de draairichting (tegen de klok in blijft tegen de klok in); een spiegeling niet
    const kruis = (p: [number, number][]) => (p[1]![0] - p[0]![0]) * (p[2]![1] - p[0]![1]) - (p[1]![1] - p[0]![1]) * (p[2]![0] - p[0]![0]);
    expect(Math.sign(kruis(s!.gaten![0]!.omtrek!))).toBe(Math.sign(kruis(omtrek)));
  });
});

// Deel C10 (vervolg van C3): V398, het deel van de plaat dat bij de cel hoort, en V397 nagelopen. MT50: eerst rood (een
// gat over een schot, achter een steun of richel, of naast een magneetinkeping werd niet geweigerd).
describe("V398: het vrije gat ligt binnen het deel van de plaat van zijn cel", () => {
  const twee = (pad: "0.0" | "0.1", ...gaten: VrijGat[]) => metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: { [pad]: [{ gaten }] } });

  it("de breedte van het vak: ten minste 8 van het schot SK1 (vak 1 tot 98,6, het schot tot 101; op B2 100,8 … 103,2)", () => {
    // vak 1: x1 ten hoogste 100,8 − 8 = 92,8
    expect(codes(twee("0.0", gat(cirkel(82.8, 36, 20))))).toEqual([]);
    expect(kaderFouten(twee("0.0", gat(cirkel(83, 36, 20))))).toEqual([{ code: "gatRand", pad: "0.0.0", waarden: { vak: 1, niveau: 1 } }]);
    // over het schot heen, of helemaal in het andere vak
    expect(codes(twee("0.0", gat(cirkel())))).toEqual(["gatRand"]);
    expect(codes(twee("0.0", gat(cirkel(150, 36, 20))))).toEqual(["gatRand"]);
    // vak 2: x0 ten minste 103,2 + 8 = 111,2
    expect(codes(twee("0.1", gat(cirkel(121.2, 36, 20))))).toEqual([]);
    expect(codes(twee("0.1", gat(cirkel(121, 36, 20))))).toEqual(["gatRand"]);
    // de wand achter (B1) is van buiten gezien gespiegeld: vak 1 ligt rechts (x0 ten minste 111,2)
    expect(codes(twee("0.0", gat(cirkel(121.2, 36, 20), "achter")))).toEqual([]);
    expect(codes(twee("0.0", gat(cirkel(82.8, 36, 20), "achter")))).toEqual(["gatRand"]);
    // het gereedschap weigert (MR22)
    expect(pasToe(metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: {} }), { soort: "gat", gat: gat(cirkel()) }, "0.0.0")).toMatchObject({ reden: "weiger.gatRand.reden" });
  });

  it("een steun achter het gat (de steunen van niveau 2 en de deksteunen aan voor en achter): gatRand", () => {
    const o = (g: VrijGat, i = 0) => metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: { "0.0": i === 0 ? [{ gaten: [g] }, { dek: { soort: "vast" } }] : [{}, { dek: { soort: "vast" }, gaten: [g] }] } });
    expect(codes(o(gat(cirkel(50, 20, 20))))).toEqual(["gatRand"]);
    expect(codes(o(gat(cirkel(50, 50, 20)), 1))).toEqual(["gatRand"]);
    // C1 (links): de koppen van de steunen (x 0,2 … 5,0 en 125 … 129,8 op de plaat) en de hoogte van niveau 1 (tot 35,9)
    expect(codes(o(gat(cirkel(65, 22, 20), "links")))).toEqual([]);
    expect(codes(o(gat(cirkel(23, 22, 20), "links")))).toEqual([]);
    expect(codes(o(gat(cirkel(22.9, 22, 20), "links")))).toEqual(["gatRand"]);
    expect(codes(o(gat(cirkel(107, 22, 20), "links")))).toEqual([]);
    expect(codes(o(gat(cirkel(107.1, 22, 20), "links")))).toEqual(["gatRand"]);
    // de hoogte van het niveau: niveau 1 loopt tot 2,2 + 33,7 = 35,9
    expect(codes(o(gat(cirkel(65, 25.9, 20), "links")))).toEqual([]);
    expect(codes(o(gat(cirkel(65, 26, 20), "links")))).toEqual(["gatRand"]);
    // niveau 2 begint op 35,9: ten minste 8 boven de steun van niveau 2 (x 2,6 … 5,0, tot 35,9) of 8 ernaast
    expect(codes(o(gat(cirkel(65, 50, 20), "links"), 1))).toEqual([]);
    expect(codes(o(gat(cirkel(65, 45, 20), "links"), 1))).toEqual(["gatRand"]);
  });

  it("een richel (niveau 1 vast 50, de richels links en rechts op 39,7 … 51,9 van de plaat): 8 eronder of ernaast", () => {
    const o = (g: VrijGat) => metRuimte("leeg", { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ hoogte: vastgezet(50), gaten: [g] }, { dragerSoort: "richel" }] } });
    expect(codes(o(gat(cirkel(65, 21.7, 20), "links")))).toEqual([]);
    expect(codes(o(gat(cirkel(65, 22, 20), "links")))).toEqual(["gatRand"]);
    // B2: de kop van de richel links (x 2,2 … 4,6)
    expect(codes(o(gat(cirkel(20, 40, 20))))).toEqual(["gatRand"]);
    expect(codes(o(gat(cirkel(102, 40, 20))))).toEqual([]);
    expect(codes(o(gat(cirkel(20, 21.7, 20))))).toEqual([]);
  });

  it("het schot SL1: ten minste 8 van het korte schot dat er aan de andere kant op aansluit", () => {
    // rij 1 één vak, rij 2 twee vakken: SK1 (x 98,6 … 101) sluit aan op SL1; het gat vanuit rij 1 (x vanaf links)
    const o = (x: number) => metRuimte("leeg", { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: { "0.0": [{ gaten: [gat(cirkel(x, 30, 20), "voor", true)] }] } });
    expect(cel(o(80.6), "0.0.0").gaten![0]!.plaat).toBe("SL1");
    expect(codes(o(80.6))).toEqual([]);
    expect(codes(o(81))).toEqual(["gatRand"]);
    expect(codes(o(119))).toEqual([]);
    expect(codes(o(118.5))).toEqual(["gatRand"]);
  });

  it("ten minste 10 van de magneetinkeping van een ladevanger (in B1: 41,75 … 52,25 en 151,75 … 162,25 × 31,75 … 42,25)", () => {
    const o = (g: VrijGat) => metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, module: { soort: "lade", kant: "voor", vanger: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } } as Niveau["module"], gaten: [g] }));
    // de inkepingen in B1 zonder gat (van de rand van de plaat, in de wereldas: B1 van buiten gezien gespiegeld)
    const r0 = berekenTemplate(metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, module: { soort: "lade", kant: "voor", vanger: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } } as Niveau["module"] })));
    expect(r0.vangers![0]).toMatchObject({ wand: "B1", inWand: [{ x: 47, y: 37 }, { x: 157, y: 37 }], inkeping: { l: 10.5, b: 10.5 } });
    expect(codes(o(gat(cirkel(102, 36, 20), "achter")))).toEqual([]);
    expect(codes(o(gat(cirkel(131.75, 36, 20), "achter")))).toEqual([]);
    expect(codes(o(gat(cirkel(132, 36, 20), "achter")))).toEqual(["gatRand"]);
    expect(codes(o(gat(cirkel(72.25, 36, 20), "achter")))).toEqual([]);
    expect(codes(o(gat(cirkel(72, 36, 20), "achter")))).toEqual(["gatRand"]);
    // boven de magneet: 10 in de hoogte is genoeg (42,25 + 10 = 52,25)
    expect(codes(o(gat(cirkel(157, 52.25, 20), "achter")))).toEqual(["gatRand"]);
    expect(codes(o(gat({ vorm: "rechthoek", x: 157, y: 58, l: 20, b: 11.5 }, "achter")))).toEqual(["gatKlein"]);
    // MG9 met een vrij gat: de inkepingen van WG1 meten vanaf de rand van de hele plaat (niet van het stuk), exemplaar 0;
    // de magneet ligt rechts van het gat (in de wereldas: het gat 10 … 30, de eerste magneet in het stuk vanaf 30)
    for (const x of [102, 184]) {
      const og = o(gat(cirkel(x, 36, 20), "achter"));
      expect(codes(og), String(x)).toEqual([]);
      const r = berekenTemplate(og);
      expect(r.vangers![0]!.wand, String(x)).toMatch(/^B1-v\d+$/);
      expect(r.blokken.find((b) => b.id === r.vangers![0]!.wand)!.stuk).toBe("B1");
      expect(r.karton.find((k) => k.code === "WG1")!.inkepingen, String(x)).toEqual([{ x: 47, y: 37, l: 10.5, b: 10.5, diepte: 1.5, exemplaar: 0 }, { x: 157, y: 37, l: 10.5, b: 10.5, diepte: 1.5, exemplaar: 0 }]);
      expect(r.meldingen.filter((m) => m.code.startsWith("magneet")), String(x)).toEqual([]);
      // 3D: de magneet ligt in het blok van de wand op dezelfde plaats als zonder gat
      const m0 = r0.blokken.filter((b) => b.groep === "magneet").map((b) => [b.min, b.max]);
      expect(r.blokken.filter((b) => b.groep === "magneet").map((b) => [b.min, b.max]), String(x)).toEqual(m0);
    }
    // zonder vanger: geen inkeping
    const zonder = metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, module: { soort: "lade", kant: "voor" } as Niveau["module"], gaten: [gat(cirkel(132, 36, 20), "achter")] }));
    expect(codes(zonder)).toEqual([]);
  });

  it("herstel C10: in een schot meet de toets van 10 tot de inkeping vanaf het midden zoals bouwVangers het afrondt (SO1: x 45 en 155)", () => {
    // twee rijen (doorlopend), in rij 2 een lade voor met vanger: de achtergrens is SL1; het gat in SL1 vanuit rij 1
    const lade = { soort: "lade", kant: "voor", vanger: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } } as Niveau["module"];
    const o = (x?: number) => metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: { "1.0": [{ module: lade }], ...(x === undefined ? {} : { "0.0": [{ gaten: [gat(cirkel(x, 30, 20), "voor", true)] }] }) } });
    // de inkepingen in de stuklijst: 39,75 … 50,25 en 149,75 … 160,25 (op 0,5 afgerond vanaf het begin van het schotblok)
    expect(berekenTemplate(o()).karton.find((k) => k.code === "SL")!.inkepingen).toEqual([{ x: 45, y: 35, l: 10.5, b: 10.5, diepte: 1.5, exemplaar: 0 }, { x: 155, y: 35, l: 10.5, b: 10.5, diepte: 1.5, exemplaar: 0 }]);
    // x 70,05: het gat op 60,05, 9,8 van de inkeping (minder dan 10, OP3); x 70,25: precies 10
    expect(codes(o(70.05))).toEqual(["gatRand"]);
    expect(codes(o(70.25))).toEqual([]);
    expect(codes(o(129.75))).toEqual([]);
    expect(codes(o(129.8))).toEqual(["gatRand"]);
    // de stuklijst (SO1) zet het gat en de inkepingen in dezelfde plaat: 60,25 − 50,25 = 10
    const so = berekenTemplate(o(70.25)).karton.find((k) => k.code === "SO1")!;
    expect(so.gaten![0]).toMatchObject({ x: 60.25, l: 20 });
    expect(so.inkepingen!.map((k) => k.x)).toEqual([45, 155]);
  });

  it("herstel C10: een schot meet vanaf zijn begin (V380), van welke kant de cel ook ligt; SK1 in rij 2 rondt af vanaf het begin van de rij", () => {
    // rij 2 (aandeel 3) met twee vakken; in vak 2 een lade rechts met vanger: de achtergrens is SK1 (95 lang, inkeping x 43,5)
    const lade = { soort: "lade", kant: "rechts", vanger: { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } } as Niveau["module"];
    const vi: Modulair["ruimte"]["vakindeling"] = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 3, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] };
    const o = (pad: "1.0" | "1.1", x?: number) => {
      const g = x === undefined ? {} : { gaten: [gat(cirkel(x, 30, 20), pad === "1.0" ? "rechts" : "links", true)] };
      return metRuimte("leeg", { vakindeling: vi, inhoud: pad === "1.1" ? { "1.1": [{ module: lade, ...g }] } : { "1.1": [{ module: lade }], "1.0": [g] } });
    };
    const sk = berekenTemplate(o("1.0")).karton.find((k) => k.code === "SK")!;
    expect(sk.inkepingen).toEqual([{ x: 43.5, y: 35, l: 10.5, b: 10.5, diepte: 1.5, exemplaar: 0 }]);
    // het gat ten minste 10 van 38,25 … 48,75, van beide kanten van het schot dezelfde x (de cel links of rechts ervan)
    for (const pad of ["1.0", "1.1"] as const) {
      expect(codes(o(pad, 18.25)), pad).toEqual([]);
      expect(codes(o(pad, 18.3)), pad).toEqual(["gatRand"]);
      expect(codes(o(pad, 68.75)), pad).toEqual([]);
      expect(codes(o(pad, 68.7)), pad).toEqual(["gatRand"]);
    }
    // de stuklijst: het gat 8,25 … 28,25, de inkeping vanaf 38,25
    const so = berekenTemplate(o("1.0", 18.25)).karton.find((k) => k.code === "SO1")!;
    expect(so.gaten![0]).toMatchObject({ x: 8.25, l: 20 });
    expect(so.inkepingen!.map((k) => k.x)).toEqual([43.5]);
  });

  it("herstel C10: SL1 vanuit rij 2 (kant achter) ziet het korte schot van rij 1 op dezelfde x als vanuit rij 1 (V380)", () => {
    // rij 1: vakken 1 en 3 (SK1 bij x 49,5 … 51,5 van SL1); rij 2 één vak
    const vi: Modulair["ruimte"]["vakindeling"] = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 3 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] };
    const o = (pad: "0.0" | "1.0", x: number) => metRuimte("leeg", { vakindeling: vi, inhoud: { [pad]: [{ gaten: [gat(cirkel(x, 30, 20), pad === "0.0" ? "voor" : "achter", true)] }] } });
    expect(codes(o("0.0", 31.3))).toEqual([]);
    expect(codes(o("0.0", 31.35))).toEqual(["gatRand"]);
    expect(codes(o("1.0", 31.3))).toEqual([]);
    expect(codes(o("1.0", 31.35))).toEqual(["gatRand"]);
    expect(codes(o("1.0", 69.7))).toEqual([]);
    expect(codes(o("1.0", 69.65))).toEqual(["gatRand"]);
    // de stuklijst en 3D zetten het gat op dezelfde x (SO1: 21,3 … 41,3)
    expect(berekenTemplate(o("1.0", 31.3)).karton.find((k) => k.code === "SO1")!.gaten![0]).toMatchObject({ x: 21.3, l: 20 });
  });

  it("G22: zonder vrije gaten blijven de cellen en de kaders gelijk", () => {
    for (const naam of VOORBEELD_NAMEN) expect(cellenVan(voorbeeld(naam, "nl")).some((c) => c.gaten), naam).toBe(false);
  });
});

describe("V397 nagelopen: de stuklijst van het voorbeeld van VV5", () => {
  it("WG1 Wand met gat 204 × 72 met gat (cirkel) 30 × 30 (de regel op het voorblad); B blijft voor de andere wand", () => {
    const o = leegMet(gat(cirkel()));
    const r = berekenTemplate(o);
    const wg = r.karton.find((k) => k.code === "WG1")!;
    expect(wg.code).toBe("WG1");
    const blad = voorbladTemplate(o.naam, r, { dicht: [], open: [] }, teksten("nl"), "voet", effectieveStuklijst(o, r), []);
    expect(blad).toContain("Wand met gat  1×  204 × 72 met gat (cirkel) 30 × 30");
    expect(blad).toMatch(/WG1\s+Wand met gat\s+1×\s+204 × 72 met gat \(cirkel\) 30 × 30/);
    expect(teksten("en").t("deel.modulair.WG#")).not.toBe("deel.modulair.WG#");
  });
});

// Deel C13: V411, V398 aangevuld. Een drager is ook de magneetsteun en het magneetvlak van een klep of dekseltje (V151)
// en de aanslag van een deurtje (DT5); de onderkant van een tussenbodem of vast dek is een aansluiting (8); de
// ladevanger van een lade in een eigen ruimte telt mee (10) als haar achtergrens een plaat van de doos is. MT50: eerst
// rood (die delen werden niet getoetst; de geleider zonder zijn papier).
describe("C13: V411, de dragers en aansluitingen rond een vrij gat", () => {
  const magneet = { magneet: { vorm: "blok", l: 10, b: 10, d: 1.5 }, paar: "magneet" } as const;
  const ladeMetVanger = { soort: "lade", kant: "voor", vanger: magneet } as Niveau["module"];
  /** De Lege basisdoos met een dek op de enige cel en vrije gaten. */
  const metDek = (dek: Niveau["dek"], ...gaten: VrijGat[]) => metRuimte("leeg", { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ dek, gaten }] } });
  /** De Lege basisdoos met een andere Hi (de wand is Hi + t hoog). */
  const hoog = (o: Ontwerp, Hi: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, Hi: { ...o.parameters.Hi!, waarde: Hi } } });

  it("V411, V151: het magneetvlak en de magneetsteun van een klep (scharnier achter): de wand voor (B2) is helemaal bezet", () => {
    // 3D: de steun MS1a (karton y 2,2 … 66,2) en het vlak MV1a (66,7 … 68,7) over x −97 … 97, tegen B2; beklede bovenkant 68,9
    const r = berekenTemplate(metDek({ soort: "klep", kant: "achter", magneet }));
    expect(r.blokken.find((b) => b.id === "MS1a")).toMatchObject({ min: [-97, 2.2, 62.6], max: [97, 66.2, 64.6] });
    expect(r.blokken.find((b) => b.id === "MV1a")).toMatchObject({ min: [-97, 66.7, 43.1], max: [97, 68.7, 64.6] });
    // zonder magneet past het gat van VV5 in B2; met magneet nergens in B2 (4,8 … 199,2 × 2,2 … 68,9 op de plaat 204 × 72)
    expect(codes(metDek({ soort: "klep", kant: "achter" }, gat(cirkel())))).toEqual([]);
    expect(kaderFouten(metDek({ soort: "klep", kant: "achter", magneet }, gat(cirkel())))).toEqual([{ code: "gatRand", pad: "0.0.0", waarden: { vak: 1, niveau: 1 } }]);
    for (const [x, y] of [[20, 30], [184, 30], [102, 54]] as const) expect(codes(metDek({ soort: "klep", kant: "achter", magneet }, gat(cirkel(x, y, 20)))), `${x} ${y}`).toEqual(["gatRand"]);
    // het gereedschap weigert (MR22)
    expect(pasToe(metDek({ soort: "klep", kant: "achter", magneet }), { soort: "gat", gat: gat(cirkel()) }, "0.0.0")).toMatchObject({ reden: "weiger.gatRand.reden" });
  });

  it("V411, V154: het magneetvlak van een dekseltje ligt onder de rand met de greep (voor); de wand achter blijft vrij", () => {
    expect(codes(metDek({ soort: "los" }, gat(cirkel())))).toEqual([]);
    expect(codes(metDek({ soort: "los", magneet }, gat(cirkel())))).toEqual(["gatRand"]);
    expect(codes(metDek({ soort: "los", magneet }, gat(cirkel(102, 36, 30), "achter")))).toEqual([]);
  });

  it("V411 nagelopen: de scharniersteun van een klep is een drager (B1 bij scharnier achter)", () => {
    expect(codes(metDek({ soort: "klep", kant: "achter" }, gat(cirkel(102, 36, 30), "achter")))).toEqual(["gatRand"]);
    expect(codes(metDek({ soort: "klep", kant: "voor" }, gat(cirkel(102, 36, 30), "achter")))).toEqual([]);
  });

  it("V411, V181: geen magneetvlak in een cel zonder vloer eronder: dan telt het niet (de klep op niveau 2 zonder tussenbodem)", () => {
    // het gereedschap weigert de magneet daar (magneetCel); uit een bestand wordt het vlak niet gebouwd
    const o = metRuimte("leeg", { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ hoogte: vastgezet(30) }, { dek: { soort: "klep", kant: "achter", magneet }, gaten: [gat(cirkel(102, 52, 20))] }] } });
    expect(berekenTemplate(o).blokken.some((b) => b.id.startsWith("MV"))).toBe(false);
    expect(codes(o)).toEqual([]);
  });

  it("V411: de onderkant van een vast dek (de bovenkant van de doos dicht): 8 eronder (68,9 − 8 = 60,9 op B2)", () => {
    expect(codes(metDek({ soort: "vast" }, gat(cirkel(102, 50.9, 20))))).toEqual([]);
    expect(codes(metDek({ soort: "vast" }, gat(cirkel(102, 51, 20))))).toEqual(["gatRand"]);
    // een klep, dekseltje of schuifdeksel is geen vast dek: OP3 (8 tot de bovenrand, 64)
    expect(codes(metDek({ soort: "klep", kant: "achter" }, gat(cirkel(102, 54, 20))))).toEqual([]);
    expect(codes(metDek({ soort: "los" }, gat(cirkel(102, 54, 20), "achter")))).toEqual([]);
  });

  it("V411: de onderkant van een tussenbodem (Hi 120, niveau 1 vast 50: de onderkant op 47,2, B2 49,4): 8 eronder; erboven niet", () => {
    const o = (i: 0 | 1, g: VrijGat) => hoog(metRuimte("leeg", { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ hoogte: vastgezet(50), dek: { soort: "vast" }, ...(i === 0 ? { gaten: [g] } : {}) }, i === 1 ? { gaten: [g] } : {}] } }), 120);
    expect(codes(o(0, gat(cirkel(102, 31.4, 20))))).toEqual([]);
    expect(codes(o(0, gat(cirkel(102, 31.5, 20))))).toEqual(["gatRand"]);
    // niveau 2 begint op de beklede bovenkant van de tussenbodem (49,6; B2 51,8): de bovenkant is geen aansluiting
    expect(codes(o(1, gat(cirkel(102, 61.8, 20))))).toEqual([]);
    expect(codes(o(1, gat(cirkel(102, 61.7, 20))))).toEqual(["gatRand"]);
  });

  it("V411: in een schot telt ook de tussenbodem van het vak aan de andere kant (SK1, vak 2 met een tussenbodem op 47,2)", () => {
    const o = (y: number) => hoog(metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: { "0.0": [{ gaten: [gat(cirkel(64.8, y, 20), "rechts", true)] }], "0.1": [{ hoogte: vastgezet(50), dek: { soort: "vast" } }, {}] } }), 120);
    expect(cel(o(29.2), "0.0.0").gaten![0]!.plaat).toBe("SK1");
    expect(codes(o(29.2))).toEqual([]);
    expect(codes(o(29.3))).toEqual(["gatRand"]);
    expect(codes(o(40))).toEqual(["gatRand"]);
    // boven de tussenbodem (49,6): geen aansluiting
    expect(codes(o(59.6))).toEqual([]);
  });

  it("V411, DT5: de aanslag van een deurtje met haar kop tegen het schot SK1 (5 × 56 op x 127,2 … 129,6 van SK1)", () => {
    // vak 1 met een deurtje voor, scharnier links: de vrije rand rechts tegen SK1; de aanslag AS1a tegen het schot
    const o = (x: number, scharnier: "links" | "rechts" = "links", pad: "0.0" | "0.1" = "0.0") =>
      metRuimte("leeg", { vakindeling: tweeVakken([1, 1]), inhoud: { "0.0": [{ deur: { kant: "voor", scharnier }, ...(pad === "0.0" ? { gaten: [gat(cirkel(x, 30, 20), "rechts", true)] } : {}) }], ...(pad === "0.1" ? { "0.1": [{ gaten: [gat(cirkel(x, 30, 20), "links", true)] }] } : {}) } });
    const r = berekenTemplate(o(60));
    const as = r.blokken.find((b) => b.id === "AS1a")!;
    expect([...as.min, ...as.max].map((x) => Math.round(x * 100) / 100)).toEqual([-6.2, 8, 62.6, -1.2, 64, 64.6]);
    expect(r.blokken.find((b) => b.id === "SK1" || b.stuk === "SK1")!.min[0]).toBe(-1);
    // ten minste 8 van de beklede aanslag (64,8 − 2,4 = 62,4 in de ruimte, x 127,2 op SK1): x1 ten hoogste 119,2
    for (const pad of ["0.0", "0.1"] as const) {
      expect(codes(o(109.2, "links", pad)), pad).toEqual([]);
      expect(codes(o(109.3, "links", pad)), pad).toEqual(["gatRand"]);
    }
    // scharnier rechts: de vrije rand links (8 van de rand van B2): de aanslag raakt SK1 niet; OP3 (129,5 − 8 = 121,5)
    expect(codes(o(111.5, "rechts"))).toEqual([]);
    expect(codes(o(111.6, "rechts"))).toEqual(["gatRand"]);
  });

  it("V413, BE5, VZ2: de steunen rondom een plateau zijn dragers (bed, 3 lagen: steun 60, beklede bovenkant B2 62,4)", () => {
    // MT50: eerst rood (de steunen van het plateau werden niet getoetst)
    const o = (kant: VrijGat["kant"], vorm: Vorm, plateau = true) => metRuimte("leeg", { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ ...(plateau ? { module: { soort: "plateau", type: "bed", lagen: 3 } as Niveau["module"] } : {}), gaten: [gat(vorm, kant)] }] } });
    expect(cel(o("voor", cirkel()), "0.0.0").plateau!.maten.steun).toBe(60);
    for (const [kant, vorm] of [["voor", cirkel()], ["achter", cirkel()], ["links", cirkel(64, 36, 20)]] as const) {
      expect(codes(o(kant, vorm, false)), kant).toEqual([]);
      expect(codes(o(kant, vorm)), kant).toEqual(["gatRand"]);
    }
  });

  it("V411, MG22: de ladevanger van een lade in een eigen ruimte, met de achtergrens B1 (inkepingen x 50 en 154, y 37)", () => {
    // de eigen ruimte in twee rijen; de lade voor in rij 1 (achter): haar achtergrens is de wand B1 van de doos
    const o = (rij: "0.0" | "1.0", ...gaten: VrijGat[]) => metRuimte("leeg", { vakindeling: tweeVakken([1]), inhoud: { "0.0": [{ ruimte: { vakindeling: tweeRijen(), inhoud: { [rij]: [{ module: ladeMetVanger }] } }, gaten }] } });
    expect(berekenTemplate(o("0.0")).karton.find((k) => k.code === "B")!.inkepingen).toEqual([{ x: 50, y: 37, l: 10.5, b: 10.5, diepte: 1.5, exemplaar: 0 }, { x: 154, y: 37, l: 10.5, b: 10.5, diepte: 1.5, exemplaar: 0 }]);
    // B1 van buiten gezien gespiegeld: de inkepingen op 44,75 … 55,25 en 148,75 … 159,25 (x 47 en 157 van rechts)
    expect(codes(o("0.0", gat(cirkel(128.75, 36, 20), "achter")))).toEqual([]);
    expect(codes(o("0.0", gat(cirkel(129, 36, 20), "achter")))).toEqual(["gatRand"]);
    expect(codes(o("0.0", gat(cirkel(75.25, 36, 20), "achter")))).toEqual([]);
    expect(codes(o("0.0", gat(cirkel(75, 36, 20), "achter")))).toEqual(["gatRand"]);
    // de lade in rij 2: haar achtergrens is het schot van de eigen ruimte (geen plaat van de doos): B1 blijft vrij
    expect(berekenTemplate(o("1.0")).karton.find((k) => k.code === "B")!.inkepingen ?? []).toEqual([]);
    expect(codes(o("1.0", gat(cirkel(129, 36, 20), "achter")))).toEqual([]);
  });

  it("V411, GL1: de geleider van een losse wand met haar papier (C1, rij 1: 58,15 … 63,55 op de plaat; rij 2: 66,45 … 71,85)", () => {
    const o = (pad: "0.0" | "1.0", x: number) => metRuimte("leeg", { vakindeling: tweeRijen(), losseWanden: [0], inhoud: { [pad]: [{ gaten: [gat(cirkel(x, 36, 20), "links")] }] } });
    expect(codes(o("0.0", 40.15))).toEqual([]);
    expect(codes(o("0.0", 40.2))).toEqual(["gatRand"]);
    expect(codes(o("1.0", 89.85))).toEqual([]);
    expect(codes(o("1.0", 89.8))).toEqual(["gatRand"]);
  });

  it("G22: de voorbeelden hebben geen vrij gat; zonder vrije gaten blijven de cellen gelijk", () => {
    for (const naam of VOORBEELD_NAMEN) expect(kaderFouten(voorbeeld(naam, "nl")).some((f) => f.code.startsWith("gat")), naam).toBe(false);
  });
});
