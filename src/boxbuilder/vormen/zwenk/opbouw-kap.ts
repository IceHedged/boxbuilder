// H27, 27.35 BD4, BD6, BD8, SA1–SA6, FA6, FA27 (0.9.12, fase F): de bediening van de kap in het venster Opbouw: de twee schalen zijn
// één ding. De kap erop zetten of weghalen, haar hoogte en open hoek vastzetten, de sluiting, het aantal en het handvat, en wat
// het paneel toont. Zuivere functies, geen DOM. Alle maten in mm, de hoeken in graden.
import type { Weigering } from "../../kern/modulair/gereedschap";
import type { Ontwerp } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates/type";
import { SCHARNIER_HOEK } from "./koppeling/scharnier";
import { kinderenVan, metOpbouw, opbouwVan, schalenOp, trapVan, vrijeNaam, type KapVelden, type Knoop, type Opbouw } from "./opbouw";
import { kapFouten } from "./schaal";
import { zwenkFouten } from "./fouten";
import { trapFouten } from "./trap-regels";
import { DOOS } from "./zones";

type Model = Pick<Ontwerp, "modulair">;

/** SA1: de schalen van de kap op de doos: twee, of één bij een halve kap uit een bestand; geen kap: leeg. */
export const kapSchalen = (o: Model): string[] => schalenOp(opbouwVan(o), DOOS, DOOS);

/** BD6, SA1, SA4: de opbouw met een kap op de doos: twee schalen met de standaardsluiting (pen en lus, 2 stuks, geen handvat). Staat er al een schaal: niets. */
export function zetKap(o: Model): { opbouw: Opbouw; naam: string } {
  const ob = opbouwVan(o);
  const al = kapSchalen(o)[0];
  if (al !== undefined) return { opbouw: ob, naam: al };
  const knopen = { ...ob.knopen };
  const [naam] = (["voor", "achter"] as const).map((rand) => {
    const n = vrijeNaam([...Object.keys(knopen), ...Object.keys(o.modulair?.rompen ?? {})], "r");
    knopen[n] = { soort: "schaal", plaats: { rand }, koppeling: { soort: "scharnier" } };
    return n;
  });
  return { opbouw: { ...ob, knopen }, naam: naam! };
}

/** BD6, FA27: hangt er een zwenkbak aan een ketting direct aan de doos? Dan kan er geen kap op: haar armen gaan door de kopwand. */
export const kettingOpDoos = (o: Model): boolean => {
  const ob = opbouwVan(o);
  return kinderenVan(ob, DOOS, DOOS).some((n) => ob.knopen[n]!.koppeling.soort === "zwenk" && trapVan(ob, n) === undefined);
};

/** BD6, FA32: staat er een vaste of een losse bak direct op de doos? Onder een kap springt zij in (ZO8) en raakt zij de rand niet: dan kan er geen kap op. */
export const bakOpDoos = (o: Model): boolean => {
  const ob = opbouwVan(o);
  return kinderenVan(ob, DOOS, DOOS).some((n) => ob.knopen[n]!.soort !== "schaal" && ["vast", "los"].includes(ob.knopen[n]!.koppeling.soort));
};

/** OB6: heeft de kap iets wat de gebruiker koos (een hoogte, een hoek, een titel, een andere sluiting, een handvat)? Dan vraagt de app eerst als zij weggaat. */
export function kapEigen(o: Model): boolean {
  const ob = opbouwVan(o);
  return Object.keys(ob.kap ?? {}).length > 0 || kapSchalen(o).some((n) => { const k = ob.knopen[n]!; return !!k.titel || Object.keys(k.maten ?? {}).length > 0 || (k.koppeling.soort === "scharnier" && k.koppeling.hoek !== undefined); });
}

/** De opbouw met dezelfde wijziging in elke schaal. */
function metSchalen(o: Model, wijzig: (k: Knoop) => Knoop): Opbouw {
  const ob = opbouwVan(o);
  return { ...ob, knopen: { ...ob.knopen, ...Object.fromEntries(kapSchalen(o).map((n) => [n, wijzig(ob.knopen[n]!)])) } };
}

/** BD4, SA2: de binnenhoogte van de kap vastzetten, in beide schalen; null: weer afgeleid. */
export const metKapHoogte = (o: Model, Hi: number | null): Opbouw =>
  metSchalen(o, (k) => {
    const { maten, ...rest } = k;
    const over = Object.fromEntries(Object.entries({ ...maten, Hi: Hi ?? undefined }).filter(([, v]) => v !== undefined));
    return Object.keys(over).length ? { ...rest, maten: over } : rest;
  });

/** BD4, SA3: de open hoek van de kap vastzetten, in beide schalen; null: open tot de kap op de tafel rust. */
export const metKapHoek = (o: Model, hoek: number | null): Opbouw => metSchalen(o, (k) => ({ ...k, koppeling: { soort: "scharnier", ...(hoek !== null ? { hoek } : {}) } }));

/** BD4, SA4, SA5: de opbouw met een andere sluiting, een ander aantal of een handvat; de standaard (pen en lus, 2, geen handvat) staat niet in het bestand. */
export function metKapVelden(o: Model, w: { sluiting?: "penLus" | "lint"; aantal?: 1 | 2; handvat?: boolean }): Opbouw {
  const { kap, ...ob } = opbouwVan(o);
  const na = { sluiting: "penLus", aantal: 2, handvat: false, ...kap, ...w };
  const velden = { ...(na.sluiting !== "penLus" ? { sluiting: na.sluiting } : {}), ...(na.aantal !== 2 ? { aantal: na.aantal } : {}), ...(na.handvat ? { handvat: true } : {}) } as KapVelden;
  return Object.keys(velden).length ? { ...ob, kap: velden } : ob;
}

/** BD4: wat het paneel van de kap toont. */
export interface KapStand {
  /** SA2: de binnenhoogte; `min`: wat er op de rand staat + 2. */
  hoogte: { waarde: number; vrij: boolean; min: number };
  /** SA3: de open hoek van de helft voor, of de vastgezette; `tafel`: bij deze hoek rust de kap al op de tafel (kleiner dan de vastgezette); `achter`: de helft achter gaat minder ver open. */
  hoek: { waarde: number; vrij: boolean; min: number; max: number; tafel?: number; achter?: number };
  sluiting: NonNullable<KapVelden["sluiting"]>;
  aantal: number;
  /** S3: op een korte doos is er plaats voor één sluiting. */
  kanTwee: boolean;
  handvat: boolean;
  /** ET5, BD8: de kap is niet gebouwd, of haar vastgezette hoogte is te laag: de eerste reden. */
  fout?: { code: string; waarden: NonNullable<Weigering["waarden"]>; gebouwd: boolean; /** AT7: niet de kap zelf, maar de trap eronder past niet. */ trap?: true };
}

const op01 = (x: number) => Math.round(x * 10) / 10;

/** BD4: de stand van de kap; geen kap: undefined. `bereken`: de motor (het scherm geeft haar mee: de hoogte volgt uit wat eronder staat). */
export function kapStand(o: Ontwerp, bereken: (o: Ontwerp) => TemplateResultaat): KapStand | undefined {
  const [eerste] = kapSchalen(o);
  if (eerste === undefined) return undefined;
  const ob = opbouwVan(o);
  const k = ob.knopen[eerste]!;
  const vastHi = k.maten?.Hi;
  const vastHoek = k.koppeling.soort === "scharnier" ? k.koppeling.hoek : undefined;
  const planVan = (x: Ontwerp) => bereken(x).modulair?.zwenk?.kap;
  const plan = planVan(o);
  const min = (vastHi === undefined ? plan : planVan(metOpbouw(o, metKapHoogte(o, null))))?.binnen ?? 0;
  const [voor, achter] = (plan?.schalen ?? []).map((s) => op01(s.hoek));
  const waarde = vastHoek ?? voor ?? SCHARNIER_HOEK.min;
  // ET5, AT7: past de trap (of een andere bak) niet, dan bouwt de kern alleen de doos: ook de kap niet, al is er met haar zelf niets mis
  // (`kapTrap` zegt alleen dat de kap met de trap verdwijnt: het paneel noemt dan de reden van de trap zelf)
  const eigen = plan ? [] : kapFouten(o).filter((f) => f.code !== "kapTrap");
  const niet = plan ? undefined : (eigen[0] ?? trapFouten(o)[0] ?? zwenkFouten(o)[0]);
  const trap = niet !== undefined && !eigen.length && trapFouten(o).length > 0;
  const laag = vastHi !== undefined && vastHi < min - 1e-9;
  return {
    hoogte: { waarde: vastHi ?? min, vrij: vastHi !== undefined, min },
    hoek: { waarde, vrij: vastHoek !== undefined, ...SCHARNIER_HOEK, ...(voor !== undefined && voor < waarde - 0.05 ? { tafel: voor } : {}), ...(achter !== undefined && achter < voor! - 0.05 ? { achter } : {}) },
    sluiting: ob.kap?.sluiting ?? "penLus",
    aantal: plan?.aantal ?? ob.kap?.aantal ?? 2,
    kanTwee: !plan || plan.lengte >= 90,
    handvat: ob.kap?.handvat === true,
    ...(niet ? { fout: { code: niet.code, waarden: niet.waarden, gebouwd: false, ...(trap ? { trap: true as const } : {}) } } : laag ? { fout: { code: "opbouwMaatKlein", waarden: { maat: "Hi", waarde: vastHi, min }, gebouwd: true } } : {}),
  };
}
