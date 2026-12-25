// Opslaan en openen van .boxbuilder-bestanden (bouwplan H1: src-tauri doet alleen dit).
// In de Tauri-app via de systeemdialoog; in een gewone browser (ontwikkelen, testen) via upload/download.
import { invoke } from "@tauri-apps/api/core";
import { open, save } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeFile, writeTextFile } from "@tauri-apps/plugin-fs";

const EXTENSIE = "boxbuilder";
const inTauri = (): boolean => "__TAURI_INTERNALS__" in window;

/** Laat de gebruiker een bestand kiezen; geeft de tekst, of null bij annuleren. */
export async function kiesEnLees(filternaam: string, extensie = EXTENSIE): Promise<string | null> {
  return (await kiesEnLeesMetPad(filternaam, extensie))?.tekst ?? null;
}

/** Bouwplan 0.8.4, HM3: zoals kiesEnLees, met het pad (in de browser ""). */
export async function kiesEnLeesMetPad(filternaam: string, extensie = EXTENSIE): Promise<{ tekst: string; pad: string } | null> {
  if (inTauri()) {
    const pad = await open({ multiple: false, filters: [{ name: filternaam, extensions: [extensie] }] });
    return typeof pad === "string" ? { tekst: await readTextFile(pad), pad } : null;
  }
  return new Promise((klaar) => {
    const invoer = document.createElement("input");
    invoer.type = "file";
    invoer.accept = `.${extensie},application/json`;
    invoer.onchange = () => {
      const bestand = invoer.files?.[0];
      if (bestand) void bestand.text().then((tekst) => klaar({ tekst, pad: "" }));
      else klaar(null);
    };
    invoer.oncancel = () => klaar(null);
    invoer.click();
  });
}

/**
 * Laat de gebruiker een plaats kiezen en schrijft de tekst. Plan 0.8.2, EM2: geeft het pad terug, null bij annuleren
 * en "" in de browser (ontwikkelen, testen): daar is geen pad.
 */
export async function kiesEnSchrijf(
  tekst: string,
  naam: string,
  filternaam: string,
  extensie = EXTENSIE,
  mime = "application/json",
): Promise<string | null> {
  const bestandsnaam = `${naam.replace(/[\\/:*?"<>|]/g, "_") || "ontwerp"}.${extensie}`;
  if (inTauri()) {
    const pad = await save({ defaultPath: bestandsnaam, filters: [{ name: filternaam, extensions: [extensie] }] });
    if (!pad) return null;
    await writeTextFile(pad, tekst);
    return pad;
  }
  const url = URL.createObjectURL(new Blob([tekst], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = bestandsnaam;
  link.click();
  URL.revokeObjectURL(url);
  return "";
}

/** Zoals kiesEnSchrijf, maar voor een binair bestand (PDF). EM2: pad, null bij annuleren, "" in de browser. */
export async function kiesEnSchrijfBinair(
  data: Uint8Array,
  naam: string,
  filternaam: string,
  extensie: string,
  mime: string,
): Promise<string | null> {
  const bestandsnaam = `${naam.replace(/[\\/:*?"<>|]/g, "_") || "ontwerp"}.${extensie}`;
  if (inTauri()) {
    const pad = await save({ defaultPath: bestandsnaam, filters: [{ name: filternaam, extensions: [extensie] }] });
    if (!pad) return null;
    await writeFile(pad, data);
    return pad;
  }
  const url = URL.createObjectURL(new Blob([data as BlobPart], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = bestandsnaam;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "";
}

/** Plan 0.8.2, EM4: de map in Verkenner openen met het bestand gekozen (Rust-opdracht toon_in_verkenner). */
export async function toonInVerkenner(pad: string): Promise<void> {
  if (!pad || !inTauri()) return;
  await invoke<void>("toon_in_verkenner", { pad });
}
