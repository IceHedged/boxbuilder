// Bouwplan 0.9, ronde 0.9.6 "omzetten en herzien" (versie 0.9.7), stap C1, mechanisme T1: de plaats van een getal, een label en
// een verwijslijn (HT3, HS25, HS26, BT12, HM6). Eén herstel in de tekenlaag, alleen in de herziene beeldtaal (G22).
// - V694 (O-096-96 a): de breedte van een tekst komt uit de letter van de PDF (Libron vet).
// - V695 (PH-9, PH-092-9, O-094-18, O-095-13, O-096-96 d, f, l): de plek van een tekst en het eindpunt van haar lijn samen gekozen.
// - V696 (O-094-17): een plaat onder een los vel die de zin niet noemt, heeft geen code op dat vel.
// - V697 (O-096-82): een getal ver van zijn maatlijn heeft een korte lijn.
// - V698 (O-095-11): een lus van een losse bak heeft haar naam.
// - V699 (O-095-25): een maatlijn loopt niet over een zwevend deel dat zij niet meet.
// - V700 (O-095-9, O-096-96 b): "vak 1" in plaats van een los cijfer.
// De modellen en de tekeningen worden één keer gemaakt, buiten de tests (W1).
import { describe, expect, it } from "vitest";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg, type BeeldVerslag, tekstBreed } from "../src/boxbuilder/teken/beeld";
import { labelFoutenVan, lijnBevindingen } from "../src/boxbuilder/teken/labelcontrole";
import { kadersVanStap, tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { composities, matrix086, matrix095Lades } from "./helpers/composities";
import { getBBoxLibron } from "./helpers/dom";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { matrix096Vormen } from "./helpers/matrix-096";

const nl = teksten("nl");
const en = teksten("en");
type Getekend = { b: Beeld; v: BeeldVerslag; svg: () => string };
/** Elk beeld van de stappagina's in de herziene beeldtaal, met zijn verslag. */
function teken(m: Beeldmodel, tk = nl): Map<string, Getekend> {
  const uit = new Map<string, Getekend>();
  for (const s of m.stappen)
    for (const { beeld, kader } of kadersVanStap(s)) {
      const v: BeeldVerslag = { teksten: [], hindernissen: [] };
      const t = { ...tekenInstelling(m, tk, kader), herzien: true };
      beeldSvg(beeld, { ...t, verslag: v, alleenPlaats: true });
      uit.set(beeld.id, { b: beeld, v, svg: () => beeldSvg(beeld, t) });
    }
  return uit;
}
const model = (o: Ontwerp): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o)).model;
const bron = [...composities(), ...matrix095Lades(), ...matrix096Vormen()];
const van = (id: string): Ontwerp => bron.find((c) => c.id === id)!.maak();

const kaarten = ["modulair-vrijeVorm@standaard", "modulair-zwenkdoos@standaard", "modulair-ladetoren@standaard", "modulair-naaidoos@standaard", "modulair-toren@standaard", "modulair-lade-031@klein"] as const;
const modellen = new Map(kaarten.map((id) => [id, model(van(id))]));
const getekend = new Map(kaarten.map((id) => [id, teken(modellen.get(id)!)]));
const beeld = (id: (typeof kaarten)[number], b: string): Getekend => getekend.get(id)!.get(b)!;
const tekstenVan = (x: Getekend) => x.v.teksten.map((t) => t.tekst);
const alles = (soort: keyof ReturnType<typeof lijnBevindingen>) => kaarten.flatMap((id) => [...getekend.get(id)!.values()].flatMap((x) => lijnBevindingen(x.v)[soort].map((f) => `${id} ${x.b.id}: ${f}`)));

describe("V694 (HT3): de breedte van een tekst is die van de letter in de PDF", () => {
  it("MB1 en NC L zijn in Libron vet breder dan 0,55 × de grootte per teken", () => {
    for (const s of ["MB1", "NC L", "WM1"]) expect(tekstBreed(s, 2.8), s).toBeGreaterThan(s.length * 0.55 * 2.8 + 0.6);
    // een smalle tekst wordt niet smaller dan eerst (geen grens ruimer)
    for (const s of ["lijm", "1", "splitpen"]) expect(tekstBreed(s, 2.8), s).toBeGreaterThanOrEqual(s.length * 0.55 * 2.8 + 0.6 - 1e-9);
  });
  it("O-096-96 a: NC L ligt in 4e en 4f van de ladetoren niet op de strook of haar randen", () => {
    for (const id of ["4e", "4f"]) {
      const x = beeld("modulair-ladetoren@standaard", id);
      const t = x.v.teksten.find((y) => y.tekst === "NC L")!;
      expect(t.op ?? [], id).toEqual([]);
      if (t.lijn) expect(t.eindDelen!.some((d) => t.eigenDelen!.includes(d)), id).toBe(true);
    }
  });
});

describe("V694: G22 en HS25", () => {
  // (stap C2, V772: de Bakkentoren staat in HERZIEN. In haar nieuwe beeld 13e is van WK 29,5 mm² te zien, onder de grens van 30
  // van BC38, en het midden van dat stuk is bedekt: daar komt geen code. Deze test toetst de letters in het beeld van een kaart
  // zonder `herzien`: het model is gemaakt met de template buiten de lijst)
  const m = zonderHerzien("bakkentoren", () => model(van("bakkentoren@standaard")));
  const { beeld: b, kader } = m.stappen.flatMap((s) => kadersVanStap(s)).find((x) => x.beeld.id === "13e")!;
  const verslagVan = (herzien: boolean): BeeldVerslag => {
    const v: BeeldVerslag = { teksten: [], hindernissen: [] };
    const { herzien: _, ...t } = tekenInstelling(m, nl, kader);
    beeldSvg(b, { ...t, ...(herzien ? { herzien: true } : {}), verslag: v, alleenPlaats: true });
    return v;
  };
  it("een kaart zonder `herzien` houdt de schatting van 0,55 × de grootte per teken", () => {
    const codes = verslagVan(false).teksten.filter((t) => t.soort === "code" || t.soort === "label");
    expect(codes.length).toBeGreaterThan(5);
    for (const t of codes) expect(t.vak.x1 - t.vak.x0, t.tekst).toBeCloseTo(t.tekst.length * 0.55 * 2.8 + 0.6, 6);
  });
  it("een code die in de echte letter niet op haar smalle stuk past, staat ernaast en vervalt niet: WK in 13e", () => {
    expect(verslagVan(true).teksten.map((t) => t.tekst)).toContain("WK");
  });
});

describe("V695 (PH-9, HT3): de plek en het eindpunt van een korte lijn", () => {
  it("BC39 vindt niets in deze zes ontwerpen", () => {
    for (const id of kaarten) for (const x of getekend.get(id)!.values()) expect(labelFoutenVan(x.b.id, x.v), `${id} ${x.b.id}`).toEqual([]);
  });
  // De grenzen zijn een nullijn: zij mogen alleen dalen (G16, G23). Vóór V695 waren zij: 166 pijl, 90 punt, 41 kruis, 26 tekst, 156 lang, 12 getal; erna 4, 11, 0, 0, 7, 0.
  it("een lijn kruist geen andere lijn en loopt door geen andere tekst", () => {
    expect(alles("kruis")).toEqual([]);
    expect(alles("tekst")).toEqual([]);
  });
  it("een lijn kruist bijna nooit een pijl, eindigt bijna nooit bij een pijlpunt en is bijna nooit langer dan 20 mm", () => {
    expect(alles("pijl").length).toBeLessThanOrEqual(4);
    expect(alles("punt").length).toBeLessThanOrEqual(11);
    expect(alles("lang").length).toBeLessThanOrEqual(7);
  });
  it("BT12: een code op een ander deel heeft een lijn die te zien is: ST1 in 17a van de naaidoos (stond op MC1 met een lijn van 1 mm)", () => {
    const t = beeld("modulair-naaidoos@standaard", "17a").v.teksten.find((y) => y.tekst === "ST1")!;
    expect(Math.hypot(t.lijn![0].x - t.lijn![1].x, t.lijn![0].y - t.lijn![1].y)).toBeGreaterThan(2);
  });
  it("O-096-96 l: de lijnen naar ZA in de zwenkdoos kruisen elkaar niet", () => {
    const met = [...getekend.get("modulair-zwenkdoos@standaard")!.values()].filter((x) => x.v.teksten.some((t) => t.tekst === "ZA" && t.lijn));
    expect(met.length).toBeGreaterThan(5);
    for (const x of met) expect(lijnBevindingen(x.v).kruis, x.b.id).toEqual([]);
  });
  it("O-096-96 f: in 29a van de ladetoren loopt geen lijn naar LV1 verder dan 8 mm", () => {
    for (const t of beeld("modulair-ladetoren@standaard", "29a").v.teksten.filter((y) => y.tekst === "LV1" && y.lijn)) expect(Math.hypot(t.lijn![0].x - t.lijn![1].x, t.lijn![0].y - t.lijn![1].y)).toBeLessThan(8);
  });
  it("O-094-18: in 11b van de vrije vorm eindigt de lijn van PV1 op de plaat, niet op vel P12", () => {
    const t = beeld("modulair-vrijeVorm@standaard", "11b").v.teksten.find((y) => y.tekst === "PV1")!;
    expect(t.eindDelen?.[0] ?? t.deel).not.toMatch(/^papier:|P12/);
  });
});

describe("V696 (O-094-17, HS25): een plaat onder een los vel", () => {
  it("10b van de vrije vorm: PG1 (de zin noemt haar) en P11, niet PV1; geen tekst binnen 0,5 mm van de pijl", () => {
    const x = beeld("modulair-vrijeVorm@standaard", "10b");
    expect(x.b.noemt).toEqual(["P11", "PG1"]);
    expect(tekstenVan(x).sort()).toEqual(["P11", "PG1"]);
    expect(labelFoutenVan("10b", x.v)).toEqual([]);
    // in het volgende beeld met PV1 in het zicht staat haar code er weer
    expect(tekstenVan(beeld("modulair-vrijeVorm@standaard", "10f"))).toContain("PV1");
  });
});

describe("V697 (O-096-82): een getal en zijn maatlijn", () => {
  it("elk getal staat binnen 3 mm van zijn maatlijn of heeft een korte lijn", () => {
    expect(alles("getal")).toEqual([]);
  });
  it("een getal blijft binnen het kader: 98,6 en 70,1 in 7a van de zwenkdoos met karton van 1,5 (70,1 stond half buiten het beeld)", () => {
    const o = van("modulair-zwenkdoos@standaard");
    const m = model({ ...o, instellingen: { ...o.instellingen, t: 1.5 } });
    const { beeld: b, kader: k } = m.stappen.flatMap((s) => kadersVanStap(s)).find((x) => x.beeld.id === "7a")!;
    const v: BeeldVerslag = { teksten: [], hindernissen: [] };
    beeldSvg(b, { ...tekenInstelling(m, nl, k), herzien: true, verslag: v, alleenPlaats: true });
    for (const naam of ["98,6", "70,1"]) {
      const t = v.teksten.find((x) => x.tekst === naam)!;
      expect(t.vak.x0, naam).toBeGreaterThanOrEqual(k.x);
      expect(t.vak.x1, naam).toBeLessThanOrEqual(k.x + k.b);
      expect(t.vak.y0, naam).toBeGreaterThanOrEqual(k.y);
      expect(t.vak.y1, naam).toBeLessThanOrEqual(k.y + k.h);
    }
    expect(lijnBevindingen(v).getal).toEqual([]);
  });
  it("PH-9: een maat gaat niet naar de andere kant als haar maatlijn dan een pijl kruist: 112,5 in 1c van een venster", () => {
    const m = model(matrix086().find((c) => c.id === "modulair-mt12-054@standaard")!.maak());
    const { beeld: b, kader: k } = m.stappen.flatMap((s) => kadersVanStap(s)).find((x) => x.beeld.id === "1c")!;
    const v: BeeldVerslag = { teksten: [], hindernissen: [] };
    const svg = beeldSvg(b, { ...tekenInstelling(m, nl, k), herzien: true, verslag: v });
    // de maatlijn is het laatste stuk van het pad van de maat met het getal 112,5
    const g = svg.split("<g data-maat=").find((x) => x.includes(">112,5<"))!;
    const [a, e] = [...g.match(/<path d="([^"]+)"/)![1]!.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].slice(-2).map((q) => ({ x: Number(q[1]), y: Number(q[2]) }));
    const nep: BeeldVerslag = { ...v, teksten: [{ tekst: "maatlijn", soort: "maat", vak: { x0: 0, x1: 0, y0: 0, y1: 0 }, lijn: [a!, e!] }] };
    expect(v.hindernissen.some((h) => h.soort === "pijl")).toBe(true);
    expect(lijnBevindingen(nep).pijl).toEqual([]);
  });
  it("19a van de lampjestoren: 56,3 ligt verderop en heeft een lijn", () => {
    const t = beeld("modulair-toren@standaard", "19a").v.teksten.find((y) => y.soort === "maat" && y.tekst === "56,3")!;
    expect(t.lijn).toBeDefined();
    expect(beeld("modulair-toren@standaard", "19a").svg()).toContain('data-verwijslijn="1"');
  });
});

describe("V698 (O-095-11): de lussen van een losse bak", () => {
  it("de naaidoos noemt één lus in de beelden met de losse bak, en in het Engels ook", () => {
    for (const id of ["17a", "17b", "18b"]) expect(tekstenVan(beeld("modulair-naaidoos@standaard", id)).filter((x) => x === "lus"), id).toEqual(["lus"]);
    const m = modellen.get("modulair-naaidoos@standaard")!;
    const s = m.stappen.find((x) => x.beelden.some((b) => b.id === "17a"))!;
    const { beeld: b, kader } = kadersVanStap(s).find((x) => x.beeld.id === "17a")!;
    expect(beeldSvg(b, { ...tekenInstelling(m, en, kader), herzien: true })).toContain(`data-naam="${en.t("rolkort.lus")}"`);
  });
});

describe("V699 (O-095-25): de maat van de voet van een frontplaat", () => {
  it("37a: de maatlijn van 54 loopt naast de zwevende plaat LF3", () => {
    const x = beeld("modulair-lade-031@klein", "37a");
    const svg = x.svg();
    // de maatlijn is het laatste stuk van het pad van de maat
    const pad = svg.match(/<g data-maat="[^"]*"><path d="([^"]+)"/)![1]!;
    const [xa, , xb] = [...pad.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].slice(-2).flatMap((r) => [Number(r[1]), Number(r[2])]);
    // de oranje contour van LF3 (het actiedeel)
    const rand = [...svg.matchAll(/<path d="([^"]+)"[^>]*data-actie="1"/g)].flatMap((r) => [...r[1]!.matchAll(/[ML]([-\d.]+) /g)].map((q) => Number(q[1])));
    expect(rand.length).toBeGreaterThan(0);
    expect(Math.max(xa!, xb!)).toBeLessThan(Math.min(...rand));
    // de maat zelf blijft 54
    expect(tekstenVan(x)).toContain("54");
  });
});

describe("V700 (O-095-9, O-096-96 b, HM6): het nummer van een doelvak", () => {
  it("elk doelvak heet \"vak n\", in het Engels \"compartment n\"; er is geen los cijfer", () => {
    const nrs = kaarten.flatMap((id) => [...getekend.get(id)!.values()].flatMap((x) => x.v.teksten.filter((t) => t.soort === "vaknummer")));
    expect(nrs.length).toBeGreaterThan(5);
    for (const t of nrs) expect(t.tekst).toMatch(/^vak \d/);
    const m = modellen.get("modulair-ladetoren@standaard")!;
    const { beeld: b, kader } = m.stappen.flatMap((s) => kadersVanStap(s)).find((x) => x.beeld.id === "13a")!;
    expect(beeldSvg(b, { ...tekenInstelling(m, en, kader), herzien: true })).toMatch(/data-vaknummer="1"[^>]*>compartment 1</);
  });
  it("het nummer staat in zijn vak of heeft een korte lijn erheen", () => {
    for (const id of kaarten) for (const x of getekend.get(id)!.values())
      for (const t of x.v.teksten.filter((y) => y.soort === "vaknummer" && !y.lijn)) {
        // de contour van het vak in de tekening: het midden van het nummer ligt erbinnen
        const vakken = [...x.svg().matchAll(/<path d="([^"]+)"[^>]*data-vak="1"/g)].map((r) => [...r[1]!.matchAll(/[ML]([-\d.]+) ([-\d.]+)/g)].map((q) => [Number(q[1]), Number(q[2])] as const));
        const [mx, my] = [(t.vak.x0 + t.vak.x1) / 2, (t.vak.y0 + t.vak.y1) / 2];
        const erin = vakken.some((q) => q.reduce((in_, [ax, ay], i) => { const [bx, by] = q[(i + 1) % q.length]!; return ay > my !== by > my && mx < ((bx - ax) * (my - ay)) / (by - ay) + ax ? !in_ : in_; }, false));
        expect(erin, `${id} ${x.b.id} ${t.tekst}`).toBe(true);
      }
  });
});

describe("V694 (O-096-96 l): \"doorsnede\" in zijn kader", () => {
  it("de tests meten een tekst zoals de browser: de stub van getBBox geeft de breedte in Libron", () => {
    const el = (tekst: string, eigen: Record<string, string>) => ({ textContent: tekst, getAttribute: (n: string) => eigen[n] ?? null, getBBox: getBBoxLibron });
    const breed = el("doorsnede", { "font-size": "2.8px", "font-weight": "bold" }).getBBox().width;
    expect(breed).toBeCloseTo(tekstBreed("doorsnede", 2.8) - 0.6, 6);
    // twee keer zo groot: twee keer zo breed (de oude stub gaf elke grootte 1,3 per letter)
    expect(el("doorsnede", { "font-size": "5.6", "font-weight": "bold" }).getBBox().width).toBeCloseTo(2 * breed, 6);
    // het kader is 1,6 mm per teken + 2 (loepBijschrift): de tekst past erin
    expect(breed).toBeLessThan("doorsnede".length * 1.6 + 2);
  });
});
