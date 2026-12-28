// H6 R5 (bouwplan 0.9, ronde 0.9.6, versie 0.9.7, stap C1; V728; O-096-88, PH-095-14, PH-092 (detail)): de detailvakken
// van een vel uit de echte omtrek, voor de kaarten met `herzien`. Een vak toont het papier rond de vorm: elk punt ligt recht
// onder of naast het punt waar het bij hoort, een schuine snede houdt haar hoek, en een lang recht stuk is ingekort met het
// bestaande teken van een onderbreking. Zuivere meetkunde in paginacoördinaten (mm); geen DOM. Geen maat verandert.
import { INZET_VERGROTING, type AftekenDeel, type Aftekening, type Detail } from "../kern/aftekenen";
import type { Punt } from "../kern/uitslag";
import { afstandKaderLijn, dichtstePunt, DIRECT, letterKader, nieuwePlaatser, plaatsBijLijn, zoekBijLijn, type GeplaatstLabel, type Kader, type Plaatser } from "./labels";

type Stuk = [Punt, Punt];

/** Eén detailvak: een of meer vormen bij hetzelfde rasterpunt van een deel. */
export interface Detailvak {
  deel: AftekenDeel;
  punt: Punt;
  vormen: Detail[];
  aantal: number;
  gespiegeld: boolean;
}

const bijna = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const zelfde = (p: Punt, q: Punt) => bijna(p.x, q.x) && bijna(p.y, q.y);
const sleutelVan = (p: Punt) => `${Math.round(p.x * 100)},${Math.round(p.y * 100)}`;

/**
 * De vakken van een vel. Twee vormen die overal bij hetzelfde rasterpunt van hetzelfde deel horen (boven en naast één hoek),
 * delen één vak; elk vak toont zo mogelijk een exemplaar met een eigen rasterpunt, dus elk vak heeft een eigen kop.
 */
export function detailvakken(a: Aftekening): Detailvak[] {
  type Exemplaar = { deel: AftekenDeel; det: Detail };
  const alle = a.delen.flatMap((deel) => deel.details.map((det): Exemplaar => ({ deel, det })));
  // `a.inzetten` kan korter zijn dan de details (de boog van een uitsparing, OP5)
  const groepen = a.inzetten.flatMap((z) => {
    const eerste = alle.find((x) => x.det.punten === z.punten);
    return eerste ? [{ ...z, ex: alle.filter((x) => x.det.sleutel === eerste.det.sleutel) }] : [];
  });
  const samen: { ex: Exemplaar[][]; aantal: number; gespiegeld: boolean }[] = [];
  for (const g of groepen) {
    // hoort elk exemplaar bij precies één exemplaar van een vak dat er al is?
    const partner = (x: Exemplaar, vak: Exemplaar[][]) => vak.findIndex((y) => y[0]!.deel === x.deel && zelfde(y[0]!.det.punt, x.det.punt));
    const bij = samen.find((s) => s.aantal === g.aantal && new Set(g.ex.map((x) => partner(x, s.ex))).size === g.aantal && g.ex.every((x) => partner(x, s.ex) >= 0));
    if (bij) {
      for (const x of g.ex) bij.ex[partner(x, bij.ex)]!.push(x);
      bij.gespiegeld ||= g.gespiegeld;
    } else samen.push({ ex: g.ex.map((x) => [x]), aantal: g.aantal, gespiegeld: g.gespiegeld });
  }
  const gehad = new Set<string>();
  return samen.map((s) => {
    const kies = s.ex.find((x) => !gehad.has(sleutelVan(x[0]!.det.punt))) ?? s.ex[0]!;
    gehad.add(sleutelVan(kies[0]!.det.punt));
    return { deel: kies[0]!.deel, punt: kies[0]!.det.punt, vormen: kies.map((x) => x.det), aantal: s.aantal, gespiegeld: s.gespiegeld };
  });
}

/** Een recht stuk zonder schuine snede ernaast: ten hoogste zo lang in het vak (anders ingekort), en ten minste zo lang. */
const LANG = 9;
const KORT = 2.6;
/** Alleen een stuk van meer dan 5 mm krijgt het teken van een onderbreking: "recht 2" is in het vak vergroot, niet ingekort. */
const INGEKORT_VANAF = 5;
/** De ruimte voor de maten rond de vorm. */
const RAND = { x: 13, y: 7 };
/** De letter van een maat in een detailvak. */
export const DETAIL_LETTER = 2.1;

interface As {
  /** Van een maat op het vel naar het vak (mm, vanaf het begin van de vorm). */
  naar: (w: number) => number;
  lengte: number;
  /** Is het stuk van p tot q ingekort? */
  kort: (p: number, q: number) => boolean;
}

/** Eén as van het vak: de afstanden onder een schuine snede op schaal `v`, de andere tussen KORT en LANG. */
function maakAs(waarden: number[], schuin: [number, number][], v: number): As {
  const w = [...new Set(waarden.map((x) => Math.round(x * 1e6) / 1e6))].sort((p, q) => p - q);
  const plek = [0];
  const ingekort: [number, number][] = [];
  for (let i = 1; i < w.length; i++) {
    const [p, q] = [w[i - 1]!, w[i]!];
    const l = (q - p) * v;
    const vast = schuin.some(([a, b]) => p > a - 1e-6 && q < b + 1e-6);
    if (!vast && l > LANG && q - p > INGEKORT_VANAF) ingekort.push([p, q]);
    plek.push(plek[i - 1]! + (vast ? l : Math.min(LANG, Math.max(KORT, l))));
  }
  const n = w.length - 1;
  return {
    lengte: plek[n]!,
    kort: (p, q) => ingekort.some(([a, b]) => a > Math.min(p, q) - 1e-6 && b < Math.max(p, q) + 1e-6),
    naar: (x) => {
      if (x <= w[0]!) return (x - w[0]!) * v;
      if (x >= w[n]!) return plek[n]! + (x - w[n]!) * v;
      const i = w.findIndex((y) => y >= x);
      return plek[i - 1]! + ((x - w[i - 1]!) / (w[i]! - w[i - 1]!)) * (plek[i]! - plek[i - 1]!);
    },
  };
}

/** Een lijnstuk binnen een kader (Liang–Barsky), of null. */
export function lijnIn([a, b]: Stuk, k: Kader): Stuk | null {
  let [t0, t1] = [0, 1];
  const d = { x: b.x - a.x, y: b.y - a.y };
  for (const [p, q] of [[-d.x, a.x - k.x], [d.x, k.x + k.b - a.x], [-d.y, a.y - k.y], [d.y, k.y + k.h - a.y]] as const) {
    if (Math.abs(p) < 1e-12) {
      if (q < -1e-9) return null;
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
  }
  if (t1 - t0 < 1e-9) return null;
  const op = (t: number): Punt => ({ x: a.x + d.x * t, y: a.y + d.y * t });
  return [op(t0), op(t1)];
}

/** Een veelhoek binnen een kader (Sutherland–Hodgman); leeg als hij er niet in ligt. */
export function vlakIn(c: Punt[], k: Kader): Punt[] {
  let uit = c;
  for (const [as, grens, kant] of [["x", k.x, 1], ["x", k.x + k.b, -1], ["y", k.y, 1], ["y", k.y + k.h, -1]] as const) {
    const bron = uit;
    uit = [];
    bron.forEach((p, i) => {
      const q = bron[(i + 1) % bron.length]!;
      const [dp, dq] = [(p[as] - grens) * kant, (q[as] - grens) * kant];
      if (dp >= 0) uit.push(p);
      if (dp * dq < 0) uit.push({ x: p.x + ((q.x - p.x) * dp) / (dp - dq), y: p.y + ((q.y - p.y) * dp) / (dp - dq) });
    });
  }
  return uit;
}

/** Een stuk van de vorm (een snijlijn, of de hulplijn vanaf het rasterpunt), met zijn echte lengten. */
export interface DetailStuk {
  lijn: Stuk;
  dx: number;
  dy: number;
  hulp: boolean;
  ingekort: boolean;
  /** Een stukje van een boog (een veelhoek van veel korte stukjes): getekend, zonder eigen maat. */
  boog: boolean;
}

export interface DetailOpmaak {
  /** Het venster met de tekening (tussen de kop en de regel met het aantal). */
  venster: Kader;
  punt: Punt;
  papier: Punt[];
  /** De rest van de omtrek, de vouwlijnen en de velrand binnen het venster. */
  omtrek: Stuk[];
  vouwlijnen: Stuk[];
  velrand: Stuk[];
  stukken: DetailStuk[];
  labels: (GeplaatstLabel & { lijn: Stuk })[];
}

/** De tekening van een detailvak (paginacoördinaten): zuiver, voor tekenen en tests. `onder`: de regels tekst onderin. */
export function opmaakDetailvak(vak: Detailvak, vel: { breedte: number; hoogte: number }, kader: Kader, t: { getal: (n: number) => string; recht: string; schuin: string }, onder = 1): DetailOpmaak {
  const kop = 4.4;
  const venster: Kader = { x: kader.x + 0.6, y: kader.y + kop, b: kader.b - 1.2, h: kader.h - kop - 1.2 - 2.7 * onder };
  const punten = vak.vormen.flatMap((z) => z.punten);
  const waarden = [vak.punt, ...punten];
  const zijden = vak.vormen.flatMap((z) => z.punten.slice(1).map((q, i): Stuk => [z.punten[i]!, q]));
  const rond = (c: Punt[]): Stuk[] => c.map((p, i) => [p, c[(i + 1) % c.length]!]);
  const inVorm = ([p, q]: Stuk) => zijden.some(([a, b]) => (zelfde(a, p) && zelfde(b, q)) || (zelfde(a, q) && zelfde(b, p)));
  const rest = [...rond(vak.deel.contour).filter((s) => !inVorm(s)), ...vak.deel.sneden.map((l): Stuk => [l.van, l.naar])];
  // ook een schuine snede die aan de vorm vastzit (de knip in de hoek van een opening) houdt haar hoek
  const vast = rest.filter((s) => s.some((p) => punten.some((q) => zelfde(p, q))));
  const schuin = [...zijden, ...vast].filter(([p, q]) => !bijna(p.x, q.x) && !bijna(p.y, q.y));
  const bereik = (as: "x" | "y") => schuin.map(([p, q]): [number, number] => [Math.min(p[as], q[as]), Math.max(p[as], q[as])]);
  const maak = (v: number) => ({ x: maakAs(waarden.map((p) => p.x), bereik("x"), v), y: maakAs(waarden.map((p) => p.y), bereik("y"), v) });
  // R5: ten hoogste 8× vergroot; kleiner als de vorm met haar maten anders niet in het vak past
  let v = INZET_VERGROTING;
  let as = maak(v);
  while (v > 0.05 && (as.x.lengte > venster.b - 2 * RAND.x || as.y.lengte > venster.h - 2 * RAND.y)) as = maak((v *= 0.95));
  // de tekening, `dx` en `dy` naast het midden van het venster
  const teken = (dx: number, dy: number): Omit<DetailOpmaak, "labels"> => {
    const [x0, y0] = [venster.x + (venster.b - as.x.lengte) / 2 + dx, venster.y + (venster.h - as.y.lengte) / 2 + dy];
    const Q = (p: Punt): Punt => ({ x: x0 + as.x.naar(p.x), y: y0 + as.y.naar(p.y) });
    const binnen = (l: Stuk[]) =>
      l.flatMap(([p, q]): Stuk[] => {
        const z = lijnIn([Q(p), Q(q)], venster);
        return z ? [z] : [];
      });
    const stukVan = ([p, q]: Stuk, hulp: boolean, boog = false): DetailStuk => ({ boog, lijn: [Q(p), Q(q)], dx: q.x - p.x, dy: q.y - p.y, hulp, ingekort: bijna(p.x, q.x) ? as.y.kort(p.y, q.y) : bijna(p.y, q.y) ? as.x.kort(p.x, q.x) : false });
    // de hulplijn: van het rasterpunt naar het begin van een vorm die er niet op begint
    const hulp = vak.vormen.filter((z) => !boogStukken(z).some((b) => b) && !z.punten.some((p) => zelfde(p, vak.punt))).map((z): Stuk => [vak.punt, z.punten[0]!]);
    const stukken = [...hulp.map((s) => stukVan(s, true)), ...vak.vormen.flatMap((z) => {
      const bogen = boogStukken(z);
      return bogen.map((boog, i) => stukVan([z.punten[i]!, z.punten[i + 1]!], false, boog));
    })];
    return {
      venster,
      punt: Q(vak.punt),
      papier: vlakIn(vak.deel.contour.map(Q), venster),
      omtrek: binnen(rest),
      vouwlijnen: binnen(vak.deel.vouwlijnen.map((l): Stuk => [l.van, l.naar])),
      velrand: binnen(rond([{ x: 0, y: 0 }, { x: vel.breedte, y: 0 }, { x: vel.breedte, y: vel.hoogte }, { x: 0, y: vel.hoogte }])),
      stukken,
    };
  };
  // ligt een maat op een lijn, dan schuift de vorm in haar vak: aan één kant is dan meer ruimte
  let beste: (DetailOpmaak & Pick<Plaatsing, "kosten">) | undefined;
  for (const [dx, dy] of [[0, 0], [-4, 0], [4, 0], [0, -3], [0, 3], [-4, -3], [4, -3], [-4, 3], [4, 3]] as const) {
    const uit = teken(dx, dy);
    const p = plaatsMaten(uit, t);
    if (!beste || p.kosten < beste.kosten) beste = { ...uit, labels: p.labels, kosten: p.kosten };
    if (p.trap.every((x) => x <= GOED)) break;
  }
  const { kosten: _, ...opmaak } = beste!;
  return opmaak;
}

/**
 * V728: de maten van een detail: niet over een lijn of een andere maat, en in het vak. Gelijke schuine sneden: één maat. Het
 * kortste stuk eerst (dat heeft de minste ruimte); ligt een maat dan toch op een lijn, dan nog eens met die maat vooraan.
 */
function plaatsMaten(d: Omit<DetailOpmaak, "labels">, t: { getal: (n: number) => string; recht: string; schuin: string }): Plaatsing {
  const g = (n: number) => t.getal(Math.abs(n));
  const lengte = (s: Pick<DetailStuk, "lijn">) => Math.hypot(s.lijn[1].x - s.lijn[0].x, s.lijn[1].y - s.lijn[0].y);
  const gehad = new Set<string>();
  let orde = d.stukken.filter((x) => !x.boog).sort((p, q) => lengte(p) - lengte(q)).flatMap((s) => {
    const isSchuin = !bijna(s.dx, 0) && !bijna(s.dy, 0);
    const l = Math.hypot(s.dx, s.dy);
    const tekst = isSchuin ? `${g(s.dx)} × ${g(s.dy)}${s.hulp ? "" : ` ${t.schuin}`}` : s.hulp ? g(l) : `${t.recht} ${g(l)}`;
    if (isSchuin && gehad.has(tekst)) return [];
    gehad.add(tekst);
    return [{ s, tekst }];
  });
  let beste = plaatsInOrde(d, orde);
  let nu = beste;
  for (let i = 0; i < 6 && nu.trap.some((x) => x > GOED); i++) {
    const lastig = nu.trap.indexOf(Math.max(...nu.trap));
    orde = [orde[lastig]!, ...orde.filter((_, k) => k !== lastig)];
    nu = plaatsInOrde(d, orde);
    if (nu.kosten < beste.kosten) beste = nu;
  }
  return beste;
}

interface Plaatsing {
  labels: DetailOpmaak["labels"];
  /** Per maat hoe goed haar plek is: 0 = vrij van alles, direct naast de lijn. */
  trap: number[];
  kosten: number;
}

/** Tot en met deze trap van `plaatsInOrde` ligt een maat vrij van elke doorgetrokken lijn. */
const GOED = 4;

/** De maten in één volgorde geplaatst. */
function plaatsInOrde(d: Omit<DetailOpmaak, "labels">, orde: { s: DetailStuk; tekst: string }[]): Plaatsing {
  const hard = d.stukken.flatMap((s): Stuk[] => (s.ingekort ? [s.lijn, dwars(s.lijn)] : [s.lijn]));
  const dicht = [...hard, ...d.omtrek, ...d.velrand];
  const alles = [...dicht, ...d.vouwlijnen];
  const pl: Plaatser = nieuwePlaatser({ x: d.venster.x + 0.3, y: d.venster.y, b: d.venster.b - 0.6, h: d.venster.h }, [], 0.4);
  pl.kaderVan = letterKader;
  const stip: Kader = { x: d.punt.x - 0.7, y: d.punt.y - 0.7, b: 1.4, h: 1.4 };
  // [de lijnen waar de maat niet op ligt, hoe ver zij mag staan, mag haar verwijslijn door een andere snijlijn]
  const trappen: [Stuk[], number, boolean][] = [[alles, 0, false], [alles, 12, false], [dicht, 12, false], [alles, 40, false], [dicht, 40, false], [[...hard, ...d.velrand], 40, false], [hard, 40, false], [hard, 60, true]];
  const labels: DetailOpmaak["labels"] = [];
  const trap: number[] = [];
  for (const { s, tekst } of orde) {
    const [a, b] = s.lijn;
    const n = Math.hypot(b.x - a.x, b.y - a.y);
    const normaal = { x: (b.y - a.y) / n, y: -(b.x - a.x) / n };
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    // een kort stuk onder de stip: haar verwijslijn begint in de stip
    pl.hindernissen = m.x > stip.x && m.x < stip.x + stip.b && m.y > stip.y && m.y < stip.y + stip.h ? [] : [stip];
    // zonder verwijslijn staat een maat naast haar stuk, niet voorbij het eind: daar leest zij als de maat van het volgende stuk
    const naast = (k: Kader) => {
      const f = ((k.x + k.b / 2 - a.x) * (b.x - a.x) + (k.y + k.h / 2 - a.y) * (b.y - a.y)) / (n * n);
      if (f > -1e-9 && f < 1 + 1e-9) return true;
      // (en een verwijslijn valt niet met het stuk zelf samen: ten minste 20° ertussen)
      const z = dichtstePunt(k, m);
      return afstandKaderLijn(k, a, b) > DIRECT && Math.abs((z.x - m.x) * normaal.x + (z.y - m.y) * normaal.y) > 0.34 * Math.hypot(z.x - m.x, z.y - m.y);
    };
    let gevonden: GeplaatstLabel | null = null;
    let nr = 0;
    for (; !gevonden && nr < trappen.length; nr++) {
      const [lijnen, straal, kruis] = trappen[nr]!;
      pl.lijnen = lijnen;
      pl.nietKruisen = kruis ? pl.leiders : [...pl.leiders, ...hard.filter((x) => x !== s.lijn)];
      gevonden = zoekBijLijn(pl, a, b, tekst, DETAIL_LETTER, false, normaal, naast, straal);
    }
    trap.push(gevonden ? nr - 1 : 20);
    labels.push({ ...(gevonden ?? plaatsBijLijn(pl, a, b, tekst, DETAIL_LETTER, false, normaal)), lijn: s.lijn });
  }
  return { labels, trap, kosten: trap.reduce((x, y) => x + y * y, 0) };
}

/** De plaats van het teken van een onderbreking: 2 mm langs de lijn, 1,2 mm aan elke kant (als obstakel: haar diagonaal). */
function dwars([a, b]: Stuk): Stuk {
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  const [ux, uy] = [(b.x - a.x) / l, (b.y - a.y) / l];
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  return [{ x: m.x + uy * 1.2 - ux * 1.1, y: m.y - ux * 1.2 - uy * 1.1 }, { x: m.x - uy * 1.2 + ux * 1.1, y: m.y + ux * 1.2 + uy * 1.1 }];
}

/**
 * Welke stukken van een vorm horen bij een boog: zes of meer schuine stukjes achter elkaar (een ovaal, een cirkel). Tientallen
 * maten van een halve tot drie mm staan dan over elkaar; de linialen en het controleblok geven de lengte en de breedte.
 */
export function boogStukken(z: Detail): boolean[] {
  const schuin = z.punten.slice(1).map((q, i) => !bijna(q.x, z.punten[i]!.x) && !bijna(q.y, z.punten[i]!.y));
  return schuin.map((s, i) => {
    if (!s) return false;
    let [a, b] = [i, i];
    while (a > 0 && schuin[a - 1]) a--;
    while (b < schuin.length - 1 && schuin[b + 1]) b++;
    return b - a >= 5;
  });
}

/** Het aantal maten van de vormen in een vak (ten hoogste). */
export const matenIn = (v: Detailvak): number => v.vormen.reduce((n, z) => n + boogStukken(z).filter((b) => !b).length, 0);

/**
 * De plaats van de vakken in de kolom: zo groot als de vrije hoogte toelaat (O-096-96 i), twee naast elkaar, één vak breder.
 * `maten` is het aantal maten per vak: een vorm met meer dan zeven maten (de opening in een strook) krijgt een
 * vak over de hele kolom. Een vak dat niet boven de voet past, krijgt geen plaats (null).
 */
export function vakIndeling(maten: number[], kolom: Kader): (Kader | null)[] {
  const TUSSEN = 3;
  const druk = maten.map((m) => m > 7);
  const nDruk = druk.filter((x) => x).length;
  const verdeel = (breed: boolean[]): { klein: number; groot: number; rijen: number; past: boolean } => {
    const [g, k] = [breed.filter((x) => x).length, breed.filter((x) => !x).length];
    const rijen = Math.ceil(k / 2);
    const vrij = kolom.h - TUSSEN * (g + rijen - 1);
    const klein = rijen ? Math.min(k === 1 && !g ? 52 : 44, Math.max(26, vrij / (1.6 * g + rijen))) : 0;
    const groot = g ? Math.min(60, (vrij - rijen * klein) / g) : 0;
    return { klein, groot, rijen, past: !g || groot >= 36 };
  };
  let breed = druk;
  let v = verdeel(breed);
  if (nDruk && !v.past) v = verdeel((breed = maten.map(() => false)));
  const enkel = maten.length === 1 && !nDruk;
  let y = kolom.y;
  let links = true;
  return maten.map((_, i) => {
    const b = breed[i] ? kolom.b : enkel ? 62 : (kolom.b - TUSSEN) / 2;
    const h = breed[i] ? v.groot : v.klein;
    // een breed vak na één half vak begint op een nieuwe rij
    if (breed[i] && !links) {
      y += v.klein + TUSSEN;
      links = true;
    }
    const k: Kader = { x: kolom.x + (links ? 0 : b + TUSSEN), y, b, h };
    if (breed[i] || !links) {
      y += h + TUSSEN;
      links = true;
    } else links = false;
    return k.y + k.h <= kolom.y + kolom.h + 1e-6 ? k : null;
  });
}
