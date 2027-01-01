// H27, 27.35 AK2, AK7, BO2, BO6, BO15 (0.9.12, fase D): de splitpennen per armstel voor de handleiding: welke bakken aan een
// ouder hangen, welke splitpen en welk gat bij elk onderdeel horen, en het onderdeel van de armen van elke maat. Alles
// komt uit het plan (`plan.bakken[].maten`, `plan.splitpen`). Dit bestand hoort bij de lichte laag: geen import van de
// regels. Zuivere functies, geen DOM. Alle maten in mm.
import type { Plaat } from "../../kern/bouwstenen/karton";
import { BASIS } from "../../kern/modulair/basis";
import type { Blok3D } from "../../kern/ruimte";
import type { Hulpmiddel, TemplateResultaat } from "../../kern/templates/type";

type Plan = NonNullable<NonNullable<TemplateResultaat["modulair"]>["zwenk"]>;
type Bak = Plan["bakken"][number];
export type Zwenkbak = Bak;
type Resultaat = { modulair?: TemplateResultaat["modulair"]; blokken?: readonly Blok3D[]; karton?: readonly Plaat[]; hulpmiddelen?: readonly Hulpmiddel[] };

const DOOS = BASIS.zwenk.segment;
/** Het onderdeel van de armen in het bouwplan; armen van een andere maat (ZAB, AK7): "arm.2". */
export const ARM_DEEL = "arm";
/** 27.35, AT4, AT6: de codes van de strip en van de stopnok van een trap, en hun onderdelen: een strip is een soort arm, de nok niet. */
export const STRIP_CODE = "ZT";
export const NOK_CODE = "ZN";
export const STRIP_DEEL = `${ARM_DEEL}.strip`;
export const NOK_DEEL = "nok";
export const isNokDeel = (id: string | undefined): boolean => !!id?.startsWith(NOK_DEEL);
export const isStripDeel = (id: string | undefined): boolean => !!id?.startsWith(STRIP_DEEL);
export const isArmDeel = (id: string | undefined): boolean => id === ARM_DEEL || !!id?.startsWith(`${ARM_DEEL}.`);
/**
 * HB9 (GV6): de naam van een romp als één sleutel, ook midden in een zin of als naam van een onderdeel: het nummer staat in de sleutel
 * ("onderdeel.zwenkLaag2" → "Zwenkbak, laag 2"; het patroon met # in de taal).
 */
const MET_NUMMER: Readonly<Record<string, string>> = { "box.romp.trapBakjeNr": "onderdeel.trapBakje", "box.romp.zwenkLaag": "onderdeel.zwenkLaag", "box.romp.zwenkLinksLaag": "onderdeel.zwenkLinksLaag", "box.romp.zwenkRechtsLaag": "onderdeel.zwenkRechtsLaag", "box.romp.vasteBak": "onderdeel.vasteBak" };
export const naamMetNummer = (naam: { sleutel: string; waarden?: Record<string, string> }): string => (MET_NUMMER[naam.sleutel] !== undefined && naam.waarden?.n !== undefined ? `${MET_NUMMER[naam.sleutel]}${naam.waarden.n}` : naam.sleutel);
/** AK7: de letter van de armen van een andere maat (`armCode` van armstel.ts). */
export const ARM_SOORT = /^ZA([B-Z])$/;
/** AK7: het onderdeel van de armen met deze code (ZA → "arm", ZAB → "arm.2"; een strip ZT → "arm.strip", een nok ZN → "nok"). */
export const armDeelVan = (code: string): string => {
  const n = /(\d+)$/.exec(code)?.[1] ?? "";
  if (code.startsWith(STRIP_CODE)) return `${STRIP_DEEL}${n}`;
  if (code.startsWith(NOK_CODE)) return `${NOK_DEEL}${n}`;
  const soort = ARM_SOORT.exec(code)?.[1];
  return soort === undefined ? ARM_DEEL : `${ARM_DEEL}.${soort.charCodeAt(0) - 64}`;
};

/** De maten 3 en 4 in een zin: "3 / 4" (zoals de zin op het grijsbordvel, BO9). */
export function maatLijst(xs: readonly number[]): string {
  const maten = [...new Set(xs)].sort((a, b) => a - b);
  return maten.map((x) => String(Math.round(x * 1e4) / 1e4).replace(".", ",")).join(" / ");
}

/** RP5: het onderdeel van een romp ("" = de doos); gelijke rompen: dat van de eerste. */
export function deelVan(r: Pick<Resultaat, "modulair">, romp: string | undefined): string {
  return romp === undefined || romp === DOOS ? "" : ((r.modulair?.rompDelen ?? []).find((d) => d.romp === romp || (d.ook ?? []).some((v) => v === `${romp}~`))?.id ?? romp);
}

/** 27.35 (0.9.12): is dit een doos met een eigen opbouw (niet de standaard van 27.31)? */
export const isOpbouwPlan = (r: Pick<Resultaat, "modulair">): boolean => { const p = r.modulair?.zwenk; return !!p && ((p.anderen?.length ?? 0) > 0 || p.onder !== undefined || p.bakken.some((b) => b.maten !== undefined)); };

/** HB3: de zwenkbakken aan de armen van deze ouder (het onderdeel; "" = de doos). */
export const bakkenOp = (r: Pick<Resultaat, "modulair">, ouder: string): Bak[] => r.modulair!.zwenk!.bakken.filter((b) => deelVan(r, b.maten?.ouder) === ouder);

/** BO2, AK7: het gat van het armstel van een bak; zonder opbouw dat van het plan. */
export const gatVan = (plan: Plan, bak: Bak): number => bak.maten?.gat ?? plan.splitpen.gat;

/**
 * AK7, BO2: de splitpen van het armstel van een bak. De speling van het gat is in een ontwerp overal gelijk, dus de doorsnee volgt
 * uit het gat. De lengte staat in de stuklijst bij de regel met die doorsnee; zonder die regel: die van het plan.
 */
export function penVan(r: Resultaat, bak: Bak): { doorsnee: number; lengte: number } {
  const { splitpen } = r.modulair!.zwenk!;
  const doorsnee = Math.round((gatVan(r.modulair!.zwenk!, bak) - (splitpen.gat - splitpen.doorsnee)) * 1e4) / 1e4;
  // (AK4: met een opbouw het been van haar eigen armstel: armen die verder naar buiten liggen, vragen een langere splitpen)
  const lengte = bak.maten?.been ?? (doorsnee === splitpen.doorsnee ? splitpen.lengte : ((r.hulpmiddelen ?? []).find((h) => h.code.startsWith("splitpen") && h.breedte === doorsnee)?.lengte ?? splitpen.lengte));
  return { doorsnee, lengte };
}

/** AK7, BO15: de bakken waarvan de splitpennen door dit onderdeel gaan: de armen van een maat, de doos, of een romp (haar eigen armen en die zij draagt). */
export function bakkenBij(r: Resultaat, onderdeel: string): Bak[] {
  const { bakken } = r.modulair!.zwenk!;
  if (isArmDeel(onderdeel)) {
    const code = new Map((r.blokken ?? []).map((b) => [b.id, b.code]));
    const lijst = bakken.filter((b) => b.armen.some((a) => armDeelVan(code.get(a.blokken[0]!) ?? "") === onderdeel));
    return lijst.length ? lijst : bakken.filter((b) => !!b.trap === onderdeel.startsWith(STRIP_DEEL));
  }
  const ouder = onderdeel === DOOS ? "" : onderdeel;
  return bakken.filter((b) => deelVan(r, b.maten?.ouder) === ouder || (ouder !== "" && deelVan(r, b.romp) === ouder));
}

/** BO15, AK7: de doorsneden van de gaten in een onderdeel. */
export const gatenBij = (r: Resultaat, onderdeel: string): number[] => bakkenBij(r, onderdeel).map((b) => gatVan(r.modulair!.zwenk!, b));
