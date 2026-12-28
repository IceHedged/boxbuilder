// H25.4, HM3, N52 (plan 0.8.1, O8 en O18): één werkstuk. Wat aan een onderdeel vastzit (lijm, inzet of linnen), hoort
// in elk beeld van een stap van dat onderdeel, in de stand van dat onderdeel. Een recept tekent alleen zijn eigen
// onderdeel; deze module leest uit het beeld de stand van dat onderdeel en zet de rest erbij. Geen DOM.
import { vouwenMet } from "./vouw";
import type { HStap } from "../handleiding";
import { platteKast, type Onderdeel } from "../onderdelen";
import { draaiMat, EENHEID, hoekenVan, matMaal, matPunt, matRichting, omhulling, schuifMat, transformeer, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import { openOpTafel, standVan } from "../stand";
import type { TemplateResultaat } from "../templates";
import { contactVlakken } from "./geometrie";
import { bc3, bc31 } from "./controle";
import { letterVan, type Beeld, type Beeldmodel } from "./handeling";
import { vlakkenVan } from "../zicht";
import { delenVan } from "./recept";

/** De soorten onderdelen die uit losse platen bestaan of zelf scharnieren: hun stappen tekenen de platen los of plat. */
export const LOSSE_SOORTEN: ReadonlySet<string> = new Set(["kast", "schotten", "steun", "plaat", "legplank"]);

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

/** De omgekeerde van een starre beweging (draaiing + verschuiving). */
function starOmgekeerd(m: Mat): Mat {
  const R = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
  const t: Vec3 = [m[3], m[7], m[11]];
  const s = [0, 1, 2].map((i) => -(R[3 * i]! * t[0] + R[3 * i + 1]! * t[1] + R[3 * i + 2]! * t[2]));
  return [R[0]!, R[1]!, R[2]!, s[0]!, R[3]!, R[4]!, R[5]!, s[1]!, R[6]!, R[7]!, R[8]!, s[2]!];
}

/**
 * N57: een deel van het beeld draait om het scharnier: de blokken in `ids` (en wat ze volgt), en alles wat bij de
 * handeling hoort (papier, pijlen, maten, richtlijnen, de loep, de beweging). De andere blokken blijven staan.
 */
export function draaiBeeld(b: Beeld, Q: Mat, ids: ReadonlySet<string>): Beeld {
  const p = (x: Vec3): Vec3 => matPunt(Q, x);
  const r = (x: Vec3): Vec3 => matRichting(Q, x);
  return {
    ...b,
    delen: b.delen.map((d) => (ids.has(d.blok.id) || (d.blok.volgt !== undefined && ids.has(d.blok.volgt)) ? { ...d, blok: transformeer(d.blok, Q), ...(d.vol ? { vol: transformeer(d.vol, Q) } : {}) } : d)),
    papier: b.papier.map((x) => ({ ...x, punten: x.punten.map(p), ...(x.lijmkant ? { lijmkant: r(x.lijmkant) } : {}), ...(x.breuk ? { breuk: [p(x.breuk[0]), p(x.breuk[1])] as [Vec3, Vec3] } : {}) })),
    lijm: b.lijm.map((x) => (x.punten ? { ...x, punten: x.punten.map(p) } : x)),
    pijlen: b.pijlen.map((x) => ({ ...x, van: p(x.van), naar: p(x.naar), ...(x.via ? { via: p(x.via) } : {}) })),
    ...(b.vouwen ? { vouwen: vouwenMet(b.vouwen, Q)! } : {}),
    richtlijnen: b.richtlijnen.map((x) => ({ van: p(x.van), naar: p(x.naar) })),
    maten: b.maten.map((x) => ({ ...x, van: p(x.van), naar: p(x.naar), ...(x.opzij ? { opzij: r(x.opzij) } : {}) })),
    ...(b.loep ? { loep: { ...b.loep, midden: p(b.loep.midden) } } : {}),
    ...(b.vak ? { vak: { ...b.vak, punten: b.vak.punten.map(p) } } : {}),
    ...(b.vakken ? { vakken: b.vakken.map((v) => ({ ...v, punten: v.punten.map(p) })) } : {}),
    ...(b.kijkOp ? { kijkOp: r(b.kijkOp) } : {}),
    ...(b.beweging ? { beweging: { ...b.beweging, richting: r(b.beweging.richting), begin: p(b.beweging.begin), eind: p(b.beweging.eind) } } : {}),
  };
}

/** V816: de ruimte tussen een klep en haar losse scharniersteun op de tafel: de omslag van 15 aan elke plaat raakt niets. */
const KLEP_LOS = 35;

/**
 * O-096-70 (0.9.7, stap C2; BC31, N57, KP4, KP6; V816): een smalle klep stond in haar stappen op de rand van haar
 * scharniersteun (minder dan 100 mm²): zo blijft zij niet staan. Dan liggen beide platen plat op de tafel, de buitenkanten
 * boven: de steun een kwartslag naar buiten geklapt. Vóór het binnenlinnen zijn het twee losse platen (`los`), daarna zit de
 * steun aan de klep, met de spleet ertussen. `opSteun`: de handeling gaat over de steun: het papier, de pijlen en de maten
 * draaien mee, en de kant waar haar vel op komt (in het beeld `opSteun` ligt het vel plat tegen de steun) ligt boven. Een beeld waarin de klep omgedraaid ligt (de steun erbovenop), of met een brede steun, blijft hetzelfde (G22).
 */
export function klepUitgeklapt(b: Beeld, klep: string, steun: string, los: boolean, opSteun?: Beeld): Beeld {
  const van = (id: string) => b.delen.find((d) => d.blok.id === id);
  const [kl, ks] = [van(klep), van(steun)];
  if (!kl || !ks) return b;
  const [K, S] = [omhulling([kl.vol ?? kl.blok]), omhulling([ks.vol ?? ks.blok])];
  if ((S.max[0] - S.min[0]) * (S.max[2] - S.min[2]) >= 100 || S.max[1] > K.min[1] + 1) return b;
  // de dunne as van de steun, en de kant van de klep waar zij hangt
  const d = S.max[0] - S.min[0] < S.max[2] - S.min[2] ? 0 : 2;
  const kant = S.min[d] + S.max[d] >= K.min[d] + K.max[d] ? 1 : -1;
  const as: Vec3 = d === 0 ? [0, 0, 1] : [1, 0, 0];
  const hoek = [Math.PI / 2, -Math.PI / 2].find((h) => matRichting(draaiMat([0, 0, 0], as, h), [0, -1, 0])[d]! * kant > 0.5)!;
  // het vel ligt tegen de kant van de steun naar de klep: dan ligt die kant boven (een halve slag verder)
  const vel = (opSteun?.papier ?? []).filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[d]!));
  const binnen = vel.length > 0 && (vel.reduce((s, x) => s + x, 0) / vel.length - (S.min[d] + S.max[d]) / 2) * kant < 0;
  const D = binnen ? matMaal(draaiMat([0, 0, 0], [0, 1, 0], Math.PI), draaiMat([0, 0, 0], as, -hoek)) : draaiMat([0, 0, 0], as, hoek);
  const na = omhulling([transformeer(ks.vol ?? ks.blok, D)]);
  const ruimte = los ? KLEP_LOS : K.min[1] - S.max[1];
  const schuif: Vec3 = [0, K.max[1] - na.max[1], 0];
  schuif[d] = kant > 0 ? K.max[d] + ruimte - na.min[d] : K.min[d] - ruimte - na.max[d];
  const Q = matMaal(schuifMat(schuif), D);
  // (het vel dat plat op de tafel wordt ingesmeerd, ligt al goed)
  const uit = opSteun && b.soort !== "lijmen" ? draaiBeeld(b, Q, new Set([steun])) : { ...b, delen: draaiBeeld(b, Q, new Set([steun])).delen };
  // (de draaipijl van "Draai de klep om" gaat om de twee platen samen)
  if (b.soort === "omdraaien") {
    const h = omhulling(uit.delen.map((x) => x.blok));
    const m = (h.min[1] + h.max[1]) / 2;
    uit.pijlen = uit.pijlen.map((p) => (p.soort === "draai" ? { ...p, van: [h.min[0], m, h.max[2] + 5], naar: [h.max[0], m, h.max[2] + 5] } : p));
  }
  return uit;
}

/**
 * BR4, N57 d: een plat vel met lijm ("Leg vel P9 plat, lijmkant boven") ligt op de tafel: op de hoogte van het laagste
 * karton in het beeld, en naast het werkstuk (10 mm ruimte). Het vel zweeft niet op de hoogte waar het later op het
 * onderdeel komt.
 */
export function velOpTafel(beelden: Beeld[], naast: ReadonlySet<Beeld> = new Set()): Beeld[] {
  return beelden.map((b) => {
    const vel = b.papier.filter((p) => p.actie && p.lijm && !p.geest);
    if (b.soort !== "lijmen" || b.fout || vel.length === 0) return b;
    const pts = vel.flatMap((p) => p.punten);
    const ys = pts.map((p) => p[1]);
    if (Math.max(...ys) - Math.min(...ys) > 0.5) return b;
    const karton = b.delen.filter((d) => d.blok.materiaal === "karton" && !d.geest).map((d) => d.blok);
    if (karton.length === 0) return b;
    const tafel = Math.min(...karton.flatMap((z) => vlakkenVan(z).flatMap((v) => v.punten.map((q) => q[1]))));
    const dy = tafel - Math.min(...ys);
    // (tot 6 mm blijft het vel liggen: het ligt op of onder een plaat van de stap)
    // (O-096-70, V816: naast een uitgeklapte klep ligt het vel altijd los van de platen)
    if (Math.abs(dy) <= 6 && !naast.has(b)) return b;
    // naast het werkstuk: de kortste van de vier verschuivingen die het vel vrij legt
    const h = omhulling(karton);
    const lo = [0, 2].map((i) => Math.min(...pts.map((p) => p[i]!)));
    const hi = [0, 2].map((i) => Math.max(...pts.map((p) => p[i]!)));
    let d: Vec3 = [0, dy, 0];
    if (lo[0]! < h.max[0] + 10 && hi[0]! > h.min[0] - 10 && lo[1]! < h.max[2] + 10 && hi[1]! > h.min[2] - 10) {
      const keuzes: Vec3[] = [
        [h.max[0] + 10 - lo[0]!, dy, 0],
        [0, dy, h.max[2] + 10 - lo[1]!],
        [h.min[0] - 10 - hi[0]!, dy, 0],
        [0, dy, h.min[2] - 10 - hi[1]!],
      ];
      d = keuzes.sort((p, q) => Math.hypot(p[0], p[2]) - Math.hypot(q[0], q[2]))[0]!;
    }
    const schuif = (q: Vec3): Vec3 => [q[0] + d[0], q[1] + d[1], q[2] + d[2]];
    const mee = new Set(vel);
    return { ...b, papier: b.papier.map((p) => (mee.has(p) ? { ...p, punten: p.punten.map(schuif), ...(p.breuk ? { breuk: [schuif(p.breuk[0]), schuif(p.breuk[1])] as [Vec3, Vec3] } : {}) } : p)) };
  });
}

export interface GeheelContext {
  stap: Pick<HStap, "nummer" | "soort" | "onderdeel" | "vast"> & { vlak?: string };
  r: TemplateResultaat;
  /** Alle blokken in de gesloten stand. */
  alle: Blok3D[];
  onderdelen: Onderdeel[];
  /** De plaat van de kast per onderdeel (uit `Samenvoeging.plaat`). */
  vastePlaat?: ReadonlyMap<string, string>;
  /** HM3: per onderdeel wat er al aan vastzit. */
  samen?: ReadonlyMap<string, ReadonlySet<string>>;
  /** N50: de stap legt de stand van een scharnier vast (de klep in het verlengde van de achterwand): geen keuze. */
  stand?: Record<string, number>;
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
  // (N57: de stand helemaal open, als open tot de tafel minder ver is: alleen als die minder botst)
  let helemaalOpen: Blok3D[] | undefined;
  // (N57: haaks open, 90°, als het scharnier verder open kan)
  let haaksOpen: Blok3D[] | undefined;
  // V337 (ronde 0.9.3; BC31): staat in de stand "open" een valklep boven open (VL3), dan draagt het deurtje de doos
  let valklepBoven = false;
  // V348 (ronde 0.9.3; V320, KT1): de onderzijde van een klep met een klepstop komt als laatste, in de cel.
  // Dan ligt de doos op haar achterkant en de klep haaks open op de tafel, de onderzijde boven. De scharniersteun
  // draait niet mee: hij zit al vast aan de doos (hoort hier bij de doos)
  const klepOnder = eigen.soort === "klep" && /\.onderzijde$/.test(c.stap.vlak ?? "") && ((c.r.modulair?.kleppen ?? []) as { exemplaren: { blok: string; linten?: unknown[] }[] }[]).some((k) => k.exemplaren.some((e) => (e.linten?.length ?? 0) > 0 && eigenIds.has(e.blok)));
  const draaiend = new Set<string>();
  if (kast && (c.r.scharnieren?.length ?? 0) > 0) {
    const { matrix } = platMetVolgers(c.alle, kast, [eigen, ...erbij], c.r.linnenScharnieren ?? [], c.samen, 0, c.vastePlaat);
    keuzes.push(c.alle.map((b) => transformeer(b, matrix(b))));
  } else if (c.stand) {
    // N50: één vel over doos en klep: de klep staat in het verlengde van de achterwand
    keuzes.push(standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: c.stand }, c.alle));
  } else {
    // de scharnieren die het geheel in tweeën delen (niet alles draait mee): open
    const open = (c.r.scharnieren ?? []).filter((s) => {
      const n = kartonInGroep.filter((b) => s.blokken.includes(b.id)).length;
      return n > 0 && n < kartonInGroep.length;
    });
    const boven = new Set((c.r.modulair?.deuren ?? []).filter((d) => d.scharnier === "boven").flatMap((d) => d.exemplaren.map((e) => e.draai)));
    valklepBoven = open.some((s) => boven.has(s.id));
    if (klepOnder && open.length) {
      for (const s of open) for (const id of s.blokken) draaiend.add(id);
      keuzes.push(standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: Object.fromEntries(open.map((s) => [s.id, Math.PI / 2 / Math.abs(s.hoek)])) }, c.alle));
    }
    // N57: open tot de tafel (het deel dat draait zakt niet onder de doos)
    if (open.length && !klepOnder) keuzes.push(standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: Object.fromEntries(open.map((s) => [s.id, openOpTafel(c.r, s.id, c.alle)])) }, c.alle));
    const recht = (s: (typeof open)[number]) => Math.min(openOpTafel(c.r, s.id, c.alle), Math.PI / 2 / Math.abs(s.hoek));
    if (open.some((s) => recht(s) < openOpTafel(c.r, s.id, c.alle) - 1e-6)) haaksOpen = standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: Object.fromEntries(open.map((s) => [s.id, recht(s)])) }, c.alle);
    if (open.some((s) => openOpTafel(c.r, s.id, c.alle) < 1)) helemaalOpen = standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: Object.fromEntries(open.map((s) => [s.id, 1])) }, c.alle);
    if (!(klepOnder && open.length)) keuzes.push(c.alle);
  }
  // V3: het deel aan het scharnier staat waar het het werk het minst hindert: open, of dicht als open in de weg zit
  // (papier door karton, karton door karton: BC3). De stand is dezelfde in alle beelden van de stap.
  // N57 (BC31): bij even veel botsingen de stand waarin het werkstuk het vaakst op een vlak rust (niet op een rand of
  // een punt: de bak die scheef onder de klep hangt)
  const botsingen = (lijst: Beeld[]) => {
    const m = { stappen: [{ beelden: lijst }] } as unknown as Beeldmodel;
    return bc3(m).length + bc31(m).length / 1000;
  };
  const standPer = new Map<Beeld, Mat>();
  // V347 (ronde 0.9.3; BC30): een beeld waarin het onderdeel geen star geheel is, krijgt niets erbij
  const mislukt = new Set<Beeld>();
  const uitkomsten = keuzes.map((basis) => bouw(basis));
  if (uitkomsten.length === 1) return uitkomsten[0]!;
  // N57: de gemengde stand: per beeld de beste van
  //  1. dicht (de doos ligt stabiel);
  //  2. dicht, met het onderdeel van de stap en zijn papier open om het scharnier (alleen een vouwbeeld, en alleen als
  //     het onderdeel zelf draait: de klep, een deur). De rest blijft liggen;
  //  3. haaks open (90°: de rest staat op een vlak, niet op een rand);
  //  4. open tot de tafel.
  // De beste: de minste botsingen (BC3), dan rust op een vlak (BC31), dan deze volgorde.
  // V337: alleen als de rest in die stand hoger ligt dan het deurtje (het deurtje draagt haar); bij binnen bekleden ligt de doos eronder
  if (valklepBoven) {
    const laag = (b: Beeld, eigenDeel: boolean) => Math.min(...b.delen.filter((d) => d.blok.materiaal === "karton" && !d.blok.volgt && eigenIds.has(d.blok.id) === eigenDeel).map((d) => d.blok.min[1]));
    const b0 = uitkomsten[0]![0];
    valklepBoven = eigen.soort === "deur" && !!b0 && laag(b0, false) > laag(b0, true) + 6;
  }
  const openPer = new Map(keuzes[0]!.map((z) => [z.id, z]));
  const bewogen = new Set(c.alle.filter((z) => openPer.get(z.id) !== z).map((z) => z.id));
  const anker = c.alle.find((z) => eigenIds.has(z.id) && bewogen.has(z.id) && z.materiaal === "karton" && !z.volgt && standTussen(z, openPer.get(z.id)!));
  const R = anker ? standTussen(anker, openPer.get(anker.id)!) : undefined;
  const haaks = haaksOpen ? bouw(haaksOpen) : undefined;
  const maat = (z: Beeld) => {
    const m = { stappen: [{ beelden: [z] }] } as unknown as Beeldmodel;
    return bc3(m).length * 1000 + bc31(m).length;
  };
  if (!haaks || haaks.length === uitkomsten[1]!.length) {
    uitkomsten.push(
      uitkomsten[1]!.map((z, i) => {
        let best = z;
        let laagst = maat(z);
        if (laagst === 0) return z;
        const T = standPer.get(z);
        const kandidaten: Beeld[] = [];
        // (alleen een vouwbeeld: een vel plat op de tafel of een onderdeel dat op het vel komt, draait niet mee)
        if (T && R && z.soort === "vouwen") kandidaten.push(draaiBeeld(z, matMaal(matMaal(T, R), starOmgekeerd(T)), bewogen));
        if (haaks) kandidaten.push(haaks[i]!);
        if (!valklepBoven) kandidaten.push(uitkomsten[0]![i]!);
        for (const k of kandidaten) {
          const w = maat(k);
          if (w < laagst) [best, laagst] = [k, w];
        }
        return best;
      }),
    );
  }
  if (helemaalOpen) uitkomsten.push(bouw(helemaalOpen));
  const tel = uitkomsten.map(botsingen);
  // V347: een stand die het werkstuk niet compleet tekent, verliest van een stand die dat wel doet (BC30 boven BC3: de
  // klep met een klepstop krijgt haar onderzijde in de doos, V320; open is zij met haar scharniersteun geen geheel)
  const onvolledig = uitkomsten.map((u) => u.filter((b) => mislukt.has(b)).length);
  if (onvolledig.some((n) => n === 0)) onvolledig.forEach((n, i) => (tel[i] = tel[i]! + (n > 0 ? 1e6 : 0)));
  // V337: die stand (de doos boven het rechtop staande deurtje) komt pas na de andere
  if (valklepBoven) tel[0] = tel[0]! + 0.5;
  // (bij gelijke stand: open, dan dicht, dan gemengd, dan helemaal open)
  return uitkomsten[tel.indexOf(Math.min(...tel))]!;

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
    // V348: de klep ligt al open op de tafel: niet omdraaien
    if (klepOnder && draaiend.size && b.soort === "omdraaien") continue;
    const bijDoos = (id: string) => klepOnder && draaiend.size > 0 && eigenIds.has(id) && !draaiend.has(id) && !(dichtPer.get(id)?.volgt && draaiend.has(dichtPer.get(id)!.volgt!));
    const getekend = b.delen.filter((d) => eigenIds.has(d.blok.id) && !bijDoos(d.blok.id));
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
      if (vastIds.size && b.delen.some((d) => eigenIds.has(d.blok.id) && d.blok.materiaal === "karton")) mislukt.add(b);
      uit.push(b);
      continue;
    }
    // HL8: de exemplaren die het getekende geheel raken (in de gesloten doos), in rondes
    // (een blok van een ander onderdeel dat het recept zelf al tekende, krijgt de stand van het geheel)
    // (niet als het het actiedeel is: de band of de strook die in deze stap op het andere deel komt)
    const inBeeld = new Set(b.delen.filter((d) => !bijDoos(d.blok.id) && (eigenIds.has(d.blok.id) || !vastIds.has(d.blok.id) || d.rol === "actie" || d.rol === "gastheer")).map((d) => d.blok.id));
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
    const nieuw = [...[...gekozen].flat(), ...[...eigenIds].filter(bijDoos)]
      .filter((id) => (vastIds.has(id) || bijDoos(id)) && !inBeeld.has(id) && basisPer.has(id))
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
      // V337 (BC31, BR4): bij een valklep boven reikt de doos onder het deurtje: het vel ligt op de tafel van het werkstuk
      const onder = Math.min(...nieuw.map((z) => z.min[1])) - Math.min(...papier.flatMap((p) => p.punten.map((q) => q[1])));
      if (valklepBoven && onder < -0.5) papier = papier.map((p) => ({ ...p, punten: p.punten.map((q) => [q[0], q[1] + onder, q[2]] as Vec3), ...(p.breuk ? { breuk: p.breuk.map((q) => [q[0], q[1] + onder, q[2]] as Vec3) as [Vec3, Vec3] } : {}) }));
    }
    // HM3: beweegt het hele onderdeel in dit beeld (de bak op het vel zetten), dan beweegt wat vastzit mee
    const eigenKarton = getekend.filter((d) => d.blok.materiaal === "karton" && !d.blok.volgt).map((d) => d.blok.id);
    const mee = !!b.beweging && eigenKarton.length > 0 && eigenKarton.every((id) => b.beweging!.actie.includes(id));
    const rol = mee ? (getekend.find((d) => eigenKarton.includes(d.blok.id))?.rol ?? "rest") : "rest";
    const klaar: Beeld = { ...b, papier, delen: [...eigenDelen, ...delenVan(nieuw, () => rol)], ...(mee ? { beweging: { ...b.beweging!, actie: [...b.beweging!.actie, ...nieuw.map((z) => z.id)] } } : {}) };
    if (basis === c.alle) standPer.set(klaar, T);
    uit.push(klaar);
  }
  // (na een vervallen beeld: de letters lopen door)
  if (uit.length !== beelden.length) return uit.map((b, i) => ({ ...b, id: `${c.stap.nummer}${letterVan(i)}`, letter: letterVan(i) }));
  return uit;
  }
}
