// 27.35 FA36, KL1, HB3, FA21 (0.9.12): de stroken linnen onder een vaste bak met een handvat: de maten, de plaats, wanneer wel en niet, de stap, de
// beelden, de meldingen en het snijden.
import { beforeAll, describe, expect, it } from "vitest";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { verzamel } from "../../../src/boxbuilder/kern/cricut/verzamelen";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { scharnierTekst } from "../../../src/boxbuilder/kern/scharnieren";
import { standVan } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { kopUitleg } from "../../../src/boxbuilder/teken/stapblad";
import { VAST_OP_RAND } from "../../../src/boxbuilder/vormen/zwenk/bouwplan";
import { HOEK, HOEK_VLAK } from "../../../src/boxbuilder/vormen/zwenk/hoeklinnen";
import { HOEKSTAP } from "../../../src/boxbuilder/vormen/zwenk/hoekstap";
import { doos2, doos6, doos6Kaal, VOORBEELDEN_OPBOUW } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { MET_STROKEN, vakken, ZONDER_STROKEN } from "../../helpers/zwenk-hoeklinnen";

const linnenIn = (o: Ontwerp) => (berekenTemplate(o).linnenScharnieren ?? []).filter((s) => s.vast);

describe("FA36: de maten en de plaats", () => {
  const r = berekenTemplate(doos6());
  const blok = (id: string) => r.blokken.find((b) => b.id === id)!;
  it("doos 6: twee stroken van 56 × 30: 15 op de wand vanaf de rand, 15 onder de bak", () => {
    const s = linnenIn(doos6());
    expect(s.map((x) => [x.id, x.platen, x.lengte, x.breedte])).toEqual([["r1.hoek.voor", ["B2", "r1~A"], 56, 30], ["r1.hoek.achter", ["B1", "r1~A"], 56, 30]]);
    for (const x of s) {
      const [wand, bodem] = x.platen.map(blok);
      const [w, b] = x.stroken;
      const kant = x.id.endsWith("voor") ? 1 : -1;
      expect([w.volgt, b.volgt]).toEqual(x.platen);
      // op de wand: tegen haar binnenkant, omlaag vanaf de onderkant van de bak
      expect(kant > 0 ? w.max[2] : w.min[2]).toBeCloseTo(kant > 0 ? wand!.min[2] : wand!.max[2], 6);
      expect([w.min[1], w.max[1]].map((y) => bodem!.min[1] - y)).toEqual([15, 0]);
      // onder de bak: 15 van de wand af
      expect(b.max[1]).toBeCloseTo(bodem!.min[1], 6);
      expect(b.max[2] - b.min[2]).toBeCloseTo(15, 6);
      expect([b.min[0], b.max[0]]).toEqual([bodem!.min[0], bodem!.max[0]]);
    }
  });
  it("het lijmvlak op de wanden is ten minste 1600 mm² (de rand alleen: 290), en even groot onder de bak", () => {
    const s = linnenIn(doos6());
    expect(s.reduce((n, x) => n + x.lengte * HOEK.kant, 0)).toBeGreaterThanOrEqual(1600);
    expect(HOEK.breedte).toBe(2 * HOEK.kant);
  });
  it("het is geen scharnier: geen beweging, geen as, en de stroken blijven open op hun plaats", () => {
    expect((r.scharnieren ?? []).some((s) => s.id.includes("hoek"))).toBe(false);
    const s = linnenIn(doos6());
    expect(s.every((x) => x.draai === undefined)).toBe(true);
    const dicht = s.flatMap((x) => x.stroken);
    const open = standVan(r, { open: 1, lades: {}, deksel: 1 }, [...r.blokken, ...dicht]);
    for (const b of dicht) expect(open.find((x) => x.id === b.id)!.min).toEqual(b.min);
    expect(scharnierTekst(s[0]!, "nl")).toBe("Vaste strook in de hoek · linnen 30 × 56");
    expect(scharnierTekst(s[0]!, "en")).toBe("Fixed strip in the corner · cloth 30 × 56");
  });
});

describe("FA36: alleen als de hoek vrij is", () => {
  for (const [naam, [maak, lengte]] of Object.entries(MET_STROKEN)) it(`${naam}: twee stroken van ${lengte}`, () => expect(linnenIn(maak()).map((s) => Math.round(s.lengte * 10) / 10)).toEqual([lengte, lengte]));
  for (const [naam, maak] of Object.entries(ZONDER_STROKEN)) it(`${naam}: geen stroken, en het plan noemt ze niet`, () => {
    const r = berekenTemplate(maak());
    expect(r.modulair!.zwenk!.anderen).toHaveLength(1);
    expect([r.modulair!.zwenk!.hoeklinnen, (r.linnenScharnieren ?? []).filter((s) => s.vast)]).toEqual([undefined, []]);
  });
  it("van de voorbeelden heeft alleen doos 6 stroken: doos 2 heeft een draagplaat en een lade, de andere geen vast handvat", () => {
    expect(VOORBEELDEN_OPBOUW.filter((v) => linnenIn(v.ontwerp()).length).map((v) => v.id)).toEqual(["doos6"]);
    expect(linnenIn(doos6Kaal())).toEqual([]);
  });
  it("twee gelijke vaste bakken met een handvat, links en rechts: één soort, vier stroken op één vlak, in één stap; zonder ruimte ertussen geen", () => {
    const met = (Li?: number): Ontwerp => {
      const o = doos6();
      const knoop = (op: "links" | "rechts") => ({ plaats: { op }, koppeling: { soort: "vast" as const }, ...(Li !== undefined ? { maten: { Li } } : {}) });
      const r1 = o.modulair!.rompen!.r1!;
      return { ...o, modulair: { ...o.modulair!, ruimte: vakken(1), rompen: { r1, r2: structuredClone(r1) }, zwenk: { ...o.modulair!.zwenk, opbouw: { knopen: { r1: knoop("links"), r2: knoop("rechts") } } } } };
    };
    expect(berekenTemplate(met()).modulair!.zwenk!.anderen).toHaveLength(2);
    expect(linnenIn(met())).toEqual([]);
    const o = vulBekleding(met(80));
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.hoeklinnen!.map((h) => [h.romp, h.vlak, h.lengte])).toEqual([["r1", HOEK_VLAK, 80], ["r2", HOEK_VLAK, 80]]);
    const { model, fouten } = maakBeeldmodel(o, r, { camera: false });
    const s = model.stappen.filter((x) => x.id.startsWith(HOEKSTAP));
    expect(s).toHaveLength(1);
    expect([s[0]!.nodig.papier[0]!.codes.length, s[0]!.beelden[0]!.symbolen.find((x) => x.soort === "herhaal")?.tekst]).toEqual([4, "× 4"]);
    expect(fouten).toEqual([]);
  });
});

describe("FA36: de handleiding, de stuklijst en het snijden van doos 6", () => {
  let o: Ontwerp, r: ReturnType<typeof berekenTemplate>, m: ReturnType<typeof maakBeeldmodel>;
  beforeAll(() => {
    o = vulBekleding(doos6());
    r = berekenTemplate(o);
    m = maakBeeldmodel(o, r, { camera: false });
  });
  /** Dezelfde doos met een andere keuze voor deze vlakken. */
  const met = (keuze: Record<string, string | null>): Ontwerp => ({ ...o, bekleding: o.bekleding!.map((b) => (b.vlakken in keuze ? { ...b, papier: keuze[b.vlakken]! } : b)) });
  const uitleg = (q: Ontwerp) => {
    const x = maakBeeldmodel(q, berekenTemplate(q), { camera: false });
    const s = x.stappen.find((y) => y.id === HOEKSTAP);
    const stap = x.model.stappen.find((y) => y.id === HOEKSTAP);
    const tekst = (taal: "nl" | "en") => (s ? tekstVan(teksten(taal), s.uitleg) : "");
    const past = !s || (["nl", "en"] as const).every((taal) => kopUitleg({ stap: stap as never, uitleg: s.uitleg as never }, teksten(taal) as never)?.past);
    return { stap, kop: s?.kop.sleutel, nl: tekst("nl"), en: tekst("en"), past, fouten: x.fouten, tillen: x.model.stappen.filter((y) => y.nodig.notities?.some((n) => n.sleutel === "nodig.handvatTillen")).map((y) => y.id) };
  };
  it("een eigen stap direct na het lijmen van de bak en vóór de zwenkbakken; elk deel in één stap, geen fout", () => {
    const st = handleidingStappen(o, r);
    const i = st.findIndex((s) => s.id === HOEKSTAP);
    expect([st[i - 1]!.id, st[i + 1]!.id]).toEqual([`${VAST_OP_RAND}.r1`, "bakkenOpArmen"].map((x) => `samen.${x}`));
    expect(st[i]!.vlak).toBe(HOEK_VLAK);
    expect(st[i - 1]!.zichtbaar.some((id) => id.includes(".hoek."))).toBe(false);
    expect([...m.fouten, ...dekking(o, r, st), ...volgordeFouten(o, r, st), ...gvFouten(o, r, st)]).toEqual([]);
  });
  it("Nodig: twee stroken linnen van 56 × 30; de uitleg past en zegt op welk papier; twee beelden: lijmen en aandrukken", () => {
    const s = m.model.stappen.find((x) => x.id === HOEKSTAP)!;
    expect(s.nodig.papier.map((p) => [p.naam, p.codes.length, p.maat, p.linnen])).toEqual([["Linnen", 2, "56 × 30", true]]);
    expect(s.beelden.map((b) => [b.soort, b.symbolen.find((x) => x.soort === "herhaal")?.tekst])).toEqual([["lijmen", "× 2"], ["aandrukken", "× 2"]]);
    // de lijm: 15 op de wand en 15 op de onderkant van de bak
    expect(s.beelden[0]!.lijm.map((l) => l.blok)).toEqual(["B1", "r1~A"]);
    expect(s.beelden[0]!.maten.map((x) => x.waarde)).toEqual([15, 15]);
    for (const taal of ["nl", "en"] as const) {
      const tk = teksten(taal);
      const uitleg = m.stappen.find((x) => x.id === HOEKSTAP)!.uitleg;
      expect(tekstVan(tk, uitleg)).toMatch(taal === "nl" ? /binnenpapier van de wand, half op het buitenpapier onder de bak/ : /lining paper of the wall, half on the outer paper under the tray/);
      expect(kopUitleg({ stap: s as never, uitleg: uitleg as never }, tk as never)?.past).toBe(true);
    }
  });
  it("KL1: doos 6 waarschuwt niet meer voor het tillen maar noemt de droogtijd; zonder stroken blijft de waarschuwing", () => {
    const notities = (x: typeof m) => x.model.stappen.flatMap((s) => (s.nodig.notities ?? []).map((n) => `${s.id}:${n.sleutel}`));
    expect(notities(m).filter((n) => /Tillen|hoek/.test(n))).toEqual(["hoekLinnen:nodig.hoekZicht", "hoekLinnen:nodig.hoekLinnen"]);
    for (const maak of [doos2, ZONDER_STROKEN["een schot onder het midden van de bak"]!, ZONDER_STROKEN["een gevouwen inzet van 55 hoog onder de bak"]!]) {
      const q = vulBekleding(maak());
      const n = notities(maakBeeldmodel(q, berekenTemplate(q), { camera: false }));
      expect(n.filter((x) => /Tillen|hoek/.test(x))).toEqual(["samen.vastOpRand.r1:nodig.handvatTillen", "klaar:nodig.handvatTillen"]);
    }
  });
  it("H16.2: ontstaan de stroken pas door een andere maat, dan zijn zij linnen: de stap is er, met haar linnen", () => {
    // (zoals een maat in Eigenschappen: alleen de parameter verandert, de lagen niet)
    const lang = (q: Ontwerp, Li: number): Ontwerp => ({ ...q, parameters: { ...q.parameters, Li: { ...q.parameters.Li!, waarde: Li } } });
    // doos 6 met 3 vakken: op 240 lang is er naast de bak geen plaats om erbij te komen, op 300 wel
    const smal = vulBekleding(lang(doos6(), 240));
    expect([linnenIn(smal).length, smal.bekleding!.some((b) => b.vlakken === HOEK_VLAK)]).toEqual([0, false]);
    const q = lang(smal, 300);
    const x = uitleg(q);
    expect([x.stap?.nodig.papier.map((p) => [p.naam, p.maat]), x.tillen, x.fouten]).toEqual([[["Linnen", "56 × 30"]], [], []]);
    expect(verzamel(q, berekenTemplate(q)).filter((g) => g.soort === "linnen").flatMap((g) => g.delen)).toHaveLength(2);
    // en wie daarna nog een handeling doet, krijgt dezelfde laag geschreven
    expect(vulBekleding(q).bekleding!.find((b) => b.vlakken === HOEK_VLAK)?.papier).toBe("linnen");
  });
  it("H16.2, KL1: stroken op \"niet bekleden\": geen strook in beeld of model, wel de waarschuwing; het vlak blijft te kiezen", () => {
    const q = met({ [HOEK_VLAK]: null });
    const rq = berekenTemplate(q);
    expect([linnenIn(q), rq.bekleding.some((v) => v.id === HOEK_VLAK)]).toEqual([[], true]);
    const x = uitleg(q);
    expect([x.stap, x.tillen, x.fouten]).toEqual([undefined, ["samen.vastOpRand.r1", "klaar"], []]);
  });
  it("KL1: stroken van sierpapier dragen niet: de waarschuwing blijft en de stap belooft niets over het optillen", () => {
    const x = uitleg(met({ [HOEK_VLAK]: "p1" }));
    expect([x.tillen, x.fouten, x.kop, x.stap!.nodig.notities!.map((n) => n.sleutel)]).toEqual([["samen.vastOpRand.r1", "klaar"], [], "hkop.hoekPapier", ["nodig.hoekZicht"]]);
    expect(x.nl).not.toMatch(/optillen|linnen/);
  });
  it("H16.2: zonder binnenpapier of buitenpapier noemt de uitleg het kale karton", () => {
    expect(uitleg(met({ "bak.binnen": null })).nl).toMatch(/half op het kale karton van de wand, half op het buitenpapier onder de bak/);
    expect(uitleg(met({ "r1~bak.buiten": null })).nl).toMatch(/half op het binnenpapier van de wand, half op het kale karton onder de bak/);
    const q = uitleg({ ...o, bekleding: o.bekleding!.map((b) => (/binnen|buiten/.test(b.vlakken) ? { ...b, papier: null } : b)) });
    expect(q.en).toMatch(/half on the bare board of the wall, half on the bare board under the tray/);
    expect([q.past, q.fouten]).toEqual([true, []]);
  });
  it("een lage inzet onder de bak: de stroken passen, het beeld laat de inzet weg, en Nodig zegt dat", () => {
    const x = uitleg(vulBekleding(MET_STROKEN["een lage gevouwen inzet onder de bak"]![0]()));
    expect([x.stap!.nodig.notities!.map((n) => n.sleutel), x.past, x.fouten]).toEqual([["nodig.hoekZichtInhoud", "nodig.hoekLinnen"], true, []]);
  });
  it("de twee stroken staan in het papier en in de export naar Cricut, in linnen", () => {
    const delen = berekenPapier(o, r).flatMap((p) => p.keuzes).filter((k) => k.laag === HOEK_VLAK).flatMap((k) => k.optie.delen);
    expect(delen.map((d) => [d.uitslag!.breedte, d.uitslag!.hoogte])).toEqual([[56, 30], [56, 30]]);
    const linnen = verzamel(o, r).filter((g) => g.soort === "linnen").flatMap((g) => g.delen);
    expect(linnen).toHaveLength(2);
  });
});
