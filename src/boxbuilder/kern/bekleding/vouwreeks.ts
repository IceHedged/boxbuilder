// H23 (plan 0.6, VR1–VR6, N11): de vouwreeks van een bekleedstap. De uitslag van het vlak (dezelfde P-code als de
// printpagina) wordt een boom van panelen: de contour en de vouwlijnen (ook de hulpvouw t verder) delen het vel in
// vlakke stukken; elke vouwlijn is een scharnier tussen twee panelen. Het basispaneel (bodem, grootste wand, plaat)
// gaat op zijn zijde van het skelet; elk ander paneel draait om zijn vouwlijn tot het op het karton ligt (de hoek
// die het best past). De fases volgen H23.3. Zuiver, geen DOM. Alle maten in mm.
import { matMaal, matPunt, matRichting, draaiMat, vormVan, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import { vlakkenVan, type Vlak3, type VlakIndexen } from "../zicht";
import type { Lijn, Punt, Uitslagdeel } from "../uitslag";
import type { Bekledingsvlak } from "./vlakken";
import { SCHOT_FLAP, vanDeGoedeKant } from "./vormen";

export interface VouwFase {
  /** VR5: korte tekst (i18n) met waarden. */
  tekst: { sleutel: string; waarden?: Record<string, string | number> };
  /** VR3: het skelet (grijs, met codes). */
  skelet: Blok3D[];
  /** VR3: het papier na deze fase; `lijm` = normaal aan de lijmkant (gearceerd als die naar de kijker wijst). */
  papier: { punten: Vec3[]; lijm: Vec3; paneel: string }[];
  /** VR3: de vouwen van deze fase als pijl (draairichting). */
  pijlen: { van: Vec3; naar: Vec3 }[];
  /** VR6: de panelen die in deze fase veranderen. */
  veranderd: string[];
}

export type VouwSoort = "kruis" | "strook" | "kast" | "plaat" | "polygoon" | "binnen" | "schot" | "veelhoekKraag";

/** VR6: elk vlaktype (H15.3) heeft een fasedefinitie. */
export const VOUWSOORT: Record<Bekledingsvlak["type"], VouwSoort> = {
  "bak-buiten": "kruis",
  "bak-buiten-zonder-bodem": "strook",
  "wand-3": "strook",
  "binnen-kruis": "binnen",
  "kast-buiten": "kast",
  binnenlinnen: "binnen",
  "veelhoek-buiten": "strook",
  "kast-binnen": "binnen",
  // H12.9, SC6: schotpapier heeft eigen fases
  schotpapier: "schot",
  // 6.1: legplank: plat, over de voorrand naar de onderkant
  legplank: "schot",
  // VK4 (plan 0.6.1): de kraag van de veelhoekbak: als een strook rondom, met eigen teksten
  "veelhoek-kraag": "veelhoekKraag",
  "lade-front": "plaat",
  "vrij-plaat": "plaat",
  polygoon: "polygoon",
  "deksel-buiten": "kruis",
  kraag: "binnen",
  binnenbodem: "binnen",
  "binnen-deksel": "binnen",
};

/**
 * H5 (V857, V858): `opWanden` van `vouw` bij een binnenkruis buiten de modulaire doos: het kleinste paneel dat als arm telt. In een deksel
 * telt ook een lage arm (3,5 bij de Kraagdoos met u = 2); in een bak telt een arm onder 10 niet als arm die rechtop moet staan.
 */
export const BINNENKRUIS = 3;
export const BINNENKRUIS_DEKSEL = 2;

/**
 * De fases van één vlak. H4, H5 (6): de kartonnen binnenbodem van de Kraagdoos is een beklede kartonplaat met de omslag
 * onder de plaat: zij vouwt als een plaat, niet als een binnenvel (V849). Alleen papier (A6) blijft een binnenvel.
 */
export function vouwSoortVan(v: Pick<Bekledingsvlak, "type" | "extra">): VouwSoort {
  if (v.type === "binnenbodem" && v.extra?.maten?.binnenbodem.soort === "karton") return "plaat";
  return VOUWSOORT[v.type] ?? "kruis";
}

/** VR5: de tekst per ronde, per soort (ronde 0 = plat). */
const TEKSTEN: Record<VouwSoort, string[]> = {
  kruis: ["vouw.plat", "vouw.lang", "vouw.kort", "vouw.omslag"],
  strook: ["vouw.strookPlat", "vouw.strookRol", "vouw.strookRondom", "vouw.strookOnder", "vouw.strookBoven"],
  kast: ["vouw.platen", "vouw.hoeken", "vouw.langeZijden", "vouw.korteZijden"],
  plaat: ["vouw.plaatPlat", "vouw.hoeken", "vouw.plaatLang", "vouw.plaatKort"],
  polygoon: ["vouw.plaatPlat", "vouw.inkepen", "vouw.even", "vouw.oneven"],
  binnen: ["vouw.velLos", "vouw.binnenEerste", "vouw.binnenRest"],
  // SC6: a. plat, schot op de middellijn · b. over de bovenrand · c. flappen van 8 om · d. (kruis) inkeping
  schot: ["vouw.schotPlat", "vouw.schotOver", "vouw.schotFlappen", "vouw.schotInkeping"],
  // VK4: a. papier plat · b. kraagdelen erop, spleet g · c. rollen tot een n-hoek · d. over de bovenrand, strook g eruit · e. in de bak
  veelhoekKraag: ["vouw.kraagPlat", "vouw.kraagDelen", "vouw.kraagRollen", "vouw.kraagOver", "vouw.kraagInBak"],
};

// ------------------------------------------------------------------ panelen uit de uitslag (vlakke graaf)

export interface Paneel {
  id: string;
  punten: Punt[];
}

interface Rand {
  a: number;
  b: number;
  vouw: boolean;
  hulp?: boolean;
}

const EPS = 1e-4;

function snijpunt(p: Punt, q: Punt, r: Punt, s: Punt): number[] | null {
  const d = (q.x - p.x) * (s.y - r.y) - (q.y - p.y) * (s.x - r.x);
  if (Math.abs(d) < 1e-12) return null;
  const t = ((r.x - p.x) * (s.y - r.y) - (r.y - p.y) * (s.x - r.x)) / d;
  const u = ((r.x - p.x) * (q.y - p.y) - (r.y - p.y) * (q.x - p.x)) / d;
  return [t, u];
}

/** De parameter van punt r op het lijnstuk p–q (als r erop ligt), anders null. */
function opLijn(p: Punt, q: Punt, r: Punt): number | null {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const l2 = dx * dx + dy * dy;
  if (l2 < EPS * EPS) return null;
  const t = ((r.x - p.x) * dx + (r.y - p.y) * dy) / l2;
  if (t < -EPS || t > 1 + EPS) return null;
  const d = Math.abs((r.x - p.x) * dy - (r.y - p.y) * dx) / Math.sqrt(l2);
  return d < 1e-3 ? t : null;
}

/**
 * VN3 (stap J): de gesloten ringen van sneden binnen de contour van een uitslag (het vooraf uitgesneden gat van een
 * spiegel). Elke ring: zijn sneden en zijn hoekpunten op volgorde.
 */
export function gatRingen(u: Uitslagdeel): { lijnen: Lijn[]; punten: Punt[] }[] {
  const sneden = u.sneden ?? [];
  const gelijk = (a: Punt, b: Punt) => Math.hypot(a.x - b.x, a.y - b.y) < EPS;
  const binnen = (p: Punt) => binnenVeelhoek(u.contour, p.x, p.y) && u.contour.every((a, i) => opLijn(a, u.contour[(i + 1) % u.contour.length]!, p) === null);
  const buren = (s: Lijn, q: Punt) => sneden.filter((x) => x !== s && (gelijk(x.van, q) || gelijk(x.naar, q)));
  const kandidaat = new Set(sneden.filter((s) => binnen(s.van) && binnen(s.naar) && buren(s, s.van).length === 1 && buren(s, s.naar).length === 1));
  const uit: { lijnen: Lijn[]; punten: Punt[] }[] = [];
  const gezien = new Set<Lijn>();
  for (const s0 of kandidaat) {
    if (gezien.has(s0)) continue;
    const lijnen = [s0];
    const punten = [s0.van];
    let s = s0;
    let p = s0.naar;
    let dicht = false;
    for (let n = 0; n < sneden.length; n++) {
      if (gelijk(p, s0.van)) {
        dicht = true;
        break;
      }
      const v = buren(s, p)[0];
      if (!v || !kandidaat.has(v) || lijnen.includes(v)) break;
      punten.push(p);
      lijnen.push(v);
      p = gelijk(v.van, p) ? v.naar : v.van;
      s = v;
    }
    for (const l of lijnen) gezien.add(l);
    if (dicht && lijnen.length >= 3) uit.push({ lijnen, punten });
  }
  return uit;
}

export function binnenVeelhoek(p: Punt[], x: number, y: number): boolean {
  let in_ = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const a = p[i]!;
    const b = p[j]!;
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) in_ = !in_;
  }
  return in_;
}

export function oppervlak2(p: Punt[]): number {
  let a = 0;
  p.forEach((q, i) => {
    const r = p[(i + 1) % p.length]!;
    a += q.x * r.y - r.x * q.y;
  });
  return a / 2;
}

/** Een punt binnen de veelhoek (voor het testen van een paneel tegen de contour). */
function binnenPunt(p: Punt[]): Punt {
  // zwaartepunt; ligt het erbuiten (niet convex), dan het midden van een driehoek bij een bolle hoek
  const c = p.reduce((s, q) => ({ x: s.x + q.x / p.length, y: s.y + q.y / p.length }), { x: 0, y: 0 });
  if (binnenVeelhoek(p, c.x, c.y)) return c;
  for (let i = 0; i < p.length; i++) {
    const a = p[(i + p.length - 1) % p.length]!;
    const b = p[i]!;
    const d = p[(i + 1) % p.length]!;
    const m = { x: (a.x + b.x + d.x) / 3, y: (a.y + b.y + d.y) / 3 };
    if (binnenVeelhoek(p, m.x, m.y)) return m;
  }
  return c;
}

/**
 * De panelen van een uitslag: de contour en alle vouwlijnen (vouw en hulpvouw) als vlakke graaf; elk gebied binnen de
 * contour is een paneel; twee panelen naast elkaar langs een vouwlijn zijn verbonden.
 */
export function panelen(u: Uitslagdeel): { panelen: Paneel[]; scharnieren: { a: string; b: string; van: Punt; naar: Punt; hulp?: boolean }[] } {
  const lijnen: { van: Punt; naar: Punt; vouw: boolean; hulp?: boolean }[] = [];
  u.contour.forEach((p, i) => lijnen.push({ van: p, naar: u.contour[(i + 1) % u.contour.length]!, vouw: false }));
  // een vouwlijn die binnen het vel stopt (bijv. een rib boven een verborgen onderrand), loopt door tot de contour
  const verleng = (p: Punt, r: Punt): Punt => {
    if (!binnenVeelhoek(u.contour, p.x + (p.x - r.x) * 1e-6, p.y + (p.y - r.y) * 1e-6)) return p;
    let best: Punt = p;
    let bestT = Infinity;
    u.contour.forEach((a, i) => {
      const b = u.contour[(i + 1) % u.contour.length]!;
      const s = snijpunt(p, { x: p.x + (p.x - r.x), y: p.y + (p.y - r.y) }, a, b);
      if (s && s[0]! > EPS && s[1]! > -EPS && s[1]! < 1 + EPS && s[0]! < bestT) {
        bestT = s[0]!;
        best = { x: p.x + (p.x - r.x) * s[0]!, y: p.y + (p.y - r.y) * s[0]! };
      }
    });
    return best;
  };
  // BR1, O1 (plan 0.8.1, N56): een vouwlijn die vlak bij de punt van een inkeping stopt (een boog in stukjes van 10°,
  // een verstekinkeping op een hoek: de punt ligt t voorbij de vouwlijn), loopt niet door over het hele vel. Het eind
  // krijgt een snede naar die punt: zo is elke omslag een eigen paneel, en blijft het vlak één paneel.
  const BIJ_PUNT = 5;
  // BK4: de inkepingen binnen de contour (op de bissectrice van een hoek, tot t van het hoekpunt) zijn sneden
  // VN3 (stap J): een gesloten ring van sneden binnen de contour (het vooraf uitgesneden gat van een spiegel) deelt het
  // vel niet op: het vel blijft één paneel, zoals bij de randen van een gat (OP6)
  const ring = new Set<Lijn>(gatRingen(u).flatMap((r) => r.lijnen));
  for (const s of u.sneden ?? []) if (!ring.has(s)) lijnen.push({ van: s.van, naar: s.naar, vouw: false });
  // V996: de omslag aan elke kant van een overgang is een eigen paneel
  for (const s of u.overgangen ?? []) lijnen.push({ van: s.van, naar: s.naar, vouw: false });
  // (de inkeping op een hoek (BK4) deelt het hoekvak in twee driehoekjes: het ene gaat met de omslag tegen HW om de kop van HW, het andere
  // ligt dubbel daarop. Een heel hoekvak stak met 15 × 2 door de rand van de bodem, BC3x)
  if (u.overgangen) for (const s of u.sneden ?? []) {
    const hoek = u.vouwlijnen.flatMap((l) => [l.van, l.naar]).find((p) => { const d = Math.hypot(p.x - s.naar.x, p.y - s.naar.y); return d > EPS && d < 5; });
    if (hoek && Math.abs(s.van.x - s.naar.x) > EPS && Math.abs(s.van.y - s.naar.y) > EPS) lijnen.push({ van: s.naar, naar: hoek, vouw: true });
  }
  const puntBij = (p: Punt): Punt | undefined => {
    let best: Punt | undefined;
    let d = BIJ_PUNT;
    for (const q of (u.sneden ?? []).filter((s) => !ring.has(s)).flatMap((s) => [s.van, s.naar])) {
      const a = Math.hypot(q.x - p.x, q.y - p.y);
      if (a > EPS && a <= d) {
        d = a;
        best = q;
      }
    }
    return best;
  };
  const eind = (p: Punt, r: Punt): Punt => {
    // GP3, BK4 (stap K): een vouwlijn die op het eind van een gatrand stopt (de bovenrand naast een halve maan) loopt
    // niet door: daarachter ligt de boog (het punt erna ligt op de rand van de contour)
    if ((u.gatRanden ?? []).some((g) => Math.hypot(g.van.x - p.x, g.van.y - p.y) < EPS || Math.hypot(g.naar.x - p.x, g.naar.y - p.y) < EPS)) return p;
    // (op de contour: klaar)
    if (!binnenVeelhoek(u.contour, p.x + (p.x - r.x) * 1e-6, p.y + (p.y - r.y) * 1e-6)) return p;
    // N50 (V14): een vouwlijn die op het eind van een snede eindigt (de zijrand van de klep op de snede langs de naad),
    // loopt niet door: de snede is het eind van het paneel. Alleen bij een kruis met een klep (u.basis): bij de
    // inkepingen van een opening (BK1) loopt de vouwlijn wel door.
    if ((u.basis || u.methode === "strook") && (u.sneden ?? []).some((x) => Math.hypot(x.van.x - p.x, x.van.y - p.y) < EPS || Math.hypot(x.naar.x - p.x, x.naar.y - p.y) < EPS)) return p;
    const q = puntBij(p);
    const ver = verleng(p, r);
    if (!q) return ver;
    // Alleen bij een inspringende rand (een uitsparing, de boog): daar loopt de verlengde vouwlijn het vlak in, ver
    // voorbij de omslag. Op een gewone (bolle) hoek stopt hij na één omslagbreedte op de contour: dat blijft zo (het
    // hoekje hoort bij de omslag en gaat mee om de hoek).
    const hoek = (u.sneden ?? []).find((s) => Math.hypot(s.naar.x - q.x, s.naar.y - q.y) < EPS || Math.hypot(s.van.x - q.x, s.van.y - q.y) < EPS);
    const totHoek = hoek ? Math.max(Math.hypot(hoek.van.x - p.x, hoek.van.y - p.y), Math.hypot(hoek.naar.x - p.x, hoek.naar.y - p.y)) : Math.hypot(q.x - p.x, q.y - p.y);
    if (Math.hypot(ver.x - p.x, ver.y - p.y) <= 1.25 * totHoek) return ver;
    lijnen.push({ van: p, naar: q, vouw: false });
    return p;
  };
  // H30, OP6 (stap I): de randen van een gat delen het vel bij het plakken niet op (het vel ligt over het gat)
  const zelfde = (a: Lijn, b: Lijn) => (Math.hypot(a.van.x - b.van.x, a.van.y - b.van.y) < 0.01 && Math.hypot(a.naar.x - b.naar.x, a.naar.y - b.naar.y) < 0.01) || (Math.hypot(a.van.x - b.naar.x, a.van.y - b.naar.y) < 0.01 && Math.hypot(a.naar.x - b.van.x, a.naar.y - b.van.y) < 0.01);
  const gatRand = (l: Lijn) => (u.gatRanden ?? []).some((g) => zelfde(g, l));
  for (const l of u.vouwlijnen) if (!gatRand(l)) lijnen.push({ van: eind(l.van, l.naar), naar: eind(l.naar, l.van), vouw: true });
  for (const l of u.hulpvouwen) lijnen.push({ van: eind(l.van, l.naar), naar: eind(l.naar, l.van), vouw: true, hulp: true });
  // knippunten per lijn: snijpunten met andere lijnen en eindpunten op de lijn
  const knippen = lijnen.map(() => [0, 1]);
  for (let i = 0; i < lijnen.length; i++) {
    const L = lijnen[i]!;
    for (let j = 0; j < lijnen.length; j++) {
      if (i === j) continue;
      const M = lijnen[j]!;
      const s = snijpunt(L.van, L.naar, M.van, M.naar);
      if (s && s[0]! > EPS && s[0]! < 1 - EPS && s[1]! > -EPS && s[1]! < 1 + EPS) knippen[i]!.push(s[0]!);
      for (const e of [M.van, M.naar]) {
        const t = opLijn(L.van, L.naar, e);
        if (t !== null && t > EPS && t < 1 - EPS) knippen[i]!.push(t);
      }
    }
  }
  const punten: Punt[] = [];
  const sleutel = new Map<string, number>();
  const idx = (p: Punt) => {
    // punten binnen 0,01 mm zijn hetzelfde punt (rekenruis van de uitslag)
    const k = `${Math.round(p.x * 100)},${Math.round(p.y * 100)}`;
    let i = sleutel.get(k);
    if (i === undefined) {
      i = punten.length;
      punten.push(p);
      sleutel.set(k, i);
    }
    return i;
  };
  const randen = new Map<string, Rand>();
  lijnen.forEach((L, i) => {
    const ts = [...new Set(knippen[i]!.map((t) => Math.round(t * 1e7) / 1e7))].sort((a, b) => a - b);
    for (let k = 0; k + 1 < ts.length; k++) {
      const p = { x: L.van.x + (L.naar.x - L.van.x) * ts[k]!, y: L.van.y + (L.naar.y - L.van.y) * ts[k]! };
      const q = { x: L.van.x + (L.naar.x - L.van.x) * ts[k + 1]!, y: L.van.y + (L.naar.y - L.van.y) * ts[k + 1]! };
      const a = idx(p);
      const b = idx(q);
      if (a === b) continue;
      const s = a < b ? `${a}-${b}` : `${b}-${a}`;
      const oud = randen.get(s);
      // een vouwlijn op de contour is geen vouw
      if (oud) oud.vouw = oud.vouw && L.vouw;
      else randen.set(s, { a: Math.min(a, b), b: Math.max(a, b), vouw: L.vouw, ...(L.hulp ? { hulp: true } : {}) });
    }
  });
  // losse uiteinden weghalen (een vouwlijn die in een paneel stopt)
  let lijst = [...randen.values()];
  for (;;) {
    const graad = new Map<number, number>();
    for (const r of lijst) {
      graad.set(r.a, (graad.get(r.a) ?? 0) + 1);
      graad.set(r.b, (graad.get(r.b) ?? 0) + 1);
    }
    const rest = lijst.filter((r) => (graad.get(r.a) ?? 0) > 1 && (graad.get(r.b) ?? 0) > 1);
    if (rest.length === lijst.length) break;
    lijst = rest;
  }
  // halve randen: bij elk punt de uitgaande randen op hoek gesorteerd
  const uit = new Map<number, number[]>();
  for (const r of lijst) {
    uit.set(r.a, [...(uit.get(r.a) ?? []), r.b]);
    uit.set(r.b, [...(uit.get(r.b) ?? []), r.a]);
  }
  const hoek = (a: number, b: number) => Math.atan2(punten[b]!.y - punten[a]!.y, punten[b]!.x - punten[a]!.x);
  for (const [a, lijstB] of uit) lijstB.sort((x, y) => hoek(a, x) - hoek(a, y));
  const bezocht = new Set<string>();
  const gebieden: number[][] = [];
  for (const r of lijst) {
    for (const [a0, b0] of [[r.a, r.b], [r.b, r.a]] as [number, number][]) {
      if (bezocht.has(`${a0}>${b0}`)) continue;
      const kring: number[] = [];
      let a = a0;
      let b = b0;
      for (let n = 0; n < 10000; n++) {
        bezocht.add(`${a}>${b}`);
        kring.push(a);
        // volgende: bij b, de rand direct ná de terugweg (b → a) in hoekvolgorde
        const rond = uit.get(b)!;
        const i = rond.indexOf(a);
        const c = rond[(i - 1 + rond.length) % rond.length]!;
        a = b;
        b = c;
        if (a === a0 && b === b0) break;
      }
      gebieden.push(kring);
    }
  }
  const panelenLijst: Paneel[] = [];
  const randPaneel = new Map<string, string[]>();
  let teller = 0;
  for (const g of gebieden) {
    const p = g.map((i) => punten[i]!);
    if (Math.abs(oppervlak2(p)) < 1e-3) continue;
    const m = binnenPunt(p);
    if (!binnenVeelhoek(u.contour, m.x, m.y)) continue;
    // het buitengebied heeft de andere draairichting dan de rest: weg als het (bijna) de hele contour omvat
    if (gebieden.length > 2 && Math.abs(oppervlak2(p)) > Math.abs(oppervlak2(u.contour)) * 0.999) continue;
    const id = `p${teller++}`;
    panelenLijst.push({ id, punten: p });
    g.forEach((a, i) => {
      const b = g[(i + 1) % g.length]!;
      const s = a < b ? `${a}-${b}` : `${b}-${a}`;
      randPaneel.set(s, [...(randPaneel.get(s) ?? []), id]);
    });
  }
  // dubbele panelen (zelfde gebied in beide draairichtingen) weghalen
  const uniek: Paneel[] = [];
  const gezien = new Set<string>();
  for (const p of panelenLijst) {
    const k = p.punten.map((q) => `${Math.round(q.x * 100)},${Math.round(q.y * 100)}`).sort().join("|");
    if (gezien.has(k)) continue;
    gezien.add(k);
    uniek.push(p);
  }
  const ids = new Set(uniek.map((p) => p.id));
  const scharnieren: { a: string; b: string; van: Punt; naar: Punt; hulp?: boolean }[] = [];
  for (const r of lijst) {
    if (!r.vouw) continue;
    const s = `${r.a}-${r.b}`;
    const bij = [...new Set(randPaneel.get(s) ?? [])].filter((x) => ids.has(x));
    if (bij.length === 2) scharnieren.push({ a: bij[0]!, b: bij[1]!, van: punten[r.a]!, naar: punten[r.b]!, ...(r.hulp ? { hulp: true } : {}) });
  }
  return { panelen: uniek, scharnieren };
}

// ------------------------------------------------------------------ plaatsen en vouwen

/** Een convex lichaam als vlakken (normaal, waarde): binnen als n·p ≤ c voor elk vlak. */
export interface Lichaam {
  vlakken: { n: Vec3; c: number }[];
  /** Een prisma met een inspringende rand: de omtrek in het vlak van de kap (assen e1, e2) en de twee kappen. */
  omtrek?: { e1: Vec3; e2: Vec3; punten: Punt[]; kappen: { n: Vec3; c: number }[]; min: Punt; max: Punt };
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kruis = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

export function lichaamVan(b: Blok3D): Lichaam {
  const vl = vlakkenVan(b);
  const uit: Lichaam = { vlakken: vl.map((v) => ({ n: v.normaal, c: dot(v.normaal, v.punten[0]!) })) };
  // BC19 (N56): een plaat met een inspringende rand (de boog van de kap van D7) is geen bolle vorm: de vlakken van de
  // boog snijden de plaat zelf. Daar telt de omtrek van de plaat in zijn eigen vlak.
  if (vormVan(b).prisma && vl.length > 2) {
    const pts = vl[0]!.punten;
    const n = vl[0]!.normaal;
    const e1 = norm([pts[1]![0] - pts[0]![0], pts[1]![1] - pts[0]![1], pts[1]![2] - pts[0]![2]]);
    const e2 = norm(kruis(n, e1));
    const p2 = pts.map((p) => ({ x: dot(p, e1), y: dot(p, e2) }));
    let plus = 0;
    let minT = 0;
    for (let i = 0; i < p2.length; i++) {
      const [p, q, r] = [p2[i]!, p2[(i + 1) % p2.length]!, p2[(i + 2) % p2.length]!];
      const k = (q.x - p.x) * (r.y - q.y) - (q.y - p.y) * (r.x - q.x);
      if (k > 1e-6) plus++;
      else if (k < -1e-6) minT++;
    }
    if (plus && minT) uit.omtrek = { e1, e2, punten: p2, kappen: uit.vlakken.slice(0, 2), min: { x: Math.min(...p2.map((q) => q.x)), y: Math.min(...p2.map((q) => q.y)) }, max: { x: Math.max(...p2.map((q) => q.x)), y: Math.max(...p2.map((q) => q.y)) } };
  }
  return uit;
}

/**
 * Afstand van een punt tot het skelet: buiten = afstand, binnen = 3 × de diepte (straf).
 * Stap H (0.9.5, RS2): een lichaam dat al verder ligt dan het beste (een van zijn vlakken, of de rechthoek om zijn omtrek)
 * wordt overgeslagen. De uitkomst is dezelfde (G15); een bakje met een duimuitsparing rekende vier keer zo lang.
 */
function afstand(p: Vec3, lichamen: Lichaam[]): number {
  let best = Infinity;
  for (const l of lichamen) {
    let sd: number;
    if (l.omtrek) {
      const { e1, e2, punten, kappen } = l.omtrek;
      const [x, y] = [dot(p, e1), dot(p, e2)];
      const { min, max } = l.omtrek;
      if (Math.max(min.x - x, x - max.x, min.y - y, y - max.y, dot(kappen[0]!.n, p) - kappen[0]!.c, dot(kappen[1]!.n, p) - kappen[1]!.c) > best + 1e-9) continue;
      // (RS2: Math.hypot alleen voor een rand die volgens het kwadraat de dichtste kan zijn; de marge van 1e-9 is veel
      // groter dan de afronding, dus de kleinste is dezelfde)
      let rand = Infinity;
      let grens = Infinity;
      for (let i = 0, j = 1; i < punten.length; i++, j++) {
        const a = punten[i]!;
        const c = punten[j === punten.length ? 0 : j]!;
        const dx = c.x - a.x;
        const dy = c.y - a.y;
        const s = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1)));
        const vx = x - a.x - s * dx;
        const vy = y - a.y - s * dy;
        const k = vx * vx + vy * vy;
        if (k > grens) continue;
        rand = Math.min(rand, Math.hypot(vx, vy));
        grens = Math.min(grens, k * (1 + 1e-9) + 1e-18);
      }
      // SD14 g (0.9.5, stap F, RS2): Math.max één voor één, zonder een lijst per punt; Math.max(a, b, c) is
      // Math.max(Math.max(a, b), c), ook bij NaN en ±0 (G15)
      sd = binnenVeelhoek(punten, x, y) ? -rand : rand;
      for (const v of kappen) sd = Math.max(sd, dot(v.n, p) - v.c);
    } else {
      sd = -Infinity;
      for (const v of l.vlakken) {
        sd = Math.max(sd, dot(v.n, p) - v.c);
        if (sd > best) break;
      }
    }
    best = Math.min(best, sd >= 0 ? sd : -3 * sd);
  }
  return best;
}

/** Van een punt van de uitslag (x, y) naar het eigen vlak van het papier (x, 0, y). */
export const lokaal = (p: Punt): Vec3 => [p.x, 0, p.y];

/** AZ7/H23: de draaihoeken die een paneel kan maken (15°-stappen en de hoeken van een n-hoek). */
const HOEKEN = (() => {
  const h = new Set<number>([0]);
  for (let k = 1; k <= 12; k++) h.add(k * 15).add(-k * 15);
  for (let n = 5; n <= 12; n++) {
    h.add(360 / n).add(-360 / n);
    h.add(180 - 360 / n).add(-(180 - 360 / n));
  }
  return [...h].map((x) => (x * Math.PI) / 180);
})();

export interface Geplaatst {
  paneel: Paneel;
  ouder?: string;
  /** Van het vlak van het papier naar de wereld, plat (fase 0) en gevouwen. */
  plat: Mat;
  gevouwen: Mat;
  /** Scharnierlijn (uitslag) naar de ouder en de hoek. */
  scharnier?: { van: Punt; naar: Punt };
  hoek: number;
  diepte: number;
}

/**
 * H30, OP6, OP7 (stap I): het papier gaat over een gat of uitsparing heen; het wordt pas daarna ingesneden (buiten) of
 * na het drogen afgesneden (binnen, V93). Bij het vouwen is een plaat met een gat dus één dichte plaat: de blokken met
 * hetzelfde `stuk` worden één blok (hun omhulling) met de zijden van die blokken samen.
 */
function heleStukken(skelet: Blok3D[], zijden: VlakIndexen): { skelet: Blok3D[]; zijden: VlakIndexen } {
  // H27.27, BE5 (0.9.4): de lagen van een plateau zijn na het lijmen één plaat (groep "plateau", modulair/module/plateau.ts):
  // voor het bekleden één doos van n × t, met het gat van de bolle stukken (VV4) erin
  // (alleen als het vlak meer lagen raakt: het bedvel ligt op de onderste laag alleen, in de bodem van het bed)
  // (H27.31, ZN2, V602, 0.9.6: ook de drie lagen van een arm van de zwenkniveaus: "ZA.voor1.2")
  const laagRe = (b: Blok3D) => (b.groep === "arm" ? /^(.+)\.(\d+)$/.exec(b.id) : b.groep === "plateau" ? /^(.+)\.laag(\d+)(\.\d+)?(-v\d+)?$/.exec(b.id) : null);
  const geraakt = new Map<string, Set<string>>();
  for (const b of skelet) {
    const l = laagRe(b);
    if (l && zijden.get(b.id)?.size) geraakt.set(`${l[1]}${l[3] ?? ""}`, new Set([...(geraakt.get(`${l[1]}${l[3] ?? ""}`) ?? []), l[2]!]));
  }
  const laagVan = (b: Blok3D) => {
    const l = laagRe(b);
    return l && (geraakt.get(`${l[1]}${l[3] ?? ""}`)?.size ?? 0) > 1 ? ([l[0], l[1], l[3]] as const) : null;
  };
  const stukVan = (b: Blok3D) => {
    const l = laagVan(b);
    return l ? `${l[1]}${l[2] ?? ""}.lagen` : b.stuk;
  };
  if (!skelet.some((b) => stukVan(b))) return { skelet, zijden };
  const stukken = new Map<string, Blok3D[]>();
  const uit: Blok3D[] = [];
  for (const b of skelet) {
    const st = stukVan(b);
    if (!st) uit.push(b);
    else stukken.set(st, [...(stukken.get(st) ?? []), b]);
  }
  const z = new Map(zijden);
  for (const [id, delen] of stukken) {
    const min: Vec3 = [0, 1, 2].map((k) => Math.min(...delen.map((d) => d.min[k]!))) as Vec3;
    const max: Vec3 = [0, 1, 2].map((k) => Math.max(...delen.map((d) => d.max[k]!))) as Vec3;
    // H27.27, VV4, V386 (0.9.4): de bolle stukken rond een vrij gat (prisma's) worden ook één doos; hun vlaknummers
    // (de zijden van een prisma) worden die van de doos met dezelfde richting. Zonder prisma's niets anders (G22).
    // V429 (stap G, O-094-10): de stukken van een plateau-laag met een prisma in hun vorm (de rechte stukken rond een
    // rechthoekige uitsnede, de laag omgekeerd): wijst een vlaknummer van een stuk op de samengevoegde doos (hieronder)
    // een andere kant op dan op het stuk (het vel kwam op de zijkant), dan de vlaknummers als bij de bolle stukken.
    // Wijzen ze dezelfde kant op, dan blijft het zoals het was.
    // (alleen een vel zonder rand in het gat: zijn vlakken liggen alle plat, ±y; een vel met een rand in een bolle
    // uitsnede houdt zijn stand)
    const zoalsDoos = (doos: Blok3D) => {
      const opDoos = new Map(vlakkenVan(doos).map((v) => [v.index, v.normaal]));
      const plaat = delen.filter((d) => zijden.get(d.id)?.size && d.groep === "plateau" && d.vorm?.prisma);
      const vlakken = plaat.flatMap((d) => vlakkenVan(d).filter((v) => zijden.get(d.id)!.has(v.index)));
      if (vlakken.length === 0 || vlakken.some((v) => Math.abs(v.normaal[1]) < 0.999)) return true;
      return vlakken.every((v) => {
        const w = opDoos.get(v.index);
        return !!w && w[0] * v.normaal[0] + w[1] * v.normaal[1] + w[2] * v.normaal[2] > 0.999;
      });
    };
    const { stuk: _stuk, vorm: _vorm, ...rest } = delen[0]!;
    void _stuk;
    // VN3 (stap J): een gedraaide plaat (de klep, omgedraaid): de vormen van de stukken samen, met hun ene matrix (niet
    // de vorm van het eerste stuk alleen)
    const vormen = delen.map((d) => d.vorm);
    const zelfde = vormen.every((v) => v && v.matrix.every((w, i) => Math.abs(w - vormen[0]!.matrix[i]!) < 1e-9) && !v.prisma);
    const vorm = vormen[0] && zelfde ? { min: [0, 1, 2].map((k) => Math.min(...vormen.map((v) => v!.min[k]!))) as Vec3, max: [0, 1, 2].map((k) => Math.max(...vormen.map((v) => v!.max[k]!))) as Vec3, matrix: vormen[0].matrix } : undefined;
    const oud: Blok3D = { ...rest, id, min, max, ...(vorm ? { vorm } : {}) };
    // V438 (O-094-13): na het omdraaien of kantelen zit het prisma in vorm.prisma (transformeer); de vlaknummers van een
    // prisma betekenen op de omhulling niets: dan altijd vlak voor vlak via de normalen (de onderkant van een door-plateau
    // en van een klep met een venster met een vorm, VV6). Daarvoor lag het vel onder de plaat, met een pijl omhoog
    if (delen.some((d) => d.prisma || d.vorm?.prisma || laagVan(d)) || !zoalsDoos(oud)) {
      const { stuk: _s, vorm: _v, prisma: _p, ...los } = delen[0]!;
      void [_s, _v, _p];
      const doos: Blok3D = { ...los, id, min, max };
      const doosVlakken = vlakkenVan(doos);
      const samen = new Set<number>();
      for (const d of delen) {
        const eigen = zijden.get(d.id);
        if (!eigen) continue;
        for (const v of vlakkenVan(d)) {
          if (!eigen.has(v.index)) continue;
          const zelfde = doosVlakken.find((w) => w.normaal[0] * v.normaal[0] + w.normaal[1] * v.normaal[1] + w.normaal[2] * v.normaal[2] > 0.999);
          if (zelfde) samen.add(zelfde.index);
        }
      }
      uit.push(doos);
      if (samen.size) z.set(id, samen);
      continue;
    }
    uit.push(oud);
    const samen = new Set(delen.flatMap((d) => [...(zijden.get(d.id) ?? [])]));
    if (samen.size) z.set(id, samen);
  }
  return { skelet: uit, zijden: z };
}

/** De doelzijden van het vlak als groepen per vlak in de ruimte (een kast: alle platen samen). */
function doelGroepen(skelet: Blok3D[], zijden: VlakIndexen, apart = false): { n: Vec3; punten: Vec3[]; opp: number }[] {
  const vlakken: Vlak3[] = skelet.flatMap((b) => {
    const z = zijden.get(b.id);
    return z ? vlakkenVan(b).filter((v) => z.has(v.index)) : [];
  });
  const groepen: { n: Vec3; c: number; punten: Vec3[]; opp: number }[] = [];
  // (opp: de echte oppervlakte van de zijvlakken; de randen van wanden in één vlak hebben een grote omhulling)
  const oppVan = (q: Vec3[]) => {
    let c: Vec3 = [0, 0, 0];
    for (let i = 0; i < q.length; i++) c = [0, 1, 2].map((k) => c[k]! + kruis(q[i]!, q[(i + 1) % q.length]!)[k]!) as Vec3;
    return Math.hypot(...c) / 2;
  };
  for (const v of vlakken) {
    const c = dot(v.normaal, v.punten[0]!);
    // H17.7 (STOP 2): apart: elk zijvlak een eigen doel (een driehoek op DD, niet op DD met de randen van de wanden)
    const g = apart ? undefined : groepen.find((x) => dot(x.n, v.normaal) > 0.999 && Math.abs(x.c - c) < 0.5);
    if (g) {
      g.punten.push(...v.punten);
      g.opp += oppVan(v.punten);
    } else groepen.push({ n: v.normaal, c, punten: [...v.punten], opp: oppVan(v.punten) });
  }
  return groepen;
}

/**
 * V438 (O-094-13): het midden van elk gat van het vel (het gemiddelde van de punten van zijn ring). Alleen een midden dat
 * in zijn ring ligt: een holle vorm (een ingelezen veelhoek) geeft geen midden, en dus geen straf (geen gespiegelde stand).
 */
function gatMiddens(u: Uitslagdeel): Punt[] {
  return gatRingen(u)
    .map((g) => ({ g, c: g.punten.reduce((a, q) => ({ x: a.x + q.x / g.punten.length, y: a.y + q.y / g.punten.length }), { x: 0, y: 0 }) }))
    .filter(({ g, c }) => binnenVeelhoek(g.punten, c.x, c.y))
    .map(({ c }) => c);
}

/** Het basispaneel op zijn zijde van het skelet: de groep en de stand die het best passen. */
function plaatsBasis(basis: Paneel, groepen: { n: Vec3; punten: Vec3[]; opp?: number }[], skelet: Blok3D[], binnen: boolean, voorkeur?: Vec3, doel: Blok3D[] = skelet, gatRand?: { punten: Punt[]; stukken: Blok3D[]; middens?: Punt[] }): { score: number; m: Mat }[] {
  const alle: { score: number; m: Mat }[] = [];
  const xs = basis.punten.map((p) => p.x);
  const ys = basis.punten.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs);
  const h = Math.max(...ys) - Math.min(...ys);
  const c2 = { x: (Math.max(...xs) + Math.min(...xs)) / 2, y: (Math.max(...ys) + Math.min(...ys)) / 2 };
  let best: { score: number; m: Mat } | null = null;
  const kandidaten = groepen.length ? groepen : [{ n: [0, -1, 0] as Vec3, punten: skelet.flatMap((b) => vlakkenVan(b).flatMap((v) => v.punten)) }];
  // KH2b: is er een bodem: één zijvlak van het karton naar boven, ten minste half zo groot als het paneel? (een groep
  // telt niet: de bovenranden van een kraag liggen samen ook in één vlak)
  const vlakOpp = (q: Vec3[]) => {
    let c: Vec3 = [0, 0, 0];
    for (let i = 0; i < q.length; i++) c = [0, 1, 2].map((k) => c[k]! + kruis(q[i]!, q[(i + 1) % q.length]!)[k]!) as Vec3;
    return Math.hypot(...c) / 2;
  };
  // H23 (STOP 2): het paneel ligt met zijn echte vorm op de zijde, niet alleen met zijn omhullende rechthoek (een
  // driehoek in een vierkant: de verkeerde helft ligt in de lucht): de gemiddelde afstand van zijn punten tot het karton
  // (alleen de platen die dit vel bekleedt: een driehoek past ook op de DD van de andere helft)
  const lichamen = doel.map(lichaamVan);
  const cb = basis.punten.reduce((a, r) => ({ x: a.x + r.x / basis.punten.length, y: a.y + r.y / basis.punten.length }), { x: 0, y: 0 });
  // (alleen punten van het paneel zelf: bij een inspringende rand, de boog van D7, valt een punt naar het midden toe
  // in de uitsparing)
  const monsters0 = [...basis.punten.map((q) => ({ x: q.x + (cb.x - q.x) * 0.15, y: q.y + (cb.y - q.y) * 0.15 })), cb];
  const inPaneel = monsters0.filter((q) => binnenVeelhoek(basis.punten, q.x, q.y));
  const monsters = inPaneel.length >= 3 ? inPaneel : monsters0;
  const naast = (m: Mat) => monsters.reduce((s0, q) => s0 + afstand(matPunt(m, lokaal(q)), lichamen), 0) / monsters.length;
  // VN3 (stap J): een vel met een gat (de spiegel) ligt met de rand van zijn gat op het karton van de plaat met gat (de
  // stukken): een rechthoekig vel past in twee standen even goed, maar bij een venster uit het midden alleen in één
  const stukLichamen = (gatRand?.stukken ?? []).map(lichaamVan);
  const gatNaast = (m: Mat) => (gatRand && stukLichamen.length ? gatRand.punten.reduce((s0, q) => s0 + afstand(matPunt(m, lokaal(q)), stukLichamen), 0) : 0);
  // V438 (O-094-13): het midden van een gat van het vel ligt boven het gat van de plaat, niet op karton (VN3 kijkt alleen
  // 0,5 buiten het gat, en het gat van het vel is 1 groter rondom, V367: in 0° en 180° lagen die punten allebei op karton,
  // en het gat lag gespiegeld). Alleen stukken met een vorm (bolle stukken, V386; 0.9.4): een rechthoekig venster niet (G22)
  const metVorm = (gatRand?.stukken ?? []).some((b) => !!vormVan(b).prisma);
  const gatDicht = (m: Mat) => (metVorm && gatRand?.middens ? gatRand.middens.filter((q) => afstand(matPunt(m, lokaal(q)), stukLichamen) < 0.5).length : 0);
  const heeftBodem = binnen && skelet.some((bl) => vlakkenVan(bl).some((v) => dot(v.normaal, [0, 1, 0]) > 0.9 && vlakOpp(v.punten) >= 0.5 * w * h));
  for (const g of kandidaten) {
    // assen in het vlak van de groep
    const n = g.n;
    const hulp: Vec3 = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const e1 = norm(kruis(hulp, n));
    const e2 = norm(kruis(n, e1));
    const stelsel = (f1: Vec3, f2: Vec3) => {
      const u = g.punten.map((p) => dot(p, f1));
      const v = g.punten.map((p) => dot(p, f2));
      const midden: Vec3 = [0, 1, 2].map((i) => f1[i]! * (Math.max(...u) + Math.min(...u)) / 2 + f2[i]! * (Math.max(...v) + Math.min(...v)) / 2 + n[i]! * dot(n, g.punten[0]!)) as Vec3;
      return { e1: f1, e2: f2, gw: Math.max(...u) - Math.min(...u), gh: Math.max(...v) - Math.min(...v), midden };
    };
    const stelsels = [stelsel(e1, e2)];
    // BR1, N56 (BC19): de zijvlakken van de doelplaten in dit vlak. Ligt een plaat gedraaid in het vlak (een open deur
    // van D2), dan ligt het paneel langs de randen van de plaat, niet langs de assen van de tafel.
    const zijvlakken = doel.flatMap((bl) => vlakkenVan(bl)).filter((vl) => dot(vl.normaal, n) > 0.999 && Math.abs(dot(n, vl.punten[0]!) - dot(n, g.punten[0]!)) < 0.5);
    for (const vl of zijvlakken) {
      for (let i = 0; i < vl.punten.length; i++) {
        const p = vl.punten[i]!;
        const q = vl.punten[(i + 1) % vl.punten.length]!;
        const d: Vec3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]];
        if (Math.hypot(...d) < 20) continue;
        const f1 = norm(d);
        if (stelsels.some((s0) => Math.abs(dot(f1, s0.e1)) > 0.999 || Math.abs(dot(f1, s0.e1)) < 0.02)) continue;
        if (stelsels.length < 4) stelsels.push(stelsel(f1, norm(kruis(n, f1))));
      }
    }
    // De vorm van de plaat telt mee (een plaat met een uitsparing, een driehoek): het deel van het best gedekte
    // zijvlak dat niet onder het paneel ligt. Een gespiegeld vel dekt de plaat naast de uitsparing niet.
    // (alleen als het paneel of het zijvlak geen rechthoek is: bij twee rechthoeken zegt de maat al genoeg)
    const monstersVan = zijvlakken
      .filter((vl) => basis.punten.length !== 4 || vl.punten.length !== 4)
      .map((vl) => {
        const a2 = vl.punten.map((p) => ({ x: dot(p, e1), y: dot(p, e2) }));
        const [x0, x1] = [Math.min(...a2.map((p) => p.x)), Math.max(...a2.map((p) => p.x))];
        const [y0, y1] = [Math.min(...a2.map((p) => p.y)), Math.max(...a2.map((p) => p.y))];
        const uit: Vec3[] = [];
        const N = 14;
        const h0 = dot(n, vl.punten[0]!);
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const x = x0 + ((i + 0.5) / N) * (x1 - x0);
          const y = y0 + ((j + 0.5) / N) * (y1 - y0);
          if (binnenVeelhoek(a2, x, y)) uit.push([0, 1, 2].map((k) => e1[k]! * x + e2[k]! * y + n[k]! * h0) as Vec3);
        }
        return uit;
      })
      .filter((l) => l.length > 0);
    const ongedekt = (ax: Vec3, bz: Vec3, mm: Mat): number => {
      if (!monstersVan.length) return 0;
      const T: Vec3 = [mm[3], mm[7], mm[11]];
      return Math.min(...monstersVan.map((l) => l.filter((p) => !binnenVeelhoek(basis.punten, dot(ax, [p[0] - T[0], p[1] - T[1], p[2] - T[2]]), dot(bz, [p[0] - T[0], p[1] - T[1], p[2] - T[2]]))).length / l.length));
    };
    for (const [a, b, ga, gb, midden] of stelsels.flatMap((s0) => [
      [s0.e1, s0.e2, s0.gw, s0.gh, s0.midden],
      [s0.e2, s0.e1, s0.gh, s0.gw, s0.midden],
    ]) as [Vec3, Vec3, number, number, Vec3][]) {
      for (const sa of [1, -1]) {
        for (const sb of [1, -1]) {
          const ax: Vec3 = [a[0] * sa, a[1] * sa, a[2] * sa];
          const bz: Vec3 = [b[0] * sb, b[1] * sb, b[2] * sb];
          const score = Math.abs(w - ga) + Math.abs(h - gb);
          // lokaal: x → ax, z → bz, y → bz × ax (rechtshandig); het papier ligt op de zijde (scharnieren precies op de ribben)
          const ny = kruis(bz, ax);
          const plaats: Vec3 = [0, 1, 2].map((i) => midden[i]!) as Vec3;
          const m: Mat = [ax[0], ny[0], bz[0], 0, ax[1], ny[1], bz[1], 0, ax[2], ny[2], bz[2], 0];
          const t = matPunt(m, lokaal(c2));
          const mm: Mat = [m[0], m[1], m[2], plaats[0] - t[0], m[4], m[5], m[6], plaats[1] - t[1], m[8], m[9], m[10], plaats[2] - t[2]];
          // de lijmkant (lokaal ±y) wijst naar het karton: kies de spiegeling waarbij y van het karton af wijst
          // H25.6 (AR3): bij gelijke groepen de groep aan de kant van de voorkeur (de kant naar de kijker)
          // KH2b (STOP 2): binnen ligt het grootste paneel (de bodem van het kruis) op de zijde die naar boven wijst: de
          // bodem van een bak, de achterwand van een gekantelde kast (anders wint een even grote zijwand)
          const boven = heeftBodem && dot(n, [0, 1, 0]) < 0.9 ? 50 : 0;
          // KH2b (STOP 2): een groep die vooral uit randen bestaat (de voorranden van een gekantelde kast) is geen zijde
          // (de echte oppervlakte van het paneel: een driehoek vult de helft van zijn omhulling)
          const rand = (g.opp ?? Infinity) < 0.5 * Math.abs(oppervlak2(basis.punten)) ? 30 : 0;
          const s = score + boven + rand + naast(mm) + 10 * gatNaast(mm) + 10 * gatDicht(mm) + 2 * ongedekt(ax, bz, mm) + (dot(ny, n) > 0 ? 0 : 1e-3) - (voorkeur ? 2e-4 * dot(n, voorkeur) : 0);
          alle.push({ score: s, m: mm });
          if (!best || s < best.score - 1e-9) best = { score: s, m: mm };
          // HS18 (bouwplan 0.8.8): een plaat die geen rechthoek is (de T van een aanslag met uitstek) en een paneel dat
          // smaller is dan haar omhulling: het paneel ligt ook tegen een rand van de omhulling, niet alleen in het
          // midden (daar ligt het deels in de lucht). Alleen als zo'n stand duidelijk beter past (0,5).
          if (monstersVan.length && (ga - w > 0.5 || gb - h > 0.5)) {
            const da = Math.max(0, (ga - w) / 2);
            const db = Math.max(0, (gb - h) / 2);
            for (const [fa, fb] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]] as const) {
              if ((fa && da < 0.25) || (fb && db < 0.25)) continue;
              const sch: Vec3 = [0, 1, 2].map((i) => ax[i]! * fa * da + bz[i]! * fb * db) as Vec3;
              const m2: Mat = mm.map((x0, i) => (i === 3 ? x0 + sch[0] : i === 7 ? x0 + sch[1] : i === 11 ? x0 + sch[2] : x0)) as unknown as Mat;
              const s2 = score + boven + rand + naast(m2) + 10 * gatNaast(m2) + 10 * gatDicht(m2) + 2 * ongedekt(ax, bz, m2) + (dot(ny, n) > 0 ? 0 : 1e-3) - (voorkeur ? 2e-4 * dot(n, voorkeur) : 0) + 1e-3;
              if (s2 > s - 0.5) continue;
              alle.push({ score: s2, m: m2 });
              if (s2 < best.score - 1e-9) best = { score: s2, m: m2 };
            }
          }
        }
      }
    }
  }
  void binnen;
  // de beste eerst (bij gelijke score de volgorde van de kandidaten)
  return [best!, ...alle.filter((x) => x !== best).sort((a, b) => a.score - b.score)];
}

/** Vouwt alle panelen: breedte-eerst vanaf het basispaneel, elke vouw de hoek die het best op het skelet past. */
export function vouw(u: Uitslagdeel, skelet0: Blok3D[], zijden0: VlakIndexen, soort: VouwSoort, t: number, kiesBasis?: (panelen: Paneel[]) => Paneel | undefined, voorkeur?: Vec3, opWanden: boolean | number = false, mis?: (g: Geplaatst[]) => number, armOpWand = false): Geplaatst[] {
  const { skelet, zijden } = heleStukken(skelet0, zijden0);
  const opties0 = { t };
  const { panelen: lijst, scharnieren } = panelen(u);
  if (lijst.length === 0) return [];
  // (RS2: de platen met een inspringende rand achteraan: de andere geven dan al een grens; de kleinste afstand hangt niet van
  // de volgorde af)
  const alle = skelet.map(lichaamVan);
  const lichamen = [...alle.filter((l) => !l.omtrek), ...alle.filter((l) => l.omtrek)];
  const opp = (p: Paneel) => Math.abs(oppervlak2(p.punten));
  // het basispaneel: het grootste (een strook: de grootste volle wand)
  let basis = [...lijst].sort((a, b) => opp(b) - opp(a))[0]!;
  if (soort === "strook" || soort === "veelhoekKraag") {
    const hoogte = (p: Paneel) => Math.max(...p.punten.map((q) => q.y)) - Math.min(...p.punten.map((q) => q.y));
    const max = Math.max(...lijst.map(hoogte));
    basis = lijst.filter((p) => hoogte(p) > max - 0.5).sort((a, b) => opp(b) - opp(a))[0] ?? basis;
  }
  // H5, BR1 (plan 0.8.1, P3): het binnenvel begint op de bodem: het paneel in het midden van het vel. Bij een smalle,
  // hoge bak (Hi > Wi: de pennenbak) is een wandpaneel groter dan het bodempaneel; het grootste paneel is dan een wand.
  if (soort === "binnen") {
    const cx = (Math.min(...u.contour.map((q) => q.x)) + Math.max(...u.contour.map((q) => q.x))) / 2;
    const cy = (Math.min(...u.contour.map((q) => q.y)) + Math.max(...u.contour.map((q) => q.y))) / 2;
    const midden = lijst.find((p) => binnenVeelhoek(p.punten, cx, cy));
    // (een binnenkruis: altijd; bij een diepe, smalle romp is de bodem kleiner dan de helft van een wand: O5 met 1 lade)
    if (midden && (u.naam === "binnenkruis" || opp(midden) >= 0.5 * opp(basis))) basis = midden;
  }
  // H18.5, N50: de uitslag noemt zijn basispaneel (de bodem van een kruis met een klep)
  if (u.basis) basis = lijst.find((p) => binnenVeelhoek(p.punten, u.basis!.x, u.basis!.y)) ?? basis;
  // H25.6, AR3: een recept mag het basispaneel kiezen (een strook begint aan één kant)
  basis = kiesBasis?.(lijst) ?? basis;
  const groepen = doelGroepen(skelet, zijden, soort === "polygoon");
  // een kast: het hele vel (platen + omslag) gecentreerd op de platen; anders het basispaneel op zijn zijde
  // H15.3 (wand-3), H3: de overmaat aan een eind van een strook (na drogen gelijk snijden) steekt voorbij de rand van de
  // wand, en de overmaat aan een verborgen onderrand (H15.3) voorbij de onderrand; het basispaneel komt op zijn wand
  // zonder die overmaat (anders ligt de hele strook een halve overmaat scheef)
  const zonderOvermaat = (p: Paneel): Paneel => {
    if (soort !== "strook") return p;
    const grens = (as: "x" | "y"): [number, number, boolean] => {
      const w = p.punten.map((q) => q[as]);
      const [w0, w1] = [Math.min(...w), Math.max(...w)];
      let [a, b] = [w0, w1];
      const dwars = as === "x" ? "y" : "x";
      for (const l of u.naDrogenSnijden) {
        // (een snijlijn langs de rand: haaks op deze as)
        if (Math.abs(l.van[as] - l.naar[as]) > EPS || Math.abs(l.van[dwars] - l.naar[dwars]) < EPS) continue;
        const x = l.van[as];
        if (x > w0 + EPS && x < w0 + 5) a = Math.max(a, x);
        if (x < w1 - EPS && x > w1 - 5) b = Math.min(b, x);
      }
      return [a, b, a !== w0 || b !== w1];
    };
    const [x0, x1, kx] = grens("x");
    const [y0, y1, ky] = grens("y");
    return kx || ky ? { id: p.id, punten: p.punten.map((q) => ({ x: Math.min(x1, Math.max(x0, q.x)), y: Math.min(y1, Math.max(y0, q.y)) })) } : p;
  };
  // VN3: de punten net buiten het gat van een spiegel (0,5 van het midden van elke rand), voor plaatsBasis
  const gatPunten = gatRingen(u).flatMap((g) => {
    const c = g.punten.reduce((a, q) => ({ x: a.x + q.x / g.punten.length, y: a.y + q.y / g.punten.length }), { x: 0, y: 0 });
    return g.punten.map((a, i) => {
      const b = g.punten[(i + 1) % g.punten.length]!;
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const d = Math.hypot(mid.x - c.x, mid.y - c.y) || 1;
      return { x: mid.x + ((mid.x - c.x) / d) * 0.5, y: mid.y + ((mid.y - c.y) / d) * 0.5 };
    });
  });
  const stukken = skelet0.filter((b) => b.stuk !== undefined && zijden.has(b.stuk));
  const kandidaten0 = plaatsBasis(soort === "kast" ? { id: basis.id, punten: binnenRand(u) } : zonderOvermaat(basis), groepen, skelet, soort === "binnen", voorkeur, skelet.filter((b) => zijden.has(b.id)), gatPunten.length && stukken.length ? { punten: gatPunten, stukken, middens: gatMiddens(u) } : undefined);
  // VK4, N57 (plan 0.8.1, P3): een strook staat niet ondersteboven: de stand waarbij een groot deel van het platte vel
  // (meer dan 0,4 × de hoogte van de uitslag: de binnenkant van een kraag) onder het karton uitsteekt, komt achteraan
  const onderKarton = (m: Mat): boolean => {
    if (soort !== "strook" && soort !== "veelhoekKraag") return false;
    const bodem = Math.min(...skelet.flatMap((b) => [b.min[1], b.max[1]]));
    const laagste = Math.min(...lijst.flatMap((p) => p.punten.map((q) => matPunt(m, lokaal(q))[1])));
    return laagste < bodem - 0.4 * u.hoogte;
  };
  // VK4b (plan 0.8.1, P3): de buitenkant van de kraagdelen ligt op het papier: de stand waarbij het eerste paneel op
  // de binnenkant van zijn kraagdeel ligt (de kant van het papier wijst naar het midden van de ring), komt achteraan
  const kernSkelet = skelet.reduce((a, b) => [a[0] + (b.min[0] + b.max[0]) / 2 / skelet.length, a[1] + (b.min[1] + b.max[1]) / 2 / skelet.length, a[2] + (b.min[2] + b.max[2]) / 2 / skelet.length] as Vec3, [0, 0, 0] as Vec3);
  const cBasis = basis.punten.reduce((a, q) => ({ x: a.x + q.x / basis.punten.length, y: a.y + q.y / basis.punten.length }), { x: 0, y: 0 });
  const binnenkant = (m: Mat): boolean => {
    if (soort !== "veelhoekKraag") return false;
    const p = matPunt(m, lokaal(cBasis));
    // (het kraagdeel onder het paneel: het deel met zijn midden het dichtst bij het paneel; ligt het paneel dichter bij
    // het midden van de ring dan dat deel, dan ligt het op de binnenkant)
    const mid = (b: Blok3D): Vec3 => [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2];
    const tot = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const deel = [...skelet].sort((a, b) => tot(mid(a), p) - tot(mid(b), p))[0];
    return deel !== undefined && tot(p, kernSkelet) < tot(mid(deel), kernSkelet);
  };
  const achteraan = (k: { m: Mat }) => onderKarton(k.m) || binnenkant(k.m);
  const kandidaten1 = [...kandidaten0.filter((k) => !achteraan(k)), ...kandidaten0.filter((k) => achteraan(k))];
  // H2.1, BR1 (plan 0.8.1, P3): een kast met ongelijke platen (chitsu B: flap F1 is langer dan F2): het hele vel past
  // in beide spiegelingen even goed op de platen samen. De stand telt waarbij elk paneel op zijn eigen plaat ligt: per
  // plaat het verschil tussen de omhulling van de plaat en die van het best passende paneel.
  const pasOpPlaten = (m: Mat): number => {
    let som = 0;
    for (const b of skelet.filter((x) => zijden.has(x.id))) {
      let best = 20;
      for (const p of lijst) {
        const pts = p.punten.map((q) => matPunt(m, lokaal(q)));
        let d = 0;
        for (const k of [0, 1, 2] as const) {
          const lo = Math.min(...pts.map((q) => q[k]));
          const hi = Math.max(...pts.map((q) => q[k]));
          if (hi - lo > 1e-6) d += Math.abs(lo - b.min[k]) + Math.abs(hi - b.max[k]);
        }
        best = Math.min(best, d);
      }
      som += best;
    }
    return som;
  };
  const kandidaten = (() => {
    if (soort !== "kast" || lijst.length < 2 || kandidaten1.length < 2) return kandidaten1;
    const gelijk = kandidaten1.filter((x) => x.score < kandidaten1[0]!.score + 0.5).slice(0, 8);
    const pas = new Map(gelijk.map((x) => [x, pasOpPlaten(x.m)]));
    const beste = [...gelijk].sort((a, b) => pas.get(a)! - pas.get(b)!)[0]!;
    // (alleen wisselen als een andere stand duidelijk beter past; anders blijft de eerste stand)
    return pas.get(beste)! < pas.get(gelijk[0]!)! - 0.5 ? [beste, ...kandidaten1.filter((x) => x !== beste)] : kandidaten1;
  })();
  // H17.7 (STOP 2): een veelhoekig vel met meer panelen (een strook om twee wanden): de stand van het basispaneel
  // waarbij de rest van het vel het best op het karton past (vier standen van een rechthoek passen even goed)
  // (alleen waar de stand ertoe doet: een tweede groot paneel (een wand om de hoek) of een driehoek; de kap van D7 met
  // zijn boog houdt de eerste stand)
  const randMaxVan = (p: Paneel) => Math.max(...p.punten.map((q, i) => Math.hypot(p.punten[(i + 1) % p.punten.length]!.x - q.x, p.punten[(i + 1) % p.punten.length]!.y - q.y)));
  const nodig = lijst.length <= 30 && (lijst.some((p) => p !== basis && opp(p) / randMaxVan(p) > 25) || basis.punten.length === 3);
  // H2, H15.3: een strook om meer wanden: de stand waarbij de volgende wand van de strook op de volgende wand van
  // het karton komt (op de eerste wand passen twee richtingen even goed; de strook loopt niet van het karton af)
  // N50: een kruis met een klep aan één arm (de uitslag noemt zijn basis): de stand waarbij het paneel van de klep op de klep
  // komt (een kruis zonder klep past in twee standen even goed)
  const metKlep = soort === "kruis" && u.basis !== undefined;
  // M3a (plan 0.8.1, P3): het vel van een kraagdeel past met de rand onder en boven even goed: de stand met de rand
  // boven telt (het vel gaat over de bovenrand, niet onder de kraag door)
  const kraagvel = soort === "schot" && u.naam === "kraagvel";
  // H2, BK1, OP2 (stap I): een strook rondom met openingen: de panelen staan in de volgorde achter, rechts, voor, links,
  // vanaf de naad achter-links (de overlap). Bij gelijke wanden tegenover elkaar past de strook ook 180° gedraaid; dan
  // ligt een inkeping op de verkeerde wand. De stand met de overlap op de hoek achter-links (kleinste x en z) telt.
  // HS5, V99 (bouwplan 0.8.7): ook bij een wand met een volle opening (eerst alleen een gedeeltelijke opening, OP7).
  // Voorlopig (W6): niet bij de romp van de ladekast (o3, o4: het ladevak), die V99 niet noemt; die houdt zijn stand (G1).
  // En niet als de opening in een wand aan de naad ligt (achter of links): de overlap zou in de opening vallen (V132).
  const volleNaad = !!u.volleOpening?.length && !String(u.laag).startsWith("romp.") && !u.volleOpening.some((w) => w === "achter" || w === "links");
  const naad = u.naam === "strook" && (skelet0.some((b) => b.stuk) || volleNaad) && (u.sneden?.length || u.gatRanden?.length) ? u.flappen.find((f) => f.naad === "achter-links") : undefined;
  const naadAf = (lijst0: Geplaatst[]): number => {
    if (!naad) return 0;
    const c = naad.vorm.reduce((a, q) => ({ x: a.x + q.x / naad.vorm.length, y: a.y + q.y / naad.vorm.length }), { x: 0, y: 0 });
    const g = lijst0.find((x) => binnenVeelhoek(x.paneel.punten, c.x, c.y));
    if (!g) return 0;
    const w = matPunt(g.gevouwen, lokaal(c));
    const x0 = Math.min(...skelet.map((b) => b.min[0]));
    const z0 = Math.min(...skelet.map((b) => b.min[2]));
    return Math.hypot(w[0] - x0, w[2] - z0);
  };
  // HS18, V278 (bouwplan 0.9, stap G): het vel van een aanslag met uitstek (sneden in de binnenhoeken): is het basispaneel
  // een rechthoek (de achterkant van het uitstek is groter dan de strook), dan past het in twee standen even goed op de
  // plaat; de stand telt waarbij de rest van het vel op het karton komt (de rand om het eind van het uitstek)
  const uitstekVel = soort === "schot" && u.naam === "schot" && !!u.sneden?.length;
  // O-096-52 (0.9.7, stap C1; V662, V675): het bodemvel met een omslag om de rand van bodem A past een halve slag gedraaid (en
  // bij een vierkante bodem een kwart) even goed op de onderkant; de omslag ging dan omhoog tegen een wand of terug onder de
  // bodem. De stand telt waarbij de omslag plat op de bovenkant van A komt: t boven het basispaneel (de gemiddelde afstand
  // van de hoekpunten buiten het basispaneel tot die hoogte)
  const omRand = u.naam === "bodem" && !!u.omslagOmRand;
  const naastBovenkant = (g: Geplaatst[]) => {
    const y0 = g.filter((x) => !x.ouder).flatMap((x) => x.paneel.punten.map((q) => matPunt(x.gevouwen, lokaal(q))[1]))[0] ?? 0;
    const ys = g.filter((x) => x.ouder).flatMap((x) => x.paneel.punten.map((q) => matPunt(x.gevouwen, lokaal(q))[1]));
    return ys.reduce((som, y) => som + Math.abs(y - y0 - t), 0) / Math.max(ys.length, 1);
  };
  // V1005, V1007 (0.9.7, STOP 3; H11.2, BC19): het vel van een schot of magneetvlak met een helft zonder flap past ook gedraaid even goed: de
  // stand telt waarbij die helft op haar eigen kant ligt en de rand boven aan het schot. Geeft het aantal fouten van een stand
  const openMis = (g: Geplaatst[]): number => {
    const open = u.openFlap;
    if (!open?.plaats) return 0;
    const y1 = u.hoogte / 2;
    const helft = (h: 0 | 1) => g.find((x) => binnenVeelhoek(x.paneel.punten, u.breedte / 2, h ? u.hoogte - y1 / 2 : y1 / 2));
    const lijm = (h: 0 | 1) => (helft(h) ? matRichting(helft(h)!.gevouwen, [0, -1, 0]) : ([0, 0, 0] as Vec3));
    if (open.plaats === "boven") return lijm(open.begin ?? 0)[1] < -0.5 ? 0 : 1;
    const op = (x: number, h: 0 | 1, y: number) => matPunt(helft(h)?.gevouwen ?? g[0]!.gevouwen, lokaal({ x, y }));
    // (de rand van het vel ligt op y = hoogte / 2; de onderkant van de helft 0 op y = 0)
    let fout = op(u.breedte / 2, 0, 0)[1] < op(u.breedte / 2, 0, y1)[1] ? 0 : 1;
    for (const o of open.plaats) {
      const dwars = o.langs === 0 ? 2 : 0;
      const h = lijm(0)[dwars] * (o.kant === "max" ? -1 : 1) > 0.5 ? 0 : 1;
      const links = op(0, h, h ? u.hoogte : 0)[o.langs] < op(u.breedte, h, h ? u.hoogte : 0)[o.langs];
      if (open[(o.eind === "min") === links ? "begin" : "eind"] !== h) fout++;
    }
    return fout;
  };
  const proef = (u.openFlap?.plaats || naad || metKlep || kraagvel || uitstekVel || omRand || soort === "strook" || soort === "veelhoekKraag" || (soort === "polygoon" && nodig)) && lijst.length > 1 ? kandidaten.filter((x) => x.score < kandidaten[0]!.score + 0.5).slice(0, 8) : kandidaten.slice(0, 1);
  let gekozen: { totaal: number; lijst: Geplaatst[] } | undefined;
  let naadGekozen = Infinity;
  // V678 (0.9.7, stap C1; H2, BK1, V132): bij een gelijke afstand van de naad past de strook met een inkeping aan de onderrand
  // ook ondersteboven bijna even goed (na PH-095-6, V676, was het verschil in pasvorm nog 0,1, en bij de Ladedoos in de maat
  // groot lag de inkeping boven in de wand, het papier over de opening van de bak). Eerst telt daarom hoeveel van de grote
  // panelen (de wanden: ten minste een kwart van het basispaneel) naast het karton ligt (mm², raster van 8 × 8 per paneel,
  // dichter dan 1,5 mm telt als op het karton); pas bij een verschil onder 100 mm² telt de pasvorm, zoals het was
  const naastWand = (lijst0: Geplaatst[]): number => {
    let som = 0;
    for (const x of lijst0) {
      if (opp(x.paneel) < 0.25 * opp(basis)) continue;
      const [xs, ys] = [x.paneel.punten.map((q) => q.x), x.paneel.punten.map((q) => q.y)];
      const [x0, y0, b, h] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
      for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) {
        const [a, c] = [x0 + ((i + 0.5) / 8) * b, y0 + ((j + 0.5) / 8) * h];
        if (!binnenVeelhoek(x.paneel.punten, a, c)) continue;
        const q = matPunt(x.gevouwen, lokaal({ x: a, y: c }));
        if (!skelet.some((z) => [0, 1, 2].every((n) => q[n]! > z.min[n]! - 1.5 && q[n]! < z.max[n]! + 1.5))) som += (b * h) / 64;
      }
    }
    return som;
  };
  let naastGekozen = Infinity;
  for (const k of proef) {
    const r = vouwVanaf(k.m);
    if (naad) {
      // (alleen de stand met de naad het dichtst bij de hoek; bij gelijke afstand de best passende)
      const d = naadAf(r.lijst);
      r.totaal += k.score;
      const naast = naastWand(r.lijst);
      const beter = naast < naastGekozen - 100 || (naast < naastGekozen + 100 && r.totaal < gekozen!.totaal - 1e-4);
      if (!gekozen || d < naadGekozen - 1 || (Math.abs(d - naadGekozen) <= 1 && beter)) {
        gekozen = r;
        naadGekozen = d;
        naastGekozen = naast;
      }
      continue;
    }
    // (bij een gelijke pasvorm de stand met de lijmkant naar het karton: de score van het basispaneel)
    r.totaal += k.score;
    if (omRand) r.totaal += 100 * naastBovenkant(r.lijst);
    r.totaal += 100 * openMis(r.lijst);
    if (kraagvel) {
      const rest = r.lijst.filter((x) => x.ouder);
      const y = rest.flatMap((x) => x.paneel.punten.map((q) => matPunt(x.gevouwen, lokaal(q))[1]));
      r.totaal -= 0.01 * (y.reduce((a, b) => a + b, 0) / Math.max(y.length, 1));
    }
    // (een strook rondom past in twee richtingen bijna even goed: de eerste stand blijft, tenzij een andere duidelijk
    // beter past, zoals bij een strook om drie wanden die anders van het karton af loopt)
    if (!gekozen || r.totaal < gekozen.totaal - (soort === "strook" ? 5 : 1e-4)) gekozen = r;
  }
  // V490 (0.9.5, stap G; uitbreiding van V474): het binnenvel van een bak bij een LK-groep mist de wand van de opening. Bij
  // een vierkante bodem past het basispaneel een kwart gedraaid even goed (dezelfde score); een wandpaneel lag dan in de
  // opening en vouwde om de rand van de bodem. De stand telt waarbij elk wandpaneel haaks omhoog gaat, langs een wand.
  // Alleen als `opWanden` (een LK-groep); bij een gelijk aantal blijft de eerste stand (G22)
  if (opWanden) {
    // (V590, 0.9.6: de losse doos van een romp geeft haar eigen kleinste paneel mee: een lage torenbak heeft armen onder 20)
    const klein = typeof opWanden === "number" ? opWanden : 20;
    // (V857, V859; `opWanden` onder 5: ook een arm die omlaag vouwt, telt: zij hangt in de open kant in plaats van tegen haar wand)
    const omlaag = (g: Geplaatst[], x: Geplaatst) => {
      const [n, o] = [matRichting(g[0]!.gevouwen, [0, 1, 0]), matPunt(g[0]!.gevouwen, lokaal(g[0]!.paneel.punten[0]!))];
      return klein < 5 && x.paneel.punten.some((q) => matPunt(x.gevouwen, lokaal(q)).reduce((som, v, i) => som + (v - o[i]!) * n[i]!, 0) < -0.5);
    };
    const naast = (g: Geplaatst[]) => g.filter((x) => x.ouder && smalste(x.paneel) >= klein && (Math.abs(Math.abs(x.hoek) - Math.PI / 2) > 1e-6 || omlaag(g, x))).length;
    let minst = naast(gekozen!.lijst);
    for (const k of minst > 0 ? kandidaten.slice(1).filter((x) => x.score < kandidaten[0]!.score + 0.5) : []) {
      const r = vouwVanaf(k.m);
      if (naast(r.lijst) >= minst) continue;
      gekozen = r;
      minst = naast(r.lijst);
    }
  }
  // Stap G, tweede lezing (0.9.5, blinde lezer G-17; LN1, BK1): de band om een losse bak met een lade past op een volle wand
  // ook ondersteboven of vanaf de wand ertegenover even goed; de opening van het vel ligt dan niet bij de opening van de
  // bak. `mis` telt het papier dat niet op karton ligt; de stand met het minste telt. Zonder `mis` verandert er niets (G22)
  if (mis) {
    let minst = mis(gekozen!.lijst);
    // (RS2: `mis` is nooit kleiner dan 0: onder 1 kan geen andere stand meer winnen; een stand die al geprobeerd is, geeft
    // hetzelfde getal en wint ook niet)
    const gehad = new Set<string>();
    const proefStand = (m: Mat) => {
      const sleutel = JSON.stringify(m);
      if (minst < 1 || gehad.has(sleutel)) return;
      gehad.add(sleutel);
      const r = vouwVanaf(m);
      const n = mis(r.lijst);
      if (n >= minst - 1) return;
      gekozen = r;
      minst = n;
    };
    for (const k of kandidaten.filter((x) => x.score < kandidaten[0]!.score + 0.5)) proefStand(k.m);
    // (begint het vel met het paneel mét de opening, dan past dat paneel ook op de volle wand ertegenover: de stand komt
    // dan van een ander paneel, op zijn eigen wand; het vel begint nog steeds met hetzelfde paneel)
    const eerste = basis;
    for (const ander of lijst.filter((x) => x !== eerste && opp(x) >= 0.4 * opp(eerste))) {
      if (minst < 1) break;
      const op = plaatsBasis(zonderOvermaat(ander), groepen, skelet, false, voorkeur, skelet.filter((b) => zijden.has(b.id)));
      for (const k of op.filter((x) => x.score < op[0]!.score + 0.5)) {
        basis = ander;
        const m = vouwVanaf(k.m).lijst.find((x) => x.paneel.id === eerste.id)?.gevouwen;
        basis = eerste;
        if (m) proefStand(m);
      }
    }
  }
  return gekozen!.lijst;

  // H11.2: een flap aan een eind van het schotpapier: smal (8) en aan de linker- of rechterrand van het vel. Alleen als
  // het vel aan elk eind 8 voorbij het karton steekt (het kraagvel van D3 is zo lang als het kraagdeel: geen flappen).
  function eindFlap(P: Paneel): boolean {
    // (een functie na de return: de waarde hier berekenen)
    // (0.9.7, stap C2; V755; O-097-5) een schot dat hoger is dan lang (de Pennenbak; het ligt plat op het vel): het vel is dan
    // zijn korte maat + 2 × 8 breed en twee keer zijn hoogte lang. Zonder deze regel vouwden de flappen als omslag op het schot
    const maten = skelet.map((b) => [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]].sort((a, c) => c - a) as Vec3);
    const langsteBlok = Math.max(0, ...maten.map((m) => m[0]));
    // V885 (0.9.7, stap F): een vel van een steun kan aan één eind (of aan beide) geen flap hebben
    // V1007 (0.9.7, STOP 3; KP4): de flappen van een scharniersteun gaan om de kopse kant: zij staat met haar rug tegen de wand
    const aantal = u.kopseFlap || u.zonderFlap === "beide" ? 0 : u.zonderFlap ? 1 : 2;
    if (!aantal) return false;
    const hogerDanLang = maten.some((m) => Math.abs(u.breedte - m[1] - aantal * SCHOT_FLAP) <= 1 && u.hoogte >= 2 * m[0] && u.hoogte <= 2 * m[0] + 2 * m[2] + 1);
    if (soort !== "schot" || u.naam !== "schot" || (!hogerDanLang && u.breedte < langsteBlok + aantal * SCHOT_FLAP - 1)) return false;
    const xs = P.punten.map((q) => q.x);
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    return x1 - x0 <= SCHOT_FLAP + 0.5 && (x0 < 0.5 || x1 > u.breedte - 0.5) && u.vouwlijnen.some((l) => Math.abs(l.van.x - l.naar.x) < EPS);
  }
  function vouwVanaf(m0: Mat, grootEerst = soort === "polygoon" || soort === "veelhoekKraag" || !!u.scharnierWanden): { totaal: number; lijst: Geplaatst[] } {
  // VK2, VK5 (V851): de staande hoeken van de kraag lopen tot de bovenrand; daarboven hangt elk stuk omslag aan zijn eigen wand. Bij een
  // V-groef of verstek (spleet 0) heeft het vel daar geen inkepingen, en hing het binnenste deel aan zijn buurman, schuin de lucht in
  const kraagRand = soort === "veelhoekKraag" ? Math.max(0, ...u.vouwlijnen.filter((l) => Math.abs(l.van.x - l.naar.x) < EPS).map((l) => Math.max(l.van.y, l.naar.y))) : Infinity;
  let totaal = 0;
  const uit = new Map<string, Geplaatst>([[basis.id, { paneel: basis, plat: m0, gevouwen: m0, hoek: 0, diepte: 0 }]]);
  const rij = [basis.id];
  const perId = new Map(lijst.map((p) => [p.id, p]));
  // H2.1, BR1 (plan 0.8.1, P3): een kast: eerst het vlakke net (de platen en de spleten ertussen), dan de omslagen. Een
  // plaat hangt aan de plaat ernaast, niet aan een omgevouwen hoekje van de omslag (chitsu B: de kopkleppen E en F
  // vouwden zo 180° mee op de middenplaat).
  const vlakNet = new Set([basis.id]);
  const basisMidden = basis.punten.reduce((a, q) => ({ x: a.x + q.x / basis.punten.length, y: a.y + q.y / basis.punten.length }), { x: 0, y: 0 });
  while (rij.length) {
    // H17.7 (STOP 2): een veelhoekig vel: het grootste paneel eerst, zodat een omslag aan zijn eigen wand hangt (lange
    // vouwlijn) en niet via het korte stukje rand van een inkeping aan de omslag van de buurwand
    // H27.31, LO1, V597 (0.9.6, stap E): ook bij een stuk van de strook die op de hoek van het scharnier geknipt is
    if (grootEerst) rij.sort((a, b) => opp(perId.get(b)!) - opp(perId.get(a)!));
    const eerst = soort === "kast" ? rij.findIndex((x) => vlakNet.has(x)) : -1;
    const id = eerst > 0 ? rij.splice(eerst, 1)[0]! : rij.shift()!;
    const ouder = uit.get(id)!;
    for (const s of scharnieren) {
      const kind = s.a === id ? s.b : s.b === id ? s.a : null;
      if (!kind || uit.has(kind)) continue;
      if (Math.abs(s.van.x - s.naar.x) < EPS && Math.min(s.van.y, s.naar.y) > kraagRand - EPS) continue;
      // V996: het driehoekje naast de omslag die in de opening gaat, hangt aan het andere driehoekje
      if (u.overgangen && Math.abs(ouder.hoek) > Math.PI * 0.75 && ouder.diepte === 1) continue;
      const P = perId.get(kind)!;
      // H11.2, SC6 (plan 0.8.1, P3): een flap aan het eind van het schotpapier hangt aan zijn eigen paneel (zijde, rand,
      // andere zijde), niet aan de flap ernaast
      if (eindFlap(P) && eindFlap(perId.get(id)!)) continue;
      const as = norm([s.naar.x - s.van.x, 0, s.naar.y - s.van.y]);
      const steun = lokaal(s.van);
      // GP3, BK4 (stap K): een wand met een halve maan heeft twee extra punten op zijn bovenrand (de hoeken van de boog);
      // de meetpunten komen dan van de echte hoeken (anders liggen er twee in de boog, waar geen karton is)
      const hoeken = u.gatRanden?.length ? zonderRechtePunten(P.punten) : P.punten;
      const monsters = hoeken.map((q) => {
        const c = hoeken.reduce((a, r) => ({ x: a.x + r.x / hoeken.length, y: a.y + r.y / hoeken.length }), { x: 0, y: 0 });
        return lokaal({ x: q.x + (c.x - q.x) * 0.15, y: q.y + (c.y - q.y) * 0.15 });
      });
      const c = hoeken.reduce((a, r) => ({ x: a.x + r.x / hoeken.length, y: a.y + r.y / hoeken.length }), { x: 0, y: 0 });
      monsters.push(lokaal(c));
      let best = { score: Infinity, m: ouder.gevouwen, hoek: 0 };
      // V474, V276 (0.9.5, stap F): bij een strook om drie wanden (een LK-groep) is een paneel zo smal als de dikte (de rand van 2 mm
      // om de kopse kant van een wand) geen terugvouw: zijn midden ligt na 90° altijd binnen t/2 van de ouder
      // (alleen een staande rand: smal in x, de richting van de strook; de rand over de bovenkant blijft zoals hij was)
      const smalleRand = !!u.drieWanden && Math.max(...P.punten.map((q) => q.x)) - Math.min(...P.punten.map((q) => q.x)) <= t * 1.5;
      // BR1, BC19, V765 (0.9.7, stap C2): een arm van het kruis staat haaks tegen zijn wand, ook als die wand een paar tienden
      // binnen de vouwlijn staat (een maat op 0,1 afgerond; de achterwand van O5 staat D + t − 0,2 diep). Zonder deze marge won
      // de vouw van 180°: de arm lag plat onder of op de bodem. De vouw van 180° moet daarom 0,7 mm beter passen.
      // En een arm van een binnenvel gaat van het karton af (omhoog): een wand die ook onder de bodem doorloopt (RZ van O3, onder T)
      // past omlaag even goed, en de arm hing onder de bodem
      // (H5, H15.3; V753: ook het binnenkruis van O2 × 1,3, waar het vel door de afronding 0,1 smaller is dan de bak)
      // (V858; O-097-36, KC-L6: bij het binnenkruis van een deksel telt ook een arm onder 10: het vel in het deksel van de Kraagdoos met u = 2)
      const arm = (soort === "kruis" || soort === "binnen") && ouder.diepte === 0 && Math.min(...[P.punten.map((q) => q.x), P.punten.map((q) => q.y)].map((w) => Math.max(...w) - Math.min(...w))) > (opWanden === BINNENKRUIS_DEKSEL ? 2 : 10);
      // H5, H1.1 (V860; O-097-36, KD-L11): en de flap aan een arm van een binnenkruis gaat haaks de hoek om, op de volgende wand: bij
      // O3 × 1,17 is het vel door de afronding 0,2 breder dan de romp, en 180° om de wand paste iets beter. De vouw van 180° moet daarom 0,35 mm
      // beter passen (met 0,2 bleef O3 fout; met 0,5 ging de flap van O3a × 0,8 met karton van 2,5 door het karton)
      const flapBinnen = (opWanden === BINNENKRUIS || opWanden === BINNENKRUIS_DEKSEL) && u.naam === "binnenkruis" && ouder.diepte === 1;
      const probeer = (hoek: number, verschuif: number) => {
        // H23: een omslag van 180° gaat om de dikte van het karton (draaias t/2 naar de lijmkant)
        const as0: Vec3 = [steun[0], steun[1] + verschuif, steun[2]];
        const lok = draaiMat(as0, as, hoek);
        const m = matMaal(ouder.gevouwen, lok);
        // niet terugvouwen op de ouder: het midden van het kind mag niet in het vlak van de ouder boven de ouder liggen
        const cm = matPunt(lok, lokaal(c));
        // (alleen een vouw van meer dan 135° kan terugvouwen; een smalle strook die 90° om een rand gaat, de bovenrand
        // van een schot, heeft zijn midden op de rand van de ouder en telde anders aan één kant als "terug")
        const terug = (soort !== "schot" || Math.abs(hoek) > Math.PI * 0.75) && !smalleRand && Math.abs(cm[1]) < opties0.t * 0.75 && binnenVeelhoek(perId.get(id)!.punten, cm[0], cm[2]) ? 5 : 0;
        // (RS2: elke afstand is ≥ 0: is het gemiddelde nu al slechter dan het beste, dan verandert de rest niets)
        let som = 0;
        for (const p of monsters) {
          som += afstand(matPunt(m, p), lichamen);
          if (som / monsters.length > best.score) return;
        }
        const score = som / monsters.length + 0.02 * Math.abs(hoek) + terug + (arm && (Math.abs(hoek) > Math.PI * 0.75 || (soort === "binnen" && cm[1] < -0.5)) ? 0.7 : 0) + (flapBinnen && Math.abs(hoek) > Math.PI * 0.75 ? 0.35 : 0);
        if (score < best.score - 1e-6) best = { score, m, hoek };
      };
      // H2.1: in kastlinnen zijn de hulplijnen de randen van de spleten; daar vouwt niets
      // en een groot paneel (een plaat) blijft plat; alleen de smalle omslag vouwt om
      const smal = Math.min(Math.max(...P.punten.map((q) => q.x)) - Math.min(...P.punten.map((q) => q.x)), Math.max(...P.punten.map((q) => q.y)) - Math.min(...P.punten.map((q) => q.y))) <= 25;
      // (de omslag ligt aan de rand van het vel: een rand van het paneel op de contour)
      const lang = Math.max(Math.max(...P.punten.map((q) => q.x)) - Math.min(...P.punten.map((q) => q.x)), Math.max(...P.punten.map((q) => q.y)) - Math.min(...P.punten.map((q) => q.y)));
      const aanRand = P.punten.some((q, i) => {
        const r2 = P.punten[(i + 1) % P.punten.length]!;
        if (Math.hypot(r2.x - q.x, r2.y - q.y) < lang * 0.5) return false;
        const m = { x: (q.x + r2.x) / 2, y: (q.y + r2.y) / 2 };
        return u.contour.some((c0, j) => opLijn(c0, u.contour[(j + 1) % u.contour.length]!, m) !== null);
      });
      if (soort === "kast" && (s.hulp || !smal || !aanRand)) probeer(0, 0);
      else if (u.overgangen && ouder.diepte === 2) probeer(Math.PI, 0);
      else if (eindFlap(P)) {
        // H11.2: de flappen van 8 komen op de wanden van de bak: haaks op het schot, van het schot af (niet om de
        // kopse kant van het schot)
        let ver = -Infinity;
        for (const h of [Math.PI / 2, -Math.PI / 2]) {
          const m = matMaal(ouder.gevouwen, draaiMat(steun, as, h));
          const d = monsters.reduce((sum, q) => sum + afstand(matPunt(m, q), lichamen), 0) / monsters.length;
          if (d > ver + 1e-6) { ver = d; best = { score: 0, m, hoek: h }; }
        }
      } else {
        // H17.7 (STOP 2): een groot paneel van een veelhoekig vel (de tweede wand van een helft) gaat om een buitenhoek,
        // nooit 180° om een rand (dat doet alleen een omslag)
        // (de breedte van het paneel: oppervlakte / langste rand; een schuine omslag heeft een grote omhulling)
        const randMax = Math.max(...P.punten.map((q, i) => Math.hypot(P.punten[(i + 1) % P.punten.length]!.x - q.x, P.punten[(i + 1) % P.punten.length]!.y - q.y)));
        // H2, VK4 (plan 0.8.1, P3): ook de volgende wand van een strook (vouwlijn dwars op de strook, paneel ≥ 20 breed)
        // gaat om de hoek en vouwt nooit 180° terug op de vorige wand; een smalle omslag (de zijrand van een opening,
        // BK1) mag wel om de rand
        const dwars = Math.abs(s.van.x - s.naar.x) < EPS;
        const breed = Math.max(...P.punten.map((q) => q.x)) - Math.min(...P.punten.map((q) => q.x)) >= 20;
        const wand = (soort === "polygoon" && Math.abs(oppervlak2(P.punten)) / randMax > 25) || ((soort === "strook" || soort === "veelhoekKraag") && dwars && breed);
        // VK4c (plan 0.8.1, P3): de kraag rolt tot een regelmatige n-hoek: elke volgende wand maakt dezelfde hoek als de
        // vorige wand (de laatste wand is breder door de overlap en past anders het best onder een andere hoek)
        const vorige = soort === "veelhoekKraag" && wand && ouder.scharnier && Math.abs(ouder.scharnier.van.x - ouder.scharnier.naar.x) < EPS && Math.abs(ouder.hoek) > 1e-6 ? ouder.hoek : undefined;
        // VK4, BC41 (V852; O-097-37): de eerste vouw ook: bij n kraagdelen 360/n (bij n = 5 paste 75° een fractie beter dan 72°, en
        // dan rolde de strook scheef: de vijfde wand sneed de eerste)
        const nKraag = soort === "veelhoekKraag" && wand ? skelet0.filter((b) => b.materiaal === "karton").length : 0;
        const kraagHoek = nKraag >= 5 && nKraag <= 12 ? (2 * Math.PI) / nKraag : undefined;
        const xs = u.contour.map((q) => q.x);
        const eindStrook = P.punten.some((q) => Math.abs(q.x - Math.min(...xs)) < EPS || Math.abs(q.x - Math.max(...xs)) < EPS);
        // HS5, V99 (BK1): bij een strook met de naad achter-links gaat een smalle omslag om de opening 180° om de rand
        // (om de dikte); hij blijft niet plat en gaat niet haaks. De overlap aan het eind van de strook valt hier niet onder,
        // en een gedeeltelijke opening (OP7) houdt haar vouw (G1).
        // (0.9.0, V262: niet de omslag die aan het strookje over de dikte van de bovenrand hangt; dat strookje
        // is al 180° om de rand en de omslag ligt er plat achter. Anders vouwde de omslag terug omhoog: Sieradendoos 3h)
        const nietPlat = naad !== undefined && !skelet0.some((b) => b.stuk) && smal && aanRand && !eindStrook && Math.abs(ouder.hoek) < Math.PI * 0.75;
        for (const h of HOEKEN) if ((!wand || Math.abs(h) <= Math.PI * 0.75) && (vorige === undefined || Math.abs(h - vorige) < 1e-6) && (kraagHoek === undefined || Math.abs(Math.abs(h) - kraagHoek) < 1e-6) && !nietPlat) probeer(h, 0);
        const haaks = best;
        if (!wand) for (const kant of [1, -1]) for (const r of nietPlat ? [Math.PI, -Math.PI] : [Math.PI]) probeer(r, (kant * t) / 2);
        // H17.7 (STOP 2): een omslag die haaks op een ander vlak van karton ligt (de wanden van een helft: op de
        // driehoeken), gaat daarop en niet om de rand naar binnen
        if (soort === "polygoon" && best !== haaks && Math.abs(Math.abs(haaks.hoek) - Math.PI / 2) < 1e-6 && haaks.score < best.score + 1.5) best = haaks;
      }
      // V996: het hoekdriehoekje dat om de kop van HW gaat, ligt binnen op de bodem, niet erin: de eerste t gaat over de kop
      if (u.overgangen && ouder.diepte === 1) {
        const ver = (q: Punt) => Math.hypot(q.x - basisMidden.x, q.y - basisMidden.y);
        const [a, b] = ver(s.van) < ver(s.naar) ? [s.van, s.naar] : [s.naar, s.van];
        const l = Math.hypot(b.x - a.x, b.y - a.y);
        const d = matRichting(ouder.gevouwen, [((b.x - a.x) * t) / l, 0, ((b.y - a.y) * t) / l]);
        best = { ...best, m: best.m.map((w, i) => w + (i % 4 === 3 ? d[(i - 3) / 4]! : 0)) as unknown as Mat };
      }
      totaal += best.score;
      // (een stuk met een rand op de contour van het vel is omslag, ook het stukje van 3 mm boven een spleet: het hoort
      // niet bij het net. De omslag van de plaat ernaast hangt dan aan zijn eigen plaat en vouwt om; anders hing hij
      // zonder vouw aan dat stukje en bleef hij plat liggen: O2, de omslagen van K2 en K3)
      const opContour = P.punten.some((q, i) => {
        const r2 = P.punten[(i + 1) % P.punten.length]!;
        const m = { x: (q.x + r2.x) / 2, y: (q.y + r2.y) / 2 };
        return u.contour.some((c0, j) => opLijn(c0, u.contour[(j + 1) % u.contour.length]!, m) !== null);
      });
      if (vlakNet.has(id) && Math.abs(best.hoek) < 1e-6 && !opContour) vlakNet.add(kind);
      void ouder.plat;
      uit.set(kind, { paneel: P, ouder: id, plat: m0, gevouwen: best.m, scharnier: { van: s.van, naar: s.naar }, hoek: best.hoek, diepte: ouder.diepte + 1 });
      rij.push(kind);
    }
  }
  // panelen zonder vouw naar de rest blijven plat bij het basispaneel
  for (const p of lijst) if (!uit.has(p.id)) uit.set(p.id, { paneel: p, plat: m0, gevouwen: m0, hoek: 0, diepte: 0 });
  // H2, H17.7, BC41 (V851; O-097-37): ook bij een strook hangt een omslag aan zijn eigen wand (zijn lange vouwlijn), niet via het
  // stukje rand van een inkeping (t breed) aan de omslag van de buurwand: die draaide hem scheef de lucht in. Is dat zo, dan
  // opnieuw met het grootste paneel eerst; elke andere strook blijft zoals zij was
  if (!grootEerst && soort === "strook") {
    const l = (s: { van: Punt; naar: Punt }) => Math.hypot(s.naar.x - s.van.x, s.naar.y - s.van.y);
    const viaInkeping = [...uit.values()].some((x) => x.scharnier && l(x.scharnier) <= t * 1.5 && scharnieren.some((s) => (s.a === x.paneel.id || s.b === x.paneel.id) && l(s) > 10 * l(x.scharnier!) && opp(perId.get(s.a === x.paneel.id ? s.b : s.a)!) > opp(x.paneel)));
    if (viaInkeping) return vouwVanaf(m0, true);
  }
  return { totaal, lijst: [...uit.values()] };
  }
}

/** De kleinste maat van een paneel op het vel (de breedte of de hoogte van zijn omhullende rechthoek). */
function smalste(p: Paneel): number {
  const maat = (w: number[]) => Math.max(...w) - Math.min(...w);
  return Math.min(maat(p.punten.map((q) => q.x)), maat(p.punten.map((q) => q.y)));
}

/** De hoekpunten van een veelhoek zonder de punten die op een rechte rand liggen (tussen twee punten op één lijn). */
function zonderRechtePunten(p: Punt[]): Punt[] {
  const uit = p.filter((q, i) => {
    const a = p[(i - 1 + p.length) % p.length]!;
    const b = p[(i + 1) % p.length]!;
    return Math.abs((q.x - a.x) * (b.y - a.y) - (q.y - a.y) * (b.x - a.x)) > 1e-6 * Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
  });
  return uit.length >= 3 ? uit : p;
}

/** H23.3: de ronde van elk paneel (0 = plat met het basispaneel). */
export function rondes(g: Geplaatst[], soort: VouwSoort, u: Uitslagdeel): Map<string, number> {
  const perId = new Map(g.map((x) => [x.paneel.id, x]));
  // lange as van het vel: x. DT6, N54 (stap J, blinde lezer J): een plaat met omslagen aan drie randen (het deurtje) heeft
  // een vel dat anders ligt dan de plaat (65 × 53 geeft 80 × 83); dan volgt de lange as de langste vouwlijn (de plaat)
  const vouwLang = (as: "x" | "y") => Math.max(0, ...(u.vouwlijnen ?? []).filter((l) => (Math.abs(l.naar.x - l.van.x) >= Math.abs(l.naar.y - l.van.y)) === (as === "x")).map((l) => Math.hypot(l.naar.x - l.van.x, l.naar.y - l.van.y)));
  const lang = soort === "plaat" && (u.vouwlijnen ?? []).length === 3 ? vouwLang("x") >= vouwLang("y") : u.breedte >= u.hoogte;
  const richting = (x: Geplaatst) => {
    if (!x.scharnier) return "geen";
    const dx = Math.abs(x.scharnier.naar.x - x.scharnier.van.x);
    const dy = Math.abs(x.scharnier.naar.y - x.scharnier.van.y);
    return dx >= dy ? "x" : "y";
  };
  const uit = new Map<string, number>();
  const ronde = (x: Geplaatst): number => {
    if (uit.has(x.paneel.id)) return uit.get(x.paneel.id)!;
    let r = 0;
    const o = x.ouder ? perId.get(x.ouder) : undefined;
    if (!o || Math.abs(x.hoek) < 1e-6) r = o ? ronde(o) : 0;
    else if (soort === "strook" || soort === "veelhoekKraag") {
      const c = x.paneel.punten.reduce((s, p) => s + p.y, 0) / x.paneel.punten.length;
      const midden = u.hoogte / 2;
      if (richting(x) === "x") r = c > midden ? 3 : 4;
      else r = x.diepte <= 1 ? 1 : 2;
    } else if (soort === "schot") {
      // SC6: de vouw over de bovenrand (een lijn langs x) in ronde 1, de flappen aan de uiteinden in ronde 2
      r = richting(x) === "x" ? Math.max(1, ronde(o)) : 2;
    } else if (soort === "kast" || soort === "plaat") {
      r = richting(x) === (lang ? "x" : "y") ? 2 : 3;
    } else if (soort === "polygoon" && u.overgangen) {
      // V996 (H18.4): eerst wat buiten tegen HW gaat (met het hoekje dat eraan hangt), dan wat in de opening naar binnen gaat
      r = !o.ouder ? (Math.abs(x.hoek) < Math.PI * 0.75 ? 2 : 3) : ronde(o);
    } else if (soort === "polygoon") {
      r = !o.ouder ? (!u.verstek && x.diepte % 2 === 1 && Number(x.paneel.id.slice(1)) % 2 === 0 ? 2 : 3) : ronde(o);
    } else if (!o.ouder) {
      // kruis en binnen: wanden langs de lange zijde eerst
      r = soort === "binnen" ? (richting(x) === (lang ? "x" : "y") ? 1 : 2) : richting(x) === (lang ? "x" : "y") ? 1 : 2;
    } else {
      const flap = richting(x) !== richting(o);
      r = flap ? ronde(o) : Math.max(3, ronde(o));
    }
    uit.set(x.paneel.id, r);
    return r;
  };
  for (const x of g) ronde(x);
  return uit;
}

/** Midden van een paneel in de wereld. */
function midden3(punten: Vec3[]): Vec3 {
  return punten.reduce<Vec3>((s, p) => [s[0] + p[0] / punten.length, s[1] + p[1] / punten.length, s[2] + p[2] / punten.length], [0, 0, 0]);
}

/**
 * H23: de vouwreeks van een vlak. `blokken` = de blokken van de stap (het skelet in het assenstelsel van de tekening),
 * `zijden` = per blok de zijden die het vlak bekleedt (in de eigen coördinaten van het blok, H15).
 */
export function vouwreeks(
  vlak: Pick<Bekledingsvlak, "type" | "id">,
  uitslagen: Uitslagdeel[],
  blokken: Blok3D[],
  opties: { t: number; zijden?: VlakIndexen; hm?: number; g?: number; kruis?: boolean },
): VouwFase[] {
  const soort = vouwSoortVan(vlak);
  const skelet = blokken.filter((b) => b.materiaal === "karton" && !b.volgt && b.groep !== "pen");
  const zijden: VlakIndexen = opties.zijden ?? new Map(skelet.map((b) => [b.id, new Set(vlakkenVan(b).map((v) => v.index))]));
  // HL8: herhaalde delen (n lades) één keer; scharnierstroken horen bij hun eigen stap
  const gezien = new Set<string>();
  const delen = uitslagen.map(vanDeGoedeKant).filter((u) => {
    if (u.naam === "scharnier" && vlak.id !== "scharnier") return false;
    const k = `${u.naam}|${Math.round(u.breedte * 10)}|${Math.round(u.hoogte * 10)}|${u.contour.length}|${u.openFlap?.begin ?? ""}|${u.openFlap?.eind ?? ""}`;
    if (gezien.has(k)) return false;
    gezien.add(k);
    return true;
  });
  if (delen.length === 0 || skelet.length === 0) return [];
  const tekst = TEKSTEN[soort];
  // N10: hoekmarge hm = 1,5 × t + 0,5 als het vlak geen eigen hm heeft
  const hm = opties.hm ?? (soort === "kast" ? 1.5 * opties.t + 0.5 : undefined);
  const waarden: Record<string, string | number> = { ...(hm !== undefined ? { hm } : {}), ...(opties.g !== undefined ? { g: opties.g } : {}) };
  const fases: VouwFase[] = [];
  const eerste = delen[0]!;
  const g = vouw(eerste, skelet, zijden, soort, opties.t);
  const r = rondes(g, soort, eerste);
  const lijmVan = (m: Mat): Vec3 => norm(matRichting(m, [0, -1, 0]));
  const papierIn = (sel: (x: Geplaatst) => Mat, contour?: boolean) =>
    g.map((x) => {
      const m = sel(x);
      const pts = contour && x === g[0] ? rechthoek(x.paneel.punten) : x.paneel.punten;
      return { punten: pts.map((p) => matPunt(m, lokaal(p))), lijm: lijmVan(m), paneel: x.paneel.id };
    });
  const hoekenFase = (soort === "kast" || soort === "plaat" || soort === "polygoon") && Math.abs(oppervlak2(eerste.contour)) < eerste.breedte * eerste.hoogte - 1;
  const maxRonde = Math.max(0, ...r.values());
  // a. plat (bij kast en plaat: het vel nog onbesneden)
  const plat = (x: Geplaatst) => (r.get(x.paneel.id) === 0 ? x.gevouwen : platBij(x, g, r));
  if (soort === "binnen") {
    // VR3: a. het vel ingelijmd, los boven zijn plaats (lijmkant zichtbaar)
    const h = hoogteSkelet(skelet);
    const op: Mat = [1, 0, 0, 0, 0, 1, 0, h * 0.6 + 10, 0, 0, 1, 0];
    fases.push({ tekst: { sleutel: tekst[0]! }, skelet, papier: papierIn((x) => matMaal(op, platBij(x, g, r))), pijlen: [], veranderd: g.map((x) => x.paneel.id) });
  } else {
    fases.push({ tekst: { sleutel: tekst[0]!, waarden }, skelet, papier: hoekenFase ? [{ punten: rechthoek([{ x: 0, y: 0 }, { x: eerste.breedte, y: eerste.hoogte }]).map((p) => matPunt(g[0]!.gevouwen, lokaal(p))), lijm: lijmVan(g[0]!.gevouwen), paneel: "vel" }] : papierIn(plat), pijlen: [], veranderd: g.map((x) => x.paneel.id) });
    if (hoekenFase) fases.push({ tekst: { sleutel: tekst[1]!, waarden }, skelet, papier: papierIn(plat), pijlen: [], veranderd: ["hoeken"] });
  }
  // de rondes: alles tot en met ronde k gevouwen
  let vorige = new Map(g.map((x) => [x.paneel.id, soort === "binnen" ? -1 : 0]));
  for (let k = soort === "binnen" ? 0 : 1; k <= maxRonde; k++) {
    const nu = g.filter((x) => (r.get(x.paneel.id) ?? 0) === k);
    if (nu.length === 0) continue;
    const stand = (x: Geplaatst) => ((r.get(x.paneel.id) ?? 0) <= k ? x.gevouwen : platBij(x, g, r, k));
    const papier = papierIn(stand);
    const pijlen = nu
      .filter((x) => Math.abs(x.hoek) > 1e-6)
      .slice(0, 6)
      .map((x) => {
        const van = midden3(x.paneel.punten.map((p) => matPunt(platBij(x, g, r, k - 1), lokaal(p))));
        const naar = midden3(x.paneel.punten.map((p) => matPunt(x.gevouwen, lokaal(p))));
        return { van, naar };
      });
    const sleutel = soort === "binnen" ? tekst[Math.min(k + 1, tekst.length - 1)]! : soort === "kast" || soort === "plaat" || soort === "polygoon" ? tekst[Math.min(k, tekst.length - 1)]! : tekst[Math.min(k, tekst.length - 1)]!;
    fases.push({ tekst: { sleutel, waarden }, skelet, papier, pijlen, veranderd: nu.map((x) => x.paneel.id) });
    vorige = new Map(g.map((x) => [x.paneel.id, k]));
  }
  void vorige;
  // VK4 e: de kraag in de bak (de vouwreeks eindigt met de beklede kraag)
  if (soort === "veelhoekKraag" && fases.length && fases.length < tekst.length) fases.push({ ...fases.at(-1)!, tekst: { sleutel: tekst[tekst.length - 1]! }, pijlen: [], veranderd: ["in de bak"] });
  // SC6 d: methode kruis: de inkeping door papier en karton
  if (soort === "schot" && opties.kruis && fases.length) fases.push({ ...fases.at(-1)!, tekst: { sleutel: tekst[3]! }, pijlen: [], veranderd: ["inkeping"] });
  // VR4: elk volgend deel als eigen fase (helemaal gevouwen), met de vorige delen erbij
  let eerder = fases.at(-1)?.papier ?? [];
  delen.slice(1).forEach((u, i) => {
    const gi = vouw(u, skelet, zijden, soort, opties.t);
    const papier = [...eerder, ...gi.map((x) => ({ punten: x.paneel.punten.map((p) => matPunt(x.gevouwen, lokaal(p))), lijm: lijmVan(x.gevouwen), paneel: `${i + 1}:${x.paneel.id}` }))];
    fases.push({ tekst: { sleutel: "vouw.deel", waarden: { n: i + 2, naam: String(u.naam) } }, skelet, papier, pijlen: [], veranderd: gi.map((x) => `${i + 1}:${x.paneel.id}`) });
    eerder = papier;
  });
  // VR1: hoogstens 6; meer delen: de laatste fases samen
  while (fases.length > 6) {
    const laatste = fases.pop()!;
    const voor = fases.at(-1)!;
    fases[fases.length - 1] = { ...laatste, tekst: { sleutel: "vouw.overige" }, veranderd: [...voor.veranderd, ...laatste.veranderd] };
  }
  // H23.3: een linnen scharnierstrook: a. op plaat 1, b. over de spleet op plaat 2, c. proefvouwen
  if (vlak.id === "scharnier" && fases.length >= 3) {
    const sleutels = ["vouw.strookEen", "vouw.strookTwee", "vouw.strookProef"];
    return fases.slice(-3).map((f, i) => ({ ...f, tekst: { sleutel: sleutels[i]! } }));
  }
  return fases;
}

/** De omvattende rechthoek van een veelhoek (het vel vóór de hoeken eraf zijn). */
function rechthoek(p: Punt[]): Punt[] {
  const xs = p.map((q) => q.x);
  const ys = p.map((q) => q.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}

function hoogteSkelet(skelet: Blok3D[]): number {
  return Math.max(...skelet.map((b) => b.max[1])) - Math.min(...skelet.map((b) => b.min[1]));
}

/**
 * De stand van een paneel als alleen de vouwen tot en met ronde k gemaakt zijn: de keten van ouders, met elke vouw van
 * een latere ronde plat.
 */
export function platBij(x: Geplaatst, alle: Geplaatst[], r: Map<string, number>, k = 0): Mat {
  const perId = new Map(alle.map((y) => [y.paneel.id, y]));
  const keten: Geplaatst[] = [];
  for (let y: Geplaatst | undefined = x; y; y = y.ouder ? perId.get(y.ouder) : undefined) keten.unshift(y);
  // basis: de plaatsing van het basispaneel
  let m = keten[0]!.gevouwen;
  for (const y of keten.slice(1)) {
    if ((r.get(y.paneel.id) ?? 0) <= k) {
      // deze vouw is al gemaakt: de stand ten opzichte van de ouder zoals gevouwen
      const ouder = perId.get(y.ouder!)!;
      m = matMaal(m, matMaal(inverse(ouder.gevouwen), y.gevouwen));
    }
    // anders: plat (geen draaiing ten opzichte van de ouder)
  }
  return m;
}

/** Inverse van een starre matrix (draaiing + verschuiving). */
function inverse(m: Mat): Mat {
  const r = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
  const t = [m[3], m[7], m[11]];
  const ti = [0, 1, 2].map((i) => -(r[i * 3]! * t[0]! + r[i * 3 + 1]! * t[1]! + r[i * 3 + 2]! * t[2]!));
  return [r[0]!, r[1]!, r[2]!, ti[0]!, r[3]!, r[4]!, r[5]!, ti[1]!, r[6]!, r[7]!, r[8]!, ti[2]!];
}



/** Kast (H2.1): de rechthoek van de platen op het vel: de omvattende rechthoek binnen de omslagvouwen. */
function binnenRand(u: Uitslagdeel): Punt[] {
  const xs = u.vouwlijnen.filter((l) => Math.abs(l.van.x - l.naar.x) < 1e-6).map((l) => l.van.x);
  const ys = u.vouwlijnen.filter((l) => Math.abs(l.van.y - l.naar.y) < 1e-6).map((l) => l.van.y);
  const x0 = xs.length >= 2 ? Math.min(...xs) : 0;
  const x1 = xs.length >= 2 ? Math.max(...xs) : u.breedte;
  const y0 = ys.length >= 2 ? Math.min(...ys) : 0;
  const y1 = ys.length >= 2 ? Math.max(...ys) : u.hoogte;
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 },
  ];
}
