// Bouwplan 0.8.8, SD1 en SD4: de vorm van een meting van `npm run meet` en de tabel ervan. Geen bestanden, geen klok:
// tests/h27-meet.test.ts leest dit bestand. De tabel is op Linux en op Windows gelijk van vorm (MT42).
import type { VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import type { VoorbeeldVormNaam } from "../src/boxbuilder/kern/modulair/voorbeeld-vormen";
import type { OordeelDeel } from "../src/boxbuilder/ui/studio/handleidingoordeel";

/** SD1: de 14 voorbeelden van de tabel in "Stap K" van docs/status/0.8.7-inzet.md, in die volgorde. Bouwplan 0.9, MT55
 * (ronde 0.9.0): daarna de twee nieuwe kaarten (zonder nulmeting; voor hen geldt alleen de grens van 1500 ms, RS2). */
export const MEET_VOORBEELDEN: readonly VoorbeeldNaam[] = ["leeg", "naaidoos", "schrijfdoos", "theedoos", "theedoosMagneet", "magneetLade", "ladedoos", "bakInBak", "luikjes", "luikjesMagneet", "magneetInzet", "sieradendoosVanger", "sieradendoos", "venster", "magneetPen", "magneetFolie", "inzetEigen", "materiaal", "dekDeurWand", "vrijeVorm", "ladekastje"];

/** RS2, MT55 (ronde 0.9.5, versie 0.9.6): de vier kaarten van deze ronde, na de voorbeelden (een eigen lijst, V611). */
export const MEET_VORMEN: readonly VoorbeeldVormNaam[] = ["toren", "ladetoren", "zwenkdoos", "sierdoos"];

/** SD1: de delen van de rekentijd. "rest" is het totaal min de gemeten delen (het werk van `oordeel` na de proef). */
export const MEET_DELEN: readonly (OordeelDeel | "rest")[] = ["template", "beeldmodel", "beeldcontrole", "BC8", "extra", "rest"];

/** SD1: één keer opwarmen, dan vijf keer; de uitkomst is de mediaan. */
export const MEET_KEREN = 5;

export interface MeetRij {
  /** De sleutel van het voorbeeld. */
  id: VoorbeeldNaam | VoorbeeldVormNaam;
  /** De naam van de kaart. */
  naam: string;
  /** De mediaan van de hele rekentijd (template en oordeel), in ms. */
  totaal: number;
  /** De mediaan per deel, in ms. */
  delen: Record<(typeof MEET_DELEN)[number], number>;
  /** De hele rekentijd van elke keer, in ms. */
  keren: number[];
  /** De uitkomst van het oordeel: het aantal fouten dat telt en het aantal bekende fouten (gelijk bij elke meting, G15). */
  fouten: number;
  bekend: number;
}

export interface Meting {
  /** MEET_NAAM, bijvoorbeeld "cloud-nul", "cloud-stap-c", "pc". */
  naam: string;
  datum: string;
  commit: string;
  machine: { platform: string; cpu: string; kernen: number; geheugenGb: number; node: string };
  keren: number;
  voorbeelden: MeetRij[];
}

export function mediaan(waarden: readonly number[]): number {
  const s = [...waarden].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

const ms = (x: number): string => String(Math.round(x));

/** SD4: de tabel van een meting; met `nul` staat elke rij naast de nulmeting, met het percentage. */
export function meetTabel(m: Meting, nul?: Meting): string {
  const kop = ["Voorbeeld", "totaal (ms)", ...(nul ? [`${nul.naam} (ms)`, "% van nul"] : []), ...MEET_DELEN, "fouten", "bekend"];
  const regels = m.voorbeelden.map((v) => {
    const n = nul?.voorbeelden.find((x) => x.id === v.id);
    return [v.naam, ms(v.totaal), ...(nul ? [n ? ms(n.totaal) : "–", n ? `${ms((100 * v.totaal) / n.totaal)} %` : "–"] : []), ...MEET_DELEN.map((d) => ms(v.delen[d])), String(v.fouten), String(v.bekend)];
  });
  const rij = (cellen: string[]): string => `| ${cellen.join(" | ")} |`;
  return [rij(kop), rij(kop.map(() => "---")), ...regels.map(rij)].join("\n");
}
