// Bouwplan 0.8.6, stap B (K6): de achterstand van 0.8.5. B1 register en MU14, B2 CI, B3 draagvlak (MU22, besluit V2),
// B4 drie symbolen (MH9), B5 namen op snijvel en linnenvel, B6 gum in de statusbalk en lussen plat in een dichte doos.
// G1: B4 en B5 gelden alleen voor `modulair` en `magneetdoos` (`herzien`); de 21 oudere referenties blijven gelijk.
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { aftekeningen } from "../src/boxbuilder/kern/aftekenen";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { nieuwBeeld, SYMBOLEN, SYMBOLEN_EXTRA, type Beeld, type Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { KLEUR } from "../src/boxbuilder/kern/instructie/kleur";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { grijsbordKeuze, grijsbordPerDikte, plaatLabels } from "../src/boxbuilder/kern/kartonindeling";
import { cellenVan, draagvlakVan } from "../src/boxbuilder/kern/modulair/cellen";
import { gumDoel, pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { GEREEDSCHAP_MODULE, MODULES, proefAan, vrijeModules, zichtbareGereedschappen, type RegisterRegel } from "../src/boxbuilder/kern/modulair/register";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { standVan } from "../src/boxbuilder/kern/stand";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { lusPlat } from "../src/boxbuilder/kern/modulair/lus";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { opmaakAftekening } from "../src/boxbuilder/teken/aftekentekening";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { overlappen } from "../src/boxbuilder/teken/labels";
import { legendaPagina } from "../src/boxbuilder/teken/legenda";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { symboolSvg } from "../src/boxbuilder/teken/symbolen";
import { zonderHerzien } from "./helpers/zonder-herzien";
import { modulaireVoorbeelden } from "./helpers/composities";

const tk = teksten("nl");
const heeft = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);
function beeldmodel(o: Ontwerp): { m: Beeldmodel; beelden: (id: RegExp) => Beeld[] } {
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  const { model: m, fouten } = maakBeeldmodel(o, r);
  expect(fouten).toEqual([]);
  return { m, beelden: (id) => m.stappen.filter((s) => id.test(stappen.find((x) => x.nummer === s.nummer)?.id ?? "")).flatMap((s) => s.beelden) };
}
const compositie = (id: string) => modulaireVoorbeelden().find((c) => c.id === id)!.maak();

describe("B1 (AR4, MU14): het register; de Studio toont een module met de status proef alleen met ?proef=1", () => {
  it("de steun en de losse bak zijn vrij (O1); stap G (W4): het dek, de lade en de klep ook; stap J (W4): het deurtje ook", () => {
    expect(MODULES.map((m) => [m.soort.id, m.status])).toEqual([
      ["steun", "vrij"],
      ["losseBak", "vrij"],
      ["dek", "vrij"],
      ["lade", "vrij"],
      ["klep", "vrij"],
      ["deurtje", "vrij"],
      // bouwplan 0.8.7 (AR4): een nieuwe module begint als proef; de inzet is vrij sinds stap F (MU34–MU45)
      ["inzet", "vrij"],
      // bouwplan 0.9, ronde 0.9.2 (V330): de losse wand, vrij sinds stap D (de bediening, W16)
      ["losseWand", "vrij"],
      // bouwplan 0.9, ronde 0.9.3 (0.9.4, BE1–BE5): het plateau van grijsbord, vrij sinds stap D (de bediening, W16)
      ["plateau", "vrij"],
    ]);
    expect(vrijeModules().map((m) => m.id)).toEqual(["steun", "losseBak", "dek", "lade", "klep", "deurtje", "inzet", "losseWand", "plateau"]);
  });
  it("elk modulair gereedschap hoort bij een module uit het register", () => {
    expect(GEREEDSCHAP_MODULE).toEqual({ niveau: ["steun"], bak: ["losseBak"], lade: ["lade"], klep: ["klep"], deur: ["deurtje"], greep: ["lade", "klep", "deurtje"], inzet: ["inzet"], plateau: ["plateau"], dikte: ["steun", "losseBak", "lade", "dek", "klep", "deurtje"] }); // + Dikte (0.9.2, DI5); + Plateau (0.9.4, BE1)
    for (const id of Object.values(GEREEDSCHAP_MODULE).flat()) expect(MODULES.some((m) => m.soort.id === id), id).toBe(true);
  });
  it("de gereedschappen van vrije modules zijn zichtbaar; van een proefmodule alleen met ?proef=1", () => {
    expect(zichtbareGereedschappen(false)).toEqual(["niveau", "bak", "lade", "klep", "deur", "greep", "inzet", "plateau", "dikte"]);
    const proef: RegisterRegel[] = MODULES.map((m) => (m.soort.id === "losseBak" ? { ...m, status: "proef" } : m));
    expect(zichtbareGereedschappen(false, proef)).toEqual(["niveau", "lade", "klep", "deur", "greep", "inzet", "plateau", "dikte"]);
    expect(zichtbareGereedschappen(true, proef)).toEqual(["niveau", "bak", "lade", "klep", "deur", "greep", "inzet", "plateau", "dikte"]);
  });
  it("?proef=1 in het adres zet de proefmodules aan; elke andere waarde niet", () => {
    expect(proefAan("?proef=1")).toBe(true);
    expect(proefAan("?a=2&proef=1")).toBe(true);
    expect(proefAan("")).toBe(false);
    expect(proefAan("?proef=0")).toBe(false);
    expect(proefAan("?proef")).toBe(false);
  });
  it("de Studio leest het register (geen vaste lijst met Niveau en Bak)", () => {
    const studio = readFileSync("src/boxbuilder/ui/studio/Studio.svelte", "utf8");
    expect(studio).toContain("zichtbareGereedschappen(");
    expect(studio).toContain("proefAan(");
  });
});

describe("B2 (K6 b): de zware tests van Boxbuilder in de CI; de volle modulaire matrix alleen met de hand", () => {
  const pakket = JSON.parse(readFileSync("package.json", "utf8")) as { scripts: Record<string, string> };
  const ci = readFileSync(".github/workflows/build.yml", "utf8");
  it("een script voor de referenties en de composities, en een voor de matrix", () => {
    const zwaar = pakket.scripts["test:zwaar:boxbuilder"] ?? "";
    for (const f of ["tests/referenties.zwaar.test.ts", "tests/composities.zwaar.test.ts"]) {
      expect(zwaar).toContain(f);
      expect(existsSync(f), f).toBe(true);
    }
    expect(zwaar).not.toContain("h27-matrix");
    expect(pakket.scripts["test:matrix"] ?? "").toContain("tests/h27-matrix.zwaar.test.ts");
  });
  it("de CI draait test:zwaar:boxbuilder en niet test:matrix", () => {
    expect(ci).toContain("npm run test:zwaar:boxbuilder");
    expect(ci).not.toContain("test:matrix");
  });
});

describe("B3 (MU22, besluit V2): het draagvlak per steun = ts − speling", () => {
  const metBak = (o: Ontwerp) => cellenVan(o).find((c) => c.bak && c.niveau > 0)!;
  it("Naaidoos: speling 1,1, ts 2,4 → 1,3 aan elke steun waarop de bak rust", () => {
    const o = voorbeeld("naaidoos");
    const cel = metBak(o);
    const d = draagvlakVan(o, cel.pad);
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) expect(x.mm, x.zijde).toBeCloseTo(1.3, 9);
  });
  it("een vastgezette speling van 1,5: ts − de speling na het afronden van de bak (MS1), dus ten hoogste 0,9", () => {
    const o = voorbeeld("naaidoos");
    const pad = metBak(o).pad;
    const na = pasToe(o, { soort: "speling", waarde: 1.5 }, pad) as Ontwerp;
    const sp = metBak(na).bak!.maten.speling;
    const d = draagvlakVan(na, pad);
    expect(d.length).toBeGreaterThan(0);
    for (const x of d) {
      expect(x.mm, x.zijde).toBeCloseTo(2.4 - (x.zijde === "links" || x.zijde === "rechts" ? sp.lengte : sp.breedte), 9);
      expect(x.mm, x.zijde).toBeLessThanOrEqual(0.9 + 1e-9);
    }
  });
  it("geen bak op de steunen, of niveau 1 (op de bodem): geen draagvlak", () => {
    const o = voorbeeld("naaidoos");
    const zonder = cellenVan(o).filter((c) => !(c.bak && c.niveau > 0));
    expect(zonder.length).toBeGreaterThan(0);
    for (const c of zonder) expect(draagvlakVan(o, c.pad), c.pad).toEqual([]);
  });
  it("de tekst staat in beide talen en het paneel Cel toont het", () => {
    expect(heeft("box.cel.draagvlak")).toBe(true);
    expect(readFileSync("src/boxbuilder/ui/studio/Modulairpaneel.svelte", "utf8")).toContain("draagvlakVan(");
  });
});

describe("B4 (MH9): drie nieuwe symbolen: dubbele pijl heen en terug, merk (potlood), halve slag draaien", () => {
  const k = { actie: KLEUR.actie, lijm: KLEUR.lijm };
  it("de vaste set blijft gelijk; de twee nieuwe symbolen tekenen iets en hebben een tekst", () => {
    expect(SYMBOLEN).toEqual(["lijm", "aandrukken", "omdraaien", "drogen", "snijden", "haaks", "meetNa", "geest", "herhaal"]);
    // bouwplan 0.8.7, stap D (IZ10): het symbool "ril" komt erbij, in de legenda alleen als het gebruikt wordt
    // G18, HS22 (bouwplan 0.8.8, stap G): het symbool "controleer" komt erbij, ook alleen als het gebruikt wordt
    expect(SYMBOLEN_EXTRA).toEqual(["merk", "halveSlag", "ril", "controleer"]);
    for (const s of SYMBOLEN_EXTRA) {
      expect(symboolSvg(s, 0, 0, 6, k), s).toContain(`data-symbool="${s}"`);
      expect(heeft(`symbool.${s}`), s).toBe(true);
    }
    expect(heeft("legenda.pijlHeenEnTerug")).toBe(true);
  });
  it("de dubbele pijl heeft een punt aan beide einden", () => {
    const model: Beeldmodel = { kaart: "t", template: "modulair", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen: [] };
    const b = nieuwBeeld(1, 0, { soort: "schuiven", camera: "boven-voor-rechts", groep: "t", zin: { sleutel: "" }, pijlen: [{ soort: "heenEnTerug", van: [0, 0, 0], naar: [30, 0, 0] }] });
    const svg = beeldSvg(b, { ...tekenInstelling(model, tk, { x: 0, y: 0, b: 80, h: 60 }), letter: false });
    const groep = /<g data-pijl="heenEnTerug">(.*?)<\/g>/.exec(svg)?.[1] ?? "";
    expect(groep).not.toBe("");
    expect(groep.match(/Z" fill=/g)?.length).toBe(2);
  });
  it("de legenda toont een nieuw symbool alleen als de handleiding het gebruikt (anders veranderen alle kaarten)", () => {
    const papier = [{ kleur: "#7fb3d5" }, { kleur: "#9c8f7a", linnen: true }];
    const leeg: Beeldmodel = { kaart: "t", template: "o2", actiekleur: KLEUR.actie, lijmkleur: KLEUR.lijm, patroon: [], stappen: [] };
    const oud = legendaPagina(leeg, tk, papier, "voet");
    for (const s of SYMBOLEN_EXTRA) expect(oud).not.toContain(`data-symbool="${s}"`);
    expect(oud).not.toContain('data-pijl="heenEnTerug"');
    expect(oud).not.toContain(tk.t("legenda.pijlHeenEnTerug"));
    const b = nieuwBeeld(1, 0, { soort: "schuiven", camera: "boven-voor-rechts", groep: "t", zin: { sleutel: "" }, symbolen: [{ soort: "merk" }], pijlen: [{ soort: "heenEnTerug", van: [0, 0, 0], naar: [30, 0, 0] }] });
    const met: Beeldmodel = { ...leeg, stappen: [{ nummer: 1, beelden: [b] } as Beeldmodel["stappen"][number]] };
    const nieuw = legendaPagina(met, tk, papier, "voet");
    expect(nieuw).toContain('data-symbool="merk"');
    expect(nieuw).not.toContain('data-symbool="halveSlag"');
    expect(nieuw).toContain('data-pijl="heenEnTerug"');
    expect(nieuw).toContain(tk.t("symbool.merk"));
    // de oude symbolen staan op dezelfde plaats
    for (const s of SYMBOLEN) expect(nieuw).toContain(/<g data-symbool="[a-zA-Z]+">/.exec(oud.slice(oud.indexOf(`data-symbool="${s}"`) - 4))![0]);
  });
  it("lus 2: de bak draait een halve slag (symbool en zin), niet omdraaien", () => {
    const x = beeldmodel(voorbeeld("naaidoos"));
    const lussen = x.beelden(/\.lussen$/).filter((b) => b.soort === "lijmen");
    expect(lussen).toHaveLength(2);
    expect(lussen[0]!.symbolen.map((s) => s.soort)).not.toContain("halveSlag");
    expect(lussen[1]!.symbolen.map((s) => s.soort)).toContain("halveSlag");
    expect(lussen[1]!.symbolen.map((s) => s.soort)).not.toContain("omdraaien");
    expect(tk.t("beeld.lusLijmVolgende", { l: "15", wand: "MB1" })).toMatch(/^Draai de bak een halve slag\./);
  });
  it("de schuifbak: een dubbele pijl heen en terug", () => {
    const x = beeldmodel(compositie("modulair-rondom-en-schuifbak@standaard"));
    const schuif = x.m.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.schuifbakPast");
    expect(schuif).toHaveLength(1);
    expect(schuif[0]!.pijlen.map((p) => p.soort)).toEqual(["heenEnTerug"]);
  });
  it("Magneetdoos 3c: een stip zetten is merken met potlood, zonder pijl", () => {
    const x = beeldmodel(nieuwOntwerpVan("magneetdoos", "nl"));
    const stip = x.m.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.magneetStip");
    expect(stip).toHaveLength(1);
    expect(stip[0]!.symbolen.map((s) => s.soort)).toEqual(["merk"]);
    expect(stip[0]!.pijlen).toEqual([]);
  });
});

describe("B5 (G1): namen op het snijvel en het linnenvel, alleen voor modulair en magneetdoos", () => {
  // H25.13, HT6 c (bouwplan 0.9, ronde 0.9.0): de punt van B5 is de letter van de zin geworden: MC1a, niet MC1.1
  it("een code die op een cijfer eindigt krijgt de letter van het stuk: MC1a (HT6 c; was een punt: MC1.1)", () => {
    expect(plaatLabels({ code: "MC1", aantal: 2 }, true)).toEqual(["MC1a", "MC1b"]);
    expect(plaatLabels({ code: "SK", aantal: 2 }, true)).toEqual(["SK1", "SK2"]);
    expect(plaatLabels({ code: "MC1", aantal: 1 }, true)).toEqual(["MC1"]);
    // de oude templates houden hun namen
    expect(plaatLabels({ code: "MC1", aantal: 2 }, false)).toEqual(["MC11", "MC12"]);
  });
  it("grijsbordKeuze zet de letter aan voor een herziene template (sinds 0.9.7, stap C2, ook o1), niet voor een andere of zonder template", () => {
    expect(grijsbordKeuze(undefined, "modulair").instelling.stukLetter).toBe(true);
    expect(grijsbordKeuze(undefined, "magneetdoos").instelling.stukLetter).toBe(true);
    expect(grijsbordKeuze(undefined, "o1").instelling).toEqual({ velrand: 0, stukLetter: true });
    expect(zonderHerzien("o1", () => grijsbordKeuze(undefined, "o1").instelling)).toEqual({ velrand: 0 });
    expect(grijsbordKeuze(undefined).instelling).toEqual({ velrand: 0 });
  });
  it("Naaidoos: op het snijvel MC1a en MC1b (HT6 c), geen MC11", () => {
    const o = voorbeeld("naaidoos");
    const s = effectieveStuklijst(o, berekenTemplate(o));
    const k = grijsbordKeuze(o.grijsbord, o.template);
    const labels = grijsbordPerDikte(s, k.formaten, k.instelling).flatMap((x) => x.aftekeningen.flatMap((a) => a.delen.map((d) => d.label)));
    expect(labels).toEqual(expect.arrayContaining(["MC1a", "MC1b"]));
    expect(labels).not.toContain("MC11");
    expect(labels).not.toContain("MC1.1");
  });
  it("Naaidoos, linnenvel: de namen vallen niet over elkaar; een smalle strook heeft haar naam ernaast met een lijntje", () => {
    const o = voorbeeld("naaidoos");
    const papier = berekenPapier(o, berekenTemplate(o)).filter((x) => x.papier.soort === "linnen");
    const vellen = papier.flatMap((r) => aftekeningen(r));
    expect(vellen.length).toBeGreaterThan(0);
    const opties = { getal: tk.g, recht: tk.t("afteken.recht"), schuin: tk.t("afteken.schuin") };
    let leiders = 0;
    for (const a of vellen) {
      const oud = opmaakAftekening(a, opties);
      const m = opmaakAftekening(a, { ...opties, naamBuiten: true });
      expect(m.namen.map((n) => n.label).sort()).toEqual(a.delen.map((d) => d.label).sort());
      // zonder naamBuiten: de namen staan in het midden van het deel, zoals in 0.8.5
      expect(oud.namen.every((n) => !n.leider)).toBe(true);
      for (let i = 0; i < m.namen.length; i++) for (let j = i + 1; j < m.namen.length; j++) expect(overlappen(m.namen[i]!.kader, m.namen[j]!.kader), `${m.namen[i]!.label} ${m.namen[j]!.label}`).toBe(false);
      for (const n of m.namen) {
        const d = a.delen.find((x) => x.label === n.label)!;
        const s = m.schaal;
        const deel = { x: m.vlak.x + d.x * s, y: m.vlak.y + d.y * s, b: d.breedte * s, h: d.hoogte * s };
        const binnen = n.kader.x >= deel.x && n.kader.y >= deel.y && n.kader.x + n.kader.b <= deel.x + deel.b && n.kader.y + n.kader.h <= deel.y + deel.h;
        if (!binnen) {
          // het lijntje begint in de strook
          expect(n.leider, n.label).toBeDefined();
          const v = n.leider!.van;
          expect(v.x >= deel.x && v.x <= deel.x + deel.b && v.y >= deel.y && v.y <= deel.y + deel.h, n.label).toBe(true);
          leiders++;
        }
      }
    }
    expect(leiders).toBeGreaterThan(0);
  });
});

describe("B6 (MU20, O9): de gum noemt wat hij weghaalt; de lussen liggen plat in een dichte doos", () => {
  it("gumDoel: op de cel met de bak de bak, op een bovenste lege niveau het niveau, anders niets", () => {
    const o = voorbeeld("naaidoos");
    const bak = cellenVan(o).find((c) => c.bak)!;
    expect(gumDoel(o, bak.pad)).toBe("bak");
    const leeg = pasToe(o, { soort: "gum" }, bak.pad) as Ontwerp;
    expect(gumDoel(leeg, bak.pad)).toBe("niveau");
    const basis = voorbeeld("leeg");
    expect(gumDoel(basis, cellenVan(basis)[0]!.pad)).toBeNull();
    for (const s of ["box.gum.uitleg", "box.gum.bak", "box.gum.niveau"]) expect(heeft(s), s).toBe(true);
  });
  it("Naaidoos dicht: de staande lus raakt de klep; plat raakt hij niets en blijft hij op de wand en in de bak", () => {
    const o = voorbeeld("naaidoos");
    const dicht = standVan(berekenTemplate(o), 0);
    const lussen = dicht.filter((b) => b.groep === "bandlus");
    expect(lussen).toHaveLength(2);
    const raakt = (a: Blok3D, b: Blok3D) => a.min.every((v, i) => v < b.max[i]! - 1e-6 && a.max[i]! > b.min[i]! + 1e-6);
    for (const lus of lussen) {
      const wand = dicht.find((b) => b.id === lus.volgt)!;
      const rest = dicht.filter((b) => b.id !== lus.id && b.id !== wand.id && b.groep !== "bandlus");
      expect(rest.some((b) => raakt(lus, b)), "0.8.5: de lus steekt door de klep").toBe(true);
      const plat = lusPlat(lus, wand);
      expect(plat.length).toBeGreaterThan(0);
      for (const p of plat) {
        expect(rest.filter((b) => raakt(p, b)).map((b) => b.id), p.id).toEqual([]);
        // 0.9.7, stap C1 (HZ4, V659): de grens volgt de regel MR20 (dikte 0,6, dubbel band), akkoord 8a; was 0,3
        expect(p.max[1]).toBeLessThanOrEqual(wand.max[1] + 0.6 + 1e-9);
        expect(p.volgt).toBe(wand.id);
      }
      // het deel met lijm blijft op de wand
      expect(plat.some((p) => p.min[1] === lus.min[1])).toBe(true);
    }
  });
});
