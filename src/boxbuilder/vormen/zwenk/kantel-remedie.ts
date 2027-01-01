// H27, 27.35 KA1, KA3, ET5 (0.9.12, fase E): welke remedie van KA1 het kantelen echt oplost: een langere doos (en vanaf welke
// lengte), of minder lagen zwenkbakken of bakjes (en hoeveel). De voetjes staan vast (10 van de hoek) en het grondvlak is dat
// van de eerste romp: "zet de voetjes verder naar buiten" kan hier niet helpen. Het ontwerp opnieuw bouwen kost te veel tijd:
// dit bestand schat het zwaartepunt uit de maten van de rompen (rompMaten) en de weg van de armen, en ijkt de schatting op het
// echte zwaartepunt van nu (controles.ts). Zuivere functies, geen DOM. Alle maten in mm.
import { P, standaardInstellingen, waarde, type Ontwerp } from "../../kern/ontwerp";
import { armstelMaten } from "./armstel";
import { metOpbouw, opbouwVan, zonderRomp } from "./opbouw";
import { TRAP } from "./koppeling/trap";
import { trapStellen } from "./trap-regels";
import { ARMSTEL, DOOS, rompMaten, type RompMaat } from "./zones";

/** Wat helpt: de kleinste lengte van de doos (op 10) en het grootste aantal lagen zwenkbakken (bij een trap: bakjes). Ontbreekt: dat lost het niet op. */
export interface Kantelremedie {
  lengte?: number;
  lagen?: number;
}

/** Een geval van KA3 dat kantelt (controles.ts, `Kantelgeval`), met hoe ver het zwaartepunt buiten de veilige rand ligt. */
interface Geval {
  geval: "leeg" | "vol" | "eenKant" | "trap";
  stand: "dicht" | "open";
  kant?: "links" | "rechts";
  buiten: number;
}

/** Een langere doos is alleen een remedie tot deze lengte (zoals bij AK3); `veilig`: zoveel ruimte houdt de schatting over. */
const LANGST = 600;
const STAP = 10;
const VEILIG = 0.5;

const metLengte = (o: Ontwerp, Li: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, Li: { waarde: Li, bron: "gebruiker", status: "vastgezet" } } });
const zijde = (r: RompMaat) => (r.kant === undefined ? undefined : r.kant < 0 ? "links" : "rechts");

/** AK2, AT2: de weg opzij van elke romp met alles open (of alleen één kant), met die van de rompen onder haar. */
function wegen(o: Ontwerp, rompen: readonly RompMaat[], kant?: "links" | "rechts"): Map<string, number> {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const trap = new Map(trapStellen(o).flatMap((s) => s.rompen.map((x, i): [string, number] => [x.naam, kant === undefined ? -(i + 1) * s.m.opzij : 0])));
  const uit = new Map<string, number>();
  // (de ouder staat vóór haar kinderen)
  for (const x of rompen) {
    // (de weg volgt alleen uit de lengte en de plaats van de bak, niet uit de velden van het armstel)
    const eigen = x.koppeling === "zwenk" && x.kant !== undefined && (kant === undefined || kant === zijde(x)) ? x.kant * armstelMaten({ lengte: x.bak.bekleed.lengte, t, p: P, lagen: ARMSTEL.lagen, breedte: ARMSTEL.breedte, splitpen: 3, ...(x.terug ? { terug: x.terug } : {}) }).opzij : 0;
    uit.set(x.naam, (trap.get(x.naam) ?? eigen) + (x.ouder !== undefined ? (uit.get(x.ouder) ?? 0) : 0));
  }
  return uit;
}

/** KA1–KA3: de schatting van hoe ver het zwaartepunt langs Li buiten de veilige rand ligt: elke romp een lege bak met haar lading. */
function schat(o: Ontwerp, g: Geval, keuze: { marge: number; karton: number; lading: number }): number {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const { rompen } = rompMaten(o);
  const eerste = rompen.find((x) => x.laag === 0) ?? rompen[0]!;
  const weg = g.stand === "open" ? wegen(o, rompen, g.kant) : new Map<string, number>();
  const trap = new Set(trapStellen(o).flatMap((s) => s.rompen.map((x) => x.naam)));
  const vol = (x: RompMaat) => g.geval === "vol" || (g.geval === "trap" && trap.has(x.naam)) || (g.geval === "eenKant" && x.naam !== eerste.naam && zijde(x) === g.kant);
  let massa = 0;
  let moment = 0;
  for (const x of rompen) {
    const karton = ((x.Li * x.Wi + 2 * (x.Li + x.Wi) * x.Hi) * t * keuze.karton) / 2 / 1e6;
    const m = karton + (vol(x) ? (x.Li * x.Wi * x.Hi * keuze.lading) / 1000 : 0);
    massa += m;
    moment += m * (x.x + (weg.get(x.naam) ?? 0) - eerste.x);
  }
  return Math.abs(moment / massa) - (eerste.bak.bekleed.lengte / 2 - keuze.marge);
}

/** KA1: het ontwerp zonder de bovenste laag zwenkbakken, of met één bakje minder in elke trap; met het aantal dat blijft. Minder kan niet: undefined. */
function minder(o: Ontwerp): { o: Ontwerp; lagen: number } | undefined {
  let ob = opbouwVan(o);
  const trappen = trapStellen(o);
  if (trappen.length) {
    const lagen = Math.max(...trappen.map((s) => s.rompen.length)) - 1;
    if (lagen < TRAP.min) return undefined;
    for (const s of trappen) for (const x of s.rompen.slice(lagen)) ob = zonderRomp(ob, x.naam, DOOS);
    return { o: metOpbouw(o, ob), lagen };
  }
  // (de ouder staat vóór haar kinderen: zo veel zwenkbakken hangen er tot en met deze romp boven elkaar)
  const diep = new Map<string, number>();
  for (const x of rompMaten(o).rompen) diep.set(x.naam, (diep.get(x.ouder ?? "") ?? 0) + (x.koppeling === "zwenk" ? 1 : 0));
  const lagen = Math.max(...diep.values()) - 1;
  if (lagen < 1) return undefined;
  for (const [n, d] of diep) if (d > lagen) ob = zonderRomp(ob, n, DOOS);
  return { o: metOpbouw(o, ob), lagen };
}

/** KA1, ET5: de remedies waarbij geen van deze gevallen (alle gevallen die nu kantelen) nog kantelt. */
export function kantelRemedie(o: Ontwerp, gevallen: readonly Geval[], keuze: { marge: number; karton: number; lading: number }): Kantelremedie {
  // de ijking: het echte zwaartepunt van nu min de schatting van nu (het karton van de schotten, de lades en de armen)
  const ijk = gevallen.map((g) => g.buiten - schat(o, g, keuze));
  const staat = (x: Ontwerp) => gevallen.every((g, i) => schat(x, g, keuze) + ijk[i]! <= -VEILIG);
  const uit: Kantelremedie = {};
  for (let Li = (Math.floor(waarde(o, "Li") / STAP) + 1) * STAP; Li <= LANGST && uit.lengte === undefined; Li += STAP) if (staat(metLengte(o, Li))) uit.lengte = Li;
  for (let x = minder(o); x && uit.lagen === undefined; x = minder(x.o)) if (staat(x.o)) uit.lagen = x.lagen;
  return uit;
}
