// Plan 0.7, S2: punten op de rug beschrijven zoals een mens ze vindt (port van jsb/points.py).
// SKILL.md "Points on the spine: for people, not machines": 1. onder een gat; 2. een eenvoudige breuk
// (half, derde, kwart) tussen de twee gaten eromheen, alleen als hij binnen TOL mm valt; 3. anders een
// afstand vanaf het dichtstbijzijnde gat, afgerond op 0,5 mm, als "gemeten".
import { holesOf, type Instance } from "./patroon";
import { pyG, pyRound } from "./py";

export const TOL = 0.3;
export const DENOMINATORS = [2, 3, 4];

/** Verschillende x-posities van gaten, elk met één gat (dichtst bij de rug, dan het laagste nummer). */
function kolommen(inst: Instance): [number, number][] {
  const H = holesOf(inst);
  const ks = [...H.keys()].sort((a, b) => {
    const pa = H.get(a)!;
    const pb = H.get(b)!;
    return pa[0] - pb[0] || pa[1] - pb[1] || a - b;
  });
  const cols: [number, number][] = [];
  for (const h of ks) {
    const x = H.get(h)![0];
    if (cols.length && Math.abs(cols[cols.length - 1]![0] - x) < 0.05) continue;
    cols.push([x, h]);
  }
  return cols;
}

const ggd = (a: number, b: number): number => (b ? ggd(b, a % b) : a);

/** [tekst, eenvoudig] voor het punt op x mm; eenvoudig = false betekent: meten. */
export function describe(inst: Instance, x: number, lang: "en" | "nl" = "en", tol = TOL, noemers = DENOMINATORS): [string, boolean] {
  const cols = kolommen(inst);
  for (const [cx, h] of cols) if (Math.abs(cx - x) <= tol) return [lang === "en" ? `below hole ${h}` : `onder gat ${h}`, true];
  const links = cols.filter((c) => c[0] < x);
  const rechts = cols.filter((c) => c[0] > x);
  if (links.length && rechts.length) {
    const [xa, a] = links[links.length - 1]!;
    const [xb, b] = rechts[0]!;
    const f = (x - xa) / (xb - xa);
    for (const q of noemers) {
      const p = pyRound(f * q);
      if (p > 0 && p < q && Math.abs(xa + (p / q) * (xb - xa) - x) <= tol) {
        const d = ggd(p, q);
        const [t, n] = [p / d, q / d];
        if (t === 1 && n === 2) return [lang === "en" ? `halfway between holes ${a} and ${b}` : `halverwege gat ${a} en gat ${b}`, true];
        return [lang === "en" ? `${t}/${n} of the way from hole ${a} to hole ${b}` : `${t}/${n} van gat ${a} naar gat ${b}`, true];
      }
    }
  }
  // terugval: afstand vanaf het dichtstbijzijnde gat, afgerond op 0,5 mm
  let beste = cols[0]!;
  for (const c of cols) if (Math.abs(c[0] - x) < Math.abs(beste[0] - x)) beste = c;
  const [cx, h] = beste;
  const d = pyRound(Math.abs(x - cx) * 2) / 2;
  const kant = x > cx ? "tail" : "head";
  if (lang === "nl") return [`${pyG(d)} mm richting de ${kant === "tail" ? "staart" : "kop"} vanaf onder gat ${h} (gemeten; staat op de mal)`, false];
  return [`${pyG(d)} mm towards the ${kant} from below hole ${h} (measured; marked on the template)`, false];
}

/** Punten van schuine omslagen zonder eenvoudige beschrijving: [x, tekst]. */
export function measuredPoints(inst: Instance): [number, string][] {
  const xs = [...new Set((inst.wraps ?? []).filter((w) => w.kind === "angled" || w.kind === "bridge").map((w) => Number(w.point)))].sort((a, b) => a - b);
  const uit: [number, string][] = [];
  for (const x of xs) {
    const [t, eenvoudig] = describe(inst, x);
    if (!eenvoudig) uit.push([x, t]);
  }
  return uit;
}
