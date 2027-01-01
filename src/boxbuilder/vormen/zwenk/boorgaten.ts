// H27, 27.35 BO7, BO8 (0.9.12, aanvulling 1): de boorgaten bij de werkwijze boren: per code van een kartondeel de
// plaatsen op de plaat. Eén bron: de draaipunten van het armstel in het plan (AK2). De lijst komt uit de boom: elke
// laag van een arm, en elke wand met een draaipunt (van de doos en van elke bak). Dit bestand hoort bij de lichte laag:
// alleen typen uit de regels. Zuivere functies, geen DOM. Alle maten in mm.
import type { Blok3D, Vec3 } from "../../kern/ruimte";
import type { TemplateResultaat } from "../../kern/templates/type";

/** BO8: een boorgat op een kartondeel: x vanaf de linkerrand en y vanaf de onderrand van het karton, van buiten gezien; d = de doorsnee. */
export interface Boorgat {
  x: number;
  y: number;
  d: number;
}
/** BO8: per code van een kartondeel haar boorgaten (voor één exemplaar). */
export type Boorgaten = Readonly<Record<string, readonly Boorgat[]>>;

/** BO7: een boorgat in het geheel: het blok (van een plaat in delen: het eerste), zijn code en het punt op de hele plaat; `punt`: het draaipunt in 3D (dicht). */
export interface BoorgatInBlok extends Boorgat {
  blok: string;
  code: string;
  punt: Vec3;
}

type Doos = Pick<TemplateResultaat, "modulair" | "blokken" | "karton">;
const r4 = (x: number) => Math.round(x * 1e4) / 1e4 + 0;
const voorVan = (id: string) => (id.includes("~") ? id.slice(0, id.indexOf("~") + 1) : "");

/**
 * 27.35, BO7, BO8 (H30, OP7): een plaat in 3D. Een wand met een opening (van een lade of een deurtje) bestaat daar uit
 * meer blokken met hetzelfde `stuk`; op het karton is zij één plaat. `blok`: het eerste blok; `min`, `max`: de omhulling.
 */
interface Wand {
  blok: string;
  code: string;
  min: Vec3;
  max: Vec3;
}

/** De wanden van de bak van een romp, elk als één plaat. */
function wandenVan(blokken: readonly Blok3D[], voor: string): Wand[] {
  const per = new Map<string, Wand>();
  for (const b of blokken) {
    if (b.materiaal !== "karton" || b.groep !== "bak" || voorVan(b.id) !== voor) continue;
    const id = b.stuk ?? b.id;
    const al = per.get(id);
    if (!al) per.set(id, { blok: b.id, code: b.code, min: [...b.min], max: [...b.max] });
    else for (const i of [0, 1, 2] as const) [al.min[i], al.max[i]] = [Math.min(al.min[i], b.min[i]), Math.max(al.max[i], b.max[i])];
  }
  return [...per.values()];
}

/** De wand (de hele plaat) waar een draaipunt doorheen gaat: aan de goede kant (z), om het punt heen. */
function wandBij(wanden: readonly Wand[], punt: Vec3): Wand | undefined {
  const kant = Math.sign(punt[2]);
  const om = wanden.filter((b) => Math.sign(b.min[2] + b.max[2]) === kant && punt[0] > b.min[0] - 1e-6 && punt[0] < b.max[0] + 1e-6 && punt[1] > b.min[1] - 1e-6 && punt[1] < b.max[1] + 1e-6 && b.max[0] - b.min[0] > b.max[2] - b.min[2] + 1e-6);
  // de buitenste (de wand zelf, niet een schot of een bodem verder naar binnen)
  return om.sort((a, b) => Math.abs(b.min[2] + b.max[2]) - Math.abs(a.min[2] + a.max[2]))[0];
}

/**
 * BO7, BO8: elk boorgat van het geheel, in zijn blok: per arm van elk armstel het draaipunt in de wand van de ouder en
 * dat in de wand van de bak, en de twee gaten in elke laag van de arm. Zonder de werkwijze boren: leeg.
 */
export function boorgatenInBlokken(r: Doos): BoorgatInBlok[] {
  const plan = r.modulair?.zwenk;
  if (!plan || plan.gaten !== "boren") return [];
  const uit: BoorgatInBlok[] = [];
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  const voorVanRomp = new Map<string, string>([...plan.bakken, ...(plan.anderen ?? [])].map((x) => [x.romp, x.voor]));
  const perRomp = new Map<string, Wand[]>();
  const wanden = (voor: string) => perRomp.get(voor) ?? perRomp.set(voor, wandenVan(r.blokken, voor)).get(voor)!;
  const armPlaat = new Map(r.karton.map((k) => [k.code, k]));
  for (const bak of plan.bakken) {
    const d = bak.maten?.gat ?? plan.splitpen.gat;
    const ouderVoor = voorVanRomp.get(bak.maten?.ouder ?? "") ?? "";
    for (const a of bak.armen) {
      for (const [punt, voor] of [[a.inDoos, ouderVoor], [a.inBak, bak.voor]] as const) {
        const w = wandBij(wanden(voor), punt);
        if (!w) continue;
        // BO8: gemeten vanaf de rand van de hele plaat; van buiten gezien: de voorwand telt x vanaf haar linkerkant (−x), de achterwand vanaf de hare (+x)
        const x = punt[2] >= 0 ? punt[0] - w.min[0] : w.max[0] - punt[0];
        uit.push({ blok: w.blok, code: w.code, punt, x: r4(x), y: r4(punt[1] - w.min[1]), d });
      }
      // de arm: de plaat is (de armlengte + de breedte) × de breedte, met een gat op een halve breedte van elk eind
      for (const id of a.blokken) {
        const blok = perId.get(id);
        const plaat = blok ? armPlaat.get(blok.code) : undefined;
        if (!blok || !plaat) continue;
        const half = plaat.breedte / 2;
        uit.push({ blok: id, code: blok.code, punt: a.inDoos, x: r4(half), y: r4(half), d });
        uit.push({ blok: id, code: blok.code, punt: a.inBak, x: r4(plaat.lengte - half), y: r4(half), d });
      }
    }
  }
  // AT5, AT6: per strip van een trap een gat in de ouder, een in elk bakje, en alle n + 1 in elke laag van de strip
  for (const trap of plan.trappen ?? []) {
    const d = trap.splitpen.gat;
    const rompen = [trap.ouder, ...trap.rompen].map((n) => voorVanRomp.get(n) ?? "");
    for (const s of trap.strips) {
      s.punten.forEach((punt, i) => {
        const w = wandBij(wanden(rompen[i]!), punt);
        if (w) uit.push({ blok: w.blok, code: w.code, punt, x: r4(punt[2] >= 0 ? punt[0] - w.min[0] : w.max[0] - punt[0]), y: r4(punt[1] - w.min[1]), d });
        for (const blok of s.blokken) uit.push({ blok, code: trap.stripCode, punt, x: r4(trap.strip.breedte / 2 + i * trap.d), y: r4(trap.strip.breedte / 2), d });
      });
    }
  }
  // SA5: het handvat van de kap: per been een gat in elke laag van de beugel en een in het dak achter (x van links, y vanaf de naad)
  const greep = plan.kap?.handvat;
  const dak = plan.kap ? perId.get(plan.kap.schalen[1].blokken.dak) : undefined;
  if (greep && dak) for (const punt of greep.punten) {
    uit.push({ blok: dak.id, code: dak.code, punt, x: r4(punt[0] - dak.min[0]), y: r4(dak.max[2] - punt[2]), d: greep.splitpen.gat });
    for (const id of greep.blokken) {
      const b = perId.get(id)!;
      uit.push({ blok: id, code: b.code, punt, x: r4(punt[0] - b.min[0]), y: r4(b.max[2] - punt[2]), d: greep.splitpen.gat });
    }
  }
  return uit;
}

/**
 * BO8: per code van een kartondeel de boorgaten van één exemplaar: die van de eerste plaat met die code die gaten
 * heeft (een voorwand eerst). Een andere wand met dezelfde code heeft dezelfde gaten of hun spiegelbeeld: het gat gaat
 * door het karton, de bouwer draait de plaat om. Zonder de werkwijze boren: undefined.
 */
export function boorgaten(r: Doos): Boorgaten | undefined {
  if (r.modulair?.zwenk?.gaten !== "boren") return undefined;
  const alle = boorgatenInBlokken(r);
  const perBlok = new Map<string, BoorgatInBlok[]>();
  for (const g of alle) perBlok.set(g.blok, [...(perBlok.get(g.blok) ?? []), g]);
  const uit: Record<string, Boorgat[]> = {};
  const voorEerst = [...perBlok.values()].sort((a, b) => Number(b[0]!.punt[2] >= 0) - Number(a[0]!.punt[2] >= 0));
  for (const lijst of voorEerst) {
    const code = lijst[0]!.code;
    if (uit[code]) continue;
    uit[code] = lijst.map(({ x, y, d }) => ({ x, y, d })).sort((a, b) => a.x - b.x || a.y - b.y);
  }
  return uit;
}

/** BO15: het aantal boorgaten per code (alle exemplaren samen) en het totaal. */
export function boorgatTelling(r: Doos): { perCode: Record<string, number>; totaal: number } {
  const perCode: Record<string, number> = {};
  for (const g of boorgatenInBlokken(r)) perCode[g.code] = (perCode[g.code] ?? 0) + 1;
  return { perCode, totaal: Object.values(perCode).reduce((a, b) => a + b, 0) };
}
