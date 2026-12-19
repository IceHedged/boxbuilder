// Regeldocument 30.3 (bouwplan 0.8.7, stap J): het venster in een klep, een dekseltje of een dichte bovenkant. VN1–VN6,
// MD25. Geen DOM. De maten in de assen van de plaat: x vanaf de linkerrand, y vanaf de voorrand (zoals OP5: de plaat
// plat op tafel, de onderrand naar de lezer).
import type { Gat } from "../../bouwstenen/karton";
import { gatBlokken, vrijGatBlokken } from "../../bouwstenen/opening";
import { BOOG_VV2, omtrekVan, verschuifOmtrek, verschuivingKan, type Vorm } from "../../bouwstenen/vorm";
import type { Blok3D } from "../../ruimte";
import type { ModuleDelen } from "./gedeeld";
import { klepDeel, magneetRand } from "../../bouwstenen/magneet";
import { dekGreep, LIPJE, knopMaat } from "../grepen";
import type { Dek, DekVenster, Kant } from "../boom";

/**
 * VN2 (voorstel): standaard 20 rondom; rondom ten minste 15; het kleinste venster 20 (V153, zoals OP3). VN5 (voorstel):
 * scharnier, lipje, knop en magneet ten minste 5 van het venster. VN4: de folie 10 groter rondom. VN3 (voorstel): het gat
 * in de spiegel 1 groter per zijde.
 */
export const VENSTER = { rand: 20, minRand: 15, min: 20, afstand: 5, folieRand: 10, spiegelRand: 1 } as const;

/** KP4: het linnen van het scharnier ligt 10 onder de klep (STROOK_PER_KANT). */
const SCHARNIER_ONDER = 10;

/** De vier randen van een venster in de plaat (L × B): de afstand tot de linker-, rechter-, voor- en achterrand. */
export function vensterRanden(v: Pick<Gat, "x" | "y" | "l" | "b">, L: number, B: number): Record<Kant, number> {
  return { links: v.x, rechts: L - v.x - v.l, voor: v.y, achter: B - v.y - v.b };
}

/**
 * VN5: de kleinste rand per zijde van het dek: rondom 15 (VN2); aan de scharnierzijde het linnen (10) + 5; aan de vrije
 * rand het lipje (15 gelijmd) + 5, de knop (midden 15 van de rand, KP: GP4) + de halve doorsnee + 5, de magneet (MG23:
 * het midden op de rand van MG6) + de halve maat + 5. Een dekseltje met een knop in het midden: geen venster (null).
 */
export function vensterMinimum(dek: Pick<Dek, "soort" | "kant" | "greep" | "knop" | "magneet">, vrij: Kant): Record<Kant, number> | null {
  const uit: Record<Kant, number> = { links: VENSTER.minRand, rechts: VENSTER.minRand, voor: VENSTER.minRand, achter: VENSTER.minRand };
  const zet = (k: Kant, x: number) => (uit[k] = Math.max(uit[k], x));
  if (dek.soort === "klep") zet(dek.kant ?? "achter", SCHARNIER_ONDER + VENSTER.afstand);
  if (dek.soort === "vast") return uit;
  const greep = dekGreep(dek.greep);
  if (greep === "lipje") zet(vrij, LIPJE.lijm + VENSTER.afstand);
  if (greep === "knop") {
    // GP4: een dekseltje heeft de knop in het midden: daar past geen venster
    if (dek.soort === "los") return null;
    zet(vrij, LIPJE.vrij + knopMaat(dek.knop).doorsnee / 2 + VENSTER.afstand);
  }
  if (dek.magneet) {
    const m = dek.magneet.magneet;
    const deel = klepDeel({ ...m, paar: dek.magneet.paar } as Parameters<typeof klepDeel>[0]);
    const midden = Math.max(magneetRand(m), magneetRand(deel));
    zet(vrij, midden + Math.max(deel.l, deel.b) / 2 + VENSTER.afstand);
  }
  return uit;
}

/**
 * VN2: het standaardvenster: het dek − 20 rondom (VN5: aan een zijde met een greep of magneet zo ver als nodig, V188).
 * Een dek dat daarvoor te klein is (kleiner dan 20 in een richting): undefined.
 */
export function vensterStandaard(L: number, B: number, minimum?: Record<Kant, number> | null): Pick<Gat, "x" | "y" | "l" | "b"> | undefined {
  if (minimum === null) return undefined;
  const r = (k: Kant) => Math.max(VENSTER.rand, minimum?.[k] ?? 0);
  const l = r6(L - r("links") - r("rechts"));
  const b = r6(B - r("voor") - r("achter"));
  if (l < VENSTER.min - 1e-9 || b < VENSTER.min - 1e-9) return undefined;
  return { x: r("links"), y: r("voor"), l, b };
}

/** De velden van een venster die VN2, VN5 en VV6 toetsen (de vorm is optioneel, G21). */
type VensterMaat = Pick<DekVenster, "x" | "y" | "l" | "b"> & Partial<Pick<DekVenster, "vorm" | "straal" | "punten" | "bron">>;

/**
 * VN2, VN5: waarom een venster niet past: "rand" (kleiner dan 20 of minder dan 15 rondom) of "afstand" (VN5); anders
 * undefined. VV6 (zoals OP3 voor het vrije gat): een venster met een vorm wordt ook getoetst op de omvattende rechthoek
 * van zijn omtrek (VV2): een veelhoek of SVG-vorm wordt niet naar l × b geschaald. Een omtrek van minder dan 3 punten,
 * zonder oppervlak, of waarop het gat in het binnenvel (1 groter rondom, V367) niet kan: "rand".
 */
export function vensterFout(v: VensterMaat, L: number, B: number, minimum: Record<Kant, number> | null): "rand" | "afstand" | undefined {
  const kaders = [{ x: v.x, y: v.y, l: v.l, b: v.b }];
  const vorm = vensterVorm(v);
  if (vorm) {
    const omtrek = omtrekVan(vorm, BOOG_VV2);
    // VV2, V367: geen gat zonder omtrek; het gat in het binnenvel volgt de omtrek 1 naar buiten
    if (omtrek.length < 3 || !verschuivingKan(omtrek, VENSTER.spiegelRand)) return "rand";
    const xs = omtrek.map((q) => q[0]);
    const ys = omtrek.map((q) => q[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    kaders.push({ x, y, l: Math.max(...xs) - x, b: Math.max(...ys) - y });
  }
  for (const k of kaders) {
    const randen = vensterRanden(k, L, B);
    if (k.l < VENSTER.min - 1e-9 || k.b < VENSTER.min - 1e-9 || Object.values(randen).some((x) => x < VENSTER.minRand - 1e-9)) return "rand";
  }
  if (minimum === null) return "afstand";
  for (const k of kaders) {
    const randen = vensterRanden(k, L, B);
    if ((Object.keys(randen) as Kant[]).some((z) => randen[z] < minimum[z] - 1e-9)) return "afstand";
  }
  return undefined;
}

/**
 * H27.27, VV6 (0.9.4): de vorm van een venster (VV1) met het midden in de assen van de plaat (x en y van het venster zijn
 * de hoek van de omvattende rechthoek, V189). Een venster zonder vorm of met de vorm rechthoek: undefined (het venster van
 * VN1–VN4, G22).
 */
export function vensterVorm(v: VensterMaat): Vorm | undefined {
  if (!v.vorm || v.vorm === "rechthoek") return undefined;
  return { vorm: v.vorm, x: r6(v.x + v.l / 2), y: r6(v.y + v.b / 2), l: v.l, b: v.b, ...(v.straal !== undefined ? { straal: v.straal } : {}), ...(v.punten ? { punten: v.punten.map(([a, b]) => [a, b] as [number, number]) } : {}), ...(v.bron ? { bron: v.bron } : {}) };
}

/** VV6, VV3: het gat van een venster in het karton en het bovenvel (de omvattende rechthoek; met een vorm ook de vorm en de omtrek, VV2). */
export function vensterGat(v: DekVenster): Gat {
  const vorm = vensterVorm(v);
  return { x: v.x, y: v.y, l: v.l, b: v.b, ...(vorm ? { vorm } : {}) };
}

/** VV6, VV3: het gat van het venster in het bovenvel: met een vorm ook de omtrek (VV2) in de assen van de plaat. */
export function bovenGat(v: DekVenster): { x: number; y: number; l: number; b: number; vorm?: Vorm; omtrek?: [number, number][] } {
  const vorm = vensterVorm(v);
  return { x: v.x, y: v.y, l: v.l, b: v.b, ...(vorm ? { vorm, omtrek: omtrekVan(vorm, BOOG_VV2) } : {}) };
}

/**
 * VN3: het gat in de spiegel (in de assen van de spiegel, 2 binnen de rand van het dek): 1 groter per zijde. VV6, V367:
 * met een vorm volgt het gat de vorm, 1 groter rondom (verschuifOmtrek +1); x, y, l, b de omvattende rechthoek.
 */
export function spiegelGat(v: DekVenster, inset: number): { x: number; y: number; l: number; b: number; omtrek?: [number, number][] } {
  const s = VENSTER.spiegelRand;
  const vorm = vensterVorm(v);
  if (vorm) {
    const omtrek = verschuifOmtrek(omtrekVan(vorm, BOOG_VV2), s).map(([x, y]) => [r6(x - inset), r6(y - inset)] as [number, number]);
    const xs = omtrek.map((q) => q[0]);
    const ys = omtrek.map((q) => q[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    return { x, y, l: r6(Math.max(...xs) - x), b: r6(Math.max(...ys) - y), omtrek };
  }
  return { x: r6(v.x - s - inset), y: r6(v.y - s - inset), l: r6(v.l + 2 * s), b: r6(v.b + 2 * s) };
}

/** VN4: de folie: het venster + 2 × 10. */
export function folieMaat(v: Pick<Gat, "l" | "b">): { lengte: number; breedte: number } {
  return { lengte: r6(v.l + 2 * VENSTER.folieRand), breedte: r6(v.b + 2 * VENSTER.folieRand) };
}

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** VN6: de folie in 3D: een doorzichtig vlak, 0,05 dik, direct onder het dek (op de flappen van het papier). */
export const FOLIE_DIKTE = 0.05;
/** VN6: de groep van de folie (3D en de beelden tekenen haar doorzichtig; geen dekking, BC2). */
export const GROEP_FOLIE = "folie";

/**
 * VN6, OP7: een dek met een venster in 3D: de plaat in stukken zonder naad (`gatBlokken`, het stuk = het id van de plaat)
 * en, met folie, een doorzichtig vlak eronder dat met het dek meegaat (`volgt`).
 */
export function vensterBlokken(plaat: Blok3D, v: DekVenster): { stukken: Blok3D[]; folie?: Blok3D } {
  // VV6, VV4: een venster met een vorm: de plaat in bolle stukken rond de omtrek (V386); de rechthoek blijft OP7 (G22)
  const stukken = vensterVorm(v) ? vrijGatBlokken(plaat, [vensterGat(v)], { u: 0, v: 2, vTegen: true }) : gatBlokken(plaat, [{ x: v.x, y: v.y, l: v.l, b: v.b }], { u: 0, v: 2, vTegen: true });
  if (!v.folie) return { stukken };
  const f = VENSTER.folieRand;
  const x0 = plaat.min[0] + v.x - f;
  const z1 = plaat.max[2] - v.y + f;
  const z0 = plaat.max[2] - v.y - v.b - f;
  const folie: Blok3D = { id: `folie.${plaat.id}`, code: "folie", groep: GROEP_FOLIE, materiaal: "papier", min: [x0, plaat.min[1] - FOLIE_DIKTE, z0], max: [x0 + v.l + 2 * f, plaat.min[1], z1], volgt: stukken[0]!.id };
  return { stukken, folie };
}

/**
 * VN6, OP7: vervang de plaat door haar stukken (en de folie). Wat de plaat volgde (lipje, knop, linnen) volgt het stuk
 * waarop het ligt; een scharnier of een beweging (dekseltje) neemt alle stukken en de folie mee.
 */
export function vensterSplits(uit: Pick<ModuleDelen, "blokken" | "scharnieren" | "lades" | "linnenScharnieren">, plaat: Blok3D, stukken: Blok3D[], folie?: Blok3D): void {
  const id = plaat.id;
  const ids = [...stukken.map((b) => b.id), ...(folie ? [folie.id] : [])];
  const i = uit.blokken.findIndex((b) => b.id === id);
  uit.blokken.splice(i, 1, ...stukken, ...(folie ? [folie] : []));
  // het stuk onder (of boven) het midden van een blok, langs x en z; anders het eerste
  const stukBij = (b: Pick<Blok3D, "min" | "max">) => {
    const mx = (b.min[0] + b.max[0]) / 2;
    const mz = (b.min[2] + b.max[2]) / 2;
    const raak = (s: Blok3D, x: number, z: number) => x >= s.min[0] - 1e-6 && x <= s.max[0] + 1e-6 && z >= s.min[2] - 1e-6 && z <= s.max[2] + 1e-6;
    // het midden ligt in het gat: het dichtstbijzijnde stuk
    return stukken.find((s) => raak(s, mx, mz)) ?? stukken.reduce((a, s) => (afstand(s, mx, mz) < afstand(a, mx, mz) ? s : a), stukken[0]!);
  };
  for (const b of uit.blokken) if (b.volgt === id) b.volgt = stukBij(b).id;
  for (const s of uit.scharnieren) if (s.blokken.includes(id)) s.blokken = s.blokken.flatMap((x) => (x === id ? ids : [x]));
  for (const l of uit.lades) if (l.blokken.includes(id)) l.blokken = l.blokken.flatMap((x) => (x === id ? ids : [x]));
  for (const s of uit.linnenScharnieren) {
    const k = s.platen.indexOf(id);
    if (k < 0) continue;
    const strook = s.stroken?.find((x) => x.volgt === id) ?? s.stroken?.[k];
    const stuk = strook ? stukBij(strook) : stukken[0]!;
    s.platen = (k === 0 ? [stuk.id, s.platen[1]] : [s.platen[0], stuk.id]) as typeof s.platen;
    for (const x of s.stroken ?? []) if (x.volgt === id) x.volgt = stuk.id;
  }
}

function afstand(s: Blok3D, x: number, z: number): number {
  const dx = Math.max(s.min[0] - x, 0, x - s.max[0]);
  const dz = Math.max(s.min[2] - z, 0, z - s.max[2]);
  return Math.hypot(dx, dz);
}

/** MU42: wat een stuk van de plaat doet als je het sleept: een rand schaalt het venster, een hoek verschuift het. */
export type VensterRand = "links" | "rechts" | "voor" | "achter" | "midden";
// OP7: gatBlokken geeft bij één gat de acht cellen rij voor rij (vanaf de voorrand), van links naar rechts
const RANDEN: readonly VensterRand[] = ["midden", "voor", "midden", "links", "rechts", "midden", "achter", "midden"];

/**
 * MU42 (bouwplan 0.8.7, stap J): het venster en de rand onder een stuk van een plaat met een venster (een klep, een
 * dekseltje of een dichte bovenkant), of null (geen stuk van een venster).
 */
export function vensterGreep(
  plan: { kleppen?: readonly { venster?: DekVenster; exemplaren: readonly { pad: string; blok: string }[] }[]; dekken?: readonly { pad: string; blok: string; venster?: DekVenster }[] },
  blok: { id: string; stuk?: string },
): { pad: string; venster: DekVenster; rand: VensterRand } | null {
  const n = /-g(\d+)$/.exec(blok.id);
  if (!n || !blok.stuk) return null;
  const rand = RANDEN[Number(n[1]) - 1];
  if (!rand) return null;
  for (const k of plan.kleppen ?? []) {
    const x = k.venster ? k.exemplaren.find((e) => e.blok === blok.stuk) : undefined;
    if (x && k.venster) return { pad: x.pad, venster: k.venster, rand };
  }
  const d = (plan.dekken ?? []).find((e) => e.blok === blok.stuk && e.venster);
  return d?.venster ? { pad: d.pad, venster: d.venster, rand } : null;
}

/**
 * MU42: het venster na slepen over dx (wereld-x) en dz (wereld-z, + = naar voren); stap 1 mm, fijn 0,1 mm (zoals de
 * magneet, MG12). x telt vanaf de linkerrand, y vanaf de voorrand van het dek (VN-coördinaten). De kern toetst de maat
 * daarna met pasToe (VN2, VN5).
 */
export function sleepVenster(v: { x: number; y: number; l: number; b: number }, rand: VensterRand, dx: number, dz: number, fijn: boolean): { x: number; y: number; l: number; b: number } {
  const per = fijn ? 10 : 1;
  const op = (w: number) => Math.round(w * per) / per;
  const [ox, oz] = [op(dx), op(dz)];
  const r = (w: number) => Math.round(w * 1000) / 1000;
  switch (rand) {
    case "links":
      return { ...v, x: r(v.x + ox), l: r(v.l - ox) };
    case "rechts":
      return { ...v, l: r(v.l + ox) };
    case "voor":
      return { ...v, y: r(v.y - oz), b: r(v.b + oz) };
    case "achter":
      return { ...v, b: r(v.b - oz) };
    case "midden":
      return { ...v, x: r(v.x + ox), y: r(v.y - oz) };
  }
}
