# Blinde lezer 0.9.3 (MT57, MH13)

Stap G van ronde 0.9.2 "dek, deur en wand" (versie 0.9.3). De blinde lezer leest de nieuwe en de gewijzigde beelden van deze ronde. Hij is een aparte agent zonder context. Hij krijgt een map met beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, met de legenda's en drie keer de kolom NODIG. Per beeld schrijft hij op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. Daarna beoordeel ik elke rij met de maat van MH13: **een verschil in handeling, deel of plaats is een fout.**

| Ronde | Map | Echte zinnen | Antwoord | Inhoud |
| --- | --- | --- | --- | --- |
| g1 | `docs/0.9.3/blind-g1/` | `blind-g1-steekproef.json` | `blind-g1-antwoord.json` | 53 beelden van zes ontwerpen, 3 keer NODIG, 6 legenda's |

De zes ontwerpen:

| Naam | Ontwerp | Waarom | Beelden |
| --- | --- | --- | --- |
| dekDeurWand | de kaart "Doos met klep, valse bodem en deurtje" | valse bodem met lusje (9a, 9b, 28a, 28b), deurtje in de wand met aanslag (11a–13j, 17g, 18b, 20b), valklep met klepstop (22b–27b), klaar (29b) | 21 |
| ddw-schuif-onder | `modulair-ddw-003@klein` | schuifdeksel met lipje (6a, 6b), geleiders (21a–21c), schuiven (22a, 22b), basis met klepstop (26b, 27b) | 9 |
| ddw-boven | `modulair-ddw-021@klein` | deurtje rechtop (8a), lipje (12a), aanslag (17b), valklep boven (21b) | 4 |
| ddw-schot | `modulair-ddw-005@standaard` | deurtje in een schot: gat snijden (1b), strook (10a), inslaan (14i, 14j), aanslag (17a, 17b), kruis plaatsen (18a) | 8 |
| ddw-schot-knop | `modulair-ddw-006@klein` | de knop op een deurtje dat 90° open staat (15a, V346), valse bodem (21a, 21b), klaar (26b) | 5 |
| ddw-wand | `modulair-wand-012@standaard` | losse wand: geleiders (6b), lusje (8a, 8b), omdraaien (9c), inzetten (10a, 10b), klaar open (11b) | 7 |

Beelden maken:

```
MAP=docs/0.9.3 EXPORT085=1 ZWAAR=1 KAART=dekDeurWand,ddw-schuif-onder,ddw-boven,ddw-schot,ddw-schot-knop,ddw-wand npx vitest run tests/h27-export-085.zwaar.test.ts
BEELDEN="dekDeurWand:9a,9b,11a,12a,12b,13i,13j,17g,18b,20b,22b,23b,26a,26b,26c,27a,27b,28a,28b,29b;ddw-schuif-onder:6a,6b,21a,21b,21c,22a,22b,26b,27b;ddw-boven:8a,12a,17b,21b;ddw-schot:1b,9a,10a,14i,14j,17a,17b,18a;ddw-schot-knop:9a,15a,21a,21b,26b;ddw-wand:6b,8a,8b,9c,10a,10b,11b" NODIG="dekDeurWand:27,33;ddw-schuif-onder:33" ZAAD=93 node scripts/blind-090.cjs docs/0.9.3/svg docs/0.9.3/blind-g1 docs/0.9.3/blind-g1-steekproef.json
```

## Uitkomst

| | g1 |
| --- | --- |
| Beelden met een zin | 53 |
| Goed gelezen (handeling, deel en plaats gelijk) | 46 |
| Verschil in handeling, deel of plaats (MH13) | **7**: 2 in een beeld van deze ronde (005, 031), 5 in een recept van vóór deze ronde (020, 008, 009, 033, 051) |
| Verschil in een beeld van een nieuwe functie, na herstel | **0** (V352, V354) |
| NODIG (3) | alle drie te vaag; hersteld (V353) |
| Bevindingen over de nieuwe functies | G-1 … G-8: 4 hersteld of open met een voorstel, 4 gesloten met een reden |

De nieuwe beelden leest hij goed. Voorbeelden: de valse bodem op de steunen leggen, het lusje naar voren (28a, 21a); het schuifdeksel tussen de geleiders schuiven (22a, 22b); de geleiders plaatsen en 2,4 mm onder de bovenkant aandrukken (21b, 21c); het gat in het schot snijden en het papier in de opening inslaan (1b, 14i, 14j); de scharnierstrook van het deurtje met zijn maten (12a, 10a); de losse wand in de gleuven laten zakken en aan het lipje omlaag duwen (10a, 10b); de klep met de klepstop in het vak zetten en aandrukken (26b, 26c).

## Verschillen (MH13)

| Nr. | Beeld | Zin | De lezer | Oordeel |
| --- | --- | --- | --- | --- |
| 005 | ddw-schot-knop 15a | "Prik een gat op 15 en 29,8 mm van de randen. Zet de knop vast." | "Lijm de knop op SL, 15 mm van de rand …" | **Verschil in deel.** Het deurtje DE1 staat 90° open, evenwijdig vlak achter het schot SL, dat het verbergt. **Hersteld (V352):** het vlak onder de knop is het doel; SL wordt laag afgesneden, DE1 is helemaal te zien. |
| 031 | ddw-schuif-onder 21a | "Smeer lijm op de bak, op de plaats van de geleiders." | "Smeer lijm op de buitenkant van de wand B." | **Verschil in plaats.** De lijm ligt binnen op B, maar de camera keek van achteren. **Hersteld (V354):** de camera kijkt tegen de lijmkant aan, binnen in de bak. |
| 020 | dekDeurWand 27b | "Leg vel P14 op KL1, op de merktekens, en wrijf het glad." | "Klap de klep KL1 met P14 neer." | **Verschil in deel** (welk deel beweegt). Recept "plaat bekleden" (BK3), zoals 12b in 0.9.2. Open: O-092-8. |
| 008, 009, 033, 051 | ddw-schot-knop 9a, ddw-schot 9a, dekDeurWand 11a, ddw-boven 8a | "Leg DE1a plat op de tafel." / "Zet DE1a rechtop op de tafel." | "… en druk hem aan." | **Verschil in handeling** (een handeling te veel). De korte pijl omlaag leest als aandrukken. Recept "deurtje" (0.8.6), zo op elke kaart met een deurtje. Open: **O-093-14**. |

Een herstel van 020 en 008/009/033/051 verandert de beelden van bestaande kaarten (G22, W7). Ik herstel ze niet in deze ronde.

## Bevindingen

### G-1: NODIG van de klepstop is te vaag (hersteld, V353)

De lezer: "De code ST1a komt in de beelden niet voor." En: "'De as', 'deze kant', 'klep' en 'deksel' worden door elkaar gebruikt." Bij nodig-3 lijmt hij het eind op het deksel terwijl het onder gewicht droogt.

Herstel (voorlopig, **V353**): de notitie noemt het deel zoals het op de tekening staat (ST1, niet ST1a). "Deze kant" wordt "de klep", "de as" wordt "het scharnier". Het losse eind op het deksel gaat vast ná het drogen, met het deksel recht open. Teksten `klepstop.lintKlep`, `klepstop.lintKlepLos` en `klepstop.lintDeksel` (nl en en). Test: `tests/h27-093-handleiding.test.ts`.

### G-2: de knop op het open deurtje (hersteld, V352)

Zie 005. Alleen een gedraaide knop (V346) verandert; een knop op een schuin open deurtje (110°) blijft gelijk (G22). Test: `tests/h27-093-handleiding.test.ts` (doel en `inBak`).

### G-3: de lijm voor de geleiders (hersteld, V354)

Zie 031. De lezer zag ook dat 21a iets anders lijkt te zeggen dan 21b. Na V354 tonen beide de binnenkant van B. Test: `tests/h27-093-handleiding.test.ts` (`kijkOp`).

### G-4: het lint staat in geen enkel beeld (open, O-093-15)

De lezer: "Het lint staat alleen in de NODIG-teksten … maar is in geen enkel beeld getekend." Dat klopt: de beelden van de klepstop tonen de klep, niet het lint. Het lint tekenen is een nieuwe vorm in de handleiding (een dunne strook tussen twee punten, KT1). Dat past niet in G. Voorstel: in de stappen met een klepstop het lint tekenen als een dunne strook, met de maten l en a.

### G-5: "Losse wand, klaar open" (gesloten)

Beeld 022 (ddw-wand 11b): TW1 hangt half uit de gleuven. Een klaar-beeld heeft geen handeling. De open stand laat zien dat de wand eruit kan (MT54).

### G-6: de aanslag (gesloten)

Bij 001 en 035 noemt de lezer de achterwand in plaats van de voorwand. De plaats ten opzichte van DE1 en de maat 2,4 kloppen. De kubus zegt welke kant je ziet (legenda).

### G-7: lusje en lipje (gesloten)

De lezer kent het verschil niet. De zin zegt "Vouw het lint dubbel" (lusje) of "Vouw het lipje dubbel"; NODIG noemt het materiaal en de maat. De legenda toont tekens, geen delen.

### G-8: kubus, pijlnummers en het proefsymbool (gesloten)

De kubus met V rechts of alleen B: zo gekozen (V274, V312, V354). Pijl 1 zonder pijl 2 in één beeld: de nummers lopen per stap over de beelden (0.8.8). Het proefsymbool ontbreekt: geen stap van deze ronde is een proef. Bestaand, zoals G-6 en G-9 in 0.9.2.

## Bevindingen over bestaande recepten (niet hersteld)

| Nr. | Beeld | Bevinding | Recept |
| --- | --- | --- | --- |
| 1 | 008, 009, 033, 051 | De korte pijl omlaag bij "op de tafel" leest als aandrukken. Voorstel: geen pijl, of een eigen teken "neerzetten". | deurtje (0.8.6); O-093-14 |
| 2 | 020 | Rechte pijl bij "vel op de klep": welk deel beweegt? | BK3 (0.8.x); O-092-8 |
| 3 | 002, 034 | Oranje streepjes zijn soms snijlijn, soms plaatslijn. | 0.8.x |
| 4 | 024, 027 | Een dunne doorgetrokken oranje lijn staat niet in de legenda. | 0.8.x |
| 5 | 018, 023, 046 | Een klaar-beeld zegt niet wat je moet doen. | MT54 (0.9.0) |
