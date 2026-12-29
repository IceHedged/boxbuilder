// H26 (plan 0.8.2, E1): de papierbibliotheek: regels in bibliotheek.json, formaat en resolutie van een scan, de
// controle van de verhouding en het kiezen van een papier in het palet. Zuiver: geen DOM, geen bestanden.
import { z } from "zod";
import type { Ontwerp, Papiersoort } from "./ontwerp";
import { isScanmaat, regelVan, type LadeGegevens } from "./papierlade";
import { STANDAARD_VOUWKARTON } from "./vouwkarton";

/** PB3: één regel in bibliotheek.json. */
export interface PapierRegel {
  /** Uniek, blijft gelijk (ook na hernoemen). */
  id: string;
  naam: string;
  /** mm */
  breedte: number;
  /** mm */
  hoogte: number;
  /** PL3 (vanaf 0.9.10): hoeveel mm het beeld laat zien, voor het patroon in 3D; ontbreekt = de velmaat. */
  beeldmaat?: { breedte: number; hoogte: number };
  looprichting?: "breedte" | "hoogte";
  /** MU39 (bouwplan 0.8.7): vouwkarton voor de inzet, met dezelfde bediening als papier. */
  soort: "papier" | "linnen" | "vouwkarton";
  /** B5: gemiddelde kleur van de scan (hex). */
  kleur: string;
  /** Bestandsnaam van de scan (origineel, ongewijzigd). */
  origineel: string;
  /** Bestandsnaam van het werkbeeld (PB5). */
  werkbeeld: string;
  /** Datum (ISO). */
  toegevoegd: string;
  /** PC1 (vanaf 0.8.3): één categorie, vrije tekst (getrimd, ≤ 40 tekens); ontbreekt = "Zonder categorie". */
  categorie?: string;
  /** PK1 (vanaf 0.8.3): de hoofdkleur van de scan (hex), om op kleur te ordenen; `kleur` blijft voor PDF en 3D (B3). */
  hoofdkleur?: string;
  /** PL1 (vanaf 0.9.10): alleen bij een papier uit de papierlade; staat nooit in bibliotheek.json (PL8). */
  lade?: LadeGegevens;
}

const positief = z.number().positive();

/** PB3: zod-schema van bibliotheek.json. */
export const bibliotheekSchema = z.object({
  versie: z.literal(1),
  papieren: z.array(
    z.object({
      id: z.string().min(1),
      naam: z.string(),
      breedte: positief,
      hoogte: positief,
      // PL3
      beeldmaat: z.object({ breedte: positief, hoogte: positief }).optional(),
      looprichting: z.enum(["breedte", "hoogte"]).optional(),
      soort: z.enum(["papier", "linnen", "vouwkarton"]),
      kleur: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      origineel: z.string().min(1),
      werkbeeld: z.string().min(1),
      toegevoegd: z.string(),
      // PC1: elk nieuw veld staat in het schema (z.object laat onbekende velden weg)
      categorie: z.string().max(40).optional(),
      hoofdkleur: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
    }),
  ),
});

/** PB3: bibliotheek.json lezen; een fout bestand geeft een lege lijst (de scans blijven op schijf). */
export function leesBibliotheek(tekst: string | null): PapierRegel[] {
  if (!tekst) return [];
  try {
    const r = bibliotheekSchema.safeParse(JSON.parse(tekst));
    return r.success ? (r.data.papieren as PapierRegel[]) : [];
  } catch {
    return [];
  }
}

export function schrijfBibliotheek(regels: PapierRegel[]): string {
  return JSON.stringify({ versie: 1, papieren: regels }, null, 2);
}

/** PB4: toegestane scans. */
export type Scanformaat = "jpg" | "png" | "webp";

/** PB4: het formaat uit de eerste bytes (niet uit de naam). Een ander formaat (TIFF …) = null. */
export function scanformaat(data: Uint8Array): Scanformaat | null {
  const b = (i: number) => data[i] ?? -1;
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "jpg";
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return "png";
  if (b(0) === 0x52 && b(1) === 0x49 && b(2) === 0x46 && b(3) === 0x46 && b(8) === 0x57 && b(9) === 0x45 && b(10) === 0x42 && b(11) === 0x50) return "webp";
  return null;
}

/**
 * PB7: resolutie van de scan in dpi (x, y): JPG uit JFIF (APP0, eenheid 1 = dpi, 2 = dpcm), PNG uit pHYs (eenheid 1 =
 * pixels per meter). Geen of een onbekende eenheid → null.
 */
export function dpiVan(data: Uint8Array): { x: number; y: number } | null {
  const f = scanformaat(data);
  const u16 = (i: number) => (data[i]! << 8) | data[i + 1]!;
  const u32 = (i: number) => ((data[i]! << 24) >>> 0) + (data[i + 1]! << 16) + (data[i + 2]! << 8) + data[i + 3]!;
  if (f === "jpg") {
    let i = 2;
    while (i + 4 < data.length && data[i] === 0xff) {
      const marker = data[i + 1]!;
      const lengte = u16(i + 2);
      // APP0 met "JFIF\0"
      if (marker === 0xe0 && data[i + 4] === 0x4a && data[i + 5] === 0x46 && data[i + 6] === 0x49 && data[i + 7] === 0x46 && data[i + 8] === 0) {
        const eenheid = data[i + 11];
        const x = u16(i + 12);
        const y = u16(i + 14);
        if (!x || !y) return null;
        if (eenheid === 1) return { x, y };
        if (eenheid === 2) return { x: x * 2.54, y: y * 2.54 };
        return null;
      }
      if (marker === 0xda) break;
      i += 2 + lengte;
    }
    return null;
  }
  if (f === "png") {
    let i = 8;
    while (i + 12 <= data.length) {
      const lengte = u32(i);
      const soort = String.fromCharCode(data[i + 4]!, data[i + 5]!, data[i + 6]!, data[i + 7]!);
      if (soort === "pHYs" && lengte >= 9) {
        const x = u32(i + 8);
        const y = u32(i + 12);
        if (data[i + 16] !== 1 || !x || !y) return null;
        return { x: x * 0.0254, y: y * 0.0254 };
      }
      if (soort === "IDAT" || soort === "IEND") break;
      i += 12 + lengte;
    }
  }
  return null;
}

const op01 = (x: number) => Math.round(x * 10) / 10;

/** PB7: maat in mm uit pixels en dpi (op 0,1 mm). */
export function maatUitDpi(px: { breedte: number; hoogte: number }, dpi: { x: number; y: number }): { breedte: number; hoogte: number } {
  return { breedte: op01((px.breedte / dpi.x) * 25.4), hoogte: op01((px.hoogte / dpi.y) * 25.4) };
}

/** PB8: wijkt de verhouding van de maat meer dan 2 % af van die van de pixels? */
export function verhoudingWijktAf(mm: { breedte: number; hoogte: number }, px: { breedte: number; hoogte: number }): boolean {
  const a = mm.breedte / mm.hoogte;
  const b = px.breedte / px.hoogte;
  return Math.abs(a / b - 1) > 0.02;
}

/** PB8: "Hoogte uit de scan nemen": de breedte blijft, hoogte = breedte × px-hoogte / px-breedte. */
export function hoogteUitScan(breedte: number, px: { breedte: number; hoogte: number }): number {
  return op01((breedte * px.hoogte) / px.breedte);
}

/** PB5: maat van het werkbeeld: lange zijde ≤ 4096 en ≤ de grootste textuur van de grafische kaart. */
export function werkbeeldMaat(px: { breedte: number; hoogte: number }, maxTextuur = 4096): { breedte: number; hoogte: number } {
  const grens = Math.min(4096, maxTextuur);
  const lang = Math.max(px.breedte, px.hoogte);
  if (lang <= grens) return { ...px };
  const f = grens / lang;
  return { breedte: Math.max(1, Math.round(px.breedte * f)), hoogte: Math.max(1, Math.round(px.hoogte * f)) };
}

/** PB11: "Beide bewaren": de eerste vrije naam "<naam> 2", "<naam> 3" … */
export function vrijeNaam(namen: string[], naam: string): string {
  const bezet = new Set(namen.map((n) => n.toLowerCase()));
  if (!bezet.has(naam.toLowerCase())) return naam;
  let i = 2;
  while (bezet.has(`${naam} ${i}`.toLowerCase())) i += 1;
  return `${naam} ${i}`;
}

/** PB6: de standaardnaam van een nieuwe scan: de bestandsnaam zonder extensie. */
export function naamUitBestand(bestand: string): string {
  return bestand.replace(/^.*[\\/]/, "").replace(/\.[^.]+$/, "") || "papier";
}

/** PB2: een veilige bestandsnaam op schijf voor een regel (id + extensie). */
export function bestandsnamen(id: string, formaat: Scanformaat): { origineel: string; werkbeeld: string } {
  return { origineel: `${id}.origineel.${formaat}`, werkbeeld: `${id}.werkbeeld.jpg` };
}

/** PB3: een nieuwe, unieke id. */
export function nieuweId(bestaand: string[], nu = Date.now()): string {
  let id = `pb${nu.toString(36)}`;
  let i = 1;
  while (bestaand.includes(id)) id = `pb${nu.toString(36)}${i++}`;
  return id;
}

/** B5: gemiddelde kleur (hex) uit RGBA-pixels. */
export function gemiddeldeKleur(rgba: ArrayLike<number>): string {
  let r = 0;
  let g = 0;
  let b = 0;
  let n = 0;
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    const a = rgba[i + 3]! / 255;
    r += rgba[i]! * a;
    g += rgba[i + 1]! * a;
    b += rgba[i + 2]! * a;
    n += a;
  }
  if (n === 0) return "#cccccc";
  const hex = (x: number) => Math.round(x / n).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

/** PB15: één vel met de maat en de looprichting uit de bibliotheek. */
const heelVel = (r: PapierRegel) => ({ breedte: r.breedte, hoogte: r.hoogte, aantal: 1, ...(r.looprichting ? { looprichting: r.looprichting } : {}) });

/**
 * PB14–PB17: een papier uit de bibliotheek in het palet: een extra rol met naam, kleur (gemiddelde kleur), soort en één
 * vel met de maat en looprichting uit de bibliotheek. Staat het papier al in het palet, dan geen tweede rol (PB17).
 */
export function voegBibliotheekPapierToe(ontwerp: Ontwerp, regel: PapierRegel): { ontwerp: Ontwerp; id: string } {
  const soorten = [...(ontwerp.papiersoorten ?? [])];
  // PL2: ook onder een tweede id is het hetzelfde papier
  const al = soorten.find((p) => regelVan([regel], p.bibliotheek));
  if (al) return { ontwerp, id: al.id };
  let i = soorten.length + 1;
  while (soorten.some((p) => p.id === `p${i}`)) i += 1;
  const id = `p${i}`;
  const nieuw: Papiersoort = {
    id,
    naam: regel.naam,
    kleur: regel.kleur,
    soort: regel.soort,
    bibliotheek: regel.id,
    // PL6: een onbekende velmaat geeft geen vel
    vellen: regel.lade?.velOnbekend ? [] : [heelVel(regel)],
    // MU39, MD21: vouwkarton krijgt de dikte en het gewicht van de standaard (de bibliotheek bewaart ze niet)
    ...(regel.soort === "vouwkarton" ? { dikte: STANDAARD_VOUWKARTON.dikte, gewicht: STANDAARD_VOUWKARTON.gewicht } : {}),
  };
  soorten.push(nieuw);
  return { ontwerp: { ...ontwerp, papiersoorten: soorten }, id };
}

/** PB23: één verschil tussen de kopie in het ontwerp en de bibliotheek. */
export interface BibliotheekVerschil {
  /** Naam van het papier (uit de bibliotheek). */
  papier: string;
  veld: "naam" | "kleur" | "soort" | "maat" | "looprichting";
  oud: string;
  nieuw: string;
}

const maatTekst = (b: number, h: number) => `${b} × ${h}`;

/**
 * PB23, B7: de bibliotheek is de bron. Voor elke papiersoort met een bekende `bibliotheek`-id: naam, kleur en soort uit
 * de regel; het eerste vel krijgt breedte, hoogte en looprichting uit de regel (het `aantal` blijft); de andere vellen
 * veranderen niet. Een onbekende id: niets verandert. Zuiver: het ontwerp zelf blijft zoals het was.
 */
export function metBibliotheek(ontwerp: Ontwerp, regels: PapierRegel[]): { ontwerp: Ontwerp; verschillen: BibliotheekVerschil[] } {
  const verschillen: BibliotheekVerschil[] = [];
  if (!ontwerp.papiersoorten?.some((p) => p.bibliotheek)) return { ontwerp, verschillen };
  let anders = false;
  const soorten = ontwerp.papiersoorten.map((p) => {
    const r = regelVan(regels, p.bibliotheek);
    if (!r) return p;
    const nieuw: Papiersoort = { ...p, naam: r.naam, kleur: r.kleur, soort: r.soort };
    const verschil = (veld: BibliotheekVerschil["veld"], oud: string, nw: string) => {
      if (oud !== nw) verschillen.push({ papier: r.naam, veld, oud, nieuw: nw });
    };
    verschil("naam", p.naam, r.naam);
    verschil("kleur", p.kleur.toLowerCase(), r.kleur.toLowerCase());
    verschil("soort", p.soort ?? "papier", r.soort);
    const eerste = p.vellen[0];
    if (r.lade && p.uitVoorraad) {
      // PL10: de vellen zijn de stukken die in de lade lagen; alleen de knop verandert ze
    } else if (r.lade?.velOnbekend) {
      // PL6: de maat van een scan is geen vel; een vel dat de gebruiker invulde, blijft
      if (eerste && isScanmaat(eerste, r.lade)) {
        nieuw.vellen = p.vellen.slice(1);
        verschil("maat", maatTekst(eerste.breedte, eerste.hoogte), "");
      }
    } else if (r.lade && !eerste && p.rol === undefined) {
      // PL9: de velmaat was onbekend en staat nu in de lade
      nieuw.vellen = [heelVel(r)];
      verschil("maat", "", maatTekst(r.breedte, r.hoogte));
    } else if (eerste) {
      const { looprichting: _, ...rest } = eerste;
      nieuw.vellen = [{ ...rest, breedte: r.breedte, hoogte: r.hoogte, ...(r.looprichting ? { looprichting: r.looprichting } : {}) }, ...p.vellen.slice(1)];
      verschil("maat", maatTekst(eerste.breedte, eerste.hoogte), maatTekst(r.breedte, r.hoogte));
      verschil("looprichting", eerste.looprichting ?? "", r.looprichting ?? "");
    }
    // vergelijk de inhoud: geen wijziging = hetzelfde object (geen onnodige herberekening)
    if (JSON.stringify(nieuw) === JSON.stringify(p)) return p;
    anders = true;
    return nieuw;
  });
  return { ontwerp: anders ? { ...ontwerp, papiersoorten: soorten } : ontwerp, verschillen };
}

/** PB25b: loskoppelen: het veld `bibliotheek` gaat weg, de huidige waarden blijven. */
export function koppelLos(ontwerp: Ontwerp, papier: string): Ontwerp {
  return {
    ...ontwerp,
    papiersoorten: (ontwerp.papiersoorten ?? []).map((p) => {
      if (p.id !== papier) return p;
      const { bibliotheek: _, ...rest } = p;
      return rest;
    }),
  };
}

/** PC2: de bestaande categorieën, gesorteerd, zonder dubbele (hoofdletters tellen niet; de eerste schrijfwijze blijft). */
export function categorieen(regels: PapierRegel[]): string[] {
  const per = new Map<string, string>();
  for (const r of regels) {
    const c = r.categorie?.trim();
    if (c && !per.has(c.toLowerCase())) per.set(c.toLowerCase(), c);
  }
  return [...per.values()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
}

/** PC3: getrimd, ≤ 40 tekens; dezelfde categorie in andere hoofdletters = de bestaande schrijfwijze; leeg = undefined. */
export function normaalCategorie(bestaand: string[], invoer: string | undefined): string | undefined {
  const c = (invoer ?? "").trim().slice(0, 40).trim();
  if (!c) return undefined;
  return bestaand.find((b) => b.toLowerCase() === c.toLowerCase()) ?? c;
}

/** PC6: ordenen op naam, categorie of kleur (PK5). */
export type Orden = "naam" | "categorie" | "kleur";
/** PC7: filter: alle (null), één categorie, of "zonder" categorie. */
export type CategorieFilter = null | { categorie: string | null };

/** PC8: een groep kaarten; titel null = geen titel (ordenen op naam). Bij "Zonder categorie" is `zonder` waar. */
export interface Groep {
  sleutel: string;
  titel: string | null;
  zonder?: boolean;
  /** PK6: de kleurgroep (ordenen op kleur); de titel komt uit de vertaling. */
  kleur?: Kleurgroep;
  regels: PapierRegel[];
}

const opNaam = (a: PapierRegel, b: PapierRegel) => a.naam.localeCompare(b.naam, undefined, { numeric: true, sensitivity: "base" });

/** PC8: eerst het filter, dan de groepen. */
export function groepeer(regels: PapierRegel[], orden: Orden, filter: CategorieFilter = null): Groep[] {
  const sleutel = (r: PapierRegel) => r.categorie?.trim().toLowerCase() || null;
  const zichtbaar = filter ? regels.filter((r) => sleutel(r) === (filter.categorie?.trim().toLowerCase() || null)) : regels;
  if (orden === "kleur") {
    // PK6: per kleurgroep; in de groep op tint (rood vanaf 345°), dan van licht naar donker
    const met = zichtbaar.map((r) => {
      const hex = r.hoofdkleur ?? r.kleur;
      const [h, , l] = hsl(...rgbVan(hex));
      return { r, groep: kleurgroep(hex), tint: (h + 15) % 360, l };
    });
    return KLEURGROEPEN.flatMap((k) => {
      const in_ = met.filter((m) => m.groep === k).sort((a, b) => a.tint - b.tint || b.l - a.l || opNaam(a.r, b.r));
      return in_.length ? [{ sleutel: `k:${k}`, titel: null, kleur: k, regels: in_.map((m) => m.r) }] : [];
    });
  }
  if (orden === "categorie") {
    const per = new Map<string | null, PapierRegel[]>();
    for (const r of zichtbaar) per.set(sleutel(r), [...(per.get(sleutel(r)) ?? []), r]);
    const namen = categorieen(zichtbaar);
    const groepen: Groep[] = namen.map((n) => ({ sleutel: `c:${n.toLowerCase()}`, titel: n, regels: per.get(n.toLowerCase())!.sort(opNaam) }));
    const zonder = per.get(null);
    if (zonder) groepen.push({ sleutel: "zonder", titel: null, zonder: true, regels: zonder.sort(opNaam) });
    return groepen;
  }
  return zichtbaar.length ? [{ sleutel: "alle", titel: null, regels: [...zichtbaar].sort(opNaam) }] : [];
}

// ---------------------------------------------------------------- hoofdkleur (PK)

const rgbVan = (hex: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

/** HSL uit RGB (0–255): h in graden (0–360), s en l van 0 tot 1. */
export function hsl(r: number, g: number, b: number): [number, number, number] {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = max === x ? ((y - z) / d) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
  h *= 60;
  if (h < 0) h += 360;
  return [h, Math.min(1, s), l];
}

/** PK2: de bak van een pixel: grijs (5 naar lichtheid) of tint (12) × lichtheid (3). */
function bak(h: number, s: number, l: number): string {
  if (s < 0.15) return `g${Math.min(4, Math.floor(l * 5))}`;
  return `t${Math.floor(h / 30) % 12}:${l < 0.3 ? 0 : l <= 0.7 ? 1 : 2}`;
}

/** PK2: de hoofdkleur (hex) uit RGBA-pixels (64 × 64): de grootste bak (≥ 1 %), daarvan de gemiddelde RGB. */
export function hoofdkleur(rgba: ArrayLike<number>): string {
  const bakken = new Map<string, { n: number; r: number; g: number; b: number }>();
  let totaal = 0;
  for (let i = 0; i + 3 < rgba.length; i += 4) {
    if (rgba[i + 3]! < 128) continue;
    const [r, g, b] = [rgba[i]!, rgba[i + 1]!, rgba[i + 2]!];
    const k = bak(...hsl(r, g, b));
    const v = bakken.get(k) ?? { n: 0, r: 0, g: 0, b: 0 };
    v.n += 1;
    v.r += r;
    v.g += g;
    v.b += b;
    bakken.set(k, v);
    totaal += 1;
  }
  let beste: { n: number; r: number; g: number; b: number } | null = null;
  for (const v of bakken.values()) if (v.n >= totaal * 0.01 && (!beste || v.n > beste.n)) beste = v;
  if (!beste) return "#cccccc";
  const hex = (x: number) => Math.round(x / beste!.n).toString(16).padStart(2, "0");
  return `#${hex(beste.r)}${hex(beste.g)}${hex(beste.b)}`;
}

/** PK5, PK6: de kleurgroepen, in de volgorde van de weergave. */
export const KLEURGROEPEN = ["rood", "oranje", "geel", "groen", "blauw", "paars", "roze", "bruin", "wit", "grijs", "zwart"] as const;
export type Kleurgroep = (typeof KLEURGROEPEN)[number];

/** PK5: de kleurgroep van een kleur (hex); de regels in deze volgorde getoetst. */
export function kleurgroep(hex: string): Kleurgroep {
  const [h, s, l] = hsl(...rgbVan(hex));
  if (s < 0.15 && l >= 0.85) return "wit";
  if (s < 0.15 && l >= 0.15) return "grijs";
  if (l < 0.15) return "zwart";
  // ook verzadiging < 0,15 kan hier niet meer komen: l ≥ 0,85 of l ≥ 0,15 is al gevangen
  if (h >= 15 && h < 50 && l < 0.45) return "bruin";
  if (h >= 345 || h < 15) return "rood";
  if (h < 40) return "oranje";
  if (h < 70) return "geel";
  if (h < 165) return "groen";
  if (h < 255) return "blauw";
  if (h < 290) return "paars";
  return "roze";
}
