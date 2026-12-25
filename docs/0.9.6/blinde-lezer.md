# Blinde lezer 0.9.6 (MT57, MH13)

Stap G van ronde 0.9.5 "nieuwe vormen" (versie 0.9.6). De methode is die van `docs/0.9.5/blinde-lezer.md`: een lezer zonder context krijgt beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, met de legenda's, kolommen NODIG en pagina's met een vel. Per beeld schrijft hij op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. De maat is MH13: **een verschil in handeling, deel of plaats is een fout.**

Nieuw in deze ronde: drie lezers, elk met een eigen deelmap (`scripts/blind-096-delen.cjs`).

| Ronde | Map | Echte zinnen | Inhoud |
| --- | --- | --- | --- |
| g1 | `docs/0.9.6/blind-g1/deel-1`, `deel-2`, `deel-3` | `blind-g1-steekproef.json` (met per bestand het veld `deel`) | 199 beelden van 23 ontwerpen (67, 66 en 66), 9 keer NODIG (3 per deel), 5 vellen (2, 2 en 1), 2 legenda's per deel |
| g2 | `docs/0.9.6/blind-g2/deel-1`, `deel-2` | `blind-g2-steekproef.json` | 52 beelden van 12 ontwerpen (26 en 26), 3 keer NODIG (2 en 1), 2 legenda's per deel: de herstelde beelden van g1 en hun buren, door twee nieuwe lezers |

## Uitkomst per ronde

| | g1 | g2 |
| --- | --- | --- |
| Lezers | 3 | 2 (nieuw) |
| Beelden met een zin | 199 | 52 |
| Gelijk in handeling, deel en plaats (MH13) | 155 | 47 |
| Verschil of "ik zou het niet weten", in een recept van 0.9.6 | 12 | 2 (013, 019) |
| Een maat die ontbreekt, verkeerd staat of niet te plaatsen is, in een recept van 0.9.6 | 8 | 3 (007, 014, 025) |
| Verschil in een recept van de gewone doos (G22) | 24 | 0 |
| NODIG | 9: 7 goed, 2 hersteld | 3: goed gelezen (de twee herstelde regels van g1 ook) |
| Vel | 5: goed gelezen | – |
| Punten | 17 | 9 |
| Hersteld | 8 (G-1 … G-8; V636) | 4 (G-10 … G-13; V637) |
| Gesloten met een reden | 1 rij met 10 redenen (G-9) | 1 rij met 14 redenen (G-14) |
| Naar "Open" (0.9.7) | 8 (O-096-72 … O-096-79) | 4 (O-096-80 … O-096-83) |
| Na het herstel opnieuw blind gelezen | ja: g2 | **nee**: vastgelegd in `tests/h27-096-blind-g2.test.ts` en door mij bekeken |

De tellingen zijn mijn oordeel per rij (MH13), niet dat van de lezers. Elk punt heeft zijn slot: hersteld (met het besluit en een test), gesloten met een reden, of open met een nummer in `docs/status/0.9.6-vormen.md`. Er is geen derde lezing gedaan: wat na g2 is hersteld (G-10 … G-13), heeft geen lezer zonder context gezien.

## De 23 ontwerpen van g1

| Naam | Ontwerp | Waarom | Beelden |
| --- | --- | --- | --- |
| kaart-ladetoren | de kaart "Ladetoren" (LO1–LO3) | middendeel, rompen samenvoegen met linnen, tussenbodem, lade onderin met knop, pen en lus over de naad, ladeplanken en bovenplaat, lade passen met maat | 36 |
| ladetoren-manen | `LADETORENS` "5 halve manen links, 3 rechts" | lades met een halve maan (V623), ongelijke rompen | 6 |
| ladetoren-lusje-onderin | `LADETORENS` "de foto (5 lades met knoppen, een lade onderin)" | de lade onderin met een lusje | 4 |
| ladetoren-klep | `modulair-vorm-060@standaard` | een gevulde klep bovenop de rechter romp | 6 |
| ladetoren-dekseltje | `modulair-vorm-030@standaard` | een gevuld dekseltje bovenop, een inzet | 5 |
| ladetoren-klep-wand | `modulair-vormklep-002@standaard` | een klep onder de rand naar de linkerwand (V633) | 4 |
| kaart-toren | de kaart "Toren met lade en klep" (TO1–TO3) | helften, linnen scharnier, bakken verlijmen, torendeksel, lade en klep in een bak | 23 |
| toren-dak | `TORENS` "toren (dak)" | het dak, vijf bakken, pen en lus | 13 |
| toren-inzet | `TORENS` "inzet in de middelste bak" | drie bakken | 3 |
| toren-bakken | `modulair-vorm-019@klein` | een losse bak in elke bak | 3 |
| toren-klep-wand | `modulair-vormklep-001@standaard` | een klep onder de rand naar de voorwand (V633) | 4 |
| kaart-zwenkdoos | de kaart "Zwenkdoos" (ZN1–ZN4) | gaten, armen, splitpennen (de twee nieuwe tekens), zwenkbakken | 25 |
| zwenk-pen-2, zwenk-pen-8 | `ZWENKDOZEN` "splitpen 2" en "splitpen 8" | de dunne en de dikke splitpen (V567) | 4 en 4 |
| zwenk-naad-lusje | `modulair-vormzwenk-001@standaard` | een lade met een lusje aan de naad (V630), een inzet | 6 |
| zwenk-naad-maan | `modulair-vormzwenk-002@klein` | een lade met een halve maan aan de naad, een losse bak | 5 |
| zwenk-klep | `modulair-vorm-002@standaard` | een gevulde klep op een zwenkbak, een etiketvak op een wand, blokjes | 8 |
| kaart-sierdoos | de kaart "Doos met gevuld deksel, voetjes en etiketvak" (SI1–SI3) | vulling, voetjes met mal, etiketvak | 20 |
| sier-scharnier | `SIERDOZEN` "scharnier met blokjes, een gevulde klep en een etiketvak" | de sierkeuzes bij een scharnier | 4 |
| sier-gekocht | `SIERDOZEN` "magneet met gekochte voetjes" | gekochte voetjes | 2 |
| sier-frontplaat | `SIERDOZEN` "Sieradendoos met een etiketvak op de frontplaat" | het etiketvak op een frontplaat | 5 |
| reeks-doos | `SIERDOZEN` "8 lades boven elkaar" | een reeks lades in een gewone doos (LO3) | 6 |
| eigen-module | `SIERDOZEN` "eigen module" | een geplaatste eigen module (EG2) | 3 |

## Wat niet in g1 staat, en waarom

De 23 handleidingen hebben samen 2417 beelden; 199 staan in g1 (de opdracht vroeg 150 tot 200).

- **Recepten die gelijk zijn aan een gewone doos**: bak bouwen, bak binnen bekleden, steunen, schotten, dichte bovenkant bekleden, losse bak bouwen en bekleden, lade bouwen en binnen bekleden, klep bekleden (bovenkant, scharniersteun, linnen, lipje, onderkant), inzet maken, kast en magneten, karton snijden. Niet gewijzigd in 0.9.6.
- **Herhalingen binnen een nieuw recept**: het beeld "leg het vel plat en smeer het in" (één keer per recept), de gespiegelde helft (de rechter strook van "Rompen aan het middendeel": 4c, 4d, 4g, 4h; helft B van de toren op 2 beelden na), het tweede en derde vel van het middendeel, de lade onderin (bouwen en bekleden: gelijk aan een gewone lade).
- **Hetzelfde recept in een tweede ontwerp**: uit de 19 ontwerpen naast de kaarten alleen de beelden waar het ontwerp verschilt (de splitpen van 2 en 8, de halve maan, het lusje, de vulling op een klep en een dekseltje, de klep naar een wand, het etiketvak op een frontplaat en op een zwenkbak, gekochte voetjes). Middendeel, rompen samenvoegen, armen en gaten staan volledig alleen bij de kaart.
- **Niet geëxporteerd**: de zwenkdoos met de laagste en de hoogste bakken (hb 32 en 121), ladetorens met 10 en 12 lades, de ladetoren met een frontplaat uit een bestand (V627), een deurtje in een zwenkbak, de Engelse handleidingen. De recepten zijn dezelfde; alleen maten en aantallen verschillen.
- **Legenda's**: elke handleiding toont alleen de tekens die zij gebruikt (16 verschillende in 23 handleidingen). Elke lezer krijgt er 2, die samen elke regel van alle 23 bevatten (`legenda-1`: zwenk-naad-lusje, met de twee nieuwe tekens; `legenda-2`: kaart-ladetoren).

De kolommen NODIG: kaart-ladetoren 7 (rompen aan het middendeel), 22 (sluiting), 24 (ladeplanken, V635), 25 (bovenplaat, V635); kaart-zwenkdoos 13 (gaten in de arm), 14 (armen op de doos); kaart-sierdoos 11 (vulling), 17 (voetjes); kaart-toren 7 (scharnier van linnen). De vellen: kaart-zwenkdoos 23 en 24 (grijsbord), kaart-ladetoren 102 (linnen), kaart-sierdoos 20 (grijsbord 1 mm, het etiketvak), kaart-toren 58 (P1, helft A buiten).

## Beelden maken

De SVG's staan in `docs/0.9.6/svg/` (niet in git, 172 MB). De export schrijft ook PDF's naar `docs/0.9.6/pdf/`; die zijn na de export van g1 verwijderd (stap H maakt ze na het herstel).

```
MAP=docs/0.9.6 EXPORT085=1 ZWAAR=1 KAART=kaart-toren,kaart-ladetoren,kaart-zwenkdoos,kaart-sierdoos,toren-dak,toren-inzet,toren-bakken,toren-klep-wand,ladetoren-manen,ladetoren-lusje-onderin,ladetoren-klep,ladetoren-dekseltje,ladetoren-klep-wand,zwenk-pen-2,zwenk-pen-8,zwenk-naad-lusje,zwenk-naad-maan,zwenk-klep,sier-scharnier,sier-gekocht,sier-frontplaat,reeks-doos,eigen-module npx vitest run tests/h27-export-085.zwaar.test.ts
export BEELDEN="kaart-ladetoren:2c,2d,4a,4b,4e,4f,5a,5c,5d,5e,5j,6b,6g,6h,7c,8a,8b,12a,13a,13b,14b,14c,14d,14e,15a,15b,15c,15d,15e,18c,19a,19b,23a,24b,30a,30b;ladetoren-manen:13c,14j,14k,16b,25a,34b;ladetoren-lusje-onderin:11a,11b,11c,13b;ladetoren-klep:23f,27a,27b,33b,33c,34b;ladetoren-dekseltje:16a,16b,18b,20a,20b;ladetoren-klep-wand:6j,21b,21c,24b;kaart-toren:2b,4a,4b,5b,5c,5e,6b,10b,10e,19b,21b,21c,32a,32b,32c,33a,33b,33c,35b,37a,37b,38a,38b;toren-dak:2c,2d,5d,6g,6k,7a,7b,7d,7e,8f,13e,14a,14b;toren-inzet:17c,17d,22b;toren-bakken:16a,24b,30b;toren-klep-wand:26b,26c,32a,32b;kaart-zwenkdoos:4a,4b,4c,7a,7b,7c,8d,8e,9c,9e,10a,10b,11a,11b,11c,11d,13a,13b,13c,13d,13e,13f,13g,15a,15b;zwenk-pen-2:4c,10b,11a,13b;zwenk-pen-8:8e,10b,11a,13b;zwenk-naad-lusje:6e,10c,27a,27b,29b,31b;zwenk-naad-maan:9e,20a,32b,32c,33b;zwenk-klep:19a,19c,22a,22b,28b,28c,32c,33b;kaart-sierdoos:5d,5e,5f,6a,6b,6c,8a,8b,9b,9f,11e,12a,12b,13b,13c,13d,14a,14b,15a,15b;sier-scharnier:6b,9b,15c,22c;sier-gekocht:10b,10c;sier-frontplaat:22e,23a,23c,30a,30c;reeks-doos:5c,6a,9a,11b,16b,17b;eigen-module:9a,9b,10a"
NODIG="kaart-ladetoren:7,22,24,25;kaart-zwenkdoos:13,14;kaart-sierdoos:11,17;kaart-toren:7" BLADEN="kaart-zwenkdoos:23,24;kaart-ladetoren:102;kaart-sierdoos:20;kaart-toren:58" ZAAD=96 node scripts/blind-090.cjs docs/0.9.6/svg docs/0.9.6/blind-g1 docs/0.9.6/blind-g1-steekproef.json
node scripts/blind-096-delen.cjs docs/0.9.6/svg docs/0.9.6/blind-g1 docs/0.9.6/blind-g1-steekproef.json
```

De beelden van g1 zijn gemaakt vóór het herstel dat op hun lezing volgt; dezelfde opdracht geeft daarna de herstelde beelden.

## Uitkomst

Drie lezers (een per deelmap) lazen g1 op 25 december 2026. Hun antwoorden staan letterlijk in `docs/0.9.6/blind-g1-antwoord.json` (74, 73 en 72 antwoorden: 213 bestanden, alle 199 beelden, 9 kolommen NODIG en 5 vellen). Geen lezer gaf niets terug en geen bestand is overgeslagen; er staat dus geen ongelezen beeld op de lijst voor g2.

| | g1 |
| --- | --- |
| Beelden met een zin | 199 |
| Goed gelezen (handeling, deel en plaats gelijk) | 155 |
| Verschil in handeling, deel, plaats of aantal, of "ik zou het niet weten" (MH13), in een recept van 0.9.6 | **12** (043, 056, 063, 069, 081, 097, 102, 117, 147, 151, 171, 185); alle hersteld (G-1, G-3, G-5, G-8) |
| Een maat die ontbreekt of verkeerd staat, in een recept van 0.9.6 | **8** (010, 020, 042, 065, 127, 159, 174, 187); alle hersteld (G-1, G-2, G-4) |
| Verschil in een recept van de gewone doos (G22) | **24** (009, 025, 028, 031, 041, 045, 052, 053, 060, 061, 079, 082, 098, 103, 109, 116, 133, 140, 144, 146, 149, 157, 181, 199); niet hersteld, open (O-096-73 … O-096-79) |
| NODIG (9) | 7 goed gelezen; nodig-1 (welke maat bij welke naad) en nodig-7 (teken met gewicht bij "zonder gewicht") hersteld (G-7, G-6); de andere vragen zijn van de oude kolom (O-096-78) |
| Vel (5) | goed gelezen; vragen over de oude opmaak van het snijvel (O-096-78) |
| Bevindingen | G-1 … G-8 hersteld (V636); O-096-72 … O-096-79 open; G-9 gesloten met een reden |

De telling is mijn oordeel per rij (MH13), niet dat van de lezers: 155 + 12 + 8 + 24 = 199.

## Verschillen (MH13)

Alleen de rijen waar de lezer iets anders zou doen dan de zin, een maat mist, of het niet weet. Woordkeus telt niet.

| Nr. | Beeld | Zin | De lezer | Oorzaak in de tekening | Oordeel |
| --- | --- | --- | --- | --- | --- |
| 185 | zwenk-naad-lusje 27b | "Steek het lusje door de snede." | het lusje onder of tegen de wand; geen snede te zien | de punt van de pijl lag op de snede van 6 mm; het lusje hing vlak voor het front; geen loep | **Verschil in plaats.** Hersteld (G-1) |
| 063 | ladetoren-lusje-onderin 11b | "Steek het lusje (72,5 mm) dubbel door de snede: ± 19 mm blijft buiten." | het lusje tegen het front; "ik zie geen gleuf" | hetzelfde | **Verschil in plaats.** Hersteld (G-1) |
| 117 | zwenk-naad-lusje 29b | "Schuif de lade helemaal in vak 1." | "meet iets bij het blokje op het front" | het lusje had de oranje contour en de pijl wees erop | **Verschil in handeling en deel.** Hersteld (G-1) |
| 010 | zwenk-naad-lusje 27a | "Snijd een snede van 6 mm in LV1Z, 71,5 mm van de rand." | snijdt op 71,5; "op welke hoogte?" | de hoogte stond niet in de zin en niet in het beeld | **Maat ontbreekt.** Hersteld (G-1) |
| 065, 159 | kaart-zwenkdoos 7a, 7b | "Merk op BZ: 70,1 en 98,6 van het buiteneind, 20 boven de onderkant (mm)." | merkt op 70,1 en 98,6; de hoogte niet gelezen | de 20 lag buiten de loep en was op papier korter dan 8 mm: weggelaten (SH3b) | **Maat ontbreekt.** Hersteld (G-2) |
| 174, 020 | zwenk-klep 19a, sier-frontplaat 23a | "Houd EV1Z los voor CZ1: 62 mm van links, 12 mm van onder." | 62 (57) van links; de maat van onder niet gelezen | hetzelfde | **Maat ontbreekt.** Hersteld (G-2) |
| 127, 187 | ladetoren-klep 27a, zwenk-klep 22a | "Smeer dun lijm op KL1…: 5 mm van de rand, 10 mm van het scharnier." | 5 mm rondom; de 10 niet gelezen | hetzelfde | **Maat ontbreekt.** Hersteld (G-2) |
| 097, 056, 147 | zwenk-pen-2, zwenk-pen-8, kaart-zwenkdoos 10b | "Prik beide gaten … mm wijd door de drie lagen van ZA." | "pennen insteken of gaten prikken? Geen teken" | twee pijlen omlaag op een rondje; geen gereedschap | **"Ik zou het niet weten".** Hersteld (G-3) |
| 151, 081 | kaart-zwenkdoos 4c, zwenk-pen-2 4c | "Prik alle 8 gaten in B2 en B1 … mm wijd." | "een gat prikken of een ringetje indrukken?"; prikt 4 gaten in de voorwand | hetzelfde; het beeld toont alleen de voorwand | **Verschil in handeling en aantal.** Hersteld (G-3) |
| 042 | kaart-zwenkdoos 9c | "Knip de hoeken af onder 45°, 9,5 mm van de plaat." | knipt de hoeken; "de 9,5 staat buiten het papier" | de maat stond op de tafel (het vel ligt 6 hoger) en de 9,5 klopt niet met het snijvel (8,5) | **Maat verkeerd.** Hersteld (G-4); de regel open (O-096-72) |
| 043, 171, 102 | kaart-zwenkdoos 8e, zwenk-pen-8 8e, kaart-sierdoos 11e | "Druk aan en laat onder gewicht drogen." | drukt aan; drogen en gewicht niet gelezen ("geen handeling") | alleen het teken van aandrukken | **Deel van de handeling ontbreekt.** Hersteld (G-5) |
| nodig-7 | kaart-sierdoos, "Vulling" | "Droogtijd: 10 minuten, zonder gewicht: …" | "het teken toont een gewicht en de tekst verbiedt het" | het teken van drogen heeft altijd een gewicht | **Tegenstrijdig.** Hersteld (G-6) |
| nodig-1 | kaart-ladetoren, "Rompen aan het middendeel" | linnen 22 × 130, 20 × 130 | "welke maat hoort bij welke naad?" | vier namen en dan twee maten op één regel | **"Ik zou het niet weten".** Hersteld (G-7) |
| 069 | kaart-ladetoren 5c | "Leg vel P19 op NB, op de merktekens, en wrijf het glad." | "geen pijl, geen contour, geen teken: ik weet niet wat ik doe" | de pijl had geen lengte (begin = eind) | **"Ik zou het niet weten".** Hersteld (G-8) |
| 031, 041, 052, 079, 082, 181 | de klep plaatsen (6 ontwerpen) | "Druk de scharniersteun … tegen de …wand; …" | drukt of schuift de klep | de steun is niet te onderscheiden | **Verschil in deel.** Oud recept: O-096-73 |
| 028, 025, 061, 109, 140, 103, 116, 149 | kaart-toren, toren-dak, kaart-ladetoren (bakkentoren) | zie O-096-74 | het verkeerde doel, de verkeerde wand, een maat als afstand gelezen, of niet te lezen | de beelden van de bakkentoren | **Verschil in deel of plaats.** Oud recept: O-096-74 |
| 133, 098 | kaart-toren 10b, sier-frontplaat 30a | "Leg het begin van de strook tegen de korte wand …"; "Houd LF1, EV1 los voor de opening …" | de binnenkant van de wand; de lade inschuiven | het recept van de gewone bak en van de frontplaat | **Verschil in plaats en handeling.** Oud recept: O-096-75 |
| 045, 053, 060, 144 | ladeplanken op de mal | "Zet de ladeplank op de mal van … mm, …" | één plank; hoeveel mallen en welke plank? | de pijl wijst naar één plank; één code op meer platen | **Verschil in aantal.** Oud recept: O-096-76 |
| 009, 157, 199, 146 | kaart-ladetoren 5a, 6h, 6g, 5j | "Leg het middendeel op de achterkant …", "Zet het middendeel weer rechtop.", "Zet het middendeel … op het vel …" | kantelt, maar "om welke as, naar welke kant, en gaan de rompen mee?" | de draaipijl van 90° van het oude recept | **Verschil in richting.** Oud recept: O-096-79 |

## Bevindingen

Elk hersteld punt heeft een test in `tests/h27-096-blind.test.ts` die eerst rood was, en geldt alleen in de nieuwe vormen (`nieuweVorm096`: de toren, de zwenkdoos, de ladetoren, een romp die als losse doos wordt gebouwd, de sierkeuzes). Een doos met één romp houdt haar uitvoer: de 1568 regels van de matrix van vóór 0.9.6 zijn gelijk (G22). Het besluit is V636 (27.32; akkoord bij STOP 3).

| Nr. | Beeld | Wat de lezer deed | Wat de zin zegt | Oorzaak in de tekening | Herstel |
| --- | --- | --- | --- | --- | --- |
| G-1 | het lusje van een lade in een zwenkbak, een torenbak en onderin de ladetoren (185, 063, 117, 010) | het lusje onder of tegen de wand; iets meten bij het blokje; snijden zonder hoogte | door de snede; de lade inschuiven; de snede op een plaats | de pijl bedekte de snede; het lusje was het actiedeel bij het inschuiven; de hoogte ontbrak | het lusje hangt 28 voor het front, de pijl stopt 4 voor de snede, de loep staat op het lusje en de snede; de zin van de snede noemt opzij en onder, met de maat; bij het inschuiven is het lusje geen actiedeel en staat de pijl ernaast. Het herstel van 0.9.5 (G-2 daar) gold nog niet in de nieuwe vormen |
| G-2 | een maat uit de zin die niet in het beeld stond (065, 159, 174, 020, 127, 187) | de maat niet gelezen | 20 boven de onderkant; 12 van onder; 10 van het scharnier | SH3b: naast een loep viel een maat weg die op papier korter is dan 8 mm | de vlag `toon` op die maten: zij staan in het beeld zelf (niet in de loep: daar viel het getal op de rand) |
| G-3 | de gaten prikken (097, 056, 147, 151, 081) | pennen insteken, een ringetje indrukken, of 4 gaten in plaats van 8 | prik de gaten, zo wijd, in beide wanden | alleen pijlen; alleen de voorwand | per gat een getekende priem met de naam "priem"; het teken "× 2" bij de doos en de zwenkbak (de andere wand). Geen nieuw teken (W17) |
| G-4 | de hoeken van het vel van een arm (042) | de maat stond buiten het papier | 9,5 mm van de plaat | de maat lag op de tafel; het snijvel heeft 8,5 | de zin en de maat noemen 8,5, gemeten op het vel. Het verschil met N10 (9,5): O-096-72 |
| G-5 | de lagen van een arm en van een voetje, laatste beeld (043, 171, 102) | alleen aandrukken | aandrukken en onder gewicht laten drogen | alleen het teken van aandrukken | het teken van drogen met de tijd (10 min) erbij |
| G-6 | NODIG bij de vulling (nodig-7) | "teken en tekst spreken elkaar tegen" | zonder gewicht | het teken van drogen toont een gewicht | bij "zonder gewicht" staat het teken niet; de tekst blijft |
| G-7 | NODIG bij "Rompen aan het middendeel" (nodig-1) | weet niet welke maat bij welke naad hoort | twee buitenstroken van 22 × 130 en twee binnenstroken van 20 × 130 | de namen en de maten op één regel | een regel per maat, elk met haar naden |
| G-8 | het vel op de bovenplaat van het middendeel (069) | weet niet wat te doen | leg het vel op NB | de pijl had geen lengte: de eerste drie hoeken van het vel liggen op één lijn | de normaal van de hele omtrek; de pijl komt van de kant van het vel |

Zelf bekeken na het herstel (PNG): kaart-zwenkdoos 4a, 4b, 4c, 7a, 7b, 7c, 8e, 9c, 10b; zwenk-pen-2 10b; zwenk-naad-lusje 27a, 27b, 29b; ladetoren-lusje-onderin 11b; kaart-toren 19a, 19b; zwenk-klep 19a, 22a; sier-frontplaat 23a; kaart-sierdoos 6a, 11e en de kolom NODIG van de vulling; kaart-ladetoren 5c en de kolom NODIG van de rompen. Wat ik zag en niet kon verbeteren: in ladetoren-lusje-onderin 11b is het lusje lang (72,5 dubbel) en valt de snede op de rand van de loep; in het beeld zelf is zij wel te zien, voor de punt van de pijl. In zwenk-naad-lusje 27b ligt de snede in de loep dicht bij de rand. Beide beelden staan in g2.

### Open: oude recepten (niet hersteld, G22)

Deze punten zitten in recepten die een doos met één romp ook gebruikt. Herstel verandert oude kaarten; zij staan in `docs/status/0.9.6-vormen.md` onder "Open", voor ronde 0.9.6 (versie 0.9.7).

| Nr. | Punt | Beelden |
| --- | --- | --- |
| O-096-72 | de hoekmarge van het vel van een arm: 8,5 op het snijvel, 9,5 volgens N10 (een regel; voorstel in de status) | 042 |
| O-096-73 | "Druk de scharniersteun tegen de wand": de steun is niet te onderscheiden, de lezer drukt de klep | 031, 041, 052, 079, 082, 181 |
| O-096-74 | de bakkentoren in de toren: helft op het vel, omslag naar binnen, bak in de helft, het lipje met de pen, sneden, strook over de spleet | 028, 025, 061, 109, 140, 103, 116, 149, 108, 019, 064, nodig-9 |
| O-096-75 | de strook om een losse romp en de frontplaat passen | 133, 027, 098 |
| O-096-76 | ladeplanken op de mal | 045, 053, 060, 144 |
| O-096-77 | de open punten van 0.9.5 in de nieuwe vormen: "meet na" zonder maat, pijlen zonder volgorde, strookjes zonder naam, het losse cijfer 1, lange aanwijslijnen, gewicht op een staand vlak | 049, 071, 107, 132, 180, 183; 047, 089, 155, 190, 068; 084, 198; 087, 093, 177, 011 |
| O-096-78 | NODIG, snijvel en legenda | nodig-2, -3, -4, -5, -6, -8; vel-1 … vel-5 |
| O-096-79 | het middendeel kantelen en op het vel zetten | 009, 157, 199, 146 |

### G-9: gesloten met een reden

- **Geen lijm in het beeld van het plaatsen** (de vulling, de inzetbak, de klep, de strook): de lijm staat in het beeld ervoor en in NODIG; de handeling is goed gelezen. Zoals G-15 van 0.9.5.
- **Beelden "zonder handeling"** (008, 021, 026, 035, 048, 050, 051, 057, 075, 092, 105, 122, 131, 143, 161, 162): het zijn beelden "klaar" of "druk aan en laat drogen" van een hele stap; de lezer las "niets doen" of "aandrukken en laten drogen", en dat is de handeling.
- **Dezelfde code op gelijke delen** (ZA tot 8 keer, LV1): acht gelijke armen dragen één code (BT13); de handeling is goed gelezen.
- **De kubus draait mee met de camera** en **twee legenda's per lezer**: elke handleiding heeft één legenda met alleen haar eigen tekens; de lezer kreeg er twee omdat hij beelden uit 23 handleidingen las.
- **005 en 014 zijn gelijk**: de splitpen van 2 ziet er op de doos hetzelfde uit als die van 4; een keuze van de steekproef.
- **110** ("7,7 + 70,5 + 7,7 is geen 85,5"): de beklede arm is 85,9 lang (85,5 karton en twee keer 0,2 papier); de maten kloppen.
- **044** ("wat is 9,5?"): de lezer schuift de lade in en meet 9,5 bij het front: gelijk aan de zin.
- **176** ("Draai de bak terug"): de lezer mist de stand van het vorige beeld; in de handleiding staat dat beeld ernaast.
- **036, 078, 186** (de benen van de splitpen plat vouwen): gelezen uit de doorsnede; de handeling is gelijk.
- **038, 130** (het papier in het gat insnijden): goed gelezen.

## Tweede lezing (g2)

In g2 staan de herstelde beelden en hun buren uit dezelfde stap: de gaten (kaart-zwenkdoos 4a, 4b, 4c, 7a, 7b, 7c, 10a, 10b; zwenk-pen-2 4c, 10b; zwenk-pen-8 4c, 10b), de arm (8d, 8e, 9b, 9c, 9d; zwenk-pen-8 8e) met de splitpen (11a, 13a), het lusje (zwenk-naad-lusje 27a, 27b, 27c, 29a, 29b; ladetoren-lusje-onderin 11a, 11b, 11c, 13b; kaart-toren 19a, 19b, 19c, 21b), het etiketvak en de voetjes (kaart-sierdoos 6a, 6b, 6c, 11e, 13c; zwenk-klep 19a, 19b, 19c; sier-frontplaat 23a, 23b; sier-scharnier 6a), de vulling op een klep (zwenk-klep 22a, 22b; ladetoren-klep 27a, 27b) en het vel op het middendeel (kaart-ladetoren 5b, 5c, 5d, 5g). NODIG: kaart-sierdoos 11 (vulling), kaart-ladetoren 7 (de stroken), kaart-zwenkdoos 13 (gaten; niet veranderd, ter vergelijking). Er is geen beeld uit g1 dat ongelezen bleef.

```
MAP=docs/0.9.6 EXPORT085=1 ZWAAR=1 KAART=kaart-zwenkdoos,zwenk-pen-2,zwenk-pen-8,zwenk-naad-lusje,zwenk-klep,ladetoren-lusje-onderin,kaart-toren,kaart-sierdoos,kaart-ladetoren,ladetoren-klep,sier-frontplaat,sier-scharnier npx vitest run tests/h27-export-085.zwaar.test.ts
export BEELDEN="kaart-zwenkdoos:4a,4b,4c,7a,7b,7c,8d,8e,9b,9c,9d,10a,10b,11a,13a;zwenk-pen-2:4c,10b;zwenk-pen-8:4c,8e,10b;zwenk-naad-lusje:27a,27b,27c,29a,29b;ladetoren-lusje-onderin:11a,11b,11c,13b;kaart-toren:19a,19b,19c,21b;kaart-sierdoos:6a,6b,6c,11e,13c;zwenk-klep:19a,19b,19c,22a,22b;ladetoren-klep:27a,27b;sier-frontplaat:23a,23b;sier-scharnier:6a;kaart-ladetoren:5b,5c,5d,5g"
NODIG="kaart-sierdoos:11;kaart-ladetoren:7;kaart-zwenkdoos:13" ZAAD=97 node scripts/blind-090.cjs docs/0.9.6/svg docs/0.9.6/blind-g2 docs/0.9.6/blind-g2-steekproef.json
DELEN=2 node scripts/blind-096-delen.cjs docs/0.9.6/svg docs/0.9.6/blind-g2 docs/0.9.6/blind-g2-steekproef.json
```

Twee nieuwe lezers (een per deelmap) lazen g2 op 25 december 2026, met het antwoordblad van g1. Hun antwoorden staan letterlijk in `docs/0.9.6/blind-g2-antwoord.json` (30 en 29 antwoorden: 59 bestanden, alle 52 beelden, 3 kolommen NODIG en de 2 legenda's van elk deel). Geen lezer gaf niets terug en geen bestand is overgeslagen.

### Wat het herstel van g1 deed

| Punt van g1 | Beelden in g2 | De lezer in g2 | Oordeel |
| --- | --- | --- | --- |
| G-1: het lusje | 024, 034, 049 (door de snede); 045 (inschuiven); 027, 030, 052 (de snede) | "van buiten door de sleuf"; "schuif de lade helemaal in"; de snede met opzij en onder, elk met de maat | **Hersteld.** Nieuw: de loep toont de snede niet (G-11); het front is grijs met het teken "doorzichtig" (G-13) |
| G-2: een maat uit de zin | 002, 015, 023, 039 (de 20 van de gaten); 043, 050 (de 10 van het scharnier); 007, 014, 017, 025 (het etiketvak van onder) | de 20 en de 10 gelezen; 48,5 van onder gelezen (017); 13,5 en 12 "van waar tot waar?" (007, 025); de 2 niet als plaats gelezen (014) | **Hersteld bij de gaten en de vulling; bij het etiketvak niet genoeg**: G-10 |
| G-3: de gaten prikken | 001, 009, 018, 020, 028, 035, 048 | "prik met de priem", 2 × 2 en 4 × 2 gaten | **Hersteld.** Nieuw: de priem is "een dikke vierkante paal" (G-12) |
| G-4: de hoeken van het vel van een arm | 029 | "8,5 mm van de hoek van de strook" | **Hersteld** |
| G-5: drogen | 012, 037, 040 | "aandrukken en 10 minuten onder gewicht laten drogen" | **Hersteld** |
| G-6: NODIG bij de vulling | nodig-1 | "10 minuten laten drogen, zonder gewicht" | **Hersteld** |
| G-7: NODIG bij de linnen stroken | nodig-2 | 22 × 130 bij B L–NC L en B R–NC R, 20 × 130 bij C L–NC L en C R–NC R | **Hersteld** (het aantal: G-14) |
| G-8: het vel op het middendeel | 022 (P19 op NB); 019 (P21 op NC) | 022: "het ingelijmde papier P19 tegen de wand NB"; 019: "schuif een los paneel C tegen NC" | **Hersteld op NB; op NC niet**: O-096-80 |

### Verschillen in g2 (MH13)

| Nr. | Beeld | Zin | De lezer | Oorzaak in de tekening | Oordeel |
| --- | --- | --- | --- | --- | --- |
| 014 | sier-frontplaat 23a | "Houd EV1 los voor LF1: 57 mm van links, 2 mm van onder." | 57 van links; "wat is de 2? Geen maat voor de hoogte" | het bord hing 30 voor de wand en lag op papier over zijn eigen plaats: de maat eindigde midden in het bord | **Maat niet te plaatsen.** Hersteld (G-10) |
| 007, 025 | sier-scharnier 6a, zwenk-klep 19a | "… 67 mm van links, 13,5 mm van onder."; "… 62 mm van links, 12 mm van onder." | de getallen gelezen; "van waar tot waar?"; in 025 bedekt de loep de hoek waar de maat begint | hetzelfde; de loep op het bord | **Maat niet te plaatsen.** Hersteld (G-10) |
| 019 | kaart-ladetoren 5g | "Leg vel P21 op NC, op de merktekens, en wrijf het glad." | "schuif een los kartonnen paneel C tegen NC" | de romp staat voor de korte wand NC; haar wand is doorzichtig en de pijl begint bij een wand C | **Verschil in deel.** Niet hersteld: O-096-80 |
| 013 | kaart-zwenkdoos 11a | "Steek een splitpen door elke arm (ZA) en door het gat in B2." | vier splitpennen door arm en wand, maar "twee aan de korte kant (wand C)" | de armen hangen 25 voor de wand: op papier liggen de twee linker armen links van de hoek | **Twijfel over de plaats.** Niet hersteld: O-096-81 |

### Bevindingen van g2

Elk hersteld punt heeft een test in `tests/h27-096-blind-g2.test.ts` (12 tests; 10 waren eerst rood: 7 in een kopie zonder het herstel, 1 na de eerste matrix en 2 na de eerste zware tests) en geldt alleen in de nieuwe vormen. Het besluit is V637 (27.32; akkoord bij STOP 3). **Deze beelden zijn na het herstel niet opnieuw blind gelezen.**

| Nr. | Beeld | Wat de lezer deed of zei | Oorzaak in de tekening | Herstel |
| --- | --- | --- | --- | --- |
| G-10 | "Houd het etiketvak los voor de wand" (007, 014, 025; 017 goed) | de maat van onder niet als plaats gelezen; "van waar tot waar?" | het bord hing op papier over zijn plaats; de loep bedekte de hoek | V637 (1): het bord hangt 1,6 keer zijn hoogte plus 8 voor de wand (ten minste 30); de plaats staat gestreept op de wand; de maat van links staat boven de plaats, de maat van onder aan de andere kant; geen loep, behalve als het bord of de hoofdmaat op papier korter is dan 8 mm (SH3e en BC7 gaan voor: de eerste matrix was daarop rood in 29 ontwerpen, de zware tests van de handleiding in 4) |
| G-11 | "Steek het lusje door de snede" (024, 034, 049) | de handeling goed; "de sleuf is niet te zien, ook niet in de loep"; "in de loep ligt het lusje ver van de sleuf" | de loep stond op het midden van lusje en snede samen; bij een lang lusje viel de snede op de rand | V637 (2): de loep staat 12 voor de snede: de snede heel in beeld en het begin van het lusje erbij. Toont zij daar geen lusje (een kleine tekening: 10 en 12 lades per romp; BC25 was daarop rood), dan schuift zij terug naar het lusje |
| G-12 | de priem (001, 028, 035) | de handeling goed; "een dikke vierkante paal zonder punt; ik herkende hem alleen door het woord" | één balk van 3 × 3 × 30 | V637 (3): een naald (1 dik, 16 lang) aan een heft (4 dik, 14 lang); de naam wijst naar het heft |
| G-13 | de snede van een lusje (030, 052) | de handeling goed; "de wand is egaal grijs: doorzichtig, of zonder papier?" | het papier van het front was een geest; het teken "doorzichtig" stond erbij | V637 (4): het front houdt zijn papier en het teken staat er niet (zoals een lade in een losse bak sinds 0.9.5) |

Zelf bekeken na het herstel (PNG): sier-frontplaat 23a en 23b, kaart-sierdoos 6a, sier-scharnier 6a, zwenk-klep 19a; zwenk-naad-lusje 27a en 27b, ladetoren-lusje-onderin 11b, kaart-toren 19b; kaart-zwenkdoos 4c, 7c, 10b en 11a. Niet bekeken: een beeld met een klein bord of een korte maat dat zijn loep houdt, en de loep die terugschuift bij 10 en 12 lades per romp (die beelden zijn zoals vóór V637 of er dichtbij; zij liggen vast in een test en in BC7 en BC25). Wat ik zag en liet staan: in kaart-sierdoos 6a (een hoge doos) ligt het bord op papier nog voor de onderste hoek van zijn plaats; de omtrek en de twee maten zijn te lezen. In zwenk-naad-lusje 27a staat het getal 71,5 nog los van zijn maatlijn (O-096-82).

### Open na g2

| Nr. | Punt | Beelden | Waarom niet hersteld |
| --- | --- | --- | --- |
| O-096-80 | het vel op een korte wand NC van het middendeel van de ladetoren: de romp staat ervoor, half doorzichtig; de lezer verschuift een wand van de romp | 019 | een recept van 0.9.6 (LO1), maar het herstel is een keuze: de romp opengeklapt tekenen, of de stap vóór "Rompen aan het middendeel" zetten. Niet zelf ingevuld |
| O-096-81 | de armen op de doos: op welke wand komen de twee armen bij de hoek? | 013 | geprobeerd: een richtlijn van het gat in de arm naar het gat in de wand; zij valt op papier achter de arm en is niet te zien. Teruggedraaid. Voorstel: de camera recht op de wand, of één paar armen per beeld |
| O-096-82 | een getal dat ver van zijn maatlijn staat, zonder verwijslijn (71,5 en 56,3) | 030, 052 | de plaats van een getal is van de tekenlaag (HT3 a), ook voor de oude kaarten (G22) |
| O-096-83 | de lange zijden van het vel om een arm vouwen: flappen, geesten en pijlen over elkaar ("het minst leesbare beeld"); de klep met haar steun bij de vulling: de plaat lijkt te zweven of over de tafelrand te hangen | 011; 010, 031, 043, 050 | het recept van de plaat en de stand van de klep, ook van de gewone doos (G22). De handeling is in alle vijf goed gelezen |

Ook in g2 gezien en al open: "meet na" zonder maat (041, 042, 045), drogen onder gewicht op een staande wand (004, 038), het losse cijfer 1 (033), pijlen zonder volgorde (032): O-096-77; onderdelen onder "Hulpmiddelen" en "Nodig" zonder delen (nodig-1, nodig-3): O-096-78.

### G-14: gesloten met een reden

- **Maten "van waar tot waar" bij de gaten** (002, 015, 023, 039, 051): elke lezer koos de goede lezing (van het eind, van de hoek, hart op hart). De twee maatlijnen beginnen op dezelfde hulplijn aan de rand; de zin zegt "van het buiteneind" en "hart op hart".
- **"De gaten staan niet op één hoogte"** (023, 039): zij staan gelijk. Nagemeten in het beeld: de lijn door de twee gaten loopt evenwijdig aan de rand van de wand (25 px omlaag over 45 px, zoals de rand).
- **Tienden van millimeters** (70,1; 98,6; 7,7; 70,5): de maten van ZN2; afronden is een regel, geen tekening.
- **De lijm van het etiketvak "een scheve driehoek" of "scheef"** (016, 026) en "een dunne lijn" (021): nagekeken in de SVG: de onderste strook is een parallellogram van 6 hoog langs de onderrand (de wand loopt schuin in beeld); bij 1,5 en 2,5 mm is de strook dun. Alle vier de lezers lazen "een U, boven open".
- **Geen doorsnee in het beeld van het prikken; drie bijna gelijke beelden** (001, 035; 018, 020, 048): de wijdte staat in de zin (2,5, 4,5 en 8,5); de steekproef nam hetzelfde beeld uit drie ontwerpen.
- **Geen lijm in het beeld van het plaatsen** (003, 010, 031, 044): zoals G-9.
- **"Een toestand, geen handeling"** (012, 037, 040): gelezen als "aandrukken en 10 minuten onder gewicht laten drogen", en dat is de zin.
- **De woorden "gat", "priem", "splitpen", "lusje" en "vulling" staan niet in de legenda**: het zijn namen bij een deel zonder code (BT13), geen tekens.
- **De kubus met V boven of rechts, twee legenda's, dubbele stapnummers, codes zonder uitleg**: de lezer las beelden uit 12 handleidingen; elke handleiding heeft één legenda, eigen stapnummers en een onderdelenlijst met de codes. Zoals G-9.
- **Het aantal stroken in NODIG** (nodig-2): elke naad is één strook, twee namen op een regel zijn twee stroken; het snijvel noemt het aantal. De opmaak van de kolom: O-096-78.
- **Geen maten bij de uiteinden van het lusje** (047, tegenover 15 en 15 in 005): de zin noemt ze daar ook niet; alleen het korte lusje van de ladetoren heeft maten (V623).
- **029** ("8,5 tot de schuine snede of tot de rechte rand?"): de lezer knipt 8,5 van de hoek van de plaat: gelijk aan de zin.
- **046** ("zitten de bakjes aan de armen vast?"): de lezer zet de bakken tussen de armen op de doos: gelijk aan de zin; de splitpennen komen in het volgende beeld.
- **Hoge kaders met veel wit** (010, 028, 041, 050): de hoogte van een beeld volgt uit het vak op de pagina, voor alle kaarten (G22).

De beelden in `docs/0.9.6/blind-g2/` zijn die van vóór het herstel van g2 (wat de lezers zagen); dezelfde opdracht geeft daarna de herstelde beelden.
