// H20 (plan 0.5, Y12; plan 0.6, Z1–Z5): de stappen van de handleiding. Vanaf 0.6 per onderdeel (BV1, OD1–OD4):
// elk onderdeel los gebouwd en bekleed in de vaste volgorde van BV2, daarna de samenvoegingen. Elke stap heeft een
// unieke kop (AZ5) en een aanzicht (AZ1–AZ3): welke blokken, in welke stand, uit welke kijkhoek. Eén bekleedstap per
// vlak (HL5), scharnieren (HL6), sluiting en lusjes (HL7), herhaling (HL8), dekkingstest (HL9), volgordetest (BV6).
// Geen DOM.
import { vormVan } from "./contract/vormen";
import { isKorteWand, wandPaar } from "./plaatnamen";
import type { Bekledingsvlak } from "./bekleding/vlakken";
import { flapSleutel } from "./bouwstenen/schotten";
import { vlakZonderBlok } from "./bekleding/velnaam";
import { alleVlakken, toewijzing } from "./bekleding/toewijzing";
import type { Ontwerp } from "./ontwerp";
import { alleBlokken, bekleedRechtop, eigenBlokken, kantelen, losDekselOpKop, naPlakken, omdraaien, onderdelenVan, openZijkant, opTafel, ringOmVeelhoek, vlakFase, type Onderdeel, type Samenvoeging } from "./onderdelen";
import { omhulling, vlakAssen, type Blok3D, type Vec3 } from "./ruimte";
import { herzien } from "./herzien";
import { lusjeBlokken, sluitingBlokken } from "./sluiting3d";
import { openOpTafel, standVan } from "./stand";
import type { TemplateResultaat } from "./templates";
import { bovenrandAanDeVouw, handvatStap } from "./modulair/module/handvat"; import { losseRompen, type LosseRomp } from "./modulair/romp-los";
import { GROEP_KNOP, GROEP_LIPJE, GROEP_LUS } from "./modulair/modules";
import { kruisMetInkeping } from "./instructie/geometrie";
import { GROEP_FOLIE } from "./modulair/module/venster";
import { GROEP_VULLING } from "./modulair/module/klep";
import { GROEP_ACRYL } from "./modulair/module/acrylspiegel";
import { tegenkasjerenKanten } from "./materiaal";

/** H27, MR20, GP2, GP4: lussen, lipjes en knoppen bestaan pas na hun eigen stap. */
// (H27.31, SI1, V608, 0.9.6: de vulling ook)
export const LATER_GROEPEN: readonly string[] = [GROEP_LUS, GROEP_LIPJE, GROEP_KNOP, GROEP_FOLIE, GROEP_ACRYL, GROEP_VULLING];

export type HStapSoort = "karton" | "bouw" | "bekleed" | "scharnieren" | "sluiting" | "lusje" | "greep" | "samenvoegen" | "klaar"
  // H29, IZ10 (bouwplan 0.8.7): een inzet van vouwkarton maken (een eigen recept)
  | "vouwkarton";

/** Een tekst uit i18n: de sleutel, plaatshouders die zelf een sleutel zijn (`sleutels`) en vaste waarden. */
export interface Tekst {
  /** RP5 (0.9.6, V585): de naam van de romp vóór de tekst ("Bak 1: Bak bouwen"); alleen bij een doos met meer rompen. */
  voor?: Tekst;
  sleutel: string;
  sleutels?: Record<string, string>;
  waarden?: Record<string, string>;
}

/** H20.5: de stand van de delen in een stap (de camera, de loep en de doorsnede komen uit het beeldmodel, H25). */
export interface Aanzicht {
  onderdelen: string[];
  /** Per scharnier-id 0 … 1 (AZ2: eigen scharnieren open bij binnen bekleden). */
  stand: Record<string, number>;
  /** AZ3: 180° om de lengteas (deksel, klep, dekselbak binnen). */
  omgedraaid: boolean;
  /** KH2b (besluit gebruiker, STOP 2): een kast ligt op zijn rug; de open zijkant (deze richting) is boven. */
  kantel?: Vec3;
}

export interface HStap {
  nummer: number;
  /** Uniek per stap: "bak.skelet", "bak.buiten:bak.buiten", "samen.bakOpKast" … */
  id: string;
  soort: HStapSoort;
  /** BV2: 1 skelet · 2 scharnieren onder papier · 3 buiten · 4 binnenscharnieren · 5 lusjes, lussen, pennen · 6 binnen · 7 front. */
  fase?: number;
  onderdeel?: string;
  samenvoeging?: string;
  /** HL10: eerste stap van een onderdeel (tussenkop "Onderdeel: …"). */
  nieuwOnderdeel?: boolean;
  /** AZ5: unieke kop. */
  kop: Tekst;
  uitleg: Tekst;
  /** De kartondelen die in deze stap gebouwd worden (HL9: elk deel in ten minste één bouwstap). */
  bouw: string[];
  /** Alle kartondelen waar de stap over gaat. */
  codes: string[];
  /** 6.1 (plan 0.6.1): bij een code die meer onderdelen delen (P: romp en legplanken) de eigen delen (P1, P4). */
  delen?: Record<string, string[]>;
  /** HL5: precies één bekledingsvlak per bekleedstap. */
  vlak?: string;
  /** HL6: de linnen scharnieren die in deze stap gemaakt worden. */
  scharnieren: string[];
  /** HL7: de sluiting (pen, lipje, lus). */
  sluiting?: boolean;
  /** HL7, BV3: het aantal lusjes (één per lade). */
  lusjes?: number;
  /** H28, MG8 (vanaf 0.8.5): de magneten in de voorwand en de voorklep (soort `sluiting`, fase 2: vóór het bekleden). */
  magneet?: boolean;
  /**
   * MG22, MG25 (bouwplan 0.8.7): de ladevanger `index` (in `r.vangers`), paar `paar` (vanaf 0): het recept MG10 per paar,
   * met de twee platen nog los (soort `sluiting`, vóór het skelet van de doos en van de lade).
   */
  vanger?: { index: number; paar: number };
  /** GP2, GP4 (bouwplan 0.8.6): de greep van een dekseltje, klep of lade (soort `greep`): het lipje of de knop. */
  greep?: "lipje" | "knop" | "folie" | "acrylspiegel" | "splitpengat" | "vulling" | "voetjeStrook"; /** 27.35, BO15 (0.9.12): een stap die de vorm zelf toevoegt: het recept met deze naam in haar laag van de handleiding; geen lijm, geen droogtijd. */ vormstap?: string;
  /**
   * B8, FP1 (0.9.5): het lusje of de knop van een lade met een frontplaat komt ná "frontplaat passen": de gleuf en de
   * pen gaan door de frontplaat en het front. Die stap ligt dus buiten de fases van BV2 (BV6, GV8 slaan hem over).
   */
  naFrontplaat?: true;
  segment?: string;
  meetNa?: boolean;
  /** HL4: blok-ids in de tekening; `nieuw` in de accentkleur, de rest grijs. */
  zichtbaar: string[];
  /** HM3, N52: bij een stap van een onderdeel: de blok-ids van de onderdelen die er al aan vastzitten (lijm, inzet, linnen). */
  vast?: string[];
  nieuw: string[];
  /** H27.31, ZN3, V601: de blokken van dit onderdeel (de inhoud van een romp) die pas na de montage komen. */
  wacht?: string[];
  /** H27.31, ZN3, V601: het vlak van deze stap van het geheel wordt pas na de montage bekleed (in de losse doos). */
  vlakLater?: boolean;
  /** H27.31, ZN3, V601: de vlakken die in de losse doos na de montage bekleed zijn; de stap na de montage toont ze zo. */
  af?: string[];
  /**
   * RP5 (0.9.6, V585): de stap komt uit de losse doos van deze romp (de id van haar onderdeel in het geheel,
   * "torenbak1"). Haar blokken, vlakken en onderdelen zijn die van de losse doos (zonder het voorvoegsel van de romp).
   */
  romp?: string;
  /** HL8: herhaalde bouwsteen: de stap één keer, met "× n". */
  herhaling?: number;
  /**
   * LO1, V628 (0.9.6): het vel van de ladeplanken en dat van de bovenplaat van een romp van de ladetoren zijn twee stappen
   * van één onderdeel: elke stap telt de platen van haar eigen vlak ("× 4" en geen teken), niet die van het onderdeel (GV5).
   */
  aantalVlak?: number;
  /**
   * LO1, V628 (0.9.6): de stap toont dit exemplaar van haar onderdeel (vanaf 0) in plaats van het eerste: het vel van de
   * bovenplaat ligt op de laatste plank van het onderdeel "ladeplank en bovenplaat", niet op de eerste ladeplank.
   */
  exemplaar?: number;
  /**
   * H27.23, TG2 (V308): de stap "Tegenkasjeren": kraftpapier op de kale kant `vlak` (die zelf geen papier heeft), vóór
   * het bekleden van de andere kant. Het recept is dat van de plaat (BK3) met het kraftpapier als vel.
   */
  kraft?: boolean;
  /** H27.27, BE5 (0.9.4): de lagen van een plateau op elkaar lijmen (soort `bouw`, in plaats van het skelet). */
  lagen?: true;
  /** H20.9, GV6: droogtijd (kort: 10 min onder gewicht; lang: 24 uur), met het volgende onderdeel om aan te werken. */
  drogen?: Tekst;
  aanzicht: Aanzicht;
}

/** Alle blokken van de handleiding: de template, de sluiting, de lusjes en de stroken van de scharnieren. */
export function handleidingBlokken(r: TemplateResultaat): Blok3D[] {
  return alleBlokken(r);
}

/** De blokken van de template met sluiting en lusjes (zonder stroken), zoals de 3D-weergave ze toont. */
export function werkstukBlokken(r: TemplateResultaat): Blok3D[] {
  return [...r.blokken, ...(r.sluiting ? sluitingBlokken(r) : []), ...lusjeBlokken(r)];
}

/**
 * De vlakken van de handleiding (zonder vrije delen). N35, GV5 (plan 0.6.1): met "Bekleed alle bakken" uit worden de
 * bakken met hetzelfde papier (buiten en binnen) weer één vlak per kant, met het id van hun eerste bak: gelijke bakken
 * doen hun stappen samen (× n), een bak met een eigen papier krijgt een eigen reeks.
 */
export function handleidingVlakken(o: Ontwerp, r: TemplateResultaat): Bekledingsvlak[] {
  const vlakken = alleVlakken(o, r).filter((v) => v.groep !== "vrij");
  if (!o.bakkenApart) return vlakken;
  const papier = toewijzing(o, vlakken);
  const nrs = [...new Set(vlakken.map((v) => /^bak(\d+)\.(buiten|binnen)$/.exec(v.id)?.[1]).filter((x): x is string => x !== undefined))].map(Number).sort((a, b) => a - b);
  if (nrs.length < 2) return vlakken;
  const sleutel = (i: number) => `${papier[`bak${i}.buiten`] ?? "-"}|${papier[`bak${i}.binnen`] ?? "-"}`;
  const groepen = new Map<string, number[]>();
  for (const i of nrs) groepen.set(sleutel(i), [...(groepen.get(sleutel(i)) ?? []), i]);
  const uit: Bekledingsvlak[] = [];
  const gedaan = new Set<string>();
  for (const v of vlakken) {
    const m = /^bak(\d+)\.(buiten|binnen)$/.exec(v.id);
    if (!m) {
      uit.push(v);
      continue;
    }
    if (gedaan.has(v.id)) continue;
    const groep = groepen.get(sleutel(Number(m[1])))!;
    const leden = groep.map((i) => vlakken.find((x) => x.id === `bak${i}.${m[2]}`)!).filter(Boolean);
    for (const x of leden) gedaan.add(x.id);
    uit.push({ ...v, id: `bak${groep[0]}.${m[2]}`, blokken: leden.flatMap((x) => x.blokken), extra: { ...v.extra, lades: leden.flatMap((x) => x.extra?.lades ?? []), ...(leden.length > 1 ? { samen: leden.map((x) => x.id) } : {}) } });
  }
  return uit;
}

/** H16.4: de vlakken met papier (een vlak zonder papier wordt niet bekleed en heeft geen bekleedstap). */
export function vlakkenMetPapier(o: Ontwerp, r: TemplateResultaat): Bekledingsvlak[] {
  const vlakken = handleidingVlakken(o, r);
  const papier = toewijzing(o, vlakken);
  return vlakken.filter((v) => {
    if (papier[v.id] === null || papier[v.id] === undefined) return false;
    // BK2: een front zonder frontplaat met het papier van de lade is al bekleed (geen opleg, geen eigen stap)
    if (v.type === "lade-front" && (v.extra?.front?.tf ?? 0) === 0 && papier[v.id] === papier[v.id.replace(/front$/, "buiten")]) return false;
    return true;
  });
}

// ------------------------------------------------------------------ teksten

/** Tekstsleutel van de uitleg bij het skelet, per template en onderdeel (de bestaande teksten van 0.5). */
function skeletUitleg(r: TemplateResultaat, o: Onderdeel): string {
  if (r.template === "d3" && (o.id === "bak" || o.id === "klep")) return "tstap.kubusBouwen.uitleg";
  // FP3 (0.9.5, herstel na de controle): de frontplaat van een lade in een cel is één plaat (niet de middendriehoeken)
  if (o.lid === "lid.frontplaat") return "huitleg.skelet.frontplaat";
  // V710 (0.9.7, stap C1; O-095-6): alleen de D2 heeft middendriehoeken; een magneetsteun, een magneetvlak (MG16) of de bovenplaat
  // van een D7 is een gewone plaat
  if (o.soort === "plaat" && o.id !== "middendriehoek") return "huitleg.skelet.plaat";
  // (0.9.7, stap C2; V749; H18.5) een klep die geen bak is (de middenklep van de D7), is één losse plaat zonder dekselwanden;
  // de klep van de D3 staat hierboven
  if (o.soort === "deksel" && o.id === "klep") return "huitleg.skelet.klepPlaat";
  // H18.6, VH1 (0.9.7, stap C2; V752): een veelhoekbak heeft één soort wand (geen lange B over korte C)
  if (o.soort === "bak" && ringOmVeelhoek(r.blokken.filter((b) => o.blokken.includes(b.id)))) return "huitleg.skelet.veelhoek";
  // LO1, V972 (0.9.7, stap H): het middendeel van de ladetoren heeft geen wanden B en C
  if (o.id === "midden") return "huitleg.skelet.midden";
  if (o.soort === "romp") return r.template === "d6" ? "tstap.kokerBouwen.uitleg" : r.template === "o5" || r.template === "d2" ? "tstap.kastBouwen.uitleg" : "tstap.rompBouwen.uitleg";
  const vast: Partial<Record<Onderdeel["soort"], string>> = {
    // V868 (0.9.7, stap E; H17): een toren met een los deksel heeft geen bodem- en daldriehoek
    helft: r.blokken.some((b) => b.code === "DD") ? "tstap.helftBouwen.uitleg" : "tstap.helftBouwen.uitlegZonderDak",
    deur: "tstap.deurenBouwen.uitleg",
    plaat: "huitleg.skelet.middendriehoek",
    schaal: "tstap.schalenBouwen.uitleg",
    kap: "tstap.kappenBouwen.uitleg",
    lade: "huitleg.skelet.lade",
    dekselbak: "huitleg.skelet.dekselbak",
    deksel: "huitleg.skelet.deksel",
    kraag: "huitleg.skelet.kraag",
    bak: "tstap.bakBouwen.uitleg",
  };
  return vast[o.soort] ?? "huitleg.skelet.algemeen";
}

/**
 * H20.1, TX1, V876 (0.9.7, stap E): de uitleg van een bekleedstap bij haar beelden. Gaat het vel als strook om de wanden (H2,
 * BB10), dan zegt de uitleg dat; "eerst het basisvlak, dan de wanden met hun flappen" hoort bij een kruis.
 */
export function uitlegBijBeelden(uitleg: Tekst, beelden: readonly { zin: { sleutel: string }; maten?: readonly { waarde: number; naam?: string }[] }[]): Tekst {
  // BB8, O-096-96 a, O-096-74 (6) (V899; antwoord 13a viii van STOP 2): de loep toont "10 · 1,2 · 10" bij een strook van 22:
  // de uitleg noemt de breedte en het verschil. De getallen komen uit het beeld zelf
  if (uitleg.waarden?.b && /^samen\.(rompenOpMidden|helftenScharnier)\.uitleg$/.test(uitleg.sleutel)) {
    const maten = beelden.map((b) => b.maten ?? []).find((m) => m.some((x) => x.naam === "j") && m.filter((x) => x.naam === "strook").length === 2);
    if (!maten) return uitleg;
    const komma = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
    const k = maten.find((x) => x.naam === "strook")!.waarde;
    const j = maten.find((x) => x.naam === "j")!.waarde;
    const s = Number(uitleg.waarden.b.replace(",", ".")) - 2 * k - j;
    return s > 0.05 ? { sleutel: `${uitleg.sleutel}Loep`, waarden: { ...uitleg.waarden, k: komma(k), j: komma(j), s: komma(s) } } : uitleg;
  }
  return uitleg.sleutel === "huitleg.buiten" && beelden.some((b) => /^beeld\.strookBegin/.test(b.zin.sleutel)) ? { sleutel: "huitleg.buitenStrook" } : uitleg;
}

/** H20.1, TX2: de eigenschappen van een onderdeel die een zin in de tekst bepalen. */
interface Eigenschappen {
  schotten: boolean;
  /** V872 (0.9.7, stap E): er staat straks precies één schot in dit onderdeel. */
  eenSchot: boolean;
  /** V872: de schotten van dit onderdeel vormen een kruis met inkepingen (H12.6). */
  kruis: boolean;
  lusje: boolean;
  scharnieren: boolean;
  sluiting: boolean;
  /** V873 (0.9.7, stap E): de sluiting van een toren: "lus" = de uiteinden van de lus zitten binnen in dit deel; "lipje" = het lipje zit er op de buitenkant. */
  torenSluiting?: "lus" | "lipje";
}

/**
 * H20.1, TX1–TX3 (plan 0.6.1): de tekst van een bekleedstap volgt uit stapsoort × vlaktype × onderdeel × eigenschappen.
 * Een zin over schotten, lusjes, scharnieren of de sluiting alleen als het onderdeel ze heeft; linnen over een spleet
 * is geen buitenbekleding; een kraag is geen schot.
 */
/** DK9, KP6 (bouwplan 0.8.6): de kop van een vlak van een dek, dekseltje of klep. */
function dekKop(v: Bekledingsvlak, f: number): string {
  if (v.id.endsWith(".scharniersteun")) return "hkop.scharniersteun";
  // V341: de twee zijden van een losse wand (LW2)
  if (v.id.endsWith(".zijde")) return "hkop.wandZijde";
  if (v.id.endsWith(".tegenzijde")) return "hkop.wandTegenzijde";
  return f === 6 || v.id.endsWith(".onder") ? "hkop.dekOnder" : "hkop.dekBoven";
}

function bekleedUitleg(o: Onderdeel, v: Bekledingsvlak, fase: number, e: Eigenschappen): string {
  if (v.type === "kast-buiten") return "tstap.kastBekleden.uitleg";
  if (v.type === "kast-binnen" && o.soort === "kast") return v.extra?.binnenVel ? "tstap.kastBinnen.uitlegEenVel" : "tstap.kastBinnen.uitleg"; // BB9, V874: één vel over alle platen
  if (v.id === "kast.scharnieren") return "huitleg.binnenScharnier";
  // KP4, KP6 (bouwplan 0.8.6): de scharniersteun van een klep en de onderzijde van een dekseltje of klep
  if (v.id.endsWith(".scharniersteun")) return "huitleg.scharniersteun";
  if (v.id.endsWith(".onderzijde")) return "huitleg.dekOnderzijde";
  if (v.id.endsWith(".tegenzijde")) return "huitleg.wandTegenzijde";
  if (v.type === "binnenlinnen") return "tstap.binnenlinnen.uitleg";
  // TX3: een linnen strook binnen een onderdeel (D7: de klep) is een scharnier, geen buitenkant
  if (fase === 4 || v.id === "scharnier") return "huitleg.linnenStrook";
  if (v.type === "veelhoek-kraag") return "huitleg.kraagMaken";
  // DT5, DT6 (bouwplan 0.8.6): de aanslag (papier als een steun), het buitenvel en de spiegel van een deurtje
  // SI3, V606 (0.9.6): het bord van een etiketvak
  if (/^etiketvak\d+\.buiten$/.test(v.id)) return "huitleg.etiketvak";
  if (/^deurtje\d*\.aanslag$/.test(v.id)) return "huitleg.aanslagBekleden";
  // MG23 (bouwplan 0.8.7): het magneetvlak en zijn steun, bekleed als een steun
  if (/^(klep|dekseltje)\d*\.magneetsteun$/.test(v.id)) return "huitleg.magneetsteunBekleden";
  if (/^(klep|dekseltje)\d*\.magneetvlak$/.test(v.id)) return "huitleg.magneetvlakBekleden";
  if (/^deurtje\d*\.buiten$/.test(v.id)) return "huitleg.deurtjeBuiten";
  if (/^deurtje\d*\.binnen$/.test(v.id)) return "huitleg.deurtjeBinnen";
  if (o.soort === "kraag") return "huitleg.kraagBekleden";
  // V958 (0.9.7, stap H; H-13): een legplank is een plaat zonder wanden en flappen
  if (o.soort === "legplank" && fase !== 7) return "huitleg.legplankBekleden";
  // H4, H5 (6), V849: de kartonnen binnenbodem van de Kraagdoos is een eigen plaat
  if (v.type === "binnenbodem" && o.id === "binnenbodem") return "huitleg.binnenbodemBekleden";
  // H27, MR23: een steun krijgt het papier van een schot (SC4), maar heet steun (TX4)
  // DR2, DR5 (bouwplan 0.8.6): een richel ook, en heet richel
  if (v.type === "schotpapier") return o.soort === "steun" ? (o.id.startsWith("richels.") ? "huitleg.richelsBekleden" : v.extra?.schotten?.some((s) => s.exemplaren) ? "huitleg.steunenBekledenLade" : "huitleg.steunenBekleden") : `tstap.schottenBekleden.uitleg${o.lid === "lid.schot" ? "Een" : e.kruis ? "" : "ZonderKruis"}`;
  if (v.type === "lade-front") return "huitleg.front";
  if (fase === 6) {
    if ((o.soort === "bak" || o.soort === "romp") && e.schotten) return e.eenSchot ? "tstap.bakBinnen.uitlegEen" : "tstap.bakBinnen.uitleg";
    if (e.lusje) return "huitleg.binnenNaLusje";
    // V873 (0.9.7, stap E; S5a, LO1): bij een toren zitten alleen de uiteinden van de lus binnen; het lipje zit buiten
    if (e.torenSluiting === "lus") return "huitleg.binnenNaLus";
    if (e.torenSluiting === "lipje" && o.soort === "helft") return "huitleg.binnen";
    if (e.sluiting && !e.torenSluiting) return "huitleg.binnenNaSluiting";
    if (e.scharnieren) return "huitleg.binnenNaScharnier";
    return o.soort === "bak" || o.soort === "romp" || o.soort === "helft" ? "huitleg.bakBinnen" : "huitleg.binnen";
  }
  return "huitleg.buiten";
}

// ------------------------------------------------------------------ planning (BV1, BV2, BV5, BV7)

type Taak = { soort: "fase"; o: string; f: number } | { soort: "samen"; s: Samenvoeging } | { soort: "sluiting"; delen: string[] } | { soort: "vanger"; index: number; paar: number } | { soort: "folie" };

/** BV7: de volgorde volgt uit de onderdelen, de fases van BV2 en de samenvoegingen. */
function plan(onderdelen: Onderdeel[], samen: Samenvoeging[], sluiting: string[], magneet?: { wand: string; klep: string; opPapier?: boolean }, vangers: { wand: string; lade: string; paren: number }[] = []): Taak[] {
  const idx = new Map(onderdelen.map((o, i) => [o.id, i]));
  const taken: { taak: Taak; sleutel: string; na: string[]; prio: [number, number] }[] = [];
  const fk = (o: string, f: number) => `${o}#${f}`;
  for (const o of onderdelen) {
    for (let f = 1; f <= 7; f++) taken.push({ taak: { soort: "fase", o: o.id, f }, sleutel: fk(o.id, f), na: f > 1 ? [fk(o.id, f - 1)] : [], prio: [idx.get(o.id)!, f] });
  }
  for (const s of samen) {
    const na = s.delen.map((d) => fk(d, s.fase?.[d] ?? 7));
    // H27, MR24: een bak gaat in zijn cel ná zijn eigen bakken en ná de bak van een lager niveau
    for (const id of s.na ?? []) na.push(`samen#${id}`);
    taken.push({ taak: { soort: "samen", s }, sleutel: `samen#${s.id}`, na, prio: [Math.max(...s.delen.map((d) => idx.get(d) ?? 0)), 7.5] });
    for (const [o, f] of Object.entries(s.voor ?? {})) taken.find((t) => t.sleutel === fk(o, f))?.na.push(`samen#${s.id}`);
  }
  // SC3, N24: schotten plaatsen vóór elke andere samenvoeging met de gastheer (op de kast, in de romp, in de toren);
  // 6.6: in een bak met een kraag komen de schotten ná de kraag (de schothoogte hangt van de kraag af)
  for (const s of samen.filter((x) => x.eerst)) {
    const gastheer = s.delen[0]!;
    // N49 (besluit V16): een linnen scharnier dat onder het papier ligt (`voor`), valt buiten N24: het komt op het kale
    // karton, vóór buiten bekleden; het deel aan het scharnier klapt weg en staat niet in de weg
    const onderPapier = (x: Samenvoeging) => x.verbinding === "linnen" && !!x.voor;
    for (const t of taken) if (t.taak.soort === "samen" && t.taak.s !== s && !t.taak.s.eerst && !onderPapier(t.taak.s) && t.taak.s.delen.includes(gastheer)) t.na.push(`samen#${s.id}`);
    if (s.id.startsWith("schottenPlaatsen")) {
      // MR27, DR6 (bouwplan 0.8.6): de schotten in een cel staan tussen de steunen en richels van die gastheer: daarna
      for (const k of samen.filter((x) => x.eerst && x !== s && x.delen[0] === gastheer && !x.id.startsWith("schottenPlaatsen") && (s.celRuimte ? true : !x.steunen && !x.richels))) taken.find((t) => t.sleutel === `samen#${s.id}`)!.na.push(`samen#${k.id}`);
    }
    // H27, MR23: schotten plaatsen → steunen bekleden → steunen plaatsen (de steunen staan tussen de schotten); DR5: ook richels
    if (s.steunen || s.richels) {
      for (const k of samen.filter((x) => x.id.startsWith("schottenPlaatsen") && x.delen[0] === gastheer && !x.celRuimte)) {
        taken.find((t) => t.sleutel === `samen#${s.id}`)!.na.push(`samen#${k.id}`);
        taken.find((t) => t.sleutel === fk(s.delen.at(-1)!, 1))?.na.push(`samen#${k.id}`);
      }
    }
  }
  // BV4: lus en pen ná buiten (fase 4 klaar) en vóór binnen (fase 6) van elk onderdeel met een deel van de sluiting
  if (sluiting.length) {
    taken.push({ taak: { soort: "sluiting", delen: sluiting }, sleutel: "sluiting", na: sluiting.map((o) => fk(o, 4)), prio: [Math.max(...sluiting.map((o) => idx.get(o) ?? 0)), 5] });
    for (const o of sluiting) taken.find((t) => t.sleutel === fk(o, 6))!.na.push("sluiting");
  }
  // H28, MG8: de magneet zit in de voorklep vóór de voorklep op het linnen komt: buiten bekleden (fase 3) van het
  // onderdeel met de voorklep komt na fase 2 van het onderdeel met de voorwand (daar staat de magneetstap)
  if (magneet && !magneet.opPapier && magneet.wand !== magneet.klep) taken.find((t) => t.sleutel === fk(magneet.klep, 3))?.na.push(fk(magneet.wand, 2));
  // H28.13, MF2, MF3 (bouwplan 0.9, ronde 0.9.0): de folie op het papier komt ná het bekleden van de twee onderdelen
  // (fase 7) en vóór de samenvoeging waarin de voorwand en de voorklep samenkomen ("de bak op de kast")
  if (magneet?.opPapier) {
    const delen = [...new Set([magneet.wand, magneet.klep])];
    taken.push({ taak: { soort: "folie" }, sleutel: "folie", na: delen.map((o) => fk(o, 7)), prio: [Math.max(...delen.map((o) => idx.get(o) ?? 0)), 7.2] });
    for (const t of taken) if (t.taak.soort === "samen" && delen.every((d) => (t.taak as { s: Samenvoeging }).s.delen.includes(d))) t.na.push("folie");
  }
  // MG22, MG25 (bouwplan 0.8.7): de ladevanger per paar, met de twee platen nog los: vóór het skelet van het onderdeel
  // met de achtergrens en van de lade (het papier dekt de magneten later af)
  vangers.forEach((v, index) => {
    for (let paar = 0; paar < v.paren; paar++) {
      const sleutel = `vanger#${index}.${paar}`;
      taken.push({ taak: { soort: "vanger", index, paar }, sleutel, na: [], prio: [Math.min(idx.get(v.wand) ?? 0, idx.get(v.lade) ?? 0) - 0.5, paar] });
      for (const o of [v.wand, v.lade]) taken.find((t) => t.sleutel === fk(o, 1))?.na.push(sleutel);
    }
  });
  const klaar = new Set<string>();
  const uit: Taak[] = [];
  while (klaar.size < taken.length) {
    const klaarVoor = taken.filter((t) => !klaar.has(t.sleutel) && t.na.every((n) => klaar.has(n) || !taken.some((x) => x.sleutel === n)));
    if (klaarVoor.length === 0) throw new Error(`BV: kring in de bouwvolgorde: ${taken.filter((t) => !klaar.has(t.sleutel)).map((t) => `${t.sleutel} na ${t.na.filter((n) => !klaar.has(n)).join("+")}`).join("; ")}`);
    klaarVoor.sort((a, b) => a.prio[0] - b.prio[0] || a.prio[1] - b.prio[1]);
    const t = klaarVoor[0]!;
    klaar.add(t.sleutel);
    uit.push(t.taak);
  }
  return uit;
}

// ------------------------------------------------------------------ stappen

/**
 * H20 (plan 0.6): de stappen van een ontwerp. Karton snijden → per onderdeel skelet, scharnieren onder papier,
 * buiten, binnenscharnieren, lusjes en sluiting, binnen, front (BV2) → samenvoegingen waar ze klaar voor zijn → Klaar.
 */
export function handleidingStappen(o: Ontwerp, r: TemplateResultaat): HStap[] {
  const los = losseRompen(o, r);
  return los.length ? metLosseRompen(stappenVanGeheel(o, r), los).stappen : stappenVanGeheel(o, r);
}

/** RP5 (V585): waar een stap van een samengestelde handleiding vandaan komt: uit het geheel of uit een losse romp, met haar nummer daar. */
export interface StapBron {
  /** De index van de losse romp in `losseRompen`; ontbreekt = het geheel. */
  romp?: number;
  /** Het nummer van de stap in haar eigen reeks (het geheel met de rompen als één onderdeel, of de losse doos). */
  nummer: number;
}

/** RP5 (V585), V600: bouwt een losse romp deze stap van het geheel? De sluiting over de naad (LO1) hoort bij het geheel. */
export function vanLosseRomp(s: HStap, los: readonly LosseRomp[]): boolean {
  if (s.sluiting && !s.magneet) return false;
  // ZN3, V604: de gaten van de splitpennen kent alleen het geheel
  if (s.greep === "splitpengat") return false;
  return los.some((d) => (s.onderdeel !== undefined && d.onderdelen.includes(s.onderdeel)) || (s.samenvoeging !== undefined && d.samen.includes(s.samenvoeging)));
}

/** ZN3, V601: het aantal stappen van een losse doos tot en met haar buitenkant (de laatste stap van haar bak in fase 1 tot en met 3). */
const totBuiten = (eigen: readonly Omit<HStap, "nummer" | "aanzicht">[]) => eigen.reduce((n, x, k) => (x.onderdeel === "bak" && (x.fase ?? 7) <= 3 ? k + 1 : n), 0);

/**
 * H27.31, RP5 (V585, V586; 0.9.6, stap E): de handleiding van een doos met meer rompen. `geheel` is de reeks van het
 * geheel, waarin elke romp met eigen inhoud één onderdeel is. Op de plaats van de eerste stap van dat onderdeel komen
 * de stappen van de losse doos van de romp (zonder "Karton snijden" en "Klaar": die staan één keer, voor het geheel),
 * met de romp in de kop ("Bak 1: Bak bouwen") en, bij gelijke rompen, "× n". De andere stappen van de romp in het
 * geheel (haar lades, haar ladeplanken, lade passen) vervallen: de losse doos bouwt ze. Daarna gaat de romp als één
 * deel het geheel in (bakken verlijmen). De stappen zijn doorlopend genummerd; `bron` zegt per stap waar zij vandaan komt.
 */
export function metLosseRompen(geheel: HStap[], los: LosseRomp[]): { stappen: HStap[]; bron: StapBron[] } {
  const stappen: HStap[] = [];
  const bron: StapBron[] = [];
  // LO1, V596: hoeveel stappen van elke losse doos al staan (met `splits`: eerst haar skelet, later de rest)
  const eigen = los.map((d) => handleidingStappen(d.ontwerp, d.r).filter((x) => x.soort !== "karton" && x.soort !== "klaar"));
  const gedaan = los.map(() => 0);
  const zet = (s: HStap, b: StapBron) => {
    stappen.push({ ...s, nummer: stappen.length + 1 });
    bron.push(b);
  };
  const zetTot = (i: number, tot: number) => {
    const d = los[i]!;
    const voor: Tekst = { sleutel: d.naam.sleutel, ...(d.naam.waarden ? { waarden: d.naam.waarden } : {}) };
    for (const x of eigen[i]!.slice(gedaan[i]!, tot)) {
      const herhaling = (x.herhaling ?? 1) * d.aantal;
      // (V628: `aantalVlak` telt mee met het aantal gelijke rompen, zoals `herhaling`)
      zet({ ...x, id: `${d.id}~${x.id}`, kop: { ...x.kop, voor }, romp: d.id, ...(herhaling > 1 ? { herhaling } : {}), ...(x.aantalVlak !== undefined ? { aantalVlak: x.aantalVlak * d.aantal } : {}) }, { romp: i, nummer: x.nummer });
    }
    gedaan[i] = Math.max(gedaan[i]!, tot);
  };
  for (const s of geheel) {
    los.forEach((d, i) => {
      // (wat van een gesplitste doos nog wacht, komt in elk geval vóór "Klaar")
      if ((d.splits || d.montage) && s.soort === "klaar") return zetTot(i, eigen[i]!.length);
      if (s.onderdeel !== d.id) return;
      if (d.montage) return zetTot(i, totBuiten(eigen[i]!));
      const buiten = d.splits ? eigen[i]!.findIndex((x) => x.vlak === d.splits) : -1;
      // (V600: de sluiting over de naad zit op beide rompen, tussen hun buiten- en hun binnenkant (BV4): dan wacht de rest)
      const f = s.fase ?? 3;
      zetTot(i, buiten >= 0 && f < 3 ? buiten : buiten >= 0 && f < 6 && geheel.some((x) => x.sluiting) ? buiten + 1 : eigen[i]!.length);
    });
    if (vanLosseRomp(s, los)) continue;
    zet(s, { nummer: s.nummer });
    // ZN3, V601: na de splitpennen de binnenkant en de inhoud van de romp
    los.forEach((d, i) => {
      if (d.montage && s.samenvoeging === d.montage) zetTot(i, eigen[i]!.length);
    });
  }
  return { stappen, bron };
}

/** De stappen van het geheel (bij meer rompen: elke romp met eigen inhoud als één onderdeel; zie `metLosseRompen`). */
export function stappenVanGeheel(o: Ontwerp, r: TemplateResultaat): HStap[] {
  const vlakkenAlle = handleidingVlakken(o, r);
  const metPapier = new Set(vlakkenMetPapier(o, r).map((v) => v.id));
  let { onderdelen } = onderdelenVan(r, vlakkenAlle);
  const { samenvoegingen } = onderdelenVan(r, vlakkenAlle);
  const perVlak = new Map(vlakkenAlle.map((v) => [v.id, v]));
  const blokken = alleBlokken(r);
  const perBlok = new Map(blokken.map((b) => [b.id, b]));
  const kartonCodes = new Set(r.karton.map((d) => d.code));
  const scharnierPer = new Map((r.linnenScharnieren ?? []).map((s) => [s.id, s]));
  /**
   * V826 (0.9.7, stap C3; O-097-7; HS17, V207; BC34): schotten van een onderdeel die elkaar niet raken en niet in elkaar
   * grijpen (H12.6: het doorlopende schot en de korte schotten ernaast, met speling). Zonder papier is er dan geen stap
   * "schotten bouwen": zij gaan los de bak in. Een kruis (de inkepingen) houdt zijn bouwstap; één schot ook.
   */
  const losseSchotten = (x: Onderdeel): boolean => {
    if (x.soort !== "schotten" || !herzien(r)) return false;
    const delen = (x.exemplaren[0] ?? x.blokken).map((id) => perBlok.get(id)!).filter((b) => b.materiaal === "karton");
    if (delen.length < 2) return false;
    const raakt = (a: Blok3D, b: Blok3D) => [0, 1, 2].every((i) => Math.min(a.max[i]!, b.max[i]!) - Math.max(a.min[i]!, b.min[i]!) >= -0.1);
    const vast = [delen[0]!];
    for (let n = 0; n < vast.length; n++) for (const b of delen) if (!vast.includes(b) && raakt(vast[n]!, b)) vast.push(b);
    return vast.length < delen.length;
  };
  // H12.6, V872 (0.9.7, stap E): twee schotten van het onderdeel in een kruis met inkepingen
  const metKruis = (x: Onderdeel): boolean => {
    const delen = (x.exemplaren[0] ?? x.blokken).map((id) => perBlok.get(id)!);
    return delen.some((a, i) => delen.slice(i + 1).some((b) => kruisMetInkeping(a, b)));
  };
  // V873: de sluiting over de deellijn van een toren of over de naad van een ladetoren
  const torenSluiting = !!r.sluiting && (!!vormVan(r).sluitingOverNaad || onderdelen.some((x) => x.soort === "helft"));
  const vanBlok = new Map<string, string>();
  for (const x of onderdelen) for (const b of x.blokken) vanBlok.set(b, x.id);
  const sluitingIds = r.sluiting ? sluitingBlokken(r).map((b) => b.id) : [];
  const sluitingDelen = [...new Set(sluitingIds.map((id) => vanBlok.get(id)).filter((x): x is string => x !== undefined))];
  const lusjes = lusjeBlokken(r);
  // GP1, V598 (0.9.6, stap E): bij meer rompen heeft de ene lade een lusje en de andere een knop: de stap van het lusje
  // alleen bij een lade die er zelf een heeft
  // V710 (0.9.7, stap C1; O-095-6; V598): ook in een modulaire doos met één romp (twee lades, de ene met een knop: zij kreeg een
  // stap "lusje" zonder lusje, en een gleuf in de uitleg). Een doos van een oude template heeft in elke lade dezelfde greep
  const eigenLusje = (x: Onderdeel) => !r.modulair || (r.lades ?? []).some((l) => !l.zonderLusje && l.blokken.some((id) => x.exemplaren[0]?.includes(id)));
  // B8, FP3 (0.9.5): de lades met een frontplaat: hun lusje en knop komen ná "frontplaat passen"
  const metFrontplaat = new Map(samenvoegingen.filter((s) => s.frontplaat).map((s) => [s.delen[0]!, s.id]));
  // B8 (0.9.5, herstel na de controle): het lusje van zo'n lade verschijnt pas na haar eigen stap "lusje" (bij meer
  // lades met een frontplaat telde het lusje van lade 1 anders al voor lade 2 en 3); de andere lusjes zoals het was (G22)
  const lusjeNaFrontplaat = new Set(
    samenvoegingen
      .filter((s) => s.frontplaat)
      .flatMap((s) => s.delen.flatMap((d) => onderdelen.find((x) => x.id === d)?.blokken ?? []))
      .filter((id) => lusjes.some((l) => l.id === id)),
  );
  const lusjeKlaar = new Set<string>();
  // FP1, LT4 (0.9.5, herstel na de controle): met een frontplaat één gleuf door plaat en front, ná frontplaat passen;
  // "Lade bouwen" noemt dan geen gleuf in de voorwand
  const skeletSleutel = (x: Onderdeel): string => {
    const fp = samenvoegingen.find((s) => s.frontplaat && s.delen[0] === x.id);
    // V710 (0.9.7, stap C1; O-095-6; GP1): een lade met een knop of een halve maan krijgt geen gleuf
    if (x.soort === "lade" && !fp && !(lusjes.length > 0 && eigenLusje(x))) return "huitleg.skelet.ladeZonderGleuf";
    if (x.soort !== "lade" || !fp) return skeletUitleg(r, x);
    const metLusje = fp.delen.some((d) => onderdelen.find((y) => y.id === d)?.blokken.some((id) => lusjeNaFrontplaat.has(id)));
    return metLusje ? "huitleg.skelet.ladeFrontplaat" : "huitleg.skelet.ladeFrontplaatKnop";
  };
  // O-097-13 (0.9.7, stap C2; LT1, LO1, V623, V815): in de ladetoren zit de snede van een kort lusje niet altijd op de halve
  // hoogte van de voorwand: dan noemt de uitleg bij het skelet de hoogte (dezelfde maat als in de stap van het lusje)
  // H27, MR4; V883 (0.9.7, stap F; vraag 4): de zin noemt lang en kort zoals de stuklijst: naar de lengte van de platen
  const wandUitleg = (b: string, c: string): Tekst => ({ sleutel: `huitleg.skelet.losseBak${isKorteWand(r.karton, b) ? "Kort" : ""}`, waarden: { b, c } });
  const wandCodes = (x: Onderdeel) => [...new Set(x.blokken.flatMap((id) => perBlok.get(id)?.code || []))];
  const skeletZin = (x: Onderdeel): Tekst => {
    const sleutel = skeletSleutel(x);
    // V883: de zwenkbak heeft eigen codes (BZ, CZ), en een bak waarvan C de langste is een eigen zin
    if (sleutel === "tstap.bakBouwen.uitleg") {
      const b = wandCodes(x).find((c) => wandPaar(c)?.eerste);
      const c = b && wandPaar(b)!.ander;
      return b && c && (!/^B\d*$/.test(b) || isKorteWand(r.karton, b)) && r.karton.some((p) => p.code === c) ? wandUitleg(b, c) : { sleutel };
    }
    if (sleutel !== "huitleg.skelet.lade") return { sleutel };
    const eerste = new Set(x.exemplaren[0] ?? x.blokken);
    const l = (r.lades ?? []).find((q) => !q.zonderLusje && q.blokken.some((id) => eerste.has(id)));
    const front = lusjes.find((b) => b.id === `lusje-${l?.id}`)?.volgt;
    const wand = front ? perBlok.get(front) : undefined;
    if (!l?.lusje || !wand || Math.abs(l.lusje.hoogte - (wand.max[1] - wand.min[1]) / 2) < 0.05) return { sleutel };
    return { sleutel: "huitleg.skelet.ladeGleufHoogte", waarden: { h: String(Math.round(l.lusje.hoogte * 10) / 10).replace(".", ",") } };
  };
  // HS7, V867 (0.9.7, stap E): de uitleg van een samenvoeging noemt alleen wat er is: het deksel van een doos zonder kraag en dat
  // van een toren, één schot, en schotten zonder papier (O-097-40: geen flappen)
  const samenUitleg = (s: Samenvoeging, deel: Onderdeel): Tekst => {
    const vast = s.uitleg ?? { sleutel: `samen.${s.id}.uitleg` };
    if (vast.sleutel === "samen.dekselPassen.uitleg" && !s.delen.includes("kraag")) return { sleutel: `${vast.sleutel}${s.delen.includes("helftA") ? "Toren" : "Bak"}` };
    // H11.2, SC6, V862 (O-097-40): de flappen van 8 zijn van het schotpapier: schotten of steunen zonder papier hebben ze niet
    const steunen = /^samen\.steunenPlaatsen\.uitleg\.(achterVoor|linksRechts)(Lade)?$/.test(vast.sleutel);
    if (vast.sleutel !== "samen.schottenPlaatsen.uitleg" && !steunen) return vast;
    const flappen = onderdelen.filter((x) => s.delen.slice(1).includes(x.id)).some((x) => x.vlakken.some((id) => metPapier.has(id)));
    if (steunen) return flappen ? vast : { ...vast, sleutel: `${vast.sleutel}Kaal` };
    const soort = `${deel.lid === "lid.schot" ? "Een" : ""}${flappen ? "" : "Kaal"}`;
    return { sleutel: `${vast.sleutel}${soort}` };
  };
  const lusjeZichtbaar = (id: string) => (lusjeNaFrontplaat.has(id) ? lusjeKlaar.has(id) : lusjeGedaan);
  // H28, MG8: de onderdelen met de voorwand en met de voorklep
  const magneetWand = r.magneet ? vanBlok.get(r.magneet.wand) : undefined;
  const magneetKlep = r.magneet ? vanBlok.get(r.magneet.klep) : undefined;
  // H27.31, ZN3, V601 (0.9.6, stap E): de inhoud van een romp met een `montage` (alles behalve haar skelet: wat in de losse
  // doos een eigen onderdeel is, en haar lades en ladeplanken) komt er pas na die samenvoeging in: tot dan staat zij niet
  // in de beelden van het geheel, daarna wel
  const inhoud = (r.modulair?.rompDelen ?? []).some((d) => d.montage)
    ? losseRompen(o, r).map((d) => {
        // (wat vóór de montage al aan de romp zit, een deurtje met zijn buitenlinnen, wacht niet)
        const eigen = handleidingStappen(d.ontwerp, d.r).filter((x) => x.soort !== "karton" && x.soort !== "klaar");
        const vroeg = eigen.slice(0, totBuiten(eigen));
        const erbij = new Set(vroeg.flatMap((x) => (x.onderdeel ? [x.onderdeel] : [])));
        const gelijmd = new Set(vroeg.flatMap((x) => x.scharnieren));
        const los = onderdelenVan(d.r).onderdelen.flatMap((x) => (erbij.has(x.id) ? [] : x.blokken));
        const blokken = new Set([d.voor, ...(d.ook ?? [])].flatMap((v) => los.map((id) => v + id)).filter((id) => perBlok.has(id)));
        // (het lusje van haar lade en de linnen stroken van haar deurtje ook)
        for (const l of r.lades ?? []) if (l.blokken.some((id) => blokken.has(id))) for (const b of lusjes) if (onderdelen.some((x) => x.blokken.includes(b.id) && x.blokken.some((id) => l.blokken.includes(id)))) blokken.add(b.id);
        for (const s of d.r.linnenScharnieren ?? []) if (!gelijmd.has(s.id)) for (const v of [d.voor, ...(d.ook ?? [])]) for (const b of (r.linnenScharnieren ?? []).find((x) => x.id === v + s.id)?.stroken ?? []) blokken.add(b.id);
        const vlakken = eigen.slice(vroeg.length).flatMap((x) => (x.vlak ? [d.voor, ...(d.ook ?? [])].map((v) => v + x.vlak) : []));
        return { deel: d.id, montage: d.montage, blokken: [...blokken], vlakken };
      })
    : [];
  const gemonteerd = new Set<string>();
  const uit: Omit<HStap, "nummer" | "aanzicht">[] = [];
  const kaal = (b: Blok3D) => b.materiaal === "karton" && !b.volgt && !sluitingIds.includes(b.id);
  const codesVan = (x: Onderdeel) => [...new Set(x.blokken.map((id) => perBlok.get(id)!).filter(kaal).map((b) => b.code))].filter((c) => kartonCodes.has(c));
  // per onderdeel: wat al gedaan is (stroken, lusjes en sluiting verschijnen pas na hun stap)
  const gedaanStroken = new Set<string>();
  let sluitingGedaan = false;
  let lusjeGedaan = false;
  // H27, MR20: de lussen van een losse bak verschijnen pas na hun stap; GP2, GP4: het lipje en de knop ook
  const laterGedaan = new Set<string>();
  const lusZichtbaar = (id: string) => {
    const groep = perBlok.get(id)?.groep ?? "";
    return !LATER_GROEPEN.includes(groep) || laterGedaan.has(`${vanBlok.get(id) ?? ""}|${groep}`);
  };
  const gebouwd = new Set<string>();
  const begonnen = new Set<string>();
  const geheel = new Set<string>();
  // H27.23, TG2: de kale kanten met de keuze "Tegenkasjeren"
  const kraftKanten = tegenkasjerenKanten(o, r);

  uit.push({ id: "karton", soort: "karton", kop: { sleutel: "tstap.karton.kop" }, uitleg: { sleutel: "tstap.karton.uitleg" }, bouw: [], codes: [...kartonCodes], scharnieren: [], zichtbaar: [], nieuw: [] });

  // N52, BK2: een losse plaat die op een onderdeel gelijmd is (de frontplaat op de lade), hoort daarna bij dat
  // onderdeel: zijn stappen tekenen de plaat als eigen deel (het lusje gaat door frontplaat en voorwand, U7)
  const ingelijfd = new Map<string, Onderdeel[]>();
  const zichtbaarVan = (x: Onderdeel) => {
    const platen = ingelijfd.get(x.id) ?? [];
    const eerste = new Set([...(x.exemplaren[0] ?? x.blokken), ...platen.flatMap((p) => p.exemplaren[0] ?? p.blokken)]);
    return [...x.blokken, ...platen.flatMap((p) => p.blokken)].filter((id) => {
      if (!eerste.has(id)) return false;
      const b = perBlok.get(id)!;
      if (b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen") return gedaanStroken.has(id.split(":")[0]!);
      if (sluitingIds.includes(id)) return sluitingGedaan;
      if (lusjes.some((l) => l.id === id)) return lusjeZichtbaar(id);
      return lusZichtbaar(id);
    });
  };
  // HM3, N52: per onderdeel de onderdelen die er al aan vastzitten (een schuifverbinding telt niet: de lade is los)
  const aanElkaar = new Map<string, Set<string>>(onderdelen.map((x) => [x.id, new Set([x.id])]));
  const vastAan = (x: Onderdeel): string[] =>
    [...(aanElkaar.get(x.id) ?? [])]
      .filter((id) => id !== x.id && !(ingelijfd.get(x.id) ?? []).some((p) => p.id === id))
      .flatMap((id) => onderdelen.find((d) => d.id === id)?.blokken ?? [])
      .filter((id) => {
        const b = perBlok.get(id)!;
        if (b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen") return gedaanStroken.has(id.split(":")[0]!);
        if (sluitingIds.includes(id)) return sluitingGedaan;
        if (lusjes.some((l) => l.id === id)) return lusjeZichtbaar(id);
        return lusZichtbaar(id);
      });
  const strokenVan = (ids: string[]) => ids.flatMap((id) => scharnierPer.get(id)?.stroken.map((s) => s.id) ?? []);
  // H27, MR24: een losse bak die in zijn cel zit, hoort bij zijn gastheer: hij staat erin als de gastheer zelf in zijn
  // cel komt of zijn deksel krijgt (een schuifverbinding, maar de bak blijft in de doos)
  const inCel = new Map<string, Set<string>>();
  const metInhoud = (delen: string[]): string[] => {
    const alle = new Set<string>();
    const loop = (d: string) => {
      for (const e of aanElkaar.get(d) ?? [d]) {
        if (alle.has(e)) continue;
        alle.add(e);
        for (const k of inCel.get(e) ?? []) loop(k);
      }
    };
    for (const d of delen) loop(d);
    return [...alle];
  };

  const stap = (x: Onderdeel, f: number, s: Omit<HStap, "nummer" | "aanzicht" | "onderdeel" | "fase" | "zichtbaar" | "herhaling">) => {
    const eerste = !begonnen.has(x.id);
    begonnen.add(x.id);
    for (const id of s.scharnieren) gedaanStroken.add(id);
    const vast = vastAan(x);
    // LO1, V628 (0.9.6): een stap die alleen de platen van haar eigen vlak bekleedt, telt die (`aantalVlak`)
    const herhaling = s.aantalVlak !== undefined ? (s.aantalVlak > 1 ? s.aantalVlak : undefined) : x.herhaling;
    uit.push({ ...s, onderdeel: x.id, fase: f, zichtbaar: zichtbaarVan(metExemplaar(x, s.exemplaar)), ...(vast.length ? { vast } : {}), ...(herhaling ? { herhaling } : {}), ...(eerste ? { nieuwOnderdeel: true } : {}) });
  };
  const naam = (x: Onderdeel) => ({ onderdeel: x.naam ?? `onderdeel.${x.id}` });

  // MG22, MG25: de onderdelen met de achtergrens en met de lade, per ladevanger
  // TS3: de naam zoals de tekening van de losse plaat hem toont: de code
  const opTekening = (id: string) => perBlok.get(id)?.code ?? id;
  // HL8 (stap I): gelijke paren van één soort (de dekseltjes van de Theedoos: één onderdeel × 3) zijn één stap met × n
  const vangerSleutel = (v: NonNullable<typeof r.vangers>[number]) => JSON.stringify([vanBlok.get(v.wand), vanBlok.get(v.lade), v.module, v.inLade, v.inWand, v.vorm, v.l, v.b, v.d, v.paar]);
  const vangerAantal = new Map<string, number>();
  for (const v of r.vangers ?? []) vangerAantal.set(vangerSleutel(v), (vangerAantal.get(vangerSleutel(v)) ?? 0) + 1);
  const vangerEerst = new Set<string>();
  const vangers = (r.vangers ?? []).map((v) => {
    const k = vangerSleutel(v);
    const eerste = !vangerEerst.has(k);
    vangerEerst.add(k);
    return { wand: vanBlok.get(v.wand) ?? "", lade: vanBlok.get(v.lade) ?? "", paren: eerste ? v.inLade.length : 0, herhaling: vangerAantal.get(k)! };
  });
  // LO1, V623 (0.9.6): in de ladetoren de echte maten van het korte lusje
  const lusjeUitleg = (id: string | undefined, sleutel: string) => {
    const m = (r.lades ?? []).find((l) => `lusje-${l.id}` === id)?.lusje;
    const g = (n: number) => String(n).replace(".", ",");
    return m ? { sleutel: "huitleg.lusjeKort", waarden: { l: g(m.lengte), v: g(Math.round(m.buiten)), b: g(m.boven), o: g(m.onder) } } : { sleutel };
  };
  const greepNaFrontplaat = (x: Onderdeel) => {
    const eerste = new Set([...(x.exemplaren[0] ?? x.blokken), ...(ingelijfd.get(x.id) ?? []).flatMap((p) => p.exemplaren[0] ?? p.blokken)]);
    const lus = lusjes.filter((l) => eerste.has(l.id) || eerste.has(l.volgt ?? ""));
    if (lus.length) {
      lusjeGedaan = true;
      for (const l of lus) lusjeKlaar.add(l.id);
      stap(x, 7, { id: `${x.id}.lusje`, soort: "lusje", kop: { sleutel: "hkop.lusje", sleutels: naam(x) }, uitleg: lusjeUitleg(lus[0]!.id, "huitleg.lusjeFrontplaat"), bouw: [], codes: [], scharnieren: [], lusjes: lus.length, nieuw: lus.map((l) => l.id), naFrontplaat: true });
    }
    const knop = x.blokken.filter((id) => perBlok.get(id)?.groep === GROEP_KNOP);
    if (knop.length && !laterGedaan.has(`${x.id}|${GROEP_KNOP}`)) {
      laterGedaan.add(`${x.id}|${GROEP_KNOP}`);
      stap(x, 7, { id: `${x.id}.knop`, soort: "greep", greep: "knop", kop: { sleutel: "hkop.knop", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.knopFrontplaat" }, bouw: [], codes: [], scharnieren: [], nieuw: knop.filter((id) => eerste.has(id)), naFrontplaat: true });
    }
  };
  for (const taak of plan(onderdelen, samenvoegingen, sluitingDelen, magneetWand && magneetKlep ? { wand: magneetWand, klep: magneetKlep, ...(r.magneet?.opPapier ? { opPapier: true } : {}) } : undefined, vangers)) {
    if (taak.soort === "folie") {
      // MF3: de stap folie op het papier (zelfklevend), bij het onderdeel met de voorwand
      const x = onderdelen.find((d) => d.id === magneetWand)!;
      stap(x, 7, { id: `${x.id}.magneet`, soort: "sluiting", kop: { sleutel: "hkop.magneetfolie", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.magneetfolieOpPapier" }, bouw: [], codes: [], scharnieren: [], magneet: true, nieuw: [] });
      continue;
    }
    if (taak.soort === "vanger") {
      const v = r.vangers![taak.index]!;
      const lade = onderdelen.find((d) => d.id === vangers[taak.index]!.lade);
      const nr = String(taak.paar + 1);
      uit.push({
        id: `vanger${taak.index + 1}.${taak.paar + 1}`,
        soort: "sluiting",
        // MG23, MG24 (stap I): op een klep, dekseltje of deurtje heet het "magneet", niet "ladevanger"
        kop: { sleutel: v.module === "klep" || v.module === "deur" ? "hkop.magneetModule" : "hkop.vanger", ...(lade ? { sleutels: naam(lade) } : {}), waarden: { nr } },
        uitleg: { sleutel: "huitleg.vanger", waarden: { wand: opTekening(v.wand), lade: opTekening(v.lade) } },
        bouw: [],
        codes: [],
        scharnieren: [],
        vanger: { index: taak.index, paar: taak.paar },
        zichtbaar: [],
        nieuw: [],
        ...(vangers[taak.index]!.herhaling > 1 ? { herhaling: vangers[taak.index]!.herhaling } : {}),
      });
      continue;
    }
    if (taak.soort === "sluiting") {
      sluitingGedaan = true;
      const x = onderdelen.find((d) => d.id === vanBlok.get(sluitingIds[0]!))!;
      stap(x, 5, { id: `${x.id}.sluiting`, soort: "sluiting", kop: vormVan(r).sluitingOverNaad ? { sleutel: "hkop.sluitingNaad" } : torenSluiting ? { sleutel: "hkop.sluitingHelften" } : { sleutel: "hkop.sluiting", sleutels: naam(x) }, uitleg: { sleutel: `tstap.sluiting.uitleg${!torenSluiting ? "" : vormVan(r).sluitingOverNaad ? "Rompen" : "Toren"}` }, bouw: [], codes: [], scharnieren: [], sluiting: true, nieuw: sluitingIds });
      // LO1, V600: de sluiting over de naad is er één keer, ook al zijn de rompen gelijk (× 2)
      if (vormVan(r).sluitingOverNaad) delete uit.at(-1)!.herhaling;
      continue;
    }
    if (taak.soort === "samen") {
      const s = taak.s;
      for (const d of s.delen) geheel.add(d);
      if (s.verbinding !== "schuif" && !s.plakt) {
        const groep = new Set(s.delen.flatMap((d) => [...(aanElkaar.get(d) ?? [d])]));
        for (const d of groep) aanElkaar.set(d, groep);
      }
      // LC8 (bouwplan 0.8.6): een lade in een cel van de modulaire doos zit daarna in de doos, zoals een losse bak
      if (s.cel || s.blijftIn) inCel.set(s.delen[0]!, new Set([...(inCel.get(s.delen[0]!) ?? []), s.delen.at(-1)!]));
      const plaat = onderdelen.find((d) => d.id === s.delen.at(-1));
      if (s.verbinding === "lijm" && plaat?.soort === "plaat" && !s.plakt) ingelijfd.set(s.delen[0]!, [...(ingelijfd.get(s.delen[0]!) ?? []), plaat]);
      for (const id of s.scharnieren) gedaanStroken.add(id);
      const nieuwDeel = onderdelen.find((d) => d.id === s.delen.at(-1))!;
      // SC5: schotten plaatsen: de gastheer alleen (het exemplaar met de eerste schotten), met de schotten
      // MR27, DR6 (bouwplan 0.8.6): de schotten in een cel komen ná de steunen en de schotten van de gastheer: die staan erbij
      const inzet = s.eerst && nieuwDeel.gastheer && !s.celRuimte;
      const gastheer = inzet ? onderdelen.find((d) => d.id === nieuwDeel.gastheer!.id) : undefined;
      // SI2, SI3 (V606, V607): plakken: het exemplaar van de gastheer met de eerste drager, en wat daarop komt
      const eersteGast = s.plakt ? metInhoud([s.delen[0]!]).flatMap((d) => onderdelen.find((y) => y.id === d)!).flatMap((x) => x.exemplaren.find((e) => e.includes(s.plakt!.exemplaren[0]!.drager)) ?? x.blokken) : [];
      const delenVan = s.plakt
        ? [...eersteGast, ...s.plakt.exemplaren.flatMap((e) => (eersteGast.includes(e.drager) ? e.blokken : []))]
        : inzet
        ? [...(gastheer!.exemplaren[nieuwDeel.gastheer!.exemplaren[0] ?? 0] ?? gastheer!.blokken), ...(nieuwDeel.exemplaren[0] ?? nieuwDeel.blokken)]
        : // N52: de onderdelen van deze samenvoeging met wat er al aan vastzit (niet alles wat ooit is samengevoegd)
          // HL8: komen gelijke delen bij elkaar (n frontplaten op n lades), dan het eerste exemplaar van elk, met "× n"
          // FP3 (0.9.5): frontplaat passen: de lade staat dicht in de doos; de doos met zijn inhoud staat erbij
          [...new Set([...(s.frontplaat ? metInhoud([s.frontplaat.gastheer]) : []), ...metInhoud(s.delen)])].flatMap((d) => {
            const x = onderdelen.find((y) => y.id === d)!;
            const gelijk = s.verbinding === "lijm" && (nieuwDeel.herhaling ?? 1) > 1 && s.delen.every((e) => onderdelen.find((y) => y.id === e)?.herhaling === nieuwDeel.herhaling);
            return gelijk ? (x.exemplaren[0] ?? x.blokken) : x.blokken;
          });
      // V601: de inhoud van de rompen die al binnen af zijn erbij, die van de andere eruit (27.35, HB2: zonder montage is een romp af als zij in het geheel komt)
      const erin = inhoud.flatMap((x) => ((x.montage ? gemonteerd.has(x.montage) : geheel.has(x.deel)) ? x.blokken : []));
      const nogNiet = new Set(inhoud.flatMap((x) => ((x.montage ? gemonteerd.has(x.montage) : geheel.has(x.deel)) ? [] : x.blokken)));
      gemonteerd.add(s.id);
      const zichtbaar = (inhoud.length ? [...new Set([...delenVan, ...erin])].filter((id) => !nogNiet.has(id)) : delenVan).filter((id) => {
        const b = perBlok.get(id)!;
        if (b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen") return gedaanStroken.has(id.split(":")[0]!);
        if (sluitingIds.includes(id)) return sluitingGedaan;
        if (lusjes.some((l) => l.id === id)) return lusjeZichtbaar(id);
        return lusZichtbaar(id);
      });
      const vlak = s.vlak && metPapier.has(s.vlak) ? s.vlak : undefined;
      // HS17: een kale steun (zonder papier, zonder skelet) wordt in deze stap gebouwd
      // V826 (HS17, BC34): schotten zonder papier die elkaar niet raken, ook
      const kaleSteun = nieuwDeel.soort === "steun" || losseSchotten(nieuwDeel) ? codesVan(nieuwDeel).filter((c) => !gebouwd.has(c)) : [];
      for (const c of kaleSteun) gebouwd.add(c);
      uit.push({
        id: `samen.${s.id}`,
        soort: "samenvoegen",
        samenvoeging: s.id,
        kop: s.kop ?? { sleutel: `samen.${s.id}.kop` },
        uitleg: samenUitleg(s, nieuwDeel),
        bouw: kaleSteun,
        codes: [...new Set(s.delen.flatMap((d) => codesVan(onderdelen.find((x) => x.id === d)!)))],
        ...(vlak ? { vlak } : {}),
        scharnieren: s.scharnieren,
        zichtbaar,
        // (ZN3, V603: heeft de rechter zwenkbak een eigen inhoud, dan zijn beide bakken nieuw)
        nieuw: s.verbinding === "splitpen" ? s.delen.slice(Math.min(2, s.delen.length - 1)).flatMap((d) => onderdelen.find((x) => x.id === d)!.blokken).filter((id) => zichtbaar.includes(id)) : s.verbinding === "linnen" ? strokenVan(s.scharnieren) : nieuwDeel.blokken.filter((id) => zichtbaar.includes(id)),
        ...(s.segment ? { segment: s.segment } : {}),
        ...(s.meetNa ? { meetNa: true } : {}),
        // (H27.31, V588: een toren met inhoud: de stap toont elke bak; "× n" van één soort bak zou niet kloppen)
        ...(nieuwDeel.herhaling && s.verbinding !== "linnen" && s.verbinding !== "splitpen" && !vormVan(r).eenKeer?.includes(s.id) && !s.plakt ? { herhaling: nieuwDeel.herhaling } : {}),
        // HL8, V606: gelijke frontplaten, elk met hun etiketvak: × n
        ...(s.plakt && new Set(s.plakt.exemplaren.map((e) => e.drager)).size > 1 ? { herhaling: new Set(s.plakt.exemplaren.map((e) => e.drager)).size } : {}),
        // SC5: de gastheer is nog los (niet op de kast, niet in de romp)
      });
      // B8, FP1 (0.9.5): na frontplaat passen het lusje (door de gleuf in frontplaat en front) en de knop (de pen door
      // frontplaat en front) van de lade
      onderdelen = naPlakken(onderdelen, s);
      if (s.frontplaat) greepNaFrontplaat(onderdelen.find((d) => d.id === s.delen[0])!);
      continue;
    }
    const x = onderdelen.find((d) => d.id === taak.o)!;
    const f = taak.f;
    const vlakken = x.vlakken.map((id) => perVlak.get(id)!).filter((v) => metPapier.has(v.id));
    // TX2: wat dit onderdeel heeft
    const eig: Eigenschappen = {
      schotten: onderdelen.some((d) => d.gastheer?.id === x.id),
      eenSchot: onderdelen.filter((d) => d.gastheer?.id === x.id).length === 1 && onderdelen.some((d) => d.gastheer?.id === x.id && d.lid === "lid.schot"),
      kruis: x.soort === "schotten" && metKruis(x),
      // B8 (0.9.5): met een frontplaat komt het lusje na het binnenvel (het papier dekt de uiteinden niet)
      lusje: x.soort === "lade" && lusjes.length > 0 && !metFrontplaat.has(x.id) && eigenLusje(x),
      scharnieren: x.scharnieren.some((id) => scharnierPer.get(id)?.zijde === "binnen"),
      sluiting: sluitingDelen.includes(x.id),
      ...(torenSluiting && sluitingDelen.includes(x.id) ? { torenSluiting: x.blokken.includes(r.sluiting!.lusOp) ? ("lus" as const) : ("lipje" as const) } : {}),
    };
    const vanFase = (n: number) => vlakken.filter((v) => (vlakFase(v) === 7 ? 7 : vlakFase(v)) === n);
    const folieStap = (x: Onderdeel, f0: number) => {
      const ids = x.blokken.filter((id) => perBlok.get(id)?.groep === GROEP_FOLIE);
      if (ids.length === 0 || laterGedaan.has(`${x.id}|${GROEP_FOLIE}`)) return;
      laterGedaan.add(`${x.id}|${GROEP_FOLIE}`);
      const eerste = new Set(x.exemplaren[0] ?? x.blokken);
      stap(x, f0, { id: `${x.id}.folie`, soort: "greep", greep: "folie", kop: { sleutel: "hkop.folie", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.folie" }, bouw: [], codes: [], scharnieren: [], nieuw: ids.filter((id) => eerste.has(id)) });
    };
    // H27.27, SPI2 (0.9.4): de acrylspiegel op het kale karton van de binnenkant, vlak vóór het binnenvel (het eerste
    // vlak in fase 6 van het onderdeel: de onderzijde van een klep of dekseltje, de binnenkant van het deksel)
    const acrylStap = (x: Onderdeel, f0: number) => {
      const ids = x.blokken.filter((id) => perBlok.get(id)?.groep === GROEP_ACRYL);
      if (ids.length === 0 || laterGedaan.has(`${x.id}|${GROEP_ACRYL}`)) return;
      laterGedaan.add(`${x.id}|${GROEP_ACRYL}`);
      const eerste = new Set(x.exemplaren[0] ?? x.blokken);
      stap(x, f0, { id: `${x.id}.acrylspiegel`, soort: "greep", greep: "acrylspiegel", kop: { sleutel: "hkop.acrylspiegel", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.acrylspiegel" }, bouw: [], codes: [], scharnieren: [], nieuw: ids.filter((id) => eerste.has(id)) });
    };
    // H27.31, SI1, V608 (0.9.6, stap E): de vulling op de plaat, vlak vóór het eerste vel van de bovenkant (zij ligt
    // onder het buitenpapier). Is de plaat nog niet gesneden (een klep, een dekseltje), dan hier
    const vullingStap = (x: Onderdeel, bouw: string[]): boolean => {
      const ids = x.blokken.filter((id) => perBlok.get(id)?.groep === GROEP_VULLING);
      if (ids.length === 0 || laterGedaan.has(`${x.id}|${GROEP_VULLING}`)) return false;
      laterGedaan.add(`${x.id}|${GROEP_VULLING}`);
      const eerste = new Set(x.exemplaren[0] ?? x.blokken);
      stap(x, 3, { id: `${x.id}.vulling`, soort: "greep", greep: "vulling", kop: { sleutel: "hkop.vulling", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.vulling" }, bouw, codes: bouw, scharnieren: [], nieuw: ids.filter((id) => eerste.has(id)) });
      return true;
    };
    const codes = codesVan(x);
    // SI3, V606 (0.9.6): het bord van een etiketvak is één plaat: snijden en bekleden in één stap (zoals een dek)
    const etiketvak = !!r.modulair?.etiketvakken?.some((e) => e.id === x.id);
    // SI2, V607: de voetjes: een blokje van drie lagen, met een strook om de vier zijden (geen vlak)
    const voetjes = x.id === "voetjes" && !!r.modulair?.voetjes;
    // een kast, schotten en legplanken: snijden en bekleden in één stap (geen skelet)
    // VK5 (plan 0.6.1): de kraag van de veelhoekbak wordt op het papier gemaakt: één stap "Kraag maken en bekleden"
    const opPapier = x.soort === "kraag" && vlakken.some((v) => v.type === "veelhoek-kraag");
    // H27, MR23: steunen bekleden gebruikt het recept van het schot (SC4, SC6)
    // DK9 (bouwplan 0.8.6): een dek is één plaat: geen skelet (geen opvulbeeld, MH7); snijden en bekleden in één stap
    // KP6 (bouwplan 0.8.6): een dekseltje of klep ook (de klep met zijn scharniersteun)
    // H27.25, LW2 (V341): een losse wand ook (één plaat, aan beide zijden bekleed, zoals een dek)
    // H27.27, BE5 (0.9.4): een plateau van één laag ook; met meer lagen: eerst de lagen op elkaar lijmen (`lagen`)
    const plateau = r.modulair?.plateaus?.find((z) => z.id === x.id);
    const dek = (x.soort === "plaat" && !!r.modulair?.dekken?.some((d) => d.id === x.id)) || !!r.modulair?.kleppen?.some((d) => d.id === x.id) || !!r.modulair?.losseWanden?.some((w) => w.id === x.id) || plateau?.lagen === 1;
    const samen = (x.soort === "kast" || x.soort === "schotten" || x.soort === "steun" || x.soort === "legplank" || opPapier || dek || etiketvak) && vanFase(3).length > 0;
    const eigen = x.scharnieren.map((id) => scharnierPer.get(id)!).filter(Boolean);
    // LN1 (0.9.5): de strook boven of onder de opening in een wand van een losse bak heeft de wand in haar id
    // ("spiegel.strook.MC1b.rechts.boven.binnen"); haar naam is die van de strook in de doos (BC12: geen intern id)
    // K14, TS4 (plan 0.8.1, P5, O12): het vlak van één lade ("lade2.buiten") heet in de kop "Lade buiten 2", zoals in de app
    const genummerd = (v: Bekledingsvlak) => /^(lade|bak)(\d+)\.(.+)$/.exec(v.id);
    const vlakKop = (v: Bekledingsvlak, basis: string, n: number): Tekst =>
      n > 1 && genummerd(v) ? { sleutel: `${basis}VlakNr`, sleutels: { ...naam(x), vlak: `vlak.${genummerd(v)![1]}.${genummerd(v)![3]}` }, waarden: { nr: genummerd(v)![2]! } } :
      n > 1 ? { sleutel: `${basis}Vlak`, sleutels: { ...naam(x), vlak: `vlak.${vlakZonderBlok(v.id)}` } } : { sleutel: basis, sleutels: naam(x) };
    // H29, IZ10 (bouwplan 0.8.7): een inzet heeft geen skelet: snijden, rillen, vouwen en lijmen in één stap
    if (f === 1 && x.soort === "inzet") stap(x, 1, { id: `${x.id}.maken`, soort: "vouwkarton", kop: { sleutel: "hkop.inzet", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.inzet" }, bouw: [], codes: [], scharnieren: [], nieuw: x.exemplaren[0] ?? x.blokken });
    else if (f === 1 && voetjes) {
      // (gekochte voetjes: niets te maken)
      if (codes.length) {
        for (const c of codes) gebouwd.add(c);
        const nieuw = x.exemplaren[0] ?? x.blokken;
        stap(x, 1, { id: `${x.id}.lagen`, soort: "bouw", lagen: true, kop: { sleutel: "hkop.plateauLagen", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.voetjesLagen", waarden: { n: String(nieuw.length) } }, bouw: codes, codes, scharnieren: [], nieuw });
        if (metPapier.has("bak.buiten")) stap(x, 3, { id: `${x.id}.strook`, soort: "greep", greep: "voetjeStrook", kop: { sleutel: "hkop.bekleden", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.voetjesStrook" }, bouw: [], codes, scharnieren: [], nieuw: [] });
      }
    }
    // HS17, V207 (O2): een steun of een richel is een losse plaat (zij raken elkaar niet): geen skelet, ook zonder papier.
    // Zonder papier gaat zij kaal naar de stap "steunen plaatsen" (die stap bouwt haar, HL9).
    // V826 (0.9.7, stap C3; O-097-7; BC34): schotten die elkaar niet raken ook niet: er valt niets aan elkaar te lijmen
    else if (f === 1 && !samen && x.soort !== "steun" && !losseSchotten(x)) {
      const nieuw = (x.exemplaren[0] ?? x.blokken).filter((id) => kaal(perBlok.get(id)!));
      for (const c of codes) gebouwd.add(c);
      // H27, MR4: een losse bak heeft zijn eigen codes (MA, MB, MC): de uitleg noemt ze
      const los = r.modulair?.bakken.find((b) => b.id === x.id);
      const uitleg: Tekst = los ? wandUitleg(los.codes.B, los.codes.C) : { ...skeletZin(x), ...(x.soort === "lade" && lusjes.length ? { waarden: skeletZin(x).waarden ?? {} } : {}) };
      // H27.31, ZN2, DI1, V602 (0.9.6, stap E): een arm: drie platen grijsbord op elkaar lijmen
      const lagen = vormVan(r).lagenUitleg?.(x.id);
      if (lagen) stap(x, 1, { id: `${x.id}.lagen`, soort: "bouw", lagen: true, kop: { sleutel: "hkop.plateauLagen", sleutels: naam(x) }, uitleg: { sleutel: lagen, waarden: { n: String(x.exemplaren[0]?.length ?? 0) } }, bouw: codes, codes, scharnieren: [], nieuw });
      else if (plateau) stap(x, 1, { id: `${x.id}.lagen`, soort: "bouw", lagen: true, kop: { sleutel: "hkop.plateauLagen", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.plateauLagen", waarden: { n: String(plateau.lagen) } }, bouw: codes, codes, scharnieren: [], nieuw });
      else stap(x, 1, { id: `${x.id}.skelet`, soort: "bouw", kop: { sleutel: "hkop.skelet", sleutels: naam(x) }, uitleg, bouw: codes, codes, scharnieren: [], nieuw });
    }
    if (f === 2) {
      // BV5: scharnieren die onder het papier liggen (N22: buitenstroken onder sierpapier); en buitenscharnieren
      // van een vlak zonder papier
      const onder = eigen.filter((s) => s.zijde === "buiten" && (s.onderPapier || !metPapier.has(s.vlak))).map((s) => s.id);
      // V827 (0.9.7, stap C3; O-097-7; HL9, N34): de platen van een kast in sierpapier zijn hier voor het eerst nodig (de
      // stroken komen erop vóór het papier): deze stap neemt ze, niet pas "buiten bekleden"
      const bouw = x.soort === "kast" && samen ? codes.filter((c) => !gebouwd.has(c)) : [];
      if (onder.length) {
        for (const c of bouw) gebouwd.add(c);
        const platen = bouw.length ? (x.exemplaren[0] ?? x.blokken).filter((id) => kaal(perBlok.get(id)!)) : [];
        stap(x, 2, { id: `${x.id}.onderScharnier`, soort: "scharnieren", kop: { sleutel: "hkop.onderScharnier", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.onderScharnier" }, bouw, codes: bouw, scharnieren: onder, nieuw: [...platen, ...strokenVan(onder)] });
      }
      // H28, MG8: de magneet komt vóór het bekleden van zijn plaat (zoals het scharnier onder het papier, N49): na het
      // skelet van het onderdeel met de voorwand, vóór buiten bekleden. De voorklep is dan nog een losse plaat (MG10 f).
      if (r.magneet && !r.magneet.opPapier && magneetWand === x.id) stap(x, 2, { id: `${x.id}.magneet`, soort: "sluiting", kop: { sleutel: r.magneet.paar === "folie" ? "hkop.magneetfolie" : "hkop.magneet", sleutels: naam(x) }, uitleg: { sleutel: r.magneet.paar === "folie" ? "huitleg.magneetfolie" : "huitleg.magneet" }, bouw: [], codes: [], scharnieren: [], magneet: true, nieuw: [] });
    }
    // H27.23, TG2 (V308): tegenkasjeren: het kraftpapier op de kale kant, vóór het bekleden van de andere kant (fase 3,
    // vóór de eerste bekleedstap van het onderdeel). Is de plaat nog niet gesneden (geen skelet), dan hier.
    let kraftGesneden = false;
    if (f === 3)
      for (const k of kraftKanten.filter((k) => x.vlakken.includes(k.vlak))) {
        const v = perVlak.get(k.vlak);
        if (!v) continue;
        const bouw = samen && !kraftGesneden ? codes.filter((c) => !gebouwd.has(c)) : [];
        for (const c of bouw) gebouwd.add(c);
        if (bouw.length) kraftGesneden = true;
        stap(x, 3, { id: `${x.id}.tegenkasjeren:${v.id}`, soort: "bekleed", kraft: true, kop: { sleutel: "hkop.tegenkasjeren", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.tegenkasjeren" }, bouw, codes, vlak: v.id, scharnieren: [], nieuw: bouw.length ? (x.exemplaren[0] ?? x.blokken).filter((id) => kaal(perBlok.get(id)!)) : [] });
      }
    if (f === 3 || f === 6 || f === 7) {
      const lijst = vanFase(f);
      // LO1, V628 (0.9.6): heeft het onderdeel een eigen vel voor de bovenplaat, dan heet elke stap naar haar platen
      const metBovenplaat = lijst.some((v) => v.extra?.legplank?.boven);
      /** Het eerste exemplaar van het onderdeel waar dit vlak op ligt. */
      const exemplaarVan = (y: Onderdeel, v: Bekledingsvlak): number => Math.max(0, y.exemplaren.findIndex((e) => v.blokken.some((z) => e.includes(z.id))));
      const plankKop = (v: Bekledingsvlak): string | undefined => (metBovenplaat && v.extra?.legplank ? (v.extra.legplank.boven ? "hkop.ladebovenplaat" : "hkop.ladeplanken") : undefined);
      const omgedraaid = f === 6 && (x.soort === "deksel" || x.soort === "dekselbak") && !klepAanDoos(r, x);
      lijst.forEach((v, i) => {
        // VN4 (stap J): bij een dek (niet een klep) liggen boven- en onderzijde in fase 3; de folie komt tussen beide
        // (vóór de spiegel, die over haar rand ligt)
        if (f === 3 && dek && v.id.endsWith(".onder")) folieStap(x, 3);
        if (f === 6 && i === 0) acrylStap(x, 6);
        if (f === 3 && i === 0 && vullingStap(x, samen && !kraftGesneden ? codes : [])) {
          if (samen) for (const c of codes) gebouwd.add(c);
          kraftGesneden = true;
        }
        // (V827: een code die al in "scharnieren onder papier" is genomen, komt niet nog eens)
        const bouw = samen && f === 3 && i === 0 && !kraftGesneden ? (x.soort === "kast" ? codes.filter((c) => !gebouwd.has(c)) : codes) : [];
        for (const c of bouw) gebouwd.add(c);
        const hier = eigen.filter((s) => s.vlak === v.id && s.zijde === "buiten" && !s.onderPapier).map((s) => s.id);
        const basis = v.type === "veelhoek-kraag" ? "hkop.kraagMaken" : x.soort === "steun" || x.soort === "kraag" /* V955: het vel gaat binnen en buiten */ || etiketvak || v.id === "bak.binnenbodem" && x.id === "binnenbodem" ? "hkop.bekleden" : f === 3 ? "hkop.buiten" : f === 7 ? "hkop.front" : omgedraaid ? "hkop.binnenOm" : "hkop.binnen";
        stap(x, f, {
          id: `${x.id}.${f === 3 ? "buiten" : f === 7 ? "front" : "binnen"}:${v.id}`,
          soort: "bekleed",
          // DK9 (bouwplan 0.8.6): een dek heeft twee vlakken: de bovenkant en de onderkant
          // KP6: een dekseltje of klep: de bovenzijde (fase 3), de scharniersteun (fase 3) en de onderzijde (fase 6)
          // LO1, V628 (0.9.6): de ladeplanken (binnenpapier) en de bovenplaat van een romp van de ladetoren (buitenpapier)
          kop: dek && (f === 3 || f === 6) ? { sleutel: dekKop(v, f), sleutels: naam(x) } : plankKop(v) ? { sleutel: plankKop(v)! } : vlakKop(v, basis, lijst.length),
          // V827: zitten de platen al aan elkaar (linnen onder het papier), dan geen "platen op het linnen"
          uitleg: { sleutel: v.extra?.legplank?.boven ? "huitleg.ladebovenplaat" : v.type === "kast-buiten" && herzien(r) && uit.some((s) => s.id === `${x.id}.onderScharnier`) ? "huitleg.kastOpPapier" : f === 6 && klepAanDoos(r, x) && r.blokken.filter((b) => b.materiaal === "karton" && x.blokken.includes(b.id)).length > 1 ? "huitleg.binnenKlepOpen" /* V987, H18.2: een klep met wanden (D3), de doos was dicht; de D7 zegt "Open de klep" al bij de binnenstrook */ : bekleedUitleg(x, v, f, eig) },
          ...(plankKop(v) ? { aantalVlak: v.extra!.legplank!.aantal } : {}),
          ...(plankKop(v) && exemplaarVan(x, v) > 0 ? { exemplaar: exemplaarVan(x, v) } : {}),
          bouw,
          codes,
          vlak: v.id,
          scharnieren: hier,
          nieuw: bouw.length ? (x.exemplaren[0] ?? x.blokken).filter((id) => kaal(perBlok.get(id)!)) : [],
        });
      });
    }
    // H27.31, ZN3, V604 (0.9.6, stap E): de gaten van de splitpennen: na buiten bekleden, door het beklede bord
    const gaten = f === 3 && x.soort !== "lade" && x.soort !== "legplank" && !etiketvak && !voetjes ? vormVan(r).gatenUitleg?.(r, x.id) : undefined;
    if (gaten) stap(x, 3, { id: `${x.id}.gaten`, soort: "greep", greep: "splitpengat", kop: { sleutel: "hkop.splitpengat", sleutels: naam(x) }, uitleg: gaten, bouw: [], codes: [], scharnieren: [], nieuw: [] });
    if (f === 4) {
      for (const v of vanFase(4)) {
        // N34: de buitenstroken van "kast.scharnieren" zijn al gelijmd (fase 2, onder het papier)
        const hier = eigen.filter((s) => s.vlak === v.id && (s.zijde === "binnen" || !s.onderPapier)).map((s) => s.id);
        // KP4, KP6: de klep en de scharniersteun op het linnen (na de bovenzijde, vóór de onderzijde)
        const kop = dek ? "hkop.klepLinnen" : "hkop.binnenlinnen";
        stap(x, 4, { id: `${x.id}.binnenlinnen:${v.id}`, soort: "bekleed", kop: { sleutel: kop, sleutels: naam(x) }, uitleg: { sleutel: dek ? "huitleg.klepLinnen" : bekleedUitleg(x, v, 4, eig) }, bouw: [], codes, vlak: v.id, scharnieren: hier, nieuw: strokenVan(hier) });
        // KP4: de stroken van een klep zijn het vel van deze stap (getekend als papier): ze bestaan pas ná de stap
        if (dek) {
          const stroken = new Set(strokenVan(hier));
          const laatst = uit.at(-1)!;
          laatst.zichtbaar = laatst.zichtbaar.filter((id) => !stroken.has(id));
        }
      }
      const gedaan = new Set(uit.flatMap((s) => s.scharnieren));
      const binnen = eigen.filter((s) => !gedaan.has(s.id)).map((s) => s.id);
      if (binnen.length) stap(x, 4, { id: `${x.id}.binnenScharnier`, soort: "scharnieren", kop: { sleutel: "hkop.binnenScharnier", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.binnenScharnier" }, bouw: [], codes: [], scharnieren: binnen, nieuw: strokenVan(binnen) });
    }
    if (f === 5 && x.soort === "lade" && lusjes.length && !metFrontplaat.has(x.id) && eigenLusje(x)) {
      lusjeGedaan = true;
      // BV3: lusje ná buiten, vóór binnen
      const nieuw = lusjes.filter((l) => [...(x.exemplaren[0] ?? []), ...(ingelijfd.get(x.id) ?? []).flatMap((p) => p.exemplaren[0] ?? p.blokken)].includes(l.id)).map((l) => l.id);
      stap(x, 5, { id: `${x.id}.lusje`, soort: "lusje", kop: { sleutel: "hkop.lusje", sleutels: naam(x) }, uitleg: lusjeUitleg(nieuw[0], "huitleg.lusje"), bouw: [], codes: [], scharnieren: [], lusjes: lusjes.length, nieuw });
    }
    // H27, MR20: de lussen van een losse bak: ná buiten bekleden, vóór binnen bekleden (zoals BV3)
    const lussen = f === 5 ? x.blokken.filter((id) => perBlok.get(id)?.groep === GROEP_LUS) : [];
    if (lussen.length) {
      laterGedaan.add(`${x.id}|${GROEP_LUS}`);
      const eerste = new Set(x.exemplaren[0] ?? x.blokken);
      stap(x, 5, { id: `${x.id}.lussen`, soort: "lusje", kop: { sleutel: "hkop.lussen", sleutels: naam(x) }, uitleg: { sleutel: "huitleg.lussen" }, bouw: [], codes: [], scharnieren: [], lusjes: lussen.filter((id) => eerste.has(id)).length, nieuw: lussen.filter((id) => eerste.has(id)) });
    }
    // KP6, GP2 (bouwplan 0.8.6): het lipje van een dekseltje of klep: na de bovenzijde en het linnen, vóór de onderzijde
    // (het lipje ligt onder het papier van de onderzijde); GP4: de knop na het bekleden (er gaat een gat door het papier)
    // VN4 (bouwplan 0.8.7): de folie van een venster: na het lipje, vóór de onderzijde (zij ligt onder de spiegel)
    for (const [groep, f0, soort] of [[GROEP_LIPJE, 5, "lipje"], [GROEP_FOLIE, 5, "folie"], [GROEP_KNOP, 7, "knop"]] as const) {
      // B8 (0.9.5): de knop van een lade met een frontplaat komt ná frontplaat passen (greepNaFrontplaat)
      const ids = f === f0 && !laterGedaan.has(`${x.id}|${groep}`) && !(groep === GROEP_KNOP && metFrontplaat.has(x.id)) ? x.blokken.filter((id) => perBlok.get(id)?.groep === groep) : [];
      if (ids.length === 0) continue;
      laterGedaan.add(`${x.id}|${groep}`);
      const eerste = new Set(x.exemplaren[0] ?? x.blokken);
      const nieuw = ids.filter((id) => eerste.has(id));
      // H27.25, LI2 (V342): een lusje van lint (valse bodem, losse wand) heet naar het lint
      const tekst = soort === "lipje" && nieuw.length > 0 && nieuw.every((id) => id.startsWith("lusjeLint.")) ? "lusjeLint" : soort === "lipje" && nieuw.length > 0 && nieuw.every((id) => id.startsWith("trekker.")) ? "trekker" : soort;
      stap(x, f0, { id: `${x.id}.${soort}`, soort: "greep", greep: soort, kop: { sleutel: `hkop.${tekst}`, sleutels: naam(x) }, uitleg: { sleutel: `huitleg.${tekst}` }, bouw: [], codes: [], scharnieren: [], nieuw });
    }
    // een onderdeel zonder skelet- en bekleedstap (bijv. een kast zonder papier): toch een bouwstap (HL9)
    if (f === 7 && x.soort !== "steun" && !losseSchotten(x) && codes.some((c) => !gebouwd.has(c))) {
      const rest = codes.filter((c) => !gebouwd.has(c));
      for (const c of rest) gebouwd.add(c);
      stap(x, 7, { id: `${x.id}.skelet`, soort: "bouw", kop: { sleutel: "hkop.skelet", sleutels: naam(x) }, uitleg: skeletZin(x), bouw: rest, codes, scharnieren: [], nieuw: (x.exemplaren[0] ?? x.blokken).filter((id) => kaal(perBlok.get(id)!)) });
    }
  }
  // HL6: scharnieren die nergens gemaakt worden, in een eigen stap vóór "Klaar"
  const gedaan = new Set(uit.flatMap((s) => s.scharnieren));
  const rest = (r.linnenScharnieren ?? []).filter((s) => !gedaan.has(s.id)).map((s) => s.id);
  if (rest.length) uit.push({ id: "scharnieren", soort: "scharnieren", kop: { sleutel: "tstap.scharnieren.kop" }, uitleg: { sleutel: "tstap.scharnieren.uitleg" }, bouw: [], codes: [], scharnieren: rest, zichtbaar: blokken.map((b) => b.id), nieuw: strokenVan(rest) });
  const open = (r.scharnieren?.length ?? 0) > 0 || (r.lades?.length ?? 0) > 0;
  // V875 (0.9.7, stap E): een open bak (zonder deksel, klep, kast of helften) wordt niet gesloten
  const openBak = !open && onderdelen.every((x) => ["bak", "schotten", "steun", "inzet", "voetjes", "etiketvak"].includes(x.soort));
  uit.push({ id: open ? "klaar" : "drogen", soort: "klaar", kop: { sleutel: "tstap.klaar.kop" }, uitleg: { sleutel: r.template === "chitsu" ? "tstap.drogenOpen.uitleg" : `tstap.drogen${blokken.some((b) => b.groep === GROEP_VULLING) ? "Vulling" : ""}.uitleg${openBak ? "Bak" : ""}` }, bouw: [], codes: [], scharnieren: [], zichtbaar: blokken.map((b) => b.id), nieuw: [] }); handvatStap(r, uit); vormVan(r).stappen?.(r, uit); // 27.35, MO3: de lagen van het handvatschot; HB3, BO14, BO15: de vorm schikt de stappen
  // 6.1: een code die bij meer onderdelen hoort (P van de ladekast): per stap de eigen delen
  const codeOnderdelen = new Map<string, Set<string>>();
  for (const x of onderdelen) for (const id of x.blokken) {
    const b = perBlok.get(id)!;
    if (!kaal(b)) continue;
    codeOnderdelen.set(b.code, (codeOnderdelen.get(b.code) ?? new Set()).add(x.id));
  }
  for (const s of uit) {
    const x = s.onderdeel ? onderdelen.find((d) => d.id === s.onderdeel) : undefined;
    if (!x || s.bouw.length === 0) continue;
    const gedeeld = s.bouw.filter((c) => (codeOnderdelen.get(c)?.size ?? 0) > 1);
    if (gedeeld.length) s.delen = Object.fromEntries(gedeeld.map((c) => [c, x.blokken.filter((id) => perBlok.get(id)!.code === c && kaal(perBlok.get(id)!))]));
  }
  // V601: in de eerste stap van een romp met een montage: haar inhoud komt later
  if (inhoud.length) {
    const tot = inhoud.filter((x) => x.montage).map((x) => ({ ...x, tot: uit.findIndex((s) => s.samenvoeging === x.montage) }));
    for (const x of tot) {
      uit.forEach((s, i) => { if (s.vlak && i < x.tot && x.vlakken.includes(s.vlak)) s.vlakLater = true; });
      const na = uit[x.tot + 1];
      if (x.tot >= 0 && na) na.af = [...(na.af ?? []), ...x.vlakken];
    }
    uit.forEach((s, i) => {
      if (!s.onderdeel) return;
      const dicht = new Set(tot.filter((x) => i < x.tot).flatMap((x) => x.blokken));
      const mijn = [...new Set([...onderdelen.find((x) => x.id === s.onderdeel)!.blokken, ...strokenVan(s.scharnieren), ...s.nieuw])].filter((id) => dicht.has(id));
      if (!mijn.length) return;
      s.wacht = mijn;
      s.zichtbaar = s.zichtbaar.filter((id) => !dicht.has(id));
    });
  }
  // H27.31, RP5 (0.9.6, stap E; V586): een romp met eigen inhoud is af op de plaats van haar eerste stap (de losse doos):
  // "ga intussen verder met" noemt haar en haar delen daarna niet meer
  const rompAf = (r.modulair?.rompDelen ?? []).map((d) => ({ d, eerste: uit.findIndex((s) => s.onderdeel === d.id) }));
  const alGebouwd = (id: string, i: number) => rompAf.some(({ d, eerste }) => d.onderdelen.includes(id) && (id !== d.id || eerste <= i));
  // H20.9, GV6: droogtijd per stap; na een lange droogtijd: "ga intussen verder met <onderdeel>"
  uit.forEach((s, i) => {
    if (s.soort === "karton" || s.soort === "klaar") return;
    // GP4 (bouwplan 0.8.6): de knop wordt door een gat vastgezet: geen lijm, geen droogtijd
    if (s.soort === "greep" && s.greep === GROEP_KNOP) return;
    // ZN3 (0.9.6): een gat prikken en een splitpen vastzetten: geen lijm, geen droogtijd
    if (s.greep === "splitpengat" || s.vormstap) return; // (27.35, BO15: een eigen stap van de vorm: ook geen lijm)
    // H28, MF2, MF3 (0.9.0, V259): zelfklevende folie op het papier: geen lijm, geen droogtijd
    if (s.magneet && r.magneet?.paar === "folie" && r.magneet.opPapier) return;
    // FP3 (0.9.5, stap H; paginacontrole): het "skelet" van een frontplaat is één losse plaat: geen lijm, geen droogtijd
    if (s.soort === "bouw" && isFrontplaat(onderdelen, s.onderdeel)) return;
    // H4 (V849): ook de kartonnen binnenbodem van de Kraagdoos is één losse plaat
    if (s.soort === "bouw" && s.onderdeel === "binnenbodem") return;
    const sv = s.samenvoeging ? samenvoegingen.find((x) => x.id === s.samenvoeging) : undefined;
    if (sv && (sv.verbinding === "schuif" || sv.verbinding === "splitpen")) return;
    // SI1, V608 (0.9.6): is de vulling erbij, dan droogt het deel zonder gewicht (een gewicht drukt haar plat)
    const zacht = s.zichtbaar.some((id) => perBlok.get(id)?.groep === GROEP_VULLING) ? "Vulling" : "";
    const lang = (sv?.verbinding === "lijm") || (s.vlak !== undefined && perVlak.get(s.vlak)?.type === "kast-buiten");
    if (!lang) {
      s.drogen = { sleutel: `drogen.kort${zacht}` };
      return;
    }
    const hier = s.onderdeel ?? sv?.delen.at(-1);
    // (FP3, stap H: bij "frontplaat passen" droogt ook de lade zelf: "ga intussen verder met" noemt die lade niet)
    const droogt = !!sv && isFrontplaat(onderdelen, sv.delen.at(-1));
    // V962 (0.9.7, stap H; H-16; GV6): ook geen onderdeel dat eerst nog op dit deel komt (de dekselbak van O3: haar binnenkant komt pas
    // als zij op de droge kast staat)
    const wachtOp = (id: string, tot: number) => herzien(r) && uit.slice(i + 1, tot).some((y) => { const w = y.samenvoeging ? samenvoegingen.find((z) => z.id === y.samenvoeging) : undefined; return !!w && w.delen.includes(id) && w.delen.some((d) => d === hier || !!sv?.delen.includes(d)); });
    const volgende = uit.find((x, j) => j > i && !!x.onderdeel && x.onderdeel !== hier && !alGebouwd(x.onderdeel, i) && !(droogt && sv!.delen.includes(x.onderdeel)) && !wachtOp(x.onderdeel, j));
    const x = volgende ? onderdelen.find((d) => d.id === volgende.onderdeel) : undefined;
    s.drogen = x ? { sleutel: `drogen.langVerder${zacht}`, sleutels: { onderdeel: x.naam ?? `onderdeel.${x.id}` } } : { sleutel: `drogen.lang${zacht}` };
  });
  const omnummer = uit.map((s, i) => ({ nummer: i + 1, ...s }));
  return omnummer.map((s) => ({ ...s, aanzicht: aanzichtVan(r, s, onderdelen, samenvoegingen) }));
}

// ------------------------------------------------------------------ aanzicht (AZ1–AZ3, OD2, OD3)

/** FP1 (0.9.5): dit onderdeel is de frontplaat van een lade. */
export const isFrontplaat = (onderdelen: readonly Onderdeel[], id: string | undefined): boolean => !!id && onderdelen.find((x) => x.id === id)?.lid === "lid.frontplaat";

/** LO1, V628 (0.9.6): het onderdeel met het exemplaar `k` vooraan (`HStap.exemplaar`); zonder `k`: het onderdeel zelf. */
export function metExemplaar(x: Onderdeel, k: number | undefined): Onderdeel {
  if (!k || !x.exemplaren[k]) return x;
  return { ...x, exemplaren: [x.exemplaren[k]!, ...x.exemplaren.filter((_, i) => i !== k)] };
}

/** AZ2: de scharnieren die helemaal binnen een onderdeel liggen (de klep van de binnendoos van D7). */
function eigenDraaiing(r: TemplateResultaat, x: Onderdeel): string[] {
  const ids = new Set(x.blokken);
  return (r.scharnieren ?? []).filter((s) => s.blokken.every((b) => ids.has(b)) && x.blokken.some((b) => !s.blokken.includes(b) && !b.includes(":") && !b.startsWith("trekker."))).map((s) => s.id);
}

/**
 * De blokken van een stap zoals de tekening ze toont (OD2: een onderdeel los in zijn eigen assenstelsel; OD3: een
 * samenvoeging in het geheel, het nieuwe onderdeel verschoven). Zonder kijkdraaiing.
 */
export function stapBlokken(r: TemplateResultaat, stap: Pick<HStap, "soort" | "onderdeel" | "samenvoeging" | "zichtbaar" | "fase" | "exemplaar"> & { aanzicht?: Pick<Aanzicht, "omgedraaid" | "stand"> & { kantel?: Vec3 } }, ctx = context(r)): Blok3D[] {
  const zicht = new Set(stap.zichtbaar);
  if (stap.onderdeel) {
    const x = metExemplaar(ctx.onderdelen.find((d) => d.id === stap.onderdeel)!, stap.exemplaar);
    const stand = stap.aanzicht?.stand ?? {};
    const scharnieren = Object.keys(stand).filter((id) => (r.scharnieren ?? []).some((s) => s.id === id));
    const basis = scharnieren.length ? standVan(r, { open: 0, lades: {}, deksel: 0, scharnieren: stand }, ctx.blokken) : ctx.blokken;
    // N52: wat zichtbaar is en niet van het onderdeel zelf (een ingelijfde plaat), telt als eigen deel
    const eigenIds = new Set(x.blokken);
    const erbij = stap.zichtbaar.filter((id) => !eigenIds.has(id));
    const metPlaten = erbij.length ? { ...x, exemplaren: [[...(x.exemplaren[0] ?? x.blokken), ...erbij], ...x.exemplaren.slice(1)] } : x;
    let b = eigenBlokken(r, metPlaten, basis).filter((z) => zicht.has(z.id));
    // SC4: schotten bekleden: één schot per soort (SL, SK), los en plat op de tafel, naast elkaar; geen samengesteld kruis
    // MG23, V1000 (0.9.7, STOP 3, antwoord 10): de magneetsteun ook: hetzelfde recept en beeld als een steun
    if ((x.soort === "schotten" || x.soort === "steun" || x.id.startsWith("magneetsteun.")) && stap.fase === 3) return platteSchotten(bovenrandAanDeVouw(b), herzien(r), eigenVellen(r));
    // H27.25, LW2 (V341): een losse wand ligt in haar eigen stappen plat, de eerste zijde boven (zoals een dek)
    const zijde = r.modulair?.losseWanden?.some((w) => w.id === x.id) ? r.bekleding.find((v) => v.id === `${x.id}.zijde`)?.blokken[0]?.alleen?.[0] : undefined;
    const normaal: Record<string, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], links: [-1, 0, 0], rechts: [1, 0, 0] };
    if (zijde && normaal[zijde]) b = kantelen(b, normaal[zijde]!);
    if (stap.aanzicht?.omgedraaid) b = omdraaien(b);
    else if (stap.aanzicht?.kantel) b = kantelen(b, stap.aanzicht.kantel);
    return opTafel(b);
  }
  return ctx.blokken.filter((z) => zicht.has(z.id));
}

/**
 * SC4, V999 (0.9.7, STOP 3): welk vel een schot of steun naast een lade krijgt (blok-id → waar het geen flap heeft). Twee schotten met
 * dezelfde code en een ander vel liggen allebei in de stap "bekleden".
 */
function eigenVellen(r: TemplateResultaat): Map<string, string> {
  const uit = new Map<string, string>();
  for (const v of r.bekleding) for (const s of v.extra?.schotten ?? []) for (const e of s.exemplaren ?? []) if (e.zonder || e.open) uit.set(v.blokken[e.zijde]!.id, flapSleutel(e));
  return uit;
}

/** SC4: van elke soort schot (code) het eerste, plat (de dikte omhoog), naast elkaar met 15 ertussen. */
function platteSchotten(blokken: Blok3D[], metVorm = false, vel: ReadonlyMap<string, string> = new Map()): Blok3D[] {
  const uit: Blok3D[] = [];
  let z = 0;
  const gedaan = new Set<string>();
  const eerste = [...new Set(blokken.map((b) => b.code))].map((code) => blokken.find((x) => x.code === code)!);
  // SC4 (V854; O-097-34): een schot met dezelfde code en een andere lengte (SK aan beide kanten van een doorlopend schot dat niet in
  // het midden staat) heeft een eigen vel: het ligt er ook, achteraan (de plaats van de andere schotten blijft gelijk)
  // (met speling: vier gelijke korte schotten van 48,85 verschillen in de berekening een fractie; het verschil dat telt is 0,5, H1.1)
  const maten = (b: Blok3D) => [0, 1, 2].map((i) => b.max[i]! - b.min[i]!).sort((p, q) => q - p);
  const gelijk = (a: Blok3D, b: Blok3D) => { if (vel.get(a.id) !== vel.get(b.id)) return false; const mb = maten(b); return maten(a).every((m, i) => Math.abs(m - mb[i]!) < 0.25); };
  const extra: Blok3D[] = [];
  if (metVorm) for (const b of blokken) if (b.stuk === undefined && b.volgt === undefined && b.materiaal === "karton" && [...eerste, ...extra].every((x) => x.stuk === undefined && (x.code !== b.code || !gelijk(x, b)))) extra.push(b);
  for (const b of [...eerste, ...extra]) {
    if (gedaan.has(b.id)) continue;
    // V340 (ronde 0.9.3; OP7, DH2): een schot met een gat is één plaat in stukken: alle stukken (en de stroken
    // die erop liggen) liggen samen plat, als één plaat
    if (b.stuk !== undefined) {
      const stukken = blokken.filter((x) => x.stuk === b.stuk);
      const ids = new Set(stukken.map((x) => x.id));
      const groep = [...stukken, ...blokken.filter((x) => x.volgt !== undefined && ids.has(x.volgt))];
      const h = omhulling(stukken);
      const [a0, a1, a2] = ([0, 1, 2] as (0 | 1 | 2)[]).sort((p, q) => h.max[q] - h.min[q] - (h.max[p] - h.min[p])) as [0 | 1 | 2, 0 | 1 | 2, 0 | 1 | 2];
      // nieuwe as k ← oude as van[k], met verschuiving
      const van = [a0, a2, a1] as const;
      const schuif = [-h.min[a0], -h.min[a2], z - h.min[a1]];
      for (const x of groep) {
        gedaan.add(x.id);
        const { vorm: _v, prisma, ...rest } = x;
        void _v;
        const plat: Blok3D = { ...rest, min: [x.min[a0] - h.min[a0], x.min[a2] - h.min[a2], z + x.min[a1] - h.min[a1]], max: [x.max[a0] - h.min[a0], x.max[a2] - h.min[a2], z + x.max[a1] - h.min[a1]] };
        // V419 (ronde 0.9.4, stap F): een stuk van een vrij gat (een prisma) draait mee met de plaat: de as en de punten
        // van het prisma volgen dezelfde verwisseling van de assen
        if (prisma) plat.prisma = prismaPlat(prisma, van, schuif);
        uit.push(plat);
      }
      z += h.max[a1] - h.min[a1] + 15;
      continue;
    }
    const m = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]].sort((p, q) => q - p);
    const vorm = { min: [0, 0, z] as Vec3, max: [m[0]!, m[2]!, z + m[1]!] as Vec3 };
    const { vorm: _weg, ...rest } = b;
    void _weg;
    // V278 (bouwplan 0.9, stap G, blinde lezer G-2): een plaat met een vorm (de aanslag met een uitstek, MG24: een prisma
    // langs de dikte) houdt die vorm als zij plat ligt: de langste maat langs x, de andere langs z, de dikte omhoog.
    // (alleen op een kaart met `herzien`, G22; daarbuiten bleef het prisma in zijn oude assen staan)
    const pr = metVorm && !b.vorm ? b.prisma : undefined;
    const dikte = ([0, 1, 2] as const).reduce((k, i) => (b.max[i] - b.min[i] < b.max[k] - b.min[k] ? i : k), 0 as 0 | 1 | 2);
    if (pr && pr.as === dikte) {
      const [pa, pb] = vlakAssen(pr.as);
      const langA = b.max[pa] - b.min[pa] >= b.max[pb] - b.min[pb];
      const ruw = pr.punten.map(([u, w]): [number, number] => (langA ? [u - b.min[pa], w - b.min[pb]] : [w - b.min[pb], u - b.min[pa]]));
      // (HS18: het vel ligt met zijn strook op de strook van de plaat, op de rand y = 0 van de uitslag, en loopt van daar
      // over het uitstek: de strook – de rand waar de plaat over haar hele lengte loopt – komt op z = 0, het uitstek erna)
      const breed = (zr: number) => { const xs = ruw.filter((q) => Math.abs(q[1] - zr) < 1e-6).map((q) => q[0]); return xs.length ? Math.max(...xs) - Math.min(...xs) : 0; };
      const om = breed(m[1]!) > breed(0) + 1e-6;
      const punten = ruw.map(([x, w]): [number, number] => [x, z + (om ? m[1]! - w : w)]);
      uit.push({ ...rest, ...vorm, prisma: { as: 1, punten: om ? punten.reverse() : punten } });
    } else uit.push({ ...rest, ...vorm });
    z += m[1]! + 15;
  }
  return uit;
}

/** V419: een prisma na een verwisseling van de assen (nieuwe as k = oude as van[k], plus schuif[k]); de draairichting blijft. */
function prismaPlat(p: NonNullable<Blok3D["prisma"]>, van: readonly (0 | 1 | 2)[], schuif: readonly number[]): NonNullable<Blok3D["prisma"]> {
  const as = van.indexOf(p.as) as 0 | 1 | 2;
  const [pa, pb] = vlakAssen(p.as);
  const [qa, qb] = vlakAssen(as);
  const punten = p.punten.map(([u, w]): [number, number] => {
    const oud = (i: number) => (i === pa ? u : w);
    return [oud(van[qa]!) + schuif[qa]!, oud(van[qb]!) + schuif[qb]!];
  });
  const opp = (q: [number, number][]) => q.reduce((t, [x1, y1], i) => { const [x2, y2] = q[(i + 1) % q.length]!; return t + x1 * y2 - x2 * y1; }, 0);
  return { as, punten: Math.sign(opp(punten)) === Math.sign(opp(p.punten)) ? punten : punten.reverse() };
}

/** Gedeelde gegevens voor de aanzichten van één ontwerp. */
export function context(r: TemplateResultaat, bekleding: Bekledingsvlak[] = r.bekleding) {
  const { onderdelen, samenvoegingen } = onderdelenVan(r, bekleding);
  return { onderdelen, samenvoegingen, blokken: alleBlokken(r) };
}

/** V971 (H18.5), V979 (H18.2): de klep van de D7 en de D3: zij hangt met linnen aan de doos (haar scharnier) voordat haar binnenkant bekleed wordt. */
export const klepAanDoos = (r: TemplateResultaat, x: Onderdeel): boolean => herzien(r) && !r.modulair && x.id === "klep" && (r.scharnieren ?? []).some((s) => s.blokken.length > 0 && s.blokken.every((id) => x.blokken.includes(id)));

/** AZ2, AZ3: de stand van een stap (eigen scharnieren open bij binnen bekleden; deksel omgedraaid). */
function aanzichtVan(r: TemplateResultaat, stap: Omit<HStap, "aanzicht">, onderdelen: Onderdeel[], samen: Samenvoeging[]): Aanzicht {
  const x = stap.onderdeel ? onderdelen.find((d) => d.id === stap.onderdeel) : undefined;
  const s = stap.samenvoeging ? samen.find((d) => d.id === stap.samenvoeging) : undefined;
  const binnen = stap.fase === 6 || stap.fase === 7;
  const stand: Record<string, number> = {};
  // N57: open tot de tafel
  // CH6, BB9 (plan 0.8.1, P4): een kast (platen aan linnen) ligt bij binnen bekleden open en plat op de tafel: geen
  // scharnier in een stand (per scharnier "open tot de tafel" vouwt de platen van een chitsu op elkaar)
  // KP4, KP6 (bouwplan 0.8.6): een klep ligt plat, met de scharniersteun aan zijn linnen (de scharnier gaat niet open)
  // V341: een losse wand ligt zoals een dekseltje omgedraaid voor het lusje en de tegenzijde
  const isKlep = !!x && (!!r.modulair?.kleppen?.some((k) => k.id === x.id) || !!r.modulair?.losseWanden?.some((w) => w.id === x.id)); const opKop = !!x && stap.fase === 6 && !!vormVan(r).opKop?.(r, x.id); // 27.35, HB6: een losse schaal: op haar dak, de binnenkant boven
  if (x && binnen && x.soort !== "kast" && !isKlep && !opKop) for (const id of eigenDraaiing(r, x)) stand[id] = openOpTafel(r, id);
  // O-097-10 (0.9.7, stap C2; V748): de trekker komt aan de onderkant van een klep die al aan de doos hangt: zij staat open
  if (x && stap.nieuw.some((id) => id.startsWith("trekker."))) for (const y of r.scharnieren ?? []) if (y.blokken.every((id) => x.blokken.includes(id))) stand[y.id] = openOpTafel(r, y.id);
  // KP6 (bouwplan 0.8.6): een dekseltje of klep ligt omgedraaid voor het linnen, het lipje en de onderzijde (fase 4–6)
  const klep = isKlep && (stap.fase === 4 || stap.fase === 5 || stap.fase === 6);
  // VN4 (stap J): een dek met een venster ligt omgedraaid voor de folie en de onderzijde (de spiegel): beide komen
  // aan de onderkant
  const dekVenster = !!x && !!r.modulair?.dekken?.some((d) => d.id === x.id) && eigenBlokken(r, x).some((b) => b.groep === GROEP_FOLIE) && (stap.greep === "folie" || !!stap.vlak?.endsWith(".onder"));
  // H27.23, TG2: tegenkasjeren op een onderkant: de plaat ligt omgedraaid, de kale kant boven
  const kraftOnder = !!stap.kraft && /\.onder(zijde)?$/.test(stap.vlak ?? "");
  // H27.27, BE4 (0.9.4): een plateau met een gat ligt omgedraaid voor de onderzijde (zoals het dek met een venster)
  // V431 (stap G, blinde lezer G-1): ook een bed; het vel van de onderkant kwam anders van onder, met een pijl omhoog
  const plateauOnder = !!x && !!r.modulair?.plateaus?.some((z) => z.id === x.id) && !!stap.vlak?.endsWith(".onderzijde");
  // V989 (O-097-51): een los deksel ligt bij het buiten bekleden met de plaat op het vel, de open kant boven
  const dekselOpVel = !!x && stap.fase === 3 && stap.soort === "bekleed" && !stap.kraft && losDekselOpKop(r, x);
  const omgedraaid = klep || opKop || dekVenster || kraftOnder || plateauOnder || dekselOpVel || (!!x && stap.fase === 6 && (x.soort === "deksel" || x.soort === "dekselbak") && !klepAanDoos(r, x));
  // V971 (0.9.7, stap H; H-20; H18.5): de middenklep van de D7 zit al met linnen aan de doos: zij staat open op de tafel, zoals bij de
  // trekker (V748). Omgedraaid lag zij onder de dichte doos en kon niemand bij haar binnenkant
  if (x && stap.fase === 6 && klepAanDoos(r, x)) for (const y of r.scharnieren ?? []) if (y.blokken.every((id) => x.blokken.includes(id))) stand[y.id] = openOpTafel(r, y.id);
  // KH2b: een kast (open zijkant, dichte bovenkant) ligt bij het bekleden op zijn rug, de opening boven
  // (alleen een romp of een bak: een helft, deur, kap of schaal heeft een schuine of open zijde, maar is geen kast)
  const kantel = x && stap.vlak && !omgedraaid && !bekleedRechtop(r, x, stap.fase) && (x.soort === "romp" || x.soort === "bak") ? openZijkant(eigenBlokken(r, x)) : undefined;
  return { onderdelen: x ? [x.id] : s ? [...s.delen] : [], stand, omgedraaid, ...(kantel ? { kantel } : {}) };
}

// ------------------------------------------------------------------ HL9 en BV6

/**
 * HL9: dekkingstest. Elk kartondeel in ten minste één bouwstap; elk bekledingsvlak met papier in precies één stap;
 * elk scharnier, de sluiting en elk lusje in een stap; alleen "Klaar" toont het eindresultaat; de laatste stap is
 * Klaar. Geeft elk ontbrekend item als tekst (leeg = gedekt).
 */
export function dekking(o: Ontwerp, r: TemplateResultaat, stappen: HStap[] = handleidingStappen(o, r)): string[] {
  return perDoos(o, r, stappen, dekkingVan);
}

function dekkingVan(o: Ontwerp, r: TemplateResultaat, stappen: HStap[]): string[] {
  const fouten: string[] = [];
  const gebouwd = new Set(stappen.flatMap((s) => s.bouw));
  for (const d of r.karton) if (!gebouwd.has(d.code)) fouten.push(`karton ${d.code} in geen bouwstap`);
  for (const v of vlakkenMetPapier(o, r)) {
    const n = stappen.filter((s) => s.vlak === v.id).length;
    if (n !== 1) fouten.push(`vlak ${v.id} in ${n} bekleedstappen`);
  }
  const scharnieren = new Set(stappen.flatMap((s) => s.scharnieren));
  for (const x of r.linnenScharnieren ?? []) if (!scharnieren.has(x.id)) fouten.push(`scharnier ${x.id} in geen stap`);
  if (r.sluiting && !stappen.some((s) => s.sluiting)) fouten.push("sluiting in geen stap");
  if (lusjeBlokken(r).length > 0 && !stappen.some((s) => (s.lusjes ?? 0) > 0)) fouten.push("lusje in geen stap");
  // H28, MG8: de magneten in precies één stap
  if (r.magneet && stappen.filter((s) => s.magneet).length !== 1) fouten.push(`magneet in ${stappen.filter((s) => s.magneet).length} stappen`);
  for (const s of stappen) {
    if (s.soort === "klaar" || s.soort === "karton") continue;
    const focus = s.nieuw.length > 0 || s.vlak !== undefined || s.scharnieren.length > 0 || s.sluiting || s.soort === "samenvoegen" || (s.lusjes ?? 0) > 0 || s.magneet || s.vanger !== undefined
      // 27.31 (0.9.6, V604, V607): de gaten voor de splitpennen en de strook om de voetjes tonen hun eigen werk (recept `greep`)
      || s.greep === "splitpengat" || s.vormstap !== undefined || s.greep === "voetjeStrook";
    if (!focus) fouten.push(`stap ${s.nummer} (${s.id}) toont alleen het eindresultaat`);
  }
  if (stappen.at(-1)?.soort !== "klaar") fouten.push("de laatste stap is niet Klaar");
  return fouten;
}

/**
 * BV6: volgordetest. Per onderdeel lopen de fases van BV2 op; elk lusje, elke sluiting en elk binnenscharnier ligt
 * tussen buiten en binnen bekleden van zijn onderdeel; elk scharnier onder het papier vóór buiten bekleden; een
 * samenvoeging komt na de onderdelen die erin samenkomen. Geeft elke fout als tekst.
 */
export function volgordeFouten(o: Ontwerp, r: TemplateResultaat, stappen: HStap[] = handleidingStappen(o, r)): string[] {
  return perDoos(o, r, stappen, volgordeFoutenVan);
}

function volgordeFoutenVan(o: Ontwerp, r: TemplateResultaat, stappen: HStap[]): string[] {
  const fouten: string[] = [];
  const { onderdelen, samenvoegingen } = onderdelenVan(r, handleidingVlakken(o, r));
  for (const x of onderdelen) {
    // B8 (0.9.5): het lusje en de knop ná frontplaat passen liggen buiten de fases van BV2
    const eigen = stappen.filter((s) => s.onderdeel === x.id && !s.naFrontplaat);
    eigen.forEach((s, i) => {
      const vorige = eigen[i - 1];
      if (vorige && (vorige.fase ?? 0) > (s.fase ?? 0)) fouten.push(`${x.id}: stap ${s.nummer} (fase ${s.fase}) na stap ${vorige.nummer} (fase ${vorige.fase})`);
    });
    const buiten = eigen.filter((s) => s.fase === 3).map((s) => s.nummer);
    const binnen = eigen.filter((s) => s.fase === 6).map((s) => s.nummer);
    const laatsteBuiten = buiten.length ? Math.max(...buiten) : -Infinity;
    const eersteBinnen = binnen.length ? Math.min(...binnen) : Infinity;
    // (H28, MG8: de magneetstap is ook van de soort sluiting, maar hoort in fase 2: de regel van fase 2 hieronder geldt)
    for (const s of eigen.filter((z) => z.soort === "lusje" || (z.soort === "sluiting" && !z.magneet && z.vanger === undefined) || z.fase === 4)) {
      if (!(s.nummer > laatsteBuiten && s.nummer < eersteBinnen)) fouten.push(`${x.id}: ${s.id} (stap ${s.nummer}) niet tussen buiten en binnen bekleden`);
    }
    for (const s of eigen.filter((z) => z.fase === 2)) {
      if (buiten.length && s.nummer > Math.min(...buiten)) fouten.push(`${x.id}: scharnier onder papier (stap ${s.nummer}) na buiten bekleden`);
    }
  }
  // H28, MG8: de magneetstap komt vóór buiten bekleden van de voorwand (fase 2, hierboven) en vóór de stap waarin de
  // voorklep op het linnen komt
  const magneetStap = stappen.find((z) => z.magneet);
  if (r.magneet && magneetStap && !r.magneet.opPapier) {
    const klepCode = r.blokken.find((b) => b.id === r.magneet!.klep)?.code;
    const klepStap = klepCode ? stappen.find((z) => z.soort !== "karton" && z.bouw.includes(klepCode)) : undefined;
    if (klepStap && klepStap.nummer < magneetStap.nummer) fouten.push(`magneet (stap ${magneetStap.nummer}) na de voorklep ${klepCode} (stap ${klepStap.nummer})`);
  }
  // B8 (0.9.5): het lusje en de knop van een lade met een frontplaat komen bewust ná frontplaat passen; zij tellen niet
  // voor de samenvoegingen tot en met frontplaat passen van die lade (wel voor latere), en zij liggen er altijd na
  const fpStap = new Map<string, number>();
  for (const sv of samenvoegingen.filter((x) => x.frontplaat)) {
    const s = stappen.find((z) => z.samenvoeging === sv.id);
    if (s) fpStap.set(sv.delen[0]!, s.nummer);
  }
  for (const z of stappen.filter((x) => x.naFrontplaat)) {
    const f = fpStap.get(z.onderdeel ?? "");
    if (f === undefined || z.nummer < f) fouten.push(`${z.onderdeel}: ${z.id} (stap ${z.nummer}) niet na frontplaat passen (B8)`);
  }
  for (const s of stappen.filter((z) => z.samenvoeging)) {
    const sv = samenvoegingen.find((x) => x.id === s.samenvoeging)!;
    for (const d of sv.delen) {
      const nodig = sv.fase?.[d] ?? 7;
      const laatste = stappen.filter((z) => z.onderdeel === d && (z.fase ?? 0) <= nodig && !(z.naFrontplaat && s.nummer <= (fpStap.get(d) ?? -Infinity))).map((z) => z.nummer);
      if (laatste.length && Math.max(...laatste) > s.nummer) fouten.push(`samenvoeging ${sv.id} (stap ${s.nummer}) vóór ${d} klaar is`);
    }
    for (const [d, f] of Object.entries(sv.voor ?? {})) {
      const later = stappen.filter((z) => z.onderdeel === d && (z.fase ?? 0) >= f).map((z) => z.nummer);
      if (later.length && Math.min(...later) < s.nummer) fouten.push(`samenvoeging ${sv.id} (stap ${s.nummer}) na fase ${f} van ${d}`);
    }
  }
  return fouten;
}

/** GV2: een samenvoeging die een inzet plaatst (schotten, kraag, legplank, tussenbodem). */
export function isInzet(s: Samenvoeging, onderdelen: Onderdeel[]): boolean {
  const nieuw = onderdelen.find((d) => d.id === s.delen.at(-1));
  return s.verbinding === "inzet" || nieuw?.soort === "kraag" || nieuw?.soort === "schotten" || nieuw?.soort === "steun" || nieuw?.id === "legplank";
}

/**
 * H20.9, GV9 (plan 0.6.1): volgordetest naast BV6. GV1: geen binnen bekleden van een gastheer ná het plaatsen van een
 * inzet erin; GV2: een inzet is helemaal klaar (bekleed) vóór hij geplaatst wordt; GV4: een inzet komt in de gastheer
 * vóór de gastheer met iets anders samengevoegd wordt (behalve "meet na"); GV5: een herhaald onderdeel doet elke stap
 * × n; GV8: een onderdeel wordt na een samenvoeging niet opnieuw opgepakt. Geeft elke fout als tekst.
 */
export function gvFouten(o: Ontwerp, r: TemplateResultaat, stappen: HStap[] = handleidingStappen(o, r)): string[] {
  return perDoos(o, r, stappen, gvFoutenVan);
}

function gvFoutenVan(o: Ontwerp, r: TemplateResultaat, stappen: HStap[]): string[] {
  const fouten: string[] = [];
  const { onderdelen, samenvoegingen } = onderdelenVan(r, handleidingVlakken(o, r));
  const stapVan = (id: string) => stappen.find((s) => s.samenvoeging === id);
  // B8 (0.9.5): het lusje en de knop van de lade komen bewust ná frontplaat passen: niet opnieuw opgepakt na een
  // samenvoeging tot en met frontplaat passen van die lade (lade passen, en ook een bakje of schot in de lade, LR1)
  const fpStap = new Map<string, number>();
  for (const x of samenvoegingen.filter((y) => y.frontplaat)) {
    const f = stapVan(x.id);
    if (f) fpStap.set(x.delen[0]!, f.nummer);
  }
  for (const sv of samenvoegingen) {
    const s = stapVan(sv.id);
    if (!s) continue;
    if (isInzet(sv, onderdelen)) {
      const gastheer = sv.delen[0]!;
      const inzet = sv.delen.at(-1)!;
      for (const x of stappen.filter((z) => z.onderdeel === gastheer && z.fase === 6 && z.nummer > s.nummer)) fouten.push(`GV1: ${gastheer} binnen bekleden (stap ${x.nummer}) na ${sv.id} (stap ${s.nummer})`);
      for (const x of stappen.filter((z) => z.onderdeel === inzet && z.nummer > s.nummer)) fouten.push(`GV2: ${inzet} stap ${x.nummer} na het plaatsen (stap ${s.nummer})`);
      // N49 (besluit V16): een linnen scharnier onder het papier (`voor`) valt buiten GV4 en N24
      // DK4, V112 (voorstel, stap L): een inzet die op een plaat in de gastheer staat (steunen of schotten op een
      // tussenbodem), komt ná het plaatsen van die plaat (`na`); dat is geen fout
      for (const ander of samenvoegingen.filter((a) => a !== sv && !a.meetNa && !(a.verbinding === "linnen" && a.voor) && !(sv.na ?? []).includes(a.id) && a.delen.includes(gastheer) && !isInzet(a, onderdelen))) {
        const a = stapVan(ander.id);
        if (a && a.nummer < s.nummer) fouten.push(`GV4: ${ander.id} (stap ${a.nummer}) vóór ${sv.id} (stap ${s.nummer})`);
      }
    }
    // BV5: een scharnier onder het papier (`voor`) komt bewust vóór de verdere fases van zijn onderdelen
    for (const d of sv.voor ? [] : sv.delen) {
      // B8 (0.9.5): het lusje en de knop van de lade komen bewust ná frontplaat passen
      for (const x of stappen.filter((z) => z.onderdeel === d && z.nummer > s.nummer && !(z.naFrontplaat && s.nummer <= (fpStap.get(d) ?? -Infinity)))) fouten.push(`GV8: ${d} stap ${x.nummer} na ${sv.id} (stap ${s.nummer})`);
    }
  }
  for (const x of onderdelen.filter((d) => (d.herhaling ?? 1) > 1)) {
    // LO1, V600 (0.9.6): de sluiting van een ladetoren is één stap voor beide rompen: de pen op de ene, de lus op de andere
    // LO1, V628 (0.9.6): een stap met `aantalVlak` draagt het aantal platen van haar eigen vlak (één plaat: geen teken)
    const hoort = (z: HStap) => (z.aantalVlak !== undefined ? (z.aantalVlak > 1 ? z.aantalVlak : undefined) : x.herhaling);
    for (const s of stappen.filter((z) => z.onderdeel === x.id && z.herhaling !== hoort(z) && !(z.sluiting && vormVan(r).sluitingOverNaad))) fouten.push(`GV5: ${x.id} stap ${s.nummer} zonder × ${hoort(s) ?? 1}`);
  }
  return fouten;
}

/**
 * RP5 (V585): een test over de stappen (HL9, BV6, GV9) bij een doos met meer rompen: de test van het geheel (elke romp
 * met eigen inhoud als één onderdeel) en dezelfde test van elke losse doos, elk met haar eigen onderdelen en vlakken.
 * Een doos met één romp: de test zoals hij was.
 */
function perDoos(o: Ontwerp, r: TemplateResultaat, stappen: HStap[], test: (o: Ontwerp, r: TemplateResultaat, stappen: HStap[]) => string[]): string[] {
  const los = losseRompen(o, r);
  if (!los.length || !stappen.some((s) => s.romp)) return test(o, r, stappen);
  return [...test(o, r, stappenVanGeheel(o, r)), ...los.flatMap((d) => test(d.ontwerp, d.r, handleidingStappen(d.ontwerp, d.r)).map((x) => `${d.romp}: ${x}`))];
}
