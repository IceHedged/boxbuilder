// Bouwplan 0.8.6, stap G (hoofdstuk 8: MU15–MU17, MU19, MU23, MU29–MU31): wat de bediening van de modulaire doos van
// de kern vraagt. De keuzes van de optiezone en van Eigenschappen, elk met het gereedschap dat zij toepast en, als het
// niet kan, de weigering van `pasToe` (MB2: grijs met de reden). De UI rekent zelf niets uit (MK4). Geen DOM.
import { schotDikte, schotHoogte } from "../bouwstenen/schotten";
import { vakMaten } from "../bouwstenen/vakindeling";
import { P, standaardInstellingen, type Ontwerp } from "../ontwerp";
import type { SegmentResultaat, TemplateResultaat } from "../templates/type";
import { BAK_GREPEN, bakGreep, bakIn, celOp, DEK_GREPEN, deurIn, DRAGERS, DRAGERSOORTEN, LADE_GREPEN, LADE_KANTEN, ladeIn, legeRuimte, STANDAARD_MODULAIR, type Dek, type DekSoort, type DragerSoort, type DeurScharnier, type DragerZijden, type Kant } from "./boom";
import { cellenVan } from "./cellen";
import { MAGNEET_LIJST } from "../bouwstenen/magneet";
import { isWeigering, pasToe, type DikteDoel, type Gereedschap, type Weigering } from "./gereedschap";
import type { ModulairPlan } from "./modules";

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

/** MA2, MU40 (bouwplan 0.8.7): de keuzes van de basisdoos: Bak · Scharnierdoos · Magneetdoos, grijs met de reden (MG19). */
export function basisKeuzes(o: Ontwerp): Keuze<"bak" | "scharnier" | "magneet">[] {
  const nu = modulair(o).basis;
  return (["bak", "scharnier", "magneet"] as const).map((b) => keuze(o, "", b, nu === b, { soort: "basis", basis: b }));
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

/** MU18: de chips van het deurtje: de wand (in de volgorde van het gereedschap) en, als het er staat, de scharnierzijde. */
export function deurKeuzes(o: Ontwerp, pad: string): { kanten: Keuze<Kant>[]; scharnieren: Keuze<DeurScharnier>[] } {
  const nu = deurIn(celOp(modulair(o), pad)?.niveau);
  return {
    kanten: LADE_KANTEN.map((k) => keuze(o, pad, k, nu?.kant === k, { soort: "deur", kant: k })),
    scharnieren: nu ? (["links", "rechts"] as const).map((s) => keuze(o, pad, s, nu.scharnier === s, { soort: "deur", scharnier: s })) : [],
  };
}

/**
 * MU16: het gereedschap van de chips Klep · Dekseltje · Dicht. De greep, de knop, de speling en de deksteunen blijven;
 * het scharnier achter is de standaard (G11: geen veld). Een dicht dek heeft geen greep en geen scharnier (KP2, KP3).
 */
export function klepGereedschap(o: Ontwerp, pad: string, soort: DekSoort, kant?: Kant): Gereedschap {
  if (soort === "vast") return { soort: "dek", dek: { soort: "vast" } };
  const nu = celOp(modulair(o), pad)?.niveau.dek;
  const blijft: Partial<Dek> = nu && nu.soort !== "vast" ? { drager: nu.drager, dragerSoort: nu.dragerSoort, greep: nu.greep, knop: nu.knop, speling: nu.speling } : {};
  const scharnier = soort === "klep" ? (kant ?? (nu?.soort === "klep" ? nu.kant : undefined)) : undefined;
  const dek: Dek = { soort, ...Object.fromEntries(Object.entries(blijft).filter(([, w]) => w !== undefined)), ...(scharnier && scharnier !== "achter" ? { kant: scharnier } : {}) };
  return { soort: "dek", dek };
}

/** MU16: de drie chips van de klep in de optiezone: Klep · Dekseltje · Dicht. */
export function klepKeuzes(o: Ontwerp, pad: string): Keuze<DekSoort>[] {
  const nu = celOp(modulair(o), pad)?.niveau.dek?.soort;
  return (["klep", "los", "vast"] as const).map((s) => keuze(o, pad, s, nu === s, klepGereedschap(o, pad, s)));
}

/**
 * MU17: de schakelaar van het dek van de cel: op het bovenste niveau "Bovenkant dicht", lager "Tussenbodem". Aan = een
 * vast dek (een dekseltje of klep telt niet als dicht). De klik zet het dek of haalt het weg; kan dat niet (LC2: boven
 * een lade ligt altijd een vast dek), dan de weigering.
 */
export function dekSchakelaar(o: Ontwerp, pad: string): Keuze<"dicht" | "tussenbodem"> | undefined {
  const cel = celOp(modulair(o), pad);
  if (!cel) return undefined;
  const bovenste = cel.stap.niveau === cel.niveaus.length - 1;
  const aan = cel.niveau.dek?.soort === "vast";
  return keuze(o, pad, bovenste ? "dicht" : "tussenbodem", aan, { soort: "dek", dek: aan ? null : { soort: "vast" } });
}

/** GP1, GP5: de cel heeft een greep: een lade, een deurtje, een dekseltje of een klep, of (stap K) een losse bak. */
function heeftGreep(o: Ontwerp, pad: string): boolean {
  const n = celOp(modulair(o), pad)?.niveau;
  return !!n && (!!ladeIn(n) || !!deurIn(n) || (!!n.dek && n.dek.soort !== "vast") || !!bakIn(n));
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
export function greepKeuzes(o: Ontwerp, pad: string, proef = false): Keuze[] {
  const n = celOp(modulair(o), pad)?.niveau;
  const lade = ladeIn(n);
  const deur = deurIn(n);
  const dek = n?.dek && n.dek.soort !== "vast" ? n.dek : undefined;
  // GP1 (stap K): de losse bak: lussen · duimuitsparing · geen (na het dek: de volgorde van pasToe)
  const bak = bakIn(n);
  const [lijst, nu]: [readonly string[], string] | [[], ""] = lade ? [LADE_GREPEN, lade.greep ?? "lusje"] : deur ? [DEK_GREPEN, deur.greep ?? "lipje"] : dek ? [DEK_GREPEN, dek.greep ?? "lipje"] : bak ? [BAK_GREPEN, bakGreep(bak)] : [[], ""];
  return lijst.map((g) => keuze(o, pad, g, g === nu, { soort: "greep", greep: g }, !proef && GREPEN_PROEF.includes(g) ? greepProef : undefined));
}

/** GP5: het gereedschap Greep wisselt de greep van de cel: de volgende keuze die kan, in de volgorde van GP1. */
export function volgendeGreep(o: Ontwerp, pad: string, proef = false): Gereedschap | undefined {
  const k = greepKeuzes(o, pad, proef);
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
    plan.inzetten?.flatMap((i) => i.exemplaren).find((e) => e.blokken.some((b) => ids.includes(b)))?.pad
  );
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
  if (!dek) return null;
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
