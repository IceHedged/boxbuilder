// H26 (plan 0.8.2, E1): een scan lezen en er een werkbeeld van maken, in de browser (canvas). Het bewaren staat in
// bibliotheekopslag.svelte.ts.
import type { Draai } from "../kern/bekleding/papieruv";
import { dpiVan, gemiddeldeKleur, hoofdkleur, maatUitDpi, naamUitBestand, scanformaat, werkbeeldMaat, type Scanformaat } from "../kern/papierbibliotheek";
import { gedraaideMaat } from "../kern/papierlade";

/** Een gelezen scan, nog niet in de bibliotheek (PB6). */
export interface NieuweScan {
  bestand: string;
  data: Uint8Array;
  formaat: Scanformaat;
  px: { breedte: number; hoogte: number };
  /** PB7: voorstel uit de resolutie (dpi), anders leeg. */
  voorstel?: { breedte: number; hoogte: number };
  dpi?: number;
}

/** PK2, PK3: de hoofdkleur uit een versie van 64 × 64 px. */
export function hoofdkleurVan(beeld: ImageBitmap): string {
  const doek = document.createElement("canvas");
  doek.width = doek.height = 64;
  const c = doek.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(beeld, 0, 0, 64, 64);
  return hoofdkleur(c.getImageData(0, 0, 64, 64).data);
}

/** PB5: de grootste textuur van de grafische kaart (eenmaal gevraagd); zonder WebGL 4096. */
let maxTextuurMaat: number | null = null;
function maxTextuur(): number {
  if (maxTextuurMaat !== null) return maxTextuurMaat;
  try {
    const gl = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
    maxTextuurMaat = gl ? (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) : 4096;
  } catch {
    maxTextuurMaat = 4096;
  }
  return maxTextuurMaat;
}

/** PB4, PB7: een gekozen bestand lezen. Fout formaat → "formaat" (de scan komt niet in de bibliotheek). */
export async function leesScan(bestand: File): Promise<NieuweScan | "formaat"> {
  const data = new Uint8Array(await bestand.arrayBuffer());
  const formaat = scanformaat(data);
  if (!formaat) return "formaat";
  let beeld: ImageBitmap;
  try {
    beeld = await createImageBitmap(new Blob([data as BlobPart]));
  } catch {
    return "formaat";
  }
  const px = { breedte: beeld.width, hoogte: beeld.height };
  beeld.close();
  const dpi = dpiVan(data);
  return {
    bestand: bestand.name,
    data,
    formaat,
    px,
    ...(dpi ? { voorstel: maatUitDpi(px, dpi), dpi: Math.round(dpi.x) } : {}),
  };
}

export const standaardNaam = (s: NieuweScan) => naamUitBestand(s.bestand);

/** PB5, B5: werkbeeld (JPG 0,9, lange zijde ≤ 4096 en ≤ de textuurgrens) en de gemiddelde kleur. */
export async function maakWerkbeeld(data: Uint8Array, draai: Draai = 0): Promise<{ jpg: Uint8Array; kleur: string; hoofd: string }> {
  const beeld = await createImageBitmap(new Blob([data as BlobPart]));
  const maat = werkbeeldMaat({ breedte: beeld.width, hoogte: beeld.height }, maxTextuur());
  const doek = document.createElement("canvas");
  // PL4: in de stand van de lade, met de klok mee
  const vak = gedraaideMaat(maat, draai);
  doek.width = vak.breedte;
  doek.height = vak.hoogte;
  const c = doek.getContext("2d")!;
  c.translate(vak.breedte / 2, vak.hoogte / 2);
  c.rotate((draai * Math.PI) / 180);
  c.drawImage(beeld, -maat.breedte / 2, -maat.hoogte / 2, maat.breedte, maat.hoogte);
  // B5: gemiddelde kleur uit een kleine versie
  const klein = document.createElement("canvas");
  klein.width = klein.height = 16;
  const k = klein.getContext("2d", { willReadFrequently: true })!;
  k.drawImage(beeld, 0, 0, 16, 16);
  const kleur = gemiddeldeKleur(k.getImageData(0, 0, 16, 16).data);
  // PK3: de hoofdkleur uit 64 × 64
  const hoofd = hoofdkleurVan(beeld);
  beeld.close();
  const blob = await new Promise<Blob>((klaar, fout) => doek.toBlob((b) => (b ? klaar(b) : fout(new Error("werkbeeld"))), "image/jpeg", 0.9));
  return { jpg: new Uint8Array(await blob.arrayBuffer()), kleur, hoofd };
}
