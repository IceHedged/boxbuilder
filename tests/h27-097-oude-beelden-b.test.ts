// 0.9.7, stap C2, mechanisme T9 "beelden van oude recepten", tweede helft (V793 … V809): elke test rekent het beeld uit de
// kern na: waar ligt het deel, welke code staat op de tekening, en komt de maat uit de zin overeen met de meetkunde.
import { beforeAll, describe, expect, it } from "vitest";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { getal, vertaal, vul } from "../src/i18n";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import type { Blok3D } from "../src/boxbuilder/kern/ruimte";
import { referentieKaarten } from "../scripts/referenties";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { LIJMVLAK } from "../src/boxbuilder/kern/bouwstenen/sluiting";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { bolleBoog } from "../src/boxbuilder/teken/beeld";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { composities, gereedschapReeksen086, matrix095Lades, modulaireVoorbeelden } from "./helpers/composities";

const [DUIM, L12, L32, REEKS] = ["modulair-bak-duim@standaard", "modulair-lade-012@klein", "modulair-lade-032@klein", "modulair-reeks086-087@standaard"];

type Uit = { o: Ontwerp; r: TemplateResultaat; model: Beeldmodel };
const lijst = () => [...modulaireVoorbeelden(), ...composities(), ...matrix095Lades(), ...gereedschapReeksen086()];
const klaar = new Map<string, Uit>();
const van = (naam: string): Uit => {
  if (!klaar.has(naam)) {
    const o = naam.startsWith("vb:") ? structuredClone(referentieKaarten().find((k) => [naam.slice(3), `modulair-${naam.slice(3)}`].includes(k.naam))!.o) : lijst().find((c) => c.id === naam)!.maak();
    const r = berekenTemplate(o);
    klaar.set(naam, { o, r, model: maakBeeldmodel(o, r, { camera: false }).model });
  }
  return klaar.get(naam)!;
};
const beelden = (naam: string, stap: RegExp): Beeld[] => van(naam).model.stappen.filter((s) => stap.test(s.id)).flatMap((s) => s.beelden);
const met = (naam: string, stap: RegExp, zin: string): Beeld[] => beelden(naam, stap).filter((b) => b.zin.sleutel === zin);
const tekst = (b: Beeld, taal: "nl" | "en" = "nl") => zinTekst({ t: (s: string, w?: Record<string, string>) => vul(vertaal(taal, s as never), w ?? {}), g: (n: number) => getal(taal, n) }, b.zin);
const lengte = (m: { van: readonly number[]; naar: readonly number[] }) => Math.hypot(...[0, 1, 2].map((i) => m.naar[i]! - m.van[i]!));
const codes = (b: Beeld) => new Set(b.delen.map((d) => d.blok.code).filter(Boolean));

// (het rekenen van de ontwerpen staat hier, niet in een test: W1)
beforeAll(() => {
  for (const n of ["vb:ladekastje", "vb:toren", "vb:theedoos", "vb:zwenkdoos", "vb:ladetoren", "vb:sieradendoos", "vb:magneetPen", "vb:chitsu-B", "vb:materiaal", DUIM, L12, L32, REEKS]) van(n);
}, 60000);

const midden = (z: Pick<Blok3D, "min" | "max">, i: number) => (z.min[i]! + z.max[i]!) / 2;

describe("de strook om een bak met een opening", () => {
  it("V793 (O-095-22): elke wand heeft een eigen beeld, ook bij een lade zonder keuze van 0.9.5", () => {
    const wanden = met(L32, /^bak\.buiten/, "beeld.strookWand");
    expect(wanden.map((b) => b.zin.waarden!.n)).toEqual([2, 3, 4]);
    // elk beeld draait één hoek om: één vouw, en het stuk aan de vorige kant ligt al (geen actie meer)
    for (const b of wanden) expect(b.vouwen!.length).toBe(1);
  });
  it("V798 (O-096-75, O-096-92 (2)): de zin noemt de plaat waar dit stuk van de strook op komt", () => {
    for (const n of [L32, "vb:ladekastje", "vb:toren"]) {
      const platen = beelden(n, /bak\.buiten:/).filter((b) => /strook(Begin|Wand)(Gelijk)?$/.test(b.zin.sleutel));
      expect(platen.length).toBeGreaterThan(2);
      for (const b of platen) {
        const plaat = b.zin.waarden!.plaat as string;
        expect(codes(b).has(plaat), `${n} ${b.id}`).toBe(true);
        const actie = b.papier.filter((p) => p.actie && p.kaal).at(-1) ?? b.papier.filter((p) => p.actie).at(-1)!;
        // het vel ligt binnen 1 mm van een blok met die code
        const af = Math.min(...b.delen.filter((d) => d.blok.code === plaat).map((d) => Math.hypot(...[0, 1, 2].map((i) => { const m = actie.punten.reduce((t, q) => t + q[i]!, 0) / actie.punten.length; return Math.max(d.blok.min[i]! - m, 0, m - d.blok.max[i]!); }))));
        if (b.zin.sleutel.startsWith("beeld.strookWand")) expect(af, `${n} ${b.id} ${plaat}`).toBeLessThan(1);
        for (const t of ["nl", "en"] as const) {
          expect(tekst(b, t)).toContain(plaat);
          expect(tekst(b, t).split(/\s+/).length).toBeLessThanOrEqual(15);
        }
      }
    }
    expect(tekst(met("vb:ladekastje", /^bak\.buiten/, "beeld.strookBegin")[0]!)).toMatch(/^Leg het begin van de strook buiten tegen de korte wand C \(vel P1\)\.$/);
  });
});

describe("de losse bak met een duimgat", () => {
  it("V794 (PH-095-1): de band gaat ook zonder lade per wand om de bak, en geen beeld draait twee hoeken om", () => {
    const b = beelden(DUIM, /^losseBak\.buiten/).filter((x) => /band|overlap/.test(x.zin.sleutel));
    // (was één beeld "bandOmHoeken" voor drie wanden)
    expect(b.map((x) => x.zin.sleutel)).toEqual(["bandBegin", "overlap", "bandOmHoek", "bandOmHoek", "bandOmHoekAnder"].map((k) => `beeld.${k}`));
    for (const x of b.slice(1)) expect(x.vouwen!.length, x.id).toBe(1);
    for (const x of b.filter((y) => /band/.test(y.zin.sleutel))) expect(codes(x).has(x.zin.waarden!.plaat as string)).toBe(true);
  });
  it.each([DUIM, "vb:ladekastje"])("V795 (PH-095-19) %s: de bak staat op zijn vel als de boog wordt ingesneden", (n) => {
    const alle = beelden(n, /^losseBak\.buiten/);
    const boog = alle.filter((b) => /boog(Insnijden|Omvouwen)$/.test(b.zin.sleutel));
    expect(boog.length).toBe(2);
    const vorige = alle[alle.indexOf(boog[0]!) - 1]!;
    expect(vorige.zin.sleutel).toBe("beeld.opVelSkelet");
    const onder = (b: Beeld) => Math.min(...b.delen.map((d) => d.blok.min[1]!));
    const eind = onder(vorige) + vorige.beweging!.eind[1]! - vorige.beweging!.begin[1]!;
    for (const b of boog) expect(onder(b)).toBeCloseTo(eind, 5);
    expect(onder(vorige)).toBeGreaterThan(eind + 1);
  });
});

describe("de frontplaat en de strook boven de lade", () => {
  it("V796 (O-095-21): de wachtende frontplaat staat voor de doos, niet ernaast", () => {
    const b = met(L12, /frontplaatPassen/, "beeld.frontplaatLijm")[0]!;
    const plaat = b.delen.filter((d) => d.blok.code === "LF1").map((d) => d.blok);
    const doos = b.delen.filter((d) => d.blok.code !== "LF1").map((d) => d.blok);
    const [voor, links, rechts] = [Math.max(...doos.map((z) => z.max[2]!)), Math.min(...doos.map((z) => z.min[0]!)), Math.max(...doos.map((z) => z.max[0]!))];
    for (const z of plaat) {
      expect(z.min[2]!).toBeCloseTo(voor + 20, 5);
      expect(z.min[0]!).toBeGreaterThanOrEqual(links - 1e-6);
      expect(z.max[0]!).toBeLessThanOrEqual(rechts + 1e-6);
    }
  });
  it("V797 (O-095-26): de spiegel van de strook ligt binnen in de bak, ook links en achter", () => {
    const b = met(REEKS, /^bak\.binnen:spiegel\.strook/, "beeld.velOpPlaat")[0]!;
    const blok = (code: string) => b.delen.find((d) => d.blok.code === code)!.blok;
    const [wb, bodem] = [blok("WB1"), blok("A")];
    // de as haaks op de strook; de bodem ligt aan de binnenkant
    const as = ([0, 1, 2] as (0 | 1 | 2)[]).sort((p, q) => wb.max[p]! - wb.min[p]! - (wb.max[q]! - wb.min[q]!))[0]!;
    const binnen = Math.sign(midden(bodem, as) - midden(wb, as));
    const vel = b.papier.filter((p) => p.actie).map((p) => p.punten.reduce((t, q) => t + q[as]!, 0) / p.punten.length);
    const plat = b.papier.find((p) => p.actie)!;
    expect(vel.length).toBeGreaterThan(0);
    expect(Math.sign(vel[0]! - midden(wb, as))).toBe(binnen);
    expect(Math.max(...plat.punten.map((q) => q[as]!)) - Math.min(...plat.punten.map((q) => q[as]!))).toBeLessThan(0.01);
  });
  it("PH-095-22 (n59 9d): de hoogte van de strook telt vanaf de tafel, en dat zegt de zin", () => {
    const b = met("vb:sieradendoos", /^bak\.skelet/, "beeld.wandTegenBoven")[0]!;
    const wb = b.delen.find((d) => d.rol === "actie")!.blok;
    const tafel = Math.min(...b.delen.filter((d) => d.rol !== "actie").map((d) => d.blok.min[1]!));
    const zak = b.beweging!.eind[1]! - b.beweging!.begin[1]!;
    expect(b.zin.waarden!.o).toBe(getal("nl", Math.round((wb.min[1]! + zak - tafel) * 10) / 10));
    expect(tekst(b)).toContain("mm boven de tafel");
    expect(tekst(b, "en")).toContain("mm above the table");
  });
});

describe("de sluiting (F7, O-096-74 (5))", () => {
  it.each(["vb:chitsu-B", "vb:magneetPen", "vb:ladetoren"])("V799, V800 %s: de plaats van de lus en de sneden staan in het beeld", (n) => {
    const b = beelden(n, /sluiting/).find((x) => /beeld\.sneden(Links|Plaats)?$/.test(x.zin.sleutel))!;
    const p = b.maten.find((m) => m.naam === "p")!;
    const r = b.maten.find((m) => m.naam === "r")!;
    for (const m of [p, r]) expect(lengte(m)).toBeCloseTo(m.waarde, 1);
    // p is de positie van de eerste lus uit "Let op" (S3), op 0,5 afgerond
    const letOp = van(n).model.stappen.find((s) => s.beelden.includes(b))!.nodig.notities!.map((x) => x.waarden?.posities).filter((x) => x !== undefined);
    expect(String(letOp[0]!).split(" ")[0]!.replace(/[,;]$/, "")).toBe(getal("nl", Math.round(p.waarde * 2) / 2));
    if (b.zin.sleutel === "beeld.snedenPlaats") expect(tekst(b)).toContain(`: ${getal("nl", p.getoond!)} van opzij`);
    const pen = beelden(n, /sluiting/).find((x) => /beeld\.lipjePen(Rechts)?$/.test(x.zin.sleutel))!;
    expect(pen.zin.waarden!.v).toBe(getal("nl", LIJMVLAK));
    // het lipje: 25 op de plaat en l vrij, samen de lengte van het blok
    const lip = pen.delen.filter((d) => d.blok.id.startsWith("lipje") || /lipje/.test(d.blok.code ?? "")).map((d) => d.blok);
    const lang = Math.max(...lip.map((z) => Math.max(...[0, 1, 2].map((i) => z.max[i]! - z.min[i]!))));
    expect(lang).toBeGreaterThanOrEqual(LIJMVLAK - 1e-6);
    expect(tekst(pen)).toMatch(/lijm het lipje met de pen 25 mm op .+; [\d,]+ mm (blijft )?vrij\.$/i);
  });
});

describe("vouwen en codes", () => {
  it("V801 (O-096-74 (2)): een boog die op papier samenvalt, buigt langs zijn vouwlijn", () => {
    const recht = Array.from({ length: 25 }, (_, i) => ({ x: 0, y: -4 + (8 * i) / 24 }));
    const bol = bolleBoog(recht, [{ x: -20, y: 0 }, { x: 20, y: 0 }]);
    expect([bol[0], bol.at(-1)]).toEqual([{ x: 0, y: -4 }, expect.objectContaining({ y: 4 })]);
    expect(Math.max(...bol.map((q) => Math.abs(q.x)))).toBeCloseTo(3, 5);
    // een boog die al bol is, en een vouwlijn langs de pijl: niets verandert
    const rond = Array.from({ length: 25 }, (_, i) => ({ x: 4 * Math.sin((Math.PI * i) / 24), y: -4 * Math.cos((Math.PI * i) / 24) }));
    expect(bolleBoog(rond, [{ x: -20, y: 0 }, { x: 20, y: 0 }])).toBe(rond);
    expect(bolleBoog(recht, [{ x: 0, y: -20 }, { x: 0, y: 20 }])).toBe(recht);
  });
  it("V802 (O-096-74 (1)): het vel draagt niet de naam van de andere plaat", () => {
    const lijstje = van("vb:toren").model.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel === "beeld.opVelMet");
    expect(lijstje.length).toBeGreaterThan(0);
    for (const b of lijstje) for (const p of b.papier) expect(p.op === undefined || p.op === b.zin.waarden!.plaat).toBe(true);
  });
  it("V807 (O-096-92 (5)): het vel van het middendeel komt op zijn achterwand NA", () => {
    const b = met("vb:ladetoren", /^midden\.binnen/, "beeld.binnenOpPlaat");
    expect(b.map((x) => tekst(x))).toEqual(["Strijk vel P45 glad op NA."]);
    expect(met("vb:ladetoren", /^midden\.binnen/, "beeld.binnenBodem")).toEqual([]);
  });
  it("V808 (O-092-8 (3)): de zin noemt ook de omslag die in dezelfde vouw naar binnen gaat", () => {
    const b = met("vb:materiaal", /^losseBak\.buiten/, "beeld.vouwOpEnOmslag")[0]!;
    expect(tekst(b)).toBe("Vouw de lange wand omhoog; de omslag van de korte wand naar binnen.");
    // twee soorten vouwen: om de bodem (onder) en over de bovenrand
    const y = b.vouwen!.map((v) => (v.van[1]! + v.naar[1]!) / 2);
    expect(Math.max(...y) - Math.min(...y)).toBeGreaterThan(10);
  });
});

describe("drogen, klaar en de arm", () => {
  it("V803 (O-096-93 (6)): elke stap met een droogtijd heeft het teken in een beeld", () => {
    for (const n of ["vb:theedoos", "vb:zwenkdoos", "vb:toren"]) for (const s of van(n).model.stappen) if (s.nodig.drogen && s.kop.sleutel !== "hkop.vulling") {
      const t = s.beelden.flatMap((b) => b.symbolen).filter((x) => x.soort === "drogen");
      expect(t.length, `${n} ${s.id}`).toBeGreaterThan(0);
      if (t.length === 1) expect(t[0]!.tekst).toBe(s.nodig.drogen.sleutel.startsWith("drogen.kort") ? "10 min" : "24 u");
    }
  });
  it("V804, V805 (O-096-93 (1), (4)): de maten van de arm op twee lijnen, en geen lijnen om drie lagen", () => {
    const eind = van("vb:zwenkdoos").model.stappen.flatMap((s) => s.beelden).filter((b) => ["a", "b"].every((x) => b.maten.some((m) => m.naam === x && m.van[0] === b.maten.find((q) => q.naam === "a")!.van[0])));
    expect(eind.length).toBeGreaterThan(0);
    for (const b of eind) expect(b.maten.find((m) => m.naam === "b")!.opzij).toEqual([0, 1, 0]);
    const opVel = met("vb:zwenkdoos", /^arm\.buiten/, "beeld.plaatOpVel")[0]!;
    expect(opVel.delen.filter((d) => d.rol === "actie").length).toBe(3);
    // (de omtrek op het vel mag: die ligt plat; geen streeplijn omhoog)
    expect(opVel.richtlijnen.filter((l) => Math.abs(l.van[1]! - l.naar[1]!) > 0.01)).toEqual([]);
    expect(opVel.pijlen.length).toBe(1);
  });
  it("V806 (PH-093-2): 'Klaar' heeft geen pijl en geen actiecontour", () => {
    const [b] = met("vb:theedoos", /dekseltjePassen/, "beeld.dekseltjeLigt");
    expect([b!.pijlen.length, b!.delen.filter((d) => d.rol === "actie").length]).toEqual([0, 0]);
  });
  it("V809 (PH-095-22): de stap van de knop zegt dat de lade eerst uit de doos moet", () => {
    const st = van("vb:ladekastje").model.stappen;
    const knop = st.filter((s) => /^lade\d*\.knop$/.test(s.id));
    expect(knop.length).toBe(2);
    for (const s of knop) {
      // (alleen in lade 2 staat dan al een losse bak: alleen zij moet leeg)
      expect(s.nodig.notities![0]!.sleutel).toBe(s.id === "lade2.knop" ? "nodig.ladeEruitLeeg" : "nodig.ladeEruit");
      expect(st.findIndex((x) => x.id === `samen.frontplaatPassen.${s.id.split(".")[0]}`)).toBeLessThan(st.indexOf(s));
    }
    // zonder frontplaat zat de lade niet in de doos: geen regel
    expect(st.length).toBeGreaterThan(0);
    for (const s of van("vb:sieradendoos").model.stappen) expect(s.nodig.notities?.some((x) => x.sleutel.startsWith("nodig.ladeEruit")) ?? false).toBe(false);
  });
  it("de nieuwe en gewijzigde zinnen: dezelfde velden in nl en en", () => {
    const velden = (t: string) => [...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const k of ["strookBegin", "strookWand", "strookBeginGelijk", "strookWandGelijk", "snedenPlaats", "snedenPlaatsHoog", "lipjePen", "lipjePenRechts", "frontplaatMaatVol", "schuifVoorNiveau", "binnenOpPlaat", "vouwOpEnOmslag", "wandTegenBoven", "wandenTegenBoven", "lusjeSnedeHoogte", "lusjeSnedeFrontplaat"])
      expect(velden((nl as Record<string, string>)[`beeld.${k}`]!)).toEqual(velden((en as Record<string, string>)[`beeld.${k}`]!));
  });
});
