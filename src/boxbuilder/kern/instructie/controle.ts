// H25.10 (plan 0.8, BC1–BC15, N45; plan 0.8.1, N48: BC2b, BC3x, BC17–BC29): de beeldcontrole. Alle tests lopen op het beeldmodel (data), niet op pixels.
// Elke controle geeft een lijst fouten (tekst); leeg = goed. De export stopt bij een fout (N45). Geen DOM.
import { vanLaag } from "../modulair/romp-los";
import { overElkaar, paneelVanPijl } from "./pijlnummers";
import { VOUWSOORT } from "../bekleding/vouwreeks";
import type { Bekledingsvlak } from "../bekleding/vlakken";
import { handleidingBlokken, type HStap } from "../handleiding";
import { naPlakken, onderdelenVan, type Onderdeel, type Samenvoeging } from "../onderdelen";
import { hoekenVan, matPunt, omhulling, schuifMat, transformeer, type Blok3D, type Vec3 } from "../ruimte";
import { standVan } from "../stand";
import type { TemplateResultaat } from "../templates";
import { KIJK_MAT, projecteer } from "../zicht";
import { afstandTotVeelhoek, LOEP_DEEL, maatOpPapier, tekenGebied, VUL_MIN } from "./camera";
import { gebruiktInBeelden, isProefZin, legendaInhoud, TOON_KORT, vouwkartonMateriaal, type Beeld, type BeeldMaat, type Beeldmodel, type StapBeelden, type Tekst } from "./handeling";
import { HERZIEN } from "../herzien";
import { deltaE, KLEUR } from "./kleur";
import { eindRichting } from "./vouw";
import { doorsnedeOppervlak, doos, kruisMetInkeping, lichaam, overlapMetDozen, overlapVolume } from "./geometrie";
import { dot, inCamera, orakel, orakelStukken, veelhoekenVan, eigenKarton, teZien, vlakkenEenKeer, zichtbaarKarton, doelZicht, type Stuk, type Veelhoek } from "./raster";
import { gedekteVlakken, maatVan, vlakOnderPaneel, type Staat } from "./werkstuk";

export type BcCode = "BC1" | "BC2" | "BC3" | "BC4" | "BC5" | "BC6" | "BC7" | "BC8" | "BC9" | "BC10" | "BC11" | "BC12" | "BC13" | "BC14" | "BC15";
export const BC: readonly BcCode[] = ["BC1", "BC2", "BC3", "BC4", "BC5", "BC6", "BC7", "BC8", "BC9", "BC10", "BC11", "BC12", "BC13", "BC14", "BC15"];

export interface ControleContext {
  r: TemplateResultaat;
  stappen: HStap[];
  /** WS1: staat[k] = na stap k. */
  staat: Staat[];
  vlakken: Bekledingsvlak[];
  /** TS: de tekst van een zin of kop (i18n). */
  tekst: (t: Tekst) => string;
  /** HS7, V128 (bouwplan 0.8.7): de tekst in het Engels, voor BC22. */
  tekstEn?: (t: Tekst) => string;
  /** BC12, V870 (0.9.7, stap E): de Nederlandse zin, als `tekst` een andere taal geeft. */
  tekstNl?: (t: Tekst) => string;
  /** BR3, BC14: de vlaktypen met een recept. */
  recepten: ReadonlySet<string>;
  /** TS4: alle sleutels uit nl.json. */
  sleutels?: ReadonlySet<string>;
  /** De papierkleuren van het palet (BC13). */
  papierKleuren: string[];
}

const fmt = (b: Beeld) => `beeld ${b.id}`;
const isStrook = (b: Blok3D) => b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen" || b.groep === "linnenstrook";

// ------------------------------------------------------------------ BC1

/** BC1, KH1: elk beeld van boven. */
export function bc1(m: Beeldmodel): string[] {
  return alleBeelden(m).filter((b) => !b.camera.startsWith("boven")).map((b) => `${fmt(b)}: camera ${b.camera}`);
}

// ------------------------------------------------------------------ BC2

/** De veelhoeken van het actiedeel en het doelvlak van een beeld. */
function doelVan(b: Beeld): (v: Veelhoek) => boolean {
  const doel = new Set((b.doel ?? []).map((d) => `${d.blok}#${d.index}`));
  // (O7: een eerder geplakt paneel op het doelvlak hoort bij dat vlak)
  return (v) => v.actie === true || doel.has(v.id) || (v.vastOp !== undefined && doel.has(v.vastOp));
}

/** BC2, KH4: het actiedeel en het doelvlak zijn ≥ 60 % zichtbaar (met geest), of een tweede beeld haalt 60 %. */
export function bc2(m: Beeldmodel, grens = 0.6): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    const zicht = s.beelden.map((b) => (heeftDoel(b) ? doelZicht(b, doelVan(b), false) : 1));
    s.beelden.forEach((b, i) => {
      if (zicht[i]! >= grens) return;
      // KH4: een beeld "van achter" met dezelfde handeling (het volgende beeld)
      const ander = s.beelden.findIndex((x, j) => j !== i && x.vanAchter && x.soort === b.soort && zicht[j]! >= grens);
      if (ander < 0) uit.push(`${fmt(b)}: ${Math.round(zicht[i]! * 100)} % zichtbaar`);
    });
  }
  return uit;
}

function heeftDoel(b: Beeld): boolean {
  return b.delen.some((d) => d.rol === "actie") || b.papier.some((p) => p.actie) || (b.doel?.length ?? 0) > 0;
}

// ------------------------------------------------------------------ BC3

/** De diepte van een punt in een blok (> 0 = binnen). */
function diepteIn(p: Vec3, l: { n: Vec3; c: number }[]): number {
  return -Math.max(...l.map((v) => dot(v.n, p) - v.c));
}

/** BC3, BR5: geen overlap van vaste delen (< 0,01 mm³); papier niet meer dan 0,05 mm in karton. */
export function bc3(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    const karton = b.delen.filter((d) => d.blok.materiaal === "karton" && !isStrook(d.blok)).map((d) => d.blok);
    const dozen = karton.map(doos);
    for (let i = 0; i < karton.length; i++) {
      for (let j = i + 1; j < karton.length; j++) {
        if ([0, 1, 2].some((k) => dozen[i]!.max[k]! <= dozen[j]!.min[k]! + 1e-9 || dozen[j]!.max[k]! <= dozen[i]!.min[k]! + 1e-9)) continue;
        // BC3b: twee schotten in een kruis met inkepingen (halfhoutse verbinding) grijpen in elkaar: geen fout
        if (kruisMetInkeping(karton[i]!, karton[j]!)) continue;
        const v = overlapVolume(karton[i]!, karton[j]!);
        if (v >= 0.01) uit.push(`${fmt(b)}: ${karton[i]!.id} en ${karton[j]!.id} overlappen ${Math.round(v)} mm³`);
      }
    }
    const lichamen = karton.map((k) => ({ k, l: lichaam(k), d: doos(k) }));
    for (const p of b.papier) {
      if (p.punten.length < 3) continue;
      const c = midden(p.punten);
      const proef = [...p.punten.map((q) => [q[0] + (c[0] - q[0]) * 0.02, q[1] + (c[1] - q[1]) * 0.02, q[2] + (c[2] - q[2]) * 0.02] as Vec3), c];
      let erger: string | undefined;
      for (const { k, l, d } of lichamen) {
        for (const q of proef) {
          if ([0, 1, 2].some((i) => q[i]! < d.min[i]! || q[i]! > d.max[i]!)) continue;
          if (diepteIn(q, l) > 0.05) {
            erger = k.id;
            break;
          }
        }
        if (erger) break;
      }
      if (erger) uit.push(`${fmt(b)}: papier ${p.id} in karton ${erger}`);
    }
  }
  return uit;
}

// ------------------------------------------------------------------ BC4, BC5

/** BC4, HM2: eind − begin = richting × afstand; het actiedeel botst nergens in zijn baan. */
export function bc4(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    const w = b.beweging;
    if (!w) continue;
    const d: Vec3 = [w.eind[0] - w.begin[0], w.eind[1] - w.begin[1], w.eind[2] - w.begin[2]];
    const fout = Math.hypot(d[0] - w.richting[0] * w.afstand, d[1] - w.richting[1] * w.afstand, d[2] - w.richting[2] * w.afstand);
    if (fout > 0.05) uit.push(`${fmt(b)}: beweging klopt niet (${fout.toFixed(2)} mm)`);
    if (botsingInBaan(b)) uit.push(`${fmt(b)}: geen vrije baan (${botsingInBaan(b)})`);
  }
  return uit;
}

/** HM2: veeg het actiedeel van zijn plaats in het beeld (begin) naar het eind; de eerste botsing, of undefined. */
export function botsingInBaan(b: Beeld): string | undefined {
  const w = b.beweging;
  if (!w) return undefined;
  const ids = new Set(w.actie);
  const actie = b.delen.filter((d) => ids.has(d.blok.id) && d.blok.materiaal === "karton" && !isStrook(d.blok)).map((d) => d.blok);
  const rest = b.delen.filter((d) => !ids.has(d.blok.id) && d.blok.materiaal === "karton" && !isStrook(d.blok)).map((d) => d.blok);
  if (actie.length === 0) return undefined;
  // de plaats van het actiedeel in het beeld: begin of eind (een beeld "op zijn plaats" toont het eind)
  const h = omhulling(actie);
  const c: Vec3 = [0, 1, 2].map((i) => (h.min[i]! + h.max[i]!) / 2) as Vec3;
  const afBegin = Math.hypot(c[0] - w.begin[0], c[1] - w.begin[1], c[2] - w.begin[2]);
  const start = afBegin < 0.5 ? 0 : -w.afstand;
  const n = Math.max(2, Math.ceil(w.afstand));
  // BC3b, RC1b: een schot dat in de eindstand met een ander schot een kruis met inkepingen vormt, schuift door de
  // inkeping: dat paar is geen botsing
  const fe = start + w.afstand;
  const eind = schuifMat([w.richting[0] * fe, w.richting[1] * fe, w.richting[2] * fe]);
  // SD14 c (bouwplan 0.8.8): het kruis met inkepingen hangt niet van de stap af: één keer per paar (wanneer nodig);
  // de dozen van de rest één keer. Dezelfde volgorde, dezelfde uitkomst (G15).
  const ink = actie.map(() => new Array<boolean | undefined>(rest.length));
  const inkeping = (ai: number, ri: number) => (ink[ai]![ri] ??= kruisMetInkeping(transformeer(actie[ai]!, eind), rest[ri]!));
  const dr = rest.map(doos);
  for (let i = 0; i <= n; i++) {
    const f = start + (w.afstand * i) / n;
    const t = schuifMat([w.richting[0] * f, w.richting[1] * f, w.richting[2] * f]);
    for (let ai = 0; ai < actie.length; ai++) {
      const a = actie[ai]!;
      const at = transformeer(a, t);
      const da = doos(at);
      for (let ri = 0; ri < rest.length; ri++) if (!inkeping(ai, ri) && overlapMetDozen(at, rest[ri]!, da, dr[ri]!) >= 0.01) return `${a.id} raakt ${rest[ri]!.id}`;
    }
  }
  return undefined;
}

/** BC5: elke rechte pijl van een beweging loopt van begin naar eind (hoek < 5°). */
export function bc5(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    const w = b.beweging;
    if (!w) continue;
    for (const p of b.pijlen.filter((x) => x.soort === "recht")) {
      const d: Vec3 = [p.naar[0] - p.van[0], p.naar[1] - p.van[1], p.naar[2] - p.van[2]];
      const l = Math.hypot(...d);
      if (l < 1e-6) continue;
      const cos = dot(d, w.richting) / l;
      const hoek = (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
      if (hoek >= 5) uit.push(`${fmt(b)}: pijl ${Math.round(hoek)}° naast de beweging`);
    }
  }
  return uit;
}

// ------------------------------------------------------------------ BC6, BC7

/** BC6, SH1a (STOP 1): één schaal per stap (alle beelden van een stap op dezelfde schaal). */
export function bc6(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    // SH1b: een beeld met een eigen schaal telt niet mee
    const set = new Set(s.beelden.filter((b) => b.schaal !== undefined && !b.fout && !b.eigenSchaal).map((b) => Math.round(b.schaal! * 1e4) / 1e4));
    if (set.size > 1) uit.push(`stap ${s.nummer}: ${set.size} schalen (${[...set].map((x) => x.toFixed(3)).join(", ")})`);
  }
  return uit;
}

/** De korte zijde (mm op papier) van het actiedeel in een beeld, of undefined zonder actiedeel. */
export function korteZijdeActie(b: Beeld): number | undefined {
  const vh = veelhoekenVan(b).filter((v) => v.actie).map((v) => inCamera(v, b.camera));
  if (vh.length === 0 || b.schaal === undefined) return undefined;
  const pts = vh.flatMap((v) => v.punten.map(projecteer));
  const w = Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x));
  const h = Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y));
  return Math.min(w, h) * b.schaal;
}

/** De lange zijde (mm op papier) van het actiedeel. */
export function langeZijdeActie(b: Beeld): number | undefined {
  const vh = veelhoekenVan(b).filter((v) => v.actie).map((v) => inCamera(v, b.camera));
  if (vh.length === 0 || b.schaal === undefined) return undefined;
  const pts = vh.flatMap((v) => v.punten.map(projecteer));
  const w = Math.max(...pts.map((p) => p.x)) - Math.min(...pts.map((p) => p.x));
  const h = Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y));
  return Math.max(w, h) * b.schaal;
}

/** BC7, SH3: het actiedeel of de belangrijkste maat ≥ 8 mm op papier, anders een loep. */
export function bc7(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    if (b.loep || b.schaal === undefined) continue;
    const k = korteZijdeActie(b);
    const l = langeZijdeActie(b);
    // SH3e: een klein detail = korte zijde < 8 mm op papier en het hele deel past op 2:1 in de loep (≤ 13 mm)
    if (k !== undefined && k < 8 && (l ?? 0) <= LOEP_DEEL) uit.push(`${fmt(b)}: actiedeel ${k.toFixed(1)} mm op papier zonder loep`);
    const hoofd = b.maten.find((x) => x.hoofd);
    if (hoofd && hoofd.waarde > 0 && hoofd.waarde * b.schaal < 8) uit.push(`${fmt(b)}: maat ${hoofd.naam} ${(hoofd.waarde * b.schaal).toFixed(1)} mm op papier zonder loep`);
  }
  return uit;
}

// ------------------------------------------------------------------ BC8

/** BC8, TV3: de tekenvolgorde van het beeld tegen het orakel (z-buffer), ≥ 99,5 %. */
export function bc8(m: Beeldmodel, volgorde: (b: Beeld) => string[] | Stuk[], grens = 0.995, punten = 2000): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    const vh = veelhoekenVan(b);
    if (vh.length === 0) continue;
    const v = volgorde(b);
    const opties = { punten, ...(b.schaal ? { schaal: b.schaal } : {}) };
    const o = v.length && typeof v[0] !== "string" ? orakelStukken(vh, v as Stuk[], b.camera, opties) : orakel(vh, v as string[], b.camera, opties);
    if (o.deel < grens) uit.push(`${fmt(b)}: volgorde ${(o.deel * 100).toFixed(1)} % gelijk aan het orakel`);
  }
  return uit;
}

// ------------------------------------------------------------------ BC9, BC10

/** BC9, WS5: een zijvlak dat vóór deze stap bekleed is, heeft in elk beeld de kleur van zijn papier. */
export function bc9(m: Beeldmodel, ctx: Pick<ControleContext, "staat">): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    const voor = ctx.staat[s.nummer - 1];
    if (!voor) continue;
    for (const b of s.beelden) {
      if (b.fout) continue;
      let mis = 0;
      for (const d of b.delen) {
        const eigen = new Map((d.bekleed ?? []).map((x) => [x.index, x.materiaal]));
        for (const v of vlakkenEenKeer(d.blok)) {
          const want = voor.materiaal.get(`${d.blok.id}#${v.index}`);
          if (!want) continue;
          const heeft = eigen.get(v.index);
          if (!heeft || heeft.soort === "karton" || heeft.rol !== want.rol) mis++;
        }
      }
      if (mis) uit.push(`${fmt(b)}: ${mis} beklede zijvlakken zonder hun papier`);
    }
  }
  return uit;
}

/**
 * BC10: elk blok van het werkstuk staat in het beeld (vol of geest). Het werkstuk van een stap: bij een onderdeel
 * het (eerste exemplaar van het) onderdeel; bij een samenvoeging alles wat na deze stap samen is (bij een inzet: de
 * gastheer en de inzet). In beeld i: wat vóór de stap al bestond, plus de actiedelen van de beelden tot en met i
 * (een wand die nog niet geplaatst is, hoort nog niet bij het werkstuk).
 */
export function bc10(m: Beeldmodel, ctx: Pick<ControleContext, "r" | "stappen" | "staat" | "vlakken">): string[] {
  const uit: string[] = [];
  const { onderdelen, samenvoegingen } = onderdelenVan(ctx.r, ctx.vlakken);
  const verwacht = werkstukPerStap(ctx.stappen, onderdelen, samenvoegingen, ctx.staat);
  const kartonIds = new Set(ctx.r.blokken.filter((b) => b.materiaal === "karton").map((b) => b.id));
  for (const s of m.stappen) {
    const want = verwacht.get(s.nummer);
    if (!want) continue;
    const voor = ctx.staat[s.nummer - 1]?.blokken ?? new Set<string>();
    const gedaan = new Set<string>();
    for (const b of s.beelden) {
      for (const d of b.delen) if (d.rol === "actie") gedaan.add(d.blok.id);
      if (b.fout || b.soort === "snijden") continue;
      // (HT1: een plaat met een gat als één vlak staat er met al haar stukken)
      const heeft = new Set(b.delen.flatMap((d) => [d.blok.id, ...(d.stukken ?? [])]));
      // HL8 (STOP 2): een beeld met een ander, volledig exemplaar van hetzelfde onderdeel (het vel van de rechterdeur op
      // de rechterdeur) mist het eerste exemplaar niet
      // (de kartonblokken van het exemplaar; het papier van een exemplaar staat ook in de lijst)
      const karton = (ex: string[]) => ex.filter((id) => kartonIds.has(id));
      const anders = new Set(onderdelen.filter((o) => o.exemplaren.length > 1 && o.exemplaren.slice(1).some((ex) => karton(ex).length && karton(ex).every((id) => heeft.has(id)))).flatMap((o) => o.exemplaren[0] ?? []));
      // SC4, N52 (O19): schotten bekleden: elk vel toont alleen zijn eigen schot; een beeld met één schot mist de andere niet
      const hs = ctx.stappen.find((x) => x.nummer === s.nummer);
      const losseSchotten = hs?.soort === "bekleed" && ["schotten", "steun"].includes(onderdelen.find((o) => o.id === hs.onderdeel)?.soort ?? "") && [...want].some((id) => heeft.has(id));
      // H28, PN3, MF3 (0.9.0): een beeld van een ander onderdeel (`werkstuk`): dan staat dát onderdeel er heel in
      // V894: een werkstuk dat geen onderdeel is, kan alleen het losse lipje met de pen zijn: alleen die twee staan er, en
      // het volgende beeld zet ze op de doos
      if (b.werkstuk !== undefined && !onderdelen.some((o) => o.id === b.werkstuk)) {
        const na = s.beelden[s.beelden.indexOf(b) + 1];
        const los = b.werkstuk === "lipje" && b.delen.every((d) => ["lipje", "pen"].includes(d.blok.code)) && b.delen.every((d) => na?.delen.some((x) => x.rol === "actie" && x.blok.id === d.blok.id));
        if (!los) uit.push(`${fmt(b)}: het werkstuk ${b.werkstuk} is geen onderdeel van de doos`);
        continue;
      }
      const eigen = b.werkstuk !== undefined ? new Set(onderdelen.find((o) => o.id === b.werkstuk)?.exemplaren[0] ?? onderdelen.find((o) => o.id === b.werkstuk)?.blokken ?? []) : want;
      const mist = losseSchotten ? [] : [...eigen].filter((id) => (voor.has(id) || gedaan.has(id)) && !heeft.has(id) && !anders.has(id));
      if (mist.length) uit.push(`${fmt(b)}: ${mist.length} blokken weg (${mist.slice(0, 4).join(", ")}${mist.length > 4 ? " …" : ""})`);
    }
  }
  return uit;
}

/** BC10: per stap de blok-ids van het werkstuk. */
export function werkstukPerStap(stappen: HStap[], onderdelen: Onderdeel[], samen: Samenvoeging[], staat: Staat[]): Map<number, Set<string>> {
  const uit = new Map<number, Set<string>>();
  const perId = new Map(onderdelen.map((o) => [o.id, o]));
  const groep = new Map<string, Set<string>>(onderdelen.map((o) => [o.id, new Set([o.id])]));
  const eerste = (o: Onderdeel) => new Set(o.exemplaren[0] ?? o.blokken);
  for (const s of stappen) {
    const na = staat[s.nummer]?.blokken ?? new Set<string>();
    if (s.soort === "karton" || s.soort === "klaar") continue;
    let ids: string[] = [];
    if (s.onderdeel) {
      const o = perId.get(s.onderdeel);
      if (o) ids = [...eerste(o)];
    } else if (s.samenvoeging) {
      const sv = samen.find((x) => x.id === s.samenvoeging);
      if (!sv) continue;
      // H27.31, SI3, V606 (0.9.6, stap E): een etiketvak plakken: de borden van deze stap zitten vast aan hun drager; de
      // andere borden van dezelfde soort (op een andere frontplaat) niet
      if (sv.plakt) {
        const gast = perId.get(sv.delen[0]!)!;
        const vast = [...(groep.get(gast.id) ?? [gast.id])].flatMap((d) => (sv.plakt!.soort === "etiketvak" ? [...eerste(perId.get(d)!)] : (perId.get(d)?.blokken ?? [])));
        ids = [...vast, ...sv.plakt.exemplaren.filter((e) => vast.includes(e.drager)).flatMap((e) => e.blokken)];
        perId.set(gast.id, naPlakken([gast], sv)[0]!);
        uit.set(s.nummer, new Set(ids.filter((id) => na.has(id))));
        continue;
      }
      const inzet = sv.eerst && perId.get(sv.delen.at(-1)!)?.gastheer;
      if (inzet) {
        const gast = perId.get(sv.delen[0]!)!;
        const nieuw = perId.get(sv.delen.at(-1)!)!;
        ids = [...(gast.exemplaren[nieuw.gastheer!.exemplaren[0] ?? 0] ?? gast.blokken), ...eerste(nieuw)];
      } else {
        const alle = new Set<string>();
        for (const d of sv.delen) for (const x of groep.get(d) ?? [d]) alle.add(x);
        for (const x of alle) groep.set(x, alle);
        // HL8, N53: komen gelijke delen bij elkaar (n frontplaten op n lades), dan het eerste exemplaar van elk
        const n = perId.get(sv.delen.at(-1)!)?.herhaling ?? 1;
        const gelijk = sv.verbinding === "lijm" && n > 1 && sv.delen.every((d) => perId.get(d)?.herhaling === n);
        ids = [...alle].flatMap((d) => (gelijk ? [...eerste(perId.get(d)!)] : (perId.get(d)?.blokken ?? [])));
      }
    }
    uit.set(s.nummer, new Set(ids.filter((id) => na.has(id))));
  }
  return uit;
}

// ------------------------------------------------------------------ BC11, BC12

/** De handtekening van de staat van een beeld (delen, stand, papier). */
function handtekening(b: Beeld): string {
  const r = (n: number) => Math.round(n * 10) / 10;
  const delen = b.delen.map((d) => `${d.blok.id}:${d.rol}:${d.geest ? 1 : 0}:${hoekenVan(d.blok).map((p) => p.map(r).join(",")).join(";")}:${(d.bekleed ?? []).length}`).sort();
  const papier = b.papier.map((p) => `${p.id}:${p.punten.map((q) => q.map(r).join(",")).join(";")}:${p.lijm ? 1 : 0}:${p.actie ? 1 : 0}`).sort();
  return [...delen, "|", ...papier, "|", b.lijm.length, b.soort, b.omgedraaid ? 1 : 0].join("/");
}

/** BC11, BR7: geen twee opeenvolgende beelden met dezelfde staat, geen dubbele zin in een stap. */
export function bc11(m: Beeldmodel, tekst: (t: Tekst) => string): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    const goed = s.beelden.filter((b) => !b.fout && !b.vanAchter);
    for (let i = 1; i < goed.length; i++) if (handtekening(goed[i]!) === handtekening(goed[i - 1]!)) uit.push(`${fmt(goed[i]!)}: gelijk aan ${goed[i - 1]!.id}`);
    const zinnen = new Map<string, string>();
    for (const b of goed) {
      const z = tekst(b.zin);
      if (zinnen.has(z)) uit.push(`${fmt(b)}: zin "${z}" ook in ${zinnen.get(z)}`);
      else zinnen.set(z, b.id);
    }
  }
  return uit;
}

/** TS4: interne namen in een tekst. */
export function interneNamen(t: string, sleutels?: ReadonlySet<string>): string[] {
  const uit: string[] = [];
  for (const re of [/\b(onderdeel|vlak|laag|samen|tstap|huitleg|hkop)\.[\w.]+/g, /\b[a-z]+[A-Z]\w*\.(buiten|binnen)\b/g, /\bbak\d+\b/g]) for (const x of t.match(re) ?? []) uit.push(x);
  if (sleutels) for (const w of t.split(/[\s,;:()"]+/)) if (w.includes(".") && sleutels.has(w.replace(/[.]$/, ""))) uit.push(w);
  return [...new Set(uit)];
}

/** BC12, TS3, TS4: de zin noemt elk actiedeel en elke maat; geen interne naam in zin of kop. */
export function bc12(m: Beeldmodel, ctx: Pick<ControleContext, "tekst" | "tekstNl" | "sleutels" | "r">): string[] {
  const uit: string[] = [];
  const codes = new Set(ctx.r.karton.map((d) => d.code));
  for (const s of m.stappen) {
    const kop = ctx.tekst(s.kop);
    for (const x of interneNamen(kop, ctx.sleutels)) uit.push(`stap ${s.nummer}: interne naam "${x}" in de kop`);
    const nodig = [...s.nodig.karton.map((k) => `${k.code} ${k.maat}`), ...s.nodig.papier.flatMap((p) => p.codes)].join(" ");
    for (const b of s.beelden) {
      const z = ctx.tekst(b.zin);
      for (const x of interneNamen(z, ctx.sleutels)) uit.push(`${fmt(b)}: interne naam "${x}"`);
      // W10 (STOP 2): een plaatshouder die niet is ingevuld ("{rol}")
      for (const x of z.match(/\{\w+\}/g) ?? []) uit.push(`${fmt(b)}: plaatshouder ${x} niet ingevuld`);
      // V870 (0.9.7, stap E): of de zin elk deel en elke maat noemt, toetst BC12 op de Nederlandse zin, in elke taal gelijk: de maat
      // staat hier met een komma. Met de Engelse zin ("8.1 mm") was elke handleiding in de Engelse app rood
      const tekstNl = ctx.tekstNl ?? ctx.tekst;
      const zn = tekstNl(b.zin);
      const klein = zn.toLowerCase();
      // een naam in `noemt` mag een sleutel zijn ("lid.bak" → "de bak")
      const genoemd = (b.noemt ?? []).some((n) => klein.includes(n.toLowerCase()) || klein.includes(tekstNl({ sleutel: n }).toLowerCase()));
      const noemt = (w: string) => zn.includes(w) || genoemd;
      const actie = [...new Set(b.delen.filter((d) => d.rol === "actie" && codes.has(d.blok.code)).map((d) => d.blok.code))];
      const mist = actie.filter((c) => !noemt(c));
      if (actie.length && mist.length === actie.length && !genoemd) uit.push(`${fmt(b)}: zin noemt ${mist.join(", ")} niet`);
      for (const maat of b.maten) {
        if (maat.tegen) continue;
        const g = String(Math.round((maat.getoond ?? maat.waarde) * 10) / 10).replace(".", ",");
        if (!zn.includes(g) && !nodig.includes(g) && !zn.includes(maat.naam)) uit.push(`${fmt(b)}: maat ${maat.naam} (${g}) niet in de zin`);
      }
    }
  }
  return uit;
}

// ------------------------------------------------------------------ BC13, BC14, BC15

/** BC13, BT1–BT3: papier en karton ΔE ≥ 12 of een patroon; actie- en lijmkleur ΔE ≥ 25 van elk papier. */
export function bc13(m: Beeldmodel, papierKleuren: string[]): string[] {
  const uit: string[] = [];
  const patroon = new Set(m.patroon.map((p) => p.toLowerCase()));
  for (const p of [...new Set(papierKleuren.map((x) => x.toLowerCase()))]) {
    const dk = deltaE(p, KLEUR.karton);
    if (dk < 12 && !patroon.has(p)) uit.push(`papier ${p}: ΔE ${dk.toFixed(1)} van karton zonder patroon`);
    const da = deltaE(p, m.actiekleur);
    if (da < 25) uit.push(`papier ${p}: ΔE ${da.toFixed(1)} van de actiekleur`);
    const dl = deltaE(p, m.lijmkleur);
    if (dl < 25) uit.push(`papier ${p}: ΔE ${dl.toFixed(1)} van de lijmkleur`);
  }
  return uit;
}

/** VR (0.7.1): de teksten van een opvulfase (geen handeling). */
export const OPVUL = new Set(["vouw.velLos", "vouw.velBoven", "vouw.velGeplaatst", "vouw.overige"]);

/** BC14, BR3: elk vlaktype heeft een recept; geen opvulbeeld. */
export function bc14(m: Beeldmodel, recepten: ReadonlySet<string>): string[] {
  const uit = Object.keys(VOUWSOORT)
    .filter((t) => !recepten.has(t))
    .map((t) => `vlaktype ${t} zonder recept`);
  for (const b of alleBeelden(m)) if (OPVUL.has(b.zin.sleutel)) uit.push(`${fmt(b)}: opvulbeeld (${b.zin.sleutel})`);
  return uit;
}

/** De hoeken van een blok die het dichtst bij een ander blok liggen (± 0,6 mm), gemiddeld. */
function nabij(a: Blok3D, b: Blok3D): { m: Vec3; d: number } {
  const ha = hoekenVan(a);
  const hb = hoekenVan(b);
  const afst = ha.map((p) => Math.min(...hb.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]))));
  const min = Math.min(...afst);
  const sel = ha.filter((_, i) => afst[i]! <= min + 0.6);
  return { m: midden(sel), d: min };
}

/** Ligt een dun blok (strook) met een zijde op een zijde van een plaat (binnen tol)? */
function ligtOp(strook: Blok3D, plaat: Blok3D, tol: number): boolean {
  const vs = vlakkenEenKeer(strook);
  const vp = vlakkenEenKeer(plaat);
  for (const a of vs) for (const b of vp) {
    if (dot(a.normaal, b.normaal) > -0.999) continue;
    const ca = dot(b.normaal, a.punten[0]!);
    const cb = dot(b.normaal, b.punten[0]!);
    if (Math.abs(ca - cb) > tol) continue;
    // overlap: het midden van de strookzijde binnen de omhulling van de plaatzijde (in het vlak)
    const c = midden(a.punten);
    const lo = [0, 1, 2].map((i) => Math.min(...b.punten.map((p) => p[i]!)) - tol);
    const hi = [0, 1, 2].map((i) => Math.max(...b.punten.map((p) => p[i]!)) + tol);
    if ([0, 1, 2].every((i) => c[i]! >= lo[i]! && c[i]! <= hi[i]!)) return true;
  }
  return false;
}

/** BC15, SN5: elke strook ligt in het laatste beeld van zijn stap binnen 0,1 op beide platen; middellijn ≤ 0,5 van het midden van de spleet. */
export function bc15(m: Beeldmodel, r: Pick<TemplateResultaat, "linnenScharnieren">): string[] {
  const uit: string[] = [];
  for (const s of r.linnenScharnieren ?? []) {
    const [ida, idb] = s.stroken.map((x) => x.id) as [string, string];
    const [pa, pb] = s.platen;
    // (de strook wordt gelegd: beide helften zijn het actiedeel; in de sluiting beweegt alleen één helft mee met P3)
    const beideActie = (b: Beeld) => [ida, idb].every((id) => b.delen.some((d) => d.blok.id === id && d.rol === "actie"));
    // SN5: het laatste beeld van de stap waarin de strook gelegd wordt (de helften zijn daar het actiedeel), met beide
    // helften en beide platen; anders het laatste beeld met de strook
    let laatst: Beeld | undefined;
    for (const s of m.stappen) {
      if (!s.beelden.some((b) => beideActie(b))) continue;
      for (const b of s.beelden) {
        const ids = new Set(b.delen.map((d) => d.blok.id));
        if (ids.has(ida) && ids.has(idb) && ids.has(pa) && ids.has(pb)) laatst = b;
      }
    }
    // SN5 gaat over een strook die de lezer legt; een strook die nooit het actiedeel is (het linnen in één stuk van
    // een chitsu: alleen 3D, CH2), telt niet
    const gelegd = alleBeelden(m).some((b) => beideActie(b));
    if (!gelegd) continue;
    if (!laatst) {
      uit.push(`scharnier ${s.id}: strook in geen beeld`);
      continue;
    }
    const blok = (id: string) => laatst!.delen.find((d) => d.blok.id === id)!.blok;
    // stap K (SN5): een plaat met gat bestaat uit stukken (OP2); het scharnier verwijst naar één ervan. Ligt de helft
    // van de strook over meer stukken (een klep met een venster uit het midden, maat groot), dan meet de spleet langs
    // al die stukken samen; ligt zij op één stuk (het deurtje, DT4), dan alleen dat stuk
    const heel = (p: Blok3D, helft: Blok3D): Blok3D => {
      if (!p.stuk) return p;
      // H27.27, VV4, V386 (0.9.4): de bolle stukken rond een vrij gat (prisma's) zijn samen één plaat: hun omvattende
      // dozen zeggen niet welk stuk onder de strook ligt; de hele plaat telt
      const st = laatst!.delen.map((d) => d.blok).filter((x) => x.stuk === p.stuk && (p.prisma !== undefined || x.id === p.id || overlapVolume(verdikt(x, 0.1), verdikt(helft, 0.1)) > 0));
      const doos = { min: [0, 1, 2].map((i) => Math.min(...st.map((x) => x.min[i]!))) as Vec3, max: [0, 1, 2].map((i) => Math.max(...st.map((x) => x.max[i]!))) as Vec3 };
      // (de plaat rond een vrij gat: de omvattende doos van de stukken, zonder de veelhoek van één stuk)
      if (p.prisma) {
        const { prisma: _p, ...q } = p;
        void _p;
        return { ...q, ...doos };
      }
      return { ...p, ...doos };
    };
    const [A, B] = [blok(ida), blok(idb)];
    const [PA, PB] = [heel(blok(pa), A), heel(blok(pb), B)];
    // SN4: een helft mag op een eerdere strook op dezelfde plaat liggen
    const dikte = (x: Blok3D) => Math.min(...[0, 1, 2].map((i) => x.max[i]! - x.min[i]!));
    const opPlaat = (x: Blok3D, p: Blok3D) => ligtOp(x, p, 0.1) || laatst!.delen.some((d) => d.blok.volgt === p.id && d.blok.id !== x.id && isStrook(d.blok) && overlapVolume({ ...d.blok, min: [d.blok.min[0] - 0.5, d.blok.min[1] - 0.5, d.blok.min[2] - 0.5], max: [d.blok.max[0] + 0.5, d.blok.max[1] + 0.5, d.blok.max[2] + 0.5] }, x) > 0 && ligtOp(x, p, 0.1 + dikte(d.blok)));
    // BB15: een strook tussen evenwijdige platen ligt met elke helft op karton (de buitenhelft onder de hele bak); er
    // is geen spleet, dus geen middellijn
    if ((s as { evenwijdig?: boolean }).evenwijdig) {
      // (in het beeld waarin hij wordt aangedrukt: de binnenstrook wordt gelegd met de schaal open)
      const aan = alleBeelden(m).filter((b) => beideActie(b)).at(-1);
      if (aan) laatst = aan;
      const opKarton = (x: Blok3D) => laatst!.delen.some((d) => d.blok.materiaal === "karton" && !isStrook(d.blok) && ligtOp(x, d.blok, 0.1));
      const [hA, hB] = [ida, idb].map((id) => laatst!.delen.find((d) => d.blok.id === id)!.blok) as [Blok3D, Blok3D];
      if (!opKarton(hA) || !opKarton(hB)) uit.push(`scharnier ${s.id}: strook niet op het karton (${laatst.id})`);
      continue;
    }
    if (!opPlaat(A, PA) || !opPlaat(B, PB)) {
      uit.push(`scharnier ${s.id}: strook niet op beide platen (${laatst.id})`);
      continue;
    }
    // SN5b (N50): een strook om een rand (haakse platen: de klep ligt op de rand van de wand, D7). Er is geen spleet
    // in één vlak; de naad van de helften ligt op de draaias (≤ 0,5 + de halve spleet + de dikte van de strook)
    const dunneAs = (x: Blok3D) => {
      const e = [0, 1, 2].map((i) => x.max[i]! - x.min[i]!);
      return e.indexOf(Math.min(...e));
    };
    if (s.draai && s.zijde === "buiten" && !PA.vorm && !PB.vorm && dunneAs(PA) !== dunneAs(PB) && overlapVolume(verdikt(PA, 0.05), verdikt(PB, 0.05)) > 0) {
      const n0 = nabij(A, B).m;
      const v: Vec3 = [n0[0] - s.as.punt[0], n0[1] - s.as.punt[1], n0[2] - s.as.punt[2]];
      const langs = dot(v, s.as.richting);
      const afstand = Math.hypot(v[0] - langs * s.as.richting[0], v[1] - langs * s.as.richting[1], v[2] - langs * s.as.richting[2]);
      const grens = 0.5 + (s.spleet ?? 0) / 2 + dikte(A);
      if (afstand > grens) uit.push(`scharnier ${s.id}: naad ${afstand.toFixed(2)} mm van de draaias (${laatst.id})`);
      continue;
    }
    const naad = nabij(A, B).m;
    const ka = nabij(PA, PB).m;
    const kb = nabij(PB, PA).m;
    const spleet = midden([ka, kb]);
    // gemeten dwars over de spleet (van plaat A naar plaat B); langs de as en de dikte tellen niet
    const over: Vec3 = [kb[0] - ka[0], kb[1] - ka[1], kb[2] - ka[2]];
    const lo = Math.hypot(...over);
    if (lo < 0.1) continue;
    const d: Vec3 = [naad[0] - spleet[0], naad[1] - spleet[1], naad[2] - spleet[2]];
    const naast = Math.abs(dot(d, over) / lo);
    if (naast > 0.5) uit.push(`scharnier ${s.id}: middellijn ${naast.toFixed(2)} mm naast de spleet (${laatst.id})`);
  }
  return uit;
}

const verdikt = (b: Blok3D, d: number): Blok3D => ({ ...b, min: [b.min[0] - d, b.min[1] - d, b.min[2] - d], max: [b.max[0] + d, b.max[1] + d, b.max[2] + d] });

// ------------------------------------------------------------------ alles

function midden(p: Vec3[]): Vec3 {
  return p.reduce<Vec3>((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length, s[2] + q[2] / p.length], [0, 0, 0]);
}

export function alleBeelden(m: Beeldmodel): Beeld[] {
  return m.stappen.flatMap((s: StapBeelden) => s.beelden);
}

/** N45: alle controles; per code de fouten. `volgorde` geeft de tekenvolgorde van een beeld (BC8). */
export function beeldcontrole(m: Beeldmodel, ctx: ControleContext, volgorde: (b: Beeld) => string[] | Stuk[], alleen?: readonly BcCode[]): Record<BcCode, string[]> {
  const doe = (c: BcCode, f: () => string[]) => (!alleen || alleen.includes(c) ? f() : []);
  return {
    BC1: doe("BC1", () => bc1(m)),
    BC2: doe("BC2", () => bc2(m)),
    BC3: doe("BC3", () => bc3(m)),
    BC4: doe("BC4", () => bc4(m)),
    BC5: doe("BC5", () => bc5(m)),
    BC6: doe("BC6", () => bc6(m)),
    BC7: doe("BC7", () => bc7(m)),
    BC8: doe("BC8", () => bc8(m, volgorde)),
    BC9: doe("BC9", () => bc9(m, ctx)),
    BC10: doe("BC10", () => bc10(m, ctx)),
    BC11: doe("BC11", () => bc11(m, ctx.tekst)),
    BC12: doe("BC12", () => bc12(m, ctx)),
    BC13: doe("BC13", () => bc13(m, ctx.papierKleuren)),
    BC14: doe("BC14", () => bc14(m, ctx.recepten)),
    BC15: doe("BC15", () => bc15(m, ctx.r)),
  };
}

/**
 * BR7c (besluit gebruiker, STOP 2): flapjes eerst. In het laatste beeld van een bekleedstap ligt geen paneel van
 * hetzelfde vel dat op een flapje (of een overlap) komt, ónder dat flapje: wat een flapje bedekt, is later gevouwen en
 * ligt erover (de papieren zijn getekend in de volgorde van de rondes, BR7b). Geeft elk flapje dat erop ligt.
 */
export function bc16(m: Beeldmodel): string[] {
  const uit: string[] = [];
  const normaal = (q: Vec3[]): Vec3 => {
    const [a, b, c] = q as [Vec3, Vec3, Vec3];
    const u: Vec3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const v: Vec3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n: Vec3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    return [n[0] / l, n[1] / l, n[2] / l];
  };
  for (const s of m.stappen) {
    const b = s.beelden.filter((x) => !x.vanAchter).at(-1);
    if (!b) continue;
    b.papier.forEach((f, i) => {
      if ((f.rol !== "flap" && f.rol !== "overlap") || f.punten.length < 3) return;
      const vel = f.id.split(":")[0];
      const n = normaal(f.punten);
      for (const p of b.papier.slice(0, i)) {
        if (p.id.split(":")[0] !== vel || p.punten.length < 3 || p.rol === "flap" || p.rol === "overlap") continue;
        const np = normaal(p.punten);
        if (Math.abs(np[0] * n[0] + np[1] * n[1] + np[2] * n[2]) < 0.99) continue;
        const d = [0, 1, 2].reduce((t, k) => t + (p.punten[0]![k]! - f.punten[0]![k]!) * n[k]!, 0);
        if (Math.abs(d) > 1 || doorsnedeOppervlak(p.punten, f.punten, n) < 2) continue;
        uit.push(`stap ${s.nummer} (${s.id}), beeld ${b.id}: ${f.id} (${f.rol}) ligt op ${p.id} (${p.rol})`);
      }
    });
  }
  return uit;
}

// ------------------------------------------------------------------ plan 0.8.1 (H25.10, N48): BC2b, BC3x, BC17–BC29

export type BcExtra = "BC2b" | "BC3x" | "BC17" | "BC18" | "BC19" | "BC20" | "BC21" | "BC22" | "BC23" | "BC27" | "BC29" | "BC30" | "BC31" | "BC32" | "BC33" | "BC25" | "BC34" | "BC35" | "BC36" | "BC37" | "BC38" | "BC39" | "BC40" | "BC41";
export const BC_EXTRA: readonly BcExtra[] = ["BC2b", "BC3x", "BC17", "BC18", "BC19", "BC20", "BC21", "BC22", "BC23", "BC27", "BC29", "BC30", "BC31", "BC32", "BC33", "BC25", "BC34", "BC35", "BC36", "BC37", "BC38", "BC39", "BC40", "BC41"];

/** BC2b, KH4: als BC2, maar een geest dekt wél af (een beginner ziet de contour niet door een wand). */
export function bc2b(m: Beeldmodel, grens = 0.6): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    const zicht = s.beelden.map((b) => {
      if (!heeftDoel(b) || b.soort === "snijden") return 1;
      return doelZicht(b, doelVan(b), true);
    });
    s.beelden.forEach((b, i) => {
      if (zicht[i]! >= grens || b.vanAchter) return;
      const ander = s.beelden.findIndex((x, j) => j !== i && x.vanAchter && x.soort === b.soort && zicht[j]! >= grens);
      if (ander < 0) uit.push(`${fmt(b)}: ${Math.round(zicht[i]! * 100)} % zichtbaar als de geest afdekt`);
    });
  }
  return uit;
}

/**
 * O5-1, V376, V390 (ronde 0.9.3, versie 0.9.4): "BC2b per beeld". Een beeld dat BC2 of BC2b niet haalt, telt alleen als
 * zijn EIGEN beeld van achter 60 % haalt: het volgende beeld van de stap, `vanAchter`, met dezelfde soort en groep (KH4).
 * Een ander beeld van achter in de stap telt niet meer. BC2 en BC2b blijven zoals ze zijn (G16, G22): BC2c meldt alleen
 * wat de strengere regel méér vindt (een beeld dat BC2 of BC2b nu goedkeurt omdat een vreemd beeld van achter 60 % haalt).
 * Wat BC2 of BC2b al meldt, meldt BC2c niet nog eens. Zoals BC2 beoordeelt BC2c ook de beelden van achter (op de meting
 * van BC2); zoals BC2b niet bij een snijbeeld of een beeld van achter (op de meting van BC2b).
 * Een eigen code, buiten `BC_EXTRA`: de matrixhashes van de oude ontwerpen blijven gelijk (V390).
 */
export const BC2C = "BC2c";
export function bc2c(m: Beeldmodel, grens = 0.6): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    // (de metingen van BC2 en BC2b, ongewijzigd)
    const z2 = s.beelden.map((b) => (heeftDoel(b) ? doelZicht(b, doelVan(b), false) : 1));
    const z2b = s.beelden.map((b) => {
      if (!heeftDoel(b) || b.soort === "snijden") return 1;
      return doelZicht(b, doelVan(b), true);
    });
    s.beelden.forEach((b, i) => {
      const volgende = s.beelden[i + 1];
      // O5-1, V390: het eigen beeld van achter (KH4): direct erna, dezelfde handeling (soort) en groep
      const eigen = (z: number[]) => !!volgende?.vanAchter && volgende.soort === b.soort && volgende.groep === b.groep && z[i + 1]! >= grens;
      // de oude regel van BC2 en BC2b: elk beeld van achter van dezelfde soort in de stap
      const ander = (z: number[]) => s.beelden.some((x, j) => j !== i && x.vanAchter && x.soort === b.soort && z[j]! >= grens);
      if (z2[i]! < grens && !eigen(z2) && ander(z2)) uit.push(`${fmt(b)}: ${Math.round(z2[i]! * 100)} % zichtbaar; geen eigen beeld van achter`);
      else if (!b.vanAchter && z2b[i]! < grens && !eigen(z2b) && ander(z2b)) uit.push(`${fmt(b)}: ${Math.round(z2b[i]! * 100)} % zichtbaar als de geest afdekt; geen eigen beeld van achter`);
    });
  }
  return uit;
}

/** Het oppervlak (mm²) van een veelhoek in de ruimte. */
function oppervlak3(p: Vec3[]): number {
  const s: Vec3 = [0, 0, 0];
  for (let i = 1; i + 1 < p.length; i++) {
    const u: Vec3 = [p[i]![0] - p[0]![0], p[i]![1] - p[0]![1], p[i]![2] - p[0]![2]];
    const v: Vec3 = [p[i + 1]![0] - p[0]![0], p[i + 1]![1] - p[0]![1], p[i + 1]![2] - p[0]![2]];
    s[0] += u[1] * v[2] - u[2] * v[1];
    s[1] += u[2] * v[0] - u[0] * v[2];
    s[2] += u[0] * v[1] - u[1] * v[0];
  }
  return Math.hypot(...s) / 2;
}

/** BC3x: het oppervlak van een veelhoek dat meer dan `diep` binnen een blok ligt (knippen met elk vlak van het blok). */
export function oppervlakInBlok(punten: Vec3[], blok: Blok3D, diep: number): number {
  let p = punten;
  for (const v of lichaam(blok)) {
    const uit: Vec3[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i]!;
      const b = p[(i + 1) % p.length]!;
      const da = v.c - diep - dot(v.n, a);
      const db = v.c - diep - dot(v.n, b);
      if (da >= 0) uit.push(a);
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db);
        uit.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
      }
    }
    p = uit;
    if (p.length < 3) return 0;
  }
  return oppervlak3(p);
}

/**
 * BC3x, BR5: geen paneel snijdt door een blok karton. De doorsnede is exact (BC3 meet alleen de hoekpunten en het
 * midden van een paneel; een dunne plaat valt daartussen). Grens: meer dan 2 mm², 0,3 mm diep.
 */
export function bc3x(m: Beeldmodel, opp = 2, diep = 0.3): string[] {
  const uit: string[] = [];
  // O7 (plan 0.8.1, P4): een geplakt paneel blijft in elk later beeld. Snijdt het daar door hetzelfde blok als in een
  // eerder beeld, dan is dat dezelfde fout: zij telt één keer. Een ander blok (later geplaatst) telt wel.
  const gezien = new Set<string>();
  for (const b of alleBeelden(m)) {
    const karton = b.delen.map((d) => d.blok).filter((z) => z.materiaal === "karton" && !z.volgt && !isStrook(z));
    const door = new Map<string, number>();
    for (const p of b.papier) {
      if (p.punten.length < 3) continue;
      for (const k of karton) {
        const a = oppervlakInBlok(p.punten, k, diep);
        if (a <= opp) continue;
        const paar = `${p.id}|${k.id}`;
        if (p.vastOp && gezien.has(paar)) continue;
        gezien.add(paar);
        door.set(k.id, (door.get(k.id) ?? 0) + a);
      }
    }
    if (door.size) uit.push(`${fmt(b)}: papier snijdt door ${[...door].map(([id, a]) => `${id} (${Math.round(a)} mm²)`).join(", ")}`);
  }
  return uit;
}

/** BC17: alle blokken die met een scharnier meedraaien (ook via een scharnier met dit scharnier als ouder). */
function draaiend(r: Pick<TemplateResultaat, "scharnieren">): { id: string; blokken: Set<string> }[] {
  const lijst = r.scharnieren ?? [];
  const van = (id: string): string[] => [...(lijst.find((s) => s.id === id)?.blokken ?? []), ...lijst.filter((s) => s.ouder === id).flatMap((s) => van(s.id))];
  return lijst.map((s) => ({ id: s.id, blokken: new Set(van(s.id)) }));
}

/** BC17, GV1: een deel dat om een scharnier draait, wordt niet in een skeletstap aan een vast deel gelijmd. */
export function bc17(m: Beeldmodel, ctx: { r: Pick<TemplateResultaat, "scharnieren">; stappen: Pick<HStap, "nummer" | "soort">[] }): string[] {
  const uit: string[] = [];
  const sets = draaiend(ctx.r);
  for (const s of m.stappen) {
    if (ctx.stappen.find((x) => x.nummer === s.nummer)?.soort !== "bouw") continue;
    const ids = new Set(s.beelden.flatMap((b) => b.delen.filter((d) => d.rol !== "rest" && d.blok.materiaal === "karton" && !isStrook(d.blok)).map((d) => d.blok.id)));
    for (const sch of sets) {
      const mee = [...ids].filter((id) => sch.blokken.has(id));
      const vast = [...ids].filter((id) => !sch.blokken.has(id));
      if (mee.length && vast.length) uit.push(`stap ${s.nummer}: scharnier ${sch.id}: ${mee.join("+")} draait, maar staat in het skelet met ${vast.slice(0, 6).join("+")}`);
    }
  }
  return uit;
}

/**
 * BC18, BR1: een vel heeft in een beeld ten hoogste 35 panelen. (De grens was 20 in de analyse. Een vel met een boog in
 * stappen van 10° heeft 19 omslagen langs de boog en komt op 30; de fout van 0.8.0 gaf 218.)
 */
export function bc18(m: Beeldmodel, grens = 35): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    const perVel = new Map<string, number>();
    // (een paneel in zijn stand vóór de vouw, doorzichtig getekend, is hetzelfde paneel: het telt één keer)
    for (const p of b.papier) if (!p.geest) perVel.set(p.id.split(":")[0]!, (perVel.get(p.id.split(":")[0]!) ?? 0) + 1);
    for (const [vel, n] of perVel) if (n > grens) uit.push(`${fmt(b)}: vel ${vel}: ${n} panelen`);
  }
  return uit;
}

/**
 * BC19: hoe goed een paneel op een zijvlak van een van de blokken ligt (zelfde vlak ± 0,5 mm): het grootste van
 * (a) het deel van het paneel dat op het zijvlak ligt en (b) het deel van het zijvlak dat het paneel dekt. Een vel dat
 * iets groter is dan zijn plaat (het loopt over de dikte van de buurplaten) of iets kleiner (spiegel − 2) is goed.
 * Gemeten met monsterpunten in het vlak, zodat ook een plaat met een boog of een driehoek klopt.
 */
function opBlokken(p: Vec3[], blokken: Blok3D[], alleenGroot = false, gaten: Vec3[][] = []): number {
  if (oppervlak3(p) < 1) return 1;
  // (de normaal uit de eerste drie punten die niet op één lijn liggen)
  let n: Vec3 = [0, 0, 0];
  for (let i = 1; i + 1 < p.length && Math.hypot(...n) < 1e-6; i++) {
    const u: Vec3 = [p[i]![0] - p[0]![0], p[i]![1] - p[0]![1], p[i]![2] - p[0]![2]];
    const v: Vec3 = [p[i + 1]![0] - p[0]![0], p[i + 1]![1] - p[0]![1], p[i + 1]![2] - p[0]![2]];
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  }
  const l = Math.hypot(...n) || 1;
  n = [n[0] / l, n[1] / l, n[2] / l];
  // twee assen in het vlak
  const hulp: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1r: Vec3 = [hulp[1] * n[2] - hulp[2] * n[1], hulp[2] * n[0] - hulp[0] * n[2], hulp[0] * n[1] - hulp[1] * n[0]];
  const l1 = Math.hypot(...e1r) || 1;
  const e1: Vec3 = [e1r[0] / l1, e1r[1] / l1, e1r[2] / l1];
  const e2: Vec3 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
  const plat = (q: Vec3): [number, number] => [dot(q, e1), dot(q, e2)];
  // SD13, G19 (bouwplan 0.8.8, stap H): een rij monsterpunten (x oplopend) in één keer. Een punt ligt binnen bij een
  // oneven aantal snijpunten van de randen rechts ervan; dezelfde rekensom als het oude punt-voor-punt, dus dezelfde uitkomst
  const rij = (pts: [number, number][], y: number, xs: number[]): boolean[] => {
    const c: number[] = [];
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[i]!;
      const [bx, by] = pts[j]!;
      if (ay > y !== by > y) c.push(((bx - ax) * (y - ay)) / (by - ay) + ax);
    }
    c.sort((a, b) => a - b);
    const uit: boolean[] = new Array(xs.length);
    let k = 0;
    for (let i = 0; i < xs.length; i++) {
      while (k < c.length && c[k]! <= xs[i]!) k++;
      uit[i] = ((c.length - k) & 1) === 1;
    }
    return uit;
  };
  const paneel = p.map(plat);
  let best = 0;
  // VN3 (stap J): een paneel met een gat (de spiegel van een venster) ligt op een plaat met een gat, die uit stukken
  // bestaat: het paneel buiten zijn gat telt tegen alle zijvlakken van de doelplaten in zijn vlak samen
  if (gaten.length) {
    const vlakken = blokken.flatMap((b) => vlakkenEenKeer(b)).filter((v) => Math.abs(dot(v.normaal, n)) >= 0.999 && Math.abs(dot(n, p[0]!) - dot(n, v.punten[0]!)) <= 0.5).map((v) => v.punten.map(plat));
    const gat = gaten.map((g) => g.map(plat));
    const xs = paneel.map((q) => q[0]);
    const ys = paneel.map((q) => q[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const N = 80;
    let inP = 0;
    let beide = 0;
    const xsN = Array.from({ length: N }, (_, i) => x0 + ((i + 0.5) / N) * (x1 - x0));
    for (let j = 0; j < N; j++) {
      const y = y0 + ((j + 0.5) / N) * (y1 - y0);
      const inPaneel = rij(paneel, y, xsN);
      const inGat = gat.map((g) => rij(g, y, xsN));
      const inVlak = vlakken.map((v) => rij(v, y, xsN));
      for (let i = 0; i < N; i++) {
        if (!inPaneel[i] || inGat.some((g) => g[i])) continue;
        inP++;
        if (inVlak.some((v) => v[i])) beide++;
      }
    }
    return inP ? beide / inP : 1;
  }
  for (const b of blokken) {
    const vl = vlakkenEenKeer(b);
    // (alleenGroot: een kopse rand van 2 mm is geen zijde waar een vel op ligt)
    const max = alleenGroot ? Math.max(...vl.map((v) => oppervlak3(v.punten))) : 0;
    for (const v of vl) {
    if (alleenGroot && oppervlak3(v.punten) < 0.5 * max) continue;
    if (Math.abs(dot(v.normaal, n)) < 0.999) continue;
    if (Math.abs(dot(n, p[0]!) - dot(n, v.punten[0]!)) > 0.5) continue;
    const vlak = v.punten.map(plat);
    const xs = [...paneel, ...vlak].map((q) => q[0]);
    const ys = [...paneel, ...vlak].map((q) => q[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const N = 40;
    let inP = 0;
    let inV = 0;
    let beide = 0;
    const xsN = Array.from({ length: N }, (_, i) => x0 + ((i + 0.5) / N) * (x1 - x0));
    for (let j = 0; j < N; j++) {
      const y = y0 + ((j + 0.5) / N) * (y1 - y0);
      const ra = rij(paneel, y, xsN);
      const rc = rij(vlak, y, xsN);
      for (let i = 0; i < N; i++) {
        const a = ra[i];
        const c = rc[i];
        if (a) inP++;
        if (c) inV++;
        if (a && c) beide++;
      }
    }
    if (inP && inV) best = Math.max(best, beide / inP, beide / inV);
    }
  }
  return Math.min(1, best);
}

/**
 * BC19, BR1 (N56): een vel met een doel (de platen uit de template) ligt in het laatste beeld van dat vel met zijn
 * grootste paneel op een zijvlak van een doelplaat: ten minste 95 % van het paneel op het vlak, of ten minste 95 % van
 * het vlak gedekt. Staat geen doelplaat in het beeld (een plaat van hoogte 0 bestaat niet), dan geen oordeel.
 */
export function bc19(m: Beeldmodel, grens = 0.95): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    const laatste = new Map<string, Beeld>();
    // (het laatste beeld waarin aan dit vel gewerkt wordt: een paneel van het vel is het actiedeel of draagt lijm; in latere beelden
    // van de stap staat het geplakte vel er alleen bij)
    for (const b of s.beelden) if (!b.vanAchter) for (const p of b.papier) if (p.doel && !p.geest && (p.actie || p.lijm)) laatste.set(p.id.split(":")[0]!, b);
    for (const [vel, b] of laatste) {
      const panelen = b.papier.filter((p) => p.id.split(":")[0] === vel && p.doel && p.punten.length >= 3);
      const groot = [...panelen].sort((x, y) => oppervlak3(y.punten) - oppervlak3(x.punten))[0];
      if (!groot) continue;
      // (staat het onderdeel in dit beeld nog boven het vel, dan telt de plaats waar het aankomt: begin + richting × afstand)
      const w = b.beweging;
      const naar = (z: Blok3D) => (w && w.actie.includes(z.id) ? transformeer(z, schuifMat([w.richting[0] * w.afstand, w.richting[1] * w.afstand, w.richting[2] * w.afstand])) : z);
      const doel = b.delen.filter((d) => groot.doel!.includes(d.blok.id)).map((d) => naar(d.vol ?? d.blok));
      if (doel.length === 0) continue;
      // (twee panelen van bijna dezelfde grootte: een smalle wand en zijn omslag; het paneel dat het best ligt telt)
      const deel = Math.max(...panelen.filter((p) => oppervlak3(p.punten) >= 0.9 * oppervlak3(groot.punten)).map((p) => opBlokken(p.punten, doel, false, p.gaten)));
      if (deel < grens) uit.push(`${fmt(b)}: vel ${vel} ligt voor ${Math.round(deel * 100)} % op zijn doel (${groot.doel!.join(", ")})`);
      // Een vel met meer doelplaten (een strook om de wanden) ligt op elke doelplaat die in het beeld staat: een strook
      // die plat tegen één wand blijft staan, is niet geplakt.
      else if (doel.length > 1 && !groot.doelEen) {
        // H30, OP7 (stap I): de blokken van een plaat met een gat (`stuk`) zijn samen één doelplaat
        const platen = new Map<string, Blok3D[]>();
        // H27.27, BE5 (0.9.4): de gelijmde lagen van een plateau zijn samen één doelplaat; ZN2, V602 (0.9.6): die van een arm ook
        const plaatVan = (z: Blok3D) => (z.groep === "plateau" ? (z.stuk ?? z.id).replace(/\.laag\d+/, ".lagen") : z.groep === "arm" ? z.id.replace(/\.\d+$/, ".lagen") : (z.stuk ?? z.id));
        for (const z of doel) platen.set(plaatVan(z), [...(platen.get(plaatVan(z)) ?? []), z]);
        const mist = [...platen].filter(([, zs]) => !panelen.some((p) => opBlokken(p.punten, zs, true) >= 0.5)).map(([id]) => id);
        if (mist.length) uit.push(`${fmt(b)}: vel ${vel} ligt niet op ${mist.join(", ")} (doel: ${groot.doel!.join(", ")})`);
      }
    }
  }
  return uit;
}

/** BC20: het zijvlak van een plaat waar een strookhelft op ligt. */
function vlakOnder(strook: Blok3D, plaat: Blok3D): number | undefined {
  for (const a of vlakkenEenKeer(strook)) for (const f of vlakkenEenKeer(plaat)) {
    if (dot(a.normaal, f.normaal) > -0.999) continue;
    if (Math.abs(dot(f.normaal, a.punten[0]!) - dot(f.normaal, f.punten[0]!)) > 0.6) continue;
    if (doorsnedeOppervlak(a.punten, f.punten, f.normaal) > 1) return f.index;
  }
  return undefined;
}

/** BB15, N49 (V990; O-097-82): alleen bij de Vleugelkubus komt de strook op papier: op het buitenvel van de middenbak, en daar altijd. */
const STROOK_OP_PAPIER: Readonly<Record<string, string>> = { d4: "middenbak.buiten" };

/**
 * BC20, BB15, BB16, BV5: een scharnierstrook wordt niet gelegd op een vlak dat al bekleed is. Eén melding per stap. Bij de D4 (V990) moet
 * het buitenvel van de middenbak er juist al zitten: komt het pas na de strook, dan is dat ook een fout.
 */
export function bc20(m: Beeldmodel, ctx: Pick<ControleContext, "staat"> & { r: Pick<TemplateResultaat, "linnenScharnieren"> & Partial<Pick<TemplateResultaat, "template">> }): string[] {
  const opPapier = STROOK_OP_PAPIER[ctx.r.template ?? ""];
  const uit = new Set<string>();
  for (const s of m.stappen) {
    const voor = ctx.staat[s.nummer - 1];
    if (!voor) continue;
    for (const b of s.beelden) {
      // (alleen in een beeld waarin de strook gelegd wordt: bij dichtklappen beweegt een strook mee met zijn plaat)
      if (!/strook/i.test(b.zin.sleutel)) continue;
      for (const sch of ctx.r.linnenScharnieren ?? []) {
        const helften = sch.stroken.map((x) => b.delen.find((d) => d.blok.id === x.id && d.rol === "actie")?.blok);
        if (helften.some((h) => !h)) continue;
        helften.forEach((helft, i) => {
          const plaat = b.delen.find((d) => d.blok.id === sch.platen[i])?.blok;
          const index = plaat ? vlakOnder(helft!, plaat) : undefined;
          const mat = plaat && index !== undefined ? voor.materiaal.get(`${plaat.id}#${index}`) : undefined;
          if (opPapier && plaat && index !== undefined) {
            // (heeft de middenbak geen buitenpapier, dan ligt de strook op het karton)
            const komt = ctx.staat.at(-1)?.materiaal.get(`${plaat.id}#${index}`);
            if (!mat && komt?.vlak === opPapier) uit.add(`stap ${s.nummer}: strook ${sch.id} ligt op ${plaat.id} vóór vlak ${opPapier} (stap ${komt.stap})`);
            if (mat?.vlak === opPapier) return;
          }
          if (mat) uit.add(`stap ${s.nummer}: strook ${sch.id} ligt op ${plaat!.id}, al bekleed in stap ${mat.stap} (vlak ${mat.vlak})`);
        });
      }
    }
  }
  return [...uit];
}

/** BC21, N39, N40: een beeld met het symbool lijm heeft een lijmvlak; elk beeld heeft een actiedeel (behalve controleren en klaar). */
export function bc21(m: Beeldmodel, ctx: { stappen: Pick<HStap, "nummer" | "soort">[] }): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    const klaar = ctx.stappen.find((x) => x.nummer === s.nummer)?.soort === "klaar";
    for (const b of s.beelden) {
      if (b.symbolen.some((x) => x.soort === "lijm") && b.lijm.length === 0 && !b.papier.some((p) => p.lijm)) uit.push(`${fmt(b)}: symbool lijm zonder lijmvlak`);
      const actie = b.delen.some((d) => d.rol === "actie") || b.papier.some((p) => p.actie);
      if (!actie && b.soort !== "controleren" && !klaar) uit.push(`${fmt(b)}: geen actiedeel (${b.soort})`);
    }
  }
  return uit;
}

/** BC22, TS1: een zin heeft ten hoogste 15 woorden en past in 2 regels (`regels` = het aantal regels in het smalste kader). */
// HS7, V128 (bouwplan 0.8.7): ook de Engelse zin (`tekstEn`), als die er is
export function bc22(m: Beeldmodel, tekst: (t: Tekst) => string, regels?: (zin: string) => number, tekstEn?: (t: Tekst) => string): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    if (b.vanAchter) continue;
    for (const [taal, f] of [["", tekst], ["en: ", tekstEn]] as const) {
      if (!f) continue;
      const z = f(b.zin);
      const n = z.split(/\s+/).length;
      if (n > 15) uit.push(`${fmt(b)}: ${taal}${n} woorden: "${z}"`);
      else if (regels && regels(z) > 2) uit.push(`${fmt(b)}: ${taal}${regels(z)} regels: "${z}"`);
    }
  }
  return uit;
}

/** BC23, BT6: vouwen heeft een pijl; plaatsen en schuiven hebben een pijl of richtlijnen. */
// VT1 (0.9.0): het vouwsymbool heeft zijn eigen boogpijl: een vouwbeeld met een vouwsymbool heeft een pijl
export function bc23(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    if (b.soort === "vouwen" && b.pijlen.length === 0 && !b.vouwen?.length) uit.push(`${fmt(b)}: vouwen zonder pijl`);
    // O-093-14, BT6 (V897; antwoord 13a vi van STOP 2): een deel op de tafel leggen of zetten heeft geen pijl (een lezer las de
    // korte pijl omlaag als "druk aan"). Alleen zo'n beeld mag zonder, en dan ligt het deel ook echt op de tafel
    if (b.neerleggen) {
      const laagste = (ds: Beeld["delen"]) => Math.min(...ds.map((d) => Math.min(...hoekenVan(d.blok).map((p) => p[1]))));
      if (b.pijlen.length) uit.push(`${fmt(b)}: op de tafel leggen met een pijl`);
      if (b.soort !== "plaatsen" || !b.delen.some((d) => d.rol === "actie") || Math.abs(laagste(b.delen.filter((d) => d.rol === "actie")) - laagste(b.delen)) > 0.1) uit.push(`${fmt(b)}: het deel ligt niet op de tafel`);
      continue;
    }
    if ((b.soort === "plaatsen" || b.soort === "schuiven") && b.pijlen.length === 0 && b.richtlijnen.length === 0) uit.push(`${fmt(b)}: ${b.soort} zonder pijl en zonder richtlijnen`);
  }
  return uit;
}

/** BC27: wat de controle nodig heeft om te weten wat vastzit. */
export interface VastGegevens {
  onderdelen: Pick<Onderdeel, "id" | "soort" | "blokken">[];
  samenvoegingen: Pick<Samenvoeging, "id" | "delen" | "verbinding" | "plakt">[];
  /** De blokken in de gesloten stand. */
  dicht: Blok3D[];
  /** De blokken die om een scharnier draaien. */
  draait: ReadonlySet<string>;
}

const kernVan = (b: Blok3D): Vec3 => midden(hoekenVan(b));

/**
 * BC27, HM3: twee onderdelen die met lijm of als inzet zijn samengevoegd, staan in elk later beeld in dezelfde
 * onderlinge stand als in de gesloten doos (± 1 mm tussen de middens van hun blokken). Gemeten op blokken die elkaar
 * in de gesloten doos raken. De platen van een kast en draaiende delen tellen niet mee (zij bewegen na het samenvoegen).
 */
export function bc27(m: Beeldmodel, g: VastGegevens, tol = 1): string[] {
  const uit: string[] = [];
  const dicht = new Map(g.dicht.map((b) => [b.id, kernVan(b)]));
  // HL8: alleen blokken die elkaar in de gesloten doos raken (het schot en zijn eigen bak; niet het schot van bak 1 en
  // de wand van bak 2: die zitten niet aan elkaar vast)
  const doosPer = new Map(g.dicht.map((b) => [b.id, doos(b)]));
  const raaktDicht = (a: string, b: string) => {
    const [p, q] = [doosPer.get(a), doosPer.get(b)];
    return !!p && !!q && [0, 1, 2].every((i) => p.max[i]! >= q.min[i]! - 1.5 && q.max[i]! >= p.min[i]! - 1.5);
  };
  const van = new Map<string, string>();
  for (const x of g.onderdelen) if (x.soort !== "kast") for (const b of x.blokken) van.set(b, x.id);
  const groep = new Map(g.onderdelen.map((x) => [x.id, x.id]));
  const wortel = (id: string): string => (groep.get(id) === id || !groep.has(id) ? id : wortel(groep.get(id)!));
  const afstand = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (const s of m.stappen) {
    for (const b of s.beelden) {
      // (KH5a: van een afgesneden wand het hele blok)
      const karton = b.delen.map((d) => d.vol ?? d.blok).filter((z) => z.materiaal === "karton" && !z.volgt && !isStrook(z));
      const los = new Set<string>();
      for (let i = 0; i < karton.length; i++) for (let j = i + 1; j < karton.length; j++) {
        const [p, q] = [karton[i]!, karton[j]!];
        const [xp, xq] = [van.get(p.id), van.get(q.id)];
        if (!xp || !xq || xp === xq || wortel(xp) !== wortel(xq) || g.draait.has(p.id) || g.draait.has(q.id)) continue;
        const [dp, dq] = [dicht.get(p.id), dicht.get(q.id)];
        if (dp && dq && raaktDicht(p.id, q.id) && Math.abs(afstand(kernVan(p), kernVan(q)) - afstand(dp, dq)) > tol) los.add([xp, xq].sort().join(" en "));
      }
      for (const x of los) uit.push(`${fmt(b)}: ${x} zitten vast aan elkaar, maar staan los van elkaar`);
    }
    const sv = g.samenvoegingen.find((x) => s.id === `samen.${x.id}`);
    // SI3, V606 (0.9.6, stap E): een geplakt bord hoort bij zijn drager (dezelfde soort kan op meer frontplaten zitten)
    if (sv?.plakt) for (const e of sv.plakt.exemplaren) for (const id of e.blokken) van.set(id, van.get(e.drager) ?? sv.delen[0]!);
    else if (sv && (sv.verbinding === "lijm" || sv.verbinding === "inzet")) {
      const w = wortel(sv.delen[0]!);
      for (const d of sv.delen.slice(1)) groep.set(wortel(d), w);
    }
  }
  return uit;
}

/** BC27: de gegevens uit het resultaat van een template. */
export function vastGegevens(ctx: Pick<ControleContext, "r" | "vlakken">): VastGegevens {
  const { onderdelen, samenvoegingen } = onderdelenVan(ctx.r, ctx.vlakken);
  return { onderdelen, samenvoegingen, dicht: standVan(ctx.r, { open: 0, lades: {}, deksel: 0 }, handleidingBlokken(ctx.r)), draait: new Set((ctx.r.scharnieren ?? []).flatMap((s) => s.blokken)) };
}

/** BC29: een beeld legt ten hoogste één losse plaat op een vel (elk schot heeft zijn eigen vel). De zin noemt de platen (wat aan een plaat vastzit en meebeweegt, telt niet: N52). */
export function bc29(m: Beeldmodel): string[] {
  return alleBeelden(m)
    .map((b) => ({ b, platen: b.zin.sleutel === "beeld.plaatOpVel" ? (b.beweging?.actie ?? []).filter((id) => (b.noemt ?? []).includes(id.replace(/\d+[a-z]?$/, "")) || (b.noemt ?? []).includes(id)) : [] }))
    .filter((x) => x.platen.length > 1)
    .map((x) => `${fmt(x.b)}: ${x.platen.join(", ")} samen op één vel`);
}

/** BC30: de soorten onderdelen die uit losse platen bestaan of zelf scharnieren (hun stappen tekenen de platen los of plat). */
const LOS: ReadonlySet<string> = new Set(["kast", "schotten", "steun", "plaat", "legplank"]);

/**
 * BC30, HM3, WS (N52): in een stap van een onderdeel (bekleden, lusje, sluiting) staat elk onderdeel dat er al aan
 * vastzit (lijm, inzet of linnen; niet een schuifverbinding) in elk beeld. Losse platen en een kast tellen niet als
 * het onderdeel van de stap.
 */
export function bc30(m: Beeldmodel, g: { onderdelen: Pick<Onderdeel, "id" | "soort" | "blokken">[]; samenvoegingen: Pick<Samenvoeging, "id" | "delen" | "verbinding" | "plakt">[]; stappen: Pick<HStap, "nummer" | "soort" | "onderdeel">[]; karton: ReadonlySet<string> }): string[] {
  const uit: string[] = [];
  const groep = new Map(g.onderdelen.map((x) => [x.id, x.id]));
  const wortel = (id: string): string => (groep.get(id) === id || !groep.has(id) ? id : wortel(groep.get(id)!));
  for (const s of m.stappen) {
    const hs = g.stappen.find((x) => x.nummer === s.nummer);
    const eigen = hs?.onderdeel ? g.onderdelen.find((x) => x.id === hs.onderdeel) : undefined;
    if (eigen && hs && hs.soort !== "bouw") {
      for (const b of s.beelden) {
        if (b.fout) continue;
        // H28, PN3, MF3 (0.9.0): een beeld van een ander onderdeel (`werkstuk`, zoals BC10): dan telt dát onderdeel
        const van = b.werkstuk !== undefined ? g.onderdelen.find((x) => x.id === b.werkstuk) : eigen;
        if (!van || LOS.has(van.soort)) continue;
        const vast = g.onderdelen.filter((x) => x.id !== van.id && wortel(x.id) === wortel(van.id));
        const heeft = new Set(b.delen.map((d) => d.blok.id));
        const mist = vast.filter((x) => x.blokken.some((id) => g.karton.has(id)) && !x.blokken.some((id) => g.karton.has(id) && heeft.has(id))).map((x) => x.id);
        if (mist.length) uit.push(`${fmt(b)}: ${mist.join(", ")} zit vast aan ${van.id}, maar staat niet in het beeld`);
      }
    }
    const sv = g.samenvoegingen.find((x) => s.id === `samen.${x.id}`);
    // SI3, V606 (0.9.6, stap E): een geplakt bord zit vast aan zijn drager, niet aan de andere dragers van dezelfde soort bord
    if (sv && sv.verbinding !== "schuif" && !(sv.plakt && g.samenvoegingen.filter((y) => y.delen.at(-1) === sv.delen.at(-1)).length > 1)) {
      const w = wortel(sv.delen[0]!);
      for (const d of sv.delen.slice(1)) groep.set(wortel(d), w);
    }
  }
  return uit;
}

/**
 * BC31, HM3 (N57): het werkstuk rust op een vlak. Het karton dat niet beweegt (geen actiedeel van een beweging, geen
 * geest) raakt de tafel met een vlak: de laagste punten (± 0,5 mm) liggen niet op één lijn en beslaan ten minste
 * 100 mm². Een doos die op een rand of een hoek staat (een bak die scheef onder zijn klep hangt), kan niemand zo
 * neerzetten.
 */
export function bc31(m: Beeldmodel): string[] {
  const uit: string[] = [];
  // RS5, V617 (0.9.6, stap F): de hoekpunten van elk blok één keer (veel beelden delen hun blokken)
  const klaar = new WeakMap<Blok3D, Vec3[]>();
  const hoekpunten = (b: Blok3D): Vec3[] => {
    let p = klaar.get(b);
    if (!p) klaar.set(b, (p = vlakkenEenKeer(b).flatMap((v) => v.punten)));
    return p;
  };
  for (const b of alleBeelden(m)) {
    if (b.vanAchter || b.fout) continue;
    const los = new Set(b.beweging?.actie ?? []);
    // 27.31, SI2 (0.9.6, V537): de voetjes tellen mee, ook gekochte: de doos staat op de voetjes (de grens blijft 100 mm²)
    const karton = b.delen.filter((d) => ((d.blok.materiaal === "karton" && !d.blok.volgt) || d.blok.groep === "voetje") && !d.geest && !los.has(d.blok.id));
    if (!karton.length) continue;
    const punten = karton.flatMap((d) => hoekpunten(d.vol ?? d.blok));
    const laag = Math.min(...punten.map((p) => p[1]));
    // (elk punt van een blok hoort bij drie vlakken: één keer, op de plaats van het eerste; de verste twee blijven dezelfde)
    const al = new Set<string>();
    const onder = punten.filter((p) => {
      if (p[1] >= laag + 0.5) return false;
      const k = `${p[0]},${p[2]}`;
      return !al.has(k) && !!al.add(k);
    });
    // (de omhullende rechthoek van de laagste punten langs hun langste richting: lengte × breedte)
    let ver: [Vec3, Vec3, number] = [onder[0]!, onder[0]!, 0];
    for (const p of onder) for (const q of onder) {
      const d = Math.hypot(p[0] - q[0], p[2] - q[2]);
      if (d > ver[2]) ver = [p, q, d];
    }
    const [p0, q0, lengte] = ver;
    const breedte = lengte < 1e-6 ? 0 : Math.max(...onder.map((p) => Math.abs((p[0] - p0[0]) * (q0[2] - p0[2]) - (p[2] - p0[2]) * (q0[0] - p0[0])) / lengte));
    // N57 d, BR4: een plat vel met lijm ligt op de tafel (± 6 mm: de dikte van een plaat of een stapel vellen)
    const vel = b.papier.filter((p) => p.actie && p.lijm && !p.geest);
    if (b.soort === "lijmen" && vel.length) {
      const ys = vel.flatMap((p) => p.punten.map((q) => q[1]));
      const laagAlles = Math.min(...b.delen.filter((d) => d.blok.materiaal === "karton" && !d.geest).flatMap((d) => hoekpunten(d.vol ?? d.blok).map((q) => q[1])));
      if (Math.max(...ys) - Math.min(...ys) <= 0.5 && Math.abs(Math.min(...ys) - laagAlles) > 6) uit.push(`${fmt(b)}: het platte vel ligt ${Math.round(Math.min(...ys) - laagAlles)} mm boven de tafel`);
    }
    if (lengte * breedte < 100) uit.push(`${fmt(b)}: het werkstuk staat op een ${lengte < 5 ? "punt" : "rand"} (${[...new Set(karton.filter((d) => vlakkenEenKeer(d.vol ?? d.blok).some((v) => v.punten.some((p) => p[1] < laag + 0.5))).map((d) => d.blok.code || d.blok.id))].join(", ")})`);
  }
  return uit;
}

/**
 * BC32 (plan 0.8.1, P4; O7, WS5): geplakt papier blijft. Een paneel dat aan het eind van zijn stap op een zijvlak ligt
 * dat daarna geen kleur van dat papier heeft (een omslag op een ander zijvlak dan die van het vlak), staat in elk later
 * beeld waarin zijn blok vol getekend is. Tot een latere stap dat zijvlak bekleedt. Eén melding per beeld.
 */
export function bc32(m: Beeldmodel, ctx: Pick<ControleContext, "staat">): string[] {
  const uit: string[] = [];
  const los = new Map<string, { blok: string; index: number; stap: number; maat: string }>();
  for (const s of m.stappen) {
    for (const b of s.beelden) {
      if (b.fout || los.size === 0) continue;
      const ids = new Set(b.papier.map((p) => p.id));
      // (heel getekend, in hetzelfde eigen stelsel als toen het paneel geplakt werd: zie `maatVan`)
      const vol = new Set(b.delen.filter((d) => !d.geest && !d.doorsnede).map((d) => `${d.blok.id}|${maatVan(d.blok)}`));
      // (een vel van dit beeld op hetzelfde zijvlak dekt het oude paneel af)
      const gedekt = gedekteVlakken(b);
      const mis = [...los].filter(([id, x]) => x.stap < s.nummer && vol.has(`${x.blok}|${x.maat}`) && !ids.has(id) && !gedekt.has(`${x.blok}#${x.index}`));
      if (mis.length) uit.push(`${fmt(b)}: ${mis.length} geplakte panelen ontbreken (${[...new Set(mis.map(([id]) => id.split(":")[0]))].join(", ")})`);
    }
    const na = ctx.staat[s.nummer];
    // (een latere stap bekleedt het zijvlak: het paneel zit eronder)
    for (const [id, x] of los) if ((na?.materiaal.get(`${x.blok}#${x.index}`)?.stap ?? 0) >= s.nummer) los.delete(id);
    const eind = [...s.beelden].reverse().find((b) => !b.fout && !b.vanAchter && b.papier.some((p) => !p.geest));
    if (!eind) continue;
    for (const p of eind.papier) {
      // (PH-095-17, V742: de rest van een ouder vel ligt op een zijvlak dat al bekleed is: het telde nooit mee)
      if (p.rand || p.geest || p.punten.length < 3 || oppervlak3(p.punten) < 20) continue;
      const v = vlakOnderPaneel(p.punten, eind.delen);
      if (v && !na?.materiaal.has(`${v.blok.id}#${v.index}`)) los.set(p.id, { blok: v.blok.id, index: v.index, stap: s.nummer, maat: maatVan(v.blok) });
    }
  }
  return uit;
}

/**
 * BC33 (A9 van de analyse; LY3b, SH1a; plan 0.8.1, P5, O11): de tekening vult ten minste 40 % van de breedte of van de
 * hoogte van het tekengebied van haar kader. Een beeld met een eigen schaal (SH1b, SH1c) telt ook; een beeld op
 * schaal 1:1 niet (groter tekent de handleiding niet).
 */
export function bc33(m: Beeldmodel, grens = VUL_MIN): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    // (schaal 1:1 is de grootste schaal van SH1a: een klein deel op ware grootte is geen fout)
    if (!b.schaal || !b.raster || b.schaal >= 1) continue;
    const mp = maatOpPapier(b);
    const tg = tekenGebied({ x: 0, y: 0, b: b.raster.b, h: b.raster.h });
    const vul = Math.max((mp.w * b.schaal) / tg.b, (mp.h * b.schaal) / tg.h);
    if (vul < grens) uit.push(`${fmt(b)}: ${Math.round(vul * 100)} % van het tekengebied`);
  }
  return uit;
}

/**
 * BC25 (SH3, plan 0.8.1 P5, O10): de loep toont het detail van de handeling. In de cirkel van de loep staat een maat
 * (beide einden) of een actiedeel (ten minste 2 mm op papier in de loep). En de loep is kleiner dan de tekening: een
 * loep die het hele beeld toont, is geen detail.
 */
export function bc25(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    const l = b.loep;
    if (!l || b.schaal === undefined) continue;
    const maat = b.maten.some((x) => [x.van, x.naar].every((p) => Math.hypot(p[0] - l.midden[0], p[1] - l.midden[1], p[2] - l.midden[2]) <= l.straal * 1.05));
    const c = projecteer(matPunt(KIJK_MAT[b.camera], l.midden));
    // 2 mm op papier in de loep = 2 / (vergroting × schaal) in de wereld
    const marge = 2 / (l.vergroting * b.schaal);
    const actie = veelhoekenVan(b).some((v) => v.actie && afstandTotVeelhoek(c, inCamera(v, b.camera).punten.map(projecteer)) <= l.straal - marge);
    if (!maat && !actie) uit.push(`${fmt(b)}: de loep toont geen actiedeel en geen maat`);
    const mp = maatOpPapier(b);
    if (Math.max(mp.w, mp.h) <= 2 * l.straal) uit.push(`${fmt(b)}: de loep (${Math.round(2 * l.straal)} mm) is groter dan de tekening (${Math.round(Math.max(mp.w, mp.h))} mm)`);
  }
  return uit;
}

/**
 * BC34 (RC1b; plan 0.8.1 P6, O16): een skeletstap legt geen deel "klaar". Een deel dat niets raakt, is een fout van
 * het recept. Uitzondering: de tweede plaat van de middendriehoek van D2 (de template zegt dat hij los blijft).
 */
export function bc34(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const s of m.stappen) {
    if (s.id.startsWith("middendriehoek.")) continue;
    for (const b of s.beelden) if (b.zin.sleutel === "beeld.losDeel") uit.push(`stap ${s.nummer} (${s.id}), ${fmt(b)}: ${(b.noemt ?? []).join(", ")} raakt niets en wordt klaargelegd`);
  }
  return uit;
}

/**
 * BC35 (HS21, bouwplan 0.8.8): elk symbool, elke pijlsoort en elk materiaal (staal) van de beelden staat in de legenda
 * van de handleiding. De legenda tekent `legendaInhoud`; deze controle leest dezelfde lijst.
 */
export function bc35(m: Beeldmodel): string[] {
  const g = gebruiktInBeelden(m);
  const l = legendaInhoud(m);
  return [
    ...g.symbolen.filter((x) => !l.symbolen.includes(x)).map((x) => `symbool ${x} staat niet in de legenda`),
    ...g.pijlen.filter((x) => !l.pijlen.includes(x)).map((x) => `pijl ${x} staat niet in de legenda`),
    ...g.stalen.filter((x) => !l.stalen.includes(x)).map((x) => `materiaal ${x} staat niet in de legenda`),
    // HT4 (0.9.0, V247): het staal vouwkarton heeft de streepjes van de beelden: het neemt het materiaal van het
    // vouwkarton in de beelden (rol "vouwkarton": de tekenlaag geeft die rol altijd streepjes)
    ...(l.stalen.includes("vouwkarton") && vouwkartonMateriaal(m)?.rol !== "vouwkarton" ? ["het staal vouwkarton heeft geen streepjes (geen vouwkarton in de beelden)"] : []),
    // VT1 d (0.9.0): het vouwsymbool
    ...(g.vouw && !l.vouw ? ["het vouwsymbool staat niet in de legenda"] : []),
    // V904 (0.9.7; vraag 9 en 10; W17): de tekens met een eigen regel, in beide richtingen (een regel zonder teken is ook fout)
    ...g.tekens.filter((x) => !l.tekens.includes(x)).map((x) => `teken ${x} staat niet in de legenda`),
    ...l.tekens.filter((x) => !g.tekens.includes(x)).map((x) => `teken ${x} staat in de legenda maar niet in een beeld`),
  ];
}

/** BC36 (HS22, V209): elk proefbeeld heeft het symbool "controleer" (rechtsboven, als eerste); geen ander beeld heeft het. */
export function bc36(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    const proef = isProefZin(b.zin.sleutel, HERZIEN.includes(m.template));
    const heeft = b.symbolen.some((x) => x.soort === "controleer");
    if (proef && b.symbolen[0]?.soort !== "controleer") uit.push(`${fmt(b)}: proef (${b.zin.sleutel}) zonder het symbool "controleer"`);
    if (!proef && heeft) uit.push(`${fmt(b)}: het symbool "controleer" zonder proef (${b.zin.sleutel})`);
  }
  return uit;
}

/**
 * BC37 (HS23, bouwplan 0.8.8, blinde lezer H-2, B-7, I-3, G-5): elk einde van een maatlijn ligt op een getekende lijn:
 * een rand van een vlak (karton of papier, geen geest), de omtrek van een lijmstrook, een richtlijn of een middenlijn, binnen 0,5 mm op papier (zoals de
 * lezer het ziet: de afstand in de tekening); of in het midden van een getekende omtrek (de inkeping van een magneet: de richtlijnen die samen een gesloten lijn vormen).
 * Een maat van 0 (een aanslag, "tegen de rug") en een maat die op papier korter is dan 0,3 mm (niet getekend) tellen niet.
 */
export function bc37(m: Beeldmodel): string[] {
  const fouten: string[] = [];
  type Q = { x: number; y: number };
  const afstand = (p: Q, a: Q, b: Q): number => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
    return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy);
  };
  for (const b of alleBeelden(m)) {
    if (!b.maten.length) continue;
    const s = b.schaal ?? 1;
    const km = KIJK_MAT[b.camera];
    // op papier (mm): de projectie van de camera maal de schaal
    const P = (p: Vec3): Q => {
      const q = projecteer(matPunt(km, p));
      return { x: q.x * s, y: q.y * s };
    };
    const grens = 0.5;
    const randen: [Q, Q][] = [];
    for (const v of veelhoekenVan(b)) if (!v.geest) {
      const q = v.punten.map(P);
      q.forEach((p, i) => randen.push([p, q[(i + 1) % q.length]!]));
    }
    const lijnen: [Q, Q][] = [...b.richtlijnen, ...(b.middenlijnen ?? [])].map((r) => [P(r.van), P(r.naar)]);
    // de omtrek van een lijmstrook (N40) is getekend
    for (const l of b.lijm) if (l.punten) {
      const q = l.punten.map(P);
      q.forEach((p, i) => randen.push([p, q[(i + 1) % q.length]!]));
    }
    // de omtrekken: richtlijnen die aan elkaar sluiten (gedeelde einden), met het midden van hun hoeken
    const groep = b.richtlijnen.map((_, i) => i);
    const wortel = (i: number): number => (groep[i] === i ? i : (groep[i] = wortel(groep[i]!)));
    const zelfde = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.01;
    b.richtlijnen.forEach((r, i) => b.richtlijnen.forEach((o, j) => {
      if (j > i && [r.van, r.naar].some((p) => zelfde(p, o.van) || zelfde(p, o.naar))) groep[wortel(i)] = wortel(j);
    }));
    const midden: Q[] = [];
    for (const w of new Set(b.richtlijnen.map((_, i) => wortel(i)))) {
      const leden = b.richtlijnen.filter((_, i) => wortel(i) === w);
      if (leden.length < 3) continue;
      const pt = leden.map((r) => r.van);
      midden.push(P([pt.reduce((t, p) => t + p[0], 0) / pt.length, pt.reduce((t, p) => t + p[1], 0) / pt.length, pt.reduce((t, p) => t + p[2], 0) / pt.length]));
    }
    // (een beeld met een loep tekent geen maat in de loep en geen maat onder 8 mm op papier: teken/beeld.ts)
    const inLoep = (x: BeeldMaat) => !!b.loep && [x.van, x.naar].every((p) => Math.hypot(p[0] - b.loep!.midden[0], p[1] - b.loep!.midden[1], p[2] - b.loep!.midden[2]) <= b.loep!.straal * 1.05);
    for (const x of b.maten) {
      if (x.waarde === 0 || x.tegen) continue;
      if (b.loep && !x.toon && (inLoep(x) || x.waarde * s < 8)) continue; // (V636 (2): een maat met `toon` staat in het beeld zelf)
      if (Math.hypot(x.naar[0] - x.van[0], x.naar[1] - x.van[1], x.naar[2] - x.van[2]) * s < (x.toon ? TOON_KORT : 0.3)) continue;
      for (const [eind, w] of [["begin", x.van], ["einde", x.naar]] as const) {
        const p = P(w);
        const op = [...randen, ...lijnen].some(([a, c]) => afstand(p, a, c) <= grens) || midden.some((c) => Math.hypot(p.x - c.x, p.y - c.y) <= grens);
        if (!op) fouten.push(`beeld ${b.id}: maat ${x.naam} (${Math.round(x.waarde * 10) / 10}): ${eind} ligt niet op een getekende lijn`);
      }
    }
  }
  return fouten;
}

/**
 * BC40 (HS28, bouwplan 0.8.8; V211): de pijlen van delen van een vel die in één beeld over elkaar komen, hebben een
 * nummer; het deel dat onder ligt (eerder in het papier van het beeld) heeft het lagere nummer. De nummers zijn 1 … n.
 * Een pijl zonder volgorde heeft geen nummer.
 */
export function bc40(m: Beeldmodel): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    // VT1 (0.9.0): op een herzien-kaart draagt het vouwsymbool het nummer van de boogpijl; het telt hier als pijl
    const pijlen: { soort: string; naar: Vec3; nummer?: number }[] = [...b.pijlen, ...(b.vouwen ?? []).map((v) => ({ soort: "boog", naar: v.paneel, nummer: v.nummer }))];
    const naam = (i: number) => (i < b.pijlen.length ? `pijl ${i + 1}` : `vouw ${i - b.pijlen.length + 1}`);
    const bij = pijlen.map((p) => (p.soort === "boog" ? paneelVanPijl(b, p.naar) : undefined));
    const paren: [number, number][] = [];
    for (let i = 0; i < bij.length; i++) for (let j = i + 1; j < bij.length; j++) {
      const [pi, pj] = [bij[i], bij[j]];
      if (pi !== undefined && pj !== undefined && pi !== pj && overElkaar(b.papier[pi]!.punten, b.papier[pj]!.punten)) paren.push(pi < pj ? [i, j] : [j, i]);
    }
    const moet = new Set(paren.flat());
    pijlen.forEach((p, i) => {
      if (moet.has(i) && p.nummer === undefined) uit.push(`beeld ${b.id}: ${naam(i)} komt over een ander deel en heeft geen nummer`);
      if (!moet.has(i) && p.nummer !== undefined) uit.push(`beeld ${b.id}: ${naam(i)} heeft een nummer zonder volgorde`);
    });
    const nrs = pijlen.flatMap((p) => (p.nummer === undefined ? [] : [p.nummer])).sort((x, y) => x - y);
    if (nrs.some((n, i) => n !== i + 1)) uit.push(`beeld ${b.id}: de nummers van de pijlen zijn niet 1 … ${nrs.length}`);
    for (const [onder, boven] of paren) {
      const [a, c] = [pijlen[onder]!.nummer, pijlen[boven]!.nummer];
      if (a !== undefined && c !== undefined && a > c) uit.push(`beeld ${b.id}: ${naam(boven)} (boven) heeft een lager nummer dan ${naam(onder)} (onder)`);
    }
  }
  return uit;
}

/**
 * BC38 (HS25, bouwplan 0.8.8): elk kartondeel dat te zien is en geen geest is, heeft zijn code in het beeld. "Te zien":
 * `teZien`: ten minste CODE_OPP mm² op papier, of een klein deel dat (bijna) vrij ligt (CODE_MIN, CODE_HEEL); papier niet
 * meegeteld (een code staat ook op het karton onder vast papier, BT12a).
 * De stukken van één plaat (OP2) delen één code: het stuk met de code moet zelf te zien zijn. Een code in `codeNaast`
 * staat altijd in het beeld (V125).
 */
export function bc38(m: Beeldmodel, raster = 160): string[] {
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    if (b.schaal === undefined) continue;
    // V224: wat uit een gat valt (groep "uitgesneden") is geen deel van de doos. V223 (MH5, blinde lezer 0.8.5): een
    // steun die de bak niet draagt, heeft bewust geen code ("tot op de steunen"). V225: een mal (DR4) is gereedschap
    // van restkarton, geen deel: hij heeft zijn naam (BT13), geen code; de pen van een sluiting en een deel dat een
    // ander volgt hebben geen code, zoals in `delenVan`
    // V636 (3) (0.9.6, stap G): de priem is gereedschap, zoals de mal: geen code, wel zijn naam. Zonder die naam in het
    // beeld (`namen`, rol "priem") telt hij als een deel zonder code
    // V637 (3): de priem is een naald aan een heft; de naam wijst naar het heft en geldt voor de hele priem
    const priemMetNaam = (d: Beeld["delen"][number]) => (d.blok.groep === "priem" || d.blok.groep === "gereedschap") && !!b.namen?.some((x) => (x.rol === "priem" || d.blok.groep === "gereedschap" /* 27.35, BO18: elk ander gereedschap met zijn naam */) && x.blokken.some((id) => id === d.blok.id || id === `${d.blok.id}.heft`));
    // O-096-74 (3) (V895): een andere bak van de toren in "Lijm bak 2 in helft B" heet "bak 1": alleen met rol "bakNr",
    // alleen de platen van precies die laag, nooit een actiedeel, en alleen in een beeld dat een bak lijmt
    const bakMetNaam = (d: Beeld["delen"][number]) => d.rol !== "actie" && /^beeld\.laagIn/.test(b.zin.sleutel) && !!b.namen?.some((x) => x.rol === "bakNr" && x.nr !== undefined && vanLaag(x.nr, d.blok.id) && x.blokken.includes(d.blok.id));
    const karton = b.delen.filter((d) => d.blok.materiaal === "karton" && !isStrook(d.blok) && !d.geest && !d.blok.volgt && !priemMetNaam(d) && !bakMetNaam(d) && !["uitgesneden", "mal", "pen"].includes(d.blok.groep) && !(d.blok.groep === "steun" && !d.code && d.rol !== "gastheer"));
    if (!karton.length) continue;
    const opp = zichtbaarKarton(b, raster);
    const eigen = eigenKarton(b);
    const zien = (d: (typeof karton)[number]) => teZien(opp.get(d.blok.id) ?? 0, eigen.get(d.blok.id) ?? 0);
    const groepen = new Map<string, typeof karton>();
    for (const d of karton) groepen.set(d.blok.stuk ?? d.blok.id, [...(groepen.get(d.blok.stuk ?? d.blok.id) ?? []), d]);
    const naast = new Set(b.codeNaast ?? []);
    // BT13: een actiedeel zonder code heeft de naam van het beeld (`actieNaam`, een P-code of de code van de inzet)
    const naam = b.actieNaam?.code;
    for (const [sleutel, ds] of groepen) {
      // te zien: het grootste stuk van de plaat (de tekening zet een code op één stuk, zoals hier gemeten)
      const totaal = Math.max(...ds.map((d) => opp.get(d.blok.id) ?? 0));
      if (!ds.some(zien)) continue;
      if (ds.some((d) => d.code && (zien(d) || naast.has(d.code)))) continue;
      if (naam && ds.every((d) => d.rol === "actie" || d.blok.code === naam) && b.delen.every((d) => d.rol !== "actie" || !d.code)) continue;
      // HS25 (K-7): het vel op de plaat draagt haar code: het rollabel "plaat KL1", of "op KL1" (BR1a)
      const ids = new Set(ds.map((d) => d.blok.id));
      if (b.papier.some((p) => !p.kaal && !p.vastOp && !p.geest && ((p.op && ds.some((d) => d.blok.code === p.op)) || (p.rol === "plaat" && !p.op && p.doel?.some((id) => ids.has(id)))))) continue;
      const code = ds.find((d) => d.code)?.code ?? ds.map((d) => d.blok.code).find((c) => c);
      uit.push(`${fmt(b)}: ${code ? `de code ${code} staat op een stuk dat niet te zien is` : "een deel zonder code"} (${sleutel}, ${Math.round(totaal)} mm² te zien)`);
    }
  }
  return uit;
}

/** Plan 0.8.1: de extra controles; per code de fouten. `regels` = het aantal regels van een zin in het smalste kader (BC22). */
/**
 * De extra controles. `regels` (BC22) en `labels` (BC39) komen van de tekenlaag (de kern kent geen SVG); zonder `labels`
 * blijft BC39 leeg.
 */
export function beeldcontroleExtra(m: Beeldmodel, ctx: ControleContext, regels?: (zin: string) => number, labels?: (m: Beeldmodel) => string[]): Record<BcExtra, string[]> {
  return {
    BC2b: bc2b(m),
    BC3x: bc3x(m),
    BC17: bc17(m, ctx),
    BC18: bc18(m),
    BC19: bc19(m),
    BC20: bc20(m, ctx),
    BC21: bc21(m, ctx),
    BC22: bc22(m, ctx.tekst, regels, ctx.tekstEn),
    BC23: bc23(m),
    BC27: bc27(m, vastGegevens(ctx)),
    BC29: bc29(m),
    BC31: bc31(m),
    BC32: bc32(m, ctx),
    BC33: bc33(m),
    BC25: bc25(m),
    BC34: bc34(m),
    BC35: bc35(m),
    BC36: bc36(m),
    BC37: bc37(m),
    BC38: bc38(m),
    // HS26, BC39 (bouwplan 0.8.8): een label ligt vrij (teken/labelcontrole.ts)
    BC39: labels ? labels(m) : [],
    BC40: bc40(m),
    BC41: bc41(m),
    BC30: bc30(m, { ...onderdelenVan(ctx.r, ctx.vlakken), stappen: ctx.stappen, karton: new Set(ctx.r.blokken.filter((b) => b.materiaal === "karton" && !b.volgt).map((b) => b.id)) }),
  };
}

// ------------------------------------------------------------------ bouwplan 0.9, ronde 0.9.0 (H25.13): BC41

/** De afstand van punt `p` tot de rechte lijn door `a` met de eenheidsrichting `u`. */
function totLijn(p: Vec3, a: Vec3, u: Vec3): number {
  const d: Vec3 = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = d[0] * u[0] + d[1] * u[1] + d[2] * u[2];
  return Math.hypot(d[0] - t * u[0], d[1] - t * u[1], d[2] - t * u[2]);
}

/** Ligt een rand van de veelhoek op het lijnstuk `van`–`naar` (binnen `tol`; de dikte van het bord telt mee)? */
function randOpLijn(punten: Vec3[], van: Vec3, naar: Vec3, tol: number): boolean {
  const l = Math.hypot(naar[0] - van[0], naar[1] - van[1], naar[2] - van[2]);
  if (l < 1e-6) return false;
  const u: Vec3 = [(naar[0] - van[0]) / l, (naar[1] - van[1]) / l, (naar[2] - van[2]) / l];
  return punten.some((p, i) => {
    const q = punten[(i + 1) % punten.length]!;
    const e = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
    if (e < 0.5) return false;
    if (totLijn(p, van, u) > tol || totLijn(q, van, u) > tol) return false;
    const m: Vec3 = [(p[0] + q[0]) / 2 - van[0], (p[1] + q[1]) / 2 - van[1], (p[2] + q[2]) / 2 - van[2]];
    const t = m[0] * u[0] + m[1] * u[1] + m[2] * u[2];
    return t > -1 && t < l + 1;
  });
}

/** Delen twee veelhoeken een rand (een paneel dat meegaat met een paneel dat vouwt)? */
function deeltRand(a: Vec3[], b: Vec3[], tol: number): boolean {
  return a.some((p, i) => {
    const q = a[(i + 1) % a.length]!;
    return Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) >= 0.5 && randOpLijn(b, p, q, tol);
  });
}

/**
 * BC41, VT2 (H25.13; bouwplan 0.9, ronde 0.9.0): in elk vouwbeeld heeft elke vouwlijn die in dat beeld vouwt ten minste
 * één vouwsymbool (de lijn en de boog); geen ander beeld heeft een vouwlijn; de boog wijst in de richting van de vouw.
 * Een paneel dat vouwt, is een paneel van het actievel: een rand ervan ligt op een vouwlijn, of het zit vast aan een
 * paneel dat vouwt (het gaat mee). De dikte van het bord mag tussen de rand en de lijn liggen. Bij vouwkarton (geen vel) wijst elke boog naar een actiedeel. Alleen op de kaarten
 * met `herzien` (G22): de andere kaarten hebben het teken niet.
 */
export function bc41(m: Beeldmodel): string[] {
  if (!HERZIEN.includes(m.template)) return [];
  const uit: string[] = [];
  for (const b of alleBeelden(m)) {
    const vouwen = b.vouwen ?? [];
    if (b.soort !== "vouwen") {
      if (vouwen.length) uit.push(`${fmt(b)}: ${vouwen.length} vouwlijnen in een beeld dat geen vouwbeeld is (${b.soort})`);
      continue;
    }
    if (b.fout) continue;
    if (vouwen.length === 0) {
      uit.push(`${fmt(b)}: vouwbeeld zonder vouwsymbool`);
      continue;
    }
    const lijnen = vouwen.flatMap((v) => [[v.van, v.naar] as [Vec3, Vec3], ...(v.extra ?? [])]);
    // een vel om de rand van een bord ligt de dikte van het bord naast zijn vouwlijn (schuin over de rand: × √2)
    const dikte = Math.max(2, ...b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => Math.min(...[0, 1, 2].map((i) => d.blok.max[i]! - d.blok.min[i]!))));
    // H27.27, BE5 (0.9.4): de gelijmde lagen van een plateau zijn één bord van n × t; ZN2, V602 (0.9.6): die van een arm ook
    const lagen = new Map<string, [number, number]>();
    for (const d of b.delen) if (d.blok.groep === "plateau" || d.blok.groep === "arm") {
      const k = d.blok.groep === "arm" ? d.blok.id.replace(/\.\d+$/, "") : d.blok.id.replace(/\.laag\d+(-v\d+)?/, "");
      const [lo, hi] = lagen.get(k) ?? [Infinity, -Infinity];
      lagen.set(k, [Math.min(lo, d.blok.min[1]), Math.max(hi, d.blok.max[1])]);
    }
    const stapel = Math.max(0, ...[...lagen.values()].map(([lo, hi]) => hi - lo));
    const tol = (stapel ? Math.max(Math.min(dikte, 4), stapel) : Math.min(dikte, 4)) * Math.SQRT2 + 0.6;
    const panelen = b.papier.filter((p) => p.actie && !p.geest && p.punten.length >= 3);
    // de panelen met een rand op een vouwlijn, en wat daaraan vastzit
    const goed = new Set(panelen.filter((p) => lijnen.some(([a, c]) => randOpLijn(p.punten, a, c, tol))));
    for (let ronde = 0, groeit = true; groeit && ronde < 12; ronde++) {
      groeit = false;
      for (const p of panelen) {
        if (goed.has(p) || ![...goed].some((q) => deeltRand(p.punten, q.punten, 0.6))) continue;
        goed.add(p);
        groeit = true;
      }
    }
    const zonder = panelen.filter((p) => !goed.has(p));
    if (zonder.length) uit.push(`${fmt(b)}: ${zonder.length} panelen vouwen zonder vouwlijn (${zonder.slice(0, 3).map((p) => p.id).join(", ")}${zonder.length > 3 ? " …" : ""})`);
    const actie = b.delen.filter((d) => d.rol === "actie").map((d) => d.blok);
    for (const v of vouwen) {
      const mid: Vec3 = [(v.van[0] + v.naar[0]) / 2, (v.van[1] + v.naar[1]) / 2, (v.van[2] + v.naar[2]) / 2];
      const e = eindRichting(v);
      const naar: Vec3 = [v.paneel[0] - mid[0], v.paneel[1] - mid[1], v.paneel[2] - mid[2]];
      if (naar[0] * e[0] + naar[1] * e[1] + naar[2] * e[2] <= 0) uit.push(`${fmt(b)}: de boog van een vouw wijst van het paneel af`);
      if (Math.abs(v.hoek) < 10 || Math.abs(v.hoek) > 180) uit.push(`${fmt(b)}: een vouw van ${v.hoek}°`);
      // vouwkarton (geen actievel): de boog wijst naar een actiedeel
      if (panelen.length === 0 && actie.length && !actie.some((k) => [0, 1, 2].every((i) => v.paneel[i]! >= k.min[i]! - 2 && v.paneel[i]! <= k.max[i]! + 2))) uit.push(`${fmt(b)}: de boog van een vouw wijst niet naar een actiedeel`);
    }
  }
  return uit;
}
