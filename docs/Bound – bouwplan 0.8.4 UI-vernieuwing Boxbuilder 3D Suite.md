# Bound – bouwplan 0.8.4: UI-vernieuwing Boxbuilder 3D Suite

4 dec 2026, bijgewerkt 5 dec. Basis: de brainstorm van 4 dec (in het project van de gebruiker; dit plan neemt alles over wat nodig is), "Bound – mockup Boxbuilder 3D Suite, begrippen en animaties (bevindingen).md", de mockup (goedgekeurd 4 dec) en de UI van StabApp Studio (`src/stab/ui/raam/`, gebouwd volgens "Bound – plan UI-vernieuwing StabApp Studio"). Status: **opdracht voor Claude Code**. Versie na deze update: **0.8.4**.

**Bijgewerkt 5 dec:** Clamshell met lade naar Kasten en lades (BB-B7). Nieuwe templatekaart: stil groot, bij hover eerst krimpen, dan openen (BB-B17, hoofdstuk 9). Vleugelkubus opent tot de vleugels plat op de tafel liggen (BB-B18). Het deksel van het Doosje met kraag botst niet meer met de kraag (BB-B19). Versie 0.8.4 (BB-B20). Later op 5 dec: chitsu klapt eerst de buitenste klep uit, dan de binnenste (TK11); bakkentoren D5 eerst het deksel af, dan de toren open (TK12); Vakkenbak, Pennenbak en Veelhoekbak stil bij hover (TK13); meer tijd per stap (TK14).

**Doel:** Boxbuilder 3D Suite krijgt dezelfde UI als StabApp Studio. De twee modules zijn één programma in stijl en bediening. Elke functie van Boxbuilder blijft.

**Mockup in de repo:** `docs/ui-mockup-boxbuilder/index.html` (openen in een browser; three.js komt van een CDN). Schermen: 1–3 hoofdmenu (Templates, Ontwerpen, Papier), 4 Studio met de D2, 5 Export, 6 begrippen, 7 animaties, 8 iconen. De mockup is de referentie voor vorm, maat en gedrag. Waar dit plan en de mockup verschillen, geldt dit plan.

**Iconen in de repo:** de 47 nieuwe iconen staan al in `img/icons/ui/` (4 dec, goedgekeurd). Bron en scripts: `docs/ui-mockup-boxbuilder/scripts/`.

## 0. Besluiten

| # | Besluit |
| --- | --- |
| BB-B1 | Het **hoofdmenu** van Boxbuilder is de Bibliotheek met drie tabs: **Templates, Ontwerpen, Papier**. Grote knoppen met icoon en naam. |
| BB-B2 | **Eigenschappen** staat standaard open, vast rechts, met een schakelaar. Standaard op **Eenvoudig**. |
| BB-B3 | **Maat op het model** (zoals SketchUp en Fusion 360). |
| BB-B4 | **Nieuwe begrippen** in plaats van letters (hoofdstuk 6.6). |
| BB-B5 | **Nieuwe animatie** van de templatekaarten (hoofdstuk 9). |
| BB-B6 | **Dozen: lengte × breedte × hoogte. Kasten en lades** (O3, O4, O5, D2, D6, beide bakkentorens): **breedte × diepte × hoogte**. |
| BB-B7 | **Twee groepen templates:** Dozen (12: doosje met kraag, vakkenbak, pennenbak, scharnierdoos, clamshell, chitsu A/B/C, veelhoekbak, D3, D4, D7) en Kasten en lades (7: clamshell met lade, kabinet, ladekast, D2, molenwiek, beide bakkentorens). |
| BB-B8 | **Geen standaardmaten** onder de naam van een templatekaart. |
| BB-B9 | **Uitslagen en Vellen** als weergave in de Studio én als uitvoer in Export. |
| BB-B10 | **Pipet** ja. **Meten** optioneel (grijs tot het gebouwd is). |
| BB-B11 | **Sneltoetsen gereedschap:** V Kiezen, B Penseel, I Pipet, E Gum, R Papier draaien, P Sluiting, D Deellijn, W Vakken, Q Meten, F Vrij boetseren. |
| BB-B12 | **Slot** van StabApp (`slot`) voor een berekende maat. |
| BB-B13 | **Iconen** goedgekeurd (4 dec), inclusief de 10 uit `img/icons/suite`. |
| BB-B14 | **Export** volgt de vorm van Export in StabApp. |
| BB-B15 | **Materiaalprofielen** komen erin (hoofdstuk 8). |
| BB-B16 | **Ongedaan maken / Opnieuw** komen erin (6.12). |
| BB-B17 | **Templatekaart:** stil groot (het model vult de kaart, zoals de Vakkenbak nu). Bij hover eerst krimpen en verschuiven naar de plek van waaruit het opent, dan de beweging, dan terug groeien. |
| BB-B18 | **Vleugelkubus:** de eindstand van het openen is wanneer de twee buitenste vierkante vlakken van het deksel plat op de tafel liggen (90°), niet 180°. |
| BB-B19 | **Doosje met kraag:** het deksel botst niet met de kraag. |
| BB-B20 | **Versie 0.8.4.** |

## 1. Grenzen

| # | Regel |
| --- | --- |
| G1 | **De rekenregels veranderen niet.** Templates, maten, karton, bekleding, vouwreeksen, handleiding en aftekeningen geven dezelfde uitvoer. Alle bestaande tests van `src/boxbuilder/kern/` en `src/boxbuilder/teken/` blijven groen. Uitzonderingen: X1 (1.2), de exportkeuze (EX3), de materiaalprofielen (8), de beweging van het losse deksel (TK9) en het deksel van de bakkentoren D5 (TK12). |
| G2 | **Het bestand `.boxbuilder` houdt zijn vorm.** Een oud bestand opent. Een nieuw veld is optioneel (bijv. `materiaalprofiel`). |
| G3 | **StabApp Studio verandert niet van gedrag.** Alleen de plaats van de gedeelde onderdelen verandert (stap A). Alle tests van StabApp blijven groen. |
| G4 | **Elke functie van Boxbuilder blijft bereikbaar.** De inventaris (stap B) bewijst dat. |

### 1.1 Wat wél nieuw is

Hoofdmenu, Studio-venster, Export-scherm, begrippen, maat op het model, templatekaarten in WebGL, materiaalprofielen, Ongedaan maken / Opnieuw, Pipet.

### 1.2 Herstel

| # | Herstel |
| --- | --- |
| X1 | De tegeloverzichten van de print 1:1 hebben een `<text>` met twee keer `font-size` (bijv. pagina 79 van de D2: `font-size="3" font-size="5"`). Herstel de bron in `src/boxbuilder/teken/` (waarschijnlijk `tegel.ts`). Test: elke pagina van `maakHandleidingVan` voor alle 19 templates is geldige XML. |

## 2. Stap A: gedeelde onderdelen

| # | Regel |
| --- | --- |
| GD1 | Verplaats `src/stab/ui/raam/` naar `src/gedeeld/ui/raam/`: Dialoog, Dropdown, Icoon, Knop, Menubalk, Toast, Tooltip, Zwevend, `iconen.ts`, `menu.ts`. Maak de Optiezone en de Statusbalk van StabApp ook gedeeld (`src/gedeeld/ui/raam/Optiezone.svelte`, `Statusbalk.svelte`) als dat zonder gedragswijziging kan; anders een gedeelde basis met de inhoud per module. |
| GD2 | StabApp importeert alles van de nieuwe plaats. Geen andere wijziging. Alle tests van StabApp groen. |
| GD3 | Eén thema: `src/gedeeld/thema.css`. Boxbuilder gebruikt alleen deze tokens. Geen losse kleur in een component. De roze kleur van de scharnieren (`#d6336c`) wordt `--vermiljoen`. Kleuren van papier op het model zijn inhoud, geen UI. |
| GD4 | Eén lettertype: Libron. |
| GD5 | Eén icoon = één betekenis in heel Bound. Iconen komen uit `img/icons/ui/` via `iconen.ts`. |
| GD6 | Dezelfde sneltoets doet in beide modules hetzelfde: Ctrl+S, Ctrl+Z, Ctrl+Y, Ctrl+0, Ctrl+E, F1, V, E, Esc. |

## 3. Opbouw van Boxbuilder

```
src/boxbuilder/ui/
  BoxApp.svelte            rij 1 (Menubalk), schermkeuze Hoofdmenu · Studio · Export, sneltoetsen
  hoofdmenu/               Hoofdmenu.svelte, TemplatesTab, OntwerpenTab, PapierTab, Templatekaart.svelte
  studio/                  Studio.svelte, Werkbalk, Optiezone, Gereedschap, Eigenschappen (+ groepen),
                           Palet, Stuklijst-, Bekleding-, Meldingen- en Legendavenster, Statusbalk, Weergave3D
  export/                  ExportScherm.svelte, GrijsbordPaneel, AfdrukVenster
  begrippen.ts             parameter → groep, plaats, begrip, icoon (6.6)
  kaartrenderer.ts         gedeelde WebGL-renderer en kaders van de templatekaarten (9)
  geschiedenis.svelte.ts   ongedaan maken / opnieuw (6.12)
src/boxbuilder/kern/
  maatlijnen.ts            maat op het model (6.7)
  materiaalprofiel.ts      materiaalprofielen (8)
```

De logica van de huidige panelen (Templatepaneel, Parameterpaneel, Bakkentorenpaneel, Deellijnpaneel, Sluitingpaneel, Ladepaneel, Vakkenpaneel, Toewijzing, Palet, Papierpaneel, Grijsbordpaneel, Stuklijst, Resultaat, Templateresultaat, VlakUitslagen, Vrijpaneel, VrijPopup, Papierbibliotheek, Templatekeuze) gaat mee naar de nieuwe plaats. Bewaar de bestaande `data-testid`'s waar het kan. Verandert een test, noteer het in de changelog.

## 4. Hoofdmenu (mockup 1–3)

| # | Regel |
| --- | --- |
| HM1 | Boxbuilder opent in het hoofdmenu. Bovenaan drie tabs als grote knoppen (72 px hoog): icoon (`templates`, `ontwerpen`, `papier`), naam (18 px, vet) en één regel uitleg (aantal). Actieve tab: inktvlak, papieren tekst, streep van 3 px in vermiljoen onder. |
| HM2 | **Templates:** groepen Dozen (12) en Kasten en lades (7), met een kop en het aantal (BB-B7). Kaarten van minstens 214 px breed; tekening 150 px hoog; alleen de naam eronder (BB-B8). Hover of focus: de animatie (hoofdstuk 9). Klik kiest; dubbelklik of Enter maakt een nieuw ontwerp en opent de Studio. Vervangt het venster Templatekeuze. |
| HM3 | **Ontwerpen:** de eigen `.boxbuilder`-bestanden (bestaande opslag van de bibliotheek, `bibliotheekopslag.svelte.ts`). Kaart: miniatuur met het eigen papier (zelfde kaartrenderer), naam, één regel "template · buitenmaat · bewerkt". Werkbalk: Nieuw, Importeren, Openen, Dupliceren, Hernoemen, Verwijderen, Tonen in map, zoeken, sorteren. |
| HM4 | **Papier:** de papierbibliotheek (plan 0.8.2 en 0.8.3: bewerken, categorie, kleur, ware grootte) als tab. Kaart: staal, naam, categorie · formaat, icoon `looprichting` (gedraaid voor de korte zijde; `meer` bij geen). Filter op categorie. Vervangt het venster Papierbibliotheek; het kiezen van papier uit de Studio opent dezelfde inhoud in een dialoog. |
| HM5 | Werkbalk per tab zoals de mockup. Rechts de primaire knop (Openen, of "Op het palet" bij Papier). |
| HM6 | Statusbalk: hulptekst, aantal, map. |

## 5. Rij 1 en menu's

| # | Regel |
| --- | --- |
| RM1 | Rij 1 = de Menubalk van StabApp: terug naar het startvenster ("Bound"), de menu's, de titel (met `•` bij niet bewaard), de schermkeuze **Hoofdmenu · Studio · Export** (iconen `library`, `studio`, `check-export`), in de Studio de vensterschakelaars Gereedschap, Eigenschappen, Palet, Stuklijst. |
| RM2 | Menu's van de Studio: Bestand · Bewerken · Beeld · Ontwerp · **Bekleden** · Venster · Help. De inhoud staat in de mockup (scherm 4, menu's openen; `MENUS` in `docs/ui-mockup-boxbuilder/app.js`). Ontwerp begint met een infoblok: template, buitenmaat, delen, karton, aantal berekende maten. |
| RM3 | Menu's van het hoofdmenu: Bestand · Bewerken · Beeld · Help. Menu's van Export: Bestand · Instellingen · Beeld · Help. |
| RM4 | Taal: Beeld › Taal (geen knop meer in de kop). |

## 6. Studio (mockup 4)

### 6.1 Venster

Rij 1 (30 px), werkbalk (36 px), canvas, statusbalk (24 px). Alle hoogtes vast. Het canvas schuift niet als een venster opent of sluit; de camera zet het model midden in de vrije ruimte (links van Eigenschappen).

### 6.2 Werkbalk

Vaste zone: Nieuw, Openen, Opslaan │ Ongedaan maken, Opnieuw │ 3D · Uitslag · Vellen │ Passend, Bovenaanzicht, Maten tonen, Scharnieren tonen, Open en dicht (klein venster met een schuif per deur, klep, lade en deksel, en "dicht → open → dicht") │ optiezone │ rechts de primaire knop **PDF** (naar Export). Vrij boetseren zit in het gereedschapsvenster (F).

### 6.3 Gereedschapsvenster

| Toets | Gereedschap | Icoon | Bron nu |
| --- | --- | --- | --- |
| V | Kiezen | `selection` | klik in 3D |
| B | Penseel | `penseel` | palet + penseelmodus |
| I | Pipet | `pipet` | **nieuw** |
| E | Gum | `eraser` | gum in het palet |
| R | Papier draaien | `papier-draaien` | draaipopup, R / Shift+R |
| P | Sluiting | `sluiting` | slepen van pen en lus |
| D | Deellijn | `deellijn` | Deellijnpaneel, punten slepen |
| W | Vakken | `vakken` | Vakkenpaneel, schot slepen |
| Q | Meten | `meten` | **nieuw, optioneel** |
| F | Vrij boetseren | `vrij` | knop Vrij boetseren |

| # | Regel |
| --- | --- |
| GR1 | Twee kolommen, knoppen 32 px, versleepbaar, vastklikken aan de rand; zoals StabApp. |
| GR2 | Een gereedschap dat niet bij de template past, is grijs (bijv. Deellijn alleen bij d2, d3, bakkentoren; Vakken alleen met een segment). |
| GR3 | Slepen met de rechter- of middelste muisknop draait de camera, in elk gereedschap. Met Kiezen draait ook slepen met links. |
| GR4 | S blijft Scharnieren tonen. Controleer alle letters op botsingen met de bestaande toetsen. |
| GR5 | **Vrij boetseren is een modus**, zoals de motiefmodus van StabApp: label naast de titel, het gereedschapsvenster wisselt naar Kiezen, Verplaatsen, Nieuw deel, Verwijderen; Doorvoeren in de optiezone. De vraag bij de export (doorvoeren / zoals 3D / annuleren) blijft als dialoog. |

### 6.4 Optiezone

Zie de mockup: deel gekozen (naam, maat), vlak gekozen (papier, methode, draaien, hoek), Penseel (actief papier, alle lades / per lade), Sluiting (soort, symmetrie, automatisch), Deellijn (hoek, standaard, hoek tot hoek), Vakken (rij erbij/weg, vakken ±, methode), Vrij boetseren (Doorvoeren, Annuleren).

### 6.5 Eigenschappen

| # | Regel |
| --- | --- |
| EV1 | Een ZwevendVenster, standaard open en vast aan de rechterrand (304 px), schakelaar in rij 1, menu Venster en F4. |
| EV2 | Bovenaan de schakelaar **Eenvoudig / Alles** (standaard Eenvoudig, onthouden). Eenvoudig = de invoer van de template (`TemplateInfo.invoer`) en de schakelaars. Alles = ook de afgeleide maten (met `slot`), het materiaal en Nagemeten. Het aantal velden staat rechts naast de schakelaar. |
| EV3 | Groepen die je inklapt, met icoon, naam, plaats-label (binnen / buiten / inhoud) en een samenvatting rechts (bijv. "160 × 125"). Alleen de groepen van de template. Bound onthoudt welke open zijn. |
| EV4 | Een klik op een deel in 3D opent de groep van dat deel en licht de kop kort op (vermiljoen zacht). |
| EV5 | Een veld: icoon van het begrip (20 px), het woord, het getal met eenheid in het veld, en rechts `slot` (berekend; klik = vrijgeven) of `ruler` (nameten). Geen uitlegzin. De oude lange naam en de letter staan in de tooltip. |
| EV6 | Getalveld: pijl ↑↓ = 1 mm, Shift = 10, Alt = 0,1; muiswiel met focus; een som mag (`120+2*3`); fout = rand en icoon in vermiljoen, reden in de tooltip. |
| EV7 | **Nagemeten:** het meetlat-icoon opent onder het veld een regel "gemeten [ ] mm". Een nagemeten maat toont een stip. Vervangt de groep Nagemeten. |
| EV8 | Groep **Materiaal:** bovenaan de keuze van het materiaalprofiel (8). De velden dikte grijsbord, dikte linnen, speling kraag, omslag, flap en binnenbodem alleen onder Alles. |

### 6.6 Begrippen en labels

| # | Regel |
| --- | --- |
| BG1 | Een woord, geen letter. De letter blijft intern (bestand, kern) en in de tooltip. |
| BG2 | Het deel staat in de kop van de groep (Kast, Lade, Deksel, Kraag, Kap, Deuren, Bak …). Het veld zegt alleen het begrip. |
| BG3 | Binnen, buiten of inhoud staat één keer, als label in de kop van de groep (iconen `b-binnen`, `b-buiten`, `b-inhoud`). |
| BG4 | Richting (BB-B6): x langs de voorkant = **lengte** (dozen) of **breedte** (kasten en lades); z van voor naar achter = **breedte** (dozen) of **diepte** (kasten en lades); y = **hoogte**. Iconen `b-x`, `b-z`, `b-y` volgen de richting, niet het woord. |
| BG5 | Begrippen en iconen: lengte (los deel, `b-lengte`), dikte (`b-dikte`), aantal (`b-aantal`), speling (`b-speling`), afstand (`b-spleet`), uitsteek (`b-uitsteek`), overlap (`b-overlap`), omslag (`b-omslag`), flap (`b-flap`), terugligging (`b-terug`), straal (`b-straal`), hoek (`b-hoek`), punt (`b-punt`). Berekend: `slot`. |
| BG6 | `src/boxbuilder/ui/begrippen.ts` legt voor elke parameter van elke template vast: groep, plaats, begrip, icoon, of "intern" (niet op het scherm). Gebruik de tabel van de mockup (`docs/ui-mockup-boxbuilder/data.js`, `NIEUW`, en scherm 6) als begin en controleer elke regel tegen BG4 en BB-B7. |
| BG7 | **Herstel:** bij de D2 heten `Mx`, `Mz`, `Mh` "Mantel · buiten · breedte / diepte / hoogte", niet "Middenbak". |
| BG8 | Nieuwe taalsleutels onder `bb.begrip.*`, `bb.groep.*`, `bb.plaats.*`, in `nl.json` en `en.json`. |
| BG9 | Test: elke parameter (invoer en afgeleid) van alle 19 templates heeft een regel in `begrippen.ts`. Geen veld op het scherm zonder begrip. |

### 6.7 Maat op het model

| # | Regel |
| --- | --- |
| MO1 | Nieuwe kernfunctie `maatlijnen(ontwerp, resultaat)` in `src/boxbuilder/kern/maatlijnen.ts`: per zichtbare parameter een maatlijn `{ van, naar }` in wereldcoördinaten (of een punt, bij Punt en Aantal). Per template een eigen functie, uit dezelfde maten als `bereken`. Geen DOM. |
| MO2 | **Stap 1 – oplichten:** muis op een veld of focus in een veld: de maatlijn verschijnt op het model, in vermiljoen, met pijlpunten en een label met het getal. De lijn ligt boven het model (geen diepte-test), in een SVG-laag over het canvas. |
| MO3 | **Maten tonen** (werkbalk, Beeld, M): de maatlijnen van de velden van Eenvoudig, in inkt. Het actieve veld in vermiljoen. |
| MO4 | **Stap 2 – typen op het model:** dubbelklik op een maatlabel opent een klein getalveld op die plaats; Enter zet de waarde, Esc stopt. Zelfde regels als EV6. |
| MO5 | De maatlijnen volgen camera, zoom, Open en dicht en het bovenaanzicht. |
| MO6 | Test: voor elke template en elke parameter met een maatlijn is de lengte van de lijn gelijk aan de waarde (± 0,1 mm), behalve bij een punt. |

### 6.8 Andere vensters

| Venster | Inhoud | Standaard |
| --- | --- | --- |
| Palet | papierstalen (34 px), papier toevoegen (bibliotheek), gum; naam van het actieve papier | open, linksonder |
| Stuklijst | kartondelen, band, hulpmiddelen; klik kiest in 3D | dicht |
| Bekleding | vlakken met papier en methode (nu Toewijzing), niet bekleed | dicht |
| Meldingen | de meldingen; klik kiest het deel | dicht |
| Legenda scharnieren | buiten, binnen, draaias | open zolang Scharnieren tonen aan is |

### 6.9 Statusbalk

Hulptekst van het gereedschap │ gekozen deel of vlak │ meldingen (`goed` of aantal) │ buitenmaat │ aantal delen │ karton in dm² │ aantal vellen │ zoom. Vervangt de rechterkolom (Resultaat, Templateresultaat).

### 6.10 Weergaven

3D · Uitslag · Vellen in de werkbalk (F5, F6, F7) en in Beeld. Uitslag = VlakUitslagen; Vellen = de indeling van papier en grijsbord (Papierpaneel, Grijsbord). Inhoud gelijk aan nu, in de nieuwe stijl (BB-B9).

### 6.11 3D-weergave

| # | Regel |
| --- | --- |
| DW1 | Render op devicePixelRatio, met antialias. |
| DW2 | Kiezen kleurt het deel naar vermiljoen (mengsel); de andere delen van dezelfde lade licht. |
| DW3 | De knoppen en schuiven die nu op de 3D-weergave liggen, verdwijnen daar (ze staan in de werkbalk, 6.2). |
| DW4 | Het losse deksel beweegt in de 3D-weergave op dezelfde manier als in de kern (TK9). `zetDekselGroep` in `src/boxbuilder/drie-d/boom.ts` volgt `dekselMatrix`; liefst gebruikt hij de matrix uit de kern. Ook de schuif van de 3D-weergave volgt `standBij` (TK12: D5 eerst het deksel af). |

### 6.12 Ongedaan maken en opnieuw (nieuw)

| # | Regel |
| --- | --- |
| OM1 | `geschiedenis.svelte.ts`: elke wijziging van het ontwerp maakt een stap (een kopie van het ontwerp). Typen in een veld = één stap na 400 ms rust. Maximaal 100 stappen. |
| OM2 | Ctrl+Z, Ctrl+Y en Ctrl+Shift+Z, werkbalk en menu Bewerken. De tooltip en het menu noemen de handeling ("Ongedaan maken: breedte 160"). |
| OM3 | Openen of Nieuw wist de geschiedenis. Vrij boetseren heeft zijn eigen log (blijft). |

## 7. Export (mockup 5)

| # | Regel |
| --- | --- |
| EX1 | Vorm van Export in StabApp: links de lijst van wat je maakt, midden een groot voorbeeld met bladeren, werkbalk boven, statusbalk onder. |
| EX2 | Lijst, met per regel icoon, naam, aantal en een schakelaar: **Handleiding** (voorblad, snijoverzicht, uitleg tekeningen) · **Grijsbord** (formaat) · **Papier en linnen** (per soort) · **Print 1:1** (grijsbord, papier) · **Uitslagen** (SVG per vlak). De keuzes onder een regel verschijnen alleen als de regel aan staat. |
| EX3 | **Exportkeuze in de kern:** `maakHandleidingVan` krijgt naast `aftekening` en `print` ook `handleiding` (met `voorblad`, `snijoverzicht`, `uitleg`) en een lijst van papiersoorten. Zonder deze nieuwe velden: gedrag zoals nu (G1). |
| EX4 | **Voorbeeld:** de pagina's van `maakHandleidingVan` (SVG), pas gemaakt als ze in beeld komen, als afbeelding (blob-URL). Een klik op een regel springt naar de eerste pagina daarvan. Bladeren met de pijlen en met ← →. |
| EX5 | **Werkbalk:** map kiezen, map openen │ taal EN/NL │ paneel Grijsbord (formaat, dikte, looprichting, velrand, voorraad; inhoud van het Grijsbordpaneel) │ papier voor de print │ meldingen │ split-knop **Exporteren** ▾ met PDF, Alles in één map (PDF en SVG), Afdrukken. |
| EX6 | De melding na de export (Map openen, plan 0.8.2) en de vraag van Vrij boetseren blijven. |
| EX7 | Statusbalk: aantal delen, map, laatste export. |

## 8. Materiaalprofielen

| # | Regel |
| --- | --- |
| MP1 | Een **materiaalprofiel** = naam + dikte grijsbord (`t`), dikte linnen (`l`), speling kraag (`sk`), omslag (`o`), flap (`f`), binnenbodem (karton / papier). |
| MP2 | Bound bewaart de profielen buiten het ontwerp, op dezelfde manier als de eigen grijsbordformaten (localStorage nu; later in de map van de gebruiker). Bij de eerste start: één profiel "Standaard" met de huidige `standaardInstellingen`. |
| MP3 | Het ontwerp bewaart de naam van het gekozen profiel (`materiaalprofiel`, optioneel, G2) én de waarden zelf in `instellingen`. Een ontwerp opent dus ook zonder het profiel. |
| MP4 | Kiezen in Eigenschappen › Materiaal zet alle zes waarden in één stap (één stap in Ongedaan maken). |
| MP5 | Een waarde wijzigen onder Alles maakt het profiel "gewijzigd" (`•` naast de naam). Twee knoppen: "Profiel bijwerken" en "Als nieuw profiel bewaren". |
| MP6 | Beheer: Bekleden › Materiaalprofielen… (dialoog): lijst, nieuw, hernoemen, dupliceren, verwijderen, standaard voor nieuwe ontwerpen. |
| MP7 | Een nieuw ontwerp krijgt het standaardprofiel. |
| MP8 | Test: profiel kiezen → de zes instellingen gelijk aan het profiel; berekening gelijk aan dezelfde waarden met de hand. Oud bestand zonder profiel → opent, Materiaal toont "eigen waarden". |

## 9. Templatekaarten (animatie)

Gemeten oorzaken: zie de bevindingen (A1–A9). De mockup (`docs/ui-mockup-boxbuilder/motor.js`, scherm 1 en 7) toont TK1–TK4, TK8, TK11, TK13 en TK14; `docs/ui-mockup-boxbuilder/scripts/stand-voorstel.diff` toont TK9 en TK12.

| # | Regel |
| --- | --- |
| TK1 | **Twee vaste kaders per kaart.** Kader **groot**: de dichte stand (t = 0), marge 6 %; het model vult de kaart (BB-B17). Kader **klein**: de hele beweging, uit minstens 33 standen van de stand van TK8, marge 4 %. Beide met dezelfde kijkrichting. Elk beeld gebruikt een tussenstand van deze twee kaders (lineair tussen links, rechts, boven en onder). Zo springt het model nooit (herstelt A1). |
| TK2 | **WebGL** met één gedeelde renderer voor alle kaarten (`kaartrenderer.ts`); elk beeld wordt naar het 2D-canvas van de kaart gekopieerd. Geen SVG-beelden meer voor de kaart (herstelt A2 en A4). |
| TK3 | **Volgorde bij hover:** krimpen (kader groot → klein, 0,35 s) → openen (t 0 → 1, 0,9 s) → stil (0,5 s) → dichten (t 1 → 0, 0,9 s) → groeien (klein → groot, 0,35 s). Elke fase met smoothstep; elk beeld uit `requestAnimationFrame`. Gaat de muis weg, dan speelt de reeks uit (geen lus). Met prefers-reduced-motion: meteen open in het kader klein. |
| TK4 | **Scherp:** render op devicePixelRatio; randen 1 px op het scherm; zelfde licht als de 3D-weergave. Kleuren zoals nu (grijsbord grijs, deksel lichter). |
| TK5 | Gebruik in de app de vlakken uit de kern (`standVan`, `vlakkenVan`), niet `modellen.json` van de mockup. |
| TK6 | `templatekaartFrames` en `templatekaartSvg` blijven bestaan voor ander gebruik (bijv. PDF); de kaart gebruikt ze niet meer. |
| TK7 | De miniaturen van Ontwerpen (HM3) gebruiken dezelfde renderer, met de kleuren van het eigen papier. |
| TK8 | **Niet door de tafel:** in de kaart gaat elk scharnier zo ver open als `tafelHoeken` toelaat (N57; de 3D-weergave doet dit al). Gemeten: **Vleugelkubus 0,5 van 180° = 90°**: de twee buitenste vierkante vlakken (SZL, SZR) liggen dan plat op de tafel (BB-B18); nu draaien ze tot 180°, 95 mm door de tafel. Kubus – diagonale klep: 0,8 van 120° = 96°. Andere templates: geen verschil. |
| TK9 | **Los deksel (Doosje met kraag; ook O1 en de veelhoekbak als die een los deksel hebben):** nu verschuift en draait `dekselMatrix` het deksel vanaf het eerste beeld, terwijl de wanden nog 15 mm om de kraag zitten: het deksel gaat door de kraag. Nieuw, in drie fasen: (1) f 0–0,3: recht omhoog tot de onderkant 5 mm boven bak en kraag ligt, en hoog genoeg voor de halve slag (`optil` in `dekselMaten`); (2) f 0,3–0,75: opzij en een halve slag om z; (3) f 0,75–1: omlaag naast de bak. De eindstand (f = 1) is gelijk aan nu, dus het voorblad van de PDF verandert niet. |
| TK11 | **De volgorde van de kern blijft.** TK8 beperkt alleen de hoek: per scharnier is de stand `scharnierHoeken(…, t)[id] / hoek × tafelHoeken[id]`, niet `t × tafelHoeken[id]`. Zo gaat elke klep open in de omgekeerde `volgorde` van sluiten. Chitsu A: eerst S2 met P3 (buitenste klep), dan S1 met P1. Chitsu B en C: S2/P3 → S1/P1 → F1/F2 → E1/E2. Zonder deze regel gaan alle kleppen tegelijk open en gaan ze door elkaar (gezien in de mockup van 5 dec). |
| TK12 | **Bakkentoren – vierkant open (D5): eerst het deksel helemaal af, dan de toren open.** In `standBij` geldt "eerst schuiven" nu ook voor een lade met id `deksel` als er scharnieren zijn (zoals de kappen van D7): t 0–0,5 deksel omhoog (86 mm), t 0,5–1 de helft draait open. Nu doen ze het tegelijk en gaat de helft door het deksel. De eindstand (t = 1) is gelijk aan nu. |
| TK13 | **Modellen zonder beweging blijven stil bij hover.** Vakkenbak, Pennenbak en Veelhoekbak hebben in alle standen dezelfde vlakken (0 mm verschil). Hun kaart krimpt en groeit niet bij hover (nu een kleine puls, door het verschil in marge tussen de kaders groot en klein). Bepaal "beweegt" uit de standen (verschil > 0,05 mm), niet met een lijst van namen. |
| TK14 | **Duur per stap.** Elke extra stap in de volgorde (TK11, TK12, D7) maakt openen en dichten 0,45 s langer: chitsu B en C 2,25 s, chitsu A, D5, D7 en het Kabinet 1,35 s, andere 0,9 s. Minstens 33 standen per template, zodat elke stap vloeiend is. |
| TK10 | **Tests:** (a) Playwright: voor Vleugelkubus, Kubus – diagonale klep, Bakkentoren – vierkant open en Chitsu A is de plaats van een vast punt in het eerste en het laatste beeld van de hover gelijk aan die op de stilstaande kaart (0 px); (b) D7: in het laatste open beeld is de bovenplaat zichtbaar (pixeltest op het vlak van KU1); (c) unit: Vleugelkubus in de open kaartstand: de buitenvlakken van SZL en SZR op y = 0 (± 0,1), normaal (0, −1, 0); geen hoek van een blok onder y = −0,1; (d) unit: Doosje met kraag, 65 standen: zodra het deksel opzij beweegt of draait, ligt geen punt van het deksel boven de kraag lager dan de bovenkant van de kraag; eindstand gelijk aan de oude (± 0,01); (e) unit TK11: chitsu B, in de standen van de kaart: S1 begint pas te draaien als S2 helemaal open is, en E1/E2 pas als F1/F2 open zijn; (f) unit TK12: D5, in elke stand met helftB > 0 ligt de onderkant van het deksel boven de bovenkant van de toren; eindstand gelijk aan de oude; (g) Playwright TK13: hover op Vakkenbak, Pennenbak en Veelhoekbak verandert geen pixel van de kaart. |


## 10. Iconen

| # | Regel |
| --- | --- |
| IC1 | De 47 nieuwe iconen staan in `img/icons/ui/`. Verander ze niet zonder akkoord van de gebruiker. |
| IC2 | Een berekende maat gebruikt `slot` (StabApp). |
| IC3 | Ontbreekt een icoon: teken het met `docs/ui-mockup-boxbuilder/scripts/bbiconen.py` (raster 24, lijn 2,5, detail 1,6, pijlpunt zoals `repeat`, ronde hoeken) en vraag akkoord. |

## 11. Inventaris en tests

### 11.1 Inventaris (stap B)

Maak `docs/ui-boxbuilder/inventaris.md`: elke functie van de huidige Boxbuilder-UI (uit `App.svelte`, alle panelen, alle sneltoetsen, alle vensters en popups, alle `data-testid`'s) met de plaats nu en de plaats nieuw. Begin met de tabel in bijlage 1 van dit plan. Een functie zonder plaats: kies een plaats volgens dit plan en markeer de regel.

### 11.2 Tests

| # | Test |
| --- | --- |
| T1 | Alle bestaande tests van kern en teken groen (G1). |
| T2 | Alle tests van StabApp groen na stap A (G3). |
| T3 | X1, BG9, MO6, MP8, TK10. |
| T4 | Elke regel van de inventaris heeft een test (unit of Playwright) of een handmatige controle in de lijst. |
| T5 | Rooktest (Playwright): hoofdmenu → template D2 → Studio → breedte 170 → Ongedaan maken → breedte 160 → penseel op een deur → Export → PDF. |
| T6 | Het canvas schuift niet bij openen en sluiten van vensters en bij elk gereedschap (zoals VT-1 van StabApp). |
| T7 | Geen kleur buiten de tokens in `src/boxbuilder/ui/` (zoek op `#` en `rgb(` in de componenten). |

## 12. Werkplan

| # | Stap | Resultaat |
| --- | --- | --- |
| A | Gedeelde onderdelen (2). | StabApp gelijk, tests groen. |
| B | Inventaris (11.1). **Stop: laat de gebruiker de lijst controleren.** | `docs/ui-boxbuilder/inventaris.md`. |
| C | Kern: TK8, TK9 (met DW4), TK11, TK12, X1. | TK10 (c–f) en X1 groen; kern-tests groen. |
| D | Raamwerk: BoxApp, rij 1, schermkeuze, hoofdmenu met de drie tabs (4), templatekaart met WebGL (TK1–TK7, TK13, TK14). | Hoofdmenu werkt; TK10 (a, b, g) groen. |
| E | Studio: werkbalk, gereedschap, optiezone, vensters, statusbalk, 3D-weergave, weergaven (6.1–6.4, 6.8–6.11). Alle functies van de oude Studio verhuizen. | Inventaris: Studio-regels groen. T6. |
| F | Eigenschappen en begrippen (6.5, 6.6). | BG9 groen. |
| G | Ongedaan maken (6.12) en materiaalprofielen (8). | MP8 groen. |
| H | Maat op het model stap 1 (MO1–MO3, MO5). | MO6 groen. |
| I | Export (7). | Rooktest T5. |
| J | Maat op het model stap 2 (MO4). | Handmatige controle in de inventaris. |
| K | Opruimen: oude panelen die niet meer gebruikt worden weg; changelog; versie 0.8.4; alle tests. **Stop: laat de gebruiker de app zien vóór het pull request.** | Pull request. |

## 13. Werkregels

| # | Regel |
| --- | --- |
| SP1 | Eigen branch `0.8.4-ui-boxbuilder` van `main`; bestaat hij, ga verder. Nooit naar `main` pushen. |
| SP2 | Commit en push na elke groene stap. Statusbestand `docs/status/0.8.4-ui-boxbuilder.md` na elke stap: stap, resultaat, tests, open punten, volgende stap. |
| SP3 | Changelog tijdens het werk in `docs/changelog/0.8.4-ui-boxbuilder.md`. In stap K: zet de versie op **0.8.4** (`package.json`, `src-tauri/`) en zet de changelog als sectie 0.8.4 in `CHANGELOG.md`. |
| SP4 | Taalsleutels alleen toevoegen; bestaande sleutels niet wijzigen of sorteren. Een sleutel die niet meer nodig is, blijft tot stap K. |
| SP5 | Een nieuwe bibliotheek alleen met een reden in de changelog. three.js is er al. |
| SP6 | Een regel is onduidelijk: kies de eenvoudigste uitleg, noteer de keuze en ga door. Stop alleen bij de stops van het werkplan, of als een bestaande test van de kern rood wordt zonder dat dit plan het verklaart. |
| SP7 | Werk in kleine stappen. Een stop door een limiet mag geen werk kosten. |
| SP8 | **Einde:** `git fetch`, `main` samenvoegen, `npm test` en `npm run check`. Groen: pull request "0.8.4: UI-vernieuwing Boxbuilder 3D Suite". |

## 14. Opdracht voor Claude Code

De documenten staan al in `docs/` (5 dec): dit plan, de bevindingen en de mockup in `docs/ui-mockup-boxbuilder/`.

```
Lees docs/Bound – bouwplan 0.8.4 UI-vernieuwing Boxbuilder 3D Suite.md helemaal.
Lees ook:
- docs/Bound – mockup Boxbuilder 3D Suite, begrippen en animaties (bevindingen).md
- docs/Bound – plan UI-vernieuwing StabApp Studio (mockups, werkbalk, menu's, palet).md
Open docs/ui-mockup-boxbuilder/index.html in een browser (Playwright) en bekijk de schermen 1–8.
Lees docs/ui-mockup-boxbuilder/motor.js en scripts/stand-voorstel.diff (voorbeelden voor hoofdstuk 9).
Lees src/stab/ui/raam/ en src/stab/ui/studio/ (de UI van StabApp) en src/boxbuilder/ui/.

Maak branch 0.8.4-ui-boxbuilder van main, of ga verder op die branch als hij bestaat.
Lees docs/status/0.8.4-ui-boxbuilder.md als dit bestand bestaat. Ga verder bij de eerste stap die niet klaar is.

Voer de stappen A t/m K uit (hoofdstuk 12), in die volgorde. Begin elke stap met de tests (rood).
Stop na stap B en na stap K, en laat de gebruiker kijken.

Regels:
- Volg G1–G4 (hoofdstuk 1) en SP1–SP8 (hoofdstuk 13).
- De rekenregels van de kern veranderen niet, behalve X1, EX3, de materiaalprofielen, TK9 en TK12.
- Alleen de kleuren van src/gedeeld/thema.css. Alleen iconen uit img/icons/ui/.
- StabApp verandert niet van gedrag.
- Elke functie van de huidige Boxbuilder staat in de inventaris en blijft bereikbaar.
- Versie 0.8.4 pas in stap K.
- Geef aan het einde: de stappen die klaar zijn, de tests, de link naar het pull request en de open punten.
```

## Bijlage 1: waar elke functie naartoe gaat (begin van de inventaris)

| Nu | Nieuw |
| --- | --- |
| Kop: Nieuw, Openen, Opslaan | Werkbalk + Bestand |
| Kop: PDF… met keuzevenster | Primaire knop PDF → scherm Export |
| Taalkeuze in de kop | Beeld › Taal |
| Venster Templatekeuze | Hoofdmenu › Templates |
| Venster Papierbibliotheek | Hoofdmenu › Papier (en als dialoog vanuit de Studio) |
| Templatepaneel, Parameterpaneel | Eigenschappen (groepen per deel), Materiaal |
| Bakkentorenpaneel | Eigenschappen › Lagen, Bakken, Deksel (groepen per laag) |
| Deellijnpaneel | Gereedschap Deellijn + optiezone + Eigenschappen › Deuren / Deellijn |
| Sluitingpaneel | Gereedschap Sluiting + optiezone + Eigenschappen › Sluiting |
| Onderdelenlijst | Venster Stuklijst |
| Ladepaneel | Eigenschappen › Lades (bij een gekozen lade) |
| Vakkenpaneel | Gereedschap Vakken + optiezone + Eigenschappen › Vakken |
| Toewijzing | Venster Bekleding + optiezone bij een vlak |
| Palet (balk boven de weergave) | Venster Palet |
| Tabs 3D / Uitslagen / Papier | Werkbalk 3D / Uitslag / Vellen + Beeld |
| Knop Vrij boetseren, Vrijpaneel, VrijPopup | Modus vrij boetseren (GR5) |
| Scharnieren (S), Half open, legenda, scharnierinfo | Werkbalk + Beeld; legenda als klein venster; info in de statusbalk |
| Bovenaanzicht / Vrij draaien | Werkbalk + Beeld |
| Schuiven open–dicht per lade, Deksel open | Werkbalk Open en dicht (klein venster met schuiven) + Beeld |
| Penseelmelding | Statusbalk (hulptekst + naam van het vlak) |
| Draaipopup, R / Shift+R | Gereedschap Papier draaien + optiezone |
| Kartondelen, band, hulpmiddelen, meldingen (rechts) | Statusbalk + vensters Stuklijst en Meldingen |
| Grijsbordpaneel | Export › paneel Grijsbord |
| Papierpaneel (vellen, rol, looprichting, speling, aftekeningen) | Weergave Vellen + optiezone; soorten in Hoofdmenu › Papier |
| Uitslag opslaan als SVG | Export › Uitslagen |
| Foutmelding (blok) | Toast |
| Melding na de export (Map openen) | Blijft (EX6) |

Plan 0.8.2 en 0.8.3 voegden functies toe (papierbibliotheek: bewerken, categorie, kleur, ware grootte; exportmelding; templatekaarten). Die krijgen ook een plaats.
