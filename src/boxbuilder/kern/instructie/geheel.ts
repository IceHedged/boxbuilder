// H25.4, HM3, N52 (plan 0.8.1, O8 en O18): één werkstuk. Wat aan een onderdeel vastzit (lijm, inzet of linnen), hoort
// in elk beeld van een stap van dat onderdeel, in de stand van dat onderdeel. Een recept tekent alleen zijn eigen
// onderdeel; deze module leest uit het beeld de stand van dat onderdeel en zet de rest erbij. Geen DOM.
import type { HStap } from "../handleiding";
import { platteKast, type Onderdeel } from "../onderdelen";
import { EENHEID, hoekenVan, omhulling, transformeer, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import { standVan } from "../stand";
import type { TemplateResultaat } from "../templates";
import { contactVlakken } from "./geometrie";
import { bc3 } from "./controle";
import { letterVan, type Beeld, type Beeldmodel } from "./handeling";
import { delenVan } from "./recept";

/** De soorten onderdelen die uit losse platen bestaan of zelf scharnieren: hun stappen tekenen de platen los of plat. */
export const LOSSE_SOORTEN: ReadonlySet<string> = new Set(["kast", "schotten", "plaat", "legplank"]);

const min3 = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const afstand = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * De starre beweging die blok `van` op blok `naar` legt (hetzelfde blok in twee standen), uit drie ribben vanuit één
 * hoek. Geen antwoord bij een prisma of als de maten verschillen (een afgesneden wand, KH5a).
 */
export function standTussen(van: Blok3D, naar: Blok3D): Mat | undefined {
  if (van.prisma || van.vorm?.prisma || naar.prisma || naar.vorm?.prisma) return undefined;
  const p = hoekenVan(van);
  const q = hoekenVan(naar);
  if (p.length !== 8 || q.length !== 8) return undefined;
  // (hoekenEigen: index 4 = +x, 2 = +y, 1 = +z vanaf hoek 0)
  const ribben = [4, 2, 1].map((i) => ({ a: min3(p[i]!, p[0]!), b: min3(q[i]!, q[0]!) }));
  if (ribben.some((r) => Math.abs(Math.hypot(...r.a) - Math.hypot(...r.b)) > 0.01 || Math.hypot(...r.a) < 1e-6)) return undefined;
  // R = Σ b·aᵀ / |a|² (de ribben staan loodrecht op elkaar)
  const R = [0, 1, 2].map((rij) => [0, 1, 2].map((kol) => ribben.reduce((s, r) => s + (r.b[rij]! * r.a[kol]!) / (r.a[0] ** 2 + r.a[1] ** 2 + r.a[2] ** 2), 0)));
  const t = [0, 1, 2].map((rij) => q[0]![rij]! - (R[rij]![0]! * p[0]![0] + R[rij]![1]! * p[0]![1] + R[rij]![2]! * p[0]![2]));
  return [R[0]![0]!, R[0]![1]!, R[0]![2]!, t[0]!, R[1]![0]!, R[1]![1]!, R[1]![2]!, t[1]!, R[2]![0]!, R[2]![1]!, R[2]![2]!, t[2]!];
}

/**
 * HM4: een kast met scharnieren plat open op de tafel; elk ander onderdeel volgt de plaat waar het op staat. Een
 * onderdeel dat geen plaat raakt (de schotten in de romp), volgt de plaat van het onderdeel waar het aan vastzit (O18).
 */
export function platMetVolgers(
  blokken: Blok3D[],
  kast: Pick<Onderdeel, "id" | "blokken">,
  onderdelen: Pick<Onderdeel, "id" | "blokken">[],
  scharnieren: NonNullable<TemplateResultaat["linnenScharnieren"]>,
  samen?: ReadonlyMap<string, ReadonlySet<string>>,
  dichtTot = 0,
  /** De plaat per onderdeel uit de samenvoegingen (`Samenvoeging.plaat`); gaat vóór het contact. */
  vastePlaat?: ReadonlyMap<string, string>,
): { matrix: (b: Blok3D) => Mat; plaatVan: Map<string, string> } {
  const kastBlokken = blokken.filter((b) => kast.blokken.includes(b.id));
  const kastPlaten = kastBlokken.filter((b) => !b.volgt);
  const M = platteKast(kastBlokken, scharnieren, dichtTot);
  const plaatPer = new Map<string, string>();
  const anderen = onderdelen.filter((x) => x.id !== kast.id);
  for (const o of anderen) {
    const eigen = blokken.filter((b) => o.blokken.includes(b.id));
    const p = vastePlaat?.get(o.id) ?? (eigen.length ? contactVlakken(eigen, kastPlaten)[0]?.gastheer.blok : undefined);
    if (p) plaatPer.set(o.id, p);
  }
  // O18: zonder eigen plaat: de plaat van een onderdeel waar dit onderdeel aan vastzit
  for (const o of anderen) {
    if (plaatPer.has(o.id)) continue;
    const vriend = [...(samen?.get(o.id) ?? [])].find((id) => plaatPer.has(id));
    if (vriend) plaatPer.set(o.id, plaatPer.get(vriend)!);
  }
  const plaatVan = new Map<string, string>();
  for (const o of anderen) if (plaatPer.has(o.id)) for (const id of o.blokken) plaatVan.set(id, plaatPer.get(o.id)!);
  return { matrix: (b) => M.get(b.volgt ?? b.id) ?? M.get(plaatVan.get(b.id) ?? "") ?? EENHEID, plaatVan };
}

export interface GeheelContext {
  stap: Pick<HStap, "nummer" | "soort" | "onderdeel" | "vast">;
  r: TemplateResultaat;
  /** Alle blokken in de gesloten stand. */
  alle: Blok3D[];
  onderdelen: Onderdeel[];
  /** De plaat van de kast per onderdeel (uit `Samenvoeging.plaat`). */
  vastePlaat?: ReadonlyMap<string, string>;
  /** HM3: per onderdeel wat er al aan vastzit. */
  samen?: ReadonlyMap<string, ReadonlySet<string>>;
}

/**
 * N52: zet in elk beeld van een stap van een onderdeel de onderdelen erbij die er al aan vastzitten (`stap.vast`).
 * - De stand: uit een eigen blok in het beeld (zijn plaats in de gesloten doos → zijn plaats in het beeld).
 * - Een deel aan een scharnier staat open (opzij geklapt), zodat het niet over het werk hangt (V3).
 * - Zit het onderdeel op een kast, dan ligt de kast plat open (HM4); een beeld "Draai om" vervalt dan.
 * - Bij herhaling (HL8): alleen het exemplaar dat het getekende exemplaar raakt.
 */
export function metWatVastzit(beelden: Beeld[], c: GeheelContext): Beeld[] {
  const vastIds = new Set(c.stap.vast ?? []);
  const eigen = c.stap.onderdeel ? c.onderdelen.find((x) => x.id === c.stap.onderdeel) : undefined;
  if (vastIds.size === 0 || !eigen || c.stap.soort === "bouw" || LOSSE_SOORTEN.has(eigen.soort)) return beelden;
  const eigenIds = new Set(eigen.blokken);
  const erbij = c.onderdelen.filter((x) => x.id !== eigen.id && x.blokken.some((id) => vastIds.has(id)));
  if (erbij.length === 0) return beelden;
  const groepIds = new Set([...eigenIds, ...erbij.flatMap((x) => x.blokken)]);
  const kartonInGroep = c.alle.filter((b) => groepIds.has(b.id) && b.materiaal === "karton" && !b.volgt);
  const kast = erbij.find((x) => x.soort === "kast");
  // de basisstand van het geheel: één keuze (platte kast, of niets draait), of twee (scharnier open of dicht)
  const keuzes: Blok3D[][] = [];
  if (kast && (c.r.scharnieren?.length ?? 0) > 0) {
    const { matrix } = platMetVolgers(c.alle, kast, [eigen, ...erbij], c.r.linnenScharnieren ?? [], c.samen, 0, c.vastePlaat);
    keuzes.push(c.alle.map((b) => transformeer(b, matrix(b))));
  } else {
    // de scharnieren die het geheel in tweeën delen (niet alles draait mee): open
    const open = (c.r.scharnieren ?? []).filter((s) => {
      const n = kartonInGroep.filter((b) => s.blokken.includes(b.id)).length;
      return n > 0 && n < kartonInGroep.length;
    });
    if (open.length) keuzes.push(standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: Object.fromEntries(open.map((s) => [s.id, 1])) }, c.alle));
    keuzes.push(c.alle);
  }
  // V3: het deel aan het scharnier staat waar het het werk het minst hindert: open, of dicht als open in de weg zit
  // (papier door karton, karton door karton: BC3). De stand is dezelfde in alle beelden van de stap.
  const botsingen = (lijst: Beeld[]) => bc3({ stappen: [{ beelden: lijst }] } as unknown as Beeldmodel).length;
  const uitkomsten = keuzes.map((basis) => bouw(basis));
  if (uitkomsten.length === 1) return uitkomsten[0]!;
  const tel = uitkomsten.map(botsingen);
  return tel[1]! < tel[0]! ? uitkomsten[1]! : uitkomsten[0]!;

  function bouw(basis: Blok3D[]): Beeld[] {
  const eigenOnderdeel = eigen!;
  void eigenOnderdeel;
  const basisPer = new Map(basis.map((b) => [b.id, b]));
  const dichtPer = new Map(c.alle.map((b) => [b.id, b]));
  // de exemplaren van de onderdelen die erbij komen
  const exemplaren = erbij.flatMap((x) => (x.soort === "kast" || x.exemplaren.length < 2 ? [x.blokken] : x.exemplaren));
  const raakt = (a: Blok3D, b: Blok3D) => {
    const [ha, hb] = [omhulling([a]), omhulling([b])];
    return [0, 1, 2].every((i) => ha.max[i]! >= hb.min[i]! - 1.5 && hb.max[i]! >= ha.min[i]! - 1.5);
  };
  const karton = (ids: Iterable<string>) => [...ids].map((id) => dichtPer.get(id)).filter((b): b is Blok3D => !!b && b.materiaal === "karton" && !b.volgt);

  const uit: Beeld[] = [];
  for (const b of beelden) {
    if (b.fout) {
      uit.push(b);
      continue;
    }
    // HM4: op een platte kast is er niets om te draaien
    if (kast && b.soort === "omdraaien") continue;
    const getekend = b.delen.filter((d) => eigenIds.has(d.blok.id));
    // de stand: uit een eigen kartonblok; een tweede eigen blok moet dezelfde stand geven (anders is het onderdeel in
    // dit beeld geen star geheel en komt er niets bij)
    let T: Mat | undefined;
    for (const d of getekend) {
      const van = basisPer.get(d.blok.id);
      if (!van || d.blok.materiaal !== "karton" || d.blok.volgt) continue;
      T = standTussen(van, d.vol ?? d.blok);
      if (T) break;
    }
    const star =
      !!T &&
      getekend.every((d) => {
        const van = basisPer.get(d.blok.id);
        if (!van || d.blok.materiaal !== "karton" || d.blok.volgt || d.blok.prisma || d.blok.vorm?.prisma || d.vol) return true;
        const [p, q] = [hoekenVan(transformeer(van, T!)), hoekenVan(d.blok)];
        return p.length !== q.length || p.every((x, i) => afstand(x, q[i]!) < 0.5);
      });
    if (!T || !star) {
      uit.push(b);
      continue;
    }
    // HL8: de exemplaren die het getekende geheel raken (in de gesloten doos), in rondes
    // (een blok van een ander onderdeel dat het recept zelf al tekende, krijgt de stand van het geheel)
    // (niet als het het actiedeel is: de band of de strook die in deze stap op het andere deel komt)
    const inBeeld = new Set(b.delen.filter((d) => eigenIds.has(d.blok.id) || !vastIds.has(d.blok.id) || d.rol === "actie" || d.rol === "gastheer").map((d) => d.blok.id));
    const eigenDelen = b.delen.filter((d) => inBeeld.has(d.blok.id));
    const kern = karton(getekend.map((d) => d.blok.id));
    const gekozen = new Set<string[]>();
    for (let veranderd = true; veranderd; ) {
      veranderd = false;
      for (const ex of exemplaren) {
        if (gekozen.has(ex)) continue;
        if (karton(ex).some((x) => kern.some((y) => raakt(x, y)))) {
          gekozen.add(ex);
          kern.push(...karton(ex));
          veranderd = true;
        }
      }
    }
    // een onderdeel dat niets raakt (een kier in het model): al zijn exemplaren
    for (const x of erbij) {
      const eigenEx = exemplaren.filter((ex) => ex.some((id) => x.blokken.includes(id)));
      if (!eigenEx.some((ex) => gekozen.has(ex))) for (const ex of eigenEx) gekozen.add(ex);
    }
    const nieuw = [...gekozen]
      .flat()
      .filter((id) => vastIds.has(id) && !inBeeld.has(id) && basisPer.has(id))
      .map((id) => transformeer(basisPer.get(id)!, T!));
    if (nieuw.length === 0) {
      uit.push(b);
      continue;
    }
    // BR4: het vel ligt plat naast het werkstuk. Ligt het nu onder een deel dat erbij kwam, dan schuift het verder
    // weg van het werkstuk, tot het vrij ligt (10 mm ruimte).
    let papier = b.papier;
    const pts = papier.flatMap((p) => p.punten);
    const plat = b.soort === "lijmen" && papier.length > 0 && papier.every((p) => p.lijm && p.actie) && Math.max(...pts.map((p) => p[1])) - Math.min(...pts.map((p) => p[1])) < 0.5;
    if (plat) {
      const h = omhulling(nieuw);
      const lo = [0, 2].map((i) => Math.min(...pts.map((p) => p[i]!)));
      const hi = [0, 2].map((i) => Math.max(...pts.map((p) => p[i]!)));
      const over = lo[0]! < h.max[0] + 10 && hi[0]! > h.min[0] - 10 && lo[1]! < h.max[2] + 10 && hi[1]! > h.min[2] - 10;
      if (over) {
        // de vier richtingen: de kortste verschuiving die het vel ook van de eigen delen vrij houdt
        const eigenH = omhulling(getekend.map((d) => d.blok));
        const alles = { min: [Math.min(h.min[0], eigenH.min[0]), Math.min(h.min[2], eigenH.min[2])], max: [Math.max(h.max[0], eigenH.max[0]), Math.max(h.max[2], eigenH.max[2])] };
        const keuzes: Vec3[] = [
          [alles.max[0]! + 10 - lo[0]!, 0, 0],
          [alles.min[0]! - 10 - hi[0]!, 0, 0],
          [0, 0, alles.max[1]! + 10 - lo[1]!],
          [0, 0, alles.min[1]! - 10 - hi[1]!],
        ];
        const d = keuzes.sort((p, q) => Math.hypot(...p) - Math.hypot(...q))[0]!;
        papier = papier.map((p) => ({ ...p, punten: p.punten.map((q) => [q[0] + d[0], q[1] + d[1], q[2] + d[2]] as Vec3), ...(p.breuk ? { breuk: p.breuk.map((q) => [q[0] + d[0], q[1] + d[1], q[2] + d[2]] as Vec3) as [Vec3, Vec3] } : {}) }));
      }
    }
    // HM3: beweegt het hele onderdeel in dit beeld (de bak op het vel zetten), dan beweegt wat vastzit mee
    const eigenKarton = getekend.filter((d) => d.blok.materiaal === "karton" && !d.blok.volgt).map((d) => d.blok.id);
    const mee = !!b.beweging && eigenKarton.length > 0 && eigenKarton.every((id) => b.beweging!.actie.includes(id));
    const rol = mee ? (getekend.find((d) => eigenKarton.includes(d.blok.id))?.rol ?? "rest") : "rest";
    uit.push({ ...b, papier, delen: [...eigenDelen, ...delenVan(nieuw, () => rol)], ...(mee ? { beweging: { ...b.beweging!, actie: [...b.beweging!.actie, ...nieuw.map((z) => z.id)] } } : {}) });
  }
  // (na een vervallen beeld: de letters lopen door)
  if (uit.length !== beelden.length) return uit.map((b, i) => ({ ...b, id: `${c.stap.nummer}${letterVan(i)}`, letter: letterVan(i) }));
  return uit;
  }
}
