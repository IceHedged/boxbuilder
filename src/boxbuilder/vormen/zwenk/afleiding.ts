// H27, 27.35 ET3 (eisen en aanbod), OB7 (0.9.12): wat de opbouw per romp afleidt en de tabel BASIS voor de hele basis
// vastlegt: de dichte wanden, de wanden aan een naad, de wanden waar geen etiketvak kan, of er iets op de rand staat, en
// de soort van een romp. Voor de standaard (GG1) geeft elke functie de waarde van de tabel. Lichte laag: geen import van
// de regels. Zuivere functies, geen DOM.
import type { Kant } from "../../kern/modulair/boom";
import type { Ontwerp } from "../../kern/ontwerp";
import { heeftOpbouw, kinderenVan, lagenVan, onderKap, opbouwVan, type Knoop, type Opbouw, type Zone } from "./opbouw";
import { DOOS, rompMaten } from "./zones";

/** 27.31 (zwenkniveaus, V567): een andere romp staat dicht voor een wand als er minder dan 2 × 1,4 tussen zit. */
export const NAAD_MAX = 2.8;

const zoneVan = (k: Knoop | undefined): Zone | undefined => (k && "op" in k.plaats ? k.plaats.op : undefined);
const zwenkt = (k: Knoop | undefined) => k?.koppeling.soort === "zwenk";

/** De rompen op de rand van dezelfde ouder, per zone (zonder de schalen). */
function buren(ob: Opbouw, romp: string): Partial<Record<Zone, string>> {
  const k = ob.knopen[romp];
  if (!k || romp === ob.onder) return {};
  return Object.fromEntries(
    kinderenVan(ob, k.ouder ?? DOOS, DOOS)
      .filter((n) => n !== romp && (ob.knopen[n]!.soort ?? "bak") === "bak" && zoneVan(ob.knopen[n]) !== undefined)
      .map((n) => [zoneVan(ob.knopen[n])!, n]),
  );
}

/**
 * De wanden van een romp waar een buur op dezelfde rand voor staat: de buur en de kant. ZO6, ZO7: een bak op de hele rand van
 * een andere bak is aan de kant van het midden gelijk met haar: daar staat de middenbak, of wat op de buur van haar ouder staat.
 * OB2: een romp in een kring (uit een bestand) staat nergens: geen buren.
 */
function burenVoor(ob: Opbouw, romp: string): { kant: Kant; buur: string }[] {
  if (!lagenVan(ob, DOOS).has(romp)) return [];
  const zone = zoneVan(ob.knopen[romp]);
  const b = buren(ob, romp);
  const uit: { kant: Kant; buur: string }[] = [];
  if (zone === "links") {
    const buur = b.midden ?? b.rechts;
    if (buur) uit.push({ kant: "rechts", buur });
  } else if (zone === "rechts") {
    const buur = b.midden ?? b.links;
    if (buur) uit.push({ kant: "links", buur });
  } else if (zone === "midden") {
    if (b.links) uit.push({ kant: "links", buur: b.links });
    if (b.rechts) uit.push({ kant: "rechts", buur: b.rechts });
  } else if (zone === "heleRand") {
    const ouder = ob.knopen[romp]!.ouder;
    if (ouder !== undefined && ouder !== DOOS && ouder !== ob.onder)
      for (const { kant, buur } of burenVoor(ob, ouder)) {
        if (zoneVan(ob.knopen[buur]) === "midden") uit.push({ kant, buur });
        for (const n of kinderenVan(ob, buur, DOOS).filter((x) => zoneVan(ob.knopen[x]) === "heleRand")) uit.push({ kant, buur: n });
      }
  }
  return uit;
}

/**
 * ET3 (`dichteWanden`): de wanden van een romp met draaipunten: de voorwand en de achterwand van een romp die aan een
 * armstel hangt of er een draagt. Welk deel van zo'n wand dicht is (FA1): `dichteDelen`.
 */
export function dichteWanden(o: Pick<Ontwerp, "modulair">, romp: string): Kant[] {
  const ob = opbouwVan(o);
  // 7.9: onder een kap staat een schaal dicht voor elke wand
  if (onderKap(ob, romp, DOOS)) return ["voor", "achter", "links", "rechts"];
  const draagt = kinderenVan(ob, romp, DOOS).some((n) => zwenkt(ob.knopen[n]));
  return zwenkt(ob.knopen[romp]) || draagt ? ["voor", "achter"] : [];
}

/**
 * ET3, FA1 (`dichteWanden`, een deel): het dichte deel van de voorwand en de achterwand van een romp, langs x in de
 * assen van het geheel (dicht). "heel": de hele wand (de standaard, GG1, zoals 27.31 zwenkniveaus; een romp die zelf aan
 * een armstel hangt; een armstel waarvan `bereik` de maat niet kent). Anders per armstel dat de romp draagt het stuk
 * van de kopwand waar de bak gelijk mee ligt tot en met `bereik` (het laatste draaipunt in de wand + de halve weg opzij
 * + 12, modules.ts). De rest van de wand is vrij voor een lade, een deurtje of een vrij gat. Geen draaipunten: geen deel.
 */
export function dichteDelen(o: Ontwerp, romp: string, bereik: (kind: string) => number | undefined): "heel" | { van: number; tot: number }[] {
  if (!dichteWanden(o, romp).length) return [];
  const ob = opbouwVan(o);
  if (!heeftOpbouw(o) || zwenkt(ob.knopen[romp]) || onderKap(ob, romp, DOOS)) return "heel";
  const maten = new Map(rompMaten(o).rompen.map((x) => [x.naam, x]));
  const uit: { van: number; tot: number }[] = [];
  for (const n of kinderenVan(ob, romp, DOOS).filter((x) => zwenkt(ob.knopen[x]))) {
    const m = maten.get(n);
    const lang = bereik(n);
    if (!m || m.eind === undefined || m.kant === undefined || lang === undefined) return "heel";
    // het buiteneind van de bak ligt gelijk met de kopwand; het dichte deel loopt van daar naar het midden
    const binnen = m.eind - m.kant * lang;
    uit.push({ van: Math.min(m.eind, binnen), tot: Math.max(m.eind, binnen) });
  }
  return uit;
}

/** ET3 (`naadWanden`): een wand waar een andere romp minder dan 2 × 1,4 voor staat. `o` is het hele ontwerp. */
export function naadWanden(o: Ontwerp, romp: string): Kant[] {
  const ob = opbouwVan(o);
  const voor = burenVoor(ob, romp);
  if (!voor.length) return [];
  // GG1: de standaard: de naad van 27.31 (c en de afronding), altijd dicht
  if (!heeftOpbouw(o)) return voor.map((x) => x.kant);
  const maten = new Map(rompMaten(o).rompen.map((x) => [x.naam, x]));
  const zelf = maten.get(romp);
  const dicht = voor
    .filter(({ buur }) => {
      const b = maten.get(buur);
      if (!zelf || !b) return true;
      // (ZO5: een lagere middenbak staat niet voor de wand van een bak op een hogere laag)
      if (b.y + b.bak.bekleed.hoogte <= zelf.y + 1e-9 || b.y >= zelf.y + zelf.bak.bekleed.hoogte - 1e-9) return false;
      const tussen = Math.abs(zelf.x - b.x) - (zelf.bak.bekleed.lengte + b.bak.bekleed.lengte) / 2;
      return tussen < NAAD_MAX - 1e-9;
    })
    .map((x) => x.kant);
  return [...new Set(dicht)];
}

/**
 * ET3 (`etiketBedekt`): de wanden met armen, en de wanden waar een romp of een schaal voor staat. `o` mag het ontwerp
 * gezien vanuit de romp zijn: alleen de boom telt.
 */
export function etiketBedekt(o: Pick<Ontwerp, "modulair">, romp: string): Kant[] {
  const ob = opbouwVan(o);
  // (een romp onder een kap: elke wand is dicht, `dichteWanden`)
  const alle: Kant[] = [...dichteWanden(o, romp), ...burenVoor(ob, romp).map((x) => x.kant)];
  return [...new Set(alle)];
}

/** ET3 (`deksel`): staat er iets op de rand van deze romp (een romp of een schaal)? */
export const ietsOpRand = (o: Pick<Ontwerp, "modulair">, romp: string): boolean => kinderenVan(opbouwVan(o), romp, DOOS).length > 0 || (romp === opbouwVan(o).onder);

/**
 * OB7 (RP5): wat twee rompen naast hun inhoud gelijk moeten hebben om één soort te zijn: hun maten, hun koppeling en
 * hun zone. De standaard: elke zwenkbak dezelfde sleutel (27.31). `o` is het hele ontwerp.
 */
export function soortSleutel(o: Ontwerp, romp: string): string {
  if (romp === DOOS) return "";
  if (!heeftOpbouw(o)) return "zwenkbak|";
  const ob = opbouwVan(o);
  const k = ob.knopen[romp];
  const m = rompMaten(o).rompen.find((x) => x.naam === romp);
  if (!k || !m) return `${romp}|`;
  // OB8: de romp onder de doos is altijd een eigen soort (haar wanden C lopen door, MO5)
  const zone = romp === ob.onder ? "onder" : zoneVan(k);
  const stelVan = (x: Knoop) => (x.koppeling.soort === "zwenk" ? JSON.stringify(ob.armstellen?.[x.koppeling.armstel] ?? {}) : "");
  const armstel = stelVan(k);
  // wat zij draagt, hoort bij haar soort (de gaten in haar wanden), op elke laag erboven: per kind de zone, de koppeling, het
  // armstel en de maten
  const maten = new Map(rompMaten(o).rompen.map((x) => [x.naam, x]));
  const last = (naam: string): string => kinderenVan(ob, naam, DOOS).map((n) => {
    const kk = ob.knopen[n]!;
    const km = maten.get(n);
    const boven = last(n);
    return `${zoneVan(kk) ?? ""}:${kk.koppeling.soort}:${stelVan(kk)}:${km?.Li ?? ""}x${km?.Hi ?? ""}${boven ? `(${boven})` : ""}`;
  }).sort().join(";");
  const draagt = last(romp);
  // AK3, HB5: een bak op een bak: haar laag (elke laag komt apart op de armen) en de bakken eronder: waar haar draaipunten
  // zitten, volgt ook uit de armen van de bak die haar draagt
  const onder: string[] = [];
  for (let nu = k.ouder; nu !== undefined && nu !== DOOS && nu !== ob.onder && onder.length < 8; nu = ob.knopen[nu]?.ouder) if (ob.knopen[nu]) onder.push(`${ob.knopen[nu]!.koppeling.soort}:${stelVan(ob.knopen[nu]!)}:${maten.get(nu)?.Li ?? ""}`);
  // links en rechts zijn elkaars spiegelbeeld: dezelfde soort
  return `${m.Li}x${m.Wi}x${m.Hi}|${k.koppeling.soort}|${armstel}|${zone === "links" || zone === "rechts" ? "zij" : (zone ?? "")}|${draagt}|${onder.length ? `${onder.join(">")}|` : ""}`;
}
