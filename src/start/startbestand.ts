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
