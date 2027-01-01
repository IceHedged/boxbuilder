// 27.35 FA33, MO3, H11.2, VV3, HL3, KL1, HB1, HB5 (0.9.12): het bekleedplan van het handvatschot (de uitslag en de beelden), de ronde hoeken bij het
// snijden, en wat de bouwer bij de middenbak leest: waar de lijm en het gewicht komen, en hoe hij de doos optilt.
import { beforeAll, describe, expect, it } from "vitest";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { handvatvel, handvatvelVorm } from "../../../src/boxbuilder/kern/bekleding/handvatvel";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { gelijkeIndeling } from "../../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { vormVanOntwerp } from "../../../src/boxbuilder/kern/contract/vormen";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import type { Ruimte } from "../../../src/boxbuilder/kern/modulair/boom";
import { pasToe, type Gereedschap } from "../../../src/boxbuilder/kern/modulair/gereedschap";
import { handvatPlaat } from "../../../src/boxbuilder/kern/modulair/module/handvat";
import { metRompRuimte } from "../../../src/boxbuilder/kern/modulair/rompen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { snijoverzicht } from "../../../src/boxbuilder/kern/snijoverzicht";
import { effectieveStuklijst } from "../../../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import type { Punt } from "../../../src/boxbuilder/kern/uitslag";
import { grijsbordPaginas, teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { grijsbordKeuze } from "../../../src/boxbuilder/kern/kartonindeling";
import { snijoverzichtPagina, tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { rompnamen } from "../../../src/boxbuilder/teken/rompnamen";
import { breedtePt } from "../../../src/gedeeld/lettertype/maten";
import { doos2, doos4, doos6, doos6Kaal, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { metMiddenbak } from "../../helpers/zwenk-modules";

const tk = { nl: teksten("nl") };
const zin = (t: unknown) => tekstVan(tk.nl, t as Parameters<typeof tekstVan>[1]);
function lees(ruw: Ontwerp) {
  const o = vulBekleding(ruw);
  const r = berekenTemplate(o);
  const { model, fouten, stappen } = maakBeeldmodel(o, r, { camera: false });
  return { o, r, fouten, stap: (id: string) => model.stappen.find((s) => s.id === id)!, h: (id: string) => stappen.find((s) => s.id === id)!, notities: (id: string) => (model.stappen.find((s) => s.id === id)!.nodig.notities ?? []).map((n) => n.sleutel), model };
}
let D6: ReturnType<typeof lees>, D2: ReturnType<typeof lees>, KORT: ReturnType<typeof lees>;
beforeAll(() => {
  D6 = lees(doos6());
  D2 = lees(doos2());
  const dwars = metRompRuimte(doos6Kaal(), "r1", { vakindeling: gelijkeIndeling("breedte", [2, 2]), inhoud: {} });
  KORT = lees(pasToe(dwars, { soort: "zwenk", handvat: { romp: "r1", kant: "kort", keuze: { schot: 0 } } } as Gereedschap, "") as Ontwerp);
});
const BEKLEED = "r1~schotten.bak.buiten:schotten";

/** De breedte van het vel op hoogte y: van de linker- tot de rechterrand van de snijlijn. */
function breedte(contour: readonly Punt[], y: number): number {
  const xs = contour.flatMap((a, i) => { const b = contour[(i + 1) % contour.length]!; return (a.y - y) * (b.y - y) < 0 ? [a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)] : []; });
  return Math.max(...xs) - Math.min(...xs);
}

describe("FA33: de uitslag van het vel om het handvatschot", () => {
  const plaat = handvatPlaat(149.5, 98, { lengte: 80, hoogte: 25, straal: 12.5 });
  const s = { code: "HV", lengte: 165.5, breedte: 200, aantal: 1, rand: 4, handvat: { rand: 57.5, hoek: 12, gat: plaat.gat } };
  const u = handvatvel("x", s, 4);
  it("de maat blijft (L + 16) × (2H + T); flappen van 8 tot 1 onder de rand van de bak, aan beide einden van beide helften", () => {
    expect([u.breedte, u.hoogte]).toEqual([165.5, 200]);
    // de tweede helft ligt boven in het vel (y = de hoogte in het schot), de eerste onder (200 − de hoogte)
    for (const y of [1, 56]) for (const q of [y, 200 - y]) expect(breedte(u.contour, q)).toBeCloseTo(165.5, 6);
  });
  it("boven de rand: de eerste helft heeft tongen van 8 om de zijkant; de tweede helft is gelijk met het karton", () => {
    expect(breedte(u.contour, 70)).toBeCloseTo(149.5, 6);
    expect(breedte(u.contour, 200 - 70)).toBeCloseTo(165.5, 6);
    // tussen de flap en de tong ligt een snede van 1 tot het karton
    expect(breedte(u.contour, 200 - 57)).toBeCloseTo(149.5, 6);
  });
  it("de ronde hoek: de tong is bij de bovenrand zo breed als het karton dik is, en opzij 8; inkepingen om de 5, tot 1 van het karton", () => {
    const v = handvatvelVorm(s, 4);
    const lang = (i: number, k: number) => Math.hypot(v.tongen[i]!.vrij[k]![0] - v.tongen[i]!.rand[k]![0], v.tongen[i]!.vrij[k]![1] - v.tongen[i]!.rand[k]![1]);
    expect(lang(0, 0)).toBeCloseTo(4, 6);
    expect(lang(3, 4)).toBeCloseTo(8, 6);
    // elke tong dekt de rand van beide lagen
    for (const [i, t] of v.tongen.entries()) for (const k of t.rand.keys()) expect(lang(i, k)).toBeGreaterThan(4 - 1e-6);
    expect(v.inkepingen).toHaveLength(5);
    for (const [, binnen] of v.inkepingen) expect(Math.hypot(binnen[0] - (149.5 - 12), binnen[1] - (98 - 12))).toBeCloseTo(13, 6);
  });
  it("de twee helften overlappen elkaar niet in het vel: de snijlijn kruist zichzelf nergens", () => {
    const c = u.contour;
    const kruist = (a: Punt, b: Punt, p: Punt, q: Punt) => { const d = (o: Punt, m: Punt, n: Punt) => (m.x - o.x) * (n.y - o.y) - (m.y - o.y) * (n.x - o.x); return d(a, b, p) * d(a, b, q) < -1e-9 && d(p, q, a) * d(p, q, b) < -1e-9; };
    for (let i = 0; i < c.length; i++) for (let j = i + 2; j < c.length; j++) if (i || j < c.length - 1) expect(kruist(c[i]!, c[i + 1]!, c[j]!, c[(j + 1) % c.length]!), `${i}-${j}`).toBe(false);
  });
  it("het greepgat staat in beide helften, gespiegeld om de vouw, en wordt pas na het plakken gesneden", () => {
    const ys = u.naDrogenSnijden.flatMap((l) => [l.van.y, l.naar.y]);
    const [boven, onder] = [ys.filter((y) => y < 100), ys.filter((y) => y > 100)];
    expect([Math.min(...boven), Math.max(...boven)]).toEqual([61, 86]);
    // (de eerste helft: de inkepingen vanuit het midden, tot 1 van de rand)
    expect(Math.min(...onder)).toBeGreaterThan(200 - 86);
    expect(Math.max(...onder)).toBeLessThan(200 - 61);
  });
  it("doos 6, doos 2 en het handvat op de korte zijde krijgen dit vel", () => {
    for (const [x, maat] of [[D6, [165.5, 200]], [D2, [155.5, 200]], [KORT, [71.5, 200]]] as const) {
      const vel = berekenPapier(x.o, x.r).flatMap((p) => p.keuzes).flatMap((k) => k.optie.delen).find((d) => d.naam === "HVZM")!.uitslag!;
      expect([vel.breedte, vel.hoogte]).toEqual(maat);
      expect(breedte(vel.contour, 70)).toBeCloseTo(maat[0] - 16, 6);
      expect(vel.sneden!.length).toBeGreaterThan(10);
    }
  });
  it("een vak naast het handvat met eigen schotten: nog steeds één vel, met de dikte van beide lagen", () => {
    const o = pasToe(metMaten({ Li: 340, Wi: 150, Hi: 60, hb: 60 }, metMiddenbak(110)), { soort: "zwenk", handvat: { romp: "r1", kant: "lang", keuze: { schot: 0 } } } as Gereedschap, "") as Ontwerp;
    o.modulair!.rompen!.r1!.ruimte.inhoud = { "0.0": [{ ruimte: { vakindeling: gelijkeIndeling("lengte", [2]), inhoud: {} } as Ruimte }] };
    const x = lees(o);
    expect(x.fouten).toEqual([]);
    expect(x.model.stappen.flatMap((s) => s.nodig.papier.map((p) => p.maat)).filter((m) => m?.endsWith("× 200"))).toEqual(["165,5 × 200"]);
  });
});

describe("FA33: de beelden van het vel om het handvatschot", () => {
  const ZINNEN = ["beeld.handvatVel", "beeld.handvatOpVel", "beeld.handvatTongen", "beeld.vrijInsnijden", "beeld.vrijOmvouwen", "beeld.handvatTweede", "beeld.vouwOverRand", "beeld.handvatGatTweede", "beeld.schotFlappen"];
  it("het gat wordt bekleed voordat de tweede helft eroverheen komt, en daarna pas de tweede laag weggesneden", () => {
    for (const x of [D6, D2, KORT]) {
      expect(x.fouten).toEqual([]);
      expect(x.stap(BEKLEED).beelden.map((b) => b.zin.sleutel).slice(-9)).toEqual(ZINNEN);
    }
    expect(D2.stap(BEKLEED).beelden).toHaveLength(9);
  });
  it("de bovenkant is kaal tot de tweede helft eroverheen gaat; daarna ligt die op beide lagen (4 dik), met het gat open na het snijden", () => {
    const b = D6.stap(BEKLEED).beelden.slice(-9);
    const tweede = (i: number) => b[i]!.papier.find((p) => p.id.endsWith(":helft2"))!;
    for (const i of [0, 1, 2, 3, 4, 5]) expect(Math.max(...tweede(i).punten.map((p) => p[1])), b[i]!.zin.sleutel).toBe(0);
    expect(Math.min(...tweede(6).punten.map((p) => p[1]))).toBeGreaterThan(4);
    expect(tweede(6).gaten).toBeUndefined();
    expect(tweede(7).gaten).toHaveLength(1);
    // het karton in de beelden is 4 dik
    expect(Math.max(...b[3]!.delen.map((d) => d.blok.max[1]))).toBe(4);
  });
  it("H11.2: geen flap reikt boven de rand van de bak, in geen beeld", () => {
    for (const x of [D6, D2, KORT]) {
      const plaats = x.stap("r1~samen.schottenPlaatsen.bak").beelden;
      const hoog = (i: number) => plaats[i]!.papier.filter((p) => p.id.startsWith("HV:flap"));
      expect(hoog(1)).toHaveLength(4);
      const rand = Math.max(...plaats[1]!.delen.filter((d) => /^[BC]\d$/.test(d.blok.id)).map((d) => (d.vol ?? d.blok).max[1]));
      expect(Math.max(...hoog(1).flatMap((p) => p.punten.map((q) => q[1])))).toBeLessThan(rand);
      // en zij steken niet in de andere laag van het schot (2 lagen, elk t)
      const d = hoog(1).flatMap((p) => p.punten);
      const as = KORT === x ? 2 : 0;
      expect(Math.min(...d.map((q) => Math.abs(q[as]))), x.o.naam).toBeGreaterThan(1.9);
    }
  });
});

describe("MO3, HL3, OP8: de ronde hoeken bij het snijden", () => {
  const overzicht = (x: ReturnType<typeof lees>) => {
    const namen = { ...tk.nl, rompen: rompnamen((s, w) => tk.nl.t(s as never, w), x.o, x.r) };
    return snijoverzichtPagina("x", "modulair", snijoverzicht(effectieveStuklijst(x.o, x.r)), namen as never, "");
  };
  const punten = (svg: string, soort: "deel" | "gat", code: string) => new RegExp(`<polygon points="([^"]+)"[^>]*data-${soort}="${code}"`).exec(svg)![1]!.split(" ").map((p) => p.split(",").map(Number) as [number, number]);
  it("het snijoverzicht: de ronde hoeken aan de kant van het greepgat, het gat met ronde einden, de code eronder", () => {
    for (const x of [D6, D2, KORT]) {
      const svg = overzicht(x);
      const [plaat, gat] = [punten(svg, "deel", "HVZM"), punten(svg, "gat", "HVZM")];
      const y = (p: [number, number][]) => [Math.min(...p.map((q) => q[1])), Math.max(...p.map((q) => q[1]))] as const;
      const [[boven, onder], [gb, go]] = [y(plaat), y(gat)];
      const breed = (h: number) => { const xs = plaat.filter((q) => Math.abs(q[1] - h) < 0.01).map((q) => q[0]); return Math.max(...xs) - Math.min(...xs); };
      expect(gb - boven).toBeLessThan(onder - go);
      expect(breed(boven)).toBeLessThan(breed(onder) - 1);
      expect(gat.length).toBeGreaterThan(8);
      const code = /<text x="[\d.]+" y="([\d.]+)"[^>]*>HVZM<\/text>/.exec(svg.slice(svg.indexOf('data-gat="HVZM"')))!;
      expect(Number(code[1])).toBeGreaterThan(go);
    }
  });
  it("stap 1: een beeld rondt de twee hoeken af (straal 12), en de plaat met het gat heeft haar ronde hoeken", () => {
    const b = D6.stap("karton").beelden;
    expect(b.slice(1).map((x) => zin(x.zin))).toEqual(["Rond in HVZM de twee hoeken bij het greepgat af, straal 12 mm.", "Snijd in HVZM een afgerond gat van 80 × 25: links 34,5, onder 61 mm."]);
    const ver = (i: number) => { const p = b[i]!.delen.filter((d) => d.rol !== "actie").flatMap((d) => d.blok.prisma?.punten ?? []); return [Math.min(...p.filter((q) => q[1] < 0.01).map((q) => q[0])), Math.min(...p.filter((q) => q[1] > 97.9).map((q) => q[0]))]; };
    for (const i of [1, 2]) expect(ver(i).map(Math.round)).toEqual([12, 0]);
  });
});

describe("V592, HB9: het controleblok: de maat begint naast de code", () => {
  it("doos 6: elke code staat ten minste 1 mm vóór haar maat; een zwenkdoos zonder opbouw meet niet", () => {
    const keuze = grijsbordKeuze(D6.o.grijsbord, D6.o.template);
    const namen = { ...tk.nl, rompen: rompnamen((s, w) => tk.nl.t(s as never, w), D6.o, D6.r) };
    const svgs = grijsbordPaginas(effectieveStuklijst(D6.o, D6.r), namen as never, { aftekening: true, print: false } as never, 2, keuze.formaten, keuze.instelling).inhoud.map((p) => p.maak(""));
    let n = 0;
    for (const svg of svgs) for (const m of svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*font-weight="bold"[^>]*>([A-Z]+\d*[a-z]?)<\/text>\s*<text x="([\d.]+)" y="\2"[^>]*>[\d,]+ × [\d,]+<\/text>/g)) {
      const grootte = Number(/font-size="([\d.]+)"/.exec(m[0])![1]);
      n++;
      expect(Number(m[4]) - Number(m[1]), m[3]).toBeGreaterThan(breedtePt(m[3]!, "Libron-Bold", grootte) + 1);
    }
    expect(n).toBeGreaterThan(20);
    const kaal = voorbeeldRomp("zwenk");
    expect([vormVanOntwerp(D6.o).codesMeten?.(D6.o), vormVanOntwerp(kaal).codesMeten?.(kaal)]).toEqual([true, false]);
  });
});

describe("KL1, HB5: de middenbak met het handvat op de rand", () => {
  it("het lijmbeeld: 122 van de kopwand, dan 60 lijm op beide lange wanden", () => {
    const b = D6.stap("samen.vastOpRand.r1").beelden[0]!;
    expect(zin(b.zin)).toBe("Smeer lijm op B1 en B2, alleen over 60 mm: daar komt de bak.");
    expect(b.maten.map((m) => m.waarde)).toEqual([122, 60]);
    expect(b.maten[0]!.van[0]).toBe(-152);
    expect(b.maten[1]!.van[0]).toBe(Math.min(...b.lijm.flatMap((l) => l.punten!.map((p) => p[0]))));
  });
  it("het gewicht naast het handvat, en zwaar vol van onderen tillen, ook bij Klaar, zonder stroken linnen (FA36)", () => {
    for (const x of [D6, D2]) {
      expect(x.notities(BEKLEED)).toContain("nodig.handvatVel");
      expect(x.notities("r1~samen.schottenPlaatsen.bak")).toEqual(["nodig.handvatGewicht"]);
      // FA36: doos 6 heeft stroken linnen onder de middenbak: daar geldt "til de doos van onderen" niet meer; doos 2 heeft er geen plaats voor
      expect(x.notities("samen.vastOpRand.r1")).toEqual(x === D2 ? ["nodig.handvatGewicht", "nodig.handvatTillen"] : ["nodig.handvatGewicht"]);
      expect(x.notities("klaar").includes("nodig.handvatTillen")).toBe(x === D2);
    }
    // een middenbak zonder handvat: geen van de drie
    const kaal = lees(doos6Kaal());
    expect(kaal.model.stappen.flatMap((s) => s.nodig.notities ?? []).filter((n) => n.sleutel.startsWith("nodig.handvat"))).toEqual([]);
  });
});

describe("MO3, HB2: de uitleg bij de schotten noemt alleen wat er is", () => {
  it("met het handvatschot eerst, één soort schot, en één schot", () => {
    expect(zin(D6.h("r1~samen.schottenPlaatsen.bak").uitleg)).toMatch(/^Lijm eerst HVZM, dan SKZM \(het beeld toont ze samen\)\. De flappen van 8 mm komen op de wanden en op HVZM\./);
    expect(zin(D6.h("bak~samen.schottenPlaatsen.bak").uitleg)).toMatch(/^Lijm de schotten één voor één op hun plaats\. De flappen van 8 mm komen op de wanden\./);
    // doos 2: de twee lagen van het handvat zijn samen één schot
    expect([zin(D2.stap("r1~samen.schottenPlaatsen.bak").kop), zin(D2.h("r1~samen.schottenPlaatsen.bak").uitleg)]).toEqual(["Middenbak: Schot in de bak plaatsen", "Lijm het schot op zijn plaats. De flappen van 8 mm komen op de wanden. Controleer de vakmaten in het diagram."]);
  });
});

describe("HB1, SI2: de voetjes onder het ladevak drogen 24 uur", () => {
  it("doos 4: de zin noemt de stap waar het andere deel begint", () => {
    const x = lees(doos4());
    const droog = x.stap("samen.voetjesPlakken").nodig.drogen!;
    const k = x.model.stappen.find((s) => s.kop.voor && zin(s.kop.voor) === "Doos")!;
    expect(k.nummer).toBeGreaterThan(x.stap("samen.voetjesPlakken").nummer + 1);
    expect(zin(droog)).toBe(`Laat 24 uur drogen onder gewicht; ga intussen verder met stap ${k.nummer}: Doos.`);
  });
});
