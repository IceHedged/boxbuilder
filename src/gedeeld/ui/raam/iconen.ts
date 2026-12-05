// Plan UI-vernieuwing, 6.3 (IR1–IR8): de iconen van StabApp Studio staan als SVG in img/icons/ui/ (24 × 24, currentColor).
const bestanden = import.meta.glob("/img/icons/ui/*.svg", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

const iconen = new Map<string, string>();
for (const [pad, svg] of Object.entries(bestanden)) {
  const naam = pad.split("/").pop()!.replace(/\.svg$/, "");
  // de vaste maat eruit: de grootte komt uit CSS. Controle 0.8.4: zonder <metadata> (C2PA): die tekst kwam anders in de
  // naam van elke knop met een icoon (schermlezer, getByRole).
  const schoon = svg.replace(/<metadata>[\s\S]*?<\/metadata>/g, "").replace(/ xmlns:c2pa="[^"]*"/, "");
  iconen.set(naam, schoon.replace(/ width="24" height="24"/, "").replace("<svg ", '<svg aria-hidden="true" focusable="false" '));
}

export type IcoonNaam = string;

/** De SVG-tekst van een icoon (leeg als het icoon niet bestaat). */
export function icoonSvg(naam: IcoonNaam): string {
  return iconen.get(naam) ?? "";
}

export function bestaatIcoon(naam: IcoonNaam): boolean {
  return iconen.has(naam);
}
