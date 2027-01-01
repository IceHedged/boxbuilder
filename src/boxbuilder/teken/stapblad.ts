// H25.8 (plan 0.8, LY1–LY6, N44): de opmaak van een stappagina. A4 liggend: kop (stapnummer, kop, onderdeel,
// locator), kolom "Nodig" links (alleen op de eerste pagina van een stap), rechts een raster van grote beelden met
// onder elk beeld één zin (9 pt), voet met schaal en legenda-sleutel. Een stap met meer dan 6 beelden loopt door
// op een vervolgpagina (LY5). Zonder DOM: geeft SVG-tekst.
import { HERZIEN } from "../kern/herzien";
import { vakdiagramSvg } from "./vakdiagram";
import { vakRechthoeken } from "../kern/bouwstenen/vakindeling";
import { rondKarton } from "../kern/afronden";
import type { VakMaten } from "../kern/bouwstenen/vakindeling";
import type { Rechthoek } from "../kern/bouwstenen/karton";
import { kiesRaster, maatOpPapier, nodigLeeg, RASTER, verdeling } from "../kern/instructie/camera";
import type { Beeld, Beeldmodel, StapBeelden, Tekst } from "../kern/instructie/handeling";
import { KLEUR } from "../kern/instructie/kleur";
import { beeldSvg, type BeeldTeken } from "./beeld";
import { breek, deelNaamVan, escape, PAGINA, pagina, tekst, type HandleidingTeksten } from "./handleiding";
import { symboolSvg } from "./symbolen";

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

/** LY: de maten van de pagina. */
export const BLAD = {
  marge: 6,
  kop: 22,
  nodigB: 58,
  /** Het raster begint rechts van de kolom "Nodig". */
  rasterX: 67,
  rasterB: 225,
  rasterY: 25,
  zin: 3.2,
  gat: 3,
} as const;

/** TS: de tekst van een zin (sleutels als plaatshouder, getallen in de schrijfwijze van de taal). */
export function zinTekst(tk: HandleidingTeksten, t: Tekst): string {
  const waarden: Record<string, string> = {};
  // stap M (Engelse PDF): de kern somt op met "en" (`opsomming`); de zin volgt de taal ("A and B1")
  // stap M2: een getal dat de kern als tekst geeft ("29,5") volgt ook de taal ("29.5")
  for (const [k, v] of Object.entries(t.waarden ?? {})) waarden[k] = typeof v === "number" ? tk.g(v) : /^-?\d+(,\d+)?$/.test(v) ? tk.g(Number(v.replace(",", "."))) : v.replaceAll(" en ", ` ${tk.t("woord.en")} `).replace(/\d+,\d+/g, (m) => tk.g(Number(m.replace(",", ".")))); // stap I (eigen paginacontrole, Engels): ook een getal in een maat ("10 × 10 × 1,5")
  // PH-095-22 (V896): bij "× n" noemt de zin alle vellen ("P14, P15")
  if (t.vellen && t.waarden?.code) waarden.code = t.vellen;
  // stap M (Engelse PDF): een naam na een woord met een kleine letter begint klein ("Place supports in compartment 4");
  // in het Nederlands staat de naam vooraan ("Steunen in vak 4 plaatsen")
  // BC22 (V896): met een lijst van vellen erachter blijft de zin binnen 15 woorden
  const sleutel = t.kort ? `${t.sleutel}.kort` : t.sleutel;
  const vorm = tk.t(sleutel);
  for (const [k, s] of Object.entries(t.sleutels ?? {})) {
    const w = tk.t(s, waarden); // (V1003: een deel van een zin met een maat: "2 mm van elke rand")
    waarden[k] = new RegExp(`[a-z] \{${k}\}`).test(vorm) && /^[A-Z][a-z]/.test(w) ? w[0]!.toLowerCase() + w.slice(1) : w;
  }
  const z0 = tk.t(sleutel, waarden);
  // RP5 (0.9.6, V585): de romp vóór de kop ("Bak 1: Bak bouwen")
  const z = t.voor ? tk.t("romp.voor", { romp: zinTekst(tk, t.voor), tekst: z0 }) : z0;
  // BR8: met meer vellen in een stap noemt de zin het vel
  return t.vel ? `${z.replace(/\.$/, "")} ${tk.t("beeld.velAchter", { code: (!t.waarden?.code && t.vellen) || t.vel })}.` : z;
}

/**
 * Stap M (Engelse PDF): een tekst uit de kern in de taal. De kern kent geen taal: zij somt op met "en" (`opsomming`) en
 * schrijft de droogtijd als "24 u". In het Nederlands verandert er niets.
 */
export function kernTekst(tk: HandleidingTeksten, s: string): string {
  return s.replaceAll(" en ", ` ${tk.t("woord.en")} `).replace(/ u$/, ` ${tk.t("eenheid.uur")}`);
}

/**
 * HS7, V129 (bouwplan 0.8.7): een maat uit de kern ("244 × 52,5") met het getal van de taal ("244 × 52.5"). De kern
 * schrijft een maat met een komma (zoals de stuklijst in het Nederlands).
 */
export function maatTekst(tk: HandleidingTeksten, s: string): string {
  return s.replace(/(\d+),(\d+)/g, (_, a: string, b: string) => tk.g(Number(`${a}.${b}`)));
}

/** De teken-instellingen van een beeld voor een PDF (kleuren uit het beeldmodel). */
export function tekenInstelling(m: Beeldmodel, tk: HandleidingTeksten, kader: BeeldTeken["kader"]): BeeldTeken {
  return { kader, kubusLetters: { voor: tk.t("kubus.voor"), boven: tk.t("kubus.boven") }, actie: m.actiekleur, lijm: m.lijmkleur, patroon: new Set(m.patroon.map((p) => p.toLowerCase())), rolLabel: (r, nr) => tk.t(`rolkort.${r}`, nr === undefined ? undefined : { n: String(nr) }), vakLabel: (n) => tk.t("beeld.vakNummer", { n }), actieNaam: (x) => x.actieNaam?.alle ?? x.actieNaam?.code ?? (x.actieNaam?.sleutel ? tk.t(x.actieNaam.sleutel) : undefined), opLabel: (code) => tk.t("rolkort.op", { code }), getal: tk.g, inTaal: (s) => kernTekst(tk, s), ...(HERZIEN.includes(m.template) ? { herzien: true } : {}) };
}

export interface StapbladInhoud {
  model: Beeldmodel;
  stap: StapBeelden;
  template: string;
  /** LY1: het hele werkstuk klein, het onderdeel in de actiekleur. */
  locator?: Beeld;
  /** LY1, O-096-48 (0.9.7, stap C1; V688): de uitleg van de stap (uit de handleiding); zij staat klein in de kop. */
  uitleg?: Tekst;
}

/**
 * LY1, H25.8, O-096-48 (0.9.7, stap C1; V688): de uitleg van een stap in de kop van het stapblad, 2,8 hoog (de kleinste
 * tekst van H25.8), rechts van "Onderdeel: …" en links van het kleine beeld rechtsboven. De onderste regel staat altijd op
 * `onder`, vlak boven de lijn van de kop. Onder de kop: ten hoogste 3 regels; reikt de kop tot boven de uitleg, dan ten
 * hoogste 2 (de derde regel zou de staarten van de kop raken). Anders rechts van de kop, ten hoogste 6 regels, naar
 * boven uitgebouwd. Is de kop daar te lang voor, dan 3 regels onder de kop, krap gezet (`krap`: de regels 2,7 uit elkaar
 * en 0,2 lager), zodat de bovenste regel 0,9 onder de staarten van de kop blijft. De kaders van de beelden verschuiven
 * niet en er komt geen pagina bij.
 */
export const KOP_UITLEG = { vanaf: 70, tot: 255, onder: 20.9, regels: 3, regelsOnderKop: 2, regelsNaastKop: 6, regelhoogte: 2.9, grootte: 2.8, krap: { onder: 21.1, regelhoogte: 2.7 } } as const;

/**
 * O-096-48 (V688): de regels van de uitleg in de kop: de plaats (x), de regels en de hoogte (y) van elke regel; niets
 * zonder uitleg. `naast`: rechts van de kop (anders eronder). `krap`: 3 regels onder een lange kop. `past`: binnen de
 * regels hierboven.
 */
export function kopUitleg(x: Pick<StapbladInhoud, "stap" | "uitleg">, tk: HandleidingTeksten): { x: number; regels: string[]; y: number[]; naast: boolean; krap: boolean; past: boolean } | undefined {
  if (!x.uitleg?.sleutel) return undefined;
  const t = zinTekst(tk, x.uitleg);
  if (!t || t === x.uitleg.sleutel) return undefined;
  // (de breedte van een tekst met de schatting van `breek`: 0,56 × de letter per teken; vet: 0,6, zoals teken/labels.ts)
  const ys = (n: number, krap = false) => Array.from({ length: n }, (_, i) => (krap ? KOP_UITLEG.krap.onder : KOP_UITLEG.onder) - (n - 1 - i) * (krap ? KOP_UITLEG.krap.regelhoogte : KOP_UITLEG.regelhoogte));
  const onderdeel = x.stap.onderdeel ? tk.t("onderdeel.kop", { onderdeel: zinTekst(tk, x.stap.onderdeel) }).length * 3.4 * 0.56 : 0;
  const x0 = Math.max(KOP_UITLEG.vanaf, BLAD.marge + 16 + onderdeel + 6);
  const titelEind = BLAD.marge + 16 + (zinTekst(tk, x.stap.kop) + (x.stap.herhaling ? ` (× ${x.stap.herhaling})` : "")).length * 6 * 0.6;
  const onderKop = breek(t, KOP_UITLEG.tot - x0, KOP_UITLEG.grootte);
  if (onderKop.length <= (titelEind > x0 - 3 ? KOP_UITLEG.regelsOnderKop : KOP_UITLEG.regels)) return { x: x0, regels: onderKop, y: ys(onderKop.length), naast: false, krap: false, past: true };
  const x1 = Math.max(x0, titelEind + 6);
  const naastKop = breek(t, Math.max(20, KOP_UITLEG.tot - x1), KOP_UITLEG.grootte);
  if (x1 <= KOP_UITLEG.tot - 40 && naastKop.length <= KOP_UITLEG.regelsNaastKop) return { x: x1, regels: naastKop, y: ys(naastKop.length), naast: true, krap: false, past: true };
  // (de kop is te lang om ernaast te staan: 3 regels eronder, krap; meer regels passen niet)
  return { x: x0, regels: onderKop, y: ys(onderKop.length, true), naast: false, krap: true, past: onderKop.length <= KOP_UITLEG.regels };
}

/** LY3, LY3a: de kaders van de beelden op een pagina (de indeling die bij hun vorm past, kiesRaster). */
export function raster(beelden: Beeld[], nodig: boolean): { x: number; y: number; b: number; h: number }[] {
  const n = beelden.length;
  // LY3b: het raster van de stap (camera.ts); zonder (een los beeld, een test): het raster van deze pagina
  const r = beelden[0]?.raster ?? kiesRaster(beelden.map(maatOpPapier), nodig);
  const x0 = nodig ? BLAD.rasterX : BLAD.marge;
  const breed = nodig ? RASTER.metNodig : RASTER.zonderNodig;
  const uit: { x: number; y: number; b: number; h: number }[] = [];
  for (let i = 0; i < n; i++) {
    const rij = Math.floor(i / r.kolommen);
    const k = i % r.kolommen;
    const totaal = r.kolommen * r.b + (r.kolommen - 1) * RASTER.gat;
    uit.push({ x: x0 + (breed - totaal) / 2 + k * (r.b + RASTER.gat), y: BLAD.rasterY + rij * (r.h + RASTER.zin + RASTER.rijGat), b: r.b, h: r.h });
  }
  return uit;
}

/**
 * LY5a, LY3: per beeld van de stap zijn kader op de pagina, zoals `stapbladen` ze tekent (HS26, BC39: de controle van
 * de labels gebruikt dezelfde kaders).
 */
export function kadersVanStap(s: StapBeelden): { beeld: Beeld; kader: { x: number; y: number; b: number; h: number } }[] {
  const uit: { beeld: Beeld; kader: { x: number; y: number; b: number; h: number } }[] = [];
  let begin = 0;
  verdeling(s.beelden.length).forEach((n, p) => {
    const hier = s.beelden.slice(begin, begin + n);
    begin += n;
    const kaders = raster(hier, p === 0 && !nodigLeeg(s.nodig));
    hier.forEach((beeld, i) => uit.push({ beeld, kader: kaders[i]! }));
  });
  return uit;
}

/** LY1: de kop: stapnummer in een zwart vak, kop, "Onderdeel: …", locator rechts. */
function kop(x: StapbladInhoud, tk: HandleidingTeksten, vervolg: boolean): string[] {
  const s = x.stap;
  const uit: string[] = [];
  uit.push(`<rect x="${BLAD.marge}" y="5" width="12" height="12" fill="#111"/>`);
  uit.push(tekst(BLAD.marge + 6, 13.8, String(s.nummer), s.nummer >= 10 ? 6.5 : 8, 'text-anchor="middle" fill="#ffffff" font-weight="bold"'));
  const titel = zinTekst(tk, s.kop) + (s.herhaling ? ` (× ${s.herhaling})` : "");
  uit.push(tekst(BLAD.marge + 16, 11.5, vervolg ? tk.t("stapblad.vervolg", { kop: titel }) : titel, 6, 'font-weight="bold"'));
  if (s.onderdeel) uit.push(tekst(BLAD.marge + 16, 18, tk.t("onderdeel.kop", { onderdeel: zinTekst(tk, s.onderdeel) }), 3.4, 'fill="#555"'));
  // LY1, O-096-48 (0.9.7, V688): de uitleg van de stap, klein, rechts van het onderdeel; alleen op de eerste pagina van de stap
  const u = vervolg ? undefined : kopUitleg(x, tk);
  if (u) u.regels.forEach((r, i) => uit.push(tekst(u.x, u.y[i]!, r, KOP_UITLEG.grootte, 'fill="#333" data-uitleg="1"')));
  if (x.locator) {
    const k = { x: PAGINA.b - BLAD.marge - 32, y: 2, b: 32, h: 20 };
    uit.push(beeldSvg(x.locator, { ...tekenInstelling(x.model, tk, k), letter: false, klein: true }));
  }
  uit.push(`<path d="M${BLAD.marge} ${BLAD.kop} L${PAGINA.b - BLAD.marge} ${BLAD.kop}" stroke="#222" stroke-width="0.3"/>`);
  return uit;
}

/** HT7 a: de schaal van de silhouetten in de kolom NODIG: de grootste uit 1:5, 1:10 en 1:20 waarbij de langste plaat ten hoogste 52 mm lang is. */
export const NODIG_LANGST = 52;
export function nodigSchaal(platen: [number, number][]): 5 | 10 | 20 {
  const langst = Math.max(0, ...platen.flat());
  return ([5, 10, 20] as const).find((n) => langst / n <= NODIG_LANGST) ?? 20;
}

/**
 * PH-092-10, O-096-78 (V703, 0.9.7): een regel van de kolom breekt niet binnen een maat ("244 × 102"), niet tussen een getal en
 * zijn eenheid en niet tussen een woord en het getal dat de zin afsluit ("lipje 46 mm."). Een stuk dat zelf langer is dan een
 * regel, breekt op de gewone manier.
 */
export function breekMaat(t: string, breedte: number, grootte: number): string[] {
  const vast = "\u0001";
  const samen = t
    .replace(/(\d) × (?=[\d.,]*\d)/g, `$1${vast}×${vast}`)
    .replace(/(Ø) (?=\d)/g, `$1${vast}`)
    // (het aantal bij zijn maat: "2× 184 × 40")
    .replace(/(\d×) +(?=\d)/g, `$1${vast}`)
    .replace(/(\d) (?=(?:mm|vrij|free)\b)/g, `$1${vast}`)
    // (een plaat links of rechts: "DZ L", "NC R")
    .replace(/\b([A-Z]{1,2}) (?=[LR]\b)/g, `$1${vast}`)
    .replace(/(\p{L}{2,}) (?=\d+([.,]\d+)?(\u0001mm)?[.;)]?($|\s))/gu, `$1${vast}`);
  const max = Math.max(8, Math.floor(breedte / (grootte * 0.56)));
  const los = samen.split(" ").map((w) => (w.length > max ? w.replaceAll(vast, " ") : w)).join(" ");
  return breek(los, breedte, grootte).map((r) => r.replaceAll(vast, " "));
}

/** LY2: de kolom "Nodig": kartondelen, papier en linnen, onderdelen, hulpmiddelen, droogtijd. */
export function nodigKolom(x: StapbladInhoud, tk: HandleidingTeksten): string[] {
  // LY2: past de kolom niet op de pagina met de tekeningetjes van de kartondelen, dan zonder (alleen de tekst). V703: eerst
  // een kleinere schaal uit de reeks 1:5, 1:10, 1:20
  const maten = x.stap.nodig.karton.map((k) => kartonMaat(k.maat));
  const eerste = nodigSchaal(maten);
  for (const schaal of ([5, 10, 20] as const).filter((n) => n >= eerste)) {
    const met = nodigMet(x, tk, schaal);
    if (met.y <= PAGINA.h - 16) return met.uit;
    if (!maten.length) break;
  }
  const zonder = nodigMet(x, tk, undefined);
  // H27.31, LO1, V599 (0.9.6, stap E): een ladetoren met twee ongelijke rompen heeft meer kartondelen dan er regels passen: dan
  // één regel per deel, met de code, het aantal en de maat; de naam staat op het snijoverzicht en in de stuklijst
  return zonder.y > PAGINA.h - 16 && x.stap.nodig.kort ? nodigMet(x, tk, undefined, true).uit : zonder.uit;
}

const kartonMaat = (maat: string) => maat.split(" × ").map((v) => Number(v.replace(",", "."))) as [number, number];

/**
 * HT7 a, V703 (0.9.7; O-9, PH-092-10): het silhouet van een kartondeel met linksboven op (x, y): de ware vorm (een driehoek, een
 * uitsparing, een halve maan) met haar gaten, op de schaal van de kolom. y van de plaat telt van de onderrand (OP1).
 */
function silhouet(k: StapBeelden["nodig"]["karton"][number], x: number, y: number, schaal: number): string {
  const [l, b] = kartonMaat(k.maat);
  const p = ([u, v]: readonly [number, number]) => `${n3(x + u / schaal)},${n3(y + (b - v) / schaal)}`;
  const stijl = `fill="${KLEUR.karton}" stroke="#333" stroke-width="0.15" data-silhouet="${k.code}"`;
  const uit = [k.vorm ? `<polygon points="${k.vorm.map(p).join(" ")}" ${stijl}/>` : `<rect x="${n3(x)}" y="${n3(y)}" width="${n3(l / schaal)}" height="${n3(b / schaal)}" ${stijl}/>`];
  for (const g of k.gaten ?? []) uit.push(`<polygon points="${(g.omtrek?.length ? g.omtrek : ([[g.x, g.y], [g.x + g.l, g.y], [g.x + g.l, g.y + g.b], [g.x, g.y + g.b]] as const)).map(p).join(" ")}" fill="#ffffff" stroke="#333" stroke-width="0.15" data-gat="${k.code}"/>`);
  return uit.join("");
}

function nodigMet(x: StapbladInhoud, tk: HandleidingTeksten, schaal: 5 | 10 | 20 | undefined, kort = false): { uit: string[]; y: number } {
  const n = x.stap.nodig;
  const uit: string[] = [];
  const X = BLAD.marge;
  let y = BLAD.rasterY + 4;
  uit.push(`<rect x="${X}" y="${BLAD.rasterY}" width="${BLAD.nodigB}" height="${PAGINA.h - BLAD.rasterY - 14}" fill="#f7f6f3" stroke="none"/>`);
  uit.push(tekst(X + 2, y, tk.t("nodig.kop").toUpperCase(), 3.4, 'font-weight="bold" letter-spacing="0.3"'));
  y += 6;
  const regel = (t: string, grootte = 2.9, extra = "", in_ = 2) => {
    for (const r of breekMaat(t, BLAD.nodigB - in_ - 2, grootte)) {
      uit.push(tekst(X + in_, y, r, grootte, extra));
      y += grootte * 1.35;
    }
  };
  if (n.karton.length) {
    // PH-092-10 (V703): de kop zegt dat de schaal bij de tekeningetjes hoort; de voet noemt de schaal van de beelden
    regel(schaal ? tk.t("nodig.kartonSchaal", { n: String(schaal) }) : tk.t("nodig.karton"), 2.9, 'font-weight="bold" fill="#555"');
    for (const k of n.karton) {
      if (kort) regel(`${k.code}  ${k.aantal}×  ${maatTekst(tk, k.maat)}`, 2.9);
      else regel(`${k.code}  ${deelNaamVan(tk, x.template, k.code, k.naam.sleutel, x.stap.romp !== undefined)}  ${k.aantal}×  ${maatTekst(tk, k.maat)}`, 2.9);
      // H27.23, DI4, V314: een deel met een eigen dikte: de dikte op een eigen regel eronder ("3 mm dik"), zodat zij
      // niet over twee regels breekt
      if (k.dikte !== undefined) regel(tk.t("nodig.dikte", { d: tk.g(k.dikte) }), 2.9, 'data-dikte="1"', 6);
      // SH4, HT7 a: een mini-tekening, alle silhouetten van de kolom op één schaal, in de ware verhouding (V703: bij elke kaart)
      const [l, b] = kartonMaat(k.maat);
      if (schaal && l > 0 && b > 0 && l / schaal <= BLAD.nodigB - 6) {
        uit.push(silhouet(k, X + 4, y - 1.5, schaal));
        y += b / schaal + 1.5;
      }
    }
    // SH4: schaalbalk van 50 mm op 1:5 (HT7 a, V250: altijd 10 mm op het papier: 50, 100 of 200 mm)
    if (schaal) {
      uit.push(`<path d="M${X + 4} ${n3(y)} h10 M${X + 4} ${n3(y - 0.8)} v1.6 M${X + 14} ${n3(y - 0.8)} v1.6" stroke="#333" stroke-width="0.2"/>`);
      uit.push(tekst(X + 16, y + 1, `${schaal * 10} mm · 1:${schaal}`, 2.8, 'fill="#555"'));
      y += 5;
    } else y += 1.5;
  }
  if (n.papier.length) {
    regel(tk.t(n.papier.every((p) => p.vouwkarton) ? "nodig.vouwkarton" : "nodig.papier"), 2.9, 'font-weight="bold" fill="#555"');
    for (const p of n.papier) {
      uit.push(`<circle cx="${X + 3.5}" cy="${n3(y - 1)}" r="1.5" fill="${p.kleur}" stroke="#555" stroke-width="0.15"/>`);
      // V701 (O-096-91): een strook van een scharnier met haar code (het snijvel) en haar naam (de zin)
      regel(`${p.naam}${p.codes.length ? ` · ${p.codes.join(", ")}` : ""}${p.strook?.length ? ` · ${tk.t(p.zijde ? `nodig.strook.${p.zijde}` : "nodig.strook", { naam: p.strook.join(", ") })}` : ""}${p.maat ? ` · ${maatTekst(tk, p.maat)}` : ""}`, 2.9, "", 6.5);
    }
    y += 1.5;
  }
  if (n.onderdelen?.length) {
    regel(tk.t("nodig.onderdelen"), 2.9, 'font-weight="bold" fill="#555"');
    for (const h of n.onderdelen) regel(zinTekst(tk, h), 2.9);
    y += 1.5;
  }
  if (n.hulp.length) {
    regel(tk.t("nodig.hulp"), 2.9, 'font-weight="bold" fill="#555"');
    for (const h of n.hulp) regel(zinTekst(tk, h), 2.9);
    y += 1.5;
  }
  // W9 (X11): korte regels onder "Let op" (laaghoogte, deellijn, sluiting)
  if (n.notities?.length) {
    regel(tk.t("nodig.letOp"), 2.9, 'font-weight="bold" fill="#555"');
    for (const z of n.notities) regel(zinTekst(tk, z), 2.8);
    y += 1.5;
  }
  // H12.7: het vakdiagram met de netto vakmaten (schotten plaatsen)
  if (n.vakdiagram) {
    const v = n.vakdiagram;
    const n0 = vakRechthoeken(v.maten as VakMaten).length;
    regel(tk.t("tstap.schottenPlaatsen.diagram", { n: String(n0) }), 2.9, 'font-weight="bold" fill="#555"');
    const svg = vakdiagramSvg(v.maten as VakMaten, v.netto as Rechthoek, { breedte: BLAD.nodigB - 4, hoogte: 42 });
    uit.push(`<g transform="translate(${X + 2} ${n3(y - 1)}) scale(1)">${svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>`);
    y += 44;
    // de vakmaten als tekst (in de smalle kolom passen de getallen niet in het diagram), per maat het aantal
    const tel = new Map<string, number>();
    for (const r of vakRechthoeken(v.maten as VakMaten)) {
      const k = `${tk.g(rondKarton(r.b, "in"))} × ${tk.g(rondKarton(r.h, "in"))}`;
      tel.set(k, (tel.get(k) ?? 0) + 1);
    }
    for (const [k, aantal] of tel) regel(aantal > 1 ? `${k} (× ${aantal})` : k, 2.8);
    y += 1;
  }
  if (n.drogen) {
    // V636 (6) (0.9.6, stap G, blinde lezer G-6; SI1, V608): "drogen zonder gewicht" (een gevuld deel) krijgt het teken
    // met het gewicht niet: het teken zei het omgekeerde van de tekst. De tekst staat er wel, op dezelfde plaats
    if (!/(Vulling|Knijper)$/.test(n.drogen.sleutel)) uit.push(symboolSvg("drogen", X + 2, y - 1, 7, { actie: x.model.actiekleur, lijm: x.model.lijmkleur }));
    y += 1;
    const oud = y;
    for (const r of breekMaat(zinTekst(tk, n.drogen), BLAD.nodigB - 13, 2.9)) {
      uit.push(tekst(X + 11, y, r, 2.9, 'font-style="italic"'));
      y += 2.9 * 1.35;
    }
    y = Math.max(y, oud + 7);
  }
  return { uit, y };
}

/** LY6: voet: naam, pagina, schaal, legenda-sleutel. */
function voet(model: Beeldmodel, tk: HandleidingTeksten, tekstVoet: string, schaal: number | undefined): string[] {
  const y = PAGINA.h - 5;
  const uit = [tekst(BLAD.marge, y, tekstVoet, 2.8, 'fill="#555"')];
  let x = PAGINA.b - BLAD.marge;
  if (schaal) {
    const t = tk.t("stapblad.schaal", { n: tk.g(Math.round(10 / schaal) / 10) });
    uit.push(tekst(x, y, t, 2.8, 'text-anchor="end" font-weight="bold"'));
    x -= t.length * 1.6 + 8;
  }
  // legenda-sleutel: actiekleur = doe dit, arcering = lijm, geest = doorzichtig
  const sleutel = [
    [`<rect x="__X" y="${y - 2.6}" width="5" height="3" fill="#ffffff" stroke="${model.actiekleur}" stroke-width="0.6"/>`, tk.t("stapblad.sleutelActie")],
    [`<rect x="__X" y="${y - 2.6}" width="5" height="3" fill="${model.lijmkleur}" fill-opacity="0.2" stroke="${model.lijmkleur}" stroke-width="0.15"/><path d="M__X1 ${y + 0.4} l3 -3 M__X2 ${y + 0.4} l2 -2" stroke="${model.lijmkleur}" stroke-width="0.15"/>`, tk.t("stapblad.sleutelLijm")],
    [`<rect x="__X" y="${y - 2.6}" width="5" height="3" fill="${KLEUR.karton}" fill-opacity="0.15" stroke="${KLEUR.geestLijn}" stroke-width="0.2" stroke-dasharray="0.8 0.5"/>`, tk.t("stapblad.sleutelGeest")],
  ] as const;
  for (const [vorm, naam] of [...sleutel].reverse()) {
    x -= naam.length * 1.45 + 2;
    uit.push(tekst(x, y, naam, 2.8, 'fill="#555"'));
    x -= 6.5;
    uit.push(vorm.replace(/__X1/g, n3(x + 0.5)).replace(/__X2/g, n3(x + 2.5)).replace(/__X/g, n3(x)));
    x -= 4;
  }
  return uit;
}

/**
 * LY1–LY6: de pagina's van één stap (6 beelden per pagina; meer: een vervolgpagina). `voetVan(i)` geeft de voettekst
 * van de i-de pagina van deze stap.
 */
export function stapbladen(x: StapbladInhoud, tk: HandleidingTeksten, voetVan: (i: number) => string): string[] {
  const s = x.stap;
  const paginas: string[] = [];
  // LY5a: de beelden gelijk over de pagina's verdeeld
  const verdeeld = verdeling(s.beelden.length);
  let begin = 0;
  for (let p = 0; p < verdeeld.length; p++) {
    const hier = s.beelden.slice(begin, begin + verdeeld[p]!);
    begin += verdeeld[p]!;
    // W10 (STOP 2): een lege kolom "Nodig" (Klaar) staat er niet; de beelden krijgen de ruimte
    const metNodig = p === 0 && !nodigLeeg(s.nodig);
    const uit: string[] = [...kop(x, tk, p > 0)];
    if (metNodig) uit.push(...nodigKolom(x, tk));
    const kaders = raster(hier, metNodig);
    hier.forEach((b, i) => {
      const k = kaders[i]!;
      uit.push(`<rect x="${n3(k.x)}" y="${n3(k.y)}" width="${n3(k.b)}" height="${n3(k.h)}" fill="none" stroke="#c9c6bf" stroke-width="0.25" rx="1"/>`);
      uit.push(beeldSvg(b, tekenInstelling(x.model, tk, k)));
      // SH1b: een eigen schaal staat in het beeld, rechtsonder
      if (b.eigenSchaal && b.schaal) uit.push(tekst(k.x + k.b - 2, k.y + k.h - 2.5, tk.t("stapblad.schaal", { n: tk.g(Math.round(10 / b.schaal) / 10) }), 3, 'text-anchor="end" font-weight="bold" fill="#333"'));
      // TS1: één zin onder het beeld (ten hoogste 2 regels, 9 pt); KH4: "zelfde handeling, van achter gezien"
      const z = b.vanAchter ? `${tk.t("beeld.zelfdeAchter")}` : zinTekst(tk, b.zin);
      // O12 (plan 0.8.1, P5): de zin wordt niet afgekapt. Een zin van meer dan 2 regels is een fout van de test (BC22).
      breek(z, k.b - 1, BLAD.zin)
        .forEach((r, j) => uit.push(tekst(k.x + 0.5, k.y + k.h + 4 + j * BLAD.zin * 1.3, r, BLAD.zin, b.vanAchter ? 'fill="#555" font-style="italic"' : "")));
    });
    uit.push(...voet(x.model, tk, voetVan(p), (hier.find((b) => !b.eigenSchaal) ?? hier[0])?.schaal));
    paginas.push(pagina(uit, `${s.nummer}. ${zinTekst(tk, s.kop)}`));
  }
  return paginas;
}

export { escape };
