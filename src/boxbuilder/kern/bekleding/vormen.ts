// H15.3: uitslagen van de nieuwe vlaktypen (vanaf 0.3): strook rondom met eigen wandmaten, verborgen
// onderrand en opening (BK1), strook om 3 wanden (wand-3), binnen-kruis (ook zonder arm), kast binnen,
// schotpapier, ladefront (BK2) en vrije plaat (BK3). Zuiver, geen DOM. Alle maten in mm.
// Coördinaten zoals in uitslag.ts: x naar rechts, y naar beneden, oorsprong linksboven.
import { STROOK_PER_KANT } from "../scharnieren";
import {
  armFlappen,
  armHulpvouwen,
  armOmtrek,
  armVouwen,
  bouwBodem,
  bouwKruis,
  bouwStrook,
  bouwStukPerStuk,
  normaliseer,
  STROOK_OVERLAP,
  STROOK_OVERMAAT,
  OVERMAAT,
  zonderDubbel,
  type Arm,
  type Laag,
  type Lijn,
  type Maat,
  type Punt,
  type Uitslagdeel,
} from "../uitslag";
import type { Opening } from "./vlakken";

/** Wandmaten van een bak, in de volgorde van de strook: achter, rechts, voor, links (F5: elk zijn eigen maat). */
export type Wandmaten = [number, number, number, number];

const rechthoek = (b: number, h: number): Punt[] => [
  { x: 0, y: 0 },
  { x: b, y: 0 },
  { x: b, y: h },
  { x: 0, y: h },
];

/**
 * H2 strook rondom, uitgebreid (H15.3): eigen lengte per wand (F5), onderrand met omslag of verborgen
 * (alleen 2 mm overmaat, na drogen gelijk snijden; geen losse bodem) en openingen (BK1).
 * Zonder uitbreiding precies `bouwStrook`.
 */
export function strookRondom(
  laag: Laag,
  Lo: number,
  Wo: number,
  m: Maat,
  opties: { wanden?: Wandmaten; onder?: "omslag" | "verborgen"; openingen?: Opening[] } = {},
): Uitslagdeel[] {
  const onder = opties.onder ?? "omslag";
  const openingen = opties.openingen ?? [];
  const gewoon = !opties.wanden || opties.wanden.every((w, i) => w === [Lo, Wo, Lo, Wo][i]);
  if (gewoon && onder === "omslag" && openingen.length === 0) return bouwStrook(laag, Lo, Wo, m);

  const wanden = opties.wanden ?? [Lo, Wo, Lo, Wo];
  const { Ho, t, o } = m;
  const rand = o + t; // H6, R2: eerste omslagvouw (buitenkant bovenrand)
  const rib = rand + Ho; // onderrib
  const eind = onder === "omslag" ? rib + o : rib + OVERMAAT;
  const ribben: number[] = [];
  let x = STROOK_OVERLAP;
  for (const w of wanden) {
    ribben.push(x);
    x += w;
  }
  const sluit = x;
  const lengte = sluit + STROOK_OVERMAAT;
  const d = Math.max(0, o - t);
  const sneden: Lijn[] = [];
  const vouwlijnen: Lijn[] = [
    { van: { x: 0, y: rand }, naar: { x: lengte, y: rand } },
    ...ribben.map((rx) => ({ van: { x: rx, y: rand }, naar: { x: rx, y: rib } })),
  ];
  const naDrogenSnijden: Lijn[] = [{ van: { x: sluit, y: 0 }, naar: { x: sluit, y: eind } }];
  if (onder === "omslag") vouwlijnen.push({ van: { x: 0, y: rib }, naar: { x: lengte, y: rib } });
  // H15.3: verborgen onderrand: na drogen gelijk snijden op de onderrib
  else naDrogenSnijden.push({ van: { x: 0, y: rib }, naar: { x: lengte, y: rib } });

  const contour: Punt[] = [{ x: 0, y: 0 }];
  // boven: V-inkeping bij elke hoek (H3)
  for (const rx of ribben) contour.push({ x: rx - t, y: 0 }, { x: rx - t, y: o }, { x: rx, y: rand }, { x: rx + t, y: o }, { x: rx + t, y: 0 });
  contour.push({ x: lengte, y: 0 }, { x: lengte, y: eind });

  // BK1: een opening in een wand krijgt de omslag o naar binnen, zoals een bovenrand; hoeken 45° ingesneden.
  // De opening loopt tussen de zijwanden (t van elke hoek) en begint aan de onderrand (z0 = 0).
  const WAND = { achter: 0, rechts: 1, voor: 2, links: 3 } as const;
  const inkepingen = openingen
    .filter((op) => op.z0 === 0)
    .map((op) => {
      const i = WAND[op.wand];
      const xa = ribben[i]! + t;
      const xb = ribben[i]! + wanden[i]! - t;
      const boven = rib - op.z1; // bovenrand van de opening
      vouwlijnen.push(
        { van: { x: xa, y: boven }, naar: { x: xb, y: boven } },
        { van: { x: xa, y: boven }, naar: { x: xa, y: rib } },
        { van: { x: xb, y: boven }, naar: { x: xb, y: rib } },
      );
      sneden.push({ van: { x: xa + o, y: boven + o }, naar: { x: xa, y: boven } }, { van: { x: xb - o, y: boven + o }, naar: { x: xb, y: boven } });
      return { x0: xa + o, x1: xb - o, y: boven + o };
    })
    .sort((a, b) => b.x0 - a.x0);

  // onder, van rechts naar links: verstek bij elke hoek (H3) of recht (verborgen), met de openingen
  let links: Punt = { x: 0, y: eind };
  const uitsparing = (van: number, tot: number) => {
    for (const ink of inkepingen) {
      if (ink.x1 <= van && ink.x0 >= tot) contour.push({ x: ink.x1, y: eind }, { x: ink.x1, y: ink.y }, { x: ink.x0, y: ink.y }, { x: ink.x0, y: eind });
    }
  };
  let vorige = lengte;
  for (const rx of [...ribben].reverse()) {
    uitsparing(vorige, rx);
    if (onder === "omslag") {
      contour.push({ x: rx + d, y: eind }, { x: rx, y: rib + t });
      if (rx - d >= 0) contour.push({ x: rx - d, y: eind });
      else links = { x: 0, y: rib + t + rx };
    }
    vorige = rx;
  }
  uitsparing(vorige, 0);
  contour.push(links);
  const strook = normaliseer({
    naam: "strook",
    laag,
    methode: "strook",
    contour: zonderDubbel(contour),
    vouwlijnen,
    hulpvouwen: [{ van: { x: 0, y: o }, naar: { x: lengte, y: o } }],
    naDrogenSnijden,
    flappen: [
      {
        naad: "achter-links",
        vorm: [
          { x: 0, y: rand },
          { x: STROOK_OVERLAP, y: rand },
          { x: STROOK_OVERLAP, y: rib },
          { x: 0, y: rib },
        ],
      },
    ],
    looprichting: "y",
  });
  if (sneden.length) strook.sneden = sneden.map((l) => ({ van: { x: l.van.x, y: l.van.y }, naar: { x: l.naar.x, y: l.naar.y } }));
  if (onder === "verborgen") return [strook];
  // H2: losse bodem 1 mm kleiner rondom, op de grootste maat (F5)
  return [strook, bouwBodem(laag, "strook", Math.max(wanden[0], wanden[2]), Math.max(wanden[1], wanden[3]))];
}

/** H2 stuk per stuk met een eigen maat per wand (F5). Zonder verschil precies `bouwStukPerStuk`. */
export function stukPerStuk(laag: Laag, Lo: number, Wo: number, m: Maat, wanden?: Wandmaten): Uitslagdeel[] {
  if (!wanden || wanden.every((w, i) => w === [Lo, Wo, Lo, Wo][i])) return bouwStukPerStuk(laag, Lo, Wo, m);
  const [achter, rechts, voor, links] = wanden;
  const a = bouwStukPerStuk(laag, achter, links, m);
  const b = bouwStukPerStuk(laag, voor, rechts, m);
  const bodem = bouwStukPerStuk(laag, Math.max(achter, voor), Math.max(links, rechts), m)[4]!;
  return [a[0]!, b[1]!, a[2]!, b[3]!, bodem];
}

/**
 * H15.3 wand-3 (dekselbak O3): één strook om de 3 wanden. Lengte 2(Wd + t) + (Ld + 2t) + 2 × 2 overmaat
 * (aan de rugkant na drogen gelijk snijden); hoogte (Hd + t) + o. De bovenrand zit onder K3: geen omslag.
 * De onderrand slaat o naar binnen om, met een V-inkeping bij de twee hoeken (H3).
 */
export function wand3(laag: Laag, Ld: number, Wd: number, Hd: number, t: number, o: number): Uitslagdeel {
  const zij = Wd + t;
  const voor = Ld + 2 * t;
  const lengte = 2 * zij + voor + 2 * OVERMAAT;
  const vouw = Hd + t;
  const eind = vouw + o;
  const hoeken = [OVERMAAT + zij, OVERMAAT + zij + voor];
  const contour: Punt[] = [{ x: 0, y: 0 }, { x: lengte, y: 0 }, { x: lengte, y: eind }];
  for (const hx of [...hoeken].reverse()) {
    contour.push({ x: hx + t, y: eind }, { x: hx + t, y: vouw + t }, { x: hx, y: vouw }, { x: hx - t, y: vouw + t }, { x: hx - t, y: eind });
  }
  contour.push({ x: 0, y: eind });
  return normaliseer({
    naam: "wand3",
    laag,
    methode: "strook",
    contour: zonderDubbel(contour),
    vouwlijnen: [{ van: { x: 0, y: vouw }, naar: { x: lengte, y: vouw } }, ...hoeken.map((hx) => ({ van: { x: hx, y: 0 }, naar: { x: hx, y: vouw } }))],
    naDrogenSnijden: [
      { van: { x: OVERMAAT, y: 0 }, naar: { x: OVERMAAT, y: eind } },
      { van: { x: lengte - OVERMAAT, y: 0 }, naar: { x: lengte - OVERMAAT, y: eind } },
    ],
    flappen: [],
    looprichting: "y",
  });
}

/**
 * H15.3 binnen-kruis: bodem Li × Wi + 4 armen Hi − o + 2 hoog (2 mm over de omslag, zoals H4), lange
 * armen met zijflap, geen omslag. H2 punt 5: zonder arm aan de open kant (dekselbak O3).
 */
export function binnenKruis(laag: Laag, Li: number, Wi: number, Hi: number, o: number, f: number, zonderArm?: "achter"): Uitslagdeel {
  const m: Maat = { Ho: Hi - o + 2, t: 0, o: 0, f, omslag: false };
  if (!zonderArm) return { ...bouwKruis(laag, Li, Wi, m), naam: "binnenkruis" };
  const A = m.Ho;
  const armen: Arm[] = [
    { oorsprong: { x: A + Li, y: A }, eu: { x: 0, y: 1 }, ev: { x: 1, y: 0 }, w: Wi },
    { oorsprong: { x: A + Li, y: A + Wi }, eu: { x: -1, y: 0 }, ev: { x: 0, y: 1 }, w: Li, flapLinks: "voor-rechts", flapRechts: "voor-links" },
    { oorsprong: { x: A, y: A + Wi }, eu: { x: 0, y: -1 }, ev: { x: -1, y: 0 }, w: Wi },
  ];
  const hoeken = [{ x: A, y: A }, { x: A + Li, y: A }, { x: A + Li, y: A + Wi }, { x: A, y: A + Wi }];
  return normaliseer({
    naam: "binnenkruis",
    laag,
    methode: "kruis",
    contour: zonderDubbel(armen.flatMap((a) => armOmtrek(a, m))),
    vouwlijnen: [
      { van: hoeken[1]!, naar: hoeken[2]! },
      { van: hoeken[2]!, naar: hoeken[3]! },
      { van: hoeken[3]!, naar: hoeken[0]! },
      ...armen.flatMap((a) => armVouwen(a, m)),
    ],
    hulpvouwen: armen.flatMap((a) => armHulpvouwen(a, m)),
    naDrogenSnijden: [],
    flappen: armen.flatMap((a) => armFlappen(a, m)),
    looprichting: "y",
  });
}

/** Rechthoek met vouwlijnen; voor spiegels, schotpapier, opleg en binnenscharnieren. */
function vlakDeel(laag: Laag, naam: string, b: number, h: number, vouwlijnen: Lijn[], looprichting: "x" | "y" | null): Uitslagdeel {
  return normaliseer({ naam, laag, methode: "rechthoek", contour: rechthoek(b, h), vouwlijnen, naDrogenSnijden: [], flappen: [], looprichting });
}

/** H2.1: spiegel per plaat = plaat − 2 rondom; looprichting evenwijdig aan de scharnieren (de plaatlengte). */
export function spiegel(laag: Laag, lengte: number, breedte: number): Uitslagdeel {
  return vlakDeel(laag, "spiegel", lengte - 4, breedte - 4, [], "x");
}

/** H2.1, BB8: binnenscharnier van linnen, breedte g + 2 × 10, over de lengte van de plaat − 2 rondom. */
export function binnenscharnier(laag: Laag, lengte: number, g: number): Uitslagdeel {
  return vlakDeel(laag, "scharnier", lengte - 4, g + 2 * STROOK_PER_KANT, [], "x");
}

/** H11.2: schotpapier (lengte + 2 × 8) × (2 × hs + t): flappen van 8 op de wanden, vouw over de bovenrand. */
export function schotpapier(laag: Laag, lengte: number, breedte: number, t: number): Uitslagdeel {
  const hs = (breedte - t) / 2;
  return vlakDeel(
    laag,
    "schot",
    lengte,
    breedte,
    [
      { van: { x: 8, y: 0 }, naar: { x: 8, y: breedte } },
      { van: { x: lengte - 8, y: 0 }, naar: { x: lengte - 8, y: breedte } },
      { van: { x: 0, y: hs }, naar: { x: lengte, y: hs } },
    ],
    "y",
  );
}

/**
 * H18.6, VK1–VK3 (plan 0.6.1, N33, variant B): de kraag van de veelhoekbak in één stuk papier. Het papier ligt buiten
 * en is het scharnier: n kraagdelen (breedte w) met de buitenkant op het papier, spleet g (= 2t · tan(180°/n) bij
 * strook) ertussen; lengte n · (w + g) + 15 (overlap). Hoogte: kraaghoogte buiten + t (bovenrand) + kraaghoogte binnen
 * − 2. Vouwlijnen: één per hoek over de buitenhoogte (n − 1) en de bovenrand (twee). Binnen is de omtrek kleiner: per
 * hoek een V-inkeping op de bovenrand en daaronder een strook van g breed eruit.
 */
export function veelhoekKraagPapier(laag: Laag, n: number, w: number, g: number, kh: number, t: number): Uitslagdeel {
  const stap = w + g;
  const L = n * stap + 15;
  const yb = kh;
  const yi = kh + t;
  const H = kh + t + kh - 2;
  const eindBinnen = (n - 1) * stap + w;
  const contour: Punt[] = [
    { x: 0, y: 0 },
    { x: L, y: 0 },
    { x: L, y: yb },
    { x: eindBinnen, y: yb },
    { x: eindBinnen, y: H },
  ];
  // de hoeken van rechts naar links: V-inkeping in de bovenrand en de strook g eruit
  for (let i = n - 2; i >= 0; i--) {
    const begin = i * stap + w;
    const eind = begin + g;
    if (g > 1e-9) contour.push({ x: eind, y: H }, { x: eind, y: yi }, { x: (begin + eind) / 2, y: yb }, { x: begin, y: yi }, { x: begin, y: H });
  }
  contour.push({ x: 0, y: H });
  const vouwlijnen: Lijn[] = [
    { van: { x: 0, y: yb }, naar: { x: L, y: yb } },
    ...Array.from({ length: n - 1 }, (_, i) => {
      const x = i * stap + w + g / 2;
      return { van: { x, y: 0 }, naar: { x, y: yb } };
    }),
  ];
  return normaliseer({
    naam: "kraag",
    laag,
    methode: "strook",
    contour,
    vouwlijnen,
    hulpvouwen: [{ van: { x: 0, y: yi }, naar: { x: eindBinnen, y: yi } }],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: "y",
  });
}

/**
 * H20.9, 6.1 (plan 0.6.1): papier om een legplank: boven, over de voorrand (dikte t) en onder; de zijkanten en de
 * achterkant blijven vrij (tegen de wanden). Breedte = plaatlengte − 2 (1 mm vrij aan elke wand).
 */
export function legplankPapier(laag: Laag, lengte: number, diepte: number, t: number): Uitslagdeel {
  const h = 2 * diepte + t;
  return vlakDeel(
    laag,
    "legplank",
    lengte - 2,
    h,
    [
      { van: { x: 0, y: diepte }, naar: { x: lengte - 2, y: diepte } },
      { van: { x: 0, y: diepte + t }, naar: { x: lengte - 2, y: diepte + t } },
    ],
    "x",
  );
}

/**
 * Plaat met omslag rondom en hoeken van 45° (H3, buitenhoek bol: punt t buiten het hoekpunt van de plaat).
 * BK2: frontplaat, omslag 12; BK3: vrije plaat, omslag 15.
 */
export function plaatMetOmslag(laag: Laag, naam: string, lengte: number, breedte: number, omslag: number, t: number): Uitslagdeel {
  const B = lengte + 2 * omslag;
  const H = breedte + 2 * omslag;
  const k = Math.max(0, 2 * (omslag - t));
  const contour: Punt[] = [
    { x: k, y: 0 }, { x: B - k, y: 0 },
    { x: B, y: k }, { x: B, y: H - k },
    { x: B - k, y: H }, { x: k, y: H },
    { x: 0, y: H - k }, { x: 0, y: k },
  ];
  const d = omslag;
  return normaliseer({
    naam,
    laag,
    methode: "rechthoek",
    contour,
    vouwlijnen: [
      { van: { x: d, y: d }, naar: { x: B - d, y: d } },
      { van: { x: B - d, y: d }, naar: { x: B - d, y: H - d } },
      { van: { x: B - d, y: H - d }, naar: { x: d, y: H - d } },
      { van: { x: d, y: H - d }, naar: { x: d, y: d } },
    ],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: null,
  });
}

/** BK2 zonder frontplaat: opleg = front − 1 rondom. */
export function opleg(laag: Laag, lengte: number, hoogte: number): Uitslagdeel {
  return vlakDeel(laag, "opleg", lengte - 2, hoogte - 2, [], "y");
}

/** Linnen zonder bord (chitsu B, stofklep) of een los rechthoekig stuk. */
export function rechthoekDeel(laag: Laag, naam: string, b: number, h: number): Uitslagdeel {
  return vlakDeel(laag, naam, b, h, [], "y");
}
