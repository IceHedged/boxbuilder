// H27.27, VM1–VM4 (0.9.4; V374, V375, V388, V389): de maat van het voorwerp. Een vak met een voorwerp (een kopie uit de
// voorwerpenlijst, IZ5) en de keuze "maat van het voorwerp" vraagt een netto maat; die schrijft `vastMm` van het vak en
// van zijn rij, en de doos groeit (en krimpt niet). Alles wordt bij het bouwen afgeleid (V389): het bestand bewaart
// alleen `voorwerp` en `voorwerpMaat`. Zonder die keuze verandert er niets (G22: hetzelfde object). Geen DOM.
import { rondKarton } from "../afronden";
import { INZET } from "../bouwstenen/inzet";
import { OPENING } from "../bouwstenen/opening";
import { schotDikte } from "../bouwstenen/schotten";
import { UITSNEDE } from "../bouwstenen/uitsnede";
import { P, standaardInstellingen, waarde, type Ontwerp, type Vak, type Vakindeling } from "../ontwerp";
import type { TemplateMelding } from "../templates/type";
import { BASIS, ietsBoven } from "./basis";
import { alleRuimtes, bakIn, deurIn, inzetIn, ladeIn, niveausVan, plateauIn, ruimteOp, STANDAARD_MODULAIR, wijzigRuimte, type Modulair, type Niveau, type Ruimte } from "./boom";
import { alleRuimteMaten, doosMatenVan, ruimteCellen, type CelMaten, type RuimteMaten } from "./cellen";
import { kaderFouten, type Kadercode } from "./kaders";
import { spelingVan } from "./losse-bak";
import { PLATEAU_REGELS, plateauSpeling } from "./module/plateau";
import { pasregels, type Pasregels } from "./pasregels";
import { basisSpiegelDikte } from "./module/acrylspiegel";

/**
 * VM1: de getallen van de vraag, uit de bouwstenen: de speling rond het voorwerp (IZ5, 1,0), de speling van een inzet in
 * haar cel (IZ3, 0,5) en de afstand van een uitsnede tot de rillijn (IZ8, 6), de rand van het gat van een plateau (OP3,
 * 8) en de spleet van het plateau in zijn cel (BE1, 1,0), en de 3 boven het voorwerp (IZ7).
 */
export const VOORWERP_MAAT = {
  speling: UITSNEDE.spelingVoorwerp,
  inzetSpeling: INZET.speling,
  inzetMarge: INZET.marge,
  rand: OPENING.rand,
  spleet: PLATEAU_REGELS.spleet,
  vrij: INZET.vrij,
} as const;

/**
 * VM1–VM4: wat een vak vraagt. `ruimte`: het pad van de ruimte ("" = de doos); `niveau`: het niveau van het voorwerp (of
 * van de bak, de eigen ruimte); `a` langs de doorlopende schotten (A, H12), `b` haaks op de rij (B), beide de maat van
 * het vak; `h`: de hoogte die de cel ten minste heeft (onder een dek: tot de onderkant van het dek). `bron`: het
 * voorwerp zelf, of de keten van een losse bak of een eigen ruimte erin (VM4).
 */
export interface VakVraag {
  ruimte: string;
  rij: number;
  vak: number;
  niveau: number;
  a: number;
  b: number;
  h?: number;
  bron: "voorwerp" | "bak" | "eigen";
}

interface Uitkomst {
  ontwerp: Ontwerp;
  vragen: VakVraag[];
  meldingen: TemplateMelding[];
  doos: { Li?: number; Wi?: number; Hi?: number };
}

const EPS = 1e-9;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;
const werkt = (v: Vak): boolean => !!v.voorwerpMaat && !!v.voorwerp;

/** VM1: heeft de boom een vak met een voorwerp en de keuze aan? (de lades hebben geen voorwerp, H12.8) */
const heeftVoorwerpMaat = (m: Modulair): boolean => alleRuimtes(m).some((r) => r.ruimte.vakindeling.rijen.some((rij) => rij.vakken.some(werkt)));

/** VM1 (voorstel): het niveau van het voorwerp: het hoogste niveau met een inzet of een plateau, anders het bovenste. */
export function voorwerpNiveau(niveaus: readonly Niveau[]): number {
  for (let k = niveaus.length - 1; k >= 0; k--) if (inzetIn(niveaus[k]) || plateauIn(niveaus[k])) return k;
  return niveaus.length - 1;
}

/**
 * TS4: het nummer van een vak voor de gebruiker (zoals `nummer` in kaders.ts). Het nummer telt binnen de eigen ruimte;
 * daarom geven de meldingen ook `pad` mee (de cel, of bij voorwerpRij de ruimte: "" = de doos), zoals kaderFouten.
 */
const nummer = (vi: Vakindeling, rij: number, vak: number) => vi.rijen.slice(0, rij).reduce((s, x) => s + x.vakken.length, 0) + vak + 1;

/** De hoogte van een cel voor wat erin staat: tot de onderkant van een dek of een richel (DK8, DR3), anders netto. */
const celHoogte = (c: Pick<CelMaten, "moduleHoogte" | "netto">) => c.moduleHoogte ?? c.netto.hoogte;

interface Ctx {
  t: number;
  p: number;
  ts: number;
  vmin: number;
  pas: Pasregels;
  /** V405: het ontwerp zonder de keuze "maat van het voorwerp" (voor de kleinste maat van een deurtje of lade). */
  basis: Ontwerp;
  /** V405: de sleutel van `basis` (de boom, de hoogte en de instellingen) voor het geheugen van `kaderVloer`. */
  sleutel: string;
}

/**
 * V405 (herstel C8, voorstel): de kaders die de breedte van een deurtje of lade begrenzen: de opening ten minste 20 (OP3,
 * openingSmal), de lade ten minste 30 (LC6), de halve maan in het front (GP3, straal) en de cel voor een deurtje in een
 * schot (DH4, deurSchotCel).
 */
const KADER_BREEDTE: ReadonlySet<Kadercode> = new Set<Kadercode>(["openingSmal", "lade", "straal", "deurSchotCel"]);
/**
 * V408 (V405 aangevuld): de kaders die de maat van een vrij vak met een dek (niet vast), een inzet, een plateau of een
 * vrij gat begrenzen: KP9 (klep, ten minste 30), SPI1 (spiegelRand), IZ13 en IZ8 (inzetPlateau, inzetRand), OP3 bij een
 * plateau (plateauGat) en bij een vrij gat (gatRand, ook V398). Alleen kaders die wegvallen als het vak groter wordt (de
 * zoektocht van `kaderVloer`); niet inzetVel of inzetHoog (een groter vak kan die juist breken) en niet de kaders die
 * niet van de maat afhangen (gatPlaats, gatKlein, plateauCel, ...): die meldt het kader zoals zonder voorwerp.
 */
const KADER_INHOUD: ReadonlySet<Kadercode> = new Set<Kadercode>([...KADER_BREEDTE, "klep", "spiegelRand", "inzetPlateau", "inzetRand", "plateauGat", "gatRand"]);
/** V405, V408: heeft deze cel inhoud met een kleinste maat volgens zijn kaders? */
const heeftKaderInhoud = (n: Niveau): boolean => !!(deurIn(n) || ladeIn(n) || (n.dek && n.dek.soort !== "vast") || inzetIn(n) || plateauIn(n) || n.gaten?.length);
/** V405: de doos van de proef (groot genoeg voor de buren) en de grootste maat die de zoektocht probeert. */
const PROEF = { doos: 2000, vak: 1000 } as const;
const vloerGeheugen = new Map<string, number>();

/**
 * V405 (herstel C8, voorstel), V408: de ondergrens van een vak met een deurtje of lade (of een dek, inzet, plateau of vrij
 * gat): de kleinste maat (op 0,5) waarbij de inhoud op `pad` geen kader van `KADER_INHOUD` breekt. Die hangt niet af van de ingevoerde Li en Wi (de
 * greep op een wand kan zo altijd terug naar een maat die goed was, V375). `as` "a": de maat van het vak langs de rij
 * (de andere vakken van de rij nemen de rest); "b": de maat van de rij (de andere rijen nemen de rest). Staat het vak
 * alleen in zijn rij (of de rij alleen in de ruimte), dan kan die maat niet krimpen: vmin. Breekt de inhoud een kader
 * dat niet van die maat afhangt: vmin (het kader meldt het, zoals zonder voorwerp).
 */
function kaderVloer(c: Ctx, ruimtePad: string, rij: number, vak: number, pad: string, as: "a" | "b", huidig: number): number {
  const sleutel = `${c.sleutel}|${ruimtePad}|${rij}.${vak}|${pad}|${as}`;
  const al = vloerGeheugen.get(sleutel);
  if (al !== undefined) return al;
  const m0 = c.basis.modulair!;
  const proef = (x: number): boolean => {
    const m = wijzigRuimte(m0, ruimtePad, (r) => ({
      ...r,
      vakindeling: {
        ...r.vakindeling,
        rijen: r.vakindeling.rijen.map((rj, ri) => {
          if (as === "b") return ri === rij ? { ...rj, vastMm: x } : zonderVast(rj);
          return ri !== rij ? rj : { ...rj, vakken: rj.vakken.map((v, vk) => (vk === vak ? { ...v, vastMm: x } : zonderVast(v))) };
        }),
      },
    }));
    const groot = { waarde: PROEF.doos, bron: "gebruiker" as const, status: "vastgezet" as const };
    const o: Ontwerp = { ...c.basis, parameters: { ...c.basis.parameters, Li: groot, Wi: groot }, modulair: m };
    return !kaderFouten(o, doosMatenVan(o)).some((f) => f.pad === pad && KADER_INHOUD.has(f.code));
  };
  const op = (x: number) => Math.ceil(x * 2 - EPS) / 2;
  const uit = ((): number => {
    const r = ruimteOp(m0, ruimtePad);
    if (!r || (as === "a" ? r.vakindeling.rijen[rij]!.vakken.length < 2 : r.vakindeling.rijen.length < 2)) return c.vmin;
    let lo = op(c.vmin);
    if (proef(lo)) return lo;
    let hi = op(Math.max(huidig, lo + 0.5));
    if (!proef(hi)) {
      hi = PROEF.vak;
      if (!proef(hi)) return c.vmin;
    }
    // de kaders groeien niet als het vak breder wordt: zoek de kleinste goede maat tussen lo (fout) en hi (goed)
    while (hi - lo > 0.5 + EPS) {
      const mid = op((lo + hi) / 2);
      if (mid >= hi) break;
      if (proef(mid)) hi = mid;
      else lo = mid;
    }
    return hi;
  })();
  if (vloerGeheugen.size > 500) vloerGeheugen.clear();
  vloerGeheugen.set(sleutel, uit);
  return uit;
}

const zonderVast = <T extends { vastMm?: number }>(x: T): T => {
  if (x.vastMm === undefined) return x;
  const { vastMm: _v, ...rest } = x;
  void _v;
  return rest as T;
};


interface RuimteUitkomst {
  ruimte: Ruimte;
  /** VM2: de netto maat die de ruimte vraagt (lengte, breedte); ontbreekt = geen vraag. */
  netto?: { lengte: number; breedte: number };
  /**
   * V405: de kleinste netto maat van de ruimte zonder de voorwerpen: de binnenvakken ten minste vmin (of hun eigen
   * vastMm, of wat hun inhoud vraagt), met de schotten. Voor de keten van een vrij vak met een losse bak of eigen ruimte.
   */
  min: { lengte: number; breedte: number };
  /** V405: de ondergrens van de vrije vakken (per rij, per vak; langs A) en de vrije rijen (langs B) met inhoud. */
  vloer: { vakken: (number | undefined)[][]; rijen: (number | undefined)[] };
  /** VM1, V388: de hoogte van de cellen in het bovenste niveau die een voorwerp (of een bak) vragen. */
  boven: { rij: number; vak: number; niveau: number; h: number }[];
  vragen: VakVraag[];
  meldingen: TemplateMelding[];
  /** V388: een vraag in een lager niveau: alleen toetsen (voorwerpNiveau). */
  laag: { pad: string; h: number; vak: number; niveau: number }[];
}

/**
 * VM1–VM4: de vraag van één ruimte (met de bakken en de eigen ruimtes erin, van binnen naar buiten), en de ruimte met de
 * afgeleide `vastMm`. `r0`: de ruimte uit het ontwerp; `rm`: haar maten zoals het ontwerp ze nu geeft.
 */
function ruimteVraag(r0: Ruimte, rm: RuimteMaten, c: Ctx): RuimteUitkomst {
  const vi = r0.vakindeling;
  const vragen: VakVraag[] = [];
  const meldingen: TemplateMelding[] = [];
  const laag: RuimteUitkomst["laag"] = [];
  const boven: RuimteUitkomst["boven"] = [];
  // VM1, V374: de methode kruis: de vakken van een rij liggen niet los van de andere rijen; de keuze doet niets
  const kruis = vi.methode === "kruis";
  const los = (r0.losseWanden ?? []).filter((i) => i >= 0 && i < vi.rijen.length - 1);
  const lengte = vi.richting === "lengte";
  const inhoud = { ...r0.inhoud };
  let inhoudAnders = false;
  // per vak de grootste vraag (a, b)
  const perVak = new Map<string, { a: number; b: number; voorwerp?: number }>();
  // V405: wat de inhoud van een vak ten minste vraagt (a, b), los van een voorwerp
  const inhoudMin = new Map<string, { a: number; b: number }>();
  const minVan = (rij: number, vak: number, a: number, b: number) => {
    const oud = inhoudMin.get(`${rij}.${vak}`);
    inhoudMin.set(`${rij}.${vak}`, { a: r6(Math.max(oud?.a ?? 0, a)), b: r6(Math.max(oud?.b ?? 0, b)) });
  };
  // V374, V404 (g): één melding per cel en code
  const gemeld = new Set<string>();
  const meld = (code: "voorwerpKruis" | "voorwerpLosseWand", v: (typeof rm.vakken)[number]) => {
    const pad = v.niveaus[0]!.pad;
    if (gemeld.has(`${code}:${pad}`)) return;
    gemeld.add(`${code}:${pad}`);
    meldingen.push({ code, waarden: { vak: nummer(vi, v.rij, v.vak), pad } });
  };
  for (const v of rm.vakken) {
    const vak = vi.rijen[v.rij]!.vakken[v.vak]!;
    const niveaus0 = niveausVan(r0, v.rij, v.vak);
    // de rand van de cel ten opzichte van het vak (steunen, geleiders, richels): langs A en langs B
    const rand = (cel: { lengte: number; breedte: number }) => (lengte ? { a: v.b - cel.lengte, b: v.h - cel.breedte } : { a: v.h - cel.breedte, b: v.b - cel.lengte });
    const zet = (k: number, cel: { lengte: number; breedte: number }, a: number, b: number, h: number | undefined, bron: VakVraag["bron"]) => {
      const off = rand(cel);
      const vraag: VakVraag = { ruimte: rm.pad, rij: v.rij, vak: v.vak, niveau: k, a: r6(a + off.a), b: r6(b + off.b), ...(h !== undefined ? { h: r6(h) } : {}), bron };
      vragen.push(vraag);
      const oud = perVak.get(`${v.rij}.${v.vak}`);
      perVak.set(`${v.rij}.${v.vak}`, { a: Math.max(oud?.a ?? 0, vraag.a), b: Math.max(oud?.b ?? 0, vraag.b), ...(bron === "voorwerp" ? { voorwerp: vraag.b } : oud?.voorwerp !== undefined ? { voorwerp: oud.voorwerp } : {}) });
      if (h === undefined) return;
      // V388: alleen het bovenste niveau laat de hoogte groeien; lager: toetsen
      if (k === v.niveaus.length - 1) boven.push({ rij: v.rij, vak: v.vak, niveau: k, h });
      else laag.push({ pad: v.niveaus[k]!.pad, h, vak: nummer(vi, v.rij, v.vak), niveau: k + 1 });
    };
    // VM4: de keten van binnen naar buiten: een losse bak of een eigen ruimte in een cel van dit vak
    v.niveaus.forEach((n, k) => {
      const n0 = niveaus0[k]!;
      // V405 (herstel C8, voorstel), V408: een deurtje of een lade, een dek (niet vast; bijv. een klep 30, KP9), een
      // inzet, een plateau of een vrij gat: ten minste de kleinste maat volgens zijn kaders (niet de maat bij de
      // ingevoerde Li en Wi: die groeit mee met de doos)
      if (heeftKaderInhoud(n0)) minVan(v.rij, v.vak, kaderVloer(c, rm.pad, v.rij, v.vak, n.pad, "a", lengte ? v.b : v.h), kaderVloer(c, rm.pad, v.rij, v.vak, n.pad, "b", lengte ? v.h : v.b));
      const bak0 = bakIn(n0);
      const binnen0 = n0.ruimte ?? bak0?.ruimte;
      const binnenMaten = n.eigen?.ruimte ?? n.bak?.ruimte;
      if (!binnen0 || !binnenMaten) return;
      const r = ruimteVraag(binnen0, binnenMaten, c);
      meldingen.push(...r.meldingen);
      const celEigen = { lengte: n.netto.lengte, breedte: n.netto.breedte };
      const celBak = n.bakRuimte ?? celEigen;
      // MR27, MD13: de eigen ruimte is de netto cel. VM4, MR16, MR4 en MR5 omgekeerd: de bak = de ruimte + 2p, naar
      // boven op 0,5; de cel = de bak + 2t + 2p + 2 × MS1 (een schuifbak langs zijn schuifas: 2 × de bak, MR19)
      const bron = bak0;
      const tb = bron?.dikte ?? c.t;
      const s = bron ? spelingVan(bron, c.pas) : 0;
      const wand = 2 * tb + 2 * c.p;
      const as = n.bak?.maten.schuifAs;
      const cel = n.eigen ? celEigen : celBak;
      const keten = (netto: { lengte: number; breedte: number }) => {
        if (n.eigen) {
          const [a, b] = lengte ? [netto.lengte, netto.breedte] : [netto.breedte, netto.lengte];
          return { a, b, bak: netto };
        }
        const bakL = rondKarton(netto.lengte + 2 * c.p, "om");
        const bakW = rondKarton(netto.breedte + 2 * c.p, "om");
        const celL = as === "lengte" ? 2 * (bakL + wand) : bakL + wand + 2 * s;
        const celW = as === "breedte" ? 2 * (bakW + wand) : bakW + wand + 2 * s;
        const [a, b] = lengte ? [celL, celW] : [celW, celL];
        return { a, b, bak: { lengte: bakL - 2 * c.p, breedte: bakW - 2 * c.p } };
      };
      // V405: een vrij vak met een losse bak of eigen ruimte vraagt ten minste de keten van VM4 met vmin per binnenvak
      const kleinst = keten(r.min);
      const off = rand(cel);
      minVan(v.rij, v.vak, kleinst.a + off.a, kleinst.b + off.b);
      if (!r.netto) return;
      // V374, V404 (g): de methode kruis of een losse wand naast het buitenste vak: een melding, de keuze doet niets (ook
      // niet in de bak of de eigen ruimte)
      if (kruis || los.includes(v.rij) || los.includes(v.rij - 1)) {
        meld(kruis ? "voorwerpKruis" : "voorwerpLosseWand", v);
        return;
      }
      vragen.push(...r.vragen);
      laag.push(...r.laag);
      const kt = keten(r.netto);
      // V405: de vrije vakken met inhoud in de bak of de eigen ruimte houden hun ondergrens
      const binnen = metVloer(r, kt.bak, c);
      if (binnen !== binnen0) {
        inhoudAnders = true;
        inhoud[`${v.rij}.${v.vak}`] = niveaus0.map((x, j) => (j !== k ? x : n0.ruimte ? { ...x, ruimte: binnen } : { ...x, module: { ...bak0!, ruimte: binnen } }));
      }
      // de hoogte: de eigen ruimte de hoogte van de cel; de bak + t + p + MS3
      if (n.eigen) {
        const h = r.boven.length ? hoogteVraag(binnen, binnenMaten, r.netto, r.boven, c, "exact") : undefined;
        zet(k, cel, kt.a, kt.b, h, "eigen");
        return;
      }
      const bakHi = r.boven.length ? hoogteVraag(binnen, binnenMaten, kt.bak, r.boven, c, "bak") : undefined;
      const h = bakHi !== undefined ? bakHi + tb + c.p + c.pas.bovenrand : undefined;
      zet(k, cel, kt.a, kt.b, h, "bak");
    });
    if (!werkt(vak)) continue;
    // V374: een melding, de keuze doet niets
    if (kruis) {
      meld("voorwerpKruis", v);
      continue;
    }
    if (vi.methode === "doorlopend" && (los.includes(v.rij) || los.includes(v.rij - 1))) {
      meld("voorwerpLosseWand", v);
      continue;
    }
    // VM1: het voorwerp + 2 × 1,0 + de marge van de inhoud, naar boven op 0,5; de hoogte ten minste het voorwerp + 3 (IZ7)
    const k = voorwerpNiveau(niveaus0);
    const n0 = niveaus0[k]!;
    const n = v.niveaus[k]!;
    const w = vak.voorwerp!;
    const inzet = inzetIn(n0);
    const plateau = plateauIn(n0);
    // VM1: de marge: leeg 0; een inzet 2 × 0,5 (IZ3) + 2 × 6 (IZ8); een plateau 2p (het gat, BE3) + 2 × 8 (OP3) + 2p
    // + 2 × 1,0 (BE1); bij een plateau is de speling rond het voorwerp die van het plateau (BE3, V373)
    const speling = plateau ? plateauSpeling(plateau) : VOORWERP_MAAT.speling;
    const marge = inzet ? 2 * (inzet.speling?.waarde ?? VOORWERP_MAAT.inzetSpeling) + 2 * VOORWERP_MAAT.inzetMarge : plateau ? 2 * c.p + 2 * VOORWERP_MAAT.rand + 2 * c.p + 2 * VOORWERP_MAAT.spleet : 0;
    const a = rondKarton(w.l + 2 * speling + marge, "om");
    const b = rondKarton(w.b + 2 * speling + marge, "om");
    // VM1, BE3: met een plateau met bed + t + 2p (de onderste laag op de vloer); door: het voorwerp staat op de vloer
    const h = w.h + VOORWERP_MAAT.vrij + (plateau?.type === "bed" ? c.t + 2 * c.p : 0);
    // de cel van de inhoud: een inzet staat onder richels tussen de richels (IZ12)
    const cel = inzet ? (n.bakRuimte ?? n.netto) : n.netto;
    zet(k, { lengte: cel.lengte, breedte: cel.breedte }, a, b, h, "voorwerp");
  }
  // VM3: twee voorwerpen in één rij die haaks op de rij een andere maat vragen: de rij neemt de grootste en meldt het
  vi.rijen.forEach((rij, ri) => {
    const bs = rij.vakken.flatMap((_, vk) => {
      const x = perVak.get(`${ri}.${vk}`)?.voorwerp;
      return x === undefined ? [] : [x];
    });
    if (bs.length > 1 && Math.max(...bs) - Math.min(...bs) > EPS) meldingen.push({ code: "voorwerpRij", waarden: { rij: ri + 1, pad: rm.pad } });
  });
  // V405: wat een vak zonder voorwerp ten minste vraagt: een eigen vastMm, anders vmin of wat zijn inhoud vraagt
  const vrijA = (ri: number, vk: number) => {
    const vak = vi.rijen[ri]!.vakken[vk]!;
    return vak.vastMm ?? Math.max(c.vmin, inhoudMin.get(`${ri}.${vk}`)?.a ?? 0);
  };
  // V405: de inhoud van de vakken van een rij zonder voorwerp, haaks op de rij
  const inhoudB = (ri: number, alle: boolean) =>
    vi.rijen[ri]!.vakken.reduce<number | undefined>((m, _, vk) => {
      const x = inhoudMin.get(`${ri}.${vk}`);
      return x === undefined || (!alle && perVak.has(`${ri}.${vk}`)) ? m : Math.max(m ?? 0, x.b);
    }, undefined);
  const somA = (vraag: (ri: number, vk: number) => number) => Math.max(...vi.rijen.map((rij, ri) => rij.vakken.reduce((s, _, vk) => s + vraag(ri, vk), 0) + (rij.vakken.length - 1) * c.ts));
  const somB = (vraag: (ri: number) => number) => vi.rijen.reduce((s, _, ri) => s + vraag(ri), 0) + (vi.rijen.length - 1) * c.ts;
  const alsRechthoek = (A: number, B: number) => (lengte ? { lengte: r6(A), breedte: r6(B) } : { lengte: r6(B), breedte: r6(A) });
  // V405: de kleinste maat zonder de voorwerpen (de keten van een vrij vak met deze ruimte erin)
  const min = alsRechthoek(
    somA(vrijA),
    somB((ri) => vi.rijen[ri]!.vastMm ?? Math.max(c.vmin, inhoudB(ri, true) ?? 0)),
  );
  // V405: de ondergrens van de vrije vakken en rijen (geen voorwerp, geen eigen vastMm): vmin of wat hun inhoud vraagt.
  // Ook een leeg vrij vak: naar aandeel (V3) zou het onder vmin kunnen komen als de doos precies tot de vraag groeit
  // (herstel C8: de Ladedoos, het voorwerp in vak 1 van de eigen ruimte: vak 2 kreeg 13,4)
  const vloer: RuimteUitkomst["vloer"] = {
    vakken: vi.rijen.map((rij, ri) => rij.vakken.map((vak, vk) => (perVak.has(`${ri}.${vk}`) || vak.vastMm !== undefined ? undefined : vrijA(ri, vk)))),
    rijen: vi.rijen.map((rij, ri) => (rij.vastMm !== undefined || rij.vakken.some((_, vk) => perVak.has(`${ri}.${vk}`)) ? undefined : Math.max(c.vmin, inhoudB(ri, true) ?? 0))),
  };
  if (perVak.size === 0) return { ruimte: inhoudAnders ? { ...r0, inhoud } : r0, min, vloer, boven, vragen, meldingen, laag };
  // VM2, V375, V389: het voorwerp schrijft vastMm van zijn vak en zijn rij (de grootste haaks op de rij; V405: ook de
  // inhoud van de andere vakken van die rij); de rest verdelen de vrije vakken (V3). Is er in een rij geen vrij vak (of
  // geen vrije rij), dan neemt het laatste vak (de laatste rij) met een vraag de rest: die is ten minste zijn vraag, want
  // de doos groeit tot de som (V404 a).
  const rijVraag = (ri: number): number | undefined => {
    const bs = vi.rijen[ri]!.vakken.flatMap((_, vk) => (perVak.has(`${ri}.${vk}`) ? [perVak.get(`${ri}.${vk}`)!.b] : []));
    if (!bs.length) return undefined;
    const b = inhoudB(ri, false);
    return Math.max(...bs, ...(b === undefined ? [] : [b]));
  };
  const rijen = vi.rijen.map((rij, ri) => {
    const vakken = rij.vakken.map((vak, vk): Vak => {
      const x = perVak.get(`${ri}.${vk}`);
      return x ? { ...vak, vastMm: x.a } : vak;
    });
    const met = rij.vakken.map((_, vk) => perVak.has(`${ri}.${vk}`));
    if (!rij.vakken.some((vak, vk) => !met[vk] && vak.vastMm === undefined)) {
      const laatste = met.lastIndexOf(true);
      if (laatste >= 0) {
        const { vastMm: _v, ...rest } = vakken[laatste]!;
        void _v;
        vakken[laatste] = rest;
      }
    }
    const rv = rijVraag(ri);
    return { ...rij, ...(rv !== undefined ? { vastMm: rv } : {}), vakken };
  });
  const rijMet = vi.rijen.map((_, ri) => vi.rijen[ri]!.vakken.some((__, vk) => perVak.has(`${ri}.${vk}`)));
  if (!vi.rijen.some((rij, ri) => !rijMet[ri] && rij.vastMm === undefined)) {
    const laatste = rijMet.lastIndexOf(true);
    if (laatste >= 0) {
      const { vastMm: _v, ...rest } = rijen[laatste]!;
      void _v;
      rijen[laatste] = rest;
    }
  }
  // VM2, MA8 (b), V405: de netto maat die de vakken vragen: de vraag, een eigen vastMm, anders vmin of de inhoud
  const netto = alsRechthoek(
    somA((ri, vk) => perVak.get(`${ri}.${vk}`)?.a ?? vrijA(ri, vk)),
    somB((ri) => rijVraag(ri) ?? vi.rijen[ri]!.vastMm ?? Math.max(c.vmin, inhoudB(ri, true) ?? 0)),
  );
  return { ruimte: { ...r0, ...(inhoudAnders ? { inhoud } : {}), vakindeling: { ...vi, rijen } }, netto, min, vloer, boven, vragen, meldingen, laag };
}

/**
 * V405: verdeelt de rest (V3) zo dat elk vrij vak (en elke vrije rij) met inhoud ten minste zijn ondergrens krijgt: wie
 * naar aandeel minder zou krijgen, krijgt de ondergrens als vastMm. Een vrij deel blijft altijd de rest nemen.
 * `totaal`: de netto maat langs de as (de definitieve maat van de ruimte, of een ondergrens daarvan).
 */
function vloerDelen<T extends { aandeel: number; vastMm?: number }>(totaal: number, delen: T[], vloer: (number | undefined)[], ts: number): T[] {
  if (!vloer.some((x) => x !== undefined)) return delen;
  let rest = totaal - (delen.length - 1) * ts - delen.reduce((s, d) => s + (d.vastMm ?? 0), 0);
  const open = new Set(delen.flatMap((d, i) => (d.vastMm === undefined ? [i] : [])));
  const vast: number[] = [];
  for (let ronde = 0; ronde < delen.length; ronde++) {
    const som = [...open].reduce((s, i) => s + delen[i]!.aandeel, 0);
    const te = [...open].filter((i) => vloer[i] !== undefined && (rest * delen[i]!.aandeel) / som < vloer[i]! - EPS);
    if (!te.length) break;
    for (const i of te) {
      open.delete(i);
      vast.push(i);
      rest -= vloer[i]!;
    }
  }
  // de laatste die vast zou komen, neemt de rest als er geen vrij deel over is (de som is ten minste de ondergrenzen)
  if (open.size === 0 && vast.length) vast.pop();
  if (!vast.length) return delen;
  return delen.map((d, i) => (vast.includes(i) ? { ...d, vastMm: vloer[i]! } : d));
}

/** V405: de ruimte met de ondergrens van haar vrije vakken en rijen met inhoud, bij de netto maat `netto`. */
function metVloer(u: Pick<RuimteUitkomst, "ruimte" | "vloer">, netto: { lengte: number; breedte: number }, c: Ctx): Ruimte {
  const vi = u.ruimte.vakindeling;
  const A = vi.richting === "lengte" ? netto.lengte : netto.breedte;
  const B = vi.richting === "lengte" ? netto.breedte : netto.lengte;
  const rijen0 = vloerDelen(B, vi.rijen, u.vloer.rijen, c.ts);
  const rijen = rijen0.map((rij, ri) => {
    const vakken = vloerDelen(A, rij.vakken, u.vloer.vakken[ri] ?? [], c.ts);
    return vakken === rij.vakken ? rij : { ...rij, vakken };
  });
  return rijen0 === vi.rijen && rijen.every((r, i) => r === rijen0[i]) ? u.ruimte : { ...u.ruimte, vakindeling: { ...vi, rijen } };
}

/**
 * VM1, VM2, V388: de kleinste hoogte van een ruimte waarbij elke cel van het bovenste niveau met een vraag hoog genoeg is
 * (onder een dek tot zijn onderkant: DK5, DK8; de niveaus eronder volgen MR18). Van onder naar boven: begin bij de
 * grootste vraag en groei met het tekort. "bak" en "doos": de buitenmaat Hi (Hr = Hi − p, op 0,5); "exact": de netto
 * hoogte van een eigen ruimte (Hr).
 */
function hoogteVraag(ruimte: Ruimte, rm: RuimteMaten, netto: { lengte: number; breedte: number }, boven: RuimteUitkomst["boven"], c: Ctx, soort: "bak" | "doos" | "exact", dicht = true, acryl = 0): number {
  const max = Math.max(...boven.map((x) => x.h));
  const calc: Ruimte = { ...rm.bron, vakindeling: ruimte.vakindeling };
  let x = soort === "exact" ? max : rondKarton(max + c.p, "om");
  for (let i = 0; i < 40; i++) {
    const Hr = soort === "exact" ? x : x - c.p;
    // LK1 (0.9.5): de doos kent lades boven elkaar (B9)
    const { vakken } = ruimteCellen(calc, netto, Hr, c.t, c.p, dicht, acryl, soort === "doos");
    let tekort = 0;
    for (const b of boven) {
      const v = vakken.find((y) => y.rij === b.rij && y.vak === b.vak);
      const n = v?.niveaus[b.niveau];
      if (n) tekort = Math.max(tekort, b.h - celHoogte(n));
    }
    if (tekort <= EPS) break;
    x = soort === "exact" ? x + tekort : rondKarton(x + tekort, "om");
  }
  return r6(x);
}

const cache = new WeakMap<Ontwerp, Uitkomst>();

/** VM1–VM4: de hele afleiding van een ontwerp (een keer per ontwerp-object). */
function uitkomst(o: Ontwerp): Uitkomst {
  const al = cache.get(o);
  if (al) return al;
  const m = o.modulair ?? STANDAARD_MODULAIR;
  // 27.31, TO1 (0.9.6): een bak van de toren volgt uit Ab, Db en hb en groeit niet met een voorwerp mee (de maat van
  // het voorwerp vraagt Li, Wi en Hi, die de toren niet heeft): de toren blijft zoals de invoer hem geeft
  // LO1 (0.9.6): ook de ladetoren niet: Li, Wi en Hi gelden voor beide rompen, en de maat van het voorwerp kent één ruimte
  if (!o.modulair || !heeftVoorwerpMaat(m) || BASIS[m.basis].invoer !== "doos" || BASIS[m.basis].rompen !== "een") {
    const u: Uitkomst = { ontwerp: o, vragen: [], meldingen: [], doos: {} };
    cache.set(o, u);
    return u;
  }
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const p = P;
  // V405: het ontwerp zonder de keuze (de proeven van kaderVloer bouwen zo geen voorwerpmaat; geen kringloop)
  const mBasis = JSON.parse(JSON.stringify(m), (k, w: unknown) => (k === "voorwerpMaat" ? undefined : w)) as Modulair;
  const basis: Ontwerp = { ...o, modulair: mBasis };
  const sleutel = JSON.stringify([mBasis, waarde(o, "Hi"), o.instellingen]);
  const c: Ctx = { t, p, ts: schotDikte(t, p), vmin: o.instellingen.vmin ?? standaardInstellingen.vmin, pas: pasregels(o), basis, sleutel };
  const rm = doosMatenVan(o);
  const r = ruimteVraag(m.ruimte, rm, c);
  const [Li, Wi, Hi] = [waarde(o, "Li"), waarde(o, "Wi"), waarde(o, "Hi")];
  // VM2, V375: Li, Wi, Hi = de grootste van de invoer en de vraag (de netto maat + 2p, naar boven op 0,5); MR1
  const doos: Uitkomst["doos"] = r.netto ? { Li: rondKarton(r.netto.lengte + 2 * p, "om"), Wi: rondKarton(r.netto.breedte + 2 * p, "om") } : {};
  const Li2 = Math.max(Li, doos.Li ?? 0);
  const Wi2 = Math.max(Wi, doos.Wi ?? 0);
  // V405: de vrije vakken en rijen met inhoud houden hun ondergrens in de doos zoals zij gebouwd wordt
  const ruimte = r.netto ? metVloer(r, { lengte: Li2 - 2 * p, breedte: Wi2 - 2 * p }, c) : r.ruimte;
  // V388: alleen het bovenste niveau van een vak van de doos laat Hi groeien (KP8, SPI3: met het deksel erboven)
  if (r.boven.length) doos.Hi = hoogteVraag(ruimte, rm, { lengte: Li2 - 2 * p, breedte: Wi2 - 2 * p }, r.boven, c, "doos", ietsBoven(m), basisSpiegelDikte(m));
  const Hi2 = Math.max(Hi, doos.Hi ?? 0);
  const par = (naam: "Li" | "Wi" | "Hi", w: number, oud: number) => (w === oud ? {} : { [naam]: { ...(o.parameters[naam] ?? { bron: "gebruiker" as const, status: "vastgezet" as const }), waarde: w } });
  const veranderd = ruimte !== m.ruimte || Li2 !== Li || Wi2 !== Wi || Hi2 !== Hi;
  const ontwerp: Ontwerp = veranderd ? { ...o, parameters: { ...o.parameters, ...par("Li", Li2, Li), ...par("Wi", Wi2, Wi), ...par("Hi", Hi2, Hi) }, modulair: { ...m, ruimte } } : o;
  // V388: een voorwerp in een lager niveau dat niet past: voorwerpNiveau (gemeten in de doos zoals zij gebouwd wordt)
  const meldingen = [...r.meldingen];
  if (r.laag.length) {
    const cellen = new Map(alleRuimteMaten(doosMatenVan(ontwerp)).flatMap((x) => x.vakken.flatMap((v) => v.niveaus.map((n) => [n.pad, n] as const))));
    for (const l of r.laag) {
      const n = cellen.get(l.pad);
      if (n && celHoogte(n) < l.h - EPS) meldingen.push({ code: "voorwerpNiveau", waarden: { vak: l.vak, niveau: l.niveau, pad: l.pad } });
    }
  }
  const u: Uitkomst = { ontwerp, vragen: r.vragen, meldingen, doos };
  cache.set(o, u);
  // een tweede keer geeft hetzelfde (afgeleid, niet opgestapeld)
  if (ontwerp !== o) cache.set(ontwerp, { ...u, ontwerp });
  return u;
}

/**
 * VM2, V375, V389: het ontwerp zoals het gebouwd wordt: de vakken met een voorwerp met hun afgeleide `vastMm` (en die
 * van hun rij), Li, Wi en Hi de grootste van de invoer en de vraag. Zonder voorwerp met de keuze aan: hetzelfde object.
 */
export const metVoorwerpMaat = (o: Ontwerp): Ontwerp => uitkomst(o).ontwerp;

/** VM1–VM4: de vraag van elk vak met een voorwerp (en van elk vak met een bak of eigen ruimte met een voorwerp erin). */
export const voorwerpVragen = (o: Ontwerp): VakVraag[] => uitkomst(o).vragen;

/** VM3, V374, V388: de meldingen (geen weigering, AR10): voorwerpRij, voorwerpKruis, voorwerpLosseWand, voorwerpNiveau. */
export const voorwerpMeldingen = (o: Ontwerp): TemplateMelding[] => uitkomst(o).meldingen;

/** VM2, V375: de maat die de vakken van de doos vragen (Li, Wi, Hi, op 0,5); ontbreekt = geen vraag. */
export const doosVraag = (o: Ontwerp): Uitkomst["doos"] => uitkomst(o).doos;
