// Bouwplan 0.8.6, stap G (hoofdstuk 8: MU15–MU17, MU19, MU23, MU29–MU31): wat de bediening van de modulaire doos van
// de kern vraagt. De keuzes van de optiezone en van Eigenschappen, elk met het gereedschap dat zij toepast en, als het
// niet kan, de weigering van `pasToe` (MB2: grijs met de reden). De UI rekent zelf niets uit (MK4). Geen DOM.
import { schotDikte, schotHoogte } from "../bouwstenen/schotten";
import { vakMaten, vakRechthoeken } from "../bouwstenen/vakindeling";
import { P, standaardInstellingen, type Ontwerp } from "../ontwerp";
import type { SegmentResultaat, TemplateResultaat } from "../templates/type";
import { BAK_GREPEN, bakGreep, bakIn, celOp, DEK_GREPEN, dekGrepen, deurIn, DRAGERS, DRAGERSOORTEN, ETIKET, FRONTPLAAT_DIKTE, LADE_GREPEN, LADE_KANTEN, ladeIn, legeRuimte, STANDAARD_MODULAIR, VOETJES, VULLING, type Dek, type DekSoort, type Etiketvak, type DragerSoort, type DeurScharnier, type DragerZijden, type Kant, type KlepStop, ruimteOp, plateauIn, type VrijGat } from "./boom";
import { cellenVan, gatVoorstel } from "./cellen";
import { BASIS, BASISSEN, ietsBoven, type Basis } from "./basis";
import { PLATEAU_REGELS, type PlateauMaten } from "./module/plateau";
import type { Voorwerp } from "../bouwstenen/uitsnede";
import { MAGNEET_LIJST } from "../bouwstenen/magneet";
import { KLEPSTOP } from "../bouwstenen/lint";
import { isWeigering, pasToe, type DikteDoel, type Gereedschap, type GreepDoel, type Weigering } from "./gereedschap";
import { etiketPlannen } from "./sier";
import type { ModulairPlan } from "./modules";
import { ladePlanken } from "./plaats";
import type { Stand } from "../stand";

/** MB2: een chip van de optiezone: de waarde, of zij aan staat, wat een klik doet en (als het niet kan) waarom niet. */
export interface Keuze<T extends string = string> {
  waarde: T;
  aan: boolean;
  gereedschap: Gereedschap;
  weigering?: Weigering;
}

const modulair = (o: Ontwerp) => o.modulair ?? STANDAARD_MODULAIR;

/** MB2: de keuze met de weigering van `pasToe` (een keuze die kan, heeft er geen). */
function keuze<T extends string>(o: Ontwerp, pad: string, waarde: T, aan: boolean, gereedschap: Gereedschap, eigen?: Weigering): Keuze<T> {
  const uit = eigen ?? (() => {
    const r = pasToe(o, gereedschap, pad);
    return isWeigering(r) ? r : undefined;
  })();
  return { waarde, aan, gereedschap, ...(uit ? { weigering: uit } : {}) };
}

/** MU15, LC1, MR26: de vier kanten van de lade in de cel, in de volgorde van het gereedschap Lade. */
export function ladeKanten(o: Ontwerp, pad: string): Keuze<Kant>[] {
  const nu = ladeIn(celOp(modulair(o), pad)?.niveau)?.kant;
  return LADE_KANTEN.map((k) => keuze(o, pad, k, nu === k, { soort: "lade", kant: k }));
}

/**
 * LO3, V546 (0.9.6): de keuze Lade "boven elkaar" op de lade in de cel `pad` (een cel van de doos): het niveau en de lade
 * in één stap, grijs met de reden van `pasToe`. Geen lade in de cel: undefined.
 */
export function ladeBovenKeuze(o: Ontwerp, pad: string): Keuze<"boven"> | undefined {
  // V578 (stap D, O-096-7): een lade in een losse bak: de chip staat er, grijs met de eigen reden (`ladeBovenBak`)
  if (!ladeIn(celOp(modulair(o), pad)?.niveau)) return undefined;
  return keuze(o, pad, "boven", false, { soort: "lade", boven: true });
}

/**
 * MA2, MU40 (bouwplan 0.8.7): de keuzes van de basisdoos: Bak · Scharnierdoos · Magneetdoos, grijs met de reden (MG19).
 * 27.31, TO1, ZN1, LO1, RP6 (0.9.6, stap D; V574): ook Toren · Ladetoren · Zwenkniveaus: elke basis uit de tabel BASIS,
 * in haar volgorde (RP2, V517). Een basis die niet kan (`basisRompen`: de andere rompen hebben nog inhoud): grijs met de
 * reden en de remedie.
 */
export function basisKeuzes(o: Ontwerp): Keuze<Basis>[] {
  const nu = modulair(o).basis;
  return BASISSEN.map((b) => keuze(o, "", b, nu === b, { soort: "basis", basis: b }));
}

/**
 * MU16: de rand van de cel onder de muis (x, z in mm, in de ruimte van het model): binnen een vijfde van de kleinste
 * maat van de cel. Midden in de cel: geen rand (het scharnier blijft achter, KP3).
 */
export function klepKant(plan: ModulairPlan, pad: string, x: number, z: number): Kant | undefined {
  const c = plan.cellen.find((x) => x.pad === pad);
  if (!c) return undefined;
  const marge = Math.min(c.max[0] - c.min[0], c.max[2] - c.min[2]) / 5;
  const afstand: [Kant, number][] = [
    ["achter", z - c.min[2]],
    ["voor", c.max[2] - z],
    ["links", x - c.min[0]],
    ["rechts", c.max[0] - x],
  ];
  const [kant, d] = afstand.reduce((a, b) => (b[1] < a[1] ? b : a));
  return d <= marge ? kant : undefined;
}

/**
 * MU18: de verticale rand van het deurtje van de cel `pad` onder de muis (x, z in mm, in de ruimte van het model), van
 * buiten gezien (MD15: links is voor de kleinste x, achter de grootste x, links de kleinste z, rechts de grootste z).
 * Binnen een vijfde van de breedte van het deurtje: die rand is de scharnierzijde. In het midden, of geen deurtje: geen.
 */
export function deurRand(r: TemplateResultaat, pad: string, x: number, z: number): DeurScharnier | undefined {
  const e = r.modulair?.deuren?.flatMap((d) => d.exemplaren).find((x) => x.pad === pad);
  const b = e && r.blokken.find((x) => x.id === e.blok);
  if (!e || !b) return undefined;
  const [a, lo, hi, omgekeerd] = e.kant === "voor" || e.kant === "achter" ? [x, b.min[0], b.max[0], e.kant === "achter"] : [z, b.min[2], b.max[2], e.kant === "rechts"];
  const u = (a - lo) / (hi - lo);
  const v = omgekeerd ? 1 - u : u;
  return v <= 0.2 ? "links" : v >= 0.8 ? "rechts" : undefined;
}

/**
 * MU18: het gereedschap van een klik met Deurtje (U). Op de verticale rand van het deurtje dat er staat: die
 * scharnierzijde. Anders: een deurtje, of (er staat er al een) de volgende buitenwand (`pasToe`, MD16).
 */
export function deurGereedschap(o: Ontwerp, pad: string, rand?: DeurScharnier): Gereedschap {
  const nu = deurIn(celOp(modulair(o), pad)?.niveau);
  return nu && rand ? { soort: "deur", scharnier: rand } : { soort: "deur" };
}

/**
 * MU18: de chips van het deurtje: de wand (in de volgorde van het gereedschap) en, als het er staat, de scharnierzijde.
 * H27.25, VL1, DH1 (bouwplan 0.9, 0.9.3): + de scharnierzijden onder (valklep) en boven, en de schakelaar "In het schot"
 * (de kanten zijn dan de schotten van de cel).
 */
export function deurKeuzes(o: Ontwerp, pad: string): { kanten: Keuze<Kant>[]; scharnieren: Keuze<DeurScharnier>[]; schot?: Keuze<"schot"> } {
  const nu = deurIn(celOp(modulair(o), pad)?.niveau);
  return {
    kanten: LADE_KANTEN.map((k) => keuze(o, pad, k, nu?.kant === k, { soort: "deur", kant: k, ...(nu?.schot ? { schot: true } : {}) })),
    scharnieren: nu ? DEUR_SCHARNIEREN.map((s) => keuze(o, pad, s, nu.scharnier === s, { soort: "deur", scharnier: s })) : [],
    ...(nu ? { schot: keuze(o, pad, "schot", !!nu.schot, { soort: "deur", schot: !nu.schot }) } : {}),
  };
}

/** MU18, H27.25 VL1: de scharnierzijden van een deurtje, in de volgorde van de chips. */
export const DEUR_SCHARNIEREN: readonly DeurScharnier[] = ["links", "rechts", "onder", "boven"];

/**
 * H27.25, KT1, VL2 (bouwplan 0.9, 0.9.3): de klepstop van de cel `pad` (een klep of een valklep) of (pad "") van de
 * basisdoos (het deksel van de scharnierdoos, de voorklep van de magneetdoos). `aan`: de schakelaar (grijs met de reden);
 * `hoek` en `linten`: gekozen, of de standaard (KT1: 100°, de linten afgeleid; VL2: 90°, 2 linten); `vrij`: gekozen.
 * Geen klep: undefined.
 */
export interface KlepstopKeuze {
  aan: Keuze<"klepstop">;
  hoek: { waarde: number; vrij: boolean };
  linten: Keuze<"1" | "2">[];
  /** VL2: de valklep heeft standaard een klepstop. */
  valklep: boolean;
}

export function klepstopKeuzes(o: Ontwerp, pad: string): KlepstopKeuze | undefined {
  const m = modulair(o);
  let ks: KlepStop | undefined;
  let valklep = false;
  if (pad === "") {
    if (!BASIS[m.basis].klepstop) return undefined;
    ks = m.klepstop;
  } else {
    const n = celOp(m, pad)?.niveau;
    const deur = deurIn(n);
    if (deur?.scharnier === "onder") {
      valklep = true;
      ks = deur.klepstop === "geen" ? undefined : (deur.klepstop ?? {});
    } else if (n?.dek?.soort === "klep") ks = n.dek.klepstop;
    else return undefined;
  }
  const aan = !!ks;
  const hoek = ks?.hoek;
  return {
    aan: keuze(o, pad, "klepstop", aan, { soort: "klepstop", klepstop: aan ? null : {} }),
    hoek: { waarde: hoek ?? (valklep ? 90 : KLEPSTOP.standaard), vrij: hoek !== undefined },
    linten: aan ? (["1", "2"] as const).map((l) => keuze(o, pad, l, ks!.linten === Number(l), { soort: "klepstop", klepstop: ks!.linten === Number(l) ? zonderVeld(ks!, "linten") : { ...ks!, linten: Number(l) as 1 | 2 } })) : [],
    valklep,
  };
}

function zonderVeld<T extends object, K extends keyof T>(x: T, sleutel: K): T {
  const { [sleutel]: _weg, ...rest } = x;
  void _weg;
  return rest as T;
}

/**
 * H27.25, LW1 (bouwplan 0.9, 0.9.3): de schakelaars van de losse wanden van de ruimte op `pad` ("" = de doos, of de cel
 * met de losse bak): één per doorlopend schot tussen twee rijen, grijs met de reden (de kaders van LW1).
 */
export function losseWandKeuzes(o: Ontwerp, pad: string): Keuze<string>[] {
  const ruimte = ruimteOp(modulair(o), pad);
  if (!ruimte || ruimte.vakindeling.rijen.length < 2) return [];
  const los = new Set(ruimte.losseWanden ?? []);
  return ruimte.vakindeling.rijen.slice(1).map((_, i) => keuze(o, pad, String(i + 1), los.has(i), { soort: "losseWand", wand: i, aan: !los.has(i) }));
}

/**
 * MU16: het gereedschap van de chips Klep · Dekseltje · Dicht. De greep, de knop, de speling en de deksteunen blijven;
 * het scharnier achter is de standaard (G11: geen veld). Een dicht dek heeft geen greep en geen scharnier (KP2, KP3).
 */
export function klepGereedschap(o: Ontwerp, pad: string, soort: DekSoort, kant?: Kant): Gereedschap {
  if (soort === "vast") return { soort: "dek", dek: { soort: "vast" } };
  // H27.25, VZ1, V324: een valse bodem is een losse plaat met een lusje: geen greep, geen deksteunen
  if (soort === "vals") return { soort: "dek", dek: { soort: "vals" } };
  const nu = celOp(modulair(o), pad)?.niveau.dek;
  // SF3, V360: de duimuitsparing (en haar straal) blijft alleen bij een schuifdeksel
  const greepBlijft = nu && nu.soort !== "vast" && (nu.greep !== "duim" || soort === "schuif") ? nu.greep : undefined;
  const blijft: Partial<Dek> = nu && nu.soort !== "vast" ? { drager: nu.drager, dragerSoort: nu.dragerSoort, greep: greepBlijft, knop: nu.knop, speling: nu.speling } : {};
  // KP3: de scharnierzijde van een klep (achter: geen veld); SF1 (V323): de schuifkant van een schuifdeksel (afgeleid:
  // geen veld); SF2: de deksteunen van een schuifdeksel zijn afgeleid (geen drager of soort); KT1: de klepstop blijft
  const scharnier = soort === "klep" ? (kant ?? (nu?.soort === "klep" ? nu.kant : undefined)) : undefined;
  const schuifkant = soort === "schuif" ? (kant ?? (nu?.soort === "schuif" ? nu.kant : undefined)) : undefined;
  const extra: Partial<Dek> = soort === "schuif" ? { greep: blijft.greep, knop: blijft.knop, straal: greepBlijft === "duim" ? nu?.straal : undefined } : { ...blijft, ...(soort === "klep" && nu?.soort === "klep" ? { klepstop: nu.klepstop } : {}) };
  // SI1 (0.9.6, stap D; V578): klep ↔ dekseltje (en een klep met een andere scharnierzijde) houdt de vulling: beide
  // dragen haar. Naar een schuifdeksel, een dicht dek of een valse bodem gaat zij mee weg (V559; de app meldt het)
  const vulling = nu?.vulling !== undefined && (nu.soort === "klep" || nu.soort === "los") && (soort === "klep" || soort === "los") ? { vulling: nu.vulling } : {};
  const dek: Dek = { soort, ...Object.fromEntries(Object.entries(extra).filter(([, w]) => w !== undefined)), ...vulling, ...(scharnier && scharnier !== "achter" ? { kant: scharnier } : {}), ...(schuifkant ? { kant: schuifkant } : {}) };
  // H27.27, SPI1 (herstel na nakijken): klep ↔ dekseltje houdt de acrylspiegel (beide dragen haar), behalve als zij dan
  // niet past (spiegelKnop, spiegelRand: een kader, MR22); dan valt zij weg en lukt de wissel, zoals het venster
  if (nu?.acrylspiegel && (nu.soort === "klep" || nu.soort === "los") && (soort === "klep" || soort === "los")) {
    // geen structuredClone: `o` kan het reactieve ontwerp van de UI zijn (een proxy; 0.9.4, stap D)
    const met: Gereedschap = { soort: "dek", dek: { ...dek, acrylspiegel: JSON.parse(JSON.stringify(nu.acrylspiegel)) as typeof nu.acrylspiegel } };
    const proef = pasToe(o, met, pad);
    if (!isWeigering(proef) || !proef.reden.startsWith("weiger.spiegel")) return met;
  }
  return { soort: "dek", dek };
}

/**
 * MU16: de chips van het dek in de optiezone. Op het bovenste niveau: Klep · Dekseltje · Schuifdeksel (H27.25, SF1) ·
 * Dicht; lager: Tussenbodem · Valse bodem (VZ1). Grijs met de reden (de kaders van 27.25).
 */
export function klepKeuzes(o: Ontwerp, pad: string): Keuze<DekSoort>[] {
  const cel = celOp(modulair(o), pad);
  // LK1, V452 (0.9.5): op een lade van een groep boven elkaar geen dek (de ladeplank of de bovenplaat is afgeleid)
  if (cel && ladePlank(o, pad)) return [];
  const nu = cel?.niveau.dek?.soort;
  const bovenste = !cel || cel.stap.niveau === cel.niveaus.length - 1;
  return (bovenste ? (["klep", "los", "schuif", "vast"] as const) : (["vast", "vals"] as const)).map((s) => keuze(o, pad, s, nu === s, s === "schuif" && nu !== "schuif" ? schuifGereedschap(o, pad) : klepGereedschap(o, pad, s)));
}

/**
 * H27.25, SF1, V334: de chip Schuifdeksel. De schuifkant is afgeleid (V323: een korte wand); is daar geen
 * buitenwand, dan de eerste buitenwand die kan, in de volgorde voor, rechts, achter, links (de kant wordt dan gekozen).
 */
export function schuifGereedschap(o: Ontwerp, pad: string): Gereedschap {
  const eerst = klepGereedschap(o, pad, "schuif");
  if (!isWeigering(pasToe(o, eerst, pad))) return eerst;
  for (const k of LADE_KANTEN) {
    const g = klepGereedschap(o, pad, "schuif", k);
    if (!isWeigering(pasToe(o, g, pad))) return g;
  }
  return eerst;
}

/**
 * MU17: de schakelaar van het dek van de cel: op het bovenste niveau "Bovenkant dicht", lager "Tussenbodem". Aan = een
 * vast dek (een dekseltje of klep telt niet als dicht). De klik zet het dek of haalt het weg; kan dat niet (LC2: boven
 * een lade ligt altijd een vast dek), dan de weigering.
 */
export function dekSchakelaar(o: Ontwerp, pad: string): Keuze<"dicht" | "tussenbodem"> | undefined {
  const cel = celOp(modulair(o), pad);
  if (!cel) return undefined;
  // LK1, V452, B10 (0.9.5): een lade van een groep boven elkaar heeft geen tussenbodem of dek, maar een ladeplank of
  // de bovenplaat (afgeleid, geen schakelaar)
  if (ladePlank(o, pad)) return undefined;
  const bovenste = cel.stap.niveau === cel.niveaus.length - 1;
  const aan = cel.niveau.dek?.soort === "vast";
  return keuze(o, pad, bovenste ? "dicht" : "tussenbodem", aan, { soort: "dek", dek: aan ? null : { soort: "vast" } });
}

/** GP1, GP5: de cel heeft een greep: een lade, een deurtje, een dekseltje of een klep, of (stap K) een losse bak. */
function heeftGreep(o: Ontwerp, pad: string): boolean {
  const n = celOp(modulair(o), pad)?.niveau;
  // H27.25, VZ3: een valse bodem heeft geen greep (het lusje is de enige greep)
  return !!n && (!!ladeIn(n) || !!deurIn(n) || (!!n.dek && n.dek.soort !== "vast" && n.dek.soort !== "vals") || !!bakIn(n));
}

/** MU19, GP5: van de cellen onder de muis (de binnenste eerst) de eerste met een greep; anders geen. */
export function greepCel(o: Ontwerp, paden: readonly string[]): string | undefined {
  return paden.find((p) => heeftGreep(o, p));
}

/**
 * MU14: grepen die alleen met `?proef=1` te kiezen zijn (zoals een module met de status proef). GP3, V85 (stap K): de
 * halve maan heeft haar vorm en recept; de lijst is leeg.
 */
export const GREPEN_PROEF: readonly string[] = [];
const greepProef: Weigering = { reden: "weiger.greepProef.reden", remedie: "weiger.greepProef.remedie" };

/**
 * GP1, MU15, MU16, MU18: de keuzes van de greep van de cel in de optiezone (lade: lusje · halve maan · knop; deurtje en
 * dek: lipje · knop; losse bak: lussen · duimuitsparing · geen). Zoals `pasToe` (GP5): eerst de lade, dan het deurtje,
 * dan het dek, dan de losse bak.
 */
export function greepKeuzes(o: Ontwerp, pad: string, proef = false, doel?: GreepDoel): Keuze[] {
  const n = celOp(modulair(o), pad)?.niveau;
  // GP5 (0.9.6, V578; O-096-8): met een doel de greep van dat deel. Het eerste deel van de cel krijgt geen doel in zijn
  // gereedschap: dat is dezelfde keuze als vóór 0.9.6 (G22)
  const delen = greepDoelen(o, pad);
  const kies = doel !== undefined && delen.some((d) => d.doel === doel) && delen[0]!.doel !== doel ? doel : undefined;
  const lade = kies && kies !== "module" ? undefined : ladeIn(n);
  const deur = kies && kies !== "deur" ? undefined : deurIn(n);
  // H27.25, VZ3: een valse bodem heeft geen greep (het lusje)
  const dek = (!kies || kies === "dek") && n?.dek && n.dek.soort !== "vast" && n.dek.soort !== "vals" ? n.dek : undefined;
  // GP1 (stap K): de losse bak: lussen · duimuitsparing · geen (na het dek: de volgorde van pasToe)
  const bak = kies && kies !== "module" ? undefined : bakIn(n);
  const [lijst, nu]: [readonly string[], string] | [[], ""] = lade ? [LADE_GREPEN, lade.greep ?? "lusje"] : deur ? [DEK_GREPEN, deur.greep ?? "lipje"] : dek ? [dekGrepen(dek.soort), dek.greep ?? "lipje"] : bak ? [BAK_GREPEN, bakGreep(bak)] : [[], ""];
  return lijst.map((g) => keuze(o, pad, g, g === nu, { soort: "greep", greep: g, ...(kies ? { doel: kies } : {}) }, !proef && GREPEN_PROEF.includes(g) ? greepProef : undefined));
}

/** GP5 (0.9.6, V578): een deel van de cel met een greep: het doel van Greep en Knop, en wat het is (voor de naam van de chip). */
export interface GreepDeel {
  doel: GreepDoel;
  deel: "lade" | "deur" | "dek" | "bak";
}

/**
 * GP5 (0.9.6, stap D; V578, O-096-8): de delen van de cel met een greep, in de volgorde van `pasToe`: de lade, het
 * deurtje, het dek (een klep, een dekseltje of een schuifdeksel), de losse bak. Het eerste is het deel waarop Greep en
 * Knop zonder doel werken. Eén deel (of geen): de bediening van vóór 0.9.6, zonder keuze.
 */
export function greepDoelen(o: Ontwerp, pad: string): GreepDeel[] {
  const n = celOp(modulair(o), pad)?.niveau;
  if (!n) return [];
  const uit: GreepDeel[] = [];
  if (ladeIn(n)) uit.push({ doel: "module", deel: "lade" });
  if (deurIn(n)) uit.push({ doel: "deur", deel: "deur" });
  if (n.dek && n.dek.soort !== "vast" && n.dek.soort !== "vals") uit.push({ doel: "dek", deel: "dek" });
  if (bakIn(n) && !ladeIn(n)) uit.push({ doel: "module", deel: "bak" });
  return uit;
}

/**
 * GP4, GP5 (0.9.6, V578): de knop van de cel: van het deel `doel`, of (zonder doel) de eerste knop van de cel (lade,
 * deurtje, dek), zoals `pasToe`. `doel` in de uitkomst: het doel voor het gereedschap Knop (undefined = zonder doel, de
 * eerste knop: het gereedschap van vóór 0.9.6). Geen knop: undefined.
 */
export function knopVanCel(o: Ontwerp, pad: string, doel?: GreepDoel): { knop: Dek["knop"]; doel?: GreepDoel } | undefined {
  const n = celOp(modulair(o), pad)?.niveau;
  if (!n) return undefined;
  const lade = ladeIn(n);
  const deur = deurIn(n);
  const delen: [GreepDoel, { greep?: string; knop?: Dek["knop"] } | undefined][] = [["module", lade], ["deur", deur], ["dek", n.dek]];
  const eerste = delen.find(([, x]) => x?.greep === "knop");
  if (doel === undefined) return eerste ? { knop: eerste[1]!.knop } : undefined;
  const eigen = delen.find(([d]) => d === doel)?.[1];
  if (eigen?.greep !== "knop") return undefined;
  return { knop: eigen.knop, ...(eerste && eerste[0] === doel ? {} : { doel }) };
}

/** GP5: het gereedschap Greep wisselt de greep van de cel: de volgende keuze die kan, in de volgorde van GP1. */
export function volgendeGreep(o: Ontwerp, pad: string, proef = false, doel?: GreepDoel): Gereedschap | undefined {
  const k = greepKeuzes(o, pad, proef, doel);
  const i = k.findIndex((x) => x.aan);
  for (let j = 1; j < k.length; j++) {
    const x = k[(i + j) % k.length]!;
    if (!x.weigering) return x.gereedschap;
  }
  return undefined;
}

/**
 * MU23 (MR29): het deel van de schuif Uit elkaar dat de doos opent. Met kleppen, dekseltjes of lades van modules de
 * helft: het eerste kwart de doos, het tweede kwart de modules (standBij: t 0–0,5 en 0,5–1); anders een kwart.
 */
export function openDeel(r: TemplateResultaat): number {
  return r.modulair?.kleppen?.length || r.modulair?.lades?.length || r.modulair?.deuren?.length ? 0.5 : 0.25;
}

/** MU29: de twee rijen chips van een drager: de soort en de zijden. */
export interface DragerKeuzes {
  soorten: Keuze<DragerSoort>[];
  zijden: Keuze<DragerZijden>[];
}

const ZIJDEN: readonly DragerZijden[] = [...DRAGERS, "geen"];

/**
 * MU29 (K2): de keuzes van een drager. `niveau`: de drager van het niveau van de cel (niveau 1 ligt op de bodem: geen,
 * MA5). `dek`: de deksteunen van het dek op de cel (DK2: alleen op het bovenste niveau). Grijs met de reden (DR2, DR6,
 * DR7, LC2).
 */
export function dragerKeuzes(o: Ontwerp, pad: string, van: "niveau" | "dek"): DragerKeuzes | undefined {
  const cel = celOp(modulair(o), pad);
  if (!cel) return undefined;
  if (van === "niveau") {
    if (cel.stap.niveau === 0) return undefined;
    const soort = cel.niveau.dragerSoort ?? "steun";
    const zijde = cel.niveau.drager ?? "kort";
    return {
      soorten: DRAGERSOORTEN.map((s) => keuze(o, pad, s, s === soort, { soort: "dragerSoort", dragerSoort: s })),
      zijden: ZIJDEN.map((z) => keuze(o, pad, z, z === zijde, { soort: "drager", drager: z })),
    };
  }
  const dek = cel.niveau.dek;
  if (!dek || cel.stap.niveau !== cel.niveaus.length - 1) return undefined;
  // DR1, G11: de standaard (steun, korte zijden) is geen veld
  const met = (veld: "dragerSoort" | "drager", w: string, standaard: string): Gereedschap => {
    const { [veld]: _weg, ...rest } = dek;
    void _weg;
    return { soort: "dek", dek: w === standaard ? rest : { ...rest, [veld]: w } };
  };
  return {
    soorten: DRAGERSOORTEN.map((s) => keuze(o, pad, s, s === (dek.dragerSoort ?? "steun"), met("dragerSoort", s, "steun"))),
    zijden: ZIJDEN.map((z) => keuze(o, pad, z, z === (dek.drager ?? "kort"), met("drager", z, "kort"))),
  };
}

/** MU5: het pad van de ruimte waarin de cel ligt: "" (de doos) of het pad van de cel met de losse bak. */
const ruimteVan = (pad: string): string => (pad.includes("/") ? pad.slice(0, pad.lastIndexOf("/")) : "");

/**
 * MU31 (K10): het doel van het gereedschap Vakken bij een klik op de cel `pad`. Een cel met een niveau of een dek
 * erboven: die cel (de vakken komen in de cel, DR6). Een vak met één niveau en zonder dek: de ruimte eromheen, zoals in
 * 0.8.5. Alt: altijd de ruimte eromheen (zoals MU5).
 */
export function vakkenDoel(o: Ontwerp, pad: string, alt: boolean): string {
  if (alt) return ruimteVan(pad);
  const cel = celOp(modulair(o), pad);
  if (!cel) return ruimteVan(pad);
  // een cel met een losse bak: de ruimte van die bak (0.8.5)
  if (cel.niveau.module?.soort === "bak") return pad;
  const boven = cel.niveaus[cel.stap.niveau + 1];
  return boven || cel.niveau.dek || cel.niveau.ruimte ? pad : ruimteVan(pad);
}

/**
 * MU19, MU20: de cel van een blok van een module (lade, dek, dekseltje, klep, deurtje en zijn aanslag, lipje, knop):
 * de cel waar de module op of in staat. Een ander blok: undefined.
 */
export function celVanBlok(r: TemplateResultaat, id: string, volgt?: string): string | undefined {
  const plan = r.modulair;
  if (!plan) return undefined;
  const ids = volgt ? [id, volgt] : [id];
  return (
    plan.dekken?.find((d) => ids.includes(d.blok))?.pad ??
    // MG23 (bouwplan 0.8.7): ook het magneetvlak en zijn steun horen bij de cel van de klep
    plan.kleppen?.flatMap((k) => k.exemplaren).find((e) => [...e.blokken, ...(e.magneet ? [e.magneet.vlak, e.magneet.steun] : [])].some((b) => ids.includes(b)))?.pad ??
    plan.lades?.flatMap((l) => l.exemplaren).find((e) => e.blokken.some((b) => ids.includes(b)))?.pad ??
    plan.deuren?.flatMap((d) => d.exemplaren).find((e) => [...e.blokken, e.aanslag].some((b) => ids.includes(b)))?.pad ??
    // bouwplan 0.8.7, MU34: de inzet
    plan.inzetten?.flatMap((i) => i.exemplaren).find((e) => e.blokken.some((b) => ids.includes(b)))?.pad ??
    // FP1 (0.9.5): de frontplaat (LF) hoort bij de cel van haar lade (haar segment)
    frontplaatCel(r, ids)
  );
}

/** FP1 (0.9.5): de cel van een frontplaat LF<nr> van een lade in een cel: het segment van het blok, als daar een lade is. */
function frontplaatCel(r: TemplateResultaat, ids: string[]): string | undefined {
  const b = r.blokken.find((x) => ids.includes(x.id) && x.code.startsWith("LF"));
  const pad = b?.segment;
  return pad && r.modulair?.lades?.some((l) => l.exemplaren.some((e) => e.pad === pad)) ? pad : undefined;
}

/**
 * MU30, MU31 (K10): het segment van de groep Vakken voor de cel `pad`: haar eigen ruimte, of (nog zonder vakken) één vak
 * met de netto maat van de cel. Een wijziging gaat door `zetVakindeling` → `pasToe` op die cel (DR6: de eigen ruimte).
 */
export function vakkenSegment(o: Ontwerp, r: TemplateResultaat, pad: string): SegmentResultaat | undefined {
  const eigen = r.segmenten[pad];
  if (eigen) return eigen;
  const cel = cellenVan(o).find((c) => c.pad === pad);
  const plaats = r.modulair?.cellen.find((c) => c.pad === pad);
  if (!cel || !plaats) return undefined;
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const netto = { lengte: cel.netto.lengte, breedte: cel.netto.breedte };
  const vakindeling = legeRuimte().vakindeling;
  return { netto, vakindeling, maten: vakMaten(vakindeling, netto, schotDikte(t, P)), hs: schotHoogte(cel.netto.hoogte + P, P), voet: plaats.min[1] };
}

/** MU41: de naam van een magneet uit de lijst (MG4): vorm-l×b×d. */
export const magneetNaam = (m: { vorm: string; l: number; b: number; d: number }): string => `${m.vorm}-${m.l}x${m.b}x${m.d}`;

/**
 * MU41 (bouwplan 0.8.7): de optiezone van het gereedschap Sluiting op een lade: aan/uit; met de vanger aan de magneten
 * van MG4, het paar (magneet of staal) en "Automatisch" (de plaats van S3, MG22). Geen lade in de cel: null.
 */
export function vangerKeuzes(o: Ontwerp, pad: string): { module: "lade" | "klep" | "deur"; aan: Keuze<"aan">; magneten: Keuze[]; paren: Keuze<"magneet" | "staal">[]; automatisch: Keuze<"auto"> } | null {
  // MU41 (bouwplan 0.8.7, stap I): ook op een deurtje, een klep en een dekseltje (niet op een vast dek)
  const niveau = celOp(modulair(o), pad)?.niveau;
  const lade = ladeIn(niveau);
  const deur = deurIn(niveau);
  const dek = niveau?.dek && niveau.dek.soort !== "vast" ? niveau.dek : undefined;
  if (!lade && !deur && !dek) return null;
  const v = lade ? lade.vanger : deur ? deur.magneet : dek!.magneet;
  const module = lade ? ("lade" as const) : deur ? ("deur" as const) : ("klep" as const);
  const aan = keuze(o, pad, "aan" as const, !!v, { soort: "magneet" });
  const automatisch = keuze(o, pad, "auto" as const, !v?.plaats, { soort: "magneet", plaats: null });
  if (!v) return { module, aan, magneten: [], paren: [], automatisch };
  const magneten = MAGNEET_LIJST.map((m) => keuze(o, pad, magneetNaam(m), magneetNaam(m) === magneetNaam(v.magneet), { soort: "magneet", magneet: { vorm: m.vorm, l: m.l, b: m.b, d: m.d } }));
  const paren = (["magneet", "staal"] as const).map((p) => keuze(o, pad, p, v.paar === p, { soort: "magneet", paar: p }));
  return { module, aan, magneten, paren, automatisch };
}

/**
 * MU42 (bouwplan 0.8.7, stap J): de schakelaars Venster en Folie van het dek van de cel. Venster aan zet de standaard
 * (VN2), uit haalt het weg; Folie (VN4) is er pas met een venster. Een tussenbodem: de schakelaar grijs met de reden
 * (VN1). Een cel zonder dek: geen schakelaar. `maat` is het venster zoals het nu is (de getallen van Eigenschappen).
 */
export function vensterKeuzes(o: Ontwerp, pad: string): { venster: Keuze<"venster">; folie: Keuze<"folie"> | null; maat?: { x: number; y: number; l: number; b: number } } | null {
  const dek = celOp(modulair(o), pad)?.niveau.dek;
  // H27.25, VN1: een valse bodem en een schuifdeksel hebben geen venster (geen chip)
  if (!dek || dek.soort === "vals" || dek.soort === "schuif") return null;
  const v = dek.venster;
  const venster = keuze(o, pad, "venster" as const, !!v, { soort: "venster", aan: !v });
  if (!v) return { venster, folie: null };
  return { venster, folie: keuze(o, pad, "folie" as const, !!v.folie, { soort: "venster", folie: !v.folie }), maat: { x: v.x, y: v.y, l: v.l, b: v.b } };
}

/**
 * H27.23, DI5 (bouwplan 0.9, 0.9.2): waar het gereedschap Dikte op werkt, voor het blok onder de muis. Een steun of
 * richel: de drager van het niveau dat erop rust; de deksteunen van het bovenste niveau en de scharniersteun van een
 * klep: de deksteunen van het dek (V298). Een plaat van een dek, klep of dekseltje: het dek. Het deurtje: het deurtje (de
 * aanslag houdt t, V300). Een losse bak of een lade (zonder hun schotten, V300): de module. Anders: undefined.
 */
export function dikteDoel(o: Ontwerp, r: TemplateResultaat, blok: string): { pad: string; doel: DikteDoel } | undefined {
  const plan = r.modulair;
  if (!plan) return undefined;
  const paden = new Set(cellenVan(o).map((c) => c.pad));
  for (const s of plan.steunen)
    for (const ex of s.exemplaren)
      for (const p of ex) {
        if (p.blok !== blok) continue;
        // ME1: de eigenaar is het niveau eronder; het niveau erboven heeft dezelfde voorvoegsel en het volgende nummer
        const deel = p.eigenaar.split(".");
        const boven = [...deel.slice(0, -1), String(Number(deel[deel.length - 1]) + 1)].join(".");
        return paden.has(boven) ? { pad: boven, doel: "drager" } : { pad: p.eigenaar, doel: "dekDrager" };
      }
  for (const k of plan.kleppen ?? [])
    for (const e of k.exemplaren) {
      if (e.scharniersteun === blok) return { pad: e.pad, doel: "dekDrager" };
      if (e.blokken.includes(blok) && blok !== e.magneet?.vlak && blok !== e.magneet?.steun) return { pad: e.pad, doel: "dek" };
    }
  const dek = plan.dekken?.find((d) => d.blok === blok);
  if (dek) return { pad: dek.pad, doel: "dek" };
  for (const d of plan.deuren ?? []) for (const e of d.exemplaren) if (e.blok === blok || (e.blokken.includes(blok) && blok !== e.aanslag)) return { pad: e.pad, doel: "deur" };
  for (const l of plan.lades ?? []) for (const e of l.exemplaren) if (e.blokken.includes(blok)) return { pad: e.pad, doel: "module" };
  for (const b of plan.bakken) for (const e of b.exemplaren) if (e.blokken.includes(blok)) return { pad: e.pad, doel: "module" };
  return undefined;
}

/** H27.23, DI5: de dikte van het doel in de cel: het veld (eigen) of t van het ontwerp (`eigen` = false). */
export function dikteVanDoel(o: Ontwerp, pad: string, doel: DikteDoel): { waarde: number; eigen: boolean } {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const niveau = celOp(m, pad)?.niveau;
  if (!niveau) return { waarde: t, eigen: false };
  const lade = ladeIn(niveau);
  const bak = bakIn(niveau);
  const veld =
    doel === "module" ? (bak ?? lade)?.dikte : doel === "drager" ? niveau.dragerDikte : doel === "deur" ? deurIn(niveau)?.dikte : doel === "dek" ? niveau.dek?.dikte : niveau.dek?.dragerDikte;
  return { waarde: veld ?? t, eigen: veld !== undefined };
}

/**
 * H27.25, KT1, KT3, VL2 (bouwplan 0.9, 0.9.3): de linten van de klepstoppen voor 3D: per lint het scharnier (de klep:
 * `klep.<pad>`, het deurtje: zijn `draai`) en de twee punten in de dichte stand. De UI rekent niets uit (MK4).
 */
export function klepstopLinten(r: TemplateResultaat): { draai: string; klep: [number, number, number]; zijkant: [number, number, number] }[] {
  const m = r.modulair;
  if (!m) return [];
  const kleppen = (m.kleppen ?? []).flatMap((k) => k.exemplaren.flatMap((e) => (e.linten ?? []).map((l) => ({ draai: `klep.${e.pad}`, klep: l.klep, zijkant: l.zijkant }))));
  const deuren = (m.deuren ?? []).flatMap((d) => d.exemplaren.flatMap((e) => (e.linten ?? []).map((l) => ({ draai: e.draai, klep: l.klep, zijkant: l.zijkant }))));
  // V349: de klepstop van het deksel van de basis scharnier (K3)
  const basis = (m.klepstop?.punten ?? []).map((l) => ({ draai: m.klepstop!.scharnier, klep: l.klep, zijkant: l.zijkant }));
  return [...kleppen, ...deuren, ...basis];
}

/**
 * H27.27, VV5, V414 (0.9.4): de keuzes van de vrije gaten van de cel. `kanten`: per zijde een chip "gat erbij" met het
 * voorstel van `gatVoorstel` (een cirkel Ø 20 midden in het deel van de cel; het schot aan die zijde als er een is), grijs
 * met de reden (gatDeur, gatPlaats, gatRand, …: MB2). `gaten`: de gaten die er zijn, met hun index (de getallen en de vorm
 * van Eigenschappen gaan door het gereedschap `gat` met `index`). Geen cel: null.
 */
export function gatKeuzes(o: Ontwerp, pad: string): { kanten: Keuze<Kant>[]; gaten: { index: number; gat: VrijGat }[] } | null {
  const cel = celOp(modulair(o), pad);
  if (!cel) return null;
  const kanten = (["voor", "achter", "links", "rechts"] as const).map((k) => {
    const voorstel = gatVoorstel(o, pad, k, true) ?? gatVoorstel(o, pad, k);
    // geen plaat aan die zijde (een cel in een losse bak of een eigen ruimte): het kader gatPlaats
    return keuze(o, pad, k, false, { soort: "gat", gat: voorstel ?? { kant: k, vorm: { vorm: "cirkel", x: 0, y: 0, l: 20, b: 20 } } }, voorstel ? undefined : { reden: "weiger.gatPlaats.reden", remedie: "weiger.gatPlaats.remedie" });
  });
  return { kanten, gaten: (cel.niveau.gaten ?? []).map((gat, index) => ({ index, gat })) };
}

/**
 * H27.27, SPI1–SPI3, V381, V401 (0.9.4): de schakelaar Acrylspiegel van de klep of het dekseltje van de cel, of (pad "")
 * van het deksel F of K3 van de basis; grijs met de reden (spiegelDek, spiegelVenster, spiegelKnop, spiegelRand). Met een
 * acrylspiegel ook de dikte (berekend = die van het karton, V301). Een cel zonder dek: null.
 */
export function acrylspiegelKeuzes(o: Ontwerp, pad: string): { aan: Keuze<"acrylspiegel">; dikte?: { waarde: number; vrij: boolean } } | null {
  const m = modulair(o);
  const huidig = pad === "" ? m.acrylspiegel : celOp(m, pad)?.niveau.dek?.acrylspiegel;
  if (pad !== "") {
    const dek = celOp(m, pad)?.niveau.dek;
    // SPI1, V369: geen chip bij een valse bodem of een tussenbodem (zoals het venster, VN1)
    if (!dek || dek.soort === "vals" || dek.soort === "schuif") return null;
  } else if (!ietsBoven(m)) return null;
  const aan = keuze(o, pad, "acrylspiegel" as const, !!huidig, { soort: "acrylspiegel", aan: !huidig });
  if (!huidig) return { aan };
  const t = o.instellingen.t ?? standaardInstellingen.t;
  return { aan, dikte: { waarde: huidig.dikte ?? t, vrij: huidig.dikte !== undefined } };
}

/**
 * H27.27, BE1–BE3, V373 (0.9.4): de keuzes van het plateau in de cel: bed of door, 1–3 lagen (bed met 1 laag grijs:
 * plateauLagen), en de maten die de kern rekent (P, de steun, de speling; alleen te lezen, behalve de speling). Geen
 * plateau: null.
 */
export function plateauKeuzes(o: Ontwerp, pad: string): { typen: Keuze<"bed" | "door">[]; lagen: Keuze<"1" | "2" | "3">[]; maten?: PlateauMaten; speling: { waarde: number; vrij: boolean } } | null {
  const pl = plateauIn(celOp(modulair(o), pad)?.niveau);
  if (!pl) return null;
  const typen = (["bed", "door"] as const).map((w) => keuze(o, pad, w, pl.type === w, { soort: "plateau", type: w }));
  const lagen = (["1", "2", "3"] as const).map((w) => keuze(o, pad, w, String(pl.lagen) === w, { soort: "plateau", lagen: Number(w) as 1 | 2 | 3 }));
  const maten = cellenVan(o).find((c) => c.pad === pad)?.plateau?.maten;
  return { typen, lagen, ...(maten ? { maten } : {}), speling: { waarde: maten?.speling ?? PLATEAU_REGELS.speling, vrij: pl.speling?.status === "vastgezet" } };
}

/**
 * H27.27, VM1–VM4, V374, V389 (0.9.4): het voorwerp van het vak van de cel en de schakelaar "Maat van het voorwerp"
 * (grijs zonder voorwerp). Geen cel: null.
 */
export function voorwerpKeuzes(o: Ontwerp, pad: string): { voorwerp?: Voorwerp; maat: Keuze<"maat"> } | null {
  const cel = celOp(modulair(o), pad);
  if (!cel) return null;
  const vak = cel.ruimte.vakindeling.rijen[cel.stap.rij]?.vakken[cel.stap.vak];
  if (!vak) return null;
  const v = vak.voorwerp;
  const maat = keuze(o, pad, "maat" as const, !!vak.voorwerpMaat, { soort: "voorwerp", maat: !vak.voorwerpMaat }, v ? undefined : { reden: "weiger.voorwerpGeen.reden", remedie: "weiger.voorwerpGeen.remedie" });
  return { ...(v ? { voorwerp: v } : {}), maat };
}

/**
 * FP1, V449, V465 (bouwplan 0.9, 0.9.5): de chip Frontplaat van de lade in de cel en, met een frontplaat, haar dikte
 * (standaard 3 = berekend, eigen dikte 1 tot en met 4 in stappen van 0,5 = vrij, 27.23). Grijs met de reden
 * (frontplaatMaan, frontplaatBak met de uitsteek, frontplaatVoorklep). Een cel zonder lade: null.
 */
export function frontplaatKeuzes(o: Ontwerp, pad: string): { aan: Keuze<"frontplaat">; dikte?: { waarde: number; vrij: boolean } } | null {
  const lade = ladeIn(celOp(modulair(o), pad)?.niveau);
  if (!lade) return null;
  const nu = lade.frontplaat;
  const aan = keuze(o, pad, "frontplaat" as const, !!nu, { soort: "frontplaat", aan: !nu });
  if (!nu) return { aan };
  return { aan, dikte: { waarde: nu.dikte ?? FRONTPLAAT_DIKTE, vrij: nu.dikte !== undefined } };
}

/**
 * MR19, MR20; LR1, V447 (0.9.5): de schakelaars Lussen en Schuifbak van de losse bak in de cel. Een bakje in een lade
 * (`bakje`): geen lussen en geen schuif, dus beide grijs met de reden (ladeRuimte). Een cel zonder bak: null.
 */
export function bakKeuzes(o: Ontwerp, pad: string): { bakje: boolean; lussen: Keuze<"lussen">; schuif: Keuze<"schuif"> } | null {
  const m = modulair(o);
  const bak = bakIn(celOp(m, pad)?.niveau);
  if (!bak) return null;
  const ouder = ruimteVan(pad);
  const bakje = ouder !== "" && !!ladeIn(celOp(m, ouder)?.niveau);
  return {
    bakje,
    lussen: keuze(o, pad, "lussen" as const, !!bak.lussen, { soort: "lussen", aan: !bak.lussen }),
    schuif: keuze(o, pad, "schuif" as const, !!bak.schuif, { soort: "schuif", aan: !bak.schuif }),
  };
}

/**
 * LK1, V452, B10 (bouwplan 0.9, 0.9.5): de plank boven een lade van een groep boven elkaar: "tussen" (een ladeplank LG)
 * of "boven" (de bovenplaat gelijk met de rand). Geen groep (of geen lade): undefined; dan blijven de tussenbodem en
 * het dek van LC2 (G22).
 */
export function ladePlank(o: Ontwerp, pad: string): "tussen" | "boven" | undefined {
  const cel = celOp(modulair(o), pad);
  // snelle eerste toets: een lade in een cel van de doos, met een tweede lade in hetzelfde vak
  if (!cel || pad.includes("/") || !ladeIn(cel.niveau) || cel.niveaus.filter((n) => ladeIn(n)).length < 2) return undefined;
  return ladePlanken(o).get(pad);
}

/**
 * LR1, V459 (bouwplan 0.9, 0.9.5): het doel van Niveau of Bak bij een klik op de lade in de cel `pad`: de cel in de lade
 * (`<pad>/r.v.0`) die de lade haar ruimte geeft. Heeft de lade vakken (LC5), dan het vak onder de muis (x, z in mm, in
 * de ruimte van het model), zoals de ruimte ze krijgt (B1: de vakindeling verhuist naar de ruimte). Een lade die al een
 * ruimte heeft (haar cellen staan in het plan), of een cel zonder lade: undefined.
 */
export function ladeRuimteDoel(o: Ontwerp, r: Pick<TemplateResultaat, "blokken" | "modulair">, pad: string, x: number, z: number): string | undefined {
  const lade = ladeIn(celOp(modulair(o), pad)?.niveau);
  if (!lade || lade.ruimte) return undefined;
  const vi = lade.vakindeling;
  if (!vi) return `${pad}/0.0.0`;
  const ex = r.modulair?.lades?.flatMap((l) => l.exemplaren).find((e) => e.pad === pad);
  const bodem = ex ? r.blokken.find((b) => ex.blokken.includes(b.id) && b.code.startsWith("LB")) : undefined;
  if (!bodem) return `${pad}/0.0.0`;
  // LR1: de ruimte heeft x dwars en y in de schuifrichting; bij een lade links of rechts is dwars de z-as (gewisseld)
  const wissel = lade.kant === "links" || lade.kant === "rechts";
  const [u0, u1, pu] = wissel ? [bodem.min[2], bodem.max[2], z] : [bodem.min[0], bodem.max[0], x];
  const [v0, v1, pv] = wissel ? [bodem.min[0], bodem.max[0], x] : [bodem.min[2], bodem.max[2], z];
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const vakken = vakRechthoeken(vakMaten(vi, { lengte: u1 - u0, breedte: v1 - v0 }, schotDikte(t, P)));
  const [a, b] = [pu - u0, pv - v0];
  const afstand = (q: (typeof vakken)[number]) => Math.hypot(Math.max(q.x - a, 0, a - q.x - q.b), Math.max(q.y - b, 0, b - q.y - q.h));
  const vak = vakken.reduce((beste, q) => (afstand(q) < afstand(beste) ? q : beste));
  return `${pad}/${vak.rij}.${vak.vak}.0`;
}

/** De bewegingen van de bakken met een lade (LN2: `bak.<pad>`) en de lades die erin staan (`naBak`). */
function bakBewegingen(r: Pick<TemplateResultaat, "lades">): { bakken: Set<string>; lades: Set<string> } {
  const lades = (r.lades ?? []).filter((l) => l.naBak);
  return { bakken: new Set(lades.map((l) => l.naBak!)), lades: new Set(lades.map((l) => l.id)) };
}

/**
 * 6.2, LN2, V469 (bouwplan 0.9, 0.9.5): de naam van elke schuif in het venster Open en dicht, in de volgorde van
 * `r.lades`: het deksel, de kappen, een lade (met een nummer als er meer zijn) of (nieuw) de losse bak met een lade
 * (`drie-d.bak`). Zonder bak met een lade zoals vroeger (G22).
 */
export function bewegingNamen(r: Pick<TemplateResultaat, "lades">): { id: string; sleutel: "drie-d.deksel" | "drie-d.kappen" | "drie-d.lade" | "drie-d.bak"; nummer?: number }[] {
  const lades = r.lades ?? [];
  const { bakken } = bakBewegingen(r);
  const gewoon = lades.filter((l) => !bakken.has(l.id));
  const bak = lades.filter((l) => bakken.has(l.id));
  return lades.map((l) => {
    if (bakken.has(l.id)) return { id: l.id, sleutel: "drie-d.bak" as const, ...(bak.length > 1 ? { nummer: bak.indexOf(l) + 1 } : {}) };
    if (l.id === "deksel") return { id: l.id, sleutel: "drie-d.deksel" as const };
    if (l.id === "kappen") return { id: l.id, sleutel: "drie-d.kappen" as const };
    return { id: l.id, sleutel: "drie-d.lade" as const, ...(gewoon.length > 1 ? { nummer: gewoon.indexOf(l) + 1 } : {}) };
  });
}

/**
 * MU9, LN2, B6, V469 (bouwplan 0.9, 0.9.5): de stand onder Uit elkaar. Uit elkaar tilt de bak en zijn lade (`uitElkaar`);
 * de beweging van de bak (`bak.<pad>`) en de lade met `naBak` staan dan op 0, anders gaat de bak twee keer omhoog (geen
 * dubbele lift). De rest volgt `standBij`. Zonder bak met een lade: dezelfde stand (G22).
 */
export function uitElkaarStand(r: Pick<TemplateResultaat, "lades">, s: Stand): Stand {
  const { bakken, lades } = bakBewegingen(r);
  if (bakken.size === 0) return s;
  return { ...s, lades: Object.fromEntries(Object.entries(s.lades).map(([id, f]) => [id, bakken.has(id) || lades.has(id) ? 0 : f])) };
}

/**
 * GP5 (0.9.6, stap D; V578): het doel van Greep voor het blok onder de muis: de lade of de losse bak (module), het
 * deurtje of het dek waar het blok bij hoort (ook zijn lipje of knop: `volgt`). Een ander blok: undefined (het eerste
 * deel van de cel, zoals altijd).
 */
export function greepDoelVanBlok(r: Pick<TemplateResultaat, "modulair">, id: string, volgt?: string): GreepDoel | undefined {
  const plan = r.modulair;
  if (!plan) return undefined;
  const ids = volgt ? [id, volgt] : [id];
  const in_ = (blokken: readonly (string | undefined)[]) => blokken.some((b) => b !== undefined && ids.includes(b));
  if (plan.kleppen?.some((k) => k.exemplaren.some((e) => in_(e.blokken))) || plan.dekken?.some((d) => in_([d.blok]))) return "dek";
  if (plan.deuren?.some((d) => d.exemplaren.some((e) => in_([...e.blokken, e.aanslag])))) return "deur";
  if (plan.lades?.some((l) => l.exemplaren.some((e) => in_(e.blokken))) || plan.bakken.some((b) => b.exemplaren.some((e) => in_(e.blokken)))) return "module";
  return undefined;
}

// ------------------------------------------------------------------ 27.31, SI1–SI3 (0.9.6, stap D; V578): de sierkeuzes

/**
 * SI1 (V536, V559): de chip Vulling van de klep of het dekseltje van de cel, of (pad "") van het losse deksel F van de
 * basis bak; grijs met de reden (`vullingDek`, `vullingGreep`, `vullingVenster`). Met een vulling ook haar dikte
 * (standaard 3 = berekend; 1 tot en met 5). Een cel zonder dek, of een doos zonder los deksel: null.
 */
export function vullingKeuzes(o: Ontwerp, pad: string): { aan: Keuze<"vulling">; dikte?: { waarde: number; vrij: boolean; min: number; max: number } } | null {
  const m = modulair(o);
  let huidig: number | undefined;
  if (pad === "") {
    huidig = m.vulling;
    // zonder deksel geen chip (de schakelaar Deksel staat ernaast); een vulling die er nog staat, blijft weg te halen
    if (BASIS[m.basis].deksel !== "keuze" || (!m.deksel && huidig === undefined)) return null;
  } else {
    const dek = celOp(m, pad)?.niveau.dek;
    if (!dek) return null;
    huidig = dek.vulling;
  }
  const aan = keuze(o, pad, "vulling" as const, huidig !== undefined, { soort: "vulling", aan: huidig === undefined });
  if (huidig === undefined) return { aan };
  return { aan, dikte: { waarde: huidig, vrij: huidig !== VULLING.dikte, min: VULLING.min, max: VULLING.max } };
}

/**
 * SI2 (V537, V558): de voetjes onder de doos: Geen · Blokjes · Gekocht, grijs met de reden (`voetjesBasis`,
 * `voetjesKlein`). Bij gekochte voetjes de doorsnee en de hoogte (standaard 10 × 5 = berekend).
 */
export function voetjesKeuzes(o: Ontwerp): { soorten: Keuze<"geen" | "blokjes" | "gekocht">[]; maat?: Record<"doorsnee" | "hoogte", { waarde: number; vrij: boolean }> } {
  const v = modulair(o).voetjes;
  const nu = v?.soort ?? "geen";
  const soorten = [
    keuze(o, "", "geen" as const, nu === "geen", { soort: "voetjes", voetjes: null }),
    keuze(o, "", "blokjes" as const, nu === "blokjes", { soort: "voetjes", voetjes: { soort: "blokjes" } }),
    keuze(o, "", "gekocht" as const, nu === "gekocht", { soort: "voetjes", voetjes: v?.soort === "gekocht" ? { ...v } : { soort: "gekocht" } }),
  ];
  if (v?.soort !== "gekocht") return { soorten };
  return { soorten, maat: { doorsnee: { waarde: v.doorsnee ?? VOETJES.gekocht.doorsnee, vrij: v.doorsnee !== undefined }, hoogte: { waarde: v.hoogte ?? VOETJES.gekocht.hoogte, vrij: v.hoogte !== undefined } } };
}

/** SI3: een etiketvak zoals het nu is: het venster, de rand (de standaard = berekend) en de plaats van het bord (afgeleid of eigen). */
export interface EtiketStand {
  venster: { b: number; h: number; vrij: boolean };
  rand: { waarde: number; vrij: boolean };
  /** De linkeronderhoek van het bord op de wand of de frontplaat; ontbreekt als het etiketvak niet gebouwd wordt (een melding). */
  plaats?: { x: number; y: number; vrij: boolean };
}

/**
 * SI3 (V538, V559): het etiketvak van de cel. `kanten`: op een wand van het vak (één per cel; een klik op de kant die aan
 * staat, haalt het weg), grijs met de reden (`etiketPast`, `etiketBedekt`). `front`: op de frontplaat van de lade in de
 * cel (grijs met `etiketFront` zonder frontplaat); geen lade: geen chip. `wand` en `lade`: het etiketvak dat er is. `romp`:
 * de naam van de romp (voor de wanden die alleen daar bedekt zijn). Geen cel: null.
 */
export function etiketKeuzes(o: Ontwerp, pad: string, romp?: string, vooraf?: { venster?: { b: number; h: number }; rand?: number }): { kanten: Keuze<Kant>[]; front: Keuze<"front"> | null; wand?: EtiketStand & { kant: Kant }; lade?: EtiketStand } | null {
  const n = celOp(modulair(o), pad)?.niveau;
  if (!n) return null;
  const lade = ladeIn(n);
  const e = n.etiketvak;
  // SI3 (stap D, V580): `vooraf`: de maten van een etiketvak dat er nog niet is (het venster en de rand vóór het
  // plaatsen: "Kies een kleiner etiketvak" is dan uit te voeren); het etiketvak dat er is, houdt zijn eigen maten
  const nieuw = (aan: boolean) => (aan || !vooraf ? {} : { ...(vooraf.venster ? { venster: vooraf.venster } : {}), ...(vooraf.rand !== undefined ? { rand: vooraf.rand } : {}) });
  const kanten = (["voor", "achter", "links", "rechts"] as const).map((k) => keuze(o, pad, k, e?.kant === k, { soort: "etiketvak", kant: k, ...nieuw(e?.kant === k) }));
  const front = lade ? keuze(o, pad, "front" as const, lade.etiketvak !== undefined, { soort: "etiketvak", ...nieuw(lade.etiketvak !== undefined) }) : null;
  const plannen = e || lade?.etiketvak ? etiketPlannen(o, romp).plannen.filter((x) => x.pad === pad) : [];
  const stand = (x: Pick<Etiketvak, "venster" | "rand" | "plaats">, op: "wand" | "frontplaat"): EtiketStand => {
    const plan = plannen.find((q) => q.op === op);
    return {
      venster: { b: x.venster?.b ?? ETIKET.venster.b, h: x.venster?.h ?? ETIKET.venster.h, vrij: x.venster !== undefined },
      rand: { waarde: x.rand ?? ETIKET.rand, vrij: x.rand !== undefined },
      ...(plan ? { plaats: { x: plan.plaats.x0, y: plan.plaats.y0, vrij: x.plaats !== undefined } } : x.plaats ? { plaats: { ...x.plaats, vrij: true } } : {}),
    };
  };
  return { kanten, front, ...(e?.kant ? { wand: { ...stand(e, "wand"), kant: e.kant } } : {}), ...(lade?.etiketvak ? { lade: stand(lade.etiketvak, "frontplaat") } : {}) };
}
