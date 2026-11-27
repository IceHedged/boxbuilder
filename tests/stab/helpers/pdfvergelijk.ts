// Plan 0.7, B6/W3: geen byte-gelijke PDF's; een vergelijking van de inhoud (teksten en hun plaats).
// De referentie (tests/stab/referentie/**/pdf/*.json) heeft per pagina de spans van PyMuPDF:
// [tekst, x0, y0, x1, y1, pt, letter] in mm, y vanaf de bovenkant. Onze SVG heeft <text x y> met y = basislijn.
import { readFileSync } from "node:fs";

export type Span = [string, number, number, number, number, number, string];
export interface RefPagina {
  breedte_mm: number;
  hoogte_mm: number;
  spans: Span[];
  tekeningen: number | null;
}

export const leesRef = (pad: string): { paginas: RefPagina[]; bytes: number; bijlagen: string[] } => JSON.parse(readFileSync(pad, "utf8"));

export interface SvgTekst {
  tekst: string;
  x: number;
  y: number;
  mm: number;
  vet: boolean;
  cursief: boolean;
  gedraaid: boolean;
}

const ontsnap = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** De teksten van een SVG-pagina (zonder tspans: de stab-tekenaars zetten elke tekst in één <text>). */
export function svgTeksten(svg: string): SvgTekst[] {
  const uit: SvgTekst[] = [];
  for (const m of svg.matchAll(/<text ([^>]*)>([^<]*)<\/text>/g)) {
    const a = m[1]!;
    const getal = (n: string) => Number(new RegExp(`${n}="([-0-9.]+)"`).exec(a)?.[1]);
    uit.push({
      tekst: ontsnap(m[2]!),
      x: getal("x"),
      y: getal("y"),
      mm: getal("font-size"),
      vet: a.includes('font-weight="bold"'),
      cursief: a.includes('font-style="italic"'),
      gedraaid: a.includes("rotate("),
    });
  }
  return uit;
}

/** Afstand van de basislijn tot de onderkant van het PyMuPDF-vak, in mm per pt (Libron: daalhoogte). */
const DAAL = 0.0707;

/** Vergelijkt de teksten van een pagina: dezelfde teksten, en elk binnen `tol` mm van de plaats in de referentie. */
export function vergelijkPagina(svg: string, ref: RefPagina, tol = 0.3): string[] {
  const mijn = svgTeksten(svg);
  const fouten: string[] = [];
  const over = [...ref.spans];
  for (const t of mijn) {
    const pt = (t.mm * 72) / 25.4;
    // kandidaten met dezelfde tekst; de dichtstbijzijnde
    let beste = -1;
    let afstand = Infinity;
    over.forEach((s, i) => {
      if (s[0] !== t.tekst) return;
      // een rest van een samengevoegde span (x0 onbekend): alleen de basislijn en "binnen de span"
      const dx = Number.isNaN(s[1]) ? (t.x <= s[3] + tol ? 0 : Infinity) : s[1] - t.x;
      const d = t.gedraaid ? 0 : Math.hypot(dx, s[4] - DAAL * s[5] - t.y);
      if (d < afstand) {
        afstand = d;
        beste = i;
      }
    });
    if (beste < 0) {
      // PyMuPDF voegt teksten op één basislijn soms samen ("15 16"): zoek het woord in zo'n span
      const i = over.findIndex(
        (s) => s[0].split(" ").includes(t.tekst) && Math.abs(s[4] - DAAL * s[5] - t.y) <= tol && s[1] - tol <= t.x && t.x <= s[3] + tol,
      );
      if (i < 0) fouten.push(`tekst niet in de referentie: "${t.tekst}"`);
      else {
        const woorden = over[i]![0].split(" ");
        woorden.splice(woorden.indexOf(t.tekst), 1);
        if (woorden.length) over[i] = [woorden.join(" "), NaN, ...over[i]!.slice(2)] as Span;
        else over.splice(i, 1);
      }
      continue;
    }
    const s = over[beste]!;
    if (!t.gedraaid && afstand > tol) fouten.push(`"${t.tekst}": plaats (${t.x.toFixed(2)}, ${t.y.toFixed(2)}) ≠ (${s[1]}, ${(s[4] - DAAL * s[5]).toFixed(2)})`);
    if (Math.abs(pt - s[5]) > 0.05) fouten.push(`"${t.tekst}": ${pt.toFixed(2)} pt ≠ ${s[5]} pt`);
    over.splice(beste, 1);
  }
  for (const s of over) fouten.push(`ontbreekt: "${s[0]}"`);
  return fouten;
}
