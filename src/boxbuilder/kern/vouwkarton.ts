// H29, MD21, MD22, IZ9 (bouwplan 0.8.7, stap D): vouwkarton als materiaal. De standaard uit de papierbibliotheek
// ("Vouwkarton 350 g", 0,5 dik, vel 500 × 700), de uitslag van een inzet als `Uitslagdeel` (snijlijnen vol, rillijnen
// als vouwlijnen gestreept, de uitsnedes als sneden) en de indeling van de vellen (H5) met dezelfde motor als papier
// (`berekenMetOpties`). V147: de lange rillijnen evenwijdig aan de looprichting. Geen DOM.
import { rechteRanden } from "./indeling";
import type { Vouwkartondeel } from "./modulair/module/inzet";
import type { Ontwerp, Papiersoort } from "./ontwerp";
import { berekenMetOpties, type PapierDeel, type PapierResultaat } from "./papier";
import type { TemplateResultaat } from "./templates/type";
import { normaliseer, type Lijn, type Punt, type Uitslagdeel } from "./uitslag";

/** MD21: de kleur van vouwkarton zonder eigen kleur (gebroken wit). */
export const VOUWKARTON_KLEUR = "#faf7ef";

/** MD21: de standaard "Vouwkarton 350 g": 0,5 dik, vel 500 × 700, de looprichting langs de lange zijde. */
export const STANDAARD_VOUWKARTON: Papiersoort = {
  id: "vouwkarton",
  naam: "Vouwkarton 350 g",
  kleur: VOUWKARTON_KLEUR,
  vellen: [{ breedte: 500, hoogte: 700, aantal: 4, looprichting: "hoogte" }],
  soort: "vouwkarton",
  gewicht: 350,
  dikte: 0.5,
};

/** Bouwplan 0.8.8, stap I (eigen paginacontrole, Engels): de standaard heet in een Engels ontwerp "Folding board 350 g" (zoals "Decorative paper 1"); één vast object, zodat de soort als sleutel blijft werken. */
export const STANDAARD_VOUWKARTON_EN: Papiersoort = { ...STANDAARD_VOUWKARTON, naam: "Folding board 350 g" };

/** MD21: het vouwkarton van een deel: de papiersoort met die naam in het ontwerp, anders de standaard. */
export function vouwkartonVan(o: Ontwerp, materiaal?: string): Papiersoort {
  const eigen = (o.papiersoorten ?? []).filter((p) => p.soort === "vouwkarton");
  return eigen.find((p) => p.naam === materiaal) ?? (materiaal ? undefined : eigen[0]) ?? (o.taal === "en" ? STANDAARD_VOUWKARTON_EN : STANDAARD_VOUWKARTON);
}

/** De laag (id) van een inzet in de indeling en de aftekening. */
export const vouwkartonLaag = (d: Pick<Vouwkartondeel, "id">): string => `inzet.${d.id}`;

/**
 * IZ9: de uitslag van een inzet als uitslagdeel: y naar beneden (de voorrand van het plateau onder), de omtrek met de
 * klok mee, de rillijnen als vouwlijnen (gestreept), de uitsnedes als sneden (vol). V147: de looprichting langs de lange
 * rillijnen.
 */
export function vouwkartonUitslag(d: Vouwkartondeel): Uitslagdeel {
  const u = d.uitslag;
  const p = ([x, y]: [number, number]): Punt => ({ x, y: u.breedte - y });
  let contour = u.omtrek.map(p);
  const oppervlak = contour.reduce((s, a, i) => {
    const b = contour[(i + 1) % contour.length]!;
    return s + a.x * b.y - b.x * a.y;
  }, 0);
  if (oppervlak < 0) contour = [...contour].reverse();
  const lijn = (a: [number, number], b: [number, number]): Lijn => ({ van: p(a), naar: p(b) });
  // IZ6, IZ9: de sneden van de uitsnedes (vol) en de rillijnen van hun lippen (gestreept, bij de vouwlijnen)
  const stukjes = (l: [number, number][]) => l.slice(0, -1).map((a, i) => lijn(a, l[i + 1]!));
  const sneden = u.uitsnedes.flatMap((s) => s.snij.flatMap(stukjes));
  const lipRil = u.uitsnedes.flatMap((s) => s.ril.flatMap(stukjes));
  return normaliseer({
    naam: d.id,
    laag: vouwkartonLaag(d),
    methode: "stuk",
    contour,
    vouwlijnen: [...u.ril.map((l) => lijn(l.a, l.b)), ...lipRil],
    naDrogenSnijden: [],
    flappen: [],
    // V147: de lange rillijnen (langs de lengte van de uitslag, x) evenwijdig aan de looprichting
    looprichting: d.maten.tussenRil.lengte >= d.maten.tussenRil.breedte ? "x" : "y",
    ...(sneden.length ? { sneden } : {}),
  });
}

/** MD22, IZ9, MU45: de indeling van de vellen vouwkarton, per materiaal (H5, zoals papier). Leeg zonder inzet. */
export function berekenVouwkarton(o: Ontwerp, r: Pick<TemplateResultaat, "vouwkarton">): PapierResultaat[] {
  const delen = r.vouwkarton ?? [];
  if (delen.length === 0) return [];
  const per = new Map<Papiersoort, Vouwkartondeel[]>();
  for (const d of delen) {
    const soort = vouwkartonVan(o, d.materiaal);
    per.set(soort, [...(per.get(soort) ?? []), d]);
  }
  return [...per].map(([soort, lijst]) =>
    berekenMetOpties(
      soort,
      lijst.map((d) => {
        const u = vouwkartonUitslag(d);
        const deel = (k: number): PapierDeel => ({ id: `${vouwkartonLaag(d)}:${k + 1}`, laag: vouwkartonLaag(d), naam: d.id, label: d.code, b: u.breedte, h: u.hoogte, looprichting: u.looprichting, uitslag: u, randen: rechteRanden(u.contour, u.breedte, u.hoogte) });
        return { laag: vouwkartonLaag(d), opties: [{ methode: "stuk" as const, verlaagd: false, delen: Array.from({ length: d.aantal }, (_, k) => deel(k)) }], binnen: false, buiten: false };
      }),
    ),
  );
}
