// H29 (bouwplan 0.8.7, stap D): de gevouwen inzetten in de cellen. Eén stuk vouwkarton per inzet (IZ1), niet bekleed
// (IZ2): geen grijsbord, geen papier. De maten komen uit cellen.ts (`inzetInCel`) en de bouwsteen (bouwstenen/inzet.ts);
// hier staan geen formules dubbel. B6, G12: deze module deelt geen code met de dragers. Geen DOM.
import { gevouwenHoogte, inzetUitslag, plateauStukken, uitsnedeGeometrie, type InzetMaten, type InzetUitslag, type Lip, type Punt, type Uitsnede } from "../../bouwstenen/inzet";
import { prismaBlok, transformeer, type Blok3D, type Mat, type Vec3 } from "../../ruimte";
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
 * IZ6: een lip als plaat (dikte d), gevouwen langs haar rillijn. `naar` zet een punt van het plateau (vanaf de rillijnen
 * linksvoor) in de wereld (x, z); `y` = de hoogte van de vouw; `omlaag`: de lip hangt omlaag (de inzet rechtop),
 * anders staat zij omhoog (het plateau op de tafel). De dikte ligt aan de kant van het gat.
 */
export function lipBlok(id: string, code: string, lip: Lip, naar: (p: Punt) => [number, number], y: number, omlaag: boolean, d: number): Blok3D {
  const [A, B] = lip.vouw;
  const lab = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const e: Punt = [(B[0] - A[0]) / lab, (B[1] - A[1]) / lab];
  let n: Punt = [-e[1], e[0]];
  const c = lip.vlak.reduce((m, p) => [m[0] + p[0] / lip.vlak.length, m[1] + p[1] / lip.vlak.length], [0, 0]);
  if ((c[0] - A[0]) * n[0] + (c[1] - A[1]) * n[1] < 0) n = [-n[0], -n[1]];
  // de richtingen in de wereld: (u, v) van het plateau → (x, z) via `naar` (zonder verschuiving)
  const o = naar([0, 0]);
  const richting = (p: Punt): Vec3 => {
    const q = naar(p);
    return [q[0] - o[0], 0, q[1] - o[1]];
  };
  const E = richting(e);
  const N = richting(n);
  // de lokale as y wijst omhoog of omlaag zodat de matrix een draaiing is (determinant +1)
  const det = (as: number) => E[0] * (as * N[2]) - E[2] * (as * N[0]);
  const as = det(1) > 0 ? 1 : -1;
  const richtingY = omlaag ? -1 : 1;
  const punten = lip.vlak.map((p) => {
    const s = (p[0] - A[0]) * e[0] + (p[1] - A[1]) * e[1];
    const w = (p[0] - A[0]) * n[0] + (p[1] - A[1]) * n[1];
    return [s, w * richtingY * as] as [number, number];
  });
  const plaat = { ...prismaBlok(id, code, GROEP_INZET, 2, punten, 0, d), materiaal: "papier" as const };
  const Aw = naar(A);
  const m: Mat = [E[0], 0, N[0], Aw[0], 0, as, 0, y, E[2], 0, N[2], Aw[1]];
  return transformeer(plaat, m);
}

/**
 * IZ1, IZ3, IZ6, IZ9: de blokken van een inzet: het plateau (dikte d) met de gaten van de uitsnedes, de vier zijden en
 * de lippen. `hoek` = de hoek links achter van de buitenmaat, op de vloer van de cel. `stand`: "dicht" = rechtop in de
 * cel (de lippen hangen omlaag); "omgekeerd" = het plateau op de tafel, de zijden en de lippen omhoog (IZ10 (d), (e);
 * x en z blijven gelijk). De blokken zijn één stuk (zoals OP7): 3D tekent ze zonder naad.
 */
export function inzetBlokken(id: string, code: string, m: InzetMaten, uitsnedes: Uitsnede[], hoek: Vec3, stand: "dicht" | "omgekeerd" = "dicht"): Blok3D[] {
  const [x0, y0, z0] = hoek;
  const L = m.plateau.lengte;
  const B = m.plateau.breedte;
  // HS15, V205: het model toont de echte hoogte (de zijde + d ÷ 2); de lippen volgen de parameter (IZ6, zoals de uitslag)
  const H = gevouwenHoogte(m);
  const d = m.dikte;
  const x1 = x0 + L;
  const z1 = z0 + B;
  const dicht = stand === "dicht";
  // het plateau en de zijden in hoogte: rechtop het plateau boven, omgekeerd onder
  const [p0, p1] = dicht ? [y0 + H - d, y0 + H] : [y0, y0 + d];
  const [z0y, z1y] = dicht ? [y0, y0 + H - d] : [y0 + d, y0 + H];
  const stuk = id;
  const uit: Blok3D[] = [];
  const geo = uitsnedes.map((u) => uitsnedeGeometrie(u, m.hoogte));
  // V148: x en y van het plateau vanaf de rillijnen (d ÷ 2 binnen de buitenmaat); y vanaf de voorrand (+z)
  const naar = ([u, v]: Punt): [number, number] => [x0 + d / 2 + u, z1 - d / 2 - v];
  const gaten = geo.map((g) => g.omtrek.map(([u, v]) => [u + d / 2, v + d / 2] as Punt));
  if (gaten.length === 0) uit.push(blok(`${id}.plateau`, code, [x0, p0, z0], [x1, p1, z1]));
  else {
    // IZ4: het plateau rond de gaten (de lippen zijn omgevouwen): stukken met de vorm van het gat als rand
    const st = plateauStukken(L, B, gaten);
    st.forEach((p, k) => {
      const wereld = p.map(([u, v]) => [x0 + u, z1 - v] as [number, number]);
      uit.push({ ...prismaBlok(`${id}.plateau.${k + 1}`, code, GROEP_INZET, 1, wereld, p0, p1), materiaal: "papier" });
    });
  }
  // de vier zijden: achter en voor over de hele lengte, links en rechts ertussen
  uit.push(
    blok(`${id}.achter`, code, [x0, z0y, z0], [x1, z1y, z0 + d]),
    blok(`${id}.voor`, code, [x0, z0y, z1 - d], [x1, z1y, z1]),
    blok(`${id}.links`, code, [x0, z0y, z0 + d], [x0 + d, z1y, z1 - d]),
    blok(`${id}.rechts`, code, [x1 - d, z0y, z0 + d], [x1, z1y, z1 - d]),
  );
  // IZ6: de lippen, omgevouwen langs hun rillijn (rechtop: omlaag onder het plateau; omgekeerd: omhoog)
  geo.forEach((g, i) => g.lippen.forEach((l, k) => uit.push(lipBlok(`${id}.lip${i + 1}.${k + 1}`, code, l, naar, dicht ? p0 : p1, dicht, d))));
  return uit.map((b) => ({ ...b, groep: GROEP_INZET, stuk }));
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
