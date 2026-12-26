// HS26, BC39 (bouwplan 0.8.8, blinde lezer K-6, G-7, Theedoos met magneten 19c): een label ligt vrij. Een label (een
// code, een rollabel, een naam, een vaknummer, het getal van een maat) raakt geen symbool, geen loep, geen vierkantje van
// een loep, geen pijl en geen ander label; de lijn van een naam (of van een code naast haar deel) eindigt op het eigen
// deel. De kern kent geen SVG: de proef krijgt deze controle van de tekenlaag (zoals BC22 het aantal regels). Zonder DOM.
// HT3 (H25.13, bouwplan 0.9, ronde 0.9.0; alleen de kaarten met `herzien`: het verslag is `streng`): (a) een label ligt
// ook niet op de getekende rand van een deel, op een maatlijn of op een middenlijn; (b) tussen twee labels is ten
// minste 1 mm lucht (twee regels van één label tellen als één); (d) één plaat heeft ten hoogste één code.
import type { Beeld, Beeldmodel } from "../kern/instructie/handeling";
import { beeldSvg, LABEL_LUCHT, type BeeldTeken, type BeeldVerslag, type LijnSoort, type Vak } from "./beeld";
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
  draaipunt: "een draaipunt",
};

const LIJN: Record<LijnSoort, string> = {
  rand: "de rand van een deel",
  geestrand: "de rand van een doorzichtig deel",
  maatlijn: "een maatlijn",
  middenlijn: "een middenlijn",
  verwijslijn: "de korte lijn van een maat of een nummer",
};

/** De afstand tussen twee vakken (0: zij raken of overlappen). */
const afstand = (a: Vak, b: Vak): number => Math.hypot(Math.max(a.x0 - b.x1, b.x0 - a.x1, 0), Math.max(a.y0 - b.y1, b.y0 - a.y1, 0));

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
    for (const y of teksten.slice(i + 1)) {
      if (raakt(vak, krimp(y.vak))) fouten.push(`beeld ${id}: ${wat} raakt ${y.soort} "${y.tekst}"`);
      // HT3 b: 1 mm lucht; de twee regels van één label (de naam van een vel boven "op B") tellen als één label
      else if (v.streng && !(x.groep !== undefined && x.groep === y.groep) && afstand(x.vak, y.vak) < LABEL_LUCHT - 1e-6)
        fouten.push(`beeld ${id}: ${wat} ligt minder dan ${LABEL_LUCHT} mm van ${y.soort} "${y.tekst}"`);
      // HT3 d: één plaat, ten hoogste één code
      if (v.streng && x.soort === "code" && y.soort === "code" && x.deel !== undefined && x.deel === y.deel) fouten.push(`beeld ${id}: de plaat ${x.deel} heeft twee codes ("${x.tekst}" en "${y.tekst}")`);
    }
    // HT3 a: geen label op een getekende lijn
    if (v.streng) for (const op of x.op ?? []) fouten.push(`beeld ${id}: ${wat} ligt op ${LIJN[op]}`);
    // de lijn van een naam (en van een code naast haar deel) eindigt op het eigen deel; V229: ligt het deel
    // nergens vooraan, dan oordeelt BC2 of BC2b (het deel is niet te zien), niet BC39
    if (x.lijn && x.eigenDelen && x.eindDelen && !x.eindDelen.some((d) => x.eigenDelen!.includes(d)))
      fouten.push(`beeld ${id}: de lijn van ${wat} eindigt niet op het eigen deel (${x.eindDelen[0] ?? "op de tafel"})`);
  }
  // HS26 (blinde lezer H, 3d): twee nummers van pijlen liggen niet over elkaar
  const nrs = v.hindernissen.filter((h) => h.soort === "nummer" && h.cirkel).map((h) => h.cirkel!);
  for (const [i, a] of nrs.entries()) for (const c of nrs.slice(i + 1)) if (Math.hypot(a.x - c.x, a.y - c.y) < a.r + c.r) fouten.push(`beeld ${id}: twee nummers van pijlen liggen over elkaar`);
  return fouten;
}

/**
 * PH-9, PH-092-9, O-095-13, O-096-82 (0.9.7, stap C1; V695, V697): wat een lezer bij de korte lijnen van een beeld hindert. Een
 * meting voor de tests (geen melding): `pijl`: de lijn kruist een pijl; `punt`: zij eindigt binnen 2 mm van een pijlpunt;
 * `kruis`: zij kruist een andere korte lijn; `tekst`: zij loopt door een andere tekst; `lang`: zij is langer dan 20 mm;
 * `getal`: een getal staat verder dan 3 mm van zijn maatlijn, zonder korte lijn.
 */
export function lijnBevindingen(v: BeeldVerslag): Record<"pijl" | "punt" | "kruis" | "tekst" | "lang" | "getal", string[]> {
  type P = { x: number; y: number };
  const kant = (o: P, r: P, s: P) => (r.x - o.x) * (s.y - o.y) - (r.y - o.y) * (s.x - o.x);
  const kruisen = (a: P, e: P, p: P, q: P) => kant(p, q, a) * kant(p, q, e) < -1e-9 && kant(a, e, p) * kant(a, e, q) < -1e-9;
  const uit: ReturnType<typeof lijnBevindingen> = { pijl: [], punt: [], kruis: [], tekst: [], lang: [], getal: [] };
  const pijlen = v.hindernissen.flatMap((h) => (h.soort === "pijl" && h.lijn ? [h.lijn] : []));
  const met = v.teksten.filter((x) => x.lijn);
  met.forEach((x, i) => {
    const [a, e] = x.lijn!;
    const l = Math.hypot(e.x - a.x, e.y - a.y);
    if (l > 20) uit.lang.push(`${x.tekst} (${Math.round(l)})`);
    if (pijlen.some((p) => p.slice(1).some((q, j) => kruisen(a, e, p[j]!, q)))) uit.pijl.push(x.tekst);
    if (pijlen.some((p) => Math.hypot(p.at(-1)!.x - e.x, p.at(-1)!.y - e.y) < 2)) uit.punt.push(x.tekst);
    for (const y of met.slice(i + 1)) if (kruisen(a, e, ...y.lijn!)) uit.kruis.push(`${x.tekst} en ${y.tekst}`);
    for (const y of v.teksten) if (y !== x && lijnDoorVak(a, e, krimp(y.vak))) uit.tekst.push(`${x.tekst} door ${y.tekst}`);
  });
  for (const x of v.teksten) if (!x.lijn && (x.los ?? 0) > 3) uit.getal.push(`${x.tekst} (${x.los!.toFixed(1)})`);
  return uit;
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
