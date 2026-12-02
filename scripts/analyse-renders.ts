// Analyse 0.8.1, stap 2: de renders van elk geval van de matrix. Het script gebruikt dezelfde functies als de export
// in de app (src/boxbuilder/ui/App.svelte r. 291–297: berekenTemplate → maakHandleidingVan → maakPdf). Het tekent
// zelf niets: elk beeld is een uitsnede van de pagina die de app maakt (de tekst van de pagina-SVG van kader tot kader).
// Per geval: de PDF, het beeldmodel (JSON) per beeld, een SVG per beeld en een index (voor scripts/analyse-png.cjs).
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { verdeling } from "../src/boxbuilder/kern/instructie/camera";
import type { Beeld, Beeldmodel, StapBeelden } from "../src/boxbuilder/kern/instructie/handeling";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan, teksten } from "../src/boxbuilder/pdf/handleiding";
import { maakHandleiding08, paginas08 } from "../src/boxbuilder/pdf/handleiding08";
import { maakPdf, type LetterLader } from "../src/boxbuilder/pdf/pdf";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { tekenInstelling, zinTekst } from "../src/boxbuilder/teken/stapblad";
import type { Geval } from "./analyse-matrix";

// ANALYSE_MAP: een andere map (plan 0.8.1: de renders na een fase), zodat de renders van de analyse blijven staan
export const MAP = process.env.ANALYSE_MAP ?? "docs/0.8.1/analyse";

/** Het kader van een beeld op de stappagina (teken/stapblad.ts, `stapbladen`): zo herkent het script elk beeld. */
const KADER = /<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="none" stroke="#c9c6bf" stroke-width="0.25" rx="1"\/>/g;

export interface BeeldIndex {
  /** "7a" */
  id: string;
  stap: number;
  stapId: string;
  kop: string;
  onderdeel?: string;
  soort: string;
  zin: string;
  /** Pagina in de PDF (1 = voorblad). */
  pagina: number;
  kader: { x: number; y: number; b: number; h: number };
  /** Rekentijd van beeldSvg voor dit beeld (ms). */
  ms: number;
  schaal?: number;
  vanAchter?: boolean;
}

export interface GevalIndex {
  id: string;
  template: string;
  kaart: string;
  opties: string;
  maten: string;
  /** De export van de app stopt met deze fout (N45); de beelden komen dan uit maakHandleiding08. */
  exportFout?: string;
  fouten: string[];
  meldingen: string[];
  paginas: number;
  stappaginas: number;
  stappen: number;
  beelden: number;
  pdfBytes: number;
  msModel: number;
  msPaginas: number;
  msPdf: number;
  titels: string[];
  lijst: BeeldIndex[];
}

const n2 = (n: number) => Math.round(n * 100) / 100;
const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === "number" ? Math.round(v * 100) / 100 + 0 : v));

/** De blokken zoals pdf/handleiding.ts ze aan de stappagina's geeft (VB1: uitzonderingen en vrije delen). */
function metOnderdelen(o: Ontwerp, r: TemplateResultaat): TemplateResultaat {
  return o.onderdelen ? { ...r, blokken: pasOnderdelenToe(r.blokken, o.onderdelen) } : r;
}

/** Eén beeld als eigen SVG: de tekst van de pagina van dit kader tot het volgende, met een viewBox om het kader en de zin. */
function uitsnede(svg: string, kaders: { x: number; y: number; b: number; h: number; van: number }[], i: number): string {
  const k = kaders[i]!;
  const tot = i + 1 < kaders.length ? kaders[i + 1]!.van : svg.lastIndexOf("</svg>");
  // de zin staat onder het kader (2 regels van 3,2 mm); niet verder dan de volgende rij
  const lager = kaders.filter((x) => x.y > k.y + k.h).map((x) => x.y);
  const onder = Math.min(k.y + k.h + 11, ...(lager.length ? [Math.min(...lager) - 0.5] : []));
  const vb = { x: k.x - 1, y: k.y - 1, b: k.b + 2, h: onder - k.y + 1 };
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${n2(vb.b)}mm" height="${n2(vb.h)}mm" viewBox="${n2(vb.x)} ${n2(vb.y)} ${n2(vb.b)} ${n2(vb.h)}">`,
    `<rect x="${n2(vb.x)}" y="${n2(vb.y)}" width="${n2(vb.b)}" height="${n2(vb.h)}" fill="white"/>`,
    svg.slice(k.van, tot),
    `</svg>`,
  ].join("\n");
}

function kadersVan(svg: string): { x: number; y: number; b: number; h: number; van: number }[] {
  return [...svg.matchAll(KADER)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), b: Number(m[3]), h: Number(m[4]), van: m.index }));
}

/**
 * De renders van één geval. `letters` = de lettertypen voor de PDF (in de app: laadLetters; in node: van schijf).
 * Gooit als het aantal kaders op een pagina niet gelijk is aan het aantal beelden van de stap (dan klopt de
 * koppeling beeld ↔ uitsnede niet).
 */
export async function renderGeval(g: Geval, letters: LetterLader, opties: { pdf?: boolean } = {}): Promise<GevalIndex> {
  const tk = teksten("nl");
  const o = g.maak();
  const r = berekenTemplate(o);
  const r08 = metOnderdelen(o, r);

  // het beeldmodel (dezelfde aanroep als pdf/handleiding.ts r. 252)
  let t0 = performance.now();
  const nieuw = paginas08(o, r08, "nl");
  const msModel = performance.now() - t0;
  const model: Beeldmodel = nieuw.model;

  // de pagina's zoals de app ze maakt (App.svelte r. 296)
  t0 = performance.now();
  let paginas: { titel: string; svg: string; formaat?: "staand" | "liggend" }[];
  let eersteStap: number;
  let exportFout: string | undefined;
  try {
    paginas = maakHandleidingVan(o, r, "nl").paginas;
    // voorblad, snijoverzicht, legenda, dan de stappagina's
    eersteStap = 3;
  } catch (e) {
    exportFout = (e as Error).message;
    // N45: de app maakt geen PDF. Voor de analyse: de legenda en de stappagina's zonder de harde stop.
    paginas = maakHandleiding08(o, r08, "nl").paginas;
    eersteStap = 1;
  }
  const msPaginas = performance.now() - t0;

  for (const m of ["pdf", `svg/${g.id}`, `beeldmodel/${g.id}`]) mkdirSync(`${MAP}/${m}`, { recursive: true });
  rmSync(`${MAP}/svg/${g.id}`, { recursive: true, force: true });
  rmSync(`${MAP}/beeldmodel/${g.id}`, { recursive: true, force: true });
  mkdirSync(`${MAP}/svg/${g.id}`, { recursive: true });
  mkdirSync(`${MAP}/beeldmodel/${g.id}`, { recursive: true });

  const lijst: BeeldIndex[] = [];
  let p = eersteStap;
  for (const s of model.stappen as StapBeelden[]) {
    let begin = 0;
    for (const aantal of verdeling(s.beelden.length)) {
      const blad = paginas[p];
      if (!blad) throw new Error(`${g.id}: pagina ${p + 1} ontbreekt (stap ${s.nummer})`);
      const kaders = kadersVan(blad.svg);
      const hier: Beeld[] = s.beelden.slice(begin, begin + aantal);
      if (kaders.length !== hier.length) throw new Error(`${g.id}: pagina ${p + 1} (stap ${s.nummer}) heeft ${kaders.length} kaders voor ${hier.length} beelden`);
      hier.forEach((b, i) => {
        const k = kaders[i]!;
        const kader = { x: k.x, y: k.y, b: k.b, h: k.h };
        // rekentijd per beeld: dezelfde tekenfunctie, hetzelfde kader
        const t1 = performance.now();
        beeldSvg(b, tekenInstelling(model, tk, kader));
        const ms = performance.now() - t1;
        const zin = b.vanAchter ? tk.t("beeld.zelfdeAchter") : zinTekst(tk, b.zin);
        const kop = zinTekst(tk, s.kop);
        const onderdeel = s.onderdeel ? zinTekst(tk, s.onderdeel) : undefined;
        writeFileSync(`${MAP}/svg/${g.id}/${b.id}.svg`, uitsnede(blad.svg, kaders, i));
        writeFileSync(`${MAP}/beeldmodel/${g.id}/${b.id}.json`, json({ geval: g.id, stap: { nummer: s.nummer, id: s.id, kop, ...(onderdeel ? { onderdeel } : {}) }, zinTekst: zin, actiekleur: model.actiekleur, lijmkleur: model.lijmkleur, beeld: b }) + "\n");
        lijst.push({ id: b.id, stap: s.nummer, stapId: s.id, kop, ...(onderdeel ? { onderdeel } : {}), soort: b.soort, zin, pagina: p + 1, kader, ms: n2(ms), ...(b.schaal ? { schaal: b.schaal } : {}), ...(b.vanAchter ? { vanAchter: true } : {}) });
      });
      begin += aantal;
      p++;
    }
  }

  // de PDF (App.svelte r. 297)
  let pdfBytes = 0;
  let msPdf = 0;
  if (opties.pdf !== false) {
    t0 = performance.now();
    const pdf = await maakPdf(paginas, o.naam, letters);
    msPdf = performance.now() - t0;
    pdfBytes = pdf.length;
    writeFileSync(`${MAP}/pdf/${g.id}.pdf`, pdf);
  }

  const index: GevalIndex = {
    id: g.id,
    template: g.template,
    kaart: g.kaart,
    opties: g.opties,
    maten: g.maten,
    ...(exportFout ? { exportFout } : {}),
    fouten: nieuw.fouten,
    meldingen: r.meldingen.map((m) => m.code),
    paginas: paginas.length,
    stappaginas: p - eersteStap,
    stappen: model.stappen.length,
    beelden: lijst.length,
    pdfBytes,
    msModel: Math.round(msModel),
    msPaginas: Math.round(msPaginas),
    msPdf: Math.round(msPdf),
    titels: paginas.map((x) => x.titel),
    lijst,
  };
  mkdirSync(`${MAP}/index`, { recursive: true });
  writeFileSync(`${MAP}/index/${g.id}.json`, JSON.stringify(index, null, 1) + "\n");
  return index;
}

/** matrix.md: de tabel van alle gevallen (id, template, opties, maten, reden). */
export function matrixMd(gevallen: Geval[]): string {
  const uit = [
    "# Analyse 0.8.1 – testmatrix",
    "",
    "Elk geval is een ontwerp. Het script `scripts/analyse-matrix.ts` maakt het ontwerp met de functies van de app.",
    "Een optie staat in de matrix als zij de constructie verandert (delen, stappen, recepten). Een optie die alleen een",
    "maat of een kleur verandert, staat er niet in. Elke template heeft ook één klein en één groot geval.",
    "",
    `Aantal gevallen: ${gevallen.length}.`,
    "",
    "| id | template | kaart | opties | maten | reden |",
    "| --- | --- | --- | --- | --- | --- |",
    ...gevallen.map((g) => `| \`${g.id}\` | ${g.template} | ${g.kaart} | ${g.opties} | ${g.maten} | ${g.reden} |`),
    "",
  ];
  return uit.join("\n");
}
