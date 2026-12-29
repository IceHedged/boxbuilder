// Onderhoud 0.9.9: de basislijn lezen en (alleen met GOUDEN=schrijf) schrijven. Eén regel per ontwerp.
// Omgeving, gezet door scripts/meetlat.ts:
//   GOUDEN       "schrijf" of "vergelijk"
//   GOUDEN_MAP   de map van de basislijn (standaard tests/gouden)
//   GOUDEN_UIT   alleen bij schrijven: het bestand voor de uitkomst van dit deel
//   DEEL         i/n: elk n-de ontwerp vanaf het i-de
//   GOUDEN_KIES  een lijst id's met komma's (meetlat:klein)
import { existsSync, readFileSync, writeFileSync } from "node:fs";

export const SCHRIJF = process.env.GOUDEN === "schrijf";
export const GOUDEN_MAP = process.env.GOUDEN_MAP ?? "tests/gouden";

export function lees<T>(naam: string): Record<string, T> {
  const pad = `${GOUDEN_MAP}/${naam}.json`;
  return existsSync(pad) ? (JSON.parse(readFileSync(pad, "utf8")) as Record<string, T>) : {};
}

export const regels = (x: Record<string, unknown>): string => `{\n${Object.keys(x).map((k) => `${JSON.stringify(k)}: ${JSON.stringify(x[k])}`).join(",\n")}\n}\n`;

export function schrijfDeel(x: Record<string, unknown>): void {
  if (process.env.GOUDEN_UIT) writeFileSync(process.env.GOUDEN_UIT, regels(x));
}

export function kies<T extends { id: string }>(alle: T[]): T[] {
  const lijst = process.env.GOUDEN_KIES?.split(",");
  if (lijst) {
    const weg = lijst.filter((id) => !alle.some((c) => c.id === id));
    if (weg.length) throw new Error(`niet gevonden: ${weg.join(", ")}`);
  }
  const deel = process.env.DEEL?.split("/").map(Number);
  return alle.filter((c) => !lijst || lijst.includes(c.id)).filter((_, i) => !deel || i % deel[1]! === deel[0]! - 1);
}
/** Alles gekozen: dan mag er ook geen ontwerp weg zijn uit de basislijn. */
export const HEEL = !process.env.GOUDEN_KIES;
