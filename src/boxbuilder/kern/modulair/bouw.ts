// H27 (modulaire doos, vanaf 0.8.5), bouwplan 0.8.5 MK1–MK3 (G6: één motor): een modulair ontwerp → `TemplateResultaat`
// en bouwplan. De basisdoos rekent met de bestaande templates O1 (basis bak) en O2 (basis scharnier): de formules
// staan daar, niet hier (MK2). Daarna komen de modules in de cellen (stap G). Geen DOM.
import { ladeRuimten, schotFlapBijLade, zonderFlapBijLade } from "./steunflap";
import type { Bouwplan } from "../bouwplan";
import { type Ontwerp, standaardInstellingen } from "../ontwerp";
import { O1 } from "../templates/o1-vakkenbak";
import { O2 } from "../templates/o2-scharnierdoos";
import { berekenMagneetdoos, MAGNEETDOOS } from "../templates/magneetdoos";
import { BAKKENTOREN, berekenBakkentoren, torenMaten } from "../templates/bakkentoren";
import { alleRompen, laagVan, metTorenInvoer, rompenZonderPlaats, rompSoorten, torenBak } from "./rompen";
import { gebouwdeBakken, plaatsTorenBak, torenBouwplan, torenDekselEerst, torenFouten, torenKaderRemedie, torenMetBakken } from "./toren";
import { bouwLadetoren, ladetorenBouwplan } from "./ladetoren";
import { metKlepTegenWand } from "./klep-wand";
import { bouwZwenk, zwenkBouwplan } from "./zwenk";
import { rompOntwerp } from "./rompen";
import type { WandOpening as MagneetOpening } from "../bouwstenen/magneet";
import type { Preset, TemplateInfo, TemplateMelding, TemplateResultaat } from "../templates/type";
import { dikten } from "../templates/gemeen";
import { alleRuimtes, SEGMENT_DOOS, STANDAARD_MODULAIR, zonderVak, type Modulair } from "./boom";
import { doosMaten, WAND } from "./cellen";
import { dikteMeldingen, kaderFouten, ladeInhoudMeldingen, ladeVakindelingMeldingen, straalMeldingen } from "./kaders";
import { bouwModules, modulesBouwplan, type ModulairPlan, type WandOpening } from "./modules";
import type { SchotOpening, VrijGatPlan } from "./module/gedeeld";
import type { DeurScharnier, Kant } from "./boom";
import { plaat } from "../bouwstenen/karton";
import { omhulling, type Blok3D, type Ladebeweging, type Vec3 } from "../ruimte";
import { BAK_BEWEGING } from "./module/lade";
import { inBak, LUCHT, type BakSoort } from "./module/gedeeld";
import { gatBlokken, gatRuimte, vrijGatBlokken, type PlaatAssen } from "../bouwstenen/opening";
import type { Gat, Inkeping, Punt2 } from "../bouwstenen/karton";
import { mallenPerPlank } from "./module/ladeplank";
import { bouwModuleVangers, bouwVangers, voegHulpmiddelToe } from "./module/vanger";
import { vlak, type Bekledingsvlak, type Blokzijde } from "../bekleding/vlakken";
import type { LinnenScharnier } from "../scharnieren";
import { VOORBEELDEN } from "./voorbeeld-bomen";
import { VOORBEELDEN_VORMEN, type VoorbeeldVorm } from "./voorbeeld-vormen";
import { klepstopPlan, voegBandToe } from "./module/klep";
import { BASIS, BASISSEN, losDeksel, type BasisRegel } from "./basis";
import { LINT } from "../bouwstenen/lint";
import { metLosseWanden } from "./module/wand";
import { metVoorwerpMaat, voorwerpMeldingen } from "./voorwerp-maat";
import { ACRYLSPIEGEL, basisSpiegelDikte, basisSpiegelPlaat, RONDOM, spiegelBlok, spiegelHulpmiddel, spiegelPlan } from "./module/acrylspiegel";
import { VENSTER } from "./module/venster";
import { verschuifOmtrek } from "../bouwstenen/vorm";
import { metEtiketvakken, metSier } from "./sier";

/** H27, MA2: de template die de basisdoos uitrekent; MG17 (bouwplan 0.8.7): de basis magneet = de Magneetdoos. */
// RP2 (V517): de template staat per basis in de tabel BASIS; hier alleen de naam naar de template zelf
const TEMPLATE_VAN: Record<BasisRegel["template"], TemplateInfo> = { o1: O1, o2: O2, magneetdoos: MAGNEETDOOS, bakkentoren: BAKKENTOREN };
const basisTemplate = (m: Modulair): TemplateInfo => TEMPLATE_VAN[BASIS[m.basis].template];

/** MG20 (bouwplan 0.8.7): de openingen in de voorwand, in de maten van de magneet (x van links, y van de onderrand). */
function voorOpeningen(openingen: readonly WandOpening[]): MagneetOpening[] {
  return openingen
    .filter((o) => o.kant === "voor")
    .map((o) => (o.gebied && o.soort !== "vol" ? { x0: o.gebied.x0, x1: o.gebied.x1, y0: o.gebied.y0, y1: o.gebied.y1 } : { x0: 0, x1: o.wand.lengte, y0: o.z0, y1: o.z1 }));
}

/**
 * H27, MA2, MA3 (MK2): het ontwerp zoals de template van de basisdoos het leest: de vakindeling van de ruimte van de
 * doos is de vakindeling van het segment "bak" (MA7); de schakelaar Deksel is de parameter `deksel` van O1 (MR15).
 */
export function basisOntwerp(o: Ontwerp): Ontwerp {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  // 27.31, TO1 (0.9.6), RP1: de toren: de template Bakkentoren met de invoer van H17.2; de vakindeling van elke romp is
  // de vakindeling van het segment van haar bak (laag1 … laagN, K6), zoals MA7 bij het segment "bak"
  if (BASIS[m.basis].rompen === "lagen") {
    const ot = metTorenInvoer(o);
    const segmenten = Object.fromEntries(alleRompen(ot).map((r) => [r.romp, { ...(o.segmenten?.[r.romp] ?? {}), vakindeling: r.ontwerp.modulair!.ruimte.vakindeling }]));
    return { ...ot, template: basisTemplate(m).id, segmenten: { ...(o.segmenten ?? {}), ...segmenten } };
  }
  const { deksel: _d, ...parameters } = o.parameters;
  void _d;
  return {
    ...o,
    template: basisTemplate(m).id,
    parameters: { ...parameters, ...(losDeksel(m) ? { deksel: { waarde: 1, bron: "gebruiker", status: "vastgezet" } } : {}) },
    segmenten: { ...(o.segmenten ?? {}), [SEGMENT_DOOS]: { ...(o.segmenten?.[SEGMENT_DOOS] ?? {}), vakindeling: m.ruimte.vakindeling } },
  };
}

/** H27, MA4, MR22: een vak dat verdween met een module erin: de module blijft bewaard en de app meldt het. */
function meldingenZonderVak(m: Modulair): TemplateMelding[] {
  return alleRuimtes(m).flatMap((x) => zonderVak(x.ruimte).map((sleutel) => ({ code: "module-zonder-vak", waarden: { vak: sleutel.split(".").map((n) => Number(n) + 1).join("-") } })));
}

function bereken(o0: Ontwerp): TemplateResultaat {
  // 27.31, SI1, SI2 (0.9.6, V536, V537): na het bouwen van de basis en alle rompen: de vulling van het deksel F, de
  // voetjes en de meldingen van de sierkeuzes; zonder sierkeuze hetzelfde resultaat (hetzelfde object, G22)
  return metSier(o0, berekenBasis(o0), voegHulpmiddelToe);
}

function berekenBasis(o0: Ontwerp): TemplateResultaat {
  // H27.27, VM1–VM4, V375, V389 (0.9.4): de maat van het voorwerp: de doos en de vakken zoals het voorwerp ze vraagt
  // (afgeleid; zonder voorwerp met die keuze hetzelfde ontwerp, G22)
  const o = metVoorwerpMaat(o0);
  const m = o.modulair ?? STANDAARD_MODULAIR;
  // 27.31, TO1 (0.9.6), RP2: een basis met lagen (de toren) heeft haar eigen opbouw, zonder het deksel F of K3 (geen
  // klepstop en geen acrylspiegel van de basis); elke andere basis: de code van altijd
  // V633 (O-096-61): een klep onder de rand die naar een wand scharniert, gaat open tot waar zij de wand raakt
  if (BASIS[m.basis].rompen === "lagen") return metKlepTegenWand(o, berekenToren(o), dikten(o).p);
  // 27.31, LO1, LO2 (0.9.6): de ladetoren: elke romp door dezelfde motor (`berekenDoos`), daarna op haar plaats
  if (BASIS[m.basis].rompen === "twee") return metKlepTegenWand(o, bouwLadetoren(o, berekenRompDoos, voegHulpmiddelToe), dikten(o).p);
  // 27.31, ZN1–ZN4 (0.9.6): de zwenkniveaus: de doos en elke bak door dezelfde motor, daarna de bakken op de rand en de armen
  if (BASIS[m.basis].rompen === "zwenk") return bouwZwenk(o, berekenRompDoos, voegHulpmiddelToe);
  return berekenDoos(o);
}

/** De doos met één romp (alles van vóór 0.9.6); ook één romp van de ladetoren, in haar eigen assen (RP1). */
function berekenDoos(o: Ontwerp, romp?: string): TemplateResultaat {
  // 27.31, SI3 (0.9.6, V538): de etiketvakken van deze romp, in haar eigen assen; zonder etiketvak hetzelfde object (G22).
  // `romp`: haar naam (RP1), voor de wanden die alleen bij die romp bedekt zijn (de binnenwand van een zwenkbak)
  const r = metEtiketvakken(o, berekenDoosZonderEtiket(o, romp), romp);
  // LK1, GV3, V618: een romp van een doos met meer rompen: een mal per ladeplank
  return o.modulair?.losVan === undefined ? r : mallenPerPlank(r);
}

/**
 * 27.31, RP5, V605 (0.9.6, stap E): een romp van een doos met meer rompen is gemerkt (`losVan`), in het geheel en los: ontbreekt
 * een wand helemaal, dan is het buitenvel een strook om de drie andere wanden (27.29, LK1), ook bij één lade.
 */
function berekenRompDoos(o: Ontwerp, romp?: string): TemplateResultaat {
  return berekenDoos({ ...o, modulair: { ...(o.modulair ?? STANDAARD_MODULAIR), losVan: romp ?? "romp" } }, romp);
}

function berekenDoosZonderEtiket(o: Ontwerp, romp?: string): TemplateResultaat {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const r = berekenZonderBasisSpiegel(o, romp);
  if (!m.acrylspiegel) return r;
  const met = metBasisAcrylspiegel(r, m, m.acrylspiegel, dikten(o).p);
  if (!("melding" in met)) return met;
  // H27.27, SPI3 (b), V381: een acrylspiegel van F of K3 die niet gebouwd wordt, zet niets lager: de doos zoals zonder
  // acrylspiegel (cellen.ts rekent met `basisSpiegelDikte` vóór de plaat bekend is), met de melding
  const zonderSpiegel = basisSpiegelDikte(m) ? berekenZonderBasisSpiegel({ ...o, modulair: zonderVeld(m, "acrylspiegel") }) : r;
  return { ...zonderSpiegel, meldingen: [...zonderSpiegel.meldingen, met.melding] };
}

/**
 * 27.31, RP1, RP5, LO1 (0.9.6): één romp van een doos met meer rompen, uitgerekend in haar eigen assen (voor = +z), zoals
 * een doos met één ruimte: voor de handleiding (de romp wordt één keer gebouwd, × 2) en de tests. De ladetoren en (ZN1)
 * de zwenkniveaus (de doos of een zwenkbak).
 */
export function berekenRompVan(o: Ontwerp, romp: string): TemplateResultaat {
  return berekenRompDoos(rompOntwerp(metVoorwerpMaat(o), romp), romp);
}

/** Een object zonder het veld `k`. */
function zonderVeld<T extends object, K extends keyof T>(x: T, k: K): Omit<T, K> {
  const { [k]: _w, ...rest } = x;
  void _w;
  return rest;
}

function berekenZonderBasisSpiegel(o: Ontwerp, romp?: string): TemplateResultaat {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const r0 = berekenModules(o, romp);
  // H27.25, LW1–LW3: de losse tussenwanden vervangen hun doorlopende schot (in de doos en in een losse bak)
  const r = alleRuimtes(m).some((x) => x.ruimte.losseWanden?.length) ? metLosseWanden(r0, doosMaten(o), dikten(o).t, dikten(o).p) : r0;
  const r1 = r.modulair?.deuren?.some((d) => d.exemplaren.some((e) => e.linten?.length)) ? metLintAnkers(r) : r;
  return m.klepstop ? metBasisKlepstop(r1, m, m.klepstop, dikten(o).p) : r1;
}

/**
 * H27.27, SPI1–SPI3, V378, V384, V385 (0.9.4): de acrylspiegel van het deksel van de basisdoos: F (de basis bak met
 * deksel) of K3 (de basis scharnier en de basis magneet). Het blok hangt d onder de beklede binnenkant van de plaat en
 * volgt haar (K3 draait); de acrylspiegel bij de hulpmiddelen; het venster van 3 kleiner in het binnenvel van F
 * (`deksel.binnen`) of in het deel K3 van het gedeelde binnenvel (BB9, `kast.binnen`). Een basis zonder deksel, of een
 * acrylspiegel die niet (meer) past: een melding en geen acrylspiegel (`melding`).
 * SPI3 (b), V381 (herstel na nakijken, voorstel): de acrylspiegel hangt d onder de plaat; wat de knop niet lager zet (een
 * schot, een losse bak of inzet zonder dek, de geleider van een schuifdeksel) mag daar niet boven uitkomen: anders de
 * melding `acrylspiegel-ruimte` (gemeten in 3D, met de omvattende rechthoek van de acrylspiegel).
 */
function metBasisAcrylspiegel(r: TemplateResultaat, m: Modulair, a: NonNullable<Modulair["acrylspiegel"]>, p: number): TemplateResultaat | { melding: TemplateMelding } {
  const pl = basisSpiegelPlaat(r, m);
  if (!pl) return { melding: { code: "acrylspiegel-basis", waarden: {} } };
  const plan = spiegelPlan(a, pl.L, pl.B, RONDOM);
  if (!plan) return { melding: { code: "acrylspiegel-rand", waarden: { code: pl.code, min: VENSTER.minRand, binnenvel: ACRYLSPIEGEL.binnenvel } } };
  const b = pl.blok;
  // de assen van de plaat (V380, zoals het venster): x vanaf de linkerrand, y vanaf de voorrand (de wereld-z naar voren)
  const links = (b.min[0] + b.max[0]) / 2 - pl.L / 2;
  const voor = (b.min[2] + b.max[2]) / 2 + pl.B / 2;
  const blok = spiegelBlok(`acrylspiegel.${b.id}`, plan, links, voor, b.min[1] - p, b.id);
  const e = 1e-6;
  const raakt = r.blokken.find((x) => x.min[0] < blok.max[0] - e && x.max[0] > blok.min[0] + e && x.min[2] < blok.max[2] - e && x.max[2] > blok.min[2] + e && x.max[1] > blok.min[1] + e && x.min[1] < blok.max[1] - e);
  if (raakt) return { melding: { code: "acrylspiegel-ruimte", waarden: { code: pl.code, blok: raakt.code } } };
  const hulpmiddelen = (r.hulpmiddelen ?? []).map((h) => ({ ...h }));
  voegHulpmiddelToe(hulpmiddelen, spiegelHulpmiddel(plan, 1));
  // SPI2, V385: het venster in het binnenvel, 3 kleiner rondom, in de assen van het karton van de plaat
  const omtrek = verschuifOmtrek(plan.omtrek, -ACRYLSPIEGEL.binnenvel).map(([x, y]) => [Math.round(x * 1e6) / 1e6 + 0, Math.round(y * 1e6) / 1e6 + 0] as [number, number]);
  const vlakId = pl.code === "F" ? "deksel.binnen" : "kast.binnen";
  const bekleding = r.bekleding.map((v) => (v.id === vlakId ? { ...v, extra: { ...(v.extra ?? {}), spiegelGat: { ...(pl.code === "K3" ? { code: "K3" } : {}), omtrek } } } : v));
  return { ...r, blokken: [...r.blokken, blok], bekleding, hulpmiddelen };
}

/**
 * V351 (ronde 0.9.3; KT1, VL2, O-093-10): het eind van het lint van een valklep aan de zijkant ligt op het
 * karton dat er langs de as het dichtst bij ligt (de wand, de steun of het schot), niet naast de klep in de lucht: de
 * cel is breder dan de klep. Ten hoogste 20 ver; anders blijft het punt.
 */
function metLintAnkers(r: TemplateResultaat): TemplateResultaat {
  const karton = r.blokken.filter((b) => (b.materiaal ?? "karton") === "karton");
  const deuren = r.modulair!.deuren!.map((d) => ({
    ...d,
    exemplaren: d.exemplaren.map((e) => {
      const s = r.scharnieren?.find((x) => x.id === e.draai);
      const klep = r.blokken.find((b) => b.id === e.blok);
      if (!e.linten?.length || !s || !klep) return e;
      const i = s.as.map(Math.abs).indexOf(Math.max(...s.as.map(Math.abs))) as 0 | 1 | 2;
      const midden = (klep.min[i] + klep.max[i]) / 2;
      const linten = e.linten.map((l) => {
        const z = l.zijkant;
        const naar = Math.sign(z[i] - midden) || 1;
        const anders = ([0, 1, 2] as const).filter((j) => j !== i);
        const vlak = karton
          .filter((b) => b.id !== klep.id && anders.every((j) => b.min[j] - 1e-6 <= z[j] && z[j] <= b.max[j] + 1e-6))
          .map((b) => (naar > 0 ? b.min[i] : b.max[i]))
          .filter((x) => (x - z[i]) * naar >= -1e-6 && Math.abs(x - z[i]) <= 20)
          .sort((a, b) => Math.abs(a - z[i]) - Math.abs(b - z[i]))[0];
        if (vlak === undefined) return l;
        const nieuw = [...z] as Vec3;
        nieuw[i] = Math.round(vlak * 1e6) / 1e6;
        return { ...l, zijkant: nieuw };
      });
      return { ...e, linten };
    }),
  }));
  return { ...r, modulair: { ...r.modulair!, deuren } };
}


/**
 * H27.25, KT1–KT4 (V316–V320, V330): de klepstop van het deksel K3 van de basis scharnier of (V356, O-093-13) van de
 * basis magneet. Het scharnier draait tot de hoek waarop het lint spant; de linten (2 boven 150) staan in de stuklijst. Het
 * lint zit aan de zijwand (links, V320); a = b = c = 30 (V317).
 */
function metBasisKlepstop(r: TemplateResultaat, m: Modulair, keuze: NonNullable<Modulair["klepstop"]>, p: number): TemplateResultaat {
  const basis = BASIS[m.basis].klepstop;
  const s = basis && r.scharnieren?.find((x) => x.id === basis.id);
  const plaat = basis && r.karton.find((k) => k.code === basis.id);
  if (!basis || !s || !plaat) return r;
  const stop = klepstopPlan(keuze, basis.vrij, plaat.breedte, plaat.lengte, "achter", Infinity);
  const hoek = Math.sign(s.hoek) * ((stop.stopt * Math.PI) / 180);
  const band = (r.band ?? []).map((b) => ({ ...b }));
  voegBandToe({ band }, "klepstop", stop.lengte, LINT.breedte, stop.linten);
  // V349 (ronde 0.9.3; KT1, KT3, O-093-6): bij de basis scharnier hangt het deksel K3 aan de achterkant en
  // staat de bak stil: het lint loopt van de onderkant van K3 (a van de as) naar de binnenkant van de zijwand van de bak
  // (b onder en c vóór de as), links (en rechts bij 2 linten); op K3 4 + p van de wand (het midden van het lint).
  // V356 (O-093-13): bij de basis magneet net zo op K3; de voorklep K4 hangt aan K3 en heeft geen lint (MG21).
  const A = r.blokken.find((b) => b.id === "A");
  const deksel = r.blokken.find((b) => b.id === basis.id);
  const punten = A && deksel && !s.ouder
    ? stop.zijden.map((z) => {
        const wand = z === "links" ? A.min[0] : A.max[0];
        const x = z === "links" ? wand + p + LINT.breedte / 2 : wand - p - LINT.breedte / 2;
        const zv = s.punt[2] + stop.a;
        return { klep: [x, deksel.min[1], zv] as Vec3, zijkant: [wand, s.punt[1] - stop.b, zv] as Vec3 };
      })
    : undefined;
  return { ...r, scharnieren: r.scharnieren!.map((x) => (x === s ? { ...x, hoek } : x)), band, modulair: { ...(r.modulair ?? { bakken: [], steunen: [], cellen: [] }), klepstop: { ...stop, scharnier: basis.id, ...(punten ? { punten } : {}) } } };
}

/**
 * 27.31, TO1, TO3 (0.9.6, V516, V524): de basis toren. De constructie is die van de Bakkentoren, ongewijzigd: zonder
 * modules dezelfde uitvoer (TO3). Elke bak is een romp (RP1). Een lege bak en een bak met alleen vakken bouwt de
 * Bakkentoren (K6: de schotten van zijn segment); zijn cellen staan in het plan, met het pad van de romp ervoor
 * (`laag2~0.0.0`). Een bak met inhoud (niveaus, dekken, losse bakken, plateaus, inzetten, lades, kleppen; stap C deel 3)
 * rekent de motor uit als een doos met één ruimte, zoals een romp van de ladetoren en een zwenkbak; hij komt op zijn
 * plaats in de toren (`plaatsTorenBak`) in plaats van de bak van de Bakkentoren (RP5: een eigen soort, eigen codes). De
 * kaders van MA8 gelden per bak, met de remedie van de toren (TO1); de regels van TO2 komen erbij als melding (een
 * bestand; het gereedschap weigert ze). Met de scharnierhoek voor spiegelt de toren (M9), met de cellen en de modules mee.
 */
function berekenToren(o: Ontwerp): TemplateResultaat {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const ot = metTorenInvoer(o);
  // RP5 (stap C deel 3): de bakken met inhoud bouwt de basis toren zelf; de Bakkentoren laat ze weg
  const gebouwd = gebouwdeBakken(ot);
  const basis = gebouwd.size ? berekenBakkentoren(basisOntwerp(o), gebouwd) : basisTemplate(m).bereken(basisOntwerp(o));
  const { t, p } = dikten(o);
  const achter = torenMaten(ot).achter;
  const meldingen: TemplateMelding[] = [...basis.meldingen];
  const gezien = new Set(meldingen.map((x) => JSON.stringify(x)));
  const meld = (x: TemplateMelding) => {
    const k = JSON.stringify(x);
    if (!gezien.has(k)) meldingen.push(x);
    gezien.add(k);
  };
  const cellen: ModulairPlan["cellen"] = [];
  const soorten = gebouwd.size ? rompSoorten(ot) : [];
  const geplaatst: ReturnType<typeof plaatsTorenBak>[] = [];
  for (const r of alleRompen(ot)) {
    const k = laagVan(r.romp)!;
    const doos = doosMaten(r.ontwerp);
    // TO1: de kaders per bak; de bak telt als de doos
    const kaders = kaderFouten(r.ontwerp, doos);
    for (const f of kaders) {
      const remedie = torenKaderRemedie(f.code, f.waarden);
      meldingen.push(remedie ? { code: `toren-${remedie === "torenKaderHoogte" ? "kader-hoogte" : "kader-breedte"}`, waarden: { ...f.waarden, bak: k } } : { code: `kader-${f.code}`, waarden: { ...f.waarden, bak: k } });
    }
    const zonderVak = meldingenZonderVak(r.ontwerp.modulair!);
    meldingen.push(...zonderVak);
    if (gebouwd.has(k)) {
      // RP1, RP5: de bak als een doos met één ruimte, in haar eigen assen; het deksel, de klepstop en de acrylspiegel
      // van de basis horen niet bij een bak (de tabel BASIS; hieronder gemeld)
      const { klepstop: _k, acrylspiegel: _a, ...zonder } = r.ontwerp.modulair!;
      void _k;
      void _a;
      const g = plaatsTorenBak(ot, r.romp, berekenRompDoos({ ...r.ontwerp, modulair: zonder }, r.romp), soorten);
      geplaatst.push(g);
      cellen.push(...g.cellen);
      // de meldingen van de bak; die van de kaders en van een vak dat verdween staan er hierboven al, met de bak erbij
      const al = new Set([...kaders.map((f) => JSON.stringify({ code: `kader-${f.code}`, waarden: f.waarden })), ...zonderVak.map((x) => JSON.stringify(x))]);
      for (const x of g.r.meldingen) if (!al.has(JSON.stringify(x))) meld(x);
      continue;
    }
    // de cellen van de bak (MK5): de netto ruimte begint p binnen de bodem A van de bak, op de beklede bodem
    const A = basis.blokken.find((b) => b.id === `L${k}A`);
    const seg = basis.segmenten[r.romp];
    if (!A || !seg) continue;
    // M9: de blokken zijn bij de scharnierhoek voor gespiegeld in z; de cellen rekenen in de bak vóór het spiegelen
    const z0 = achter ? A.min[2] : -A.max[2];
    const mod = bouwModules(doos, [A.min[0] + p, seg.voet, z0 + p], t, p, o.instellingen.o ?? standaardInstellingen.o);
    for (const c of mod.plan.cellen) {
      const [min, max]: [Vec3, Vec3] = achter ? [c.min, c.max] : [[c.min[0], c.min[1], -c.max[2] + 0], [c.max[0], c.max[1], -c.min[2] + 0]];
      cellen.push({ ...c, pad: `${r.voor}${c.pad}`, min, max });
    }
  }
  // TO2: wat in een toren niet mag (uit een bestand): een melding met de reden
  // TO2 (c) (0.9.6, stap D; V580): bij een deksel is de remedie van `torenVrijeHoogte` alleen "zet dit in de bovenste bak"
  // ("kies een deksel in plaats van een dak" klopt daar niet): een eigen tekst, zoals de weigering van het gereedschap
  for (const f of torenFouten(ot)) meldingen.push({ code: `toren-${f.code}${f.code === "torenVrijeHoogte" && f.remedie?.endsWith(".deksel") ? "Deksel" : ""}`, waarden: f.waarden });
  // RP1, RP6: een romp zonder plaats (een laag boven n): bewaard, niet gebouwd
  for (const naam of rompenZonderPlaats(ot)) meldingen.push({ code: "romp-zonder-plaats", waarden: { romp: naam } });
  // KT1, SPI1 (V564): de klepstop en de acrylspiegel van de basis horen bij het deksel K3 of F; de toren heeft die
  // plaat niet (de tabel BASIS): uit een bestand een melding, niet gebouwd (het gereedschap weigert ze)
  if (m.klepstop) meldingen.push({ code: "toren-klepstop", waarden: {} });
  if (m.acrylspiegel) meldingen.push({ code: "toren-acrylspiegel", waarden: {} });
  const kaal: TemplateResultaat = { ...basis, template: "modulair", meldingen, modulair: { bakken: [], steunen: [], cellen } };
  return geplaatst.length ? torenMetBakken(ot, kaal, geplaatst, voegHulpmiddelToe) : torenDekselEerst(ot, kaal);
}

/**
 * 27.31, TO1 (0.9.6, V516), MR16: één bak van de toren als de basisdoos van de motor: de bouwsteen bak (O1, zonder
 * deksel) met Li, Wi en Hi van `torenBak` en de vakindeling van de romp. `o` is het ontwerp gezien vanuit de romp
 * (`rompOntwerp`); de instellingen van haar segment (laag1 … laagN, H12.2) gelden voor het segment "bak".
 */
function torenBakBasis(o: Ontwerp, romp: string | undefined): TemplateResultaat {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  const par = (w: number) => ({ waarde: w, bron: "template" as const, status: "vastgezet" as const });
  const { Li, Wi, Hi } = torenBak(o);
  const { deksel: _d, ...parameters } = o.parameters;
  void _d;
  return O1.bereken({
    ...o,
    template: O1.id,
    parameters: { ...parameters, Li: par(Li), Wi: par(Wi), Hi: par(Hi) },
    segmenten: { ...(o.segmenten ?? {}), [SEGMENT_DOOS]: { ...(o.segmenten?.[romp ?? BASIS[m.basis].segment] ?? {}), vakindeling: m.ruimte.vakindeling } },
  });
}

function berekenModules(o: Ontwerp, romp?: string): TemplateResultaat {
  const m = o.modulair ?? STANDAARD_MODULAIR;
  // MA2, MA3: de basisdoos is O1, O2 of (MG17) de Magneetdoos, ongewijzigd
  // 27.31, TO1, RP1 (0.9.6): bij de basis toren komt hier alleen één bak (een romp, `berekenToren`): de bouwsteen bak
  const basis0 = BASIS[m.basis].rompen === "lagen" ? torenBakBasis(o, romp) : basisTemplate(m).bereken(basisOntwerp(o));
  const doos = doosMaten(o);
  // MR22, MK11: een maat die een kader breekt, gaat door; de app meldt wat niet past, met de remedie
  const kaders: TemplateMelding[] = kaderFouten(o, doos).map((f) => ({ code: `kader-${f.code}`, waarden: f.waarden }));
  // HS9, V110: wat de boog nog raakt (een schot, de arm van het binnenkruis): een melding, geen weigering
  kaders.push(...straalMeldingen(o, doos));
  // H27.23, DI2, V303: een dikkere drager maakt de cel eronder smaller: een melding, geen weigering
  kaders.push(...dikteMeldingen(o, doos));
  // LR2, V448 (0.9.5): de inhoud van een lade past niet: één melding per lade, geen weigering
  kaders.push(...ladeInhoudMeldingen(o, doos));
  // LR3, B1 (0.9.5): een lade met een ruimte én een vakindeling (uit een bestand): een melding, geen weigering
  kaders.push(...ladeVakindelingMeldingen(o));
  // H27.27, VM3, V374, V388 (0.9.4): de meldingen van de maat van het voorwerp (geen weigering, AR10)
  kaders.push(...voorwerpMeldingen(o));
  // de modules in de cellen (MK5–MK8): de netto ruimte van de doos begint p binnen de bodem A, op de beklede bodem
  const { t, p } = dikten(o);
  const A = basis0.blokken.find((b) => b.id === "A");
  const seg = basis0.segmenten[SEGMENT_DOOS];
  const mod = A && seg ? bouwModules(doos, [A.min[0] + p, seg.voet, A.min[2] + p], t, p, o.instellingen.o ?? standaardInstellingen.o) : undefined;
  // MG20 (bouwplan 0.8.7): de magneten liggen boven de openingen in de voorwand; de bak en de kast blijven gelijk
  // RP2: de basis met de voorklep (de tabel BASIS)
  const voor = BASIS[m.basis].voorklep ? voorOpeningen(mod?.plan.openingen ?? []) : [];
  const basis = voor.length ? berekenMagneetdoos(basisOntwerp(o), voor) : basis0;
  const meldingen = [...basis.meldingen, ...meldingenZonderVak(m), ...kaders];
  // DR7 (bouwplan 0.8.6): de meldingen van de modules (de bak kan kantelen)
  if (mod) meldingen.push(...mod.meldingen);
  // een lege basisdoos: alleen de cellen (MU2, MU3: daar begint het gereedschap)
  if (!mod || (mod.plan.bakken.length === 0 && mod.plan.steunen.length === 0 && !mod.plan.celRuimtes?.length && !mod.plan.dekken?.length && !mod.plan.lades?.length && !mod.plan.kleppen?.length && !mod.plan.deuren?.length && !mod.plan.inzetten?.length && !mod.plan.vrijeGaten?.length && !mod.plan.plateaus?.length)) return { ...basis, template: "modulair", meldingen, ...(mod ? { modulair: mod.plan } : {}) };
  // LC4, OP2 (bouwplan 0.8.6): een wand met een volle opening wordt een strook boven (en onder)
  // H27.25, DH2: een schot met een deurtje krijgt een gat
  // H27.27, VV4, VV5 (0.9.4): een wand of schot met een vrij gat: één plaat uit bolle stukken (V386)
  // LN1, V444 (0.9.5): een opening in de wand van een losse bak (`gastheer`) snijdt de bak, niet de doos
  const alleOpeningen = mod.plan.openingen ?? [];
  const inBak = alleOpeningen.filter((o) => o.gastheer);
  // V885 (0.9.7, stap F): de flap van een steun aan het eind bij een ladeopening vervalt
  const hele = [...basis.blokken, ...mod.blokken];
  const ruimten = ladeRuimten(mod.plan, alleOpeningen, (o) => hele.find((b) => b.id === (o.gastheer?.blok ?? WAND[o.kant])));
  mod.bekleding = zonderFlapBijLade(mod.bekleding, mod.plan, ruimten, mod.blokken);
  const nr = { WB: 0, WO: 0, WU: 0, WG: 0 };
  const doosOpeningen = inBak.length ? alleOpeningen.filter((o) => !o.gastheer) : alleOpeningen;
  const geopend0 = metOpeningen(basis, doosOpeningen, t, undefined, nr, o.modulair?.losVan !== undefined);
  // LO1, V623 (0.9.6): een romp van de ladetoren: de wanden C lopen naast de lades door tot de voorrand
  const lade = new Set((mod.plan.lades ?? []).flatMap((l) => l.exemplaren.map((e) => e.pad)));
  const geopend = BASIS[m.losUit ?? m.basis].wandenDoor ? wandenTotVoorrand(geopend0, doosOpeningen.filter((x) => lade.has(x.pad)), t) : geopend0;
  const wanden = metVrijeGaten(metSchotOpeningen(geopend, mod.plan.schotOpeningen ?? []), mod.plan.vrijeGaten ?? [], t);
  if (inBak.length) {
    const nieuw = new Map<string, string[]>();
    let deel: Pick<TemplateResultaat, "karton" | "blokken" | "bekleding"> = { karton: mod.karton, blokken: mod.blokken, bekleding: mod.bekleding };
    for (const vlakId of [...new Set(inBak.map((o) => o.gastheer!.vlak))]) {
      const lijst = inBak.filter((o) => o.gastheer!.vlak === vlakId);
      deel = metOpeningen(deel, lijst, t, { vlak: vlakId, dikte: lijst[0]!.gastheer!.dikte, nr, nieuw });
    }
    // de stroken vervangen de wand ook in de bewegingen (de lade, de bak) en in de exemplaren van de bak
    const ids = (l: string[]) => l.flatMap((id) => nieuw.get(id) ?? [id]);
    mod.karton = deel.karton;
    mod.blokken = deel.blokken;
    mod.bekleding = deel.bekleding;
    mod.lades = mod.lades.map((l) => ({ ...l, blokken: ids(l.blokken) }));
    for (const b of mod.plan.bakken) for (const e of b.exemplaren) e.blokken = ids(e.blokken);
  }
  // MG20 (bouwplan 0.8.7): de magneten van de basis magneet liggen in de strook boven een volle opening in de voorwand
  const magneet = basis.magneet ? magneetInStuk(basis.magneet, basis.blokken, wanden.blokken) : undefined;
  // H28.12, PN2 (bouwplan 0.9, ronde 0.9.0): de lus van pen en lus ligt in het stuk van de voorwand boven de opening
  const sluiting = basis.sluiting ? sluitingInStuk(basis.sluiting, basis.blokken, wanden.blokken) : undefined;
  // MG22, MG25 (bouwplan 0.8.7): de ladevangers: de magneten in de achterwand van de lade en in de achtergrens
  const vanger = bouwVangers(mod.plan.lades ?? [], [...wanden.blokken, ...mod.blokken], t, p);
  // MG23, MG24 (bouwplan 0.8.7, stap I): de magneten op de kleppen, dekseltjes en deurtjes, na de ladevangers
  const opModule = bouwModuleVangers(mod.plan.kleppen ?? [], mod.plan.deuren ?? [], mod.blokken, t, p);
  vanger.vangers.push(...opModule.vangers);
  vanger.meldingen.push(...opModule.meldingen);
  for (const h of opModule.hulpmiddelen) voegHulpmiddelToe(vanger.hulpmiddelen, h);
  for (const [code, lijst] of opModule.inkepingen) vanger.inkepingen.set(code, [...(vanger.inkepingen.get(code) ?? []), ...lijst]);
  meldingen.push(...vanger.meldingen);
  const hulpmiddelen = [...(basis.hulpmiddelen ?? []), ...mod.hulpmiddelen].map((h) => ({ ...h }));
  for (const h of vanger.hulpmiddelen) voegHulpmiddelToe(hulpmiddelen, h);
  const metInkepingen = <T extends { code: string; inkepingen?: Inkeping[] }>(k: T): T => (vanger.inkepingen.has(k.code) ? { ...k, inkepingen: [...(k.inkepingen ?? []), ...vanger.inkepingen.get(k.code)!] } : k);
  // H12.9, SC1: met schotten in een losse bak heeft elke gastheer zijn eigen vlak; dat van de doos heet "schotten.bak"
  const eigenSchotten = mod.bekleding.some((v) => /^schotten\./.test(v.id));
  // V1005 (0.9.7, STOP 3): de flap van een schot aan de kant van een lade vervalt (na de openingen: een schot met een gat heeft een eigen code)
  const metFlappen = (l: Bekledingsvlak[]) => schotFlapBijLade(l, ruimten, [...wanden.blokken, ...mod.blokken], new Set(mod.lades.flatMap((x) => x.blokken)));
  return {
    ...basis,
    template: "modulair",
    karton: [...wanden.karton, ...mod.karton].map(metInkepingen),
    blokken: [...wanden.blokken, ...mod.blokken],
    bekleding: metFlappen([...wanden.bekleding.map((v) => (eigenSchotten && v.id === "schotten" ? { ...v, id: "schotten.bak" } : v)), ...mod.bekleding]),
    // LC7 (bouwplan 0.8.6): de lades in de cellen; KP2: de dekseltjes gaan omhoog
    ...(mod.lades.length ? { lades: [...(basis.lades ?? []), ...mod.lades, ...bakBewegingen(mod, wanden.blokken)] } : {}),
    ...(magneet ? { magneet } : {}),
    ...(sluiting ? { sluiting } : {}),
    ...(vanger.vangers.length ? { vangers: vanger.vangers } : {}),
    // KP4, KP7 (bouwplan 0.8.6): de kleppen draaien om hun linnen scharnier
    ...(mod.scharnieren.length ? { scharnieren: [...(basis.scharnieren ?? []), ...mod.scharnieren] } : {}),
    ...(mod.linnenScharnieren.length ? { linnenScharnieren: mod.linnenScharnieren.map((s) => opStuk(s, wanden.blokken)) } : {}),
    segmenten: { ...basis.segmenten, ...mod.segmenten },
    ...(mod.band.length ? { band: [...(basis.band ?? []), ...mod.band] } : {}),
    // IZ9, MD22 (bouwplan 0.8.7): de delen van vouwkarton
    ...(mod.vouwkarton.length ? { vouwkarton: mod.vouwkarton } : {}),
    // DR4 (bouwplan 0.8.6): de mallen van de richels bij de hulpmiddelen (GV3)
    // MG4 (bouwplan 0.8.7): de magneten van de ladevangers erbij (gelijke magneten tellen op)
    ...(hulpmiddelen.length ? { hulpmiddelen } : {}),
    meldingen,
    modulair: mod.plan,
  };
}

/**
 * MG20 (bouwplan 0.8.7): de voorwand van de magneet is na een opening een of meer stukken. De magneten liggen in het stuk
 * dat hun middens bevat (bij een volle opening: de strook boven); de plaatsen blijven op de hele voorwand gemeten.
 */
function magneetInStuk(m: NonNullable<TemplateResultaat["magneet"]>, oud: Blok3D[], nieuw: Blok3D[]): NonNullable<TemplateResultaat["magneet"]> {
  if (nieuw.some((b) => b.id === m.wand)) return m;
  const wand = oud.find((b) => b.id === m.wand);
  if (!wand) return m;
  const stukken = nieuw.filter((b) => b.id.startsWith(`${m.wand}.`) || b.stuk === m.wand);
  const binnen = (b: Blok3D) => m.plaatsen.every((p) => wand.min[0] + p.x >= b.min[0] - EPS && wand.min[0] + p.x <= b.max[0] + EPS && wand.min[1] + p.y >= b.min[1] - EPS && wand.min[1] + p.y <= b.max[1] + EPS);
  // O-097-10 (0.9.7, stap C2; V811): de voorwand is één plaat in bolle stukken (V386: een opening met karton rondom) en de
  // magneten liggen elk in een ander stuk. Ligt elk paar helemaal op de plaat, dan telt het stuk met het eerste paar, zodat
  // de sluiting en de stap "magneten" de plaat vinden; het recept tekent de hele plaat. Past een paar niet (MG20: de melding
  // "magneet-opening"), dan blijft het zoals het was: geen stap
  const op = (b: Blok3D, x: number, y: number) => wand.min[0] + x >= b.min[0] - EPS && wand.min[0] + x <= b.max[0] + EPS && wand.min[1] + y >= b.min[1] - EPS && wand.min[1] + y <= b.max[1] + EPS;
  const plaat = stukken.filter((b) => b.stuk === m.wand);
  const heelOp = m.plaatsen.length > 0 && m.plaatsen.every((p) => [-1, 1].every((i) => [-1, 1].every((j) => plaat.some((b) => op(b, p.x + (i * m.l) / 2, p.y + (j * m.b) / 2)))));
  const stuk = stukken.find(binnen) ?? stukken.find((b) => b.id === `${m.wand}.boven`) ?? (heelOp ? plaat.find((b) => op(b, m.plaatsen[0]!.x, m.plaatsen[0]!.y)) : undefined);
  if (!stuk) return m;
  return { ...m, wand: stuk.id, wandOnder: r6(stuk.min[1] - wand.min[1]), wandLinks: r6(stuk.min[0] - wand.min[0]) };
}

/**
 * H28.12, PN2 (bouwplan 0.9, ronde 0.9.0; zoals MG20): de voorwand is na een opening een of meer stukken. De lus ligt in
 * het stuk dat het midden van elke lus bevat (bij een volle opening: de strook boven); de plaatsen blijven op de hele
 * voorwand gemeten (`lusLinks`).
 */
function sluitingInStuk(s: NonNullable<TemplateResultaat["sluiting"]>, oud: Blok3D[], nieuw: Blok3D[]): NonNullable<TemplateResultaat["sluiting"]> {
  if (nieuw.some((b) => b.id === s.lusOp)) return s;
  const wand = oud.find((b) => b.id === s.lusOp);
  const klep = oud.find((b) => b.id === s.penAan);
  if (!wand || !klep) return s;
  const stukken = nieuw.filter((b) => b.id.startsWith(`${s.lusOp}.`) || b.stuk === s.lusOp);
  // PN1: het midden van de lus ligt (vrije lengte − 12) onder de vrije rand van de klep
  const y = klep.min[1] - (s.vrijeLengte - 12);
  const binnen = (b: Blok3D) => s.posities.every((x) => wand.min[0] + x >= b.min[0] - EPS && wand.min[0] + x <= b.max[0] + EPS) && y >= b.min[1] - EPS && y <= b.max[1] + EPS;
  const stuk = stukken.find(binnen) ?? stukken.find((b) => b.id === `${s.lusOp}.boven`);
  if (!stuk) return s;
  return { ...s, lusOp: stuk.id, lusLinks: r6(stuk.min[0] - wand.min[0]) };
}

/** H1, bakBlokken: de wanden van de basisdoos per kant (staat in cellen.ts, ook voor het vrije gat). */
export { WAND };

/** MD15: de assen van een wandplaat: x vanaf de linkerrand van buiten gezien (voor: x min, achter: x max, links: achter (z min), rechts: voor (z max)), y vanaf de onderrand. */
export function wandAssen(kant: Kant): PlaatAssen {
  return kant === "voor" ? { u: 0, v: 1 } : kant === "achter" ? { u: 0, v: 1, uTegen: true } : kant === "links" ? { u: 2, v: 1 } : { u: 2, v: 1, uTegen: true };
}
/**
 * OP2, OP7 (stap I): de ruimte van een gedeeltelijke opening (gat of uitsparing) in de wereld: het gebied op de
 * omhulling van de blokken van haar wand (één plaat, OP7), door de hele dikte.
 */
export function openingRuimte(r: Pick<TemplateResultaat, "blokken">, op: Pick<WandOpening, "kant" | "gebied" | "gastheer">): { min: Vec3; max: Vec3 } | undefined {
  // LN1 (0.9.5): of de wand van een losse bak
  const id = op.gastheer?.blok ?? WAND[op.kant];
  const stukken = r.blokken.filter((b) => b.stuk === id);
  if (!op.gebied || stukken.length === 0) return undefined;
  const h = omhulling(stukken);
  const plaat: Blok3D = { ...stukken[0]!, id, min: h.min, max: h.max };
  const g = op.gebied;
  const [ruimte] = gatRuimte(plaat, [{ x: g.x0, y: g.y0, l: g.x1 - g.x0, b: g.y1 - g.y0 }], wandAssen(op.kant));
  return ruimte ? { min: ruimte.min, max: ruimte.max } : undefined;
}
const EPS = 1e-9;

/** V355: een veelhoek zonder dubbele punten, zonder heen-en-terug (spies) en zonder punten midden op een rechte zijde. */
function schoneVorm(punten: Punt2[]): Punt2[] {
  let v = [...punten];
  for (let wijziging = true; wijziging && v.length > 3; ) {
    wijziging = false;
    for (let i = 0; i < v.length; i++) {
      const [a, b, c] = [v[(i + v.length - 1) % v.length]!, v[i]!, v[(i + 1) % v.length]!];
      const kruis = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
      const gelijk = Math.abs(a[0] - b[0]) <= EPS && Math.abs(a[1] - b[1]) <= EPS;
      if (gelijk || Math.abs(kruis) <= EPS) {
        v.splice(i, 1);
        wijziging = true;
        break;
      }
    }
  }
  return v;
}
const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/**
 * H27, LC4, OP2, LC9 (bouwplan 0.8.6): de wanden van de basisdoos met een volle opening. De wandplaat (B of C) vervalt;
 * er komt een strook boven (WB) en, als de opening niet op de onderrand begint, een strook onder (WO), met dezelfde
 * lengte en dikte (zoals de voorwand boven van de romp, H11.4). Een strook met hoogte 0 vervalt. De bekleding van de doos
 * krijgt de opening (BK1); het binnenkruis heeft aan die kant geen arm (H2 punt 5).
 */
/**
 * LN2, V445, B4 (0.9.5): een losse bak met een lade (`naBak`) gaat eerst recht omhoog, met wat erin staat (lussen,
 * steunen, schotten, dekken; de lade gaat apart mee), tot zijn bodem LUCHT boven de rand van de doos hangt (zoals Uit
 * elkaar, MU9). Alleen dan; ná de lades in de lijst.
 */
function bakBewegingen(mod: { lades: Ladebeweging[]; blokken: Blok3D[]; plan: { bakken: BakSoort[] } }, wanden: Blok3D[]): Ladebeweging[] {
  const naar = [...new Set(mod.lades.flatMap((l) => (l.naBak ? [l.naBak] : [])))];
  if (naar.length === 0) return [];
  const ladeIds = new Set(mod.lades.filter((l) => l.naBak).flatMap((l) => l.blokken));
  const randDoos = Math.max(0, ...wanden.filter((b) => b.groep === "bak").map((b) => b.max[1]));
  return naar.flatMap((id) => {
    const bak = mod.plan.bakken.flatMap((b) => b.exemplaren).find((e) => `${BAK_BEWEGING}${e.pad}` === id);
    if (!bak) return [];
    const midden = (b: Blok3D, as: 0 | 2) => (b.min[as] + b.max[as]) / 2;
    const erin = (b: Blok3D) => midden(b, 0) > bak.min[0] && midden(b, 0) < bak.max[0] && midden(b, 2) > bak.min[2] && midden(b, 2) < bak.max[2] && b.min[1] >= bak.min[1] - 1e-6 && b.max[1] <= bak.max[1] + 1e-6;
    const blokken = mod.blokken.filter((b) => !ladeIds.has(b.id) && (inBak(b, bak) || erin(b))).map((b) => b.id);
    return [{ id, blokken, richting: [0, 1, 0] as Vec3, afstand: r6(randDoos - bak.min[1] + LUCHT), zonderLusje: true as const }];
  });
}

/** LN1, V444 (0.9.5): een opening in de wand van een losse bak: zijn vlak en dikte; de nummers van de stroken lopen door na die van de doos; `nieuw` verzamelt de vervangen blokken. */
interface OpeningGast {
  vlak: string;
  dikte: number;
  nr: { WB: number; WO: number; WU: number; WG: number };
  nieuw: Map<string, string[]>;
}

function metOpeningen(basis: Pick<TemplateResultaat, "karton" | "blokken" | "bekleding">, alle: WandOpening[], t: number, gast?: OpeningGast, nrIn?: OpeningGast["nr"], losseRomp = false): Pick<TemplateResultaat, "karton" | "blokken" | "bekleding"> {
  if (alle.length === 0) return basis;
  // LN1, V444 (0.9.5): in een losse bak het blok van zijn wand, zijn bekledingsvlakken en zijn dikte; anders de doos
  const wandVan = (o: WandOpening) => o.gastheer?.blok ?? WAND[o.kant];
  const vlakId = gast?.vlak ?? "bak";
  if (gast) t = gast.dikte;
  const openingen = alle.filter((o) => !o.gebied || o.soort === "vol");
  const delen = alle.filter((o) => o.gebied && o.soort !== "vol");
  // LN1: de bekleding van een bak geldt voor al zijn exemplaren: elke opening één keer
  const uniek = <T extends WandOpening>(l: T[]) => (gast ? l.filter((o, i) => l.findIndex((x) => x.kant === o.kant && x.z0 === o.z0 && x.z1 === o.z1 && JSON.stringify(x.gebied) === JSON.stringify(o.gebied)) === i) : l);
  const karton = basis.karton.map((x) => ({ ...x }));
  let blokken = [...basis.blokken];
  const nieuw = gast?.nieuw ?? new Map<string, string[]>();
  const codes = new Map<string, string>();
  const nr = gast?.nr ?? nrIn ?? { WB: 0, WO: 0, WU: 0, WG: 0 };
  // OP4, OP7 (stap I): een wand met een gedeeltelijke opening is één plaat met de uitsparingen of gaten (een eigen
  // code, de omvattende rechthoek van B of C); in 3D blokken zonder naad (`stuk`)
  for (const id of [...new Set(delen.map(wandVan))]) {
    const kant = delen.find((o) => wandVan(o) === id)!.kant;
    const wand = blokken.find((b) => b.id === id);
    const regel = wand && karton.find((x) => x.code === wand.code);
    if (!wand || !regel) continue;
    regel.aantal -= 1;
    const L = regel.lengte;
    const H = regel.breedte;
    // DT4, N54 (stap J): het gat van een deurtje kent zijn scharnierzijde (geen flap van het papier)
    const gaten = delen
      .filter((o) => wandVan(o) === id)
      .sort((a, b) => a.gebied!.x0 - b.gebied!.x0)
      .map((o): Gat => ({ x: o.gebied!.x0, y: o.gebied!.y0, l: r6(o.gebied!.x1 - o.gebied!.x0), b: r6(o.gebied!.y1 - o.gebied!.y0), ...(o.scharnier ? { zonderFlap: o.scharnier } : {}) }));
    const rand = (g: (typeof gaten)[number]) => g.y <= EPS || g.y + g.b >= H - EPS;
    const uitsparingen = gaten.filter(rand);
    const echt = gaten.filter((g) => !rand(g));
    // OP1, MD14: een uitsparing staat in de vorm van de plaat (onderrand van links naar rechts, bovenrand terug)
    const onder = uitsparingen.filter((g) => g.y <= EPS).flatMap((g): Punt2[] => [[g.x, 0], [g.x, g.b], [g.x + g.l, g.b], [g.x + g.l, 0]]);
    const boven = uitsparingen.filter((g) => g.y > EPS).reverse().flatMap((g): Punt2[] => [[g.x + g.l, H], [g.x + g.l, g.y], [g.x, g.y], [g.x, H]]);
    const ruw: Punt2[] | undefined = uitsparingen.length ? [[0, 0], ...onder, [L, 0], [L, H], ...boven, [0, H]] : undefined;
    // V355: een uitsparing tot het eind van de wand (de lage wand van een schuifdeksel) geeft dubbele en
    // overbodige punten; alleen dan wordt de vorm opgeruimd (G22)
    const totEind = uitsparingen.some((g) => g.x <= EPS || g.x + g.l >= L - EPS);
    const vorm = ruw && totEind ? schoneVorm(ruw) : ruw;
    const soort = echt.length ? "WG" : "WU";
    const maat = `${soort}|${L}|${H}|${gaten.map((g) => `${g.x},${g.y},${g.l},${g.b}${g.zonderFlap ? `,${g.zonderFlap}` : ""}`).join(";")}`;
    if (!codes.has(maat)) {
      const code = `${soort}${++nr[soort]}`;
      codes.set(maat, code);
      karton.push({ ...regel, code, aantal: 0, ...(vorm ? { vorm } : {}), ...(echt.length ? { gaten: echt } : {}), ...(uitsparingen.length ? { uitsparingen } : {}) });
    }
    const code = codes.get(maat)!;
    karton.find((x) => x.code === code)!.aantal += 1;
    const stukken = gatBlokken({ ...wand, code }, gaten, wandAssen(kant));
    blokken = blokken.flatMap((b) => (b.id === id ? stukken : [b]));
    nieuw.set(id, stukken.map((b) => b.id));
  }
  const spiegels: Bekledingsvlak[] = [];
  for (const op of openingen) {
    const id = wandVan(op);
    const wand = blokken.find((b) => b.id === id);
    if (!wand) continue;
    // de plaat B of C: één minder in de stuklijst
    const regel = karton.find((x) => x.code === wand.code);
    if (regel) regel.aantal -= 1;
    // MG20 (bouwplan 0.8.7): de inkepingen van de magneten in deze wand gaan naar de strook boven (de opening ligt eronder)
    const inkepingen = (regel?.inkepingen ?? []).filter((k) => k.blok === id);
    if (regel && inkepingen.length) {
      const rest = regel.inkepingen!.filter((k) => k.blok !== id);
      if (rest.length) regel.inkepingen = rest;
      else delete regel.inkepingen;
    }
    const stroken: Blok3D[] = [];
    for (const [soort, h, y0] of [["WO", op.strookOnder, wand.min[1]], ["WB", op.strookBoven, wand.max[1] - op.strookBoven]] as const) {
      if (h <= 0) continue;
      // MG9: zonder blok, want de strook heeft een eigen code (de inkepingen zitten in de sleutel); het snijplan zoekt op het label
      const eigen = soort === "WB" ? inkepingen.map(({ blok: _b, ...k }) => ({ ...k, y: r6(k.y - (op.wand.hoogte - h)) })) : [];
      const maat = `${soort}|${op.wand.lengte}|${h}${eigen.length ? `|${eigen.map((k) => `${k.x},${k.y}`).join(";")}` : ""}`;
      if (!codes.has(maat)) {
        const code = `${soort}${++nr[soort]}`;
        codes.set(maat, code);
        karton.push({ ...plaat(code, op.wand.lengte, h, "overig"), aantal: 0, ...(eigen.length ? { inkepingen: eigen } : {}) });
      }
      const code = codes.get(maat)!;
      karton.find((x) => x.code === code)!.aantal += 1;
      const sid = `${id}.${soort === "WB" ? "boven" : "onder"}`;
      stroken.push({ ...wand, id: sid, code, min: [wand.min[0], y0, wand.min[2]], max: [wand.max[0], y0 + h, wand.max[2]] });
      // besluit V55 (stap I): een spiegel van binnenpapier op de binnenkant van de strook, 2 van de randen (H2.1), om de
      // rand bij de opening geslagen (t). De binnenkant van een lange wand (B) ligt tussen de zijwanden; die van de
      // strook onder begint op de bodem (t boven de onderrand)
      const lengte = op.wand.lengte - (op.kant === "voor" || op.kant === "achter" ? 2 * t : 0) - 4;
      const hoogte = soort === "WB" ? h - 2 : h - t - 2;
      // Slot van stap G (0.9.5, controle D; V55): "binnen" van één strook heeft geen midden van de doos; bij links en
      // achter lag de spiegel aan de buitenkant. O-095-26 (0.9.7, stap C2; V797): het vlak noemt daar in elke doos zijn zijde
      const binnenkant = op.kant === "links" ? ("rechts" as const) : op.kant === "achter" ? ("voor" as const) : undefined;
      if (lengte > 0 && hoogte > 0) {
        spiegels.push(
          vlak(`spiegel.strook.${gast ? `${id}.` : ""}${op.kant}.${soort === "WB" ? "boven" : "onder"}.binnen`, "binnen", "vrij-plaat", { Lo: lengte, Wo: t, Ho: hoogte }, [{ id: sid, zijde: "binnen", ...(binnenkant ? { alleen: [binnenkant] } : {}) }], "spiegelStrook", {
            extra: { plaat: { lengte, breedte: hoogte, omslag: 0, inslag: { rand: soort === "WB" ? "onder" : "boven", maat: t } } },
          }),
        );
      }
    }
    blokken = blokken.flatMap((b) => (b.id === id ? stroken : [b]));
    nieuw.set(id, stroken.map((b) => b.id));
  }
  const vervang = (ids: Blokzijde[]) => ids.flatMap((b) => (nieuw.has(b.id) ? nieuw.get(b.id)!.map((x) => ({ ...b, id: x })) : [b]));
  const open = [...new Set(openingen.map((o) => o.kant))];
  const openWand = new Set(openingen.map(wandVan));
  const heleWand = (o: WandOpening) => o.z0 === 0 && o.z1 >= o.wand.hoogte - 1e-6;
  const eenWeg = uniek(openingen).filter(heleWand).length === 1;
  const bekleding = basis.bekleding.map((v): Bekledingsvlak => {
    if (v.id === `${vlakId}.buiten`) {
      const w = v.extra?.wanden;
      return {
        ...v,
        blokken: vervang(v.blokken),
        // BK1: de opening krijgt de omslag naar binnen, zoals een bovenrand
        // V276, O-096-35 (0.9.7, stap C1; V662, V664, V670): loopt de opening van de onderrand tot de bovenrand, dan ontbreekt die
        // wand (`weg`) en is het buitenvel de strook om de drie andere wanden (27.29, V499), ook in een doos met één romp
        // (V605 omgedraaid). Ontbreken er twee wanden zonder lades boven elkaar, dan blijft het vel zoals het was (`eenWeg`)
        openingen: [...(v.openingen ?? []), ...uniek(openingen).map((o) => ({ wand: o.kant, z0: o.z0, z1: o.z1, ...((o.lades || losseRomp || eenWeg) && heleWand(o) ? { weg: true as const } : {}) })), ...uniek(delen).map((o) => opBuitenmaat(o, t))],
        ...(w ? { extra: { ...v.extra, wanden: Object.fromEntries(Object.entries(w).map(([k, x]) => [k, nieuw.has(x) && !openingen.some((o) => wandVan(o) === x) ? x : (nieuw.get(x)?.at(-1) ?? x)])) as typeof w } } : {}),
      };
    }
    // H2 punt 5: het binnenkruis zonder arm aan de kant van elke opening; de stroken van die wand liggen dan niet onder
    // het vel (BC19)
    // V93 (stap I): bij een gedeeltelijke opening houdt het kruis zijn arm; het binnenpapier wordt na het drogen gelijk
    // met de rand van de opening afgesneden
    if (v.id === `${vlakId}.binnen`) {
      const met = delen.length ? { openingen: [...(v.openingen ?? []), ...uniek(delen).map((o) => opBuitenmaat(o, t))] } : {};
      if (open.length === 0) return { ...v, blokken: vervang(v.blokken), ...met };
      return { ...v, blokken: vervang(v.blokken.filter((b) => !openWand.has(b.id))), ...met, extra: { ...v.extra, zonderArm: open.length === 1 ? open[0]! : open } };
    }
    return { ...v, blokken: vervang(v.blokken) };
  });
  return { karton: karton.filter((x) => x.aantal > 0), blokken, bekleding: [...bekleding, ...spiegels] };
}

/**
 * LO1 (0.9.6, stap F; V623): een romp van de ladetoren waarvan de voorwand een volle opening voor lades is (LC4). De wanden
 * C lopen door tot de voorrand (t langer): zij stonden 2 achter het vlak van de wand die er niet is, en dicht bleef daar
 * tussen de rompen 2t open. (a) De voorwand ontbreekt helemaal (`weg`): ook de bodem A is t dieper; het vel om de drie
 * wanden en het binnenvel volgen (de maat van de bak is dan t dieper, 27.29). (b) Er blijft een strook boven of onder de
 * opening (WB, WO): zij komt tussen de wanden C (2t korter); de buitenmaat en de vellen blijven gelijk.
 */
function wandenTotVoorrand(w: Pick<TemplateResultaat, "karton" | "blokken" | "bekleding">, openingen: readonly WandOpening[], t: number): Pick<TemplateResultaat, "karton" | "blokken" | "bekleding"> {
  if (!openingen.some((o) => o.kant === "voor" && (!o.gebied || o.soort === "vol"))) return w;
  const weg = !!w.bekleding.find((v) => v.id === "bak.buiten")?.openingen?.some((o) => o.weg && o.wand === "voor");
  const [A, C, B] = [w.blokken.find((b) => b.id === "A"), w.blokken.find((b) => b.id === WAND.links), w.blokken.filter((b) => b.id.startsWith(`${WAND.voor}.`))];
  // (staat er nog iets anders van de voorwand, een wand met een gat ernaast, dan blijven de wanden C zoals zij waren)
  if (!A || !C || w.blokken.some((b) => (b.id === WAND.voor || b.stuk === WAND.voor) && !B.includes(b))) return w;
  const strook = new Set(B.map((b) => b.code));
  const blok = (b: Blok3D): Blok3D => {
    if (b.id === WAND.links || b.id === WAND.rechts || (weg && b.id === "A")) return { ...b, max: [b.max[0], b.max[1], r6(b.max[2] + t)] };
    return B.includes(b) ? { ...b, min: [r6(b.min[0] + t), b.min[1], b.min[2]], max: [r6(b.max[0] - t), b.max[1], b.max[2]] } : b;
  };
  return {
    // C = Wi × (Hi + t) en A = Li × Wi (H11.1): langs de diepte t erbij; WB en WO: hun lengte 2t minder
    karton: w.karton.map((k) => (k.code === C.code ? { ...k, lengte: r6(k.lengte + t) } : weg && k.code === A.code ? { ...k, breedte: r6(k.breedte + t) } : strook.has(k.code) ? { ...k, lengte: r6(k.lengte - 2 * t) } : k)),
    blokken: w.blokken.map(blok),
    bekleding: weg ? w.bekleding.map((v) => (v.id === "bak.buiten" || v.id === "bak.binnen" ? { ...v, maat: { ...v.maat, Wo: r6(v.maat.Wo + t) }, ...(v.openingen ? { openingen: v.openingen.map((x) => (x.weg ? { ...x, door: true as const } : x)) } : {}) } : v)) : w.bekleding,
  };
}

/**
 * H27.25, DH2 (V332): een schot met het gat van een deurtje is een eigen plaat (code SG1 …, de maat van het schot met
 * het gat, zonder flap aan de scharnierzijde); in 3D blokken zonder naad (OP7, `stuk` = het schot). Het schotpapier
 * blijft even groot: het gaat over de opening en wordt na het drogen in de opening ingesneden en omgeslagen (zoals BK1).
 */
function metSchotOpeningen(w: Pick<TemplateResultaat, "karton" | "blokken" | "bekleding">, ops: readonly SchotOpening[]): Pick<TemplateResultaat, "karton" | "blokken" | "bekleding"> {
  if (ops.length === 0) return w;
  const karton = w.karton.map((x) => ({ ...x }));
  let blokken = [...w.blokken];
  let bekleding = [...w.bekleding];
  const codes = new Map<string, string>();
  for (const op of ops) {
    const sb = blokken.find((b) => b.id === op.schot);
    const regel = sb && karton.find((x) => x.code === sb.code);
    if (!sb || !regel) continue;
    regel.aantal -= 1;
    const g = op.gebied;
    const gat: Gat = { x: g.x0, y: g.y0, l: r6(g.x1 - g.x0), b: r6(g.y1 - g.y0), zonderFlap: op.scharnier };
    const maat = `${regel.code}|${regel.lengte}|${regel.breedte}|${gat.x},${gat.y},${gat.l},${gat.b},${op.scharnier}`;
    if (!codes.has(maat)) {
      const code = `SG${codes.size + 1}`;
      codes.set(maat, code);
      karton.push({ ...regel, code, aantal: 0, gaten: [gat] });
    }
    const code = codes.get(maat)!;
    karton.find((x) => x.code === code)!.aantal += 1;
    const stukken = gatBlokken({ ...sb, code }, [gat], wandAssen(op.kant));
    blokken = blokken.flatMap((b) => (b.id === sb.id ? stukken : [b]));
    bekleding = bekleding.map((v) => {
      if (!v.blokken.some((b) => b.id === sb.id)) return v;
      const schotten = v.extra?.schotten?.flatMap((x) => (x.code === regel.code ? [{ ...x, aantal: x.aantal - 1 }, { ...x, code, aantal: 1 }] : [x])).filter((x) => x.aantal > 0);
      return { ...v, blokken: v.blokken.flatMap((b) => (b.id === sb.id ? stukken.map((x) => ({ ...b, id: x.id })) : [b])), ...(schotten ? { extra: { ...v.extra, schotten: voegPapierSamen(schotten) } } : {}) };
    });
  }
  return { karton: karton.filter((x) => x.aantal > 0), blokken, bekleding };
}

/**
 * H27.27, VV4, VV5, V386 (0.9.4): een wand (B of C) of een schot (SK, SL) met vrije gaten is een eigen plaat: WG# (Wand
 * met gat, zoals OP4) of SO# (Schot met gat), de maat van de plaat met de gaten (Gat.vorm en Gat.omtrek). In 3D bolle
 * stukken zonder naad (`vrijGatBlokken`, `stuk` = de plaat). De bekleding van de doos krijgt de opening met haar vorm
 * (VV3: bak.buiten; V93: bak.binnen wordt gelijk met de rand gesneden); het schotpapier blijft even groot (zoals DH2).
 * Zonder vrije gaten verandert er niets (G22). Een plaat die al stukken of een eigen vorm heeft, slaat de kern over (de
 * kaders gatDeur en gatVorm weigeren dat vooraf).
 */
function metVrijeGaten(w: Pick<TemplateResultaat, "karton" | "blokken" | "bekleding">, gaten: readonly VrijGatPlan[], t: number): Pick<TemplateResultaat, "karton" | "blokken" | "bekleding"> {
  if (gaten.length === 0) return w;
  const karton = w.karton.map((x) => ({ ...x }));
  let blokken = [...w.blokken];
  let bekleding = [...w.bekleding];
  const codes = new Map<string, string>();
  const nr = { WG: Math.max(0, ...karton.map((k) => /^WG(\d+)$/.exec(k.code)).filter((x) => x).map((x) => Number(x![1]))), SO: 0 };
  for (const id of [...new Set(gaten.map((g) => g.plaat))]) {
    const hier = gaten.filter((g) => g.plaat === id);
    const sb = blokken.find((b) => b.id === id);
    const regel = sb && karton.find((x) => x.code === sb.code);
    if (!sb || !regel || sb.prisma || sb.vorm) continue;
    const schot = !!hier[0]!.schot;
    const kant = hier[0]!.kant;
    regel.aantal -= 1;
    // MG20 (zoals metOpeningen): de inkepingen van de magneten in deze plaat gaan mee naar de nieuwe plaat (zonder blok:
    // die heeft een eigen code, de inkepingen zitten in de sleutel); de oude regel houdt alleen die van zijn andere blokken
    const inkepingen = (regel.inkepingen ?? []).filter((k) => k.blok === id);
    if (inkepingen.length) {
      const rest = regel.inkepingen!.filter((k) => k.blok !== id);
      if (rest.length) regel.inkepingen = rest;
      else delete regel.inkepingen;
    }
    const eigen = inkepingen.map(({ blok: _b, ...k }) => k);
    const lijst = hier.map((g) => g.gat).sort((a, b) => a.x - b.x || a.y - b.y);
    const soort = schot ? "SO" : "WG";
    const maat = `${soort}|${regel.code}|${regel.lengte}|${regel.breedte}|${JSON.stringify(lijst.map((g) => [g.x, g.y, g.l, g.b, g.vorm]))}|${JSON.stringify(eigen)}`;
    if (!codes.has(maat)) {
      const code = `${soort}${++nr[soort]}`;
      codes.set(maat, code);
      const { inkepingen: _i, ...zonder } = regel;
      karton.push({ ...zonder, code, aantal: 0, gaten: lijst, ...(eigen.length ? { inkepingen: eigen } : {}) });
    }
    const code = codes.get(maat)!;
    karton.find((x) => x.code === code)!.aantal += 1;
    // V380: een wand van buiten gezien (MD15); een schot langs x van voor, langs z van links
    const assen: PlaatAssen = schot ? (sb.max[0] - sb.min[0] >= sb.max[2] - sb.min[2] ? { u: 0, v: 1 } : { u: 2, v: 1 }) : wandAssen(kant);
    const stukken = vrijGatBlokken({ ...sb, code }, lijst, assen);
    blokken = blokken.flatMap((b) => (b.id === id ? stukken : [b]));
    const ids = (z: Blokzijde) => stukken.map((x) => ({ ...z, id: x.id }));
    // het grootste stuk staat voor de wand (extra.wanden van bak.buiten)
    const grootste = [...stukken].sort((a, b) => volume(b) - volume(a))[0]!.id;
    // MD15, opBuitenmaat: links en rechts liggen tussen B, dus t verder in het buitenvel
    const d = kant === "links" || kant === "rechts" ? t : 0;
    const openingen = schot ? [] : lijst.map((g) => ({ wand: kant, z0: g.y, z1: r6(g.y + g.b), x0: r6(g.x + d), x1: r6(g.x + g.l + d), vorm: { ...g.vorm!, x: r6(g.vorm!.x + d) } }));
    bekleding = bekleding.map((v) => {
      if (!v.blokken.some((b) => b.id === id)) return v;
      const blk = v.blokken.flatMap((b) => (b.id === id ? ids(b) : [b]));
      if (schot) {
        const schotten = v.extra?.schotten?.flatMap((x) => (x.code === regel.code ? [{ ...x, aantal: x.aantal - 1 }, { ...x, code, aantal: 1 }] : [x])).filter((x) => x.aantal > 0);
        return { ...v, blokken: blk, ...(schotten ? { extra: { ...v.extra, schotten: voegPapierSamen(schotten) } } : {}) };
      }
      const wnd = v.id === "bak.buiten" ? v.extra?.wanden : undefined;
      return {
        ...v,
        blokken: blk,
        ...(v.id === "bak.buiten" || v.id === "bak.binnen" ? { openingen: [...(v.openingen ?? []), ...openingen] } : {}),
        ...(wnd ? { extra: { ...v.extra, wanden: Object.fromEntries(Object.entries(wnd).map(([k, x]) => [k, x === id ? grootste : x])) as typeof wnd } } : {}),
      };
    });
  }
  return { karton: karton.filter((x) => x.aantal > 0), blokken, bekleding };
}

const volume = (b: Blok3D) => (b.max[0] - b.min[0]) * (b.max[1] - b.min[1]) * (b.max[2] - b.min[2]);

/** Gelijk schotpapier (code en maat) samen tellen. */
function voegPapierSamen<T extends { code: string; lengte: number; breedte: number; aantal: number }>(xs: T[]): T[] {
  const uit: T[] = [];
  for (const x of xs) {
    const y = uit.find((z) => z.code === x.code && z.lengte === x.lengte && z.breedte === x.breedte);
    if (y) y.aantal += x.aantal;
    else uit.push({ ...x });
  }
  return uit;
}

/**
 * DT4 (stap J): een strook linnen aan een wandplaat met een gat ligt op één stuk van die plaat (OP7, `gatBlokken`): de
 * plaat en de helft van de strook op de wand volgen dat stuk (het stuk waarin het midden van de helft ligt).
 */
function opStuk(s: LinnenScharnier, blokken: readonly Blok3D[]): LinnenScharnier {
  const ids = new Set(blokken.map((b) => b.id));
  const stukVan = (id: string, helft: Blok3D): string => {
    if (ids.has(id)) return id;
    const m = [0, 1, 2].map((i) => (helft.min[i]! + helft.max[i]!) / 2);
    const stukken = blokken.filter((b) => b.stuk === id);
    // het stuk dat het midden van de helft bevat (of er het dichtst bij ligt: de strook ligt op het karton)
    const afstand = (b: Blok3D) => [0, 1, 2].reduce((som, i) => som + Math.max(0, b.min[i]! - m[i]!, m[i]! - b.max[i]!) ** 2, 0);
    return [...stukken].sort((a, b) => afstand(a) - afstand(b))[0]?.id ?? id;
  };
  const platen = s.platen.map((p, i) => stukVan(p, s.stroken[i] ?? s.stroken[0])) as [string, string];
  const stroken = s.stroken.map((b) => (b.volgt && !ids.has(b.volgt) ? { ...b, volgt: stukVan(b.volgt, b) } : b)) as [Blok3D, Blok3D];
  return { ...s, platen, stroken };
}

/** BK1, MD15 (stap I): de opening op de buitenmaat van de wand: links en rechts liggen tussen B, dus t verder. */
function opBuitenmaat(o: WandOpening, t: number): { wand: Kant; z0: number; z1: number; x0: number; x1: number; zonderFlap?: DeurScharnier } {
  const d = o.kant === "links" || o.kant === "rechts" ? t : 0;
  return { wand: o.kant, z0: o.gebied!.y0, z1: o.gebied!.y1, x0: r6(o.gebied!.x0 + d), x1: r6(o.gebied!.x1 + d), ...(o.scharnier ? { zonderFlap: o.scharnier } : {}) };
}

/** OD4, AR2: de onderdelen en samenvoegingen: die van de basisdoos (O1 of O2), en daarna die van de modules (stap G). */
function bouwplan(r: TemplateResultaat, bekleding: Parameters<TemplateInfo["bouwplan"]>[1]): Bouwplan {
  // de basisdoos is te herkennen aan zijn kast (O2) of het ontbreken ervan (O1). RP2 (V517): het resultaat draagt de
  // basis niet; de eerste basis van de tabel met (of zonder) kast geeft het bouwplan (bak: O1; scharnier: O2; de
  // Magneetdoos heeft hetzelfde bouwplan als O2)
  // LO1 (0.9.6): de ladetoren heeft zijn eigen plan (het resultaat draagt het)
  if (r.modulair?.ladetoren) return ladetorenBouwplan(r);
  // ZN1 (0.9.6): ook de zwenkniveaus, als de bakken gebouwd zijn (anders staat er een gewone doos)
  if (r.modulair?.zwenk?.bakken.length) return zwenkBouwplan(r);
  const metKast = r.blokken.some((b) => b.groep === "kast");
  // TO1 (0.9.6): de toren is te herkennen aan zijn lagen (H17)
  const metLagen = !!r.lagen;
  const basis = TEMPLATE_VAN[BASIS[BASISSEN.find((b) => BASIS[b].kast === metKast && (BASIS[b].rompen === "lagen") === metLagen)!].template];
  // TO1, RP5 (0.9.6, stap C deel 3): een toren met inhoud: de onderdelen van de Bakkentoren en de bakken met inhoud
  if (r.modulair?.toren) return torenBouwplan(r, basis.bouwplan(r, bekleding));
  // MR21, MR23, MR24: daarna de steunen en de losse bakken
  return modulesBouwplan(r, basis.bouwplan(r, bekleding));
}

/** MU12: de kaarten van de groep Modulair: Lege basisdoos, Naaidoos en Schrijfdoos; MU26 (bouwplan 0.8.6): Sieradendoos en Theedoos. */
const presets: Preset[] = [
  ...Object.entries(VOORBEELDEN)
    .filter(([, v]) => v.kaart)
    .map(([id, v]) => ({ id, parameters: { ...v.invoer }, modulair: v.modulair, ...("sluiting" in v && v.sluiting ? { sluiting: v.sluiting } : {}), ...("tegenkasjeren" in v && v.tegenkasjeren ? { tegenkasjeren: v.tegenkasjeren } : {}) })),
  // MT55, 27.31 (0.9.6): de vier kaarten van de nieuwe vormen; TO1: de invoer van een toren is die van H17.2 (geen Li, Wi, Hi)
  ...Object.entries<VoorbeeldVorm>(VOORBEELDEN_VORMEN).map(([id, v]): Preset => ({ id, parameters: { ...v.invoer }, modulair: v.modulair, ...(BASIS[v.modulair.basis].invoer === "toren" ? { heleInvoer: true as const } : {}) })),
];

export const MODULAIR: TemplateInfo = {
  id: "modulair",
  // H27, MA1: invoer Li, Wi, Hi; standaard de Lege basisdoos
  invoer: { ...VOORBEELDEN.leeg.invoer },
  // MK10: hs (H11.2), hd (MR15), uk en g (H11.3) zijn vrij te geven
  afgeleid: ["hs", "hd", "uk", "g"],
  // MA7: de vakindeling staat in de boom (`modulair.ruimte`), niet in `segmenten`
  segmenten: {},
  presets,
  bereken,
  bouwplan,
};
