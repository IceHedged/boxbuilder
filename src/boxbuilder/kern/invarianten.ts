// Bouwplan 0.8.5, stap C (plan AR7): de invarianten van een berekend ontwerp. Elke invariant is een zuivere functie op
// een `TemplateResultaat` (met het bouwplan van zijn template) en geeft een lijst fouten als tekst; leeg = goed. De
// invarianten rekenen niets nieuws uit: ze vergelijken wat de kern al weet (blokken, stuklijst, onderdelen, vlakken,
// bewegingen, buitenmaat). Geen DOM. Alle maten in mm.
import { blokkenInTweeScharnieren, kb5Van } from "./botsing-baan";
import { VOUWSOORT } from "./bekleding/vouwreeks";
import { controleerBotsing } from "./botsing";
import { doos, kruisMetInkeping, overlapMetDozen, overlapVolume, vast } from "./instructie/geometrie";
import { alleBlokken, onderdelenVan } from "./onderdelen";
import { blokMaten, omhulling, schuifMat, transformeer, vormVan, type Blok3D, type Vec3 } from "./ruimte";
import { dekselMaten, eerstSchuiven, losDeksel, standBij, standVan } from "./stand";
import { templateInfo } from "./templates";
import type { TemplateResultaat } from "./templates/type";
import { inv7, type OpeningInRuimte } from "./bouwstenen/opening";
import { openingRuimte, WAND } from "./modulair/bouw";

export const INV_CODES = ["INV1", "INV2", "INV3", "INV4", "INV5", "INV6", "INV7"] as const;
export type InvCode = (typeof INV_CODES)[number];

/** INV1: zoveel volume (mm³) mogen twee kartonblokken delen (afronding van de machine, een raakvlak). */
export const INV_OVERLAP = 0.01;
/** INV3, INV6: maten zijn gelijk binnen deze afstand (mm), zoals de stuklijst (H14, E2). */
export const INV_MAAT = 0.01;

const mm = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");
const raaktNiet = (a: { min: Vec3; max: Vec3 }, b: { min: Vec3; max: Vec3 }) => [0, 1, 2].some((k) => a.max[k]! <= b.min[k]! + 1e-9 || b.max[k]! <= a.min[k]! + 1e-9);

/** Het karton van de template zelf (zonder linnen stroken, sluiting en lusje), in de dichte stand. */
function kartonVan(r: TemplateResultaat): Blok3D[] {
  return r.blokken.filter(vast);
}

/**
 * 27.31, SI1 (0.9.6, V536; V572, voorlopig): "de controles op botsing en buitenmaat rekenen met plaat plus vulling": de
 * vulling (een blok van papier op de klep, het dekseltje of het deksel F) telt als karton in INV1, INV5 en INV6, bij
 * elke basis (KB5 telt haar zelf). Niet in INV3: zij staat onder Hulpmiddelen, niet in de kartonstuklijst. Een ontwerp
 * zonder vulling heeft zo'n blok niet (G22).
 */
function metVulling(r: TemplateResultaat): Blok3D[] {
  return r.blokken.filter((b) => vast(b) || b.code === "vulling");
}

/** SI1: de vulling beweegt met haar plaat mee (`volgt`): zij komt in het scharnier of de lade van die plaat. Zonder vulling: `r` zelf (G22). */
function vullingInBeweging(r: TemplateResultaat): TemplateResultaat {
  const vul = r.blokken.filter((b) => b.code === "vulling" && b.volgt);
  if (vul.length === 0) return r;
  const erbij = (ids: string[]) => [...ids, ...vul.filter((v) => ids.includes(v.volgt!) && !ids.includes(v.id)).map((v) => v.id)];
  return { ...r, ...(r.scharnieren ? { scharnieren: r.scharnieren.map((x) => ({ ...x, blokken: erbij(x.blokken) })) } : {}), ...(r.lades ? { lades: r.lades.map((x) => ({ ...x, blokken: erbij(x.blokken) })) } : {}) };
}

/**
 * INV1: geen twee kartonblokken overlappen in de dichte stand (meer dan 0,01 mm³). BC3b: twee schotten in een kruis
 * met inkepingen grijpen in elkaar; dat is geen overlap.
 */
export function inv1(r: TemplateResultaat): string[] {
  const uit: string[] = [];
  const karton = metVulling(r);
  const dozen = karton.map(doos);
  for (let i = 0; i < karton.length; i++) {
    for (let j = i + 1; j < karton.length; j++) {
      if (raaktNiet(dozen[i]!, dozen[j]!)) continue;
      if (kruisMetInkeping(karton[i]!, karton[j]!)) continue;
      const v = overlapVolume(karton[i]!, karton[j]!);
      if (v > INV_OVERLAP) uit.push(`${karton[i]!.id} en ${karton[j]!.id} overlappen ${mm(v)} mm³`);
    }
  }
  return uit;
}

/**
 * INV2 (OD1): elk blok (ook sluiting, lusje en scharnierstrook) hoort bij precies één onderdeel. Dat vraagt ook: elk
 * blok-id komt één keer voor, en geen blok past bij twee onderdelen van het bouwplan (dan beslist de volgorde).
 */
export function inv2(r: TemplateResultaat): string[] {
  const uit: string[] = [];
  const blokken = alleBlokken(r);
  const telling = new Map<string, number>();
  for (const b of blokken) telling.set(b.id, (telling.get(b.id) ?? 0) + 1);
  for (const [id, n] of telling) if (n > 1) uit.push(`blok-id ${id} komt ${n} keer voor`);
  const { onderdelen } = onderdelenVan(r);
  for (const id of telling.keys()) {
    const bij = onderdelen.filter((o) => o.blokken.includes(id)).map((o) => o.id);
    if (bij.length === 0) uit.push(`blok ${id} hoort bij geen onderdeel`);
    else if (bij.length > 1) uit.push(`blok ${id} hoort bij ${bij.length} onderdelen (${bij.join(", ")})`);
  }
  const plan = templateInfo(r.template).bouwplan(r, r.bekleding);
  for (const b of r.blokken.filter((x) => !x.volgt)) {
    const past = plan.delen.filter((d) => d.bij(b)).map((d) => d.id);
    if (past.length > 1) uit.push(`blok ${b.id} past bij ${past.length} onderdelen van het bouwplan (${past.join(", ")})`);
  }
  return uit;
}

/**
 * INV3: de maten van een blok als plaat: elk paar is een mogelijke (lengte, breedte). Een rechte doos: twee van zijn
 * drie maten. Een prisma (H19.1; een schuine wand van de veelhoekbak, een driehoek): de maat langs zijn as en, per
 * rand van zijn polygoon, de maat langs die rand en de maat loodrecht erop (de omvattende doos zegt bij een schuin
 * prisma niets over de plaat).
 */
function plaatMaten(b: Blok3D): [number, number][] {
  const v = vormVan(b);
  if (!v.prisma) {
    const d = blokMaten(b);
    return [[d[0], d[1]], [d[0], d[2]], [d[1], d[2]]];
  }
  const as = v.max[v.prisma.as] - v.min[v.prisma.as];
  const punten = v.prisma.punten;
  const uit: [number, number][] = [];
  for (let i = 0; i < punten.length; i++) {
    const p = punten[i]!;
    const q = punten[(i + 1) % punten.length]!;
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (l < 1e-9) continue;
    const e: [number, number] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
    const bereik = (f: (x: [number, number]) => number) => Math.max(...punten.map(f)) - Math.min(...punten.map(f));
    const langs = bereik((x) => x[0] * e[0] + x[1] * e[1]);
    const dwars = bereik((x) => -x[0] * e[1] + x[1] * e[0]);
    uit.push([as, langs], [as, dwars], [langs, dwars]);
  }
  return uit;
}

/** INV3: past dit blok bij deze regel? Een paar van zijn maten is de lengte en de breedte (exact of afgerond, H1.1). */
function pastBij(b: Blok3D, p: TemplateResultaat["karton"][number]): boolean {
  if (b.code !== p.code) return false;
  const is = (w: number, k: "lengte" | "breedte") => Math.abs(w - p[k]) < INV_MAAT || Math.abs(w - p.exact[k]) < INV_MAAT;
  return plaatMaten(b).some(([m, n]) => (is(m, "lengte") && is(n, "breedte")) || (is(n, "lengte") && is(m, "breedte")));
}

/**
 * INV3 (H14): elke regel van de kartonstuklijst heeft blokken, en het aantal klopt. En andersom (AR7): elk
 * kartonblok hoort bij een regel. Een blok hoort bij de eerste regel met zijn code en zijn maten.
 */
export function inv3(r: TemplateResultaat): string[] {
  const uit: string[] = [];
  // H30, OP7 (stap I): de blokken van een plaat met een gat of uitsparing (`stuk`) zijn samen één plaat
  const stukken = new Map<string, Blok3D[]>();
  const karton: Blok3D[] = [];
  for (const b of kartonVan(r)) {
    if (!b.stuk) karton.push(b);
    else stukken.set(b.stuk, [...(stukken.get(b.stuk) ?? []), b]);
  }
  for (const [id, delen] of stukken) {
    const h = omhulling(delen);
    // H27.27, VV4, V386: de bolle stukken van een plaat met een vrij gat (`${id}-v…`) zijn samen de rechte plaat
    if (delen.every((d) => d.id.startsWith(`${id}-v`))) {
      const { prisma: _p, ...plaat } = delen[0]!;
      void _p;
      karton.push({ ...plaat, id, min: h.min, max: h.max });
    } else karton.push({ ...delen[0]!, id, min: h.min, max: h.max });
  }
  const telling = new Map<number, number>();
  for (const b of karton) {
    const i = r.karton.findIndex((p) => pastBij(b, p));
    if (i < 0) {
      const d = blokMaten(b);
      uit.push(`blok ${b.id} (${b.code}, ${mm(d[2])} × ${mm(d[1])} × ${mm(d[0])}) heeft geen regel in de stuklijst`);
    } else telling.set(i, (telling.get(i) ?? 0) + 1);
  }
  r.karton.forEach((p, i) => {
    const n = telling.get(i) ?? 0;
    const regel = `regel ${p.code} (${mm(p.lengte)} × ${mm(p.breedte)}, ${p.aantal} ×)`;
    if (n === 0 && p.aantal > 0) uit.push(`${regel} heeft geen blok`);
    else if (n !== p.aantal) uit.push(`${regel} heeft ${n} blokken`);
  });
  return uit;
}

/**
 * INV4 (H15.3, VR6): elk bekledingsvlak heeft een type met een recept (de fasedefinitie in `VOUWSOORT`; de handleiding
 * leest dezelfde lijst), en hoort bij een onderdeel of een samenvoeging (anders krijgt het geen stap).
 */
export function inv4(r: TemplateResultaat): string[] {
  const uit: string[] = [];
  for (const v of r.bekleding) if (!Object.hasOwn(VOUWSOORT, v.type)) uit.push(`vlak ${v.id}: het type ${v.type} heeft geen recept`);
  const { fouten } = onderdelenVan(r);
  for (const f of fouten) if (f.startsWith("vlak ")) uit.push(`${f.replace(" zonder onderdeel", "")} hoort bij geen onderdeel`);
  return uit;
}

/** INV5: de stap (mm) waarmee een lade of een deksel langs zijn baan gaat. */
const BAAN_STAP = 1;

/** INV5: schuift `actie` zonder botsen `afstand` langs `richting`? Geeft de eerste botsing. */
function baanFout(actie: Blok3D[], rest: Blok3D[], richting: Vec3, afstand: number): string | undefined {
  if (actie.length === 0 || afstand <= 0) return undefined;
  // alleen wat in de baan ligt; een paar dat in de dichte stand al overlapt, is een fout van INV1, niet van de baan
  const h = omhulling(actie);
  const baan = { min: h.min.map((w, i) => Math.min(w, w + richting[i]! * afstand)) as Vec3, max: h.max.map((w, i) => Math.max(w, w + richting[i]! * afstand)) as Vec3 };
  const paren: [Blok3D, Blok3D][] = [];
  for (const b of rest) {
    if (raaktNiet(baan, doos(b))) continue;
    for (const a of actie) if (!kruisMetInkeping(a, b) && overlapVolume(a, b) <= INV_OVERLAP) paren.push([a, b]);
  }
  if (paren.length === 0) return undefined;
  const dozen = new Map(paren.map(([, b]) => [b, doos(b)] as const));
  const n = Math.max(2, Math.ceil(afstand / BAAN_STAP));
  for (let i = 1; i <= n; i++) {
    const d = (afstand * i) / n;
    const m = schuifMat([richting[0] * d, richting[1] * d, richting[2] * d]);
    // V427: elk blok van de actie één keer per stap verschoven en zijn doos één keer berekend (niet per paar); de dozen
    // van de rest één keer voor de hele baan. `overlapMetDozen` is `overlapVolume` met die dozen: dezelfde uitkomst,
    // dezelfde paren in dezelfde volgorde.
    const verschoven = new Map<Blok3D, [Blok3D, { min: Vec3; max: Vec3 }]>();
    const naar = (a: Blok3D) => {
      let v = verschoven.get(a);
      if (!v) {
        const t = transformeer(a, m);
        v = [t, doos(t)];
        verschoven.set(a, v);
      }
      return v;
    };
    for (const [a, b] of paren) {
      const [t, dt] = naar(a);
      if (overlapMetDozen(t, b, dt, dozen.get(b)!) > INV_OVERLAP) return `${a.id} raakt ${b.id} na ${mm(d)} mm`;
    }
  }
  return undefined;
}

/**
 * INV5: elke beweging heeft een vrije baan van dicht naar open (AZ4: de stand bij t = 1, `standBij`).
 * - Scharnier (H17.6, KB1–KB4, `kern/botsing.ts`): de botsingscontrole van de app vindt niets, met alle kleppen
 *   tegelijk open (KB4 "samen") en met één klep open (KB4 "apart"); per graad, tolerantie 0,3 mm. Een lade die eerst
 *   uitschuift (D7: de kappen) staat uit; een andere lade of een deksel dat schuift telt niet mee (M10). Zoals in
 *   `controleerBotsing` telt een scharnier met een ouder (chitsu: een klep aan een klep) niet mee.
 * - Lade (ook de kappen van D7 en het deksel van de bakkentoren): langs haar richting tot haar open stand, in stappen
 *   van 1 mm. De scharnieren staan dan open (een lade achter een deur of een klep: eerst de deur), behalve als de lade
 *   eerst schuift (`eerstSchuiven`).
 * - Los deksel (TK9): recht omhoog tot het vrij is van bak en kraag; daarna hangt het 5 mm boven alles.
 * - MR29 (bouwplan 0.8.6): een klep of dekseltje van een module beweegt na het deksel of de kast van de basisdoos: het
 *   losse deksel is dan weg, de kast staat open.
 */
export function inv5(r: TemplateResultaat): string[] {
  // 27.31, RP4 (0.9.6, V519): een beweging met fasen (de nieuwe basissen) loopt door KB5: de hele baan in de ruimte. De
  // oude ontwerpen (zonder fasen) lopen door de code hieronder, zoals vóór 0.9.6 (G22, G23)
  const baan = kb5Van(r);
  // RP3, KB1 (V518): elk blok in ten hoogste één scharnier; KB5 rekent per blok met één scharnier
  if (baan) return [...blokkenInTweeScharnieren(r).map((x) => `KB1: blok ${x.blok} staat in twee scharnieren (${x.scharnieren.join(" en ")})`), ...baan.map((b) => `${b.deel}: ${b.a} en ${b.b} botsen (${mm(b.diep)} mm, bij ${mm(b.bij * 100)} %)`)];
  const uit: string[] = [];
  // SI1: plaat plus vulling
  r = vullingInBeweging(r);
  const karton = metVulling(r);
  const open = standBij(r, 1);
  const lades = r.lades ?? [];
  const losIds = new Set(losDeksel(r));
  // SI1: de vulling op het losse deksel F gaat met het deksel mee
  for (const b of karton) if (b.code === "vulling" && b.volgt && losIds.has(b.volgt)) losIds.add(b.id);
  // scharnieren
  if ((r.scharnieren?.length ?? 0) > 0) {
    // MR29: het losse deksel is weg voordat een klep van een module opengaat
    const weg = new Set<string>(losIds);
    const verschoven = new Map<string, Vec3>();
    for (const l of lades) {
      if (!l.botsing) {
        for (const id of [...l.blokken, ...(l.tegen ?? [])]) weg.add(id);
        continue;
      }
      const s = (open.lades[l.id] ?? 0) * l.afstand;
      for (const id of l.blokken) verschoven.set(id, [l.richting[0] * s, l.richting[1] * s, l.richting[2] * s]);
      for (const id of l.tegen ?? []) verschoven.set(id, [-l.richting[0] * s, -l.richting[1] * s, -l.richting[2] * s]);
    }
    const blokken = karton.filter((b) => !weg.has(b.id)).map((b) => (verschoven.has(b.id) ? transformeer(b, schuifMat(verschoven.get(b.id)!)) : b));
    const res = controleerBotsing(blokken, r.scharnieren!);
    const gemeld = new Set<string>();
    for (const [id, b] of [...Object.entries(res.samen), ...Object.entries(res.apart)]) {
      const paar = [id, b.met].sort().join(" en ");
      if (gemeld.has(paar)) continue;
      gemeld.add(paar);
      uit.push(`scharnier ${b.scharnier}: ${paar} botsen bij ${mm(b.hoek)}°`);
    }
  }
  // lades
  if (lades.length > 0) {
    // MR29, V119 (stap M, MT12): lades en deurtjes zijn onafhankelijk: een deurtje (van een andere cel) blijft dicht
    const deurtjesDicht = Object.fromEntries((r.scharnieren ?? []).filter((s) => s.id.startsWith("deurtje.")).map((s) => [s.id, 0]));
    const stand = { open: eerstSchuiven(r) ? 0 : 1, lades: {}, deksel: 0, scharnieren: deurtjesDicht };
    const nuAlle = (r.scharnieren?.length ?? 0) > 0 && stand.open > 0 ? standVan(r, stand, karton) : karton;
    // MR29: een dekseltje gaat omhoog als het deksel weg is en de kast open staat
    const naDeksel = (r.scharnieren?.length ?? 0) > 0 ? standVan(r, { ...stand, open: 1 }, karton) : karton;
    // LN2, B5 (0.9.5): een losse bak met een lade (`bak.<pad>`) gaat omhoog met zijn inhoud en de lade dicht, als het
    // deksel weg is en de kast open staat; de lade (`naBak`) schuift uit als de bak boven is
    const metLade = (id: string) => lades.filter((x) => x.naBak === id).flatMap((x) => x.blokken);
    const bakBoven = (id: string): Blok3D[] => {
      const bak = lades.find((x) => x.id === id);
      const ids = new Set([...(bak?.blokken ?? []), ...metLade(id)]);
      const d = bak ? (open.lades[bak.id] ?? 0) * bak.afstand : 0;
      const m = bak ? schuifMat([bak.richting[0] * d, bak.richting[1] * d, bak.richting[2] * d]) : undefined;
      return naDeksel.filter((b) => !losIds.has(b.id)).map((b) => (m && ids.has(b.id) ? transformeer(b, m) : b));
    };
    const bakIds = new Set(lades.flatMap((x) => (x.naBak ? [x.naBak] : [])));
    for (const l of lades) {
      const afstand = (open.lades[l.id] ?? 0) * l.afstand;
      const heen = new Set(bakIds.has(l.id) ? [...l.blokken, ...metLade(l.id)] : l.blokken);
      const terug = new Set(l.tegen ?? []);
      const nu = l.naBak ? bakBoven(l.naBak) : l.naDeksel || bakIds.has(l.id) ? naDeksel.filter((b) => !losIds.has(b.id)) : nuAlle;
      const rest = nu.filter((b) => !heen.has(b.id) && !terug.has(b.id));
      const fout =
        baanFout(nu.filter((b) => heen.has(b.id)), rest, l.richting, afstand) ??
        baanFout(nu.filter((b) => terug.has(b.id)), rest, [-l.richting[0], -l.richting[1], -l.richting[2]], afstand);
      if (fout) uit.push(`lade ${l.id}: ${fout}`);
    }
  }
  // los deksel
  const los = losIds;
  const dm = los.size > 0 ? dekselMaten(r) : null;
  if (dm) {
    const fout = baanFout(karton.filter((b) => los.has(b.id)), karton.filter((b) => !los.has(b.id)), [0, 1, 0], dm.optil);
    if (fout) uit.push(`los deksel: ${fout} omhoog`);
  }
  return uit;
}

/**
 * INV6: alle kartonblokken liggen binnen de buitenmaat van de gesloten doos: hun omhulling is langs geen as groter
 * (x = lengte, y = hoogte, z = breedte). FP1 (0.9.5): behalve de frontplaat in haar dikte (zij steekt uit zoals de knop).
 */
export function inv6(r: TemplateResultaat): string[] {
  const uit: string[] = [];
  // FP1, V449 (0.9.5): de frontplaat ligt óp de wand en steekt d + 2p voor de wand uit, zoals de knop (GP4; die is van
  // papier en telt hier niet mee): de buitenmaat van de doos blijft die van het karton. Dwars op haar dikte blijft zij
  // binnen de doos (FP2: binnen de buitenmaat van die kant); dat toetst INV6 apart. Zonder frontplaat: zoals vóór 0.9.5.
  // 27.31, SI3 (0.9.6, V538): het bord van een etiketvak ligt net zo óp de wand of óp de frontplaat (1 + 2p ervoor):
  // dezelfde toets als de frontplaat (dwars op zijn dikte binnen de doos). Zonder etiketvak: zoals vóór 0.9.6.
  const fpIds = new Set([...(r.modulair?.lades ?? []).flatMap((l) => l.exemplaren.flatMap((e) => (e.frontplaat ? [e.frontplaat] : []))), ...r.blokken.filter((b) => b.groep === "etiketvak").map((b) => b.id)]);
  const karton = metVulling(r).filter((b) => !fpIds.has(b.id));
  if (karton.length === 0) return uit;
  const h = omhulling(karton);
  const assen: [string, number, number][] = [
    ["lengte", h.max[0] - h.min[0], r.buitenmaat.lengte],
    ["breedte", h.max[2] - h.min[2], r.buitenmaat.breedte],
    ["hoogte", h.max[1] - h.min[1], r.buitenmaat.hoogte],
  ];
  for (const [naam, blokken, buiten] of assen) if (blokken > buiten + INV_MAAT) uit.push(`${naam}: de blokken meten ${mm(blokken)}, de buitenmaat is ${mm(buiten)}`);
  // FP2: de frontplaat dwars op haar dikte (de twee assen waarin zij het grootst is) binnen het karton van de doos
  for (const b of r.blokken.filter((x) => fpIds.has(x.id))) {
    const maten = [0, 1, 2].map((k) => b.max[k]! - b.min[k]!);
    const dik = maten.indexOf(Math.min(...maten));
    for (const k of [0, 1, 2].filter((k) => k !== dik))
      if (b.min[k]! < h.min[k]! - INV_MAAT || b.max[k]! > h.max[k]! + INV_MAAT) uit.push(`frontplaat ${b.id}: zij steekt buiten de doos (as ${k})`);
  }
  return uit;
}

/**
 * H30, OP9 (besluit V52, stap I): INV7 voor de openingen van een modulaire doos. Een gedeeltelijke opening: het gat in
 * de wandplaat (de blokken met `stuk` = de wand). Een volle opening: de wand tussen de strook onder en de strook boven,
 * over de hele lengte en dikte. Het deel dat erdoor beweegt: de lade van de cel. DT7 (stap J): het deel dat erin draait:
 * het deurtje (zijn scharnier `deurtje.<pad>`), met wat het volgt (lipje, knop).
 */
export function inv7Doos(r: TemplateResultaat): string[] {
  const plan = r.modulair?.openingen ?? [];
  if (plan.length === 0) return [];
  const openingen: OpeningInRuimte[] = [];
  for (const op of plan) {
    // LN1 (0.9.5): een opening in de wand van een losse bak (`gastheer`): de stroken van die wand
    const id = op.gastheer?.blok ?? WAND[op.kant];
    const lade = (r.lades ?? []).find((l) => l.id === op.pad || l.id === `schuif.${op.pad}`); // H27.25, SF4: het schuifdeksel schuift door de lage wand
    const deur = (r.scharnieren ?? []).find((s) => s.id === `deurtje.${op.pad}`);
    const draait = deur ? new Set(deur.blokken) : undefined;
    const delen = lade ? [{ id: lade.id, blokken: lade.blokken }] : deur ? [{ id: deur.id, blokken: r.blokken.filter((b) => draait!.has(b.id) || (b.volgt && draait!.has(b.volgt))).map((b) => b.id) }] : [];
    if (op.gebied && op.soort !== "vol") {
      const ruimte = openingRuimte(r, op);
      if (!ruimte) continue;
      openingen.push({ id: `${op.kant}:${op.pad}`, ...ruimte, delen });
    } else {
      const stroken = r.blokken.filter((b) => b.id === `${id}.boven` || b.id === `${id}.onder`);
      if (stroken.length === 0) continue;
      const h = omhulling(stroken);
      // de onderrand van de wand: die van de strook onder, of (zonder strook onder) z1 onder de strook boven
      const so = stroken.find((b) => b.id === `${id}.onder`);
      const onder = so ? so.min[1] : h.min[1] - op.z1;
      // LK1, V452 (0.9.5): één opening over lades boven elkaar: elke lade beweegt door haar eigen deel
      if (op.lades) {
        for (const x of op.lades) {
          const l = (r.lades ?? []).find((y) => y.id === x.pad);
          openingen.push({ id: `${op.kant}:${x.pad}`, min: [h.min[0], onder + x.z0, h.min[2]], max: [h.max[0], onder + x.z1, h.max[2]], delen: l ? [{ id: l.id, blokken: l.blokken }] : [] });
        }
        continue;
      }
      const min: Vec3 = [h.min[0], onder + op.z0, h.min[2]];
      const max: Vec3 = [h.max[0], onder + op.z1, h.max[2]];
      openingen.push({ id: `${op.kant}:${op.pad}`, min, max, delen });
    }
  }
  return inv7(openingen, r.blokken);
}

export const INVARIANTEN: Record<InvCode, (r: TemplateResultaat) => string[]> = { INV1: inv1, INV2: inv2, INV3: inv3, INV4: inv4, INV5: inv5, INV6: inv6, INV7: inv7Doos };

/** AR7: alle invarianten van een berekend ontwerp; leeg = goed. */
export function invarianten(r: TemplateResultaat, alleen: readonly InvCode[] = INV_CODES): { code: InvCode; fout: string }[] {
  return alleen.flatMap((code) => INVARIANTEN[code](r).map((fout) => ({ code, fout })));
}
