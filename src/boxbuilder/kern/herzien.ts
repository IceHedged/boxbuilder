/**
 * Bouwplan 0.8.5, G1 en MT2: een verbetering van een bestaand recept geldt voor de ontwerpen van 0.8.5 (de matrix eist
 * daar 0 fouten). De 19 bestaande kaarten houden hun beelden: hun referenties van stap A blijven gelijk, hun fouten
 * staan in de nullijn (D4). Voorstel voor later: de verbetering voor alle kaarten, met nieuwe referenties.
 * Bouwplan 0.8.6, B4 en B5 (K6 d–f): ook de nieuwe symbolen en de namen op snijvel en linnenvel gelden alleen hier.
 * Eigen bestand (geen afhankelijkheden), zodat de kartonindeling het kan lezen zonder de recepten.
 */
export const HERZIEN_085: readonly string[] = ["modulair", "magneetdoos"];
export const herzien = (r: { template: string }): boolean => HERZIEN_085.includes(r.template);
