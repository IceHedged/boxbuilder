// Pagina's van de handleiding (H5, H6) als SVG, A4 liggend (297 × 210 mm): titelpagina met stuklijst
// en de bouwstappen 1–9. Elke bouwstap: isometrisch aanzicht met vaste kijkhoek, stapnummer, kop van
// max. 5 woorden en één regel uitleg (H6). De aftekentekeningen komen uit aftekentekening.ts.
import { bouwBlokken, type Blok3D, type Vec3 } from "../drie-d/blokken";
import type { Maten } from "../kern/maten";
import type { MeetNa, Stap, Stuklijst } from "../kern/stappen";
import type { Punt, Uitslagdeel } from "../kern/uitslag";
import type { HStap, Tekst } from "../kern/handleiding";
import type { VlakIndexen } from "../kern/zicht";
import { omhulling, type Vec3 as KernVec3 } from "../kern/ruimte";
import { tafereelSvg, type Pijl, type TekenBlok } from "./tafereel";
import type { Snijregel } from "../kern/snijoverzicht";
import type { Blok3D as KernBlok } from "../kern/ruimte";
import type { Stuklijst as KernStuklijst } from "../kern/stuklijst";
import type { TemplateResultaat } from "../kern/templates";
import { vakRechthoeken } from "../kern/bouwstenen/vakindeling";
import { vakdiagramSvg } from "./vakdiagram";
import { pasIn, vanBlok3D, vlakkenSvg, vlakkenVanBlokken, type IsoBlok, type Vlak } from "./isometrie";
import type { Kader } from "./labels";

export const PAGINA = { b: 297, h: 210 };
const MARGE = 10;
const KARTON = "#b9b6ae"; // H6: grijsbord grijs
const LINNEN = "#3b4f7a"; // H6: linnen donkergrijs/blauw
const MEETNA = "#8a4300";

export interface HandleidingTeksten {
  /** Tekst uit de taalbestanden, met ingevulde {velden}. */
  t: (sleutel: string, waarden?: Record<string, string>) => string;
  /** Getal in de schrijfwijze van de taal. */
  g: (n: number) => string;
}

/** Kleur per groep: bak, deksel, kraag, binnenbodem (papiersoort van die laag). */
export type Kleuren = Partial<Record<"bak" | "deksel" | "kraag" | "binnenbodem", string>>;

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

export function escape(tekst: string): string {
  return tekst.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

/** Tekst; x, y = begin van de basislijn (of het midden bij anker "middle"). */
export function tekst(x: number, y: number, inhoud: string, grootte: number, extra = ""): string {
  return `<text x="${n3(x)}" y="${n3(y)}" font-family="sans-serif" font-size="${grootte}" ${extra}>${escape(inhoud)}</text>`;
}

/** Breekt tekst af op woorden zodat elke regel binnen de breedte blijft (geschatte tekenbreedte). */
export function breek(inhoud: string, breedte: number, grootte: number): string[] {
  const max = Math.max(8, Math.floor(breedte / (grootte * 0.56)));
  const regels: string[] = [];
  let regel = "";
  for (const woord of inhoud.split(/\s+/)) {
    if (!woord) continue;
    if ((regel + " " + woord).trim().length > max && regel) {
      regels.push(regel);
      regel = woord;
    } else regel = (regel + " " + woord).trim();
  }
  if (regel) regels.push(regel);
  return regels;
}

export function alinea(x: number, y: number, inhoud: string, breedte: number, grootte: number, extra = ""): { svg: string; y: number } {
  const regels = breek(inhoud, breedte, grootte);
  const svg = regels.map((r, i) => tekst(x, y + i * grootte * 1.35, r, grootte, extra)).join("\n");
  return { svg, y: y + regels.length * grootte * 1.35 };
}

export function pagina(inhoud: string[], titel: string): string {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${PAGINA.b}mm" height="${PAGINA.h}mm" viewBox="0 0 ${PAGINA.b} ${PAGINA.h}">`,
    `<title>${escape(titel)}</title>`,
    `<rect width="${PAGINA.b}" height="${PAGINA.h}" fill="white"/>`,
    ...inhoud,
    `</svg>`,
  ].join("\n") + "\n";
}

// ---------- taferelen (isometrisch) ----------

function linnenBlokken(maten: Maten): IsoBlok[] {
  // H5: linnen 15 breed in de binnenhoeken (7,5 op elke wand), dikte overdreven zodat het zichtbaar is.
  const { A } = maten.delen;
  const t = maten.instellingen.t;
  const Hi = maten.delen.B.breedte - t;
  const L = A.lengte / 2;
  const W = A.breedte / 2;
  const d = Math.max(maten.instellingen.l, 0.6);
  const uit: IsoBlok[] = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x0 = sx > 0 ? L - 7.5 : -L;
      const z0 = sz > 0 ? W - 7.5 : -W;
      // op de lange wand (B)
      uit.push({ min: [x0, t, sz > 0 ? W - d : -W], max: [x0 + 7.5, t + Hi, sz > 0 ? W : -W + d], kleur: LINNEN });
      // op de korte wand (C)
      uit.push({ min: [sx > 0 ? L - d : -L, t, z0], max: [sx > 0 ? L : -L + d, t + Hi, z0 + 7.5], kleur: LINNEN });
    }
  }
  return uit;
}

/** Vlakken en (bij stap 1) labels van het tafereel van een stap. */
export function tafereel(
  stap: Stap,
  maten: Maten,
  kleuren: Kleuren,
): { vlakken: Vlak[]; labels: { p: Vec3; tekst: string; maat?: [number, number] }[] } {
  const blokken = bouwBlokken(maten);
  const groep = (g: Blok3D["groep"]) => blokken.filter((b) => b.groep === g);
  const kleur = (g: keyof Kleuren, bekleed: boolean) => (bekleed ? (kleuren[g] ?? KARTON) : KARTON);
  const t = maten.instellingen.t;

  if (stap.tafereel === "karton-plat") {
    // H5 stap 1: alleen de onderbak: A, 2 × B, 2 × C plat naast elkaar.
    const { A, B, C } = maten.delen;
    const platen = [
      { code: "A", l: A.lengte, b: A.breedte },
      { code: "B", l: B.lengte, b: B.breedte },
      { code: "B", l: B.lengte, b: B.breedte },
      { code: "C", l: C.lengte, b: C.breedte },
      { code: "C", l: C.lengte, b: C.breedte },
    ];
    let z = 0;
    const iso: IsoBlok[] = [];
    const labels: { p: Vec3; tekst: string; maat?: [number, number] }[] = [];
    for (const p of platen) {
      iso.push({ min: [0, 0, z], max: [p.l, t, z + p.b], kleur: KARTON });
      labels.push({ p: [p.l / 2, t, z + p.b / 2], tekst: p.code, maat: [p.l, p.b] });
      z += p.b + 12;
    }
    return { vlakken: vlakkenVanBlokken(iso), labels };
  }

  const bekleed = ["bekleed", "binnenbodem", "kraag", "deksel", "dicht"].includes(stap.tafereel);
  const iso: IsoBlok[] = groep("bak").map((b) => vanBlok3D(b, kleur("bak", bekleed)));
  if (stap.tafereel === "linnen") iso.push(...linnenBlokken(maten));
  if (["binnenbodem", "kraag", "deksel", "dicht"].includes(stap.tafereel)) {
    iso.push(...groep("binnenbodem").map((b) => vanBlok3D(b, kleur("binnenbodem", true))));
  }
  if (["kraag", "deksel", "dicht"].includes(stap.tafereel)) {
    iso.push(...groep("kraag").map((b) => vanBlok3D(b, kleur("kraag", true))));
  }
  if (stap.tafereel === "deksel" || stap.tafereel === "dicht") {
    const omhoog = stap.tafereel === "deksel" ? maten.hd + 25 : 0;
    iso.push(...groep("deksel").map((b) => vanBlok3D(b, kleur("deksel", true), [0, omhoog, 0])));
  }
  return { vlakken: vlakkenVanBlokken(iso), labels: [] };
}

// ---------- hoekuitsnede (stap 5) ----------

/**
 * H6: bij bekleden een uitsnede van één hoek (40 mm per wand): plat → omhoog → over de flap.
 * De hoek ligt bij x = 0, z = 0; lange wand (B) langs x, korte wand (C) langs z.
 */
export function hoekuitsnede(maten: Maten, papierKleur: string, fase: 0 | 1 | 2): Vlak[] {
  const w = 40;
  const t = maten.instellingen.t;
  const Ho = Math.min(maten.buitenmaatBak.hoogte, 40);
  const f = Math.min(maten.instellingen.f, Ho - 1);
  const A = Ho + 15;
  const papier = (punten: Vec3[], streep = false): Vlak => ({ punten, vulling: papierKleur, streep, rand: streep ? "#1d4e89" : "#555" });
  const karton = vlakkenVanBlokken([
    { min: [-w, 0, -w], max: [-t, t, -t], kleur: KARTON },
    { min: [-w, 0, -t], max: [0, Ho, 0], kleur: KARTON },
    { min: [-t, 0, -w], max: [0, Ho, -t], kleur: KARTON },
  ]);
  const armBPlat = papier([[-w, 0, 0], [0, 0, 0], [0, 0, A], [-w, 0, A]]);
  const flapPlat = papier([[0, 0, 0], [f, 0, f], [f, 0, Ho - 1], [0, 0, Ho - 1]]);
  const armCPlat = papier([[0, 0, -w], [0, 0, 0], [A, 0, 0], [A, 0, -w]]);
  const e = 0.3;
  const armBOp = papier([[-w, 0, e], [0, 0, e], [0, Ho, e], [-w, Ho, e]]);
  const flapOp = (x: number, streep: boolean) => papier([[x, 0, 0], [x, f, -f], [x, Ho - 1, -f], [x, Ho - 1, 0]], streep);
  const armCOp = papier([[2 * e, 0, -w], [2 * e, 0, 0], [2 * e, Ho, 0], [2 * e, Ho, -w]]);
  if (fase === 0) return [armBPlat, flapPlat, armCPlat, ...karton];
  if (fase === 1) return [armCPlat, ...karton, armBOp, flapOp(e, false)];
  // H6: verborgen flap als gestippelde lijn
  return [...karton, armBOp, flapOp(e, false), armCOp, flapOp(3 * e, true)];
}

// ---------- doorsnede (stap 8) ----------

/** H6: doorsnede met maatlijnen voor kraag, deksel en binnenmaat (rechter kopse kant, deksel dicht). */
export function doorsnede(maten: Maten, kader: Kader, tk: HandleidingTeksten): string {
  const t = maten.instellingen.t;
  const { E, F } = maten.delen;
  const Ho = maten.buitenmaatBak.hoogte;
  const hd = maten.hd;
  const db = maten.db;
  const binnen = t + maten.p + maten.instellingen.l; // van buitenkant wand tot beklede binnenkant
  const e = F.lengte / 2 + t - maten.buitenmaatBak.lengte / 2; // buitenkant deksel t.o.v. buitenkant bak
  const breed = 34;
  const x0 = -breed;
  const x1 = Math.max(0, e) + 1;
  const y1 = Ho + hd + 2;
  // rechts 22 mm (pagina) vrij voor de maatlijnen van het deksel
  const s = Math.min((kader.b - 22) / (x1 - x0), (kader.h - 6) / y1);
  const X = (x: number) => kader.x + (x - x0) * s;
  const Y = (y: number) => kader.y + kader.h - 3 - y * s;
  const rect = (xa: number, xb: number, ya: number, yb: number, kleur: string) =>
    `<rect x="${n3(X(Math.min(xa, xb)))}" y="${n3(Y(Math.max(ya, yb)))}" width="${n3(Math.abs(xb - xa) * s)}" height="${n3(Math.abs(yb - ya) * s)}" fill="${kleur}" stroke="#333" stroke-width="0.2"/>`;
  const kraagX = -binnen;
  const uit = [
    rect(x0, -t, 0, t, KARTON), // bodem A
    rect(-t, 0, 0, Ho, KARTON), // wand C
    rect(x0, -binnen, t, t + db, "#e0d6c2"), // binnenbodem
    rect(kraagX - maten.k, kraagX, t + db, t + db + E.breedte, "#d9cfb8"), // kraag E
    rect(e - t, e, Ho, Ho + hd, KARTON), // dekselwand H
    rect(x0, e - t, Ho + hd - t, Ho + hd, KARTON), // dekselplaat F
  ];
  // maatlijnen
  // x in paginacoördinaten, zodat maatlijnen en labels een vaste afstand houden
  const maat = (xa: number, ya: number, yb: number, label: string, links = false) => {
    const pijl = (y: number, r: number) => `<path d="M${n3(xa)} ${n3(y)} l-0.6 ${n3(r)} h1.2 Z" fill="#111"/>`;
    return [
      `<line x1="${n3(xa)}" y1="${n3(Y(ya))}" x2="${n3(xa)}" y2="${n3(Y(yb))}" stroke="#111" stroke-width="0.15"/>`,
      pijl(Y(yb), 1.2),
      pijl(Y(ya), -1.2),
      tekst(xa + (links ? -1 : 1), (Y(ya) + Y(yb)) / 2 + 0.8, label, 2.2, links ? 'text-anchor="end"' : ""),
    ].join("\n");
  };
  uit.push(maat(X(x0) + 4, t, Ho, `Hi ${tk.g(Ho - t)}`));
  uit.push(maat(X(kraagX - maten.k) - 4, Ho, t + db + E.breedte, `u ${tk.g(maten.uitsteekWerkelijk)}`, true));
  uit.push(maat(X(e) + 3, Ho, Ho + hd, `hd ${tk.g(hd)}`));
  uit.push(maat(X(e) + 13, Ho, Ho + hd - t, tk.g(maten.binnenhoogteDeksel)));
  return uit.join("\n");
}

// ---------- pagina's ----------

function meetNaRegels(m: MeetNa, tk: HandleidingTeksten): string[] {
  const w: Record<string, string> = {};
  for (const [k, v] of Object.entries(m.waarden)) w[k] = tk.g(v);
  return [
    `⟲ ${tk.t("resultaat.meetNa")} — ${m.deel} (${m.aantal}×): ${tk.t("handleiding.verwacht")} ${tk.g(m.verwacht.lengte)} × ${tk.g(m.verwacht.breedte)}`,
    tk.t(m.formule, w),
  ];
}

export function stapPagina(
  stap: Stap,
  maten: Maten,
  kleuren: Kleuren,
  papierKleurBak: string,
  tk: HandleidingTeksten,
  voet: string,
  vouw?: Inzet[],
): string {
  const uit: string[] = [];
  uit.push(tekst(MARGE, 13, tk.t("handleiding.stapVan", { n: String(stap.nummer) }), 3.2, 'fill="#444"'));
  uit.push(tekst(MARGE, 23, `${stap.nummer}. ${tk.t(stap.kop)}`, 7, 'font-weight="bold"'));
  const u = alinea(MARGE, 31, tk.t(stap.uitleg), PAGINA.b - 2 * MARGE, 3.6);
  uit.push(u.svg);

  const metKolom = stap.meetNa.length > 0 || stap.tafereel === "bekleed";
  const tekenvlak: Kader = { x: MARGE, y: u.y + 3, b: (metKolom ? 182 : PAGINA.b - 2 * MARGE), h: PAGINA.h - u.y - 15 };
  const { vlakken, labels } = tafereel(stap, maten, kleuren);
  const P = pasIn(vlakken, tekenvlak, 4);
  uit.push(vlakkenSvg(vlakken, P));
  for (const l of labels) {
    const p = P(l.p);
    uit.push(tekst(p.x, p.y, l.tekst, 5, 'font-weight="bold" text-anchor="middle"'));
    if (l.maat) uit.push(tekst(p.x, p.y + 4.5, `${tk.g(l.maat[0])} × ${tk.g(l.maat[1])}`, 3.2, 'text-anchor="middle"'));
  }

  // rechterkolom
  const kx = 200;
  const kb = PAGINA.b - MARGE - kx;
  let ky = u.y + 5;
  if (stap.meetNa.length > 0) {
    for (const m of stap.meetNa) {
      const [kop, formule] = meetNaRegels(m, tk);
      const a = alinea(kx, ky, kop!, kb, 2.8, `fill="${MEETNA}" font-weight="bold"`);
      uit.push(a.svg);
      const b = alinea(kx, a.y, formule!, kb, 2.8);
      uit.push(b.svg);
      ky = b.y + 2.5;
    }
    uit.push(alinea(kx, ky, tk.t("handleiding.meetNaUitleg"), kb, 2.5, 'fill="#444"').svg);
    ky += 12;
  }
  if (stap.tafereel === "bekleed" && vouw?.length) {
    // H23 (plan 0.6, VR1): de vouwreeks uit de echte uitslag vervangt de vaste hoekuitsnede
    const ph = Math.min(40, (PAGINA.h - ky - 12) / vouw.length);
    vouw.forEach((z, i) => {
      uit.push(tekst(kx, ky, `${String.fromCharCode(97 + i)}. ${z.titel}`, 2.5, 'font-weight="bold"'));
      uit.push(z.teken({ x: kx, y: ky + 1.5, b: kb, h: ph - 4 }));
      ky += ph;
    });
  } else if (stap.tafereel === "bekleed") {
    // H6: hoekuitsnede, plat → omhoog → over de flap
    const namen = [tk.t("handleiding.plat"), tk.t("handleiding.omhoog"), tk.t("handleiding.overFlap")];
    const ph = 46;
    for (const fase of [0, 1, 2] as const) {
      const kader: Kader = { x: kx, y: ky + 2, b: kb, h: ph - 6 };
      const vl = hoekuitsnede(maten, papierKleurBak, fase);
      uit.push(tekst(kx, ky, `${String.fromCharCode(97 + fase)}. ${namen[fase]}`, 2.8, 'font-weight="bold"'));
      uit.push(vlakkenSvg(vl, pasIn(vl, kader, 1)));
      ky += ph;
    }
  }
  if (stap.tafereel === "deksel") {
    uit.push(tekst(kx, ky + 2, tk.t("handleiding.doorsnede"), 2.8, 'font-weight="bold"'));
    uit.push(doorsnede(maten, { x: kx, y: ky + 4, b: kb, h: Math.min(90, PAGINA.h - ky - 18) }, tk));
  }

  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, `${stap.nummer}. ${tk.t(stap.kop)}`);
}

export function titelPagina(naam: string, maten: Maten, lijst: Stuklijst, tk: HandleidingTeksten, voet: string): string {
  const g = tk.g;
  const uit: string[] = [];
  uit.push(tekst(MARGE, 24, naam, 9, 'font-weight="bold"'));
  uit.push(tekst(MARGE, 33, tk.t("handleiding.ondertitel"), 4, 'fill="#444"'));
  const b = maten.buitenmaatBak;
  const n = maten.nuttigeMaatKraag;
  const d = maten.buitenmaatDeksel;
  uit.push(tekst(MARGE, 44, `${tk.t("resultaat.buitenmaatBak")}: ${g(b.lengte)} × ${g(b.breedte)} × ${g(b.hoogte)} mm`, 3.2));
  uit.push(tekst(MARGE, 49, `${tk.t("resultaat.nuttig")}: ${g(n.lengte)} × ${g(n.breedte)} × ${g(n.hoogte)} mm`, 3.2));
  uit.push(tekst(MARGE, 54, `${tk.t("resultaat.deksel")}: ${g(d.lengte)} × ${g(d.breedte)} × ${g(d.hoogte)} mm`, 3.2));

  // H9.2 stuklijst: karton
  let y = 66;
  uit.push(tekst(MARGE, y, tk.t("handleiding.karton"), 4, 'font-weight="bold"'));
  y += 6;
  for (const k of lijst.karton) {
    const naamDeel = tk.t(`deel.${k.code}`);
    uit.push(tekst(MARGE, y, k.code === "binnenbodem" ? "" : k.code, 3, 'font-weight="bold"'));
    uit.push(tekst(MARGE + 8, y, naamDeel, 3));
    uit.push(tekst(MARGE + 52, y, `${k.aantal}×`, 3));
    uit.push(tekst(MARGE + 62, y, `${g(k.maat.lengte)} × ${g(k.maat.breedte)}`, 3));
    if (k.meetNa) uit.push(tekst(MARGE + 92, y, `⟲ ${tk.t("resultaat.meetNa")}`, 2.6, `fill="${MEETNA}"`));
    y += 4.6;
  }
  uit.push(tekst(MARGE, y + 2, tk.t("handleiding.kartonTotaal", { m2: g(Math.round(lijst.kartonOppervlak / 100) / 100), t: g(maten.instellingen.t) }), 2.8, 'fill="#444"'));
  y += 10;
  // linnen
  uit.push(tekst(MARGE, y, tk.t("handleiding.linnen"), 4, 'font-weight="bold"'));
  uit.push(tekst(MARGE, y + 6, tk.t("handleiding.linnenRegel", { b: g(lijst.linnen.breedte), l: g(lijst.linnen.lengte) }), 3));

  // papier per soort (rechterhelft)
  const px = 150;
  const pb = PAGINA.b - MARGE - px;
  let py = 66;
  uit.push(tekst(px, py, tk.t("handleiding.papier"), 4, 'font-weight="bold"'));
  py += 6;
  for (const p of lijst.papier) {
    uit.push(`<rect x="${px}" y="${n3(py - 2.6)}" width="3" height="3" fill="${p.kleur}" stroke="#999" stroke-width="0.1"/>`);
    uit.push(tekst(px + 5, py, p.soort, 3.2, 'font-weight="bold"'));
    py += 4.6;
    const delen = p.delen.map((x) => `${x.label} ${tk.t(`laag.${x.laag}`)} ${x.naam} ${g(x.maat.lengte)} × ${g(x.maat.breedte)}`).join(" · ");
    const a = alinea(px + 5, py, delen, pb - 5, 2.6);
    uit.push(a.svg);
    py = a.y + 1;
    const vellen = p.vellen.length
      ? tk.t("handleiding.vellen", { vellen: p.vellen.map((v) => `${g(v.lengte)} × ${g(v.breedte)}`).join(", ") })
      : p.minimaleVelmaat
        ? tk.t("papier.minimaleVelmaat", { breedte: g(p.minimaleVelmaat.lengte), hoogte: g(p.minimaleVelmaat.breedte) })
        : "";
    if (vellen) {
      const v = alinea(px + 5, py, vellen, pb - 5, 2.6, 'fill="#444"');
      uit.push(v.svg);
      py = v.y + 3;
    }
  }
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, naam);
}

/** Alle punten van een pagina die tekst bevatten, voor de controle "geen tekst buiten de pagina". */
export type { Punt };

// ---------- H20 (plan 0.5, Y12): één generator voor alle templates ----------

const ACCENT = "#d9a441"; // HL4: nieuwe delen
const GRIJS = "#c9c6be"; // HL4: eerdere delen
const LINNEN_STROOK = "#3b4f7a";
const ACCENT_DONKER = "#8a5a00";

/** HL2, HL5: papier van een vlak in de handleiding (naam, kleur, P-codes van de uitslag). */
export interface VlakInfo {
  naam: string;
  papier: string | null;
  kleur: string | null;
  methode: string | null;
  /** HL5: de P-codes van de uitslag (P1, P2 …) en het eerste deel als detail. */
  codes: string[];
  detail?: Uitslagdeel;
}

/** HL2: papier per paletrol, linnen (rol of vel). */
export interface PapierInfo {
  naam: string;
  kleur: string;
  linnen: boolean;
  oppervlak: number;
  vellen: string;
  vlakken: string[];
}

/** Naam van een deel: per template mag een code een eigen naam hebben (deel.<template>.<code>). */
export function deelNaamVan(tk: HandleidingTeksten, template: string, code: string): string {
  const eigen = `deel.${template}.${code}`;
  const tekstEigen = tk.t(eigen);
  return tekstEigen === eigen ? tk.t(`deel.${code}`) : tekstEigen;
}


/** HL5: een uitslag (detail van een bekleedstap) geschaald in een kader. */
function uitslagDetail(u: Uitslagdeel, x: number, y: number, b: number, h: number): string {
  const s = Math.min(b / u.breedte, h / u.hoogte);
  const pad = (p: { x: number; y: number }[]) => p.map((q, i) => `${i === 0 ? "M" : "L"}${n3(x + q.x * s)} ${n3(y + q.y * s)}`).join(" ") + " Z";
  const lijn = (l: { van: { x: number; y: number }; naar: { x: number; y: number } }) =>
    `M${n3(x + l.van.x * s)} ${n3(y + l.van.y * s)} L${n3(x + l.naar.x * s)} ${n3(y + l.naar.y * s)}`;
  return [
    `<path d="${pad(u.contour)}" fill="#f3efe6" stroke="#1d4e89" stroke-width="0.35" data-detail="uitslag"/>`,
    ...u.vouwlijnen.map((l) => `<path d="${lijn(l)}" stroke="#8a8a8a" stroke-width="0.2" stroke-dasharray="1.5 1"/>`),
    ...u.hulpvouwen.map((l) => `<path d="${lijn(l)}" stroke="#b5b5b5" stroke-width="0.15" stroke-dasharray="0.6 0.8"/>`),
    ...(u.sneden ?? []).map((l) => `<path d="${lijn(l)}" stroke="#1d4e89" stroke-width="0.3"/>`),
  ].join("\n");
}

/** HL3: snijoverzicht grijsbord: elk uniek formaat één keer op dezelfde schaal, code en maat in het deel, × n ernaast. */
export function snijoverzichtPagina(naam: string, template: string, regels: Snijregel[], tk: HandleidingTeksten, voet: string, vellen?: Map<string, number[]>, velrand = 0): string {
  const g = tk.g;
  const uit: string[] = [];
  const kop = tk.t("snijoverzicht.kop");
  uit.push(tekst(MARGE, 18, kop, 7, 'font-weight="bold"'));
  // GB8 (plan 0.6.1): de velrand die eerst recht gesneden wordt
  uit.push(tekst(MARGE, 25, `${tk.t("snijoverzicht.uitleg")}${velrand > 0 ? ` ${tk.t("snijoverzicht.velrand", { r: g(velrand) })}` : ""}`, 3, 'fill="#444"'));
  // tekening links (x 10 … 180), tabel rechts (x 186 … 287); één schaal voor alle delen (rijen van links naar rechts)
  const vak = { x: MARGE, y: 32, b: 158, h: PAGINA.h - 32 - 14 };
  const ruimte = 14; // plaats voor "× n" en tussenruimte
  const leg = (s: number) => {
    const plek: { x: number; y: number }[] = [];
    let x = 0;
    let y = 0;
    let rij = 0;
    for (const r of regels) {
      const b = r.lengte * s;
      const h = r.breedte * s;
      if (x > 0 && x + b > vak.b) {
        x = 0;
        y += rij + 4;
        rij = 0;
      }
      plek.push({ x, y });
      x += b + ruimte;
      rij = Math.max(rij, h);
    }
    return { plek, hoogte: y + rij };
  };
  let s = Math.min(1, vak.b / Math.max(1, ...regels.map((r) => r.lengte)));
  for (let i = 0; i < 60 && leg(s).hoogte > vak.h; i++) s *= 0.92;
  const { plek } = leg(s);
  regels.forEach((r, i) => {
    const p = plek[i]!;
    const x = vak.x + p.x;
    const y = vak.y + p.y;
    const b = r.lengte * s;
    const h = r.breedte * s;
    const deel = r.codes.join(", ");
    if (r.vorm) {
      // HL3: een polygoon toont zijn vorm (x langs de lengte; staat hij op zijn kant, dan gedraaid)
      const lang = Math.max(...r.vorm.map((q) => q[0])) >= Math.max(...r.vorm.map((q) => q[1]));
      const punten = r.vorm
        .map(([u, v]) => (lang ? [u, v] : [v, u]) as [number, number])
        .map(([u, v]) => `${n3(x + u * s)},${n3(y + v * s)}`)
        .join(" ");
      uit.push(`<polygon points="${punten}" fill="#e4e1da" stroke="#333" stroke-width="0.3" data-deel="${escape(deel)}"/>`);
    } else {
      uit.push(`<rect x="${n3(x)}" y="${n3(y)}" width="${n3(b)}" height="${n3(h)}" fill="#e4e1da" stroke="#333" stroke-width="0.3" data-deel="${escape(deel)}"/>`);
    }
    const label = `${g(r.lengte)} × ${g(r.breedte)}`;
    const grootte = Math.max(1.4, Math.min(3, h / 3.2, b / Math.max(6, Math.max(deel.length, label.length) * 0.62)));
    uit.push(tekst(x + b / 2, y + h / 2 - grootte * 0.2, deel, grootte, 'text-anchor="middle" font-weight="bold"'));
    uit.push(tekst(x + b / 2, y + h / 2 + grootte * 1.1, label, grootte * 0.85, 'text-anchor="middle"'));
    if (r.aantal > 1) uit.push(tekst(x + b + 1.5, y + Math.min(h, 8) / 2 + 2.5, `× ${r.aantal}`, 5, 'font-weight="bold"'));
  });
  // HL3: tabel code, naam, maat, aantal, dikte, looprichting
  const tx = 186;
  let y = 36;
  // GB4: een kolom "Vel" met de nummers van de vellen waar het deel op ligt
  const kol = vellen ? [0, 16, 48, 70, 78, 85, 93] : [0, 20, 58, 80, 89, 97];
  const koppen = (vellen ? ["code", "naam", "maat", "aantal", "dikte", "vel", "loop"] : ["code", "naam", "maat", "aantal", "dikte", "loop"]).map((k) => tk.t(`snijoverzicht.${k}`));
  koppen.forEach((k, i) => uit.push(tekst(tx + kol[i]!, y, k, 2.4, 'font-weight="bold"')));
  y += 4;
  for (const r of regels) {
    const namen = [...new Set(r.codes.map((c) => deelNaamVan(tk, template, c)))].join(" / ");
    const naamRegels = breek(namen, kol[2]! - kol[1]! - 1, 2.2);
    const loop = r.looprichting ? tk.t(`snijoverzicht.loop.${r.looprichting}`) : "–";
    const vel = vellen ? [...new Set(r.codes.flatMap((c) => vellen.get(c) ?? []))].sort((a, b) => a - b).join(", ") || "–" : null;
    const cellen = [r.codes.join(", "), "", `${g(r.lengte)} × ${g(r.breedte)}`, `${r.aantal}×`, g(r.dikte), ...(vel !== null ? [vel] : []), loop];
    cellen.forEach((c, i) => {
      if (c) uit.push(tekst(tx + kol[i]!, y, c, 2.2));
    });
    naamRegels.forEach((n, i) => uit.push(tekst(tx + kol[1]!, y + i * 2.8, n, 2.2)));
    y += Math.max(1, naamRegels.length) * 2.8 + 1.4;
  }
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, `${naam} – ${kop}`);
}

/** HL2: voorblad: isometrie dicht en open, buitenmaat, stuklijst karton, papier per paletrol, linnen, overige materialen. */
export function voorbladTemplate(
  naam: string,
  r: TemplateResultaat,
  blokken: { dicht: KernBlok[]; open: KernBlok[] },
  tk: HandleidingTeksten,
  voet: string,
  stuklijst: KernStuklijst,
  papier: PapierInfo[],
  grijsbord: string[] = [],
  kaart = `template.${r.template}`,
): string {
  const g = tk.g;
  const uit: string[] = [];
  uit.push(tekst(MARGE, 22, naam, 9, 'font-weight="bold"'));
  // 8.1: de naam van de kaart (template of preset)
  uit.push(tekst(MARGE, 30, tk.t(kaart), 4, 'fill="#444"'));
  const m = r.buitenmaat;
  uit.push(tekst(MARGE, 38, `${tk.t("resultaat.buitenmaat")}: ${g(m.lengte)} × ${g(m.breedte)} × ${g(m.hoogte)} mm`, 3.2));
  let y = 48;
  uit.push(tekst(MARGE, y, tk.t("handleiding.karton"), 3.6, 'font-weight="bold"'));
  y += 5;
  const regels = [...stuklijst.karton, ...stuklijst.vrij].filter((d) => d.aantal > 0);
  const grootte = regels.length > 22 ? 2.2 : 2.6;
  for (const d of regels) {
    const vorm = d.vorm ? ` (${tk.t(`vorm.${d.vorm.length === 3 ? "driehoek" : d.vorm.length === 4 ? "vierhoek" : "veelhoek"}`)})` : "";
    uit.push(tekst(MARGE, y, `${d.label}  ${deelNaamVan(tk, r.template, d.code)}  ${d.aantal}×  ${g(d.lengte)} × ${g(d.breedte)}${vorm}${d.meetNa ? " ⟲" : ""}`, grootte));
    if (d.eigenMaat && d.parameter) {
      // H14, E4: icoon van de uitzondering en de parametrische maat
      uit.push(tekst(MARGE - 4, y, "◆", grootte, `fill="${ACCENT}"`));
      uit.push(tekst(MARGE + 95, y, tk.t("stuklijst.parameter", { maat: `${g(d.parameter.lengte)} × ${g(d.parameter.breedte)}` }), grootte * 0.85, 'fill="#888"'));
    }
    y += grootte * 1.4;
  }
  if (papier.length) {
    y += 2;
    uit.push(tekst(MARGE, y, tk.t("stuklijst.papier"), 3.6, 'font-weight="bold"'));
    y += 5;
    for (const p of papier) {
      uit.push(`<circle cx="${MARGE + 1.2}" cy="${n3(y - 1)}" r="1.2" fill="${p.kleur}" stroke="#555" stroke-width="0.15"/>`);
      uit.push(tekst(MARGE + 4, y, `${p.naam}${p.linnen ? ` (${tk.t("papier.soortLinnen")})` : ""}`, 2.6, 'font-weight="bold"'));
      uit.push(tekst(MARGE + 52, y, tk.t("stuklijst.oppervlak", { cm2: g(p.oppervlak) }), 2.6));
      uit.push(tekst(MARGE + 76, y, p.vellen, 2.6));
      y += 3.6;
    }
  }
  // GB4: de vellen grijsbord ("Grijsbord: 4 × A5, 1 × A4, dikte 2") en een melding voor een te groot deel
  if (grijsbord.length) {
    y += 2;
    for (const regel of grijsbord) {
      const a = alinea(MARGE, y, regel, 125, 2.6, 'font-weight="bold"');
      uit.push(a.svg);
      y = a.y + 0.6;
    }
  }
  // HL2: overige materialen (pennen, lint, lusjes)
  const overig: string[] = [];
  if (r.sluiting) {
    const s = r.sluiting;
    overig.push(`${tk.t("sluiting.delen", { pen: `${g(s.pen.lengte)} × ${g(s.pen.breedte)}`, lipje: `${g(s.lipje.lengte)} × ${g(s.lipje.breedte)}`, lus: g(s.lus.breedte) })} (${s.posities.length}×)`);
  }
  // LT5, M5: band en lint
  if (r.band?.length) overig.push(`${tk.t("resultaat.band")}:`);
  for (const b of r.band ?? []) overig.push(`${tk.t(`band.${b.code}`)}: ${b.aantal}× ${g(b.lengte)} × ${g(b.breedte)}`);
  // GV3 (plan 0.6.1): hulpmiddelen (de mal voor de legplanken)
  if (r.hulpmiddelen?.length) overig.push(`${tk.t("stuklijst.hulpmiddelen")}:`);
  for (const h of r.hulpmiddelen ?? []) overig.push(`${tk.t(`hulpmiddel.${h.code}`)}: ${h.aantal}× ${g(h.lengte)} × ${g(h.breedte)}`);
  if (overig.length) {
    y += 2;
    uit.push(tekst(MARGE, y, tk.t("handleiding.overig"), 3.6, 'font-weight="bold"'));
    y += 5;
    for (const o of overig) {
      const a = alinea(MARGE, y, o, 125, 2.6);
      uit.push(a.svg);
      y = a.y + 0.6;
    }
  }
  // HL2: isometrie dicht en open
  const kleur = (b: KernBlok) => (b.groep === "deksel" ? "#d8d3c8" : GRIJS);
  uit.push(tekst(150, 30, tk.t("handleiding.dicht"), 3, 'fill="#555"'));
  uit.push(tafereelSvg(blokken.dicht.map((b) => ({ blok: b, kleur: kleur(b) })), "boven-voor-rechts", { x: 150, y: 32, b: 135, h: 75 }, { codes: false }).svg);
  uit.push(tekst(150, 115, tk.t("handleiding.open"), 3, 'fill="#555"'));
  uit.push(tafereelSvg(blokken.open.map((b) => ({ blok: b, kleur: kleur(b) })), "boven-voor-rechts", { x: 150, y: 117, b: 135, h: 78 }, { codes: false }).svg);
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, naam);
}

/** Een kleine tekening naast de hoofdtekening (vouwreeks H23, scharnier per spleet 6.3). */
export interface Inzet {
  titel: string;
  /** Tekent de inzet in een kader. */
  teken: (kader: Kader) => string;
}

export interface StapInhoud {
  stap: HStap;
  r: TemplateResultaat;
  /** HL4: de blokken van de stap (stapBlokken: los onderdeel of samenvoeging), zonder kijkdraaiing. */
  blokken: KernBlok[];
  /** H15: per blok de zijden van het vlak van deze stap (in de kleur van zijn papier). */
  vlakZijden?: VlakIndexen;
  stuklijst: KernStuklijst;
  vlak?: VlakInfo;
  /** HL6: tekst per scharnier (naam, stripmaat, plaats). */
  scharnieren: string[];
  /** HL8: verschillen per herhaling (bijv. Hk per lade). */
  verschillen?: string[];
  /** HL10: tussenkop en een kleine tekening van het onderdeel los. */
  onderdeel?: { naam: string; blokken: KernBlok[] };
  /** H23 (vouwreeks) of 6.3 (scharnier per spleet): inzetten naast de hoofdtekening. */
  inzetten?: Inzet[];
  /** Klaar: dicht en open (AZ4). */
  klaar?: { dicht: KernBlok[]; open: KernBlok[] };
}

/** Stap "Karton snijden": elk deel één keer, plat op tafel in rijen (x langs de lengte, z naar achteren). */
function losseDelen(stuklijst: KernStuklijst): KernBlok[] {
  const delen = [...stuklijst.karton, ...stuklijst.vrij].filter((d) => d.aantal > 0).sort((a, b) => b.lengte * b.breedte - a.lengte * a.breedte);
  const totaal = delen.reduce((s, d) => s + d.lengte * d.breedte, 0);
  const rijBreedte = Math.max(Math.sqrt(totaal) * 1.6, ...delen.map((d) => d.lengte));
  const uit: KernBlok[] = [];
  let x = 0;
  let z = 0;
  let rij = 0;
  delen.forEach((d, i) => {
    if (x > 0 && x + d.lengte > rijBreedte) {
      x = 0;
      z += rij + 15;
      rij = 0;
    }
    const id = `los${i}`;
    if (d.vorm) {
      const punten = d.vorm.map(([u, v]) => [x + u, z + v] as [number, number]);
      uit.push({ id, code: d.code, groep: "los", materiaal: "karton", min: [x, 0, z], max: [x + d.lengte, d.dikte, z + d.breedte], prisma: { as: 1, punten } });
    } else uit.push({ id, code: d.code, groep: "los", materiaal: "karton", min: [x, 0, z], max: [x + d.lengte, d.dikte, z + d.breedte] });
    x += d.lengte + 15;
    rij = Math.max(rij, d.breedte);
  });
  return uit;
}

/** Tekst van een stap (kop, uitleg) uit i18n, met plaatshouders die zelf een sleutel zijn. */
export function tekstVan(tk: HandleidingTeksten, t: Tekst): string {
  const waarden: Record<string, string> = { ...(t.waarden ?? {}) };
  for (const [k, s] of Object.entries(t.sleutels ?? {})) {
    const v = tk.t(s);
    waarden[k] = v === s ? s.replace(/^[a-z]+\./, "") : v;
  }
  return tk.t(t.sleutel, waarden);
}

/** De blokken als tekenblokken: nieuw in de accentkleur, het vlak in zijn kleur, de rest grijs; codes op karton. */
export function tekenBlokken(blokken: KernBlok[], opties: { nieuw?: Set<string>; vlakZijden?: VlakIndexen; vlakKleur?: string | null; codes?: boolean; codeGrijs?: boolean }): TekenBlok[] {
  return blokken.map((b) => {
    const strook = b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen" || b.groep === "linnenstrook";
    const nieuw = opties.nieuw?.has(b.id) ?? false;
    const kleur = strook ? LINNEN_STROOK : nieuw ? ACCENT : b.materiaal === "papier" ? "#efe7d6" : GRIJS;
    const zijden = opties.vlakZijden?.get(b.id);
    const code = opties.codes !== false && b.materiaal === "karton" && !b.volgt && !strook && b.groep !== "pen" ? b.code : undefined;
    return {
      blok: b,
      kleur,
      ...(zijden && opties.vlakKleur ? { vlakken: zijden, vlakKleur: opties.vlakKleur } : {}),
      ...(code ? { code, codeKleur: opties.codeGrijs ? "#777" : "#222" } : {}),
    };
  });
}

/** HL4–HL8, plan 0.6: een stap met een eigen tekening in de kijkhoek van de stap, inzetten en codes op de vlakken. */
export function stapPaginaH20(x: StapInhoud, tk: HandleidingTeksten, voet: string): string {
  const { stap, r } = x;
  const g = tk.g;
  const uit: string[] = [];
  const kop = `${stap.nummer}. ${tekstVan(tk, stap.kop)}${stap.herhaling ? ` (× ${stap.herhaling})` : ""}`;
  // HL10: tussenkop bij het eerste blad van een onderdeel
  let top = 20;
  if (x.onderdeel) {
    uit.push(tekst(MARGE, 11, tk.t("onderdeel.kop", { onderdeel: x.onderdeel.naam }) + (stap.herhaling ? ` (× ${stap.herhaling})` : ""), 3.4, `fill="${ACCENT_DONKER}" font-weight="bold"`));
    top = 21;
  }
  uit.push(tekst(MARGE, top, kop, 6, 'font-weight="bold"'));
  const a = alinea(MARGE, top + 8, tekstVan(tk, stap.uitleg), 128, 3.1);
  uit.push(a.svg);
  let y = a.y + 3;
  // H20.9, GV6: droogtijd
  if (stap.drogen) {
    const d = alinea(MARGE, y - 0.6, tekstVan(tk, stap.drogen), 128, 2.8, 'fill="#555" font-style="italic"');
    uit.push(d.svg);
    y = d.y + 3;
  }
  const regel = (inhoud: string, grootte = 2.8, extra = "") => {
    const b = alinea(MARGE, y, inhoud, 128, grootte, extra);
    uit.push(b.svg);
    y = b.y + 0.8;
  };
  // de kartondelen die in deze stap gebouwd worden; bij "Karton snijden" alle delen
  const codes = stap.soort === "karton" ? stap.codes : stap.bouw;
  for (const d of x.stuklijst.karton.filter((d) => codes.includes(d.code) && d.aantal > 0)) {
    // 6.1: een code die meer onderdelen delen: alleen de eigen delen (P1, P4 bij de romp)
    const eigen = stap.delen?.[d.code];
    const label = eigen ? eigen.join(", ") : d.label;
    const aantal = eigen ? eigen.length : d.aantal;
    regel(`${label}  ${deelNaamVan(tk, r.template, d.code)}  ${aantal}×  ${g(d.lengte)} × ${g(d.breedte)}${d.meetNa ? " ⟲" : ""}`);
  }
  // HL5: het vlak met zijn papier en de P-codes van de uitslag
  if (x.vlak) {
    y += 1;
    if (x.vlak.kleur) uit.push(`<circle cx="${MARGE + 1.4}" cy="${n3(y - 1.1)}" r="1.4" fill="${x.vlak.kleur}" stroke="#555" stroke-width="0.15"/>`);
    const b = alinea(MARGE + 4.5, y, tk.t("handleiding.vlakUitslag", { vlak: x.vlak.naam, papier: x.vlak.papier ?? "–", methode: x.vlak.methode ?? "", codes: x.vlak.codes.join(", ") || "–" }), 124, 3, 'font-weight="bold"');
    uit.push(b.svg);
    y = b.y + 0.6;
  }
  // HL6: elk scharnier met stripmaat en plaats
  if (x.scharnieren.length) {
    y += 1;
    regel(tk.t("handleiding.scharnieren"), 3, 'font-weight="bold"');
    for (const s of x.scharnieren) regel(s, 2.6);
  }
  // HL7: sluiting (S3 of de versleepte plaats, SG7) en lusje (BV3)
  if (stap.sluiting && r.sluiting) {
    const s = r.sluiting;
    for (const t of [
      tk.t("sluiting.regel", { n: String(s.posities.length), pen: s.penAan, lus: s.lusOp, vrij: g(s.vrijeLengte) }),
      tk.t("tstap.sluiting.plaats", { posities: s.posities.map((p) => g(Math.round(p * 2) / 2)).join(", ") }),
      tk.t("tstap.sluiting.lus", { afstand: g(s.lus.afstandSneden), snede: g(s.lus.snedeLengte), hoogte: g(s.lus.hoogte) }),
      tk.t("sluiting.delen", { pen: `${g(s.pen.lengte)} × ${g(s.pen.breedte)}`, lipje: `${g(s.lipje.lengte)} × ${g(s.lipje.breedte)}`, lus: g(s.lus.breedte) }),
      tk.t("tstap.sluiting.s8"),
    ])
      regel(t, 2.7);
    regel(`⟲ ${tk.t("tstap.sluiting.meetNa")}`, 2.7, `fill="${MEETNA}"`);
  }
  if (stap.lusjes) {
    const l = r.band?.find((b) => b.code === "lusje");
    if (l) regel(`${tk.t("band.lusje")}: ${l.aantal}× ${g(l.lengte)} × ${g(l.breedte)}`, 2.7);
  }
  if (stap.meetNa) regel(`⟲ ${tk.t("tstap.ladePassen.meetNa")}`, 2.8, `fill="${MEETNA}"`);
  for (const v of x.verschillen ?? []) regel(v, 2.6);
  for (const v of extraRegels(stap, r, tk)) regel(v, 3);

  // HL5: de uitslag van het vlak (de printpagina) klein linksonder
  if (x.vlak?.detail && y < 148) {
    uit.push(tekst(MARGE, 152, `${tk.t("handleiding.detailUitslag")} ${x.vlak.codes[0] ?? ""}`, 2.8, 'font-weight="bold"'));
    uit.push(uitslagDetail(x.vlak.detail, MARGE, 155, 128, PAGINA.h - 155 - 12));
  }
  // HL10: het onderdeel los, klein (tussenkop)
  if (x.onderdeel && x.onderdeel.blokken.length && y < 140 && !x.vlak?.detail) {
    uit.push(tafereelSvg(tekenBlokken(x.onderdeel.blokken, { codes: false }), "boven-voor-rechts", { x: MARGE, y: 150, b: 60, h: 45 }, { codes: false }).svg);
  }

  const nieuw = new Set(stap.nieuw);
  const inzetten = x.inzetten ?? [];
  const hoofd: Kader = inzetten.length ? { x: 142, y: 26, b: 88, h: 168 } : { x: 148, y: 28, b: 140, h: 165 };
  const segment = stap.segment ? r.segmenten[stap.segment] : undefined;
  if (stap.soort === "karton") {
    uit.push(tafereelSvg(tekenBlokken(losseDelen(x.stuklijst), { nieuw: new Set(losseDelen(x.stuklijst).map((b) => b.id)) }), "boven-voor-rechts", hoofd).svg);
  } else if (x.klaar) {
    uit.push(tekst(150, 30, tk.t("handleiding.klaarDicht"), 3, 'fill="#555"'));
    uit.push(tafereelSvg(tekenBlokken(x.klaar.dicht, { codes: false }), "boven-voor-rechts", { x: 148, y: 32, b: 140, h: 78 }, { codes: false }).svg);
    uit.push(tekst(150, 116, tk.t("handleiding.klaarOpen"), 3, 'fill="#555"'));
    uit.push(tafereelSvg(tekenBlokken(x.klaar.open, { codes: false }), "boven-voor-rechts", { x: 148, y: 118, b: 140, h: 78 }, { codes: false }).svg);
  } else {
    let kader = hoofd;
    if (segment && stap.soort === "samenvoegen") {
      // H12.7: vakdiagram met de netto vakmaten, met een kleine tekening van de bak met de schotten eronder
      const svg = vakdiagramSvg(segment.maten, segment.netto, { breedte: 135, hoogte: 105, getal: g });
      uit.push(tekst(150, 32, tk.t("tstap.schottenPlaatsen.diagram", { n: String(vakRechthoeken(segment.maten).length) }), 3, 'font-weight="bold"'));
      uit.push(`<g transform="translate(150 36)">${svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</g>`);
      // SC5 (plan 0.6.1): de gastheer alleen, open, met de schotten van boven: groot naast het diagram
      kader = { x: MARGE, y: 62, b: 128, h: 132 };
    }
    const pijlen: Pijl[] = [];
    const v = stap.aanzicht.verschuiving;
    if (v) {
      // OD3: pijl van de losse plaats naar de eindplaats
      const ids = new Set(v.blokken);
      const los = x.blokken.filter((b) => ids.has(b.id));
      if (los.length) {
        const h = omhulling(los);
        const c: KernVec3 = [(h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2, (h.min[2] + h.max[2]) / 2];
        pijlen.push({ van: c, naar: [c[0] - v.d[0] * 0.8, c[1] - v.d[1] * 0.8, c[2] - v.d[2] * 0.8] });
      }
    }
    const t = tafereelSvg(tekenBlokken(x.blokken, { nieuw, ...(x.vlakZijden ? { vlakZijden: x.vlakZijden } : {}), vlakKleur: x.vlak?.kleur ?? null, codeGrijs: stap.soort === "bekleed" }), stap.aanzicht.kijk, kader, { pijlen });
    uit.push(t.svg);
    // inzetten in een kolom rechts (VR1: a, b, c …)
    if (inzetten.length) {
      const kx = 234;
      const kb = PAGINA.b - MARGE - kx + 4;
      const hoogte = Math.min(44, (PAGINA.h - 26 - 14) / inzetten.length);
      inzetten.forEach((z, i) => {
        const ky = 26 + i * hoogte;
        const t1 = breek(`${String.fromCharCode(97 + i)}. ${z.titel}`, kb, 2.3);
        t1.slice(0, 2).forEach((r1, j) => uit.push(tekst(kx, ky + 2.4 + j * 2.8, r1, 2.3, j === 0 ? 'font-weight="bold"' : "")));
        uit.push(z.teken({ x: kx, y: ky + 2.8 + Math.min(2, t1.length) * 2.8, b: kb, h: hoogte - 4.5 - Math.min(2, t1.length) * 2.8 }));
      });
    }
  }
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, kop);
}

/**
 * X11 (plan 0.4): extra regels in een stap. H17.5: bakken verlijmen per laag, onder naar boven, met de helft
 * en de hoogte van de onderkant. H19.4: de deellijn met de maten van beide eindpunten ("a 14 – b 100"), de
 * hoek klein erbij ter controle.
 */
export function extraRegels(stap: { id: string }, r: TemplateResultaat, tk: HandleidingTeksten): string[] {
  const g = tk.g;
  const a = r.afgeleid;
  const hoek = (h: number | undefined) => (h === undefined ? "" : ` (${tk.t("handleiding.hoek", { hoek: g(Math.round(h * 10) / 10) })})`);
  if (stap.id === "samen.bakkenVerlijmen" && r.lagen) {
    return r.lagen.map((l) => tk.t("handleiding.laag", { i: String(l.i), helft: l.helft, z: g(Math.round(l.y0 * 10) / 10) }));
  }
  if (r.template === "d3" && stap.id === "bak.skelet" && a.a !== undefined && a.b !== undefined) {
    return [tk.t("handleiding.deellijn", { maten: `a ${g(a.a)} – b ${g(a.b)}` }) + hoek(a.hoek)];
  }
  if (stap.id === "deur.skelet" && a.S !== undefined) {
    return [tk.t("handleiding.deellijn", { maten: `S ${g(a.S)} – P_L ${g(a.PL ?? 0)}, S ${g(a.S)} – P_R ${g(a.PR ?? 0)}` })];
  }
  if (stap.id === "helftA.skelet" && r.template === "bakkentoren") {
    return [tk.t("handleiding.diagonaal")];
  }
  return [];
}
