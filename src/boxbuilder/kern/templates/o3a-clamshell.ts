// H11.3, H11.6 (plan 0.5, 8.1, N2): O3a clamshell (klassieke drop-spine, bron img/box5.jpg).
// Twee bakken met elk 3 wanden (kop, voet, voorkant), open aan de rug. Binnenbak op K1, buitenbak op K3, rug K2.
import { rondKarton } from "../afronden";
import { plaat, type Plaat } from "../bouwstenen/karton";
import { bouwKast } from "../bouwstenen/kast";
import { waarde, type Ontwerp } from "../ontwerp";
import { blokTussen, type Blok3D } from "../ruimte";
import { afgeleidOf, dikten, voegSamen } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { ids, type Bouwplan } from "../bouwplan";
import { bakBinnen, binnen, buiten, kastVlakken, vlak } from "../bekleding/vlakken";

const GRAAD = Math.PI / 180;

/** H11.6 (O3a): bak met 3 wanden: bodem Li × Wi; kop/voet Wi × (Hi + t), 2×; voorwand (Li + 2t) × (Hi + t). */
function bakMetDrieWanden(n: 1 | 2, Li: number, Wi: number, Hi: number, t: number): { A: Plaat; B: Plaat; C: Plaat } {
  return {
    A: plaat(`A${n}`, Li, Wi, "overig"),
    C: plaat(`C${n}`, Wi, Hi + t, "overig", 2),
    B: plaat(`B${n}`, Li + 2 * t, Hi + t, "overig"),
  };
}

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const L = waarde(o, "L");
  const W = waarde(o, "W");
  const T = waarde(o, "T");
  const uk = afgeleidOf(o, "uk", 1.5 * t);
  const g = afgeleidOf(o, "g", t + 1);
  // H11.6: speling buitenbak over de binnenbak, totaal (standaard 1,0)
  const c = afgeleidOf(o, "c", 1);
  // H11.6 (O3a): ruimte Li = L + 2, Wi = W + 1, Ti = T + 1
  const Li = L + 2;
  const Wi = W + 1;
  const Ti = T + 1;
  const bb = bakMetDrieWanden(1, Li, Wi, Ti, t);
  // binnenbak buiten (karton): (Li + 2t) × (Wi + t) × (Ti + t)
  const binnenbak = { lengte: Li + 2 * t, breedte: Wi + t, hoogte: Ti + t };
  // H11.6, Q4: buitenbak binnen = binnenbak buiten (karton) + 2p + c; hoogte = binnenbak hoogte + p + 0,5; naar boven (óm)
  const Lb = rondKarton(binnenbak.lengte + 2 * p + c, "om");
  const Wb = rondKarton(binnenbak.breedte + 2 * p + c, "om");
  const Hb = afgeleidOf(o, "Hb", rondKarton(binnenbak.hoogte + p + 0.5, "om"));
  const ub = bakMetDrieWanden(2, Lb, Wb, Hb, t);
  const buitenbak = { lengte: Lb + 2 * t, breedte: Wb + t, hoogte: Hb + t };
  // H11.3 (O3a): L × W = kartonbuitenmaat buitenbak; K2 = Ho buitenbak (bekleed, H11.1) + 0,5
  const Ho = buitenbak.hoogte + p;
  const kast = bouwKast({ L: buitenbak.lengte, uk, diepte: buitenbak.breedte + t + uk, rug: Ho + 0.5, t, g });

  // 3D: rug achter (−z), K1 onder met de binnenbak, K3 boven met de buitenbak (ondersteboven), beide tegen de rug.
  const zAchter = -kast.K1.breedte / 2;
  const xh = kast.K1.lengte / 2;
  const zVoorK = zAchter + kast.K1.breedte;
  const top = t + kast.K2.breedte;
  const z0 = zAchter + t;
  const bak = (n: 1 | 2, m: { lengte: number; breedte: number; hoogte: number }, Lin: number, Win: number, y0: number, omhoog: boolean, groep: string): Blok3D[] => {
    // de bodem ligt op K1 (binnenbak) of tegen K3 (buitenbak); de wanden staan om de bodem
    const yb = omhoog ? [y0, y0 + t] : [y0 - t, y0];
    const yw = omhoog ? [y0, y0 + m.hoogte] : [y0 - m.hoogte, y0];
    return [
      blokTussen(`A${n}`, `A${n}`, groep, [-Lin / 2, yb[0]!, z0], [Lin / 2, yb[1]!, z0 + Win]),
      blokTussen(`C${n}a`, `C${n}`, groep, [-Lin / 2 - t, yw[0]!, z0], [-Lin / 2, yw[1]!, z0 + Win]),
      blokTussen(`C${n}b`, `C${n}`, groep, [Lin / 2, yw[0]!, z0], [Lin / 2 + t, yw[1]!, z0 + Win]),
      blokTussen(`B${n}`, `B${n}`, groep, [-m.lengte / 2, yw[0]!, z0 + Win], [m.lengte / 2, yw[1]!, z0 + Win + t]),
    ];
  };
  const blokken: Blok3D[] = [
    blokTussen("K1", "K1", "kast", [-xh, 0, zAchter], [xh, t, zVoorK]),
    blokTussen("K2", "K2", "kast", [-xh, t, zAchter], [xh, top, zAchter + t]),
    blokTussen("K3", "K3", "deksel", [-xh, top, zAchter], [xh, top + t, zVoorK]),
    ...bak(1, binnenbak, Li, Wi, t, true, "bak"),
    ...bak(2, buitenbak, Lb, Wb, top, false, "deksel"),
  ];

  const meldingen: TemplateResultaat["meldingen"] = [];
  if (c < 0.5) meldingen.push({ code: "c-te-klein", waarden: { c } });

  return {
    template: "o3a",
    karton: voegSamen([bb.A, bb.C, bb.B, ub.A, ub.C, ub.B, kast.K1, kast.K2, kast.K3]),
    blokken,
    bekleding: [
      // H15.3 wand-3: strook om de 3 wanden; de bodemrand ligt op K1 (binnenbak) of tegen K3 (buitenbak)
      vlak("binnenbak.buiten", "buiten", "wand-3", { Lo: Li, Wo: Wi, Ho: Ti }, buiten("B1", "C1a", "C1b"), "bakBekleden", { randen: { boven: "verborgen", onder: "omslag" } }),
      vlak("buitenbak.buiten", "buiten", "wand-3", { Lo: Lb, Wo: Wb, Ho: Hb }, buiten("B2", "C2a", "C2b"), "bakBekleden", { randen: { boven: "verborgen", onder: "omslag" } }),
      // H2 punt 5: binnen een kruis zonder arm aan de open kant (de rug)
      bakBinnen(Li, Wi, Ti + t, [...binnen("A1", "B1", "C1a", "C1b")], "bakBinnen", "binnenbak.binnen", { zonderArm: "achter" }),
      bakBinnen(Lb, Wb, Hb + t, [...binnen("A2", "B2", "C2a", "C2b")], "bakBinnen", "buitenbak.binnen", { zonderArm: "achter" }),
      ...kastVlakken(kast, ["K1", "K2", "K3"], { binnen: false }),
    ],
    buitenmaat: kast.dicht,
    afgeleid: {
      c,
      uk,
      g,
      Hb,
      binnenbakL: binnenbak.lengte,
      binnenbakW: binnenbak.breedte,
      binnenbakH: binnenbak.hoogte,
      buitenbakLi: Lb,
      buitenbakWi: Wb,
      buitenbakHi: Hb,
    },
    segmenten: {},
    meldingen,
    linnen: [{ code: "linnen", ...kast.linnen, aantal: 1 }],
    // Hoofdstuk 9: K3 met de buitenbak draait om de rug en ligt open plat naast de binnenbak (foto box5)
    scharnieren: [{ id: "K3", blokken: ["K3", "A2", "B2", "C2a", "C2b"], punt: [0, top, zAchter], as: [1, 0, 0], hoek: -170 * GRAAD, volgorde: 1 }],
  };
}

export const O3A: TemplateInfo = {
  id: "o3a",
  // H11.6 (plan 0.5, 8.1): testgeval 210 × 148 × 20 (inhoud L × W × T)
  invoer: { L: 210, W: 148, T: 20 },
  afgeleid: ["c", "uk", "g", "Hb"],
  segmenten: {},
  presets: [],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(): Bouwplan {
  return {
    delen: [
      { id: "binnenbak", soort: "bak", bij: ids("A1", "C1a", "C1b", "B1") },
      { id: "buitenbak", soort: "bak", bij: ids("A2", "C2a", "C2b", "B2") },
      { id: "kast", soort: "kast", bij: ids("K1", "K2", "K3") },
    ],
    samen: [
      { id: "binnenbakOpK1", delen: ["kast", "binnenbak"], verbinding: "lijm", plaat: "K1" },
      { id: "buitenbakOpK3", delen: ["kast", "binnenbak", "buitenbak"], verbinding: "lijm", plaat: "K3" },
    ],
  };
}
