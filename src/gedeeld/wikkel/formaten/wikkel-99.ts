// Plan 0.7.1, hoofdstuk 2: het formaat "wikkel-99" (een boekje met een rug van 99 mm). De maten zijn die van de HTML (WB1).
import type { WikkelFormaat } from "../formaat";

export const wikkel99: WikkelFormaat = {
  id: "wikkel-99",
  naamSleutel: "wikkel.formaat.99",
  bindingen: ["steek"],
  // WT-1: 99,005 past, 98,9 niet
  past: (boek) => Math.abs(boek.rugmaat - 99) <= 0.01,
  wikkel: { breedte: 105, hoogte: 99, rug: 4 }, // M1, M2
  vel: { papier: "A4", staand: true, kolommen: 2, rijen: 3, tussenruimte: 0 }, // M3
  snijlijnen: { kleur: "#808080", dikte: 0.1, alleenTussen: true }, // M4
  stempel: { breedte: 50, hoogte: 50, plaatsen: ["boven", "onder", "geen"] }, // M7, WV5
  teksten: {
    merk: { top: 60, marge: 1, pt: 11, regelhoogte: 1 }, // M8
    streep: { breedte: 8, dikte: 0.2, top: 69.5 }, // M9
    binding: { top: 72.5, marge: 2, pt: 15, regelhoogte: 1.05, hoogte: 13, maxPt: 15, minPt: 9, stapPt: 0.5 }, // M10
    jp: { top: 87.5, marge: 1, pt: 8.5, regelhoogte: 1 }, // M11
  },
  tekening: { schaal: 0.85, rugrandAfstand: 4.2, lijn: 0.55, rugLijn: 0.2, gatStraal: 0.6, gatRand: 0.2, omslag: 0.8 }, // M12
  eigenAfbeelding: { lengte: 85, maxDiepte: 40 }, // M13
  lettertype: { regulier: "Sorts Mill Goudy", cursief: "Sorts Mill Goudy" },
};
