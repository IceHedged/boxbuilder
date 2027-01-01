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

type Doos = Pick<TemplateResultaat, "modulair" | "blokken" | "karton">;
type Stap = Omit<HStap, "nummer" | "aanzicht">;

/** De namen van de samenvoegingen van bouwplan.ts en armstel.ts (hier herhaald: de lichte laag leest de regels niet; de test houdt ze gelijk). */
export const SAMEN = { vast: "vastOpRand", los: "losOpRand", armen: "armenOpDoos", bakken: "bakkenOpArmen" } as const;
/** BO15: de id en het recept van de stap "boren"; BO6: de codes van de splitpen met haar been, van de boor en van de priem of schroefpons bij de hulpmiddelen. */
export const BOORSTAP = "boren";
export const BOORGREEP = "boorgat";
export const SPLITPEN_BEEN_CODE = "splitpenBeen";
export const BOOR_CODE = "boor";
export const PRIEM_CODE = "priemPons";

const DOOS = BASIS.zwenk.segment;
/** Een maat in een zin (de taal zet de komma niet om: zoals de uitleg van de gaten in 27.31). */
const mm = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
const boort = (r: Pick<Doos, "modulair">) => r.modulair?.zwenk?.gaten === "boren";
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
  if (boren) boorVolgorde(r, uit);
}

/**
 * BO14, BO15 (B13, B15): bij boren komen de stappen "lagen lijmen" van de armen direct na het snijden (het deel met de
 * kruisjes boven), en daarna één stap "boren" voor alle delen: de armen door alle lagen, de wanden los, vóór het bouwen.
 * BO16: het bouwen en het bekleden daarna, zoals altijd. De stap "gaten aftekenen en prikken" is er niet (`gatenUitleg`).
 */
function boorVolgorde(r: Doos, uit: Stap[]): void {
  const plan = r.modulair!.zwenk!;
  const telling = boorgatTelling(r);
  if (!telling.totaal) return;
  const isLagen = (s: Stap) => !!s.lagen && hoortBij(s.onderdeel, "arm");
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
    uitleg: { sleutel: "huitleg.boren", waarden: { d: mm(plan.splitpen.gat), n: String(telling.totaal) } },
    bouw: [],
    codes: [],
    scharnieren: [],
    zichtbaar: [],
    nieuw: [],
  };
  uit.splice(na, 0, ...lagen, boor);
}

/** RP5: het onderdeel van een romp ("" = de doos); gelijke rompen: dat van de eerste. */
function deelVan(r: Pick<Doos, "modulair">, romp: string | undefined): string {
  return romp === undefined || romp === DOOS ? "" : ((r.modulair?.rompDelen ?? []).find((d) => d.romp === romp || (d.ook ?? []).some((v) => v === `${romp}~`))?.id ?? romp);
}
/** HB3: de zwenkbakken aan de armen van deze ouder (het onderdeel; "" = de doos). */
const bakkenOp = (r: Pick<Doos, "modulair">, ouder: string) => r.modulair!.zwenk!.bakken.filter((b) => deelVan(r, b.maten?.ouder) === ouder);

/**
 * ZN3 (de splitpennen van 27.31), HB3, BO6 (de aansluiting `splitpen`): de maten van de splitpen; met een samenvoeging
 * het aantal van die stap: één per arm van de bakken op die ouder. Bij boren noemt de regel de doorsnee en het been.
 */
export function splitpenVan(r: Pick<Doos, "modulair">, samenvoeging?: string) {
  const plan = r.modulair!.zwenk!;
  const soort = [SAMEN.armen, SAMEN.bakken].find((x) => hoortBij(samenvoeging, x));
  return { ...plan.splitpen, ...(soort ? { inStap: bakkenOp(r, ouderVan(samenvoeging!, soort)).reduce((n, b) => n + b.armen.length, 0) } : {}), ...(boort(r) ? { been: true } : {}) };
}

/**
 * BO6, BO15, BO17 (de aansluiting `stapNodig`): de stap "boren" heeft een boor van de gatmaat nodig en noemt de delen
 * met het aantal gaten per deel en het totaal; het bevestigen van de armen een priem of een schroefpons.
 */
export function stapNodig(r: Doos, s: Pick<HStap, "id" | "vormstap" | "samenvoeging">): { hulp?: Tekst[]; notities?: Tekst[] } | undefined {
  const plan = r.modulair?.zwenk;
  if (!plan || !boort(r)) return undefined;
  const d = mm(plan.splitpen.gat);
  if (s.vormstap === BOORGREEP) {
    const telling = boorgatTelling(r);
    const delen = Object.entries(telling.perCode).map(([code, n]) => `${code}: ${n}`).join(", ");
    return { hulp: [{ sleutel: "hulp.boor", waarden: { d } }], notities: [{ sleutel: "nodig.boorgaten", waarden: { delen, n: String(telling.totaal), d } }] };
  }
  if ([SAMEN.armen, SAMEN.bakken].some((x) => hoortBij(s.samenvoeging, x))) return { hulp: [{ sleutel: "hulp.priemPons" }] };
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
