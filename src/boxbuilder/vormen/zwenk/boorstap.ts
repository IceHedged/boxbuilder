// H27, 27.35 HB3, HB5, HB9 en BO6, BO14–BO17 (0.9.12, fase D en aanvulling 1): wat de handleiding van de opbouw aan de
// gedeelde stappen toevoegt. (1) De stappen van een vaste en een losse romp op de rand krijgen hun kop en hun uitleg, met
// de naam van de romp. (2) Bij de werkwijze boren: de armen lijmen direct na het snijden, dan één stap "boren", en bij
// het bevestigen het prikken door het papier. (3) Wat een stap nodig heeft: de boor, de priem of schroefpons, het aantal
// splitpennen. (4) De hulpmiddelen van de stuklijst. Dit bestand hoort bij de lichte laag: alleen typen uit de regels
// en uit de kern. Zuivere functies, geen DOM. Alle maten in mm.
import type { HStap, Tekst } from "../../kern/handleiding";
import { BASIS } from "../../kern/modulair/basis";
import type { Hulpmiddel, TemplateResultaat } from "../../kern/templates/type";
import { boorgatenInBlokken, boorgatTelling } from "./boorgaten";
import { ARM_DEEL, bakkenOp, deelVan, gatenBij, isArmDeel, maatLijst, penVan } from "./splitpennen";

type Doos = Pick<TemplateResultaat, "modulair" | "blokken" | "karton" | "scharnieren" | "lades">;
type Stap = Omit<HStap, "nummer" | "aanzicht">;

/** De namen van de samenvoegingen van bouwplan.ts en armstel.ts (hier herhaald: de lichte laag leest de regels niet; de test houdt ze gelijk). */
export const SAMEN = { vast: "vastOpRand", los: "losOpRand", armen: "armenOpDoos", bakken: "bakkenOpArmen" } as const;
/** HB5, HB7: de samenvoegingen van een trap (bouwplan.ts; de test houdt ze gelijk). */
export const SAMEN_TRAP = { nok: "nokOpWand", strips: "stripsOpRomp", bakjes: "bakjesOpStrips" } as const;
/** BO15: de id en het recept van de stap "boren"; BO6: de codes van de splitpen met haar been, van de boor en van de priem of schroefpons bij de hulpmiddelen. */
export const BOORSTAP = "boren";
export const BOORGREEP = "boorgat";
/** HB8: de id en het recept van de stap die de beweging controleert. */
export const BEWEEGSTAP = "beweging";
export const SPLITPEN_BEEN_CODE = "splitpenBeen";
export const BOOR_CODE = "boor";
export const PRIEM_CODE = "priemPons";

const DOOS = BASIS.zwenk.segment;
/** Een maat in een zin (de taal zet de komma niet om: zoals de uitleg van de gaten in 27.31). */
const mm = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
const boort = (r: Pick<Doos, "modulair">) => r.modulair?.zwenk?.gaten === "boren";
/** AT4, AT6: de strips en de nokken van een trap staan in de groep van de armen; hun id begint met die groep (`arm.a1.…`). */
const isTrapBlok = (id: string) => id.startsWith(`${ARM_DEEL}.`);
const hoortBij = (id: string | undefined, soort: string) => id === soort || !!id?.startsWith(`${soort}.`);
/** De ouder van een samenvoeging van de armen: "" = de doos, anders het onderdeel achter de punt. */
const ouderVan = (id: string, soort: string) => id.slice(soort.length + 1);

/** HB9: de naam van een romp in een zin: haar titel als waarde, een afgeleide naam als sleutel. */
function naamIn(r: Pick<Doos, "modulair">, deel: string, plek: string): Pick<Tekst, "sleutels" | "waarden"> {
  const naam = (r.modulair?.rompDelen ?? []).find((d) => d.id === deel)?.naam;
  if (!naam) return { waarden: { [plek]: deel } };
  if (naam.sleutel === "box.romp.titel") return { waarden: { [plek]: naam.waarden?.n ?? deel } };
  return { sleutels: { [plek]: naam.sleutel }, ...(naam.waarden ? { waarden: naam.waarden } : {}) };
}

/**
 * KL1: de maat tot de kopwand: van de buitenkant van de korte wand van de ouder (links) tot de romp, op het karton
 * gemeten (het papier van de ouder en dat van de romp zijn even dik).
 */
function totKopwand(r: Doos, deel: string): number {
  const plan = r.modulair!.zwenk!;
  const romp = (r.modulair?.rompDelen ?? []).find((d) => d.id === deel)?.romp ?? deel;
  const ander = (plan.anderen ?? []).find((a) => a.romp === romp);
  const voorVan = new Map<string, string>([...plan.bakken, ...(plan.anderen ?? [])].map((x) => [x.romp, x.voor]));
  const ouderVoor = voorVan.get(ander?.ouder ?? "") ?? "";
  const links = (voor: string) => Math.min(...r.blokken.filter((b) => b.materiaal === "karton" && b.groep === "bak" && (voor === "" ? !b.id.includes("~") : b.id.startsWith(voor))).map((b) => b.min[0]));
  const a = links(ander?.voor ?? "") - links(ouderVoor);
  return Number.isFinite(a) ? a : 0;
}

/**
 * HB3, HB5, HB9 (de aansluiting `stappen`): de stappen van het geheel, geschikt voor de opbouw. De volgorde van onder
 * naar boven komt uit het bouwplan (`montages`); hier krijgen de stappen van een vaste en een losse romp hun kop en hun
 * uitleg, en de armen op een andere ouder dan de doos de hunne. BO14–BO17: bij boren (zie `boorVolgorde`). Een
 * zwenkdoos zonder opbouw en zonder boren: niets verandert.
 */
export function schikStappen(r: Doos, uit: Stap[]): void {
  const plan = r.modulair?.zwenk;
  if (!plan) return;
  const boren = boort(r);
  for (const s of uit) {
    const id = s.samenvoeging;
    if (id === undefined) continue;
    for (const soort of [SAMEN.vast, SAMEN.los]) {
      if (!id.startsWith(`${soort}.`)) continue;
      const deel = ouderVan(id, soort);
      const romp = (r.modulair?.rompDelen ?? []).find((d) => d.id === deel)?.romp ?? deel;
      const ouder = (plan.anderen ?? []).find((a) => a.romp === romp)?.ouder ?? DOOS;
      const naam = naamIn(r, deel, "romp");
      // KL1: lijmen, met de maat tot de kopwand; KL2: los op de rand, zonder lijm
      s.kop = { sleutel: `samen.${soort}.kop`, ...naam };
      // (KL1, HB5: "De armen komen daarna" alleen als de ouder armen draagt)
      const kaal = soort === SAMEN.vast && !plan.bakken.some((b) => (b.maten?.ouder ?? DOOS) === ouder);
      s.uitleg = { sleutel: `samen.${soort}.uitleg${kaal ? "ZonderArmen" : ""}`, sleutels: { ...naam.sleutels, ouder: ouder === DOOS ? "lid.zwenkDoos" : "lid.rompOpRand" }, waarden: { ...naam.waarden, ...(soort === SAMEN.vast ? { a: mm(totKopwand(r, deel)) } : {}) } };
    }
    for (const [soort, sleutel] of [[SAMEN.armen, "armenOpRomp"], [SAMEN.bakken, "bakkenOpRomp"]] as const) {
      if (!hoortBij(id, soort)) continue;
      const ouder = ouderVan(id, soort);
      // HB3: de armen op een andere ouder dan de doos: de kop noemt haar (HB9); BO17: bij boren eerst prikken
      const op = ouder ? naamIn(r, ouder, "romp") : {};
      // HB9 (27.31, de splitpennen: twee bakken): hangt er één bak aan de armen, dan noemt de stap haar bij haar naam, in het enkelvoud
      const bakken = soort === SAMEN.bakken ? bakkenOp(r, ouder) : [];
      const bak = bakken.length === 1 ? naamIn(r, deelVan(r, bakken[0]!.romp), "bak") : undefined;
      if (ouder || bak) s.kop = { sleutel: `samen.${ouder ? sleutel : soort}.kop${bak ? "Een" : ""}`, ...op, ...bak, sleutels: { ...op.sleutels, ...bak?.sleutels }, waarden: { ...op.waarden, ...bak?.waarden } };
      if (ouder || boren || bak) s.uitleg = { sleutel: `samen.${ouder ? sleutel : soort}.uitleg${boren ? "Boren" : ""}${bak ? "Een" : ""}` };
    }
  }
  // HB5, HB7, AT8: de trap: de kop en de uitleg (voorlopig zonder de naam van de ouder: het proefstuk heeft er één)
  for (const s of uit) for (const soort of [SAMEN_TRAP.nok, SAMEN_TRAP.strips, SAMEN_TRAP.bakjes]) if (hoortBij(s.samenvoeging, soort)) [s.kop, s.uitleg] = [{ sleutel: `samen.${soort}.kop` }, { sleutel: `samen.${soort}.uitleg` }];
  // AK7: armen van meer maten zijn meer onderdelen: op de ouder zijn zij allemaal nieuw, bij de bakken geen ervan
  const armen = new Set(r.blokken.filter((b) => b.groep === ARM_DEEL && !isTrapBlok(b.id)).map((b) => b.id));
  if (new Set(r.blokken.filter((b) => armen.has(b.id)).map((b) => b.code)).size > 1)
    for (const s of uit) {
      if (hoortBij(s.samenvoeging, SAMEN.armen)) s.nieuw = s.zichtbaar.filter((id) => armen.has(id) && bakkenOp(r, ouderVan(s.samenvoeging!, SAMEN.armen)).some((b) => b.armen.some((a) => a.blokken.includes(id))));
      else if (hoortBij(s.samenvoeging, SAMEN.bakken)) s.nieuw = s.nieuw.filter((id) => !armen.has(id));
    }
  if (boren) boorVolgorde(r, uit);
  beweegStap(r, uit);
}

/**
 * HB8, VG1: bij een opbouw controleert de laatste stap vóór "Klaar" de beweging, in de volgorde van openen (de beelden:
 * handleiding-beweging.ts). Beweegt er niets, of is er geen opbouw (27.31, zwenkniveaus): geen stap.
 */
function beweegStap(r: Doos, uit: Stap[]): void {
  const plan = r.modulair!.zwenk!;
  const opbouw = (plan.anderen?.length ?? 0) > 0 || plan.bakken.some((b) => b.maten !== undefined);
  const i = uit.findIndex((s) => s.soort === "klaar");
  if (!opbouw || i < 0 || (!(r.scharnieren ?? []).some((s) => !s.recht && s.hoek !== 0) && !(r.lades ?? []).length)) return;
  uit.splice(i, 0, { id: BEWEEGSTAP, soort: "greep", vormstap: BEWEEGSTAP, kop: { sleutel: "hkop.beweging" }, uitleg: { sleutel: "huitleg.beweging" }, bouw: [], codes: [], scharnieren: [], zichtbaar: uit[i]!.zichtbaar, nieuw: [] });
}

/**
 * BO14, BO15 (B13, B15): bij boren komen de stappen "lagen lijmen" van de armen direct na het snijden (het deel met de
 * kruisjes boven), en daarna één stap "boren" voor alle delen: de armen door alle lagen, de wanden los, vóór het bouwen.
 * BO16: het bouwen en het bekleden daarna, zoals altijd. De stap "gaten aftekenen en prikken" is er niet (`gatenUitleg`).
 */
function boorVolgorde(r: Doos, uit: Stap[]): void {
  const telling = boorgatTelling(r);
  if (!telling.totaal) return;
  const isLagen = (s: Stap) => !!s.lagen && isArmDeel(s.onderdeel);
  const lagen = uit.filter(isLagen);
  for (const s of lagen) {
    uit.splice(uit.indexOf(s), 1);
    s.uitleg = { ...s.uitleg, sleutel: "huitleg.armLagenBoren" };
    // (HL10: de tussenkop van het onderdeel staat ook bij haar eerste stap later, na het boren)
    const later = uit.find((x) => x.onderdeel === s.onderdeel);
    if (later) later.nieuwOnderdeel = true;
  }
  const na = uit.findIndex((s) => s.soort === "karton") + 1;
  const boor: Stap = {
    id: BOORSTAP,
    soort: "greep",
    vormstap: BOORGREEP,
    kop: { sleutel: "hkop.boren" },
    uitleg: { sleutel: "huitleg.boren", waarden: { d: maatLijst(boorgatenInBlokken(r).map((g) => g.d)), n: String(telling.totaal) } },
    bouw: [],
    codes: [],
    scharnieren: [],
    zichtbaar: [],
    nieuw: [],
  };
  uit.splice(na, 0, ...lagen, boor);
}

/**
 * ZN3 (de splitpennen van 27.31), HB3, BO6 (de aansluiting `splitpen`): de maten van de splitpen. `stap`: een samenvoeging (het
 * aantal van die stap: één per arm van de bakken op die ouder) of een onderdeel (het gat daarin). Bij boren noemt de regel de
 * doorsnee en het been. AK7: hebben de armstellen in die stap een andere splitpen, dan staat elke soort in `soorten`.
 */
export function splitpenVan(r: Pick<Doos, "modulair"> & Partial<Doos> & Pick<TemplateResultaat, "hulpmiddelen">, stap?: string) {
  const plan = r.modulair!.zwenk!;
  const soort = [SAMEN.armen, SAMEN.bakken].find((x) => hoortBij(stap, x));
  const been = boort(r) ? { been: true } : {};
  // AT5, HB7: 4 splitpennen in de ouder, en 4 per bakje
  const trapStap = [SAMEN_TRAP.strips, SAMEN_TRAP.bakjes].find((x) => hoortBij(stap, x));
  const trap = trapStap ? (plan.trappen ?? []).find((x) => deelVan(r, x.ouder) === ouderVan(stap!, trapStap)) : undefined;
  if (trap) return { ...plan.splitpen, doorsnee: trap.splitpen.doorsnee, gat: trap.splitpen.gat, lengte: trap.splitpen.lengte, inStap: trap.strips.length * (trapStap === SAMEN_TRAP.strips ? 1 : trap.rompen.length), ...been };
  if (!soort) {
    const gaten = stap === undefined ? [] : [...new Set(gatenBij(r, stap))];
    return { ...plan.splitpen, ...(gaten.length === 1 ? { gat: gaten[0]! } : gaten.length > 1 ? { gatTekst: maatLijst(gaten) } : {}), ...been };
  }
  const bakken = bakkenOp(r, ouderVan(stap!, soort));
  const soorten: { doorsnee: number; lengte: number; aantal: number }[] = [];
  for (const b of bakken) {
    const pen = penVan(r, b);
    const al = soorten.find((x) => x.doorsnee === pen.doorsnee && x.lengte === pen.lengte);
    if (al) al.aantal += b.armen.length;
    else soorten.push({ ...pen, aantal: b.armen.length });
  }
  const eigen = soorten.length > 1 || (soorten[0] !== undefined && (soorten[0].doorsnee !== plan.splitpen.doorsnee || soorten[0].lengte !== plan.splitpen.lengte));
  return { ...plan.splitpen, inStap: soorten.reduce((n, x) => n + x.aantal, 0), ...(eigen ? { soorten } : {}), ...been };
}

/**
 * BO6, BO15, BO17 (de aansluiting `stapNodig`): de stap "boren" heeft een boor van de gatmaat nodig en noemt de delen
 * met het aantal gaten per deel en het totaal; het bevestigen van de armen een priem of een schroefpons.
 */
export function stapNodig(r: Doos, s: Pick<HStap, "id" | "vormstap" | "samenvoeging">): { hulp?: Tekst[]; notities?: Tekst[] } | undefined {
  const plan = r.modulair?.zwenk;
  if (!plan || !boort(r)) return undefined;
  if (s.vormstap === BOORGREEP) {
    // BO6, AK7: per doorsnee een boor; hebben de gaten meer maten, dan staat bij elk deel de maat erbij
    const gaten = boorgatenInBlokken(r);
    const maten = [...new Set(gaten.map((g) => g.d))].sort((a, b) => a - b);
    const d = maatLijst(maten);
    const telling = boorgatTelling(r);
    const delen = Object.entries(telling.perCode).map(([code, n]) => `${code}: ${maten.length === 1 ? n : maten.flatMap((m) => { const k = gaten.filter((g) => g.code === code && g.d === m).length; return k ? [`${k} × ${mm(m)} mm`] : []; }).join(" + ")}`).join(", ");
    return { hulp: maten.map((m) => ({ sleutel: "hulp.boor", waarden: { d: mm(m) } })), notities: [{ sleutel: "nodig.boorgaten", waarden: { delen, n: String(telling.totaal), d } }] };
  }
  if ([SAMEN.armen, SAMEN.bakken, SAMEN_TRAP.strips, SAMEN_TRAP.bakjes].some((x) => hoortBij(s.samenvoeging, x))) return { hulp: [{ sleutel: "hulp.priemPons" }] };
  return undefined;
}

/**
 * ZN3 (27.31: de splitpennen onder Hulpmiddelen), BO6: de hulpmiddelen van de armen in de stuklijst. Zonder boren: de
 * splitpen, doorsnee × lengte. Bij boren: de splitpen met haar doorsnee en haar been, een boor van de gatmaat en een
 * priem of schroefpons.
 */
export function armHulpmiddelen(splitpen: { lengte: number; doorsnee: number; gat: number }, aantal: number, boren: boolean): Hulpmiddel[] {
  if (aantal <= 0) return [];
  const pen: Hulpmiddel = { code: "splitpen", lengte: splitpen.lengte, breedte: splitpen.doorsnee, aantal };
  if (!boren) return [pen];
  return [
    { ...pen, code: SPLITPEN_BEEN_CODE, regel: "hulpmiddel.regel.splitpenBeen" },
    { code: BOOR_CODE, lengte: 0, breedte: splitpen.gat, aantal: 1, regel: "hulpmiddel.regel.boor" },
    { code: PRIEM_CODE, lengte: 0, breedte: 0, aantal: 1, regel: "hulpmiddel.priemPons" },
  ];
}

/** BO7, BO15: de blokken met een boorgat, per code (voor het beeld van de stap "boren"). */
export function boorDelen(r: Doos): Map<string, { blokken: string[]; gaten: number }> {
  const uit = new Map<string, { blokken: string[]; gaten: number }>();
  for (const g of boorgatenInBlokken(r)) {
    const x = uit.get(g.code) ?? { blokken: [], gaten: 0 };
    if (!x.blokken.includes(g.blok)) x.blokken.push(g.blok);
    x.gaten++;
    uit.set(g.code, x);
  }
  return uit;
}
