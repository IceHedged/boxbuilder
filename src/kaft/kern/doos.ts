// KaftCraft, KC:KD1–KC:KD9: de doos bij het boek. De maten, de vlakken en het bestand komen uit de kern van Boxbuilder;
// hier staat alleen de aansluiting. Geen DOM, geen three.js. Alle maten in mm.
import { alleVlakken, laagVoor, vulBekleding, wijsToe, zetDraai } from "../../boxbuilder/kern/bekleding/toewijzing";
import { isScharnierVlak } from "../../boxbuilder/kern/bekleding/palet";
import { normaliseerDraai, vlakMidden, type Draai } from "../../boxbuilder/kern/bekleding/papieruv";
import type { Bekledingsvlak } from "../../boxbuilder/kern/bekleding/vlakken";
import type { Ontwerp, Parameter } from "../../boxbuilder/kern/ontwerp";
import { voegBibliotheekPapierToe, type PapierRegel } from "../../boxbuilder/kern/papierbibliotheek";
import type { Blok3D, Vec3 } from "../../boxbuilder/kern/ruimte";
import { sluitingBlokken } from "../../boxbuilder/kern/sluiting3d";
import { berekenTemplate, nieuwOntwerpVan } from "../../boxbuilder/kern/templates";
import type { TemplateResultaat } from "../../boxbuilder/kern/templates/type";
import { vlakIndexen, vlakkenVan } from "../../boxbuilder/kern/zicht";
import { vertaal, type Sleutel, type Taal } from "../../i18n";
import { doosVoorBoek, type Boek } from "../../koppeling/boekdoos";
import type { Instance } from "../../stab/kern/patroon";
import { buis, draadpaden } from "./draadloop";
import { hoogteBuiten, type Kaftmaten } from "./maten";
import { hoekenVan, standVan } from "./omslag";
import { KANTEN, stofVan, type Dooslaag, type Doosmodel, type Kaftontwerp } from "./ontwerp";

/** KC:KD2: het dichte boek van buiten, met het punt waar het begint. */
export interface Boekmaat {
  lo: Vec3;
  hi: Vec3;
  hoogte: number;
  breedte: number;
  dikte: number;
}
/** Waar de draad ligt bij deze maten. */
export const draadmaten = (m: Kaftmaten) => ({ d: m.d, zv: m.T + m.c, za: -m.c, yk: m.y1, ys: m.y0 });

/** KC:KD2: kaft, borden, draad en verhoogd reliëf mee, naar boven op 0,5. `draad`: de punten van de buizen (x, y, z). */
export function boekmaat(S: Omit<Kaftontwerp, "patroon">, m: Kaftmaten, draad: ArrayLike<number>): Boekmaat {
  const lo: Vec3 = [0, m.y0, -m.c];
  const hi: Vec3 = [m.W, m.y1, m.T + m.c];
  for (let i = 0; i < draad.length; i++) {
    const as = (i % 3) as 0 | 1 | 2;
    const v = draad[i]!;
    if (v < lo[as]) lo[as] = v;
    if (v > hi[as]) hi[as] = v;
  }
  const voor = hoogteBuiten(S, m, "voor");
  const achter = hoogteBuiten(S, m, "achter");
  if (voor) hi[2] = Math.max(hi[2], m.T + m.c + voor);
  if (achter) lo[2] = Math.min(lo[2], -m.c - achter);
  for (const q of KANTEN) {
    const kant = q === "voor" ? 1 : -1;
    const op = standVan(m.keten[q], hoekenVan(S.sch[q].soort, 0), { c: m.c, h: m.h, klap: m.klap[q] }, kant, kant > 0 ? m.T + m.c : -m.c);
    for (const d of m.keten[q])
      for (const s of [d.a, d.b]) {
        const p = op(s);
        for (const n of [0, -m.c]) {
          const x = p.x + p.nx * n;
          const z = p.z + p.nz * n;
          lo[0] = Math.min(lo[0], x);
          hi[0] = Math.max(hi[0], x);
          lo[2] = Math.min(lo[2], z);
          hi[2] = Math.max(hi[2], z);
        }
      }
  }
  const op = (v: number) => Math.ceil(v * 2 - 0.02) / 2;
  return { lo, hi, breedte: op(hi[0] - lo[0]), hoogte: op(hi[1] - lo[1]), dikte: op(hi[2] - lo[2]) };
}
/** KC:KD2, zonder 3D: de maat van het boek met de draad van dit patroon. */
export const boekmaatVan = (S: Omit<Kaftontwerp, "patroon">, m: Kaftmaten, inst: Instance): Boekmaat => boekmaat(S, m, buis(draadpaden(inst, draadmaten(m)).paden, m.d / 2, 40).pos);

/** Een bekledingsvlak van de doos zoals het paneel en 3D het tonen. */
export interface Doosvlak {
  id: string;
  naam: string;
  /** KC:KP4: dit vlak is een scharnier en neemt alleen linnen. */
  linnen: boolean;
  /** PR4: het midden van het vlak in de gesloten stand. */
  midden: Vec3;
  draai: Draai;
  /** Het nummer van het papier; null = kaal of een effen kleur. */
  papier: string | null;
  /** KC:GA2: de kleur zonder scan; null = geen papier. */
  kleur: string | null;
  /** KC:KD5: een eigen keuze (anders volgt het vlak het boek). */
  eigen: boolean;
}
export interface Kaftdoos {
  soort: Doosmodel;
  ontwerp: Ontwerp;
  r: TemplateResultaat;
  /** Alle blokken, ook de sluiting. */
  blokken: Blok3D[];
  /** Per blok en zijvlak het bekledingsvlak. */
  zijden: Record<string, Record<number, string>>;
  vlakken: Doosvlak[];
  maat: Boekmaat;
}
/** Het papier dat een rol van het boek krijgt (KC:KD5). */
type Rol = "sier" | "binnen" | "linnen";
export interface Doosinvoer {
  soort: Doosmodel;
  t: number;
  dunne: boolean;
  lagen: Record<string, Dooslaag | null>;
  vast: Record<Rol, string | null>;
  boek: Boek;
  buiten: Pick<Boekmaat, "hoogte" | "breedte" | "dikte">;
}

const gebruiker = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
/** De rol van een vlak zonder eigen keuze: dezelfde verdeling als Boxbuilder (H16.2). */
const rolVan = (o: Ontwerp, vlak: string) => o.papiersoorten?.find((p) => p.id === laagVoor(o, vlak)?.papier)?.palet ?? null;

/** KC:KD1–KC:KD3: het kale ontwerp: de maten van buiten het boek, en `bron` met die van het boekblok. */
export function kaalDoosontwerp(v: Pick<Doosinvoer, "soort" | "t" | "dunne" | "boek" | "buiten">, taal: Taal): Ontwerp {
  const clam = v.soort === "clamshell";
  let o = doosVoorBoek(v.boek, clam ? "clamshell" : "chitsu", taal);
  if (!clam) o = { ...nieuwOntwerpVan("chitsu", taal, v.soort.slice(-1), o.naam), bron: o.bron };
  const m = v.buiten;
  return {
    ...o,
    instellingen: { ...o.instellingen, t: v.t },
    parameters: {
      ...o.parameters,
      ...(clam ? { L: gebruiker(m.hoogte) } : { H: gebruiker(m.hoogte) }),
      W: gebruiker(m.breedte),
      T: gebruiker(m.dikte),
      ...(!clam && v.dunne ? { dunneLinnen: gebruiker(1) } : {}),
    },
  };
}

/** Het doosontwerp met het papier per vlak (KC:KD5, KC:KD6). `regel` geeft het papier uit de bibliotheek bij een nummer. */
export function maakDoos(v: Doosinvoer & { maat?: Boekmaat }, regel: (id: string) => PapierRegel | undefined, taal: Taal): Omit<Kaftdoos, "maat"> {
  const standaard = vulBekleding(kaalDoosontwerp(v, taal));
  let o = standaard;
  let r = berekenTemplate(o);
  const gehad = new Set<string>();
  const papierVan: Record<string, string> = {};
  // twee rondes: een keuze kan een nieuw vlak geven (N34: linnen stroken onder sierpapier)
  for (let ronde = 0; ronde < 2; ronde++)
    for (const w of alleVlakken(o, r)) {
      if (gehad.has(w.id)) continue;
      gehad.add(w.id);
      const rol = rolVan(standaard, w.id) ?? (isScharnierVlak(w.id) ? "linnen" : null);
      const eigen = w.id in v.lagen;
      const volgt = rol ? v.vast[rol === "sier1" ? "sier" : (rol as Rol)] : null;
      const keus = eigen ? v.lagen[w.id] : volgt ? { id: volgt, draai: 0 as Draai } : null;
      if (!keus) {
        // gum: kaal. Een vlak dat het boek volgt, maar waar het boek geen papier heeft, houdt de effen kleur van zijn rol.
        if (eigen && !isScharnierVlak(w.id)) o = wijsToe(o, [w.id], null);
        continue;
      }
      const papier = regel(keus.id);
      if (!papier) continue;
      papierVan[w.id] = papier.id;
      const u = voegBibliotheekPapierToe(o, papier);
      o = wijsToe(u.ontwerp, [w.id], u.id);
      if (keus.draai) o = zetDraai(o, w.id, keus.draai);
      r = berekenTemplate(o);
    }
  r = berekenTemplate(o);
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const zijden: Kaftdoos["zijden"] = {};
  const vlakken = alleVlakken(o, r)
    .filter((w) => w.zichtbaar !== "nooit")
    .map((w: Bekledingsvlak): Doosvlak => {
      const indexen = vlakIndexen(w, r.blokken);
      for (const [id, set] of indexen) for (const i of set) (zijden[id] ??= {})[i] = w.id;
      const zijvlakken = [...indexen].flatMap(([id, set]) => vlakkenVan(perId.get(id)!).filter((f) => set.has(f.index)));
      const laag = laagVoor(o, w.id);
      const soort = o.papiersoorten?.find((p) => p.id === laag?.papier);
      return {
        id: w.id, naam: vertaal(taal, `vlak.${w.id}` as Sleutel), linnen: isScharnierVlak(w.id), midden: vlakMidden(zijvlakken), draai: normaliseerDraai(laag?.draai ?? 0),
        papier: soort ? (papierVan[w.id] ?? null) : null, kleur: soort?.kleur ?? null, eigen: w.id in v.lagen,
      };
    });
  return { soort: v.soort, ontwerp: o, r, blokken: [...r.blokken, ...sluitingBlokken(r)], zijden, vlakken };
}

/** KC:KD5: de invoer van de doos bij dit boek: sierpapier = voorplat, binnen = schutblad, linnen = onder de binding. */
export function doosinvoer(S: Kaftontwerp, m: Kaftmaten, maat: Boekmaat, regel: (id: string) => PapierRegel | undefined): Doosinvoer {
  const strook = S.mat.strook.id;
  const linnen = strook !== null && regel(strook)?.soort === "linnen" ? strook : null;
  return {
    soort: S.doos.soort, t: S.doos.t, dunne: S.doos.dunne, lagen: S.doos.lagen,
    vast: { sier: stofVan(S, "voor").id, binnen: S.mat.schut.id, linnen },
    boek: { patroon: S.patroon.name, titel: titelVan(S), maat: m.H, breedte: S.W, dikte: S.T },
    buiten: { hoogte: maat.hoogte, breedte: maat.breedte, dikte: maat.dikte },
  };
}
export const titelVan = (S: Pick<Kaftontwerp, "patroon">): string => String(S.patroon.title ?? S.patroon.name);

/** KC:KD9: is het boek te dik voor een chitsu? */
export const teDik = (d: Pick<Kaftdoos, "r">): boolean => d.r.meldingen.some((q) => q.code === "inhoud-te-dik");
