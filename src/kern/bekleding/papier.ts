// H16.5: papierindeling met bekledingsvlakken, voor alle templates. Per papiersoort: alle delen van alle
// vlakken met dat papier, keuzelogica H2 per vlak, indeling H5 op de vellen, A8 bij te weinig ruimte.
// Linnen (F3) volgt dezelfde indeling op linnenbanen (G2: standaard 1000 × 700). Zuiver, geen DOM.
import type { VelMaat } from "../indeling";
import type { Ontwerp } from "../ontwerp";
import { berekenMetOpties, type LaagOpties, type PapierResultaat, type Papierstatus } from "../papier";
import { pasOnderdelenToe } from "../vrij/vertaal";
import type { TemplateMelding, TemplateResultaat } from "../templates/type";
import { alleVlakken, laagVoor, toewijzing } from "./toewijzing";
import { contextVan, optiesVoorVlak } from "./uitslagen";
import type { Bekledingsvlak } from "./vlakken";

/** G2: standaard linnenbaan. */
export const LINNENBAAN: VelMaat = { breedte: 1000, hoogte: 700 };

export interface PapierPerVlak extends PapierResultaat {
  /** H16.4, punt 2: status per vlak van deze papiersoort. */
  vlakken: { vlak: string; status: Papierstatus }[];
  /** H15.6, F5 en H16.4, punt 6. */
  meldingen: TemplateMelding[];
}

/** H16.4, punt 6: zichtbare vlakken zonder papier (geen fout: karton mag zichtbaar blijven). */
export function nietBekleed(ontwerp: Ontwerp, vlakken: Bekledingsvlak[]): string[] {
  const papier = toewijzing(ontwerp, vlakken);
  const soorten = new Set((ontwerp.papiersoorten ?? []).map((p) => p.id));
  return vlakken.filter((v) => v.zichtbaar !== "nooit" && v.groep !== "vrij" && !(papier[v.id] && soorten.has(papier[v.id]!))).map((v) => v.id);
}

/** H16.5: status, keuzes en vel-indeling voor elke papiersoort van het ontwerp. */
export function berekenPapier(ontwerp: Ontwerp, resultaat: TemplateResultaat): PapierPerVlak[] {
  const vlakken = alleVlakken(ontwerp, resultaat);
  const papier = toewijzing(ontwerp, vlakken);
  const blokken = pasOnderdelenToe(resultaat.blokken, ontwerp.onderdelen);
  // BK2: een opleg op het front alleen als het papier anders is dan dat van lade.buiten
  const anderFront = papier["lade.front"] !== papier["lade.buiten"];
  const ctx = contextVan(ontwerp, blokken, anderFront);

  const resultaten = (ontwerp.papiersoorten ?? []).map((soort): PapierPerVlak => {
    const meldingen: TemplateMelding[] = [];
    const lagen: LaagOpties[] = [];
    for (const v of vlakken.filter((x) => papier[x.id] === soort.id)) {
      const laag = laagVoor(ontwerp, v.id)!;
      const r = optiesVoorVlak(v, { methode: laag.methode, ...(laag.o !== undefined ? { o: laag.o } : {}), ...(laag.f !== undefined ? { f: laag.f } : {}) }, ctx);
      meldingen.push(...r.meldingen);
      if (r.opties.length === 0 || r.opties[0]!.delen.length === 0) continue;
      // de kraagdoos houdt zijn laag-ids (H16.3); de andere vlakken heten zoals hun id
      const id = v.extra?.laag ?? v.id;
      lagen.push({ laag: id, opties: r.opties, binnen: v.groep !== "buiten", buiten: v.type.startsWith("bak-buiten") || v.type === "deksel-buiten" });
    }
    const r = berekenMetOpties(soort, lagen, soort.soort === "linnen" ? LINNENBAAN : undefined);
    // H16.4, punt 2: status per vlak; "past niet" als dit vlak de reden is
    const perVlak = vlakken
      .filter((x) => papier[x.id] === soort.id)
      .map((v) => {
        const id = v.extra?.laag ?? v.id;
        const teGroot = r.redenen.some((x) => x.code === "te-groot" && x.laag === id);
        return { vlak: v.id, status: teGroot ? ("past-niet" as const) : r.status };
      });
    if (soort.soort !== "linnen" && vlakken.some((v) => papier[v.id] === soort.id && v.id === "kast.buiten")) {
      // H2.1, F3: de binnenscharnieren horen linnen te zijn
      meldingen.push({ code: "scharnier-niet-linnen" });
    }
    return { ...r, vlakken: perVlak, meldingen };
  });
  // Legenda: P1, P2… in de volgorde van de papiersoorten en lagen
  let nummer = 1;
  for (const r of resultaten) for (const k of r.keuzes) for (const d of k.optie.delen) d.label = `P${nummer++}`;
  return resultaten;
}
