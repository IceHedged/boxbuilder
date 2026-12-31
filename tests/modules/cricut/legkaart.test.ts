// H25.15, stap 7 (plan 0.9.11, 6.1 en 6.2): de legkaarten van de export voor de Cricut en de weg naar bestanden.
import { describe, expect, it } from "vitest";
import { breedtePt } from "../../../src/gedeeld/lettertype/maten";
import enJson from "../../../src/i18n/en.json";
import nlJson from "../../../src/i18n/nl.json";
import { getal, vertaal, vul, type Taal } from "../../../src/i18n";
import { BLOKHOEK, MAT, STANDAARD_KEUZES, type CricutKeuzes, type CricutMat, type CricutMateriaal, type CricutUitkomst, type Materiaalgroep } from "../../../src/boxbuilder/kern/cricut";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { cricutLegkaarten, type Legkaart } from "../../../src/boxbuilder/teken/cricutlegkaart";
import { berekenCricut } from "../../../src/boxbuilder/ui/export/cricut";
import { geenDubbeleAttributen } from "../../helpers/xml";

type Vel = { breedte: number; hoogte: number; aantal: number; looprichting?: "breedte" | "hoogte" };
/** Papier (niet linnen of vouwkarton) krijgt vellen; anders geldt PL6. */
const metVellen = (o: Ontwerp, vel: Vel, extra: object = {}): Ontwerp => ({ ...o, papiersoorten: (o.papiersoorten ?? []).map((p) => (p.soort === "linnen" || p.soort === "vouwkarton" ? p : { ...p, vellen: [vel], ...extra })) });
const VEL: Vel = { breedte: 500, hoogte: 700, aantal: 4 };
const reken = (o: Ontwerp, keuzes: Partial<CricutKeuzes> = {}, taal: Taal = "nl") => berekenCricut(o, berekenTemplate(o), taal, { ...STANDAARD_KEUZES, ...keuzes });

// de ontwerpen (één keer gebouwd): de inzet met eigen vorm (matstuk, vouwkarton, een deel dat te groot is), de zwenkdoos op
// vellen van één mat (twee gelijke matten; het binnenpapier past op geen vel) en de magneetdoos met inzet (linnen van de rol,
// een strook met overmaat, een inkeping in het karton)
const inzet = metVellen(voorbeeld("inzetEigen"), { ...VEL, looprichting: "hoogte" });
const zwenk = metVellen(nieuwOntwerpVan("modulair", "nl", "zwenkdoos"), { breedte: 304.8, hoogte: 304.8, aantal: 6 });
const magneet = metVellen(nieuwOntwerpVan("modulair", "nl", "magneetInzet"), { breedte: 500, hoogte: 700, aantal: 2, looprichting: "hoogte" });
const uInzet = reken(inzet);
const uZwenk = reken(zwenk);
const uMagneet = reken(magneet);

const ontsnap = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
/** Alle tekst van een pagina, in de volgorde van het bestand, als één regel (een afgebroken zin is zo weer heel). */
const lees = (k: Legkaart): string => [...k.svg.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map((m) => ontsnap(m[1]!)).join(" ").replace(/\s+/g, " ");
const t = (taal: Taal, sleutel: keyof typeof nlJson, waarden: Record<string, string> = {}) => vul(vertaal(taal, sleutel), waarden);
const matWoord = (taal: Taal, m: CricutMat) => t(taal, m.indeling.mat === "klein" ? "cricut.klein" : "cricut.groot");
const titelVan = (taal: Taal, mat: CricutMateriaal, m: CricutMat) => `${mat.naam} – mat ${m.nummer} (${matWoord(taal, m)})`;
const maat = (taal: Taal, b: number, h: number) => `${getal(taal, b)} × ${getal(taal, h)} mm`;
/** De kaart van één mat. */
const kaartVan = (kaarten: Legkaart[], taal: Taal, mat: CricutMateriaal, m: CricutMat): Legkaart => {
  const k = kaarten.find((x) => x.titel === titelVan(taal, mat, m));
  if (!k) throw new Error(`geen kaart ${titelVan(taal, mat, m)}`);
  return k;
};
const maakAlle = (u: CricutUitkomst, taal: Taal) => {
  const kaarten = cricutLegkaarten(u, "Proef", taal);
  return { kaarten, eerste: kaarten[0]!, matten: u.materialen.flatMap((mat) => mat.matten.map((m) => ({ mat, m, kaart: kaartVan(kaarten, taal, mat, m) }))) };
};
const onthouden = new WeakMap<CricutUitkomst, ReturnType<typeof maakAlle>>();
/** Elke mat met haar materiaal en haar kaart (per uitkomst één keer gemaakt). */
const alle = (u: CricutUitkomst, taal: Taal = "nl") => {
  if (!onthouden.has(u)) onthouden.set(u, maakAlle(u, taal));
  return onthouden.get(u)!;
};
const soort = (u: CricutUitkomst, s: Materiaalgroep["soort"]) => u.materialen.filter((m) => m.groep.soort === s);
/** Een kopie van de uitkomst waarin één mat is veranderd (voor meldingen die in een echt ontwerp zelden voorkomen). */
const metMat = (u: CricutUitkomst, sleutel: string, anders: Partial<CricutMat>): CricutUitkomst => ({ ...u, materialen: u.materialen.map((x) => (x.groep.sleutel === sleutel ? { ...x, matten: x.matten.map((m, i) => (i === 0 ? { ...m, ...anders } : m)) } : x)) });

describe("6.2: de legkaart van een mat", () => {
  it("6.2: eerst het overzicht, dan één pagina per mat, A4 staand; de kop noemt materiaal, mat, stuk, snijblok en mes", () => {
    for (const u of [uInzet, uZwenk, uMagneet]) {
      const { kaarten, matten } = alle(u);
      expect(matten.length).toBeGreaterThan(3);
      expect(kaarten).toHaveLength(1 + matten.length);
      expect(kaarten[0]!.titel).toBe("Cricut – legkaarten");
      for (const k of kaarten) {
        expect(k.formaat).toBe("staand");
        expect(k.svg).toContain('viewBox="0 0 210 297"');
        // de eerste laag is een witte rechthoek (voor de PDF)
        expect(k.svg).toMatch(/<\/title><rect width="210" height="297" fill="#ffffff"\/>/);
      }
      for (const { mat, m, kaart } of matten) {
        const tekst = lees(kaart);
        expect(tekst).toContain(`Materiaal: ${mat.naam}`);
        expect(tekst).toContain(`Mat: mat ${m.nummer} (${m.indeling.mat === "klein" ? "klein" : "groot"})`);
        expect(tekst).toContain(`Stuk: ${maat("nl", m.indeling.stuk.breedte, m.indeling.stuk.hoogte)}`);
        expect(tekst).toContain(`Snijblok: ${maat("nl", m.indeling.blok.b, m.indeling.blok.h)}`);
        expect(tekst).toContain(mat.groep.soort === "grijsbord" ? "Mes: Deep-Point Blade" : "Mes: fijn mes");
        expect(tekst).toContain("deze kant gaat de machine in");
        // de code van elk deel staat in de tekening
        for (const p of m.indeling.plaatsen) expect(kaart.svg).toContain(`data-code="${p.deel.code}"`);
      }
    }
  });

  it("CR4, CM8: de mat van CM3 met haar raster; het stuk ligt met zijn hoek op de rasterhoek; het snijvlak begint 6,35 mm verder", () => {
    for (const { m, kaart } of [...alle(uInzet).matten, ...alle(uMagneet).matten]) {
      const vak = (merk: string) => {
        const r = new RegExp(`<rect x="([\\d.]+)" y="([\\d.]+)" width="([\\d.]+)" height="([\\d.]+)" [^>]*${merk}`).exec(kaart.svg)!;
        return { x: +r[1]!, y: +r[2]!, b: +r[3]!, h: +r[4]! };
      };
      const mat = vak(`data-mat="${m.indeling.mat}"`);
      const stuk = vak('data-stuk="1"');
      const snijvlak = vak('data-snijvlak="1"');
      const s = mat.b / MAT[m.indeling.mat].raster.b;
      // CM8: de mat volgt uit de lengte van het stuk (CM3), niet uit de grootte van het blok
      expect(m.indeling.mat).toBe(m.indeling.stuk.hoogte > 304.8 + 1e-6 ? "groot" : "klein");
      expect(mat.h / s).toBeCloseTo(MAT[m.indeling.mat].raster.h, 0);
      expect([stuk.x, stuk.y]).toEqual([mat.x, mat.y]);
      expect(stuk.b / s).toBeCloseTo(m.indeling.stuk.breedte, 0);
      expect(stuk.h / s).toBeCloseTo(m.indeling.stuk.hoogte, 0);
      expect((snijvlak.x - mat.x) / s).toBeCloseTo(BLOKHOEK, 1);
      expect((snijvlak.y - mat.y) / s).toBeCloseTo(BLOKHOEK, 1);
      expect(snijvlak.b / s).toBeCloseTo(MAT[m.indeling.mat].snijvlak.b, 0);
      // snijden zwart, rillen blauw; elke lijn blijft binnen het stuk
      expect(kaart.svg).toContain('stroke="#000000" stroke-width="0.3" fill="none" data-groep="snijden"');
      for (const pad of kaart.svg.matchAll(/<path d="([^"]+)"[^>]*data-groep="(snijden|rillen)"/g)) {
        for (const p of pad[1]!.matchAll(/([\d.]+) ([\d.]+)/g)) {
          expect(+p[1]!).toBeGreaterThan(stuk.x);
          expect(+p[1]!).toBeLessThan(stuk.x + stuk.b);
          expect(+p[2]!).toBeGreaterThan(stuk.y);
          expect(+p[2]!).toBeLessThan(stuk.y + stuk.h);
        }
      }
    }
    // papier en vouwkarton hebben rillijnen (blauw), grijsbord niet (CR11)
    const { matten } = alle(uInzet);
    expect(matten.find((x) => x.mat.groep.soort === "vouwkarton")!.kaart.svg).toContain('stroke="#0096d6" stroke-width="0.15" fill="none" data-groep="rillen"');
    for (const x of matten.filter((y) => y.mat.groep.soort === "grijsbord")) expect(x.kaart.svg).not.toContain('data-groep="rillen"');
  });

  it("CR8: de looprichting van het vel staat als pijl op de kaart; zonder looprichting geen pijl", () => {
    const pijlen = (k: Legkaart) => [...k.svg.matchAll(/data-looprichting="(x|y)"/g)].map((m) => m[1]);
    for (const { m, kaart } of [...alle(uInzet).matten, ...alle(uZwenk).matten]) {
      const as = m.indeling.looprichting;
      if (!as) {
        expect(pijlen(kaart)).toEqual([]);
        expect(lees(kaart)).not.toContain("looprichting van het vel");
        continue;
      }
      // bij een matstuk ook in de tekening van het vel, in de assen van het vel
      const ms = m.indeling.bron === "matstuk" ? m.indeling.matstuk : undefined;
      expect(pijlen(kaart)).toEqual(ms ? [as, ms.gedraaid ? (as === "x" ? "y" : "x") : as] : [as]);
      expect(lees(kaart)).toContain("looprichting van het vel");
    }
    expect(alle(uInzet).matten.some((x) => x.m.indeling.looprichting && x.m.indeling.matstuk?.gedraaid)).toBe(true);
    expect(alle(uZwenk).matten.some((x) => !x.m.indeling.looprichting)).toBe(true);
  });

  it("CR11: de tekst van 'Materiaal in Design Space' staat op de legkaart van dat materiaal; leeg geeft geen regel", () => {
    const u = reken(inzet, { materialen: { "vouwkarton:vouwkarton": { materiaal: "Karton <zwaar> & dik" } } });
    for (const { mat, kaart } of alle(u).matten) {
      if (mat.groep.soort === "vouwkarton") expect(lees(kaart)).toContain("Materiaal in Design Space: Karton <zwaar> & dik");
      else expect(lees(kaart)).not.toContain("Materiaal in Design Space");
    }
    for (const { kaart } of alle(uInzet).matten) expect(lees(kaart)).not.toContain("Materiaal in Design Space");
  });

  it("CI11: beide standen staan op de eerste pagina en op elke legkaart, in de vier combinaties", () => {
    for (const overmaten of [true, false]) {
      for (const bogen of [true, false]) {
        const { kaarten } = alle(reken(inzet, { overmaten, bogen }));
        expect(kaarten.length).toBeGreaterThan(3);
        for (const k of kaarten) {
          expect(lees(k)).toContain(`Cricut snijdt de overmaten: ${overmaten ? "aan" : "uit"}`);
          expect(lees(k)).toContain(`Cricut snijdt de bogen: ${bogen ? "aan" : "uit"}`);
        }
      }
    }
  });

  it("CR12: twee gelijke matten: één kaart met '2× snijden' en de codes van beide keren; ook op de eerste pagina", () => {
    const { eerste, matten } = alle(uZwenk);
    const dubbel = matten.filter((x) => x.m.keer > 1);
    expect(dubbel.length).toBeGreaterThan(0);
    for (const { m, kaart } of dubbel) {
      expect(m.codes).toHaveLength(m.keer);
      expect(lees(kaart)).toContain(`${m.keer}× snijden`);
      m.codes.forEach((c, i) => expect(lees(kaart)).toContain(`keer ${i + 1}: ${c.join(", ")}`));
      expect(lees(eerste)).toContain(`mat ${m.nummer} (klein): stuk ${maat("nl", m.indeling.stuk.breedte, m.indeling.stuk.hoogte)}, ${m.keer}× snijden: ${m.codes.map((c) => c.join(", ")).join(" | ")}`);
    }
    // één keer snijden: de delen op één regel
    const enkel = matten.find((x) => x.m.keer === 1)!;
    expect(lees(enkel.kaart)).toContain(`Delen: ${enkel.m.codes[0]!.join(", ")}`);
    expect(lees(enkel.kaart)).not.toContain("× snijden");
  });

  it("CI6: de zin over het aantal vellen staat op de eerste pagina en op elke legkaart", () => {
    const zin = "Snijdt u met de Cricut, dan geldt het aantal vellen van de Cricut-indeling. De andere tekeningen houden hun eigen indeling.";
    for (const k of [...alle(uInzet).kaarten, ...alle(uZwenk).kaarten]) expect(lees(k)).toContain(zin);
  });

  it("CM9: een matstuk: het vel, het matstuk, de twee sneden in volgorde en de twee reststukken met hun maat", () => {
    const stukken = [...alle(uInzet).matten, ...alle(uMagneet).matten].filter((x) => x.m.indeling.bron === "matstuk");
    expect(stukken.length).toBeGreaterThan(3);
    // de inzet met eigen vorm: VK1 uit een vel van 500 × 700
    const vk = stukken.find((x) => x.mat.groep.soort === "vouwkarton")!;
    expect(vk.m.codes).toEqual([["VK1"]]);
    expect(vk.m.indeling.matstuk!.vel).toEqual({ breedte: 500, hoogte: 700 });
    for (const { m, kaart } of stukken) {
      const ms = m.indeling.matstuk!;
      const tekst = lees(kaart);
      expect(ms.resten).toHaveLength(2);
      // de reststukken zijn samen het vel min het matstuk
      expect(ms.resten.reduce((s, r) => s + r.breedte * r.hoogte, 0)).toBeCloseTo(ms.vel.breedte * ms.vel.hoogte - ms.breedte * ms.hoogte, 3);
      expect(tekst).toContain(`Stuk: ${maat("nl", ms.breedte, ms.hoogte)}, uit vel ${maat("nl", ms.vel.breedte, ms.vel.hoogte)}`);
      expect(tekst).toContain(`Vel: ${maat("nl", ms.vel.breedte, ms.vel.hoogte)}`);
      expect(tekst).toContain(`Matstuk (M): ${maat("nl", ms.breedte, ms.hoogte)}`);
      expect(tekst).toContain(`Reststuk A: ${maat("nl", ms.resten[0]!.breedte, ms.resten[0]!.hoogte)}`);
      expect(tekst).toContain(`Reststuk B: ${maat("nl", ms.resten[1]!.breedte, ms.resten[1]!.hoogte)}`);
      expect(tekst).toContain("Snijd eerst lijn 1, daarna lijn 2.");
      expect(tekst.includes("een kwartslag gedraaid op de mat")).toBe(ms.gedraaid);
      // 4.4: dit zijn de gegevens voor "Gebruiken" in de papierlade
      expect(tekst).toContain("Deze maten vult u in bij Gebruiken in de papierlade.");
      // de kleine tekening: het vel, het matstuk in de hoek, twee sneden met hun nummer, de letters M, A en B
      const vel = /<g data-tekening="vel">(.*?)<\/g>/.exec(kaart.svg)![1]!;
      const vak = (merk: string) => {
        const r = new RegExp(`<rect x="([\\d.]+)" y="([\\d.]+)" width="([\\d.]+)" height="([\\d.]+)" [^>]*${merk}`).exec(vel)!;
        return { x: +r[1]!, y: +r[2]!, b: +r[3]!, h: +r[4]! };
      };
      const heel = vak('data-vel="1"');
      const stuk = vak('data-matstuk="1"');
      expect([stuk.x, stuk.y]).toEqual([heel.x, heel.y]);
      expect(heel.b / heel.h).toBeCloseTo(ms.vel.breedte / ms.vel.hoogte, 1);
      expect((stuk.b * stuk.h) / (heel.b * heel.h)).toBeCloseTo((ms.breedte * ms.hoogte) / (ms.vel.breedte * ms.vel.hoogte), 1);
      // gedraaid: het matstuk ligt een kwartslag anders in het vel dan op de mat
      expect(stuk.b / stuk.h).toBeCloseTo(ms.gedraaid ? ms.hoogte / ms.breedte : ms.breedte / ms.hoogte, 1);
      expect(vel.match(/data-matsnede="1"/g)).toHaveLength(2);
      expect([...vel.matchAll(/>([^<]+)<\/text>/g)].map((x) => x[1]).filter((x) => x!.length === 1).sort()).toEqual(["1", "2", "A", "B", "M"]);
    }
    // een vel dat zelf op de mat past: geen tekening van het vel
    const heel = alle(uZwenk).matten[0]!;
    expect(heel.m.indeling.bron).toBe("vel");
    expect(heel.kaart.svg).not.toContain('data-tekening="vel"');
    expect(lees(heel.kaart)).not.toContain("Reststuk");
  });

  it("CM2: linnen van de rol: de maat van het stuk dat van de rol komt", () => {
    const rol = alle(uMagneet).matten.filter((x) => x.m.indeling.bron === "rol");
    expect(rol.length).toBeGreaterThan(0);
    for (const { m, kaart } of rol) {
      const stuk = maat("nl", m.indeling.stuk.breedte, m.indeling.stuk.hoogte);
      expect(lees(kaart)).toContain(`Stuk: ${stuk}, van de rol`);
      expect(lees(kaart)).toContain(`Snijd van de rol een stuk van ${stuk}.`);
      expect(kaart.svg).not.toContain('data-tekening="vel"');
    }
  });

  it("4.4: zonder uitVoorraad meldt de kaart van papier en linnen dat de voorraad niet is meegerekend; met uitVoorraad niet", () => {
    const zin = "De voorraad van de papierlade is niet meegerekend: de export rekent met hele vellen.";
    const zonder = alle(uInzet).matten;
    expect(zonder.some((x) => x.mat.groep.soort === "papier")).toBe(true);
    for (const { mat, kaart } of zonder) expect(lees(kaart).includes(zin)).toBe(mat.groep.soort === "papier");
    for (const { mat, kaart } of alle(uMagneet).matten) expect(lees(kaart).includes(zin)).toBe(mat.groep.soort === "papier" || mat.groep.soort === "linnen");
    // PL10: "Reken met wat er ligt" zet de echte stukken in het ontwerp
    const met = alle(reken(metVellen(voorbeeld("inzetEigen"), VEL, { uitVoorraad: true }))).matten;
    expect(met.some((x) => x.mat.groep.soort === "papier" && x.mat.groep.uitVoorraad)).toBe(true);
    for (const { kaart } of met) expect(lees(kaart)).not.toContain(zin);
  });

  it("CR10, CI8, CI9 en besluit 4: smalle rand, zonder overmaat, de sneden en het handwerk staan als melding op hun kaart", () => {
    // de magneetdoos met inzet (smalle rand, inkeping), een doos met een band (overmaat) en een venster in het binnenpapier (sneden)
    const band = reken(metVellen(nieuwOntwerpVan("o2", "nl"), { ...VEL, aantal: 9 }));
    const venster = reken(metVellen(nieuwOntwerpVan("modulair", "nl", "venster"), { ...VEL, aantal: 9 }));
    const matten = [uMagneet, band, venster].flatMap((u) => alle(u).matten);
    const smal = matten.filter((x) => x.m.indeling.smalleRand);
    const zonderOvermaat = matten.filter((x) => x.m.zonderOvermaat);
    const handwerk = matten.filter((x) => x.m.handwerk.length);
    expect([smal.length > 0, zonderOvermaat.length > 0, handwerk.length > 0]).toEqual([true, true, true]);
    for (const { mat, m, kaart } of matten) {
      const tekst = lees(kaart);
      // CR10: met de rand van deze mat en de gekozen rand
      expect(tekst.includes(`Smalle rand: de rand op deze mat is ${getal("nl", m.indeling.rand)} mm, niet ${getal("nl", mat.keuze.rand)} mm.`)).toBe(m.indeling.smalleRand);
      expect(tekst).toContain(`Rand: ${getal("nl", m.indeling.rand)} mm`);
      expect(tekst.includes("Zonder overmaat gesneden: de handeling 'gelijk snijden' vervalt.")).toBe(m.zonderOvermaat);
      expect(tekst.includes(`Handwerk: de inkeping van ${m.handwerk.join(", ")} snijdt u zelf.`)).toBe(m.handwerk.length > 0);
      // "De sneden zijn al gemaakt." alleen bij papier en linnen (vouwkarton: de uitsnedes worden altijd gesneden, CI13)
      expect(tekst.includes("De sneden zijn al gemaakt.")).toBe(m.metSneden && (mat.groep.soort === "papier" || mat.groep.soort === "linnen"));
    }
    expect(handwerk.every((x) => x.mat.groep.soort === "grijsbord")).toBe(true);
    expect(matten.some((x) => x.m.metSneden && x.mat.groep.soort === "vouwkarton")).toBe(true);
    expect(matten.some((x) => x.m.metSneden && x.mat.groep.soort === "papier")).toBe(true);
  });

  it("CM6, CR7a, CI10: ingekort door 'alleen klein', codes zonder pen en weggelaten sneden staan als melding op de kaart", () => {
    // CM6: een lang vel grijsbord met "alleen klein" telt als stukken van 304,8 mm
    const lang: Ontwerp = { ...inzet, grijsbord: { formaten: [{ naam: "lang", breedte: 250, hoogte: 600 }] } } as Ontwerp;
    const kort = alle(reken(lang, { materialen: { "grijsbord:2": { mat: "klein" } } })).matten.filter((x) => x.m.indeling.ingekort);
    expect(kort.length).toBeGreaterThan(0);
    for (const { m, kaart } of kort) {
      expect(m.indeling.mat).toBe("klein");
      expect(lees(kaart)).toContain("Alleen de kleine mat: het lange vel is gerekend als stukken van 304,8 mm.");
    }
    for (const { kaart } of alle(uInzet).matten) expect(lees(kaart)).not.toContain("Alleen de kleine mat");
    // CR7a en CI10 komen in deze ontwerpen niet voor: dezelfde uitkomst met de melding op de eerste mat
    const zonder = lees(alle(metMat(uInzet, "grijsbord:2", { zonderCode: ["C1", "C2"] })).matten.find((x) => x.mat.groep.soort === "grijsbord")!.kaart);
    expect(zonder).toContain("De pen schrijft deze codes niet op het deel: C1, C2. Schrijf ze er zelf op.");
    const los = lees(alle(metMat(uInzet, "papier:p2", { losStuk: ["P2"] })).matten.find((x) => x.mat.groep.sleutel === "papier:p2")!.kaart);
    expect(los).toContain("Bij P2 zijn sneden weggelaten: zij snijden een stuk los. Maak ze met de hand.");
    for (const { kaart } of alle(uInzet).matten) expect(lees(kaart)).not.toMatch(/De pen schrijft|weggelaten/);
  });

  it("6.2: de vier handelingen in Design Space; papier, linnen en vouwkarton: Vouwlijn; grijsbord: Tekenen › Pen, alleen als de pen aan staat", () => {
    const een = "1. Uploaden › Afbeelding uploaden › kies het bestand › Uploaden.";
    const slot = "Kies alles. Klik op Bijvoegen. 4. Klik op Maken. Leg het vel volgens de legkaart op de mat.";
    const { matten } = alle(uMagneet);
    expect(new Set(matten.map((x) => x.mat.groep.soort))).toEqual(new Set(["papier", "linnen", "vouwkarton", "grijsbord"]));
    for (const { mat, kaart } of matten) {
      const twee = mat.groep.soort === "grijsbord" ? "2. Kies in Lagen de groep met de codes en zet de bewerking op Tekenen › Pen." : "2. Kies in Lagen de groep met de vouwlijnen en zet de bewerking op Vouwlijn.";
      expect(lees(kaart)).toContain(`In Design Space ${een} ${twee} 3. ${slot}`);
    }
    // de pen uit: het grijsbord heeft geen groep met codes, dus drie handelingen
    for (const { mat, kaart } of alle(reken(magneet, { pen: false })).matten) {
      if (mat.groep.soort !== "grijsbord") continue;
      expect(lees(kaart)).toContain(`In Design Space ${een} 2. Kies alles. Klik op Bijvoegen. 3. Klik op Maken.`);
      expect(lees(kaart)).not.toContain("Pen");
    }
  });
});

describe("6.1: de eerste pagina", () => {
  // de inzet met eigen vorm met één vel A5 grijsbord: te weinig karton, en delen die op geen vel passen
  const krap = { ...inzet, grijsbord: { formaten: [{ naam: "a", breedte: 148, hoogte: 210, voorraad: 1 }] } } as Ontwerp;
  const uKrap = reken(krap);

  it("CR9, CM7: de delen die niet passen staan er met code, maat en reden", () => {
    const eerste = lees(alle(uKrap).eerste);
    const pastNiet = uKrap.materialen.flatMap((m) => m.pastNiet);
    expect(new Set(pastNiet.map((p) => p.reden))).toEqual(new Set(["te-groot", "geen-vel-lang-genoeg"]));
    const reden = { "te-groot": "te groot voor de mat", "grote-mat-uit": "past alleen op de grote mat, en die staat uit", "geen-vel-lang-genoeg": "geen vel is lang genoeg voor de grote mat" };
    for (const p of pastNiet) expect(eerste).toContain(`${p.code}, ${maat("nl", p.b, p.h)}: ${reden[p.reden]}`);
    expect(eerste).toContain("Past niet Sierpapier 1 – P1, 382 × 312 mm: te groot voor de mat");
    // CM7: "alleen klein" zet de grote mat uit
    const uit = reken(metVellen(voorbeeld("inzetEigen"), { breedte: 300, hoogte: 600, aantal: 4 }), { materialen: { "papier:p2": { mat: "klein" } } });
    const p2 = uit.materialen.find((m) => m.groep.sleutel === "papier:p2")!.pastNiet;
    expect(p2.map((p) => p.reden)).toEqual(["grote-mat-uit"]);
    expect(lees(alle(uit).eerste)).toContain(`${p2[0]!.code}, ${maat("nl", p2[0]!.b, p2[0]!.h)}: ${reden["grote-mat-uit"]}`);
    // past alles, dan staat het kopje er niet
    expect(lees(alle(reken({ ...zwenk, papiersoorten: [] }, { grijsbord: true })).eerste)).not.toContain("Past niet");
  });

  it("CM10: te weinig vellen: het oppervlak dat ontbreekt en de codes", () => {
    const tekort = uKrap.materialen.find((m) => m.tekort)!;
    expect(tekort.groep.soort).toBe("grijsbord");
    expect(tekort.tekort!.codes.length).toBeGreaterThan(0);
    expect(tekort.matten.length).toBeGreaterThan(0);
    expect(lees(alle(uKrap).eerste)).toContain(`Te weinig vellen: er ontbreekt ${getal("nl", tekort.tekort!.oppervlak / 100)} cm² voor ${tekort.tekort!.codes.join(", ")}.`);
    expect(lees(alle(uInzet).eerste)).not.toContain("Te weinig vellen");
  });

  it("6.1: de lijst van matten en de stukken die nodig zijn, per materiaal; bij een matstuk het vel", () => {
    const { eerste } = alle(uInzet);
    const tekst = lees(eerste);
    for (const mat of uInzet.materialen) {
      for (const m of mat.matten) expect(tekst).toContain(`mat ${m.nummer} (${matWoord("nl", m)}): stuk ${maat("nl", m.indeling.stuk.breedte, m.indeling.stuk.hoogte)}, 1× snijden: ${m.codes[0]!.join(", ")}`);
    }
    const vk = soort(uInzet, "vouwkarton")[0]!.matten[0]!.indeling;
    expect(tekst).toContain(`Stukken die nodig zijn`);
    expect(tekst).toContain(`1× ${maat("nl", vk.stuk.breedte, vk.stuk.hoogte)}, uit vel 500 × 700 mm`);
    // gelijke stukken zijn opgeteld; een bestand dat twee keer gesneden wordt, telt twee keer (CR12)
    const sier = uZwenk.materialen.find((m) => m.groep.sleutel === "papier:p1")!;
    expect(lees(alle(uZwenk).eerste)).toContain(`${sier.matten.reduce((s, m) => s + m.keer, 0)}× 304,8 × 304,8 mm`);
    expect(lees(alle(uMagneet).eerste)).toMatch(/1× [\d,]+ × [\d,]+ mm, van de rol/);
  });

  it("PL6 en besluit 1: papier zonder vel ('geen maat') en een papiersoort die op geen vel past: geen snijbestand, wel gemeld", () => {
    const zonder = reken(nieuwOntwerpVan("modulair", "nl", "magneetInzet"));
    expect(zonder.materialen.filter((m) => m.groep.geenBestand === "geen-maat").map((m) => m.naam)).toEqual(["Sierpapier 1", "Binnenpapier"]);
    expect(lees(alle(zonder).eerste)).toContain("Geen snijbestand – Sierpapier 1: geen maat. Vul eerst de vellen van dit papier in. – Binnenpapier: geen maat.");
    expect(uZwenk.materialen.filter((m) => m.groep.geenBestand === "past-niet").map((m) => m.naam)).toEqual(["Binnenpapier"]);
    expect(lees(alle(uZwenk).eerste)).toContain("Geen snijbestand – Binnenpapier: de delen passen niet op de vellen van het ontwerp.");
    expect(lees(alle(uInzet).eerste)).not.toContain("Geen snijbestand");
  });

  it("stap 8: een bestand dat de controle afkeurde, staat op de eerste pagina en op zijn kaart, met de regels", () => {
    const fout = metMat(uInzet, "grijsbord:2", { controle: { goed: false, fouten: [{ regel: "CR1", tekst: "x" }, { regel: "CR3", tekst: "y" }, { regel: "CR1", tekst: "z" }] } });
    const zin = "mat 1 (klein): niet geëxporteerd. De controle keurde het bestand af (CR1, CR3).";
    const { eerste, matten } = alle(fout);
    expect(lees(eerste)).toContain(zin);
    expect(lees(matten.find((x) => !x.m.controle.goed)!.kaart)).toContain(zin);
    expect(lees(alle(uInzet).eerste)).not.toContain("niet geëxporteerd");
  });

  it("6.1: zonder matten zegt de eerste pagina dat er geen snijbestanden zijn; een lange lijst loopt door op een volgende pagina", () => {
    const leeg = cricutLegkaarten({ materialen: [], standen: { overmaten: true, bogen: false } }, "Leeg", "nl");
    expect(leeg).toHaveLength(1);
    expect(lees(leeg[0]!)).toContain("Er zijn geen snijbestanden.");
    expect(lees(leeg[0]!)).toContain("Cricut snijdt de bogen: uit");
    // twintig keer het grijsbord van de zwenkdoos: de lijst past niet op één pagina
    const veel: CricutUitkomst = { ...uZwenk, materialen: Array.from({ length: 20 }, () => soort(uZwenk, "grijsbord")).flat() };
    const kaarten = cricutLegkaarten(veel, "Veel", "nl");
    const matten = veel.materialen.reduce((s, m) => s + m.matten.length, 0);
    expect(kaarten.length).toBeGreaterThan(1 + matten);
    expect(kaarten[1]!.titel).toBe("Cricut – legkaarten (vervolg)");
    const lijst = kaarten.slice(0, kaarten.length - matten).map(lees).join(" ");
    expect(lijst.match(/mat 2 \(klein\): stuk 210 × 297 mm, 1× snijden/g)).toHaveLength(20);
  });
});

describe("6.2: taal en vorm", () => {
  // een ontwerp dat in het Engels is gemaakt: ook de namen van de materialen zijn dan Engels
  const uEngels = reken(metVellen(nieuwOntwerpVan("modulair", "en", "magneetInzet"), { breedte: 500, hoogte: 700, aantal: 2, looprichting: "hoogte" }), { materialen: { "grijsbord:2": { materiaal: "Chipboard" } } }, "en");

  it("6.2: in het Engels staan de Engelse teksten op de kaarten, en geen Nederlands woord uit de vaste zinnen", () => {
    const { kaarten, eerste, matten } = alle(uEngels, "en");
    expect(lees(eerste)).toContain("If you cut with the Cricut, the number of sheets of the Cricut layout applies.");
    expect(lees(eerste)).toContain("Cricut cuts the arcs: on");
    for (const { mat, kaart } of matten) {
      expect(lees(kaart)).toContain("this side goes into the machine");
      expect(lees(kaart)).toContain("1. Upload › Upload Image › choose the file › Upload.");
      expect(lees(kaart)).toContain(mat.groep.soort === "grijsbord" ? "Material in Design Space: Chipboard" : "set the operation to Score.");
    }
    // elke vaste tekst van de legkaart die in het Nederlands anders is: geen woord daarvan (vier letters of meer) op een Engelse kaart
    const nl = nlJson as Record<string, string>;
    const en = enJson as Record<string, string>;
    const sleutels = Object.keys(nl).filter((k) => k.startsWith("cricut."));
    expect(sleutels.length).toBeGreaterThan(60);
    const engels = new Set(sleutels.flatMap((k) => en[k]!.toLowerCase().match(/\p{L}{4,}/gu) ?? []));
    const woorden = [...new Set(sleutels.filter((k) => nl[k] !== en[k]).flatMap((k) => nl[k]!.replace(/\{\w+\}/g, " ").toLowerCase().match(/\p{L}{4,}/gu) ?? []))].filter((w) => !engels.has(w));
    expect(woorden.length).toBeGreaterThan(80);
    const alles = kaarten.map(lees).join(" ").toLowerCase();
    expect(woorden.filter((w) => new RegExp(`(?<!\\p{L})${w}(?!\\p{L})`, "u").test(alles))).toEqual([]);
  });

  it("6.2: elke legkaart is geldige XML, zonder NaN, undefined of Infinity; elke tekst blijft binnen de pagina en geen tekst ligt over een andere", () => {
    const lang = "Sierpapier met een heel lange naam die nergens ophoudt en dus niet op één regel van de kaart past – proef";
    const metLangeNaam: CricutUitkomst = { ...uMagneet, materialen: uMagneet.materialen.map((m) => (m.groep.soort === "linnen" ? { ...m, naam: lang, keuze: { ...m.keuze, materiaal: "EenHeelLangWoordZonderSpaties".repeat(5) } } : m)) };
    const alleKaarten = [
      ...cricutLegkaarten(uInzet, 'Doos <1> & "twee"', "nl"),
      ...cricutLegkaarten(uZwenk, "Zwenkdoos", "nl"),
      ...cricutLegkaarten(metLangeNaam, lang.repeat(3), "nl"),
      ...alle(uEngels, "en").kaarten,
    ];
    expect(alleKaarten.length).toBeGreaterThan(30);
    for (const k of alleKaarten) {
      expect(geenDubbeleAttributen(k.svg)).toEqual([]);
      expect(k.svg).not.toMatch(/NaN|undefined|Infinity|null/);
      expect(k.svg.replace(/&(amp|lt|gt|quot);/g, "")).not.toContain("&");
      // alleen wat de weg naar de PDF kent: lijnen, vlakken en tekst in sans-serif, kleuren met zes tekens
      expect([...new Set([...k.svg.matchAll(/<([a-z]+)\b/g)].map((m) => m[1]))].sort()).toEqual(expect.arrayContaining(["rect", "svg", "text", "title"]));
      expect([...k.svg.matchAll(/<([a-z]+)\b/g)].map((m) => m[1]).filter((x) => !["svg", "title", "rect", "g", "path", "text"].includes(x!))).toEqual([]);
      expect([...k.svg.matchAll(/(?:fill|stroke)="([^"]+)"/g)].map((m) => m[1]).filter((x) => x !== "none" && !/^#[0-9a-f]{6}$/.test(x!))).toEqual([]);
      const teksten = [...k.svg.matchAll(/<text\b([^>]*)>([^<]*)<\/text>/g)].map((m) => {
        const attr = (naam: string) => new RegExp(` ${naam}="([^"]*)"`).exec(m[1]!)?.[1];
        const g = Number(attr("font-size"));
        const b = breedtePt(ontsnap(m[2]!), attr("font-weight") === "bold" ? "Libron-Bold" : "Libron", g);
        const x = Number(attr("x"));
        const anker = attr("text-anchor");
        const links = anker === "middle" ? x - b / 2 : anker === "end" ? x - b : x;
        return { tekst: m[2]!, x, y: Number(attr("y")), g, links, rechts: links + b, gedraaid: !!attr("transform"), familie: attr("font-family"), plaats: m.index };
      });
      expect(teksten.length).toBeGreaterThan(5);
      const rechts = k.svg.indexOf('<g data-teksten="1">');
      for (const x of teksten) {
        expect(x.familie).toBe("sans-serif");
        expect(x.g).toBeGreaterThan(0.7);
        expect(x.y).toBeGreaterThan(10);
        expect(x.y).toBeLessThan(287);
        if (x.gedraaid) continue;
        expect(x.links, x.tekst).toBeGreaterThan(8);
        expect(x.rechts, x.tekst).toBeLessThan(199);
        // de kolom met tekeningen (links) raakt de kolom met teksten (rechts) niet
        if (rechts > 0 && x.y > 26) expect(x.plaats > rechts ? x.links : 116 - x.rechts, x.tekst).toBeGreaterThanOrEqual(0);
      }
      // de teksten buiten de tekeningen: op één hoogte staan ten hoogste een merk en zijn regel, en twee regels liggen een regel uit elkaar
      const kolom = teksten.filter((x) => (rechts > 0 ? x.plaats > rechts : true) && !x.gedraaid);
      const hoogten = [...new Set(kolom.map((x) => x.y))];
      for (const y of hoogten) {
        const opRij = kolom.filter((x) => x.y === y).sort((a, b) => a.links - b.links);
        expect(opRij.length).toBeLessThanOrEqual(2);
        if (opRij.length === 2) expect(opRij[1]!.links).toBeGreaterThan(opRij[0]!.rechts);
      }
      hoogten.forEach((y, i) => {
        if (i > 0 && rechts > 0) expect(y - hoogten[i - 1]!).toBeGreaterThan(kolom[0]!.g);
      });
    }
  });
});
