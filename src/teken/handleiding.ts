// Pagina's van de handleiding (H5, H6) als SVG, A4 liggend (297 × 210 mm): titelpagina met stuklijst
// en de bouwstappen 1–9. Elke bouwstap: isometrisch aanzicht met vaste kijkhoek, stapnummer, kop van
// max. 5 woorden en één regel uitleg (H6). De aftekentekeningen komen uit aftekentekening.ts.
import { bouwBlokken, type Blok3D, type Vec3 } from "../drie-d/blokken";
import type { Maten } from "../kern/maten";
import type { MeetNa, Stap, Stuklijst } from "../kern/stappen";
import type { Punt } from "../kern/uitslag";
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
  if (stap.tafereel === "bekleed") {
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
