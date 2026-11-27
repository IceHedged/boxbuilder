// Plan 0.7, S3: tekstbreedte in Libron zonder DOM, zoals ReportLab meet (scripts/libron_maten.py):
// breedte = 0,001 × grootte × som van de tekenbreedtes (1/1000 em). Geen tekenpaarcorrectie (kerning).
import maten from "./libron-maten.json";

export type Letter = "Libron" | "Libron-Bold" | "Libron-Italic" | "Libron-BoldItalic";

const tabellen = maten as Record<Letter, { standaard: number; breedtes: Record<string, number> }>;
const cache = new Map<Letter, Map<number, number>>();
function tabel(l: Letter): Map<number, number> {
  let t = cache.get(l);
  if (!t) {
    t = new Map(Object.entries(tabellen[l].breedtes).map(([k, v]) => [Number(k), v]));
    cache.set(l, t);
  }
  return t;
}

/** Breedte in punten (pt) van een tekst in letter `l` op `grootte` pt. */
export function breedtePt(tekst: string, l: Letter = "Libron", grootte = 8): number {
  const t = tabel(l);
  const std = tabellen[l].standaard;
  let som = 0;
  for (const c of tekst) som += t.get(c.codePointAt(0)!) ?? std;
  return 0.001 * grootte * som;
}

export const MM = 72 / 25.4;

/** Breedte in mm (template.py text_w). */
export const breedteMm = (tekst: string, l: Letter = "Libron", grootte = 8): number => breedtePt(tekst, l, grootte) / MM;
