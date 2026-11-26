// Plan 0.2, hoofdstuk 9 (T11): pagina's van de handleiding per template, als SVG (A4 liggend).
// Titelpagina met stuklijst; per stap een isometrisch aanzicht met de delen van die stap gemarkeerd,
// het vakdiagram bij "schotten plaatsen" en de sluiting (H13, S8).
import type { TemplateStap } from "../kern/templates/stappen";
import type { TemplateResultaat } from "../kern/templates";
import type { Stuklijst, Stukregel } from "../kern/stuklijst";
import { vakRechthoeken } from "../kern/bouwstenen/vakindeling";
import { alinea, pagina, PAGINA, tekst, type HandleidingTeksten } from "./handleiding";
import { pasIn, vanBlok3D, vlakkenSvg, vlakkenVanBlokken } from "./isometrie";
import { vakdiagramSvg } from "./vakdiagram";

const MARGE = 12;
const KARTON = "#c9c6be";
const GEMARKEERD = "#d9a441";
const MEETNA = "#8a4300";

/** H15.4, H16: papier van een vlak in de handleiding. */
export interface VlakPapier {
  naam: string;
  papier: string | null;
  kleur: string | null;
  methode: string | null;
}

/** H9.2, plan 0.3 hoofdstuk 5: stuklijst per papiersoort. */
export interface PapierRegel {
  naam: string;
  kleur: string;
  linnen: boolean;
  oppervlak: number;
  vellen: string;
  vlakken: string[];
}

/** Naam van een deel: per template mag een code een eigen naam hebben (deel.<template>.<code>). */
export function deelNaam(tk: HandleidingTeksten, template: string, code: string): string {
  const groep = template.startsWith("chitsu") ? "chitsu" : template;
  const eigen = `deel.${groep}.${code}`;
  const tekstEigen = tk.t(eigen);
  return tekstEigen === eigen ? tk.t(`deel.${code}`) : tekstEigen;
}

/** Isometrisch aanzicht van de template in een kader; delen met een code uit `codes` gemarkeerd. */
function aanzicht(r: TemplateResultaat, codes: string[], kader: { x: number; y: number; b: number; h: number }): string {
  const iso = r.blokken.map((b) => vanBlok3D(b, codes.includes(b.code) ? GEMARKEERD : KARTON));
  const vlakken = vlakkenVanBlokken(iso);
  return vlakkenSvg(vlakken, pasIn(vlakken, kader, 4));
}

/** H14, E4: maat van een regel; met eigen maat het icoon en de parametrische maat, met andere dikte de dikte. */
function regelMaat(d: Stukregel, tk: HandleidingTeksten, t: number): string {
  const g = tk.g;
  let s = `${g(d.lengte)} × ${g(d.breedte)}`;
  if (d.dikte !== t) s += ` (t ${g(d.dikte)})`;
  return s;
}

/** Eén regel van de stuklijst als SVG-tekst (H14, E4, E8). */
function stukregelSvg(d: Stukregel, x: number, y: number, tk: HandleidingTeksten, template: string, t: number): string[] {
  const uit: string[] = [];
  const doorstreep = d.doorgestreept ? ' text-decoration="line-through" fill="#888"' : "";
  uit.push(tekst(x, y, d.label, 2.8, `font-weight="bold"${doorstreep}`));
  uit.push(tekst(x + 9, y, deelNaam(tk, template, d.code), 2.8, doorstreep));
  uit.push(tekst(x + 62, y, `${d.aantal}×`, 2.8, doorstreep));
  uit.push(tekst(x + 72, y, regelMaat(d, tk, t), 2.8, doorstreep));
  if (d.eigenMaat && d.parameter) {
    // E4: icoon van de uitzondering (goud) en de parametrische maat in klein grijs
    uit.push(tekst(x - 4, y, "◆", 2.8, `fill="${GEMARKEERD}"`));
    uit.push(tekst(x + 104, y, tk.t("stuklijst.parameter", { maat: `${tk.g(d.parameter.lengte)} × ${tk.g(d.parameter.breedte)}` }), 2.3, 'fill="#888"'));
  }
  return uit;
}

export function titelPaginaTemplate(naam: string, r: TemplateResultaat, tk: HandleidingTeksten, voet: string, stuklijst?: Stuklijst, t = 2, papier: PapierRegel[] = []): string {
  const g = tk.g;
  const uit: string[] = [];
  uit.push(tekst(MARGE, 24, naam, 9, 'font-weight="bold"'));
  uit.push(tekst(MARGE, 33, tk.t(`template.${r.template}`), 4, 'fill="#444"'));
  const m = r.buitenmaat;
  uit.push(tekst(MARGE, 42, `${tk.t("resultaat.buitenmaat")}: ${g(m.lengte)} × ${g(m.breedte)} × ${g(m.hoogte)} mm`, 3.2));
  // H9.2: stuklijst karton
  let y = 54;
  uit.push(tekst(MARGE, y, tk.t("handleiding.karton"), 4, 'font-weight="bold"'));
  y += 6;
  // H14, F1: de effectieve stuklijst
  const regels: Stukregel[] = stuklijst?.karton ?? r.karton.map((d) => ({ ...d, label: d.code, dikte: t }));
  for (const d of regels) {
    uit.push(...stukregelSvg(d, MARGE, y, tk, r.template, t));
    y += 4.1;
  }
  if (stuklijst?.vrij.length) {
    // H14, E7: groep "Vrije delen"
    y += 3;
    uit.push(tekst(MARGE, y, tk.t("stuklijst.vrij"), 4, 'font-weight="bold"'));
    y += 6;
    for (const d of stuklijst.vrij) {
      uit.push(...stukregelSvg(d, MARGE, y, tk, r.template, t));
      y += 4.1;
    }
  }
  if (papier.length) {
    // plan 0.3, hoofdstuk 5: stuklijst per papiersoort; linnen is een papiersoort (F3)
    y += 3;
    uit.push(tekst(MARGE, y, tk.t("stuklijst.papier"), 4, 'font-weight="bold"'));
    y += 6;
    for (const p of papier) {
      uit.push(`<circle cx="${MARGE + 1.2}" cy="${y - 1}" r="1.2" fill="${p.kleur}" stroke="#555" stroke-width="0.15"/>`);
      uit.push(tekst(MARGE + 4, y, `${p.naam}${p.linnen ? ` (${tk.t("papier.soortLinnen")})` : ""}`, 2.8, 'font-weight="bold"'));
      uit.push(tekst(MARGE + 62, y, tk.t("stuklijst.oppervlak", { cm2: g(p.oppervlak) }), 2.8));
      uit.push(tekst(MARGE + 88, y, p.vellen, 2.8));
      y += 3.6;
      const a = alinea(MARGE + 4, y, p.vlakken.join(", "), 120, 2.4, 'fill="#555"');
      uit.push(a.svg);
      y = a.y + 1;
    }
  }
  if (r.sluiting) {
    y += 3;
    const s = r.sluiting;
    uit.push(tekst(MARGE, y, tk.t("resultaat.sluiting"), 4, 'font-weight="bold"'));
    const a = alinea(MARGE, y + 6, tk.t("sluiting.regel", { n: String(s.posities.length), pen: s.penAan, lus: s.lusOp, vrij: g(s.vrijeLengte) }), 120, 2.8);
    uit.push(a.svg);
    const b = alinea(MARGE, a.y, tk.t("sluiting.delen", { pen: `${g(s.pen.lengte)} × ${g(s.pen.breedte)}`, lipje: `${g(s.lipje.lengte)} × ${g(s.lipje.breedte)}`, lus: g(s.lus.breedte) }), 120, 2.8);
    uit.push(b.svg);
  }
  if (r.band?.length) {
    // LT5, M5: lusjes en lint in de stuklijst
    y += 3;
    uit.push(tekst(MARGE, y, tk.t("resultaat.band"), 4, 'font-weight="bold"'));
    y += 6;
    for (const b of r.band) {
      uit.push(tekst(MARGE, y, `${tk.t(`band.${b.code}`)}: ${b.aantal}× ${g(b.lengte)} × ${g(b.breedte)}`, 2.8));
      y += 4.1;
    }
  }
  uit.push(aanzicht(r, [], { x: 150, y: 40, b: 135, h: 140 }));
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, naam);
}

/**
 * X11 (plan 0.4): extra regels in een stap. H17.5: bakken verlijmen per laag, onder naar boven, met de helft
 * en de hoogte van de onderkant. H19.4: de deellijn met de maten van beide eindpunten ("a 14 – b 100"), de
 * hoek klein erbij ter controle.
 */
export function extraRegels(stap: TemplateStap, r: TemplateResultaat, tk: HandleidingTeksten): string[] {
  const g = tk.g;
  const a = r.afgeleid;
  const hoek = (h: number | undefined) => (h === undefined ? "" : ` (${tk.t("handleiding.hoek", { hoek: g(Math.round(h * 10) / 10) })})`);
  if (stap.id === "bakkenVerlijmen" && r.lagen) {
    return r.lagen.map((l) => tk.t("handleiding.laag", { i: String(l.i), helft: l.helft, z: g(Math.round(l.y0 * 10) / 10) }));
  }
  if (stap.id === "kubusBouwen" && a.a !== undefined && a.b !== undefined) {
    return [tk.t("handleiding.deellijn", { maten: `a ${g(a.a)} – b ${g(a.b)}` }) + hoek(a.hoek)];
  }
  if (stap.id === "deurenBouwen" && a.S !== undefined) {
    return [tk.t("handleiding.deellijn", { maten: `S ${g(a.S)} – P_L ${g(a.PL ?? 0)}, S ${g(a.S)} – P_R ${g(a.PR ?? 0)}` })];
  }
  if (stap.id === "helftBouwen" && r.template === "bakkentoren") {
    return [tk.t("handleiding.diagonaal")];
  }
  return [];
}

export function stapPaginaTemplate(stap: TemplateStap, r: TemplateResultaat, tk: HandleidingTeksten, voet: string, stuklijst?: Stuklijst, t = 2, bekleding: Record<string, VlakPapier> = {}): string {
  const g = tk.g;
  const uit: string[] = [];
  const kop = `${stap.nummer}. ${tk.t(`tstap.${stap.id}.kop`)}`;
  uit.push(tekst(MARGE, 22, kop, 7, 'font-weight="bold"'));
  const a = alinea(MARGE, 32, tk.t(`tstap.${stap.id}.uitleg`), 110, 3.4);
  uit.push(a.svg);
  let y = a.y + 4;
  if (stap.codes.length > 0 && stap.id !== "karton") {
    // H14, F1: de delen van deze stap uit de effectieve stuklijst
    const regels: Stukregel[] = stuklijst?.karton ?? r.karton.map((d) => ({ ...d, label: d.code, dikte: t }));
    const delen = regels.filter((d) => stap.codes.includes(d.code) && d.aantal > 0);
    for (const d of delen) {
      uit.push(tekst(MARGE, y, `${d.label}  ${deelNaam(tk, r.template, d.code)}  ${d.aantal}×  ${regelMaat(d, tk, t)}${d.eigenMaat ? " ◆" : ""}`, 2.8));
      y += 4.1;
    }
  }
  // H15.4: de vlakken van deze bekleedstap, elk met zijn papier (naam en kleur) en methode
  if (stap.vlakken?.length) {
    y += 2;
    for (const id of stap.vlakken) {
      const v = bekleding[id];
      if (!v) continue;
      if (v.kleur) uit.push(`<circle cx="${MARGE + 1.4}" cy="${y - 1.1}" r="1.4" fill="${v.kleur}" stroke="#555" stroke-width="0.15"/>`);
      const regel = v.papier
        ? tk.t("handleiding.vlakPapier", { vlak: v.naam, papier: v.papier, methode: v.methode ?? "" })
        : tk.t("handleiding.vlakNietBekleed", { vlak: v.naam });
      const a = alinea(MARGE + 4.5, y, regel, 106, 3);
      uit.push(a.svg);
      y = a.y + 1;
    }
  }
  if (stap.meetNa) {
    uit.push(tekst(MARGE, y + 2, `⟲ ${tk.t("tstap.ladePassen.meetNa")}`, 3, `fill="${MEETNA}"`));
    y += 7;
  }
  // X11, H17.5, H19.4: bakken per laag (onder naar boven) en de deellijn als maten van de eindpunten
  for (const regel of extraRegels(stap, r, tk)) {
    const b = alinea(MARGE, y + 1, regel, 110, 3);
    uit.push(b.svg);
    y = b.y + 1;
  }
  if (stap.sluiting && r.sluiting) {
    // H13, S8: volgorde van de sluiting
    const s = r.sluiting;
    const regels = [
      tk.t("sluiting.regel", { n: String(s.posities.length), pen: s.penAan, lus: s.lusOp, vrij: g(s.vrijeLengte) }),
      tk.t("tstap.sluiting.plaats", { posities: s.posities.map((p) => g(Math.round(p * 2) / 2)).join(", ") }),
      tk.t("tstap.sluiting.lus", { afstand: g(s.lus.afstandSneden), snede: g(s.lus.snedeLengte), hoogte: g(s.lus.hoogte) }),
      tk.t("tstap.sluiting.s8"),
      `⟲ ${tk.t("tstap.sluiting.meetNa")}`,
    ];
    for (const regel of regels) {
      const b = alinea(MARGE, y, regel, 110, 3, regel.startsWith("⟲") ? `fill="${MEETNA}"` : "");
      uit.push(b.svg);
      y = b.y + 1.5;
    }
  }
  const segment = stap.segment ? r.segmenten[stap.segment] : undefined;
  if (segment) {
    // H12.7: vakdiagram met de netto vakmaten
    const svg = vakdiagramSvg(segment.maten, segment.netto, { breedte: 135, hoogte: 140, getal: g });
    uit.push(`<g transform="translate(150 40)">${svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>`);
    uit.push(tekst(150, 36, tk.t("tstap.schottenPlaatsen.diagram", { n: String(vakRechthoeken(segment.maten).length) }), 3, 'font-weight="bold"'));
  } else {
    uit.push(aanzicht(r, stap.codes, { x: 150, y: 30, b: 135, h: 160 }));
  }
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, kop);
}
