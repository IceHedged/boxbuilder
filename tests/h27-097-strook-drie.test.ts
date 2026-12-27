// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, groep M (27.33, 27.34):
// - V276 met O-096-35 (V662, V664, V670): het buitenvel van een bak waarvan een wand helemaal ontbreekt is een strook om de
//   drie andere wanden, ook in een doos met één romp (V605 omgedraaid); het bodemvel is aan die kant t korter (V508);
// - O-096-31 (V671): de uitslag van de strook om drie wanden houdt geen driehoekje snijafval onder een hoek naast een opening
//   (de strook om vier wanden: nog open);
// - F-2 met O-1 (V672): de zin van een strook die om een staande hoek gaat, zegt niet "omhoog".
// Elke test rekent de kern na (`berekenTemplate`, `berekenPapier`, `strookRondom`, `maakBeeldmodel`); de getallen zijn gemeten
// vóór en na het herstel (docs/changelog/0.9.7-omzetten.md, stap C1).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { strookRondom } from "../src/boxbuilder/kern/bekleding/vormen";
import { panelen } from "../src/boxbuilder/kern/bekleding/vouwreeks";
import { bc41 } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Punt } from "../src/boxbuilder/kern/uitslag";
import { basisdoos, BEKEND_090, gereedschapReeksen086, MODULAIR_MATEN, modulaireVoorbeelden } from "./helpers/composities";

type Kant = "voor" | "achter" | "links" | "rechts";
const maat = (id: "standaard" | "klein") => MODULAIR_MATEN.find((m) => m.id === id)!;
/** Een doos met één romp en één vak, met een lade over de hele wand `kant` (de matrix: "lade-voor", reeks 0.8.6). */
function ladeOver(kant: Kant, id: "standaard" | "klein" = "standaard"): Ontwerp {
  const n = pasToe(basisdoos(maat(id), "x"), { soort: "lade", kant } as unknown as Gereedschap, "0.0.0");
  if (isWeigering(n)) throw new Error(n.reden);
  return n;
}
const buiten = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  const delen = berekenPapier(o, r).flatMap((x) => x.keuzes.filter((k) => k.laag === "bak.buiten").flatMap((k) => k.optie.delen));
  return { r, strook: delen.find((d) => d.naam === "strook")!, bodem: delen.find((d) => d.naam === "bodem") };
};
const opp = (ps: readonly Punt[]) => Math.abs(ps.reduce((a, p, i) => a + p.x * ps[(i + 1) % ps.length]!.y - ps[(i + 1) % ps.length]!.x * p.y, 0) / 2);
/** De panelen van een uitslag die aan geen ander paneel vastzitten (snijafval, V594). */
const los = (u: Parameters<typeof panelen>[0]) => {
  const P = panelen(u);
  const vast = new Set(P.scharnieren.flatMap((s) => [s.a, s.b]));
  return P.panelen.filter((p) => !vast.has(p.id));
};
/** O-096-31: plekken waar de omtrek langs de onderrand terugloopt (onder loopt hij van rechts naar links). */
const terug = (contour: readonly Punt[], eind: number) => contour.filter((p, i) => Math.abs(p.y - eind) < 1e-9 && Math.abs(contour[(i + 1) % contour.length]!.y - eind) < 1e-9 && contour[(i + 1) % contour.length]!.x > p.x + 1e-9);

describe("V276, O-096-35 (V670): de strook om drie wanden, ook in een doos met één romp (V605 omgedraaid, 9a)", () => {
  // gemeten vóór het herstel: 803 × 134 en 242 × 152 (standaard), 647 × 114 en 194 × 122 (klein), voor elke kant
  it.each([
    // (Aangepast in stap C1, pakket P2, O-096-52 met O-095-27, V675: het bodemvel was 242 × 150, 240 × 152, 194 × 120 en
    // 192 × 122; aan de open kant komt de omslag om de voorrand van bodem A erbij, 1 + t + o = 18)
    ["voor", "standaard", [582, 134], [242, 168]],
    ["achter", "standaard", [582, 134], [242, 168]],
    ["links", "standaard", [676, 134], [258, 152]],
    ["rechts", "standaard", [676, 134], [258, 152]],
    ["voor", "klein", [474, 114], [194, 138]],
    ["rechts", "klein", [550, 114], [210, 122]],
  ] as const)("lade %s (%s): strook %j, bodemvel %j; zonder naad en zonder overlap", (kant, id, strook, bodem) => {
    const x = buiten(ladeOver(kant, id));
    // de wand ontbreekt: de opening loopt van de onderrand tot de bovenrand (`weg`)
    expect(x.r.bekleding.find((v) => v.id === "bak.buiten")!.openingen).toEqual([{ wand: kant, z0: 0, z1: maat(id).Hi + 2, weg: true }]);
    expect([x.strook.b, x.strook.h]).toEqual(strook);
    expect(x.strook.uitslag!.drieWanden).toBe(kant);
    // 27.29, V499: geen naad (niets gelijk te snijden na het drogen) en geen overlap van 5
    expect(x.strook.uitslag!.flappen).toEqual([]);
    expect(x.strook.uitslag!.naDrogenSnijden).toEqual([]);
    // V508: het bodemvel is aan de kant van de wand die ontbreekt t korter (1 binnen de rand van bodem A); V675: daar hangt
    // de omslag om de voorrand van A aan (1 + t + o)
    expect([x.bodem!.b, x.bodem!.h]).toEqual(bodem);
    expect(x.bodem!.uitslag!.omslagOmRand).toBe(kant);
  });
  it("de lengte volgt 27.29: de drie wanden (een korte wand t korter als een lange ontbreekt) + 2 × (t + o)", () => {
    const [Lo, Wo, t, o] = [244, 154, 2, 15];
    expect(buiten(ladeOver("voor")).strook.b).toBe(2 * (Wo - t) + Lo + 2 * (t + o));
    expect(buiten(ladeOver("rechts")).strook.b).toBe(2 * Lo + Wo + 2 * (t + o));
  });
  it("geen kartondeel verandert: de platen van de doos met een lade voor en rechts, zoals vóór het herstel gemeten", () => {
    const karton = (kant: Kant) => berekenTemplate(ladeOver(kant)).karton.map((k) => `${k.code} ${k.aantal}x ${k.lengte}x${k.breedte}`);
    expect(karton("voor")).toEqual(["A 1x 240x150", "B 1x 244x102", "C 2x 150x102", "ST1 2x 149.5x96.5", "DK1 1x 238x148", "LB1 1x 229x146", "LV1 2x 233x95", "LZ1 2x 146x95"]);
    expect(karton("rechts")).toEqual(["A 1x 240x150", "B 2x 244x102", "C 1x 150x102", "ST1 2x 239.5x96.5", "DK1 1x 238x148", "LB1 1x 139x236", "LV1 2x 143x95", "LZ1 2x 236x95"]);
  });
  it("een lade onder een strook (de Ladedoos) houdt het vel om vier wanden: 803 × 114; bodemvel 242 × 150 (PH-095-4, V674)", () => {
    const x = buiten(voorbeeld("ladedoos"));
    expect(x.r.bekleding.find((v) => v.id === "bak.buiten")!.openingen!.some((o) => o.weg)).toBe(false);
    expect([x.strook.b, x.strook.h, x.strook.uitslag!.drieWanden]).toEqual([803, 114, undefined]);
    // (Aangepast in stap C1, pakket P2, PH-095-4, V674: hier stond 242 × 152; de wand voor is tot de bodem open, het vel
    // eindigt daar 1 binnen de voorrand van bodem A)
    expect([x.bodem!.b, x.bodem!.h]).toEqual([242, 150]);
  });
  it("HZ5n: BEKEND_090 is leeg; de negen ontwerpen van V276 hebben de strook om drie wanden (lade links of rechts)", () => {
    expect(BEKEND_090).toEqual({});
    const negen = ["018@klein", "025@standaard", "075@standaard", "119@standaard", "139@standaard", "155@standaard", "161@standaard", "181@standaard", "189@standaard"];
    const alle = new Map(gereedschapReeksen086().map((c) => [c.id, c]));
    for (const id of negen) {
      const x = buiten(alle.get(`modulair-reeks086-${id}`)!.maak());
      expect(["links", "rechts"], id).toContain(x.strook.uitslag!.drieWanden);
      // gemeten: 803 → 676 (standaard) en 647 → 550 (klein) breed
      expect(x.strook.b, id).toBe(id.endsWith("klein") ? 550 : 676);
    }
  });
});

describe("V276 (V670): bak buiten bekleden vouwt de strook als een strook, de wanden een voor een", () => {
  it.each(["voor", "rechts"] as const)("lade %s: begin tegen wand 1, dan wand 2 en wand 3; geen paneel vouwt zonder vouwlijn (BC41)", (kant) => {
    const o = ladeOver(kant);
    const m = maakBeeldmodel(o, berekenTemplate(o));
    expect(m.fouten).toEqual([]);
    const zinnen = m.model.stappen.find((s) => s.id.startsWith("bak.buiten"))!.beelden.map((b) => b.zin.sleutel);
    expect(zinnen).toEqual(["beeld.velNaast", "beeld.strookBegin", "beeld.strookWand", "beeld.strookWand", "beeld.omslagOnderOpening", "beeld.omslagBoven", "beeld.velLijm", "beeld.opVelSkelet", "beeld.bodemOmRand"]); // (stap C1, pakket P2, V675: de omslag om de voorrand van A kwam erbij)
    // F-2: geen "Vouw … omhoog tegen de bak" bij een strook om staande hoeken
    expect(zinnen).not.toContain("beeld.vouwOp");
    expect(bc41(m.model)).toEqual([]);
  });
});

describe("O-096-31 (V671): geen driehoekje snijafval onder een hoek naast een opening, bij de strook om drie wanden", () => {
  const m = { Lo: 200, Wo: 120, Ho: 80, t: 2, o: 15 } as unknown as Parameters<typeof strookRondom>[3];
  it("de voorwand ontbreekt en een opening in de rechterwand eindigt 8 van de hoek: het verstek stopt op de rand van de opening", () => {
    // de strook: 17, links 118 (tot 135), achter 200 (tot 335), rechts 118 (tot 453), 17; onderrib op 97, onderrand op 112
    const [strook] = strookRondom("buiten", 200, 120, m, { openingen: [{ wand: "voor", z0: 0, z1: 80, weg: true }, { wand: "rechts", z0: 0, z1: 40, x0: 10, x1: 112 }] });
    expect([strook!.breedte, strook!.hoogte, strook!.drieWanden]).toEqual([470, 112, "voor"]);
    const punten = strook!.contour.map((p) => `${p.x},${p.y}`);
    // de omslag van de opening eindigt op 343, 8 van de hoek op 335: het verstek (348,112 → 335,99) stopt op 343,107
    for (const q of ["343,97", "343,107", "335,99", "322,112"]) expect(punten, q).toContain(q);
    // (zonder dit herstel: 343,97 → 343,112 → 348,112 → 335,99: de omtrek liep 5 terug langs de onderrand, over het verstek heen)
    for (const q of ["343,112", "348,112"]) expect(punten, q).not.toContain(q);
    expect(terug(strook!.contour, strook!.hoogte)).toEqual([]);
    expect(los(strook!)).toEqual([]);
  });
  it("zonder opening naast een hoek verandert de omtrek van de strook om drie wanden niet (tests/h27-095-strook-drie.test.ts)", () => {
    const [strook] = strookRondom("buiten", 200, 120, m, { openingen: [{ wand: "voor", z0: 0, z1: 80, weg: true }] });
    expect(strook!.contour.map((p) => [p.x, p.y])).toEqual([[0, 95], [0, 17], [17, 17], [17, 15], [32, 0], [133, 0], [133, 15], [135, 17], [137, 15], [137, 0], [333, 0], [333, 15], [335, 17], [337, 15], [337, 0], [438, 0], [453, 15], [453, 17], [470, 17], [470, 95], [455, 95], [455, 97], [453, 97], [453, 112], [348, 112], [335, 99], [322, 112], [148, 112], [135, 99], [122, 112], [17, 112], [17, 97], [15, 97], [15, 95]]);
  });
  it("een wand die ontbreekt met een opening naast de hoek (reeks 0.8.6, 026 en 171): geen los paneel", () => {
    const alle = new Map(gereedschapReeksen086().map((c) => [c.id, c]));
    for (const id of ["modulair-reeks086-026@klein", "modulair-reeks086-171@standaard"]) {
      const u = buiten(alle.get(id)!.maak()).strook.uitslag!;
      // gemeten zonder dit herstel (met de strook om drie wanden): een driehoekje van 12,5 mm² (026) en 4,5 mm² (171)
      expect(los(u).map((p) => opp(p.punten)), id).toEqual([]);
      expect(terug(u.contour, u.hoogte), id).toEqual([]);
    }
  });
  // O-096-31 is voor de strook om vier wanden nog open (V671): die strook vouwt als kruis, en met de andere omtrek vouwde in
  // `modulair-twee-lades@standaard` een paneel zonder vouwlijn (BC41) en steeg BC2b in drie ontwerpen (gemeten in stap C1).
  // Deze test bewaakt dat de omtrek van die strook niet ongemerkt verandert; bij het herstel wordt hij aangepast
  it("open (V671): de strook om vier wanden van de Ladedoos houdt haar omtrek en haar maat 803 × 114", () => {
    const u = buiten(voorbeeld("ladedoos")).strook.uitslag!;
    expect([u.breedte, u.hoogte]).toEqual([803, 114]);
    expect(terug(u.contour, u.hoogte).map((p) => [p.x, p.y])).toEqual([[634, 114], [405, 114]]);
  });
});

describe("F-2 met O-1 (V672): de strook om de bak van de Ladedoos gaat om de hoek, niet omhoog", () => {
  it("bak buiten bekleden: 'Vouw het vel om de hoek tegen B' in plaats van 'Vouw de lange wand omhoog tegen de bak'", () => {
    const o = voorbeeld("ladedoos");
    const m = maakBeeldmodel(o, berekenTemplate(o));
    const beelden = m.model.stappen.find((s) => s.id.startsWith("bak.buiten"))!.beelden;
    expect(beelden.map((b) => b.zin.sleutel)).not.toContain("beeld.vouwOp");
    const hoek = beelden.filter((b) => b.zin.sleutel === "beeld.bandOmHoek");
    expect(hoek.map((b) => b.zin.waarden)).toEqual([{ plaat: "B" }]);
  });
  // V673 (nakijken van stap C1): de zin noemt alleen een wand. In vier ontwerpen van de matrix vouwt in een latere ronde de omslag
  // onder de bodem van de wand waar de strook begint (een smal stuk naast een opening; de rol is "korte wand" of "lange wand").
  // De plaat het dichtst bij is dan bodem A: de zin werd "Vouw het vel om de hoek tegen A". Die ronde hield
  // eerst de zin van vóór 0.9.7; V717: "Vouw de omslag onder de bodem en wrijf aan."
  it.each([
    ["modulair-lade-halve-maan-rechts@standaard", "beeld.omslagOnderOpening"],
    ["modulair-twee-lades@standaard", "beeld.omslagOnderBodem"],
  ])("V673, V717: %s: geen 'om de hoek tegen A' en geen 'omhoog'; de ronde onder de bodem zegt dat", (id, sleutel) => {
    const o = modulaireVoorbeelden().find((c) => c.id === id)!.maak();
    const beelden = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model.stappen.find((s) => s.id.startsWith("bak.buiten"))!.beelden;
    const hoek = beelden.filter((b) => b.zin.sleutel === "beeld.bandOmHoek").map((b) => b.zin.waarden?.plaat);
    expect(hoek).not.toContain("A");
    expect(beelden.filter((b) => b.zin.sleutel === "beeld.vouwOp")).toEqual([]);
    // O-095-22 (stap C2; V793): het vel met een lade in een deel van een wand gaat nu wand voor wand; de ronde onder de bodem
    // heet dan "onder de bodem en in de opening"
    expect(beelden.map((b) => b.zin.sleutel)).toContain(sleutel);
  });
});
