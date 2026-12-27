/**
 * HZ1 (27.33): de ene lijst van templates waarvan de handleiding de beeldtaal en de controles van de modulaire doos
 * heeft. De schakelaar kent alleen de template (Chitsu A, B en C samen, de Pennenbak met o1, D5 met bakkentoren).
 * Bouwplan 0.8.5, G1 en MT2: een verbetering van een bestaand recept gold eerst alleen voor de ontwerpen van 0.8.5;
 * bouwplan 0.8.6, B4 en B5 (K6 d–f): ook de symbolen en de namen op snijvel en linnenvel. Sinds 0.9.7 (stap C2) komen
 * de oude templates erbij, één per commit en van klein naar groot (HZ2), elk als haar tellende fouten 0 zijn.
 * Eigen bestand (geen afhankelijkheden), zodat de kartonindeling het kan lezen zonder de recepten.
 */
export const HERZIEN: readonly string[] = ["modulair", "magneetdoos", "o3a", "d3", "d7", "veelhoek", "o2", "o1", "o4", "d6", "d4", "d2", "o3", "o5", "bakkentoren", "kraagdoos", "chitsu"];
export const herzien = (r: { template: string }): boolean => HERZIEN.includes(r.template);
