// Plan 0.7, 3.1: een dubbelgeklikt bestand opent direct de juiste module.
// Tauri geeft het pad uit de opdrachtregel en de inhoud (src-tauri/src/lib.rs, opdracht `startbestand`).
import { invoke } from "@tauri-apps/api/core";
import { moduleVoorBestand, type Module } from "./keuze";

export type Startbestand = { module: Module; pad: string; tekst: string };

export async function leesStartbestand(): Promise<Startbestand | null> {
  if (!("__TAURI_INTERNALS__" in window)) return null;
  const gelezen = await invoke<[string, string] | null>("startbestand").catch(() => null);
  if (!gelezen) return null;
  const [pad, tekst] = gelezen;
  const module = moduleVoorBestand(pad, tekst);
  return module ? { module, pad, tekst } : null;
}

/**
 * Plan 0.9.8, HM2: Bestand › Openen… in het hoofdmenu. Een bestand kiezen (in de app het systeemvenster, in de
 * browser een invoerveld) en de module kiezen zoals bij een dubbelgeklikt bestand (moduleVoorBestand).
 * Geeft null bij annuleren, en `{ onbekend: naam }` voor een bestand dat bij geen module hoort.
 */
export async function kiesStartbestand(): Promise<Startbestand | { onbekend: string } | null> {
  const gekozen = await kiesBestand();
  if (!gekozen) return null;
  const module = moduleVoorBestand(gekozen.pad, gekozen.tekst);
  return module ? { module, ...gekozen } : { onbekend: gekozen.pad.split(/[\\/]/).pop() ?? gekozen.pad };
}

async function kiesBestand(): Promise<{ pad: string; tekst: string } | null> {
  if ("__TAURI_INTERNALS__" in window) {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const { readTextFile } = await import("@tauri-apps/plugin-fs");
    const pad = await open({ multiple: false, filters: [{ name: "Bound", extensions: ["boxbuilder", "json"] }] });
    return typeof pad === "string" ? { pad, tekst: await readTextFile(pad) } : null;
  }
  return new Promise((klaar) => {
    const invoer = document.createElement("input");
    invoer.type = "file";
    invoer.accept = ".boxbuilder,.json,application/json";
    invoer.onchange = () => {
      const bestand = invoer.files?.[0];
      if (bestand) void bestand.text().then((tekst) => klaar({ pad: bestand.name, tekst }));
      else klaar(null);
    };
    invoer.oncancel = () => klaar(null);
    invoer.click();
  });
}
