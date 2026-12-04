// Aftekenen (H5) en de gegevens voor de aftekentekening (H6). Zuivere functies; alle maten in mm.
// Alle maten vanaf de linkerrand (x) en de bovenrand (y) van het vel; nooit vanaf een ander onderdeel.
import type { VelMaat } from "./indeling";
import type { PapierDeel, PapierResultaat } from "./papier";
import type { Lijn, Punt, Uitslagdeel } from "./uitslag";
import { draaiPunt, isKwart, type Draai } from "./paren";

export interface Segment {
  van: Punt;
  naar: Punt;
  lengte: number;
  dx: number;
  dy: number;
  schuin: boolean;
  /** H5: ligt op de velrand; de rechte rand is al de snijlijn. */
  opRand: boolean;
}

/** H6, R5: een vorm die niet op het raster ligt (flap, V-inkeping, schuine hoek); hoort in een inzet. */
export interface Detail {
  /** R5: rasterpunt waar de inzet begint, absoluut vanaf de velranden (H5). */
  punt: Punt;
  /** Hoekpunten van de vorm, vanaf het rasterpunt (of het punt het dichtst erbij). */
  punten: Punt[];
  segmenten: Segment[];
  /** Vorm, gelijk voor gedraaide en gespiegelde exemplaren. */
  sleutel: string;
  /** Gespiegeld ten opzichte van de standaardvorm (alleen bij een vorm die niet zelf symmetrisch is). */
  gespiegeld: boolean;
}

/** H6, R5: één inzet per type vorm, met het aantal en of andere exemplaren gespiegeld zijn. */
export interface Inzet {
  punt: Punt;
  punten: Punt[];
  segmenten: Segment[];
  aantal: number;
  gespiegeld: boolean;
}

/** H6, R1: raster van een deel: buitenranden, ribben, eerste omslagvouw. */
export interface Raster {
  x: number[];
  y: number[];
}

export interface AftekenDeel {
  label: string;
  deel: PapierDeel;
  /** Linkerbovenhoek van de omhullende rechthoek op het vel. */
  x: number;
  y: number;
  breedte: number;
  hoogte: number;
  /** 90° of 270° gedraaid (SM13: `draai`). */
  gedraaid: boolean;
  /** SM13: 0, 90, 180 of 270, met de klok mee. */
  draai: Draai;
  /** SM11: id van het samengestelde deel waar dit deel bij hoorde (samen geplaatst). */
  paar?: string;
  contour: Punt[];
  vouwlijnen: Lijn[];
  naDrogenSnijden: Lijn[];
  /** H15.3, BK1: losse sneden (inkeping 45° bij een opening). */
  sneden: Lijn[];
  segmenten: Segment[];
  raster: Raster;
  details: Detail[];
}

export interface Aftekening {
  vel: VelMaat;
  delen: AftekenDeel[];
  /** H6, R1: liniaal boven (x) en links (y): alleen de waarden van het raster. */
  xLiniaal: number[];
  yLiniaal: number[];
  /** H6, R5: elk type vorm één keer. */
  inzetten: Inzet[];
  /** H5, H6: controleblok per uitslag: totale breedte en hoogte, plaats op het vel. */
  controle: { label: string; breedte: number; hoogte: number; x: number; y: number }[];
  /** H6, R6, R8: gedeelde sneden, ook in het controleblok. */
  gedeeldeSneden: GedeeldeSnee[];
}

// H6, R4: maten op de hoofdtekening alleen bij snijlijnen van 20 mm of langer.
export const MAAT_GRENS = 20;
// H6, R5: inzet 7–8× vergroot.
export const INZET_VERGROTING = 8;

const r = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
const isHeel = (n: number) => Math.abs(n - Math.round(n)) < 1e-6;

/**
 * Zet een punt van een uitslag (eigen coördinaten) op het vel. SM13: draai met de klok mee; met B × H de maat van de
 * uitslag: 0 = (x, y); 90 = (H − y, x); 180 = (B − x, H − y); 270 = (y, B − x).
 */
export function opVel(p: Punt, u: Uitslagdeel, x: number, y: number, draai: Draai): Punt {
  const q = draaiPunt(p, u.breedte, u.hoogte, draai);
  return { x: r(x + q.x), y: r(y + q.y) };
}

/** SM13: de draai van een plaatsing (`draai`, anders uit `gedraaid`). */
const draaiVan = (p: { draai?: Draai; gedraaid: boolean }): Draai => p.draai ?? (p.gedraaid ? 90 : 0);

function alleCoördinaten(u: Uitslagdeel): Punt[] {
  return [...u.contour, ...u.vouwlijnen.flatMap((l) => [l.van, l.naar]), ...u.naDrogenSnijden.flatMap((l) => [l.van, l.naar])];
}

type Plaats = { deel: PapierDeel; x: number; y: number; b: number; h: number; gedraaid: boolean; draai?: Draai; paar?: string };

/**
 * H1.1: aftekenmaten op hele millimeters waar dat kan; de app verschuift de uitslag op het vel.
 * Een deel tegen de velrand blijft daar liggen (H5: de rechte velrand is een snijlijn).
 * H6, R6: delen met een gedeelde snee schuiven samen, zodat de gedeelde rand heel blijft.
 */
function verschuiving(
  groep: Plaats[],
  vel: VelMaat,
  anderen: { x: number; y: number; b: number; h: number }[],
): { dx: number; dy: number } {
  const punten = groep.flatMap((p) => alleCoördinaten(p.deel.uitslag!).map((q) => opVel(q, p.deel.uitslag!, p.x, p.y, draaiVan(p))));
  const kosten = (dx: number, dy: number) =>
    punten.filter((q) => !isHeel(q.x + dx)).length + punten.filter((q) => !isHeel(q.y + dy)).length;
  const vrij = (dx: number, dy: number) =>
    groep.every(
      (p) =>
        p.x + dx + p.b <= vel.breedte + 1e-9 &&
        p.y + dy + p.h <= vel.hoogte + 1e-9 &&
        anderen.every(
          (a) =>
            p.x + dx >= a.x + a.b + 1 - 1e-9 ||
            a.x >= p.x + dx + p.b + 1 - 1e-9 ||
            p.y + dy >= a.y + a.h + 1 - 1e-9 ||
            a.y >= p.y + dy + p.h + 1 - 1e-9,
        ),
    );
  let beste = { dx: 0, dy: 0, k: kosten(0, 0) };
  const stappen = [0, 0.25, 0.5, 0.75];
  for (const dx of groep.some((p) => p.x < 1e-9) ? [0] : stappen) {
    for (const dy of groep.some((p) => p.y < 1e-9) ? [0] : stappen) {
      const k = kosten(dx, dy);
      if (k < beste.k && vrij(dx, dy)) beste = { dx, dy, k };
    }
  }
  return beste;
}

/**
 * H6, R6: een snee die twee of meer delen scheidt, met één liniaalwaarde. SM16: "schuin" = een gedeelde schuine snee
 * van `van` naar `naar` (op het vel); `waarde` is dan 0.
 */
export interface GedeeldeSnee {
  as: "x" | "y" | "schuin";
  waarde: number;
  delen: string[];
  van?: Punt;
  naar?: Punt;
}

type Gedeeld = { as: "x" | "y"; waarde: number } | { as: "schuin"; waarde: 0; van: Punt; naar: Punt };

/**
 * SM16: liggen twee schuine zijden op één lijn (afstand ≤ 1e-6), in tegengestelde richting, en overlappen ze over meer
 * dan 0 mm? Dan is het één snee: het stuk waar ze overlappen.
 */
function gedeeldSchuin(a: Punt[], b: Punt[]): { van: Punt; naar: Punt } | null {
  for (let i = 0; i < a.length; i++) {
    const p = a[i]!;
    const q = a[(i + 1) % a.length]!;
    const l = Math.hypot(q.x - p.x, q.y - p.y);
    if (l < 1e-9 || Math.abs(q.x - p.x) < 1e-9 || Math.abs(q.y - p.y) < 1e-9) continue;
    const e = { x: (q.x - p.x) / l, y: (q.y - p.y) / l };
    const afstand = (z: Punt) => Math.abs(e.x * (z.y - p.y) - e.y * (z.x - p.x));
    const t = (z: Punt) => e.x * (z.x - p.x) + e.y * (z.y - p.y);
    for (let j = 0; j < b.length; j++) {
      const s = b[j]!;
      const u = b[(j + 1) % b.length]!;
      if (afstand(s) > 1e-6 || afstand(u) > 1e-6) continue;
      // tegengestelde richting
      if (t(u) - t(s) > -1e-9) continue;
      const van = Math.max(0, t(u));
      const tot = Math.min(l, t(s));
      if (tot - van <= 1e-6) continue;
      return { van: { x: r(p.x + e.x * van), y: r(p.y + e.y * van) }, naar: { x: r(p.x + e.x * tot), y: r(p.y + e.y * tot) } };
    }
  }
  return null;
}

/** H6, R6: liggen twee delen tegen elkaar met een rechte snee op dezelfde x of y? SM16: of met een schuine snee? */
function gedeeld(a: Punt[], b: Punt[]): Gedeeld | null {
  const rand = (c: Punt[], as: "x" | "y", w: number): [number, number][] => {
    const ander = as === "x" ? "y" : "x";
    const uit: [number, number][] = [];
    c.forEach((p, i) => {
      const q = c[(i + 1) % c.length]!;
      if (Math.abs(p[as] - w) < 1e-6 && Math.abs(q[as] - w) < 1e-6) uit.push([Math.min(p[ander], q[ander]), Math.max(p[ander], q[ander])]);
    });
    return uit;
  };
  const max = (c: Punt[], as: "x" | "y") => Math.max(...c.map((p) => p[as]));
  const min = (c: Punt[], as: "x" | "y") => Math.min(...c.map((p) => p[as]));
  for (const as of ["x", "y"] as const) {
    for (const [p, q] of [[a, b], [b, a]] as const) {
      const w = max(p, as);
      if (Math.abs(w - min(q, as)) > 1e-6) continue;
      const rp = rand(p, as, w);
      const rq = rand(q, as, w);
      if (rp.some(([s, t]) => rq.some(([u, v]) => Math.min(t, v) - Math.max(s, u) > 1e-6))) return { as, waarde: r(w) };
    }
  }
  const schuin = gedeeldSchuin(a, b);
  return schuin ? { as: "schuin", waarde: 0, ...schuin } : null;
}

const zelfdeSnee = (x: GedeeldeSnee, s: Gedeeld) =>
  x.as === s.as &&
  (s.as !== "schuin"
    ? Math.abs(x.waarde - s.waarde) < 1e-6
    : [x.van!, x.naar!].every((p) => [s.van, s.naar].some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 1e-6)));

/** H6, R6, R8: de gedeelde sneden op een vel, voor het controleblok. */
function zoekGedeeldeSneden(delen: AftekenDeel[]): GedeeldeSnee[] {
  const sneden: GedeeldeSnee[] = [];
  for (let i = 0; i < delen.length; i++) {
    for (let j = i + 1; j < delen.length; j++) {
      const s = gedeeld(delen[i]!.contour, delen[j]!.contour);
      if (!s) continue;
      const bestaand = sneden.find((x) => zelfdeSnee(x, s));
      const labels = [delen[i]!.label, delen[j]!.label];
      if (bestaand) bestaand.delen = [...new Set([...bestaand.delen, ...labels])];
      else sneden.push({ ...s, delen: labels });
    }
  }
  // x, y, dan schuin (SM16: van boven naar beneden, van links naar rechts)
  const orde = { x: 0, y: 1, schuin: 2 };
  return sneden.sort((p, q) =>
    p.as !== q.as ? orde[p.as] - orde[q.as] : p.as === "schuin" ? p.van!.y - q.van!.y || p.van!.x - q.van!.x : p.waarde - q.waarde,
  );
}

function segmenten(contour: Punt[], vel: VelMaat): Segment[] {
  const uit: Segment[] = [];
  for (let i = 0; i < contour.length; i++) {
    const van = contour[i]!;
    const naar = contour[(i + 1) % contour.length]!;
    const dx = r(naar.x - van.x);
    const dy = r(naar.y - van.y);
    const lengte = r(Math.hypot(dx, dy));
    if (lengte < 1e-9) continue;
    const opRand =
      (Math.abs(van.x) < 1e-9 && Math.abs(naar.x) < 1e-9) ||
      (Math.abs(van.y) < 1e-9 && Math.abs(naar.y) < 1e-9) ||
      (Math.abs(van.x - vel.breedte) < 1e-9 && Math.abs(naar.x - vel.breedte) < 1e-9) ||
      (Math.abs(van.y - vel.hoogte) < 1e-9 && Math.abs(naar.y - vel.hoogte) < 1e-9);
    uit.push({ van, naar, lengte, dx, dy, schuin: Math.abs(dx) > 1e-9 && Math.abs(dy) > 1e-9, opRand });
  }
  return uit;
}

const opWaarde = (w: number, lijst: number[]) => lijst.some((v) => Math.abs(v - w) < 1e-6);
const gesorteerd = (waarden: number[]) => [...new Set(waarden.map((w) => r(w)))].sort((a, b) => a - b);

/**
 * H6, R1: raster van een deel = lijnen over het hele deel: de buitenranden (snijlijn), de ribben (vouwlijn)
 * en de eerste omslagvouw (R2). Ook de lijn "na drogen snijden" loopt over het hele deel.
 */
export function rasterVan(contour: Punt[], lijnen: Lijn[]): Raster {
  const xs = contour.map((p) => p.x);
  const ys = contour.map((p) => p.y);
  const x = [Math.min(...xs), Math.max(...xs)];
  const y = [Math.min(...ys), Math.max(...ys)];
  for (const l of lijnen) {
    if (Math.abs(l.van.x - l.naar.x) < 1e-9) x.push(l.van.x);
    if (Math.abs(l.van.y - l.naar.y) < 1e-9) y.push(l.van.y);
  }
  return { x: gesorteerd(x), y: gesorteerd(y) };
}

// De acht draaiingen en spiegelingen van het vlak: eerst de vier draaiingen, dan de vier spiegelingen.
const SYMMETRIEËN: [number, number, number, number][] = [
  [1, 0, 0, 1], [0, -1, 1, 0], [-1, 0, 0, -1], [0, 1, -1, 0],
  [-1, 0, 0, 1], [1, 0, 0, -1], [0, 1, 1, 0], [0, -1, -1, 0],
];

/** R5: sleutel van een vorm, dezelfde voor gedraaide en gespiegelde exemplaren. */
function vormSleutel(weergaven: Punt[][]): { sleutel: string; gespiegeld: boolean } {
  let recht = "";
  let spiegel = "";
  for (const w of weergaven) {
    const stappen = w.slice(1).map((p, i) => ({ x: p.x - w[i]!.x, y: p.y - w[i]!.y }));
    SYMMETRIEËN.forEach(([a, b, c, d], k) => {
      const s = stappen.map((v) => `${r(a * v.x + b * v.y)},${r(c * v.x + d * v.y)}`).join(";");
      if (k < 4) recht = recht === "" || s < recht ? s : recht;
      else spiegel = spiegel === "" || s < spiegel ? s : spiegel;
    });
  }
  const sleutel = recht < spiegel ? recht : spiegel;
  return { sleutel, gespiegeld: spiegel === sleutel && recht !== sleutel };
}

function segmentenVan(punten: Punt[], vel: VelMaat): Segment[] {
  return segmenten(punten, vel).slice(0, Math.max(0, punten.length - 1));
}

/**
 * H6, R5: vormen die niet op het raster liggen. Een vorm loopt langs de snijlijn tussen twee rasterpunten,
 * of tot een lange snijlijn (R4) op een rasterlijn. Een stuk snijlijn op een rasterlijn tussen twee
 * rasterpunten is al met de liniaal te tekenen en hoort niet in een inzet.
 */
function zoekDetails(contour: Punt[], raster: Raster, vel: VelMaat): Detail[] {
  const n = contour.length;
  const rasterpunt = (p: Punt) => opWaarde(p.x, raster.x) && opWaarde(p.y, raster.y);
  const opRasterlijn = (a: Punt, b: Punt) =>
    (Math.abs(a.x - b.x) < 1e-9 && opWaarde(a.x, raster.x)) || (Math.abs(a.y - b.y) < 1e-9 && opWaarde(a.y, raster.y));
  const inInzet = (i: number) => {
    const a = contour[i]!;
    const b = contour[(i + 1) % n]!;
    const lang = Math.hypot(b.x - a.x, b.y - a.y) >= MAAT_GRENS - 1e-9;
    return !(opRasterlijn(a, b) && (lang || (rasterpunt(a) && rasterpunt(b))));
  };
  // begin op een grens, zodat geen vorm over het begin van de lijst breekt
  let start = 0;
  for (let i = 0; i < n; i++) {
    if (rasterpunt(contour[i]!) || !inInzet((i + n - 1) % n)) {
      start = i;
      break;
    }
  }
  const reeksen: number[][] = [];
  let huidig: number[] = [];
  const sluit = () => {
    if (huidig.length > 0) reeksen.push(huidig);
    huidig = [];
  };
  for (let k = 0; k < n; k++) {
    const i = (start + k) % n;
    if (rasterpunt(contour[i]!)) sluit();
    if (inInzet(i)) huidig.push(i);
    else sluit();
  }
  sluit();

  return reeksen.map((reeks) => {
    let punten = [...reeks.map((i) => contour[i]!), contour[(reeks[reeks.length - 1]! + 1) % n]!];
    const eersteR = rasterpunt(punten[0]!);
    const laatsteR = rasterpunt(punten[punten.length - 1]!);
    if (!eersteR && laatsteR) punten = punten.reverse();
    let punt = punten[0]!;
    const weergaven: Punt[][] = [];
    if (eersteR || laatsteR) {
      weergaven.push(punten);
      if (eersteR && laatsteR) weergaven.push([...punten].reverse());
    } else {
      // R5: geen rasterpunt op de vorm (bijv. een schuine hoek): het rasterpunt dat met beide einden
      // een x of y deelt, anders het dichtstbijzijnde.
      const a = punten[0]!;
      const b = punten[punten.length - 1]!;
      let beste = { score: -1, afstand: Infinity, p: a };
      for (const x of raster.x) {
        for (const y of raster.y) {
          const deelt = (q: Punt) => Number(Math.abs(q.x - x) < 1e-6 || Math.abs(q.y - y) < 1e-6);
          const score = deelt(a) + deelt(b);
          const afstand = Math.hypot(a.x - x, a.y - y) + Math.hypot(b.x - x, b.y - y);
          if (score > beste.score || (score === beste.score && afstand < beste.afstand - 1e-9)) beste = { score, afstand, p: { x, y } };
        }
      }
      punt = beste.p;
      weergaven.push([punt, ...punten], [punt, ...[...punten].reverse()]);
    }
    return { punt, punten, segmenten: segmentenVan(punten, vel), ...vormSleutel(weergaven) };
  });
}

/** H6, R5: elk type vorm één keer, met het aantal; "gespiegeld" als er gespiegelde exemplaren bij zijn. */
function groepeerInzetten(details: Detail[]): Inzet[] {
  const groepen = new Map<string, Detail[]>();
  for (const d of details) groepen.set(d.sleutel, [...(groepen.get(d.sleutel) ?? []), d]);
  return [...groepen.values()].map((groep) => {
    const eerste = groep[0]!;
    return {
      punt: eerste.punt,
      punten: eerste.punten,
      segmenten: eerste.segmenten,
      aantal: groep.length,
      gespiegeld: groep.some((d) => d.gespiegeld !== eerste.gespiegeld),
    };
  });
}

const uniek = (waarden: number[], max: number) =>
  [...new Set(waarden.map((w) => r(w)))].filter((w) => w > 1e-9 && w < max - 1e-9).sort((a, b) => a - b);

/** Aftekening van één vel uit de vel-indeling. */
export function maakAftekening(
  vel: VelMaat,
  plaatsingen: Plaats[],
): Aftekening {
  const delen: AftekenDeel[] = [];
  // H6, R6: delen met een gedeelde snee vormen een groep en schuiven samen.
  const omtrek = (p: Plaats) => p.deel.uitslag!.contour.map((q) => opVel(q, p.deel.uitslag!, p.x, p.y, draaiVan(p)));
  const metUitslag = plaatsingen.map((p, i) => i).filter((i) => plaatsingen[i]!.deel.uitslag);
  const groepVan = plaatsingen.map((_, i) => i);
  const wortel = (i: number): number => (groepVan[i] === i ? i : (groepVan[i] = wortel(groepVan[i]!)));
  for (const i of metUitslag) {
    for (const j of metUitslag) {
      if (j <= i) continue;
      if (gedeeld(omtrek(plaatsingen[i]!), omtrek(plaatsingen[j]!))) groepVan[wortel(j)] = wortel(i);
    }
  }
  // Plaats van elk deel; wordt bijgewerkt na verschuiven, zodat delen elkaar nooit raken.
  const posities = plaatsingen.map((q) => ({ x: q.x, y: q.y, b: q.b, h: q.h }));
  const klaar = new Set<number>();
  for (const i of metUitslag) {
    const w = wortel(i);
    if (klaar.has(w)) continue;
    klaar.add(w);
    const leden = metUitslag.filter((j) => wortel(j) === w);
    const anderen = posities.filter((_, j) => !leden.includes(j));
    const { dx, dy } = verschuiving(leden.map((j) => plaatsingen[j]!), vel, anderen);
    for (const j of leden) posities[j] = { ...posities[j]!, x: r(plaatsingen[j]!.x + dx), y: r(plaatsingen[j]!.y + dy) };
  }
  for (const [i, p] of plaatsingen.entries()) {
    const u = p.deel.uitslag;
    if (!u) continue;
    const { x, y } = posities[i]!;
    const naarVel = (q: Punt) => opVel(q, u, x, y, draaiVan(p));
    const lijn = (l: Lijn): Lijn => ({ van: naarVel(l.van), naar: naarVel(l.naar) });
    const contour = u.contour.map(naarVel);
    const segs = segmenten(contour, vel);
    const vouwlijnen = u.vouwlijnen.map(lijn);
    const naDrogenSnijden = u.naDrogenSnijden.map(lijn);
    const sneden = (u.sneden ?? []).map(lijn);
    const raster = rasterVan(contour, [...vouwlijnen, ...naDrogenSnijden]);
    delen.push({
      label: p.deel.label ?? p.deel.naam,
      deel: p.deel,
      x,
      y,
      breedte: p.b,
      hoogte: p.h,
      gedraaid: isKwart(draaiVan(p)),
      draai: draaiVan(p),
      ...(p.paar ? { paar: p.paar } : {}),
      contour,
      vouwlijnen,
      naDrogenSnijden,
      sneden,
      segmenten: segs,
      raster,
      details: zoekDetails(contour, raster, vel),
    });
  }

  return {
    vel,
    delen,
    // H6, R1: de liniaal toont alleen de rasterwaarden; de velranden zelf niet (H5: daar meet je vanaf).
    xLiniaal: uniek(delen.flatMap((d) => d.raster.x), vel.breedte),
    yLiniaal: uniek(delen.flatMap((d) => d.raster.y), vel.hoogte),
    inzetten: groepeerInzetten(delen.flatMap((d) => d.details)),
    controle: delen.map((d) => {
      const xs = d.contour.map((p) => p.x);
      const ys = d.contour.map((p) => p.y);
      return {
        label: d.label,
        breedte: r(Math.max(...xs) - Math.min(...xs)),
        hoogte: r(Math.max(...ys) - Math.min(...ys)),
        x: r(Math.min(...xs)),
        y: r(Math.min(...ys)),
      };
    }),
    gedeeldeSneden: zoekGedeeldeSneden(delen),
  };
}

/**
 * Alle aftekeningen van een papiersoort: één per vel, of zonder velmaat één per deel op het
 * kleinste vel dat dit deel nodig heeft (H9.3).
 */
export function aftekeningen(resultaat: PapierResultaat): Aftekening[] {
  if (resultaat.status === "geen-maat") {
    return resultaat.kleinsteVellen.map((k) =>
      maakAftekening({ breedte: k.breedte, hoogte: k.hoogte }, [
        { deel: k.deel, x: 0, y: 0, b: k.deel.b, h: k.deel.h, gedraaid: false },
      ]),
    );
  }
  return resultaat.vellen.map((v) => maakAftekening(v.vel, v.plaatsingen));
}
