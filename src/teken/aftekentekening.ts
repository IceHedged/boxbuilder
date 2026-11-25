// Aftekentekening per vel (H6), als SVG op een A4-pagina liggend (297 × 210 mm).
// Alle maten vanaf de linker- en bovenrand van het vel (H5). Tekst minimaal: maten, namen van delen,
// één regel per detail (H6).
import type { Aftekening, Detail, Segment } from "../kern/aftekenen";
import { DETAIL_GRENS, INZET_VERGROTING } from "../kern/aftekenen";
import type { Lijn, Punt } from "../kern/uitslag";
import { STIJL } from "./uitslag";

export interface AftekenTeksten {
  titel: string;
  vanafLinks: string;
  vanafBoven: string;
  controleblok: string;
  details: string;
  recht: string;
  schuin: string;
  /** Legenda: [naam, soort] met soort snij | vouw | naDrogen | afval | papier */
  legenda: [string, "snij" | "vouw" | "naDrogen" | "afval" | "papier"][];
  /** Getal in de schrijfwijze van de taal. */
  getal: (n: number) => string;
  /** Naam van een deel bij een label, bijv. "kruis – buiten bak". */
  deelnaam: (label: string) => string;
}

const PAGINA = { b: 297, h: 210 };
const VLAK = { x: 24, y: 36, b: 176, h: 164 }; // tekenvlak van het vel
const KOLOM = { x: 208, y: 30, b: 80 }; // rechterkolom: controleblok en details
const LETTER = 2.3;
// A13: labels draaien als ze dichter dan 4 mm bij elkaar staan.
const LABEL_AFSTAND = 4;

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

function escape(tekst: string): string {
  return tekst.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

function tekst(x: number, y: number, inhoud: string, extra = ""): string {
  const grootte = extra.includes("font-size=") ? "" : ` font-size="${LETTER}"`;
  return `<text x="${n3(x)}" y="${n3(y)}" font-family="sans-serif"${grootte} ${extra}>${escape(inhoud)}</text>`;
}

/** Handtekening van een detail, om gelijke details één keer te tonen. */
function vorm(d: Detail): string {
  return d.segmenten
    .map((s) => `${n3(Math.abs(s.dx))}x${n3(Math.abs(s.dy))}`)
    .sort()
    .join("|");
}

export function tekenAftekening(a: Aftekening, t: AftekenTeksten, papierKleur: string): string {
  const s = Math.min(VLAK.b / a.vel.breedte, VLAK.h / a.vel.hoogte);
  const P = (p: Punt): Punt => ({ x: VLAK.x + p.x * s, y: VLAK.y + p.y * s });
  const pad = (punten: Punt[], sluit = true) =>
    punten.map((p, i) => `${i ? "L" : "M"}${n3(P(p).x)} ${n3(P(p).y)}`).join(" ") + (sluit ? " Z" : "");
  const lijnPad = (l: Lijn) => `M${n3(P(l.van).x)} ${n3(P(l.van).y)} L${n3(P(l.naar).x)} ${n3(P(l.naar).y)}`;
  const g = t.getal;
  const uit: string[] = [];

  uit.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${PAGINA.b}mm" height="${PAGINA.h}mm" viewBox="0 0 ${PAGINA.b} ${PAGINA.h}">`,
    `<title>${escape(t.titel)}</title>`,
    `<rect width="${PAGINA.b}" height="${PAGINA.h}" fill="white"/>`,
    tekst(10, 12, t.titel, 'font-size="4" font-weight="bold"'),
  );

  // H6: legenda bovenaan (lijnsoorten en papiersoort).
  let lx = 10;
  for (const [naam, soort] of t.legenda) {
    const y = 19;
    if (soort === "snij") uit.push(`<line x1="${lx}" y1="${y}" x2="${lx + 8}" y2="${y}" stroke="${STIJL.snij.kleur}" stroke-width="0.5"/>`);
    if (soort === "vouw") uit.push(`<line x1="${lx}" y1="${y}" x2="${lx + 8}" y2="${y}" stroke="${STIJL.vouw.kleur}" stroke-width="0.25" stroke-dasharray="${STIJL.vouw.streep}"/>`);
    if (soort === "naDrogen") uit.push(`<line x1="${lx}" y1="${y}" x2="${lx + 8}" y2="${y}" stroke="${STIJL.naDrogen.kleur}" stroke-width="0.35" stroke-dasharray="${STIJL.naDrogen.streep}"/>`);
    if (soort === "afval") uit.push(`<rect x="${lx}" y="${y - 2}" width="8" height="4" fill="${STIJL.afval.kleur}" fill-opacity="${STIJL.afval.dekking}"/>`);
    if (soort === "papier") uit.push(`<rect x="${lx}" y="${y - 2}" width="8" height="4" fill="${papierKleur}" fill-opacity="0.35" stroke="#999" stroke-width="0.1"/>`);
    uit.push(tekst(lx + 10, y + 0.8, naam));
    lx += 12 + naam.length * 1.25;
  }

  // Raster: lichte hulplijnen vanaf de linialen (H5: eerst hulplijnen, dan snijlijnen vanaf het raster).
  const x1 = P({ x: a.vel.breedte, y: 0 }).x;
  const y1 = P({ x: 0, y: a.vel.hoogte }).y;
  for (const x of a.xLiniaal) uit.push(`<line x1="${n3(P({ x, y: 0 }).x)}" y1="${VLAK.y}" x2="${n3(P({ x, y: 0 }).x)}" y2="${n3(y1)}" stroke="#c9d3e0" stroke-width="0.08"/>`);
  for (const y of a.yLiniaal) uit.push(`<line x1="${VLAK.x}" y1="${n3(P({ x: 0, y }).y)}" x2="${n3(x1)}" y2="${n3(P({ x: 0, y }).y)}" stroke="#c9d3e0" stroke-width="0.08"/>`);

  // H6: afval rood vlak met lage dekking; delen in de kleur van het papier.
  uit.push(`<rect x="${VLAK.x}" y="${VLAK.y}" width="${n3(a.vel.breedte * s)}" height="${n3(a.vel.hoogte * s)}" fill="${STIJL.afval.kleur}" fill-opacity="${STIJL.afval.dekking}"/>`);
  for (const d of a.delen) {
    uit.push(`<path d="${pad(d.contour)}" fill="white"/>`);
    uit.push(`<path d="${pad(d.contour)}" fill="${papierKleur}" fill-opacity="0.35"/>`);
  }
  for (const d of a.delen) {
    for (const l of d.vouwlijnen) uit.push(`<path d="${lijnPad(l)}" fill="none" stroke="${STIJL.vouw.kleur}" stroke-width="0.25" stroke-dasharray="${STIJL.vouw.streep}"/>`);
    for (const l of d.naDrogenSnijden) uit.push(`<path d="${lijnPad(l)}" fill="none" stroke="${STIJL.naDrogen.kleur}" stroke-width="0.35" stroke-dasharray="${STIJL.naDrogen.streep}"/>`);
    uit.push(`<path d="${pad(d.contour)}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="0.5" stroke-linejoin="miter"/>`);
  }

  // H6: velranden dik, met "vanaf linkerrand" en "vanaf bovenrand".
  uit.push(`<rect x="${VLAK.x}" y="${VLAK.y}" width="${n3(a.vel.breedte * s)}" height="${n3(a.vel.hoogte * s)}" fill="none" stroke="#111" stroke-width="0.9"/>`);
  uit.push(tekst(VLAK.x, VLAK.y - 11.5, `${t.vanafLinks} →`, 'font-weight="bold"'));
  uit.push(tekst(VLAK.x - 13, VLAK.y + 1, `${t.vanafBoven} ↓`, `font-weight="bold" transform="rotate(-90 ${VLAK.x - 13} ${VLAK.y + 1})" text-anchor="end"`));

  // H6: liniaal boven (x) en links (y), alleen de coördinaten die getekend moeten worden.
  let vorige = -Infinity;
  for (const x of a.xLiniaal) {
    const px = P({ x, y: 0 }).x;
    uit.push(`<line x1="${n3(px)}" y1="${VLAK.y - 2}" x2="${n3(px)}" y2="${VLAK.y}" stroke="#111" stroke-width="0.2"/>`);
    if (px - vorige < LABEL_AFSTAND) {
      uit.push(tekst(px + 0.8, VLAK.y - 2.5, g(x), `transform="rotate(-90 ${n3(px + 0.8)} ${VLAK.y - 2.5})"`));
    } else {
      uit.push(tekst(px, VLAK.y - 3, g(x), 'text-anchor="middle"'));
    }
    vorige = px;
  }
  vorige = -Infinity;
  for (const y of a.yLiniaal) {
    const py = P({ x: 0, y }).y;
    uit.push(`<line x1="${VLAK.x - 2}" y1="${n3(py)}" x2="${VLAK.x}" y2="${n3(py)}" stroke="#111" stroke-width="0.2"/>`);
    if (py - vorige < LABEL_AFSTAND) {
      uit.push(tekst(VLAK.x - 2.5, py - 0.3, g(y), `text-anchor="start" transform="rotate(-90 ${VLAK.x - 2.5} ${n3(py - 0.3)})"`));
    } else {
      uit.push(tekst(VLAK.x - 2.5, py + 0.8, g(y), 'text-anchor="end"'));
    }
    vorige = py;
  }

  // H6: lengte van elk snijsegment vet bij het segment.
  const segmentLabel = (sg: Segment) => {
    const m = P({ x: (sg.van.x + sg.naar.x) / 2, y: (sg.van.y + sg.naar.y) / 2 });
    // buitenkant van een snijlijn met de klok mee (y naar beneden): links van de looprichting
    const nx = sg.dy / sg.lengte;
    const ny = -sg.dx / sg.lengte;
    const label = sg.schuin ? `${g(Math.abs(sg.dx))} × ${g(Math.abs(sg.dy))}` : g(sg.lengte);
    return tekst(m.x + nx * 2.2, m.y + ny * 2.2 + 0.8, label, 'font-weight="bold" text-anchor="middle" fill="#1d4e89"');
  };
  for (const d of a.delen) {
    for (const sg of d.segmenten) if (!sg.opRand && sg.lengte >= DETAIL_GRENS) uit.push(segmentLabel(sg));
    const xs = d.contour.map((p) => p.x);
    const ys = d.contour.map((p) => p.y);
    const midden = P({ x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 });
    uit.push(tekst(midden.x, midden.y, d.label, 'font-size="4" font-weight="bold" text-anchor="middle"'));
    // verwijzing naar de details
    for (const det of d.details) {
      const p = P(det.midden);
      uit.push(`<circle cx="${n3(p.x)}" cy="${n3(p.y)}" r="1.6" fill="white" stroke="#b0601a" stroke-width="0.25"/>`);
      uit.push(tekst(p.x, p.y + 0.6, String(det.nummer), 'font-size="1.8" text-anchor="middle" fill="#b0601a"'));
    }
  }

  // H5, H6: controleblok met totaalmaten (nameten vóór het snijden).
  let ky = KOLOM.y;
  uit.push(tekst(KOLOM.x, ky, t.controleblok, 'font-weight="bold" font-size="3"'));
  ky += 5;
  for (const c of a.controle) {
    uit.push(tekst(KOLOM.x, ky, c.label, 'font-weight="bold"'));
    uit.push(tekst(KOLOM.x + 9, ky, `${g(c.breedte)} × ${g(c.hoogte)}`));
    uit.push(tekst(KOLOM.x + 40, ky, `x ${g(c.x)} · y ${g(c.y)}`, 'fill="#666"'));
    ky += 3.4;
    uit.push(tekst(KOLOM.x + 9, ky, t.deelnaam(c.label), 'fill="#666" font-size="2"'));
    ky += 4;
  }

  // H6: details kleiner dan 5 mm in een inzet, 7–8× vergroot, met "recht" en "a × b schuin".
  const alle = a.delen.flatMap((d) => d.details);
  if (alle.length > 0) {
    ky += 3;
    uit.push(tekst(KOLOM.x, ky, t.details, 'font-weight="bold" font-size="3"'));
    ky += 3;
    const groepen = new Map<string, Detail[]>();
    for (const det of alle) groepen.set(vorm(det), [...(groepen.get(vorm(det)) ?? []), det]);
    const kaders = [...groepen.values()];
    const kb = 37;
    const kh = 30;
    let kolom = 0;
    let verborgen = 0;
    for (const groep of kaders) {
      const det = groep[0]!;
      const bx = KOLOM.x + kolom * (kb + 3);
      if (ky + kh > PAGINA.h - 6) {
        verborgen += groep.length;
        continue;
      }
      const xs = det.punten.map((p) => p.x);
      const ys = det.punten.map((p) => p.y);
      const bb = { x: Math.min(...xs), y: Math.min(...ys), b: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
      const v = Math.min(INZET_VERGROTING, (kb - 10) / Math.max(bb.b, 0.1), (kh - 12) / Math.max(bb.h, 0.1));
      const Q = (p: Punt): Punt => ({ x: bx + kb / 2 + (p.x - bb.x - bb.b / 2) * v, y: ky + 3 + (kh - 10) / 2 + (p.y - bb.y - bb.h / 2) * v });
      uit.push(`<rect x="${n3(bx)}" y="${n3(ky)}" width="${kb}" height="${kh}" fill="white" stroke="#b0601a" stroke-width="0.25"/>`);
      uit.push(`<path d="${det.punten.map((p, i) => `${i ? "L" : "M"}${n3(Q(p).x)} ${n3(Q(p).y)}`).join(" ")}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="0.5"/>`);
      for (const [i, sg] of det.segmenten.entries()) {
        const m = Q({ x: (sg.van.x + sg.naar.x) / 2, y: (sg.van.y + sg.naar.y) / 2 });
        const af = 2.4 + (i % 2) * 2.6; // om en om verder weg, zodat korte segmenten leesbaar blijven
        const label = sg.schuin
          ? `${g(Math.abs(sg.dx))} × ${g(Math.abs(sg.dy))} ${t.schuin}`
          : `${t.recht} ${g(sg.lengte)}`;
        uit.push(tekst(m.x + (sg.dy / sg.lengte) * af, m.y - (sg.dx / sg.lengte) * af + 0.7, label, 'font-size="1.9" text-anchor="middle"'));
      }
      // één regel per detail: nummers en aantal
      uit.push(tekst(bx + 1.5, ky + kh - 2, `${groep.map((x) => x.nummer).join(", ")} (${groep.length}×, ${INZET_VERGROTING}×)`, 'font-size="1.9" fill="#b0601a"'));
      kolom++;
      if (kolom === 2) {
        kolom = 0;
        ky += kh + 3;
      }
    }
    if (verborgen > 0) uit.push(tekst(KOLOM.x, PAGINA.h - 4, `+ ${verborgen}`, 'fill="#b0601a"'));
  }

  uit.push(`</svg>`);
  return uit.join("\n") + "\n";
}
