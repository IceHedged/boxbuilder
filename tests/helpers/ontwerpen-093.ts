// Bouwplan 0.9, ronde 0.9.2 (versie 0.9.3): de nieuwe ontwerpen van 27.25 (klepstop, valse bodem, schuifdeksel, valklep,
// deurtje in een schot, losse wand). Eén lijst voor de invarianten (MT54), de beeldcontrole (stap E) en de matrix (MT53).
import type { Modulair, Niveau, Ruimte } from "../../src/boxbuilder/kern/modulair/boom";
import { voorbeeld, type VoorbeeldNaam } from "../../src/boxbuilder/kern/modulair/voorbeelden";
import type { Ontwerp } from "../../src/boxbuilder/kern/ontwerp";
import { vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";

/** Een ontwerp met een veranderd niveau `i` in vak `sleutel` van de doos. */
export const metNiveau = (o: Ontwerp, sleutel: string, i: number, f: (n: Niveau) => Niveau): Ontwerp => {
  const m = o.modulair!;
  const vak = m.ruimte.inhoud[sleutel] ?? [{}];
  return { ...o, modulair: { ...m, ruimte: { ...m.ruimte, inhoud: { ...m.ruimte.inhoud, [sleutel]: vak.map((n, k) => (k === i ? f(n) : n)) } } } };
};
/** Een variant van een voorbeeld met een andere ruimte van de doos. */
export const metRuimte = (naam: VoorbeeldNaam, ruimte: Ruimte): Ontwerp => {
  const o = voorbeeld(naam, "nl") as Ontwerp & { modulair: Modulair };
  return { ...o, modulair: { ...o.modulair, ruimte } };
};
export const vastgezet = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
export const tweeVakken = (aandelen: number[]): Ruimte["vakindeling"] => ({ richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: aandelen.map((aandeel) => ({ aandeel })) }] });
export const tweeRijen = (richting: "lengte" | "breedte" = "lengte"): Ruimte["vakindeling"] => ({ richting, methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] });

/** INV1–INV7 (KB, MT54): de nieuwe ontwerpen houden de invarianten (open en dicht, de banen van de bewegingen). */
export const nieuweOntwerpen = (): [string, Ontwerp][] => {
  const naai = voorbeeld("naaidoos", "nl") as Ontwerp & { modulair: Modulair };
  const luik = metNiveau(voorbeeld("luikjes", "nl"), "0.0", 0, (n) => ({ ...n, dek: { ...n.dek!, klepstop: {} } }));
  const bak: Niveau = { module: { soort: "bak", ruimte: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] }, inhoud: {} } } };
  // H16.2: zoals de Studio na elke wijziging: elk nieuw vlak krijgt de standaard papiersoort
  const lijst: [string, Ontwerp][] = [
    ["klepstop", luik],
    ["klepstop basis", { ...naai, modulair: { ...naai.modulair, klepstop: {} } }],
    ["vals", metRuimte("naaidoos", { ...naai.modulair.ruimte, inhoud: { ...naai.modulair.ruimte.inhoud, "0.1": [{ hoogte: vastgezet(15), dek: { soort: "vals" } }, {}] } })],
    ["schuif", metNiveau(voorbeeld("leeg", "nl"), "0.0", 0, (n) => ({ ...n, dek: { soort: "schuif" } }))],
    ["schuif in een vak", metRuimte("leeg", { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] }, inhoud: { "0.1": [{ dek: { soort: "schuif", kant: "rechts" } }] } })],
    ["valklep onder", metNiveau(voorbeeld("luikjes", "nl"), "0.2", 0, (n) => ({ ...n, deur: { ...n.deur!, scharnier: "onder" } }))],
    ["valklep boven", metNiveau(voorbeeld("luikjes", "nl"), "0.2", 0, (n) => ({ ...n, deur: { ...n.deur!, scharnier: "boven" } }))],
    ["vals met bak", metRuimte("naaidoos", { ...naai.modulair.ruimte, inhoud: { ...naai.modulair.ruimte.inhoud, "0.1": [{ hoogte: vastgezet(15), dek: { soort: "vals" } }, bak] } })],
    ["deurtje in een schot", metRuimte("leeg", { vakindeling: tweeVakken([2, 1]), inhoud: { "0.1": [{ dek: { soort: "vast" }, deur: { kant: "links", scharnier: "links", schot: true } }] } })],
    ["deurtje in een schot (rechts)", metRuimte("leeg", { vakindeling: tweeVakken([1, 2]), inhoud: { "0.0": [{ dek: { soort: "vast" }, deur: { kant: "rechts", scharnier: "rechts", schot: true } }] } })],
    ["deurtje in een doorlopend schot", metRuimte("leeg", { vakindeling: { richting: "breedte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 2, vakken: [{ aandeel: 1 }] }] }, inhoud: { "0.0": [{ dek: { soort: "vast" }, deur: { kant: "rechts", scharnier: "links", schot: true } }] } })],
    ["losse wand", metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: {}, losseWanden: [0] })],
    ["losse wand (breedte)", metRuimte("leeg", { vakindeling: tweeRijen("breedte"), inhoud: {}, losseWanden: [0] })],
    ["losse wand in een losse bak", metRuimte("leeg", { vakindeling: tweeRijen(), inhoud: { "0.0": [{ module: { soort: "bak", ruimte: { vakindeling: tweeRijen(), inhoud: {}, losseWanden: [0] } } }] }, losseWanden: [0] })],
  ];
  return lijst.map(([naam, o]) => [naam, vulBekleding(o)]);
};
