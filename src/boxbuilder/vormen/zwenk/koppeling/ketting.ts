// H27, 27.35 KL3, AK1–AK5 (27.31: armen en draaipunten, beweging): de koppeling zwenk met een armstel ketting: de 4 armen
// van één romp (2 op de voorwand, 2 op de achterwand van haar ouder), hun blokken en hun scharnieren. Geldt voor elke
// laag: de ouder is de doos of een bak. Zuivere functies, geen DOM.
import { GROEP_ARM } from "..";
import { blokTussen, draaiMat, transformeer, type Blok3D, type Scharnier, type Vec3 } from "../../../kern/ruimte";
import { ARM_CODE, ARMEN, type ArmNaam, type ArmstelMaten } from "../armstel";
import type { Armstel } from "../opbouw";
import type { RompMaat } from "../zones";

/** ZN2: één arm in het plan: zijn scharnier, zijn blokken (de lagen) en zijn twee draaipunten in de dichte stand. */
export interface ZwenkArm {
  naam: ArmNaam;
  scharnier: string;
  blokken: string[];
  /** Het draaipunt in de wand van de ouder en dat in de wand van de bak (dicht), in de assen van het geheel. */
  inDoos: Vec3;
  inBak: Vec3;
}

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

export interface KettingInvoer {
  /** De naam van de romp en het voorvoegsel van haar ids. */
  romp: string;
  voor: string;
  maat: RompMaat;
  /** De maten van het armstel (`armstelMaten`) en haar velden. */
  a: ArmstelMaten;
  keuze: Pick<Required<Armstel>, "lagen" | "breedte">;
  t: number;
  p: number;
  /** RP3 (a): de fase waarin dit armstel opent. */
  fase: number;
  /** AK3, BN2: het scharnier van de ouder als die zelf beweegt (een bak op een bak). */
  ouderScharnier?: string;
  /** AK4: zoveel liggen de armen verder naar buiten dan het vlak van de wand (0 = op de wand). */
  buiten?: number;
}

export interface KettingUit {
  armen: ZwenkArm[];
  blokken: Blok3D[];
  scharnieren: Scharnier[];
  /** ZN4: het scharnier van de bak: het kind van de eerste arm met de tegengestelde hoek (`recht`). */
  bak: Omit<Scharnier, "id" | "blokken">;
}

/** KL3, AK1 (ZN2, ZN4): de armen van één romp aan een armstel ketting. */
export function bouwKetting(inv: KettingInvoer): KettingUit {
  const { maat, a, keuze, t, p } = inv;
  // links ligt de kopwand van de ouder op −x en zwenkt de bak naar −x; rechts gespiegeld
  const s = maat.kant!;
  const eind = maat.eind!;
  // ZN1: de bak ligt met haar bodem op de beklede rand van de ouder; ZN2: de draaipunten 20 eronder en 20 erboven
  const yRand = maat.y;
  const yDoos = yRand - a.hoogte / 2;
  const yBak = yRand + a.hoogte / 2;
  // (KL3: de armen liggen op de wand van de romp zelf; zonder kap is die gelijk met de wand van de ouder, ZO5, ZO8)
  const Wk = maat.bak.karton.breedte;
  // ZN4: de arm draait om de as door de wand (z); links tegen de klok in van voren gezien (+z), rechts met de klok mee
  const as: Vec3 = [0, 0, -s];
  const xDoos = (j: 0 | 1) => eind - s * a.inDoos[j];
  // (niet afgerond: de bak komt open precies op dezelfde hoogte uit)
  const xBak = (j: 0 | 1) => eind - s * a.inBak[j];
  const armen: ZwenkArm[] = [];
  const blokkenUit: Blok3D[] = [];
  const scharnieren: Scharnier[] = [];
  const bakScharnier = inv.romp;
  for (const naam of ARMEN) {
    const j = naam.endsWith("1") ? 0 : 1;
    const voor = naam.startsWith("voor") ? 1 : -1;
    // ZN2, ZN3: de arm ligt buiten op de beklede wand: het papier van de wand (p), het papier van de arm (p), dan de lagen
    const z0 = Wk / 2 + 2 * p + (inv.buiten ?? 0);
    const inDoos: Vec3 = [xDoos(j), yDoos, r6(voor * (z0 + (keuze.lagen * t) / 2))];
    const inBak: Vec3 = [xBak(j), yBak, inDoos[2]];
    // ZN2: de plaat (de armlengte + 15) × 15 met rechte einden, 7,5 voorbij elk draaipunt; eerst plat naar het midden
    // van de ouder (de hoek 0), dan om het draaipunt in de ouder naar de beginhoek
    const naarMidden = -s;
    const stand = draaiMat([inDoos[0], inDoos[1], 0], as, a.beginhoek);
    const blokken: string[] = [];
    for (let laag = 0; laag < keuze.lagen; laag++) {
      const id = `${inv.voor}${ARM_CODE}.${naam}.${laag + 1}`;
      const van: Vec3 = [inDoos[0] - (naarMidden * keuze.breedte) / 2, yDoos - keuze.breedte / 2, voor * (z0 + laag * t)];
      const tot: Vec3 = [inDoos[0] + naarMidden * (a.arm + keuze.breedte / 2), yDoos + keuze.breedte / 2, voor * (z0 + (laag + 1) * t)];
      blokkenUit.push(transformeer(blokTussen(id, ARM_CODE, GROEP_ARM, van, tot), stand));
      blokken.push(id);
    }
    const eerste = naam === ARMEN[0];
    const scharnier = `${inv.romp}.arm.${naam}`;
    // ZN4, RP3 (c): de eerste arm is het vrije scharnier (om zijn draaipunt in de ouder); elke andere arm hangt aan de
    // bak (om zijn draaipunt in de bak) met `recht`: min de hoek van de bak = de hoek van de eerste arm
    scharnieren.push(
      eerste
        ? { id: scharnier, blokken, punt: inDoos, as, hoek: a.draai, ...(inv.ouderScharnier !== undefined ? { ouder: inv.ouderScharnier } : {}), volgorde: 1, fase: inv.fase }
        : { id: scharnier, blokken, punt: inBak, as, hoek: a.draai, ouder: bakScharnier, volgorde: 1, fase: inv.fase, recht: true },
    );
    armen.push({ naam, scharnier, blokken, inDoos, inBak });
  }
  return { armen, blokken: blokkenUit, scharnieren, bak: { punt: armen[0]!.inBak, as, hoek: -a.draai, ouder: `${inv.romp}.arm.${ARMEN[0]}`, volgorde: 1, fase: inv.fase, recht: true } };
}
