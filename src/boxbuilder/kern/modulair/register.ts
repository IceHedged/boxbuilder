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
 * AR4: de modules van Bound. Fase 2 van 0.8.5: de steun en de losse bak (H27); de magneet komt in fase 3. Elke module
 * is eerst `proef` en wordt `vrij` als zij haar contract nakomt en de matrix nul fouten geeft (stap K).
 */
export const MODULES: readonly RegisterRegel[] = [
  { soort: STEUN as ModuleSoort<unknown>, status: "proef" },
  { soort: LOSSE_BAK as ModuleSoort<unknown>, status: "proef" },
];

/** AR4: de modules die de app toont. */
export function vrijeModules(register: readonly RegisterRegel[] = MODULES): ModuleSoort<unknown>[] {
  return register.filter((m) => m.status === "vrij").map((m) => m.soort);
}

/** AR4: de status van een module; onbekend: undefined. */
export function moduleStatus(id: string, register: readonly RegisterRegel[] = MODULES): ModuleStatus | undefined {
  return register.find((m) => m.soort.id === id)?.status;
}
