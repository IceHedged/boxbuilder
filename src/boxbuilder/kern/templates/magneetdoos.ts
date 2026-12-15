// H28, MG14–MG16 (vanaf 0.8.5; bouwplan 0.8.5, MM9): template Magneetdoos = de bak van O2 (H11.1, met vakken) in
// een kast K1 – K2 – K3 – K4 met een scharnierende voorklep K4 (H11.3). De magneten houden K4 tegen de voorwand
// (MG1–MG13, bouwsteen magneet). H28.12 en H28.13 (bouwplan 0.9, ronde 0.9.0): de sluiting kan ook pen en lus zijn
// (PN1–PN3, H13) of een paar stroken magneetfolie (MF1–MF3).
import { bouwBak } from "../bouwstenen/bak";
import { bouwKast } from "../bouwstenen/kast";
import { bouwMagneet, folieDikte, type WandOpening } from "../bouwstenen/magneet";
import { bouwSluiting, GRENS, LIJMVLAK, lus } from "../bouwstenen/sluiting";
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import { standaardInstellingen, waarde, type Ontwerp } from "../ontwerp";
import { blokTussen, verschuif } from "../ruimte";
import { rondKarton } from "../afronden";
import { afgeleidOf, bakBlokken, bouwSegment, dikten, metCode, schotBlokken } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { groep, type Bouwplan, type OnderdeelDef } from "../bouwplan";
import { bakBinnen, bakBuiten, binnen, kastVlakken, schotVlak } from "../bekleding/vlakken";

const GRAAD = Math.PI / 180;

/** H28.12, PN1: van het midden van de lus tot de klepkant (de vrije rand van K4), zoals O4. */
export const PEN_AFSTAND = 12;
/**
 * H28.12, PN1 (V251): met pen en lus blijft de voorwand onder K4 zo ver vrij: 10 (de onderste snede tot de onderkant van
 * de wand of tot de opening, SG5) + 5 (de helft van de afstand van de sneden, S5) + 12 (PEN_AFSTAND) = 27.
 */
export const PEN_ONDER = GRENS.lusjeRand + lus().afstandSneden / 2 + PEN_AFSTAND;
/** H28.12, PN1a: K4 is ten minste 30 hoog: het lijmvlak van het lipje (25, S4) + 5. */
export const PEN_K4_MIN = LIJMVLAK + 5;

/** H28.12, PN2 (V273): de berekende K4 is nooit lager dan 10 (GRENS.lusjeRand); onder de 30 van PN1a volgt de melding. */
export const PEN_K4_LAAGST = GRENS.lusjeRand;

/** H1.1: K4 past óm de voorwand: naar boven op 0,5 (zoals de kast haar platen afrondt). */
const plaatMaat = (maat: number) => rondKarton(maat, "om");

/**
 * MG17, MG20 (bouwplan 0.8.7): de Magneetdoos, met de openingen in de voorwand van de modulaire doos (de basis magneet):
 * de magneten liggen erboven (MG12). De template zelf heeft geen openingen.
 */
export function berekenMagneetdoos(o: Ontwerp, openingen: readonly WandOpening[] = []): TemplateResultaat {
  const { t, p } = dikten(o);
  const l = o.instellingen.l ?? standaardInstellingen.l;
  const Li = waarde(o, "Li");
  const Wi = waarde(o, "Wi");
  const Hi = waarde(o, "Hi");
  // H28, MG15: uk = 1,5t en g = t + 1 (H11.3), afgeleid en vrij te geven
  const uk = afgeleidOf(o, "uk", 1.5 * t);
  const g = afgeleidOf(o, "g", t + 1);
  const bak = bouwBak(Li, Wi, Hi, t, p);
  // H28, MG1 (V12): de Magneetdoos heeft "Magneet" (standaard) of "Geen"; H28.12, PN1 (0.9.0): ook "Pen en lus"
  const soort = o.sluiting?.soort ?? "magneet";
  // H28.12, PN1 (V251): met pen en lus ligt de lus op de voorwand ónder de vrije rand van K4 (S2): K4 is lager.
  // K4 = Ho − 0,5 − 27 − (de bovenkant van de hoogste opening in de voorwand, zoals MG20), naar boven op 0,5.
  const hoogsteOpening = openingen.length ? Math.max(...openingen.map((x) => x.y1)) : 0;
  // V273: een opening over (bijna) de hele hoogte (een deurtje) laat geen K4 over: K4 is dan PEN_K4_LAAGST, met de melding
  const k4Pen = Math.max(bak.bekleed.hoogte - 0.5 - PEN_ONDER - hoogsteOpening, PEN_K4_LAAGST);
  // H28.13, MF1a (V255): de folie ligt óp de voorwand en óp K4: de kast is 2 × de dikte van de folie dieper
  const f = folieDikte(o.sluiting);
  // H28, MG14 (V8): de kast gaat uit van de beklede buitenmaat van de bak (D1). K1 = K3 = (Lo + 2uk) × (Wo + 2t): de
  // diepte zoals O4, zonder uk aan de voorkant, zodat K4 tegen de voorwand hangt. K2 = Ho; K4 = Ho − 0,5 (MG15: de
  // hoogte van K4 is afgeleid en vrij te geven). K3–K4 is een scharnier (spleet g), geen vaste hoek.
  const diepte = bak.bekleed.breedte + 2 * t + 2 * f;
  const kast = bouwKast({ L: bak.bekleed.lengte, uk, diepte, rug: bak.bekleed.hoogte, t, g, K4: afgeleidOf(o, "K4", soort === "pen" ? k4Pen : bak.bekleed.hoogte - 0.5) });
  const K4 = kast.K4!;
  const { segment, schotten, meldingen } = bouwSegment(o, "bak", MAGNEETDOOS.segmenten.bak!, bak.netto, Hi, t + t + p);
  // H11.2: schot raakt het deksel als hs groter is dan de ruimte onder K3
  if (segment.hs > Hi - p) meldingen.push({ code: "schot-raakt-deksel", waarden: { hs: segment.hs, max: Hi - p } });
  // H28, MG14: K4 hangt onder de voorrand van K3 en stopt boven K1: hoger dan de rug past hij niet
  if (K4.breedte > kast.K2.breedte) meldingen.push({ code: "voorklep-te-hoog", waarden: { K4: K4.breedte, max: kast.K2.breedte } });

  // 3D (zoals O2): de bak op K1, tegen de rug (alleen het papier van de bak ertussen). K4 hangt onder de voorrand van
  // K3, tegen de voorwand, en stopt 0,5 boven K1 (MG14).
  const K = kast.K1;
  const zAchter = -bak.bekleed.breedte / 2 - t;
  const zVoor = zAchter + K.breedte;
  const xHalf = K.lengte / 2;
  const hoog = t + kast.K2.breedte;
  const blokken = [
    blokTussen("K1", "K1", "kast", [-xHalf, 0, zAchter], [xHalf, t, zVoor]),
    blokTussen("K2", "K2", "kast", [-xHalf, t, zAchter], [xHalf, hoog, zAchter + t]),
    blokTussen("K3", "K3", "deksel", [-xHalf, hoog, zAchter], [xHalf, hoog + t, zVoor]),
    blokTussen("K4", "K4", "deksel", [-xHalf, hoog - K4.breedte, zVoor - t], [xHalf, hoog, zVoor]),
    ...verschuif(bakBlokken(bak, t, 0, 0, "bak", "bak"), [0, t, 0]),
    ...schotBlokken(segment, t, "bak"),
  ];

  // H28.12, PN1, PN2 (0.9.0): pen en lus volgens H13: de pen aan een lipje op de binnenkant van K4, de lus door twee
  // sneden in de voorwand. De voorwand is de bron van S3 (V252, zoals MG2). SP1: 0 sluitingen = geen pen en geen lus.
  const sluiting = soort === "pen" ? bouwSluiting({ penAan: "K4", lusOp: "B2", rand: bak.B.lengte, afstand: PEN_AFSTAND, ...(o.sluiting ? { ontwerp: o.sluiting } : {}) }) : undefined;
  if (soort === "pen") {
    // PN1a, PN2: K4 is ten minste 30 hoog (het lijmvlak) en laat 27 vrij boven de onderkant van de wand of de opening
    const max = plaatMaat(k4Pen);
    if (K4.breedte < PEN_K4_MIN - 1e-9 || K4.breedte > max + 1e-9)
      meldingen.push({ code: "pen-lus-plaats", waarden: { K4: K4.breedte, max, minimum: PEN_K4_MIN, ...(hoogsteOpening > 0 ? { opening: hoogsteOpening } : {}) } });
  }
  const magneet =
    soort === "magneet"
      ? bouwMagneet({
          ...(o.sluiting ? { sluiting: o.sluiting } : {}),
          // MG2, MG12: de voorwand B2 (buitenmaat, van voren gezien) is de bron; de voorklep is K4
          wand: { id: "B2", lengte: bak.B.lengte, hoogte: bak.B.breedte },
          klep: { id: "K4", lengte: K4.lengte, hoogte: K4.breedte },
          // MG13: de vrije rand van K4 boven de onderkant van de voorwand
          vrij: kast.K2.breedte - K4.breedte,
          t,
          p,
          l,
          // MG7: de speling = de afronding van de diepte van de kast
          speling: K.breedte - diepte,
          ...(openingen.length ? { openingen } : {}),
        })
      : undefined;
  if (magneet) meldingen.push(...magneet.meldingen);

  return {
    template: "magneetdoos",
    karton: [
      metCode("A", bak.A),
      // H28, MG5 (MM5): de voorwand en de voorklep dragen hun inkepingen; de maten en aantallen blijven gelijk
      { ...metCode("B", bak.B), ...(magneet ? { inkepingen: magneet.inkepingen.wand } : {}) },
      metCode("C", bak.C),
      kast.K1,
      kast.K2,
      kast.K3,
      { ...K4, ...(magneet ? { inkepingen: magneet.inkepingen.klep } : {}) },
      ...schotten.lang,
      ...schotten.kort,
    ],
    blokken,
    // H15.2: bak.buiten (onderkant op K1 verborgen), bak.binnen, schotten, kast.buiten, kast.binnen
    bekleding: [
      bakBuiten(bak, { zonderBodem: true }),
      bakBinnen(Li, Wi, Hi, binnen("A", "B1", "B2", "C1", "C2")),
      ...schotVlak(schotten, blokken, t + 2 * p),
      ...kastVlakken(kast, ["K1", "K2", "K3", "K4"], { binnen: true }),
    ],
    buitenmaat: kast.dicht,
    afgeleid: { hs: segment.hs, uk, g, K4: K4.breedte },
    segmenten: { bak: segment },
    meldingen,
    linnen: [{ code: "linnen", ...kast.linnen, aantal: 1 }],
    // H28, MG16: de voorklep K4 draait om de voorrand van K3 naar buiten en opent eerst (90°); daarna draait het deksel
    // K3 met K4 om de rug (105°, zoals O2). `volgorde` telt het sluiten (hoofdstuk 9): K3 sluit eerst (1), dan K4 (2);
    // openen gaat andersom, dus K4 opent als eerste. K4 draait om de buitenhoek van K3 en K4, in het midden van de
    // spleet van het linnen: 90° open ligt K4 in het vlak van K3, met de spleet g ertussen (zoals plat op het linnen).
    scharnieren: [
      { id: "K3", blokken: ["K3", "K4"], punt: [0, hoog, zAchter], as: [1, 0, 0], hoek: -105 * GRAAD, volgorde: 1 },
      { id: "K4", blokken: ["K4"], punt: [0, hoog + t + (g - t) / 2, zVoor + (g - t) / 2], as: [1, 0, 0], hoek: -90 * GRAAD, ouder: "K3", volgorde: 2 },
    ],
    // H17.6, KB (MG16): botsingscontrole
    botsing: true,
    ...(magneet ? { magneet: magneet.magneet, hulpmiddelen: magneet.hulpmiddelen } : {}),
    // H28.12, PN2 (V252): de voorwand is de bron: de plaatsen tellen vanaf haar linkerrand
    ...(sluiting ? { sluiting: { ...sluiting, bron: "lus" as const } } : {}),
  };
}

export const MAGNEETDOOS: TemplateInfo = {
  id: "magneetdoos",
  // H28, MG14 (V8): standaard 200 × 110 × 70
  invoer: { Li: 200, Wi: 110, Hi: 70 },
  // H28, MG15: uk, g en de hoogte van K4 zijn afgeleid en vrij te geven; vakken zoals O2 (H12)
  afgeleid: ["hs", "uk", "g", "K4"],
  segmenten: { bak: gelijkeIndeling("lengte", [1]) },
  presets: [],
  bereken: (o) => berekenMagneetdoos(o),
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen, zoals O2: de bak en de kast (met K4). */
function bouwplan(r: TemplateResultaat): Bouwplan {
  return {
    delen: [{ id: "bak", soort: "bak", bij: groep("bak") }, { id: "kast", soort: "kast", bij: groep("kast", "deksel") }].filter((d): d is OnderdeelDef => r.blokken.some(d.bij)),
    samen: [{ id: "bakOpKast", delen: ["kast", "bak"], verbinding: "lijm", plaat: "K1" }],
  };
}
