// Onderhoud 0.9.9, hoofdstuk 4: de afdrukken van de meetlat. Elke afdruk is teken voor teken: geen afronding, de volgorde van
// de velden telt mee. Genormaliseerd zijn alleen de nummers van id="…" en url(#…) in een SVG (4.1; een teller in de module).
import { createHash } from "node:crypto";
import { berekenTemplate } from "../../src/boxbuilder/kern/templates";
import { grijsbordKeuze, grijsbordPerDikte } from "../../src/boxbuilder/kern/kartonindeling";
import { maakBeeldmodel } from "../../src/boxbuilder/kern/instructie/stappen";
import { standVan } from "../../src/boxbuilder/kern/stand";
import { effectieveStuklijst } from "../../src/boxbuilder/kern/stuklijst";
import { maakHandleidingVan } from "../../src/boxbuilder/pdf/handleiding";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates";
import type { Taal } from "../../src/i18n";

const hash = (tekst: string, n = 12): string => createHash("sha256").update(tekst).digest("base64url").slice(0, n);

/** JSON die niets weglaat: undefined, NaN, oneindig, −0, Map, Set en een functie krijgen een eigen teken. */
function volledig(_: string, v: unknown): unknown {
  if (v === undefined) return "\u0000undefined";
  if (typeof v === "number" && (!Number.isFinite(v) || Object.is(v, -0))) return `\u0000${Object.is(v, -0) ? "-0" : v}`;
  if (v instanceof Map) return ["\u0000Map", ...v];
  if (v instanceof Set) return ["\u0000Set", ...v];
  if (typeof v === "function") return "\u0000functie";
  return v;
}
const afdruk = (x: unknown): string => hash(JSON.stringify(x, volledig) ?? "niets");

/** De id's in een SVG komen uit een teller: per svg op volgorde nummeren (zoals tests/exportkeuze.zwaar.test.ts). */
export function normaal(svg: string): string {
  const ids = new Map<string, string>();
  for (const m of svg.matchAll(/id="([^"]+)"/g)) if (!ids.has(m[1]!)) ids.set(m[1]!, `id${ids.size}`);
  return svg.replace(/(id="|url\(#)([^")]+)/g, (_, a: string, id: string) => a + (ids.get(id) ?? id));
}

/** Een fout is ook uitvoer: de tekst van de fout telt mee. */
function of<T>(maak: () => T, dan: (x: T) => string): string {
  let x: T;
  try {
    x = maak();
  } catch (e) {
    return `fout ${hash(String((e as Error).message))}`;
  }
  return dan(x);
}

const ALLES = { aftekening: true, print: true, handleiding: { voorblad: true, snijoverzicht: true, uitleg: true } } as const;

/** Per pagina: de titel, het formaat en de SVG. Aan het eind: wat niet past. */
function paginas(o: Ontwerp, r: TemplateResultaat, taal: Taal): { titels: string[]; afdrukken: string } {
  let titels: string[] = [];
  const afdrukken = of(
    () => maakHandleidingVan(o, r, taal, ALLES),
    (h) => {
      titels = h.paginas.map((p) => p.titel);
      return [...h.paginas.map((p) => hash(JSON.stringify([p.titel, p.formaat ?? null, normaal(p.svg)]), 8)), hash(JSON.stringify(h.pastNiet), 8)].join(" ");
    },
  );
  return { titels, afdrukken };
}

export interface KaartAfdruk {
  resultaat: string;
  stuklijst: string;
  karton: string;
  beeldmodel: string;
  /** Extra naast 4.1: de blokken in vijf standen van de schuif (de bewegingen in 3D). */
  standen: string;
  nl: string;
  en: string;
}

/** Deel 1: alle afdrukken van één ontwerp, en de titels van de pagina's (voor de melding bij een verschil). */
export function kaartAfdruk(o: Ontwerp): { afdruk: KaartAfdruk; titels: Record<"nl" | "en", string[]> } {
  let r: TemplateResultaat | undefined;
  const resultaat = of(() => (r = berekenTemplate(o)), afdruk);
  if (!r) return { afdruk: { resultaat, stuklijst: "-", karton: "-", beeldmodel: "-", standen: "-", nl: "-", en: "-" }, titels: { nl: [], en: [] } };
  const res = r;
  const nl = paginas(o, res, "nl");
  const en = paginas(o, res, "en");
  return {
    afdruk: {
      resultaat,
      stuklijst: of(() => effectieveStuklijst(o, res), afdruk),
      karton: of(() => {
        const { formaten, instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
        return grijsbordPerDikte(effectieveStuklijst(o, res), formaten, instelling);
      }, afdruk),
      beeldmodel: of(() => maakBeeldmodel(o, res), afdruk),
      standen: of(() => [0, 0.25, 0.5, 0.75, 1].map((t) => standVan(res, t)), afdruk),
      nl: nl.afdrukken,
      en: en.afdrukken,
    },
    titels: { nl: nl.titels, en: en.titels },
  };
}

/** Deel 2: het hele resultaat, en één afdruk van alle Nederlandse pagina's samen. */
export function matrixAfdruk(o: Ontwerp): string {
  let r: TemplateResultaat | undefined;
  const resultaat = of(() => (r = berekenTemplate(o)), afdruk);
  return r ? `${resultaat} ${hash(paginas(o, r, "nl").afdrukken)}` : resultaat;
}
