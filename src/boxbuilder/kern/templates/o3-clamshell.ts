// H11.6: O3 clamshell: romp met ladevak op K1; dekselbak met 3 wanden (open aan de rugkant) op K3
// valt over de romp tot op K1 (H11.3, H11.4, H11.5).
import { rondKarton } from "../afronden";
import { plaat } from "../bouwstenen/karton";
import { bouwKast } from "../bouwstenen/kast";
import { bouwLade, DIKTE_LUSJE, lusjeEindBoven } from "../bouwstenen/lade";
// LT3, M2: de dekselbak sluit voor de lade → r = dikte lusje + 1 = 1,6
import { bouwRomp } from "../bouwstenen/romp";
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import { waarde, type Ontwerp } from "../ontwerp";
import { blokTussen } from "../ruimte";
import { afgeleidOf, bouwSegment, dikten, ladeDelen, rompBlokken, rompDelen, schotBlokken, voegSamen } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { rompInKast, type Bouwplan } from "../bouwplan";
import { bakBinnen, binnen, buiten, kastVlakken, ladeVlakken, rompBuiten, schotVlak, vlak } from "../bekleding/vlakken";

const GRAAD = Math.PI / 180;

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const Li = waarde(o, "Li");
  const Wi = waarde(o, "Wi");
  const Hk = waarde(o, "Hk");
  const Hb = waarde(o, "Hb");
  const uk = afgeleidOf(o, "uk", 1.5 * t);
  const g = afgeleidOf(o, "g", t + 1);
  // H11.6: speling dekselbak over de romp, totaal (standaard 1,0)
  const c = afgeleidOf(o, "c", 1);
  const romp = bouwRomp(Li, Wi, Hk, Hb, t, p);
  // H11.6: dekselbak binnen = romp buiten (bekleed) + 2p + c, naar boven (óm de romp); Hd = Hr + 0,5
  const L = rondKarton(romp.bekleed.lengte + 2 * p + c, "om");
  const W = rondKarton(romp.bekleed.breedte + 2 * p + c, "om");
  const HdAfgeleid = rondKarton(romp.Hr + 0.5, "om");
  const Hd = afgeleidOf(o, "Hd", HdAfgeleid);
  // H11.6: G = (L + 2t) × (Hd + t); H = W × (Hd + t), 2×
  const G = plaat("G", L + 2 * t, Hd + t, "om");
  const H = plaat("H", W, Hd + t, "om", 2);
  // H11.3, D1: O3 gaat uit van de kartonbuitenmaat van de dekselbak
  const Ld = G.lengte;
  const Wd = H.lengte + t;
  const kast = bouwKast({ L: Ld, uk, diepte: Wd + t + uk, rug: Hd + t, t, g });
  // H11.5: lade in het ladevak; front gelijk met de voorkant
  const lade = bouwLade({ B: romp.ladevak.lengte, H: Hk, D: romp.ladevak.diepte, t, p, sl: afgeleidOf(o, "sl", 1), tf: 0, r: DIKTE_LUSJE + 1 });
  const voet = t + t + Hk + t + p;
  const { segment, schotten, meldingen } = bouwSegment(o, "bakBoven", O3.segmenten.bakBoven!, { lengte: Li - 2 * p, breedte: Wi - 2 * p }, Hb, voet);
  // H8.2 (O3): waarschuwingen
  if (Hd < romp.Hr + 0.5) meldingen.push({ code: "hd-onder-romp", waarden: { Hd, minimum: romp.Hr + 0.5 } });
  if (c < 0.5) meldingen.push({ code: "c-te-klein", waarden: { c } });
  // H11.2: schot raakt het deksel
  if (segment.hs > Hb - p + (Hd - romp.Hr)) meldingen.push({ code: "schot-raakt-deksel", waarden: { hs: segment.hs, max: Hb - p } });

  // 3D: rug achter (−z), K1 onder, romp tegen de rug, dekselbak (G, H) en K3 als deksel.
  const zAchter = -(Wd + t) / 2;
  const xh = kast.K1.lengte / 2;
  const zVoorK = zAchter + kast.K1.breedte;
  const top = t + kast.K2.breedte;
  const zBinnen = zAchter + t; // binnenkant dekselbak aan de rugkant
  const blokken = [
    blokTussen("K1", "K1", "kast", [-xh, 0, zAchter], [xh, t, zVoorK]),
    blokTussen("K2", "K2", "kast", [-xh, t, zAchter], [xh, top, zAchter + t]),
    blokTussen("K3", "K3", "deksel", [-xh, top, zAchter], [xh, top + t, zVoorK]),
    blokTussen("G", "G", "deksel", [-Ld / 2, t, zBinnen + W], [Ld / 2, top, zBinnen + W + t]),
    blokTussen("H1", "H", "deksel", [-Ld / 2, t, zBinnen], [-Ld / 2 + t, top, zBinnen + W]),
    blokTussen("H2", "H", "deksel", [Ld / 2 - t, t, zBinnen], [Ld / 2, top, zBinnen + W]),
    ...rompBlokken(romp, lade, t, t, zBinnen),
  ];
  // segment boven de tussenbodem; midden van de romp binnen
  const zMidden = zBinnen + t + Wi / 2;
  blokken.push(...schotBlokken(segment, t, "bakBoven", zMidden));

  return {
    template: "o3",
    karton: voegSamen([...rompDelen(romp), G, H, kast.K1, kast.K2, kast.K3, ...ladeDelen(lade), ...schotten.lang, ...schotten.kort]),
    blokken,
    bekleding: [
      // H15.3 wand-3: strook om de 3 wanden van de dekselbak; de bovenrand zit onder K3 (geen omslag)
      vlak("dekselbak.buiten", "buiten", "wand-3", { Lo: L, Wo: W, Ho: Hd }, buiten("G", "H1", "H2"), "dekselbakBouwen", {
        randen: { boven: "verborgen", onder: "omslag" },
      }),
      rompBuiten(romp, t, "binnen"),
      bakBinnen(Li, Wi, Hb, [{ id: "T", zijde: "binnen", alleen: ["boven"] }, ...binnen("RA", "RZ1", "RZ2", "RV")], "rompBekleden"),
      // H2 punt 5: dekselbak met 3 wanden: binnen een kruis zonder arm aan de open kant, midden op K3
      bakBinnen(L, W, Hd + t, [...binnen("G", "H1", "H2"), { id: "K3", zijde: "binnen", alleen: ["onder"] }], "dekselbakBouwen", "dekselbak.binnen", { zonderArm: "achter" }),
      ...ladeVlakken([lade], [{ front: "LV2", voorwand: "LV2", achter: "LV1", zij: ["LZ1", "LZ2"], bodem: "LB" }], t, 0, [lusjeEindBoven(lade, t)]), // BV3, O-096-50 (V679): het lusje onder het binnenvel
      ...schotVlak(schotten, blokken, t + 2 * p),
      ...kastVlakken(kast, ["K1", "K2", "K3"], { binnen: false }),
    ],
    buitenmaat: kast.dicht,
    afgeleid: { Hd, c, uk, g, Hr: romp.Hr, hs: segment.hs, dekselbakL: L, dekselbakW: W },
    segmenten: { bakBoven: segment },
    meldingen,
    linnen: [{ code: "linnen", ...kast.linnen, aantal: 1 }],
    // Hoofdstuk 9: K3 met de dekselbak draait om het scharnier aan de rug; de lade schuift uit
    scharnieren: [{ id: "K3", blokken: ["K3", "G", "H1", "H2"], punt: [0, top, zAchter], as: [1, 0, 0], hoek: -105 * GRAAD, volgorde: 1 }],
    lades: [{ id: "lade", blokken: ["LB", "LV1", "LV2", "LZ1", "LZ2"], richting: [0, 0, 1], afstand: lade.diepte * 0.75 }],
  };
}

export const O3: TemplateInfo = {
  id: "o3",
  // D2: standaard Li 210, Wi 144,5, Hk 45, Hb 45,5
  invoer: { Li: 210, Wi: 144.5, Hk: 45, Hb: 45.5 },
  afgeleid: ["Hd", "c", "uk", "g", "hs"],
  // H12.4: bak boven, 1 vak
  segmenten: { bakBoven: gelijkeIndeling("lengte", [1]) },
  presets: [],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat): Bouwplan {
  // O3: met de dekselbak op K3
  return rompInKast(r, true);
}
