// Plan 0.7.2, WV5–WV7, WV9: de verticale plaats van het stempelvak en van de tekstvakken op de voorkant. Geen DOM.
import type { StempelPlaats, WikkelFormaat } from "./formaat";

const MM_PER_PT = 25.4 / 72;

export interface TekstPlan {
  /** Bovenkant van het stempelvak; bij "geen" is er geen vak (dan de plaats van "boven", niet getekend). */
  stempelTop: number;
  merkTop: number;
  streepTop: number;
  bindingTop: number;
  jpTop: number;
  /** Bovenkant en onderkant van het tekstblok (merk tot Japanse naam, of tot het bindingskader zonder Japanse naam). */
  tekstBoven: number;
  tekstOnder: number;
}

export function tekstPlan(f: WikkelFormaat, plaats: StempelPlaats, heeftJp: boolean): TekstPlan {
  const t = f.teksten;
  const blokOnder = (dy: number) => (heeftJp ? t.jp.top + t.jp.regelhoogte * t.jp.pt * MM_PER_PT : t.binding.top + t.binding.hoogte) + dy;
  let dy = 0;
  let stempelTop = 0;
  if (plaats === "onder") {
    // WV6: alles 50 mm omhoog; het stempelvak onderaan
    dy = -f.stempel.hoogte;
    stempelTop = f.wikkel.hoogte - f.stempel.hoogte;
  } else if (plaats === "geen") {
    // WV7: het tekstblok in het midden van het paneel
    const hoogte = blokOnder(0) - t.merk.top;
    dy = (f.wikkel.hoogte - hoogte) / 2 - t.merk.top;
  }
  return {
    stempelTop,
    merkTop: t.merk.top + dy,
    streepTop: t.streep.top + dy,
    bindingTop: t.binding.top + dy,
    jpTop: t.jp.top + dy,
    tekstBoven: t.merk.top + dy,
    tekstOnder: blokOnder(dy),
  };
}
