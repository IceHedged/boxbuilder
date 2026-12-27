// Bouwplan 0.8.6, stap L (K5, MU26, MR27, DR10, LC1–LC4, DK7): vaste vakken op een tussenbodem, met een lade of een dek
// in haar vakken. Het voorbeeld Ladedoos (img/0.8.5/modulair_d1.jpg): niveau 1 een lade voor onder een tussenbodem;
// niveau 2 een cel met een eigen ruimte van drie vakken (1 : 1 : 2); vak 1 en 2 open, vak 3 een lade rechts onder een
// dichte bovenkant. Voorstel V111: de vakken van een eigen ruimte tellen door na de vakken van de doos (vak 2, 3, 4).

import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { cellenVan, doosMaten } from "../src/boxbuilder/kern/modulair/cellen";
import { pasToe, type Gereedschap, type Weigering } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { legendaPagina } from "../src/boxbuilder/teken/legenda";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../src/boxbuilder/teken/handleiding";
import type { Ontwerp, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, KAARTEN } from "../src/boxbuilder/kern/templates";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";

type Los = Record<string, unknown>;
function eens<T>(f: () => T): () => T {
  let x: { w: T } | undefined;
  return () => (x ??= { w: f() }).w;
}
const vast = (waarde: number) => ({ waarde, bron: "template" as const, status: "vastgezet" as const });
const isWeigering = (x: unknown): x is Weigering => typeof x === "object" && x !== null && "reden" in x && "remedie" in x;
const alsOntwerp = (x: Ontwerp | Weigering): Ontwerp => {
  if (isWeigering(x)) throw new Error(`geweigerd: ${x.reden}`);
  return vulBekleding(x);
};
const heeft = (s: string) => Object.hasOwn(nl, s) && Object.hasOwn(en, s);
const g = (x: Los) => x as unknown as Gereedschap;
function weigert(o: Ontwerp, gr: Gereedschap, pad: string, code: string): void {
  const voor = structuredClone(o);
  const uit = pasToe(o, gr, pad);
  expect(isWeigering(uit), `het gereedschap weigert (${code})`).toBe(true);
  expect((uit as Weigering).reden).toBe(`weiger.${code}.reden`);
  expect(heeft(`weiger.${code}.reden`) && heeft(`weiger.${code}.remedie`)).toBe(true);
  expect(o).toEqual(voor);
}

/** De eigen ruimte van niveau 2: één rij, drie vakken 1 : 1 : 2 langs de lengte. */
const DRIE: Vakindeling = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }, { aandeel: 2 }] }] };
/** De Ladedoos (MU26, K5): bak 240 × 150 × 80 zonder deksel. */
const LADEDOOS = {
  basis: "bak",
  ruimte: {
    vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] },
    inhoud: {
      "0.0": [
        { hoogte: vast(30), dek: { soort: "vast" }, module: { soort: "lade", kant: "voor" } },
        { ruimte: { vakindeling: DRIE, inhoud: { "0.2": [{ dek: { soort: "vast" }, module: { soort: "lade", kant: "rechts" } }] } } },
      ],
    },
  },
};

const doos = eens(() => voorbeeld("ladedoos"));
const r = eens(() => berekenTemplate(doos()));
/** De Ladedoos zonder de lade rechts en zonder het dek in vak 3 van de eigen ruimte. */
const zonderBoven = eens((): Ontwerp => {
  const o = structuredClone(doos());
  const n = o.modulair!.ruimte.inhoud["0.0"]! as unknown as Los[];
  n[1] = { ruimte: { vakindeling: DRIE, inhoud: {} } };
  return o;
});
const PAD = "0.0.1/0.2.0";

describe("MU26, K5, K9 (stap L): de kaart Ladedoos", () => {
  it("MU26: de Ladedoos is een kaart in de groep Modulair, met haar boom (240 × 150 × 80)", () => {
    expect(KAARTEN.some((p) => p.template === "modulair" && p.preset === "ladedoos" && p.naam === "preset.ladedoos")).toBe(true);
    expect(heeft("preset.ladedoos")).toBe(true);
    expect(doos().modulair).toEqual(LADEDOOS);
    expect([doos().parameters.Li?.waarde, doos().parameters.Wi?.waarde, doos().parameters.Hi?.waarde]).toEqual([240, 150, 80]);
  });
  it("MT16: de Ladedoos bewaren en openen geeft hetzelfde ontwerp", () => {
    const terug = leesOntwerp(schrijfOntwerp(doos()));
    expect(terug.ok).toBe(true);
    expect(terug.ok && terug.ontwerp.modulair).toEqual(doos().modulair);
  });
});

describe("K5, MR27, DK4 (stap L): de eigen ruimte op een tussenbodem", () => {
  it("DK4, HM2: de schotten van de eigen ruimte komen ná 'dek plaatsen' van de tussenbodem waar zij op staan", () => {
    const o = zonderBoven();
    const { fouten } = maakBeeldmodel(o, berekenTemplate(o), { camera: false });
    expect(fouten).toEqual([]);
    const ids = handleidingStappen(o, berekenTemplate(o)).map((s) => s.id);
    const schotten = ids.findIndex((x) => /^samen\.schottenPlaatsen\.0\.0\.1$/.test(x));
    const tussenbodem = ids.findIndex((x) => /^samen\.dekPlaatsen\.tussenbodem\.bak\.1\.1$/.test(x));
    expect(schotten).toBeGreaterThan(tussenbodem);
    expect(tussenbodem).toBeGreaterThanOrEqual(0);
  });
  it("V111: de vakken van de eigen ruimte tellen door na de vakken van de doos: de steunen en het dek van vak 3 heten 'vak 4'", () => {
    const steunen = r().modulair!.steunen.map((s) => s.id);
    expect(new Set(steunen).size).toBe(steunen.length);
    expect(steunen).toContain("steunen.bak.4");
    expect(r().modulair!.dekken!.map((d) => d.id).sort()).toEqual(["dek.bak.4", "tussenbodem.bak.1.1"]);
  });
  it("DK4 (eigen controle): de zinnen van de steunen in vak 4 noemen de tussenbodem, niet de bodem; die van vak 1 de bodem", () => {
    const stappen = maakBeeldmodel(doos(), r(), { camera: false }).model.stappen;
    const sleutels = (id: string) => stappen.find((s) => s.id === id)!.beelden.map((b) => b.zin.sleutel);
    expect(sleutels("samen.steunenPlaatsen.bak.4")).toEqual(["beeld.steunenLijmFlappen", "beeld.steunenPlaatsTb", "beeld.steunAanTb"]);
    expect(sleutels("samen.steunenPlaatsen.bak.1")).toEqual(["beeld.steunenLijmFlappen", "beeld.steunenPlaats", "beeld.steunAan"]);
  });
  it("DK4: de steunen van het dek in vak 3 staan op de tussenbodem: zij komen ná 'dek plaatsen' van die tussenbodem", () => {
    const ids = handleidingStappen(doos(), r()).map((s) => s.id);
    expect(ids.indexOf("samen.steunenPlaatsen.bak.4")).toBeGreaterThan(ids.indexOf("samen.dekPlaatsen.tussenbodem.bak.1.1"));
  });
  it("AZ5 (stap L): twee lades, elk een eigen kop: 'Lade 1 passen' en 'Lade 2 passen'", () => {
    const koppen = handleidingStappen(doos(), r()).filter((s) => s.id.startsWith("samen.ladePassen.")).map((s) => tekstVan(teksten("nl"), s.kop));
    expect(koppen.sort()).toEqual(["Lade 1 passen", "Lade 2 passen"]);
  });
  it("BC (fase 1): de Ladedoos rekent zonder fouten (INV1–INV7) en de handleiding heeft geen fouten (HM2)", () => {
    expect(handleidingStappen(doos(), r()).length).toBeGreaterThan(0);
    expect(maakBeeldmodel(doos(), r(), { camera: false }).fouten).toEqual([]);
    expect(r().meldingen.map((m) => m.code)).toEqual([]);
  });
});

describe("LC1, MR26, LC2 (stap L): een lade in een vak van de eigen ruimte", () => {
  it("LC1, MR26: het vak raakt de rechterwand van de doos: de lade rechts, met een dichte bovenkant (LC2)", () => {
    const o = alsOntwerp(pasToe(zonderBoven(), g({ soort: "lade", kant: "rechts" }), PAD));
    expect(o.modulair).toEqual(doos().modulair);
  });
  it("LC1 (a), MR26: het middelste vak raakt de rechterwand niet: weigert", () => {
    weigert(zonderBoven(), g({ soort: "lade", kant: "rechts" }), "0.0.1/0.1.0", "ladeBuitenwand");
  });
  it("DR10, LC2: de cel met de eigen ruimte zelf heeft geen lade: weigert (zoals in 0.8.6, stap D)", () => {
    weigert(zonderBoven(), g({ soort: "lade" }), "0.0.1", "ladeVakken");
  });
  // 0.9.5, LN1, LN3 (V454): ladeInBak vervalt; een lade in een losse bak mag nu, maar in de Naaidoos (één niveau, lussen)
  // ligt het dek van de lade minder dan 15 onder de rand: nog steeds geweigerd, nu met ladeBakDek
  it("LC1 (c), LN3: een cel in de losse bak van de Naaidoos blijft geweigerd (ladeBakDek)", () => {
    weigert(voorbeeld("naaidoos"), g({ soort: "lade" }), "0.0.1/0.0.0", "ladeBakDek");
  });
  it("LC3: het ladevak: dwars de cel tussen de deksteunen, diepte van de buitenkant van de rechterwand tot het schot", () => {
    const d = doosMaten(doos());
    const buiten = cellenVan(doos()).find((c) => c.pad === "0.0.1")!;
    const cel = cellenVan(doos()).find((c) => c.pad === PAD)!;
    const t = doos().instellingen.t ?? 2;
    const p = 0.2;
    expect(cel.lade?.kant).toBe("rechts");
    expect(cel.lade!.vak.lengte).toBeCloseTo(cel.netto.breedte, 6);
    expect(cel.lade!.vak.diepte).toBeCloseTo(d.netto.lengte + p + t - (buiten.x + cel.x), 6);
    expect(cel.lade!.vol).toBe(true);
  });
  it("LC4, HS4 (bouwplan 0.8.7, V114): de rechterwand van de doos heeft een volle opening van de tussenbodem tot de bovenrand (de strook boven van 3 vervalt)", () => {
    const op = r().modulair!.openingen!.find((x) => x.kant === "rechts")!;
    expect(op.pad).toBe(PAD);
    expect(op.strookOnder).toBeGreaterThan(30);
    expect(op.strookBoven).toBe(0);
    expect(op.z1).toBeCloseTo(op.wand.hoogte, 6);
  });
  it("LC7: de lade schuift naar rechts over haar diepte; haar voorkant ligt op de buitenkant van de rechterwand", () => {
    const l = r().lades!.find((x) => x.id === PAD)!;
    expect(l.richting).toEqual([1, 0, 0]);
    const front = r().blokken.filter((b) => l.blokken.includes(b.id));
    const wand = Math.max(...r().blokken.filter((b) => b.groep !== "lade" && !l.blokken.includes(b.id)).map((b) => b.max[0]));
    expect(Math.max(...front.map((b) => b.max[0]))).toBeCloseTo(wand, 6);
  });
  it("LC4, H15.3 (eigen controle): het binnenkruis van de bak zonder arm voor en rechts heeft de hoek van de bodem tussen die twee kanten", () => {
    const kruis = berekenPapier(doos(), r()).flatMap((p) => p.keuzes).find((k) => k.laag === "bak.binnen")!.optie.delen[0]!;
    const u = kruis.uitslag!;
    expect(u.naam).toBe("binnenkruis");
    expect(u.contour).toContainEqual({ x: kruis.b, y: kruis.h });
    // de bodem (240 × 150) ligt helemaal binnen de omtrek: oppervlak = bodem + arm links + arm achter (+ flap)
    const opp = Math.abs(u.contour.reduce((s, q, i) => { const n = u.contour[(i + 1) % u.contour.length]!; return s + q.x * n.y - n.x * q.y; }, 0)) / 2;
    expect(opp).toBeGreaterThan(240 * 150 + 67 * (150 + 240));
  });
  it("DK7: geen melding 'niet bereikbaar' (de cel onder de dichte bovenkant heeft een lade)", () => {
    expect(r().meldingen.some((m) => m.code === "niet-bereikbaar")).toBe(false);
  });
  it("MR30: de gum op de lade in vak 3 haalt de lade weg; het dek blijft, met de melding DK7", () => {
    const o = alsOntwerp(pasToe(doos(), g({ soort: "gum" }), PAD));
    const inhoud = ((o.modulair!.ruimte.inhoud["0.0"]![1] as unknown as Los).ruimte as { inhoud: Record<string, Los[]> }).inhoud;
    expect(inhoud["0.2"]).toEqual([{ dek: { soort: "vast" } }]);
    expect(berekenTemplate(o).meldingen.some((m) => m.code === "niet-bereikbaar")).toBe(true);
  });
});

describe("Stap M (Engelse PDF): een opsomming in een zin volgt de taal", () => {
  it("'A en B1' wordt in het Engels 'A and B1'; in het Nederlands blijft het 'A en B1'", () => {
    const z = { sleutel: "beeld.wandTegen", waarden: { actie: "C1", gastheer: "A en B1" } };
    expect(zinTekst(teksten("en"), z)).toBe("Glue the side edge of C1 and set it against A and B1.");
    expect(zinTekst(teksten("nl"), z)).toContain("A en B1");
  });
  it("in de hele Engelse handleiding van de Ladedoos staat geen ' en ' meer in een zin", () => {
    const o = vulBekleding(voorbeeld("ladedoos", "en"));
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const tk = teksten("en");
    const zinnen = m.stappen.flatMap((s) => s.beelden.map((b) => zinTekst(tk, b.zin)));
    expect(zinnen.filter((z) => / en /.test(z))).toEqual([]);
  });
  it("stap M2: een getal dat de kern als tekst geeft ('29,5') volgt de taal: in het Engels '29.5', in het Nederlands '29,5'", () => {
    const z = { sleutel: "beeld.wandTegenBoven", waarden: { actie: "WB1", gastheer: "C1 en WO1", o: "29,5" } };
    expect(zinTekst(teksten("en"), z)).toBe("Glue the edge of WB1 to C1 and WO1, 29.5 mm above the table.");
    expect(zinTekst(teksten("nl"), z)).toBe("Lijm de zijrand van WB1 tegen C1 en WO1, 29,5 mm boven de tafel.");
    const o = vulBekleding(voorbeeld("ladedoos", "en"));
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const zinnen = m.stappen.flatMap((s) => s.beelden.map((b) => zinTekst(teksten("en"), b.zin)));
    expect(zinnen.filter((x) => /\d,\d/.test(x))).toEqual([]);
  });
  it("het droogteken: '24 u' wordt in het Engels '24 h', in het beeld en in de legenda", () => {
    const o = vulBekleding(voorbeeld("ladedoos", "en"));
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const beelden = m.stappen.flatMap((s) => s.beelden).filter((b) => b.symbolen?.some((x) => x.soort === "drogen" && x.tekst === "24 u"));
    expect(beelden.length).toBeGreaterThan(0);
    const t = { ...tekenInstelling(m, teksten("en"), { x: 0, y: 0, b: 100, h: 80 }), letter: false };
    const svg = beeldSvg(beelden[0]!, t);
    expect(svg).toContain(">24 h<");
    expect(svg).not.toContain(">24 u<");
    expect(legendaPagina(m, teksten("en"), [], "voet")).toContain(">24 h<");
    expect(legendaPagina(m, teksten("nl"), [], "voet")).toContain(">24 u<");
  });
  it("de koppen: een naam midden in een Engelse kop begint met een kleine letter ('Place supports in compartment 4')", () => {
    const o = vulBekleding(voorbeeld("ladedoos", "en"));
    const stappen = handleidingStappen(o, berekenTemplate(o));
    const en = stappen.map((s) => zinTekst(teksten("en"), s.kop));
    expect(en).toContain("Place supports in compartment 4");
    expect(en.filter((k) => /(Place|Fit|the) [A-Z][a-z]/.test(k))).toEqual([]);
    // in het Nederlands staat de naam vooraan: ongewijzigd
    expect(stappen.map((s) => zinTekst(teksten("nl"), s.kop))).toContain("Steunen in vak 4 plaatsen");
  });
  // HM6, V700 (0.9.7, stap C1): het nummer staat er met het woord "vak" (Engels: "compartment") ervoor, zoals in de zin.
  // V81, F-6 (stap M2): elk dekseltje van de Theedoos heeft nu zijn eigen doelvak (1, 2, 3); een opsomming in één vak
  // blijft mogelijk (lades in één richting): de tekenlaag vertaalt haar
  it("het nummer van het doelvak ('1, 2 en 3', HM6) volgt de taal: in het Engels '1, 2 and 3'", () => {
    const o = vulBekleding(voorbeeld("theedoos", "en"));
    const m = maakBeeldmodel(o, berekenTemplate(o), { camera: false }).model;
    const b0 = m.stappen.flatMap((s) => s.beelden).find((x) => x.vak?.nummer === "1")!;
    expect(b0).toBeDefined();
    const b = { ...b0, vak: { ...b0.vak!, nummer: "1, 2 en 3" }, vakken: [] };
    const svg = (taal: "nl" | "en") => beeldSvg(b, { ...tekenInstelling(m, teksten(taal), { x: 0, y: 0, b: 100, h: 80 }), letter: false });
    expect(svg("en")).toContain(">compartment 1, 2 and 3<");
    expect(svg("nl")).toContain(">vak 1, 2 en 3<");
  });
});

