// EX3 (bouwplan 0.8.3) en H29, MD22 (bouwplan 0.8.7): de papiersoorten die het exportscherm aanbiedt en aan de PDF
// doorgeeft: het papier en linnen van de bekleding, en daarna het vouwkarton van de inzetten (eigen vellen, MD22).
// Zonder het vouwkarton in deze lijst viel het vel vouwkarton uit de PDF (MT37, stap F).
import { berekenPapier } from "./bekleding/papier";
import type { Ontwerp, Papiersoort } from "./ontwerp";
import type { TemplateResultaat } from "./templates/type";
import { berekenVouwkarton } from "./vouwkarton";

export function soortenVoorExport(o: Ontwerp, r: TemplateResultaat): Papiersoort[] {
  const papier = berekenPapier(o, r)
    .filter((x) => x.keuzes.length > 0)
    .map((x) => x.papier);
  return [...papier, ...berekenVouwkarton(o, r).map((x) => x.papier)];
}
