// 27.35, besluiten: FA25, FA26, FA29, FA30.
// 27.35 HB3, HB6, HB8, HB9, SA1–SA5, FA25, FA26, BO17 (0.9.12, fase F): de stappen van de kap en van een trap onder een kap, zoals de
// bouwer van doos 1 ze leest: de volgorde, de uitleg, de maten in de zinnen en de notities. De beelden: opbouw-handleiding.zwaar.test.ts.
import { describe, expect, it } from "vitest";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { HANDVAT_OP_KAP, KAP_SCHARNIEREN } from "../../../src/boxbuilder/vormen/zwenk/bouwplan";
import { stapNodig } from "../../../src/boxbuilder/vormen/zwenk/boorstap";
import { beweegstappen } from "../../../src/boxbuilder/vormen/zwenk/handleiding-beweging";
import { beenOpStrip, HANDVAT_LINNEN, isKaphelft, isTrapBinnen, kapStappen, nokVanBinnen, SAMEN_KAP, voorBinnenpapier } from "../../../src/boxbuilder/vormen/zwenk/kapstappen";
import { rompNotities } from "../../../src/boxbuilder/vormen/zwenk/rompnotities";
import { doos1, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

type Opbouw = NonNullable<NonNullable<NonNullable<Ontwerp["modulair"]>["zwenk"]>["opbouw"]>;
const maak = (doe?: (ob: Opbouw) => void, o0 = doos1()) => { const o = structuredClone(o0); doe?.(o.modulair!.zwenk!.opbouw!); const v = vulBekleding(o); const r = berekenTemplate(v); return { o: v, r, stappen: handleidingStappen(v, r) }; };
const D = maak();
const TRAP = D.r.modulair!.zwenk!.trappen![0]!;
const ids = (x: typeof D) => x.stappen.map((s) => s.id);
const stap = (x: typeof D, id: string) => x.stappen.find((s) => s.id === id)!;
const plek = (id: string) => { const i = ids(D).indexOf(id); expect(i, id).toBeGreaterThanOrEqual(0); return i; };
const oplopend = (...lijst: string[]) => { const i = lijst.map(plek); expect(i).toEqual([...i].sort((a, b) => a - b)); };

describe("HB3, HB6: de volgorde van de kap", () => {
  it("de namen van de samenvoegingen zijn die van het bouwplan", () => expect(SAMEN_KAP).toEqual({ scharnier: KAP_SCHARNIEREN, handvat: HANDVAT_OP_KAP }));
  it("geen fout in de dekking, de volgorde en de herhaling", () => expect([...dekking(D.o, D.r, D.stappen), ...volgordeFouten(D.o, D.r, D.stappen), ...gvFouten(D.o, D.r, D.stappen)]).toEqual([]));
  it("beide helften bouwen, het linnen op hun kale karton, buiten, de sluiting, binnen, dan op de doos", () => {
    oplopend("r4.skelet", "r5.skelet", "kapLinnen", "r4.buiten:kapVoor.buiten", "r5.buiten:kapAchter.buiten", "beugel.skelet", "beugel.buiten:kap.beugel", "samen.handvatOpKap", "r5.sluiting", "r4.binnen:kapVoor.binnen", "r5.binnen:kapAchter.binnen", "samen.kapScharnier");
  });
  it("FA29: de kap na de trap (HB3), met het handvat er al op; als laatste de beweging (HB8)", () => {
    oplopend("samen.bakjesOpStrips.r3", "samen.kapScharnier", "beweging", "klaar");
  });
  it("de stroken linnen staan bij de stap waarin zij op de kap komen, niet nog eens bij de doos", () => {
    expect(stap(D, "kapLinnen")).toMatchObject({ vlak: "scharnier", soort: "greep" });
    expect(stap(D, "kapLinnen").scharnieren).toHaveLength(2);
    expect(stap(D, "samen.kapScharnier").scharnieren).toEqual([]);
    expect(stap(D, "samen.kapScharnier").vlak).toBeUndefined();
  });
  it("een losse helft ligt bij het binnen bekleden op haar dak (opKop); de doos en de bakjes niet", () => {
    for (const id of ["r4.binnen:kapVoor.binnen", "r5.binnen:kapAchter.binnen"]) expect(stap(D, id).aanzicht).toMatchObject({ omgedraaid: true, stand: {} });
    expect([isKaphelft(D.r, "r4"), isKaphelft(D.r, "r1"), isKaphelft(D.r, "bak"), isKaphelft(D.r, undefined)]).toEqual([true, false, false, false]);
  });
  it("zonder kap verandert er niets", () => { const uit = [{ id: "x" }] as never[]; kapStappen(maak(undefined, proefstukTrap()).r, uit); expect(uit).toEqual([{ id: "x" }]); });
});

describe("SA1, SA4, SA5, FA26: de uitleg", () => {
  it("SA1: de uitleg van het bouwen noemt de platen van deze kap", () => {
    for (const [id, romp] of [["r4.skelet", "r4"], ["r5.skelet", "r5"]] as const) {
      const code = (v: string) => D.r.blokken.find((b) => b.id === `${romp}~${v}`)!.code;
      expect(stap(D, id).uitleg).toEqual({ sleutel: "huitleg.kapBouwen", waarden: { wand: code("SZ"), dak: code("SD"), kop: code("SV1") } });
    }
  });
  it("SA4: pen en lus: het binnenpapier dekt de uiteinden van de lus; met een lint is er geen stap met een sluiting", () => {
    expect(stap(D, "r5.sluiting")).toMatchObject({ kop: { sleutel: "hkop.kapSluiting" }, uitleg: { sleutel: "huitleg.kapSluiting" } });
    expect(stap(D, "r4.binnen:kapVoor.binnen").uitleg.sleutel).toBe("huitleg.kapBinnenSluiting");
    const lint = maak((ob) => { ob.kap = { sluiting: "lint", handvat: true }; });
    expect(lint.stappen.some((s) => s.sluiting)).toBe(false);
    expect(stap(lint, "r4.binnen:kapVoor.binnen").uitleg.sleutel).toBe("huitleg.kapBinnen");
    expect(stapNodig(lint.r, stap(lint, "samen.handvatOpKap"))!.notities!.map((t) => t.sleutel)).toEqual(["nodig.kapHandvatLinnen", "nodig.kapTillenLint"]);
  });
  it("FA26: het handvat hangt aan twee stroken linnen; geen splitpen in die stap", () => {
    const s = stap(D, "samen.handvatOpKap");
    expect(stapNodig(D.r, s)!.notities).toEqual([{ sleutel: "nodig.kapHandvatLinnen", waarden: { b: "15", l: "40" } }, { sleutel: "nodig.kapTillen" }]);
    expect(HANDVAT_LINNEN).toEqual({ breedte: 15, lijm: 20, snede: 16, spleet: 1 });
    expect(s).toMatchObject({ vlak: "scharnier.handvat", scharnieren: ["r5.handvat.linnen.1", "r5.handvat.linnen.2"] });
    expect(stap(D, "kapLinnen").nieuw.some((id) => id.includes("handvat"))).toBe(false);
    // de sneden bij de naad; bij het binnen bekleden ligt het handvat onder het dak; de voorste helft en een kap zonder handvat: niets
    expect(stapNodig(D.r, stap(D, "r5.skelet"))!.notities).toContainEqual({ sleutel: "nodig.kapSneden", waarden: { dak: "SDZKR", m: "10" } });
    expect(stapNodig(D.r, stap(D, "r5.binnen:kapAchter.binnen"))!.notities).toContainEqual({ sleutel: "nodig.kapHandvatOnder", waarden: { n: "2" } });
    const zonder = maak((ob) => { delete ob.kap!.handvat; });
    for (const [x, id] of [[D, "r4.skelet"], [D, "r4.binnen:kapVoor.binnen"], [zonder, "r5.skelet"], [zonder, "r5.binnen:kapAchter.binnen"]] as const) expect((stapNodig(x.r, stap(x, id))?.notities ?? []).map((t) => t.sleutel).filter((k) => /kapSneden|kapHandvat/.test(k))).toEqual([]);
    for (const t of [nl, en] as Record<string, string>[]) expect(t["samen.handvatOpKap.uitleg"]).not.toMatch(/splitpen|split pin/);
  });
  it("SA1, SA2: de halve kopwand is bijna vierkant: de notitie zegt welke maat rechtop staat", () => {
    for (const id of ["r4.skelet", "r5.skelet"]) expect(stapNodig(D.r, stap(D, id))!.notities![0]).toEqual({ sleutel: "nodig.kapKopwand", waarden: { code: "SVZK", h: "93", d: "89,5" } });
    expect(D.r.karton.find((k) => k.code === "SVZK")).toMatchObject({ lengte: 89.5, breedte: 93 });
  });
  it("SA4: de lus zit alleen op kap voor: alleen daar dekt het binnenpapier haar uiteinden", () => {
    expect(D.r.sluiting).toMatchObject({ lusOp: "r4~SD", penAan: "r5~SD" });
    expect(stap(D, "r5.binnen:kapAchter.binnen").uitleg.sleutel).toBe("huitleg.kapBinnen");
  });
  it("BV4, SA4, FA29: wat al op het dak zit, krijgt een steun bij het binnen bekleden: restkarton naast de lus en het handvat, de pennen vrij", () => {
    const wat = (x: typeof D, id: string) => (stapNodig(x.r, stap(x, id))?.notities ?? []).map((t) => t.sleutel);
    const [voor, achter] = ["r4.binnen:kapVoor.binnen", "r5.binnen:kapAchter.binnen"] as const;
    expect(stapNodig(D.r, stap(D, voor))!.notities).toEqual([{ sleutel: "nodig.kapLusOnder", waarden: { h: "4", n: "2" } }]);
    expect(wat(D, achter)).toEqual(["nodig.kapHandvatOnder", "nodig.kapPenVrij"]);
    const kaal = maak((ob) => { ob.kap = {}; });
    expect([wat(kaal, voor), wat(kaal, achter)]).toEqual([["nodig.kapLusOnder"], ["nodig.kapPenVrij"]]);
    const lint = maak((ob) => { ob.kap = { sluiting: "lint", handvat: true }; });
    expect([wat(lint, voor), wat(lint, achter)]).toEqual([[], ["nodig.kapHandvatOnder"]]);
  });
  it("BR1, K8: de notitie zegt dat de vellen van de kopwanden spiegelbeelden zijn", () => {
    for (const id of ["r4.buiten:kapVoor.buiten", "r5.buiten:kapAchter.buiten"]) expect(stapNodig(D.r, stap(D, id))!.notities).toEqual([{ sleutel: "nodig.kapSpiegel" }]);
  });
  it("HB9: elke plaat van de kap heeft een naam in de stuklijst", () => {
    for (const k of D.r.karton.filter((x) => /^S[ZDV]ZK/.test(x.code))) expect((nl as Record<string, string>)[k.naam!], k.code).toBeTruthy();
  });
  it("KA3: klaar: de kap en de trap open; zonder stopnok met een steun", () => {
    expect(stap(D, "klaar").uitleg.sleutel).toBe("huitleg.klaarKapTrap");
    expect(stap(maak((ob) => { (ob.armstellen!.a1 as { nok?: boolean }).nok = false; }), "klaar").uitleg.sleutel).toBe("huitleg.klaarKapTrapZonderNok");
  });
});

describe("FA25, HB5, HB7: een trap onder een kap zit binnen in de doos", () => {
  it("de doos is eerst helemaal af, ook binnen; dan de stopnokken, dan de strips, dan de bakjes", () => {
    oplopend("bak~bak.buiten:bak.buiten", "bak~bak.binnen:bak.binnen", "samen.nokOpWand", "samen.stripsOpRomp", "samen.bakjesOpStrips.r1");
  });
  it("zonder kap blijft de volgorde: eerst de strips, dan het binnenpapier over de benen", () => {
    const p = ids(maak(undefined, proefstukTrap()));
    expect(p.indexOf("samen.stripsOpRomp")).toBeLessThan(p.indexOf("bak~bak.binnen:bak.binnen"));
  });
  it("BO5: het been gaat door de wand (2,4), de vulring (2,7) en de strip (4,4): van 15 blijft 5,5 plat op de strip", () => {
    expect(isTrapBinnen(TRAP) && beenOpStrip(D.r, TRAP)).toBe(5.5);
    expect(5.5).toBeLessThan(TRAP.strip.breedte / 2);
  });
  it("AT4: de stopnok binnen gemeten: tegen de korte wand, 10,5 van het eerste gat", () => {
    expect(nokVanBinnen(D.r, TRAP)).toBeCloseTo(0.2, 2);
    expect(stap(D, "samen.nokOpWand").uitleg).toMatchObject({ sleutel: "samen.kapNok.uitleg", sleutels: { ouder: "lid.zwenkDoos" }, waarden: { gat: "10,5" } });
  });
  it("BO17: bij boren eerst de gaten open vóór het binnenpapier, dan van buiten naar binnen; bij prikken zijn zij al open", () => {
    expect(voorBinnenpapier(D.r, "bak")).toEqual([{ sleutel: "zwenk.notitie.kapGatenEerst", waarden: { n: "4" } }]);
    expect(voorBinnenpapier(D.r, "r1")).toEqual([]);
    expect(stap(D, "samen.stripsOpRomp").uitleg.sleutel).toBe("samen.kapStrips.uitlegBoren");
    const o = doos1();
    delete o.modulair!.zwenk!.gaten;
    const prik = maak(undefined, o);
    expect(voorBinnenpapier(prik.r, "bak")).toEqual([]);
    expect(stap(prik, "samen.stripsOpRomp").uitleg.sleutel).toBe("samen.kapStrips.uitleg");
  });
  it("de vulringen: 4 plaatjes bij het snijden en 4 ringen bij de strips", () => {
    expect(stapNodig(D.r, stap(D, "karton"))!.notities).toContainEqual({ sleutel: "nodig.kapVulringSnijden", waarden: { n: "4", b: "15", d: "3" } });
    expect(stapNodig(D.r, stap(D, "samen.stripsOpRomp"))!.notities![0]).toEqual({ sleutel: "nodig.kapVulring", waarden: { n: "4", lagen: "1", b: "15", d: "3" } });
  });
  it("ZO8: het restkarton gaat weg bij bakje 2, vóór de trap zakt", () => {
    const wat = (n: number) => stapNodig(D.r, stap(D, `samen.bakjesOpStrips.r${n}`))!.notities!.map((t) => t.sleutel).filter((k) => k.startsWith("nodig.kapSteun"));
    expect([1, 2, 3].map(wat)).toEqual([["nodig.kapSteun"], ["nodig.kapSteunWeg"], []]);
  });
  it("het eerste bakje is smaller dan de doos: het rust op restkarton; het tweede op het eerste", () => {
    const deel = (id: string) => D.r.modulair!.rompDelen!.find((d) => d.romp === id)!;
    const binnen = { soort: "bekleed", fase: 6, onderdeel: "bak" } as const;
    expect([1, 2, 3].map((n) => stap(D, `samen.bakjesOpStrips.r${n}`).uitleg.sleutel)).toEqual(["samen.kapBakje.uitlegBoren", "samen.bakjesOpStrips.uitlegBoren", "samen.bakjesOpStrips.uitlegBoren"]);
    expect(["r1", "r2"].map((n) => rompNotities(D.r, deel(n), binnen, true)[0]!.sleutel)).toEqual(["zwenk.notitie.bakjeKap", "zwenk.notitie.bakje"]);
  });
});

describe("HB8, VG1: de beweging", () => {
  it("FA29: eerst het handvat op de dichte kap, dan de kap, dan de trap", () => {
    expect(beweegstappen(D.r).map((s) => [s.soort, s.laag])).toEqual([["Handvat", undefined], ["Kap", undefined], ["Zwenk", 1]]);
  });
});
