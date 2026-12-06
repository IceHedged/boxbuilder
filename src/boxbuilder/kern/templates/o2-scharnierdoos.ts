// H11.6: O2 scharnierdoos = bak (met vakken) op een kast zonder klep (H11.3).
import { bouwBak } from "../bouwstenen/bak";
import { bouwKast } from "../bouwstenen/kast";
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import { waarde, type Ontwerp } from "../ontwerp";
import { blokTussen, verschuif } from "../ruimte";
import { afgeleidOf, bakBlokken, bouwSegment, dikten, metCode, schotBlokken } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { groep, type Bouwplan, type OnderdeelDef } from "../bouwplan";
import { bakBinnen, bakBuiten, binnen, kastVlakken, schotVlak } from "../bekleding/vlakken";

const GRAAD = Math.PI / 180;

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const Li = waarde(o, "Li");
  const Wi = waarde(o, "Wi");
  const Hi = waarde(o, "Hi");
  // H11.3: uk = 1,5t, g = t + 1 (afgeleid, vast te zetten)
  const uk = afgeleidOf(o, "uk", 1.5 * t);
  const g = afgeleidOf(o, "g", t + 1);
  const bak = bouwBak(Li, Wi, Hi, t, p);
  // H11.3, D1: O2 gaat uit van de beklede buitenmaat van de bak
  const kast = bouwKast({ L: bak.bekleed.lengte, uk, diepte: bak.bekleed.breedte + t + uk, rug: bak.bekleed.hoogte, t, g });
  const { segment, schotten, meldingen } = bouwSegment(o, "bak", O2.segmenten.bak!, bak.netto, Hi, t + t + p);
  // H11.2: schot raakt het deksel als hs groter is dan de ruimte onder K3
  if (segment.hs > Hi - p) meldingen.push({ code: "schot-raakt-deksel", waarden: { hs: segment.hs, max: Hi - p } });

  // 3D: bak op K1; K1 en K3 steken t achter de inhoud uit (rug) en uk aan de voorkant en de zijkanten.
  const K = kast.K1;
  const zAchter = -bak.bekleed.breedte / 2 - t;
  const zVoor = zAchter + K.breedte;
  const xHalf = K.lengte / 2;
  const hoog = t + kast.K2.breedte;
  const blokken = [
    blokTussen("K1", "K1", "kast", [-xHalf, 0, zAchter], [xHalf, t, zVoor]),
    blokTussen("K2", "K2", "kast", [-xHalf, t, zAchter], [xHalf, hoog, zAchter + t]),
    blokTussen("K3", "K3", "deksel", [-xHalf, hoog, zAchter], [xHalf, hoog + t, zVoor]),
    ...verschuif(bakBlokken(bak, t, 0, 0, "bak", "bak"), [0, t, 0]),
    ...schotBlokken(segment, t, "bak"),
  ];

  return {
    template: "o2",
    karton: [metCode("A", bak.A), metCode("B", bak.B), metCode("C", bak.C), kast.K1, kast.K2, kast.K3, ...schotten.lang, ...schotten.kort],
    blokken,
    // H15.2: bak.buiten (onderkant op K1 verborgen), bak.binnen, schotten, kast.buiten, kast.binnen
    bekleding: [
      bakBuiten(bak, { zonderBodem: true }),
      bakBinnen(Li, Wi, Hi, binnen("A", "B1", "B2", "C1", "C2")),
      ...schotVlak(schotten, blokken, t + 2 * p),
      ...kastVlakken(kast, ["K1", "K2", "K3"], { binnen: true }),
    ],
    buitenmaat: kast.dicht,
    afgeleid: { hs: segment.hs, uk, g },
    segmenten: { bak: segment },
    meldingen,
    linnen: [{ code: "linnen", ...kast.linnen, aantal: 1 }],
    // Hoofdstuk 9: K3 draait om het scharnier aan de rug
    scharnieren: [{ id: "K3", blokken: ["K3"], punt: [0, hoog, zAchter], as: [1, 0, 0], hoek: -105 * GRAAD, volgorde: 1 }],
  };
}

export const O2: TemplateInfo = {
  id: "o2",
  // H11.6: standaard = preset "speelkaarten": bak 135 × 92,5 × 24, 2 vakken 66 × 92
  invoer: { Li: 135, Wi: 92.5, Hi: 24 },
  afgeleid: ["hs", "uk", "g"],
  segmenten: { bak: gelijkeIndeling("lengte", [2]) },
  presets: [{ id: "speelkaarten", parameters: { Li: 135, Wi: 92.5, Hi: 24 }, segmenten: { bak: gelijkeIndeling("lengte", [2]) } }],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat): Bouwplan {
  return {
    delen: [{ id: "bak", soort: "bak", bij: groep("bak") }, { id: "kast", soort: "kast", bij: groep("kast", "deksel") }].filter((d): d is OnderdeelDef => r.blokken.some(d.bij)),
    samen: [{ id: "bakOpKast", delen: ["kast", "bak"], verbinding: "lijm", plaat: "K1" }],
  };
}
