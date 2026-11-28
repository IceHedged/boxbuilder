// Plan 0.7, S7, N5, FO6: de foto als onderlaag naast het patroon in de Bibliotheek: `<naam>_foto.<ext>` (een kopie)
// en `<naam>_foto.json` (schaal, plaats, hoek, dekking). Niet in het patroonbestand en niet in de exports.
import type { Onderlaag } from "../kern/onderlaag";
import type { Bibliotheek } from "./bibliotheek";

const info = (b: Bibliotheek, naam: string) => `${b.map(naam)}/${naam}_foto.json`;

/** Bewaart de foto (`data` null: alleen de plaats, de foto blijft) en de gegevens. */
export async function bewaarFoto(b: Bibliotheek, naam: string, data: Uint8Array | null, ext: string | null, o: Onderlaag): Promise<Onderlaag> {
  const oud = await leesFoto(b, naam);
  let bestand = oud?.onderlaag.bestand ?? o.bestand;
  if (data) {
    bestand = `${naam}_foto.${(ext ?? "jpg").toLowerCase()}`;
    if (oud && oud.onderlaag.bestand !== bestand) await b.fs.weg(`${b.map(naam)}/${oud.onderlaag.bestand}`);
    await b.fs.schrijfBinair(`${b.map(naam)}/${bestand}`, data);
  }
  const nieuw = { ...o, bestand };
  await b.fs.schrijf(info(b, naam), JSON.stringify(nieuw, null, 2));
  return nieuw;
}

/** De foto van een patroon, of null (geen foto, of de foto ontbreekt). */
export async function leesFoto(b: Bibliotheek, naam: string): Promise<{ data: Uint8Array; onderlaag: Onderlaag } | null> {
  if (!(await b.fs.bestaat(info(b, naam)))) return null;
  let o: Onderlaag;
  try {
    o = JSON.parse(await b.fs.lees(info(b, naam))) as Onderlaag;
  } catch {
    return null;
  }
  const p = `${b.map(naam)}/${o.bestand}`;
  if (!(await b.fs.bestaat(p))) return null;
  return { data: await b.fs.leesBinair(p), onderlaag: o };
}

export async function wisFoto(b: Bibliotheek, naam: string) {
  const f = await leesFoto(b, naam);
  if (f) await b.fs.weg(`${b.map(naam)}/${f.onderlaag.bestand}`);
  if (await b.fs.bestaat(info(b, naam))) await b.fs.weg(info(b, naam));
}
