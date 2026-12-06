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
