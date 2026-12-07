// H29 (bouwplan 0.8.7, stap D): de gevouwen inzetten in de cellen. Eén stuk vouwkarton per inzet (IZ1), niet bekleed
// (IZ2): geen grijsbord, geen papier. De maten komen uit cellen.ts (`inzetInCel`) en de bouwsteen (bouwstenen/inzet.ts);
// hier staan geen formules dubbel. B6, G12: deze module deelt geen code met de dragers. Geen DOM.
import { inzetUitslag, type InzetMaten, type InzetUitslag, type Uitsnede } from "../../bouwstenen/inzet";
import type { Blok3D, Vec3 } from "../../ruimte";
import type { CelMaten } from "../cellen";
import type { ModuleDelen } from "./gedeeld";

/** De groep van de blokken van een inzet (kleur en beweging, IZ14). */
export const GROEP_INZET = "inzet";

/** Stap 1 van bouwModules: een cel met een inzet. `gast` = de gastheer (−1: de doos; anders de losse bak). */
export interface InzetCelPlaats {
  cel: CelMaten;
  vak: number;
  oorsprong: Vec3;
  gast: number;
}

/** IZ1, IZ16: gelijke inzetten in gelijke cellen zijn één soort: één onderdeel, hun stappen samen (× n). */
export interface InzetSoort {
  /** Het onderdeel: "inzet" (één soort), anders met een nummer. */
  id: string;
  /** De code van het vouwkarton (VK1 …). */
  code: string;
  gastheer: string;
  /** MD21: de naam van het vouwkarton uit de papierbibliotheek; ontbreekt = de standaard. */
  materiaal?: string;
  maten: InzetMaten;
  uitslag: InzetUitslag;
  uitsnedes: Uitsnede[];
  /** TS4: het vak (vanaf 1) en het niveau (vanaf 1) van de cel. */
  exemplaren: { pad: string; vak: number; niveau: number; blokken: string[] }[];
}

/** IZ9, MD22: een deel van vouwkarton voor de stuklijst, de uitslag en de vellen. */
export interface Vouwkartondeel {
  /** Het onderdeel (inzet, inzet2 …). */
  id: string;
  code: string;
  materiaal?: string;
  aantal: number;
  /** De omtrek, de snijlijnen en de rillijnen (IZ9). */
  uitslag: InzetUitslag;
  maten: InzetMaten;
}

/** Een doos tussen twee hoeken. */
const blok = (id: string, code: string, min: Vec3, max: Vec3): Blok3D => ({ id, code, groep: GROEP_INZET, materiaal: "papier", min, max });

/**
 * IZ1, IZ3, IZ9: de blokken van een inzet in de dichte stand: het plateau (dikte d, met de open uitsnedes als gat) op de
 * hoogte van de inzet en de vier zijden eronder. `hoek` = de hoek links achter van de buitenmaat, op de vloer van de cel.
 * De blokken zijn één stuk (zoals OP7): 3D tekent ze zonder naad.
 */
export function inzetBlokken(id: string, code: string, m: InzetMaten, uitsnedes: Uitsnede[], hoek: Vec3): Blok3D[] {
  const [x0, y0, z0] = hoek;
  const L = m.plateau.lengte;
  const B = m.plateau.breedte;
  const H = m.hoogte;
  const d = m.dikte;
  const x1 = x0 + L;
  const z1 = z0 + B;
  const yP = y0 + H - d;
  const stuk = id;
  const uit: Blok3D[] = [];
  // het plateau: zonder uitsnede één plaat; een rechthoekige uitsnede laat vier stroken over (links, rechts, achter, voor)
  const gaten = uitsnedes.map((u) => {
    // V148: x en y vanaf de rillijnen (d ÷ 2 binnen de buitenmaat); y vanaf de voorrand (+z)
    const lx = x0 + d / 2 + u.x - u.l / 2;
    const vz = z1 - d / 2 - u.y - u.b / 2;
    return { x0: lx, x1: lx + u.l, z0: vz, z1: vz + u.b };
  });
  if (gaten.length === 0) uit.push(blok(`${id}.plateau`, code, [x0, yP, z0], [x1, y0 + H, z1]));
  else {
    // stap D: één open rechthoek (de vormen en meer uitsnedes volgen in stap E)
    const g = gaten[0]!;
    uit.push(
      blok(`${id}.plateau.links`, code, [x0, yP, z0], [g.x0, y0 + H, z1]),
      blok(`${id}.plateau.rechts`, code, [g.x1, yP, z0], [x1, y0 + H, z1]),
      blok(`${id}.plateau.achter`, code, [g.x0, yP, z0], [g.x1, y0 + H, g.z0]),
      blok(`${id}.plateau.voor`, code, [g.x0, yP, g.z1], [g.x1, y0 + H, z1]),
    );
  }
  // de vier zijden onder het plateau: achter en voor over de hele lengte, links en rechts ertussen
  uit.push(
    blok(`${id}.achter`, code, [x0, y0, z0], [x1, yP, z0 + d]),
    blok(`${id}.voor`, code, [x0, y0, z1 - d], [x1, yP, z1]),
    blok(`${id}.links`, code, [x0, y0, z0 + d], [x0 + d, yP, z1 - d]),
    blok(`${id}.rechts`, code, [x1 - d, y0, z0 + d], [x1, yP, z1 - d]),
  );
  return uit.map((b) => ({ ...b, stuk }));
}

/**
 * H29, IZ1, IZ9, IZ14, IZ16 (bouwplan 0.8.7): de inzetten in de cellen. Gelijke inzetten bij dezelfde gastheer zijn één
 * soort (× n). Elke inzet staat midden in zijn cel, op de vloer, en gaat recht omhoog uit de cel (IZ14).
 */
export function bouwInzetten(cellen: InzetCelPlaats[], uit: ModuleDelen, gastId: (g: number) => string): Vouwkartondeel[] {
  if (cellen.length === 0) return [];
  const soorten: { sleutel: string; cellen: InzetCelPlaats[] }[] = [];
  for (const c of cellen) {
    const i = c.cel.inzet!;
    const sleutel = JSON.stringify([c.gast, i.maten.plateau, i.maten.hoogte, i.bron.materiaal ?? "", i.bron.uitsnedes]);
    const s = soorten.find((x) => x.sleutel === sleutel);
    if (s) s.cellen.push(c);
    else soorten.push({ sleutel, cellen: [c] });
  }
  const delen: Vouwkartondeel[] = [];
  const plan: InzetSoort[] = [];
  soorten.forEach((s, k) => {
    const nr = k + 1;
    const id = soorten.length > 1 ? `inzet${nr}` : "inzet";
    const code = `VK${nr}`;
    const eerste = s.cellen[0]!;
    const i = eerste.cel.inzet!;
    const uitslag = inzetUitslag(i.maten, i.bron.uitsnedes);
    const soort: InzetSoort = { id, code, gastheer: gastId(eerste.gast), ...(i.bron.materiaal ? { materiaal: i.bron.materiaal } : {}), maten: i.maten, uitslag, uitsnedes: i.bron.uitsnedes, exemplaren: [] };
    s.cellen.forEach((c, e) => {
      const ci = c.cel.inzet!;
      const o = c.oorsprong;
      const hoek: Vec3 = [o[0] + ci.x, o[1] + c.cel.vloer, o[2] + ci.y];
      const blokken = inzetBlokken(`${id}${e === 0 ? "" : `.${e + 1}`}`, code, ci.maten, ci.bron.uitsnedes, hoek);
      uit.blokken.push(...blokken);
      soort.exemplaren.push({ pad: c.cel.pad, vak: c.vak, niveau: c.cel.niveau + 1, blokken: blokken.map((b) => b.id) });
      // IZ14: de inzet is los: hij gaat recht omhoog uit de cel, tot zijn onderrand 5 mm boven de rand van de cel staat
      // (anders lijkt hij in de open stand een deksel); wat boven de cel ligt, opent eerst
      uit.lades.push({ id: `inzet.${c.cel.pad}`, blokken: blokken.map((b) => b.id), richting: [0, 1, 0], afstand: ci.cel.hoogte + 5, zonderLusje: true, naDeksel: true });
    });
    plan.push(soort);
    delen.push({ id, code, ...(soort.materiaal ? { materiaal: soort.materiaal } : {}), aantal: s.cellen.length, uitslag, maten: i.maten });
  });
  uit.plan.inzetten = plan;
  return delen;
}
