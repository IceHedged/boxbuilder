// Plan 0.2, hoofdstuk 9 (T11): handleiding per template. De stappen komen uit de bouwstenen:
// bak bouwen, bak bekleden, schotten, kast bekleden, sluiting (H13, S8), binnenbekleding,
// romp vastlijmen, lade passen + stopstrook. Geen DOM.
import type { TemplateId } from "../ontwerp";
import type { TemplateResultaat } from "./type";

export type StapId =
  | "karton"
  | "bakBouwen"
  | "bakBekleden"
  | "bakBinnen"
  | "schottenBekleden"
  | "schottenPlaatsen"
  | "kastBouwen"
  | "kastBekleden"
  | "kastBinnen"
  | "bakOpKast"
  | "rompBouwen"
  | "rompBekleden"
  | "dekselbakBouwen"
  | "rompVastlijmen"
  | "ladeBouwen"
  | "ladeBekleden"
  | "ladePassen"
  | "sluiting"
  | "drogen"
  | "drogenOpen"
  // H17.5: bakkentoren
  | "helftBouwen"
  | "helftBekleden"
  | "scharnierMaken"
  | "bakkenVerlijmen"
  | "helftBinnen"
  | "dekselBouwen"
  // H18: nieuwe templates
  | "kubusBouwen"
  | "kraagPlaatsen"
  | "deurenBouwen"
  | "deurenBekleden"
  | "schalenBouwen"
  | "schalenBekleden"
  | "kokerBouwen"
  | "kokerBekleden"
  | "kappenBouwen"
  // CH4 (plan 0.5): binnenlinnen op de dunne platen
  | "binnenlinnen";

export interface TemplateStap {
  nummer: number;
  id: StapId;
  /** Codes van de kartondelen die in deze stap aan de beurt zijn (gemarkeerd in de tekening). */
  codes: string[];
  /** H12.7: vakdiagram met maten bij "schotten plaatsen". */
  segment?: string;
  /** H13, S8: sluiting tussen buiten- en binnenbekleding. */
  sluiting?: boolean;
  /** A10: maat pas bekend na passen (stopstrook). */
  meetNa?: boolean;
  /** H15.4: de bekledingsvlakken die in deze stap bekleed worden, in de bouwvolgorde. */
  vlakken?: string[];
}

/** H15.4: stappen waarin bekleed wordt; zonder vlak vervalt zo'n stap (bijv. O3: de kast binnen is verborgen). */
const BEKLEEDSTAPPEN: ReadonlySet<StapId> = new Set(["bakBekleden", "bakBinnen", "schottenBekleden", "kastBekleden", "kastBinnen", "rompBekleden", "ladeBekleden", "binnenlinnen"]);

/** Vaste stappenreeks per template (plan 0.2, hoofdstuk 9). */
const REEKS: Record<Exclude<TemplateId, "kraagdoos">, StapId[]> = {
  // plan 0.5, 8.3: met deksel een stap "Deksel bouwen" (alleen als er een deksel is)
  o1: ["karton", "bakBouwen", "bakBekleden", "bakBinnen", "dekselBouwen", "schottenBekleden", "schottenPlaatsen", "drogen"],
  o2: ["karton", "bakBouwen", "bakBekleden", "bakBinnen", "kastBekleden", "kastBinnen", "bakOpKast", "schottenBekleden", "schottenPlaatsen", "drogen"],
  // H11.6 (O3a): binnenbak en buitenbak → kast → bakken op K1 en K3
  o3a: ["karton", "bakBouwen", "bakBekleden", "bakBinnen", "kastBekleden", "bakOpKast", "drogen"],
  o3: ["karton", "rompBouwen", "rompBekleden", "dekselbakBouwen", "kastBekleden", "kastBinnen", "rompVastlijmen", "schottenBekleden", "schottenPlaatsen", "ladeBouwen", "ladeBekleden", "ladePassen", "drogen"],
  // S6, S10: sluiting ná de buitenbekleding en vóór de binnenbekleding; de romp pas na het drogen vastlijmen
  o4: ["karton", "rompBouwen", "rompBekleden", "kastBekleden", "sluiting", "kastBinnen", "rompVastlijmen", "schottenBekleden", "schottenPlaatsen", "ladeBouwen", "ladeBekleden", "ladePassen", "drogen"],
  o5: ["karton", "kastBouwen", "rompBekleden", "ladeBouwen", "ladeBekleden", "ladePassen", "drogen"],
  // CH1–CH6: platen op linnen (hoeken 45°, omslag) → binnenlinnen → sluiting → binnenpapier
  chitsu: ["karton", "kastBekleden", "binnenlinnen", "sluiting", "kastBinnen", "drogenOpen"],
  // H17.5: helft A → helft B → buiten bekleden → scharnier → bakken → verlijmen per laag → binnen → sluiting of deksel
  bakkentoren: ["karton", "helftBouwen", "helftBekleden", "scharnierMaken", "bakBouwen", "bakBekleden", "bakBinnen", "bakkenVerlijmen", "helftBinnen", "sluiting", "dekselBouwen", "drogen"],
  // H18.2: bak en deksel → buiten bekleden → scharnier → binnen → kraag
  d3: ["karton", "kubusBouwen", "bakBekleden", "scharnierMaken", "bakBinnen", "kraagPlaatsen", "drogen"],
  // H18.1: korpus (O5) → deuren → scharnieren → lades
  d2: ["karton", "kastBouwen", "rompBekleden", "deurenBouwen", "deurenBekleden", "scharnierMaken", "ladeBouwen", "ladeBekleden", "ladePassen", "drogen"],
  // H18.3: middenbak → schalen → scharnieren → sluiting
  d4: ["karton", "bakBouwen", "bakBekleden", "bakBinnen", "schalenBouwen", "schalenBekleden", "scharnierMaken", "sluiting", "drogen"],
  // H18.4: koker met kruisschot → lades
  d6: ["karton", "kokerBouwen", "kokerBekleden", "ladeBouwen", "ladeBekleden", "ladePassen", "drogen"],
  // 8.6: binnendoos → kappen, bovenplaten en middenklep → scharnier
  d7: ["karton", "bakBouwen", "bakBekleden", "bakBinnen", "kappenBouwen", "scharnierMaken", "drogen"],
  // 8.7: bak → buiten → binnen (binnenbodem) → kraag → deksel
  veelhoek: ["karton", "bakBouwen", "bakBekleden", "bakBinnen", "kraagPlaatsen", "dekselBouwen", "drogen"],
};

const CODES: Partial<Record<StapId, string[]>> = {
  bakBouwen: ["A", "B", "C", "A1", "B1", "C1", "A2", "B2", "C2"],
  bakBekleden: ["A", "B", "C", "A1", "B1", "C1", "A2", "B2", "C2"],
  bakBinnen: ["A", "B", "C", "A1", "B1", "C1", "A2", "B2", "C2", "BB"],
  schottenBekleden: ["SL", "SK"],
  schottenPlaatsen: ["SL", "SK"],
  kastBouwen: ["Z", "P", "R"],
  kastBekleden: ["K0", "K1", "K2", "K3", "K4", "P1", "S1", "P2", "S2", "P3", "E", "F1", "F2"],
  kastBinnen: ["K0", "K1", "K2", "K3", "K4", "P1", "S1", "P2", "S2", "P3", "E", "F1", "F2"],
  bakOpKast: ["A", "B", "C", "K1", "A1", "B1", "C1", "A2", "B2", "C2", "K3"],
  rompBouwen: ["A", "T", "RA", "RV", "RZ"],
  rompBekleden: ["A", "T", "RA", "RV", "RZ", "Z", "P", "R"],
  dekselbakBouwen: ["G", "H"],
  rompVastlijmen: ["A", "T", "RA", "RV", "RZ", "K1"],
  ladeBouwen: ["LB", "LV", "LZ", "LF"],
  ladeBekleden: ["LB", "LV", "LZ", "LF"],
  ladePassen: ["LB", "LV", "LZ", "LF"],
  sluiting: ["K0", "K4", "P3", "S1", "WK", "WL", "SD"],
  // H17.5: bakkentoren
  helftBouwen: ["WL", "WK", "DD"],
  helftBekleden: ["WL", "WK", "DD"],
  scharnierMaken: ["WL", "WK", "BZL", "DZL", "BZR", "DZR", "DZ", "SZ", "MK", "B"],
  bakkenVerlijmen: ["A", "B", "C"],
  helftBinnen: ["WL", "WK", "DD"],
  dekselBouwen: ["F", "G", "H"],
  kubusBouwen: ["A", "T", "BV", "DV", "BZL", "BZR", "DZL", "DZR"],
  kraagPlaatsen: ["KV", "KZ", "D"],
  deurenBouwen: ["DZ", "DV", "DD", "MD"],
  deurenBekleden: ["DZ", "DV", "DD", "MD"],
  schalenBouwen: ["SZ", "SD", "SV"],
  schalenBekleden: ["SZ", "SD", "SV"],
  kokerBouwen: ["A", "T", "KS", "HW"],
  kokerBekleden: ["A", "T", "HW"],
  kappenBouwen: ["KA", "KB", "KU", "KC", "BP", "MK"],
  binnenlinnen: ["S1", "S2", "E"],
};

export function templateStappen(r: TemplateResultaat): TemplateStap[] {
  if (r.template === "kraagdoos") return [];
  const codes = new Set(r.karton.map((d) => d.code));
  const heeftSchotten = codes.has("SL") || codes.has("SK");
  const segment = Object.keys(r.segmenten).find((id) => r.segmenten[id]!.maten.rijen.some((rij) => rij.vakken.length > 1) || r.segmenten[id]!.maten.rijen.length > 1);
  // H15.4: elk vlak in de stap van zijn bouwsteen (bak buiten → bak binnen → schotten; kast buiten →
  // sluiting → kast binnen; dekselbak vóór het vastlijmen op K3; lade buiten → binnen → front)
  const perStap = new Map<string, string[]>();
  for (const v of r.bekleding ?? []) perStap.set(v.stap, [...(perStap.get(v.stap) ?? []), v.id]);
  return REEKS[r.template]
    .filter((id) => (id === "schottenBekleden" || id === "schottenPlaatsen" ? heeftSchotten : true))
    .filter((id) => (id === "sluiting" ? r.sluiting !== undefined : true))
    // H17.5: deksel alleen bij D5
    .filter((id) => (id === "dekselBouwen" ? codes.has("F") : true))
    // 8.7: de kraag alleen als er kraagdelen zijn (veelhoekbak met kraag + deksel)
    .filter((id) => (id === "kraagPlaatsen" ? (CODES.kraagPlaatsen ?? []).some((c) => codes.has(c)) : true))
    .filter((id) => !BEKLEEDSTAPPEN.has(id) || (perStap.get(id)?.length ?? 0) > 0)
    .map((id, i) => ({
      nummer: i + 1,
      id,
      codes: id === "karton" ? [...codes] : (CODES[id] ?? []).filter((c) => codes.has(c)),
      ...(id === "schottenPlaatsen" && segment ? { segment } : {}),
      ...(id === "sluiting" ? { sluiting: true } : {}),
      ...(id === "ladePassen" ? { meetNa: true } : {}),
      ...(perStap.has(id) ? { vlakken: perStap.get(id)! } : {}),
    }));
}
