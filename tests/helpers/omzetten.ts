// 27.33, OZ2, OZ3 (stap C3): de gevallen voor het omzetten (zetOm): 35 eigen gevallen van stap B en 52 lastige gevallen van
// de nakijker (docs/0.9.7/stap-b/proef-omzetten.md, bijlage B en C). Elk geval is een ontwerp van O1, O2 of de Bakkentoren.
import { perBak, vulBekleding } from "../../src/boxbuilder/kern/bekleding/toewijzing";
import { gelijkeIndeling } from "../../src/boxbuilder/kern/bouwstenen/vakindeling";
import { legeRuimte } from "../../src/boxbuilder/kern/modulair/boom";
import type { Ontwerp, Parameter, Sluiting, Vakindeling } from "../../src/boxbuilder/kern/ontwerp";
import { nieuwOntwerpVan } from "../../src/boxbuilder/kern/templates";

export interface OmzetGeval {
  naam: string;
  o: Ontwerp;
  /** EK4 (V647): het bestand houdt de oude template. */
  houdt?: boolean;
}

export const par = (waarde: number, status: Parameter["status"] = "vastgezet"): Parameter => ({ waarde, bron: "gebruiker", status });
export const metPar = (o: Ontwerp, p: Record<string, number>): Ontwerp => ({ ...o, parameters: { ...o.parameters, ...Object.fromEntries(Object.entries(p).map(([k, w]) => [k, par(w)])) } });
const metT = (o: Ontwerp, t: number): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, t } });
export const metVak = (o: Ontwerp, id: string, vakindeling: Vakindeling): Ontwerp => ({ ...o, segmenten: { ...(o.segmenten ?? {}), [id]: { ...(o.segmenten?.[id] ?? {}), vakindeling } } });
export const metHs = (o: Ontwerp, id: string, hs: number): Ontwerp => ({ ...o, segmenten: { ...(o.segmenten ?? {}), [id]: { ...(o.segmenten?.[id] ?? {}), schotHoogte: { waarde: hs, bron: "gebruiker", status: "vastgezet" } } } });
export const kruis = (v: Vakindeling): Vakindeling => ({ ...v, methode: "kruis" });
const PEN: Sluiting = { aantal: "auto", penLengte: 30, soort: "pen" };

/** Papier per vlak gekozen: een extra sierpapier (p9); de vlakken krijgen om de beurt p9 en het eerste papier. */
export function papierPerVlak(o: Ontwerp): Ontwerp {
  const soorten = o.papiersoorten ?? [];
  const eerste = soorten.find((p) => p.soort === "papier")!;
  const p9 = { ...eerste, id: "p9", naam: "Proefpapier 9", kleur: "#336699" };
  const vol = vulBekleding({ ...o, papiersoorten: [...soorten, p9] });
  return { ...vol, bekleding: (vol.bekleding ?? []).map((b, i) => ({ ...b, papier: i % 2 === 0 ? "p9" : eerste.id })) };
}

/** Bijlage B: de 35 eigen gevallen. */
export function extraGevallen(): OmzetGeval[] {
  const uit: OmzetGeval[] = [];
  const o1 = () => nieuwOntwerpVan("o1", "nl");
  const o2 = () => nieuwOntwerpVan("o2", "nl");
  const bt = () => nieuwOntwerpVan("bakkentoren", "nl");
  const d5 = () => nieuwOntwerpVan("bakkentoren", "nl", "d5");
  const zonderSegmenten = (o: Ontwerp): Ontwerp => {
    const { segmenten: _s, ...rest } = o;
    void _s;
    return rest;
  };
  const x = (naam: string, o: Ontwerp) => uit.push({ naam, o });
  // O1
  x("o1 met deksel", vulBekleding(metPar(o1(), { deksel: 1 })));
  x("o1 met deksel, hd vastgezet 25", vulBekleding(metPar(o1(), { deksel: 1, hd: 25 })));
  x("o1 met deksel, vakindeling breedte 2 + 1 met vastMm", vulBekleding(metVak(metPar(o1(), { deksel: 1 }), "bak", { richting: "breedte", methode: "doorlopend", rijen: [{ aandeel: 2, vakken: [{ aandeel: 1, vastMm: 40 }, { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] })));
  x("o1 kruis 2 x 2", metVak(o1(), "bak", kruis(gelijkeIndeling("breedte", [2, 2]))));
  x("o1 een vak", metVak(o1(), "bak", gelijkeIndeling("lengte", [1])));
  x("o1 zonder segmenten (standaard 3 + 3)", zonderSegmenten(o1()));
  x("o1 klein 60 x 40 x 20", metPar(o1(), { Li: 60, Wi: 40, Hi: 20 }));
  x("o1 groot 600 x 400 x 120, t 3", metT(metPar(o1(), { Li: 600, Wi: 400, Hi: 120 }), 3));
  x("o1 kruis niet regelmatig (2 + 3)", metVak(o1(), "bak", kruis(gelijkeIndeling("lengte", [2, 3]))));
  x("o1 hs vastgezet 20", metHs(o1(), "bak", 20));
  x("o1 met deksel, papier per vlak", papierPerVlak(metPar(o1(), { deksel: 1 })));
  // O2
  x("o2 met sluiting pen en lus", { ...o2(), sluiting: PEN });
  x("o2 240 x 150 x 100, t 3, uk en g vastgezet", metT(metPar(o2(), { Li: 240, Wi: 150, Hi: 100, uk: 6, g: 5 }), 3));
  x("o2 kruis 2 x 2", metVak(metPar(o2(), { Li: 240, Wi: 150, Hi: 100 }), "bak", kruis(gelijkeIndeling("breedte", [2, 2]))));
  x("o2 zonder segmenten (standaard 2 vakken)", zonderSegmenten(o2()));
  x("o2 klein 70 x 50 x 15", metPar(o2(), { Li: 70, Wi: 50, Hi: 15 }));
  x("o2 groot 400 x 300 x 120", metPar(o2(), { Li: 400, Wi: 300, Hi: 120 }));
  x("o2 hs vastgezet 30 (te hoog)", metHs(o2(), "bak", 30));
  x("o2 papier per vlak", papierPerVlak(o2()));
  // Bakkentoren
  x("toren 2 lagen", metPar(bt(), { n: 2 }));
  x("toren 5 lagen, vakken per laag", metVak(metVak(metVak(metPar(bt(), { n: 5 }), "laag1", gelijkeIndeling("lengte", [2])), "laag3", kruis(gelijkeIndeling("breedte", [2, 2]))), "laag4", gelijkeIndeling("lengte", [2, 1])));
  x("toren 12 lagen, H 400", metPar(bt(), { n: 12, H: 400 }));
  x("toren n 15 (boven de grens), H 400", metPar(bt(), { n: 15, H: 400 }));
  x("toren 3 lagen met een vakindeling voor laag 5 (boven n)", metVak(metVak(metPar(bt(), { n: 3 }), "laag2", gelijkeIndeling("lengte", [2])), "laag5", gelijkeIndeling("lengte", [3])));
  x("toren met dak en sluiting 2 pennen, penlengte 25", { ...bt(), sluiting: { aantal: 2, penLengte: 25 } });
  x("toren met dak, sluiting 0 (geen)", { ...bt(), sluiting: { aantal: 0, penLengte: 30 } });
  x("toren d5 met 5 lagen", vulBekleding(metPar(d5(), { n: 5 })));
  x("toren d5 met vakken in bak 2", metVak(d5(), "laag2", gelijkeIndeling("lengte", [2])));
  x("toren klein 80 x 80, H 100, n 3", metPar(bt(), { Ab: 80, Db: 80, H: 100, n: 3 }));
  x("toren groot 200 x 160, H 300, n 6, t 3", metT(metPar(bt(), { Ab: 200, Db: 160, H: 300, n: 6 }), 3));
  x("toren scharnierhoek voor, helft 2 omgewisseld, vast 1, hb 40, c v j", metPar(bt(), { scharnierhoek: 1, helft2: 0, vast: 1, hb: 40, c: 2, v: 2, j: 2 }));
  x("toren hs vastgezet 15 in laag 2 met 2 vakken", metHs(metVak(bt(), "laag2", gelijkeIndeling("lengte", [2])), "laag2", 15));
  x("toren klein 60 x 60 met 3 + 3 vakken in bak 1 en 2 (vak te klein)", metVak(metVak(metPar(bt(), { Ab: 60, Db: 60, n: 3 }), "laag1", gelijkeIndeling("lengte", [3, 3])), "laag2", gelijkeIndeling("lengte", [3, 3])));
  x("toren papier per vlak", papierPerVlak(bt()));
  x("toren bakken apart, papier per bak", papierPerVlak(perBak(metPar(bt(), { n: 3 }))));
  return uit;
}

/** Bijlage C: de 52 lastige gevallen van de nakijker (N1 … N52). */
export function lastigeGevallen(): OmzetGeval[] {
  const L: OmzetGeval[] = [];
  const inst = (o: Ontwerp, i: Record<string, unknown>): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, ...i } as Ontwerp["instellingen"] });
  const o1 = (taal: "nl" | "en" = "nl") => nieuwOntwerpVan("o1", taal);
  const o2 = (taal: "nl" | "en" = "nl") => nieuwOntwerpVan("o2", taal);
  const bt = (taal: "nl" | "en" = "nl", preset?: string) => nieuwOntwerpVan("bakkentoren", taal, preset);
  const laag = (o: Ontwerp, vlakken: string, papier: string | null): Ontwerp => ({ ...o, bekleding: [...(o.bekleding ?? []), { vlakken, papier, methode: "automatisch" }] as Ontwerp["bekleding"] });
  const p9 = (o: Ontwerp): Ontwerp => {
    const eerste = (o.papiersoorten ?? []).find((p) => p.soort === "papier")!;
    const { palet: _p, ...zonder } = eerste;
    void _p;
    return { ...o, papiersoorten: [...(o.papiersoorten ?? []), { ...zonder, id: "p9", naam: "Proefpapier 9", kleur: "#336699" }] };
  };
  const x = (naam: string, o: Ontwerp, houdt = false) => L.push({ naam, o, ...(houdt ? { houdt } : {}) });

  // 1. parameters op de grens
  x("N1 o1 deksel = 2 (geen 1: geen deksel)", metPar(o1(), { deksel: 2 }));
  x("N2 o1 deksel = 0, vastgezet", metPar(o1(), { deksel: 0 }));
  x("N3 o1 deksel = 1 met status afgeleid", vulBekleding({ ...o1(), parameters: { ...o1().parameters, deksel: par(1, "afgeleid") } }));
  x("N4 o1 heel klein 10 x 10 x 5, t 1", inst(metPar(o1(), { Li: 10, Wi: 10, Hi: 5 }), { t: 1 }));
  x("N5 o1 met deksel, hd 1 (te laag)", vulBekleding(metPar(o1(), { deksel: 1, hd: 1 })));
  x("N6 o2 uk 0 en g 0", metPar(o2(), { uk: 0, g: 0 }));
  x("N7 o2 met parameter deksel = 1 (O2 leest hem niet)", metPar(o2(), { deksel: 1 }));
  x("N8 toren n 1 (onder de grens)", metPar(bt(), { n: 1 }));
  x("N9 toren n 2,5 (geen heel getal)", metPar(bt(), { n: 2.5 }));
  x("N10 toren n 12 met vakken in laag 12", metVak(metPar(bt(), { n: 12, H: 400 }), "laag12", gelijkeIndeling("lengte", [2, 2])));
  x("N11 toren hb 20 vast (bak te laag)", metPar(bt(), { vast: 1, hb: 20 }));
  x("N12 o1 vmin 80, vmax 81 (elk vak te klein)", inst(o1(), { vmin: 80, vmax: 81 }));
  x("N13 o1 l 0, sk 0, binnenbodem papier, t 4", inst(o1(), { l: 0, sk: 0, binnenbodem: "papier", t: 4 }));
  // 2. toren: vakindeling voor een laag boven n
  x("N14 toren n 2 met vakken in laag 3, 12 en 13", metVak(metVak(metVak(metPar(bt(), { n: 2 }), "laag3", gelijkeIndeling("lengte", [2])), "laag12", kruis(gelijkeIndeling("breedte", [2, 2]))), "laag13", gelijkeIndeling("lengte", [3])));
  x("N15 toren n 15 met vakken in laag 13 en 15", metVak(metVak(metPar(bt(), { n: 15, H: 400 }), "laag13", gelijkeIndeling("lengte", [2])), "laag15", gelijkeIndeling("lengte", [2])));
  x("N16 toren d5 n 2 met vakken en hs in laag 3 (boven n)", metHs(metVak(bt("nl", "d5"), "laag3", gelijkeIndeling("lengte", [2, 2])), "laag3", 12));
  x("N17 toren met een segment 'bak' en 'laag0' (vreemde sleutels)", metVak(metVak(bt(), "bak", gelijkeIndeling("lengte", [3, 3])), "laag0", gelijkeIndeling("lengte", [2])));
  x("N18 toren laag 2 met één vak met vastMm", metVak(bt(), "laag2", { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1, vastMm: 40 }] }] }));
  x("N19 toren laag 1 kruis niet regelmatig, laag 2 kruis 2 x 2", metVak(metVak(bt(), "laag1", kruis(gelijkeIndeling("lengte", [2, 3]))), "laag2", kruis(gelijkeIndeling("breedte", [2, 2]))));
  // 3. O1 met deksel en de methode kruis
  x("N20 o1 met deksel, kruis 2 x 2", vulBekleding(metVak(metPar(o1(), { deksel: 1 }), "bak", kruis(gelijkeIndeling("breedte", [2, 2])))));
  x("N21 o1 met deksel, kruis 3 x 3 met vastMm in rij en vak", vulBekleding(metVak(metPar(o1(), { deksel: 1 }), "bak", { richting: "lengte", methode: "kruis", rijen: [0, 1, 2].map((i) => ({ aandeel: 1, ...(i === 0 ? { vastMm: 30 } : {}), vakken: [0, 1, 2].map((k) => ({ aandeel: 1, ...(k === 0 ? { vastMm: 50 } : {}) })) })) })));
  x("N22 o1 met deksel, kruis niet regelmatig (1 + 2 + 3), hs 12", vulBekleding(metHs(metVak(metPar(o1(), { deksel: 1 }), "bak", kruis(gelijkeIndeling("lengte", [1, 2, 3]))), "bak", 12)));
  x("N23 pennenbak met deksel en kruis", vulBekleding(metPar({ ...nieuwOntwerpVan("o1", "nl", "pennenbak"), segmenten: { bak: { vakindeling: kruis(nieuwOntwerpVan("o1", "nl", "pennenbak").segmenten!.bak!.vakindeling!) } } }, { deksel: 1 })));
  // 4. papier per vlak met een sleutel die alleen de oude template kent (of die geen van beide kent)
  x("N24 o1 zonder deksel met lagen deksel.buiten en deksel.binnen (p9)", laag(laag(p9(o1()), "deksel.buiten", "p9"), "deksel.binnen", "p9"));
  x("N25 o2 met een laag kast.scharnieren (p9) en sierpapier op kast.buiten", (() => { const o = p9(o2()); return laag({ ...o, bekleding: (o.bekleding ?? []).map((b) => (b.vlakken === "kast.buiten" ? { ...b, papier: "p9" } : b)) }, "kast.scharnieren", "p9"); })());
  x("N26 toren met lagen schotten, bak3.buiten (zonder bakkenApart) en lade.buiten", laag(laag(laag(p9(metVak(bt(), "laag1", gelijkeIndeling("lengte", [2]))), "schotten", "p9"), "bak3.buiten", "p9"), "lade.buiten", "p9"));
  x("N27 toren bakken apart (n 4), daarna n 2: lagen bak3 en bak4 blijven", metPar(perBak(vulBekleding(metPar(bt(), { n: 4 }))), { n: 2 }));
  x("N28 o1 papier null op bak.buiten, methode en o, f per laag, draai", (() => { const o = p9(o1()); return { ...o, bekleding: (o.bekleding ?? []).map((b, i) => (i === 0 ? { ...b, papier: null } : { ...b, papier: "p9", o: 20, f: 10, draai: 90 })) } as Ontwerp; })());
  x("N29 toren d5: tegenkasjeren en looprichting (karton:A, karton:F)", { ...bt("nl", "d5"), tegenkasjeren: ["deksel.binnen", "bak.binnen"], looprichting: { "karton:A": "y", "karton:F": "x" } });
  x("N30 o2 looprichting en grijsbord (A4, velrand 5)", { ...o2(), looprichting: { "karton:K1": "y", "karton:A": "x" }, grijsbord: { formaat: "A4", velrand: 5 } });
  // 6. taal en; 7. een eigen naam
  x("N31 o1 met deksel, taal en, eigen naam", { ...vulBekleding(metPar(o1("en"), { deksel: 1 })), naam: "Grandma's sewing box – n° 3 \"proef\"" });
  x("N32 o2 taal en, kruis 2 x 2", metVak(metPar(o2("en"), { Li: 240, Wi: 150, Hi: 100 }), "bak", kruis(gelijkeIndeling("breedte", [2, 2]))));
  x("N33 toren taal en, 3 lagen, vakken, sluiting", { ...metVak(metPar(bt("en"), { n: 3 }), "laag2", gelijkeIndeling("lengte", [2])), sluiting: { aantal: 1, penLengte: 30 } });
  x("N34 toren d5 taal en, naam 'Modulaire doos'", { ...bt("en", "d5"), naam: "Modulaire doos" });
  x("N35 o1 naam leeg, materiaalprofiel", { ...o1(), naam: "", materiaalprofiel: "Eigen profiel" });
  x("N36 o1 met sluiting pen (O1 leest haar niet)", { ...o1(), sluiting: { aantal: 2, penLengte: 30, soort: "pen" } });
  x("N37 toren d5 met sluiting (alleen bij dak)", { ...bt("nl", "d5"), sluiting: { aantal: 2, penLengte: 25 } });
  x("N38 o1 vakindeling met lege lijst rijen", metVak(o1(), "bak", { richting: "lengte", methode: "doorlopend", rijen: [] }));
  // 8. velden die alleen de modulaire doos leest, of alleen een andere template
  x("N43 o1 met deksel en instellingen.pas (losseBak 3, schuifbak 3, bovenrand 5)", vulBekleding(inst(metPar(o1(), { deksel: 1 }), { pas: { losseBak: 3, schuifbak: 3, bovenrand: 5 } })));
  x("N44 toren met instellingen.pas en parameters Li, Wi, Hi, deksel = 1, uk, g", inst(metPar(bt(), { Li: 300, Wi: 200, Hi: 50, deksel: 1, uk: 9, g: 9 }), { pas: { losseBak: 3, schuifbak: 3, bovenrand: 5 } }));
  x("N45 o1 zonder deksel met hd, uk, g, n, Ab, Db, H, bovenkant = 1", metPar(o1(), { hd: 30, uk: 9, g: 9, n: 4, Ab: 80, Db: 80, H: 300, bovenkant: 1 }));
  x("N46 o2 met hd, n, Ab, Db, bovenkant en ladesApart, lusjes", { ...metPar(o2(), { hd: 30, n: 4, Ab: 80, Db: 80, bovenkant: 1 }), ladesApart: true, lusjes: { lade1: 40 } });
  x("N47 o1 segment bak met alleen schotHoogte 18 (geen vakindeling: standaard 3 + 3)", { ...o1(), segmenten: { bak: { schotHoogte: { waarde: 18, bron: "gebruiker", status: "vastgezet" } } } });
  x("N48 o1 met al een veld modulair (basis toren) in het oude bestand", { ...o1(), modulair: { basis: "toren", ruimte: legeRuimte(gelijkeIndeling("lengte", [4])) } });
  x("N49 toren n 12, alle 12 lagen met vakken, bakken apart, taal en", (() => { let o = metPar(bt("en"), { n: 12, H: 420 }); for (let k = 1; k <= 12; k++) o = metVak(o, `laag${k}`, k % 3 === 0 ? kruis(gelijkeIndeling("breedte", [2, 2])) : gelijkeIndeling(k % 2 ? "lengte" : "breedte", [k % 2 ? 2 : 1, 2])); return perBak(vulBekleding(o)); })());
  x("N50 toren d5 met vakken in laag 1 en 2 en hs in laag 1", metHs(metVak(metVak(bt("nl", "d5"), "laag1", gelijkeIndeling("lengte", [2, 2])), "laag2", kruis(gelijkeIndeling("breedte", [2, 2]))), "laag1", 20));
  x("N51 toren zonder de parameter n", (() => { const o = bt(); const { n: _n, ...parameters } = o.parameters; void _n; return { ...o, parameters }; })());
  x("N52 o1 met deksel: hd met status afgeleid en waarde 99", vulBekleding({ ...metPar(o1(), { deksel: 1 }), parameters: { ...metPar(o1(), { deksel: 1 }).parameters, hd: par(99, "afgeleid") } }));
  // 5. EK4: de oude template houden
  x("N39 o1 modus vrij", { ...o1(), modus: "vrij" }, true);
  x("N40 o2 met een wijzigingslog (parametrisch)", { ...o2(), wijzigingslog: [{ onderdeel: "bak:A", vlak: "boven", as: "z", verschuiving: 2, tijdstip: "2026-12-25T10:00:00Z" }] }, true);
  x("N41 toren met onderdelen (één uitzondering)", { ...bt(), onderdelen: { "bak1:A": { code: "A", lengte: 117, breedte: 117, dikte: 2, positie: { x: 0, y: 0, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "verwijderd" } } }, true);
  x("N42 o1 met onderdelen = {} en wijzigingslog = [] (wordt wel omgezet)", { ...o1(), onderdelen: {}, wijzigingslog: [] });
  return L;
}
