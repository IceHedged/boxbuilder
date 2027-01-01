// H25.6 (plan 0.8, N42): wat elk recept nodig heeft. Een recept maakt van één stap de beelden (data): de zin en het
// beeld komen uit dezelfde handeling (TS2). Geen DOM.
import { GEEN_VORM, vormVan } from "../contract/vormen";
import type { PapierPerVlak } from "../bekleding/papier";
import type { Bekledingsvlak } from "../bekleding/vlakken";
import type { HStap } from "../handleiding";
import { GROEP_LUS } from "../modulair/module/gedeeld";
import { lusBron, lusPlat, lussenBedekt } from "../modulair/lus";
import { GROEP_FOLIE } from "../modulair/module/venster";
/** VN6: de dekking van de folie in de beelden. */
const FOLIE_DEKKING = 0.25;
import type { Ontwerp } from "../ontwerp";
import type { Onderdeel, Samenvoeging } from "../onderdelen";
import { hoekenVan, type Blok3D, type Mat, type Vec3 } from "../ruimte";
import type { TemplateResultaat } from "../templates";
import { vlakkenVan } from "../zicht";
import type { Beeld, BeeldDeel, BeeldPijl, DeelRol, Materiaal, Tekst } from "./handeling";
import { nieuwBeeld } from "./handeling";
import { dot, maal, midden, min, plus } from "./geometrie";
import type { Staat } from "./werkstuk";

// Bouwplan 0.8.5, G1: zie kern/herzien.ts
import { HERZIEN, herzien } from "../herzien";
export { HERZIEN, herzien };

export interface ReceptContext {
  /** KH2b: het werkstuk ligt gekanteld (de kast op zijn rug): de achterwand is onder. */
  gekanteld?: boolean;
  /** KH2b, N49: de kanteling zelf en de blokken rechtop (een scharnier draait om zijn as in de stand rechtop). */
  kantel?: { M: Mat; rechtop: Blok3D[] };
  /** KH2b: het onderdeel ligt al op zijn rug (de vorige stap liet het liggen): geen beeld "Leg … op de achterkant". */
  alGekanteld?: boolean;
  o: Ontwerp;
  r: TemplateResultaat;
  stap: HStap;
  /** WS3: de staat vóór deze stap. */
  voor: Staat;
  onderdelen: Onderdeel[];
  samenvoegingen: Samenvoeging[];
  /** Alle blokken (gesloten stand), met stroken, sluiting en lusjes. */
  alle: Blok3D[];
  vlakken: Bekledingsvlak[];
  papier: PapierPerVlak[];
  /** Het materiaal (papier, linnen) van een vlak, of undefined zonder papier. */
  materiaalVan: (vlak: string, stap: number) => Exclude<Materiaal, { soort: "karton" }> | undefined;
  t: number;
  /** HM3: per onderdeel de onderdelen die er (vóór deze stap) al aan vastzitten, het onderdeel zelf erbij. */
  samen?: Map<string, Set<string>>;
  /** V350 (KT1): per bekledingsvlak het nummer van zijn (eerste) stap. */
  vlakStap?: Map<string, number>;
}

/** Een recept: stap → beelden. Een fout (bijv. geen vrije baan, HM2) is een harde fout. */
export type Recept = (c: ReceptContext) => Beeld[];

/** Bouwt de beelden van een stap op, met de letters in volgorde. */
export class Beelden {
  readonly lijst: Beeld[] = [];
  constructor(private readonly c: ReceptContext, private readonly groep: string) {}
  voeg(x: Partial<Beeld> & Pick<Beeld, "soort" | "zin">): Beeld {
    const b = nieuwBeeld(this.c.stap.nummer, this.lijst.length, { camera: "boven-voor-rechts", groep: this.groep, ...x });
    if (herzien(this.c.r)) b.papierVolgt = true;
    this.lijst.push(b);
    return b;
  }
}

const isStrook = (b: Blok3D) => b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen" || b.groep === "linnenstrook";

/** De delen van een beeld met hun rol; codes alleen op karton. */
export function delenVan(blokken: Blok3D[], rol: (b: Blok3D) => DeelRol): BeeldDeel[] {
  // VN6 (bouwplan 0.8.7): de folie is een doorzichtig vlak: je kijkt erdoor (dekking 0,25)
  // 27.33, HZ4 (0.9.7, V659): een platte lus is haar staande lus in een andere vorm (twee blokken): voor BC10 staat de
  // lus in het beeld (`stukken`, zoals een plaat met een gat, HT1)
  return blokken.map((b) => ({ blok: b, rol: rol(b), ...(b.materiaal === "karton" && !b.volgt && !isStrook(b) && b.groep !== "pen" ? { code: b.code } : {}), ...(b.groep === GROEP_FOLIE ? { dekking: FOLIE_DEKKING } : {}), ...(lusBron(b.id) !== b.id && b.groep === GROEP_LUS ? { stukken: [lusBron(b.id)] } : {}) }));
}

/** HS25, 27.35 MO3: de stukken van één plaat met een eigen omtrek (prisma's op de tafel): de code staat op het stuk met het grootste oppervlak. */
export function plaatMetCode(blokken: Blok3D[]): BeeldDeel[] {
  const opp = (b: Blok3D) => Math.abs((b.prisma?.punten ?? []).reduce((s, [x, y], i, p) => { const [u, v] = p[(i + 1) % p.length]!; return s + x * v - u * y; }, 0));
  const groot = blokken.reduce((a, b) => (opp(b) > opp(a) ? b : a));
  return delenVan(blokken, () => "rest").map(({ code, ...d }) => ({ ...d, ...(d.blok === groot && code ? { code } : {}) }));
}

/**
 * O-097-9 (0.9.7, stap C2; MR20, HZ4, V812): een beeld met de lussen plat van elke losse bak waar in dit beeld iets op
 * ligt (de bak van een hoger niveau, een dekseltje, een dichte klep). `bakken`: per losse bak haar blokken. Zonder zo'n bak
 * hetzelfde beeld (G22).
 */
export function lussenInBeeld(b: Beeld, bakken: readonly (readonly string[])[]): Beeld {
  const plat = lussenBedekt(b.delen.map((d) => d.blok), bakken);
  if (!plat.size) return b;
  const perId = new Map(b.delen.map((d) => [d.blok.id, d.blok]));
  const platVan = new Map([...plat].map((id) => [id, lusPlat(perId.get(id)!, perId.get(perId.get(id)!.volgt!)!)]));
  // (de platte lussen achteraan, zoals `lussenOnderPlat`: anders verandert de tekenvolgorde van de andere delen)
  const delen = [...b.delen.filter((d) => !platVan.has(d.blok.id)), ...b.delen.flatMap((d) => platVan.get(d.blok.id)?.map((blok): BeeldDeel => ({ ...d, blok, stukken: [d.blok.id] })) ?? [])];
  // (beweegt de bak, dan bewegen de twee blokken van haar platte lus mee)
  return { ...b, delen, ...(b.beweging ? { beweging: { ...b.beweging, actie: b.beweging.actie.flatMap((id) => platVan.get(id)?.map((z) => z.id) ?? [id]) } } : {}) };
}

/** TS1: een opsomming van namen: "K1, K2 en K3". */
/**
 * TS1 (plan 0.8.1, P5, O12): vier of meer codes op een rij met dezelfde letters en oplopende nummers (B1, B2, B3, B4)
 * staan als een reeks: "B1–B4". Zo blijft de zin van een veelhoek of een rij vakken binnen 15 woorden.
 */
export function reeksen(namen: string[]): string[] {
  const uit: string[] = [];
  const deel = (s: string) => /^([A-Za-z]+)(\d+)$/.exec(s);
  for (let i = 0; i < namen.length; ) {
    const m = deel(namen[i]!);
    let j = i + 1;
    if (m) {
      while (j < namen.length) {
        const n = deel(namen[j]!);
        if (!n || n[1] !== m[1] || Number(n[2]) !== Number(m[2]) + (j - i)) break;
        j++;
      }
    }
    if (j - i >= 4) uit.push(namen[i] + "–" + namen[j - 1]);
    else uit.push(...namen.slice(i, j));
    i = j;
  }
  return uit;
}

export function opsomming(namen: string[], en = "en"): string {
  const u = reeksen([...new Set(namen)]);
  if (u.length <= 1) return u[0] ?? "";
  return `${u.slice(0, -1).join(", ")} ${en} ${u.at(-1)}`;
}

/** Een zin met waarden. */
export function zin(sleutel: string, waarden: Record<string, string | number> = {}, sleutels?: Record<string, string>): Tekst {
  return { sleutel, waarden, ...(sleutels ? { sleutels } : {}) };
}

/** Getal voor een zin (één decimaal, komma), zoals tk.g. */
export function g(n: number): string {
  return String(Math.round(n * 10) / 10).replace(".", ",");
}

/** BT7: richtlijnen van 2 tot 4 onderste hoeken van het actiedeel naar dezelfde hoeken op het doel. */
export function richtlijnen(begin: Blok3D[], eind: Blok3D[], richting: Vec3): { van: Vec3; naar: Vec3 }[] {
  // de hoeken van de omhulling aan de kant van de beweging
  const h = eind.flatMap(hoekenVan);
  const w = h.map((p) => dot(p, richting));
  const voor = Math.max(...w);
  const kant = h.filter((_, i) => w[i]! > voor - 0.5);
  // 4 uiterste hoeken in het vlak van die kant
  const c = midden(kant);
  const uit: { van: Vec3; naar: Vec3 }[] = [];
  const gekozen: Vec3[] = [];
  for (const p of [...kant].sort((a, b) => Math.hypot(...min(b, c)) - Math.hypot(...min(a, c)))) {
    if (gekozen.some((q) => Math.hypot(...min(p, q)) < 8)) continue;
    gekozen.push(p);
    if (gekozen.length === 4) break;
  }
  const d = min(midden(begin.flatMap(hoekenVan)), midden(h));
  for (const p of gekozen) uit.push({ van: plus(p, d), naar: p });
  return uit;
}

/** De zijvlakken van blokken die van de kijker af wijzen niet; alle zijvlakken met een normaal. */
export function zijvlakMet(b: Blok3D, n: Vec3): number | undefined {
  const v = vlakkenVan(b).find((x) => dot(x.normaal, n) > 0.999);
  return v?.index;
}

export { isStrook, maal };

/**
 * TS3 (W10, STOP 2): de naam van een deel in een zin zoals de tekening hem toont: het id als dat met de code begint
 * (B1, K2), anders de code (bakkentoren: het blok WA2 heet WK op de tekening).
 */
export function naamOpTekening(blokken: readonly { id: string; code: string; toon?: string }[], id: string): string {
  const z = blokken.find((q) => q.id === id);
  // V888 (0.9.7, stap F): een schot met een eigen nummer heet zoals in de stuklijst (SK1a), niet naar zijn id (SK3)
  if (z?.toon) return z.toon;
  if (!z || !z.code || id.startsWith(z.code)) return id;
  // een exemplaar met een volgnummer: L1B2 (code B) → B2
  const nr = new RegExp(`${z.code.replace(/[^\w]/g, "")}(\\d+)$`).exec(id);
  return nr ? `${z.code}${nr[1]}` : z.code;
}

/**
 * KH2b (STOP 2): de pijl van het kantelen. Op de rug leggen: van de bovenrand aan de open kant over de kast heen naar
 * achter en omlaag (de kast kiept achterover). `rechtop`: andersom.
 */
export function kantelPijl(h: { min: readonly number[]; max: readonly number[] }, open: readonly number[], rechtop = false): BeeldPijl {
  const c = [0, 1, 2].map((i) => (h.min[i]! + h.max[i]!) / 2);
  const half = Math.abs(open[0]!) * (h.max[0]! - h.min[0]!) / 2 + Math.abs(open[2]!) * (h.max[2]! - h.min[2]!) / 2;
  const H = h.max[1]! - h.min[1]!;
  const voor: Vec3 = [c[0]! + open[0]! * half, h.max[1]! + 2, c[2]! + open[2]! * half];
  const achter: Vec3 = [c[0]! - open[0]! * (half + 0.5 * H), h.min[1]! + 0.3 * H, c[2]! - open[2]! * (half + 0.5 * H)];
  return rechtop ? { soort: "draai", van: achter, naar: voor, tekst: "90°" } : { soort: "draai", van: voor, naar: achter, tekst: "90°" };
}

/**
 * O-096-79 (V903; W17; vraag 10 i; KH2b): het teken van een deel dat 90° kantelt. `h`: de omhulling zoals het deel in het beeld
 * staat; het kantelt naar `kant` (`van` de open kant af op de rug, en andersom weer rechtop), om de onderrand aan die kant: die rand
 * blijft op de tafel. `na`: de omhulling erna, voorbij die rand: de hoogte wordt de diepte en de diepte de hoogte.
 */
export function kantelTeken(h: { min: readonly number[]; max: readonly number[] }, open: readonly number[], rechtop = false): NonNullable<Beeld["kantel"]> {
  const as = Math.abs(open[0]!) > 0.5 ? 0 : 2;
  const kant = Math.sign(open[as]!) * (rechtop ? 1 : -1);
  const y = h.min[1]!;
  const hoogte = h.max[1]! - y;
  const diepte = h.max[as]! - h.min[as]!;
  const rand = kant > 0 ? h.max[as]! : h.min[as]!;
  const punt = (langs: number, hoog: number, dwars: number): Vec3 => (as === 0 ? [dwars, hoog, langs] : [langs, hoog, dwars]);
  const [a, b] = [h.min[2 - as]!, h.max[2 - as]!];
  return {
    ...(rechtop ? { rechtop: true as const } : {}),
    rand: [punt(a, y, rand), punt(b, y, rand)],
    na: { min: punt(a, y, Math.min(rand, rand + kant * hoogte)), max: punt(b, y + diepte, Math.max(rand, rand + kant * hoogte)) },
  };
}

/**
 * V636 (0.9.6, stap G, blinde lezer): is dit een nieuwe vorm van 0.9.6: de toren, de zwenkdoos of de ladetoren, of een
 * losse romp daarvan (RP5: `losUit`)? Herstel na de blinde lezer in een recept dat ook een gewone doos bouwt, geldt alleen
 * hier: een doos met één romp houdt haar uitvoer (G22).
 */
export const nieuweVorm096 = (c: Pick<ReceptContext, "o" | "r">): boolean => !!c.o.modulair?.losUit || vormVan(c.r) !== GEEN_VORM;
