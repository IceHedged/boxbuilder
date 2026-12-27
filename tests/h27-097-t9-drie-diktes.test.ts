// Ronde 0.9.7, stap C2, ronde 2: de herstellen na de lezers van de pakketten T9a en T9b, en de fouten uit de combinatie met ronde 1.
// Elke test rekent het beeldmodel na bij karton van 1,5, 2 en 4 mm. De modellen worden buiten de tests gemaakt (W1).
import { describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { getal, vertaal, vul } from "../src/i18n";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { bakBlokken } from "../src/boxbuilder/kern/modulair/romp-los";
import { bc2, bc31 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { voorbeeldRomp } from "../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, matrix087Magneet, matrix095Lades, matrix095Vierkant, modulaireVoorbeelden } from "./helpers/composities";

const DIKTES = [1.5, 2, 4];
type Uit = { o: Ontwerp; r: TemplateResultaat; m: Beeldmodel };
const maak = (o0: Ontwerp, t: number, camera = false): Uit => {
  const n = { ...o0, instellingen: { ...o0.instellingen, t } } as Ontwerp;
  const o = vulBekleding(n, berekenTemplate(n));
  const r = berekenTemplate(o);
  return { o, r, m: maakBeeldmodel(o, r, camera ? {} : { camera: false }).model };
};
const perDikte = (o: () => Ontwerp, camera = false, diktes = DIKTES) => new Map(diktes.map((t) => [t, maak(o(), t, camera)]));
const lijst = [...composities(), ...modulaireVoorbeelden(), ...matrix095Lades(), ...matrix095Vierkant(), ...matrix087Magneet()];
const uitLijst = (id: string) => () => lijst.find((c) => c.id === id)!.maak();

const ZWENK = perDikte(() => voorbeeldRomp("zwenk"), false, [...DIKTES, 3]);
const VENSTER = perDikte(() => voorbeeld("venster"), true);
const SCHRIJF = perDikte(() => voorbeeld("schrijfdoos"), true);
const LUIK = perDikte(() => voorbeeld("luikjes"));
const KAST = perDikte(() => voorbeeld("ladekastje"));
const TOREN = perDikte(() => voorbeeldRomp("ladetoren"));
const VIERKANT = perDikte(uitLijst("modulair-lade-vierkant-2-voor"));
const L20 = perDikte(uitLijst("modulair-lade-020@standaard"));
const BAKKENTOREN = new Map(["klein", "standaard", "groot"].flatMap((k) => DIKTES.map((t) => [`${k} ${t}`, maak(uitLijst(`bakkentoren@${k}`)(), t)] as const)));
const SMAL = new Map(DIKTES.map((t) => [t, maak(uitLijst("modulair-mg-070@klein")(), t, true)]));

const alle = (m: Beeldmodel): Beeld[] => m.stappen.flatMap((s) => s.beelden);
const met = (u: Uit, re: RegExp): Beeld[] => alle(u.m).filter((b) => re.test(b.zin.sleutel));
const tekst = (b: Beeld, taal: "nl" | "en" = "nl") => zinTekst({ t: (s: string, w?: Record<string, string>) => vul(vertaal(taal, s as never), w ?? {}), g: (n: number) => getal(taal, n) }, b.zin);
const max = (p: readonly (readonly number[])[], i: number) => Math.max(...p.map((q) => q[i]!));
const min = (p: readonly (readonly number[])[], i: number) => Math.min(...p.map((q) => q[i]!));

describe("V788 (O-096-83 (1); HL6, ZN2): het vel om een arm, ook bij dik karton", () => {
  it.each([...ZWENK.keys()])("t = %s: een lange zijde, de andere, dan de korte; 1, 1 en 4 vouwen", (t) => {
    const b = met(ZWENK.get(t)!, /^beeld\.omslag(LangEen|LangAnder|Kort)$/).slice(0, 3);
    expect(b.map((x) => x.zin.sleutel)).toEqual(["beeld.omslagLangEen", "beeld.omslagLangAnder", "beeld.omslagKort"]);
    // (gemeten bij 3 en 4 mm: hier stond 1, 2 en 3: de strook van een lange zijde was het basispaneel)
    expect(b.map((x) => x.vouwen!.length)).toEqual([1, 1, 4]);
  });
});

describe("V790 (O-4): de loep van de hoekvouw staat op een hoek", () => {
  it.each(DIKTES)("t = %s: het midden van de loep ligt binnen 30 mm van een hoek van het actiedeel", (t) => {
    const b = [VENSTER, SCHRIJF].flatMap((k) => met(k.get(t)!, /^beeld\.omslagKort$/)).filter((x) => x.loep);
    expect(b.length).toBeGreaterThan(0);
    for (const x of b) {
      const p = x.delen.filter((d) => d.rol === "actie" && !d.geest).flatMap((d) => [d.blok.min, d.blok.max]);
      const q = p.length ? p : x.papier.filter((y) => y.actie).flatMap((y) => y.punten);
      const af = [0, 1, 2].map((i) => Math.min(Math.abs(x.loep!.midden[i]! - min(q, i)), Math.abs(x.loep!.midden[i]! - max(q, i))));
      expect(Math.hypot(...af), x.id).toBeLessThanOrEqual(30);
    }
  });
});

describe("V782 (SC6 c, V428): de flappen van een steun horen bij die steun", () => {
  it.each(DIKTES)("t = %s: elke flap in het lijmbeeld is vast op een steun uit dat beeld, en raakt hem", (t) => {
    let n = 0;
    for (const u of [VENSTER, LUIK, SCHRIJF].map((k) => k.get(t)!)) for (const b of met(u, /^beeld\.steun(en)?LijmFlappen$/)) for (const p of b.papier.filter((x) => x.lijm)) {
      n++;
      const steun = b.delen.find((d) => p.vastOp === `${d.blok.id}#0`)?.blok;
      expect(steun, `${b.id} ${p.id}`).toBeDefined();
      expect(p.punten.some((q) => [0, 1, 2].every((i) => q[i]! >= steun!.min[i]! - 1 && q[i]! <= steun!.max[i]! + 1)), `${b.id} ${p.id}`).toBe(true);
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe("V781 (G-14): de wrijfpijlen op steunen vallen niet over elkaar", () => {
  it.each(DIKTES)("t = %s: elke wrijfpijl ligt boven een steun, en 10 mm of meer van de volgende", (t) => {
    let n = 0;
    for (const u of [VENSTER, LUIK, SCHRIJF].map((k) => k.get(t)!)) for (const b of met(u, /^beeld\.steunAan(Meer)?(Tb)?$/)) {
      n++;
      const m = b.pijlen.filter((p) => p.soort === "zigzag").map((p) => [0, 1, 2].map((i) => (p.van[i]! + p.naar[i]!) / 2));
      for (const [i, p] of m.entries()) for (const q of m.slice(i + 1)) expect(Math.hypot(...p.map((x, k) => x - q[k]!)), b.id).toBeGreaterThan(10);
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe("V784 (O-096-76; LK1): ladeplanken op hun mal", () => {
  it.each(DIKTES)("t = %s: de zin noemt één mal per plank; bij meer dan vier planken geen maat over de planken", (t) => {
    for (const u of [KAST, TOREN].map((k) => k.get(t)!)) for (const b of met(u, /^beeld\.ladeplankenOpMal/)) {
      const n = Number(b.zin.waarden!.n);
      expect(b.delen.filter((d) => d.rol === "actie" && !d.geest).length).toBeGreaterThanOrEqual(n);
      expect(tekst(b)).toMatch(/elk op een (eigen )?mal/);
      expect(tekst(b).split(/\s+/).length).toBeLessThanOrEqual(15);
      if (n > 4) expect(b.maten, b.id).toEqual([]);
    }
  });
});

describe("V798 (TS1): twee wanden tegenover elkaar heten allebei lang, of allebei kort", () => {
  const rollen = (u: Uit) => u.m.stappen.find((s) => /^bak\.buiten/.test(s.id))!.beelden.filter((b) => /^beeld\.strook(Begin|Wand)(Gelijk)?$/.test(b.zin.sleutel));
  it.each(DIKTES)("t = %s: een bak van 184 × 224: wand 1 en 3 gelijk, wand 2 en 4 gelijk", (t) => {
    const b = rollen(L20.get(t)!);
    const w = b.map((x) => JSON.stringify(x.zin).match(/langeWand|korteWand/)?.[0]);
    expect(w).toHaveLength(4);
    expect(w.every(Boolean)).toBe(true);
    expect([w[2], w[3]]).toEqual([w[0], w[1]]);
    expect(w[0]).not.toBe(w[1]);
  });
  it.each(DIKTES)("t = %s: een vierkante bak: geen 'lang' en geen 'kort', wel het nummer en de plaat", (t) => {
    const b = rollen(VIERKANT.get(t)!);
    expect(b.length).toBeGreaterThan(2);
    for (const x of b) for (const taal of ["nl", "en"] as const) {
      expect(tekst(x, taal)).not.toMatch(/lange|korte|long|short/);
      expect(tekst(x, taal)).toContain(String(x.zin.waarden!.plaat));
    }
  });
});

describe("V800 (F7, O-096-74 (5)): de plaats van de sneden bij de Bakkentoren", () => {
  it.each([...BAKKENTOREN.keys()])("%s: de maat p loopt omhoog; de zin zegt 'van onder/boven', niet 'van opzij'", (k) => {
    const b = met(BAKKENTOREN.get(k)!, /^beeld\.snedenPlaats/)[0]!;
    const p = b.maten.find((x) => x.naam === "p")!;
    const d = [0, 1, 2].map((i) => Math.abs(p.naar[i]! - p.van[i]!));
    expect(d.indexOf(Math.max(...d))).toBe(1);
    expect(tekst(b)).toMatch(/van onder\/boven/);
    expect(tekst(b, "en")).toMatch(/from top\/bottom/);
    expect(tekst(b)).not.toMatch(/opzij/);
  });
});

describe("V809 (PH-095-22): de lade eruit, en alleen leeg als er iets in zit", () => {
  it.each(DIKTES)("t = %s: 'maak haar leeg' alleen bij de lade met een losse bak", (t) => {
    const u = KAST.get(t)!;
    const losse = new Set(bakBlokken(u.r).flat());
    let n = 0;
    for (const s of u.m.stappen.filter((x) => /^lade\d*\.knop$/.test(x.id))) {
      const passen = u.m.stappen.find((x) => x.id === `samen.ladePassen.${s.id.split(".")[0]}`)!;
      const vol = passen.beelden.some((b) => b.delen.some((d) => d.rol === "actie" && losse.has(d.blok.id)));
      expect(s.nodig.notities![0]!.sleutel, s.id).toBe(vol ? "nodig.ladeEruitLeeg" : "nodig.ladeEruit");
      n += vol ? 10 : 1;
    }
    expect(n).toBe(11);
    expect(nl["nodig.ladeEruit"]).not.toMatch(/leeg/);
    expect(en["nodig.ladeEruit"]).not.toMatch(/empty/);
  });
});

describe("V816 met V755 (BC31, KP4): het vel om de scharniersteun van een klep", () => {
  it.each(DIKTES)("t = %s: de klep komt niet op haar rand; staat het geheel rechtop op te weinig karton (1,5 mm), dan zegt de zin: til het deel op", (t) => {
    const u = SMAL.get(t)!;
    const s = u.m.stappen.find((x) => x.id.endsWith("klep.scharniersteun"))!;
    const b = s.beelden.filter((x) => /[fF]lappen/.test(x.zin.sleutel));
    // (V102: bij 2 en 4 mm beslaan de onderranden samen 100 mm² of meer, en het geheel staat)
    if (t === 1.5) for (const x of b) expect(x.zin.sleutel).toBe("beeld.flappenPlat");
    expect(bc31({ ...u.m, stappen: [s] } as Beeldmodel)).toEqual([]);
  });
});

describe("O-097-9 (MR20, V812): platte lussen staan achteraan in de lijst", () => {
  const DRIE = perDikte(uitLijst("modulair-drie-niveaus@standaard"), true);
  it.each(DIKTES)("t = %s (V781): een lage steun tegen een hoge: één wrijfpijl per paar, en de twee maten op twee lijnen (BC39)", (t) => {
    const m = DRIE.get(t)!.m;
    const b = alle(m).find((x) => /^beeld\.steunAanMeer/.test(x.zin.sleutel))!;
    expect(b.pijlen.filter((p) => p.soort === "zigzag")).toHaveLength(2);
    const [h1, h2] = b.maten.filter((x) => x.naam === "h");
    expect(Math.hypot(h1!.van[0] - h2!.van[0], h1!.van[2] - h2!.van[2])).toBeGreaterThan(8);
  });
  it.each(DIKTES)("t = %s: na de eerste platte lus komt geen ander karton (anders valt een oranje rand half weg)", (t) => {
    let n = 0;
    for (const b of alle(DRIE.get(t)!.m)) {
      const i = b.delen.findIndex((d) => d.blok.id.endsWith(":plat"));
      if (i < 0) continue;
      n++;
      expect(b.delen.slice(i).filter((d) => d.blok.materiaal === "karton").map((d) => d.blok.id), b.id).toEqual([]);
    }
    expect(n).toBeGreaterThan(0);
  });
});

describe("V789 (O-3, BC2): het hele vel is alleen actiedeel als het te zien is", () => {
  const DEK = perDikte(() => voorbeeld("dekDeurWand"), true);
  it.each(DIKTES)("t = %s: 'Leg vel … op DE1' haalt 60 % zicht", (t) => {
    const m = DEK.get(t)!.m;
    const s = m.stappen.filter((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.velOpPlaat"));
    expect(s.length).toBeGreaterThan(0);
    expect(bc2({ ...m, stappen: s } as Beeldmodel)).toEqual([]);
  });
});
