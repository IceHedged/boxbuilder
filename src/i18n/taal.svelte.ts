// Huidige taal van de app, onthouden tussen sessies.
import { isTaal, starttaal, vertaal, vul, type Sleutel, type Taal } from "./index";

const OPSLAGSLEUTEL = "boxbuilder.taal";

function beginwaarde(): Taal {
  const opgeslagen = globalThis.localStorage?.getItem(OPSLAGSLEUTEL);
  return isTaal(opgeslagen) ? opgeslagen : starttaal(globalThis.navigator?.language);
}

export const taal = $state<{ huidig: Taal }>({ huidig: beginwaarde() });

export function zetTaal(nieuw: Taal): void {
  taal.huidig = nieuw;
  globalThis.localStorage?.setItem(OPSLAGSLEUTEL, nieuw);
  document.documentElement.lang = nieuw;
}

export function t(sleutel: Sleutel, waarden?: Record<string, string>): string {
  const tekst = vertaal(taal.huidig, sleutel);
  return waarden ? vul(tekst, waarden) : tekst;
}
