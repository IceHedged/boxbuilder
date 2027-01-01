// H30, OP8 en OP6 (vanaf 0.8.6, bouwplan 0.8.6 6.2, stap H2): de recepten "opening snijden" (in de stap karton) en
// "papier in de opening insnijden" (bij het bekleden). De plaat ligt plat op de tafel, de onderrand naar de lezer. Een
// plaat met een gat bestaat uit blokken van één stuk (OP7, `gatBlokken`): de tekening toont één plaat zonder naad.
// Eén handeling per beeld (H25). Geen DOM. Alle maten in mm.
import { flapVormen, gatBlokken, gatFlappen, gatLijnen, gatRuimte, getoondeGatMaat, rechthoekLangsAssen, uitPunten, vrijeOpening, vrijeSneden, vrijGatBlokken, type FlapRand, type Flappen, type PlaatAssen, type PlaatRand } from "../bouwstenen/opening";
import { BOOG_VV2, omtrekVan } from "../bouwstenen/vorm";
import { plaat as nieuwePlaat, type Gat, type Plaat, type Punt2 } from "../bouwstenen/karton";
import { blokTussen, inverseMat, matPunt, omhulling, prismaBlok, transformeer, vlakAssen, vormVan, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import { draaiBeeld } from "./geheel";
import { openingRuimte, WAND } from "../modulair/bouw";
import type { Kant } from "../modulair/boom";
import { letterVan, nieuwBeeld, type Beeld, type BeeldDeel, type BeeldMaat, type BeeldPapier, type Materiaal, type Richtlijn } from "./handeling";
import { delenVan, g, herzien, plaatMetCode, zin, type ReceptContext } from "./recept";
import { vouwenOmRand } from "./vouw";
import { contextVan } from "../bekleding/uitslagen";
import type { Bekledingsvlak } from "../bekleding/vlakken";
import { vlakIdsVan } from "../bekleding/toewijzing";
import { lidSleutel, vlakFase } from "../onderdelen"; import { dekkenElkaar } from "./geometrie"; import { HANDVAT_CODE, handvatStukken } from "../modulair/module/handvat";
import { stapBlokken } from "../handleiding";

/** HM5: het uitgesneden stuk hangt zo hoog boven zijn plaats. */
const AFSTAND = 15;
/** Een vel dat op een vlak ligt, is 0,05 van dat vlak getekend (TV2: zijn vlak ligt vóór het karton). */
const ZICHT = 0.05;

const r1 = (n: number) => Math.round(n * 10) / 10 + 0;
const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/**
 * De plaat plat op de tafel: x langs de lengte, de dikte omhoog (y), de onderrand naar de lezer (+z). `rechthoek`: de
 * omvattende rechthoek, ook bij een vorm (een plaat met gaten en rechthoekige uitsparingen, zie `openingDelen`).
 */
function plat(p: Plaat, t: number, omgedraaid: boolean, rechthoek = false) {
  const L = p.lengte;
  const H = p.breedte;
  // omgedraaid (om de staande as van de plaat): de binnenkant boven, de linkerrand rechts
  const X = (x: number) => (omgedraaid ? L - x : x);
  const W = (x: number, y: number, h: number): Vec3 => [X(x), h, H - y];
  const assen: PlaatAssen = { u: 0, v: 2, vTegen: true, ...(omgedraaid ? { uTegen: true } : {}) };
  const blok = p.vorm && !rechthoek
    ? prismaBlok(p.code, p.code, "plaat", 1, p.vorm.map(([x, y]) => [X(x), H - y] as [number, number]), 0, t)
    : blokTussen(p.code, p.code, "plaat", [0, 0, 0], [L, t, H]);
  return { L, H, W, assen, blok };
}

/** De delen van de plaat, met de code één keer: op het grootste deel. */
function plaatDelen(blokken: Blok3D[]): BeeldDeel[] {
  const opp = (b: Blok3D) => (b.max[0] - b.min[0]) * (b.max[2] - b.min[2]);
  const groot = blokken.reduce((a, b) => (opp(b) > opp(a) ? b : a));
  return delenVan(blokken, () => "rest").map((d) => {
    if (d.blok === groot) return d;
    const { code: _, ...zonder } = d;
    return zonder;
  });
}

/**
 * De boog van een uitsparing (de punten van de vorm binnen haar omvattende rechthoek), van rechts naar links. Een
 * rechthoekige uitsparing (stap I) geeft haar vier hoeken.
 */
function boogVan(p: Plaat, u: Gat): Punt2[] {
  const punten = (p.vorm ?? []).filter(([x, y]) => x >= u.x - 1e-6 && x <= u.x + u.l + 1e-6 && y >= u.y - 1e-6 && y <= u.y + u.b + 1e-6);
  // V355: een rechthoekige uitsparing tot het eind van de plaat mist in de vorm haar hoek op de rand; die
  // komt erbij (een rechthoek, geen boog). Alleen bij minder dan 4 punten, alle op een hoek (G22).
  const hoeken: Punt2[] = [[u.x, u.y], [u.x + u.l, u.y], [u.x + u.l, u.y + u.b], [u.x, u.y + u.b]];
  const isHoek = (q: Punt2) => hoeken.some((h) => Math.abs(h[0] - q[0]) <= 1e-6 && Math.abs(h[1] - q[1]) <= 1e-6);
  if (punten.length === 3 && punten.every(isHoek)) return [...punten, hoeken.find((h) => !punten.some((q) => Math.abs(h[0] - q[0]) <= 1e-6 && Math.abs(h[1] - q[1]) <= 1e-6))!];
  return punten;
}

/**
 * H30, OP2, OP7 (bouwplan 0.8.6, stap M): de plaat in de beelden: met gaten een plaat in delen zonder naad
 * (`gatBlokken`). Een plaat met gaten én uitsparingen (een lade op de bodem naast een deurtje in dezelfde wand) is
 * de omvattende rechthoek, met de rechthoekige uitsparingen als gaten aan de rand, zoals in 3D (modulair/bouw.ts).
 */
function openingDelen(p: Plaat, t: number, omgedraaid: boolean) {
  const gaten = p.gaten ?? [];
  const uitsparingen = p.uitsparingen ?? [];
  // een gat in een plaat met een boog (halve maan) bestaat niet: een deurtje zit in een wand van de doos (DT1)
  if (p.vorm && gaten.length > 0 && !uitsparingen.every((u) => boogVan(p, u).length === 4)) throw new Error(`H30, OP7: een gat in een veelhoek kan niet (${p.code})`);
  const vlak = plat(p, t, omgedraaid, gaten.length > 0);
  // H27.27, VV4, V386 (0.9.4): een plaat met een vrij gat is in de beelden dezelfde plaat als in 3D (bolle stukken rond
  // de veelhoek van het gat, `vrijGatBlokken`); zonder vrij gat het raster van OP7 (G22)
  if (gaten.some(isVrijGat)) return { ...vlak, delen: () => p.vorm && p.code.startsWith(HANDVAT_CODE) ? plaatMetCode(handvatStukken(p, t, (x, y) => vlak.W(x, y, 0))) /* 27.35, MO3: met zijn ronde hoeken */ : plaatDelen(vrijGatBlokken(vlak.blok, [...gaten, ...uitsparingen], vlak.assen)) };
  return { ...vlak, delen: () => plaatDelen(gaten.length > 0 ? gatBlokken(vlak.blok, [...gaten, ...uitsparingen], vlak.assen) : [vlak.blok]) };
}

/** OP7; H27.27, VV4 (0.9.4): een stuk van de plaat van het recept: de plaat, een cel van het raster (`-g`) of een bol stuk rond een vrij gat (`-v`). */
const isPlaatStuk = (b: Blok3D, code: string): boolean => b.id === code || b.id.startsWith(`${code}-g`) || new RegExp(`^${code.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-v\\d+$`).test(b.id);

/** H27.27, VV3, V365: een gat met een vorm of omtrek dat geen rechthoek langs de assen is (anders OP6, zoals `vrijGatLijnen`). */
export const isVrijGat = (g: Gat): boolean => !((!g.vorm && !g.omtrek) || rechthoekLangsAssen(g.vorm));

/** VV2: de omtrek van een gat op de plaat (de echte snijlijn, anders de vorm, anders de rechthoek). */
const gatOmtrek = (g: Gat): Punt2[] => (g.omtrek ? g.omtrek.map(([x, y]) => [x, y] as Punt2) : g.vorm ? omtrekVan(g.vorm, BOOG_VV2) : [[g.x, g.y], [g.x + g.l, g.y], [g.x + g.l, g.y + g.b], [g.x, g.y + g.b]]);

/** De beelden van een recept achter `eerder` beelden van dezelfde stap: de letters lopen door. */
function verder(beelden: Beeld[], stap: number, eerder: number): Beeld[] {
  return beelden.map((b, i) => {
    const letter = letterVan(eerder + i);
    return { ...b, letter, id: `${stap}${letter}` };
  });
}

/** OP8 (stap I): in de stap karton, na het snijoverzicht: elke plaat met een gat of een uitsparing (een lade in een wand). */
export function openingenInKarton(c: ReceptContext, eerder: number): Beeld[] {
  const platen = c.r.karton.filter((p) => p.aantal > 0 && ((p.gaten?.length ?? 0) > 0 || (p.uitsparingen?.length ?? 0) > 0));
  return verder(openingSnijden({ platen, stap: c.stap.nummer, groep: "karton", t: c.t, metAantal: herzien(c.r) }), c.stap.nummer, eerder);
}

/**
 * OP6 (stap I): na het buitenvel van een vlak met een plaat met een gat: het papier in het gat insnijden en de flappen
 * omvouwen (a en b). Een uitsparing heeft geen eigen beeld: haar omslag gaat zoals een bovenrand (BK1).
 */
export function gatPapierNaBekleden(c: ReceptContext, eerder: Beeld[]): Beeld[] {
  const vorige = eerder.at(-1);
  const vlak = c.stap.vlak;
  const v = vlak ? c.vlakken.find((x) => x.id === vlak) : undefined;
  if (!v || vlakFase(v) !== 3) return [];
  const mat = c.materiaalVan(v.id, c.stap.nummer);
  if (!mat) return [];
  const codes = new Set(v.blokken.map((z) => c.alle.find((b) => b.id === z.id)?.code).filter((x): x is string => !!x));
  const platen = c.r.karton.filter((p) => codes.has(p.code) && (p.gaten?.length ?? 0) > 0 && !v.extra?.schotten?.some((s) => s.handvat && s.code === p.code)); // (27.35, FA33: het greepgat van een handvatschot hoort bij zijn eigen beelden)
  // VN3 (bouwplan 0.8.7): een spiegel met een gat (het ondervel van een dek of klep) heeft geen flappen om het gat: het gat
  // is al uit het vel gesneden (de sneden van de uitslag); dan geen insnijden
  const keuzeV = c.papier.flatMap((x) => x.keuzes).find((k) => k.laag === (v.extra?.laag ?? vlak));
  if (keuzeV && v.extra?.plaat?.gat && !keuzeV.optie.delen.some((d) => d.uitslag?.gatRanden?.length)) return [];
  const laag = (c.o.bekleding ?? []).filter((b) => b.vlakken === v.id || vlakIdsVan(b.vlakken).includes(v.id)).at(-1);
  const o = laag?.o ?? v.extra?.o ?? contextVan(c.o).o;
  // BC11 (stap M, MT12): meer platen met een gat in één vel (twee deurtjes in twee wanden): de zin noemt de wand
  const wandVan = (plaat: Plaat) => {
    const stuk = c.alle.find((b) => b.code === plaat.code && b.stuk)?.stuk;
    const kant = Object.entries(WAND).find(([, w]) => w === stuk)?.[0];
    return platen.length > 1 && kant ? { wand: `wand.${kant}` } : {};
  };
  // V340 (ronde 0.9.3): bij schotten bekleden toont elk vel zijn eigen schot (SC4); het schot met het gat (SG)
  // staat dan niet altijd in het laatste beeld van de stap, maar in het laatste beeld met zijn stukken
  const vorigeVan = (plaat: Plaat): Beeld | undefined => {
    // V420 (ronde 0.9.4, stap F): ook een schot met een vrij gat (stukken met een prisma, H27.27)
    if (!plaat.code.startsWith("SG") && !((plaat.gaten ?? []).some(isVrijGat) && c.alle.some((b) => b.code === plaat.code && b.stuk && b.groep === "schot"))) return vorige;
    const stuk = c.alle.find((b) => b.code === plaat.code && b.stuk)?.stuk;
    const met = [...eerder].reverse().find((b) => b.delen.some((d) => d.blok.stuk === stuk));
    if (met || !vorige) return met ?? vorige;
    // (krijgt het schot het vel van een gelijk schot, "SK" × 2, dan staat het in geen beeld: zijn stand in de stap)
    const plat = stapBlokken(c.r, c.stap).filter((b) => b.stuk === stuk);
    // HS25 (BC38): de code van de plaat staat op haar grootste stuk, zoals de tekening een code op één stuk zet
    const opp = (b: Blok3D) => [0, 1, 2].map((k) => b.max[k]! - b.min[k]!).sort((x, y) => y - x).slice(0, 2).reduce((x, y) => x * y, 1);
    const groot = plat.reduce<Blok3D | undefined>((g, b) => (!g || opp(b) > opp(g) ? b : g), undefined);
    return plat.length ? { ...vorige, delen: plat.map((blok): BeeldDeel => ({ blok, rol: "rest", ...(blok === groot ? { code: plaat.code } : {}) })) } : vorige;
  };
  // H27.27, BE4 (0.9.4): het bovenvel van een plateau (de lagen samen, met de diepte van het bed of n × t): een eigen recept
  if (v.extra?.plaat?.gat?.diepte !== undefined && vorige?.delen.some((d) => d.blok.groep === "plateau")) return verder(plateauPapier(c, v.extra.plaat.gat, vorige, o, mat.kleur), c.stap.nummer, eerder.length);
  const uit = platen.flatMap((plaat) => inDeDoos(c, plaat, vorigeVan(plaat), papierInsnijden({ plaat, stap: c.stap.nummer, groep: c.stap.onderdeel ?? c.stap.id, t: c.t, o, kleur: mat.kleur, ...wandVan(plaat) })));
  // H27.31, SI3, V606 (0.9.6, stap E): n gelijke borden: "× n" ook bij het insnijden en het omvouwen van het venster
  const n = v.extra?.plaat?.gat ? (v.extra.plaat.aantal ?? 1) : 1;
  if (n > 1) for (const b of uit) b.symbolen.push({ soort: "herhaal", tekst: `× ${n}` });
  // besluit V96 (stap J): een volle opening boven de onderrand (V53, een lade op niveau 2) is in het buitenvel een gat
  // tussen de zijwanden (t van elke hoek). Het krijgt "papier insnijden" zoals een gat, in de doos. Er is geen plaat met
  // een gat: het recept krijgt de hele wand (buitenmaat, zoals de strook) met dat gat; de zijflappen gaan om de kopse
  // kant van de zijwand (niet ingekort, zoals de uitslag)
  // LN1 (0.9.5): een opening in de wand van een losse bak hoort bij het vlak van die bak (niet bij dat van de doos)
  const volBoven = (c.r.modulair?.openingen ?? []).filter((op) => !((op.gebied && op.soort !== "vol") || op.z0 <= 1e-9) && (!op.gastheer || v.id.startsWith(`${op.gastheer.vlak}.`)) && (v.openingen ?? []).some((x) => x.wand === op.kant && x.x0 === undefined && Math.abs(x.z0 - op.z0) < 1e-9));
  for (const op of volBoven) {
    const id = op.gastheer?.blok ?? WAND[op.kant];
    const stroken = c.alle.filter((b) => b.id.startsWith(`${id}.`) && /^W[OB]\d/.test(b.code));
    if (stroken.length === 0) continue;
    const lang = op.kant === "voor" || op.kant === "achter";
    // LN1 (0.9.5, 27.23): in de wand van een losse bak geldt de dikte van de bak (zijn eigen dikte), niet die van de doos
    const t = op.gastheer?.dikte ?? c.t;
    const L = op.wand.lengte + (lang ? 0 : 2 * t);
    const plaat: Plaat = { ...nieuwePlaat(id, L, op.wand.hoogte, "overig"), gaten: [{ x: t, y: op.z0, l: L - 2 * t, b: op.z1 - op.z0 }] };
    const beelden = papierInsnijden({ plaat, stap: c.stap.nummer, groep: c.stap.onderdeel ?? c.stap.id, t, o, kleur: mat.kleur, rand: { x0: -Infinity, y0: 0, x1: Infinity, y1: op.wand.hoogte }, noemt: [...new Set(stroken.map((b) => b.code))], ...(volBoven.length > 1 ? { wand: `wand.${op.kant}` } : {}) });
    uit.push(...inDeDoos(c, plaat, vorige, beelden, { stukken: stroken, langs: lang ? 0 : t, ...(op.gastheer ? { kant: op.kant } : {}) }));
  }
  return verder(uit, c.stap.nummer, eerder.length);
}

/**
 * PH-095-19 (0.9.7, stap C2; V795; HM3, `herzien`): ging het onderdeel in het vorige beeld naar het bodemvel ("Zet de bak met de
 * bodem op het vel"), dan staat het daar in het beeld erna ook: de delen en hun papier op hun eindplaats. Zij bleven 25 boven
 * het vel zweven, terwijl de lezer in de boog snijdt.
 */
function neergezet(c: ReceptContext, vorige: Beeld): Beeld {
  const bw = vorige.beweging;
  if (!herzien(c.r) || vorige.soort !== "plaatsen" || !bw || bw.richting[1] > -0.999) return vorige;
  const d = [0, 1, 2].map((i) => bw.eind[i]! - bw.begin[i]!) as Vec3;
  const mee = new Set(bw.actie);
  const schuif = (b: Blok3D) => (mee.has(b.id) || (b.volgt !== undefined && mee.has(b.volgt)) ? transformeer(b, [1, 0, 0, d[0], 0, 1, 0, d[1], 0, 0, 1, d[2]]) : b);
  return {
    ...vorige,
    delen: vorige.delen.map((x) => ({ ...x, blok: schuif(x.blok), ...(x.vol ? { vol: schuif(x.vol) } : {}) })),
    papier: vorige.papier.map((q) => (q.opActie ? { ...q, punten: q.punten.map((p) => [p[0] + d[0], p[1] + d[1], p[2] + d[2]] as Vec3) } : q)),
  };
}

/**
 * GP3, BK4 (stap K): na het buitenvel van een vlak met een halve maan of duimuitsparing: (a) het papier in de boog van
 * het midden van de bovenrand uit insnijden, om de 10°, tot t van de boog; (b) de flappen om de boog naar binnen vouwen
 * (een deel tegen de rand, t breed, de rest op de binnenkant). Het werkstuk staat zoals in het laatste beeld van de stap.
 */
export function boogPapierNaBekleden(c: ReceptContext, eerder: Beeld[]): Beeld[] {
  const vorige = eerder.length ? neergezet(c, eerder.at(-1)!) : undefined;
  const vlak = c.stap.vlak;
  const v = vlak ? c.vlakken.find((x) => x.id === vlak) : undefined;
  // GP3, SF3, V360 (O-093-4): ook de duimuitsparing van een schuifdeksel (een liggende plaat; het bovenvel, met omslag)
  const liggend = !!v?.extra?.plaat?.boog && (v.extra.plaat.omslag ?? 15) > 0;
  if (!vorige || !v || !(v.openingen?.some((o) => o.boog) || liggend)) return [];
  const mat = c.materiaalVan(v.id, c.stap.nummer);
  if (!mat) return [];
  const ids = new Set(v.blokken.map((z) => z.id));
  const eigen = c.alle.filter((b) => ids.has(b.id));
  const metBoog = new Set(c.r.karton.filter((p) => p.uitsparingen?.length && p.vorm).map((p) => p.code));
  const wanden = eigen.filter((b) => metBoog.has(b.code) && b.prisma && b.prisma.punten.length >= 23);
  if (wanden.length === 0) return [];
  const doos = omhulling(eigen);
  const t = c.t;
  const materiaal: Exclude<Materiaal, { soort: "karton" }> = { soort: "papier", rol: "buiten", kleur: mat.kleur, vlak: v.id, stap: c.stap.nummer };
  // het werkstuk staat zoals in het vorige beeld: zijn delen zijn daar verplaatst (en soms gedraaid, `vorm.matrix`)
  const inBeeld = new Map(vorige.delen.map((d) => [d.blok.id, d.blok]));
  const vellen: BeeldPapier[] = [];
  const gevouwen: BeeldPapier[] = [];
  const lijnen: Richtlijn[] = [];
  const pijlen: Beeld["pijlen"] = [];
  for (const w of wanden) {
    const hier = inBeeld.get(w.id);
    if (!hier) continue;
    const vorm = vormVan(hier);
    if (!vorm.prisma) continue;
    const as = vorm.prisma.as;
    const [a, b] = vlakAssen(as);
    // de buitenkant: de kant van de plaat die het verst van het midden van het vlak ligt; V360: bij een liggende plaat
    // de kant waar het vel van deze stap ligt (in het beeld, terug in de assen van de plaat)
    const m = (doos.min[as]! + doos.max[as]!) / 2;
    const terug = inverseMat(vorm.matrix);
    const velKant = liggend ? vorige.papier.filter((q) => !q.geest && q.materiaal?.vlak === v.id).flatMap((q) => q.punten.map((pt) => matPunt(terug, pt)[as]!)) : [];
    const velM = velKant.length ? velKant.reduce((x, y) => x + y, 0) / velKant.length : undefined;
    // (een liggende plaat ligt in het beeld op een andere plaats dan in de doos: dan de maten van het beeld)
    const z = liggend ? vorm : w;
    const buiten = velM !== undefined ? (Math.abs(z.max[as]! - velM) < Math.abs(z.min[as]! - velM) ? z.max[as]! : z.min[as]!) : Math.abs(w.max[as]! - m) > Math.abs(w.min[as]! - m) ? w.max[as]! : w.min[as]!;
    const binnen = buiten === z.max[as]! ? z.min[as]! : z.max[as]!;
    const naarBuiten = Math.sign(buiten - binnen);
    const P = (u: number, x: number, f: number): Vec3 => {
      const q: Vec3 = [0, 0, 0];
      q[a] = u;
      q[b] = x;
      q[as] = f;
      return matPunt(vorm.matrix, q);
    };
    // de boog: de punten 3 … 21 van de vorm van halveMaan (19 punten, van 0° tot 180°)
    const boog = vorm.prisma.punten.slice(3, 22);
    const k = [(boog[0]![0] + boog[18]![0]) / 2, (boog[0]![1] + boog[18]![1]) / 2] as const;
    const r = Math.hypot(boog[0]![0] - k[0], boog[0]![1] - k[1]);
    const opBoog = (q: readonly [number, number], s: number): [number, number] => [k[0] + (q[0] - k[0]) * s, k[1] + (q[1] - k[1]) * s];
    const fb = buiten + naarBuiten * ZICHT;
    // a. het papier in de boog (actie) met de sneden van het midden uit, tot t van de boog
    vellen.push({ id: `${w.id}-papier-boog`, punten: [...boog.map(([u, x]) => P(u, x, fb))], materiaal, actie: true, vouw: boog.map((_, i) => i < boog.length - 1) });
    for (let i = 1; i < boog.length - 1; i++) {
      const e = opBoog(boog[i]!, (r - t) / r);
      lijnen.push({ van: P(k[0], k[1], fb), naar: P(e[0], e[1], fb) });
    }
    // b. elke flap: tegen de rand (de dikte van de plaat) en op de binnenkant (naar buiten van de boog, r − t lang)
    for (let i = 0; i < boog.length - 1; i++) {
      const p0 = boog[i]!;
      const p1 = boog[i + 1]!;
      const z0 = opBoog(p0, 1 - ZICHT / r);
      const z1 = opBoog(p1, 1 - ZICHT / r);
      gevouwen.push({ id: `${w.id}-flap${i + 1}-rand`, punten: [P(z0[0], z0[1], buiten), P(z1[0], z1[1], buiten), P(z1[0], z1[1], binnen), P(z0[0], z0[1], binnen)], materiaal, actie: true, vouw: [true, false, true, false] });
      const fi = binnen - naarBuiten * ZICHT;
      const mid = opBoog([(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], 1);
      const top = opBoog(mid, (2 * r - t) / Math.hypot(mid[0] - k[0], mid[1] - k[1]));
      const s = (r - t) / r;
      const q0 = opBoog(p0, 1);
      const q1 = opBoog(p1, 1);
      // de basis op de boog: zo breed als de flap op r − t van het midden
      const c0: [number, number] = [mid[0] + (q0[0] - mid[0]) * s, mid[1] + (q0[1] - mid[1]) * s];
      const c1: [number, number] = [mid[0] + (q1[0] - mid[0]) * s, mid[1] + (q1[1] - mid[1]) * s];
      gevouwen.push({ id: `${w.id}-flap${i + 1}-binnen`, punten: [P(c0[0], c0[1], fi), P(c1[0], c1[1], fi), P(top[0], top[1], fi)], materiaal, actie: true, vouw: [true, false, false] });
    }
    // BT6: vouwen heeft een pijl: de flap onderaan de boog gaat om de rand naar de binnenkant
    const onder = boog[9]!;
    const e = opBoog(onder, 0.5);
    pijlen.push({ soort: "boog", van: P(e[0], e[1], fb), via: P(onder[0], onder[1], buiten + naarBuiten * 2), naar: P(onder[0] + (onder[0] - k[0]) * 0.3, onder[1] + (onder[1] - k[1]) * 0.3, binnen - naarBuiten * ZICHT) });
  }
  const { beweging: _b, loep: _l, loepDelen: _ld, actieNaam: _a, vak: _v, vakken: _vk, doel: _d, zonderGeest: _z, papierMetActie: _p, ...basis } = vorige;
  const rest = vorige.delen.map((d): BeeldDeel => ({ ...d, rol: "rest" }));
  const papierRest = vorige.papier.filter((q) => !q.geest).map((q): BeeldPapier => ({ ...q, actie: false, lijm: false }));
  const leeg = { lijm: [], pijlen: [], richtlijnen: [], maten: [] };
  const codes = [...new Set(wanden.map((w) => w.code))];
  // BT13 (blinde lezer K): het papier in de boog hoort bij het vel met de boog (de strook), niet bij het laatste vel van
  // de stap (de bodem)
  const keuze = c.papier.flatMap((x) => x.keuzes).find((k) => k.laag === (v.extra?.laag ?? vlak));
  const vel = keuze?.optie.delen.find((d) => d.uitslag?.gatRanden?.length)?.label;
  const naam = vel ? { actieNaam: { code: vel } } : {};
  const insnijden: Beeld = { ...basis, ...leeg, ...naam, soort: "snijden", zin: zin("beeld.boogInsnijden", { t: g(t) }), noemt: codes, delen: rest, papier: [...papierRest, ...vellen], symbolen: [{ soort: "snijden" }], richtlijnen: lijnen };
  const omvouwen: Beeld = { ...basis, ...leeg, ...naam, soort: "vouwen", zin: zin(liggend ? "beeld.boogOmvouwenPlaat" : "beeld.boogOmvouwen"), noemt: codes, delen: rest, papier: [...papierRest, ...gevouwen], symbolen: [{ soort: "aandrukken" }], pijlen };
  // VT1 (0.9.0): de vouwlijn volgt de boog; één boogpijl per boog, bij de flap onderaan (zoals de pijl van BT6)
  {
    const alle = vouwenOmRand(gevouwen);
    const perBoog = new Map<string, typeof alle>();
    gevouwen.filter((q) => q.id.endsWith("-rand")).forEach((q, i) => {
      const sleutel = q.id.replace(/-flap\d+-rand$/, "");
      if (alle[i]) perBoog.set(sleutel, [...(perBoog.get(sleutel) ?? []), alle[i]!]);
    });
    const vouwen = [...perBoog.values()].map((vs) => {
      const hoofd = vs[Math.floor(vs.length / 2)]!;
      return { ...hoofd, extra: vs.filter((v) => v !== hoofd).map((v) => [v.van, v.naar] as [Vec3, Vec3]) };
    });
    if (vouwen.length) omvouwen.vouwen = vouwen;
  }
  // LO1, V623 (0.9.6; HL8): in een romp van een nieuwe vorm: het papier in de boog van elke gelijke lade ("× 4"). `maalN`
  // maakt er met twee gelijke rompen × 8 van; het stond op × 2.
  // HL8, O-096-49 (0.9.7, V685): het teken geldt voor elke doos, ook met één romp (eerst alleen in een romp van een
  // nieuwe vorm, G22); ook voor n gelijke losse bakken met een duimgreep. O-096-96 j (de zwenkdoos) blijft open
  const n = c.stap.herhaling ?? 1;
  if (n > 1) for (const b of [insnijden, omvouwen]) b.symbolen = [...b.symbolen, { soort: "herhaal", tekst: `× ${n}` }];
  return verder([insnijden, omvouwen], c.stap.nummer, eerder.length);
}

/**
 * OP6, besluit V93 (stap I): het binnenkruis houdt zijn arm bij een gedeeltelijke opening; na het drogen wordt het
 * binnenpapier gelijk met de rand van de opening afgesneden. Eén beeld na het binnenvel: het papier in elke opening
 * (actie), op de binnenkant van de wand; de doos zoals in het laatste beeld van de stap.
 */
export function binnenpapierNaDrogen(c: ReceptContext, eerder: Beeld[]): Beeld[] {
  const vorige = eerder.at(-1);
  const vlak = c.stap.vlak;
  const v = vlak ? c.vlakken.find((x) => x.id === vlak) : undefined;
  if (!vorige || !v || v.groep !== "binnen" || !v.openingen?.some((o) => o.x0 !== undefined)) return [];
  const mat = c.materiaalVan(v.id, c.stap.nummer);
  if (!mat) return [];
  const materiaal: Exclude<Materiaal, { soort: "karton" }> = { soort: "papier", rol: "binnen", kleur: mat.kleur, vlak: v.id, stap: c.stap.nummer };
  const doos = omhulling(c.r.blokken);
  const vellen: BeeldPapier[] = [];
  for (const op of (c.r.modulair?.openingen ?? []).filter((o) => o.gebied && o.soort !== "vol")) {
    const ru = openingRuimte(c.r, op);
    if (!ru) continue;
    // de dikte van de wand: z bij voor en achter, x bij links en rechts; de binnenkant is de kant naar het midden
    const as = op.kant === "voor" || op.kant === "achter" ? 2 : 0;
    const langs = as === 2 ? 0 : 2;
    const m = (doos.min[as]! + doos.max[as]!) / 2;
    const vlakBinnen = Math.abs(ru.min[as]! - m) < Math.abs(ru.max[as]! - m) ? ru.min[as]! : ru.max[as]!;
    const f = vlakBinnen + Math.sign(m - vlakBinnen) * 2 * ZICHT;
    const p = (h: number, y: number): Vec3 => (as === 2 ? [h, y, f] : [f, y, h]);
    // het binnenpapier op de wand begint boven de bodem (H4: de arm van het kruis)
    const y0 = Math.max(ru.min[1]!, doos.min[1]! + c.t);
    const y1 = ru.max[1]!;
    if (y1 <= y0) continue;
    vellen.push({ id: `binnen-opening${vellen.length + 1}`, punten: [p(ru.min[langs]!, y0), p(ru.max[langs]!, y0), p(ru.max[langs]!, y1), p(ru.min[langs]!, y1)], materiaal, actie: true });
  }
  if (vellen.length === 0) return [];
  const { beweging: _b, loep: _l, loepDelen: _ld, actieNaam: _a, vak: _v, vakken: _vk, doel: _d, zonderGeest: _z, papierMetActie: _p, ...basis } = vorige;
  const beeld: Beeld = {
    ...basis,
    soort: "snijden",
    zin: zin(vellen.length > 1 ? "beeld.binnenpapierOpeningen" : "beeld.binnenpapierOpening"),
    noemt: [],
    delen: vorige.delen.map((d) => ({ ...d, rol: "rest" })),
    papier: [...vorige.papier.map((q) => ({ ...q, actie: false, lijm: false })), ...vellen],
    lijm: [],
    pijlen: [],
    richtlijnen: [],
    maten: [],
    symbolen: [{ soort: "snijden" }],
  };
  return verder([beeld], c.stap.nummer, eerder.length);
}

/**
 * OP6 (stap I): het recept legt de plaat plat op de tafel (de buitenkant onder, de onderrand naar de lezer). In de doos
 * zit de wand al vast: de doos ligt op die wand, de binnenkant boven. De delen en het geplakte papier van het laatste
 * beeld van de stap gaan mee (zelfde stand als de plaat in het recept); de plaat van het recept vervalt.
 */
function inDeDoos(c: ReceptContext, plaat: Plaat, vorige: Beeld | undefined, beelden: Beeld[], wand?: { stukken: Blok3D[]; langs: number; kant?: Kant }): Beeld[] {
  // V96: een wand met een volle opening: de stroken (het recept heeft de hele wand, `langs` verder aan elke kant)
  const rust = c.alle.filter((b) => b.code === plaat.code && b.stuk);
  // H27.27, VV5 (0.9.4): een vrij gat: de stukken zoals zij in het vorige beeld staan (daar staan de delen die meegaan);
  // de rustende stand kan anders zijn. Zonder vrij gat zoals eerder (G22).
  const inBeeld = (plaat.gaten ?? []).some(isVrijGat) ? (vorige?.delen.map((d) => d.blok).filter((b) => b.code === plaat.code && b.stuk) ?? []) : [];
  const stukken = wand?.stukken ?? (inBeeld.length ? inBeeld : rust);
  const id = wand ? plaat.code : stukken[0]?.stuk;
  // LN1 (0.9.5): de wand van een losse bak (geen wand van de doos) geeft haar kant mee
  const kant = wand?.kant ?? ((Object.entries(WAND).find(([, w]) => w === id)?.[0] ?? undefined) as Kant | undefined);
  // H27.31, SI3, V606 (0.9.6, stap E): het bord van een etiketvak is één blok met een venster. Het ligt
  // met de buitenkant onder, zoals de plaat van het recept: het bord van het werkstuk komt op haar plaats, met zijn papier
  const bord = !id ? vorige?.delen.map((d) => d.vol ?? d.blok).find((b) => b.code === plaat.code && b.venster) : undefined;
  if (vorige && bord) {
    const h = omhulling([bord]);
    const recept = omhulling((beelden[0]?.delen ?? []).filter((d) => isPlaatStuk(d.blok, plaat.code)).map((d) => d.blok));
    // V606 (de eindmeting van stap E): een bord voor de linker- of rechterwand ligt met zijn lengte van voor naar achter:
    // het recept draait een kwartslag mee (om y), anders lag het papier dwars op het bord
    const dwars = Math.abs(h.max[0] - h.min[0] - (recept.max[0] - recept.min[0])) > 0.5;
    const kwart: Mat = [0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0];
    const bron = dwars ? beelden.map((b) => draaiBeeld(b, kwart, new Set(b.delen.map((d) => d.blok.id)))) : beelden;
    const doel = omhulling((bron[0]?.delen ?? []).filter((d) => isPlaatStuk(d.blok, plaat.code)).map((d) => d.blok));
    // de buitenkant ligt op de tafel van het recept onder. In de vouwbeelden ligt zij boven (dan 180° om x) of al onder
    // (een bord voor de linkerwand): dat zegt het grootste paneel van het vel
    const vlakVan = (q: BeeldPapier) => ([0, 2] as const).reduce((m, i) => m * (Math.max(...q.punten.map((pt) => pt[i]!)) - Math.min(...q.punten.map((pt) => pt[i]!))), 1);
    const front = [...vorige.papier].filter((q) => !q.id.endsWith(":voor")).sort((x, y) => vlakVan(y) - vlakVan(x))[0];
    const boven = !front || front.punten[0]![1]! > (h.min[1] + h.max[1]) / 2;
    const S: Mat = boven
      ? [1, 0, 0, doel.min[0] - h.min[0], 0, -1, 0, doel.min[1] + h.max[1], 0, 0, -1, doel.min[2] + h.max[2]]
      : [1, 0, 0, doel.min[0] - h.min[0], 0, 1, 0, doel.min[1] - h.min[1], 0, 0, 1, doel.min[2] - h.min[2]];
    const omslag = vorige.papier.filter((q) => !q.geest && !q.id.endsWith(":voor")).map((q): BeeldPapier => ({ ...q, punten: q.punten.map((pt) => matPunt(S, pt)), actie: false, lijm: false }));
    return bron.map((b) => ({ ...b, delen: [...b.delen.filter((d) => !isPlaatStuk(d.blok, plaat.code)), { blok: transformeer(bord, S), rol: "rest" as const, code: plaat.code }], papier: [...omslag, ...b.papier] }));
  }
  if (vorige && id && !kant) return liggend(c, plaat, id, vorige, beelden);
  if (!vorige || !id || !kant) return beelden;
  const as = kant === "voor" || kant === "achter" ? 0 : 2;
  const langs = (k: number) => (k === as ? (wand?.langs ?? 0) : 0);
  const min: Vec3 = [0, 1, 2].map((k) => Math.min(...stukken.map((b) => b.min[k]!)) - langs(k)) as Vec3;
  const max: Vec3 = [0, 1, 2].map((k) => Math.max(...stukken.map((b) => b.max[k]!)) + langs(k)) as Vec3;
  const L = plaat.lengte;
  const H = plaat.breedte;
  // van de wereld naar de tafel van het recept: X = L − x (omgedraaid), Y = de diepte vanaf de buitenkant, Z = H − y
  const Z: [number, number, number, number] = [0, -1, 0, H + min[1]];
  const M: Mat =
    kant === "voor" ? [-1, 0, 0, L + min[0], 0, 0, -1, max[2], ...Z]
    : kant === "achter" ? [1, 0, 0, L - max[0], 0, 0, 1, -min[2], ...Z]
    : kant === "links" ? [0, 0, -1, L + min[2], 1, 0, 0, -min[0], ...Z]
    : [0, 0, 1, L - max[2], -1, 0, 0, max[0], ...Z];
  const eigen = (b: Blok3D) => isPlaatStuk(b, plaat.code);
  // V103 (stap J, BC31): een gat met een deurtje (de scharnierzijde zonder flap). Het deurtje staat open, zoals de wanden
  // van D2 met de deuren open bekleed worden (N55); de bak kan dan niet op die wand liggen (het deurtje hangt door de
  // tafel). De bak blijft op zijn bodem staan; het recept gaat terug naar de doos en wordt van binnen bekeken (KH4b).
  if (plaat.gaten?.some((x) => x.zonderFlap)) {
    const terug = inverseMat(M);
    // (de doos op haar eindplaats: in het vorige beeld hangt zij boven het vel)
    const bw = vorige.beweging;
    const dv: Vec3 = bw ? [0, 1, 2].map((i) => bw.eind[i]! - bw.begin[i]!) as Vec3 : [0, 0, 0];
    const mee = new Set(bw?.actie ?? []);
    const schuif = (b: Blok3D) => (mee.has(b.id) || (b.volgt !== undefined && mee.has(b.volgt)) ? transformeer(b, [1, 0, 0, dv[0], 0, 1, 0, dv[1], 0, 0, 1, dv[2]]) : b);
    const doosW = vorige.delen.map((d): BeeldDeel => ({ ...d, blok: schuif(d.blok), ...(d.vol ? { vol: schuif(d.vol) } : {}), rol: "rest" }));
    // stap M (MT12): het papier dat al om de doos zit (een buitenvel om het skelet, dat op het bodemvel gaat), gaat mee
    // naar de eindplaats; het vel op de tafel blijft liggen
    const omDoos = omhulling(vorige.delen.filter((d) => mee.has(d.blok.id) && d.blok.groep === "bak").map((d) => d.blok));
    const opDoos = (q: BeeldPapier) => bw !== undefined && [0, 1, 2].every((i) => Math.max(...q.punten.map((pt) => pt[i]!)) >= omDoos.min[i]! - 1 && Math.min(...q.punten.map((pt) => pt[i]!)) <= omDoos.max[i]! + 1);
    const papierW = vorige.papier.filter((q) => !q.geest).map((q): BeeldPapier => ({ ...q, ...(opDoos(q) ? { punten: q.punten.map((pt) => [pt[0]! + dv[0], pt[1]! + dv[1], pt[2]! + dv[2]] as Vec3) } : {}), actie: false, lijm: false }));
    return beelden.map((b) => {
      const { omgedraaid: _o, ...w } = draaiBeeld(b, terug, new Set(b.delen.map((d) => d.blok.id)));
      void _o;
      return { ...w, vanBinnen: true, delen: [...w.delen.filter((d) => !eigen(d.blok)), ...doosW], papier: [...papierW, ...w.papier] };
    });
  }
  const doos = vorige.delen.map((d): BeeldDeel => ({ ...d, blok: transformeer(d.blok, M), ...(d.vol ? { vol: transformeer(d.vol, M) } : {}), rol: "rest" }));
  const papier = vorige.papier.filter((q) => !q.geest).map((q): BeeldPapier => ({ ...q, punten: q.punten.map((pt) => matPunt(M, pt)), actie: false, lijm: false }));
  return beelden.map((b) => ({ ...b, delen: [...b.delen.filter((d) => !eigen(d.blok)), ...doos], papier: [...papier, ...b.papier] }));
}

/**
 * VN3, OP6 (bouwplan 0.8.7, stap J; blinde lezer J-1): een liggende plaat met een gat (een klep, een dekseltje, een
 * dichte bovenkant): het bovenvel ligt erop, de buitenkant boven. Het recept legt de plaat met de buitenkant onder: eerst
 * "Draai … om" (de delen van het laatste beeld, met wat eraan vastzit), dan insnijden en omvouwen in die stand (de
 * delen gaan mee), dan "Draai … terug". De plaat ligt in het laatste beeld van de stap; staat zij daar niet plat (of niet
 * met de buitenkant boven), dan blijven de beelden van het recept zoals zij zijn.
 */
function liggend(c: ReceptContext, plaat: Plaat, id: string, vorige: Beeld, beelden: Beeld[]): Beeld[] {
  const eigen = (b: Blok3D) => b.id === id || b.stuk === id;
  const stukken = vorige.delen.map((d) => d.blok).filter(eigen);
  const codeVan = new Map(vorige.delen.filter((d) => eigen(d.blok) && d.code).map((d) => [d.blok, d.code!] as const));
  if (stukken.length === 0) return beelden;
  const h = omhulling(stukken);
  const L = plaat.lengte;
  const H = plaat.breedte;
  const plat = Math.abs(h.max[0]! - h.min[0]! - L) < 0.5 && Math.abs(h.max[2]! - h.min[2]! - H) < 0.5 && Math.abs(h.max[1]! - h.min[1]! - c.t) < 0.5;
  if (!plat) return staandSchot(c, plaat, stukken, vorige, beelden);
  // van het beeld naar de tafel van het recept (180° om z): X = L − (x − min x), Y = de diepte vanaf de bovenkant,
  // Z = H − (de afstand tot de voorrand) = z − max z + H
  const M: Mat = [-1, 0, 0, L + h.min[0]!, 0, -1, 0, h.max[1]!, 0, 0, 1, H - h.max[2]!];
  // V425 (ronde 0.9.4, stap F): een schot met een vrij gat (prisma's) dat buiten het midden zit: komen de stukken met
  // deze draaiing niet op de stukken van het recept (het gat gespiegeld), dan de stand die past, zoals bij een staand schot
  if (stukken.some((z) => z.prisma)) {
    const doelen = beelden[0]?.delen.filter((d) => isPlaatStuk(d.blok, plaat.code)).map((d) => d.blok) ?? [];
    const past = stukken.every((z) => {
      const t = transformeer(z, M);
      return doelen.some((d) => [0, 1, 2].every((k) => Math.abs(t.min[k]! - d.min[k]!) < 0.5 && Math.abs(t.max[k]! - d.max[k]!) < 0.5));
    });
    if (!past) return staandSchot(c, plaat, stukken, vorige, beelden);
  }
  const naam = lidSleutel(c.stap.onderdeel ? c.onderdelen.find((x) => x.id === c.stap.onderdeel) : undefined);
  const { beweging: _b, loep: _l, loepDelen: _ld, actieNaam: _a, vak: _v, vakken: _vk, doel: _d, zonderGeest: _z, papierMetActie: _p, ...basis } = vorige;
  const papierV = vorige.papier.filter((q) => !q.geest).map((q): BeeldPapier => ({ ...q, actie: false, lijm: false }));
  const draai = (soort: "om" | "terug", delen: BeeldDeel[], papier: BeeldPapier[]): Beeld => {
    const ys = delen.map((d) => d.blok);
    const o = omhulling(ys);
    const my = (o.min[1]! + o.max[1]!) / 2;
    return { ...basis, soort: "omdraaien", zin: zin(soort === "om" ? "beeld.omdraaien" : "beeld.draaiTerug", {}, { actie: naam }), noemt: [naam], delen: delen.map((d) => ({ ...d, rol: "actie", geest: false })), papier, lijm: [], richtlijnen: [], maten: [], symbolen: [{ soort: "omdraaien" }], pijlen: [{ soort: "draai", van: [o.min[0]!, my, o.max[2]! + 5], naar: [o.max[0]!, my, o.max[2]! + 5], tekst: "180°" }] };
  };
  const doos = vorige.delen.filter((d) => !eigen(d.blok)).map((d): BeeldDeel => ({ ...d, blok: transformeer(d.blok, M), ...(d.vol ? { vol: transformeer(d.vol, M) } : {}), rol: "rest" }));
  const papier = papierV.map((q): BeeldPapier => ({ ...q, punten: q.punten.map((pt) => matPunt(M, pt)) }));
  // BC10: de plaat in de beelden van het recept is die van het werkstuk (zijn stukken, gedraaid), niet die van het recept
  const eigenRecept = (b: Blok3D) => isPlaatStuk(b, plaat.code);
  const recept = beelden.map((b) => {
    const vorm = b.delen.find((d) => eigenRecept(d.blok));
    // HS25 (bouwplan 0.8.8, stap G): elk stuk houdt de code die het in het werkstuk had (niet die van het receptdeel)
    const plaatW = stukken.map((z): BeeldDeel => {
      const { code: _c, ...v } = vorm ?? { rol: "rest" as const };
      const code = codeVan.get(z);
      return { ...v, blok: transformeer(z, M), ...(code ? { code } : {}) };
    });
    return { ...b, delen: [...b.delen.filter((d) => !eigenRecept(d.blok)), ...plaatW, ...doos], papier: [...papier, ...b.papier] };
  });
  // "terug": het werkstuk weer in de stand van het begin, met wat het recept eraan deed (het omgevouwen papier)
  const laatste = recept.at(-1);
  if (!laatste) return beelden;
  const terug = inverseMat(M);
  const terugDelen = laatste.delen.map((d): BeeldDeel => ({ ...d, blok: transformeer(d.blok, terug), ...(d.vol ? { vol: transformeer(d.vol, terug) } : {}) }));
  const terugPapier = laatste.papier.map((q): BeeldPapier => ({ ...q, punten: q.punten.map((pt) => matPunt(terug, pt)), actie: false, lijm: false }));
  return [draai("om", vorige.delen, papierV), ...recept, draai("terug", terugDelen, terugPapier)];
}

/**
 * V340 (ronde 0.9.3; DH2, BC10): een schot met een gat staat in het laatste beeld van zijn bekleedstap rechtop
 * (de maker houdt het vast, SC6 c). Insnijden en omvouwen gaan dan met het schot plat op de tafel van het recept: de
 * stukken van het werkstuk (en wat eraan vastzit) komen op de plaats van de plaat van het recept, met hun eigen namen.
 * Past geen stand (elk stuk op een stuk van het recept), dan blijven de beelden van het recept zoals zij zijn.
 */
function staandSchot(c: ReceptContext, plaat: Plaat, stukken: Blok3D[], vorige: Beeld, beelden: Beeld[]): Beeld[] {
  const x = c.stap.onderdeel ? c.onderdelen.find((o) => o.id === c.stap.onderdeel) : undefined;
  if (x?.soort !== "schotten") return beelden;
  const eigenRecept = (b: Blok3D) => isPlaatStuk(b, plaat.code);
  const doelen = beelden[0]?.delen.filter((d) => eigenRecept(d.blok)).map((d) => d.blok) ?? [];
  // (27.35, MO3: het handvatschot heeft in 3D grovere bogen dan op het karton: dan telt welk oppervlak de stukken samen dekken)
  const grof = doelen.length !== stukken.length; if (grof && plaat.code !== HANDVAT_CODE) return beelden; const h = omhulling(stukken);
  const maat = (k: number) => h.max[k]! - h.min[k]!;
  const [a0, a1, a2] = [0, 1, 2].sort((p, q) => maat(q) - maat(p)) as [number, number, number];
  const hr = omhulling(doelen);
  // (een rij van de matrix: de as van de wereld die op deze as van de tafel komt, met teken, en de verschuiving)
  const rij = (as: number, teken: number, doel: number): number[] => {
    const r = [0, 0, 0, 0];
    r[as] = teken;
    r[3] = teken > 0 ? doel - h.min[as]! : doel + h.max[as]!;
    return r;
  };
  const past = (M: Mat) => grof ? dekkenElkaar(stukken.map((z) => transformeer(z, M)), doelen) : stukken.every((z) => {
    const t = transformeer(z, M);
    return doelen.some((d) => [0, 1, 2].every((k) => Math.abs(t.min[k]! - d.min[k]!) < 0.5 && Math.abs(t.max[k]! - d.max[k]!) < 0.5));
  });
  let M: Mat | undefined;
  // (de langste as langs x van het recept, of langs z: een schot dat hoger is dan lang)
  for (const [ax, az] of [[a0, a1], [a1, a0]] as const)
    for (const sx of [1, -1]) for (const sz of [1, -1]) for (const sy of [1, -1]) {
      if (M) break;
      const kandidaat = [...rij(ax, sx, hr.min[0]!), ...rij(a2, sy, hr.min[1]!), ...rij(az, sz, hr.min[2]!)] as unknown as Mat;
      if (past(kandidaat)) M = kandidaat;
    }
  if (!M) return beelden;
  const T = M;
  const ids = new Set(stukken.map((z) => z.id));
  const doos = vorige.delen.filter((d) => !ids.has(d.blok.id)).map((d): BeeldDeel => ({ ...d, blok: transformeer(d.blok, T), ...(d.vol ? { vol: transformeer(d.vol, T) } : {}), rol: "rest" }));
  const codeVan = new Map(vorige.delen.filter((d) => ids.has(d.blok.id) && d.code).map((d) => [d.blok.id, d.code!] as const));
  return beelden.map((b) => {
    const vorm = b.delen.find((d) => eigenRecept(d.blok));
    const plaatW = stukken.map((z): BeeldDeel => {
      const { code: _c, ...v } = vorm ?? { rol: "rest" as const };
      void _c;
      const code = codeVan.get(z.id);
      return { ...v, blok: transformeer(z, T), ...(code ? { code } : {}) };
    });
    return { ...b, delen: [...b.delen.filter((d) => !eigenRecept(d.blok)), ...plaatW, ...doos] };
  });
}

/** V432 (G-2): de zin van een vrij gat met een vorm (BC22: ten hoogste 15 woorden); een cirkel met haar middellijn. */
function gatZin(o: Gat): string {
  const v = o.vorm!.vorm;
  if (v === "cirkel" && Math.abs(o.l - o.b) < 1e-6) return "beeld.openingSnijdenRond";
  return v === "afgerond" ? "beeld.openingSnijdenAfgerond" : v === "veelhoek" ? "beeld.openingSnijdenVeelhoek" : "beeld.openingSnijdenOvaal";
}

/**
 * H30, OP8: "opening snijden": één beeld per plaat met een gat of een uitsparing, met de maten van OP5 (twee plaatsmaten
 * vanaf de linkerrand en de onderrand, en de lengte en hoogte). Het uitgesneden stuk hangt boven zijn plaats (actie).
 */
export function openingSnijden(x: { platen: readonly Plaat[]; stap: number; groep: string; t: number; /** V735: noem bij een halve maan hoeveel gelijke platen er zijn. */ metAantal?: boolean }): Beeld[] {
  const uit: Beeld[] = [];
  for (const p of x.platen) {
    const gaten = p.gaten ?? [];
    const uitsparingen = p.uitsparingen ?? [];
    if (gaten.length === 0 && uitsparingen.length === 0) continue;
    const vlak = openingDelen(p, x.t, false);
    const { W, assen, blok } = vlak;
    const t = x.t;
    const delen = vlak.delen();
    // de uitgesneden stukken: boven hun plaats (HM5)
    const stukken: Blok3D[] = [];
    const richtlijnen: Richtlijn[] = [];
    gatRuimte(blok, gaten, assen).forEach((r, i) => {
      // V432 (stap G, blinde lezer G-2): een vrij gat (VV1) met een vorm: het stuk in die vorm, niet de omvattende
      // rechthoek (de lezer sneed een vierkant). Een gat zonder vorm of met een rechthoek blijft een blok (G22).
      const gv = gaten[i]!;
      if (gv.vorm && gv.vorm.vorm !== "rechthoek") {
        const punten = gatOmtrek(gv).map(([gx, gy]) => [W(gx, gy, 0)[0], W(gx, gy, 0)[2]] as [number, number]);
        stukken.push(prismaBlok(`${p.code}-uit${i + 1}`, p.code, "uitgesneden", 1, punten, t + AFSTAND, 2 * t + AFSTAND));
        const n = punten.length;
        for (const k of [0, Math.floor(n / 4), Math.floor(n / 2), Math.floor((3 * n) / 4)]) richtlijnen.push({ van: [punten[k]![0], t + AFSTAND, punten[k]![1]], naar: [punten[k]![0], t, punten[k]![1]] });
        return;
      }
      stukken.push({ ...blokTussen(`${p.code}-uit${i + 1}`, p.code, "uitgesneden", [r.min[0], t + AFSTAND, r.min[2]], [r.max[0], 2 * t + AFSTAND, r.max[2]]) });
      for (const [a, c] of [[r.min[0], r.min[2]], [r.max[0], r.min[2]], [r.max[0], r.max[2]], [r.min[0], r.max[2]]] as const) richtlijnen.push({ van: [a, t + AFSTAND, c], naar: [a, t, c] });
    });
    uitsparingen.forEach((u, i) => {
      const boog = boogVan(p, u);
      const punten = boog.map(([bx, by]) => [W(bx, by, 0)[0], W(bx, by, 0)[2]] as [number, number]);
      stukken.push(prismaBlok(`${p.code}-uit${gaten.length + i + 1}`, p.code, "uitgesneden", 1, punten, t + AFSTAND, 2 * t + AFSTAND));
      const laag = boog.reduce((a, b) => (b[1] < a[1] ? b : a));
      for (const [bx, by] of [boog[0]!, laag, boog[boog.length - 1]!]) richtlijnen.push({ van: W(bx, by, t + AFSTAND), naar: W(bx, by, t) });
    });
    // OP5: de maten van elke opening, op de buitenkant (boven)
    const maten: BeeldMaat[] = [];
    // GP3, SF3, V360 (O-093-4): een boog in de linker- of rechterrand (de duimuitsparing van een schuifdeksel): de maten
    // langs die rand, zoals een boog in de bovenrand een kwartslag gedraaid: "onder" tot het midden (het diepste punt),
    // l langs de rand (tussen de einden van de boog), b de diepte (met een peillijn van het diepste punt)
    const zijBoog = (o: Gat, i: number) => i >= gaten.length && boogVan(p, o).length !== 4 && (o.x <= 1e-6 || o.x + o.l >= p.lengte - 1e-6);
    [...gaten, ...uitsparingen].forEach((o, i) => {
      const hoofd = i === 0 ? { hoofd: true } : {};
      if (zijBoog(o, i)) {
        const rechts = o.x + o.l >= p.lengte - 1e-6;
        const rand = rechts ? p.lengte : 0;
        const diep = rechts ? o.x : o.x + o.l;
        const ym = o.y + o.b / 2;
        const buiten: Vec3 = [rechts ? 1 : -1, 0, 0];
        maten.push({ van: W(diep, 0, t), naar: W(diep, ym, t), waarde: r1(ym), naam: "onder", opzij: buiten });
        maten.push({ van: W(rand, o.y, t), naar: W(rand, o.y + o.b, t), waarde: r1(o.b), naam: "l", ...hoofd, opzij: buiten });
        maten.push({ van: W(diep, o.y + o.b, t), naar: W(rand, o.y + o.b, t), waarde: r1(o.l), naam: "b", opzij: [0, 0, -1] });
        richtlijnen.push({ van: W(diep, ym, t), naar: W(diep, o.y + o.b, t) });
        return;
      }
      // V442 (PH-094-1): een vrij gat met een vorm: de getallen op 0,5 (zoals het snijvel); de lijnen en de waarde (de
      // lengte voor de loep, SH3b) exact
      const toon = i < gaten.length ? getoondeGatMaat(o) : o;
      // alleen een vrij gat (een uitsparing heeft geen getoond getal; G22)
      const getoond = (t0: number, exact: number) => (i < gaten.length && Math.abs(t0 - exact) > 1e-9 ? { getoond: t0 } : {});
      // HS6, V107 (bouwplan 0.8.7): bij een halve maan (een boog) meet "links" tot het midden, zoals de zin (V48)
      const xm = i >= gaten.length && boogVan(p, o).length !== 4 ? o.x + o.l / 2 : o.x;
      // V355: een uitsparing tot het eind van de plaat (de lage wand van een schuifdeksel) heeft geen maat
      // "links" (de hoek geeft de plaats, zoals de zin); haar maat l staat op haar onderrand (de hoek bovenaan is weggesneden). Alleen dan (G22).
      const aanEind = i >= gaten.length && (o.x <= 1e-6 || o.x + o.l >= p.lengte - 1e-6);
      if (!aanEind) maten.push({ van: W(0, o.y, t), naar: W(xm, o.y, t), waarde: r1(xm), ...getoond(toon.x, xm), naam: "links", opzij: [0, 0, 1] });
      // een uitsparing in de onderrand (stap I) heeft geen maat van onder (0); V106 (stap K): een uitsparing in de
      // bovenrand (halve maan, duimuitsparing) raakt de bovenrand en heeft er ook geen
      const inBovenrand = i >= gaten.length && o.y + o.b >= p.breedte - 1e-6;
      if (o.y > 1e-6 && !inBovenrand) maten.push({ van: W(o.x, 0, t), naar: W(o.x, o.y, t), waarde: r1(o.y), ...getoond(toon.y, o.y), naam: "onder", opzij: [-1, 0, 0] });
      const yl = aanEind && inBovenrand ? o.y : o.y + o.b;
      maten.push({ van: W(o.x, yl, t), naar: W(o.x + o.l, yl, t), waarde: r1(o.l), ...getoond(toon.l, o.l), naam: "l", ...hoofd, opzij: [0, 0, -1] });
      maten.push({ van: W(o.x + o.l, o.y, t), naar: W(o.x + o.l, o.y + o.b, t), waarde: r1(o.b), ...getoond(toon.b, o.b), naam: "b", opzij: [1, 0, 0] });
      // HS23, BC37 (bouwplan 0.8.8; V233): bij een boog (halve maan) ligt het diepste punt in het midden, niet
      // op de lijn van de maat b: een peillijn van het diepste punt tot de maat (de raaklijn aan de boog)
      const bg = i >= gaten.length ? boogVan(p, o) : [];
      if (bg.length !== 0 && bg.length !== 4) {
        const diep = bg.reduce((a, q) => (Math.abs(q[1] - bg[0]![1]) > Math.abs(a[1] - bg[0]![1]) ? q : a));
        richtlijnen.push({ van: W(diep[0], diep[1], t), naar: W(o.x + o.l, diep[1], t) });
      }
    });
    const eerste = gaten[0] ?? uitsparingen[0]!;
    // OP8 (stap I): een rechthoekige uitsparing (een lade in een wand) heeft vier hoeken in haar rechthoek; een halve
    // maan heeft een boog
    const rechthoekig = gaten.length === 0 && boogVan(p, eerste).length === 4;
    // besluit V48: de zin van een uitsparing (halve maan) noemt het midden; het beeld ook (V107)
    const midden = gaten.length === 0 && !rechthoekig ? eerste.x + eerste.l / 2 : eerste.x;
    // V442 (PH-094-1): een vrij gat met een vorm met de getoonde maten (op 0,5)
    const toonE = gaten.length ? getoondeGatMaat(eerste) : eerste;
    const maat = { code: p.code, l: g(toonE.l), b: g(toonE.b), x: g(gaten.length ? toonE.x : midden), y: g(toonE.y) };
    // V735 (0.9.7, stap C1; PC5:115; OP8): een halve maan in meer gelijke platen: "uit 2× MB1", zoals "Nodig"
    const meer: { sleutel: "" | "N"; n: Record<string, number> } = x.metAantal && p.aantal > 1 ? { sleutel: "N", n: { n: p.aantal } } : { sleutel: "", n: {} };
    const tekst =
      gaten.length + uitsparingen.length > 1 ? zin("beeld.openingenSnijden", { code: p.code, n: gaten.length + uitsparingen.length })
      // V360: een boog in de zijrand: 2r × r, het midden vanaf de onderrand
      : zijBoog(eerste, gaten.length) ? zin(`beeld.uitsparingSnijdenZij${meer.sleutel}`, { ...meer.n, code: p.code, l: g(eerste.b), b: g(eerste.l), y: g(eerste.y + eerste.b / 2) })
      // V432 (G-2): een vrij gat met een vorm noemt die vorm; een cirkel met haar middellijn
      : gaten.length === 1 && eerste.vorm && eerste.vorm.vorm !== "rechthoek" ? zin(gatZin(eerste), maat)
      : gaten.length === 1 ? zin("beeld.openingSnijden", maat)
      : rechthoekig && eerste.y > 1e-6 && eerste.x <= 1e-6 ? zin("beeld.uitsparingLinksboven", maat)
      : rechthoekig && eerste.y > 1e-6 && eerste.x + eerste.l >= p.lengte - 1e-6 ? zin("beeld.uitsparingRechtsboven", maat)
      : rechthoekig ? zin(eerste.y > 1e-6 ? "beeld.uitsparingRechthoekBoven" : "beeld.uitsparingRechthoek", maat)
      : zin(`beeld.uitsparingSnijden${meer.sleutel}`, { ...maat, ...meer.n });
    const b = nieuwBeeld(x.stap, uit.length, {
      soort: "snijden",
      camera: "boven-voor-rechts",
      groep: x.groep,
      zin: tekst,
      noemt: [p.code],
      delen: [...delen, ...stukken.map((s): BeeldDeel => ({ blok: s, rol: "actie" }))],
      symbolen: [{ soort: "snijden" }],
    });
    b.richtlijnen = richtlijnen;
    b.maten = maten;
    // HS23, V212 (bouwplan 0.8.8, blinde lezer B-7): "links" van een halve maan loopt tot het midden van de boog: een
    // middenlijn in de boog, van het diepste punt tot de rand
    const bogen = uitsparingen.filter((o) => boogVan(p, o).length !== 4);
    if (bogen.length) b.middenlijnen = bogen.map((o) => (zijBoog(o, gaten.length) ? { van: W(o.x, o.y + o.b / 2, t), naar: W(o.x + o.l, o.y + o.b / 2, t) } : { van: W(o.x + o.l / 2, o.y, t), naar: W(o.x + o.l / 2, o.y + o.b, t) }));
    b.pijlen = stukken.map((s) => {
      const c: Vec3 = [(s.min[0] + s.max[0]) / 2, s.max[1], (s.min[2] + s.max[2]) / 2];
      return { soort: "recht", van: c, naar: [c[0], c[1] + 1, c[2]], vast: "begin" };
    });
    // SH3e: de loep op een klein uitgesneden stuk (de halve maan); een groot stuk (een uitsparing voor een lade, stap I)
    // vult de loep met één kleur: dan staat de loep op een kleine maat, of er is geen loep
    const klein = stukken.filter((s) => Math.max(s.max[0] - s.min[0], s.max[2] - s.min[2]) < 30);
    if (klein.length) b.loepDelen = klein.map((s) => s.id);
    uit.push(b);
  }
  return uit;
}

/**
 * H30, OP6: "papier in de opening insnijden". Het werkstuk ligt omgedraaid (de binnenkant boven); het papier op de
 * buitenkant is door het gat te zien. (a) Het papier in het gat insnijden van hoek naar hoek en de flappen afsnijden op
 * t + o (V33: ten hoogste de halve opening). (b) De flappen om de randen van het gat vouwen: elke flap een deel tegen de
 * rand (t) en een deel op de binnenkant.
 */
export function papierInsnijden(x: { plaat: Plaat; stap: number; groep: string; t: number; o: number; kleur: string; rand?: PlaatRand; noemt?: string[]; wand?: string }): Beeld[] {
  const p = x.plaat;
  const t = x.t;
  const uit: Beeld[] = [];
  const gaten = p.gaten ?? [];
  if (gaten.length === 0) return uit;
  // H27.27, VV3 (0.9.4): een vrij gat heeft een eigen recept; een rechthoek blijft OP6 (V365, G22)
  if (gaten.some(isVrijGat)) return vrijPapierInsnijden(x);
  const { W, assen, blok, delen } = openingDelen(p, t, true);
  const materiaal: Exclude<Materiaal, { soort: "karton" }> = { soort: "papier", rol: "buiten", kleur: x.kleur, vlak: "", stap: x.stap };
  const tafel = -ZICHT;

  // a. insnijden: het papier in het gat (actie), de sneden als lijnen erop, de lengte van een flap als maat
  const vellen: BeeldPapier[] = [];
  const lijnen: Richtlijn[] = [];
  const maten: BeeldMaat[] = [];
  const lengtes: Flappen[] = [];
  gaten.forEach((gat, i) => {
    // besluit V44: de flappen blijven 1 mm binnen de plaat; DT4, N54 (stap J): aan de scharnierzijde van een deurtje
    // geen flap (de snede loopt daar langs de rand)
    const f = gatFlappen(gat, t, x.o, x.rand ?? { x0: 0, y0: 0, x1: p.lengte, y1: p.breedte }, gat.zonderFlap);
    lengtes.push(f);
    vellen.push({ id: `${p.code}-papier-gat${i + 1}`, punten: [W(gat.x, gat.y, tafel), W(gat.x + gat.l, gat.y, tafel), W(gat.x + gat.l, gat.y + gat.b, tafel), W(gat.x, gat.y + gat.b, tafel)], materiaal, actie: true, vouw: [true, true, true, true] });
    for (const [a, c] of gatLijnen(gat, f).sneden) lijnen.push({ van: W(a[0], a[1], tafel), naar: W(c[0], c[1], tafel) });
    // de flappen: van de rand van het gat tot hun eind; één maat per lengte (V44: de flappen kunnen per rand verschillen)
    const xm = gat.x + gat.l / 2;
    const ym = gat.y + gat.b / 2;
    const flapMaat: Record<FlapRand, () => BeeldMaat> = {
      onder: () => ({ van: W(xm, gat.y, tafel), naar: W(xm, gat.y + f.onder, tafel), waarde: r1(f.onder), naam: "flap", opzij: [1, 0, 0] }),
      links: () => ({ van: W(gat.x, ym, tafel), naar: W(gat.x + f.links, ym, tafel), waarde: r1(f.links), naam: "flap", opzij: [0, 0, -1] }),
      boven: () => ({ van: W(xm, gat.y + gat.b, tafel), naar: W(xm, gat.y + gat.b - f.boven, tafel), waarde: r1(f.boven), naam: "flap", opzij: [1, 0, 0] }),
      rechts: () => ({ van: W(gat.x + gat.l, ym, tafel), naar: W(gat.x + gat.l - f.rechts, ym, tafel), waarde: r1(f.rechts), naam: "flap", opzij: [0, 0, -1] }),
    };
    const gemeten: number[] = [];
    // besluit V98 (stap J): twee lengtes: de flap onder en een zijflap met een andere lengte als een hoek (twee maten met
    // één eindpunt, SH3b: één ketting), zodat beide in de loep staan: de maat onder op de snede van de zijflap, de maat
    // opzij op de snede van de flap onder
    const zij = f.onder > 1e-9 ? (["links", "rechts"] as const).find((k) => f[k] > 1e-9 && Math.abs(f[k] - f.onder) > 1e-9) : undefined;
    if (zij) {
      const rand = zij === "links" ? gat.x : gat.x + gat.l;
      const cx = zij === "links" ? gat.x + f.links : gat.x + gat.l - f.rechts;
      const y = gat.y + f.onder;
      maten.push({ van: W(cx, gat.y, tafel), naar: W(cx, y, tafel), waarde: r1(f.onder), naam: "flap", opzij: [1, 0, 0], ...(i === 0 ? { hoofd: true } : {}) });
      maten.push({ van: W(rand, y, tafel), naar: W(cx, y, tafel), waarde: r1(f[zij]), naam: "flap", opzij: [0, 0, -1] });
      gemeten.push(f.onder, f[zij]);
    }
    for (const k of ["onder", "links", "boven", "rechts"] as const) {
      if (f[k] <= 1e-9 || gemeten.some((w) => Math.abs(w - f[k]) < 1e-9)) continue;
      gemeten.push(f[k]);
      maten.push({ ...flapMaat[k](), ...(i === 0 && k === "onder" ? { hoofd: true } : {}) });
    }
  });
  // V33, V44: zijn de flappen niet even lang (een smalle opening, of een gat dicht bij de plaatrand), dan noemt de zin
  // de lengtes, van kort naar lang; bij meer dan twee lengtes staan ze alleen in het beeld
  const waarden = [...new Set(lengtes.flatMap((f) => [f.onder, f.boven, f.links, f.rechts]).filter((w) => w > 1e-9).map((w) => Math.round(w * 1e6) / 1e6))].sort((a, b) => a - b);
  // DT4, N54 (stap J): bij een deurtje snijdt de maker ook langs de scharnierzijde (daar geen flap)
  const scharnier = gaten.some((gat) => gat.zonderFlap);
  // K5 (stap L, BC11): meer gaten in één stap (twee lades in een eigen ruimte, links en rechts): de zin noemt de wand
  const In = x.wand ? "In" : "";
  const welke = x.wand ? { wand: x.wand } : undefined;
  const zinA =
    scharnier ? (waarden.length === 1 ? zin(`beeld.papierInsnijdenScharnier${In}`, { f: g(waarden[0]!) }, welke) : zin(`beeld.papierInsnijdenScharnierMaten${In}`, {}, welke))
    : waarden.length === 1 ? zin(`beeld.papierInsnijden${In}`, { f: g(waarden[0]!) }, welke)
    : waarden.length === 2 ? zin(`beeld.papierInsnijdenTwee${In}`, { f: g(waarden[0]!), f2: g(waarden[1]!) }, welke)
    : zin(`beeld.papierInsnijdenMaten${In}`, {}, welke);
  const a = nieuwBeeld(x.stap, 0, { soort: "snijden", camera: "boven-voor-rechts", groep: x.groep, omgedraaid: true, zin: zinA, noemt: x.noemt ?? [p.code], delen: delen(), papier: vellen, symbolen: [{ soort: "snijden" }] });
  a.richtlijnen = lijnen;
  a.maten = maten;
  uit.push(a);

  // b. omvouwen: elke flap om de rand van het gat (een deel tegen de rand, t hoog) en op de binnenkant (boven)
  const gevouwen: BeeldPapier[] = [];
  gaten.forEach((gat, i) => {
    const f = lengtes[i]!;
    const vormen = flapVormen(gat, f);
    // per rand: de richting in het gat (loodrecht op de rand)
    const naarBinnen: Record<FlapRand, Punt2> = { onder: [0, 1], boven: [0, -1], links: [1, 0], rechts: [-1, 0] };
    for (const k of ["onder", "rechts", "boven", "links"] as const) {
      const [a0, a1, a2, a3] = vormen[k] as [Punt2, Punt2, Punt2, Punt2];
      const n = naarBinnen[k];
      const lengte = f[k];
      // N54: een rand zonder flap (de scharnierzijde van een deurtje) vouwt niets om
      if (lengte <= 1e-9) continue;
      const s = Math.min(1, t / lengte);
      const tussen = (p: Punt2, q: Punt2): Punt2 => [p[0] + (q[0] - p[0]) * s, p[1] + (q[1] - p[1]) * s];
      const b0 = tussen(a0, a3);
      const b1 = tussen(a1, a2);
      // de diepte van een punt in de flap (vanaf de rand van het gat)
      const diepte = (q: Punt2) => (q[0] - a0[0]) * n[0] + (q[1] - a0[1]) * n[1];
      // tegen de rand: het punt op de rand, de hoogte = de diepte; een fractie in het gat (TV2)
      const opRand = (q: Punt2): Vec3 => {
        const d = diepte(q);
        return W(q[0] - n[0] * (d - ZICHT), q[1] - n[1] * (d - ZICHT), d);
      };
      // op de binnenkant: gespiegeld om de rand, naar buiten van het gat, net boven het karton
      const opVlak = (q: Punt2): Vec3 => {
        const d = diepte(q) - t;
        return W(q[0] - n[0] * (diepte(q) + d), q[1] - n[1] * (diepte(q) + d), t + ZICHT);
      };
      gevouwen.push({ id: `${p.code}-flap${i + 1}-${k}-rand`, punten: [a0, a1, b1, b0].map(opRand), materiaal, actie: true, vouw: [true, false, true, false] });
      if (lengte > t + 1e-9) gevouwen.push({ id: `${p.code}-flap${i + 1}-${k}-binnen`, punten: [b0, b1, a2, a3].map(opVlak), materiaal, actie: true, vouw: [true, false, false, false] });
    }
  });
  const b = nieuwBeeld(x.stap, 1, { soort: "vouwen", camera: "boven-voor-rechts", groep: x.groep, omgedraaid: true, zin: zin(`beeld.papierOmvouwen${In}`, {}, welke), noemt: x.noemt ?? [p.code], delen: delen(), papier: gevouwen, symbolen: [{ soort: "aandrukken" }] });
  // BT6 (stap I): vouwen heeft een pijl: de flap onder gaat van het gat om de rand naar de binnenkant
  b.pijlen = gaten.map((gat, i) => {
    const f = lengtes[i]!.onder;
    const xm = gat.x + gat.l / 2;
    return { soort: "boog", van: W(xm, gat.y + f, tafel), via: W(xm, gat.y, t + 2), naar: W(xm, gat.y - Math.max(f - t, 1), t + ZICHT) };
  });
  // VT1 (0.9.0): per rand van het gat één vouwlijn: de flap gaat om de rand naar de binnenkant
  const vouwen = vouwenOmRand(gevouwen);
  if (vouwen.length) b.vouwen = vouwen;
  uit.push(b);
  return uit;
}

/**
 * H27.27, VV3 (0.9.4; V365, V394, V395): het papier in een vrij gat (een wand of schot met een gat met een vorm). Zoals
 * OP6 twee beelden, het werkstuk omgedraaid: (a) insnijden: het papier in de opening van het midden uit, met de
 * inkepingen (om de 5 langs een boog, tot 1 van de rand), de sneden naar de hoeken, de middensneden en de binnenrand
 * als lijnen; de flap als maat; (b) omvouwen: per zijde van de veelhoek van het gat (VV2) een paneel tegen de rand (t hoog)
 * en een paneel op de binnenkant. Ten hoogste vier vouwsymbolen (VT1: onder, rechts, boven, links).
 */
export function vrijPapierInsnijden(x: { plaat: Plaat; stap: number; groep: string; t: number; o: number; kleur: string; rand?: PlaatRand; noemt?: string[]; wand?: string }): Beeld[] {
  const p = x.plaat;
  const t = x.t;
  const gaten = p.gaten ?? [];
  const { W, delen } = openingDelen(p, t, true);
  const materiaal: Exclude<Materiaal, { soort: "karton" }> = { soort: "papier", rol: "buiten", kleur: x.kleur, vlak: "", stap: x.stap };
  const tafel = -ZICHT;
  const rand = x.rand ?? { x0: 0, y0: 0, x1: p.lengte, y1: p.breedte };
  const openingen = gaten.map((gat) => {
    const omtrek = gatOmtrek(gat);
    const v = vrijeOpening(gat.omtrek ?? gat.vorm ?? omtrek, t, x.o, { plaat: rand, kleinste: gat.vorm ? Math.min(gat.vorm.l, gat.vorm.b) : Math.min(gat.l, gat.b), svg: uitPunten(gat.vorm), rond: gat.vorm?.vorm === "cirkel" || gat.vorm?.vorm === "ovaal" });
    // (de panelen volgen de veelhoek van het gat in het karton, `vrijGatBlokken`: dezelfde punten, tegen de klok in)
    const opp = omtrek.reduce((s, a, k) => s + a[0] * omtrek[(k + 1) % omtrek.length]![1] - omtrek[(k + 1) % omtrek.length]![0] * a[1], 0);
    return { gat, v, omtrek: opp < 0 ? [...omtrek].reverse() : omtrek };
  });
  const In = x.wand ? "In" : "";
  const welke = x.wand ? { wand: x.wand } : undefined;

  // a. insnijden
  const vellen: BeeldPapier[] = openingen.map(({ omtrek }, i) => ({ id: `${p.code}-papier-gat${i + 1}`, punten: omtrek.map(([a, b]) => W(a, b, tafel)), materiaal, actie: true, vouw: omtrek.map(() => true) }));
  const lijnen: Richtlijn[] = openingen.flatMap(({ v }) => vrijeSneden(v).map(([a, c]): Richtlijn => ({ van: W(a[0], a[1], tafel), naar: W(c[0], c[1], tafel) })));
  // de flap: van het laagste punt van de omtrek recht omhoog (de flap rondom is één lengte)
  const maten: BeeldMaat[] = openingen.flatMap(({ v, omtrek }, i) => {
    if (v.flap <= 1e-9) return [];
    const laag = omtrek.reduce((a, q) => (q[1] < a[1] ? q : a));
    return [{ van: W(laag[0], laag[1], tafel), naar: W(laag[0], laag[1] + v.flap, tafel), waarde: r1(v.flap), naam: "flap", opzij: [1, 0, 0] as Vec3, ...(i === 0 ? { hoofd: true } : {}) }];
  });
  const flappen = [...new Set(openingen.map(({ v }) => r6(v.flap)))].sort((a, b) => a - b);
  const n = openingen.reduce((s, { v }) => s + v.inkepingen.length, 0);
  // V433 (stap G, blinde lezer G-5): zonder inkepingen (een rechthoek) geen "0 inkepingen": van hoek naar hoek
  const zinA = n === 0 && flappen.length === 1 ? zin(`beeld.papierInsnijden${In}`, { f: g(flappen[0]!) }, welke)
    : n === 0 ? zin(`beeld.papierInsnijdenMaten${In}`, {}, welke)
    : flappen.length === 1 ? zin(`beeld.vrijInsnijden${In}`, { f: g(flappen[0]!), n: String(n) }, welke) : zin(`beeld.vrijInsnijdenMaten${In}`, { n: String(n) }, welke);
  const a = nieuwBeeld(x.stap, 0, { soort: "snijden", camera: "boven-voor-rechts", groep: x.groep, omgedraaid: true, zin: zinA, noemt: x.noemt ?? [p.code], delen: delen(), papier: vellen, symbolen: [{ soort: "snijden" }] });
  a.richtlijnen = lijnen;
  a.maten = maten;

  // b. omvouwen: per zijde een paneel tegen de rand en een op de binnenkant (gespiegeld om de rand, naar buiten)
  const gevouwen: BeeldPapier[] = [];
  const keus: BeeldPapier[] = [];
  openingen.forEach(({ v, omtrek }, i) => {
    if (v.flap <= 1e-9) return;
    const c = omtrek.reduce<Punt2>((s, q) => [s[0] + q[0] / omtrek.length, s[1] + q[1] / omtrek.length], [0, 0]);
    const randen: { id: string; m: Punt2; paneel: BeeldPapier }[] = [];
    omtrek.forEach((a0, k) => {
      const a1 = omtrek[(k + 1) % omtrek.length]!;
      const L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
      if (L <= 1e-9) return;
      // de omtrek loopt tegen de klok in: het gat ligt links van de rand
      const nb: Punt2 = [-(a1[1] - a0[1]) / L, (a1[0] - a0[0]) / L];
      const m: Punt2 = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2];
      // (de flap reikt ten hoogste tot het midden van het gat: daar komen de flappen samen, V395)
      const f = Math.min(v.flap, Math.max(0, (c[0] - m[0]) * nb[0] + (c[1] - m[1]) * nb[1]));
      if (f <= 1e-9) return;
      const s = Math.min(1, t / f);
      const opRand = (q: Punt2, d: number): Vec3 => W(q[0] + nb[0] * ZICHT, q[1] + nb[1] * ZICHT, d);
      const opVlak = (q: Punt2, d: number): Vec3 => W(q[0] - nb[0] * (d - t), q[1] - nb[1] * (d - t), t + ZICHT);
      const id = `${p.code}-vflap${i + 1}-${k + 1}`;
      const randPaneel: BeeldPapier = { id: `${id}-rand`, punten: [opRand(a0, 0), opRand(a1, 0), opRand(a1, s * f), opRand(a0, s * f)], materiaal, actie: true, vouw: [true, false, true, false] };
      gevouwen.push(randPaneel);
      randen.push({ id, m, paneel: randPaneel });
      if (f > t + 1e-9) gevouwen.push({ id: `${id}-binnen`, punten: [opVlak(a0, t), opVlak(a1, t), opVlak(a1, f), opVlak(a0, f)], materiaal, actie: true, vouw: [true, false, false, false] });
    });
    // VT1: ten hoogste vier vouwsymbolen: de randen onder, rechts, boven en links
    const kies = (w: (q: Punt2) => number) => randen.reduce<(typeof randen)[number] | undefined>((b, r) => (!b || w(r.m) < w(b.m) ? r : b), undefined);
    for (const r of [kies((q) => q[1]), kies((q) => -q[0]), kies((q) => -q[1]), kies((q) => q[0])]) if (r && !keus.includes(r.paneel)) keus.push(r.paneel);
  });
  const b = nieuwBeeld(x.stap, 1, { soort: "vouwen", camera: "boven-voor-rechts", groep: x.groep, omgedraaid: true, zin: zin(`beeld.vrijOmvouwen${In}`, {}, welke), noemt: x.noemt ?? [p.code], delen: delen(), papier: gevouwen, symbolen: [{ soort: "aandrukken" }] });
  // BT6: de pijl bij de flap onderaan: van het gat om de rand naar de binnenkant
  b.pijlen = openingen.flatMap(({ v, omtrek }) => {
    if (v.flap <= 1e-9) return [];
    const laag = omtrek.reduce((q, r) => (r[1] < q[1] ? r : q));
    return [{ soort: "boog" as const, van: W(laag[0], laag[1] + v.flap, tafel), via: W(laag[0], laag[1], t + 2), naar: W(laag[0], laag[1] - Math.max(v.flap - t, 1), t + ZICHT) }];
  });
  const vouwen = vouwenOmRand([...keus, ...gevouwen.filter((q) => keus.some((r) => q.id === r.id.replace(/-rand$/, "-binnen")))]);
  if (vouwen.length) b.vouwen = vouwen;
  return [a, b];
}

/**
 * H27.27, BE4, VV3 (0.9.4): het bovenvel van een plateau in het gat. Het plateau ligt zoals in het laatste beeld van de
 * stap (de bovenkant boven, de lagen gelijmd: één plaat van n × t). (a) het papier in het gat vanuit het midden
 * insnijden (VV3); (b) de flappen in het gat vouwen. **Bed:** een deel tegen de wand van het bed (de diepte), de rest op
 * de bodem van het bed (naar het midden). **Door:** een deel tegen de rand (n × t), de rest op de onderkant (naar
 * buiten), zoals het gat in een wand. De flap per zijde reikt ten hoogste tot het midden van het gat (V395).
 */
function plateauPapier(c: ReceptContext, gat: NonNullable<NonNullable<NonNullable<Bekledingsvlak["extra"]>["plaat"]>["gat"]>, vorige: Beeld, o: number, kleur: string): Beeld[] {
  const lagen = vorige.delen.map((d) => d.blok).filter((b) => b.groep === "plateau");
  const h = omhulling(lagen);
  const L = h.max[0]! - h.min[0]!;
  const B = h.max[2]! - h.min[2]!;
  const T = h.max[1]!;
  const onder = h.min[1]!;
  const bed = !!gat.zonderRand;
  const D = bed ? gat.diepte! : T - onder;
  // de assen van het plateau (modulair/module/plateau.ts, vrijGatBlokken): x vanaf links, y vanaf de voorrand (z tegen)
  const W = (x: number, y: number, hoogte: number): Vec3 => [h.min[0]! + x, hoogte, h.max[2]! - y];
  const vorm = gat.vorm;
  const omtrek0: Punt2[] = gat.omtrek ? gat.omtrek.map(([a, b]) => [a, b] as Punt2) : vorm ? omtrekVan(vorm, BOOG_VV2).map(([a, b]) => [a, b] as Punt2) : [[gat.x, gat.y], [gat.x + gat.l, gat.y], [gat.x + gat.l, gat.y + gat.b], [gat.x, gat.y + gat.b]];
  const opp = omtrek0.reduce((s, a, k) => s + a[0] * omtrek0[(k + 1) % omtrek0.length]![1] - omtrek0[(k + 1) % omtrek0.length]![0] * a[1], 0);
  const omtrek = opp < 0 ? [...omtrek0].reverse() : omtrek0;
  // BE4: de flap: bed diepte + o (de plaatrand begrenst hem niet); door n × t + o met V44 (V383); zoals de uitslag
  const vo = vrijeOpening(gat.omtrek ?? vorm ?? omtrek, D, o, { ...(bed ? {} : { plaat: { x0: 0, y0: 0, x1: L, y1: B } }), kleinste: vorm ? Math.min(vorm.l, vorm.b) : Math.min(gat.l, gat.b), svg: uitPunten(vorm), rond: vorm?.vorm === "cirkel" || vorm?.vorm === "ovaal" });
  const materiaal: Exclude<Materiaal, { soort: "karton" }> = { soort: "papier", rol: "buiten", kleur, vlak: "", stap: c.stap.nummer };
  const groep = c.stap.onderdeel ?? c.stap.id;
  const code = lagen.find((b) => b.code.startsWith("PG"))?.code ?? lagen[0]!.code;
  const delen = vorige.delen.map((d): BeeldDeel => ({ ...d, rol: "rest" }));
  const eerder = vorige.papier.filter((q) => !q.geest).map((q): BeeldPapier => ({ ...q, actie: false, lijm: false }));
  const boven = T + ZICHT;
  // a. insnijden: het vel over het gat, de sneden vanuit het midden
  const vel: BeeldPapier = { id: `${code}-papier-gat1`, punten: omtrek.map(([a, b]) => W(a, b, boven)), materiaal, actie: true, vouw: omtrek.map(() => true) };
  const laag = omtrek.reduce((a, q) => (q[1] < a[1] ? q : a));
  // V433 (G-5): zonder inkepingen de zin van hoek naar hoek
  const a = nieuwBeeld(c.stap.nummer, 0, { soort: "snijden", camera: "boven-voor-rechts", groep, zin: vo.inkepingen.length === 0 ? zin("beeld.papierInsnijden", { f: g(r1(vo.flap)) }) : zin("beeld.vrijInsnijden", { f: g(r1(vo.flap)), n: String(vo.inkepingen.length) }), noemt: [code], delen, papier: [...eerder, vel], symbolen: [{ soort: "snijden" }] });
  a.richtlijnen = vrijeSneden(vo).map(([p, q]): Richtlijn => ({ van: W(p[0], p[1], boven), naar: W(q[0], q[1], boven) }));
  if (vo.flap > 1e-9) a.maten = [{ van: W(laag[0], laag[1], boven), naar: W(laag[0], laag[1] + vo.flap, boven), waarde: r1(vo.flap), naam: "flap", opzij: [1, 0, 0], hoofd: true }];
  // b. de flappen in het gat
  const gevouwen: BeeldPapier[] = [];
  const randen: { m: Punt2; paneel: BeeldPapier }[] = [];
  const midden = omtrek.reduce<Punt2>((s, q) => [s[0] + q[0] / omtrek.length, s[1] + q[1] / omtrek.length], [0, 0]);
  omtrek.forEach((a0, k) => {
    const a1 = omtrek[(k + 1) % omtrek.length]!;
    const lengte = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
    if (lengte <= 1e-9 || vo.flap <= 1e-9) return;
    // (tegen de klok in: het gat ligt links van de rand)
    const nb: Punt2 = [-(a1[1] - a0[1]) / lengte, (a1[0] - a0[0]) / lengte];
    const m: Punt2 = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2];
    const f = Math.min(vo.flap, Math.max(0, (midden[0] - m[0]) * nb[0] + (midden[1] - m[1]) * nb[1]));
    if (f <= 1e-9) return;
    const d = Math.min(f, D);
    const opRand = (q: Punt2, y: number): Vec3 => W(q[0] + nb[0] * ZICHT, q[1] + nb[1] * ZICHT, y);
    const id = `${code}-vflap1-${k + 1}`;
    const rand: BeeldPapier = { id: `${id}-rand`, punten: [opRand(a0, T), opRand(a1, T), opRand(a1, T - d), opRand(a0, T - d)], materiaal, actie: true, vouw: [true, false, true, false] };
    gevouwen.push(rand);
    randen.push({ m, paneel: rand });
    if (f <= D + 1e-9) return;
    // bed: op de bodem, naar het midden; door: op de onderkant, naar buiten
    const r = f - D;
    const vlak = (q: Punt2, e: number): Vec3 => (bed ? W(q[0] + nb[0] * e, q[1] + nb[1] * e, T - D + ZICHT) : W(q[0] - nb[0] * e, q[1] - nb[1] * e, onder - ZICHT));
    gevouwen.push({ id: `${id}-${bed ? "bodem" : "binnen"}`, punten: [vlak(a0, bed ? ZICHT : 0), vlak(a1, bed ? ZICHT : 0), vlak(a1, r), vlak(a0, r)], materiaal, actie: true, vouw: [true, false, false, false] });
  });
  const b = nieuwBeeld(c.stap.nummer, 1, { soort: "vouwen", camera: "boven-voor-rechts", groep, zin: zin(bed ? "beeld.plateauBedVouwen" : "beeld.vrijOmvouwen", {}), noemt: [code], delen, papier: [...eerder, ...gevouwen], symbolen: [{ soort: "aandrukken" }] });
  // VT1: ten hoogste vier vouwsymbolen: de randen onder, rechts, boven en links
  const kies = (w: (q: Punt2) => number) => randen.reduce<(typeof randen)[number] | undefined>((x, r) => (!x || w(r.m) < w(x.m) ? r : x), undefined);
  const keus: BeeldPapier[] = [];
  for (const r of [kies((q) => q[1]), kies((q) => -q[0]), kies((q) => -q[1]), kies((q) => q[0])]) if (r && !keus.includes(r.paneel)) keus.push(r.paneel);
  // (bed: de flap gaat 90° het gat in; door: 180° om de rand naar de onderkant)
  const vouwen = vouwenOmRand([...keus, ...(bed ? [] : gevouwen.filter((q) => keus.some((r) => q.id === r.id.replace(/-rand$/, "-binnen"))))]);
  if (vouwen.length) b.vouwen = vouwen;
  return [a, b];
}
