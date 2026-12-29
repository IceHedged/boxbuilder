// H27.31, ZN1–ZN4 (V567 deel 5, V568; versie 0.9.6): vervolg van tests/h27-096-zwenk-inhoud.test.ts (stap F, RS3: in
// tweeën, elk bestand onder 5 s).
import { describe, expect, it } from "vitest";
import { kb5, kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { legeRuimte } from "../src/boxbuilder/kern/modulair/boom";
import { bewaarAlsModule, plaatsModule } from "../src/boxbuilder/kern/modulair/eigen-module";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { ladeFase, onderDek } from "../src/boxbuilder/kern/modulair/romp-plaats";
import { ZWENK_LINKS, ZWENK_RECHTS } from "../src/boxbuilder/kern/modulair/rompen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import { zwenkFouten } from "../src/boxbuilder/vormen/zwenk/regels";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Ladebeweging } from "../src/boxbuilder/kern/ruimte";
import { aantalFasen } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { type Stap, isW, doe, code, ZD, L, R, type K, dek, lade, deur, knop, plateau, vak, hb, uitBestand, meldingen, teksten } from "./helpers/zwenk-inhoud";

describe("(5) RP3 (a), EG2 (V567): wat onder een dek ligt dat beweegt, komt een fase later", () => {
  it("`onderDek`: een plateau, een inzet of een losse bak in een cel met een klep, een dekseltje, een schuifdeksel of een valse bodem", () => {
    const l = (id: string, naBak?: string): Ladebeweging => ({ id, blokken: [], richting: [0, 1, 0], afstand: 10, ...(naBak ? { naBak } : {}) });
    const r = { scharnieren: [{ id: "klep.0.0.0", blokken: [], punt: [0, 0, 0] as [number, number, number], as: [1, 0, 0] as [number, number, number], hoek: 1, volgorde: 1 }], lades: [l("plateau.0.0.0"), l("plateau.0.1.0"), l("dekseltje.0.2.0"), l("inzet.0.2.0"), l("schuif.1.0.0"), l("bak.1.0.0"), l("1.0.0/0.0.0", "bak.1.0.0"), l("vals.1.1.0"), l("plateau.1.1.0"), l("0.3.0")] };
    const later = onderDek(r);
    // V568: de uitkomst is het aantal fasen later per beweging; ook de lade IN de losse bak onder het schuifdeksel staat
    // erin (zij ligt in de ruimte onder dat dek; vóór V568 kwam zij via `naBak` op dezelfde fase 4 uit)
    expect([...later].sort()).toEqual([["1.0.0/0.0.0", 1], ["bak.1.0.0", 1], ["inzet.0.2.0", 1], ["plateau.0.0.0", 1], ["plateau.1.1.0", 1]]);
    // fase 2: het dek en wat vrij ligt; onder een dek fase 3; een lade in een losse bak fase 3, onder een dek fase 4
    expect(r.lades.map((x) => ladeFase(x, 2, later))).toEqual([3, 2, 2, 3, 2, 3, 4, 2, 3, 2]);
    expect(onderDek({})).toEqual(new Map());
  });

  it("een klep met een plateau eronder op een zwenkbak (als module geplaatst): de klep fase 2, het plateau fase 3; KB5 en de invarianten zijn schoon", () => {
    const bron = doe(voorbeeld("leeg"), [dek("klep", "0.0.0"), plateau("0.0.0")]);
    const m = bewaarAlsModule(bron, "0.0.0", "Klep met plateau");
    if (isW(m)) throw new Error("weigering");
    const o = plaatsModule(ZD, m.module, L);
    expect(isW(o)).toBe(false);
    if (isW(o)) return;
    const r = berekenTemplate(o);
    expect(r.scharnieren!.find((s) => s.id === `${ZWENK_LINKS}~klep.0.0.0`)!.fase).toBe(2);
    expect(r.lades!.find((x) => x.id === `${ZWENK_LINKS}~plateau.0.0.0`)!.fase).toBe(3);
    expect(aantalFasen(r)).toBe(3);
    expect(kb5Van(r)).toEqual([]);
    expect(invarianten(r)).toEqual([]);
  });

  it("rood: met het plateau in dezelfde fase als de klep (zoals vóór dit besluit) stoot het plateau tegen de dichte klep", () => {
    const r = berekenTemplate(doe(ZD, [dek("klep", L, "achter"), plateau(L)]));
    const samen = { ...r, lades: r.lades!.map((x) => ({ ...x, fase: 2 })) };
    const fout = kb5Van(samen)!;
    expect(fout.length).toBeGreaterThan(0);
    expect(fout.every((f) => f.a === "zwenkLinks~KL1a" && f.b.startsWith("zwenkLinks~plateau."))).toBe(true);
  });

  it("in de toren en de ladetoren geldt hetzelfde: een klep met een plateau eronder botst niet (BT-e, de bovenste bak; een romp van de ladetoren)", () => {
    const toren = berekenTemplate(doe(voorbeeldRomp("torenDeksel"), [dek("klep", "laag2~0.0.0", "voor"), plateau("laag2~0.0.0")]));
    expect([toren.scharnieren!.find((s) => s.id === "laag2~klep.0.0.0")!.fase, toren.lades!.find((x) => x.id === "laag2~plateau.0.0.0")!.fase]).toEqual([3, 4]);
    expect(kb5Van(toren)).toEqual([]);
    // een ladetoren met lege rompen (uit een bestand): de klep fase 2, het plateau fase 3
    const LT = voorbeeldRomp("ladetoren");
    const leeg: Ontwerp = { ...LT, modulair: { basis: "ladetoren", ruimte: legeRuimte() } };
    const lt = berekenTemplate(doe(leeg, [dek("klep", "0.0.0", "achter"), plateau("0.0.0")]));
    expect([lt.scharnieren!.find((s) => s.id === "klep.0.0.0")!.fase, lt.lades!.find((x) => x.id === "plateau.0.0.0")!.fase]).toEqual([2, 3]);
    expect(kb5Van(lt)).toEqual([]);
  });

  it("G22: een oud ontwerp heeft geen fasen: een klep met een plateau eronder in de basis bak verandert niet", () => {
    const r = berekenTemplate(doe(voorbeeld("leeg"), [dek("klep", "0.0.0"), plateau("0.0.0")]));
    expect((r.lades ?? []).every((x) => x.fase === undefined)).toBe(true);
    expect(kb5Van(r)).toBeNull();
  });

  it("een module uit een oude doos in de doos van de zwenkniveaus: de regels van de zwenkniveaus weigeren haar zoals het gereedschap", () => {
    const klep = bewaarAlsModule(voorbeeld("luikjes"), "0.0.0", "Klep");
    if (isW(klep)) throw new Error("weigering");
    const w = plaatsModule(ZD, klep.module, "0.0.0");
    expect(isW(w) && w.reden).toBe("weiger.zwenkRand.reden");
    // op een zwenkbak mag zij, en zij botst niet
    const o = plaatsModule(ZD, klep.module, R);
    expect(isW(o)).toBe(false);
    if (!isW(o)) expect(invarianten(berekenTemplate(o))).toEqual([]);
  });
});

// V568 (voorlopig; herstel na de tweede controle): een willekeurige lus over ketens van gereedschappen (3200 ontwerpen)
// vond vier ketens die het gereedschap aanvaardde terwijl INV5 rood was. Elk is nagerekend met KB5 en gedicht.
describe("V568: herstel na de tweede controle van de zwenkniveaus", () => {
  const BIN = `${L}/0.0.0`;
  const bak: Stap = [{ soort: "bak" }, L];
  const kb5Tekst = (o: Ontwerp) => (kb5Van(berekenTemplate(o)) ?? []).map((b) => `${b.deel}: ${b.a} en ${b.b}`);

  it("de twee nieuwe weigeringen hebben een reden, een remedie en een melding voor een bestand, in nl en en", () => {
    for (const t of teksten) {
      for (const c of ["zwenkDeurBoven", "zwenkKnop"]) {
        expect(t[`weiger.${c}.reden`], c).toBeTruthy();
        expect(t[`weiger.${c}.remedie`], c).toBeTruthy();
        expect(t[`melding.zwenk-${c}`], c).toBeTruthy();
      }
    }
    expect([nl["weiger.zwenkDeurBoven.reden"], nl["weiger.zwenkDeurBoven.remedie"]]).toEqual(["Het deurtje draait omhoog tegen de open zwenkbak.", "Kies een scharnier links, rechts of onder."]);
    expect([nl["weiger.zwenkKnop.reden"], nl["weiger.zwenkKnop.remedie"]]).toEqual(["De knop steekt in de zwenkbak die op de doos ligt.", "Kies een lipje of een duimuitsparing."]);
  });

  it("RP3 (a): `onderDek` telt per dek erboven één fase voor elke beweging in de ruimte van de cel: een klep, een dekseltje, een deurtje, een lade", () => {
    const l = (id: string): Ladebeweging => ({ id, blokken: [], richting: [0, 1, 0], afstand: 10 });
    const sch = (id: string) => ({ id, blokken: [], punt: [0, 0, 0] as [number, number, number], as: [1, 0, 0] as [number, number, number], hoek: 1, volgorde: 1 });
    const r = { scharnieren: [sch("klep.0.0.0/0.0.0"), sch("deurtje.0.0.0/0.1.0"), sch("klep.0.1.0"), sch("deurtje.0.1.0")], lades: [l("dekseltje.0.0.0"), l("dekseltje.0.0.0/0.0.0/0.0.0"), l("plateau.0.0.0/0.0.0"), l("0.0.0/0.2.0"), l("plateau.0.1.0"), l("0.2.0")] };
    // onder het dekseltje van 0.0.0: de klep en het deurtje in de bak (1); onder die klep: het plateau (1 + 1) en een
    // dekseltje nog een ruimte dieper (2); naast een klep in dezelfde cel: het plateau (1), het deurtje in de wand niet
    expect(Object.fromEntries(onderDek(r))).toEqual({ "klep.0.0.0/0.0.0": 1, "deurtje.0.0.0/0.1.0": 1, "dekseltje.0.0.0/0.0.0/0.0.0": 2, "plateau.0.0.0/0.0.0": 2, "0.0.0/0.2.0": 1, "plateau.0.1.0": 1 });
  });

  it("een klep in een losse bak onder een dekseltje op een zwenkbak: het dekseltje fase 2, de klep fase 3; het dekseltje is daarna weg (MR29); KB5 is schoon", () => {
    const o = doe(ZD, [bak, dek("los", L), dek("klep", BIN, "voor")]);
    const r = berekenTemplate(o);
    expect(r.lades!.find((x) => x.id === `${ZWENK_LINKS}~dekseltje.0.0.0`)!.fase).toBe(2);
    expect(r.scharnieren!.find((x) => x.id === `${ZWENK_LINKS}~klep.0.0.0/0.0.0`)!.fase).toBe(3);
    expect(aantalFasen(r)).toBe(3);
    expect(kb5Van(r)).toEqual([]);
    // rood, deel 1: zonder "weg" (het dekseltje blijft boven de bak hangen) raakt de klep het dekseltje
    const hangt = kb5(r).map((b) => `${b.deel}: ${b.a} en ${b.b}`);
    expect(hangt).toContain(`fase 3: ${ZWENK_LINKS}~DS1a en ${ZWENK_LINKS}~KL1a`);
    // rood, deel 2: met de klep in dezelfde fase als het dekseltje (zoals vóór dit besluit) stoot zij tegen het dichte dekseltje
    const samen = { ...r, scharnieren: r.scharnieren!.map((x) => (x.id === `${ZWENK_LINKS}~klep.0.0.0/0.0.0` ? { ...x, fase: 2 } : x)) };
    expect((kb5Van(samen) ?? []).map((b) => `${b.a} en ${b.b}`)).toContain(`${ZWENK_LINKS}~DS1a en ${ZWENK_LINKS}~KL1a`);
  });

  it("een klep of een dekseltje in een losse bak onder een klep, een dekseltje of een schuifdeksel: de invarianten zijn schoon", () => {
    for (const [buiten, binnen] of [[dek("klep", L, "links"), dek("klep", BIN, "achter", "knop")], [dek("los", L, undefined, "knop"), dek("los", BIN, undefined, "knop")], [dek("schuif", L, "links"), dek("klep", BIN, "achter", "knop")]] as [Stap, Stap][]) {
      const o = doe(ZD, [bak, buiten, binnen]);
      expect(invarianten(berekenTemplate(o)), JSON.stringify([buiten[0], binnen[0]])).toEqual([]);
    }
  });

  it("`zwenkDeurBoven`: een deurtje in de linker- of de rechterwand van de doos met het scharnier boven wordt geweigerd; links, rechts en onder mogen; op een zwenkbak mag boven", () => {
    const deurMet = (pad: string, kant: K, scharnier: string): Stap => [{ soort: "deur", kant, scharnier } as Gereedschap, pad];
    for (const k of ["links", "rechts"] as const) {
      const w = pasToe(ZD, { soort: "deur", kant: k, scharnier: "boven" }, "0.0.0") as Weigering;
      expect([w.reden, w.remedie, w.waarden], k).toEqual(["weiger.zwenkDeurBoven.reden", "weiger.zwenkDeurBoven.remedie", { kant: k }]);
      for (const sch of ["links", "rechts", "onder"]) expect(code(ZD, [deurMet("0.0.0", k, sch)]), `${k} ${sch}`).toBe("");
    }
    // de buitenwand van een zwenkbak: het deurtje draait daar vrij omhoog
    const o = doe(ZD, [deurMet(L, "links", "boven")]);
    expect(zwenkFouten(o)).toEqual([]);
    expect(invarianten(berekenTemplate(o))).toEqual([]);
  });

  it("rood, uit een bestand: het deurtje met het scharnier boven wordt gebouwd en gemeld, en KB5 ziet het tegen de bodem van de open bak draaien", () => {
    const o = uitBestand("bak", [[{ soort: "deur", kant: "links", scharnier: "boven" } as Gereedschap, "0.0.0"]]);
    expect(zwenkFouten(o)).toEqual([{ code: "zwenkDeurBoven", pad: "0.0.0", waarden: { kant: "links" } }]);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkDeurBoven", waarden: { kant: "links" } }]);
    expect(kb5Tekst(o)).toContain(`fase 2: DE1a en ${ZWENK_LINKS}~A`);
    // een andere wijziging gaat door (MR22)
    expect(isW(pasToe(o, { soort: "zwenk", hb: 45 }, ""))).toBe(false);
  });

  it("`zwenkKnop`: een knop op een schuifdeksel bovenaan in de doos wordt geweigerd; een lipje en een duimuitsparing mogen en zijn schoon", () => {
    const w = pasToe(ZD, { soort: "dek", dek: { soort: "schuif", kant: "links", greep: "knop" } }, "0.0.0") as Weigering;
    expect([w.reden, w.remedie]).toEqual(["weiger.zwenkKnop.reden", "weiger.zwenkKnop.remedie"]);
    expect(code(ZD, [dek("schuif", "0.0.0", "rechts"), knop("0.0.0")])).toBe("zwenkKnop");
    for (const greep of ["lipje", "duim"]) {
      const o = doe(ZD, [dek("schuif", "0.0.0", "links"), [{ soort: "greep", greep }, "0.0.0"]]);
      expect(invarianten(berekenTemplate(o)), greep).toEqual([]);
    }
    // op een zwenkbak ligt niets boven het schuifdeksel: daar mag de knop
    expect(code(ZD, [dek("schuif", L, "links"), knop(L)])).toBe("");
  });

  it("rood, uit een bestand: de knop op het schuifdeksel van de doos zit in de dichte stand in de bodem van de bak", () => {
    const o = uitBestand("bak", [dek("schuif", "0.0.0", "links"), knop("0.0.0")]);
    expect(zwenkFouten(o)).toEqual([{ code: "zwenkKnop", pad: "0.0.0", waarden: {} }]);
    expect(meldingen(o)).toEqual([{ code: "zwenk-zwenkKnop", waarden: {} }]);
    expect(kb5Tekst(o)).toContain(`dicht: knop.SH1a en ${ZWENK_LINKS}~A`);
  });

  it("`zwenkRand` geldt ook voor een valse bodem in een vak van de doos tegen de linker- of de rechterwand, op elk niveau; in het middelste vak mag zij", () => {
    const niveau = (pad: string): Stap => [{ soort: "niveau" }, pad];
    const vals = (pad: string): Stap => [{ soort: "dek", dek: { soort: "vals" } } as Gereedschap, pad];
    expect(code(ZD, [niveau("0.0.0"), vals("0.0.0")])).toBe("zwenkRand");
    const drie = doe(ZD, [vak(), vak()]);
    for (const pad of ["0.0.0", "0.2.0"]) expect(code(drie, [niveau(pad), vals(pad)]), pad).toBe("zwenkRand");
    const midden = doe(drie, [niveau("0.1.0"), vals("0.1.0")]);
    expect(zwenkFouten(midden)).toEqual([]);
    expect(invarianten(berekenTemplate(midden))).toEqual([]);
    // rood, uit een bestand: de valse bodem gaat omhoog tegen de wand van de open bak
    const o = uitBestand("bak", [niveau("0.0.0"), vals("0.0.0")]);
    expect(zwenkFouten(o).map((f) => [f.code, f.pad])).toEqual([["zwenkRand", "0.0.0"]]);
    expect(kb5Tekst(o)).toEqual([`fase 2: VB1a en ${ZWENK_LINKS}~C2`, `fase 2: VB1a en ${ZWENK_RECHTS}~C1`]);
  });
});
