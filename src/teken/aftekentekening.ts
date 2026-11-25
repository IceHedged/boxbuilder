// Aftekentekening per vel (H6), als SVG op een A4-pagina liggend (297 × 210 mm).
// Alle maten vanaf de linker- en bovenrand van het vel (H5). Tekst minimaal: maten, namen van delen,
// één regel per detail (H6). Alle maten blijven leesbaar: labels overlappen niet; staat een label niet
// direct naast zijn lijn, dan wijst een verwijslijn naar de juiste lijn.
import type { Aftekening, Detail, Segment } from "../kern/aftekenen";
import { DETAIL_GRENS, INZET_VERGROTING } from "../kern/aftekenen";
import type { Lijn, Punt } from "../kern/uitslag";
import { nieuwePlaatser, plaatsBijLijn, spreid, tekstKader, type GeplaatstLabel, type Kader } from "./labels";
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
const VLAK = { x: 28, y: 42, b: 172, h: 160 }; // tekenvlak van het vel
const KOLOM = { x: 208, y: 30, b: 80 }; // rechterkolom: controleblok en details
const LETTER = 2.3;
const MAAT = 2.2; // lettergrootte maatlabels
const TUSSEN = 0.5; // minimale ruimte tussen liniaallabels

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

/** Een label in de tekening, met de lijn waar het bij hoort (voor de tests: wijst het naar de juiste lijn?). */
export interface Maatlabel extends GeplaatstLabel {
  soort: "segment" | "liniaal-x" | "liniaal-y" | "inzet";
  staand: boolean;
  vet: boolean;
  grootte: number;
  kleur: string;
  /** De lijn (paginacoördinaten) waar dit label de maat van geeft; bij een liniaal de maatstreep. */
  lijn: [Punt, Punt];
}

export interface Opmaak {
  schaal: number;
  /** Tekenvlak van het vel op de pagina. */
  vlak: Kader;
  labels: Maatlabel[];
  /** Overige tekst die niet mag overlappen met maatlabels (namen van delen, detailnummers). */
  vast: Kader[];
}

/** Tekenvlak van het vel; schuift op als de linialen meer kolommen of rijen nodig hebben. */
function maakVlak(kolommen: number, kolomB: number, rijen: number, rijH: number): Kader {
  const x = VLAK.x + (kolommen - 1) * kolomB;
  const y = VLAK.y + (rijen - 1) * rijH;
  return { x, y, b: VLAK.x + VLAK.b - x, h: VLAK.y + VLAK.h - y };
}

// Liniaalopmaak: één kolom/rij die over de hele pagina mag uitlopen (verwijslijnen kruisen elkaar dan
// nooit), eerst met de gewone letter, dan iets kleiner; pas bij heel veel maten meer kolommen/rijen.
const LINIAAL_OPTIES = [
  { n: 1, f: MAAT },
  { n: 1, f: 1.9 },
  { n: 1, f: 1.7 },
  { n: 2, f: 1.9 },
  { n: 3, f: 1.9 },
] as const;
// Ruimte op de pagina voor de liniaalmaten: boven tot vóór de rechterkolom, links tot onder aan de pagina.
const X_LINIAAL_MAX = KOLOM.x - 4;
const Y_LINIAAL_MAX = PAGINA.h - 4;

function liniaalPast(aantal: number, optie: { n: number; f: number }, beschikbaar: number): boolean {
  const perKolom = Math.ceil(aantal / optie.n);
  return perKolom * optie.f * 1.05 + Math.max(0, perKolom - 1) * TUSSEN <= beschikbaar;
}

/** Rekent de plaats van alle maatlabels uit (paginacoördinaten). Zuiver, voor tekenen en tests. */
export function opmaakAftekening(a: Aftekening, t: Pick<AftekenTeksten, "getal" | "recht" | "schuin">): Opmaak {
  const g = t.getal;
  const tekstX = a.xLiniaal.map((x) => g(x));
  const tekstY = a.yLiniaal.map((y) => g(y));
  const langste = (lijst: string[], f: number) => Math.max(0, ...lijst.map((x) => tekstKader(0, 0, x, f).b));

  // Kies per liniaal de eerste opmaak die past; het tekenvlak schuift mee (hooguit een paar keer rekenen).
  let ix = 0;
  let iy = 0;
  let vlak = maakVlak(1, 0, 1, 0);
  let s = 1;
  for (let poging = 0; poging < 12; poging++) {
    const ox = LINIAAL_OPTIES[ix]!;
    const oy = LINIAAL_OPTIES[iy]!;
    vlak = maakVlak(oy.n, langste(tekstY, oy.f) + 2.5, ox.n, langste(tekstX, ox.f) + 2.5);
    s = Math.min(vlak.b / a.vel.breedte, vlak.h / a.vel.hoogte);
    const xPast = liniaalPast(tekstX.length, ox, X_LINIAAL_MAX - (vlak.x - 2));
    const yPast = liniaalPast(tekstY.length, oy, Y_LINIAAL_MAX - (vlak.y - 2));
    if (xPast && yPast) break;
    if (!xPast && ix < LINIAAL_OPTIES.length - 1) ix++;
    else if (!yPast && iy < LINIAAL_OPTIES.length - 1) iy++;
    else break;
  }
  const ox = LINIAAL_OPTIES[ix]!;
  const oy = LINIAAL_OPTIES[iy]!;
  const P = (p: Punt): Punt => ({ x: vlak.x + p.x * s, y: vlak.y + p.y * s });
  const labels: Maatlabel[] = [];
  const velB = a.vel.breedte * s;
  const velH = a.vel.hoogte * s;

  // --- linialen: spreiden zonder overlap, met verwijslijn naar de maatstreep ---
  // H6: liniaal boven (x); staande labels (A13: labels draaien). Buren om en om in een andere rij.
  {
    const rijH = langste(tekstX, ox.f) + 2.5;
    const midden = a.xLiniaal.map((x) => P({ x, y: 0 }).x);
    for (let rij = 0; rij < ox.n; rij++) {
      const leden = midden.map((_, i) => i).filter((i) => i % ox.n === rij);
      const plek = spreid(leden.map((i) => midden[i]!), leden.map(() => ox.f * 1.05), TUSSEN, vlak.x - 2, X_LINIAAL_MAX);
      leden.forEach((i, j) => {
        const k = tekstKader(plek[j]!, 0, tekstX[i]!, ox.f, false, true);
        const onder = vlak.y - 7 - rij * rijH;
        const kader = { ...k, y: onder - k.h };
        const anker = { x: midden[i]!, y: vlak.y - 2 };
        labels.push({
          soort: "liniaal-x",
          tekst: tekstX[i]!,
          kader,
          anker,
          leider: { van: anker, naar: { x: plek[j]!, y: onder + 0.5 } },
          staand: true,
          vet: false,
          grootte: ox.f,
          kleur: "#111",
          lijn: [anker, { x: midden[i]!, y: vlak.y }],
        });
      });
    }
  }
  // H6: liniaal links (y); liggende labels. Buren om en om in een andere kolom.
  {
    const kolomB = langste(tekstY, oy.f) + 2.5;
    const midden = a.yLiniaal.map((y) => P({ x: 0, y }).y);
    for (let kolom = 0; kolom < oy.n; kolom++) {
      const leden = midden.map((_, i) => i).filter((i) => i % oy.n === kolom);
      const plek = spreid(leden.map((i) => midden[i]!), leden.map(() => oy.f * 1.05), TUSSEN, vlak.y - 2, Y_LINIAAL_MAX);
      leden.forEach((i, j) => {
        const k = tekstKader(0, plek[j]!, tekstY[i]!, oy.f);
        const rechts = vlak.x - 7 - kolom * kolomB;
        const kader = { ...k, x: rechts - k.b };
        const anker = { x: vlak.x - 2, y: midden[i]! };
        labels.push({
          soort: "liniaal-y",
          tekst: tekstY[i]!,
          kader,
          anker,
          leider: { van: anker, naar: { x: rechts + 0.5, y: plek[j]! } },
          staand: false,
          vet: false,
          grootte: oy.f,
          kleur: "#111",
          lijn: [anker, { x: vlak.x, y: midden[i]! }],
        });
      });
    }
  }

  // --- maten bij de snijlijnen: vrije plek naast de lijn, anders met verwijslijn ---
  const snijlijnen: [Punt, Punt][] = a.delen.flatMap((d) => d.segmenten.map((sg) => [P(sg.van), P(sg.naar)] as [Punt, Punt]));
  // binnen het vel en een strook rechts en onder; links en boven liggen de linialen
  const pl = nieuwePlaatser({ x: vlak.x, y: vlak.y, b: velB + 4, h: velH + 4 }, snijlijnen);
  for (const l of labels) if (l.leider) pl.leiders.push([l.leider.van, l.leider.naar]);
  const vast: Kader[] = [];
  for (const d of a.delen) {
    const xs = d.contour.map((p) => p.x);
    const ys = d.contour.map((p) => p.y);
    const m = P({ x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 });
    vast.push(tekstKader(m.x, m.y, d.label, 4, true));
    for (const det of d.details) {
      const p = P(det.midden);
      vast.push({ x: p.x - 1.7, y: p.y - 1.7, b: 3.4, h: 3.4 });
    }
  }
  pl.vast.push(...vast);
  const segmentTekst = (sg: Segment) => (sg.schuin ? `${g(Math.abs(sg.dx))} × ${g(Math.abs(sg.dy))}` : g(sg.lengte));
  // korte lijnen eerst: die hebben de minste ruimte
  const teLabelen = a.delen
    .flatMap((d) => d.segmenten)
    .filter((sg) => !sg.opRand && sg.lengte >= DETAIL_GRENS)
    .sort((p, q) => p.lengte - q.lengte);
  for (const sg of teLabelen) {
    const van = P(sg.van);
    const naar = P(sg.naar);
    // buitenkant van een snijlijn met de klok mee (y naar beneden): links van de looprichting
    const normaal = { x: sg.dy / sg.lengte, y: -sg.dx / sg.lengte };
    const l = plaatsBijLijn(pl, van, naar, segmentTekst(sg), MAAT, true, normaal);
    labels.push({ ...l, soort: "segment", staand: false, vet: true, grootte: MAAT, kleur: STIJL.snij.kleur, lijn: [van, naar] });
  }

  return { schaal: s, vlak, labels, vast };
}

function labelSvg(l: Maatlabel): string {
  const cx = l.kader.x + l.kader.b / 2;
  const cy = l.kader.y + l.kader.h / 2;
  const draai = l.staand ? ` transform="rotate(-90 ${n3(cx)} ${n3(cy)})"` : "";
  return tekst(
    cx,
    cy,
    l.tekst,
    `font-size="${l.grootte}"${l.vet ? ' font-weight="bold"' : ""} fill="${l.kleur}" text-anchor="middle" dominant-baseline="central"${draai}`,
  );
}

function leiderSvg(l: Maatlabel): string {
  if (!l.leider) return "";
  const { van, naar } = l.leider;
  if (Math.hypot(naar.x - van.x, naar.y - van.y) < 0.2) return "";
  const kleur = l.soort === "segment" || l.soort === "inzet" ? STIJL.snij.kleur : "#777";
  const stip = l.soort === "segment" || l.soort === "inzet" ? `<circle cx="${n3(van.x)}" cy="${n3(van.y)}" r="0.35" fill="${kleur}"/>` : "";
  return `<line x1="${n3(van.x)}" y1="${n3(van.y)}" x2="${n3(naar.x)}" y2="${n3(naar.y)}" stroke="${kleur}" stroke-width="0.12"/>${stip}`;
}

export function tekenAftekening(a: Aftekening, t: AftekenTeksten, papierKleur: string): string {
  const opmaak = opmaakAftekening(a, t);
  const s = opmaak.schaal;
  const VLAK = opmaak.vlak;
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
  uit.push(tekst(VLAK.x, 25, `${t.vanafLinks} →`, 'font-weight="bold"'));
  uit.push(tekst(7, VLAK.y, `${t.vanafBoven} ↓`, `font-weight="bold" transform="rotate(-90 7 ${n3(VLAK.y)})" text-anchor="end"`));

  // maatstrepen van de linialen
  for (const x of a.xLiniaal) {
    const px = P({ x, y: 0 }).x;
    uit.push(`<line x1="${n3(px)}" y1="${VLAK.y - 2}" x2="${n3(px)}" y2="${VLAK.y}" stroke="#111" stroke-width="0.2"/>`);
  }
  for (const y of a.yLiniaal) {
    const py = P({ x: 0, y }).y;
    uit.push(`<line x1="${VLAK.x - 2}" y1="${n3(py)}" x2="${VLAK.x}" y2="${n3(py)}" stroke="#111" stroke-width="0.2"/>`);
  }

  // namen van delen en verwijzingen naar de details
  for (const d of a.delen) {
    const xs = d.contour.map((p) => p.x);
    const ys = d.contour.map((p) => p.y);
    const midden = P({ x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 });
    uit.push(tekst(midden.x, midden.y, d.label, 'font-size="4" font-weight="bold" text-anchor="middle" dominant-baseline="central"'));
    for (const det of d.details) {
      const p = P(det.midden);
      uit.push(`<circle cx="${n3(p.x)}" cy="${n3(p.y)}" r="1.6" fill="white" stroke="#b0601a" stroke-width="0.25"/>`);
      uit.push(tekst(p.x, p.y, String(det.nummer), 'font-size="1.8" text-anchor="middle" dominant-baseline="central" fill="#b0601a"'));
    }
  }

  // H6: alle maten (linialen en snijlijnen), met verwijslijnen waar nodig.
  for (const l of opmaak.labels) uit.push(leiderSvg(l));
  for (const l of opmaak.labels) {
    // witte achtergrond, zodat een maat over het raster leesbaar blijft
    uit.push(`<rect x="${n3(l.kader.x)}" y="${n3(l.kader.y)}" width="${n3(l.kader.b)}" height="${n3(l.kader.h)}" fill="white" fill-opacity="0.85"/>`);
    uit.push(labelSvg(l));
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
    const kb = 37;
    const kh = 32;
    let kolom = 0;
    let verborgen = 0;
    for (const groep of groepen.values()) {
      if (ky + kh > PAGINA.h - 6) {
        verborgen += groep.length;
        continue;
      }
      const bx = KOLOM.x + kolom * (kb + 3);
      uit.push(...tekenInzet(groep, { x: bx, y: ky, b: kb, h: kh }, t));
      kolom++;
      if (kolom === 2) {
        kolom = 0;
        ky += kh + 3;
      }
    }
    if (verborgen > 0) uit.push(tekst(KOLOM.x, PAGINA.h - 4, `+ ${verborgen}`, 'fill="#b0601a"'));
  }

  uit.push(`</svg>`);
  return uit.filter(Boolean).join("\n") + "\n";
}

/** Labels van een inzet (paginacoördinaten); los te testen. */
export function opmaakInzet(det: Detail, kader: Kader, t: Pick<AftekenTeksten, "getal" | "recht" | "schuin">) {
  const g = t.getal;
  const xs = det.punten.map((p) => p.x);
  const ys = det.punten.map((p) => p.y);
  const bb = { x: Math.min(...xs), y: Math.min(...ys), b: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  // H6: 7–8× vergroot; kleiner als het detail anders niet in de inzet past (met ruimte voor de labels)
  const v = Math.min(INZET_VERGROTING, (kader.b - 16) / Math.max(bb.b, 0.1), (kader.h - 16) / Math.max(bb.h, 0.1));
  const Q = (p: Punt): Punt => ({
    x: kader.x + kader.b / 2 + (p.x - bb.x - bb.b / 2) * v,
    y: kader.y + (kader.h - 4) / 2 + (p.y - bb.y - bb.h / 2) * v,
  });
  const lijnen: [Punt, Punt][] = det.segmenten.map((sg) => [Q(sg.van), Q(sg.naar)]);
  const pl = nieuwePlaatser({ x: kader.x + 0.5, y: kader.y + 0.5, b: kader.b - 1, h: kader.h - 4.5 }, lijnen, 0.3);
  const labels: Maatlabel[] = det.segmenten.map((sg, i) => {
    const tekstInzet = sg.schuin ? `${g(Math.abs(sg.dx))} × ${g(Math.abs(sg.dy))} ${t.schuin}` : `${t.recht} ${g(sg.lengte)}`;
    const normaal = { x: sg.dy / sg.lengte, y: -sg.dx / sg.lengte };
    const l = plaatsBijLijn(pl, lijnen[i]![0], lijnen[i]![1], tekstInzet, 1.9, false, normaal);
    return { ...l, soort: "inzet" as const, staand: false, vet: false, grootte: 1.9, kleur: "#222", lijn: lijnen[i]! };
  });
  return { labels, Q, v };
}

function tekenInzet(groep: Detail[], k: Kader, t: AftekenTeksten): string[] {
  const det = groep[0]!;
  const { labels, Q } = opmaakInzet(det, k, t);
  const uit = [
    `<rect x="${n3(k.x)}" y="${n3(k.y)}" width="${k.b}" height="${k.h}" fill="white" stroke="#b0601a" stroke-width="0.25"/>`,
    `<path d="${det.punten.map((p, i) => `${i ? "L" : "M"}${n3(Q(p).x)} ${n3(Q(p).y)}`).join(" ")}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="0.5"/>`,
  ];
  for (const l of labels) uit.push(leiderSvg(l));
  for (const l of labels) uit.push(labelSvg(l));
  // één regel per detail: nummers en aantal
  uit.push(tekst(k.x + 1.5, k.y + k.h - 1.5, `${groep.map((x) => x.nummer).join(", ")} (${groep.length}×, ${INZET_VERGROTING}×)`, 'font-size="1.9" fill="#b0601a"'));
  return uit;
}
