// H27.31, RP1, RP3, RP5 (hierheen uit ladetoren.ts, onderhoud 0.9.9): een berekende romp op haar plaats in een doos met meer
// rompen zetten: haar blokken, haar bewegingen, haar namen en haar band. De toren, de ladetoren en de zwenkdoos gebruiken
// dit alle drie. Zuivere functies, geen DOM.
import type { Bekledingsvlak, Zijde6 } from "../bekleding/vlakken";
import { matPunt, matRichting, transformeer, vlakAssen, type Blok3D, type Ladebeweging, type Mat, type Scharnier, type Vec3 } from "../ruimte";
import type { LinnenScharnier } from "../scharnieren";
import type { Linnendeel, TemplateResultaat, VangerResultaat } from "../templates/type";
import { BASIS } from "./basis";
import type { CelPlaats, RompBak } from "./module/gedeeld";
import { BAK_BEWEGING } from "./module/lade";
import { vangerAssen } from "./module/vanger";

const r6 = (x: number) => Math.round(x * 1e6) / 1e6 + 0;

/** RP1, LO1: wat de kern per romp van het resultaat bijhoudt. */
export interface LadetorenRomp {
  /** De naam van de romp ("bak" = links, "rompRechts"). */
  romp: string;
  /** Het voorvoegsel van haar ids en paden ("" voor de linker romp, "rompRechts~"). */
  voor: string;
  /** De id van haar scharnier. */
  scharnier: string;
  /** De matrix van haar eigen assen (voor = +z, het midden van de romp op x = z = 0) naar de dichte stand in de toren. */
  matrix: Mat;
  /** RP5: het nummer van haar soort (0 = de eerste). */
  soort: number;
}

/** TO1, M9 (0.9.6): is deze matrix een spiegeling (de determinant van haar draaideel is negatief)? */
export function gespiegeld(m: Mat): boolean {
  return m[0] * (m[5] * m[10] - m[6] * m[9]) - m[1] * (m[4] * m[10] - m[6] * m[8]) + m[2] * (m[4] * m[9] - m[5] * m[8]) < 0;
}

/** Een blok een kwartslag (of een andere starre stand) verder: een rechte doos blijft een rechte doos zonder `vorm`. */
export function plaatsBlok(b: Blok3D, m: Mat): Blok3D {
  if (b.vorm) return transformeer(b, m);
  const { sleep: _s, greep: _g, prisma, ...rest } = b;
  void _s;
  void _g;
  const a = matPunt(m, b.min);
  const c = matPunt(m, b.max);
  const min: Vec3 = [r6(Math.min(a[0], c[0])), r6(Math.min(a[1], c[1])), r6(Math.min(a[2], c[2]))];
  const max: Vec3 = [r6(Math.max(a[0], c[0])), r6(Math.max(a[1], c[1])), r6(Math.max(a[2], c[2]))];
  if (!prisma) return { ...rest, min, max };
  // het prisma draait mee: zijn as wordt de as waar de oude as heen wijst; de punten in het vlak van de nieuwe as
  const e: Vec3 = [0, 0, 0];
  e[prisma.as] = 1;
  const naar = matRichting(m, e).map(Math.abs);
  const as = naar.indexOf(Math.max(...naar)) as 0 | 1 | 2;
  const [u, v] = vlakAssen(prisma.as);
  const [nu, nv] = vlakAssen(as);
  const punten = prisma.punten.map(([x, y]) => {
    const q: Vec3 = [0, 0, 0];
    q[u] = x;
    q[v] = y;
    q[prisma.as] = b.min[prisma.as];
    const w = matPunt(m, q);
    return [r6(w[nu]), r6(w[nv])] as [number, number];
  });
  // TO1, M9 (0.9.6): een spiegeling keert de omloop van de veelhoek om (zoals `spiegelZ` van de Bakkentoren)
  return { ...rest, min, max, prisma: { as, punten: gespiegeld(m) ? punten.reverse() : punten } };
}

/**
 * MG22–MG24, LO1 (herstel na de controle): een ladevanger (of het magneetpaar van een klep of een deurtje) van een romp
 * op haar plaats in de toren. De plaatsen `inLade` en `inWand` zijn gemeten vanaf het minimum van de plaat langs de assen
 * van de romp; de romp staat een kwartslag gedraaid, dus de assen draaien mee (`assen`) en een as die omkeert, meet
 * vanaf het andere eind van de plaat. `blokken`: de platen in de assen van de romp (vóór het plaatsen).
 */
function plaatsVanger(v: VangerResultaat, m: Mat, blokken: ReadonlyMap<string, Blok3D>): VangerResultaat {
  const eigen = vangerAssen(v);
  const naar = (i: 0 | 1 | 2): { as: 0 | 1 | 2; teken: 1 | -1 } => {
    const e: Vec3 = [0, 0, 0];
    e[i] = 1;
    const w = matRichting(m, e);
    const grootte = w.map(Math.abs);
    const as = grootte.indexOf(Math.max(...grootte)) as 0 | 1 | 2;
    return { as, teken: w[as]! < 0 ? -1 : 1 };
  };
  const a = naar(eigen.a);
  const h = naar(eigen.h);
  const d = naar(eigen.d);
  const keer = (plaat: Blok3D | undefined, q: { x: number; y: number }): { x: number; y: number } => {
    if (!plaat) return q;
    const maat = (as: 0 | 1 | 2) => plaat.max[as]! - plaat.min[as]!;
    return { ...q, x: a.teken < 0 ? r6(maat(eigen.a) - q.x) : q.x, y: h.teken < 0 ? r6(maat(eigen.h) - q.y) : q.y };
  };
  return {
    ...v,
    inLade: v.inLade.map((q) => keer(blokken.get(v.lade), q)),
    inWand: v.inWand.map((q) => keer(blokken.get(v.wand), q)),
    assen: { a: a.as, h: h.as, d: d.as, naar: (eigen.naar * d.teken) as 1 | -1, onder: matRichting(m, eigen.onder).map(r6) as Vec3 },
  };
}

const PAD = /^\d+\.\d+\.\d+(\/\d+\.\d+\.\d+)*$/;
/** Velden met een vaste betekenis: hun tekst is geen id of pad, ook niet als zij toevallig gelijk is aan een id (de code A, het blok A). */
const GEEN_ID = new Set(["code", "groep", "materiaal", "type", "stap", "soort", "kant", "zijde", "deel", "vorm", "paar", "naam", "laag", "zichtbaar", "methode", "richting", "alleen", "randen", "greep", "plank", "module"]);

/** De velden die een eigen naam binnen één romp dragen: een id, de plaat van een blok in delen (`stuk`) en het vel van een strook. */
const NAAM_VELD = new Set(["id", "stuk", "vel"]);

/** Alle teksten onder een veld met een naam (`NAAM_VELD`) in een structuur. */
function idsIn(x: unknown, uit: Set<string>): void {
  if (Array.isArray(x)) for (const y of x) idsIn(y, uit);
  else if (x && typeof x === "object") {
    for (const [k, v] of Object.entries(x)) {
      if (NAAM_VELD.has(k) && typeof v === "string") uit.add(v);
      else idsIn(v, uit);
    }
  }
}

/**
 * RP1: de ids en de paden van de rechter romp met haar naam ervoor ("rompRechts~B1", "rompRechts~0.0.0"), zodat elk blok,
 * elk vlak, elke lade en elk scharnier in de toren één id heeft. Het segment "bak" wordt de naam van de romp. RP5: met
 * `codes` krijgen de codes van haar kartondelen de letter R erachter (een romp met een eigen inhoud: eigen codes).
 */
function metRompNaam<T>(x: T, ids: ReadonlySet<string>, romp: string, voor: string, codes: ReadonlySet<string> | undefined, letter: string, sleutel = "", idVoor = voor): T {
  if (typeof x === "string") {
    if (sleutel === "code") return (codes?.has(x) ? `${x}${letter}` : x) as unknown as T;
    if (sleutel === "segment") return (x === BASIS.ladetoren.segment ? romp : `${voor}${x}`) as unknown as T;
    if (GEEN_ID.has(sleutel)) return x;
    // een pad (ook de id van een lade: het pad van haar cel) krijgt het voorvoegsel van de paden; elke andere id dat van de ids
    if (PAD.test(x)) return `${voor}${x}` as unknown as T;
    if (ids.has(x)) return `${idVoor}${x}` as unknown as T;
    const bak = /^bak\.(.+)$/.exec(x);
    if (bak && PAD.test(bak[1]!)) return `bak.${voor}${bak[1]}` as unknown as T;
    return x;
  }
  if (Array.isArray(x)) return x.map((y) => metRompNaam(y, ids, romp, voor, codes, letter, sleutel, idVoor)) as unknown as T;
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, metRompNaam(v, ids, romp, voor, codes, letter, k, idVoor)])) as T;
  return x;
}

/** RP1, RP3 (0.9.6): de keuzes bij het plaatsen van een romp die niet voor elke basis gelijk zijn. */
export interface PlaatsOpties {
  /**
   * TO1: het voorvoegsel van de ids van de romp als dat een ander is dan dat van haar paden: de eerste bak van de toren
   * heeft paden zonder voorvoegsel (RP1) en ids met `laag1~` (in de toren staan meer bakken met een blok A). Ontbreekt =
   * het voorvoegsel van de paden (`info.voor`).
   */
  idVoor?: string;
  /** RP3 (a): de fase waarin de modules van de romp openen (standaard 2: na de romp zelf); een lade in een losse bak één later. */
  fase?: number;
  /**
   * TO1, BT1: de romp staat vast (een bak in helft A van de toren): de scharnieren van haar modules hebben geen ouder,
   * haar lades zitten in geen scharnier, en `scharnier` (de uitkomst) heeft geen betekenis.
   */
  vast?: boolean;
}

/** De delen van één romp op haar plaats in de toren. */
export interface GeplaatsteRomp {
  info: LadetorenRomp;
  r: TemplateResultaat;
  blokken: Blok3D[];
  scharnier: Scharnier;
  scharnieren: Scharnier[];
  lades: Ladebeweging[];
  linnenScharnieren: LinnenScharnier[];
  cellen: CelPlaats[];
  vangers: VangerResultaat[];
  /** MU9 (stap D, V577): de losse bakken van de romp op hun plaats, voor "Uit elkaar". */
  bakken: RompBak[];
}

/** MU9 (stap D, V577): de losse bakken van een berekende romp (`r0`, in haar eigen assen) op hun plaats (`m`). */
export function rompBakkenVan(r0: Pick<TemplateResultaat, "modulair" | "blokken">, m: Mat, voor: string, idVoor: string): RompBak[] {
  const exemplaren = (r0.modulair?.bakken ?? []).flatMap((b) => b.exemplaren);
  if (!exemplaren.length) return [];
  // de bovenrand van de romp: de hoogste wand van haar bak (zoals `randDoos` bij één romp)
  const rand = Math.max(0, ...r0.blokken.filter((b) => b.groep === "bak").map((b) => plaatsBlok(b, m).max[1]));
  return exemplaren.map((e) => {
    const a = matPunt(m, e.min);
    const b = matPunt(m, e.max);
    return { pad: `${voor}${e.pad}`, min: [0, 1, 2].map((i) => r6(Math.min(a[i]!, b[i]!))) as Vec3, max: [0, 1, 2].map((i) => r6(Math.max(a[i]!, b[i]!))) as Vec3, voor: idVoor, rand: r6(rand), beweging: `${idVoor}${BAK_BEWEGING}${e.pad}` };
  });
}

/**
 * RP3 (a) (V567, V568, voorlopig): wat ONDER een dek ligt dat beweegt, komt een fase later. (1) De bewegingen recht
 * omhoog van een plateau (`plateau.<pad>`), een inzet (`inzet.<pad>`) en een losse bak (`bak.<pad>`) in een cel met een
 * klep (`klep.<pad>`), een dekseltje, een schuifdeksel of een valse bodem: eerst het dek, dan wat eronder ligt (zoals een
 * lade in een losse bak, LN2). (2) V568: elke beweging IN de ruimte van zo'n cel (haar losse bak of haar eigen ruimte,
 * `<pad>/…`): een klep, een dekseltje, een schuifdeksel, een deurtje, een lade; per dek erboven één fase. De ids zoals de
 * motor ze geeft (zonder de naam van de romp), met het aantal fasen later.
 */
export function onderDek(r: Pick<TemplateResultaat, "lades" | "scharnieren">): Map<string, number> {
  const metDek = new Set<string>();
  for (const s of r.scharnieren ?? []) if (s.id.startsWith("klep.")) metDek.add(s.id.slice(5));
  for (const l of r.lades ?? []) {
    const m = /^(?:dekseltje|schuif|vals)\.(.+)$/.exec(l.id);
    if (m) metDek.add(m[1]!);
  }
  const uit = new Map<string, number>();
  const tel = (id: string, pad: string, zelf: boolean): void => {
    let n = zelf && metDek.has(pad) ? 1 : 0;
    for (const q of metDek) if (pad.startsWith(`${q}/`)) n++;
    if (n) uit.set(id, n);
  };
  for (const l of r.lades ?? []) {
    const m = /^(plateau|inzet|bak|dekseltje|schuif|vals)\.(.+)$/.exec(l.id);
    tel(l.id, m ? m[2]! : l.id, !!m && (m[1] === "plateau" || m[1] === "inzet" || m[1] === "bak"));
  }
  for (const s of r.scharnieren ?? []) {
    const m = /^(?:klep|deurtje)\.(.+)$/.exec(s.id);
    if (m) tel(s.id, m[1]!, false);
  }
  return uit;
}

/** RP3 (a): de fase van een lade van een romp: `fase`; een lade in een losse bak één later (LN2); onder een dek per dek één later (`onderDek`). */
export function ladeFase(l: Ladebeweging, fase: number, later: ReadonlyMap<string, number>): number {
  return fase + (l.naBak ? 1 : 0) + (later.get(l.id) ?? 0);
}

/**
 * LO1, LO2, RP3: één romp op haar plaats: de blokken een kwartslag gedraaid naar de dichte stand, haar scharnier op de
 * voorrand van het middendeel (fase 1), haar lades in dat scharnier (`inScharnier`, fase 2; een lade in een losse bak
 * fase 3) en de scharnieren van haar modules met de romp als ouder (fase 2).
 * ZN1, ZN4 (0.9.6): ook een zwenkbak: `as` is dan haar eigen scharnier (recht, met haar arm als ouder); `letter` is de
 * letter achter de codes van haar kartondelen (RP5; leeg = dezelfde codes), ook voor een romp zonder voorvoegsel.
 */
export function plaatsRomp(r0: TemplateResultaat, info: LadetorenRomp, as: Omit<Scharnier, "id" | "blokken">, letter: string, opties: PlaatsOpties = {}): GeplaatsteRomp {
  let r = r0;
  const eigenCodes = letter !== "";
  const idVoor = opties.idVoor ?? info.voor;
  const fase = opties.fase ?? 2;
  if (idVoor) {
    const ids = new Set<string>();
    idsIn({ blokken: r0.blokken, bekleding: r0.bekleding, lades: r0.lades, scharnieren: r0.scharnieren, linnenScharnieren: r0.linnenScharnieren, vouwkarton: r0.vouwkarton }, ids);
    const codes = eigenCodes ? new Set(r0.karton.map((k) => k.code)) : undefined;
    const { karton, modulair: _m, afgeleid, meldingen, ...rest } = r0;
    void _m;
    const cellen = (r0.modulair?.cellen ?? []).map((c) => ({ ...c, pad: `${info.voor}${c.pad}` }));
    r = { ...metRompNaam(rest, ids, info.romp, info.voor, codes, letter, "", idVoor), karton: codes ? karton.map((k) => ({ ...k, code: `${k.code}${letter}` })) : karton, afgeleid, meldingen, modulair: { bakken: [], steunen: [], cellen } };
    // de sleutels van de segmenten: het segment "bak" heet naar de romp; een pad krijgt het voorvoegsel
    r.segmenten = Object.fromEntries(Object.entries(r0.segmenten).map(([k, v]) => [k === BASIS.ladetoren.segment ? info.romp : `${info.voor}${k}`, v]));
  }
  const m = info.matrix;
  const blokken = r.blokken.map((b) => plaatsBlok(b, m));
  // TO1, M9 (0.9.6): bij een spiegeling keert de draaizin om: de as wijst dan de andere kant op (dezelfde hoek)
  const zin = gespiegeld(m) ? -1 : 1;
  // RP3 (a) (V567, V568): wat onder een dek ligt dat beweegt, een fase later (de ids van de motor: `r0`, dezelfde volgorde)
  const later = onderDek(r0);
  const eigen = (r.scharnieren ?? []).map((s, i): Scharnier => ({ ...s, punt: matPunt(m, s.punt).map(r6) as Vec3, as: matRichting(m, s.as).map((x) => r6(zin * x)) as Vec3, ...(s.ouder || opties.vast ? {} : { ouder: info.scharnier }), fase: fase + (later.get(r0.scharnieren![i]!.id) ?? 0) }));
  const inEigen = new Set(eigen.flatMap((s) => s.blokken));
  // KB1: elk blok in ten hoogste één scharnier: de blokken van een klep of een deurtje draaien met hun eigen scharnier,
  // dat de romp als ouder heeft; al het andere (ook de lades, RP3 b) zit in het scharnier van de romp
  const scharnier: Scharnier = { id: info.scharnier, blokken: blokken.filter((b) => !b.volgt && !inEigen.has(b.id)).map((b) => b.id), ...as };
  const lades = (r.lades ?? []).map((l, i): Ladebeweging => ({ ...l, richting: matRichting(m, l.richting).map(r6) as Vec3, ...(opties.vast ? {} : { inScharnier: info.scharnier }), fase: ladeFase(r0.lades![i]!, fase, later) }));
  const linnenScharnieren = (r.linnenScharnieren ?? []).map((s): LinnenScharnier => ({ ...s, as: { punt: matPunt(m, s.as.punt).map(r6) as Vec3, richting: matRichting(m, s.as.richting).map(r6) as Vec3 }, stroken: s.stroken.map((b) => plaatsBlok(b, m)) as [Blok3D, Blok3D] }));
  const cellen = (r.modulair?.cellen ?? []).map((c) => {
    const a = matPunt(m, c.min);
    const b = matPunt(m, c.max);
    return { ...c, min: [0, 1, 2].map((i) => r6(Math.min(a[i]!, b[i]!))) as Vec3, max: [0, 1, 2].map((i) => r6(Math.max(a[i]!, b[i]!))) as Vec3 };
  });
  // MG22 (herstel na de controle): de magneten van de vangers draaien met de romp mee
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const vangers = (r.vangers ?? []).map((v) => plaatsVanger(v, m, perId));
  return { info, r, blokken, scharnier, scharnieren: eigen, lades, linnenScharnieren, cellen, vangers, bakken: rompBakkenVan(r0, m, info.voor, idVoor) };
}

/** De richting van elke zijde van een blok (`Zijde6`). */
const ZIJDE_RICHTING: Record<Zijde6, Vec3> = { links: [-1, 0, 0], rechts: [1, 0, 0], onder: [0, -1, 0], boven: [0, 1, 0], achter: [0, 0, -1], voor: [0, 0, 1] };

/**
 * LO1, V625 (LK1, GV1): een vlak dat zijn zijden bij naam noemt (een ladeplank: boven, onder en de voorrand; een dek zonder
 * de zijde bij het scharnier) staat in de assen van de romp; in de toren is de romp een kwartslag gedraaid. Zonder dit kreeg
 * de verkeerde rand van de ladeplank en de bovenplaat haar papier en bleef de voorrand in 3D en in "Klaar" kaal.
 */
export function zijdenMetRomp(v: Bekledingsvlak, m: Mat): Bekledingsvlak {
  if (!v.blokken.some((z) => z.alleen || z.zonder)) return v;
  const draai = (lijst: Zijde6[]) => lijst.map((z): Zijde6 => {
    const n = matRichting(m, ZIJDE_RICHTING[z]);
    return (Object.keys(ZIJDE_RICHTING) as Zijde6[]).find((y) => ZIJDE_RICHTING[y].reduce((s, x, i) => s + x * n[i]!, 0) > 0.9)!;
  });
  return { ...v, blokken: v.blokken.map((z) => ({ ...z, ...(z.alleen ? { alleen: draai(z.alleen) } : {}), ...(z.zonder ? { zonder: draai(z.zonder) } : {}) })) };
}

/** Gelijke regels band of lint samen (code en maat gelijk: de aantallen opgeteld). */
export function voegBand(lijsten: Linnendeel[][]): Linnendeel[] {
  const uit: Linnendeel[] = [];
  for (const b of lijsten.flat()) {
    const al = uit.find((x) => x.code === b.code && x.lengte === b.lengte && x.breedte === b.breedte);
    if (al) al.aantal += b.aantal;
    else uit.push({ ...b });
  }
  return uit;
}
