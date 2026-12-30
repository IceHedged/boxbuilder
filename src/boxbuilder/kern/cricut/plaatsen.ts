// H25.15, stap 5: de delen van één materiaal over stukken en matten verdelen (CM5, CM9, CM10, CR1–CR5, CR8, CR10).
// Een vaste, kleine reeks indelingen (volgorden, rijen, kolommen, vakken, drie keuzes van het stuk); de beste volgens CM5 wint.
import { asOpMat, kaders, matVoor, snijUit, vlak, type Kader } from "./matstuk";
import { kwartslag, opPlaats } from "./meetkunde";
import { BIJNA, BLOKHOEK, randOpMat, TOL, type BewerktDeel, type Indeling, type MatIndeling, type Matstuk, type PastNiet, type Plaats, type Profiel, type Punt, type Stuk } from "./soorten";
import { grootsteRand, magStand, toets } from "./toetsen";

/** CR2, CR2a: twee lijnen op minder dan dit van elkaar vallen samen. */
const NAAD = 0.01;

interface Rand {
  x: number;
  y: number;
  ux: number;
  uy: number;
  l: number;
}
/** Een deel in één stand, met de randen van zijn contour. */
interface Vorm {
  deel: BewerktDeel;
  gedraaid: boolean;
  b: number;
  h: number;
  randen: Rand[];
  omtrek: number;
}
interface Ligt {
  v: Vorm;
  x: number;
  y: number;
}
/** Eén indeling van een vlak: de delen die erin passen en hun omhullende vanaf (0, 0). */
interface Opzet {
  ligt: Ligt[];
  b: number;
  h: number;
  opp: number;
  snij?: number;
}

function randenVan(punten: readonly Punt[]): Rand[] {
  const r: Rand[] = [];
  for (let i = 0; i < punten.length; i++) {
    const a = punten[i]!;
    const b = punten[(i + 1) % punten.length]!;
    const l = Math.hypot(b.x - a.x, b.y - a.y);
    if (l > TOL) r.push({ x: a.x, y: a.y, ux: (b.x - a.x) / l, uy: (b.y - a.y) / l, l });
  }
  return r;
}

const vormen = new WeakMap<BewerktDeel, [Vorm, Vorm]>();
function vorm(deel: BewerktDeel, gedraaid: boolean): Vorm {
  let v = vormen.get(deel);
  if (!v) {
    const recht = randenVan(deel.contour);
    const om = randenVan(deel.contour.map((p) => kwartslag(p, deel.h)));
    const omtrek = recht.reduce((s, r) => s + r.l, 0);
    v = [
      { deel, gedraaid: false, b: deel.b, h: deel.h, randen: recht, omtrek },
      { deel, gedraaid: true, b: deel.h, h: deel.b, randen: om, omtrek },
    ];
    vormen.set(deel, v);
  }
  return v[gedraaid ? 1 : 0];
}

/**
 * De evenwijdige randen van twee delen. `tel` uit: 1 als een paar bijna gedeeld is (CR2a), anders 0. `tel` aan: de
 * lengte die de twee delen delen (CR2: een gedeelde rand telt één keer).
 */
function langs(a: Ligt, b: Ligt, tel: boolean): number {
  const gx = Math.max(b.x - a.x - a.v.b, a.x - b.x - b.v.b);
  const gy = Math.max(b.y - a.y - a.v.h, a.y - b.y - b.v.h);
  const grens = tel ? NAAD : BIJNA - TOL;
  if (gx > grens || gy > grens) return 0;
  let som = 0;
  for (const e of a.v.randen) {
    for (const f of b.v.randen) {
      if (Math.abs(e.ux * f.uy - e.uy * f.ux) > 1e-9) continue;
      const dx = f.x + b.x - e.x - a.x;
      const dy = f.y + b.y - e.y - a.y;
      const uit = Math.abs(e.ux * dy - e.uy * dx);
      if (tel ? uit > NAAD : uit <= NAAD || uit >= BIJNA - TOL) continue;
      const t0 = dx * e.ux + dy * e.uy;
      const t1 = t0 + f.l * (e.ux * f.ux + e.uy * f.uy);
      const over = Math.min(e.l, Math.max(t0, t1)) - Math.max(0, Math.min(t0, t1));
      if (over <= NAAD) continue;
      if (!tel) return 1;
      som += over;
    }
  }
  return som;
}

const alsLigt = (p: Plaats): Ligt => ({ v: { deel: p.deel, gedraaid: p.gedraaid, b: p.b, h: p.h, randen: randenVan(p.deel.contour.map((q) => opPlaats(q, { x: 0, y: 0, gedraaid: p.gedraaid }, p.deel.h))), omtrek: 0 }, x: p.x, y: p.y });

/**
 * CR2a: hebben de contouren van twee geplaatste delen twee evenwijdige randen die elkaar langer dan 0,01 mm overlappen
 * en tussen 0,01 en 3 mm uit elkaar liggen? Zulke randen moeten samenvallen of ten minste 3 mm uit elkaar liggen.
 */
export function bijnaGedeeld(a: Plaats, b: Plaats): boolean {
  return langs(alsLigt(a), alsLigt(b), false) === 1;
}

/** CR2a: de plaats botst met geen deel dat er al ligt. */
function vrij(ligt: readonly Ligt[], v: Vorm, x: number, y: number, ruim: boolean): boolean {
  if (ruim) return true;
  const n = { v, x, y };
  for (const l of ligt) if (langs(l, n, false)) return false;
  return true;
}

interface Ding {
  vormen: Vorm[];
}

/** Rijen (of kolommen): elk deel in de eerste rij waar het past, anders een nieuwe rij. Gelijke delen komen zo naast elkaar (CM5). */
function planken(dingen: readonly Ding[], W: number, H: number, t: number, kolom: boolean, staand: boolean): Ligt[] {
  const g = Math.max(BIJNA, t);
  const ruim = t >= BIJNA - TOL;
  const U = kolom ? H : W;
  const V = kolom ? W : H;
  const du = (v: Vorm) => (kolom ? v.h : v.b);
  const dv = (v: Vorm) => (kolom ? v.b : v.h);
  const ligt: Ligt[] = [];
  const rijen: { v: number; hoog: number; u: number }[] = [];
  let eind = 0;
  const leg = (v: Vorm, u: number, w: number): boolean => {
    const x = kolom ? w : u;
    const y = kolom ? u : w;
    if (!vrij(ligt, v, x, y, ruim)) return false;
    ligt.push({ v, x, y });
    return true;
  };
  for (const d of dingen) {
    let klaar = false;
    for (const r of rijen) {
      // de stand die de rij het best vult eerst
      const vs = d.vormen.filter((v) => dv(v) <= r.hoog + TOL).sort((a, b) => dv(b) - dv(a));
      for (const v of vs) {
        // CR2a: bij een bijna gedeelde lijn dezelfde plaats met 3 mm (of tussen) ruimte
        for (const o of ruim ? [0] : [0, g]) {
          const u = r.u + o;
          if (u + du(v) > U + TOL || !leg(v, u, r.v)) continue;
          r.u = u + du(v) + t;
          klaar = true;
          break;
        }
        if (klaar) break;
      }
      if (klaar) break;
    }
    if (klaar) continue;
    const vs = [...d.vormen].sort((a, b) => (staand ? dv(b) - dv(a) : dv(a) - dv(b)));
    for (const v of vs) {
      if (du(v) > U + TOL) continue;
      for (const o of ruim || !rijen.length ? [0] : [0, g]) {
        const w = eind + o;
        if (w + dv(v) > V + TOL || !leg(v, 0, w)) continue;
        rijen.push({ v: w, hoog: dv(v), u: du(v) + t });
        eind = w + dv(v) + t;
        klaar = true;
        break;
      }
      if (klaar) break;
    }
  }
  return ligt;
}

/** Vakken (guillotine): elk deel in het vrije vak waar het het krapst past; de rest van het vak wordt twee nieuwe vakken. */
function vakken(dingen: readonly Ding[], W: number, H: number, t: number): Ligt[] {
  const g = Math.max(BIJNA, t);
  const ruim = t >= BIJNA - TOL;
  const ligt: Ligt[] = [];
  const open: { x: number; y: number; b: number; h: number }[] = [{ x: 0, y: 0, b: W + t, h: H + t }];
  for (const d of dingen) {
    const kand: { i: number; v: Vorm; s: number }[] = [];
    open.forEach((f, i) => {
      for (const v of d.vormen) if (f.b - v.b - t >= -TOL && f.h - v.h - t >= -TOL) kand.push({ i, v, s: Math.min(f.b - v.b - t, f.h - v.h - t) });
    });
    kand.sort((a, b) => a.s - b.s || open[a.i]!.y - open[b.i]!.y || open[a.i]!.x - open[b.i]!.x || Number(a.v.gedraaid) - Number(b.v.gedraaid));
    zoek: for (const k of kand) {
      const f = open[k.i]!;
      for (const [ox, oy] of ruim || !ligt.length ? [[0, 0]] : [[0, 0], [g, 0], [0, g], [g, g]]) {
        const b = ox! + k.v.b + t;
        const h = oy! + k.v.h + t;
        if (b > f.b + TOL || h > f.h + TOL || !vrij(ligt, k.v, f.x + ox!, f.y + oy!, ruim)) continue;
        ligt.push({ v: k.v, x: f.x + ox!, y: f.y + oy! });
        const breed = f.b - b < f.h - h;
        open.splice(k.i, 1, { x: f.x + b, y: f.y, b: f.b - b, h: breed ? h : f.h }, { x: f.x, y: f.y + h, b: breed ? f.b : b, h: f.h - h });
        break zoek;
      }
    }
  }
  return ligt;
}

const vgl = (a: number, b: number): number => (a < b - TOL ? -1 : a > b + TOL ? 1 : 0);
/** CM5: de volgorden van de delen (aflopend): oppervlak, langste zijde, hoogte, breedte. */
const VOLGORDEN: ((d: BewerktDeel) => number)[] = [(d) => d.b * d.h, (d) => Math.max(d.b, d.h), (d) => d.h, (d) => d.b];

/** Alle indelingen van de delen die in een vlak van W × H passen (CR2, CR2a, CR8). `rest` staat in de vaste volgorde. */
function opzetten(rest: readonly BewerktDeel[], W: number, H: number, loop: "x" | "y" | undefined, t: number): Opzet[] {
  const delen = rest.filter((d) => [false, true].some((g) => magStand(d, g, loop) && vorm(d, g).b <= W + TOL && vorm(d, g).h <= H + TOL));
  if (!delen.length) return [];
  const uit: Opzet[] = [];
  const klaar = (ligt: Ligt[]) => {
    if (!ligt.length) return;
    const o: Opzet = { ligt, b: 0, h: 0, opp: 0 };
    for (const l of ligt) {
      o.b = Math.max(o.b, l.x + l.v.b);
      o.h = Math.max(o.h, l.y + l.v.h);
      o.opp += l.v.b * l.v.h;
    }
    uit.push(o);
  };
  for (const sleutel of delen.length > 1 ? VOLGORDEN : VOLGORDEN.slice(0, 1)) {
    // gelijke maten staan naast elkaar in de rij (CM5); bij gelijk de vaste volgorde (stabiel)
    const lijst = [...delen].sort((a, b) => vgl(sleutel(b), sleutel(a)) || vgl(Math.max(b.b, b.h), Math.max(a.b, a.h)) || vgl(Math.min(b.b, b.h), Math.min(a.b, a.h)));
    // CR8: alleen de standen die de looprichting toelaat; een vierkant draait alleen als de looprichting het vraagt
    const dingen = lijst.map((d) => ({ vormen: [false, true].filter((g) => magStand(d, g, loop) && (!g || !magStand(d, false, loop) || Math.abs(d.b - d.h) > TOL || d.contour.length !== 4)).map((g) => vorm(d, g)) }));
    for (const kolom of [false, true]) for (const staand of [false, true]) klaar(planken(dingen, W, H, t, kolom, staand));
    klaar(vakken(dingen, W, H, t));
  }
  return uit;
}

/** CM5: de totale lengte van de snijlijnen van de contouren; een rand die twee delen delen telt één keer. */
function snijlengte(o: Opzet): number {
  if (o.snij === undefined) {
    let s = 0;
    for (let i = 0; i < o.ligt.length; i++) {
      s += o.ligt[i]!.v.omtrek;
      for (let j = 0; j < i; j++) s -= langs(o.ligt[i]!, o.ligt[j]!, true);
    }
    o.snij = s;
  }
  return o.snij;
}

interface Voorraad {
  stuk: Stuk;
  n: number;
  volg: number;
}
const oppStuk = (s: Stuk): number => (s.rol ? Infinity : s.breedte * s.hoogte);
/** CM5: het kleinste stuk eerst; een rol het laatst. */
const opGrootte = (a: Voorraad, b: Voorraad): number => {
  const [x, y] = [oppStuk(a.stuk), oppStuk(b.stuk)];
  return (x === y ? 0 : x < y ? -1 : 1) || vgl(a.stuk.breedte, b.stuk.breedte) || a.volg - b.volg;
};

/** Eén mat uit een stuk van de voorraad: de plaatsen in het blok (CR4, CR5), het matstuk en de resten (CM9). */
function maakMat(s: Stuk, k: Kader, o: Opzet, p: Profiel, rand: number, smalleRand: boolean, anders: boolean): { mat: MatIndeling; verbruikt: number; resten: Stuk[] } {
  // CR5: het eerste deel ligt rand − 6,35 uit het begin van de ankersnede
  const d = rand - BLOKHOEK;
  const plaatsen: Plaats[] = o.ligt.map((l) => ({ deel: l.v.deel, x: d + l.x, y: d + l.y, b: l.v.b, h: l.v.h, gedraaid: l.v.gedraaid }));
  const basis = { rand, smalleRand, plaatsen, blok: { b: d + o.b, h: d + o.h }, ...(k.ingekort ? { ingekort: true as const } : {}) };
  const metLoop = (as: "x" | "y" | undefined) => (as ? { looprichting: as } : {});
  if (k.bron === "vel") {
    const stuk = { breedte: k.breedte, hoogte: k.hoogte };
    return { mat: { mat: matVoor(k.hoogte, p.mat), stuk, ...metLoop(k.looprichting), bron: "vel", ...basis }, verbruikt: stuk.breedte * stuk.hoogte, resten: [] };
  }
  // CM9: de omhullende van de delen plus rand aan elke zijde
  const stuk = { breedte: o.b + 2 * rand, hoogte: o.h + 2 * rand };
  const vel = k.bron === "rol" ? stuk : { breedte: s.breedte, hoogte: s.hoogte };
  // CR8: de andere stand op het vel mag alleen als geen looprichting dat verbiedt
  const draaibaar = !s.looprichting || o.ligt.every((l) => l.v.deel.looprichting === null);
  const snede = (k.bron === "rol" ? null : snijUit(vel, stuk, draaibaar ? [k.gedraaid, !k.gedraaid] : [k.gedraaid], anders)) ?? { resten: [], eerst: "dwars" as const, gedraaid: k.gedraaid };
  const matstuk: Matstuk = { ...stuk, vel, ...snede };
  // CM5, CM9: een reststuk waar nog een deel met rand in kan, gaat terug in de voorraad
  const resten = snede.resten.filter((r) => Math.min(r.breedte, r.hoogte) > 2 * rand + 1).map((r): Stuk => ({ ...r, aantal: 1, ...(s.looprichting ? { looprichting: s.looprichting } : {}) }));
  const mat: MatIndeling = { mat: matVoor(stuk.hoogte, p.mat), stuk, ...metLoop(asOpMat(s.looprichting, snede.gedraaid)), bron: k.bron, matstuk, ...basis };
  return { mat, verbruikt: stuk.breedte * stuk.hoogte, resten };
}

interface Oplossing {
  matten: MatIndeling[];
  over: BewerktDeel[];
  verbruikt: number;
  snij: number;
}
interface Kandidaat {
  e: Voorraad;
  k: Kader;
  o: Opzet;
  rang: number;
  verbruikt: number;
  alles: boolean;
}

/**
 * CM5: vul mat na mat. Passen alle delen op één stuk, dan het kleinste zulke stuk. Anders volgens `keus`: 0 = het
 * kleinste stuk eerst, 1 = de meeste delen per mat, 2 = het meeste deel per verbruikt oppervlak.
 */
function verdeel(delen: readonly BewerktDeel[], begin: readonly Voorraad[], p: Profiel, keus: number, anders: boolean, nummer: Map<BewerktDeel, number>, geheugen: Map<string, Opzet[]>): Oplossing {
  const voorraad = begin.map((e) => ({ ...e }));
  let volg = voorraad.length;
  let rest = [...delen];
  const uit: Oplossing = { matten: [], over: [], verbruikt: 0, snij: 0 };
  const beter = (a: Kandidaat, b: Kandidaat): boolean => {
    if (a.alles !== b.alles) return a.alles;
    if (a.alles) return (a.rang - b.rang || vgl(a.verbruikt, b.verbruikt) || vgl(snijlengte(a.o), snijlengte(b.o))) < 0;
    const meer = vgl(b.o.opp, a.o.opp);
    if (keus === 0) return (a.rang - b.rang || meer || vgl(a.verbruikt, b.verbruikt)) < 0;
    if (keus === 1) return (meer || vgl(a.verbruikt, b.verbruikt) || a.rang - b.rang) < 0;
    return (vgl(b.o.opp / b.verbruikt, a.o.opp / a.verbruikt) || meer || a.rang - b.rang) < 0;
  };
  while (rest.length) {
    const namen = rest.map((d) => nummer.get(d)).join(",");
    const gezien = new Set<string>();
    let beste = null as Kandidaat | null;
    for (const [rang, e] of voorraad.entries()) {
      if (!(e.n > 0)) continue;
      const soort = `${e.stuk.breedte}|${e.stuk.hoogte}|${e.stuk.looprichting ?? ""}|${e.stuk.rol ?? ""}`;
      if (gezien.has(soort)) continue;
      gezien.add(soort);
      for (const k of kaders(e.stuk, p.mat)) {
        const v = vlak(k, p.rand, p.mat);
        const sleutel = `${v.breedte.toFixed(4)}|${v.hoogte.toFixed(4)}|${k.looprichting ?? ""}|${namen}`;
        let lijst = geheugen.get(sleutel);
        if (!lijst) geheugen.set(sleutel, (lijst = opzetten(rest, v.breedte, v.hoogte, k.looprichting, p.tussen)));
        for (const o of lijst) {
          const verbruikt = k.bron === "vel" ? k.breedte * k.hoogte : (o.b + 2 * p.rand) * (o.h + 2 * p.rand);
          const kand = { e, k, o, rang, verbruikt, alles: o.ligt.length === rest.length };
          if (!beste || beter(kand, beste)) beste = kand;
        }
      }
      // CM5: het kleinste stuk waarin alles past; de stukken staan van klein naar groot
      if (beste?.alles) break;
    }
    if (!beste) break;
    const m = maakMat(beste.e.stuk, beste.k, beste.o, p, p.rand, false, anders);
    uit.matten.push(m.mat);
    uit.verbruikt += m.verbruikt;
    uit.snij += snijlengte(beste.o);
    beste.e.n -= 1;
    for (const r of m.resten) voorraad.push({ stuk: r, n: 1, volg: volg++ });
    voorraad.sort(opGrootte);
    const gelegd = new Set(beste.o.ligt.map((l) => l.v.deel));
    rest = rest.filter((d) => !gelegd.has(d));
  }
  // CM10: de stukken zijn op
  uit.over = rest;
  return uit;
}

const oppDelen = (delen: readonly BewerktDeel[]): number => delen.reduce((s, d) => s + d.b * d.h, 0);
/** Codes als A2 vóór A10; bij gelijk op id. */
const opCode = (a: BewerktDeel, b: BewerktDeel): number => a.code.localeCompare(b.code, "en", { numeric: true }) || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/** Stap 5: verdeel de delen van één materiaal over de stukken en de matten van het profiel. */
export function deelInOpMatten(delen: readonly BewerktDeel[], p: Profiel): Indeling {
  // dezelfde uitkomst bij elke volgorde van de invoer
  const lijst = [...delen].sort(opCode);
  const pastNiet: PastNiet[] = [];
  const smal: BewerktDeel[] = [];
  const gewoon: BewerktDeel[] = [];
  for (const d of lijst) {
    const t = toets(d, p);
    if (t === "past" || t === "past-gedraaid") gewoon.push(d);
    else if (t === "smalle-rand") smal.push(d);
    // CR9, CM7: in geen snijbestand, met code, maat en reden
    else pastNiet.push({ code: d.code, b: d.b, h: d.h, reden: t });
  }
  const voorraad: Voorraad[] = p.stukken.map((stuk, volg) => ({ stuk, n: stuk.aantal, volg })).filter((e) => e.n > 0).sort(opGrootte);
  let volg = p.stukken.length;
  const over: BewerktDeel[] = [];
  const smalleMatten: MatIndeling[] = [];
  // CR10: een eigen mat met de grootste rand waarmee het deel past; die delen kiezen eerst, zij hebben het grootste stuk nodig
  for (const d of smal) {
    let beste: { e: Voorraad; k: Kader; rand: number; gedraaid: boolean } | null = null;
    for (const e of voorraad) {
      if (!(e.n > 0)) continue;
      for (const k of kaders(e.stuk, p.mat)) {
        const r = grootsteRand(d, k, p.mat, p.rand);
        if (r && (!beste || r.rand > beste.rand + TOL)) beste = { e, k, ...r, rand: randOpMat(r.rand) };
      }
    }
    if (!beste) {
      over.push(d);
      continue;
    }
    const v = vorm(d, beste.gedraaid);
    const m = maakMat(beste.e.stuk, beste.k, { ligt: [{ v, x: 0, y: 0 }], b: v.b, h: v.h, opp: v.b * v.h }, p, beste.rand, true, false);
    smalleMatten.push(m.mat);
    beste.e.n -= 1;
    for (const r of m.resten) voorraad.push({ stuk: r, n: 1, volg: volg++ });
    voorraad.sort(opGrootte);
  }
  // CM5: het kleinste tekort, dan het kleinste verbruikte oppervlak, dan de minste matten, dan de kortste snijlijnen
  const nummer = new Map(lijst.map((d, i) => [d, i]));
  const geheugen = new Map<string, Opzet[]>();
  let beste: Oplossing | null = null;
  for (const anders of [false, true]) {
    // CM9: de andere verdeling van het vel alleen als de gewone een tekort geeft
    if (anders && !(beste && beste.over.length)) break;
    for (const keus of [0, 1, 2]) {
      const o = verdeel(gewoon, voorraad, p, keus, anders, nummer, geheugen);
      if (!beste || (vgl(oppDelen(o.over), oppDelen(beste.over)) || vgl(o.verbruikt, beste.verbruikt) || o.matten.length - beste.matten.length || vgl(o.snij, beste.snij)) < 0) beste = o;
    }
  }
  over.push(...(beste?.over ?? []));
  over.sort(opCode);
  return {
    matten: [...(beste?.matten ?? []), ...smalleMatten],
    pastNiet,
    // CM10: wat ontbreekt, als oppervlak en als delen
    tekort: over.length ? { oppervlak: oppDelen(over), codes: over.map((d) => d.code) } : null,
  };
}
