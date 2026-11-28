// Plan 0.7, K9: de Bibliotheek op schijf in de app (Tauri): Documenten\Bound\Steekbinding\Patronen en …\Motieven.
// Verwijderen gaat naar de prullenbak (Rust, opdracht naar_prullenbak); "Tonen in Verkenner" via toon_in_verkenner.
import { invoke } from "@tauri-apps/api/core";
import { documentDir, join } from "@tauri-apps/api/path";
import { exists, mkdir, readDir, readFile, readTextFile, rename, stat, writeFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { GeheugenBestanden, type Bestanden } from "./bibliotheek";

export const inTauri = (): boolean => typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;

export class TauriBestanden implements Bestanden {
  async mappen(map: string) {
    if (!(await exists(map))) return [];
    return (await readDir(map)).filter((e) => e.isDirectory).map((e) => e.name);
  }
  async bestandenIn(map: string) {
    if (!(await exists(map))) return [];
    return (await readDir(map)).filter((e) => e.isFile).map((e) => e.name);
  }
  bestaat = (p: string) => exists(p);
  lees = (p: string) => readTextFile(p);
  leesBinair = (p: string) => readFile(p);
  async schrijf(p: string, tekst: string) {
    await mkdir(p.slice(0, p.lastIndexOf("/")), { recursive: true });
    await writeTextFile(p, tekst);
  }
  async schrijfBinair(p: string, data: Uint8Array) {
    await mkdir(p.slice(0, p.lastIndexOf("/")), { recursive: true });
    await writeFile(p, data);
  }
  maakMap = (m: string) => mkdir(m, { recursive: true });
  hernoem = (van: string, naar: string) => rename(van, naar);
  weg = (p: string) => invoke<void>("naar_prullenbak", { pad: p });
  async gewijzigd(p: string) {
    return (await stat(p)).mtime?.getTime() ?? 0;
  }
  toon = (p: string) => invoke<void>("toon_in_verkenner", { pad: p });
}

/** De mappen van de steekbinding (K9). In de browser (ontwikkelen, Playwright): in localStorage. */
export async function stabMappen(): Promise<{ fs: Bestanden; patronen: string; motieven: string; stabapp: string | null }> {
  if (inTauri()) {
    const doc = (await documentDir()).replaceAll("\\", "/");
    return {
      fs: new TauriBestanden(),
      patronen: (await join(doc, "Bound", "Steekbinding", "Patronen")).replaceAll("\\", "/"),
      motieven: (await join(doc, "Bound", "Steekbinding", "Motieven")).replaceAll("\\", "/"),
      stabapp: (await join(doc, "StabApp")).replaceAll("\\", "/"),
    };
  }
  const SLEUTEL = "bound.stab.bestanden";
  const bewaar = (g: GeheugenBestanden) => {
    try {
      localStorage.setItem(SLEUTEL, g.naarJson());
    } catch {
      /* vol: alleen in het geheugen */
    }
  };
  const opgeslagen = globalThis.localStorage?.getItem(SLEUTEL);
  const fs = opgeslagen ? GeheugenBestanden.vanJson(opgeslagen, bewaar) : new GeheugenBestanden(bewaar);
  return { fs, patronen: "Bound/Steekbinding/Patronen", motieven: "Bound/Steekbinding/Motieven", stabapp: null };
}
