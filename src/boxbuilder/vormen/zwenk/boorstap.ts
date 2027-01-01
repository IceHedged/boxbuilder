// H27, 27.35 HB3, HB5, HB9 en BO6, BO14–BO17 (0.9.12, fase D en aanvulling 1): wat de handleiding van de opbouw aan de
// gedeelde stappen toevoegt. (1) De stappen van een vaste en een losse romp op de rand krijgen hun kop en hun uitleg, met
// de naam van de romp. (2) Bij de werkwijze boren: de armen lijmen direct na het snijden, dan één stap "boren", en bij
// het bevestigen het prikken door het papier. (3) Wat een stap nodig heeft: de boor, de priem of schroefpons, het aantal
// splitpennen. (4) De hulpmiddelen van de stuklijst. Dit bestand hoort bij de lichte laag: alleen typen uit de regels
// en uit de kern. Zuivere functies, geen DOM. Alle maten in mm.
import type { HStap, Tekst } from "../../kern/handleiding";
import { BASIS } from "../../kern/modulair/basis";
import { P } from "../../kern/ontwerp";
import type { Hulpmiddel, TemplateResultaat } from "../../kern/templates/type";
import { boorgatenInBlokken, boorgatTelling } from "./boorgaten";
import { handvatNotities } from "./handvatnotities";
import { hoekNodig, hoekStappen } from "./hoekstap";
import { VOETJES_SAMEN } from "./bouwhulp";
import { isTrapBinnen, kapNodig, kapStappen, trapBinnenNotities, trapBinnenUitleg } from "./kapstappen";
import { gatenParen, kantelNotities, kartonNotities, nokNotities, omslagNotities, vulringen, zonderNok } from "./stapnotities";
import { ARM_DEEL, bakkenOp, deelVan, gatenBij, isArmDeel, isOpbouwPlan, isStripDeel, maatLijst, naamMetNummer, penVan } from "./splitpennen";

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
export const ouderVan = (id: string, soort: string) => id.slice(soort.length + 1);

type Trap = NonNullable<NonNullable<NonNullable<Doos["modulair"]>["zwenk"]>["trappen"]>[number];
/**
 * HB5, HB7: de trap van een samenvoeging, en welke stap het is: de stopnokken, de strips, of een bakje (`nr`: het hoeveelste van
 * onderen). Een samenvoeging van een bakje heet naar het onderdeel van het bakje, de andere twee naar de ouder.
 */
export function trapStapVan(r: Pick<Doos, "modulair">, id: string | undefined): { trap: Trap; soort: keyof typeof SAMEN_TRAP; nr?: number } | undefined {
  const soort = (Object.keys(SAMEN_TRAP) as (keyof typeof SAMEN_TRAP)[]).find((x) => hoortBij(id, SAMEN_TRAP[x]));
  if (!soort) return undefined;
  const deel = ouderVan(id!, SAMEN_TRAP[soort]);
  for (const trap of r.modulair?.zwenk?.trappen ?? []) {
    if (soort !== "bakjes") {
      if (deelVan(r, trap.ouder) === deel) return { trap, soort };
      continue;
    }
    const nr = trap.rompen.findIndex((n) => deelVan(r, n) === deel) + 1;
    if (nr) return { trap, soort, nr };
  }
  return undefined;
}
/** HB7: een stap met splitpennen van een trap: de strips of een bakje. */
export const isTrapStap = (id: string): boolean => [SAMEN_TRAP.strips, SAMEN_TRAP.bakjes].some((x) => hoortBij(id, x));

/** HB9: de naam van een romp in een zin: haar titel als waarde, een afgeleide naam als sleutel. */
function naamIn(r: Pick<Doos, "modulair">, deel: string, plek: string): Pick<Tekst, "sleutels" | "waarden"> {
  const naam = (r.modulair?.rompDelen ?? []).find((d) => d.id === deel)?.naam;
  if (!naam) return { waarden: { [plek]: deel } };
  if (naam.sleutel === "box.romp.titel") return { waarden: { [plek]: naam.waarden?.n ?? deel } };
  return { sleutels: { [plek]: naamMetNummer(naam) } };
}

/** De linkerkant (x) van het karton van een bak, met haar voorvoegsel ("" = de doos). */
const links = (r: Pick<Doos, "blokken">, voor: string): number => Math.min(...r.blokken.filter((b) => b.materiaal === "karton" && b.groep === "bak" && (voor === "" ? !b.id.includes("~") : b.id.startsWith(voor))).map((b) => b.min[0]));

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
  const a = links(r, ander?.voor ?? "") - links(r, ouderVoor);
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
      // (KL1, HB5, FA21: "De armen blijven nog leeg" alleen als de ouder armen draagt)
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
      // HB3, HB9 (meer lagen): de stap noemt de bakken die erop komen ("Zwenkbak, laag 2"); zijn links en rechts niet gelijk, dan hun laag
      const soorten = [...new Set(bakken.map((b) => deelVan(r, b.romp)))];
      const wie = bak ?? (ouder && soorten.length === 1 ? naamIn(r, soorten[0]!, "bak") : undefined);
      if (soort === SAMEN.armen && ouder) s.kop = { sleutel: "samen.armenOpRomp.kop", ...op };
      else if (wie) s.kop = { sleutel: "samen.bakkenOpArmen.kopEen", ...wie };
      else if (ouder) s.kop = { sleutel: "samen.bakkenOpRomp.kop", waarden: { n: String(bakken[0]?.maten?.laag ?? 2) } };
      if (ouder || boren || bak) s.uitleg = { sleutel: `samen.${ouder ? sleutel : soort}.uitleg${boren ? "Boren" : ""}${bak ? "Een" : ""}`, ...(ouder && soort === SAMEN.armen ? { waarden: { n: String(bakkenOp(r, ouder).reduce((n, b) => n + b.armen.length, 0)) } } : {}) };
      // HB3, BO17: draagt een van deze bakken zelf armen, dan komen die eerst: het binnenpapier dekt de benen van hun splitpennen
      const erop = bakken.flatMap((b) => plan.bakken.filter((x) => x.maten?.ouder === b.romp && x.armen.length));
      if (erop.length) s.uitleg = { sleutel: `samen.bakkenDraagt.uitleg${boren ? "Boren" : ""}`, sleutels: { wie: bak ? "lid.bak" : "lid.bakken", ouder: ouder ? "lid.bakEronder" : "lid.zwenkDoos" }, waarden: { n: String(erop[0]!.maten?.laag ?? 2) } };
    }
  }
  onderStap(r, uit);
  voetjesStap(r, uit);
  trapStappen(r, uit);
  klaarStap(r, uit);
  kapStappen(r, uit);
  hoekStappen(r, uit);
  // AK7: armen van meer maten zijn meer onderdelen: op de ouder zijn zij allemaal nieuw, bij de bakken geen ervan. HB3: op een
  // hogere laag zijn alleen de armen op die ouder nieuw
  const armen = new Set(r.blokken.filter((b) => b.groep === ARM_DEEL && !isTrapBlok(b.id)).map((b) => b.id));
  const lagen = uit.filter((s) => hoortBij(s.samenvoeging, SAMEN.armen)).length > 1;
  if (lagen) wachtArmen(r, uit, armen);
  if (lagen || new Set(r.blokken.filter((b) => armen.has(b.id)).map((b) => b.code)).size > 1)
    for (const s of uit) {
      if (hoortBij(s.samenvoeging, SAMEN.armen)) s.nieuw = s.zichtbaar.filter((id) => armen.has(id) && bakkenOp(r, ouderVan(s.samenvoeging!, SAMEN.armen)).some((b) => b.armen.some((a) => a.blokken.includes(id))));
      else if (hoortBij(s.samenvoeging, SAMEN.bakken)) s.nieuw = s.nieuw.filter((id) => !armen.has(id));
    }
  if (boren) boorVolgorde(r, uit);
  beweegStap(r, uit);
}

/**
 * HB1, HB3 (meer lagen): een arm van een hogere laag is er pas vanaf de stap waarin zij op haar ouder komt. Tot dan ligt zij bekleed
 * klaar: zij staat niet in de beelden van de doos (`wacht`, zoals de inhoud van een romp, V601).
 */
function wachtArmen(r: Doos, uit: Stap[], armen: ReadonlySet<string>): void {
  const wacht = new Set(armen);
  const opHaar = (s: Stap) => bakkenOp(r, ouderVan(s.samenvoeging!, SAMEN.armen)).flatMap((b) => b.armen.flatMap((a) => a.blokken));
  uit.forEach((s, i) => {
    if (s.soort === "karton") return;
    if (hoortBij(s.samenvoeging, SAMEN.armen)) for (const id of opHaar(s)) wacht.delete(id);
    // (bij het lijmen en het bekleden van de armen zelf: alleen de armen die als eerste op een romp komen, blijven staan)
    const volgende = isArmDeel(s.onderdeel) ? uit.slice(i + 1).find((x) => hoortBij(x.samenvoeging, SAMEN.armen)) : undefined;
    const nu = new Set(volgende ? opHaar(volgende) : []);
    if (isArmDeel(s.onderdeel) && !s.zichtbaar.some((id) => nu.has(id))) return;
    const later = [...wacht].filter((id) => !nu.has(id));
    if (!later.length) return;
    const niet = new Set(later);
    s.zichtbaar = s.zichtbaar.filter((id) => !niet.has(id));
    s.wacht = [...(s.wacht ?? []), ...later];
  });
}

/** OB8, HB1, KL1: de doos op het ladevak of de ladekast: een eigen kop en uitleg. Zij is even groot: alle buitenkanten liggen gelijk. */
function onderStap(r: Doos, uit: Stap[]): void {
  const plan = r.modulair!.zwenk!;
  const s = uit.find((x) => x.samenvoeging === `${SAMEN.vast}.${DOOS}`);
  if (!plan.onder || !s) return;
  const naam = naamIn(r, deelVan(r, plan.onder.romp), "romp");
  // ("De armen komen daarna" alleen als de doos armen draagt)
  const armen = plan.bakken.some((b) => (b.maten?.ouder ?? DOOS) === DOOS);
  s.kop = { sleutel: "samen.opOnder.kop", ...naam };
  // LC2, LK1: de dichte bovenkant van een ladevak ligt lager dan de rand, de bovenplaat van een ladekast gelijk: alleen daar komt ook lijm
  const karton = r.blokken.filter((b) => b.materiaal === "karton" && b.id.startsWith(plan.onder!.voor));
  const top = (l: typeof karton) => Math.max(...l.map((b) => b.max[1]));
  const vlak = top(karton.filter((b) => b.groep !== "bak")) > top(karton.filter((b) => b.groep === "bak")) - 0.05;
  const lades = (r.lades ?? []).filter((l) => l.blokken.some((id) => id.startsWith(plan.onder!.voor)));
  s.uitleg = { sleutel: `samen.opOnder.uitleg${vlak ? "" : "Vak"}${armen ? "" : "ZonderArmen"}`, ...naam, sleutels: { ...naam.sleutels, lades: lades.length === 1 ? "lid.lade" : "lid.lades" } };
  // (de lades zijn eruit: zo staat het ook in de uitleg)
  const eruit = new Set(lades.flatMap((l) => [...l.blokken, `lusje-${l.id}`]));
  s.zichtbaar = s.zichtbaar.filter((id) => !eruit.has(id));
}

/** OB8, SI2, HB9: staat er een romp onder de doos, dan noemen de kop en de uitleg van de voetjes haar. */
function voetjesStap(r: Doos, uit: Stap[]): void {
  const onder = r.modulair!.zwenk!.onder;
  const s = onder ? uit.find((x) => x.samenvoeging === VOETJES_SAMEN) : undefined;
  if (!onder || !s) return;
  s.kop = { sleutel: "samen.voetjesOnder.kop", ...naamIn(r, deelVan(r, onder.romp), "romp") };
  s.uitleg = { sleutel: "samen.voetjesOnder.uitleg" };
}

/** HB5, HB7, HB9, AT3, AT4: de kop en de uitleg van de stopnokken, de strips en elk bakje, met de maten van de trap. */
function trapStappen(r: Doos, uit: Stap[]): void {
  const plan = r.modulair!.zwenk!;
  const voorVan = (romp: string) => [...plan.bakken, ...(plan.anderen ?? [])].find((b) => b.romp === romp)?.voor ?? "";
  for (const s of uit) {
    const x = trapStapVan(r, s.samenvoeging);
    if (!x) continue;
    const { trap } = x;
    const ouder = deelVan(r, trap.ouder);
    const op = ouder ? naamIn(r, ouder, "romp") : {};
    const wie = { ouder: ouder ? "lid.rompOpRand" : "lid.zwenkDoos" };
    // (FA24: zonder stopnok noemt geen zin haar)
    const boren = `${boort(r) ? "Boren" : ""}${trap.nokken.length ? "" : "ZonderNok"}`;
    if (x.soort === "nok") {
      // (twee nokken, elk in een eigen beeld: geen "× 2")
      delete s.herhaling;
      s.kop = { sleutel: `samen.nokOpWand.kop${ouder ? "Romp" : ""}`, ...op };
      const nok = trap.nok;
      s.uitleg = { sleutel: `samen.nokOpWand.uitleg${nok.rand < 0.5 ? "" : "Maat"}`, sleutels: wie, waarden: { code: trap.nokCode, b: mm(nok.breedte), h: mm(nok.hoogte), a: mm(nok.rand), gat: mm(trap.inOuder[0] - nok.rand - nok.breedte - 2 * P) } };
    } else if (x.soort === "strips") {
      s.kop = { sleutel: `samen.stripsOpRomp.kop${ouder ? "Romp" : ""}`, ...op };
      s.uitleg = { sleutel: `samen.stripsOpRomp.uitleg${boren}`, sleutels: wie, waarden: { n: String(trap.strips[0]!.punten.length) } };
    } else {
      const nr = x.nr!;
      const romp = trap.rompen[nr - 1]!;
      s.nieuw = s.nieuw.filter((id) => id.startsWith(voorVan(romp)));
      s.kop = { sleutel: "samen.bakjesOpStrips.kop", waarden: { nr: String(nr) } };
      // (het linker gat vanaf de beklede linkerkant: daaraan ziet de bouwer welke kant van het bakje links hoort)
      const a = trap.inOuder[0] + nr * trap.sprong - (links(r, voorVan(romp)) - links(r, voorVan(trap.ouder)));
      s.uitleg = { sleutel: `samen.bakjesOpStrips.uitleg${boren}`, waarden: { a: mm(a), h: mm(trap.omhoog), k: String(nr + 1) } };
    }
    // ZO8, FA25: onder een kap zitten de nokken en de strips binnen in de ouder
    if (isTrapBinnen(trap)) trapBinnenUitleg(r, trap, x.soort, x.nr ?? 0, s, wie.ouder);
  }
}

/** KA3, KA4: een trap droogt open: geen gewicht in de bakjes, want dan kantelt zij. Zo ook een doos die open en vol kantelt. */
function klaarStap(r: Doos, uit: Stap[]): void {
  const s = uit.find((x) => x.soort === "klaar" && x.uitleg.sleutel === "tstap.drogen.uitleg");
  const trap = (r.modulair!.zwenk!.trappen?.length ?? 0) > 0;
  if (s && (trap || kantelNotities(r).length)) s.uitleg = { sleutel: `huitleg.klaar${trap ? (zonderNok(r) ? "TrapZonderNok" : "Trap") : "Kantelt"}` };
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
    s.uitleg = { ...s.uitleg, sleutel: isStripDeel(s.onderdeel) ? "huitleg.stripLagenBoren" : "huitleg.armLagenBoren" };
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
    uitleg: { sleutel: `huitleg.boren${!lagen.some((s) => isStripDeel(s.onderdeel)) ? "" : lagen.every((s) => isStripDeel(s.onderdeel)) ? "Strip" : "ArmStrip"}`, waarden: { d: maatLijst(boorgatenInBlokken(r).map((g) => g.d)), n: String(telling.totaal) } },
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
  // AT5, HB7: 4 splitpennen in de ouder, en 4 per bakje (elk bakje een eigen stap)
  const trap = trapStapVan(r, stap)?.trap;
  if (trap) return { ...plan.splitpen, doorsnee: trap.splitpen.doorsnee, gat: trap.splitpen.gat, lengte: trap.splitpen.lengte, inStap: trap.strips.length, ...been };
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
export function stapNodig(r: Doos, s: Pick<HStap, "id" | "vormstap" | "samenvoeging" | "soort">): { hulp?: Tekst[]; notities?: Tekst[] } | undefined {
  const plan = r.modulair?.zwenk;
  if (!plan) return undefined;
  // KA3, KA4: kantelt de doos open en vol, dan staat dat bij de stappen waarin zij open staat; FA24: zo ook een trap zonder stopnok
  if (s.soort === "klaar" || s.vormstap === BEWEEGSTAP) { const notities = [...nokNotities(r), ...kantelNotities(r), ...handvatNotities(r, s)]; return notities.length ? { notities } : undefined; }
  if (s.soort === "karton") return kartonNotities(r, boort(r));
  // HB6, FA26: de stappen van de kap zelf; FA36: de stroken linnen onder een bak met een handvat
  const kap = kapNodig(r, s) ?? hoekNodig(r, s);
  if (kap) return kap;
  const trapStap = trapStapVan(r, s.samenvoeging);
  // (FA25: binnen in de ouder ligt de omslag onder het binnenpapier: geen waarschuwing bij de strips)
  const binnen = trapStap && isTrapBinnen(trapStap.trap) ? trapBinnenNotities(r, trapStap.trap, trapStap.soort, trapStap.nr ?? 0) : [];
  const erbij = s.samenvoeging === undefined ? [] : [...handvatNotities(r, s), ...omslagNotities(binnen.length && trapStap?.soort === "strips" ? undefined : trapStap?.soort), ...binnen, ...gatenParen(r, s.samenvoeging), ...vulringen(r, s.samenvoeging)];
  if (!boort(r)) return erbij.length ? { notities: erbij } : undefined;
  if (s.vormstap === BOORGREEP) {
    // BO6, AK7: per doorsnee een boor; hebben de gaten meer maten, dan staat bij elk deel de maat erbij
    const gaten = boorgatenInBlokken(r);
    const maten = [...new Set(gaten.map((g) => g.d))].sort((a, b) => a - b);
    const d = maatLijst(maten);
    const telling = boorgatTelling(r);
    const delen = Object.entries(telling.perCode).map(([code, n]) => `${code}: ${maten.length === 1 ? n : maten.flatMap((m) => { const k = gaten.filter((g) => g.code === code && g.d === m).length; return k ? [`${k} × ${mm(m)} mm`] : []; }).join(" + ")}`).join(", ");
    return { hulp: maten.map((m) => ({ sleutel: "hulp.boor", waarden: { d: mm(m) } })), notities: [{ sleutel: "nodig.boorgaten", waarden: { delen, n: String(telling.totaal), d } }] };
  }
  if ([SAMEN.armen, SAMEN.bakken, SAMEN_TRAP.strips, SAMEN_TRAP.bakjes].some((x) => hoortBij(s.samenvoeging, x))) {
    return { hulp: [{ sleutel: "hulp.priemPons" }], ...(erbij.length ? { notities: erbij } : {}) };
  }
  // (KL1, MO3: een vaste romp met een handvat op de rand)
  const handvat = handvatNotities(r, s);
  return handvat.length ? { notities: handvat } : undefined;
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
