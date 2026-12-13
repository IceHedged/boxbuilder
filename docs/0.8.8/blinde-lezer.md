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
