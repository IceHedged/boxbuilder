// HS26, BC39 (bouwplan 0.8.8, blinde lezer K-6, G-7, Theedoos met magneten 19c): een label ligt vrij. Een label (een
// code, een rollabel, een naam, een vaknummer, het getal van een maat) raakt geen symbool, geen loep, geen vierkantje van
// een loep, geen pijl en geen ander label; de lijn van een naam (of van een code naast haar deel) eindigt op het eigen
// deel. De kern kent geen SVG: de proef krijgt deze controle van de tekenlaag (zoals BC22 het aantal regels). Zonder DOM.
import type { Beeld, Beeldmodel } from "../kern/instructie/handeling";
import { beeldSvg, type BeeldTeken, type BeeldVerslag, type Vak } from "./beeld";
import type { HandleidingTeksten } from "./handleiding";
import { kadersVanStap, tekenInstelling } from "./stapblad";

type P2 = { x: number; y: number };

/** Ruimte voor afronding: een overlap van minder dan 0,05 mm telt niet. */
const LUCHT = 0.05;

const krimp = (v: Vak, d = LUCHT): Vak => ({ x0: v.x0 + d, x1: v.x1 - d, y0: v.y0 + d, y1: v.y1 - d });
const raakt = (a: Vak, b: Vak) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Loopt het lijnstuk a–e door het vak v (Liang–Barsky)? */
function lijnDoorVak(a: P2, e: P2, v: Vak): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = e.x - a.x;
  const dy = e.y - a.y;
  for (const [p, q] of [[-dx, a.x - v.x0], [dx, v.x1 - a.x], [-dy, a.y - v.y0], [dy, v.y1 - a.y]] as const) {
    if (p === 0) {
      if (q < 0) return false;
      continue;
    }
    const r = q / p;
    if (p < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
    if (t0 > t1) return false;
  }
  return true;
}

/** De kleinste en grootste afstand van het middelpunt c tot een punt van het vak. */
function afstanden(c: P2, v: Vak): [number, number] {
  const dx = Math.max(v.x0 - c.x, 0, c.x - v.x1);
  const dy = Math.max(v.y0 - c.y, 0, c.y - v.y1);
  const fx = Math.max(Math.abs(c.x - v.x0), Math.abs(c.x - v.x1));
  const fy = Math.max(Math.abs(c.y - v.y0), Math.abs(c.y - v.y1));
  return [Math.hypot(dx, dy), Math.hypot(fx, fy)];
}

const NAAM: Record<BeeldVerslag["hindernissen"][number]["soort"], string> = {
  symbool: "een symbool",
  letter: "de letter",
  kubus: "de kubus",
  loep: "de loep",
  loepvak: "het vierkantje van de loep",
  loepdoel: "het cirkeltje van de loep",
  pijl: "een pijl",
  nummer: "het nummer van een pijl",
};

/** BC39 voor één beeld met zijn verslag. */
export function labelFoutenVan(id: string, v: BeeldVerslag): string[] {
  const fouten: string[] = [];
  const teksten = v.teksten;
  for (const [i, x] of teksten.entries()) {
    const vak = krimp(x.vak);
    const wat = `${x.soort} "${x.tekst}"`;
    for (const h of v.hindernissen) {
      let raak = false;
      if (h.vak) raak = raakt(vak, h.vak);
      if (!raak && h.cirkel) {
        const [min, max] = afstanden(h.cirkel, vak);
        // de loep dekt; het cirkeltje om het detail is een lijn (een label binnenin, op het detail, raakt het niet)
        raak = h.soort === "loep" ? min < h.cirkel.r : min < h.cirkel.r && max > h.cirkel.r;
      }
      if (!raak && h.lijn) raak = h.lijn.slice(1).some((e, j) => lijnDoorVak(h.lijn![j]!, e, vak));
      if (raak) fouten.push(`beeld ${id}: ${wat} raakt ${NAAM[h.soort]}`);
    }
    for (const y of teksten.slice(i + 1)) if (raakt(vak, krimp(y.vak))) fouten.push(`beeld ${id}: ${wat} raakt ${y.soort} "${y.tekst}"`);
    // de lijn van een naam (en van een code naast haar deel) eindigt op het eigen deel; V229 (voorlopig): ligt het deel
    // nergens vooraan, dan oordeelt BC2 of BC2b (het deel is niet te zien), niet BC39
    if (x.lijn && x.eigenDelen && x.eindDelen && !x.eindDelen.some((d) => x.eigenDelen!.includes(d)))
      fouten.push(`beeld ${id}: de lijn van ${wat} eindigt niet op het eigen deel (${x.eindDelen[0] ?? "op de tafel"})`);
  }
  // HS26 (blinde lezer H, 3d): twee nummers van pijlen liggen niet over elkaar
  const nrs = v.hindernissen.filter((h) => h.soort === "nummer" && h.cirkel).map((h) => h.cirkel!);
  for (const [i, a] of nrs.entries()) for (const c of nrs.slice(i + 1)) if (Math.hypot(a.x - c.x, a.y - c.y) < a.r + c.r) fouten.push(`beeld ${id}: twee nummers van pijlen liggen over elkaar`);
  return fouten;
}

/** BC39 voor één beeld in zijn kader. */
export function labelFouten(b: Beeld, t: BeeldTeken): string[] {
  const verslag: BeeldVerslag = { teksten: [], hindernissen: [] };
  beeldSvg(b, { ...t, verslag, alleenPlaats: true });
  return labelFoutenVan(b.id, verslag);
}

/** BC39 over het hele beeldmodel, in de kaders van de stappagina's (stapbladen). */
export function bc39(m: Beeldmodel, tk: HandleidingTeksten): string[] {
  return m.stappen.flatMap((s) => kadersVanStap(s).flatMap(({ beeld, kader }) => labelFouten(beeld, tekenInstelling(m, tk, kader))));
}
