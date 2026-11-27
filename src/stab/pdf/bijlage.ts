// Plan 0.7, K6: het patroonbestand gaat in de template-PDF (als bijlage), zoals in StabApp; Bound leest het terug
// (Import uit PDF, `jsb extract`). Schrijven: een incrementele update aan het eind van de PDF (nieuwe objecten,
// een nieuwe catalogus met /Names /EmbeddedFiles, een eigen xref en trailer met /Prev). Lezen: het eerste
// /EmbeddedFile-object met een .json-naam; ongecomprimeerd (zoals pypdf en Bound schrijven) of FlateDecode.
import { unzlibSync } from "fflate";

const latin1 = (b: Uint8Array) => {
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return s;
};
const bytes = (s: string) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 0xff);
const utf8 = (s: string) => new TextEncoder().encode(s);

/** Voegt een bestand als bijlage toe; geeft de nieuwe PDF. */
export function voegBijlageToe(pdf: Uint8Array, naam: string, inhoud: string): Uint8Array {
  const t = latin1(pdf);
  const sx = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(t);
  if (!sx) throw new Error("PDF zonder startxref");
  const vorige = Number(sx[1]);
  const trailer = t.slice(t.lastIndexOf("trailer"));
  const size = Number(/\/Size\s+(\d+)/.exec(trailer)![1]);
  const root = Number(/\/Root\s+(\d+)\s+0\s+R/.exec(trailer)![1]);
  const info = /\/Info\s+(\d+\s+0\s+R)/.exec(trailer)?.[1];
  const id = /\/ID\s*(\[[^\]]*\])/.exec(trailer)?.[1];
  // de catalogus (laatste versie van object `root`)
  const kop = new RegExp(`(?:^|[\\r\\n])${root} 0 obj`, "g");
  let begin = -1;
  for (const m of t.matchAll(kop)) begin = m.index! + m[0].length;
  const eind = t.indexOf("endobj", begin);
  let cat = t.slice(begin, eind).trim();
  if (/\/Names\b/.test(cat)) throw new Error("de catalogus heeft al /Names");
  const naamPdf = naam.replace(/[()\\]/g, "\\$&");
  const E = size;
  const F = size + 1;
  cat = cat.replace(/>>\s*$/, `/Names << /EmbeddedFiles << /Names [(${naamPdf}) ${F} 0 R] >> >>\n>>`);
  const data = utf8(inhoud);
  const delen: Uint8Array[] = [];
  let pos = pdf.length;
  const offsets = new Map<number, number>();
  const schrijf = (u: Uint8Array) => {
    delen.push(u);
    pos += u.length;
  };
  schrijf(bytes("\n"));
  offsets.set(root, pos);
  schrijf(bytes(`${root} 0 obj\n${cat}\nendobj\n`));
  offsets.set(E, pos);
  schrijf(bytes(`${E} 0 obj\n<<\n/Type /EmbeddedFile\n/Subtype /application#2Fjson\n/Length ${data.length}\n>>\nstream\n`));
  schrijf(data);
  schrijf(bytes("\nendstream\nendobj\n"));
  offsets.set(F, pos);
  schrijf(bytes(`${F} 0 obj\n<<\n/Type /Filespec\n/F (${naamPdf})\n/UF (${naamPdf})\n/EF << /F ${E} 0 R >>\n>>\nendobj\n`));
  const xref = pos;
  const regel = (o: number) => `${String(o).padStart(10, "0")} 00000 n \n`;
  schrijf(bytes(`xref\n${root} 1\n${regel(offsets.get(root)!)}${E} 2\n${regel(offsets.get(E)!)}${regel(offsets.get(F)!)}`));
  schrijf(bytes(`trailer\n<<\n/Size ${size + 2}\n/Root ${root} 0 R\n${info ? `/Info ${info}\n` : ""}${id ? `/ID ${id}\n` : ""}/Prev ${vorige}\n>>\nstartxref\n${xref}\n%%EOF\n`));
  const uit = new Uint8Array(pos);
  uit.set(pdf, 0);
  let p = pdf.length;
  for (const d of delen) {
    uit.set(d, p);
    p += d.length;
  }
  return uit;
}

/** De ingebedde .json-bijlage als tekst, of null. */
export function leesBijlage(pdf: Uint8Array): string | null {
  const t = latin1(pdf);
  // namen van de bijlagen: /EmbeddedFiles << /Names [(naam) n 0 R ...] >>, of een /Filespec met /F (naam)
  for (const m of t.matchAll(/\/Type\s*\/EmbeddedFile\b/g)) {
    // begin van dit object
    const objBegin = t.lastIndexOf(" obj", m.index!);
    const dictEind = t.indexOf("stream", m.index!);
    const dict = t.slice(objBegin, dictEind);
    let lengte: number;
    const direct = /\/Length\s+(\d+)(?!\s+\d+\s+R)/.exec(dict);
    if (direct) lengte = Number(direct[1]);
    else {
      const ref = /\/Length\s+(\d+)\s+0\s+R/.exec(dict);
      if (!ref) continue;
      const o = new RegExp(`(?:^|[\\r\\n])${ref[1]} 0 obj\\s*(\\d+)`).exec(t);
      lengte = Number(o![1]);
    }
    let start = dictEind + "stream".length;
    if (t[start] === "\r") start++;
    if (t[start] === "\n") start++;
    let data = pdf.subarray(start, start + lengte);
    if (/\/Filter\s*\/FlateDecode/.test(dict)) data = unzlibSync(data);
    const tekst = new TextDecoder().decode(data);
    if (/^\s*[{[]/.test(tekst)) return tekst;
  }
  return null;
}
