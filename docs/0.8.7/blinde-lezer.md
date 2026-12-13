# Blinde lezer 0.8.7 (MH13, W3)

## Stap B: de gewijzigde beelden van het herstel

De blinde lezer is een aparte agent zonder context (AG10). Hij kreeg alleen de map `docs/0.8.7/blind-b/`: 49 beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, en de 7 legenda's ("Zo lees je de tekeningen") van de handleidingen waar de beelden uit komen. De echte zinnen staan in `docs/0.8.7/blind-b-steekproef.json`, het antwoord in `docs/0.8.7/blind-b-antwoord.json`.

Beelden maken:

```
MAP=docs/0.8.7 EXPORT085=1 KAART=sieradendoos,sieradendoos-halve-maan,luikjes,theedoos,dek-op-steunen,o4,twee-openingen,naaidoos-duim ZWAAR=1 npx vitest run tests/h27-export-085.zwaar.test.ts
RECEPT='^samen\.dekPlaatsen' ONTWERPEN=dek-op-steunen node scripts/blind-085.cjs docs/0.8.7/svg <map> <lijst>
```

(en zo per ontwerp: Luikjes `^(samen\.klepPlaatsen|bak\.buiten:bak\.buiten)`, Theedoos `^samen\.dekseltjePassen`, Sieradendoos `^bak\.buiten:bak\.buiten`, Sieradendoos met halve maan `^karton$`, Twee openingen `^(bak\.buiten:bak\.buiten|samen\.dekPlaatsen)`, O4 `^samen\.ladePassen`; daarna samengevoegd en gemengd.) Nieuw in de export: `dek-op-steunen` (reeks 127, HS1) en `o4` (HS8).

### De gewijzigde beelden

| Beeld | Wijziging | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- | --- |
| Dek op steunen 18a, Twee openingen 16a | HS1: dek omgedraaid, lijm op de onderkant | Draai de bovenkant om. Smeer lijm op de onderkant, langs de randen. | Breng lijm aan op DK1 en draai hem om, naast de doos | gelijk in handeling en deel (de lijm op het dek, niet op de steunen); de lezer zag niet op welke kant (B-6) |
| Luikjes 27a | V125: KS1 naast de plaat | Smeer lijm op de buitenkant van de scharniersteun KS1. | Breng lijm aan op KS1 (vast aan klep KL1) | gelijk |
| Luikjes 27b | V125 | Zet de klep in het vak, de scharniersteun tegen de achterwand. | Laat klep KL1 met KS1 omlaag in het vak | gelijk |
| Luikjes 27c | (V125 gold hier niet) | Druk de scharniersteun KS1 tegen de achterwand; laat drogen onder gewicht. | Druk klep KL1 aan op zijn plaats en laat 24 uur drogen | **verschil in deel**: KS1 stond niet in het beeld. Hersteld: ook "klep aandrukken" krijgt `codeNaast` (test in `tests/h27-herstel-087.test.ts`) |
| Theedoos 16a | V126: deksteunen gestippeld | Leg het dekseltje op de deksteunen in vak 1, 2 en 3. | Leg de drie dekseltjes DS1 op de vakken | gelijk |
| Theedoos 16b | V126 | Klaar: het dekseltje ligt los en vlak in vak 1, 2 en 3. | Druk de drie dekseltjes omlaag zodat ze vlak liggen | gelijk in deel en plaats; "controleren" las als "aandrukken" (bekend punt B-4 van 0.8.6) |
| Sieradendoos met halve maan 1b | V107: maat tot het midden | Snijd een halve maan van 20 × 10 uit LH1, midden 126,5 mm van links. | Snij in LH1 een halfronde uitsparing van 20 mm op 126,5 mm | gelijk; de lezer twijfelde nog of 126,5 tot het midden loopt (B-7) |
| Sieradendoos 3a–3h | V99: de naad achter-links, de omslag 180° om de opening | (8 zinnen) | 3a, 3b, 3c, 3d, 3e, 3f, 3h gelijk | 3g: echt "Vouw de omslagen om de randen van de opening", de lezer "vouw P1 aan de voorrand over A naar binnen": zelfde plaats en handeling, maar hij zag de opening niet als opening (B-8) |
| Twee openingen 3a–3i | V133, V134 | (9 zinnen) | handeling en deel gelijk; volgorde van de flappen soms onduidelijk | gelijk (B-9) |
| O4 16a, 16b | HS8: papier zichtbaar, geen lijm | Schuif de lade (helemaal) in vak 1. | Schuif de lade in de doos | gelijk; in 16b zag de lezer een symbool dat hij als "omdraaien" las (B-10) |

Maat MH13: een verschil in handeling, deel of plaats is een fout. Eén fout (Luikjes 27c) is hersteld.

### Wat de lezer verder zag (open, met voorstel)

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| B-6 | Dek op steunen 18a | De lijm "langs de randen" is een dikke rand zonder arcering; de lezer zag niet op welke kant. | De lijm op een omgedraaid deel ook arceren (zoals een vel). Later, met B-5 van 0.8.6. |
| B-7 | Halve maan 1b | Tot het midden of tot de rand? (zelfde vraag als K-1 in 0.8.6) | Een kleine middellijn in de boog waar de maat eindigt. |
| B-8 | Sieradendoos 3g | De opening onder in de voorwand heeft geen code; de lezer las "A" (de bodem door de opening) als de voorwand. | Het label van de wand (WB1) ook in dit beeld. |
| B-9 | Bekleden van een strook (13c–13g, 3c–3g) | Bij twee of meer pijlen: welke flap eerst. | Bestaand punt van de strookbeelden; niet in de omvang van 0.8.7. |
| B-10 | O4 16b | Een symbool bij "helemaal inschuiven" las als "omdraaien". | Nakijken bij stap H (ladevanger). |

### Ronde 2 (Luikjes 27a–27c, na de herstelling)

Drie beelden in `docs/0.8.7/blind-b2/` (zinnen: `blind-b2-steekproef.json`, antwoord: `blind-b2-antwoord.json`).

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 27a | Smeer lijm op de buitenkant van de scharniersteun KS1. | Smeer lijm op de zijkant KS1 van het luikje KL1, naast de doos. | gelijk |
| 27b | Zet de klep in het vak, de scharniersteun tegen de achterwand. | Zet KL1 met KS1 omlaag in het vak, met KS1 tegen wand SK. | handeling en deel gelijk; plaats: de lezer noemt het schot SK (B-11) |
| 27c | Druk de scharniersteun KS1 tegen de achterwand; laat drogen onder gewicht. | Wrijf KS1 vast tegen SK en laat 24 uur drogen. | deel nu gelijk (KS1); plaats als 27b (B-11) |

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| B-11 | Luikjes 27b, 27c | De wand waar KS1 tegen komt heeft geen code in het beeld; de lezer nam het dichtstbijzijnde label (SK). | De code van de gastheer (de achterwand) in het beeld, zoals "op B". Klein; met B-8. |

## Stap D: de inzet (H29, IZ10)

De lezer kreeg alleen `docs/0.8.7/blind-d/`: 17 beelden zonder zin (de stappen "Inzet maken", "Inzet in vak 1" en "Klaar" van de kaarten Bak met inzet en Inzet met open uitsnede) en de twee legenda's. Zinnen: `blind-d-steekproef.json`; antwoord: `blind-d-antwoord.json`. Beelden maken:

```
MAP=docs/0.8.7 EXPORT085=1 KAART=bak-met-inzet,inzet-open ZWAAR=1 npx vitest run tests/h27-export-085.zwaar.test.ts
RECEPT='(^inzet\.maken$|samen\.inzetPlaatsen|^klaar)' ONTWERPEN=bak-met-inzet,inzet-open node scripts/blind-085.cjs docs/0.8.7/svg docs/0.8.7/blind-d docs/0.8.7/blind-d-steekproef.json
```

### Ronde 1: twee fouten (MH10), hersteld

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 5a (beide) | Snijd inzet uit vouwkarton: de omtrek, 266,5 × 196,5. | Snijd VK1 uit langs de omtrek, 266,5 × 196,5, met een inkeping in elke hoek. | gelijk |
| 5b (open) | Snijd de uitsnede van 122 × 42, 38 van links, 43 van voor. | Snijd een uitsnede van 122 × 43 uit het midden; geen afstand tot de randen. | **fout (plaats en maat):** 38 en 43 lagen op elkaar, 42 ontbrak |
| 5b/5c (ril) | Ril de gestreepte lijnen …; een zijde is 34,25 breed. | Ril de vier gestreepte lijnen, 34,25 van de rand. | gelijk |
| 5c/5d (vouwen) | Vouw de vier zijden van inzet haaks om langs de rillijnen. | Vouw de vier wanden omhoog langs de rillijnen. | gelijk |
| 5d/5e (lijmen) | Lijm de vier lijmlippen binnen tegen de korte zijden en druk aan. | Lijm de hoekflappen en druk aan. | gelijk (zie D-1) |
| 6a | Zet inzet recht in vak 1, zonder lijm; rondom 0,5 mm ruimte. | Zet de inzet omlaag in de bak; "omgekeerd?" | **fout (handeling):** in 5c–5e staan de zijden omhoog, in 6a omlaag; het omdraaien stond nergens |
| 6b | Controleer: inzet staat vlak op de vloer … | Controleer of de inzet haaks en passend ligt. | gelijk |
| 7a, 7b | Klaar: de doos dicht / open. | 7b spreekt 7a tegen: de inzet steekt boven de bak uit. | geen handeling; de zin zegt "open" (D-2) |

Herstel (in `kern/instructie/inzet.ts`):

- **Omdraaien:** een nieuw beeld na het lijmen: "Draai inzet om: het plateau boven, de zijden omlaag." (symbool en pijl omdraaien, 180°). IZ10 (d) zegt "vouw de zijden omlaag" (gezien vanaf de goede kant); op de tafel ligt het plateau onder, dus dit beeld hoort erbij. Voorlopig V156 (zie het statusbestand).
- **Maten van de uitsnede:** de vier maten komen samen in de hoek linksvoor van het gat, elk getal aan een eigen kant; x, y en b staan in de loep (2:1), l in het beeld. De twee getallen lagen op elkaar omdat in de isometrie een stap van 19 mm naar links en 21,5 mm naar voren op dezelfde plek uitkomen.

### Wat de lezer verder zag (geen fout volgens MH10)

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| D-1 | 5d/5e lijmen | Lijm is in één of twee hoeken te zien; geen "× 4"; de lijmlippen zitten binnen. | Een loep op één lijmlip met de arcering. Klein; in stap E, met de lippen van IZ6. |
| D-2 | 7b | De inzet staat in "open" boven de bak; de lezer weet niet of dat de eindstand is. | Zoals bij een lade (half open): bewust. Geen wijziging. |
| D-3 | 5a | De inkepingen in de hoeken (lijmlippen) hebben geen maat. | De maat staat op het vel vouwkarton (aftekening, IZ9); in het beeld alleen de omtrek. Geen wijziging. |
| D-4 | legenda | Het materiaal van de inzet (stippen op crème) staat niet bij Grijsbord, Papier, Linnen. | Een vierde staal "Vouwkarton" in de legenda als het gebruikt wordt. Klein; stap E. |
| D-5 | 5c (vouwen) | Twee pijlen voor vier zijden. | Zoals bij de bak: twee pijlen staan voor alle zijden; de zin zegt "vier". Geen wijziging. |

### Ronde 2 (Inzet met open uitsnede 5a–6b, na de herstelling)

Acht beelden in `docs/0.8.7/blind-d2/` (zinnen: `blind-d2-steekproef.json`, antwoord: `blind-d2-antwoord.json`), een nieuwe lezer zonder context.

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 5b | Snijd de uitsnede van 122 × 42, 38 van links, 43 van voor. | Snijd een venster van 122 uit en haal het stuk eruit; in de loep 38, 43 en 42 bij de linkerkant van het venster. | gelijk (alle maten gelezen; waartussen: D-6) |
| 5f | Draai inzet om: het plateau boven, de zijden omlaag. | Draai de inzet 180° om, de bodem met het venster boven, de open kant naar de tafel. | gelijk (nieuw beeld) |
| 6a | Zet inzet recht in vak 1, zonder lijm; rondom 0,5 mm ruimte. | Plaats de omgedraaide inzet (venster boven) van bovenaf in de doos. | gelijk (de fout van ronde 1 is weg) |
| 5a, 5c–5e, 6b | (als ronde 1) | (als ronde 1) | gelijk |

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| D-6 | 5b | De lezer ziet 38, 43 en 42, maar niet tegen welke lijn ze beginnen (de rillijnen zijn nog niet gerild en daarom niet getekend). | De rillijnen als dunne lijn al in 5a en 5b ("waar later de rillijn komt"), of de maten vanaf de snijrand met de zijde erbij. Stap E (de uitsnede-editor gebruikt dezelfde maten, MU36). |
| D-7 | 6a | Geen lijmsymbool; de lezer weet niet of de inzet vast moet. | De zin zegt "zonder lijm"; geen wijziging. |

## Stap E – Inzet met drie uitsnedes (5a–6b)

Negen beelden van "Inzet met drie uitsnedes" (potje met stersnede, stift met H-snede, steen open): `docs/0.8.7/blind-e/` en, na de herstelling, `docs/0.8.7/blind-e2/` (zinnen: `blind-e-steekproef.json`, `blind-e2-steekproef.json`; antwoorden: `blind-e-antwoord.json`, `blind-e2-antwoord.json`). Elke ronde had een nieuwe lezer zonder context, met alleen de legenda en de beelden.

```
MAP=docs/0.8.7 EXPORT085=1 KAART=inzet-drie ZWAAR=1 npx vitest run tests/h27-export-085.zwaar.test.ts
RECEPT='^(inzet\..*maken|samen\.inzetPlaatsen)' ONTWERPEN=inzet-drie node scripts/blind-085.cjs docs/0.8.7/svg docs/0.8.7/blind-e2 docs/0.8.7/blind-e2-steekproef.json
```

### Ronde 1: geen fout in handeling of deel; twee fouten in plaats en maat (MH10), hersteld

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 5a | Snijd inzet uit vouwkarton: de omtrek, 308,5 × 238,5. | Snijd VK1 uit, 308,5 × 238,5, met een inkeping op elke hoek. | gelijk (D-3) |
| 5b | Snijd de 3 uitsnedes; de grootste: 82 × 24, 64 van links, 52 van voor. | Drie openingen: een ster, een sleuf van 24 met een snede in de lengte, een ovaal eruit; 64, 82, 52. | **fout (maat):** 52 en 82 lagen half op elkaar |
| 5c | Ril de gestreepte lijnen …; een zijde is 55,25 breed. | Ril de vier gestreepte lijnen; 55,25 van de voorrand. | gelijk |
| 5d | Vouw de 10 lippen haaks om, naar dezelfde kant als de zijden. | Zet de punten van de ster rechtop en vouw de twee klepjes van de sleuf om. | gelijk (8 + 2) |
| 5e, 5f | Vouw de vier zijden …; Lijm de vier lijmlippen … | Vouw de wanden omhoog; lijm de hoeklipjes. | gelijk (als stap D) |
| 5g | Draai inzet om: het plateau boven, de zijden omlaag. | Draai de inzet 180° om; "180°" ligt over de ster. | gelijk; de tekst lag over een uitsnede |
| 6a | Zet inzet recht in vak 1 … | Laat de omgekeerde inzet in de doos zakken. | gelijk |
| 6b | Leg de 3 voorwerpen erin; controleer: ze blijven onder de rand. | De koker in de ster, het lange voorwerp in de sleuf, het ovale in het ovale gat. Het ovale lijkt plat; zijn pijl wijst door wand C. | **fout (plaats):** het lage ovale voorwerp begon in de doos |

Herstel:

- **5b:** de maat l staat langs de achterrand van het gat, niet langs de voorrand (bij een smalle uitsnede kwamen 52 en 82 op dezelfde plek).
- **5g:** de pijl "180°" staat vóór de inzet.
- **6b:** de voorwerpen beginnen 10 boven de rand van de doos.
- **Streepjes:** een rond voorwerp (64 facetten) toonde zijn naden als streepjes. Een naad tussen twee zichtbare buurvlakken met bijna dezelfde richting is nu geen rand (V166).

### Ronde 2: geen fout

| Beeld | De lezer | Uitkomst |
| --- | --- | --- |
| 5a–5f | als ronde 1 | gelijk |
| 5b | 64, 52 en 82 los van elkaar; waartussen ze meten weet de lezer niet zeker. | gelijk (E-1) |
| 5g | Draai de inzet 180° om. De kubus toont na het omdraaien "B boven", net als ervoor. | gelijk in handeling; **tegenstrijdig (kubus)**, hersteld: tot het omdraaien toont de kubus "B onder" (KH2) |
| 6a, 6b | Laat de inzet in de doos zakken; zet een rond, een lang en een ovaal voorwerp in de drie openingen. | gelijk (de fout van ronde 1 is weg) |

### Wat de lezer verder zag (geen fout volgens MH10)

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| E-1 | 5b | De ster en het ovaal hebben geen maat in het beeld; alleen de grootste uitsnede (V165). | De maten van elke uitsnede staan op het vel 1:1 (IZ9) en in de uitsnede-editor (stap F, MU36). Geen wijziging. |
| E-2 | 5b | De middenlijn van de sleuf: snede of ril? | De snede is een volle lijn, de rillijnen van de lippen staan in 5c (gestreept). Geen wijziging. |
| E-3 | 5d | Geen symbool; de richting van de lippen. | Zoals 5e (D-5): de zin zegt "naar dezelfde kant als de zijden". Een vouwsymbool voor alle vouwbeelden is een keuze voor later. |
| E-4 | 6b | Alleen het lange voorwerp heeft een label. | Het label staat op het grootste actiedeel (BT13); de zin noemt het aantal. Geen wijziging. |
| E-5 | 5c | 55,25 heeft twee decimalen. | De zijde is de hoogte van de inzet, exact (H1.1: afronden aan het eind); de andere maten zijn op 0,5. Te bekijken bij de maten van de inzet (open). |
| D-1 | 5f | Een loep op één lijmlip. | Niet gedaan in stap E: daarvoor is een loep op een deel van een vlak nodig. Open. |

## Stap G – Magneetdoos met inzet en Magneetdoos met lade

Steekproef: de recepten `bak.skelet`, `bak.magneet`, `bak.binnen:spiegel…` en `samen.bakOpKast` van beide kaarten (ronde 1: 36 beelden, `docs/0.8.7/blind-g/`; antwoord `blind-g-antwoord.json`, echte zinnen `blind-g-steekproef.json`). De beelden van "Magneetdoos met inzet" in deze recepten zijn gelijk aan de template Magneetdoos (MG18); nieuw zijn de strook WB1 met de magneten, de spiegel op de strook en de bak met lade op de kast.

### Ronde 1: de handelingen gelijk; één fout in deel (MH10), hersteld; één tekening hersteld

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 2d (lade) | Lijm de zijrand van WB1 tegen C1 en C2, 29,5 mm boven de vloer. | Lijm de lage voorwand WB1 tussen de wanden C, met de onderrand 29,5 boven de bodem. | gelijk |
| 3a (lade) | Teken op WB1 en K4 inkepingen af: 57 uit het midden, 10,5 en 39,5 hoog. | 57 links en rechts van het midden, 10,5 boven de onderrand; op K4 39,5 (van welke rand?). | gelijk (G-4) |
| 3b–3g (lade) | de magneten in WB1 en K4 | inkepingen snijden, magneten in WB1, tweede magneten, in K4, K4 ertegen | gelijk (G-1, G-2) |
| 6a–6c (lade) | Spiegel P5 op WB1, inslag om de rand bij de opening. | Lijm P5, plak hem binnen op WB1, vouw om de onderrand. | gelijk |
| 19d (lade) | Klap de kast half dicht: de rug rechtop. | Vouw K2, K3 en K4 omhoog; K3 staat boven K4, tegenstrijdig met 11d. | **fout (deel):** de code K3 stond boven het blok met een lijn dwars door K4 |
| 19b (lade) | Zet de bak op de kast: voor 2,3, achter 2,2 van de rand. | Zet de doos op K1 … de lijn van TB1 streept de tekst door. | gelijk; tekening hersteld |

Herstel (V174, `teken/beeld.ts`): een code naast haar deel staat niet op een ander deel; haar lijn loopt niet door een andere tekst en liefst alleen over het eigen deel; de lijn begint aan de rand van de tekst. Test in `tests/h28-magneet-basis.test.ts` (eerst rood). Ook gevonden bij de eigen controle van de contactbladen (niet door de lezer): de inkepingen van WB1 stonden niet op het snijplan (MG9); hersteld.

### Ronde 2 (`docs/0.8.7/blind-g2/`, 13 beelden: bak op de kast van beide kaarten en de spiegel op WB1)

Geen fout. Handeling, deel en maat gelijk in alle 13 beelden; 19d toont K2, K3, K4 in volgorde (K3 links met een korte lijn); de lijn van TB1 begint naast de tekst. De lezer noemde de volgorde 11 – 6 – 19 vreemd: dat komt doordat de steekproef twee handleidingen mengt.

### Wat de lezer verder zag (geen fout volgens MH10)

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| G-1 | 3c | Het potloodsymbool (stip zetten) staat niet in de legenda; de magneet ligt los op de tafel. | Gelijk aan de Magneetdoos van 0.8.5. Het symbool in de legenda opnemen (pagina "Zo lees je de tekeningen"). Open. |
| G-2 | 3e, 3f | De tweede magneten zweven; hoe ze van de wand naar K4 gaan, is niet te zien. | Gelijk aan 0.8.5; de zin zegt het. Geen wijziging. |
| G-3 | 11a, 19a, 11e | De kubus toont alleen B (V gestreept, dus van achteren gezien); de lezer leest de stand daardoor verkeerd (WB1 achter, pijl van achter naar voor). | De kubus is juist (BT11); de beelden zijn gelijk aan 0.8.5. Geen wijziging. |
| G-4 | 3a | Vanaf welke rand van K4 de 39,5 (10,5) gemeten is. | Zoals 0.8.5 (MG9 meet vanaf de vrije rand); de zin noemt de hoogte. Geen wijziging. |
| G-5 | 11b, 19b | De maat 2,2 in de loep lijkt de groef tussen K1 en K2. | Het is de afstand van de bak tot de rand achter (de zin). Gelijk aan 0.8.5. Open: de maat in de loep een label "rand" geven. |
| G-6 | 19d | Het label WB1 staat naast het opgeklapte paneel. | WB1 is de strook in de bak, rechts naast het paneel te zien. Geen wijziging. |
| G-7 | 6b | De lijn van de naam P5 wijst naar de bodem. | De naam staat op het grootste stuk van het vel (BT13). Open, te bekijken met G-6. |

## Stap H – Sieradendoos met ladevanger en Magneetdoos met lade (B-1 t/m B-3)

Steekproef: het recept `vanger1.1` van "Sieradendoos met ladevanger" (2a–2g) en `bak.magneet` van "Magneetdoos met lade" (3a–3g, met B-1 t/m B-3); 14 beelden in `docs/0.8.7/blind-h/`, antwoord `blind-h-antwoord.json`, echte zinnen `blind-h-steekproef.json`.

### Uitkomst: de handelingen gelijk; geen fout in deel of richting

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 2a | Teken op B en LA1 een inkeping af: 70,5 en 70,5 uit het midden, 21,5 en 18,5 hoog. | Teken op B en LA1 de plek van een magneet af, 70,5 in de lengte, 21,5 uit de rand. | gelijk (H-2) |
| 2b, 3b | Snijd een inkeping van 10,5 × 10,5; pel 1,5 diep. | Snijd een gat van 10,5 × 10,5 (2 keer). | gelijk |
| 2c, 3c | Zet op de magneet een stip. | Leg een magneet klaar. | **anders (symbool):** het potlood met stip (merk, B-1) leest niet als "stip zetten" (H-1) |
| 2d, 3d | Lijm de magneet vlak in de inkeping in B / WB1. | Lijm, zet de magneet erin. | gelijk (H-3) |
| 2e, 3e | Leg een tweede magneet op de eerste en zet er een stip op. | Zet een tweede magneet op de eerste. | gelijk, de stip niet gelezen (H-1) |
| 2f, 3f | Lijm de tweede magneet vlak in LA1 / K4, met de stip naar beneden. | Lijm de tweede magneet in LA1 / K4. | gelijk; de lijm is te zien (B-3 hersteld) |
| 2g | Leg LA1 op B, inkeping op inkeping, en controleer of de magneten aantrekken. | Leg LA1 op B en wrijf hem aan. | gelijk in deel en plaats; "aandrukken" leest als aanwrijven (H-4) |
| 3g | Houd K4 tegen B2 en controleer. | Klap K4 tegen WB1 en druk aan. | gelijk (H-4) |

### Punten met voorstel

| Nr | Punt | Voorstel |
| --- | --- | --- |
| H-1 | Het symbool "merk" (potlood met stip, B-1, B-2) en "meet na" (↻) staan niet in de legenda; het potlood leest als aftekenen, ↻ als omdraaien. Dat is ook B-10 (O4 16b, "helemaal inschuiven": het symbool is "meet na"). | De legenda krijgt "merk" en "meet na"; "meet na" een eigen teken (liniaal met vinkje) in plaats van ↻. Vraag aan de gebruiker (tekening, W4). |
| H-2 | "70,5 uit het midden": het midden van de plaat is niet getekend; de maat lijkt nergens aan vast te zitten. | Een middenlijn (streep-punt) bij een maat "uit het midden". |
| H-3 | Na 2b/3b is de inkeping niet meer getekend; de lijm lijkt naast het gat te liggen. | De inkeping als dunne lijn blijven tekenen tot de magneet erin zit. |
| H-4 | Bij g (de proef) leest het symbool "aandrukken" als aanwrijven of lijmen. | Het symbool "controleren" bij g; of de zin houden en de lezer volgt de tekst. |
| H-5 | 3f heeft loep 3:1, de andere loepen van stap 3 4:1. | Geen: de loep kiest de kleinste vergroting waarin het deel past. |

Geen fout in deel, plaats of richting; de punten H-1 t/m H-4 zijn open (tabel Open).

## Stap I – Theedoos met magneten en Doos met luikjes met magneet (MG23, MG24)

Steekproef: de recepten van de magneetsteun (13–15), de vanger (16, 11), het magneetvlak (17–19) en de aanslag met uitstek (20–21) uit "Theedoos met magneten" en "Doos met luikjes met magneet"; 37 beelden in `docs/0.8.7/blind-i/`, antwoord `blind-i-antwoord.json`, echte zinnen `blind-i-steekproef.json`. De lezer kreeg alleen de beelden en de legenda.

### Uitkomst: de handelingen gelijk; geen fout in deel of richting; één fout in de zin (I-1, hersteld)

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 13a, 17a | Zet MS1a rechtop / leg MV1a plat op de tafel. | Neem MS1 en zet het rechtop / leg MV1 plat. | gelijk; alleen een pijl, geen symbool (I-4) |
| 14a–c, 18a–c, 20a–c | Smeer het vel in, leg het deel erop, vouw over de rand. | Gelijk (14b: "schuif tot tegen de rand"). | gelijk |
| 14d | Houd het schot rechtop. Vouw de flappen haaks naar buiten. | Wrijf aan de randen aan. | **fout in de zin:** het deel is de magneetsteun, geen schot (I-1, hersteld) |
| 18d, 20d | Til het deel op / houd de aanslag rechtop; vouw de flappen. | Vouw de uitstekende stukken om. | gelijk |
| 15a–c | Lijm op de bak; zet de magneetsteun; druk aan. | Lijm op de wanden; zet de drie MS1 erin; druk aan, 24 u. | gelijk; de 3 heeft geen duidelijk vertrekpunt (I-3) |
| 19a–c | Lijm op de bak; zet het magneetvlak; druk aan. | Lijm op de bovenranden; leg de drie MV1 erop; druk aan. | gelijk; I-3 |
| 16a, 11a | Teken op MV1 en DS1 af: op de middenlijn, 11 en 10 van de voorrand. | Teken een vierkantje af op 11 (14,5) van de rand. | gelijk in deel; de middenlijn en het vertrekpunt niet gelezen (H-2) |
| 16b, 11b | Snijd inkepingen van 10,5 × 10,5; pel 1,5 diep. | Snijd het vierkant uit (2 keer). | gelijk |
| 16c, e / 11c, e | Zet een stip op de magneet. | Markeer de bovenkant met potlood. | gelijk (het merkteken is nu gelezen; H-1 voor "meet na" blijft) |
| 16d, f / 11d, f | Lijm de magneet in MV1 (AS1); de tweede in DS1 (DE1), stip naar beneden. | Gelijk, met de stip naar beneden. | gelijk |
| 16g, 11g | Leg DS1 op MV1 en controleer. | Wrijf DS1 aan. | gelijk in deel; "controleren" leest als aanwrijven (H-4) |
| 21a–c | Lijm; zet AS1 tegen de wand, 22 steekt voor de opening uit; druk aan. | Lijm in de hoek; zet AS1 op 22 van de rand; druk aan. | gelijk; welk deel de lijm krijgt is niet zeker (I-5) |

### Punten met voorstel

| Nr | Punt | Voorstel |
| --- | --- | --- |
| I-1 | 14d: de zin noemt de magneetsteun "het schot" (het recept van het schot). | Hersteld: `beeld.magneetsteunFlappen` (nl, en). |
| I-2 | De lezer las de twee PDF's als één reeks (11 na 19): geen punt van de beelden. | Geen. |
| I-3 | 15b, 19b: "voor 3, achter 3 van de rand" met een loep 14:1 en 16:1; de 3 lijkt nergens aan vast te zitten. | De loep kleiner (de rand van de bak erin); zoals H-2. |
| I-4 | 13a, 17a: alleen een pijl, geen symbool. | Zoals de steun en het schot (bestond al); geen wijziging in 0.8.7. |
| I-5 | 21a: of de lijm op de wand of op AS1 komt, is niet zeker; 20b/20c: het omvouwen rond de vorm van AS1 is moeilijk te volgen (het vel is rechthoekig, V183). | Bij een aanslag met uitstek een eigen vel dat de vorm volgt (na 0.8.7). |

Geen fout in deel, plaats of richting. I-1 is hersteld; I-3 en I-5 zijn open (tabel Open).

## Stap J – Doos met venster (MD25, VN3, VN4, VN6)

Steekproef: de recepten `karton` (1a–1c), `klep1.buiten:klep1.boven` (stap 11: het bovenvel over het venster, insnijden), `klep1.folie` (15) en `klep1.binnen:klep1.onderzijde` (16: de spiegel) van "Doos met venster". Twee rondes, elk met een nieuwe lezer zonder context, met alleen de beelden en de legenda.

- Ronde 1: 15 beelden in `docs/0.8.7/blind-j1/` (antwoord `blind-j1-antwoord.json`, echte zinnen `blind-j1-steekproef.json`).
- Ronde 2 (na de herstellingen): 16 beelden in `docs/0.8.7/blind-j/` (antwoord `blind-j-antwoord.json`, echte zinnen `blind-j-steekproef.json`).

### Ronde 1: twee fouten in de beelden (J-2, J-3), en twee keer "Draai om" (J-4)

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 11e | Snijd het papier in het gat van hoek naar hoek. | Draai om en snijd in. | **fout:** de klep lag omgedraaid zonder beeld "Draai om" (J-2) |
| 16c | Leg vel P11 op KL1. | Het vel ligt half naast KL1. | **fout:** het spiegelvel lag op één hoekstuk van de plaat met gat (J-3) |
| 16a, 16d | Draai de klep om / terug. | Twee gelijke beelden. | **fout:** de klep lag al omgedraaid na lipje en folie; "Draai om" was dubbel (J-4) |
| overige | | Gelijk. | gelijk |

Hersteld: J-2 (`opening.ts`, `liggend`: om, insnijden, terug), J-3 (`vouwreeks.ts`, `heleStukken`: de vorm van een gedraaide plaat met gat; het gat van de spiegel deelt het vel niet meer, `gatRingen`), J-4 (`stappen.ts`, OM1: geen tweede "Draai om").

### Ronde 2: de handelingen gelijk; geen fout in deel, plaats of richting

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 1a | Snijd de delen uit het grijsbord. | Snijd alle kartondelen (A … KS2). | gelijk; een smalle strook naast G zonder code (J-6) |
| 1b, 1c | Snijd in KL1 / KL2 een gat van 56 × 75: links 20, onder 20. | Snijd een venster van 75 × 56, 20 uit de rand. | gelijk in maat; het deel heeft geen code in het beeld (J-5) |
| 11a, 11b | Leg P10 naast de klep, smeer in; leg op KL1. | Gelijk. | gelijk |
| 11c, 11d | Vouw de lange / korte zijden om. | Snijd in en vouw om, ook in het venster. | gelijk voor de buitenrand; de gatranden (vouwlijnen) lezen als al ingesneden (J-7) |
| 11e–11h | Draai om; snijd in van hoek naar hoek, flappen 17; vouw om; draai terug. | Gelijk (11f: "sterinsnede tot 17 mm"). | gelijk |
| 15a, 15b | Lijm rondom het venster; leg de folie van 76 × 95. | Gelijk, zonder maat. | gelijk; "folie" is geen code (J-8) |
| 16a, 16b | Leg P11 naast de klep, smeer in; leg op KL1. | Gelijk ("P11, het binnenpapier met venster"). | gelijk: het vel met gat ligt op de plaat (J-3 hersteld) |
| 16c | Draai de klep terug. | Gelijk. | gelijk |

### Punten met voorstel

| Nr | Punt | Voorstel |
| --- | --- | --- |
| J-1 | De kubus toonde in de beelden van het bekleden na "Draai om" nog B boven (15b B onder, 16a B boven zonder omdraaien). Bestond al (0.8.6: binnen bekleden van een deksel). | Hersteld: in een omgedraaide stap staat B onder in elk beeld na "Draai om" (`stappen.ts`); 7 referenties (alleen de vlag `omgedraaid`). |
| J-2 … J-4 | Zie ronde 1. | Hersteld. |
| J-5 | 1b, 1c: het beeld "gat snijden" noemt het deel niet in de tekening (de zin wel: KL1, KL2); twee gelijke beelden. | De code op de plaat in het beeld van OP8 (bestaat sinds 0.8.6); na 0.8.7. |
| J-6 | 1a: twee smalle stroken G, één label. | Gelijke delen hebben één code (× 2 in Nodig); de code op elk exemplaar in het snijbeeld, na 0.8.7. |
| J-7 | 11c/11d: de vouwlijnen van de gatranden op het vel lezen als een vel dat al is ingesneden. | De gatranden pas na het insnijden tonen (11f); voorstel, open. |
| J-8 | 15b: "folie" is geen code en staat niet in de legenda; de folie staat wel in Nodig (hulpmiddel, met maat). | Voorlopig zo (V193). |
| J-9 | Stippen op het papier P10/P11 lezen als vouwkarton (BT3: een papierkleur dicht bij karton krijgt stippen; vouwkarton van de inzet ook). | Een ander patroon voor papier of voor vouwkarton (een tekening: vraag aan de gebruiker); open. |
| J-10 | De lezer mist de stappen tussen 1 en 11 en 11 en 15 (steekproef, geen punt van de PDF). | Geen. |

## Stap K – steekproef van de nieuwe recepten

Steekproef (36 beelden, `docs/0.8.7/blind-k/`; antwoord `blind-k-antwoord.json`, echte zinnen `blind-k-steekproef.json`): `inzet.maken` en `samen.inzetPlaatsen` (Magneetdoos met inzet, 6a–7b), `vanger1.1` (Sieradendoos met ladevanger 2a–2g en Theedoos met magneten 16a–16g), `samen.magneetvlakPlaatsen` (Theedoos met magneten 19a–19c) en `klep1.buiten:klep1.boven`, `klep1.folie` (Doos met venster 11a–11h, 15a–15b). Een nieuwe lezer zonder context, met alleen de beelden en de legenda.

```
RECEPT='^(inzet\.maken|samen\.inzetPlaatsen\..*|vanger1\.1|samen\.magneetvlakPlaatsen\..*|klep1\.folie|klep1\.buiten:klep1\.boven)$' ONTWERPEN=magneetInzet,sieradendoosVanger,theedoosMagneet,venster node scripts/blind-085.cjs docs/0.8.7/svg docs/0.8.7/blind-k docs/0.8.7/blind-k-steekproef.json
```

### Uitkomst: 30 van 36 handelingen gelijk; geen fout in deel of richting; 5 beelden "laag" (12, 19, 23, 24, 28)

| Beeld | Echt | Lezer | Oordeel |
|---|---|---|---|
| 6a–6g | snijden, uitsnede, rillen, lippen, zijden, lijmlippen, omdraaien | gelijk (6d: "flappen in de opening omhoog") | gelijk; de kubus "B onder" in 6a–6f klopt (de inzet ligt omgekeerd tot 6g) |
| 7a, 7b | inzet in vak 1; Flesje in de uitsnede | gelijk | gelijk |
| 2a–2f, 16a–16f | aftekenen, inkepingen, stip, magneet lijmen, tweede magneet, lijmen | gelijk, behalve de stip (2c, 16c: "laag") | de stip op de magneet leest niet (K-2) |
| 2g, 16g | LA1/DS1 op B/MV1, controleren | "druk aan met het vouwbeen" | het symbool zegt aandrukken, de zin controleren (K-3) |
| 19a | lijm op de bak, op de plaats van het magneetvlak | "lijm op de doos" (laag) | geen arcering te zien (K-1; ook in stap I) |
| 19b, 19c | magneetvlak zetten, aandrukken | gelijk | gelijk; de 3 zonder vertrekpunt (I-3) |
| 11a–11h | vel P10 op KL1, omvouwen, omdraaien, insnijden, flappen, terug | gelijk; 11b "laag" (wat op wat) | J-7, J-9 (bekend) |
| 15a, 15b | lijm rond het venster; folie | gelijk | gelijk |

### Punten

| Nr | Punt | Voorstel |
|---|---|---|
| K-1 | 19a (Theedoos met magneten): "Smeer lijm op de bak, op de plaats van het magneetvlak" toont geen arcering; de actiecontour ligt op de schotten en de voorwand. Ook de lezer van stap I zag geen lijm (21). | De lijm op de bovenkant van de magneetsteun tekenen (het vlak waar het magneetvlak op komt), of de lijm op het magneetvlak zelf (zoals de steun); open. |
| K-2 | 2c, 16c: "Zet een stip op de magneet": de stip is te klein en het symbool (potlood met stip) staat niet in de legenda (H-1). | Met H-1: "merk" in de legenda; de stip in de loep groter. |
| K-3 | 2g, 16g: de zin is "controleer of de magneten aantrekken", het symbool is aandrukken. | Geen symbool of het symbool "controleer" (winkelhaak is fout); open. |
| K-4 | 11e/11h: de kubus in het beeld "draai om" toont de stand vóór het omdraaien; de lezer verwacht de stand erna. | Zo gelaten (de kubus hoort bij de tekening, die de stand vóór de handeling toont; J-1). |
| K-5 | 6b: de pijl met krul bij de uitsnede (de lip) staat niet in de legenda. | Bekend (D-1, de lip); open. |
| K-6 | Kleine punten (beeldnummers van de steekproef): 17, 20, 22 labels die het vierkantje, een ander label of de loep raken; 25 een losse "G" half onder een strook; 35, 36 een grijs deel zonder label (KS1); 18 loep 2:1 tegen 4:1 in 11 bij hetzelfde vierkantje; 16, 23 geen eerdere stap waarin LA1/DS1 erop komt (de lade en het dekseltje zijn elders gemaakt). | Geen fout van de handeling; na 0.8.7. |

Geen fout in deel, plaats of richting. K-1, K-3 open; K-2 bij H-1.

## Stap L – de vier gewijzigde tekeningen (besluit STOP 3)

Steekproef: 24 beelden (`docs/0.8.7/blind-l/`, `blind-l-steekproef.json`, antwoord `blind-l-antwoord.json`): de magneet op het dekseltje en het magneetvlak plaatsen (Theedoos met magneten 16a–16g, 19a–19c), de ladevanger (Sieradendoos met ladevanger 2a–2g), de inzet (Bak met inzet 5a–5e, 6a–6b). De lezer kreeg de legenda van de Theedoos met magneten (met "merk"; zonder het staal Vouwkarton en zonder "rillen": die staan alleen in de legenda van een handleiding met een inzet).

| Punt | Beelden | Gelezen | Oordeel |
|---|---|---|---|
| H-1 "meet na" | 16a, 2a | "de liniaal met vinkje (meet na) en het potlood (merk met potlood)" | **gelijk**: beide symbolen goed gelezen; niemand las "omdraaien" |
| K-1 lijm op de magneetsteun | 19a | "Breng lijm aan op de smalle bovenrand van de drie schotten MS1 (loep 10:1: groene strook tussen twee oranje lijnen); de stroken MV1 liggen klaar" | **gelijk**: de lijm is gelezen, in de loep; in het beeld zelf is de rand te smal |
| K-3 proef zonder symbool | 2g | "Leg LA1 plat op B, zodat de twee magneten op elkaar komen"; niet te zien of het een proef is of lijmen | **deels**: niet meer "druk aan", maar "controleer" is niet te lezen |
| K-3 proef zonder symbool | 16g | "Leg DS1 plat op een ander deel"; MV1 en de magneten zijn niet te zien | **laag**: de handeling is niet af te lezen (L-3) |
| J-9 vouwkarton | 5a–6b | "crème met streepjes" voor de inzet, "beige met stippen" voor het papier binnen | **gelijk in het onderscheid**: de lezer zag twee materialen; de naam kon hij niet lezen (zijn legenda had het staal Vouwkarton niet) |

| Nr | Punt | Voorstel |
|---|---|---|
| L-3 | 16g en 2g: zonder symbool en zonder pijl leest het proefbeeld als "leg neer"; "controleer of de magneten aantrekken" is niet te zien. In 16g is MV1 onder DS1 niet te zien. | Een eigen symbool "controleer" (een vinkje in een cirkel) met een regel in H25.2.3, en in 16g MV1 zichtbaar houden. Een tekening: vraag aan de gebruiker. Open. |
| L-4 | 5d (Bak met inzet): de lijm op de lijmlippen is een klein groen strookje in één hoek, zonder loep. | Bij D-1 (de loep op een lijmlip); open. |

Geen fout in deel, plaats of richting. De andere opmerkingen van de lezer (de stip op de magneet, 16c en 2c; de tweede magneet, 16e/16f en 2e/2f; maten in 16a en 2a) zijn bekend: H-1 … H-5, I-3, K-2.

