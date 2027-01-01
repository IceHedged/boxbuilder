// H27, 27.31, SI1–SI3 (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C; V536–V538): de sierkeuzes van de
// modulaire doos: het gevulde deksel (SI1), de voetjes (SI2) en het etiketvak (SI3). De maten, de weigeringen (elk met
// een code, een reden en een remedie in i18n), de delen (blokken, karton, hulpmiddelen, vlakken) en de gevolgen voor de
// buitenmaat. Elke regel geldt alleen als het ontwerp de keuze gebruikt: een ontwerp zonder deze velden krijgt hetzelfde
// resultaat terug (hetzelfde object, G22). De vulling van een klep of een dekseltje bouwt module/klep.ts (de plaat ligt
// de vulling lager: cellen.ts); hier staan haar maten en haar weigeringen. Geen DOM.
import { rondKarton } from "../afronden";
import { vlak, type Bekledingsvlak } from "../bekleding/vlakken";
import type { Gebied } from "../bouwstenen/opening";
import { plaat, type Plaat } from "../bouwstenen/karton";
import { vormVan, vormVanOntwerp } from "../contract/vormen";
import type { Ontwerp } from "../ontwerp";
import { blokTussen, type Blok3D, type Vec3 } from "../ruimte";
import { dikten } from "../templates/gemeen";
import { dekselHoogte } from "../templates/o1-vakkenbak";
import type { Hulpmiddel, TemplateMelding, TemplateResultaat } from "../templates/type";
import { BASIS, losDeksel } from "./basis";
import { alleRuimtes, ETIKET, ladeIn, STANDAARD_MODULAIR, VOETJES, VULLING, type Dek, type Etiketvak, type Kant, type Modulair, type Niveau, type Ruimte } from "./boom";
import { alleRuimteMaten, buitenwanden, doosMaten, schuifKant, WAND } from "./cellen";
import { knopMaat } from "./grepen";
import { GROEP_VULLING, VULLING_CODE } from "./module/klep";
import { alleRompen } from "./rompen";

export { GROEP_VULLING, VULLING_CODE };
/** SI2 (V537): de code van het blokje in de stuklijst is VJ; `voetje`: de regel van een gekocht voetje onder Hulpmiddelen. */
export const VOETJE_CODE = "VJ";
export const VOETJE_HULPMIDDEL = "voetje";
export const GROEP_VOETJE = "voetje";
/** SI3 (V538): de code van het bord van een etiketvak in de stuklijst (EV1, EV2 …; voorstel: de regel noemt geen code) en zijn groep. */
export const ETIKET_CODE = "EV";
export const GROEP_ETIKET = "etiketvak";

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;
const EPS = 1e-9;

/**
 * De weigeringen van de sierkeuzes: SI1 `vullingGreep`, `vullingVenster`, `vullingDek`; SI2 `voetjesBasis`,
 * `voetjesKlein`; SI3 `etiketPast`, `etiketBedekt`, `etiketFront`. Niet in de regel genoemd (voorstel, het kleinste dat
 * een verkeerde invoer een eigen reden geeft): `vullingDikte` (buiten 1 tot en met 5), `voetjesMaat` (een gekocht voetje
 * met een doorsnee of hoogte die geen getal groter dan 0 is) en `etiketKlein` (het venster kleiner dan 10 × 10, of een
 * rand die geen getal groter dan 0 is).
 */
export type SierCode = "vullingGreep" | "vullingVenster" | "vullingDek" | "vullingDikte" | "voetjesBasis" | "voetjesKlein" | "voetjesMaat" | "etiketPast" | "etiketBedekt" | "etiketFront" | "etiketKlein";

export interface SierFout {
  code: SierCode;
  /** Het pad van de cel (met de naam van de romp ervoor, RP1); "" = de doos (het deksel F, de voetjes). */
  pad: string;
  waarden: Record<string, string | number>;
}

/** MR22: de sleutel van een fout: wat al in het ontwerp zat, houdt een gereedschap niet tegen. */
export const sierfoutSleutel = (f: Pick<SierFout, "code" | "pad">): string => `${f.code}|${f.pad}`;

// ------------------------------------------------------------------ gebruikt het ontwerp een sierkeuze? (G22)

const niveauMetSier = (n: Niveau): boolean => n.dek?.vulling !== undefined || n.etiketvak !== undefined || ladeIn(n)?.etiketvak !== undefined;
const niveauMetEtiket = (n: Niveau): boolean => n.etiketvak !== undefined || ladeIn(n)?.etiketvak !== undefined;
const ruimtes = (m: Modulair): Ruimte[] => [...alleRuimtes(m).map((x) => x.ruimte), ...Object.values(m.rompen ?? {}).flatMap((romp) => alleRuimtes({ ...m, ruimte: romp.ruimte }).map((x) => x.ruimte))];
const ergens = (m: Modulair, f: (n: Niveau) => boolean): boolean => ruimtes(m).some((r) => Object.values(r.inhoud).some((niveaus) => niveaus.some(f)));

/** Een ontwerp zonder sierkeuze loopt door de code van vóór 0.9.6 (G22): geen vulling, geen voetjes, geen etiketvak, nergens. */
export function heeftSier(o: Pick<Ontwerp, "modulair">): boolean {
  const m = o.modulair;
  if (!m) return false;
  return m.vulling !== undefined || m.voetjes !== undefined || ergens(m, niveauMetSier);
}

/** SI3: staat er in de ruimte van dit ontwerp (één romp) een etiketvak? */
export const heeftEtiket = (o: Pick<Ontwerp, "modulair">): boolean => !!o.modulair && alleRuimtes(o.modulair).some((x) => Object.values(x.ruimte.inhoud).some((niveaus) => niveaus.some(niveauMetEtiket)));

// ------------------------------------------------------------------ SI1: de vulling

/** SI1: de dikte van de vulling ligt van 1 tot en met 5. */
export const vullingDikteGoed = (d: unknown): d is number => typeof d === "number" && Number.isFinite(d) && d >= VULLING.min - EPS && d <= VULLING.max + EPS;

/**
 * SI1 (V536): de maat van de vulling op een plaat: 5 binnen de rand, en bij een klep 10 vrij van de scharnierrand
 * (`kant`: de scharnierzijde; een dekseltje en het deksel F: geen). Lengte langs x, breedte langs z; `van`: de afstand
 * van de linkerrand en van de achterrand van de plaat tot de vulling. Voorbeeld: de klep 116,5 × 114,5 met het scharnier
 * achter: 106,5 × 99,5.
 */
export function vullingMaat(plaatMaat: { lengte: number; breedte: number }, kant?: Kant): { lengte: number; breedte: number; van: { links: number; achter: number } } {
  const rand = (z: Kant) => (z === kant ? VULLING.scharnier : VULLING.rand);
  return { lengte: r6(plaatMaat.lengte - rand("links") - rand("rechts")), breedte: r6(plaatMaat.breedte - rand("achter") - rand("voor")), van: { links: rand("links"), achter: rand("achter") } };
}

/** SI1: het buitenvel van een gevulde plaat: de plaat + 2 × (de omslag + de vulling). Voorbeeld: 152,5 × 150,5 (zonder vulling 146,5 × 144,5). */
export const vullingVel = (plaatMaat: { lengte: number; breedte: number }, omslag: number, dikte: number): { lengte: number; breedte: number } => ({ lengte: r6(plaatMaat.lengte + 2 * (omslag + dikte)), breedte: r6(plaatMaat.breedte + 2 * (omslag + dikte)) });

/** SI1: de weigering van de vulling op een dek, of undefined als zij kan (`dekVulling` bouwt haar dan). */
export function dekVullingFout(dek: Dek): SierCode | undefined {
  if (dek.vulling === undefined) return undefined;
  // SI1: een vulling op een vast dek, een valse bodem of een schuifdeksel
  if (dek.soort !== "klep" && dek.soort !== "los") return "vullingDek";
  // SI1: een knop houdt niet in de vulling
  if (dek.greep === "knop") return "vullingGreep";
  // SI1: een venster kan niet door de vulling
  if (dek.venster) return "vullingVenster";
  return vullingDikteGoed(dek.vulling) ? undefined : "vullingDikte";
}

// ------------------------------------------------------------------ SI2: de voetjes

/** SI2 (V537): de maat van één voetje: `zijde` (het blokje 10 × 10, of de doorsnee van een gekocht voetje) en `hoogte` (3 lagen van t, of de hoogte van het gekochte voetje). */
export function voetjeMaat(o: Pick<Ontwerp, "modulair" | "instellingen">): { soort: "blokjes" | "gekocht"; zijde: number; hoogte: number } | undefined {
  const v = o.modulair?.voetjes;
  if (!v) return undefined;
  if (v.soort === "gekocht") return { soort: "gekocht", zijde: v.doorsnee ?? VOETJES.gekocht.doorsnee, hoogte: v.hoogte ?? VOETJES.gekocht.hoogte };
  return { soort: "blokjes", zijde: VOETJES.maat, hoogte: r6(VOETJES.lagen * dikten(o as Ontwerp).t) };
}

/**
 * SI2 (V537): de plaatsen van de 4 voetjes op een onderkant van `lengte` × `breedte` (karton): de hoek van elk voetje
 * het dichtst bij de oorsprong, op 10 van elke hoek. Onder 2 × (10 + de zijde) (bij het blokje: 4 × 10): undefined
 * (`voetjesKlein`). Voorbeeld: 204 × 134: (10, 10), (184, 10), (10, 114) en (184, 114).
 */
export function voetjesPlaatsen(lengte: number, breedte: number, zijde: number = VOETJES.maat): [number, number][] | undefined {
  const min = 2 * (VOETJES.hoek + zijde);
  if (lengte < min - EPS || breedte < min - EPS) return undefined;
  const xs = [VOETJES.hoek, r6(lengte - VOETJES.hoek - zijde)];
  const ys = [VOETJES.hoek, r6(breedte - VOETJES.hoek - zijde)];
  return ys.flatMap((y) => xs.map((x) => [x, y] as [number, number]));
}

/** SI2, GV3 (V607): de mal voor de plaats van de voetjes: zo breed als de afstand tot de rand (10), 60 lang. */
export const voetjesMal = (v: Pick<VoetjesPlan, "plaatsen">): { lengte: number; breedte: number } => ({ lengte: VOETJES.mal, breedte: v.plaatsen[0]![0] });

/** SI2: het plan van de voetjes in het resultaat (voor 3D, de stuklijst en, in stap E, de handleiding). */
export interface VoetjesPlan {
  soort: "blokjes" | "gekocht";
  /** Het blokje 10 × 10, of de doorsnee van een gekocht voetje. */
  zijde: number;
  /** De doos staat zoveel hoger (3 × t, of de hoogte van het gekochte voetje). */
  hoogte: number;
  /** De onderkant (karton): de bak (A met de wanden) of de kastplaat K1. */
  onderkant: { lengte: number; breedte: number; blok: string };
  /** De hoek van elk voetje het dichtst bij de oorsprong (linksachter van de onderkant), x langs de lengte. */
  plaatsen: [number, number][];
  blokken: string[];
}

// ------------------------------------------------------------------ SI3: het etiketvak

/** SI3 (V538): het bord van een etiketvak: het venster + rondom de rand. Standaard 70 × 45 (40 + 30; 15 + 30). */
export function etiketBord(e: Pick<Etiketvak, "venster" | "rand"> = {}): { b: number; h: number; venster: { b: number; h: number }; rand: number } {
  const venster = e.venster ?? ETIKET.venster;
  const rand = e.rand ?? ETIKET.rand;
  return { b: r6(venster.b + 2 * rand), h: r6(venster.h + 2 * rand), venster: { b: venster.b, h: venster.h }, rand };
}

/**
 * SI3, V610 (stap E): de omslag van het vel om het bord: 12, maar nooit breder dan de rand. Een bredere omslag valt aan de
 * achterkant over het venster, en dan is het etiket niet te zien.
 */
export const etiketOmslag = (rand: number): number => Math.min(ETIKET.omslag, rand);

/** SI3, FP3: het vel van het bord: bekleed zoals de frontplaat, omslag 12 rondom (V610). Standaard 94 × 69. */
export const etiketVel = (bord: { b: number; h: number }, rand: number = ETIKET.rand): { lengte: number; breedte: number } => ({ lengte: r6(bord.b + 2 * etiketOmslag(rand)), breedte: r6(bord.h + 2 * etiketOmslag(rand)) });

/** SI3: een etiketvak dat gebouwd wordt: op een wand van de doos of op de frontplaat van een lade. */
export interface EtiketPlan {
  /** Het pad van de cel (binnen haar romp). */
  pad: string;
  op: "wand" | "frontplaat";
  kant: Kant;
  bord: { b: number; h: number };
  venster: { b: number; h: number };
  rand: number;
  /** De plaat waarop het bord ligt (de wandplaat of de frontplaat): haar maat, en bij een frontplaat haar gebied op de wand. */
  drager: { lengte: number; hoogte: number; gebied?: Gebied };
  /** Het bord in de assen van de plaat waarop het ligt (x vanaf de linkerrand, van buiten gezien; y vanaf de onderrand). */
  plaats: Gebied;
  /** Het bord in de assen van de wandplaat aan `kant` (bij een wand gelijk aan `plaats`). */
  gebied: Gebied;
  /** De dikte van de frontplaat onder het bord (met haar papier: d + 2p voor de wand); 0 op een wand. */
  onder: number;
}

const raakt = (a: Gebied, b: Gebied, afstand: number): boolean => a.x0 < b.x1 + afstand - EPS && a.x1 > b.x0 - afstand + EPS && a.y0 < b.y1 + afstand - EPS && a.y1 > b.y0 - afstand + EPS;
const binnenRand = (g: Gebied, lengte: number, hoogte: number, afstand: number): boolean => g.x0 >= afstand - EPS && g.x1 <= lengte - afstand + EPS && g.y0 >= afstand - EPS && g.y1 <= hoogte - afstand + EPS;
const getal = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);

/** SI3: het venster is ten minste 10 × 10 en de rand groter dan 0 (`etiketKlein`). */
function etiketMaatGoed(e: Pick<Etiketvak, "venster" | "rand" | "plaats">): boolean {
  const v = e.venster;
  if (v && !(getal(v.b) && getal(v.h) && v.b >= ETIKET.min - EPS && v.h >= ETIKET.min - EPS)) return false;
  if (e.rand !== undefined && !(getal(e.rand) && e.rand > 0)) return false;
  return !e.plaats || (getal(e.plaats.x) && getal(e.plaats.y));
}

/**
 * SI3 (V538): de etiketvakken van één romp (het ontwerp gezien vanuit die romp, RP1): wat gebouwd wordt, en wat niet kan
 * met de code van de weigering. Op een wand: midden op de wandplaat (of een eigen x en y), 2 binnen haar rand, en ten
 * minste 2 van een opening (een lade, een deurtje, een vrij gat, de opening van een schuifdeksel), een frontplaat, een
 * ander etiketvak en de rand van een los deksel (MR28). Op een frontplaat: links van de greep, 2 ervan af, midden in de
 * hoogte (of een eigen x en y), 2 binnen haar rand en 2 van de greep. Voorbeeld: de Lege basisdoos, de voorwand 204 × 72:
 * x 67 tot 137, y 13,5 tot 58,5. `romp`: de naam van de romp (RP1) voor de wanden die alleen bij die romp bedekt zijn (de
 * binnenwand van een zwenkbak, de tabel BASIS); zonder naam: de eerste romp.
 */
export function etiketPlannen(o: Ontwerp, romp?: string): { plannen: EtiketPlan[]; fouten: SierFout[] } {
  const plannen: EtiketPlan[] = [];
  const fouten: SierFout[] = [];
  if (!heeftEtiket(o)) return { plannen, fouten };
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const regel = BASIS[m.basis];
  // SI3: de wanden waar een ander deel voor ligt: die van de basis, en die van deze romp (de binnenwand van een zwenkbak)
  // 27.35, ET3 (0.9.12): een vorm leidt die wanden per romp af; anders de tabel
  const bedekt: readonly Kant[] = vormVanOntwerp(o).etiketBedekt?.(o, romp) ?? [...regel.etiketBedekt, ...((romp !== undefined && regel.etiketBedektRomp?.[romp]) || [])];
  const { t, p } = dikten(o);
  const doos = doosMaten(o);
  const netto = doos.netto;
  const wandMaat = (kant: Kant) => ({ lengte: r6(kant === "voor" || kant === "achter" ? netto.lengte + 2 * p + 2 * t : netto.breedte + 2 * p), hoogte: r6(doos.Hr + p + t) });
  // SI3, MR28: de rand van een los deksel hangt (hd − t) over de wand
  const onderDeksel = losDeksel(m) ? r6(dekselHoogte(o) - t) : 0;
  const cellen = doos.vakken.flatMap((v) => v.niveaus.map((c) => ({ v, c })));
  // wat er al op een wand zit: de openingen en de frontplaten (in de assen van de wandplaat)
  const bezet = (kant: Kant): Gebied[] => {
    const W = wandMaat(kant);
    const uit: Gebied[] = [];
    for (const { c } of cellen) {
      const l = c.lade;
      if (l && !l.bak && l.kant === kant) {
        uit.push(l.gebied ?? { x0: 0, x1: W.lengte, y0: l.opening.z0, y1: l.opening.z1 });
        if (l.frontplaat) uit.push(l.frontplaat.gebied);
      }
      if (c.deur && !c.deur.schot && c.deur.kant === kant) uit.push(c.deur.gebied);
      for (const g of c.gaten ?? []) if (!g.bron.schot && g.bron.kant === kant) uit.push(g.gebied);
      // H27.25, SF2: de opening van een schuifdeksel aan deze kant: van onder de sleuf tot de bovenrand
      const dek = c.bron.dek;
      if (dek?.soort === "schuif" && c.dek && schuifKant(dek, netto) === kant) uit.push({ x0: 0, x1: W.lengte, y0: rondKarton(c.dek.basis + c.dek.top + p + t, "in"), y1: W.hoogte });
    }
    return uit;
  };
  const fout = (code: SierCode, pad: string, waarden: SierFout["waarden"] = {}) => fouten.push({ code, pad, waarden });
  for (const rm of alleRuimteMaten(doos)) {
    for (const v of rm.vakken) {
      for (const c of v.niveaus) {
        // ---- op een wand van het vak
        const e = c.bron.etiketvak;
        if (e) {
          const bord = etiketBord(e);
          const W = wandMaat(e.kant);
          const waarden = { kant: e.kant, lengte: bord.b, hoogte: bord.h };
          if (!etiketMaatGoed(e)) fout("etiketKlein", c.pad, { min: ETIKET.min });
          // SI3: een wand van het vak die een buitenwand van de doos is (niet in een losse bak, een lade of een eigen ruimte)
          else if (rm.pad !== "" || !buitenwanden(v, netto).some((w) => w.kant === e.kant)) fout("etiketPast", c.pad, waarden);
          // SI3: een voorklep, een kastplaat of een arm ligt voor deze wand (de tabel BASIS)
          else if (bedekt.includes(e.kant)) fout("etiketBedekt", c.pad, { kant: e.kant });
          else {
            const x = e.plaats?.x ?? (W.lengte - bord.b) / 2;
            const y = e.plaats?.y ?? (W.hoogte - bord.h) / 2;
            const g: Gebied = { x0: r6(x), x1: r6(x + bord.b), y0: r6(y), y1: r6(y + bord.h) };
            const vrij = binnenRand(g, W.lengte, W.hoogte, ETIKET.afstand) && (!onderDeksel || g.y1 <= W.hoogte - onderDeksel - ETIKET.afstand + EPS);
            const anderen = [...bezet(e.kant), ...plannen.filter((x) => x.op === "wand" && x.kant === e.kant).map((x) => x.gebied)];
            if (!vrij || anderen.some((a) => raakt(g, a, ETIKET.afstand))) fout("etiketPast", c.pad, waarden);
            else plannen.push({ pad: c.pad, op: "wand", kant: e.kant, bord: { b: bord.b, h: bord.h }, venster: bord.venster, rand: bord.rand, drager: W, plaats: g, gebied: g, onder: 0 });
          }
        }
        // ---- op de frontplaat van een lade
        const lade = ladeIn(c.bron);
        const el = lade?.etiketvak;
        if (lade && el) {
          const fp = c.lade?.frontplaat;
          // SI3: het front zonder frontplaat ligt in de opening: het bord van 1,4 zou klemmen
          if (!fp || !c.lade) fout("etiketFront", c.pad, { dikte: r6(ETIKET.bord + 2 * p) });
          else if (!etiketMaatGoed(el)) fout("etiketKlein", c.pad, { min: ETIKET.min });
          else {
            const bord = etiketBord(el);
            const F = { lengte: r6(fp.gebied.x1 - fp.gebied.x0), hoogte: r6(fp.gebied.y1 - fp.gebied.y0) };
            // GP1, GP4, LT1: de greep staat midden op de frontplaat: het lusje (een strook over de hoogte) of de knop
            const greep = lade.greep ?? "lusje";
            const gb = greep === "knop" ? knopMaat(lade.knop).doorsnee : greep === "lusje" ? (c.lade.maten.lusje?.breedte ?? 0) : 0;
            const greepVlak: Gebied | undefined = gb > 0 ? { x0: (F.lengte - gb) / 2, x1: (F.lengte + gb) / 2, y0: greep === "knop" ? (F.hoogte - gb) / 2 : 0, y1: greep === "knop" ? (F.hoogte + gb) / 2 : F.hoogte } : undefined;
            // SI3: links van de greep, 2 ervan af; midden in de hoogte
            const x = el.plaats?.x ?? (F.lengte - gb) / 2 - ETIKET.afstand - bord.b;
            const y = el.plaats?.y ?? (F.hoogte - bord.h) / 2;
            const g: Gebied = { x0: r6(x), x1: r6(x + bord.b), y0: r6(y), y1: r6(y + bord.h) };
            const waarden = { kant: c.lade.kant, lengte: bord.b, hoogte: bord.h };
            if (!binnenRand(g, F.lengte, F.hoogte, ETIKET.afstand) || (greepVlak && raakt(g, greepVlak, ETIKET.afstand))) fout("etiketPast", c.pad, waarden);
            else
              plannen.push({
                pad: c.pad,
                op: "frontplaat",
                kant: c.lade.kant,
                bord: { b: bord.b, h: bord.h },
                venster: bord.venster,
                rand: bord.rand,
                drager: { ...F, gebied: fp.gebied },
                plaats: g,
                gebied: { x0: r6(fp.gebied.x0 + g.x0), x1: r6(fp.gebied.x0 + g.x1), y0: r6(fp.gebied.y0 + g.y0), y1: r6(fp.gebied.y0 + g.y1) },
                onder: r6(fp.dikte + 2 * p),
              });
          }
        }
      }
    }
  }
  return { plannen, fouten };
}

/** SI3, LO1: wat een etiketvak op de frontplaat van een lade voor die frontplaat uitsteekt: het beklede bord, 1 + 2p = 1,4. */
export const etiketUitsteek = (p: number): number => r6(ETIKET.bord + 2 * p);

/** SI3: het plan van de etiketvakken in het resultaat: per soort bord de code, de maat en de exemplaren. */
export interface EtiketSoort {
  id: string;
  code: string;
  bord: { b: number; h: number; dikte: number };
  venster: { b: number; h: number };
  rand: number;
  vel: { lengte: number; breedte: number };
  exemplaren: (Pick<EtiketPlan, "pad" | "op" | "kant" | "plaats" | "gebied"> & { blok: string; volgt: string })[];
}

/**
 * SI3 (V538): de etiketvakken van één romp in haar resultaat (in haar eigen assen; een romp van de ladetoren of een
 * zwenkbak gaat daarna met al haar blokken naar haar plaats). Het bord (karton, 1 dik) ligt op het papier van de wand of
 * van de frontplaat en hoort bij die plaat (`volgt`: het schuift met de lade mee); in de stuklijst EV met het venster als
 * gat; een eigen vel (de plaat + 2 × 12, het papier in het venster omgeslagen, zoals de frontplaat van 27.29). Zonder
 * etiketvak: hetzelfde resultaat (G22).
 */
export function metEtiketvakken(o: Ontwerp, r: TemplateResultaat, romp?: string): TemplateResultaat {
  if (!heeftEtiket(o)) return r;
  const { plannen } = etiketPlannen(o, romp);
  const A = r.blokken.find((b) => b.id === "A");
  if (!plannen.length || !A) return r;
  const { t, p } = dikten(o);
  // LO1, V623: in een romp van de ladetoren loopt A bij lades over de hele voorkant door tot de voorrand (`door`); anders
  // ligt de voorrand t voor A
  const voorrand = r6(A.max[2] + (r.bekleding.some((v) => v.id === "bak.buiten" && v.openingen?.some((x) => x.door)) ? 0 : t));
  const soorten: EtiketSoort[] = [];
  const blokken: Blok3D[] = [];
  const letter = (i: number) => String.fromCharCode(97 + (i % 26)) + (i >= 26 ? String(Math.floor(i / 26)) : "");
  for (const e of plannen) {
    let soort = soorten.find((s) => s.bord.b === e.bord.b && s.bord.h === e.bord.h && s.venster.b === e.venster.b && s.venster.h === e.venster.h);
    if (!soort) {
      const k = soorten.length + 1;
      soort = { id: `etiketvak${k}`, code: `${ETIKET_CODE}${k}`, bord: { ...e.bord, dikte: ETIKET.bord }, venster: e.venster, rand: e.rand, vel: etiketVel(e.bord, e.rand), exemplaren: [] };
      soorten.push(soort);
    }
    // de assen van de wandplaat (MD15): x vanaf de linkerrand van buiten gezien, y vanaf de onderrand; de wand staat om A
    const g = e.gebied;
    const langsX = e.kant === "voor" || e.kant === "achter";
    const [u0, u1] =
      e.kant === "voor" ? [A.min[0] - t + g.x0, A.min[0] - t + g.x1] : e.kant === "achter" ? [A.max[0] + t - g.x1, A.max[0] + t - g.x0] : e.kant === "links" ? [A.min[2] + g.x0, A.min[2] + g.x1] : [A.max[2] - g.x1, A.max[2] - g.x0];
    // het bord ligt op het papier van de wand (p), of op dat van de frontplaat (d + 2p)
    const naar = e.kant === "voor" || e.kant === "rechts" ? 1 : -1;
    const vlakBuiten = e.kant === "voor" ? voorrand : e.kant === "achter" ? A.min[2] - t : e.kant === "rechts" ? A.max[0] + t : A.min[0] - t;
    const d0 = vlakBuiten + naar * (e.op === "frontplaat" ? e.onder : p);
    const d1 = d0 + naar * ETIKET.bord;
    const min: Vec3 = langsX ? [u0, A.min[1] + g.y0, Math.min(d0, d1)] : [Math.min(d0, d1), A.min[1] + g.y0, u0];
    const max: Vec3 = langsX ? [u1, A.min[1] + g.y1, Math.max(d0, d1)] : [Math.max(d0, d1), A.min[1] + g.y1, u1];
    const id = `${soort.code}${letter(soort.exemplaren.length)}`;
    // de plaat waar het bord op ligt: de frontplaat van de lade, of het stuk van de wand achter zijn midden
    const midden = [0, 1, 2].map((i) => (min[i]! + max[i]!) / 2);
    const assen = langsX ? [0, 1] : [1, 2];
    const achter = (b: Blok3D) => assen.every((i) => b.min[i]! - 1e-6 <= midden[i]! && midden[i]! <= b.max[i]! + 1e-6);
    const wandId = WAND[e.kant];
    const stukken = r.blokken.filter((b) => b.id === wandId || b.stuk === wandId || b.id.startsWith(`${wandId}.`));
    const frontplaat = e.op === "frontplaat" ? (r.modulair?.lades ?? []).flatMap((l) => l.exemplaren).find((x) => x.pad === e.pad)?.frontplaat : undefined;
    const volgt = frontplaat ?? (stukken.find(achter) ?? stukken[0] ?? A).id;
    // SI3 (stap D, V581): het venster van het bord, voor 3D (`venster`): de rand rondom
    blokken.push({ ...blokTussen(id, soort.code, GROEP_ETIKET, min.map(r6) as Vec3, max.map(r6) as Vec3), volgt, venster: { rand: e.rand } });
    soort.exemplaren.push({ pad: e.pad, op: e.op, kant: e.kant, plaats: e.plaats, gebied: e.gebied, blok: id, volgt });
  }
  // SI3: het bord in de stuklijst (1 dik), met het venster als gat (x vanaf de linkerrand, y vanaf de onderrand)
  const karton: Plaat[] = soorten.map((s) => ({ ...plaat(s.code, s.bord.b, s.bord.h, "in", s.exemplaren.length), dikte: ETIKET.bord, gaten: [{ x: s.rand, y: s.rand, l: s.venster.b, b: s.venster.h }] }));
  // SI3, FP3: apart bekleed, omslag 12 rondom, het papier in het venster omgeslagen (om de dikte van het bord)
  const bekleding: Bekledingsvlak[] = soorten.map((s) =>
    vlak(`${s.id}.buiten`, "buiten", "vrij-plaat", { Lo: s.bord.b, Wo: ETIKET.bord, Ho: s.bord.h }, s.exemplaren.map((x) => ({ id: x.blok, zijde: "buiten" as const })), "plaatBekleden", {
      randen: { boven: "omslag", onder: "omslag" },
      extra: { t: ETIKET.bord, plaat: { lengte: s.bord.b, breedte: s.bord.h, omslag: etiketOmslag(s.rand), gat: { x: s.rand, y: s.rand, l: s.venster.b, b: s.venster.h, diepte: ETIKET.bord },
        // H27.31, SI3, V606 (stap E): n gelijke borden: n gelijke vellen, elk met zijn eigen bord (zoals de armen, V602)
        ...(s.exemplaren.length > 1 ? { aantal: s.exemplaren.length, doel: s.exemplaren.map((x) => [x.blok]) } : {}),
      } },
    }),
  );
  // SI3, LA10: het bord op een frontplaat schuift met de lade mee (de beweging en de vrije baan, INV5 en KB5)
  const mee = new Map(soorten.flatMap((s) => s.exemplaren.filter((x) => x.op === "frontplaat").map((x) => [x.volgt, x.blok] as const)));
  const lades = r.lades?.map((l) => {
    const erbij = l.blokken.flatMap((id) => (mee.has(id) ? [mee.get(id)!] : []));
    return erbij.length ? { ...l, blokken: [...l.blokken, ...erbij] } : l;
  });
  return { ...r, ...(lades ? { lades } : {}), karton: [...r.karton, ...karton], blokken: [...r.blokken, ...blokken], bekleding: [...r.bekleding, ...bekleding], modulair: { ...(r.modulair ?? { bakken: [], steunen: [], cellen: [] }), etiketvakken: soorten } };
}

/** SI3 (0.9.7, stap D; V836, O-096-20): het etiketvak van een blok (het bord), om het in 3D te slepen: de cel, de kant en de plaats van nu. */
export interface EtiketGreep {
  pad: string;
  op: "wand" | "frontplaat";
  kant: Kant;
  plaats: { x: number; y: number };
}

/** SI3 (V836): het etiketvak waar dit blok het bord van is (één romp), of null. */
export function etiketGreep(r: Pick<TemplateResultaat, "modulair">, blok: string): EtiketGreep | null {
  const e = (r.modulair?.etiketvakken ?? []).flatMap((s) => s.exemplaren).find((x) => x.blok === blok);
  return e ? { pad: e.pad, op: e.op, kant: e.kant, plaats: { x: e.plaats.x0, y: e.plaats.y0 } } : null;
}

/**
 * SI3 (V836): de plaats van het bord na slepen over `d` (in de assen van zijn romp); stap 1 mm, fijn 0,1 mm (zoals het
 * venster en de magneet, MG12). x telt vanaf de linkerrand van buiten gezien, y vanaf de onderrand. De kern toetst de
 * plaats daarna met `pasToe` (`etiketPast`: 2 binnen de rand en 2 van een opening of de greep).
 */
export function sleepEtiket(g: Pick<EtiketGreep, "kant" | "plaats">, d: Vec3, fijn: boolean): { x: number; y: number } {
  const per = fijn ? 10 : 1;
  const op = (w: number) => Math.round(w * per) / per;
  const langs = g.kant === "voor" ? d[0] : g.kant === "achter" ? -d[0] : g.kant === "links" ? d[2] : -d[2];
  return { x: r6(g.plaats.x + op(langs)), y: r6(g.plaats.y + op(d[1])) };
}

// ------------------------------------------------------------------ de weigeringen van het hele ontwerp

/**
 * SI1–SI3: wat in dit ontwerp niet kan (alle rompen, RP1), uit het ontwerp alleen. Het gereedschap weigert een nieuwe
 * fout (MR22: wat al in het ontwerp zat, houdt niets tegen); uit een bestand, na een maat of na het wisselen van de basis
 * meldt het bouwen haar (`sier-<code>`) en wordt die keuze niet gebouwd. `voetjesKlein` hangt van de onderkant af (de
 * kastplaat K1 komt uit de template) en komt uit het bouwen (`metSier`). Zonder sierkeuze: een lege lijst.
 */
export function sierFouten(o: Ontwerp): SierFout[] {
  if (!heeftSier(o)) return [];
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const uit: SierFout[] = [];
  // SI1: het deksel van de basis bak (los, aan); K3 van de basis scharnier en magneet wordt in deze ronde niet gevuld (V536)
  if (m.vulling !== undefined) {
    if (!losDeksel(m)) uit.push({ code: "vullingDek", pad: "", waarden: {} });
    else if (!vullingDikteGoed(m.vulling)) uit.push({ code: "vullingDikte", pad: "", waarden: { dikte: String(m.vulling), min: VULLING.min, max: VULLING.max } });
  }
  // SI2: niet onder een basis waar helften of rompen over de tafel draaien (de tabel BASIS)
  if (m.voetjes) {
    const v = m.voetjes;
    if (!BASIS[m.basis].voetjes) uit.push({ code: "voetjesBasis", pad: "", waarden: {} });
    // SI2 (herstel na de controle): blokjes of gekocht; een andere soort is geen voetje (het bestand leest haar ook niet)
    else if (v.soort !== "blokjes" && v.soort !== "gekocht") uit.push({ code: "voetjesMaat", pad: "", waarden: { doorsnee: "", hoogte: "" } });
    else if (v.soort === "gekocht" && [v.doorsnee, v.hoogte].some((x) => x !== undefined && !(getal(x) && x > 0))) uit.push({ code: "voetjesMaat", pad: "", waarden: { doorsnee: String(v.doorsnee ?? ""), hoogte: String(v.hoogte ?? "") } });
  }
  for (const romp of alleRompen(o)) {
    const mr = romp.ontwerp.modulair ?? STANDAARD_MODULAIR;
    for (const x of alleRuimtes(mr)) {
      for (const [sleutel, niveaus] of Object.entries(x.ruimte.inhoud)) {
        niveaus.forEach((n, i) => {
          if (!n.dek) return;
          const code = dekVullingFout(n.dek);
          const pad = `${romp.voor}${x.pad === "" ? "" : `${x.pad}/`}${sleutel}.${i}`;
          if (code) uit.push({ code, pad, waarden: code === "vullingDikte" ? { dikte: String(n.dek.vulling), min: VULLING.min, max: VULLING.max } : {} });
        });
      }
    }
    for (const f of etiketPlannen(romp.ontwerp, romp.romp).fouten) uit.push({ ...f, pad: `${romp.voor}${f.pad}` });
  }
  return uit;
}

// ------------------------------------------------------------------ de doos: het deksel F en de voetjes

/**
 * SI1, SI2 (V536, V537): de sierkeuzes van de doos zelf, na het bouwen van alle rompen: de vulling op het deksel F van
 * de basis bak (het blok, de regel onder Hulpmiddelen, het kruisvel waarvan de vouwlijnen de dikte van de vulling
 * opschuiven, en de doos zoveel hoger) en de 4 voetjes onder de doos (de blokjes VJ of de gekochte voetjes; de doos
 * staat erop: de buitenmaat is zoveel hoger). En de meldingen van wat niet kan (`sier-<code>`; uit een bestand, na een
 * maat of na het wisselen van de basis). Een ontwerp zonder sierkeuze: hetzelfde resultaat, hetzelfde object (G22).
 */
export function metSier(o: Ontwerp, r: TemplateResultaat, voegHulpmiddel: (lijst: Hulpmiddel[], h: Hulpmiddel) => void): TemplateResultaat {
  if (!heeftSier(o)) return r;
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const fouten = sierFouten(o);
  const meldingen: TemplateMelding[] = fouten.map((f) => ({ code: `sier-${f.code}`, waarden: { ...f.waarden, pad: f.pad } }));
  const mag = (code: SierCode) => !fouten.some((f) => f.pad === "" && f.code === code);
  let uit: TemplateResultaat = r;
  const hulpmiddelen = (r.hulpmiddelen ?? []).map((h) => ({ ...h }));
  const blokken: Blok3D[] = [];
  let hoger = 0;
  let plan: Partial<Pick<NonNullable<TemplateResultaat["modulair"]>, "voetjes" | "dekselVulling">> = {};
  // ---- SI1: het gevulde deksel F
  const F = r.blokken.find((b) => b.code === "F" && b.groep === "deksel");
  if (m.vulling !== undefined && F && mag("vullingDek") && mag("vullingDikte")) {
    const d = m.vulling;
    const maat = vullingMaat({ lengte: F.max[0] - F.min[0], breedte: F.max[2] - F.min[2] });
    blokken.push({ ...blokTussen(`vulling.${F.id}`, VULLING_CODE, GROEP_VULLING, [F.min[0] + maat.van.links, F.max[1], F.min[2] + maat.van.achter], [F.min[0] + maat.van.links + maat.lengte, F.max[1] + d, F.min[2] + maat.van.achter + maat.breedte]), materiaal: "papier", volgt: F.id });
    voegHulpmiddel(hulpmiddelen, { code: VULLING_CODE, lengte: maat.lengte, breedte: maat.breedte, dikte: d, aantal: 1 });
    // SI1: de vouwlijnen van het kruisvel schuiven de dikte van de vulling op: het vel loopt over de vulling (de wand telt d hoger)
    uit = { ...uit, bekleding: uit.bekleding.map((v) => (v.id === "deksel.buiten" ? { ...v, maat: { ...v.maat, Ho: r6(v.maat.Ho + d) }, extra: { ...(v.extra ?? {}), vulling: d } } : v)) };
    hoger += d;
    plan = { ...plan, dekselVulling: { dikte: d, lengte: maat.lengte, breedte: maat.breedte, blok: `vulling.${F.id}` } };
  }
  // ---- SI2: de voetjes
  const voet = voetjeMaat(o);
  let karton = uit.karton;
  if (voet && mag("voetjesBasis") && mag("voetjesMaat")) {
    const { t } = dikten(o);
    // SI2: de onderkant: de kastplaat K1 (scharnier, magneet), anders de bak: de bodem A met de wanden eromheen
    const K1 = BASIS[m.basis].kast ? r.blokken.find((b) => b.id === "K1") : undefined;
    const A = r.blokken.find((b) => b.id === "A");
    // 27.35, OB8 (0.9.12): staat er een romp onder de doos, dan staan de voetjes onder die romp
    const onder = vormVan(r).grondplaat?.(r) ?? (K1 ? { blok: K1, min: [K1.min[0], K1.min[2]], max: [K1.max[0], K1.max[2]] } : A ? { blok: A, min: [A.min[0] - t, A.min[2] - t], max: [A.max[0] + t, A.max[2] + t] } : undefined);
    if (onder) {
      const lengte = r6(onder.max[0]! - onder.min[0]!);
      const breedte = r6(onder.max[1]! - onder.min[1]!);
      const plaatsen = voetjesPlaatsen(lengte, breedte, voet.zijde);
      if (!plaatsen) meldingen.push({ code: "sier-voetjesKlein", waarden: { lengte, breedte, min: 2 * (VOETJES.hoek + voet.zijde), pad: "" } });
      else {
        const y = onder.blok.min[1];
        const ids: string[] = [];
        plaatsen.forEach(([x, z], i) => {
          const x0 = onder.min[0]! + x;
          const z0 = onder.min[1]! + z;
          if (voet.soort === "blokjes") {
            // SI2: 3 lagen van t op elkaar, 10 × 10
            for (let k = 0; k < VOETJES.lagen; k++) {
              const id = `${VOETJE_CODE}${i + 1}${String.fromCharCode(97 + k)}`;
              blokken.push({ ...blokTussen(id, VOETJE_CODE, GROEP_VOETJE, [x0, r6(y - (k + 1) * t), z0], [x0 + voet.zijde, r6(y - k * t), z0 + voet.zijde]), volgt: onder.blok.id });
              ids.push(id);
            }
          } else {
            // SI2: een gekocht voetje: een schijf (een hulpmiddel, geen karton)
            const straal = voet.zijde / 2;
            const punten = Array.from({ length: 24 }, (_, k) => [r6(x0 + straal + straal * Math.cos((k * Math.PI) / 12)), r6(z0 + straal + straal * Math.sin((k * Math.PI) / 12))] as [number, number]);
            const id = `${VOETJE_HULPMIDDEL}${i + 1}`;
            blokken.push({ id, code: VOETJE_HULPMIDDEL, groep: GROEP_VOETJE, materiaal: "papier", min: [x0, r6(y - voet.hoogte), z0], max: [x0 + voet.zijde, y, z0 + voet.zijde], prisma: { as: 1, punten }, volgt: onder.blok.id });
            ids.push(id);
          }
        });
        if (voet.soort === "blokjes") karton = [...karton, plaat(VOETJE_CODE, voet.zijde, voet.zijde, "in", plaatsen.length * VOETJES.lagen)];
        else voegHulpmiddel(hulpmiddelen, { code: VOETJE_HULPMIDDEL, lengte: voet.zijde, breedte: voet.zijde, dikte: voet.hoogte, vorm: "schijf", aantal: plaatsen.length });
        // SI2, GV3, V619: de mal staat ook in de stuklijst, zoals die van een ladeplank
        voegHulpmiddel(hulpmiddelen, { code: "mal", ...voetjesMal({ plaatsen }), aantal: 1 });
        // SI2: de doos staat op de voetjes: de buitenmaat is zoveel hoger
        hoger += voet.hoogte;
        plan = { ...plan, voetjes: { soort: voet.soort, zijde: voet.zijde, hoogte: voet.hoogte, onderkant: { lengte, breedte, blok: onder.blok.id }, plaatsen, blokken: ids } };
      }
    }
  }
  const gebouwd = blokken.length > 0;
  return {
    ...uit,
    ...(gebouwd ? { karton, blokken: [...uit.blokken, ...blokken], buitenmaat: { ...uit.buitenmaat, hoogte: r6(uit.buitenmaat.hoogte + hoger) } } : {}),
    ...(gebouwd && hulpmiddelen.length ? { hulpmiddelen } : {}),
    ...(gebouwd ? { modulair: { ...(uit.modulair ?? { bakken: [], steunen: [], cellen: [] }), ...plan } } : {}),
    meldingen: meldingen.length ? [...uit.meldingen, ...meldingen] : uit.meldingen,
  };
}
