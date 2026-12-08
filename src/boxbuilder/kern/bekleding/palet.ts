// H16.6 (plan 0.5, N4): vast palet van 5 rollen + gum in elk ontwerp, en één penseel (PS1–PS7). Zuiver, geen DOM.
import type { Ontwerp, Papiersoort, PaletRol } from "../ontwerp";
import { laagVoor, wijsToe } from "./toewijzing";

/** PS1: de vaste rollen, in deze volgorde (sneltoetsen 1–5, PS4). */
export const PALET_ROLLEN: readonly PaletRol[] = ["sier1", "sier2", "sier3", "binnen", "linnen"];

/** PS4: het penseel "gum" (geen bekleding). */
export const GUM = "gum";

/** PS1: standaardkleur per rol. Sierpapier 1, Binnenpapier en Linnen houden de kleuren van 0.4. */
const KLEUR: Record<PaletRol, string> = {
  sier1: "#7fb3d5",
  sier2: "#c98b6b",
  sier3: "#9fbf8f",
  binnen: "#e8dcc8",
  linnen: "#9c8f7a",
};

/** Kleuren voor extra rollen (Sierpapier 4 …) en voor een rol waarvan de kleur al gebruikt wordt. */
const EXTRA_KLEUREN = ["#b39ddb", "#f2c57c", "#8fb8b0", "#d98fa5", "#a3a86b", "#6f8fb3", "#c7a46b", "#8f7fb8", "#b8d98f", "#d9b48f"];

const NAMEN = {
  nl: { sier: "Sierpapier", binnen: "Binnenpapier", linnen: "Linnen" },
  en: { sier: "Decorative paper", binnen: "Lining paper", linnen: "Cloth" },
};

/** PS1: naam van een rol in de taal van het ontwerp. */
export function rolNaam(rol: PaletRol, taal: "nl" | "en"): string {
  const n = NAMEN[taal];
  if (rol === "binnen") return n.binnen;
  if (rol === "linnen") return n.linnen;
  return `${n.sier} ${rol.slice(-1)}`;
}

function vrijeId(soorten: Papiersoort[]): string {
  let i = soorten.length + 1;
  while (soorten.some((p) => p.id === `p${i}`)) i += 1;
  return `p${i}`;
}

function vrijeKleur(soorten: Papiersoort[], voorkeur?: string): string {
  const bezet = new Set(soorten.map((p) => p.kleur.toLowerCase()));
  if (voorkeur && !bezet.has(voorkeur)) return voorkeur;
  return EXTRA_KLEUREN.find((k) => !bezet.has(k)) ?? EXTRA_KLEUREN[soorten.length % EXTRA_KLEUREN.length]!;
}

const OUDE_SIER = ["Sierpapier", "Decorative paper"];
const OUDE_BINNEN = ["Binnenpapier", "Lining paper"];

/**
 * PS1 en PS7: zorgt dat het ontwerp het vaste palet heeft, vooraan in de lijst papiersoorten.
 * Migratie van 0.4: "Sierpapier" → Sierpapier 1, "Binnenpapier" → Binnenpapier, soort linnen → Linnen,
 * andere soorten → extra rollen in de bestaande volgorde. Ids en kleuren blijven, dus 3D toont dezelfde kleuren.
 */
export function zorgVoorPalet(ontwerp: Ontwerp): Ontwerp {
  const oud = (ontwerp.papiersoorten ?? []).map((p) => ({ ...p }));
  const metPalet = oud.some((p) => p.palet !== undefined);
  const rollen = new Map<PaletRol, Papiersoort>();
  if (metPalet) {
    for (const p of oud) if (p.palet && !rollen.has(p.palet)) rollen.set(p.palet, p);
  } else {
    // PS7: de soorten van 0.4 krijgen hun rol
    const sier = oud.find((p) => (p.soort ?? "papier") === "papier" && OUDE_SIER.includes(p.naam));
    const binnen = oud.find((p) => (p.soort ?? "papier") === "papier" && OUDE_BINNEN.includes(p.naam));
    const linnen = oud.find((p) => p.soort === "linnen");
    if (sier) rollen.set("sier1", { ...sier, naam: rolNaam("sier1", ontwerp.taal), palet: "sier1" });
    if (binnen) rollen.set("binnen", { ...binnen, palet: "binnen" });
    if (linnen) rollen.set("linnen", { ...linnen, palet: "linnen" });
  }
  const gebruikt = new Set([...rollen.values()].map((p) => p.id));
  const extra = oud.filter((p) => !gebruikt.has(p.id)).map((p) => {
    const { palet: _, ...rest } = p;
    return rest;
  });
  const alle: Papiersoort[] = [...rollen.values(), ...extra];
  const vast: Papiersoort[] = PALET_ROLLEN.map((rol) => {
    const p = rollen.get(rol);
    if (p) return p;
    // PS1: een ontbrekende rol wordt aangemaakt, met een kleur die nog niet gebruikt wordt
    const nieuw: Papiersoort = {
      id: vrijeId(alle),
      naam: rolNaam(rol, ontwerp.taal),
      kleur: vrijeKleur(alle, KLEUR[rol]),
      vellen: [],
      soort: rol === "linnen" ? "linnen" : "papier",
      palet: rol,
      // K15: linnen staat standaard op een rol van 1000 breed
      ...(rol === "linnen" ? { rol: 1000 } : {}),
    };
    alle.push(nieuw);
    return nieuw;
  });
  return { ...ontwerp, papiersoorten: [...vast, ...extra] };
}

/** PS1: het palet: de 5 vaste rollen en daarna de extra rollen. */
export function palet(ontwerp: Ontwerp): Papiersoort[] {
  // MU39 (bouwplan 0.8.7): vouwkarton is het materiaal van de inzet, geen papier om mee te bekleden
  const soorten = (ontwerp.papiersoorten ?? []).filter((p) => p.soort !== "vouwkarton");
  const vast = PALET_ROLLEN.map((r) => soorten.find((p) => p.palet === r)).filter((p): p is Papiersoort => p !== undefined);
  return [...vast, ...soorten.filter((p) => !vast.includes(p))];
}

/** Id van de papiersoort van een rol (het palet moet er zijn, zie zorgVoorPalet). */
export function rolId(ontwerp: Ontwerp, rol: PaletRol): string {
  const p = (ontwerp.papiersoorten ?? []).find((x) => x.palet === rol);
  if (!p) throw new Error(`rol ${rol} ontbreekt in het palet`);
  return p.id;
}

/** PS1: knop "Papier toevoegen": een extra rol Sierpapier 4, 5 … */
export function voegPapierToe(ontwerp: Ontwerp): { ontwerp: Ontwerp; id: string } {
  const soorten = [...(ontwerp.papiersoorten ?? [])];
  const id = vrijeId(soorten);
  const nr = 4 + soorten.filter((p) => p.palet === undefined && p.soort !== "linnen").length;
  soorten.push({ id, naam: `${NAMEN[ontwerp.taal].sier} ${nr}`, kleur: vrijeKleur(soorten), vellen: [], soort: "papier" });
  return { ontwerp: { ...ontwerp, papiersoorten: soorten }, id };
}

/** PS4: sneltoets → penseel: 1–5 = rollen, 0 = gum; andere toetsen undefined. */
export function penseelVoorToets(ontwerp: Ontwerp, toets: string): string | undefined {
  if (toets === "0") return GUM;
  const i = Number(toets);
  if (!Number.isInteger(i) || i < 1 || i > PALET_ROLLEN.length) return undefined;
  return palet(ontwerp)[i - 1]?.id;
}

/** PS6: scharnieren zijn altijd linnen (F3); het penseel verandert ze niet. */
export function isScharnierVlak(vlakId: string): boolean {
  // N34: ook de linnen stroken van een kast in sierpapier
  return vlakId === "scharnier" || vlakId === "binnenscharnier" || vlakId === "binnenlinnen" || vlakId === "kast.scharnieren" || vlakId.startsWith("scharnier.");
}

/** PS4, PS5: het penseel op één vlak (3D, lijst of uitslag). Gum = niet bekleden; een scharnier blijft linnen. */
export function penseelOpVlak(ontwerp: Ontwerp, vlakId: string, penseel: string): Ontwerp {
  if (isScharnierVlak(vlakId)) return ontwerp;
  const papier = penseel === GUM ? null : penseel;
  if ((laagVoor(ontwerp, vlakId)?.papier ?? null) === papier && laagVoor(ontwerp, vlakId)) return ontwerp;
  return wijsToe(ontwerp, [vlakId], papier);
}
