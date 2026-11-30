// Plan 0.7.2, deel E (WD3, WD6, WD7, WD9): de binnenkant van het vel, met de naaivolgorde als doorlopende tekst.
// Geen DOM: de tekst past met de maten van het lettertype (WP3). Deze map kent geen steekbinding: de stappen komen als tekst binnen.
import { paneelBreedte, type WikkelFormaat } from "./formaat";
import { basislijn, breedteMm } from "./tekst";
import { velPlan } from "./vel";

export const BINNEN = {
  /** WD7: titel 7 pt cursief; stappen vanaf 6,5 pt, stappen van 0,25 pt, niet kleiner dan 5 pt. */
  titelPt: 7,
  startPt: 6.5,
  stapPt: 0.25,
  minPt: 5,
  /** Regelhoogte als factor van de lettergrootte (keuze W-4). */
  regelhoogte: 1.2,
  /** WD6: afstand tot een vouw, de rug of een snijlijn (mm). */
  margeVouw: 2.5,
  /** WD6: marge tot de papierrand, ook op de snijlijnen gebruikt, zodat elk vak gelijk is (keuze W-4). */
  margeRand: 3,
  /** Ruimte onder de titel (mm). */
  titelRuimte: 1,
} as const;

const MM_PER_PT = 25.4 / 72;

export interface BinnenRegel {
  /** Linkerkant en bovenkant van de regel, in mm vanaf de linkerbovenhoek van de wikkel op de binnenpagina. */
  x: number;
  top: number;
  breedte: number;
  hoogte: number;
  tekst: string;
  /** 0 = het eerste paneel (de binnenkant van de voorkant), 1 = het andere paneel. */
  paneel: 0 | 1;
}

export interface BinnenVak {
  pt: number;
  past: boolean;
  stappen: number;
  titel: { x: number; top: number; hoogte: number; breedte: number; tekst: string; pt: number };
  regels: BinnenRegel[];
}

/** WD3: de binnenkant van de wikkel in kolom c ligt op de binnenpagina in kolom (kolommen − 1 − c); de rij blijft gelijk. */
export const binnenPlaats = (f: WikkelFormaat, kolom: number, rij: number): [number, number] => [f.vel.kolommen - 1 - kolom, rij];

interface Rechthoek {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** WD3, WD6: de twee tekstvakken in de wikkel (lokaal); het eerste is de binnenkant van de voorkant. */
function tekstvakken(f: WikkelFormaat, voorkantRechts: boolean): [Rechthoek, Rechthoek] {
  const paneel = paneelBreedte(f);
  const { margeVouw: v, margeRand: r } = BINNEN;
  const y0 = r;
  const y1 = f.wikkel.hoogte - r;
  const links: Rechthoek = { x0: r, x1: paneel - v, y0, y1 };
  const rechts: Rechthoek = { x0: paneel + f.wikkel.rug + v, x1: f.wikkel.breedte - r, y0, y1 };
  // Op de buitenkant ligt de voorkant rechts (x 54,5); gespiegeld ligt de binnenkant ervan links.
  return voorkantRechts ? [links, rechts] : [rechts, links];
}

function vulPt(f: WikkelFormaat, voorkantRechts: boolean, titel: string, items: string[], pt: number): { regels: BinnenRegel[]; past: boolean; titel: BinnenVak["titel"] } {
  const vakken = tekstvakken(f, voorkantRechts);
  const titelHoogte = BINNEN.regelhoogte * BINNEN.titelPt * MM_PER_PT;
  const t = { x: vakken[0].x0, top: vakken[0].y0, hoogte: titelHoogte, breedte: breedteMm(titel, "cursief", BINNEN.titelPt), tekst: titel, pt: BINNEN.titelPt };
  const lh = BINNEN.regelhoogte * pt * MM_PER_PT;
  // elk item behalve het laatste draagt zijn scheiding " ·" mee: de regels aan elkaar plakken geeft "a · b · c"
  const tokens = items.map((it, i) => (i < items.length - 1 ? `${it} ·` : it));
  const regels: BinnenRegel[] = [];
  let p = 0;
  let y = vakken[0].y0 + titelHoogte + BINNEN.titelRuimte;
  let nu = "";
  let past = true;
  const breedte = () => vakken[p]!.x1 - vakken[p]!.x0;
  const sluit = () => {
    if (!nu) return true;
    // past er nog een regel in dit paneel? Zo niet: naar het volgende paneel
    if (y + lh > vakken[p]!.y1 + 1e-9) {
      if (p === 1) return false;
      p = 1;
      y = vakken[1].y0;
      if (y + lh > vakken[1].y1 + 1e-9) return false;
    }
    regels.push({ x: vakken[p]!.x0, top: y, breedte: breedteMm(nu, "regulier", pt), hoogte: lh, tekst: nu, paneel: p as 0 | 1 });
    y += lh;
    nu = "";
    return true;
  };
  for (const tok of tokens) {
    const probeer = nu ? `${nu} ${tok}` : tok;
    if (nu && breedteMm(probeer, "regulier", pt) > breedte()) {
      if (!sluit()) {
        past = false;
        break;
      }
      nu = tok;
    } else nu = probeer;
    if (breedteMm(nu, "regulier", pt) > breedte() + 1e-9 && nu === tok) past = false; // één stap breder dan het paneel
  }
  if (past && !sluit()) past = false;
  return { regels, past, titel: t };
}

/** WD7: de naaivolgorde zo groot als past, van 6,5 pt naar 5 pt. Past hij op 5 pt niet: `past` is false (de PDF gaat dan niet door). */
export function binnenIndeling(f: WikkelFormaat, voorkantRechts: boolean, titel: string, items: string[]): BinnenVak {
  let pt: number = BINNEN.startPt;
  for (;;) {
    const r = vulPt(f, voorkantRechts, titel, items, pt);
    if (r.past || pt - BINNEN.stapPt < BINNEN.minPt - 1e-9) return { pt, past: r.past, stappen: items.length, titel: r.titel, regels: r.regels };
    pt = Math.round((pt - BINNEN.stapPt) * 100) / 100;
  }
}

/** WD7: past de naaivolgorde van elk vak? `slecht` noemt de vakken (vanaf 1) die niet passen, met hun aantal stappen. */
export function controleBinnen(f: WikkelFormaat, voorkantRechts: boolean, titel: string, vakken: BinnenVakInhoud[]): { past: boolean; slecht: { vak: number; stappen: number }[] } {
  const slecht = vakken.flatMap((v, n) => (binnenIndeling(f, voorkantRechts, titel, v.stappen).past ? [] : [{ vak: n + 1, stappen: v.stappen.length }]));
  return { past: slecht.length === 0, slecht };
}

/** GS9: een gat van het ponssjabloon: nummer, x langs de rug (0 = kop) en d de diepte. Komt uit de kern, via `src/stab/wikkel/maak.ts`. */
export interface BinnenGat {
  nummer: number;
  x: number;
  d: number;
}

/** B2: de inhoud van één vak: de stappen in de korte vorm, de gaten voor het gatenschema en de rugmaat binnen. */
export interface BinnenVakInhoud {
  stappen: string[];
  gaten: BinnenGat[];
  rug: number;
}

export interface BinnenInhoud {
  voorkantRechts: boolean;
  /** WD4: uit i18n ("Naaivolgorde", "Sewing order"). */
  titel: string;
  /** Per vak (vak n = rij × kolommen + kolom, zoals op de buitenkant) de stappen, gaten en rugmaat. */
  vakken: BinnenVakInhoud[];
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const g = (n: number) => String(Math.round(n * 1000) / 1000);

/** De binnenpagina als SVG (mm). Geen snijlijnen, geen tekening (WD9). Vak n staat op de gespiegelde plaats (WD3). */
export function maakBinnenSvg(f: WikkelFormaat, inh: BinnenInhoud): string {
  const v = velPlan(f, inh.voorkantRechts, false);
  const { kolommen } = f.vel;
  const snit = (cursief: boolean) => (cursief ? ' font-style="italic"' : "");
  const tekst = (x: number, top: number, pt: number, s: string, cursief: boolean) =>
    `<text x="${g(x)}" y="${g(top + basislijn(cursief ? "cursief" : "regulier", pt, BINNEN.regelhoogte))}" font-family="${f.lettertype[cursief ? "cursief" : "regulier"]}"${snit(cursief)} font-size="${g(pt * MM_PER_PT)}" fill="#111">${esc(s)}</text>`;
  const vakken = inh.vakken.map((vi, n) => {
    const kol = n % kolommen;
    const rij = Math.floor(n / kolommen);
    const [bk, br] = binnenPlaats(f, kol, rij);
    const [ox, oy] = v.wikkels[br * kolommen + bk]!;
    const b = binnenIndeling(f, inh.voorkantRechts, inh.titel, vi.stappen);
    const inhoud = tekst(b.titel.x, b.titel.top, BINNEN.titelPt, inh.titel, true) + b.regels.map((r) => tekst(r.x, r.top, b.pt, r.tekst, false)).join("");
    return `<g transform="translate(${g(ox)} ${g(oy)})" data-binnen="" data-vak="${n}">${inhoud}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${v.breedte}mm" height="${v.hoogte}mm" viewBox="0 0 ${v.breedte} ${v.hoogte}"><rect width="${v.breedte}" height="${v.hoogte}" fill="#fff"/>${vakken.join("")}</svg>`;
}

/** WD7: de naaivolgorde past op 5 pt niet; de export gaat niet door. De melding komt uit i18n (`wikkel.naaiPastNiet`, met `stappen`). */
export class NaaivolgordePastNiet extends Error {
  constructor(public slecht: { vak: number; stappen: number }[]) {
    super(`De naaivolgorde past niet op de wikkel (${slecht.map((s) => s.stappen).join(", ")} stappen).`);
  }
}
