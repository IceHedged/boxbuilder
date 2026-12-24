// H27, 27.31 EG1–EG3 (V533–V535; bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap C): de eigen modules.
// EG1: één cel van een ontwerp bewaren als module (wat mee gaat en wat niet). EG2: een module in een lege cel zetten: de
// bestaande gereedschappen worden nagespeeld op een kopie (`pasToe`, MR22), zodat alle kaders en weigeringen van H27
// gelden; één weigering weigert de hele module. EG3: de bibliotheek `modules.json` met een versienummer: lezen (een
// module die niet te lezen is, wordt overgeslagen en blijft in het bestand), schrijven, export en import.
// Zuivere functies: geen DOM, geen bestanden (lezen en schrijven: src/boxbuilder/ui/modulesopslag.ts).
import { z } from "zod";
import { celSchema, onbekendeVelden, papiersoortSchema } from "../bestand";
import type { Ontwerp, Papiersoort, Vakindeling } from "../ontwerp";
import { STANDAARD_VOUWKARTON, STANDAARD_VOUWKARTON_EN } from "../vouwkarton";
import { bakGreep, bakIn, celOp, deurIn, inzetIn, ladeIn, plateauIn, STANDAARD_MODULAIR, type Dek, type Niveau, type Ruimte } from "./boom";
import { cellenVan } from "./cellen";
import { isWeigering, pasToe, type Gereedschap, type Weigering } from "./gereedschap";
import { inRomp } from "./rompen";

/** EG3 (V535): het versienummer van `modules.json`. */
export const MODULE_VERSIE = 1;

/** EG3, PB2: de plaats van de bibliotheek, onder Documenten: `Documenten\Bound\Boxbuilder\Modules\modules.json`. */
export const MODULE_MAP = ["Bound", "Boxbuilder", "Modules"] as const;
export const MODULE_BESTAND = "modules.json";

/** EG1: de langste naam van een module. */
export const MODULE_NAAM_MAX = 80;

/**
 * EG1 (V533): wat van een cel mee gaat: de module (losse bak, lade, inzet, plateau), het dek, het deurtje, de eigen
 * ruimte met alles erin en de vrije gaten. De eigen dikten, de vulling van een dek (SI1), het etiketvak van een lade
 * (SI3) en het voorwerp van een uitsnede zijn velden van die delen. Niet: de hoogte en de drager van het niveau en het
 * etiketvak op een wand van het vak (die horen bij het vak).
 */
export type ModuleCel = Pick<Niveau, "module" | "dek" | "deur" | "ruimte" | "gaten">;

/** EG1: een eigen module: één cel met haar inhoud, haar naam en de netto maat van haar cel. */
export interface EigenModule {
  /** Uniek in de bibliotheek; blijft gelijk na hernoemen. */
  id: string;
  naam: string;
  /** EG1: de netto maat van de cel waar de module uit komt (lengte × breedte × hoogte, mm). */
  maat: { lengte: number; breedte: number; hoogte: number };
  cel: ModuleCel;
  /** EG1: een kopie van het vouwkarton van elke inzet met een eigen materiaal (MD21); ontbreekt = geen. */
  vouwkarton?: Papiersoort[];
}

/** EG1: wat bij het bewaren niet mee gaat (`moduleNietMee`); de tekst per deel staat in nl.json en en.json (`moduleNietMee.<deel>`). */
export type NietMee = "hoogte" | "drager" | "etiketvak" | "papier" | "looprichting" | "tegenkasjeren" | "voorwerp" | "voorwerpMaat";
export const NIET_MEE: readonly NietMee[] = ["hoogte", "drager", "etiketvak", "papier", "looprichting", "tegenkasjeren", "voorwerp", "voorwerpMaat"];

/** Een melding van de eigen modules: de code (de sleutel `melding.<code>`) en haar waarden. */
export interface ModuleMelding {
  code: "moduleNietMee" | "moduleNietGelezen" | "onbekend-veld";
  waarden?: Record<string, string | number>;
  /** EG1: de delen die niet mee gaan, in de volgorde van NIET_MEE (alleen bij `moduleNietMee`). */
  delen?: NietMee[];
}

const weiger = (code: string, waarden?: Weigering["waarden"]): Weigering => ({ reden: `weiger.${code}.reden`, remedie: `weiger.${code}.remedie`, ...(waarden ? { waarden } : {}) });
/** Een kopie zonder gedeelde objecten (ook van een reactief ontwerp van de UI: geen structuredClone). */
const kopie = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
const r6 = (x: number) => Math.round(x * 1e6) / 1e6;

/** De cel op een pad in een ontwerp met één of meer rompen (RP1): het niveau en het ontwerp gezien vanuit haar romp. */
function celIn(o: Ontwerp, pad: string) {
  const r = inRomp(o, pad);
  if (!r) return undefined;
  const cel = celOp(r.ontwerp.modulair ?? STANDAARD_MODULAIR, r.pad);
  return cel ? { cel, romp: r } : undefined;
}

/** EG1: het deel van een niveau dat mee gaat (een kopie); de velden in een vaste volgorde. */
export function moduleCel(n: Niveau): ModuleCel {
  const uit: ModuleCel = {};
  if (n.module) uit.module = kopie(n.module);
  if (n.dek) uit.dek = kopie(n.dek);
  if (n.deur) uit.deur = kopie(n.deur);
  if (n.ruimte) uit.ruimte = kopie(n.ruimte);
  if (n.gaten?.length) uit.gaten = kopie(n.gaten);
  // EG1: het etiketvak op een wand hoort bij het vak (de wand van de doos), op elke diepte
  for (const r of ruimtesIn(uit)) for (const niveaus of Object.values(r.inhoud)) for (const x of niveaus) delete x.etiketvak;
  return uit;
}

/** EG2: een cel zonder module, dek, deurtje, eigen ruimte en gaten is leeg. */
export const celLeeg = (n: Niveau): boolean => !n.module && !n.dek && !n.deur && !n.ruimte && !(n.gaten?.length);

/** De ruimte ín een cel van een module: haar eigen ruimte, of die van haar losse bak of lade. */
const ruimteVan = (c: ModuleCel): Ruimte | undefined => c.ruimte ?? bakIn(c)?.ruimte ?? ladeIn(c)?.ruimte;

/** Alle ruimtes in een cel, van buiten naar binnen. */
function ruimtesIn(c: ModuleCel): Ruimte[] {
  const r = ruimteVan(c);
  return r ? [r, ...Object.values(r.inhoud).flatMap((niveaus) => niveaus.flatMap((n) => ruimtesIn(n)))] : [];
}

/** Alle cellen van een module: de cel zelf en elke cel in haar ruimtes. */
function cellenIn(c: ModuleCel): ModuleCel[] {
  return [c, ...ruimtesIn(c).flatMap((r) => Object.values(r.inhoud).flat())];
}

/** EG3: een nieuw id dat nog niet in de bibliotheek staat: module-1, module-2 … (geen klok: de kern blijft zuiver). */
export function nieuweModuleId(bestaand: readonly string[]): string {
  let i = 1;
  while (bestaand.includes(`module-${i}`)) i++;
  return `module-${i}`;
}

/**
 * 27.31, EG1 (V533): bewaart de cel op `pad` als module met de naam `naam`. Mee gaan: de module, het dek, het deurtje, de
 * gaten, de eigen ruimte met alles erin, het voorwerp van een uitsnede, de eigen dikten, de vulling van een dek, het
 * etiketvak van een lade en een kopie van het vouwkarton van een inzet. Niet mee: de hoogte en de drager van het niveau,
 * het etiketvak op een wand van het vak, het papier, de looprichting, het tegenkasjeren, het voorwerp van het vak en de
 * keuze "de maat van het voorwerp"; de melding `moduleNietMee` noemt wat in dit ontwerp niet meegaat. De module onthoudt
 * de netto maat van haar cel. Het ontwerp verandert niet. Een lege cel (`moduleLeeg`) of een lege naam (`moduleNaam`):
 * een weigering.
 */
export function bewaarAlsModule(o: Ontwerp, pad: string, naam: string, bestaand: readonly string[] = []): { module: EigenModule; meldingen: ModuleMelding[] } | Weigering {
  const gevonden = celIn(o, pad);
  if (!gevonden) return weiger("cel");
  const { cel, romp } = gevonden;
  const schoon = naam.trim();
  if (schoon === "" || schoon.length > MODULE_NAAM_MAX) return weiger("moduleNaam", { max: MODULE_NAAM_MAX });
  if (celLeeg(cel.niveau)) return weiger("moduleLeeg");
  const maten = cellenVan(romp.ontwerp).find((c) => c.pad === romp.pad);
  if (!maten) return weiger("cel");
  const inhoud = moduleCel(cel.niveau);
  // EG1, MD21: een kopie van het vouwkarton van elke inzet met een eigen materiaal
  const namen = new Set(cellenIn(inhoud).flatMap((c) => inzetIn(c)?.materiaal ?? []));
  const vouwkarton = (o.papiersoorten ?? []).filter((p) => p.soort === "vouwkarton" && namen.has(p.naam)).map(kopie);
  const module: EigenModule = {
    id: nieuweModuleId(bestaand),
    naam: schoon,
    maat: { lengte: r6(maten.netto.lengte), breedte: r6(maten.netto.breedte), hoogte: r6(maten.netto.hoogte) },
    cel: inhoud,
    ...(vouwkarton.length ? { vouwkarton } : {}),
  };
  // EG1: wat niet mee gaat
  const vak = cel.ruimte.vakindeling.rijen[cel.stap.rij]?.vakken[cel.stap.vak];
  const heeftWandEtiket = (n: Niveau): boolean => n.etiketvak !== undefined || ruimtesIn(n).some((r) => Object.values(r.inhoud).some((niveaus) => niveaus.some((x) => x.etiketvak !== undefined)));
  const delen: NietMee[] = NIET_MEE.filter((d) => {
    switch (d) {
      case "hoogte":
        // MA5, MR18: alleen een vastgezette hoogte is een keuze van het vak; het bovenste niveau heeft geen hoogte
        return cel.niveau.hoogte !== undefined;
      case "drager":
        // MA5, MR13: niveau 1 ligt op de bodem en heeft geen drager
        return cel.stap.niveau > 0;
      case "etiketvak":
        return heeftWandEtiket(cel.niveau);
      case "papier":
        // O-096-2: het papier per vlak hangt aan de plaats in de boom en gaat nooit mee
        return true;
      case "looprichting":
        return Object.keys(o.looprichting ?? {}).length > 0;
      case "tegenkasjeren":
        return (o.tegenkasjeren ?? []).length > 0;
      case "voorwerp":
        return vak?.voorwerp !== undefined;
      case "voorwerpMaat":
        return vak?.voorwerpMaat === true;
    }
  });
  return { module, meldingen: [{ code: "moduleNietMee", delen, waarden: { naam: schoon, aantal: delen.length } }] };
}

// ---- EG2: plaatsen

/** Het kale dek (EG2: eerst het dek zonder details): de soort, de zijden en de soort van de deksteunen en de kant. */
function kaalDek(d: Dek): Dek {
  return { soort: d.soort, ...(d.drager !== undefined ? { drager: d.drager } : {}), ...(d.dragerSoort !== undefined ? { dragerSoort: d.dragerSoort } : {}), ...(d.kant !== undefined ? { kant: d.kant } : {}) };
}

const gelijk = (a: unknown, b: unknown): boolean => vast(a) === vast(b);
/** Een tekst met de sleutels op volgorde, om twee delen te vergelijken. */
function vast(x: unknown): string {
  return JSON.stringify(x, (_k, v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) : v));
}

/** Is een ruimte leeg op haar vakindeling na (elk vak één leeg niveau, geen losse wanden)? */
const kaleRuimte = (r: Ruimte): boolean => !r.losseWanden?.length && Object.values(r.inhoud).every((niveaus) => niveaus.length === 1 && Object.keys(niveaus[0]!).length === 0);
const eenVak = (v: Vakindeling): boolean => v.rijen.length === 1 && v.rijen[0]!.vakken.length === 1 && v.rijen[0]!.vakken[0]!.voorwerp === undefined && v.rijen[0]!.vakken[0]!.voorwerpMaat === undefined;

/**
 * EG2: de vorm waarin twee cellen vergeleken worden: wat hetzelfde betekent, is hetzelfde geschreven. Een niveau boven
 * niveau 1 zonder drager rust op steunen aan de korte zijden (MR13); lussen, duim en schuif uit is hetzelfde als geen
 * veld; een lade met een kale ruimte is een lade met die vakindeling (LR1, LC5); het gat van een plateau volgt de nieuwe
 * plaat (BE2: midden in de plaat), dus alleen zijn voorwerp telt.
 */
function genormaliseerd(c: ModuleCel): ModuleCel {
  const uit = kopie(c);
  const loop = (n: ModuleCel) => {
    const m = n.module;
    if (m?.soort === "bak") for (const k of ["lussen", "duim", "schuif"] as const) if (!m[k]) delete m[k];
    if (m?.soort === "lade") {
      if (m.ruimte && kaleRuimte(m.ruimte) && !m.vakindeling) {
        m.vakindeling = m.ruimte.vakindeling;
        delete m.ruimte;
      }
      if (m.vakindeling && eenVak(m.vakindeling)) delete m.vakindeling;
    }
    if (m?.soort === "plateau" && m.uitsnede) m.uitsnede = { voorwerp: m.uitsnede.voorwerp } as typeof m.uitsnede;
    const r = ruimteVan(n);
    if (!r) return;
    if (!r.losseWanden?.length) delete r.losseWanden;
    for (const [sleutel, niveaus] of Object.entries(r.inhoud)) {
      niveaus.forEach((x, i) => {
        if (i > 0 && x.drager === undefined) x.drager = "kort";
        loop(x);
      });
      // MA4: een vak met één leeg niveau is hetzelfde als een vak zonder inhoud
      if (niveaus.length === 1 && Object.keys(niveaus[0]!).length === 0) delete r.inhoud[sleutel];
    }
  };
  loop(uit);
  return uit;
}

/** EG2: het naspelen: het ontwerp tot nu toe, en de eerste weigering. */
class Naspeler {
  fout: Weigering | undefined;
  constructor(public o: Ontwerp) {}
  /** Past één gereedschap toe (MR22); na een weigering gebeurt er niets meer. */
  stap(g: Gereedschap, pad: string): boolean {
    if (this.fout) return false;
    const uit = pasToe(this.o, g, pad);
    if (isWeigering(uit)) {
      this.fout = uit;
      return false;
    }
    this.o = uit;
    return true;
  }
  /** Het niveau van de cel op `pad` zoals het nu is. */
  nu(pad: string): Niveau | undefined {
    return celIn(this.o, pad)?.cel.niveau;
  }
}

/** De sleutels van de vakken van een ruimte in de volgorde van de vakindeling ("rij.vak"). */
const vakSleutels = (r: Ruimte): string[] => r.vakindeling.rijen.flatMap((rij, i) => rij.vakken.map((_, j) => `${i}.${j}`));

/**
 * EG2: de opbouw van één cel, in de vaste volgorde van de regel: de module of het deurtje, het kale dek, de eigen ruimte
 * (of die van de bak of de lade), haar losse wanden, de niveaus en wat erin staat (bakjes en verder), de vrije gaten.
 */
function opbouw(k: Naspeler, pad: string, c: ModuleCel): void {
  const m = c.module;
  if (m?.soort === "bak") {
    k.stap({ soort: "bak", ...(m.schuif ? { schuif: true } : {}) }, pad);
    // GP1, GP3: het gereedschap Greep werkt op een dekseltje, klep of schuifdeksel vóór de bak (GP5). De duimuitsparing
    // van een bak onder zo'n dek komt daarom meteen na de bak, vóór het dek (V562: één van de twee stappen buiten de vaste
    // volgorde; de andere is de vastgezette speling van het dek hieronder)
    if (m.duim && c.dek && c.dek.soort !== "vast") k.stap({ soort: "greep", greep: "duim" }, pad);
  }
  // EG2: een lade houdt de kant die zij had; raakt de cel die wand niet, dan weigert het gereedschap Lade (LC1 a, MR26)
  if (m?.soort === "lade") k.stap({ soort: "lade", kant: m.kant }, pad);
  else if (m?.soort === "inzet") k.stap({ soort: "inzet" }, pad);
  else if (m?.soort === "plateau") k.stap({ soort: "plateau", type: m.type, lagen: m.lagen }, pad);
  if (c.deur) k.stap({ soort: "deur", kant: c.deur.kant, scharnier: c.deur.scharnier, ...(c.deur.schot ? { schot: true } : {}) }, pad);
  if (c.dek && !gelijk(k.nu(pad)?.dek, kaalDek(c.dek))) k.stap({ soort: "dek", dek: kaalDek(c.dek) }, pad);
  // EG2, MS5 (V562): een vastgezette maat blijft. De speling van het dek bepaalt de maat van de plaat, dus zij komt
  // meteen na het kale dek, vóór het venster: dat wordt tegen de plaat getoetst (`vensterAfstand`). Anders was een klep
  // met een kleinere speling en een venster niet terug te zetten in haar eigen cel
  if (c.dek?.speling) k.stap({ soort: "dekSpeling", waarde: c.dek.speling.waarde }, pad);
  const r = ruimteVan(c);
  const lade = m?.soort === "lade" ? m : undefined;
  // LC5: de vakindeling van een lade zonder eigen ruimte
  if (lade?.vakindeling && !lade.ruimte) k.stap({ soort: "indeling", vakindeling: kopie(lade.vakindeling) }, pad);
  if (r) {
    // de vakindeling: van de eigen ruimte van de cel (DR6: Vakken op een cel zonder bak), van de bak of van de lade
    const staat = k.nu(pad);
    const nu = staat ? (ruimteVan(staat)?.vakindeling ?? ladeIn(staat)?.vakindeling) : undefined;
    if (!(nu ? gelijk(nu, r.vakindeling) : lade !== undefined && eenVak(r.vakindeling))) k.stap({ soort: "indeling", vakindeling: kopie(r.vakindeling) }, pad);
    // LW1: de losse wanden van de ruimte
    for (const wand of r.losseWanden ?? []) k.stap({ soort: "losseWand", wand, aan: true }, pad);
    for (const sleutel of vakSleutels(r)) {
      const niveaus = r.inhoud[sleutel] ?? [];
      const celPad = (i: number) => `${pad}/${sleutel}.${i}`;
      // MU2: eerst alle niveaus van het vak (een dekseltje of een klep ligt alleen op het bovenste, KP1)
      for (let i = 1; i < niveaus.length; i++) k.stap({ soort: "niveau" }, celPad(0));
      // MR18: de vastgezette hoogten (het bovenste niveau krijgt de rest)
      niveaus.forEach((n, i) => {
        if (n.hoogte && i < niveaus.length - 1) k.stap({ soort: "hoogte", waarde: n.hoogte.waarde }, celPad(i));
      });
      niveaus.forEach((n, i) => {
        if (i > 0) {
          // MR13, DR1, DI2: de drager van het niveau (rust op de cel eronder, die er nu staat): de soort, de zijden, de dikte
          const staat = () => k.nu(celPad(i));
          if ((n.dragerSoort ?? "steun") !== (staat()?.dragerSoort ?? "steun")) k.stap({ soort: "dragerSoort", dragerSoort: n.dragerSoort ?? "steun" }, celPad(i));
          if ((n.drager ?? "kort") !== (staat()?.drager ?? "kort")) k.stap({ soort: "drager", drager: n.drager ?? "kort" }, celPad(i));
          if (n.dragerDikte !== staat()?.dragerDikte) k.stap({ soort: "dikte", doel: "drager", waarde: n.dragerDikte ?? null }, celPad(i));
        }
        opbouw(k, celPad(i), n);
      });
    }
  }
  for (const gat of c.gaten ?? []) k.stap({ soort: "gat", gat: kopie(gat) }, pad);
}

/**
 * EG2: de details van één cel, na de opbouw van de hele module: het venster, de magneet, de acrylspiegel, de klepstop, de
 * greep, de dikte, de vulling en het etiketvak van een lade; daarna de cellen in haar ruimte. Een gereedschap dat op een
 * ander deel van de cel zou werken dan bedoeld (de greep van een bak onder een dekseltje gaat naar het dekseltje), wordt
 * niet gespeeld: de controle aan het eind weigert dan de module (`moduleAnders`), er verandert niets stil.
 */
function details(k: Naspeler, pad: string, c: ModuleCel): void {
  const bak = bakIn(c);
  const lade = ladeIn(c);
  const inzet = inzetIn(c);
  const plateau = plateauIn(c);
  const deur = deurIn(c);
  const dek = c.dek;
  const los = dek && dek.soort !== "vast" ? dek : undefined;
  // FP1: de frontplaat van de lade (het etiketvak van de lade ligt erop)
  if (lade?.frontplaat) k.stap({ soort: "frontplaat", aan: true, ...(lade.frontplaat.dikte !== undefined ? { dikte: lade.frontplaat.dikte } : {}) }, pad);
  // VN1: het venster in het dek
  if (dek?.venster) {
    const { folie, ...maat } = dek.venster;
    k.stap({ soort: "venster", maat: kopie(maat), ...(folie ? { folie: true } : {}) }, pad);
  }
  // MU41: de magneet werkt op de lade (de vanger), anders op het deurtje, anders op het dek
  const magneet = lade ? lade.vanger : deur ? deur.magneet : los?.magneet;
  if (magneet) k.stap({ soort: "magneet", paar: magneet.paar, magneet: { ...magneet.magneet }, ...(magneet.plaats ? { plaats: kopie(magneet.plaats) } : {}) }, pad);
  // SPI1: de acrylspiegel van de klep of het dekseltje
  if (dek?.acrylspiegel) k.stap({ soort: "acrylspiegel", aan: true, ...(dek.acrylspiegel.vorm ? { vorm: kopie(dek.acrylspiegel.vorm) } : {}), ...(dek.acrylspiegel.dikte !== undefined ? { dikte: dek.acrylspiegel.dikte } : {}) }, pad);
  // KT1, VL2: de klepstop werkt op een valklep (scharnier onder), anders op de klep
  if (deur?.scharnier === "onder") {
    if (deur.klepstop !== undefined) k.stap({ soort: "klepstop", klepstop: deur.klepstop === "geen" ? null : kopie(deur.klepstop) }, pad);
  } else if (dek?.klepstop) k.stap({ soort: "klepstop", klepstop: kopie(dek.klepstop) }, pad);
  // GP1, GP5: de greep werkt op de lade, anders op het deurtje, anders op een dek dat geen vast dek is, anders op de bak
  // GP5 (0.9.6, stap D; V578, O-096-8): een deurtje én een dek met een greep in één cel: elk met zijn doel (het dek is
  // dan niet het eerste deel van de cel); één deel: zonder doel, zoals altijd
  if (lade) {
    if (lade.greep && lade.greep !== "lusje") k.stap({ soort: "greep", greep: lade.greep }, pad);
  } else if (deur || los) {
    if (deur?.greep && deur.greep !== "lipje") k.stap({ soort: "greep", greep: deur.greep }, pad);
    if (los?.greep && los.greep !== "lipje" && los.soort !== "vals") k.stap({ soort: "greep", greep: los.greep, ...(deur ? { doel: "dek" as const } : {}) }, pad);
  } else if (bak && bakGreep(bak) === "duim" && bakGreep(bakIn(k.nu(pad)) ?? {}) !== "duim") k.stap({ soort: "greep", greep: "duim" }, pad);
  // MR20: de lussen van de bak (aan of uit; de duimuitsparing staat hierboven)
  if (bak && bakGreep(bak) !== "duim") {
    const nu = bakIn(k.nu(pad));
    if (nu && bakGreep(nu) !== bakGreep(bak)) k.stap({ soort: "lussen", aan: bakGreep(bak) === "lussen" }, pad);
  }
  // GP4: de knop van de lade, anders van het deurtje, anders van het dek
  // GP5 (V578): elke knop van de cel; een knop die niet de eerste is, met zijn doel
  const knoppen = ([["module", lade], ["deur", deur], ["dek", dek]] as const).filter(([, x]) => x?.greep === "knop");
  knoppen.forEach(([doel, metKnop], i) => {
    if (metKnop?.knop && (metKnop.knop.doorsnee || metKnop.knop.hoogte))
      k.stap({ soort: "knop", ...(metKnop.knop.doorsnee ? { doorsnee: metKnop.knop.doorsnee.waarde } : {}), ...(metKnop.knop.hoogte ? { hoogte: metKnop.knop.hoogte.waarde } : {}), ...(i > 0 ? { doel } : {}) }, pad);
  });
  // GP3: de straal van de halve maan (lade), de duimuitsparing (bak) of de duimuitsparing van een schuifdeksel
  const straal = lade?.greep === "halveMaan" ? lade.straal : !lade && bak?.duim ? bak.straal : !lade && dek?.soort === "schuif" && dek.greep === "duim" ? dek.straal : undefined;
  if (straal) k.stap({ soort: "straal", waarde: straal.waarde }, pad);
  // DI1: de eigen dikten; MS4: de vastgezette speling van de bak (die van het dek, MS5, staat in de opbouw)
  const moduleDikte = (bak ?? lade)?.dikte;
  if (moduleDikte !== undefined) k.stap({ soort: "dikte", doel: "module", waarde: moduleDikte }, pad);
  if (dek?.dikte !== undefined) k.stap({ soort: "dikte", doel: "dek", waarde: dek.dikte }, pad);
  if (dek?.dragerDikte !== undefined) k.stap({ soort: "dikte", doel: "dekDrager", waarde: dek.dragerDikte }, pad);
  if (deur?.dikte !== undefined) k.stap({ soort: "dikte", doel: "deur", waarde: deur.dikte }, pad);
  if (bak?.speling) k.stap({ soort: "speling", waarde: bak.speling.waarde }, pad);
  // IZ3, IZ7, MD19, MD21: de inzet: het vouwkarton, de vastgezette hoogte en speling, de uitsnedes
  if (inzet) {
    if (inzet.materiaal !== undefined) k.stap({ soort: "inzetMateriaal", materiaal: inzet.materiaal }, pad);
    if (inzet.hoogte) k.stap({ soort: "inzetMaat", maat: "hoogte", waarde: inzet.hoogte.waarde }, pad);
    if (inzet.speling) k.stap({ soort: "inzetMaat", maat: "speling", waarde: inzet.speling.waarde }, pad);
    if (inzet.uitsnedes.length) k.stap({ soort: "uitsnedes", uitsnedes: kopie(inzet.uitsnedes) }, pad);
  }
  // BE2, BE3: het gat van het plateau volgt de nieuwe plaat (midden); het voorwerp en de vastgezette speling blijven
  if (plateau && (plateau.uitsnede?.voorwerp || plateau.speling))
    k.stap({ soort: "plateau", ...(plateau.uitsnede?.voorwerp ? { voorwerp: kopie(plateau.uitsnede.voorwerp) } : {}), ...(plateau.speling ? { speling: plateau.speling.waarde } : {}) }, pad);
  // SI1: de vulling van de klep of het dekseltje
  if (dek?.vulling !== undefined) k.stap({ soort: "vulling", dikte: dek.vulling }, pad);
  // SI3: het etiketvak op de frontplaat van de lade
  if (lade?.etiketvak) {
    const e = lade.etiketvak;
    k.stap({ soort: "etiketvak", aan: true, ...(e.venster ? { venster: { ...e.venster } } : {}), ...(e.rand !== undefined ? { rand: e.rand } : {}), ...(e.plaats ? { plaats: { ...e.plaats } } : {}) }, pad);
  }
  const r = ruimteVan(c);
  if (r) for (const sleutel of vakSleutels(r)) (r.inhoud[sleutel] ?? []).forEach((n, i) => details(k, `${pad}/${sleutel}.${i}`, n));
}

/**
 * EG1, MD21: de kopie van het vouwkarton van de module komt in het ontwerp als het daar nog niet staat (op naam). Een
 * ontwerp zonder eigen vouwkarton krijgt eerst de standaard op de eerste plaats: een inzet zonder eigen materiaal houdt
 * zo het vouwkarton dat zij had (`vouwkartonVan`: zonder naam het eerste van het ontwerp, anders de standaard).
 */
function metVouwkarton(o: Ontwerp, module: EigenModule): Ontwerp {
  const soorten = o.papiersoorten ?? [];
  const eigen = soorten.filter((p) => p.soort === "vouwkarton");
  const nieuw = (module.vouwkarton ?? []).filter((v) => !eigen.some((p) => p.naam === v.naam));
  if (!nieuw.length) return o;
  const erbij: Papiersoort[] = eigen.length ? [] : [kopie(o.taal === "en" ? STANDAARD_VOUWKARTON_EN : STANDAARD_VOUWKARTON)];
  for (const v of nieuw) if (!erbij.some((p) => p.naam === v.naam)) erbij.push(kopie(v));
  // elk id is uniek in het ontwerp (de bekleding verwijst met het id naar een papiersoort)
  const ids = new Set(soorten.map((p) => p.id));
  const uit = erbij.map((p) => {
    let id = p.id;
    for (let i = 2; ids.has(id); i++) id = `${p.id}-${i}`;
    ids.add(id);
    return { ...p, id };
  });
  return { ...o, papiersoorten: [...soorten, ...uit] };
}

/**
 * 27.31, EG2 (V534; MR22, ME1): zet een module in de lege cel op `pad`. De bestaande gereedschappen worden nagespeeld op
 * een kopie, in de vaste volgorde van de regel (`opbouw`, daarna `details`); zo gelden alle kaders en weigeringen van H27.
 * Afgeleide maten volgen de nieuwe cel; een vastgezette maat blijft. Past iets niet, dan is de uitkomst de weigering van
 * het gereedschap dat weigerde (reden en remedie) en verandert er niets. Een cel die niet leeg is: `moduleCelVol`. Staat
 * de module na het naspelen niet precies zo in de cel als zij bewaard is: `moduleAnders` (niets verandert stil). Het
 * origineel blijft gelijk; de uitkomst is één nieuw ontwerp (Ongedaan maken zet de cel in één stap terug).
 */
export function plaatsModule(o: Ontwerp, module: EigenModule, pad: string): Ontwerp | Weigering {
  const doel = celIn(o, pad);
  if (!doel) return weiger("cel");
  if (!celLeeg(doel.cel.niveau)) return weiger("moduleCelVol");
  if (celLeeg(module.cel)) return weiger("moduleLeeg");
  const k = new Naspeler(metVouwkarton(o, module));
  opbouw(k, pad, module.cel);
  details(k, pad, module.cel);
  if (k.fout) return k.fout;
  const na = k.nu(pad);
  if (!na || !gelijk(genormaliseerd(moduleCel(na)), genormaliseerd(moduleCel(module.cel)))) return weiger("moduleAnders", { naam: module.naam });
  return k.o;
}

/** EG2: de weigering van het plaatsen (voor de geest: de cel is rood met de reden), of undefined als het kan. */
export function plaatsWeigering(o: Ontwerp, module: EigenModule, pad: string): Weigering | undefined {
  const x = plaatsModule(o, module, pad);
  return isWeigering(x) ? x : undefined;
}

/**
 * EG2 (0.9.6, stap D; V579): de cel waar een klik de module zet, uit de cellen onder de muis (de binnenste eerst, MU5):
 * de gekozen cel als die onder de muis ligt, anders de eerste lege cel, anders de eerste (die weigert: `moduleCelVol`).
 */
export function moduleDoel(o: Ontwerp, lijst: readonly string[], gekozen: string | null): string | undefined {
  if (gekozen !== null && lijst.includes(gekozen)) return gekozen;
  return lijst.find((pad) => {
    const c = celIn(o, pad);
    return c !== undefined && celLeeg(c.cel.niveau);
  }) ?? lijst[0];
}

/** EG1 (stap D; V579): waarom "Bewaar als module…" grijs is: geen cel gekozen (`moduleKies`) of een lege cel (`moduleLeeg`). */
export function bewaarWeigering(o: Ontwerp, pad: string | null): Weigering | undefined {
  if (pad === null) return weiger("moduleKies");
  const c = celIn(o, pad);
  if (!c) return weiger("moduleKies");
  return celLeeg(c.cel.niveau) ? weiger("moduleLeeg") : undefined;
}

// ---- EG3: de bibliotheek

const positief = z.number().finite().positive();
/** EG3: het schema van één module; de cel met het schema van het ontwerp (`celSchema`, één schema in kern/bestand.ts). */
const moduleSchema = z.object({
  id: z.string().min(1).max(80),
  naam: z.string().min(1).max(MODULE_NAAM_MAX),
  maat: z.object({ lengte: positief, breedte: positief, hoogte: positief }),
  cel: celSchema,
  vouwkarton: z.array(papiersoortSchema).optional(),
});

/** EG3: waarom een module niet gelezen is. */
export type NietGelezenReden = "ongeldig" | "dubbel" | "leeg";

/**
 * EG3: de staat van het gelezen bestand. "leeg": er is geen bestand (of het is leeg); "ok": gelezen; "nieuwer": het
 * bestand heeft een hoger versienummer (de modules die te lezen zijn, zijn te gebruiken; de app schrijft het bestand
 * niet, zodat er niets verloren gaat); "geen-json" en "ongeldig": het bestand is niet te lezen (de laag die schrijft,
 * bewaart het eerst onder een andere naam).
 */
export type BibliotheekStaat = "leeg" | "ok" | "nieuwer" | "geen-json" | "ongeldig";

export interface ModuleBibliotheek {
  staat: BibliotheekStaat;
  /** De versie van het bestand (bij "nieuwer": hoger dan MODULE_VERSIE). */
  versie: number;
  /** De modules die gelezen zijn, in de volgorde van het bestand. */
  modules: EigenModule[];
  /**
   * EG3: de regels van het bestand die niet gelezen zijn, letterlijk en met hun plaats: zij blijven in het bestand
   * (`schrijfModules`), zodat een module die deze versie niet leest, niet verloren gaat.
   */
  overgeslagen: { plaats: number; ruw: unknown; reden: NietGelezenReden }[];
  meldingen: ModuleMelding[];
}

export const LEGE_BIBLIOTHEEK: ModuleBibliotheek = { staat: "leeg", versie: MODULE_VERSIE, modules: [], overgeslagen: [], meldingen: [] };

/** Een module uit een bestand: gelezen (met de onbekende velden die wegvielen, G21) of niet. */
function leesModule(ruw: unknown): { module: EigenModule; onbekend: string[] } | undefined {
  const r = moduleSchema.safeParse(ruw);
  if (!r.success) return undefined;
  const module = r.data as EigenModule;
  // EG1: wat niet mee gaat, staat ook niet in een module uit een bestand (de hoogte, de drager, het etiketvak op een wand)
  const cel = moduleCel(module.cel);
  return { module: { id: module.id, naam: module.naam, maat: module.maat, cel, ...(module.vouwkarton?.length ? { vouwkarton: module.vouwkarton } : {}) }, onbekend: onbekendeVelden(ruw, r.data) };
}

/**
 * 27.31, EG3 (V535): leest de tekst van `modules.json`. Een module die niet te lezen is (ongeldig, leeg, of een id dat al
 * voorkomt), wordt overgeslagen met de melding `moduleNietGelezen`; de rest blijft, en de overgeslagen regel blijft
 * letterlijk bewaard. Een veld dat de app niet kent, valt weg met de melding van het ontwerp (`onbekend-veld`, G21). Een
 * bestand met een hoger versienummer: de modules die te lezen zijn, met de staat "nieuwer". Geen JSON of geen lijst
 * `modules`: een lege bibliotheek met de staat "geen-json" of "ongeldig". Geen bijwerkingen.
 */
export function leesModules(tekst: string | null | undefined): ModuleBibliotheek {
  if (tekst === null || tekst === undefined || tekst.trim() === "") return LEGE_BIBLIOTHEEK;
  let data: unknown;
  try {
    data = JSON.parse(tekst);
  } catch {
    return { ...LEGE_BIBLIOTHEEK, staat: "geen-json", meldingen: [{ code: "moduleNietGelezen", waarden: { aantal: 0, reden: "geen-json" } }] };
  }
  const d = data as { versie?: unknown; modules?: unknown } | null;
  if (typeof d !== "object" || d === null || typeof d.versie !== "number" || !Number.isInteger(d.versie) || d.versie < 1 || !Array.isArray(d.modules))
    return { ...LEGE_BIBLIOTHEEK, staat: "ongeldig", meldingen: [{ code: "moduleNietGelezen", waarden: { aantal: 0, reden: "ongeldig" } }] };
  const nieuwer = d.versie > MODULE_VERSIE;
  const modules: EigenModule[] = [];
  const overgeslagen: ModuleBibliotheek["overgeslagen"] = [];
  const meldingen: ModuleMelding[] = [];
  (d.modules as unknown[]).forEach((ruw, plaats) => {
    const gelezen = leesModule(ruw);
    const reden: NietGelezenReden | undefined = !gelezen ? "ongeldig" : modules.some((m) => m.id === gelezen.module.id) ? "dubbel" : celLeeg(gelezen.module.cel) ? "leeg" : undefined;
    if (!gelezen || reden) {
      overgeslagen.push({ plaats, ruw, reden: reden ?? "ongeldig" });
      return;
    }
    modules.push(gelezen.module);
    for (const pad of gelezen.onbekend) meldingen.push({ code: "onbekend-veld", waarden: { pad: `modules.${plaats}.${pad}` } });
  });
  for (const pad of Object.keys(d).filter((k) => k !== "versie" && k !== "modules")) meldingen.push({ code: "onbekend-veld", waarden: { pad } });
  // EG3: één melding voor alle modules die niet gelezen zijn ("1 module is niet gelezen")
  if (overgeslagen.length || nieuwer) meldingen.unshift({ code: "moduleNietGelezen", waarden: { aantal: overgeslagen.length, reden: nieuwer ? "nieuwer" : "module" } });
  return { staat: nieuwer ? "nieuwer" : "ok", versie: d.versie, modules, overgeslagen, meldingen };
}

/**
 * EG3: de tekst van `modules.json`: het versienummer en de modules. De regels die bij het lezen zijn overgeslagen
 * (`overgeslagen`), komen letterlijk terug op hun plaats: een kapotte module wist de rest niet en gaat zelf niet verloren.
 */
export function schrijfModules(modules: readonly EigenModule[], overgeslagen: ModuleBibliotheek["overgeslagen"] = []): string {
  const lijst: unknown[] = [...modules];
  for (const x of [...overgeslagen].sort((a, b) => a.plaats - b.plaats)) lijst.splice(Math.min(x.plaats, lijst.length), 0, x.ruw);
  return JSON.stringify({ versie: MODULE_VERSIE, modules: lijst }, null, 2) + "\n";
}

/** EG3: export als JSON, per module of alles: hetzelfde schema als `modules.json`. */
export const exporteerModules = (modules: readonly EigenModule[]): string => schrijfModules(modules);

/**
 * EG3: import van een export (één module of alles) in een bibliotheek. Elke gelezen module komt erbij als een kopie met
 * een nieuw id (de modules die er al staan, veranderen niet); een module die niet te lezen is, wordt overgeslagen met de
 * melding. Een bestand met een hoger versienummer: alleen wat te lezen is, met de melding.
 */
export function importeerModules(bestaand: readonly EigenModule[], tekst: string): { modules: EigenModule[]; erbij: EigenModule[]; meldingen: ModuleMelding[] } {
  const gelezen = leesModules(tekst);
  const ids = bestaand.map((m) => m.id);
  const erbij = gelezen.modules.map((m) => {
    const id = nieuweModuleId(ids);
    ids.push(id);
    return { ...kopie(m), id };
  });
  return { modules: [...bestaand, ...erbij], erbij, meldingen: gelezen.meldingen };
}

/** EG3: een module erbij, weg of met een andere naam; de bibliotheek zelf blijft gelijk (een nieuwe lijst). */
export const metModule = (modules: readonly EigenModule[], m: EigenModule): EigenModule[] => [...modules.filter((x) => x.id !== m.id), m];
export const zonderModule = (modules: readonly EigenModule[], id: string): EigenModule[] => modules.filter((m) => m.id !== id);
export function hernoemModule(modules: readonly EigenModule[], id: string, naam: string): EigenModule[] | Weigering {
  const schoon = naam.trim();
  if (schoon === "" || schoon.length > MODULE_NAAM_MAX) return weiger("moduleNaam", { max: MODULE_NAAM_MAX });
  return modules.map((m) => (m.id === id ? { ...m, naam: schoon } : m));
}

/** EG3: de ids in een bibliotheek, ook die van de regels die niet gelezen zijn (een nieuw id botst met geen van beide). */
export function moduleIds(b: Pick<ModuleBibliotheek, "modules" | "overgeslagen">): string[] {
  const ruw = b.overgeslagen.flatMap((x) => (typeof x.ruw === "object" && x.ruw !== null && typeof (x.ruw as { id?: unknown }).id === "string" ? [(x.ruw as { id: string }).id] : []));
  return [...b.modules.map((m) => m.id), ...ruw];
}

/**
 * EG1, EG3 (AR10): de tekstsleutels van een melding (nl.json en en.json): de tekst, en bij `moduleNietGelezen` de reden en
 * de remedie. "1 module is niet gelezen" (`.een`), "{aantal} modules zijn niet gelezen" (`.meer`) of, als het hele
 * bestand niet te lezen is, `.geen`; een nieuwer bestand zonder overgeslagen modules: `.nieuwer` (alleen te lezen).
 */
export function meldingSleutels(m: ModuleMelding): { tekst: string; reden?: string; remedie?: string } {
  if (m.code === "moduleNietMee") return { tekst: "melding.moduleNietMee" };
  if (m.code === "onbekend-veld") return { tekst: "bestand.waarschuwing.onbekend-veld" };
  const aantal = Number(m.waarden?.aantal ?? 0);
  const reden = String(m.waarden?.reden ?? "module");
  // EG3 (V563): een nieuwer bestand waarvan elke module te lezen is, ís gelezen: dan zegt de melding dat de bibliotheek
  // alleen te lezen is (`.nieuwer`), niet dat zij niet gelezen is (`.geen`: het hele bestand is niet te lezen)
  const kop = aantal === 0 ? (reden === "nieuwer" ? "nieuwer" : "geen") : aantal === 1 ? "een" : "meer";
  return { tekst: `melding.moduleNietGelezen.${kop}`, reden: `melding.moduleNietGelezen.reden.${reden}`, remedie: `melding.moduleNietGelezen.remedie.${reden}` };
}
