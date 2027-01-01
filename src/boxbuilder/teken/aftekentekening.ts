// Aftekentekening per vel (H6), als SVG op een A4-pagina liggend (297 × 210 mm).
// Alle maten vanaf de linker- en bovenrand van het vel (H5). Tekst minimaal: maten, namen van delen,
// één regel per detail (H6). Alle maten blijven leesbaar: labels overlappen niet; staat een label niet
// direct naast zijn lijn, dan wijst een verwijslijn naar de juiste lijn.
import { breedtePt } from "../../gedeeld/lettertype/maten";
import { VOETJE_CODE } from "../kern/modulair/sier";
import { plaatLabels } from "../kern/kartonindeling";
import { INZET_VERGROTING, MAAT_GRENS, opVel, type Aftekening, type AftekenDeel, type GedeeldeSnee, type Inzet, type Segment } from "../kern/aftekenen";
import { binnenPunt } from "../kern/polygoon";
import { boorkruisSvg } from "./boorkruis";
import { knipVanHoek } from "../kern/bekleding/schuin";
import type { Lijn, Punt } from "../kern/uitslag";
import { dichtstePunt, letterKader, lijnRaaktKader, nieuwePlaatser, overlappen, plaatsBijLijn, spreid, tekstKader, type GeplaatstLabel, type Kader } from "./labels";
import { STIJL } from "./uitslag";
import { knipNaPlakken } from "../kern/bekleding/vormen";
import { BOOG_VV2, omtrekVan, type UitsnedeVorm, type Vorm } from "../kern/bouwstenen/vorm";
import { getoondeGatMaat } from "../kern/bouwstenen/opening";
import { DETAIL_LETTER, detailvakken, matenIn, opmaakDetailvak, vakIndeling, type Detailvak } from "./detailvak";
import { afbreekBreedte, inVeelhoek, linialenVrij, velGaten, vouwlijnenVrij, plaatsNamen, plaatsOpeningen, plaatsSnijmaten, type Openingen, type OpeningLabel, type VrijVel, bogenVan, plaatsStralen } from "./vrijvel";

export interface AftekenTeksten {
  titel: string;
  vanafLinks: string;
  vanafBoven: string;
  controleblok: string;
  details: string;
  recht: string;
  schuin: string;
  /** R5: het rasterpunt waar een inzet begint, bijv. "x 80, y 16". */
  inzetPunt: (x: string, y: string) => string;
  /** R5: één regel per inzet, bijv. "4×" of "8× – andere hoeken: gespiegeld". */
  inzetAantal: (aantal: number, gespiegeld: boolean) => string;
  /** R6, R8: gedeelde snee in het controleblok, bijv. "x 154 is één snee (P1, P2)". */
  gedeeldeSnee: (as: "x" | "y", waarde: string, delen: string) => string;
  /** SM17: gedeelde schuine snee in het controleblok: "Schuine snee van (x1, y1) naar (x2, y2) is één snee (D3a, D3b)". */
  gedeeldeSchuin: (x1: string, y1: string, x2: string, y2: string, delen: string) => string;
  /** SM20 (H5.1): snijvolgorde bij een paar: eerst de rechthoek, dan de schuine lijn. */
  snijSchuinNa: (a: string, b: string) => string;
  /** Legenda: [naam, soort] met soort snij | vouw | naDrogen | papier (R7: geen afvalvlak). */
  legenda: [string, "snij" | "vouw" | "naDrogen" | "papier"][];
  /** Getal in de schrijfwijze van de taal. */
  getal: (n: number) => string;
  /** R8: compact controleblok zonder tweede regel per deel (kartondelen, waar het label de naam is). */
  kompact?: boolean;
  /** H27.31, RP5 (0.9.6, stap E; V592): de codes van meer rompen zijn langer ("ST1T2a"): de kolom van de code schuift mee. */
  langeCodes?: boolean | "meten"; // ("meten", 27.35: met de echte breedte van de vette letters)
  /** Naam van een deel bij een label, bijv. "kruis – buiten bak". */
  deelnaam: (label: string) => string;
  /**
   * Bouwplan 0.8.6, B5 (K6 f): past de naam niet in het deel (een smalle strook), dan staat hij ernaast, met een lijntje
   * naar het deel. Alleen voor modulair en magneetdoos (G1); anders staat de naam in het midden, zoals altijd.
   */
  naamBuiten?: boolean;
  /**
   * H27.26, V358 (O-093-16; alleen de kartonvellen van de kaarten met `herzien`): ligt de naam van een deel over de naam
   * van een ander deel en past hij niet in zijn eigen deel, dan staat hij 90° gedraaid langs het deel (als hij dan past),
   * of anders ernaast met een lijntje (B5). Een vel zonder namen over elkaar blijft gelijk.
   */
  naamVrij?: boolean;
  /**
   * H25.13, HT6 (bouwplan 0.9, ronde 0.9.0; alleen de kaarten met `herzien`, G22): (a) de paginavoet van de handleiding
   * en de schaal op het vel; (b) de lengte van een snijlijn tussen twee delen aan de kant van het eigen deel; (d) een
   * maat ten minste 2 mm van de velrand en van een andere maat, en een snijlijn op de velrand als lijn van 0,5 mm
   * boven op de velrand. `schaal(n, groot)`: "Schaal 1:n", of "Schaal n:1" als het vel vergroot is.
   */
  ht6?: { voet: string; schaal: (n: string, groot: boolean) => string };
  /**
   * H27.23, LP2 (bouwplan 0.9, ronde 0.9.1, V306; alleen de kaarten van `herzien`, G22, V309): elk deel met een
   * looprichting x of y krijgt een pijl met het teken ≋ (`Opmaak.pijlen`).
   */
  looprichting?: boolean;
  /**
   * V704 … V707 (bouwplan 0.9, versie 0.9.7, stap C1; O-096-86, O-096-96 g en n, O-094-17, PH-095-13, O-092-9,
   * O-093-16 b, PH-5; alleen de kaarten met `herzien`): namen en maten liggen vrij (`vrijvel.ts`): een naam in zijn deel en
   * niet op een lijn, de maten van een opening vóór de namen en de snijmaten, elke lengte één keer, de getallen van de
   * linialen verder uit elkaar. Vervangt `naamBuiten` en `naamVrij`.
   */
  vrijVel?: boolean;
  /** G-27 (0.9.7, stap G; V937): "straal 25" bij een boog in een kartondeel (de kap van D7); de boog heeft dan geen detailvak. */
  straal?: (r: string) => string;
  /** V708 (O-096-84): een lang vel (linnen op de rol) breekt af na het laatste deel, als het dan groter getekend wordt. */
  breekAf?: boolean;
  /**
   * V732 (PH-095-8, BK2): de regel in een detailvak met de hoeken van een plaat met een omslag: het beeld knipt ze pas na
   * het plakken ("knip na het plakken").
   */
  knipNaPlakken?: string;
  /** LP2 (stap H): de naam van de pijl in de legenda bovenaan, alleen op een vel met een pijl ("looprichting"). */
  looprichtingNaam?: string;
  /**
   * V904 (W17; PH-092-11; vraag 9, i … k): de namen van drie tekens in de legenda boven het vel, elk alleen op een vel
   * waar het teken staat: het bruine kader van een detail, de twee schuine streepjes en de dunne blauwe maatlijn.
   */
  tekens?: VelTekens;
}

/** V904: de regels i, j en k van de legenda boven het vel. */
export type VelTekens = Record<"detail" | "ingekort" | "maatlijn", string>;
export const velTekens = (t: (sleutel: "afteken.teken.detail" | "afteken.teken.ingekort" | "afteken.teken.maatlijn") => string): VelTekens => ({
  detail: t("afteken.teken.detail"),
  ingekort: t("afteken.teken.ingekort"),
  maatlijn: t("afteken.teken.maatlijn"),
});

/** HT6 d (V249): de lucht tussen een maat en de velrand en tussen twee maten (mm op het papier). */
export const MAAT_LUCHT = 2;
/** HT6 a: de strook onder aan de pagina voor de voet en de schaal (mm). */
const VOET_H = 6;

const PAGINA = { b: 297, h: 210 };
const VLAK = { x: 28, y: 42, b: 172, h: 160 }; // tekenvlak van het vel
const KOLOM = { x: 208, y: 30, b: 80 }; // rechterkolom: controleblok en details
const LETTER = 2.3;
const MAAT = 2.2; // lettergrootte maatlabels
const TUSSEN = 0.5; // minimale ruimte tussen liniaallabels
/** V707 (O-096-96 n): de ruimte tussen twee getallen van een liniaal, als er plaats is (mm). */
export const TUSSEN_RUIM = 1.5;

const n3 = (n: number) => String(Math.round(n * 1000) / 1000 + 0);

function escape(tekst: string): string {
  return tekst.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

/** V727: de lettergrootte waarbij een vette titel in de breedte past (met de echte breedte van Libron), ten hoogste `grootte`. */
export function pasGrootte(titel: string, grootte: number, breedte: number): number {
  return Math.min(grootte, Math.floor((breedte / breedtePt(titel, "Libron-Bold", 1)) * 100) / 100);
}

function tekst(x: number, y: number, inhoud: string, extra = ""): string {
  const grootte = extra.includes("font-size=") ? "" : ` font-size="${LETTER}"`;
  return `<text x="${n3(x)}" y="${n3(y)}" font-family="sans-serif"${grootte} ${extra}>${escape(inhoud)}</text>`;
}

/** Een label in de tekening, met de lijn waar het bij hoort (voor de tests: wijst het naar de juiste lijn?). */
export interface Maatlabel extends GeplaatstLabel {
  soort: "segment" | "liniaal-x" | "liniaal-y" | "inzet";
  staand: boolean;
  vet: boolean;
  grootte: number;
  kleur: string;
  /** De lijn (paginacoördinaten) waar dit label de maat van geeft; bij een liniaal de maatstreep. */
  lijn: [Punt, Punt];
}

export interface Opmaak {
  schaal: number;
  /** Tekenvlak van het vel op de pagina. */
  vlak: Kader;
  labels: Maatlabel[];
  /** Overige tekst die niet mag overlappen met maatlabels (namen van delen). */
  vast: Kader[];
  /** De namen van de delen: het midden van de tekst, het kader en (B5) het lijntje van het deel naar de naam. */
  namen: { label: string; midden: Punt; kader: Kader; leider?: { van: Punt; naar: Punt }; staand?: true; /** V607: een kleinere letter (mm), in het deel zelf. */ letter?: number }[];
  /** LP2 (V306): de pijlen van de looprichting (paginacoördinaten); leeg zonder `looprichting`. */
  pijlen: Looppijl[];
  /** V706 (alleen met `vrijVel`): de maten van de openingen en de inkepingen (OP5, MG9). */
  openingen?: OpeningLabel[];
  /** V708: de getekende breedte (mm) van een vel dat na het laatste deel is afgebroken. */
  afgebroken?: number;
}

/** LP2, V306: een pijl van de looprichting: 12 mm, een punt aan beide einden, ≋ van 3 mm in het midden. */
export interface Looppijl {
  label: string;
  midden: Punt;
  /** Op het vel liggend (langs x van de pagina) of staand. */
  liggend: boolean;
  kader: Kader;
  /** In het deel, of naast het label (een deel kleiner dan 20 mm op papier, of geen vrije plek in het deel). */
  naast: boolean;
}

/** V306: de lengte van de pijl en de hoogte van ≋ (mm op het papier); een deel kleiner dan 20 mm: de pijl ernaast. */
export const PIJL_LENGTE = 12;
export const PIJL_TEKEN = 3;
export const PIJL_KLEIN = 20;

/** Tekenvlak van het vel; schuift op als de linialen meer kolommen of rijen nodig hebben. */
/** SM17: de gedeelde schuine sneden van een vel. */
const schuineSneden = (a: Aftekening) => a.gedeeldeSneden.filter((g) => g.as === "schuin") as (GedeeldeSnee & { van: Punt; naar: Punt })[];

/** SM17: ligt dit stuk snijlijn op een gedeelde schuine snee? */
function opSchuineSnee(van: Punt, naar: Punt, sneden: { van: Punt; naar: Punt }[]): boolean {
  return sneden.some((g) => {
    const l = Math.hypot(g.naar.x - g.van.x, g.naar.y - g.van.y);
    const afstand = (p: Punt) => Math.abs((g.naar.x - g.van.x) * (p.y - g.van.y) - (g.naar.y - g.van.y) * (p.x - g.van.x)) / l;
    return l > 1e-9 && afstand(van) < 1e-6 && afstand(naar) < 1e-6;
  });
}

/** SM19: het label van een deel: in de veelhoek, op het punt dat het verst van de rand ligt (rechthoek: het midden). */
const labelPunt = (d: AftekenDeel): Punt => binnenPunt(d.contour);

function maakVlak(kolommen: number, kolomB: number, rijen: number, rijH: number, voet = 0): Kader {
  const x = VLAK.x + (kolommen - 1) * kolomB;
  const y = VLAK.y + (rijen - 1) * rijH;
  return { x, y, b: VLAK.x + VLAK.b - x, h: VLAK.y + VLAK.h - voet - y };
}

// Liniaalopmaak: één kolom/rij die over de hele pagina mag uitlopen (verwijslijnen kruisen elkaar dan
// nooit), eerst met de gewone letter, dan iets kleiner; pas bij heel veel maten meer kolommen/rijen.
const LINIAAL_OPTIES = [
  { n: 1, f: MAAT },
  { n: 1, f: 1.9 },
  { n: 1, f: 1.7 },
  { n: 2, f: 1.9 },
  { n: 3, f: 1.9 },
] as const;
// Ruimte op de pagina voor de liniaalmaten: boven tot vóór de rechterkolom, links tot onder aan de pagina.
const X_LINIAAL_MAX = KOLOM.x - 4;
const Y_LINIAAL_MAX = PAGINA.h - 4;

function liniaalPast(aantal: number, optie: { n: number; f: number }, beschikbaar: number): boolean {
  const perKolom = Math.ceil(aantal / optie.n);
  return perKolom * optie.f * 1.05 + Math.max(0, perKolom - 1) * TUSSEN <= beschikbaar;
}

/** SI2 (V607): de naam van een laagje van een voetje op het kartonvel ("VJ3"). */
const VOETJE = new RegExp(`^${VOETJE_CODE}\\d*$`);

/** V707: de ruimte tussen de getallen van een liniaal: 1,5 mm, of minder als er dan niet genoeg plaats is. */
function liniaalTussen(aantal: number, optie: { n: number; f: number }, beschikbaar: number): number {
  const perKolom = Math.ceil(aantal / optie.n);
  if (perKolom < 2) return TUSSEN;
  return Math.max(TUSSEN, Math.min(TUSSEN_RUIM, (beschikbaar - perKolom * optie.f * 1.05) / (perKolom - 1)));
}

/** Rekent de plaats van alle maatlabels uit (paginacoördinaten). Zuiver, voor tekenen en tests. */
export function opmaakAftekening(a1: Aftekening, t: Pick<AftekenTeksten, "getal" | "recht" | "schuin" | "naamBuiten" | "naamVrij" | "ht6" | "looprichting" | "vrijVel" | "breekAf" | "straal">, openingen: Openingen = { gaten: [], inkepingen: [] }): Opmaak {
  const g = t.getal;
  // V729: de linialen noemen ook de maat van een los vel en de plaats van een gat
  const a = t.vrijVel ? linialenVrij(a1) : a1;
  // HT6 a: de voet en de schaal staan onder het vel en onder de liniaal
  const voet = t.ht6 ? VOET_H : 0;
  const tekstX = a.xLiniaal.map((x) => g(x));
  const tekstY = a.yLiniaal.map((y) => g(y));
  const langste = (lijst: string[], f: number) => Math.max(0, ...lijst.map((x) => tekstKader(0, 0, x, f).b));

  // Kies per liniaal de eerste opmaak die past; het tekenvlak schuift mee (hooguit een paar keer rekenen).
  let ix = 0;
  let iy = 0;
  let vlak = maakVlak(1, 0, 1, 0);
  let s = 1;
  let afgebroken: number | null = null;
  for (let poging = 0; poging < 12; poging++) {
    const ox = LINIAAL_OPTIES[ix]!;
    const oy = LINIAAL_OPTIES[iy]!;
    vlak = maakVlak(oy.n, langste(tekstY, oy.f) + 2.5, ox.n, langste(tekstX, ox.f) + 2.5, voet);
    // V708 (O-096-84): een lang vel tot voorbij het laatste deel
    afgebroken = t.breekAf ? afbreekBreedte(a, vlak) : null;
    s = afgebroken !== null ? Math.min(1, vlak.b / afgebroken, vlak.h / a.vel.hoogte) : Math.min(vlak.b / a.vel.breedte, vlak.h / a.vel.hoogte);
    const xPast = liniaalPast(tekstX.length, ox, X_LINIAAL_MAX - (vlak.x - 2));
    const yPast = liniaalPast(tekstY.length, oy, Y_LINIAAL_MAX - voet - (vlak.y - 2));
    if (xPast && yPast) break;
    if (!xPast && ix < LINIAAL_OPTIES.length - 1) ix++;
    else if (!yPast && iy < LINIAAL_OPTIES.length - 1) iy++;
    else break;
  }
  const ox = LINIAAL_OPTIES[ix]!;
  const oy = LINIAAL_OPTIES[iy]!;
  const P = (p: Punt): Punt => ({ x: vlak.x + p.x * s, y: vlak.y + p.y * s });
  const labels: Maatlabel[] = [];
  const velB = (afgebroken ?? a.vel.breedte) * s;
  const velH = a.vel.hoogte * s;

  const tussenX = t.vrijVel ? liniaalTussen(tekstX.length, ox, X_LINIAAL_MAX - (vlak.x - 2)) : TUSSEN;
  const tussenY = t.vrijVel ? liniaalTussen(tekstY.length, oy, Y_LINIAAL_MAX - voet - (vlak.y - 2)) : TUSSEN;
  // --- linialen: spreiden zonder overlap, met verwijslijn naar de maatstreep ---
  // H6: liniaal boven (x); staande labels (A13: labels draaien). Buren om en om in een andere rij.
  {
    const rijH = langste(tekstX, ox.f) + 2.5;
    const midden = a.xLiniaal.map((x) => P({ x, y: 0 }).x);
    for (let rij = 0; rij < ox.n; rij++) {
      const leden = midden.map((_, i) => i).filter((i) => i % ox.n === rij);
      const plek = spreid(leden.map((i) => midden[i]!), leden.map(() => ox.f * 1.05), tussenX, vlak.x - 2, X_LINIAAL_MAX);
      leden.forEach((i, j) => {
        // V730 (PH-092-7): een getal van één cijfer staat rechtop: een liggende 8 leest als "∞"
        const staand = !(t.vrijVel && tekstX[i]!.length === 1);
        const k = tekstKader(plek[j]!, 0, tekstX[i]!, ox.f, false, staand);
        const onder = vlak.y - 7 - rij * rijH;
        const kader = { ...k, y: onder - k.h };
        const anker = { x: midden[i]!, y: vlak.y - 2 };
        labels.push({
          soort: "liniaal-x",
          tekst: tekstX[i]!,
          kader,
          anker,
          leider: { van: anker, naar: { x: plek[j]!, y: onder + 0.5 } },
          staand,
          vet: false,
          grootte: ox.f,
          kleur: "#111",
          lijn: [anker, { x: midden[i]!, y: vlak.y }],
        });
      });
    }
  }
  // H6: liniaal links (y); liggende labels. Buren om en om in een andere kolom.
  {
    const kolomB = langste(tekstY, oy.f) + 2.5;
    const midden = a.yLiniaal.map((y) => P({ x: 0, y }).y);
    for (let kolom = 0; kolom < oy.n; kolom++) {
      const leden = midden.map((_, i) => i).filter((i) => i % oy.n === kolom);
      const plek = spreid(leden.map((i) => midden[i]!), leden.map(() => oy.f * 1.05), tussenY, vlak.y - 2, Y_LINIAAL_MAX - voet);
      leden.forEach((i, j) => {
        const k = tekstKader(0, plek[j]!, tekstY[i]!, oy.f);
        const rechts = vlak.x - 7 - kolom * kolomB;
        const kader = { ...k, x: rechts - k.b };
        const anker = { x: vlak.x - 2, y: midden[i]! };
        labels.push({
          soort: "liniaal-y",
          tekst: tekstY[i]!,
          kader,
          anker,
          leider: { van: anker, naar: { x: rechts + 0.5, y: plek[j]! } },
          staand: false,
          vet: false,
          grootte: oy.f,
          kleur: "#111",
          lijn: [anker, { x: vlak.x, y: midden[i]! }],
        });
      });
    }
  }

  // --- maten bij de snijlijnen: vrije plek naast de lijn, anders met verwijslijn ---
  const snijlijnen: [Punt, Punt][] = a.delen.flatMap((d) => d.segmenten.map((sg) => [P(sg.van), P(sg.naar)] as [Punt, Punt]));
  // binnen het vel en een strook rechts en onder; links en boven liggen de linialen
  const pl = nieuwePlaatser({ x: vlak.x, y: vlak.y, b: velB + (t.ht6 || t.vrijVel ? 7 : 4), h: velH + (t.ht6 || t.vrijVel ? 6 : 4) }, snijlijnen);
  if (t.ht6 || t.vrijVel) {
    // HT6 d (V249): een maat ligt ten minste 2 mm van de velrand en van een andere maat
    const h = [{ x: vlak.x, y: vlak.y }, { x: vlak.x + velB, y: vlak.y }, { x: vlak.x + velB, y: vlak.y + velH }, { x: vlak.x, y: vlak.y + velH }];
    pl.randen = h.map((q, i) => [q, h[(i + 1) % 4]!]);
    pl.randMarge = MAAT_LUCHT;
    pl.margeBezet = MAAT_LUCHT;
  }
  for (const l of labels) if (l.leider) pl.leiders.push([l.leider.van, l.leider.naar]);
  if (t.vrijVel) {
    pl.kaderVan = letterKader;
    const vel = { x: vlak.x, y: vlak.y, b: velB, h: velH };
    const buiten = { ...vel, b: Math.max(pl.grens.b, Math.min(velB + 22, KOLOM.x - 4 - vlak.x)), h: pl.grens.h };
    const v: VrijVel = { a, P, pl, vel, buiten, getal: g, openingen };
    // V706: eerst de maten van de openingen (hun lijnen liggen vast)
    const maten = plaatsOpeningen(v);
    // V704: dan de namen; de laagjes van de voetjes houden hun plaats (V607)
    const klein: Opmaak["namen"] = a.delen.flatMap((d) => voetjeNaam(d, P, s) ?? []);
    pl.hindernissen = klein.map((n) => n.kader);
    const los = plaatsNamen(v, new Set(klein.map((n) => n.label)));
    const namen = a.delen.map((d) => [...klein, ...los].find((n) => n.label === d.label)!);
    // LP2: dan de pijlen, vrij van de maten en de lijnen van de openingen
    // (V729: ook niet in een gat van een vel papier)
    const bezet = [...maten.map((m) => ({ label: "", midden: m.anker, kader: m.kader })), ...velGaten(a).map((x) => ({ label: "", midden: P(x), kader: { ...P(x), b: x.b * s, h: x.h * s } }))];
    const pijlen = t.looprichting ? plaatsPijlen(a, P, s, vel, [...namen, ...bezet], pl.lijnen) : [];
    pl.hindernissen!.push(...pijlen.map((p) => p.kader));
    // V705: dan de lengten van de snijlijnen, elk één keer
    const schuin = schuineSneden(a);
    // G-27 (V937): eerst de straal van een boog, dan de lengten
    const bogen = t.straal ? bogenVan(a, openingen.gaten) : [];
    if (t.straal) for (const l of plaatsStralen(v, bogen, t.straal)) labels.push({ ...l, soort: "segment", vet: true, grootte: MAAT, kleur: STIJL.snij.kleur });
    for (const l of plaatsSnijmaten(v, (sg) => sg.schuin && opSchuineSnee(sg.van, sg.naar, schuin), bogen))
      labels.push({ ...l, soort: "segment", vet: true, grootte: MAAT, kleur: STIJL.snij.kleur });
    return { schaal: s, vlak, labels, vast: namen.map((n) => n.kader), namen, pijlen, openingen: maten, ...(afgebroken !== null ? { afgebroken } : {}) };
  }
  const vast: Kader[] = [];
  const namen: Opmaak["namen"] = [];
  const smal: AftekenDeel[] = [];
  const kandidaten: { d: AftekenDeel; m: Punt; k: Kader }[] = [];
  for (const d of a.delen) {
    const m = P(labelPunt(d));
    const k = tekstKader(m.x, m.y, d.label, 4, true);
    // B5: past de naam niet in het deel (met 0,5 mm rand), dan komt hij ernaast
    const klein = t.naamBuiten || t.naamVrij ? voetjeNaam(d, P, s) : null;
    if (klein) {
      vast.push(klein.kader);
      namen.push(klein);
      continue;
    }
    if (t.naamBuiten && (k.b > d.breedte * s - 1 || k.h > d.hoogte * s - 1)) {
      smal.push(d);
      continue;
    }
    kandidaten.push({ d, m, k });
  }
  // V358 (O-093-16, H6: tekst ligt niet over tekst): een naam die over een andere naam ligt en niet in zijn eigen deel
  // past, draait 90° langs het deel als hij dan past; anders komt hij ernaast (B5). Twee namen die elk in hun deel passen,
  // liggen nooit over elkaar (de delen liggen niet over elkaar).
  const past = (k: Kader, d: AftekenDeel) => k.b <= d.breedte * s - 1 && k.h <= d.hoogte * s - 1;
  const weg = new Set<number>();
  if (t.naamVrij)
    kandidaten.forEach((x, i) => {
      if (!past(x.k, x.d) && kandidaten.some((y, j) => j !== i && overlappen(x.k, y.k))) weg.add(i);
    });
  const gedraaid = new Map<number, Kader>();
  for (const i of weg) {
    const { d, m } = kandidaten[i]!;
    const kd = tekstKader(m.x, m.y, d.label, 4, true, true);
    const botst = kandidaten.some((y, j) => j !== i && !weg.has(j) && overlappen(kd, y.k)) || [...gedraaid.values()].some((g0) => overlappen(kd, g0));
    if (past(kd, d) && !botst) gedraaid.set(i, kd);
  }
  kandidaten.forEach(({ d, m, k }, i) => {
    const kd = gedraaid.get(i);
    if (kd) {
      vast.push(kd);
      namen.push({ label: d.label, midden: m, kader: kd, staand: true });
      return;
    }
    if (weg.has(i)) {
      smal.push(d);
      return;
    }
    vast.push(k);
    namen.push({ label: d.label, midden: m, kader: k });
  });
  pl.vast.push(...vast);
  // B5: de naam naast een smalle strook, langs haar lange as; het lijntje begint op die as (in de strook)
  for (const d of smal) {
    const staand = d.hoogte >= d.breedte;
    const a0 = P(staand ? { x: d.x + d.breedte / 2, y: d.y } : { x: d.x, y: d.y + d.hoogte / 2 });
    const b0 = P(staand ? { x: d.x + d.breedte / 2, y: d.y + d.hoogte } : { x: d.x + d.breedte, y: d.y + d.hoogte / 2 });
    // HS9, P10 (bouwplan 0.8.7): de naam ligt ook niet over een ander deel van het vel (alleen bij deze plaatsing)
    const anderen = a.delen.filter((x) => x !== d).map((x) => ({ x: vlak.x + x.x * s, y: vlak.y + x.y * s, b: x.breedte * s, h: x.hoogte * s }));
    pl.vast.push(...anderen);
    const l = plaatsBijLijn(pl, a0, b0, d.label, 4, true, staand ? { x: 1, y: 0 } : { x: 0, y: 1 });
    pl.vast.splice(pl.vast.length - anderen.length, anderen.length);
    const midden = { x: l.kader.x + l.kader.b / 2, y: l.kader.y + l.kader.h / 2 };
    namen.push({ label: d.label, midden, kader: l.kader, leider: l.leider ?? { van: l.anker, naar: dichtstePunt(l.kader, l.anker) } });
  }
  const pijlen = t.looprichting ? plaatsPijlen(a, P, s, { x: vlak.x, y: vlak.y, b: velB, h: velH }, namen, snijlijnen) : [];
  // BC39: geen maat op een pijl en geen verwijslijn door een pijl
  if (pijlen.length) pl.hindernissen = pijlen.map((p) => p.kader);
  const segmentTekst = (sg: Segment) => (sg.schuin ? `${g(Math.abs(sg.dx))} × ${g(Math.abs(sg.dy))}` : g(sg.lengte));
  // H6, R4: alleen lange snijlijnen (20 mm of langer) krijgen hun maat op de hoofdtekening; korte stukken
  // staan in een inzet. Korte lijnen eerst: die hebben de minste ruimte.
  // SM17: een gedeelde schuine snee krijgt zijn maat één keer (bij het eerste deel)
  const schuin = schuineSneden(a);
  const gehad: { van: Punt; naar: Punt }[] = [];
  const teLabelen = a.delen
    .flatMap((d) => d.segmenten)
    .filter((sg) => !sg.opRand && sg.lengte >= MAAT_GRENS - 1e-9)
    .filter((sg) => {
      if (!sg.schuin || !opSchuineSnee(sg.van, sg.naar, schuin)) return true;
      if (opSchuineSnee(sg.van, sg.naar, gehad)) return false;
      gehad.push({ van: sg.van, naar: sg.naar });
      return true;
    })
    .sort((p, q) => p.lengte - q.lengte);
  // HT6 b: de delen aan de andere kant van een snijlijn (een ander deel heeft een snijlijn op dezelfde lijn, met overlap)
  const buren = (sg: Segment): AftekenDeel[] => {
    if (!t.ht6) return [];
    const eigen = a.delen.find((d) => d.segmenten.includes(sg));
    const l = sg.lengte;
    const langs = (q: Punt) => ((q.x - sg.van.x) * sg.dx + (q.y - sg.van.y) * sg.dy) / l;
    const dwars = (q: Punt) => Math.abs((q.x - sg.van.x) * sg.dy - (q.y - sg.van.y) * sg.dx) / l;
    return a.delen.filter((d) => d !== eigen && d.segmenten.some((x) => dwars(x.van) < 1e-6 && dwars(x.naar) < 1e-6 && Math.min(Math.max(langs(x.van), langs(x.naar)), l) - Math.max(Math.min(langs(x.van), langs(x.naar)), 0) > 1e-6));
  };
  for (const sg of teLabelen) {
    const van = P(sg.van);
    const naar = P(sg.naar);
    // buitenkant van een snijlijn met de klok mee (y naar beneden): links van de looprichting
    const buiten = { x: sg.dy / sg.lengte, y: -sg.dx / sg.lengte };
    // HT6 b: aan een snijlijn tussen twee delen staat de lengte aan de kant van het eigen deel, nooit in het andere deel
    const naast = buren(sg);
    const normaal = naast.length ? { x: -buiten.x, y: -buiten.y } : buiten;
    const kaders = naast.map((d) => ({ x: vlak.x + d.x * s, y: vlak.y + d.y * s, b: d.breedte * s, h: d.hoogte * s }));
    const l = plaatsBijLijn(pl, van, naar, segmentTekst(sg), MAAT, true, normaal, naast.length ? (k) => !kaders.some((x) => overlappen(k, x)) : undefined);
    labels.push({ ...l, soort: "segment", staand: false, vet: true, grootte: MAAT, kleur: STIJL.snij.kleur, lijn: [van, naar] });
  }

  return { schaal: s, vlak, labels, vast, namen, pijlen };
}

/**
 * H27.31, SI2, V607 (0.9.6, stap E): de laagjes van de voetjes (10 × 10, naast elkaar): twaalf namen ernaast vielen over
 * elkaar, met kruisende lijntjes. De naam staat klein in het laagje zelf. Null: geen voetje, of te klein.
 */
function voetjeNaam(d: AftekenDeel, P: (p: Punt) => Punt, s: number): Opmaak["namen"][number] | null {
  if (!VOETJE.test(d.label)) return null;
  const mid = P({ x: d.x + d.breedte / 2, y: d.y + d.hoogte / 2 });
  const k = tekstKader(mid.x, mid.y, d.label, 4, true);
  const f = Math.min(1, (0.8 * d.breedte * s) / k.b, (0.8 * d.hoogte * s) / k.h);
  if (f * 4 < 1.2) return null;
  return { label: d.label, midden: mid, kader: { x: mid.x - (k.b * f) / 2, y: mid.y - (k.h * f) / 2, b: k.b * f, h: k.h * f }, letter: 4 * f };
}

/**
 * H27.23, LP2, V306: de pijl in het midden van het deel, langs de looprichting (x van de uitslag; gedraaid op het vel:
 * staand), bij voorkeur onder of boven de naam. De pijl ligt in het deel, raakt geen snijlijn, vouwlijn, naam of
 * andere pijl (1 mm lucht). Is het deel kleiner dan 20 mm op papier, of is er in het deel geen plek, dan ligt de pijl
 * naast de naam, buiten de andere delen. De maten wijken daarna voor de pijl (BC39: de pijl raakt geen maat).
 */
function plaatsPijlen(a: Aftekening, P: (p: Punt) => Punt, s: number, vel: Kader, namen: Opmaak["namen"], snijlijnen: [Punt, Punt][]): Looppijl[] {
  const LUCHT = 1;
  const uit: Looppijl[] = [];
  const lijnen: [Punt, Punt][] = [...snijlijnen, ...a.delen.flatMap((d) => [...d.vouwlijnen, ...d.naDrogenSnijden].map((l) => [P(l.van), P(l.naar)] as [Punt, Punt]))];
  const delenOpPagina = a.delen.map((d) => ({ d, kader: { x: vel.x + d.x * s, y: vel.y + d.y * s, b: d.breedte * s, h: d.hoogte * s }, contour: d.contour.map(P) }));
  const kaderVan = (m: Punt, liggend: boolean): Kader =>
    liggend ? { x: m.x - PIJL_LENGTE / 2, y: m.y - PIJL_TEKEN / 2, b: PIJL_LENGTE, h: PIJL_TEKEN } : { x: m.x - PIJL_TEKEN / 2, y: m.y - PIJL_LENGTE / 2, b: PIJL_TEKEN, h: PIJL_LENGTE };
  const hoeken = (k: Kader): Punt[] => [
    { x: k.x, y: k.y },
    { x: k.x + k.b, y: k.y },
    { x: k.x + k.b, y: k.y + k.h },
    { x: k.x, y: k.y + k.h },
  ];
  // naast de naam mag de pijl ook rechts van of onder het vel liggen (een vel op de maat van het deel), niet voorbij de
  // rechterkolom en niet in de voet van de pagina
  const ruim: Kader = { x: vel.x, y: vel.y, b: Math.min(vel.b + 20, KOLOM.x - 4 - vel.x), h: Math.min(vel.h + 20, PAGINA.h - 14 - vel.y) };
  const vrij = (k: Kader, g: Kader = vel) =>
    k.x >= g.x + LUCHT && k.y >= g.y + LUCHT && k.x + k.b <= g.x + g.b - LUCHT && k.y + k.h <= g.y + g.h - LUCHT &&
    !namen.some((n) => overlappen(k, n.kader, LUCHT)) &&
    !uit.some((p) => overlappen(k, p.kader, LUCHT)) &&
    !lijnen.some(([p, q]) => lijnRaaktKader(p, q, { x: k.x - LUCHT, y: k.y - LUCHT, b: k.b + 2 * LUCHT, h: k.h + 2 * LUCHT }));
  for (const [i, { d, kader, contour }] of delenOpPagina.entries()) {
    const lr = d.deel.looprichting ?? d.deel.uitslag?.looprichting ?? null;
    if (lr !== "x" && lr !== "y") continue;
    // SM13: een deel dat 90° of 270° gedraaid op het vel ligt, heeft zijn x staand op de pagina
    const liggend = (lr === "x") !== d.gedraaid;
    const naam = namen.find((n) => n.label === d.label);
    const ankerNaam = naam?.kader ?? { x: kader.x + kader.b / 2, y: kader.y + kader.h / 2, b: 0, h: 0 };
    const nm = { x: ankerNaam.x + ankerNaam.b / 2, y: ankerNaam.y + ankerNaam.h / 2 };
    const langs = liggend ? kader.b : kader.h;
    const dwars = liggend ? kader.h : kader.b;
    let plek: Looppijl | null = null;
    if (langs >= PIJL_KLEIN && dwars >= PIJL_TEKEN + 2 * LUCHT) {
      // in het deel: kandidaten op een raster van 1 mm, de dichtste bij de plek onder de naam eerst
      const voorkeur = liggend ? { x: nm.x, y: ankerNaam.y + ankerNaam.h + LUCHT + PIJL_TEKEN / 2 } : { x: ankerNaam.x + ankerNaam.b + LUCHT + PIJL_TEKEN / 2, y: nm.y };
      const kandidaten: Punt[] = [];
      for (let x = kader.x; x <= kader.x + kader.b + 1e-9; x += 1) for (let y = kader.y; y <= kader.y + kader.h + 1e-9; y += 1) kandidaten.push({ x, y });
      kandidaten.sort((p, q) => Math.hypot(p.x - voorkeur.x, p.y - voorkeur.y) - Math.hypot(q.x - voorkeur.x, q.y - voorkeur.y));
      for (const m of kandidaten) {
        const k = kaderVan(m, liggend);
        if (!hoeken(k).every((h) => inVeelhoek(h, contour)) || !vrij(k)) continue;
        plek = { label: d.label, midden: m, liggend, kader: k, naast: false };
        break;
      }
    }
    if (!plek) {
      // naast de naam: rondom, steeds verder weg, niet over een ander deel
      const anderen = delenOpPagina.filter((_, j) => j !== i).map((x) => x.kader);
      for (let r = 0; r < 40 && !plek; r += 1) {
        const ring: Punt[] = [
          { x: ankerNaam.x + ankerNaam.b + LUCHT + r + (liggend ? PIJL_LENGTE : PIJL_TEKEN) / 2, y: nm.y },
          { x: nm.x, y: ankerNaam.y + ankerNaam.h + LUCHT + r + (liggend ? PIJL_TEKEN : PIJL_LENGTE) / 2 },
          { x: ankerNaam.x - LUCHT - r - (liggend ? PIJL_LENGTE : PIJL_TEKEN) / 2, y: nm.y },
          { x: nm.x, y: ankerNaam.y - LUCHT - r - (liggend ? PIJL_TEKEN : PIJL_LENGTE) / 2 },
        ];
        for (const m of ring) {
          const k = kaderVan(m, liggend);
          if (!vrij(k, ruim) || anderen.some((x) => overlappen(k, x))) continue;
          plek = { label: d.label, midden: m, liggend, kader: k, naast: true };
          break;
        }
      }
    }
    if (plek) uit.push(plek);
  }
  return uit;
}

/** H28, MG9 (MM5): een inkeping voor een magneet op het vel (velcoördinaten, mm). */
export interface InkepingOpVel {
  /** Het label van de plaat op het vel (bijv. "B2", "K4"). */
  label: string;
  /** MG9: langs de lengte vanaf de middenlijn van de plaat. */
  vanMidden: number;
  /** MG9: in de hoogte vanaf de onderrand (voorwand) of de vrije rand (voorklep). */
  vanRand: number;
  /** MG5: de omtrek van de inkeping (de magneet + 0,5); niet door de plaat. */
  omtrek: Punt[];
  rond: boolean;
  diepte: number;
  /** De middenlijn van de plaat. */
  middenlijn: { van: Punt; naar: Punt };
  /** De maatlijn van de middenlijn naar het midden van de inkeping. */
  maatMidden: { van: Punt; naar: Punt };
  /** De maatlijn van de rand naar het midden van de inkeping. */
  maatRand: { van: Punt; naar: Punt };
}

/** Wat `inkepingenOpVel` van een regel van de stuklijst leest (Plaat of Stukregel). */
interface PlaatMetInkepingen {
  code: string;
  label?: string;
  aantal: number;
  lengte: number;
  breedte: number;
  blokken?: string[];
  inkepingen?: { x: number; y: number; l: number; b: number; diepte: number; rond?: boolean; blok?: string; exemplaar?: number }[];
}

/**
 * H28, MG9 (MM5): de inkepingen van de platen op dit vel. De kartonindeling verandert niet: de plaats volgt uit de
 * plaat op het vel (met haar draaiing). x langs de lengte vanaf de linkerrand; y vanaf de onderrand of de vrije rand
 * (op het vel: de onderste lange rand van de plaat vóór het draaien).
 */
export function inkepingenOpVel(a: Aftekening, stuklijst: { karton: PlaatMetInkepingen[]; vrij?: PlaatMetInkepingen[] }, stukLetter = false): InkepingOpVel[] {
  const uit: InkepingOpVel[] = [];
  for (const p of [...stuklijst.karton, ...(stuklijst.vrij ?? [])]) {
    if (!p.inkepingen?.length) continue;
    // zelfde labels als de kartonindeling (één functie; bouwplan 0.8.6, B5: met de punt voor modulair en magneetdoos)
    const labels = plaatLabels(p, stukLetter);
    const L = p.lengte;
    const B = p.breedte;
    for (const d of a.delen.filter((x) => labels.includes(x.label))) {
      // van de plaat (u langs de lengte, v naar beneden) naar het vel, met de draaiing van de indeling (SM13)
      const T = (u: number, v: number): Punt =>
        d.draai === 90 ? { x: d.x + B - v, y: d.y + u } : d.draai === 180 ? { x: d.x + L - u, y: d.y + B - v } : d.draai === 270 ? { x: d.x + v, y: d.y + L - u } : { x: d.x + u, y: d.y + v };
      for (const k of p.inkepingen) {
        if (k.blok && k.blok !== d.label) continue;
        // MG22 (bouwplan 0.8.7): alleen het exemplaar met dit volgnummer (de achtergrens van een ladevak)
        if (k.exemplaar !== undefined && p.aantal > 1 && labels.indexOf(d.label) !== k.exemplaar) continue;
        const u = k.x;
        const v = B - k.y;
        const omtrek = k.rond
          ? Array.from({ length: 24 }, (_, i) => T(u + (k.l / 2) * Math.cos((i * Math.PI) / 12), v + (k.b / 2) * Math.sin((i * Math.PI) / 12)))
          : [T(u - k.l / 2, v - k.b / 2), T(u + k.l / 2, v - k.b / 2), T(u + k.l / 2, v + k.b / 2), T(u - k.l / 2, v + k.b / 2)];
        uit.push({
          label: d.label,
          vanMidden: Math.round(Math.abs(u - L / 2) * 1e6) / 1e6,
          vanRand: k.y,
          omtrek,
          rond: !!k.rond,
          diepte: k.diepte,
          middenlijn: { van: T(L / 2, 0), naar: T(L / 2, B) },
          maatMidden: { van: T(L / 2, v), naar: T(u, v) },
          maatRand: { van: T(u, B), naar: T(u, v) },
        });
      }
    }
  }
  return uit;
}

const INKEPING_KLEUR = "#1d4e89";

/** H30, OP5 (vanaf 0.8.6): een gat of uitsparing op het vel (velcoördinaten, mm). */
export interface GatOpVel {
  /** Het label van de plaat op het vel. */
  label: string;
  soort: "gat" | "uitsparing" | "knip" | "kruis";
  /** OP5: de twee plaatsmaten: vanaf de linkerrand en vanaf de onderrand van de plaat. */
  vanLinks: number;
  vanOnder: number;
  /** OP5: de lengte en de hoogte van de opening (bij een uitsparing de omvattende rechthoek). */
  l: number;
  b: number;
  /** De omtrek (velcoördinaten): bij een gat de snijlijn; bij een uitsparing ligt die al in de contour van de plaat. */
  omtrek: Punt[];
  /** De maatlijn van de linkerrand van de plaat naar de opening, en van de onderrand naar de opening. */
  maatLinks: { van: Punt; naar: Punt };
  maatOnder: { van: Punt; naar: Punt };
  /** Het midden van de opening (voor de maat l × b). */
  midden: Punt;
  /** V436 (stap H): de vorm van een vrij gat dat geen rechthoek is (VV1, VV5); ontbreekt bij een rechthoek (G22). */
  vorm?: UitsnedeVorm;
  /** V436: een vrij gat (met een vorm, ook een rechthoek: VV1, BE4); de naam van de plaat ligt dan niet onder het gat. */
  vrij?: true;
}

/** Wat `gatenOpVel` van een regel van de stuklijst leest (Plaat of Stukregel). */
interface PlaatMetGaten {
  code: string;
  label?: string;
  aantal: number;
  lengte: number;
  breedte: number;
  blokken?: string[];
  vorm?: [number, number][];
  /** H27.27, VV5: een vrij gat heeft ook zijn omtrek (VV2, in de assen van de plaat). */
  gaten?: { x: number; y: number; l: number; b: number; omtrek?: [number, number][]; vorm?: Vorm }[];
  uitsparingen?: { x: number; y: number; l: number; b: number }[];
  /** V994 (H18.4, M6): de halve inkepingen per exemplaar. */
  sleuven?: Record<string, { x: number; y: number; l: number; b: number; omtrek?: [number, number][]; vorm?: Vorm }[]>;
}

/** V436: de vorm van een vrij gat, als het geen rechthoek is (een uitsparing heeft geen vorm). */
const vrijeVorm = (g: object): Vorm | undefined => {
  const v = "vorm" in g ? (g.vorm as Vorm | undefined) : undefined;
  return v && v.vorm !== "rechthoek" ? v : undefined;
};

/**
 * H30, OP5: de gaten en uitsparingen van de platen op dit vel, met hun twee plaatsmaten (vanaf de linkerrand en vanaf de
 * onderrand) en hun maat. De kartonindeling verandert niet (OP4): de plaats volgt uit de plaat op het vel, met haar
 * draaiing (SM13), zoals `inkepingenOpVel`. Een veelhoekplaat ligt met haar vorm op het vel (y zoals de vorm).
 */
export function gatenOpVel(a: Aftekening, stuklijst: { karton: PlaatMetGaten[]; vrij?: PlaatMetGaten[] }, stukLetter = false): GatOpVel[] {
  const uit: GatOpVel[] = [];
  for (const p of [...stuklijst.karton, ...(stuklijst.vrij ?? [])]) {
    const lijst = [...(p.gaten ?? []).map((g) => ({ g, soort: "gat" as const })), ...(p.uitsparingen ?? []).map((g) => ({ g, soort: "uitsparing" as const }))];
    if (!lijst.length && !p.sleuven) continue;
    const labels = plaatLabels(p, stukLetter);
    const L = p.lengte;
    const B = p.breedte;
    // de onderrand: bij een rechthoek onder op het vel (zoals de inkepingen), bij een veelhoek zoals de vorm ligt
    const V = (y: number) => (p.vorm ? y : B - y);
    for (const d of a.delen.filter((x) => labels.includes(x.label))) {
      const T = (u: number, v: number): Punt =>
        d.draai === 90 ? { x: d.x + B - v, y: d.y + u } : d.draai === 180 ? { x: d.x + L - u, y: d.y + B - v } : d.draai === 270 ? { x: d.x + v, y: d.y + L - u } : { x: d.x + u, y: d.y + v };
      // V994: de sleuf van dit exemplaar is een snijlijn, zoals een gat
      for (const { g, soort } of [...lijst, ...(p.sleuven?.[d.label] ?? []).map((g) => ({ g, soort: "gat" as const }))]) {
        const vm = V(g.y + g.b / 2);
        const um = g.x + g.l / 2;
        uit.push({
          label: d.label,
          soort,
          vanLinks: g.x,
          vanOnder: g.y,
          l: g.l,
          b: g.b,
          // H27.27, VV5, OP5: een vrij gat met een vorm: de echte omtrek 1:1 (de plaatsmaten blijven die van de omvattende rechthoek)
          // V436 (stap H, paginacontrole): een gat met een vorm en zonder omtrek (het venster van een klep): de omtrek uit
          // de vorm (VV2), niet de omvattende rechthoek
          omtrek: "omtrek" in g && g.omtrek?.length ? g.omtrek.map(([u, v]) => T(u, V(v))) : vrijeVorm(g) ? omtrekVan(vrijeVorm(g)!, BOOG_VV2).map(([u, v]) => T(u, V(v))) : [T(g.x, V(g.y)), T(g.x + g.l, V(g.y)), T(g.x + g.l, V(g.y + g.b)), T(g.x, V(g.y + g.b))],
          ...(vrijeVorm(g) ? { vorm: vrijeVorm(g)!.vorm } : {}),
          ...("vorm" in g && g.vorm ? { vrij: true as const } : {}),
          maatLinks: { van: T(0, vm), naar: T(g.x, vm) },
          maatOnder: { van: T(um, V(0)), naar: T(um, V(g.y)) },
          midden: T(um, vm),
        });
      }
    }
  }
  return uit;
}

/**
 * V993 (0.9.7, stap H; H18.4, OP5): de knippen in de omslag van een vel (de Molenwiek: bij elke overgang van HW naar een opening), met de
 * maat van de hoek aan de kant van HW (het langste stuk van de vouwlijn) tot de knip, op een maatlijn in de omslag.
 */
export function knippenOpVel(a: Aftekening): GatOpVel[] {
  return a.delen.flatMap((d) => {
    const u = d.deel.uitslag!;
    const T = (p: Punt) => opVel(p, u, d.x, d.y, d.draai);
    return (u.overgangen ?? []).flatMap((o): GatOpVel[] => {
      const snede = (u.sneden ?? []).find((s) => Math.hypot(s.naar.x - o.van.x, s.naar.y - o.van.y) < 1e-3);
      const plek = knipVanHoek(u, o);
      if (!snede || !plek) return [];
      const { hoek, maat } = plek;
      // halverwege de omslag
      const [dx, dy] = [(snede.van.x - o.naar.x) / 2, (snede.van.y - o.naar.y) / 2];
      const van = T({ x: hoek.x + dx, y: hoek.y + dy });
      const naar = T({ x: o.naar.x + dx, y: o.naar.y + dy });
      return [{ label: d.label, soort: "knip", vanLinks: maat, vanOnder: 0, l: 0, b: 0, omtrek: [T(snede.van), T(snede.naar)], maatLinks: { van, naar }, maatOnder: { van: naar, naar }, midden: naar }];
    });
  });
}

/**
 * LP2, V306: de pijl: twee lijnen met een dichte punt aan elk eind, en in het midden ≋ (drie golfjes als lijnen,
 * zodat het teken niet van een lettertype afhangt), 3 mm hoog. Een staande pijl is dezelfde pijl, 90° gedraaid.
 */
export function pijlSvg(p: Looppijl): string {
  const { x, y } = p.midden;
  const L = PIJL_LENGTE / 2;
  // de halve ruimte voor ≋ langs de pijl: zijn halve breedte (liggend) of zijn halve hoogte (staand)
  const gat = p.liggend ? 2.2 : 2;
  const punt = 1.6;
  const breed = 0.7;
  const k = "#222";
  const pijl = [
    `<line x1="${n3(-L + punt)}" y1="0" x2="${n3(-gat)}" y2="0" stroke="${k}" stroke-width="0.3"/>`,
    `<line x1="${n3(gat)}" y1="0" x2="${n3(L - punt)}" y2="0" stroke="${k}" stroke-width="0.3"/>`,
    `<path d="M${n3(-L)} 0 L${n3(-L + punt)} ${n3(-breed)} L${n3(-L + punt)} ${n3(breed)} Z" fill="${k}"/>`,
    `<path d="M${n3(L)} 0 L${n3(L - punt)} ${n3(-breed)} L${n3(L - punt)} ${n3(breed)} Z" fill="${k}"/>`,
  ];
  // ≋: drie golfjes als lijnen (niet afhankelijk van een lettertype), samen 3 mm hoog; rechtop, ook bij een staande
  // pijl (zoals de schets van STOP 1)
  const w = 1.6;
  const teken = [-1, 0, 1].map((i) => `<path d="M${n3(-w)} ${n3(i)} q${n3(w / 2)} -0.7 ${n3(w)} 0 t${n3(w)} 0" fill="none" stroke="${k}" stroke-width="0.25"/>`);
  return (
    `<g data-looprichting="${p.liggend ? "liggend" : "staand"}" data-deel="${escape(p.label)}">` +
    `<g transform="translate(${n3(x)} ${n3(y)})${p.liggend ? "" : " rotate(90)"}">${pijl.join("")}</g>` +
    `<g transform="translate(${n3(x)} ${n3(y)})">${teken.join("")}</g></g>`
  );
}

function labelSvg(l: Maatlabel): string {
  const cx = l.kader.x + l.kader.b / 2;
  const cy = l.kader.y + l.kader.h / 2;
  const draai = l.staand ? ` transform="rotate(-90 ${n3(cx)} ${n3(cy)})"` : "";
  return tekst(
    cx,
    cy,
    l.tekst,
    `font-size="${l.grootte}"${l.vet ? ' font-weight="bold"' : ""} fill="${l.kleur}" text-anchor="middle" dominant-baseline="central"${draai}`,
  );
}

function leiderSvg(l: Maatlabel): string {
  if (!l.leider) return "";
  const { van, naar } = l.leider;
  if (Math.hypot(naar.x - van.x, naar.y - van.y) < 0.2) return "";
  const kleur = l.soort === "segment" || l.soort === "inzet" ? STIJL.snij.kleur : "#777";
  const stip = l.soort === "segment" || l.soort === "inzet" ? `<circle cx="${n3(van.x)}" cy="${n3(van.y)}" r="0.35" fill="${kleur}"/>` : "";
  return `<line x1="${n3(van.x)}" y1="${n3(van.y)}" x2="${n3(naar.x)}" y2="${n3(naar.y)}" stroke="${kleur}" stroke-width="0.12"/>${stip}`;
}

export function tekenAftekening(a0: Aftekening, t: AftekenTeksten, papierKleur: string, inkepingen: InkepingOpVel[] = [], gaten: GatOpVel[] = []): string {
  // H30, OP5: een uitsparing (de boog van een halve maan) heeft haar twee plaatsmaten en haar maat; geen inzet per stukje
  // boog. Zonder uitsparing: de aftekening zoals zij is (G1).
  const uitsparingen = gaten.filter((g) => g.soort === "uitsparing");
  const inUitsparing = (p: Punt) =>
    uitsparingen.some((g) => {
      const xs = g.omtrek.map((q) => q.x);
      const ys = g.omtrek.map((q) => q.y);
      return p.x >= Math.min(...xs) - 1e-6 && p.x <= Math.max(...xs) + 1e-6 && p.y >= Math.min(...ys) - 1e-6 && p.y <= Math.max(...ys) + 1e-6;
    });
  // G-27 (V937): een boog met haar straal op het vel ook niet: het detail was niet groter dan het vel en had geen maat
  const bogen = t.vrijVel && t.straal ? bogenVan(a0, gaten) : [];
  const opBoog = (z: Punt[]) => z.length > 2 && bogen.some((b) => z.filter((p) => b.punten.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < 1e-6)).length >= z.length - 2);
  const a2 = uitsparingen.length || bogen.length ? { ...a0, inzetten: a0.inzetten.filter((z) => !z.punten.every(inUitsparing) && !opBoog(z.punten)) } : a0;
  const a = t.vrijVel ? linialenVrij(a2) : a2;
  const opmaak = opmaakAftekening(a, t, { gaten, inkepingen });
  const s = opmaak.schaal;
  const VLAK = opmaak.vlak;
  const P = (p: Punt): Punt => ({ x: VLAK.x + p.x * s, y: VLAK.y + p.y * s });
  const pad = (punten: Punt[], sluit = true) =>
    punten.map((p, i) => `${i ? "L" : "M"}${n3(P(p).x)} ${n3(P(p).y)}`).join(" ") + (sluit ? " Z" : "");
  const lijnPad = (l: Lijn) => `M${n3(P(l.van).x)} ${n3(P(l.van).y)} L${n3(P(l.naar).x)} ${n3(P(l.naar).y)}`;
  const g = t.getal;
  const uit: string[] = [];

  uit.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${PAGINA.b}mm" height="${PAGINA.h}mm" viewBox="0 0 ${PAGINA.b} ${PAGINA.h}">`,
    `<title>${escape(t.titel)}</title>`,
    `<rect width="${PAGINA.b}" height="${PAGINA.h}" fill="white"/>`,
    // PH-095-21 (0.9.7, stap C1; V727): een titel die niet tussen de kantlijnen past, staat kleiner (zelden; anders 4)
    tekst(10, 12, t.titel, `font-size="${n3(pasGrootte(t.titel, 4, PAGINA.b - 20))}" font-weight="bold"`),
  );

  // H6: legenda bovenaan (lijnsoorten en papiersoort).
  let lx = 10;
  // O-096-78 (0.9.7, stap C1; V740): de legenda van een vel (`vrijVel`, de kaarten met `herzien`) noemt alleen de lijnen die op dit vel staan
  // (een vouwlijn die helemaal onder "na drogen snijden" ligt, is niet getekend: V730)
  const staatErop = { snij: true, papier: true, vouw: a.delen.some((d) => vouwlijnenVrij(d).length), naDrogen: a.delen.some((d) => d.naDrogenSnijden.length) };
  for (const [naam, soort] of t.legenda.filter(([, x]) => !t.vrijVel || staatErop[x])) {
    const y = 19;
    if (soort === "snij") uit.push(`<line x1="${lx}" y1="${y}" x2="${lx + 8}" y2="${y}" stroke="${STIJL.snij.kleur}" stroke-width="0.5"/>`);
    if (soort === "vouw") uit.push(`<line x1="${lx}" y1="${y}" x2="${lx + 8}" y2="${y}" stroke="${STIJL.vouw.kleur}" stroke-width="0.25" stroke-dasharray="${STIJL.vouw.streep}"/>`);
    if (soort === "naDrogen") uit.push(`<line x1="${lx}" y1="${y}" x2="${lx + 8}" y2="${y}" stroke="${STIJL.naDrogen.kleur}" stroke-width="0.35" stroke-dasharray="${STIJL.naDrogen.streep}"/>`);
    if (soort === "papier") uit.push(`<rect x="${lx}" y="${y - 2}" width="8" height="4" fill="${papierKleur}" fill-opacity="0.35" stroke="#999" stroke-width="0.1"/>`);
    uit.push(tekst(lx + 10, y + 0.8, naam));
    lx += 12 + naam.length * 1.25;
  }
  // LP2 (stap H, de controle van de pagina's): de pijl met ≋ in de legenda, als het vel er een heeft
  if (opmaak.pijlen.length && t.looprichtingNaam) {
    uit.push(pijlSvg({ label: "", midden: { x: lx + PIJL_LENGTE / 2, y: 19 }, liggend: true, kader: { x: lx, y: 19 - PIJL_TEKEN / 2, b: PIJL_LENGTE, h: PIJL_TEKEN }, naast: false }).replace(' data-deel=""', ' data-legenda="looprichting"'));
    uit.push(tekst(lx + PIJL_LENGTE + 2, 19.8, t.looprichtingNaam));
    lx += PIJL_LENGTE + 6 + breedtePt(t.looprichtingNaam, "Libron", LETTER);
  }
  // V904: de tekens van het vel zijn pas bekend als het vel getekend is; hun regels komen dan op deze plaats
  const legendaPlek = uit.length;

  // H6, R7: geen afvalvlak en geen rasterlijnen over het vel; delen in een lichte kleur van het papier.
  for (const d of a.delen) {
    uit.push(`<path d="${pad(d.contour)}" fill="white"/>`);
    uit.push(`<path d="${pad(d.contour)}" fill="${papierKleur}" fill-opacity="0.35"/>`);
  }
  for (const d of a.delen) {
    // V730 (PH-092-12): waar de lijn "na drogen snijden" op een vouwlijn ligt, staat alleen die lijn
    for (const l of t.vrijVel ? vouwlijnenVrij(d) : d.vouwlijnen) uit.push(`<path d="${lijnPad(l)}" fill="none" stroke="${STIJL.vouw.kleur}" stroke-width="0.25" stroke-dasharray="${STIJL.vouw.streep}"/>`);
    for (const l of d.naDrogenSnijden) uit.push(`<path d="${lijnPad(l)}" fill="none" stroke="${STIJL.naDrogen.kleur}" stroke-width="0.35" stroke-dasharray="${STIJL.naDrogen.streep}"/>`);
    // SM17: een gedeelde schuine snee niet per deel (twee lijnen over elkaar), maar één keer, hieronder
    const metSchuin = d.segmenten.some((sg) => sg.schuin && opSchuineSnee(sg.van, sg.naar, schuineSneden(a)));
    if (!metSchuin) uit.push(`<path d="${pad(d.contour)}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="0.5" stroke-linejoin="miter"/>`);
    else {
      for (const sg of d.segmenten) {
        if (sg.schuin && opSchuineSnee(sg.van, sg.naar, schuineSneden(a))) continue;
        uit.push(`<path d="${lijnPad(sg)}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="0.5" stroke-linecap="square"/>`);
      }
    }
    // BK1: inkeping 45° bij de hoeken van een opening
    for (const l of d.sneden ?? []) uit.push(`<path d="${lijnPad(l)}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="0.5"/>`);
  }

  // SM17: een gedeelde schuine snee: één lijn in de kleur van een gedeelde snee, met een stip aan elk eind
  for (const g of schuineSneden(a)) {
    uit.push(`<path d="${lijnPad(g)}" fill="none" stroke="#1d4e89" stroke-width="0.5" data-snee="schuin"/>`);
    for (const p of [g.van, g.naar]) uit.push(`<circle cx="${n3(P(p).x)}" cy="${n3(P(p).y)}" r="0.7" fill="#1d4e89"/>`);
  }

  // H6: velranden dik, met "vanaf linkerrand" en "vanaf bovenrand".
  if (opmaak.afgebroken !== undefined) {
    // V708 (O-096-84): het vel loopt door; de velrand breekt af met de onderbreking van een inzet (R5)
    const [x1, y1] = [VLAK.x + opmaak.afgebroken * s, VLAK.y + a.vel.hoogte * s];
    uit.push(`<path d="M${n3(x1)} ${n3(VLAK.y)} L${n3(VLAK.x)} ${n3(VLAK.y)} L${n3(VLAK.x)} ${n3(y1)} L${n3(x1)} ${n3(y1)}" fill="none" stroke="#111" stroke-width="0.9" data-velrand="afgebroken"/>`);
    for (const y of [VLAK.y, y1]) uit.push(onderbreking({ x: x1 - 3, y }, { x: x1 + 1, y }));
  } else uit.push(`<rect x="${VLAK.x}" y="${VLAK.y}" width="${n3(a.vel.breedte * s)}" height="${n3(a.vel.hoogte * s)}" fill="none" stroke="#111" stroke-width="0.9"/>`);
  // HT6 d (V249, V264): een snijlijn op de velrand is een lijn van 0,5 mm in de kleur van de snijlijn, boven op de velrand
  if (t.ht6) for (const d of a.delen) for (const sg of d.segmenten) if (sg.opRand) uit.push(`<path d="${lijnPad(sg)}" fill="none" stroke="${STIJL.snij.kleur}" stroke-width="0.5" stroke-linecap="butt" data-snijlijn="velrand"/>`);
  uit.push(tekst(VLAK.x, 25, `${t.vanafLinks} →`, 'font-weight="bold"'));
  uit.push(tekst(7, VLAK.y, `${t.vanafBoven} ↓`, `font-weight="bold" transform="rotate(-90 7 ${n3(VLAK.y)})" text-anchor="end"`));

  // maatstrepen van de linialen
  for (const x of a.xLiniaal) {
    const px = P({ x, y: 0 }).x;
    uit.push(`<line x1="${n3(px)}" y1="${VLAK.y - 2}" x2="${n3(px)}" y2="${VLAK.y}" stroke="#111" stroke-width="0.2"/>`);
  }
  for (const y of a.yLiniaal) {
    const py = P({ x: 0, y }).y;
    uit.push(`<line x1="${VLAK.x - 2}" y1="${n3(py)}" x2="${VLAK.x}" y2="${n3(py)}" stroke="#111" stroke-width="0.2"/>`);
  }

  // namen van delen; R5: geen nummers of rondjes op de hoofdtekening. SM19: in de veelhoek; B5: een smalle strook
  // heeft haar naam ernaast, met een lijntje
  // V436 (stap H, paginacontrole): ligt de naam van een plaat in een vrij gat met een vorm, dan verdween hij onder het
  // witte gat: hij staat dan midden tussen de bovenrand van de plaat en het gat (daar ligt geen maat). Alleen bij een vrij
  // gat (met een vorm, ook een rechthoek; G22).
  const opVel = (q: Punt) => ({ x: (q.x - VLAK.x) / s, y: (q.y - VLAK.y) / s });
  const naamPlek = (n: (typeof opmaak.namen)[number]): Punt => {
    // V704: met `vrijVel` ligt de naam al vrij van elk gat
    if (n.leider || n.staand || t.vrijVel) return n.midden;
    const q = opVel(n.midden);
    const k = gaten.find((x) => x.vrij && x.label === n.label && q.x >= Math.min(...x.omtrek.map((p) => p.x)) && q.x <= Math.max(...x.omtrek.map((p) => p.x)) && q.y >= Math.min(...x.omtrek.map((p) => p.y)) && q.y <= Math.max(...x.omtrek.map((p) => p.y)));
    const d = k && a.delen.find((x) => x.label === n.label);
    if (!k || !d) return n.midden;
    const boven = Math.min(...k.omtrek.map((p) => p.y));
    return boven - d.y >= 8 ? P({ x: q.x, y: (d.y + boven) / 2 }) : n.midden;
  };
  for (const n0 of opmaak.namen) {
    const n = { ...n0, midden: naamPlek(n0) };
    if (n.leider) uit.push(`<line x1="${n3(n.leider.van.x)}" y1="${n3(n.leider.van.y)}" x2="${n3(n.leider.naar.x)}" y2="${n3(n.leider.naar.y)}" stroke="#111" stroke-width="0.15"/><circle cx="${n3(n.leider.van.x)}" cy="${n3(n.leider.van.y)}" r="0.4" fill="#111"/>`);
    // V358 (O-093-16): een naam langs een staand deel, 90° gedraaid (leest van onder naar boven, zoals een maat)
    uit.push(tekst(n.midden.x, n.midden.y, n.label, `font-size="${n.letter ? n3(n.letter) : 4}" font-weight="bold" text-anchor="middle" dominant-baseline="central"${n.staand ? ` transform="rotate(-90 ${n3(n.midden.x)} ${n3(n.midden.y)})"` : ""}`));
  }

  // H27.23, LP2 (V306): de pijl van de looprichting met ≋ in het midden
  for (const p of opmaak.pijlen) uit.push(pijlSvg(p));

  // H6: alle maten (linialen en snijlijnen), met verwijslijnen waar nodig.
  for (const l of opmaak.labels) uit.push(leiderSvg(l));
  for (const l of opmaak.labels) {
    // witte achtergrond, zodat een maat over het raster leesbaar blijft
    uit.push(`<rect x="${n3(l.kader.x)}" y="${n3(l.kader.y)}" width="${n3(l.kader.b)}" height="${n3(l.kader.h)}" fill="white" fill-opacity="0.85"/>`);
    uit.push(labelSvg(l));
  }

  // H28, MG9 (MM5): elke inkeping met haar omtrek en haar twee maten: langs de lengte vanaf de middenlijn van de
  // plaat, in de hoogte vanaf de onderrand of de vrije rand. De middenlijn één keer per plaat.
  {
    const lijn = (l: { van: Punt; naar: Punt }, extra: string) =>
      `<line x1="${n3(P(l.van).x)}" y1="${n3(P(l.van).y)}" x2="${n3(P(l.naar).x)}" y2="${n3(P(l.naar).y)}" stroke="${INKEPING_KLEUR}" ${extra}/>`;
    const gehad = new Set<string>();
    for (const k of inkepingen) {
      if (!gehad.has(k.label)) {
        gehad.add(k.label);
        uit.push(lijn(k.middenlijn, 'stroke-width="0.2" stroke-dasharray="2 0.8 0.4 0.8" data-inkeping="middenlijn"'));
      }
      uit.push(`<path d="${pad(k.omtrek)}" fill="white" fill-opacity="0.6" stroke="${INKEPING_KLEUR}" stroke-width="0.3" data-inkeping="omtrek"/>`);
      const maat = (l: { van: Punt; naar: Punt }, waarde: number, soort: "midden" | "rand") => {
        if (waarde < 1e-6) return;
        uit.push(lijn(l, 'stroke-width="0.15"'));
        if (t.vrijVel) return;
        const van = P(l.van);
        const naar = P(l.naar);
        const mx = (van.x + naar.x) / 2;
        const my = (van.y + naar.y) / 2;
        // de tekst naast de maatlijn: boven een liggende lijn, rechts van een staande
        const ligt = Math.abs(naar.x - van.x) >= Math.abs(naar.y - van.y);
        const inhoud = g(waarde);
        const b = tekstKader(0, 0, inhoud, 1.9).b;
        const tx = ligt ? mx : mx + 0.6 + b / 2;
        const ty = ligt ? my - 1.3 : my;
        uit.push(`<rect x="${n3(tx - b / 2)}" y="${n3(ty - 1.1)}" width="${n3(b)}" height="2.2" fill="white" fill-opacity="0.85"/>`);
        uit.push(tekst(tx, ty, inhoud, `font-size="1.9" fill="${INKEPING_KLEUR}" text-anchor="middle" dominant-baseline="central" data-inkeping-maat="${soort}"`));
      };
      maat(k.maatMidden, k.vanMidden, "midden");
      maat(k.maatRand, k.vanRand, "rand");
    }
  }

  // H30, OP5: elk gat met zijn omtrek (een snijlijn door de plaat) en elke opening met haar twee plaatsmaten (vanaf de
  // linkerrand en vanaf de onderrand van de plaat) en haar maat l × b. Een uitsparing ligt al in de contour.
  for (const k of gaten) {
    if (k.soort === "gat") uit.push(`<path d="${pad(k.omtrek)}" fill="white" stroke="${STIJL.snij.kleur}" stroke-width="0.5" data-gat="omtrek"/>`); else if (k.soort === "kruis") uit.push(boorkruisSvg(P(k.midden), s)); // 27.35, BO11: het kruisje van een boorgat
    const label = (x: number, y: number, inhoud: string, soort: string) => {
      if (t.vrijVel) return;
      const b = tekstKader(0, 0, inhoud, 1.9).b;
      uit.push(`<rect x="${n3(x - b / 2)}" y="${n3(y - 1.1)}" width="${n3(b)}" height="2.2" fill="white" fill-opacity="0.85"/>`);
      uit.push(tekst(x, y, inhoud, `font-size="1.9" fill="${INKEPING_KLEUR}" text-anchor="middle" dominant-baseline="central" data-gat-maat="${soort}"`));
    };
    // V442 (PH-094-1): een vrij gat met een vorm: de getallen op 0,5 (H1.1, zoals V204); de lijnen en de omtrek exact
    const toon = getoondeGatMaat({ x: k.vanLinks, y: k.vanOnder, l: k.l, b: k.b, vorm: k.vrij });
    const maat = (l: { van: Punt; naar: Punt }, waarde: number, getoond: number, soort: "links" | "onder") => {
      if (waarde < 1e-6) return;
      const van = P(l.van);
      const naar = P(l.naar);
      uit.push(`<line x1="${n3(van.x)}" y1="${n3(van.y)}" x2="${n3(naar.x)}" y2="${n3(naar.y)}" stroke="${INKEPING_KLEUR}" stroke-width="0.15" data-gat-lijn="${soort}"/>`);
      const ligt = Math.abs(naar.x - van.x) >= Math.abs(naar.y - van.y);
      const inhoud = g(getoond);
      const b = tekstKader(0, 0, inhoud, 1.9).b;
      label(ligt ? (van.x + naar.x) / 2 : (van.x + naar.x) / 2 + 0.6 + b / 2, ligt ? (van.y + naar.y) / 2 - 1.3 : (van.y + naar.y) / 2, inhoud, soort);
    };
    maat(k.maatLinks, k.vanLinks, toon.x, "links");
    maat(k.maatOnder, k.vanOnder, toon.y, "onder");
    if (k.soort === "knip" || k.soort === "kruis") continue;
    const m = P(k.midden);
    // V436: een rond gat met zijn middellijn
    label(m.x, m.y, k.vorm === "cirkel" && Math.abs(k.l - k.b) < 1e-6 ? `Ø ${g(toon.l)}` : `${g(toon.l)} × ${g(toon.b)}`, "maat");
  }

  // V706: de maten van de openingen en de inkepingen op hun vrije plek
  for (const l of opmaak.openingen ?? []) {
    if (l.leider) uit.push(`<line x1="${n3(l.leider.van.x)}" y1="${n3(l.leider.van.y)}" x2="${n3(l.leider.naar.x)}" y2="${n3(l.leider.naar.y)}" stroke="${INKEPING_KLEUR}" stroke-width="0.12"/><circle cx="${n3(l.leider.van.x)}" cy="${n3(l.leider.van.y)}" r="0.35" fill="${INKEPING_KLEUR}"/>`);
    uit.push(`<rect x="${n3(l.kader.x)}" y="${n3(l.kader.y)}" width="${n3(l.kader.b)}" height="${n3(l.kader.h)}" fill="white" fill-opacity="0.85"/>`);
    uit.push(tekst(l.kader.x + l.kader.b / 2, l.kader.y + l.kader.h / 2, l.tekst, `font-size="1.9" fill="${INKEPING_KLEUR}" text-anchor="middle" dominant-baseline="central" data-${l.bron}-maat="${l.soort}"`));
  }

  // H5, H6: controleblok met totaalmaten (nameten vóór het snijden).
  let ky = KOLOM.y;
  uit.push(tekst(KOLOM.x, ky, t.controleblok, 'font-weight="bold" font-size="3"'));
  ky += 5;
  // R8: bij veel delen (kartondelen) een compact blok: geen tweede regel als de naam gelijk is aan het label,
  // en zo nodig in twee kolommen met kleinere letters, zodat alles op de pagina blijft.
  const tweedeRegel = (_label: string) => !t.kompact;
  // V592: de breedte van de kolom met de codes (zonder `langeCodes` zoals altijd, G22)
  const codeBreedte = (basis: number, perTeken: number) => (t.langeCodes ? Math.max(basis, 1 + perTeken * Math.max(0, ...a.controle.map((c) => c.label.length)), ...(t.langeCodes === "meten" ? a.controle.map((c) => breedtePt(c.label, "Libron-Bold", perTeken < 1.5 ? 1.9 : LETTER) + 1.5) : [])) : basis);
  const [kolomKlein, kolomGroot] = [codeBreedte(6, 1.25), codeBreedte(9, 1.65)];
  const nodig = a.controle.reduce((s, c) => s + (tweedeRegel(c.label) ? 7.4 : 3.4), 0);
  const beschikbaar = PAGINA.h - 12 - ky - 4 * a.gedeeldeSneden.length - (a.inzetten.length > 0 ? 40 : 0);
  if (t.kompact && nodig > beschikbaar) {
    const kolommen = 2;
    const perKolom = Math.ceil(a.controle.length / kolommen);
    const regel = Math.min(3.4, Math.max(2.4, beschikbaar / perKolom));
    a.controle.forEach((c, i) => {
      const kx = KOLOM.x + Math.floor(i / perKolom) * (KOLOM.b / kolommen);
      const y = ky + (i % perKolom) * regel;
      uit.push(tekst(kx, y, c.label, 'font-weight="bold" font-size="1.9"'));
      uit.push(tekst(kx + kolomKlein, y, `${g(c.breedte)} × ${g(c.hoogte)}`, 'font-size="1.9"'));
      uit.push(tekst(kx + kolomKlein + 14, y, `x ${g(c.x)} · y ${g(c.y)}`, 'fill="#444" font-size="1.7"'));
    });
    ky += perKolom * regel + 1;
  } else {
    for (const c of a.controle) {
      uit.push(tekst(KOLOM.x, ky, c.label, 'font-weight="bold"'));
      uit.push(tekst(KOLOM.x + kolomGroot, ky, `${g(c.breedte)} × ${g(c.hoogte)}`));
      uit.push(tekst(KOLOM.x + 40, ky, `x ${g(c.x)} · y ${g(c.y)}`, 'fill="#444"'));
      ky += 3.4;
      if (tweedeRegel(c.label)) {
        uit.push(tekst(KOLOM.x + 9, ky, t.deelnaam(c.label), 'fill="#444" font-size="2"'));
        ky += 4;
      }
    }
  }
  // H6, R6, R8: gedeelde sneden
  for (const s of a.gedeeldeSneden) {
    const regel =
      s.as === "schuin"
        ? t.gedeeldeSchuin(g(s.van!.x), g(s.van!.y), g(s.naar!.x), g(s.naar!.y), s.delen.join(", "))
        : t.gedeeldeSnee(s.as, g(s.waarde), s.delen.join(", "));
    for (const [i, r] of (t.vrijVel ? breekRegel(regel, KOLOM.b, LETTER, true) : [regel]).entries()) {
      uit.push(tekst(KOLOM.x + (i ? 2 : 0), ky, r, 'font-weight="bold" fill="#1d4e89"'));
      ky += t.vrijVel && i ? 3.2 : 4;
    }
  }
  // SM20: eerst de rechthoek van het paar uitsnijden, daarna de schuine lijn
  for (const s of a.gedeeldeSneden.filter((x) => x.as === "schuin" && x.delen.length === 2)) {
    const regel = t.snijSchuinNa(t.deelnaam(s.delen[0]!), t.deelnaam(s.delen[1]!));
    for (const r of t.vrijVel ? breekRegel(regel, KOLOM.b, LETTER) : [regel]) {
      uit.push(tekst(KOLOM.x, ky, r, 'fill="#1d4e89"'));
      ky += t.vrijVel ? 3.2 : 4;
    }
  }

  // H6, R5: inzetten, elk type één keer, vanaf een rasterpunt, met "recht" en "a × b schuin".
  if (t.vrijVel && a.inzetten.length > 0) {
    // V728 (O-096-88, PH-095-14): de detailvakken uit de echte omtrek, zo groot als de kolom toelaat
    ky += 3;
    uit.push(tekst(KOLOM.x, ky, t.details, 'font-weight="bold" font-size="3"'));
    ky += 3;
    const vakken = detailvakken(a);
    // (de brede vakken eerst: dan blijft er geen half lege rij)
    vakken.sort((p, q) => Number(matenIn(q) > 7) - Number(matenIn(p) > 7));
    const plaatsen = vakIndeling(vakken.map(matenIn), { x: KOLOM.x, y: ky, b: KOLOM.b, h: PAGINA.h - 11 - ky });
    vakken.forEach((vak, i) => {
      const k = plaatsen[i];
      if (k) uit.push(...tekenDetailvak(vak, a.vel, k, t, papierKleur));
    });
    const over = plaatsen.filter((k) => !k).length;
    if (over) uit.push(tekst(KOLOM.x, PAGINA.h - 7.5, `+ ${over}`, 'fill="#8a4300"'));
  } else if (a.inzetten.length > 0) {
    ky += 3;
    uit.push(tekst(KOLOM.x, ky, t.details, 'font-weight="bold" font-size="3"'));
    ky += 3;
    const kb = 37;
    const kh = 32;
    let kolom = 0;
    let verborgen = 0;
    for (const inzet of a.inzetten) {
      if (ky + kh > PAGINA.h - (t.ht6 ? 11 : 6)) {
        verborgen++;
        continue;
      }
      const bx = KOLOM.x + kolom * (kb + 3);
      uit.push(...tekenInzet(inzet, { x: bx, y: ky, b: kb, h: kh }, t));
      kolom++;
      if (kolom === 2) {
        kolom = 0;
        ky += kh + 3;
      }
    }
    if (verborgen > 0) uit.push(tekst(KOLOM.x, PAGINA.h - (t.ht6 ? 7.5 : 4), `+ ${verborgen}`, 'fill="#8a4300"'));
  }

  // HT6 a: de paginavoet van de handleiding en de schaal van het vel (1:1 is ook een schaal)
  if (t.ht6) {
    const n = Math.round(10 / s) / 10;
    const groot = n < 1;
    uit.push(tekst(10, PAGINA.h - 5, t.ht6.voet, 'font-size="2.8" fill="#555" data-voet="1"'));
    uit.push(tekst(PAGINA.b - 10, PAGINA.h - 5, t.ht6.schaal(g(groot ? Math.round(s * 10) / 10 : n), groot), 'font-size="2.8" font-weight="bold" text-anchor="end" data-schaal="1"'));
  }

  // V904: i (kader van een detail), j (ingekorte lijn) en k (dunne blauwe maatlijn), alleen als het teken op dit vel staat
  if (t.tekens) uit.splice(legendaPlek, 0, ...legendaTekens(uit.slice(legendaPlek).join("\n"), t.tekens, lx));

  uit.push(`</svg>`);
  return uit.filter(Boolean).join("\n") + "\n";
}

/** V904: het bruine kader van een detail, het witte gat van een onderbreking en de twee dunne blauwe lijnen, zoals getekend. */
const DETAIL_KADER = 'stroke="#8a4300" stroke-width="0.25"';
const BREUK_GAT = 'stroke="white" stroke-width="0.8"';
const MAAT_LIJN = [`stroke="${INKEPING_KLEUR}" stroke-width="0.12"`, `stroke="${INKEPING_KLEUR}" stroke-width="0.15"`];

/**
 * V904 (W17; vraag 9): de regels i, j en k in de legenda boven het vel, na de lijnsoorten. Welke tekens op het vel staan,
 * komt uit de tekening zelf. Past een regel niet meer naast de andere, dan gaat hij naar een tweede regel, rechts van
 * "vanaf linkerrand".
 */
function legendaTekens(tekening: string, namen: VelTekens, x0: number): string[] {
  const uit: string[] = [];
  const staat = { detail: tekening.includes(DETAIL_KADER), ingekort: tekening.includes(BREUK_GAT), maatlijn: MAAT_LIJN.some((l) => tekening.includes(l)) };
  let [x, y] = [x0, 19];
  for (const soort of ["detail", "ingekort", "maatlijn"] as const) {
    if (!staat[soort]) continue;
    const b = 10 + breedtePt(namen[soort], "Libron", LETTER);
    if (y === 19 && x + b > PAGINA.b - 10) [x, y] = [60, 24];
    const teken =
      soort === "detail"
        ? `<rect x="${n3(x)}" y="${y - 2}" width="8" height="4" fill="white" ${DETAIL_KADER}/>`
        : soort === "ingekort"
          ? `<line x1="${n3(x)}" y1="${y}" x2="${n3(x + 8)}" y2="${y}" stroke="${STIJL.snij.kleur}" stroke-width="0.5"/>${onderbreking({ x, y }, { x: x + 8, y })}`
          : `<line x1="${n3(x)}" y1="${y}" x2="${n3(x + 8)}" y2="${y}" ${MAAT_LIJN[1]}/>`;
    uit.push(`<g data-legenda="${soort}">${teken}${tekst(x + 10, y + 0.8, namen[soort])}</g>`);
    x += b + 4;
  }
  return uit;
}

/** V731 (O-096-36): een regel die in de kolom past: afgebroken op een spatie, met de breedte van de letter van de PDF. */
export function breekRegel(regel: string, breedte: number, letter: number, vet = false): string[] {
  const uit: string[] = [];
  let nu = "";
  for (const woord of regel.split(" ")) {
    const met = nu ? `${nu} ${woord}` : woord;
    // de tweede regel springt 2 mm in
    if (nu && breedtePt(met, vet ? "Libron-Bold" : "Libron", letter) > breedte - (uit.length ? 2 : 0)) {
      uit.push(nu);
      nu = woord;
    } else nu = met;
  }
  return nu ? [...uit, nu] : uit;
}

/** V728: een detailvak: het papier rond de vorm in zijn kleur, de vorm als snijlijn, de rest van de omtrek dun. */
function tekenDetailvak(vak: Detailvak, vel: Aftekening["vel"], k: Kader, t: AftekenTeksten, papierKleur: string): string[] {
  const g = t.getal;
  const knip = t.knipNaPlakken && knipNaPlakken(vak.deel.deel.uitslag) ? t.knipNaPlakken : "";
  const d = opmaakDetailvak(vak, vel, k, t, knip ? 2 : 1);
  const lijn = ([p, q]: [Punt, Punt], stijl: string) => `<line x1="${n3(p.x)}" y1="${n3(p.y)}" x2="${n3(q.x)}" y2="${n3(q.y)}" ${stijl}/>`;
  const vlak = d.papier.map((p, i) => `${i ? "L" : "M"}${n3(p.x)} ${n3(p.y)}`).join(" ") + " Z";
  const vouw = `stroke="${STIJL.vouw.kleur}" stroke-width="0.2" stroke-dasharray="${STIJL.vouw.streep}"`;
  const { venster: w, punt } = d;
  const uit = [
    `<g data-detail="${n3(vak.punt.x)},${n3(vak.punt.y)}">`,
    `<rect x="${n3(k.x)}" y="${n3(k.y)}" width="${n3(k.b)}" height="${n3(k.h)}" fill="white" ${DETAIL_KADER}/>`,
    d.papier.length ? `<path d="${vlak}" fill="${papierKleur}" fill-opacity="0.35" data-detail-papier="1"/>` : "",
    // R5: het rasterpunt, absoluut vanaf de velranden, met de twee rasterlijnen erdoor
    lijn([{ x: w.x, y: punt.y }, { x: w.x + w.b, y: punt.y }], 'stroke="#c9d3e0" stroke-width="0.12"'),
    lijn([{ x: punt.x, y: w.y }, { x: punt.x, y: w.y + w.h }], 'stroke="#c9d3e0" stroke-width="0.12"'),
    ...d.velrand.map((s) => lijn(s, 'stroke="#111" stroke-width="0.35"')),
    ...d.vouwlijnen.map((s) => lijn(s, vouw)),
    ...d.omtrek.map((s) => lijn(s, `stroke="${STIJL.snij.kleur}" stroke-width="0.2"`)),
    tekst(k.x + 1.5, k.y + 3, t.inzetPunt(g(vak.punt.x), g(vak.punt.y)), 'font-size="2.2" font-weight="bold" fill="#111"'),
  ];
  for (const s of d.stukken) {
    uit.push(lijn(s.lijn, s.hulp ? vouw : `stroke="${STIJL.snij.kleur}" stroke-width="0.5" stroke-linecap="round" data-detail-stuk="1"`));
    if (s.ingekort) uit.push(onderbreking(s.lijn[0], s.lijn[1]));
  }
  uit.push(`<circle cx="${n3(punt.x)}" cy="${n3(punt.y)}" r="0.6" fill="#111"/>`);
  const labels = d.labels.map((l): Maatlabel => ({ ...l, soort: "inzet", staand: false, vet: false, grootte: DETAIL_LETTER, kleur: "#222" }));
  for (const l of labels) uit.push(leiderSvg(l));
  for (const l of labels) uit.push(labelSvg(l));
  // R5: één regel per inzet; V732: en wanneer je knipt
  if (knip) uit.push(tekst(k.x + 1.5, k.y + k.h - 4.2, knip, 'font-size="1.9" fill="#8a4300" data-knip="1"'));
  uit.push(tekst(k.x + 1.5, k.y + k.h - 1.5, t.inzetAantal(vak.aantal, vak.gespiegeld), 'font-size="1.9" fill="#8a4300"'), "</g>");
  return uit;
}

// R5: in een inzet worden lange stukken ingekort getekend (met een onderbreking), zodat de kleine vorm
// groot genoeg blijft; de echte maat staat erbij.
const INKORTEN_VANAF = 5;
const INGEKORT = 4;
const KOP = 4; // ruimte boven in de inzet voor het rasterpunt

/** Een stuk van een inzet in paginacoördinaten. */
interface InzetStuk {
  lijn: [Punt, Punt];
  /** Hulplijn van het rasterpunt naar het begin van de vorm (geen snijlijn). */
  hulp: boolean;
  ingekort: boolean;
}

/** Labels en lijnen van een inzet (paginacoördinaten); los te testen. */
export function opmaakInzet(
  det: Pick<Inzet, "punt" | "punten" | "segmenten">,
  kader: Kader,
  t: Pick<AftekenTeksten, "getal" | "recht" | "schuin">,
) {
  const g = t.getal;
  const zelfde = (p: Punt, q: Punt) => Math.abs(p.x - q.x) < 1e-9 && Math.abs(p.y - q.y) < 1e-9;
  const metHulp = !zelfde(det.punt, det.punten[0]!);
  const echt = metHulp ? [det.punt, ...det.punten] : det.punten;
  // weergave: richting blijft, lange stukken korter
  const weer: Punt[] = [{ x: 0, y: 0 }];
  for (let i = 1; i < echt.length; i++) {
    const a = echt[i - 1]!;
    const b = echt[i]!;
    const lengte = Math.hypot(b.x - a.x, b.y - a.y);
    const f = lengte > INKORTEN_VANAF ? INGEKORT / lengte : 1;
    const vorige = weer[i - 1]!;
    weer.push({ x: vorige.x + (b.x - a.x) * f, y: vorige.y + (b.y - a.y) * f });
  }
  const xs = weer.map((p) => p.x);
  const ys = weer.map((p) => p.y);
  const bb = { x: Math.min(...xs), y: Math.min(...ys), b: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
  // R5: 7–8× vergroot; kleiner als de vorm anders niet in de inzet past (met ruimte voor de labels)
  const v = Math.min(INZET_VERGROTING, (kader.b - 16) / Math.max(bb.b, 0.1), (kader.h - KOP - 16) / Math.max(bb.h, 0.1));
  const Q = (p: Punt): Punt => ({
    x: kader.x + kader.b / 2 + (p.x - bb.x - bb.b / 2) * v,
    y: kader.y + KOP + (kader.h - KOP - 4) / 2 + (p.y - bb.y - bb.h / 2) * v,
  });
  const pagina = weer.map(Q);
  const stukken: InzetStuk[] = pagina.slice(1).map((p, i) => {
    const a = echt[i]!;
    const b = echt[i + 1]!;
    return { lijn: [pagina[i]!, p], hulp: metHulp && i === 0, ingekort: Math.hypot(b.x - a.x, b.y - a.y) > INKORTEN_VANAF };
  });
  const pl = nieuwePlaatser({ x: kader.x + 0.5, y: kader.y + KOP, b: kader.b - 1, h: kader.h - KOP - 4 }, stukken.map((s) => s.lijn), 0.3);
  const labels: Maatlabel[] = stukken.map((s, i) => {
    const a = echt[i]!;
    const b = echt[i + 1]!;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lengte = Math.hypot(dx, dy);
    const schuin = Math.abs(dx) > 1e-9 && Math.abs(dy) > 1e-9;
    const tekstInzet = s.hulp
      ? g(lengte)
      : schuin
        ? `${g(Math.abs(dx))} × ${g(Math.abs(dy))} ${t.schuin}`
        : `${t.recht} ${g(lengte)}`;
    const normaal = { x: dy / lengte, y: -dx / lengte };
    const l = plaatsBijLijn(pl, s.lijn[0], s.lijn[1], tekstInzet, 1.9, false, normaal);
    return { ...l, soort: "inzet" as const, staand: false, vet: false, grootte: 1.9, kleur: "#222", lijn: s.lijn };
  });
  return { labels, stukken, punt: pagina[0]!, v };
}

function tekenInzet(inzet: Inzet, k: Kader, t: AftekenTeksten): string[] {
  const g = t.getal;
  const { labels, stukken, punt } = opmaakInzet(inzet, k, t);
  const uit = [
    `<rect x="${n3(k.x)}" y="${n3(k.y)}" width="${k.b}" height="${k.h}" fill="white" ${DETAIL_KADER}/>`,
    // R5: het rasterpunt, absoluut vanaf de velranden, met de twee rasterlijnen erdoor
    `<line x1="${n3(k.x + 1)}" y1="${n3(punt.y)}" x2="${n3(k.x + k.b - 1)}" y2="${n3(punt.y)}" stroke="#c9d3e0" stroke-width="0.12"/>`,
    `<line x1="${n3(punt.x)}" y1="${n3(k.y + KOP)}" x2="${n3(punt.x)}" y2="${n3(k.y + k.h - 4)}" stroke="#c9d3e0" stroke-width="0.12"/>`,
    tekst(k.x + 1.5, k.y + 3, t.inzetPunt(g(inzet.punt.x), g(inzet.punt.y)), 'font-size="2.2" font-weight="bold" fill="#111"'),
  ];
  for (const s of stukken) {
    const [a, b] = s.lijn;
    const stijl = s.hulp
      ? `stroke="${STIJL.vouw.kleur}" stroke-width="0.2" stroke-dasharray="${STIJL.vouw.streep}"`
      : `stroke="${STIJL.snij.kleur}" stroke-width="0.5"`;
    uit.push(`<line x1="${n3(a.x)}" y1="${n3(a.y)}" x2="${n3(b.x)}" y2="${n3(b.y)}" ${stijl} stroke-linecap="round"/>`);
    if (s.ingekort && !s.hulp) uit.push(onderbreking(a, b));
  }
  uit.push(`<circle cx="${n3(punt.x)}" cy="${n3(punt.y)}" r="0.6" fill="#111"/>`);
  for (const l of labels) uit.push(leiderSvg(l));
  for (const l of labels) uit.push(labelSvg(l));
  // R5: één regel per inzet
  uit.push(tekst(k.x + 1.5, k.y + k.h - 1.5, t.inzetAantal(inzet.aantal, inzet.gespiegeld), 'font-size="1.9" fill="#8a4300"'));
  return uit;
}

/** Onderbreking midden op een ingekort getekend stuk: twee schuine streepjes. */
function onderbreking(a: Punt, b: Punt): string {
  const l = Math.hypot(b.x - a.x, b.y - a.y);
  const ux = (b.x - a.x) / l;
  const uy = (b.y - a.y) / l;
  const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  // streepje schuin over de lijn: richting (normaal + raaklijn)
  const sx = -uy + ux * 0.6;
  const sy = ux + uy * 0.6;
  const streep = (d: number) => {
    const c = { x: m.x + ux * d, y: m.y + uy * d };
    return `<line x1="${n3(c.x - sx)}" y1="${n3(c.y - sy)}" x2="${n3(c.x + sx)}" y2="${n3(c.y + sy)}" stroke="#111" stroke-width="0.2"/>`;
  };
  const gat = `<line x1="${n3(m.x - ux * 0.5)}" y1="${n3(m.y - uy * 0.5)}" x2="${n3(m.x + ux * 0.5)}" y2="${n3(m.y + uy * 0.5)}" ${BREUK_GAT}/>`;
  return gat + streep(-0.5) + streep(0.5);
}
