// H26.9 (plan 0.9.10): waar de papierlade staat en hoe Bound haar leest. In de app: Documenten\Atelier Zadoks\Papierlade. In de
// browser (ontwikkelen, Playwright): in localStorage onder `bound.papierlade`, in het formaat van GeheugenBestanden.
// PL8: dit is het enige pad naar de lade, en het kan alleen lezen. De rechten (src-tauri/capabilities) geven ook niet meer.
import { documentDir, join } from "@tauri-apps/api/path";
import { exists, readFile, readTextFile, stat } from "@tauri-apps/plugin-fs";
import { GeheugenBestanden } from "../../stab/bibliotheek/bibliotheek";
import { inTauri } from "../../stab/bibliotheek/tauri-bestanden";

export interface LadeBron {
  /** De map Papierlade. */
  map: string;
  bestaat(pad: string): Promise<boolean>;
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
    bestaat: async (p) => nu().bestaat(p),
    lees: async (p) => nu().lees(p),
    leesBinair: async (p) => nu().leesBinair(p),
    staat: async (p) => ({ gewijzigd: await nu().gewijzigd(p), grootte: (await nu().leesBinair(p)).length }),
  };
}

let bron: Promise<LadeBron> | null = null;

export function ladeBron(): Promise<LadeBron> {
  bron ??= (async () => {
    if (!inTauri()) return browserBron();
    const map = (await join(await documentDir(), "Atelier Zadoks", "Papierlade")).replaceAll("\\", "/");
    return {
      map,
      bestaat: (p) => exists(p),
      lees: (p) => readTextFile(p),
      leesBinair: (p) => readFile(p),
      staat: async (p) => {
        const s = await stat(p);
        return { gewijzigd: s.mtime?.getTime() ?? 0, grootte: s.size };
      },
    } satisfies LadeBron;
  })();
  return bron;
}
