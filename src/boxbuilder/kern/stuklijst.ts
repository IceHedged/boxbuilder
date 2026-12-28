// H14: effectieve stuklijst: de stuklijst na uitzonderingen, vrije en verwijderde delen uit vrij boetseren.
// Elke uitvoer leest deze functie (F1): stuklijst in de app, grijsbordindeling, handleiding, PDF, print 1:1.
// Zuiver, geen DOM. Alle maten in mm.
import { rondKarton, type Afronding } from "./afronden";
import type { Plaat } from "./bouwstenen/karton";
import { oudeSchotcode } from "./plaatnamen";
import { standaardInstellingen, type Onderdeel, type Ontwerp } from "./ontwerp";
import type { Blok3D } from "./ruimte";
import type { TemplateMelding, TemplateResultaat } from "./templates/type";

export interface Stukregel extends Plaat {
  /** H14, E3, G1: naam in de stuklijst; een uitzondering heet zoals het blok in 3D (B2, H1, P3, V1). */
  label: string;
  /** H14, E6: dikte van het karton (t, of de maat van de diktegreep). */
  dikte: number;
  /** H14, E4: regel met een eigen maat (uitzondering). */
  eigenMaat?: boolean;
  /** H14, E4: de parametrische maat van een uitzondering. */
  parameter?: { lengte: number; breedte: number; dikte: number };
  /** H14, E7: vrij deel. */
  vrij?: boolean;
  /** H14, E8: aantal verwijderde exemplaren; bij aantal 0 staat de regel doorgestreept. */
  verwijderd?: number;
  doorgestreept?: boolean;
  /** 3D-blokken van deze regel (zo ver bekend). */
  blokken?: string[];
}

export interface Stuklijst {
  karton: Stukregel[];
  /** H14, E7: groep "Vrije delen". */
  vrij: Stukregel[];
  meldingen: TemplateMelding[];
}

const AFWIJKING = 0.01;
const gelijk = (a: number, b: number) => Math.abs(a - b) < AFWIJKING;
const maten = (b: Pick<Blok3D, "min" | "max">): [number, number, number] => [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]];
const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/** H14, E2: dikte-as = de as met de maat het dichtst bij t (bij gelijke afstand de dunste). */
function dikteAs(d: [number, number, number], t: number): 0 | 1 | 2 {
  let beste: 0 | 1 | 2 = 0;
  for (const i of [1, 2] as const) {
    const a = Math.abs(d[i] - t);
    const b = Math.abs(d[beste] - t);
    if (a < b - 1e-9 || (Math.abs(a - b) <= 1e-9 && d[i] < d[beste])) beste = i;
  }
  return beste;
}

/**
 * H14, E2: koppeling van een blok aan een regel: welke as is "lengte", welke "breedte"?
 * Vergelijkt de parametrische blokmaat met de plaatmaat (exact of afgerond, verschil < 0,01).
 */
function koppel(b: Blok3D, regels: Stukregel[], t: number): { regel: Stukregel; lengte: 0 | 1 | 2; breedte: 0 | 1 | 2; dikte: 0 | 1 | 2 } | null {
  const d = maten(b);
  const dk = dikteAs(d, t);
  const [a, c] = ([0, 1, 2] as const).filter((i) => i !== dk) as [0 | 1 | 2, 0 | 1 | 2];
  const past = (w: number, p: Stukregel, k: "lengte" | "breedte") => gelijk(w, p[k]) || gelijk(w, p.exact[k]);
  for (const regel of regels) {
    if (regel.code !== b.code || regel.eigenMaat || regel.vrij) continue;
    if (past(d[a], regel, "lengte") && past(d[c], regel, "breedte")) return { regel, lengte: a, breedte: c, dikte: dk };
    if (past(d[c], regel, "lengte") && past(d[a], regel, "breedte")) return { regel, lengte: c, breedte: a, dikte: dk };
  }
  return null;
}

/** Maat van een opgeslagen onderdeel per as (x = lengte, y = dikte, z = breedte; B5). */
const onderdeelMaten = (o: Onderdeel): [number, number, number] => [o.lengte, o.dikte, o.breedte];

/** H14, E7: een vrij deel: de dunste maat is de dikte, de andere twee de plaat (grootste eerst). */
function vrijeRegel(id: string, o: Onderdeel, afronding: Afronding): Stukregel {
  const d = onderdeelMaten(o);
  const dk = d.indexOf(Math.min(...d));
  const [l, b] = d.filter((_, i) => i !== dk).sort((x, y) => y - x) as [number, number];
  return {
    code: o.code,
    label: id,
    lengte: rondKarton(l, afronding),
    breedte: rondKarton(b, afronding),
    exact: { lengte: r6(l), breedte: r6(b) },
    afronding,
    aantal: 1,
    meetNa: false,
    dikte: r6(d[dk]!),
    vrij: true,
    blokken: [id],
  };
}

/** H14, E1: de stuklijst na uitzonderingen, vrije delen en verwijderde delen. */
export function effectieveStuklijst(ontwerp: Ontwerp, resultaat: TemplateResultaat): Stuklijst {
  const t = ontwerp.instellingen.t ?? standaardInstellingen.t;
  // H27.23, DI4: een deel met een eigen dikte houdt haar; de rest t (E6)
  const regels: Stukregel[] = resultaat.karton.map((p) => ({ ...p, exact: { ...p.exact }, label: p.code, dikte: p.dikte ?? t }));
  const vrij: Stukregel[] = [];
  const meldingen: TemplateMelding[] = [];
  const onderdelen = ontwerp.onderdelen ?? {};

  for (const b of resultaat.blokken) {
    const o = onderdelen[b.id];
    if (!o) continue;
    const k = koppel(b, regels, t);
    if (!k) {
      if (o.status === "vrij") vrij.push(vrijeRegel(b.id, o, "overig"));
      continue;
    }
    const { regel } = k;
    // E3: de uitzondering haalt één exemplaar uit de regel
    regel.aantal -= 1;
    if (o.status === "verwijderd") {
      // E8: één exemplaar minder; bij 0 doorgestreept, met de melding van H8.3, regel 5
      regel.verwijderd = (regel.verwijderd ?? 0) + 1;
      meldingen.push({ code: "deel-verwijderd", waarden: { deel: b.toon ?? b.id } });
      continue;
    }
    if (o.status === "vrij") {
      // H8.3, regel 5: een verplaatst deel is een vrij onderdeel (E7)
      vrij.push(vrijeRegel(b.id, o, regel.afronding));
      continue;
    }
    // E2, E5: eigen maat langs de gekoppelde assen, afgerond zoals het deel zelf (H1.1); intern exact
    const e = onderdeelMaten(o);
    const eigen: Stukregel = {
      ...regel,
      label: b.toon ?? b.id,
      aantal: 1,
      lengte: rondKarton(e[k.lengte], regel.afronding),
      breedte: rondKarton(e[k.breedte], regel.afronding),
      exact: { lengte: r6(e[k.lengte]), breedte: r6(e[k.breedte]) },
      dikte: r6(e[k.dikte]),
      eigenMaat: true,
      parameter: { lengte: regel.lengte, breedte: regel.breedte, dikte: regel.dikte },
      blokken: [b.toon ?? b.id],
    };
    // V994: de plaats van de inkeping hoort bij de maat van de template
    delete eigen.sleuven;
    delete eigen.verwijderd;
    delete eigen.doorgestreept;
    // E3: direct na de regel waar hij uit komt (na eerdere uitzonderingen van die regel)
    let plek = regels.indexOf(regel) + 1;
    while (regels[plek]?.eigenMaat && regels[plek]!.code === regel.code) plek += 1;
    regels.splice(plek, 0, eigen);
  }

  // E7: nieuwe vrije delen (niet in de parametrische blokken)
  for (const [id, o] of Object.entries(onderdelen)) {
    if (o.status !== "vrij" || resultaat.blokken.some((b) => b.id === id)) continue;
    const zelfde = regels.find((r) => r.code === o.code) ?? regels.find((r) => oudeSchotcode(r.code) === o.code);
    vrij.push(vrijeRegel(id, o, zelfde?.afronding ?? "overig"));
  }

  // labels per exemplaar voor de grijsbordindeling: bij een gesplitste regel de blok-ids die overblijven
  const gesplitst = new Set(regels.filter((r) => r.eigenMaat || (r.verwijderd ?? 0) > 0).map((r) => r.code));
  const weg = new Set(Object.keys(onderdelen));
  for (const b of resultaat.blokken) {
    if (!gesplitst.has(b.code) || weg.has(b.id)) continue;
    const k = koppel(b, regels, t);
    if (k) k.regel.blokken = [...(k.regel.blokken ?? []), b.toon ?? b.id];
  }

  const karton = regels
    .filter((r) => r.aantal > 0 || (r.verwijderd ?? 0) > 0)
    .map((r) => (r.aantal === 0 ? { ...r, doorgestreept: true } : r));
  return { karton, vrij, meldingen };
}

/** Alle delen om te snijden (karton en vrije delen), zonder doorgestreepte regels. */
export function teSnijden(s: Stuklijst): Stukregel[] {
  return [...s.karton.filter((r) => r.aantal > 0), ...s.vrij];
}
