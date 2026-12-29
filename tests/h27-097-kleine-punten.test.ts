// Bouwplan 0.9.7, stap F (27.34; antwoord 13a en 14a van STOP 2; V891 tot V901): negen kleine punten in de handleiding,
// de meldingen en 3D, en de basis in de lijst Ontwerpen. Geen maat, geen vel en geen stuklijst verandert.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { maakBeeldmodel } from "./helpers/eens";
import { composities } from "./helpers/composities";
import { ladetoren, reeks } from "./helpers/ladetorens";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { afInStand, kb5Van } from "../src/boxbuilder/kern/botsing-baan";
import { handleidingStappen, handleidingVlakken, uitlegBijBeelden } from "../src/boxbuilder/kern/handleiding";
import { invarianten } from "../src/boxbuilder/kern/invarianten";
import { bc10, bc22, bc23, bc38 } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeldmodel, StapBeelden } from "../src/boxbuilder/kern/instructie/handeling";
import { KORT, noemAlleVellen, vellenLijst } from "../src/boxbuilder/kern/instructie/velnamen";
import { BASISSEN } from "../src/boxbuilder/kern/modulair/basis";
import type { Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { pasToe } from "../src/boxbuilder/kern/modulair/gereedschap";
import { vanLaag } from "../src/boxbuilder/kern/modulair/romp-los";
import { ROMP_RECHTS } from "../src/boxbuilder/kern/modulair/rompen";
import { HELFT_B } from "../src/boxbuilder/vormen/toren/regels";
import { zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { standBij, zetInFasen } from "../src/boxbuilder/kern/stand";
import { berekenTemplate, kaartNaam, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../src/boxbuilder/teken/stapblad";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

const TK = { nl: teksten("nl"), en: teksten("en") };
const NL = nl as Record<string, string>;
const EN = en as Record<string, string>;
const kaart = (id: string): Ontwerp => composities().find((c) => c.id === `${id}@standaard`)!.maak();
const model = (o: Ontwerp, camera = false): Beeldmodel => maakBeeldmodel(o, berekenTemplate(o), { camera }).model;
const stap = (m: Beeldmodel, id: string): StapBeelden => m.stappen.find((s) => s.id === id)!;
const beelden = (m: Beeldmodel) => m.stappen.flatMap((s) => s.beelden);
const zinnen = (s: StapBeelden) => s.beelden.map((b) => zinTekst(TK.nl, b.zin));

describe("V891 (O-097-47; VH8): het vel op het deksel van een veelhoekige doos is een plaat met omslagen", () => {
  const veelhoek = (n: number, bovenkant: number): Ontwerp => {
    const o = nieuwOntwerpVan("veelhoek", "nl");
    o.parameters.n = { waarde: n, status: "vastgezet", bron: "gebruiker" };
    o.parameters.bovenkant = { waarde: bovenkant, status: "vastgezet", bron: "gebruiker" };
    return vulBekleding(o);
  };
  it.each([[5, 1], [8, 1], [8, 2]])("n = %i, bovenkant %i: elke rand om zijn wand, geen strook", (n, bovenkant) => {
    const m = model(veelhoek(n, bovenkant));
    // het vel van de dekselplaat (VH8): de stap die alleen "vouw elke rand" kent
    const s = m.stappen.find((x) => x.id.startsWith("deksel.") && x.beelden.some((b) => b.zin.sleutel === "beeld.veelhoekRanden"))!;
    const vel = s.beelden.find((b) => b.zin.sleutel === "beeld.veelhoekRanden")!.zin.vel;
    const bij = s.beelden.filter((b) => b.zin.vel === vel);
    const sleutels = bij.map((b) => b.zin.sleutel);
    expect(sleutels).toContain("beeld.veelhoekRanden");
    expect(sleutels.filter((x) => /strook|overlap|bovenrand/i.test(x))).toEqual([]);
    // elke rand van het vel beweegt in dat ene beeld: n panelen als actie, elk met een eigen vlak
    const randen = bij.find((b) => b.zin.sleutel === "beeld.veelhoekRanden")!;
    expect(randen.papier.filter((p) => p.actie).length).toBeGreaterThanOrEqual(n);
    expect(sleutels.slice(0, 2)).toEqual(["beeld.opVelMet", "beeld.veelhoekRanden"]);
    // VH8: de hoekjes alleen als de zijden zo lang zijn dat het vel ze heeft (n = 5)
    expect(sleutels.slice(2)).toEqual(n === 5 ? ["beeld.veelhoekHoeken"] : []);
  });
});

describe("V892, V893 (O-097-45, O-097-46): een toren met een los deksel en zonder inhoud", () => {
  const d5 = zetOm(nieuwOntwerpVan("bakkentoren", "nl", "d5"));
  const R = berekenTemplate(d5);
  const dicht = { open: 0, lades: {}, deksel: 0 };
  it("de schuif 'Open – dicht': het deksel gaat eerst helemaal af, dan draait helft B, en het deksel is dan uit beeld", () => {
    const half = zetInFasen(R, dicht, { scharnieren: 0.25 });
    expect([half.lades.deksel, half.scharnieren![HELFT_B]]).toEqual([0.5, 0]);
    expect(afInStand(R, half)).toEqual([]);
    const verder = zetInFasen(R, dicht, { scharnieren: 0.75 });
    expect([verder.lades.deksel, verder.scharnieren![HELFT_B]]).toEqual([1, 0.5]);
    expect(afInStand(R, verder)).toEqual(["deksel"]);
  });
  it("de schuif Open in Deellijn (de hoek van helft B): het deksel is dan af; het deksel terug sluit helft B", () => {
    const open = zetInFasen(R, dicht, { scharnier: { [HELFT_B]: 0.3 } });
    expect([open.lades.deksel, open.scharnieren![HELFT_B]]).toEqual([1, 0.3]);
    const terug = zetInFasen(R, open, { lades: { deksel: 0.5 } });
    expect([terug.lades.deksel, terug.scharnieren![HELFT_B]]).toEqual([0.5, 0]);
  });
  it("de schuif Alles is zoals zij was; KB5 loopt de hele baan en vindt niets", () => {
    const oud = berekenTemplate(nieuwOntwerpVan("bakkentoren", "nl", "d5"));
    for (const t of [0, 0.25, 0.5, 0.75, 1]) expect(standBij(R, t).lades).toEqual(standBij(oud, t).lades);
    expect(kb5Van(R)).toEqual([]);
    expect(R.blokken).toEqual(oud.blokken);
    expect(R.karton).toEqual(oud.karton);
  });
  it("de notitie over de diagonaal staat bij een dak, niet bij een los deksel", () => {
    const met = (o: Ontwerp) => model(o).stappen.filter((s) => s.nodig.notities?.some((x) => x.sleutel === "handleiding.diagonaal")).map((s) => s.id);
    expect(met(d5)).toEqual([]);
    expect(met(zetOm(nieuwOntwerpVan("bakkentoren", "nl")))).toEqual(["helftA.skelet"]);
  });
});

describe("V894 (O-096-96 d; S4): de pen op het lipje heeft een eigen beeld", () => {
  it.each([["o4", 24.5], ["modulair-ladetoren", 46], ["bakkentoren", 24]])("%s: dwars, met lijm, vóór het lipje op de plaat gaat", (id, vrij) => {
    const m = model(kaart(id));
    const s = m.stappen.find((x) => x.beelden.some((b) => b.zin.sleutel === "beeld.penOpLipje"))!;
    const i = s.beelden.findIndex((b) => b.zin.sleutel === "beeld.penOpLipje");
    expect(s.beelden[i + 1]!.zin.sleutel).toMatch(/^beeld\.lipjePen/);
    const b = s.beelden[i]!;
    const [pen, lipje] = [b.delen.find((d) => d.rol === "actie")!.blok, b.delen.find((d) => d.rol === "gastheer")!.blok];
    const lang = (z: typeof pen) => ([0, 2] as const).reduce((a, k) => (z.max[k] - z.min[k] > z.max[a] - z.min[a] ? k : a), 0 as 0 | 2);
    expect(lang(pen)).not.toBe(lang(lipje));
    // het lipje in zijn hele lengte: het vrije deel en 25 lijmvlak; het eind voorbij de pen zoals in de doos (12 − 7/2)
    expect(lipje.max[0] - lipje.min[0]).toBeCloseTo(vrij + 25, 6);
    expect(lipje.max[0] - pen.max[0]).toBeCloseTo(8.5, 6);
    expect(b.symbolen.map((x) => x.soort)).toContain("lijm");
    expect(b.lijm!.length).toBeGreaterThan(0);
    expect(zinTekst(TK.nl, b.zin)).toBe("Lijm de pen dwars op het lipje, 8,5 mm van het eind.");
    expect(zinTekst(TK.en, b.zin)).toBe("Glue the peg across the tab, 8.5 mm from the end.");
  });
});

describe("V894: BC10 blijft streng", () => {
  it("het losse lipje met de pen mag alleen zonder karton van de doos staan, en het volgende beeld zet het op de doos", () => {
    const o = kaart("o4");
    const r = berekenTemplate(o);
    const { model: m, staat, stappen } = maakBeeldmodel(o, r, { camera: false });
    const ctx = { r, stappen, staat, vlakken: handleidingVlakken(o, r) };
    expect(bc10(m, ctx)).toEqual([]);
    const s = m.stappen.find((x) => x.beelden.some((b) => b.werkstuk === "lipje"))!;
    const i = s.beelden.findIndex((b) => b.werkstuk === "lipje");
    const met = (wijzig: (bs: typeof s.beelden) => void) => {
      const bs = [...s.beelden];
      wijzig(bs);
      return bc10({ ...m, stappen: [{ ...s, beelden: bs }] }, ctx).filter((x) => x.includes("geen onderdeel"));
    };
    expect(met(() => {})).toEqual([]);
    expect(met((bs) => (bs[i] = { ...bs[i]!, werkstuk: "pen" }))).toHaveLength(1);
    expect(met((bs) => (bs[i] = { ...bs[i]!, delen: [...bs[i]!.delen, s.beelden[0]!.delen[0]!] }))).toHaveLength(1);
    expect(met((bs) => bs.splice(i + 1))).toHaveLength(1);
  });
});

describe("V895 (O-096-74 (3)): de andere bakken heten in het lijmbeeld 'bak 1', 'bak 3'", () => {
  const m = model(kaart("bakkentoren"), true);
  const s = stap(m, "samen.bakkenVerlijmen");
  it("elk beeld: de andere bakken met hun nummer en zonder code; de bak van het beeld houdt zijn codes", () => {
    for (const [i, b] of s.beelden.slice(0, 5).entries()) {
      expect(b.namen!.map((n) => [n.rol, n.nr]), b.id).toEqual([i + 1, ...[1, 2, 3, 4, 5].filter((k) => k !== i + 1)].map((k) => ["bakNr", k])); // (V914: de bak van het beeld eerst)
      for (const d of b.delen.filter((x) => /^L\d/.test(x.blok.id) && x.blok.materiaal === "karton")) expect(!!d.code && d.rol !== "actie", d.blok.id).toBe(false);
      expect(b.delen.some((d) => d.rol === "actie" && d.code)).toBe(true);
    }
    expect([TK.nl.t("rolkort.bakNr", { n: "3" }), TK.en.t("rolkort.bakNr", { n: "3" })]).toEqual(["bak 3", "tray 3"]);
  });
  it("BC38 aanvaardt precies die naam: zonder naam, met een ander nummer of in een ander beeld is het een fout", () => {
    const een = (wijzig: (b: StapBeelden["beelden"][number]) => void) => {
      const b = structuredClone(s.beelden[1]!);
      wijzig(b);
      return bc38({ ...m, stappen: [{ ...s, beelden: [b] }] });
    };
    expect(een(() => {})).toEqual([]);
    expect(een((b) => delete b.namen).length).toBeGreaterThan(0);
    expect(een((b) => (b.namen = b.namen!.map((n) => ({ ...n, nr: n.nr! + 1 })))).length).toBeGreaterThan(0);
    expect(een((b) => (b.zin = { ...b.zin, sleutel: "beeld.lagenAan" })).length).toBeGreaterThan(0);
    // een actiedeel mag nooit zonder code, ook niet met een naam
    expect(een((b) => {
      const actie = b.delen.filter((d) => d.rol === "actie");
      b.delen = b.delen.map((d) => (d.rol === "actie" ? { ...d, code: undefined } : d));
      b.namen = [...b.namen!, { rol: "bakNr", nr: 2, blokken: actie.map((d) => d.blok.id) }];
    }).length).toBeGreaterThan(0);
    expect([vanLaag(1, "L1A"), vanLaag(1, "L12A"), vanLaag(2, "laag2~A")]).toEqual([true, false, true]);
  });
});

describe("V896 (PH-095-22 (2)): een beeld met '× n' noemt alle vellen", () => {
  it("de lijst: twee nummers met een komma, drie of meer op rij kort", () => {
    expect([vellenLijst(["P14", "P15"]), vellenLijst(["P9", "P18"]), vellenLijst(["P4", "P5", "P6", "P7"]), vellenLijst(["P31", "P41", "P32", "P42", "P33", "P43"])]).toEqual(["P14, P15", "P9, P18", "P4–P7", "P31–P33, P41–P43"]);
  });
  it.each([["o5", "legplank.buiten", "P6, P7"], ["o1", "schotten.bak.buiten", "P4–P7"], ["d3", "bak.buiten", "P1, P2"], ["modulair-ladetoren", "bak~legplank.buiten", "P31–P34, P41–P44"]])("%s, %s: %s in de zin en bij het vel", (id, st, tekst) => {
    const m = model(kaart(id));
    const s = m.stappen.find((x) => x.id === st || x.id.startsWith(`${st}:`))!;
    const met = s.beelden.filter((b) => b.zin.vellen || b.actieNaam?.alle);
    expect(met.length).toBeGreaterThan(0);
    for (const b of met) {
      expect(b.symbolen.some((x) => x.soort === "herhaal"), b.id).toBe(true);
      for (const x of [b.zin.vellen, b.actieNaam?.alle]) if (x) expect(x).toBe(tekst);
      if (b.zin.vellen) expect(zinTekst(TK.nl, b.zin)).toContain(`vel ${tekst}`);
    }
    // wat de lijst noemt, staat in "Je hebt nodig"
    expect(s.nodig.papier.some((p) => vellenLijst(p.codes) === tekst)).toBe(true);
    expect(bc22(m, (t) => zinTekst(TK.nl, t), undefined, (t) => zinTekst(TK.en, t))).toEqual([]);
  });
  it("elke deur van D2 noemt haar eigen vellen; zonder '× n', of als het aantal niet klopt, blijft de ene code staan", () => {
    const alle = model(kaart("d2")).stappen.flatMap((s) => s.beelden.flatMap((b) => (b.zin.vellen && s.id.startsWith("deur.buiten") ? [b.zin.vellen] : [])));
    expect([...new Set(alle)]).toEqual(["P10, P11", "P13, P14"]);
    const s = (codes: string[], tekst?: string) => [{ nodig: { papier: [{ codes }] }, beelden: [{ zin: { sleutel: "x", vel: "P1" }, symbolen: tekst ? [{ soort: "herhaal", tekst }] : [] }] }] as unknown as StapBeelden[];
    const proef = (x: StapBeelden[]) => (noemAlleVellen(x), x[0]!.beelden[0]!.zin.vellen);
    expect([proef(s(["P1", "P2"], "× 2")), proef(s(["P1", "P2"])), proef(s(["P1", "P2", "P3"], "× 2")), proef(s(["P1"], "× 2"))]).toEqual(["P1, P2", undefined, undefined, undefined]);
  });
});

describe("V897 (O-093-14; BT6, BC23): 'Leg … op de tafel' heeft geen pijl", () => {
  const m = model(kaart("d2"));
  const op = beelden(m).filter((b) => /^beeld\.(bodemOpTafel|wandOpTafel|losDeel)$/.test(b.zin.sleutel));
  it("geen pijl, en het deel ligt op de tafel", () => {
    expect(new Set(op.map((b) => b.zin.sleutel)).size).toBeGreaterThan(1);
    for (const b of op) expect([b.pijlen.length, b.neerleggen], b.id).toEqual([0, true]);
    expect(bc23(m)).toEqual([]);
  });
  it("BC23 blijft streng: een ander beeld zonder pijl, een pijl bij het neerleggen en een deel dat zweeft zijn een fout", () => {
    const met = (wijzig: (b: (typeof op)[number]) => void) => {
      const b = structuredClone(op[0]!);
      wijzig(b);
      return bc23({ ...m, stappen: [{ ...m.stappen[0]!, beelden: [b] }] });
    };
    expect(met(() => {})).toEqual([]);
    expect(met((b) => delete b.neerleggen)).toHaveLength(1);
    expect(met((b) => b.pijlen.push({ soort: "recht", van: [0, 10, 0], naar: [0, 0, 0] }))).toHaveLength(1);
    expect(met((b) => (b.delen = [...b.delen, { rol: "rest", blok: { ...b.delen[0]!.blok, id: "x", min: [0, -20, 0], max: [5, -10, 5] } }]))).toHaveLength(1);
  });
});

describe("V898 (O-096-67; KP5, LC2): een steun van een klep in de lade eronder (een bestand dat met de hand is gemaakt)", () => {
  const met = (dek: object): Ontwerp => {
    const ru = (d?: object): Ruimte => {
      const r = reeks(1, 0) as unknown as { inhoud: Record<string, { dek: object }[]> };
      if (d) r.inhoud["0.0"]![0]!.dek = d;
      return r as unknown as Ruimte;
    };
    return ladetoren(ru({ soort: "klep", greep: "knop", ...dek }), ru());
  };
  const meld = (o: Ontwerp) => berekenTemplate(o).meldingen.filter((x) => x.code === "ladetoren-steunInLade").map((x) => x.rompen);
  it.each(["links", "rechts", "voor"])("het scharnier %s: gebouwd zoals altijd, met een melding bij de romp", (kant) => {
    const o = met({ kant });
    expect(meld(o)).toEqual([["bak"]]);
    // de steun staat er echt in (INV1), en alleen dan komt de melding
    expect(invarianten(berekenTemplate(o)).some((x) => x.code === "INV1" && /(ST|KS)\d/.test(x.fout) && /L[BVZ]1/.test(x.fout))).toBe(true);
  });
  it("het scharnier achter: geen steun in de lade en geen melding; het gereedschap maakt het niet", () => {
    const o = met({ kant: "achter" });
    expect(meld(o)).toEqual([]);
    expect(invarianten(berekenTemplate(o))).toEqual([]);
    expect(pasToe(o, { soort: "dek", dek: { soort: "klep", kant: "links" } }, "0.0.0")).toMatchObject({ reden: "weiger.ladeDek.reden" });
    expect(pasToe(o, { soort: "dek", dek: { soort: "klep", kant: "links" } }, `${ROMP_RECHTS}~0.0.0`)).toMatchObject({ reden: "weiger.ladeDek.reden" });
  });
  it("de melding noemt de reden en de remedie, nl en en", () => {
    expect(NL["melding.ladetoren-steunInLade"]).toMatch(/steun staat in de lade.*Kies voor de klep het scharnier achter, of haal de klep weg\.$/);
    expect(EN["melding.ladetoren-steunInLade"]).toMatch(/support stands in the drawer.*Choose the hinge at the back for the flap, or remove the flap\.$/);
  });
});

describe("V899 (O-096-96 a, O-096-74 (6); BB8): de uitleg bij de strook van 22", () => {
  const uitleg = (id: string, st: string) => {
    const o = kaart(id);
    const r = berekenTemplate(o);
    const s = stap(model(o), st);
    return uitlegBijBeelden(handleidingStappen(o, r).find((x) => x.id === st)!.uitleg, s.beelden);
  };
  it("de ladetoren: 22 = 10 + 1,2 + 10 en 0,8 speling, met de getallen uit het beeld", () => {
    const u = uitleg("modulair-ladetoren", "samen.rompenOpMidden");
    expect(zinTekst(TK.nl, u)).toContain("De buitenstrook is 22 mm breed. De loep toont 10 + 1,2 + 10 mm: er is 0,8 mm speling.");
    expect(zinTekst(TK.en, u)).toContain("The outer strip is 22 mm wide.");
  });
  it.each(["bakkentoren", "bakkentoren-d5"])("%s: 10 op elke helft en 2 voor het karton; de loep toont 8,1", (id) => {
    const t = zinTekst(TK.nl, uitleg(id, "samen.helftenScharnier"));
    expect(t).toContain("De strook is 22 mm breed: 10 mm op elke helft en 2 mm voor de dikte van het karton. De loep kijkt schuin tegen de hoek en toont daarom 8,1 mm per kant.");
  });
  it("zonder die maten in het beeld blijft de korte uitleg staan", () => {
    const kort = { sleutel: "samen.rompenOpMidden.uitleg", waarden: { b: "22" } };
    expect(uitlegBijBeelden(kort, [{ zin: { sleutel: "x" } }])).toEqual(kort);
    for (const k of ["samen.rompenOpMidden.uitleg", "samen.helftenScharnier.uitleg"]) for (const t of [NL, EN]) expect(t[`${k}Loep`]!.startsWith(t[k]!), k).toBe(true);
  });
});

describe("V900 (O-097-53, O-097-50; HS7, BC22): mm in elke zin, en ten hoogste 15 woorden", () => {
  it("de frontplaat: 3 mm en 2 mm, in elke taal", () => {
    for (const t of [NL["samen.frontplaatPassen.uitleg"]!, NL["beeld.frontplaatMaat"]!, EN["samen.frontplaatPassen.uitleg"]!, EN["beeld.frontplaatMaat"]!]) expect(t).toContain("3 mm");
    expect(NL["samen.frontplaatPassen.uitleg"]).toContain("rondom 3 mm over de opening.");
    expect(NL["samen.frontplaatPassen.uitleg"]).toContain("blijft 2 mm vrij");
  });
  it("de lade terug in een vak met meer niveaus: ten hoogste 15 woorden", () => {
    const zin = { sleutel: "beeld.schuifTerugNiveau", sleutels: { actie: "lid.lade" }, waarden: { nr: "1", niveau: "1 en 2", r: 1 } };
    expect(zinTekst(TK.nl, zin)).toBe("Schuif de lade in vak 1, niveau 1 en 2: 1 mm achter de voorrand.");
    for (const tk of [TK.nl, TK.en]) expect(zinTekst(tk, zin).split(/\s+/).length).toBeLessThanOrEqual(15);
  });
});

describe("V901 (O-097-42; antwoord 14a): de lijst Ontwerpen toont de basis van een modulaire doos", () => {
  it("de regel op de kaart leest de basis; de naam in de Studio en de PDF verandert niet", () => {
    const tab = readFileSync(new URL("../src/boxbuilder/ui/hoofdmenu/OntwerpenTab.svelte", import.meta.url), "utf8");
    expect(tab).toContain("${t(kaartNaam(o) as Sleutel)}${basis} · ");
    expect(tab).toContain("o.modulair ? ` · ${t(`box.cel.basis.${o.modulair.basis}`)}` : \"\"");
    for (const b of BASISSEN) for (const t of [NL, EN]) expect(t[`box.cel.basis.${b}`], b).toBeTruthy();
    expect(kaartNaam(zetOm(nieuwOntwerpVan("bakkentoren", "nl")))).toBe("template.modulair");
  });
});

describe("V896, BC22: de kortere zinnen", () => {
  it("elke zin van KORT heeft een kortere vorm in nl en en, met dezelfde velden", () => {
    const velden = (z: string) => [...z.matchAll(/\{(\w+)\}/g)].map((x) => x[1]).sort();
    for (const k of KORT)
      for (const t of [NL, EN]) {
        expect(t[`${k}.kort`], k).toBeTruthy();
        expect(velden(t[`${k}.kort`]!), k).toEqual(velden(t[k]!));
        expect(t[`${k}.kort`]!.length, k).toBeLessThanOrEqual(t[k]!.length);
      }
  });
  it.each(["modulair-dekDeurWand", "modulair-ladekastje"])("%s: geen zin langer dan 15 woorden of 2 regels", (id) => {
    const twee = (z: string) => breek(z, 72, BLAD.zin).length;
    expect(bc22(model(kaart(id)), (t) => zinTekst(TK.nl, t), twee, (t) => zinTekst(TK.en, t))).toEqual([]);
  });
});
