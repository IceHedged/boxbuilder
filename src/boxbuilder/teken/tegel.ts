// H6, P1–P7: print 1:1 over A4. Elke tegel is een A4-pagina op ware grootte (1 eenheid = 1 mm).
// De lijnen komen uit de potloodtekening (R1–R8): snijlijnen dik, vouwlijnen gestippeld, maten ≥ 20 mm.
import { MAAT_GRENS, type Aftekening } from "../kern/aftekenen";
import { CONTROLE, MARGE, plaatsControle, tegelVoorLabel, type Rechthoek, type Tegel, type Tegelindeling } from "../kern/tegels";
import type { Lijn, Punt } from "../kern/uitslag";
import { breedtePt } from "../../gedeeld/lettertype/maten";
import { pasGrootte } from "./aftekentekening";
import { codesOpTegels, matenOpTegels } from "./tegelcode";
import { STIJL } from "./uitslag";
import { boorkruisSvg } from "./boorkruis";

export interface TegelTeksten {
  /** P1: "Print op werkelijke grootte (100 %)". */
  printinstructie: string;
  /** P4: "Meet: 50 × 50 mm". */
  controle: string;
  /** P5: titel van de overzichtspagina. */
  overzicht: string;
  titel: string;
  getal: (n: number) => string;
  /** V296 (hotfix 0.9.1): "Leg de mal op de buitenkant.", alleen op een vel met een vorm uit een SVG. */
  mal?: string;
  /** 27.35, FA13, BO11 (0.9.12): "Schrijf op elk deel zijn code.", alleen bij een ontwerp met boorgaten: dan staat de code in elk deel. */
  codes?: string;
}

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);
const LETTER = 3;
const MAAT = 2.8;

function escape(tekst: string): string {
  return tekst.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}
// X1 (bouwplan 0.8.4): `extra` heeft nooit een tweede font-size. De titel van het tegeloverzicht had er een (5); de
// eerste (3) gold altijd en blijft, zodat de pagina gelijk blijft (G1) en de titel op de pagina past.
const tekst = (x: number, y: number, inhoud: string, extra = "", grootte = LETTER) =>
  `<text x="${n3(x)}" y="${n3(y)}" font-family="sans-serif" font-size="${n3(grootte)}" ${extra}>${escape(inhoud)}</text>`;
/** V810: "↑" komt uit de reserveletter (DejaVu Sans): 0,838 em breed; Libron heeft dat teken niet. */
const PIJL_EM = 0.838;
/** V810: de breedte van "↑ A1": het teken uit de reserveletter, de rest in Libron. */
const pijlBreedte = (t: string, grootte: number) => PIJL_EM * grootte + breedtePt(t.slice(1), "Libron", grootte);
const pad = (p: Punt[]) => p.map((q, i) => `${i ? "L" : "M"}${n3(q.x)} ${n3(q.y)}`).join(" ") + " Z";
const lijnen = (l: Lijn[]) => l.map((q) => `M${n3(q.van.x)} ${n3(q.van.y)} L${n3(q.naar.x)} ${n3(q.naar.y)}`).join(" ");

/** Omhullende rechthoeken van de delen op het vel (P5, P4). */
export function inhoudVan(a: Aftekening): Rechthoek[] {
  return a.delen.map((d) => {
    const xs = d.contour.map((p) => p.x);
    const ys = d.contour.map((p) => p.y);
    return { x: Math.min(...xs), y: Math.min(...ys), b: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  });
}

/** H6, R4: maatlabels (lengte van snijlijnen ≥ 20 mm, niet op de velrand), met hun middelpunt op het vel. */
function maatlabels(a: Aftekening, getal: (n: number) => string) {
  return a.delen.flatMap((d) =>
    d.segmenten
      .filter((s) => !s.opRand && s.lengte >= MAAT_GRENS - 1e-9)
      .map((s) => {
        const tekstInhoud = getal(Math.round(s.lengte * 10) / 10);
        const midden = { x: (s.van.x + s.naar.x) / 2, y: (s.van.y + s.naar.y) / 2 };
        return { tekst: tekstInhoud, midden, b: tekstInhoud.length * MAAT * 0.6 + 1, h: MAAT + 1 };
      }),
  );
}

/** 27.35, FA13, BO11: de maten en de codes van de delen op één tegel, vrij van de kruisjes en van elkaar. */
function codeTeksten(a: Aftekening, ind: Tegelindeling, tegel: Tegel, t: TegelTeksten, gaten: { omtrek: Punt[] }[], o: Punt): string[] {
  const open = gaten.map((k) => {
    const [xs, ys] = [k.omtrek.map((p) => p.x), k.omtrek.map((p) => p.y)];
    return { x: Math.min(...xs), y: Math.min(...ys), b: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  });
  const maten = matenOpTegels(a, ind, open, t.getal);
  const codes = codesOpTegels(a, ind, [...open, ...maten.map((m) => m.kader)]);
  const midden = (k: Rechthoek) => ({ x: n3(k.x + k.b / 2 + o.x), y: n3(k.y + k.h / 2 + o.y) });
  const regel = (k: Rechthoek, inhoud: string, extra: string) => `<text x="${midden(k).x}" y="${midden(k).y}" font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="#111" ${extra}>${escape(inhoud)}</text>`;
  return [
    ...maten.filter((m) => m.tegel === tegel.code).flatMap(({ kader: k, tekst: w }) => [
      `<rect x="${n3(k.x + o.x)}" y="${n3(k.y + o.y)}" width="${n3(k.b)}" height="${n3(k.h)}" fill="#fff" fill-opacity="0.85"/>`,
      regel(k, w, `font-size="${MAAT}" data-maat="${escape(w)}"`),
    ]),
    ...codes.filter((c) => c.tegel === tegel.code).map(({ kader: k, tekst: w, letter, staand }) =>
      regel(k, w, `font-size="${letter}" font-weight="bold"${staand ? ` transform="rotate(-90 ${midden(k).x} ${midden(k).y})"` : ""} data-deelcode="${escape(w)}"`)),
  ];
}

/** P1–P6: één tegel als A4-pagina op ware grootte. */
export function tegelSvg(
  a: Aftekening,
  ind: Tegelindeling,
  tegel: Tegel,
  kleur: string,
  t: TegelTeksten,
  /** P5: codes van de tegels die geprint worden; pijlen alleen naar die buren. */
  geprint?: Set<string>,
  /** H28, MG9 (MM5): de omtrek van elke inkeping (velcoördinaten); alleen op de tegels waar zij op ligt. */
  inkepingen: { omtrek: Punt[] }[] = [],
  /** H30, OP5: de omtrek van elk gat (velcoördinaten), een snijlijn; een uitsparing ligt al in de contour. */
  gaten: { omtrek: Punt[]; soort: "gat" | "uitsparing" | "knip" | "kruis"; midden?: Punt }[] = [],
): string {
  const { pagina } = ind;
  const ox = MARGE - tegel.x;
  const oy = MARGE - tegel.y;
  const clip = `tegel-${tegel.code}`;
  const delen: string[] = [];
  delen.push(`<defs><clipPath id="${clip}"><rect x="${MARGE}" y="${MARGE}" width="${tegel.b}" height="${tegel.h}"/></clipPath></defs>`);
  // vel en delen (R7: velrand dik, delen licht, vouwlijnen gestippeld, snijlijnen dik)
  const inhoud: string[] = [
    `<rect x="0" y="0" width="${n3(a.vel.breedte)}" height="${n3(a.vel.hoogte)}" fill="none" stroke="#111" stroke-width="0.9"/>`,
  ];
  for (const d of a.delen) {
    inhoud.push(`<path d="${pad(d.contour)}" fill="${kleur}" fill-opacity="0.18" stroke="${STIJL.snij.kleur}" stroke-width="${STIJL.snij.dikte}"/>`);
    if (d.vouwlijnen.length) {
      inhoud.push(`<path d="${lijnen(d.vouwlijnen)}" fill="none" stroke="${STIJL.vouw.kleur}" stroke-width="${STIJL.vouw.dikte}" stroke-dasharray="${STIJL.vouw.streep}"/>`);
    }
    if (d.naDrogenSnijden.length) {
      inhoud.push(`<path d="${lijnen(d.naDrogenSnijden)}" fill="none" stroke="${STIJL.naDrogen.kleur}" stroke-width="${STIJL.naDrogen.dikte}" stroke-dasharray="${STIJL.naDrogen.streep}"/>`);
    }
    // BK1: inkeping 45° bij de hoeken van een opening
    if (d.sneden?.length) inhoud.push(`<path d="${lijnen(d.sneden)}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="${STIJL.snij.dikte}"/>`);
  }
  // H28, MG9: de omtrek van een inkeping (niet door de plaat); op een naad staat zij op beide tegels
  for (const k of inkepingen) {
    const xs = k.omtrek.map((p) => p.x);
    const ys = k.omtrek.map((p) => p.y);
    if (Math.max(...xs) < tegel.x || Math.min(...xs) > tegel.x + tegel.b || Math.max(...ys) < tegel.y || Math.min(...ys) > tegel.y + tegel.h) continue;
    inhoud.push(`<path d="${pad(k.omtrek)}" fill="none" stroke="#1d4e89" stroke-width="0.3" data-inkeping="omtrek"/>`);
  }
  // H30, OP5: de print 1:1 toont de omtrek van een gat (een snijlijn door de plaat); op een naad op beide tegels
  for (const k of gaten.filter((x) => x.soort === "gat")) {
    const xs = k.omtrek.map((p) => p.x);
    const ys = k.omtrek.map((p) => p.y);
    if (Math.max(...xs) < tegel.x || Math.min(...xs) > tegel.x + tegel.b || Math.max(...ys) < tegel.y || Math.min(...ys) > tegel.y + tegel.h) continue;
    inhoud.push(`<path d="${pad(k.omtrek)}" fill="#fff" stroke="${STIJL.snij.kleur}" stroke-width="${STIJL.snij.dikte}" data-gat="omtrek"/>`);
  }
  // 27.35, BO11: het kruisje van een boorgat op ware grootte; op een naad op beide tegels
  for (const k of gaten) {
    if (k.soort !== "kruis" || !k.midden) continue;
    const xs = k.omtrek.map((p) => p.x);
    const ys = k.omtrek.map((p) => p.y);
    if (Math.max(...xs) < tegel.x || Math.min(...xs) > tegel.x + tegel.b || Math.max(...ys) < tegel.y || Math.min(...ys) > tegel.y + tegel.h) continue;
    inhoud.push(boorkruisSvg(k.midden, 1));
  }
  delen.push(`<g clip-path="url(#${clip})"><g transform="translate(${n3(ox)} ${n3(oy)})">${inhoud.join("")}</g></g>`);

  // 27.35, FA13, BO11: bij een ontwerp met boorgaten de maten in hun eigen deel en in elk deel zijn code
  if (t.codes) delen.push(...codeTeksten(a, ind, tegel, t, gaten, { x: ox, y: oy }));
  // P6: maatlabels alleen op hun eigen tegel, helemaal binnen die tegel
  for (const l of t.codes ? [] : maatlabels(a, t.getal)) {
    const plaats = tegelVoorLabel(ind, l.midden, l);
    if (plaats.tegel.code !== tegel.code) continue;
    const x = plaats.x + ox;
    const y = plaats.y + oy;
    delen.push(
      `<rect x="${n3(x)}" y="${n3(y)}" width="${n3(l.b)}" height="${n3(l.h)}" fill="#fff" fill-opacity="0.85"/>`,
      `<text x="${n3(x + l.b / 2)}" y="${n3(y + l.h - 1.1)}" font-family="sans-serif" font-size="${MAAT}" text-anchor="middle" fill="#111" data-maat="${escape(l.tekst)}">${escape(l.tekst)}</text>`,
    );
  }

  // P3: kruisjes op de hoeken van de overlap; zelfde plaats op de buurtegel
  const kruis = (x: number, y: number) => `M${n3(x - 3)} ${n3(y)} L${n3(x + 3)} ${n3(y)} M${n3(x)} ${n3(y - 3)} L${n3(x)} ${n3(y + 3)}`;
  const kx = [0, ind.stap.b];
  const ky = [0, ind.stap.h];
  const kruisen = kx.flatMap((x) => ky.map((y) => kruis(MARGE + x, MARGE + y))).join(" ");
  delen.push(`<path d="${kruisen}" stroke="#111" stroke-width="0.25" fill="none" data-kruisjes="${kx.length * ky.length}"/>`);
  // overlapstrook rechts en onder licht grijs
  if (tegel.buren.rechts) delen.push(`<rect x="${MARGE + ind.stap.b}" y="${MARGE}" width="${tegel.b - ind.stap.b}" height="${tegel.h}" fill="#000" fill-opacity="0.05"/>`);
  if (tegel.buren.onder) delen.push(`<rect x="${MARGE}" y="${MARGE + ind.stap.h}" width="${tegel.b}" height="${tegel.h - ind.stap.h}" fill="#000" fill-opacity="0.05"/>`);

  // P4: controlevierkant 50 × 50
  const c = plaatsControle(tegel, a.delen.map((d) => d.contour));
  const cx = c.x + ox;
  const cy = c.y + oy;
  delen.push(
    `<rect x="${n3(cx)}" y="${n3(cy)}" width="${CONTROLE}" height="${CONTROLE}" fill="#fff" stroke="#111" stroke-width="0.3" data-controle="1"/>`,
    tekst(cx + CONTROLE / 2, cy + CONTROLE / 2 + 1, t.controle, 'text-anchor="middle"'),
  );

  // P1, P3: tegelcode, printinstructie, pijlen naar de buren (in de marge)
  // PH-095-21 (0.9.7, stap C1; V727): een lange titel staat kleiner en raakt de printinstructie op dezelfde regel niet (2 mm lucht)
  const telt = (code?: string) => (code && (!geprint || geprint.has(code)) ? code : undefined);
  const b = { rechts: telt(tegel.buren.rechts), links: telt(tegel.buren.links), boven: telt(tegel.buren.boven), onder: telt(tegel.buren.onder) };
  // O-097-15 (0.9.7, stap C2; V810): de pijl naar de buur erboven staat vlak voor de printinstructie, niet in het midden
  // van de regel: daar liep een lange titel erdoor. De titel houdt van beide 2 mm lucht
  const kop = `${tegel.code} · ${t.titel}`;
  const pijlBoven = b.boven ? `↑ ${b.boven}` : "";
  const instructieLinks = pagina.b - MARGE - breedtePt(t.printinstructie, "Libron", LETTER);
  const rechtsVrij = pijlBoven ? instructieLinks - 4 - pijlBreedte(pijlBoven, LETTER) : instructieLinks;
  delen.push(tekst(MARGE, MARGE - 3, kop, 'font-weight="bold"', pasGrootte(kop, LETTER, rechtsVrij - MARGE - 2)));
  delen.push(tekst(pagina.b - MARGE, MARGE - 3, t.printinstructie, 'text-anchor="end"'));
  if (b.rechts) delen.push(tekst(pagina.b - 1.5, pagina.h / 2, `→ ${b.rechts}`, 'text-anchor="end"'));
  if (b.links) delen.push(tekst(1.5, pagina.h / 2, `← ${b.links}`));
  if (pijlBoven) delen.push(tekst(instructieLinks - 4, MARGE - 3, pijlBoven, 'text-anchor="end"'));
  if (b.onder) delen.push(tekst(pagina.b / 2, pagina.h - 3, `↓ ${b.onder}`, 'text-anchor="middle"'));
  // V296: op welke kant de mal komt (in de marge onder, links)
  if (t.mal) delen.push(tekst(MARGE, pagina.h - 3, t.mal, 'data-mal="1"'));

  if (t.codes) delen.push(tekst(MARGE, pagina.h - 3, t.codes, 'data-codezin="1"'));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pagina.b}mm" height="${pagina.h}mm" viewBox="0 0 ${pagina.b} ${pagina.h}">${delen.join("\n")}</svg>`;
}

/** P5: overzichtspagina (A4 liggend): het tegelraster op het vel; geprinte tegels gemarkeerd. */
export function overzichtSvg(a: Aftekening, ind: Tegelindeling, geprint: Tegel[], kleur: string, t: TegelTeksten): string {
  const vlak = { x: 20, y: 30, b: 257, h: 160 };
  const breed = (ind.kolommen - 1) * ind.stap.b + ind.bruikbaar.b;
  const hoog = (ind.rijen - 1) * ind.stap.h + ind.bruikbaar.h;
  const s = Math.min(vlak.b / Math.max(breed, a.vel.breedte), vlak.h / Math.max(hoog, a.vel.hoogte));
  const p = (x: number, y: number) => `${n3(vlak.x + x * s)} ${n3(vlak.y + y * s)}`;
  const delen: string[] = [tekst(20, 18, `${t.overzicht} – ${t.titel}`, 'font-weight="bold"'), tekst(20, 25, t.printinstructie)];
  delen.push(`<rect x="${vlak.x}" y="${vlak.y}" width="${n3(a.vel.breedte * s)}" height="${n3(a.vel.hoogte * s)}" fill="none" stroke="#111" stroke-width="0.6"/>`);
  for (const d of a.delen) {
    delen.push(`<path d="${d.contour.map((q, i) => `${i ? "L" : "M"}${p(q.x, q.y)}`).join(" ")} Z" fill="${kleur}" fill-opacity="0.25" stroke="${STIJL.snij.kleur}" stroke-width="0.3"/>`);
  }
  const codes = new Set(geprint.map((g) => g.code));
  for (const tg of ind.tegels) {
    const aan = codes.has(tg.code);
    delen.push(
      `<rect x="${n3(vlak.x + tg.x * s)}" y="${n3(vlak.y + tg.y * s)}" width="${n3(tg.b * s)}" height="${n3(tg.h * s)}" fill="none" stroke="${aan ? "#a0581a" : "#bbb"}" stroke-width="${aan ? 0.5 : 0.25}" stroke-dasharray="${aan ? "" : "1 1"}" data-tegel="${tg.code}" data-geprint="${aan}"/>`,
      tekst(vlak.x + (tg.x + 4) * s, vlak.y + (tg.y + 4) * s + 3, tg.code, `fill="${aan ? "#a0581a" : "#999"}" font-weight="bold"`),
    );
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="297mm" height="210mm" viewBox="0 0 297 210">${delen.join("\n")}</svg>`;
}
