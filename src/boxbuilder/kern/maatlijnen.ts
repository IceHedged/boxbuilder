// Bouwplan 0.8.4, 6.7 (MO1): maat op het model. Per zichtbare parameter een maatlijn { van, naar } in
// wereldcoördinaten (dicht, zoals de blokken), of een punt bij Punt en Aantal. Per template een eigen functie, uit
// dezelfde blokken en maten als `bereken`. Geen DOM. De weergave zet de lijn om naar het scherm en laat hem met het
// blok `volgt` meebewegen (MO5: open en dicht, lades).
//
// Twee soorten lijnen:
// - op de rand van de blokken (binnen- en buitenmaten, hoogtes): de lengte komt uit de 3D-opbouw zelf; MO6 controleert
//   dat hij gelijk is aan de waarde;
// - een kleine maat zonder eigen rand in 3D (speling, uitsteek, afstand, inhoud …): een lijn met de lengte van de waarde
//   op de plaats waar hij hoort (SP6: zo eenvoudig mogelijk; genoteerd in de status).
import { vormVan } from "./contract/vormen";
import { isTorenBasis } from "./modulair/basis";
import type { Ontwerp } from "./ontwerp";
import type { Blok3D, Vec3 } from "./ruimte";
import type { TemplateResultaat } from "./templates/type";

export interface Maatlijn {
  naam: string;
  waarde: number;
  van: Vec3;
  naar: Vec3;
  /** het blok waarmee de lijn meebeweegt (deksel, klep, lade) */
  volgt?: string;
}

export interface Maatpunt {
  naam: string;
  waarde: number;
  punt: Vec3;
  volgt?: string;
}

export type Maat = Maatlijn | Maatpunt;

export const isPunt = (m: Maat): m is Maatpunt => "punt" in m;

export function lengte(m: Maatlijn): number {
  return Math.hypot(m.naar[0] - m.van[0], m.naar[1] - m.van[1], m.naar[2] - m.van[2]);
}

interface Doos {
  min: Vec3;
  max: Vec3;
}

type As = 0 | 1 | 2;

/** Het gereedschap van één template: waarden, blokken en de lijnen die erbij komen. */
class Bouw {
  readonly uit: Maat[] = [];
  readonly #blokken: Map<string, Blok3D>;

  constructor(
    private readonly o: Ontwerp,
    private readonly r: TemplateResultaat,
  ) {
    this.#blokken = new Map(r.blokken.map((b) => [b.id, b]));
  }

  /** De waarde zoals het veld hem toont: afgeleid (berekend) gaat voor de invoer. */
  waarde(n: string): number | undefined {
    return this.r.afgeleid[n] ?? this.o.parameters[n]?.waarde;
  }

  blok(id: string): Blok3D | undefined {
    return this.#blokken.get(id);
  }

  /** De omvattende doos van blokken (een lijst ids of een groep). */
  doos(kies: string[] | ((b: Blok3D) => boolean)): Doos | null {
    const lijst = Array.isArray(kies) ? kies.map((id) => this.#blokken.get(id)).filter((b): b is Blok3D => !!b) : this.r.blokken.filter(kies);
    if (lijst.length === 0) return null;
    const min: Vec3 = [Infinity, Infinity, Infinity];
    const max: Vec3 = [-Infinity, -Infinity, -Infinity];
    for (const b of lijst)
      for (const i of [0, 1, 2] as const) {
        min[i] = Math.min(min[i], b.min[i]);
        max[i] = Math.max(max[i], b.max[i]);
      }
    return { min, max };
  }

  groep(g: string): Doos | null {
    return this.doos((b) => b.groep === g);
  }

  /** H27, MA7: de schotten van de doos zelf; een schot in een losse bak (MR9) heeft een eigen hoogte, niet hs. */
  schotVanDoos(): Doos | null {
    return this.doos((b) => b.groep === "schot" && (b.segment ?? "bak") === "bak");
  }

  /** 27.31 (0.9.6): de basis toren (TO1) en de basis ladetoren (LO1) van een modulaire doos. */
  get isToren(): boolean {
    // V844 (0.9.7, stap C3): de basis telt, niet het plan: een toren zonder inhoud (de omgezette Bakkentoren) heeft geen plan
    return this.o.template === "modulair" && (isTorenBasis(this.o.modulair) || !!this.r.modulair?.toren);
  }
  get isLadetoren(): boolean {
    return !!vormVan(this.r).gedraaid;
  }

  /** H17, TO1: bak i van een Bakkentoren, of de bak in laag i van een modulaire toren (zijn eigen wanden, zonder inhoud). */
  laag(i: number): Doos | null {
    return this.groep(`bak${i}`) ?? this.doos((b) => b.groep === "bak" && b.segment === `laag${i}`);
  }

  alles(): Doos | null {
    return this.doos(() => true);
  }

  /** De binnenruimte van een bak: de bodem (x, z) van zijn bovenkant tot de bovenkant van een wand. */
  binnen(bodem: string, wand: string): Doos | null {
    const a = this.blok(bodem);
    const w = this.blok(wand);
    if (!a || !w) return null;
    return { min: [a.min[0], a.max[1], a.min[2]], max: [a.max[0], w.max[1], a.max[2]] };
  }

  /** Een lijn op de rand van een doos: x en z boven op de voorkant en rechts, y op de hoek rechts voor. */
  rand(n: string, d: Doos | null, as: As, volgt?: string) {
    const w = this.waarde(n);
    if (w === undefined || !d) return;
    const van: Vec3 = [d.max[0], d.max[1], d.max[2]];
    const naar: Vec3 = [d.max[0], d.max[1], d.max[2]];
    van[as] = d.min[as];
    this.uit.push({ naam: n, waarde: w, van, naar, ...(volgt ? { volgt } : {}) });
  }

  /** Een lijn van y0 tot y1 (hoogte tussen twee vlakken), op de hoek rechts voor van een doos. */
  hoogte(n: string, d: Doos | null, y0: number | undefined, y1: number | undefined, volgt?: string) {
    const w = this.waarde(n);
    if (w === undefined || !d || y0 === undefined || y1 === undefined) return;
    this.uit.push({ naam: n, waarde: w, van: [d.max[0], y0, d.max[2]], naar: [d.max[0], y1, d.max[2]], ...(volgt ? { volgt } : {}) });
  }

  /** Een lijn met de lengte van de waarde, vanaf een punt langs een as (teken −1: de andere kant op). */
  vanaf(n: string, p: Vec3 | null, as: As, teken: 1 | -1 = 1, volgt?: string) {
    const w = this.waarde(n);
    if (w === undefined || !p || w <= 0) return;
    const naar: Vec3 = [...p];
    naar[as] += teken * w;
    this.uit.push({ naam: n, waarde: w, van: [...p], naar, ...(volgt ? { volgt } : {}) });
  }

  /** Een lijn met de lengte van de waarde, met het midden op een punt. */
  midden(n: string, p: Vec3 | null, as: As, volgt?: string) {
    const w = this.waarde(n);
    if (w === undefined || !p || w <= 0) return;
    const van: Vec3 = [...p];
    const naar: Vec3 = [...p];
    van[as] -= w / 2;
    naar[as] += w / 2;
    this.uit.push({ naam: n, waarde: w, van, naar, ...(volgt ? { volgt } : {}) });
  }

  punt(n: string, p: Vec3 | null, volgt?: string) {
    const w = this.waarde(n);
    if (w === undefined || !p) return;
    this.uit.push({ naam: n, waarde: w, punt: [...p], ...(volgt ? { volgt } : {}) });
  }
}

/** Het midden van de bovenkant van een doos (of het midden van de voorkant, `voor`). */
const boven = (d: Doos | null): Vec3 | null => (d ? [(d.min[0] + d.max[0]) / 2, d.max[1], (d.min[2] + d.max[2]) / 2] : null);
const voorBoven = (d: Doos | null): Vec3 | null => (d ? [(d.min[0] + d.max[0]) / 2, d.max[1], d.max[2]] : null);

/** Bak met bodem A en wanden B, C (kraagdoos, O1, O2, D7). */
function bakMaten(b: Bouw, bodem = "A", wand = "B1") {
  const bin = b.binnen(bodem, wand);
  b.rand("Li", bin, 0);
  b.rand("Wi", bin, 2);
  b.rand("Hi", bin, 1);
  return bin;
}

const PER_TEMPLATE: Record<string, (b: Bouw) => void> = {
  // H27, MA2 (bouwplan 0.8.5): de basisdoos van de modulaire doos heeft de maatlijnen van O1 (bak) of O2 (scharnierdoos)
  modulair: (b) => {
    // TO1 (0.9.6, stap F): een toren heeft de invoer en de maatlijnen van de Bakkentoren (H17.2)
    if (b.isToren) return PER_TEMPLATE.bakkentoren!(b);
    // LO1 (0.9.6, stap F): de romp staat dicht een kwartslag gedraaid: Li (de breedte van het front) loopt langs z, Wi
    // (de diepte) langs x
    if (b.isLadetoren) {
      const bin = b.binnen("A", "B1");
      // V623: zonder voorwand loopt A door tot de voorrand (t dieper); Wi loopt van de achterwand B1 tot de plaats van B2
      const wi = b.waarde("Wi");
      const achter = b.blok("B1");
      if (bin && wi !== undefined && achter) {
        if (achter.min[0] < (bin.min[0] + bin.max[0]) / 2) bin.max[0] = Math.min(bin.max[0], bin.min[0] + wi);
        else bin.min[0] = Math.max(bin.min[0], bin.max[0] - wi);
      }
      b.rand("Li", bin, 2);
      b.rand("Wi", bin, 0);
      b.rand("Hi", bin, 1);
      const schot = b.schotVanDoos();
      if (schot) b.rand("hs", schot, 1);
      else b.vanaf("hs", bin ? [(bin.min[0] + bin.max[0]) / 2, bin.min[1], (bin.min[2] + bin.max[2]) / 2] : null, 1);
      return;
    }
    if (b.groep("kast")) PER_TEMPLATE.o2!(b);
    else PER_TEMPLATE.o1!(b);
    // MG17 (bouwplan 0.8.7): de basis magneet heeft ook de hoogte van de voorklep K4 (zoals de Magneetdoos, MG15)
    if (b.blok("K4")) b.rand("K4", b.doos(["K4"]), 1, "K4");
    // H11.2: zonder schotten (één vak) staat hs op de bodem, in het midden van de bak (zoals bij de lade van D7)
    const bin = b.binnen("A", "B1");
    if (!b.schotVanDoos()) b.vanaf("hs", bin ? [(bin.min[0] + bin.max[0]) / 2, bin.min[1], (bin.min[2] + bin.max[2]) / 2] : null, 1);
    // MR15, MO1 (bouwplan 0.8.6, MU26: de Theedoos): de hoogte van het deksel van de basis bak, langs het deksel
    b.rand("hd", b.groep("deksel"), 1, "F");
  },
  kraagdoos: (b) => {
    const bin = bakMaten(b);
    const kraag = b.groep("kraag");
    // H4: de kraag steekt u boven de wand uit; het deksel past er met speling s overheen
    b.vanaf("u", bin && kraag ? [kraag.max[0], bin.max[1], kraag.max[2]] : null, 1);
    b.vanaf("s", kraag ? [0, kraag.max[1], kraag.max[2]] : null, 2);
    b.rand("hd", b.groep("deksel"), 1, "F");
  },
  o1: (b) => {
    bakMaten(b);
    b.rand("hs", b.schotVanDoos(), 1);
  },
  o2: (b) => {
    const bin = bakMaten(b);
    b.rand("hs", b.schotVanDoos(), 1);
    const bak = b.groep("bak");
    const kast = b.groep("kast");
    b.vanaf("uk", bak && kast ? [bak.max[0], kast.min[1], 0] : null, 0);
    b.vanaf("g", kast && bin ? [0, bin.max[1], kast.min[2]] : null, 1);
  },
  // H28, MG15 (0.8.5): de Magneetdoos: zoals O2, met de hoogte van de voorklep K4 (zonder schot: hs vanaf de bodem)
  magneetdoos: (b) => {
    const bin = bakMaten(b);
    const schot = b.groep("schot");
    if (schot) b.rand("hs", schot, 1);
    else b.vanaf("hs", bin ? [(bin.min[0] + bin.max[0]) / 2, bin.min[1], (bin.min[2] + bin.max[2]) / 2] : null, 1);
    const bak = b.groep("bak");
    const kast = b.groep("kast");
    b.vanaf("uk", bak && kast ? [bak.max[0], kast.min[1], 0] : null, 0);
    b.vanaf("g", kast && bin ? [0, bin.max[1], kast.min[2]] : null, 1);
    b.rand("K4", b.doos(["K4"]), 1, "K4");
  },
  o3a: (b) => {
    const bak = b.groep("bak");
    const a = b.blok("A1");
    const vloer: Vec3 | null = a && bak ? [(bak.min[0] + bak.max[0]) / 2, a.max[1], (bak.min[2] + bak.max[2]) / 2] : null;
    // de inhoud (het boek) ligt in de buitenbak
    b.midden("L", vloer, 0);
    b.midden("W", vloer, 2);
    b.vanaf("T", vloer, 1);
    b.vanaf("Hb", a && bak ? [bak.max[0], a.max[1], bak.max[2]] : null, 1);
    const deksel = b.groep("deksel");
    b.vanaf("c", deksel && bak ? [bak.max[0], deksel.max[1], 0] : null, 0, 1, "A2");
    const kast = b.groep("kast");
    b.vanaf("uk", kast && deksel ? [deksel.max[0], kast.min[1], 0] : null, 0);
    b.vanaf("g", kast ? [0, kast.min[1], kast.min[2]] : null, 1);
  },
  o3: (b) => kastMetRomp(b, "G"),
  o4: (b) => {
    kastMetRomp(b, "K4");
    const k0 = b.blok("K0");
    const kast = b.groep("kast");
    b.punt("naad", k0 && kast ? [0, kast.min[1] + (b.waarde("naad") ?? 0), k0.max[2]] : null);
    b.rand("hs", b.groep("schot"), 1);
  },
  o5: (b) => ladekast(b),
  chitsu: (b) => {
    const p2 = b.blok("P2");
    const vloer: Vec3 | null = p2 ? [(p2.min[0] + p2.max[0]) / 2, p2.max[1], (p2.min[2] + p2.max[2]) / 2] : null;
    b.midden("W", vloer, 0);
    b.midden("H", vloer, 2);
    b.vanaf("T", vloer, 1);
    const kast = b.groep("kast");
    b.vanaf("g", kast ? [kast.min[0], kast.max[1], 0] : null, 0, -1);
  },
  bakkentoren: (b) => {
    const toren = b.groep("helft") ?? b.alles();
    b.rand("H", toren, 1);
    const bak1 = b.laag(1);
    const bodem = b.blok("L1A") ?? b.blok("laag1~A");
    const vloer: Vec3 | null = bak1 && bodem ? [(bak1.min[0] + bak1.max[0]) / 2, bodem.max[1], bak1.max[2]] : null;
    b.midden("Ab", vloer, 0);
    b.midden("Db", bak1 && bodem ? [bak1.max[0], bodem.max[1], (bak1.min[2] + bak1.max[2]) / 2] : null, 2);
    b.rand("hb", bak1, 1);
    b.punt("n", boven(b.laag(b.waarde("n") ?? 1)));
    b.vanaf("vo", toren && bak1 ? [toren.max[0], bak1.min[1], toren.max[2]] : null, 1, -1);
    const laatste = b.laag(b.waarde("n") ?? 1);
    b.vanaf("vb", toren && laatste ? [toren.max[0], laatste.max[1], toren.max[2]] : null, 1);
    b.vanaf("c", bak1 ? [bak1.max[0], bak1.max[1], 0] : null, 0);
    const bak2 = b.laag(2);
    b.vanaf("v", bak1 && bak2 ? [bak1.max[0], bak1.max[1], bak1.max[2]] : null, 1);
    const deksel = b.groep("deksel");
    b.vanaf("hd", deksel ? [deksel.max[0], deksel.max[1], deksel.max[2]] : null, 1, -1, "KA");
    b.vanaf("sd", deksel && toren ? [toren.max[0], deksel.max[1], 0] : null, 0, 1, "KA");
  },
  d2: (b) => {
    ladekast(b);
    b.rand("Kx", b.groep("kast"), 0);
    b.rand("Kz", b.groep("kast"), 2);
    b.rand("Kh", b.groep("kast"), 1);
    const alles = b.alles();
    b.rand("Mx", alles, 0);
    b.rand("Mz", alles, 2);
    b.rand("Mh", alles, 1);
    // de deellijn: punten langs de voorkant (S) en de achterkant (PL, PR), vanaf links
    const x = (n: string) => (alles ? alles.min[0] + (b.waarde(n) ?? 0) : 0);
    b.punt("S", alles ? [x("S"), alles.max[1], alles.max[2]] : null);
    b.punt("PL", alles ? [x("PL"), alles.max[1], alles.min[2]] : null);
    b.punt("PR", alles ? [x("PR"), alles.max[1], alles.min[2]] : null);
  },
  d3: (b) => {
    const alles = b.alles();
    b.rand("L", alles, 0);
    b.rand("W", alles, 2);
    b.rand("H", alles, 1);
    const x = (n: string) => (alles ? alles.min[0] + (b.waarde(n) ?? 0) : 0);
    b.punt("a", alles ? [x("a"), alles.max[1], alles.max[2]] : null);
    b.punt("b", alles ? [x("b"), alles.max[1], alles.max[2]] : null);
    b.punt("naad", voorBoven(alles));
    b.punt("hoek", boven(alles));
    const kraag = b.groep("kraag");
    b.vanaf("hk", kraag && alles ? [kraag.max[0], alles.min[1], kraag.max[2]] : null, 1);
    const bak = b.blok("A");
    b.vanaf("hs", kraag && bak ? [0, bak.max[1], 0] : null, 1);
  },
  d4: (b) => {
    const bak = b.groep("bak");
    b.rand("Mx", bak, 0);
    b.rand("Mz", bak, 2);
    b.rand("Mh", bak, 1);
  },
  d6: (b) => {
    const alles = b.alles();
    b.rand("S", alles, 0);
    b.rand("H", alles, 1);
  },
  d7: (b) => {
    const bin = bakMaten(b);
    // D7: de kap (lengte e) schuift over de bak; de overlap en de uitsparing (straal) op de middenklep
    const ka = b.blok("KA2");
    const ku = b.blok("KU2");
    b.vanaf("e", ka && ku ? [ka.max[0], ku.max[1], ku.max[2]] : null, 0, -1, "KA2");
    const mk = b.blok("MK");
    b.vanaf("ov", mk ? [mk.max[0], mk.max[1], 0] : null, 0, -1);
    // de uitsparing (een gat midden in de middenklep): de straal vanaf het midden
    b.vanaf("ru", mk && bin ? [(mk.min[0] + mk.max[0]) / 2, mk.max[1], (mk.min[2] + mk.max[2]) / 2] : null, 0);
  },
  veelhoek: (b) => {
    const a = b.blok("A");
    const bak = b.groep("bak");
    b.rand("W", a ? { min: [a.min[0], a.max[1], a.min[2]], max: [a.max[0], a.max[1], a.max[2]] } : null, 0);
    b.hoogte("Hi", bak, a?.max[1], bak?.max[1]);
    b.punt("n", boven(bak));
    b.vanaf("u", bak ? [0, bak.max[1], 0] : null, 1);
  },
};

/** O3, O4: kast met romp (bodem A, tussenplaat T, voorwand RV), lade, bovenbak en dekselbak. */
function kastMetRomp(b: Bouw, dekselBlok: string) {
  const a = b.blok("A");
  const t = b.blok("T");
  const rv = b.blok("RV");
  const romp = a ? { min: [a.min[0], a.max[1], a.min[2]] as Vec3, max: [a.max[0], a.max[1], a.max[2]] as Vec3 } : null;
  b.rand("Li", romp, 0);
  b.rand("Wi", romp, 2);
  b.hoogte("Hk", romp, a?.max[1], t?.min[1]);
  b.hoogte("Hb", romp, t?.max[1], rv?.max[1]);
  const kast = b.groep("kast");
  const deksel = b.groep("deksel");
  const k1 = b.blok("K1");
  b.vanaf("Hd", deksel && k1 ? [deksel.max[0], k1.max[1], 0] : null, 1, 1, dekselBlok);
  b.vanaf("c", deksel && romp ? [romp.max[0], deksel.max[1] - 2, 0] : null, 0, 1, dekselBlok);
  b.vanaf("uk", kast && deksel ? [kast.max[0], kast.min[1], 0] : null, 0);
  b.vanaf("g", kast ? [0, kast.max[1], kast.min[2]] : null, 1);
  const lv = b.blok("LV2");
  b.vanaf("r", lv ? [0, lv.max[1], lv.max[2]] : null, 2, 1, "LB");
  const lade = b.groep("lade");
  if (!b.groep("schot")) b.vanaf("hs", lade ? [0, (b.blok("LB")?.max[1] ?? lade.min[1]), 0] : null, 1, 1, "LB");
}

/** O5, D2: kast met legplanken P1 … en lades. */
function ladekast(b: Bouw) {
  const p1 = b.blok("P1");
  const p2 = b.blok("P2") ?? b.blok(`P${(b.waarde("n") ?? 1) + 1}`);
  const vak = p1 ? { min: [p1.min[0], p1.max[1], p1.min[2]] as Vec3, max: [p1.max[0], p1.max[1], p1.max[2]] as Vec3 } : null;
  b.rand("Bi", vak, 0);
  b.rand("D", vak, 2);
  b.hoogte("Hk", vak, p1?.max[1], p2?.min[1]);
  b.punt("n", voorBoven(b.groep("kast")));
  const lv = b.blok("LV1b");
  b.vanaf("r", lv ? [0, lv.max[1], lv.max[2]] : null, 2, 1, "LB1");
}

/** MO1: de maatlijnen van een ontwerp (dicht, wereldcoördinaten). */
export function maatlijnen(o: Ontwerp, r: TemplateResultaat): Maat[] {
  const b = new Bouw(o, r);
  PER_TEMPLATE[o.template]?.(b);
  return b.uit;
}
