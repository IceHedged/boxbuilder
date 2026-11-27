// H19: deellijn. Een rechte lijn deelt een vlak schuin; elke plaat ligt j/2 terug (naad j). Zuiver, geen DOM.
import { knip, type P2 } from "./polygoon";
import type { TemplateMelding } from "./templates/type";

/** H19.1: naad langs een deellijn (standaard 1). */
export const NAAD = 1;
/** H19.2, DL1: kleinste hoek van een schuine naad. */
export const MIN_HOEK = 15;
/** H19.2, DL2: kleinste afstand van een eindpunt tot een hoekpunt. */
export const MIN_RAND = 10;
/** H19.2: vastklikken binnen 3 mm op midden, rand 10 en hoekpunt. */
export const KLIK = 3;

/**
 * H19.3: deel een (convexe) plaat langs de deellijn a → b. "links" ligt links van a → b, "rechts" rechts;
 * elk deel ligt j/2 terug (loodrecht op de lijn). Een deel dat wegvalt, is een lege lijst.
 */
export function deelPlaat(plaat: P2[], a: P2, b: P2, j = NAAD): { links: P2[]; rechts: P2[] } {
  const links = knip(plaat, a, b, 1, j / 2);
  const rechts = knip(plaat, a, b, -1, j / 2);
  return { links: links.length >= 3 ? links : [], rechts: rechts.length >= 3 ? rechts : [] };
}

/** H19.3: hoek van de deellijn met de horizontale rand (vooraanzicht) of de voorrand (bovenaanzicht), 0–90°. */
export function hoekVan(a: P2, b: P2): number {
  const dx = Math.abs(b[0] - a[0]);
  const dy = Math.abs(b[1] - a[1]);
  return (Math.atan2(dy, dx) * 180) / Math.PI;
}

/** H19.3: lengte van de naad (de deellijn binnen het vlak). */
export function naadVan(a: P2, b: P2): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

/**
 * H19.2: controle van een deellijn met eindpunten op twee tegenoverliggende randen van een vlak.
 * `randen` geeft per eindpunt de plaats langs zijn rand en de lengte van die rand.
 */
export function controleerDeellijn(a: P2, b: P2, randen: { plaats: number; lengte: number }[]): TemplateMelding[] {
  const uit: TemplateMelding[] = [];
  const hoek = hoekVan(a, b);
  // DL1: hoek < 15° → "Schuine naad te vlak." (hoek 0 = horizontaal: geen schuine naad, ook te vlak)
  if (hoek < MIN_HOEK - 1e-9) uit.push({ code: "naad-te-vlak", waarden: { hoek: Math.round(hoek * 10) / 10, min: MIN_HOEK } });
  // DL2: een eindpunt dichter dan 10 bij een hoekpunt, maar niet op het hoekpunt
  for (const r of randen) {
    const afstand = Math.min(r.plaats, r.lengte - r.plaats);
    if (afstand > 1e-9 && afstand < MIN_RAND - 1e-9) {
      uit.push({ code: "eindpunt-bij-hoek", waarden: { afstand: Math.round(afstand * 10) / 10, min: MIN_RAND } });
      break;
    }
  }
  return uit;
}

/** H19.2: vastklikken op midden, rand 10 en hoekpunt (binnen 3 mm); anders de waarde zelf. */
export function vastklikken(waarde: number, lengte: number): number {
  const punten = [0, MIN_RAND, lengte / 2, lengte - MIN_RAND, lengte];
  let beste = waarde;
  let afstand = KLIK + 1e-9;
  for (const p of punten) {
    const d = Math.abs(waarde - p);
    if (d <= afstand) {
      beste = p;
      afstand = d;
    }
  }
  return beste;
}

/** H19.2: voorbeelden in het vooraanzicht (D3): standaard, horizontaal, hoek tot hoek. */
export function voorbeelden(H: number): Record<"standaard" | "horizontaal" | "hoekTotHoek", { a: number; b: number }> {
  return {
    standaard: { a: 14, b: H - 14 },
    horizontaal: { a: H / 2, b: H / 2 },
    hoekTotHoek: { a: 0, b: H },
  };
}
