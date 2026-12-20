// H27.27, BE1–BE5 (bouwplan 0.9, ronde 0.9.3 "vrije vorm", versie 0.9.4): het plateau van grijsbord met een bed. 1, 2 of
// 3 lagen grijsbord op elkaar gelijmd, op steunen rondom (zoals de valse bodem, VZ2), in een cel van de doos met een
// vloer (V372, V387). Bed: de onderste laag is vol; door: alle lagen hebben het gat (BE2). Het gat volgt het voorwerp
// (VV1, VV2); de bekleding volgt VV3 (BE4). De maten komen hier vandaan; cellen.ts en modules.ts rekenen niet dubbel.
// Geen DOM. Alle maten in mm.
import { rondKarton } from "../../afronden";
import { vlak, type Blokzijde } from "../../bekleding/vlakken";
import type { Gat } from "../../bouwstenen/karton";
import { OPENING, vrijeOpeningFlap, vrijGatBlokken } from "../../bouwstenen/opening";
import { UITSNEDE, uitsnedeVanVoorwerp, type Uitsnede, type Voorwerp } from "../../bouwstenen/uitsnede";
import { BOOG_VV2, omtrekVan, verschuifOmtrek, type Vorm } from "../../bouwstenen/vorm";
import { blokTussen, type Vec3 } from "../../ruimte";
import type { Plateau } from "../boom";
import { DEK_PAS, STANDAARD_PASREGELS } from "../pasregels";
import { INZET } from "../../bouwstenen/inzet";
import type { ModuleDelen } from "./gedeeld";

/** De groep van de blokken van een plateau (kleur, keuze in 3D). */
export const GROEP_PLATEAU = "plateau";

/**
 * H27.27, BE1, BE3, BE4, V373: de getallen van het plateau.
 * - `spleet`: BE1, DK6: 1,0 per zijde tussen de beklede plaat en de wand (zoals een dekseltje, MS5).
 * - `speling`: BE3, V373: de speling rond het voorwerp per zijde, standaard 1,0 (IZ5), vrij te geven (B15).
 * - `vrij`: BE3, V373: het voorwerp 3 onder de bovenkant (IZ7).
 * - `bovenrand`: BE3: het plateau ten hoogste 1,0 onder de bovenkant van de cel (MS3).
 * - `minSteun`: BE3: een steun lager dan 5 vervalt (het plateau ligt op de vloer).
 * - `rand`: BE2, OP3: het gat ten minste 8 van de rand (V379, `plateauGat`).
 * - `bedvel`: BE4: het bedvel 1 binnen de beklede rand van het gat.
 */
export const PLATEAU_REGELS = { spleet: DEK_PAS.dekseltje, speling: UITSNEDE.spelingVoorwerp, vrij: INZET.vrij, bovenrand: STANDAARD_PASREGELS.bovenrand, minSteun: 5, rand: OPENING.rand, bedvel: 1 } as const;

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** De maat van een plaat: karton, exact en naar beneden op 0,5. */
export interface PlateauPlaat {
  lengte: number;
  breedte: number;
  exact: { lengte: number; breedte: number };
}

/** BE4: het bedvel: de maat (de omvattende rechthoek, naar beneden op 0,5) en de vorm (de omtrek in de assen van het vel). */
export interface PlateauBedvel extends PlateauPlaat {
  omtrek: [number, number][];
}

/** H27.27, BE1, DK6: de plaat = de netto maat van de cel − 2 × 1,0 − 2p, naar beneden op 0,5; alle lagen even groot. */
export function plateauPlaat(vlak: { lengte: number; breedte: number }, p: number): PlateauPlaat {
  const exact = { lengte: r6(vlak.lengte - 2 * PLATEAU_REGELS.spleet - 2 * p), breedte: r6(vlak.breedte - 2 * PLATEAU_REGELS.spleet - 2 * p) };
  return { lengte: rondKarton(exact.lengte, "in"), breedte: rondKarton(exact.breedte, "in"), exact };
}

/** Het gat in de plaat (karton): de omvattende rechthoek (x, y vanaf de hoek linksvoor, OP5, V380), de vorm en de omtrek (VV2). */
export type PlateauGat = Gat & { vorm: Vorm; omtrek: [number, number][] };

/** H27.27, BE1–BE4: de maten van een plateau in zijn cel. */
export interface PlateauMaten {
  type: Plateau["type"];
  lagen: Plateau["lagen"];
  plaat: PlateauPlaat;
  /** BE3: de speling rond het voorwerp per zijde. */
  speling: number;
  /** BE3: de hoogte van het voorwerp (zonder voorwerp 0). */
  h: number;
  /** BE3: de hoogte van de cel (onder een richel: tot de richel, DR3). */
  Hc: number;
  /** BE2, BE3: het gat (karton); ontbreekt = geen gat (alle lagen vol). */
  gat?: PlateauGat;
  /** BE2, OP3: de kleinste afstand van het gat tot de rand van de plaat. */
  gatRand?: number;
  /** BE2: het aantal lagen met een gat (bed: n − 1; door: n; zonder gat: 0). */
  metGat: number;
  /** BE3: de diepte van het bed = het aantal lagen met een gat × t. */
  diepte: number;
  /** BE3: de bovenkant die de regel vraagt (vóór het afronden van de steun). */
  doel: number;
  /** BE3: de steun exact (doel − p − (n × t + 2p)). */
  steunExact: number;
  /** BE3: de steun, naar beneden op 0,5; 0 = vervalt (lager dan 5: het plateau ligt op de vloer). */
  steun: number;
  /** BE3: de echte bovenkant van het beklede plateau boven de vloer van de cel. */
  P: number;
  /**
   * BE4: het bedvel op de bodem van het bed (alleen bed met een gat): het gat − 2p − 2 × 1, naar beneden op 0,5. De vorm
   * van het gat, naar binnen verschoven (voorstel bij BE4: zo ligt ook een cirkel of een afgeronde hoek op de bodem).
   */
  bedvel?: PlateauBedvel;
}

/** BE3, V373: de speling: die van het plateau (B15), anders die van de uitsnede (IZ5), anders 1,0. */
export const plateauSpeling = (bron: Plateau): number => bron.speling?.waarde ?? bron.uitsnede?.speling ?? PLATEAU_REGELS.speling;

/**
 * H27.27, BE3, V373: de vorm van het gat in het karton. Volgt de uitsnede het voorwerp (IZ5: een voorwerp en een
 * speling), dan is het gat het voorwerp + 2 × speling + 2p, naar boven op 0,5 (het papier gaat erin); een veelhoek wordt
 * naar die maat geschaald. Anders is de uitsnede zelf het gat in het karton. x en y: het midden, vanaf de hoek linksvoor
 * van de plaat (V380).
 */
export function plateauGatVorm(bron: Plateau, p: number): Vorm | undefined {
  const u = bron.uitsnede;
  if (!u) return undefined;
  const volgt = !!u.voorwerp && u.speling !== undefined;
  const s = plateauSpeling(bron);
  const l = volgt ? rondKarton(u.voorwerp!.l + 2 * s + 2 * p, "om") : u.l;
  const b = volgt ? rondKarton(u.voorwerp!.b + 2 * s + 2 * p, "om") : u.b;
  const punten = u.punten && volgt ? u.punten.map(([x, y]) => [r6((x * l) / u.l), r6((y * b) / u.b)] as [number, number]) : u.punten;
  return { vorm: u.vorm, x: u.x, y: u.y, l, b, ...(u.straal !== undefined ? { straal: u.straal } : {}), ...(punten ? { punten: punten.map(([x, y]) => [x, y] as [number, number]) } : {}), ...(u.draai ? { draai: u.draai } : {}), ...(u.bron ? { bron: u.bron } : {}) };
}

/** VV2: de oppervlakte van een omtrek (de schoenveterformule). */
const oppervlak = (q: readonly [number, number][]): number => Math.abs(q.reduce((s, a, i) => s + a[0] * q[(i + 1) % q.length]![1] - q[(i + 1) % q.length]![0] * a[1], 0)) / 2;

/** BE2, VV2: het gat in de plaat: de omtrek (VV2) en de omvattende rechthoek. Een omtrek zonder oppervlak is geen gat (zoals OP3, VV2 bij een vrij gat). */
function gatVan(vorm: Vorm): PlateauGat | undefined {
  if (!(vorm.l > 0) || !(vorm.b > 0)) return undefined;
  const omtrek = omtrekVan(vorm, BOOG_VV2).map(([x, y]) => [r6(x), r6(y)] as [number, number]);
  if (omtrek.length < 3 || oppervlak(omtrek) < 1e-6) return undefined;
  const xs = omtrek.map((q) => q[0]);
  const ys = omtrek.map((q) => q[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, l: r6(Math.max(...xs) - x), b: r6(Math.max(...ys) - y), vorm, omtrek };
}

/**
 * H27.27, BE1–BE4 (V373, V382): de maten van een plateau in een cel van `vlak` (netto lengte × breedte) en hoogte `Hc`.
 * Bovenkant P: door = min(h + 3; Hc − 1,0); bed = min(Hc − 1,0; Hc − 3 − h + diepte). Steun = P − p − (n × t + 2p),
 * naar beneden op 0,5; lager dan 5 vervalt de steun (het plateau op de vloer). Daarna de echte P (BE3, V382: de bodem van
 * het bed ligt op P − diepte).
 */
export function plateauMaten(bron: Plateau, vlak: { lengte: number; breedte: number }, Hc: number, t: number, p: number): PlateauMaten {
  const R = PLATEAU_REGELS;
  const plaat = plateauPlaat(vlak, p);
  const vorm = plateauGatVorm(bron, p);
  // BE2, VV2: een uitsnede zonder oppervlak (uit een bestand) is geen gat: alle lagen vol
  const gat = vorm ? gatVan(vorm) : undefined;
  const n = bron.lagen;
  // BE2: bed: de onderste laag is vol; door: alle lagen hebben het gat
  const metGat = gat ? (bron.type === "bed" ? Math.max(0, n - 1) : n) : 0;
  const diepte = r6(metGat * t);
  const h = bron.uitsnede?.voorwerp?.h ?? 0;
  const dik = n * t + 2 * p;
  // BE3: de bovenkant die de regel vraagt
  const doel = r6(bron.type === "door" ? Math.min(h + R.vrij, Hc - R.bovenrand) : Math.min(Hc - R.bovenrand, Hc - R.vrij - h + diepte));
  const steunExact = r6(doel - p - dik);
  const afgerond = rondKarton(steunExact, "in");
  // BE3: een steun lager dan 5 vervalt: het plateau ligt op de vloer
  const steun = afgerond < R.minSteun - 1e-9 ? 0 : afgerond;
  const P = r6(steun > 0 ? steun + p + dik : dik);
  const gatRand = gat ? r6(Math.min(gat.x, gat.y, plaat.lengte - gat.x - gat.l, plaat.breedte - gat.y - gat.b)) : undefined;
  // BE4: het bedvel: het gat − 2p − 2 × 1, naar beneden op 0,5 (in de assen van de plaat)
  const bedvel = gat && bron.type === "bed" && metGat > 0 ? bedvelVan(gat, p) : undefined;
  return {
    type: bron.type,
    lagen: n,
    plaat,
    speling: plateauSpeling(bron),
    h,
    Hc,
    ...(gat ? { gat, gatRand } : {}),
    metGat,
    diepte,
    doel,
    steunExact,
    steun,
    P,
    ...(bedvel ? { bedvel } : {}),
  };
}

/**
 * H27.27, BE3, V403: is het voorwerp te hoog (`plateauHoog`)? Door: het voorwerp staat op de vloer: h > Hc − 3. Bed: met de
 * echte bovenkant P (ook als de steun vervalt en het plateau op de vloer ligt): de bovenkant van het voorwerp
 * P − diepte + h (V382) hoger dan Hc − 3. Zonder voorwerp (h = 0) de grens van door (er is geen voorwerp dat uitsteekt).
 * V410: ook als de echte bovenkant P zelf hoger komt dan Hc − 1,0 (BE3), bij elk type, ook zonder voorwerp (een lage
 * cel waar de steun vervalt en het plateau op de vloer ligt).
 */
export function plateauTeHoog(m: PlateauMaten, eps = 1e-9): boolean {
  // V410, BE3: het plateau ten hoogste 1,0 onder de bovenkant van de cel (met een steun ligt P nooit boven het doel)
  if (m.P > m.Hc - PLATEAU_REGELS.bovenrand + eps) return true;
  const grens = m.Hc - PLATEAU_REGELS.vrij + eps;
  if (m.h > grens) return true;
  // V403: bij een bed met een voorwerp de echte bovenkant P (een vervallen steun legt het plateau hoger dan het doel)
  return m.type === "bed" && m.h > 0 && m.P - m.diepte + m.h > grens;
}

/**
 * BE4: het bedvel: het gat − 2p − 2 × 1 (de omvattende rechthoek), naar beneden op 0,5. De vorm: de omtrek van het gat,
 * naar binnen verschoven met p + 1 en met de helft van het grootste stuk dat het afronden afneemt (zo past de vorm in de
 * afgeronde maat; bij een rechthoek precies). In de assen van het vel (x langs de lengte van de plaat, y langs de breedte),
 * midden in de afgeronde maat.
 */
function bedvelVan(gat: PlateauGat, p: number): PlateauBedvel {
  const exact = { lengte: r6(gat.l - 2 * p - 2 * PLATEAU_REGELS.bedvel), breedte: r6(gat.b - 2 * p - 2 * PLATEAU_REGELS.bedvel) };
  const lengte = rondKarton(exact.lengte, "in");
  const breedte = rondKarton(exact.breedte, "in");
  const extra = Math.max(exact.lengte - lengte, exact.breedte - breedte) / 2;
  const vorm = verschuifOmtrek(gat.omtrek, -(p + PLATEAU_REGELS.bedvel + extra));
  const xs = vorm.map((q) => q[0]);
  const ys = vorm.map((q) => q[1]);
  const dx = lengte / 2 - (Math.min(...xs) + Math.max(...xs)) / 2;
  const dy = breedte / 2 - (Math.min(...ys) + Math.max(...ys)) / 2;
  return { lengte, breedte, exact, omtrek: vorm.map(([x, y]) => [r6(x + dx), r6(y + dy)] as [number, number]) };
}

/**
 * H27.27, BE4, VV3, V383: de flap rondom het gat. Bed: diepte + o, ten hoogste de helft van de kleinste zijde (V33).
 * Door: n × t + o, ten hoogste de helft van de kleinste zijde en n × t + de kleinste afstand tot de rand − 1 (V44).
 */
export function plateauFlap(m: PlateauMaten, t: number, o: number): number | undefined {
  if (!m.gat || m.metGat === 0) return undefined;
  const kleinste = Math.min(m.gat.vorm.l, m.gat.vorm.b);
  return m.type === "bed" ? vrijeOpeningFlap(kleinste, t, o, undefined, m.diepte) : vrijeOpeningFlap(kleinste, t, o, m.gatRand, m.lagen * t);
}

/**
 * H27.27, BE2, V380 (het gereedschap): een uitsnede voor het voorwerp, midden in de plaat (open, IZ5: het voorwerp +
 * 2 × speling), met de lange zijde van het voorwerp langs de lange zijde van de plaat (voorstel: draai 90°).
 */
export function plateauUitsnede(v: Voorwerp, plaat: { lengte: number; breedte: number }, speling: number = PLATEAU_REGELS.speling): Uitsnede {
  const u = uitsnedeVanVoorwerp(v, { x: r6(plaat.lengte / 2), y: r6(plaat.breedte / 2) }, "open", speling);
  const dwars = v.l >= v.b !== plaat.lengte >= plaat.breedte && Math.abs(v.l - v.b) > 1e-9;
  return dwars ? { ...u, draai: 90 } : u;
}

/** H27.27, BE1: een plateau in zijn cel: de maten en de hoek linksachter van de plaat in de ruimte (x langs de lengte, y langs de breedte). */
export interface PlateauInCel {
  bron: Plateau;
  maten: PlateauMaten;
  x: number;
  y: number;
}

/** H27.27, BE1: het plateau midden in de netto ruimte van zijn cel; Hc = de hoogte van de cel (onder een richel tot de richel, DR3). */
export function plateauInCel(bron: Plateau, cel: { x: number; y: number; netto: { lengte: number; breedte: number; hoogte: number }; moduleHoogte?: number }, t: number, p: number): PlateauInCel {
  const maten = plateauMaten(bron, cel.netto, cel.moduleHoogte ?? cel.netto.hoogte, t, p);
  return { bron, maten, x: r6(cel.x + (cel.netto.lengte - maten.plaat.lengte) / 2), y: r6(cel.y + (cel.netto.breedte - maten.plaat.breedte) / 2) };
}

/** Stap 1 van bouwModules: een cel met een plateau (alleen in de doos, V387). */
export interface PlateauCelPlaats {
  cel: { pad: string; niveau: number; vloer: number; plateau?: PlateauInCel };
  vak: number;
  oorsprong: Vec3;
  gast: number;
}

/** H27.27, BE1–BE5: gelijke plateaus bij dezelfde gastheer zijn één soort (één onderdeel, hun stappen samen, × n). */
export interface PlateauSoort {
  /** Het onderdeel: "plateau" (één soort), anders met een nummer. */
  id: string;
  gastheer: string;
  type: Plateau["type"];
  lagen: Plateau["lagen"];
  /** De codes in de stuklijst: de volle laag (bed, PV#) en de laag met het gat (PG#). */
  codes: { vol?: string; gat?: string };
  maten: PlateauMaten;
  /** TS4: het vak en het niveau (vanaf 1); `steunen`: het onderdeel van de steunen rondom (vervalt: geen). */
  exemplaren: { pad: string; vak: number; niveau: number; blokken: string[]; steunen?: string }[];
}

/** BE5, VZ2, V372: het onderdeel van de steunen rondom van een plateau: "steunen.plateau.<gastheer>.<vak>.<niveau>". */
export const plateauSteunenId = (gastheer: string, vak: number, niveau: number): string => `steunen.plateau.${gastheer}.${vak}.${niveau}`;

/**
 * H27.27, BE1–BE5 (V386, V387): de plateaus in de cellen. Per laag een blok (x langs de lengte, z langs de breedte); een
 * laag met het gat is één plaat uit bolle stukken rond de omtrek (VV4, V386). Het karton: PV# (vol) en PG# (met gat).
 * De bekleding aan beide zijden (DK9): boven met de omslag n × t + o en het gat (VV3, met de diepte: BE4), het bedvel
 * (bed) en de onderzijde (een spiegel 2 binnen de rand; door: met een gat 1 groter rondom, zoals VN3 en V367). Het
 * plateau ligt los op de steunen en gaat recht omhoog uit de cel (zoals de inzet en de valse bodem).
 */
export function bouwPlateaus(cellen: PlateauCelPlaats[], uit: ModuleDelen, gastId: (g: number) => string, t: number, p: number, om: number): void {
  if (cellen.length === 0) return;
  const soorten: { sleutel: string; cellen: PlateauCelPlaats[] }[] = [];
  for (const c of cellen) {
    const m = c.cel.plateau!.maten;
    // BE3, BE5: een andere steun of bovenkant P is een andere soort (een eigen onderdeel en een eigen stap: {h} en {P})
    const sleutel = JSON.stringify([c.gast, m.type, m.lagen, m.plaat, m.gat?.vorm ?? null, m.steun, m.P]);
    const s = soorten.find((x) => x.sleutel === sleutel);
    if (s) s.cellen.push(c);
    else soorten.push({ sleutel, cellen: [c] });
  }
  const plan: PlateauSoort[] = [];
  soorten.forEach((s, k) => {
    const nr = k + 1;
    const id = soorten.length > 1 ? `plateau${nr}` : "plateau";
    const eerste = s.cellen[0]!.cel.plateau!;
    const m = eerste.maten;
    const L = m.plaat.lengte;
    const B = m.plaat.breedte;
    const n = m.lagen;
    // (een gat dat buiten de plaat steekt, wordt niet gebouwd: het kader plateauGat meldt het, MR22)
    const gat = m.gat && m.gatRand! > 1e-9 ? m.gat : undefined;
    const metGat = gat ? m.metGat : 0;
    const vol = n - metGat;
    const codes = { ...(vol > 0 ? { vol: `PV${nr}` } : {}), ...(metGat > 0 ? { gat: `PG${nr}` } : {}) };
    const gastheer = gastId(s.cellen[0]!.gast);
    const soort: PlateauSoort = { id, gastheer, type: m.type, lagen: n, codes, maten: m, exemplaren: [] };
    s.cellen.forEach((c, e) => {
      const pl = c.cel.plateau!;
      const o = c.oorsprong;
      const x0 = o[0] + pl.x;
      const z0 = o[2] + pl.y;
      // BE3: de plaat ligt op de beklede steunen (de steun + zijn papier + het papier van de onderzijde), of op de vloer
      const y0 = r6(o[1] + c.cel.vloer + (pl.maten.steun > 0 ? pl.maten.steun + 2 * p : p));
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const ids: string[][] = [];
      for (let laag = 1; laag <= n; laag++) {
        const metHetGat = laag > vol;
        const code = metHetGat ? codes.gat! : codes.vol!;
        const b = blokTussen(`${id}.laag${laag}${sfx}`, code, GROEP_PLATEAU, [x0, r6(y0 + (laag - 1) * t), z0], [x0 + L, r6(y0 + laag * t), z0 + B]);
        // VV4, V386: de laag met het gat is één plaat uit bolle stukken (x vanaf links, y vanaf de voorrand: z tegen)
        const delen = metHetGat && gat ? vrijGatBlokken(b, [gat], { u: 0, v: 2, vTegen: true }) : [b];
        uit.blokken.push(...delen);
        ids.push(delen.map((x) => x.id));
      }
      const alle = ids.flat();
      const niveau = c.cel.niveau + 1;
      soort.exemplaren.push({ pad: c.cel.pad, vak: c.vak, niveau, blokken: alle, ...(pl.maten.steun > 0 ? { steunen: plateauSteunenId(gastheer, c.vak, niveau) } : {}) });
      // BE5: het plateau ligt los op de steunen: het gaat recht omhoog uit de cel, tot zijn onderkant 5 boven de rand staat
      uit.lades.push({ id: `plateau.${c.cel.pad}`, blokken: alle, richting: [0, 1, 0], afstand: r6(pl.maten.Hc - (y0 - o[1] - c.cel.vloer) + 5), zonderLusje: true, naDeksel: true });
      if (e > 0) return;
      // DK9, BE4: aan beide zijden bekleed (vrij-plaat). Boven: de bovenste laag en de randen van alle lagen
      const zijden: Blokzijde[] = ids.flatMap((lijst, i) => lijst.map((bid) => ({ id: bid, zijde: "buiten" as const, alleen: i === n - 1 ? ["boven", "links", "rechts", "achter", "voor"] : ["links", "rechts", "achter", "voor"] })));
      const dik = n * t;
      // VV3, BE4, V383: het papier gaat in het gat met de flap rondom: bed diepte + o (geen grens V44: de flap ligt op de
      // bodem van het bed); door n × t + o, met V44 (aan de onderkant ligt de flap buiten het gat)
      const bovenGat = gat && metGat > 0 ? { x: gat.x, y: gat.y, l: gat.l, b: gat.b, vorm: gat.vorm, omtrek: gat.omtrek, diepte: m.type === "bed" ? m.diepte : dik, ...(m.type === "bed" ? { zonderRand: true as const } : {}) } : undefined;
      uit.bekleding.push(
        vlak(`${id}.boven`, "binnen", "vrij-plaat", { Lo: L, Wo: dik, Ho: B }, zijden, "plaatBekleden", {
          randen: { boven: "omslag", onder: "omslag" },
          extra: { t: dik, plaat: { lengte: L, breedte: B, omslag: r6(dik + om), ...(bovenGat ? { gat: bovenGat } : {}) } },
        }),
      );
      // BE4: het bedvel op de bodem van het bed (de bovenkant van de volle laag)
      if (m.bedvel && gat && metGat > 0) {
        uit.bekleding.push(
          vlak(`${id}.bedvel`, "binnen", "vrij-plaat", { Lo: m.bedvel.lengte, Wo: t, Ho: m.bedvel.breedte }, ids[0]!.map((bid) => ({ id: bid, zijde: "buiten" as const, alleen: ["boven"] })), "plaatBekleden", {
            extra: { plaat: { lengte: m.bedvel.lengte, breedte: m.bedvel.breedte, omslag: 0, omtrek: m.bedvel.omtrek.map(([x, y]) => [x, y] as [number, number]) } },
          }),
        );
      }
      // DK9, BE4: de onderzijde, een spiegel 2 binnen de rand; door: het gat 1 groter rondom (de flappen eronder, V367)
      const inset = 2;
      const onderGat = gat && m.type === "door" ? spiegelGatVan(gat, inset) : undefined;
      uit.bekleding.push(
        vlak(`${id}.onderzijde`, "binnen", "vrij-plaat", { Lo: L - 2 * inset, Wo: dik, Ho: B - 2 * inset }, ids[0]!.map((bid) => ({ id: bid, zijde: "buiten" as const, alleen: ["onder"] })), "plaatBekleden", {
          extra: { t: dik, plaat: { lengte: L - 2 * inset, breedte: B - 2 * inset, omslag: 0, ...(onderGat ? { gat: onderGat } : {}) } },
        }),
      );
    });
    // BE1: het karton: de volle laag (bed) en de lagen met het gat, × het aantal plateaus van deze soort
    const aantal = s.cellen.length;
    if (codes.vol) uit.karton.push({ code: codes.vol, lengte: L, breedte: B, aantal: vol * aantal, afronding: "in", meetNa: false, exact: { ...m.plaat.exact } });
    if (codes.gat) uit.karton.push({ code: codes.gat, lengte: L, breedte: B, aantal: metGat * aantal, afronding: "in", meetNa: false, exact: { ...m.plaat.exact }, gaten: [{ x: gat!.x, y: gat!.y, l: gat!.l, b: gat!.b, vorm: JSON.parse(JSON.stringify(gat!.vorm)), omtrek: gat!.omtrek.map(([x, y]) => [x, y] as [number, number]) }] });
    plan.push(soort);
  });
  uit.plan.plateaus = plan;
}

/** BE4, VN3, V367: het gat in de onderzijde (door): de omtrek 1 groter rondom, in de assen van het vel (2 binnen de rand). */
function spiegelGatVan(gat: PlateauGat, inset: number): { x: number; y: number; l: number; b: number; omtrek: [number, number][] } {
  const omtrek = verschuifOmtrek(gat.omtrek, 1).map(([x, y]) => [r6(x - inset), r6(y - inset)] as [number, number]);
  const xs = omtrek.map((q) => q[0]);
  const ys = omtrek.map((q) => q[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  return { x, y, l: r6(Math.max(...xs) - x), b: r6(Math.max(...ys) - y), omtrek };
}
