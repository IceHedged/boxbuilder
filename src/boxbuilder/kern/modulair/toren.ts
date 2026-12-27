// H27, 27.31 TO1, TO2 en RP6 (V516, V521–V523; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de regels van de
// basis toren: wat in een bak van de toren mag (TO2), de vrije hoogte boven een bak, de remedie van een kader in een
// torenbak (TO1) en het wisselen van en naar een basis met meer rompen (RP6).
//
// Zo bouwt de kern een bak met inhoud (stap C deel 3; RP1, RP3, RP5): dezelfde weg als de ladetoren en de zwenkniveaus.
// De bak is een romp: een gewone modulaire doos met één ruimte (`rompOntwerp`), die de bestaande motor uitrekent in haar
// eigen assen. Dit bestand zet de uitkomst op de plaats van de bak in de toren (`plaatsRomp`, met de spiegeling van M9
// bij de scharnierhoek voor), voegt haar bij de Bakkentoren (`torenMetBakken`: de bak in helft B draait met de helft
// mee; de fasen van RP3) en maakt de onderdelen (`torenBouwplan`). Zuivere functies, geen DOM.
import type { Bouwplan, OnderdeelDef } from "../bouwplan";
import { standaardInstellingen, type Ontwerp, type Parameter } from "../ontwerp";
import type { Blok3D, Ladebeweging, Mat, Scharnier } from "../ruimte";
import { BAKKENTOREN_INVOER, BAKKENTOREN_NIEUW, helftVan, torenBakPlaats, torenMaten, type Helft } from "../templates/bakkentoren";
import { voegSamen } from "../templates/gemeen";
import type { Hulpmiddel, TemplateMelding, TemplateResultaat } from "../templates/type";
import { BASIS, type Basis } from "./basis";
import { alleRuimtes, LADETOREN_INVOER, STANDAARD_MODULAIR, type Kant, type Modulair, type Niveau, type Ruimte } from "./boom";
import { doosMaten, schuifKant } from "./cellen";
import { plaatsRomp, voegBand, type GeplaatsteRomp, type LadetorenRomp } from "./ladetoren";
import { LUCHT, type RompBak, type RompDeel } from "./module/gedeeld";
import { BAK_BEWEGING } from "./module/lade";
import { alleRompen, dichteWandenVan, laagVan, meerRompen, metTorenInvoer, padInRomp, rompenMetInhoud, rompSoorten, type RompSoort } from "./rompen";

/** TO2: een weigering van de toren: de code (i18n `weiger.<code>.reden` en `.remedie`), het pad van de cel en de waarden. */
export interface Torenfout {
  code: "torenKlepDak" | "torenKlepLaag" | "torenLadeWand" | "torenLadeLaag" | "torenLadeGreep" | "torenVrijeHoogte" | "torenWand" | "torenDeurGreep" | "torenDeurBoven" | "torenKnop";
  pad: string;
  /** TO2 (c): de remedie hangt af van dak of deksel; ontbreekt: `weiger.<code>.remedie`. */
  remedie?: string;
  waarden: Record<string, number | string>;
}

/**
 * TO2 (c), BA7: de vrije hoogte boven bak k: de afstand van zijn bovenrand tot de onderkant van de eerstvolgende hogere
 * bak in dezelfde helft; is die er niet: tot de onderkant van het dak, of (bij een deksel: het deksel is af) onbeperkt.
 * Bij de standaardverdeling is dat hb + 2v′ (BT-a: 30 + 2 = 32).
 */
export function vrijeHoogte(o: Ontwerp, k: number): number {
  const ot = metTorenInvoer(o);
  const t = ot.instellingen.t ?? standaardInstellingen.t;
  const { n, dak, vo, hb, vTussen, H } = torenMaten(ot);
  // BA7 (H17.3): de onderkant van bak i
  const y0 = (i: number) => (dak ? t + vo : 0) + (i - 1) * (hb + vTussen);
  const boven = y0(k) + hb;
  for (let j = k + 1; j <= n; j++) if (helftVan(ot, j) === helftVan(ot, k)) return y0(j) - boven;
  return dak ? H - t - boven : Infinity;
}

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/**
 * TO2 (c), V573 (voorlopig): de open wand van een bak aan de kant waar de ANDERE helft staat als de toren open is, in
 * de assen van de bak (met de scharnierhoek voor spiegelen de kanten mee, TO1): een bak van helft A links, een bak van
 * helft B achter. Gemeten met KB5 op BT-e met 2, 3 en 4 lagen, met een dak en een deksel, met de scharnierhoek achter en
 * voor: alleen in die wand raakt een deurtje met het scharnier boven de bak erboven.
 */
export const TOREN_ANDERE_HELFT: Record<Helft, Kant> = { A: "links", B: "achter" };

/**
 * TO2 (a)–(c): wat in de bakken van een toren niet mag, per cel van een bak.
 * (a) een klep of dekseltje: alleen op de bovenste bak en alleen met een deksel; (b) een lade: alleen in bak 1 in helft A,
 * aan de open kant (voor), zonder knop en zonder frontplaat; (c) een losse bak, een plateau of een inzet moet uit de bak
 * kunnen: zijn hoogte + 12 lucht (MR8) binnen de vrije hoogte. Een andere basis: geen.
 * V564 (stap C deel 3, voorlopig): (a) en (b) gelden op elke diepte: ook een klep, een dekseltje of een lade op een cel
 * in een losse bak of in de eigen ruimte van een cel (in een lagere bak is boven de losse bak hb + 2v′ vrij, minder dan
 * de diepte van een klep; de lade schuift over de rand tegen de wand van de toren); de regel van de greep (b) alleen
 * voor een lade in een wand van de bak zelf. (c): de hoogte van het deel is het karton van de losse bak (Hi + de
 * bodem), de hoogte van de inzet, of de platen van het plateau (het aantal lagen × t); alleen het deel in de bak zelf
 * (wat in een losse bak staat, gaat met die bak mee). Een deurtje of een vrij gat in een wand van de bak die tegen de
 * toren staat (`dichteWandenVan`): `torenWand`. V566 (voorlopig): ook een schuifdeksel dat door zo'n wand schuift; een
 * knop op een deurtje in een open wand van de bak: `torenDeurGreep`.
 * V573 (voorlopig; herstel na het nakijken van stap C, nagerekend met KB5): `torenDeurBoven`: een deurtje met het
 * scharnier boven in de open wand van de bak aan de kant van de andere helft (`TOREN_ANDERE_HELFT`), als de bak direct
 * erboven in de andere helft zit: het draait omhoog tegen die bak (2 diep, bij 94 % van 110°). `torenKnop`: een knop op
 * een schuifdeksel bovenaan in een bak: de knop steekt in de bak, het dak of het deksel erboven (2 diep, dicht).
 */
export function torenFouten(o: Ontwerp): Torenfout[] {
  if (BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen !== "lagen") return [];
  const ot = metTorenInvoer(o);
  const t = ot.instellingen.t ?? standaardInstellingen.t;
  const { n, dak } = torenMaten(ot);
  const uit: Torenfout[] = [];
  for (const r of alleRompen(ot)) {
    const k = laagVan(r.romp)!;
    const m = r.ontwerp.modulair!;
    const heeft = (ruimte: Ruimte) => Object.values(ruimte.inhoud).some((niveaus) => niveaus.some((x: Niveau) => x.module || x.dek || x.deur || x.ruimte || x.gaten?.length));
    if (!heeft(m.ruimte)) continue;
    const helft = helftVan(ot, k);
    const vrij = vrijeHoogte(ot, k);
    const dicht = dichteWandenVan(ot, r.romp);
    const doos = doosMaten(r.ontwerp);
    const cellen = new Map(doos.vakken.flatMap((v) => v.niveaus.map((c) => [c.pad, c] as const)));
    const waarden = { bak: k };
    for (const x of alleRuimtes(m)) {
      // de cellen aan de wanden van de bak zelf: die van zijn ruimte en van de eigen ruimte van een cel (MR27)
      const aanWand = x.pad === "" || !!x.cel;
      for (const [sleutel, niveaus] of Object.entries(x.ruimte.inhoud)) {
        niveaus.forEach((niveau, i) => {
          const binnen = `${x.pad ? `${x.pad}/` : ""}${sleutel}.${i}`;
          const pad = padInRomp(ot, r.romp, binnen);
          // TO2 (a): een klep of een dekseltje
          if (niveau.dek && (niveau.dek.soort === "klep" || niveau.dek.soort === "los")) {
            if (dak) uit.push({ code: "torenKlepDak", pad, waarden });
            else if (k !== n) uit.push({ code: "torenKlepLaag", pad, waarden });
          }
          // V564: een deurtje of een vrij gat in een wand van de bak die tegen de toren staat (niet in een schot)
          if (aanWand) {
            // V566: ook de schuifkant van een schuifdeksel (SF1: het schuift door een buitenwand van de bak; alleen op een
            // cel van de bak zelf): door een wand tegen de toren kan het er niet uit
            const schuif = x.pad === "" && niveau.dek?.soort === "schuif" ? [schuifKant(niveau.dek, doos.netto)] : [];
            const kant = [...(niveau.deur && !niveau.deur.schot ? [niveau.deur.kant] : []), ...(niveau.gaten ?? []).filter((g) => !g.schot).map((g) => g.kant), ...schuif].find((z) => dicht.includes(z));
            if (kant) uit.push({ code: "torenWand", pad, waarden: { ...waarden, kant } });
            // V566: een knop op een deurtje in een open wand van de bak: de wand van de andere helft staat er dicht 1,1
            // voor (zoals bij de lade, TO2 b): de knop zit erin. Het lipje (0,6) past.
            else if (niveau.deur && !niveau.deur.schot && niveau.deur.greep === "knop") uit.push({ code: "torenDeurGreep", pad, waarden });
            // TO2 (c), V573 (voorlopig): een deurtje met het scharnier boven draait 110° omhoog en komt boven de rand
            // van zijn bak; in de open wand aan de kant van de andere helft staat daar de bak erboven, als die in de andere
            // helft zit (KB5: 2 diep, bij 94 %). De regel kijkt niet naar de maten (zoals `zwenkDeurBoven`, V568)
            if (niveau.deur && !niveau.deur.schot && niveau.deur.scharnier === "boven" && niveau.deur.kant === TOREN_ANDERE_HELFT[helft] && k < n && helftVan(ot, k + 1) !== helft)
              uit.push({ code: "torenDeurBoven", pad, waarden: { ...waarden, kant: niveau.deur.kant } });
            // TO2 (c), V573 (voorlopig): een knop op een schuifdeksel bovenaan in de bak steekt boven de rand: in de bodem
            // van de bak erboven, in het dak of in het deksel (KB5: 2 diep in de dichte stand); een lipje of een
            // duimuitsparing ligt in het vlak (zoals `zwenkKnop`, V568)
            if (x.pad === "" && i === niveaus.length - 1 && niveau.dek?.soort === "schuif" && niveau.dek.greep === "knop") uit.push({ code: "torenKnop", pad, waarden });
          }
          const md = niveau.module;
          if (!md) return;
          if (md.soort === "lade") {
            // TO2 (b): alleen bak 1 in helft A, door de lange wand die niet tegen de toren zit (voor), met een lusje of een halve maan
            if (k !== 1 || helft !== "A") uit.push({ code: "torenLadeLaag", pad, waarden });
            else if (md.kant !== "voor") uit.push({ code: "torenLadeWand", pad, waarden });
            else if (aanWand && (md.greep === "knop" || md.frontplaat)) uit.push({ code: "torenLadeGreep", pad, waarden });
            return;
          }
          // TO2 (c): uitnemen: de hoogte van het deel (karton) + 12 lucht; alleen wat in de bak zelf staat
          if (x.pad !== "") return;
          const c = cellen.get(binnen);
          const hoogte = md.soort === "bak" ? (c?.bak ? c.bak.maten.Hi + (c.bak.bron.dikte ?? t) : undefined) : md.soort === "inzet" ? c?.inzet?.maten.hoogte : md.soort === "plateau" ? md.lagen * t : t;
          if (hoogte === undefined || hoogte <= 0) return;
          const nodig = r6(hoogte + LUCHT);
          if (nodig > vrij + 1e-9) uit.push({ code: "torenVrijeHoogte", pad, remedie: `weiger.torenVrijeHoogte.remedie.${dak ? "dak" : "deksel"}`, waarden: { ...waarden, nodig, vrij: r6(vrij) } });
        });
      }
    }
  }
  return uit;
}

/** RP5: de letter achter de codes van de kartondelen van een torenbak met een eigen inhoud, met het nummer van de bak (A → AT1). */
export const TOREN_LETTER = "T";
/** BT1 (H17.1): de id van het scharnier van helft B in de Bakkentoren. */
export const HELFT_B = "helftB";

/**
 * RP5, TO2 (stap C deel 3): bouwt de basis toren deze bak zelf, als een romp met een eigen inhoud? Ja als er iets in
 * staat: een module, een dek, een deurtje, een eigen ruimte, een vrij gat, meer dan één niveau of een losse tussenwand.
 * Een lege bak en een bak met alleen vakken bouwt de Bakkentoren (K6: de schotten van zijn segment), zoals altijd (TO3).
 */
export function torenBakMetInhoud(ruimte: Ruimte): boolean {
  return Object.values(ruimte.inhoud).some((niveaus) => niveaus.length > 1 || niveaus.some((x) => x.module || x.dek || x.deur || x.ruimte || x.gaten?.length)) || !!ruimte.losseWanden?.length;
}

/** RP5: de nummers van de bakken die de basis toren zelf bouwt (`torenBakMetInhoud`). `o` heeft de invoer van de toren. */
export function gebouwdeBakken(o: Ontwerp): Set<number> {
  return new Set(alleRompen(o).filter((r) => torenBakMetInhoud(r.ontwerp.modulair!.ruimte)).map((r) => laagVan(r.romp)!));
}

/** RP1, TO1: een bak met inhoud in het plan van de toren. */
export interface TorenBakPlan extends LadetorenRomp {
  /** Het nummer van de bak (1 = onder) en zijn helft (BT1). */
  laag: number;
  helft: Helft;
  /** Het voorvoegsel van zijn ids (`laag1~`; RP1: de paden van de eerste bak hebben er geen). */
  idVoor: string;
  /** RP5: de letter en het nummer achter de codes van zijn kartondelen (T1: de eerste bak van zijn soort). */
  letter: string;
}

/** TO1, TO2, RP3, RP5: de berekende gegevens van een toren met inhoud in het plan (`TemplateResultaat.modulair.toren`). */
export interface TorenPlan {
  /** De bakken met inhoud, van onder naar boven. */
  bakken: TorenBakPlan[];
  /** RP5 (V520): de soorten: gelijke bakken samen (× n). */
  soorten: RompSoort[];
  /** RP3 (a): de fasen: het deksel (alleen met een deksel), helft B, en wat in de bakken zit (een lade in een losse bak één later). */
  fasen: { deksel?: number; helft: number; modules: number };
}

/** RP3 (a), V565: de fasen van een toren met inhoud: met een deksel 1, 2 en 3; met een dak helft B 1 en de modules 2. */
export function torenFasen(o: Ontwerp): TorenPlan["fasen"] {
  return torenMaten(metTorenInvoer(o)).dak ? { helft: 1, modules: 2 } : { deksel: 1, helft: 2, modules: 3 };
}

/**
 * TO2 (a), RP3 (a), O-097-45 (V892; antwoord 13a ii van STOP 2): een toren met een los deksel en zonder bakken met inhoud
 * (D5) opent in dezelfde fasen als een toren met inhoud (V577): het deksel gaat eerst af, dan draait helft B. Met een dak
 * verandert er niets. Alleen de beweging; geen maat.
 */
export function torenDekselEerst(o: Ontwerp, kaal: TemplateResultaat): TemplateResultaat {
  const { deksel, helft } = torenFasen(o);
  if (deksel === undefined || !kaal.lades?.length) return kaal;
  return { ...kaal, scharnieren: (kaal.scharnieren ?? []).map((s) => ({ ...s, fase: helft })), lades: kaal.lades.map((l) => ({ ...l, fase: deksel })) };
}

/**
 * TO1, BT1, RP1, RP3 (stap C deel 3): één bak met inhoud op zijn plaats in de toren. `r` is de bak als een modulaire doos
 * met één ruimte, in haar eigen assen (het midden van de bodem op x = z = 0, de onderkant op y = 0, voor = +z). De bak
 * schuift naar zijn hoek (`torenBakPlaats`); met de scharnierhoek voor spiegelt hij met de toren mee (M9, TO1: de kanten
 * van de modules spiegelen mee). Een bak in helft B draait met de helft mee (zijn blokken komen in het scharnier van de
 * helft, KB1; de scharnieren van zijn modules hebben de helft als ouder, zijn lades `inScharnier`); een bak in helft A
 * staat vast. RP5: `soorten` beslist de codes: de bakken van één soort delen de letter van de eerste (T1).
 */
export function plaatsTorenBak(o: Ontwerp, romp: string, r: TemplateResultaat, soorten: RompSoort[]): GeplaatsteRomp & { info: TorenBakPlan } {
  const ot = metTorenInvoer(o);
  const laag = laagVan(romp)!;
  const helft = helftVan(ot, laag);
  const [x, y, z] = torenBakPlaats(ot, laag);
  const s = torenMaten(ot).achter ? 1 : -1;
  const matrix: Mat = [1, 0, 0, r6(x), 0, 1, 0, r6(y), 0, 0, s, r6(s * z)];
  const soort = soorten.findIndex((k) => k.rompen.includes(romp));
  const letter = `${TOREN_LETTER}${laagVan(soorten[soort]?.rompen[0] ?? romp) ?? laag}`;
  const info: TorenBakPlan = { romp, voor: padInRomp(ot, romp, ""), scharnier: HELFT_B, matrix, soort, laag, helft, idVoor: `${romp}~`, letter };
  const g = plaatsRomp(r, info, { punt: [0, 0, 0], as: [0, 1, 0], hoek: 0, volgorde: 1 }, letter, { idVoor: info.idVoor, fase: torenFasen(ot).modules, vast: helft === "A" });
  return { ...g, info };
}

/**
 * TO2 (c), MU9 (stap D, V581): hangt er een bak van dezelfde helft boven bak `laag` (de vrije hoogte is eindig), dan
 * tilt "Uit elkaar" een losse bak niet in die bak: het plafond is de bovenrand van de romp + de vrije hoogte.
 */
function metPlafond(o: Ontwerp, laag: number, b: RompBak): RompBak {
  const vrij = vrijeHoogte(o, laag);
  return Number.isFinite(vrij) ? { ...b, plafond: r6(b.rand + vrij) } : b;
}

/**
 * TO1, RP3, RP5 (stap C deel 3): de Bakkentoren (`kaal`: zonder de bakken met inhoud, `berekenBakkentoren`) met de
 * geplaatste bakken erbij. De beweging krijgt fasen (RP3 a: het deksel, helft B, de modules) en loopt daarmee door KB5
 * (RP4); een bak in helft B draait met de helft mee. De stuklijst: de bakken van de Bakkentoren (× het aantal lege),
 * daarna de bakken met inhoud (gelijke bakken één set, dezelfde codes; RP5).
 */
export function torenMetBakken(o: Ontwerp, kaal: TemplateResultaat, geplaatst: (GeplaatsteRomp & { info: TorenBakPlan })[], voegHulpmiddel: (lijst: Hulpmiddel[], h: Hulpmiddel) => void): TemplateResultaat {
  const fasen = torenFasen(o);
  const inB = geplaatst.filter((g) => g.info.helft === "B").flatMap((g) => g.scharnier.blokken);
  const scharnieren: Scharnier[] = [...(kaal.scharnieren ?? []).map((s): Scharnier => ({ ...s, blokken: s.id === HELFT_B ? [...s.blokken, ...inB] : s.blokken, fase: fasen.helft })), ...geplaatst.flatMap((g) => g.scharnieren)];
  // M10: het deksel van de toren gaat eerst recht omhoog (fase 1)
  const lades: Ladebeweging[] = [...(kaal.lades ?? []).map((l): Ladebeweging => ({ ...l, fase: fasen.deksel ?? 1 })), ...geplaatst.flatMap((g) => g.lades)];
  const hulpmiddelen: Hulpmiddel[] = [];
  for (const h of [...(kaal.hulpmiddelen ?? []), ...geplaatst.flatMap((g) => g.r.hulpmiddelen ?? [])]) voegHulpmiddel(hulpmiddelen, { ...h });
  const band = voegBand([kaal.band ?? [], ...geplaatst.map((g) => g.r.band ?? [])]);
  const vangers = [...(kaal.vangers ?? []), ...geplaatst.flatMap((g) => g.vangers)];
  const vouwkarton = [...(kaal.vouwkarton ?? []), ...geplaatst.flatMap((g) => g.r.vouwkarton ?? [])];
  const linnenScharnieren = [...(kaal.linnenScharnieren ?? []), ...geplaatst.flatMap((g) => g.linnenScharnieren)];
  const plan: TorenPlan = { bakken: geplaatst.map((g) => g.info), soorten: rompSoorten(metTorenInvoer(o)), fasen };
  // RP5 (V585, stap E): per soort bak met inhoud één losse doos in de handleiding; haar lades en ladeplanken horen erbij
  const rompDelen: RompDeel[] = [...new Set(plan.bakken.map((x) => x.soort))].map((soort) => {
    const van = plan.bakken.filter((x) => x.soort === soort);
    const eerste = van[0]!;
    return { id: `torenbak${eerste.laag}`, romp: eerste.romp, voor: eerste.idVoor, aantal: van.length, ...(van.length > 1 ? { ook: van.slice(1).map((x) => x.idVoor) } : {}),
      // (RP5: dezelfde naam als in "Bakken verlijmen"; gelijke bakken samen: "Bakken 2, 3")
      naam: van.length > 1 ? { sleutel: "onderdeel.bakkenNr", waarden: { n: van.map((x) => x.laag).join(", ") } } : { sleutel: `onderdeel.bakNr.${eerste.laag}` }, onderdelen: [`torenbak${eerste.laag}`, "legplank", "lade"], samen: ["ladePassen"] };
  });
  return {
    ...kaal,
    karton: [...kaal.karton, ...voegSamen(geplaatst.flatMap((g) => g.r.karton))],
    blokken: [...kaal.blokken, ...geplaatst.flatMap((g) => g.blokken)],
    bekleding: [...kaal.bekleding, ...geplaatst.flatMap((g) => g.r.bekleding)],
    segmenten: Object.assign({}, kaal.segmenten, ...geplaatst.map((g) => g.r.segmenten)) as TemplateResultaat["segmenten"],
    scharnieren,
    ...(lades.length ? { lades } : {}),
    ...(band.length ? { band } : {}),
    ...(hulpmiddelen.length ? { hulpmiddelen } : {}),
    ...(vangers.length ? { vangers } : {}),
    ...(vouwkarton.length ? { vouwkarton } : {}),
    ...(linnenScharnieren.length ? { linnenScharnieren } : {}),
    modulair: { ...(kaal.modulair ?? { bakken: [], steunen: [], cellen: [] }), toren: plan, ...(rompDelen.length ? { rompDelen } : {}), ...(geplaatst.some((g) => g.bakken.length) ? { rompBakken: geplaatst.flatMap((g) => g.bakken.map((b) => metPlafond(o, g.info.laag, b))) } : {}) },
  };
}

/**
 * OD4, AR2, RP5 (stap C: het kleinste dat klopt; de handleiding van de toren met inhoud is stap E): de onderdelen en de
 * samenvoegingen van een toren met inhoud: die van de Bakkentoren (`basis`: de helften, de lege bakken × n, het deksel),
 * per soort bak met inhoud een eigen onderdeel ("Bak 1", per bak een exemplaar, met alles wat erin vastzit), de
 * ladeplanken en de lades. De bakken met inhoud worden met de andere in de helften gelijmd (N28).
 */
export function torenBouwplan(r: TemplateResultaat, basis: Bouwplan): Bouwplan {
  const plan = r.modulair?.toren;
  if (!plan) return basis;
  const bakVan = (b: Blok3D) => plan.bakken.find((x) => b.id.startsWith(x.idVoor));
  // een lade: niet het deksel van de toren, niet een dekseltje (KP2) en niet de beweging van een losse bak (LN2)
  const echteLades = (r.lades ?? []).filter((l) => !l.naDeksel && !l.id.startsWith(BAK_BEWEGING) && l.blokken.some((id) => plan.bakken.some((x) => id.startsWith(x.idVoor))));
  const ladeVan = new Map(echteLades.flatMap((l) => l.blokken.map((b) => [b, l.id] as const)));
  const inLade = (b: Blok3D) => ladeVan.has(b.volgt ?? b.id);
  const legplank = (b: Blok3D) => b.groep === "legplank" && !!bakVan(b);
  const soorten = [...new Set(plan.bakken.map((x) => x.soort))];
  const bakDelen: OnderdeelDef[] = soorten.map((soort) => {
    const eerste = plan.bakken.find((x) => x.soort === soort)!;
    return { id: `torenbak${eerste.laag}`, soort: "bak", bij: (b) => bakVan(b)?.soort === soort && !inLade(b) && !legplank(b), exemplaar: (b) => bakVan(b)?.romp ?? "", naam: `onderdeel.bakNr.${eerste.laag}` };
  });
  const erbij: OnderdeelDef[] = [
    ...bakDelen,
    { id: "legplank", soort: "legplank", bij: (b) => legplank(b) && !inLade(b), exemplaar: (b) => b.id, naam: "onderdeel.ladeplankBoven", lid: "lid.ladeplank" },
    { id: "lade", soort: "lade", bij: inLade, exemplaar: (b) => ladeVan.get(b.volgt ?? b.id) ?? "1" },
  ];
  const heeft = (d: OnderdeelDef) => r.blokken.some(d.bij);
  // het deksel komt na de bakken (zoals in de Bakkentoren)
  const voor = basis.delen.filter((d) => d.soort !== "deksel");
  const na = basis.delen.filter((d) => d.soort === "deksel");
  const delen = [...voor, ...erbij, ...na].filter(heeft);
  const er = new Set(delen.map((d) => d.id));
  const bakIds = bakDelen.map((d) => d.id).filter((id) => er.has(id));
  const metLade = bakDelen.filter((d) => er.has(d.id) && echteLades.some((l) => l.blokken.some((id) => plan.bakken.some((x) => x.soort === soorten[bakDelen.indexOf(d)] && id.startsWith(x.idVoor)))));
  const samen = basis.samen
    .map((x) => {
      // N28: de bakken met inhoud gaan met de andere bakken de helften in; het deksel past over alles
      const lijst = x.id === "bakkenVerlijmen" ? [...x.delen, ...bakIds] : x.id === "dekselPassen" ? [...x.delen.filter((d) => d !== "deksel"), ...bakIds, "deksel"] : x.delen;
      return { ...x, delen: lijst.filter((d) => er.has(d)) };
    })
    .filter((x) => x.delen.length > 1);
  return {
    delen,
    // (V588: de lade zit in haar bak als de bak in de helft gelijmd wordt: de losse doos van de bak past haar)
    samen: [...(er.has("lade") && metLade.length ? [{ id: "ladePassen", delen: [metLade[0]!.id, "lade"], verbinding: "schuif" as const, meetNa: true, blijftIn: true as const }] : []), ...samen],
  };
}

/**
 * TO1: de kaders van MA8 over een MAAT in de hoogte (een niveau, een losse bak, een opening of een plateau wordt te laag)
 * en over een maat in de lengte of de breedte (een vak, een klep of een opening wordt te smal). Een kader dat TELT (ten
 * hoogste 3 niveaus, ten hoogste 3 bakken in elkaar) of over de plaats gaat (de valse bodem), is geen kader over een
 * maat: het houdt zijn eigen reden en remedie (een hogere of bredere toren lost het niet op).
 */
const KADER_HOOGTE = new Set(["niveauhoogte", "bakhoogte", "openingLaag", "plateauHoog"]);
const KADER_BREEDTE = new Set(["vak", "klep", "openingSmal"]);

/**
 * TO1: de remedie van een kader in een torenbak: over de hoogte "Kies minder lagen of maak de toren hoger", over de
 * lengte of de breedte "Kies minder vakken of maak de toren breder"; een ander kader houdt zijn eigen remedie (undefined).
 * LC6: het kader van de lade gaat over beide (ten minste 15 hoog en 30 breed): de waarden zeggen welke maat te klein is;
 * de hoogte gaat voor.
 */
export function torenKaderRemedie(code: string, waarden?: Record<string, number | string>): "torenKaderHoogte" | "torenKaderBreedte" | undefined {
  if (code === "lade") {
    const kleiner = (maat: string, min: string) => typeof waarden?.[maat] === "number" && typeof waarden[min] === "number" && (waarden[maat] as number) < (waarden[min] as number) - 1e-9;
    return kleiner("hoogte", "minHoogte") ? "torenKaderHoogte" : kleiner("lengte", "minLengte") ? "torenKaderBreedte" : undefined;
  }
  return KADER_HOOGTE.has(code) ? "torenKaderHoogte" : KADER_BREEDTE.has(code) ? "torenKaderBreedte" : undefined;
}

/** RP6, H17.2: de invoer van de toren die geen standaardwaarde in het ontwerp heeft (ontbreekt = de standaard van H17.2). */
const TOREN_EIGEN = new Set(["bovenkant", "scharnierhoek", "vast", "hb", "c", "v", "j", "sd"]);

const par = (waarde: number): Parameter => ({ waarde, bron: "template", status: "vastgezet" });

export interface BasisWissel {
  ontwerp: Ontwerp;
  /** RP6: `basisMaat`: de maten die bij het wisselen hun standaard kregen. */
  meldingen: TemplateMelding[];
}

/**
 * RP6 (V521, MR22): wisselen van of naar een basis met meer rompen. Naar de toren: de ruimte van de doos wordt de eerste
 * romp (laag 1), de andere rompen zijn leeg; de toren krijgt zijn standaardinvoer (H17.2: Ab = Db = 117, n = 5, H = 160,
 * vo = vb = 1) en de app meldt het (`basisMaat`). Li, Wi en Hi blijven in het ontwerp bewaard (de toren leest ze niet):
 * terug naar bak, scharnier of magneet gelden zij weer. Terug: de eerste romp wordt de ruimte van de doos; hebben de
 * andere rompen inhoud: de code `basisRompen`. Past de inhoud daarna niet: het wisselen gaat door (het bouwen meldt het).
 */
export function basisWissel(o: Ontwerp, basis: Basis): BasisWissel | { weigering: "basisRompen" } {
  const m: Modulair = o.modulair ?? STANDAARD_MODULAIR;
  const naar = BASIS[basis];
  // LO1 (0.9.6): het veld `ladetoren` (het middendeel) hoort bij de basis ladetoren en gaat niet mee naar een andere basis
  // ZN1 (0.9.6): ook het veld `zwenk` (de hoogte van de bakken, de splitpen) hoort alleen bij de basis zwenk
  const { deksel: _d, rompen: _r, ladetoren: _l, zwenk: _z, ...rest } = m;
  void _d;
  void _r;
  void _l;
  void _z;
  if (naar.rompen === "een") {
    // terug: de andere rompen moeten leeg zijn
    if (meerRompen(o) && rompenMetInhoud(o).length) return { weigering: "basisRompen" };
    const nieuw: Modulair = naar.deksel === "keuze" && m.deksel !== undefined ? { ...rest, deksel: m.deksel, basis } : { ...rest, basis };
    // de doos krijgt haar eigen invoer terug (bewaard); ontbreekt die (een toren uit een bestand): de invoer van de Lege basisdoos (MU12)
    const mist = (["Li", "Wi", "Hi"] as const).filter((k) => o.parameters[k] === undefined);
    const standaard = { Li: 200, Wi: 130, Hi: 70 };
    const parameters = mist.length ? { ...o.parameters, ...Object.fromEntries(mist.map((k) => [k, par(standaard[k])])) } : o.parameters;
    return { ontwerp: { ...o, parameters, modulair: nieuw }, meldingen: mist.length ? [{ code: "basisMaat", waarden: { maten: mist.join(", ") } }] : [] };
  }
  if (BASIS[m.basis].rompen === naar.rompen) return { ontwerp: { ...o, modulair: { ...m, basis } }, meldingen: [] };
  // RP6: van de ene basis met meer rompen naar de andere (toren ↔ ladetoren): de namen van de rompen verschillen; hebben
  // de andere rompen inhoud, dan weigert de app zoals bij terug naar één romp (`basisRompen`)
  if (meerRompen(o) && rompenMetInhoud(o).length) return { weigering: "basisRompen" };
  // RP6, LO1 (0.9.6): naar de ladetoren: de ruimte van de doos wordt de linker romp, de rechter is leeg; Li, Wi en Hi
  // krijgen de standaard van de Ladetoren (één romp van binnen 100 × 80 × 132) en de app meldt het (`basisMaat`)
  if (naar.rompen === "twee") {
    const maten = Object.fromEntries(Object.entries(LADETOREN_INVOER).map(([k, w]) => [k, par(w)]));
    return { ontwerp: { ...o, parameters: { ...o.parameters, ...maten }, modulair: { ...rest, basis } }, meldingen: [{ code: "basisMaat", waarden: { maten: Object.keys(LADETOREN_INVOER).join(", ") } }] };
  }
  // RP6, ZN1 (0.9.6, V521): naar de zwenkniveaus: de ruimte van de doos blijft de doos (de eerste romp), de bakken zijn
  // leeg; Li, Wi en Hi blijven, alleen de hoogte van de bakken en de splitpen krijgen hun standaard (`basisMaat`).
  // Ontbreken Li, Wi of Hi (een toren uit een bestand): de invoer van de Lege basisdoos
  if (naar.rompen === "zwenk") {
    const mist = (["Li", "Wi", "Hi"] as const).filter((k) => o.parameters[k] === undefined);
    const standaard = { Li: 200, Wi: 130, Hi: 70 };
    const parameters = mist.length ? { ...o.parameters, ...Object.fromEntries(mist.map((k) => [k, par(standaard[k])])) } : o.parameters;
    return { ontwerp: { ...o, parameters, modulair: { ...rest, basis } }, meldingen: [{ code: "basisMaat", waarden: { maten: [...mist, "hb", "splitpen"].join(", ") } }] };
  }
  // naar de toren: de standaard van H17.2 en van een nieuw ontwerp (BA3)
  const invoer: Record<string, number> = { ...BAKKENTOREN_INVOER, ...BAKKENTOREN_NIEUW };
  // RP6: de toren krijgt zijn STANDAARD (H17.2: dak, de hoogte H vast, de scharnierhoek achter, de helften om en om):
  // wat een eerdere toren in het ontwerp liet staan (deksel, vaste bakhoogte, een omgewisselde helft, eigen c, v, j,
  // sd), vervalt, anders is de toren half de standaard en half de oude. `hd` blijft: het is ook de rand van het losse
  // deksel van de basis bak (MR15)
  const oud = Object.fromEntries(Object.entries(o.parameters).filter(([k]) => !TOREN_EIGEN.has(k) && !/^helft\d+$/.test(k)));
  const parameters = { ...oud, ...Object.fromEntries(Object.entries(invoer).map(([k, w]) => [k, par(w)])) };
  return {
    ontwerp: { ...o, parameters, modulair: { ...rest, basis } },
    meldingen: [{ code: "basisMaat", waarden: { maten: Object.keys(BAKKENTOREN_INVOER).join(", ") } }],
  };
}

/**
 * SI2 (V537): voetjes onder de doos: bij een basis waar helften of rompen over de tafel draaien (de toren) geweigerd:
 * de code `voetjesBasis` (reden en remedie in i18n). De voetjes zelf komen in een latere stap (SI2); de regel staat in de
 * tabel BASIS (`voetjes`).
 */
export const voetjesFout = (o: Pick<Ontwerp, "modulair">): "voetjesBasis" | undefined => (BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].voetjes ? undefined : "voetjesBasis");

/** De templates met een eigen deellijn (H19.2; H18.1, H18.2, H17). */
const DEELLIJN_TEMPLATES: readonly string[] = ["d2", "d3", "bakkentoren"];

/**
 * H19.2, H17.3 (GR2; 27.33 V652, V830): heeft dit ontwerp een deellijn: hoort het gereedschap Deellijn erbij? De
 * Diagonale deuren, de Kubus, de Bakkentoren en (0.9.7, stap D) de modulaire doos met de basis toren: haar deellijn is die
 * van de Bakkentoren, de diagonaal van de scharnierhoek naar de open hoek (de parameter `scharnierhoek`; de naad `j`).
 */
export const heeftDeellijn = (o: Pick<Ontwerp, "template" | "modulair">): boolean =>
  DEELLIJN_TEMPLATES.includes(o.template) || (o.template === "modulair" && BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].invoer === "toren");

/** TO1 (H17.2): de KEUZES van de invoer van de toren (geen maat): dak of deksel, de scharnierhoek en de helft per laag. */
export const TOREN_KEUZE = /^(bovenkant|scharnierhoek|helft\d+)$/;

/**
 * TO2, MR22, 27.32 V574 (2) (0.9.6, stap D; V583): een KEUZE van de toren (dak of deksel, de scharnierhoek, de helft van
 * een laag) die een regel van TO2 breekt voor wat er al in een bak staat, is geweigerd met reden en remedie: het ontwerp
 * verandert niet (MR22: "een gereedschap dat niet kan, wordt geweigerd"; V574 (2): "elk veld gaat door het gereedschap;
 * een weigering staat onder het veld"). Een MAAT (Ab, Db, n, H, hb …) gaat wel door, met de melding (MR22). Geeft de
 * eerste fout die de keuze erbij maakt, of undefined (de keuze mag).
 */
export function torenKeuzeFout(o: Ontwerp, naam: string, waarde: number): Torenfout | undefined {
  if (!TOREN_KEUZE.test(naam) || BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen !== "lagen") return undefined;
  const nieuw: Ontwerp = { ...o, parameters: { ...o.parameters, [naam]: { waarde, bron: "gebruiker", status: "vastgezet" } } };
  const oud = new Set(torenFouten(o).map((f) => `${f.code}|${f.pad}`));
  return torenFouten(nieuw).find((f) => !oud.has(`${f.code}|${f.pad}`));
}
