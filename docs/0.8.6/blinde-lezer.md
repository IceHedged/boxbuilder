# Blinde lezer 0.8.6 (MH10, W3)

## Stap B4: de drie nieuwe symbolen

De blinde lezer is een aparte agent zonder context. Hij kreeg alleen de map `docs/0.8.6/blind/`: 19 beelden als PNG, zonder de zin eronder, en de drie legenda's ("Zo lees je de tekeningen") van de handleidingen waar de beelden uit komen. De echte zinnen staan in `docs/0.8.6/blind-steekproef.json`, het antwoord in `docs/0.8.6/blind-antwoord-1.json`.

Beelden maken:

```
MAP=docs/0.8.6 EXPORT085=1 KAART=naaidoos,magneetdoos,rondom-en-schuifbak ZWAAR=1 npx vitest run tests/h27-export-085.zwaar.test.ts
RECEPT='(\.lussen$|samen\.bakPassen|bak\.magneet)' ONTWERPEN=naaidoos,magneetdoos,rondom-en-schuifbak node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind docs/0.8.6/blind-steekproef.json
```

De steekproef: de recepten met een gewijzigd beeld (lussen, bak passen met de schuifbak, magneten), met de beelden ervoor en erna.

### De gewijzigde beelden: alle 5 gelijk

| Beeld | Wijziging | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- | --- |
| 002 (Naaidoos 11b) | symbool "halve slag" in plaats van "omdraaien" | Draai de bak een halve slag. Lijm de tweede lus zo op wand MB1. | Draai het werkstuk een halve slag om de staande as … lijm de tweede lus op dezelfde manier tegen de binnenkant van de andere MB1 | gelijk (0.8.5 punt 7 opgelost) |
| 014 (Rondom en schuifbak 13b) | idem | idem | idem | gelijk |
| 008 (Magneetdoos 3c) | symbool "merk", geen pijl, soort controleren | Zet op elke magneet voor B2 een stip … | Zet met potlood een merkteken op de bovenkant van beide magneten die voor K4 op tafel liggen | gelijk (0.8.5 punt 4 opgelost) |
| 019 (Rondom en schuifbak 19b) | dubbele pijl "heen en terug" | Schuif schuifbak 2 heen en terug over de steunen: 1,1 mm speling per zijde. | Schuif de bak MB2/MC2 heen en terug in de doos (dubbele pijl) en controleer … 1,1 mm ruimte | gelijk (0.8.5 punt 11 opgelost) |
| legenda | nieuwe regels alleen waar gebruikt | – | de lezer vond elk symbool in de legenda van zijn handleiding | gelijk |

### Wat de lezer verder zag (beelden die stap B niet veranderde)

Deze recepten zijn in 0.8.5 gelezen; een verse lezer las ze nu anders. Geen ervan is door B4 of B5 veranderd. Open punten met voorstel:

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| B-1 | Magneetdoos 3a | Het symbool "meet na" lijkt op "werkstuk omdraaien" (beide een ronde pijl). De lezer las "meet af en controleer", niet "teken af". | 3a krijgt ook het symbool "merk" (aftekenen is merken). Klein; in de plak waarin de magneet terugkomt (0.8.7, K1). |
| B-2 | Magneetdoos 3e | "Leg een tweede magneet op elke magneet en zet een stip": de lezer zag alleen "zet de tweede magneet ertegen", niet de stip. | Ook hier het symbool "merk". 0.8.7. |
| B-3 | Magneetdoos 3f, 3g | 3f: de lijm in K4 is niet getekend; 3g: een rechte pijl leest als "verplaatsen", niet "houd tegen en controleer". | 0.8.7, met de magneet op klep en deurtje. |
| B-4 | Bak passen (17b, 15b) | De lezer las "zet de bak neer met 1,1 mm ruimte", niet "controleer of hij past". De handeling "controleren" heeft geen eigen symbool. | Zoals in 0.8.5 (punt 5 en 6 hersteld); geen wijziging in 0.8.6. |
| B-5 | Lus 1 (11a, 13a) | Lijmsymbool, maar de lijm op de wand is in het beeld niet als arcering te zien (de lus bedekt haar). | Loep met arcering; 0.9 met O5 (`herzien` voor alle kaarten). |

Maat MH10: een verschil in handeling, deel of plaats is een fout. De 5 gewijzigde beelden hebben geen verschil. B-1 t/m B-5 zijn bestaande beelden; ik meld ze en herstel ze niet in stap B (geen bouw buiten de omvang van hoofdstuk 2).

## Stap D: dragers en dek

Zelfde werkwijze. Steekproef: de nieuwe recepten van D, uit de drie PDF's van D (`naaidoos-richels`, `naaidoos-vakken`, `tussenbodem`): richel bekleden, richels op de mal, schot in een cel bekleden en plaatsen, tussenbodem bekleden (boven en onder), plaat op de steunen. 25 beelden en de 3 legenda's in `docs/0.8.6/blind-d/`; de zinnen in `docs/0.8.6/blind-d-steekproef.json`; het antwoord in `docs/0.8.6/blind-d-antwoord.json`.

```
RECEPT='^(richels\.|samen\.richelsPlaatsen|schotten\.0\.0\.0|samen\.schottenPlaatsen\.0\.0\.0|tussenbodem\.|samen\.dekPlaatsen)' ONTWERPEN=naaidoos-richels,naaidoos-vakken,tussenbodem node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-d docs/0.8.6/blind-d-steekproef.json
```

### Uitkomst (MH10: een verschil in handeling, deel of plaats is een fout)

- **23 van 25 gelijk.** Bij elk van die beelden noemde de lezer de goede handeling, het goede deel en de goede plaats.
- **2 fouten, hersteld: 8c en 8f ("Haal de mal weg").** De lezer las "schuif de mal onder de richel". De pijl begon in de mal en eindigde aan zijn voorkant; dat leest als duwen. Nu begint de pijl aan de mal en wijst van de wand af; de richtlijnen tonen waar de mal stond, en de mal staat 30 mm van de wand (was 20). Een verse lezer (`docs/0.8.6/blind-d2/`, `docs/0.8.6/blind-d2-antwoord.json`, de zes beelden van stap 8) las 8c "Trek de mal naar voren uit het linkervak weg" en 8f "Schuif de mal weg van de voorwand en neem hem uit het vak": **gelijk**.

### Wat de lezer verder zag (geen verschil in handeling, deel of plaats)

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| D-1 | 16a–16c (tussenbodem) | Grijze staafjes steken door TB1: de **lussen** van de losse bak eronder (25 mm boven de rand; DK8 laat 1,0 vrij). Geen controle ziet ze. | Open vraag 2 in de status. |
| D-2 | 8a, 8d | De loep bedekt het label "mal" ("m…"). | In stap M (handleiding): het label schuift weg van de loep, zoals bij de andere labels. |
| D-3 | 8d, 8e | De mal en de maat aan de voorwand staan op de buitenkant (de wand is doorzichtig, maar zonder oog). | Het oog-symbool ook bij een doorzichtige voorwand in een samenvoeging; stap M. |
| D-4 | 8c, 8f | "Als de lijm pakt" en het symbool 24 u drogen: de lezer weet niet of de mal vóór of na het drogen weg moet. | De zin houdt het; het droogsymbool komt bij 8b en 8e (de lijm), niet bij "mal weg". Stap M. |
| D-5 | 16a | Lijm alleen als oranje omtrek op de bovenkant van de steunen, zonder arcering (het vlak is smal en ligt plat). | Zoals B-5: loep met arcering, 0.9 met O5. |
| D-6 | 9b, 10b (tussenbodem) | Pijl zonder dikke omtrek; de lezer twijfelt tussen "TB1 op het vel" en "vel op TB1". Het eindresultaat is gelijk. | Bestaand recept vrij-plaat (BK3); geen wijziging in 0.8.6. |
| D-7 | 10a, 10b (schotten in een cel) | De plaats van CL1 in de diepte van het vak staat niet in het beeld; 10a mist de steunen (10b heeft ze). | 10a krijgt dezelfde delen als 10b; de maat tot de wand als een schot niet in het midden staat. Stap M. |

## Spoor B: opening en halve maan

De 4 beelden van spoor B (`docs/0.8.6/spoor-b/blind/` in de worktree van spoor B; de zinnen in `docs/0.8.6/spoor-b/blind-steekproef.json` daar), met legenda 1 van D. Antwoord: `docs/0.8.6/blind-b-antwoord.json`.

- **4 van 4 gelijk** (snijd het gat 70 × 56 op 166 en 8; snijd de halve maan; snijd het papier van hoek naar hoek in; vouw de flappen om).
- De lezer zag zelf twee punten die spoor B al als open vraag meldt: de flappen van 17 steken over de rand van 8 (vraag 1 van spoor B), en het is niet duidelijk waar 116,5 meet (vraag 5). Verder: de rode stippellijn als snijlijn en de code LF staan niet in de legenda.

## Stap E: lade met een volle opening

Zelfde werkwijze. Steekproef: de nieuwe en gewijzigde recepten van E, uit `docs/0.8.6/pdf/sieradendoos.pdf`: bak bouwen met de strook boven (WB1), bak buiten bekleden met de opening, bak binnen bekleden zonder arm aan de kant van de lade, lade bouwen, lusje en lade passen. 29 beelden en de 3 legenda's in `docs/0.8.6/blind-e/`; de zinnen in `docs/0.8.6/blind-e-steekproef.json`; het antwoord in `docs/0.8.6/blind-e-antwoord.json`.

```
RECEPT='^(bak\.skelet|bak\.buiten|bak\.binnen|lade\.skelet|lade\.lusje|samen\.ladePassen)' ONTWERPEN=sieradendoos node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-e docs/0.8.6/blind-e-steekproef.json
```

### Uitkomst (MH10)

- **29 van 29 gelijk.** Bij elk beeld noemde de lezer de goede handeling, het goede deel en de goede plaats. Ook 2d ("WB1 … bovenaan gelijk met hun bovenrand") en 3g ("de randen bij de opening naar binnen: om de onderrand van WB1 en om de voorranden van beide wanden C").

### Wat de lezer verder zag (geen verschil in handeling, deel of plaats)

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| E-1 | 2d | Dat WB1 bovenaan komt, blijkt pas in 2e; de hoogte van de opening staat er niet bij. | Een maat "41,5" (de opening) in 2d, zoals de maat van een steun. Stap M. |
| E-2 | 4a | P4 heeft geen deel voor de binnenkant van WB1. | Open vraag 3 in de status (de binnenkant van de strook boven). |
| E-3 | 16a | Een klein grijs stukje naast LB1. | **Hersteld:** dat was het lusje, dat al bestond na de stap "lussen" van de losse bak (`werkstuk.ts`). Nu verschijnt het in de stap "lusje" van de lade. |
| E-4 | 16a, 16b | De kubus toont geen V: welke lange kant het front is, staat niet in het beeld. | Zoals bij de lade van O4 (bestaand recept); geen wijziging in 0.8.6. |
| E-5 | 18a | Hoogte van de snede, en of 126,5 tot het midden meet. | Bestaand recept (LT2); geen wijziging. |
| E-6 | 25b | Het symbool "meet na" lijkt op "omdraaien". | Zoals B-1 (0.8.7). |

### Lade passen, na de wijziging (E2)

De beelden van lade passen zijn na de eerste steekproef veranderd (de voorkant als actiedeel, een beeld "helemaal in" en een beeld "loopt vrij"). Een nieuwe lezer kreeg alleen die 3 beelden en de legenda's: `docs/0.8.6/blind-e2/`, `docs/0.8.6/blind-e2-steekproef.json`, `docs/0.8.6/blind-e2-antwoord.json`.

```
RECEPT='^samen\.ladePassen' ONTWERPEN=sieradendoos node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-e2 docs/0.8.6/blind-e2-steekproef.json
```

- **3 van 3 gelijk.** 25a: schuif de lade in de opening onder WB1. 25b: duw haar helemaal dicht. 25c: trek haar uit en schuif haar terug: zij loopt soepel.

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| E-7 | 25a | De voorkant van de lade is grijs; in 25c is hij blauw (bekleed). | **Hersteld:** de camera maakte het papier op de voorkant doorzichtig, omdat het voor het vak lag (KH5). Een paneel dat op de lade (het actiedeel) geplakt is, hoort nu bij het actiedeel en is nooit een geest (`camera.ts`, `maakGeesten`, `papierMetActie`). |
| E-8 | 25b | Het symbool "meet na" lijkt op "omdraaien". | Zoals E-6 en B-1 (0.8.7). |
| E-9 | 25a–25c | De voorkant van de lade heeft geen code. | Het front is LV1 (de voor- en achterkant zijn gelijk); het label staat op de achterkant. Geen wijziging. |

## Stap F: dekseltje en klep, grepen lipje en knop

Zelfde werkwijze. Steekproef: de nieuwe recepten van F, uit `docs/0.8.6/pdf/theedoos.pdf`, `klep.pdf`, `klep-knop.pdf` en `lade-knop.pdf`: dekseltje bekleden, lipje, dekseltje passen, klep bekleden (boven, scharniersteun, linnen, onderzijde), klep plaatsen, knop op een klep en op een lade. 32 beelden in `docs/0.8.6/blind-f/`; de zinnen in `docs/0.8.6/blind-f-steekproef.json`; het antwoord in `docs/0.8.6/blind-f-antwoord.json`.

```
RECEPT='^(dekseltje\.|klep\.|samen\.(dekseltjePassen|klepPlaatsen)|lade\.knop)' ONTWERPEN=theedoos,klep,klep-knop,lade-knop node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-f docs/0.8.6/blind-f-steekproef.json
```

Fout in de werkwijze: de 3 legenda's in `blind-f/` kwamen uit `blind-e/` (de Sieradendoos), niet uit de handleidingen van F. De symbolen zijn dezelfde; de lezer van F2 kreeg wel de legenda's van zijn eigen handleidingen (klep, klep-knop).

### Uitkomst (MH10)

- **31 van 32 gelijk.** Bij elk van die beelden noemde de lezer de goede handeling, het goede deel en de goede plaats: ook het lipje ("15 mm op het bord, deels over de rand"), de dekseltjes ("op de steunen binnen de rand"), de binnenstrook P9 ("10 mm op KS1 en 10 mm op KL1") en de knop van de lade ("116,5 vanaf de hoek, 47,5 boven de onderrand").
- **1 verschil:** 10d (klep, de scharniersteun bekleden). De zin zei "over de bovenrand"; het beeld toont de omslag om de vrije onderrand, en de lezer las het beeld goed. **Hersteld:** de scharniersteun hangt onder de klep; zijn zin is nu "Vouw het vel om de onderrand en wrijf aan." (`beeld.vouwOverOnderrand`).

### Wat de lezer verder zag

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| F-1 | klep 14c | De aandrukpijl stond midden op KL1; "KL1 mag toch niet vastplakken?" | **Hersteld:** de zin noemt de scharniersteun (`beeld.klepAan`: "Druk de scharniersteun KS1 tegen de wand"), de pijl staat boven de scharniersteun. Zie F2: het beeld alleen is nog niet genoeg. |
| F-2 | klep-knop 13a | De maat 15 (van de vrije rand) ontbreekt. | **Hersteld:** de maat lag binnen de knop. De knop hangt nu boven zijn gat; beide maten zijn vrij. |
| F-3 | klep 14a | De lijmkant van KS1 wijst van de bak af. | In 14a ligt de klep een halve slag gedraaid naast de doos, zodat de lijm te zien is. Zie F2 (open vraag). |
| F-4 | knop | Hoe zet je de knop vast? | De zin zegt het ("Prik een gat … Zet de knop vast"); Nodig noemt de priem. Geen wijziging. |
| F-5 | lipje 14a, 12a | Hoe ver steekt het lipje uit, hoe breed is het, welk materiaal? | De zin noemt 15 gelijmd en 15 uit; de breedte (60) staat in de stuklijst. Voorstel: de maat "15 uit" ook in het beeld, in stap M. |
| F-6 | theedoos 16a | De nummers 1, 2, 3 staan niet bij de dekseltjes; geen × 3. | Voorstel: het vaknummer bij elk dekseltje, in stap M. |
| F-7 | 13a/13d, 15a/15d | Omdraaien en terugdraaien zijn hetzelfde beeld. | Bestaand recept (0.8.5); geen wijziging. |
| F-8 | klep 14a–14c | Het vierkantje op KL1 (het deel van het lipje op de bovenkant) heeft geen naam. | Voorstel: de naam "lipje" bij het eerste beeld waarin het af is, in stap M. |
| F-9 | lade-knop 13a | De binnenkant van de achterwand heet ook LV1. | Zoals E-9: de voor- en achterwand zijn gelijk (LV1 × 2). Geen wijziging. |
| F-10 | knop, klep | De kubus toont geen V. | Zoals E-4. Geen wijziging. |

### Na de wijzigingen (F2)

De beelden van klep plaatsen en de twee knoppen zijn veranderd. Een nieuwe lezer kreeg alleen die 5 beelden en de legenda's van klep en klep-knop: `docs/0.8.6/blind-f2/`, `docs/0.8.6/blind-f2-steekproef.json`, `docs/0.8.6/blind-f2-antwoord.json`.

```
RECEPT='^(samen\.klepPlaatsen|klep\.knop|lade\.knop)' ONTWERPEN=klep,klep-knop,lade-knop node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-f2 docs/0.8.6/blind-f2-steekproef.json
```

(Van de 8 beelden zijn de 3 dubbele van klep-knop 14a–14c weggelaten; beeld-008 heet nu beeld-005.)

- **4 van 5 gelijk.** 14a: lijm op de buitenkant van KS1. 14b: KL1/KS1 in het vak, KL1 over het vak. Knop van de klep: "15 mm van de lange rand tegenover KS1 en 58 mm van de korte rechterrand" (nu wel). Knop van de lade: gelijk.
- **1 verschil:** 14c. De lezer drukt KL1 aan "langs de achterrand van KL1" (waar de pijl nu staat), niet KS1 tegen de wand. Met de zin eronder is het goed; het beeld alleen niet. Open vraag in de status (F, vraag 15).
- Opnieuw: de lijmkant in 14a ("een kwart slag anders gedraaid dan in 14b"), de letter B van de wand bij de scharniersteun in 14c, en of de knopmaten tot het midden meten.

## Stap I: lade met een gedeeltelijke opening

Zelfde werkwijze. Steekproef: de stappen karton (de uitsparingen), bak buiten en bak binnen, uit `docs/0.8.6/pdf/lades-links-achter.pdf`, `twee-openingen.pdf` en `sieradendoos.pdf` (V55). 55 beelden en 3 legenda's (pagina 3 van elke handleiding) in `docs/0.8.6/blind-i/`; de zinnen in `docs/0.8.6/blind-i-steekproef.json`; het antwoord in `docs/0.8.6/blind-i-antwoord.json`.

```
RECEPT='^(karton$|bak\.buiten|bak\.binnen)' ONTWERPEN=lades-links-achter,twee-openingen,sieradendoos node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-i docs/0.8.6/blind-i-steekproef.json
```

`blind-i/` en de steekproef zijn de beelden die de lezer kreeg (vóór de herstellingen hieronder); de beelden van twee-openingen in de PDF zijn nu anders (zie I2).

### Uitkomst (MH10)

- **47 van 55 gelijk.** Ook de uitsparingen in het karton ("110,5 × 74 mm, 8 mm staander"), het binnenpapier dat na het drogen in de openingen weg moet (018, 037), de spiegel P6 op WB1 met de inslag om de rand bij de opening (053–055) en de omslagen om de opening van de Sieradendoos (045).
- **8 verschillen:**
  - 021–024 (twee-openingen 3a–3d): de inkepingen van de strook lagen op de achterwand B, niet op WU1 ("dit klopt niet met de doos ernaast"). **Hersteld:** de strook lag 180° gedraaid; nu ligt de naad (de overlap) op de hoek achter-links (BK1). Zie I2.
  - 006, 023 (3c): de zin zei "Vouw de korte wand omhoog", het beeld vouwt de twee lange wanden. **Hersteld:** de zin noemt de wand naar de breedte van het paneel langs de strook ("de lange wand"); de rondes en de beelden blijven gelijk.
  - 007, 024 (3d): de zin zegt "Vouw de flap om de hoek"; het beeld vouwt ook de lipjes bij de opening en de onderomslag. Niet hersteld: open vraag 7 in de status.
  - 008, 025 (3e): de zin noemt de omslagen; het beeld vouwt ook de laatste wand van de strook om de hoek. Niet hersteld: open vraag 7.

### Wat de lezer verder zag

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| I-1 | 002, 003, 020 | De hoogte van een uitsparing (74) is niet zeker de hoogte van de opening; in 020 staat 167,5 op dezelfde maatlijn als 85 (85 + 72 ≠ 167,5). | Voorstel: in stap M de maten per opening (begin en breedte) op een eigen maatlijn, en de hoogte bij de opening. |
| I-2 | 001, 019 | Twee kleine delen zonder code in het snijoverzicht. | Ook in eerdere snijoverzichten; voorstel: nakijken in stap M. |
| I-3 | 018, 037 | Gelijk met de rand afsnijden of een rand laten? | V93: gelijk met de rand ("langs de rand weg"). Geen wijziging. |
| I-4 | 035 | Een schuine lijn in de rechter opening. | Voorstel: nakijken in stap M (de doorsnede van de lage wand). |
| I-5 | 023, 040 | "omslag" staat op de overlap aan het eind van de strook; het vel heet ook "strook". | Voorstel: het label "overlap" op de overlap, in stap M. |
| I-6 | 034 | Het label A (de bodem) staat op een wand. | Voorstel: in stap M. |
| I-7 | 015, 033 | De aandrukpijl staat op de buitenkant van de wand. | Voorstel: in stap M. |
| I-8 | 032, 034 | De kubus toont geen V (beeld van achter). | Zoals E-4. Geen wijziging. |
| I-9 | 010, 027 | De bak is grijs getekend bij "Leg vel P2 plat". | Bestaand (0.8.5). Geen wijziging. |
| I-10 | 055 | Twee lagen papier (de omslag van P1 en de inslag van P6). | V55: de inslag gaat over de omslag. Geen wijziging. |
| I-11 | 012, 029 | De flap voor WU1 heeft in het eerste beeld geen label. | Zoals F-8; voorstel: in stap M. |

### Na de wijzigingen (I2)

De beelden van het buitenvel van twee-openingen zijn veranderd (de strook ligt nu goed). Een nieuwe lezer kreeg alleen die 9 beelden en de legenda: `docs/0.8.6/blind-i2/`, `docs/0.8.6/blind-i2-steekproef.json`, `docs/0.8.6/blind-i2-antwoord.json`.

```
RECEPT='^bak\.buiten' ONTWERPEN=twee-openingen node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-i2 docs/0.8.6/blind-i2-steekproef.json
```

- **De uitsparingen liggen in elk beeld op de voorwand (V, WU1)**: "in alle beelden op de voorwand, de wand aan de kant van V".
- 3c: de lezer vouwt "op B" en het vak met de uitsparingen om de hoeken: de twee lange wanden. Daarna kreeg de zin "de lange wand" (zie boven; de beelden zijn byte-gelijk gebleven, nagekeken).
- 3d en 3e: zoals in ronde 1 (open vraag 7).
- Opnieuw: de letter B (wand) tegen de B van de kubus (boven), het oranje punt (het merkteken) staat niet in de legenda, de lichtblauwe stroken binnen op de bodem (de omslagen) zijn niet uitgelegd, en 3e heeft vijf pijlen zonder volgorde.

## Stap J: deurtje

Zelfde werkwijze. Steekproef: elke stap van het deurtje (bouwen, in de opening, buiten en binnen bekleden, lipje, binnenscharnier) en van de aanslag (bekleden en plaatsen), uit `docs/0.8.6/pdf/luikjes.pdf`, `twee-deuren.pdf` en `deur-deksel.pdf`. 76 beelden en 3 legenda's (pagina 3 van elke handleiding) in `docs/0.8.6/blind-j/`; de zinnen in `docs/0.8.6/blind-j-steekproef.json`; het antwoord in `docs/0.8.6/blind-j-antwoord.json`. Daarnaast het buitenvel van de bak met het gat van het deurtje (V96, V103): 11 beelden van luikjes in `docs/0.8.6/blind-j2/` (`blind-j2-steekproef.json`, `blind-j2-antwoord.json`).

```
RECEPT='^(deurtje\d*\.|aanslag\.deurtje|samen\.(deurtjeInOpening|deurtjeBinnenScharnier|aanslagPlaatsen))' ONTWERPEN=luikjes,deur-deksel,twee-deuren node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-j docs/0.8.6/blind-j-steekproef.json
RECEPT='^bak\.buiten' ONTWERPEN=luikjes node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-j2 docs/0.8.6/blind-j2-steekproef.json
```

`blind-j/` en `blind-j2/` zijn de beelden die de lezer kreeg (vóór de herstelling hieronder).

### Uitkomst (MH10)

- **J: 74 van 76 gelijk.** Ook het deurtje in de opening met de strook over de spleet (9,8 op de wand, 3,4 spleet, 9,8 op het deurtje), het binnenscharnier, het lipje aan de vrije rand, de lijm op de wand naast de vrije rand en de aanslag die 5 mm voor de opening uitsteekt (018, 037, 066, 075: "zodat hij 5 mm over de deurrand steekt").
- **2 verschillen:** 006 en 007 (luikjes 14c, 14d): de zin zei "Vouw de lange zijden om", het beeld vouwde de omslag aan de vrije rand (de korte zijde); daarna "Vouw de korte zijden om" bij boven en onder. **Hersteld:** de rondes van een plaat met drie omslagen volgen de plaat (65 × 53), niet het vel (80 × 83): eerst boven en onder ("de lange zijden"), dan de vrije rand, met een eigen zin: "Vouw de omslag om de vrije rand en stop de hoekvouw in." (`beeld.omslagVrijeRandHoek`; `…VrijeRand` als de vrije rand de lange zijde is). Bij twee-deuren en deur-deksel was de volgorde al goed; daar verandert alleen de zin. Test in `tests/h27-deurtje.test.ts`. Zie J3.
- **J2: 9 van 11 gelijk.** Ook het insnijden in het gat met het deurtje open (010: "snijd bij de deuropening in") en het omvouwen naar binnen (011). 004 en 005 (13d, 13e: "Vouw de flap om de hoek"; het beeld vouwt ook om de rand van de opening): hetzelfde als 007/024 van stap I, besloten als V100 (in stap M).

### Wat de lezer verder zag (geen verschil in handeling, deel of plaats)

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| J-1 | 001, 020, 039, 051 | "Zet DE1a rechtop op de tafel": alleen een pijl op de bovenrand, geen symbool. | Zoals het bouwen van andere losse platen. Geen wijziging. |
| J-2 | 002, 021, 040 | De strook over de spleet heeft geen materiaal en geen lengte in het beeld; waarom 9,8 / 3,4 / 9,8. | De stuklijst (Nodig) noemt het linnen met de maat. Geen wijziging. |
| J-3 | 040 | Het label A staat in de lege tweede opening (de bodem, door het gat gezien). | Zoals I-6: het label van een deel niet in een gat; voorstel: in stap M. |
| J-4 | 016, 035, 050, 073 | "Vouw de flaps om": de lezer ziet niet dat de flappen haaks naar buiten blijven staan. | Bekend uit 0.8.5 (blinde lezer 0.8.5, punt 3: het recept van het schot, ook op de bestaande kaarten). De zin zegt "haaks naar buiten". Voorstel: met het beeld van de flap van de steun, in stap M (nieuwe referenties). |
| J-5 | 065 | Twee-deuren 18a: de lijm ligt op het binnenlinnen van het tweede deurtje; de lezer ziet "een lijmbaan op de binnenwand". | Juist (V101). Geen wijziging. |
| J-6 | J2 008 | De bak is grijs getekend bij "Leg vel P2 plat" (na vel P1). | Zoals I-9: bestaand. Geen wijziging. |
| J-7 | J2 010 | De maat 9 in de loep: een snijlijn of een omslag? | De zin noemt "flappen 9 mm". Geen wijziging. |
| J-8 | 008, 027 | Het lipje: geen hoogte en geen materiaal in het beeld. | De stuklijst noemt band 15 × 60 (GP2). Geen wijziging. |
| J-9 | 004–007 en J3 001–020 | De kubus toont alleen B, geen V, terwijl de voorwand met het deurtje naar de lezer staat. | De kubus volgt de camera in het assenstelsel van het deurtje (bekleed van buiten: van achter gezien), niet de bak eromheen (N57). Zoals E-4. Voorstel: in stap M volgt de kubus de bak als die erbij staat; dat verandert ook beelden van de klep en het dekseltje (nieuwe referenties, W4). |
| J-10 | J3 002, 010, 014, 018 | Op welke kant van het deurtje komt het vel? Het vel is doorzichtig getekend. | Het oog (doorzichtig, legenda) en het volgende beeld (de omslagen komen naar de lezer toe) zeggen het. Zoals bij een klep. Geen wijziging. |

### Na de wijziging (J3)

De beelden van het buitenvel van het deurtje zijn veranderd (de volgorde van de omslagen in luikjes; de zin van de vrije rand in alle drie), en de zin van de korte aanslag ("Til de aanslag op", BC22). Een nieuwe lezer kreeg alleen die 24 beelden en de legenda: `docs/0.8.6/blind-j3/`, `docs/0.8.6/blind-j3-steekproef.json`, `docs/0.8.6/blind-j3-antwoord.json`.

```
RECEPT='^(deurtje1?\.buiten|deurtje2\.buiten|aanslag\.deurtje\.buiten)' ONTWERPEN=luikjes,twee-deuren,deur-deksel node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-j3 docs/0.8.6/blind-j3-steekproef.json
```

- **24 van 24 gelijk.** In elk van de drie ontwerpen: c "Vouw de boven- en onderrand van P3 om de lange randen van deur DE1", d "Vouw de laatste rand van P3 om de vrije (voorste) kant van deur DE1".
- Opnieuw: de flappen van de aanslag "om de kopse kanten" (J-4), de kubus zonder V (J-9), de kant van het vel (J-10). Nieuw: de beige vulling met stippen (het beklede karton aan de achterkant, in eerdere stappen ook zo) en geen volgorde bij vier vouwpijlen (zoals I2, 3e). Geen wijziging.

## Stap K: halve maan en duimuitsparing

Zelfde werkwijze. Steekproef: het karton snijden (met de halve maan of de duimuitsparing) en elke stap van het buitenvel van de lade en de losse bak, uit `docs/0.8.6/pdf/sieradendoos-halve-maan.pdf` en `naaidoos-duim.pdf`. 32 beelden en 3 legenda's in `docs/0.8.6/blind-k/`; de zinnen in `docs/0.8.6/blind-k-steekproef.json`; het antwoord in `docs/0.8.6/blind-k-antwoord.json`.

```
RECEPT='^(karton$|lade\.buiten|losseBak\.buiten)' ONTWERPEN=sieradendoos-halve-maan,naaidoos-duim node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-k docs/0.8.6/blind-k-steekproef.json
```

`blind-k/` zijn de beelden die de lezer kreeg (vóór de herstelling hieronder).

### Uitkomst (MH10)

- **30 van 32 gelijk in handeling, deel en plaats.** Ook het insnijden van het papier in de boog (stervormig, tot 2 mm van de rand) en het omvouwen van de flappen naar binnen, bij de lade en bij de losse bak.
- **2 verschillen (één oorzaak), hersteld:** 018 en 031 (18j, 10j): de code van het vel wees naar de boog, maar was die van het bodempapier (P4, P3): "welk papier je moet insnijden, is niet duidelijk". Nu draagt het papier in de boog de code van de strook (P3, P2). Test in `tests/h27-greep-k.test.ts`. Zie K3.

### Wat de lezer verder zag (geen verschil in handeling, deel of plaats)

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| K-1 | 002, 021 | "Snijd een halve maan … midden 126,5 mm van links": het beeld toont 116,5 (tot de rand van de boog); begint de maat bij het midden of bij de rand, en is 20 de straal of de breedte? | De zin noemt het midden, de maten in het beeld volgen OP5 (besluit V48). **V107 (voorstel, voor STOP 3):** bij een halve maan meet het beeld tot het midden (126,5), zoals de zin; de maten l en b blijven. Niet gedaan: V48 is een besluit. |
| K-2 | 011, 024; 015, 028 | Gaat de onderrand van de strook onder de bodem of naar binnen? | Zo bij elke strook om een bak (bestaand recept, ook zonder boog). Geen wijziging. |
| K-3 | 014, 027 | De voorwand heeft geen code in het beeld (LH1, MB1). | De code staat bij het eerste beeld van de wand; bestaand. Geen wijziging. |
| K-4 | 010, 023 | Gaat de lade naar de strook of de strook naar de lade? | De zin zegt het ("Leg vel P3 op LZ1"). Geen wijziging. |
| K-5 | 001 | Zes smalle stroken op het snijoverzicht zonder code. | Bestaand (de codes staan op het snijoverzicht zelf). Geen wijziging. |

### Na de wijziging (K3)

Alleen de vier beelden van de boog zijn veranderd (de code van het vel). Een nieuwe lezer kreeg die 4 beelden en de legenda: `docs/0.8.6/blind-k3/`, `docs/0.8.6/blind-k3-steekproef.json`, `docs/0.8.6/blind-k3-antwoord.json`.

```
RECEPT='^(lade\.buiten|losseBak\.buiten)' ONTWERPEN=sieradendoos-halve-maan,naaidoos-duim node scripts/blind-085.cjs docs/0.8.6/svg <map> <steekproef>   (de beelden 18j, 18k, 10j, 10k)
```

- **4 van 4 gelijk.** "Snijd papier P3 bij de halfronde uitsparing in LH1 … stervormig in", "Vouw de ingesneden lipjes van P3 over de rand naar binnen en wrijf aan"; bij de losse bak P2, bij beide uitsparingen.
- Wat de lezer verder zag: alleen insnijden of ook iets wegsnijden, en hoe ver (de zin zegt "tot 2 mm van de rand"; het beeld heeft geen maat); geen lijmsymbool bij het omvouwen (het vel is al ingesmeerd, zoals bij het omvouwen in een gat, I2); de code P2 staat bij één van de twee uitsparingen (één vel). Geen wijziging.

## Stap L: vaste vakken op een tussenbodem, Ladedoos

Zelfde werkwijze. Steekproef uit `docs/0.8.6/pdf/ladedoos.pdf`: de bak binnen bekleden (het binnenkruis P5 met twee open kanten, de spiegels P6, P7, P8), de tussenbodem plaatsen, de schotten en de steunen op de tussenbodem, en het passen van beide lades. 28 beelden en 3 legenda's in `docs/0.8.6/blind-l/`; de zinnen in `docs/0.8.6/blind-l-steekproef.json`; het antwoord in `docs/0.8.6/blind-l-antwoord.json`.

```
RECEPT='^(bak\.binnen|samen\.(steunenPlaatsen\.bak\.4|dekPlaatsen\.tussenbodem|schottenPlaatsen|ladePassen))' ONTWERPEN=ladedoos node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-l docs/0.8.6/blind-l-steekproef.json
```

### Uitkomst (MH10)

- **28 van 28 gelijk in handeling, deel en plaats.** Het binnenkruis P5 (bodem, lange wand, flap, korte wand), de schotten CK1 op de tussenbodem TB1, de steunen ST2 in het vak naast de lade, "op 47 mm" boven de tussenbodem, en de twee lades elk in hun eigen opening (onder WB1, boven WO1).
- Geen verschil, dus geen herstelling.

### Wat de lezer verder zag (geen verschil in handeling, deel of plaats)

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| L-1 | 008, 009 | Hoe ver komt de spiegel P6 naar beneden, en hoe breed is de inslag om de rand bij de opening? | Bestaand recept van de spiegel (stap E). Geen wijziging. |
| L-2 | 011 | Na P7 op WO1 volgt geen beeld met omvouwen. | P7 heeft geen inslag (de strook onder de opening): klopt. Geen wijziging. |
| L-3 | 012–014 | De strook P8 is zo smal (3 mm) dat de lijm niet te zien is en de kant van de lat onduidelijk. | Zie **V114** (een strook boven van 3 mm vervalt). |
| L-4 | 015, 016 | De lijm op de bovenkant van de steunen ST1 is niet te zien; hoe diep TB1 komt. | Bestaand recept "dek plaatsen" (stap D). Geen wijziging. |
| L-5 | 018 | Geen lijm getekend bij de schotten, geen maat tussen de schotten. | De maten staan in "Nodig" (netto vakmaten); bestaand recept. Geen wijziging. |
| L-6 | 020 | De lijm is op één wand te zien; krijgt de andere wand ook lijm? | De zin noemt beide wanden; de tweede ligt achter de eerste. Bestaand recept (steunen plaatsen). Geen wijziging. |
| L-7 | 022 | Is 47 mm de hoogte van ST2 of de afstand tot de bovenrand? | De zin zegt "boven de tussenbodem" (DK4). Geen wijziging. |
| L-8 | 023, 026 | Het bouwen van de lades en de dichte bovenkant DK2 staan niet in de steekproef. | Klopt (eigen stappen 17, 18 … 28). Geen wijziging. |
| L-9 | 024, 027 | Het teken rechtsboven: "meet na" of "draaien"? | Bestaand teken (stap E). Geen wijziging. |

## Stap M: steekproef van de nieuwe recepten (MT12, MH10)

Zelfde werkwijze. Steekproef van de recepten van 0.8.6 deel 2 uit drie kaarten:
- **Doos met luikjes (15 beelden):** de klep (omdraaien, binnenstrook, lipje), het deurtje (lipje, strook buiten en binnen), de aanslag, en de klep plaatsen.
- **Theedoos (3 beelden):** het lipje van het dekseltje en het dekseltje in de vakken.
- **Sieradendoos (15 beelden):** het lusje van de lade, de kast (stroken binnen, bak op de kast, dichtklappen) en de lade passen.

De grepen (knop, halve maan) zaten in de rondes F en K. Het lusje van een smalle, hoge lade (V94) staat in geen kaart, alleen in de matrix.

33 beelden en 3 legenda's staan in `docs/0.8.6/blind-m/`. De zinnen staan in `docs/0.8.6/blind-m-steekproef.json`, het antwoord in `docs/0.8.6/blind-m-antwoord.json`.

```
RECEPT='^(klep\.(lipje|binnenlinnen)|samen\.klepPlaatsen|deurtje\.lipje|samen\.(deurtjeInOpening|deurtjeBinnenScharnier|aanslagPlaatsen|dekseltjePassen|ladePassen|bakOpKast)|dekseltje\.lipje|lade\.lusje|kast\.binnenScharnier)' ONTWERPEN=luikjes,theedoos,sieradendoos node scripts/blind-085.cjs docs/0.8.6/svg docs/0.8.6/blind-m docs/0.8.6/blind-m-steekproef.json
```

De legenda's zijn de pagina's "Zo lees je de tekeningen" (03.svg) van de drie kaarten, als PNG.

### Uitkomst (MH10)

- **31 van 33 gelijk in handeling, deel en plaats.** Gelezen zoals bedoeld:
  - de klep omdraaien en de binnenstrook P16 (10 mm op elke plaat);
  - de stroken WG1–DE1 buiten en binnen (9,8 + 3,4 + 9,8);
  - de aanslag (5 mm voor de opening);
  - het lusje door de snede van LV1;
  - de stroken van de kast;
  - de bak op de kast, het dichtklappen en de lade passen.
- **2 verschillen in de plaats:**
  - **014 (Doos met luikjes, 27b, "Zet de klep in het vak, de scharniersteun tegen de wand"):** de lezer zette de scharniersteun KS1 tegen het schot SK. Hij staat tegen de achterwand B. In het beeld heeft KS1 geen code: de plaat is bekleed en ligt in projectie achter KL1 (BT12a). En de richtlijnen van de beweging vallen bij SK.
    - Hersteld: de zinnen 27b en 27c noemen nu de wand ("… tegen de achterwand", "Druk de scharniersteun KS1 tegen de achterwand; laat drogen onder gewicht."). Staat de steun tegen een schot, dan "tegen het schot".
    - Niet hersteld: het beeld zelf. Zie **V125**.
  - **017 (Theedoos, 16a, "Leg het dekseltje op de deksteunen in vak 1, 2 en 3"):** de lezer legde de dekseltjes "op de schotten SK". De deksteunen zijn niet te zien: de dekseltjes dekken ze af. De schotten zijn te zien. Zie **V126**.
- Een ronde 2 heeft geen zin: de herstelling van 014 zit in de zin, en die ziet de lezer niet.

### Wat de lezer verder zag (geen verschil in handeling, deel of plaats)

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| M-1 | 004, 007, 016 | Het lipje heeft geen code. Hoe ver het uitsteekt, staat niet in het beeld. | De zin zegt "15 mm steekt uit". Zie V81 (F-5: de maat "15 uit" in beeld), in stap M uitgesteld. |
| M-2 | 001, 007, 016 | De kubus toont geen V. | Zoals E-4 en J-9. |
| M-3 | 005, 008 | De lengte van de strook staat niet in het beeld. | Hij staat in "Nodig" (23 × 49). Geen wijziging. |
| M-4 | 010, 011 | De aanslag heeft in het beeld geen code. Is 5 mm de breedte of de overlap? | De zin noemt AS1 en "5 mm steekt voor de opening uit". De lezer las de overlap goed. Geen wijziging. |
| M-5 | 017, 018 | Het dekseltje heeft geen lijmteken. Blijft het los? De deksteunen zijn niet te zien (de dekseltjes dekken ze af). | "Ligt los" staat in 018 (de zin). Geen wijziging. |
| M-6 | 019 | Loopt 126,5 mm tot het begin of het midden van de snede? De hoogte van de snede ontbreekt. | Zoals K-1 (V107). |
| M-7 | 027 | Vanaf welke lijn wordt 2,2 mm gemeten? | De zin noemt "voor 3,3 mm, achter 2,2 mm van de rand". Bestaand recept (stap I). Geen wijziging. |
| M-8 | 029 | Er is geen lijmteken. Wordt K2 tegen de bak gelijmd? | Nee: dichtklappen. De zin zegt "half dicht". Geen wijziging. |
| M-9 | 031 | LV1 staat bij de achterste wand. Het lusje zit vooraan. | Zie V105 en V108 (de voor- en achterkant van de lade hebben dezelfde code). Geen wijziging. |
| M-10 | 032 | Het teken rechtsboven: "meet na" of "omdraaien"? | Zoals L-9 en B-1. |
