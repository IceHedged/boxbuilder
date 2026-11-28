# Bound – plan 0.7.2: herstel van de Studio, wikkel-opties, Studio-functies en twee plannen

28 nov 2026. Basis: Bound 0.7.1 (plan 0.7 en plan 0.7.1 zijn gebouwd). Status: **voorstel**. Geplande sessie: zondag 29 nov 2026, na de wekelijkse reset (06:00).

**Bijgewerkt 28 nov, 23:45:** herstel van het schudden bij Selecteren (deel F), wikkel dubbelzijdig met naaivolgorde (deel E), formaat wijzigen (deel G), motief invoegen (deel H), millimeters weergeven (deel I). Twee draden (N11) vervalt voor deze update. De bestandsnaam van dit document noemt nog "twee draden"; de inhoud geldt.

**Werkwijze:** de sessie bouwt alles met een volledige spec. Voor de ideeën zonder maten schrijft Claude Code een plan met vragen. Daarna stopt hij.

**Let op:** hoofdstuk 8 en 9 zijn vervangen door "Bound – plan 0.7.2 splitsing in twee sessies (wikkel en studio).md".

| Deel | Idee | Wat de sessie doet |
| --- | --- | --- |
| F | Herstel: het ontwerpscherm schudt bij Selecteren | **bouwen** (hoofdstuk 1) |
| A | Wikkel: meer vellen, gemengd vel, plaats van het stempelvak | **bouwen** (hoofdstuk 2) |
| E | Wikkel dubbelzijdig, met de naaivolgorde binnenin | **bouwen** (hoofdstuk 3) |
| G | Rugmaat en bindingsdiepte van een bestaand patroon wijzigen | **bouwen** (hoofdstuk 4) |
| H | Motief uit de motiefbibliotheek invoegen in de Studio | **bouwen** (hoofdstuk 5) |
| I | Millimeters weergeven: linialen langs het canvas | **bouwen** (hoofdstuk 6) |
| B | Wikkel voor meer rugmaten (210, 297) | **plan schrijven** (hoofdstuk 7) |
| C | Volle wikkel (rond het hele boek) | **plan schrijven** (hoofdstuk 7) |
| – | Twee draden / kleuren (N11) | **vervalt** voor deze update. Te groot. |

## 1. Deel F: het ontwerpscherm staat vast (herstel)

**Probleem:** met het gereedschap Selecteren verschijnt tekst in de bovenbalk. De bovenbalk wordt hoger of lager. Het canvas schuift op en neer.

| # | Regel |
| --- | --- |
| VF1 | Het canvas staat vast. Geen tekst, melding of knop boven of naast het canvas verandert de plaats of de maat van het canvas. |
| VF2 | De bovenbalk heeft een vaste hoogte. De ruimte voor statustekst (selectie, hulptekst van het gereedschap, maten) is altijd gereserveerd, ook als er geen tekst is. |
| VF3 | Te lange tekst: één regel, afgekapt met "…". De volledige tekst staat in een tooltip. |
| VF4 | Zoek de oorzaak eerst met een rode test. Controleer ook de andere gereedschappen (Lijn, Gat, Knoop, Bindlijn, Gum), de filters van Selecteren, Verplaatsen en Kopiëren, en de naaisimulatie. Herstel elke plaats waar hetzelfde gebeurt. |
| VF5 | Dezelfde regel geldt voor de panelen naast het canvas: een paneel dat van inhoud verandert, verandert de breedte van het canvas niet. |

**Test VT-1 (Playwright):** open lotus 210. Meet de plaats en de maat van het canvas (`getBoundingClientRect`). Kies elk gereedschap en elk filter. Selecteer met een klik, met Shift, met Ctrl en met een kader. Begin Verplaatsen en stop met Esc. Na elke handeling: plaats en maat van het canvas gelijk (0 px verschil).

## 2. Deel A: meer opties in de wikkel-PDF

### 2.1 Regels

| # | Regel |
| --- | --- |
| WV1 | **Aantal vellen.** Veld "Aantal vellen" in het deel Wikkel, 1–20, standaard 1. De PDF krijgt zoveel vellen. Elk vel is gelijk. Bestandsnaam blijft `<naam> – wikkel 99.pdf`. |
| WV2 | **Gemengd vel.** Vinkje "Verschillende wikkels op één vel" (standaard uit). Aan: het paneel toont het vel als raster van 2 × 3 vakken. Een klik op een vak kiest de inhoud van dat vak: een patroon uit de Bibliotheek (alleen patronen waarvoor het register het formaat `wikkel-99` geeft), naam van de binding en Japanse naam (standaard uit dat patroon, zoals WE2), bron van de afbeelding (WE3). Merknaam, voorkant rechts en snijlijnen gelden voor het hele vel. |
| WV3 | Gemengd vel: een vak zonder keuze krijgt het geladen patroon. De knop "Vak kopiëren naar alle vakken" zet één vak in alle zes. |
| WV4 | Gemengd vel en WV1 samen: elk vel is gelijk aan het gemengde vel. |
| WV5 | **Plaats van het stempelvak.** Keuzelijst "Stempelvak": boven (standaard, gelijk aan 0.7.1), onder, geen. |
| WV6 | Stempelvak **onder**: alle tekstvakken (M8–M11) schuiven 50 mm omhoog (top merk 10, streep 19,5, binding 22,5, Japanse naam 37,5). Het stempelvak staat op y 49–99. Controleer dit in het voorbeeld. Is de ruimte tussen tekst en stempelvak kleiner dan 5 mm: noteer het in het statusbestand. |
| WV7 | Stempelvak **geen**: het tekstblok (top merk tot onderkant Japanse naam, of tot onderkant bindingskader als de Japanse naam leeg is) staat verticaal in het midden van het paneel. |
| WV8 | De nieuwe instellingen staan in `<naam>_wikkel.json` (WI1). Een oud bestand zonder deze velden is geldig en krijgt de standaard. Een gemengd vel bewaart per vak de patroonnaam, niet een kopie van het patroon. Een vak met een patroon dat niet meer bestaat: melding "Patroon <naam> bestaat niet meer. Vak <n> gebruikt het geladen patroon." |
| WV9 | Aantal vakken en hun plaats komen uit `WikkelFormaat.vel` (kolommen, rijen). Geen vaste 6 in de code. De plaatsen van het stempelvak komen uit het formaat (nieuw veld `stempel.plaatsen`), niet als vast getal in `svg.ts`. |
| WV10 | Alle nieuwe teksten in `nl.json` en `en.json`, sleutels onder `wikkel.*`. Geen afgeknipte tekst (H3). |

### 2.2 Tests

| # | Test |
| --- | --- |
| WT-13 | Aantal vellen 3 → PDF met 3 pagina's, elk 210 × 297, gelijke inhoud. Aantal 0 of 21 → het veld weigert. |
| WT-14 | Gemengd vel met de testpatronen `yotsume-99`, `asanoha-99`, `kikko-99`, `koki-99` in de vakken 1–4 → elk vak de tekening van zijn patroon (zelfde polylines als WT-6), vak 5 en 6 het geladen patroon. |
| WT-15 | Stempelvak onder → merk top 10, streep top 19,5, bindingskader top 22,5, Japanse naam top 37,5; stempelvak y 49. Stempelvak geen → tekstblok in het midden (± 0,01 mm). Stempelvak boven → gelijk aan WT-4. |
| WT-16 | Oud `<naam>_wikkel.json` (0.7.1) → laadt zonder fout, standaard voor de nieuwe velden. Verwijderd patroon in een vak → melding WV8. |
| WT-17 | PDF met 1 vel, stempel boven, niet gemengd → gelijk aan de PDF van 0.7.1 (beeldtest WT-10 blijft groen). Grootte < 300 kB per vel zonder eigen afbeelding. |

## 3. Deel E: wikkel dubbelzijdig, met de naaivolgorde binnenin

### 3.1 Regels

| # | Regel |
| --- | --- |
| WD1 | Vinkje "Dubbelzijdig: naaivolgorde binnenin" in het deel Wikkel (standaard uit). |
| WD2 | Aan: elk vel krijgt twee pagina's in de PDF: pagina 1 = buitenkant (zoals nu), pagina 2 = binnenkant. Met WV1 (n vellen): 2n pagina's, buiten en binnen om en om. |
| WD3 | **Plaats op de binnenkant.** Afdrukken met omslaan langs de lange zijde (A4 staand). Daardoor staat de binnenkant van de wikkel in kolom c op de binnenpagina in kolom 1 − c. Ook binnen de wikkel ruilen de panelen: de binnenkant van de voorkant ligt op de binnenpagina op de plaats van de achterkant, en omgekeerd. Rijen blijven gelijk. Bound berekent de plaatsen uit het formaat (WV9), niet met vaste getallen. |
| WD4 | **Inhoud: alleen de naaivolgorde.** Bovenaan een kleine titel "Naaivolgorde" (uit i18n; Engels "Sewing order"). Daaronder de stappen van de reeks uit de kern (K1), voor maat 99, met of zonder verborgen knoop volgens Export. Geen tekening, geen draadlengte, geen andere tekst. |
| WD5 | **Zo compact mogelijk.** De stappen staan als doorlopende tekst, niet één stap per regel: stapnummer en korte zin, gescheiden door " · " (bijv. "1 uit bij 4 · 2 in bij 5 · …"). De korte zin komt uit de reeksschrijver van de kern (een korte vorm, in de taal van Export). Geen eigen tekst in `wikkel/`. Een stapnummer blijft op één regel met zijn zin. |
| WD6 | **Tekstvak.** De tekst loopt over de binnenkant van beide panelen: eerst het paneel dat binnen de voorkant ligt, daarna het andere paneel. Niet op de rug (4 mm) en niet binnen 2,5 mm van een vouw of een snijlijn. Marge naar de papierrand 3 mm (printers drukken niet tot de rand). |
| WD7 | **Lettergrootte.** Lettertype van de wikkel (WB6). Titel 7 pt, cursief. Stappen beginnen op 6,5 pt, en worden kleiner in stappen van 0,25 pt tot alles past. Niet kleiner dan 5 pt. Past de reeks op 5 pt niet: melding "De naaivolgorde past niet op de wikkel (… stappen). Zet Dubbelzijdig uit of kies een kleiner patroon." Export van de wikkel gaat dan niet door. Passend maken met de maten van het lettertype (WP3), niet met de DOM. |
| WD8 | **Gemengd vel (WV2):** elk vak krijgt de naaivolgorde van zijn eigen patroon. Een vak met een eigen afbeelding of zonder afbeelding krijgt de naaivolgorde van zijn patroon. |
| WD9 | Op de binnenpagina staan geen snijlijnen (de buitenpagina heeft ze al). |
| WD10 | **Afdrukken.** Tekst in het paneel en bij Afdrukken (WK2): "Druk dubbelzijdig af, omslaan langs de lange zijde, op 100 %." Na het afdrukken de vraag: "Staat de naaivolgorde binnen de juiste wikkel?" Ja / Nee; bij Nee de uitleg over omslaan langs de lange of de korte zijde. |
| WD11 | Het voorbeeld in het paneel toont een knop "Buitenkant / Binnenkant". |
| WD12 | De instelling staat in `<naam>_wikkel.json` (WV8). |

### 3.2 Tests

| # | Test |
| --- | --- |
| WT-18 | Dubbelzijdig aan, 1 vel → 2 pagina's; 3 vellen → 6 pagina's, buiten en binnen om en om. |
| WT-19 | Plaats: buitenkant van wikkel (kolom 0, rij 1) → binnenkant in kolom 1, rij 1. Voorkant rechts aan: de tekst begint op de binnenpagina in het linkerpaneel van die wikkel. Uit: omgekeerd. Controleer met een spiegeling om de lange as van het vel: elk tekstvak valt binnen zijn wikkel en binnen zijn paneel (± 0,01 mm). |
| WT-20 | Inhoud: `yotsume-99` → titel "Naaivolgorde", daarna alle stappen van de kern in volgorde, en niets anders. Het aantal stappen in de PDF is gelijk aan het aantal stappen van de reeks. Engelse Export → "Sewing order". |
| WT-21 | Tekstvak: geen tekst op de rug, niet binnen 2,5 mm van een vouw of snijlijn, niet binnen 3 mm van de papierrand. |
| WT-22 | Passend maken: `yotsume-99` → 6,5 pt. Een testpatroon met heel veel stappen → kleiner, niet onder 5 pt. Een testpatroon dat niet past → melding WD7, geen PDF. |
| WT-23 | Gemengd vel met vier testpatronen → elk vak de reeks van zijn patroon. |
| WT-24 | Handmatig (in de atelierproef): één vel dubbelzijdig afdrukken; vouwen; de naaivolgorde staat binnen elke wikkel, rechtop. |

## 4. Deel G: rugmaat en bindingsdiepte van een bestaand patroon wijzigen

### 4.1 Regels

| # | Regel |
| --- | --- |
| FW1 | Opdracht "Formaat wijzigen…" in de Studio (paneel Ontwerp en menu) en in de Bibliotheek (bij een patroon). |
| FW2 | Venster: huidige rugmaat en bindingsdiepte (alleen lezen); nieuwe rugmaat (210 / 297 / eigen maat 50–1000 mm, zoals New…); nieuwe bindingsdiepte (5–200 mm). Heeft het patroon meer maten: kies de maat die verandert, of "Maat toevoegen" (de oude maat blijft). Controleer eerst in het schema van het patroon (S2) hoe maten worden bewaard. |
| FW3 | **Methode langs de rug** (keuzelijst): (a) **Opnieuw verdelen**: alleen voor een patroon met motieven en een layout (fill, placements). De kern breidt het patroon opnieuw uit voor de nieuwe maat. Standaard als het patroon een layout heeft. (b) **Schalen**: elke x × (nieuw / oud). (c) **Vast vanaf kop**, **vast in het midden**, **vast vanaf staart**: de afstanden blijven gelijk vanaf dat punt. Standaard voor een getekend patroon zonder layout: vast in het midden. |
| FW4 | **Methode in de diepte:** (a) **Vast** (standaard): de afstand tot de rugrand blijft gelijk. (b) **Schalen**: elke d × (nieuw / oud). |
| FW5 | Na schalen springen gaten naar het raster. Is de afwijking groter dan 0 mm: Bound toont de grootste afwijking in mm vóór Toepassen. |
| FW6 | **Voorbeeld** in grijs (spook) op het canvas vóór Toepassen. Een gat buiten de rug, buiten de bindingsdiepte, of te dicht bij de rand volgens de controles: rood. Toepassen kan wel, maar de controles melden het daarna (geen blokkade, zodat je het kunt herstellen). |
| FW7 | Omslagen, haken, kruisingen, knopen, bindlijnen en modules gaan mee. Een omslag rond kop of staart blijft aan de kop of de staart. Een lijn tussen twee gaten blijft tussen dezelfde gaten. |
| FW8 | Vinkje "Als kopie bewaren" (standaard aan): het resultaat wordt een nieuw patroon "<titel> <maat>" in de Bibliotheek. Uit: het patroon zelf verandert. Bound maakt eerst een versie (N8). Toepassen is één stap in Ongedaan maken. |
| FW9 | Na Toepassen draaien de controles (K2). De draadlengte en de reeks komen uit de kern. |
| FW10 | Het patroonbestand houdt zijn vorm (B4). |

### 4.2 Tests

| # | Test |
| --- | --- |
| FT-1 | lotus 210 → 297, opnieuw verdelen → zelfde gaten als de kern geeft voor lotus op 297 (layout fill). |
| FT-2 | Getekend testpatroon 210 → 148, vast in het midden → elk gat op x − 31 (midden 105 → 74); vast vanaf kop → x gelijk. Schalen → x × 148/210, daarna op het raster; afwijking getoond. |
| FT-3 | Bindingsdiepte 15 → 10, vast → gat op d 12 rood in het voorbeeld; na Toepassen een melding van de controles. Schalen → d × 10/15. |
| FT-4 | Als kopie aan → oud patroon gelijk, nieuw patroon in de Bibliotheek. Uit → één versie extra; Ctrl+Z zet alles terug. |
| FT-5 | Patroon met maten 99 en 210: "Maat toevoegen" 148 → drie maten; 99 en 210 gelijk. |
| FT-6 | Omslagen en haken: tortoise 99 → 210 → elk aantal omslagen, haken en kruisingen gelijk. |

## 5. Deel H: motief invoegen in de Studio

### 5.1 Regels

| # | Regel |
| --- | --- |
| MI1 | Opdracht "Motief invoegen…" in de werkbalk en het menu van de Studio. Kies een vrije sneltoets; controleer de lijst van sneltoetsen (plan 0.7, 2.4) en noteer de keuze in de changelog. In de Bibliotheek: bij een motief de knop "Invoegen in het open ontwerp". |
| MI2 | Het venster toont de motiefbibliotheek: alleen geldige motieven, met miniatuur, naam, sterren en tags. Zoeken op naam en tag. |
| MI3 | Na de keuze verschijnt het motief als spook op het canvas, zoals Verplaatsen (M): pijltoetsen per rasterstap, Enter zet neer, Esc stopt. De lokale x = 0 van het motief (middellijn) volgt de cursor langs de rug. De rugrand van het motief ligt op de rugrand van het patroon. |
| MI4 | Neerzetten = één stap in Ongedaan maken. Het motief wordt een nieuwe module met de naam van het motief ("<motief>", "<motief> 2" …), met alle gaten, lijnen, omslagen, haken, kruisingen en knopen. |
| MI5 | Daarna werk je verder zoals met elke module: bewerken, Verplaatsen, Kopiëren, Spiegelen, Rij van kopieën (N7). De module is een kopie. Het motiefbestand verandert niet. |
| MI6 | Een gat van het motief buiten de rug of buiten de bindingsdiepte, of op een bestaand gat: dat gat kleurt rood in het spook; neerzetten kan dan niet. Een gat op precies hetzelfde punt als een bestaand gat: vraag "Gaten samenvoegen?" Ja / Nee. |
| MI7 | Raster van het motief anders dan het raster van het patroon: Bound zet de gaten op het raster van het patroon en toont de grootste afwijking in mm vóór het neerzetten. |
| MI8 | Een motief met omslagen "only first / last": in een patroon zonder layout gelden ze als gewone omslagen; Bound meldt dit eenmaal. |
| MI9 | In de motiefmodus is Motief invoegen uit (grijs, met de reden). |

### 5.2 Tests

| # | Test |
| --- | --- |
| MT-1 | Leeg patroon 210, lotus-motief invoegen op x 105 → zelfde gaten en lijnen als één plaatsing van lotus in de layout op 105. |
| MT-2 | Invoegen, daarna een gat verplaatsen → het motiefbestand is byte-gelijk aan het origineel. |
| MT-3 | Motief deels buiten de rug → rode gaten, Enter doet niets. |
| MT-4 | Motief met raster 2,5 in patroon met raster 1 → afwijking 0; raster 1,25 in raster 5 → afwijking getoond. |
| MT-5 | Ctrl+Z na neerzetten → patroon gelijk aan vóór het invoegen. |

## 6. Deel I: millimeters weergeven

### 6.1 Regels

| # | Regel |
| --- | --- |
| MM1 | Schakelaar "Millimeters weergeven" in de werkbalk en in het menu Weergave. Kies een vrije sneltoets (zoals MI1). Standaard uit. Bound onthoudt de laatste stand. |
| MM2 | Aan: een liniaal langs de lange zijde (langs de rug, kop tot staart) en een liniaal langs de korte zijde (bindingsdiepte), aan de rand van het canvas. |
| MM3 | Nul: langs de rug 0 = kop; in de diepte 0 = rugrand. Getallen in mm. |
| MM4 | Streepjes: kort elke 1 mm, middel elke 5 mm, lang met getal elke 10 mm. Een streepje dat minder dan 3 px van het vorige staat, verdwijnt (eerst de 1 mm, dan de 5 mm). Het getal staat altijd bij de lange streep. |
| MM5 | De linialen volgen zoom, slepen, Ware grootte, Passend, Rechtop (R) en Achterkant (B). De streepjes vallen precies op de lijnen van het raster (± 0,5 px). |
| MM6 | Een kleine markering op elke liniaal toont de plaats van de cursor. Bij een selectie: een licht vlak op de linialen van het begin tot het eind van de selectie. |
| MM7 | De linialen liggen in een vaste rand naast het canvas. Aan- of uitzetten verandert de schaal van het canvas niet. Het canvas schuift niet (VF1): de rand voor de linialen is er altijd, of het canvas krijgt een vaste verschuiving zonder zichtbare sprong van het ontwerp. |
| MM8 | Kleuren uit het thema; leesbaar in licht en donker. |

### 6.2 Tests

| # | Test |
| --- | --- |
| MMT-1 | Ware grootte, zoom 1: het streepje 100 staat 100 mm (in px volgens de kalibratie) van 0. |
| MMT-2 | Na zoom en slepen: streepje 50 valt op rasterlijn 50 (± 0,5 px). |
| MMT-3 | Bij een kleine zoom verdwijnen de 1 mm-streepjes; de 10 mm-getallen blijven. |
| MMT-4 | Rechtop aan: de liniaal langs de rug staat verticaal, 0 bij de kop. |
| MMT-5 | Aan en uit → de plaats van een gat op het scherm verandert niet (VT-1 uitgebreid). |

## 7. Deel B en C: plannen schrijven (niet bouwen)

Claude Code schrijft voor elk deel één plan in `docs/`, in de vorm van plan 0.7.1: doel, besluiten, maten of regels, opbouw, tests, werkplan, vragen aan mij (met een standaard). Taal: Nederlands, ASD-STE100-stijl. Bouw niets voor B en C.

- **B – meer rugmaten** (`docs/Bound – plan 0.8 wikkel voor rug 210 en 297.md`): stel maten voor wikkel-210 en wikkel-297 voor, afgeleid van de regels van wikkel-99 (verhoudingen, rug, stempelvak, schaal van de tekening, naaivolgorde binnenin). Noem per maat of hij op A4 of A3 past en hoeveel wikkels op een vel. Alle maten zijn vragen aan mij.
- **C – volle wikkel** (`docs/Bound – plan 0.8 volle wikkel.md`): een wikkel rond het hele boek. Welke maten komen uit het patroon (rugmaat, genaaide dikte) en welke niet (breedte van het boek, zoals BD2). Voorstel voor vouwen, overslag, plaats van de tekst en de naaivolgorde binnenin. Hergebruik van het register (WB7).

## 8 en 9. Werkplan en opdracht

Vervangen door "Bound – plan 0.7.2 splitsing in twee sessies (wikkel en studio).md".
