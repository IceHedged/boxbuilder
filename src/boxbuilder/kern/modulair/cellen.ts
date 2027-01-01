// H27.3 (MR1, MR2, MR12, MR13, MR17, MR18), bouwplan 0.8.5 MK1: de netto ruimte per cel. Een ruimte (de doos of een
// losse bak) → per vak de niveaus met hun vloer, hun netto maat, de steunen en de losse bak die erin past (MR4, MR16).
// Zuivere functies, geen DOM; intern exact, afronden alleen waar H27 het zegt (H1.1).
import { bouwBak } from "../bouwstenen/bak";
import { bouwLade, type Lade as LadeMaten } from "../bouwstenen/lade";
import type { Rechthoek } from "../bouwstenen/karton";
import { plaatsOpeningen, soortOpening, type Gebied, type OpeningSoort, type OpeningWeigering } from "../bouwstenen/opening";
import { schotDikte, schotHoogte } from "../bouwstenen/schotten";
import { vakMaten, vakRechthoeken, type VakMaten } from "../bouwstenen/vakindeling";
import { P, standaardInstellingen, waarde, type Ontwerp } from "../ontwerp";
import { rondKarton } from "../afronden";
import { inzetMaten, type InzetCel, type InzetMaten } from "../bouwstenen/inzet";
import { BOOG_VV2, omtrekVan, type Punt } from "../bouwstenen/vorm";
import { OPENING } from "../bouwstenen/opening";
import { dekselHoogte } from "../templates/o1-vakkenbak";
import { bakIn, dekLooptDoor, dekVulling, deurIn, FRONTPLAAT_DIKTE, inzetIn, ladeIn, plateauIn, leesPad, maakPad, niveausVan, SEGMENT_DOOS, STANDAARD_MODULAIR, zonderDikteT, type DekSoort, type Deur, type Drager, type DragerSoort, type DragerZijden, type Kant, type Inzet, type Lade, type LosseBak, type Modulair, type Niveau, type Ruimte, type Stap, type VrijGat } from "./boom";
import { losseBakMaten, type CelNetto, type LosseBakMaten } from "./losse-bak";
import { DEK_PAS, pasregels, STANDAARD_PASREGELS, type Pasregels } from "./pasregels";
import { knopMaat } from "./grepen";
import { basisSpiegelDikte, eigenSpiegelDikte } from "./module/acrylspiegel";
import { plateauInCel, type PlateauInCel } from "./module/plateau";
import { moduleMagneet, VANGER_STOP, vangerPast, vangerPlaatsen } from "./module/vanger";
import { inkepingVan } from "../bouwstenen/magneet";
import { steunenVan, steunTs, somTs, type DragerInvoer, type Steun, type Zijde } from "./steun";
import { GELEIDER, sleufWijdte } from "../bouwstenen/lint";
import { metVoorwerpMaat } from "./voorwerp-maat";
import { aanslagVan } from "./module/deurtje";
import { MAGNEET_CEL } from "./module/klep";
import { BASIS, ietsBoven, losDeksel } from "./basis";
import { vormVanOntwerp } from "../contract/vormen";

export interface NiveauMaat {
  /** Vanaf 0. */
  niveau: number;
  /** MR18: de hoogte van het niveau (parameter); het bovenste niveau heeft geen hoogte. */
  hoogte?: number;
  /** MR18: de hoogte is vastgezet (anders afgeleid). */
  vastgezet: boolean;
  /** MR17: de vloer boven de beklede bodem van de ruimte. */
  vloer: number;
  /** MR1: de netto maat van de cel. */
  netto: CelNetto;
  /** De hoek van de cel in de ruimte: x langs de lengte (vanaf links), y langs de breedte (vanaf achter). */
  x: number;
  y: number;
  /** MR13, MR19: de drager van dit niveau (niveau 1: geen). */
  drager?: DragerZijden;
  /** DR1 (bouwplan 0.8.6): de soort van de drager van dit niveau (niveau 1: geen). */
  dragerSoort?: DragerSoort;
  /**
   * DR3: hangt boven deze cel een richel (de drager van het niveau erboven), dan blijft een module onder de richel: de
   * hoogte van de cel voor een module is de onderkant van de richel − de vloer. Zonder richel: de netto hoogte.
   */
  moduleHoogte?: number;
  /**
   * DR3, DK8, V38 (bouwplan 0.8.6): hangen boven deze cel richels, dan staat een losse bak tussen de richels (hij gaat
   * recht omhoog uit zijn cel): de cel voor de bak is aan elke richelzijde ts smaller, zoals onder steunen. De volle maat
   * (`netto`) blijft voor wat horizontaal schuift (een lade, LC3). Zonder richels: geen.
   */
  bakRuimte?: { lengte: number; breedte: number; x: number; y: number };
  /**
   * DR6, DK3, DK5 (bouwplan 0.8.6): de bovenkant (karton) van de drager boven deze cel, vanaf haar vloer: van het niveau
   * erboven of de deksteunen van het bovenste niveau. Zo hoog wordt een dragend schot. Zonder drager erboven: geen.
   */
  draagTop?: number;
  /**
   * DK1, DK3 (bouwplan 0.8.6): op deze cel ligt een dek: een tussenbodem, of een dek op het bovenste niveau. `plaat`: het
   * karton (DK6, KP3): `lengte` langs x, `breedte` langs z, exact en afgerond.
   */
  dek?: { tussen: boolean; basis: number; top: number; soort: DekSoort; plaat: DekPlaat; /** KP8: lager voor de knop. */ verlaagd?: number; /** LO1, V623 (0.9.6): het vaste dek boven een lade in een romp van de ladetoren loopt zover door, tot de voorrand (`metDekDoor`). */ door?: number; /** LO1, V628 (0.9.6): het dek sluit een romp van de ladetoren van boven: het vel op de bovenkant is buitenpapier (`metBovenBuiten`). */ buiten?: true };
  bron: Niveau;
  /**
   * LK1, B9, B10 (bouwplan 0.9, 0.9.5): de lade van deze cel hoort bij lades boven elkaar aan de kant `kant` (de niveaus
   * `van` … `tot` van het vak, vanaf 0). `plank`: op de cel ligt een ladeplank LG zonder drager ("tussen") of de
   * bovenplaat LG gelijk met de rand ("boven"); ontbreekt: het dek erboven blijft zoals het is (B10). Ontbreekt = geen groep.
   */
  ladeGroep?: { kant: Kant; van: number; tot: number; plank?: "tussen" | "boven"; /** LO1, V628 (0.9.6): de bovenplaat van een romp van de ladetoren: een eigen vel van buitenpapier (`metBovenBuiten`). */ buiten?: true };
}

/** DK6, KP3 (bouwplan 0.8.6): het karton van een dek, met de exacte maat vóór het afronden en de spleten per zijde. */
export interface DekPlaat {
  lengte: number;
  breedte: number;
  exact: { lengte: number; breedte: number };
  /** De ruimte tussen het beklede dek en de beklede wand (of het schot), per zijde. */
  spleet: Record<Zijde, number>;
}

/**
 * H27, DK6, KP3, MS5, MS7 (bouwplan 0.8.6): het karton van een dek op een vak van b × h. Vast dek: 0,5 per zijde (MS7).
 * Dekseltje: 1,0 per zijde (MS5). Klep: aan de scharnierzijde de spleet g = t + 1 (H11.3), aan de andere drie 1,0 (MS5).
 * Aan beide zijden bekleed: karton = die maat − 2p, naar beneden op 0,5 (H1.1). ME2, MU21: `speling` = de vastgezette
 * speling per zijde in plaats van de pasregel (niet aan de scharnierzijde van een klep: daar blijft g = t + 1).
 */
export function dekPlaat(soort: DekSoort, kant: Kant | undefined, b: number, h: number, t: number, p: number, speling?: number): DekPlaat {
  const s = speling ?? (soort === "vast" ? DEK_PAS.vast : DEK_PAS.dekseltje);
  const spleet: Record<Zijde, number> = { links: s, rechts: s, achter: s, voor: s };
  if (soort === "klep") spleet[kant ?? "achter"] = t + 1;
  // H27.25, SF3: een schuifdeksel reikt aan de schuifkant tot de buitenkant van de lage wand (t = de wand): − (t + 2p)
  if (soort === "schuif") spleet[kant ?? "rechts"] = -(t + 2 * p);
  const exact = { lengte: b - spleet.links - spleet.rechts - 2 * p, breedte: h - spleet.achter - spleet.voor - 2 * p };
  return { lengte: rondKarton(exact.lengte, "in"), breedte: rondKarton(exact.breedte, "in"), exact, spleet };
}

/** H27.25, SF1 (V323): de schuifkant van een schuifdeksel: gekozen, of een korte wand (K8), rechts als beide even lang zijn. */
export const schuifKant = (dek: { kant?: Kant }, netto: { lengte: number; breedte: number }): Kant => dek.kant ?? (netto.lengte >= netto.breedte - 1e-9 ? "rechts" : "voor");

/**
 * H27.23, KP3, V298 (bouwplan 0.9, 0.9.2): de dikte waarmee de spleet g van een klep rekent: de grootste van de klep en
 * haar scharniersteun (g = die dikte + 1). Zonder eigen dikte: t (H11.3).
 */
export const klepDikte = (dek: { dikte?: number; dragerDikte?: number }, t: number): number => Math.max(dek.dikte ?? t, dek.dragerDikte ?? t);

/**
 * H27, KP5 (bouwplan 0.8.6, voorstel V31): de deksteunen van een klep: de twee zijden haaks op het scharnier (zij lopen
 * door), de scharniersteun ertussen, en bij de drager rondom ook een steun aan de vrije rand.
 */
export function klepZijden(kant: Kant, rondom: boolean): Zijde[] {
  const haaks: Zijde[] = kant === "achter" || kant === "voor" ? ["links", "rechts"] : ["achter", "voor"];
  const vrij: Record<Kant, Kant> = { achter: "voor", voor: "achter", links: "rechts", rechts: "links" };
  return [...haaks, kant, ...(rondom ? [vrij[kant]] : [])];
}

export interface VakCellen {
  rij: number;
  vak: number;
  /** De rechthoek van het vak in de ruimte (H12, V3). */
  x: number;
  y: number;
  b: number;
  h: number;
  niveaus: NiveauMaat[];
  /** MR2, MR12: de steunen van dit vak, de hoge eerst. */
  steunen: Steun[];
}

/** H27, MR18: de hoogte van elk niveau van een vak (het bovenste: undefined) en of zij vastgezet is. */
export function niveauHoogten(niveaus: Niveau[], Hr: number): { hoogte?: number; vastgezet: boolean }[] {
  const vast = (n: Niveau, i: number) => i < niveaus.length - 1 && n.hoogte?.status === "vastgezet";
  const somVast = niveaus.reduce((s, n, i) => s + (vast(n, i) ? n.hoogte!.waarde : 0), 0);
  // MR18: de niveaus zonder vastgezette hoogte; het bovenste telt mee
  const vrij = niveaus.filter((n, i) => !vast(n, i)).length;
  // de vrije hoogte gelijk verdeeld, naar beneden op 1
  const afgeleid = Math.floor((Hr - somVast) / vrij + 1e-9);
  return niveaus.map((n, i) => (i === niveaus.length - 1 ? { vastgezet: false } : vast(n, i) ? { hoogte: n.hoogte!.waarde, vastgezet: true } : { hoogte: afgeleid, vastgezet: false }));
}

/** H27, MR13, MR19: de drager van een niveau; een schuifbak rust altijd op steunen aan de lange zijden. */
export const dragerVan = (n: Niveau): DragerZijden => (bakIn(n)?.schuif ? "lang" : (n.drager ?? "kort"));

/**
 * H27, LC2 (bouwplan 0.8.6, K3): de zijden van de drager boven een lade (onder haar dek) zijn afgeleid: de twee zijden
 * langs de schuifrichting. Een lade voor of achter: links en rechts; links of rechts: achter en voor (MR13: "kort" zijn
 * de zijden met de kleinste vakmaat, `dragerZijden`).
 */
export function ladeDrager(kant: Kant, b: number, h: number): Drager {
  const linksRechts = kant === "voor" || kant === "achter";
  const kortIsLinksRechts = !(b < h - 1e-9);
  return linksRechts === kortIsLinksRechts ? "kort" : "lang";
}

/** H27, DR1 (MD17): de soort van de drager van een niveau; ontbreekt = "steun" (G11). */
export const dragerSoortVan = (n: Niveau): DragerSoort => n.dragerSoort ?? "steun";

/**
 * H27, MR1, MR2, MR17: de cellen van één ruimte met netto maat `netto` en ruimtehoogte `Hr` (van de beklede bodem tot
 * de bovenrand van de wand).
 */
/**
 * H27.25, LW1, LW4 (V327, V331): de wanden van een vak met de geleiders van een losse wand: de twee wanden aan de einden
 * van het doorlopende schot (richting lengte: links en rechts; breedte: achter en voor), als het vak in een rij naast
 * een losse wand ligt en die wand raakt.
 */
export function geleiderZijden(ruimte: Ruimte, maten: VakMaten, v: { rij: number; x: number; y: number; b: number; h: number }): Kant[] {
  const los = (ruimte.losseWanden ?? []).filter((i) => i >= 0 && i < maten.rijen.length - 1);
  if (maten.methode !== "doorlopend" || !(los.includes(v.rij) || los.includes(v.rij - 1))) return [];
  const lengte = maten.richting === "lengte";
  const [a0, la] = lengte ? [v.x, v.b] : [v.y, v.h];
  return [...(a0 < 1e-6 ? [lengte ? ("links" as const) : ("achter" as const)] : []), ...(a0 + la > maten.A - 1e-6 ? [lengte ? ("rechts" as const) : ("voor" as const)] : [])];
}

/** H27.25, LW1: de zijde van een vak in rij `rij` die naar de losse wand `i` kijkt (of undefined). */
export function wandZijde(maten: VakMaten, rij: number, i: number): Kant | undefined {
  const lengte = maten.richting === "lengte";
  return rij === i ? (lengte ? "voor" : "rechts") : rij === i + 1 ? (lengte ? "achter" : "links") : undefined;
}

/**
 * LK1, B9 (bouwplan 0.9, 0.9.5): wat in een wand van de doos een opening maakt (een lade, een deurtje, een vrij gat, een
 * lade in een eigen ruimte, een schuifdeksel), met het vak ("rij.vak"), het niveau, of het een lade met een volle
 * opening is en de soort van het dek op haar cel.
 */
export interface WandDeel {
  vak: string;
  niveau: number;
  lade: boolean;
  vol: boolean;
  dek?: DekSoort;
}

/**
 * LK1, B9 (bouwplan 0.9, 0.9.5): lades boven elkaar aan dezelfde kant: 2 of meer lades, alle met een volle opening, in
 * hetzelfde vak, op opeenvolgende niveaus, met een vast dek (of geen) op hun cel.
 * LO3, V546 (0.9.6): het aantal is vrij (was 2 of 3); de hoogte begrenst het (elke lade ten minste 15, LC6).
 */
export function ladeKetting(delen: WandDeel[]): boolean {
  if (delen.length < 2) return false;
  const eerste = delen[0]!;
  if (!delen.every((d) => d.lade && d.vol && d.vak === eerste.vak && (d.dek === undefined || d.dek === "vast"))) return false;
  const n = delen.map((d) => d.niveau).sort((a, b) => a - b);
  return n.every((x, i) => i === 0 || x === n[i - 1]! + 1);
}

/**
 * LO3, V546 (0.9.6), MA8 (d): het aantal niveaus van een vak voor het kader "ten hoogste 3 niveaus per vak": de niveaus
 * van één reeks lades boven elkaar (een LK-groep, `ladeGroep`) tellen samen als één niveau. Zonder reeks: het aantal.
 */
export function telNiveaus(niveaus: readonly { niveau: number; ladeGroep?: { van: number } }[]): number {
  return niveaus.filter((n) => !n.ladeGroep || n.niveau === n.ladeGroep.van).length;
}

/**
 * LK1, B9 (bouwplan 0.9, 0.9.5): de groepen lades boven elkaar in de doos, per vak ("rij.vak") en niveau. Een groep: de
 * wand aan die kant heeft niets anders dan de lades van de groep (`ladeKetting` over alles in die wand). Eén keer per
 * ruimte (de doos); een vak zonder groep staat er niet in.
 */
function ladeGroepen(ruimte: Ruimte, rechthoeken: { rij: number; vak: number; x: number; y: number; b: number; h: number }[], netto: Rechthoek): Map<string, Map<number, { kant: Kant; van: number; tot: number }>> {
  const uit = new Map<string, Map<number, { kant: Kant; van: number; tot: number }>>();
  const perKant = new Map<Kant, WandDeel[]>();
  const voeg = (kant: Kant, d: WandDeel) => perKant.set(kant, [...(perKant.get(kant) ?? []), d]);
  for (const v of rechthoeken) {
    const vak = `${v.rij}.${v.vak}`;
    const wanden = buitenwanden(v, netto);
    niveausVan(ruimte, v.rij, v.vak).forEach((n, niveau) => {
      const lade = ladeIn(n);
      if (lade) voeg(lade.kant, { vak, niveau, lade: true, vol: wanden.find((w) => w.kant === lade.kant)?.vol ?? false, ...(n.dek ? { dek: n.dek.soort } : {}) });
      const deur = deurIn(n);
      if (deur && !deur.schot) voeg(deur.kant, { vak, niveau, lade: false, vol: false });
      for (const g of n.gaten ?? []) if (!g.schot) voeg(g.kant, { vak, niveau, lade: false, vol: false });
      if (n.dek?.soort === "schuif") voeg(schuifKant(n.dek, netto), { vak, niveau, lade: false, vol: false });
      // een lade in een eigen ruimte van de cel (MD13) staat ook in een wand van de doos
      for (const x of Object.values(n.ruimte?.inhoud ?? {}).flat()) {
        const l = ladeIn(x);
        if (l) voeg(l.kant, { vak, niveau, lade: false, vol: false });
      }
    });
  }
  for (const [kant, delen] of perKant) {
    if (!ladeKetting(delen)) continue;
    const niveaus = delen.map((d) => d.niveau);
    const groep = { kant, van: Math.min(...niveaus), tot: Math.max(...niveaus) };
    const vak = delen[0]!.vak;
    const m = uit.get(vak) ?? new Map<number, { kant: Kant; van: number; tot: number }>();
    for (const k of niveaus) m.set(k, groep);
    uit.set(vak, m);
  }
  return uit;
}

/**
 * `doos` (LK1, 0.9.5): dit is de ruimte van de doos; alleen daar staan lades boven elkaar (B9).
 */
export function ruimteCellen(ruimte: Ruimte, netto: Rechthoek, Hr: number, t: number, p: number, dicht = false, acryl = 0, doos = false): { maten: VakMaten; vakken: VakCellen[] } {
  const ts = schotDikte(t, p);
  const maten = vakMaten(ruimte.vakindeling, netto, ts);
  const rechthoeken = vakRechthoeken(maten);
  // LK1, B9: de groepen lades boven elkaar, één keer per ruimte (alleen de doos, en alleen als er een lade in staat)
  const groepen = doos && Object.values(ruimte.inhoud).some((ns) => ns.some((n) => ladeIn(n))) ? ladeGroepen(ruimte, rechthoeken, netto) : undefined;
  const vakken = rechthoeken.map((v): VakCellen => {
    const niveaus = niveausVan(ruimte, v.rij, v.vak);
    const hoogten = niveauHoogten(niveaus, Hr);
    const N = niveaus.length;
    // LK1, B10: de groep van dit vak; `plankOp(k)`: op niveau k ligt een ladeplank (tussen twee lades van de groep) of de
    // bovenplaat (de bovenste lade is het bovenste niveau van de cel)
    const groep = groepen?.get(`${v.rij}.${v.vak}`);
    const plankOp = (k: number): "tussen" | "boven" | undefined => {
      const g = groep?.get(k);
      return !g ? undefined : k < g.tot ? "tussen" : k === N - 1 ? "boven" : undefined;
    };
    // DK1: een dek op een niveau onder het bovenste is een tussenbodem; op het bovenste niveau een dek met deksteunen
    const tussen = (k: number) => k < N - 1 && !!niveaus[k]!.dek;
    // H27.23, DI3, DK3, DK5, DK9: de beklede dikte van het dek op niveau k (zijn eigen dikte + 2p; zonder: ts)
    const tsDek = (k: number) => (niveaus[k]!.dek?.dikte !== undefined ? niveaus[k]!.dek!.dikte! + 2 * p : ts);
    // MR17, DR1, DK3, DK4: van onder naar boven. De drager van niveau j staat op de hoogste vloerplaat onder hem (de
    // bodem, of de tussenbodem op niveau f − 1); zijn bovenkant (karton) = de hoogten van de niveaus f … j − 1 − p, en
    // − (t + 2p) als er een tussenbodem op ligt (DK3); naar beneden op 0,5. De vloer = de bovenkant + p (+ de beklede
    // tussenbodem). Zonder tussenbodem is dit MR2: de niveaus eronder − p.
    const vloer: number[] = [0];
    const dragers: (DragerInvoer | undefined)[] = [undefined];
    const vanaf = (j: number) => {
      let f = 0;
      for (let k = 0; k <= j - 2; k++) if (tussen(k)) f = k + 1;
      return f;
    };
    for (let j = 1; j <= N; j++) {
      const f = vanaf(j);
      const basis = vloer[f]!;
      // LK1, V452: tussen twee lades van de groep ligt een ladeplank zonder drager. Het ladevak = de hoogte van het niveau
      // − (t + 2p), naar beneden op 0,5 (zoals DK3, zonder − p); de vloer erboven = de vloer + het ladevak + t + 2p
      // LK2, V453: met dit ladevak zijn de lades (LB, LV, LZ), hun aantal en de buitenmaat die van de Ladekast (O5) met
      // hetzelfde ladevak (de test: tests/h27-095-boven.test.ts, zoals LC9)
      if (j < N && plankOp(j - 1) === "tussen") {
        dragers.push(undefined);
        vloer.push(vloer[j - 1]! + rondKarton(hoogten[j - 1]!.hoogte! - ts, "in") + ts);
        continue;
      }
      // LK1, B10: de bovenste lade van de groep is het bovenste niveau: de bovenplaat ligt gelijk met de rand, geen
      // deksteunen (DK5 vervalt)
      if (j === N && plankOp(N - 1) === "boven") break;
      if (j < N) {
        const som = hoogten.slice(f, j).reduce((s, x) => s + (x.hoogte ?? 0), 0);
        const top = rondKarton(som - p - (tussen(j - 1) ? tsDek(j - 1) : 0), "in");
        // LC2: boven een lade zijn de zijden afgeleid
        const lade = ladeIn(niveaus[j - 1]);
        // H27.23, DI1, DI2: de eigen dikte van de drager van niveau j
        const dd = niveaus[j]!.dragerDikte;
        // H27.25, VZ2 (V324): onder een valse bodem rust de plaat op steunen rondom (de zijden afgeleid, soort steun)
        const vals = niveaus[j - 1]!.dek?.soort === "vals";
        dragers.push({ zijden: vals ? "rondom" : lade ? ladeDrager(lade.kant, v.b, v.h) : dragerVan(niveaus[j]!), soort: vals ? "steun" : dragerSoortVan(niveaus[j]!), top, basis, vanaf: f, ...(dd !== undefined ? { dikte: dd } : {}) });
        vloer.push(basis + top + p + (tussen(j - 1) ? tsDek(j - 1) : 0));
      } else {
        // DK2, DK5, MS6: de deksteunen van het bovenste niveau; de bovenkant van het beklede dek 0,5 onder de wandrand
        const dek = niveaus[N - 1]!.dek;
        if (!dek) break;
        // KP8 (bouwplan 0.8.6): ligt er een deksel, een kast of de doos boven (`dicht`), dan ligt een dekseltje of klep met
        // een knop (knophoogte + 1) lager, zoals LT3
        const knop = dek.soort !== "vast" && dek.greep === "knop" && dicht ? knopMaat(dek.knop).hoogte + 1 : 0;
        // H27.27, SPI3 (b), V370, V381: de acrylspiegel van het deksel van de basisdoos hangt d onder de bovenrand van de
        // wand: een dek eronder (ook een vaste bovenkant, MS6) ligt d lager, zoals een knop; knop en acrylspiegel tellen op.
        // (Een schuifdeksel ligt in zijn sleuf onder de geleider: niet hier.)
        // 27.31, SI1 (0.9.6, V536): een gevulde klep of een gevuld dekseltje ligt de dikte van de vulling lager (zoals de
        // knop, KP8): de vulling ligt óp de plaat en komt zo niet boven de rand. Zonder vulling: + 0 (G22)
        const lager = knop + (dicht && dek.soort !== "schuif" ? acryl : 0) + dekVulling(dek);
        // H27.25, SF2 (V322): een schuifdeksel ligt in de sleuf onder de geleider boven (5, met haar bovenkant gelijk met
        // de wand): de deksteun = de onderkant van de sleuf − p
        const schuif = dek.soort === "schuif";
        const top = schuif ? rondKarton(Hr - basis - p - GELEIDER.breedte - p - sleufWijdte(dek.dikte ?? t, p) - p, "in") : rondKarton(Hr - basis - DEK_PAS.onderRand - tsDek(N - 1) - p - lager, "in");
        // LC2: het dek boven een lade op het bovenste niveau: de zijden afgeleid, de soort steun of richel
        const lade = ladeIn(niveaus[N - 1]);
        const soort = dek.dragerSoort ?? "steun";
        // KP5: bij een klep zijn de zijden afgeleid (haaks op het scharnier, de scharniersteun ertussen); rondom blijft
        const klep = dek.soort === "klep" ? { lijst: klepZijden(dek.kant ?? "achter", dek.drager === "rondom"), scharnier: dek.kant ?? "achter" } : {};
        // SF2: de deksteunen van een schuifdeksel liggen langs de schuifrichting (afgeleid, zoals LC2)
        dragers.push({ zijden: lade ? ladeDrager(lade.kant, v.b, v.h) : schuif ? ladeDrager(schuifKant(dek, netto), v.b, v.h) : (dek.drager ?? "kort"), ...klep, soort: lade && soort === "vakken" ? "steun" : soort, top, basis, vanaf: f, ...(lager ? { verlaagd: lager } : {}), ...(dek.dragerDikte !== undefined ? { dikte: dek.dragerDikte } : {}) });
      }
    }
    const steunen = steunenVan(v.b, v.h, dragers, t, p);
    const geleiders = geleiderZijden(ruimte, maten, v);
    const uit = niveaus.map((bron, i): NiveauMaat => {
      // MR1: de vakmaat min de steunen van de niveaus erboven; DR3: een richel maakt geen cel smaller; DK4: een steun op
      // een tussenbodem boven deze cel ook niet
      // H27.23, DI2: elke steun met zijn eigen beklede dikte (somTs: zonder eigen dikte n × ts, zoals vóór 0.9.2)
      const n = (zijde: Steun["zijde"]) => somTs(steunen.filter((s) => s.zijde === zijde && s.niveau > i && s.vanaf <= i && !s.richel), t, p);
      // DR3, DK8: de richels van het niveau (of het dek) erboven: een module in deze cel blijft eronder
      const richel = steunen.find((s) => s.niveau === i + 1 && s.richel);
      const boven = dragers[i + 1];
      // DK3, DK8: onder een dek eindigt de cel aan de onderkant van het beklede dek (de bovenkant van de drager + p)
      const dekOp = !!bron.dek && (i < N - 1 || !!boven);
      // LK1, V452, B10: onder een ladeplank de vloer erboven − (t + 2p); onder de bovenplaat Hr + p − (t + 2p)
      const plank = plankOp(i);
      const plafond = plank === "tussen" ? vloer[i + 1]! - ts : plank === "boven" ? Hr + p - ts : i < N - 1 ? vloer[i + 1]! - (tussen(i) ? tsDek(i) : 0) : Hr;
      const onderDek = boven ? boven.basis + boven.top + p : plafond;
      // H27.27, SPI3 (a), V370: onder een klep of dekseltje met een acrylspiegel rekent DK8 met de onderkant van de
      // acrylspiegel (d lager); de deksteun blijft
      // (alleen een acrylspiegel die gebouwd wordt: de plaat van het dek en de zijden met een deksteun, zoals kaders.ts)
      const eigenPlaat = dekOp && boven ? dekPlaat(bron.dek!.soort, bron.dek!.soort === "schuif" ? schuifKant(bron.dek!, netto) : bron.dek!.kant, v.b, v.h, bron.dek!.soort === "schuif" ? t : klepDikte(bron.dek!, t), p, bron.dek!.speling?.waarde) : undefined;
      const spiegelD = i === N - 1 && eigenPlaat ? eigenSpiegelDikte(bron.dek, eigenPlaat, new Set(steunen.filter((s) => s.niveau === i + 1).map((s) => s.zijde as string))) : 0;
      const moduleTop = richel ? richel.basis + richel.voet : i === N - 1 && dekOp ? onderDek - spiegelD : undefined;
      // DR3, DK8, V38: de richels direct boven deze cel (een richel hangt alleen in de cel eronder, DR2)
      const r = (zijde: Steun["zijde"]) => somTs(steunen.filter((s) => s.zijde === zijde && s.niveau === i + 1 && s.richel), t, p);
      // H27.25, LW4 (V327): naast een losse wand verliest de cel ts aan de wanden met geleiders (zoals een steun, MR2)
      const gl = (zijde: Kant) => (geleiders.includes(zijde) ? ts : 0);
      const lengte = v.b - (n("links") + n("rechts")) - (gl("links") + gl("rechts"));
      const breedte = v.h - (n("achter") + n("voor")) - (gl("achter") + gl("voor"));
      const x = v.x + n("links") + gl("links");
      const y = v.y + n("achter") + gl("achter");
      const bakRuimte = richel ? { lengte: lengte - (r("links") + r("rechts")), breedte: breedte - (r("achter") + r("voor")), x: x + r("links"), y: y + r("achter") } : undefined;
      return {
        niveau: i,
        ...(hoogten[i]!.hoogte !== undefined ? { hoogte: hoogten[i]!.hoogte! } : {}),
        vastgezet: hoogten[i]!.vastgezet,
        vloer: vloer[i]!,
        netto: { lengte, breedte, hoogte: plafond - vloer[i]! },
        x,
        y,
        // LK1: een lade van de groep boven de onderste heeft geen drager
        ...(i > 0 && dragers[i] ? { drager: dragers[i]!.zijden, ...(bron.dragerSoort ? { dragerSoort: bron.dragerSoort } : {}) } : {}),
        ...(moduleTop !== undefined ? { moduleHoogte: moduleTop - vloer[i]! } : {}),
        ...(bakRuimte ? { bakRuimte } : {}),
        ...(boven ? { draagTop: boven.basis + boven.top - vloer[i]! } : {}),
        ...(dekOp && boven ? { dek: { tussen: i < N - 1, basis: boven.basis, top: boven.top, soort: bron.dek!.soort, plaat: eigenPlaat!, ...(boven.verlaagd ? { verlaagd: boven.verlaagd } : {}) } } : {}),
        bron,
        ...(groep?.get(i) ? { ladeGroep: { ...groep.get(i)!, ...(plank ? { plank } : {}) } } : {}),
      };
    });
    return { rij: v.rij, vak: v.vak, x: v.x, y: v.y, b: v.b, h: v.h, niveaus: uit, steunen };
  });
  return { maten, vakken };
}

// ------------------------------------------------------------------ de hele boom (MR16)

export interface BakInCel {
  bron: LosseBak;
  maten: LosseBakMaten;
  /** De hoek van de beklede bak in de ruimte van zijn cel (x langs de lengte, y langs de breedte). */
  x: number;
  y: number;
  /** MR16: de ruimte van de bak. */
  ruimte: RuimteMaten;
}

/** H27, 27.15 (bouwplan 0.8.6): een lade in een cel van de doos, met haar vak, haar opening en de wand in stroken. */
export interface LadeInCel {
  bron: Lade;
  kant: Kant;
  /** OP2, MR26: vol (het vak beslaat de hele lengte van de wand) of gedeeltelijk. De app kiest. */
  vol: boolean;
  /** OP2 (bouwplan 0.8.6, stap I): vol, uitsparing (de opening raakt de onderrand) of gat. */
  soort: OpeningSoort;
  /**
   * LC4, OP3 (stap I): een gedeeltelijke opening in de wandplaat (karton): x vanaf de linkerrand van de plaat, van buiten
   * gezien (MD15, V49), y vanaf de onderrand. Naar buiten op 0,5, met de randen van OP3 (8 tot de zijrand, 10 tussen
   * twee openingen; een gat ook 8 tot de onder- en bovenrand).
   */
  gebied?: Gebied;
  /** OP3: de opening is kleiner dan 20 (het gereedschap weigert; uit een bestand: een melding). */
  weigering?: OpeningWeigering;
  /**
   * LC3: het ladevak, gemeten na bekleden: `lengte` dwars op de schuifrichting, `hoogte` van de vloer tot het dek (of de
   * onderkant van de richels), `diepte` van de buitenkant van de wand tot de achtergrens van de cel.
   */
  vak: { lengte: number; hoogte: number; diepte: number; /** OP3: de lade volgt een smallere opening: het begin van het ladevak dwars, vanaf de hoek van de cel. */ van?: number };
  /** LC3, H11.5: de bouwsteen lade met dit vak (+ 2p), sl uit het ontwerp, tf = 0, r = `terug` (of 0). */
  maten: LadeMaten;
  /** LO1 (0.9.6, V623): zo ver ligt het front terug van de buitenkant van de wand (een lusje in de ladetoren); ontbreekt = 0. */
  terug?: number;
  /** LO1 (0.9.6, V623): een lade met een lusje in de ladetoren: het lusje blijft op zijn eigen front (`kortLusje`). */
  kortLusje?: true;
  /** LC4, OP2: de wandplaat (karton) aan de kant van de lade, de opening erin (vanaf de onderrand) en de stroken. */
  wand: { lengte: number; hoogte: number };
  opening: { z0: number; z1: number };
  strookOnder: number;
  strookBoven: number;
  /**
   * LR1–LR3, V447 (bouwplan 0.9, 0.9.5): de eigen ruimte van de lade, na de plaatsing van de opening (OP3: de ruimte volgt
   * de lade). Netto = de lade binnen (de bodem) − 2p, Hr = H − t − p. In het lokale assenstelsel van de lade: x (lengte)
   * dwars op de schuifrichting, y (breedte) van de achterwand van de lade naar het front. Ontbreekt = geen ruimte.
   */
  ruimte?: RuimteMaten;
  /**
   * FP1, FP2, V449, V450 (bouwplan 0.9, 0.9.5): de frontplaat óp de wand, in de assen van de wandplaat (zoals `gebied`):
   * de opening + 2 × 3, binnen de wandplaat, ten minste 0,5 boven de onderkant, 2 tot een buur, MR28. `dikte`: d.
   * Ontbreekt = geen frontplaat.
   */
  frontplaat?: { gebied: Gebied; dikte: number };
  /**
   * LN1, V444 (bouwplan 0.9, 0.9.5): de lade staat in een cel van een losse bak (de gastheer): het pad van de cel met de
   * bak, de dikte van de bak (zijn wanden, 27.23) en een sleutel van de bak (LC8: lades in verschillende bakken zijn
   * verschillende soorten). De wand, de opening en F horen bij de bak. Ontbreekt = een cel van de doos.
   */
  bak?: { pad: string; dikte: number; sleutel: string };
}

/**
 * H27, 27.17 (bouwplan 0.8.6): een deurtje in een buitenwand van een cel van de doos: de wandplaat, de opening (DT2, een
 * gat met 8 rondom, naar binnen op 0,5) en het karton van het deurtje (DT3).
 */
export interface DeurInCel {
  bron: Deur;
  kant: Kant;
  /** De wandplaat (karton) aan de kant van het deurtje (zoals LC4). */
  wand: { lengte: number; hoogte: number };
  /** DT2: de doorsnede van de cel aan die wand (plaatassen: x vanaf de linkerrand van buiten gezien, y vanaf de onderrand). */
  ruw: Gebied;
  /** DT2, OP3: de opening; per wand samen met de andere openingen geplaatst. */
  gebied: Gebied;
  /** OP3: de opening is kleiner dan 20 (het gereedschap weigert; uit een bestand: een melding). */
  weigering?: OpeningWeigering;
  /** DT3: het karton van het deurtje (lengte langs de wand, hoogte), exact en naar beneden op 0,5. */
  plaat: { lengte: number; hoogte: number; exact: { lengte: number; hoogte: number } };
  /**
   * H27.25, DH1–DH4: het deurtje ligt in een schot (SK of SL) aan de zijde `kant` van zijn cel. In de netto ruimte van
   * de doos: het schot loopt langs as `langs` (0 = x, 2 = z) van `a0` tot `a1`, zijn midden dwars ligt op `midden`; het
   * staat op de beklede bodem en is `hs` hoog. `ervoor`: de cel waarin het deurtje draait, `diepte` haaks op het schot.
   */
  schot?: { id: string; langs: 0 | 2; a0: number; a1: number; midden: number; hs: number; ervoor: string; diepte: number };
}

/** DT3 (voorstel): de spleet aan de scharnierzijde van een deurtje: g = t + 1 (H11.3, H18.1); H27.23, V299: t = de dikte van het deurtje. */
export const deurSpleet = (t: number) => t + 1;

export interface CelMaten extends NiveauMaat {
  /** MA6 */
  pad: string;
  /** MA7: het segment van de ruimte waarin de cel ligt. */
  segment: string;
  rij: number;
  vak: number;
  bak?: BakInCel;
  /**
   * MR27, DR6, MD13 (bouwplan 0.8.6): de eigen ruimte van de cel: de vakindeling op haar vloer, met de netto maat en de
   * hoogte van de cel. `dragend`: de schotten dragen het niveau (of het dek) erboven (DR6); hun hoogte `hs` is dan de
   * hoogte van de steun (DR1), anders de gewone schothoogte van H11.2.
   */
  eigen?: { ruimte: RuimteMaten; dragend: boolean; hs: number };
  /** LC1–LC4 (bouwplan 0.8.6): de lade in deze cel (een cel van de doos; LN1, 0.9.5: ook een cel van een losse bak). */
  lade?: LadeInCel;
  /** DT1–DT3 (bouwplan 0.8.6): het deurtje in deze cel (alleen in een cel van de doos). */
  deur?: DeurInCel;
  /** H29, IZ1, IZ3 (bouwplan 0.8.7): de gevouwen inzet in deze cel. */
  inzet?: InzetInCel;
  /** H27.27, VV5 (0.9.4): de vrije gaten van deze cel (`Niveau.gaten`), met hun plaat en hun kader. */
  gaten?: VrijGatInCel[];
  /** H27.27, BE1–BE3 (0.9.4): het plateau van grijsbord in deze cel (alleen in een cel van de doos, V387). */
  plateau?: PlateauInCel;
}

/** H1, bakBlokken: de wanden van de basisdoos per kant: B over de kopse kanten van C. */
export const WAND: Record<Kant, string> = { achter: "B1", voor: "B2", links: "C1", rechts: "C2" };

/**
 * H27.27, VV5, V366, V379: de weigeringen van een vrij gat (OP3: gatRand, gatKlein; gatDeur; gatVorm; voorstellen:
 * gatPlaats, gatSluiting).
 */
export type VrijGatWeigering = "gatRand" | "gatKlein" | "gatDeur" | "gatVorm" | "gatPlaats" | "gatSluiting";

/**
 * H27.27, VV5, V380: een vrij gat in zijn plaat. `plaat`: het blok van de wand (B1, B2, C1, C2) of van het schot (SK#,
 * SL#), met zijn maat; "" als er geen plaat is (gatPlaats). `gebied`: de omvattende rechthoek van de omtrek in de assen
 * van de plaat (x vanaf links, y vanaf onder; OP3, OP5); `omtrek`: de omtrek (VV2) in dezelfde assen.
 */
export interface VrijGatInCel {
  bron: VrijGat;
  plaat: string;
  maat: { lengte: number; hoogte: number };
  gebied: Gebied;
  omtrek: Punt[];
  weigering?: VrijGatWeigering;
}

/** H29, IZ3, IZ7 (bouwplan 0.8.7): een inzet in haar cel: de cel (lengte, breedte, hoogte), de maten en de hoek (x, y). */
export interface InzetInCel {
  bron: Inzet;
  cel: InzetCel;
  maten: InzetMaten;
  /** De hoek van de buitenmaat van de inzet in de ruimte: midden in de cel, met de speling rondom. */
  x: number;
  y: number;
}

/** H29, IZ3, IZ7, MD18: de maten van een inzet in een cel; de speling en de hoogte uit de parameters van de gebruiker. */
export function inzetInCel(bron: Inzet, vlak: { lengte: number; breedte: number; x: number; y: number }, hoogte: number): InzetInCel {
  const cel: InzetCel = { lengte: vlak.lengte, breedte: vlak.breedte, hoogte };
  const opties = { ...(bron.speling ? { speling: bron.speling.waarde } : {}), ...(bron.hoogte?.status === "vastgezet" ? { hoogte: bron.hoogte.waarde } : {}) };
  const maten = inzetMaten(cel, opties, bron.uitsnedes);
  return { bron, cel, maten, x: vlak.x + (vlak.lengte - maten.plateau.lengte) / 2, y: vlak.y + (vlak.breedte - maten.plateau.breedte) / 2 };
}

export interface RuimteMaten {
  /** "" = de doos; anders het pad van de cel met de bak. */
  pad: string;
  /** MA7 */
  segment: string;
  /** MA8 (a): het aantal bakken om deze ruimte, de eigen bak meegeteld (0 = de doos). */
  diepte: number;
  bron: Ruimte;
  netto: Rechthoek;
  /** MR1: van de beklede bodem tot de bovenrand van de wand. */
  Hr: number;
  maten: VakMaten;
  vakken: (Omit<VakCellen, "niveaus"> & { niveaus: CelMaten[] })[];
  /** LR1, LR2 (0.9.5): dit is de ruimte van een lade (V448: MR18 en MA8 (c) geven er één melding `ladeInhoud`). */
  lade?: true;
}

/**
 * H27, MR1, MR16: een ruimte met al haar cellen en de bakken daarin (met hun eigen ruimte). `dicht` (KP8, bouwplan 0.8.6):
 * boven de bovenrand van deze ruimte ligt iets: het deksel of de kast van de doos; voor een losse bak of een eigen
 * ruimte altijd (de doos, of het niveau of dek erboven).
 */
export function ruimteMaten(ruimte: Ruimte, netto: Rechthoek, Hr: number, t: number, p: number, pas: Pasregels = STANDAARD_PASREGELS, voor: Stap[] = [], sl = 1, dicht = voor.length > 0, acryl = 0, frontBoven = Infinity, bakLade?: { dikte: number; sleutel: string }, lusjeTerug = 0): RuimteMaten {
  const { maten, vakken } = ruimteCellen(ruimte, netto, Hr, t, p, dicht, acryl, voor.length === 0);
  const pad = maakPad(voor);
  const uit: RuimteMaten = {
    pad,
    segment: voor.length === 0 ? SEGMENT_DOOS : pad,
    diepte: voor.length,
    bron: ruimte,
    netto,
    Hr,
    maten,
    vakken: vakken.map((v) => ({
      ...v,
      niveaus: v.niveaus.map((n): CelMaten => {
        const stappen = [...voor, { rij: v.rij, vak: v.vak, niveau: n.niveau }];
        const basis: CelMaten = { ...n, pad: maakPad(stappen), segment: voor.length === 0 ? SEGMENT_DOOS : pad, rij: v.rij, vak: v.vak };
        // DT1, DT2: een deurtje in een cel van de doos (zonder eigen ruimte)
        const deur = voor.length === 0 && !n.bron.ruimte ? deurIn(n.bron) : undefined;
        // H27.25, DH1: een deurtje in een schot (geen schot, kruis, valklep of losse wand: geen deurtje; de kaders melden het)
        const inSchot = deur?.schot ? deurInSchot(deur, n, v, maten, vakken, ruimte, Hr, t, p) : undefined;
        const cel0: CelMaten = deur ? (deur.schot ? (inSchot ? { ...basis, deur: inSchot } : basis) : { ...basis, deur: deurInCel(deur, n, netto, Hr, t, p) }) : basis;
        // H27.27, VV5: de vrije gaten van de cel, in hun plaat (de kaders over de cellen heen volgen in `controleerVrijeGaten`)
        const cel: CelMaten = n.bron.gaten?.length ? { ...cel0, gaten: n.bron.gaten.map((g) => vrijGatInCel(g, voor.length === 0, v, maten, vakken, ruimte, netto, Hr, t, p)) } : cel0;
        // MR27, DR6 (MD13, DR10): een cel met een eigen ruimte heeft zelf geen module
        if (n.bron.ruimte) {
          const boven = v.niveaus[n.niveau + 1];
          // DR6: de schotten dragen het niveau erboven, of het dek op deze cel (bovenste niveau, deksteunen van de soort vakken)
          const dragend = boven ? boven.bron.dragerSoort === "vakken" : n.bron.dek?.dragerSoort === "vakken" && n.draagTop !== undefined;
          // DR1, DR6: de bovenkant van een dragend schot = de bovenkant van de steun (al op 0,5; "overig" haalt alleen de
          // rekenruis weg); MR27, H11.2: anders de netto hoogte van de cel − 1, naar beneden (hs = Hi − p − 1)
          const hs = dragend ? rondKarton(n.draagTop!, "overig") : schotHoogte(n.netto.hoogte + p, p);
          return { ...cel, eigen: { ruimte: ruimteMaten(n.bron.ruimte, { lengte: n.netto.lengte, breedte: n.netto.breedte }, n.netto.hoogte, t, p, pas, stappen), dragend, hs } };
        }
        // LC1 (c): een lade staat in een cel van de doos; LN1, V444 (0.9.5): of in een cel van een losse bak (`bakLade`):
        // de bak is de gastheer, met zijn eigen dikte en sl van het ontwerp (alleen voor de lade: de schotten en de
        // steunen in de bak houden t)
        const lade = ladeIn(n.bron);
        if (lade && voor.length === 0) return { ...cel, lade: ladeInCel(lade, n, v, netto, Hr, t, p, sl, t, lusjeTerug) };
        // (DI1: de lade zelf zonder eigen dikte heeft t van het ontwerp, niet die van de bak; stap E, INV3: zo zijn de
        // stuklijst en 3D gelijk)
        if (lade && bakLade) return { ...cel, lade: { ...ladeInCel(lade, n, v, netto, Hr, bakLade.dikte, p, sl, t), bak: { pad: maakPad(voor), ...bakLade } } };
        // IZ12: een inzet staat op de vloer van een cel van de doos of van een losse bak; onder richels tussen de richels
        const inzet = inzetIn(n.bron);
        if (inzet) return { ...cel, inzet: inzetInCel(inzet, n.bakRuimte ?? { lengte: n.netto.lengte, breedte: n.netto.breedte, x: n.x, y: n.y }, n.moduleHoogte ?? n.netto.hoogte) };
        // H27.27, BE1, V387: een plateau van grijsbord in een cel van de doos (in een losse bak, een eigen ruimte of naast
        // een deurtje (voorstel bij V372: de aanslag DT5 ligt in de cel): het kader plateauCel); de steunen rondom staan in
        // de netto ruimte van de cel, Hc tot de onderkant van een richel (DR3)
        const plateau = plateauIn(n.bron);
        if (plateau && voor.length === 0 && !deurIn(n.bron)) return { ...cel, plateau: plateauInCel(plateau, n, t, p) };
        const bron = bakIn(n.bron);
        if (!bron) return cel;
        // MR19: een schuifbak schuift langs de lange zijden van zijn vak, over de steunen (MR13)
        // DR3: onder een richel is de cel voor de bak zo hoog als de onderkant van de richel
        // DR3, DK8, V38: onder richels staat de bak tussen de richels
        const vlak = n.bakRuimte ?? { lengte: n.netto.lengte, breedte: n.netto.breedte, x: n.x, y: n.y };
        // H27.23, DI3, V297: de losse bak met zijn eigen dikte; de buitenmaat volgt de cel, de dikte gaat naar binnen
        const m = losseBakMaten({ lengte: vlak.lengte, breedte: vlak.breedte, hoogte: n.moduleHoogte ?? n.netto.hoogte }, bron, bron.dikte ?? t, p, pas, v.b < v.h - 1e-9 ? "breedte" : "lengte");
        // MR16: de ruimte van een bak: netto Li − 2p × Wi − 2p, Hr = Hi − p
        // LN1, V444 (0.9.5): een lade in een cel van deze bak (alleen een bak in een cel van de doos, B2) rekent met de
        // dikte van de bak en met sl van het ontwerp; zonder lade gaat er niets anders in (G22)
        const metLade = voor.length === 0 && Object.values(bron.ruimte.inhoud).some((ns) => ns.some((x) => ladeIn(x)));
        const inBakLade = metLade ? { dikte: bron.dikte ?? t, sleutel: `${m.Li}|${m.Wi}|${m.Hi}|${JSON.stringify(bron)}` } : undefined;
        return { ...cel, bak: { bron, maten: m, x: vlak.x + m.speling.lengte, y: vlak.y + m.speling.breedte, ruimte: metLade ? ruimteMaten(bron.ruimte, m.bak.netto, m.Hi - p, t, p, pas, stappen, sl, undefined, 0, Infinity, inBakLade) : ruimteMaten(bron.ruimte, m.bak.netto, m.Hi - p, t, p, pas, stappen) } };
      }),
    })),
  };
  // LN1, OP3 (0.9.5): de gedeeltelijke openingen van de lades in de wanden van de bak, per wand samen geplaatst (met de
  // dikte van de bak); de ruimte van een lade erin volgt de plaatsing (LR1)
  if (bakLade) {
    const geplaatst = new Map(plaatsLadeOpeningen(uit.vakken.flatMap((v) => v.niveaus), netto, bakLade.dikte, p, sl).map((c) => [c.pad, c]));
    return { ...uit, vakken: uit.vakken.map((v) => ({ ...v, niveaus: v.niveaus.map((c) => metLadeRuimte(geplaatst.get(c.pad) ?? c, t, p, pas, sl)) })) };
  }
  if (voor.length > 0) return uit;
  // K5, MR26, LC1 (stap L): een lade in een vak van de eigen ruimte van een cel van de doos (MD13). Haar vak, haar opening
  // en de wand zijn die van de doos: de cel gemeten vanaf de hoek van de doos (x, y) en vanaf haar bodem (de vloer).
  const binnen: CelMaten[] = [];
  const metBinnen = uit.vakken.map((v) => ({
    ...v,
    niveaus: v.niveaus.map((n): CelMaten => {
      if (!n.eigen) return n;
      const er = n.eigen.ruimte;
      const vakken = er.vakken.map((iv) => ({
        ...iv,
        niveaus: iv.niveaus.map((c): CelMaten => {
          const lade = ladeIn(c.bron);
          if (!lade || c.bron.ruimte) return c;
          const inDoos: CelMaten = { ...c, x: n.x + c.x, y: n.y + c.y, vloer: n.vloer + c.vloer };
          const lc = ladeInCel(lade, inDoos, { x: n.x + iv.x, y: n.y + iv.y, b: iv.b, h: iv.h }, netto, Hr, t, p, sl, t, lusjeTerug);
          binnen.push({ ...inDoos, lade: lc });
          return { ...c, lade: lc };
        }),
      }));
      return { ...n, eigen: { ...n.eigen, ruimte: { ...er, vakken } } };
    }),
  }));
  // OP3, LC4 (stap I), DT2 (stap J): de gedeeltelijke openingen van de lades en de deurtjes per wand samen plaatsen; de
  // lade volgt haar opening, het deurtje past erin
  // FP2 (0.9.5): daarna de frontplaten, per wand samen met de openingen
  const geplaatst = metFrontplaten(plaatsLadeOpeningen([...metBinnen.flatMap((v) => v.niveaus), ...binnen], netto, t, p, sl), frontBoven);
  const per = new Map(geplaatst.map((c) => [c.pad, c]));
  // (een cel in een eigen ruimte houdt haar eigen maten; alleen haar lade komt uit de plaatsing)
  const binnenLade = (c: CelMaten): CelMaten => (c.lade && per.get(c.pad)?.lade ? { ...c, lade: per.get(c.pad)!.lade! } : c);
  // LR1, V447 (0.9.5): de ruimte van een lade, na de plaatsing (de lade kan lager zijn geworden)
  const metRuimte = (c: CelMaten): CelMaten => metLadeRuimte(c, t, p, pas, sl);
  return controleerVrijeGaten({
    ...uit,
    vakken: metBinnen.map((v) => ({
      ...v,
      niveaus: v.niveaus.map((c) => {
        const x = metRuimte(per.get(c.pad) ?? c);
        if (!x.eigen) return x;
        return { ...x, eigen: { ...x.eigen, ruimte: { ...x.eigen.ruimte, vakken: x.eigen.ruimte.vakken.map((iv) => ({ ...iv, niveaus: iv.niveaus.map((y) => metRuimte(binnenLade(y))) })) } } };
      }),
    })),
  });
}

/**
 * LR1–LR3, V447 (bouwplan 0.9, 0.9.5): de eigen ruimte van de lade in een cel (zoals de ruimte van een losse bak, MR16):
 * netto = de lade binnen (de bodem, karton) − 2p (LD4), Hr = H − t − p (de lade op haar bodem, met haar eigen dikte; zo
 * blijft de schothoogte van LD4 gelijk). De schotten en de dragers erin houden t van het ontwerp (zoals in een bak).
 * Een cel zonder lade of een lade zonder ruimte: dezelfde cel (G22).
 */
function metLadeRuimte(c: CelMaten, t: number, p: number, pas: Pasregels, sl: number): CelMaten {
  const lc = c.lade;
  const bron = lc?.bron.ruimte;
  if (!lc || !bron) return c;
  const stappen = leesPad(c.pad);
  if (!stappen) return c;
  const l = lc.maten;
  // LR1: netto = de bodem − 2p; Hr = H − td − p
  const netto = { lengte: l.bodem.lengte - 2 * p, breedte: l.bodem.breedte - 2 * p };
  const Hr = l.hoogte - (lc.bron.dikte ?? t) - p;
  // LR1: boven de ruimte ligt de doos (dicht)
  const ruimte: RuimteMaten = { ...ruimteMaten(bron, netto, Hr, t, p, pas, stappen, sl, true), lade: true };
  return { ...c, lade: { ...lc, ruimte } };
}

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/**
 * H27.27, VV5, V380 (0.9.4): een vrij gat in zijn plaat. Zonder `schot` de buitenwand aan de zijde `kant` van de cel (de
 * wandplaat B of C, van buiten gezien, MD15); met `schot` het schot aan die zijde (SK of SL; een schot langs x gezien van
 * voor, langs z van links: x vanaf het begin van het schot). x en y van de vorm zijn het midden op de plaat. De app kiest
 * niets (VV5): de omtrek (VV2) en haar omvattende rechthoek worden alleen getoetst.
 * - gatPlaats (voorstel): de cel ligt niet in de doos (een losse bak, een eigen ruimte), de wand is geen buitenwand van de
 *   cel, of er is aan die zijde geen schot van de methode doorlopend (kruis, losse wand: zoals DH1).
 * - gatKlein (OP3): de vorm of haar omvattende rechthoek is in een richting kleiner dan 20, of de omtrek heeft minder
 *   dan 3 punten of geen oppervlak.
 * - gatRand (OP3): de omvattende rechthoek ligt minder dan 8 van de rand van de plaat.
 */
function vrijGatInCel(g: VrijGat, inDoos: boolean, v: VakCellen, maten: VakMaten, vakken: VakCellen[], ruimte: Ruimte, netto: Rechthoek, Hr: number, t: number, p: number): VrijGatInCel {
  const omtrek = omtrekVan(g.vorm, BOOG_VV2);
  const xs = omtrek.map((q) => q[0]);
  const ys = omtrek.map((q) => q[1]);
  // OP3, OP5: de omvattende rechthoek van de vorm. Een cirkel, ovaal of (afgeronde) rechthoek bij een draai van een
  // veelvoud van 90°: l × b (bij 90° of 270° omgewisseld; de echte vorm, ook als de boogpunten de top net missen). Anders
  // (een veelhoek of SVG-vorm: haar punten worden niet naar l × b geschaald; een andere draai) die van de omtrek.
  const k = (g.vorm.draai ?? 0) / 90;
  const recht = g.vorm.vorm !== "veelhoek" && Math.abs(k - Math.round(k)) < 1e-9;
  const [hl, hb] = Math.abs(Math.round(k)) % 2 === 1 ? [g.vorm.b / 2, g.vorm.l / 2] : [g.vorm.l / 2, g.vorm.b / 2];
  const gebied: Gebied = recht
    ? { x0: r6(g.vorm.x - hl), x1: r6(g.vorm.x + hl), y0: r6(g.vorm.y - hb), y1: r6(g.vorm.y + hb) }
    : omtrek.length
      ? { x0: r6(Math.min(...xs)), x1: r6(Math.max(...xs)), y0: r6(Math.min(...ys)), y1: r6(Math.max(...ys)) }
      : { x0: g.vorm.x, x1: g.vorm.x, y0: g.vorm.y, y1: g.vorm.y };
  const zonder = (weigering: VrijGatWeigering): VrijGatInCel => ({ bron: g, plaat: "", maat: { lengte: 0, hoogte: 0 }, gebied, omtrek, weigering });
  if (!inDoos) return zonder("gatPlaats");
  let plaat: string;
  let maat: { lengte: number; hoogte: number };
  if (g.schot) {
    // V398: een doorlopend schot heeft geen cel ervoor nodig (aan de andere kant mogen meer vakken liggen)
    const s = schotLangs(g.kant, v, maten, vakken, ruimte);
    if (!s) return zonder("gatPlaats");
    // DH2: het schot is de netto lengte van zijn stuk (naar beneden op 0,5) bij hs (H11.2)
    plaat = s.id;
    maat = { lengte: rondKarton(s.a1 - s.a0, "in"), hoogte: schotHoogte(Hr + p, p) };
  } else {
    if (!buitenwanden(v, netto).some((w) => w.kant === g.kant)) return zonder("gatPlaats");
    // LC4: de wandplaat B (Li + 2t) of C (Wi) bij Hi + t (H1)
    const langsY = g.kant === "voor" || g.kant === "achter";
    plaat = WAND[g.kant];
    maat = { lengte: langsY ? netto.lengte + 2 * p + 2 * t : netto.breedte + 2 * p, hoogte: Hr + p + t };
  }
  const uit: VrijGatInCel = { bron: g, plaat, maat, gebied, omtrek };
  // OP3: ten minste 20 in elke richting (de vorm zelf en haar omvattende rechthoek)
  const min = OPENING.min - 1e-9;
  // OP3, VV2: een omtrek van minder dan 3 punten of zonder oppervlak is geen gat
  const opp = Math.abs(omtrek.reduce((som, q, i) => som + q[0] * omtrek[(i + 1) % omtrek.length]![1] - omtrek[(i + 1) % omtrek.length]![0] * q[1], 0)) / 2;
  if (omtrek.length < 3 || opp < 1e-6 || Math.min(g.vorm.l, g.vorm.b) < min || gebied.x1 - gebied.x0 < min || gebied.y1 - gebied.y0 < min) return { ...uit, weigering: "gatKlein" };
  // OP3: ten minste 8 tot de rand van de plaat
  const rand = OPENING.rand - 1e-9;
  if (gebied.x0 < rand || gebied.y0 < rand || maat.lengte - gebied.x1 < rand || maat.hoogte - gebied.y1 < rand) return { ...uit, weigering: "gatRand" };
  // V398 volgt in `metCelDelen` (na de andere weigeringen: één oorzaak, één melding)
  return uit;
}

/**
 * V398: het deel van een plaat dat bij een cel hoort (in plaatassen; oneindig = tot de rand van de plaat) en de
 * aansluitingen erin. V411: `onder` = de onderkant van een tussenbodem of vast dek: alleen een gat eronder (of erdoor)
 * houdt er 8 van; de bovenkant is geen aansluiting.
 */
interface CelDeel {
  deel: Gebied;
  aansluitingen: (Gebied & { onder?: true })[];
}

/** De zijde tegenover een kant. */
const TEGENOVER: Record<Kant, Kant> = { voor: "achter", achter: "voor", links: "rechts", rechts: "links" };

/**
 * V398: van de ruimte (u langs de plaat, y vanaf de beklede bodem van de ruimte) naar de assen van de plaat van een vrij
 * gat (x vanaf links, y vanaf onder; OP5). Een buitenwand van buiten gezien (MD15, `naarPlaat`), zijn onderrand t + p
 * onder de beklede bodem; een schot gezien vanuit de cel van het gat (V380: x vanaf het begin van het schot), op de
 * beklede bodem. `langs`: de as van de ruimte langs de plaat (0 = x, 2 = y van de ruimte).
 */
function plaatAssen(g: VrijGat, v: VakCellen, maten: VakMaten, vakken: VakCellen[], ruimte: Ruimte, netto: Rechthoek, t: number, p: number): { X: (u: number) => number; Y: (y: number) => number; langs: 0 | 2; a0: number; a1: number; schot?: { id: string; langs: 0 | 2; a0: number; a1: number; ervoor?: VakCellen } } | undefined {
  if (g.schot) {
    const s = schotLangs(g.kant, v, maten, vakken, ruimte);
    if (!s) return undefined;
    // V380: een schot gezien van voor (langs x) of van links (langs z), van welke kant de cel ook ligt: x vanaf het begin
    // van het schot, zoals de stuklijst (SO#) en 3D (vrijGatBlokken) het gat zetten
    const X = (u: number) => u - s.a0;
    return { X, Y: (y) => y, langs: s.langs, a0: s.a0, a1: s.a1, schot: s };
  }
  const langsY = g.kant === "voor" || g.kant === "achter";
  return { X: naarPlaat(g.kant, netto, t, p), Y: (y) => t + p + y, langs: langsY ? 0 : 2, a0: 0, a1: langsY ? netto.lengte : netto.breedte };
}

/**
 * V398 (voorlopig): het deel van de plaat van een vrij gat dat bij zijn cel hoort: langs de plaat de breedte van het vak
 * (aan de rand van de doos of van het schot: tot de rand van de plaat, waar OP3 8 vraagt), in de hoogte die van het
 * niveau (van de vloer van de cel tot de vloer van het niveau erboven, min een tussenbodem; het onderste niveau vanaf de
 * onderrand, het bovenste tot de bovenrand). De aansluitingen (MR2, MR12, DR1, DR2, GL1, H11.2):
 * - een schot tussen twee vakken langs de plaat (ts breed, hs hoog), en bij een losse wand de geleiders op de wand;
 * - elke steun, deksteun, scharniersteun of richel van het vak (en bij een schot ook van de vakken aan de andere kant)
 *   die tegen de plaat staat (aan die zijde) of er met zijn kop tegenaan staat (aan een dwarse zijde, als hij tot die
 *   zijde loopt), van zijn voet tot zijn beklede bovenkant;
 * - V411: de magneetsteun en het magneetvlak van een klep of dekseltje (V151) tegen de plaat, de aanslag van een deurtje
 *   (DT5) met haar kop tegen de plaat, en de onderkant van een tussenbodem of vast dek (over de breedte van het vak).
 */
function celDeel(g: VrijGat, v: VakCellen, n: NiveauMaat, maten: VakMaten, vakken: VakCellen[], ruimte: Ruimte, netto: Rechthoek, Hr: number, t: number, p: number): CelDeel | undefined {
  const as = plaatAssen(g, v, maten, vakken, ruimte, netto, t, p);
  if (!as) return undefined;
  const { X, Y, langs, a0, a1 } = as;
  const ts = schotDikte(t, p);
  const hs = schotHoogte(Hr + p, p);
  const span = (x: { x: number; y: number; b: number; h: number }): [number, number] => (langs === 0 ? [x.x, x.x + x.b] : [x.y, x.y + x.h]);
  // van een stuk langs de plaat (u0 … u1) en een hoogte (y0 … y1) in de ruimte naar een gebied op de plaat
  const gebiedVan = (u0: number, u1: number, y0: number, y1: number): Gebied => {
    const [p0, p1] = [X(u0), X(u1)];
    return { x0: Math.min(p0, p1), x1: Math.max(p0, p1), y0: Y(y0), y1: Y(y1) };
  };
  // het deel van de cel: de breedte van het vak; aan de rand van de plaat (de hoek van de doos, het einde van het schot) oneindig
  const [u0, u1] = span(v);
  const rand = (u: number, buiten: number) => (Math.abs(u - a0) < EPS || Math.abs(u - a1) < EPS ? buiten : u);
  const ex = [X(rand(u0, a0 - 1e6)), X(rand(u1, a1 + 1e6))];
  const laatste = n.niveau === v.niveaus.length - 1;
  const deel: Gebied = {
    x0: Math.min(...ex),
    x1: Math.max(...ex),
    y0: n.niveau === 0 ? -Infinity : Y(n.vloer),
    y1: laatste ? Infinity : Y(n.vloer + n.netto.hoogte),
  };
  const aansluitingen: CelDeel["aansluitingen"] = [];
  // de schotten tussen de vakken langs de plaat: bij een buitenwand de vakken die de wand raken (het vak zelf), bij een
  // schot de vakken aan beide kanten (H11.2: hs hoog, op de beklede bodem)
  const kanten: { vak: VakCellen; zijde: Kant }[] = [{ vak: v, zijde: g.kant }];
  if (as.schot) {
    const [b0, b1] = span(v);
    const tegen = TEGENOVER[g.kant];
    const rij = as.schot.id.startsWith("SL") ? v.rij + (g.kant === "voor" || g.kant === "rechts" ? 1 : -1) : undefined;
    for (const w of vakken) {
      if (w === v) continue;
      const [c0, c1] = span(w);
      const naast = rij !== undefined ? w.rij === rij : as.schot.ervoor === w;
      if (naast && c1 > b0 + EPS && c0 < b1 - EPS) kanten.push({ vak: w, zijde: tegen });
    }
  }
  for (const { vak } of kanten) {
    const [c0, c1] = span(vak);
    for (const [e, naar] of [[c0, -1], [c1, 1]] as const) {
      if (Math.abs(e - a0) < EPS || Math.abs(e - a1) < EPS) continue;
      aansluitingen.push(gebiedVan(e, e + naar * ts, 0, hs));
    }
  }
  // GL1, LW4: de geleiders van een losse wand op deze wand (5 breed, de sleuf ertussen), aan de kant van de losse wand
  if (!g.schot && geleiderZijden(ruimte, maten, v).includes(g.kant)) {
    const los = (ruimte.losseWanden ?? []).filter((i) => i >= 0 && i < maten.rijen.length - 1);
    const d = sleufWijdte(t, p) / 2 + p - ts / 2;
    // V411, GL1: de geleider is bekleed met het binnenpapier zoals een steun (MR2): met haar papier (p aan elke rand)
    if (los.includes(v.rij)) aansluitingen.push(gebiedVan(u1 - d - GELEIDER.breedte - p, u1 - d + p, 0, hs));
    if (los.includes(v.rij - 1)) aansluitingen.push(gebiedVan(u0 + d - p, u0 + d + GELEIDER.breedte + p, 0, hs));
  }
  // MR2, MR12, DR1, DR2: de steunen en richels die tegen de plaat staan of er met hun kop tegenaan staan; V413, BE5, VZ2:
  // ook de steunen rondom een plateau (in de netto ruimte van zijn cel, zoals modules.ts ze bouwt)
  for (const { vak, zijde } of kanten)
    for (const { r: vk, steunen } of [{ r: vak, steunen: vak.steunen }, ...plateauSteunenVan(vak, t, p)])
    for (const s of steunen) {
      const st = steunTs(s, t, p);
      const langsX = zijde === "voor" || zijde === "achter";
      const [b0, lengte, dwars] = langsX ? [vk.x, vk.b, vk.h] : [vk.y, vk.h, vk.b];
      let u: [number, number] | undefined;
      if (s.zijde === zijde) u = [b0 + s.begin, b0 + s.begin + s.vrij];
      else if (s.zijde !== TEGENOVER[zijde]) {
        // een dwarse steun loopt van `begin` tot `begin + vrij` vanaf achter (links, rechts) of links (achter, voor)
        const eind = zijde === "voor" || zijde === "rechts";
        const raakt = eind ? s.begin + s.vrij > dwars - EPS : s.begin < EPS;
        if (!raakt) continue;
        const plus = s.zijde === "rechts" || s.zijde === "voor";
        const rd = plus ? b0 + lengte - s.afstand : b0 + s.afstand;
        u = plus ? [rd - st, rd] : [rd, rd + st];
      }
      if (!u) continue;
      // de voet (een richel hangt hoger) tot de beklede bovenkant (de vloer van wat erop rust)
      aansluitingen.push(gebiedVan(u[0], u[1], s.basis + s.voet, s.basis + s.voet + s.hoogte + p));
    }
  for (const { vak, zijde } of kanten) {
    const [c0, c1] = span(vak);
    // V411, MG23, V151: de magneetsteun en het magneetvlak onder de vrije rand van een klep of dekseltje, tegen de plaat
    const mv = magneetvlakIn(vak, geleiderZijden(ruimte, maten, vak), t, p);
    if (mv && mv.vrij === zijde) aansluitingen.push(gebiedVan(mv.u[0], mv.u[1], mv.y[0], mv.y[1]));
    for (const c of vak.niveaus as CelMaten[]) {
      // V411, DK1: de onderkant van een tussenbodem of vast dek (niet een valse bodem: die ligt op steunen rondom), over
      // de breedte van het vak; het beklede dek is (zijn dikte of t) + 2p dik
      if (c.dek && c.dek.soort !== "vals" && (c.dek.tussen || c.dek.soort === "vast")) {
        const onder = c.dek.basis + c.dek.top + p;
        aansluitingen.push({ ...gebiedVan(c0, c1, onder, onder + (c.bron.dek?.dikte ?? t) + 2 * p), onder: true });
      }
      // V411, DT5: de aanslag van een deurtje met haar kop tegen de plaat
      const a = c.deur && !c.deur.weigering ? aanslagKop(c, vak, zijde, netto, t, p) : undefined;
      if (a) aansluitingen.push(gebiedVan(a.u[0], a.u[1], a.y[0], a.y[1]));
    }
  }
  return { deel, aansluitingen };
}

/**
 * V413, BE5, VZ2 (0.9.4): de steunen rondom het plateau van elke cel van een vak (een steun lager dan 5 vervalt, BE3), in
 * de netto ruimte van de cel, zoals modules.ts ze bouwt: zij houden een vrij gat in de wand erachter 8 (V411).
 */
function plateauSteunenVan(vak: VakCellen, t: number, p: number): { r: { x: number; y: number; b: number; h: number }; steunen: Steun[] }[] {
  const uit: { r: { x: number; y: number; b: number; h: number }; steunen: Steun[] }[] = [];
  for (const n of vak.niveaus as CelMaten[]) {
    const st = n.plateau?.maten.steun ?? 0;
    if (st <= 0) continue;
    const steunen = steunenVan(n.netto.lengte, n.netto.breedte, [undefined, { zijden: "rondom", soort: "steun", top: st, basis: n.vloer, vanaf: n.niveau }], t, p);
    uit.push({ r: { x: n.x, y: n.y, b: n.netto.lengte, h: n.netto.breedte }, steunen });
  }
  return uit;
}

/**
 * V411, MG23, V151, V154, V181 (0.9.4): het magneetvlak en zijn steun onder de vrije rand van een klep of dekseltje op
 * het bovenste niveau van een vak, zoals `magneetvlak` (klep.ts) ze bouwt: tegen de wand of het schot aan de vrije zijde
 * (klep: tegenover het scharnier; dekseltje: de eerste zijde zonder deksteun), langs die zijde tussen de beklede
 * deksteunen ernaast − 2p, naar beneden op 0,5, in het midden (`u`, met het papier); van de vloerplaat tot de beklede
 * bovenkant van het vlak, op de hoogte van de deksteunen (`y`). Geen vlak (zoals het gereedschap, V181): een cel met een
 * module of eigen ruimte, zonder vloer eronder (niveau 1 of een vaste tussenbodem), korter dan 60 haaks op de vrije rand,
 * een deksteun of geleider aan de vrije zijde.
 */
function magneetvlakIn(vak: VakCellen, geleiders: Kant[], t: number, p: number): { vrij: Kant; u: [number, number]; y: [number, number] } | undefined {
  const N = vak.niveaus.length;
  const c = vak.niveaus[N - 1]!;
  const dek = c.bron.dek;
  if (!c.dek || !dek?.magneet || (dek.soort !== "klep" && dek.soort !== "los")) return undefined;
  if (c.bron.module || c.bron.ruimte || (N > 1 && vak.niveaus[N - 2]!.bron.dek?.soort !== "vast")) return undefined;
  const deksteunen = vak.steunen.filter((s) => s.niveau === N);
  const vrij: Kant = dek.soort === "klep" ? TEGENOVER[dek.kant ?? "achter"] : ((["voor", "rechts", "achter", "links"] as const).find((z) => !deksteunen.some((s) => s.zijde === z)) ?? "voor");
  const langsX = vrij === "voor" || vrij === "achter";
  if ((langsX ? vak.h : vak.b) < MAGNEET_CEL - 1e-9 || deksteunen.some((s) => s.zijde === vrij) || geleiders.includes(vrij)) return undefined;
  // de beklede deksteunen aan de zijden ernaast begrenzen het vlak
  const [laag, hoogZ]: [Zijde, Zijde] = langsX ? ["links", "rechts"] : ["achter", "voor"];
  const dik = (z: Zijde) => Math.max(0, ...deksteunen.filter((s) => s.zijde === z).map((s) => s.afstand + steunTs(s, t, p)));
  const [a0, A] = langsX ? [vak.x, vak.b] : [vak.y, vak.h];
  const lo = a0 + dik(laag);
  const hi = a0 + A - dik(hoogZ);
  const lengte = rondKarton(hi - lo - 2 * p, "in");
  const m = (lo + hi) / 2;
  return { vrij, u: [m - lengte / 2 - p, m + lengte / 2 + p], y: [c.dek.basis, c.dek.basis + c.dek.top + p] };
}

/**
 * V411, DT5, V23, V117 (0.9.4): de kop van de aanslag van het deurtje in cel `c` tegen de plaat aan de zijde `zijde` van
 * het vak (een dwarse zijde): alleen als de cel daar tot het vak loopt (geen steun of geleider ertussen) en de aanslag
 * tot de rand van de cel loopt (een spleet van ten hoogste 0,1 is contact, O16). In de ruimte: haaks op de plaat van het
 * deurtje ts diep (de aanslag van t, bekleed, op het binnenpapier van de wand of het schot); in de hoogte van haar
 * onderkant tot haar beklede bovenkant.
 */
function aanslagKop(c: CelMaten, vak: VakCellen, zijde: Kant, netto: Rechthoek, t: number, p: number): { u: [number, number]; y: [number, number] } | undefined {
  const d = c.deur!;
  if (d.kant === zijde || d.kant === TEGENOVER[zijde]) return undefined;
  const langsK = d.kant === "voor" || d.kant === "achter";
  const hoog = zijde === "rechts" || zijde === "voor";
  const celRand = langsK ? (hoog ? c.x + c.netto.lengte : c.x) : hoog ? c.y + c.netto.breedte : c.y;
  const vakRand = langsK ? (hoog ? vak.x + vak.b : vak.x) : hoog ? vak.y + vak.h : vak.y;
  if (Math.abs(celRand - vakRand) > EPS) return undefined;
  // van een maat langs de plaat van het deurtje naar x in die plaat (zoals deurInCel en deurInSchot)
  const s = d.schot;
  const X = s ? (u: number) => (d.kant === "voor" || d.kant === "links" ? u - s.a0 : s.a1 - u) : naarPlaat(d.kant, netto, t, p);
  const a = aanslagVan(d);
  const xr = X(vakRand);
  if (Math.min(Math.abs(a.X[0] - xr), Math.abs(a.X[1] - xr)) > 0.1 + EPS) return undefined;
  const ts = schotDikte(t, p);
  const kHoog = d.kant === "voor" || d.kant === "rechts";
  const kRand = langsK ? (kHoog ? vak.y + vak.h : vak.y) : kHoog ? vak.x + vak.b : vak.x;
  // de plaat van een wand begint t + p onder de beklede bodem; een schot staat erop
  const dy = s ? 0 : t + p;
  const [Y0, Y1] = a.Y ?? [d.gebied.y0, d.gebied.y0 + a.hoogte];
  return { u: kHoog ? [kRand - ts, kRand] : [kRand, kRand + ts], y: [Y0 - dy, Y1 - dy + p] };
}

/** V398, OP3: het gebied ligt in het deel van de cel en ten minste 8 van elke aansluiting (zoals de 10 tussen twee openingen gemeten). */
function binnenCelDeel(gb: Gebied, c: CelDeel): boolean {
  const e = 1e-9;
  if (gb.x0 < c.deel.x0 - e || gb.x1 > c.deel.x1 + e || gb.y0 < c.deel.y0 - e || gb.y1 > c.deel.y1 + e) return false;
  // V411: de onderkant van een dek telt alleen voor een gat eronder (of erdoor)
  return c.aansluitingen.every((a) => (a.onder && gb.y0 >= a.y1 - e) || tussenGebieden(gb, a) >= OPENING.rand - e);
}

/** OP3: de afstand tussen twee rechthoeken, zoals bij twee openingen: de grootste vrije ruimte langs x of y (negatief = overlap). */
const tussenGebieden = (a: Gebied, b: Gebied) => Math.max(b.x0 - a.x1, a.x0 - b.x1, b.y0 - a.y1, a.y0 - b.y1);

/**
 * H27.27, VV5, V366, V379 (0.9.4): de kaders van de vrije gaten over de cellen van de doos heen. Een gat dat al een
 * weigering heeft, houdt die.
 * - gatVorm (V379): de wand heeft een eigen vorm (de uitsparing van een schuifdeksel, SF1).
 * - gatDeur (V366): de wand van een deurtje of een lade, of het schot met een deurtje.
 * - gatRand (OP3): minder dan 10 tot een ander vrij gat in dezelfde plaat.
 * Zonder vrije gaten verandert er niets (G22).
 */
function controleerVrijeGaten(doos: RuimteMaten): RuimteMaten {
  const doosCellen = doos.vakken.flatMap((v) => v.niveaus);
  if (!doosCellen.some((c) => c.gaten?.length)) return doos;
  // alle cellen van de doos, ook die van een eigen ruimte (een lade daarin zit in de wand van de doos, K5)
  const alle = doosCellen.flatMap((c) => [c, ...(c.eigen ? c.eigen.ruimte.vakken.flatMap((v) => v.niveaus) : [])]);
  const wandBezet = new Set<Kant>();
  const vormWand = new Set<Kant>();
  const schotBezet = new Set<string>();
  for (const c of alle) {
    const l = ladeIn(c.bron);
    if (l) wandBezet.add(l.kant);
    const d = deurIn(c.bron);
    if (d && !d.schot) wandBezet.add(d.kant);
    if (c.deur?.schot) schotBezet.add(c.deur.schot.id);
  }
  // SF1: een schuifdeksel van de doos geeft de wand aan zijn schuifkant een uitsparing (een eigen vorm)
  for (const c of doosCellen) if (c.bron.dek?.soort === "schuif") vormWand.add(schuifKant(c.bron.dek, doos.netto));
  const eerst = (g: VrijGatInCel): VrijGatInCel => {
    if (g.weigering) return g;
    if (!g.bron.schot && vormWand.has(g.bron.kant)) return { ...g, weigering: "gatVorm" };
    if (g.bron.schot ? schotBezet.has(g.plaat) : wandBezet.has(g.bron.kant)) return { ...g, weigering: "gatDeur" };
    return g;
  };
  const per = new Map(doosCellen.filter((c) => c.gaten?.length).map((c) => [c.pad, c.gaten!.map(eerst)]));
  // OP3: tussen twee vrije gaten in dezelfde plaat ten minste 10
  const lijst = [...per.values()].flat();
  const teDicht = new Set<VrijGatInCel>();
  for (const a of lijst)
    for (const b of lijst) {
      if (a === b || !a.plaat || a.plaat !== b.plaat || (a.weigering && a.weigering !== "gatRand") || (b.weigering && b.weigering !== "gatRand")) continue;
      const tussen = Math.max(b.gebied.x0 - a.gebied.x1, a.gebied.x0 - b.gebied.x1, b.gebied.y0 - a.gebied.y1, a.gebied.y0 - b.gebied.y1);
      if (tussen < OPENING.tussen - 1e-9) teDicht.add(a);
    }
  return {
    ...doos,
    vakken: doos.vakken.map((v) => ({
      ...v,
      niveaus: v.niveaus.map((c) => (per.has(c.pad) ? { ...c, gaten: per.get(c.pad)!.map((g) => (teDicht.has(g) && !g.weigering ? { ...g, weigering: "gatRand" as const } : g)) } : c)),
    })),
  };
}

const EPS = 1e-6;
/** HS4 (bouwplan 0.8.7, K4): de laagste strook boven een volle opening. */
export const STROOK_MIN = 8;

/** H27, MR26: de buitenwanden die een vak raakt (geen ander vak ertussen), met OP2: beslaat het vak die hele wand? */
export function buitenwanden(v: { x: number; y: number; b: number; h: number }, netto: Rechthoek): { kant: Kant; vol: boolean }[] {
  const lr = v.y < EPS && v.y + v.h > netto.breedte - EPS;
  const av = v.x < EPS && v.x + v.b > netto.lengte - EPS;
  const uit: { kant: Kant; vol: boolean }[] = [];
  if (v.y + v.h > netto.breedte - EPS) uit.push({ kant: "voor", vol: av });
  if (v.x + v.b > netto.lengte - EPS) uit.push({ kant: "rechts", vol: lr });
  if (v.y < EPS) uit.push({ kant: "achter", vol: av });
  if (v.x < EPS) uit.push({ kant: "links", vol: lr });
  return uit;
}

/**
 * H27, LC3, LC4 (bouwplan 0.8.6): de lade in een cel van de doos. Coördinaten zoals de ruimte: x langs de lengte, y
 * langs de breedte, vanaf de hoek van de netto ruimte; de binnenkant van de wand ligt p daarbuiten, de buitenkant t verder.
 */
function ladeInCel(bron: Lade, n: NiveauMaat, v: { x: number; y: number; b: number; h: number }, netto: Rechthoek, Hr: number, t: number, p: number, sl: number, tLade = t, lusjeTerug = 0): LadeInCel {
  const kant = bron.kant;
  const langsY = kant === "voor" || kant === "achter";
  // LC3: dwars op de schuifrichting de netto maat van de cel (tussen de steunen; onder richels de volle maat, DR3)
  const lengte = langsY ? n.netto.lengte : n.netto.breedte;
  const hoogte = n.moduleHoogte ?? n.netto.hoogte;
  // LC3: de diepte van de buitenkant van de wand tot de achtergrens van de cel; reikt de cel tot de wand tegenover,
  // dan tot de binnenkant van die wand (D = Wi + t, zoals H11.4)
  const [a0, a1, A] = langsY ? [n.y, n.y + n.netto.breedte, netto.breedte] : [n.x, n.x + n.netto.lengte, netto.lengte];
  const diepte =
    kant === "voor" || kant === "rechts" ? A + p + t - (a0 < EPS ? -p : a0) : (a1 > A - EPS ? A + p : a1) - (-p - t);
  // V32: het ladevak is gemeten na bekleden; in H11.5 is het vak de kartonmaat: + 2p
  // H27.23, DI3, LC3, V297: de lade met haar eigen dikte (de bodem en de zijwanden); het vak en de diepte houden t
  // DI1 (0.9.5, LN1): in een losse bak is `t` de dikte van de bak (het vak, de diepte, de wand); de lade houdt t van het ontwerp
  const td = bron.dikte ?? tLade;
  // LO1 (0.9.6, V623): in de ladetoren ligt het front van een lade met een lusje terug (zonder frontplaat: die ligt op de
  // wand en draagt het lusje); de lade is zoveel korter (H11.5: r), haar achterwand blijft staan. Elders: 0
  const terug = (bron.greep ?? "lusje") === "lusje" && !bron.frontplaat ? lusjeTerug : 0;
  const zonder = bouwLade({ B: lengte + 2 * p, H: hoogte + 2 * p, D: diepte, t: td, p, sl, tf: 0, r: terug });
  // MG22, V150 (bouwplan 0.8.7): met een ladevanger (die past, MG6) vervalt de stopstrook: de lade is dieper
  const maten = bron.vanger && vangerPast(zonder.voorAchter, bron.vanger) ? bouwLade({ B: lengte + 2 * p, H: hoogte + 2 * p, D: diepte, t: td, p, sl, tf: 0, r: terug, stop: VANGER_STOP }) : zonder;
  // LC4: de wandplaat: B (Li + 2t) × (Hi + t) voor en achter, C Wi × (Hi + t) links en rechts (H1); Hi + t = Hr + p + t
  const wand = { lengte: langsY ? netto.lengte + 2 * p + 2 * t : netto.breedte + 2 * p, hoogte: Hr + p + t };
  // LC4: de opening begint op de vloer (op niveau 1 tot de onderrand: geen strook onder); de strook boven = de wand −
  // (t + p + de vloer + het ladevak), naar beneden op 0,5
  const strookOnder = n.vloer > EPS ? rondKarton(t + p + n.vloer, "in") : 0;
  // HS4 (bouwplan 0.8.7, V114, K4): een strook lager dan 8 vervalt (zij breekt), met haar spiegel; de opening loopt
  // dan tot de bovenrand
  const strookRuw = Math.max(0, rondKarton(wand.hoogte - (t + p + n.vloer + hoogte), "in"));
  const strookBoven = strookRuw < STROOK_MIN ? 0 : strookRuw;
  const vol = buitenwanden(v, netto).find((w) => w.kant === kant)?.vol ?? false;
  // V623: ook met een frontplaat: het lusje hangt dan op die plaat
  const metTerug = { ...(terug > 0 ? { terug } : {}), ...(lusjeTerug > 0 && (bron.greep ?? "lusje") === "lusje" ? { kortLusje: true as const } : {}) };
  if (vol) return { bron, kant, vol, soort: "vol", ...metTerug, vak: { lengte, hoogte, diepte }, maten, wand, opening: { z0: strookOnder, z1: wand.hoogte - strookBoven }, strookOnder, strookBoven };
  // LC4, OP2 (stap I): een gedeeltelijke opening: de ruwe doorsnede van het ladevak in de wandplaat (de plaatsing, OP3,
  // volgt per wand in `plaatsLadeOpeningen`). Op niveau 1 tot de onderrand (een uitsparing); hoger op de vloer (een gat)
  const naar = naarPlaat(kant, netto, t, p);
  const [u0, u1] = langsY ? [n.x, n.x + lengte] : [n.y, n.y + lengte];
  const y0 = n.vloer > EPS ? t + p + n.vloer : 0;
  const ruw: Gebied = { x0: Math.min(naar(u0), naar(u1)), x1: Math.max(naar(u0), naar(u1)), y0, y1: t + p + n.vloer + hoogte };
  return { bron, kant, vol, soort: soortOpening({ lengte: wand.lengte, breedte: wand.hoogte }, ruw), gebied: ruw, ...metTerug, vak: { lengte, hoogte, diepte }, maten, wand, opening: { z0: ruw.y0, z1: ruw.y1 }, strookOnder: 0, strookBoven: 0 };
}

/**
 * H27, DT2, DT3 (bouwplan 0.8.6): het deurtje in een cel van de doos. De ruwe opening is de doorsnede van de cel aan de
 * wand (tussen de steunen; van haar vloer tot het dek of het niveau erboven); de plaatsing (OP3: 8 rondom, naar binnen
 * op 0,5) volgt per wand in `plaatsLadeOpeningen`.
 */
function deurInCel(bron: Deur, n: NiveauMaat, netto: Rechthoek, Hr: number, t: number, p: number): DeurInCel {
  const kant = bron.kant;
  const langsY = kant === "voor" || kant === "achter";
  const wand = { lengte: langsY ? netto.lengte + 2 * p + 2 * t : netto.breedte + 2 * p, hoogte: Hr + p + t };
  const naar = naarPlaat(kant, netto, t, p);
  const [u0, u1] = langsY ? [n.x, n.x + n.netto.lengte] : [n.y, n.y + n.netto.breedte];
  const hoogte = n.moduleHoogte ?? n.netto.hoogte;
  const ruw: Gebied = { x0: Math.min(naar(u0), naar(u1)), x1: Math.max(naar(u0), naar(u1)), y0: t + p + n.vloer, y1: t + p + n.vloer + hoogte };
  const { openingen, weigering } = plaatsOpeningen([ruw], { lengte: wand.lengte, breedte: wand.hoogte }, "binnen");
  const gebied = valOpening(openingen[0]!, bron, t, p);
  // H27.23, DT3, V299: de spleet aan de scharnierzijde met de eigen dikte van het deurtje
  return { bron, kant, wand, ruw, gebied, ...(weigering ? { weigering } : {}), plaat: deurPlaat(gebied, bron.dikte ?? t, p, bron.scharnier) };
}

/**
 * H27.25, DH1; H27.27, VV5: het schot (SK of SL) aan de zijde `kant` van een vak, bij de methode doorlopend: een kort
 * schot tussen de vakken van een rij, of een doorlopend schot tussen de rijen (niet een losse wand, LW1). Het schot loopt
 * langs as `langs` (0 = x, 2 = z) van `a0` tot `a1` in de netto ruimte; `ervoor` is het vak aan de andere kant.
 */
function schotAan(kant: Kant, v: VakCellen, maten: VakMaten, vakken: VakCellen[], ruimte: Ruimte): { id: string; langs: 0 | 2; a0: number; a1: number; ervoor: VakCellen } | undefined {
  const s = schotLangs(kant, v, maten, vakken, ruimte);
  return s?.ervoor ? { ...s, ervoor: s.ervoor } : undefined;
}

/**
 * H27.25, DH1; H27.27, VV5, V398: het schot aan de zijde `kant` van een vak (zoals `schotAan`), ook als er aan de andere
 * kant niet precies één vak tegenover het midden ligt (een vrij gat heeft geen cel ervoor nodig). `ervoor` ontbreekt dan.
 */
function schotLangs(kant: Kant, v: VakCellen, maten: VakMaten, vakken: VakCellen[], ruimte: Ruimte): { id: string; langs: 0 | 2; a0: number; a1: number; ervoor?: VakCellen } | undefined {
  if (maten.methode !== "doorlopend") return undefined;
  const lengte = maten.richting === "lengte";
  const plus = kant === "rechts" || kant === "voor";
  // een kort schot staat tussen de vakken van een rij (richting lengte: links of rechts), een doorlopend tussen de rijen
  const kort = lengte ? kant === "links" || kant === "rechts" : kant === "achter" || kant === "voor";
  // de as waarlangs het schot loopt: x (0) of z (2); in de rechthoek van een vak: x = b, y = h
  const langs: 0 | 2 = kant === "achter" || kant === "voor" ? 0 : 2;
  const span = (x: VakCellen): [number, number] => (langs === 0 ? [x.x, x.x + x.b] : [x.y, x.y + x.h]);
  if (kort) {
    const j = v.vak + (plus ? 1 : -1);
    const ervoor = vakken.find((x) => x.rij === v.rij && x.vak === j);
    if (!ervoor) return undefined;
    // schotBlokken: de korte schotten genummerd over de rijen (doorlopend: vakken − 1 per rij)
    const nr = maten.rijen.slice(0, v.rij).reduce((som, r) => som + r.vakken.length - 1, 0) + Math.min(v.vak, j) + 1;
    const [a0, a1] = span(v);
    return { id: `SK${nr}`, langs, a0, a1, ervoor };
  }
  const ri = v.rij + (plus ? 1 : -1);
  if (ri < 0 || ri >= maten.rijen.length) return undefined;
  const i = Math.min(v.rij, ri);
  // DH1: niet in een losse wand (LW1)
  if (ruimte.losseWanden?.includes(i)) return undefined;
  const m = (span(v)[0] + span(v)[1]) / 2;
  const ervoor = vakken.find((x) => x.rij === ri && span(x)[0] <= m + EPS && span(x)[1] >= m - EPS);
  return { id: `SL${i + 1}`, langs, a0: 0, a1: maten.A, ...(ervoor ? { ervoor } : {}) };
}

/**
 * H27.25, DH1, DH2 (V326, V332): het deurtje in het schot aan de zijde `kant` van zijn cel (de cel achter het schot). Een
 * kort schot (SK) tussen twee vakken van een rij, of een doorlopend schot (SL) tussen twee rijen; alleen bij de methode
 * doorlopend, niet in een losse wand en niet als valklep. De opening in de assen van het schot (x vanaf links gezien
 * vanuit de cel ervoor, y vanaf de bodem): het deel van het schot tussen beide cellen, ten minste 8 van de rand van de
 * plaat (OP3). Voorbeeld: SK 129,5 × 68,5: van 8 tot 121,5 en van 8 tot 60,5; deurtje 108,5 × 49,5.
 */
function deurInSchot(bron: Deur, n: NiveauMaat, v: VakCellen, maten: VakMaten, vakken: VakCellen[], ruimte: Ruimte, Hr: number, t: number, p: number): DeurInCel | undefined {
  if (maten.methode !== "doorlopend" || bron.scharnier === "onder" || bron.scharnier === "boven") return undefined;
  const ts = schotDikte(t, p);
  const kant = bron.kant;
  const plus = kant === "rechts" || kant === "voor";
  const sa = schotAan(kant, v, maten, vakken, ruimte);
  if (!sa) return undefined;
  const { id, langs, a0, a1, ervoor } = sa;
  const span = (x: VakCellen): [number, number] => (langs === 0 ? [x.x, x.x + x.b] : [x.y, x.y + x.h]);
  const dwars = (x: VakCellen): [number, number] => (langs === 0 ? [x.y, x.y + x.h] : [x.x, x.x + x.b]);
  const midden = plus ? dwars(v)[1] + ts / 2 : dwars(v)[0] - ts / 2;
  // van een maat langs het schot naar x in de plaat, vanaf links gezien vanuit de cel ervoor (zoals naarPlaat)
  const X = (u: number) => (kant === "voor" || kant === "links" ? u - a0 : a1 - u);
  const L = rondKarton(a1 - a0, "in");
  const hs = schotHoogte(Hr + p, p);
  const [c0, c1] = [Math.max(span(v)[0], span(ervoor)[0]), Math.min(span(v)[1], span(ervoor)[1])];
  const hoogte = n.moduleHoogte ?? n.netto.hoogte;
  const ruw: Gebied = { x0: Math.min(X(span(v)[0]), X(span(v)[1])), x1: Math.max(X(span(v)[0]), X(span(v)[1])), y0: n.vloer, y1: n.vloer + hoogte };
  // OP3, DH2: ten minste 8 van de rand van de plaat; de drempel 8 boven de bodem
  const gebied: Gebied = { x0: Math.max(STROOK_MIN, Math.min(X(c0), X(c1))), x1: Math.min(L - STROOK_MIN, Math.max(X(c0), X(c1))), y0: Math.max(STROOK_MIN, n.vloer), y1: Math.min(hs - STROOK_MIN, n.vloer + hoogte) };
  // DH4: de diepte van de cel ervoor haaks op het schot (op niveau 1)
  const cv = ervoor.niveaus[0]!;
  const diepte = langs === 0 ? cv.netto.breedte : cv.netto.lengte;
  return {
    bron,
    kant,
    wand: { lengte: L, hoogte: hs },
    ruw,
    gebied,
    plaat: deurPlaat(gebied, bron.dikte ?? t, p, bron.scharnier),
    schot: { id, langs, a0, a1, midden, hs, ervoor: maakPad([{ rij: ervoor.rij, vak: ervoor.vak, niveau: 0 }]), diepte },
  };
}

/**
 * DT3: het deurtje in de opening (karton): de opening is bekleed (2p kleiner); speling MS5 (1,0) aan de vrije zijden,
 * aan de scharnierzijde de spleet g = t + 1; het deurtje zelf is bekleed (2p); naar beneden op 0,5. Voorbeeld: opening
 * 70 × 56: 70 − 0,4 − 1,0 − 3 − 0,4 = 65,2 → 65; 56 − 0,4 − 2,0 − 0,4 = 53,2 → 53.
 */
function deurPlaat(o: Gebied, t: number, p: number, scharnier: Deur["scharnier"] = "links"): DeurInCel["plaat"] {
  // H27.25, VL1: een valklep (scharnier onder of boven) heeft de spleet g aan de onder- of bovenrand, 1,0 aan de andere drie
  const val = scharnier === "onder" || scharnier === "boven";
  const lengte = o.x1 - o.x0 - 2 * p - (val ? 2 * DEK_PAS.dekseltje : DEK_PAS.dekseltje + deurSpleet(t)) - 2 * p;
  const hoogte = o.y1 - o.y0 - 2 * p - (val ? DEK_PAS.dekseltje + deurSpleet(t) : 2 * DEK_PAS.dekseltje) - 2 * p;
  return { lengte: rondKarton(lengte, "in"), hoogte: rondKarton(hoogte, "in"), exact: { lengte, hoogte } };
}

/** H27.25, VL2 (V325): de drempel van een valklep onder: de opening begint op ten minste t + p + 8, naar binnen op 0,5. */
export const VALKLEP_DREMPEL = 8;
function valOpening(gb: Gebied, bron: Deur, t: number, p: number): Gebied {
  if (bron.scharnier !== "onder") return gb;
  return { ...gb, y0: Math.max(gb.y0, Math.ceil((t + p + VALKLEP_DREMPEL) * 2 - 1e-9) / 2) };
}

/**
 * MD15, V49 (stap I): van een maat dwars in de netto ruimte (x langs de lengte voor een wand voor of achter, y langs de
 * breedte voor links of rechts) naar x in de wandplaat, vanaf haar linkerrand van buiten gezien. B (voor en achter) loopt
 * over de koppen van C (Li + 2t); C (links en rechts) ligt ertussen (Wi). Voor: links = −x; achter: links = +x; links:
 * links = achter; rechts: links = voor.
 */
export function naarPlaat(kant: Kant, netto: Rechthoek, t: number, p: number): (u: number) => number {
  const langsY = kant === "voor" || kant === "achter";
  const A = langsY ? netto.lengte : netto.breedte;
  const rand = langsY ? p + t : p;
  return kant === "voor" || kant === "links" ? (u) => u + rand : (u) => A + rand - u;
}

/**
 * H30, OP3; LC4 (stap I): de gedeeltelijke openingen van de lades, per wand samen geplaatst (8 tot de zijrand, 10 tussen
 * twee openingen, kleiner dan 20 weigert). De lade volgt de opening: is die smaller dan het ladevak, dan is het ladevak
 * de opening, midden ervoor; is zij lager (een gat, 8 onder de bovenrand), dan het ladevak ook.
 */
function plaatsLadeOpeningen(cellen: CelMaten[], netto: Rechthoek, t: number, p: number, sl: number): CelMaten[] {
  const deel = cellen.filter((c) => c.lade && !c.lade.vol && c.lade.gebied);
  const deuren = cellen.filter((c) => c.deur && !c.deur.schot);
  if (deel.length === 0 && deuren.length === 0) return cellen;
  const nieuw = new Map<string, LadeInCel>();
  const nieuweDeur = new Map<string, DeurInCel>();
  for (const kant of ["voor", "rechts", "achter", "links"] as const) {
    const hier = deel.filter((c) => c.lade!.kant === kant);
    const deurHier = deuren.filter((c) => c.deur!.kant === kant);
    if (hier.length === 0 && deurHier.length === 0) continue;
    const wand = hier[0]?.lade!.wand ?? deurHier[0]!.deur!.wand;
    // OP3: alle openingen van een wand samen (10 ertussen); een lade naar buiten op 0,5 (LC4), een deurtje naar binnen (DT2)
    const geplaatst = plaatsOpeningen([...hier.map((c) => c.lade!.gebied!), ...deurHier.map((c) => c.deur!.ruw)], { lengte: wand.lengte, breedte: wand.hoogte }, [...hier.map(() => "buiten" as const), ...deurHier.map(() => "binnen" as const)]);
    const weigering = geplaatst.weigering;
    const openingen = geplaatst.openingen;
    deurHier.forEach((c, i) => {
      const gb = valOpening(openingen[hier.length + i]!, c.deur!.bron, t, p);
      nieuweDeur.set(c.pad, { ...c.deur!, gebied: gb, plaat: deurPlaat(gb, c.deur!.bron.dikte ?? t, p, c.deur!.bron.scharnier), ...(weigering ? { weigering } : {}) });
    });
    const naar = naarPlaat(kant, netto, t, p);
    hier.forEach((c, i) => {
      const lc = c.lade!;
      const gb = openingen[i]!;
      const ruw = lc.gebied!;
      const langsY = kant === "voor" || kant === "achter";
      // OP3: de lade volgt de opening (dwars en in de hoogte). Het ladevak is de ruimte tussen de randen van de opening
      // (in plaatmaten op 0,5 afgerond, dus tot 0,5 voorbij de cel); de lade zelf is smaller (de speling, H11.5)
      const smal = gb.x1 - gb.x0 < ruw.x1 - ruw.x0 - EPS;
      const lengte = smal ? gb.x1 - gb.x0 : lc.vak.lengte;
      // terug van de plaat naar de netto ruimte: naar(u) is lineair met helling ±1
      const u = (x: number) => (kant === "voor" || kant === "links" ? x - naar(0) : naar(0) - x);
      const van = smal ? Math.min(u(gb.x0), u(gb.x1)) - (langsY ? c.x : c.y) : undefined;
      const vloer = t + p + c.vloer;
      const hoogte = Math.min(lc.vak.hoogte, gb.y1 - Math.max(vloer, gb.y0));
      const maten = smal || hoogte < lc.vak.hoogte - EPS ? bouwLade({ B: lengte + 2 * p, H: hoogte + 2 * p, D: lc.vak.diepte, t: lc.bron.dikte ?? t, p, sl, tf: 0, r: lc.terug ?? 0 }) : lc.maten;
      nieuw.set(c.pad, {
        ...lc,
        soort: soortOpening({ lengte: wand.lengte, breedte: wand.hoogte }, gb),
        gebied: gb,
        ...(weigering ? { weigering } : {}),
        vak: { ...lc.vak, lengte, hoogte, ...(van !== undefined ? { van } : {}) },
        maten,
        opening: { z0: gb.y0, z1: gb.y1 },
      });
    });
  }
  return cellen.map((c) => (nieuw.has(c.pad) ? { ...c, lade: nieuw.get(c.pad)! } : nieuweDeur.has(c.pad) ? { ...c, deur: nieuweDeur.get(c.pad)! } : c));
}

/** FP2, V450: de frontplaat ligt rondom 3 over de opening. */
export const FRONTPLAAT_OVER = 3;
/** FP2, V450: de frontplaat ligt ten minste 0,5 boven de onderkant van de doos (de doos staat op haar bodem). */
export const FRONTPLAAT_VOET = 0.5;
/** FP2, V450: ten minste 2 tussen twee frontplaten, of tussen een frontplaat en een andere opening in dezelfde wand. */
export const FRONTPLAAT_AFSTAND = 2;

/**
 * FP1, FP2, V449, V450 (bouwplan 0.9, 0.9.5): de frontplaten van de lades, per wand samen met de andere openingen. De
 * plaat = de opening (vol: de wand tussen de stroken) + 2 × 3, binnen de wandplaat, ten minste 0,5 boven de onderkant en
 * (MR28) met haar bovenkant ten hoogste op `boven`. Liggen twee frontplaten minder dan 2 uit elkaar, dan wijkt elk de
 * helft; tegen een opening zonder frontplaat (een lade, een deurtje) wijkt de frontplaat alleen (voorlopig besluit: de
 * opening kan niet wijken); naar binnen op 0,5. Zonder frontplaat: dezelfde cellen (G22).
 */
function metFrontplaten(cellen: CelMaten[], boven: number): CelMaten[] {
  const met = cellen.filter((c) => c.lade?.bron.frontplaat);
  if (met.length === 0) return cellen;
  const opening = (lc: LadeInCel): Gebied => (lc.vol || !lc.gebied ? { x0: 0, x1: lc.wand.lengte, y0: lc.opening.z0, y1: lc.opening.z1 } : lc.gebied);
  const nieuw = new Map<string, LadeInCel>();
  for (const kant of ["voor", "rechts", "achter", "links"] as const) {
    const hier = met.filter((c) => c.lade!.kant === kant);
    if (hier.length === 0) continue;
    const wand = hier[0]!.lade!.wand;
    const platen = hier.map((c): Gebied => {
      const o = opening(c.lade!);
      // FP2: rondom 3 over de opening; binnen de wandplaat; 0,5 boven de onderkant; MR28 voor de bovenkant
      return { x0: Math.max(0, o.x0 - FRONTPLAAT_OVER), x1: Math.min(wand.lengte, o.x1 + FRONTPLAAT_OVER), y0: Math.max(FRONTPLAAT_VOET, o.y0 - FRONTPLAAT_OVER), y1: Math.min(wand.hoogte, boven, o.y1 + FRONTPLAAT_OVER) };
    });
    // de andere openingen in die wand: lades zonder frontplaat en deurtjes
    const anderen = cellen.filter((c) => (c.lade && !c.lade.bron.frontplaat && c.lade.kant === kant) || (c.deur && !c.deur.schot && c.deur.kant === kant)).map((c) => (c.lade ? opening(c.lade) : c.deur!.gebied));
    // FP2: ten minste 2 tot een buur, langs de as met de grootste vrije ruimte (zoals OP3); gemeten tussen de platen
    // vóór het wijken: elk wijkt zijn deel (de helft, of alles tegen een opening), naar binnen op 0,5
    const eerst = platen.map((x) => ({ ...x }));
    const neer = (x: number) => Math.floor(x * 2 + EPS) / 2;
    const op = (x: number) => Math.ceil(x * 2 - EPS) / 2;
    const wijk = (a: Gebied, a0: Gebied, b: Gebied, deel: number) => {
      const gx = Math.max(b.x0 - a0.x1, a0.x0 - b.x1);
      const gy = Math.max(b.y0 - a0.y1, a0.y0 - b.y1);
      const gat = Math.max(gx, gy);
      if (gat >= FRONTPLAAT_AFSTAND - EPS) return;
      const w = (FRONTPLAAT_AFSTAND - gat) * deel;
      if (gx >= gy) {
        if (b.x0 - a0.x1 >= a0.x0 - b.x1) a.x1 = Math.min(a.x1, neer(a0.x1 - w));
        else a.x0 = Math.max(a.x0, op(a0.x0 + w));
      } else if (b.y0 - a0.y1 >= a0.y0 - b.y1) a.y1 = Math.min(a.y1, neer(a0.y1 - w));
      else a.y0 = Math.max(a.y0, op(a0.y0 + w));
    };
    platen.forEach((a, i) => {
      eerst.forEach((b, j) => {
        if (j !== i) wijk(a, eerst[i]!, b, 0.5);
      });
      for (const b of anderen) wijk(a, eerst[i]!, b, 1);
    });
    hier.forEach((c, i) => nieuw.set(c.pad, { ...c.lade!, frontplaat: { gebied: platen[i]!, dikte: c.lade!.bron.frontplaat!.dikte ?? FRONTPLAAT_DIKTE } }));
  }
  return cellen.map((c) => (nieuw.has(c.pad) ? { ...c, lade: nieuw.get(c.pad)! } : c));
}

/**
 * H27, MR26, MR27 (bouwplan 0.8.6, stap L): het vak van een cel in de ruimte van de doos (x langs de lengte, y langs de
 * breedte, vanaf de hoek van de netto ruimte). Een cel van de doos: haar vak. Een cel in de eigen ruimte van een cel van
 * de doos (MD13): haar vak, verschoven naar de hoek van die cel. Anders (een losse bak ertussen): undefined.
 */
export function vakInDoos(doos: RuimteMaten, pad: string): { x: number; y: number; b: number; h: number } | undefined {
  const [eerste, tweede, ...rest] = pad.split("/");
  if (rest.length) return undefined;
  for (const v of doos.vakken)
    for (const n of v.niveaus) {
      if (n.pad === pad) return { x: v.x, y: v.y, b: v.b, h: v.h };
      if (tweede === undefined || n.pad !== eerste || !n.eigen) continue;
      for (const iv of n.eigen.ruimte.vakken) if (iv.niveaus.some((c) => c.pad === pad)) return { x: n.x + iv.x, y: n.y + iv.y, b: iv.b, h: iv.h };
    }
  return undefined;
}

/**
 * De maten van de doos van een modulair ontwerp: de ruimte van de doos met alles erin. H27.27, VM1–VM4, V375, V389 (0.9.4):
 * met de maat van het voorwerp: de doos en de vakken zoals het voorwerp ze vraagt (afgeleid, niet in het bestand).
 * Zonder voorwerp met die keuze: precies het ontwerp (G22).
 */
export function doosMaten(o: Ontwerp): RuimteMaten {
  return doosMatenVan(metVoorwerpMaat(o));
}

/** De maten van de doos zoals het ontwerp ze geeft (Li, Wi, Hi en de vakindeling zonder de maat van het voorwerp). */
export function doosMatenVan(o: Ontwerp): RuimteMaten {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const m0: Modulair = o.modulair ?? STANDAARD_MODULAIR;
  // H27.23, DI6: een eigen dikte gelijk aan t is geen eigen dikte
  const ruimte = zonderDikteT(m0.ruimte, t);
  const m: Modulair = ruimte === m0.ruimte ? m0 : { ...m0, ruimte };
  // 27.31, TO1 (0.9.6, V516), RP2: bij de basis toren is de doos van MR16 een bak van de toren: Li, Wi en Hi volgen uit
  // de invoer van H17.2 (`torenBak`); bij elke andere basis zijn zij de invoer (ongewijzigd)
  const maat = vormVanOntwerp(o).bakMaat?.(o) ?? { Li: waarde(o, "Li"), Wi: waarde(o, "Wi"), Hi: waarde(o, "Hi") };
  const Hi = maat.Hi;
  // MR1: netto Li − 2p × Wi − 2p (H11.1), Hr = Hi − p
  const bak = bouwBak(maat.Li, maat.Wi, Hi, t, P);
  // MS8: sl uit het ontwerp (H11.5, standaard 1)
  // KP8 (bouwplan 0.8.6): boven de doos ligt het deksel (basis bak met deksel) of de kast (basis scharnier; MG17: magneet)
  // H27.27, SPI3 (b), V381: de acrylspiegel van het deksel F of K3 (alleen de doos zelf)
  // FP2, MR28 (0.9.5): bij de basis bak met deksel ligt de bovenkant van een frontplaat ten hoogste op (Hi + t) − (hd − t) − 1
  const frontBoven = losDeksel(m) ? Hi + t - (dekselHoogte(o) - t) - 1 : Infinity;
  const doos = ruimteMaten(m.ruimte, bak.netto, Hi - P, t, P, pasregels(o), [], o.parameters.sl?.waarde ?? 1, ietsBoven(m), basisSpiegelDikte(m), frontBoven, undefined, BASIS[m.losUit ?? m.basis].lusjeTerug);
  // MG17, MG20, PN2: bij de basis magneet zitten de magneten, de folie of de lus in de voorwand
  // V398: daarna het deel van de plaat van de cel (de laatste weigering van een vrij gat)
  // LO1, V623 (0.9.6): in een romp van de ladetoren loopt ook het vaste dek boven een lade door tot de voorrand
  const door = m.wandenDoor || BASIS[m.losUit ?? m.basis].wandenDoor ? metDekDoor(doos, t, P) : doos;
  // LO1, V628 (0.9.6): wat een romp van de ladetoren van boven sluit, krijgt op de bovenkant het buitenpapier
  const eind = BASIS[m.losUit ?? m.basis].bovenBuiten ? metBovenBuiten(door) : door;
  return metCelDelen(BASIS[m.basis].voorklep ? metSluitingWand(eind, "voor") : eind, t, P);
}

/**
 * MS5, MS7: de speling van een dek zoals het paneel haar toont (de kleinste van de vier zijden). LO1, V623 (0.9.6): loopt het dek
 * voor door tot de voorrand (`door`), dan telt die zijde niet mee: daar is geen spleet (het paneel toonde −2,2).
 */
export const spelingVanDek = (dek: NonNullable<CelMaten["dek"]>): number => {
  const s = dek.plaat.spleet;
  return Math.min(s.links, s.rechts, s.achter, ...(dek.door === undefined ? [s.voor] : []));
};

/**
 * LO1, V628 (0.9.6; antwoord 3a bij STOP 2, O-096-40): in een romp van de ladetoren (`bovenBuiten`) ligt de bovenkant van
 * wat de romp sluit van buiten in zicht: de bovenplaat LG van lades boven elkaar (LK1, B10: gelijk met de rand) en een dek
 * op het bovenste niveau (geen tussenbodem). Zij krijgen het teken `buiten`; de modules (ladeplank.ts, dek.ts, klep.ts)
 * zetten het vel op de bovenkant dan in de groep buiten. Een cel met een eigen ruimte (MR27): de bovenste niveaus daarvan.
 */
function metBovenBuiten(rm: RuimteMaten): RuimteMaten {
  return {
    ...rm,
    vakken: rm.vakken.map((v) => ({
      ...v,
      niveaus: v.niveaus.map((n, i): CelMaten => {
        if (i !== v.niveaus.length - 1) return n;
        const cel: CelMaten = n.eigen ? { ...n, eigen: { ...n.eigen, ruimte: metBovenBuiten(n.eigen.ruimte) } } : n;
        return {
          ...cel,
          ...(cel.dek && !cel.dek.tussen && cel.dek.soort !== "vals" ? { dek: { ...cel.dek, buiten: true as const } } : {}),
          ...(cel.ladeGroep?.plank === "boven" ? { ladeGroep: { ...cel.ladeGroep, buiten: true as const } } : {}),
        };
      }),
    })),
  };
}

/**
 * LO1, V623 (0.9.6, stap F; besluit van de gebruiker, 24 december 2026): een vast dek (DK1) op het bovenste niveau boven een
 * lade in de voorkant van een romp van de ladetoren (`wandenDoor`). De opening van de lade loopt tot de bovenrand (geen
 * strook WB): daar staat geen voorwand meer voor het dek. Zonder deze regel eindigt het 3 achter de voorrand, en is van
 * boven tussen de dichte rompen nog 6,5 open. Het dek loopt nu door tot de voorrand (het karton p erachter, zoals de
 * bovenplaat LG van LK1): de spleet voor (0,5, MS7) wordt − (t + p). Links, rechts en achter blijft 0,5.
 */
function metDekDoor(rm: RuimteMaten, t: number, p: number): RuimteMaten {
  /** De lade in de voorkant onder het dek van deze cel (van de cel zelf, of van het bovenste niveau van haar eigen ruimte). */
  const open = (n: CelMaten): boolean =>
    n.lade ? n.lade.kant === "voor" && n.lade.soort === "vol" && n.lade.strookBoven === 0 : !!n.eigen?.ruimte.vakken.some((v) => open(v.niveaus.at(-1)!));
  return {
    ...rm,
    vakken: rm.vakken.map((v) => ({
      ...v,
      niveaus: v.niveaus.map((n): CelMaten => {
        const cel = n.eigen ? { ...n, eigen: { ...n.eigen, ruimte: metDekDoor(n.eigen.ruimte, t, p) } } : n;
        if (!n.dek || n.dek.tussen || !open(n)) return cel;
        // LO1, V629 (0.9.6; antwoord 4a bij STOP 2, O-096-54): een klep of een los dekseltje met de knop van GP2 loopt ook
        // door (met het lipje om de voorrand niet: dat past niet in de naad, `ladetorenLipje`)
        // V632 (2) (herstel na het nakijken): alleen boven ÉÉN lade. Met meer lades in de voorkant van het vak (alleen uit een
        // bestand, LC2: zij zijn dan geen reeks van LK1) staat de strook B.boven van de voorwand vóór een klep of een
        // dekseltje: het dek blijft erachter, zoals het was
        if (n.dek.soort !== "vast" && (!dekLooptDoor(n.bron) || v.niveaus.some((x) => x !== n && x.lade?.kant === "voor"))) return cel;
        const door = t + p;
        const pl = n.dek.plaat;
        const exact = { ...pl.exact, breedte: pl.exact.breedte + pl.spleet.voor + door };
        return { ...cel, dek: { ...n.dek, door, plaat: { ...pl, exact, breedte: rondKarton(exact.breedte, "in"), spleet: { ...pl.spleet, voor: -door } } } };
      }),
    })),
  };
}

/**
 * H27.27, VV5, V398 (0.9.4, voorlopig): een vrij gat zonder andere weigering ligt binnen het deel van de plaat dat bij zijn
 * cel hoort, ten minste 8 van de aansluiting van een schot, drager of richel (`celDeel`) en ten minste 10 van een
 * magneetinkeping van een ladevanger in dezelfde plaat (`ladeInkepingen`; OP3); anders gatRand. Zonder vrije gaten
 * verandert er niets (G22).
 */
function metCelDelen(doos: RuimteMaten, t: number, p: number): RuimteMaten {
  if (!doos.vakken.some((v) => v.niveaus.some((c) => c.gaten?.some((g) => !g.weigering)))) return doos;
  const vakken = doos.vakken as unknown as VakCellen[];
  const inkepingen = ladeInkepingenIn(doos, t, p);
  const toets = (v: VakCellen, c: CelMaten, g: VrijGatInCel): VrijGatInCel => {
    if (g.weigering) return g;
    const deel = celDeel(g.bron, v, c, doos.maten, vakken, doos.bron, doos.netto, doos.Hr, t, p);
    if (deel && !binnenCelDeel(g.gebied, deel)) return { ...g, weigering: "gatRand" };
    const as = plaatAssen(g.bron, v, doos.maten, vakken, doos.bron, doos.netto, t, p);
    // OP3: ten minste 10 van een magneetinkeping (zoals tussen twee openingen)
    const hier = as ? inkepingen.filter((k) => k.plaat === g.plaat).map((k) => k.gebied(as.X, as.Y)) : [];
    if (hier.some((k) => tussenGebieden(g.gebied, k) < OPENING.tussen - 1e-9)) return { ...g, weigering: "gatRand" };
    return g;
  };
  return { ...doos, vakken: doos.vakken.map((v) => ({ ...v, niveaus: v.niveaus.map((c) => (c.gaten?.length ? { ...c, gaten: c.gaten.map((g) => toets(v as unknown as VakCellen, c, g)) } : c)) })) };
}

/**
 * MG22, MG9, V398: de magneetinkepingen van de ladevangers in de cellen van de doos, in de plaat achter de lade (de
 * achtergrens): de wand aan de andere kant als het vak daar de wand raakt, anders het schot aan die zijde. Staat daar een
 * steun voor (de magneet zit dan in de steun), dan niets. De plaats zoals `bouwLades` en `bouwVangers`: dwars midden in
 * het ladevak, in de hoogte midden in het vak; op 0,5 afgerond vanaf de rand van het blok, ook in een schot (V176). `gebied` zet de
 * inkeping (l × b rond het midden) in de assen van de plaat van een gat.
 */
function ladeInkepingenIn(doos: RuimteMaten, t: number, p: number): { plaat: string; gebied: (X: (u: number) => number, Y: (y: number) => number) => Gebied }[] {
  const uit: { plaat: string; gebied: (X: (u: number) => number, Y: (y: number) => number) => Gebied }[] = [];
  const vakken = doos.vakken as unknown as VakCellen[];
  const op05 = (x: number) => Math.round(2 * x) / 2;
  // V411: de lades van de doos, en die in een eigen ruimte (K5: in de assen van de doos) als hun achtergrens een plaat
  // van de doos is: het binnenvak loopt aan die zijde tot de rand van de cel en de cel tot de rand van haar vak (geen
  // schot van de eigen ruimte, steun of geleider ertussen)
  const rand = (r: { x: number; y: number; b: number; h: number }, z: Kant) => (z === "links" ? r.x : z === "rechts" ? r.x + r.b : z === "achter" ? r.y : r.y + r.h);
  const lades: { v: VakCellen; rect: { x: number; y: number; b: number; h: number }; steunen: Steun[]; c: CelMaten }[] = [];
  for (const v of vakken)
    for (const c of v.niveaus as CelMaten[]) {
      if (c.lade) lades.push({ v, rect: v, steunen: v.steunen, c });
      if (!c.eigen) continue;
      const cr = { x: c.x, y: c.y, b: c.netto.lengte, h: c.netto.breedte };
      for (const iv of c.eigen.ruimte.vakken)
        for (const ic of iv.niveaus) {
          const achter = ic.lade ? TEGENOVER[ic.lade.kant] : undefined;
          if (!achter) continue;
          const ir = { x: c.x + iv.x, y: c.y + iv.y, b: iv.b, h: iv.h };
          if (Math.abs(rand(ir, achter) - rand(cr, achter)) > EPS || Math.abs(rand(cr, achter) - rand(v, achter)) > EPS) continue;
          lades.push({ v, rect: ir, steunen: iv.steunen, c: { ...ic, x: c.x + ic.x, y: c.y + ic.y, vloer: c.vloer + ic.vloer } });
        }
    }
  for (const { v, rect, steunen, c } of lades) {
    const lc = c.lade;
    const vanger = lc?.bron.vanger;
    if (!lc || !vanger || !vangerPast(lc.maten.voorAchter, vanger)) continue;
    const kant = lc.kant;
    const achter = TEGENOVER[kant];
    // de magneet zit in een steun aan de achterzijde (die loopt langs de hele cel)
    if (steunen.some((s) => s.zijde === achter && !s.richel && s.niveau > c.niveau && s.vanaf <= c.niveau)) continue;
    const langsZ = kant === "voor" || kant === "achter";
    const [lengte, b0] = langsZ ? [c.netto.lengte, c.x] : [c.netto.breedte, c.y];
    const [r0, r1, A] = langsZ ? [rect.y, rect.y + rect.h, doos.netto.breedte] : [rect.x, rect.x + rect.b, doos.netto.lengte];
    const L = lc.maten.lengte;
    const H = lc.maten.hoogte;
    const A0 = b0 + (lc.vak.van ?? (lengte - lc.vak.lengte) / 2) + (lc.vak.lengte - L) / 2;
    const y0 = c.vloer + (lc.vak.hoogte - H) / 2;
    const ink = inkepingVan(moduleMagneet(vanger));
    const wand = achter === "voor" || achter === "rechts" ? r1 > A - EPS : r0 < EPS;
    let plaat: string;
    // V176: op 0,5 afgerond vanaf het begin van het blok van de plaat (zoals `bouwVangers`), in de netto as: een wand
    // begint p + t (B) of p (C) buiten de ruimte en p + t onder de beklede bodem; een schot op a0 (SL: 0, SK: het begin
    // van de rij) en op de beklede bodem (de voet)
    let begin: number;
    let onder: number;
    if (wand) {
      plaat = WAND[achter];
      begin = -(langsZ ? p + t : p);
      onder = -(t + p);
    } else {
      const s = schotLangs(achter, v, doos.maten, vakken, doos.bron);
      if (!s) continue;
      plaat = s.id;
      begin = s.a0;
      onder = 0;
    }
    for (const q of vangerPlaatsen(L, H, vanger)) {
      const u = op05(A0 + q.x - begin) + begin;
      const y = op05(y0 + q.y - onder) + onder;
      uit.push({ plaat, gebied: (X, Y) => ({ x0: Math.min(X(u - ink.l / 2), X(u + ink.l / 2)), x1: Math.max(X(u - ink.l / 2), X(u + ink.l / 2)), y0: Y(y) - ink.b / 2, y1: Y(y) + ink.b / 2 }) });
    }
  }
  return uit;
}

/**
 * H27.27, VV5 (0.9.4, voorstel gatSluiting): geen vrij gat in de wand met de sluiting van de basis magneet (de magneten,
 * de folie of de lus, MG20, PN2): de wand wordt bolle stukken (V386) en geen stuk draagt de hele sluiting. Een gat dat
 * al een weigering heeft, houdt die. Zonder vrije gaten verandert er niets (G22).
 */
function metSluitingWand(doos: RuimteMaten, kant: Kant): RuimteMaten {
  if (!doos.vakken.some((v) => v.niveaus.some((c) => c.gaten?.length))) return doos;
  const zet = (g: VrijGatInCel): VrijGatInCel => (!g.weigering && !g.bron.schot && g.bron.kant === kant ? { ...g, weigering: "gatSluiting" } : g);
  return { ...doos, vakken: doos.vakken.map((v) => ({ ...v, niveaus: v.niveaus.map((c) => (c.gaten?.length ? { ...c, gaten: c.gaten.map(zet) } : c)) })) };
}

/** Alle ruimtes van een boom met maten, de doos eerst. */
export function alleRuimteMaten(r: RuimteMaten): RuimteMaten[] {
  // LR3 (0.9.5): ook de ruimte van een lade (MA7: na de cel van de lade)
  return [r, ...r.vakken.flatMap((v) => v.niveaus.flatMap((n) => (n.bak ? alleRuimteMaten(n.bak.ruimte) : n.eigen ? alleRuimteMaten(n.eigen.ruimte) : n.lade?.ruimte ? alleRuimteMaten(n.lade.ruimte) : [])))];
}

/** H27, MR1: alle cellen van een ontwerp, per ruimte (de doos eerst), per vak en per niveau. */
/**
 * VV5, V414 (0.9.4, voorstel): het beginvoorstel van de bediening voor een vrij gat aan `kant` van de cel op `pad` (een
 * cel van de doos): een cirkel Ø 20 midden in het deel van de cel op die plaat (V398; in de hoogte midden in het niveau).
 * De gebruiker zet daarna vorm, maat en midden (VV5: de app kiest niets); de kaders toetsen het. `schot`: het schot aan die
 * zijde (undefined als daar geen schot is). Geen cel van de doos: undefined.
 */
export function gatVoorstel(o: Ontwerp, pad: string, kant: Kant, schot?: true): VrijGat | undefined {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  const doos = doosMaten(o);
  const vakken = doos.vakken as unknown as VakCellen[];
  for (const v of vakken)
    for (const c of v.niveaus as CelMaten[]) {
      if (c.pad !== pad) continue;
      const g: VrijGat = { kant, ...(schot ? { schot } : {}), vorm: { vorm: "cirkel", x: 0, y: 0, l: 20, b: 20 } };
      const as = plaatAssen(g, v, doos.maten, vakken, doos.bron, doos.netto, t, P);
      if (!as) return undefined;
      const [u0, u1] = as.langs === 0 ? [v.x, v.x + v.b] : [v.y, v.y + v.h];
      const x = Math.round(((as.X(u0) + as.X(u1)) / 2) * 10) / 10;
      const y = Math.round(as.Y(c.vloer + c.netto.hoogte / 2) * 10) / 10;
      return { ...g, vorm: { ...g.vorm, x, y } };
    }
  return undefined;
}

export function cellenVan(o: Ontwerp): CelMaten[] {
  return alleRuimteMaten(doosMaten(o)).flatMap((r) => r.vakken.flatMap((v) => v.niveaus));
}

/**
 * H27.12, besluit V2; bouwplan 0.8.6, B3 (MU22): het draagvlak per steun: hoe ver de bak van een cel op elke steun van
 * die cel rust. Draagvlak = ts − de speling aan die zijde (links en rechts: de speling langs de lengte; achter en voor:
 * langs de breedte). Voorbeeld Naaidoos: 2,4 − 1,1 = 1,3. Exact; afronden doet de weergave (H1.1). Zonder bak op
 * steunen (of niveau 1, op de bodem): een lege lijst.
 */
export function draagvlakVan(o: Ontwerp, pad: string): { zijde: Steun["zijde"]; mm: number }[] {
  const t = o.instellingen.t ?? standaardInstellingen.t;
  for (const r of alleRuimteMaten(doosMaten(o)))
    for (const v of r.vakken)
      for (const n of v.niveaus) {
        if (n.pad !== pad) continue;
        if (!n.bak || n.niveau === 0) return [];
        const sp = n.bak.maten.speling;
        // H27.23, DI2: met de eigen dikte van de steun (3,4 − 1,1 = 2,3)
        return v.steunen.filter((s) => s.niveau === n.niveau).map((s) => ({ zijde: s.zijde, mm: steunTs(s, t, P) - (s.zijde === "links" || s.zijde === "rechts" ? sp.lengte : sp.breedte) }));
      }
  return [];
}
