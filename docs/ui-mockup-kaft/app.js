/* KaftCraft – scherm en bediening van de mockup. */
{
"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], klem = OMSLAG.klem;
const ic = (n, k = "ic") => (IC[n] || IC.meer).replace("<svg ", `<svg class="${k}" aria-hidden="true" `), esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const BLIKBEELD = { samen: '<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M3 9v11h18V9M8 15V4h8v11z"/></svg>', boek: '<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M6 3h13v18H6zM10 3v18M6 7h4M6 12h4M6 17h4"/></svg>', doos: '<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M3 10v11h18V10zM3 10l3-7h12l3 7"/></svg>' };
const RELIEFBEELD = '<svg class="ic" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path d="M2 7h5l2 6h6l2-6h5M2 18h20"/></svg>';
const PIJL = '<svg class="ic pijl" viewBox="0 0 10 10" stroke="currentColor" stroke-width="2" fill="none"><path d="M3 1l4 4-4 4"/></svg>';

// ============================================================ teksten: [nl, en]; in de app nl.json en en.json
const TXT = {
  naam: ["KaftCraft", "KaftCraft"], bestand: ["Bestand", "File"], bewerken: ["Bewerken", "Edit"], beeld: ["Beeld", "View"], help: ["Help", "Help"], over: ["Over deze mockup", "About this mockup"], sluiten: ["Sluiten", "Close"],
  opensteek: ["Steekpatroon openen…", "Open stitch pattern…"], koppel: ["Papierlade koppelen…", "Link paper drawer…"], garenerbij: ["Garenlade openen…", "Open thread drawer…"], opslaan: ["Opslaan", "Save"], ongedaan: ["Ongedaan maken", "Undo"], opnieuw: ["Opnieuw", "Redo"], begin: ["Begin opnieuw", "Start over"],
  thema: ["Thema", "Theme"], licht: ["Licht", "Light"], donker: ["Donker", "Dark"], taal: ["Taal", "Language"], maten: ["Maten tonen", "Show dimensions"], raster: ["Raster van 10 mm", "10 mm grid"], passend: ["Passend", "Fit"], foto: ["Beeld opslaan (PNG)", "Save image (PNG)"], lade: ["Papierlade", "Paper drawer"],
  v_voor: ["Voorkant", "Front"], v_rug: ["Rug", "Spine"], v_achter: ["Achterkant", "Back"], v_boven: ["Bovenaanzicht", "Top view"],
  steek: ["Steekpatroon", "Stitch pattern"], boek: ["Boek", "Book"], rug: ["Rug", "Spine"], rugtip: ["Het steekpatroon bepaalt de lengte van de rug", "The stitch pattern sets the spine length"], breedte: ["Breedte", "Width"], dikte: ["Dikte boekblok", "Block thickness"],
  omslag: ["Omslag", "Cover"], enkel: ["Enkel scharnier", "Single hinge"], notebook: ["Notebook", "Notebook"], kneep: ["Kneep per scharnier", "Gap per hinge"], strip: ["Bindstrook", "Binding strip"], bord: ["Dikte grijsbord", "Board thickness"], overstek: ["Overstek", "Overhang"],
  s_geen: ["Vast", "Fixed"], s_enkel: ["Enkel", "Single"], s_notebook: ["Notebook", "Notebook"], sv: ["Scharnier voor", "Front hinge"], sa: ["Scharnier achter", "Back hinge"], verborgen: ["Verborgen knoop", "Hidden knot"], verbtip: ["De knoop en de draadeinden liggen in het boekblok", "The knot and the tails sit inside the book block"], patmap: ["Patronenmap koppelen…", "Link pattern folder…"], zoekpat: ["Zoek een patroon", "Search a pattern"], trek: ["Sleep om de maat te wijzigen", "Drag to change the size"], uitvoer: ["Exporteren", "Export"],
  samen: ["Boek in doos", "Book in box"], boeklos: ["Boek los", "Book only"], dooslos: ["Doos los", "Box only"], weergave: ["Weergave", "Show"], doos: ["Doos", "Box"], doosmodel: ["Model", "Model"],
  m_clamshell: ["Clamshell", "Clamshell"], m_chitsuA: ["Chitsu A", "Chitsu A"], m_chitsuB: ["Chitsu B", "Chitsu B"], m_chitsuC: ["Chitsu C", "Chitsu C"], volgt: ["De maten volgen het boek, van buiten gemeten", "The sizes follow the book, measured outside"], hoogte: ["Hoogte", "Height"], dunne: ["Dunne platen in linnen laten", "Leave thin panels in cloth"], volg: ["Zoals het boek", "Same as the book"], doosopslaan: ["Doos opslaan (Boxbuilder)", "Save box (Boxbuilder)"], doosknop: ["Doos opslaan", "Save box"], doosbuiten: ["Doos van buiten", "Box, outside"], boekbuiten: ["Boek van buiten", "Book, outside"], karton: ["Platen", "Panels"], laaddoos: ["De doos rekent…", "Calculating the box…"], doosfout: ["De doos past niet bij deze maten.", "The box does not work with these sizes."], voordoos: ["Doos voor", "Box for"], onbekleed: ["Geen papier", "No paper"],
  ontwerpkd: ["Ontwerp kaft en doos", "Design cover and box"], kiesdoos: ["Kies een doos", "Choose a box"], m_chitsu: ["Chitsu", "Chitsu"], relief: ["Reliëf", "Relief"], r_vlak: ["Vlak", "Face"], r_vorm: ["Vorm toevoegen", "Add a shape"], r_eigen: ["Uit een SVG", "From an SVG"], r_laad: ["SVG laden…", "Load SVG…"], r_cirkel: ["Cirkel", "Circle"], r_rechthoek: ["Rechthoek", "Rectangle"], r_afgerond: ["Afgeronde rechthoek", "Rounded rectangle"], r_veelhoek: ["Veelhoek", "Polygon"], r_driehoek: ["Driehoek", "Triangle"], r_vijfhoek: ["Vijfhoek", "Pentagon"], r_zeshoek: ["Zeshoek", "Hexagon"], r_achthoek: ["Achthoek", "Octagon"], r_ster: ["Ster", "Star"],
  r_vast: ["Verhouding vast", "Keep proportions"], r_hoeken: ["Aantal hoeken", "Number of corners"], r_punten: ["Aantal punten", "Number of points"], r_binnen: ["Diepte van de punten", "Depth of the points"], r_straal: ["Ronding van de hoeken", "Corner radius"], r_x: ["Uit het midden, breedte", "From centre, width"], r_y: ["Uit het midden, hoogte", "From centre, height"], r_midden: ["In het midden", "Centre"], r_laag: ["Dikte van de reliëflaag", "Thickness of the relief layer"], r_onder: ["Onderlaag", "Bottom layer"], r_weg: ["Vorm verwijderen", "Delete shape"], r_wegsvg: ["Uit de lijst halen", "Remove from the list"], r_hint: ["Een vorm in een vorm van dezelfde soort ligt weer gelijk met de plaat.", "A shape inside a shape of the same type is level with the board again."], r_diepte: ["Soort", "Type"], r_laagv: ["Verdiept", "Recessed"], r_hoogv: ["Verhoogd", "Raised"], r_geenhoog: ["Hier is geen ruimte voor een verhoogde vorm: het boek of een andere plaat ligt tegen dit vlak.", "There is no room for a raised shape here: the book or another board lies against this face."], r_groep: ["Groep", "Group"], r_groepeer: ["Groeperen", "Group"], r_los: ["Groep opheffen", "Ungroup"], r_gekozen: ["vormen gekozen", "shapes selected"], r_kiesbij: ["Kies deze erbij", "Add to selection"], r_wegg: ["Groep verwijderen", "Delete group"], r_breder: ["Het rugdeel is {n} mm breder voor de verhoogde vorm", "The spine panel is {n} mm wider for the raised shape"], r_schuif: ["Sleep om te verplaatsen", "Drag to move"], r_klein: ["Dit vlak is te klein voor reliëf.", "This face is too small for a relief."], r_buiten: ["buiten", "outside"], r_bin: ["binnen", "inside"],
  f_plaatTeDun: ["Reliëf: de onderlaag is te dun", "Relief: the bottom layer is too thin"], f_vormenKruisen: ["Reliëf: twee vormen kruisen elkaar", "Relief: two shapes cross"], f_laagOnderHoog: ["Reliëf: een verdiepte vorm ligt onder een verhoogde", "Relief: a recessed shape lies under a raised one"], f_teSmal: ["Reliëf: te smal, de bekleding komt niet op de bodem", "Relief: too narrow, the covering does not reach the bottom"],
  w_geenPad: ["Deze SVG heeft geen lijnen. Zet een afbeelding eerst om naar een pad.", "This SVG has no outlines. First convert a picture to a path."], w_open: ["De lijnen in deze SVG zijn niet gesloten.", "The outlines in this SVG are not closed."], w_kruist: ["Een lijn in deze SVG kruist zichzelf.", "An outline in this SVG crosses itself."], w_leesfout: ["Deze SVG is niet te lezen.", "This SVG cannot be read."], w_geenOppervlak: ["De vormen in deze SVG hebben geen oppervlak.", "The shapes in this SVG have no area."], w_useClip: ["Deze SVG gebruikt kopieën (use). Zet ze eerst om naar paden.", "This SVG uses clones (use). First convert them to paths."], w_over: ["Open lijnen overgeslagen", "Open lines skipped"],
  p_K1: ["Bodem", "Bottom"], p_K2: ["Rug", "Spine"], p_K3: ["Deksel", "Lid"], p_A1: ["Binnenbak, bodem", "Inner tray, bottom"], p_A2: ["Buitenbak, bodem", "Outer tray, bottom"], p_P1: ["Eerste klep", "First flap"], p_P2: ["Bodem", "Bottom"], p_P3: ["Bovenste klep", "Top flap"], p_S1: ["Zijkant links", "Left side"], p_S2: ["Zijkant rechts", "Right side"], p_F1: ["Korte klep 1", "Short flap 1"], p_F2: ["Korte klep 2", "Short flap 2"],
  dooste: ["Te dik voor een chitsu: kies de clamshell", "Too thick for a chitsu: choose the clamshell"], dikteb: ["Dikte", "Thickness"], penseel: ["Penseel", "Brush"], klikdeel: ["Klik op een deel", "Click a part"], gum: ["Gum", "Eraser"], weg: ["Penseel weg (Esc)", "Drop brush (Esc)"], inontwerp: ["In dit ontwerp", "In this design"], neem: ["Neem dit papier op het penseel", "Load this paper on the brush"], leg: ["Leg het penseel op dit deel", "Apply the brush to this part"], alleenlinnen: ["Dit scharnier is altijd linnen.", "This hinge is always cloth."], nietgum: ["Dit deel kan niet zonder papier.", "This part needs a paper."], nietgaren: ["Garen hoort bij de binding.", "Thread belongs to the binding."], nietblok: ["Dit deel krijgt geen papier.", "This part takes no paper."],
  voor: ["Voorplat", "Front board"], achter: ["Achterplat", "Back board"], zelfde: ["Gelijk aan het voorplat", "Same as front board"], strook: ["Materiaal onder de binding", "Material under the binding"], kado: ["Kadogire", "Kadogire"], hoek: ["Hoekjes", "Corners"], garen: ["Garen", "Thread"], schut: ["Schutblad", "Endpaper"], blok: ["Boekblok", "Book block"], berekend: ["Berekende maten", "Calculated sizes"],
  strookb: ["Breedte vanaf de rug", "Width from spine"], bv: ["Breedte voor", "Width, front"], ba: ["Breedte achter", "Width, back"], kL: ["Om de rug", "Along the spine"], kD: ["Om de kop", "Along the head"], hoekm: ["Lengte van de zijde", "Side length"], draadd: ["Dikte draad", "Thread thickness"], draai: ["Draaien", "Rotate"], dx: ["Verschuiven, breedte", "Shift, width"], dy: ["Verschuiven, hoogte", "Shift, height"], kies: ["Kies", "Choose"], auto: ["auto", "auto"], bladkleur: ["Kleur van de bladen", "Page colour"],
  uitslag: ["Uitslag per hoekje", "Net per corner"], aantal: ["2 hoekjes per boek: kop en staart", "2 corners per book: head and tail"], twijn: ["Twijn", "Twist"], vlecht: ["gevlochten", "braided"], spoed: ["Spoed", "Pitch"], lengte: ["Lengte, zonder begin- en einddraad", "Length, without tails"], bron: ["Scan", "Scan"],
  voorr: ["voor", "for"], zoek: ["Zoeken", "Search"], alles: ["Alles", "All"], papier: ["Papier", "Paper"], linnen: ["Linnen", "Cloth"], origami: ["Origami", "Origami"], niets: ["Geen materiaal gevonden.", "No material found."],
  dicht: ["Dicht", "Closed"], open: ["Open", "Open"], om: ["Omgeslagen", "Folded around"], speel: ["Afspelen", "Play"], pauze: ["Pauze", "Pause"], stand: ["Stand van de kaft", "Cover position"],
  gaten: ["gaten", "holes"], stappen: ["stappen", "steps"], bmap: ["Papierlade: map gekoppeld", "Paper drawer: folder linked"], bmom: ["Papierlade: momentopname", "Paper drawer: snapshot"], materialen: ["materialen", "materials"],
  dunblok: ["Het boekblok is te dun voor een vlak rugdeel", "The block is too thin for a flat spine panel"], smalplat: ["Het plat is te smal voor dit scharnier", "The board is too narrow for this hinge"], strookkort: ["De bindstrook is te smal: gaten liggen bij het scharnier", "Binding strip too narrow: holes sit at the hinge"], kdun: ["Kadogire: het rugvlak is smaller dan 3 mm", "Kadogire: spine face under 3 mm"], kkort: ["Kadogire: minder dan 10 mm om de kop valt onder de kaft", "Kadogire: under 10 mm hides under the cover"], goed: ["Geen meldingen", "No messages"],
  d_strook: ["Bindstrook", "Binding strip"], d_klapdeel: ["Klapdeel", "Flap panel"], d_rugdeel: ["Rugdeel", "Spine panel"], d_plat: ["Plat", "Board"], grijsbord: ["Grijsbord", "Board"], foutbestand: ["Dit bestand is geen geldig steekpatroon.", "This file is not a valid stitch pattern."], foutlade: ["Deze map heeft geen papierlade.js.", "This folder has no papierlade.js."], foutgaren: ["Dit bestand is geen garenlade.js.", "This file is not a garenlade.js."], gekoppeld: ["Papierlade gekoppeld", "Paper drawer linked"], geladen: ["Geladen", "Loaded"], geen3d: ["3D werkt niet in deze browser.", "3D does not work in this browser."], fout: ["Vul een maat in van", "Enter a size from"], tot: ["tot", "to"],
};
const t = (k) => (TXT[k] || [k, k])[S.taal === "en" ? 1 : 0];

// ============================================================ staat
const stof = (id) => ({ id, draai: 0, dx: 0, dy: 0 });
const STD = { taal: "nl", thema: "licht", patroon: "tornado", maat: 210, W: 148, T: 10, c: 2, sch: { voor: { soort: "enkel", k: 7, strip: 0 }, achter: { soort: "geen", k: 7, strip: 0 } }, o: 0, d: 0, verborgen: false, strook: false, strookb: { voor: 0, achter: 0 }, kado: false, kL: 25, kD: 25, hoek: false, hoekm: 28, achterZelfde: true, garen: "G001", blok: "#f3ecdc", maten: false, raster: true, sel: "voor", blik: "boek", doosAan: false, doos: { soort: "clamshell", t: 2, dunne: false, lagen: {} }, open: ["relief", "omslag", "voor", "strook", "kado", "hoek"], relief: [], reliefLaag: 1, reliefHoog: false, rv: "voor", rs: 0, rm: [], vormen: [], ex: { omslag: 15, formaat: "standaard", mat: "auto", rand: 10, richting: "motief", langs: true, karton: false, relief: "cricut", schut: true },
  mat: { voor: stof("L004"), achter: stof("L004"), strook: stof("L001"), hoek: stof("L001"), kado: stof("O050"), schut: stof("P022") } };
const kopie = (o) => JSON.parse(JSON.stringify(o)); let S = kopie(STD);
try { const o = JSON.parse(localStorage.getItem("bound.kaft") || "{}"); for (const k in STD) if (typeof o[k] === typeof STD[k]) S[k] = o[k]; vul(S); if (o.type && !o.sch) S.sch.voor = { soort: o.type, k: o.k || 7, strip: o.strip || 0 }; } catch {}
function vul(S) { for (const n of ["mat", "sch"]) for (const k in STD[n]) S[n][k] = { ...STD[n][k], ...S[n][k] }; for (const n of ["strookb", "ex", "doos"]) S[n] = { ...STD[n], ...S[n] }; }
const bewaar = () => { try { localStorage.setItem("bound.kaft", JSON.stringify(S)); } catch {} };
const verleden = [], toekomst = []; let laatst = JSON.stringify(S), klok = 0;
const vergeet = (s) => { const o = JSON.parse(s); delete o.sel; delete o.open; delete o.thema; delete o.taal; delete o.blik; delete o.doosAan; delete o.rv; delete o.rs; delete o.rm; delete o.vormen; delete o.reliefHoog; return JSON.stringify(o); };
function onthoud() { if (trekt) return; const nu = JSON.stringify(S); if (vergeet(nu) !== vergeet(laatst)) { if (Date.now() - klok > 500) verleden.push(laatst); klok = Date.now(); toekomst.length = 0; if (verleden.length > 80) verleden.shift(); } laatst = nu; bewaar(); }
function terug(a, b) { if (!a.length) return; b.push(JSON.stringify(S)); S = { ...JSON.parse(a.pop()), taal: S.taal, thema: S.thema, vormen: S.vormen }; laatst = JSON.stringify(S); klok = 0; bewaar(); scherm(); }
const f = (v, d = 1) => { const p = 10 ** d, s = String(Math.round(v * p) / p); return S.taal === "nl" ? s.replace(".", ",") : s; };
const patronen = window.PATRONEN, stil = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
let inst, naaien, tn, boek, m, p = { voor: 0, achter: 0, doos: 0 }, speelt = { voor: 0, achter: 0, doos: 0 }, trekt = null, doos = null, DM = null, dmId = "", penseel = null, boven = null, filter = "alles", zoek = "", gevraagd = false, sleep = null, flits = 0;
const RAILS = ["voor", "achter", "doos"], railAan = (q) => (q === "doos" ? S.blik !== "boek" && !!DM : S.blik === "boek" && S.sch[q].soort !== "geen"), telefoon = () => innerWidth <= 900;
const DELEN = ["voor", "achter", "strook", "kado", "hoek", "garen", "schut", "blok"], AAN = ["strook", "kado", "hoek"];

/* KR11: het standaardformaat bij een rug. 148, 210 en 297 zijn A6, A5 en A4; een andere rug is de korte zijde van een gulden snede */
const standaardBreedte = (rug) => ({ 148: 105, 210: 148, 297: 210 })[rug] ?? Math.round(rug * (1 + Math.sqrt(5)) / 2);
function kiesPatroon(naam, maat) {
  const oud = S.maat;
  const q = patronen.find((x) => x.name === naam) || patronen[0], ms = STABKERN.sizesOf(q); S.patroon = q.name; S.maat = ms.includes(+maat) ? +maat : ms.includes(210) ? 210 : ms[0];
  inst = STABKERN.expand(q, S.maat); inst.hidden_knot = S.verborgen; naaien = STABKERN.write(inst).length;
  // een andere rug: het standaardformaat, ten minste zo breed dat de kaft kan scharnieren
  if (oud !== S.maat) { S.W = standaardBreedte(S.maat); while (S.W < 400 && Boek.maten(S, inst, garenNu()).fout.includes("smalplat")) S.W++; }
}
const cacheMini = new Map();
function mini(q, maat) {
  const id = q.name + maat; if (cacheMini.has(id)) return cacheMini.get(id);
  const i = STABKERN.expand(q, maat), H = STABKERN.holesOf(i), D = STABKERN.extent(i).y_max + 6; let d = ""; const P = (x, y) => `${(x).toFixed(1)} ${(y).toFixed(1)}`;
  for (const [a, b] of i.lines) d += `M${P(...H.get(a))}L${P(...H.get(b))}`;
  for (const w of i.wraps) { const [x, y] = H.get(w.hole); d += `M${P(x, y)}L` + (w.kind === "spine" ? P(x, 0) : w.kind === "head" ? P(0, y) : w.kind === "tail" ? P(i.spine, y) : P(+w.point, 0)); if (w.kind === "bridge") d += `L${P(...H.get(+w.to))}`; }
  const s = `<svg class="mini" viewBox="0 0 ${i.spine} ${D}" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><rect x="0" y="0" width="${i.spine}" height="${D}"/><path d="${d}"/></svg>`; cacheMini.set(id, s); return s;
}

// ============================================================ menubalk en werkbalk
const regel = (a, i, n, s = "", uit = false) => `<button data-doe="${a}" ${uit ? "disabled" : ""}>${i ? ic(i) : "<span></span>"}<span>${n}</span><span class="t">${s}</span></button>`, vink = (a, n, aan, s) => regel(a, aan ? "goed" : "", n, s);
const menu = (n, inh) => `<div class="menu"><button aria-expanded="false" data-menu>${n}</button><div class="lijstje" hidden>${inh}</div></div>`;
const BLIKKEN = [["samen", "samen", "save"], ["boek", "boeklos", "ontwerpen"], ["doos", "dooslos", "b-dikte"]];
const menubalk = () => `<nav class="menubalk"><span class="thuis">${LOGO}Bound</span>
  ${menu(t("bestand"), regel("ontwerpkd", "box", t("ontwerpkd") + "…") + "<hr>" + regel("opensteek", "patterns", t("opensteek"), "Ctrl+O") + regel("patmap", "patterns", t("patmap")) + regel("koppel", "map", t("koppel")) + regel("garenerbij", "rope", t("garenerbij")) + "<hr>" + regel("uitvoer", "export", t("uitvoer") + "…", "Ctrl+E") + regel("doosopslaan", "save", t("doosopslaan") + "…", "Ctrl+S"))}
  ${menu(t("bewerken"), regel("ongedaan", "undo", t("ongedaan"), "Ctrl+Z") + regel("opnieuw", "redo", t("opnieuw"), "Ctrl+Y") + "<hr>" + regel("begin", "new-document", t("begin")))}
  ${menu(t("beeld"), `<div class="k">${t("weergave")}</div>` + BLIKKEN.map(([k, n]) => vink("blik-" + k, t(n), S.blik === k)).join("") + "<hr>" + vink("maten", t("maten"), S.maten, "M") + vink("raster", t("raster"), S.raster) + `<hr><div class="k">${t("thema")}</div>` + vink("licht", t("licht"), S.thema === "licht") + vink("donker", t("donker"), S.thema === "donker") + `<hr><div class="k">${t("taal")}</div>` + vink("nl", "Nederlands", S.taal === "nl") + vink("en", "English", S.taal === "en"))}
  ${menu(t("help"), regel("over", "help", t("over")))}
  <span class="vulm"></span><span class="titel">${t("naam")}</span><span class="versie">mockup</span></nav>`;
const patroonLijst = () => patronen.flatMap((q) => STABKERN.sizesOf(q).sort((a, b) => a - b).map((s) => `<button data-patroon="${esc(q.name)}" data-maat="${s}" aria-current="${q.name === S.patroon && s === S.maat}">${mini(q, s)}<span>${esc(q.title || q.name)}</span><span class="t">${s} mm</span></button>`)).join("");
const DOORSNEDE = {
  enkel: '<svg viewBox="0 0 104 36" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 13h20M38 13h58M8 27h88" stroke-width="3"/><path d="M28 13q5 5 10 0" stroke="var(--vermiljoen)"/><path d="M38 12Q58 10 74 2" stroke-dasharray="3 3"/><path d="M12 17v6M20 17v6" stroke="var(--vermiljoen)" stroke-width="1.5"/><path d="M8 18h86M8 22h86" stroke-width="1" opacity=".4"/></svg>',
  geen: '<svg viewBox="0 0 104 36" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 13h88" stroke-width="3"/><path d="M8 27h88" stroke-width="3" opacity=".35"/><path d="M12 17v6M20 17v6" stroke="var(--vermiljoen)" stroke-width="1.5"/><path d="M8 18h86M8 22h86" stroke-width="1" opacity=".4"/></svg>',
  notebook: '<svg viewBox="0 0 104 36" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 12h20M18 26h78" stroke-width="3"/><path d="M20 5h16M9 12v13M20 32h72" stroke-width="3"/><path d="M38 12q7-3-2-7M20 5Q9 5 9 12M9 25q0 7 11 7" stroke="var(--vermiljoen)"/><path d="M22 15v8M30 15v8" stroke="var(--vermiljoen)" stroke-width="1.5"/><path d="M18 17h76M18 21h76" stroke-width="1" opacity=".4"/></svg>',
};

// ============================================================ eigenschappen
const getal = (k, naam, min, max, auto) => `<label class="rij" for="v-${k}"><span>${naam}${auto !== undefined ? ` <span class="hint">(0 = ${t("auto")})</span>` : ""}</span><span class="veld"><input id="v-${k}" data-k="${k}" data-min="${min}" data-max="${max}" inputmode="decimal" autocomplete="off" value="${f(lees(k), 2)}"><em>mm</em></span></label>`;
const lees = (k) => k.startsWith("groep.") ? groepNu() && RELIEFKERN.groepMaat(groepNu())[k.slice(6)] : k.split(".").reduce((o, q) => o[q], S), schrijf = (k, v) => { const l = k.split("."), n = l.pop(); l.reduce((o, q) => o[q], S)[n] = v; };
function stofrij(k) {
  const r = S.mat[k], q = LADE.vind(r.id);
  return `<div class="stof"><button class="staal" data-staal="${k}" style="background-image:url(${LADE.klein(r.id) || ""})" title="${t("neem")}" aria-label="${t("neem")}: ${t(k)}"></button><span>${esc(q?.naam || r.id)}<small>${esc(r.id)} · ${esc(q?.groep || "")}</small></span></div>
  <div class="rij"><span>${t("draai")}</span><button class="gewoon" data-draai="${k}" style="justify-content:center">${ic("papier-draaien")}${r.draai}°</button></div>${getal(`mat.${k}.dx`, t("dx"), -500, 500)}${getal(`mat.${k}.dy`, t("dy"), -500, 500)}`;
}
const groep = (id, inh, schak) => `<details data-g="${id}" ${id === "berekend" ? "" : `data-verf="${id}"`} class="${S.sel === id ? "gekozen" : ""}" ${S.open.includes(id) ? "open" : ""}><summary>${t(id)}<span class="sam" id="sam-${id}"></span>${schak ? `<input type="checkbox" class="schak" id="v-${id}" data-aan="${id}" aria-label="${t(id)}" ${S[id] ? "checked" : ""}>` : ""}</summary><div class="rijen">${inh}</div></details>`;
const mt = (k, i, min, max) => `<label class="mt" for="v-${k}">${ic(i)}<span>${t({ W: "breedte", T: "dikte" }[k])}</span><span class="veld"><input id="v-${k}" data-k="${k}" data-min="${min}" data-max="${max}" inputmode="decimal" autocomplete="off" value="${f(S[k], 2)}"><em>mm</em></span></label>`;
/* plattegrond van elk model, plat op de tafel */
const PLAT = (() => { const b = (l) => `<svg viewBox="0 0 104 60" fill="none" stroke="currentColor" stroke-width="2">${l.map(([x, y, w, h, v]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${v ? ' stroke="var(--vermiljoen)"' : ""}/>`).join("")}</svg>`, rij = [[6, 18, 26, 24], [34, 18, 4, 24, 1], [40, 18, 26, 24], [68, 18, 4, 24, 1], [74, 18, 26, 24]], kolom = (a, c) => [[40, 12, 26, 4, 1], [40, 44, 26, 4, 1], [40, 10 - a, 26, a], [40, 50, 26, c]];
  return { clamshell: b([[4, 8, 44, 44], [9, 13, 34, 34], [50, 8, 4, 44, 1], [56, 8, 44, 44], [60, 11, 36, 38]]), chitsuA: b(rij), chitsuB: b([...rij, ...kolom(8, 8)]), chitsuC: b([...rij, ...kolom(5, 9)]) }; })();
function doosEigenschappen() {
  if (!DM) return `<div class="boek"><h2>${ic("b-dikte")}${t("doos")}</h2><p class="hint">${t(DM === null ? "laaddoos" : "doosfout")}</p></div>`;
  const B = DM.maat, vast = (i, n, v) => `<div class="mt" title="${t("volgt")}">${ic(i)}<span>${t(n)}</span><span class="vast">${ic("slot")}${f(v)}<em>mm</em></span></div>`;
  return `<div class="boek doosk"><h2>${ic("b-dikte")}${t("doos")}</h2><div class="types vier" role="group" aria-label="${t("doosmodel")}">${DOOSKERN.SOORTEN.map((k) => `<button data-model="${k}" aria-pressed="${S.doos.soort === k}">${PLAT[k]}${t("m_" + k)}</button>`).join("")}</div><p class="hint">${t("volgt")}</p>${vast("b-y", "hoogte", B.hoogte)}${vast("b-x", "breedte", B.breedte)}${vast("b-dikte", "dikteb", B.dikte)}
  <div class="rijen">${getal("doos.t", t("bord"), 1, 4)}${S.doos.soort === "clamshell" ? "" : `<label class="rij" for="v-dunne"><span>${t("dunne")}</span><input type="checkbox" id="v-dunne" data-dunne ${S.doos.dunne ? "checked" : ""}></label>`}</div></div>
  ${DM.D.vlakken.map((v) => { const q = v.papier && LADE.vind(v.papier), g = "d:" + v.id; return `<details data-g="${g}" data-verf="${g}" class="${S.sel === g ? "gekozen" : ""}" ${S.open.includes(g) ? "open" : ""}><summary>${esc(v.naam)}<span class="sam">${esc(q?.naam || t("onbekleed"))}</span></summary><div class="rijen"><div class="stof"><button class="staal" data-staal="${g}" style="background-image:url(${v.papier ? LADE.klein(v.papier) || "" : ""})" title="${t("neem")}" aria-label="${t("neem")}: ${esc(v.naam)}"></button><span>${esc(q?.naam || t("onbekleed"))}<small>${esc(v.papier || "")}${q ? " · " + esc(q.groep || "") : ""}</small></span>${v.eigen ? `<button class="gewoon" data-volg="${esc(v.id)}">${t("volg")}</button>` : ""}</div>${q ? `<div class="rij"><span>${t("draai")}</span><button class="gewoon" data-draaidoos="${esc(v.id)}" style="justify-content:center">${ic("papier-draaien")}${v.draai}°</button></div>` : ""}</div></details>`; }).join("")}
  <details data-g="doosmaten" ${S.open.includes("doosmaten") ? "open" : ""}><summary>${t("berekend")}</summary><div class="rijen"><table class="maattabel"><tr><td>${t("boekbuiten")}</td><td>${f(B.hoogte)} × ${f(B.breedte)} × ${f(B.dikte)} mm</td></tr><tr><td>${t("doosbuiten")}</td><td>${[DM.D.buiten.lengte, DM.D.buiten.breedte, DM.D.buiten.hoogte].map((v) => f(v)).join(" × ")} mm</td></tr>${DM.D.karton.map((k) => `<tr><td>${esc(k.code)}${k.aantal > 1 ? ` (${k.aantal}×)` : ""}</td><td>${f(k.lengte)} × ${f(k.breedte)} mm</td></tr>`).join("")}</table></div></details>`;
}
const eigenschappen = () => reliefDeel() + (S.blik === "boek" ? "" : doosEigenschappen()) + (S.blik === "doos" ? "" : boekEigenschappen());

// ============================================================ reliëf (de rekenregels staan in bron/relief.ts)
const VORMEN = [["cirkel", { vorm: "cirkel" }], ["rechthoek", { vorm: "rechthoek" }], ["afgerond", { vorm: "afgerond", straal: 6 }], ["driehoek", { vorm: "veelhoek", hoeken: 3 }], ["vijfhoek", { vorm: "veelhoek", hoeken: 5 }], ["zeshoek", { vorm: "veelhoek", hoeken: 6 }], ["achthoek", { vorm: "veelhoek", hoeken: 8 }], ["ster", { vorm: "ster", hoeken: 5, binnen: 0.45 }]];
const r1 = (v) => Math.round(v * 10) / 10, graad = (v) => ((Math.round(v) + 180) % 360 + 360) % 360 - 180;
/* alle vlakken die nu te zien zijn en reliëf kunnen krijgen; l × b = het veld waar de vorm mag liggen, plaat = het hele bord */
function vlakken() {
  const uit = []; if (S.blik !== "boek" && DM && doos?.kaders) for (const q of doos.kaders.values()) { const o = q.id.split("/"), kaal = /^A/.test(q.blok) || q.blok[0] === "K"; uit.push({ id: q.id, waar: "doos", naam: t("p_" + q.blok) + (kaal ? "" : `, ${t(/binnen/.test(q.laag) ? "r_bin" : "r_buiten")}`), hoog: q.hoog, code: o[1], in_: /binnen/.test(q.laag), l: q.l, b: q.b, dikte: q.dikte, plaat: { l: q.l, b: q.b, dx: 0 }, q }); }
  if (S.blik !== "doos" && m) for (const v of Boek.velden(S, m)) { uit.push({ id: v.id, waar: "boek", naam: v.deel === "plat" ? t(v.zijde) : `${t("d_" + v.deel)}, ${t("v_" + v.zijde).toLowerCase()}`, hoog: true, zijde: v.zijde, l: v.l, b: v.b, dikte: S.c, plaat: { l: v.plaat.l, b: v.plaat.b, dx: (v.mid - v.plaat.mid) * v.kant }, v }); }
  return uit;
}
const vlakNu = () => { const l = vlakken(); return l.find((q) => q.id === S.rv) || l.find((q) => /^(clamshell\/K3|chitsu\/P3)/.test(q.id) && !q.in_) || l[0]; }, opVlak = (id) => S.relief.filter((r) => r.vlak === id), vormNu = () => S.relief.find((r) => r.id === S.rs && r.vlak === vlakNu()?.id);
/* RL15: een groep gaat als één vorm. S.rs = één gekozen vorm; S.rm = meer gekozen vormen */
const groepNu = () => { const q = vlakNu(), l = S.rm.length > 1 ? S.relief.filter((r) => r.vlak === q?.id && S.rm.includes(r.id)) : []; return l.length > 1 ? l : null; }, eenheid = (r) => (r?.groep ? S.relief.filter((x) => x.groep === r.groep && x.vlak === r.vlak).map((x) => x.id) : r ? [r.id] : []), gekozen = () => (groepNu() || [vormNu()].filter(Boolean)).map((r) => r.id);
const doelNu = () => { const v = vormNu(), g = !v && groepNu(); return v || (g && { ...RELIEFKERN.groepMaat(g), draai: 0, vast: true, groep: g }) || null; };
/* een vorm als tekening: laag is donker, hoog is open */
function vormBeeld(v) { const c = RELIEFKERN.contouren({ x: 0, y: 0, draai: 0, ...v }), o = RELIEFKERN.omtrek({ x: 0, y: 0, draai: 0, ...v }), w = o.x1 - o.x0, h = o.y1 - o.y0, p = Math.max(w, h) * 0.06; return `<svg class="vormbeeld" viewBox="${r1(o.x0 - p)} ${r1(-o.y1 - p)} ${r1(w + 2 * p)} ${r1(h + 2 * p)}" aria-hidden="true"><path fill-rule="evenodd" d="${c.map((q) => "M" + q.map(([x, y]) => `${Math.round(x * 100) / 100} ${Math.round(-y * 100) / 100}`).join("L") + "Z").join("")}"/></svg>`; }
const maatVan = (v, groot) => { const k = v.paden ? v.l / v.b : RELIEFKERN.verhouding(v); return k >= 1 ? { l: groot, b: groot / k } : { l: groot * k, b: groot }; }, svgs = () => [...RELIEFVORMEN, ...S.vormen], naamVorm = (v) => v.naam || t("r_" + ({ 3: "driehoek", 5: "vijfhoek", 6: "zeshoek", 8: "achthoek" }[v.vorm === "veelhoek" ? v.hoeken : 0] || v.vorm));
const veldEh = (k, naam, min, max, eh) => getal(k, naam, min, max).replace("<em>mm</em>", `<em>${eh}</em>`);
function reliefDeel() {
  const l = vlakken(), q = vlakNu(), n = l.reduce((s, v) => s + opVlak(v.id).length, 0); if (!q) return ""; const op = opVlak(q.id), v = vormNu(), i = S.relief.indexOf(v), groepen = ["boek", "doos"].map((w) => [w, l.filter((x) => x.waar === w)]).filter((x) => x[1].length), keus = (x) => `<option value="${x.id}" ${x.id === q.id ? "selected" : ""}>${esc(x.naam)}${opVlak(x.id).length ? ` (${opVlak(x.id).length})` : ""}</option>`;
  const g = groepNu(), heel = g && g[0].groep && g.every((x) => x.groep === g[0].groep) && eenheid(g[0]).length === g.length, knoppen = `<div class="paar"><button class="gewoon" data-doe="midden">${ic("fit_to_frame")}${t("r_midden")}</button><button class="gewoon" data-doe="kwart">${ic("papier-draaien")}90°</button></div>`;
  const soort = (hoog, laag) => `<div class="rij soort"><span>${t("r_diepte")}</span><div class="groep" role="group" aria-label="${t("r_diepte")}"><button data-hoog="0" aria-pressed="${laag}">${t("r_laagv")}</button><button data-hoog="1" aria-pressed="${hoog}" ${q.hoog ? "" : "disabled"}>${t("r_hoogv")}</button></div></div>${q.hoog ? "" : `<p class="hint">${t("r_geenhoog")}</p>`}`;
  return `<details data-g="relief" class="${S.sel === "relief" ? "gekozen" : ""}" ${S.open.includes("relief") ? "open" : ""}><summary>${t("relief")}<span class="sam">${n || ""}</span></summary><div class="rijen reliefrijen">
    <label class="rij keus" for="v-rv"><span>${t("r_vlak")}</span><select id="v-rv">${groepen.length > 1 ? groepen.map(([w, x]) => `<optgroup label="${t(w)}">${x.map(keus).join("")}</optgroup>`).join("") : l.map(keus).join("")}</select></label>
    <h3>${t("r_vorm")}</h3><div class="vormen">${VORMEN.map(([k, v]) => `<button data-vorm="${k}" title="${t("r_" + k)}" aria-label="${t("r_" + k)}">${vormBeeld({ ...v, ...maatVan(v, k === "rechthoek" || k === "afgerond" ? 30 : 24), ...(k === "rechthoek" || k === "afgerond" ? { b: 20 } : {}) })}</button>`).join("")}</div>
    <h3>${t("r_eigen")}</h3><div class="vormen">${svgs().map((v, j) => `<span><button data-svg="${j}" title="${esc(v.naam)}" aria-label="${esc(v.naam)}">${vormBeeld({ vorm: "svg", paden: v.paden, ...maatVan(v, 24) })}</button>${j >= RELIEFVORMEN.length ? `<button class="kruisje" data-wegsvg="${j - RELIEFVORMEN.length}" title="${t("r_wegsvg")}" aria-label="${t("r_wegsvg")}: ${esc(v.naam)}">${ic("sluiten")}</button>` : ""}</span>`).join("")}</div><button class="gewoon" data-doe="laadsvg">${ic("import")}${t("r_laad")}</button>
    ${op.length ? `<ul class="vormlijst">${vormLijst(op)}</ul>` : ""}${g ? `<div class="rij breed"><span>${g.length} ${t("r_gekozen")}</span><button class="gewoon" data-doe="${heel ? "loslaten" : "groepeer"}" title="${heel ? "Ctrl+Shift+G" : "Ctrl+G"}">${ic(heel ? "modules" : "selection")}${t(heel ? "r_los" : "r_groepeer")}</button></div>${soort(g.every((x) => x.hoog), g.every((x) => !x.hoog))}${getal("groep.l", t("breedte"), 2, Math.floor(q.l - 2 * RELIEFKERN.randVan(q.l)))}${getal("groep.b", t("hoogte"), 2, Math.floor(q.b - 2 * RELIEFKERN.randVan(q.b)))}${getal("groep.x", t("r_x"), -400, 400)}${getal("groep.y", t("r_y"), -400, 400)}${knoppen}` : ""}
    ${v ? `${soort(!!v.hoog, !v.hoog)}${getal(`relief.${i}.l`, t("breedte"), 2, Math.floor(q.l - 2 * RELIEFKERN.randVan(q.l)))}${getal(`relief.${i}.b`, t("hoogte"), 2, Math.floor(q.b - 2 * RELIEFKERN.randVan(q.b)))}<label class="rij" for="v-rvast"><span>${t("r_vast")}</span><input type="checkbox" id="v-rvast" ${v.vast ? "checked" : ""}></label>${veldEh(`relief.${i}.draai`, t("draai"), -180, 180, "°")}${getal(`relief.${i}.x`, t("r_x"), -400, 400)}${getal(`relief.${i}.y`, t("r_y"), -400, 400)}${v.vorm === "veelhoek" || v.vorm === "ster" ? veldEh(`relief.${i}.hoeken`, t(v.vorm === "ster" ? "r_punten" : "r_hoeken"), 3, 24, "") : ""}${v.vorm === "ster" ? veldEh(`relief.${i}.diep`, t("r_binnen"), 10, 80, "%") : ""}${["veelhoek", "ster", "afgerond"].includes(v.vorm) ? getal(`relief.${i}.straal`, t("r_straal"), 0, 50) : ""}${knoppen}` : ""}
    ${op.length ? `${op.length > 1 || (v?.paden?.length || 0) > 1 ? `<p class="hint">${t("r_hint")}</p>` : ""}${getal("reliefLaag", t("r_laag"), 0.5, 3)}${op.some((r) => !r.hoog) ? `<div class="rij"><span>${t("r_onder")}</span><output>${f(Math.max(0, q.dikte - S.reliefLaag))} mm</output></div>` : ""}` : ""}</div></details>`;
}
/* de lijst: losse vormen en groepen. Het vakje kiest iets erbij; een klik op een vorm in een groep kiest alleen die vorm */
function vormLijst(op) {
  const nu = gekozen(), uit = [], gehad = new Set(), vak = (ids, naam) => (op.length > 1 ? `<input type="checkbox" data-kiesbij="${ids.join()}" ${ids.every((x) => nu.includes(x)) ? "checked" : ""} title="${t("r_kiesbij")}" aria-label="${t("r_kiesbij")}: ${esc(naam)}">` : "<span></span>"), tekst = (r) => `<small>${f(r.l)} × ${f(r.b)} mm${r.hoog ? ` · ${t("r_hoogv").toLowerCase()}` : ""}</small>`;
  const rij = (r, in_) => `<li class="${nu.length === 1 && nu[0] === r.id ? "nu" : ""}${in_ ? " in" : ""}">${in_ ? "<span></span>" : vak([r.id], naamVorm(r))}<button data-kiesvorm="${r.id}">${vormBeeld({ ...r, x: 0, y: 0 })}<span>${esc(naamVorm(r))}${tekst(r)}</span></button><button class="knop" data-wegvorm="${r.id}" title="${t("r_weg")}" aria-label="${t("r_weg")}: ${esc(naamVorm(r))}">${ic("delete")}</button></li>`;
  for (const r of op) { if (!r.groep) { uit.push(rij(r)); continue; } if (gehad.has(r.groep)) continue; gehad.add(r.groep); const l = op.filter((x) => x.groep === r.groep), ids = l.map((x) => x.id), m = RELIEFKERN.groepMaat(l); uit.push(`<li class="${nu.length === ids.length && ids.every((x) => nu.includes(x)) ? "nu" : ""}">${vak(ids, t("r_groep"))}<button data-kiesgroep="${r.groep}">${groepBeeld(l)}<span>${t("r_groep")} (${l.length})${tekst({ ...m })}</span></button><button class="knop" data-weggroep="${r.groep}" title="${t("r_wegg")}" aria-label="${t("r_wegg")}">${ic("delete")}</button></li>`, ...l.map((x) => rij(x, true))); }
  return uit.join("");
}
const groepBeeld = (l) => { const m = RELIEFKERN.groepMaat(l), p = Math.max(m.l, m.b) * 0.06; return `<svg class="vormbeeld" viewBox="${r1(m.x - m.l / 2 - p)} ${r1(-m.y - m.b / 2 - p)} ${r1(m.l + 2 * p)} ${r1(m.b + 2 * p)}" aria-hidden="true"><path fill-rule="evenodd" d="${l.flatMap((r) => RELIEFKERN.contouren(r)).map((q) => "M" + q.map(([x, y]) => `${Math.round(x * 100) / 100} ${Math.round(-y * 100) / 100}`).join("L") + "Z").join("")}"/></svg>`; };
function kiesMeer(ids, vlak, kijk) { if (ids.length < 2) return kiesVorm(ids[0] || 0, vlak, kijk); kiesVorm(0, S.relief.find((r) => r.id === ids[0])?.vlak || vlak, kijk, ids); }
const kiesBij = (ids) => { const nu = gekozen(); kiesMeer(ids.every((x) => nu.includes(x)) ? nu.filter((x) => !ids.includes(x)) : [...new Set([...nu, ...ids])], S.rv); };
/* een groep van één vorm is geen groep */
const ruimOp = () => { for (const r of S.relief) if (r.groep && eenheid(r).length < 2) delete r.groep; };
const r2 = (v) => Math.round(v * 100) / 100, fijn = (r) => ({ ...r, l: r2(r.l), b: r2(r.b), x: r2(r.x), y: r2(r.y), ...(r.straal ? { straal: r2(r.straal) } : {}), draai: graad(r.draai || 0) });
/* de groep samen wijzigen: l of b = in verhouding groter of kleiner, x en y = verplaatsen, draai = erbij. was = de groep aan het begin van het slepen */
function zetGroep(nieuw, was = groepNu()) {
  const q = vlakNu(); if (!was) return; const m = RELIEFKERN.groepMaat(was), klein = Math.min(1, 2 / Math.min(...was.flatMap((r) => [r.l, r.b]))), s = Math.max(klein, nieuw.l ? nieuw.l / m.l : nieuw.b ? nieuw.b / m.b : 1);
  let u = RELIEFKERN.bewerkGroep(was, { schaal: s, dx: (nieuw.x ?? m.x) - m.x, dy: (nieuw.y ?? m.y) - m.y, draai: nieuw.draai || 0 }); if ("hoog" in nieuw) u = u.map((r) => ({ ...r, hoog: nieuw.hoog }));
  u = RELIEFKERN.begrensGroep(u, q).map(fijn); S.relief = S.relief.map((r) => u.find((x) => x.id === r.id) || r); reken();
  const a = document.activeElement, nu = RELIEFKERN.groepMaat(groepNu()); for (const k of ["l", "b", "x", "y"]) { const e = document.getElementById("v-groep." + k); if (e && e !== a) { e.value = f(nu[k], 2); e.closest(".veld").classList.remove("fout"); } }
}
/* RL5: wordt een vlak kleiner, dan blijven de vormen en groepen erop */
function pasVormen() {
  if (trekt || !S.relief.length) return false; let anders = false; const ver = (a, b) => ["x", "y", "l", "b"].some((k) => Math.abs(a[k] - b[k]) > 0.11);
  for (const q of vlakken()) { const gehad = new Set(); for (const r of opVlak(q.id)) { if (gehad.has(r.id)) continue; const ids = eenheid(r); ids.forEach((x) => gehad.add(x)); const l = S.relief.filter((x) => ids.includes(x.id)), u = l.length > 1 ? RELIEFKERN.begrensGroep(l, q) : [{ ...RELIEFKERN.begrens({ ...r, vast: true }, q), vast: r.vast }]; if (u.some((x, i) => ver(x, l[i]))) { anders = true; S.relief = S.relief.map((x) => { const n = u.find((y) => y.id === x.id); return n ? fijn(n) : x; }); } } } return anders;
}
let teller = 0;
function voegToe(v) {
  const q = vlakNu(); if (!q) return toast(t("r_klein")); const op = opVlak(q.id), ruim = Math.min(q.l - 2 * RELIEFKERN.randVan(q.l), q.b - 2 * RELIEFKERN.randVan(q.b)); let groot = ruim * (ruim < 40 ? 0.85 : 0.6); if (op.length) groot = Math.max(Math.min(8, ruim), Math.min(...op.map((r) => Math.min(r.l, r.b))) * 0.42);
  const plat = v.vorm === "rechthoek" || v.vorm === "afgerond" ? { l: groot, b: groot * 0.7 } : maatVan(v, groot), nieuw = { id: Date.now() * 10 + (teller++ % 10), vlak: q.id, x: 0, y: 0, draai: 0, vast: v.vorm === "svg", ...(S.reliefHoog && q.hoog ? { hoog: true } : {}), ...(v.vorm === "ster" ? { diep: Math.round((1 - v.binnen) * 100) } : {}), ...(v.vorm === "veelhoek" || v.vorm === "ster" ? { straal: 0 } : {}), ...v, l: r1(plat.l), b: r1(plat.b) };
  klok = 0; S.relief.push(netjes(RELIEFKERN.begrens(nieuw, q))); S.rs = nieuw.id; S.rm = []; S.rv = q.id; S.sel = "relief"; if (penseel) pak(null); kijkNaar(q); eig(); flits = 0;
}
const netjes = (r) => ({ ...r, l: r1(r.l), b: r1(r.b), x: r1(r.x), y: r1(r.y) });
/* wijzig de gekozen vorm; bij een vaste verhouding volgt de andere maat. De vorm blijft altijd op de plaat */
function zetVorm(nieuw) {
  const r = vormNu(), q = vlakNu(); if (!r) return; const u = { ...r, ...nieuw }; if (r.vast) { if ("l" in nieuw && !("b" in nieuw)) u.b = r.b * nieuw.l / r.l; if ("b" in nieuw && !("l" in nieuw)) u.l = r.l * nieuw.b / r.b; }
  if ("diep" in nieuw) u.binnen = 1 - nieuw.diep / 100; if ("hoeken" in nieuw) u.hoeken = Math.round(nieuw.hoeken); S.relief[S.relief.indexOf(r)] = netjes(RELIEFKERN.begrens(u, q)); reken();
  const a = document.activeElement, i = S.relief.findIndex((x) => x.id === r.id); for (const k of ["l", "b", "x", "y", "draai"]) { const e = document.getElementById(`v-relief.${i}.${k}`); if (e && e !== a) { e.value = f(S.relief[i][k] || 0, 2); e.closest(".veld").classList.remove("fout"); } } const k = $(".vormlijst .nu small"); if (k) k.textContent = `${f(S.relief[i].l)} × ${f(S.relief[i].b)} mm${r.hoog ? ` · ${t("r_hoogv").toLowerCase()}` : ""}`;
}
function wegVorm(...ids) { klok = 0; S.relief = S.relief.filter((r) => !ids.includes(r.id)); ruimOp(); if (ids.includes(S.rs) || S.rm.some((x) => ids.includes(x))) { const l = eenheid(opVlak(vlakNu()?.id).at(-1)); S.rs = l.length === 1 ? l[0] : 0; S.rm = l.length > 1 ? l : []; } eig(); }
function kiesVorm(id, vlak, kijk, meer = []) { const r = S.relief.find((x) => x.id === id); S.rs = id; S.rm = meer; S.rv = r?.vlak || vlak; S.sel = "relief"; if (!S.open.includes("relief")) S.open.push("relief"); if (kijk) kijkNaar(vlakNu()); eig(); $("details[data-g=relief]")?.scrollIntoView({ block: "nearest" }); }
/* draai het model zo dat het vlak te zien is, en open of sluit de doos */
function kijkNaar(q) {
  if (!q) return; const zicht = q.waar === "boek" ? q.zijde : q.in_ || q.code === "K3" || q.code === "P3" ? "voor" : q.code === "K2" || q.code === "S1" ? "rug" : q.code === "S2" ? "rechts" : /^F/.test(q.code) ? "voor" : "achter"; doel = { ...ZICHT[zicht], zoom: 1 };
  const naar = S.blik === "boek" ? 0 : q.waar === "boek" ? (q.zijde === "voor" ? 1 : p.doos) : q.in_ ? 1 : 0; if (S.blik !== "boek") { if (stil()) zetStand("doos", naar); else speelt.doos = Math.abs(p.doos - naar) < 0.01 ? 0 : naar ? 1 : -1; } else for (const k of ["voor", "achter"]) if (p[k]) stil() ? zetStand(k, 0) : (speelt[k] = -1); ververs();
}
/* een punt van het vlak (x, y vanaf het midden van het veld) op het model, in de stand van nu */
function plekOp(q, x, y, uit = 0.3) { if (q.waar === "doos") return doos.punt(q.q, x, y, uit); const v = boek.ops[q.zijde](q.v.mid + x * q.v.kant); return [v.x + v.nx * uit, q.v.y + y, v.z + v.nz * uit]; }
function reliefPijlen() {
  const q = vlakNu(), r = S.sel === "relief" && !penseel && boek?.ops && doelNu(); if (!r || !q || (q.waar === "boek" ? !boek.g.visible : !doos.g.visible)) return [];
  const a = (r.draai || 0) * Math.PI / 180, ex = [Math.cos(a), Math.sin(a)], ey = [-Math.sin(a), Math.cos(a)], w = r.l / 2, h = r.b / 2, d = Math.hypot(w, h), P = (x, y, u) => plekOp(q, x, y, u), C = [r.x, r.y], min = (A, B) => A.map((v, i) => v - B[i]), n = min(P(...C, 1), P(...C, 0));
  const maak = (id, v, kx, ky, tekst) => { const p0 = [C[0] + ex[0] * kx + ey[0] * ky, C[1] + ex[1] * kx + ey[1] * ky], l = Math.hypot(kx, ky) || 1, u = [(ex[0] * kx + ey[0] * ky) / l, (ex[1] * kx + ey[1] * ky) / l]; return { k: "r." + id, v, tekst, n, plek: P(...p0), r: min(P(p0[0] + u[0], p0[1] + u[1]), P(...p0)) }; };
  return [maak("l", r.l, w, 0, `${f(r.l)} mm`), maak("b", r.b, 0, h, `${f(r.b)} mm`), maak("s", d, w, h, `${f(r.l)} × ${f(r.b)}`), { k: "r.plek", v: 0, n, tekst: "", plek: P(...C), r: min(P(C[0] + 1, C[1]), P(...C)), r2: min(P(C[0], C[1] + 1), P(...C)) }];
}
/* omtrek van de gekozen vorm, als stippellijn op het model */
function reliefRand() { const q = vlakNu(), r = S.sel === "relief" && !penseel && doelNu(); if (!r || !boek?.ops || $("[data-trek^='r.']")?.hidden !== false) return ""; const a = (r.draai || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return `<polygon class="rand" points="${[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => { const x = i * r.l / 2, y = j * r.b / 2; return tn.punt(plekOp(q, r.x + x * c - y * s, r.y + x * s + y * c)).slice(0, 2).map(r1).join(); }).join(" ")}"/>`; }
/* welk vlak en welke vorm ligt onder de muis? */
function raakRelief() {
  const h = tn.raak; if (!h) return null; const o = h.object.userData, lp = h.object.worldToLocal(h.point.clone()); let id, x, y;
  if (o.vlak) { const k = doos.kaders.get(o.vlak), d = [0, 1, 2].map((i) => lp.getComponent(i) - k.midden[i]); id = o.vlak; x = d[0] * k.rechts[0] + d[1] * k.rechts[1] + d[2] * k.rechts[2]; y = d[0] * k.boven[0] + d[1] * k.boven[1] + d[2] * k.boven[2]; }
  else if (["voor", "achter", "strook", "hoek"].includes(o.deel) && h.uv) { const zijde = h.uv.x < 0 ? "achter" : "voor", s = Math.abs(h.uv.x), v = Boek.velden(S, m).find((w) => w.zijde === zijde && s >= w.a && s <= w.e); if (!v) return null; id = v.id; x = (s - v.mid) * v.kant; y = h.uv.y - v.y; } else return null;
  if (!vlakken().some((q) => q.id === id)) return null; const r = opVlak(id).filter((r) => { const o = RELIEFKERN.omtrek(r); return x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1; }).sort((a, b) => a.l * a.b - b.l * b.b)[0]; return { vlak: id, r };
}
async function laadSvg(l) {
  let goed = 0, nieuw = null; for (const b of l) {
    const u = RELIEFKERN.leesReliefTekst(await b.text()); if (!u.ok) { toast(`${b.name}: ${t("w_" + u.weigering.reden)}`); continue; }
    const v = { naam: b.name.replace(/\.svg$/i, "").slice(0, 80), paden: u.paden, l: u.l, b: u.b }; S.vormen = S.vormen.filter((q) => q.naam !== v.naam); S.vormen.push(v); nieuw = v; goed++; toast(u.overgeslagen ? `${v.naam}. ${t("w_over")}: ${u.overgeslagen}` : `${t("geladen")}: ${v.naam}`);
  } if (!nieuw) return; if (!S.open.includes("relief")) S.open.push("relief"); voegToe({ vorm: "svg", naam: nieuw.naam, paden: nieuw.paden, l: nieuw.l, b: nieuw.b });   // meer bestanden: alle in de lijst, de laatste op het vlak
}
/* het reliëf per plaat voor de export: contouren vanaf het midden van de plaat, van buiten gezien */
function reliefUit() {
  return vlakkenAlle().flatMap((q) => {
    const l = opVlak(q.id); if (!l.length) return []; const d = RELIEFKERN.verdeel(l), op = (c) => c.map((p) => p.map(([x, y]) => [x + q.plaat.dx, y])), alle = op([...d.laag, ...d.hoog]), basis = { id: q.id, waar: q.waar, naam: q.naam, code: q.code || "", plaat: { l: r1(q.plaat.l), b: r1(q.plaat.b) }, dikte: q.dikte, alle };
    return [["laag", Math.min(S.reliefLaag, q.dikte - 0.5)], ["hoog", S.reliefLaag]].filter(([k]) => d[k].length).map(([k, laag]) => { const c = op(d[k]), e = RELIEFKERN.eilanden(c); return { ...basis, hoog: k === "hoog", laag, c, eilanden: e, stukken: c.length - e, naam: k === "hoog" ? `${q.naam}, ${t("r_hoogv").toLowerCase()}` : q.naam }; });
  }).sort((a, b) => (a.waar === "doos") - (b.waar === "doos"));
}
function vlakkenAlle() { const b = S.blik; try { S.blik = S.doosAan && DM ? "samen" : "boek"; return vlakken(); } finally { S.blik = b; } }
const meldRelief = () => { const uit = new Set(); for (const q of vlakken()) { const l = opVlak(q.id); if (!l.length) continue; const d = RELIEFKERN.verdeel(l), ander = q.waar === "doos" && vlakken().some((w) => w.code === q.code && w.id !== q.id && opVlak(w.id).some((r) => !r.hoog)); for (const k of RELIEFKERN.controleer(d.laag, q.dikte, S.reliefLaag * (ander ? 2 : 1), ander ? undefined : (q.waar === "doos" ? doos : boek)?.diepst?.[q.id], d.hoog)) uit.add("f_" + k); } return [...uit]; };
function boekEigenschappen() {
  const g = LADE.garens().find((q) => q.id === S.garen) || LADE.garens()[0];
  return `<div class="boek"><h2>${ic("ontwerpen")}${t("boek")}</h2><div class="mt" title="${t("rugtip")}">${ic("b-y")}<span>${t("rug")}</span><span class="vast">${ic("slot")}<span id="rugmaat"></span><em>mm</em></span></div>${mt("W", "b-x", 30, 400)}${mt("T", "b-dikte", 1, 60)}</div>
  ${`<details data-g="omslag" ${S.open.includes("omslag") ? "open" : ""}><summary>${t("omslag")}<span class="sam" id="sam-omslag"></span></summary>${["voor", "achter"].map((q) => `<div class="kant" role="group" aria-label="${t(q === "voor" ? "sv" : "sa")}"><h3>${t(q === "voor" ? "sv" : "sa")}</h3><div class="types${q === "achter" ? " om" : ""}">${["geen", "enkel", "notebook"].map((k) => `<button data-soort="${k}" data-kant="${q}" aria-pressed="${S.sch[q].soort === k}">${DOORSNEDE[k]}${t("s_" + k)}</button>`).join("")}</div>${S.sch[q].soort === "geen" ? "" : `<div class="rijen">${getal(`sch.${q}.k`, t("kneep"), 2, 20)}${getal(`sch.${q}.strip`, t("strip"), 0, 120, 0)}</div>`}</div>`).join("")}<div class="rijen"><p class="hint" id="breder" hidden></p>${getal("c", t("bord"), 0.5, 4)}${getal("o", t("overstek"), 0, 10)}</div></details>`}
  ${groep("voor", stofrij("voor"))}
  ${groep("achter", `<label class="rij" for="v-achterZelfde"><span>${t("zelfde")}</span><input type="checkbox" id="v-achterZelfde" data-vink="achterZelfde" ${S.achterZelfde ? "checked" : ""}></label>${S.achterZelfde ? "" : stofrij("achter")}`)}
  ${groep("strook", stofrij("strook") + getal("strookb.voor", t("bv"), 0, 300, 0) + getal("strookb.achter", t("ba"), 0, 300, 0), true)}
  ${groep("kado", stofrij("kado") + getal("kL", t("kL"), 5, 120) + getal("kD", t("kD"), 5, 120) + '<div id="net"></div>', true)}
  ${groep("hoek", stofrij("hoek") + getal("hoekm", t("hoekm"), 5, 90), true)}
  ${groep("garen", `<div class="stof"><button class="staal" data-staal="garen" style="background-image:url(${g.beeld});background-size:44px auto" title="${t("neem")}" aria-label="${t("neem")}: ${t("garen")}"></button><span>${esc(g.naam)}<small>${esc(g.id)} · ${t("bron")} ${esc(g.bron)}</small></span></div><label class="rij" for="v-verborgen" title="${t("verbtip")}"><span>${t("verborgen")}</span><input type="checkbox" id="v-verborgen" data-vink="verborgen" ${S.verborgen ? "checked" : ""}></label>${getal("d", t("draadd"), 0, 3, 0)}<table class="maattabel"><tr><td>${t("draadd")} (${t("bron").toLowerCase()})</td><td>${f(g.dikte, 2)} mm</td></tr><tr><td>${t("twijn")}</td><td>${g.twijn === "vlecht" ? t("vlecht") : `${g.twijn}, ${f(g.twijnhoek)}°`}</td></tr><tr><td>${t("lengte")}</td><td id="draadlengte"></td></tr></table>`)}
  ${groep("schut", stofrij("schut"))}
  ${groep("blok", `<div class="rij"><span>${t("bladkleur")}</span><span class="stalen">${["#ffffff", "#f3ecdc", "#e2d2b0"].map((c) => `<button class="staal" data-blok="${c}" aria-pressed="${S.blok === c}" aria-label="${c}" style="background:${c}"></button>`).join("")}</span></div>`)}
  ${groep("berekend", '<table class="maattabel" id="tabel"></table>')}`;
}
const net = (G) => `<svg class="net" viewBox="-6 -4 ${G.W + 12} ${G.H + 8}"><polygon class="s" points="${G.P.map((q) => q.join(",")).join(" ")}"/>${G.vouw.map((v) => `<line class="v" x1="${v[0]}" y1="${v[1]}" x2="${v[2]}" y2="${v[3]}"/>`).join("")}</svg><p class="hint">${t("uitslag")}: ${f(G.W)} × ${f(G.H)} mm. ${t("aantal")}.</p>`;

// ============================================================ papierlade (links): het palet van het penseel
/* de papieren van dit ontwerp, in vaste volgorde: toets 1 tot en met 9; 0 = gum (PS4) */
function gebruikt() {
  const l = S.blik === "doos" ? [] : ["voor", ...(S.achterZelfde ? [] : ["achter"]), ...AAN.filter((k) => S[k]), "schut"].map((k) => S.mat[k].id); if (S.blik !== "boek" && DM) l.push(...DM.D.vlakken.map((v) => v.papier).filter(Boolean)); return [...new Set(l)].slice(0, 9);
}
function ladeInhoud() {
  const g = filter === "garen", z = zoek.toLowerCase(), pak = (soort, id) => penseel?.soort === soort && penseel.id === id;
  $("#ladekop").innerHTML = `<h2>${ic(g ? "rope" : "papier")}${g ? t("garen") : t("lade")}</h2><p>${t("inontwerp")}</p><div class="palet" role="toolbar" aria-label="${t("inontwerp")}">${gebruikt().map((id, i) => `<button data-stof="${esc(id)}" aria-pressed="${pak("stof", id)}" title="${esc(LADE.vind(id)?.naam || id)} (${i + 1})" aria-label="${esc(LADE.vind(id)?.naam || id)}" style="background-image:url(${esc(LADE.klein(id) || "")})"></button>`).join("")}<button data-gum aria-pressed="${penseel?.soort === "gum"}" title="${t("gum")} (0)" aria-label="${t("gum")}">${ic("eraser")}</button></div>`;
  $(".lade .zoek").hidden = g; $$("#ladechips button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.filter === filter));
  if (g) { $("#stapel").innerHTML = LADE.garens().map((q) => `<button class="stuk breed" data-garen="${esc(q.id)}" aria-pressed="${pak("garen", q.id)}"><i style="background-image:url(${esc(q.beeld)})"></i><span>${esc(q.naam)}<small>${f(q.dikte, 2)} mm · ${esc(q.twijn === "vlecht" ? t("vlecht") : q.twijn)}</small></span></button>`).join(""); return; }
  const l = LADE.lijst.filter((q) => (filter === "alles" || q.soort === filter) && (!z || (q.naam + " " + q.groep + " " + q.id).toLowerCase().includes(z))), per = new Map(); for (const q of l) { if (!per.has(q.groep)) per.set(q.groep, []); per.get(q.groep).push(q); }
  const vol = ["Linnen"], sleutels = [...per.keys()].sort((a, b) => vol.includes(b) - vol.includes(a));
  $("#stapel").innerHTML = l.length ? sleutels.map((n) => `<h3>${esc(n)}</h3>` + per.get(n).map((q) => `<button class="stuk" draggable="true" data-stof="${esc(q.id)}" title="${esc(q.naam)}" aria-label="${esc(q.naam)}" aria-pressed="${pak("stof", q.id)}"><img loading="lazy" alt="" draggable="false" src="${esc(LADE.klein(q.id) || "")}"></button>`).join("")).join("") : `<p class="leeg">${t("niets")}</p>`;
}

// ============================================================ penseel (zoals PS4 en PS5 van Boxbuilder)
const naamVan = (k) => (k?.startsWith("d:") ? DM?.D.vlakken.find((v) => "d:" + v.id === k)?.naam || "" : k ? t(k) : "");
function pak(nieuw) { // hetzelfde papier nog een keer = penseel weg
  penseel = nieuw && penseel && nieuw.soort === penseel.soort && nieuw.id === penseel.id ? null : nieuw; boven = null; toonPenseel(); ladeInhoud(); vraag(); if (penseel && telefoon()) $("#lade").classList.add("toe");
}
function toonPenseel() {
  const e = $("#penseel"); document.body.classList.toggle("penseel", !!penseel); document.body.classList.toggle("gum", penseel?.soort === "gum"); if (!e) return; e.hidden = !penseel; if (!penseel) return;
  const q = penseel.soort === "garen" ? LADE.garens().find((x) => x.id === penseel.id) : LADE.vind(penseel.id), b = penseel.soort === "garen" ? q?.beeld : LADE.klein(penseel.id);
  e.innerHTML = `${penseel.soort === "gum" ? ic("eraser") : `<i style="background-image:url(${esc(b || "")})"></i>`}<span><b>${esc(penseel.soort === "gum" ? t("gum") : q?.naam || penseel.id)}</b><small id="penseeldeel">${t("klikdeel")}</small></span><button class="knop" data-weg title="${t("weg")}" aria-label="${t("weg")}">${ic("sluiten")}</button>`;
}
/* het papier dat nu op een deel ligt */
function opDeel(k) { if (k === "garen") return { soort: "garen", id: S.garen }; if (k.startsWith("d:")) { const v = DM?.D.vlakken.find((q) => "d:" + q.id === k); return v?.papier ? { soort: "stof", id: v.papier } : null; } return S.mat[k] ? { soort: "stof", id: S.mat[k === "achter" && S.achterZelfde ? "voor" : k].id } : null; }
function verf(k) {
  if (!penseel || !k) return; const { soort, id } = penseel, nee = (s) => toast(t(s));
  if (k.startsWith("d:")) {
    const v = DM?.D.vlakken.find((q) => "d:" + q.id === k); if (!v) return; if (soort === "garen") return nee("nietgaren");
    if (v.linnen && (soort === "gum" || LADE.vind(id)?.soort !== "linnen")) return nee("alleenlinnen");
    S.doos.lagen[v.id] = soort === "gum" ? null : { id, draai: v.draai || 0 };
  } else if (soort === "garen") S.garen = id;
  else if (k === "garen") return nee("nietgaren"); else if (k === "blok") return nee("nietblok");
  else if (soort === "gum") { if (!AAN.includes(k)) return nee("nietgum"); S[k] = false; }
  else { if (k === "achter" && S.achterZelfde) { S.achterZelfde = false; S.mat.achter = kopie(S.mat.voor); } S.mat[k].id = id; if (AAN.includes(k)) S[k] = true; }
  klok = 0; S.sel = soort === "garen" ? "garen" : k; boven = null; eig(); ladeInhoud(); flits = performance.now() + 500; vraag();
}

// ============================================================ scherm
function scherm() {
  document.documentElement.lang = S.taal; document.documentElement.dataset.thema = S.thema; if (S.blik === "doos" && filter === "garen") filter = "alles"; kiesPatroon(S.patroon, S.maat);
  const oud = $("#c3d"), schuif = $(".eig")?.scrollTop || 0;
  const q = patronen.find((x) => x.name === S.patroon);
  $("#app").innerHTML = menubalk() + `<main class="studio">
  <div class="werkbalk"><button class="knop ladeknop" data-doe="lade" title="${t("lade")}" aria-label="${t("lade")}">${ic("papier")}</button>
    <div class="kiesmodel"><button data-menu aria-expanded="false" title="${t("steek")}">${ic("patterns")}${esc(q.title || q.name)} · ${S.maat}${PIJL}</button><div class="lijstje" hidden><label class="zoek">${ic("zoeken")}<input id="zoekpat" type="search" placeholder="${t("zoekpat")}" aria-label="${t("zoekpat")}"></label>${patroonLijst()}<hr>${regel("opensteek", "map", t("opensteek"))}${regel("patmap", "patterns", t("patmap"))}</div></div>
    <span class="streep"></span><div class="groep blik" role="group" aria-label="${t("weergave")}">${BLIKKEN.map(([k, n]) => `<button data-blik="${k}" aria-pressed="${S.blik === k}" title="${t(n)}">${BLIKBEELD[k]}<span>${t(n)}</span></button>`).join("")}</div><button class="gewoon reliefknop" data-doe="relief" title="${t("relief")}">${RELIEFBEELD}<span>${t("relief")}</span></button><span class="streep"></span><div class="groep aanz">${[["voor", "omslag"], ["rug", "b-dikte"], ["achter", "achterkant"], ["boven", "bovenaanzicht"]].map(([k, i]) => `<button data-zicht="${k}" title="${t("v_" + k)}">${ic(i)}<span>${t("v_" + k)}</span></button>`).join("")}</div>
    <button class="knop" data-doe="passend" title="${t("passend")} (Ctrl+0)" aria-label="${t("passend")}">${ic("fit_to_frame")}</button><button class="knop" data-doe="maten" aria-pressed="${S.maten}" title="${t("maten")} (M)" aria-label="${t("maten")}">${ic("maten-tonen")}</button><button class="knop" data-doe="raster" aria-pressed="${S.raster}" title="${t("raster")}" aria-label="${t("raster")}">${ic("raster")}</button>
    <span class="vul"></span><button class="knop" data-doe="ongedaan" title="${t("ongedaan")}" aria-label="${t("ongedaan")}">${ic("undo")}</button><button class="knop" data-doe="opnieuw" title="${t("opnieuw")}" aria-label="${t("opnieuw")}">${ic("redo")}</button>${S.blik === "doos" ? `<button class="primair" data-doe="doosopslaan">${ic("save")}<span>${t("doosknop")}</span></button>` : `<button class="primair" data-doe="uitvoer">${ic("export")}<span>${t("uitvoer")}</span></button>`}</div>
  <aside class="lade toe" id="lade"><div class="kop" id="ladekop"></div><label class="zoek">${ic("zoeken")}<input id="zoek" type="search" placeholder="${t("zoek")}" aria-label="${t("zoek")}" value="${esc(zoek)}"></label><div class="chips" id="ladechips">${["alles", "papier", "linnen", "origami", ...(S.blik === "doos" ? [] : ["garen"])].map((k) => `<button data-filter="${k}">${t(k)}</button>`).join("")}</div><div class="stapel" id="stapel"></div></aside>
  <section class="doek" id="doek">${LOGO}<svg class="maatlaag" id="maatlaag" aria-hidden="true"></svg>
    <div class="trek" id="trek"></div><div class="penseelkaart" id="penseel" role="status" hidden></div>
    <div class="speler" id="speler">${RAILS.map((q) => `<div class="rail" data-rail="${q}"><button class="knop" data-speel="${q}"></button><span>${t(q === "doos" ? "doos" : "v_" + q)}</span><div class="baan"><input type="range" data-stand="${q}" min="0" max="1" step="0.002" aria-label="${t("stand")}: ${t(q)}"></div><b></b></div>`).join("")}</div></section>
  <aside class="eig" id="eig"></aside>
  <footer class="status"><span id="st-let" class="let"></span><span id="st-pat"></span><span class="leg" id="st-lade"></span></footer></main>`;
  const d = oud || Object.assign(document.createElement("canvas"), { id: "c3d" }); d.setAttribute("aria-label", "3D"); $("#maatlaag").before(d);
  if (!oud) { try { tn = new TONEEL.Toneel(d); } catch { $("#doek").insertAdjacentHTML("beforeend", `<p class="wacht">${t("geen3d")}</p>`); } if (tn) { boek = new Boek(tn); boek.herteken = vraag; doos = new Doos(tn, boek); doos.herteken = vraag; bediening(d); LADE.max = tn.gl.capabilities.maxTextureSize; } }
  if (tn) { tn.raster.material.color.copy(TONEEL.themaKleur("raster")); tn.metRaster = S.raster; tn.grond.material.opacity = S.thema === "donker" ? 0.42 : 0.2; }
  rekenBoek(); rekenDoos(); if (pasVormen()) { rekenBoek(); rekenDoos(); } $("#eig").innerHTML = eigenschappen(); $("#eig").scrollTop = schuif; ladeInhoud(); toonPenseel(); reken(true); new ResizeObserver(vraag).observe($("#doek"));
}
const garenNu = () => LADE.garens().find((q) => q.id === S.garen) || LADE.garens()[0];
function rekenBoek() { inst.hidden_knot = S.verborgen; if (boek) { boek.p = p; boek.grof = !!trekt; boek.bouw(S, inst); m = boek.m; } else m = Boek.maten(S, inst, garenNu()); }
/* de doos volgt het boek: andere maat of ander papier van het boek = een nieuw ontwerp */
let kern = null; const laadKern = () => (kern ??= new Promise((ja, nee) => { const s = document.createElement("script"); s.src = "kern-doos.js"; s.onload = ja; s.onerror = nee; document.head.append(s); }));
function rekenDoos() {
  if (S.blik === "boek" || !boek) return false; if (!window.DOOSKERN) { laadKern().then(scherm, () => { DM = undefined; scherm(); }); return false; }
  const maat = Doos.boekmaat(S, m, boek.mesh.get("garen").geometry), q = patronen.find((x) => x.name === S.patroon), lin = (k) => LADE.vind(S.mat[k].id)?.soort === "linnen", vast = { sier: { id: S.mat.voor.id }, binnen: { id: S.mat.schut.id }, linnen: { id: lin("strook") ? S.mat.strook.id : LADE.lijst.find((x) => x.soort === "linnen")?.id } };
  const in_ = { soort: S.doos.soort, t: S.doos.t, dunne: S.doos.dunne, taal: S.taal, lagen: S.doos.lagen, vast, boek: { patroon: q.name, titel: q.title || q.name, maat: m.H, breedte: S.W, dikte: S.T }, buiten: { hoogte: maat.hoogte, breedte: maat.breedte, dikte: maat.dikte } }, id = JSON.stringify([in_, maat.lo, LADE.bron]); if (id === dmId) return false;
  dmId = id; const oud = DM?.D.vlakken.map((v) => v.id).join(); try { DM = { D: DOOSKERN.maak({ ...in_, regels: LADE.regel }), maat }; doos.bouw(DM.D, maat); } catch (e) { console.error(e); DM = undefined; } return DM?.D.vlakken.map((v) => v.id).join() !== oud || !!DM;
}
function reken(vers) { // de staat is veranderd: model, tabel en meldingen
  const g = garenNu(); if (!vers) { rekenBoek(); let nieuw = rekenDoos(); if (pasVormen()) { rekenBoek(); nieuw = rekenDoos() || nieuw; } if (nieuw) { const act = document.activeElement, a = act?.id, ruw = act?.dataset?.k ? act.value : null; const y = $("#eig").scrollTop; $("#eig").innerHTML = eigenschappen(); $("#eig").scrollTop = y; if (a) { const e = document.getElementById(a); e?.focus(); if (e && ruw !== null) e.value = ruw; if (e?.setSelectionRange && e.type !== "checkbox" && e.type !== "range") e.setSelectionRange(99, 99); } } }
  if (DM && doos.kaders) doos.relief(S, !!trekt);
  if (boek) { boek.g.visible = S.blik !== "doos" && !(S.blik === "samen" && S.sel === "relief" && /^(clamshell\/A1|chitsu\/P2\/2)/.test(vlakNu()?.id || "")); /* het boek ligt op dit vlak */ doos.g.visible = S.blik !== "boek" && !!DM; }
  const zet = (id, v) => { const e = $("#" + id); if (e) e.textContent = v; }; $("#speler").hidden = !RAILS.some(railAan); $$(".rail").forEach((e) => (e.hidden = !railAan(e.dataset.rail)));
  { const n = Math.max(m.extra.voor.erbij || 0, m.extra.achter.erbij || 0), e = $("#breder"); if (e) { e.hidden = !n; e.textContent = n ? t("r_breder").replace("{n}", f(n)) : ""; } } zet("rugmaat", f(m.H)); zet("sam-omslag", `${t("s_" + S.sch.voor.soort)} / ${t("s_" + S.sch.achter.soort)}`);
  for (const k of ["voor", "schut"]) zet("sam-" + k, LADE.vind(S.mat[k].id)?.naam || ""); zet("sam-achter", S.achterZelfde ? "" : LADE.vind(S.mat.achter.id)?.naam || "");
  zet("sam-strook", S.strook ? (m.linnen.voor === m.linnen.achter ? `${f(m.linnen.voor)} mm` : `${f(m.linnen.voor)} / ${f(m.linnen.achter)}`) : ""); zet("sam-kado", S.kado ? `${f(S.kL)} × ${f(S.kD)} mm` : ""); zet("sam-hoek", S.hoek ? f(m.hoek) + " mm" : ""); zet("sam-garen", f(m.d, 2) + " mm");
  if (boek) zet("draadlengte", f(boek.draad.lengte / 1000, 2) + " m");
  const G = KADOGIRE.uitslag({ ...KADOGIRE.STD, t: S.T, L: S.kL, D: S.kD }); if ($("#net")) $("#net").innerHTML = net(G);
  const hoog = m.y1 - m.y0, r = [];
  for (const q of ["voor", "achter"]) { const K = m.keten[q], n = K.filter((d) => d.kneep).length; r.push([`<b>${t(q)}</b>`, ""], ...K.filter((d) => !d.kneep).map((d) => [t("d_" + d.naam), `${f(d.b - d.a)} × ${f(hoog)} mm`])); if (n) r.push([t("kneep"), `${n} × ${f(m.k[q])} mm`]); if (S.strook) r.push([t("strookb"), `${f(m.linnen[q])} mm`]); }
  if (S.kado) r.push([`<b>${t("uitslag")}</b>`, `${f(G.W)} × ${f(G.H)} mm`]);
  if ($("#tabel")) $("#tabel").innerHTML = r.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join("");
  const let_ = [...m.fout]; if (["voor", "achter"].some((q) => S.sch[q].soort !== "geen" && m.strook[q] < m.e.y_max + 3)) let_.push("strookkort"); if (S.kado && G.T < 3) let_.push("kdun"); if (S.kado && S.kD < 10) let_.push("kkort"); if (S.blik !== "boek") { if (DM === undefined) let_.push("doosfout"); else if (DM?.D.meldingen.length) let_.push("dooste"); } if (S.blik === "doos") let_.splice(0, let_.length, ...let_.filter((q) => q.startsWith("doos"))); let_.push(...meldRelief());
  $("#st-let").innerHTML = let_.length ? ic("waarschuwing") + let_.map(t).join(" · ") : t("goed"); $("#st-let").classList.toggle("let", !!let_.length);
  zet("st-pat", `${Object.keys(inst.holes).length} ${t("gaten")}, ${naaien} ${t("stappen")}`); zet("st-lade", `${t(LADE.bron === "map" ? "bmap" : "bmom")} (${LADE.lijst.length} ${t("materialen")})`);
  onthoud(); ververs();
}
/* een notebook-kant ligt omgeslagen op de andere kant: dan is de andere kant dicht */
function zetStand(q, v) { if (q === "doos") { p.doos = v; return; } const a = q === "voor" ? "achter" : "voor"; p[q] = v; if (v > 0.001 && p[a] && (S.sch[q].soort === "notebook" || S.sch[a].soort === "notebook")) { p[a] = 0; speelt[a] = 0; } }
function ververs() {
  for (const q of RAILS) { if (q !== "doos" && S.sch[q].soort === "geen") p[q] = speelt[q] = 0; const e = $(`[data-rail=${q}]`), b = $("button", e), v = p[q]; $("input", e).value = v; b.innerHTML = ic(speelt[q] ? "pauze" : "afspelen"); b.setAttribute("aria-label", `${t(speelt[q] ? "pauze" : "speel")}: ${t(q)}`); $("b", e).textContent = v < 0.02 ? t("dicht") : q !== "doos" && S.sch[q].soort === "notebook" && v > 0.97 ? t("om") : t("open"); }
  if (boek) { const samen = S.blik === "samen", r = []; boek.stand(samen ? { voor: 0, achter: 0 } : p); boek.p = p; if (S.blik !== "doos") r.push(...boek.randen); if (S.blik !== "boek" && DM) { doos.stand(p.doos); r.push(...doos.randen); } if (r.length) tn.randen = r; } vraag();
}

// ============================================================ tekenen, maten en camera
function vraag() { if (!gevraagd) { gevraagd = true; requestAnimationFrame(teken); } }
let doel = null;
function teken(nu) {
  gevraagd = false; if (!tn || !$("#doek")) return; let door = false;
  if (doel) { const e = 0.16; let ver = 0; for (const k of ["az", "el", "zoom", "flip"]) { let d = doel[k] - tn[k]; if (k === "az") d = ((d + 540) % 360) - 180; tn[k] += stil() ? d : d * e; ver += Math.abs(d); } tn.pan = tn.pan.map((v) => v * (stil() ? 0 : 1 - e)); if (ver < 0.05) { Object.assign(tn, doel); tn.pan = [0, 0]; doel = null; } door = true; }
  for (const q of RAILS) if (speelt[q]) { zetStand(q, klem(p[q] + speelt[q] * (1 / 60) / (q === "doos" || S.sch[q].soort === "notebook" ? 4.2 : 2.4), 0, 1)); if (p[q] <= 0 || p[q] >= 1) speelt[q] = 0; ververs(); door = true; }
  const fl = flits - performance.now(); const L = fl > 0 ? [S.sel, 0.55 * klem(fl / 700, 0, 1)] : [boven, 0.22]; boek.licht(L[0] === "achter" || L[0] !== "voor" ? L[0] : "voor", L[1], TONEEL_ROOD); doos.licht(L[0], L[1], TONEEL_ROOD); if (fl > 0) door = true;
  tn.teken([$("#doek").clientHeight * 0.07, 74, $("#doek").clientWidth * 0.08]); maatlaag(); pijlen(); $("#maatlaag").insertAdjacentHTML("beforeend", reliefRand()); if (door) vraag();
}
let TONEEL_ROOD;
function maatlaag() {
  const l = $("#maatlaag"); if (!S.maten || !m) { l.innerHTML = ""; return; }
  const uit = 9; let z = m.T + m.c, lijnen = [[[m.W, m.y0 - uit, z], [0, m.y0 - uit, z], S.W + (m.o ? m.o : 0)], [[-uit, 0, z], [-uit, m.H, z], m.H], [[-uit * 0.6, m.y0 - 2, 0], [-uit * 0.6, m.y0 - 2, m.T], m.T]];
  if (S.blik !== "boek") { lijnen = []; if (DM && p.doos < 0.02) { const q = doos.randen, a = [0, 1, 2].map((i) => Math.min(...q.map((v) => v[i]))), b = [0, 1, 2].map((i) => Math.max(...q.map((v) => v[i]))), u = DM.D.buiten, clam = S.doos.soort === "clamshell"; lijnen = [[[b[0], a[1] - uit, a[2]], [a[0], a[1] - uit, a[2]], clam ? u.breedte : u.lengte], [[a[0] - uit, a[1], b[2]], [a[0] - uit, b[1], b[2]], clam ? u.lengte : u.breedte], [[b[0] + 2, a[1] - 2, a[2]], [b[0] + 2, a[1] - 2, b[2]], u.hoogte]]; } }
  else if (p.voor < 0.02) for (const d of m.keten.voor) if (d.kneep) lijnen.push([[d.a, m.y1 + uit * 0.7, z], [d.b, m.y1 + uit * 0.7, z], d.b - d.a]);
  l.innerHTML = lijnen.map(([a, b, v]) => { const A = tn.punt(a), B = tn.punt(b), x = (A[0] + B[0]) / 2, y = (A[1] + B[1]) / 2, s = f(v), w = s.length * 8 + 12, ver = Math.hypot(A[0] - B[0], A[1] - B[1]) < w + 8, dx = ver && Math.abs(A[0] - B[0]) < 14 ? -w / 2 - 8 : 0, dy = ver && !dx ? -15 : 0; return `<g><line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/><rect x="${x - w / 2 + dx}" y="${y - 10 + dy}" width="${w}" height="20" rx="2"/><text x="${x + dx}" y="${y + dy}">${s}</text></g>`; }).join("");
}
/* pijlen aan het gekozen deel: slepen wijzigt de maat, per hele mm. k = het veld, plek = punt op het boek, r = richting waarin de maat groeit */
const LIM = { W: [30, 400], T: [1, 60], strookb: [5, 300], strip: [5, 120], kL: [5, 120], kD: [5, 120], hoekm: [5, 90] };
function trekpunten() {
  if (S.sel === "relief") return reliefPijlen();
  if (S.blik !== "boek" || penseel) return []; const uit = [], op = (q, s, y, terug = 1, n = true) => { const v = boek.ops[q](s); return { plek: [v.x + v.nx * 0.4, y, v.z + v.nz * 0.4], r: [v.tx * terug, 0, v.tz * terug], n: n ? [v.nx, 0, v.nz] : null }; }, H = m.H;
  if (S.sel === "strook" && S.strook) for (const q of ["voor", "achter"]) uit.push({ k: `strookb.${q}`, v: m.linnen[q], ...op(q, m.linnen[q], H / 2) });
  if (S.sel === "voor" || S.sel === "achter") { const q = S.sel; uit.push({ k: "W", v: S.W, ...op(q, m.W, H / 2, 1, false) }); if (S.sch[q].soort !== "geen") uit.push({ k: `sch.${q}.strip`, v: m.strook[q], ...op(q, m.strook[q], H * 0.28) }); }
  if (S.sel === "hoek" && S.hoek) for (const q of ["voor", "achter"]) uit.push({ k: "hoekm", v: m.hoek, id: q, ...op(q, m.W - m.hoek, m.y1, -1) });
  if (S.sel === "kado" && S.kado) for (const [id, y, r] of [["kop", H, -1], ["staart", 0, 1]]) uit.push({ k: "kL", id, v: S.kL, plek: [0, y + r * S.kL, m.T / 2], r: [0, r, 0], n: [-1, 0, 0] }, { k: "kD", id, v: S.kD, plek: [S.kD, y, m.T / 2], r: [1, 0, 0], n: [0, -r, 0] });
  if (S.sel === "blok") uit.push({ k: "W", v: S.W, plek: [S.W, H / 2, m.T / 2], r: [1, 0, 0] }, { k: "T", v: S.T, plek: [S.W, H * 0.2, m.T], r: [0, 0, 1] });
  return uit;
}
function pijlen() {
  const h = $("#trek"), l = trekpunten(), ids = l.map((q) => q.k + (q.id || "")).join(); if (h.dataset.ids !== ids && !trekt) { h.dataset.ids = ids; h.innerHTML = l.map((q) => `<button data-trek="${q.k}" role="slider" title="${t(q.r2 ? "r_schuif" : "trek")}">${q.r2 ? '<svg class="schuif" viewBox="0 0 34 34"><path d="M17 2l6 7h-4v6h6v-4l7 6-7 6v-4h-6v6h4l-6 7-6-7h4v-6H9v4l-7-6 7-6v4h6V9h-4z"/></svg>' : '<svg viewBox="0 0 34 24"><path d="M2 8h16V2l14 10-14 10v-6H2z"/></svg>'}<b></b></button>`).join(""); }
  [...h.children].forEach((e, i) => {
    const q = l[i]; if (!q) return; const P = (a) => tn.punt(a), A = P(q.plek), B = P(q.plek.map((v, j) => v + q.r[j] * 10)), dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1e-6;
    let zicht = q.r2 || len > 6 || len > 1 && q.k.startsWith("r."); if (q.n && zicht) { const w = new THREE.Vector3(...q.plek).applyMatrix4(tn.groep.matrixWorld), n = new THREE.Vector3(...q.n).transformDirection(tn.groep.matrixWorld); zicht = n.dot(tn.cam.position.clone().sub(w)) > 0; }
    e.hidden = !zicht && trekt?.e !== e; const uit = q.r2 ? 0 : 22; e.style.transform = `translate(${A[0] + dx / len * uit}px,${A[1] + dy / len * uit}px)`; e.firstChild.style.transform = q.r2 ? "" : `rotate(${Math.atan2(dy, dx)}rad)`;
    e.lastChild.textContent = q.tekst ?? `${f(q.v)} mm`; e.lastChild.hidden = q.tekst === ""; e.setAttribute("aria-valuenow", q.v); e.setAttribute("aria-label", `${t({ W: "breedte", T: "dikte", strookb: "strookb", sch: "strip", hoekm: "hoekm", kL: "kL", kD: "kD", r: { l: "breedte", b: "hoogte", s: "relief", plek: "r_schuif" }[q.k.split(".")[1]] }[q.k.split(".")[0]])}`); e._ = { ...q, ux: dx / len, uy: dy / len, px: len / 10 }; e.classList.toggle("stil", q.k === "r.s"); if (q.r2) { const D = P(q.plek.map((v, j) => v + q.r2[j] * 10)); e._.ax = [dx / 10, dy / 10]; e._.ay = [(D[0] - A[0]) / 10, (D[1] - A[1]) / 10]; }
  });
}
function zetMaat(k, v) { const n = k.split(".").pop(), l = LIM[k.startsWith("strookb") ? "strookb" : n]; v = klem(Math.round(v), ...l); if (v === lees(k)) return; schrijf(k, v); reken(); const i = document.getElementById("v-" + k); if (i) i.value = f(v, 2); }
/* slepen aan een vorm: de tegenoverliggende kant beweegt mee, het midden blijft. Verplaatsen klikt vast op het midden van het vlak */
function sleepVorm(dx, dy) {
  const k = trekt.k.slice(2); trekt.was ??= { ...doelNu() }; const w = trekt.was; let nieuw;
  if (k === "plek") { const [a, b] = trekt.ax, [c, d] = trekt.ay, det = a * d - b * c; if (Math.abs(det) < 1e-3) return; const vast = (v) => (Math.abs(v) < 2 ? 0 : Math.round(v)); nieuw = { x: vast(w.x + (dx * d - dy * c) / det), y: vast(w.y + (a * dy - b * dx) / det) }; }
  else { const mm = (dx * trekt.ux + dy * trekt.uy) / trekt.px; if (k === "s") { const g = Math.max(0.02, (trekt.v + mm) / trekt.v), q = vlakNu(), l = klem(Math.round(w.l * g), 2, q.l); nieuw = { l, b: Math.max(2, w.b * l / w.l) }; } else { const v = klem(Math.round(trekt.v + 2 * mm), 2, k === "l" ? vlakNu().l : vlakNu().b); nieuw = w.vast ? (k === "l" ? { l: v, b: w.b * v / w.l } : { b: v, l: w.l * v / w.b }) : { [k]: v }; } }
  const s = JSON.stringify(nieuw); if (s === trekt.s) return; trekt.s = s; w.groep?.length ? zetGroep(nieuw, w.groep) : zetVorm({ ...w, ...nieuw });
}
document.addEventListener("pointerdown", (e) => { const b = e.target.closest("[data-trek]"); if (!b || e.button) return; e.preventDefault(); b.setPointerCapture(e.pointerId); b.focus(); trekt = { e: b, x: e.clientX, y: e.clientY, ...b._ }; tn.vast = tn.randen; b.classList.add("bezig"); });
document.addEventListener("pointermove", (e) => { if (trekt && trekt.k.startsWith("r.") && e.target.closest?.("[data-trek]") === trekt.e) return sleepVorm(e.clientX - trekt.x, e.clientY - trekt.y); if (trekt && e.pointerId !== undefined && e.target.closest?.("[data-trek]") === trekt.e) zetMaat(trekt.k, trekt.v + ((e.clientX - trekt.x) * trekt.ux + (e.clientY - trekt.y) * trekt.uy) / trekt.px); });
for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, () => { if (!trekt) return; const vorm = trekt.k.startsWith("r."); trekt.e.classList.remove("bezig"); trekt = null; tn.vast = null; klok = 0; if (vorm) return reken(); onthoud(); vraag(); });
const ZICHT = { voor: { az: -104, el: 50, flip: 0 }, rug: { az: -158, el: 24, flip: 0 }, achter: { az: -76, el: 50, flip: 1 }, boven: { az: -90, el: 89.5, flip: 0 }, rechts: { az: -22, el: 24, flip: 0 } };
function kies(k, open = true) {
  if (!DELEN.includes(k) && !k.startsWith("d:")) return; S.sel = k; S.rs = 0; S.rm = []; if (k === "voor" || k === "achter") S.rv = k; if (k === "garen") filter = "garen"; else if (filter === "garen") filter = "alles"; if (open && !S.open.includes(k)) S.open.push(k); bewaar(); $("#v-rv") && (($("details[data-g=relief]").outerHTML = reliefDeel()));
  $$("#eig details").forEach((d) => { d.classList.toggle("gekozen", d.dataset.g === k); if (open && d.dataset.g === k) { d.open = true; d.scrollIntoView({ block: "nearest" }); } }); ladeInhoud(); flits = performance.now() + 700; vraag();
}
const zonder = () => (penseel && penseel.soort !== "garen" ? ["garen"] : []);   // papier ligt onder de draad
function bediening(d) {
  const vingers = new Map(); let q = null, knijp = 0, weg = 0, start = null;
  d.addEventListener("pointerdown", (e) => { d.setPointerCapture(e.pointerId); vingers.set(e.pointerId, e); q = start = [e.clientX, e.clientY]; weg = 0; doel = null; });
  d.addEventListener("pointermove", (e) => {
    if (!vingers.has(e.pointerId)) return; vingers.set(e.pointerId, e);
    if (vingers.size > 1) { const [a, b] = [...vingers.values()], l = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (knijp) tn.zoom = klem(tn.zoom * l / knijp, 0.4, 14); knijp = l; weg = 99; return vraag(); }
    const dx = e.clientX - q[0], dy = e.clientY - q[1]; weg = Math.max(weg, Math.hypot(e.clientX - start[0], e.clientY - start[1]));
    if (e.buttons & 6 || e.shiftKey) { tn.pan[0] -= dx / tn.schaal; tn.pan[1] += dy / tn.schaal; } else { tn.az -= dx * 0.4; tn.el = klem(tn.el + dy * 0.35, -89.5, 89.5); } q = [e.clientX, e.clientY]; vraag();
  });
  for (const n of ["pointerup", "pointercancel"]) d.addEventListener(n, (e) => { const was = vingers.size; vingers.delete(e.pointerId); knijp = 0; const r = [...vingers.values()][0]; if (r) q = [r.clientX, r.clientY]; if (n === "pointerup" && was === 1 && weg < 4 && e.button === 0) { const b = d.getBoundingClientRect(), k = tn.kies(e.clientX - b.left, e.clientY - b.top, zonder()); if (k && penseel) verf(penseel.soort === "garen" && !k.startsWith("d:") ? "garen" : k); else if (k) { const h = raakRelief(); if (h?.r) { const ids = eenheid(h.r); (e.shiftKey || e.ctrlKey || e.metaKey) && S.sel === "relief" && S.rv === h.vlak ? kiesBij(ids) : kiesMeer(ids, h.vlak); } else if (h && S.sel === "relief" && (S.rs || S.rm.length || S.rv !== h.vlak)) kiesVorm(0, h.vlak); else kies(k); } } });
  let muis = null; d.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch" || !penseel) return; if (!muis) requestAnimationFrame(() => { const b = d.getBoundingClientRect(), q = muis; muis = null; if (!penseel || !q) return; let k = tn.kies(q[0] - b.left, q[1] - b.top, zonder()); if (k && penseel.soort === "garen" && !k.startsWith("d:")) k = "garen"; if (k === boven) return; boven = k; const s = $("#penseeldeel"); if (s) s.textContent = k ? naamVan(k) : t("klikdeel"); vraag(); }); muis = [e.clientX, e.clientY]; }); d.addEventListener("pointerleave", () => { if (boven) { boven = null; vraag(); } });
  d.addEventListener("contextmenu", (e) => e.preventDefault());
  d.addEventListener("wheel", (e) => { e.preventDefault(); doel = null; const b = d.getBoundingClientRect(), z0 = tn.zoom, z1 = klem(z0 * Math.exp(-e.deltaY * 0.0012), 0.4, 14), mx = e.clientX - b.left - tn.w / 2, my = e.clientY - b.top - tn.h / 2, k = 1 / tn.schaal * (1 - z0 / z1); tn.zoom = z1; if (z1 > 1) { tn.pan[0] += mx * k; tn.pan[1] -= my * k; } else tn.pan = [0, 0]; vraag(); }, { passive: false });
}

// ============================================================ handelingen
const invoer = (accept, map, meer) => new Promise((ja) => { const i = document.createElement("input"); i.type = "file"; if (accept) i.accept = accept; if (map) i.webkitdirectory = true; i.multiple = !!meer; i.onchange = () => ja([...i.files]); i.click(); });
let toastKlok; function toast(s) { $(".toast")?.remove(); const e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status"); e.textContent = s; document.body.append(e); clearTimeout(toastKlok); toastKlok = setTimeout(() => e.remove(), 4500); }
async function leesPatronen(l, map) {
  let goed = null, nieuw = [];  for (const b of l) { const r = STABKERN.leesPatroon(await b.text()); if (!r.ok) continue; try { const s = STABKERN.sizesOf(r.patroon)[0]; STABKERN.write(STABKERN.expand(r.patroon, s)); } catch { continue; } const i = patronen.findIndex((q) => q.name === r.patroon.name); if (map) nieuw.push(r.patroon); else i < 0 ? patronen.unshift(r.patroon) : (patronen[i] = r.patroon); cacheMini.clear(); goed = r.patroon; }
  if (nieuw.length) { patronen.splice(0, patronen.length, ...nieuw.sort((a, b) => (a.title || a.name).localeCompare(b.title || b.name, "nl", { numeric: true }))); scherm(); return toast(`${t("geladen")}: ${nieuw.length} × ${t("steek").toLowerCase()}`); }
  if (goed) { S.patroon = goed.name; scherm(); toast(`${t("geladen")}: ${goed.title || goed.name}`); } else toast(t("foutbestand"));
}
const doosBestand = () => ({ naam: UITVOER.net(`${DM.D.ontwerp.naam} ${f(m.H)}`) + ".boxbuilder", tekst: metRelief(DOOSKERN.schrijfOntwerp(DM.D.ontwerp)) });
/* RL12: het reliëf staat als eigen veld in het doosbestand, in de assen van Boxbuilder (PR3). Boxbuilder 0.9.14 slaat een onbekend veld over */
function metRelief(tekst) {
  const l = [...doos.kaders.values()].map((q) => { const op = opVlak(q.id); if (!op.length) return null; const a = DOOSKERN.papierAssen(q.n, 0), d = (u, v) => u.reduce((s, x, i) => s + x * v[i], 0), c = d(q.rechts, a.rechts), s = d(q.rechts, a.boven), hoek = Math.round(Math.atan2(s, c) * 180 / Math.PI); return { plaat: q.blok, zijvlak: q.index, laag: S.reliefLaag, vormen: op.map(({ id, vlak, vast, diep, ...v }) => ({ ...v, x: r1(v.x * c - v.y * s), y: r1(v.x * s + v.y * c), draai: graad((v.draai || 0) + hoek) })) }; }).filter(Boolean);
  return l.length ? JSON.stringify({ ...JSON.parse(tekst), relief: l }, null, 2) : tekst;
}
/* boek in doos, boek los of doos los: alleen die keuze is te zien en te bewerken */
function zetBlik(k) {
  const eerst = S.blik === "boek" && k !== "boek"; S.blik = k; if (k !== "boek") S.doosAan = true; if (k === "doos" && !S.sel.startsWith("d:") && S.sel !== "relief") S.sel = "d:kast.buiten"; if (k === "boek" && S.sel.startsWith("d:")) S.sel = "voor"; if (!S.relief.some((r) => r.id === S.rs && (r.vlak.includes("/") ? k !== "boek" : k !== "doos"))) { S.rs = 0; S.rm = []; } if (k === "doos" && penseel?.soort === "garen") penseel = null;
  speelt = { voor: 0, achter: 0, doos: 0 }; if (eerst) { p.doos = stil() ? 1 : 0; speelt.doos = stil() ? 0 : 1; } doel = { az: -104, el: 46, flip: 0, zoom: 1 }; scherm();
}
/* KS2: het keuzemenu "Ontwerp kaft en doos", zoals StabApp het straks opent: twee templatekaarten van Boxbuilder (TK1–TK14), op de maat van dit boek.
   Eén kaart voor de chitsu (model A); B en C staan daarna in KaftCraft */
const KEUS = [["clamshell", "clamshell"], ["chitsu", "chitsuA"]]; let kaarten = [];
async function keuzemenu() {
  await laadKern(); const d = $("#keuze"), q = patronen.find((x) => x.name === S.patroon), maat = Doos.boekmaat(S, m, boek.mesh.get("garen").geometry);
  d.innerHTML = `<header><h2>${ic("box")}${t("ontwerpkd")}</h2><button class="knop" data-keus="dicht" title="${t("sluiten")}" aria-label="${t("sluiten")}">${ic("sluiten")}</button></header><p>${esc(q.title || q.name)}, ${f(m.H)} × ${f(S.W)} × ${f(S.T)} mm. ${t("kiesdoos")}.</p><div class="kaarten">${KEUS.map(([k]) => `<button class="kaart" data-keus="${k}"><canvas aria-hidden="true"></canvas><b>${t("m_" + k)}</b></button>`).join("")}</div>`;
  DOOSKERN.thema.kiesThema(S.thema); d.onclose = () => { kaarten.forEach((c) => c.stop()); kaarten = []; d.innerHTML = ""; }; d.setAttribute("aria-label", t("ontwerpkd")); d.showModal(); d.focus();
  kaarten = KEUS.map(([k, soort]) => { const r = DOOSKERN.maak({ soort, t: S.doos.t, dunne: false, taal: S.taal, lagen: {}, vast: {}, regels: () => null, boek: { patroon: q.name, titel: q.title || q.name, maat: m.H, breedte: S.W, dikte: S.T }, buiten: { hoogte: maat.hoogte, breedte: maat.breedte, dikte: maat.dikte } }).r, b = $(`[data-keus=${k}]`, d), c = new DOOSKERN.Kaart($("canvas", b), DOOSKERN.kaartModel(r)); c.teken(0, 0); for (const e of ["mouseenter", "focus"]) b.addEventListener(e, () => c.speel()); for (const e of ["mouseleave", "blur"]) b.addEventListener(e, () => c.laat()); return c; });
}
document.addEventListener("click", (e) => { const k = e.target.closest?.("[data-keus]")?.dataset.keus, d = $("#keuze"); if (!k && e.target !== d) return; d.close(); const q = KEUS.find((x) => x[0] === k); if (!q) return; klok = 0; S.doos.soort = q[1]; zetBlik("samen"); });
const DOE = {
  ontwerpkd() { keuzemenu(); },
  relief() { S.sel = "relief"; const nu = gekozen(); kiesMeer(nu.length ? nu : eenheid(opVlak(vlakNu()?.id).at(-1)), vlakNu()?.id, true); }, midden() { klok = 0; (groepNu() ? zetGroep : zetVorm)({ x: 0, y: 0 }); }, kwart() { klok = 0; groepNu() ? zetGroep({ draai: -90 }) : zetVorm({ draai: graad((vormNu()?.draai || 0) - 90) }); },
  groepeer() { const ids = gekozen(); if (ids.length < 2) return; klok = 0; const id = Date.now(); for (const r of S.relief) if (ids.includes(r.id)) r.groep = id; ruimOp(); eig(); }, loslaten() { const ids = gekozen(); klok = 0; for (const r of S.relief) if (ids.includes(r.id)) delete r.groep; eig(); }, async laadsvg() { laadSvg(await invoer(".svg,image/svg+xml", false, true)); },
  async opensteek() { leesPatronen(await invoer(".json", false, true)); },
  async koppel() { try { const n = await LADE.koppel(await invoer("", true)); scherm(); toast(`${t("gekoppeld")}: ${n} ${t("materialen")}`); } catch { toast(t("foutlade")); } },
  async patmap() { leesPatronen((await invoer("", true)).filter((b) => /_pattern\.json$/i.test(b.name)), true); },
  uitvoer() { UITVOER.open({ S, inst, m, relief: reliefUit(), taal: S.taal, titel: (patronen.find((x) => x.name === S.patroon) || {}).title || S.patroon, bewaar, doos: S.doosAan && DM ? doosBestand : null }); },
  async doosopslaan() { if (S.blik === "boek") { S.blik = "doos"; S.doosAan = true; } await laadKern(); scherm(); if (!DM) return toast(t("doosfout")); const d = doosBestand(); try { if (window.claude?.use) await UITVOER.bewaarBestand(d.naam.replace(/\.boxbuilder$/, ".zip"), DOOSKERN.zipSync({ [d.naam]: DOOSKERN.strToU8(d.tekst) }), "application/zip"); else await UITVOER.bewaarBestand(d.naam, d.tekst, "application/json"); toast(d.naam); } catch (e) { if (e?.code !== "declined") toast(UITVOER.weigert()); } },
  ...Object.fromEntries(["samen", "boek", "doos"].map((k) => ["blik-" + k, () => zetBlik(k)])),
  async garenerbij() { try { const [b] = await invoer(".js,.json"); await LADE.garenErbij(b); kies("garen"); toast(t("geladen")); } catch { toast(t("foutgaren")); } },
  ongedaan() { terug(verleden, toekomst); }, opnieuw() { terug(toekomst, verleden); }, begin() { S = { ...kopie(STD), taal: S.taal, thema: S.thema }; p = { voor: 0, achter: 0, doos: 0 }; penseel = null; scherm(); },
  maten() { S.maten = !S.maten; scherm(); }, raster() { S.raster = !S.raster; scherm(); }, licht() { S.thema = "licht"; scherm(); }, donker() { S.thema = "donker"; scherm(); }, nl() { S.taal = "nl"; scherm(); }, en() { S.taal = "en"; scherm(); },
  passend() { doel = { az: tn.az, el: tn.el, flip: tn.flip, zoom: 1 }; vraag(); }, lade() { $("#lade").classList.toggle("toe"); },
  over() { const d = $("#over"); d.innerHTML = `<div class="kop">${LOGO}<div><b>${t("naam")}</b><p>mockup, 2-1-2027, ronde 7</p></div></div><p>${S.taal === "en" ? "Click a paper: the brush is on. Then click the parts that get this paper, in 3D or in the panel. Esc drops the brush. Without the brush, a click selects a part. With Relief you press a shape or an SVG into a face; drag the arrows to size it. Drag turns the model, the right button moves it, the wheel zooms." : "Klik op een papier: het penseel is aan. Klik dan op de delen die dit papier krijgen, in 3D of in het zijpaneel. Esc legt het penseel weg. Zonder penseel kiest een klik een deel. Met Reliëf legt u een vorm of een SVG in een vlak; sleep aan de pijlen voor de maat. Slepen draait het model, de rechterknop verschuift, het wiel zoomt."}</p><p style="margin-top:12px"><button class="primair" data-doe="dichtover">${t("sluiten")}</button></p>`; d.showModal(); }, dichtover() { $("#over").close(); },
};
const dicht = () => $$(".lijstje").forEach((l) => { l.hidden = true; l.previousElementSibling?.setAttribute("aria-expanded", "false"); });
function eig() { const y = $("#eig").scrollTop; $("#eig").innerHTML = eigenschappen(); $("#eig").scrollTop = y; reken(); }
document.addEventListener("click", (e) => {
  // penseel aan: een klik op de kop van een deel legt het papier erop; het pijltje opent en sluit het deel
  const kop = penseel && e.target.closest("details[data-verf]>summary"); if (kop && !e.target.closest("input") && e.detail !== 0 && e.clientX - kop.getBoundingClientRect().left > 28) { e.preventDefault(); return verf(kop.parentElement.dataset.verf); }
  const b = e.target.closest("button,.schak"), d = b?.dataset || {}; if (b?.matches("[data-menu]")) { const l = b.nextElementSibling, open = l.hidden; dicht(); l.hidden = !open; b.setAttribute("aria-expanded", open); if (open) l.querySelector("[aria-current=true]")?.scrollIntoView({ block: "nearest" }); return; }
  if (!e.target.closest(".lijstje") || b) dicht(); if (!b) return;
  if (d.doe && DOE[d.doe]) return DOE[d.doe]();
  if (d.patroon) { kiesPatroon(d.patroon, d.maat); return scherm(); }
  if (d.soort) { const q = d.kant; S.sch[q].soort = d.soort; p = { ...p, voor: 0, achter: 0 }; speelt = { voor: 0, achter: 0, doos: 0 }; doel = { ...ZICHT[q], zoom: 1 }; eig(); if (!stil() && d.soort !== "geen") { speelt[q] = 1; ververs(); } return; }
  if (d.vorm) return voegToe({ ...VORMEN.find((q) => q[0] === d.vorm)[1] }); if (d.svg) { const v = svgs()[+d.svg]; return voegToe({ vorm: "svg", naam: v.naam, paden: v.paden, l: v.l, b: v.b }); }
  if (d.hoog) { klok = 0; S.reliefHoog = d.hoog === "1"; (groepNu() ? zetGroep : zetVorm)({ hoog: S.reliefHoog }); return eig(); }
  if (d.kiesgroep) return kiesMeer(S.relief.filter((r) => r.groep === +d.kiesgroep).map((r) => r.id), null, true); if (d.weggroep) return wegVorm(...S.relief.filter((r) => r.groep === +d.weggroep).map((r) => r.id));
  if (d.kiesvorm) return kiesVorm(+d.kiesvorm, null, true); if (d.wegvorm) return wegVorm(+d.wegvorm); if (d.wegsvg) { S.vormen.splice(+d.wegsvg, 1); return eig(); }
  if (d.zicht) { doel = { ...ZICHT[d.zicht], zoom: 1 }; return vraag(); }
  if (d.blik) return zetBlik(d.blik);
  if (d.staal) return penseel ? verf(d.staal) : pak(opDeel(d.staal));
  if (d.gum !== undefined) return pak({ soort: "gum" }); if (d.weg !== undefined) return pak(null);
  if (d.model) { S.doos.soort = d.model; if (S.sel.startsWith("d:")) S.sel = "d:kast.buiten"; klok = 0; return scherm(); }
  if (d.volg) { delete S.doos.lagen[d.volg]; return eig(); }
  if (d.draaidoos) { const v = DM.D.vlakken.find((q) => q.id === d.draaidoos); S.doos.lagen[v.id] = { id: v.papier, draai: (v.draai + 90) % 360 }; return eig(); }
  if (d.draai) { S.mat[d.draai].draai = (S.mat[d.draai].draai + 90) % 360; return eig(); }
  if (d.stof) return pak({ soort: "stof", id: d.stof });
  if (d.garen) return pak({ soort: "garen", id: d.garen });
  if (d.blok) { S.blok = d.blok; return eig(); }
  if (d.filter) { filter = d.filter; return ladeInhoud(); }
  if (d.speel) { const q = d.speel; if (stil()) zetStand(q, p[q] > 0.5 ? 0 : 1); else speelt[q] = speelt[q] ? 0 : p[q] > 0.5 ? -1 : 1; ververs(); }
});
document.addEventListener("input", (e) => {
  const el = e.target, k = el.dataset.k; if (el.dataset.stand) { speelt[el.dataset.stand] = 0; zetStand(el.dataset.stand, +el.value); return ververs(); } if (el.id === "zoekpat") { const z = el.value.toLowerCase(); $$("[data-patroon]").forEach((b) => (b.hidden = !b.textContent.toLowerCase().includes(z))); return; } if (el.id === "zoek") { zoek = el.value; return ladeInhoud(); }
  if (el.dataset.aan) { S[el.dataset.aan] = el.checked; if (el.checked) kies(el.dataset.aan); return reken(); } if (el.dataset.dunne !== undefined) { S.doos.dunne = el.checked; return reken(); } if (el.dataset.vink === "verborgen") { S.verborgen = el.checked; return reken(); } if (el.dataset.vink) { S[el.dataset.vink] = el.checked; if (!el.checked) S.mat.achter = kopie(S.mat.voor); eig(); return ladeInhoud(); }
  if (el.id === "v-rv") return kiesMeer(eenheid(opVlak(el.value).at(-1)), el.value, true); if (el.dataset.kiesbij) return kiesBij(el.dataset.kiesbij.split(",").map(Number)); if (el.id === "v-rvast") { klok = 0; return zetVorm({ vast: el.checked }); }
  if (k) { const v = parseFloat(el.value.replace(",", ".")), ok = isFinite(v) && v >= +el.dataset.min && v <= +el.dataset.max; el.closest(".veld").classList.toggle("fout", !ok); el.title = ok ? "" : `${t("fout")} ${el.dataset.min} ${t("tot")} ${el.dataset.max} mm`; if (ok && k.startsWith("groep.")) zetGroep({ [k.slice(6)]: v }); else if (ok && k.startsWith("relief.")) zetVorm({ [k.split(".")[2]]: v }); else if (ok) { schrijf(k, v); reken(); } }
});
document.addEventListener("focusout", (e) => { const k = e.target.dataset?.k; if (k && (!k.startsWith("groep.") || groepNu()) && (!k.startsWith("relief.") || S.relief[+k.split(".")[1]])) { e.target.value = f(lees(k), 2); e.target.closest(".veld").classList.remove("fout"); } });
document.addEventListener("toggle", (e) => { const g = e.target.dataset?.g; if (!g) return; S.open = S.open.filter((q) => q !== g); if (e.target.open) S.open.push(g); bewaar(); }, true);
// een papier naar een deel slepen
document.addEventListener("dragstart", (e) => { const b = e.target.closest?.("[data-stof]"); if (b) { sleep = b.dataset.stof; e.dataTransfer.setData("text/plain", sleep); e.dataTransfer.effectAllowed = "copy"; } });
document.addEventListener("dragover", (e) => { if (e.target.closest?.("#doek") || [...(e.dataTransfer?.types || [])].includes("Files")) { e.preventDefault(); $("#doek")?.classList.add("sleep"); } });
document.addEventListener("dragleave", () => $("#doek")?.classList.remove("sleep")); document.addEventListener("dragend", () => { sleep = null; $("#doek")?.classList.remove("sleep"); });
document.addEventListener("drop", (e) => { e.preventDefault(); $("#doek")?.classList.remove("sleep"); if (e.dataTransfer.files.length) { const l = [...e.dataTransfer.files], svg = l.filter((b) => /\.svg$/i.test(b.name)); return svg.length ? laadSvg(svg) : leesPatronen(l); } if (!sleep || !tn || !e.target.closest("#doek")) return; const b = $("#c3d").getBoundingClientRect(), k = tn.kies(e.clientX - b.left, e.clientY - b.top, ["garen"]); if (!k) return; const oud = penseel; penseel = { soort: "stof", id: sleep }; verf(k); penseel = oud; ladeInhoud(); toonPenseel(); });
document.addEventListener("keydown", (e) => {
  const el = e.target; if (el.dataset?.k && (e.key === "ArrowUp" || e.key === "ArrowDown")) { e.preventDefault(); const st = el.dataset.k === "d" ? 0.05 : el.dataset.k === "c" || el.dataset.k === "reliefLaag" ? 0.5 : 1; el.value = f(klem(lees(el.dataset.k) + (e.key === "ArrowUp" ? st : -st), +el.dataset.min, +el.dataset.max), 2); return el.dispatchEvent(new Event("input", { bubbles: true })); }
  if (e.target.dataset?.trek && /^Arrow/.test(e.key)) { e.preventDefault(); const plus = /Up|Right/.test(e.key) ? 1 : -1, v = e.target._, rk = e.target.dataset.trek; if (!rk.startsWith("r.")) return zetMaat(rk, v.v + plus); const w = doelNu(); return (w.groep?.length ? zetGroep : zetVorm)(rk === "r.plek" ? (/Up|Down/.test(e.key) ? { y: w.y + plus } : { x: w.x + plus }) : rk === "r.s" ? { l: w.l + plus, b: w.b * (w.l + plus) / w.l } : { [rk[2]]: v.v + plus }); } if (e.key === "Delete" && S.sel === "relief" && doelNu() && !el.matches?.("input,select")) { e.preventDefault(); return wegVorm(...gekozen()); } if (UITVOER.bezig) { if (e.key === "Escape") UITVOER.sluit(); return; } if (e.key === "Escape") { const open = $$(".lijstje").some((l) => !l.hidden); dicht(); if (!open && penseel) pak(null); return; } if (!e.ctrlKey && !e.metaKey && !e.altKey && /^[0-9]$/.test(e.key) && !el.matches?.("input:not([type=range]):not([type=checkbox]),select")) { const id = gebruikt()[+e.key - 1]; if (e.key === "0") return pak({ soort: "gum" }); if (id) return pak({ soort: "stof", id }); return; } const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), veld = el.matches?.("input,select,button,summary"), d = c ? { o: "opensteek", z: el.matches?.("input:not([type=range]):not([type=checkbox]),select") ? "" : e.shiftKey ? "opnieuw" : "ongedaan", y: "opnieuw", e: "uitvoer", s: "doosopslaan", 0: "passend", g: S.sel === "relief" ? (e.shiftKey ? "loslaten" : "groepeer") : "" }[k] : !veld && k === "m" ? "maten" : "";
  if (d) { e.preventDefault(); DOE[d](); } else if (e.key === " " && !veld) { e.preventDefault(); $(".rail:not([hidden]) button")?.click(); }
});
window.claude?.hot?.snapshot?.(() => ({ S, p }));
Promise.all([LADE.laad(), document.fonts?.ready]).then(() => { const h = window.claude?.hot?.data; if (h?.S) { S = { ...S, ...h.S }; vul(S); p = { ...p, ...h.p }; } TONEEL_ROOD = new THREE.Color("#e34234"); scherm(); window.KAFT = { get S() { return S; }, tn, boek, get p() { return p; }, get m() { return m; }, get inst() { return inst; }, get DM() { return DM; }, get doos() { return doos; }, get penseel() { return penseel; }, doosBestand: () => doosBestand(), verf, pak, kiesMeer, zetGroep, DOE, voegToe, zetVorm, vlakken, laadSvg, reliefUit, kiesVorm, zet: (o, q) => { Object.assign(S, o); vul(S); if (q !== undefined) p = { doos: p.doos, ...(typeof q === "number" ? { voor: q, achter: 0 } : q) }; scherm(); }, uitvoer: () => DOE.uitvoer() }; }).catch((e) => { $("#app").innerHTML = `<p style="padding:20px">De Papierlade laadt niet. Vernieuw de pagina.</p>`; console.error(e); });
}
