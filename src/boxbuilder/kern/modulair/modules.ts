// H27 (27.3, 27.4, 27.9), bouwplan 0.8.5 MK5–MK8 (G6: één motor): de modules in de cellen van een modulaire doos:
// steunen (MR2, MR12, MR13), losse bakken (MR4, MR5), bak in bak (MR16), schuifbak (MR19) en lussen (MR20). Zij leveren
// wat de basisdoos ook levert: kartondelen, blokken, bekledingsvlakken, segmenten, band, en de gegevens voor het
// bouwplan (MR21, MR23, MR24). De maten komen uit cellen.ts; hier staat geen formule dubbel. Geen DOM.
import { bakBinnen, bakBuiten, binnen, buiten, ladeVlakken, vlak, type Bekledingsvlak } from "../bekleding/vlakken";
import type { Bouwplan, OnderdeelDef, SamenDef } from "../bouwplan";
import { plaat, type Plaat } from "../bouwstenen/karton";
import { bouwSchotten, schotDikte, schotHoogte } from "../bouwstenen/schotten";
import { LUSJE } from "../bouwstenen/lade";
import { vakMaten } from "../bouwstenen/vakindeling";
import { EEN_VAK } from "../templates/lades";
import { blokTussen, verschuif, type Blok3D, type Ladebeweging, type Vec3 } from "../ruimte";
import { bakBlokken, schotBlokken } from "../templates/gemeen";
import type { Linnendeel, SegmentResultaat, TemplateMelding, TemplateResultaat } from "../templates/type";
import type { CelMaten, LadeInCel, RuimteMaten } from "./cellen";
import type { Kant } from "./boom";
import { nummer } from "./kaders";
import type { LosseBakMaten } from "./losse-bak";
import type { Hulpmiddel } from "../templates/type";
import { CODE_RICHEL, CODE_STEUN, type Steun, type Zijde } from "./steun";
import { DEK_PAS } from "./pasregels";
import { rondKarton } from "../afronden";

/** De groep van de blokken van een losse bak en van een steun (kleur, keuze in 3D). */
export const GROEP_LOSSE_BAK = "losseBak";
export const GROEP_STEUN = "steun";
/** DK1 (bouwplan 0.8.6): de groep van een dek (tussenbodem, dichte bovenkant). */
export const GROEP_DEK = "dek";
/** MR20: de groep van de lussen van een losse bak (band). */
export const GROEP_LUS = "bandlus";
/** LC8 (bouwplan 0.8.6): de groep van de blokken van een lade in een cel (zoals de lade van H11.5). */
export const GROEP_LADE = "lade";

/** H27, MR20: een lus: 25 vrij boven de rand, de uiteinden 15 op de wand (zoals het lusje van een lade, LT1, LT5). */
export const LUS = { breedte: LUSJE.breedte, vrij: LUSJE.vrij, lijm: LUSJE.lijm, lengte: 2 * LUSJE.vrij + 2 * LUSJE.lijm } as const;

/** H27, MR23 (bouwplan MK5, L4): een steun in de samenvoeging "steunen plaatsen": de wand en de richting staan erbij. */
export interface SteunPlaats {
  blok: string;
  zijde: Zijde;
  /** De richting waarin de steun op zijn plaats komt (naar de wand toe). */
  richting: Vec3;
  /** Het niveau (vanaf 0) dat op deze steun rust. */
  niveau: number;
  /** MR2: de hoogte van het karton. */
  hoogte: number;
  lengte: number;
  /** ME1, ME3: de cel (pad) waarvan deze steun de hoogte draagt: het niveau eronder. Slepen schrijft daar. */
  eigenaar: string;
  /** DR2, DR4 (bouwplan 0.8.6): een richel; `mal` = de hoogte van de mal (de onderkant van de richel boven de vloerplaat). */
  richel?: true;
  mal?: number;
}

/** H27, MR24: een losse bak in de samenvoeging "bak passen". */
export interface BakPlaats {
  /** De blokken van dit exemplaar (alleen de bak zelf). */
  blokken: string[];
  /** MA6: het pad van de cel waarin dit exemplaar staat. */
  pad: string;
  /** Het karton van de bak in de ruimte (dichte stand). */
  min: Vec3;
  max: Vec3;
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau (vanaf 1). */
  vak: number;
  niveau: number;
  /** De ruimte van de gastheer heeft één vak (geen schotten): de teksten noemen dan de gastheer, niet "vak 1". */
  enigVak: boolean;
  /** MS1, MS2: de speling per zijde na het afronden (0 in de schuifrichting). */
  speling: { lengte: number; breedte: number; boven: number };
  /** De bak rust op steunen (niveau 2 of hoger); anders op de bodem. */
  opSteunen: boolean;
  /** DR6, DR7 (bouwplan 0.8.6): de bak rust (ook) op dragende schotten: "met" de steunen, of "alleen" (zijden "geen"). */
  opSchotten?: "met" | "alleen";
  /** MR19: een schuifbak, met zijn as en zijn schuifweg. */
  schuif?: { as: "lengte" | "breedte"; weg: number };
}

export interface BakSoort {
  /** Het onderdeel: "losseBak", "losseBak2", "schuifbak" … */
  id: string;
  /** Het onderdeel waarin deze bakken staan ("bak" = de basisdoos). */
  gastheer: string;
  schuif: boolean;
  lussen: boolean;
  /** De codes van bodem, lange wand en korte wand in de stuklijst. */
  codes: { A: string; B: string; C: string };
  maten: LosseBakMaten;
  exemplaren: BakPlaats[];
}

export interface SteunSoort {
  /** Het onderdeel: "steunen.bak.1" (gastheer, nummer van het vak); richels (DR11): "richels.bak.1". */
  id: string;
  /** DR11: de richels van één cel: één onderdeel van de soort steun. */
  richel?: true;
  gastheer: string;
  vak: number;
  /** De codes in de stuklijst: één per maat (lengte × hoogte). */
  codes: string[];
  /** Per exemplaar (een gastheer met herhaling) de steunen, de hoge eerst (MR12). */
  exemplaren: SteunPlaats[][];
}

/** De gegevens van de modules voor het bouwplan (MR21, MR23, MR24). */
/** H27, MR1 (bouwplan MU2, MU3, MU5): een cel in de ruimte: haar netto maat als doos, op haar vloer. */
export interface CelPlaats {
  /** MA6 */
  pad: string;
  /** MA8 (a): het aantal bakken om de cel (0 = een cel van de doos). */
  diepte: number;
  /** TS4: het nummer van het vak (vanaf 1); het niveau vanaf 0. */
  vak: number;
  niveau: number;
  min: Vec3;
  max: Vec3;
  /** De cel bevat een losse bak. */
  bak: boolean;
}

/** DK1, DK9, DK10 (bouwplan 0.8.6): een dek: een tussenbodem of een dichte bovenkant, een eigen onderdeel van de soort plaat. */
export interface DekPlaats {
  /** Het onderdeel: "tussenbodem.bak.1.1" (vak 1, op niveau 1) of "dek.bak.2" (de bovenkant van vak 2). */
  id: string;
  gastheer: string;
  /** DK1: een tussenbodem (tussen twee niveaus) of een dek op het bovenste niveau. */
  tussen: boolean;
  /** MA6: de cel waarop het dek ligt. */
  pad: string;
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau van de cel (vanaf 1). */
  vak: number;
  niveau: number;
  blok: string;
  code: string;
  /** DK6: karton. */
  lengte: number;
  breedte: number;
  /** DK10: de blokken van de drager waarop het dek ligt: lijm op hun bovenkant. */
  dragers: string[];
}

/** MR27, DR6 (bouwplan 0.8.6, MD13): een cel met een eigen ruimte: haar schotten zijn een eigen onderdeel (DR11). */
export interface CelRuimte {
  /** MA7: het segment = het pad van de cel. */
  segment: string;
  /** Het onderdeel waarin de cel ligt ("bak" = de basisdoos). */
  gastheer: string;
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau (vanaf 1). */
  vak: number;
  niveau: number;
  /** DR6: de schotten dragen het niveau of het dek erboven; `hs`: hun hoogte (karton). */
  dragend: boolean;
  hs: number;
}

/** H27, LC7, LC8 (bouwplan 0.8.6): een lade in een cel van de doos. */
export interface LadePlaats {
  /** MA6: het pad van de cel; ook het id van haar Ladebeweging en haar segment (LC5). */
  pad: string;
  kant: Kant;
  /** De blokken van de lade zelf (bodem, voor- en achterwand, zijwanden), zonder haar schotten. */
  blokken: string[];
  /** TS4: het nummer van het vak (vanaf 1) en van het niveau (vanaf 1). */
  vak: number;
  niveau: number;
  /** OP2: vol of gedeeltelijk. */
  vol: boolean;
}

/** H27, LC8: gelijke lades zijn één soort: één onderdeel, hun stappen samen (× n). */
export interface LadeSoort {
  /** Het onderdeel: "lade" (één soort) of "lade1", "lade2" … */
  id: string;
  /** De codes van bodem, voor- en achterwand en zijwand in de stuklijst (LB1, LV1, LZ1 …). */
  codes: { B: string; V: string; Z: string };
  maten: LadeInCel;
  exemplaren: LadePlaats[];
  /** GP1: zonder lusje (de greep is een halve maan of een knop). */
  lusje: boolean;
}

/** LC4, OP2 (bouwplan 0.8.6): een wand met een volle opening: de wandplaat wordt een strook boven (en onder). */
export interface WandOpening {
  kant: Kant;
  /** Het pad van de cel met de lade. */
  pad: string;
  /** Karton, vanaf de onderrand van de wand. */
  z0: number;
  z1: number;
  wand: { lengte: number; hoogte: number };
  strookOnder: number;
  strookBoven: number;
}

export interface ModulairPlan {
  bakken: BakSoort[];
  steunen: SteunSoort[];
  /** MR27, DR6 (bouwplan 0.8.6): de cellen met een eigen ruimte. */
  celRuimtes?: CelRuimte[];
  /** DK1–DK10 (bouwplan 0.8.6): de dekken (tussenbodems en dichte bovenkanten). */
  dekken?: DekPlaats[];
  /** LC1–LC9 (bouwplan 0.8.6): de lades in de cellen, per soort. */
  lades?: LadeSoort[];
  /** LC4, OP2 (bouwplan 0.8.6): de wanden van de doos met een volle opening. */
  openingen?: WandOpening[];
  /** Alle cellen van het ontwerp, de doos eerst (ook van een lege basisdoos). */
  cellen: CelPlaats[];
}

export interface ModuleDelen {
  karton: Plaat[];
  blokken: Blok3D[];
  bekleding: Bekledingsvlak[];
  segmenten: Record<string, SegmentResultaat>;
  band: Linnendeel[];
  plan: ModulairPlan;
  /** DR4 (bouwplan 0.8.6): de mallen van de richels, één per richelhoogte (stuklijst, Hulpmiddelen; GV3). */
  hulpmiddelen: Hulpmiddel[];
  /** DR7 (bouwplan 0.8.6): "De bak kan kantelen" (de app weigert niet, AR10). */
  meldingen: TemplateMelding[];
  /** LC7 (bouwplan 0.8.6): de lades in de cellen schuiven langs hun kant. */
  lades: Ladebeweging[];
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const letter = (i: number) => LETTERS[i % 26]! + (i >= 26 ? String(Math.floor(i / 26)) : "");

interface BakExemplaar {
  cel: CelMaten;
  opSchotten?: "met" | "alleen";
  vak: number;
  enigVak: boolean;
  /** De hoek (min) van het karton van de bak in de wereld. */
  hoek: Vec3;
  /** De oorsprong van zijn ruimte: de hoek links achter op de beklede bodem. */
  oorsprong: Vec3;
}
interface BakVerzameld {
  sleutel: string;
  gast: number;
  maten: LosseBakMaten;
  schuif: boolean;
  lussen: boolean;
  exemplaren: BakExemplaar[];
}
interface SteunVerzameld {
  sleutel: string;
  gast: number;
  vak: number;
  exemplaren: { oorsprong: Vec3; x: number; y: number; b: number; h: number; steunen: Steun[]; paden: string[] }[];
}

/**
 * H27: de modules van een modulair ontwerp. `doos` = de maten van de boom (cellen.ts); `oorsprong` = de hoek links
 * achter van de netto ruimte van de basisdoos, op de beklede bodem (x langs de lengte, z langs de breedte, −z = achter).
 */
export function bouwModules(doos: RuimteMaten, oorsprong: Vec3, t: number, p: number): ModuleDelen {
  const ts = schotDikte(t, p);
  const bakken: BakVerzameld[] = [];
  const steunen: SteunVerzameld[] = [];
  const cellen: CelPlaats[] = [];

  // 1. verzamelen: gelijke bakken in dezelfde gastheer zijn één soort (MR21: hun stappen samen, × n)
  const celRuimtes: { cel: CelMaten; vak: number; oorsprong: Vec3; gast: number }[] = [];
  const dekken: { cel: CelMaten; vak: number; oorsprong: Vec3; gast: number; rect: { x: number; y: number; b: number; h: number } }[] = [];
  const ladeCellen: { cel: CelMaten; vak: number; oorsprong: Vec3; netto: RuimteMaten["netto"] }[] = [];
  const loop = (rm: RuimteMaten, o: Vec3, gast: number) => {
    for (const v of rm.vakken) {
      const vakNr = nummer(rm, v.rij, v.vak);
      if (v.steunen.length) {
        const sleutel = `${gast}|${v.rij}.${v.vak}`;
        let s = steunen.find((x) => x.sleutel === sleutel);
        if (!s) steunen.push((s = { sleutel, gast, vak: vakNr, exemplaren: [] }));
        s.exemplaren.push({ oorsprong: o, x: v.x, y: v.y, b: v.b, h: v.h, steunen: v.steunen, paden: v.niveaus.map((n) => n.pad) });
      }
      for (const n of v.niveaus) {
        // MR1: de cel in de ruimte: haar netto maat, op haar vloer
        const min: Vec3 = [o[0] + n.x, o[1] + n.vloer, o[2] + n.y];
        cellen.push({ pad: n.pad, diepte: rm.diepte, vak: vakNr, niveau: n.niveau, min, max: [min[0] + n.netto.lengte, min[1] + n.netto.hoogte, min[2] + n.netto.breedte], bak: !!n.bak });
        // DK1 (bouwplan 0.8.6): een vast dek op de cel (de soorten los, klep en dekseltje komen met hun stap)
        if (n.dek && n.bron.dek?.soort === "vast") dekken.push({ cel: n, vak: vakNr, oorsprong: o, gast, rect: { x: v.x, y: v.y, b: v.b, h: v.h } });
        // LC1–LC4 (bouwplan 0.8.6): een lade in een cel van de doos
        if (n.lade) ladeCellen.push({ cel: n, vak: vakNr, oorsprong: o, netto: rm.netto });
        // MR27, DR6 (MD13): de eigen ruimte van de cel begint op haar vloer, in haar hoek; haar cellen horen bij dezelfde gastheer
        if (n.eigen) {
          celRuimtes.push({ cel: n, vak: vakNr, oorsprong: min, gast });
          loop(n.eigen.ruimte, min, gast);
          continue;
        }
        if (!n.bak) continue;
        const m = n.bak.maten;
        // een bak zonder maat (de cel is te klein: MA8, de melding staat erbij) wordt niet gebouwd
        if (m.Li <= 0 || m.Wi <= 0 || m.Hi <= 0) continue;
        const sleutel = `${gast}|${m.Li}|${m.Wi}|${m.Hi}|${!!n.bak.bron.lussen}|${!!n.bak.bron.schuif}|${JSON.stringify(n.bak.bron.ruimte)}`;
        let k = bakken.findIndex((x) => x.sleutel === sleutel);
        if (k < 0) k = bakken.push({ sleutel, gast, maten: m, schuif: !!n.bak.bron.schuif, lussen: !!n.bak.bron.lussen, exemplaren: [] }) - 1;
        // MR4: de beklede bak staat met zijn speling in de cel; het karton ligt p binnen de beklede maat
        const hoek: Vec3 = [o[0] + n.bak.x + p, o[1] + n.vloer + p, o[2] + n.bak.y + p];
        // MR16: de ruimte van de bak: binnen de wanden (t) en de binnenbekleding (p), op de beklede bodem
        const eigen: Vec3 = [hoek[0] + t + p, hoek[1] + t + p, hoek[2] + t + p];
        // DR6, DR7: rust de bak op de dragende schotten van de cel eronder (met of zonder steunen aan de wand)?
        const onder = n.niveau > 0 ? v.niveaus[n.niveau - 1] : undefined;
        const opSchotten = onder?.eigen?.dragend ? (n.drager === "geen" ? ("alleen" as const) : ("met" as const)) : undefined;
        bakken[k]!.exemplaren.push({ cel: n, vak: vakNr, enigVak: rm.vakken.length === 1, hoek, oorsprong: eigen, ...(opSchotten ? { opSchotten } : {}) });
        loop(n.bak.ruimte, eigen, k);
      }
    }
  };
  loop(doos, oorsprong, -1);

  // TS4, MH4: één losse bak heet "Losse bak"; meer soorten krijgen een nummer
  const bakId = (k: number) => `${bakken[k]!.schuif ? "schuifbak" : "losseBak"}${bakken.length > 1 ? k + 1 : ""}`;
  const gastId = (g: number) => (g < 0 ? "bak" : bakId(g));

  const uit: ModuleDelen = { karton: [], blokken: [], bekleding: [], segmenten: {}, band: [], plan: { bakken: [], steunen: [], cellen }, hulpmiddelen: [], meldingen: [], lades: [] };

  // 2. steunen (MR2, MR12, MR13): beklede stroken tegen de binnenwand, op de beklede bodem; DR2, DR11 (bouwplan 0.8.6):
  // de richels van een vak zijn een eigen onderdeel (van de soort steun), met hun eigen codes (RI1, RI2 …)
  const nr = { steun: 0, richel: 0 };
  const groepen = steunen.flatMap((s) =>
    (["steun", "richel"] as const).flatMap((soortNaam) => {
      const richel = soortNaam === "richel";
      const exemplaren = s.exemplaren.map((ex) => ({ ...ex, steunen: ex.steunen.filter((st) => !!st.richel === richel) }));
      return exemplaren[0]!.steunen.length ? [{ s: { ...s, exemplaren }, richel }] : [];
    }),
  );
  groepen.forEach(({ s, richel }) => {
    const id = `${richel ? "richels" : "steunen"}.${gastId(s.gast)}.${s.vak}`;
    const soort: SteunSoort = { id, ...(richel ? { richel: true as const } : {}), gastheer: gastId(s.gast), vak: s.vak, codes: [], exemplaren: [] };
    const ids: string[] = [];
    const prefix = richel ? CODE_RICHEL : CODE_STEUN;
    // H12.2: elke maat (lengte × hoogte) heeft haar eigen code in de stuklijst: ST1, ST2 …
    const codeVan = new Map<string, string>();
    s.exemplaren.forEach((ex, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const plaatsen: SteunPlaats[] = [];
      const teller = new Map<string, number>();
      ex.steunen.forEach((st) => {
        const maat = `${st.lengte}×${st.hoogte}`;
        if (!codeVan.has(maat)) {
          const n = ++nr[richel ? "richel" : "steun"];
          codeVan.set(maat, `${prefix}${n}`);
          soort.codes.push(`${prefix}${n}`);
        }
        const code = codeVan.get(maat)!;
        const i = teller.get(code) ?? 0;
        teller.set(code, i + 1);
        const blok = `${code}${letter(i)}${sfx}`;
        const langsX = st.zijde === "achter" || st.zijde === "voor";
        // de steun staat in het midden van zijn vrije lengte (de rest van het afronden aan beide einden gelijk)
        const a0 = st.begin + (st.vrij - st.lengte) / 2;
        // MR12: de afstand tot de wand (de hogere steunen aan dezelfde zijde), dan p papier, dan het karton
        const d0 = st.afstand + p;
        const [x0, x1, z0, z1] = langsX
          ? [ex.x + a0, ex.x + a0 + st.lengte, st.zijde === "achter" ? ex.y + d0 : ex.y + ex.h - d0 - t, st.zijde === "achter" ? ex.y + d0 + t : ex.y + ex.h - d0]
          : [st.zijde === "links" ? ex.x + d0 : ex.x + ex.b - d0 - t, st.zijde === "links" ? ex.x + d0 + t : ex.x + ex.b - d0, ex.y + a0, ex.y + a0 + st.lengte];
        const o = ex.oorsprong;
        // DR2: een richel hangt met zijn onderkant op de hoogte van de mal (`voet`); een steun staat op de vloerplaat
        uit.blokken.push(blokTussen(blok, code, GROEP_STEUN, [o[0] + x0, o[1] + st.basis + st.voet, o[2] + z0], [o[0] + x1, o[1] + st.basis + st.voet + st.hoogte, o[2] + z1]));
        ids.push(blok);
        const richting: Vec3 = st.zijde === "achter" ? [0, 0, -1] : st.zijde === "voor" ? [0, 0, 1] : st.zijde === "links" ? [-1, 0, 0] : [1, 0, 0];
        plaatsen.push({ blok, zijde: st.zijde, richting, niveau: st.niveau, hoogte: st.hoogte, lengte: st.lengte, eigenaar: ex.paden[st.niveau - 1]!, ...(st.richel ? { richel: true as const, mal: st.voet } : {}) });
        // MR2: karton lengte × hoogte, naar beneden op 0,5 (H1.1); gelijke maten samen op één regel
        const regel = uit.karton.find((r) => r.code === code);
        if (regel) regel.aantal += 1;
        else uit.karton.push({ ...plaat(code, st.lengte, st.hoogte, "in"), exact: { lengte: st.vrij, breedte: st.hoogte } });
      });
      soort.exemplaren.push(plaatsen);
    });
    // MR2: bekleed als een schot (H11.2): papier (lengte + 2 × 8) × (2 × hoogte + t), over de bovenrand
    const papier = uit.karton.filter((r) => soort.codes.includes(r.code)).map((r) => ({ code: r.code, lengte: r.lengte + 2 * 8, breedte: 2 * r.breedte + t, aantal: r.aantal }));
    const eerste = uit.karton.find((r) => r.code === soort.codes[0])!;
    uit.bekleding.push(
      vlak(id, "schotten", "schotpapier", { Lo: eerste.lengte, Wo: ts, Ho: eerste.breedte }, ids.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
        zichtbaar: "open",
        extra: { schotten: papier },
      }),
    );
    uit.plan.steunen.push(soort);
    // DR4: elke richelhoogte één mal: onbekleed grijsbord uit de rest, zo hoog als de onderkant van de richel. De lengte:
    // de kortste richel van die hoogte (bij rondom past de mal dan ook tussen de richels van de korte zijden)
    if (richel)
      for (const x of soort.exemplaren[0]!) {
        const bestaand = uit.hulpmiddelen.find((h) => h.breedte === x.mal);
        if (!bestaand) uit.hulpmiddelen.push({ code: "mal", lengte: x.lengte, breedte: x.mal!, aantal: 1 });
        else bestaand.lengte = Math.min(bestaand.lengte, x.lengte);
      }
  });

  // 3. losse bakken (MR4, MR5), met hun schotten (MR16, H11.2) en lussen (MR20)
  bakken.forEach((b, k) => {
    const id = bakId(k);
    const nr = k + 1;
    const codes = { A: `MA${nr}`, B: `MB${nr}`, C: `MC${nr}` };
    const bak = b.maten.bak;
    const n = b.exemplaren.length;
    uit.karton.push({ code: codes.A, ...bak.A, aantal: n }, { code: codes.B, ...bak.B, aantal: 2 * n }, { code: codes.C, ...bak.C, aantal: 2 * n });
    const soort: BakSoort = { id, gastheer: gastId(b.gast), schuif: b.schuif, lussen: b.lussen, codes, maten: b.maten, exemplaren: [] };
    const alleIds: string[] = [];
    const schotIds: string[] = [];
    let schotPapier: { code: string; lengte: number; breedte: number; aantal: number }[] = [];
    let hsBak = 0;
    b.exemplaren.forEach((ex, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const naam: Record<string, string> = { A: codes.A, B1: `${codes.B}a`, B2: `${codes.B}b`, C1: `${codes.C}a`, C2: `${codes.C}b` };
      const segment = ex.cel.bak!.ruimte.segment;
      // bakBlokken zet de bak met zijn midden op x = z = 0
      const dx = ex.hoek[0] + bak.karton.lengte / 2;
      const dz = ex.hoek[2] + bak.karton.breedte / 2;
      const eigen = verschuif(bakBlokken(bak, t, 0, 0, GROEP_LOSSE_BAK, segment), [dx, ex.hoek[1], dz]).map((z) => ({ ...z, id: `${naam[z.id]}${sfx}`, code: codes[z.code as "A" | "B" | "C"] }));
      uit.blokken.push(...eigen);
      alleIds.push(...eigen.map((z) => z.id));
      const cel = ex.cel;
      const m = cel.bak!.maten;
      soort.exemplaren.push({
        blokken: eigen.map((z) => z.id),
        pad: cel.pad,
        min: [ex.hoek[0], ex.hoek[1], ex.hoek[2]],
        max: [ex.hoek[0] + bak.karton.lengte, ex.hoek[1] + bak.karton.hoogte, ex.hoek[2] + bak.karton.breedte],
        vak: ex.vak,
        niveau: cel.niveau + 1,
        enigVak: ex.enigVak,
        speling: m.speling,
        opSteunen: cel.niveau > 0,
        ...(ex.opSchotten ? { opSchotten: ex.opSchotten } : {}),
        ...(m.schuifAs ? { schuif: { as: m.schuifAs, weg: m.schuifweg ?? 0 } } : {}),
      });
      // MR16: de ruimte van de bak is een segment (MA7); zijn schotten: H11.2, hs = Hi − p − 1
      const rm = cel.bak!.ruimte;
      const hs = schotHoogte(m.Hi, p);
      hsBak = hs;
      const seg: SegmentResultaat = { netto: rm.netto, vakindeling: rm.bron.vakindeling, maten: rm.maten, hs, voet: ex.oorsprong[1] };
      uit.segmenten[segment] = seg;
      const schotten = verschuif(schotBlokken(seg, t, segment), [ex.oorsprong[0] + rm.netto.lengte / 2, 0, ex.oorsprong[2] + rm.netto.breedte / 2]).map((z) => {
        const code = z.code === "SL" ? `ML${nr}` : `MK${nr}`;
        return { ...z, id: `${code}${letter(Number(z.id.replace(/\D+/g, "")) - 1)}${sfx}`, code };
      });
      uit.blokken.push(...schotten);
      schotIds.push(...schotten.map((z) => z.id));
      if (e === 0) {
        const s = bouwSchotten(rm.maten, hs, t, p);
        const hernoem = <T extends { code: string }>(x: T): T => ({ ...x, code: x.code === "SL" ? `ML${nr}` : `MK${nr}` });
        uit.karton.push(...[...s.lang, ...s.kort].map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n })));
        schotPapier = s.papier.map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n }));
      }
      // MR20: 2 lussen van band, in het midden van de korte wanden, aan de binnenkant; 25 vrij boven de rand
      if (b.lussen) {
        const kortLangsZ = bak.A.lengte >= bak.A.breedte;
        const wanden = eigen.filter((z) => z.code === (kortLangsZ ? codes.C : codes.B));
        wanden.forEach((w, i) => {
          const as = kortLangsZ ? 0 : 2;
          const langs = kortLangsZ ? 2 : 0;
          const binnenkant = i === 0 ? w.max[as] : w.min[as];
          const naarBinnen = i === 0 ? 1 : -1;
          const midden = (w.min[langs] + w.max[langs]) / 2;
          const min: Vec3 = [0, w.max[1] - LUS.lijm, 0];
          const max: Vec3 = [0, w.max[1] + LUS.vrij, 0];
          min[as] = Math.min(binnenkant, binnenkant + naarBinnen * 0.3);
          max[as] = Math.max(binnenkant, binnenkant + naarBinnen * 0.3);
          min[langs] = midden - LUS.breedte / 2;
          max[langs] = midden + LUS.breedte / 2;
          uit.blokken.push({ id: `lus.${w.id}`, code: "lus", groep: GROEP_LUS, materiaal: "papier", min, max, volgt: w.id });
        });
      }
    });
    if (b.lussen) uit.band.push({ code: "lus", lengte: LUS.lengte, breedte: LUS.breedte, aantal: 2 * n });
    // H15.2: de vlakken van de bak: buiten (kruis of strook, H2), binnen (kruis, H15.3); bij herhaling per exemplaar
    const eerste = soort.exemplaren[0]!.blokken;
    const wanden = { achter: eerste[1]!, voor: eerste[2]!, links: eerste[3]!, rechts: eerste[4]! };
    const basisBuiten = bakBuiten(bak, { id: `${id}.buiten` });
    uit.bekleding.push(
      { ...basisBuiten, blokken: buiten(...alleIds), extra: n > 1 ? { lades: b.exemplaren.map(() => ({ lengte: bak.karton.lengte, diepte: bak.karton.breedte, hoogte: bak.karton.hoogte })) } : { wanden } },
      bakBinnen(b.maten.Li, b.maten.Wi, b.maten.Hi, binnen(...alleIds), "bakBinnen", `${id}.binnen`, n > 1 ? { lades: b.exemplaren.map(() => ({ lengte: bak.A.lengte, diepte: bak.A.breedte, hoogte: b.maten.Hi })) } : undefined),
    );
    if (schotIds.length && schotPapier.length) {
      const eersteSchot = schotPapier[0]!;
      uit.bekleding.push(
        vlak(`schotten.${id}`, "schotten", "schotpapier", { Lo: eersteSchot.lengte - 16, Wo: ts, Ho: hsBak }, schotIds.map((s) => ({ id: s, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: schotPapier },
        }),
      );
    }
    uit.plan.bakken.push(soort);
  });

  // 4. MR27, DR6, DR11 (bouwplan 0.8.6): de schotten van een cel met een eigen ruimte: H11.2 en H12.9, op de vloer van
  // de cel; dragend: zo hoog als de steun (DR1). Codes CL (doorlopend) en CK (kort), per cel genummerd.
  const schottenVan = new Map<string, Blok3D[]>();
  celRuimtes.forEach((c, k) => {
    const e = c.cel.eigen!;
    const rm = e.ruimte;
    const nr = k + 1;
    const segment = rm.segment;
    const seg: SegmentResultaat = { netto: rm.netto, vakindeling: rm.bron.vakindeling, maten: rm.maten, hs: e.hs, voet: c.oorsprong[1] };
    uit.segmenten[segment] = seg;
    const hernoemCode = (code: string) => (code === "SL" ? `CL${nr}` : `CK${nr}`);
    const schotten = verschuif(schotBlokken(seg, t, segment), [c.oorsprong[0] + rm.netto.lengte / 2, 0, c.oorsprong[2] + rm.netto.breedte / 2]).map((z) => {
      const code = hernoemCode(z.code);
      return { ...z, id: `${code}${letter(Number(z.id.replace(/\D+/g, "")) - 1)}`, code };
    });
    if (schotten.length === 0) return;
    uit.blokken.push(...schotten);
    const sch = bouwSchotten(rm.maten, e.hs, t, p);
    const hernoem = <T extends { code: string }>(x: T): T => ({ ...x, code: hernoemCode(x.code) });
    uit.karton.push(...[...sch.lang, ...sch.kort].map(hernoem));
    const papier = sch.papier.map(hernoem);
    const niveau = c.cel.niveau + 1;
    uit.bekleding.push(
      vlak(`schotten.vak${c.vak}${niveau > 1 ? `.${niveau}` : ""}`, "schotten", "schotpapier", { Lo: papier[0]!.lengte - 16, Wo: ts, Ho: e.hs }, schotten.map((z) => ({ id: z.id, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
        zichtbaar: "open",
        extra: { schotten: papier },
      }),
    );
    (uit.plan.celRuimtes ??= []).push({ segment, gastheer: gastId(c.gast), vak: c.vak, niveau, dragend: e.dragend, hs: e.hs });
    schottenVan.set(segment, schotten);
  });

  // 6. DK1, DK5, DK6, DK9 (bouwplan 0.8.6): de dekken. Karton = de netto maat van het vak − 2 × MS7 − 2p, naar beneden op
  // 0,5, midden in het vak; het karton ligt op de beklede drager (de bovenkant van de drager + 2p: zijn papier en dat van
  // het dek). Aan beide zijden bekleed (vrij-plaat, BK3): boven met een omslag van 15, onder een spiegel 2 binnen de rand.
  dekken.forEach((d, k) => {
    const dek = d.cel.dek!;
    const tussen = dek.tussen;
    const L = rondKarton(d.rect.b - 2 * DEK_PAS.vast - 2 * p, "in");
    const B = rondKarton(d.rect.h - 2 * DEK_PAS.vast - 2 * p, "in");
    const x0 = d.oorsprong[0] + d.rect.x + (d.rect.b - L) / 2;
    const z0 = d.oorsprong[2] + d.rect.y + (d.rect.h - B) / 2;
    const y0 = d.oorsprong[1] + dek.basis + dek.top + 2 * p;
    const code = `${tussen ? "TB" : "DK"}${k + 1}`;
    const gastheer = gastId(d.gast);
    const niveau = d.cel.niveau + 1;
    const id = tussen ? `tussenbodem.${gastheer}.${d.vak}.${niveau}` : `dek.${gastheer}.${d.vak}`;
    const blok = blokTussen(code, code, GROEP_DEK, [x0, y0, z0], [x0 + L, y0 + t, z0 + B]);
    uit.blokken.push(blok);
    uit.karton.push({ ...plaat(code, L, B, "in"), exact: { lengte: d.rect.b - 2 * DEK_PAS.vast - 2 * p, breedte: d.rect.h - 2 * DEK_PAS.vast - 2 * p } });
    // DK10: de drager: elk blok (steun, richel, dragend schot) waarvan de beklede bovenkant onder het dek ligt
    const dragers = uit.blokken
      .filter((z) => (z.groep === GROEP_STEUN || z.groep === "schot") && Math.abs(z.max[1] + 2 * p - y0) < 1e-6)
      .filter((z) => z.max[0] > x0 && z.min[0] < x0 + L && z.max[2] > z0 && z.min[2] < z0 + B)
      .map((z) => z.id);
    uit.bekleding.push(
      vlak(`${id}.boven`, "binnen", "vrij-plaat", { Lo: L, Wo: t, Ho: B }, [{ id: code, zijde: "buiten", alleen: ["boven", "links", "rechts", "achter", "voor"] }], "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: { plaat: { lengte: L, breedte: B } },
      }),
      vlak(`${id}.onder`, "binnen", "vrij-plaat", { Lo: L - 4, Wo: t, Ho: B - 4 }, [{ id: code, zijde: "buiten", alleen: ["onder"] }], "plaatBekleden", {
        extra: { plaat: { lengte: L - 4, breedte: B - 4, omslag: 0 } },
      }),
    );
    (uit.plan.dekken ??= []).push({ id, gastheer, tussen, pad: d.cel.pad, vak: d.vak, niveau, blok: code, code, lengte: L, breedte: B, dragers });
    // DK7 (MR6, MR14): de cel onder een vast dek zonder lade en zonder deurtje is niet bereikbaar; de app weigert niet
    if (!d.cel.lade) uit.meldingen.push({ code: "niet-bereikbaar", waarden: { vak: d.vak, niveau } });
  });

  // 7. LC1–LC9 (bouwplan 0.8.6): de lades in de cellen
  bouwLades(ladeCellen, uit, t, p);

  // 5. DR7, V29 (bouwplan 0.8.6): een bak die alleen op dragende schotten rust (zijden "geen"). Per richting (x en z):
  // de buitenste schotten moeten de middelste helft van de beklede bak omvatten (¼ tot ¾, op zijn plaats in de cel).
  // Anders: de melding "De bak kan kantelen"; geen weigering (AR10).
  for (const soort of uit.plan.bakken)
    for (const ex of soort.exemplaren) {
      if (ex.opSchotten !== "alleen") continue;
      const st = leesStap(ex.pad);
      const onder = st && st.niveau > 0 ? `${st.voor}${st.rij}.${st.vak}.${st.niveau - 1}` : undefined;
      const schotten = onder ? schottenVan.get(onder) : undefined;
      if (!schotten?.length) continue;
      const kantelt = ([0, 2] as const).some((as) => {
        // de beklede bak: het karton ligt p binnen de beklede maat
        const a = ex.min[as] - p;
        const b = ex.max[as] + p;
        const van = Math.min(...schotten.map((z) => z.min[as]));
        const tot = Math.max(...schotten.map((z) => z.max[as]));
        return van > a + (b - a) / 4 + 1e-9 || tot < a + (3 * (b - a)) / 4 - 1e-9;
      });
      if (kantelt) uit.meldingen.push({ code: "kantelen", waarden: { vak: ex.vak, niveau: ex.niveau } });
    }
  return uit;
}

/** LC7: de schuifrichting van een lade per kant (−z = achter). */
const RICHTING: Record<Kant, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], rechts: [1, 0, 0], links: [-1, 0, 0] };

/**
 * H27, LC3–LC9 (bouwplan 0.8.6): de lades in de cellen van de doos. De lade is de bouwsteen van H11.5 (`bouwLade`, in
 * cellen.ts) en staat in de dichte stand met haar front gelijk met de buitenkant van de wand (tf = 0, r = 0), dwars
 * midden in haar cel en in de hoogte midden in haar vak (zoals de romp, H11.4). Gelijke lades zijn één soort (LC8).
 */
function bouwLades(cellen: { cel: CelMaten; vak: number; oorsprong: Vec3; netto: RuimteMaten["netto"] }[], uit: ModuleDelen, t: number, p: number): void {
  if (cellen.length === 0) return;
  const ts = schotDikte(t, p);
  const soorten: { sleutel: string; cellen: typeof cellen }[] = [];
  for (const c of cellen) {
    const l = c.cel.lade!;
    const sleutel = `${l.maten.lengte}|${l.maten.hoogte}|${l.maten.diepte}|${l.bron.greep ?? "lusje"}|${JSON.stringify(l.bron.vakindeling ?? EEN_VAK)}`;
    const s = soorten.find((x) => x.sleutel === sleutel);
    if (s) s.cellen.push(c);
    else soorten.push({ sleutel, cellen: [c] });
  }
  const lades: LadeSoort[] = [];
  soorten.forEach((s, k) => {
    const nr = k + 1;
    const id = soorten.length > 1 ? `lade${nr}` : "lade";
    const codes = { B: `LB${nr}`, V: `LV${nr}`, Z: `LZ${nr}` };
    const eerste = s.cellen[0]!.cel.lade!;
    const l = eerste.maten;
    const n = s.cellen.length;
    // LC9, H11.5: de delen van de lade (ladeDelen), met het nummer van de soort
    uit.karton.push({ ...l.bodem, code: codes.B, aantal: n }, { ...l.voorAchter, code: codes.V, aantal: 2 * n }, { ...l.zij, code: codes.Z, aantal: 2 * n });
    const soort: LadeSoort = { id, codes, maten: eerste, exemplaren: [], lusje: (eerste.bron.greep ?? "lusje") === "lusje" };
    const ids: { front: string; voorwand: string; achter: string; zij: [string, string]; bodem: string }[] = [];
    const schotIds: string[] = [];
    let schotPapier: { code: string; lengte: number; breedte: number; aantal: number }[] = [];
    let hsLade = 0;
    s.cellen.forEach((c, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const cel = c.cel;
      const lc = cel.lade!;
      const o = c.oorsprong;
      const kant = lc.kant;
      const langsZ = kant === "voor" || kant === "achter";
      // de voorkant (karton) van de lade = de buitenkant van de wand; dwars midden in de cel; in de hoogte midden in het vak
      const F = kant === "voor" ? o[2] + c.netto.breedte + p + t : kant === "achter" ? o[2] - p - t : kant === "rechts" ? o[0] + c.netto.lengte + p + t : o[0] - p - t;
      const inwaarts = kant === "voor" || kant === "rechts" ? -1 : 1;
      const A0 = langsZ ? o[0] + cel.x + (cel.netto.lengte - l.lengte) / 2 : o[2] + cel.y + (cel.netto.breedte - l.lengte) / 2;
      const y0 = o[1] + cel.vloer + (lc.vak.hoogte - l.hoogte) / 2;
      // lokaal: a dwars (0 … lengte), y omhoog, d van de voorkant naar binnen (0 … diepte)
      const wereld = (a: number, y: number, d: number): Vec3 => (langsZ ? [A0 + a, y0 + y, F + inwaarts * d] : [F + inwaarts * d, y0 + y, A0 + a]);
      const blok = (bid: string, code: string, a: [number, number], y: [number, number], d: [number, number]): Blok3D => {
        const p0 = wereld(a[0], y[0], d[0]);
        const p1 = wereld(a[1], y[1], d[1]);
        return { ...blokTussen(bid, code, GROEP_LADE, [Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2])], [Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])]), segment: cel.pad };
      };
      const L = l.lengte;
      const H = l.hoogte;
      const D = l.diepte;
      // H11.5 (zoals rompBlokken): bodem tussen de wanden, voor- en achterwand over de hele lengte, zijwanden ertussen
      const naam = { B: `${codes.B}${sfx}`, front: `${codes.V}a${sfx}`, achter: `${codes.V}b${sfx}`, z1: `${codes.Z}a${sfx}`, z2: `${codes.Z}b${sfx}` };
      const eigen = [
        blok(naam.B, codes.B, [t, L - t], [0, t], [t, D - t]),
        blok(naam.front, codes.V, [0, L], [0, H], [0, t]),
        blok(naam.achter, codes.V, [0, L], [0, H], [D - t, D]),
        blok(naam.z1, codes.Z, [0, t], [0, H], [t, D - t]),
        blok(naam.z2, codes.Z, [L - t, L], [0, H], [t, D - t]),
      ];
      uit.blokken.push(...eigen);
      ids.push({ front: naam.front, voorwand: naam.front, achter: naam.achter, zij: [naam.z1, naam.z2], bodem: naam.B });
      // LC5, LD1–LD4: de lade is een segment met het pad van haar cel: netto = de bodem − 2p, op de beklede bodem; de
      // schotten H11.2 met hs = de binnenhoogte − p − 1 (LD4); zij schuiven mee met de lade
      const netto = { lengte: l.bodem.lengte - 2 * p, breedte: l.bodem.breedte - 2 * p };
      const vakindeling = lc.bron.vakindeling ?? EEN_VAK;
      const maten = vakMaten(vakindeling, netto, ts);
      const hs = schotHoogte(H - t, p);
      hsLade = hs;
      const voet = y0 + t + p;
      const seg: SegmentResultaat = { netto, vakindeling, maten, hs, voet };
      uit.segmenten[cel.pad] = seg;
      // schotBlokken: midden op x = z = 0, lengte langs x; voor een lade links of rechts: x en z omgewisseld
      const midden = wereld(L / 2, 0, D / 2);
      const schotten = schotBlokken(seg, t, cel.pad).map((z): Blok3D => {
        const [mn, mx] = langsZ ? [z.min, z.max] : [[z.min[2], z.min[1], z.min[0]] as Vec3, [z.max[2], z.max[1], z.max[0]] as Vec3];
        // een lade naar voor (of rechts) heeft haar achterwand aan de min-kant: de breedte van het segment loopt dan
        // van de achterwand naar het front, zoals de lade van H12.8
        const code = z.code === "SL" ? `LL${nr}` : `LS${nr}`;
        return { ...z, id: `${code}${letter(Number(z.id.replace(/\D+/g, "")) - 1)}${sfx}`, code, min: [mn[0] + midden[0], mn[1], mn[2] + midden[2]], max: [mx[0] + midden[0], mx[1], mx[2] + midden[2]] };
      });
      uit.blokken.push(...schotten);
      schotIds.push(...schotten.map((z) => z.id));
      if (e === 0 && schotten.length) {
        const sch = bouwSchotten(maten, hs, t, p);
        const hernoem = <T extends { code: string }>(x: T): T => ({ ...x, code: x.code === "SL" ? `LL${nr}` : `LS${nr}` });
        uit.karton.push(...[...sch.lang, ...sch.kort].map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n })));
        schotPapier = sch.papier.map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n }));
      }
      // LC7: de lade schuift langs haar kant over haar hele diepte; GP1: zonder lusje bij een andere greep
      uit.lades.push({ id: cel.pad, blokken: [...eigen.map((b) => b.id), ...schotten.map((z) => z.id)], richting: RICHTING[kant], afstand: D, ...(soort.lusje ? {} : { zonderLusje: true as const }) });
      soort.exemplaren.push({ pad: cel.pad, kant, blokken: eigen.map((b) => b.id), vak: c.vak, niveau: cel.niveau + 1, vol: lc.vol });
      // LC4, OP2: de wand aan de kant van de lade krijgt de opening
      (uit.plan.openingen ??= []).push({ kant, pad: cel.pad, z0: lc.opening.z0, z1: lc.opening.z1, wand: lc.wand, strookOnder: lc.strookOnder, strookBoven: lc.strookBoven });
    });
    // H11.5, BK2: de bekleding van de lade (buiten, binnen, front), per exemplaar haar eigen vel (BR1, N56)
    uit.bekleding.push(...ladeVlakken(s.cellen.map((c) => c.cel.lade!.maten), ids, t, 0).map((v) => ({ ...v, id: v.id.replace(/^lade\./, `${id}.`) })));
    if (schotIds.length && schotPapier.length) {
      const eersteSchot = schotPapier[0]!;
      uit.bekleding.push(
        vlak(`schotten.${id}`, "schotten", "schotpapier", { Lo: eersteSchot.lengte - 16, Wo: ts, Ho: hsLade }, schotIds.map((x) => ({ id: x, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: schotPapier },
        }),
      );
    }
    // LT5, GP1: het lusje (band 6 × 80), één per lade met de greep lusje
    if (soort.lusje) {
      const band = uit.band.find((b) => b.code === "lusje");
      if (band) band.aantal += n;
      else uit.band.push({ code: "lusje", lengte: 2 * LUSJE.vrij + 2 * LUSJE.lijm, breedte: LUSJE.breedte, aantal: n });
    }
    lades.push(soort);
  });
  uit.plan.lades = lades;
}

/** Het laatste deel van een pad ("0.0.0/1.0.1" → voor "0.0.0/", 1, 0, 1). */
function leesStap(pad: string): { voor: string; rij: number; vak: number; niveau: number } | undefined {
  const m = /^(.*\/)?(\d+)\.(\d+)\.(\d+)$/.exec(pad);
  return m ? { voor: m[1] ?? "", rij: Number(m[2]), vak: Number(m[3]), niveau: Number(m[4]) } : undefined;
}

/**
 * H27, MR21, MR23, MR24 (OD4, AR2): de onderdelen en samenvoegingen van de modules, na die van de basisdoos.
 * `basisSamen`: de samenvoegingen van de basisdoos met de bak (bak op de kast): die komen vóór "bak passen".
 */
export function modulesBouwplan(r: TemplateResultaat, basis: Bouwplan): Bouwplan {
  const plan = r.modulair;
  if (!plan || (plan.bakken.length === 0 && plan.steunen.length === 0 && !plan.celRuimtes?.length && !plan.dekken?.length && !plan.lades?.length)) return basis;
  const vanBlok = new Map<string, { deel: string; exemplaar: string }>();
  for (const d of plan.dekken ?? []) vanBlok.set(d.blok, { deel: d.id, exemplaar: "1" });
  for (const s of plan.steunen) s.exemplaren.forEach((ex, e) => ex.forEach((x) => vanBlok.set(x.blok, { deel: s.id, exemplaar: String(e + 1) })));
  for (const b of plan.bakken) b.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: b.id, exemplaar: String(e + 1) })));
  // LC8: de lade zelf; haar schotten zijn een eigen onderdeel (zoals bij een losse bak, H11.2), in de lade geplaatst; in
  // het passen schuiven zij mee (LC5)
  for (const l of plan.lades ?? []) l.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: l.id, exemplaar: String(e + 1) })));
  const def = (id: string, soort: OnderdeelDef["soort"]): OnderdeelDef => ({ id, soort, bij: (z) => vanBlok.get(z.id)?.deel === id, exemplaar: (z) => vanBlok.get(z.id)?.exemplaar ?? "1" });
  // de volgorde (BV1): per gastheer eerst zijn steunen, dan zijn bakken (met hun eigen steunen en bakken)
  const delen: OnderdeelDef[] = [];
  const na = (gast: string) => {
    for (const s of plan.steunen.filter((x) => x.gastheer === gast)) delen.push(def(s.id, "steun"));
    // DK1, DK9 (bouwplan 0.8.6): een dek is een eigen onderdeel van de soort plaat, na de steunen van zijn gastheer
    for (const d of (plan.dekken ?? []).filter((x) => x.gastheer === gast)) delen.push(def(d.id, "plaat"));
    for (const b of plan.bakken.filter((x) => x.gastheer === gast)) {
      delen.push(def(b.id, "bak"));
      na(b.id);
    }
  };
  na("bak");
  // LC8 (bouwplan 0.8.6): de lades (soort lade), na de bakken van de doos; gelijke lades zijn één onderdeel (× n)
  for (const l of plan.lades ?? []) delen.push(def(l.id, "lade"));
  const samen: SamenDef[] = [];
  // MR23: steunen plaatsen: lijm, ná binnen bekleden van de gastheer en ná zijn schotten, vóór elke andere samenvoeging
  for (const s of plan.steunen.filter((x) => !x.richel)) {
    const zijden = new Set(s.exemplaren[0]!.map((x) => x.zijde));
    const soort = zijden.size === 4 ? "rondom" : zijden.has("achter") ? "achterVoor" : "linksRechts";
    const hoogten = [...new Set(s.exemplaren[0]!.map((x) => x.hoogte))].sort((a, b) => b - a);
    samen.push({
      id: `steunenPlaatsen.${s.id.slice("steunen.".length)}`,
      delen: [s.gastheer, s.id],
      verbinding: "lijm",
      eerst: true,
      steunen: s.exemplaren[0]!,
      kop: { sleutel: "samen.steunenPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${s.id}` } },
      uitleg: { sleutel: `samen.steunenPlaatsen.uitleg.${hoogten.length > 1 ? "meer" : soort}`, waarden: { h: hoogten.map((h) => String(h).replace(".", ",")).join(" / ") } },
    });
  }
  // DR5 (bouwplan 0.8.6): richels plaatsen: lijm, zoals MR23, ná de steunen van dezelfde gastheer; de mal per hoogte
  for (const s of plan.steunen.filter((x) => x.richel)) {
    const mallen = [...new Set(s.exemplaren[0]!.map((x) => x.mal!))].sort((a, b) => b - a);
    const hoogten = [...new Set(s.exemplaren[0]!.map((x) => x.mal! + x.hoogte))].sort((a, b) => b - a);
    const tekst = (xs: number[]) => xs.map((h) => String(h).replace(".", ",")).join(" / ");
    samen.push({
      id: `richelsPlaatsen.${s.id.slice("richels.".length)}`,
      delen: [s.gastheer, s.id],
      verbinding: "lijm",
      eerst: true,
      na: plan.steunen.filter((x) => !x.richel && x.gastheer === s.gastheer).map((x) => `steunenPlaatsen.${x.id.slice("steunen.".length)}`),
      richels: s.exemplaren[0]!,
      kop: { sleutel: "samen.richelsPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${s.id}` } },
      uitleg: { sleutel: "samen.richelsPlaatsen.uitleg", waarden: { m: tekst(mallen), h: tekst(hoogten) } },
    });
  }
  // MR24: bak passen: schuif; de bak is helemaal klaar (ook zijn eigen bakken); in één vak het laagste niveau eerst;
  // de gastheer staat dan al op zijn plaats (bak op de kast)
  const basisNa = basis.samen.filter((x) => x.verbinding !== "schuif" && x.delen.includes("bak")).map((x) => x.id);
  const passen = (b: BakSoort) => `bakPassen.${b.id}`;
  for (const b of plan.bakken) {
    const eerste = b.exemplaren[0]!;
    const kinderen = plan.bakken.filter((x) => x.gastheer === b.id).map(passen);
    const lager = plan.bakken.filter((x) => x !== b && x.gastheer === b.gastheer && x.exemplaren.some((e) => b.exemplaren.some((y) => y.vak === e.vak && e.niveau < y.niveau))).map(passen);
    const s = String(Math.round(Math.max(eerste.speling.lengte, eerste.speling.breedte) * 10) / 10).replace(".", ",");
    samen.push({
      id: passen(b),
      delen: [b.gastheer, b.id],
      verbinding: "schuif",
      na: [...kinderen, ...lager, ...(b.gastheer === "bak" ? basisNa : [])],
      cel: b.exemplaren,
      kop:
        b.exemplaren.length > 1 || eerste.enigVak
          ? { sleutel: "samen.bakPassen.kopMeer", sleutels: { onderdeel: `onderdeel.${b.id}`, gastheer: `gastheer.${b.gastheer}` } }
          : { sleutel: b.gastheer === "bak" ? "samen.bakPassen.kop" : "samen.bakPassen.kopIn", sleutels: { onderdeel: `onderdeel.${b.id}`, gastheer: `gastheer.${b.gastheer}` }, waarden: { vak: String(eerste.vak) } },
      uitleg: { sleutel: `samen.bakPassen.uitleg.${b.schuif ? "schuif" : eerste.opSchotten === "alleen" ? "schotten" : eerste.opSchotten ? "steunenSchotten" : eerste.opSteunen ? "steunen" : "bodem"}`, waarden: { s } },
    });
  }
  // DK10 (bouwplan 0.8.6): dek plaatsen: lijm op de bovenkant van de drager. Volgorde: steunen (en richels, en de schotten
  // in de cel) plaatsen → wat in de cel onder het dek hoort (bak passen) → dek plaatsen → de modules erboven.
  const zelfdeVak = (d: DekPlaats, g: string, vak: number) => g === d.gastheer && vak === d.vak;
  for (const d of plan.dekken ?? []) {
    const id = `dekPlaatsen.${d.id}`;
    const onder = plan.bakken.filter((b) => b.exemplaren.some((e) => zelfdeVak(d, b.gastheer, e.vak) && e.niveau <= d.niveau)).map(passen);
    const dragers = plan.steunen.filter((x) => x.gastheer === d.gastheer && x.vak === d.vak).map((x) => `${x.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${x.id.slice(x.id.indexOf(".") + 1)}`);
    samen.push({
      id,
      delen: [d.gastheer, d.id],
      verbinding: "lijm",
      na: [...dragers, ...onder],
      dek: d,
      kop: { sleutel: "samen.dekPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${d.id}` } },
      uitleg: { sleutel: d.tussen ? "samen.dekPlaatsen.uitlegTussen" : "samen.dekPlaatsen.uitleg", waarden: { l: String(d.lengte).replace(".", ","), b: String(d.breedte).replace(".", ",") } },
    });
    // de bakken boven de tussenbodem komen erna
    for (const b of plan.bakken.filter((x) => x.exemplaren.some((e) => zelfdeVak(d, x.gastheer, e.vak) && e.niveau > d.niveau))) {
      const sb = samen.find((x) => x.id === passen(b));
      if (sb) sb.na = [...(sb.na ?? []), id];
    }
  }
  // LC8 (bouwplan 0.8.6): lade passen: schuif, meet na (H11.5: de stopstrook), ná de drager en het dek boven de lade
  const ladePassen = (l: LadeSoort) => ((plan.lades ?? []).length > 1 ? `ladePassen.${l.id}` : "ladePassen");
  for (const l of plan.lades ?? []) {
    const vakken = new Set(l.exemplaren.map((e) => e.vak));
    const dragers = plan.steunen.filter((x) => x.gastheer === "bak" && vakken.has(x.vak)).map((x) => `${x.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${x.id.slice(x.id.indexOf(".") + 1)}`);
    const dekken = (plan.dekken ?? []).filter((d) => d.gastheer === "bak" && vakken.has(d.vak)).map((d) => `dekPlaatsen.${d.id}`);
    samen.push({
      id: ladePassen(l),
      delen: ["bak", l.id],
      verbinding: "schuif",
      meetNa: true,
      // LC8: de lade blijft daarna in de doos (zij staat erbij als het deksel komt)
      blijftIn: true,
      na: [...dragers, ...dekken, ...basisNa],
      kop: { sleutel: "samen.ladePassen.kop" },
      uitleg: { sleutel: "samen.ladePassen.uitleg" },
    });
  }
  // het deksel van de basisdoos komt als laatste: eerst de bakken en de lades erin
  const top = [...plan.bakken.filter((b) => b.gastheer === "bak").map(passen), ...(plan.lades ?? []).map(ladePassen)];
  const basisSamen = basis.samen.map((x) => (x.verbinding === "schuif" && x.delen.includes("deksel") ? { ...x, na: [...(x.na ?? []), ...top] } : x));
  // MR21: de volgorde van de onderdelen: bak, (schotten,) steunen, losse bakken, en dan de rest van de basisdoos (kast, deksel)
  const i = basis.delen.findIndex((d) => d.id === "bak") + 1;
  return { delen: [...basis.delen.slice(0, i), ...delen, ...basis.delen.slice(i)], samen: [...basisSamen, ...samen] };
}
