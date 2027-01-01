// Pagina's van de handleiding (H20) als SVG, A4 liggend (297 × 210 mm): voorblad en snijoverzicht, en de tekst-
// hulpen die de stappagina's (teken/stapblad.ts, H25) delen. De aftekentekeningen komen uit aftekentekening.ts.
import { breedtePt } from "../../gedeeld/lettertype/maten";
import { symboolSvg } from "./symbolen";
import { lusBandVan } from "../kern/sluiting3d";
import { hulpmiddelRegel } from "../kern/bouwstenen/magneet";
import { plaatToevoeging } from "../kern/bouwstenen/opening";
import { BOOG_VV2, omtrekVan } from "../kern/bouwstenen/vorm";
import { HANDVAT_CODE } from "../kern/modulair/module/handvat";
import type { Punt, Uitslagdeel } from "../kern/uitslag";
import type { Tekst } from "../kern/handleiding";
import { tafereelSvg } from "./tafereel";
import type { Rompnamen } from "./rompnamen";
import type { Snijregel } from "../kern/snijoverzicht";
import type { Blok3D as KernBlok } from "../kern/ruimte";
import type { Stuklijst as KernStuklijst } from "../kern/stuklijst";
import type { TemplateResultaat } from "../kern/templates";

export const PAGINA = { b: 297, h: 210 };
const MARGE = 10;
export interface HandleidingTeksten {
  /** Tekst uit de taalbestanden, met ingevulde {velden}. */
  t: (sleutel: string, waarden?: Record<string, string>) => string;
  /** Getal in de schrijfwijze van de taal. */
  g: (n: number) => string;
  /** H27.31, RP5 (0.9.6, V592): de namen van de rompen van dit ontwerp; ontbreekt bij een doos met één romp (G22). */
  rompen?: Rompnamen | undefined;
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
export function alinea(x: number, y: number, inhoud: string, breedte: number, grootte: number, extra = ""): { svg: string; y: number } {
  const regels = breek(inhoud, breedte, grootte);
  const svg = regels.map((r, i) => tekst(x, y + i * grootte * 1.35, r, grootte, extra)).join("\n");
  return { svg, y: y + regels.length * grootte * 1.35 };
}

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

// ---------- pagina's ----------

/** Alle punten van een pagina die tekst bevatten, voor de controle "geen tekst buiten de pagina". */
export type { Punt };

// ---------- H20 (plan 0.5, Y12): één generator voor alle templates ----------

const ACCENT = "#d9a441"; // HL4: nieuwe delen
const GRIJS = "#c9c6be"; // HL4: eerdere delen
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

/** H29, MD22 (bouwplan 0.8.7): een soort vouwkarton op het voorblad, met de regels van zijn delen. */
export interface VouwkartonInfo {
  naam: string;
  kleur: string;
  vellen: string;
  delen: string[];
}

/** Naam van een deel: per template mag een code een eigen naam hebben (deel.<template>.<code>). */
export function deelNaamVan(tk: HandleidingTeksten, template: string, code: string, naam?: string, zonderRomp = false): string {
  // H27.31, RP5 (0.9.6, V592; O-096-24): een doos met meer rompen: de naam noemt de romp ("Klep · Bak 5"); in een stap
  // van een romp staat zij al in de kop (`zonderRomp`)
  const metRomp = tk.rompen?.deel(code, naam, { zonderRomp });
  if (metRomp !== undefined) return metRomp;
  // HS9, V108 (bouwplan 0.8.7): de eigen naamsleutel van het deel gaat voor
  if (naam && tk.t(naam) !== naam) return tk.t(naam);
  const eigen = `deel.${template}.${code}`;
  const tekstEigen = tk.t(eigen);
  return tekstEigen === eigen ? tk.t(`deel.${code}`) : tekstEigen;
}


/** HL3: snijoverzicht grijsbord: elk uniek formaat één keer op dezelfde schaal, code en maat in het deel, × n ernaast. */
export function snijoverzichtPagina(naam: string, template: string, regels: Snijregel[], tk: HandleidingTeksten, voet: string, vellen?: Map<string, number[]>, velrand = 0): string {
  const g = tk.g;
  const uit: string[] = [];
  // O-096-94 (0.9.7, stap C1; V720): elk deel zoals het in de stuklijst staat (B 104 × 134, staand), niet de langste maat eerst
  const breed = (r: Snijregel) => (r.staand ? r.breedte : r.lengte);
  const hoog = (r: Snijregel) => (r.staand ? r.lengte : r.breedte);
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
      const b = breed(r) * s;
      const h = hoog(r) * s;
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
  let s = Math.min(1, vak.b / Math.max(1, ...regels.map(breed)));
  for (let i = 0; i < 60 && leg(s).hoogte > vak.h; i++) s *= 0.92;
  const { plek } = leg(s);
  regels.forEach((r, i) => {
    const p = plek[i]!;
    const x = vak.x + p.x;
    const y = vak.y + p.y;
    const b = breed(r) * s;
    const h = hoog(r) * s;
    const deel = r.codes.join(", ");
    const vorm = r.staand ? r.staand.vorm : r.vorm;
    const gaten = r.staand ? r.staand.gaten : r.gaten;
    const hv = r.codes.some((c) => c.startsWith(HANDVAT_CODE)) ? gaten?.[0] : undefined;
    if (vorm) {
      // HL3: een polygoon toont zijn vorm (x langs de lengte; staat hij op zijn kant, dan gedraaid)
      const lang = !!r.staand || Math.max(...vorm.map((q) => q[0])) >= Math.max(...vorm.map((q) => q[1]));
      const punten = vorm
        // (27.35, MO3, HL3: het handvatschot heeft een boven: zijn ronde hoeken staan aan de kant van het greepgat, dat vanaf de onderrand telt)
        .map(([u, v]) => (hv ? [u, hoog(r) - v] : lang ? [u, v] : [v, u]) as [number, number])
        .map(([u, v]) => `${n3(x + u * s)},${n3(y + v * s)}`)
        .join(" ");
      uit.push(`<polygon points="${punten}" fill="#e4e1da" stroke="#333" stroke-width="0.3" data-deel="${escape(deel)}"/>`);
    } else {
      uit.push(`<rect x="${n3(x)}" y="${n3(y)}" width="${n3(b)}" height="${n3(h)}" fill="#e4e1da" stroke="#333" stroke-width="0.3" data-deel="${escape(deel)}"/>`);
    }
    // H30, OP4: een gat in de plaat (y vanaf de onderrand)
    // H27.27, VV5: een vrij gat met zijn omtrek (VV2)
    for (const gat of (hv?.vorm ? [{ ...hv, omtrek: omtrekVan(hv.vorm, BOOG_VV2) }] : gaten) ?? []) uit.push(gat.omtrek?.length ? `<polygon points="${gat.omtrek.map(([u, v]) => `${n3(x + u * s)},${n3(y + (hoog(r) - v) * s)}`).join(" ")}" fill="#ffffff" stroke="#333" stroke-width="0.3" data-gat="${escape(deel)}"/>` : `<rect x="${n3(x + gat.x * s)}" y="${n3(y + (hoog(r) - gat.y - gat.b) * s)}" width="${n3(gat.l * s)}" height="${n3(gat.b * s)}" fill="#ffffff" stroke="#333" stroke-width="0.3" data-gat="${escape(deel)}"/>`);
    // V994 (H18.4, M6): de halve inkeping van een kruisschot met haar maat; de naam staat dan links ervan, over de breedte tot de snede
    const sleuf = r.sleuven?.[0];
    if (sleuf) {
      uit.push(`<rect x="${n3(x + sleuf.x * s)}" y="${n3(y + (hoog(r) - sleuf.y - sleuf.b) * s)}" width="${n3(sleuf.l * s)}" height="${n3(sleuf.b * s)}" fill="#ffffff" stroke="#333" stroke-width="0.3" data-sleuf="${escape(deel)}"/>`);
      uit.push(tekst(x + (sleuf.x + sleuf.l) * s + 1, y + Math.min(3.5, (sleuf.b * s) / 2 + 0.8), `${g(sleuf.l)} × ${g(sleuf.b)}`, Math.min(2.2, sleuf.b * s * 0.6)));
    }
    const bn = sleuf ? sleuf.x * s : b;
    // (MO3: de code en de maat van een handvatschot staan onder zijn greepgat)
    const [ty, th] = hv ? [y + (hoog(r) - hv.y) * s, hv.y * s] : [y, h];
    const label = `${g(breed(r))} × ${g(hoog(r))}`;
    // V720: een smalle staande plaat (AS1 5 × 86): de tekst staat langs de lange kant, niet over de randen
    const maatVan = (lang: number, kort: number) => Math.min(3, kort / 3.2, lang / Math.max(6, Math.max(deel.length, label.length) * 0.62));
    const gedraaid = maatVan(bn, th) < 1.4 && maatVan(th, bn) > maatVan(bn, th);
    const grootte = Math.max(1.4, gedraaid ? maatVan(th, bn) : maatVan(bn, th));
    const draai = gedraaid ? ` transform="rotate(-90 ${n3(x + bn / 2)} ${n3(ty + th / 2)})"` : "";
    uit.push(tekst(x + bn / 2, ty + th / 2 - grootte * 0.2, deel, grootte, `text-anchor="middle" font-weight="bold"${draai}`));
    uit.push(tekst(x + bn / 2, ty + th / 2 + grootte * 1.1, label, grootte * 0.85, `text-anchor="middle"${draai}`));
    if (r.aantal > 1) uit.push(tekst(x + b + 1.5, y + Math.min(h, 8) / 2 + 2.5, `× ${r.aantal}`, 5, 'font-weight="bold"'));
  });
  // HL3: tabel code, naam, maat, aantal, dikte, looprichting
  const tx = 186;
  let y = 36;
  // GB4: een kolom "Vel" met de nummers van de vellen waar het deel op ligt
  // O-096-94 (V721): de kolom "Loop" (LP2) staat er alleen als ten minste één deel een looprichting heeft; een kolom met alleen "–" zegt niets
  const metLoop = regels.some((r) => r.looprichting);
  const kol = vellen ? [0, 16, 48, 70, 78, 85, 93] : [0, 20, 58, 80, 89, 97];
  const koppen = (vellen ? ["code", "naam", "maat", "aantal", "dikte", "vel", "loop"] : ["code", "naam", "maat", "aantal", "dikte", "loop"]).filter((k) => metLoop || k !== "loop").map((k) => tk.t(`snijoverzicht.${k}`));
  // bouwplan 0.8.8, stap I (eigen paginacontrole, Engels): een kop die breder is dan zijn kolom ("Thickness") schuift de
  // volgende kolommen op; past elke kop, dan blijven de kolommen gelijk. O-096-94 (0.9.7, stap C1; V719): met de echte
  // breedte van de vette Libron (het gemiddelde per letter was te klein: "AantalDikteVel") en 1,5 mm lucht
  for (let i = 1; i < koppen.length; i++) {
    const schuif = kol[i - 1]! + breedtePt(koppen[i - 1]!, "Libron-Bold", 2.4) + 1.5 - kol[i]!;
    if (schuif > 0) for (let j = i; j < kol.length; j++) kol[j] = kol[j]! + schuif;
  }
  // V719: steekt de laatste kolom ("Grain", "across") dan voorbij de kantlijn, dan schuiven de kolommen na "Maat" terug in
  // de lucht achter de maten (die kolom is 22 breed; er blijft ten minste 15 over)
  const laatste = koppen.length - 1;
  const inhoud = metLoop ? regels.map((r) => (r.looprichting ? tk.t(`snijoverzicht.loop.${r.looprichting}`) : "–")) : [];
  const einde = tx + kol[laatste]! + Math.max(breedtePt(koppen[laatste]!, "Libron-Bold", 2.4), ...inhoud.map((x) => breedtePt(x, "Libron", 2.2)));
  const terug = Math.min(7, Math.max(0, einde - (PAGINA.b - MARGE)));
  for (let i = 3; i < kol.length; i++) kol[i] = kol[i]! - terug;
  koppen.forEach((k, i) => uit.push(tekst(tx + kol[i]!, y, k, 2.4, 'font-weight="bold"')));
  y += 4;
  for (const r of regels) {
    const namen = [...new Set(r.codes.map((c) => deelNaamVan(tk, template, c, r.namen?.[c])))].join(" / ");
    const naamRegels = breek(namen, kol[2]! - kol[1]! - 1, 2.2);
    const loop = r.looprichting ? tk.t(`snijoverzicht.loop.${r.looprichting}`) : "–";
    const vel = vellen ? [...new Set(r.codes.flatMap((c) => vellen.get(c) ?? []))].sort((a, b) => a - b).join(", ") || "–" : null;
    const cellen = [r.codes.join(", "), "", `${g(breed(r))} × ${g(hoog(r))}`, `${r.aantal}×`, g(r.dikte), ...(vel !== null ? [vel] : []), ...(metLoop ? [loop] : [])];
    // H27.31, RP5 (0.9.6, stap E; V592): met meer rompen staan er meer codes en meer vellen bij één formaat: de cellen
    // "Code" en "Vel" breken af in hun kolom, zoals de naam (één romp: zoals altijd op één regel, G22)
    // O-096-94 (V721): zonder de kolom "Loop" loopt "Vel" tot de kantlijn, en breekt daar af
    const breekCel = (i: number): string[] => {
      if (vel !== null && i === 5 && !metLoop) return breek(cellen[i]!, PAGINA.b - MARGE - tx - kol[i]!, 2.2);
      return tk.rompen && (i === 0 || (vel !== null && i === 5)) ? breek(cellen[i]!, kol[i + 1]! - kol[i]! - 2.5, 2.2) : [cellen[i]!];
    };
    cellen.forEach((c, i) => {
      if (c) breekCel(i).forEach((d, j) => uit.push(tekst(tx + kol[i]!, y + j * 2.8, d, 2.2)));
    });
    naamRegels.forEach((n, i) => uit.push(tekst(tx + kol[1]!, y + i * 2.8, n, 2.2)));
    y += Math.max(1, naamRegels.length, ...cellen.map((_, i) => breekCel(i).length)) * 2.8 + 1.4;
  }
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, `${naam} – ${kop}`);
}

/** HL2: de naam van een papiersoort op het voorblad; linnen met "(linnen)" erachter, behalve als het al zo heet (stap I, bouwplan 0.8.8: was "Linnen (linnen)", "Cloth (cloth)"). */
export function papierNaam(p: { naam: string; linnen?: boolean }, tk: HandleidingTeksten): string {
  const soort = tk.t("papier.soortLinnen");
  return p.linnen && p.naam.toLowerCase() !== soort.toLowerCase() ? `${p.naam} (${soort})` : p.naam;
}

/**
 * PH-095-9 (0.9.7, stap C1; V723): de dikte van de frontplaten die óp de wand liggen (FP1): de buitenmaat is die van het
 * karton van de doos en telt ze niet mee (V467). Het front van O5 ligt in de opening en in de ladetoren liggen de frontplaten
 * tussen de rompen (LO1, in de naad): zij steken niet buiten de doos en staan niet in de regel.
 */
export function frontplaatDikten(r: TemplateResultaat): number[] {
  return [...new Set((r.modulair?.lades ?? []).flatMap((l) => (l.frontplaat ? [l.frontplaat.dikte] : [])))].sort((a, b) => a - b);
}

/** WS4 (0.9.7, stap C1; V722): het beeld van de doos op het voorblad, met al het papier en linnen in kleur (als SVG in het kader). */
export type VoorbladBeeld = (stand: "dicht" | "open", kader: { x: number; y: number; b: number; h: number }) => string | undefined;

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
  vouwkarton: VouwkartonInfo[] = [],
  beeld?: VoorbladBeeld,
): string {
  const g = tk.g;
  const uit: string[] = [];
  uit.push(tekst(MARGE, 22, naam, 9, 'font-weight="bold"'));
  // 8.1: de naam van de kaart (template of preset)
  uit.push(tekst(MARGE, 30, tk.t(kaart), 4, 'fill="#444"'));
  const m = r.buitenmaat;
  const dikten = frontplaatDikten(r);
  uit.push(tekst(MARGE, 38, `${tk.t("resultaat.buitenmaat")}: ${g(m.lengte)} × ${g(m.breedte)} × ${g(m.hoogte)} mm${dikten.length ? tk.t("voorblad.frontplaat", { dikte: dikten.map(g).join(" / ") }) : ""}`, 3.2));
  let y = 48;
  uit.push(tekst(MARGE, y, tk.t("handleiding.karton"), 3.6, 'font-weight="bold"'));
  y += 5;
  const regels = [...stuklijst.karton, ...stuklijst.vrij].filter((d) => d.aantal > 0);
  const grootte = regels.length > 22 ? 2.2 : 2.6;
  for (const d of regels) {
    // H30, OP4: "met gat l × b" of "met uitsparing" in plaats van de naam van de vorm
    const opening = plaatToevoeging(d);
    // H27.27, VV5: de vorm van een vrij gat is een tekstsleutel ("met gat (cirkel) 30 × 30")
    const vorm = opening ? ` ${tk.t(opening.sleutel, Object.fromEntries(Object.entries(opening.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? tk.g(v) : tk.t(v)])))}` : d.vorm ? ` (${tk.t(`vorm.${d.vorm.length === 3 ? "driehoek" : d.vorm.length === 4 ? "vierhoek" : "veelhoek"}`)})` : "";
    const regel = `${d.label}  ${deelNaamVan(tk, r.template, d.code, d.naam)}  ${d.aantal}×  ${g(d.lengte)} × ${g(d.breedte)}${vorm}`;
    uit.push(tekst(MARGE, y, regel, grootte));
    // HS21 (bouwplan 0.8.8, blinde lezer L-1): "meet na" is het getekende symbool van de legenda (de liniaal met het
    // vinkje), niet het teken ⟲ (dat las als "omdraaien")
    if (d.meetNa) uit.push(symboolSvg("meetNa", MARGE + breedtePt(regel, "Libron", grootte) + 1.2, y - grootte * 1.05, grootte * 1.3, { actie: ACCENT, lijm: ACCENT }));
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
      uit.push(tekst(MARGE + 4, y, papierNaam(p, tk), 2.6, 'font-weight="bold"'));
      uit.push(tekst(MARGE + 52, y, tk.t("stuklijst.oppervlak", { cm2: g(p.oppervlak) }), 2.6));
      uit.push(tekst(MARGE + 76, y, p.vellen, 2.6));
      y += 3.6;
    }
  }
  // H29, MD22 (bouwplan 0.8.7): het vouwkarton als eigen groep, met de delen (VK1 Inzet: l × b, n×) en de vellen
  if (vouwkarton.length) {
    y += 2;
    uit.push(tekst(MARGE, y, tk.t("stuklijst.vouwkarton"), 3.6, 'font-weight="bold"'));
    y += 5;
    for (const v of vouwkarton) {
      uit.push(`<circle cx="${MARGE + 1.2}" cy="${n3(y - 1)}" r="1.2" fill="${v.kleur}" stroke="#555" stroke-width="0.15"/>`);
      uit.push(tekst(MARGE + 4, y, v.naam, 2.6, 'font-weight="bold"'));
      uit.push(tekst(MARGE + 76, y, v.vellen, 2.6));
      y += 3.6;
      for (const d of v.delen) {
        uit.push(tekst(MARGE + 4, y, d, 2.6));
        y += 3.6;
      }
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
    // S5a, V618 (0.9.6): bij een naad (toren, ladetoren) ook de lengte van het band voor de lus
    const band = lusBandVan(r);
    // PH-14 (0.9.7, stap C1; V741): geen punt vóór "(2×)"
    const delen = tk.t(band === undefined ? "sluiting.delen" : "sluiting.delenBand", { pen: `${g(s.pen.lengte)} × ${g(s.pen.breedte)}`, lipje: `${g(s.lipje.lengte)} × ${g(s.lipje.breedte)}`, lus: band === undefined ? g(s.lus.breedte) : `${g(band)} × ${g(s.lus.breedte)}` }).replace(/\.$/, "");
    overig.push(`${delen} (${s.posities.length}×)`);
  }
  // LT5, M5: band en lint
  if (r.band?.length) overig.push(`${tk.t("resultaat.band")}:`);
  for (const b of r.band ?? []) overig.push(`${tk.t(`band.${b.code}`)}${b.bij ? ` (${b.bij.join(", ")})` : ""}: ${b.aantal}× ${g(b.lengte)} × ${g(b.breedte)}`);
  // GV3 (plan 0.6.1): hulpmiddelen (de mal voor de legplanken)
  if (r.hulpmiddelen?.length) overig.push(`${tk.t("stuklijst.hulpmiddelen")}:`);
  // H28, MG4 (MM6): de magneten en staalplaatjes staan onder Hulpmiddelen ("4 magneten blok 10 × 10 × 1,5")
  for (const h of r.hulpmiddelen ?? []) overig.push(hulpmiddelRegel(h, tk));
  // H28, MG11 (MM11): heeft het ontwerp magneten, dan één regel over veiligheid
  // MG25 (bouwplan 0.8.7): ook bij een ladevanger, en één regel voor alle magneten samen
  // MF3 (0.9.0): magneetfolie is geen losse magneet: geen regel over veiligheid
  if ((r.magneet && r.magneet.paar !== "folie") || r.vangers?.length) overig.push(tk.t("magneet.veiligheid"));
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
  // WS4 (V722): de staat na de laatste stap in kleur; zonder die staat (een los voorblad) grijs
  const teken = (stand: "dicht" | "open", kader: { x: number; y: number; b: number; h: number }) =>
    beeld?.(stand, kader) ?? tafereelSvg(blokken[stand].map((b) => ({ blok: b, kleur: kleur(b) })), "boven-voor-rechts", kader, { codes: false }).svg;
  uit.push(teken("dicht", { x: 150, y: 32, b: 135, h: 75 }));
  uit.push(tekst(150, 115, tk.t("handleiding.open"), 3, 'fill="#555"'));
  uit.push(teken("open", { x: 150, y: 117, b: 135, h: 78 }));
  uit.push(tekst(MARGE, PAGINA.h - 5, voet, 2.5, 'fill="#555"'));
  return pagina(uit, naam);
}

/** Tekst van een stap (kop, uitleg) uit i18n, met plaatshouders die zelf een sleutel zijn. */
export function tekstVan(tk: HandleidingTeksten, t: Tekst): string {
  const waarden: Record<string, string> = { ...(t.waarden ?? {}) };
  for (const [k, s] of Object.entries(t.sleutels ?? {})) {
    const v = tk.t(s);
    waarden[k] = v === s ? s.replace(/^[a-z]+\./, "") : v;
  }
  const z = tk.t(t.sleutel, waarden);
  // RP5 (0.9.6, V585): de romp vóór de kop ("Bak 1: Bak bouwen")
  return t.voor ? tk.t("romp.voor", { romp: tekstVan(tk, t.voor), tekst: z }) : z;
}
