// H27, 27.35 AT4, HB5, OB8, SI2 (0.9.12, fase E): wat de zwenkdoos na het bouwen aan het resultaat toevoegt voor de bouwer: de
// knijpers in de stuklijst en de plaats van de voetjes in de bouwvolgorde. Zuivere functies, geen DOM. Alle maten in mm.
import type { Ontwerp } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates/type";

/** AT4, HB5: zoveel knijpers vraagt een trap: één per stopnok. */
export const KNIJPERS = 2;
export const KNIJPER_CODE = "knijper";
/** SI2 (kern/onderdelen.ts): de samenvoeging waarin de voetjes onder de doos komen. */
export const VOETJES_SAMEN = "voetjesPlakken";

/** AT4, HB5: een stopnok droogt met een knijper op een staande wand: de knijpers staan bij de hulpmiddelen. Zonder stopnok (geen trap, of FA24): hetzelfde object. */
export function metKnijpers(r: TemplateResultaat): TemplateResultaat {
  if (!r.modulair?.zwenk?.trappen?.some((x) => x.nokken.length)) return r;
  return { ...r, hulpmiddelen: [...(r.hulpmiddelen ?? []), { code: KNIJPER_CODE, lengte: 0, breedte: 0, aantal: KNIJPERS, regel: "hulpmiddel.regel.knijper" }] };
}

/**
 * OB8, SI2 (27.31: de voetjes altijd vóór losse of schuivende delen): staat er een romp onder de doos, dan komen de voetjes onder die
 * romp, direct na haar buitenkant: daarna pas haar binnenkant, haar lades en de doos erop.
 */
export function metVoetjesMontage(o: Ontwerp, r: TemplateResultaat): TemplateResultaat {
  const onder = r.modulair?.zwenk?.onder?.romp;
  if (!onder || !o.modulair?.voetjes || !r.modulair?.rompDelen) return r;
  return { ...r, modulair: { ...r.modulair, rompDelen: r.modulair.rompDelen.map((d) => (d.romp === onder ? { ...d, montage: VOETJES_SAMEN } : d)) } };
}
