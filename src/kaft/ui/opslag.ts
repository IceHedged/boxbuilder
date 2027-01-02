// KaftCraft: wat de app tussen twee keer openen onthoudt: de materialen van het vorige ontwerp (KC:GA2), de geladen
// SVG-vormen (KC:RL18) en de garens (KC:GA4). De breedte per patroon (KC:KS5) staat in src/koppeling/boekdoos.ts.
import { documentDir, join } from "@tauri-apps/api/path";
import { inTauri, TauriBestanden } from "../../stab/bibliotheek/tauri-bestanden";
import type { Punt } from "../../boxbuilder/kern/bouwstenen/relief";
import { leesGarenlade, schrijfGarenlade, voegGarensSamen, type Garen } from "../kern/garen";
import type { Materialen } from "../kern/ontwerp";

const MATERIAAL = "bound.kaft.materiaal";
const VORMEN = "bound.kaft.vormen";
const GARENS = "bound.kaft.garens";

const lees = (k: string): string | null => {
  try {
    return globalThis.localStorage?.getItem(k) ?? null;
  } catch {
    return null;
  }
};
const schrijf = (k: string, v: string): void => {
  try {
    globalThis.localStorage?.setItem(k, v);
  } catch {
    /* vol of geweigerd: alleen deze keer */
  }
};
const json = <T>(k: string, anders: T): T => {
  try {
    return (JSON.parse(lees(k) ?? "null") as T | null) ?? anders;
  } catch {
    return anders;
  }
};

export const leesMaterialen = (): Materialen => json<Materialen>(MATERIAAL, {});
export const bewaarMaterialen = (m: Materialen): void => schrijf(MATERIAAL, JSON.stringify(m));

/** Een vorm uit een SVG in de lijst "Uit een SVG". */
export interface Svgvorm {
  naam: string;
  paden: Punt[][];
  l: number;
  b: number;
}
export const leesVormen = (): Svgvorm[] => json<Svgvorm[]>(VORMEN, []);
export const bewaarVormen = (l: readonly Svgvorm[]): void => schrijf(VORMEN, JSON.stringify(l));

/** KC:GA3: de drie garens van de app; het bestand laadt pas als KaftCraft opent. */
const eigenGarens = async (): Promise<Garen[]> => leesGarenlade(JSON.stringify((await import("../data/garens.json")).default))!.garens;
const garenPad = async () => (await join(await documentDir(), "Bound", "KaftCraft", "garen.json")).replaceAll("\\", "/");

/** De garens van de app met de garens die de gebruiker laadde. */
export async function laadGarens(): Promise<Garen[]> {
  const app = await eigenGarens();
  try {
    let tekst: string | null;
    if (inTauri()) {
      const fs = new TauriBestanden();
      const pad = await garenPad();
      tekst = (await fs.bestaat(pad)) ? await fs.lees(pad) : null;
    } else tekst = lees(GARENS);
    return voegGarensSamen(app, (tekst && leesGarenlade(tekst)?.garens) || []);
  } catch (e) {
    console.error(e);
    return app;
  }
}
/** KC:GA4: nieuwe garens bewaren in Documenten\Bound\KaftCraft\garen.json. */
export async function bewaarGarens(nieuw: readonly Garen[]): Promise<Garen[]> {
  if (inTauri()) {
    const fs = new TauriBestanden();
    const pad = await garenPad();
    const oud = (await fs.bestaat(pad)) ? (leesGarenlade(await fs.lees(pad))?.garens ?? []) : [];
    await fs.schrijf(pad, schrijfGarenlade(voegGarensSamen(oud, nieuw)));
  } else schrijf(GARENS, schrijfGarenlade(voegGarensSamen(leesGarenlade(lees(GARENS) ?? "")?.garens ?? [], nieuw)));
  return laadGarens();
}
