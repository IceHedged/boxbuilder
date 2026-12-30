// H26 (plan 0.8.2, E1): de papierbibliotheek op schijf. In de app (Tauri): Documenten\Bound\Boxbuilder\Papierbibliotheek\
// met per papier de scan (origineel), een werkbeeld en een regel in bibliotheek.json (PB2, PB3). In de browser
// (ontwikkelen, Playwright): in het geheugen, bewaard in localStorage, zoals de steekbinding (GeheugenBestanden).
import { documentDir, join } from "@tauri-apps/api/path";
import { GeheugenBestanden, type Bestanden } from "../../stab/bibliotheek/bibliotheek";
import { inTauri, TauriBestanden } from "../../stab/bibliotheek/tauri-bestanden";
import {
  bestandsnamen,
  categorieen,
  normaalCategorie,
  dpiVan,
  gemiddeldeKleur,
  hoofdkleur,
  leesBibliotheek,
  maatUitDpi,
  naamUitBestand,
  nieuweId,
  scanformaat,
  schrijfBibliotheek,
  werkbeeldMaat,
  type PapierRegel,
  type Scanformaat,
} from "../kern/papierbibliotheek";
import type { Draai } from "../kern/bekleding/papieruv";
import { gedraaideMaat, ladePad, leesPapierlade, patroonMaat, regelVan, voegLadeSamen } from "../kern/papierlade";
import { bronBij, gekoppeldeMap, ladeBron, openLadePagina } from "./ladebron";

const JSON_NAAM = "bibliotheek.json";
const SLEUTEL = "bound.boxbuilder.papierbibliotheek";

/** De velden die de gebruiker invult (PB6, PB9). */
export type PapierVelden = Pick<PapierRegel, "naam" | "breedte" | "hoogte" | "soort"> & { looprichting?: "breedte" | "hoogte"; categorie?: string };

/** PC1, PC3: de categorie als veld (leeg = geen veld). */
const metCategorie = (regels: PapierRegel[], c: string | undefined) => {
  const n = normaalCategorie(categorieen(regels), c);
  return n ? { categorie: n } : {};
};

/** Een gelezen scan, nog niet in de bibliotheek (PB6). */
export interface NieuweScan {
  bestand: string;
  data: Uint8Array;
  formaat: Scanformaat;
  px: { breedte: number; hoogte: number };
  /** PB7: voorstel uit de resolutie (dpi), anders leeg. */
  voorstel?: { breedte: number; hoogte: number };
  dpi?: number;
}

export const bib = $state({
  regels: [] as PapierRegel[],
  /** Object-URL van het werkbeeld per id (miniatuur); ontbreekt = scan niet gevonden (PR7). */
  urls: {} as Record<string, string>,
  geladen: false,
  /** PB13, PB14: het venster: beheer of kiezen. */
  venster: null as null | "beheer" | "kies",
  /** Teller: verandert bij elke wijziging (3D laadt dan opnieuw). */
  versie: 0,
  /** PW1: staat het origineel op schijf? (per id) */
  origineel: {} as Record<string, boolean>,
  /** PB25a: "Bewerken in bibliotheek": het venster opent met het formulier van dit papier. */
  bewerkId: null as string | null,
  /** Teller: verandert als een beeld voor 3D anders is (PR7, PL9); een andere voorraad laadt geen texturen opnieuw. */
  beeldVersie: 0,
  /** PL5: de tegel van dit papier is niet te lezen (per id). */
  tegelWeg: {} as Record<string, boolean>,
  /** PL12: papierlade.js is fout; en de nummers van materialen die Bound niet kan lezen (PL1). */
  ladeFout: false,
  ladeOvergeslagen: [] as string[],
  /** PL16: de map van de lade die Bound nu leest; `ladeWeg` = de gekoppelde map die er niet (meer) is. */
  ladeMap: null as string | null,
  ladeWeg: null as string | null,
  /** PL8: papierlade.html is niet te openen. */
  ladeDicht: false,
});

/** De regels van de oude bibliotheek en van de lade; `bib.regels` is altijd de twee samen (PL11). */
let oudeRegels: PapierRegel[] = [];
let ladeRegels: PapierRegel[] = [];

let opslag: Promise<{ fs: Bestanden; map: string }> | null = null;

function opslagVan(): Promise<{ fs: Bestanden; map: string }> {
  opslag ??= (async () => {
    if (inTauri()) {
      const doc = (await documentDir()).replaceAll("\\", "/");
      return { fs: new TauriBestanden(), map: (await join(doc, "Bound", "Boxbuilder", "Papierbibliotheek")).replaceAll("\\", "/") };
    }
    const bewaar = (g: GeheugenBestanden) => {
      try {
        localStorage.setItem(SLEUTEL, g.naarJson());
      } catch {
        /* te groot of geen opslag: alleen in het geheugen */
      }
    };
    let opgeslagen: string | null = null;
    try {
      opgeslagen = globalThis.localStorage?.getItem(SLEUTEL) ?? null;
    } catch {
      opgeslagen = null;
    }
    const fs = opgeslagen ? GeheugenBestanden.vanJson(opgeslagen, bewaar) : new GeheugenBestanden(bewaar);
    return { fs, map: "Bound/Boxbuilder/Papierbibliotheek" };
  })();
  return opslag;
}

/** Voor de tests: opnieuw beginnen (bijv. na een wissel van de opslag). */
export function vergeetOpslag(): void {
  opslag = null;
}

async function leesJson(): Promise<PapierRegel[]> {
  const { fs, map } = await opslagVan();
  const pad = `${map}/${JSON_NAAM}`;
  return (await fs.bestaat(pad)) ? leesBibliotheek(await fs.lees(pad)) : [];
}

async function schrijfJson(regels: PapierRegel[]): Promise<void> {
  const { fs, map } = await opslagVan();
  await fs.schrijf(`${map}/${JSON_NAAM}`, schrijfBibliotheek(regels));
}

/** PB5, PR6: het werkbeeld van een papier (null als het ontbreekt, B4). */
export async function werkbeeld(id: string): Promise<Blob | null> {
  const regel = regelVan(bib.regels, id);
  if (!regel) return null;
  if (regel.lade) return ladeWerkbeeld(regel);
  const { fs, map } = await opslagVan();
  const pad = `${map}/${regel.werkbeeld}`;
  try {
    if (!(await fs.bestaat(pad))) return null;
    return new Blob([(await fs.leesBinair(pad)) as BlobPart], { type: "image/jpeg" });
  } catch {
    return null;
  }
}

/** PK2, PK3: de hoofdkleur uit een versie van 64 × 64 px. */
function hoofdkleurVan(beeld: ImageBitmap): string {
  const doek = document.createElement("canvas");
  doek.width = doek.height = 64;
  const c = doek.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(beeld, 0, 0, 64, 64);
  return hoofdkleur(c.getImageData(0, 0, 64, 64).data);
}

/**
 * PK4: regels zonder hoofdkleur (bibliotheek van 0.8.2): uit het werkbeeld berekenen en bibliotheek.json één keer
 * opnieuw schrijven. Zonder werkbeeld geldt de kleur (in het geheugen, niet bewaard).
 */
async function vulHoofdkleur(regels: PapierRegel[]): Promise<PapierRegel[]> {
  if (regels.every((r) => r.hoofdkleur)) return regels;
  const { fs, map } = await opslagVan();
  let bewaren = false;
  const uit: PapierRegel[] = [];
  const geenWerkbeeld = new Set<string>();
  for (const r of regels) {
    if (r.hoofdkleur) {
      uit.push(r);
      continue;
    }
    try {
      const pad = `${map}/${r.werkbeeld}`;
      if (!(await fs.bestaat(pad))) throw new Error("weg");
      const beeld = await createImageBitmap(new Blob([(await fs.leesBinair(pad)) as BlobPart], { type: "image/jpeg" }));
      uit.push({ ...r, hoofdkleur: hoofdkleurVan(beeld) });
      beeld.close();
      bewaren = true;
    } catch {
      uit.push(r);
      geenWerkbeeld.add(r.id);
    }
  }
  if (bewaren) await schrijfJson(uit);
  return uit.map((r) => (geenWerkbeeld.has(r.id) ? { ...r, hoofdkleur: r.kleur } : r));
}

/** PW3: het type van de scan uit de extensie. */
const MIME: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

/** PW3, PW4: het origineel als object-URL (de aanroeper geeft hem vrij, PW9); null als het ontbreekt. */
export async function origineel(id: string): Promise<string | null> {
  const regel = regelVan(bib.regels, id);
  if (!regel) return null;
  // PL14: bij een papier uit de lade het beeld uit de lade zelf
  const lade = regel.lade ? await ladeBron() : null;
  const { fs, map } = lade ? { fs: lade, map: lade.map } : await opslagVan();
  const pad = lade ? ladePad(map, regel.origineel) : `${map}/${regel.origineel}`;
  try {
    if (!pad || !(await fs.bestaat(pad))) return null;
    const ext = regel.origineel.split(".").pop()?.toLowerCase() ?? "";
    return URL.createObjectURL(new Blob([(await fs.leesBinair(pad)) as BlobPart], { type: MIME[ext] ?? "application/octet-stream" }));
  } catch {
    return null;
  }
}

/** PB2: de bibliotheek lezen (bij de start en na elke wijziging) en de miniaturen klaarzetten. */
export async function laadBibliotheek(): Promise<void> {
  const oud = await vulHoofdkleur(await leesJson());
  await leesLade();
  oudeRegels = oud;
  for (const url of oudeUrls.values()) URL.revokeObjectURL(url);
  oudeUrls.clear();
  bib.regels = voegLadeSamen(ladeRegels, oudeRegels);
  // alleen de oude papieren: een tegel uit de lade laadt pas als een beeld haar toont (PL5)
  const regels = bib.regels.filter((r) => !r.lade);
  for (const r of regels) {
    const blob = await werkbeeld(r.id);
    if (blob) oudeUrls.set(r.id, URL.createObjectURL(blob));
  }
  zetUrls();
  // PW1: is het origineel er (anders geen knop ⤢ als ook het werkbeeld ontbreekt)
  const { fs, map } = await opslagVan();
  const orig: Record<string, boolean> = {};
  for (const r of regels) orig[r.id] = await fs.bestaat(`${map}/${r.origineel}`).catch(() => false);
  oudOrigineel = orig;
  zetOrigineel();
  bib.geladen = true;
  bib.versie += 1;
  bib.beeldVersie += 1;
}

// ---------------------------------------------------------------- de papierlade (H26.9)

/** De object-URL's van de werkbeelden (oude bibliotheek) en van de tegels (lade), per id. */
const oudeUrls = new Map<string, string>();
const tegels = new Map<string, { sleutel: string; url: string }>();
let oudOrigineel: Record<string, boolean> = {};

function zetUrls(): void {
  bib.urls = Object.fromEntries([...oudeUrls, ...[...tegels].map(([id, t]) => [id, t.url] as const)]);
}
function zetOrigineel(): void {
  bib.origineel = { ...oudOrigineel, ...Object.fromEntries(ladeRegels.map((r) => [r.id, !!r.lade?.bron])) };
}

const LADE_BESTAND = "papierlade.js";
/** PL9: de datum en de grootte van papierlade.js zoals het laatst gelezen (ook als het toen fout was). */
let ladeTijd: string | null = null;
/** Hoeveel ronden achter elkaar de lade weg of fout is: één ronde kan zij midden in het opslaan zijn. */
let missers = 0;

/** PL1, PL9, PL12: papierlade.js lezen als de datum anders is. Geeft terug of er iets veranderd is. */
async function leesLade(): Promise<boolean> {
  let tijd: string | null = null;
  let gelezen: ReturnType<typeof leesPapierlade> = null;
  let bestaat = false;
  const bron = await ladeBron();
  try {
    const pad = `${bron.map}/${LADE_BESTAND}`;
    bestaat = await bron.bestaat();
    if (bestaat) {
      const s = await bron.staat(pad);
      const nu = `${s.gewijzigd}|${s.grootte}`;
      if (nu === ladeTijd) return false;
      gelezen = leesPapierlade(await bron.lees(pad));
      tijd = nu;
    }
  } catch {
    gelezen = null; // geen rechten of net weg: de volgende ronde opnieuw
  }
  // PL16: koppelde de gebruiker intussen een andere lade, dan telt deze uitkomst niet
  if (bron !== (await ladeBron())) return false;
  if (gelezen) {
    bib.ladeMap = bron.map;
    bib.ladeWeg = null;
    ladeRegels = gelezen.regels;
    ladeTijd = tijd;
    missers = 0;
    bib.ladeFout = false;
    bib.ladeOvergeslagen = gelezen.fout;
    return true;
  }
  // PL9: was de lade er net nog, wacht dan één ronde
  if (ladeRegels.length && missers++ === 0) return false;
  if (bestaat) {
    // PL12: een fout bestand: een melding; wat al gelezen was, blijft staan. Pas na een nieuwe datum opnieuw lezen.
    ladeTijd = tijd;
    const nieuw = !bib.ladeFout;
    bib.ladeFout = true;
    return nieuw;
  }
  // PL12: geen lade: de oude bibliotheek, zonder melding
  const anders = ladeRegels.length > 0 || bib.ladeFout;
  bib.ladeMap = null;
  // PL12: alleen een lade die de gebruiker zelf koppelde, meldt dat zij weg is
  bib.ladeWeg = gekoppeldeMap();
  ladeRegels = [];
  ladeTijd = null;
  bib.ladeFout = false;
  bib.ladeOvergeslagen = [];
  return anders;
}

/** PL4: wat het beeld voor 3D bepaalt. */
const beeldSleutel = (r: PapierRegel | undefined) => (r?.lade ? `${r.lade.bron}|${r.lade.draai}|${r.lade.tegelVersie}` : "");

let kijkt = false;
/** PL9: één ronde: is de lade veranderd, dan de nieuwe regels; daarna de tegels die een nieuwe versie hebben. */
async function kijkNaarLade(): Promise<void> {
  if (kijkt || !bib.geladen) return;
  kijkt = true;
  try {
    const voor = ladeRegels;
    if (await leesLade()) {
      const oud = new Map(voor.map((r) => [r.id, beeldSleutel(r)]));
      bib.regels = voegLadeSamen(ladeRegels, oudeRegels);
      const nu = new Set(ladeRegels.map((r) => r.id));
      for (const [id, t] of tegels) {
        if (nu.has(id)) continue;
        URL.revokeObjectURL(t.url);
        tegels.delete(id);
      }
      zetUrls();
      zetOrigineel();
      // PL12: een oud papier dat achter de lade stond, is weer te zien: ook zijn werkbeeld laden
      if (bib.regels.some((r) => !r.lade && oudOrigineel[r.id] === undefined)) await laadBibliotheek();
      else {
        bib.versie += 1;
        // PR7: alleen opnieuw laden als een beeld anders is
        if (ladeRegels.length !== voor.length || ladeRegels.some((r) => oud.get(r.id) !== beeldSleutel(r))) bib.beeldVersie += 1;
      }
    }
    await Promise.all([...gevraagd].map(haalTegel));
  } finally {
    kijkt = false;
  }
}

/** PL9: volg de lade: bij focus, en elke 2 seconden zolang het venster zichtbaar is. Geeft de functie om te stoppen. */
export function volgLade(): () => void {
  const ronde = () => {
    if (document.visibilityState === "visible") void kijkNaarLade();
  };
  const klok = setInterval(ronde, 2000);
  window.addEventListener("focus", ronde);
  document.addEventListener("visibilitychange", ronde);
  return () => {
    clearInterval(klok);
    window.removeEventListener("focus", ronde);
    document.removeEventListener("visibilitychange", ronde);
  };
}

/** PL5: de papieren (id's) waarvan een beeld in het scherm de tegel vroeg. */
const gevraagd = new Set<string>();
const tegelBezig = new Set<string>();

/** PL5: een staal, kaart of miniatuur komt in beeld: haal de tegel (alleen bij een papier uit de lade). */
export function vraagTegel(id: string | undefined): void {
  const r = regelVan(bib.regels, id);
  if (!r?.lade) return;
  gevraagd.add(r.id);
  void haalTegel(r.id);
}

/** PL5, PL9: de tegel lezen, ongewijzigd. Lukt het niet, dan blijft het vorige beeld en probeert de volgende ronde het weer. */
async function haalTegel(id: string): Promise<void> {
  const r = ladeRegels.find((x) => x.id === id);
  if (!r?.lade || tegelBezig.has(id)) return;
  const sleutel = `${r.lade.nummer}|${r.lade.tegelVersie}|${r.lade.draai}`;
  if (tegels.get(id)?.sleutel === sleutel) return;
  tegelBezig.add(id);
  try {
    const bron = await ladeBron();
    const data = await bron.leesBinair(`${bron.map}/${r.lade.tegel}`);
    if (!scanformaat(data)) throw new Error("geen beeld");
    const oud = tegels.get(id);
    tegels.set(id, { sleutel, url: URL.createObjectURL(new Blob([data as BlobPart], { type: "image/jpeg" })) });
    zetUrls();
    delete bib.tegelWeg[id];
    // pas vrijgeven als het scherm het nieuwe beeld heeft
    if (oud) setTimeout(() => URL.revokeObjectURL(oud.url), 1000);
  } catch {
    if (!tegels.has(id)) bib.tegelWeg[id] = true;
  } finally {
    tegelBezig.delete(id);
  }
}

/** PR7, PL5: is er van dit papier geen beeld? (Een tegel die nog laadt, telt niet als weg.) */
export function scanWeg(id: string): boolean {
  const r = regelVan(bib.regels, id);
  return r?.lade ? !!bib.tegelWeg[r.id] : !bib.urls[id];
}

/** PR2, PL3: het papier van een bekledingsvlak voor 3D: zijn id en de maat van het beeld (niet van het vel). */
export function patroonVan(id: string | undefined): { bibliotheek: string; breedte: number; hoogte: number } | undefined {
  const r = regelVan(bib.regels, id);
  return r && { bibliotheek: r.id, ...patroonMaat(r) };
}

const werkbeeldBezig = new Map<string, Promise<Blob | null>>();

/**
 * PL4: het beeld voor 3D: `beelden[0]` in de stand van de lade, als werkbeeld (PB5) in `Papierbibliotheek/lade/`. Het kaartje
 * ernaast (json) zegt waarvan het gemaakt is: een andere draai, datum of grootte van de bron geeft een nieuw werkbeeld.
 */
function ladeWerkbeeld(r: PapierRegel): Promise<Blob | null> {
  const sleutel = `${r.id}|${beeldSleutel(r)}`;
  const bezig = werkbeeldBezig.get(sleutel);
  if (bezig) return bezig;
  const p = maakLadeWerkbeeld(r).finally(() => werkbeeldBezig.delete(sleutel));
  werkbeeldBezig.set(sleutel, p);
  return p;
}

async function maakLadeWerkbeeld(r: PapierRegel): Promise<Blob | null> {
  const lade = r.lade!;
  const bron = await ladeBron();
  const pad = lade.bron ? ladePad(bron.map, lade.bron) : null;
  if (!pad) return null;
  const { fs, map } = await opslagVan();
  const doel = `${map}/${r.werkbeeld}`;
  const kaartje = doel.replace(/\.jpg$/, ".json");
  const jpg = (data: Uint8Array) => new Blob([data as BlobPart], { type: "image/jpeg" });
  try {
    const s = await bron.staat(pad);
    const van = JSON.stringify({ map: bron.map, bron: lade.bron, draai: lade.draai, gewijzigd: s.gewijzigd, grootte: s.grootte });
    try {
      if ((await fs.bestaat(doel)) && (await fs.bestaat(kaartje)) && (await fs.lees(kaartje)) === van) return jpg(await fs.leesBinair(doel));
    } catch {
      /* het bewaarde beeld is niet te lezen: opnieuw maken */
    }
    const { jpg: data } = await maakWerkbeeld(await bron.leesBinair(pad), lade.draai);
    try {
      // eerst het kaartje leeg: breekt het schrijven af, dan telt het halve beeld niet
      await fs.schrijf(kaartje, "{}");
      await fs.schrijfBinair(doel, data);
      await fs.schrijf(kaartje, van);
    } catch {
      /* niet te bewaren: het beeld van nu werkt wel */
    }
    return jpg(data);
  } catch {
    return null;
  }
}

/** PL8: de papierlade zelf openen; lukt dat niet (de pagina staat er niet), dan een melding in de papierbibliotheek. */
export async function openLade(): Promise<void> {
  bib.ladeDicht = await openLadePagina().then(() => false, () => true);
  if (bib.ladeDicht) bib.venster ??= "beheer";
}

/**
 * PL16: de papierlade koppelen: de gebruiker wijst papierlade.js (of papierlade.html ernaast) aan. Alleen een lade die Bound kan
 * lezen, wordt onthouden; anders blijft de koppeling zoals zij was.
 */
export async function koppelLade(bestand: string): Promise<boolean> {
  const { bron, koppel } = bronBij(bestand);
  try {
    if (!(await bron.bestaat()) || !leesPapierlade(await bron.lees(`${bron.map}/${LADE_BESTAND}`))) return false;
  } catch {
    return false;
  }
  koppel();
  ladeTijd = null;
  missers = 0;
  // de tegels van de vorige lade gaan weg: een nummer kan daar een ander papier zijn
  for (const t of tegels.values()) URL.revokeObjectURL(t.url);
  tegels.clear();
  bib.tegelWeg = {};
  await laadBibliotheek();
  await Promise.all([...gevraagd].map(haalTegel));
  return true;
}

/** PB5: de grootste textuur van de grafische kaart (eenmaal gevraagd); zonder WebGL 4096. */
let maxTextuurMaat: number | null = null;
function maxTextuur(): number {
  if (maxTextuurMaat !== null) return maxTextuurMaat;
  try {
    const gl = document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl");
    maxTextuurMaat = gl ? (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) : 4096;
  } catch {
    maxTextuurMaat = 4096;
  }
  return maxTextuurMaat;
}

/** PB4, PB7: een gekozen bestand lezen. Fout formaat → "formaat" (de scan komt niet in de bibliotheek). */
export async function leesScan(bestand: File): Promise<NieuweScan | "formaat"> {
  const data = new Uint8Array(await bestand.arrayBuffer());
  const formaat = scanformaat(data);
  if (!formaat) return "formaat";
  let beeld: ImageBitmap;
  try {
    beeld = await createImageBitmap(new Blob([data as BlobPart]));
  } catch {
    return "formaat";
  }
  const px = { breedte: beeld.width, hoogte: beeld.height };
  beeld.close();
  const dpi = dpiVan(data);
  return {
    bestand: bestand.name,
    data,
    formaat,
    px,
    ...(dpi ? { voorstel: maatUitDpi(px, dpi), dpi: Math.round(dpi.x) } : {}),
  };
}

export const standaardNaam = (s: NieuweScan) => naamUitBestand(s.bestand);

/** PB5, B5: werkbeeld (JPG 0,9, lange zijde ≤ 4096 en ≤ de textuurgrens) en de gemiddelde kleur. */
async function maakWerkbeeld(data: Uint8Array, draai: Draai = 0): Promise<{ jpg: Uint8Array; kleur: string; hoofd: string }> {
  const beeld = await createImageBitmap(new Blob([data as BlobPart]));
  const maat = werkbeeldMaat({ breedte: beeld.width, hoogte: beeld.height }, maxTextuur());
  const doek = document.createElement("canvas");
  // PL4: in de stand van de lade, met de klok mee
  const vak = gedraaideMaat(maat, draai);
  doek.width = vak.breedte;
  doek.height = vak.hoogte;
  const c = doek.getContext("2d")!;
  c.translate(vak.breedte / 2, vak.hoogte / 2);
  c.rotate((draai * Math.PI) / 180);
  c.drawImage(beeld, -maat.breedte / 2, -maat.hoogte / 2, maat.breedte, maat.hoogte);
  // B5: gemiddelde kleur uit een kleine versie
  const klein = document.createElement("canvas");
  klein.width = klein.height = 16;
  const k = klein.getContext("2d", { willReadFrequently: true })!;
  k.drawImage(beeld, 0, 0, 16, 16);
  const kleur = gemiddeldeKleur(k.getImageData(0, 0, 16, 16).data);
  // PK3: de hoofdkleur uit 64 × 64
  const hoofd = hoofdkleurVan(beeld);
  beeld.close();
  const blob = await new Promise<Blob>((klaar, fout) => doek.toBlob((b) => (b ? klaar(b) : fout(new Error("werkbeeld"))), "image/jpeg", 0.9));
  return { jpg: new Uint8Array(await blob.arrayBuffer()), kleur, hoofd };
}

/** PB6, PB11: een scan bewaren. `vervang` = id van een papier met dezelfde naam dat weg moet ("Vervangen"). */
export async function bewaarScan(scan: NieuweScan, velden: PapierVelden, vervang?: string): Promise<PapierRegel> {
  const { fs, map } = await opslagVan();
  const regels = await leesJson();
  const id = nieuweId(regels.map((r) => r.id));
  const namen = bestandsnamen(id, scan.formaat);
  const { jpg, kleur, hoofd } = await maakWerkbeeld(scan.data);
  await fs.maakMap(map);
  await fs.schrijfBinair(`${map}/${namen.origineel}`, scan.data);
  await fs.schrijfBinair(`${map}/${namen.werkbeeld}`, jpg);
  const regel: PapierRegel = {
    id,
    naam: velden.naam,
    breedte: velden.breedte,
    hoogte: velden.hoogte,
    ...(velden.looprichting ? { looprichting: velden.looprichting } : {}),
    soort: velden.soort,
    kleur,
    hoofdkleur: hoofd,
    origineel: namen.origineel,
    werkbeeld: namen.werkbeeld,
    toegevoegd: new Date().toISOString().slice(0, 10),
    ...metCategorie(regels, velden.categorie),
  };
  let nieuw = [...regels, regel];
  if (vervang) {
    const oud = regels.find((r) => r.id === vervang);
    if (oud) {
      await verwijderBestanden(oud);
      nieuw = nieuw.filter((r) => r.id !== vervang);
    }
  }
  await schrijfJson(nieuw);
  await laadBibliotheek();
  return regel;
}

/** PB9: naam, maat, looprichting en soort wijzigen. */
export async function wijzigPapier(id: string, velden: PapierVelden): Promise<void> {
  const regels = await leesJson();
  await schrijfJson(
    regels.map((r) => {
      if (r.id !== id) return r;
      const { looprichting: _, categorie: __, ...rest } = r;
      return {
        ...rest,
        naam: velden.naam,
        breedte: velden.breedte,
        hoogte: velden.hoogte,
        soort: velden.soort,
        ...(velden.looprichting ? { looprichting: velden.looprichting } : {}),
        ...metCategorie(regels.filter((x) => x.id !== id), velden.categorie),
      };
    }),
  );
  await laadBibliotheek();
}

/** PC5: één categorie voor meer papieren: één keer schrijven, één keer laden. Leeg = geen categorie. */
export async function zetCategorie(ids: string[], categorie: string | undefined): Promise<void> {
  const regels = await leesJson();
  const c = metCategorie(regels.filter((r) => !ids.includes(r.id)), categorie);
  await schrijfJson(
    regels.map((r) => {
      if (!ids.includes(r.id)) return r;
      const { categorie: _, ...rest } = r;
      return { ...rest, ...c };
    }),
  );
  await laadBibliotheek();
}

async function verwijderBestanden(r: PapierRegel): Promise<void> {
  const { fs, map } = await opslagVan();
  // PB10, PB26: naar de prullenbak van Windows (TauriBestanden.weg = opdracht naar_prullenbak); in het geheugen: weg
  for (const naam of [r.origineel, r.werkbeeld]) {
    const pad = `${map}/${naam}`;
    if (await fs.bestaat(pad)) await fs.weg(pad);
  }
}

/** PB10: verwijderen; ontwerpen met dit papier werken door met de kleur (B4). */
export async function verwijderPapier(id: string): Promise<void> {
  const regels = await leesJson();
  const r = regels.find((x) => x.id === id);
  if (r) await verwijderBestanden(r);
  await schrijfJson(regels.filter((x) => x.id !== id));
  await laadBibliotheek();
}
