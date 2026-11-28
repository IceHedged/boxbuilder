// Plan 0.7.1, 4.3 (WG1–WG5): de tekening van het patroon op de achterkant van de wikkel.
// Gaten, lijnen en omslagen komen uit de kern (de uitgebreide instance voor één rugmaat); geen eigen berekening van gaten.
import { paneelBreedte, type AfbeeldingsBron, type WikkelFormaat } from "../../gedeeld/wikkel/formaat";
import { holesOf, type Instance } from "../kern/patroon";

const g = (n: number) => n.toFixed(2); // zoals de HTML (toFixed(2))

/** Omzetting (WG2): x langs de rug (0 = kop) → verticaal, d = afstand vanaf de rugrand → horizontaal naar de vouw. */
function omzetter(inst: Instance, f: WikkelFormaat, rugRechts: boolean) {
  const S = f.tekening.schaal;
  const paneel = paneelBreedte(f);
  const AX = paneel / 2 + f.tekening.rugrandAfstand; // plaats van de rugrand in het paneel
  const top = (f.wikkel.hoogte - inst.spine * S) / 2;
  return ([x, d]: [number, number]): [number, number] => [rugRechts ? AX - d * S : paneel - AX + d * S, top + x * S];
}

/** WG5: hoe diep (mm) de tekening naar de vouw reikt, en hoe diep het paneel toelaat. */
export function tekeningDiepte(inst: Instance, f: WikkelFormaat): { diepte: number; maximaal: number } {
  const AX = paneelBreedte(f) / 2 + f.tekening.rugrandAfstand;
  const diepte = Math.max(0, ...[...holesOf(inst).values()].map((h) => h[1]));
  return { diepte, maximaal: (paneelBreedte(f) - AX) / f.tekening.schaal };
}

/** Het einde van een omslag, in (x, d). WG3: een omslag over de rugrand eindigt `omslag` mm voorbij de rugrand. */
function omslagEind(inst: Instance, h: [number, number], w: { kind: string; point?: number }, over: number): [number, number] | null {
  const [x, d] = h;
  if (w.kind === "spine") return [x, -over];
  if (w.kind === "head") return [0, d];
  if (w.kind === "tail") return [inst.spine, d];
  if (w.kind === "angled" && w.point !== undefined && d > 0) {
    const t = (d + over) / d; // verder langs dezelfde richting tot d = −over
    return [x + t * (Number(w.point) - x), -over];
  }
  return null;
}

/** De SVG-inhoud van één achterpaneel (mm). Alleen de voorkant van het patroon, zonder nummers, labels of over/onder (WG4). */
export function tekenPatroon(inst: Instance, f: WikkelFormaat, rugRechts: boolean): string {
  const t = f.tekening;
  const P = omzetter(inst, f, rugRechts);
  const H = holesOf(inst);
  const lijn = (pts: [number, number][]) => `<polyline points="${pts.map((p) => P(p)).map(([a, b]) => `${g(a)},${g(b)}`).join(" ")}"/>`;
  const draad: string[] = [];
  for (const [a, b] of inst.lines) draad.push(lijn([H.get(a)!, H.get(b)!]));
  for (const w of inst.wraps) {
    const h = H.get(Math.trunc(w.hole));
    const eind = h && omslagEind(inst, h, w, t.omslag);
    if (h && eind) draad.push(lijn([h, eind]));
  }
  const gaten = [...H.values()]
    .map((h) => P(h))
    .map(([cx, cy]) => `<circle cx="${g(cx)}" cy="${g(cy)}" r="${t.gatStraal}"/>`)
    .join("");
  const { diepte, maximaal } = tekeningDiepte(inst, f);
  const knip = diepte > maximaal; // WG5: afknippen op de paneelrand
  const id = rugRechts ? "wikkel-paneel-r" : "wikkel-paneel-l";
  const inhoud =
    lijn([[0, 0], [inst.spine, 0]]).replace("<polyline", `<polyline stroke-width="${t.rugLijn}" stroke="#111" fill="none"`) +
    `<g fill="none" stroke="#111" stroke-width="${t.lijn}" stroke-linecap="round" stroke-linejoin="round">${draad.join("")}</g>` +
    `<g fill="#fff" stroke="#111" stroke-width="${t.gatRand}">${gaten}</g>`;
  return knip
    ? `<clipPath id="${id}"><rect x="0" y="0" width="${paneelBreedte(f)}" height="${f.wikkel.hoogte}"/></clipPath><g clip-path="url(#${id})">${inhoud}</g>`
    : `<g>${inhoud}</g>`;
}

/** WB3: de bron "Tekening van het patroon". */
export const patroonBron = (inst: Instance): AfbeeldingsBron => ({ id: "patroon", teken: (f, rugRechts) => tekenPatroon(inst, f, rugRechts) });
