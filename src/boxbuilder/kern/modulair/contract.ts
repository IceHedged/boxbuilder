// Bouwplan 0.8.5, stap D (D1; plan AR3): het contract van een module. Een module is een bouwsteen die de gebruiker in
// een cel van een modulaire doos zet (steun, losse bak, …) of aan een ontwerp toevoegt (magneet). Zij levert elf
// punten; `contractFouten` toetst ze op de voorbeelden van de module. Pas dan mag zij in het register `vrij` worden
// (AR4). Het contract rekent zelf niets uit. Geen DOM. Alle maten in mm.
import { rondKarton } from "../afronden";
import type { Bekledingsvlak } from "../bekleding/vlakken";
import { VOUWSOORT } from "../bekleding/vouwreeks";
import type { OnderdeelDef, SamenDef } from "../bouwplan";
import type { Plaat } from "../bouwstenen/karton";
import { zelfKruisend } from "../bouwstenen/inzet";
import type { Vouwkartondeel } from "./module/inzet";
import type { Maat } from "../maatlijnen";
import type { Blok3D, Ladebeweging, Scharnier, Vec3 } from "../ruimte";
import type { TemplateMelding } from "../templates/type";

/** AR3 (4): het onderdeel dat de module niet zelf maakt maar waar zij in of op komt (de bak, de basisdoos, de cel). */
export const GASTHEER = "gastheer";

/**
 * AR3 (4): een samenvoeging met verbinding, plaat, richting en fase. L4, MK5: de richting waarin het nieuwe onderdeel
 * op zijn plaats komt, staat in de samenvoeging en wordt niet uit het contact geraden.
 */
export interface ModuleSamen extends SamenDef {
  richting: Vec3;
}

/** AR3 (6): een beweging met haar volgorde (1 = sluit het eerst; openen gaat andersom, zoals `Scharnier.volgorde`). */
export type ModuleBeweging = { soort: "scharnier"; scharnier: Scharnier } | { soort: "schuif"; schuif: Ladebeweging; volgorde: number };

/** AR3 (7), H8.2, ME1: een blok dat de gebruiker versleept, met de ene maat die dan verandert (de eigenaar). */
export interface ModuleGreep {
  blok: string;
  as: "x" | "y" | "z";
  eigenaar: string;
}

/** AR3 (1)–(8) en (10): wat een module op één plaats in een ontwerp oplevert. */
export interface ModuleUitvoer {
  /** (1) De kartondelen, met de exacte maat en de afronding (H1.1). */
  karton: Plaat[];
  /** (1) H29, MD22 (bouwplan 0.8.7): de delen van vouwkarton (een inzet heeft geen karton). */
  vouwkarton?: Vouwkartondeel[];
  /** (1) De maten die de module afleidt en die de gebruiker kan vastzetten (MK10). */
  afgeleid: Record<string, number>;
  /** (2) De blokken in de dichte stand. */
  blokken: Blok3D[];
  /** (3) De onderdelen met hun soort (een gesloten lijst, AR5). */
  onderdelen: OnderdeelDef[];
  /** (4) De samenvoegingen; het laatste deel is het nieuwe. */
  samen: ModuleSamen[];
  /** (5) De bekledingsvlakken; elk type heeft een recept. */
  bekleding: Bekledingsvlak[];
  /** (6) De bewegingen (scharnier of schuif) met hun volgorde. */
  beweging: ModuleBeweging[];
  /** (7) De grepen met hun eigenaar. */
  grepen: ModuleGreep[];
  /** (8) De maatlijnen op het model (MO1). */
  maatlijnen: Maat[];
  /** (10) De meldingen bij deze invoer. */
  meldingen: TemplateMelding[];
}

/** AR3: een soort module. `Invoer` is wat de module van haar plaats weet (de cel, de instellingen, haar eigen velden). */
export interface ModuleSoort<Invoer = unknown> {
  id: string;
  /** (9) Tekstsleutel van de naam. */
  naam: string;
  bereken: (invoer: Invoer) => ModuleUitvoer;
  /** Voorbeelden van invoer waarop het contract getoetst wordt (ten minste één). */
  voorbeelden: Invoer[];
  /** (8) BG9: per maat (afgeleid, maatlijn) het begrip en de plaats, zoals `ui/begrippen.ts`. */
  begrippen: Record<string, { begrip: string; plaats?: "binnen" | "buiten" | "inhoud" }>;
  /** (9) De tekstsleutels die de module gebruikt, naast die van haar onderdelen, samenvoegingen en meldingen. */
  teksten: string[];
  /** (10) AR10: elke melding die de module kan geven, met de tekstsleutel van haar remedie. */
  meldingen: { code: string; remedie: string }[];
  /** (11) De testbestanden van de module. */
  tests: string[];
}

/** Wat het contract van buiten nodig heeft: de teksten in beide talen en de bestanden. De kern leest ze niet zelf. */
export interface ContractOmgeving {
  heeftTekst: (taal: "nl" | "en", sleutel: string) => boolean;
  bestaat: (pad: string) => boolean;
}

const uniek = <T>(x: T[]): T[] => [...new Set(x)];

/** AR3: de fouten van een module tegen haar contract; leeg = goed. Elke fout begint met het punt: "AR3 (4): …". */
export function contractFouten<Invoer>(m: ModuleSoort<Invoer>, omgeving: ContractOmgeving): string[] {
  const uit: string[] = [];
  const fout = (punt: number, tekst: string) => uit.push(`AR3 (${punt}): ${tekst}`);
  if (m.voorbeelden.length === 0) uit.push(`module ${m.id}: geen voorbeeld; het contract is niet te toetsen`);
  const teksten = new Set<string>([m.naam, ...m.teksten]);
  for (const x of m.meldingen) {
    teksten.add(`melding.${x.code}`);
    if (x.remedie) teksten.add(x.remedie);
    else fout(10, `de melding ${x.code} heeft geen remedie`);
  }
  for (const invoer of m.voorbeelden) {
    const u = m.bereken(invoer);
    // (1) maten met afronding
    // H29 (bouwplan 0.8.7): een module van vouwkarton (de inzet) heeft geen karton, wel ten minste één deel vouwkarton
    if (u.karton.length === 0 && !u.vouwkarton?.length) fout(1, "geen kartondeel");
    for (const v of u.vouwkarton ?? []) {
      if (v.aantal < 1) fout(1, `${v.code}: geen exemplaar`);
      if (zelfKruisend(v.uitslag.omtrek)) fout(1, `${v.code}: de omtrek van de uitslag kruist zichzelf (IZ15)`);
    }
    for (const p of u.karton) {
      for (const k of ["lengte", "breedte"] as const) {
        if (Math.abs(p[k] - rondKarton(p.exact[k], p.afronding)) > 1e-9) fout(1, `${p.code}: de ${k} ${p[k]} is niet de afronding (${p.afronding}) van ${p.exact[k]}`);
      }
    }
    // (2) blokken
    if (u.blokken.length === 0) fout(2, "geen blokken");
    const ids = u.blokken.map((b) => b.id);
    for (const id of uniek(ids)) if (ids.filter((x) => x === id).length > 1) fout(2, `blok-id ${id} komt meer dan één keer voor`);
    // (3) onderdeel met soort
    for (const b of u.blokken.filter((x) => !x.volgt)) {
      const n = u.onderdelen.filter((d) => d.bij(b)).length;
      if (n !== 1) fout(3, `blok ${b.id} hoort bij ${n} onderdelen`);
    }
    for (const d of u.onderdelen) teksten.add(d.naam ?? `onderdeel.${d.id}`);
    // (4) samenvoeging met verbinding, plaat, richting en fase
    if (u.samen.length === 0) fout(4, "geen samenvoeging: de module komt nergens in of op");
    const delen = new Set([GASTHEER, ...u.onderdelen.map((d) => d.id)]);
    for (const s of u.samen) {
      for (const d of s.delen) if (!delen.has(d)) fout(4, `${s.id}: het onderdeel ${d} bestaat niet`);
      if (Math.abs(Math.hypot(...s.richting) - 1) > 1e-6) fout(4, `${s.id}: de richting is geen eenheidsvector`);
      if (s.verbinding === "lijm" && !s.plaat) fout(4, `${s.id}: lijm zonder plaat`);
      if (!s.fase || s.delen.some((d) => s.fase![d] === undefined)) fout(4, `${s.id}: geen fase voor elk onderdeel`);
      teksten.add(s.kop?.sleutel ?? `samen.${s.id}.kop`);
      teksten.add(s.uitleg?.sleutel ?? `samen.${s.id}.uitleg`);
    }
    // (5) bekledingsvlakken met een type dat een recept heeft
    for (const v of u.bekleding) if (!Object.hasOwn(VOUWSOORT, v.type)) fout(5, `vlak ${v.id}: het type ${v.type} heeft geen recept`);
    // (6) beweging met volgorde
    for (const w of u.beweging) {
      const x = w.soort === "scharnier" ? { id: w.scharnier.id, blokken: w.scharnier.blokken, volgorde: w.scharnier.volgorde } : { id: w.schuif.id, blokken: [...w.schuif.blokken, ...(w.schuif.tegen ?? [])], volgorde: w.volgorde };
      for (const id of x.blokken) if (!ids.includes(id)) fout(6, `beweging ${x.id}: het blok ${id} bestaat niet`);
      if (!Number.isInteger(x.volgorde) || x.volgorde < 1) fout(6, `beweging ${x.id}: geen volgorde (1 = sluit het eerst)`);
    }
    // (7) grepen met eigenaar
    for (const g of u.grepen) {
      if (!ids.includes(g.blok)) fout(7, `greep op ${g.blok}: het blok bestaat niet`);
      if (!Object.hasOwn(u.afgeleid, g.eigenaar) && !Object.hasOwn(m.begrippen, g.eigenaar)) fout(7, `greep op ${g.blok}: de eigenaar ${g.eigenaar} is geen maat van de module`);
    }
    // (8) maatlijnen en begrippen
    for (const naam of uniek([...Object.keys(u.afgeleid), ...u.maatlijnen.map((x) => x.naam)])) if (!Object.hasOwn(m.begrippen, naam)) fout(8, `de maat ${naam} heeft geen begrip`);
    // (10) meldingen met remedie
    for (const x of u.meldingen) if (!m.meldingen.some((y) => y.code === x.code)) fout(10, `de melding ${x.code} staat niet in de lijst van de module`);
  }
  // (9) teksten in beide talen
  for (const sleutel of teksten) for (const taal of ["nl", "en"] as const) if (!omgeving.heeftTekst(taal, sleutel)) fout(9, `de tekst ${sleutel} ontbreekt in ${taal}`);
  // (11) tests
  if (m.tests.length === 0) fout(11, "geen test");
  for (const pad of m.tests) if (!/^tests\/.+\.test\.ts$/.test(pad) || !omgeving.bestaat(pad)) fout(11, `de test ${pad} bestaat niet`);
  return uniek(uit);
}
