// KC:KS8 (0.9.17): "kaft" is KaftCraft, de derde module.
// Plan 0.7, 3.1: startvenster "Wat ga je maken?", keuze onthouden, bestand opent de juiste module.
export const modules = ["stab", "boxbuilder", "kaft"] as const;
export type Module = (typeof modules)[number];

export const KEUZESLEUTEL = "bound.module";

export type Opslag = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const isModule = (w: unknown): w is Module => typeof w === "string" && (modules as readonly string[]).includes(w);

/** 3.1: de onthouden keuze, of null (dan toont Bound het startvenster). */
export function leesKeuze(opslag: Opslag | undefined): Module | null {
  const w = opslag?.getItem(KEUZESLEUTEL);
  return isModule(w) ? w : null;
}

/** 3.1: "Onthoud mijn keuze": met vinkje bewaren, zonder vinkje vergeten. */
export function bewaarKeuze(opslag: Opslag | undefined, module: Module, onthoud: boolean): void {
  if (!opslag) return;
  if (onthoud) opslag.setItem(KEUZESLEUTEL, module);
  else opslag.removeItem(KEUZESLEUTEL);
}

/** 3.1: `.boxbuilder` → Boxbuilder; `.kaftcraft` → KaftCraft (KC:BS6); `.json` met `motifs` of `holes` → StabApp Studio; anders null. */
export function moduleVoorBestand(naam: string, tekst: string): Module | null {
  const n = naam.toLowerCase();
  if (n.endsWith(".boxbuilder")) return "boxbuilder";
  if (n.endsWith(".kaftcraft")) return "kaft";
  if (!n.endsWith(".json")) return null;
  try {
    const data: unknown = JSON.parse(tekst);
    if (data && typeof data === "object" && ("motifs" in data || "holes" in data)) return "stab";
  } catch {
    return null;
  }
  return null;
}
