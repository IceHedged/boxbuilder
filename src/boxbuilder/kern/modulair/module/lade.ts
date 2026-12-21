// H27, LC1–LC9 (bouwplan 0.8.7 HS10, uit modules.ts): de lades in de cellen. Geen DOM.
import { ladeVlakken, vlak } from "../../bekleding/vlakken";
import { bouwSchotten, schotDikte, schotHoogte } from "../../bouwstenen/schotten";
import { LUSJE } from "../../bouwstenen/lade";
import { vakMaten } from "../../bouwstenen/vakindeling";
import { EEN_VAK } from "../../templates/lades";
import { HALVE_MAAN } from "../../bouwstenen/uitsparing";
import { blokTussen, prismaBlok, type Blok3D, type Vec3 } from "../../ruimte";
import { schotBlokken } from "../../templates/gemeen";
import type { SegmentResultaat } from "../../templates/type";
import { type CelMaten, type RuimteMaten } from "../cellen";
import type { Kant } from "../boom";
import { knopMaat } from "../grepen";
import { knopBlok, maanPlaat, voegKnopToe } from "./greep";
import { GROEP_LADE, type LadeSoort, type ModuleDelen, letter } from "./gedeeld";
import { ladeInkepingen, vangerPast } from "./vanger";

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

/**
 * LC8: gelijke lades zijn één soort. De sleutel: maten, greep, straal, vakindeling, vanger en dikte; LR1–LR3 (0.9.5): en
 * de ruimte, alleen als die er is (G22: de sleutel van een lade zonder ruimte blijft gelijk).
 */
export function ladeSoorten<C extends { cel: CelMaten }>(cellen: C[]): { sleutel: string; cellen: C[]; id: string }[] {
  const soorten: { sleutel: string; cellen: C[] }[] = [];
  for (const c of cellen) {
    const l = c.cel.lade!;
    const sleutel = `${l.maten.lengte}|${l.maten.hoogte}|${l.maten.diepte}|${l.bron.greep ?? "lusje"}|${l.bron.greep === "halveMaan" ? (l.bron.straal?.waarde ?? HALVE_MAAN) : ""}|${JSON.stringify(l.bron.vakindeling ?? EEN_VAK)}|${JSON.stringify(l.bron.vanger ?? null)}|${l.bron.dikte ?? ""}${l.bron.ruimte ? `|r${JSON.stringify(l.bron.ruimte)}` : ""}`;
    const s = soorten.find((x) => x.sleutel === sleutel);
    if (s) s.cellen.push(c);
    else soorten.push({ sleutel, cellen: [c] });
  }
  return soorten.map((s, k) => ({ ...s, id: soorten.length > 1 ? `lade${k + 1}` : "lade" }));
}

/**
 * H27, LC3 (bouwplan 0.8.6): het assenstelsel van een lade in de dichte stand: de voorkant (karton) van de lade = de
 * buitenkant van de wand; dwars midden in de cel (of voor haar opening, OP3); in de hoogte midden in het vak. Lokaal: a
 * dwars (0 … lengte), y omhoog, d van de voorkant naar binnen (0 … diepte).
 */
export function ladeAssen(c: LadeCel, t: number, p: number): { langsZ: boolean; inwaarts: number; F: number; wereld: (a: number, y: number, d: number) => Vec3 } {
  const cel = c.cel;
  const lc = cel.lade!;
  const l = lc.maten;
  const o = c.oorsprong;
  const kant = lc.kant;
  const langsZ = kant === "voor" || kant === "achter";
  // de voorkant (karton) van de lade = de buitenkant van de wand; dwars midden in de cel; in de hoogte midden in het vak
  const F = kant === "voor" ? o[2] + c.netto.breedte + p + t : kant === "achter" ? o[2] - p - t : kant === "rechts" ? o[0] + c.netto.lengte + p + t : o[0] - p - t;
  const inwaarts = kant === "voor" || kant === "rechts" ? -1 : 1;
  // OP3 (stap I): volgt de lade een smallere opening, dan staat zij midden voor die opening (vak.van)
  const vakVan = lc.vak.van ?? ((langsZ ? cel.netto.lengte : cel.netto.breedte) - lc.vak.lengte) / 2;
  const A0 = (langsZ ? o[0] + cel.x : o[2] + cel.y) + vakVan + (lc.vak.lengte - l.lengte) / 2;
  const y0 = o[1] + cel.vloer + (lc.vak.hoogte - l.hoogte) / 2;
  const wereld = (a: number, y: number, d: number): Vec3 => (langsZ ? [A0 + a, y0 + y, F + inwaarts * d] : [F + inwaarts * d, y0 + y, A0 + a]);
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
    const codes = { B: `LB${nr}`, V: `LV${nr}`, Z: `LZ${nr}`, ...(maan ? { H: maan.code } : {}), ...(vanger ? { A: `LA${nr}` } : {}) };
    // LC9, H11.5: de delen van de lade (ladeDelen), met het nummer van de soort; V105: het front met de halve maan apart
    const voorAchter = (maan ? 1 : 2) - (vanger ? 1 : 0);
    const naamV = maan ? "deel.modulair.LVachter#" : vanger ? "deel.modulair.LVvoor#" : undefined;
    uit.karton.push(
      metDikte({ ...l.bodem, code: codes.B, aantal: n }),
      ...(voorAchter > 0 ? [metDikte({ ...l.voorAchter, code: codes.V, aantal: voorAchter * n, ...(naamV ? { naam: naamV } : {}) })] : []),
      ...(vanger ? [metDikte({ ...l.voorAchter, code: codes.A!, aantal: n, inkepingen: ladeInkepingen(l.voorAchter.lengte, l.voorAchter.breedte, vanger) })] : []),
      metDikte({ ...l.zij, code: codes.Z, aantal: 2 * n }),
      ...(maan ? [metDikte(maan)] : []),
    );
    const soort: LadeSoort = { id, codes, maten: eerste, exemplaren: [], lusje: (eerste.bron.greep ?? "lusje") === "lusje", ...(eerste.bron.greep === "knop" ? { knop: knopMaat(eerste.bron.knop) } : {}) };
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
      ids.push({ front: naam.front, voorwand: naam.front, achter: naam.achter, zij: [naam.z1, naam.z2], bodem: naam.B });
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
      const knop = soort.knop ? knopBlok(`knop.${naam.front}`, wereld(L / 2, H / 2, -p), langsZ ? 2 : 0, -inwaarts as 1 | -1, soort.knop, naam.front) : undefined;
      if (knop) uit.blokken.push(knop);
      const knopIds = knop ? [knop.id] : [];
      // LC7: de lade schuift langs haar kant over haar hele diepte; GP1: zonder lusje bij een andere greep
      uit.lades.push({ id: cel.pad, blokken: [...eigen.map((b) => b.id), ...schotten.map((z) => z.id), ...knopIds], richting: RICHTING[kant], afstand: D, ...(soort.lusje ? {} : { zonderLusje: true as const }) });
      soort.exemplaren.push({ pad: cel.pad, kant, blokken: [...eigen.map((b) => b.id), ...knopIds], vak: c.vak, niveau: cel.niveau + 1, vol: lc.vol });
      // LC4, OP2: de wand aan de kant van de lade krijgt de opening
      (uit.plan.openingen ??= []).push({ kant, pad: cel.pad, z0: lc.opening.z0, z1: lc.opening.z1, wand: lc.wand, strookOnder: lc.strookOnder, strookBoven: lc.strookBoven, soort: lc.soort, ...(lc.gebied && !lc.vol ? { gebied: lc.gebied } : {}) });
    });
    // H11.5, BK2: de bekleding van de lade (buiten, binnen, front), per exemplaar haar eigen vel (BR1, N56)
    // GP3, BK4 (stap K): de halve maan is een boog in de bovenrand van de voorwand in het buitenvel
    const boog = maan?.uitsparingen?.[0];
    const maanOpening = boog ? [{ wand: "voor" as const, z0: boog.y, z1: boog.y + boog.b, x0: boog.x, x1: boog.x + boog.l, boog: { straal } }] : undefined;
    uit.bekleding.push(
      ...ladeVlakken(s.cellen.map((c) => c.cel.lade!.maten), ids, td, 0).map((v) => ({
        ...v,
        id: v.id.replace(/^lade\./, `${id}.`), ...(maanOpening && v.id === "lade.buiten" ? { openingen: maanOpening } : {}),
        // HS9, V109: een opleg op het front (ander frontpapier) krijgt dezelfde boog
        ...(boog && v.id === "lade.front" && v.extra?.front ? { extra: { ...v.extra, front: { ...v.extra.front, boog: { midden: boog.x + boog.l / 2, straal: boog.b } } } } : {}),
      }))
      // H27.23, DI3: de uitslag rekent met de eigen dikte van de lade
      .map((v) => (eigenDikte !== undefined ? { ...v, extra: { ...v.extra, t: eigenDikte } } : v)),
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
      const band = uit.band.find((b) => b.code === "lusje");
      if (band) band.aantal += n;
      else uit.band.push({ code: "lusje", lengte: 2 * LUSJE.vrij + 2 * LUSJE.lijm, breedte: LUSJE.breedte, aantal: n });
    }
    // GP4: de knop bij de hulpmiddelen
    if (soort.knop) voegKnopToe(uit, soort.knop, n);
    lades.push(soort);
  });
  uit.plan.lades = lades;
}
