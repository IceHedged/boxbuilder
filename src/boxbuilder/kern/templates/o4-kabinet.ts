// H11.6: O4 kabinet: romp met ladevak in een kast met onderklep K0 (scharnier aan K1); de naad ligt op de
// tussenbodem (C5). Sluiting met pen en lus (H13, T7). Vanaf 0.5 (N3, plan 0.5 8.2, bron img/box1.png): K3 en K4
// zijn één L-deksel met het scharnier op de rug (K2–K3); K4 staat vast onder de voorrand van K3.
import { bouwKast } from "../bouwstenen/kast";
import { bouwLade, DIKTE_LUSJE, lusjeEindBoven } from "../bouwstenen/lade";
import { bouwRomp } from "../bouwstenen/romp";
import { bouwSluiting } from "../bouwstenen/sluiting";
import type { Vakindeling } from "../ontwerp";
import { waarde, type Ontwerp } from "../ontwerp";
import { blokTussen } from "../ruimte";
import { afgeleidOf, bouwSegment, dikten, ladeDelen, rompBlokken, rompDelen, schotBlokken, voegSamen } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { rompInKast, type Bouwplan } from "../bouwplan";
import { bakBinnen, binnen, kastVlakken, ladeVlakken, rompBuiten, schotVlak } from "../bekleding/vlakken";

/** S1: dikte van de trekker (lintje, knop of ring), standaard 3. */
export const TREKKER_DIKTE = 3;

const GRAAD = Math.PI / 180;

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const Li = waarde(o, "Li");
  const Wi = waarde(o, "Wi");
  const Hk = waarde(o, "Hk");
  const Hb = waarde(o, "Hb");
  const uk = afgeleidOf(o, "uk", 1.5 * t);
  const g = afgeleidOf(o, "g", t + 1);
  // H11.5: een klep sluit voor de lade → r = dikte trekker + 1
  // LT2, LT3: het lusje blijft; met een knop of ring telt de grootste dikte (O4: 3 → r = 4)
  const r = afgeleidOf(o, "r", Math.max(TREKKER_DIKTE, DIKTE_LUSJE) + 1);
  const romp = bouwRomp(Li, Wi, Hk, Hb, t, p);
  // H11.3: K0 = 2t + Hk (naadhoogte, afgeleid); K4 = Hr − K0 − 0,5
  const naad = afgeleidOf(o, "naad", 2 * t + Hk);
  // H11.3, D1: O4 gaat uit van de kartonbuitenmaat van de romp; diepte W + 2p + 2t
  const kast = bouwKast({
    L: romp.karton.lengte,
    uk,
    diepte: romp.karton.breedte + 2 * p + 2 * t,
    rug: romp.Hr,
    t,
    g,
    K0: naad,
    K4: romp.Hr - naad - 0.5,
    // N3: L-deksel
    vasteK4: true,
  });
  const lade = bouwLade({ B: romp.ladevak.lengte, H: Hk, D: romp.ladevak.diepte, t, p, sl: afgeleidOf(o, "sl", 1), tf: 0, r });
  const voet = t + t + Hk + t + p;
  const { segment, schotten, meldingen } = bouwSegment(o, "bakBoven", O4.segmenten.bakBoven!, { lengte: Li - 2 * p, breedte: Wi - 2 * p }, Hb, voet);
  // H8.2 (O4): waarschuwing als r < dikte trekker + 1
  if (r < TREKKER_DIKTE + 1) meldingen.push({ code: "r-te-klein", waarden: { r, minimum: TREKKER_DIKTE + 1 } });

  // 3D: rug achter (−z), K1 onder, K3 boven, K0 en K4 dicht voor de romp (groep "klep").
  const zAchter = -kast.K1.breedte / 2;
  const xh = kast.K1.lengte / 2;
  const zVoor = zAchter + kast.K1.breedte;
  const top = t + kast.K2.breedte;
  const K0 = kast.K0!;
  const K4 = kast.K4!;
  const blokken = [
    blokTussen("K1", "K1", "kast", [-xh, 0, zAchter], [xh, t, zVoor]),
    blokTussen("K2", "K2", "kast", [-xh, t, zAchter], [xh, top, zAchter + t]),
    blokTussen("K3", "K3", "deksel", [-xh, top, zAchter], [xh, top + t, zVoor]),
    blokTussen("K0", "K0", "deksel", [-xh, t, zVoor - t], [xh, t + K0.breedte, zVoor]),
    blokTussen("K4", "K4", "deksel", [-xh, top - K4.breedte, zVoor - t], [xh, top, zVoor]),
    ...rompBlokken(romp, lade, t, t, zAchter + t),
  ];
  blokken.push(...schotBlokken(segment, t, "bakBoven", zAchter + 2 * t + Wi / 2));

  const sluiting = bouwSluiting({ penAan: "K4", lusOp: "K0", rand: K4.lengte, afstand: 12 + 0.5, ...(o.sluiting ? { ontwerp: o.sluiting } : {}) });
  return {
    template: "o4",
    karton: voegSamen([...rompDelen(romp), kast.K0!, kast.K1, kast.K2, kast.K3, kast.K4!, ...ladeDelen(lade), ...schotten.lang, ...schotten.kort]),
    blokken,
    // H15.2: romp.buiten met de opening voor de lade (BK1), bak.binnen, lade, schotten, kast
    bekleding: [
      rompBuiten(romp, t, "buiten"),
      bakBinnen(Li, Wi, Hb, [{ id: "T", zijde: "binnen", alleen: ["boven"] }, ...binnen("RA", "RZ1", "RZ2", "RV")], "rompBekleden"),
      ...ladeVlakken([lade], [{ front: "LV2", voorwand: "LV2", achter: "LV1", zij: ["LZ1", "LZ2"], bodem: "LB" }], t, 0, [lusjeEindBoven(lade, t)]), // BV3, O-096-50 (V679): het lusje onder het binnenvel
      ...schotVlak(schotten, blokken, t + 2 * p),
      ...kastVlakken(kast, ["K0", "K1", "K2", "K3", "K4"], { binnen: true }),
    ],
    buitenmaat: kast.dicht,
    afgeleid: { naad, r, uk, g, Hr: romp.Hr, hs: segment.hs },
    segmenten: { bakBoven: segment },
    meldingen,
    linnen: [{ code: "linnen", ...kast.linnen, aantal: 1 }],
    // Hoofdstuk 9: K0 (onderklep) sluit eerst, het L-deksel (K3 + K4) erover; de lade schuift uit.
    // N3, KB: het deksel draait om de buitenhoek van rug en deksel tot 180° (plat achter de doos), K0 tot 90° (plat op tafel)
    scharnieren: [
      { id: "K0", blokken: ["K0"], punt: [0, t, zVoor], as: [1, 0, 0], hoek: 90 * GRAAD, volgorde: 1 },
      { id: "deksel", blokken: ["K3", "K4"], punt: [0, top + t, zAchter], as: [1, 0, 0], hoek: -180 * GRAAD, volgorde: 2 },
    ],
    // H17.6, KB: botsingscontrole (in 3D rood bij een botsing)
    botsing: true,
    lades: [{ id: "lade", blokken: ["LB", "LV1", "LV2", "LZ1", "LZ2"], richting: [0, 0, 1], afstand: lade.diepte * 0.75 }],
    // H13: pen aan K4, lus op K0, 12 onder de naad; de klepkant van K4 ligt 0,5 boven de naad
    // SP1, SP2 (plan 0.8.2, C): "Geen sluitpennen" (aantal 0) → geen veld sluiting; de andere maten blijven gelijk
    ...(sluiting ? { sluiting } : {}),
  };
}

// H12.4: bak boven, 2 kolommen, 1 : 2
const TWEE_KOLOMMEN: Vakindeling = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 2 }] }] };

export const O4: TemplateInfo = {
  id: "o4",
  // D2: standaard uit de testwaarden: Li 170, Wi 130, Hk 45, Hb 80
  invoer: { Li: 170, Wi: 130, Hk: 45, Hb: 80 },
  afgeleid: ["naad", "r", "uk", "g", "hs"],
  segmenten: { bakBoven: TWEE_KOLOMMEN },
  presets: [],
  // SP3 (plan 0.8.2, C): het paneel Sluiting toont de keuze "Pen en lus" / "Geen sluitpennen"
  sluitingKeuze: true,
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat): Bouwplan {
  // O4: zonder dekselbak
  return rompInKast(r, false);
}
