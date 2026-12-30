// H26.9 (plan 0.9.10): waar de papierlade staat en hoe Bound haar leest. In de app: de map die de gebruiker koppelde (PL16), anders
// Documenten\Atelier Zadoks\Papierlade. In de browser (ontwikkelen, Playwright): in localStorage onder `bound.papierlade`, in het
// formaat van GeheugenBestanden.
// PL8: dit is het enige pad naar de lade, en het kan alleen lezen (src-tauri/src/lade.rs heeft geen opdracht die schrijft).
import { invoke } from "@tauri-apps/api/core";
import { documentDir, join } from "@tauri-apps/api/path";
import { GeheugenBestanden } from "../../stab/bibliotheek/bibliotheek";
import { inTauri } from "../../stab/bibliotheek/tauri-bestanden";

export interface LadeBron {
  /** De map Papierlade. */
  map: string;
  /** Staat papierlade.js er? */
  bestaat(): Promise<boolean>;
  lees(pad: string): Promise<string>;
  leesBinair(pad: string): Promise<Uint8Array>;
  /** Laatst gewijzigd (ms) en grootte (bytes). */
  staat(pad: string): Promise<{ gewijzigd: number; grootte: number }>;
}

export const LADE_SLEUTEL = "bound.papierlade";

function browserBron(): LadeBron {
  let tekst: string | null = null;
  let fs = new GeheugenBestanden();
  // de proeflade kan veranderen terwijl de app open is: bij elke vraag opnieuw kijken
  const nu = (): GeheugenBestanden => {
    const t = globalThis.localStorage?.getItem(LADE_SLEUTEL) ?? null;
    if (t !== tekst) {
      fs = t ? GeheugenBestanden.vanJson(t) : new GeheugenBestanden();
      tekst = t;
    }
    return fs;
  };
  return {
    map: "Atelier Zadoks/Papierlade",
    bestaat: async () => nu().bestaat("Atelier Zadoks/Papierlade/papierlade.js"),
    lees: async (p) => nu().lees(p),
    leesBinair: async (p) => nu().leesBinair(p),
    staat: async (p) => ({ gewijzigd: await nu().gewijzigd(p), grootte: (await nu().leesBinair(p)).length }),
  };
}

/** PL16: de map die de gebruiker koppelde (onthouden op deze pc). */
const PAD_SLEUTEL = "bound.papierlade.pad";
export const gekoppeldeMap = (): string | null => globalThis.localStorage?.getItem(PAD_SLEUTEL) || null;

function appBron(map: string): LadeBron {
  const leesBinair = async (pad: string) => new Uint8Array(await invoke<ArrayBuffer>("lade_lees", { map, pad }));
  return {
    map,
    bestaat: () => invoke<boolean>("lade_bestaat", { map }),
    lees: async (pad) => new TextDecoder().decode(await leesBinair(pad)),
    leesBinair,
    staat: async (pad) => {
      const [gewijzigd, grootte] = await invoke<[number, number]>("lade_staat", { map, pad });
      return { gewijzigd, grootte };
    },
  };
}

let bron: Promise<LadeBron> | null = null;

export function ladeBron(): Promise<LadeBron> {
  bron ??= (async () => {
    if (!inTauri()) return browserBron();
    return appBron(gekoppeldeMap() ?? (await join(await documentDir(), "Atelier Zadoks", "Papierlade")).replaceAll("\\", "/"));
  })();
  return bron;
}

/** PL16: de lade in de map van dit bestand; `koppel` onthoudt haar. */
export function bronBij(bestand: string): { bron: LadeBron; koppel: () => void } {
  const map = bestand.replaceAll("\\", "/").replace(/\/[^/]*$/, "");
  const nieuw = appBron(map);
  return {
    bron: nieuw,
    koppel: () => {
      globalThis.localStorage?.setItem(PAD_SLEUTEL, map);
      bron = Promise.resolve(nieuw);
    },
  };
}

/** PL8: de pagina van de papierlade openen (in de browser van de gebruiker). */
export async function openLadePagina(): Promise<void> {
  if (inTauri()) await invoke<void>("lade_open", { map: (await ladeBron()).map });
}
