// 0.9.7, stap C1, mechanisme T8 "zinnen van oude recepten" (V709 … V718): elke test rekent de zin of de maat uit de kern na.
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { getal, vertaal, vul } from "../src/i18n";
import { hoekmargeVanVel } from "../src/boxbuilder/kern/instructie/bekleden";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { LUSJE } from "../src/boxbuilder/kern/bouwstenen/lade";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, matrix095Lades, matrix087Magneet, metGereedschap, modulaireVoorbeelden } from "./helpers/composities";
import { nieuweOntwerpen095 } from "./helpers/ontwerpen-095";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";

type Uit = { o: Ontwerp; r: TemplateResultaat; model: Beeldmodel };
const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const lijst = () => [...composities(), ...modulaireVoorbeelden(), ...matrix087Magneet(), ...matrix095Lades()];
const metFrontplaat = (t: "o5" | "d2"): Ontwerp => {
  const o = nieuwOntwerpVan(t, "nl");
  return { ...o, parameters: { ...o.parameters, frontplaat: { waarde: 1, bron: "gebruiker", status: "vastgezet" } } };
};
const klaar = new Map<string, Uit>();
const van = (naam: string): Uit => {
  if (!klaar.has(naam)) {
    const [soort, id] = naam.split(":") as [string, string];
    const o = soort === "fp" ? metFrontplaat(id as "o5" | "d2") : soort === "095" ? nieuweOntwerpen095().find((x) => x[0] === id)![1] : soort === "zw" ? ZWENKDOZEN[id]!() : soort === "vb" ? voorbeeld(id as never) : lijst().find((c) => c.id === naam)!.maak();
    const r = berekenTemplate(o);
    klaar.set(naam, { o, r, model: maakBeeldmodel(o, r, { camera: false }).model });
  }
  return klaar.get(naam)!;
};
const beelden = (naam: string, stap: RegExp): Beeld[] => van(naam).model.stappen.filter((s) => stap.test(s.id)).flatMap((s) => s.beelden);
const tekst = (b: Beeld, taal: "nl" | "en" = "nl") => zinTekst({ t: (s: string, w?: Record<string, string>) => vul(vertaal(taal, s as never), w ?? {}), g: (n: number) => getal(taal, n) }, b.zin);
const uitleg = (naam: string, stap: string) => {
  const { o, r } = van(naam);
  return handleidingStappen(o, r).find((s) => s.id === stap)!.uitleg.sleutel;
};

describe("V709 (O-095-6 a): 'Knip de hoeken af' noemt de knip van het vel", () => {
  it.each(["fp:o5", "fp:d2"])("%s: 2,8 in de zin en in het beeld, nagemeten op het vel (was 3,5)", (naam) => {
    const b = beelden(naam, /frontplaat\.front/).find((x) => x.zin.sleutel === "beeld.hoeken")!;
    const u = berekenPapier(van(naam).o, van(naam).r).flatMap((x) => x.keuzes).find((k) => k.laag === "lade.front")!.optie.delen[0]!.uitslag!;
    // het vel: de knip k langs elke rand, de plaat ligt 12 van elke rand (BK2): (2 × 12 − k) / √2 haaks op de knip
    const x0 = Math.min(...u.contour.map((p) => p.x));
    const k = Math.min(...u.contour.filter((p) => p.y < Math.min(...u.contour.map((q) => q.y)) + 0.01).map((p) => p.x)) - x0;
    const hm = Math.round(((2 * 12 - k) / Math.SQRT2) * 10) / 10;
    expect(hm).toBe(2.8);
    expect(tekst(b)).toBe("Knip de hoeken af onder 45°, 2,8 mm van de plaat.");
    const m = b.maten.find((x) => x.naam === "hm")!;
    expect(m.waarde).toBe(hm);
    expect(Math.hypot(...[0, 1, 2].map((i) => m.naar[i]! - m.van[i]!))).toBeCloseTo(hm, 1);
  });
  it.each([[1.5, "2,1"], [4, "5,7"]] as const)("frontplaat van de Ladekast, bord van %s: %s (bord × √2)", (t, hm) => {
    const o0 = metFrontplaat("o5");
    const o = { ...o0, instellingen: { ...o0.instellingen, t } } as Ontwerp;
    const { model } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    const b = model.stappen.filter((s) => /frontplaat\.front/.test(s.id)).flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.hoeken")!;
    expect(b.zin.waarden!.hm).toBe(hm);
    expect(getal("nl", Math.round(t * Math.SQRT2 * 10) / 10)).toBe(hm);
  });
  it("een vel met een hoekmarge van N10 houdt zijn maat (kast: 3,5)", () => {
    const b = beelden("o2@standaard", /^kast\.buiten/).find((x) => x.zin.sleutel === "beeld.hoeken")!;
    expect(tekst(b)).toContain("3,5 mm");
  });
  it("hoekmargeVanVel: (2 × omslag − knip) / √2; geen knip: undefined", () => {
    const vel = (k: number) => ({ contour: [{ x: k, y: 0 }, { x: 100 - k, y: 0 }, { x: 100, y: k }, { x: 100, y: 60 - k }, { x: 100 - k, y: 60 }, { x: k, y: 60 }, { x: 0, y: 60 - k }, { x: 0, y: k }], vouwlijnen: [{ van: { x: 15, y: 0 }, naar: { x: 15, y: 60 } }, { van: { x: 85, y: 0 }, naar: { x: 85, y: 60 } }, { van: { x: 0, y: 15 }, naar: { x: 100, y: 15 } }, { van: { x: 0, y: 45 }, naar: { x: 100, y: 45 } }] });
    expect(hoekmargeVanVel(vel(26) as never)).toBeCloseTo(4 / Math.SQRT2, 6);
    expect(hoekmargeVanVel({ ...vel(26), contour: [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 60 }, { x: 0, y: 60 }] } as never)).toBeUndefined();
  });
});

describe("V710 (O-095-6 b en c): de uitleg bij het skelet past bij het onderdeel", () => {
  // (elk ontwerp een eigen test: W1)
  it.each([
    ["d2@standaard", "middendriehoek.skelet", "huitleg.skelet.middendriehoek"],
    ["d7@standaard", "bovenplaat.skelet", "huitleg.skelet.plaat"],
    ["modulair-vb-theedoosMagneet@standaard", "magneetsteun.dekseltje.skelet", "huitleg.skelet.plaat"],
    ["modulair-vb-theedoosMagneet@standaard", "magneetvlak.dekseltje.skelet", "huitleg.skelet.plaat"],
  ])("alleen de D2 noemt de middendriehoeken: %s, %s", (naam, stap, sleutel) => {
    expect(uitleg(naam, stap)).toBe(sleutel);
    for (const t of [NL, EN]) expect(t["huitleg.skelet.plaat"]).not.toMatch(/driehoek|triangle|dak|roof/);
  });
  it("een gleuf alleen bij een lade met een lusje", () => {
    expect(uitleg("vb:sieradendoos", "lade.skelet")).toBe("huitleg.skelet.lade");
    expect(uitleg("modulair-lade-halve-maan-rechts@standaard", "lade.skelet")).toBe("huitleg.skelet.ladeZonderGleuf");
    expect(NL["huitleg.skelet.ladeZonderGleuf"]).not.toMatch(/gleuf|lusje/);
    expect(EN["huitleg.skelet.ladeZonderGleuf"]).not.toMatch(/slot|loop/);
  });
  // (nakijker) twee lades in één doos, de ene met een knop: zij had een gleuf in de uitleg en een stap "lusje" zonder lusje (V598)
  it("twee lades, één met een knop: geen gleuf en geen stap 'lusje' bij de lade met de knop", () => {
    const { o, geweigerd } = metGereedschap(modulaireVoorbeelden().find((c) => c.id === "modulair-twee-lades@standaard")!.maak(), { soort: "greep", greep: "knop" } as never, "0.0.0");
    expect(geweigerd).toBe(false);
    const st = handleidingStappen(o, berekenTemplate(o)).filter((s) => /^lade\d\.(skelet|lusje|knop)$/.test(s.id));
    expect(st.map((s) => `${s.id} ${s.uitleg.sleutel}`)).toEqual([
      "lade1.skelet huitleg.skelet.ladeZonderGleuf",
      "lade1.knop huitleg.knop",
      "lade2.skelet huitleg.skelet.lade",
      "lade2.lusje huitleg.lusje",
    ]);
  });
});

describe("V711 (O-095-15, O-095-19): het lusje van elke lade", () => {
  it.each(["vb:sieradendoos", "o5@standaard"])("%s: de snede met de afstand opzij en de hoogte, in de zin en in het beeld", (naam) => {
    const b = beelden(naam, /\.lusje$/)[0]!;
    expect(b.zin.sleutel).toBe("beeld.lusjeSnedeHoogte");
    const front = b.delen.find((d) => d.rol === "actie")!.blok;
    const s = b.richtlijnen[0]!;
    const hoogte = Math.round((s.van[1] - front.min[1]) * 10) / 10;
    expect(b.maten.find((m) => m.naam === "o")!.waarde).toBe(hoogte);
    expect(b.zin.waarden!.o).toBe(String(hoogte).replace(".", ","));
  });
  it("het lusje gaat dubbel door de snede; hoe ver, staat in de zin; de uitleg zegt van waar tot waar je meet", () => {
    const b = beelden("vb:sieradendoos", /\.lusje$/)[1]!;
    expect(tekst(b)).toBe(`Steek het lusje dubbel door de snede: ± ${LUSJE.vrij} mm blijft buiten.`);
    for (const k of ["huitleg.lusje", "huitleg.lusjeFrontplaat"]) {
      expect(NL[k]).toContain("tot het midden van de gleuf");
      expect(EN[k]).toContain("to the middle of the slot");
    }
  });
});

describe("V712 (O-095-16, PH-095-10; voorlopig): de frontplaat droogt onder gewicht op een liggende doos", () => {
  it.each([["095:frontplaat lusje", "voor", "de achterkant"], ["095:lk 3 voor frontplaat", "voor", "de achterkant"]])("%s: frontplaat %s, de doos op %s", (naam, _kant, op) => {
    const b = beelden(naam, /^samen\.frontplaatPassen/).filter((x) => x.zin.sleutel === "beeld.frontplaatDrukken");
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) {
      // de beweging gaat naar de doos toe: bij een frontplaat voor is dat naar achter (−z); daar komt de doos op te liggen
      expect(x.beweging!.richting[2]).toBe(-1);
      expect(tekst(x)).toContain(`Leg de doos op ${op}, gewicht erop.`);
    }
  });
  it.each(["modulair-lade-002@standaard", "modulair-lade-006@groot"])("%s: elke kant heeft haar overkant: de zin volgt de richting van het aandrukken", (id) => {
    const druk = beelden(id, /^samen\.frontplaatPassen/).filter((y) => y.zin.sleutel === "beeld.frontplaatDrukken");
    expect(druk.length).toBeGreaterThan(0);
    for (const x of druk) {
      const r = x.beweging!.richting;
      expect(x.zin.sleutels!.kant, id).toBe(`doosKant.${r[0] < 0 ? "links" : r[0] > 0 ? "rechts" : r[2] < 0 ? "achter" : "voor"}`);
    }
    for (const k of ["voor", "achter", "links", "rechts"]) for (const t of [NL, EN]) expect(t[`doosKant.${k}`]).toBeTruthy();
  });
});

describe("V714 (PH-095-11): een binnenvel wordt aangedrukt, niet omgevouwen", () => {
  it("laag bakje (lk-niveau-boven): de laatste ronde noemt de wand met haar code", () => {
    const z = beelden("modulair-lade-008@klein", /^losseBak\.binnen/).map((b) => tekst(b));
    expect(z.at(-1)).toMatch(/^Druk de lange wand van vel P\d+ aan tegen de andere MC1\.$/);
  });
  it.each(["kraagdoos@standaard", "kraagdoos@klein", "o3@klein", "o3@groot", "modulair-lade-008@klein", "095:lade in een bak"])("%s: geen 'lange zijden om' in een binnenvel, geen zin twee keer", (naam) => {
    for (const s of van(naam).model.stappen.filter((x) => /\.binnen:(?!.*onderzijde|kast)/.test(x.id))) {
      // (0.9.7, stap D, V849; H4: het vel van de losse binnenbodem gaat om de plaat, met de omslag eronder: geen binnenvel)
      if (s.id === "binnenbodem.binnen:bak.binnenbodem") continue;
      const z = s.beelden.filter((b) => !b.vanAchter);
      expect(z.filter((b) => /^beeld\.omslag(Lang|Kort)$/.test(b.zin.sleutel)).map((b) => b.id), s.id).toEqual([]);
      const druk = z.filter((b) => b.soort === "aandrukken").map((b) => tekst(b));
      expect(new Set(druk).size, s.id).toBe(druk.length);
    }
  });
  it("het hoekstukje van het binnenvel van de lade in de losse bak is een flap, geen omslag", () => {
    expect(beelden("095:lade in een bak", /^lade\.binnen/).map((b) => tekst(b)).filter((z) => z.includes("de omslag"))).toEqual([]);
  });
});

describe("V715 (PH-095-15): de knop: elke maat met haar rand", () => {
  it.each(["095:frontplaat knop", "modulair-dekseltje-knop@standaard"])("%s", (naam) => {
    const b = beelden(naam, /\.knop$/)[0]!;
    expect(b.zin.sleutel).toBe("beeld.knop");
    const plaat = b.delen.find((d) => d.rol === "gastheer")!.blok;
    const liggend = plaat.max[1] - plaat.min[1] < 5;
    for (const [naamM, sl] of [["a", "randA"], ["b", "randB"]] as const) {
      const m = b.maten.find((x) => x.naam === naamM)!;
      const as = [0, 1, 2].find((i) => Math.abs(m.van[i]! - m.naar[i]!) > 0.01)!;
      const laag = Math.abs(m.van[as]! - plaat.min[as]!) < 0.01;
      const rand = as === 1 ? (laag ? "onder" : "boven") : !liggend ? "opzij" : as === 0 ? (laag ? "links" : "rechts") : laag ? "achter" : "voor";
      expect(b.zin.sleutels![sl]).toBe(`vanRand.${rand}`);
    }
    for (const k of ["huitleg.knop", "huitleg.knopFrontplaat"]) {
      expect(NL[k]).toMatch(/pen of splitpen.*geen lijm/);
      expect(EN[k]).toMatch(/pin or split pin.*no glue/);
    }
  });
});

describe("V713 (O-096-93), V716 (O-096-96 p): zwenkdoos en sluiting", () => {
  it("de splitpen komt van buiten; dicht en open: de bodem ligt nog zoveel op de rand als het plan zegt", () => {
    const { r } = van("zw:het voorbeeld (leeg)");
    const alle = beelden("zw:het voorbeeld (leeg)", /^samen\./);
    expect(tekst(alle.find((b) => b.zin.sleutel === "beeld.zwenkPenDoos")!)).toMatch(/^Steek van buiten een splitpen/);
    const open = tekst(alle.find((b) => b.zin.sleutel === "beeld.zwenkOpen")!);
    expect(open).toContain(`elke bodem ligt recht, nog ${String(Math.round(r.modulair!.zwenk!.rust * 10) / 10).replace(".", ",")} mm op de rand`);
    expect(NL["huitleg.splitpengat.bak"]).toContain("Het buiteneind is");
    expect(NL["samen.armenOpDoos.uitleg"]).toMatch(/kop van de splitpen zit buiten/);
    expect(NL["huitleg.armLagen"]).toMatch(/\{n\} stroken met dezelfde code.*één eigen vel/);
  });
  it("de vrije lengte van het lipje heeft een eenheid", () => {
    expect(NL["sluiting.regel"]).toMatch(/\{vrij\} mm\.$/);
    expect(EN["sluiting.regel"]).toMatch(/\{vrij\} mm\.$/);
  });
});

describe("V717 (O-096-53, F-2, V673): wat onder de bodem gaat, gaat niet omhoog", () => {
  it.each([["modulair-lade-halve-maan-rechts@standaard", /^lade\.buiten/], ["modulair-twee-lades@standaard", /^bak\.buiten/]] as [string, RegExp][])("%s", (naam, stap) => {
    const b = beelden(naam, stap);
    expect(b.filter((x) => x.zin.sleutel === "beeld.vouwOp").map((x) => x.id)).toEqual([]);
    const onder = b.filter((x) => /^beeld\.omslagOnderBodem/.test(x.zin.sleutel));
    expect(onder.length).toBeGreaterThan(0);
    for (const x of onder) {
      const laagste = Math.min(...x.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok.min[1]));
      // elk actiepaneel ligt plat, onder of op de bodem
      const actie = x.papier.filter((p) => p.actie && !p.geest);
      expect(actie.length).toBeGreaterThan(0);
      for (const p of actie) {
        const ys = p.punten.map((q) => q[1]);
        expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(0.5);
        expect(Math.abs(ys[0]! - laagste)).toBeLessThan(3);
      }
    }
    // een ronde met ook een omslag over de bovenrand noemt beide
    for (const x of b.filter((q) => q.zin.sleutel === "beeld.omslagOnderEnBoven")) {
      const karton = x.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok);
      const [onderkant, bovenkant] = [Math.min(...karton.map((k) => k.min[1])), Math.max(...karton.map((k) => k.max[1]))];
      const ys = x.papier.filter((p) => p.actie && !p.geest).map((p) => p.punten[0]![1]);
      expect(ys.some((y) => Math.abs(y - onderkant) < 3)).toBe(true);
      expect(ys.some((y) => Math.abs(y - bovenkant) < 3)).toBe(true);
    }
    if (naam === "modulair-twee-lades@standaard") expect(b.map((x) => x.zin.sleutel)).toContain("beeld.omslagOnderEnBoven");
  });
});

describe("V718 (O-091-2 nr. 3, 7, 12, 14): bak en inzet", () => {
  it("nr. 3: de wand komt tegen de rand van de bodem: de onderkanten liggen gelijk", () => {
    const b = beelden("modulair-magneetInzet@standaard", /^bak\.skelet/).find((x) => /^beeld\.wand(en)?TegenRand$/.test(x.zin.sleutel))!;
    expect(tekst(b)).toBe("Lijm de zijranden van B1 en B2 en zet ze tegen de rand van A.");
    const { r } = van("modulair-magneetInzet@standaard");
    const laag = (code: string) => r.blokken.filter((x) => x.code === code && x.groep === "bak").map((x) => x.min[1]);
    expect(new Set([...laag("A"), ...laag("B")]).size).toBe(1);
  });
  it("nr. 7 en 12: de plaats van de uitsnede loopt vanaf de rillijnen; nr. 14: de omtrek is over alles", () => {
    const b = beelden("modulair-magneetInzet@standaard", /^inzet\.maken/);
    const [omtrek, uitsnede] = [b[0]!, b.find((x) => x.zin.sleutel === "beeld.inzetUitsnede")!];
    expect(tekst(omtrek)).toMatch(/over alles, met de zijden\.$/);
    expect(tekst(uitsnede)).toMatch(/van de rillijn links \S+, voor \S+\.$/);
    // de maten x en y beginnen op een rillijn
    const ril = uitsnede.richtlijnen.filter((l) => l.ril);
    for (const naam of ["x", "y"]) {
      const m = uitsnede.maten.find((q) => q.naam === naam)!;
      const op = ril.some((l) => [0, 2].some((i) => Math.abs(l.van[i]! - l.naar[i]!) < 1e-6 && Math.abs(l.van[i]! - m.van[i]!) < 1e-6));
      expect(op, naam).toBe(true);
    }
  });
});

it("BC22, H20: elke nieuwe zin heeft ten hoogste 15 woorden, in nl en en", () => {
  for (const naam of ["fp:o5", "modulair-lade-008@klein", "095:frontplaat knop", "095:frontplaat lusje", "zw:het voorbeeld (leeg)", "modulair-magneetInzet@standaard", "modulair-lade-halve-maan-rechts@standaard", "kraagdoos@klein"]) for (const b of beelden(naam, /./)) for (const t of ["nl", "en"] as const) expect(tekst(b, t).split(/\s+/).length, `${naam} ${b.id}: ${tekst(b, t)}`).toBeLessThanOrEqual(15);
});
