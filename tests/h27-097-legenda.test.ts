// Ronde 0.9.6 (versie 0.9.7), stap C1, mechanisme T3: de legenda en de tekens (V736 … V741). Punten: O-096-96 k,
// O-095-14, O-096-78 (de legenda van een vel), PH-3, PH-4, PH-14 en PH-092 (kubus).
import { beforeAll, describe, expect, it } from "vitest";
import { legendaInhoud, nieuwBeeld, type Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { HERZIEN } from "../src/boxbuilder/kern/herzien";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { handleidingLui, papierPaginas, teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { LEGENDA_ONDER, legendaPagina } from "../src/boxbuilder/teken/legenda";
import { STIJL } from "../src/boxbuilder/teken/uitslag";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { referentieKaarten } from "../scripts/referenties";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";

const kaart = (naam: string): Ontwerp => referentieKaarten().find((k) => k.naam === naam)!.o;
const modelVan = (o: Ontwerp): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o)).model;
const zinnen = (svg: string) => [...svg.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)</g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), t: m[3]! }));

// W1: in `npm test` een kleine en de volste kaart; met ZWAAR=1 alle kaarten met `herzien` en alle zwenkdozen
const GEVALLEN: [string, () => Ontwerp][] = process.env.ZWAAR
  ? [...referentieKaarten().filter((k) => HERZIEN.includes(k.o.template)).map((k): [string, () => Ontwerp] => [k.naam, () => k.o]), ...Object.entries(ZWENKDOZEN)]
  : [["modulair-leeg", () => kaart("modulair-leeg")], ["een lade in de doos en vakken in een zwenkbak", ZWENKDOZEN["een lade in de doos en vakken in een zwenkbak"]!]];

describe.each(GEVALLEN)("O-096-96 k, PH-4 (V736): de legenda van %s", (naam, maak) => {
  let m: Beeldmodel;
  beforeAll(() => void (m = modelVan(maak())));
  it.each(["nl", "en"] as const)("%s: geen los oog, alle tekst boven de voetzone, de regels beginnen op één lijn", (taal) => {
    const tk = teksten(taal);
    const blad = legendaPagina(m, tk, [], "voet");
    // het oog staat er één keer: de regel "Doorzichtig getekend"
    expect(blad.match(/data-symbool="geest"/g), naam).toHaveLength(1);
    const alle = zinnen(blad);
    const laagste = Math.max(...alle.filter((z) => z.t !== "voet").map((z) => z.y));
    expect(laagste).toBeLessThanOrEqual(LEGENDA_ONDER);
    expect(alle.find((z) => z.t === "voet")!.y).toBeGreaterThan(LEGENDA_ONDER);
    const lijst = alle.slice(alle.findIndex((z) => z.t === tk.t("legenda.symbolen")) + 1);
    const rijen = legendaInhoud(m).symbolen.map((s) => lijst.find((z) => z.t === tk.t(`symbool.${s}`) || (tk.t(`symbool.${s}`).startsWith(z.t) && z.t.length > 6))!);
    expect(new Set(rijen.map((r) => r.x)).size).toBe(1);
    for (let i = 1; i < rijen.length; i++) expect(rijen[i]!.y - rijen[i - 1]!.y, `regel ${i}`).toBeGreaterThanOrEqual(5.6);
    // geen tekst over een tekst in de rechterkolom
    const rechts = alle.filter((z) => z.x >= 190 && z.t.length > 6).sort((a, b) => a.y - b.y);
    for (let i = 1; i < rechts.length; i++) expect(rechts[i]!.y - rechts[i - 1]!.y, rechts[i]!.t).toBeGreaterThanOrEqual(3.8);
  });
});

it("een kaart zonder `herzien` houdt haar legenda: het oog bij het voorbeeld en de oude plaatsen (o1 staat sinds stap C2 in de lijst)", () => zonderHerzien("o1", () => {
  const m = modelVan(kaart("o1-pennenbak"));
  expect(HERZIEN.includes(m.template)).toBe(false);
  const blad = legendaPagina(m, teksten("nl"), [], "");
  expect(blad.match(/data-symbool="geest"/g)).toHaveLength(2);
  expect(zinnen(blad).find((z) => z.t.startsWith("Drie kanalen"))!.y).toBe(30);
}));

describe("PH-092 (kubus) (V737): geen lijn door een letter van de kubus", () => {
  let m: Beeldmodel;
  beforeAll(() => void (m = modelVan(kaart("modulair-leeg"))));
  const kubus = (omgedraaid: boolean, camera: "boven-voor-rechts" | "boven-achter-rechts", herzien = true) => {
    const svg = beeldSvg({ ...nieuwBeeld(1, 0, { soort: "plaatsen", camera, groep: "x", zin: { sleutel: "" } }), omgedraaid }, { ...tekenInstelling(m, teksten("nl"), { x: 0, y: 0, b: 100, h: 70 }), herzien });
    return /<g data-kubus.*?<\/g>/s.exec(svg)![0];
  };
  const letters = (g: string) => [...new Set([...g.matchAll(/>([VB])<\/text>/g)].map((x) => x[1]))].sort();
  it("een letter die er niet staat, heeft geen streepjes", () => {
    const g = kubus(true, "boven-voor-rechts");
    expect(letters(g)).toEqual(["V"]);
    expect(g).not.toContain("stroke-dasharray");
    expect(kubus(true, "boven-voor-rechts", false)).toContain("stroke-dasharray");
  });
  it("een verborgen letter staat boven de streepjes, donker, met een rand in de kleur van de kubus", () => {
    const g = kubus(true, "boven-achter-rechts");
    expect(letters(g)).toEqual(["B", "V"]);
    expect(g.lastIndexOf("stroke-dasharray")).toBeLessThan(g.indexOf("<text"));
    expect(g.match(/fill="#555"/g)).toHaveLength(2);
    expect(g.match(/stroke="#eeeeee" stroke-width="0.9"/g)).toHaveLength(2);
    // een oude kaart: grijs, met de streepjes eroverheen (G22)
    expect(kubus(true, "boven-achter-rechts", false)).toContain('fill="#888"');
  });
});

describe("PH-3 (V738): de lijn van een naam in de loep raakt het woord niet", () => {
  let m: Beeldmodel;
  beforeAll(() => void (m = modelVan(voorbeeld("luikjesMagneet"))));
  it("Doos met luikjes met magneet: \"stip\"", () => {
    const tk = teksten("nl");
    let n = 0;
    for (const b of m.stappen.flatMap((s) => s.beelden).filter((x) => x.loep)) {
      const svg = beeldSvg(b, tekenInstelling(m, tk, { x: 0, y: 0, b: 110, h: 75 }));
      for (const x of svg.matchAll(/<path d="M([\d.-]+) ([\d.-]+) L[^>]*data-naamlijn="1"\/><text data-naam="[^"]*" x="([\d.-]+)" y="([\d.-]+)"/g)) {
        n++;
        const [lx, ly, tx, ty] = x.slice(1).map(Number) as [number, number, number, number];
        // het woord is gecentreerd: de lijn begint boven, onder of naast de letters (hoogte 2,8)
        const midden = ty - 1;
        expect(Math.hypot(lx - tx, ly - midden), b.id).toBeGreaterThan(1.4);
      }
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe("O-095-14 (V739): het teken \"meet na\" alleen in een beeld met een maat", () => {
  const met = (naam: string) => modelVan(kaart(naam)).stappen.flatMap((s) => s.beelden).filter((b) => b.symbolen.some((x) => x.soort === "meetNa"));
  // vóór 0.9.7 stond het teken in deze kaarten alleen in het beeld "schuif de lade in de doos", zonder maat
  it.each(["o3", "o5", "modulair-ladedoos"])("%s: niet bij \"schuif de lade\"", (naam) => {
    expect(met(naam).filter((b) => !b.maten.length)).toEqual([]);
  });
  it("een beeld met een maat houdt het teken", () => {
    const b = met("modulair-magneetPen");
    expect(b.length).toBeGreaterThan(0);
    expect(b.every((x) => x.maten.length > 0)).toBe(true);
  });
});

describe("O-096-78 (V740) en PH-14 (V741): het snijvel en het voorblad", () => {
  const paginas = (naam: string) => {
    const o = kaart(naam);
    return handleidingLui(o, berekenTemplate(o), "nl", { aftekening: true, print: false }).paginas;
  };
  let vellen: ReturnType<typeof paginas>;
  beforeAll(() => void (vellen = paginas("modulair-vrijeVorm").filter((x) => x.deel === "papier")));
  it("V730: ligt elke vouwlijn onder \"na drogen snijden\", dan is zij niet getekend en staat zij niet in de legenda", () => {
    const o = kaart("modulair-vrijeVorm");
    const metVouw = berekenPapier(o, berekenTemplate(o)).filter((r) => r.status === "geen-maat" && r.kleinsteVellen.some((k) => k.deel.uitslag?.vouwlijnen.length));
    const r = structuredClone(metVouw[0]!);
    if (r.status !== "geen-maat") throw new Error("geen vel");
    r.kleinsteVellen = r.kleinsteVellen.filter((k) => k.deel.uitslag?.vouwlijnen.length).slice(0, 1);
    const u = r.kleinsteVellen[0]!.deel.uitslag!;
    const svg = () => papierPaginas([r], teksten("nl"), { aftekening: true, print: false }, true, true).inhoud[0]!.maak("");
    u.naDrogenSnijden = [];
    expect(svg()).toContain(">vouwlijn<");
    u.naDrogenSnijden = [...u.vouwlijnen];
    expect(svg()).not.toContain(">vouwlijn<");
    expect(svg()).toContain(">na drogen snijden<");
  });
  it("de legenda van een vel noemt een lijn alleen als zij op het vel staat", () => {
    // hetzelfde streepje in dezelfde kleur: in de legenda (`<line`) en als lijn van een deel op het vel (`<path`)
    const lijnen = (svg: string, soort: "vouw" | "naDrogen", element: "line" | "path") => [...svg.matchAll(new RegExp(`<${element} [^>]*>`, "g"))].filter(([x]) => x.includes(`stroke="${STIJL[soort].kleur}"`) && x.includes(`stroke-dasharray="${STIJL[soort].streep}"`)).length;
    const gezien = { vouw: new Set<boolean>(), naDrogen: new Set<boolean>() };
    for (const p of vellen) {
      const svg = p.maak();
      if (!svg.includes(">snijlijn<")) continue;
      for (const [soort, woord] of [["vouw", ">vouwlijn<"], ["naDrogen", ">na drogen snijden<"]] as const) {
        const erop = lijnen(svg, soort, "path") > 0;
        expect(svg.includes(woord), `${p.titel}: ${woord}`).toBe(erop);
        gezien[soort].add(erop);
      }
    }
    // de kaart heeft vellen met en zonder deze lijnen
    expect(gezien.vouw.size).toBe(2);
    expect(gezien.naDrogen.size).toBe(2);
  });
  it("geen punt vóór \"(2×)\" op het voorblad", () => {
    const svg = paginas("modulair-magneetPen")[0]!.maak();
    expect(svg).toContain("breed (2×)");
    expect(svg).not.toMatch(/\. \(\d+×\)/);
  });
});
