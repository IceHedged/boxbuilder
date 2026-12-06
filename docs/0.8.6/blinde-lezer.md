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
