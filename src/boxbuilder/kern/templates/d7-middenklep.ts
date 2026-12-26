// H18.5 (vanaf 0.5, N7, plan 0.5, 8.6): D7 middenklep met kopkappen, volgens foto img/box7.jpg.
// Binnendoos met bodem, 4 wanden en twee vaste bovenplaten aan de uiteinden; in het midden een middenklep (scharnier
// achter, linnen; trekker voor). Twee kopkappen (koker met één dicht eind) schuiven ov over de randen van de klep:
// dan kan de klep niet open. Elke kap heeft optioneel een halve cirkel (straal ru) in de bovenkant, aan de binnenrand.
// BB8: een losse scharnierstrook ligt 10 mm op elke plaat
import { STROOK_PER_KANT } from "../scharnieren";
import { rondKarton } from "../afronden";
import { bouwBak } from "../bouwstenen/bak";
import { plaat, polygoonPlaat, type Plaat } from "../bouwstenen/karton";
import { waarde, type Ontwerp, standaardInstellingen } from "../ontwerp";
import type { P2 } from "../polygoon";
import { blokTussen, prismaBlok, type Blok3D } from "../ruimte";
import { bakBlokken, dikten, metCode, voegSamen } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import { gedeeld, groep, type Bouwplan } from "../bouwplan";
import { LINT, TREKKER } from "../bouwstenen/lint";
import { bakBinnen, bakBuiten, binnen, buiten, polyVlak, type Bekledingsvlak } from "../bekleding/vlakken";
import { rechthoekDeel } from "../bekleding/schuin";

/** 8.6: de klep gaat 0–110° open. */
const OPEN = 110;
/** 8.6: naad j tussen een vaste bovenplaat en de middenklep. */
export const NAAD = 1;
/** N15 (plan 0.6, 6.12): de schuif "kappen" gaat tot Lm/2 + 5 (vrij). */
const VRIJ = 5;
/** N15: na het schuiven blijft de kap ten minste 20 over de doos. */
export const MIN_OVERLAP = 20;
/** N15: speling tussen het eind van de doos en de kopse plaat van de kap. */
export const KAP_SPELING = 0.5;
/** H19.4: de boog van de uitsparing in stappen van 10°. */
export const BOOGSTAP = 10;
export { TREKKER };

// (de waarde van GROEP_LIPJE; niet uit modulair/module/gedeeld, want modulair leest dit bestand: een kring van imports)
const GROEP_TREKKER = "lipje";
/**
 * O-097-10, Q6 (H10), GP2 (0.9.7, stap C2; V748): de trekker als blokken (enkel lint), zoals het lipje: 15 gelijmd onder de
 * klep, midden op de voorrand, om de rand, en de rest van de 25 plat op de klep (onder de kappen). De stuklijst had hem al; zo
 * krijgt hij ook een stap ("klep.lipje": na het buitenpapier, vóór het binnenpapier).
 */
export function trekkerBlokken(klep: Blok3D, p: number): Blok3D[] {
  const d = LINT.dikte;
  const b = TREKKER.breedte / 2;
  const [y0, y1, z] = [klep.min[1], klep.max[1] + p, klep.max[2]];
  const plat = Math.max(0, TREKKER.vrij - (y1 - y0 + p));
  const maak = (deel: string, y: [number, number], zs: [number, number]): Blok3D => ({ ...blokTussen(`trekker.${klep.id}.${deel}`, "trekker", GROEP_TREKKER, [-b, y[0], zs[0]], [b, y[1], zs[1]]), materiaal: "papier", volgt: klep.id });
  return [maak("onder", [y0 - d, y0], [z - TREKKER.lijm, z]), maak("rand", [y0 - d, y1 + d], [z + p, z + p + d]), maak("boven", [y1, y1 + d], [z - plat, z])];
}

/**
 * M7, 8.6: wand van diepte e en breedte W met een halve cirkel (straal ru) in het midden van de rand u = e.
 * Punten (u, v): u langs de diepte (0 = dichte kant), v over de breedte (−W/2 … W/2).
 */
export function kapVorm(e: number, W: number, ru: number): P2[] {
  const boog: P2[] = [];
  for (let g = -90; g <= 90; g += BOOGSTAP) {
    const h = (g * Math.PI) / 180;
    boog.push([e - ru * Math.cos(h), ru * Math.sin(h)]);
  }
  return [[0, -W / 2], [e, -W / 2], ...boog.map(([u, v]) => [Math.round(u * 1e6) / 1e6, Math.round(v * 1e6) / 1e6] as P2), [e, W / 2], [0, W / 2]];
}

/** 8.6: de maten van de binnendoos, de middenklep en de kappen (exact; afronden op één plaats). */
export function d7Maten(Li: number, Wi: number, Hi: number, e: number, ov: number, t: number, p: number) {
  // 8.6: Lo = Li + 2t, Wo = Wi + 2t, Ho = Hi + 2t (bodem en bovenplaten)
  const Lo = Li + 2 * t;
  const Wo = Wi + 2 * t;
  const Ho = Hi + 2 * t;
  // 8.6: Lm = Lo − 2(e − t) + 2·ov; vaste bovenplaat = (Lo − Lm)/2 − j/2
  const Lm = Lo - 2 * (e - t) + 2 * ov;
  const vast = (Lo - Lm) / 2 - NAAD / 2;
  // 8.6: kap binnen = (Wo + 2p + 1) × (Ho + 2p + 1), naar boven op 0,5 (de kap gaat óm de doos)
  const kapB = rondKarton(Wo + 2 * p + 1, "om");
  const kapH = rondKarton(Ho + 2 * p + 1, "om");
  // H18.5, N15, U2 (plan 0.6): de kappen raken elkaar in het midden: binnenlengte ek = Lo/2 + 0,5, buitenlengte
  // ekb = ek + t + 2p; de invoer e bepaalt alleen nog Lm en de vaste bovenplaten
  const kapD = Lo / 2 + KAP_SPELING;
  const ekb = kapD + t + 2 * p;
  // N15: openen: elke kap schuift Lm/2 + 5 naar buiten; de overlap op de doos blijft ek − schuif
  const schuif = Lm / 2 + VRIJ;
  const overlap = kapD - schuif;
  return { Lo, Wo, Ho, Lm, vast, kapB, kapH, kapD, ekb, schuif, overlap };
}

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const Li = waarde(o, "Li");
  const Wi = waarde(o, "Wi");
  const Hi = waarde(o, "Hi");
  const e = waarde(o, "e");
  const ov = waarde(o, "ov");
  const ru = waarde(o, "ru");
  // 8.6: uitsparing optioneel, standaard aan
  const uitsparing = (o.parameters.uitsparing?.waarde ?? 1) === 1;
  // N32, 6.8 (plan 0.6.1): "Hele bovenkant als klep" (standaard uit): geen vaste bovenplaten, de klep MK = Lo × Wo,
  // scharnier achter langs de hele lengte; openen = de kappen eraf (schuif tot ekb + 5), daarna de klep. e en ov vervallen.
  const heleKlep = (o.parameters.heleKlep?.waarde ?? 0) === 1;
  const basis = d7Maten(Li, Wi, Hi, e, ov, t, p);
  const m = heleKlep ? { ...basis, Lm: basis.Lo, vast: 0, schuif: basis.ekb + VRIJ, overlap: basis.kapD - (basis.ekb + VRIJ) } : basis;
  const meldingen: TemplateResultaat["meldingen"] = [];
  if (!heleKlep && (m.Lm <= 0 || m.vast <= 0)) meldingen.push({ code: "d7-kappen-te-lang" });
  // N15: na het schuiven moet de kap ten minste 20 over de doos blijven (met de hele klep gaat de kap eraf)
  if (!heleKlep && m.overlap < MIN_OVERLAP) meldingen.push({ code: "d7-overlap-klein", waarden: { overlap: Math.round(m.overlap * 10) / 10, minimum: MIN_OVERLAP } });

  // 8.6, H1: binnendoos = bouwsteen bak (wanden om de bodem): bodem Li × Wi, lange wand Lo × (Hi + t), korte wand Wi × (Hi + t)
  const doos = bouwBak(Li, Wi, Hi, t, p);
  // 8.6: kap = bouwsteen bak, liggend: bodem = kopse kant kapB × kapH, binnenhoogte = ek (N15)
  const kap = bouwBak(m.kapB, m.kapH, m.kapD, t, p);
  const kapDiepte = kap.B.breedte; // = ek + t (karton)
  const kapBreed = kap.B.lengte; // = kapB + 2t
  // 8.6: de uitsparing in de bovenwand van de kap (B-wand), aan de binnenrand
  const vormU = kapVorm(kapDiepte, kapBreed, ru);
  const delen: Plaat[] = [
    metCode("A", doos.A),
    metCode("B", doos.B),
    metCode("C", doos.C),
    ...(heleKlep ? [] : [plaat("BP", m.vast, m.Wo, "overig", 2)]),
    plaat("MK", m.Lm, m.Wo, "overig"),
    metCode("KA", { ...kap.A, aantal: 2 }),
    ...(uitsparing
      ? [metCode("KB", { ...kap.B, aantal: 2 }), polygoonPlaat("KU", vormU, "overig", 2)]
      : [metCode("KB", { ...kap.B, aantal: 4 })]),
    metCode("KC", { ...kap.C, aantal: 4 }),
  ];

  // 3D: x langs de lengte, y omhoog, z over de breedte (achter = −z). Doos op y = 0.
  const blokken: Blok3D[] = bakBlokken(doos, t, 0, 0, "bak");
  const X = m.Lo / 2;
  const yb = Hi + t;
  if (!heleKlep) {
    blokken.push(
      blokTussen("BP1", "BP", "bovenplaat", [-X, yb, -m.Wo / 2], [-X + m.vast, yb + t, m.Wo / 2]),
      blokTussen("BP2", "BP", "bovenplaat", [X - m.vast, yb, -m.Wo / 2], [X, yb + t, m.Wo / 2]),
    );
  }
  const klepBlok = blokTussen("MK", "MK", "klep", [-m.Lm / 2, yb, -m.Wo / 2], [m.Lm / 2, yb + t, m.Wo / 2]);
  blokken.push(klepBlok);
  // Q6, O-097-10: de trekker volgt de klep en gaat met haar mee open
  blokken.push(...trekkerBlokken(klepBlok, p));
  // kappen: de binnenruimte ligt om de doos (midden in y en z); N15: de open randen raken elkaar in het midden (x = 0),
  // de kopse kant ligt 0,5 voorbij het eind van de doos
  const y0 = m.Ho / 2 - m.kapH / 2;
  const y1 = m.Ho / 2 + m.kapH / 2;
  const z0 = m.kapB / 2;
  const kappen: [string[], string[]] = [[], []];
  for (const [i, kant] of [-1, 1].entries()) {
    const n = i + 1;
    // x van de dichte kant (u = 0) naar binnen (u = e)
    const x = (u: number) => kant * (kapDiepte - u);
    const xs = (a: number, b: number): [number, number] => [Math.min(x(a), x(b)), Math.max(x(a), x(b))];
    const [xa0, xa1] = xs(0, t);
    const [xw0, xw1] = xs(0, kapDiepte);
    const nieuw: Blok3D[] = [
      blokTussen(`KA${n}`, "KA", "kap", [xa0, y0, -z0], [xa1, y1, z0]),
      blokTussen(`KB${n}`, "KB", "kap", [xw0, y0 - t, -z0 - t], [xw1, y0, z0 + t]),
      uitsparing
        ? prismaBlok(`KU${n}`, "KU", "kap", 1, (kant < 0 ? vormU : [...vormU].reverse()).map(([u, v]) => [x(u), v] as [number, number]), y1, y1 + t)
        : blokTussen(`KU${n}`, "KB", "kap", [xw0, y1, -z0 - t], [xw1, y1 + t, z0 + t]),
      blokTussen(`KC${n}a`, "KC", "kap", [xw0, y0, -z0 - t], [xw1, y1, -z0]),
      blokTussen(`KC${n}b`, "KC", "kap", [xw0, y0, z0], [xw1, y1, z0 + t]),
    ];
    blokken.push(...nieuw);
    kappen[i] = nieuw.map((b) => b.id);
  }

  // H15, 8.6: bekleding
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const kapIds = [...kappen[0], ...kappen[1]];
  const rand = (punten: P2[], w: number) =>
    punten.map((q, i) => {
      const r = punten[(i + 1) % punten.length]!;
      // de rechte randen (dichte kant en zijkanten) krijgen omslag o, de binnenrand en de boog omslag 10 (K8)
      const recht = (q[0] === 0 && r[0] === 0) || (Math.abs(q[1]) === w / 2 && Math.abs(r[1]) === w / 2);
      return recht ? om : 10;
    });
  const rechthoek = (u: number, w: number): P2[] => [[0, -w / 2], [u, -w / 2], [u, w / 2], [0, w / 2]];
  const bovenwand = uitsparing ? vormU : rechthoek(kapDiepte, kapBreed);
  const bovenBinnen = uitsparing ? kapVorm(m.kapD, m.kapB, ru) : rechthoek(m.kapD, m.kapB);
  const bekleding: Bekledingsvlak[] = [
    // 8.6: doos.buiten = bak-buiten (de bovenkant krijgt de bovenplaten en de klep)
    // H18.5, N50 (besluit V13, V14, V21): één vel voor doos en klep; het paneel van de klep zit aan de arm van B1
    (() => {
      const v = bakBuiten(doos, { id: "doos.buiten" });
      return { ...v, blokken: [...v.blokken, ...buiten("MK")], extra: { ...(v.extra ?? {}), klep: { breedte: m.Lm, lengte: m.Wo, omslag: om, blok: "MK" } } };
    })(),
    // N49, N50, V625, O-096-55 (0.9.7, stap C1; V662, V686): B1 heeft geen omslag van het buitenvel (de klep hangt eraan) en
    // 10 linnen langs haar rand: de arm van het binnenvel loopt daar over het linnen door tot 2 van de rand (Hi − 2; was
    // Hi − o + 2: 3 mm karton bleef kaal bij het linnen, en 13 naast de klep)
    bakBinnen(doos.A.lengte, doos.A.breedte, Hi, binnen("A", "B1", "B2", "C1", "C2"), "bakBinnen", "doos.binnen", { armTotRand: { platen: ["B1"] } }),
    // 8.6: bovenplaat = vrij-plaat
    ...(heleKlep ? [] : [polyVlak("bovenplaat", "buiten", [{ ...rechthoekDeel("bovenplaat", m.vast, m.Wo, [om, om, om, om], 2), doel: [["BP1"], ["BP2"]] }], buiten("BP1", "BP2"), "kappenBouwen")]),
    polyVlak("middenklep.binnen", "binnen", [{ ...rechthoekDeel("middenklep", m.Lm, m.Wo, [-2, -2, -2, -2]), doel: [["MK"]] }], binnen("MK"), "kappenBouwen", { zichtbaar: "open" }),
    // 8.6: kap.buiten (bak-buiten met uitsparing, BK4): stuk per stuk; de bovenwand met de boog (inkepingen om de 10°)
    polyVlak(
      "kap.buiten",
      "buiten",
      [
        // BR1, N56: elk vel met zijn plaat (KU = bovenwand met de uitsparing, KB = onder, KC = zij, KA = kop)
        { naam: "kap", punten: bovenwand, omslag: rand(bovenwand, kapBreed), aantal: 2, doel: [["KU1"], ["KU2"]] },
        { ...rechthoekDeel("kapOnder", kapDiepte, kapBreed, [10, om, om, om], 2), doel: [["KB1"], ["KB2"]] },
        { ...rechthoekDeel("kapZij", kapDiepte, m.kapH + 2 * t, [10, om, om, om], 4), doel: [["KC1a"], ["KC1b"], ["KC2a"], ["KC2b"]] },
        { ...rechthoekDeel("kapKop", kapBreed, m.kapH + 2 * t, [om, om, om, om], 2), doel: [["KA1"], ["KA2"]] },
      ],
      buiten(...kapIds),
      "kappenBouwen",
    ),
    polyVlak(
      "kap.binnen",
      "binnen",
      [
        { naam: "kap", punten: bovenBinnen, omslag: bovenBinnen.map(() => -2), aantal: 2, doel: [["KU1"], ["KU2"]] },
        { ...rechthoekDeel("kapOnder", m.kapD, m.kapB, [-2, -2, -2, -2], 2), doel: [["KB1"], ["KB2"]] },
        { ...rechthoekDeel("kapZij", m.kapD, m.kapH, [-2, -2, -2, -2], 4), doel: [["KC1a"], ["KC1b"], ["KC2a"], ["KC2b"]] },
        { ...rechthoekDeel("kapKop", m.kapB, m.kapH, [-2, -2, -2, -2], 2), doel: [["KA1"], ["KA2"]] },
      ],
      binnen(...kapIds),
      "kappenBouwen",
      { zichtbaar: "open" },
    ),
    // H18.5, N50 (besluit gebruiker 1 en 2 dec 2026), BB8: de klep hangt aan de achterwand B1 met twee stroken linnen.
    // Buiten: 10 op B1, om de achterrand van de klep (dikte t), 10 op de klep; onder het sierpapier.
    polyVlak("scharnier", "kast", [rechthoekDeel("scharnier", m.Lm - 4, 2 * STROOK_PER_KANT + t, [0, 0, 0, 0])], [], "scharnierMaken"),
    // Binnen (SN6): over de naad, 10 op B1 en 10 op de klep; ná buiten bekleden, vóór binnen bekleden
    polyVlak("binnenscharnier", "kast", [rechthoekDeel("scharnier", m.Lm - 4, 2 * STROOK_PER_KANT, [0, 0, 0, 0])], [], "scharnierMaken"),
  ];
  return {
    template: "d7",
    karton: voegSamen(delen),
    bekleding,
    blokken,
    // dicht: de kappen zijn het langst, breedst en hoogst
    buitenmaat: { lengte: 2 * kapDiepte, breedte: kapBreed, hoogte: m.kapH + 2 * t },
    afgeleid: { Lo: m.Lo, Wo: m.Wo, Ho: m.Ho, Lm: m.Lm, vast: m.vast, kapB: m.kapB, kapH: m.kapH, kapD: m.kapD, ek: m.kapD, ekb: m.ekb, schuif: m.schuif, overlap: m.overlap },
    segmenten: {},
    meldingen,
    // Q6: trekker (lintje) aan de voorrand van de klep
    band: [{ code: "trekker", lengte: TREKKER.lengte, breedte: TREKKER.breedte, aantal: 1 }],
    // 8.6: scharnier op de achterrand van de middenklep; de voorkant gaat omhoog, 0–110°
    scharnieren: [{ id: "middenklep", blokken: ["MK"], punt: [0, yb + t, -m.Wo / 2], as: [-1, 0, 0], hoek: (OPEN * Math.PI) / 180, volgorde: 1 }],
    // N15: schuif "kappen" (0 = dicht, Lm/2 + 5 = vrij); de kappen schuiven elk naar hun eigen eind
    lades: [{ id: "kappen", blokken: kappen[0], tegen: kappen[1], richting: [-1, 0, 0], afstand: m.schuif, botsing: true }],
    botsing: true,
  };
}

export const D7: TemplateInfo = {
  id: "d7",
  // 8.6: doos binnen 220 × 110 × 50; e = 70 (kaplengte buiten); ov = 10; ru = 25
  invoer: { Li: 220, Wi: 110, Hi: 50, e: 70, ov: 10, ru: 25 },
  afgeleid: [],
  // 8.6: uitsparing optioneel, standaard aan
  schakelaars: ["uitsparing", "heleKlep"],
  schakelaarStandaard: { uitsparing: 1, heleKlep: 0 },
  segmenten: {},
  presets: [],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat): Bouwplan {
  const { heeft } = gedeeld(r);
  const kappen = r.lades?.find((l) => l.id === "kappen");
  return {
    // H18.5, N50 (besluit gebruiker 1 en 2 dec 2026): de klep MK is geen deel van het skelet. Hij hangt aan de
    // achterwand met twee stroken linnen. De vaste bovenplaten zijn inzetten (GV1, GV2): los bekleed, en op de doos
    // gelijmd als de doos binnen bekleed is (V1).
    delen: [
      { id: "binnendoos", soort: "bak", bij: groep("bak") },
      { id: "klep", soort: "deksel", bij: groep("klep") },
      ...(heeft("bovenplaat") ? [{ id: "bovenplaat", soort: "plaat" as const, bij: groep("bovenplaat"), exemplaar: (b: Blok3D) => b.id }] : []),
      { id: "kap", soort: "kap", bij: groep("kap"), exemplaar: (b) => (kappen?.tegen?.includes(b.id) ? "2" : "1") },
    ],
    samen: [
      // BV5: de buitenstrook op het kale karton, vóór buiten bekleden van doos en klep
      { id: "klepScharnier", delen: ["binnendoos", "klep"], verbinding: "linnen", vlak: "scharnier", fase: { binnendoos: 1, klep: 1 }, voor: { binnendoos: 3, klep: 3 } },
      // SN6: de binnenstrook ná buiten bekleden van doos en klep, vóór binnen bekleden
      { id: "klepBinnenScharnier", delen: ["binnendoos", "klep"], verbinding: "linnen", vlak: "binnenscharnier", fase: { binnendoos: 3, klep: 3 }, voor: { binnendoos: 6, klep: 6 } },
      ...(heeft("bovenplaat") ? [{ id: "bovenplatenOpDoos", delen: ["binnendoos", "bovenplaat"], verbinding: "lijm" as const }] : []),
      { id: "kappenSchuiven", delen: ["binnendoos", "klep", ...(heeft("bovenplaat") ? ["bovenplaat"] : []), "kap"], verbinding: "schuif" },
    ],
  };
}
