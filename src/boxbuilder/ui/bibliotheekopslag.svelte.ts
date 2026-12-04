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
});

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
  const regel = bib.regels.find((r) => r.id === id);
  if (!regel) return null;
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
  const regel = bib.regels.find((r) => r.id === id);
  if (!regel) return null;
  const { fs, map } = await opslagVan();
  const pad = `${map}/${regel.origineel}`;
  try {
    if (!(await fs.bestaat(pad))) return null;
    const ext = regel.origineel.split(".").pop()?.toLowerCase() ?? "";
    return URL.createObjectURL(new Blob([(await fs.leesBinair(pad)) as BlobPart], { type: MIME[ext] ?? "application/octet-stream" }));
  } catch {
    return null;
  }
}

/** PB2: de bibliotheek lezen (bij de start en na elke wijziging) en de miniaturen klaarzetten. */
export async function laadBibliotheek(): Promise<void> {
  const regels = await vulHoofdkleur(await leesJson());
  const urls: Record<string, string> = {};
  for (const url of Object.values(bib.urls)) URL.revokeObjectURL(url);
  bib.regels = regels;
  for (const r of regels) {
    const blob = await werkbeeld(r.id);
    if (blob) urls[r.id] = URL.createObjectURL(blob);
  }
  bib.urls = urls;
  // PW1: is het origineel er (anders geen knop ⤢ als ook het werkbeeld ontbreekt)
  const { fs, map } = await opslagVan();
  const orig: Record<string, boolean> = {};
  for (const r of regels) orig[r.id] = await fs.bestaat(`${map}/${r.origineel}`).catch(() => false);
  bib.origineel = orig;
  bib.geladen = true;
  bib.versie += 1;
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
async function maakWerkbeeld(data: Uint8Array): Promise<{ jpg: Uint8Array; kleur: string; hoofd: string }> {
  const beeld = await createImageBitmap(new Blob([data as BlobPart]));
  const maat = werkbeeldMaat({ breedte: beeld.width, hoogte: beeld.height }, maxTextuur());
  const doek = document.createElement("canvas");
  doek.width = maat.breedte;
  doek.height = maat.hoogte;
  const c = doek.getContext("2d")!;
  c.drawImage(beeld, 0, 0, maat.breedte, maat.hoogte);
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
