// H17.6, 27.31 RP4 (V519, V550; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de botsingscontrole KB5 van de
// nieuwe basissen: de hele baan in de ruimte. KB1–KB4 (botsing.ts) slaan een scharnier met een ouder over, vergelijken
// geen groepen met verschillende assen en laten lades weg; KB5 doet dat wel. Alleen een beweging met fasen (RP3 a) loopt
// door KB5; de oude ontwerpen niet (G22, G23). Zuiver, geen DOM. Alle maten in mm.
//
// Zo werkt het: elk blok hoort bij één lichaam (zijn lade en zijn scharnier). De baan is een rij standen; tussen twee
// standen beweegt het verste punt ten hoogste KB5_STAP. In elke stand toetst de app elk paar blokken van twee lichamen
// die ten opzichte van elkaar bewogen hebben: de diepste overlap van de twee vormen (SAT in de ruimte, convexe vormen).
// Raken is geen botsen: pas een overlap boven KB5_GRENS telt.
import type { MetPlan } from "./contract/vorm";
import { vormVan as basisVorm } from "./contract/vormen";
import { matMaal, matPunt, matRichting, vlakAssen, vormVan, type Blok3D, type Ladebeweging, type Mat, type Scharnier, type Vec3 } from "./ruimte";
import { aantalFasen, heeftFasen, standMatrices, type Beweging, type Stand } from "./stand";

/** M10 (H17): de id van de beweging van het deksel van de toren (de Bakkentoren D5). */
export const TOREN_DEKSEL = "deksel";

/** RP4 (V519): tussen twee standen beweegt het verste punt ten hoogste 1 mm. */
export const KB5_STAP = 1;
/**
 * RP4 (V550): de grens van KB5: twee delen botsen als zij meer dan 0,05 mm in elkaar zitten. Gemeten op het voorbeeld
 * Ladetoren (de diepste overlap over de hele baan is 0); KB2 rekent met 0,3, dus deze grens is strenger (G23).
 */
export const KB5_GRENS = 0.05;

/** RP4: één botsing: de twee blokken, de diepte van de overlap, het deel van de baan en de plaats erin (0 … 1). */
export interface BaanBotsing {
  a: string;
  b: string;
  /** De diepste overlap van dit paar over de hele baan (mm). */
  diep: number;
  /** "dicht", "scharnier <id>", "lade <id>", "fase <k>" (alles van die fase samen). */
  deel: string;
  /** De plaats in het deel van de baan waar het paar het eerst botst (0 = het begin, 1 = het eind). */
  bij: number;
}

/** Een convexe vorm in de wereld: haar hoekpunten, de normalen van haar vlakken en de richtingen van haar ribben. */
interface Lichaam {
  punten: Vec3[];
  normalen: Vec3[];
  ribben: Vec3[];
  min: Vec3;
  max: Vec3;
}

const kruis = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Is de veelhoek convex (alle bochten dezelfde kant op)? */
function convex(p: [number, number][]): boolean {
  let teken = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i]!;
    const b = p[(i + 1) % p.length]!;
    const c = p[(i + 2) % p.length]!;
    const k = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(k) < 1e-9) continue;
    if (teken !== 0 && Math.sign(k) !== teken) return false;
    teken = Math.sign(k);
  }
  return true;
}

/** De vorm van een blok in zijn eigen assen: de hoekpunten, de normalen en de ribben, met de matrix naar de dichte stand. */
interface Eigen {
  punten: Vec3[];
  normalen: Vec3[];
  ribben: Vec3[];
  matrix: Mat;
}

/**
 * De vorm van een blok in zijn eigen assen. Een prisma met een convexe veelhoek houdt zijn vorm; een prisma dat niet
 * convex is, telt als zijn omvattende doos (strenger, nooit ruimer).
 */
function eigenVorm(b: Blok3D): Eigen {
  const v = vormVan(b);
  const punten: Vec3[] = [];
  const normalen: Vec3[] = [];
  let ribben: Vec3[] = [];
  const as = (i: number): Vec3 => [i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0];
  if (v.prisma && convex(v.prisma.punten)) {
    const { as: pa, punten: veelhoek } = v.prisma;
    const [u, w] = vlakAssen(pa);
    for (const y of [v.min[pa]!, v.max[pa]!]) {
      for (const [p, q] of veelhoek) {
        const x: Vec3 = [0, 0, 0];
        x[u] = p;
        x[w] = q;
        x[pa] = y;
        punten.push(x);
      }
    }
    normalen.push(as(pa));
    ribben.push(as(pa));
    for (let i = 0; i < veelhoek.length; i++) {
      const a = veelhoek[i]!;
      const c = veelhoek[(i + 1) % veelhoek.length]!;
      const d: Vec3 = [0, 0, 0];
      d[u] = c[0] - a[0];
      d[w] = c[1] - a[1];
      if (Math.hypot(d[u], d[w]) < 1e-9) continue;
      const n: Vec3 = [0, 0, 0];
      n[u] = -d[w];
      n[w] = d[u];
      normalen.push(n);
      ribben.push(d);
    }
  } else {
    for (const x of [v.min[0], v.max[0]]) for (const y of [v.min[1], v.max[1]]) for (const z of [v.min[2], v.max[2]]) punten.push([x, y, z]);
    for (let i = 0; i < 3; i++) normalen.push(as(i));
    // bij een doos zijn de ribben de normalen
    ribben = normalen;
  }
  return { punten, normalen, ribben, matrix: v.matrix };
}

/** De vorm van een blok in een stand (de matrix van de stand na de eigen matrix van het blok). */
function lichaam(b: Blok3D, m: Mat, eigen: Eigen = eigenVorm(b)): Lichaam {
  const M = matMaal(m, eigen.matrix);
  const punten = eigen.punten.map((p) => matPunt(M, p));
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const p of punten) {
    for (let i = 0; i < 3; i++) {
      if (p[i]! < min[i]!) min[i] = p[i]!;
      if (p[i]! > max[i]!) max[i] = p[i]!;
    }
  }
  const normalen = eigen.normalen.map((n) => matRichting(M, n));
  return { punten, normalen, ribben: eigen.ribben === eigen.normalen ? normalen : eigen.ribben.map((n) => matRichting(M, n)), min, max };
}

/** De omvattende doos van een rij vormen. */
function huls(vormen: Lichaam[]): { min: Vec3; max: Vec3 } {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const v of vormen) {
    for (let i = 0; i < 3; i++) {
      if (v.min[i]! < min[i]!) min[i] = v.min[i]!;
      if (v.max[i]! > max[i]!) max[i] = v.max[i]!;
    }
  }
  return { min, max };
}

/** De overlap van twee vormen langs één as (≤ 0 = los of rakend). */
function langs(a: Lichaam, b: Lichaam, n: Vec3): number {
  const l = Math.hypot(n[0], n[1], n[2]);
  if (l < 1e-9) return Infinity;
  let a0 = Infinity;
  let a1 = -Infinity;
  let b0 = Infinity;
  let b1 = -Infinity;
  for (const p of a.punten) {
    const w = (p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) / l;
    if (w < a0) a0 = w;
    if (w > a1) a1 = w;
  }
  for (const p of b.punten) {
    const w = (p[0] * n[0] + p[1] * n[1] + p[2] * n[2]) / l;
    if (w < b0) b0 = w;
    if (w > b1) b1 = w;
  }
  return Math.min(a1, b1) - Math.max(a0, b0);
}

/**
 * RP4: de diepste overlap van twee convexe vormen in de ruimte (SAT: de normalen van beide vormen en de kruisproducten
 * van hun ribben). 0 = zij liggen los of raken elkaar (binnen `grens`); anders de kleinste afstand waarover een van de
 * twee moet wijken.
 */
function diepte(a: Lichaam, b: Lichaam, grens: number): number {
  for (let i = 0; i < 3; i++) if (a.max[i]! <= b.min[i]! + grens || b.max[i]! <= a.min[i]! + grens) return 0;
  let kleinste = Infinity;
  const toets = (n: Vec3): boolean => {
    const d = langs(a, b, n);
    if (d <= grens) return false;
    if (d < kleinste) kleinste = d;
    return true;
  };
  for (const n of a.normalen) if (!toets(n)) return 0;
  for (const n of b.normalen) if (!toets(n)) return 0;
  for (const p of a.ribben) for (const q of b.ribben) if (!toets(kruis(p, q))) return 0;
  return kleinste;
}

/** RP4: de diepste overlap van twee blokken in hun eigen stand (mm; 0 = los of rakend). Voor de tests. */
export function overlapDiepte(a: Blok3D, b: Blok3D, grens = KB5_GRENS): number {
  const E: Mat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  return diepte(lichaam(a, E), lichaam(b, E), grens);
}

const gelijk = (a: Mat, b: Mat): boolean => {
  if (a === b) return true;
  for (let i = 0; i < 12; i++) if (!(Math.abs(a[i]! - b[i]!) < 1e-12)) return false;
  return true;
};

/** Een stuk van de baan: van de ene stand naar de andere, met zijn naam en hoe ver het verste punt beweegt. */
interface Baandeel {
  deel: string;
  /** De fase van dit deel van de baan (RP3 a). */
  fase: number;
  van: Stand;
  naar: Stand;
}

const mengStand = (a: Stand, b: Stand, f: number): Stand => {
  const meng = (x: Record<string, number> = {}, y: Record<string, number> = {}) => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map((k) => [k, (x[k] ?? 0) + ((y[k] ?? 0) - (x[k] ?? 0)) * f]));
  return { open: 0, deksel: 0, lades: meng(a.lades, b.lades), scharnieren: meng(a.scharnieren, b.scharnieren) };
};

/** RP4, KB5: de opties: de grootste hoek per scharnier (radialen; zonder: zijn eigen hoek), de stap en de grens. */
export interface Kb5Opties {
  maxHoek?: Record<string, number>;
  stap?: number;
  grens?: number;
  /**
   * TO2 (a), M10 (V565): de lades die na hun eigen fase WEG zijn (het deksel van de toren: het gaat eerst af). Zij tellen
   * mee in de dichte stand en in hun eigen fase (de weg omhoog), niet in de fasen daarna. Zonder: geen.
   */
  weg?: string[];
  /**
   * ZN1, ZN4, V632 (5) (0.9.6, stap G; herstel na het nakijken van V630): paren van een lade en een andere beweging van
   * dezelfde fase die ook KRUISELINGS getoetst worden: de lade helemaal uit en de andere beweging van dicht naar open, en
   * de andere open en de lade van dicht naar uit. Zonder deze delen loopt de baan alleen "elk apart" en "alles tegelijk":
   * een lade die uit is en een klep die half open staat, raken elkaar daarbuiten. Zonder: geen (elk ander ontwerp, G22).
   */
  kruis?: { lade: string; met: string }[];
}

/**
 * RP4 (V519), LO2: de delen van de baan. Fase k: elk scharnier en elke lade van die fase apart (de eerdere fasen open,
 * de rest dicht), en alles van die fase samen. Een scharnier draait tot zijn grootste hoek (`maxHoek`: de romp van de
 * ladetoren tot 110°); de volgende fase begint bij de gewone open stand (90°). Een lade schuift helemaal uit; het eind
 * van de laatste fase is de eindstand met alle lades uit.
 */
function baandelen(r: Pick<Beweging, "scharnieren" | "lades">, maxHoek: Record<string, number>, kruis: NonNullable<Kb5Opties["kruis"]> = []): Baandeel[] {
  const scharnieren = r.scharnieren ?? [];
  const lades = r.lades ?? [];
  const n = aantalFasen(r);
  const uit: Baandeel[] = [];
  const stand = (s: Record<string, number>, l: Record<string, number>): Stand => ({ open: 0, deksel: 0, lades: { ...l }, scharnieren: { ...Object.fromEntries(scharnieren.map((x) => [x.id, 0])), ...s } });
  const openS: Record<string, number> = {};
  const openL: Record<string, number> = {};
  for (let k = 1; k <= n; k++) {
    // RP3 (c), ZN4: een recht scharnier volgt zijn ouder en heeft geen eigen deel van de baan (de zwenkbak en haar andere
    // armen bewegen met de eerste arm mee)
    const sk = scharnieren.filter((s) => (s.fase ?? 1) === k && !s.recht);
    const lk = lades.filter((l) => (l.fase ?? 1) === k);
    const begin = stand(openS, openL);
    const ver = (s: Scharnier) => (s.hoek === 0 ? 0 : (maxHoek[s.id] ?? s.hoek) / s.hoek);
    if (sk.length + lk.length > 1) {
      for (const s of sk) uit.push({ deel: `scharnier ${s.id}`, fase: k, van: begin, naar: stand({ ...openS, [s.id]: ver(s) }, openL) });
      for (const l of lk) uit.push({ deel: `lade ${l.id}`, fase: k, van: begin, naar: stand(openS, { ...openL, [l.id]: 1 }) });
    }
    if (sk.length + lk.length > 0) uit.push({ deel: `fase ${k}`, fase: k, van: begin, naar: stand({ ...openS, ...Object.fromEntries(sk.map((s) => [s.id, ver(s)])) }, { ...openL, ...Object.fromEntries(lk.map((l) => [l.id, 1])) }) });
    // V632 (5): de lade aan de naad en een andere beweging van deze fase, kruiselings
    for (const x of kruis) {
      const l = lk.find((y) => y.id === x.lade);
      const s = sk.find((y) => y.id === x.met);
      const m = lk.find((y) => y.id === x.met && y.id !== x.lade);
      if (!l || (!s && !m)) continue;
      const uitL = { ...openL, [l.id]: 1 };
      if (s) {
        uit.push({ deel: `lade ${l.id} uit: scharnier ${s.id}`, fase: k, van: stand(openS, uitL), naar: stand({ ...openS, [s.id]: ver(s) }, uitL) });
        uit.push({ deel: `scharnier ${s.id} open: lade ${l.id}`, fase: k, van: stand({ ...openS, [s.id]: ver(s) }, openL), naar: stand({ ...openS, [s.id]: ver(s) }, uitL) });
      } else if (m) {
        uit.push({ deel: `lade ${l.id} uit: lade ${m.id}`, fase: k, van: stand(openS, uitL), naar: stand(openS, { ...uitL, [m.id]: 1 }) });
        uit.push({ deel: `lade ${m.id} uit: lade ${l.id}`, fase: k, van: stand(openS, { ...openL, [m.id]: 1 }), naar: stand(openS, { ...uitL, [m.id]: 1 }) });
      }
    }
    for (const s of sk) openS[s.id] = 1;
    for (const l of lk) openL[l.id] = 1;
  }
  return uit;
}

/**
 * RP3, KB1 (V518; V569, voorlopig): elk blok staat in ten hoogste één scharnier. Geeft de blokken die in twee of meer
 * scharnieren staan, met die scharnieren. KB5 rekent per blok met één scharnier (het laatste) en zou zo'n blok stil
 * verkeerd bewegen; INV5 meldt het daarom voor elke beweging met fasen.
 */
export function blokkenInTweeScharnieren(r: Pick<Beweging, "scharnieren">): { blok: string; scharnieren: string[] }[] {
  const waar = new Map<string, string[]>();
  for (const s of r.scharnieren ?? []) for (const id of new Set(s.blokken)) waar.set(id, [...(waar.get(id) ?? []), s.id]);
  return [...waar.entries()].filter(([, lijst]) => lijst.length > 1).map(([blok, scharnieren]) => ({ blok, scharnieren }));
}

/**
 * RP4, KB5 (V519, V550): de botsingen over de hele baan van een beweging: de dichte stand, en elk deel van de baan in
 * stappen waarbij het verste punt ten hoogste 1 mm beweegt. Per paar blokken één regel (de diepste overlap, en waar het
 * paar het eerst botst). Leeg = geen botsing. Het karton telt mee en de knoppen; stroken, lusjes en papier niet.
 */
export function kb5(r: Beweging, opties: Kb5Opties = {}): BaanBotsing[] {
  const grens = opties.grens ?? KB5_GRENS;
  const stap = opties.stap ?? KB5_STAP;
  const scharnieren = r.scharnieren ?? [];
  const lades = r.lades ?? [];
  // het karton, en de knoppen (RP4: een dichte lade telt mee met haar frontplaat en haar greep; het lusje is band en geeft mee)
  // SI1 (0.9.6, V536): en de vulling op een klep of een dekseltje: de controle rekent met plaat plus vulling
  const blokken = r.blokken.filter((b) => (b.materiaal === "karton" ? !b.volgt : b.code === "knop" || b.code === "vulling"));
  const kern = (b: Blok3D) => b.volgt ?? b.id;
  // KB1: het lichaam van een blok: zijn lade en zijn scharnier (elk blok in ten hoogste één scharnier)
  const ladeVan = new Map<string, Ladebeweging>();
  for (const l of lades) for (const id of [...l.blokken, ...(l.tegen ?? [])]) ladeVan.set(id, l);
  const scharnierVan = new Map<string, Scharnier>();
  for (const s of scharnieren) for (const id of s.blokken) scharnierVan.set(id, s);
  const perId = new Map(scharnieren.map((s) => [s.id, s]));
  const sleutel = blokken.map((b) => `${ladeVan.get(kern(b))?.id ?? ""}|${scharnierVan.get(kern(b))?.id ?? ""}`);
  // hoe ver een punt van een blok ten hoogste van een as ligt (dicht)
  const straal = (b: Blok3D, s: Scharnier): number => {
    const l = Math.hypot(...s.as) || 1;
    const a: Vec3 = [s.as[0] / l, s.as[1] / l, s.as[2] / l];
    let uit = 0;
    for (const p of lichaam(b, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]).punten) {
      const d: Vec3 = [p[0] - s.punt[0], p[1] - s.punt[1], p[2] - s.punt[2]];
      const k = d[0] * a[0] + d[1] * a[1] + d[2] * a[2];
      uit = Math.max(uit, Math.hypot(d[0] - a[0] * k, d[1] - a[1] * k, d[2] - a[2] * k));
    }
    return uit;
  };
  const stralen = new Map<string, number>();
  const straalVan = (b: Blok3D, s: Scharnier) => {
    const k = `${b.id}|${s.id}`;
    if (!stralen.has(k)) stralen.set(k, straal(b, s));
    return stralen.get(k)!;
  };
  // de hoek (radialen, zonder teken) van een scharnier in een stand; een recht scharnier: die van zijn eerste vrije ouder
  const draai = (s: Scharnier, st: Stand): number => {
    let x = s;
    for (let i = 0; x.recht && x.ouder && perId.has(x.ouder) && i < scharnieren.length; i++) x = perId.get(x.ouder)!;
    return (st.scharnieren?.[x.id] ?? 0) * Math.abs(x.hoek);
  };
  const weg = (van: Stand, naar: Stand): number => {
    let grootste = 0;
    for (const b of blokken) {
      let w = 0;
      const l = ladeVan.get(kern(b));
      // een lade die uit is, ligt verder van de as
      const uit = l ? Math.max(van.lades[l.id] ?? 0, naar.lades[l.id] ?? 0) * l.afstand : 0;
      if (l) w += Math.abs((naar.lades[l.id] ?? 0) - (van.lades[l.id] ?? 0)) * l.afstand;
      const bak = l?.naBak ? lades.find((x) => x.id === l.naBak) : undefined;
      if (bak) w += Math.abs((naar.lades[bak.id] ?? 0) - (van.lades[bak.id] ?? 0)) * bak.afstand;
      for (let s = scharnierVan.get(kern(b)); s; s = s.ouder ? perId.get(s.ouder) : undefined) {
        // RP3 (c): een recht scharnier draait zo ver als het scharnier waar zijn keten van ouders op uitkomt
        const d = Math.abs(draai(s, naar) - draai(s, van));
        if (d > 0) w += d * (straalVan(b, s) + uit);
      }
      grootste = Math.max(grootste, w);
    }
    return grootste;
  };
  const gevonden = new Map<string, BaanBotsing>();
  const eigen = blokken.map(eigenVorm);
  // de lichamen: de blokken met dezelfde lade en hetzelfde scharnier bewegen altijd samen
  const lichamen = [...new Set(sleutel)].map((k) => blokken.flatMap((_, i) => (sleutel[i] === k ? [i] : [])));
  // TO2 (a), M10: een lichaam dat na zijn fase weg is (het deksel van de toren): de fase van zijn lade
  const wegNa = lichamen.map((l) => {
    const lade = ladeVan.get(kern(blokken[l[0]!]!));
    return lade && opties.weg?.includes(lade.id) ? (lade.fase ?? 1) : Infinity;
  });
  interface Getoetst {
    m: Mat[];
    vormen: (Lichaam | undefined)[];
  }
  const toets = (st: Stand, deel: string, bij: number, begin?: Getoetst, fase = 0): Getoetst => {
    const matrices = standMatrices({ ...r, blokken }, st);
    const m = blokken.map((b) => matrices.get(b.id)!);
    const vormen: (Lichaam | undefined)[] = blokken.map(() => undefined);
    const bewogen = lichamen.map((l) => !begin || !gelijk(m[l[0]!]!, begin.m[l[0]!]!));
    // een lichaam dat in dit deel van de baan stilstaat, houdt zijn vorm van het begin van het deel
    const vorm = (i: number, beweegt: boolean) => (beweegt ? (vormen[i] ??= lichaam(blokken[i]!, m[i]!, eigen[i])) : (begin!.vormen[i] ??= lichaam(blokken[i]!, m[i]!, eigen[i])));
    const hulzen: ({ min: Vec3; max: Vec3 } | undefined)[] = lichamen.map(() => undefined);
    for (let p = 0; p < lichamen.length; p++) {
      if (fase > wegNa[p]!) continue;
      for (let q = p + 1; q < lichamen.length; q++) {
        if (fase > wegNa[q]!) continue;
        // een paar dat in dit deel van de baan niet bewogen heeft, is aan het begin van het deel al getoetst; twee
        // lichamen die samen bewegen (een dichte lade in haar romp) staan zoals in de dichte stand
        if (begin && ((!bewogen[p] && !bewogen[q]) || gelijk(m[lichamen[p]![0]!]!, m[lichamen[q]![0]!]!))) continue;
        // eerst de omvattende dozen van de twee lichamen: liggen die los, dan botst geen blok
        const hp = (hulzen[p] ??= huls(lichamen[p]!.map((i) => vorm(i, bewogen[p]!))));
        const hq = (hulzen[q] ??= huls(lichamen[q]!.map((i) => vorm(i, bewogen[q]!))));
        if (hp.max[0] <= hq.min[0] + grens || hq.max[0] <= hp.min[0] + grens || hp.max[1] <= hq.min[1] + grens || hq.max[1] <= hp.min[1] + grens || hp.max[2] <= hq.min[2] + grens || hq.max[2] <= hp.min[2] + grens) continue;
        for (const i of lichamen[p]!) {
          const vi = vorm(i, bewogen[p]!);
          for (const j of lichamen[q]!) {
            const d = diepte(vi, vorm(j, bewogen[q]!), grens);
            if (d <= grens) continue;
            const k = `${blokken[i]!.id}|${blokken[j]!.id}`;
            const al = gevonden.get(k);
            if (!al) gevonden.set(k, { a: blokken[i]!.id, b: blokken[j]!.id, diep: d, deel, bij });
            else if (d > al.diep) al.diep = d;
          }
        }
      }
    }
    return { m, vormen };
  };
  // de dichte stand: elk paar van twee lichamen
  toets({ open: 0, deksel: 0, lades: {}, scharnieren: Object.fromEntries(scharnieren.map((s) => [s.id, 0])) }, "dicht", 0);
  for (const d of baandelen(r, opties.maxHoek ?? {}, opties.kruis)) {
    const n = Math.max(1, Math.ceil(weg(d.van, d.naar) / stap - 1e-9));
    const begin = toets(d.van, d.deel, 0, undefined, d.fase);
    for (let i = 1; i <= n; i++) toets(mengStand(d.van, d.naar, i / n), d.deel, i / n, begin, d.fase);
  }
  return [...gevonden.values()].map((b) => ({ ...b, diep: Math.round(b.diep * 1000) / 1000 }));
}

/** RP3 (a), MR29 (V568): de id van de beweging van een dekseltje of een valse bodem (`dekseltje.<pad>`, `laag2~vals.<pad>`). */
export const KB5_LOS_DEK = /^(?:[^~]*~)?(?:dekseltje|vals)\./;

/** ZN4 (V567): het voorvoegsel van een deel van de baan met de zwenkbakken dicht ("bakken dicht: fase 2"). */
export const KB5_BAKKEN_DICHT = "bakken dicht: ";

/** Wat KB5 van het plan van een modulaire doos leest (de ladetoren, de toren en de zwenkniveaus). */
type Kb5Plan = MetPlan;

/**
 * TO2 (a), M10 (V565), RP3 (a), MR29 (V568): de bewegingen die na hun eigen fase WEG zijn: het deksel van een toren (het gaat eerst af), een dekseltje en een valse bodem (je neemt ze eraf). Leeg = geen.
 */
export function kb5Weg(r: Pick<Beweging, "scharnieren" | "lades">): string[] {
  // V892 (O-097-45): elke toren met een los deksel, ook zonder inhoud: het deksel heeft een fase vóór helft B
  const fase = (r.lades ?? []).find((l) => l.id === TOREN_DEKSEL)?.fase;
  const torenDeksel = fase !== undefined && (r.scharnieren ?? []).some((s) => (s.fase ?? 1) > fase);
  const los = (r.lades ?? []).filter((l) => KB5_LOS_DEK.test(l.id)).map((l) => l.id);
  return [...(torenDeksel ? [TOREN_DEKSEL] : []), ...los];
}

/**
 * TO2 (a), V565 (0.9.6, stap D; V577): de bewegingen die in deze stand AF zijn (uit beeld in 3D): zij zijn na hun fase
 * weg (`kb5Weg`) en een beweging van een latere fase is begonnen. Zo rekent KB5 ook: het deksel telt mee in de dichte
 * stand en in zijn eigen fase, daarna niet meer. Alleen bij een beweging met fasen; anders leeg (G22).
 */
export function afInStand(r: Pick<Beweging, "scharnieren" | "lades"> & Kb5Plan, stand: Pick<Stand, "lades" | "scharnieren">): string[] {
  if (!heeftFasen(r)) return [];
  const begonnen = (fase: number) =>
    (r.scharnieren ?? []).some((s) => (s.fase ?? 1) > fase && !s.recht && (stand.scharnieren?.[s.id] ?? 0) > 0) || (r.lades ?? []).some((l) => (l.fase ?? 1) > fase && (stand.lades[l.id] ?? 0) > 0);
  return kb5Weg(r).filter((id) => begonnen((r.lades ?? []).find((l) => l.id === id)?.fase ?? 1));
}

/**
 * RP4: KB5 voor een berekend ontwerp. null = dit ontwerp loopt niet door KB5 (geen fasen: alles van vóór 0.9.6, G22).
 * LO2: de rompen van de ladetoren draaien in de toets tot hun grootste hoek (110°).
 * ZN4 (V567): wat in of op een zwenkbak zit (een klep, een dekseltje, een schuifdeksel, een lade), gebruik je ook met de
 * bakken dicht: de baan van die delen loopt een tweede keer, met de bakken dicht (de armen draaien niet). Wat in de doos
 * zit, ligt dan onder de bakken en beweegt in die tweede toets niet.
 */
export function kb5Van(
  r: Beweging & Kb5Plan,
  opties: Kb5Opties = {},
): BaanBotsing[] | null {
  if (!heeftFasen(r)) return null;
  const maxHoek = Object.fromEntries(Object.entries(basisVorm(r).maxHoek?.(r) ?? {}).map(([id, graden]) => [id, (graden * Math.PI) / 180]));
  // TO2 (a), M10 (V565): het deksel van een toren met inhoud gaat eerst af: na zijn fase is het weg
  // RP3 (a), MR29 (V568, voorlopig): een dekseltje en een valse bodem neem je eraf: na hun fase zijn zij weg (zoals het
  // losse deksel in de oude controle, MR29); wat eronder ligt, opent een fase later (`onderDek`) en raakt ze niet meer
  const weg = kb5Weg(r);
  const alle: Kb5Opties = { ...opties, maxHoek: { ...maxHoek, ...opties.maxHoek }, ...(weg.length || opties.weg ? { weg: [...weg, ...(opties.weg ?? [])] } : {}) };
  const bakken = basisVorm(r).zwenkendeBakken?.(r) ?? [];
  const voor = bakken.map((b) => b.voor);
  const vanBak = (id: string) => voor.some((v) => id.startsWith(v));
  // een lade door de wand aan de naad kan alleen open als de bakken uit zijn (ZN1): zij doet hier niet mee
  const naad = new Set(bakken.flatMap((b) => b.naadLades ?? []));
  // ZN1, ZN4, V632 (5): een lade aan de naad schuift over de doos: zij en elke beweging van de doos van haar fase (een
  // klep, een dekseltje, een plateau) worden ook kruiselings getoetst (de lade uit en de klep half open)
  const kruis = [...naad].flatMap((lade) => {
    const fase = (r.lades ?? []).find((l) => l.id === lade)?.fase ?? 1;
    return [...(r.scharnieren ?? []).filter((s) => !s.recht), ...(r.lades ?? [])].filter((x) => (x.fase ?? 1) === fase && !vanBak(x.id)).map((x) => ({ lade, met: x.id }));
  });
  const uit = kb5(r, kruis.length ? { ...alle, kruis } : alle);
  // ZN4 (V567): de inhoud van de zwenkbakken met de bakken dicht: de vrije armen (fase 1) draaien niet (hoek 0; de bak
  // en de andere armen zijn recht en volgen), de bewegingen van de doos doen niet mee
  const inhoud = [...(r.scharnieren ?? []), ...(r.lades ?? [])].some((x) => (x.fase ?? 1) > 1 && vanBak(x.id) && !naad.has(x.id));
  if (!inhoud) return uit;
  // 27.35, BN3, VG1 (0.9.12): wat altijd eerst open gaat (een kap), staat in deze toets open
  const eerst = new Set(basisVorm(r).eerstOpen?.(r) ?? []);
  const dicht: Beweging = {
    ...r,
    scharnieren: (r.scharnieren ?? []).filter((s) => (s.fase ?? 1) === 1 || eerst.has(s.id) || vanBak(s.id)).map((s): Scharnier => ((s.fase ?? 1) === 1 && !s.recht && !eerst.has(s.id) ? { ...s, hoek: 0 } : s)),
    lades: (r.lades ?? []).filter((l) => vanBak(l.id) && !naad.has(l.id)),
  };
  // de dichte stand zelf is hierboven al getoetst
  return [...uit, ...kb5(dicht, alle).filter((b) => b.deel !== "dicht").map((b) => ({ ...b, deel: `${KB5_BAKKEN_DICHT}${b.deel}` }))];
}
