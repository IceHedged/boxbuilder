// Plan 0.7.2, deel E (WD3, WD6, WD7, WD9) en plan 0.7.3 (GS1–GS10, SR1–SR8): de binnenkant van het vel, met een gatenschema
// bovenaan en de naaivolgorde in een raster van vakken. Geen DOM: de tekst past met de maten van het lettertype (WP3).
// Deze map kent geen steekbinding: de stappen, de gaten en de rugmaat komen als gegevens binnen (GS9).
import { paneelBreedte, type WikkelFormaat } from "./formaat";
import { basislijn, breedteMm } from "./tekst";
import { velPlan } from "./vel";

export const BINNEN = {
  /** WD7: titel 7 pt cursief; stappen vanaf 6,5 pt, stappen van 0,25 pt, niet kleiner dan 5 pt. */
  titelPt: 7,
  startPt: 6.5,
  stapPt: 0.25,
  minPt: 5,
  /** Regelhoogte als factor van de lettergrootte (keuze W-4). */
  regelhoogte: 1.2,
  /** WD6: afstand tot een vouw, de rug of een snijlijn (mm). */
  margeVouw: 2.5,
  /** WD6: marge tot de papierrand, ook op de snijlijnen gebruikt, zodat elk vak gelijk is (keuze W-4). */
  margeRand: 3,
  /** Ruimte onder de titel (mm). */
  titelRuimte: 1,
  /** GS1: bovenkant van het schemavak (y), breedte van het schema als deel van het tekstvak. */
  schemaTop: 9.2,
  schemaBreedte: 0.96,
  /** GS2: ruimte tussen het diepste gat en de rugkantlijn; lijndikte en kleur van de rugkantlijn. */
  rugRuimte: 2.2,
  rugDikte: 0.3,
  rugKleur: "#111",
  /** GS3: kruisje zoals het ponssjabloon: armlengte, lijndikte, straal van het punt. */
  kruisArm: 1.1,
  kruisDikte: 0.1,
  puntStraal: 0.28,
  /** GS4, GS6: grootte van de gatnummers (pt), van groot naar klein. */
  nummerPt: [4.5, 4.25, 4] as readonly number[],
  /** GS5: afstanden van een nummer tot het midden van het gat: schuin, recht; afstand tot een gatpunt en tot de rugkantlijn. */
  nummerSchuin: 0.9,
  nummerRecht: 1.4,
  nummerGatRuimte: 0.5,
  nummerRugRuimte: 0.4,
  /** GS5: het schemavak: van y 8 tot y_rug + 3. */
  schemaBoven: 8,
  schemaOnder: 3,
  /** GS7: kop en staart: basislijn onder de rugkantlijn, grootte, kleur. */
  kopOnder: 2.4,
  kopPt: 3.6,
  kopKleur: "#666",
  /** Hoogte van een cijfer als deel van de lettergrootte (voor de overlapcontroles). */
  cijferHoogte: 0.7,
  /** SR1: de stappen in paneel 1 beginnen zoveel onder de rugkantlijn. */
  stappenOnderSchema: 4,
  /** SR2: ruimte links en rechts van de tekst in een vak. SR3: rijhoogte als factor van de lettergrootte. */
  rasterMarge: 0.7,
  rasterRij: 1.45,
  /** SR5: dikte en kleur van de scheidingslijnen; een verticale lijn is aan boven- en onderkant zoveel korter. */
  rasterDikte: 0.06,
  rasterKleur: "#8a8a8a",
  rasterKort: 0.35,
} as const;

const MM_PER_PT = 25.4 / 72;

export interface BinnenRegel {
  /** Linkerkant en bovenkant van de tekst van een stap, in mm vanaf de linkerbovenhoek van de wikkel op de binnenpagina. */
  x: number;
  top: number;
  breedte: number;
  hoogte: number;
  tekst: string;
  /** 0 = het eerste paneel (de binnenkant van de voorkant), 1 = het andere paneel. */
  paneel: 0 | 1;
}

export interface SchemaDoos {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface SchemaNummer {
  nummer: number;
  tekst: string;
  /** De doos van het nummer; de basislijn ligt op `box.y1`, de tekst begint op `box.x0`. */
  box: SchemaDoos;
}

/** GS1–GS8: het gatenschema, in mm, lokaal in de wikkel. */
export interface GatenSchema {
  schaal: number;
  rugLijn: { x1: number; x2: number; y: number; dikte: number };
  kruisjes: { nummer: number; x: number; y: number }[];
  nummers: SchemaNummer[];
  /** De grootte van de nummers (GS4, GS6). */
  pt: number;
  /** GS6: de nummers overlappen ook op 4 pt; de export gaat door met een waarschuwing. */
  overlap: boolean;
  /** GS7: de basislijn van kop (links uitgelijnd, x) en staart (rechts uitgelijnd, x = eind). */
  kop: { x: number; y: number };
  staart: { x: number; y: number };
  vak: SchemaDoos;
}

/** SR1–SR4: een vak van het raster met één stap. `kolom` en `rij` tellen vanaf 0, per vlak (paneel). */
export interface BinnenVakje {
  x: number;
  y: number;
  breedte: number;
  hoogte: number;
  tekst: string;
  paneel: 0 | 1;
  kolom: number;
  rij: number;
}

/** SR5: een scheidingslijn; `h` = horizontaal, `v` = verticaal. */
export interface BinnenLijn {
  richting: "h" | "v";
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface BinnenRaster {
  kolommen: number;
  rijHoogte: number;
  vakken: BinnenVakje[];
  lijnen: BinnenLijn[];
}

export interface BinnenVak {
  pt: number;
  past: boolean;
  stappen: number;
  schema: GatenSchema | null;
  /** SR1–SR5: de vakken en lijnen van het raster. `regels` zijn de tekstvakjes (één per stap) in die vakken. */
  raster: BinnenRaster;
  titel: { x: number; top: number; hoogte: number; breedte: number; tekst: string; pt: number };
  regels: BinnenRegel[];
}

/** WD3: de binnenkant van de wikkel in kolom c ligt op de binnenpagina in kolom (kolommen − 1 − c); de rij blijft gelijk. */
export const binnenPlaats = (f: WikkelFormaat, kolom: number, rij: number): [number, number] => [f.vel.kolommen - 1 - kolom, rij];

interface Rechthoek {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/** WD3, WD6: de twee tekstvakken in de wikkel (lokaal); het eerste is de binnenkant van de voorkant. */
function tekstvakken(f: WikkelFormaat, voorkantRechts: boolean): [Rechthoek, Rechthoek] {
  const paneel = paneelBreedte(f);
  const { margeVouw: v, margeRand: r } = BINNEN;
  const y0 = r;
  const y1 = f.wikkel.hoogte - r;
  const links: Rechthoek = { x0: r, x1: paneel - v, y0, y1 };
  const rechts: Rechthoek = { x0: paneel + f.wikkel.rug + v, x1: f.wikkel.breedte - r, y0, y1 };
  // Op de buitenkant ligt de voorkant rechts (x 54,5); gespiegeld ligt de binnenkant ervan links.
  return voorkantRechts ? [links, rechts] : [rechts, links];
}

/** GS1–GS8: het gatenschema in het eerste paneel. Zonder gaten: geen schema. Gaten en rugmaat komen uit de kern (GS9). */
function maakSchema(tv: Rechthoek, gaten: BinnenGat[], rug: number): GatenSchema | null {
  if (!gaten.length || !(rug > 0)) return null;
  const B = BINNEN;
  const breedte = B.schemaBreedte * (tv.x1 - tv.x0);
  const S = breedte / rug;
  const x0 = tv.x0 + (tv.x1 - tv.x0 - breedte) / 2;
  const diepte = Math.max(...gaten.map((h) => h.d));
  const yRug = B.schemaTop + diepte * S + B.rugRuimte;
  const punten = [...gaten].sort((a, b) => a.nummer - b.nummer).map((h) => ({ nummer: h.nummer, x: x0 + h.x * S, y: yRug - h.d * S }));
  const vak: SchemaDoos = { x0: tv.x0, x1: tv.x1, y0: B.schemaBoven, y1: yRug + B.schemaOnder };
  const rugLijn = { x1: x0, x2: x0 + breedte, y: yRug, dikte: B.rugDikte };
  const raakt = (a: SchemaDoos, b: SchemaDoos) => a.x0 < b.x1 - 1e-9 && b.x0 < a.x1 - 1e-9 && a.y0 < b.y1 - 1e-9 && b.y0 < a.y1 - 1e-9;
  /** GS5: de plaatsen in volgorde: rechtsboven, linksboven, rechtsonder, linksonder, rechts, links, boven, onder. */
  const plaatsen = (p: { x: number; y: number }, w: number, h: number): SchemaDoos[] => {
    const a = B.nummerSchuin;
    const r = B.nummerRecht;
    const doos = (x0: number, y0: number): SchemaDoos => ({ x0, x1: x0 + w, y0, y1: y0 + h });
    return [
      doos(p.x + a, p.y - a - h),
      doos(p.x - a - w, p.y - a - h),
      doos(p.x + a, p.y + a),
      doos(p.x - a - w, p.y + a),
      doos(p.x + r, p.y - h / 2),
      doos(p.x - r - w, p.y - h / 2),
      doos(p.x - w / 2, p.y - r - h),
      doos(p.x - w / 2, p.y + r),
    ];
  };
  const probeer = (pt: number): SchemaNummer[] | null => {
    const h = B.cijferHoogte * pt * MM_PER_PT;
    const gelegd: SchemaNummer[] = [];
    for (const p of punten) {
      const tekst = String(p.nummer);
      const w = breedteMm(tekst, "regulier", pt);
      const goed = plaatsen(p, w, h).find((d) => {
        if (d.x0 < vak.x0 - 1e-9 || d.x1 > vak.x1 + 1e-9 || d.y0 < vak.y0 - 1e-9 || d.y1 > vak.y1 + 1e-9) return false;
        if (gelegd.some((o) => raakt(d, o.box))) return false;
        const g = B.nummerGatRuimte;
        if (punten.some((q) => q.x > d.x0 - g && q.x < d.x1 + g && q.y > d.y0 - g && q.y < d.y1 + g)) return false;
        const u = B.nummerRugRuimte;
        if (d.x1 + u > rugLijn.x1 && d.x0 - u < rugLijn.x2 && d.y1 + u > yRug && d.y0 - u < yRug) return false;
        return true;
      });
      if (!goed) return null;
      gelegd.push({ nummer: p.nummer, tekst, box: goed });
    }
    return gelegd;
  };
  let pt: number = B.nummerPt[0]!;
  let nummers: SchemaNummer[] | null = null;
  for (const kandidaat of B.nummerPt) {
    pt = kandidaat;
    nummers = probeer(kandidaat);
    if (nummers) break;
  }
  let overlap = false;
  if (!nummers) {
    // GS6: ook op de kleinste grootte past het niet: de eerste kandidaat van elk nummer, en een waarschuwing
    overlap = true;
    const h = B.cijferHoogte * pt * MM_PER_PT;
    nummers = punten.map((p) => {
      const tekst = String(p.nummer);
      return { nummer: p.nummer, tekst, box: plaatsen(p, breedteMm(tekst, "regulier", pt), h)[0]! };
    });
  }
  const yKop = yRug + B.kopOnder;
  return {
    schaal: S,
    rugLijn,
    kruisjes: punten,
    nummers,
    pt,
    overlap,
    kop: { x: rugLijn.x1, y: yKop },
    staart: { x: rugLijn.x2, y: yKop },
    vak,
  };
}

/** SR1–SR8: de stappen in een raster van gelijke vakken, per rij van links naar rechts, eerst paneel 1 (onder het schema), dan paneel 2. */
function vulPt(f: WikkelFormaat, voorkantRechts: boolean, titel: string, items: string[], pt: number, schema: GatenSchema | null): { regels: BinnenRegel[]; raster: BinnenRaster; past: boolean; titel: BinnenVak["titel"] } {
  const B = BINNEN;
  const tv = tekstvakken(f, voorkantRechts);
  const titelHoogte = B.regelhoogte * B.titelPt * MM_PER_PT;
  const t = { x: tv[0].x0, top: tv[0].y0, hoogte: titelHoogte, breedte: breedteMm(titel, "cursief", B.titelPt), tekst: titel, pt: B.titelPt };
  // SR1: paneel 1 onder het schema (y_rug + 4), anders onder de titel; paneel 2 over de hele hoogte
  const top0 = schema ? schema.rugLijn.y + B.stappenOnderSchema : tv[0].y0 + titelHoogte + B.titelRuimte;
  const vlakken: Rechthoek[] = [{ ...tv[0], y0: top0 }, tv[1]];
  // SR2: de vakbreedte volgt de breedste stap; beide panelen gebruiken dezelfde vakbreedte
  const vlakBreedte = Math.min(...vlakken.map((v) => v.x1 - v.x0));
  const breedste = Math.max(0, ...items.map((it) => breedteMm(it, "regulier", pt)));
  const vakMin = breedste + 2 * B.rasterMarge;
  const kolommen = Math.max(1, Math.floor(vlakBreedte / vakMin + 1e-9));
  const vakBreedte = vlakBreedte / kolommen;
  // SR3: rijhoogte
  const rijHoogte = B.rasterRij * pt * MM_PER_PT;
  const rijen = vlakken.map((v) => Math.max(0, Math.floor((v.y1 - v.y0) / rijHoogte + 1e-9)));
  // SR8: een stap breder dan het vlak (één kolom) mag niet afbreken: dan past het niet
  let past = vakMin <= vlakBreedte + 1e-9 && items.length <= rijen[0]! * kolommen + rijen[1]! * kolommen;
  const regels: BinnenRegel[] = [];
  const vakken: BinnenVakje[] = [];
  const lijnen: BinnenLijn[] = [];
  if (past) {
    // SR4: per rij van links naar rechts; een rij is vol: volgende rij; een vlak is vol: volgend vlak
    items.forEach((tekst, n) => {
      const paneel: 0 | 1 = n < rijen[0]! * kolommen ? 0 : 1;
      const k = paneel === 0 ? n : n - rijen[0]! * kolommen;
      const kolom = k % kolommen;
      const rij = Math.floor(k / kolommen);
      const v = vlakken[paneel]!;
      const x = v.x0 + kolom * vakBreedte;
      const y = v.y0 + rij * rijHoogte;
      vakken.push({ x, y, breedte: vakBreedte, hoogte: rijHoogte, tekst, paneel, kolom, rij });
      regels.push({ x: x + B.rasterMarge, top: y, breedte: breedteMm(tekst, "regulier", pt), hoogte: rijHoogte, tekst, paneel });
    });
    // SR5: een horizontale lijn boven elke rij behalve de eerste van een vlak (over de breedte van alle kolommen); een verticale lijn links van elk vak behalve het eerste van een rij
    for (const p of [0, 1] as const) {
      const v = vlakken[p]!;
      const eigen = vakken.filter((x) => x.paneel === p);
      const aantalRijen = eigen.length ? Math.max(...eigen.map((x) => x.rij)) + 1 : 0;
      for (let r = 1; r < aantalRijen; r++) lijnen.push({ richting: "h", x1: v.x0, y1: v.y0 + r * rijHoogte, x2: v.x0 + kolommen * vakBreedte, y2: v.y0 + r * rijHoogte });
      for (const x of eigen)
        if (x.kolom > 0) lijnen.push({ richting: "v", x1: x.x, y1: x.y + B.rasterKort, x2: x.x, y2: x.y + x.hoogte - B.rasterKort });
    }
  } else past = false;
  return { regels, raster: { kolommen, rijHoogte, vakken, lijnen }, past, titel: t };
}

/** WD7: de naaivolgorde zo groot als past, van 6,5 pt naar 5 pt. Past hij op 5 pt niet: `past` is false (de PDF gaat dan niet door). */
export function binnenIndeling(f: WikkelFormaat, voorkantRechts: boolean, titel: string, vak: BinnenVakInhoud): BinnenVak {
  const schema = maakSchema(tekstvakken(f, voorkantRechts)[0], vak.gaten, vak.rug);
  const items = vak.stappen;
  let pt: number = BINNEN.startPt;
  for (;;) {
    const r = vulPt(f, voorkantRechts, titel, items, pt, schema);
    if (r.past || pt - BINNEN.stapPt < BINNEN.minPt - 1e-9) return { pt, past: r.past, stappen: items.length, schema, raster: r.raster, titel: r.titel, regels: r.regels };
    pt = Math.round((pt - BINNEN.stapPt) * 100) / 100;
  }
}

/** WD7: past de naaivolgorde van elk vak? `slecht` noemt de vakken (vanaf 1) die niet passen, met hun aantal stappen.
 * GS6: `overlap` noemt de vakken (vanaf 1) waarvan de gatnummers ook op 4 pt overlappen: een waarschuwing, de export gaat door. */
export function controleBinnen(f: WikkelFormaat, voorkantRechts: boolean, titel: string, vakken: BinnenVakInhoud[]): { past: boolean; slecht: { vak: number; stappen: number }[]; overlap: number[] } {
  const slecht: { vak: number; stappen: number }[] = [];
  const overlap: number[] = [];
  vakken.forEach((v, n) => {
    const b = binnenIndeling(f, voorkantRechts, titel, v);
    if (!b.past) slecht.push({ vak: n + 1, stappen: v.stappen.length });
    if (b.schema?.overlap) overlap.push(n + 1);
  });
  return { past: slecht.length === 0, slecht, overlap };
}

/** GS9: een gat van het ponssjabloon: nummer, x langs de rug (0 = kop) en d de diepte. Komt uit de kern, via `src/stab/wikkel/maak.ts`. */
export interface BinnenGat {
  nummer: number;
  x: number;
  d: number;
}

/** B2: de inhoud van één vak: de stappen in de korte vorm, de gaten voor het gatenschema en de rugmaat binnen. */
export interface BinnenVakInhoud {
  stappen: string[];
  gaten: BinnenGat[];
  rug: number;
}

export interface BinnenInhoud {
  voorkantRechts: boolean;
  /** WD4: uit i18n ("Naaivolgorde", "Sewing order"). */
  titel: string;
  /** GS7: uit i18n (`wikkel.binnenKop`, `wikkel.binnenStaart`; "kop"/"staart", "head"/"tail"). */
  kop: string;
  staart: string;
  /** Per vak (vak n = rij × kolommen + kolom, zoals op de buitenkant) de stappen, gaten en rugmaat. */
  vakken: BinnenVakInhoud[];
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const g = (n: number) => String(Math.round(n * 1000) / 1000);

/** GS2–GS8: het gatenschema als SVG-inhoud: rugkantlijn, kruisjes met punt, nummers, kop en staart. */
function schemaSvg(sc: GatenSchema, f: WikkelFormaat, inh: BinnenInhoud): string {
  const B = BINNEN;
  const l = sc.rugLijn;
  const rug = `<line data-rugkant="" x1="${g(l.x1)}" y1="${g(l.y)}" x2="${g(l.x2)}" y2="${g(l.y)}" stroke="${B.rugKleur}" stroke-width="${l.dikte}"/>`;
  const a = B.kruisArm;
  const kruisjes = sc.kruisjes
    .map(
      (k) =>
        `<g data-kruis="" data-gat="${k.nummer}"><line x1="${g(k.x - a)}" y1="${g(k.y)}" x2="${g(k.x + a)}" y2="${g(k.y)}" stroke="${B.rugKleur}" stroke-width="${B.kruisDikte}"/><line x1="${g(k.x)}" y1="${g(k.y - a)}" x2="${g(k.x)}" y2="${g(k.y + a)}" stroke="${B.rugKleur}" stroke-width="${B.kruisDikte}"/><circle cx="${g(k.x)}" cy="${g(k.y)}" r="${B.puntStraal}" fill="${B.rugKleur}"/></g>`,
    )
    .join("");
  const nummers = sc.nummers
    .map((n) => `<text data-nummer="${n.nummer}" x="${g(n.box.x0)}" y="${g(n.box.y1)}" font-family="${f.lettertype.regulier}" font-size="${g(sc.pt * MM_PER_PT)}" fill="${B.rugKleur}">${n.tekst}</text>`)
    .join("");
  const kopPt = B.kopPt * MM_PER_PT;
  const kop = `<text data-kop="" x="${g(sc.kop.x)}" y="${g(sc.kop.y)}" font-family="${f.lettertype.cursief}" font-style="italic" font-size="${g(kopPt)}" fill="${B.kopKleur}">${esc(inh.kop)}</text>`;
  // geen text-anchor: de staart eindigt aan het eind van de lijn, met de maten van het lettertype
  const sx = sc.staart.x - breedteMm(inh.staart, "cursief", B.kopPt);
  const staart = `<text data-staart="" x="${g(sx)}" y="${g(sc.staart.y)}" font-family="${f.lettertype.cursief}" font-style="italic" font-size="${g(kopPt)}" fill="${B.kopKleur}">${esc(inh.staart)}</text>`;
  return `<g data-schema="">${rug}${kruisjes}${nummers}${kop}${staart}</g>`;
}

/** SR5: de scheidingslijnen van het raster. */
const rasterSvg = (r: BinnenRaster): string =>
  r.lijnen.map((l) => `<line data-raster="" x1="${g(l.x1)}" y1="${g(l.y1)}" x2="${g(l.x2)}" y2="${g(l.y2)}" stroke="${BINNEN.rasterKleur}" stroke-width="${BINNEN.rasterDikte}"/>`).join("");

/** De binnenpagina als SVG (mm). Geen snijlijnen, geen tekening (WD9). Vak n staat op de gespiegelde plaats (WD3). */
export function maakBinnenSvg(f: WikkelFormaat, inh: BinnenInhoud): string {
  const v = velPlan(f, inh.voorkantRechts, false);
  const { kolommen } = f.vel;
  const snit = (cursief: boolean) => (cursief ? ' font-style="italic"' : "");
  const tekst = (x: number, top: number, pt: number, s: string, cursief: boolean, rol = "", regelhoogte: number = BINNEN.regelhoogte) =>
    `<text${rol ? ` ${rol}=""` : ""} x="${g(x)}" y="${g(top + basislijn(cursief ? "cursief" : "regulier", pt, regelhoogte))}" font-family="${f.lettertype[cursief ? "cursief" : "regulier"]}"${snit(cursief)} font-size="${g(pt * MM_PER_PT)}" fill="#111">${esc(s)}</text>`;
  const vakken = inh.vakken.map((vi, n) => {
    const kol = n % kolommen;
    const rij = Math.floor(n / kolommen);
    const [bk, br] = binnenPlaats(f, kol, rij);
    const [ox, oy] = v.wikkels[br * kolommen + bk]!;
    const b = binnenIndeling(f, inh.voorkantRechts, inh.titel, vi);
    const inhoud = tekst(b.titel.x, b.titel.top, BINNEN.titelPt, inh.titel, true) + (b.schema ? schemaSvg(b.schema, f, inh) : "") + rasterSvg(b.raster) + b.regels.map((r) => tekst(r.x, r.top, b.pt, r.tekst, false, "data-stap", BINNEN.rasterRij)).join("");
    return `<g transform="translate(${g(ox)} ${g(oy)})" data-binnen="" data-vak="${n}">${inhoud}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${v.breedte}mm" height="${v.hoogte}mm" viewBox="0 0 ${v.breedte} ${v.hoogte}"><rect width="${v.breedte}" height="${v.hoogte}" fill="#fff"/>${vakken.join("")}</svg>`;
}

/** WD7: de naaivolgorde past op 5 pt niet; de export gaat niet door. De melding komt uit i18n (`wikkel.naaiPastNiet`, met `stappen`). */
export class NaaivolgordePastNiet extends Error {
  constructor(public slecht: { vak: number; stappen: number }[]) {
    super(`De naaivolgorde past niet op de wikkel (${slecht.map((s) => s.stappen).join(", ")} stappen).`);
  }
}
