// H16.5: papierindeling met bekledingsvlakken, voor alle templates. Per papiersoort: alle delen van alle
// vlakken met dat papier, keuzelogica H2 per vlak, indeling H5 op de vellen, A8 bij te weinig ruimte.
// Linnen (F3) volgt dezelfde indeling op linnenbanen (G2: standaard 1000 × 700). Zuiver, geen DOM.
import { velLooprichting } from "../plaatnamen";
import type { VelMaat } from "../indeling";
import type { Ontwerp } from "../ontwerp";
import { omhulling, type Blok3D } from "../ruimte";
import { berekenMetOpties, type LaagOpties, type Optie, type PapierResultaat, type Papierstatus } from "../papier";
import { herzien } from "../herzien";
import { DWARS_LENGTE } from "../materiaal";
import { pasOnderdelenToe } from "../vrij/vertaal";
import type { TemplateMelding, TemplateResultaat } from "../templates/type";
import { alleVlakken, laagVoor, toewijzing } from "./toewijzing";
import { contextVan, optiesVoorVlak } from "./uitslagen";
import type { Bekledingsvlak } from "./vlakken";

/** G2: standaard linnenbaan. */
export const LINNENBAAN: VelMaat = { breedte: 1000, hoogte: 700 };

/** K15: een rol zonder lengte: de indeling legt alles op één baan van deze lengte en meet wat nodig is. */
const ROL_LENGTE = 20000;

export interface PapierPerVlak extends PapierResultaat {
  /** K15: linnen op rol: breedte (mm) en de benodigde lengte in cm, naar boven op 5 cm. */
  rol?: { breedte: number; lengteCm: number };
  /** H16.4, punt 2: status per vlak van deze papiersoort. */
  vlakken: { vlak: string; status: Papierstatus }[];
  /** H15.6, F5 en H16.4, punt 6. */
  meldingen: TemplateMelding[];
}

/**
 * H16.4, punt 6: zichtbare vlakken zonder papier (geen fout: karton mag zichtbaar blijven). `kraft` (H27.23, TG2, V307;
 * O-092-5): de kale kanten die kraftpapier krijgen (`tegenkasjerenKanten`); die tellen als bekleed.
 */
export function nietBekleed(ontwerp: Ontwerp, vlakken: Bekledingsvlak[], kraft: readonly string[] = []): string[] {
  const papier = toewijzing(ontwerp, vlakken);
  const soorten = new Set((ontwerp.papiersoorten ?? []).map((p) => p.id));
  return vlakken.filter((v) => v.zichtbaar !== "nooit" && v.groep !== "vrij" && !(papier[v.id] && soorten.has(papier[v.id]!)) && !kraft.includes(v.id)).map((v) => v.id);
}

/** K15: benodigde lengte van de rol: de onderkant van het laagste deel, naar boven op 5 cm; de baan wordt zo lang. */
function metRolLengte(r: PapierResultaat, breedte: number): PapierResultaat & { rol: { breedte: number; lengteCm: number } } {
  const onder = Math.max(0, ...r.vellen.flatMap((v) => v.plaatsingen.map((p) => p.y + p.h)));
  const lengteCm = Math.max(5, Math.ceil(onder / 50 - 1e-9) * 5);
  return { ...r, vellen: r.vellen.map((v) => ({ ...v, vel: { ...v.vel, hoogte: lengteCm * 10 } })), rol: { breedte, lengteCm } };
}

/** H16.5: status, keuzes en vel-indeling voor elke papiersoort van het ontwerp. */
/**
 * H8.7, VB4 (plan 0.6.1): papier volgt. Een vlak met ten minste één gewijzigd blok (uitzondering of uit het log) krijgt
 * zijn maat uit de omhulling van zijn blokken: elke maat (Lo, Wo, Ho) verandert met de verandering van de as die bij
 * die maat hoort. Zijn de blokken niet even veel veranderd (bijv. wanden met een verschillende hoogte): een melding.
 */
function papierVolgt(vlakken: Bekledingsvlak[], oud: Blok3D[], nieuw: Blok3D[]): { vlakken: Bekledingsvlak[]; meldingen: TemplateMelding[] } {
  const meldingen: TemplateMelding[] = [];
  const perOud = new Map(oud.map((b) => [b.id, b]));
  const perNieuw = new Map(nieuw.map((b) => [b.id, b]));
  const anders = (a: Blok3D, b: Blok3D) => [0, 1, 2].some((i) => Math.abs(a.min[i]! - b.min[i]!) > 1e-6 || Math.abs(a.max[i]! - b.max[i]!) > 1e-6);
  const uit = vlakken.map((v) => {
    const ids = v.blokken.map((z) => z.id).filter((id) => perOud.has(id) && perNieuw.has(id));
    const gewijzigd = ids.filter((id) => anders(perOud.get(id)!, perNieuw.get(id)!));
    if (gewijzigd.length === 0 || v.maat.Ho === 0) return v;
    const ho = omhulling(ids.map((id) => perOud.get(id)!));
    const hn = omhulling(ids.map((id) => perNieuw.get(id)!));
    const ext = (h: typeof ho, i: number) => h.max[i]! - h.min[i]!;
    const vrij = [0, 1, 2];
    const maat = { ...v.maat };
    for (const k of ["Lo", "Wo", "Ho"] as const) {
      const i = vrij.sort((a, b) => Math.abs(ext(ho, a) - maat[k]) - Math.abs(ext(ho, b) - maat[k]))[0]!;
      vrij.splice(vrij.indexOf(i), 1);
      maat[k] = maat[k] + ext(hn, i) - ext(ho, i);
    }
    // ongelijk veranderd: de maat van de omhulling past niet bij elke wand
    const veranderingen = new Set(gewijzigd.map((id) => [0, 1, 2].map((i) => Math.round((ext(omhulling([perNieuw.get(id)!]), i) - ext(omhulling([perOud.get(id)!]), i)) * 10) / 10).join("|")));
    if (veranderingen.size > 1) meldingen.push({ code: "papier-past-niet-meer", waarden: { vlak: v.id } });
    return { ...v, maat };
  });
  return { vlakken: uit, meldingen };
}

export function berekenPapier(ontwerp: Ontwerp, resultaat: TemplateResultaat): PapierPerVlak[] {
  const blokken = pasOnderdelenToe(resultaat.blokken, ontwerp.onderdelen);
  const volgt = papierVolgt(alleVlakken(ontwerp, resultaat), resultaat.blokken, blokken);
  const vlakken = volgt.vlakken;
  const papier = toewijzing(ontwerp, vlakken);
  // BK2: een opleg op het front alleen als het papier anders is dan dat van lade.buiten
  const anderFront = papier["lade.front"] !== papier["lade.buiten"];
  const ctx = contextVan(ontwerp, blokken, anderFront);

  // H16.6: een rol van het palet die niets bekleedt, staat niet in de uitvoer (stuklijst, handleiding); MD21: vouwkarton
  // bekleedt niets (IZ2), het heeft een eigen groep
  const inGebruik = new Set(Object.values(papier));
  // H27.23, LP1, LP3: de looprichting die de app koos (H5, A11, V147), per deel, vóór de keuze van de gebruiker
  const appRichting = new Map<string, "x" | "y" | null>();
  const resultaten = (ontwerp.papiersoorten ?? []).filter((p) => p.soort !== "vouwkarton" && (!p.palet || inGebruik.has(p.id))).map((soort): PapierPerVlak => {
    const meldingen: TemplateMelding[] = volgt.meldingen.filter((m) => papier[String(m.waarden?.vlak)] === soort.id);
    const lagen: LaagOpties[] = [];
    for (const v of vlakken.filter((x) => papier[x.id] === soort.id)) {
      const laag = laagVoor(ontwerp, v.id)!;
      const eigen = v.type === "lade-front" ? { ...ctx, anderFrontpapier: papier[v.id] !== papier[v.id.replace(/front$/, "buiten")] } : ctx;
      const r = optiesVoorVlak(v, { methode: laag.methode, ...(laag.o !== undefined ? { o: laag.o } : {}), ...(laag.f !== undefined ? { f: laag.f } : {}) }, eigen);
      meldingen.push(...r.meldingen);
      if (r.opties.length === 0 || r.opties[0]!.delen.length === 0) continue;
      // de kraagdoos houdt zijn laag-ids (H16.3); de andere vlakken heten zoals hun id
      const id = v.extra?.laag ?? v.id;
      lagen.push({ laag: id, opties: metLooprichting(ontwerp, r.opties, appRichting), binnen: v.groep !== "buiten", buiten: v.type.startsWith("bak-buiten") || v.type === "deksel-buiten" });
    }
    // K15: linnen op rol (één baan van de rolbreedte); zonder rol en zonder vel: baan 1000 × 700 (G2)
    const opRol = soort.soort === "linnen" && soort.rol !== undefined && soort.vellen.length === 0;
    const berekend = berekenMetOpties(soort, lagen, opRol ? { breedte: soort.rol!, hoogte: ROL_LENGTE } : soort.soort === "linnen" ? LINNENBAAN : undefined);
    const r = opRol ? metRolLengte(berekend, soort.rol!) : berekend;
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
  // H27.23, LP3, V305: een deel langer dan 150, vastgezet dwars op de looprichting die de app koos (zijn vouwlijn)
  for (const r of resultaten)
    for (const k of r.keuzes)
      for (const d of k.optie.delen) {
        const app = appRichting.get(d.id);
        if (app && d.looprichting && d.looprichting !== app && Math.max(d.b, d.h) > DWARS_LENGTE) r.meldingen.push({ code: "looprichtingDwars", waarden: { deel: d.label ?? d.naam } });
      }
  return resultaten;
}

/**
 * H27.23, LP1 (V309: alleen de kaarten van `herzien`): de looprichting die de gebruiker per deel vastzette (het id van
 * het papierdeel): "x", "y" of "vrij" (null). De indeling houdt zich eraan (B5: met looprichting alleen 0° en 180°).
 */
function metLooprichting(ontwerp: Ontwerp, opties: Optie[], app: Map<string, "x" | "y" | null>): Optie[] {
  const keuze = ontwerp.looprichting;
  if (!keuze || !herzien(ontwerp) || !Object.keys(keuze).length) return opties;
  return opties.map((o) => ({
    ...o,
    delen: o.delen.map((d) => {
      const w = velLooprichting(keuze, d.id);
      if (w === undefined) return d;
      app.set(d.id, d.looprichting);
      const looprichting = w === "vrij" ? null : w;
      return { ...d, looprichting, appLooprichting: d.looprichting, ...(d.uitslag ? { uitslag: { ...d.uitslag, looprichting } } : {}) };
    }),
  }));
}
