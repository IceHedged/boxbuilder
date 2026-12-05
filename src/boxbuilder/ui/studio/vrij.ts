// H8, plan 0.2 hoofdstuk 8; bouwplan 0.8.4, GR5: handelingen van vrij boetseren die het paneel én het gereedschap
// gebruiken (nieuw deel, deel verwijderen). Ze schrijven alleen in het wijzigingslog.
import type { Ontwerp, Wijziging } from "../../kern/ontwerp";

export function legWijziging(o: Ontwerp, w: Omit<Wijziging, "tijdstip">): void {
  o.wijzigingslog = [...(o.wijzigingslog ?? []), { ...w, tijdstip: new Date().toISOString() }];
}

/** H8.3 regel 5: een nieuw deel is een vrij onderdeel (los karton 50 × 30, dikte t); H14, E7: het heet V1, V2 … */
export function nieuwDeel(o: Ontwerp): void {
  const tt = o.instellingen.t ?? 2;
  const log = o.wijzigingslog ?? [];
  const id = `V${log.filter((w) => w.soort === "toegevoegd").length + Object.values(o.onderdelen ?? {}).filter((x) => x.status === "vrij" && x.code === "vrij").length + 1}`;
  legWijziging(o, {
    onderdeel: id,
    vlak: "",
    as: "x",
    verschuiving: 0,
    soort: "toegevoegd",
    nieuw: { code: "vrij", lengte: 50, breedte: tt, dikte: 30, positie: { x: -25, y: tt, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" },
  });
}

export function verwijderDeel(o: Ontwerp, id: string): void {
  legWijziging(o, { onderdeel: id, vlak: "", as: "x", verschuiving: 0, soort: "verwijderd" });
}
