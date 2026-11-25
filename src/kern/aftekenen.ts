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

/** H6: detail kleiner dan 5 mm, in een inzet vergroot. */
export interface Detail {
  nummer: number;
  punten: Punt[];
  segmenten: Segment[];
  /** Middelpunt op het vel (voor de verwijzing in de tekening). */
  midden: Punt;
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
  details: Detail[];
}

export interface Aftekening {
  vel: VelMaat;
  delen: AftekenDeel[];
  /** H6: liniaal boven (x) en links (y): alleen de coördinaten die getekend moeten worden. */
  xLiniaal: number[];
  yLiniaal: number[];
  /** H5, H6: controleblok per uitslag: totale breedte en hoogte, plaats op het vel. */
  controle: { label: string; breedte: number; hoogte: number; x: number; y: number }[];
}

// H6: details kleiner dan 5 mm in een inzet.
export const DETAIL_GRENS = 5;
// H6: inzet 7–8× vergroot.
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

/** H6: aaneengesloten korte segmenten (< 5 mm) vormen samen één detail. */
function zoekDetails(segs: Segment[], start: number): Detail[] {
  const kort = segs.map((s) => s.lengte < DETAIL_GRENS - 1e-9);
  const details: Detail[] = [];
  const n = segs.length;
  if (n === 0 || kort.every(Boolean)) return details;
  // begin bij een lang segment, zodat een reeks niet over het begin van de lijst breekt
  const eerste = kort.findIndex((k) => !k);
  let huidig: Segment[] = [];
  for (let j = 1; j <= n; j++) {
    const i = (eerste + j) % n;
    if (kort[i]) {
      huidig.push(segs[i]!);
    } else if (huidig.length > 0) {
      details.push(maakDetail(huidig, start + details.length));
      huidig = [];
    }
  }
  return details;
}

function maakDetail(segs: Segment[], nummer: number): Detail {
  const punten = [segs[0]!.van, ...segs.map((s) => s.naar)];
  const midden = {
    x: r(punten.reduce((s, p) => s + p.x, 0) / punten.length),
    y: r(punten.reduce((s, p) => s + p.y, 0) / punten.length),
  };
  return { nummer, punten, segmenten: segs, midden };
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
  let detailNummer = 1;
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
    const details = zoekDetails(segs, detailNummer);
    detailNummer += details.length;
    delen.push({
      label: p.deel.label ?? p.deel.naam,
      deel: p.deel,
      x,
      y,
      breedte: p.b,
      hoogte: p.h,
      gedraaid: p.gedraaid,
      contour,
      vouwlijnen: u.vouwlijnen.map(lijn),
      naDrogenSnijden: u.naDrogenSnijden.map(lijn),
      segmenten: segs,
      details,
    });
  }

  const punten = delen.flatMap((d) => [
    ...d.contour,
    ...d.vouwlijnen.flatMap((l) => [l.van, l.naar]),
    ...d.naDrogenSnijden.flatMap((l) => [l.van, l.naar]),
  ]);
  return {
    vel,
    delen,
    xLiniaal: uniek(punten.map((p) => p.x), vel.breedte),
    yLiniaal: uniek(punten.map((p) => p.y), vel.hoogte),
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
