// KaftCraft, KC:RL12, KC:RL14, KC:RL17: de vlakken van de kaft en de doos waar reliëf op kan, het reliëf voor de export
// en het veld `relief` van het doosbestand. Geen DOM, geen three.js. Alle maten in mm.
import { contouren, eilanden, kruisen, verdeel, controleer, RELIEF, type Punt, type ReliefMelding, type ReliefVorm } from "../../boxbuilder/kern/bouwstenen/relief";
import { papierAssen } from "../../boxbuilder/kern/bekleding/papieruv";
import type { Platenrelief } from "../../boxbuilder/kern/ontwerp";
import type { Vec3 } from "../../boxbuilder/kern/ruimte";
import { vlakkenVan } from "../../boxbuilder/kern/zicht";
import { vertaal, type Sleutel, type Taal } from "../../i18n";
import type { Kaftdoos } from "./doos";
import { kaftvelden, type Kaftmaten, type Kaftveld } from "./maten";
import type { Doosmodel, Kaftontwerp, Kaftvorm } from "./ontwerp";

export const inproduct = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kruisproduct = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Een groot vlak van een plaat van de doos, met zijn eigen assen: rechts, en boven = naar de kop van het boek. */
export interface Plaatvlak {
  /** "clamshell/K3/2", "chitsu/P2/3" …: blijft gelijk voor chitsu A, B en C. */
  id: string;
  blok: string;
  code: string;
  /** Het zijvlak van het blok. */
  index: number;
  /** Het bekledingsvlak. */
  laag: string;
  /** KC:RL14 */
  hoog: boolean;
  binnen: boolean;
  n: Vec3;
  rechts: Vec3;
  boven: Vec3;
  l: number;
  b: number;
  dikte: number;
  midden: Vec3;
}
/** KC:RL5: geen reliëf op een plaat van de doos onder 12. */
const PLAAT_MIN = 12;
export const isClamshell = (soort: Doosmodel) => soort === "clamshell";

export function plaatvlakken(D: Pick<Kaftdoos, "soort" | "blokken" | "zijden">): Plaatvlak[] {
  const clam = isClamshell(D.soort);
  const boven: Vec3 = clam ? [1, 0, 0] : [0, 0, -1];
  const uit: Plaatvlak[] = [];
  for (const b of D.blokken) {
    if (!/^[KPSFA]\d$/.test(b.id)) continue;
    const maten = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
    const dun = maten.indexOf(Math.min(...maten));
    if (boven[dun]) continue;
    for (const f of vlakkenVan(b)) {
      const laag = D.zijden[b.id]?.[f.index];
      const n = f.normaal;
      if (!laag || Math.abs(n[dun]!) < 0.5) continue;
      const rechts = kruisproduct(boven, n);
      const maat = (v: Vec3) => v.reduce((s, q, i) => s + Math.abs(q) * maten[i]!, 0);
      const l = maat(rechts);
      const h = maat(boven);
      if (Math.min(l, h) < PLAAT_MIN) continue;
      const binnen = /binnen/.test(laag);
      uit.push({
        id: `${clam ? "clamshell" : "chitsu"}/${b.id}/${f.index}`, blok: b.id, code: b.code || b.id, index: f.index, laag, binnen,
        // KC:RL14: verhoogd alleen op de buitenkant, en niet op een klep die onder een andere plaat ligt
        hoog: !binnen && (clam ? b.id.startsWith("K") : /^(P[23]|S\d)$/.test(b.id)),
        n, rechts, boven, l, b: h, dikte: maten[dun]!,
        midden: [0, 1, 2].map((i) => f.punten.reduce((s, q) => s + q[i]! / f.punten.length, 0)) as Vec3,
      });
    }
  }
  return uit;
}

/** Een vlak in de lijst van het paneel: l × b = het veld waar de vorm mag liggen, `plaat` = het hele bord. */
export interface Reliefvlak {
  id: string;
  naam: string;
  /** KC:RL14: hier kan een verhoogde vorm. */
  hoog: boolean;
  l: number;
  b: number;
  dikte: number;
  /** dx: van het midden van het veld naar het midden van de plaat. */
  plaat: { l: number; b: number; dx: number };
  veld?: Kaftveld;
  doos?: Plaatvlak;
}
export interface Reliefbron {
  S: Kaftontwerp;
  m: Kaftmaten;
  /** De doos en haar vlakken; zonder doos alleen de kaft. */
  platen: readonly Plaatvlak[];
}
/** KC:KB18: de vlakken van de doos, die van het boek, of allebei. */
export function reliefvlakken({ S, m, platen }: Reliefbron, wat: { boek: boolean; doos: boolean }, taal: Taal): Reliefvlak[] {
  const t = (k: string) => vertaal(taal, `kaft.${k}` as Sleutel);
  const uit: Reliefvlak[] = [];
  if (wat.doos)
    for (const q of platen) {
      // een bak en de kast hebben elk maar één kant: dan geen "buiten" of "binnen" erbij
      const kaal = /^[AK]/.test(q.blok);
      uit.push({ id: q.id, naam: t(`plaat.${q.blok}`) + (kaal ? "" : `, ${t(q.binnen ? "relief.binnen" : "relief.buiten")}`), hoog: q.hoog, l: q.l, b: q.b, dikte: q.dikte, plaat: { l: q.l, b: q.b, dx: 0 }, doos: q });
    }
  if (wat.boek)
    for (const v of kaftvelden(S, m))
      uit.push({
        id: v.id, naam: v.deel === "plat" ? t(`deel.${v.zijde}`) : `${t(`bord.${v.deel}`)}, ${t(`kant.${v.zijde}`)}`, hoog: true, l: v.l, b: v.b, dikte: S.c,
        plaat: { l: v.plaat.l, b: v.plaat.b, dx: (v.mid - v.plaat.mid) * v.kant }, veld: v,
      });
  return uit;
}
export const vormenOp = (S: Pick<Kaftontwerp, "relief">, vlak: string): Kaftvorm[] => S.relief.filter((r) => r.vlak === vlak);

/** KC:RL9: wat er mis is op de vlakken. `diepst` (per vlak) komt van het oppervlak in 3D. */
export function reliefmeldingen(S: Kaftontwerp, vlakken: readonly Reliefvlak[], diepst: Readonly<Record<string, number>> = {}): ReliefMelding[] {
  const uit = new Set<ReliefMelding>();
  for (const q of vlakken) {
    const l = vormenOp(S, q.id);
    if (!l.length) continue;
    const d = verdeel(l);
    // KC:RL3: reliëf aan twee kanten van één plaat telt twee bovenlagen
    const dubbel = !!q.doos && vlakken.some((w) => w.doos?.blok === q.doos!.blok && w.id !== q.id && vormenOp(S, w.id).some((r) => !r.hoog));
    for (const k of controleer(d.laag, q.dikte, S.reliefLaag * (dubbel ? 2 : 1), dubbel ? undefined : diepst[q.id], d.hoog)) uit.add(k);
  }
  return [...uit];
}

/** KC:RL10, KC:RL11: het reliëf van één vlak voor de export: contouren vanaf het midden van de plaat, van buiten gezien. */
export interface Reliefstuk {
  id: string;
  waar: "boek" | "doos";
  naam: string;
  /** De code van de plaat; die van een bord van de kaft zet `maakStukken`. */
  code: string;
  hoog: boolean;
  /** De dikte van de bovenlaag of van de verhoogde vorm. */
  laag: number;
  plaat: { l: number; b: number };
  dikte: number;
  c: Punt[][];
  /** KC:RL11: het aantal losse stukken, en de eilanden die terug op hun plaats moeten. */
  stukken: number;
  eilanden: number;
  kruist: boolean;
}
const r1 = (v: number) => Math.round(v * 10) / 10;
export function reliefstukken(S: Kaftontwerp, vlakken: readonly Reliefvlak[], taal: Taal): Reliefstuk[] {
  const verhoogd = vertaal(taal, "kaft.relief.verhoogd" as Sleutel).toLowerCase();
  const uit = vlakken.flatMap((q): Reliefstuk[] => {
    const l = vormenOp(S, q.id);
    if (!l.length) return [];
    const d = verdeel(l);
    const opPlaat = (c: Punt[][]) => c.map((p) => p.map(([x, y]) => [x + q.plaat.dx, y] as Punt));
    const kruist = kruisen([...d.laag, ...d.hoog]);
    const maak = (hoog: boolean): Reliefstuk[] => {
      const c = opPlaat(hoog ? d.hoog : d.laag);
      if (!c.length) return [];
      const e = eilanden(c);
      return [{
        id: q.id, waar: q.doos ? "doos" : "boek", naam: hoog ? `${q.naam}, ${verhoogd}` : q.naam, code: q.doos?.blok ?? "", hoog, c, kruist,
        laag: hoog ? S.reliefLaag : Math.min(S.reliefLaag, q.dikte - RELIEF.onderlaag), plaat: { l: r1(q.plaat.l), b: r1(q.plaat.b) }, dikte: q.dikte, eilanden: e, stukken: c.length - e,
      }];
    };
    return [...maak(false), ...maak(true)];
  });
  return [...uit.filter((q) => q.waar === "boek"), ...uit.filter((q) => q.waar === "doos")];
}

const graad = (v: number) => ((((Math.round(v) + 180) % 360) + 360) % 360) - 180;
/** KC:RL12: het veld `relief` van het doosbestand: per plaat, in de assen van `papierAssen` (PR3). */
export function doosrelief(S: Kaftontwerp, platen: readonly Plaatvlak[]): Platenrelief[] {
  return platen.flatMap((q): Platenrelief[] => {
    const op = vormenOp(S, q.id);
    if (!op.length) return [];
    const a = papierAssen(q.n, 0);
    const c = inproduct(q.rechts, a.rechts);
    const s = inproduct(q.rechts, a.boven);
    const hoek = Math.round((Math.atan2(s, c) * 180) / Math.PI);
    return [{
      plaat: q.blok, zijvlak: q.index, laag: S.reliefLaag,
      vormen: op.map(({ id: _i, vlak: _v, vast: _a, diep: _d, ...v }) => ({ ...v, x: r1(v.x * c - v.y * s), y: r1(v.x * s + v.y * c), draai: graad((v.draai ?? 0) + hoek) })),
    }];
  });
}
/** De contouren van een vorm los van haar plaats, voor een tekening in het paneel. */
export const losseContouren = (v: Omit<ReliefVorm, "x" | "y">): Punt[][] => contouren({ draai: 0, ...v, x: 0, y: 0 });
