// H27, bouwplan 0.8.5 MU11 (AR9) en bouwplan 0.8.8 (SD1, SD24): het oordeel over de handleiding van één ontwerp, zoals
// de web worker van de Studio het rekent: `berekenTemplate` en dan `oordeel` (kern/instructie/proef.ts, G6: geen tweede
// weg naar een oordeel). De worker (handleiding.worker.ts) en de meetopdracht (`npm run meet`, scripts/meet-proef.ts)
// gebruiken deze functie; tests/h27-meet.test.ts controleert dat. De kern heeft geen DOM; de tekenlaag geeft alleen de
// zin als tekst, de volgorde van de vlakken, het aantal regels en de controle van de labels (BC39).
import { getal, vertaal, vul, type Sleutel, type Taal } from "../../../i18n";
import { oordeel, type Oordeel, type ProefDeel } from "../../kern/instructie/proef";
import { veelhoekenVan } from "../../kern/instructie/raster";
import type { Ontwerp } from "../../kern/ontwerp";
import { berekenTemplate } from "../../kern/templates";
import { bspStukken } from "../../teken/bsp";
import { breek, type HandleidingTeksten } from "../../teken/handleiding";
import { bc39 } from "../../teken/labelcontrole";
import { BLAD, zinTekst } from "../../teken/stapblad";

/** SD1: de delen van de rekentijd: het template en de delen van de proef. */
export type OordeelDeel = "template" | ProefDeel;

/** MU11: het oordeel van de worker over één ontwerp. `meet` (SD1) krijgt de tijd per deel; de uitkomst hangt er niet van af. */
export function werkerOordeel(ontwerp: Ontwerp, taal: Taal, meet?: (deel: OordeelDeel, ms: number) => void): Oordeel {
  const van = (x: Taal): HandleidingTeksten => ({ t: (sleutel, waarden) => vul(vertaal(x, sleutel as Sleutel), waarden ?? {}), g: (n) => getal(x, n) });
  const tk = van(taal);
  const t0 = meet ? performance.now() : 0;
  const r = berekenTemplate(ontwerp);
  meet?.("template", performance.now() - t0);
  return oordeel(ontwerp, r, {
    tekst: (t) => zinTekst(tk, t as Parameters<typeof zinTekst>[1]),
    // BC12, V870 (0.9.7, stap E): dezelfde uitkomst in elke taal
    ...(taal === "nl" ? {} : { tekstNl: (t: Parameters<typeof zinTekst>[1]) => zinTekst(van("nl"), t) }),
    volgorde: (b) => bspStukken(veelhoekenVan(b), b.camera),
    // BC22: het smalste kader van de pagina (3 kolommen met "Nodig") is 73 mm breed
    regels: (z) => breek(z, 73 - 1, BLAD.zin).length,
    // HS26, BC39 (bouwplan 0.8.8): de labels in de kaders van de pagina
    labels: (m) => bc39(m, tk),
    ...(meet ? { meet } : {}),
  });
}
