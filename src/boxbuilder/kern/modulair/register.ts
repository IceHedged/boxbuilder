// Bouwplan 0.8.5, stap D (D1; plan AR4): het register van de modules. Elke module heeft de status `proef` of `vrij`.
// De app toont alleen `vrij` (`vrijeModules`). Een module wordt `vrij` als zij haar contract nakomt (AR3,
// `contractFouten`) en de matrix nul fouten geeft (AR6, tests/helpers/composities.ts). Geen DOM.
import type { ModuleSoort } from "./contract";
import { LOSSE_BAK, STEUN } from "./soorten";

export type ModuleStatus = "proef" | "vrij";

export interface RegisterRegel {
  soort: ModuleSoort<unknown>;
  status: ModuleStatus;
}

/**
 * AR4: de modules van Bound. Elke module is eerst `proef` en wordt `vrij` als zij haar contract nakomt en de matrix nul
 * fouten geeft. Bouwplan 0.8.6, B1 (O1): de steun en de losse bak van 0.8.5 zijn vrij.
 */
export const MODULES: readonly RegisterRegel[] = [
  { soort: STEUN as ModuleSoort<unknown>, status: "vrij" },
  { soort: LOSSE_BAK as ModuleSoort<unknown>, status: "vrij" },
];

/** Bouwplan 0.8.6, MU14: elk modulair gereedschap en de module die het plaatst, in de volgorde van het venster. */
export const GEREEDSCHAP_MODULE = { niveau: "steun", bak: "losseBak" } as const;
export type ModulairGereedschap = keyof typeof GEREEDSCHAP_MODULE;

/**
 * MU14 (AR4): de modulaire gereedschappen die het venster toont: van een `vrij` module altijd, van een `proef` module
 * alleen met `proef` (`?proef=1`). Zo kan een halve module op `main` staan zonder dat de gebruiker haar ziet.
 */
export function zichtbareGereedschappen(proef: boolean, register: readonly RegisterRegel[] = MODULES): ModulairGereedschap[] {
  return (Object.keys(GEREEDSCHAP_MODULE) as ModulairGereedschap[]).filter((g) => {
    const s = moduleStatus(GEREEDSCHAP_MODULE[g], register);
    return s === "vrij" || (proef && s === "proef");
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
