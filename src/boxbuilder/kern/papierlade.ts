// H26.9 (plan 0.9.10): de papierlade van de gebruiker als bron van het papier. Lezen (PL1), omzetten naar regels van de
// papierbibliotheek (PL2–PL7, PL13) en samenvoegen met de oude bibliotheek (PL11). Zuiver: geen DOM, geen bestanden.
// PL8: Bound leest de lade alleen; er is hier geen functie die haar schrijft.
import { z } from "zod";
import type { Draai } from "./bekleding/papieruv";
import type { Ontwerp, Vel } from "./ontwerp";
import type { PapierRegel } from "./papierbibliotheek";

export interface Maat {
  breedte: number;
  hoogte: number;
}

/** Wat een regel uit de papierlade extra heeft; een regel uit de oude bibliotheek heeft het veld `lade` niet. */
export interface LadeGegevens {
  /** Het nummer in de lade (P047). */
  nummer: string;
  /** PL2: de andere id's van hetzelfde papier (`bound_ook`, het nummer). */
  ook: string[];
  /** PL4: het eerste beeld (pad vanaf de map Papierlade); ontbreekt = geen beeld. */
  bron?: string;
  /** PL13: de stand in de lade, met de klok mee. */
  draai: Draai;
  /** PL5: de tegel (pad vanaf de map Papierlade) en haar versie (PL9). */
  tegel: string;
  tegelVersie: number;
  /** PL10: null = niet geteld, [] = op. */
  voorraad: (Maat & { aantal: number })[] | null;
  /** PL6: de velmaat is onbekend; `breedte` en `hoogte` van de regel zijn dan die van het beeld en geen velmaat. */
  velOnbekend: boolean;
  /** PL6: de maten van de scans en van de oude bibliotheek: een vel met zo'n maat is geen echt vel. */
  scanmaten: Maat[];
}

const positief = z.number().positive();
const maat = z.object({ breedte: positief, hoogte: positief });
const HEX = /^#[0-9a-fA-F]{6}$/;

/** PL1: een veld mag ontbreken, en een onbekend veld is geen fout. */
const materiaal = z.object({
  id: z.string().min(1),
  naam: z.string().nullish(),
  soort: z.string(),
  groep: z.string().nullish(),
  vel: maat.nullish(),
  voorraad: z.array(z.object({ breedte: positief, hoogte: positief, aantal: z.number().int().nonnegative().default(1) })).nullish(),
  looprichting: z.enum(["breedte", "hoogte"]).nullish(),
  kleur: z.string().nullish(),
  kleuren: z.array(z.string()).nullish(),
  beelden: z.array(z.object({ bestand: z.string().min(1), breedte: positief, hoogte: positief })).nullish(),
  draai: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]).nullish(),
  tegel_versie: z.number().nullish(),
  bound: z.object({ id: z.string().min(1), breedte: positief.optional(), hoogte: positief.optional() }).nullish(),
  bound_ook: z.string().nullish(),
  toegevoegd: z.string().nullish(),
});
const ladeSchema = z.object({ materialen: z.array(z.unknown()) });

const BEGIN = "window.PAPIERLADE = ";

/** PL7: linnen blijft linnen, papier en origami worden papier; een andere soort slaat Bound over. */
const SOORT: Record<string, "papier" | "linnen"> = { papier: "papier", origami: "papier", linnen: "linnen" };

/** PL4: bij 90 en 270 wisselen breedte en hoogte van het beeld. */
export const gedraaideMaat = (m: Maat, draai: Draai): Maat => (draai % 180 ? { breedte: m.hoogte, hoogte: m.breedte } : { breedte: m.breedte, hoogte: m.hoogte });

/**
 * PL1: de tekst van papierlade.js lezen. Null = het bestand is fout (PL12). `fout`: de nummers van materialen van een bekende
 * soort die niet te lezen zijn; de andere materialen doen gewoon mee.
 */
export function leesPapierlade(tekst: string): { regels: PapierRegel[]; fout: string[] } | null {
  const i = tekst.indexOf(BEGIN);
  if (i < 0) return null;
  let ruw: unknown;
  try {
    ruw = JSON.parse(tekst.slice(i + BEGIN.length).trim().replace(/;$/, ""));
  } catch {
    return null;
  }
  const lade = ladeSchema.safeParse(ruw);
  if (!lade.success) return null;
  const regels: PapierRegel[] = [];
  const fout: string[] = [];
  const bezet = new Set<string>();
  for (const x of lade.data.materialen) {
    const kop = (typeof x === "object" && x !== null ? x : {}) as { id?: unknown; soort?: unknown };
    // PL7
    if (typeof kop.soort === "string" && !SOORT[kop.soort]) continue;
    const m = materiaal.safeParse(x);
    if (!m.success) {
      fout.push(String(kop.id ?? "?"));
      continue;
    }
    const d = m.data;
    // PL2: bound.id, anders het nummer; is die id al van een ander materiaal, dan het eigen nummer
    const id = [d.bound?.id, d.id].find((k) => k && !bezet.has(k));
    if (!id) {
      fout.push(d.id);
      continue;
    }
    const ook = [d.bound_ook, d.id].filter((k): k is string => !!k && k !== id && !bezet.has(k));
    for (const k of [id, ...ook]) bezet.add(k);
    const beeld = d.beelden?.[0];
    const draai: Draai = d.draai ?? 0;
    // PL3: het vel en het beeld hebben elk hun maat; zonder vel (PL6) staat de maat van het beeld op de plaats van het vel
    const vel = d.vel ?? beeld ?? { breedte: 1, hoogte: 1 };
    const categorie = d.groep?.trim().slice(0, 40).trim();
    const hoofd = d.kleuren?.find((k) => HEX.test(k));
    regels.push({
      id,
      naam: d.naam?.trim() || d.id,
      breedte: vel.breedte,
      hoogte: vel.hoogte,
      ...(d.looprichting ? { looprichting: d.looprichting } : {}),
      soort: SOORT[d.soort]!,
      // B5: de gemiddelde kleur staat in de lade
      kleur: d.kleur && HEX.test(d.kleur) ? d.kleur : (hoofd ?? "#cccccc"),
      origineel: beeld?.bestand ?? "-",
      werkbeeld: `lade/${d.id}.jpg`,
      toegevoegd: d.toegevoegd ?? "",
      ...(categorie ? { categorie } : {}),
      ...(hoofd ? { hoofdkleur: hoofd } : {}),
      ...(beeld ? { beeldmaat: gedraaideMaat(beeld, draai) } : {}),
      lade: {
        nummer: d.id,
        ook,
        ...(beeld ? { bron: beeld.bestand } : {}),
        draai,
        tegel: `tegels/${d.id}.jpg`,
        tegelVersie: d.tegel_versie ?? 0,
        voorraad: d.voorraad ? d.voorraad.filter((v) => v.aantal > 0) : null,
        velOnbekend: !d.vel,
        scanmaten: [...(d.beelden ?? []).map(({ breedte, hoogte }) => ({ breedte, hoogte })), ...(d.bound?.breedte && d.bound.hoogte ? [{ breedte: d.bound.breedte, hoogte: d.bound.hoogte }] : [])],
      },
    });
  }
  return { regels, fout };
}

/** PL11: eerst de lade, dan de oude papieren waarvan de id niet in de lade staat. */
export function voegLadeSamen(lade: PapierRegel[], oud: PapierRegel[]): PapierRegel[] {
  const inLade = new Set(lade.flatMap((r) => [r.id, ...(r.lade?.ook ?? [])]));
  return [...lade, ...oud.filter((r) => !inLade.has(r.id))];
}

/** PL2: het papier bij een id: de id zelf, of een tweede id uit de lade. */
export function regelVan(regels: readonly PapierRegel[], id: string | undefined): PapierRegel | undefined {
  if (!id) return undefined;
  return regels.find((r) => r.id === id) ?? regels.find((r) => r.lade?.ook.includes(id));
}

/** PL3: de maat van het patroon in 3D: die van het beeld, zonder beeldmaat die van het vel. */
export const patroonMaat = (r: PapierRegel): Maat => r.beeldmaat ?? { breedte: r.breedte, hoogte: r.hoogte };

/** PL6: is dit vel in het ontwerp de maat van een scan in plaats van een echt vel? */
export const isScanmaat = (v: Maat, lade: LadeGegevens): boolean => lade.scanmaten.some((m) => Math.abs(m.breedte - v.breedte) < 0.05 && Math.abs(m.hoogte - v.hoogte) < 0.05);

/** PL10: de stukken uit de lade als vellen (de looprichting geldt voor elk stuk: de maten staan in dezelfde stand). */
export function voorraadVellen(r: PapierRegel): Vel[] {
  return (r.lade?.voorraad ?? []).map((v) => ({ breedte: v.breedte, hoogte: v.hoogte, aantal: v.aantal, ...(r.looprichting ? { looprichting: r.looprichting } : {}) }));
}

/** PL10: "Reken met wat er ligt": de stukken worden de vellen van dit papier. Is het op of niet geteld: niets verandert. */
export function rekenMetVoorraad(ontwerp: Ontwerp, papier: string, r: PapierRegel): Ontwerp {
  const vellen = voorraadVellen(r);
  if (!vellen.length) return ontwerp;
  return {
    ...ontwerp,
    papiersoorten: (ontwerp.papiersoorten ?? []).map((p) => {
      if (p.id !== papier) return p;
      const { rol: _, ...rest } = p;
      return { ...rest, vellen, uitVoorraad: true as const };
    }),
  };
}

/** PL10: "Reken met hele vellen": terug naar één heel vel (is de velmaat onbekend: geen vel, PL6). */
export function rekenMetHeleVellen(ontwerp: Ontwerp, papier: string, r: PapierRegel): Ontwerp {
  return {
    ...ontwerp,
    papiersoorten: (ontwerp.papiersoorten ?? []).map((p) => {
      if (p.id !== papier) return p;
      const { uitVoorraad: _, ...rest } = p;
      return { ...rest, vellen: r.lade?.velOnbekend ? [] : [{ breedte: r.breedte, hoogte: r.hoogte, aantal: 1, ...(r.looprichting ? { looprichting: r.looprichting } : {}) }] };
    }),
  };
}

/** PL4: het pad van een bestand uit de lade: vanaf de map Papierlade, met `..`. Null = een absoluut pad: dat leest Bound niet. */
export function ladePad(map: string, bestand: string): string | null {
  const b = bestand.replaceAll("\\", "/");
  if (b.startsWith("/") || /^[a-zA-Z]:/.test(b)) return null;
  const uit = map.split("/");
  for (const d of b.split("/")) {
    if (d === "" || d === ".") continue;
    if (d === "..") uit.pop();
    else uit.push(d);
  }
  return uit.join("/");
}
