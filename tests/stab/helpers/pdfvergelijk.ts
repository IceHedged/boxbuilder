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
  /** Deels buiten een uitsnede: PyMuPDF geeft dan alleen het zichtbare deel, of niets. */
  rand: boolean;
}

const ontsnap = (s: string) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** De blokken in <defs> (K4: `<g id="bN">…</g>`), met de diepte van de <g>'s geteld. */
function blokken(defs: string): Map<string, string> {
  const uit = new Map<string, string>();
  for (const m of defs.matchAll(/<g id="(b\d+)">/g)) {
    let diep = 1;
    const i = m.index! + m[0].length;
    const re = /<g[\s>]|<\/g>/g;
    re.lastIndex = i;
    for (let t = re.exec(defs); t; t = re.exec(defs)) {
      diep += t[0] === "</g>" ? -1 : 1;
      if (!diep) {
        uit.set(m[1]!, defs.slice(i, t.index));
        break;
      }
    }
  }
  return uit;
}

/** De teksten van een SVG-pagina (zonder tspans: de stab-tekenaars zetten elke tekst in één <text>).
 * Teksten in een blok (K4) tellen op de plaats van elke <use>, verschoven met x en y; in <defs> zelf niet. */
export function svgTeksten(svg: string): SvgTekst[] {
  const d = /<defs>([\s\S]*?)<\/defs>/.exec(svg);
  if (d) {
    const b = blokken(d[1]!);
    const rest = svg.slice(0, d.index) + svg.slice(d.index + d[0].length);
    const uit: SvgTekst[] = [];
    // de volgorde van de pagina: elke <use> op zijn plaats tussen de gewone teksten
    let vanaf = 0;
    for (const u of rest.matchAll(/<use href="#(b\d+)" x="([-0-9.]+)" y="([-0-9.]+)"\/>/g)) {
      uit.push(...svgTeksten(rest.slice(vanaf, u.index)));
      vanaf = u.index! + u[0].length;
      const inhoud = b.get(u[1]!);
      if (inhoud) for (const t of svgTeksten(inhoud)) uit.push({ ...t, x: t.x + Number(u[2]), y: t.y + Number(u[3]) });
    }
    uit.push(...svgTeksten(rest.slice(vanaf)));
    return uit;
  }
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
      rand: a.includes('data-rand="1"'),
    });
  }
  return uit;
}

/** Afstand van de basislijn tot de onderkant van het PyMuPDF-vak, in mm per pt (Libron: daalhoogte). */
const DAAL = 0.0707;

/** Vergelijkt de teksten van een pagina: dezelfde teksten, en elk binnen `tol` mm van de plaats in de referentie. */
export function vergelijkPagina(svg: string, ref: RefPagina, tol = 0.3, zonderY = false): string[] {
  const dy = (s: Span, t: SvgTekst) => (zonderY ? 0 : s[4] - DAAL * s[5] - t.y);
  const mijn = svgTeksten(svg);
  const fouten: string[] = [];
  // PyMuPDF zet een spatie vóór een span die na een ander lettertype op dezelfde regel volgt ("Step 2:" + " exit 7");
  // die spatie hoort niet bij de tekst, en de x0 van zo'n span begint bij de spatie (tot 1,5 mm eerder)
  const losx = new Set<Span>();
  const over = ref.spans.map((s) => {
    if (s[0] === s[0].trimStart()) return s;
    const n = [s[0].trimStart(), ...s.slice(1)] as Span;
    losx.add(n);
    return n;
  });
  for (const t of mijn) {
    const pt = (t.mm * 72) / 25.4;
    // kandidaten met dezelfde tekst; de dichtstbijzijnde
    let beste = -1;
    let afstand = Infinity;
    over.forEach((s, i) => {
      if (s[0] !== t.tekst) return;
      // een rest van een samengevoegde span (x0 onbekend): alleen de basislijn en "binnen de span"
      const dx = Number.isNaN(s[1]) ? (t.x <= s[3] + tol ? 0 : Infinity) : losx.has(s) && t.x >= s[1] - tol && t.x <= s[1] + 1.5 ? 0 : s[1] - t.x;
      const d = t.gedraaid ? 0 : Math.hypot(dx, dy(s, t));
      if (d < afstand) {
        afstand = d;
        beste = i;
      }
    });
    if (beste < 0 || (!t.gedraaid && afstand > tol)) {
      // PyMuPDF voegt teksten op één basislijn soms samen ("15 16"): zoek het woord in zo'n span
      const i = over.findIndex(
        (s) => s[0].split(" ").includes(t.tekst) && Math.abs(dy(s, t)) <= tol && (Number.isNaN(s[1]) || s[1] - tol <= t.x) && t.x <= s[3] + tol,
      );
      // tekst die de uitsnede van een kaartje gedeeltelijk afknipt: PyMuPDF geeft alleen het zichtbare deel ("18" → "8")
      const j = i >= 0 ? -1 : over.findIndex((s) => s[0].length < t.tekst.length && t.tekst.includes(s[0]) && Math.abs(dy(s, t)) <= tol && s[1] >= t.x - tol && s[1] <= t.x + 6);
      if (j >= 0) {
        over.splice(j, 1);
        continue;
      }
      if (i < 0 && t.rand) continue;
      if (i < 0) {
        if (beste < 0) fouten.push(`tekst niet in de referentie: "${t.tekst}"`);
        else {
          const s = over[beste]!;
          fouten.push(`"${t.tekst}": plaats (${t.x.toFixed(2)}, ${t.y.toFixed(2)}) ≠ (${s[1]}, ${(s[4] - DAAL * s[5]).toFixed(2)})`);
          over.splice(beste, 1);
        }
      } else {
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

/** Plan stappenblad (3 kolommen, S3-K1): de kop is compacter, dus de vakjes schuiven omhoog en de pagina-indeling
 * verandert. Vergelijk daarom alle pagina's samen: dezelfde teksten, dezelfde x en dezelfde lettergrootte; de y
 * telt niet mee (de plaats in de hoogte controleert tests/stab/s10-stappenblad-kop.test.ts). De teksten van de kop
 * (boven 22 mm op pagina 1, in de referentie boven 40 mm) horen er niet bij: de kop wijkt bewust af. */
export function vergelijkVakjes(svgs: string[], ref: RefPagina[]): string[] {
  const kopMijn = 23;
  const kopRef = 40.5;
  const alleSvg = svgs.map((s, i) => svgTeksten(s).filter((t) => !(i === 0 && t.y < kopMijn + 0.01)));
  const spans: Span[] = ref.flatMap((p, i) => p.spans.filter((s) => !(i === 0 && s[2] < kopRef)));
  // een vakje met tekst op de rand van de kop: de eerste rij begint in de referentie op 42, bij ons op 23
  const tekst = alleSvg.flat();
  const svg = `<svg>${tekst.map((t) => `<text x="${t.x}" y="${t.y}" font-size="${t.mm}"${t.vet ? ' font-weight="bold"' : ""}${t.cursief ? ' font-style="italic"' : ""}${t.rand ? ' data-rand="1"' : ""}>${t.tekst.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</text>`).join("")}</svg>`;
  return vergelijkPagina(svg, { breedte_mm: 210, hoogte_mm: 297, spans, tekeningen: null }, 0.3, true);
}
