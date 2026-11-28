// Plan 0.7, S6 (lijst J4): de export van de steekbinding (port van stabapp/app/export.py), zonder scherm.
// Per maat: reeks (.txt), template (PDF, met het patroon als bijlage), handleiding (PDF), stappenblad (2/3 kolommen),
// lijndiagram (.png); het patroonbestand als laatste. Eén draadberekening per maat voor alle bestanden.
import { checkGeometry, checkSequence, report } from "../kern/controles";
import { breakdown, calc, type Draad, type Marges } from "../kern/draad";
import { expand, sizesOf, type Instance, type Patroon } from "../kern/patroon";
import { bewaarTekst } from "../kern/project";
import { formatText, write, type Step, type Taal } from "../kern/reeks";
import { maakHandleiding } from "../teken/handleiding";
import { lijndiagramSvg } from "../teken/schets";
import { maakStappenblad } from "../teken/stappenblad";
import { maakTemplate } from "../teken/template";
import { zoekFormaten } from "../../gedeeld/wikkel/register";
import { boekVan } from "../wikkel/boek";

export type Soort = "template" | "sequence" | "guide" | "steps" | "diagram" | "wikkel" | "pattern";

export interface Opties {
  template: boolean;
  sequence: boolean;
  guide: boolean;
  steps: boolean;
  diagram: boolean;
  /** Plan 0.7.1, WZ3: de wikkel (PDF) voor de maten waar een wikkelformaat bij past. */
  wikkel: boolean;
  pattern: boolean;
  sizes: number[];
  cols: (2 | 3)[];
  lang: Taal;
  front: boolean;
  simpleSteps: boolean;
  hiddenKnot: boolean;
  /** Genaaide dikte in mm (blok + omslagen); null = die van het patroon ("aangenomen"). */
  block: number | null;
  /** H6: draadmarges (null = standaard). */
  marges: Marges;
  diagramBreedte: number;
}

export const standaardOpties = (sizes: number[]): Opties => ({
  template: true,
  sequence: true,
  guide: true,
  steps: false,
  diagram: false,
  wikkel: false,
  pattern: true,
  sizes,
  cols: [2],
  lang: "en",
  front: false,
  simpleSteps: false,
  hiddenKnot: false,
  block: null,
  marges: {},
  diagramBreedte: 2400,
});

/** Bestandsnamen zoals CLAUDE.md van StabApp; de versie met verborgen knoop krijgt `_hidden-knot` vóór de maat. */
export function uitvoerNaam(name: string, soort: Soort, size = 0, lang: Taal = "en", cols = 2, hidden = false): string {
  const hk = hidden ? "hidden-knot_" : "";
  if (soort === "template") return `${name}_template_${hk}${size}.pdf`;
  if (soort === "sequence") return `${name}_sequence_${hk}${size}.txt`;
  if (soort === "guide") return `${name}_${lang === "nl" ? "handleiding" : "guide"}_${hk}${size}.pdf`;
  if (soort === "steps") return `${name}_steps_${hk}${size}${cols === 2 ? "" : "_3col"}.pdf`;
  if (soort === "diagram") return `${name}_diagram_${size}.png`;
  if (soort === "wikkel") return `${name} – wikkel ${size}.pdf`; // WE9
  return `${name}_pattern.json`;
}

export interface Taak {
  soort: Soort;
  size: number | null;
  cols: (2 | 3) | null;
  bestand: string;
}

/** WZ1, WZ2: past er een wikkelformaat bij deze maat? */
export const wikkelMaat = (size: number): boolean => zoekFormaten(boekVan("", size)).length > 0;

/** Wat de export schrijft, in volgorde: per maat reeks, template, handleiding, stappenbladen, diagram; het patroon als laatste. */
export function planTaken(name: string, sizes: number[], o: Opties): Taak[] {
  const taken: Taak[] = [];
  for (const size of sizes.filter((s) => o.sizes.includes(s))) {
    if (o.sequence) taken.push({ soort: "sequence", size, cols: null, bestand: uitvoerNaam(name, "sequence", size, o.lang, 2, o.hiddenKnot) });
    if (o.template) taken.push({ soort: "template", size, cols: null, bestand: uitvoerNaam(name, "template", size, o.lang, 2, o.hiddenKnot) });
    if (o.guide) taken.push({ soort: "guide", size, cols: null, bestand: uitvoerNaam(name, "guide", size, o.lang, 2, o.hiddenKnot) });
    if (o.steps) for (const c of ([2, 3] as const).filter((c) => o.cols.includes(c))) taken.push({ soort: "steps", size, cols: c, bestand: uitvoerNaam(name, "steps", size, o.lang, c, o.hiddenKnot) });
    if (o.diagram) taken.push({ soort: "diagram", size, cols: null, bestand: uitvoerNaam(name, "diagram", size) });
    if (o.wikkel && wikkelMaat(size)) taken.push({ soort: "wikkel", size, cols: null, bestand: uitvoerNaam(name, "wikkel", size) });
  }
  if (taken.length && o.pattern) taken.push({ soort: "pattern", size: null, cols: null, bestand: uitvoerNaam(name, "pattern") });
  return taken;
}

export interface Voorbereid {
  inst: Instance;
  steps: Step[];
  thread: Draad;
  problemen: string[];
  waarschuwingen: string[];
  rapport: string;
}

/** De ene berekening per maat (controles en draad) die elk bestand gebruikt. */
export function bereid(p: Patroon, size: number, o: Pick<Opties, "block" | "hiddenKnot" | "marges">): Voorbereid {
  const inst = expand(p, size);
  if (o.block !== null) inst.block = o.block;
  if (o.hiddenKnot) inst.hidden_knot = true;
  const steps = write(inst);
  const problemen = checkSequence(inst, steps);
  const g = checkGeometry(inst, 5, 5, steps);
  const thread = calc(inst, steps, o.block, o.marges, o.block === null ? true : false);
  return { inst, steps, thread, problemen, waarschuwingen: g.warnings, rapport: `${report(inst, steps, g, problemen)}\n- thread: ${breakdown(thread)}` };
}

export interface Schrijver {
  tekst(naam: string, tekst: string): Promise<void>;
  binair(naam: string, data: Uint8Array): Promise<void>;
}
export interface Makers {
  pdf(paginas: { svg: string; formaat: "staand" | "liggend" }[], titel: string, patroon: string | null): Promise<Uint8Array>;
  png(svg: string, breedte: number, hoogte: number): Promise<Uint8Array>;
  /** De wikkel-PDF (plan 0.7.1) voor de uitgebreide instance van één maat; de instellingen zitten in de aanroeper. */
  wikkel?(inst: Instance, size: number): Promise<Uint8Array>;
}

export interface Uitkomst {
  bestanden: string[];
  problemen: string[];
  waarschuwingen: string[];
  rapporten: Map<number, string>;
  draden: Map<number, Draad>;
  fout: string | null;
  geannuleerd: boolean;
}

/** De export. voortgang(gedaan, totaal, taak) vóór elk bestand; annuleren() wordt vóór elk bestand gevraagd. */
export async function exporteer(
  p: Patroon,
  o: Opties,
  schrijf: Schrijver,
  maak: Makers,
  voortgang?: (gedaan: number, totaal: number, taak: Taak | null) => void,
  annuleren?: () => boolean,
): Promise<Uitkomst> {
  const taken = planTaken(p.name, sizesOf(p), o);
  const res: Uitkomst = { bestanden: [], problemen: [], waarschuwingen: [], rapporten: new Map(), draden: new Map(), fout: null, geannuleerd: false };
  const perMaat = new Map<number, Voorbereid>();
  const bron = bewaarTekst(p);
  const vb = (size: number) => {
    if (!perMaat.has(size)) {
      const v = bereid(p, size, o);
      perMaat.set(size, v);
      res.draden.set(size, v.thread);
      res.problemen.push(...v.problemen.map((x) => `${size} mm: ${x}`));
      res.waarschuwingen.push(...v.waarschuwingen.map((x) => `${size} mm: ${x}`));
      res.rapporten.set(size, v.rapport);
    }
    return perMaat.get(size)!;
  };
  try {
    for (const [i, taak] of taken.entries()) {
      if (annuleren?.()) {
        res.geannuleerd = true;
        break;
      }
      voortgang?.(i, taken.length, taak);
      if (taak.soort === "pattern") await schrijf.tekst(taak.bestand, bron);
      else {
        const v = vb(taak.size!);
        if (taak.soort === "sequence") await schrijf.tekst(taak.bestand, formatText(v.inst, v.steps, true, o.lang));
        else if (taak.soort === "template" || taak.soort === "guide" || taak.soort === "steps") {
          const pp = pdfPaginas(taak, v, o);
          res.problemen.push(...pp.problemen.map((x) => `${taak.size} mm: ${x}`));
          await schrijf.binair(taak.bestand, await maak.pdf(pp.paginas, pp.titel, taak.soort === "steps" ? null : bron));
        } else if (taak.soort === "wikkel") {
          if (!maak.wikkel) throw new Error("no wikkel maker");
          await schrijf.binair(taak.bestand, await maak.wikkel(v.inst, taak.size!));
        } else if (taak.soort === "diagram") {
          const dg = lijndiagramSvg(v.inst, o.diagramBreedte);
          await schrijf.binair(taak.bestand, await maak.png(dg.svg, dg.breedte, dg.hoogte));
        }
      }
      res.bestanden.push(taak.bestand);
    }
  } catch (e) {
    res.fout = leesbareFout(e);
  }
  voortgang?.(taken.length, taken.length, null);
  return res;
}

/** De pagina's van een PDF-taak (template, handleiding, stappenblad): dezelfde SVG's voor het bestand en om af te
 * drukken (K3, N10). */
export function pdfPaginas(taak: Taak, v: Voorbereid, o: Opties): { titel: string; paginas: { svg: string; formaat: "staand" | "liggend" }[]; problemen: string[] } {
  if (taak.soort === "template") {
    const t = maakTemplate(v.inst, v.thread, o.lang);
    return { titel: t.titel, paginas: t.paginas.map((svg) => ({ svg, formaat: "liggend" })), problemen: t.problemen };
  }
  if (taak.soort === "guide") {
    const h = maakHandleiding(v.inst, v.steps, v.thread, o.lang, o.front);
    return { titel: h.titel, paginas: h.paginas, problemen: h.problemen };
  }
  if (taak.soort === "steps") {
    const s = maakStappenblad(v.inst, v.steps, v.thread, taak.cols!, o.simpleSteps);
    return { titel: s.titel, paginas: s.paginas.map((svg) => ({ svg, formaat: "staand" })), problemen: [] };
  }
  throw new Error(`geen PDF: ${taak.soort}`);
}

export function leesbareFout(e: unknown): string {
  const t = String((e as Error)?.message ?? e);
  if (/denied|permission|EACCES|EPERM/i.test(t)) return `No permission to write. Is the file open in another program? (${t})`;
  return t;
}
