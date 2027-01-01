// 27.35 (0.9.12, fase D; hoofdstuk 8 en 10 van het plan): de voorbeelden van de opbouw als ontwerpen voor de matrix: elk
// voorbeeld in de drie maten van D2 (alle invoer × 0,8, × 1 en × 1,3), en de controles die elk ontwerp moet doorstaan:
// elk kartonblok een plaat in de stuklijst, en geen twee rompen door elkaar in een stand. Een eigen lijst: de matrix van
// de meetlat (tests/helpers/matrix-096.ts) en haar hashes blijven zoals zij zijn.
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { kb5Van, overlapDiepte } from "../../src/boxbuilder/kern/botsing-baan";
import { maakCricut, STANDAARD_KEUZES } from "../../src/boxbuilder/kern/cricut";
import { invarianten } from "../../src/boxbuilder/kern/invarianten";
import { uitElkaar } from "../../src/boxbuilder/kern/modulair/plaats";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { omhulling, vormVan, type Blok3D, type Vec3 } from "../../src/boxbuilder/kern/ruimte";
import { standVan } from "../../src/boxbuilder/kern/stand";
import type { TemplateResultaat } from "../../src/boxbuilder/kern/templates/type";
import { boorgaten, boorgatenInBlokken, boorgatTelling, type BoorgatInBlok } from "../../src/boxbuilder/vormen/zwenk/boorgaten";
import { zwenkStand, type ZwenkStand } from "../../src/boxbuilder/vormen/zwenk/regels";
import { VOORBEELDEN_OPBOUW } from "../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { MAATVARIANTEN, schaal, type Compositie } from "./composities";

/** Hoofdstuk 10: elk voorbeeld van de opbouw in drie maten, altijd in dezelfde volgorde (`opbouw-<voorbeeld>@<maat>`). */
export function matrixOpbouw(): Compositie[] {
  return VOORBEELDEN_OPBOUW.flatMap((v) => {
    const kaart = `opbouw-${v.id}`;
    return MAATVARIANTEN.map((m) => ({ id: `${kaart}@${m.id}`, kaart, variant: m.id, maak: () => schaal(vulBekleding({ ...v.ontwerp(), naam: kaart }), m.factor) }));
  });
}

/** RP5: de kartonblokken waarvan de code niet in de stuklijst staat (leeg = elk blok heeft een plaat). */
export function blokkenZonderPlaat(r: Pick<TemplateResultaat, "blokken" | "karton">): string[] {
  const codes = new Set(r.karton.map((k) => k.code));
  return r.blokken.filter((b) => b.materiaal === "karton" && !codes.has(b.code)).map((b) => `${b.id} (${b.code})`);
}

/** De standen van de proef: de vier standen van de zwenkbakken, en "Uit elkaar" op alles open. */
export const STANDEN_OPBOUW = ["dicht", "half", "open", "allesOpen", "uitElkaar"] as const;
export type StandOpbouw = (typeof STANDEN_OPBOUW)[number];

/** De blokken in een stand van de proef (MU9: "Uit elkaar" tilt elke losse romp en elke losse bak, op alles open). */
export function blokkenInStand(r: TemplateResultaat, stand: StandOpbouw): Blok3D[] {
  const s: ZwenkStand = stand === "uitElkaar" ? "allesOpen" : stand;
  const nu = standVan(r, zwenkStand(r, s));
  return stand === "uitElkaar" ? uitElkaar(r, nu, 1) : nu;
}

/** De romp van een blok: het voorvoegsel van haar id ("" = de doos). De armen horen bij hun bak. */
const rompVan = (id: string): string => (id.includes("~") ? id.slice(0, id.indexOf("~")) : "");

/**
 * BN1, RP4: de paren kartonblokken van twee verschillende rompen die in deze stand door elkaar staan (dieper dan `grens`
 * mm). Binnen één romp toetst INV1 de dichte stand en KB5 de baan.
 */
export function doorElkaar(r: TemplateResultaat, stand: StandOpbouw, grens = 0.05): string[] {
  const karton = blokkenInStand(r, stand).filter((b) => b.materiaal === "karton");
  const uit: string[] = [];
  for (let i = 0; i < karton.length; i++) {
    for (let j = i + 1; j < karton.length; j++) {
      const [a, b] = [karton[i]!, karton[j]!];
      if (rompVan(a.id) === rompVan(b.id)) continue;
      if ([0, 1, 2].some((k) => a.min[k]! >= b.max[k]! - grens || b.min[k]! >= a.max[k]! - grens)) continue;
      const d = overlapDiepte(a, b, grens);
      if (d > 0) uit.push(`${stand}: ${a.id} en ${b.id} ${Math.round(d * 100) / 100} mm door elkaar`);
    }
  }
  return uit;
}

const PLAT_MIN = 1e-6;
const rond = (x: number) => Math.round(x * 100) / 100 + 0;
/** Een punt van het geheel in de eigen assen van een blok (een gedraaid blok: terug door zijn matrix, een draai en een schuif). */
function inVorm(b: Blok3D, p: Vec3): Vec3 {
  const m = vormVan(b).matrix;
  const d = [p[0] - m[3], p[1] - m[7], p[2] - m[11]] as const;
  return [0, 1, 2].map((k) => m[k]! * d[0] + m[4 + k]! * d[1] + m[8 + k]! * d[2]) as Vec3;
}

/** AK1, AT5: elk draaipunt van het geheel: het punt (dicht), en de twee delen die het verbindt (de arm of de strip, en de romp: haar voorvoegsel). */
function draaipunten(r: TemplateResultaat): { punt: Vec3; lagen: string[]; romp: string; naam: string }[] {
  const plan = r.modulair!.zwenk!;
  const voorVan = (romp: string) => [...plan.bakken, ...(plan.anderen ?? [])].find((x) => x.romp === romp)?.voor ?? "";
  return [
    ...plan.bakken.flatMap((b) => b.armen.flatMap((a) => [{ punt: a.inDoos, lagen: a.blokken, romp: voorVan(b.maten?.ouder ?? ""), naam: `${a.scharnier} onder` }, { punt: a.inBak, lagen: a.blokken, romp: b.voor, naam: `${a.scharnier} boven` }])),
    ...(plan.trappen ?? []).flatMap((x) => x.strips.flatMap((s) => s.punten.map((punt, i) => ({ punt, lagen: s.blokken, romp: voorVan([x.ouder, ...x.rompen][i]!), naam: `${s.scharnier} ${i}` })))),
  ];
}

/**
 * BO7, BO8, AK3 (hoofdstuk 10 en 15.5): elk draaipunt heeft precies één boorgat in elk deel dat de splitpen raakt: elke laag van
 * haar arm, en de wand van de romp; op dezelfde plaats als in 3D (± 0,01); in een wand ten minste 12 van elke beklede rand en
 * 12 van elk ander gat; een andere plaat met dezelfde code heeft dezelfde gaten of hun spiegelbeeld. Zelf nagerekend uit de
 * blokken, zonder de functies van de vorm. Zonder boren: alleen dat elk draaipunt in een wand en in zijn arm ligt.
 */
export function gatFouten(r: TemplateResultaat): string[] {
  const uit: string[] = [];
  const karton = r.blokken.filter((b) => b.materiaal === "karton");
  const perId = new Map(karton.map((b) => [b.id, b]));
  const alle = boorgatenInBlokken(r);
  const boren = r.modulair!.zwenk!.gaten === "boren";
  const punten = draaipunten(r);
  let verwacht = 0;
  /** De plaat van een blok: alle blokken met hetzelfde `stuk` van dezelfde romp (een wand met een opening). */
  const plaatVan = (b: Blok3D) => omhulling(b.stuk ? karton.filter((x) => x.stuk === b.stuk && rompVan(x.id) === rompVan(b.id)) : [b]);
  for (const d of punten) {
    const kant = Math.sign(d.punt[2]);
    const arm = d.lagen.map((id) => perId.get(id)!);
    // de splitpen gaat van de buitenkant van de arm door de wand van de romp: elk kartonblok daartussen wordt geraakt
    const buiten = Math.max(...arm.flatMap((b) => [Math.abs(b.min[2]), Math.abs(b.max[2])]));
    const wand = karton.filter((b) => b.groep === "bak" && (d.romp === "" ? !b.id.includes("~") : b.id.startsWith(d.romp)) && Math.sign(b.min[2] + b.max[2]) === kant && b.max[0] - b.min[0] > b.max[2] - b.min[2]);
    const wandBinnen = Math.max(...wand.map((b) => Math.min(Math.abs(b.min[2]), Math.abs(b.max[2]))));
    // (ZO8: onder een kap ligt de arm binnen de wand: dan van de binnenkant van de arm tot de buitenkant van de wand)
    const binnen = Math.min(wandBinnen, ...arm.flatMap((b) => [Math.abs(b.min[2]), Math.abs(b.max[2])]));
    const buitenste = Math.max(buiten, ...wand.flatMap((b) => [Math.abs(b.min[2]), Math.abs(b.max[2])]));
    const geraakt = karton.filter((b) => {
      const z = [b.min[2] * kant, b.max[2] * kant].sort((p, q) => p - q) as [number, number];
      if (z[1] <= binnen + PLAT_MIN || z[0] >= buitenste - PLAT_MIN) return false;
      const [v, q] = [vormVan(b), inVorm(b, d.punt)];
      return [0, 1].every((k) => q[k]! > v.min[k]! + PLAT_MIN && q[k]! < v.max[k]! - PLAT_MIN);
    });
    if (geraakt.length !== d.lagen.length + 1 || !d.lagen.every((id) => geraakt.some((b) => b.id === id))) uit.push(`${d.naam}: raakt ${geraakt.map((b) => b.id).join(", ") || "niets"}`);
    verwacht += geraakt.length;
    const inWand = geraakt.find((b) => b.groep === "bak");
    if (inWand) {
      const k = plaatVan(inWand);
      // (het papier telt mee: 12 van de beklede rand is 11,8 van het karton)
      const rand = Math.min(d.punt[0] - k.min[0], k.max[0] - d.punt[0], d.punt[1] - k.min[1], k.max[1] - d.punt[1]) + 0.2;
      if (rand < 12 - 0.01) uit.push(`${d.naam}: ${rond(rand)} van de rand van ${inWand.id}`);
    }
    for (const b of boren ? geraakt : []) {
      const gaten = alle.filter((g) => g.blok === b.id || (b.stuk !== undefined && perId.get(g.blok)?.stuk === b.stuk && rompVan(g.blok) === rompVan(b.id)));
      const k = b.groep === "bak" ? plaatVan(b) : vormVan(b);
      const q = b.groep === "bak" ? d.punt : inVorm(b, d.punt);
      // van buiten gezien: een voorwand telt vanaf links, een achterwand vanaf rechts; een arm mag van beide einden geteld zijn
      const op = (links: boolean) => gaten.filter((g) => Math.abs((links ? k.min[0] + g.x : k.max[0] - g.x) - q[0]) <= 0.01 && Math.abs(k.min[1] + g.y - q[1]) <= 0.01).length;
      const n = b.groep === "bak" ? op(kant > 0) : op(true) === 1 ? 1 : op(false);
      if (n !== 1) uit.push(`${d.naam}: ${n} gaten in ${b.id}`);
    }
  }
  if (boren && alle.length !== verwacht) uit.push(`${alle.length} gaten voor ${verwacht} doorgangen`);
  // AK3: 12 tussen twee draaipunten in één wand
  for (const [i, a] of punten.entries()) for (const b of punten.slice(i + 1)) if (a.romp === b.romp && Math.sign(a.punt[2]) === Math.sign(b.punt[2]) && Math.hypot(a.punt[0] - b.punt[0], a.punt[1] - b.punt[1]) < 12 - 0.01) uit.push(`${a.naam} en ${b.naam}: ${rond(Math.hypot(a.punt[0] - b.punt[0], a.punt[1] - b.punt[1]))} van elkaar`);
  // BO8: één lijst per code
  const lijsten = boorgaten(r) ?? {};
  const perBlok = new Map<string, BoorgatInBlok[]>();
  for (const g of alle) perBlok.set(g.blok, [...(perBlok.get(g.blok) ?? []), g]);
  const vorm = (x: readonly { x: number; y: number }[]) => x.map((g) => `${rond(g.x)},${rond(g.y)}`).sort().join(" ");
  for (const lijst of perBlok.values()) {
    const code = lijst[0]!.code;
    const lengte = r.karton.find((k) => k.code === code)!.lengte;
    const goed = [vorm(lijsten[code]!), vorm(lijsten[code]!.map((g) => ({ x: lengte - g.x, y: g.y })))];
    // (een arm heeft één gat op elk eind: de plaat is op 0,5 afgerond)
    if (perId.get(lijst[0]!.blok)?.groep === "bak" ? !goed.includes(vorm(lijst)) : lijst.length !== lijsten[code]!.length) uit.push(`${code}: andere gaten in ${lijst[0]!.blok}: ${vorm(lijst)} in plaats van ${goed[0]}`);
  }
  return [...new Set(uit)];
}

/** RP5, FA3: geen twee verschillende platen met dezelfde code: één regel per code in de stuklijst, en elk blok met die code heeft haar maat. */
export function codeFouten(r: TemplateResultaat): string[] {
  const uit: string[] = [];
  const per = new Map<string, { lengte: number; breedte: number }>();
  for (const k of r.karton) {
    const al = per.get(k.code);
    if (al) uit.push(`${k.code}: twee regels, ${al.lengte} × ${al.breedte} en ${k.lengte} × ${k.breedte}`);
    else per.set(k.code, k);
  }
  const delen = new Map<string, Blok3D[]>();
  for (const b of r.blokken) if (b.materiaal === "karton") delen.set(`${rompVan(b.id)}|${b.stuk ?? b.id}`, [...(delen.get(`${rompVan(b.id)}|${b.stuk ?? b.id}`) ?? []), b]);
  for (const lijst of delen.values()) {
    const plaat = per.get(lijst[0]!.code);
    if (!plaat) continue;
    const v = lijst.length === 1 ? vormVan(lijst[0]!) : omhulling(lijst);
    const maten = [0, 1, 2].map((k) => v.max[k]! - v.min[k]!).sort((a, b) => b - a);
    const [l, b] = [Math.max(plaat.lengte, plaat.breedte), Math.min(plaat.lengte, plaat.breedte)];
    if (Math.abs(maten[0]! - l) > 0.51 || Math.abs(maten[1]! - b) > 0.51) uit.push(`${lijst[0]!.code}: ${lijst[0]!.id} is ${rond(maten[0]!)} × ${rond(maten[1]!)}, de plaat ${l} × ${b}`);
  }
  return uit;
}

/** ZN3, BO6: het aantal splitpennen in de stuklijst en in het plan is het aantal draaipunten. */
export function penFouten(r: TemplateResultaat): string[] {
  const n = draaipunten(r).length;
  const lijst = (r.hulpmiddelen ?? []).filter((h) => h.code.startsWith("splitpen")).reduce((s, h) => s + (h.aantal ?? 1), 0);
  const plan = r.modulair!.zwenk!;
  const inPlan = (plan.trappen ?? []).reduce((s, x) => s + x.splitpen.aantal, 0) + plan.bakken.reduce((s, b) => s + 2 * b.armen.length, 0);
  return [...(lijst !== n ? [`${lijst} splitpennen in de stuklijst, ${n} draaipunten`] : []), ...(inPlan !== n ? [`${inPlan} splitpennen in het plan, ${n} draaipunten`] : []), ...(plan.bakken.length && plan.splitpen.aantal !== n ? [`plan.splitpen: ${plan.splitpen.aantal}, ${n} draaipunten`] : [])];
}

/** BO9, BO10, RP5: het snijbestand van de Cricut: elke mat is goed, en elk boorgat heeft een kruisje op een mat of staat bij `zonderKruis`. */
export function cricutFouten(o: Ontwerp, r: TemplateResultaat): string[] {
  const grijs = maakCricut(o, r, { ...STANDAARD_KEUZES }).materialen.filter((m) => m.groep.soort === "grijsbord");
  const uit = grijs.flatMap((m) => m.matten.filter((x) => !x.controle.goed).map((x) => `Cricut: mat ${x.nummer} is niet goed`));
  const kruisjes = grijs.reduce((n, m) => n + (m.zonderKruis?.aantal ?? 0) + m.matten.reduce((s, x) => s + ((x.boorgaten?.paden.length ?? 0) / 2) * x.keer, 0), 0);
  const gaten = boorgatTelling(r).totaal;
  return kruisjes === gaten ? uit : [...uit, `Cricut: ${kruisjes} kruisjes, ${gaten} boorgaten`];
}

/** Hoofdstuk 10: alles wat een gebouwd ontwerp moet doorstaan: de invarianten, KB5, elke stand, de platen, de gaten, de codes, de splitpennen. */
export function rodePunten(r: TemplateResultaat): string[] {
  return [
    ...invarianten(r).map((f) => `${f.code} ${f.fout}`),
    ...(kb5Van(r) ?? []).map((b) => `KB5 ${b.a} en ${b.b} ${rond(b.diep)} (${b.deel})`),
    ...STANDEN_OPBOUW.flatMap((s) => doorElkaar(r, s)),
    ...blokkenZonderPlaat(r).map((b) => `geen plaat: ${b}`),
    ...gatFouten(r),
    ...codeFouten(r),
    ...penFouten(r),
  ];
}
