// H27, 27.35 MO3, FA22 (0.9.12): de kant van het handvat: het handvatschot loopt langs de lange of langs de korte zijde van de
// bak. De keuze zet zelf het doorlopende schot in die richting: een lege bak krijgt twee gelijke vakken, een bak met vakken
// draait haar indeling. Het bestand krijgt geen nieuw veld: de kant volgt uit de indeling. Zuivere functies, geen DOM.
import { kanKruis, vakMaten } from "../../kern/bouwstenen/vakindeling";
import { doosMaten } from "../../kern/modulair/cellen";
import type { Ruimte } from "../../kern/modulair/boom";
import { handvatMaten } from "../../kern/modulair/module/handvat";
import { metRompRuimte, rompOntwerp, rompRuimte } from "../../kern/modulair/rompen";
import type { Ontwerp, Rij, Vak, Vakindeling } from "../../kern/ontwerp";
import { rompMaten } from "./zones";

/** FA22: het schot loopt langs de lange of langs de korte zijde van de bak. */
export type HandvatKant = "lang" | "kort";
export const HANDVAT_KANTEN: readonly HandvatKant[] = ["lang", "kort"];
type Richting = Vakindeling["richting"];

const ANDER: Record<Richting, Richting> = { lengte: "breedte", breedte: "lengte" };
const binnen = (o: Ontwerp, romp: string): { Li: number; Wi: number } => rompMaten(o).rompen.find((r) => r.naam === romp) ?? { Li: 0, Wi: 0 };

/** FA22: de richting van het doorlopende schot voor een kant; een vierkante bak: lang is langs Li. */
export function richtingVan(o: Ontwerp, romp: string, kant: HandvatKant): Richting {
  const { Li, Wi } = binnen(o, romp);
  const lang: Richting = Li >= Wi - 1e-9 ? "lengte" : "breedte";
  return kant === "lang" ? lang : ANDER[lang];
}

/** FA22: aan welke kant loopt het schot nu? Het doorlopende schot, of bij één rij de schotten tussen haar vakken; een leeg vak of een kruis: undefined. */
export function kantNu(o: Ontwerp, romp: string): HandvatKant | undefined {
  const vi = rompRuimte(o, romp).vakindeling;
  if (vi.rijen.length < 2 && vi.rijen[0]!.vakken.length < 2) return undefined;
  if (vi.methode === "kruis" && vi.rijen.length > 1) return undefined;
  const loopt = vi.rijen.length > 1 ? vi.richting : ANDER[vi.richting];
  return loopt === richtingVan(o, romp, "lang") ? "lang" : "kort";
}

/** FA22, MO3: de twee kanten: `past`: er is ten minste 50 voor het greepgat (`handvatSmal`); `breedte`: de maat van de bak langs het schot. */
export function handvatKanten(o: Ontwerp, romp: string): { kant: HandvatKant; breedte: number; past: boolean }[] {
  const { Li, Wi } = binnen(o, romp);
  return HANDVAT_KANTEN.map((kant) => {
    const breedte = richtingVan(o, romp, kant) === "lengte" ? Li : Wi;
    return { kant, breedte, past: handvatMaten(breedte).past };
  });
}

/** Een maat van een rij of een vak zonder de andere velden. */
const maat = ({ aandeel, vastMm }: Pick<Vak, "aandeel" | "vastMm">) => ({ aandeel, ...(vastMm !== undefined ? { vastMm } : {}) });

/** Rijen en vakken gewisseld, in de andere richting: elk vak blijft op zijn plaats in de bak; "rij.vak" wordt "vak.rij". Alleen bij een raster of bij één rij. */
const gewisseld = (vi: Vakindeling): Vakindeling => ({
  richting: ANDER[vi.richting],
  methode: "doorlopend",
  rijen: vi.rijen[0]!.vakken.map(
    (eerste, v): Rij => ({
      ...maat(eerste),
      vakken: vi.rijen.map((rij) => {
        const { vastMm: _v, ...vak } = rij.vakken[v]!;
        void _v;
        return { ...vak, ...maat(rij) };
      }),
    }),
  ),
});

/** Een kwartslag (zoals Draai in het paneel Vakken): een vaste maat geldt voor de andere zijde niet meer en wordt haar aandeel. */
function kwartslag(vi: Vakindeling, netto: { lengte: number; breedte: number }, ts: number): Vakindeling {
  const m = vakMaten(vi, netto, ts);
  const vast = vi.rijen.some((r) => r.vastMm !== undefined || r.vakken.some((v) => v.vastMm !== undefined));
  return {
    richting: ANDER[vi.richting],
    methode: "doorlopend",
    rijen: vi.rijen.map((r, ri) => ({
      aandeel: vast ? m.rijen[ri]!.maat : r.aandeel,
      vakken: r.vakken.map(({ vastMm: _v, ...v }, k) => ({ ...v, aandeel: vast ? m.rijen[ri]!.vakken[k]! : v.aandeel })),
    })),
  };
}

/**
 * FA22: de indeling met een doorlopend schot in `richting`, in twee stappen: `wissel`: eerst rijen en vakken gewisseld (elk vak
 * blijft op zijn plaats), dan `naar`. Leeg: twee gelijke vakken. Loopt er al een doorlopend schot zo: dezelfde indeling.
 * Een raster, of één rij waarvan de schotten zo lopen: alleen de wissel. Anders draait de indeling een kwartslag.
 */
function inRichting(vi: Vakindeling, richting: Richting, netto: { lengte: number; breedte: number }, ts: number): { wissel: boolean; naar: Vakindeling } {
  const rijen = vi.rijen.length;
  const vakken = vi.rijen[0]!.vakken.length;
  if (rijen < 2 && vakken < 2) return { wissel: false, naar: { richting, methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] } };
  if (vi.richting === richting && rijen > 1) return { wissel: false, naar: vi.methode === "doorlopend" ? vi : { ...vi, methode: "doorlopend" } };
  if (vi.richting !== richting && vakken > 1 && kanKruis(vi, netto, ts)) return { wissel: true, naar: gewisseld(vi) };
  return rijen > 1 ? { wissel: false, naar: kwartslag(vi, netto, ts) } : { wissel: true, naar: kwartslag(gewisseld(vi), netto, ts) };
}

/** FA22: de losse wand (27.25) hoort bij een schot van de oude indeling: in de lijst van wat vervalt heet zij zo. */
export const WAND = "wand";

/**
 * FA22: de stand vóór het draaien (`voor`: elk vak nog op zijn plaats, zonder de inhoud van `zonder`: "rij.vak" van nu, of
 * `WAND`) en de indeling daarna (`naar`). De inhoud gaat mee met haar vak. Loopt het schot al zo: undefined.
 */
export function draaiStap(o: Ontwerp, romp: string, kant: HandvatKant, zonder: readonly string[] = []): { voor: Ontwerp; naar: Vakindeling } | undefined {
  const ruimte = rompRuimte(o, romp);
  const doos = doosMaten(rompOntwerp(o, romp));
  const { wissel, naar } = inRichting(ruimte.vakindeling, richtingVan(o, romp, kant), doos.netto, doos.maten.ts);
  if (naar === ruimte.vakindeling) return undefined;
  const inhoud = Object.fromEntries(
    Object.entries(ruimte.inhoud)
      .filter(([sleutel]) => !zonder.includes(sleutel))
      .map(([sleutel, niveaus]) => [wissel ? sleutel.split(".").reverse().join(".") : sleutel, niveaus]),
  );
  const { losseWanden, ...rest } = ruimte;
  const voor: Ruimte = { ...rest, inhoud, ...(wissel ? { vakindeling: gewisseld(ruimte.vakindeling) } : {}), ...(losseWanden && !zonder.includes(WAND) ? { losseWanden } : {}) };
  return { voor: metRompRuimte(o, romp, voor), naar };
}

/** FA22: het ontwerp met het doorlopende schot van deze romp aan de gekozen kant. Het handvat zelf zet `metHandvatKeuze`; wat vervalt, vraagt de app eerst (`handvat-vraag.ts`). */
export function metKant(o: Ontwerp, romp: string, kant: HandvatKant, zonder: readonly string[] = []): Ontwerp {
  const stap = draaiStap(o, romp, kant, zonder);
  return stap ? metRompRuimte(stap.voor, romp, { ...rompRuimte(stap.voor, romp), vakindeling: stap.naar }) : o;
}
