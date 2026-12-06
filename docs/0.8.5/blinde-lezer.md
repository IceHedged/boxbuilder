# Blinde lezer 0.8.5 (MH5, AG5)

De blinde lezer is een aparte agent zonder context. Hij kreeg alleen de map `docs/0.8.5/blind/`: 111 beelden als PNG, zonder de zin eronder, en de pagina "Zo lees je de tekeningen". De naam van een bestand (`beeld-001.png`) zegt niets over het ontwerp of de stap. Per beeld schreef hij één zin: de handeling, het deel en de plaats. De echte zinnen staan in `docs/0.8.5/blind-steekproef.json`; de antwoorden in `blind-antwoord-1.json`, `blind-antwoord-2.json` en `blind-antwoord-3.json` (de tweede ronde).

De beelden maken: `node scripts/blind-085.cjs docs/0.8.5/svg docs/0.8.5/blind docs/0.8.5/blind-steekproef.json`.

## Wat de lezer kreeg

De beelden van de nieuwe en gewijzigde recepten uit zes ontwerpen: Naaidoos, Schrijfdoos, Bak in bak, Magneetdoos, Drie niveaus, Rondom en schuifbak.

| Recept | Beelden |
|---|---|
| Schotten in een bak plaatsen en aandrukken | 14 |
| Steunen bekleden | 32 |
| Steunen plaatsen (lijm, zetten, aandrukken) | 22 |
| Lussen (eerste, tweede, aandrukken) | 18 |
| Bak passen (laten zakken, controleren), ook de schuifbak | 18 |
| Magneten in de bak en de voorklep | 7 |
| Totaal | 111 |

Niet in de steekproef: de recepten die 0.8.5 niet wijzigt (skelet, bekleden van bak en kast, scharnieren). Die zijn in 0.8 gelezen (`docs/0.8/blinde-lezer.md`).

## Uitkomst van de eerste ronde

Maat (MH5): een verschil in handeling, plaats of actiedeel is een fout.

| | Beelden |
|---|---|
| Gelijk in handeling, deel en plaats | 93 |
| Verschil | 18 |
| waarvan hersteld | 7 |
| waarvan open, met voorstel | 11 |

### Hersteld

1. **De tweede lus (6 beelden: Naaidoos 11b, Bak in bak 11b, Drie niveaus 11b, 16b, 21b, Rondom en schuifbak 13b).** De lezer zag niet welke lus hij moest lijmen: de gekleurde lus stond op dezelfde plek als in het beeld ervoor. De oorzaak: de camera staat aan de andere kant (KH4a), maar alleen de kubus liet dat zien. Hersteld: het beeld heeft het symbool "werkstuk omdraaien" en de zin begint met "Draai de bak om." Test: `tests/h27-beelden.test.ts` (MH5, MR20). Beeld: `docs/0.8.5/png/naaidoos/15.png`.
2. **De maat bij "steunen aandrukken" (1 beeld: Schrijfdoos 6c).** De loep toonde de buitenhoek van wand C, niet de steun: de maat stond aan het eind van de steun dat achter een wand ligt. Hersteld: de maat staat aan het eind dat de lezer ziet (links of achter). Test: `tests/h27-beelden.test.ts` (MH5, MR25). Beeld: `docs/0.8.5/png/schrijfdoos/10.png`.

### Open, met voorstel

3. **Steun bekleden, laatste beeld (8 beelden, "Houd de steun rechtop. Vouw de flappen van 8 mm haaks naar buiten").** De lezer las: "vouw de flappen om de korte kanten en wrijf ze aan". De handeling (vouwen) en het deel (de flappen) kloppen; de richting (naar buiten, niet om het karton) niet. Dit is het bestaande recept van het schot (H12.9), dat de steun gebruikt; het staat ook op de 19 bestaande kaarten. Voorstel: in een volgende versie het beeld van de flap herzien (pijl van het karton af, flap in de eindstand haaks getekend), met nieuwe referenties. Niet in 0.8.5: het zou de referenties van stap A wijzigen (G1).
4. **Magneten, beeld 3c ("Zet op elke magneet voor B2 een stip").** De lezer las: "leg in elk vakje van K4 een magneet". De handeling verschilt: een stip zetten is in het beeld niet te onderscheiden van neerleggen. Voorstel: het symbool "meet na" vervangen door een eigen symbool "merk" (potlood) en de pijl weglaten; dat is een nieuw symbool in de legenda en hoort bij spoor B. De stip zelf is in de loep wel te zien.
5. **Bak op de bodem tussen steunen (1 beeld: Drie niveaus 13b).** De zin zegt "tot op de bodem"; de lezer las "tot op de steunen ST2". De lage steunen staan vlak naast de bak. Voorstel: in dit beeld de steunen die deze bak niet dragen als rest tekenen zonder code.
6. **De speling van de schuifbak (1 beeld: Rondom en schuifbak 19b).** De lezer zag de pijl en de maat 1,1 mm, maar niet tussen welke delen de speling ligt. In de Schrijfdoos (16b) las hij het beeld wel goed. Voorstel: de loep bij de schuifbak op de zijde leggen waar de camera in de spleet kijkt, zoals bij "bak past".

### Kleine verschillen die geen fout zijn

- "Vouw elke band dubbel tot een lus" (eerste lus): de lezer noemt het lijmen en de 15 mm, niet het dubbelvouwen. De lus is in het beeld al gevouwen.
- Lijm op de wanden voor de steunen (2 beelden): het lijmvlak op de voorwand is door de wand zelf niet te zien; de lezer noemt wel beide wanden.
- Magneten 3b, 3d, 3e, 3g: de lezer noemt de diepte van 1,5 mm, de stip en het controleren niet; de handeling, het deel en de plaats kloppen.
- "Bak past" met twee spelingen (Drie niveaus): de lezer noemt alleen de eerste maat.

## Tweede ronde

Een verse lezer (weer zonder context) kreeg de 7 herstelde beelden opnieuw, en het beeld van de eerste lus van de Naaidoos erbij (`blind-antwoord-3.json`).

| Beeld | Zin | De lezer |
|---|---|---|
| Naaidoos 11b, Bak in bak 11b, Drie niveaus 11b, 16b, 21b, Rondom en schuifbak 13b | Draai de bak om. Lijm de tweede lus net zo op de andere wand MB1. | "Draai de bak om en lijm de tweede lus tegen de binnenkant van de andere wand, 15 mm onder de bovenrand." Gelijk, 6 van 6. |
| Schrijfdoos 6c | Druk de steunen aan. De bovenkant ligt 35,5 mm boven de bodem. | "Wrijf de stroken ST1 aan […], in de hoeken 35,5 mm omhoog, en laat 24 uur drogen." Gelijk: de maat hoort nu bij de steun. |

Na de tweede ronde: 100 van de 111 beelden gelijk, 11 open (punt 3 tot en met 6).

Wat de tweede lezer nog opmerkte, als open punt met voorstel:

7. **Omdraaien is niet eenduidig.** Het symbool zegt "omdraaien", maar het beeld toont niet of de bak een halve slag om de verticale as draait of op zijn kop gaat. Voorstel: een eigen symbool "halve slag draaien" (pijl om een verticale as) naast het bestaande symbool; dat is een wijziging van de legenda.
8. **De lus heeft geen plaats langs de wand en geen lijmarcering.** De lus zit in het midden van de korte wand (MR20); het beeld toont geen middenlijn, en het lijmvlak ligt achter de lus. Voorstel: een middenstreep op de rand van de wand en de lijm in het beeld vóór het plaatsen tonen (één beeld erbij per bak).
9. **Codes vallen onder de lus of ontbreken op de wand achter** (Drie niveaus 11b en 16b). Voorstel: de code van de gastheer naast het actiedeel zetten in plaats van in het midden van het vlak.

