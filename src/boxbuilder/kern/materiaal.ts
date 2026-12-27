// H27.23, LP3, TG1, TG2 (bouwplan 0.9, ronde 0.9.1 "materiaal", versie 0.9.2): de meldingen over het materiaal die
// de bekleding (welk vlak heeft papier) en de looprichting per deel (`Ontwerp.looprichting`) nodig hebben, en het
// kraftpapier bij de hulpmiddelen. V309: alleen voor de kaarten van `herzien` (modulair, magneetdoos). Geen DOM.
import { laagVoor } from "./bekleding/toewijzing";
import type { Bekledingsvlak } from "./bekleding/vlakken";
import { herzien } from "./herzien";
import type { Ontwerp } from "./ontwerp";
import type { Hulpmiddel, TemplateMelding, TemplateResultaat } from "./templates/type";

/** TG1, V307: een kartondeel groter dan 100 cm² (de maat van het karton in de stuklijst) kan krom trekken. */
export const KROM_OPPERVLAK = 100 * 100;
/** TG2: het kraftpapier is de plaat min 2 rondom. */
export const KRAFT_RAND = 2;
/** LP3, V305: een deel langer dan 150 (de langste zijde) met de looprichting dwars op zijn vouwlijn of buiglijn. */
export const DWARS_LENGTE = 150;
/** TG2 (staal kraftpapier, schets `docs/0.9.2/schets/tegenkasjeren.svg`, W17): de kleur van het kraftpapier. */
export const KRAFT_KLEUR = "#c9a36b";
/** H27.23, AR10: de codes van de meldingen over het materiaal (elk met een remedie). */
export const MATERIAALMELDINGEN: readonly string[] = ["kromTrekken", "looprichtingDwars"];

/**
 * TG1, V307: de platen met een bekledingsvlak aan beide kanten (de vrije platen: dek, klep, dekseltje, deurtje; BK3,
 * DK9) waarvan de ene kant papier of linnen heeft en de andere niet. Een kant zonder papier is kaal; een vrije plaat
 * ligt nergens over haar hele vlak op een ander deel.
 */
function kaleKanten(o: Ontwerp, r: TemplateResultaat): { vlak: Bekledingsvlak; code: string; lengte: number; breedte: number; aantal: number }[] {
  const paren = new Map<string, Bekledingsvlak[]>();
  for (const v of r.bekleding.filter((x) => x.type === "vrij-plaat" && x.blokken.length)) {
    const sleutel = [...new Set(v.blokken.map((b) => b.id))].sort().join("|");
    paren.set(sleutel, [...(paren.get(sleutel) ?? []), v]);
  }
  const uit: ReturnType<typeof kaleKanten> = [];
  for (const vlakken of paren.values()) {
    if (vlakken.length < 2) continue;
    const bekleed = (v: Bekledingsvlak) => (laagVoor(o, v.id)?.papier ?? null) !== null;
    if (!vlakken.some(bekleed)) continue;
    const code = r.blokken.find((b) => b.id === vlakken[0]!.blokken[0]!.id)?.code;
    const plaat = r.karton.find((k) => k.code === code);
    if (!plaat) continue;
    for (const v of vlakken.filter((x) => !bekleed(x))) uit.push({ vlak: v, code: plaat.code, lengte: plaat.lengte, breedte: plaat.breedte, aantal: plaat.aantal });
  }
  return uit;
}

/**
 * LP3, V305: de buiglijn van een kartondeel: de rand met een linnen scharnier, als as van de plaat (x = langs de
 * lengte, y = langs de breedte). Een klep achter of voor draait om een rand langs haar lengte (KP7); links of rechts om
 * een rand langs haar breedte. Een deurtje draait om een staande rand: langs zijn hoogte (de breedte van de plaat, DT7).
 */
function buiglijnen(r: TemplateResultaat): Map<string, "x" | "y"> {
  const uit = new Map<string, "x" | "y">();
  for (const k of r.modulair?.kleppen ?? []) if (k.kant) uit.set(k.code, k.kant === "achter" || k.kant === "voor" ? "x" : "y");
  for (const d of r.modulair?.deuren ?? []) uit.set(d.code, "y");
  return uit;
}

/**
 * H27.23, LP3, TG1, TG2: de meldingen `kromTrekken` (een kale kant zonder de keuze "Tegenkasjeren") en
 * `looprichtingDwars` (een kartondeel), en het kraftpapier voor elke kale kant met de keuze (onder Hulpmiddelen, V308).
 * Een kaart die niet in `herzien` staat, krijgt niets (V309, G22).
 */
export function materiaalVan(o: Ontwerp, r: TemplateResultaat): { meldingen: TemplateMelding[]; hulpmiddelen: Hulpmiddel[] } {
  const meldingen: TemplateMelding[] = [];
  const hulpmiddelen: Hulpmiddel[] = [];
  if (!herzien(o)) return { meldingen, hulpmiddelen };
  for (const k of kaleKanten(o, r)) {
    if (k.lengte * k.breedte <= KROM_OPPERVLAK) continue;
    if (o.tegenkasjeren?.includes(k.vlak.id)) {
      // TG2: kraftpapier (lengte − 2 × 2) × (breedte − 2 × 2), één per plaat
      hulpmiddelen.push({ code: "kraft", lengte: k.lengte - 2 * KRAFT_RAND, breedte: k.breedte - 2 * KRAFT_RAND, aantal: k.aantal, voor: k.code });
    } else meldingen.push({ code: "kromTrekken", waarden: { deel: k.code, vlak: k.vlak.id } });
  }
  const buig = buiglijnen(r);
  for (const [sleutel, lr] of Object.entries(o.looprichting ?? {})) {
    const code = /^karton:(.+)$/.exec(sleutel)?.[1];
    if (!code || lr === "vrij") continue;
    const as = buig.get(code);
    const plaat = r.karton.find((p) => p.code === code);
    if (!as || !plaat || as === lr) continue;
    if (Math.max(plaat.lengte, plaat.breedte) > DWARS_LENGTE) meldingen.push({ code: "looprichtingDwars", waarden: { deel: code } });
  }
  return { meldingen, hulpmiddelen };
}

/**
 * H27.23, TG2: de kale kanten waar de gebruiker "Tegenkasjeren" koos (en die de melding TG1 zouden krijgen): het id van
 * het bekledingsvlak en de code van de plaat. De handleiding krijgt per kant de stap "Tegenkasjeren" (V308).
 */
export function tegenkasjerenKanten(o: Ontwerp, r: TemplateResultaat): { vlak: string; code: string; lengte: number; breedte: number }[] {
  if (!herzien(o) || !o.tegenkasjeren?.length) return [];
  return kaleKanten(o, r)
    .filter((k) => k.lengte * k.breedte > KROM_OPPERVLAK && o.tegenkasjeren!.includes(k.vlak.id))
    .map((k) => ({ vlak: k.vlak.id, code: k.code, lengte: k.lengte, breedte: k.breedte }));
}
