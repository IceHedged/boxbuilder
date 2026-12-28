// H27, LC1–LC9 (bouwplan 0.8.7 HS10, uit modules.ts): de lades in de cellen. Geen DOM.
import { ladeVlakken, vlak, type Bekledingsvlak } from "../../bekleding/vlakken";
import { bouwSchotten, schotDikte, schotHoogte } from "../../bouwstenen/schotten";
import { kortLusje, LUSJE, lusjeEindBoven } from "../../bouwstenen/lade";
import { vakMaten } from "../../bouwstenen/vakindeling";
import { EEN_VAK } from "../../templates/lades";
import { HALVE_MAAN } from "../../bouwstenen/uitsparing";
import { blokTussen, prismaBlok, type Blok3D, type Vec3 } from "../../ruimte";
import { schotBlokken } from "../../templates/gemeen";
import type { SegmentResultaat } from "../../templates/type";
import { naarPlaat, type CelMaten, type RuimteMaten } from "../cellen";
import { plaat } from "../../bouwstenen/karton";
import type { Kant } from "../boom";
import { knopMaat } from "../grepen";
import { knopBlok, maanPlaat, voegKnopToe } from "./greep";
import { GROEP_LADE, type LadeSoort, type ModuleDelen, letter } from "./gedeeld";
import { ladeInkepingen, vangerPast } from "./vanger";

/** LN2, V445 (0.9.5): het voorvoegsel van de beweging van een losse bak met een lade ("bak.<pad>"). */
export const BAK_BEWEGING = "bak.";

/**
 * LN1 (0.9.5): de plaats van de wand per kant in de blokken van een bak. bakBlokken geeft A, B1 (achter), C1 (links), B2
 * (voor), C2 (rechts); stap F (MT53, V456): voor en links stonden verwisseld (de opening lag in de verkeerde wand).
 */
const BAKWAND: Record<Kant, number> = { achter: 1, links: 2, voor: 3, rechts: 4 };

/** LC7: de schuifrichting van een lade per kant (−z = achter). */
const RICHTING: Record<Kant, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], rechts: [1, 0, 0], links: [-1, 0, 0] };

/**
 * H27, LC3–LC9 (bouwplan 0.8.6): de lades in de cellen van de doos. De lade is de bouwsteen van H11.5 (`bouwLade`, in
 * cellen.ts) en staat in de dichte stand met haar front gelijk met de buitenkant van de wand (tf = 0, r = 0), dwars
 * midden in haar cel en in de hoogte midden in haar vak (zoals de romp, H11.4). Gelijke lades zijn één soort (LC8).
 */
export interface LadeCel {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  netto: RuimteMaten["netto"];
}

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/**
 * LC8: gelijke lades zijn één soort. De sleutel: maten, greep, straal, vakindeling, vanger en dikte; LR1–LR3 (0.9.5): en
 * de ruimte, alleen als die er is (G22: de sleutel van een lade zonder ruimte blijft gelijk). B7, FP2 (0.9.5): en de
 * maat en de dikte van de frontplaat, alleen als die er is (twee gelijke lades met verschillende frontplaten zijn twee
 * soorten). LN1 (0.9.5): een lade in een losse bak: en de bak, alleen dan (een lade in een bak en een gelijke in de doos, of
 * in een andere bak, zijn twee soorten).
 */
export function ladeSoorten<C extends { cel: CelMaten }>(cellen: C[]): { sleutel: string; cellen: C[]; id: string }[] {
  const soorten: { sleutel: string; cellen: C[] }[] = [];
  for (const c of cellen) {
    const l = c.cel.lade!;
    const sleutel = `${l.maten.lengte}|${l.maten.hoogte}|${l.maten.diepte}|${l.bron.greep ?? "lusje"}|${l.bron.greep === "halveMaan" ? (l.bron.straal?.waarde ?? HALVE_MAAN) : ""}|${JSON.stringify(l.bron.vakindeling ?? EEN_VAK)}|${JSON.stringify(l.bron.vanger ?? null)}|${l.bron.dikte ?? ""}${l.bron.ruimte ? `|r${JSON.stringify(l.bron.ruimte)}` : ""}${l.frontplaat ? `|f${r6(l.frontplaat.gebied.x1 - l.frontplaat.gebied.x0)}x${r6(l.frontplaat.gebied.y1 - l.frontplaat.gebied.y0)}x${l.frontplaat.dikte}` : ""}${l.bak ? `|b${l.bak.sleutel}` : ""}`;
    const s = soorten.find((x) => x.sleutel === sleutel);
    if (s) s.cellen.push(c);
    else soorten.push({ sleutel, cellen: [c] });
  }
  return soorten.map((s, k) => ({ ...s, id: soorten.length > 1 ? `lade${k + 1}` : "lade" }));
}

/**
 * H27, LC3 (bouwplan 0.8.6): het assenstelsel van een lade in de dichte stand: de voorkant (karton) van de lade = de
 * buitenkant van de wand; dwars midden in de cel (of voor haar opening, OP3); in de hoogte midden in het vak. Lokaal: a
 * dwars (0 … lengte), y omhoog, d van de voorkant naar binnen (0 … diepte). LO1, V623: `terug` legt de voorkant dieper.
 */
export function ladeAssen(c: LadeCel, t: number, p: number): { langsZ: boolean; inwaarts: number; F: number; wereld: (a: number, y: number, d: number) => Vec3 } {
  const cel = c.cel;
  const lc = cel.lade!;
  const l = lc.maten;
  const o = c.oorsprong;
  const kant = lc.kant;
  const langsZ = kant === "voor" || kant === "achter";
  // de voorkant (karton) van de lade = de buitenkant van de wand; dwars midden in de cel; in de hoogte midden in het vak
  // LN1 (0.9.5): in een losse bak de wand van de bak, met zijn dikte
  const tw = lc.bak?.dikte ?? t;
  const F = kant === "voor" ? o[2] + c.netto.breedte + p + tw : kant === "achter" ? o[2] - p - tw : kant === "rechts" ? o[0] + c.netto.lengte + p + tw : o[0] - p - tw;
  const inwaarts = kant === "voor" || kant === "rechts" ? -1 : 1;
  // OP3 (stap I): volgt de lade een smallere opening, dan staat zij midden voor die opening (vak.van)
  const vakVan = lc.vak.van ?? ((langsZ ? cel.netto.lengte : cel.netto.breedte) - lc.vak.lengte) / 2;
  const A0 = (langsZ ? o[0] + cel.x : o[2] + cel.y) + vakVan + (lc.vak.lengte - l.lengte) / 2;
  const y0 = o[1] + cel.vloer + (lc.vak.hoogte - l.hoogte) / 2;
  // LO1 (0.9.6, V623): een lade met een lusje in de ladetoren ligt `terug` achter de wand (F blijft de wand: LG, FP1)
  const Fl = F + inwaarts * (lc.terug ?? 0);
  const wereld = (a: number, y: number, d: number): Vec3 => (langsZ ? [A0 + a, y0 + y, Fl + inwaarts * d] : [Fl + inwaarts * d, y0 + y, A0 + a]);
  return { langsZ, inwaarts, F, wereld };
}

/**
 * LR1, LR3 (bouwplan 0.9, 0.9.5): de hoek van de ruimte van de lade (de netto ruimte op de beklede bodem, de laagste
 * x, y en z) en of haar assen gewisseld zijn: de ruimte heeft x dwars en y in de schuifrichting; bij een lade links of
 * rechts is dwars de z-as van de doos (`wissel`).
 */
export function ladeRuimteHoek(c: LadeCel, t: number, p: number): { hoek: Vec3; wissel: boolean } {
  const lc = c.cel.lade!;
  const l = lc.maten;
  const td = lc.bron.dikte ?? t;
  const { langsZ, wereld } = ladeAssen(c, t, p);
  const a = wereld(td + p, td + p, td + p);
  const b = wereld(l.lengte - td - p, td + p, l.diepte - td - p);
  return { hoek: [Math.min(a[0], b[0]), a[1], Math.min(a[2], b[2])], wissel: !langsZ };
}

/**
 * FP3, BK2: het vlak van het front met de maat van de frontplaat (de lade-maten van ladeVlakken zijn die van de lade).
 * FP3, N10 (0.9.5, herstel na de controle): de hoek van het vel is k = 2 × (12 − d) (plaatMetOmslag): de knip ligt
 * d × √2 van de hoek van de plaat. Die hoekmarge krijgt de zin "Knip de hoeken af" (niet 1,5 × t + 0,5 van de doos).
 */
function frontplaatVlak(v: Bekledingsvlak, f: { lengte: number; hoogte: number; dikte: number }): Bekledingsvlak {
  const e = v.extra!;
  // FP3, BK2, PZ3: de omslag van 12 ligt rondom op de achterkant van de plaat; de rand die om het front van de lade
  // uitsteekt (3 over de opening, FP2) is daarmee bekleed. De achterkant hoort bij dit vlak (de rest ligt op het front).
  const blokken = [...v.blokken, ...v.blokken.map((z) => ({ ...z, zijde: "binnen" as const }))];
  return { ...v, blokken, maat: { ...v.maat, Lo: f.lengte, Ho: f.hoogte }, extra: { ...e, front: { ...e.front!, lengte: f.lengte, hoogte: f.hoogte, tf: f.dikte, frontplaat: true }, lades: (e.lades ?? []).map((x) => ({ ...x, lengte: f.lengte, hoogte: f.hoogte })), hm: f.dikte * Math.SQRT2 } };
}

export function bouwLades(cellen: LadeCel[], uit: ModuleDelen, t: number, p: number): void {
  if (cellen.length === 0) return;
  const ts = schotDikte(t, p);
  const soorten = ladeSoorten(cellen);
  const lades: LadeSoort[] = [];
  soorten.forEach((s, k) => {
    const nr = k + 1;
    const id = s.id;
    const eerste = s.cellen[0]!.cel.lade!;
    const l = eerste.maten;
    const n = s.cellen.length;
    // H27.23, DI1, LC3, V297: de eigen dikte van de lade (bodem, voor- en achterwand, zijwanden); de schotten houden t
    const eigenDikte = eerste.bron.dikte;
    const td = eigenDikte ?? t;
    const metDikte = <T extends object>(x: T): T => (eigenDikte !== undefined ? { ...x, dikte: eigenDikte } : x);
    // GP3, V25, V86: de halve maan in de bovenrand van het front, midden; straal 10 of vrij gegeven. Past zij niet (OP3),
    // dan geen halve maan: de kaderregel (straalPast) meldt het
    const straal = eerste.bron.straal?.waarde ?? HALVE_MAAN;
    const maan = eerste.bron.greep === "halveMaan" ? maanPlaat({ ...l.voorAchter, code: `LH${nr}`, aantal: n }, straal) : undefined;
    // MG22 (bouwplan 0.8.7): met een ladevanger (die past, MG6) is de achterwand een eigen plaat met de inkepingen
    const vanger = eerste.bron.vanger && vangerPast(l.voorAchter, eerste.bron.vanger) ? eerste.bron.vanger : undefined;
    // FP1, FP2, V449 (0.9.5): de frontplaat óp de wand (tf = 0: de lade houdt haar maten), met haar eigen dikte (standaard 3)
    const fp = eerste.frontplaat;
    const codes = { B: `LB${nr}`, V: `LV${nr}`, Z: `LZ${nr}`, ...(maan ? { H: maan.code } : {}), ...(vanger ? { A: `LA${nr}` } : {}), ...(fp ? { F: `LF${nr}` } : {}) };
    // LC9, H11.5: de delen van de lade (ladeDelen), met het nummer van de soort; V105: het front met de halve maan apart
    const voorAchter = (maan ? 1 : 2) - (vanger ? 1 : 0);
    const naamV = maan ? "deel.modulair.LVachter#" : vanger ? "deel.modulair.LVvoor#" : undefined;
    uit.karton.push(
      metDikte({ ...l.bodem, code: codes.B, aantal: n }),
      ...(voorAchter > 0 ? [metDikte({ ...l.voorAchter, code: codes.V, aantal: voorAchter * n, ...(naamV ? { naam: naamV } : {}) })] : []),
      ...(vanger ? [metDikte({ ...l.voorAchter, code: codes.A!, aantal: n, inkepingen: ladeInkepingen(l.voorAchter.lengte, l.voorAchter.breedte, vanger) })] : []),
      metDikte({ ...l.zij, code: codes.Z, aantal: 2 * n }),
      ...(maan ? [metDikte(maan)] : []),
      // FP1: LF met de dikte op de reeks van die dikte (27.23); de maat uit FP2 (al op 0,5)
      ...(fp ? [{ ...plaat(codes.F!, r6(fp.gebied.x1 - fp.gebied.x0), r6(fp.gebied.y1 - fp.gebied.y0), "overig", n), dikte: fp.dikte }] : []),
    );
    // LN1, MR24 (0.9.5): de losse bak waarin de lade staat (de soort van de bak en zijn exemplaar met zijn wanden)
    const bakVan = (pad: string) => {
      for (const b of uit.plan.bakken) {
        const ex = b.exemplaren.find((x) => x.pad === pad);
        if (ex) return { soort: b, ex };
      }
      return undefined;
    };
    const gastBak = eerste.bak ? bakVan(eerste.bak.pad) : undefined;
    const soort: LadeSoort = { id, codes, maten: eerste, exemplaren: [], lusje: (eerste.bron.greep ?? "lusje") === "lusje", ...(eerste.bron.greep === "knop" ? { knop: knopMaat(eerste.bron.knop) } : {}), ...(fp ? { frontplaat: { id: id.replace(/^lade/, "frontplaat"), lengte: r6(fp.gebied.x1 - fp.gebied.x0), hoogte: r6(fp.gebied.y1 - fp.gebied.y0), dikte: fp.dikte } } : {}), ...(gastBak ? { gastheer: gastBak.soort.id } : {}) };
    // LO1, V623 (0.9.6): in de ladetoren het korte lusje, dat op zijn eigen front (of frontplaat) blijft hangen
    if (soort.lusje && eerste.kortLusje) {
      const front = s.cellen.map((c) => {
        const f = c.cel.lade!.frontplaat?.gebied;
        const voet = ladeAssen(c, t, p).wereld(0, 0, 0)[1];
        return { hoogte: l.hoogte, ...(f ? { plaat: { hoogte: r6(f.y1 - f.y0), dikte: c.cel.lade!.frontplaat!.dikte, onder: r6(c.oorsprong[1] + f.y0 - t - p - voet) } } : {}) };
      });
      soort.lusjeMaat = kortLusje(front, td, p);
    }
    const ids: { front: string; voorwand: string; achter: string; zij: [string, string]; bodem: string }[] = [];
    const schotIds: string[] = [];
    let schotPapier: { code: string; lengte: number; breedte: number; aantal: number }[] = [];
    let hsLade = 0;
    s.cellen.forEach((c, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const cel = c.cel;
      const lc = cel.lade!;
      const kant = lc.kant;
      // lokaal: a dwars (0 … lengte), y omhoog, d van de voorkant naar binnen (0 … diepte)
      const { langsZ, inwaarts, F, wereld } = ladeAssen(c, t, p);
      const y0 = wereld(0, 0, 0)[1];
      const blok = (bid: string, code: string, a: [number, number], y: [number, number], d: [number, number]): Blok3D => {
        const p0 = wereld(a[0], y[0], d[0]);
        const p1 = wereld(a[1], y[1], d[1]);
        return { ...blokTussen(bid, code, GROEP_LADE, [Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.min(p0[2], p1[2])], [Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1]), Math.max(p0[2], p1[2])]), segment: cel.pad };
      };
      const L = l.lengte;
      const H = l.hoogte;
      const D = l.diepte;
      // H11.5 (zoals rompBlokken): bodem tussen de wanden, voor- en achterwand over de hele lengte, zijwanden ertussen
      const naam = { B: `${codes.B}${sfx}`, front: maan ? `${maan.code}${sfx}` : `${codes.V}a${sfx}`, achter: codes.A ? `${codes.A}${sfx}` : `${codes.V}b${sfx}`, z1: `${codes.Z}a${sfx}`, z2: `${codes.Z}b${sfx}` };
      // GP3: het front met de halve maan is een prisma met de vorm van de plaat (dwars op de schuifrichting)
      const frontBlok = (): Blok3D => {
        if (!maan?.vorm) return blok(naam.front, codes.V, [0, L], [0, H], [0, td]);
        const as = langsZ ? 2 : 0;
        const punten = maan.vorm.map(([a, y]) => {
          const w = wereld(a, y, 0);
          return (langsZ ? [w[0], w[1]] : [w[1], w[2]]) as [number, number];
        });
        return { ...prismaBlok(naam.front, maan.code, GROEP_LADE, as, punten, F, F + inwaarts * td), segment: cel.pad };
      };
      const eigen = [
        blok(naam.B, codes.B, [td, L - td], [0, td], [td, D - td]),
        frontBlok(),
        blok(naam.achter, codes.A ?? codes.V, [0, L], [0, H], [D - td, D]),
        blok(naam.z1, codes.Z, [0, td], [0, H], [td, D - td]),
        blok(naam.z2, codes.Z, [L - td, L], [0, H], [td, D - td]),
      ];
      uit.blokken.push(...eigen);
      // FP1, FP2: de frontplaat ligt óp de wand (op haar papier, p) en is d dik; in de assen van de wandplaat (x van
      // buiten gezien vanaf de linkerrand, y vanaf de onderrand, zoals de opening)
      const fpc = lc.frontplaat;
      const fpBlok = ((): Blok3D | undefined => {
        if (!fpc) return undefined;
        const g = fpc.gebied;
        const naar = naarPlaat(kant, c.netto, t, p);
        const u = (x: number) => (kant === "voor" || kant === "links" ? x - naar(0) : naar(0) - x);
        const [u0, u1] = [Math.min(u(g.x0), u(g.x1)), Math.max(u(g.x0), u(g.x1))];
        const as = langsZ ? 0 : 2;
        const min: Vec3 = [0, c.oorsprong[1] + g.y0 - t - p, 0];
        const max: Vec3 = [0, c.oorsprong[1] + g.y1 - t - p, 0];
        min[as] = c.oorsprong[as] + u0;
        max[as] = c.oorsprong[as] + u1;
        const [d0, d1] = [F - inwaarts * p, F - inwaarts * (p + fpc.dikte)];
        const diep = langsZ ? 2 : 0;
        min[diep] = Math.min(d0, d1);
        max[diep] = Math.max(d0, d1);
        return { ...blokTussen(`${codes.F}${sfx}`, codes.F!, GROEP_LADE, min, max), segment: cel.pad };
      })();
      if (fpBlok) uit.blokken.push(fpBlok);
      ids.push({ front: fpBlok?.id ?? naam.front, voorwand: naam.front, achter: naam.achter, zij: [naam.z1, naam.z2], bodem: naam.B });
      // LC5, LD1–LD4: de lade is een segment met het pad van haar cel: netto = de bodem − 2p, op de beklede bodem; de
      // schotten H11.2 met hs = de binnenhoogte − p − 1 (LD4); zij schuiven mee met de lade
      const netto = { lengte: l.bodem.lengte - 2 * p, breedte: l.bodem.breedte - 2 * p };
      // LR3 (0.9.5): een lade met een ruimte heeft geen vakindeling van LC5: het segment is de ruimte (haar vakken)
      const vakindeling = lc.bron.ruimte?.vakindeling ?? lc.bron.vakindeling ?? EEN_VAK;
      const maten = vakMaten(vakindeling, netto, ts);
      const hs = schotHoogte(H - td, p);
      hsLade = hs;
      const voet = y0 + td + p;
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
      // GP4, V59: de knop in het midden van het front (zoals het lusje, LT1), op het papier, naar buiten
      // FP1, GP4: met een frontplaat staat de knop midden op de plaat (op haar papier: d + 2p voor het front)
      const knopVoet = fpBlok ? (langsZ ? ([(fpBlok.min[0] + fpBlok.max[0]) / 2, (fpBlok.min[1] + fpBlok.max[1]) / 2, F - inwaarts * (fpc!.dikte + 2 * p)] as Vec3) : ([F - inwaarts * (fpc!.dikte + 2 * p), (fpBlok.min[1] + fpBlok.max[1]) / 2, (fpBlok.min[2] + fpBlok.max[2]) / 2] as Vec3)) : wereld(L / 2, H / 2, -p);
      const knop = soort.knop ? knopBlok(`knop.${naam.front}`, knopVoet, langsZ ? 2 : 0, -inwaarts as 1 | -1, soort.knop, naam.front) : undefined;
      if (knop) uit.blokken.push(knop);
      const knopIds = knop ? [knop.id] : [];
      // LC7: de lade schuift langs haar kant over haar hele diepte; GP1: zonder lusje bij een andere greep
      const fpIds = fpBlok ? [fpBlok.id] : [];
      // LN2, V445 (0.9.5): een lade in een losse bak schuift pas als de bak boven is (volgorde 2): `naBak`
      uit.lades.push({ id: cel.pad, blokken: [...eigen.map((b) => b.id), ...fpIds, ...schotten.map((z) => z.id), ...knopIds], richting: RICHTING[kant], afstand: D, ...(soort.lusje ? (soort.lusjeMaat ? { lusje: soort.lusjeMaat } : {}) : { zonderLusje: true as const }), ...(lc.bak ? { naBak: `${BAK_BEWEGING}${lc.bak.pad}` } : {}), ...(fpBlok || lc.bron.ruimte || cel.ladeGroep ? { vrijVanDeksel: true as const } : {}) });
      soort.exemplaren.push({ pad: cel.pad, kant, blokken: [...eigen.map((b) => b.id), ...knopIds], vak: c.vak, niveau: cel.niveau + 1, vol: lc.vol, ...(fpBlok ? { frontplaat: fpBlok.id } : {}) });
      // LC4, OP2: de wand aan de kant van de lade krijgt de opening
      // LN1, V444 (0.9.5): in een losse bak de wand van de bak (MB of MC; de blokken van de bak: A, B1, B2, C1, C2)
      const inBak = lc.bak ? bakVan(lc.bak.pad) : undefined;
      const gastheer = inBak && lc.bak ? { pad: lc.bak.pad, blok: inBak.ex.blokken[BAKWAND[kant]]!, vlak: inBak.soort.id, dikte: lc.bak.dikte } : undefined;
      // LK1, V452 (0.9.5): lades boven elkaar hebben één opening over alle lades (geen strook ertussen): de onderste lade
      // geeft haar, met de bovenkant en de strook boven van de bovenste; de andere lades van de groep geen
      const groep = cel.ladeGroep;
      const leden = groep ? cellen.filter((x) => x.cel.segment === cel.segment && x.cel.rij === cel.rij && x.cel.vak === cel.vak && x.cel.niveau >= groep.van && x.cel.niveau <= groep.tot).sort((a, b) => a.cel.niveau - b.cel.niveau) : [];
      const bovenste = leden.at(-1)?.cel.lade;
      if (!groep) (uit.plan.openingen ??= []).push({ kant, pad: cel.pad, z0: lc.opening.z0, z1: lc.opening.z1, wand: lc.wand, strookOnder: lc.strookOnder, strookBoven: lc.strookBoven, soort: lc.soort, ...(lc.gebied && !lc.vol ? { gebied: lc.gebied } : {}), ...(gastheer ? { gastheer } : {}) });
      else if (cel.niveau === groep.van) {
        const z1 = bovenste?.opening.z1 ?? lc.opening.z1;
        // INV7, OP9: elke lade beweegt door haar eigen deel van de opening (de ladeplanken liggen ertussen)
        const lades = leden.map((x, i) => ({ pad: x.cel.pad, z0: i === 0 ? lc.opening.z0 : r6(t + p + x.cel.vloer), z1: i === leden.length - 1 ? z1 : r6(t + p + x.cel.vloer + x.cel.lade!.vak.hoogte) }));
        (uit.plan.openingen ??= []).push({ kant, pad: cel.pad, z0: lc.opening.z0, z1, wand: lc.wand, strookOnder: lc.strookOnder, strookBoven: bovenste?.strookBoven ?? lc.strookBoven, soort: lc.soort, lades });
      }
    });
    // H11.5, BK2: de bekleding van de lade (buiten, binnen, front), per exemplaar haar eigen vel (BR1, N56)
    // GP3, BK4 (stap K): de halve maan is een boog in de bovenrand van de voorwand in het buitenvel
    const boog = maan?.uitsparingen?.[0];
    const maanOpening = boog ? [{ wand: "voor" as const, z0: boog.y, z1: boog.y + boog.b, x0: boog.x, x1: boog.x + boog.l, boog: { straal } }] : undefined;
    uit.bekleding.push(
      // BV3, O-096-50 (0.9.7, V679): een lusje zonder frontplaat komt vóór het binnenvel: het papier dekt zijn einden (met een
      // frontplaat komt het lusje na het binnenvel, B8)
      ...ladeVlakken(s.cellen.map((c) => c.cel.lade!.maten), ids, td, fp?.dikte ?? 0, s.cellen.map((c) => (soort.lusje && !fp ? lusjeEindBoven(c.cel.lade!.maten, td, soort.lusjeMaat) : undefined))).map((v) => ({
        ...v,
        id: v.id.replace(/^lade\./, `${id}.`), ...(maanOpening && v.id === "lade.buiten" ? { openingen: maanOpening } : {}),
        // HS9, V109: een opleg op het front (ander frontpapier) krijgt dezelfde boog
        ...(boog && v.id === "lade.front" && v.extra?.front ? { extra: { ...v.extra, front: { ...v.extra.front, boog: { midden: boog.x + boog.l / 2, straal: boog.b } } } } : {}),
      }))
      // H27.23, DI3: de uitslag rekent met de eigen dikte van de lade
      .map((v) => (eigenDikte !== undefined ? { ...v, extra: { ...v.extra, t: eigenDikte } } : v))
      // FP3, BK2, V451 (0.9.5): de frontplaat apart bekleed: omslag 12 rondom, k = 2 × (12 − d); het vel = de plaat + 2 × 12
      .map((v) => (soort.frontplaat && v.id.endsWith(".front") ? frontplaatVlak(v, soort.frontplaat) : v)),
    );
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
      // (V623: in de ladetoren per lengte een regel)
      const lengte = soort.lusjeMaat?.lengte ?? 2 * LUSJE.vrij + 2 * LUSJE.lijm;
      const band = uit.band.find((b) => b.code === "lusje" && b.lengte === lengte);
      if (band) band.aantal += n;
      else uit.band.push({ code: "lusje", lengte, breedte: LUSJE.breedte, aantal: n });
    }
    // GP4: de knop bij de hulpmiddelen
    if (soort.knop) voegKnopToe(uit, soort.knop, n);
    lades.push(soort);
  });
  uit.plan.lades = lades;
}
