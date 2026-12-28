// 0.9.7, stap C2, mechanisme T9 "beelden van oude recepten", tweede helft (V793 … V809): elke test rekent het beeld uit de
// kern na: waar ligt het deel, welke code staat op de tekening, en komt de maat uit de zin overeen met de meetkunde.
import { beforeAll, describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { getal, vertaal, vul } from "../src/i18n";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "./helpers/eens";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { referentieKaarten } from "../scripts/referenties";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { bolleBoog } from "../src/boxbuilder/teken/beeld";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, gereedschapReeksen086, matrix095Lades, modulaireVoorbeelden } from "./helpers/composities";

const [DUIM, L12, L32, REEKS] = ["modulair-bak-duim@standaard", "modulair-lade-012@klein", "modulair-lade-032@klein", "modulair-reeks086-087@standaard"];

type Uit = { o: Ontwerp; r: TemplateResultaat; model: Beeldmodel };
const lijst = () => [...modulaireVoorbeelden(), ...composities(), ...matrix095Lades(), ...gereedschapReeksen086()];
const klaar = new Map<string, Uit>();
const van = (naam: string): Uit => {
  if (!klaar.has(naam)) {
    const o = naam.startsWith("vb:") ? structuredClone(referentieKaarten().find((k) => [naam.slice(3), `modulair-${naam.slice(3)}`].includes(k.naam))!.o) : lijst().find((c) => c.id === naam)!.maak();
    const r = berekenTemplate(o);
    klaar.set(naam, { o, r, model: maakBeeldmodel(o, r, { camera: false }).model });
  }
  return klaar.get(naam)!;
};
const beelden = (naam: string, stap: RegExp): Beeld[] => van(naam).model.stappen.filter((s) => stap.test(s.id)).flatMap((s) => s.beelden);
const met = (naam: string, stap: RegExp, zin: string): Beeld[] => beelden(naam, stap).filter((b) => b.zin.sleutel === zin);
const tekst = (b: Beeld, taal: "nl" | "en" = "nl") => zinTekst({ t: (s: string, w?: Record<string, string>) => vul(vertaal(taal, s as never), w ?? {}), g: (n: number) => getal(taal, n) }, b.zin);
const codes = (b: Beeld) => new Set(b.delen.map((d) => d.blok.code).filter(Boolean));

// (het rekenen van de ontwerpen staat hier, niet in een test: W1)
beforeAll(() => {
  for (const n of ["vb:sieradendoos", "vb:materiaal", DUIM, L12, REEKS]) van(n); // W1 (0.9.7, V906): de andere acht in h27-097-oude-beelden-b.zwaar.test.ts
}, 60000);

const midden = (z: Pick<Blok3D, "min" | "max">, i: number) => (z.min[i]! + z.max[i]!) / 2;

describe("de losse bak met een duimgat", () => {
  it("V794 (PH-095-1): de band gaat ook zonder lade per wand om de bak, en geen beeld draait twee hoeken om", () => {
    const b = beelden(DUIM, /^losseBak\.buiten/).filter((x) => /band|overlap/.test(x.zin.sleutel));
    // (was één beeld "bandOmHoeken" voor drie wanden)
    expect(b.map((x) => x.zin.sleutel)).toEqual(["bandBegin", "overlap", "bandOmHoek", "bandOmHoek", "bandOmHoekAnder"].map((k) => `beeld.${k}`));
    for (const x of b.slice(1)) expect(x.vouwen!.length, x.id).toBe(1);
    for (const x of b.filter((y) => /band/.test(y.zin.sleutel))) expect(codes(x).has(x.zin.waarden!.plaat as string)).toBe(true);
  });
});

describe("de frontplaat en de strook boven de lade", () => {
  it("V796 (O-095-21): de wachtende frontplaat staat voor de doos, niet ernaast", () => {
    const b = met(L12, /frontplaatPassen/, "beeld.frontplaatLijm")[0]!;
    const plaat = b.delen.filter((d) => d.blok.code === "LF1").map((d) => d.blok);
    const doos = b.delen.filter((d) => d.blok.code !== "LF1").map((d) => d.blok);
    const [voor, links, rechts] = [Math.max(...doos.map((z) => z.max[2]!)), Math.min(...doos.map((z) => z.min[0]!)), Math.max(...doos.map((z) => z.max[0]!))];
    for (const z of plaat) {
      expect(z.min[2]!).toBeCloseTo(voor + 20, 5);
      expect(z.min[0]!).toBeGreaterThanOrEqual(links - 1e-6);
      expect(z.max[0]!).toBeLessThanOrEqual(rechts + 1e-6);
    }
  });
  it("V797 (O-095-26): de spiegel van de strook ligt binnen in de bak, ook links en achter", () => {
    const b = met(REEKS, /^bak\.binnen:spiegel\.strook/, "beeld.velOpPlaat")[0]!;
    const blok = (code: string) => b.delen.find((d) => d.blok.code === code)!.blok;
    const [wb, bodem] = [blok("WB1"), blok("A")];
    // de as haaks op de strook; de bodem ligt aan de binnenkant
    const as = ([0, 1, 2] as (0 | 1 | 2)[]).sort((p, q) => wb.max[p]! - wb.min[p]! - (wb.max[q]! - wb.min[q]!))[0]!;
    const binnen = Math.sign(midden(bodem, as) - midden(wb, as));
    const vel = b.papier.filter((p) => p.actie).map((p) => p.punten.reduce((t, q) => t + q[as]!, 0) / p.punten.length);
    const plat = b.papier.find((p) => p.actie)!;
    expect(vel.length).toBeGreaterThan(0);
    expect(Math.sign(vel[0]! - midden(wb, as))).toBe(binnen);
    expect(Math.max(...plat.punten.map((q) => q[as]!)) - Math.min(...plat.punten.map((q) => q[as]!))).toBeLessThan(0.01);
  });
  it("PH-095-22 (n59 9d): de hoogte van de strook telt vanaf de tafel, en dat zegt de zin", () => {
    const b = met("vb:sieradendoos", /^bak\.skelet/, "beeld.wandTegenRandenBoven" /* V952 */)[0]!;
    const wb = b.delen.find((d) => d.rol === "actie")!.blok;
    const tafel = Math.min(...b.delen.filter((d) => d.rol !== "actie").map((d) => d.blok.min[1]!));
    const zak = b.beweging!.eind[1]! - b.beweging!.begin[1]!;
    expect(b.zin.waarden!.o).toBe(getal("nl", Math.round((wb.min[1]! + zak - tafel) * 10) / 10));
    expect(tekst(b)).toContain("mm boven de tafel");
    expect(tekst(b, "en")).toContain("mm above the table");
  });
});

describe("vouwen en codes", () => {
  it("V801 (O-096-74 (2)): een boog die op papier samenvalt, buigt langs zijn vouwlijn", () => {
    const recht = Array.from({ length: 25 }, (_, i) => ({ x: 0, y: -4 + (8 * i) / 24 }));
    const bol = bolleBoog(recht, [{ x: -20, y: 0 }, { x: 20, y: 0 }]);
    expect([bol[0], bol.at(-1)]).toEqual([{ x: 0, y: -4 }, expect.objectContaining({ y: 4 })]);
    expect(Math.max(...bol.map((q) => Math.abs(q.x)))).toBeCloseTo(3, 5);
    // een boog die al bol is, en een vouwlijn langs de pijl: niets verandert
    const rond = Array.from({ length: 25 }, (_, i) => ({ x: 4 * Math.sin((Math.PI * i) / 24), y: -4 * Math.cos((Math.PI * i) / 24) }));
    expect(bolleBoog(rond, [{ x: -20, y: 0 }, { x: 20, y: 0 }])).toBe(rond);
    expect(bolleBoog(recht, [{ x: 0, y: -20 }, { x: 0, y: 20 }])).toBe(recht);
  });
  it("V808 (O-092-8 (3)): de zin noemt ook de omslag die in dezelfde vouw naar binnen gaat", () => {
    const b = met("vb:materiaal", /^losseBak\.buiten/, "beeld.vouwOpEnOmslag")[0]!;
    expect(tekst(b)).toBe("Vouw de lange wand omhoog; de omslag van de korte wand naar binnen.");
    // twee soorten vouwen: om de bodem (onder) en over de bovenrand
    const y = b.vouwen!.map((v) => (v.van[1]! + v.naar[1]!) / 2);
    expect(Math.max(...y) - Math.min(...y)).toBeGreaterThan(10);
  });
});

describe("drogen, klaar en de arm", () => {
  it("de nieuwe en gewijzigde zinnen: dezelfde velden in nl en en", () => {
    const velden = (t: string) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const k of ["strookBegin", "strookWand", "strookBeginGelijk", "strookWandGelijk", "snedenPlaats", "snedenPlaatsHoog", "lipjePen", "lipjePenRechts", "frontplaatMaatVol", "schuifVoorNiveau", "binnenOpPlaat", "vouwOpEnOmslag", "wandTegenBoven", "wandenTegenBoven", "lusjeSnedeHoogte", "lusjeSnedeFrontplaat"])
      expect(velden((nl as Record<string, string>)[`beeld.${k}`]!)).toEqual(velden((en as Record<string, string>)[`beeld.${k}`]!));
  });
});
