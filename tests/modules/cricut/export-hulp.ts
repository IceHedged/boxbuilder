// H25.15 (plan 0.9.11, hoofdstuk 7): hulp voor de tests over de hele export voor de Cricut. Geen test zelf. De toetsen
// hier lezen het geschreven snijbestand terug (`lees`) en rekenen zelf na; zij gebruiken de indeling alleen om te weten
// welk deel waar hoort te liggen.
import { readFileSync } from "node:fs";
import { berekenPapier } from "../../../src/boxbuilder/kern/bekleding/papier";
import type { Uitsnede } from "../../../src/boxbuilder/kern/bouwstenen/uitsnede";
import { maakCricut, BLOKHOEK, MAT, RAND_MINIMUM, STANDAARD_KEUZES, type CricutKeuzes, type CricutMat, type CricutMateriaal, type CricutUitkomst, type Lijn, type MateriaalKeuze, type Plaats, type Punt } from "../../../src/boxbuilder/kern/cricut";
import { afstandTotRand, afstandTotStuk, inVeelhoek, terug } from "../../../src/boxbuilder/kern/cricut/meetkunde";
import { lees, type Gelezen } from "../../../src/boxbuilder/kern/cricut/schrijven";
import { svgUitsnede } from "../../../src/boxbuilder/kern/modulair/uitsnede-bewerking";
import type { Ontwerp, Vel } from "../../../src/boxbuilder/kern/ontwerp";
import { leesSvgPad, svgVeelhoek } from "../../../src/boxbuilder/kern/svgpad";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../../../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../../../src/boxbuilder/kern/templates/type";
import type { Uitslagdeel } from "../../../src/boxbuilder/kern/uitslag";
import { berekenVouwkarton } from "../../../src/boxbuilder/kern/vouwkarton";
import { vertaal, type Sleutel } from "../../../src/i18n";

/** De tolerantie van de tests: 0,01 mm (CI4, CR6). */
export const TOL = 0.01;

// ── Ontwerpen ───────────────────────────────────────────────────────────────────────────────────────────────────────

export const vel = (breedte: number, hoogte: number, aantal = 20, looprichting: Vel["looprichting"] | null = "hoogte"): Vel => ({ breedte, hoogte, aantal, ...(looprichting ? { looprichting } : {}) });

/** Eén referentiekaart (`referentieKaarten()` van scripts/referenties.ts, "modulair-zwenkdoos"), zonder de andere te bouwen. */
export function referentiekaart(naam: string): Ontwerp {
  const k = KAARTEN.find((x) => (x.preset ? `${x.template}-${x.preset}` : x.template) === naam);
  if (!k) throw new Error(`geen kaart ${naam}`);
  return nieuwOntwerpVan(k.template, "nl", k.preset, vertaal("nl", k.naam as Sleutel));
}

/** De kaart Zwenkdoos met Li 330 en Wi 172 (recept van het plan: P1 kruis 492 × 334, P12 binnenkruis 424 × 266). */
export function groteZwenkdoos(): Ontwerp {
  const o = referentiekaart("modulair-zwenkdoos");
  o.parameters.Li!.waarde += 90;
  o.parameters.Wi!.waarde += 22;
  return o;
}

/** Een kopie van het ontwerp met deze vellen in elke papiersoort die geen linnen is (CM1; linnen blijft een rol, PL6). */
export function metVellen(o: Ontwerp, vellen: Vel[]): Ontwerp {
  const k = structuredClone(o);
  return { ...k, papiersoorten: (k.papiersoorten ?? []).map((p) => (p.soort === "linnen" ? p : { ...p, vellen: structuredClone(vellen) })) };
}

/** De keuzes van de regel Cricut, met dezelfde keuze voor elk materiaal van dit ontwerp. */
export function keuzes(o: Ontwerp, k: Partial<Omit<CricutKeuzes, "materialen">> = {}, materiaal: Partial<MateriaalKeuze> = {}): CricutKeuzes {
  const sleutels = [...(o.papiersoorten ?? []).map((p) => `papier:${p.id}`), "vouwkarton:vouwkarton", ...[1, 1.5, 2, 2.5, 3, 4].map((d) => `grijsbord:${d}`)];
  return { ...STANDAARD_KEUZES, ...k, materialen: Object.fromEntries(sleutels.map((s) => [s, { ...materiaal }])) };
}

export interface Geval {
  o: Ontwerp;
  r: TemplateResultaat;
  uit: CricutUitkomst;
}
/** Het ontwerp door de hele export. */
export function exporteer(o: Ontwerp, k: CricutKeuzes = STANDAARD_KEUZES): Geval {
  const r = berekenTemplate(o);
  return { o, r, uit: maakCricut(o, r, k) };
}

/** Het voorbeeld van het plan (4.5): "Magneetdoos met inzet" 156 × 156 × 40 met de inzet met de eigen vorm. */
export function voorbeeldVanHetPlan(uitsnedes?: Uitsnede[]): Ontwerp {
  const o = nieuwOntwerpVan("modulair", "nl", "magneetInzet");
  o.parameters.Li!.waarde = 156;
  o.parameters.Wi!.waarde = 156;
  o.parameters.Hi!.waarde = 40;
  o.modulair!.ruimte.inhoud = structuredClone(nieuwOntwerpVan("modulair", "nl", "inzetEigen").modulair!.ruimte.inhoud);
  if (uitsnedes) (o.modulair!.ruimte.inhoud as unknown as Record<string, { module: { uitsnedes?: Uitsnede[] } }[]>)["0.0"]![0]!.module.uitsnedes = uitsnedes;
  return o;
}

/** CI14: een bestaand bestand uit tests/fixtures/svg/ als uitsnede, langs de weg van de app (SV5, SV8), zonder DOM. */
export function uitFixture(bestand: string, naam: string, x: number, y: number): Uitsnede {
  const t = readFileSync(`tests/fixtures/svg/${bestand}.svg`, "utf8");
  const a = (k: string) => new RegExp(`\\s${k}="([^"]*)"`).exec(t)?.[1];
  const les = leesSvgPad({ d: a("d")!, width: a("width"), height: a("height"), viewBox: a("viewBox") });
  if (!les.ok) throw new Error(les.weigering.reden);
  const vh = svgVeelhoek(les.waarde, les.waarde.breedte * (les.waarde.mmPerEenheid ?? 1));
  if (!vh.ok) throw new Error(vh.weigering.reden);
  return { ...svgUitsnede(vh.waarde, { lengte: 156, breedte: 156 }, naam), x, y };
}

/** De uitslagen zoals de kern ze maakt (papier, linnen en vouwkarton), per id van het deel: de bron voor CI4. */
export function uitslagenVan(o: Ontwerp, r: TemplateResultaat): Map<string, Uitslagdeel> {
  const uit = new Map<string, Uitslagdeel>();
  for (const x of [...berekenPapier(o, r), ...berekenVouwkarton(o, r)]) for (const k of x.keuzes) for (const d of k.optie.delen) if (d.uitslag) uit.set(d.id, d.uitslag);
  return uit;
}

// ── Eén mat, teruggelezen ───────────────────────────────────────────────────────────────────────────────────────────

/** De lijnstukken van een pad. */
export function stukjes(p: { punten: Punt[]; gesloten: boolean }): Lijn[] {
  const n = p.gesloten ? p.punten.length : p.punten.length - 1;
  return Array.from({ length: Math.max(0, n) }, (_, i) => ({ van: p.punten[i]!, naar: p.punten[(i + 1) % p.punten.length]! }));
}
export const lengte = (l: Lijn): number => Math.hypot(l.naar.x - l.van.x, l.naar.y - l.van.y);

/** CI4: een punt van de uitslag op zijn plaats in het blok: verschuiven, een kwartslag (x, y) → (h − y, x), plaatsen. */
export function naarBlok(p: Punt, pl: Plaats): Punt {
  const q = { x: p.x - pl.deel.verschuiving.x, y: p.y - pl.deel.verschuiving.y };
  const d = pl.gedraaid ? { x: pl.deel.h - q.y, y: q.x } : q;
  return { x: d.x + pl.x, y: d.y + pl.y };
}
/** CI4: een punt van het blok terug naar de assen van de uitslag: terugschuiven, terugdraaien (`meetkunde.terug`), terugschuiven. */
export function naarUitslag(p: Punt, pl: Plaats): Punt {
  const q = { x: p.x - pl.x, y: p.y - pl.y };
  const d = pl.gedraaid ? terug(q, pl.deel.h) : q;
  return { x: d.x + pl.deel.verschuiving.x, y: d.y + pl.deel.verschuiving.y };
}

export interface Blik {
  materiaal: CricutMateriaal;
  mat: CricutMat;
  /** De naam voor een foutmelding. */
  naam: string;
  g: Gelezen;
  /** CR5: het eerste pad is de ankersnede. */
  anker: Lijn | null;
  /** De snijlijnen van het bestand zonder de ankersnede. */
  sneden: Lijn[];
  rillen: Lijn[];
  /** De contour van elk deel zoals hij op de mat hoort te liggen. */
  delen: { plaats: Plaats; contour: Punt[] }[];
}

/** Leest het snijbestand van één mat terug. */
export function bekijk(materiaal: CricutMateriaal, mat: CricutMat): Blik {
  const g = lees(mat.svg);
  const eerste = g.groepen.snijden[0];
  // CR5: een open pad van twee punten vanaf (0, 0), schuin, in het afval vóór het eerste deel
  const d = mat.indeling.rand - BLOKHOEK;
  const isAnker = !!eerste && !eerste.gesloten && eerste.punten.length === 2 && d >= 0.5 && Math.hypot(eerste.punten[0]!.x, eerste.punten[0]!.y) <= TOL && eerste.punten[1]!.x <= d / 2 + TOL && Math.abs(eerste.punten[1]!.x - eerste.punten[1]!.y) <= TOL;
  return {
    materiaal,
    mat,
    naam: `${materiaal.naam} mat ${mat.nummer}`,
    g,
    anker: isAnker ? { van: eerste.punten[0]!, naar: eerste.punten[1]! } : null,
    sneden: g.groepen.snijden.slice(isAnker ? 1 : 0).flatMap(stukjes),
    rillen: g.groepen.rillen.flatMap(stukjes),
    delen: mat.indeling.plaatsen.map((plaats) => ({ plaats, contour: plaats.deel.contour.map((p) => naarBlok({ x: p.x + plaats.deel.verschuiving.x, y: p.y + plaats.deel.verschuiving.y }, plaats)) })),
  };
}
/** Alle matten van een uitkomst, teruggelezen. */
export const blikken = (uit: CricutUitkomst): Blik[] => uit.materialen.flatMap((m) => m.matten.map((x) => bekijk(m, x)));
export const materiaalVan = (uit: CricutUitkomst, sleutel: string): CricutMateriaal => {
  const m = uit.materialen.find((x) => x.groep.sleutel === sleutel);
  if (!m) throw new Error(`geen materiaal ${sleutel}`);
  return m;
};
/** Op welke mat ligt het deel met deze code? */
export function waar(m: CricutMateriaal, code: string): { mat: CricutMat; plaats: Plaats } | null {
  for (const mat of m.matten) for (const plaats of mat.indeling.plaatsen) if (plaats.deel.code === code) return { mat, plaats };
  return null;
}

/** Punten op een lijnstuk, om de 6 mm of dichter, zonder de einden. */
export function proefpunten(l: Lijn): Punt[] {
  const n = Math.max(2, Math.ceil(lengte(l) / 6));
  return Array.from({ length: n }, (_, i) => ({ x: l.van.x + ((i + 0.5) / n) * (l.naar.x - l.van.x), y: l.van.y + ((i + 0.5) / n) * (l.naar.y - l.van.y) }));
}
export const opLijnen = (p: Punt, lijnen: readonly Lijn[], tol = TOL): boolean => lijnen.some((l) => afstandTotStuk(p, l.van, l.naar) <= tol);
/** Welke proefpunten van deze lijnstukken liggen op geen van de lijnen? */
export function nietGedekt(stukken: readonly Lijn[], lijnen: readonly Lijn[], tol = TOL): Punt[] {
  return stukken.flatMap(proefpunten).filter((p) => !opLijnen(p, lijnen, tol));
}
const ring = (c: readonly Punt[]): Lijn[] => c.map((van, i) => ({ van, naar: c[(i + 1) % c.length]! }));
const toon = (p: Punt): string => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`;

// ── De regels van 4.2 op een teruggelezen bestand ───────────────────────────────────────────────────────────────────

/** CR1 (en CR4, CR10): elke snijlijn ligt ten minste de rand van de mat binnen het stuk; die rand is de keuze, of smaller met de melding. */
export function foutenCR1(b: Blik): string[] {
  const { rand, stuk, smalleRand } = b.mat.indeling;
  const fout: string[] = [];
  // CR10: een rand kleiner dan de keuze bestaat alleen met de melding, en is ten minste 6,35
  if (smalleRand ? !(rand < b.materiaal.keuze.rand && rand >= RAND_MINIMUM - 1e-9) : Math.abs(rand - b.materiaal.keuze.rand) > 1e-9) fout.push(`${b.naam}: rand ${rand} bij keuze ${b.materiaal.keuze.rand}, smalleRand ${smalleRand}`);
  // CR4: het blok begint 6,35 uit de hoek van het stuk
  const [x0, x1, y1] = [rand - BLOKHOEK - TOL, stuk.breedte - BLOKHOEK - rand + TOL, stuk.hoogte - BLOKHOEK - rand + TOL];
  for (const l of b.sneden) for (const p of [l.van, l.naar]) if (p.x < x0 || p.y < x0 || p.x > x1 || p.y > y1) fout.push(`${b.naam}: snijlijn op ${toon(p)} binnen ${rand} van de velrand`);
  // CM2: het stuk past op de mat
  if (stuk.breedte > MAT[b.mat.indeling.mat].raster.b + 1e-9 || stuk.hoogte > MAT[b.mat.indeling.mat].raster.h + 1e-9) fout.push(`${b.naam}: stuk ${stuk.breedte} × ${stuk.hoogte} groter dan de mat`);
  return [...new Set(fout)];
}

/** CR2: geen lijnstuk staat twee keer in het bestand, ook niet voor een deel (ook de ankersnede telt mee). */
export function foutenDubbel(b: Blik): string[] {
  const st = [...(b.anker ? [b.anker] : []), ...b.sneden].filter((l) => lengte(l) > 1e-6);
  const fout: string[] = [];
  for (let i = 0; i < st.length; i++) {
    const a = st[i]!;
    const la = lengte(a);
    const [ux, uy] = [(a.naar.x - a.van.x) / la, (a.naar.y - a.van.y) / la];
    for (let j = i + 1; j < st.length; j++) {
      const c = st[j]!;
      // op dezelfde rechte: beide einden van c minder dan 0,002 van de rechte door a (en andersom voor een kort a)
      const uitA = (p: Punt) => Math.abs((p.x - a.van.x) * uy - (p.y - a.van.y) * ux);
      if (uitA(c.van) > 0.002 || uitA(c.naar) > 0.002) continue;
      const langs = (p: Punt) => (p.x - a.van.x) * ux + (p.y - a.van.y) * uy;
      const [t0, t1] = [langs(c.van), langs(c.naar)];
      const over = Math.min(la, Math.max(t0, t1)) - Math.max(0, Math.min(t0, t1));
      if (over > TOL) fout.push(`${b.naam}: lijnstuk dubbel over ${over.toFixed(2)} mm bij ${toon(a.van)}–${toon(a.naar)}`);
    }
  }
  return fout;
}

/** CR2: elke rand van elk deel ligt op een snijlijn van het bestand. */
export function foutenDekking(b: Blik): string[] {
  return b.delen.flatMap((d) => nietGedekt(ring(d.contour), b.sneden).map((p) => `${b.naam}: rand van ${d.plaats.deel.code} bij ${toon(p)} ligt op geen snijlijn`));
}

/** CR2: twee delen overlappen niet (raken mag): geen punt van de een echt binnen de ander, en geen rand die een rand kruist. */
export function foutenOverlap(b: Blik): string[] {
  const fout: string[] = [];
  const kruist = (p: Lijn, q: Lijn): boolean => {
    const n = (p.naar.x - p.van.x) * (q.naar.y - q.van.y) - (p.naar.y - p.van.y) * (q.naar.x - q.van.x);
    if (Math.abs(n) < 1e-9) return false;
    const s = ((q.van.x - p.van.x) * (q.naar.y - q.van.y) - (q.van.y - p.van.y) * (q.naar.x - q.van.x)) / n;
    const t = ((q.van.x - p.van.x) * (p.naar.y - p.van.y) - (q.van.y - p.van.y) * (p.naar.x - p.van.x)) / n;
    const [es, et] = [TOL / lengte(p), TOL / lengte(q)];
    return s > es && s < 1 - es && t > et && t < 1 - et;
  };
  for (let i = 0; i < b.delen.length; i++)
    for (let j = i + 1; j < b.delen.length; j++) {
      const [p, q] = [b.delen[i]!, b.delen[j]!];
      const [rp, rq] = [ring(p.contour), ring(q.contour)];
      const binnen = (c: readonly Punt[], r: readonly Lijn[]) => [...r.map((l) => l.van), ...r.flatMap(proefpunten)].some((x) => inVeelhoek(x, c as Punt[]) && afstandTotRand(x, c as Punt[]) > TOL);
      if (binnen(q.contour, rp) || binnen(p.contour, rq) || rp.some((l) => rq.some((m) => kruist(l, m)))) fout.push(`${b.naam}: ${p.plaats.deel.code} en ${q.plaats.deel.code} overlappen`);
    }
  return fout;
}

/** CR2: de kleinste afstand tussen de contouren van twee delen op de mat (Infinity bij één deel). */
export function kleinsteAfstand(b: Blik): number {
  let d = Infinity;
  for (let i = 0; i < b.delen.length; i++)
    for (let j = 0; j < b.delen.length; j++) {
      if (i === j) continue;
      for (const p of b.delen[i]!.contour) d = Math.min(d, afstandTotRand(p, b.delen[j]!.contour));
    }
  return d;
}

/**
 * CR2a: twee evenwijdige randen van twee delen die naast elkaar liggen (langer dan 0,01 mm) vallen samen of liggen ten
 * minste 3 mm uit elkaar. Alleen randen van verschillende delen: binnen een deel staan de lijnen zoals het ontwerp ze heeft.
 */
export function foutenCR2a(b: Blik): string[] {
  const fout: string[] = [];
  for (let i = 0; i < b.delen.length; i++)
    for (let j = i + 1; j < b.delen.length; j++)
      for (const e of ring(b.delen[i]!.contour))
        for (const f of ring(b.delen[j]!.contour)) {
          const [le, lf] = [lengte(e), lengte(f)];
          if (le < TOL || lf < TOL) continue;
          const [ux, uy] = [(e.naar.x - e.van.x) / le, (e.naar.y - e.van.y) / le];
          if (Math.abs(ux * (f.naar.y - f.van.y) - uy * (f.naar.x - f.van.x)) / lf > 1e-6) continue;
          const uit = Math.abs((f.van.x - e.van.x) * uy - (f.van.y - e.van.y) * ux);
          if (uit <= TOL || uit >= 3 - 1e-3) continue;
          const langs = (p: Punt) => (p.x - e.van.x) * ux + (p.y - e.van.y) * uy;
          const over = Math.min(le, Math.max(langs(f.van), langs(f.naar))) - Math.max(0, Math.min(langs(f.van), langs(f.naar)));
          if (over > TOL) fout.push(`${b.naam}: ${b.delen[i]!.plaats.deel.code} en ${b.delen[j]!.plaats.deel.code}: evenwijdige randen ${uit.toFixed(2)} mm uit elkaar bij ${toon(e.van)}`);
        }
  return fout;
}

/** CR3: het blok is niet groter dan het snijvlak van de mat (uit de viewBox, uit de paden en uit de indeling). */
export function foutenCR3(b: Blik): string[] {
  const vlak = MAT[b.mat.indeling.mat].snijvlak;
  const punten = [...b.sneden, ...b.rillen, ...b.g.groepen.schrijven.flatMap(stukjes)].flatMap((l) => [l.van, l.naar]);
  const br = Math.max(b.g.breedte, b.mat.indeling.blok.b, ...punten.map((p) => p.x));
  const h = Math.max(b.g.hoogte, b.mat.indeling.blok.h, ...punten.map((p) => p.y));
  return br > vlak.b + TOL || h > vlak.h + TOL ? [`${b.naam}: blok ${br.toFixed(2)} × ${h.toFixed(2)} groter dan het snijvlak ${vlak.b} × ${vlak.h}`] : [];
}

/** CR6: de maat van het blok in het bestand (punten × 25,4 / 72, en width en height in mm) is de berekende maat op 0,01 mm. */
export function foutenCR6(b: Blik): string[] {
  // de berekende maat: de verste rand van een deel op zijn plaats
  const breedte = Math.max(...b.mat.indeling.plaatsen.map((p) => p.x + p.b));
  const hoogte = Math.max(...b.mat.indeling.plaatsen.map((p) => p.y + p.h));
  const vak = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(b.mat.svg);
  const mm = /<svg[^>]* width="([\d.]+)mm" height="([\d.]+)mm"/.exec(b.mat.svg);
  const fout: string[] = [];
  const bijna = (a: number, c: number) => Math.abs(a - c) <= TOL;
  if (!vak || !bijna((Number(vak[1]) * 25.4) / 72, breedte) || !bijna((Number(vak[2]) * 25.4) / 72, hoogte)) fout.push(`${b.naam}: viewBox ${vak?.[1]} × ${vak?.[2]} punten is niet ${breedte} × ${hoogte} mm`);
  if (!mm || !bijna(Number(mm[1]), breedte) || !bijna(Number(mm[2]), hoogte)) fout.push(`${b.naam}: width en height ${mm?.[1]} × ${mm?.[2]} mm zijn niet ${breedte} × ${hoogte} mm`);
  // CR6: drie decimalen in elke coördinaat
  for (const d of b.mat.svg.matchAll(/ d="([^"]*)"/g)) for (const n of d[1]!.match(/-?[\d.]+/g) ?? []) if (!/^-?\d+\.\d{3}$/.test(n)) fout.push(`${b.naam}: coördinaat ${n} heeft geen drie decimalen`);
  const punten = [...b.sneden, ...b.rillen].flatMap((l) => [l.van, l.naar]);
  if (!bijna(Math.max(...punten.map((p) => p.x)), breedte) || !bijna(Math.max(...punten.map((p) => p.y)), hoogte)) fout.push(`${b.naam}: de paden reiken niet tot ${breedte} × ${hoogte}`);
  return [...new Set(fout)];
}

/** CR7: alleen svg, title, g en path; alleen M, L en Z; fill none; de groepen met hun kleur; geen tekst, use, transform of streeppatroon. */
export function foutenCR7(b: Blik): string[] {
  const svg = b.mat.svg;
  const fout: string[] = [];
  for (const e of svg.matchAll(/<\/?\s*([A-Za-z][\w:-]*)/g)) if (!["svg", "title", "g", "path"].includes(e[1]!)) fout.push(`element ${e[1]!}`);
  if (/<[!?]/.test(svg)) fout.push("commentaar of declaratie");
  for (const a of svg.matchAll(/\s([A-Za-z:-]+)="/g)) if (!["xmlns", "width", "height", "viewBox", "id", "d", "fill", "stroke", "stroke-width"].includes(a[1]!)) fout.push(`attribuut ${a[1]!}`);
  for (const d of svg.matchAll(/ d="([^"]*)"/g)) for (const c of d[1]!.match(/[A-Za-z]/g) ?? []) if (!"MLZ".includes(c)) fout.push(`opdracht ${c}`);
  const paden = [...svg.matchAll(/<path\b[^>]*>/g)].map((p) => p[0]);
  if (paden.some((p) => !/ fill="none"/.test(p))) fout.push("een pad zonder fill none");
  const kleur: Record<string, string> = { snijden: "#000000", rillen: "#0096d6", schrijven: "#00a651" };
  const groepen = [...svg.matchAll(/<g id="([^"]*)">\n<title>([^<]*)<\/title>([\s\S]*?)<\/g>/g)];
  for (const g of groepen) {
    if (!kleur[g[1]!] || g[2] !== g[1]) fout.push(`groep ${g[1]!} met titel ${g[2]!}`);
    for (const s of g[3]!.matchAll(/ stroke="([^"]*)"/g)) if (s[1] !== kleur[g[1]!]) fout.push(`kleur ${s[1]!} in groep ${g[1]!}`);
  }
  if (groepen.length !== (svg.match(/<g\b/g) ?? []).length || groepen.reduce((n, g) => n + (g[3]!.match(/<path\b/g) ?? []).length, 0) !== paden.length) fout.push("een groep of pad buiten de vaste opbouw");
  if (!/^<svg [^>]*>\n<title>[^<]+<\/title>\n/.test(svg)) fout.push("geen titel van het bestand");
  if (b.g.vreemd.length) fout.push(`lees: ${b.g.vreemd.join(", ")}`);
  return [...new Set(fout)].map((f) => `${b.naam}: ${f}`);
}

/** De regels die voor elk snijbestand gelden (het zware bestand loopt hiermee alle kaarten af). */
export function foutenVanBestand(b: Blik): string[] {
  return [...foutenCR1(b), ...foutenDubbel(b), ...foutenCR3(b), ...foutenCR6(b), ...foutenCR7(b), ...(b.mat.controle.goed ? [] : b.mat.controle.fouten.map((f) => `${b.naam}: stap 8, ${f.regel}: ${f.tekst}`))];
}
/** Alle regels van 4.2 over de plaats van de delen: de vorige, en CR2 (dekking, overlap) en CR2a. */
export function foutenVanMat(b: Blik): string[] {
  return [...foutenVanBestand(b), ...foutenDekking(b), ...foutenOverlap(b), ...foutenCR2a(b)];
}
