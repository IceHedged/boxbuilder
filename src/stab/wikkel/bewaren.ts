// Plan 0.7.1, 4.5 (WI1–WI4, WA5): `<naam>_wikkel.json` en de kopie van de eigen afbeelding (`<naam>_wikkel.<ext>`) naast het
// patroon in de Bibliotheek. Hernoemen en Dupliceren nemen ze mee (zoals de versies, VS2, en de foto, FO6); Verwijderen
// haalt de hele map weg.
import { leesInstellingen, schrijfInstellingen, type WikkelBestand } from "../../gedeeld/wikkel/instellingen";
import type { Bibliotheek } from "../bibliotheek/bibliotheek";

const info = (b: Bibliotheek, naam: string) => `${b.map(naam)}/${naam}_wikkel.json`;
const extVan = (bestand: string) => bestand.split(".").pop()!.toLowerCase();

/** WI2: zonder bestand de standaard. Een afbeelding die ontbreekt wordt genegeerd (bron valt terug op de tekening). */
export async function leesWikkel(b: Bibliotheek, naam: string, standaard: WikkelBestand): Promise<{ instellingen: WikkelBestand; data: Uint8Array | null }> {
  if (!(await b.fs.bestaat(info(b, naam)))) return { instellingen: standaard, data: null };
  const i = leesInstellingen(await b.fs.lees(info(b, naam)), standaard);
  let data: Uint8Array | null = null;
  if (i.afbeelding && (await b.fs.bestaat(`${b.map(naam)}/${i.afbeelding}`))) data = await b.fs.leesBinair(`${b.map(naam)}/${i.afbeelding}`);
  return { instellingen: data ? i : { ...i, afbeelding: null, bron: i.bron === "eigen" ? "patroon" : i.bron }, data };
}

/** `data` null: de afbeelding blijft zoals ze is. `wis`: de kopie weghalen. */
export async function bewaarWikkel(b: Bibliotheek, naam: string, i: WikkelBestand, nieuw?: { data: Uint8Array; ext: string } | "wis" | null): Promise<WikkelBestand> {
  let afbeelding = i.afbeelding;
  if (nieuw === "wis" || nieuw) {
    if (afbeelding && (await b.fs.bestaat(`${b.map(naam)}/${afbeelding}`))) await b.fs.weg(`${b.map(naam)}/${afbeelding}`);
    afbeelding = null;
  }
  if (nieuw && nieuw !== "wis") {
    afbeelding = `${naam}_wikkel.${nieuw.ext.toLowerCase()}`;
    await b.fs.schrijfBinair(`${b.map(naam)}/${afbeelding}`, nieuw.data);
  }
  const uit = { ...i, afbeelding };
  await b.fs.maakMap(b.map(naam));
  await b.fs.schrijf(info(b, naam), schrijfInstellingen(uit));
  return uit;
}

/** WI4: na het hernoemen van de map heten de bestanden nog naar de oude naam. */
export async function hernoemWikkel(b: Bibliotheek, oud: string, nieuw: string) {
  const van = `${b.map(nieuw)}/${oud}_wikkel.json`;
  if (!(await b.fs.bestaat(van))) return;
  const o = JSON.parse(await b.fs.lees(van)) as { afbeelding?: string | null };
  if (o.afbeelding) {
    const naarAfb = `${nieuw}_wikkel.${extVan(o.afbeelding)}`;
    if (await b.fs.bestaat(`${b.map(nieuw)}/${o.afbeelding}`)) await b.fs.hernoem(`${b.map(nieuw)}/${o.afbeelding}`, `${b.map(nieuw)}/${naarAfb}`);
    o.afbeelding = naarAfb;
  }
  await b.fs.schrijf(`${b.map(nieuw)}/${nieuw}_wikkel.json`, JSON.stringify(o, null, 2));
  await b.fs.weg(van);
}

/** WI4: Dupliceren neemt de wikkel mee. */
export async function kopieerWikkel(b: Bibliotheek, van: string, naar: string) {
  if (!(await b.fs.bestaat(info(b, van)))) return;
  const o = JSON.parse(await b.fs.lees(info(b, van))) as { afbeelding?: string | null };
  if (o.afbeelding && (await b.fs.bestaat(`${b.map(van)}/${o.afbeelding}`))) {
    const afb = `${naar}_wikkel.${extVan(o.afbeelding)}`;
    await b.fs.schrijfBinair(`${b.map(naar)}/${afb}`, await b.fs.leesBinair(`${b.map(van)}/${o.afbeelding}`));
    o.afbeelding = afb;
  } else o.afbeelding = null;
  await b.fs.schrijf(info(b, naar), JSON.stringify(o, null, 2));
}
