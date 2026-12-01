// Plan 0.7, S4: de toestand van de Studio (lijst A–I). Het ontwerpmodel (kern/ontwerp.ts) is geen Svelte-toestand;
// na elke wijziging verhoogt `rev`, en alles wat getoond wordt leidt daarvan af.
import { Ontwerp, OntwerpFout, lineKey, type DraadSleutel, type Klembord, type P, type RijOpties, type Toestand } from "../../kern/ontwerp";
import { validate } from "../../kern/motief";
import type { Bibliotheek, Item } from "../../bibliotheek/bibliotheek";
import { MotiefOntwerp } from "../../kern/motiefontwerp";
import { taal } from "../../../i18n/taal.svelte";
import { bewaarTekst } from "../../kern/project";
import { analyseer, genoemdeGaten, leegeAnalyse, type Analyse } from "../../kern/analyse";
import { Versies, type Versie } from "../../bibliotheek/versies";
import { bewaarFoto, leesFoto, wisFoto } from "../../bibliotheek/foto";
import { nieuweOnderlaag, tweePunten, type Onderlaag } from "../../kern/onderlaag";
import { bewaarMm, leesMm } from "./liniaal";
import { motiefInvoeg, motiefVoorbeeld, plaatsMotief, standaardX, type MotiefInvoeg } from "../../kern/invoegen";
import { t as vertaal } from "../../../i18n/taal.svelte";
import { vul } from "../../../i18n";
import { pasFormaatToe, type FormaatResultaat } from "../../kern/formaat";
import { bewaarFormaat } from "../../bibliotheek/formaat";
import type { Patroon } from "../../kern/patroon";

export type Gereedschap = "select" | "line" | "hole" | "knot" | "tie" | "erase";
export const GEREEDSCHAP: [Gereedschap, string][] = [
  ["select", "V"],
  ["line", "L"],
  ["hole", "H"],
  ["knot", "K"],
  ["tie", "T"],
  ["erase", "E"],
];

export interface Selectie {
  gaten: number[];
  lijnen: [number, number][];
  omslagen: number[];
  punten: number[];
  kruising: [DraadSleutel, DraadSleutel] | null;
}
const leeg = (): Selectie => ({ gaten: [], lijnen: [], omslagen: [], punten: [], kruising: null });

export interface Melding {
  soort: "info" | "waarschuwing" | "fout";
  code: string;
  waarden?: Record<string, string | number>;
  actie?: { code: string; doe: () => void };
}


/** Spook bij Verplaatsen (M) en Kopiëren (C), bij plakken (Ctrl+V) en bij Motief invoegen (MI3). */
export interface Spook {
  modus: "move" | "copy" | "motief";
  /** Deel H: het motief dat neergezet wordt (dx = de plaats van zijn middellijn langs de rug; dy blijft 0). */
  motief?: MotiefInvoeg;
  ids: number[];
  clip: Klembord | null;
  dx: number;
  dy: number;
  /** Shift bij Kopiëren: vrij bewegen (niet alleen langs de rug). */
  vrij: boolean;
}

export const AUTOSAVE_MS = 120_000;

/** Gatnummers in de tekst van een controle (om op te klikken). */

export class Studio {
  ontwerp = $state.raw<Ontwerp | null>(null);
  item = $state.raw<Item | null>(null);
  /** Motiefmodus (H): het motiefbestand en zijn pad. */
  motiefPad = $state<string | null>(null);
  rev = $state(0);
  gewijzigd = $state(false);
  gereedschap = $state<Gereedschap>("select");
  filter = $state<"all" | "holes" | "lines">("all");
  selectie = $state<Selectie>(leeg());
  melding = $state<Melding | null>(null);
  spook = $state<Spook | null>(null);
  /** Lijngereedschap: het gat waar de lijn begint, of een rand. */
  lijnStart = $state<number | null>(null);
  randStart = $state<{ x: number; y: number; kind: string } | null>(null);
  /** D1: hoekmenu bij de cursor. */
  hoekVraag = $state<{ start: number; snap: import("../../kern/ontwerp").Snap; px: number; py: number } | null>(null);
  achterkant = $state(false);
  rechtop = $state(false);
  raster = $state(true);
  nummers = $state(true);
  /** Deel I (MM1): millimeters weergeven (linialen); standaard uit, de laatste stand wordt onthouden. */
  mm = $state(leesMm());
  zetMm(aan: boolean) {
    this.mm = aan;
    bewaarMm(aan);
  }
  toonReeks = $state(false);
  /** Plan UI-vernieuwing, SB2 en SB7: de cursor in mm (langs de rug, in de diepte) en de schaal van het canvas (px per mm). */
  cursor = $state.raw<[number, number] | null>(null);
  pxPerMm = $state(4);
  /** Plan UI-vernieuwing, 2.2: "Hoek 45°" in de optiezone van Lijn (zelfde als Shift). */
  hoek45 = $state(false);
  /** Plan UI-vernieuwing, 2.4: de stap die in het venster Reeks gekozen is (het vakje onderaan en het venster Stap). */
  stap = $state<number | null>(null);
  foutzoeken = $state(false);
  logboek = $state<string[]>([]);
  private undoStapel: { label: string; voor: Toestand; na: Toestand }[] = [];
  private redoStapel: { label: string; voor: Toestand; na: Toestand }[] = [];
  undoLabel = $state<string | null>(null);
  redoLabel = $state<string | null>(null);
  klembord: Klembord | null = null;
  private sluitWaarschuwing = false;

  constructor(public bib: Bibliotheek | null = null) {}

  // ------------------------------------------------------------------ foto als onderlaag (N5, S7)
  /** De foto onder het canvas (FO1-FO6); `url` is een blob-URL van de kopie naast het patroon. */
  foto = $state.raw<{ url: string; o: Onderlaag } | null>(null);
  /** FO2/FO3: "verschuif" = slepen beweegt de foto; "punten" = twee klikken kiezen twee punten op de foto. */
  fotoModus = $state<"verschuif" | "punten" | null>(null);
  fotoPunten = $state.raw<[number, number][]>([]);
  private fotoBewaren: ReturnType<typeof setTimeout> | null = null;
  private static mime(ext: string) {
    const e = ext.toLowerCase();
    return e === "png" ? "image/png" : e === "heic" || e === "heif" ? "image/heic" : "image/jpeg";
  }
  private zetFotoUrl(data: Uint8Array, ext: string, o: Onderlaag) {
    if (this.foto) URL.revokeObjectURL(this.foto.url);
    const url = URL.createObjectURL(new Blob([data as BlobPart], { type: Studio.mime(ext) }));
    this.foto = { url, o };
  }
  async laadFoto() {
    if (this.foto) URL.revokeObjectURL(this.foto.url);
    this.foto = null;
    this.fotoModus = null;
    this.fotoPunten = [];
    if (!this.bib || !this.item || this.motiefPad) return;
    const f = await leesFoto(this.bib, this.item.name);
    if (f) this.zetFotoUrl(f.data, f.onderlaag.bestand.split(".").pop() ?? "jpg", f.onderlaag);
  }
  /** FO1: een nieuwe foto. Kan het systeem hem niet lezen (bijv. HEIC zonder ondersteuning), dan een melding. */
  async kiesFoto(data: Uint8Array, naam: string) {
    if (!this.bib || !this.item || !this.ontwerp) return;
    const ext = (naam.split(".").pop() ?? "jpg").toLowerCase();
    const url = URL.createObjectURL(new Blob([data as BlobPart], { type: Studio.mime(ext) }));
    const maat = await new Promise<[number, number] | null>((ok) => {
      const img = new Image();
      img.onload = () => ok([img.naturalWidth, img.naturalHeight]);
      img.onerror = () => ok(null);
      img.src = url;
    });
    URL.revokeObjectURL(url);
    if (!maat || !maat[0]) {
      this.melding = { soort: "fout", code: "fotoOnleesbaar", waarden: { naam } };
      return;
    }
    const o = await bewaarFoto(this.bib, this.item.name, data, ext, nieuweOnderlaag(naam, maat[0], maat[1], this.ontwerp.spine));
    this.zetFotoUrl(data, ext, o);
    this.fotoModus = "punten";
    this.fotoPunten = [];
    this.melding = { soort: "info", code: "fotoSchalen" };
  }
  /** FO3/FO4: schaal, plaats, hoek, dekking, tonen, vergrendelen; bewaard na een korte pauze. */
  wijzigFoto(o: Onderlaag) {
    if (!this.foto) return;
    this.foto = { ...this.foto, o };
    if (this.fotoBewaren) clearTimeout(this.fotoBewaren);
    const bib = this.bib;
    const naam = this.item?.name;
    this.fotoBewaren = setTimeout(() => {
      if (bib && naam) void bewaarFoto(bib, naam, null, null, o);
    }, 400);
  }
  /** FO2: na twee klikken op de foto. */
  pasPuntenToe(mm: number, alsRug: boolean) {
    if (!this.foto || this.fotoPunten.length < 2) return;
    const [A, B] = this.fotoPunten as [[number, number], [number, number]];
    this.wijzigFoto(tweePunten(this.foto.o, A, B, mm, alsRug));
    this.fotoPunten = [];
    this.fotoModus = null;
  }
  async verwijderFoto() {
    if (!this.bib || !this.item) return;
    await wisFoto(this.bib, this.item.name);
    await this.laadFoto();
  }

  // ------------------------------------------------------------------ versies (N8, S7)
  /** De versies van het open patroon (nieuwste eerst). */
  versieLijst = $state.raw<Versie[]>([]);
  /** VS4: een versie bekijken (alleen lezen); `terug` is de eigen stand die er weer komt. */
  bekeken = $state.raw<{ versie: Versie; terug: { ontwerp: Ontwerp; gewijzigd: boolean; rev: number } } | null>(null);
  get versies(): Versies | null {
    return this.bib && this.item && !this.motiefPad ? new Versies(this.bib) : null;
  }
  async laadVersies() {
    const v = this.versies;
    this.versieLijst = v && this.item ? await v.lijst(this.item.name) : [];
  }
  /** VS4: Bekijken opent de versie alleen-lezen; de eigen stand (met de geschiedenis) blijft bewaard. */
  async bekijkVersie(versie: Versie) {
    const v = this.versies;
    if (!v || !this.item || !this.ontwerp) return;
    const { leesPatroon } = await import("../../kern/patroon");
    const r = leesPatroon(await v.lees(this.item.name, versie.bestand));
    if (!r.ok) return;
    const d = Ontwerp.vanPatroon(r.patroon);
    d.editable = false;
    const terug = this.bekeken?.terug ?? { ontwerp: this.ontwerp, gewijzigd: this.gewijzigd, rev: this.rev };
    this.bekeken = { versie, terug };
    this.ontwerp = d;
    this.selectie = leeg();
    this.melding = { soort: "info", code: "versieBekijken", waarden: { tijd: new Date(versie.tijd).toLocaleString() }, actie: { code: "terug", doe: () => this.stopBekijken() } };
    this.ververs();
  }
  stopBekijken() {
    if (!this.bekeken) return;
    const { ontwerp, gewijzigd } = this.bekeken.terug;
    this.ontwerp = ontwerp;
    this.gewijzigd = gewijzigd;
    this.bekeken = null;
    this.selectie = leeg();
    if (this.melding?.code === "versieBekijken") this.melding = null;
    this.ververs();
  }
  /** VS4: eerst een versie van de huidige stand (ook als die niet opgeslagen is), dan de oude terug.
   * In de Studio is het één stap die ongedaan gemaakt kan worden; het patroonbestand is de oude versie. */
  async zetVersieTerug(versie: Versie) {
    this.stopBekijken();
    const v = this.versies;
    if (!v || !this.item || !this.ontwerp || !this.bib) return;
    const huidig = this.gewijzigd ? bewaarTekst({ ...this.ontwerp.bewaarPatroon(), name: this.item.name }) : await this.bib.fs.lees(this.item.path);
    const tekst = await v.terugzetten(this.item.name, versie.bestand, huidig);
    const { leesPatroon } = await import("../../kern/patroon");
    const r = leesPatroon(tekst);
    if (!r.ok) return;
    const voor = this.ontwerp.momentopname();
    this.ontwerp.herstel(Ontwerp.vanPatroon(r.patroon).momentopname());
    this.undoStapel.push({ label: "restoreVersion", voor, na: this.ontwerp.momentopname() });
    this.redoStapel = [];
    this.undoLabel = "restoreVersion";
    this.redoLabel = null;
    this.gewijzigd = false;
    this.item = (await this.bib.item(this.item.name)) ?? this.item;
    this.melding = { soort: "info", code: "versieTeruggezet", waarden: { tijd: new Date(versie.tijd).toLocaleString() } };
    await this.laadVersies();
    this.ververs();
  }
  async geefVersieNaam(versie: Versie, naam: string | null) {
    const v = this.versies;
    if (!v || !this.item) return;
    await v.geefNaam(this.item.name, versie.bestand, naam);
    await this.laadVersies();
  }

  /** Na elke wijziging: opnieuw tekenen, controles opnieuw. */
  ververs() {
    this.rev++;
  }

  log(s: string) {
    if (this.foutzoeken) this.logboek = [...this.logboek.slice(-199), `${new Date().toLocaleTimeString()} ${s}`];
  }

  // ------------------------------------------------------------------ openen, nieuw, bewaren (A)
  laad(d: Ontwerp, item: Item | null = null) {
    this.bekeken = null;
    this.rij = null;
    this.ontwerp = d;
    this.item = item;
    void this.laadVersies();
    void this.laadFoto();
    this.undoStapel = [];
    this.redoStapel = [];
    this.undoLabel = this.redoLabel = null;
    this.selectie = leeg();
    this.spook = null;
    this.lijnStart = null;
    this.randStart = null;
    this.gewijzigd = false;
    this.sluitWaarschuwing = false;
    this.rechtop = Boolean(d.studio.upright);
    this.melding = null;
    this.ververs();
  }

  async nieuw(titel: string, spine: number, depth: number, grid: number, block: number) {
    this.motiefPad = null;
    const d = Ontwerp.nieuw(titel, spine, depth, grid, block);
    const it = this.bib ? await this.bib.nieuw(d) : null;
    this.laad(d, it);
  }

  async open(it: Item) {
    if (!this.bib) return;
    this.motiefPad = null;
    const d = await this.bib.open(it);
    this.laad(d, it);
    const r = await this.bib.nieuwereReserve(it);
    if (r) this.melding = { soort: "waarschuwing", code: "reserveNieuwer", actie: { code: "herstelReserve", doe: () => void this.herstelReserve(r) } };
  }

  /** H1: een motief openen in de motiefmodus. Vaste motieven (alleen lezen) worden getekend, niet bewerkt (H7). */
  openMotief(pad: string, mf: Record<string, unknown>, alleenLezen = false) {
    const d = MotiefOntwerp.vanMotief(mf);
    if (alleenLezen) d.editable = false;
    this.motiefPad = pad;
    this.motiefBestand = () => d.naarMotief();
    this.motiefBewaar = async () => {
      if (this.bib) await this.bib.fs.schrijf(pad, bewaarTekst(d.naarMotief()));
    };
    this.laad(d, null);
  }

  async herstelReserve(pad: string) {
    if (!this.bib || !this.ontwerp) return;
    const { leesPatroon } = await import("../../kern/patroon");
    const r = leesPatroon(await this.bib.fs.lees(pad));
    if (!r.ok) {
      this.melding = { soort: "fout", code: "reserveOnleesbaar" };
      return;
    }
    const voor = this.ontwerp.momentopname();
    const d = Ontwerp.vanPatroon(r.patroon);
    this.ontwerp.herstel(d.momentopname());
    this.undoStapel.push({ label: "restore", voor, na: this.ontwerp.momentopname() });
    this.gewijzigd = true;
    this.melding = null;
    this.ververs();
  }

  /** A3 */
  async bewaar(): Promise<boolean> {
    if (!this.ontwerp || !this.bib) return false;
    if (this.bekeken) {
      this.melding = { soort: "info", code: "versieAlleenLezen", actie: { code: "terug", doe: () => this.stopBekijken() } };
      return false;
    }
    if (this.motiefPad) return this.bewaarMotief();
    const it = await this.bib.bewaar(this.ontwerp, this.item?.name);
    await this.bib.wisReserve(it.name);
    // N8, VS1: elke Opslaan maakt een versie (de autosave niet)
    await new Versies(this.bib).maak(it.name, await this.bib.fs.lees(it.path));
    await this.naBewaren?.(it, this.ontwerp);
    this.item = it;
    await this.laadVersies();
    this.gewijzigd = false;
    // de nummering kan veranderd zijn (gaten naar naaivolgorde): opnieuw laden zonder de geschiedenis te verliezen
    const d = await this.bib.open(it);
    this.ontwerp.herstel(d.momentopname());
    this.ververs();
    return true;
  }
  /** Haakje na elke Opslaan (voor de app). */
  naBewaren: ((it: Item, d: Ontwerp) => Promise<void>) | null = null;

  async bewaarMotief(): Promise<boolean> {
    if (!this.bib || !this.motiefPad || !this.motiefBewaar) return false;
    await this.motiefBewaar(this.ontwerp!);
    this.gewijzigd = false;
    return true;
  }
  motiefBewaar: ((d: Ontwerp) => Promise<void>) | null = null;

  /** A4 */
  async autosave() {
    if (this.ontwerp && this.gewijzigd && this.bib && this.item && !this.motiefPad && !this.bekeken) await this.bib.bewaarReserve(this.ontwerp, this.item.name);
  }

  /** A6: de eerste keer sluiten met wijzigingen: waarschuwen en open laten. */
  magSluiten(): boolean {
    if (!this.gewijzigd || this.sluitWaarschuwing) return true;
    this.sluitWaarschuwing = true;
    this.melding = { soort: "waarschuwing", code: "nietBewaardSluiten" };
    return false;
  }

  get bewerkbaar(): boolean {
    return Boolean(this.ontwerp?.editable) && !this.achterkant && !this.sim;
  }

  // ------------------------------------------------------------------ naaisimulatie (N2, S7)
  /** NS1: aan = de schuif onder het canvas; k = de stap (1-gebaseerd); bewerken is uit tot Esc. */
  sim = $state<{ k: number; speelt: boolean; snelheid: 1 | 2 | 4 } | null>(null);
  startSim() {
    this.spook = null;
    this.rij = null;
    this.lijnStart = null;
    this.randStart = null;
    this.toonReeks = true;
    this.sim = { k: 1, speelt: false, snelheid: 2 };
  }
  stopSim() {
    this.sim = null;
  }
  naarStap(k: number, n: number) {
    if (this.sim) this.sim = { ...this.sim, k: Math.min(Math.max(1, Math.round(k)), Math.max(1, n)) };
  }

  // ------------------------------------------------------------------ ongedaan maken (C8)
  /** Eén handeling = één stap. Een geweigerde bewerking laat geen stap achter en zegt waarom. */
  doe(label: string, f: (d: Ontwerp) => void): boolean {
    const d = this.ontwerp;
    if (!d) return false;
    if (!this.bewerkbaar) {
      this.melding = this.sim
        ? { soort: "info", code: "simAlleenKijken", actie: { code: "stopSim", doe: () => this.stopSim() } }
        : this.bekeken
          ? { soort: "info", code: "versieAlleenLezen", actie: { code: "terug", doe: () => this.stopBekijken() } }
          : { soort: "info", code: this.achterkant ? "achterkantAlleenKijken" : "alleenLezen" };
      return false;
    }
    const voor = d.momentopname();
    try {
      f(d);
    } catch (e) {
      d.herstel(voor);
      if (e instanceof OntwerpFout) this.melding = { soort: "fout", code: `fout.${e.code}`, waarden: e.waarden };
      else this.melding = { soort: "fout", code: "fout.onbekend", waarden: { tekst: String((e as Error).message ?? e) } };
      this.log(`geweigerd ${label}: ${(e as Error).message}`);
      this.ververs();
      return false;
    }
    const na = d.momentopname();
    if (JSON.stringify(voor) === JSON.stringify(na)) return true;
    this.undoStapel.push({ label, voor, na });
    this.redoStapel = [];
    this.undoLabel = label;
    this.redoLabel = null;
    this.gewijzigd = true;
    this.log(`doe ${label}`);
    this.ververs();
    return true;
  }
  undo() {
    const s = this.undoStapel.pop();
    if (!s || !this.ontwerp) return;
    this.spook = null;
    this.ontwerp.herstel(s.voor);
    this.redoStapel.push(s);
    this.undoLabel = this.undoStapel[this.undoStapel.length - 1]?.label ?? null;
    this.redoLabel = s.label;
    this.gewijzigd = true;
    this.schoonSelectie();
    this.ververs();
  }
  redo() {
    const s = this.redoStapel.pop();
    if (!s || !this.ontwerp) return;
    this.ontwerp.herstel(s.na);
    this.undoStapel.push(s);
    this.undoLabel = s.label;
    this.redoLabel = this.redoStapel[this.redoStapel.length - 1]?.label ?? null;
    this.gewijzigd = true;
    this.schoonSelectie();
    this.ververs();
  }
  /** Selectie zonder wat niet meer bestaat. */
  schoonSelectie() {
    const d = this.ontwerp;
    if (!d) return;
    const s = this.selectie;
    this.selectie = {
      gaten: s.gaten.filter((h) => d.holes.has(h)),
      lijnen: s.lijnen.filter(([a, b]) => d.heeftLijn(a, b)),
      omslagen: s.omslagen.filter((i) => i < d.wraps.length),
      punten: s.punten.filter((x) => d.punten().has(x)),
      kruising: s.kruising,
    };
  }

  // ------------------------------------------------------------------ selecteren (C)
  kiesNiets() {
    this.selectie = leeg();
  }
  selecteerAlles() {
    const d = this.ontwerp;
    if (!d) return;
    this.selectie = { gaten: [...d.holes.keys()], lijnen: d.lines.map((l) => [l[0], l[1]]), omslagen: d.wraps.map((_, i) => i), punten: [], kruising: null };
  }
  get heeftSelectie(): boolean {
    const s = this.selectie;
    return Boolean(s.gaten.length || s.lijnen.length || s.omslagen.length || s.punten.length);
  }
  /** C4 */
  verwijderSelectie() {
    const s = this.selectie;
    const d = this.ontwerp;
    if (!d) return;
    const reden = d.verwijderbaar(s.gaten, s.lijnen, s.omslagen, s.punten);
    if (reden) {
      this.melding = { soort: "info", code: `fout.${reden}` };
      return;
    }
    let r: ReturnType<Ontwerp["verwijderSelectie"]> | null = null;
    if (this.doe("delete", (o) => (r = o.verwijderSelectie(s.gaten, s.lijnen, s.omslagen, s.punten)))) {
      this.selectie = leeg();
      if (r && (r as { locked: number }).locked) this.melding = { soort: "info", code: "vergrendeldBleef", waarden: { n: (r as { locked: number }).locked } };
    }
  }
  /** C5 */
  kopieer() {
    const d = this.ontwerp;
    if (!d) return;
    const ids = d.groepVan(this.selectie.gaten, this.selectie.lijnen);
    if (ids.length) this.klembord = d.kopieerGroep(ids);
  }
  plak() {
    if (!this.klembord || !this.bewerkbaar) return;
    this.spook = { modus: "copy", ids: [], clip: this.klembord, dx: 0, dy: 0, vrij: false };
  }
  /** C6: een kopie één rasterstap verder langs de rug. */
  dupliceer() {
    const d = this.ontwerp;
    if (!d) return;
    const ids = d.groepVan(this.selectie.gaten, this.selectie.lijnen);
    if (!ids.length) return;
    const clip = d.kopieerGroep(ids);
    let nieuw: number[] = [];
    if (this.doe("duplicate", (o) => (nieuw = o.plakGroep(clip, o.grid, 0).new))) this.selectie = { ...leeg(), gaten: nieuw };
  }
  /** C7: om het midden van de selectie. */
  spiegel() {
    const d = this.ontwerp;
    if (!d) return;
    const ids = d.groepVan(this.selectie.gaten, this.selectie.lijnen);
    if (!ids.length) return;
    const xs = ids.map((h) => d.holes.get(h)![0]);
    const as = (Math.min(...xs) + Math.max(...xs)) / 2;
    this.doe("mirror", (o) => o.spiegel(ids, as));
  }
  /** B10 */
  startGroep(modus: "move" | "copy") {
    const d = this.ontwerp;
    if (!d || !this.bewerkbaar) return;
    const ids = d.groepVan(this.selectie.gaten, this.selectie.lijnen);
    if (!ids.length) return;
    this.spook = { modus, ids, clip: modus === "copy" ? d.kopieerGroep(ids) : null, dx: 0, dy: 0, vrij: false };
  }
  /** Wat het spook nu zou doen (voorbeeld). */
  spookVoorbeeld() {
    const d = this.ontwerp;
    const s = this.spook;
    if (!d || !s) return null;
    if (s.modus === "motief" && s.motief) return motiefVoorbeeld(d, s.motief, s.dx);
    return s.clip ? d.voorbeeldPlakken(s.clip, s.dx, s.dy) : d.voorbeeldVerplaatsen(s.ids, s.dx, s.dy);
  }
  // ------------------------------------------------------------------ motief invoegen (deel H, MI1–MI9)
  /** Het pad van de motiefmap; StabApp zet hem bij het starten. */
  motiefMap = "";
  /** MI1: het venster met de motiefbibliotheek staat open. */
  kiesMotief = $state(false);
  /** MI9: de reden dat Motief invoegen niet kan, of null als het kan. */
  get motiefInvoegenReden(): "geenOntwerp" | "motiefmodus" | "alleenLezen" | null {
    if (this.motiefPad) return "motiefmodus";
    if (!this.ontwerp) return "geenOntwerp";
    if (!this.bewerkbaar) return "alleenLezen";
    return null;
  }
  openMotiefKiezer() {
    if (this.motiefInvoegenReden) {
      this.melding = { soort: "info", code: `motiefInvoegenReden.${this.motiefInvoegenReden}` };
      return;
    }
    this.kiesMotief = true;
  }
  // ------------------------------------------------------------------ deel G: Formaat wijzigen (FW1–FW9)
  formaatOpen = $state(false);
  /** FW6: het voorbeeld als spook op het canvas. */
  formaatVoorbeeld = $state.raw<FormaatResultaat | null>(null);
  /** FW1: dezelfde redenen als bij Motief invoegen (geen ontwerp, motiefmodus, alleen lezen). */
  get formaatReden() {
    return this.motiefInvoegenReden;
  }
  openFormaat() {
    if (this.formaatReden) {
      this.melding = { soort: "info", code: `motiefInvoegenReden.${this.formaatReden}` };
      return;
    }
    this.formaatOpen = true;
  }
  sluitFormaat() {
    this.formaatOpen = false;
    this.formaatVoorbeeld = null;
  }
  /** Het patroon zoals de Studio het nu heeft (ook met wijzigingen die nog niet bewaard zijn). */
  formaatBron(): Patroon | null {
    return this.ontwerp ? (this.ontwerp.naarPatroon() as Patroon) : null;
  }
  /** FW8: als kopie in de Bibliotheek, of in het open ontwerp: eerst een versie (N8), dan één stap in Ongedaan maken. */
  async formaatToepassen(r: FormaatResultaat, kopie: boolean) {
    const d = this.ontwerp;
    const bron = this.formaatBron();
    if (!d || !bron || !this.bib) return;
    this.sluitFormaat();
    if (kopie) {
      const kopieItem = await bewaarFormaat(this.bib, this.item, bron, r, true);
      this.melding = { soort: "info", code: "formaatKopie", waarden: { titel: kopieItem.title } };
      return;
    }
    if (this.item) await new Versies(this.bib).maak(this.item.name, bewaarTekst(bron));
    if (this.doe("formaat", (o) => pasFormaatToe(o, r)))
      this.melding = { soort: "info", code: "formaatToegepast", waarden: { rug: String(r.rug), diepte: String(r.diepte) } };
  }

  /** MI3: het motief als spook, met de middellijn in het midden van de rug; pijltoetsen en muis verplaatsen, Enter zet neer. */
  startMotiefInvoegen(data: Record<string, unknown>) {
    const d = this.ontwerp;
    if (!d || this.motiefInvoegenReden) return;
    const mi = motiefInvoeg(data, d.grid, d.spine);
    this.kiesMotief = false;
    this.gereedschap = "select";
    this.lijnStart = null;
    this.randStart = null;
    this.spook = { modus: "motief", motief: mi, ids: [], clip: mi.clip, dx: standaardX(d, mi), dy: 0, vrij: false };
    // MI8: eenmaal melden
    this.melding = mi.metOnly ? { soort: "info", code: "motiefOnly" } : null;
  }
  /** Enter of klik: neerzetten. Bij Kopiëren blijft het spook (stempelen); bij Verplaatsen niet. */
  zetSpookNeer() {
    const s = this.spook;
    if (!s) return;
    if (s.modus === "move") {
      if (this.doe("move", (o) => o.verplaatsGroep(s.ids, s.dx, s.dy))) this.spook = null;
    } else if (s.modus === "motief" && s.motief) {
      // MI6: een gat precies op een bestaand gat: eerst vragen
      const v = this.ontwerp ? motiefVoorbeeld(this.ontwerp, s.motief, s.dx) : null;
      if (v?.merge.size && !(globalThis.confirm?.(vul(vertaal("stab.studio.motiefInvoegen.samenvoegen"), { n: String(v.merge.size) })) ?? true)) return;
      let r: { nieuw: number[]; module: string } | null = null;
      // MI4: één stap in Ongedaan maken
      if (this.doe("motiefInvoegen", (o) => (r = plaatsMotief(o, s.motief!, s.dx)))) {
        this.spook = null;
        this.selectie = { ...leeg(), gaten: r!.nieuw };
        this.melding = { soort: "info", code: "motiefGeplaatst", waarden: { naam: s.motief.naam, module: r!.module } };
      }
    } else if (s.clip) {
      this.doe("copy", (o) => o.plakGroep(s.clip!, s.dx, s.dy));
    }
  }
  // ------------------------------------------------------------------ rij van kopieën (N7, S7)
  /** RK1: de rij die nu klaarstaat (de keuzes; het voorbeeld rekent de Canvas uit). */
  rij = $state<{ ids: number[]; opties: RijOpties } | null>(null);
  /** RK1 (Ctrl+R): voor de selectie (gaten, lijnen of een hele module). */
  openRij() {
    const d = this.ontwerp;
    if (!d) return;
    if (!this.bewerkbaar) {
      this.doe("row", () => undefined);
      return;
    }
    const ids = d.groepVan(this.selectie.gaten, this.selectie.lijnen);
    if (!ids.length) {
      this.melding = { soort: "info", code: "rijKiesEerst" };
      return;
    }
    this.spook = null;
    this.rij = { ids, opties: { n: 3, verdeling: "gelijk", afstand: 30, kop: 0, staart: 0, spiegelElkeTweede: false, spiegelMidden: false } };
  }
  /** RK3: het voorbeeld van de rij, of de reden dat er geen is. */
  rijVoorbeeld(): { ok: true; v: ReturnType<Ontwerp["rijVoorbeeld"]> } | { ok: false; code: string; waarden: Record<string, string | number> } | null {
    const d = this.ontwerp;
    const r = this.rij;
    if (!d || !r) return null;
    try {
      return { ok: true, v: d.rijVoorbeeld(r.ids, { ...r.opties }) };
    } catch (e) {
      if (e instanceof OntwerpFout) return { ok: false, code: e.code, waarden: e.waarden };
      throw e;
    }
  }
  /** Het voorbeeld, één keer per wijziging uitgerekend (paneel en canvas lezen het allebei). */
  rijResultaat = $derived.by(() => {
    void this.rev;
    return this.rij ? this.rijVoorbeeld() : null;
  });
  /** RK4: plaatsen is één stap in Ongedaan maken. */
  plaatsRij(naam: string) {
    const r = this.rij;
    if (!r) return;
    let n = 0;
    if (this.doe("row", (o) => (n = o.rijPlaatsen(r.ids, { ...r.opties, naam }).kopieen))) {
      this.rij = null;
      this.melding = { soort: "info", code: "rijGeplaatst", waarden: { n } };
    }
  }

  /** C9 */
  esc() {
    if (this.sim) this.stopSim();
    else if (this.fotoModus) {
      this.fotoModus = null;
      this.fotoPunten = [];
    } else if (this.rij) this.rij = null;
    else if (this.hoekVraag) this.hoekVraag = null;
    else if (this.spook) this.spook = null;
    else if (this.lijnStart !== null || this.randStart) {
      this.lijnStart = null;
      this.randStart = null;
    } else this.kiesNiets();
  }

  // ------------------------------------------------------------------ het lijngereedschap (B2, B3, D1)
  lijnKlik(x: number, y: number, tol: number, shift: boolean, px = 0, py = 0) {
    const d = this.ontwerp;
    if (!d) return;
    const start = this.lijnStart;
    const s = d.snap(x, y, tol, shift && start !== null ? d.holes.get(start)! : null, start);
    if (start === null) {
      if (this.randStart) {
        // vanaf de rand: het gat dat nu geklikt wordt krijgt de omslag
        // StabApp: zonder gat blijft de randklik staan, met een melding
        if (s.kind !== "hole") {
          this.melding = { soort: "info", code: "omslagHeeftGat" };
          return;
        }
        const rs = this.randStart;
        this.doe("wrap", (o) => {
          const [k, pt] = o.omslagVanRand(s.hole!, { x: rs.x, y: rs.y, kind: rs.kind as "head" }, tol);
          o.voegOmslagToe(s.hole!, k, pt);
        });
        this.randStart = null;
        return;
      }
      if (s.kind === "hole") this.lijnStart = s.hole!;
      else if (s.kind === "grid") {
        let id = 0;
        if (this.doe("hole", (o) => (id = o.voegGatToe(s.x, s.y)))) this.lijnStart = id;
      } else this.randStart = { x: s.x, y: s.y, kind: s.kind === "corner" ? "spine" : s.kind };
      return;
    }
    if (s.kind === "hole" && s.hole === start) return; // StabApp: hetzelfde gat nog eens doet niets
    if (s.kind === "corner") {
      this.hoekVraag = { start, snap: s, px, py };
      return;
    }
    this.maakLijnAf(start, s, null);
  }
  maakLijnAf(start: number, s: import("../../kern/ontwerp").Snap, hoek: "head" | "tail" | "spine" | null) {
    let r: ReturnType<Ontwerp["maakLijnAf"]> | null = null;
    const ok = this.doe(s.kind === "hole" || s.kind === "grid" ? "line" : "wrap", (o) => {
      r = o.maakLijnAf(start, s, hoek);
      // E1: een nieuwe draad weeft om en om
      if (r[0] === "line") o.autoWeef(lineKey(r[1][0], r[1][1]));
      if (r[0] === "hole+line") o.autoWeef(lineKey(r[2][0], r[2][1]));
    });
    this.hoekVraag = null;
    if (!ok) {
      this.lijnStart = null; // "die lijn bestaat": de ketting stopt
      return;
    }
    const res = r as unknown as ReturnType<Ontwerp["maakLijnAf"]>;
    if (res[0] === "line") this.lijnStart = res[1][1];
    else if (res[0] === "hole+line") this.lijnStart = res[1];
    else this.lijnStart = null; // StabApp: na een omslag stopt het gereedschap
    this.naRandControle();
  }
  /** D2: gaten op een rand met één lijn: een melding met Fix. */
  naRandControle() {
    const d = this.ontwerp;
    if (!d) return;
    const r = d.randGaten();
    if (r.length)
      this.melding = {
        soort: "waarschuwing",
        code: "randGaten",
        waarden: { n: r.length },
        actie: { code: "fix", doe: () => this.doe("fix", (o) => r.forEach(([h, e, a]) => o.randGatNaarOmslag(h, e, a))) },
      };
  }

  // ------------------------------------------------------------------ controles (G2, K2: één motor)
  analyse(): Analyse {
    void this.rev;
    const d = this.ontwerp;
    const leegA = leegeAnalyse();
    if (!d) return leegA;
    if (this.motiefPad) {
      const mf = this.motiefBestand?.(d);
      if (mf) {
        const c = validate(mf);
        return { ...leegA, motiefRegels: [...c.problems, ...c.notes], rapport: c.info.report ?? "" };
      }
    }
    return analyseer(d, taal.huidig);
  }
  /** Motiefmodus: het motiefbestand zoals het bewaard zou worden. */
  motiefBestand: ((d: Ontwerp) => Record<string, unknown>) | null = null;
  /** Bibliotheek → Studio: het venster Nieuw… openen. */
  vraagNieuw = $state(false);

  /** G2: een controleregel aanklikken selecteert wat hij noemt. */
  selecteerUitTekst(t: string) {
    const d = this.ontwerp;
    if (!d) return;
    // de tekst noemt de nummers van de schrijver; de selectie werkt met interne nummers
    const A = this.analyse();
    this.selectie = { ...leeg(), gaten: genoemdeGaten(t).map((h) => A.intern.get(h) ?? h).filter((h) => d.holes.has(h)) };
  }
}

export type { P };

export { genoemdeGaten, type Analyse };
