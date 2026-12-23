// H18.1: D2 ladekast met diagonale deuren. O5-romp (L1: Hk 42) in een mantel van 2 deuren; elke deur =
// zijwand + halve voorwand + een driehoek in dak en bodem (van S naar de achterhoek); de middendriehoeken
// liggen vast op de romp. Scharnieren op de achterste verticale ribben. Assen: x breedte, z diepte (+z voor).
// BB8: een losse scharnierstrook ligt 10 mm op elke plaat
import { STROOK_PER_KANT } from "../scharnieren";
import { plaat, polygoonPlaat, type Plaat } from "../bouwstenen/karton";
import { DIKTE_LUSJE } from "../bouwstenen/lade";
import { controleerDeellijn, deelPlaat, NAAD } from "../deellijn";
import { waarde, type Ontwerp, standaardInstellingen } from "../ontwerp";
import { rechthoekPoly, type P2 } from "../polygoon";
import { blokTussen, prismaBlok, type Blok3D } from "../ruimte";
import { afgeleidOf, dikten, voegSamen } from "./gemeen";
import { berekenRomp } from "./o5-ladekast";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { gedeeld, groep, type Bouwplan } from "../bouwplan";
import { binnen, buiten, polyVlak, schuineRand, schuineRanden, type Bekledingsvlak } from "../bekleding/vlakken";
import { rechthoekDeel, type PolyDeel } from "../bekleding/schuin";

/** H18.1: deuren open tot 110°. 27.31, LO2 (0.9.6): ook de grootste hoek van een romp van de ladetoren. */
export const DEUR_OPEN = 110;
const OPEN = DEUR_OPEN;

/**
 * BB15, BB16 (besluit gebruiker): het vlak "scharnier" van een deur: per deur twee stroken van linnen, 10 mm op elk vlak:
 * buiten 10 + t + 10 (om de achterrand van de deurwand op de achterwand van de romp), binnen 2 × 10 (tussen de deurwand
 * en de zijwand van de romp), elk (de hoogte − 4) lang. 27.31, LO1 (0.9.6, V532): de rompen van de ladetoren scharnieren
 * met dezelfde stroken aan het middendeel.
 */
export function deurScharnierVlak(t: number, hoogte: number, deuren = 2): Bekledingsvlak {
  return polyVlak("scharnier", "kast", [rechthoekDeel("scharnier", 2 * STROOK_PER_KANT + t, hoogte - 4, [0, 0, 0, 0], deuren), rechthoekDeel("scharnier binnen", 2 * STROOK_PER_KANT, hoogte - 4, [0, 0, 0, 0], deuren)], [], "scharnierMaken");
}

function bereken(o: Ontwerp): TemplateResultaat {
  const { t } = dikten(o);
  const j = afgeleidOf(o, "j", NAAD);
  // H18.1, LT3, M2: de deuren sluiten voor de lades → r = dikte lusje + 1
  const r = DIKTE_LUSJE + 1;
  const romp = berekenRomp(o, { r, y0: t });
  const Kx = romp.buitenmaat.lengte;
  const Kz = romp.buitenmaat.breedte;
  const Kh = romp.buitenmaat.hoogte;
  // H18.1: Mx = Kx + 2t; Mz = Kz + t (L2); Mh = Kh + 2t
  const Mx = Kx + 2 * t;
  const Mz = Kz + t;
  const Mh = Kh + 2 * t;
  // deellijn in het bovenaanzicht (u langs x vanaf links, v vanaf de voorrand): S op de voorrand, P_L en P_R achter
  const S = afgeleidOf(o, "S", Mx / 2);
  const PL = afgeleidOf(o, "PL", 0);
  const PR = afgeleidOf(o, "PR", Mx);
  const D = waarde(o, "D");
  const zf = D / 2 + t; // voorkant van de mantel
  const zb = zf - Mz; // achterkant
  const wereld = (pts: P2[]): P2[] => pts.map(([u, v]) => [u - Mx / 2, zf - v]);

  const meldingen = [...romp.meldingen];
  for (const P of [PL, PR]) meldingen.push(...controleerDeellijn([S, 0], [P, Mz], [{ plaats: S, lengte: Mx }, { plaats: P, lengte: Mx }]));

  // H18.1: driehoeken binnen de zijwanden en achter de voorwanden (u t … Mx − t, v t … Mz)
  const grond = rechthoekPoly(t, t, Mx - t, Mz);
  const links = deelPlaat(grond, [S, 0], [PL, Mz], j);
  const rest = links.rechts;
  const rechts = deelPlaat(rest, [S, 0], [PR, Mz], j);
  const vlakken = { L: links.links, M: rechts.links, R: deelPlaat(grond, [S, 0], [PR, Mz], j).rechts };

  const delen: Plaat[] = [...romp.karton];
  const blokken: Blok3D[] = [...romp.blokken];
  const deur: Record<"L" | "R", string[]> = { L: [], R: [] };
  // deur: zijwand Mz × Mh, halve voorwand (tot S − j/2 of vanaf S + j/2) × Mh
  for (const kant of ["L", "R"] as const) {
    const x = kant === "L" ? -Mx / 2 : Mx / 2 - t;
    const vw = kant === "L" ? [t, S - j / 2] : [S + j / 2, Mx - t];
    delen.push(plaat("DZ", Mz, Mh, "overig"), plaat("DV", vw[1]! - vw[0]!, Mh, "overig"));
    blokken.push(
      blokTussen(`DZ${kant}`, "DZ", "deur", [x, 0, zb], [x + t, Mh, zf]),
      blokTussen(`DV${kant}`, "DV", "deur", [vw[0]! - Mx / 2, 0, zf - t], [vw[1]! - Mx / 2, Mh, zf]),
    );
    deur[kant].push(`DZ${kant}`, `DV${kant}`);
  }
  for (const [naam, poly, groep] of [
    ["DD", vlakken.L, "L"],
    ["DD", vlakken.R, "R"],
    ["MD", vlakken.M, ""],
  ] as const) {
    if (poly.length < 3) continue;
    delen.push(polygoonPlaat(naam, poly, "in", 2));
    const id = groep ? `${naam}${groep}` : naam;
    blokken.push(prismaBlok(`${id}1`, naam, groep ? "deur" : "middendriehoek", 1, wereld(poly), 0, t), prismaBlok(`${id}2`, naam, groep ? "deur" : "middendriehoek", 1, wereld(poly), Mh - t, Mh));
    if (groep) deur[groep].push(`${id}1`, `${id}2`);
  }

  // H18.1: bekleding: romp.binnen en lades zoals O5 (romp.buiten is verborgen achter de mantel);
  // deuren met omslag 10 om de open randen (K8); middendriehoek; linnen scharnieren (M8)
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const deurDelen: PolyDeel[] = [];
  // PZ3 (plan 0.6.1): de binnenkant van een deur = de wanden en de binnenzijde van zijn driehoeken (spiegel − 2, H19.4)
  const binnenDelen: PolyDeel[] = [];
  for (const [kant, voor, poly] of [
    ["L", S - j / 2, vlakken.L],
    ["R", Mx - S - j / 2, vlakken.R],
  ] as const) {
    // H17.7, H3 (STOP 2): het vel gaat om de buitenhoek van zijwand en voorwand: een vouw en verstekinkepingen op de
    // hoek (gezien van de lijmkant: links eerst de voorwand, rechts eerst de zijwand)
    // N54 (besluit V18): aan de scharnierrand (het vrije eind van de zijwand, achter) geen omslag: het linnen zit ervoor
    // BR1, N56: elk vel met zijn platen (DZ = zijwand, DV = voorwand, DD1 en DD2 = bodem en dak van de deur)
    deurDelen.push({ ...rechthoekDeel(`deur ${kant}`, Mz + voor, Mh, kant === "L" ? [om, 0, om, 10] : [om, 10, om, 0]), knikken: [kant === "L" ? voor : Mz], doel: [[`DZ${kant}`, `DV${kant}`]] });
    if (poly.length >= 3) deurDelen.push({ naam: `driehoek ${kant}`, punten: poly, omslag: schuineRand(poly), aantal: 2, doel: [[`DD${kant}1`], [`DD${kant}2`]] });
    binnenDelen.push({ ...rechthoekDeel(`DZ${kant}`, Mz - t, Mh - 2 * t, [-2, -2, -2, -2]), doel: [[`DZ${kant}`]] }, { ...rechthoekDeel(`DV${kant}`, voor - t, Mh - 2 * t, [-2, -2, -2, -2]), doel: [[`DV${kant}`]] });
    if (poly.length >= 3) binnenDelen.push({ naam: `driehoek ${kant}`, punten: poly, omslag: poly.map(() => -2), aantal: 2, doel: [[`DD${kant}1`], [`DD${kant}2`]] });
  }
  const bekleding: Bekledingsvlak[] = [
    // F8, 6.2 (plan 0.6.1): romp.buiten blijft: bij open deuren zijn de zijwanden, de voorkanten, de top en de bodem
    // zichtbaar, en de achterwand ook dicht (geen mantelwand achter, L2); PZ3 bewaakt dit
    // N55 (besluit V19): de deuren hangen met hun stroken aan de achterranden van de zijwanden vóór de romp bekleed
    // wordt (N49). Een kruis vanaf de achterwand kan dan niet: de romp krijgt losse stukken, en het stuk van een zijwand
    // stopt op de achterrand (N54).
    ...romp.bekleding.map((v) => (v.id === "romp.buiten" ? { ...v, extra: { ...(v.extra ?? {}), scharnierOnder: "wandC" as const } } : v)),
    polyVlak("deur.buiten", "buiten", deurDelen, buiten(...deur.L, ...deur.R), "deurenBekleden"),
    ...(vlakken.M.length >= 3 ? [polyVlak("middendriehoek", "buiten", [{ naam: "middendriehoek", punten: vlakken.M, omslag: schuineRanden(vlakken.M), aantal: 2, doel: [["MD1"], ["MD2"]] }], buiten("MD1", "MD2"), "deurenBekleden")] : []),
    polyVlak("deur.binnen", "binnen", binnenDelen, binnen("DZL", "DVL", "DZR", "DVR", ...deur.L.filter((id) => id.startsWith("DD")), ...deur.R.filter((id) => id.startsWith("DD"))), "deurenBekleden", { zichtbaar: "open" }),
    // BB15, BB16 (besluit gebruiker): per deur twee stroken, 10 mm op elk vlak: buiten 10 + t + 10 (om de achterrand
    // van de deurwand op de achterwand van de romp), binnen 2 × 10 (tussen de deurwand en de zijwand van de romp)
    deurScharnierVlak(t, Mh),
  ];

  return {
    ...romp,
    template: "d2",
    bekleding,
    karton: voegSamen(delen),
    blokken,
    buitenmaat: { lengte: Mx, breedte: Mz, hoogte: Mh },
    afgeleid: { ...romp.afgeleid, Kx, Kz, Kh, Mx, Mz, Mh, r, S, PL, PR },
    meldingen,
    // H18.1: scharnieren op de achterste verticale ribben; deur L draait naar links, deur R naar rechts
    scharnieren: [
      { id: "deurL", blokken: deur.L, punt: [-Mx / 2, 0, zb], as: [0, -1, 0], hoek: (OPEN * Math.PI) / 180, volgorde: 1 },
      { id: "deurR", blokken: deur.R, punt: [Mx / 2, 0, zb], as: [0, 1, 0], hoek: (OPEN * Math.PI) / 180, volgorde: 1 },
    ],
    botsing: true,
  };
}

export const D2: TemplateInfo = {
  id: "d2",
  // H18.1, L1: romp als O5 (Bi 160, D 125, n 3, Hk 42)
  invoer: { Bi: 160, D: 125, n: 3, Hk: 42 },
  // N14: schakelaar "Frontplaat" (standaard uit), zoals O5
  schakelaars: ["frontplaat"],
  afgeleid: [],
  segmenten: {},
  presets: [],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat): Bouwplan {
  const { heeft, lade, legplank, legplankenPlaatsen, ladePassen } = gedeeld(r);
  return {
    delen: [
      { id: "romp", soort: "romp", bij: groep("kast") },
      ...(heeft("legplank") ? [legplank] : []),
      { id: "deur", soort: "deur", bij: groep("deur"), exemplaar: (b) => (/L\d*$/.test(b.id) ? "L" : "R") },
      { id: "middendriehoek", soort: "plaat", bij: groep("middendriehoek") },
      lade,
    ],
    samen: [
      ...legplankenPlaatsen,
      { id: "middendriehoekOpRomp", delen: ["romp", "middendriehoek"], verbinding: "lijm" },
      // BB16 (V4, N49): zoals D4: de stroken van de deuren als de skeletten van romp en deuren klaar zijn
      { id: "deurenOpRomp", delen: ["romp", "deur"], verbinding: "linnen", vlak: "scharnier", fase: { romp: 1, deur: 1 }, voor: { romp: 3, deur: 3 } },
      ...ladePassen("romp"),
    ],
  };
}
