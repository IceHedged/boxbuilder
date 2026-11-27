// Opslaan en openen van .boxbuilder-bestanden (bouwplan H1: src-tauri doet alleen dit).
// In de Tauri-app via de systeemdialoog; in een gewone browser (ontwikkelen, testen) via upload/download.
import { open, save } from "@tauri-apps/plugin-dialog";
import { readTextFile, writeFile, writeTextFile } from "@tauri-apps/plugin-fs";

const EXTENSIE = "boxbuilder";
const inTauri = (): boolean => "__TAURI_INTERNALS__" in window;

/** Laat de gebruiker een bestand kiezen; geeft de tekst, of null bij annuleren. */
export async function kiesEnLees(filternaam: string): Promise<string | null> {
  if (inTauri()) {
    const pad = await open({ multiple: false, filters: [{ name: filternaam, extensions: [EXTENSIE] }] });
    return typeof pad === "string" ? readTextFile(pad) : null;
  }
  return new Promise((klaar) => {
    const invoer = document.createElement("input");
    invoer.type = "file";
    invoer.accept = `.${EXTENSIE},application/json`;
    invoer.onchange = () => {
      const bestand = invoer.files?.[0];
      if (bestand) void bestand.text().then(klaar);
      else klaar(null);
    };
    invoer.oncancel = () => klaar(null);
    invoer.click();
  });
}

/** Laat de gebruiker een plaats kiezen en schrijft de tekst; false bij annuleren. */
export async function kiesEnSchrijf(
  tekst: string,
  naam: string,
  filternaam: string,
  extensie = EXTENSIE,
  mime = "application/json",
): Promise<boolean> {
  const bestandsnaam = `${naam.replace(/[\\/:*?"<>|]/g, "_") || "ontwerp"}.${extensie}`;
  if (inTauri()) {
    const pad = await save({ defaultPath: bestandsnaam, filters: [{ name: filternaam, extensions: [extensie] }] });
    if (!pad) return false;
    await writeTextFile(pad, tekst);
    return true;
  }
  const url = URL.createObjectURL(new Blob([tekst], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = bestandsnaam;
  link.click();
  URL.revokeObjectURL(url);
  return true;
}

/** Zoals kiesEnSchrijf, maar voor een binair bestand (PDF). */
export async function kiesEnSchrijfBinair(
  data: Uint8Array,
  naam: string,
  filternaam: string,
  extensie: string,
  mime: string,
): Promise<boolean> {
  const bestandsnaam = `${naam.replace(/[\\/:*?"<>|]/g, "_") || "ontwerp"}.${extensie}`;
  if (inTauri()) {
    const pad = await save({ defaultPath: bestandsnaam, filters: [{ name: filternaam, extensions: [extensie] }] });
    if (!pad) return false;
    await writeFile(pad, data);
    return true;
  }
  const url = URL.createObjectURL(new Blob([data as BlobPart], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = bestandsnaam;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
