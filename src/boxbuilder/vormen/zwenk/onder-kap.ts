// H27, 27.35 FA25, ZO8, BN1 (0.9.12, fase F): een trap onder een kap: haar strips en haar stopnokken liggen binnen de wand van de
// doos. Wat in de doos in hun baan staat (een schot of een module), wordt geweigerd. Een romp in een vak van de doos bestaat niet
// (`opbouwPlaats`, zones.ts). Dit bestand hoort bij de laag van de regels. Zuivere functies, geen DOM. Alle maten in mm.
import { doosMaten, type RuimteMaten } from "../../kern/modulair/cellen";
import { alleRompen } from "../../kern/modulair/rompen";
import { P, standaardInstellingen, type Ontwerp } from "../../kern/ontwerp";
import { trapStellen } from "./trap-regels";
import { DOOS } from "./zones";

/** FA25: een fout in de doos onder een kap: het pad van de cel ("" bij een schot) en de waarden. */
export interface OnderKapFout {
  code: "kapStrips";
  pad: string;
  waarden: { x: number };
}

/** FA25: zoveel blijft er vrij tussen de strips en wat in de doos staat. */
const VRIJ = 1;

/**
 * FA25: de baan van de strips in de doos, aan de binnenkant van de voorwand en de achterwand, in de assen van haar netto ruimte: van de
 * linkerwand (daar zit de stopnok) tot `lengte`, zo `breed` vanaf elke lange wand en zo `diep` onder de rand. De lengte: dicht ligt de
 * strip schuin (α) en komt haar onderkant het verst bij de rand; de diepte: de hoek van de strip draait om het eerste draaipunt.
 * Geen trap met strips binnen de wand: undefined.
 */
export function baanInDoos(o: Ontwerp): { lengte: number; breed: number; diep: number } | undefined {
  const s = trapStellen(o).find((x) => x.spleet !== undefined && x.ouder.naam === DOOS);
  if (!s) return undefined;
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const { m, spleet, keuze } = s;
  const half = keuze.breedte / 2 + P;
  return {
    lengte: m.inOuder[1] + (m.diep + half / Math.cos(m.alfa)) / Math.tan(m.alfa) - (t + 2 * P) + VRIJ,
    // (de stopnok ligt tegen de wand; zij is dikker of dunner dan de ruimte met de strip)
    breed: Math.max(spleet! + m.strip.dikte + 2 * P, m.nok.lagen * t + 2 * P) + VRIJ,
    diep: m.diep + Math.SQRT2 * half + VRIJ,
  };
}

/**
 * FA25 (`kapStrips`): een schot dwars op de lange wand, of een module, in de baan van de strips. Een vak telt als het een lange wand raakt
 * en in de baan begint; zo ook in de eigen ruimte van een cel. Een cel telt als zij een module of een dek heeft (of een niveau draagt) en
 * hoger komt dan de onderkant van de baan: een module laag in de doos, onder een tussenbodem, mag. Een deurtje in de linkerwand blijft
 * vrij van de strips (KB5). `x`: zo ver van de linkerwand is het vrij.
 */
export function onderKapFouten(o: Ontwerp): OnderKapFout[] {
  const baan = baanInDoos(o);
  const ro = alleRompen(o).find((r) => r.romp === DOOS)?.ontwerp;
  if (!baan || !ro?.modulair) return [];
  const doos = doosMaten(ro);
  const waarden = { x: Math.ceil(baan.lengte) };
  const grens = doos.Hr - baan.diep;
  const uit: OnderKapFout[] = [];
  /** `bij`: de hoek en de vloer van deze ruimte in de netto ruimte van de doos. */
  const loop = (r: RuimteMaten, bij: { x: number; y: number; vloer: number }) => {
    if (bij.vloer + r.Hr <= grens) return;
    for (const v of r.vakken) {
      const [x, y] = [bij.x + v.x, bij.y + v.y];
      const langs = y < baan.breed || y + v.h > doos.netto.breedte - baan.breed;
      if (!langs || x >= baan.lengte) continue;
      // het schot aan het eind van dit vak (rechts ervan staat een ander vak)
      if (x + v.b < baan.lengte && v.x + v.b < r.netto.lengte - 1 && !uit.some((f) => f.pad === r.pad)) uit.push({ code: "kapStrips", pad: r.pad, waarden });
      v.niveaus.forEach((c, i) => {
        const boven = v.niveaus[i + 1];
        const top = bij.vloer + (boven?.vloer ?? r.Hr);
        if ((boven || c.bron.module || c.bron.dek) && top > grens) uit.push({ code: "kapStrips", pad: c.pad, waarden });
        else if (c.eigen) loop(c.eigen.ruimte, { x: bij.x + c.x, y: bij.y + c.y, vloer: bij.vloer + c.vloer });
      });
    }
  };
  loop(doos, { x: 0, y: 0, vloer: 0 });
  return uit;
}
