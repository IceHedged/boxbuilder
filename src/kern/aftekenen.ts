// Aftekenen (H5) en de gegevens voor de aftekentekening (H6). Zuivere functies; alle maten in mm.
// Alle maten vanaf de linkerrand (x) en de bovenrand (y) van het vel; nooit vanaf een ander onderdeel.
import type { VelMaat } from "./indeling";
import type { PapierDeel, PapierResultaat } from "./papier";
import type { Lijn, Punt, Uitslagdeel } from "./uitslag";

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
  gedraaid: boolean;
  contour: Punt[];
  vouwlijnen: Lijn[];
  naDrogenSnijden: Lijn[];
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
}

// H6, R4: maten op de hoofdtekening alleen bij snijlijnen van 20 mm of langer.
export const MAAT_GRENS = 20;
// H6, R5: inzet 7–8× vergroot.
export const INZET_VERGROTING = 8;

const r = (n: number) => Math.round(n * 1e6) / 1e6 + 0;
const isHeel = (n: number) => Math.abs(n - Math.round(n)) < 1e-6;

/** Zet een punt van een uitslag (eigen coördinaten) op het vel. Gedraaid = 90° met de klok mee. */
function opVel(p: Punt, u: Uitslagdeel, x: number, y: number, gedraaid: boolean): Punt {
  return gedraaid ? { x: r(x + u.hoogte - p.y), y: r(y + p.x) } : { x: r(x + p.x), y: r(y + p.y) };
}

function alleCoördinaten(u: Uitslagdeel): Punt[] {
  return [...u.contour, ...u.vouwlijnen.flatMap((l) => [l.van, l.naar]), ...u.naDrogenSnijden.flatMap((l) => [l.van, l.naar])];
}

/**
 * H1.1: aftekenmaten op hele millimeters waar dat kan; de app verschuift de uitslag op het vel.
 * Een deel tegen de velrand blijft daar liggen (H5: de rechte velrand is een snijlijn).
 */
function verschuiving(
  u: Uitslagdeel,
  p: { x: number; y: number; b: number; h: number; gedraaid: boolean },
  vel: VelMaat,
  anderen: { x: number; y: number; b: number; h: number }[],
): { dx: number; dy: number } {
  const punten = alleCoördinaten(u).map((q) => opVel(q, u, p.x, p.y, p.gedraaid));
  const kosten = (dx: number, dy: number) =>
    punten.filter((q) => !isHeel(q.x + dx)).length + punten.filter((q) => !isHeel(q.y + dy)).length;
  const vrij = (dx: number, dy: number) =>
    p.x + dx + p.b <= vel.breedte + 1e-9 &&
    p.y + dy + p.h <= vel.hoogte + 1e-9 &&
    anderen.every(
      (a) =>
        p.x + dx >= a.x + a.b + 1 - 1e-9 ||
        a.x >= p.x + dx + p.b + 1 - 1e-9 ||
        p.y + dy >= a.y + a.h + 1 - 1e-9 ||
        a.y >= p.y + dy + p.h + 1 - 1e-9,
    );
  let beste = { dx: 0, dy: 0, k: kosten(0, 0) };
  const stappen = [0, 0.25, 0.5, 0.75];
  for (const dx of p.x < 1e-9 ? [0] : stappen) {
    for (const dy of p.y < 1e-9 ? [0] : stappen) {
      const k = kosten(dx, dy);
      if (k < beste.k && vrij(dx, dy)) beste = { dx, dy, k };
    }
  }
  return beste;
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
  plaatsingen: { deel: PapierDeel; x: number; y: number; b: number; h: number; gedraaid: boolean }[],
): Aftekening {
  const delen: AftekenDeel[] = [];
  // Plaats van elk deel; wordt bijgewerkt na verschuiven, zodat delen elkaar nooit raken.
  const posities = plaatsingen.map((q) => ({ x: q.x, y: q.y, b: q.b, h: q.h }));
  for (const [i, p] of plaatsingen.entries()) {
    const u = p.deel.uitslag;
    if (!u) continue;
    const anderen = posities.filter((_, j) => j !== i);
    const { dx, dy } = verschuiving(u, p, vel, anderen);
    const x = r(p.x + dx);
    const y = r(p.y + dy);
    posities[i] = { x, y, b: p.b, h: p.h };
    const naarVel = (q: Punt) => opVel(q, u, x, y, p.gedraaid);
    const lijn = (l: Lijn): Lijn => ({ van: naarVel(l.van), naar: naarVel(l.naar) });
    const contour = u.contour.map(naarVel);
    const segs = segmenten(contour, vel);
    const vouwlijnen = u.vouwlijnen.map(lijn);
    const naDrogenSnijden = u.naDrogenSnijden.map(lijn);
    const raster = rasterVan(contour, [...vouwlijnen, ...naDrogenSnijden]);
    delen.push({
      label: p.deel.label ?? p.deel.naam,
      deel: p.deel,
      x,
      y,
      breedte: p.b,
      hoogte: p.h,
      gedraaid: p.gedraaid,
      contour,
      vouwlijnen,
      naDrogenSnijden,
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
