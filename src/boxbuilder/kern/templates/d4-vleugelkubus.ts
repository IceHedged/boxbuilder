// H18.3: D4 vleugelkubus. Middenbak + 2 halve schalen; elke schaal = zijwand + halve dak + halve voor- en
// achterwand; scharnier op de onderste buitenribbe van de zijwand (M5). Sluiting: lint (standaard) of pen met lus.
// BB8: een losse scharnierstrook ligt 10 mm op elke plaat
import { STROOK_PER_KANT } from "../scharnieren";
import { bouwBak } from "../bouwstenen/bak";
import { plaat, type Plaat } from "../bouwstenen/karton";
import { bouwSluiting } from "../bouwstenen/sluiting";
import { NAAD } from "../deellijn";
import { waarde, type Ontwerp, standaardInstellingen } from "../ontwerp";
import { blokTussen, type Blok3D, type Scharnier } from "../ruimte";
import { afgeleidOf, bakBlokken, bouwSegment, dikten, metCode, schotBlokken, voegSamen } from "./gemeen";
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { groep, type Bouwplan } from "../bouwplan";
import { bakBinnen, bakBuiten, binnen, buiten, polyVlak, schotVlak, vlak, type Bekledingsvlak } from "../bekleding/vlakken";
import { rechthoekDeel } from "../bekleding/schuin";

/** H18.3: schalen open tot 180°. */
const OPEN = 180;
/** M5: lint 10 breed, 2 × 150 voor de strik. */
export const LINT = { breedte: 10, strik: 150 } as const;

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const Mx = waarde(o, "Mx");
  const Mz = waarde(o, "Mz");
  const Mh = waarde(o, "Mh");
  const s = afgeleidOf(o, "s", 1);
  const j = afgeleidOf(o, "j", NAAD);
  const pen = (o.parameters.sluiting?.waarde ?? 0) === 1;
  // H18.3: middenbak = bak met Li = Mx − 2t, Wi = Mz − 2t, Hi = Mh − t
  const bak = bouwBak(Mx - 2 * t, Mz - 2 * t, Mh - t, t, p);
  const delen: Plaat[] = [metCode("A", bak.A), metCode("B", bak.B), metCode("C", bak.C)];
  // 6.6, F11 (plan 0.6.1): vakken in de middenbak (segment "middenbak", standaard 1 vak); de schalen niet (V4)
  const seg = bouwSegment(o, "middenbak", gelijkeIndeling("lengte", [1]), bak.netto, Mh - t, t + p);
  const blokken: Blok3D[] = [...bakBlokken(bak, t, 0, 0, "bak"), ...schotBlokken(seg.segment, t, "middenbak")];
  delen.push(...seg.schotten.lang, ...seg.schotten.kort);
  // H18.3: zijwand (Mz + 2t) × (Mh + s + t); halve dak (Mx/2 − j/2) × (Mz + 2t); halve wand (Mx/2 − j/2) × (Mh + s)
  const Hd = Mh + s + t;
  const X = Mx / 2;
  const Z = Mz / 2;
  const scharnieren: Scharnier[] = [];
  for (const [kant, teken] of [
    ["L", -1],
    ["R", 1],
  ] as const) {
    const ids = [`SZ${kant}`, `SD${kant}`, `SV${kant}1`, `SV${kant}2`];
    delen.push(plaat("SZ", Mz + 2 * t, Hd, "overig"), plaat("SD", X - j / 2, Mz + 2 * t, "overig"), plaat("SV", X - j / 2, Mh + s, "overig", 2));
    const x0 = teken * X;
    const x1 = teken * (j / 2);
    blokken.push(
      blokTussen(ids[0]!, "SZ", "schaal", [x0, 0, -Z - t], [x0 + teken * t, Hd, Z + t]),
      blokTussen(ids[1]!, "SD", "schaal", [x0, Mh + s, -Z - t], [x1, Hd, Z + t]),
      blokTussen(ids[2]!, "SV", "schaal", [x0, 0, Z], [x1, Mh + s, Z + t]),
      blokTussen(ids[3]!, "SV", "schaal", [x0, 0, -Z - t], [x1, Mh + s, -Z]),
    );
    // M5: as op de onderste buitenribbe; de schaal kantelt naar buiten
    scharnieren.push({ id: `schaal${kant}`, blokken: ids, punt: [teken * (X + t), 0, 0], as: [0, 0, -teken], hoek: (OPEN * Math.PI) / 180, volgorde: 1 });
  }
  // M5: lint 2 × hoogte dicht + breedte dicht + 2 × 150; of pen met lus op de halve daken (H13)
  const band = pen ? [] : [{ code: "lint", lengte: 2 * Hd + (Mx + 2 * t) + 2 * LINT.strik, breedte: LINT.breedte, aantal: 1 }];
  const sluiting = pen ? bouwSluiting({ penAan: "SDR", lusOp: "SDL", rand: Mz + 2 * t, afstand: 12, ...(o.sluiting ? { ontwerp: o.sluiting } : {}) }) : undefined;
  // H18.3: bekleding: middenbak als bak; schalen stuk per stuk, omslag 10 om de open middenrand (K8)
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const schaalIds = ["SZL", "SDL", "SVL1", "SVL2", "SZR", "SDR", "SVR1", "SVR2"];
  const bekleding: Bekledingsvlak[] = [
    bakBuiten(bak, { id: "middenbak.buiten" }),
    bakBinnen(bak.A.lengte, bak.A.breedte, Mh - t, binnen("A", "B1", "B2", "C1", "C2"), "bakBinnen", "middenbak.binnen"),
    ...schotVlak(seg.schotten, blokken, t + 2 * p),
    polyVlak("schaal.buiten", "buiten", [
      // BR1, N56: elk vel met zijn plaat (SZ = zijwand, SD = halve dak, SV = halve wand; L en R)
      { ...rechthoekDeel("zijwand", Mz + 2 * t, Hd, [0, om, om, om], 2), doel: [["SZL"], ["SZR"]] },
      { ...rechthoekDeel("halve dak", X - j / 2, Mz + 2 * t, [om, 10, om, 0], 2), doel: [["SDL"], ["SDR"]] },
      { ...rechthoekDeel("halve wand", X - j / 2, Mh + s, [om, 10, 0, 0], 4), doel: [["SVL1"], ["SVL2"], ["SVR1"], ["SVR2"]] },
    ], buiten(...schaalIds), "schalenBekleden"),
    vlak("schaal.binnen", "binnen", "kast-binnen", { Lo: Mz, Wo: 0, Ho: Mh + s }, binnen(...schaalIds), "schalenBekleden", {
      zichtbaar: "open",
      extra: {
        platen: [
          { code: "SZ", lengte: Mz, breedte: Mh + s, aantal: 2 },
          { code: "SD", lengte: X - j / 2 - t, breedte: Mz, aantal: 2 },
          { code: "SV", lengte: X - j / 2 - t, breedte: Mh + s - t, aantal: 4 },
        ],
        scharnieren: { lengte: 0, aantal: 0 },
      },
    }),
    // BB15 (besluit gebruiker): per schaal twee stroken, 10 mm op elk vlak: buiten 10 + t + 10 (om de onderribbe van
    // de zijwand), binnen 2 × 10 (zijkant van de bak · binnenkant van de schaal)
    polyVlak("scharnier", "kast", [rechthoekDeel("scharnier", Mz + 2 * t - 4, 2 * STROOK_PER_KANT + t, [0, 0, 0, 0], 2), rechthoekDeel("scharnier binnen", Mz + 2 * t - 4, 2 * STROOK_PER_KANT, [0, 0, 0, 0], 2)], [], "scharnierMaken"),
  ];
  return {
    template: "d4",
    karton: voegSamen(delen),
    bekleding,
    blokken,
    // H18.3: dicht (Mx + 2t) × (Mz + 2t) × (Mh + s + t)
    buitenmaat: { lengte: Mx + 2 * t, breedte: Mz + 2 * t, hoogte: Hd },
    afgeleid: { s },
    segmenten: { middenbak: seg.segment },
    meldingen: seg.meldingen,
    scharnieren,
    botsing: true,
    band,
    ...(sluiting ? { sluiting } : {}),
  };
}

export const D4: TemplateInfo = {
  id: "d4",
  // H18.3: middenbak buiten 94 × 94 × 92
  invoer: { Mx: 94, Mz: 94, Mh: 92 },
  afgeleid: [],
  segmenten: { middenbak: gelijkeIndeling("lengte", [1]) },
  presets: [],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(): Bouwplan {
  return {
    delen: [
      { id: "middenbak", soort: "bak", bij: groep("bak") },
      { id: "schaal", soort: "schaal", bij: groep("schaal"), exemplaar: (b) => (/L\d*$/.test(b.id) ? "L" : "R") },
    ],
    // 6.11, BV5, BB15, N49 (V990; O-097-82): het kruisvel om de middenbak kan niet meer op C als de stroken er al zitten. Daarom
    // eerst de middenbak buiten bekleden, dan de stroken: op de middenbak op het papier, op de schalen op het kale karton (het
    // papier van een schaal loopt eroverheen)
    samen: [{ id: "schalenScharnier", delen: ["middenbak", "schaal"], verbinding: "linnen", vlak: "scharnier", fase: { middenbak: 3, schaal: 1 }, voor: { middenbak: 6, schaal: 3 } }],
  };
}
