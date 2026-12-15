// Plan 0.7, S4/S5: de Bibliotheek (port van stabapp/app/library.py) zonder scherm.
// Indeling zoals StabApp (K9): <root>/<naam>/<naam>_pattern.json, <naam>_pattern.autosave.json (reservekopie, A4),
// <naam>.versies/ (N8) en exports/. Het bestandssysteem zit achter `Bestanden` (Tauri in de app, geheugen in tests
// en in de browser).
import { hernoemWikkel, kopieerWikkel } from "../wikkel/bewaren";
import { kloonJson } from "../kern/json";
import { expand, isInstance, leesPatroon, sizesOf, type Patroon } from "../kern/patroon";
import { bewaarTekst } from "../kern/project";
import { Ontwerp, slugify } from "../kern/ontwerp";
import { validate } from "../kern/motief";

export interface Bestanden {
  /** Namen van de submappen van een map (leeg als de map niet bestaat). */
  mappen(map: string): Promise<string[]>;
  /** Namen van de bestanden in een map. */
  bestandenIn(map: string): Promise<string[]>;
  bestaat(pad: string): Promise<boolean>;
  lees(pad: string): Promise<string>;
  schrijf(pad: string, tekst: string): Promise<void>;
  schrijfBinair(pad: string, data: Uint8Array): Promise<void>;
  leesBinair(pad: string): Promise<Uint8Array>;
  maakMap(map: string): Promise<void>;
  hernoem(van: string, naar: string): Promise<void>;
  /** Naar de prullenbak (in de app); in het geheugen: weg. */
  weg(pad: string): Promise<void>;
  /** Laatst gewijzigd, ms. */
  gewijzigd(pad: string): Promise<number>;
  /** Een map tonen in Verkenner (alleen in de app). */
  toon?(pad: string): Promise<void>;
}

/** Plan 0.7.4, B1: twee statussen. */
export const STATUSSEN = ["draft", "sewn"];
/** B7: `delivered` (oud) wordt gelezen als `sewn`; andere onbekende waarden als `draft`. */
export const normStatus = (s: unknown): string => (s === "sewn" || s === "delivered" ? "sewn" : "draft");
export const sep = "/";
const pad = (...d: string[]) => d.join(sep);

export interface Item {
  name: string;
  title: string;
  spine: number;
  holes: number;
  status: string;
  designer: string;
  modified: number;
  folder: string;
  path: string;
  thumbnail: string;
  exports: string;
  editable: boolean;
}

export type Sortering = "modified" | "title" | "status" | "spine" | "holes";

export class Bibliotheek {
  constructor(
    public fs: Bestanden,
    public root: string,
  ) {}

  map(naam: string) {
    return pad(this.root, naam);
  }
  bestand(naam: string) {
    return pad(this.root, naam, `${naam}_pattern.json`);
  }
  reservePad(naam: string) {
    return pad(this.root, naam, `${naam}_pattern.autosave.json`);
  }

  async item(naam: string): Promise<Item | null> {
    const p = this.bestand(naam);
    if (!(await this.fs.bestaat(p))) return null;
    const r = leesPatroon(await this.fs.lees(p));
    if (!r.ok) return null;
    const pt = r.patroon;
    let holes: number;
    try {
      holes = isInstance(pt) ? Object.keys(pt.holes as object).length : Object.keys(expand(pt).holes).length;
    } catch {
      return null;
    }
    const spine = (pt.spine as number) ?? sizesOf(pt)[0]!;
    return {
      name: naam,
      title: (pt.title as string) ?? naam,
      spine: Number(spine),
      holes,
      status: normStatus(pt.status),
      designer: (pt.designer as string) ?? "",
      modified: await this.fs.gewijzigd(p),
      folder: this.map(naam),
      path: p,
      thumbnail: pad(this.map(naam), "thumbnail.svg"),
      exports: pad(this.map(naam), "exports"),
      editable: isInstance(pt),
    };
  }

  /** J1: zoeken en sorteren (standaard laatst gewijzigd). */
  async items(zoek = "", sort: Sortering = "modified"): Promise<Item[]> {
    const out: Item[] = [];
    for (const naam of (await this.fs.mappen(this.root)).sort()) {
      const it = await this.item(naam);
      if (it && (!zoek || `${it.title} ${it.name} ${it.status} ${it.designer}`.toLowerCase().includes(zoek.toLowerCase()))) out.push(it);
    }
    const sleutel: Record<Sortering, (a: Item, b: Item) => number> = {
      modified: (a, b) => b.modified - a.modified,
      title: (a, b) => a.title.toLowerCase().localeCompare(b.title.toLowerCase()),
      status: (a, b) => (STATUSSEN.indexOf(a.status) + 10) % 10 - (STATUSSEN.indexOf(b.status) + 10) % 10 || a.title.localeCompare(b.title),
      spine: (a, b) => a.spine - b.spine || a.title.localeCompare(b.title),
      holes: (a, b) => b.holes - a.holes || a.title.localeCompare(b.title),
    };
    return out.sort(sleutel[sort]);
  }

  async uniekeNaam(basis: string): Promise<string> {
    const b = slugify(basis);
    let naam = b;
    let n = 2;
    while (await this.fs.bestaat(this.map(naam))) naam = `${b}-${n++}`;
    return naam;
  }

  /** A3: het ontwerp in zijn map (nieuw: de map wordt gemaakt). */
  async bewaar(d: Ontwerp, naam?: string): Promise<Item> {
    naam ??= d.name;
    await this.fs.maakMap(pad(this.map(naam), "exports"));
    const p = d.bewaarPatroon();
    p.name = naam;
    p.status = normStatus(p.status); // B7: bij de volgende bewaring `sewn` in plaats van `delivered`
    d.pattern.name = naam;
    await this.fs.schrijf(this.bestand(naam), bewaarTekst(p));
    return (await this.item(naam))!;
  }

  async nieuw(d: Ontwerp): Promise<Item> {
    return this.bewaar(d, await this.uniekeNaam(d.title));
  }

  async open(it: Item | string): Promise<Ontwerp> {
    const p = typeof it === "string" ? this.bestand(it) : it.path;
    const r = leesPatroon(await this.fs.lees(p));
    if (!r.ok) throw new Error(r.fouten.join("; "));
    return Ontwerp.vanPatroon(r.patroon);
  }

  async dupliceer(it: Item, titel?: string): Promise<Item> {
    const d = await this.open(it);
    d.pattern.title = titel ?? `${it.title} copy`;
    d.pattern.status = "draft";
    const kopie = await this.nieuw(d);
    await kopieerWikkel(this, it.name, kopie.name); // plan 0.7.1, WI4
    return kopie;
  }

  /** Nieuwe titel en een passende naam (map, bestand, patroonnaam). */
  async hernoem(it: Item, titel: string): Promise<Item> {
    const nieuw = slugify(titel) !== it.name ? await this.uniekeNaam(titel) : it.name;
    const d = await this.open(it);
    d.pattern.title = titel;
    if (nieuw !== it.name) {
      await this.fs.hernoem(it.folder, this.map(nieuw));
      for (const oud of [`${it.name}_pattern.json`, `${it.name}_pattern.autosave.json`]) {
        const p = pad(this.map(nieuw), oud);
        if (await this.fs.bestaat(p)) await this.fs.weg(p);
      }
      const versies = pad(this.map(nieuw), `${it.name}.versies`);
      if (await this.fs.bestaat(versies)) await this.fs.hernoem(versies, pad(this.map(nieuw), `${nieuw}.versies`));
      // N5: de foto als onderlaag heet naar het patroon
      const fotoInfo = pad(this.map(nieuw), `${it.name}_foto.json`);
      if (await this.fs.bestaat(fotoInfo)) {
        const o = JSON.parse(await this.fs.lees(fotoInfo)) as { bestand: string };
        const foto = `${nieuw}_foto.${o.bestand.split(".").pop()}`;
        if (await this.fs.bestaat(pad(this.map(nieuw), o.bestand))) await this.fs.hernoem(pad(this.map(nieuw), o.bestand), pad(this.map(nieuw), foto));
        await this.fs.schrijf(pad(this.map(nieuw), `${nieuw}_foto.json`), JSON.stringify({ ...o, bestand: foto }, null, 2));
        await this.fs.weg(fotoInfo);
      }
      await hernoemWikkel(this, it.name, nieuw); // plan 0.7.1, WI4
    }
    return this.bewaar(d, nieuw);
  }

  async verwijder(it: Item) {
    await this.fs.weg(it.folder);
  }

  /** B5: de status van een patroon wijzigen en het bestand bewaren (de rest van het bestand blijft zoals het was). */
  async zetStatus(it: Item, status: string): Promise<void> {
    if (!STATUSSEN.includes(status)) throw new Error(`unknown status: ${status}`);
    const data = JSON.parse(await this.fs.lees(it.path)) as Record<string, unknown>;
    data.status = status;
    await this.fs.schrijf(it.path, bewaarTekst(data));
  }

  /** J1: een patroonbestand importeren (JSON-tekst). */
  async importeer(tekst: string): Promise<Item> {
    const r = leesPatroon(tekst);
    if (!r.ok) throw new Error(r.fouten.join("; "));
    const d = Ontwerp.vanPatroon(r.patroon as Patroon);
    return this.bewaar(d, await this.uniekeNaam((r.patroon.title as string) || r.patroon.name));
  }

  /** A4: reservekopie (niet het bestand zelf). */
  async bewaarReserve(d: Ontwerp, naam: string) {
    await this.fs.maakMap(this.map(naam));
    await this.fs.schrijf(this.reservePad(naam), bewaarTekst(d.naarPatroon()));
  }
  /** A5: een reservekopie die nieuwer is dan het bestand. */
  async nieuwereReserve(it: Item): Promise<string | null> {
    const r = this.reservePad(it.name);
    if (!(await this.fs.bestaat(r))) return null;
    return (await this.fs.gewijzigd(r)) > it.modified ? r : null;
  }
  async wisReserve(naam: string) {
    const r = this.reservePad(naam);
    if (await this.fs.bestaat(r)) await this.fs.weg(r);
  }
}

/** Een bestandssysteem in het geheugen (tests; in de browser met localStorage eronder). */
export class GeheugenBestanden implements Bestanden {
  bestanden = new Map<string, { tekst?: string; data?: Uint8Array; t: number; b64?: string }>();
  mapSet = new Set<string>();
  private klok = 1;
  constructor(private bewaar?: (b: GeheugenBestanden) => void) {}
  private tik() {
    return Date.now() * 1000 + this.klok++;
  }
  private ouders(p: string) {
    const d = p.split(sep);
    for (let i = 1; i < d.length; i++) this.mapSet.add(d.slice(0, i).join(sep));
  }
  async mappen(map: string) {
    const pre = map + sep;
    const s = new Set<string>();
    for (const m of this.mapSet) if (m.startsWith(pre) && !m.slice(pre.length).includes(sep)) s.add(m.slice(pre.length));
    return [...s];
  }
  async bestandenIn(map: string) {
    const pre = map + sep;
    return [...this.bestanden.keys()].filter((k) => k.startsWith(pre) && !k.slice(pre.length).includes(sep)).map((k) => k.slice(pre.length));
  }
  async bestaat(p: string) {
    return this.bestanden.has(p) || this.mapSet.has(p);
  }
  async lees(p: string) {
    const b = this.bestanden.get(p);
    if (!b) throw new Error(`niet gevonden: ${p}`);
    return b.tekst ?? new TextDecoder().decode(b.data);
  }
  async leesBinair(p: string) {
    const b = this.bestanden.get(p);
    if (!b) throw new Error(`niet gevonden: ${p}`);
    return b.data ?? new TextEncoder().encode(b.tekst);
  }
  async schrijf(p: string, tekst: string) {
    this.ouders(p);
    this.bestanden.set(p, { tekst, t: this.tik() });
    this.bewaar?.(this);
  }
  async schrijfBinair(p: string, data: Uint8Array) {
    this.ouders(p);
    this.bestanden.set(p, { data, t: this.tik() });
    this.bewaar?.(this);
  }
  async maakMap(m: string) {
    this.ouders(m + sep + "x");
    this.bewaar?.(this);
  }
  async hernoem(van: string, naar: string) {
    for (const [k, v] of [...this.bestanden]) if (k === van || k.startsWith(van + sep)) (this.bestanden.delete(k), this.bestanden.set(naar + k.slice(van.length), v));
    for (const m of [...this.mapSet]) if (m === van || m.startsWith(van + sep)) (this.mapSet.delete(m), this.mapSet.add(naar + m.slice(van.length)));
    this.ouders(naar + sep + "x");
    this.bewaar?.(this);
  }
  async weg(p: string) {
    for (const k of [...this.bestanden.keys()]) if (k === p || k.startsWith(p + sep)) this.bestanden.delete(k);
    for (const m of [...this.mapSet]) if (m === p || m.startsWith(p + sep)) this.mapSet.delete(m);
    this.bewaar?.(this);
  }
  async gewijzigd(p: string) {
    return this.bestanden.get(p)?.t ?? 0;
  }
  /** Voor localStorage: alles als JSON (tekstbestanden; binaire als base64).
   * O7-1 (0.9.0): de base64 van een binair bestand wordt één keer gemaakt en bij het bestand bewaard (een bestand
   * verandert niet: schrijven zet een nieuw bestand op die plaats). Zonder dat zet elke keer bewaren álle bestanden
   * opnieuw om: bij een export van 13 bestanden 91 keer in plaats van 13 keer. */
  naarJson(): string {
    return JSON.stringify({
      m: [...this.mapSet],
      b: [...this.bestanden].map(([k, v]) => [k, v.tekst ?? null, v.data ? (v.b64 ??= btoa(String.fromCharCode(...v.data))) : null, v.t]),
    });
  }
  static vanJson(s: string, bewaar?: (b: GeheugenBestanden) => void): GeheugenBestanden {
    const g = new GeheugenBestanden(bewaar);
    const d = JSON.parse(s) as { m: string[]; b: [string, string | null, string | null, number][] };
    for (const m of d.m) g.mapSet.add(m);
    for (const [k, t, b, tijd] of d.b) g.bestanden.set(k, { tekst: t ?? undefined, data: b ? Uint8Array.from(atob(b), (c) => c.charCodeAt(0)) : undefined, t: tijd });
    return g;
  }
}

export { kloonJson };

// ---------------------------------------------------------------- motieven (J2)

export const MOTIEF_ACHTER = "_motif.json";
export const KENMERKEN = ["angled", "twist", "weave", "rails", "shared", "edge", "bridge"];
export const ROLLEN = ["main", "between", "end", "figure"];
export const MOTIEF_STATUSSEN = ["draft", "approved", "sewn"];
/** D7: `delivered` (oud) is ook bij motieven `sewn`. */
const normMotiefStatus = (s: unknown): string => (s === "delivered" ? "sewn" : String(s));

export interface Motief {
  pad: string;
  stam: string;
  data: Record<string, unknown> | null;
  fout: string | null;
  geldig: boolean | null;
  problemen: string[];
  tags: string[];
  kenmerken: string[];
  rol: string | null;
  status: string | null;
  titel: string;
}

export class Motieven {
  constructor(
    public fs: Bestanden,
    public map: string,
  ) {}

  private async lees(naam: string): Promise<Motief> {
    const pad = `${this.map}${sep}${naam}`;
    const stam = naam.slice(0, -MOTIEF_ACHTER.length);
    try {
      const data = JSON.parse(await this.fs.lees(pad)) as Record<string, unknown>;
      const c = validate(data);
      const gen = (data.generator ?? {}) as Record<string, unknown>;
      return {
        pad,
        stam,
        data,
        fout: null,
        geldig: c.problems.length === 0,
        problemen: c.problems,
        tags: (gen.tags as string[]) ?? [],
        kenmerken: (gen.features as string[]) ?? c.info.features ?? [],
        rol: (gen.role as string) ?? null,
        status: data.status === undefined ? null : normMotiefStatus(data.status), // D1: een oud veld `rating` wordt genegeerd
        titel: (data.title as string) ?? stam,
      };
    } catch (e) {
      return { pad, stam, data: null, fout: String((e as Error).message), geldig: null, problemen: [], tags: [], kenmerken: [], rol: null, status: null, titel: stam };
    }
  }

  async alle(): Promise<Motief[]> {
    const namen = (await this.fs.bestandenIn(this.map)).filter((n) => n.endsWith(MOTIEF_ACHTER)).sort();
    return Promise.all(namen.map((n) => this.lees(n)));
  }

  /** J2: de filters; undefined = geen filter. */
  static past(m: Motief, f: { tag?: string; kenmerk?: string; rol?: string; status?: string; alleenGeldig?: boolean }): boolean {
    return (
      (!f.tag || m.tags.includes(f.tag)) &&
      (!f.kenmerk || m.kenmerken.includes(f.kenmerk)) &&
      (!f.rol || m.rol === f.rol) &&
      (!f.status || m.status === f.status) &&
      (!f.alleenGeldig || m.geldig === true)
    );
  }

  /** J2: kopie `<naam>-copy[-n]_motif.json` als concept; de rest ongewijzigd. */
  async dupliceerAlsConcept(m: Motief): Promise<string> {
    if (!m.data) throw new Error(m.fout ?? "unreadable");
    let stam = "";
    for (let n = 1; n <= 99; n++) {
      stam = n === 1 ? `${m.stam}-copy` : `${m.stam}-copy-${n}`;
      if (!(await this.fs.bestaat(`${this.map}${sep}${stam}${MOTIEF_ACHTER}`))) break;
    }
    const pad = `${this.map}${sep}${stam}${MOTIEF_ACHTER}`;
    await this.fs.schrijf(pad, bewaarTekst({ ...m.data, name: stam, status: "draft", title: `${(m.data.title as string) || m.stam} (copy)` }));
    return pad;
  }

  /**
   * J2 + plan 0.7.4, D2–D4: motiefbestanden importeren. Elk bestand gaat door de controle (D3): een onleesbaar of
   * ongeldig motief komt niet in de bibliotheek ("invalid", met de eerste reden). Een bestaande naam wordt nooit
   * stil overschreven (D4): `bijBotsing` kiest "replace", "both" (`<naam>-2`, titel "<titel> 2") of "cancel".
   */
  async importeer(
    bestanden: { naam: string; tekst: string }[],
    bijBotsing: (naam: string) => Promise<"replace" | "both" | "cancel"> | "replace" | "both" | "cancel" = () => "cancel",
  ): Promise<{ gedaan: string[]; geweigerd: [string, string, string?][] }> {
    const gedaan: string[] = [];
    const geweigerd: [string, string, string?][] = [];
    for (const b of bestanden) {
      if (!b.naam.endsWith(MOTIEF_ACHTER)) {
        geweigerd.push([b.naam, "name"]);
        continue;
      }
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(b.tekst) as Record<string, unknown>;
      } catch (e) {
        geweigerd.push([b.naam, "unreadable", String((e as Error).message)]);
        continue;
      }
      let problemen: string[];
      try {
        problemen = validate(data).problems;
      } catch (e) {
        problemen = [String((e as Error).message)];
      }
      if (problemen.length) {
        geweigerd.push([b.naam, "invalid", problemen[0]]);
        continue;
      }
      let doel = `${this.map}${sep}${b.naam}`;
      let tekst = b.tekst;
      if (await this.fs.bestaat(doel)) {
        const keuze = await bijBotsing(b.naam);
        if (keuze === "cancel") {
          geweigerd.push([b.naam, "exists"]);
          continue;
        }
        if (keuze === "both") {
          const stam = b.naam.slice(0, -MOTIEF_ACHTER.length);
          let n = 2;
          while (await this.fs.bestaat(`${this.map}${sep}${stam}-${n}${MOTIEF_ACHTER}`)) n++;
          doel = `${this.map}${sep}${stam}-${n}${MOTIEF_ACHTER}`;
          tekst = bewaarTekst({ ...data, name: `${stam}-${n}`, title: `${(data.title as string) || stam} ${n}` });
        }
      }
      await this.fs.schrijf(doel, tekst);
      gedaan.push(doel);
    }
    return { gedaan, geweigerd };
  }

  /** D5: naar de prullenbak (in de app; Windows), niet definitief weg. Patronen met dit motief als module veranderen niet (D6). */
  async verwijder(motieven: Motief[]): Promise<void> {
    for (const m of motieven) await this.fs.weg(m.pad);
  }

  /** J3: een geknipt motief bewaren als concept; weigert een bestaande naam. */
  async bewaarGeknipt(mf: Record<string, unknown>): Promise<string> {
    const pad = `${this.map}${sep}${mf.name as string}${MOTIEF_ACHTER}`;
    if (await this.fs.bestaat(pad)) throw new Error(`a motif file named ${mf.name}${MOTIEF_ACHTER} is already in the library`);
    await this.fs.schrijf(pad, bewaarTekst(mf));
    return pad;
  }
}

// ---------------------------------------------------------------- K9: de mappen van StabApp overnemen
/** Bij de eerste start: StabApp\Library (elk ontwerp) en StabApp\Motifs (elk motief) kopiëren naar Bound.
 * Het origineel blijft staan; wat al bestaat wordt niet overschreven. Geeft [patronen, motieven]. */
export async function neemOver(fs: Bestanden, stabapp: string, patronen: string, motieven: string): Promise<[number, number]> {
  let np = 0;
  let nm = 0;
  const lib = `${stabapp}${sep}Library`;
  for (const naam of await fs.mappen(lib)) {
    const bron = `${lib}${sep}${naam}${sep}${naam}_pattern.json`;
    const doel = `${patronen}${sep}${naam}${sep}${naam}_pattern.json`;
    if ((await fs.bestaat(bron)) && !(await fs.bestaat(doel))) {
      await fs.maakMap(`${patronen}${sep}${naam}${sep}exports`);
      await fs.schrijf(doel, await fs.lees(bron));
      np++;
    }
  }
  const mot = `${stabapp}${sep}Motifs`;
  for (const naam of await fs.bestandenIn(mot)) {
    if (!naam.endsWith(MOTIEF_ACHTER)) continue;
    const doel = `${motieven}${sep}${naam}`;
    if (!(await fs.bestaat(doel))) {
      await fs.schrijf(doel, await fs.lees(`${mot}${sep}${naam}`));
      nm++;
    }
  }
  return [np, nm];
}
