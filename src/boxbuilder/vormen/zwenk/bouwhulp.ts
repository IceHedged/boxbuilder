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

/**
 * SA1, SA5, HB9 (fase F): de namen van de platen van de kap in de stuklijst en de handleiding (hun code draagt de letter van de kap), en het
 * vel van het handvat om al zijn lagen heen: zo dik is het handvat als het bekleed wordt. BR1, K8, N56: de twee vellen van de halve kopwanden
 * zijn elkaars spiegelbeeld (het tweede is gespiegeld); kap voor is zelf het spiegelbeeld van kap achter. Het eerste vel hoort bij kap achter
 * op de linker kopwand en bij kap voor op de rechter: dan gaat de omslag van 10 om de naad en die van o om de onderrand. Geen kap: hetzelfde object.
 */
export function metKapDelen(r: TemplateResultaat): TemplateResultaat {
  const kap = r.modulair?.zwenk?.kap;
  if (!kap) return r;
  const codes = new Set(kap.schalen.flatMap((s) => [s.blokken.wand, s.blokken.dak, ...s.blokken.kop]).map((id) => r.blokken.find((b) => b.id === id)?.code));
  const beugel = r.blokken.filter((b) => kap.handvat?.blokken.includes(b.id));
  const dik = beugel.length ? Math.max(...beugel.map((b) => b.max[1])) - Math.min(...beugel.map((b) => b.min[1])) : 0;
  return {
    ...r,
    karton: r.karton.map((k) => (codes.has(k.code) && !k.naam ? { ...k, naam: `deel.${k.code.slice(0, 2)}` } : k)),
    bekleding: r.bekleding.map((v) => (v.id === "kapVoor.buiten" && v.extra?.polygonen ? { ...v, extra: { ...v.extra, polygonen: v.extra.polygonen.map((p) => (p.aantal === 2 && p.doel ? { ...p, doel: [...p.doel].reverse() } : p)) } } : v)).map((v) => (beugel.length && v.blokken.length > 0 && v.blokken.every((z) => beugel.some((b) => b.id === z.id)) ? { ...v, extra: { ...v.extra, t: v.extra?.t ?? dik } } : v)),
  };
}
