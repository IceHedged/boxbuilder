// H27 (27.3, 27.4, 27.9), bouwplan 0.8.5 MK5–MK8 (G6: één motor): de modules in de cellen van een modulaire doos:
// steunen (MR2, MR12, MR13), losse bakken (MR4, MR5), bak in bak (MR16), schuifbak (MR19) en lussen (MR20). Zij leveren
// wat de basisdoos ook levert: kartondelen, blokken, bekledingsvlakken, segmenten, band, en de gegevens voor het
// bouwplan (MR21, MR23, MR24). De maten komen uit cellen.ts; hier staat geen formule dubbel. Geen DOM.
import { bakBinnen, bakBuiten, binnen, buiten, vlak, type Bekledingsvlak } from "../bekleding/vlakken";
import type { Bouwplan, OnderdeelDef, SamenDef } from "../bouwplan";
import { plaat, type Plaat } from "../bouwstenen/karton";
import { bouwSchotten, schotDikte, schotHoogte } from "../bouwstenen/schotten";
import { LUSJE } from "../bouwstenen/lade";
import { blokTussen, verschuif, type Blok3D, type Vec3 } from "../ruimte";
import { bakBlokken, schotBlokken } from "../templates/gemeen";
import type { Linnendeel, SegmentResultaat, TemplateResultaat } from "../templates/type";
import type { CelMaten, RuimteMaten } from "./cellen";
import { nummer } from "./kaders";
import type { LosseBakMaten } from "./losse-bak";
import type { Steun, Zijde } from "./steun";

/** De groep van de blokken van een losse bak en van een steun (kleur, keuze in 3D). */
export const GROEP_LOSSE_BAK = "losseBak";
export const GROEP_STEUN = "steun";
/** MR20: de groep van de lussen van een losse bak (band). */
export const GROEP_LUS = "bandlus";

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
  /** Het onderdeel: "steunen.bak.1" (gastheer, nummer van het vak). */
  id: string;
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

export interface ModulairPlan {
  bakken: BakSoort[];
  steunen: SteunSoort[];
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
}

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const letter = (i: number) => LETTERS[i % 26]! + (i >= 26 ? String(Math.floor(i / 26)) : "");

interface BakExemplaar {
  cel: CelMaten;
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
        bakken[k]!.exemplaren.push({ cel: n, vak: vakNr, enigVak: rm.vakken.length === 1, hoek, oorsprong: eigen });
        loop(n.bak.ruimte, eigen, k);
      }
    }
  };
  loop(doos, oorsprong, -1);

  // TS4, MH4: één losse bak heet "Losse bak"; meer soorten krijgen een nummer
  const bakId = (k: number) => `${bakken[k]!.schuif ? "schuifbak" : "losseBak"}${bakken.length > 1 ? k + 1 : ""}`;
  const gastId = (g: number) => (g < 0 ? "bak" : bakId(g));

  const uit: ModuleDelen = { karton: [], blokken: [], bekleding: [], segmenten: {}, band: [], plan: { bakken: [], steunen: [], cellen } };

  // 2. steunen (MR2, MR12, MR13): beklede stroken tegen de binnenwand, op de beklede bodem
  let stNr = 0;
  steunen.forEach((s) => {
    const id = `steunen.${gastId(s.gast)}.${s.vak}`;
    const soort: SteunSoort = { id, gastheer: gastId(s.gast), vak: s.vak, codes: [], exemplaren: [] };
    const ids: string[] = [];
    // H12.2: elke maat (lengte × hoogte) heeft haar eigen code in de stuklijst: ST1, ST2 …
    const codeVan = new Map<string, string>();
    s.exemplaren.forEach((ex, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const plaatsen: SteunPlaats[] = [];
      const teller = new Map<string, number>();
      ex.steunen.forEach((st) => {
        const maat = `${st.lengte}×${st.hoogte}`;
        if (!codeVan.has(maat)) {
          codeVan.set(maat, `ST${++stNr}`);
          soort.codes.push(`ST${stNr}`);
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
        uit.blokken.push(blokTussen(blok, code, GROEP_STEUN, [o[0] + x0, o[1], o[2] + z0], [o[0] + x1, o[1] + st.hoogte, o[2] + z1]));
        ids.push(blok);
        const richting: Vec3 = st.zijde === "achter" ? [0, 0, -1] : st.zijde === "voor" ? [0, 0, 1] : st.zijde === "links" ? [-1, 0, 0] : [1, 0, 0];
        plaatsen.push({ blok, zijde: st.zijde, richting, niveau: st.niveau, hoogte: st.hoogte, lengte: st.lengte, eigenaar: ex.paden[st.niveau - 1]! });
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
  return uit;
}

/**
 * H27, MR21, MR23, MR24 (OD4, AR2): de onderdelen en samenvoegingen van de modules, na die van de basisdoos.
 * `basisSamen`: de samenvoegingen van de basisdoos met de bak (bak op de kast): die komen vóór "bak passen".
 */
export function modulesBouwplan(r: TemplateResultaat, basis: Bouwplan): Bouwplan {
  const plan = r.modulair;
  if (!plan || (plan.bakken.length === 0 && plan.steunen.length === 0)) return basis;
  const vanBlok = new Map<string, { deel: string; exemplaar: string }>();
  for (const s of plan.steunen) s.exemplaren.forEach((ex, e) => ex.forEach((x) => vanBlok.set(x.blok, { deel: s.id, exemplaar: String(e + 1) })));
  for (const b of plan.bakken) b.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: b.id, exemplaar: String(e + 1) })));
  const def = (id: string, soort: OnderdeelDef["soort"]): OnderdeelDef => ({ id, soort, bij: (z) => vanBlok.get(z.id)?.deel === id, exemplaar: (z) => vanBlok.get(z.id)?.exemplaar ?? "1" });
  // de volgorde (BV1): per gastheer eerst zijn steunen, dan zijn bakken (met hun eigen steunen en bakken)
  const delen: OnderdeelDef[] = [];
  const na = (gast: string) => {
    for (const s of plan.steunen.filter((x) => x.gastheer === gast)) delen.push(def(s.id, "steun"));
    for (const b of plan.bakken.filter((x) => x.gastheer === gast)) {
      delen.push(def(b.id, "bak"));
      na(b.id);
    }
  };
  na("bak");
  const samen: SamenDef[] = [];
  // MR23: steunen plaatsen: lijm, ná binnen bekleden van de gastheer en ná zijn schotten, vóór elke andere samenvoeging
  for (const s of plan.steunen) {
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
      uitleg: { sleutel: `samen.bakPassen.uitleg.${b.schuif ? "schuif" : eerste.opSteunen ? "steunen" : "bodem"}`, waarden: { s } },
    });
  }
  // het deksel van de basisdoos komt als laatste: eerst de bakken erin
  const top = plan.bakken.filter((b) => b.gastheer === "bak").map(passen);
  const basisSamen = basis.samen.map((x) => (x.verbinding === "schuif" && x.delen.includes("deksel") ? { ...x, na: [...(x.na ?? []), ...top] } : x));
  // MR21: de volgorde van de onderdelen: bak, (schotten,) steunen, losse bakken, en dan de rest van de basisdoos (kast, deksel)
  const i = basis.delen.findIndex((d) => d.id === "bak") + 1;
  return { delen: [...basis.delen.slice(0, i), ...delen, ...basis.delen.slice(i)], samen: [...basisSamen, ...samen] };
}
