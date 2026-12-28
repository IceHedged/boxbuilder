// H18.2: D3 diagonale kubus. Bak met schuine voor- en achterwand; het deksel is de rest van de kubus.
// Deellijn in het vooraanzicht van (0, a) naar (L, b); scharnier op de buitenribbe aan de kant van a (links)
// of b (rechts). Kraag binnen in de bak, dikte t + 2p. Assen: x = L, y omhoog, z = W (−z = achter).
// BB8: een losse scharnierstrook ligt 10 mm op elke plaat
import { STROOK_PER_KANT } from "../scharnieren";
import { karton, plaat, polygoonPlaat, type Plaat } from "../bouwstenen/karton";
import { controleerDeellijn, deelPlaat, hoekVan, naadVan, NAAD } from "../deellijn";
import { waarde, type Ontwerp, standaardInstellingen } from "../ontwerp";
import { rechthoekPoly, type P2 } from "../polygoon";
import { blokTussen, prismaBlok, type Blok3D } from "../ruimte";
import { afgeleidOf, bouwSegment, dikten, metCode, schotBlokken, voegSamen } from "./gemeen";
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import type { TemplateInfo, TemplateMelding, TemplateResultaat } from "./type";
import { groep, type Bouwplan } from "../bouwplan";
import { binnen, buiten, polyVlak, schotVlak, vlak, type Bekledingsvlak } from "../bekleding/vlakken";
import { rechthoekDeel, type PolyDeel } from "../bekleding/schuin";

const OPEN = 120;

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const L = waarde(o, "L");
  const W = waarde(o, "W");
  const H = waarde(o, "H");
  const j = afgeleidOf(o, "j", NAAD);
  // H18.2: a = r, b = H − r (r = 14); de gebruiker verschuift a en b in het paneel "Deellijn" (H19.2)
  const a = afgeleidOf(o, "a", 14);
  const b = afgeleidOf(o, "b", H - 14);
  const rechts = (o.parameters.scharnier?.waarde ?? 0) === 1;
  // M3: hk = bovenkant van de kraag vanaf de onderkant; standaard b − 2
  const hk = afgeleidOf(o, "hk", (rechts ? a : b) - 2);
  const meldingen: TemplateMelding[] = [];
  const x0 = -L / 2;
  const z0 = -W / 2;

  // H19.2: DL1, DL2
  meldingen.push(...controleerDeellijn([0, a], [L, b], [{ plaats: a, lengte: H }, { plaats: b, lengte: H }]));
  // M3, DL3: de kraag mag niet hoger dan het laagste punt van het deksel aan de kant tegenover de scharnier
  const hkMax = Math.floor((rechts ? a : b) + j / 2 + 1e-9);
  if (hk > hkMax) meldingen.push({ code: "kraag-te-hoog", waarden: { max: hkMax } });

  // H18.2: voor- en achterwand L × H, gedeeld langs de deellijn (H19.3, naad j)
  const wand = deelPlaat(rechthoekPoly(0, 0, L, H), [0, a], [L, b], j);
  const naarX = (pts: P2[]): P2[] => pts.map(([u, y]) => [u + x0, y]);
  const delen: Plaat[] = [];
  const blokken: Blok3D[] = [];
  const deksel: string[] = [];
  const voeg = (b: Blok3D, inDeksel: boolean) => {
    blokken.push(b);
    if (inDeksel) deksel.push(b.id);
  };
  // H1: bodem en top binnen de wanden
  const A = plaat("A", L - 2 * t, W - 2 * t, "overig");
  const T = plaat("T", L - 2 * t, W - 2 * t, "overig");
  delen.push(A, T);
  voeg(blokTussen("A", "A", "bak", [x0 + t, 0, z0 + t], [-x0 - t, t, -z0 - t]), false);
  voeg(blokTussen("T", "T", "deksel", [x0 + t, H - t, z0 + t], [-x0 - t, H, -z0 - t]), true);
  for (const [deel, code, inDeksel] of [
    [wand.rechts, "BV", false],
    [wand.links, "DV", true],
  ] as const) {
    if (deel.length === 0) continue;
    delen.push(polygoonPlaat(code, deel, "overig", 2));
    voeg({ ...prismaBlok(`${code}1`, code, inDeksel ? "deksel" : "bak", 2, naarX(deel), -z0 - t, -z0) }, inDeksel);
    voeg({ ...prismaBlok(`${code}2`, code, inDeksel ? "deksel" : "bak", 2, naarX(deel), z0, z0 + t) }, inDeksel);
  }
  // M4: zijwanden horizontaal gedeeld op de hoogte van de deellijn aan de buitenkant, elk deel j/2 terug
  const zijden: [string, number, number, number, boolean][] = [
    ["BZL", x0, 0, a - j / 2, false],
    ["DZL", x0, a + j / 2, H, true],
    ["BZR", -x0 - t, 0, b - j / 2, false],
    ["DZR", -x0 - t, b + j / 2, H, true],
  ];
  for (const [code, x, y0, y1, inDeksel] of zijden) {
    if (y1 - y0 <= 0) continue;
    delen.push(plaat(code, W - 2 * t, y1 - y0, "overig"));
    voeg(blokTussen(code, code, inDeksel ? "deksel" : "bak", [x, y0, z0 + t], [x + t, y1, -z0 - t]), inDeksel);
  }
  // M3: kraag binnen in de bak, dikte kt = t + 2p, delen hk − t − p hoog, naar beneden op 0,5
  const kt = t + 2 * p;
  const kh = hk - t - p;
  const KV = karton(L - 2 * t - 2 * p, kh, "in", 2);
  const KZ = karton(W - 2 * t - 2 * p - 2 * kt, kh, "in", 2);
  delen.push(metCode("KV", KV), metCode("KZ", KZ));
  const kx = -x0 - t - p;
  const kz = -z0 - t - p;
  voeg(blokTussen("KV1", "KV", "kraag", [-kx, t + p, kz - kt], [kx, hk, kz]), false);
  voeg(blokTussen("KV2", "KV", "kraag", [-kx, t + p, -kz], [kx, hk, -kz + kt]), false);
  voeg(blokTussen("KZ1", "KZ", "kraag", [-kx, t + p, -kz + kt], [-kx + kt, hk, kz - kt]), false);
  voeg(blokTussen("KZ2", "KZ", "kraag", [kx - kt, t + p, -kz + kt], [kx, hk, kz - kt]), false);
  // 6.6, F11 (plan 0.6.1): vakken binnen de kraag: netto = bak binnen − 2 × (kraag t + p) = kraag binnen;
  // schothoogte ≤ de kraagrand − 1 (de schotten staan op de beklede bodem)
  const seg = bouwSegment(o, "bak", gelijkeIndeling("lengte", [1]), { lengte: L - 2 * t - 2 * (kt + p), breedte: W - 2 * t - 2 * (kt + p) }, hk - t, t + p);
  for (const s of schotBlokken(seg.segment, t, "bak")) voeg(s, false);
  delen.push(...seg.schotten.lang, ...seg.schotten.kort);
  meldingen.push(...seg.meldingen);

  // H18.2: scharnier op de buitenribbe aan de lage kant (a), as langs z; rechts: aan de kant van b
  const scharnieren = [
    rechts
      ? { id: "deksel", blokken: deksel, punt: [-x0, b, 0] as [number, number, number], as: [0, 0, -1] as [number, number, number], hoek: (OPEN * Math.PI) / 180, volgorde: 1 }
      : { id: "deksel", blokken: deksel, punt: [x0, a, 0] as [number, number, number], as: [0, 0, 1] as [number, number, number], hoek: (OPEN * Math.PI) / 180, volgorde: 1 },
  ];

  // H18.2: bekleding stuk per stuk; voor- en achterwand als polygoon met omslag langs de schuine rand (BK4)
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const alleOm = (pts: P2[], w: number) => pts.map(() => w);
  // BR1, N56: elk vel met zijn plaat
  // H17.7, N54 (V18): geen omslag aan de scharnierrand. De zijwand van de bak aan de kant van het scharnier heeft
  // boven geen omslag, die van het deksel onder niet: het vel stopt op de rand, het linnen is in de naad te zien.
  // (omslag: onder, rechts, boven, links)
  const bijScharnier = rechts ? "R" : "L";
  const zij = (naam: string, h: number, doel: string): PolyDeel => {
    const aanScharnier = doel.endsWith(bijScharnier);
    const inDeksel = doel.startsWith("D");
    return { ...rechthoekDeel(naam, W - 2 * t, h, [aanScharnier && inDeksel ? 0 : om, 0, aanScharnier && !inDeksel ? 0 : om, 0]), doel: [[doel]] };
  };
  const binnenZij = (naam: string, h: number, doel: string): PolyDeel => ({ ...rechthoekDeel(naam, W - 2 * t, Math.max(h - t, 1), [-2, -2, -2, -2]), doel: [[doel]] });
  // V884 (0.9.7, stap F; O-097-30): op de deellijn een verstek in het vel van de klep; anders steken de hoekflappen voorbij de wand
  const deellijnRand = (pts: P2[]) => pts.findIndex((q, i) => { const z = pts[(i + 1) % pts.length]!; return Math.abs(z[0] - q[0]) > 1e-6 && Math.abs(z[1] - q[1]) > 1e-6; });
  const bekleding: Bekledingsvlak[] = [
    polyVlak("bak.buiten", "buiten", [
      // V995 (0.9.7, stap H; STOP 3, vraag 8; O-097-57): de bak ook
      { naam: "voorwand", punten: wand.rechts, omslag: alleOm(wand.rechts, om), aantal: 2, doel: [["BV1"], ["BV2"]], ...(deellijnRand(wand.rechts) >= 0 ? { verstek: deellijnRand(wand.rechts) } : {}) },
      zij("zijwand links", a - j / 2, "BZL"),
      zij("zijwand rechts", b - j / 2, "BZR"),
      { ...rechthoekDeel("bodem", L - 2, W - 2, [0, 0, 0, 0]), doel: [["A"]] },
    ], buiten("BV1", "BV2", "BZL", "BZR", "A"), "bakBekleden"),
    polyVlak("deksel.buiten", "buiten", [
      { naam: "voorwand", punten: wand.links, omslag: alleOm(wand.links, om), aantal: 2, doel: [["DV1"], ["DV2"]], ...(deellijnRand(wand.links) >= 0 ? { verstek: deellijnRand(wand.links) } : {}) },
      zij("zijwand links", H - a - j / 2, "DZL"),
      zij("zijwand rechts", H - b - j / 2, "DZR"),
      { ...rechthoekDeel("top", L - 2, W - 2, [0, 0, 0, 0]), doel: [["T"]] },
    ], buiten("DV1", "DV2", "DZL", "DZR", "T"), "bakBekleden"),
    polyVlak("bak.binnen", "binnen", [
      { naam: "voorwand", punten: wand.rechts, omslag: alleOm(wand.rechts, -2), aantal: 2, doel: [["BV1"], ["BV2"]] },
      binnenZij("zijwand links", a - j / 2, "BZL"),
      binnenZij("zijwand rechts", b - j / 2, "BZR"),
      { ...rechthoekDeel("bodem", L - 2 * t, W - 2 * t, [-2, -2, -2, -2]), doel: [["A"]] },
    ], binnen("BV1", "BV2", "BZL", "BZR", "A"), "bakBinnen", { zichtbaar: "open" }),
    polyVlak("deksel.binnen", "binnen", [
      { naam: "voorwand", punten: wand.links, omslag: alleOm(wand.links, -2), aantal: 2, doel: [["DV1"], ["DV2"]] },
      binnenZij("zijwand links", H - a - j / 2, "DZL"),
      binnenZij("zijwand rechts", H - b - j / 2, "DZR"),
      { ...rechthoekDeel("top", L - 2 * t, W - 2 * t, [-2, -2, -2, -2]), doel: [["T"]] },
    ], binnen("DV1", "DV2", "DZL", "DZR", "T"), "bakBinnen", { zichtbaar: "open" }),
    // M3, M3a: kraag als schotpapier (over de bovenrand, beide zijden), zonder flappen; KV binnen 2 × kt korter
    vlak("kraag", "binnen", "schotpapier", { Lo: KV.lengte, Wo: kt, Ho: kh }, [...buiten("KV1", "KV2", "KZ1", "KZ2"), ...binnen("KV1", "KV2", "KZ1", "KZ2")], "kraagPlaatsen", {
      zichtbaar: "open",
      extra: { schotten: [{ code: "KV", lengte: KV.lengte, breedte: 2 * KV.breedte + kt, aantal: 2, rand: kt, flappen: false, binnenKorter: kt }, { code: "KZ", lengte: KZ.lengte, breedte: 2 * KZ.breedte + kt, aantal: 2, rand: kt, flappen: false }] },
    }),
    ...schotVlak(seg.schotten, blokken, t + 2 * p),
    polyVlak("scharnier", "kast", [rechthoekDeel("scharnier", W - 4, 2 * STROOK_PER_KANT + j, [0, 0, 0, 0])], [], "scharnierMaken"),
  ];

  return {
    template: "d3",
    karton: voegSamen(delen),
    bekleding,
    blokken,
    buitenmaat: { lengte: L, breedte: W, hoogte: H },
    afgeleid: { a, b, hk, hkMax, hoek: hoekVan([0, a], [L, b]), naad: naadVan([0, a], [L, b]), hs: seg.segment.hs },
    segmenten: { bak: seg.segment },
    meldingen,
    scharnieren,
    botsing: true,
  };
}

export const D3: TemplateInfo = {
  id: "d3",
  // H18.2: L = W = H = 114 (karton buiten), r = 14
  invoer: { L: 114, W: 114, H: 114 },
  // H19.2: a, b en hk staan in het paneel "Deellijn"
  afgeleid: [],
  segmenten: { bak: gelijkeIndeling("lengte", [1]) },
  presets: [],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(): Bouwplan {
  return {
    delen: [
      { id: "bak", soort: "bak", bij: groep("bak") },
      { id: "klep", soort: "deksel", bij: groep("deksel") },
      { id: "kraag", soort: "kraag", bij: groep("kraag") },
    ],
    samen: [
      // 6.6, GV1, GV4 (plan 0.6.1): de kraag in de binnen beklede bak, vóór de klep eraan komt
      { id: "kraagPlaatsen", delen: ["bak", "kraag"], verbinding: "inzet", eerst: true },
      // BB8, N22 (V4, N49): de buitenstrook ligt onder het sierpapier: na de skeletten, vóór buiten bekleden
      { id: "klepScharnier", delen: ["bak", "klep"], verbinding: "linnen", vlak: "scharnier", fase: { bak: 1, klep: 1 }, voor: { bak: 3, klep: 3 } },
    ],
  };
}
