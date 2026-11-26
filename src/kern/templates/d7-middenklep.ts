// H18.5: D7 middenklep met kopkappen. Lange onderbak; aan elk eind een vaste kap (lengte e) met een halve
// cirkel als uitsparing (straal ru, middelpunt op de binnenrand, M7); middenklep met voorklep, scharnier achter.
import { bouwBak } from "../bouwstenen/bak";
import { plaat, polygoonPlaat, type Plaat } from "../bouwstenen/karton";
import { waarde, type Ontwerp, standaardInstellingen } from "../ontwerp";
import type { P2 } from "../polygoon";
import { blokTussen, prismaBlok, type Blok3D } from "../ruimte";
import { afgeleidOf, bakBlokken, dikten, metCode, voegSamen } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { bakBinnen, bakBuiten, binnen, buiten, polyVlak, type Bekledingsvlak } from "../bekleding/vlakken";
import { rechthoekDeel } from "../bekleding/schuin";

const OPEN = 120;
/** H18.5: speling tussen kap en middenklep (2 × 1). */
const SPELING = 1;
/** H19.4: de boog van de uitsparing in stappen van 10°. */
export const BOOGSTAP = 10;

/** H18.5, M7: kap e × W met een halve cirkel (straal ru) in het midden van de binnenrand (u = e). */
export function kapVorm(e: number, W: number, ru: number): P2[] {
  const boog: P2[] = [];
  for (let g = -90; g <= 90; g += BOOGSTAP) {
    const h = (g * Math.PI) / 180;
    boog.push([e - ru * Math.cos(h), ru * Math.sin(h)]);
  }
  return [[0, -W / 2], [e, -W / 2], ...boog.map(([u, v]) => [Math.round(u * 1e6) / 1e6, Math.round(v * 1e6) / 1e6] as P2), [e, W / 2], [0, W / 2]];
}

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const L = waarde(o, "L");
  const W = waarde(o, "W");
  const Ho = waarde(o, "Ho");
  const e = waarde(o, "e");
  const ru = waarde(o, "ru");
  const hv = afgeleidOf(o, "hv", 20);
  // H18.5: onderbak = bak met Li = L − 2t, Wi = W − 2t, Hi = Ho − t
  const bak = bouwBak(L - 2 * t, W - 2 * t, Ho - t, t, p);
  // H18.5: middenklep (L − 2e − 2 × 1) × W; voorklep (L − 2e − 2 × 1) × hv
  const lm = L - 2 * e - 2 * SPELING;
  const vorm = kapVorm(e, W, ru);
  const delen: Plaat[] = [metCode("A", bak.A), metCode("B", bak.B), metCode("C", bak.C), polygoonPlaat("KK", vorm, "overig", 2), plaat("MK", lm, W, "overig"), plaat("VK", lm, hv, "overig")];
  const blokken: Blok3D[] = bakBlokken(bak, t, 0, 0, "bak");
  const X = L / 2;
  // kappen op de wanden: links u = x + X; rechts gespiegeld
  blokken.push(
    prismaBlok("KK1", "KK", "kap", 1, vorm.map(([u, v]) => [u - X, v]), Ho, Ho + t),
    prismaBlok("KK2", "KK", "kap", 1, vorm.map(([u, v]) => [X - u, v] as P2).reverse(), Ho, Ho + t),
    blokTussen("MK", "MK", "klep", [-lm / 2, Ho, -W / 2], [lm / 2, Ho + t, W / 2]),
    blokTussen("VK", "VK", "klep", [-lm / 2, Ho + t - hv, W / 2], [lm / 2, Ho + t, W / 2 + t]),
  );
  // H18.5: bekleding; de kap met uitsparing als polygoon: omslag 10 langs de binnenrand en de boog (BK4)
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const kapOmslag = vorm.map((p, i) => {
    const q = vorm[(i + 1) % vorm.length]!;
    const buitenrand = (p[0] === 0 && q[0] === 0) || (Math.abs(p[1]) === W / 2 && Math.abs(q[1]) === W / 2);
    return buitenrand ? om : 10;
  });
  const bekleding: Bekledingsvlak[] = [
    bakBuiten(bak, { id: "onderbak.buiten" }),
    bakBinnen(bak.A.lengte, bak.A.breedte, Ho - t, binnen("A", "B1", "B2", "C1", "C2"), "bakBinnen", "onderbak.binnen"),
    polyVlak("kap.buiten", "buiten", [{ naam: "kap", punten: vorm, omslag: kapOmslag, aantal: 2 }], buiten("KK1", "KK2"), "kappenBouwen"),
    polyVlak("middenklep.buiten", "buiten", [rechthoekDeel("middenklep", lm, W, [om, om, om, om]), rechthoekDeel("voorklep", lm, hv, [om, om, om, om])], buiten("MK", "VK"), "kappenBouwen"),
    polyVlak("kap.binnen", "binnen", [{ naam: "kap", punten: vorm, omslag: vorm.map(() => -2), aantal: 2 }], binnen("KK1", "KK2"), "kappenBouwen", { zichtbaar: "open" }),
    polyVlak("middenklep.binnen", "binnen", [rechthoekDeel("middenklep", lm, W, [-2, -2, -2, -2])], binnen("MK"), "kappenBouwen", { zichtbaar: "open" }),
    polyVlak("scharnier", "kast", [rechthoekDeel("scharnier", lm - 4, 2 * 15 + t, [0, 0, 0, 0])], [], "scharnierMaken"),
  ];
  return {
    template: "d7",
    karton: voegSamen(delen),
    bekleding,
    blokken,
    buitenmaat: { lengte: L, breedte: W + t, hoogte: Ho + t },
    afgeleid: { lm, hv },
    segmenten: {},
    meldingen: [],
    // H18.5: scharnier op de achterrand van de middenklep; de voorkant gaat omhoog
    scharnieren: [{ id: "middenklep", blokken: ["MK", "VK"], punt: [0, Ho + t, -W / 2], as: [-1, 0, 0], hoek: (OPEN * Math.PI) / 180, volgorde: 1 }],
    botsing: true,
  };
}

export const D7: TemplateInfo = {
  id: "d7",
  // H18.5: onderbak 224 × 114 × 52, e = 70, ru = 25
  invoer: { L: 224, W: 114, Ho: 52, e: 70, ru: 25 },
  afgeleid: [],
  segmenten: {},
  presets: [],
  bereken,
};
