// Ronde 0.9.6 (versie 0.9.7), stap F, na STOP 2: vraag 9, 10 en 11 (W17). V902: "× n" in elk handelingsbeeld (O-096-96 j);
// V903: het teken van kantelen (O-096-79) en de lijm op een rand die je niet ziet (PH-10); V904: de elf regels van de legenda.
import { beforeAll, describe, expect, it } from "vitest";
import nl from "../src/i18n/nl.json";
import en from "../src/i18n/en.json";
import { bc35 } from "../src/boxbuilder/kern/instructie/controle";
import { isKlaarBeeld, keerTeDoen, legendaInhoud, metHerhaling, nieuwBeeld, type Beeld, type Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { LEGENDA_TEKENS, tekensInBeelden } from "../src/boxbuilder/kern/instructie/legendatekens";
import { LIJM_TE_ZIEN, lijmPunten, merkVerborgenLijm } from "../src/boxbuilder/kern/instructie/lijmrand";
import { kantelTeken } from "../src/boxbuilder/kern/instructie/recept";
import { hoekenVan } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { handleidingLui, teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { LEGENDA_ONDER, legendaPagina } from "../src/boxbuilder/teken/legenda";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { referentieKaarten } from "../scripts/referenties";
import { maakBeeldmodel } from "./helpers/eens";
import { zonderHerzien } from "./helpers/zonder-herzien";

const kaart = (naam: string) => referentieKaarten().find((k) => k.naam === naam)!.o;
const modelVan = (naam: string): Beeldmodel => { const o = kaart(naam); return maakBeeldmodel(o, berekenTemplate(o)).model; };
const beelden = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);
const keer = (b: Beeld) => b.symbolen.filter((x) => x.soort === "herhaal").map((x) => x.tekst);
const leeg = (x: Partial<Beeld> = {}): Beeld => nieuwBeeld(1, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "x", zin: { sleutel: "" }, ...x });

describe("O-096-96 j (V902): \"× n\" in elk beeld van een stap voor n gelijke delen", () => {
  let m: Beeldmodel;
  beforeAll(() => void (m = modelVan("bakkentoren")));
  it("de bakkentoren: elk handelingsbeeld van een stap met herhaling heeft het teken één keer; geen klaar-beeld", () => {
    const stappen = m.stappen.filter((s) => (s.herhaling ?? 1) > 1);
    expect(stappen.length).toBeGreaterThan(0);
    for (const s of stappen) for (const b of s.beelden) {
      expect(keer(b).length, b.id).toBeLessThanOrEqual(1);
      if (isKlaarBeeld(b)) expect(keer(b), b.id).toEqual([]);
    }
    expect(stappen.some((s) => s.beelden.filter((b) => !isKlaarBeeld(b)).every((b) => keer(b)[0] === `× ${s.herhaling}`))).toBe(true);
  });
  const doe = (n: number, ids: string[], ex: string[][]) =>
    keerTeDoen({ herhaling: n, nodig: { karton: [], papier: [] } as never, beelden: ids.map((id) => leeg({ delen: [{ blok: { id } as never, rol: "actie" }] })) }, [ex]);
  it("het getal is wat er nog te doen is: tonen de beelden zelf al alle exemplaren, dan geen teken", () => {
    const ex = [["a"], ["b"], ["c"], ["d"]];
    expect(doe(4, ["a"], ex)).toBe(4);
    expect(doe(4, ["a", "b"], ex)).toBe(2); // de lades in vak 1 en 2 staan er: nog een keer
    expect(doe(4, ["a", "b", "c", "d"], ex)).toBe(1);
    expect(doe(4, ["a", "b", "c"], ex)).toBe(1); // geen rond getal: geen teken in plaats van een fout getal
    const twee = [leeg(), leeg({ symbolen: [{ soort: "herhaal", tekst: "× 3" }] }), leeg({ zin: { sleutel: "beeld.klaar" } })];
    expect(metHerhaling(twee, 4).map(keer)).toEqual([["× 4"], ["× 3"], isKlaarBeeld(twee[2]!) ? [] : ["× 4"]]);
    expect(metHerhaling(twee, 1)).toBe(twee);
  });
});

describe("O-096-79 (V903; KH2b): het teken van kantelen", () => {
  let m: Beeldmodel;
  beforeAll(() => void (m = modelVan("o5"))); // (V953: de buitenbak van O3a wordt rechtop bekleed; de romp van O5 ligt op haar rug)
  it("90° om de onderrand: die rand blijft liggen, de hoogte wordt de diepte en de diepte de hoogte", () => {
    const h = { min: [0, 0, 0], max: [100, 30, 60] };
    const op = kantelTeken(h, [0, 0, 1]); // open naar voren (+z): op de rug, dus om de achterrand
    expect(op.rand).toEqual([[0, 0, 0], [100, 0, 0]]);
    expect(op.na).toEqual({ min: [0, 0, -30], max: [100, 60, 0] });
    const terug = kantelTeken(op.na, [0, 0, 1], true); // en weer rechtop: terug op zijn plaats
    expect(terug).toEqual({ rechtop: true, rand: [[0, 0, 0], [100, 0, 0]], na: { min: [0, 0, 0], max: [100, 30, 60] } });
  });
  it("o5: elk beeld met een pijl van 90° heeft het teken; \"rechtop\" toont het deel zoals het nog ligt", () => {
    const met = beelden(m).filter((b) => b.pijlen.some((p) => p.soort === "draai" && p.tekst === "90°"));
    expect(met.length).toBe(2);
    for (const b of met) {
      const actie = b.delen.filter((d) => d.rol === "actie").flatMap((d) => hoekenVan(d.blok));
      const y = (f: (...x: number[]) => number) => f(...actie.map((p) => p[1]));
      // de rand ligt op de onderkant van het deel dat kantelt; de stand erna staat op dezelfde tafel
      expect(b.kantel!.rand[0][1]).toBeCloseTo(y(Math.min), 6);
      expect(b.kantel!.na.min[1]).toBeCloseTo(y(Math.min), 6);
      const diep = Math.max(...actie.map((p) => p[2])) - Math.min(...actie.map((p) => p[2]));
      expect(b.kantel!.na.max[1] - b.kantel!.na.min[1]).toBeCloseTo(diep, 6);
      const svg = beeldSvg(b, tekenInstelling(m, teksten("nl"), { x: 0, y: 0, b: 100, h: 70 }));
      expect(svg).toMatch(/data-kantel="rand/);
      expect(svg).toContain('data-kantel="na"');
    }
    // de hoogte van het liggende deel is niet die van het deel rechtop
    const [ligt, staat] = [met.find((b) => b.kantel!.rechtop)!, met.find((b) => !b.kantel!.rechtop)!];
    const hoog = (b: Beeld) => b.kantel!.na.max[1] - b.kantel!.na.min[1];
    expect([hoog(ligt), hoog(staat)]).toEqual([134, 127]); // (de romp van O5: 134 hoog en 127 diep)
  });
  it("een kaart zonder `herzien` houdt haar beeld (G22)", () => zonderHerzien("o3a", () => {
    expect(beelden(modelVan("o3a")).some((b) => b.kantel || b.lijm.some((l) => l.verborgen))).toBe(false);
  }));
});

describe("PH-10 (V903): lijm op een rand die je niet ziet", () => {
  let m: Beeldmodel;
  beforeAll(() => void (m = modelVan("o4")));
  it("o4: een strook met het teken is achter een plaat of aan de andere kant; de omtrek staat in de kleur van de lijm", () => {
    const met = beelden(m).filter((b) => b.lijm.some((l) => l.verborgen));
    expect(met.length).toBeGreaterThan(0);
    const svg = beeldSvg(met[0]!, tekenInstelling(m, teksten("nl"), { x: 0, y: 0, b: 100, h: 70 }));
    expect(svg).toMatch(new RegExp(`<path[^>]*data-lijmrand="1"[^>]*>`));
    expect(/<path[^>]*data-lijmrand="1"[^>]*>/.exec(svg)![0]).toContain(m.lijmkleur);
    for (const b of met) for (const l of b.lijm) if (l.verborgen) expect(lijmPunten(b, l)!.length, b.id).toBeGreaterThan(2);
  });
  it("draait de camera naar de rand toe, dan is de lijm te zien en vervalt het teken", () => {
    const b = beelden(m).find((x) => x.id === "2b")!;
    expect(b.lijm.some((l) => l.verborgen)).toBe(true);
    const om: Beeld = { ...b, camera: "boven-achter-links", delen: b.delen.filter((d) => d.rol !== "actie"), lijm: b.lijm.map(({ verborgen: _v, ...l }) => l), schaal: 1 };
    merkVerborgenLijm(om);
    expect(om.lijm.some((l) => l.verborgen)).toBe(false);
    expect(LIJM_TE_ZIEN).toBe(16);
  });
});

describe("V904 (vraag 9): de regels a … h in de legenda van de handleiding", () => {
  const NL: Record<string, string> = {
    "legenda.teken.zigzag": "Zigzaglijn: het vel loopt door; hier is het korter getekend.",
    "legenda.teken.geenNummer": "Een pijl zonder nummer: de volgorde is vrij.",
    "legenda.teken.schaal": "\"Schaal\" in een beeld: dit beeld heeft een eigen schaal. De andere beelden hebben de schaal onder aan de pagina.",
    "legenda.teken.kraft": "Kraftpapier: bruin",
    "legenda.teken.dun": "Dunne lijn in kleur: een dun deel, van opzij gezien.",
    "legenda.teken.woord": "Grijs woord op het papier: waar dat stuk komt. \"op B\": op wand B; \"omslag\": om de rand.",
    "legenda.teken.inkeping": "Donker vlak in het karton: een inkeping; niet door en door.",
  };
  it("de teksten zijn die van de schets; elke regel bestaat in beide talen", () => {
    const [n, e] = [nl as Record<string, string>, en as Record<string, string>];
    for (const [k, t] of Object.entries(NL)) expect(n[k]).toBe(t);
    for (const k of ["legenda.streepjes", "legenda.streepjesVouw"]) {
      expect(n[k]!.startsWith("Streepjes in kleur: hier snijden of hier plaatsen. De zin onder het beeld zegt welke van de twee. ")).toBe(true);
      expect(e[k]!.startsWith("Dashes in colour: cut here or place here. The sentence under the picture says which. ")).toBe(true);
    }
    for (const t of LEGENDA_TEKENS) if (t !== "streepjes") expect(e[`legenda.teken.${t}`], t).toBeTruthy();
  });
  it("elk teken telt alleen als een beeld het heeft", () => {
    const teken = (b: Beeld) => tekensInBeelden({ stappen: [{ beelden: [b] }] } as never);
    const pijl: Beeld["pijlen"][number] = { soort: "recht", van: [0, 0, 0], naar: [0, 0, 10] };
    const blad = (rol: string) => ({ id: "p", materiaal: { soort: "papier", rol, kleur: "#aaa", vlak: "v", stap: 1 }, punten: [[0, 0, 0], [80, 0, 0], [80, 0, 80], [0, 0, 80]] }) as never;
    const doos = (x: number, code = "A") => ({ blok: { id: code, code, groep: "", materiaal: "karton", min: [0, 0, 0], max: [60, x, 60] }, rol: "actie" }) as never;
    expect(teken(leeg())).toEqual([]);
    expect(teken(leeg({ pijlen: [pijl] }))).toEqual([]);
    expect(teken(leeg({ pijlen: [pijl, pijl] }))).toEqual(["geenNummer"]);
    expect(teken(leeg({ pijlen: [{ ...pijl, nummer: 1 }, { ...pijl, nummer: 2 }] }))).toEqual([]);
    expect(teken(leeg({ schaal: 0.2 }))).toEqual([]);
    expect(teken(leeg({ schaal: 0.2, eigenSchaal: true }))).toEqual(["schaal"]);
    expect(teken(leeg({ papier: [blad("kraft")] }))).toEqual(["kraft"]);
    expect(teken(leeg({ richtlijnen: [{ van: [0, 0, 0], naar: [9, 0, 0] }] }))).toEqual(["streepjes"]);
    expect(teken(leeg({ richtlijnen: [{ van: [0, 0, 0], naar: [9, 0, 0], ril: true }] as never }))).toEqual([]);
    expect(teken(leeg({ delen: [doos(2, "inkeping")] }))).toEqual(["inkeping"]);
    expect(teken(leeg({ delen: [doos(2)] }))).toEqual([]);
    // van opzij: een vel van 60 × 60 dat in de kijkrichting ligt, is op papier een lijn
    const n = { id: "p", actie: true, materiaal: { soort: "papier", rol: "x", kleur: "#aaa", vlak: "v", stap: 1 }, punten: [[0, 0, 0], [60, 0, -60], [60, 0.5, -60], [0, 0.5, 0]] } as never;
    expect(teken(leeg({ papier: [n] }))).toEqual(["dun"]);
  });
  it.each([["magneetdoos", ["zigzag", "inkeping", "lijmrand"], ["kraft", "kantel"]], ["o5", ["kantel", "schaal"], ["inkeping", "kraft"]]] as const)("%s: de regels van de tekens die er staan, en geen andere; alles past op het blad (nl en en)", (naam, wel, niet) => {
    const m = modelVan(naam);
    const tekens = legendaInhoud(m).tekens;
    for (const t of wel) expect(tekens).toContain(t);
    for (const t of niet) expect(tekens).not.toContain(t);
    for (const taal of ["nl", "en"] as const) {
      const svg = legendaPagina(m, teksten(taal), [], "voet");
      const rijen = [...svg.matchAll(/data-legenda-teken="(\w+)"/g)].map((x) => x[1]);
      expect(rijen).toEqual(tekens.filter((t) => t !== "streepjes"));
      const y = [...svg.matchAll(/<text x="[\d.]+" y="([\d.]+)"[^>]*>([^<]*)</g)].filter((x) => x[2] !== "voet").map((x) => Number(x[1]));
      expect(Math.max(...y)).toBeLessThanOrEqual(LEGENDA_ONDER);
      expect(svg).toContain(taal === "nl" ? "Streepjes in kleur" : "Dashes in colour");
    }
    expect(bc35(m)).toEqual([]);
  });
});

it("V904 (vraag 9, i … k): boven het vel staan de regels van de tekens die op dat vel staan, in de tekening", () => {
  const o = kaart("d6");
  const vellen = handleidingLui(o, berekenTemplate(o), "nl", { aftekening: true, print: false }).paginas.filter((x) => x.deel === "papier");
  const gezien = new Set<string>();
  for (const p of vellen) {
    const svg = p.maak();
    if (!svg.includes(">snijlijn<")) continue;
    const zonder = svg.replace(/<g data-legenda="[\s\S]*?<\/g>/g, "");
    const op = { detail: zonder.includes('stroke="#8a4300"'), ingekort: zonder.includes('stroke="white" stroke-width="0.8"') };
    const tekst = { detail: "bruin kader: detail van een hoek, groter", ingekort: "twee schuine streepjes: lijn ingekort" };
    for (const s of ["detail", "ingekort"] as const) {
      expect(svg.includes(tekst[s]), `${p.titel}: ${s}`).toBe(op[s]);
      gezien.add(`${s} ${op[s]}`);
    }
    expect(svg.includes("dunne blauwe lijn: maat, niet snijden")).toBe(svg.includes('data-legenda="maatlijn"'));
  }
  expect([...gezien]).toContain("detail true");
});
