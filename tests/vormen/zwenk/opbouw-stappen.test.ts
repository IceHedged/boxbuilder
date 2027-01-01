// 27.35 HB2, HB5, HB8, HB9, KL1, KL2, MO3, AK2, AK7, BO2, BO6, BO15, BO16 (0.9.12, fase D; na de nakijkronde): de stappen en de
// kolom "Nodig" van de voorbeelden zoals de bouwer ze leest: elk deel, elke maat en elk vel bestaat, een romp zonder armen
// is af voor zij op de rand komt, en elk armstel noemt zijn eigen maten.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { hulpmiddelTekst } from "../../../src/boxbuilder/kern/bouwstenen/magneet";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { deelNaamVan, tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { rompnamen } from "../../../src/boxbuilder/teken/rompnamen";
import { beweegstappen } from "../../../src/boxbuilder/vormen/zwenk/handleiding-beweging";
import type { Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { penVan } from "../../../src/boxbuilder/vormen/zwenk/splitpennen";
import { doos2, doos6, metMaten, uitneembaar } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const tk = { nl: teksten("nl"), en: teksten("en") };
const zin = (t: unknown, taal: "nl" | "en" = "nl") => tekstVan(tk[taal], t as Parameters<typeof tekstVan>[1]);
function lees(ruw: Ontwerp) {
  const o = vulBekleding(ruw);
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  const { model, fouten } = maakBeeldmodel(o, r, { camera: false });
  const ids = stappen.map((s) => s.id);
  const na = (a: string, b: string) => { expect(ids, a).toContain(a); expect(ids, b).toContain(b); expect(ids.indexOf(a), `${b} na ${a}`).toBeLessThan(ids.indexOf(b)); };
  return { o, r, stappen, ids, na, model, fouten: [...fouten, ...dekking(o, r, stappen), ...volgordeFouten(o, r, stappen), ...gvFouten(o, r, stappen)], stap: (id: string) => model.stappen.find((s) => s.id === id)!, h: (id: string) => stappen.find((s) => s.id === id)! };
}
const D6 = lees(doos6());
const D2 = lees(doos2());
const UIT = lees(uitneembaar());
const K = { Li: 300, Wi: 150, Hi: 60, hb: 60 };
const alleen = (op: "midden" | "links" | "heleRand", soort: "vast" | "los") => lees(metMaten(K, { knopen: { r1: { plaats: { op }, koppeling: { soort } } } } as Opbouw));
/** Doos 6 met een eigen armstel voor de rechter zwenkbak. */
function metA2(a2: Record<string, unknown>, boren = true): Ontwerp {
  const o = structuredClone(doos6());
  const z = o.modulair!.zwenk!;
  z.opbouw!.armstellen = { ...z.opbouw!.armstellen, a2: { soort: "ketting", ...a2 } } as Opbouw["armstellen"] & {};
  if (!boren) delete z.gaten;
  return o;
}

describe("HB9, MO3: elk deel, elke maat en elk vel in een stap bestaat", () => {
  for (const [naam, x] of Object.entries({ doos6: D6, doos2: D2, uitneembaar: UIT })) {
    it(naam, () => {
      const maat = (l: number, b: number) => `${String(l).replace(".", ",")} × ${String(b).replace(".", ",")}`;
      const lijst = new Map(x.r.karton.map((k) => [k.code, `${maat(k.lengte, k.breedte)} ${k.aantal}`]));
      const vellen = new Set(berekenPapier(x.o, x.r).flatMap((p) => p.keuzes).flatMap((k) => k.optie.delen.map((d) => d.label)));
      for (const s of x.model.stappen) {
        for (const k of s.nodig.karton) expect(`${k.maat} ${k.aantal}`, `${s.id} ${k.code}`).toBe(lijst.get(k.code));
        for (const c of s.nodig.papier.flatMap((p) => p.codes)) expect(vellen.has(c), `${s.id} ${c}`).toBe(true);
      }
      expect(x.fouten).toEqual([]);
    });
  }
});

describe("MO3, FA8: het handvatschot", () => {
  it("de twee lagen worden gelijmd, na het bekleden van de bak en vóór het bekleden van de schotten; geen SL", () => {
    D6.na("r1~bak.binnen:bak.binnen", "r1~schotten.bak.handvat");
    D6.na("r1~schotten.bak.handvat", "r1~schotten.bak.buiten:schotten");
    D6.na("r1~samen.schottenPlaatsen.bak", "samen.vastOpRand.r1");
    const s = D6.stap("r1~schotten.bak.handvat");
    expect([zin(s.kop), zin(s.kop, "en")]).toEqual(["Middenbak: Handvatschot: lagen lijmen", "Centre tray: Handle divider: glue the layers"]);
    expect(zin(D6.h(s.id).uitleg)).toMatch(/^Het handvatschot is 2 gelijke platen, elk met het greepgat/);
    expect(s.nodig.karton.map((k) => [k.code, k.aantal, k.maat])).toEqual([["HVZM", 2, "149,5 × 98"]]);
    expect(s.beelden.map((b) => zin(b.zin))).toEqual(["Lijm de bovenkant van laag 1 (HVZM), buiten het gat.", "Leg laag 2 (HVZM) erop: randen en gaten gelijk.", "Druk aan en laat onder gewicht drogen."]);
    expect(D6.stappen.flatMap((x) => x.bouw).filter((c) => c === "SL")).toEqual([]);
  });
  it("de korte schotten ernaast hebben hun echte lengte, en het vel van HVZM is 165,5 × 200", () => {
    const s = D6.stap("r1~schotten.bak.buiten:schotten");
    expect(s.nodig.karton.map((k) => [k.code, k.maat])).toEqual([["SKZM", "25,5 × 56,5"]]);
    expect(s.nodig.papier.map((p) => p.maat)).toEqual(["41,5 × 115", "165,5 × 200"]);
    expect(s.beelden.map((b) => zin(b.zin))).toContain("Leg HVZM op de lijm, met het greepgat bij de vouw.");
    // H11.2: het gat ligt aan de kant van de vouw over de bovenrand (achter, kleine z)
    const plat = s.beelden.find((b) => zin(b.zin).startsWith("Leg HVZM"))!.delen.filter((d) => d.blok.code === "HVZM").map((d) => d.blok);
    const z = [Math.min(...plat.map((b) => b.min[2])), Math.max(...plat.map((b) => b.max[2]))];
    const gat = plat.filter((b) => b.max[2] < z[1]! - 1 && Math.abs(b.min[2] - z[0]!) < 1e-6).map((b) => b.max[2] - z[0]!);
    expect(Math.min(...gat)).toBeCloseTo(12, 6);
  });
  it("een doos zonder handvat krijgt de stap niet", () => {
    expect(UIT.ids.filter((id) => id.includes("handvat"))).toEqual([]);
  });
});

describe("HB2, HB5: een romp zonder armen is af voor zij op de rand komt", () => {
  it("doos 6 en de uitneembare bak: de middenbak en de losse bak eerst binnen bekleed, en nooit \"hangt al aan de armen\"", () => {
    D6.na("r1~bak.binnen:bak.binnen", "samen.vastOpRand.r1");
    UIT.na("r1~bak.binnen:bak.binnen", "samen.vastOpRand.r1");
    UIT.na("r2~bak.binnen:bak.binnen", "samen.losOpRand.r2");
    for (const x of [D6, D2, UIT]) {
      for (const s of x.model.stappen.filter((y) => /^r\d~/.test(y.id))) expect((s.nodig.notities ?? []).map((n) => n.sleutel), s.id).not.toContain("zwenk.notitie.bakDicht");
      // HB5, FA21 en 27.31: de armen op de doos; het binnenpapier van de doos over de benen van de splitpennen; de middenbak; de bakken
      x.na("samen.armenOpDoos", "bak~bak.binnen:bak.binnen");
      x.na("bak~bak.binnen:bak.binnen", "samen.vastOpRand.r1");
      x.na("samen.vastOpRand.r1", "samen.bakkenOpArmen");
      expect(zin(x.h("samen.vastOpRand.r1").uitleg)).toMatch(/Laat onder gewicht drogen\. De armen blijven nog leeg\.$/);
      expect(zin(x.h("samen.vastOpRand.r1").uitleg, "en")).toMatch(/Leave the arms empty for now\.$/);
    }
    // FA21: de losse bak na de middenbak en na de zwenkbak; de doos is af met alles erin (doos 2: haar lade)
    UIT.na("samen.bakkenOpArmen", "samen.losOpRand.r2");
    D2.na("bak~samen.ladePassen", "samen.vastOpRand.r1");
    expect((D6.stap("zwenkbak~bak.binnen:bak.binnen").nodig.notities ?? []).map((n) => zin(n))).toEqual(["Zwenk de bak eerst dicht: hij staat dan op de rand eronder. Hij hangt al aan de armen; het beeld toont alleen de bak."]);
  });
  it("zonder armen op de doos is ook de doos eerst helemaal af", () => {
    for (const x of [alleen("midden", "vast"), alleen("links", "vast"), alleen("heleRand", "vast")]) {
      x.na("bak~bak.binnen:bak.binnen", "samen.vastOpRand.r1");
      x.na("r1~bak.skelet", "r1~bak.binnen:bak.binnen");
      x.na("r1~bak.binnen:bak.binnen", "samen.vastOpRand.r1");
      expect(zin(x.h("samen.vastOpRand.r1").uitleg)).not.toMatch(/armen/);
      expect(zin(x.h("samen.vastOpRand.r1").uitleg, "en")).not.toMatch(/arms/);
      expect(x.fouten).toEqual([]);
    }
  });
});

describe("KL2: een losse romp komt zonder lijm op de rand", () => {
  it("geen lijm, geen gewicht, geen droogtijd; zij kan er weer af", () => {
    for (const [x, id] of [[UIT, "samen.losOpRand.r2"], [alleen("links", "los"), "samen.losOpRand.r1"]] as const) {
      const s = x.stap(id);
      expect([s.nodig.hulp, s.nodig.drogen, x.h(id).drogen]).toEqual([[], undefined, undefined]);
      expect(s.beelden.flatMap((b) => b.symbolen.map((y) => y.soort)).filter((y) => y === "lijm" || y === "drogen" || y === "aandrukken")).toEqual([]);
      expect(s.beelden.every((b) => b.lijm.length === 0)).toBe(true);
      expect(zin(s.beelden[0]!.zin)).toBe("Zet de bak op de doos.");
      expect(x.fouten).toEqual([]);
    }
  });
});

describe("HB9: één zwenkbak in het enkelvoud, met haar naam", () => {
  it("de doos met uitneembare bak", () => {
    const s = UIT.stap("samen.bakkenOpArmen");
    expect([zin(s.kop), zin(s.kop, "en")]).toEqual(["Zwenkbak rechts op de armen", "Right cantilever tray: onto the arms"]);
    expect(zin(UIT.h(s.id).uitleg)).toMatch(/^Prik eerst de gaten in de wanden van de bak open/);
    const tekst = [zin(UIT.h(s.id).uitleg), ...s.beelden.map((b) => zin(b.zin))].join(" ");
    expect(tekst).not.toMatch(/bakken|elke bodem|liggen/);
    expect([zin(UIT.h(s.id).uitleg, "en"), ...s.beelden.map((b) => zin(b.zin, "en"))].join(" ")).not.toMatch(/trays|each bottom/);
  });
  it("twee bakken: de kop van 27.31", () => {
    expect(zin(D6.stap("samen.bakkenOpArmen").kop)).toBe("Zwenkbakken op de armen");
  });
});

describe("BO2, BO19: de arm heet naar haar lagen", () => {
  const namen = (x: { o: Ontwerp; r: ReturnType<typeof berekenTemplate> }, taal: "nl" | "en") => x.r.karton.filter((k) => k.code.startsWith("ZA")).map((k) => deelNaamVan({ ...tk[taal], rompen: rompnamen((s, w) => tk[taal].t(s, w), x.o, x.r) }, "modulair", k.code, k.naam));
  it("boren: 2 lagen; aftekenen en prikken: de naam van altijd", () => {
    expect([namen(D6, "nl"), namen(D6, "en")]).toEqual([["Arm (2 lagen per arm)"], ["Arm (2 layers per arm)"]]);
    const o = voorbeeldRomp("zwenk");
    const r = berekenTemplate(o);
    expect(r.karton.find((k) => k.code === "ZA")!.naam).toBeUndefined();
    expect(namen({ o, r }, "nl")).toEqual(["Arm (3 lagen per arm)"]);
  });
  it("AK7: armstellen met een ander aantal lagen: elk haar eigen naam", () => {
    const o = metA2({ lagen: 4 });
    expect(namen({ o, r: berekenTemplate(o) }, "nl")).toEqual(["Arm (2 lagen per arm)", "Arm (4 lagen per arm)"]);
  });
});

describe("BO15, BO16: hoe een geboorde wand moet staan", () => {
  const notities = (x: typeof D6, id: string) => (x.stap(id).nodig.notities ?? []).map((n) => zin(n));
  it("de hoogte van de gaten, en recht tegenover elkaar als de wand niet om kan", () => {
    // B: 62 hoog, de gaten 20 onder de beklede rand; BZ: 20 boven de onderkant
    expect(notities(D6, "bak~bak.skelet")).toEqual(["Let op de gaten in B: zij horen 42,2 mm boven de onderrand."]);
    expect(notities(D6, "zwenkbak~bak.skelet")).toEqual(["Let op de gaten in BZ: zij horen 20 mm boven de onderrand, in beide wanden recht tegenover elkaar."]);
    expect(notities(D6, "r1~bak.skelet")).toEqual([]);
    expect(notities(UIT, "bak~bak.skelet")).toEqual(["Let op de gaten in B: zij horen 42,2 mm boven de onderrand, in beide wanden recht tegenover elkaar."]);
  });
  it("aftekenen en prikken: geen notitie (de gaten komen na het bouwen)", () => {
    const x = lees(metA2({}, false));
    expect(x.model.stappen.filter((s) => s.id.endsWith("bak.skelet")).flatMap((s) => s.nodig.notities ?? [])).toEqual([]);
  });
});

describe("HB8, VG1: de laatste stap vóór Klaar controleert de beweging", () => {
  it("doos 6: de zwenkbakken; doos 2: de zwenkbakken, dan de kleppen, dan de lade", () => {
    for (const x of [D6, D2, UIT]) expect(x.ids.slice(-2)).toEqual(["beweging", "klaar"]);
    const zinnen = (x: typeof D6, taal: "nl" | "en" = "nl") => x.stap("beweging").beelden.map((b) => zin(b.zin, taal));
    expect(zinnen(D6)).toEqual(["Zwenk de zwenkbakken open."]);
    expect(zinnen(UIT)).toEqual(["Zwenk de zwenkbak open."]);
    expect(zinnen(D2)).toEqual(["Zwenk de zwenkbakken open.", "Open daarna elke klep.", "Trek daarna elke lade open."]);
    expect(zinnen(D2, "en")).toEqual(["Swing the cantilever trays open.", "Then open each flap.", "Then pull each drawer open."]);
    expect(beweegstappen(D2.r).map((s) => [s.soort, s.ids.length])).toEqual([["Zwenk", 2], ["Klep", 2], ["Lade", 1]]);
    // geen lijm en geen droogtijd; elk beeld heeft een pijl en een deel dat beweegt
    expect([D2.h("beweging").drogen, D2.stap("beweging").nodig.hulp]).toEqual([undefined, []]);
    for (const b of D2.stap("beweging").beelden) expect([b.pijlen.length > 0, b.delen.some((d) => d.rol === "actie")], b.id).toEqual([true, true]);
  });
  it("beweegt er niets, of is er geen opbouw: geen stap", () => {
    expect(alleen("midden", "vast").ids).not.toContain("beweging");
    const o = voorbeeldRomp("zwenk");
    expect(handleidingStappen(o, berekenTemplate(o)).map((s) => s.id)).not.toContain("beweging");
  });
});

describe("AK2, AK7, BO6, BO15: elk armstel met zijn eigen maten", () => {
  const nodig = (x: typeof D6, id: string) => (x.stap(id).nodig.onderdelen ?? []).map((n) => zin(n));
  it("een eigen splitpen (4): twee boren, per doorsnee een beeld, en bij het bevestigen beide splitpennen", () => {
    const x = lees(metA2({ splitpen: 4 }));
    expect(zin(x.h("boren").uitleg)).toMatch(/een gat van 3 \/ 4 mm: 48 gaten/);
    expect(x.stap("boren").nodig.hulp.map((n) => zin(n))).toEqual(["Boor 3 mm", "Boor 4 mm"]);
    expect(zin(x.stap("boren").nodig.notities![0]!)).toMatch(/B: 4 × 3 mm \+ 4 × 4 mm, .*BZR: 4 × 4 mm/);
    expect(x.stap("boren").beelden.map((b) => zin(b.zin))).toEqual(expect.arrayContaining(["Boor in B op deze 2 kruisjes een gat van 3 mm.", "Boor in B op deze 2 kruisjes een gat van 4 mm.", "Boor in BZR op elk kruisje een gat van 4 mm: 2 per deel."]));
    for (const id of ["samen.armenOpDoos", "samen.bakkenOpArmen"]) expect(nodig(x, id)).toEqual(["4 splitpennen 3 mm, been 12 mm", "4 splitpennen 4 mm, been 12 mm"]);
    expect(x.r.modulair!.zwenk!.bakken.map((b) => penVan(x.r, b).doorsnee)).toEqual([3, 4]);
    expect(nodig(D6, "samen.armenOpDoos")).toEqual(["8 splitpennen 3 mm, been 12 mm"]);
    // B past niet andersom: links een ander gat dan rechts
    expect((x.stap("bak~bak.skelet").nodig.notities ?? []).map((n) => zin(n))[0]).toMatch(/recht tegenover elkaar/);
    expect(x.fouten).toEqual([]);
  });
  it("een arm van een andere maat (ZAB) is een eigen onderdeel met haar eigen aantal en lagen", () => {
    const x = lees(metA2({ lagen: 3, breedte: 20, splitpen: 4 }));
    expect(["arm.lagen", "arm.2.lagen"].map((id) => [zin(x.stap(id).kop), x.h(id).herhaling, x.h(id).uitleg.waarden!.n])).toEqual([["Arm (ZA): lagen lijmen", 4, "2"], ["Arm (ZAB): lagen lijmen", 4, "3"]]);
    x.na("arm.2.lagen", "boren");
    x.na("arm.2.buiten:arm.buiten2", "samen.armenOpDoos");
    expect(x.h("samen.armenOpDoos").nieuw.length).toBe(4 * 2 + 4 * 3);
    // BO5: wat er van het been binnen overblijft, hangt van de lagen af: 12 − 4,4 − 2,4 en 12 − 6,4 − 2,4
    expect(x.stap("samen.armenOpDoos").beelden.map((b) => zin(b.zin))).toContain("Vouw binnen de benen van elke splitpen naar links en rechts, 3,2/5,2 mm plat.");
    expect(x.fouten).toEqual([]);
  });
  it("aftekenen en prikken: de afstanden en de armlengte per armstel", () => {
    const x = lees(metA2({ breedte: 20 }, false));
    expect(x.stap("bak~bak.skelet")).toBeDefined();
    expect(x.stap("bak.gaten").beelden.map((b) => zin(b.zin)).slice(0, 4)).toEqual([
      "Merk links op B2: 12 en 40,5 van de hoek, 20 onder de rand (mm).",
      "Merk rechts op B2: 12 en 49,5 van de hoek, 20 onder de rand (mm).",
      "Merk rechts op B1: 12 en 40,5 van de hoek, 20 onder de rand (mm).",
      "Merk links op B1: 12 en 49,5 van de hoek, 20 onder de rand (mm).",
    ]);
    expect(zin(x.stap("arm.gaten").beelden[0]!.zin)).toBe("Merk twee gaten op ZA: 7,7 mm van elk eind, 70,5 mm hart op hart.");
    expect(zin(x.stap("arm.2.gaten").beelden[0]!.zin)).toBe("Merk twee gaten op ZAB: 10,2 mm van elk eind, 70,5 mm hart op hart.");
    expect(x.fouten).toEqual([]);
  });
  it("AK2: ongelijke bakken: de rust op de rand van beide", () => {
    const o = structuredClone(doos6());
    o.modulair!.zwenk!.opbouw!.knopen.zwenkLinks!.maten = { Li: 110 };
    const x = lees(o);
    const rust = x.r.modulair!.zwenk!.bakken.map((b) => Math.round(b.maten!.rust * 10) / 10).sort((a, b) => a - b).map((n) => String(n).replace(".", ","));
    expect(new Set(rust).size).toBe(2);
    expect(zin(x.stap("samen.bakkenOpArmen").beelden.at(-1)!.zin)).toContain(`nog ${rust.join("/")} mm op de rand`);
  });
  it("de regel van een hulpmiddel met een eigen sleutel: de maten uit het hulpmiddel zelf", () => {
    expect(hulpmiddelTekst({ code: "x", lengte: 14, breedte: 3.5, aantal: 6, regel: "hulpmiddel.regel.splitpenBeen" }, "nl")).toBe("Splitpen 3,5 mm, been 14 mm, 6 stuks");
  });
});
