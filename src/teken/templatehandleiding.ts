// Plan 0.2, hoofdstuk 9 (T11): pagina's van de handleiding per template, als SVG (A4 liggend).
// Titelpagina met stuklijst; per stap een isometrisch aanzicht met de delen van die stap gemarkeerd,
// het vakdiagram bij "schotten plaatsen" en de sluiting (H13, S8).
import type { TemplateStap } from "../kern/templates/stappen";
import type { TemplateResultaat } from "../kern/templates";
import { vakRechthoeken } from "../kern/bouwstenen/vakindeling";
import { alinea, pagina, PAGINA, tekst, type HandleidingTeksten } from "./handleiding";
import { pasIn, vanBlok3D, vlakkenSvg, vlakkenVanBlokken } from "./isometrie";
import { vakdiagramSvg } from "./vakdiagram";

const MARGE = 12;
const KARTON = "#c9c6be";
const GEMARKEERD = "#d9a441";
const MEETNA = "#8a4300";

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

export function titelPaginaTemplate(naam: string, r: TemplateResultaat, tk: HandleidingTeksten, voet: string): string {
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
  for (const d of r.karton) {
    uit.push(tekst(MARGE, y, d.code, 2.8, 'font-weight="bold"'));
    uit.push(tekst(MARGE + 9, y, deelNaam(tk, r.template, d.code), 2.8));
    uit.push(tekst(MARGE + 62, y, `${d.aantal}×`, 2.8));
    uit.push(tekst(MARGE + 72, y, `${g(d.lengte)} × ${g(d.breedte)}`, 2.8));
    y += 4.1;
  }
  if (r.linnen?.length) {
    y += 3;
    uit.push(tekst(MARGE, y, tk.t("resultaat.linnen"), 4, 'font-weight="bold"'));
    y += 6;
    for (const l of r.linnen) {
      uit.push(tekst(MARGE, y, tk.t(`linnen.${l.code}`), 2.8));
      uit.push(tekst(MARGE + 62, y, `${l.aantal}×`, 2.8));
      uit.push(tekst(MARGE + 72, y, `${g(l.lengte)} × ${g(l.breedte)}`, 2.8));
      y += 4.1;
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
  uit.push(aanzicht(r, [], { x: 150, y: 40, b: 135, h: 140 }));
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, naam);
}

export function stapPaginaTemplate(stap: TemplateStap, r: TemplateResultaat, tk: HandleidingTeksten, voet: string): string {
  const g = tk.g;
  const uit: string[] = [];
  const kop = `${stap.nummer}. ${tk.t(`tstap.${stap.id}.kop`)}`;
  uit.push(tekst(MARGE, 22, kop, 7, 'font-weight="bold"'));
  const a = alinea(MARGE, 32, tk.t(`tstap.${stap.id}.uitleg`), 110, 3.4);
  uit.push(a.svg);
  let y = a.y + 4;
  if (stap.codes.length > 0 && stap.id !== "karton") {
    const delen = r.karton.filter((d) => stap.codes.includes(d.code));
    for (const d of delen) {
      uit.push(tekst(MARGE, y, `${d.code}  ${deelNaam(tk, r.template, d.code)}  ${d.aantal}×  ${g(d.lengte)} × ${g(d.breedte)}`, 2.8));
      y += 4.1;
    }
  }
  if (stap.meetNa) {
    uit.push(tekst(MARGE, y + 2, `⟲ ${tk.t("tstap.ladePassen.meetNa")}`, 3, `fill="${MEETNA}"`));
    y += 7;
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
