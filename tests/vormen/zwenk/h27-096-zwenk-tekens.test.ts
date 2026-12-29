// H27.31, ZN3, ZN4, V530, V624 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap F; W17: akkoord bij STOP 1): de twee
// tekens van de zwenkniveaus: de stip met de ring op een draaipunt en de inzet met de doorsnede van arm, wand en splitpen.
import { describe, expect, it } from "vitest";
import en from "../../../src/i18n/en.json";
import nl from "../../../src/i18n/nl.json";
import { bc25, bc35 } from "../../../src/boxbuilder/kern/instructie/controle";
import { legendaInhoud, SYMBOLEN, SYMBOLEN_096, type Beeld } from "../../../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../../../src/boxbuilder/kern/instructie/kleur";
import { maakBeeldmodel } from "../../helpers/eens";
import { splitpenSnede } from "../../../src/boxbuilder/vormen/zwenk/handleiding";
import { zwenkMaten } from "../../../src/boxbuilder/vormen/zwenk/regels";
import { KIJK_MAT, projecteer } from "../../../src/boxbuilder/kern/zicht";
import { matPunt, omhulling, type Vec3 } from "../../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { beeldSvg, inzetDoorsnede } from "../../../src/boxbuilder/teken/beeld";
import { legendaPagina } from "../../../src/boxbuilder/teken/legenda";
import { tekenInstelling } from "../../../src/boxbuilder/teken/stapblad";
import { DRAAIPUNT_STRAAL } from "../../../src/boxbuilder/teken/symbolen";
import { ZWENKDOZEN } from "../../helpers/zwenkdozen";

const o = ZWENKDOZEN["het voorbeeld (leeg)"]!();
const r = berekenTemplate(o);
const { model } = maakBeeldmodel(o, r);
const tk = teksten("nl");
const stap = (id: string) => model.stappen.find((s) => s.id === id)!.beelden;
const met = (id: string, sleutel: string) => stap(id).find((b) => b.zin.sleutel === sleutel)!;
const kader = { x: 0, y: 0, b: 110, h: 75 };
const svg = (b: Beeld) => beeldSvg(b, tekenInstelling(model, tk, kader));
const tel = (tekst: string, wat: RegExp) => (tekst.match(wat) ?? []).length;

// W1: in `npm test` twee zwenkdozen (het voorbeeld, een lade in de doos met zes pijlsoorten), met ZWAAR=1 alle elf
const PROEF = process.env.ZWAAR ? Object.keys(ZWENKDOZEN) : ["het voorbeeld (leeg)", "een lade in de doos en vakken in een zwenkbak"];

describe("ZN4, V624: de stip met de ring op elk draaipunt", () => {
  it("de Zwenkdoos: 4 en 4 bij de armen, 8 en 8 bij de bakken, 8 in de proef; nergens anders", () => {
    const alle = model.stappen.flatMap((s) => s.beelden.filter((b) => b.draaipunten?.length).map((b) => [b.zin.sleutel, b.draaipunten!.length]));
    expect(alle).toEqual([["beeld.zwenkPenDoos", 4], ["beeld.zwenkPenDoosAchter", 4], ["beeld.zwenkPenBak", 8], ["beeld.zwenkPenBakAchter", 8], ["beeld.zwenkOpen", 8]]);
  });
  it("elk punt ligt op het hart van een arm van de doos of de bak, aan de kant van de kijker", () => {
    const armen = r.modulair!.zwenk!.bakken.flatMap((x) => x.armen);
    for (const [sleutel, naar] of [["beeld.zwenkPenBak", 1], ["beeld.zwenkPenBakAchter", -1]] as const) {
      const verwacht = armen.filter((a) => a.inDoos[2] * naar > 0).flatMap((a) => [a.inDoos, a.inBak]);
      const punten = met("samen.bakkenOpArmen", sleutel).draaipunten!;
      for (const v of verwacht) expect(punten.filter((p) => Math.hypot(p[0] - v[0], p[1] - v[1]) < 0.01 && p[2] * naar > 0), `${sleutel} ${v}`).toHaveLength(1);
    }
  });
  it("in de proef staan de punten van een arm nog steeds een armlengte (70,5) uit elkaar", () => {
    const p = met("samen.bakkenOpArmen", "beeld.zwenkOpen").draaipunten!;
    for (const q of p) expect(p.some((w) => Math.abs(Math.hypot(w[0] - q[0], w[1] - q[1]) - zwenkMaten(o).arm) < 0.01)).toBe(true);
  });
  it("de armen op de doos: de stip staat op het gat in de arm; elke splitpen hangt er los voor, vrij van de ringen, met zijn naam", () => {
    for (const sleutel of ["beeld.zwenkPenDoos", "beeld.zwenkPenDoosAchter"]) {
      const b = met("samen.armenOpDoos", sleutel);
      const op = (p: Vec3) => { const q = projecteer(matPunt(KIJK_MAT[b.camera], p)); return [q.x * b.schaal!, q.y * b.schaal!] as const; };
      const actie = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
      const pennen = actie.filter((z) => z.id.includes(".splitpen."));
      expect(pennen).toHaveLength(4);
      for (const pen of pennen) {
        // (de stip ligt op de as van haar pen; op papier houdt de kop van de pen 1 mm lucht tot elke ring)
        const h = omhulling([pen]);
        const [x, y] = [(h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2];
        expect(b.draaipunten!.filter((p) => Math.hypot(p[0] - x, p[1] - y) < 0.01)).toHaveLength(1);
        const kop = op([x, y, (h.min[2] + h.max[2]) / 2]);
        for (const p of b.draaipunten!) expect(Math.hypot(op(p)[0] - kop[0], op(p)[1] - kop[1]), sleutel).toBeGreaterThan(DRAAIPUNT_STRAAL * 1.3 + (splitpenSnede({ o }).kop / 2) * b.schaal! + 1);
      }
      const armen = omhulling(actie.filter((z) => z.groep === "arm"));
      for (const p of b.draaipunten!) expect(Math.min(Math.abs(p[2] - armen.min[2]), Math.abs(p[2] - armen.max[2]))).toBeLessThan(2);
      expect(tel(svg(b), />splitpen<\/text>/g), sleutel).toBe(1);
    }
  });
  it("een loep toont de draaipunten in haar detail met dezelfde stip (hb 121)", () => {
    const w = ZWENKDOZEN["hb 121 (de hoogste)"]!();
    const m = maakBeeldmodel(w, berekenTemplate(w)).model;
    const beelden = m.stappen.find((s) => s.id === "samen.bakkenOpArmen")!.beelden.filter((b) => b.zin.sleutel.startsWith("beeld.zwenkPenBak"));
    expect(beelden).toHaveLength(2);
    for (const b of beelden) {
      expect(b.loep, b.id).toBeDefined();
      const tekst = beeldSvg(b, tekenInstelling(m, tk, kader));
      const loep = tekst.slice(tekst.indexOf('data-loep="'));
      expect(tel(loep, /data-draaipunt="1"/g), b.id).toBeGreaterThanOrEqual(2); // (V626: de stip van de pen in de loep en van de arm ernaast)
      expect(tel(tekst, /data-draaipunt="1"/g) - tel(loep, /data-draaipunt="1"/g), b.id).toBe(8);
    }
  });
  it("de tekening zet elke stip op haar plaats; een pijl die er eindigt, raakt de ring niet", () => {
    const b = met("samen.bakkenOpArmen", "beeld.zwenkPenBak");
    // (het beeld zelf, zonder de loep van V626)
    const heel = svg(b);
    const tekst = heel.slice(0, heel.indexOf('data-loep="'));
    expect(tel(tekst, /data-draaipunt="1"/g)).toBe(8);
    expect(tel(svg(met("samen.bakkenOpArmen", "beeld.zwenkDicht")), /data-draaipunt="1"/g)).toBe(0);
    const ringen = [...tekst.matchAll(/data-draaipunt="1"><circle cx="([\d.-]+)" cy="([\d.-]+)"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const punten = [...tekst.matchAll(/data-pijl="recht">.*?<path d="M([\d.-]+) ([\d.-]+) L[^"]* Z"/g)].map((m) => [Number(m[1]), Number(m[2])]);
    expect(punten).toHaveLength(4);
    for (const p of punten) expect(Math.min(...ringen.map((q) => Math.hypot(q[0]! - p[0]!, q[1]! - p[1]!)))).toBeGreaterThan(DRAAIPUNT_STRAAL * 1.3);
  });
});

describe("ZN3, V624: de inzet met de doorsnede van arm, wand en splitpen", () => {
  it("één keer per samenvoeging, bij het plat vouwen van de benen", () => {
    expect(model.stappen.flatMap((s) => s.beelden.filter((b) => b.inzet === "doorsnede").map((b) => [s.id, b.zin.sleutel]))).toEqual([["samen.armenOpDoos", "beeld.zwenkBenen"], ["samen.bakkenOpArmen", "beeld.zwenkBenen"]]);
  });
  it("de lagen van buiten naar binnen: kop, papier, drie lagen arm, papier, papier van de wand, wand, benen; samen 11,1", () => {
    const x = splitpenSnede({ o });
    expect(x.lagen.map((l) => [l.soort, l.van, l.dik])).toEqual([
      ["kop", undefined, 1.5], ["papier", "arm", 0.2], ["karton", "arm", 2], ["karton", "arm", 2], ["karton", "arm", 2], ["papier", "arm", 0.2],
      ["papier", "wand", 0.2], ["karton", "wand", 2], ["benen", undefined, 1],
    ]);
    expect(x.lagen.reduce((a, l) => a + l.dik, 0)).toBeCloseTo(11.1, 6);
    expect([x.kop, x.pen, x.gat, x.been, x.eind]).toEqual([8, 4, 4.5, 6, 7.7]);
  });
  it("de volgorde en de diktes van de echte blokken: de kop buiten, dan de arm, de wand en de benen", () => {
    const b = met("samen.armenOpDoos", "beeld.zwenkBenen");
    const achter = b.delen.map((d) => d.blok).filter((z) => (z.min[2] + z.max[2]) / 2 < 0);
    const h = (l: typeof achter) => { const q = omhulling(l); return [-q.min[2], -q.max[2]] as const; };
    const kop = h(achter.filter((z) => z.id.includes(".splitpen.")));
    const arm = h(achter.filter((z) => z.groep === "arm"));
    const wand = h(achter.filter((z) => z.id === "B1"));
    const benen = h(achter.filter((z) => z.id.includes(".benen.")));
    for (const [u, v] of [[kop, arm], [arm, wand], [wand, benen]] as const) expect(u[1]).toBeGreaterThanOrEqual(v[0] - 1e-6);
    const dik = (soort: string, van?: string) => b.snede!.lagen.filter((l) => l.soort === soort && l.van === van).reduce((a, l) => a + l.dik, 0);
    expect(kop[0] - kop[1]).toBeCloseTo(dik("kop"), 6);
    expect(arm[0] - arm[1]).toBeCloseTo(dik("karton", "arm"), 6);
    expect(wand[0] - wand[1]).toBeCloseTo(dik("karton", "wand"), 6);
    expect(benen[0] - benen[1]).toBeCloseTo(dik("benen"), 6);
    // de afstand tussen de arm en de wand: het papier van de arm en van de wand
    expect(arm[1] - wand[0]).toBeCloseTo(dik("papier", "arm") / 2 + dik("papier", "wand"), 6);
  });
  it("een andere splitpen en een ander karton: de doorsnede rekent mee en blijft in de cirkel", () => {
    for (const [naam, t] of [["splitpen 2", 1.5], ["splitpen 8", 3]] as const) {
      const w = ZWENKDOZEN[naam]!();
      w.instellingen = { ...w.instellingen, t };
      const snede = splitpenSnede({ o: w });
      expect(snede.lagen.filter((l) => l.soort === "karton").map((l) => l.dik)).toEqual([t, t, t, t]);
      expect(snede.gat - snede.pen).toBeCloseTo(0.5, 6);
      const uit = inzetDoorsnede({ ...met("samen.armenOpDoos", "beeld.zwenkBenen"), snede }, { x: 0, y: 0 }, 15, tekenInstelling(model, tk, kader)).join("");
      for (const wat of ["kop", "benen"]) {
        const m = new RegExp(`<rect x="([\\d.-]+)" y="([\\d.-]+)" width="([\\d.]+)" height="([\\d.]+)"[^>]*data-snede="${wat}"`).exec(uit)!;
        const [x0, y0, b, h] = m.slice(1).map(Number) as [number, number, number, number];
        for (const [x, y] of [[x0, y0], [x0 + b, y0], [x0, y0 + h], [x0 + b, y0 + h]]) expect(Math.hypot(x!, y!), `${naam} ${wat}`).toBeLessThan(15);
      }
    }
  });
  it("de tekening: kop, arm (drie lagen), wand, benen in de actiekleur, met hun namen; het bijschrift 'doorsnede'", () => {
    const tekst = svg(met("samen.bakkenOpArmen", "beeld.zwenkBenen"));
    expect(tekst).toContain('data-inzet="doorsnede"');
    expect([tel(tekst, /data-snede-laag="arm"/g), tel(tekst, /data-snede-laag="wand"/g)]).toEqual([3, 1]);
    for (const naam of ["kop", "arm", "wand", "benen", "doorsnede"]) expect(tel(tekst, new RegExp(`>${naam}</text>`, "g")), naam).toBe(1);
    expect(tekst).toMatch(new RegExp(`stroke="${model.actiekleur}"[^>]*data-snede="benen"`));
  });
  it.each(PROEF)("de kleuren: de wand heeft het buitenpapier van het deel waar de benen op liggen, nooit het binnenpapier: %s", (naam) => {
    const vul = (tekst: string, wat: string) => new RegExp(`fill="([^"]+)"[^>]*data-snede="${wat}"`).exec(tekst)![1];
    const w = ZWENKDOZEN[naam]!();
    // elk vlak zijn eigen kleur: de doos, de zwenkbakken en de armen, buiten en binnen
    const kleuren: Record<string, string> = {};
    w.papiersoorten = [...(w.papiersoorten ?? [])];
    w.bekleding = w.bekleding!.map((l, i) => {
      const kleur = `#${(0x102030 + i * 0x070b0d).toString(16)}`;
      kleuren[l.vlakken] = kleur;
      w.papiersoorten!.push({ ...w.papiersoorten!.find((p) => p.id === l.papier)!, id: `proef${i}`, kleur });
      return { ...l, papier: `proef${i}` };
    });
    const m = maakBeeldmodel(w, berekenTemplate(w)).model;
    for (const [id, wand] of [["samen.armenOpDoos", "bak.buiten"], ["samen.bakkenOpArmen", "zwenkRechts~bak.buiten"]] as const) {
      const b = m.stappen.find((s) => s.id === id)!.beelden.find((x) => x.inzet === "doorsnede")!;
      const tekst = beeldSvg(b, tekenInstelling(m, tk, kader));
      expect(kleuren[wand], wand).toBeDefined();
      expect([vul(tekst, "arm"), vul(tekst, "wand")], `${naam} ${id}`).toEqual([kleuren["arm.buiten"], kleuren[wand]]);
    }
  });
  it("V602: zonder papier op de armen heeft de arm in de doorsnede geen papierlaag; de wand houdt zijn papier", () => {
    const w = { ...o, bekleding: o.bekleding!.filter((l) => l.vlakken !== "arm.buiten") };
    const m = maakBeeldmodel(w, berekenTemplate(w)).model;
    const hoog = (tekst: string, wat: string) => Number(new RegExp(`height="([\\d.]+)"[^>]*data-snede="${wat}"`).exec(tekst)![1]);
    const rand = (tekst: string, wat: string) => Number(new RegExp(`<rect x="([\\d.-]+)"[^>]*${wat}`).exec(tekst)![1]);
    const b = m.stappen.find((s) => s.id === "samen.armenOpDoos")!.beelden.find((x) => x.inzet === "doorsnede")!;
    const kaal = beeldSvg(b, tekenInstelling(m, tk, kader));
    const vol = svg(met("samen.armenOpDoos", "beeld.zwenkBenen"));
    expect(kaal).toMatch(new RegExp(`fill="${KLEUR.karton}"[^>]*data-snede="arm"`));
    // de arm is 3 × 2 (zonder papier) of 6,4 (met), de wand 2,2; de kop is 1,5
    expect(hoog(kaal, "arm") / hoog(kaal, "kop")).toBeCloseTo(6 / 1.5, 2);
    expect(hoog(vol, "arm") / hoog(vol, "kop")).toBeCloseTo(6.4 / 1.5, 2);
    expect(hoog(kaal, "wand") / hoog(kaal, "kop")).toBeCloseTo(2.2 / 1.5, 2);
    expect(rand(kaal, 'data-snede="arm"')).toBeCloseTo(rand(kaal, 'data-snede-laag="arm"'), 3);
    expect(rand(vol, 'data-snede="arm"')).toBeLessThan(rand(vol, 'data-snede-laag="arm"'));
  });
  it("SH3, BC25: het cirkeltje staat op de benen die op papier het meest rechts liggen", () => {
    expect(bc25(model)).toEqual([]);
    const b = met("samen.armenOpDoos", "beeld.zwenkBenen");
    const x = (p: Vec3) => projecteer(matPunt(KIJK_MAT[b.camera], p)).x;
    const mid = b.delen.filter((d) => d.rol === "actie").map((d) => [0, 1, 2].map((i) => (d.blok.min[i]! + d.blok.max[i]!) / 2) as Vec3);
    expect(x(b.loep!.midden)).toBeCloseTo(Math.max(...mid.map(x)), 6);
  });
});

describe("HS21, BC35, V624: de legenda", () => {
  it("een zwenkdoos heeft de regels draaipunt en doorsnede; een handleiding zonder de tekens niet", () => {
    expect(legendaInhoud(model).symbolen.slice(-2)).toEqual([...SYMBOLEN_096]);
    expect(legendaInhoud(model).inzet).toBe(false);
    expect(bc35(model)).toEqual([]);
    const blad = legendaPagina(model, tk, [], "");
    for (const s of SYMBOLEN_096) expect(tel(blad, new RegExp(`data-symbool="${s}"`, "g")), s).toBe(1);
    expect(blad).toContain("Draaipunt: hier draait een arm om een splitpen");
    const zonder = { ...model, stappen: model.stappen.filter((s) => !s.id.startsWith("samen.")) };
    expect(legendaInhoud(zonder).symbolen.filter((s) => SYMBOLEN_096.includes(s))).toEqual([]);
    expect(legendaInhoud(zonder).symbolen.slice(0, SYMBOLEN.length)).toEqual([...SYMBOLEN]);
  });
  it.each(PROEF)("de regels staan ruim genoeg: elke 5,6 mm of meer, het symbool naast zijn tekst en wit boven de zin over de tafel: %s", (naam) => {
    const w = ZWENKDOZEN[naam]!();
    const m = maakBeeldmodel(w, berekenTemplate(w)).model;
    for (const taal of ["nl", "en"] as const) {
      const t = teksten(taal);
      const blad = legendaPagina(m, t, [], "");
      const y = (tekst: string) => Number(new RegExp(`<text x="[\\d.]+" y="([\\d.]+)"[^>]*>${tekst.slice(0, 12).replace(/[()]/g, "\\$&")}`).exec(blad.slice(blad.indexOf(`>${t.t("legenda.symbolen")}<`)))![1]);
      const regels = [...legendaInhoud(m).symbolen.map((s) => t.t(`symbool.${s}`)), ...(blad.includes("data-legenda-nummer") ? [t.t("legenda.nummer")] : [])].map(y);
      expect(regels.length, naam).toBeGreaterThanOrEqual(13);
      for (let i = 1; i < regels.length; i++) expect(regels[i]! - regels[i - 1]!, `${naam} ${taal} ${i}`).toBeGreaterThanOrEqual(5.6);
      // de zin over de tafel (3,9 per regel) sluit niet aan op de laatste regel
      expect(y(t.t("legenda.tafelZin")) - regels.at(-1)!, `${naam} ${taal}`).toBeGreaterThan(5);
      // het midden van de stip met ring ligt op de halve hoogte van haar tekst
      const stip = Number(/data-draaipunt="1"><circle cx="[\d.]+" cy="([\d.]+)"/.exec(blad)![1]);
      expect(Math.abs(y(t.t("symbool.draaipunt")) - 1.05 - stip), `${naam} ${taal}`).toBeLessThan(0.1);
    }
  });
  it("de teksten staan in het Nederlands en in het Engels", () => {
    for (const k of ["rolkort.doorsnede", "rolkort.snede.kop", "rolkort.snede.arm", "rolkort.snede.wand", "rolkort.snede.benen", "symbool.draaipunt", "symbool.doorsnede"]) for (const t of [nl, en] as Record<string, string>[]) expect(t[k]?.length ?? 0, k).toBeGreaterThan(2);
  });
});
