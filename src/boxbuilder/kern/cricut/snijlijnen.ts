// H25.15, stap 5a: van de delen op een mat naar de paden van de groepen "snijden" en "rillen" (CR2, CR5, CI9, CI15).
// Geen DOM, geen bijwerkingen. Alle maten in mm, in de assen van het blok.
import { afstand, gelijk, kruis, lijnOpPlaats, opPlaats } from "./meetkunde";
import { ANKER, BLOKHOEK, type MatIndeling, type Pad, type Punt } from "./soorten";

/** CR2: de tolerantie voor "dezelfde rechte" en "raken". */
export const RAAK = 0.001;
/** Een lijnstuk korter dan dit wordt niet samengevoegd (de controle van stap 8 telt een overlap pas boven 0,01 mm). */
const KORT = 0.01;

/** CR5: de lengte a van de ankersnede (0, 0) → (a, a); null als de delen zelf op (0, 0) beginnen. */
export function anker(rand: number): number | null {
  const d = rand - BLOKHOEK;
  // CR5: het eerste deel ligt op (d, d); de ankersnede blijft in het afval vóór dat deel
  return d < 0.5 ? null : Math.min(ANKER, d / 2);
}

/**
 * CR2: de overlap (in mm) van de lijnstukken a–b en c–d als zij op dezelfde rechte liggen; negatief = de ruimte ertussen;
 * null als zij niet op dezelfde rechte liggen.
 */
export function overlap(a: Punt, b: Punt, c: Punt, d: Punt, tol = RAAK): number | null {
  // het langste lijnstuk is de basis: zo is de toets gelijk in beide richtingen
  if (afstand(c, d) > afstand(a, b)) return overlap(c, d, a, b, tol);
  const l = afstand(a, b);
  if (l <= 0) return null;
  if (Math.abs(kruis(a, b, c)) > tol * l || Math.abs(kruis(a, b, d)) > tol * l) return null;
  const langs = (p: Punt) => ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l;
  const tc = langs(c);
  const td = langs(d);
  return Math.min(l, Math.max(tc, td)) - Math.max(0, Math.min(tc, td));
}

interface Bron {
  punten: Punt[];
  gesloten: boolean;
}
interface Stuk {
  bron: number;
  a: Punt;
  b: Punt;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** De contouren en sneden van de mat, per deel in de volgorde van `plaatsen`, op hun plaats in het blok. */
function bronnen(m: MatIndeling): Bron[] {
  const uit: Bron[] = [];
  const voegToe = (ruw: readonly Punt[], gesloten: boolean) => {
    const punten: Punt[] = [];
    for (const p of ruw) if (!punten.length || !gelijk(punten.at(-1)!, p)) punten.push(p);
    if (gesloten && punten.length > 1 && gelijk(punten[0]!, punten.at(-1)!)) punten.pop();
    if (punten.length >= 2) uit.push({ punten, gesloten: gesloten && punten.length >= 3 });
  };
  for (const pl of m.plaatsen) {
    const zet = (p: Punt) => opPlaats(p, pl, pl.deel.h);
    voegToe(pl.deel.contour.map(zet), true);
    // CI9: een snede telt voor CR2 als een gewoon lijnstuk
    for (const s of pl.deel.sneden) voegToe(s.punten.map(zet), s.gesloten);
  }
  return uit;
}

const aantalStukken = (b: Bron): number => (b.gesloten ? b.punten.length : b.punten.length - 1);

/** Een vaste volgorde voor de doorlopende lijnen: eerst op richting, dan op plaats. */
function sleutel(van: Punt, naar: Punt): [number, number, number] {
  const hoek = Math.atan2(naar.y - van.y, naar.x - van.x);
  const dwars = -van.x * Math.sin(hoek) + van.y * Math.cos(hoek);
  const langs = van.x * Math.cos(hoek) + van.y * Math.sin(hoek);
  return [Math.round(hoek * 1e5), Math.round(dwars * 1e3), Math.round(langs * 1e3)];
}

/** CR2, CI15: de snijpaden van de contouren en sneden, zonder dubbel lijnstuk. */
function snijden(m: MatIndeling): Pad[] {
  const br = bronnen(m);
  const st: Stuk[] = [];
  const eerste: number[] = [];
  br.forEach((b, n) => {
    eerste.push(st.length);
    for (let i = 0; i < aantalStukken(b); i++) {
      const p = b.punten[i]!;
      const q = b.punten[(i + 1) % b.punten.length]!;
      st.push({ bron: n, a: p, b: q, x0: Math.min(p.x, q.x), y0: Math.min(p.y, q.y), x1: Math.max(p.x, q.x), y1: Math.max(p.y, q.y) });
    }
  });

  // CR2: welke lijnstukken liggen op dezelfde rechte en raken of overlappen elkaar?
  const gedeeld = st.map(() => false);
  const ouder = st.map((_, i) => i);
  const wortel = (i: number): number => {
    while (ouder[i]! !== i) i = ouder[i] = ouder[ouder[i]!]!;
    return i;
  };
  const voegSamen = (i: number, j: number) => {
    gedeeld[i] = gedeeld[j] = true;
    const a = wortel(i);
    const b = wortel(j);
    if (a !== b) ouder[Math.max(a, b)] = Math.min(a, b);
  };
  // buren in hetzelfde pad die in elkaars verlengde liggen (punten op één rechte in een snede, CI14)
  const buren: [number, number][] = [];
  for (let i = 0; i < st.length; i++) {
    const s = st[i]!;
    // een stukje korter dan KORT ligt binnen de tolerantie op elke rechte door zijn punten: het blijft in zijn pad
    if (afstand(s.a, s.b) < KORT) continue;
    for (let j = i + 1; j < st.length; j++) {
      const t = st[j]!;
      if (t.x0 > s.x1 + RAAK || s.x0 > t.x1 + RAAK || t.y0 > s.y1 + RAAK || s.y0 > t.y1 + RAAK) continue;
      if (afstand(t.a, t.b) < KORT) continue;
      const o = overlap(s.a, s.b, t.a, t.b);
      if (o === null || o < -RAAK) continue;
      // binnen één pad raken buren elkaar altijd: daar telt alleen een echte overlap
      if (s.bron === t.bron && o <= RAAK) buren.push([i, j]);
      else voegSamen(i, j);
    }
  }
  // CR2: raakt zo'n buur een gedeeld lijnstuk, dan hoort hij bij dezelfde doorlopende lijn
  for (let anders = true; anders; ) {
    anders = false;
    for (const [i, j] of buren) {
      if (gedeeld[i]! === gedeeld[j]!) continue;
      voegSamen(i, j);
      anders = true;
    }
  }

  const uit: Pad[] = [];
  br.forEach((b, n) => {
    const e = eerste[n]!;
    const aantal = aantalStukken(b);
    const vrij = (i: number) => !gedeeld[e + i]!;
    let eersteGedeeld = -1;
    for (let i = 0; i < aantal && eersteGedeeld < 0; i++) if (!vrij(i)) eersteGedeeld = i;
    // CR2, CI15: geen gedeelde rand: het pad blijft heel, met dezelfde punten in dezelfde volgorde
    if (eersteGedeeld < 0) {
      uit.push({ groep: "snijden", punten: b.punten, gesloten: b.gesloten });
      return;
    }
    // CR2: de overige lijnstukken blijven aaneengesloten paden door de opeenvolgende hoekpunten
    const begin = b.gesloten ? eersteGedeeld + 1 : 0;
    let lopend: Punt[] | null = null;
    for (let k = 0; k < aantal; k++) {
      const i = (begin + k) % aantal;
      if (!vrij(i)) {
        lopend = null;
        continue;
      }
      if (!lopend) uit.push({ groep: "snijden", punten: (lopend = [b.punten[i]!]), gesloten: false });
      lopend.push(b.punten[(i + 1) % b.punten.length]!);
    }
  });

  // CR2: per rechte de vereniging van de lijnstukken die raken of overlappen: één doorlopende lijn
  const groepen = new Map<number, Stuk[]>();
  st.forEach((s, i) => {
    if (!gedeeld[i]!) return;
    const w = wortel(i);
    groepen.set(w, [...(groepen.get(w) ?? []), s]);
  });
  const lijnen: { van: Punt; naar: Punt; s: [number, number, number] }[] = [];
  for (const groep of groepen.values()) {
    let basis = groep[0]!;
    for (const s of groep) if (afstand(s.a, s.b) > afstand(basis.a, basis.b) + RAAK) basis = s;
    const langs = (p: Punt) => (p.x - basis.a.x) * (basis.b.x - basis.a.x) + (p.y - basis.a.y) * (basis.b.y - basis.a.y);
    let van = basis.a;
    let naar = basis.b;
    for (const p of groep.flatMap((s) => [s.a, s.b])) {
      if (langs(p) < langs(van)) van = p;
      if (langs(p) > langs(naar)) naar = p;
    }
    // altijd van links naar rechts, een verticale lijn van boven naar beneden
    if (Math.abs(van.x - naar.x) > RAAK ? van.x > naar.x : van.y > naar.y) [van, naar] = [naar, van];
    lijnen.push({ van, naar, s: sleutel(van, naar) });
  }
  lijnen.sort((p, q) => p.s[0] - q.s[0] || p.s[1] - q.s[1] || p.s[2] - q.s[2]);
  for (const l of lijnen) uit.push({ groep: "snijden", punten: [l.van, l.naar], gesloten: false });
  return uit;
}

/** CI5: elke vouwlijn één keer, als open pad van twee punten. */
function rillen(m: MatIndeling): Pad[] {
  const uit: Pad[] = [];
  for (const pl of m.plaatsen) {
    for (const r of pl.deel.rillen) {
      const l = lijnOpPlaats(r, pl, pl.deel.h);
      if (afstand(l.van, l.naar) <= RAAK) continue;
      const dubbel = uit.some((p) => {
        const [a, b] = [p.punten[0]!, p.punten[1]!];
        return (gelijk(a, l.van, RAAK) && gelijk(b, l.naar, RAAK)) || (gelijk(a, l.naar, RAAK) && gelijk(b, l.van, RAAK));
      });
      if (!dubbel) uit.push({ groep: "rillen", punten: [l.van, l.naar], gesloten: false });
    }
  }
  return uit;
}

/**
 * Stap 5a: de paden van de groepen "snijden" en "rillen". Volgorde: de ankersnede (CR5); per deel zijn contour en sneden
 * (heel, of wat er na het samenvoegen van over is); de doorlopende lijnen (CR2); de rillen.
 */
export function snijlijnen(m: MatIndeling): Pad[] {
  const a = anker(m.rand);
  // CR5: het eerste pad is de ankersnede van (0, 0) naar (a, a), in het afval
  const eerst: Pad[] = a === null ? [] : [{ groep: "snijden", punten: [{ x: 0, y: 0 }, { x: a, y: a }], gesloten: false }];
  return [...eerst, ...snijden(m), ...rillen(m)];
}
