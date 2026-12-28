// 27.33, 27.34 (0.9.7, na STOP 3; pakket A): V988 (het kraagvel van de Kraagdoos; H4, H16.3), V989 (een los deksel ligt met de plaat op
// het vel; AZ3, KH2, OM1), V990 (D4: de middenbak buiten bekleden vóór het linnen; N49, BB15, BC20) en V991 ("Strijk vel … glad op de
// bodem": de losse wanden op 8°; BR6, BR7b).
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingStappen, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { bc20 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { omhulling } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { kadersVanStap, tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities } from "./helpers/composities";
import { maakBeeldmodel } from "./helpers/eens";

const [nl, en] = [teksten("nl"), teksten("en")];
const zin = (b: Beeld) => zinTekst(nl, b.zin);
const model = (o: Ontwerp) => {
  const r = berekenTemplate(o);
  const uit = maakBeeldmodel(o, r);
  const stappen = uit.stappen;
  const beelden = (id: string) => uit.model.stappen.find((s) => s.nummer === stappen.find((z) => z.id === id)!.nummer)!.beelden;
  return { ...uit, r, beelden };
};
const vast = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
const kraagdoos = () => nieuwOntwerpVan("kraagdoos", "nl");
const d5 = () => nieuwOntwerpVan("bakkentoren", "nl", "d5");

describe("V988 (H4, H16.3; O-097-76): het kraagvel P3 en P4", () => {
  const uitslagen = (t?: number) => {
    const o = kraagdoos();
    if (t !== undefined) o.instellingen = { ...o.instellingen, t };
    const r = berekenTemplate(o);
    const D = r.karton.find((k) => k.code === "D")!;
    const vellen = berekenPapier(o, r).flatMap((p) => p.keuzes.filter((k) => k.laag === "kraag").flatMap((k) => k.optie.delen.map((d) => d.uitslag!)));
    return { D, vellen };
  };
  // de breedte van de contour op hoogte y (alle randen zijn recht of 45°)
  const breedteOp = (u: { contour: { x: number; y: number }[] }, y: number) => {
    const xs = u.contour.flatMap((a, i) => {
      const b = u.contour[(i + 1) % u.contour.length]!;
      return (a.y - y) * (b.y - y) < 0 ? [a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y)] : [];
    });
    return Math.max(...xs) - Math.min(...xs);
  };
  it("de maten: buiten en op de bovenrand 110,5, binnen 106,5, aan de buitenzijde een flap van 3; het vel blijft 116,5 × 100,5", () => {
    const { D, vellen } = uitslagen();
    expect(D.lengte).toBe(110.5);
    expect(vellen.map((u) => [u.naam, u.breedte, u.hoogte])).toEqual([["D", 116.5, 100.5], ["D", 116.5, 100.5], ["E", 66, 100.5], ["E", 66, 100.5]]);
    const u = vellen[0]!;
    // buitenzijde onder de flap · flap · bovenrand (20–22) · binnenzijde
    expect([2, 12, 21, 23, 90].map((y) => Math.round(breedteOp(u, y) * 1000) / 1000)).toEqual([110.5, 116.5, 110.5, 106.5, 106.5]);
    // de flap alleen in het uitstekende deel (u werkelijk 14,9), 45° aan beide einden
    const flap = u.contour.filter((p) => p.x < 3 - 1e-9).map((p) => Math.round(p.y * 100) / 100).sort((a, b) => a - b);
    expect(flap).toEqual([8.1, 17]);
    // de sprong ligt op de tweede vouw
    expect(u.hulpvouwen.map((l) => [l.van.x, l.naar.x, l.van.y])).toEqual([[5, 111.5, 22]]);
  });
  it.each([1.5, 3])("bij karton van %s is het binnen 2t smaller", (t) => {
    const { D, vellen } = uitslagen(t);
    expect(breedteOp(vellen[0]!, 20 + t + 5)).toBeCloseTo(D.lengte - 2 * t, 6);
    expect(breedteOp(vellen[0]!, 20 + t / 2)).toBeCloseTo(D.lengte, 6);
  });
  it("de stap: eerst buiten aandrukken, dan de flap om de hoek; P5 en P6 komen daarna", () => {
    const { beelden } = model(kraagdoos());
    const b = beelden("kraag.buiten:kraag");
    expect(b.map(zin).slice(2, 7)).toEqual([
      "Strijk vel P3, P4 glad op de wand.",
      "Vouw vel P3, P4 over de bovenrand en wrijf aan.",
      "Druk de omslag van vel P3, P4 buiten aan tegen wand D.",
      "Vouw de flap van vel P3, P4 om de hoek en wrijf aan.",
      "Leg vel P5, P6 naast de kraag, lijmkant boven, en smeer in.",
    ]);
    expect(b).toHaveLength(11);
    expect(zinTekst(en, b[5]!.zin)).toBe("Fold the flap of sheet P3, P4 round the corner and rub down.");
    // de flap ligt op de kopse kant van D, buiten: in het vlak van de korte kant van de kraag; een loep toont hem
    const h = omhulling(b[5]!.delen.map((d) => d.blok).filter((z) => z.materiaal === "karton"));
    for (const q of b[5]!.papier.filter((p) => p.actie)) for (const p of q.punten) expect(Math.min(Math.abs(p[0] - h.min[0]), Math.abs(p[0] - h.max[0]))).toBeLessThan(0.3);
    expect(b[5]!.loep).toBeDefined();
    // het vel aan de binnenkant raakt de korte wanden E niet meer in de hoek: tussen de E's is 106,5
    const binnen = b[2]!.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[0]));
    expect(Math.min(...binnen)).toBeCloseTo(h.min[0] + 2, 1);
    expect(Math.max(...binnen)).toBeCloseTo(h.max[0] - 2, 1);
  });
});

describe("V988: de twee kleine flappen kiezen de camera van de kraag niet", () => {
  it.each(["kraagdoos@groot", "kraagdoos@klein"])("%s: elk beeld van de kraag van links voor (was: van rechts of van achter)", (id) => {
    const { model: m, stappen } = model(composities().find((c) => c.id === id)!.maak());
    const nrs = new Set(stappen.filter((s) => s.onderdeel === "kraag").map((s) => s.nummer));
    expect(new Set(m.stappen.filter((s) => nrs.has(s.nummer)).flatMap((s) => s.beelden.map((b) => b.camera)))).toEqual(new Set(["boven-voor-links"]));
  });
});

describe("V989 (AZ3, KH2, OM1; O-097-51): een los deksel met de plaat op het vel, de open kant boven", () => {
  const veelhoek = () => {
    const o = nieuwOntwerpVan("veelhoek", "nl");
    o.parameters.bovenkant = vast(1);
    return vulBekleding(o);
  };
  const GEVALLEN: [string, () => Ontwerp][] = [["Kraagdoos", kraagdoos], ["D5", d5], ["Theedoos", () => voorbeeld("theedoos")], ["Sierdoos", () => nieuwOntwerpVan("modulair", "nl", "sierdoos")], ["venster", () => voorbeeld("venster")], ["vrije vorm", () => voorbeeld("vrijeVorm")], ["veelhoek met deksel", veelhoek]];
  it.each(GEVALLEN)("%s: F ligt onder in elk beeld van bouwen, buiten en binnen bekleden", (_n, maak) => {
    const { model: m, stappen } = model(maak());
    const van = stappen.filter((s) => s.onderdeel === "deksel" && (s.soort === "bouw" || s.soort === "bekleed"));
    expect(van.map((s) => s.soort)).toEqual(["bouw", "bekleed", "bekleed"]);
    for (const s of van)
      for (const b of m.stappen.find((x) => x.nummer === s.nummer)!.beelden) {
        if (b.soort === "omdraaien") continue;
        const F = b.delen.filter((d) => d.blok.code === "F").map((d) => d.blok);
        const wand = b.delen.filter((d) => /^[GH]\d*$/.test(d.blok.code)).map((d) => d.blok);
        expect(b.omgedraaid, zin(b)).toBe(true);
        if (F.length && wand.length) expect(omhulling(F).max[1], zin(b)).toBeLessThan(omhulling(wand).max[1] - 3);
      }
  });
  it.each(GEVALLEN)("%s: het deksel wordt pas aan het eind teruggedraaid; geen \"Draai om\" zonder reden", (naam, maak) => {
    const { model: m, stappen } = model(maak());
    const nrs = new Set(stappen.filter((s) => s.onderdeel === "deksel").map((s) => s.nummer));
    const draai = m.stappen.filter((s) => nrs.has(s.nummer)).flatMap((s) => s.beelden).filter((b) => b.soort === "omdraaien").map(zin);
    // (SI1: de vulling komt op de buitenkant van F: daarvoor en daarna draait het deksel om)
    expect(draai).toEqual([...(naam === "Sierdoos" ? ["Draai het deksel om.", "Draai het deksel om."] : []), "Draai het deksel terug."]);
  });
  it("D5, stap 14: de wanden van het vel gaan omhoog, zoals de zin zegt", () => {
    const { beelden } = model(d5());
    const b = beelden("deksel.buiten:deksel.buiten").filter((x) => /omhoog/.test(zin(x)));
    expect(b).toHaveLength(2);
    const hoog = (p: Beeld["papier"][number]) => p.punten.reduce((n, q) => n + q[1], 0) / p.punten.length;
    for (const x of b) {
      // (het paneel vóór de vouw is doorzichtig, met `:voor`)
      const paren = x.papier.filter((p) => p.actie && p.rol?.endsWith("Wand")).flatMap((p) => x.papier.filter((q) => q.id === `${p.id}:voor`).map((q) => [hoog(q), hoog(p)] as const));
      expect(paren).toHaveLength(2);
      for (const [voor, na] of paren) expect(na).toBeGreaterThan(voor + 20);
    }
  });
  it('een deksel heeft geen bodem: "Zet het deksel met F op het vel" (Z3 van de nakijker)', () => {
    const { model: m } = model(kraagdoos());
    const b = m.stappen.flatMap((x) => x.beelden).filter((x) => x.zin.sleutel === "beeld.opVelMet");
    expect(b.map(zin)[0]).toMatch(/^Zet het deksel met F op het vel, /);
    expect(zinTekst(en, b[0]!.zin)).toMatch(/^Place the lid with F on the sheet, /);
  });
  it("veelhoek met deksel: de zin noemt de wand met haar nummer (V751), ook op zijn kop", () => {
    const { beelden } = model(veelhoek());
    const z = beelden("deksel.buiten:deksel.buiten").map(zin).filter((x) => /wand/.test(x) && /strook/.test(x));
    expect(z).toHaveLength(8);
    for (const x of z) expect(x).toMatch(/wand G\d /);
    expect(new Set(z.map((x) => /G\d/.exec(x)![0])).size).toBe(8);
  });
});

describe("V990 (N49, BB15, BC20; O-097-82): Vleugelkubus, de middenbak buiten bekleden vóór het linnen", () => {
  const d4 = () => nieuwOntwerpVan("d4", "nl");
  it("de volgorde, zonder fout in de bouwvolgorde (BV5, BV6)", () => {
    const o = d4();
    const r = berekenTemplate(o);
    const stappen = handleidingStappen(o, r);
    expect(stappen.map((s) => s.id)).toEqual(["karton", "middenbak.skelet", "middenbak.buiten:middenbak.buiten", "schaal.skelet", "samen.schalenScharnier", "middenbak.binnen:middenbak.binnen", "schaal.buiten:schaal.buiten", "schaal.binnen:schaal.binnen", "klaar"]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    expect(nl.t(stappen[4]!.uitleg.sleutel)).toBe("Lijm de linnen stroken tussen de beklede middenbak en het skelet van elke schaal, vóór het bekleden van de schalen.");
    expect(en.t(stappen[4]!.uitleg.sleutel)).toBe("Glue the cloth strips between the covered centre tray and the frame of each shell, before covering the shells.");
  });
  it("bij het grote vel is er nog geen linnen en geen schaal; \"Nodig\" noemt het linnen pas bij stap 5", () => {
    const { beelden, model: m } = model(d4());
    for (const b of beelden("middenbak.buiten:middenbak.buiten")) expect(b.delen.filter((d) => d.blok.groep.startsWith("scharnier") || d.blok.groep === "schaal").map((d) => d.blok.id), zin(b)).toEqual([]);
    const papier = m.stappen.map((s) => s.nodig.papier.flatMap((p) => p.codes));
    expect(papier[2]).toEqual(["P1"]);
    expect([...papier[4]!].sort()).toEqual(["P19", "P20", "P21", "P22"]);
  });
  it("BC20: de strook ligt op de middenbak op het papier; ligt het vel er nog niet, of ligt er papier op de schaal, dan is dat een fout", () => {
    const { model: m, r, staat } = model(d4());
    expect(bc20(m, { r, staat })).toEqual([]);
    // het papier van de middenbak weg vóór de strook (stap 5): vier stroken op kaal karton, in één stap
    const kaal = staat.map((s, i) => (i === 4 ? { ...s, materiaal: new Map([...s.materiaal].filter(([, x]) => x.vlak !== "middenbak.buiten")) } : s));
    expect(bc20(m, { r, staat: kaal }).length).toBeGreaterThan(0);
    // elke andere doos houdt de oude regel
    expect(bc20(m, { r: { ...r, template: "d2" }, staat }).length).toBeGreaterThan(0);
    const laatste = staat.at(-1)!;
    expect(bc20(m, { r, staat: staat.map((s, i) => (i === 4 ? laatste : s)) }).some((x) => /ligt op SZ/.test(x))).toBe(true);
  });
});

describe("V991 (BR6, BR7b; O-097-66): \"Strijk vel … glad op de bodem\"", () => {
  // de hoek van een los paneel met de loodlijn, uit zijn hoogste en laagste punten
  const helling = (b: Beeld): number[] =>
    b.papier.filter((p) => !p.actie && !p.geest && /Wand$/.test(p.rol ?? "") && p.punten.length >= 4).map((p) => {
      const [e, f] = [p.punten[1]!.map((v, i) => v - p.punten[0]![i]!), p.punten[2]!.map((v, i) => v - p.punten[0]![i]!)];
      const n = [e[1]! * f[2]! - e[2]! * f[1]!, e[2]! * f[0]! - e[0]! * f[2]!, e[0]! * f[1]! - e[1]! * f[0]!];
      return (Math.asin(Math.abs(n[1]!) / Math.hypot(...n)) * 180) / Math.PI;
    });
  it.each([["Kraagdoos, deksel", kraagdoos, "deksel.binnen:deksel.binnen"], ["D5, deksel", d5, "deksel.binnen:deksel.binnen"], ["Vleugelkubus", () => nieuwOntwerpVan("d4", "nl"), "middenbak.binnen:middenbak.binnen"]] as [string, () => Ontwerp, string][])("%s: 8° in dat beeld, 70° vanaf de eerste wand", (_n, maak, id) => {
    const alle = model(maak()).beelden(id);
    const i = alle.findIndex((b) => /glad op de bodem/.test(zin(b)));
    const nu = helling(alle[i]!);
    expect(nu.length).toBeGreaterThan(0);
    for (const g of nu) expect(g).toBeCloseTo(8, 0);
    expect(Math.max(...helling(alle[i + 1]!))).toBeCloseTo(70, 0);
  });
});

describe("V991 (N39, BT1): de contour van het bodemstuk ligt boven de losse wanden, niet over een dichte wand", () => {
  const tekening = (o: Ontwerp) => {
    const { model: m, beelden } = model(o);
    const id = beelden("deksel.binnen:deksel.binnen").find((x) => /glad op de bodem/.test(zin(x)))!.id;
    const x = m.stappen.flatMap((s) => kadersVanStap(s)).find((k) => k.beeld.id === id)!;
    const svg = beeldSvg(x.beeld, tekenInstelling(m, nl, x.kader));
    const lijn = /d="([^"]+)"[^>]*data-actie="1"/.exec(svg)![1]!;
    // de lengte van de contour langs elke as van de bodem (de twee assen lopen in het beeld elk een andere kant op)
    const lang = [0, 0];
    for (const [, x0, y0, x1, y1] of lijn.matchAll(/M(\S+) (\S+) L(\S+) (\S+)/g)) {
      const [dx, dy] = [Number(x1) - Number(x0), Number(y1) - Number(y0)];
      lang[dx * dy > 0 ? 0 : 1]! += Math.hypot(dx, dy);
    }
    return { svg, lang };
  };
  it("D5, deksel: na de contour in de actiekleur komt geen gevuld vlak van het vel of het karton meer; alle vier de randen", () => {
    const { svg, lang } = tekening(d5());
    // (een vlak heeft een vulling en een rand van 0,08 in dezelfde kleur)
    expect(svg.lastIndexOf('stroke-width="0.08"')).toBeLessThan(svg.indexOf('data-actie="1"'));
    expect(lang[0]! / lang[1]!).toBeCloseTo(1, 1);
  });
  it("Theedoos, deksel: de rand achter de dichte wand H is niet getekend", () => {
    const { lang } = tekening(voorbeeld("theedoos"));
    // (F is 255,5 × 105,5: met alle vier de randen was dit 0,41)
    expect(lang[1]! / lang[0]!).toBeLessThan(0.3);
  });
});
