// H20.4 (plan 0.6, OD1–OD4, N12): elk ontwerp bestaat uit onderdelen die los gebouwd, bekleed en getekend
// worden, en samenvoegingen. Elk blok (ook sluiting, lusje en scharnierstrook) hoort bij precies één onderdeel.
// Geen DOM.
import type { Bekledingsvlak } from "./bekleding/vlakken";
import { EENHEID, draaiMat, matMaal, matRichting, omhulling, schuifMat, transformeer, type Blok3D, type Mat, type Vec3 } from "./ruimte";
import { lusjeBlokken, sluitingBlokken } from "./sluiting3d";
import type { LinnenScharnier } from "./scharnieren";
import type { TemplateResultaat } from "./templates/type";

export type OnderdeelSoort = "bak" | "deksel" | "dekselbak" | "romp" | "kast" | "lade" | "kap" | "helft" | "deur" | "schaal" | "kraag" | "schotten" | "plaat" | "legplank";

export interface Onderdeel {
  /** "bak", "deksel", "lade", "kap", "helftA" …; ook de tekstsleutel onderdeel.<id>. */
  id: string;
  soort: OnderdeelSoort;
  /** OD1: alle blok-ids van dit onderdeel (ook sluiting, lusje en de stroken van zijn scharnieren). */
  blokken: string[];
  /** HL8: bij herhaling de blokken per exemplaar; het eerste exemplaar wordt getekend. */
  exemplaren: string[][];
  /** De linnen scharnieren binnen dit onderdeel (beide platen in het onderdeel). */
  scharnieren: string[];
  /** De bekledingsvlakken van dit onderdeel. */
  vlakken: string[];
  /** HL8: n lades, n bakken, 2 deuren. */
  herhaling?: number;
  /** i18n-sleutel van de naam (standaard onderdeel.<id>). */
  naam?: string;
  /** H12.9, SC1, SC2: schotten: het onderdeel waarin ze staan en de exemplaren daarvan (index) met schotten. */
  gastheer?: { id: string; exemplaren: number[] };
}

/** Een tekst uit i18n (zoals Tekst in de handleiding). */
export interface SamenTekst {
  sleutel: string;
  sleutels?: Record<string, string>;
  waarden?: Record<string, string>;
}

export type Verbinding = "lijm" | "linnen" | "schuif" | "inzet";

export interface Samenvoeging {
  /** Tekstsleutel samen.<id>. */
  id: string;
  /** De onderdelen die samenkomen; het laatste is het nieuwe (OD3: accentkleur, pijl). */
  delen: string[];
  verbinding: Verbinding;
  /** De linnen scharnieren die in deze stap gemaakt worden (tussen twee onderdelen). */
  scharnieren: string[];
  /** Het bekledingsvlak (linnen strook "scharnier") dat in deze stap komt. */
  vlak?: string;
  /** BV5: per onderdeel de fase (BV2) die klaar moet zijn; standaard het hele onderdeel (6). */
  fase?: Record<string, number>;
  /** BV5: deze samenvoeging komt vóór fase n van deze onderdelen (scharnier onder het papier). */
  voor?: Record<string, number>;
  /** H12.7: vakdiagram van dit segment (schotten plaatsen). */
  segment?: string;
  /** A10: maat pas na passen bekend (stopstrook). */
  meetNa?: boolean;
  /** HM4, N52: de plaat van de kast waar het nieuwe onderdeel op gelijmd wordt ("K1", "K3"); niet uit het contact geraden. */
  plaat?: string;
  /** SC3, N24: deze samenvoeging komt vóór elke andere samenvoeging met het eerste onderdeel (de gastheer). */
  eerst?: boolean;
  /** Kop en uitleg (standaard samen.<id>.kop en .uitleg). */
  kop?: SamenTekst;
  uitleg?: SamenTekst;
}

interface Def {
  id: string;
  soort: OnderdeelSoort;
  /** Het blok hoort bij dit onderdeel. */
  bij: (b: Blok3D) => boolean;
  /** Exemplaren (HL8): sleutel per blok; zonder: één exemplaar. */
  exemplaar?: (b: Blok3D) => string;
}

const groep = (...g: string[]) => (b: Blok3D) => g.includes(b.groep);
const ids = (...x: string[]) => (b: Blok3D) => x.includes(b.id);

/** OD4: de onderdelen per template, in de volgorde van BV1. */
function definities(r: TemplateResultaat, bekleding: Bekledingsvlak[] = r.bekleding): { delen: (Def & { naam?: string })[]; samen: Omit<Samenvoeging, "scharnieren">[] } {
  const heeft = (g: string) => r.blokken.some((b) => b.groep === g);
  const ladeVan = new Map((r.lades ?? []).flatMap((l) => l.blokken.map((b) => [b, l.id] as const)));
  const lade: Def = { id: "lade", soort: "lade", bij: groep("lade"), exemplaar: (b) => ladeVan.get(b.id) ?? "1" };
  // N27, GV2, GV3 (plan 0.6.1): legplanken los bekleed, daarna met een mal in de beklede romp (van onder naar boven)
  const legplank: Def = { id: "legplank", soort: "legplank", bij: groep("legplank"), exemplaar: (b) => b.id };
  const malHoogten = [...new Set((r.hulpmiddelen ?? []).filter((h) => h.code === "mal").map((h) => h.breedte))];
  const legplankenPlaatsen = heeft("legplank")
    ? [
        {
          id: "legplankenPlaatsen",
          delen: ["romp", "legplank"],
          verbinding: "inzet" as const,
          eerst: true,
          uitleg: { sleutel: "samen.legplankenPlaatsen.uitleg", waarden: { h: malHoogten.map((h) => String(h).replace(".", ",")).join(" / ") } },
        },
      ]
    : [];
  const ladePassen = (basis: string) => (heeft("lade") ? [{ id: "ladePassen", delen: [basis, "lade"], verbinding: "schuif" as const, meetNa: true }] : []);
  switch (r.template) {
    case "kraagdoos":
      return {
        delen: [
          { id: "bak", soort: "bak", bij: groep("bak", "binnenbodem") },
          { id: "kraag", soort: "kraag", bij: groep("kraag") },
          { id: "deksel", soort: "deksel", bij: groep("deksel") },
        ],
        samen: [
          { id: "kraagInBak", delen: ["bak", "kraag"], verbinding: "lijm" },
          { id: "dekselPassen", delen: ["bak", "kraag", "deksel"], verbinding: "schuif" },
        ],
      };
    case "o1":
      return {
        delen: [{ id: "bak", soort: "bak", bij: groep("bak") }, { id: "deksel", soort: "deksel", bij: groep("deksel") }].filter((d): d is Def => r.blokken.some(d.bij)),
        samen: heeft("deksel") ? [{ id: "dekselPassen", delen: ["bak", "deksel"], verbinding: "schuif" as const }] : [],
      };
    case "o2":
      return {
        delen: [{ id: "bak", soort: "bak", bij: groep("bak") }, { id: "kast", soort: "kast", bij: groep("kast", "deksel") }].filter((d): d is Def => r.blokken.some(d.bij)),
        samen: [{ id: "bakOpKast", delen: ["kast", "bak"], verbinding: "lijm", plaat: "K1" }],
      };
    case "o3a":
      return {
        delen: [
          { id: "binnenbak", soort: "bak", bij: ids("A1", "C1a", "C1b", "B1") },
          { id: "buitenbak", soort: "bak", bij: ids("A2", "C2a", "C2b", "B2") },
          { id: "kast", soort: "kast", bij: ids("K1", "K2", "K3") },
        ],
        samen: [
          { id: "binnenbakOpK1", delen: ["kast", "binnenbak"], verbinding: "lijm", plaat: "K1" },
          { id: "buitenbakOpK3", delen: ["kast", "binnenbak", "buitenbak"], verbinding: "lijm", plaat: "K3" },
        ],
      };
    case "o3":
    case "o4":
      return {
        delen: [
          { id: "romp", soort: "romp", bij: groep("romp") },
          ...(r.template === "o3" ? [{ id: "dekselbak", soort: "dekselbak" as const, bij: ids("G", "H1", "H2") }] : []),
          { id: "kast", soort: "kast" as const, bij: ids("K0", "K1", "K2", "K3", "K4") },
          lade,
        ].filter((d): d is Def => r.blokken.some(d.bij)),
        samen: [
          { id: "rompOpK1", delen: ["kast", "romp"], verbinding: "lijm", plaat: "K1" },
          // H2 punt 5, G3, N51 (besluit V17): de dekselbak heeft geen bodem; het midden van zijn binnenkruis ligt op K3.
          // Hij komt dus op K3 vóór hij binnen bekleed wordt (uitzondering op GV4): fase 5 klaar, vóór fase 6
          ...(r.template === "o3" ? [{ id: "dekselbakOpK3", delen: ["kast", "romp", "dekselbak"], verbinding: "lijm" as const, plaat: "K3", fase: { dekselbak: 5 }, voor: { dekselbak: 6 } }] : []),
          ...ladePassen("romp"),
        ],
      };
    case "o5":
      return { delen: [{ id: "romp", soort: "romp" as const, bij: groep("kast") }, legplank, lade].filter((d) => r.blokken.some(d.bij)), samen: [...legplankenPlaatsen, ...ladePassen("romp")] };
    case "chitsu":
      return { delen: [{ id: "kast", soort: "kast", bij: () => true }], samen: [] };
    case "bakkentoren": {
      // N35, GV5 (plan 0.6.1): met "Bekleed alle bakken" uit zijn bakken met een eigen papier een eigen onderdeel
      // (eigen reeks); bakken met hetzelfde papier blijven samen (× n). De groepen volgen uit de vlakken bakN.buiten.
      const groepen = bekleding
        .filter((v) => /^bak\d+\.buiten$/.test(v.id))
        .map((v) => ({ nr: Number(/^bak(\d+)/.exec(v.id)![1]), lagen: new Set(v.blokken.map((z) => z.exemplaar).filter((x): x is string => !!x)) }));
      const bakDefs: (Def & { naam?: string })[] =
        groepen.length > 1
          ? groepen.map((g, i) => ({
              id: i === 0 ? "bak" : `bak${g.nr}`,
              soort: "bak" as const,
              bij: (b: Blok3D) => g.lagen.has(b.groep),
              exemplaar: (b: Blok3D) => b.groep,
              // TS4: een exemplaar heet "Bak 2" (ook als er meer bakken met dit papier zijn: de stap zegt × n)
              ...(i > 0 || g.lagen.size === 1 ? { naam: `onderdeel.bakNr.${g.nr}` } : {}),
            }))
          : [{ id: "bak", soort: "bak", bij: (b) => /^bak\d+$/.test(b.groep), exemplaar: (b) => b.groep }];
      const delen: (Def & { naam?: string })[] = [
        { id: "helftA", soort: "helft", bij: (b) => b.groep === "helft" && /^[WD]A/.test(b.id) },
        { id: "helftB", soort: "helft", bij: (b) => b.groep === "helft" && /^[WD]B/.test(b.id) },
        ...bakDefs,
        ...(heeft("deksel") ? [{ id: "deksel", soort: "deksel" as const, bij: groep("deksel") }] : []),
      ];
      return {
        delen,
        samen: [
          // H17.5, BV5: het linnen scharnier over de volle hoogte komt vóór de buitenbekleding van de helften
          { id: "helftenScharnier", delen: ["helftA", "helftB"], verbinding: "linnen", vlak: "scharnier", fase: { helftA: 1, helftB: 1 }, voor: { helftA: 3, helftB: 3 } },
          // N28, GV1 (plan 0.6.1, correctie van plan 0.6, 6.9): de helften binnen bekleed vóór de bakken erin komen
          { id: "bakkenVerlijmen", delen: ["helftA", "helftB", ...bakDefs.map((d) => d.id)], verbinding: "lijm" },
          ...(heeft("deksel") ? [{ id: "dekselPassen", delen: ["helftA", "helftB", ...bakDefs.map((d) => d.id), "deksel"], verbinding: "schuif" as const }] : []),
        ],
      };
    }
    case "d2":
      return {
        delen: [
          { id: "romp", soort: "romp", bij: groep("kast") },
          ...(heeft("legplank") ? [legplank] : []),
          { id: "deur", soort: "deur", bij: groep("deur"), exemplaar: (b) => (/L\d*$/.test(b.id) ? "L" : "R") },
          { id: "middendriehoek", soort: "plaat", bij: groep("middendriehoek") },
          lade,
        ],
        samen: [
          ...legplankenPlaatsen,
          { id: "middendriehoekOpRomp", delen: ["romp", "middendriehoek"], verbinding: "lijm" },
          // BB16 (V4, N49): zoals D4: de stroken van de deuren als de skeletten van romp en deuren klaar zijn
          { id: "deurenOpRomp", delen: ["romp", "deur"], verbinding: "linnen", vlak: "scharnier", fase: { romp: 1, deur: 1 }, voor: { romp: 3, deur: 3 } },
          ...ladePassen("romp"),
        ],
      };
    case "d3":
      return {
        delen: [
          { id: "bak", soort: "bak", bij: groep("bak") },
          { id: "klep", soort: "deksel", bij: groep("deksel") },
          { id: "kraag", soort: "kraag", bij: groep("kraag") },
        ],
        samen: [
          // 6.6, GV1, GV4 (plan 0.6.1): de kraag in de binnen beklede bak, vóór de klep eraan komt
          { id: "kraagPlaatsen", delen: ["bak", "kraag"], verbinding: "inzet", eerst: true },
          // BB8, N22 (V4, N49): de buitenstrook ligt onder het sierpapier: na de skeletten, vóór buiten bekleden
          { id: "klepScharnier", delen: ["bak", "klep"], verbinding: "linnen", vlak: "scharnier", fase: { bak: 1, klep: 1 }, voor: { bak: 3, klep: 3 } },
        ],
      };
    case "d4":
      return {
        delen: [
          { id: "middenbak", soort: "bak", bij: groep("bak") },
          { id: "schaal", soort: "schaal", bij: groep("schaal"), exemplaar: (b) => (/L\d*$/.test(b.id) ? "L" : "R") },
        ],
        // 6.11, BV5, BB15 (V4, N49): de stroken komen als de skeletten van bak en schalen klaar zijn: vóór de
        // buitenbekleding van de schalen én van de middenbak (op kaal karton; het papier loopt erover)
        samen: [{ id: "schalenScharnier", delen: ["middenbak", "schaal"], verbinding: "linnen", vlak: "scharnier", fase: { middenbak: 1, schaal: 1 }, voor: { middenbak: 3, schaal: 3 } }],
      };
    case "d6":
      // M6: het kruisschot KS hoort bij de koker (geen segment); schotten in een lade zijn een eigen onderdeel (SC1)
      return { delen: [{ id: "romp", soort: "romp", bij: (b) => b.groep === "koker" || (b.groep === "schot" && !b.segment) }, lade], samen: ladePassen("romp") };
    case "d7": {
      const kappen = r.lades?.find((l) => l.id === "kappen");
      return {
        // H18.5, N50 (besluit gebruiker 1 en 2 dec 2026): de klep MK is geen deel van het skelet. Hij hangt aan de
        // achterwand met twee stroken linnen. De vaste bovenplaten zijn inzetten (GV1, GV2): los bekleed, en op de doos
        // gelijmd als de doos binnen bekleed is (V1).
        delen: [
          { id: "binnendoos", soort: "bak", bij: groep("bak") },
          { id: "klep", soort: "deksel", bij: groep("klep") },
          ...(heeft("bovenplaat") ? [{ id: "bovenplaat", soort: "plaat" as const, bij: groep("bovenplaat"), exemplaar: (b: Blok3D) => b.id }] : []),
          { id: "kap", soort: "kap", bij: groep("kap"), exemplaar: (b) => (kappen?.tegen?.includes(b.id) ? "2" : "1") },
        ],
        samen: [
          // BV5: de buitenstrook op het kale karton, vóór buiten bekleden van doos en klep
          { id: "klepScharnier", delen: ["binnendoos", "klep"], verbinding: "linnen", vlak: "scharnier", fase: { binnendoos: 1, klep: 1 }, voor: { binnendoos: 3, klep: 3 } },
          // SN6: de binnenstrook ná buiten bekleden van doos en klep, vóór binnen bekleden
          { id: "klepBinnenScharnier", delen: ["binnendoos", "klep"], verbinding: "linnen", vlak: "binnenscharnier", fase: { binnendoos: 3, klep: 3 }, voor: { binnendoos: 6, klep: 6 } },
          ...(heeft("bovenplaat") ? [{ id: "bovenplatenOpDoos", delen: ["binnendoos", "bovenplaat"], verbinding: "lijm" as const }] : []),
          { id: "kappenSchuiven", delen: ["binnendoos", "klep", ...(heeft("bovenplaat") ? ["bovenplaat"] : []), "kap"], verbinding: "schuif" },
        ],
      };
    }
    case "veelhoek":
      return {
        delen: [
          { id: "bak", soort: "bak" as const, bij: groep("bak") },
          { id: "kraag", soort: "kraag" as const, bij: groep("kraag") },
          { id: "deksel", soort: "deksel" as const, bij: groep("deksel") },
        ].filter((d) => r.blokken.some(d.bij)),
        samen: [
          ...(heeft("kraag") ? [{ id: "kraagInBak", delen: ["bak", "kraag"], verbinding: "lijm" as const }] : []),
          ...(heeft("deksel") ? [{ id: "dekselPassen", delen: ["bak", ...(heeft("kraag") ? ["kraag"] : []), "deksel"], verbinding: "schuif" as const }] : []),
        ],
      };
  }
}

/** Alle blokken van een ontwerp: de template, de sluiting, de lusjes en de stroken van de linnen scharnieren. */
export function alleBlokken(r: TemplateResultaat): Blok3D[] {
  return [...r.blokken, ...(r.sluiting ? sluitingBlokken(r) : []), ...lusjeBlokken(r), ...(r.linnenScharnieren ?? []).flatMap((s) => s.stroken)];
}

/** Vlak-id → binnen, buiten, binnenlinnen (BV2: fase 4) of front (na binnen). */
export function vlakFase(v: Pick<Bekledingsvlak, "id" | "type">): 3 | 4 | 6 | 7 {
  // een linnen strook binnen een onderdeel (D7: de klep) is een binnenscharnier
  if (v.type === "binnenlinnen" || v.id === "scharnier") return 4;
  if (v.type === "lade-front") return 7;
  if (/\.binnen$|binnenbodem$/.test(v.id)) return 6;
  return 3;
}

/**
 * BK2, N14, U7, BV3 (plan 0.8.1, C6): de frontplaat LF van een lade is een eigen onderdeel. Hij wordt apart bekleed
 * (omslag 12 rondom) en daarna op de lade gelijmd: ná buiten bekleden van de lade (het buitenvel ligt eronder) en vóór
 * het lusje (de gleuf gaat door frontplaat en voorwand; de uiteinden van het lusje komen onder het binnenpapier).
 */
function frontplaatApart(r: TemplateResultaat, delen: Def[], samen: Omit<Samenvoeging, "scharnieren">[]): void {
  const isFront = (b: Blok3D) => b.groep === "lade" && b.code === "LF";
  const i = delen.findIndex((d) => d.id === "lade");
  if (i < 0 || !r.blokken.some(isFront)) return;
  const lade = delen[i]!;
  delen[i] = { ...lade, bij: (b) => lade.bij(b) && !isFront(b) };
  delen.splice(i + 1, 0, { id: "frontplaat", soort: "plaat", bij: isFront, ...(lade.exemplaar ? { exemplaar: lade.exemplaar } : {}) });
  samen.push({ id: "frontOpLade", delen: ["lade", "frontplaat"], verbinding: "lijm", fase: { lade: 3, frontplaat: 7 }, voor: { lade: 5 } });
}

/**
 * H12.9, SC1–SC3 (plan 0.6.1, N23, N24): elk schot met een segment hoort bij het onderdeel waarvan de binnenruimte het
 * bevat (SC2: de gastheer uit de geometrie, het kleinste exemplaar dat het schot omvat). Per gastheer één onderdeel
 * `schotten.<segment>` (bij herhaling `schotten.<gastheer>`, één exemplaar per lade of bak), direct na de gastheer in
 * de volgorde, en een samenvoeging "schotten plaatsen" ná binnen bekleden van de gastheer en vóór elke andere
 * samenvoeging met die gastheer.
 */
function schottenPerSegment(
  r: TemplateResultaat,
  blokken: Blok3D[],
  delen: (Def & { naam?: string; gastheer?: Onderdeel["gastheer"] })[],
  samen: Omit<Samenvoeging, "scharnieren">[],
  vanBlok: Map<string, string>,
): void {
  const schotten = blokken.filter((b) => b.groep === "schot" && b.segment && !vanBlok.has(b.id));
  if (schotten.length === 0) return;
  // de exemplaren van elk onderdeel (gesloten stand), met hun omhulling
  const kandidaten: { id: string; sleutel: string; index: number; min: Vec3; max: Vec3; volume: number; blokken: Blok3D[] }[] = [];
  // een kraag is geen gastheer (de schotten staan binnen de kraag in de bak, 6.6)
  for (const d of delen.filter((x) => x.soort !== "kraag")) {
    const eigen = blokken.filter((b) => vanBlok.get(b.id) === d.id && b.materiaal === "karton" && !b.volgt);
    const sleutels = [...new Set(eigen.map((b) => d.exemplaar?.(b) ?? "1"))];
    sleutels.forEach((sleutel, index) => {
      const ex = eigen.filter((b) => (d.exemplaar?.(b) ?? "1") === sleutel);
      const h = omhulling(ex);
      kandidaten.push({ id: d.id, sleutel, index, min: h.min, max: h.max, volume: (h.max[0] - h.min[0]) * (h.max[1] - h.min[1]) * (h.max[2] - h.min[2]), blokken: ex });
    });
  }
  const gastheerVan = (b: Blok3D) => {
    const c = midden(b);
    const binnen = kandidaten.filter((k) => [0, 1, 2].every((i) => c[i]! >= k.min[i]! - 0.5 && c[i]! <= k.max[i]! + 0.5));
    // de binnenruimte: het schot staat op een plaat van de gastheer (zijn bodem of tussenbodem, hoogstens 1,5 lager)
    const staatOp = (k: (typeof kandidaten)[number]) =>
      k.blokken.some((p) => p.max[1] <= b.min[1] + 0.01 && p.max[1] >= b.min[1] - 1.5 && p.min[0] <= c[0]! && p.max[0] >= c[0]! && p.min[2] <= c[2]! && p.max[2] >= c[2]!);
    const metBodem = binnen.filter(staatOp);
    return (metBodem.length ? metBodem : binnen).sort((a, x) => a.volume - x.volume)[0];
  };
  const perGastheer = new Map<string, { segmenten: Set<string>; exemplaren: Map<string, { index: number; ids: string[] }> }>();
  for (const b of schotten) {
    const g = gastheerVan(b);
    if (!g) continue; // OD1: blijft zonder onderdeel en geeft een fout
    const x = perGastheer.get(g.id) ?? { segmenten: new Set<string>(), exemplaren: new Map() };
    perGastheer.set(g.id, x);
    x.segmenten.add(b.segment!);
    const ex = x.exemplaren.get(g.sleutel) ?? { index: g.index, ids: [] };
    x.exemplaren.set(g.sleutel, ex);
    ex.ids.push(b.id);
  }
  for (const [gastheer, x] of perGastheer) {
    const segmenten = [...x.segmenten];
    const id = segmenten.length === 1 ? `schotten.${segmenten[0]}` : `schotten.${gastheer}`;
    const leden = new Map([...x.exemplaren.entries()].flatMap(([sleutel, ex]) => ex.ids.map((i) => [i, sleutel] as const)));
    const exemplaren = [...x.exemplaren.values()].map((e) => e.index).sort((a, b) => a - b);
    const gastheerDef = delen.find((d) => d.id === gastheer)!;
    const aantalGastheer = kandidaten.filter((k) => k.id === gastheer).length;
    delen.splice(delen.indexOf(gastheerDef) + 1, 0, {
      id,
      soort: "schotten",
      bij: (b) => leden.has(b.id),
      exemplaar: (b) => leden.get(b.id) ?? "1",
      naam: `onderdeel.schottenVan.${gastheer}`,
      gastheer: { id: gastheer, exemplaren },
    });
    for (const s of schotten) if (leden.has(s.id)) vanBlok.set(s.id, id);
    // SC5: "Schotten in de dekselbak plaatsen"; bij een deel van de exemplaren met hun nummer ("Schotten in bak 2 plaatsen")
    const alle = aantalGastheer <= 1 || exemplaren.length === aantalGastheer;
    samen.push({
      id: `schottenPlaatsen.${id.slice("schotten.".length)}`,
      delen: [gastheer, id],
      verbinding: "inzet",
      segment: segmenten[0]!,
      // SC3, GV8: ná binnen bekleden (en een front) van de gastheer; daarna wordt de gastheer niet meer opgepakt
      eerst: true,
      kop: alle
        ? { sleutel: "samen.schottenPlaatsen.kop", sleutels: { gastheer: `gastheer.${gastheer}` } }
        : { sleutel: "samen.schottenPlaatsenNr.kop", sleutels: { gastheer: `gastheerKaal.${gastheer}` }, waarden: { n: exemplaren.map((i) => String(i + 1)).join(", ") } },
      uitleg: { sleutel: "samen.schottenPlaatsen.uitleg" },
    });
  }
}

/** OD1–OD4: de onderdelen en samenvoegingen van een ontwerp. */
export function onderdelenVan(r: TemplateResultaat, bekleding: Bekledingsvlak[] = r.bekleding): { onderdelen: Onderdeel[]; samenvoegingen: Samenvoeging[]; fouten: string[] } {
  const def = definities(r, bekleding);
  const delen: (Def & { naam?: string; gastheer?: Onderdeel["gastheer"] })[] = [...def.delen];
  const samen: Omit<Samenvoeging, "scharnieren">[] = [...def.samen];
  frontplaatApart(r, delen, samen);
  const fouten: string[] = [];
  const blokken = alleBlokken(r);
  const perId = new Map(blokken.map((b) => [b.id, b]));
  const vanBlok = new Map<string, string>();
  // eerst de eigen blokken; dan wat een plaat volgt (strook, pen, lusje) bij het onderdeel van die plaat
  const volgtOp = (b: Blok3D) => b.volgt ?? b.id;
  for (const b of blokken.filter((x) => !x.volgt)) {
    const i = delen.findIndex((d) => d.bij(b));
    if (i < 0) continue;
    vanBlok.set(b.id, delen[i]!.id);
  }
  // H12.9, SC1–SC3 (N23, N24): de schotten van elk segment zijn een eigen onderdeel bij hun gastheer
  schottenPerSegment(r, blokken, delen, samen, vanBlok);
  const onderdelen: Onderdeel[] = delen.map((d) => ({ id: d.id, soort: d.soort, blokken: [], exemplaren: [], scharnieren: [], vlakken: [], ...(d.naam ? { naam: d.naam } : {}), ...(d.gastheer ? { gastheer: d.gastheer } : {}) }));
  const exemplaarSleutels = new Map<string, Map<string, string[]>>();
  for (const b of blokken.filter((x) => x.volgt)) {
    const o = vanBlok.get(volgtOp(b));
    if (o) vanBlok.set(b.id, o);
  }
  for (const b of blokken) {
    const o = vanBlok.get(b.id);
    if (!o) {
      fouten.push(`blok ${b.id} zonder onderdeel`);
      continue;
    }
    const i = delen.findIndex((d) => d.id === o);
    onderdelen[i]!.blokken.push(b.id);
    const basis = perId.get(volgtOp(b)) ?? b;
    const sleutel = delen[i]!.exemplaar?.(basis) ?? "1";
    const kaart = exemplaarSleutels.get(o) ?? new Map<string, string[]>();
    exemplaarSleutels.set(o, kaart);
    kaart.set(sleutel, [...(kaart.get(sleutel) ?? []), b.id]);
  }
  for (const o of onderdelen) {
    o.exemplaren = [...(exemplaarSleutels.get(o.id)?.values() ?? [])];
    if (o.exemplaren.length > 1) o.herhaling = o.exemplaren.length;
  }
  // linnen scharnieren: binnen één onderdeel, anders bij de samenvoeging van beide onderdelen
  const samenvoegingen: Samenvoeging[] = samen.map((s) => ({ ...s, scharnieren: [] }));
  for (const s of r.linnenScharnieren ?? []) {
    const [a, b] = s.platen.map((p) => vanBlok.get(p));
    // een strook van een samenvoeging (vlak "scharnier") hoort bij die samenvoeging
    const viaVlak = samenvoegingen.find((x) => x.vlak && x.vlak === s.vlak);
    if (viaVlak) viaVlak.scharnieren.push(s.id);
    else if (a && a === b) onderdelen.find((o) => o.id === a)!.scharnieren.push(s.id);
    else {
      const sv = samenvoegingen.find((x) => x.verbinding === "linnen" && x.delen.includes(a ?? "") && x.delen.includes(b ?? ""));
      if (sv) sv.scharnieren.push(s.id);
      else if (a) onderdelen.find((o) => o.id === a)!.scharnieren.push(s.id);
      else fouten.push(`scharnier ${s.id} zonder onderdeel`);
    }
  }
  // vlakken: bij het onderdeel van de meeste blokken; de linnen strook "scharnier" bij zijn samenvoeging
  for (const v of bekleding) {
    const sv = samenvoegingen.find((x) => x.vlak === v.id);
    if (sv) continue;
    const telling = new Map<string, number>();
    for (const z of v.blokken) {
      const o = vanBlok.get(z.id);
      if (o) telling.set(o, (telling.get(o) ?? 0) + 1);
    }
    // een linnen strook zonder blokken: bij het onderdeel van de eerste plaat van zijn scharnier
    const strook = (r.linnenScharnieren ?? []).find((x) => x.vlak === v.id);
    const beste = [...telling.entries()].sort((x, y) => y[1] - x[1])[0]?.[0] ?? (strook ? vanBlok.get(strook.platen[0]) : undefined);
    if (beste) onderdelen.find((o) => o.id === beste)!.vlakken.push(v.id);
    else fouten.push(`vlak ${v.id} zonder onderdeel`);
  }
  for (const sv of samenvoegingen) if (sv.vlak && !bekleding.some((v) => v.id === sv.vlak)) delete sv.vlak;
  return { onderdelen: onderdelen.filter((o) => o.blokken.length > 0), samenvoegingen: samenvoegingen.filter((s) => s.delen.every((d) => onderdelen.some((o) => o.id === d && o.blokken.length > 0))), fouten };
}

// ------------------------------------------------------------------ eigen assenstelsel (OD2, U5, U8)

const midden = (b: Pick<Blok3D, "min" | "max">): Vec3 => [0, 1, 2].map((i) => (b.min[i]! + b.max[i]!) / 2) as Vec3;
const min3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const punt3 = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kruis3 = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/**
 * U8: een kast plat op het linnen: vanaf de grootste (laagste) plaat elke plaat om zijn buitenscharnier uitklappen
 * tot hij in het vlak van zijn buur ligt, aan de andere kant van de as. Geeft per blok de matrix.
 */
export function platteKast(blokken: Blok3D[], scharnieren: LinnenScharnier[], dichtTot = 0): Map<string, Mat> {
  const platen = blokken.filter((b) => b.materiaal === "karton" && !b.volgt);
  const uit = new Map<string, Mat>();
  if (platen.length === 0) return uit;
  const opp = (b: Blok3D) => {
    const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!).sort((x, y) => y - x);
    return m[0]! * m[1]!;
  };
  // de onderste van de grootste platen (de bodem): dan ligt de buitenkant van de kast onder, op het linnen
  const grootste = Math.max(...platen.map(opp));
  const basis = platen.filter((b) => opp(b) >= grootste * 0.9).sort((a, b) => a.min[1] - b.min[1] || opp(b) - opp(a))[0]!;
  uit.set(basis.id, EENHEID);
  // HM4 (W5): `dichtTot` = de platen tot die diepte (scharnieren vanaf de basis) blijven dicht: het tussenbeeld op 90°
  const diepte = new Map([[basis.id, 0]]);
  const ids = new Set(platen.map((b) => b.id));
  const buiten = scharnieren.filter((s) => s.zijde === "buiten" && ids.has(s.platen[0]) && ids.has(s.platen[1]));
  const perId = new Map(platen.map((b) => [b.id, b]));
  const rij = [basis.id];
  while (rij.length) {
    const ouder = rij.shift()!;
    for (const s of buiten) {
      const kind = s.platen[0] === ouder ? s.platen[1] : s.platen[1] === ouder ? s.platen[0] : null;
      if (!kind || uit.has(kind)) continue;
      diepte.set(kind, diepte.get(ouder)! + 1);
      if (diepte.get(kind)! <= dichtTot) {
        uit.set(kind, uit.get(ouder)!);
        rij.push(kind);
        continue;
      }
      const P = perId.get(ouder)!;
      const K = perId.get(kind)!;
      const a = norm(s.as.richting);
      const q = s.as.punt;
      const loodrecht = (c: Vec3) => {
        const v = min3(c, q);
        const l = punt3(v, a);
        return norm([v[0] - a[0] * l, v[1] - a[1] * l, v[2] - a[2] * l]);
      };
      // de normaal van het kind exact in het vlak van de ouder, aan de andere kant van de as
      const nK = normaal(K);
      const nP = normaal(P);
      const basisHoek = Math.atan2(punt3(a, kruis3(nK, nP)), punt3(nK, nP));
      const uK = loodrecht(midden(K));
      const uP = loodrecht(midden(P));
      const hoek = [basisHoek, basisHoek + Math.PI]
        .map((h) => ({ h, d: punt3(matRichting(draaiMat([0, 0, 0], a, h), uK), uP) }))
        .sort((x, y) => x.d - y.d)[0]!.h;
      let M = matMaal(uit.get(ouder)!, draaiMat(q, a, hoek));
      // F9, 6.3 (plan 0.6.1): exact neerleggen: de buitenkant in het vlak van de basis (op het linnen) en de spleet van
      // het linnen (strook − 2 × 15; bij een vaste hoek t) tot de buurplaat, aan de andere kant van de as
      const pb = transformeer(P, uit.get(ouder)!);
      const kb = transformeer(K, M);
      // de dikte-as van de ouder zoals hij nu ligt (in het tussenbeeld staat de rug rechtop, HM4)
      const maten = [0, 1, 2].map((i) => pb.max[i]! - pb.min[i]!);
      const nAs = maten.indexOf(Math.min(...maten)) as 0 | 1 | 2;
      const asWereld = matRichting(uit.get(ouder)!, a).map(Math.abs);
      const langs = asWereld.indexOf(Math.max(...asWereld));
      const rijAs = [0, 1, 2].find((i) => i !== nAs && i !== langs)!;
      const spleet = s.spleet ?? Math.max(0, s.breedte - 2 * 15);
      const kant = (kb.min[rijAs]! + kb.max[rijAs]!) / 2 >= (pb.min[rijAs]! + pb.max[rijAs]!) / 2 ? 1 : -1;
      const d: Vec3 = [0, 0, 0];
      d[rijAs] = kant > 0 ? pb.max[rijAs]! + spleet - kb.min[rijAs]! : pb.min[rijAs]! - spleet - kb.max[rijAs]!;
      d[nAs] = pb.min[nAs]! - kb.min[nAs]!;
      M = matMaal(schuifMat(d), M);
      uit.set(kind, M);
      rij.push(kind);
    }
  }
  // platen zonder buitenscharnier blijven staan
  for (const b of platen) if (!uit.has(b.id)) uit.set(b.id, EENHEID);
  return uit;
}

/** De normaal van een ongedraaide plaat: zijn dunste as. */
function normaal(b: Blok3D): Vec3 {
  const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  const n: Vec3 = [0, 0, 0];
  n[m.indexOf(Math.min(...m))] = 1;
  return n;
}

/** OD2: blokken op de tafel: midden op x = z = 0, onderkant op y = 0. */
export function opTafel(blokken: Blok3D[]): Blok3D[] {
  if (blokken.length === 0) return blokken;
  const o = omhulling(blokken);
  const d: Vec3 = [-(o.min[0] + o.max[0]) / 2, -o.min[1], -(o.min[2] + o.max[2]) / 2];
  return blokken.map((b) => transformeer(b, schuifMat(d)));
}

/** AZ3: 180° om de lengteas (x), daarna weer op de tafel. */
export function omdraaien(blokken: Blok3D[]): Blok3D[] {
  if (blokken.length === 0) return blokken;
  const o = omhulling(blokken);
  const m = draaiMat([(o.min[0] + o.max[0]) / 2, (o.min[1] + o.max[1]) / 2, (o.min[2] + o.max[2]) / 2], [1, 0, 0], Math.PI);
  return opTafel(blokken.map((b) => transformeer(b, m)));
}

/**
 * KH2b (besluit gebruiker, STOP 2): de open zijkant van een kast (een romp met een open voorkant): de richting van een
 * zijde van de omhulling waar geen kartonplaat ligt, terwijl de bovenkant dicht is. Een bak (open boven) of een
 * onderdeel zonder open zijkant: undefined.
 */
export function openZijkant(blokken: Blok3D[]): Vec3 | undefined {
  const karton = blokken.filter((b) => b.materiaal === "karton");
  if (karton.length < 3) return undefined;
  const h = omhulling(karton);
  const dicht = (as: 0 | 1 | 2, plus: boolean): boolean => {
    const [a1, a2] = ([0, 1, 2] as const).filter((i) => i !== as) as [0 | 1 | 2, 0 | 1 | 2];
    const vlak = (h.max[a1] - h.min[a1]) * (h.max[a2] - h.min[a2]);
    const rand = plus ? h.max[as] : h.min[as];
    const bedekt = karton
      .filter((b) => b.max[as] - b.min[as] <= Math.min(b.max[a1] - b.min[a1], b.max[a2] - b.min[a2]) + 1e-6 && Math.abs((plus ? b.max[as] : b.min[as]) - rand) < 3)
      .reduce((t, b) => t + (b.max[a1] - b.min[a1]) * (b.max[a2] - b.min[a2]), 0);
    return bedekt > 0.5 * vlak;
  };
  if (!dicht(1, true)) return undefined;
  for (const [as, plus] of [[2, true], [2, false], [0, true], [0, false]] as const) {
    if (!dicht(as, plus)) {
      const d: Vec3 = [0, 0, 0];
      d[as] = plus ? 1 : -1;
      return d;
    }
  }
  return undefined;
}

/**
 * KH2b: de matrix die `rond` (de kast) op zijn rug legt, om het midden van de kast, en het geheel `alle` daarna op de
 * tafel zet. Voor een samenvoeging: het hele werkstuk draait mee.
 */
export function kantelMat(rond: Blok3D[], alle: Blok3D[], open: Vec3): Mat {
  const o = omhulling(rond);
  const as: Vec3 = [-open[2], 0, open[0]];
  const l = Math.hypot(...as) || 1;
  const m = draaiMat([(o.min[0] + o.max[0]) / 2, (o.min[1] + o.max[1]) / 2, (o.min[2] + o.max[2]) / 2], [as[0] / l, as[1] / l, as[2] / l], Math.PI / 2);
  const ymin = Math.min(...alle.map((b) => transformeer(b, m).min[1]));
  return matMaal(schuifMat([0, -ymin, 0]), m);
}

/** KH2b: kantel de blokken zodat de open zijkant `open` boven is (de achterwand op de tafel); `terug`: weer rechtop. */
export function kantelen(blokken: Blok3D[], open: Vec3, terug = false): Blok3D[] {
  if (blokken.length === 0) return blokken;
  const o = omhulling(blokken);
  const as: Vec3 = [open[1] * 0 - open[2] * 1, open[2] * 0 - open[0] * 0, open[0] * 1 - open[1] * 0];
  const l = Math.hypot(...as) || 1;
  const m = draaiMat([(o.min[0] + o.max[0]) / 2, (o.min[1] + o.max[1]) / 2, (o.min[2] + o.max[2]) / 2], [as[0] / l, as[1] / l, as[2] / l], terug ? -Math.PI / 2 : Math.PI / 2);
  return opTafel(blokken.map((b) => transformeer(b, m)));
}

/**
 * OD2: de blokken van een onderdeel (het eerste exemplaar) in zijn eigen assenstelsel: gesloten stand op de tafel
 * (U5); een kast plat op het linnen (U8). Stroken en sluiting volgen hun plaat.
 */
export function eigenBlokken(r: TemplateResultaat, o: Onderdeel, alle: Blok3D[] = alleBlokken(r)): Blok3D[] {
  const ids = new Set(o.exemplaren[0] ?? o.blokken);
  const blokken = alle.filter((b) => ids.has(b.id));
  if (o.soort === "kast") {
    const m = platteKast(blokken, r.linnenScharnieren ?? []);
    return opTafel(blokken.map((b) => transformeer(b, m.get(b.volgt ?? b.id) ?? EENHEID)));
  }
  return opTafel(blokken);
}

/**
 * H15.7, BZ1, BZ2 (plan 0.6.1, N25): elke blokzijde van een onderdeel met herhaling (n lades, n bakken, 2 deuren,
 * 2 kappen, 2 schalen) krijgt haar exemplaar, zodat "binnen" naar het midden van die ene lade of bak wijst. Bron: de
 * exemplaren van de onderdelen (één bron). Een blokzijde met een eigen exemplaar houdt dat.
 */
export function metExemplaren(r: TemplateResultaat): TemplateResultaat {
  const { onderdelen, fouten } = onderdelenVan(r);
  // OD1, SC-d (plan 0.6.1): een blok zonder onderdeel is een harde fout: een melding in de app (en de export weigert)
  const zonder = fouten.filter((f) => f.startsWith("blok ")).map((f) => f.split(" ")[1]!);
  if (zonder.length) r = { ...r, meldingen: [...r.meldingen, { code: "blok-zonder-onderdeel", waarden: { blokken: zonder.join(", ") } }] };
  const vanBlok = new Map<string, string>();
  for (const o of onderdelen) {
    if (o.exemplaren.length < 2) continue;
    o.exemplaren.forEach((ex, i) => ex.forEach((id) => vanBlok.set(id, `${o.id}${i + 1}`)));
  }
  r = schotVlakkenPerOnderdeel(r, onderdelen);
  if (vanBlok.size === 0) return r;
  const bekleding = r.bekleding.map((v) =>
    v.blokken.some((z) => !z.exemplaar && vanBlok.has(z.id)) ? { ...v, blokken: v.blokken.map((z) => (z.exemplaar || !vanBlok.has(z.id) ? z : { ...z, exemplaar: vanBlok.get(z.id)! })) } : v,
  );
  return { ...r, bekleding };
}

/**
 * H12.9, SC1, SC4: met schotten in meer dan één gastheer krijgt elk schottenonderdeel een eigen vlak
 * `schotten.<segment>` (eigen bekleedstap); het papier volgt uit de schotten van dat onderdeel. Het papier dat voor
 * "schotten" gekozen is, geldt ook voor deze vlakken (laagVoor).
 */
function schotVlakkenPerOnderdeel(r: TemplateResultaat, onderdelen: Onderdeel[]): TemplateResultaat {
  const sv = r.bekleding.find((v) => v.id === "schotten");
  const delen = onderdelen.filter((o) => o.soort === "schotten");
  if (!sv || delen.length < 2) return r;
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const bron = sv.extra?.schotten ?? [];
  const nieuw = delen.map((o) => {
    const ids = new Set(o.blokken);
    const groepen = new Map<string, { code: string; lengte: number; aantal: number }>();
    for (const id of o.blokken) {
      const b = perId.get(id);
      if (!b || b.groep !== "schot") continue;
      const lengte = Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]);
      const k = `${b.code}|${lengte.toFixed(2)}`;
      const g = groepen.get(k) ?? { code: b.code, lengte, aantal: 0 };
      g.aantal += 1;
      groepen.set(k, g);
    }
    const papier = [...groepen.values()].map((g) => {
      const gelijk = bron.filter((x) => x.code === g.code).sort((a, b) => Math.abs(a.lengte - 16 - g.lengte) - Math.abs(b.lengte - 16 - g.lengte))[0];
      return { code: g.code, lengte: gelijk?.lengte ?? g.lengte + 16, breedte: gelijk?.breedte ?? sv.maat.Ho * 2 + sv.maat.Wo, aantal: g.aantal };
    });
    return { ...sv, id: `schotten.${o.id.slice("schotten.".length)}`, blokken: sv.blokken.filter((z) => ids.has(z.id)), extra: { ...sv.extra, schotten: papier } };
  });
  return { ...r, bekleding: r.bekleding.flatMap((v) => (v === sv ? nieuw : [v])) };
}
