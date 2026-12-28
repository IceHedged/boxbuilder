// Plan 0.9.8, TT7: de illustraties van het hoofdmenu (hoofdstuk 5).
// (a) BK5: de zetten van het boek zijn de reeks van src/stab/kern voor het patroon van BK4;
// (b) BK4: het patroon is het bestand van de mockup; (c) de tijdlijnen zijn zuiver, met de ruststand aan het begin
// en het eind (BK7, DS4, AN2); (d) IL2, TH5, DS3: de bron heeft geen eigen kleur, geen kennis van het thema,
// geen vaste reeks en geen sluiting in beeld; (e) IL5: het stilstaande SVG-beeld.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { holesOf } from "../../src/stab/kern/patroon";
import { formatText, write } from "../../src/stab/kern/reeks";
import { boekCams, tekenBoek } from "../../src/start/illustratie/boek";
import { doosCams } from "../../src/start/illustratie/doos";
import { rustSvg } from "../../src/start/illustratie/index";
import { boekPad, boekPatroon, bouwPad, padPunt, reeksUitKern, type Zet } from "../../src/start/illustratie/pad";
import { alsSvg, BREEDTE, HOOGTE, leesPalet, meng3, Tekenaar, tint, type Palet } from "../../src/start/illustratie/tekenaar";
import {
  boekDuur,
  boekRust,
  boekStaat,
  boekTerug,
  DOOS_N,
  DOOSDELEN,
  doosDuur,
  doosRust,
  doosStaat,
  doosTerug,
  NAAI_S,
  TERUG_S,
} from "../../src/start/illustratie/tijdlijn";

const MOCKUP = "docs/0.9.8/mockup/";
const BRON = "src/start/illustratie/";
const lees = (p: string) => readFileSync(p, "utf8");

describe("TT7 (a), BK5: de naaivolgorde komt uit de kern", () => {
  const inst = boekPatroon();
  const stappen = write(inst);

  it("de reeks van de kern is letter voor letter de reeks van de toolkit (W5)", () => {
    expect(formatText(inst, stappen)).toBe(lees(MOCKUP + "yotsume-toji_sequence_210.txt").replaceAll("\r\n", "\n"));
  });

  it("6 stappen en 6 omslagen", () => {
    expect(stappen).toHaveLength(6);
    expect(stappen.reduce((n, st) => n + st.wrap_data.length, 0)).toBe(6);
    expect(inst.wraps).toHaveLength(6);
  });

  it("de zetten: in 1, rug, kop; uit 2; in 3; uit 4, rug, staart; in 3, rug; uit 2, rug; van 2 naar 1 en afbinden", () => {
    const verwacht: Zet[] = [
      { soort: "in", gat: 1 },
      { soort: "rug" },
      { soort: "kop" },
      { soort: "uit", gat: 2 },
      { soort: "in", gat: 3 },
      { soort: "uit", gat: 4 },
      { soort: "rug" },
      { soort: "staart" },
      { soort: "in", gat: 3 },
      { soort: "rug" },
      { soort: "uit", gat: 2 },
      { soort: "rug" },
      { soort: "bind", gat: 1 },
    ];
    expect(reeksUitKern(stappen, inst.knot)).toEqual(verwacht);
    expect(boekPad().zetten).toEqual(verwacht);
  });

  it("elke zet van de illustratie is een stap of een omslag van de kern, in dezelfde volgorde", () => {
    const zetten = reeksUitKern(stappen);
    const uitKern = stappen.flatMap((st) => [`${st.verb} ${st.hole}`, ...st.wrap_data.map((w) => w.kind)]);
    const naam = { in: "enter", uit: "exit", rug: "spine", kop: "head", staart: "tail", bind: "tie" } as const;
    expect(zetten.map((z) => ("gat" in z ? `${naam[z.soort]} ${z.gat}` : naam[z.soort]))).toEqual(uitKern);
  });

  it("BK4: de gaten van de weg zijn de gaten van het patroon; gat 1 is het bovenste; de knoop zit in gat 1", () => {
    const pad = boekPad();
    expect([...pad.gaten]).toEqual([...holesOf(inst)]);
    expect([...pad.gaten.values()].map((g) => g[0])).toEqual([21, 77, 133, 189]); // mm van de kop
    expect([...pad.gaten.values()].every((g) => g[1] === 15)).toBe(true); // mm van de rug
    expect(pad.knoop).toBe(1);
    expect(inst.knot).toBe(1);
    // de weg begint in gat 1 op de voorkant en eindigt daar (afbinden van 2 naar 1)
    const begin = padPunt(pad, 0).p;
    const eind = padPunt(pad, pad.totaal).p;
    expect(begin).toEqual(eind);
    expect(begin[1]).toBe(210 - 21);
  });

  it("de weg volgt het patroon: een ander patroon geeft een andere weg", () => {
    const ander = { ...inst, wraps: inst.wraps.filter((w) => w.kind === "spine") };
    expect(bouwPad(ander).zetten.some((z) => z.soort === "kop" || z.soort === "staart")).toBe(false);
    expect(bouwPad(ander).totaal).toBeLessThan(boekPad().totaal);
  });
});

describe("TT7 (b), BK4: het patroon", () => {
  it("yotsume-toji.json is het bestand van de mockup, ongewijzigd", () => {
    expect(lees(BRON + "yotsume-toji.json")).toBe(lees(MOCKUP + "yotsume-toji_pattern.json"));
  });
});

describe("TT7 (c): de tijdlijnen zijn zuiver", () => {
  const B = boekCams(600, 340);
  const D = doosCams(600, 340);

  it("het boek: staat(0) en staat(einde) zijn de ruststand", () => {
    expect(boekStaat(0, B)).toEqual(boekRust(B));
    expect(boekStaat(boekDuur(), B)).toEqual(boekRust(B));
    expect(boekStaat(boekDuur() + 5, B)).toEqual(boekRust(B));
    expect(boekStaat(-1, B)).toEqual(boekRust(B));
  });

  it("de doos: staat(0) en staat(einde) zijn de ruststand", () => {
    expect(doosStaat(0, D)).toEqual(doosRust(D));
    expect(doosStaat(doosDuur(), D)).toEqual(doosRust(D));
    expect(doosStaat(doosDuur() + 5, D)).toEqual(doosRust(D));
  });

  it("dezelfde tijd geeft dezelfde staat", () => {
    for (const t of [0.3, 2, 4, 6.5, 8]) expect(boekStaat(t, B)).toEqual(boekStaat(t, B));
    for (const t of [0.3, 1, 3, 5]) expect(doosStaat(t, D)).toEqual(doosStaat(t, D));
  });

  it("BK7: naaien ongeveer 4,5 s, alles samen ongeveer 9 s", () => {
    expect(NAAI_S).toBeGreaterThanOrEqual(4);
    expect(NAAI_S).toBeLessThanOrEqual(5);
    expect(boekDuur()).toBeGreaterThanOrEqual(8);
    expect(boekDuur()).toBeLessThanOrEqual(10);
  });

  it("DS4: de doos duurt ongeveer 6 s", () => {
    expect(doosDuur()).toBeGreaterThanOrEqual(5);
    expect(doosDuur()).toBeLessThanOrEqual(7);
  });

  it("BK6: tijdens het naaien groeit de draad van niets tot de hele weg, met de naald erbij", () => {
    const pad = boekPad();
    const begin = boekStaat(0.95, B);
    const midden = boekStaat(3, B);
    const eind = boekStaat(0.9 + NAAI_S - 0.01, B);
    expect(begin.tau).toBeLessThan(midden.tau);
    expect(midden.tau).toBeLessThan(eind.tau);
    expect(eind.tau).toBeLessThanOrEqual(pad.totaal);
    expect(midden.naald).toBe(1);
    expect(midden.open).toBe(0);
    // (5) het voorplat is open na het naaien
    expect(boekStaat(7, B).open).toBeGreaterThan(90);
  });

  it("DS2: de delen komen één voor één, in de volgorde van het plan; daarna sluit de kast", () => {
    expect(DOOSDELEN).toEqual(["bodemplaat", "rug", "deksel", "voorklep", "bakbodem", "achterwand", "linkerwand", "rechterwand", "voorwand"]);
    expect(DOOS_N).toBe(9);
    const leeg = doosStaat(0.6, D);
    expect(leeg.k.every((x) => x === 0)).toBe(true);
    const half = doosStaat(2.4, D);
    for (let i = 1; i < DOOS_N; i++) expect(half.k[i]!).toBeLessThanOrEqual(half.k[i - 1]!);
    expect(half.k[0]).toBe(1);
    expect(half.k[DOOS_N - 1]).toBe(0);
    expect(half.a).toEqual([0, 0, 0]); // de kast ligt nog open
    const sluit = doosStaat(5.6, D);
    expect(sluit.k.every((x) => x === 1)).toBe(true);
    expect(sluit.a[0]).toBeGreaterThan(sluit.a[2]); // eerst de rug, het laatst de voorklep
  });

  it("AN2: het terugmengen duurt 0,55 s en eindigt in de ruststand", () => {
    expect(TERUG_S).toBe(0.55);
    for (const t of [0.5, 3, 6, 7.5]) {
      const van = boekStaat(t, B);
      expect(boekTerug(van, B, 0)).toEqual(van);
      expect(boekTerug(van, B, TERUG_S)).toEqual(boekRust(B));
      const half = boekTerug(van, B, TERUG_S / 2);
      expect(half.naald).toBeLessThanOrEqual(van.naald);
    }
    for (const t of [0.4, 2, 4, 6]) {
      const van = doosStaat(t, D);
      expect(doosTerug(van, D, 0)).toEqual(van);
      expect(doosTerug(van, D, TERUG_S)).toEqual(doosRust(D));
    }
  });
});

describe("TT7 (d): de bron van de illustraties", () => {
  const bestanden = readdirSync(BRON).filter((n) => n.endsWith(".ts"));
  const bron = bestanden.map((n) => [n, lees(BRON + n)] as const);

  it("de vier bestanden van het plan staan er", () => {
    for (const n of ["tekenaar.ts", "boek.ts", "doos.ts", "tijdlijn.ts", "index.ts"]) expect(bestanden).toContain(n);
  });

  it("IL2, TH6: geen kleur buiten het thema (geen hex, geen rgb(, geen hsl()", () => {
    for (const [n, tekst] of bron) {
      expect(tekst.match(/#[0-9a-fA-F]{3,8}\b/g) ?? [], n).toEqual([]);
      expect(tekst.match(/\b(rgba?|hsla?)\(/g) ?? [], n).toEqual([]);
    }
  });

  it("TH5: de illustratie kent het thema niet", () => {
    for (const [n, tekst] of bron) expect(tekst.match(/donker|dark|data-thema|prefers-color-scheme/gi) ?? [], n).toEqual([]);
  });

  it("IN4: alleen de tekenaar leest de kleuren, met themaKleur; de illustratie luistert naar themaGewijzigd", () => {
    expect(bron.filter(([, tekst]) => tekst.includes("themaKleur(")).map(([n]) => n)).toEqual(["tekenaar.ts"]);
    expect(lees(BRON + "index.ts")).toContain("themaGewijzigd(");
  });

  it("BK5: geen vaste reeks en geen eigen tabel van gaten", () => {
    for (const [n, tekst] of bron) {
      expect(tekst.match(/REEKS|HOLES/g) ?? [], n).toEqual([]);
      // een lijst als [["in", 1], ["r"], …] of [{ soort: "in", gat: 1 }, …]
      expect(tekst.match(/\[\s*["'](in|uit|bind|enter|exit)["']\s*,\s*\d/g) ?? [], n).toEqual([]);
      expect(tekst.match(/gat:\s*\d/g) ?? [], n).toEqual([]);
      expect(tekst.match(/\b(21|77|133|189)\b/g) ?? [], n).toEqual([]);
    }
    const pad = lees(BRON + "pad.ts");
    expect(pad).toContain('from "../../stab/kern/patroon"');
    expect(pad).toContain('from "../../stab/kern/reeks"');
  });

  it("DS3: geen magneten in beeld", () => {
    for (const [n, tekst] of bron) expect(tekst.match(/magne/gi) ?? [], n).toEqual([]);
  });

  it("IL3: de percentages van het licht staan op één plaats", () => {
    const tekenaar = lees(BRON + "tekenaar.ts");
    expect(tekenaar).toMatch(/const LICHT_OP = 0\.42;/);
    expect(tekenaar).toMatch(/const LICHT_AF = 0\.5;/);
    for (const [n, tekst] of bron) if (n !== "tekenaar.ts") expect(tekst.match(/LICHT_(OP|AF|DREMPEL)/g) ?? [], n).toEqual([]);
  });
});

describe("TT7 (e), IL5: het stilstaande SVG-beeld", () => {
  const hex = (k: readonly number[]) => "#" + k.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");

  for (const soort of ["boek", "doos"] as const) {
    it(`rustSvg("${soort}") is een SVG van 600 × 340 met veelhoeken, zonder NaN`, () => {
      const svg = rustSvg(soort);
      expect(svg.startsWith("<svg ")).toBe(true);
      expect(svg.endsWith("</svg>")).toBe(true);
      expect(svg).toContain('viewBox="0 0 600 340"');
      expect(svg).toContain('aria-hidden="true"');
      expect((svg.match(/<polygon /g) ?? []).length).toBeGreaterThan(20);
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
      // elk punt ligt in de buurt van het vlak
      const getallen = [...svg.matchAll(/points="([^"]+)"/g)].flatMap((m) => m[1]!.split(/[ ,]/).map(Number));
      expect(getallen.every((x) => Number.isFinite(x) && x > -50 && x < 650)).toBe(true);
      expect(svg.length).toBeLessThan(200_000);
    });
  }

  it("IL2: zonder DOM de lichte kleuren; de draad en het etiket zijn vermiljoen", () => {
    const palet = leesPalet();
    expect(hex(palet.papier)).toBe("#faf5ea");
    expect(hex(palet.inkt)).toBe("#2a2620");
    expect(hex(palet.hoog)).toBe("#faf5ea");
    expect(hex(tint(palet, 0))).toBe("#faf5ea");
    expect(hex(tint(palet, 1))).toBe("#2a2620");
    expect(rustSvg("boek")).toContain(`fill="${hex(palet.vermiljoen)}"`);
    expect(rustSvg("doos")).toContain(`fill="${hex(palet.vermiljoen)}"`);
  });

  // IN7: de tekenaar met papier en inkt gewisseld (zoals in donker). Dit bewaakt de tekenaar; dat het hoofdmenu na
  // themaGewijzigd opnieuw tekent, bewaken tests/start/hoofdmenu.test.ts en tests/ui/thema.spec.ts.
  describe("IN7: met papier en inkt gewisseld is het boek licht en het vlak donker", () => {
    const licht = leesPalet();
    const donker: Palet = { ...licht, papier: licht.inkt, inkt: licht.papier, vlak: meng3(licht.inkt, licht.papier, 0.04) };
    const helder = (k: readonly number[]) => 0.2126 * k[0]! + 0.7152 * k[1]! + 0.0722 * k[2]!;
    const svgMet = (palet: Palet) => {
      const C = boekCams(BREEDTE, HOOGTE);
      const R = new Tekenaar();
      R.begin(C.rust, palet);
      tekenBoek(R, boekRust(C));
      return alsSvg(R, BREEDTE, HOOGTE);
    };
    /** de gemiddelde helderheid van de tekening, gewogen naar het oppervlak van elke veelhoek */
    const gemiddeld = (svg: string) => {
      let som = 0;
      let vlak = 0;
      for (const groep of svg.matchAll(/<g fill="#([0-9a-f]{6})"[^>]*>(.*?)<\/g>/g)) {
        const kleur = [0, 2, 4].map((i) => Number.parseInt(groep[1]!.slice(i, i + 2), 16));
        for (const veelhoek of groep[2]!.matchAll(/points="([^"]+)"/g)) {
          const p = veelhoek[1]!.split(" ").map((q) => q.split(",").map(Number) as [number, number]);
          let a = 0;
          for (let i = 0; i < p.length; i++) a += p[i]![0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * p[i]![1];
          som += (Math.abs(a) / 2) * helder(kleur);
          vlak += Math.abs(a) / 2;
        }
      }
      return som / vlak;
    };

    it("het palet zonder argument is het lichte palet (zelfde SVG als rustSvg)", () => {
      expect(svgMet(licht)).toBe(rustSvg("boek"));
    });
    it("de tekening verschilt, en de kaft is lichter dan het vlak (in licht: donkerder)", () => {
      const [a, b] = [svgMet(licht), svgMet(donker)];
      expect(b).not.toBe(a);
      expect(helder(donker.vlak)).toBeLessThan(helder(licht.vlak));
      expect(gemiddeld(a)).toBeLessThan(helder(licht.vlak) - 60);
      expect(gemiddeld(b)).toBeGreaterThan(helder(donker.vlak) + 60);
      // het accent wisselt niet (TH2)
      expect(b).toContain(`fill="${hex(donker.vermiljoen)}"`);
    });
  });
});
