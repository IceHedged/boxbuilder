// H20 (plan 0.5, Y12): stappenbibliotheek van de handleiding. Uit de vaste stappenreeks van een template (H15.4,
// templateStappen) maakt de kern de stappen van de handleiding, elk met de toestand van het werkstuk (HL4): welke
// blokken er al zijn, welke nieuw zijn, of de tekening open (plat) of dicht is. Eén bekleedstap per vlak (HL5),
// scharnieren (HL6), sluiting en lusjes (HL7), herhaalde bouwstenen (HL8) en de dekkingstest (HL9). Geen DOM.
import type { Bekledingsvlak } from "./bekleding/vlakken";
import { alleVlakken, toewijzing } from "./bekleding/toewijzing";
import type { Ontwerp } from "./ontwerp";
import { blokkenInStand, type Blok3D } from "./ruimte";
import { lusjeBlokken, sluitingBlokken } from "./sluiting3d";
import type { TemplateResultaat } from "./templates";
import { templateStappen, type StapId } from "./templates/stappen";

export type HStapId = StapId | "scharnieren" | "lusje";
export type HStapSoort = "karton" | "bouw" | "bekleed" | "scharnieren" | "sluiting" | "lusje" | "schotten" | "klaar";

export interface HStap {
  nummer: number;
  /** Tekstsleutel: tstap.<id>.kop en tstap.<id>.uitleg. */
  id: HStapId;
  soort: HStapSoort;
  /** De kartondelen die in deze stap gebouwd worden (HL9: elk deel in ten minste één bouwstap). */
  bouw: string[];
  /** Alle kartondelen waar de stap over gaat (ook ter verwijzing). */
  codes: string[];
  /** HL5: precies één bekledingsvlak per bekleedstap. */
  vlak?: string;
  /** HL6: de linnen scharnieren (ids uit linnenScharnieren) die in deze stap gemaakt worden. */
  scharnieren: string[];
  /** HL7: de sluiting (pen, lipje, lus). */
  sluiting?: boolean;
  /** HL7, LT4: het aantal lusjes (één per lade). */
  lusjes?: number;
  segment?: string;
  meetNa?: boolean;
  /** HL4: tekening open (platen plat op het linnen) of dicht. */
  open: boolean;
  /** HL4: blok-ids in de tekening; `nieuw` in de accentkleur, de rest grijs. */
  zichtbaar: string[];
  nieuw: string[];
  /** HL8: herhaalde bouwsteen (n lades): de stap één keer, met "× n". */
  herhaling?: number;
}

/** HL4: stappen van de kast en de platenrij tonen de platen plat (open). */
const OPEN: ReadonlySet<StapId> = new Set(["kastBekleden", "binnenlinnen", "kastBinnen", "sluiting"]);
/** Stappen die alleen bekleden (geen nieuwe kartondelen). */
const BEKLEED: ReadonlySet<StapId> = new Set(["bakBekleden", "bakBinnen", "schottenBekleden", "kastBinnen", "rompBekleden", "ladeBekleden", "binnenlinnen", "helftBekleden", "helftBinnen", "deurenBekleden", "schalenBekleden", "kokerBekleden"]);
/** HL4: samenstellen: de delen zijn al gebouwd; de tekening toont ze in de accentkleur waar ze samenkomen. */
const SAMENSTELLEN: ReadonlySet<StapId> = new Set(["bakOpKast", "rompVastlijmen", "ladePassen", "bakkenVerlijmen", "schottenPlaatsen"]);
/** HL8: stappen van een herhaalde bouwsteen (lades). */
const LADE: ReadonlySet<StapId> = new Set(["ladeBouwen", "ladeBekleden", "ladePassen"]);

/** Alle blokken van de handleiding: de template, de sluiting en de lusjes (SG7: uit de kern). */
export function handleidingBlokken(r: TemplateResultaat): Blok3D[] {
  return [...r.blokken, ...(r.sluiting ? sluitingBlokken(r) : []), ...lusjeBlokken(r)];
}

/** HL4: de blokken in de stand van een stap (open of dicht). */
export function blokkenVanStap(r: TemplateResultaat, stap: Pick<HStap, "open">): Blok3D[] {
  const blokken = handleidingBlokken(r);
  return stap.open ? blokkenInStand(blokken, r.scharnieren ?? [], 1) : blokken;
}

/** H16.4: de vlakken met papier (een vlak zonder papier wordt niet bekleed en heeft geen bekleedstap). */
export function vlakkenMetPapier(o: Ontwerp, r: TemplateResultaat): Bekledingsvlak[] {
  const vlakken = alleVlakken(o, r).filter((v) => v.groep !== "vrij");
  const papier = toewijzing(o, vlakken);
  return vlakken.filter((v) => papier[v.id] !== null && papier[v.id] !== undefined);
}

export function handleidingStappen(o: Ontwerp, r: TemplateResultaat): HStap[] {
  const blokken = handleidingBlokken(r);
  const karton = new Set(r.karton.map((d) => d.code));
  const metPapier = new Set(vlakkenMetPapier(o, r).map((v) => v.id));
  const scharnieren = r.linnenScharnieren ?? [];
  const sluitingIds = r.sluiting ? sluitingBlokken(r).map((b) => b.id) : [];
  const lusjes = lusjeBlokken(r);
  const lades = (r.lades ?? []).filter((l) => l.id !== "deksel" && l.id !== "kappen").length;
  const heeftScharnieren = (r.scharnieren?.length ?? 0) > 0;
  const uit: Omit<HStap, "nummer">[] = [];
  const gebouwd = new Set<string>();
  const zichtbaar = new Set<string>();
  const metCodes = (codes: string[]) => blokken.filter((b) => codes.includes(b.code) && !sluitingIds.includes(b.id) && !lusjes.some((l) => l.id === b.id)).map((b) => b.id);
  const reeks = templateStappen(r);
  const laatsteLade = reeks.map((s) => s.id).filter((id) => id === "ladeBekleden" || id === "ladeBouwen").at(-1);

  for (const s of reeks) {
    const open = heeftScharnieren && OPEN.has(s.id);
    const herhaling = LADE.has(s.id) && lades > 1 ? lades : undefined;
    const basis = { ...(s.segment ? { segment: s.segment } : {}), ...(s.meetNa ? { meetNa: true } : {}), ...(herhaling ? { herhaling } : {}) };
    if (s.id === "karton") {
      uit.push({ id: "karton", soort: "karton", bouw: [], codes: [...karton], scharnieren: [], open: false, zichtbaar: [], nieuw: [] });
      continue;
    }
    if (s.id === "drogen" || s.id === "drogenOpen") {
      // HL9: alleen "Klaar" toont het eindresultaat
      uit.push({ id: s.id, soort: "klaar", bouw: [], codes: [], scharnieren: [], open: s.id === "drogenOpen" && heeftScharnieren, zichtbaar: blokken.map((b) => b.id), nieuw: [] });
      continue;
    }
    // HL9: de kartondelen die hier voor het eerst komen, worden in deze stap gebouwd
    const nieuweCodes = s.codes.filter((c) => karton.has(c) && !gebouwd.has(c));
    for (const c of nieuweCodes) gebouwd.add(c);
    // de schotten worden los bekleed en pas in "Schotten plaatsen" in de bak gezet
    const nieuw = s.id === "schottenBekleden" ? [] : SAMENSTELLEN.has(s.id) ? metCodes(s.codes) : metCodes(nieuweCodes);
    for (const id of nieuw) zichtbaar.add(id);
    const vlakken = (s.vlakken ?? []).filter((v) => metPapier.has(v));
    const hier = (vlak?: string) => scharnieren.filter((x) => x.vlak === vlak).map((x) => x.id);

    if (s.id === "sluiting") {
      for (const id of sluitingIds) zichtbaar.add(id);
      uit.push({ id: s.id, soort: "sluiting", bouw: nieuweCodes, codes: s.codes, scharnieren: [], sluiting: r.sluiting !== undefined, open, zichtbaar: [...zichtbaar], nieuw: [...nieuw, ...sluitingIds], ...basis });
      continue;
    }
    const alleenBekleden = BEKLEED.has(s.id) && nieuweCodes.length === 0;
    // kast en platenrij: de platen gaan op het linnen in dezelfde stap (H2.1, CH2)
    // de schotten worden gesneden en bekleed in één stap
    const samen = (s.id === "kastBekleden" || s.id === "schottenBekleden") && vlakken.length > 0;
    if (!alleenBekleden && !samen && (nieuw.length > 0 || vlakken.length === 0)) {
      uit.push({
        id: s.id,
        soort: s.id === "schottenPlaatsen" ? "schotten" : "bouw",
        bouw: nieuweCodes,
        codes: s.codes,
        scharnieren: [],
        open,
        zichtbaar: [...zichtbaar],
        nieuw,
        ...basis,
      });
    }
    // de schotten worden los bekleed: de tekening toont alleen de schotten
    const los = s.id === "schottenBekleden" ? metCodes(nieuweCodes) : [];
    vlakken.forEach((v, i) => {
      const blokVlak = r.bekleding.find((x) => x.id === v)?.blokken.map((z) => z.id) ?? [];
      if (s.id !== "schottenBekleden") for (const id of blokVlak) zichtbaar.add(id);
      uit.push({
        id: s.id,
        soort: "bekleed",
        bouw: samen && i === 0 ? nieuweCodes : [],
        codes: s.codes,
        vlak: v,
        scharnieren: hier(v),
        open,
        zichtbaar: los.length ? los : [...zichtbaar],
        nieuw: los.length ? los : samen && i === 0 ? nieuw : [],
        ...basis,
      });
    });
    // HL7, LT4: lusje van de lade na het bekleden van de lade (gleuf in het front, uiteinden binnen verlijmd)
    if (s.id === laatsteLade && lusjes.length > 0) {
      for (const b of lusjes) zichtbaar.add(b.id);
      uit.push({ id: "lusje", soort: "lusje", bouw: [], codes: ["LF", "LV"], scharnieren: [], lusjes: lusjes.length, open: false, zichtbaar: [...zichtbaar], nieuw: lusjes.map((b) => b.id), ...(herhaling ? { herhaling } : {}) });
    }
  }
  // HL6: scharnieren zonder bekleedstap (bijv. een vlak zonder papier) krijgen een eigen stap vóór "Klaar"
  const gedaan = new Set(uit.flatMap((s) => s.scharnieren));
  const rest = scharnieren.filter((x) => !gedaan.has(x.id));
  if (rest.length > 0) {
    const klaar = uit.findIndex((s) => s.soort === "klaar");
    const stap: Omit<HStap, "nummer"> = { id: "scharnieren", soort: "scharnieren", bouw: [], codes: [], scharnieren: rest.map((x) => x.id), open: false, zichtbaar: [...zichtbaar], nieuw: [] };
    uit.splice(klaar < 0 ? uit.length : klaar, 0, stap);
  }
  return uit.map((s, i) => ({ nummer: i + 1, ...s }));
}

/**
 * HL9: dekkingstest. Elk kartondeel in ten minste één bouwstap; elk bekledingsvlak met papier in precies één
 * bekleedstap; elk scharnier, de sluiting en elk lusje in een stap; geen stap toont alleen het eindresultaat
 * behalve "Klaar". Geeft elk ontbrekend item als tekst (leeg = gedekt).
 */
export function dekking(o: Ontwerp, r: TemplateResultaat, stappen: HStap[] = handleidingStappen(o, r)): string[] {
  const fouten: string[] = [];
  const gebouwd = new Set(stappen.flatMap((s) => s.bouw));
  for (const d of r.karton) if (!gebouwd.has(d.code)) fouten.push(`karton ${d.code} in geen bouwstap`);
  for (const v of vlakkenMetPapier(o, r)) {
    const n = stappen.filter((s) => s.soort === "bekleed" && s.vlak === v.id).length;
    if (n !== 1) fouten.push(`vlak ${v.id} in ${n} bekleedstappen`);
  }
  const scharnieren = new Set(stappen.flatMap((s) => s.scharnieren));
  for (const x of r.linnenScharnieren ?? []) if (!scharnieren.has(x.id)) fouten.push(`scharnier ${x.id} in geen stap`);
  if (r.sluiting && !stappen.some((s) => s.sluiting)) fouten.push("sluiting in geen stap");
  const lusjes = lusjeBlokken(r).length;
  if (lusjes > 0 && !stappen.some((s) => (s.lusjes ?? 0) > 0)) fouten.push("lusje in geen stap");
  const alle = handleidingBlokken(r).length;
  for (const s of stappen) {
    if (s.soort === "klaar") continue;
    const focus = s.nieuw.length > 0 || s.vlak !== undefined || s.scharnieren.length > 0 || s.sluiting || s.soort === "karton" || s.soort === "schotten" || (s.lusjes ?? 0) > 0;
    if (!focus || (s.zichtbaar.length === alle && s.nieuw.length === 0 && s.vlak === undefined && s.scharnieren.length === 0)) fouten.push(`stap ${s.nummer} (${s.id}) toont alleen het eindresultaat`);
  }
  if (stappen.at(-1)?.soort !== "klaar") fouten.push("de laatste stap is niet Klaar");
  return fouten;
}
