// H27, 27.35 SA1–SA6, VG1, FA6 (0.9.12, fase F): de kap: twee schalen op de lange randen van de doos. Een schaal is een
// lange wand, een half dak en twee halve kopwanden, met dezelfde opbouw als in H18.3. Dit bestand heeft de maten, de
// weigeringen, het karton, 3D, de bekleding, de sluiting over de naad en het handvat van grijsbord. De beweging en het
// linnen: koppeling/scharnier.ts. Zuivere functies, geen DOM. Alle maten in mm, de hoeken in graden.
import { rondKarton } from "../../kern/afronden";
import { rechthoekDeel } from "../../kern/bekleding/schuin";
import { binnen, buiten, polyVlak, vlak, type Bekledingsvlak } from "../../kern/bekleding/vlakken";
import { plaat, type Gat, type Plaat, type Punt2 } from "../../kern/bouwstenen/karton";
import { bouwSluiting, GRENS, PEN } from "../../kern/bouwstenen/sluiting";
import { NAAD } from "../../kern/deellijn";
import { alleRuimtes, ladeIn, ROMP_TEKEN } from "../../kern/modulair/boom";
import { P, standaardInstellingen, type Ontwerp } from "../../kern/ontwerp";
import { blokTussen, prismaBlok, type Blok3D, type Scharnier, type Vec3 } from "../../kern/ruimte";
import type { LinnenScharnier } from "../../kern/scharnieren";
import type { Linnendeel, SluitingResultaat } from "../../kern/templates/type";
import type { Controlefout } from "./controles";
import { openHoek, SCHARNIER_HOEK, scharnierVlak, schaalScharnier, wandOnder } from "./koppeling/scharnier";
import { HANDVAT_LINNEN as STROOK } from "./kapstappen";
import { KAP_LETTER, KAP_LETTER_SNEDEN } from "./namen";
import { geenTrapOp, kinderenVan, opbouwVan, schalenOp, type KapVelden } from "./opbouw";
import { trapFouten } from "./trap-regels";
import { DOOS, rompMaten, voetHoogte } from "./zones";

/** SA2, FA34 (voorlopig): de binnenhoogte = wat op de rand staat + 2, ten minste 30: lager is er geen plaats voor het linnen. */
export const KAP = { vrij: 2, min: 30 } as const;
/** SA5, FA26 (voorlopig): de beugel: een U van 120 × 45, het been 15 breed, 2 lagen; het eind van de benen (het scharnier van linnen) 10 van de naad. */
export const BEUGEL = { lengte: 120, diepte: 45, been: 15, lagen: 2, naad: 10 } as const;
export const BEUGEL_CODE = "ZH";
/** FA26: het vlak van de twee stroken linnen van het handvat. */
export const HANDVAT_LINNEN = "scharnier.handvat";
/** SZ2: zo dik is een strook linnen in 3D. */
const STROOK_DIK = 0.4;
export const GROEP_SCHAAL = "schaal";
export const GROEP_BEUGEL = "beugel";
/** M5 (H18.3): een lint van 10 breed om de dichte doos, met 2 × 150 voor de strik. */
const LINT_KAP = { breedte: 10, strik: 150 } as const;
/** KL4: het scharnier van een schaal heet naar haar romp: `<naam>.kap`. */
export const KAP_SCHARNIER = ".kap";
export const isKapScharnier = (id: string): boolean => id.endsWith(KAP_SCHARNIER);

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;
const dikte = (o: Ontwerp) => o.instellingen.t ?? standaardInstellingen.t;
const randVan = (o: Pick<Ontwerp, "modulair">, n: string) => { const p = opbouwVan(o).knopen[n]!.plaats; return "rand" in p ? p.rand : undefined; };

export type Kapcode = "kapHalf" | "kapMagneet" | "kapHandvat" | "kapHoek" | "kapKetting" | "kapBak" | "kapTrap" | "opbouwPlaats" | "opbouwMaat" | "opbouwMaatKlein";

/** SA1: de maten van de kap zonder haar hoogte: de buitenmaat van het karton van de doos, en een half dak van de naad tot de lange wand. */
function grond(o: Ontwerp): { Lk: number; Wk: number; diep: number } {
  const doos = rompMaten(o).rompen.find((x) => x.naam === DOOS)!.bak.karton;
  return { Lk: doos.lengte, Wk: doos.breedte, diep: r6(doos.breedte / 2 - dikte(o) - NAAD / 2) };
}

/** KL4, SA1, SA2, SA4, SA5: wat bij een kap niet mag; zij wordt dan niet gebouwd (de doos en de andere rompen wel). */
export function kapFouten(o: Ontwerp): Controlefout<Kapcode>[] {
  const ob = opbouwVan(o);
  const uit: Controlefout<Kapcode>[] = [];
  const namen = Object.keys(ob.knopen).filter((n) => ob.knopen[n]!.soort === "schaal");
  for (const n of namen) {
    const k = ob.knopen[n]!;
    // KL4, SA1, FA34 (voorlopig): een schaal staat met een scharnier op een lange rand, alleen van de doos zelf
    if (randVan(o, n) === undefined || k.koppeling.soort !== "scharnier" || (k.ouder ?? DOOS) !== DOOS) uit.push({ code: "opbouwPlaats", romp: n, waarden: {} });
    // SA2: haar lengte en breedte zijn die van de doos
    for (const maat of ["Li", "Wi"] as const) if (k.maten?.[maat] !== undefined) uit.push({ code: "opbouwMaat", romp: n, waarden: { maat, waarde: k.maten[maat], max: rompMaten(o).rompen.find((x) => x.naam === DOOS)![maat] } });
    // SA6: een schaal heeft geen ruimte en geen rand: niets staat op haar
    for (const kind of kinderenVan(ob, n, DOOS)) uit.push({ code: "opbouwPlaats", romp: kind, waarden: {} });
  }
  const schalen = schalenOp(ob, DOOS, DOOS);
  if (!schalen.length || uit.length) return uit;
  // SA1: twee schalen vormen samen de kap: één voor en één achter
  if (schalen.length !== 2 || !["voor", "achter"].every((r) => schalen.some((n) => randVan(o, n) === r))) return [{ code: "kapHalf", romp: schalen[0]!, waarden: {} }];
  // FA32 (voorlopig): onder een kap staat op de doos alleen een trap. Een vaste of een losse bak springt in (ZO8) en raakt de rand van de doos
  // dan nergens (KL1). SA7, FA27: de armen van een ketting zouden onder de kap door de kopwand van de doos gaan
  for (const n of geenTrapOp(ob, DOOS, DOOS)) uit.push({ code: ob.knopen[n]!.koppeling.soort === "zwenk" ? "kapKetting" : "kapBak", romp: n, waarden: {} });
  // FA6: een magneet heeft op de kap geen vlak om tegen te sluiten
  if (ob.kap?.sluiting === "magneet") uit.push({ code: "kapMagneet", romp: schalen[0]!, waarden: {} });
  if (ob.kap?.handvat) {
    const { Lk, diep } = grond(o);
    const t = dikte(o);
    // SA5, FA26: de beugel ligt plat op het halve dak: het eind van haar benen 10 van de naad
    const nodig = BEUGEL.naad + BEUGEL.diepte;
    if (Lk < BEUGEL.lengte - 1e-9 || diep < nodig - 1e-9) uit.push({ code: "kapHandvat", romp: schalen.find((n) => randVan(o, n) === "achter")!, waarden: { lengte: Math.max(0, BEUGEL.lengte - 2 * t), breedte: rondKarton(2 * (nodig + NAAD / 2), "om") } });
  }
  // SA3: een eigen open hoek: 90 tot en met 165; een hoek die door de tafel gaat, stopt op de tafel (`bouwKap`)
  for (const n of schalen) {
    const kp = ob.knopen[n]!.koppeling;
    const hoek = kp.soort === "scharnier" ? kp.hoek : undefined;
    if (hoek !== undefined && !(hoek >= SCHARNIER_HOEK.min && hoek <= SCHARNIER_HOEK.max)) uit.push({ code: "kapHoek", romp: n, waarden: { hoek, min: SCHARNIER_HOEK.min, max: SCHARNIER_HOEK.max } });
  }
  // ET5, FA9, ZN2: past de trap onder de kap niet, dan staat alleen de doos er (`bakkenPassen`, regels.ts): zeg dat ook van de kap
  if (!uit.length && trapFouten(o).length) uit.push({ code: "kapTrap", romp: schalen[0]!, waarden: {} });
  return uit;
}

/** SA1, VG1: de twee schalen van de kap als zij gebouwd wordt; geen kap of een fout: undefined. */
export function kapVan(o: Ontwerp): { voor: string; achter: string } | undefined {
  const schalen = schalenOp(opbouwVan(o), DOOS, DOOS);
  if (!schalen.length || kapFouten(o).length) return undefined;
  return { voor: schalen.find((n) => randVan(o, n) === "voor")!, achter: schalen.find((n) => randVan(o, n) === "achter")! };
}

/** SA1, SA3: één schaal in het plan. De blokken: de lange wand, het halve dak en de twee halve kopwanden. */
export interface SchaalPlan {
  romp: string;
  voor: string;
  rand: "voor" | "achter";
  scharnier: string;
  /** SA3: de open hoek, in graden. */
  hoek: number;
  letter: string;
  blokken: { wand: string; dak: string; kop: [string, string] };
}

/**
 * SA5, FA26: het handvat in het plan. `punten`: per been het midden van het scharnier bij de snede (dicht). `strook`: het linnen: `lijm` op
 * de onderkant van het been, door de snede, en `binnen` (wat na de dikte van het dak over is) op de binnenkant van het dak. `sneden`:
 * de gaten in de plaat van het dak achter (vanaf de naad).
 */
export interface HandvatPlan {
  scharnier: string;
  blokken: string[];
  punten: Vec3[];
  strook: { breedte: number; lengte: number; aantal: number; lijm: number; binnen: number };
  sneden: Gat[];
}

/** SA1–SA5: de kap in het plan (`ZwenkPlan.kap`). De hoogten in de assen van het geheel. */
export interface KapPlan {
  schalen: [SchaalPlan, SchaalPlan];
  /** SA2: de binnenhoogte, en de buitenmaat van het karton (de hoogte met het dak). */
  binnen: number;
  lengte: number;
  breedte: number;
  hoogte: number;
  /** De ribbe waar de schalen om draaien: de beklede rand van de doos. */
  rand: number;
  naad: number;
  sluiting: NonNullable<KapVelden["sluiting"]>;
  aantal: number;
  handvat?: HandvatPlan;
}

export interface KapUit {
  plan: KapPlan;
  karton: Plaat[];
  blokken: Blok3D[];
  scharnieren: Scharnier[];
  /** SA5: het handvat klapt omhoog: na de kap, met wat in de rompen zit (`inhoudFase`). */
  handvat: Scharnier[];
  /** FA26: de stroken linnen van het handvat. */
  linnen: LinnenScharnier[];
  vlakken: Bekledingsvlak[];
  sluiting?: SluitingResultaat;
  band: Linnendeel[];
}

/** SA5: de omtrek van de beugel op de plaat: 120 × 45, de twee benen onderaan (y = 0 is hun eind, aan de kant van de naad). */
export const beugelVorm = (): Punt2[] => {
  const { lengte: L, diepte: D, been: b } = BEUGEL;
  return [[0, 0], [b, 0], [b, D - b], [L - b, D - b], [L - b, 0], [L, 0], [L, D], [0, D]];
};

/** FA26: de twee sneden van 16 × 1 in de plaat van het dak achter (Lk lang): in het midden van elk been, 10 van de naad (de onderrand van de plaat). */
export const handvatSneden = (Lk: number): Gat[] => [-1, 1].map((k) => ({ x: r6(Lk / 2 + (k * (BEUGEL.lengte - BEUGEL.been)) / 2 - STROOK.snede / 2), y: BEUGEL.naad, l: STROOK.snede, b: STROOK.spleet }));

/**
 * FA26, S3 (voorlopig): het lipje van een pen ligt op hetzelfde dak als het handvat. Komt het automatisch onder een been of op een snede, dan
 * schuift de sluiting naar buiten, 2 naast de snede; is daar geen 30 tot het eind, dan naar binnen. `helft`: de halve lengte van de rand.
 */
export function naastHandvat(posities: readonly number[], helft: number, lipje: number): number[] {
  const been = (BEUGEL.lengte - BEUGEL.been) / 2;
  const vrij = (STROOK.snede + lipje) / 2 + 2;
  return posities.map((p) => {
    const d = Math.abs(p - helft);
    if (Math.abs(d - been) >= vrij - 1e-9) return p;
    const naar = been + vrij <= helft - GRENS.eind + 1e-9 ? been + vrij : been - vrij;
    return r6(helft + Math.sign(p - helft) * naar);
  });
}

/**
 * SA3, VG1, FA30 (voorlopig): hoe ver een open schaal onder haar ribbe mag komen. Tot op de tafel (`vrij`), maar niet voor een lade of een deurtje aan
 * haar kant: in de romp onder de doos blijft zij boven die romp (`rand`), in de doos zelf gaat zij 90° open, zodat de lade eronder door kan.
 */
function ruimteOnder(o: Ontwerp, kant: "voor" | "achter", vrij: number, rand: number): number {
  const md = o.modulair!;
  const onder = opbouwVan(o).onder;
  const opent = (ruimte: typeof md.ruimte | undefined) => ruimte !== undefined && alleRuimtes({ ...md, ruimte }).some((x) => (x.pad === "" || !!x.cel) && Object.values(x.ruimte.inhoud).flat().some((n) => ladeIn(n)?.kant === kant || (n.deur && !n.deur.schot && n.deur.kant === kant) || (n.dek?.soort === "schuif" && (n.dek.kant ?? kant) === kant)));
  return opent(md.ruimte) ? 0 : onder !== undefined && opent(md.rompen?.[onder]?.ruimte) ? Math.min(vrij, rand) : vrij;
}

/**
 * SA1–SA5: de kap, gebouwd. `erop`: alles wat op de rand van de doos staat, dicht (de rompen, de armen, de koppen); `doosBlokken`: de
 * doos zelf; `inhoudFase`: de fase na de rompen. Geen kap: undefined.
 */
export function bouwKap(o: Ontwerp, doosBlokken: readonly Blok3D[], erop: readonly Blok3D[], inhoudFase: number): KapUit | undefined {
  const namen = kapVan(o);
  if (!namen) return undefined;
  const ob = opbouwVan(o);
  const t = dikte(o);
  const velden = ob.kap ?? {};
  const rompen = rompMaten(o).rompen;
  const rand = rompen.find((x) => x.naam === DOOS)!.bak.bekleed.hoogte;
  const { Lk, Wk, diep } = grond(o);
  // SA2: de binnenhoogte = alles op de rand, dicht, + 2, naar boven op 0,5 (H1.1); een vastgezette hoogte mag hoger zijn
  const nodig = kapBinnen(rand, erop);
  const binnenHoogte = Math.max(nodig, ...[namen.voor, namen.achter].map((n) => ob.knopen[n]!.maten?.Hi ?? 0));
  // H18.3: de lange wand dekt de kopse kanten; het dak ligt op de halve kopwanden
  const hoogte = r6(binnenHoogte + t);
  // 7.9: de ribbe ligt boven de tafel: de doos, de romp eronder en de voetjes
  const vrij = rand + voetHoogte(o) - Math.min(0, ...rompen.map((x) => x.y));
  const [yDak, yTop] = [r6(rand + binnenHoogte), r6(rand + hoogte)];
  const handvat = velden.handvat === true;
  const karton: Plaat[] = [];
  const blokken: Blok3D[] = [];
  const scharnieren: Scharnier[] = [];
  // (het handvat op het dak achter blijft ook boven de tafel: plat en omhoog)
  const eind = Wk / 2 - NAAD / 2 - BEUGEL.naad;
  const greep: [number, number][] = [[eind, hoogte + 2 * P + BEUGEL.diepte], [eind + BEUGEL.lagen * t, hoogte + 2 * P + BEUGEL.diepte], [eind - BEUGEL.diepte, hoogte + 3 * P + BEUGEL.lagen * t]];
  const schaal = (kant: 1 | -1): SchaalPlan => {
    const max = openHoek(hoogte, ruimteOnder(o, kant > 0 ? "voor" : "achter", vrij, rand), kant < 0 && handvat ? greep : []);
    const romp = kant > 0 ? namen.voor : namen.achter;
    const voor = `${romp}${ROMP_TEKEN}`;
    // FA3, FA26: de twee schalen zijn één soort; alleen het dak met de sneden van het handvat is een eigen soort
    const letter = KAP_LETTER;
    const metSneden = kant < 0 && handvat;
    const code = (c: string) => `${c}${c === "SD" && metSneden ? KAP_LETTER_SNEDEN : letter}`;
    karton.push(plaat(code("SZ"), Lk, hoogte, "overig"), { ...plaat(code("SD"), Lk, diep, "overig"), ...(metSneden ? { gaten: handvatSneden(Lk) } : {}) }, plaat(code("SV"), diep, binnenHoogte, "overig", 2));
    const [z0, z1, zn] = [kant * (Wk / 2), kant * (Wk / 2 - t), kant * (NAAD / 2)];
    const ids = { wand: `${voor}SZ`, dak: `${voor}SD`, kop: [`${voor}SV1`, `${voor}SV2`] as [string, string] };
    blokken.push(
      blokTussen(ids.wand, code("SZ"), GROEP_SCHAAL, [-Lk / 2, rand, z0], [Lk / 2, yTop, z1]),
      blokTussen(ids.dak, code("SD"), GROEP_SCHAAL, [-Lk / 2, yDak, z1], [Lk / 2, yTop, zn]),
      blokTussen(ids.kop[0], code("SV"), GROEP_SCHAAL, [-Lk / 2, rand, z1], [-Lk / 2 + t, yDak, zn]),
      blokTussen(ids.kop[1], code("SV"), GROEP_SCHAAL, [Lk / 2 - t, rand, z1], [Lk / 2, yDak, zn]),
    );
    const kp = ob.knopen[romp]!.koppeling;
    const hoek = Math.min(max, (kp.soort === "scharnier" ? kp.hoek : undefined) ?? max);
    scharnieren.push(schaalScharnier(`${romp}${KAP_SCHARNIER}`, [ids.wand, ids.dak, ...ids.kop], kant, rand, Wk / 2, hoek));
    return { romp, voor, rand: kant > 0 ? "voor" : "achter", scharnier: `${romp}${KAP_SCHARNIER}`, hoek, letter, blokken: ids };
  };
  const schalen: [SchaalPlan, SchaalPlan] = [schaal(1), schaal(-1)];
  const [vooraan, achteraan] = schalen;
  // SA4, S3: één of twee sluitingen; op een rand onder 90 is er plaats voor één
  const aantal = Lk < 90 ? 1 : (velden.aantal ?? 2);
  const soort = velden.sluiting ?? "penLus";
  // H13, H18.3: de pen hangt aan het dak achter, de lus zit op het dak voor (12 van de naad)
  const penLus = soort === "penLus" ? bouwSluiting({ penAan: achteraan.blokken.dak, lusOp: vooraan.blokken.dak, rand: Lk, afstand: 12, ontwerp: { penLengte: PEN.lengte, ...o.sluiting, aantal } }) : undefined;
  const sluiting = penLus && handvat && !penLus.vastgezet ? { ...penLus, posities: naastHandvat(penLus.posities, Lk / 2, penLus.lipje.breedte) } : penLus;
  // M5 (H18.3): een lint ligt om de dichte doos met de kap: 2 × de hoogte + de breedte + 2 × 150
  const band: Linnendeel[] = soort === "lint" ? [{ code: "lint", lengte: Math.ceil(2 * (yTop - Math.min(0, ...rompen.map((x) => x.y))) + Wk + 2 * LINT_KAP.strik - 1e-9), breedte: LINT_KAP.breedte, aantal }] : [];
  const beugel = handvat ? bouwBeugel(achteraan, Lk, yTop, t, inhoudFase) : undefined;
  if (beugel) {
    karton.push({ ...plaat(BEUGEL_CODE, BEUGEL.lengte, BEUGEL.diepte, "overig", BEUGEL.lagen), vorm: beugelVorm() });
    blokken.push(...beugel.blokken);
  }
  // H18.3, K8, N54: stuk per stuk; geen omslag aan de rand met het scharnier, 10 om de rand aan de naad
  const om = o.instellingen.o ?? standaardInstellingen.o;
  const vlakken: Bekledingsvlak[] = [
    scharnierVlak(Lk, schalen.flatMap((s): [string, string][] => { const wand = wandOnder(doosBlokken, s.rand === "voor" ? 1 : -1); return wand ? [[s.blokken.wand, wand]] : []; })),
    ...schalen.flatMap((s) => {
      const ids = [s.blokken.wand, s.blokken.dak, ...s.blokken.kop];
      const naam = s.rand === "voor" ? "kapVoor" : "kapAchter";
      return [
        polyVlak(`${naam}.buiten`, "buiten", [
          { ...rechthoekDeel("zijwand", Lk, hoogte, [0, om, om, om], 1), doel: [[s.blokken.wand]] },
          { ...rechthoekDeel("halve dak", diep, Lk, [om, 10, om, 0], 1), doel: [[s.blokken.dak]] },
          // H18.1, K8, BR1: het tweede vel is het spiegelbeeld van het eerste. De 10 komt altijd aan de naad: voor past het eerste vel rechts, achter links
          { ...rechthoekDeel("halve wand", diep, binnenHoogte, [om, 10, 0, 0], 2), doel: (s.rand === "voor" ? [s.blokken.kop[1], s.blokken.kop[0]] : s.blokken.kop).map((x) => [x]) },
        ], buiten(...ids), "schalenBekleden"),
        vlak(`${naam}.binnen`, "binnen", "kast-binnen", { Lo: Lk - 2 * t, Wo: 0, Ho: binnenHoogte }, binnen(...ids), "schalenBekleden", {
          zichtbaar: "open",
          // G6, 2.1: elk vel is de vrije binnenkant van zijn plaat, 2 kleiner rondom. `diep` en `binnenHoogte` tellen de lange wand en het dak al niet mee
          extra: { platen: ([["SZ", Lk - 2 * t, binnenHoogte, 1], ["SD", diep, Lk - 2 * t, 1], ["SV", diep, binnenHoogte, 2]] as const).map(([c, lengte, breedte, n]) => ({ code: `${c}${c === "SD" && handvat && s.rand === "achter" ? KAP_LETTER_SNEDEN : s.letter}`, lengte: r6(lengte), breedte: r6(breedte), aantal: n })), scharnieren: { lengte: 0, aantal: 0 } },
        }),
      ];
    }),
    ...(beugel ? beugel.vlakken : []),
  ];
  return {
    plan: { schalen, binnen: binnenHoogte, lengte: Lk, breedte: Wk, hoogte, rand, naad: NAAD, sluiting: soort, aantal, ...(beugel ? { handvat: beugel.plan } : {}) },
    karton, blokken, scharnieren, handvat: beugel ? [beugel.scharnier] : [], linnen: beugel?.linnen ?? [], vlakken, ...(sluiting ? { sluiting } : {}), band,
  };
}

/** SA2: de binnenhoogte: wat boven de beklede rand uitkomt (dicht) + 2, naar boven op 0,5. */
const kapBinnen = (rand: number, erop: readonly Blok3D[]): number => Math.max(KAP.min, rondKarton(r6(Math.max(0, ...erop.map((b) => b.max[1] + P - rand)) + KAP.vrij), "om"));

/** SA2, OB5: een vastgezette hoogte van een schaal die te laag is voor wat eronder staat: met de kleinste hoogte. */
export function kapTeLaag(o: Ontwerp, erop: readonly Blok3D[]): Controlefout<"opbouwMaatKlein">[] {
  const namen = kapVan(o);
  if (!namen) return [];
  const min = kapBinnen(rompMaten(o).rompen.find((x) => x.naam === DOOS)!.bak.bekleed.hoogte, erop);
  return [namen.voor, namen.achter].flatMap((n) => { const Hi = opbouwVan(o).knopen[n]!.maten?.Hi; return Hi !== undefined && Hi < min - 1e-9 ? [{ code: "opbouwMaatKlein" as const, romp: n, waarden: { maat: "Hi", waarde: Hi, min } }] : []; });
}

/**
 * SA5, FA26 (voorlopig): de beugel op het dak achter: plat, met haar benen naar de naad, het eind 10 van de rand van het dak. Aan elk been zit
 * een strook linnen van 15 × 40: 20 op de onderkant van het been; de andere helft gaat bij het eind van het been door de snede in het dak en
 * zit binnen op het karton, van de naad af, onder het binnenpapier. Zij klapt 90° omhoog om de onderste ribbe van dat eind, recht boven
 * de snede, en staat dan op haar benen, na de kap en met de inhoud (VG1): zo toetst de baan haar los van de twee daken die opengaan.
 */
function bouwBeugel(s: SchaalPlan, Lk: number, yTop: number, t: number, fase: number): { plan: HandvatPlan; blokken: Blok3D[]; scharnier: Scharnier; linnen: LinnenScharnier[]; vlakken: Bekledingsvlak[] } {
  const y0 = r6(yTop + 2 * P);
  const eind = NAAD / 2 + BEUGEL.naad;
  const punten = beugelVorm().map(([x, y]): [number, number] => [r6(x - BEUGEL.lengte / 2), r6(-(eind + y))]);
  const blokken = Array.from({ length: BEUGEL.lagen }, (_, i) => prismaBlok(`${s.voor}beugel.${i + 1}`, BEUGEL_CODE, GROEP_BEUGEL, 1, punten, r6(y0 + i * t), r6(y0 + (i + 1) * t)));
  const dik = BEUGEL.lagen * t;
  const ids = blokken.map((b) => b.id);
  const onderste = blokken[0]!;
  const scharnier = `${s.romp}.handvat`;
  // FA26: de helft op het been; de andere helft gaat door het dak (t) en ligt met de rest op het karton
  const strook = { breedte: STROOK.breedte, lengte: 2 * STROOK.lijm, aantal: 2, lijm: STROOK.lijm, binnen: r6(STROOK.lijm - t) };
  const midden = [-1, 1].map((k): Vec3 => [k * (BEUGEL.lengte / 2 - BEUGEL.been / 2), y0, -eind]);
  const linnen = midden.map((punt, i): LinnenScharnier => {
    const id = `${scharnier}.linnen.${i + 1}`;
    const [x0, x1] = [punt[0] - BEUGEL.been / 2, punt[0] + BEUGEL.been / 2];
    const deel = (volgt: string, blok: Blok3D): Blok3D => ({ ...blok, id: `${id}:${volgt}`, code: "scharnier", groep: "scharnier-buiten", materiaal: "papier", volgt });
    // (door de snede, aan de kant van de naad, en dan binnen onder het dak, één stuk; [y, z] in het vlak dwars op de as)
    const onder = r6(yTop - t);
    const [z0, z1, zb] = [r6(-eind), r6(-eind - STROOK_DIK), r6(-eind - strook.binnen)];
    const door = prismaBlok("", "", "", 0, [[yTop, z0], [yTop, z1], [onder, z1], [onder, zb], [r6(onder - STROOK_DIK), zb], [r6(onder - STROOK_DIK), z0]], x0, x1);
    return {
      id,
      platen: [onderste.id, s.blokken.dak],
      zijde: "buiten",
      breedte: strook.lengte,
      lengte: strook.breedte,
      apart: true,
      vlak: HANDVAT_LINNEN,
      stap: "plaatBekleden",
      as: { punt, richting: [1, 0, 0] },
      draai: scharnier,
      stroken: [deel(onderste.id, blokTussen("", "", "", [x0, yTop, r6(-eind - STROOK.lijm)], [x1, y0, z0])), deel(s.blokken.dak, door)],
    };
  });
  // B6, V602: één vel om de lagen heen: de omslag is de dikte en dan tot 0,5 voor het midden van het been
  const omslag = r6(dik + BEUGEL.been / 2 - 0.5);
  return {
    plan: { scharnier, blokken: ids, punten: midden, strook, sneden: handvatSneden(Lk) },
    blokken,
    scharnier: { id: scharnier, blokken: ids, punt: [0, y0, -eind], as: [1, 0, 0], hoek: Math.PI / 2, ouder: s.scharnier, volgorde: 1, fase },
    linnen,
    vlakken: [
      polyVlak("kap.beugel", "buiten", [{ naam: "beugel", punten: beugelVorm(), omslag: beugelVorm().map(() => omslag), aantal: 1, doel: [ids] }], buiten(...ids), "plaatBekleden"),
      vlak(HANDVAT_LINNEN, "kast", "binnenlinnen", { Lo: 0, Wo: 0, Ho: 0 }, [], "plaatBekleden", { zichtbaar: "open", extra: { stroken: [{ code: HANDVAT_LINNEN, breedte: strook.breedte, lengte: strook.lengte, aantal: strook.aantal }] } }),
    ],
  };
}

/** SA5: zo hoog is het geheel dicht: de kap, met de beklede beugel plat op het dak. */
export const kapTop = (k: KapPlan, t: number): number => r6(k.rand + k.hoogte + (k.handvat ? 3 * P + BEUGEL.lagen * t : 0));
