// H19.4, BK4: uitslag van een polygoonplaat. Per rand een omslag (o, 10 bij een open rand K8, 0 = geen);
// op een hoek tussen twee randen met omslag een inkeping op de bissectrice tot t van het hoekpunt; een
// uitsparing (D7, halve cirkel) is een reeks korte randen: inkepingen om de 10°, tot t van de boog.
// Een negatieve omslag krimpt de plaat (spiegel − 2 rondom, H2.1). Zuiver, geen DOM. Maten in mm.
import type { P2 } from "../polygoon";
import type { Gat } from "../bouwstenen/karton";
import { gatFlappen, gatLijnen } from "../bouwstenen/opening";
import { normaliseer, type Laag, type Lijn, type Punt, type Uitslagdeel } from "../uitslag";

/** H19.4: een deel van een polygoonvlak: de plaat (in mm, y omhoog) en de omslag per rand (rand i = punt i → i + 1). */
export interface PolyDeel {
  naam: string;
  punten: P2[];
  omslag: number[];
  aantal: number;
  /**
   * H17.7, H3 (STOP 2): een strook om meer wanden (de wanden van een helft, een deur): de x van elke buitenhoek in een
   * rechthoekig deel (0 … b). Op de hoek een vouwlijn over de hele hoogte en in de omslag onder en boven een
   * verstekinkeping (H3, buitenhoek bol: punt t voorbij de vouwlijn, 45° naar de rand).
   */
  knikken?: number[];
  /**
   * BR1 (plan 0.8.1, P2, N56): het doel van het deel: per exemplaar (0 … aantal − 1) de blok-ids van de platen waar dit
   * vel op komt. Met een doel zoekt het recept niet meer met een score naar een passend zijvlak.
   */
  doel?: string[][];
  /**
   * H30, OP6 (vanaf 0.8.6): gaten in de plaat (in de assen van `punten`, y omhoog). De randen van een gat zijn vouwlijnen;
   * het papier wordt van hoek naar hoek ingesneden en de flappen (t + o, ten hoogste de halve opening) gaan naar binnen.
   */
  gaten?: Gat[];
  /** H30, OP6: de omslag o naar binnen in een gat; standaard de grootste omslag van het deel. */
  gatOmslag?: number;
  /**
   * V884 (0.9.7, stap F; STOP 2, vraag 5; O-097-30): de schuine rand (rand i) van een wand die om de hoek op de wand ernaast
   * gaat (de klep van de Kubus). Aan beide einden een verstek: zie `verstek`. De maat van het vel blijft.
   */
  verstek?: number;
  /**
   * V996 (0.9.7, stap H; STOP 3, vraag 5; O-097-83; H18.4): een punt op een rand waar de omslag van richting wisselt (de Molenwiek: tegen
   * een halve wand en in een opening). Daar een knip haaks op de rand, van de velrand tot t van de vouwlijn.
   */
  knippen?: P2[];
}

/**
 * V884, BK4: het verstek op het hoekpunt p tussen een omslag om de hoek (de zijrand) en de omslag langs de schuine rand.
 * De omslag van de zijrand stopt haaks op die rand: gevouwen loopt hij gelijk met de rand van de wand ernaast. De omslag van
 * de schuine rand gaat over de dikte t naar binnen en stopt daar op de binnenkant van de wand ernaast. Wat ertussen ligt (de
 * hoekflap) gaat eraf. `d` = de richting van de schuine rand vanaf p de wand in, `nd` en `nz` = de buitennormaal van de schuine
 * rand en van de zijrand, `wd` en `wz` = hun omslag.
 */
function verstek(p: P2, d: P2, nd: P2, nz: P2, wd: number, wz: number, t: number): { zij: P2; schuin: P2 } {
  // hoeveel de schuine omslag bij p langs de rand korter is: na het vouwen (diepte wd − t) ligt zijn eind t binnen de zijrand
  const nn = nd[0] * nz[0] + nd[1] * nz[1];
  const dn = -(d[0] * nz[0] + d[1] * nz[1]);
  // (ten hoogste tot de rand van het vel: de maat blijft)
  const langs = Math.max(t - (wd - t) * nn, wd * nn - wz) / dn;
  return { zij: [p[0] + nz[0] * wz, p[1] + nz[1] * wz], schuin: [p[0] + d[0] * langs + nd[0] * wd, p[1] + d[1] * langs + nd[1] * wd] };
}

const oppervlak = (p: P2[]) => p.reduce((s, a, i) => s + a[0] * p[(i + 1) % p.length]![1] - p[(i + 1) % p.length]![0] * a[1], 0) / 2;

/** Snijpunt van twee lijnen (punt + richting); null als ze (bijna) evenwijdig zijn. */
function snijpunt(p: P2, r: P2, q: P2, s: P2): P2 | null {
  const d = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(d) < 1e-9) return null;
  const u = ((q[0] - p[0]) * s[1] - (q[1] - p[1]) * s[0]) / d;
  return [p[0] + r[0] * u, p[1] + r[1] * u];
}

/** H19.4, BK4: uitslag van één polygoonplaat met omslag per rand. */
export function polygoonUitslag(laag: Laag, deel: PolyDeel, t: number): Uitslagdeel {
  let pts = deel.punten;
  let w = deel.omslag;
  const n = pts.length;
  let schuin = deel.verstek;
  // linksom (y omhoog), zodat de buitennormaal van rand (dx, dy) gelijk is aan (dy, −dx)
  if (oppervlak(pts) < 0) {
    pts = [...pts].reverse();
    w = pts.map((_, i) => deel.omslag[(2 * n - 2 - i) % n]!);
    if (schuin !== undefined) schuin = (2 * n - 2 - schuin) % n;
  }
  const rand = (i: number) => {
    const a = pts[i]!;
    const b = pts[(i + 1) % n]!;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return { a, b, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as P2, n: [(b[1] - a[1]) / l, -(b[0] - a[0]) / l] as P2 };
  };
  const verschoven = (p: P2, nn: P2, m: number): P2 => [p[0] + nn[0] * m, p[1] + nn[1] * m];
  const contour: P2[] = [];
  // V884: de contour met de verstekken; `contour` blijft de maat van het vel (de rechthoek die je snijdt)
  const metVerstek: P2[] = [];
  const sneden: [P2, P2][] = [];
  for (let i = 0; i < n; i++) {
    const voor = rand((i + n - 1) % n);
    const na = rand(i);
    const wa = w[(i + n - 1) % n] ?? 0;
    const wb = w[i] ?? 0;
    const p = pts[i]!;
    if (wa !== 0 && wb !== 0) {
      const M = snijpunt(verschoven(p, voor.n, wa), voor.d, verschoven(p, na.n, wb), na.d) ?? verschoven(p, na.n, wb);
      contour.push(M);
      if (wa > 0 && wb > 0 && (i === schuin || (i + n - 1) % n === schuin)) {
        const bij = i === schuin;
        const x = verstek(p, bij ? na.d : [-voor.d[0], -voor.d[1]], bij ? na.n : voor.n, bij ? voor.n : na.n, bij ? wb : wa, bij ? wa : wb, t);
        metVerstek.push(...(bij ? [x.zij, p, x.schuin] : [x.schuin, p, x.zij]));
        continue;
      }
      metVerstek.push(M);
      // BK4: inkeping op de bissectrice van de hoek, tot t van het hoekpunt (alleen bij een echte omslag)
      const l = Math.hypot(M[0] - p[0], M[1] - p[1]);
      if (wa > 0 && wb > 0 && l > t + 1e-9) sneden.push([M, [p[0] + ((M[0] - p[0]) * t) / l, p[1] + ((M[1] - p[1]) * t) / l]]);
    } else if (wa !== 0) {
      contour.push(verschoven(p, voor.n, wa), p);
      metVerstek.push(verschoven(p, voor.n, wa), p);
    } else if (wb !== 0) {
      contour.push(p, verschoven(p, na.n, wb));
      metVerstek.push(p, verschoven(p, na.n, wb));
    } else {
      contour.push(p);
      metVerstek.push(p);
    }
  }
  // V996: de knippen waar de omslag van richting wisselt; `overgangen` = het stukje van de knip tot de vouwlijn (alleen voor het vouwen)
  const overgangen: [P2, P2][] = [];
  for (const q of deel.knippen ?? []) for (let i = 0; i < n; i++) {
    const r0 = rand(i);
    const wi = w[i] ?? 0;
    if (wi <= t || Math.abs((q[0] - r0.a[0]) * r0.n[0] + (q[1] - r0.a[1]) * r0.n[1]) > 1e-6) continue;
    const bij = verschoven(q, r0.n, t);
    sneden.push([verschoven(q, r0.n, wi), bij]);
    overgangen.push([bij, q]);
  }
  const vouwlijnen: [P2, P2][] = [];
  for (let i = 0; i < n; i++) if ((w[i] ?? 0) > 0) vouwlijnen.push([rand(i).a, rand(i).b]);
  // H17.7, H3: de buitenhoeken van een strook om meer wanden (alleen een rechthoek, linksom vanaf (0, 0))
  if (deel.knikken?.length && n === 4) {
    const h = Math.max(...pts.map((q) => q[1]));
    for (const x of deel.knikken) {
      vouwlijnen.push([[x, 0], [x, h]]);
      for (const [rand0, y0, teken] of [[0, 0, -1], [2, h, 1]] as const) {
        const wo = w[rand0] ?? 0;
        if (wo <= t + 1e-9) continue;
        const rand1 = y0 + teken * wo;
        const d = wo - t;
        // de rand van het vel op y0 ± wo: de inkeping erin (in de volgorde van de contour)
        const i = contour.findIndex((a, k) => {
          const b = contour[(k + 1) % contour.length]!;
          return Math.abs(a[1] - rand1) < 1e-6 && Math.abs(b[1] - rand1) < 1e-6 && Math.min(a[0], b[0]) < x - d && Math.max(a[0], b[0]) > x + d;
        });
        if (i < 0) continue;
        const a = contour[i]!;
        const r = Math.sign(contour[(i + 1) % contour.length]![0] - a[0]);
        contour.splice(i + 1, 0, [x - r * d, rand1], [x, y0 + teken * t], [x + r * d, rand1]);
      }
    }
  }
  // H30, OP6: de lijnen van elk gat (vouwlijnen langs de randen, sneden van hoek naar hoek en waar een flap is ingekort)
  const o = deel.gatOmslag ?? Math.max(0, ...deel.omslag);
  // besluit V44: de flappen blijven binnen de plaat (de omvattende rechthoek van de punten); V47: de sneden van het gat
  // komen pas na het drogen (het papier wordt ingesneden als het op de plaat zit)
  const plaatRand = { x0: Math.min(...deel.punten.map((q) => q[0])), y0: Math.min(...deel.punten.map((q) => q[1])), x1: Math.max(...deel.punten.map((q) => q[0])), y1: Math.max(...deel.punten.map((q) => q[1])) };
  const naDrogen: [P2, P2][] = [];
  for (const gat of deel.gaten ?? []) {
    const l = gatLijnen(gat, gatFlappen(gat, t, o, plaatRand));
    vouwlijnen.push(...l.vouwlijnen);
    naDrogen.push(...l.sneden);
  }
  // naar de assen van een uitslag: x naar rechts, y naar beneden, oorsprong linksboven
  const minX = Math.min(...contour.map((q) => q[0]));
  const maxY = Math.max(...contour.map((q) => q[1]));
  const naar = (q: P2): Punt => ({ x: q[0] - minX, y: maxY - q[1] });
  const lijn = ([a, b]: [P2, P2]): Lijn => ({ van: naar(a), naar: naar(b) });
  const r = (x: number) => Math.round(x * 1000) / 1000 + 0;
  const heel = normaliseer({
    naam: deel.naam,
    laag,
    methode: "stuk",
    contour: contour.map(naar),
    vouwlijnen: vouwlijnen.map(lijn),
    naDrogenSnijden: naDrogen.map(lijn),
    flappen: [],
    looprichting: null,
  });
  const u = schuin === undefined ? heel : { ...heel, contour: metVerstek.map(naar).map((q) => ({ x: r(q.x), y: r(q.y) })), verstek: true as const };
  const rond = (l: [P2, P2][]): Lijn[] => l.map(lijn).map((s) => ({ van: { x: r(s.van.x), y: r(s.van.y) }, naar: { x: r(s.naar.x), y: r(s.naar.y) } }));
  return sneden.length ? { ...u, sneden: rond(sneden), ...(overgangen.length ? { overgangen: rond(overgangen) } : {}) } : u;
}

/** V996 (H18.4): de hoek aan de kant van HW bij een overgang (het verste eind van de vouwlijn) en de maat van die hoek tot de knip. */
export function knipVanHoek(u: Pick<Uitslagdeel, "vouwlijnen">, overgang: Lijn): { hoek: Punt; maat: number } | undefined {
  const q = overgang.naar;
  const af = (p: Punt) => Math.hypot(p.x - q.x, p.y - q.y);
  const vouw = u.vouwlijnen.find((l) => Math.abs(af(l.van) + af(l.naar) - Math.hypot(l.van.x - l.naar.x, l.van.y - l.naar.y)) < 1e-3);
  if (!vouw) return undefined;
  const hoek = af(vouw.van) > af(vouw.naar) ? vouw.van : vouw.naar;
  return { hoek, maat: Math.round(af(hoek) * 100) / 100 };
}

/** Een rechthoek als polygoondeel (b × h) met omslag onder, rechts, boven, links. */
export function rechthoekDeel(naam: string, b: number, h: number, omslag: [number, number, number, number], aantal = 1): PolyDeel {
  return {
    naam,
    punten: [
      [0, 0],
      [b, 0],
      [b, h],
      [0, h],
    ],
    omslag,
    aantal,
  };
}
