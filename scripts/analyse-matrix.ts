// Analyse 0.8.1, stap 1: de testmatrix. Per template: de standaardmaten, elke optie die de CONSTRUCTIE verandert één
// keer aan of uit, en één kleine en één grote maat. Elk geval maakt zijn ontwerp met dezelfde functies als de app
// (nieuwOntwerpVan, vulBekleding, pasSjabloonToe, perBak, perLade, wijsToe). Geen DOM.
import { readFileSync } from "node:fs";
import { leesOntwerp } from "../src/boxbuilder/kern/bestand";
import { perBak, perLade, pasSjabloonToe, vulBekleding, wijsToe, type Sjabloon } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { voorbeelden } from "../src/boxbuilder/kern/deellijn";
import type { Bekledingslaag, Ontwerp, TemplateId, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

export interface Geval {
  id: string;
  template: TemplateId;
  /** De kaart van de templatekeuze (KAARTEN). */
  kaart: string;
  opties: string;
  maten: string;
  reden: string;
  maak: () => Ontwerp;
}

type P = Record<string, number>;

/** Zoals `zetVorm` in Eigenschappen (vroeger Templatepaneel.svelte): de parameter zetten en nieuwe vlakken de standaardtoewijzing geven. */
function zet(o: Ontwerp, p: P): Ontwerp {
  const n: Ontwerp = { ...o, parameters: { ...o.parameters } };
  for (const [k, w] of Object.entries(p)) n.parameters[k] = { waarde: w, bron: "gebruiker", status: "vastgezet" };
  return vulBekleding(n);
}

function vakken(o: Ontwerp, segment: string, v: Vakindeling): Ontwerp {
  return { ...o, segmenten: { ...(o.segmenten ?? {}), [segment]: { ...(o.segmenten?.[segment] ?? {}), vakindeling: v } } };
}

const kruis = (v: Vakindeling): Vakindeling => ({ ...v, methode: "kruis" });

function methode(o: Ontwerp, vlak: string, m: Bekledingslaag["methode"]): Ontwerp {
  return { ...o, bekleding: (o.bekleding ?? []).map((b) => (b.vlakken === vlak ? { ...b, methode: m } : b)) };
}

function fixture(pad: string, naam: string): Ontwerp {
  const x = leesOntwerp(readFileSync(pad, "utf8"));
  if (!x.ok) throw new Error(`fixture ${pad} is niet te lezen`);
  return { ...x.ontwerp, naam };
}

const maat = (p: P) => Object.entries(p).map(([k, w]) => `${k} ${String(w).replace(".", ",")}`).join(", ");

export function matrix(): Geval[] {
  const uit: Geval[] = [];
  const voeg = (id: string, template: TemplateId, kaart: string, opties: string, maten: string, reden: string, maak: (o: Ontwerp) => Ontwerp, preset?: string) =>
    uit.push({ id, template, kaart, opties, maten, reden, maak: () => ({ ...maak(nieuwOntwerpVan(template, "nl", preset, id)), naam: id }) });
  const std = (o: Ontwerp) => o;
  /** Klein en groot: alleen de maten veranderen. */
  const extreem = (prefix: string, template: TemplateId, kaart: string, klein: P, groot: P, preset?: string, extra: (o: Ontwerp) => Ontwerp = std) => {
    voeg(`${prefix}-klein`, template, kaart, "standaard", maat(klein), "extreme maat: klein", (o) => extra(zet(o, klein)), preset);
    voeg(`${prefix}-groot`, template, kaart, "standaard", maat(groot), "extreme maat: groot", (o) => extra(zet(o, groot)), preset);
  };
  const sjabloon = (prefix: string, template: TemplateId, kaart: string, s: Sjabloon, reden: string, preset?: string) =>
    voeg(`${prefix}-sjabloon-${s}`, template, kaart, `papiersjabloon "${s}"`, "standaard", reden, (o) => pasSjabloonToe(o, s), preset);

  // ---- kraagdoos
  voeg("kraagdoos-std", "kraagdoos", "Doosje met kraag", "standaard", "Li 112, Wi 72, Hi 66", "standaardkaart", std);
  voeg("kraagdoos-bodem-papier", "kraagdoos", "Doosje met kraag", "binnenbodem = papier", "standaard", "geen kartonnen binnenbodem: andere delen en andere bekleding", (o) => ({ ...o, instellingen: { ...o.instellingen, binnenbodem: "papier" } }));
  for (const m of ["kruis", "band", "strook", "stuk"] as const)
    voeg(`kraagdoos-methode-${m}`, "kraagdoos", "Doosje met kraag", `bak buiten: methode ${m}`, "standaard", "elke bekleedmethode heeft een eigen uitslag en een eigen recept", (o) => methode(methode(o, "bak.buiten", m), "deksel.buiten", m));
  voeg("kraagdoos-binnen-kaal", "kraagdoos", "Doosje met kraag", "deksel binnen: niet bekleden", "standaard", "een vlak zonder papier: de stap vervalt", (o) => wijsToe(o, ["deksel.binnen"], null));
  extreem("kraagdoos", "kraagdoos", "Doosje met kraag", { Li: 40, Wi: 30, Hi: 20 }, { Li: 320, Wi: 230, Hi: 120 });
  // de exports in boxbuilder.dev\ (map erboven): "Doosje met kraag_100.pdf" en "Doosje met kraag_20.pdf"
  voeg("kraagdoos-export-100", "kraagdoos", "Doosje met kraag", "standaard", "Li 100, Wi 100, Hi 70", "export van de gebruiker (Doosje met kraag_100.pdf): vierkante bak", (o) => zet(o, { Li: 100, Wi: 100, Hi: 70 }));
  voeg("kraagdoos-export-20", "kraagdoos", "Doosje met kraag", "standaard", "Li 112, Wi 72, Hi 20", "export van de gebruiker (Doosje met kraag_20.pdf): lage bak, kraag hoger dan de bak", (o) => zet(o, { Hi: 20 }));

  // ---- o1 vakkenbak
  voeg("o1-std", "o1", "Vakkenbak", "standaard (2 rijen van 3 vakken)", "Li 225, Wi 150, Hi 35", "standaardkaart", std);
  voeg("o1-pennenbak", "o1", "Pennenbak", "preset pennenbak (1 schot op 78)", "Li 120, Wi 46, Hi 72", "standaardkaart", std, "pennenbak");
  voeg("o1-pennenbak-deksel", "o1", "Pennenbak", "preset pennenbak, Heeft deksel = aan", "Li 120, Wi 46, Hi 72", "export van de gebruiker (Vakkenbak – Pennenbak2.pdf)", (o) => zet(o, { deksel: 1 }), "pennenbak");
  voeg("o1-deksel", "o1", "Vakkenbak", "Heeft deksel = aan", "standaard", "een tweede onderdeel (deksel) met eigen stappen", (o) => zet(o, { deksel: 1 }));
  voeg("o1-kruis", "o1", "Vakkenbak", "schotten: methode kruis", "standaard", "schotten met inkepingen: andere bouwvolgorde", (o) => vakken(o, "bak", kruis(gelijkeIndeling("lengte", [3, 3]))));
  voeg("o1-geen-schot", "o1", "Vakkenbak", "1 vak (geen schotten)", "standaard", "de stappen van de schotten vervallen", (o) => vakken(o, "bak", gelijkeIndeling("lengte", [1])));
  voeg("o1-breedte", "o1", "Vakkenbak", "schotten in de richting breedte, 3 rijen van 2", "standaard", "de doorlopende schotten lopen in de andere richting", (o) => vakken(o, "bak", gelijkeIndeling("breedte", [2, 2, 2])));
  for (const m of ["band", "strook", "stuk"] as const)
    voeg(`o1-methode-${m}`, "o1", "Vakkenbak", `bak buiten: methode ${m}`, "standaard", "elke bekleedmethode heeft een eigen recept", (o) => methode(o, "bak.buiten", m));
  extreem("o1", "o1", "Vakkenbak", { Li: 70, Wi: 50, Hi: 15 }, { Li: 400, Wi: 300, Hi: 90 }, undefined, (o) => vakken(o, "bak", gelijkeIndeling("lengte", [2])));

  // ---- o2 scharnierdoos
  voeg("o2-std", "o2", "Scharnierdoos", "standaard (2 vakken, kast in linnen)", "Li 135, Wi 92,5, Hi 24", "standaardkaart", std);
  voeg("o2-li150", "o2", "Scharnierdoos", "fixture 0.8 (app-export analyse 01)", "Li 150", "fixture tests/fixtures/0.8/scharnierdoos-li150.boxbuilder", () => fixture("tests/fixtures/0.8/scharnierdoos-li150.boxbuilder", "o2-li150"));
  sjabloon("o2", "o2", "Scharnierdoos", "een", "kast in sierpapier: losse linnen stroken onder het papier (N22, BV5)");
  sjabloon("o2", "o2", "Scharnierdoos", "buitenBinnen", "kast in sierpapier, binnen in binnenpapier");
  voeg("o2-geen-schot", "o2", "Scharnierdoos", "1 vak (geen schot)", "standaard", "de stappen van het schot vervallen", (o) => vakken(o, "bak", gelijkeIndeling("lengte", [1])));
  voeg("o2-kruis", "o2", "Scharnierdoos", "2 × 2 vakken, methode kruis", "standaard", "kruisschotten in een bak op een kast", (o) => vakken(o, "bak", kruis(gelijkeIndeling("lengte", [2, 2]))));
  voeg("o2-binnen-kaal", "o2", "Scharnierdoos", "bak binnen en kast binnen: niet bekleden", "standaard", "vlakken zonder papier: binnenscharnieren zonder binnenvel", (o) => wijsToe(o, ["bak.binnen", "kast.binnen"], null));
  extreem("o2", "o2", "Scharnierdoos", { Li: 60, Wi: 40, Hi: 12 }, { Li: 320, Wi: 230, Hi: 80 });

  // ---- o3a clamshell (bak in bak)
  voeg("o3a-std", "o3a", "Clamshell", "standaard", "L 210, W 148, T 20", "standaardkaart", std);
  sjabloon("o3a", "o3a", "Clamshell", "een", "kast in sierpapier: losse linnen stroken");
  sjabloon("o3a", "o3a", "Clamshell", "dekselBakBinnen", "deksel, bak en binnen elk een eigen papier");
  extreem("o3a", "o3a", "Clamshell", { L: 100, W: 70, T: 8 }, { L: 320, W: 230, T: 60 });

  // ---- o3 clamshell met lade
  voeg("o3-std", "o3", "Clamshell met lade", "standaard", "Li 210, Wi 144,5, Hk 45, Hb 45,5", "standaardkaart", std);
  sjabloon("o3", "o3", "Clamshell met lade", "een", "kast in sierpapier: losse linnen stroken");
  voeg("o3-vakken", "o3", "Clamshell met lade", "bak boven: 2 vakken; lade: 2 vakken", "standaard", "schotten in de bovenbak en in de lade (LD1–LD4)", (o) => vakken(vakken(o, "bakBoven", gelijkeIndeling("lengte", [2])), "lade1", gelijkeIndeling("lengte", [2])));
  voeg("o3-vrij", "o3", "Clamshell met lade", "vrije modus (fixture 0.6: uitzondering en vrij deel)", "Li 65, Wi 32, Hk 15, Hb 27", "fixture tests/fixtures/0.6: blokken uit de vrije modus (VB1)", () => fixture("tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder", "o3-vrij"));
  voeg("o3-kruis", "o3", "Clamshell met lade", "bak boven: kruis 2 × 2; lade: kruis 2 × 2", "standaard", "plan 0.8.1, P0: kruisschotten in de bovenbak en in de lade samen", (o) => vakken(vakken(o, "bakBoven", kruis(gelijkeIndeling("lengte", [2, 2]))), "lade1", kruis(gelijkeIndeling("lengte", [2, 2]))));
  extreem("o3", "o3", "Clamshell met lade", { Li: 80, Wi: 55, Hk: 18, Hb: 25 }, { Li: 320, Wi: 230, Hk: 80, Hb: 80 });

  // ---- o4 kabinet
  voeg("o4-std", "o4", "Kabinet", "standaard (2 kolommen, sluiting automatisch)", "Li 170, Wi 130, Hk 45, Hb 80", "standaardkaart", std);
  sjabloon("o4", "o4", "Kabinet", "een", "kast in sierpapier: losse linnen stroken");
  voeg("o4-sluiting-1", "o4", "Kabinet", "sluiting: 1 pen", "standaard", "aantal sluitingen verandert de sneden en de beelden", (o) => ({ ...o, sluiting: { aantal: 1, penLengte: 30 } }));
  voeg("o4-sluiting-3", "o4", "Kabinet", "sluiting: 3 pennen", "standaard", "aantal sluitingen", (o) => ({ ...o, sluiting: { aantal: 3, penLengte: 30 } }));
  voeg("o4-geen-schot", "o4", "Kabinet", "bak boven: 1 vak", "standaard", "de stappen van de schotten vervallen", (o) => vakken(o, "bakBoven", gelijkeIndeling("lengte", [1])));
  voeg("o4-lade-vakken", "o4", "Kabinet", "lade: 3 vakken", "standaard", "schotten in de lade", (o) => vakken(o, "lade1", gelijkeIndeling("lengte", [3])));
  // plan 0.8.1, P0 (rapport 9.4): meer dan één onderdeel in één beeld
  voeg("o4-vakken-2x2", "o4", "Kabinet", "bak boven: 2 × 2 vakken (doorlopend schot en korte schotten)", "standaard", "export van de gebruiker (Kabinet.pdf): schotten in een romp op een kast, met een lade", (o) => vakken(o, "bakBoven", gelijkeIndeling("lengte", [2, 2])));
  voeg("o4-kruis", "o4", "Kabinet", "bak boven: 2 × 2 vakken, methode kruis", "standaard", "kruisschotten in een romp op een kast", (o) => vakken(o, "bakBoven", kruis(gelijkeIndeling("lengte", [2, 2]))));
  voeg("o4-kruis-lade", "o4", "Kabinet", "bak boven: kruis 2 × 2; lade: 3 vakken", "standaard", "schotten in de romp en in de lade samen", (o) => vakken(vakken(o, "bakBoven", kruis(gelijkeIndeling("lengte", [2, 2]))), "lade1", gelijkeIndeling("lengte", [3])));
  extreem("o4", "o4", "Kabinet", { Li: 90, Wi: 70, Hk: 20, Hb: 30 }, { Li: 320, Wi: 230, Hk: 80, Hb: 120 });

  // ---- o5 ladekast
  voeg("o5-std", "o5", "Ladekast", "standaard (3 lades, frontplaat uit)", "Bi 160, D 125, n 3, Hk 42", "standaardkaart", std);
  voeg("o5-frontplaat", "o5", "Ladekast", "Frontplaat = aan", "standaard", "een extra plaat per lade met een eigen bekleding", (o) => zet(o, { frontplaat: 1 }));
  voeg("o5-n1", "o5", "Ladekast", "1 lade (geen legplank)", "n 1", "de stappen van de legplanken vervallen", (o) => zet(o, { n: 1 }));
  voeg("o5-per-lade", "o5", "Ladekast", "papier per lade", "standaard", "elke lade eigen vlakken en eigen stappen (K14)", (o) => perLade(o));
  voeg("o5-lade-vakken", "o5", "Ladekast", "lade 1: 2 vakken; lade 2: kruis 2 × 2", "standaard", "schotten in lades (LD1–LD4)", (o) => vakken(vakken(o, "lade1", gelijkeIndeling("lengte", [2])), "lade2", kruis(gelijkeIndeling("lengte", [2, 2]))));
  voeg("o5-hk-per-lade", "o5", "Ladekast", "lade 2 met eigen hoogte", "Hk2 60", "ongelijke lades: legplanken op andere hoogten, andere mal", (o) => zet(o, { Hk2: 60 }));
  extreem("o5", "o5", "Ladekast", { Bi: 70, D: 55, n: 2, Hk: 18 }, { Bi: 300, D: 220, n: 6, Hk: 60 });

  // ---- chitsu
  for (const k of ["A", "B", "C"] as const) voeg(`chitsu-${k}-std`, "chitsu", `Chitsu ${k}`, `preset ${k}`, "W 148, H 210, T 15", "standaardkaart", std, k);
  voeg("chitsu-A-dunne-linnen", "chitsu", "Chitsu A", "Dunne platen in linnen laten = aan", "standaard", "CH6: de dunne platen krijgen geen sierpapier", (o) => zet(o, { dunneLinnen: 1 }), "A");
  voeg("chitsu-B-dunne-linnen", "chitsu", "Chitsu B", "Dunne platen in linnen laten = aan", "standaard", "CH6 met kopkleppen", (o) => zet(o, { dunneLinnen: 1 }), "B");
  sjabloon("chitsu-A", "chitsu", "Chitsu A", "een", "kast in sierpapier: losse linnen stroken", "A");
  sjabloon("chitsu-B", "chitsu", "Chitsu B", "een", "kast in sierpapier met kopkleppen", "B");
  voeg("chitsu-A-sluiting-1", "chitsu", "Chitsu A", "sluiting: 1 pen", "standaard", "aantal sluitingen", (o) => ({ ...o, sluiting: { aantal: 1, penLengte: 30 } }), "A");
  voeg("chitsu-C-verhouding", "chitsu", "Chitsu C", "verhouding kopkleppen 0,3", "verhouding 0,3", "ongelijke kopkleppen: andere overlap", (o) => zet(o, { verhouding: 0.3 }), "C");
  extreem("chitsu-A", "chitsu", "Chitsu A", { W: 74, H: 105, T: 6 }, { W: 210, H: 297, T: 60 }, "A");
  extreem("chitsu-B", "chitsu", "Chitsu B", { W: 74, H: 105, T: 6 }, { W: 210, H: 297, T: 60 }, "B");

  // ---- bakkentoren
  voeg("bakkentoren-std", "bakkentoren", "Bakkentoren", "standaard D1 (5 bakken, dak, scharnier achter)", "Ab 117, Db 117, n 5, H 160", "standaardkaart", std);
  voeg("bakkentoren-d5", "bakkentoren", "Bakkentoren D5", "preset D5 (2 bakken, deksel)", "Ab 124, Db 124, n 2, hb 62", "standaardkaart", std, "d5");
  voeg("bakkentoren-3-lagen", "bakkentoren", "Bakkentoren", "fixture 0.8: 3 lagen, Bekleed alle bakken uit, bak 1 binnen Sierpapier 2", "n 3", "fixture tests/fixtures/0.8 (app-export analyse 02)", () => fixture("tests/fixtures/0.8/bakkentoren-3-lagen-bak1-sier2.boxbuilder", "bakkentoren-3-lagen"));
  voeg("bakkentoren-scharnier-voor", "bakkentoren", "Bakkentoren", "scharnierhoek = voor", "standaard", "het scharnier op de andere ribbe: andere kijkhoek en andere strook", (o) => zet(o, { scharnierhoek: 1 }));
  voeg("bakkentoren-helft-gewisseld", "bakkentoren", "Bakkentoren", "laag 2 en 3 in dezelfde helft (helft 3 gewisseld)", "standaard", "BT3: twee bakken na elkaar in één helft", (o) => zet(o, { helft3: 1 }));
  voeg("bakkentoren-per-bak", "bakkentoren", "Bakkentoren", "Bekleed alle bakken = uit", "standaard", "N35: elke bak eigen vlakken en eigen stappen", (o) => perBak(o));
  voeg("bakkentoren-vakken", "bakkentoren", "Bakkentoren", "laag 1: 2 vakken; laag 2: kruis 2 × 2", "standaard", "schotten in een bak van de toren (K6)", (o) => vakken(vakken(o, "laag1", gelijkeIndeling("lengte", [2])), "laag2", kruis(gelijkeIndeling("lengte", [2, 2]))));
  voeg("bakkentoren-deksel-5", "bakkentoren", "Bakkentoren", "bovenkant = deksel, 5 bakken", "standaard", "deksel met 5 bakken (D5 heeft er 2)", (o) => zet(o, { bovenkant: 1 }));
  voeg("bakkentoren-n2", "bakkentoren", "Bakkentoren", "2 bakken (minimum), dak", "n 2", "kleinste aantal lagen", (o) => zet(o, { n: 2 }));
  voeg("bakkentoren-n12", "bakkentoren", "Bakkentoren", "12 bakken (maximum van de UI)", "n 12, H 400", "grootste aantal lagen", (o) => zet(o, { n: 12, H: 400 }));
  extreem("bakkentoren", "bakkentoren", "Bakkentoren", { Ab: 60, Db: 60, n: 2, H: 70 }, { Ab: 220, Db: 180, n: 6, H: 360 });

  // ---- d2 ladekast met diagonale deuren
  voeg("d2-std", "d2", "D2 ladekast met diagonale deuren", "standaard", "Bi 160, D 125, n 3, Hk 42", "standaardkaart", std);
  voeg("d2-frontplaat", "d2", "D2 ladekast met diagonale deuren", "Frontplaat = aan", "standaard", "een extra plaat per lade", (o) => zet(o, { frontplaat: 1 }));
  voeg("d2-n1", "d2", "D2 ladekast met diagonale deuren", "1 lade (geen legplank)", "n 1", "de stappen van de legplanken vervallen", (o) => zet(o, { n: 1 }));
  voeg("d2-deellijn", "d2", "D2 ladekast met diagonale deuren", "deellijn verschoven (S, P_L, P_R)", "S 60, PL 30, PR 150", "ongelijke deuren: andere driehoeken en andere vellen", (o) => zet(o, { S: 60, PL: 30, PR: 150 }));
  voeg("d2-per-lade", "d2", "D2 ladekast met diagonale deuren", "papier per lade", "standaard", "elke lade eigen stappen (K14)", (o) => perLade(o));
  extreem("d2", "d2", "D2 ladekast met diagonale deuren", { Bi: 80, D: 60, n: 2, Hk: 20 }, { Bi: 300, D: 200, n: 5, Hk: 60 });

  // ---- d3 diagonale kubus
  voeg("d3-std", "d3", "D3 diagonale kubus", "standaard", "L 114, W 114, H 114", "standaardkaart", std);
  voeg("d3-scharnier-rechts", "d3", "D3 diagonale kubus", "scharnier = rechts", "standaard", "het scharnier op de andere kant van de deellijn", (o) => zet(o, { scharnier: 1 }));
  voeg("d3-horizontaal", "d3", "D3 diagonale kubus", "deellijn horizontaal (voorbeeld)", `a ${voorbeelden(114).horizontaal.a}, b ${voorbeelden(114).horizontaal.b}`, "rechte deellijn: geen schuine wanden", (o) => zet(o, voorbeelden(114).horizontaal));
  voeg("d3-hoek-tot-hoek", "d3", "D3 diagonale kubus", "deellijn hoek tot hoek (voorbeeld)", `a ${voorbeelden(114).hoekTotHoek.a}, b ${voorbeelden(114).hoekTotHoek.b}`, "steilste deellijn: driehoekige wanden", (o) => zet(o, voorbeelden(114).hoekTotHoek));
  voeg("d3-vakken", "d3", "D3 diagonale kubus", "bak: kruis 2 × 2 vakken", "standaard", "schotten onder een schuine klep", (o) => vakken(o, "bak", kruis(gelijkeIndeling("lengte", [2, 2]))));
  extreem("d3", "d3", "D3 diagonale kubus", { L: 60, W: 60, H: 60 }, { L: 250, W: 200, H: 220 });

  // ---- d4 vleugelkubus
  voeg("d4-std", "d4", "D4 vleugelkubus", "standaard (lint)", "Mx 94, Mz 94, Mh 92", "standaardkaart", std);
  voeg("d4-sluiting-pen", "d4", "D4 vleugelkubus", "sluiting = pen en lus", "standaard", "een sluitingstap erbij", (o) => zet(o, { sluiting: 1 }));
  voeg("d4-vakken", "d4", "D4 vleugelkubus", "middenbak: 2 vakken", "standaard", "een schot in de middenbak", (o) => vakken(o, "middenbak", gelijkeIndeling("lengte", [2])));
  voeg("d4-kruis", "d4", "D4 vleugelkubus", "middenbak: kruis 2 × 2", "standaard", "plan 0.8.1, P0: kruisschotten in een bak met vleugels", (o) => vakken(o, "middenbak", kruis(gelijkeIndeling("lengte", [2, 2]))));
  extreem("d4", "d4", "D4 vleugelkubus", { Mx: 50, Mz: 50, Mh: 50 }, { Mx: 200, Mz: 160, Mh: 180 });

  // ---- d6 molenwiek
  voeg("d6-std", "d6", "D6 molenwiek", "standaard (4 lades)", "S 168, H 53", "standaardkaart", std);
  voeg("d6-per-lade", "d6", "D6 molenwiek", "papier per lade", "standaard", "elke lade eigen stappen (K14)", (o) => perLade(o));
  voeg("d6-lade-vakken", "d6", "D6 molenwiek", "lade 1: 2 vakken", "standaard", "een schot in een lade", (o) => vakken(o, "lade1", gelijkeIndeling("lengte", [2])));
  extreem("d6", "d6", "D6 molenwiek", { S: 100, H: 28 }, { S: 320, H: 100 });

  // ---- d7 middenklep met kopkappen
  voeg("d7-std", "d7", "D7 middenklep met kopkappen", "standaard (uitsparing aan, hele klep uit)", "Li 220, Wi 110, Hi 50, e 70, ov 10, ru 25", "standaardkaart", std);
  voeg("d7-uitsparing-uit", "d7", "D7 middenklep met kopkappen", "Ronde uitsparing = uit", "standaard", "geen ronde uitsparing: rechte rand van de klep", (o) => zet(o, { uitsparing: 0 }));
  voeg("d7-heleklep", "d7", "D7 middenklep met kopkappen", "Hele klep = aan", "standaard", "de klep loopt over de hele lengte: andere kappen", (o) => zet(o, { heleKlep: 1 }));
  voeg("d7-heleklep-zonder-uitsparing", "d7", "D7 middenklep met kopkappen", "Hele klep = aan, uitsparing = uit", "standaard", "beide schakelaars samen", (o) => zet(o, { heleKlep: 1, uitsparing: 0 }));
  sjabloon("d7", "d7", "D7 middenklep met kopkappen", "linnenBinnen", "linnen aan de buitenkant van de klep");
  extreem("d7", "d7", "D7 middenklep met kopkappen", { Li: 110, Wi: 60, Hi: 25, e: 35, ov: 10, ru: 14 }, { Li: 400, Wi: 200, Hi: 100, e: 120, ov: 20, ru: 45 });

  // ---- veelhoekbak
  voeg("veelhoek-std", "veelhoek", "Veelhoekbak", "standaard (8 zijden, geen bovenkant, hoek: strook)", "n 8, W 120, Hi 60", "standaardkaart", std);
  voeg("veelhoek-opgezet", "veelhoek", "Veelhoekbak", "bovenkant = opgezet deksel", "standaard", "een deksel als tweede onderdeel", (o) => zet(o, { bovenkant: 1 }));
  voeg("veelhoek-kraag", "veelhoek", "Veelhoekbak", "bovenkant = kraag", "standaard", "kraag en deksel (VK4)", (o) => zet(o, { bovenkant: 2 }));
  voeg("veelhoek-verstek", "veelhoek", "Veelhoekbak", "hoek = verstek", "standaard", "hoekmethode verstek: andere wanden", (o) => zet(o, { hoek: 1 }));
  voeg("veelhoek-vgroef", "veelhoek", "Veelhoekbak", "hoek = V-groef", "standaard", "hoekmethode V-groef: één strook met groeven", (o) => zet(o, { hoek: 2 }));
  voeg("veelhoek-kraag-vgroef", "veelhoek", "Veelhoekbak", "bovenkant = kraag, hoek = V-groef", "standaard", "beide keuzes samen", (o) => zet(o, { bovenkant: 2, hoek: 2 }));
  voeg("veelhoek-n3", "veelhoek", "Veelhoekbak", "3 zijden", "n 3", "kleinste aantal zijden: scherpe hoeken", (o) => zet(o, { n: 3 }));
  voeg("veelhoek-n5", "veelhoek", "Veelhoekbak", "5 zijden (oneven), kraag", "n 5", "oneven aantal zijden met kraag", (o) => zet(o, { n: 5, bovenkant: 2 }));
  voeg("veelhoek-n12", "veelhoek", "Veelhoekbak", "12 zijden", "n 12", "veel zijden: smalle wanden", (o) => zet(o, { n: 12 }));
  extreem("veelhoek", "veelhoek", "Veelhoekbak", { n: 6, W: 50, Hi: 25 }, { n: 8, W: 300, Hi: 150 });

  return uit;
}
