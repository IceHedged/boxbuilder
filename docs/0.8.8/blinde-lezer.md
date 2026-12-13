# Blinde lezer 0.8.8 (MH13, W3)

## Stap F: de gewijzigde beelden van het herstel

De blinde lezer is een aparte agent zonder context (AG10). Hij kreeg alleen de map `docs/0.8.8/blind-f/`: 25 beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde (zaad 88), en de 3 legenda's ("Zo lees je de tekeningen") van de handleidingen waar de beelden uit komen. De echte zinnen staan in `docs/0.8.8/blind-f-steekproef.json`, het antwoord in `docs/0.8.8/blind-f-antwoord.json`. Ronde 2 (na het herstel van 21b en 21c): `docs/0.8.8/blind-f2/`, `blind-f2-steekproef.json`, `blind-f2-antwoord.json`.

Beelden maken:

```
MAP=docs/0.8.8 EXPORT085=1 KAART=magneetInzet,luikjesMagneet,ladedoos ZWAAR=1 npx vitest run tests/h27-export-085.zwaar.test.ts
RECEPT='^bak\.buiten:bak\.buiten' ONTWERPEN=ladedoos node scripts/blind-085.cjs docs/0.8.8/svg <map> <lijst>
```

(Doos met luikjes met magneet `^(aanslag\.deurtje\.buiten|samen\.aanslagPlaatsen)`, Magneetdoos met inzet `^(inzet\.maken|samen\.inzetPlaatsen)`; daarna samengevoegd en gemengd.)

Gekozen beelden: Ladedoos 3a–3i (HS16: het gat tot de rand van de plaat, met verstek), Doos met luikjes met magneet 20a–21c (HS18: het T-vel van de aanslag), Magneetdoos met inzet 6a–7b (HS15: maten op 0,5; HS20: VK1). HS14 en HS17 veranderen geen beeld (de editor; een stap minder); HS12 en HS13 zitten niet in de PDF.

### De gewijzigde beelden

| Beeld | Wijziging | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- | --- |
| Ladedoos 3a | HS16 (het vel) | Leg vel P1 plat naast de bak, lijmkant boven, en smeer het in. | Lijm over het hele vel P1 smeren; de bak staat ernaast | gelijk |
| Ladedoos 3b | HS16 | Leg vel P1 op C, op de merktekens, en wrijf het glad. | De bak met de achterkant tegen het middelste deel van P1 zetten, op de merktekens | gelijk in deel en plaats; wat beweegt (vel of bak) niet zeker (bekend, B-6) |
| Ladedoos 3c | (alleen het vel) | Vouw de lange wand omhoog tegen de bak en wrijf aan (vel P1). | De einden van P1 om de hoeken tegen de korte wanden klappen | gelijk in handeling en deel; welke wand (lang of kort) niet zeker (F-2) |
| Ladedoos 3d | HS16 | Vouw de omslag naar binnen en wrijf aan (vel P1). | De bovenranden van P1 over de bovenrand naar binnen vouwen | gelijk |
| Ladedoos 3e | HS16 | Vouw de flap om de hoek en wrijf aan (vel P1). | Randen van P1 omvouwen (onder omhoog, boven naar binnen) | gelijk in handeling en deel; welke flap eerst (bekend, B-9) |
| Ladedoos 3f | – | Leg vel P2 plat, lijmkant boven, en smeer het in. | Lijm over het hele vel P2 smeren | gelijk |
| Ladedoos 3g | – | Zet de bak met de bodem op het vel, op de merktekens (vel P2). | De bak recht naar beneden op het ingelijmde vel P2 zetten | gelijk |
| Ladedoos 3h | HS16 (het verstek) | Snijd het papier in het gat van hoek naar hoek; flappen 17 mm. | P2 insnijden langs de streep-stiplijn, 17 mm van de rand, in de hoek bij WB1 | gelijk (de lezer noemt P2, zoals het label in het beeld) |
| Ladedoos 3i | HS16 | Vouw de flappen om de randen van het gat en wrijf ze aan. | De flap bij WB1 om de hoek naar binnen vouwen en aandrukken | gelijk |
| Luikjes met magneet 20a | HS18 (T-vel) | Leg vel P18 plat naast de aanslag, lijmkant boven, en smeer het in. | Lijm over het hele T-vormige vel P18; AS1 ernaast | gelijk; de lezer ziet het T-vel |
| Luikjes met magneet 20b | HS18 | Leg vel P18 op AS1, op de merktekens, en wrijf het glad. | De arm van P18 tegen de voorkant van AS1 leggen | gelijk; wat beweegt niet zeker (B-6) |
| Luikjes met magneet 20c | HS18 | Vouw het vel over de bovenrand en wrijf aan. | De flappen van P18 om de randen van AS1 vouwen | gelijk (I-5 van 0.8.7 is weg: het vel volgt de vorm) |
| Luikjes met magneet 20d | HS18 | Houd de aanslag rechtop. Vouw de flappen van 8 mm haaks naar buiten. | De onderste delen van P18 glad trekken en aandrukken | **verschil in handeling**: bekend punt J-4 (sinds 0.8.5, open: "haaks naar buiten" is niet te zien); niet door 0.8.8 |
| Luikjes met magneet 21a | – | Smeer lijm op de bak, op de plaats van de aanslag. | Lijm op een smalle strook binnen tegen de wand, waar het deel komt | gelijk |
| Luikjes met magneet 21b | – | Zet aanslag AS1 tegen de wand; 22 mm steekt voor de opening uit. | Ronde 1: "deel DE1 in de doos zetten, 22 mm". Ronde 2: "AS1 van boven op de lijmstrook, 22" | ronde 1 **verschil in deel** (AS1 had geen label; ook zo in 0.8.7). Hersteld: `codeNaast` AS1 (zoals V125). Ronde 2 gelijk |
| Luikjes met magneet 21c | – | Druk de aanslag aan en laat drogen onder een gewicht. | Ronde 1: "DE1 aandrukken, 24 uur drogen". Ronde 2: "AS1 aanwrijven, 24 u drogen" | ronde 1 verschil in deel; hersteld; ronde 2 gelijk |
| Magneetdoos met inzet 6a | HS15, HS20 | Snijd VK1 uit vouwkarton: de omtrek, 306 × 216. | VK1 uitsnijden op 306 × 216 mm | gelijk |
| Magneetdoos met inzet 6b | HS15 | Snijd de uitsnede van 122 × 42, 38 van links, 33 van voor. | De sleuf van 122 × 42 uitsnijden, 38 van de rillijn; 33 in de loep | gelijk; de pijl met een cirkel staat niet in de legenda (F-3) |
| Magneetdoos met inzet 6c | HS15 | Ril de gestreepte lijnen met vouwbeen en liniaal; een zijde is 54 breed. | VK1 rillen; de rillijn 54 mm van de rand | gelijk |
| Magneetdoos met inzet 6d | HS15 | Vouw de 2 lippen haaks om, naar dezelfde kant als de zijden. | De twee flappen langs de sleuf omhoog vouwen | gelijk |
| Magneetdoos met inzet 6e | HS15 | Vouw de vier zijden van VK1 haaks om langs de rillijnen. | De vier wanden van VK1 omhoog vouwen | gelijk |
| Magneetdoos met inzet 6f | HS15 | Lijm de vier lijmlippen binnen tegen de korte zijden en druk aan. | Lijm op de hoekflap, tegen de wand zetten, aandrukken | gelijk; VK1 staat niet in dit beeld (de lezer vermoedde VK1) |
| Magneetdoos met inzet 6g | HS15 (34,25) | Draai VK1 om: het plateau boven, de zijden omlaag. | VK1 180° omdraaien, de sleuf boven | gelijk |
| Magneetdoos met inzet 7a | HS20 | Zet VK1 recht in vak 1, zonder lijm; rondom 0,5 mm ruimte. | VK1 recht in de doos laten zakken; geen lijm | gelijk |
| Magneetdoos met inzet 7b | – | Leg Flesje in de uitsnede; controleer: het blijft onder de rand. | Het voorwerp in de sleuf leggen | gelijk |

Maat MH13: een verschil in handeling, deel of plaats is een fout. Eén fout door het werk van 0.8.8 gevonden? Nee: het verschil in 21b/21c bestond al in 0.8.7 (geen label AS1, ook toen 3 × DE1 en geen AS1 op die pagina). Het is toch hersteld, met een test (`tests/h27-herstel-088.zwaar.test.ts`, eerst rood). 20d is het bekende punt J-4.

### Wat de lezer verder zag (open, met voorstel)

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| F-1 | Luikjes met magneet 20d | J-4: "haaks naar buiten" leest als "glad trekken". | Bestaand punt (0.8.5); met de pijlen van stap H (HS28) bekijken; anders 0.9. |
| F-2 | Ladedoos 3c | Welke wand omhoog komt (lang of kort) is niet zeker; de wanden B en C staan er wel. | Het label van de wand die omhoog komt op het paneel van het vel (zoals "op B"). Voor 0.9. |
| F-3 | Magneetdoos met inzet 6b | De pijl met een cirkel aan het eind (de snede beginnen) staat niet in de legenda. | In stap H (legenda, HS21) meenemen. |
| F-4 | 6a–7b, 21a–21c | De kubus toont soms alleen V of alleen B; de legenda zegt niet wat dat betekent. | In stap H (legenda) een zin over de kubus. |
| F-5 | Luikjes met magneet 21a | Het losse T-deel naast de bak heeft in het lijmbeeld geen code. | Ook in 21a `codeNaast` voor de aanslag; klein, voor stap H. |

## Stap G: legenda, proef en codes (HS21, HS22, HS25)

De lezer (een aparte agent zonder context, AG10) kreeg alleen `docs/0.8.8/blind-g/`: 19 beelden zonder zin, gemengd (zaad 88), en de 6 legenda's van de handleidingen waar ze uit komen. De echte zinnen: `docs/0.8.8/blind-g-steekproef.json`; het antwoord: `docs/0.8.8/blind-g-antwoord.json`.

Beelden maken: `MAP=docs/0.8.8 EXPORT085=1 KAART=venster,theedoosMagneet,sieradendoosVanger,luikjesMagneet,luikjes,magneetInzet ZWAAR=1 npx vitest run tests/h27-export-085.zwaar.test.ts`, daarna `scripts/blind-085.cjs` met een lijst van beelden in plaats van een recept (`BEELDEN="venster:1a,11c,…"`).

Gekozen: alle proefbeelden met het nieuwe symbool (HS22: Sieradendoos met ladevanger 2g, 3g, 25e, 27b, 28c; Magneetdoos met inzet 3g, 7b, 10e; Theedoos met magneten 16g; Doos met venster 27b) en de beelden met een nieuwe of verplaatste code (HS25: Doos met venster 1a, 11c, 11f, 11g, 11h; Doos met luikjes met magneet 21a; Doos met luikjes 13d, 17e, 27c).

### De gewijzigde beelden

| Beeld | Wijziging | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- | --- |
| Sieradendoos met ladevanger 2g | HS22, V222 | Leg LA1 op B, inkeping op inkeping, en controleer of de magneten aantrekken. | LA1 op B leggen, gelijk met de voorrand; proef (vinkje) | gelijk in deel, plaats en proef; "de magneten" niet genoemd, LA1 niet als doorzichtig gezien (LG-1) |
| Sieradendoos met ladevanger 3g | HS22, V222 | (als 2g, het tweede paar) | als 2g; "het beeld is gelijk aan 2g" | gelijk (LG-1); twee gelijke beelden voor twee paren: bekend |
| Sieradendoos met ladevanger 25e | HS22 | Vouw K3 90° omhoog: het scharnier draait licht. | K3 omhoog klappen langs K1; proef: of het draait | gelijk; K2 en K3 wijzen naar één paneel (LG-5) |
| Sieradendoos met ladevanger 27b | HS22 | Controleer of de losse bak past: rondom 1,1 mm speling, zonder klemmen. | De inzet recht omlaag in de bak; proef; loep 1,1 mm | gelijk; lijnen van de namen dicht op elkaar (LG-5) |
| Sieradendoos met ladevanger 28c | HS22 | Schuif de lade in vak 1 heen en terug: zij loopt vrij. | De lade heen en weer schuiven; proef: of hij loopt | gelijk |
| Magneetdoos met inzet 3g | HS22 | Houd K4 tegen B2 en controleer vóór het bekleden of de magneten aantrekken. | K4 als voorwand tegen de wanden zetten; proef | gelijk in deel en proef; "A" en "K4" op één wand (LG-5) |
| Magneetdoos met inzet 7b | HS22 | Leg Flesje in de uitsnede; controleer: het blijft onder de rand. | Het voorwerp recht omlaag in de uitsparing; proef | gelijk; de labels A, B en C staan dubbel (LG-5) |
| Magneetdoos met inzet 10e | HS22 | Vouw K4 90° omhoog: het scharnier draait licht. | K3 en K4 omhoog klappen; proef | gelijk; K3 en K4 wijzen naar één paneel (LG-5) |
| Theedoos met magneten 16g | HS22, V222 | Leg DS1 op MV1, inkeping op inkeping, en controleer of de magneten aantrekken. | DS1 op MV1 leggen, "DS1 licht getekend, MV1 eronder"; proef | gelijk (was: MV1 niet te zien, L-3) |
| Doos met venster 27b | HS22 | Controleer of het deksel past: hij schuift zonder kracht op de bak en eraf. | Het deksel recht omlaag op de doos; proef | gelijk |
| Doos met venster 1a | HS25 (J-6) | Snijd de delen uit het grijsbord, zoals op het snijoverzicht. | Alle delen: … G (2 smalle stroken), H (2 smalle stroken) …; 18 delen | gelijk (was 1 strook G zonder label voor H); welke lijn bij welke strook: LG-4 |
| Doos met venster 11c | HS25 (KL1) | Vouw de lange zijden om en wrijf aan. | De randen van P10 om de randen van KL1 vouwen | gelijk in handeling en deel; welke pijl bij welke flap niet zeker |
| Doos met venster 11f | HS25 (KL1 na omdraaien) | Snijd het papier in het gat van hoek naar hoek; flappen 17 mm. | P10 in de opening van KL1 insnijden; 17 mm in de loep | gelijk (was: geen code van de klep) |
| Doos met venster 11g | HS25 | Vouw de flappen om de randen van het gat en wrijf ze aan. | De flappen van P10 om de binnenrand van KL1 vouwen | gelijk |
| Doos met venster 11h | HS25 | Draai de klep terug. | KL1 180° omdraaien | gelijk |
| Doos met luikjes met magneet 21a | HS25 (F-5) | Smeer lijm op de bak, op de plaats van de aanslag. | Lijm op WG1 bij DE1; "AS1 staat links klaar" | gelijk (was: het T-deel zonder code) |
| Doos met luikjes 13d | HS25 (WG1) | Vouw de flap om de hoek en wrijf aan (vel P1). | De randen van P1 naar binnen vouwen; labels DE1 en C bedekt | gelijk in handeling en deel; labels over elkaar (LG-3) |
| Doos met luikjes 17e | HS25 | Druk de flap van vel P4 aan tegen de wand. | P4 aanwrijven in de binnenhoeken | gelijk |
| Doos met luikjes 27c | HS25 (B-11) | Druk de scharniersteun KS1 tegen de achterwand; laat drogen onder gewicht. | KL1 tegen "tussenschot KS1" schuiven en aandrukken | niet gelijk: de lijn van KS1 eindigt op de klep (LG-2) |

Het symbool "controleer" las de lezer in alle 10 proefbeelden als "proef: controleer of het past, loopt, draait of aantrekt". 17 van de 19 beelden gelijk in handeling en deel; 13d half (labels), 27c niet (LG-2).

### Wat de lezer verder zag (open, met voorstel)

De punten heten LG-1 … LG-7 (lezer, stap G), om ze niet te verwarren met G-1 … G-7 van de blinde lezer van 0.8.7.

| # | Beeld | Wat | Voorstel |
| --- | --- | --- | --- |
| LG-1 | Sieradendoos met ladevanger 2g, 3g | Het oog staat rechtsboven, maar de lezer zag LA1 niet als doorzichtig; "de magneten" ziet hij niet. In 16g (Theedoos met magneten) zag hij het wel. | In stap H (HS27, het beeld) de geest van LA1 en de stippen van de magneten bekijken. |
| LG-2 | Doos met luikjes 27c | De lijn van "KS1" eindigt op de klep KL1 (KS1 ligt eronder); de lezer neemt KL1 als het bewegende deel en KS1 als het schot. | HS26 (stap H): de lijn van een naam eindigt op het eigen deel. |
| LG-3 | Doos met luikjes 13d | "DE1" en "C" liggen over elkaar en onder een pijl; de lijn van WG1 wijst naar een hoek. | HS26 (stap H). |
| LG-4 | Doos met venster 1a | De lijnen van G, G en H liggen dicht bij elkaar. | HS26 (stap H). |
| LG-5 | 25e, 27b, 10e, 3g, 7b | Twee codes wijzen naar één paneel (K2/K3, K3/K4, A/K4); de labels A, B, C staan dubbel. | HS26 (stap H): een label raakt geen ander label; de lijn eindigt op het eigen deel. |
| LG-6 | 25e, 10e, 11c, 21a | De kubus toont alleen B; de legenda zegt niet wat dat betekent. | Zoals F-4: in stap H een zin over de kubus in de legenda. |
| LG-7 | 11f | De oranje streep-stiplijn (snijlijn) staat niet in de legenda. | In stap H met de middenlijn (HS23) in de legenda. |
| – | 28c | De dubbele pijl staat in één van de zes legenda's. | Geen fout: de legenda toont "heen en terug" alleen waar de handleiding hem gebruikt (HS21). |
