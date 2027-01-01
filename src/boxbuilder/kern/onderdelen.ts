// H20.4 (plan 0.6, OD1–OD4, N12): elk ontwerp bestaat uit onderdelen die los gebouwd, bekleed en getekend
// worden, en samenvoegingen. Elk blok (ook sluiting, lusje en scharnierstrook) hoort bij precies één onderdeel.
// Geen DOM.
import { voetjesMal } from "./modulair/sier"; import { HANDVAT_CODE } from "./modulair/module/handvat";
import type { Bekledingsvlak } from "./bekleding/vlakken";
import { herzien } from "./herzien";
import type { Bouwplan, OnderdeelDef as Def } from "./bouwplan";
import { EENHEID, draaiMat, hoekenVan, inverseMat, matMaal, matRichting, omhulling, schuifMat, transformeer, type Blok3D, type Mat, type Vec3 } from "./ruimte";
import { lusjeBlokken, sluitingBlokken } from "./sluiting3d";
import type { LinnenScharnier } from "./scharnieren";
import { templateInfo } from "./templates";
import type { TemplateResultaat } from "./templates/type";
import type { BakPlaats, DekPlaats, KlepSoort, SteunPlaats } from "./modulair/modules";

export type OnderdeelSoort = "bak" | "deksel" | "dekselbak" | "romp" | "kast" | "lade" | "kap" | "helft" | "deur" | "schaal" | "kraag" | "schotten" | "plaat" | "legplank"
  // H27, MR21 (vanaf 0.8.5): de steunen van één vak van een modulaire doos
  | "steun"
  // H27, KP3 (bouwplan 0.8.6): een klep met haar scharniersteun
  | "klep"
  // H29, IZ11 (bouwplan 0.8.7): een gevouwen inzet van vouwkarton
  | "inzet";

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
  /** i18n-sleutel van de naam in een zin (standaard lid.<soort>): het deurtje is een deur, de aanslag een steun. */
  lid?: string;
  /** H12.9, SC1, SC2: schotten: het onderdeel waarin ze staan en de exemplaren daarvan (index) met schotten. */
  gastheer?: { id: string; exemplaren: number[] };
}

/** De naam van een onderdeel in een zin ("de bak", "het deurtje"). */
export function lidSleutel(x: (Pick<Onderdeel, "soort" | "lid"> & { id?: string }) | undefined): string {
  // V971 (0.9.7, stap H): de klep van de D7 en de D3 heet in de titel "Klep"; de zinnen zeiden "het deksel"
  return x ? (x.lid ?? (x.id === "klep" ? "lid.klep" : `lid.${x.soort}`)) : "lid.bak";
}

/** Een tekst uit i18n (zoals Tekst in de handleiding). */
export interface SamenTekst {
  sleutel: string;
  sleutels?: Record<string, string>;
  waarden?: Record<string, string>;
}

/** H27.31, ZN3, V603 (0.9.6, stap E): "splitpen": de armen van de zwenkniveaus: door de gaten vast, zonder lijm; het draait. */
export type Verbinding = "lijm" | "linnen" | "schuif" | "inzet" | "splitpen";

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
  /** A10: maat pas na passen bekend (stopstrook). */ meetNa?: boolean;
  /** 27.35, KL1 (0.9.12): het nieuwe deel staat met zijn bodem op de bovenrand van het eerste (het papier van beide ertussen): daar komt de lijm. */ opRand?: true;
  /** LC8 (bouwplan 0.8.6): het geschoven deel blijft daarna in de gastheer (een lade in een cel): later staat het erbij. */
  blijftIn?: true;
  /** HM4, N52: de plaat van de kast waar het nieuwe onderdeel op gelijmd wordt ("K1", "K3"); niet uit het contact geraden. */
  plaat?: string;
  /** SC3, N24: deze samenvoeging komt vóór elke andere samenvoeging met het eerste onderdeel (de gastheer). */
  eerst?: boolean;
  /** H27, MR24: deze samenvoeging komt ná deze samenvoegingen (een bak met zijn eigen bakken erin; het laagste niveau eerst). */
  na?: string[];
  /** H27, MR23 (MK5, L4): steunen plaatsen: per steun de wand en de richting; niet uit het contact geraden. */
  steunen?: SteunPlaats[];
  /** H27, MR27, DR6 (bouwplan 0.8.6): schotten plaatsen in de eigen ruimte van deze cel (het segment): ná de steunen. */
  celRuimte?: string;
  /** H27, DR5 (bouwplan 0.8.6): richels plaatsen: per richel de wand, de richting en de hoogte van de mal. */
  richels?: SteunPlaats[];
  /** H27, DK10 (bouwplan 0.8.6): dek plaatsen: de plaat op de drager (lijm op de bovenkant van de steunen). */
  dek?: DekPlaats;
  /** H27, KP2, KP4 (bouwplan 0.8.6): dekseltje past (schuif) of klep in de cel (lijm): de soort, met haar exemplaren. */
  klep?: KlepSoort;
  /** H27, MR24: bak passen: per exemplaar de cel (vak, niveau, speling). */
  cel?: BakPlaats[];
  /**
   * FP3, V451 (0.9.5): frontplaat passen: de lade staat dicht in deze gastheer (de doos) en de frontplaat komt tegen de
   * wand; de beelden tonen de gastheer met zijn inhoud. B8: het lusje en de knop van de lade komen erna.
   */
  frontplaat?: { gastheer: string };
  /**
   * H27.31, SI2, SI3 (0.9.6, stap E; V606, V607): een etiketvak of de voetjes op een deel van het eerste onderdeel lijmen:
   * per exemplaar zijn blokken en het blok waar hij op zit (`drager`). Daarna hoort hij bij dat onderdeel (`naPlakken`).
   */
  plakt?: { soort: "etiketvak" | "voetjes"; exemplaren: { blokken: string[]; drager: string }[] };
  /** LK1, GV3 (0.9.5): legplanken plaatsen in de modulaire doos: de mallen (lengte × hoogte) voor de hulpmiddelen van de stap. */
  mallen?: { lengte: number; breedte: number }[];
  /**
   * LK1, B10, HM2 (0.9.5, stap F): de richtingen waarlangs het nieuwe deel ook kan komen, na "van boven" (de vrije baan):
   * de kant van de lades, als er een strook boven de opening ligt (de ladeplank komt dan door de opening).
   */
  open?: Vec3[];
  /** Kop en uitleg (standaard samen.<id>.kop en .uitleg). */
  kop?: SamenTekst;
  uitleg?: SamenTekst;
}

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen per template komen uit de template zelf (`TemplateInfo.bouwplan`). */
function definities(r: TemplateResultaat, bekleding: Bekledingsvlak[] = r.bekleding): Bouwplan {
  return templateInfo(r.template).bouwplan(r, bekleding);
}

/** Alle blokken van een ontwerp: de template, de sluiting, de lusjes en de stroken van de linnen scharnieren. */
export function alleBlokken(r: TemplateResultaat): Blok3D[] {
  return [...sierLos(r), ...(r.sluiting ? sluitingBlokken(r) : []), ...lusjeBlokken(r), ...(r.linnenScharnieren ?? []).flatMap((s) => s.stroken)];
}

/** H27.31, SI3 (V606): de etiketvakken die een eigen onderdeel zijn; in het geheel van een doos met meer rompen niet (haar losse doos bouwt ze, RP5). */
const eigenEtiketten = (r: TemplateResultaat) => (r.modulair?.rompDelen?.length ? [] : (r.modulair?.etiketvakken ?? []));

/**
 * H27.31, SI2, SI3 (0.9.6, stap E; V606, V607): in de handleiding zijn een etiketvak en de voetjes eigen onderdelen (los
 * gemaakt en bekleed, daarna gelijmd): hun blokken volgen dan geen plaat. `r.blokken` (3D, de stuklijst) blijft gelijk;
 * zonder etiketvak en zonder voetjes is dit dezelfde lijst (G22).
 */
function sierLos(r: TemplateResultaat): Blok3D[] {
  const ids = new Set([...eigenEtiketten(r).flatMap((x) => x.exemplaren.map((e) => e.blok)), ...(r.modulair?.voetjes?.blokken ?? [])]);
  if (!ids.size) return r.blokken;
  return r.blokken.map((b) => {
    if (!ids.has(b.id)) return b;
    const { volgt: _v, ...rest } = b;
    void _v;
    return rest;
  });
}

/** Vlak-id → binnen, buiten, binnenlinnen (BV2: fase 4) of front (na binnen). */
export function vlakFase(v: Pick<Bekledingsvlak, "id" | "type">): 3 | 4 | 6 | 7 {
  // een linnen strook binnen een onderdeel (D7: de klep) is een binnenscharnier
  if (v.type === "binnenlinnen" || v.id === "scharnier") return 4;
  if (v.type === "lade-front") return 7;
  if (/\.binnen$|binnenbodem$/.test(v.id)) return 6;
  // KP6 (bouwplan 0.8.6): de onderzijde van een dekseltje of klep: ná het linnen en het lipje
  if (/\.onderzijde$/.test(v.id)) return 6;
  // H27.25, LW2 (V341): de tweede zijde van een losse wand ook (het lusje ligt eronder, LI2)
  if (/^losseWand\d*\.tegenzijde$/.test(v.id)) return 6;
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
 * H27.31, SI2, SI3 (0.9.6, stap E; V606, V607): het etiketvak (per soort bord) en de voetjes als eigen onderdeel, met de
 * samenvoeging die ze plakt. Een etiketvak: op de beklede wand of de beklede frontplaat, vóór elke andere samenvoeging met
 * dat onderdeel (`eerst`: de frontplaat ligt dan nog los, de doos is nog leeg). De voetjes: als de doos buiten bekleed is
 * (bij een kast: als de bak in de kast staat) en vóór elk los deel dat erin of erop schuift.
 */
function sierApart(r: TemplateResultaat, delen: Def[], samen: Omit<Samenvoeging, "scharnieren">[]): void {
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const etiketten = eigenEtiketten(r);
  const voetjes = r.modulair?.voetjes;
  if (!etiketten.length && !voetjes) return;
  const sier = new Set([...etiketten.flatMap((x) => x.exemplaren.map((e) => e.blok)), ...(voetjes?.blokken ?? [])]);
  // (elk ander onderdeel laat deze blokken aan hun eigen onderdeel)
  delen.forEach((d, i) => (delen[i] = { ...d, bij: (b) => !sier.has(b.id) && d.bij(b) }));
  const gastVan = (id: string) => delen.find((d) => d.bij(perId.get(id)!));
  for (const x of etiketten) {
    const ids = x.exemplaren.map((e) => e.blok);
    const groepen = new Map<string, { gast: Def; code: string; exemplaren: { blokken: string[]; drager: string }[] }>();
    for (const e of x.exemplaren) {
      const gast = gastVan(e.volgt);
      if (!gast) continue;
      const [b, d] = [perId.get(e.blok)!, perId.get(e.volgt)!];
      // SI3: per wand één stap; gelijke frontplaten met het bord op dezelfde plaats samen (× n, HL8)
      const plaats = [0, 1, 2].map((i) => (b.min[i]! - d.min[i]!).toFixed(1)).join();
      const sleutel = e.op === "frontplaat" ? `${gast.id}|${plaats}` : `${gast.id}|${e.kant}`;
      // (de naam van de wand zoals de tekening: het id als dat met de code begint, TS3)
      const code = d.stuk ?? (d.id.startsWith(d.code) ? d.id : d.code);
      const g = groepen.get(sleutel) ?? { gast, code: e.op === "frontplaat" ? d.code : code, exemplaren: [] };
      g.exemplaren.push({ blokken: [e.blok], drager: e.volgt });
      groepen.set(sleutel, g);
    }
    const lijst = [...groepen.values()];
    if (!lijst.length) continue;
    const na = Math.max(...lijst.map((g) => delen.indexOf(g.gast)));
    delen.splice(na + 1, 0, { id: x.id, soort: "plaat", bij: (b) => ids.includes(b.id), exemplaar: (b) => b.id, ...(etiketten.length === 1 ? { naam: "onderdeel.etiketvak" } : {}), lid: "lid.etiketvak" });
    lijst.forEach((g, i) =>
      samen.push({
        id: `etiketvakPlakken.${x.id}${lijst.length > 1 ? `.${i + 1}` : ""}`,
        delen: [g.gast.id, x.id],
        verbinding: "lijm",
        eerst: true,
        plakt: { soort: "etiketvak", exemplaren: g.exemplaren },
        kop: { sleutel: "samen.etiketvakPlakken.kop", waarden: { code: x.code, op: g.code } },
        uitleg: { sleutel: "samen.etiketvakPlakken.uitleg" },
      }),
    );
  }
  if (voetjes) {
    const drager = voetjes.onderkant.blok;
    const gast = gastVan(drager);
    if (!gast) return;
    const [n, per] = [voetjes.plaatsen.length, voetjes.blokken.length / voetjes.plaatsen.length];
    const onder = samen.some((s) => s.opRand && s.delen[0] === gast.id && s.delen[1] === "bak"); // 27.35, OB8, HB1: de bak komt op de rand van deze romp
    const exemplaren = Array.from({ length: n }, (_, i) => voetjes.blokken.slice(i * per, (i + 1) * per));
    delen.splice(onder ? delen.indexOf(gast) + 1 : delen.length, 0, { id: "voetjes", soort: "plaat", bij: (b) => voetjes.blokken.includes(b.id), exemplaar: (b) => String(exemplaren.findIndex((x) => x.includes(b.id))), naam: "onderdeel.voetjes", lid: "lid.voetjes" });
    // SI2: na het lijmen van de bak op de kast (scharnier, magneet); met armen: als de bakken hangen; 27.35, OB8: onder een romp onder de bak: vóór de bak erop staat
    const vast = samen.filter((s) => !(s.opRand && onder) && s.delen.includes(gast.id) && ((s.verbinding === "lijm" && !s.plakt && !s.klep && !s.dek) || s.verbinding === "splitpen")).map((s) => s.id);
    const id = "voetjesPlakken";
    // (wat nodig is voor de samenvoegingen hierboven, kan niet op de voetjes wachten)
    const eerder = new Set<string>();
    const loop = (x: string) => {
      if (eerder.has(x)) return;
      eerder.add(x);
      for (const y of samen.find((s) => s.id === x)?.na ?? []) loop(y);
    };
    vast.forEach(loop);
    for (const s of samen) if ((s.verbinding === "schuif" || (s.opRand && onder)) && !eerder.has(s.id) && s.delen.includes(gast.id)) s.na = [...(s.na ?? []), id];
    samen.push({
      id,
      delen: [gast.id, "voetjes"],
      verbinding: "lijm",
      ...(vast.length ? { na: vast } : {}),
      plakt: { soort: "voetjes", exemplaren: exemplaren.map((blokken) => ({ blokken, drager })) },
      mallen: [voetjesMal(voetjes)],
    });
  }
}

/** H27.31, SI2, SI3 (V606, V607): de onderdelen nadat een etiketvak of de voetjes geplakt zijn: de blokken horen bij het exemplaar van hun drager. */
export function naPlakken(onderdelen: Onderdeel[], s: Pick<Samenvoeging, "plakt" | "delen">): Onderdeel[] {
  if (!s.plakt) return onderdelen;
  const bij = (ids: string[]) => s.plakt!.exemplaren.flatMap((e) => (ids.includes(e.drager) ? e.blokken : []));
  return onderdelen.map((x) => (x.id === s.delen[0] ? { ...x, blokken: [...x.blokken, ...bij(x.blokken)], exemplaren: x.exemplaren.map((e) => [...e, ...bij(e)]) } : x));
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
    const bij = (y: number) => kandidaten.filter((k) => [c[0]!, y, c[2]!].every((w, i) => w >= k.min[i]! - 0.5 && w <= k.max[i]! + 0.5)); // 27.35, MO3: een handvatschot dat ver boven de rand uitsteekt, hoort bij de bak waar zijn voet in staat
    // de binnenruimte: het schot staat op een plaat van de gastheer (zijn bodem of tussenbodem, hoogstens 1,5 lager)
    const staatOp = (k: (typeof kandidaten)[number]) =>
      k.blokken.some((p) => p.max[1] <= b.min[1] + 0.01 && p.max[1] >= b.min[1] - 1.5 && p.min[0] <= c[0]! && p.max[0] >= c[0]! && p.min[2] <= c[2]! && p.max[2] >= c[2]!);
    const binnen = bij(c[1]!).length ? bij(c[1]!) : bij(b.min[1]), metBodem = binnen.filter(staatOp);
    return (metBodem.length ? metBodem : binnen).sort((a, x) => a.volume - x.volume)[0];
  };
  // H27.25, DH2 (V345): een schot met de opening van een deurtje is in stukken gesneden (SK2-g1 …); elk stuk
  // hoort bij de gastheer van het eerste stuk (op de bodem), ook het stuk boven de opening (onder een deksel)
  // (de plaat van zo'n schot heeft de code SG, V332)
  // H27.27, VV4 (0.9.4): een schot met een vrij gat (SO#) bestaat uit bolle stukken (…-v1 …) rond het gat: de stukken
  // samen (hun omhullende doos) zoeken één gastheer
  const vrijStuk = (b: Blok3D) => (b.stuk && /-v\d+$/.test(b.id) ? b.stuk : undefined);
  const stukVan = (b: Blok3D) => (b.code.startsWith("SG") ? /^(.+)-g\d+$/.exec(b.id)?.[1] : vrijStuk(b));
  const eersteStuk = new Map<string, ReturnType<typeof gastheerVan>>();
  const gastheerVanStuk = (b: Blok3D) => {
    const s = stukVan(b);
    if (!s) return gastheerVan(b);
    if (!eersteStuk.has(s)) {
      const alle = vrijStuk(b) ? schotten.filter((x) => x.stuk === s) : [];
      const doos = alle.length ? { ...b, min: [0, 1, 2].map((k) => Math.min(...alle.map((x) => x.min[k]!))) as Vec3, max: [0, 1, 2].map((k) => Math.max(...alle.map((x) => x.max[k]!))) as Vec3 } : undefined;
      eersteStuk.set(s, gastheerVan(doos ?? schotten.find((x) => x.id === `${s}-g1`) ?? b));
    }
    return eersteStuk.get(s);
  };
  // MR27, DR6, DR11 (bouwplan 0.8.6): de schotten van een cel met een eigen ruimte zijn een eigen onderdeel bij hun
  // gastheer (SC2); zij komen ná de steunen en richels van die gastheer (zij staan ertussen)
  const celRuimte = new Map((r.modulair?.celRuimtes ?? []).map((c) => [c.segment, c]));
  const perGastheer = new Map<string, { gastheer: string; segmenten: Set<string>; exemplaren: Map<string, { index: number; ids: string[] }> }>();
  for (const b of schotten) {
    const g = gastheerVanStuk(b);
    if (!g) continue; // OD1: blijft zonder onderdeel en geeft een fout
    const sleutel = celRuimte.has(b.segment!) ? `${g.id}|${b.segment}` : g.id;
    const x = perGastheer.get(sleutel) ?? { gastheer: g.id, segmenten: new Set<string>(), exemplaren: new Map() };
    perGastheer.set(sleutel, x);
    x.segmenten.add(b.segment!);
    const ex = x.exemplaren.get(g.sleutel) ?? { index: g.index, ids: [] };
    x.exemplaren.set(g.sleutel, ex);
    ex.ids.push(b.id);
  }
  const inSchot = (r.modulair?.deuren ?? []).filter((d) => d.schot).flatMap((d) => [`deurtjeBinnenScharnier.${d.id}`, `aanslagPlaatsen.${d.id}`]);
  for (const x of perGastheer.values()) {
    const gastheer = x.gastheer;
    const segmenten = [...x.segmenten];
    const cel = segmenten.length === 1 ? celRuimte.get(segmenten[0]!) : undefined;
    const id = segmenten.length === 1 ? `schotten.${segmenten[0]}` : `schotten.${gastheer}`;
    const leden = new Map([...x.exemplaren.entries()].flatMap(([sleutel, ex]) => ex.ids.map((i) => [i, sleutel] as const)));
    const exemplaren = [...x.exemplaren.values()].map((e) => e.index).sort((a, b) => a - b);
    const gastheerDef = delen.find((d) => d.id === gastheer)!;
    const aantalGastheer = kandidaten.filter((k) => k.id === gastheer).length;
    // (de stukken van een schot met een opening of een gat tellen als één schot)
    const schotVan = new Map(schotten.map((b) => [b.id, b.code.startsWith(HANDVAT_CODE) ? HANDVAT_CODE : stukVan(b) ?? b.id] as const)); // (27.35, MO3: ook de lagen van een handvatschot)
    const eenSchot = [...x.exemplaren.values()].every((e) => new Set(e.ids.map((i) => schotVan.get(i))).size === 1);
    // V872: kop, naam en uitleg ook in het enkelvoud
    const een = eenSchot ? "Een" : "";
    delen.splice(delen.indexOf(gastheerDef) + 1, 0, {
      id,
      soort: "schotten",
      bij: (b) => leden.has(b.id),
      exemplaar: (b) => leden.get(b.id) ?? "1",
      naam: cel ? `onderdeel.${eenSchot ? "schot" : "schotten"}InVak${cel.vak}` : `onderdeel.${eenSchot ? "schot" : "schotten"}Van.${gastheer}`,
      // HS7, V865 (0.9.7, stap E): staat er in elk exemplaar één schot, dan zegt de zin "het schot" (was "de schotten")
      ...(eenSchot ? { lid: "lid.schot" } : {}),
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
      // SC3, GV8: ná binnen bekleden (en een front) van de gastheer; daarna wordt de gastheer niet meer opgepakt. K5, DK4
      // (stap L): een eigen ruimte op een tussenbodem: ná "dek plaatsen" van die tussenbodem (eerder staat de plaat in de weg)
      ...(cel?.opDek ? { na: [cel.opDek] } : { eerst: true as const }),
      // H27.25, DH3: de schotten van de doos gaan erin als het deurtje in een schot hangt en zijn aanslag erop zit
      ...(segmenten[0] === "bak" && !cel && inSchot.length ? { na: inSchot } : {}),
      ...(cel ? { celRuimte: cel.segment } : {}),
      kop: cel
        ? { sleutel: `samen.schottenInVakPlaatsen.kop${een}`, waarden: { vak: String(cel.vak) } }
        : alle
        ? { sleutel: `samen.schottenPlaatsen.kop${een}`, sleutels: { gastheer: `gastheer.${gastheer}` } }
        : { sleutel: `samen.schottenPlaatsenNr.kop${een}`, sleutels: { gastheer: `gastheerKaal.${gastheer}` }, waarden: { n: exemplaren.map((i) => String(i + 1)).join(", ") } },
      uitleg: cel?.dragend ? { sleutel: `samen.schottenInVakPlaatsen.uitleg${een}`, waarden: { h: String(cel.hs).replace(".", ",") } } : { sleutel: "samen.schottenPlaatsen.uitleg" },
    });
  }
}

/** OD1–OD4: de onderdelen en samenvoegingen van een ontwerp. */
export function onderdelenVan(r: TemplateResultaat, bekleding: Bekledingsvlak[] = r.bekleding): { onderdelen: Onderdeel[]; samenvoegingen: Samenvoeging[]; fouten: string[] } {
  const def = definities(r, bekleding);
  const delen: (Def & { naam?: string; gastheer?: Onderdeel["gastheer"] })[] = [...def.delen];
  const samen: Omit<Samenvoeging, "scharnieren">[] = [...def.samen];
  frontplaatApart(r, delen, samen);
  sierApart(r, delen, samen);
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
  const onderdelen: Onderdeel[] = delen.map((d) => ({ id: d.id, soort: d.soort, blokken: [], exemplaren: [], scharnieren: [], vlakken: [], ...(d.naam ? { naam: d.naam } : {}), ...(d.lid ? { lid: d.lid } : {}), ...(d.gastheer ? { gastheer: d.gastheer } : {}) }));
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

/** Het oppervlak van een blok in het bovenaanzicht. */
const vloerMaat = (b: Blok3D): number => {
  const h = hoekenVan(b);
  return ([0, 2] as const).map((i) => Math.max(...h.map((p) => p[i])) - Math.min(...h.map((p) => p[i]))).reduce((x, y) => x * y, 1);
};

/** De dikte langs y is de kleinste maat: een liggende plaat. */
export function liggend(groep: Blok3D[]): boolean {
  return groep.every((b) => {
    const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
    return m[1]! <= Math.min(m[0]!, m[2]!) + 1e-6;
  });
}

/** RC1: de grootste liggende plaat ligt boven en er ligt geen even grote onder: het onderdeel hangt ondersteboven. */
export function ondersteboven(blokken: Blok3D[]): boolean {
  if (blokken.length < 2) return false;
  const h = omhulling(blokken);
  const platen = blokken.filter((b) => liggend([b]));
  if (platen.length === 0) return false;
  const grootste = [...platen].sort((a, b) => vloerMaat(b) - vloerMaat(a))[0]!;
  const boven = grootste.max[1] > h.max[1] - 0.05 && grootste.min[1] > h.min[1] + 0.05;
  const onder = platen.some((b) => b.min[1] < h.min[1] + 0.05 && vloerMaat(b) >= vloerMaat(grootste) * 0.9);
  return boven && !onder;
}

/**
 * V953 (0.9.7, stap H; H-3; H11.6, H3, BR1): de buitenbak van O3a en de dekselbak van O3 hangen in het model met de open kant omlaag. Op
 * de werkbank worden zij rechtop gebouwd (RC1) en rechtop bekleed, met de open rand boven: de omslag gaat om de vrije rand. In het
 * beeld lag hij tegen A2 of K3 en bleef de rand die je ziet kaal.
 */
export function bekleedRechtop(r: TemplateResultaat, x: Onderdeel, fase: number | undefined): boolean {
  if (!herzien(r)) return false;
  if (x.soort === "dekselbak") return fase === 3;
  return x.soort === "bak" && ondersteboven(eigenBlokken(r, x).filter((b) => b.materiaal === "karton" && !b.volgt));
}

/**
 * V989 (0.9.7, na STOP 3; O-097-51; AZ3, BR1, H11.6): een los deksel (een plaat met wanden, niet aan de doos vast) wordt op zijn kop
 * gebouwd (RC1) en zo ook buiten bekleed: de plaat ligt op het vel, de open kant boven, de wanden van het vel gaan omhoog.
 */
export function losDekselOpKop(r: TemplateResultaat, x: Onderdeel): boolean {
  if (!herzien(r) || x.soort !== "deksel") return false;
  const karton = eigenBlokken(r, x).filter((b) => b.materiaal === "karton" && !b.volgt);
  const ids = new Set(karton.map((b) => b.id));
  return !(r.scharnieren ?? []).some((s) => s.blokken.some((id) => ids.has(id))) && ondersteboven(karton);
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
  // H27.31, ZN2, V602 (0.9.6, stap E): een arm van de zwenkniveaus hangt schuin aan de doos; op de werkbank ligt hij recht
  // en plat, met zijn buitenkant boven (de laag tegen de wand ligt onder)
  // (de eerste arm hangt aan de voorkant: zijn buitenkant kijkt naar +z)
  const schuin = blokken[0]?.groep === "arm" ? blokken[0].vorm?.matrix : undefined;
  if (schuin) return kantelen(blokken.map((b) => transformeer(b, inverseMat(schuin))), [0, 0, 1]);
  // H27.31, SI3, V606 (0.9.6, stap E): het bord van een etiketvak (1 dik) ligt op de werkbank plat, met zijn buitenkant boven
  const etiket = eigenEtiketten(r).flatMap((x) => x.exemplaren).find((e) => e.blok === blokken[0]?.id);
  if (etiket) return kantelen(blokken, etiket.kant === "voor" ? [0, 0, 1] : etiket.kant === "achter" ? [0, 0, -1] : etiket.kant === "rechts" ? [1, 0, 0] : [-1, 0, 0]);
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
      const hv = b.code.startsWith(HANDVAT_CODE), lengte = hv ? 0 : Math.max(b.max[0] - b.min[0], b.max[2] - b.min[2]); // (27.35, FA33: één vel om alle stukken en lagen van een handvatschot)
      const k = `${b.code}|${lengte.toFixed(2)}`;
      const g = groepen.get(k) ?? { code: b.code, lengte, aantal: 0 };
      g.aantal = hv ? 1 : g.aantal + 1;
      groepen.set(k, g);
    }
    const papier = [...groepen.values()].map((g) => {
      const gelijk = bron.filter((x) => x.code === g.code).sort((a, b) => Math.abs(a.lengte - 16 - g.lengte) - Math.abs(b.lengte - 16 - g.lengte))[0];
      return { code: g.code, lengte: gelijk?.lengte ?? g.lengte + 16, breedte: gelijk?.breedte ?? sv.maat.Ho * 2 + sv.maat.Wo, aantal: g.aantal, ...(gelijk?.handvat ? { rand: gelijk.rand, handvat: gelijk.handvat } : {}) };
    });
    return { ...sv, id: `schotten.${o.id.slice("schotten.".length)}`, blokken: sv.blokken.filter((z) => ids.has(z.id)), extra: { ...sv.extra, schotten: papier } };
  });
  return { ...r, bekleding: r.bekleding.flatMap((v) => (v === sv ? nieuw : [v])) };
}

/** H18.6, VH1 (0.9.7, stap C2; V752): de wanden staan als ring om een veelhoekige bodem (vijf of meer, met één letter); hun onderlinge hoeken zijn dan niet haaks. */
export function ringOmVeelhoek(blokken: readonly Blok3D[]): boolean {
  // (V989: een deksel op zijn kop houdt zijn eigen vorm met een matrix)
  const vorm = (b: Blok3D) => b.prisma ?? b.vorm?.prisma;
  const staand = blokken.filter((b) => vorm(b)?.as === 1);
  return staand.some((a) => vorm(a)!.punten.length >= 5 && staand.filter((b) => b !== a && b.code !== a.code && vorm(b)!.punten.length === 4).length >= 5);
}
