// H25.15 (plan 0.9.11): de export voor de Cricut, van ontwerp tot snijbestanden. Zuiver: geen DOM, geen bestanden.
// De stappen van hoofdstuk 5: verzamelen, bewerken, groeperen, toetsen en plaatsen, snijlijnen, codes, schrijven, controle.
import type { Ontwerp } from "../ontwerp";
import type { TemplateResultaat } from "../templates/type";
import { bewerk } from "./bewerken";
import { controleer, type Controle } from "./controle";
import { profielVan } from "./groeperen";
import { codePaden, kruisPaden } from "./letters";
import { deelInOpMatten } from "./plaatsen";
import { schrijf } from "./schrijven";
import { snijlijnen } from "./snijlijnen";
import { materiaalKeuze, type CricutKeuzes, type Materiaalgroep, type MateriaalKeuze, type MatIndeling, type Pad, type PastNiet, type Profiel } from "./soorten";
import { verzamel } from "./verzamelen";

export * from "./soorten";
export type { Controle };

/** Eén snijbestand met wat de legkaart erbij zegt. */
export interface CricutMat {
  /** Het nummer binnen het materiaal, vanaf 1 (de naam van het bestand, 6.1). */
  nummer: number;
  indeling: MatIndeling;
  /** Het snijbestand (CR6, CR7). */
  svg: string;
  /** CR12: zo vaak snijden; `codes` heeft per keer de codes van de delen, in de volgorde van `indeling.plaatsen`. */
  keer: number;
  codes: string[][];
  /** CR7a: de codes die niet met de pen op het deel staan (alleen grijsbord met "code met de pen"). */
  zonderCode: string[];
  /** 27.35, BO10: de kruisjes van de boorgaten op deze mat (in het blok) en de doorsneden van de gaten; ontbreekt: geen kruisjes. */
  boorgaten?: { d: number[]; paden: Pad[] };
  /** CI8: op deze mat ligt een deel dat zonder overmaat gesneden is. */
  zonderOvermaat: boolean;
  /** CI9, CI13: op deze mat ligt een deel met sneden. */
  metSneden: boolean;
  /** CI10: de codes van de delen waarvan de open sneden zijn weggelaten. */
  losStuk: string[];
  /** Besluit bij CI3: de codes van de kartondelen met een inkeping; die blijft handwerk. */
  handwerk: string[];
  /** Stap 8: bij een fout is er geen export van dit bestand, wel een melding. */
  controle: Controle;
}
export interface CricutMateriaal {
  groep: Materiaalgroep;
  profiel: Profiel;
  keuze: MateriaalKeuze;
  /** De naam op de legkaart en in de naam van het bestand. */
  naam: string;
  matten: CricutMat[];
  /** CR9, CM7. */
  pastNiet: PastNiet[];
  /** CM10. */
  tekort: { oppervlak: number; codes: string[] } | null;
  /** 27.35, BO10: de delen met boorgaten die op geen mat liggen (past niet, of de vellen zijn op) en hun aantal gaten; ontbreekt: geen. */
  zonderKruis?: { aantal: number; codes: string[] };
}
export interface CricutUitkomst {
  materialen: CricutMateriaal[];
  /** CI11: de standen van de twee schakelaars. */
  standen: { overmaten: boolean; bogen: boolean };
}

const zonderTitel = (svg: string): string => svg.replace(/<title>[^<]*<\/title>/, "");
/** CR12: twee matten zijn gelijk als het snijbestand, het stuk, de mat en de rand gelijk zijn. */
const sleutelVan = (m: CricutMat): string => JSON.stringify([zonderTitel(m.svg), m.indeling.mat, m.indeling.stuk, m.indeling.rand, m.indeling.bron, m.indeling.matstuk ?? null]);

/**
 * De hele export. `naamVan` geeft de naam van een materiaal voor de titel van het snijbestand (grijsbord heeft geen eigen
 * naam); `titel` maakt de titel in het bestand (F3: Design Space toont die als naam van de groepen).
 */
export function maakCricut(ontwerp: Ontwerp, resultaat: TemplateResultaat, keuzes: CricutKeuzes, naamVan?: (g: Materiaalgroep) => string): CricutUitkomst {
  return maakCricutVan(verzamel(ontwerp, resultaat, { grijsbord: keuzes.grijsbord }), keuzes, naamVan);
}
/** Stap 2 tot en met 8, voor groepen die de aanroeper zelf verzamelt (KC:KE1: KaftCraft). */
export function maakCricutVan(groepen: readonly Materiaalgroep[], keuzes: CricutKeuzes, naamVan: (g: Materiaalgroep) => string = (g) => g.naam || g.sleutel): CricutUitkomst {
  const standen = { overmaten: keuzes.overmaten, bogen: keuzes.bogen };
  const materialen = groepen.map((groep): CricutMateriaal => {
    const profiel = profielVan(groep, keuzes);
    const naam = naamVan(groep);
    const basis = { groep, profiel, keuze: materiaalKeuze(keuzes, groep.sleutel), naam };
    // PL6 en het besluit bij CI2: geen maat of past op geen vel → geen snijbestand
    if (groep.geenBestand) return { ...basis, matten: [], pastNiet: [], tekort: null };
    const indeling = deelInOpMatten(groep.delen.map((d) => bewerk(d, groep.soort, standen)), profiel);
    const handwerk = new Set(groep.handwerk ?? []);
    const los: CricutMat[] = indeling.matten.map((m) => {
      // CR7a: de codes alleen bij grijsbord met "code met de pen"
      // 27.35, BO10, BO12: een kruisje op elk boorgat, een eigen keuze (ontbreekt zij: aan); zonder boorgaten is alles zoals altijd
      const kruisen = keuzes.boorgaten === false ? [] : kruisPaden(m, groep.boorgaten);
      const codes = profiel.gereedschap.pen ? codePaden(m, kruisen) : { paden: [], zonderCode: [] };
      const svg = schrijf([...snijlijnen(m), ...codes.paden, ...kruisen], m.blok, "");
      const delen = m.plaatsen.map((p) => p.deel);
      const doorsneden = [...new Set(delen.flatMap((d) => (groep.boorgaten?.[d.id] ?? []).map((g) => g.d)))].sort((a, b) => a - b);
      return {
        nummer: 0,
        indeling: m,
        svg,
        keer: 1,
        codes: [delen.map((d) => d.code)],
        zonderCode: codes.zonderCode,
        ...(kruisen.length ? { boorgaten: { d: doorsneden, paden: kruisen } } : {}),
        zonderOvermaat: delen.some((d) => d.zonderOvermaat),
        metSneden: delen.some((d) => d.sneden.length > 0),
        losStuk: delen.filter((d) => d.losStuk).map((d) => d.code),
        handwerk: delen.filter((d) => handwerk.has(d.code)).map((d) => d.code),
        controle: controleer(svg, m),
      };
    });
    // CR12: gelijke matten worden één bestand
    const matten: CricutMat[] = [];
    const gezien = new Map<string, CricutMat>();
    for (const m of los) {
      const s = sleutelVan(m);
      const eerste = gezien.get(s);
      if (eerste) {
        eerste.keer++;
        eerste.codes.push(...m.codes);
        for (const k of ["zonderCode", "losStuk", "handwerk"] as const) eerste[k].push(...m[k]);
      } else {
        gezien.set(s, m);
        matten.push(m);
      }
    }
    matten.forEach((m, i) => {
      m.nummer = i + 1;
      const titel = `${naam} – mat ${i + 1}`.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
      // een functie, geen tekst: in een naam als "Kraft $' 120 g" is $' anders een verwijzing naar de rest van het bestand
      m.svg = m.svg.replace("<title></title>", () => `<title>${titel}</title>`);
    });
    // 27.35, BO10: een deel dat op geen mat ligt, krijgt geen kruisje van de Cricut: de legkaart zegt hoeveel gaten dat zijn
    const buiten = new Set([...indeling.pastNiet.map((p) => p.code), ...(indeling.tekort?.codes ?? [])]);
    const zonder = keuzes.boorgaten === false ? [] : groep.delen.filter((d) => buiten.has(d.code) && groep.boorgaten?.[d.id]);
    const aantal = zonder.reduce((n, d) => n + groep.boorgaten![d.id]!.length, 0);
    return { ...basis, matten, pastNiet: indeling.pastNiet, tekort: indeling.tekort, ...(aantal ? { zonderKruis: { aantal, codes: zonder.map((d) => d.code) } } : {}) };
  });
  return { materialen, standen };
}
