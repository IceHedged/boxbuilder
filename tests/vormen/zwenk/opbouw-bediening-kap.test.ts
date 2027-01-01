// 27.35 BD1, BD4, BD6–BD8, SA1–SA6, VG1, FA6, FA27, OB6 (0.9.12, fase F): de bediening van de kap: de zuivere bewerkingen achter het
// venster Opbouw, door `pasToe`, zoals het scherm.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../../../src/boxbuilder/kern/bestand";
import { isWeigering, pasToe, type Gereedschap, type Weigering } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { schuiven } from "../../../src/boxbuilder/kern/modulair/schuiven";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { zetInFasen } from "../../../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { opbouwVan, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { haalWeg, koppelingKan, opbouwStand, vervalt, voegRomp } from "../../../src/boxbuilder/vormen/zwenk/opbouw-bediening";
import { bakOpDoos, kapEigen, kapSchalen, kapStand, kettingOpDoos, metKapHoek, metKapHoogte, metKapVelden, zetKap } from "../../../src/boxbuilder/vormen/zwenk/opbouw-kap";
import { ouderInfo } from "../../../src/boxbuilder/vormen/zwenk/opbouw-lagen";
import { metMaat, sleepDoelen, snel, snelleKeuzes } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { doos1, metMaten, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";

const ZD = voorbeeldRomp("zwenk");
const pas = (o: Ontwerp, opbouw: Opbouw) => pasToe(o, { soort: "zwenk", opbouw } as Gereedschap, "");
const mag = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`${x.reden} ${JSON.stringify(x.waarden)}`);
  return x;
};
const weigert = (o: Ontwerp) => (ob: Opbouw) => { const x = pas(o, ob); return isWeigering(x) ? x.reden : undefined; };
const kaal = (Li = 260, Wi = 180) => metMaten({ Li, Wi, Hi: 60, hb: 30 }, { knopen: {} });
const metKap = (o: Ontwerp) => mag(pas(o, snel(o, "kap").opbouw));
const kapChip = (o: Ontwerp) => snelleKeuzes(o, weigert(o)).find((s) => s.id === "kap");
const stand = (o: Ontwerp) => kapStand(o, berekenTemplate);

describe("BD6, SA1, SA4: de snelle keuze Kap", () => {
  it("zet twee schalen met de standaardsluiting op de doos en haalt ze samen weer weg", () => {
    const o = metKap(kaal());
    const ob = opbouwVan(o);
    expect(ob.knopen).toEqual({ r1: { soort: "schaal", plaats: { rand: "voor" }, koppeling: { soort: "scharnier" } }, r2: { soort: "schaal", plaats: { rand: "achter" }, koppeling: { soort: "scharnier" } } });
    expect(ob.kap).toBeUndefined();
    const r = berekenTemplate(o);
    expect(r.modulair!.zwenk!.kap).toMatchObject({ sluiting: "penLus", aantal: 2 });
    expect(r.meldingen).toEqual([]);
    expect(kapChip(o)).toEqual({ id: "kap", kan: true, aan: true });
    expect(vervalt(o, "r2")).toEqual(["r1", "r2"]);
    expect(mag(pas(o, haalWeg(o, "r1")))).toEqual(kaal());
    // staat zij er al, dan verandert zetKap niets; een halve kap gaat ook in één keer weg
    expect(zetKap(o)).toEqual({ opbouw: ob, naam: "r1" });
    const half = { ...o, modulair: { ...o.modulair!, zwenk: { ...o.modulair!.zwenk!, opbouw: { knopen: { r1: ob.knopen.r1! } } } } } as Ontwerp;
    expect(kapChip(half)).toMatchObject({ aan: true });
    expect(haalWeg(half, "r1").knopen).toEqual({});
  });
  it("de trap en dan de kap, of andersom: dezelfde doos als doos 1 zonder handvat; de namen zijn vrij", () => {
    const trapKap = metKap(mag(pas(kaal(), snel(kaal(), "trap").opbouw)));
    expect(Object.keys(opbouwVan(trapKap).knopen)).toEqual(["r1", "r2", "r3", "r4", "r5"]);
    const kapTrap = mag(pas(metKap(kaal()), snel(metKap(kaal()), "trap").opbouw));
    const maten = (o: Ontwerp) => { const k = berekenTemplate(o).modulair!.zwenk!.kap!; return [k.binnen, k.lengte, k.breedte, k.rand]; };
    expect(maten(trapKap)).toEqual(maten(doos1()));
    expect(maten(kapTrap)).toEqual(maten(doos1()));
    expect(snelleKeuzes(metKap(kaal())).find((s) => s.id === "trap")).toEqual({ id: "trap", kan: true });
  });
  it("FA27: met een ketting direct op de doos is de keuze grijs met haar reden; FA32: andersom kan onder een kap geen enkele bak", () => {
    expect(kettingOpDoos(ZD)).toBe(true);
    expect(kettingOpDoos(proefstukTrap())).toBe(false);
    expect(kapChip(ZD)).toEqual({ id: "kap", kan: false, reden: "ketting" });
    const info = ouderInfo(opbouwVan(metKap(kaal())), "bak");
    expect(info.kap).toBe(true);
    expect(["vast", "los", "zwenk"].map((k) => koppelingKan("links", k as "vast", info))).toEqual([false, false, false]);
    // een trap mag wel: de zones zelf zijn vrij
    expect(opbouwStand(metKap(kaal())).zones.map((z) => z.vrij)).toEqual([true, true, true, true]);
    expect(ouderInfo(opbouwVan(ZD), "bak").kap).toBeUndefined();
  });
  it("FA32: met een vaste of een losse bak op de doos is de keuze grijs met haar reden; met een kap is + Middenbak grijs", () => {
    for (const koppeling of ["vast", "los"] as const) {
      const o = mag(pas(kaal(), voegRomp(kaal(), { zone: "midden", koppeling }).opbouw));
      expect(bakOpDoos(o)).toBe(true);
      expect(kapChip(o)).toEqual({ id: "kap", kan: false, reden: "bak" });
    }
    expect(bakOpDoos(doos1())).toBe(false);
    expect(snelleKeuzes(metKap(kaal())).find((s) => s.id === "middenbak")).toEqual({ id: "middenbak", kan: false, reden: "kap" });
  });
  it("BD8: een vastgezette maat die niet onder de kap past: grijs met de weigering", () => {
    const o = mag(pas(kaal(), snel(kaal(), "trap").opbouw));
    expect(kapChip(o)).toEqual({ id: "kap", kan: true });
    const breed = mag(pas(o, metMaat(o, "r1", "Wi", 180)));
    expect(kapChip(breed)).toEqual({ id: "kap", kan: false, reden: "past", tekst: "weiger.opbouwMaatWi.reden" });
  });
  it("FA32: met een vaste of een losse bak op de doos kan er geen kap op, en andersom: geweigerd met reden en remedie", () => {
    for (const koppeling of ["vast", "los"] as const) {
      const o = mag(pas(kaal(), voegRomp(kaal(), { zone: "midden", koppeling }).opbouw));
      expect(pas(o, zetKap(o).opbouw)).toMatchObject({ reden: "weiger.kapBak.reden", remedie: "weiger.kapBak.remedie" });
      expect(kapChip(o)).toMatchObject({ kan: false });
      const k = metKap(kaal());
      expect(pas(k, voegRomp(k, { zone: "midden", koppeling }).opbouw)).toMatchObject({ reden: "weiger.kapBak.reden" });
    }
  });
  it("OB5, H1.1: de kern en de bediening noemen dezelfde grootste breedte van een bakje onder een kap: 161 wordt aangenomen, 161,4 niet", () => {
    const o = doos1();
    for (const n of ["r1", "r2", "r3"]) opbouwVan(o).knopen[n]!.maten = {};
    expect(rompMaten(o).rompen.find((x) => x.naam === "r1")!.Wi).toBe(161);
    const vast = mag(pas(o, metMaat(o, "r1", "Wi", 161)));
    expect(berekenTemplate(vast).meldingen).toEqual([]);
    for (const Wi of [160, 161.4, 175]) expect(pas(o, metMaat(o, "r1", "Wi", Wi)), String(Wi)).toMatchObject({ reden: "weiger.opbouwMaatWi.reden", waarden: { waarde: Wi, max: 161 } });
  });
});

describe("BD4, SA2–SA6: één regel en één paneel", () => {
  it("de boom heeft één regel voor de kap, na de trap; zij is niet te slepen", () => {
    expect(opbouwStand(doos1()).rompen.map((r) => [r.naam, r.soort])).toEqual([["r1", "bakje"], ["r2", "bakje"], ["r3", "bakje"], ["r4", "kap"]]);
    expect(kapSchalen(doos1())).toEqual(["r4", "r5"]);
    expect(sleepDoelen(doos1(), "r4")).toEqual([]);
    expect(stand(kaal())).toBeUndefined();
  });
  it("SA2, SA3: de hoogte en de hoek zijn een uitkomst, of vastgezet in beide helften; het slot geeft de uitkomst terug", () => {
    const o = doos1();
    expect(stand(o)).toMatchObject({ hoogte: { waarde: 93, vrij: false, min: 93 }, hoek: { waarde: 130.9, vrij: false, min: 90, max: 165 }, sluiting: "penLus", aantal: 2, kanTwee: true, handvat: true });
    const hoog = mag(pas(o, metKapHoogte(o, 110)));
    expect(["r4", "r5"].map((n) => opbouwVan(hoog).knopen[n]!.maten)).toEqual([{ Hi: 110 }, { Hi: 110 }]);
    expect(stand(hoog)!.hoogte).toEqual({ waarde: 110, vrij: true, min: 93 });
    expect(mag(pas(hoog, metKapHoogte(hoog, null)))).toEqual(o);
    const open = mag(pas(o, metKapHoek(o, 100)));
    expect(stand(open)!.hoek).toEqual({ waarde: 100, vrij: true, min: 90, max: 165 });
    expect(berekenTemplate(open).modulair!.zwenk!.kap!.schalen.map((s) => s.hoek)).toEqual([100, 100]);
    expect(stand(mag(pas(o, metKapHoek(o, 150))))!.hoek).toMatchObject({ waarde: 150, tafel: 130.9 });
    expect(isWeigering(pas(o, metKapHoek(o, 170)))).toBe(true);
    expect(mag(pas(open, metKapHoek(open, null)))).toEqual(o);
  });
  it("SA2, ET5: staat er later iets hogers onder, dan zegt het paneel dat de vastgezette hoogte te laag is", () => {
    const o = kaal();
    const k = metKap(o);
    const vast = mag(pas(k, metKapHoogte(k, 40)));
    const trap = mag(pas(vast, snel(vast, "trap").opbouw));
    expect(stand(trap)!.fout).toEqual({ code: "opbouwMaatKlein", waarden: { maat: "Hi", waarde: 40, min: 93 }, gebouwd: true });
  });
  it("SA4, SA5: de sluiting, het aantal en het handvat; de standaard staat niet in het bestand; opslaan en openen", () => {
    const o = metKap(kaal());
    const lint = mag(pas(o, metKapVelden(o, { sluiting: "lint" })));
    expect(opbouwVan(lint).kap).toEqual({ sluiting: "lint" });
    const een = mag(pas(lint, metKapVelden(lint, { aantal: 1, handvat: true })));
    expect(opbouwVan(een).kap).toEqual({ sluiting: "lint", aantal: 1, handvat: true });
    expect(stand(een)).toMatchObject({ sluiting: "lint", aantal: 1, handvat: true });
    expect((leesOntwerp(schrijfOntwerp(een)) as unknown as { ontwerp: Ontwerp }).ontwerp.modulair).toEqual(een.modulair);
    expect(mag(pas(een, metKapVelden(een, { sluiting: "penLus", aantal: 2, handvat: false })))).toEqual(o);
  });
  it("BD8: een handvat op een te klein dak is geweigerd; wordt de doos later te klein, dan noemt het paneel de reden", () => {
    const klein = metKap(kaal(110, 180));
    expect(pas(klein, metKapVelden(klein, { handvat: true }))).toMatchObject({ reden: "weiger.kapHandvat.reden" });
    const o = doos1();
    const smal = { ...o, parameters: { ...o.parameters, Wi: { ...o.parameters.Wi!, waarde: 80 } } } as Ontwerp;
    expect(stand(smal)!.fout).toMatchObject({ code: "kapHandvat", gebouwd: false });
    expect(stand(metKap(kaal(80, 180)))).toMatchObject({ aantal: 1, kanTwee: false });
  });
  it("OB6: alleen een kap met eigen keuzes vraagt eerst", () => {
    const o = metKap(kaal());
    expect(kapEigen(o)).toBe(false);
    expect([metKapHoogte(o, 50), metKapHoek(o, 100), metKapVelden(o, { handvat: true })].map((ob) => kapEigen(mag(pas(o, ob))))).toEqual([true, true, true]);
  });
});

describe("BD7, VG1: de schuiven", () => {
  it("Kap voor, Kap achter, Trap; gaat de trap open, dan gaat eerst de kap open; gaat de kap dicht, dan gaat de trap dicht", () => {
    const o = doos1();
    const r = berekenTemplate(o);
    const lijst = schuiven(o, r);
    expect(lijst.map((s) => s.romp!.sleutel)).toEqual(["box.romp.kapVoor", "box.romp.kapAchter", "box.opbouwb.trap"]);
    const [voor, achter, trap] = lijst.map((s) => s.id) as [string, string, string];
    const open = zetInFasen(r, { open: 0, lades: {}, deksel: 0 }, { scharnier: { [trap]: 0.5 } });
    expect(open.scharnieren).toMatchObject({ [voor]: 1, [achter]: 1, [trap]: 0.5 });
    expect(zetInFasen(r, open, { scharnier: { [voor]: 0 } }).scharnieren).toMatchObject({ [voor]: 0, [achter]: 1, [trap]: 0 });
  });
});
