// H27, 27.35 KL3, AT1–AT7 (0.9.12, fase E): de koppeling zwenk met een armstel trap: 2 tot en met 4 gelijke bakjes boven
// elkaar op de rand van één ouder, aan twee strips per zijde. Elk bakje heeft zijn draaipunt op een andere plaats langs
// de wand: dicht staan de bakjes recht boven elkaar en ligt de strip schuin (α); open staat de strip op β tegen een
// stopnok. Zuivere functies, zonder het ontwerp (AK2), geen DOM. Alle maten in mm, de hoeken in radialen.
//
// De trap opent naar links (−x; voorlopig). Maten langs de wand tellen vanaf de beklede kopwand links van de ouder.
import { GROEP_ARM } from "..";
import { rondKarton } from "../../../kern/afronden";
import { ZWENK } from "../../../kern/modulair/boom";
import { blokTussen, draaiMat, EENHEID, transformeer, type Blok3D, type Scharnier, type Vec3 } from "../../../kern/ruimte";
import { ARMEN, armstelMaten, type ArmNaam, type ArmstelInvoer, type ArmstelMaten } from "../armstel";

/** AT2–AT5, AT8 (FA20: de waarden zijn de standaard; er is geen proef in karton gedaan): α dicht; het draaipunt 15 boven de onderkant van een bakje (een laag bakje: lager, tot 12); het aantal bakjes; de stopnok; het kader van de open hoek. */
export const TRAP = { alfa: 30, boven: 15, min: 2, max: 4, nok: { lagen: 3, maat: 15, min: 5, spel: 1.5, vlak: 100 }, hoek: { min: 90, max: 120 } } as const;

const rad = (graden: number) => (graden * Math.PI) / 180;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** AT1–AT7: de invoer van één armstel trap: geen ontwerp. De velden van de strip zijn die van een arm (`ArmstelInvoer`). */
export interface TrapInvoer extends Omit<ArmstelInvoer, "lengte"> {
  /** De beklede lengte van de ouder en van een bakje (een korter bakje staat in het midden van de ouder). */
  ouder: number;
  lengte: number;
  /** De beklede hoogte van een bakje en het aantal bakjes. */
  h: number;
  n: number;
  /** AT4: de open hoek in graden. */
  openHoek: number;
  /** FA24: false: geen stopnok; ontbreekt: aan. */
  nok?: boolean;
}

export interface TrapMaten {
  n: number;
  h: number;
  /** AT2, AT4: de hoek van de strip dicht en open. */
  alfa: number;
  beta: number;
  /** AT2: de afstand tussen twee draaipunten op de strip, en hoe ver zij per bakje langs de wand verspringen. */
  d: number;
  sprong: number;
  /** AT3: het eerste draaipunt ligt zoveel onder de beklede rand van de ouder (h − 15; een laag bakje: 12). */
  diep: number;
  /** AT5: de afstand tussen de twee strips van een zijde, langs de wand. */
  e: number;
  /** AT4, AT5: de eerste draaipunten van de twee strips, vanaf de kopwand van de ouder. */
  inOuder: [number, number];
  /** Open gaat bakje i (i = 1 … n) i × `opzij` naar links en i × `omhoog` naar boven. */
  opzij: number;
  omhoog: number;
  /** AT6: de strip: (n × d + de breedte) × de breedte, in lagen. */
  strip: { lengte: number; breedte: number; lagen: number; dikte: number };
  /** AT4: de stopnok: `afstand` van het eerste draaipunt tot haar beklede zijkant; haar karton (breedte langs de wand × hoogte) en lagen. FA24: geen nok: alles 0. */
  nok: { afstand: number; breedte: number; hoogte: number; lagen: number };
  /** AT4: past er een stopnok die de hoek van de strip vrij laat? FA24: zonder nok telt alleen de open hoek. */
  nokPast: boolean;
  /** AT7, ZN2: het laatste draaipunt blijft 12 van het eind van het bakje (een brede strip onder een kap: meer), en het eerste 12 van haar begin (een korter bakje staat in het midden van de ouder). */
  past: boolean;
  /** AT7: de kleinste beklede lengte van de ouder (met een even veel korter bakje), en van een bakje op deze ouder. */
  kleinsteOuder: number;
  kleinsteBakje: number;
  /** ZN3, BO5: de splitpen; het aantal: n + 1 per strip, 4 strips. */
  splitpen: ArmstelMaten["splitpen"];
  /** ZN3, AT4: wat de strips met hun koppen, of de stopnok, per kant aan de breedte toevoegen. */
  perKant: number;
}

/** AT1–AT7, BO2: de maten van één armstel trap. */
export function trapMaten(inv: TrapInvoer): TrapMaten {
  const { h, n, t, p, breedte } = inv;
  const alfa = rad(TRAP.alfa);
  const beta = rad(inv.openHoek);
  // AT2: dicht is de beklede hoogte van een bakje d × sin(α): de bakjes staan op elkaar
  const d = r6(h / Math.sin(alfa));
  const sprong = d * Math.cos(alfa);
  // AT3, FA4: AT2 gaat voor: ook van de ouder naar het eerste bakje is de afstand d, dus h − 15 onder de rand
  // (FA28, voorlopig: in een bakje lager dan 27 is er geen 15 onder en 12 boven het draaipunt (ZN2): dan zakt het, tot 12 boven de onderkant)
  const diep = r6(h - Math.max(ZWENK.rand, Math.min(TRAP.boven, h - ZWENK.rand)));
  // AT5 (zoals de ketting): e × sin(α) ≥ de breedte + 1, naar boven op 0,5
  const e = rondKarton(r6((breedte + ZWENK.armSpel) / Math.sin(alfa)), "om");
  // AT4: op β raakt de beklede zijkant van de strip de bovenhoek van de nok, op de hoogte van de rand
  const half = breedte / 2 + p;
  const afstand = ((diep - half * Math.cos(beta)) / Math.sin(beta)) * -Math.cos(beta) + half * Math.sin(beta);
  // AT4: bij het draaien gaat de hoek van de strip over een boog (√2 × de halve breedte + het papier). Komt die voorbij de
  // zijkant van de nok, dan begint de nok erboven: een lagere nok (FA14; het proefstuk: 10,5 in plaats van 15)
  const straal = Math.SQRT2 * (breedte / 2) + p;
  // De strip draait alleen van α naar β: haar hoek begint dicht al laag. Bij een brede strip komt zij aan de nok niet hoger dan haar zijkant
  // dicht (op α), dus telt de laagste van de twee
  const boog = Math.min(straal > afstand ? Math.sqrt(straal * straal - afstand * afstand) : -Infinity, half / Math.cos(alfa) - afstand * Math.tan(alfa));
  // AT4, FA14: dicht en bij het draaien blijft ten minste 1,5 vrij tussen de strip en de nok: een nok of een gat dat iets scheef zit, houdt
  // de bakjes dan niet omhoog. De bovenhoek van de nok blijft op zijn plaats: de open hoek verandert niet
  const hoogte = Math.min(TRAP.nok.maat, rondKarton(r6(diep - boog - 2 * p - TRAP.nok.spel), "in"));
  // FA24: zonder stopnok is er geen plaat, en zit het eerste draaipunt op 12 van de kopwand (zoals een arm, ZN2)
  const metNok = inv.nok !== false;
  // AT4, FA28 (voorlopig): een lage nok is breder: zij houdt ten minste 100 mm² om te lijmen en om op te staan
  const breed = hoogte >= TRAP.nok.min ? Math.max(TRAP.nok.maat, rondKarton(r6(TRAP.nok.vlak / hoogte), "om")) : TRAP.nok.maat;
  const nok = metNok ? { afstand, breedte: breed, hoogte, lagen: TRAP.nok.lagen } : { afstand: 0, breedte: 0, hoogte: 0, lagen: 0 };
  // AT4, ZN2: het eerste draaipunt zo ver van de kopwand dat de beklede nok op de wand past, en ten minste 12
  // (ZO8: onder een kap liggen de strips en de nok binnen: dan telt de beklede kopwand van de ouder erbij)
  const kopwand = inv.spleet !== undefined ? t + 2 * p : 0;
  // (FA24, FA25, AK7: zonder nok staat binnen in de doos de kopwand zelf naast de strip: 1 vrij van haar zijkant op β en van haar hoek bij het draaien)
  const naast = metNok ? afstand + nok.breedte + 2 * p : inv.spleet !== undefined ? Math.max(afstand, straal) + ZWENK.armSpel : 0;
  const eerste = rondKarton(r6(Math.max(ZWENK.rand, naast) + kopwand), "om");
  const inOuder: [number, number] = [eerste, eerste + e];
  // (FA25, AK7: onder een kap staat daar haar kopwand: dicht steekt de hoek van een brede strip (vanaf 18) niet voorbij het eind van het bakje)
  const eindrand = inv.spleet !== undefined ? Math.max(ZWENK.rand, half * (Math.cos(alfa) + Math.sin(alfa))) : ZWENK.rand;
  const nodig = inOuder[1] + n * sprong + eindrand;
  // ZN2: links geldt dezelfde rand: zo ver mag het begin van een bakje ten hoogste van de kopwand van de ouder liggen
  const begin = inOuder[0] + sprong - ZWENK.rand;
  // (de maten van de splitpen zijn die van een arm met deze lagen: zij hangen niet van de lengte af)
  const { splitpen, perKant } = armstelMaten({ ...inv, lengte: inv.ouder });
  const dikte = inv.lagen * t;
  return {
    n,
    h,
    alfa,
    beta,
    d,
    sprong,
    diep,
    e,
    inOuder,
    opzij: d * (Math.cos(alfa) - Math.cos(beta)),
    omhoog: d * (Math.sin(beta) - Math.sin(alfa)),
    strip: { lengte: r6(n * d + breedte), breedte, lagen: inv.lagen, dikte },
    nok,
    nokPast: inv.openHoek >= TRAP.hoek.min && inv.openHoek <= TRAP.hoek.max && (!metNok || hoogte >= TRAP.nok.min),
    past: nodig <= (inv.ouder + inv.lengte) / 2 + 1e-9 && (inv.ouder - inv.lengte) / 2 <= begin + 1e-9,
    kleinsteOuder: nodig + (inv.ouder - inv.lengte) / 2,
    kleinsteBakje: Math.max(2 * nodig - inv.ouder, inv.ouder - 2 * begin),
    splitpen: { ...splitpen, aantal: ARMEN.length * (n + 1) },
    perKant: metNok && inv.spleet === undefined ? Math.max(perKant, nok.lagen * t + 2 * p) : perKant,
  };
}

/** AT5, AT6: één strip in het plan: haar scharnier, haar lagen en haar draaipunten dicht: in de ouder, dan in bakje 1 tot en met n. */
export interface TrapStrip {
  naam: ArmNaam;
  scharnier: string;
  blokken: string[];
  punten: Vec3[];
}

/** AT4: één stopnok in het plan: de wand van de ouder en haar lagen. */
export interface TrapNok {
  wand: "voor" | "achter";
  blokken: string[];
}

export interface TrapBouw {
  /** De naam van het armstel en de codes van de strip en de nok. */
  armstel: string;
  code: string;
  nokCode: string;
  /** De namen van de bakjes, van onder naar boven. */
  rompen: string[];
  m: TrapMaten;
  /** De beklede kopwand links van de ouder (x), haar beklede rand (y) en de breedte van het karton waar de strips op liggen. */
  x0: number;
  yRand: number;
  Wk: number;
  /** ZO8 (onder een kap): de strips en de nok liggen binnen de wand van de ouder; dit is haar halve binnenbreedte (`Wk` is dan de breedte van een bakje). */
  binnen?: number;
  t: number;
  p: number;
  fase: number;
}

export interface TrapUit {
  strips: TrapStrip[];
  nokken: TrapNok[];
  blokken: Blok3D[];
  scharnieren: Scharnier[];
  /** Per bakje haar scharnier: het kind van de eerste strip met de tegengestelde hoek (`recht`): zij blijft recht. */
  bakjes: Omit<Scharnier, "id" | "blokken">[];
}

/** KL3, AT4–AT6: de strips en de stopnokken van één trap, met de beweging (RP3 c): één strip is het vrije scharnier. */
export function bouwTrap(inv: TrapBouw): TrapUit {
  const { m, t, p, yRand, fase } = inv;
  const z0 = inv.Wk / 2 + 2 * p;
  // van voren gezien (+z) draait de strip tegen de klok in: van α (naar rechts) naar β (voorbij de loodlijn, naar links)
  const as: Vec3 = [0, 0, 1];
  const hoek = m.beta - m.alfa;
  const eerste = inv.rompen[0]!;
  const vrij = `${eerste}.arm.${ARMEN[0]}`;
  const uit: TrapUit = { strips: [], nokken: [], blokken: [], scharnieren: [], bakjes: [] };
  for (const naam of ARMEN) {
    const kant = naam.startsWith("voor") ? 1 : -1;
    const x = inv.x0 + m.inOuder[naam.endsWith("1") ? 0 : 1];
    const y = yRand - m.diep;
    const z = r6(kant * (z0 + m.strip.dikte / 2));
    // AT2: dicht ligt elk volgend draaipunt d × cos(α) verder en h hoger
    const punten = Array.from({ length: m.n + 1 }, (_, i): Vec3 => [x + i * m.sprong, y + i * m.h, z]);
    const stand = draaiMat([x, y, 0], as, m.alfa);
    const half = m.strip.breedte / 2;
    const blokken = Array.from({ length: m.strip.lagen }, (_, laag) => {
      const id = `arm.${inv.armstel}.${naam}.${laag + 1}`;
      uit.blokken.push(transformeer(blokTussen(id, inv.code, GROEP_ARM, [x - half, y - half, kant * (z0 + laag * t)], [x - half + m.strip.lengte, y + half, kant * (z0 + (laag + 1) * t)]), stand));
      return id;
    });
    const scharnier = `${eerste}.arm.${naam}`;
    // zoals de ketting: de eerste strip draait vrij om haar punt in de ouder; de andere drie hangen aan het eerste bakje
    uit.scharnieren.push(naam === ARMEN[0] ? { id: scharnier, blokken, punt: punten[0]!, as, hoek, volgorde: 1, fase } : { id: scharnier, blokken, punt: punten[1]!, as, hoek, ouder: eerste, volgorde: 1, fase, recht: true });
    uit.strips.push({ naam, scharnier, blokken, punten });
    if (!naam.endsWith("1") || !m.nok.lagen) continue; // (FA24: geen stopnok)
    // AT4: de stopnok aan de kant waarheen de trap opent, haar beklede bovenkant gelijk met de beklede rand
    const rechts = x - m.nok.afstand - p;
    // (ZO8: onder een kap tegen de binnenkant van de wand, naar binnen toe)
    const zNok = (laag: number) => (inv.binnen !== undefined ? inv.binnen - 2 * p - laag * t : z0 + laag * t);
    uit.nokken.push({ wand: kant > 0 ? "voor" : "achter", blokken: Array.from({ length: m.nok.lagen }, (_, laag) => {
      const id = `arm.${inv.armstel}.nok.${kant > 0 ? "voor" : "achter"}.${laag + 1}`;
      const blok = blokTussen(id, inv.nokCode, GROEP_ARM, [rechts - m.nok.breedte, yRand - p - m.nok.hoogte, kant * zNok(laag)], [rechts, yRand - p, kant * zNok(laag + 1)]);
      // (de groep arm: op de werkbank ligt zij plat in haar eigen vorm, kern/onderdelen.ts; hier zonder draai)
      uit.blokken.push({ ...blok, vorm: { min: blok.min, max: blok.max, matrix: EENHEID } });
      return id;
    }) });
  }
  uit.bakjes = inv.rompen.map((_, i) => ({ punt: uit.strips[0]!.punten[i + 1]!, as, hoek: -hoek, ouder: vrij, volgorde: 1, fase, recht: true as const }));
  return uit;
}
