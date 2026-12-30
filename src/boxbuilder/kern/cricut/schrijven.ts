// H25.15, stap 6: het snijbestand als tekst (CR6, CR7), en dezelfde tekst teruglezen voor de controle van stap 8.
// Geen DOM, geen bijwerkingen.
import { KLEUR, PUNT, type Groepnaam, type Pad, type Punt } from "./soorten";

const GROEPEN: readonly Groepnaam[] = ["snijden", "rillen", "schrijven"];
/** CR7: de enige elementen en padopdrachten van het snijbestand. */
const ELEMENTEN = ["svg", "title", "g", "path"];
const OPDRACHTEN = ["M", "L", "Z"];
/** CR7: geen transform, stijl of streeppatroon. */
const VERBODEN = ["transform", "style", "stroke-dasharray"];

/** CR6: mm → punten, precies drie decimalen. */
function punten(mm: number): string {
  const t = (mm * PUNT).toFixed(3);
  return t === "-0.000" ? "0.000" : t;
}
/** CR6: een maat in mm met ten hoogste drie decimalen. */
const mm = (n: number): string => String(Number(n.toFixed(3)));
const ontsnap = (t: string): string => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const ontsnapTerug = (t: string): string => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

/** Stap 6: het snijbestand. De paden staan in mm in de assen van het blok; het blok begint op (0, 0) (CR5). */
export function schrijf(paden: readonly Pad[], blok: { b: number; h: number }, titel: string): string {
  // CR6: width en height in mm, viewBox en coördinaten in punten
  const regels = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${mm(blok.b)}mm" height="${mm(blok.h)}mm" viewBox="0 0 ${punten(blok.b)} ${punten(blok.h)}">`,
    `<title>${ontsnap(titel)}</title>`,
  ];
  // CR7: de groepen in een vaste volgorde, elk met een eigen titel; alleen path met M, L en Z
  for (const groep of GROEPEN) {
    const eigen = paden.filter((p) => p.groep === groep && p.punten.length >= 2);
    if (!eigen.length) continue;
    regels.push(`<g id="${groep}">`, `<title>${groep}</title>`);
    for (const p of eigen) {
      const d = p.punten.map((q, i) => `${i ? "L" : "M"} ${punten(q.x)} ${punten(q.y)}`).join(" ") + (p.gesloten ? " Z" : "");
      regels.push(`<path d="${d}" fill="none" stroke="${KLEUR[groep]}" stroke-width="0.25"/>`);
    }
    regels.push("</g>");
  }
  regels.push("</svg>");
  return regels.join("\n") + "\n";
}

export interface Gelezen {
  titel: string;
  /** De maat van de viewBox, in mm. */
  breedte: number;
  hoogte: number;
  groepen: Record<Groepnaam, { punten: Punt[]; gesloten: boolean }[]>;
  /** CR7: elk element dat niet svg, title, g of path is, en elke padopdracht die niet M, L of Z is. */
  vreemd: string[];
}

/** Eén `d` terug naar paden in mm. Een tweede M begint een nieuw pad. */
function leesPad(d: string, vreemd: string[]): { punten: Punt[]; gesloten: boolean }[] {
  const uit: { punten: Punt[]; gesloten: boolean }[] = [];
  let pad: { punten: Punt[]; gesloten: boolean } | null = null;
  for (const deel of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const opdracht = deel[1]!;
    const getallen = (deel[2]!.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);
    if (!OPDRACHTEN.includes(opdracht)) {
      vreemd.push(opdracht);
      continue;
    }
    if (opdracht === "Z") {
      if (pad) pad.gesloten = true;
      pad = null;
      continue;
    }
    if (opdracht === "M" || !pad) uit.push((pad = { punten: [], gesloten: false }));
    for (let i = 0; i + 1 < getallen.length; i += 2) pad.punten.push({ x: getallen[i]! / PUNT, y: getallen[i + 1]! / PUNT });
  }
  return uit.filter((p) => p.punten.length > 0);
}

/** Stap 8: leest de geschreven tekst terug, zonder DOM. Maten uit de viewBox, paden terug in mm. */
export function lees(svg: string): Gelezen {
  const vreemd: string[] = [];
  const groepen: Gelezen["groepen"] = { snijden: [], rillen: [], schrijven: [] };
  for (const e of svg.matchAll(/<\s*([A-Za-z_][\w:.-]*)/g)) if (!ELEMENTEN.includes(e[1]!)) vreemd.push(e[1]!);
  for (const a of svg.matchAll(/\s([A-Za-z-]+)\s*=\s*["']/g)) if (VERBODEN.includes(a[1]!)) vreemd.push(a[1]!);
  // CR7: ook geen commentaar, declaratie of verwerkingsopdracht
  for (const e of svg.matchAll(/<([!?])/g)) vreemd.push(`<${e[1]!}`);

  const vak = /viewBox\s*=\s*"([^"]*)"/.exec(svg)?.[1]?.trim().split(/[\s,]+/).map(Number) ?? [];
  const titel = /<title>([^<]*)<\/title>/.exec(svg)?.[1] ?? "";

  // de tekst in stukken per groep; een pad buiten een bekende groep is vreemd
  let groep: Groepnaam | null = null;
  for (const e of svg.matchAll(/<g\b([^>]*)>|<\/g\s*>|<path\b([^>]*)>/g)) {
    if (e[0].startsWith("</")) groep = null;
    else if (e[0].startsWith("<g")) {
      const id = /\bid\s*=\s*"([^"]*)"/.exec(e[1] ?? "")?.[1] ?? "";
      groep = (GROEPEN as readonly string[]).includes(id) ? (id as Groepnaam) : null;
      if (!groep) vreemd.push(`g#${id}`);
    } else {
      const d = /\bd\s*=\s*"([^"]*)"/.exec(e[2] ?? "")?.[1] ?? "";
      // CR7: elk pad is een lijn, geen vlak
      if (!/\sfill\s*=\s*"none"/.test(e[2] ?? "")) vreemd.push("fill");
      const paden = leesPad(d, vreemd);
      if (groep) groepen[groep].push(...paden);
      else vreemd.push("path buiten groep");
    }
  }
  return { titel: ontsnapTerug(titel), breedte: (vak[2] ?? NaN) / PUNT, hoogte: (vak[3] ?? NaN) / PUNT, groepen, vreemd };
}
