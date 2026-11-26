// SVG van een uitslag op ware grootte (mm), volgens de tekenconventies van H6.
import type { Lijn, Punt, Uitslagdeel } from "../kern/uitslag";

// H6: snijlijn dik, accentkleur; vouwlijn dun gestippeld grijs; afval rood vlak, lage dekking;
// na drogen snijden rode stippellijn.
export const STIJL = {
  snij: { kleur: "#1d4e89", dikte: 0.5 },
  vouw: { kleur: "#8a8a8a", dikte: 0.25, streep: "2 1.5" },
  afval: { kleur: "#d0302b", dekking: 0.12 },
  naDrogen: { kleur: "#d0302b", dikte: 0.35, streep: "1.5 1" },
  tekst: { kleur: "#555555", grootte: 4 },
} as const;

const MARGE = 5;

/** Getal zonder rekenruis en zonder overbodige nullen. */
const g = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

const pad = (punten: Punt[]) =>
  punten.map((p, i) => `${i === 0 ? "M" : "L"}${g(p.x)} ${g(p.y)}`).join(" ") + " Z";

const lijn = (l: Lijn) => `M${g(l.van.x)} ${g(l.van.y)} L${g(l.naar.x)} ${g(l.naar.y)}`;

function escape(tekst: string): string {
  return tekst.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

/**
 * Tekent een uitslagdeel als SVG. Breedte en hoogte in mm, zodat 100 % afdrukken ware grootte geeft.
 * @param titel tekst in het midden, bijv. "Kruis – buiten bak"
 */
export function tekenUitslag(deel: Uitslagdeel, titel: string): string {
  const b = deel.breedte + 2 * MARGE;
  const h = deel.hoogte + 2 * MARGE;
  const rechthoek: Punt[] = [
    { x: 0, y: 0 },
    { x: deel.breedte, y: 0 },
    { x: deel.breedte, y: deel.hoogte },
    { x: 0, y: deel.hoogte },
  ];
  // H6: de uitslagweergave toont alle lijnen, ook de vouw t verder (R2 geldt alleen voor de potloodtekening).
  const vouwen = [...deel.vouwlijnen, ...deel.hulpvouwen].map(lijn).join(" ");
  const naDrogen = deel.naDrogenSnijden.map(lijn).join(" ");

  const regels = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${g(b)}mm" height="${g(h)}mm" viewBox="${g(-MARGE)} ${g(-MARGE)} ${g(b)} ${g(h)}">`,
    `<title>${escape(titel)}</title>`,
    // H6: wegknippen / afval binnen de omhullende rechthoek
    `<path d="${pad(rechthoek)} ${pad(deel.contour)}" fill="${STIJL.afval.kleur}" fill-opacity="${STIJL.afval.dekking}" fill-rule="evenodd" stroke="none"/>`,
    vouwen
      ? `<path d="${vouwen}" fill="none" stroke="${STIJL.vouw.kleur}" stroke-width="${STIJL.vouw.dikte}" stroke-dasharray="${STIJL.vouw.streep}"/>`
      : "",
    naDrogen
      ? `<path d="${naDrogen}" fill="none" stroke="${STIJL.naDrogen.kleur}" stroke-width="${STIJL.naDrogen.dikte}" stroke-dasharray="${STIJL.naDrogen.streep}"/>`
      : "",
    `<path d="${pad(deel.contour)}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="${STIJL.snij.dikte}" stroke-linejoin="miter"/>`,
    // BK1: inkeping 45° bij de hoeken van een opening
    deel.sneden?.length ? `<path d="${deel.sneden.map(lijn).join(" ")}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="${STIJL.snij.dikte}"/>` : "",
    `<text x="${g(deel.breedte / 2)}" y="${g(deel.hoogte / 2)}" font-family="sans-serif" font-size="${STIJL.tekst.grootte}" fill="${STIJL.tekst.kleur}" text-anchor="middle" dominant-baseline="middle">${escape(titel)}</text>`,
    `</svg>`,
  ];
  return regels.filter(Boolean).join("\n") + "\n";
}
