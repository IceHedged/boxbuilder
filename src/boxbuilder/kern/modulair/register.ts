// Bouwplan 0.8.5, stap D (D1; plan AR4): het register van de modules. Elke module heeft de status `proef` of `vrij`.
// De app toont alleen `vrij` (`vrijeModules`). Een module wordt `vrij` als zij haar contract nakomt (AR3,
// `contractFouten`) en de matrix nul fouten geeft (AR6, tests/helpers/composities.ts). Geen DOM.
import type { ModuleSoort } from "./contract";
import { DEK, DEURTJE, INZET, KLEP, LADE, LOSSE_BAK, LOSSE_WAND, PLATEAU, STEUN } from "./soorten";

export type ModuleStatus = "proef" | "vrij";

export interface RegisterRegel {
  soort: ModuleSoort<unknown>;
  status: ModuleStatus;
}

/**
 * AR4: de modules van Bound. Elke module is eerst `proef` en wordt `vrij` als zij haar contract nakomt en de matrix nul
 * fouten geeft. Bouwplan 0.8.6, B1 (O1): de steun en de losse bak van 0.8.5 zijn vrij; stap G (W4): het dek, de lade
 * en de klep (stap D, E en F) ook. Stap J: het deurtje, `vrij` sinds de stap klaar is (W4).
 */
export const MODULES: readonly RegisterRegel[] = [
  { soort: STEUN as ModuleSoort<unknown>, status: "vrij" },
  { soort: LOSSE_BAK as ModuleSoort<unknown>, status: "vrij" },
  { soort: DEK as ModuleSoort<unknown>, status: "vrij" },
  { soort: LADE as ModuleSoort<unknown>, status: "vrij" },
  { soort: KLEP as ModuleSoort<unknown>, status: "vrij" },
  { soort: DEURTJE as ModuleSoort<unknown>, status: "vrij" },
  // H29 (bouwplan 0.8.7): de inzet was `proef` tot zijn bediening klaar was; stap F (MU34–MU45): `vrij`
  { soort: INZET as ModuleSoort<unknown>, status: "vrij" },
  // H27.25, LW1–LW4 (bouwplan 0.9, ronde 0.9.2): `proef` tot de bediening klaar was; stap D (W16): `vrij`
  { soort: LOSSE_WAND as ModuleSoort<unknown>, status: "vrij" },
  // H27.27, BE1–BE5 (bouwplan 0.9, ronde 0.9.3, 0.9.4): `proef` tot de bediening klaar was; stap D (W16): `vrij`
  { soort: PLATEAU as ModuleSoort<unknown>, status: "vrij" },
];

/**
 * Bouwplan 0.8.6, MU14: elk modulair gereedschap en de modules die het plaatst of bedient, in de volgorde van het venster.
 * MU15, MU16, MU18, MU19: Lade, Klep (ook het dekseltje en de dichte bovenkant), Deurtje en Greep (van elke module met
 * een greep). Bouwplan 0.8.7, MU34: Inzet. Bouwplan 0.9 (0.9.2), DI5: Dikte (de modules en dragers met een eigen dikte). 0.9.4, BE1: Plateau (V387: geen
 * eigen dikte).
 */
export const GEREEDSCHAP_MODULE = { niveau: ["steun"], bak: ["losseBak"], lade: ["lade"], klep: ["klep"], deur: ["deurtje"], greep: ["lade", "klep", "deurtje"], inzet: ["inzet"], plateau: ["plateau"], dikte: ["steun", "losseBak", "lade", "dek", "klep", "deurtje"] } as const satisfies Record<string, readonly string[]>;
export type ModulairGereedschap = keyof typeof GEREEDSCHAP_MODULE;

/**
 * MU14 (AR4): de modulaire gereedschappen die het venster toont: van een `vrij` module altijd, van een `proef` module
 * alleen met `proef` (`?proef=1`). Zo kan een halve module op `main` staan zonder dat de gebruiker haar ziet. Een
 * gereedschap van meer modules (Greep) staat er zodra één van hen zichtbaar is.
 */
export function zichtbareGereedschappen(proef: boolean, register: readonly RegisterRegel[] = MODULES): ModulairGereedschap[] {
  return (Object.keys(GEREEDSCHAP_MODULE) as ModulairGereedschap[]).filter((g) => {
    return GEREEDSCHAP_MODULE[g].some((id) => {
      const s = moduleStatus(id, register);
      return s === "vrij" || (proef && s === "proef");
    });
  });
}

/** MU14: `?proef=1` in het adres van de app. */
export function proefAan(zoek: string): boolean {
  return new URLSearchParams(zoek).get("proef") === "1";
}

/** AR4: de modules die de app toont. */
export function vrijeModules(register: readonly RegisterRegel[] = MODULES): ModuleSoort<unknown>[] {
  return register.filter((m) => m.status === "vrij").map((m) => m.soort);
}

/** AR4: de status van een module; onbekend: undefined. */
export function moduleStatus(id: string, register: readonly RegisterRegel[] = MODULES): ModuleStatus | undefined {
  return register.find((m) => m.soort.id === id)?.status;
}
