// Bouwplan 0.8.6, stap K (rode tests): de halve maan in het front van een lade en de duimuitsparing in de korte wanden
// van een losse bak (H27, 27.18: GP1, GP3, GP5; besluiten V25, V48, V85, V86) als greep van de modulaire doos. De
// bouwsteen zelf (de boog van D7, 19 punten) staat in tests/h27-greep.test.ts (spoor B). De getallen zijn de voorbeelden
// van het regeldocument: Sieradendoos, front 253 × 37,5, halve maan 20 × 10, midden op 126,5; Naaidoos, losse bak met
// duimuitsparing in de korte wanden van 116 × 50,5, midden op 58.
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { greepCel, greepKeuzes, GREPEN_PROEF, volgendeGreep } from "../src/boxbuilder/kern/modulair/bediening";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

type Los = Record<string, unknown>;
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
const gereedschap = (x: Los) => x as unknown as Gereedschap;
const greep = (naam: string) => gereedschap({ soort: "greep", greep: naam });
const straal = (waarde: number | null) => gereedschap({ soort: "straal", waarde });
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return vulBekleding(x);
};
const heeft = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);
function weigert(o: Ontwerp, g: Gereedschap, pad: string, code: string): void {
  const voor = structuredClone(o);
  const uit = pasToe(o, g, pad);
  expect(isWeigering(uit), `het gereedschap weigert (${code})`).toBe(true);
  expect((uit as Weigering).reden).toBe(`weiger.${code}.reden`);
  expect(heeft(`weiger.${code}.reden`) && heeft(`weiger.${code}.remedie`)).toBe(true);
  expect(o).toEqual(voor);
}
const moduleOp = (o: Ontwerp, vak: string, niveau: number) => ((o.modulair!.ruimte.inhoud[vak] ?? [])[niveau] as Los | undefined)?.module as Los | undefined;
const karton = (r: TemplateResultaat, code: string) => r.karton.find((k) => k.code === code);
const r6 = (n: number) => Math.round(n * 1e6) / 1e6;

// de Sieradendoos: de lade in vak 0.0, niveau 1 ("0.0.0"); de Naaidoos: de losse bak in vak 0.0, niveau 2 ("0.0.1")
const sier = eens(() => voorbeeld("sieradendoos"));
const sierMaan = eens(() => alsOntwerp(pasToe(sier(), greep("halveMaan"), "0.0.0")));
const rMaan = eens(() => berekenTemplate(sierMaan()));
const naai = eens(() => voorbeeld("naaidoos"));
const naaiDuim = eens(() => alsOntwerp(pasToe(naai(), greep("duim"), "0.0.1")));
const rDuim = eens(() => berekenTemplate(naaiDuim()));
const stappenVan = (o: Ontwerp) => maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model.stappen;
const modelMaan = eens(() => stappenVan(sierMaan()));
const modelDuim = eens(() => stappenVan(naaiDuim()));

describe("GP3, V85: de halve maan is te kiezen (niet meer grijs)", () => {
  it("V85: geen greep meer alleen met ?proef=1; de keuzes van de lade zonder weigering", () => {
    expect(GREPEN_PROEF).toEqual([]);
    const k = greepKeuzes(sier(), "0.0.0");
    expect(k.map((x) => [x.waarde, x.aan, !!x.weigering])).toEqual([["lusje", true, false], ["halveMaan", false, false], ["knop", false, false]]);
  });
});

describe("GP3: de halve maan in het front van de lade (Sieradendoos)", () => {
  it("GP3, V25, V105: het front heeft een eigen code LH1 (253 × 37,5) met de halve maan 20 × 10 op 116,5 en 27,5; de achterkant LV1 blijft (1 ×)", () => {
    const front = karton(rMaan(), "LH1")!;
    expect([front.lengte, front.breedte, front.aantal]).toEqual([253, 37.5, 1]);
    expect(front.uitsparingen).toEqual([{ x: 116.5, y: 27.5, l: 20, b: 10 }]);
    // de boog van D7: 19 punten, plus de vier hoeken van de plaat
    expect(front.vorm).toHaveLength(23);
    expect(karton(rMaan(), "LV1")!.aantal).toBe(1);
    expect(heeft("deel.modulair.LH#")).toBe(true);
  });
  it("GP1, LT1: geen lusje bij de halve maan (de lade is zonder lusje; geen band 'lusje')", () => {
    expect(rMaan().band?.some((b) => b.code === "lusje") ?? false).toBe(false);
    expect((rMaan().lades ?? []).find((l) => l.id === "0.0.0")?.zonderLusje).toBe(true);
  });
  it("GP3 (3D): het front is een prisma met de vorm van de plaat (23 punten), dwars op z; de omvattende doos is het hele front", () => {
    const b = rMaan().blokken.find((x) => x.code === "LH1")!;
    expect(b.prisma?.as).toBe(2);
    expect(b.prisma?.punten).toHaveLength(23);
    expect(r6(b.max[0] - b.min[0])).toBe(253);
    expect(r6(b.max[1] - b.min[1])).toBe(37.5);
    // het laagste punt van de boog: 10 onder de bovenrand
    const ys = b.prisma!.punten.map((p) => p[1]);
    const binnen = b.prisma!.punten.filter((p) => p[1] < b.max[1] - 1e-6 && p[1] > b.min[1] + 1e-6);
    expect(r6(Math.min(...binnen.map((p) => p[1])) - Math.min(...ys))).toBe(27.5);
  });
  it("GP3, BK1, BK4: het buitenvel van de lade is een strook; de boog in de bovenrand: 18 vouwlijnen, 17 sneden van het midden tot t van de boog, de omslag erboven valt weg", () => {
    const o = sierMaan();
    const vl = handleidingVlakken(o, rMaan()).find((v) => v.id === "lade.buiten")!;
    expect(vl.openingen).toEqual([{ wand: "voor", z0: 27.5, z1: 37.5, x0: 116.5, x1: 136.5, boog: { straal: 10 } }]);
    const u = uitslagenPerVlak(o, [vl], rMaan().blokken)[0]!;
    expect(u.opties.map((x) => x.methode)).toEqual(["strook"]);
    const strook = u.opties[0]!.delen.find((d) => d.naam === "strook")!.uitslag!;
    expect(strook.gatRanden).toHaveLength(18);
    const t = o.instellingen?.t ?? 2;
    const sneden = strook.naDrogenSnijden.filter((l) => r6(Math.hypot(l.naar.x - l.van.x, l.naar.y - l.van.y)) === r6(10 - t));
    expect(sneden).toHaveLength(17);
  });
  it("OP8, V48: in de stap karton: de halve maan uitsnijden uit LH1; de zin noemt het midden (126,5)", () => {
    const b = modelMaan().flatMap((s) => s.beelden).find((x) => x.soort === "snijden" && x.zin.sleutel.startsWith("beeld.uitsparing") && JSON.stringify(x.zin).includes("LH1"));
    expect(b).toBeDefined();
    // de waarden zijn al opgemaakt (komma, zoals in de zin)
    expect((b!.zin.waarden as Record<string, unknown>).x).toBe("126,5");
  });
  it("GP3, BK4: na het buitenvel van de lade: het papier in de halve maan insnijden en de flappen om de boog vouwen", () => {
    const st = modelMaan().find((s) => /^lade\.buiten/.test(s.id))!;
    const z = st.beelden.map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.boogInsnijden");
    expect(z).toContain("beeld.boogOmvouwen");
    expect(heeft("beeld.boogInsnijden") && heeft("beeld.boogOmvouwen")).toBe(true);
  });
  it("BC (fase 1): de Sieradendoos met de halve maan rekent zonder fouten (INV1–INV7)", () => {
    expect(handleidingStappen(sierMaan(), rMaan()).length).toBeGreaterThan(0);
  });
});

describe("V86: de straal van de halve maan en de duimuitsparing is vrij te geven", () => {
  it("V86: straal 12 geeft een uitsparing van 24 × 12 met het midden op 126,5; null geeft 10 terug", () => {
    const o = alsOntwerp(pasToe(sierMaan(), straal(12), "0.0.0"));
    expect((moduleOp(o, "0.0", 0)?.straal as Los | undefined)?.waarde).toBe(12);
    expect(karton(berekenTemplate(o), "LH1")!.uitsparingen).toEqual([{ x: 114.5, y: 25.5, l: 24, b: 12 }]);
    const terug = alsOntwerp(pasToe(o, straal(null), "0.0.0"));
    expect(moduleOp(terug, "0.0", 0)?.straal).toBeUndefined();
  });
  it("V86, OP3: een straal die niet in het front past (hoger dan de plaat) weigert; zonder halve maan of duimuitsparing weigert de straal ook", () => {
    weigert(sierMaan(), straal(40), "0.0.0", "straalPast");
    weigert(sier(), straal(12), "0.0.0", "geenUitsparing");
  });
  it("MT16: de straal en de duimuitsparing blijven bewaard", () => {
    const o = alsOntwerp(pasToe(sierMaan(), straal(12), "0.0.0"));
    const heen = (x: Ontwerp): Ontwerp => {
      const uit = leesOntwerp(schrijfOntwerp(x));
      if (!uit.ok) throw new Error("het bestand is niet te lezen");
      return uit.ontwerp;
    };
    expect(heen(o).modulair).toEqual(o.modulair);
    expect(heen(naaiDuim()).modulair).toEqual(naaiDuim().modulair);
  });
});

describe("GP1, GP3, GP5: de duimuitsparing in de korte wanden van een losse bak (Naaidoos)", () => {
  it("GP1, MU19: de losse bak heeft een greep: lussen (standaard) · duimuitsparing · geen", () => {
    expect(greepCel(naai(), ["0.0.1"])).toBe("0.0.1");
    expect(greepKeuzes(naai(), "0.0.1").map((x) => [x.waarde, x.aan])).toEqual([["lussen", true], ["duim", false], ["geen", false]]);
  });
  it("GP5: het gereedschap Greep wisselt lussen → duim → geen → lussen", () => {
    let o = naai();
    const gezien: string[] = [];
    for (let i = 0; i < 3; i++) {
      o = alsOntwerp(pasToe(o, volgendeGreep(o, "0.0.1")!, "0.0.1"));
      const b = moduleOp(o, "0.0", 1)!;
      gezien.push(b.duim ? "duim" : b.lussen ? "lussen" : "geen");
    }
    expect(gezien).toEqual(["duim", "geen", "lussen"]);
  });
  it("GP3: de korte wanden MB1 (116 × 50,5, 2 ×) krijgen de duimuitsparing 20 × 10 met het midden op 58; geen lussen", () => {
    const b = moduleOp(naaiDuim(), "0.0", 1)!;
    expect([b.duim, b.lussen]).toEqual([true, false]);
    const w = karton(rDuim(), "MB1")!;
    expect([w.lengte, w.breedte, w.aantal]).toEqual([116, 50.5, 2]);
    expect(w.uitsparingen).toEqual([{ x: 48, y: 40.5, l: 20, b: 10 }]);
    expect(karton(rDuim(), "MC1")!.uitsparingen).toBeUndefined();
    expect(rDuim().band?.some((x) => x.code === "lus") ?? false).toBe(false);
    for (const id of ["MB1a", "MB1b"]) expect(rDuim().blokken.find((x) => x.id === id)?.prisma?.punten).toHaveLength(23);
  });
  it("GP3, BK1: het buitenvel van de losse bak is een strook met de boog in de twee korte wanden; daarna het papier insnijden", () => {
    const o = naaiDuim();
    const vl = handleidingVlakken(o, rDuim()).find((v) => v.id === "losseBak.buiten")!;
    expect(vl.openingen?.map((x) => [x.wand, x.x0, x.z0, x.boog?.straal])).toEqual([["achter", 48, 40.5, 10], ["voor", 48, 40.5, 10]]);
    const z = modelDuim().find((s) => /^losseBak\.buiten/.test(s.id))!.beelden.map((b) => b.zin.sleutel);
    expect(z).toContain("beeld.boogInsnijden");
  });
  it("GP3, BK1, BR7e: de strook met de boog bekleedt alle vier wanden zoals een strook zonder boog; de omslagen noemen geen opening (een boog heeft geen omslag)", () => {
    const z = modelDuim().find((s) => /^losseBak\.buiten/.test(s.id))!.beelden.map((b) => b.zin.sleutel);
    // V717 (0.9.7, stap C1; O-096-53, V673): onder de bodem en om de hoeken heet zo (was: twee keer "vouw omhoog", dan "om de hoek")
    // PH-095-1 (stap C2; V794): elke wand een eigen beeld (was: "bandOmHoeken" voor twee of drie wanden tegelijk)
    expect(z.slice(0, 8)).toEqual(["beeld.velNaast", "beeld.bandBegin", "beeld.overlap", "beeld.bandOmHoek", "beeld.bandOmHoek", "beeld.bandOmHoekAnder", "beeld.omslagOnder", "beeld.omslagBoven"]);
    expect(z.filter((x) => /Opening/.test(x))).toEqual([]);
    expect(z.slice(-2)).toEqual(["beeld.boogInsnijden", "beeld.boogOmvouwen"]);
  });
  it("BT13 (blinde lezer K): het papier in de boog draagt de code van de strook (het eerste vel), niet die van de bodem", () => {
    const st = modelDuim().find((s) => /^losseBak\.buiten/.test(s.id))!;
    const strook = st.beelden[0]!.zin.waarden?.code;
    const boog = st.beelden.filter((b) => /^beeld\.boog/.test(b.zin.sleutel));
    expect(boog.map((b) => b.actieNaam?.code)).toEqual([strook, strook]);
  });
});
