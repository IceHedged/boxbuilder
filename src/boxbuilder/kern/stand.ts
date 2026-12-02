// H20.5, AZ4 (plan 0.6): "open" heeft één bron. Voorblad, handleiding, 3D-weergave en templatekaart rekenen de
// stand van een ontwerp met deze functies: dezelfde scharnierassen, dezelfde hoeken, dezelfde lades en hetzelfde
// losse deksel. Geen DOM.
import { EENHEID, matMaal, omhulling, schuifMat, draaiMat, scharnierHoeken, transformeer, type Blok3D, type Ladebeweging, type Mat, type Scharnier, type Vec3 } from "./ruimte";

/** De stand van elke beweging: scharnieren (schuif "open – dicht"), lades (eigen schuif) en het losse deksel. */
export interface Stand {
  /** Schuif "open – dicht" (0 … 1), zoals in de 3D-weergave (scharnierHoeken). */
  open: number;
  /** Per lade-id de uitschuif (0 … 1); ontbreekt een lade, dan 0. */
  lades: Record<string, number>;
  /** Het losse deksel (kraagdoos, O1, veelhoekbak): 0 = dicht, 1 = naast de bak, omgedraaid. */
  deksel: number;
  /** AZ2: per scharnier-id een eigen stand (0 … 1), in plaats van de schuif. */
  scharnieren?: Record<string, number>;
}

/** De bewegingen van een ontwerp: de blokken, de scharnieren en de lades (zoals TemplateResultaat). */
export interface Beweging {
  blokken: Blok3D[];
  scharnieren?: Scharnier[];
  lades?: Ladebeweging[];
}

/** AZ2, TK2: een lade gaat 60 % uit; een deksel of een kap dat als lade beweegt helemaal. */
export const LADE_OPEN = 0.6;

/** Lades die helemaal bewegen (deksel van de bakkentoren D5, kappen van D7). */
function heelUit(l: Ladebeweging): boolean {
  return l.id === "deksel" || l.id === "kappen" || l.botsing === true;
}

/**
 * TK2, AZ4: de stand bij één schuif t (0 = dicht, 1 = open). D7: eerst de kappen uit, dan de klep open. Lades
 * 60 % uit, het losse deksel naast de bak.
 */
export function standBij(r: Pick<Beweging, "scharnieren" | "lades">, t: number): Stand {
  const lades = r.lades ?? [];
  const eerstSchuiven = lades.some((l) => l.botsing) && (r.scharnieren?.length ?? 0) > 0;
  const schuif = eerstSchuiven ? Math.min(1, 2 * t) : t;
  const open = eerstSchuiven ? Math.max(0, 2 * t - 1) : t;
  return {
    open,
    lades: Object.fromEntries(lades.map((l) => [l.id, heelUit(l) ? schuif : LADE_OPEN * schuif])),
    deksel: t,
  };
}

/** Zachte beweging van het losse deksel (zoals de 3D-weergave). */
export function zacht(f: number): number {
  return f * f * (3 - 2 * f);
}

/** Het losse deksel: blokken van de groep "deksel" zonder scharnier en zonder lade, alleen als er geen scharnieren zijn. */
export function losDeksel(r: Beweging): string[] {
  if ((r.scharnieren?.length ?? 0) > 0) return [];
  const inLade = new Set((r.lades ?? []).flatMap((l) => [...l.blokken, ...(l.tegen ?? [])]));
  return r.blokken.filter((b) => b.groep === "deksel" && !inLade.has(b.volgt ?? b.id)).map((b) => b.id);
}

/**
 * Het losse deksel in de 3D-weergave: het draaipunt (midden van het deksel op x = z = 0), de afstand opzij en de
 * hoogte. Gedeeld door de weergave en standVan.
 */
export function dekselMaten(r: Beweging): { midden: Vec3; opzij: number; hoogte: number } | null {
  const ids = new Set(losDeksel(r));
  if (ids.size === 0) return null;
  const deksel = omhulling(r.blokken.filter((b) => ids.has(b.id)));
  const bak = omhulling(r.blokken.filter((b) => b.groep !== "deksel"));
  return {
    midden: [0, (deksel.min[1] + deksel.max[1]) / 2, 0],
    opzij: bak.max[0] - bak.min[0] + 30,
    hoogte: deksel.max[1] - deksel.min[1],
  };
}

/** De matrix van het losse deksel bij stand f (0 … 1): naar opzij, omhoog en een halve slag om z. */
export function dekselMatrix(m: { midden: Vec3; opzij: number; hoogte: number }, f: number): Mat {
  const z = zacht(f);
  const plaats: Vec3 = [z * m.opzij, m.midden[1] + (m.hoogte / 2 - m.midden[1]) * z + Math.sin(Math.PI * z) * m.hoogte * 2, 0];
  // wereld = plaats + Rz(−π z) · (p − midden)
  return matMaal(schuifMat(plaats), matMaal(draaiMat([0, 0, 0], [0, 0, 1], -Math.PI * z), schuifMat([-m.midden[0], -m.midden[1], -m.midden[2]])));
}

/** AZ4: de matrix van elk blok in een stand (ontbreekt een blok, dan staat het stil). */
export function standMatrices(r: Beweging, stand: Stand): Map<string, Mat> {
  const uit = new Map<string, Mat>();
  const scharnieren = r.scharnieren ?? [];
  const hoeken = scharnierHoeken(scharnieren, stand.open);
  for (const [id, f] of Object.entries(stand.scharnieren ?? {})) {
    const s = scharnieren.find((x) => x.id === id);
    if (s) hoeken[id] = s.hoek * f;
  }
  const perId = new Map(scharnieren.map((s) => [s.id, s]));
  const vanBlok = new Map<string, Scharnier>();
  for (const s of scharnieren) for (const b of s.blokken) vanBlok.set(b, s);
  const ladeVan = new Map<string, { l: Ladebeweging; teken: number }>();
  for (const l of r.lades ?? []) {
    for (const b of l.blokken) ladeVan.set(b, { l, teken: 1 });
    for (const b of l.tegen ?? []) ladeVan.set(b, { l, teken: -1 });
  }
  const deksel = new Set(losDeksel(r));
  const dm = deksel.size > 0 && stand.deksel > 0 ? dekselMaten(r) : null;
  for (const b of r.blokken) {
    const id = b.volgt ?? b.id;
    let m: Mat = EENHEID;
    // hoofdstuk 9: eerst het eigen scharnier, dan de ouders (zoals de groepen in de 3D-weergave)
    for (let s = vanBlok.get(id); s; s = s.ouder ? perId.get(s.ouder) : undefined) {
      const h = hoeken[s.id] ?? 0;
      if (h !== 0) m = matMaal(draaiMat(s.punt, s.as, h), m);
    }
    const lade = ladeVan.get(id);
    if (lade) {
      const f = (stand.lades[lade.l.id] ?? 0) * lade.l.afstand * lade.teken;
      if (f !== 0) m = matMaal(schuifMat([lade.l.richting[0] * f, lade.l.richting[1] * f, lade.l.richting[2] * f]), m);
    }
    if (dm && deksel.has(id)) m = matMaal(dekselMatrix(dm, stand.deksel), m);
    uit.set(b.id, m);
  }
  return uit;
}

/**
 * AZ4: de blokken in een stand. `stand` is één schuif (TK2) of een volledige stand. Gedraaide blokken houden hun
 * vorm (AZ7). Andere blokken (stroken van een scharnier, sluiting) mogen meegegeven worden; ze volgen hun plaat.
 */
export function standVan(r: Beweging, stand: number | Stand, blokken: Blok3D[] = r.blokken): Blok3D[] {
  const s = typeof stand === "number" ? standBij(r, stand) : stand;
  const matrices = standMatrices({ ...r, blokken: [...r.blokken, ...blokken.filter((b) => !r.blokken.includes(b))] }, s);
  return blokken.map((b) => {
    const m = matrices.get(b.id);
    return m && m !== EENHEID ? transformeer(b, m) : b;
  });
}

/**
 * HM3, N57: hoe ver een scharnier open kan als de doos op de tafel staat (0 … 1 van zijn hoek). Het deel dat draait,
 * zakt niet onder het laagste punt van de gesloten doos (de klep van D3 hangt met 110° door de tafel; hij kan tot
 * ongeveer 99°). Stappen van 5 % van de hoek.
 */
export function openOpTafel(r: Beweging, id: string, blokken: Blok3D[] = r.blokken): number {
  const s = (r.scharnieren ?? []).find((x) => x.id === id);
  if (!s) return 1;
  const karton = blokken.filter((b) => b.materiaal === "karton" && !b.volgt);
  if (!karton.length) return 1;
  const tafel = omhulling(karton).min[1];
  const draait = karton.filter((b) => s.blokken.includes(b.id));
  if (!draait.length) return 1;
  for (let k = 20; k > 0; k--) {
    const open = standVan(r, { open: 0, lades: {}, deksel: 0, scharnieren: { [id]: k / 20 } }, draait);
    if (omhulling(open).min[1] >= tafel - 0.5) return k / 20;
  }
  return 0;
}

/** N57: per scharnier hoe ver het open kan boven de tafel (voor `Stand.scharnieren`). */
export function tafelHoeken(r: Beweging, blokken: Blok3D[] = r.blokken): Record<string, number> {
  return Object.fromEntries((r.scharnieren ?? []).map((s) => [s.id, openOpTafel(r, s.id, blokken)]));
}
