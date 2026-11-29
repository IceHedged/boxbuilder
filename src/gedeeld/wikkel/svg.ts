// Plan 0.7.1, K3: één vel als SVG, voor het voorbeeld en de PDF (dezelfde tekening). Maten in mm, tekst met eigen maten (WP3).
import { paneelBreedte, type StempelPlaats, type WikkelFormaat } from "./formaat";
import { tekstPlan } from "./plaats";
import { basislijn, breedteMm, pasBinding, type Snit } from "./tekst";
import { velPlan } from "./vel";

/** Plan 0.7.2, WV2: de inhoud van één vak op een gemengd vel. */
export interface VakInhoud {
  binding: string;
  jp: string;
  afbeelding: string;
}

export interface WikkelInhoud {
  merk: string;
  binding: string;
  /** Leeg → geen element (M11). */
  jp: string;
  voorkantRechts: boolean;
  snijlijnen: boolean;
  /** SVG-inhoud van één achterpaneel (AfbeeldingsBron.teken); leeg bij "Geen afbeelding". */
  afbeelding: string;
  /** Plan 0.7.2, WV5: plaats van het stempelvak; weggelaten = boven (gelijk aan 0.7.1). */
  stempel?: StempelPlaats;
  /** Plan 0.7.2, WV2: per vak een eigen inhoud (gemengd vel); weggelaten = elk vak gelijk. Merk, voorkant rechts en snijlijnen gelden voor het hele vel. */
  vakken?: VakInhoud[];
}

const MM_PER_PT = 25.4 / 72;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const g = (n: number) => String(Math.round(n * 1000) / 1000);

/** Eén regel tekst, gecentreerd rond `midden` (x uit onze eigen maten, niet uit de DOM). */
function regel(f: WikkelFormaat, tekst: string, snit: Snit, pt: number, midden: number, yTop: number, regelhoogte: number): string {
  const x = midden - breedteMm(tekst, snit, pt) / 2;
  const y = yTop + basislijn(snit, pt, regelhoogte);
  const stijl = snit === "cursief" ? ' font-style="italic"' : "";
  return `<text x="${g(x)}" y="${g(y)}" font-family="${f.lettertype[snit]}"${stijl} font-size="${g(pt * MM_PER_PT)}" fill="#111">${esc(tekst)}</text>`;
}

/** De voorkant van één wikkel: merknaam, streepje, naam van de binding, Japanse naam (M7–M11). */
function voorkant(f: WikkelFormaat, inh: WikkelInhoud, voorX: number): string {
  const t = f.teksten;
  const m = voorX + paneelBreedte(f) / 2;
  // WV6, WV7: de tekstvakken schuiven mee met de plaats van het stempelvak
  const pl = tekstPlan(f, inh.stempel ?? "boven", inh.jp.trim() !== "");
  const uit: string[] = [];
  uit.push(regel(f, inh.merk, "regulier", t.merk.pt, m, pl.merkTop, t.merk.regelhoogte));
  uit.push(`<rect x="${g(m - t.streep.breedte / 2)}" y="${g(pl.streepTop)}" width="${t.streep.breedte}" height="${t.streep.dikte}" fill="#111"/>`);
  const p = pasBinding(inh.binding, f);
  const lh = t.binding.regelhoogte * p.pt * MM_PER_PT;
  const top = pl.bindingTop + (t.binding.hoogte - p.regels.length * lh) / 2;
  p.regels.forEach((r, i) => uit.push(regel(f, r, "cursief", p.pt, m, top + i * lh, t.binding.regelhoogte)));
  if (inh.jp.trim()) uit.push(regel(f, inh.jp.trim(), "regulier", t.jp.pt, m, pl.jpTop, t.jp.regelhoogte));
  return uit.join("");
}

export function maakVelSvg(f: WikkelFormaat, inh: WikkelInhoud): string {
  const v = velPlan(f, inh.voorkantRechts, inh.snijlijnen);
  const wikkel = (x: number, y: number, n: number) => {
    const vak = inh.vakken?.[n];
    const eigen = vak ? { ...inh, binding: vak.binding, jp: vak.jp } : inh;
    const afb = vak ? vak.afbeelding : inh.afbeelding;
    return (
      `<g transform="translate(${g(x)} ${g(y)})" data-wikkel="">` +
      (afb ? `<g transform="translate(${g(v.achterX)} 0)" data-achter="">${afb}</g>` : "") +
      `<g data-voor="">${voorkant(f, eigen, v.voorX)}</g></g>`
    );
  };
  const snij = v.snijlijnen.length
    ? `<g stroke="${f.snijlijnen.kleur}" stroke-width="${f.snijlijnen.dikte}" fill="none" data-snij="">${v.snijlijnen.map((l) => `<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}"/>`).join("")}</g>`
    : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${v.breedte}mm" height="${v.hoogte}mm" viewBox="0 0 ${v.breedte} ${v.hoogte}">` +
    `<rect width="${v.breedte}" height="${v.hoogte}" fill="#fff"/>` +
    v.wikkels.map(([x, y], n) => wikkel(x, y, n)).join("") +
    snij +
    `</svg>`
  );
}
