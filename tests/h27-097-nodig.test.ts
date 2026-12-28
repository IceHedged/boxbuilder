// Bouwplan 0.9, ronde 0.9.7, stap C1, mechanisme T4 (V701 … V703): de kolom "Nodig" (LY2) volgt uit de tekens en de
// onderdelen van de stap. O-095-28 / PH-093-6 (een maat per vel), PH-095-2 (mes, schaar, knop, lussen), O-096-78 (onderdelen
// en gereedschap apart, de gaten met hun wijdte), O-096-91 (de codes van de stroken), O-9 / PH-13 (geen vel dat de stap niet
// gebruikt; het silhouet is de ware vorm), PH-092-10 (schaal en regels) en F7 / PH-6 / PH-7 / O-6 (pen en lus).
import { describe, expect, it } from "vitest";
import { referentieKaarten } from "../scripts/referenties";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { HStap } from "../src/boxbuilder/kern/handleiding";
import type { Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import { stapTekens } from "../src/boxbuilder/kern/instructie/tekens";
import { sluitingPlaats } from "../src/boxbuilder/kern/sluiting3d";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { breekMaat, nodigKolom, zinTekst } from "../src/boxbuilder/teken/stapblad";

const tk = teksten("nl");
const kaarten = new Map(referentieKaarten().map((k) => [k.naam, k.o]));
const geheugen = new Map<string, { r: TemplateResultaat; m: Beeldmodel; stappen: HStap[] }>();
const van = (naam: string) => {
  let x = geheugen.get(naam);
  if (!x) {
    const o = structuredClone(kaarten.get(naam)!);
    const r = berekenTemplate(o);
    const { model: m, stappen } = maakBeeldmodel(o, r, { camera: false });
    geheugen.set(naam, (x = { r, m, stappen }));
  }
  return x;
};
const stap = (naam: string, id: string) => van(naam).m.stappen.find((s) => s.id === id)!;
const papier = (naam: string, id: string) => stap(naam, id).nodig.papier.map((p) => `${p.naam} ${p.codes.join(",")}${p.strook ? ` [${p.strook.join(", ")}]` : ""} ${p.maat}`);
const hulp = (naam: string, id: string) => stap(naam, id).nodig.hulp.map((t) => zinTekst(tk, t));
const onderdelen = (naam: string, id: string) => (stap(naam, id).nodig.onderdelen ?? []).map((t) => zinTekst(tk, t));
const letOp = (naam: string, id: string) => (stap(naam, id).nodig.notities ?? []).map((t) => zinTekst(tk, t));
const kolom = (naam: string, id: string) => nodigKolom({ model: van(naam).m, stap: stap(naam, id), template: van(naam).m.template }, tk).join("\n");

const PROEF = ["o1", "o3", "o4", "chitsu-A", "bakkentoren", "bakkentoren-3-lagen-bak1-sier2", "d3", "d4", "magneetdoos", "modulair-luikjes", "modulair-magneetPen"] as const;

describe("V701: vellen in 'Nodig'", () => {
  it("O-095-28, PH-093-6: een regel per maat", () => {
    expect(papier("o1", "schotten.bak.buiten:schotten")).toEqual(["Binnenpapier P3 240,5 × 69", "Binnenpapier P4,P5,P6,P7 89,5 × 69"]);
  });
  it.each(PROEF)("%s: elk genoemd vel heeft de maat uit de stuklijst, en elk vel staat in precies één stap", (naam) => {
    const { r, m } = van(naam);
    const delen = new Map(berekenPapier(kaarten.get(naam)!, r).flatMap((p) => p.keuzes.flatMap((k) => k.optie.delen.map((d) => [d.label!, { d, soort: p.papier.naam }] as const))));
    const tel = new Map<string, number>();
    for (const s of m.stappen) for (const p of s.nodig.papier.filter((x) => !x.vouwkarton)) for (const c of p.codes.filter((x) => /^P\d+$/.test(x))) {
      const { d, soort } = delen.get(c)!;
      const g = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");
      expect([`${g(d.b)} × ${g(d.h)}`, `${g(d.h)} × ${g(d.b)}`], `${s.id} ${c}`).toContain(p.maat);
      expect(p.naam, `${s.id} ${c}`).toBe(soort);
      tel.set(c, (tel.get(c) ?? 0) + 1);
    }
    expect([...tel].filter(([, n]) => n !== 1)).toEqual([]);
    expect([...delen.keys()].filter((c) => !tel.has(c))).toEqual([]);
  });
  it("PH-13: 'kast bekleden' noemt alleen het grote vel; de stroken staan bij hun eigen stap", () => {
    expect(papier("modulair-magneetPen", "kast.buiten:kast.buiten")).toEqual(["Linnen P5 393,5 × 240,5"]);
    expect(papier("modulair-magneetPen", "kast.binnenScharnier")).toEqual(["Linnen P6,P7,P8 [K1–K2, K2–K3, K3–K4] 23 × 206,5"]);
  });
  it("O-096-91: de strook met haar code en haar naam, een regel per maat", () => {
    expect(papier("d4", "samen.schalenScharnier")).toEqual(["Linnen P19,P20 [SZ L–C L, SZ R–C R] 22 × 94", "Linnen P21,P22 [SZ L–C L, SZ R–C R] 20 × 94"]);
  });
  it("de strook van het deurtje staat er één keer, met het papier van de stuklijst (was: P19 en nog een keer als linnen)", () => {
    expect(papier("modulair-luikjes", "samen.deurtjeInOpening.deurtje")).toEqual(["Binnenpapier P19 [WG1–DE1] 23 × 49"]);
  });
});

describe("V702: gereedschap uit de tekens, onderdelen apart", () => {
  it.each(PROEF)("%s: elk teken heeft zijn gereedschap, en geen gereedschap zonder teken", (naam) => {
    for (const s of van(naam).m.stappen) {
      const t = stapTekens(s.beelden);
      const h = new Set(s.nodig.hulp.map((x) => x.sleutel));
      // (V963, V964, V965: het mes ook als de stap het vraagt zonder eigen beeld: de overmaat van een strook, de gleuf in de lade, het kruisschot)
      const uitleg = van(naam).stappen.find((x) => x.nummer === s.nummer)!.uitleg.sleutel;
      const mes = (s.nodig.notities ?? []).some((x) => x.sleutel === "nodig.naDrogen" || x.sleutel === "nodig.kruisInkeping") || uitleg === "huitleg.skelet.lade" || uitleg === "huitleg.skelet.ladeGleufHoogte";
      expect([h.has("hulp.mes"), h.has("hulp.schaar"), h.has("hulp.winkelhaak"), h.has("hulp.lijm")], s.id).toEqual([t.snijden || mes, t.knippen, t.haaks, t.lijm || !!s.nodig.drogen]);
      if (t.aftekenen) expect(h.has("hulp.meetlat"), s.id).toBe(true);
    }
  });
  it("PH-095-2: de hoeken van een kast: de schaar; het gat in het papier: het mes", () => {
    expect(hulp("o3", "kast.buiten:kast.buiten")).toEqual(["Lijm en kwast", "Schaar", "Vouwbeen", "Gewicht"]);
    expect(hulp("modulair-luikjes", "bak.buiten:bak.buiten")).toContain("Mes, liniaal en snijmat");
  });
  it("PH-095-2: de lussen van een losse bak, het lipje en de knop met hun maat uit de stuklijst", () => {
    expect(onderdelen("modulair-naaidoos", "losseBak.lussen")).toEqual(["2× linnen band 80 × 6 (lus)"]);
    expect(onderdelen("modulair-luikjes", "klep.lipje")).toEqual(["1× linnen band 60 × 15 (lipje)"]);
    expect(onderdelen("modulair-ladekastje", "lade1.knop")).toEqual(["1× knop Ø 10 × 10"]);
    expect(hulp("modulair-ladekastje", "lade1.knop")).toEqual(["Meetlat en potlood", "Priem"]);
  });
  it("PH-095-2: elk lipje, lint, elke knop en lus van de stuklijst staat precies zo vaak onder Onderdelen", () => {
    for (const naam of ["modulair-luikjes", "modulair-ladekastje", "modulair-dekDeurWand", "modulair-naaidoos"]) {
      const { r, m } = van(naam);
      for (const [code, sleutel] of [["lipje", "hulp.lipje"], ["lusjeLint", "hulp.lusjeLint"], ["klepstop", "hulp.klepstop"], ["knop", "hulp.knop"], ["lus", "hulp.sluitLus"]] as const) {
        const lijst = [...(r.band ?? []), ...(r.hulpmiddelen ?? [])].filter((x) => x.code === code).reduce((a, x) => a + x.aantal, 0);
        const nodig = m.stappen.flatMap((s) => s.nodig.onderdelen ?? []).filter((t) => t.sleutel === sleutel).reduce((a, t) => a + Number(t.waarden!.n), 0);
        expect(nodig, `${naam} ${code}`).toBe(lijst);
      }
    }
  });
  it("O-091-2 (nr. 2): de winkelhaak staat bij elke stap met het teken 'haaks', en alleen daar", () => {
    expect(hulp("o3", "lade.skelet")).toContain("Winkelhaak");
  });
  it("O-096-78: de gaten van de splitpennen: de wijdte bij de priem, de delen en het aantal onder 'Let op'", () => {
    expect(hulp("modulair-zwenkdoos", "bak.gaten")).toEqual(["Meetlat en potlood", "Priem (gaten 4,5 mm)"]);
    expect(letOp("modulair-zwenkdoos", "bak.gaten")).toEqual(["Gaten: 8 in B2 en B1, elk 4,5 mm wijd."]);
    expect(letOp("modulair-zwenkdoos", "arm.gaten")).toEqual(["Gaten: 2 in ZA, elk 4,5 mm wijd."]);
  });
  it("F7, PH-6, PH-7, O-6: pen en lus: de onderdelen, het mes, het vrije deel en het lijmvlak, en van welke rand de plaats telt", () => {
    const id = "kast.sluiting";
    expect(onderdelen("modulair-magneetPen", id)).toEqual(["2× pen 30 × 7", "2× lipje 49 × 8 (linnen band): 24 vrij, 25 op de plaat", "2× linnen band 52 × 6 (lus)"]);
    expect(hulp("modulair-magneetPen", id)).toEqual(["Lijm en kwast", "Meetlat en potlood", "Mes, liniaal en snijmat", "Gewicht"]);
    // S3: de rand is 204; 45 en 159 liggen elk 45 van een eind
    const sl = van("modulair-magneetPen").r.sluiting!;
    expect(sl.rand).toBe(204);
    expect(sl.posities.map(Math.round)).toEqual([45, 159]);
    expect(letOp("modulair-magneetPen", id)).toContain("Midden van elke sluiting: 45 mm van elk eind van de rand.");
  });
  it("S3: een verschoven sluiting telt van één kant; één sluiting staat in het midden", () => {
    const r = van("modulair-magneetPen").r;
    const met = (posities: number[]) => sluitingPlaats({ ...r, sluiting: { ...r.sluiting!, posities } });
    expect(met([45, 150])).toEqual({ sleutel: "sluiting.plaatsVan.links" });
    expect(met([102])).toEqual({ sleutel: "sluiting.plaatsMidden" });
  });
});

describe("V703: de tekeningetjes en de regels van de kolom", () => {
  it("O-9: het silhouet is de ware vorm: het gat van WG1 op zijn plaats, de driehoeken van D2", () => {
    const { r } = van("modulair-luikjes");
    const wg = r.karton.find((d) => d.code === "WG1")!;
    const svg = kolom("modulair-luikjes", "karton");
    const punten = /<polygon points="([^"]+)"[^>]*data-gat="WG1"/.exec(svg)![1]!.split(" ").map((p) => p.split(",").map(Number) as [number, number]);
    const plaat = /<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)"[^>]*data-silhouet="WG1"/.exec(svg)!.slice(1).map(Number);
    const schaal = wg.lengte / plaat[2]!;
    const gat = wg.gaten![0]!;
    // links van de linkerrand, onder van de onderrand (OP1)
    expect(Math.min(...punten.map((p) => p[0])) - plaat[0]!).toBeCloseTo(gat.x / schaal, 2);
    expect(plaat[1]! + wg.breedte / schaal - Math.max(...punten.map((p) => p[1]))).toBeCloseTo(gat.y / schaal, 2);
    expect(kolom("d2", "karton")).toMatch(/<polygon points="[^" ]+ [^" ]+ [^" ]+"[^>]*data-silhouet="DD"/);
  });
  it("PH-092-10: de kop noemt de schaal van de platen", () => {
    const svg = kolom("modulair-magneetPen", "kast.buiten:kast.buiten");
    expect(svg).toContain(">Karton (getekend op 1:5)<");
    expect(svg).toContain(">50 mm · 1:5<");
  });
  it("PH-092-10, O-096-78: een regel breekt niet binnen een maat, een getal met zijn eenheid of 'lipje 46 mm.'", () => {
    expect(breekMaat("KV Korte zijde vouwrand 1× 244 × 102", 40, 2.9)).toEqual(["KV Korte zijde vouwrand", "1× 244 × 102"]);
    expect(breekMaat("NLB  Bodem lade middendeel  1×  180 × 42,5", 54, 2.9)).toEqual(["NLB Bodem lade middendeel", "1× 180 × 42,5"]); // het aantal bij zijn maat
    expect(breekMaat("op C van de linker romp; vrije lengte lipje 46 mm.", 54, 2.8).filter((r) => /^(46|mm)|lipje$/.test(r))).toEqual([]);
    expect(breekMaat("strook DZ L–Z L, DZ R–Z R", 20, 2.9).filter((r) => /Z$/.test(r))).toEqual([]);
  });
});
