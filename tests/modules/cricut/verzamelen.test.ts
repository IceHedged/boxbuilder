// H25.15, stap 1: verzamelen (CI2, CI3, CI12, CM1, PL6, PL10, besluit 1 en 4, 4.4).
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import { verzamel } from "../../../src/boxbuilder/kern/cricut/verzamelen";
import { inVeelhoek } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import type { CricutDeel, Lijn, Materiaalgroep, Punt } from "../../../src/boxbuilder/kern/cricut/soorten";
import { grijsbordKeuze, grijsbordPerDikte, plaatLabels } from "../../../src/boxbuilder/kern/kartonindeling";
import { voorbeeld } from "../../../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst, teSnijden } from "../../../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import { berekenVouwkarton } from "../../../src/boxbuilder/kern/vouwkarton";
import { gatenOpVel, inkepingenOpVel } from "../../../src/boxbuilder/teken/aftekentekening";

const VEL = { breedte: 500, hoogte: 700, aantal: 4, looprichting: "hoogte" as const };
/** Papier (niet linnen) krijgt vellen; anders geldt PL6. */
const metVellen = (o: Ontwerp, vel = VEL): Ontwerp => ({ ...o, papiersoorten: (o.papiersoorten ?? []).map((p) => (p.soort === "linnen" || p.soort === "vouwkarton" ? p : { ...p, vellen: [vel] })) });
/** Eén groot vel grijsbord, zodat elk deel op de bestaande indeling staat. */
const metBord = (o: Ontwerp): Ontwerp => ({ ...o, grijsbord: { formaten: [{ naam: "groot", breedte: 1000, hoogte: 700, voorraad: 3 }] } });
const soort = (g: Materiaalgroep[], s: Materiaalgroep["soort"]) => g.filter((x) => x.soort === s);
const groep = (g: Materiaalgroep[], sleutel: string) => g.find((x) => x.sleutel === sleutel)!;

describe("CI2: papier en linnen zoals de kern ze maakt", () => {
  for (const [naam, maak] of [
    ["kraagdoos", () => nieuwOntwerpVan("kraagdoos", "nl")],
    ["sieradendoos", () => nieuwOntwerpVan("modulair", "nl", "sieradendoos")],
    ["luikjes", () => nieuwOntwerpVan("modulair", "nl", "luikjes")],
  ] as const) {
    it(`CI2: ${naam}: zelfde delen, codes, papiersoort en looprichting als berekenPapier; niets veranderd`, () => {
      const o = metVellen(maak());
      const r = berekenTemplate(o);
      const o0 = structuredClone(o);
      const r0 = structuredClone(r);
      const groepen = verzamel(o, r).filter((g) => g.soort === "papier" || g.soort === "linnen");
      const papier = berekenPapier(o, r).filter((x) => x.keuzes.length > 0 || x.vlakken.length > 0);
      expect(groepen.map((g) => g.sleutel)).toEqual(papier.map((x) => `papier:${x.papier.id}`));
      let delen = 0;
      papier.forEach((x, i) => {
        const g = groepen[i]!;
        expect(g.naam).toBe(x.papier.naam);
        expect(g.soort).toBe(x.papier.soort === "linnen" ? "linnen" : "papier");
        const verwacht = x.keuzes.flatMap((k) => k.optie.delen);
        expect(g.delen.map((d) => [d.id, d.code, d.looprichting])).toEqual(verwacht.map((d) => [d.id, d.label, d.looprichting]));
        g.delen.forEach((d, j) => {
          const u = verwacht[j]!.uitslag!;
          expect(d.contour).toEqual(u.contour);
          expect(d.vouwlijnen).toEqual(u.vouwlijnen);
          expect(d.naDrogenSnijden).toEqual(u.naDrogenSnijden);
          expect(d.sneden).toEqual(u.sneden ?? []);
          expect(d.methode).toBe(u.methode);
          delen++;
        });
      });
      expect(delen).toBeGreaterThan(3);
      // de codes lopen door over papier en linnen: P1, P2 …
      expect(groepen.flatMap((g) => g.delen.map((d) => d.code))).toEqual(Array.from({ length: delen }, (_, i) => `P${i + 1}`));
      // het ontwerp en het resultaat zijn niet aangeraakt
      expect(o).toEqual(o0);
      expect(r).toEqual(r0);
    });
  }

  it("CI2: de uitslag van de kern verandert niet; twee keer verzamelen geeft hetzelfde", () => {
    const o = voorbeeld("inzetEigen");
    const r = berekenTemplate(o);
    const vk = berekenVouwkarton(o, r)[0]!.keuzes[0]!.optie.delen[0]!.uitslag!;
    const voor = structuredClone(vk);
    const groepen = verzamel(o, r);
    // berekenVouwkarton maakt de uitslag bij elke aanroep opnieuw: gelijk van inhoud
    expect(soort(groepen, "vouwkarton")[0]!.delen[0]!.contour).toEqual(vk.contour);
    expect(vk).toEqual(voor);
    // twee keer verzamelen geeft hetzelfde (geen toeval, geen toestand)
    expect(verzamel(o, r)).toEqual(groepen);
  });

  it("CI2, CI9: de sneden van BK1 en de overmaatlijnen komen mee zoals ze zijn", () => {
    const o = nieuwOntwerpVan("modulair", "nl", "sieradendoos");
    const p1 = verzamel(o, berekenTemplate(o), { grijsbord: false }).flatMap((g) => g.delen).find((d) => d.code === "P1")!;
    expect(p1.sneden).toHaveLength(2);
    expect(p1.naDrogenSnijden).toHaveLength(2);
    expect(p1.methode).toBe("strook");
  });
});

describe("CM1, PL6, PL10: de vellen", () => {
  const o = nieuwOntwerpVan("modulair", "nl", "sieradendoos");
  const r = berekenTemplate(o);

  it("PL6: papier zonder vel: geen-maat, de delen staan er wel; linnen zonder vel: een rol van 304,8 × 609,6 (CM2)", () => {
    const groepen = verzamel(o, r, { grijsbord: false });
    const papier = soort(groepen, "papier");
    expect(papier.length).toBeGreaterThan(0);
    for (const g of papier) {
      expect(g.geenBestand).toBe("geen-maat");
      expect(g.stukken).toEqual([]);
      expect(g.delen.length).toBeGreaterThan(0);
    }
    const linnen = soort(groepen, "linnen");
    expect(linnen.length).toBeGreaterThan(0);
    for (const g of linnen) {
      expect(g.geenBestand).toBeUndefined();
      expect(g.stukken).toEqual([{ breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true }]);
    }
  });

  it("PL6: linnen zonder rol en zonder vel (de standaardbaan) telt ook als rol; linnen met eigen vellen houdt die vellen", () => {
    const zonderRol = <T extends { rol?: number }>({ rol: _rol, ...rest }: T) => rest;
    const baan: Ontwerp = { ...o, papiersoorten: o.papiersoorten!.map((p) => (p.soort === "linnen" ? { ...zonderRol(p), vellen: [] } : p)) };
    expect(baan.papiersoorten!.some((p) => p.soort === "linnen" && p.rol === undefined)).toBe(true);
    expect(soort(verzamel(baan, r, { grijsbord: false }), "linnen")[0]!.stukken).toEqual([{ breedte: 304.8, hoogte: 609.6, aantal: Infinity, rol: true }]);
    const eigen: Ontwerp = { ...o, papiersoorten: o.papiersoorten!.map((p) => (p.soort === "linnen" ? { ...p, vellen: [{ breedte: 300, hoogte: 600, aantal: 2 }] } : p)) };
    expect(soort(verzamel(eigen, r, { grijsbord: false }), "linnen")[0]!.stukken).toEqual([{ breedte: 300, hoogte: 600, aantal: 2 }]);
  });

  it("CM1, PL10: de vellen van het ontwerp, met aantal en looprichting; uitVoorraad wordt doorgegeven", () => {
    const stukken = [
      { breedte: 900, hoogte: 420, aantal: 1, looprichting: "hoogte" as const },
      { breedte: 1000, hoogte: 700, aantal: 2 },
    ];
    const eerste = o.papiersoorten!.find((p) => p.soort !== "linnen" && p.soort !== "vouwkarton")!.id;
    const met: Ontwerp = { ...o, papiersoorten: o.papiersoorten!.map((p) => (p.id === eerste ? { ...p, vellen: stukken, uitVoorraad: true as const } : p.soort === "linnen" ? p : { ...p, vellen: [VEL] })) };
    const groepen = verzamel(met, r, { grijsbord: false });
    const g = groep(groepen, `papier:${eerste}`);
    expect(g.stukken).toEqual(stukken);
    expect(g.uitVoorraad).toBe(true);
    expect(g.geenBestand).toBeUndefined();
    for (const x of groepen.filter((y) => y !== g)) expect(x.uitVoorraad).toBe(false);
  });

  it("besluit 1: vellen van 100 × 100 op de kraagdoos: de papiersoort als geheel gemeld, zonder delen", () => {
    const k = metVellen(nieuwOntwerpVan("kraagdoos", "nl"), { breedte: 100, hoogte: 100, aantal: 4, looprichting: "hoogte" });
    const groepen = soort(verzamel(k, berekenTemplate(k), { grijsbord: false }), "papier");
    expect(groepen.length).toBeGreaterThan(0);
    for (const g of groepen) {
      expect(g.geenBestand).toBe("past-niet");
      expect(g.delen).toEqual([]);
      expect(g.stukken).toEqual([{ breedte: 100, hoogte: 100, aantal: 4, looprichting: "hoogte" }]);
    }
  });
});

describe("CI12: vouwkarton", () => {
  it("CI12, CM1: een ontwerp met een inzet: een groep vouwkarton met VK1 op het vel van 500 × 700, na papier en voor grijsbord", () => {
    const o = voorbeeld("inzetEigen");
    const r = berekenTemplate(o);
    const groepen = verzamel(o, r);
    const vk = soort(groepen, "vouwkarton");
    expect(vk).toHaveLength(1);
    const x = berekenVouwkarton(o, r)[0]!;
    const g = vk[0]!;
    expect(g.sleutel).toBe(`vouwkarton:${x.papier.id}`);
    expect(g.naam).toBe(x.papier.naam);
    expect(g.stukken).toEqual([{ breedte: 500, hoogte: 700, aantal: 4, looprichting: "hoogte" }]);
    expect(g.delen.map((d) => d.code)).toEqual(["VK1"]);
    const d = g.delen[0]!;
    const u = x.keuzes[0]!.optie.delen[0]!.uitslag!;
    expect(d.id).toBe("inzet.inzet:1");
    expect(d.looprichting).toBe(u.looprichting);
    expect(d.vouwlijnen).toEqual(u.vouwlijnen);
    // CI13: de uitsnede (de sleutel uit SVG) staat in de sneden
    expect(d.sneden).toEqual(u.sneden);
    expect(d.sneden).toHaveLength(51);
    expect(d.naDrogenSnijden).toEqual([]);
    // de volgorde: papier en linnen, vouwkarton, grijsbord
    const rang = { papier: 0, linnen: 0, vouwkarton: 1, grijsbord: 2 };
    const volgorde = groepen.map((y) => rang[y.soort]);
    expect(volgorde).toEqual([...volgorde].sort((a, b) => a - b));
  });

  it("CI12, CM1, besluit 1: eigen vouwkarton zonder vel: geen-maat met de delen; een vel van 50 × 50: past-niet zonder delen", () => {
    const o = voorbeeld("inzetEigen");
    const eigen = (vellen: { breedte: number; hoogte: number; aantal: number }[]): Ontwerp => ({ ...o, papiersoorten: [...(o.papiersoorten ?? []), { id: "vk-eigen", naam: "Eigen karton", kleur: "#ffffff", vellen, soort: "vouwkarton" }] });
    const zonder = eigen([]);
    const g1 = soort(verzamel(zonder, berekenTemplate(zonder), { grijsbord: false }), "vouwkarton");
    expect(g1.map((g) => [g.sleutel, g.naam, g.geenBestand, g.stukken])).toEqual([["vouwkarton:vk-eigen", "Eigen karton", "geen-maat", []]]);
    expect(g1[0]!.delen.map((d) => d.code)).toEqual(["VK1"]);
    const klein = eigen([{ breedte: 50, hoogte: 50, aantal: 9 }]);
    const g2 = soort(verzamel(klein, berekenTemplate(klein), { grijsbord: false }), "vouwkarton");
    expect(g2.map((g) => [g.geenBestand, g.delen, g.stukken])).toEqual([["past-niet", [], [{ breedte: 50, hoogte: 50, aantal: 9 }]]]);
  });

  it("CI12: zonder inzet geen groep vouwkarton", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    expect(soort(verzamel(o, berekenTemplate(o)), "vouwkarton")).toEqual([]);
  });
});

// de draaiing van een plaat op het vel, zoals gatenOpVel en inkepingenOpVel (SM13)
const opVel = (d: { x: number; y: number; draai: number }, L: number, B: number) => (p: Punt): Punt =>
  d.draai === 90 ? { x: d.x + B - p.y, y: d.y + p.x } : d.draai === 180 ? { x: d.x + L - p.x, y: d.y + B - p.y } : d.draai === 270 ? { x: d.x + p.y, y: d.y + L - p.x } : { x: d.x + p.x, y: d.y + p.y };
const sluit = (ring: Lijn[]) => ring.every((l, i) => l.naar === ring[(i + 1) % ring.length]!.van || (Math.abs(l.naar.x - ring[(i + 1) % ring.length]!.van.x) < 1e-9 && Math.abs(l.naar.y - ring[(i + 1) % ring.length]!.van.y) < 1e-9));

/** De ringen van een deel: de lijst splitst waar een stukje niet op het vorige aansluit. */
function ringen(sneden: Lijn[]): Lijn[][] {
  const uit: Lijn[][] = [];
  for (const l of sneden) {
    const vorige = uit.at(-1)?.at(-1);
    if (vorige && vorige.naar === l.van) uit.at(-1)!.push(l);
    else uit.push([l]);
  }
  return uit;
}

/** Alles van één ontwerp: de groepen, de bestaande aftekeningen van het karton en wat de tekening daarop zet. */
function bord(o0: Ontwerp) {
  const o = metBord(o0);
  const r = berekenTemplate(o);
  const stuklijst = effectieveStuklijst(o, r);
  const { formaten, instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
  const aftekeningen = grijsbordPerDikte(stuklijst, formaten, instelling).flatMap((x) => x.aftekeningen);
  const groepen = soort(verzamel(o, r), "grijsbord");
  const delen = new Map(groepen.flatMap((g) => g.delen).map((d) => [d.code, d]));
  const plaatsen = aftekeningen.flatMap((a) => a.delen);
  const gaten = aftekeningen.flatMap((a) => gatenOpVel(a, stuklijst, instelling.stukLetter));
  const inkepingen = aftekeningen.flatMap((a) => inkepingenOpVel(a, stuklijst, instelling.stukLetter));
  return { o, r, stuklijst, instelling, groepen, delen, plaatsen, gaten, inkepingen };
}

/** Besluit 4: elke ring ligt binnen de contour en op de plaats die de aftekentekening geeft. */
function toetsRingen(b: ReturnType<typeof bord>, codes: string[]): number {
  let n = 0;
  for (const code of codes) {
    const d: CricutDeel = b.delen.get(code)!;
    const plaats = b.plaatsen.find((x) => x.label === code)!;
    const regel = teSnijden(b.stuklijst).find((p) => plaatLabels(p, b.instelling.stukLetter).includes(code))!;
    const T = opVel(plaats, regel.lengte, regel.breedte);
    const verwacht = b.gaten.filter((g) => g.label === code && g.soort === "gat");
    const lijst = ringen(d.sneden);
    expect(lijst).toHaveLength(verwacht.length);
    lijst.forEach((ring, i) => {
      expect(sluit(ring)).toBe(true);
      for (const l of ring) expect(inVeelhoek(l.van, d.contour, 1e-6)).toBe(true);
      const punten = ring.map((l) => T(l.van));
      const omtrek = verwacht[i]!.omtrek;
      expect(punten).toHaveLength(omtrek.length);
      punten.forEach((p, j) => {
        expect(p.x).toBeCloseTo(omtrek[j]!.x, 6);
        expect(p.y).toBeCloseTo(omtrek[j]!.y, 6);
      });
      n++;
    });
  }
  return n;
}

describe("CI3: grijsbord", () => {
  it("CI3: zelfde codes en aantallen als teSnijden; een groep per dikte, oplopend; vouwlijnen leeg (CR11)", () => {
    const o = nieuwOntwerpVan("modulair", "nl", "materiaal");
    const r = berekenTemplate(o);
    const regels = teSnijden(effectieveStuklijst(o, r));
    const { instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
    const groepen = soort(verzamel(o, r), "grijsbord");
    const dikten = [...new Set(regels.map((p) => p.dikte))].sort((a, b) => a - b);
    expect(dikten.length).toBeGreaterThan(1);
    expect(groepen.map((g) => g.dikte)).toEqual(dikten);
    expect(groepen.map((g) => g.sleutel)).toEqual(dikten.map((d) => `grijsbord:${d}`));
    for (const g of groepen) {
      const eigen = regels.filter((p) => p.dikte === g.dikte);
      expect(g.naam).toBe("");
      expect(g.delen).toHaveLength(eigen.reduce((s, p) => s + p.aantal, 0));
      expect(g.delen.map((d) => d.code)).toEqual(eigen.flatMap((p) => plaatLabels(p, instelling.stukLetter)));
      for (const d of g.delen) {
        expect(d.id).toBe(`karton:${d.code}`);
        expect(d.vouwlijnen).toEqual([]);
        expect(d.naDrogenSnijden).toEqual([]);
        expect(d.methode).toBeNull();
      }
    }
    // de id's zijn uniek binnen de export
    const ids = verzamel(o, r).flatMap((g) => g.delen.map((d) => d.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("CI3: de contour is de rechthoek lengte × breedte, of de veelhoek van de plaat (uitsparingen staan erin)", () => {
    const o = nieuwOntwerpVan("modulair", "nl", "materiaal");
    const r = berekenTemplate(o);
    const { instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
    const delen = new Map(verzamel(o, r).flatMap((g) => g.delen).map((d) => [d.code, d]));
    let veelhoek = 0;
    for (const p of teSnijden(effectieveStuklijst(o, r)))
      for (const code of plaatLabels(p, instelling.stukLetter)) {
        const d = delen.get(code)!;
        if (p.vorm) {
          expect(d.contour).toEqual(p.vorm.map(([x, y]) => ({ x, y })));
          veelhoek++;
        } else
          expect(d.contour).toEqual([
            { x: 0, y: 0 },
            { x: p.lengte, y: 0 },
            { x: p.lengte, y: p.breedte },
            { x: 0, y: p.breedte },
          ]);
      }
    expect(veelhoek).toBeGreaterThan(0);
  });

  it("CI3: de looprichting per deel volgt de keuze van de gebruiker (LP1), zoals de bestaande indeling; standaard is karton vrij", () => {
    const o = nieuwOntwerpVan("modulair", "nl", "leeg");
    const r = berekenTemplate(o);
    const vrij = soort(verzamel(o, r), "grijsbord").flatMap((g) => g.delen);
    expect(vrij.every((d) => d.looprichting === null)).toBe(true);
    const regel = teSnijden(effectieveStuklijst(o, r))[0]!;
    const vast: Ontwerp = { ...o, looprichting: { [`karton:${regel.code}`]: "y" } };
    const { instelling } = grijsbordKeuze(vast.grijsbord, vast.template, vast.looprichting);
    const codes = plaatLabels(regel, instelling.stukLetter);
    const delen = soort(verzamel(vast, berekenTemplate(vast)), "grijsbord").flatMap((g) => g.delen);
    expect(delen.filter((d) => d.looprichting === "y").map((d) => d.code)).toEqual(codes);
    expect(delen.filter((d) => d.looprichting === "x")).toEqual([]);
    // "vrij" is geen as
    const los: Ontwerp = { ...o, looprichting: { [`karton:${regel.code}`]: "vrij" } };
    expect(soort(verzamel(los, berekenTemplate(los)), "grijsbord").flatMap((g) => g.delen).every((d) => d.looprichting === null)).toBe(true);
  });

  it("CM1, CI6: de vellen van grijsbordKeuze; voorraad is het aantal, anders onbeperkt; lang en kort worden breedte en hoogte", () => {
    const o = nieuwOntwerpVan("kraagdoos", "nl");
    const r = berekenTemplate(o);
    // standaard: A5 en A4, geen voorraad, looprichting langs de lange zijde
    expect(groep(verzamel(o, r), "grijsbord:2").stukken).toEqual([
      { breedte: 148, hoogte: 210, aantal: Infinity, looprichting: "hoogte" },
      { breedte: 210, hoogte: 297, aantal: Infinity, looprichting: "hoogte" },
    ]);
    const eigen: Ontwerp = {
      ...o,
      grijsbord: {
        formaten: [
          { naam: "a", breedte: 1000, hoogte: 700, voorraad: 3 },
          { naam: "b", breedte: 300, hoogte: 600, looprichting: "kort", voorraad: 0 },
          { naam: "c", breedte: 700, hoogte: 500, looprichting: "kort" },
        ],
      },
    };
    const g = groep(verzamel(eigen, berekenTemplate(eigen)), "grijsbord:2");
    expect(g.stukken).toEqual([
      { breedte: 1000, hoogte: 700, aantal: 3, looprichting: "breedte" },
      { breedte: 300, hoogte: 600, aantal: 0, looprichting: "breedte" },
      { breedte: 700, hoogte: 500, aantal: Infinity, looprichting: "hoogte" },
    ]);
    expect(g.uitVoorraad).toBe(false);
  });

  it("opties.grijsbord false: geen groep grijsbord; de rest blijft gelijk", () => {
    const o = voorbeeld("inzetEigen");
    const r = berekenTemplate(o);
    const alles = verzamel(o, r);
    const zonder = verzamel(o, r, { grijsbord: false });
    expect(soort(zonder, "grijsbord")).toEqual([]);
    expect(zonder).toEqual(alles.filter((g) => g.soort !== "grijsbord"));
    expect(verzamel(o, r, {})).toEqual(alles);
  });
});

describe("besluit 4: gaten en sleuven snijdt de Cricut, inkepingen blijven handwerk", () => {
  it("besluit 4: een gat door de plaat (luikjes): een gesloten ring binnen de contour, op de plaats van gatenOpVel", () => {
    const b = bord(nieuwOntwerpVan("modulair", "nl", "luikjes"));
    const codes = [...new Set(b.gaten.filter((g) => g.soort === "gat").map((g) => g.label))];
    expect(codes.length).toBeGreaterThan(0);
    expect(toetsRingen(b, codes)).toBeGreaterThan(0);
    // alleen de delen met een gat hebben sneden
    for (const [code, d] of b.delen) if (!codes.includes(code)) expect(d.sneden).toEqual([]);
    expect(b.groepen.every((g) => g.handwerk === undefined)).toBe(true);
  });

  it("besluit 4: een vrij gat met een vorm (VV2): de echte omtrek, zoals gatenOpVel", () => {
    const b = bord(nieuwOntwerpVan("modulair", "nl", "vrijeVorm"));
    const codes = [...new Set(b.gaten.filter((g) => g.soort === "gat").map((g) => g.label))];
    expect(toetsRingen(b, codes)).toBeGreaterThan(1);
    expect(codes.some((c) => b.delen.get(c)!.sneden.length > 4)).toBe(true);
  });

  it("besluit 4: een uitsparing staat al in de vorm: geen snede erbij", () => {
    const b = bord(nieuwOntwerpVan("modulair", "nl", "materiaal"));
    const uitsparing = b.gaten.filter((g) => g.soort === "uitsparing");
    expect(uitsparing.length).toBeGreaterThan(0);
    for (const g of uitsparing) expect(b.delen.get(g.label)!.sneden).toEqual([]);
  });

  it("besluit 4: een kruisschot (V994): elk exemplaar zijn eigen sleuf, binnen de contour, op de plaats van gatenOpVel", () => {
    const b = bord(nieuwOntwerpVan("d6", "nl"));
    expect(b.delen.get("KS1")!.sneden).toHaveLength(4);
    expect(b.delen.get("KS2")!.sneden).toHaveLength(4);
    // KS1 van boven, KS2 van onder: niet dezelfde ring
    expect(b.delen.get("KS1")!.sneden).not.toEqual(b.delen.get("KS2")!.sneden);
    expect(toetsRingen(b, ["KS1", "KS2"])).toBe(2);
  });

  it("besluit 4: een magneet: geen snede; handwerk noemt de exemplaren met een inkeping, zoals inkepingenOpVel", () => {
    const b = bord(nieuwOntwerpVan("magneetdoos", "nl"));
    const codes = [...new Set(b.inkepingen.map((k) => k.label))];
    expect(codes.length).toBeGreaterThan(0);
    expect([...(b.groepen[0]!.handwerk ?? [])].sort()).toEqual([...codes].sort());
    for (const code of codes) expect(b.delen.get(code)!.sneden).toEqual([]);
  });
});

describe("4.4: de export leest niets van de papierlade", () => {
  it("4.4, PL8: geen bestand in kern/cricut importeert papierlade of papierbibliotheek", () => {
    const map = "src/boxbuilder/kern/cricut";
    const bestanden = readdirSync(map).filter((n) => n.endsWith(".ts"));
    expect(bestanden).toContain("verzamelen.ts");
    for (const n of bestanden) {
      const tekst = readFileSync(`${map}/${n}`, "utf8");
      const imports = [...tekst.matchAll(/(?:from\s+|import\s*\(\s*|import\s+)["']([^"']+)["']/g)].map((m) => m[1]!);
      for (const pad of imports) expect(pad, `${n}: ${pad}`).not.toMatch(/papierlade|papierbibliotheek/);
      // CI7: de kern importeert niets uit teken, pdf, drie-d of ui
      for (const pad of imports) expect(pad, `${n}: ${pad}`).not.toMatch(/(^|\/)(teken|pdf|drie-d|ui)\//);
    }
  });
});
