# 0.9.4, O5-1: de telling van BC2c ("BC2b per beeld")

Ronde 0.9.3 (versie 0.9.4), stap C, deel C7 (V376, V390). BC2c is de strengere regel van O5-1: een beeld dat BC2 of BC2b niet haalt, telt alleen als zijn **eigen** beeld van achter 60 % haalt (het volgende beeld van de stap, `vanAchter`, met dezelfde soort en groep). BC2c meldt alleen wat BC2 en BC2b nu goedkeuren omdat een **ander** beeld van achter in de stap 60 % haalt; wat BC2 of BC2b al meldt, meldt BC2c niet nog eens.

Geteld op de beeldmodellen van 0.9.3: de 1476 ontwerpen van de matrix (`npm run test:matrix`, met `BC2C_TELLING=<pad>`) en de 57 ontwerpen van de oude kaarten (19 kaarten × 3 maten, `tests/composities.zwaar.test.ts`). De beelden zijn niet veranderd: de matrixhash van elk ontwerp is gelijk aan `tests/referenties/matrix-088.json` (G22). De lijst staat als `BEKEND_094` in `tests/fixtures/0.9.4/bekend-094.json`; de bevindingen tellen apart als bekend en mogen alleen dalen. De nullijnen en de matrixhashes zijn niet herschreven (BC2c staat buiten `CONTROLES`).

**Totaal: BC2c: 38 bevindingen in 14 ontwerpen** (36 in 13 ontwerpen van de matrix, 2 in 1 ontwerp van de oude kaarten).

Alle bevindingen liggen in een bekleedstap (soort `bekleed`: "bak buiten bekleden" of de helft van de bakkentoren) en op de meting van BC2b (de geest dekt af). Geen enkele bevinding op de meting van BC2 en geen enkele buiten een bekleedstap.

| Ontwerp | Stap | Onderdeel | Beeld | Zichtbaar | Meting |
| --- | --- | --- | --- | --- | --- |
| bakkentoren@standaard | 6 (bekleed) | helftB | 6d | 25 % | BC2b |
| bakkentoren@standaard | 6 (bekleed) | helftB | 6i | 1 % | BC2b |
| modulair-ddw-022@groot | 8 (bekleed) | bak | 8g | 2 % | BC2b |
| modulair-ddw-022@groot | 8 (bekleed) | bak | 8h | 18 % | BC2b |
| modulair-ddw-038@groot | 9 (bekleed) | bak | 9g | 2 % | BC2b |
| modulair-ddw-038@groot | 9 (bekleed) | bak | 9h | 18 % | BC2b |
| modulair-mat-003@groot | 3 (bekleed) | bak | 3g | 15 % | BC2b |
| modulair-mat-003@groot | 3 (bekleed) | bak | 3h | 18 % | BC2b |
| modulair-mat-009@groot | 13 (bekleed) | bak | 13g | 15 % | BC2b |
| modulair-mat-009@groot | 13 (bekleed) | bak | 13h | 18 % | BC2b |
| modulair-mat-035@groot | 14 (bekleed) | bak | 14g | 2 % | BC2b |
| modulair-mat-035@groot | 14 (bekleed) | bak | 14h | 23 % | BC2b |
| modulair-mat-063@groot | 4 (bekleed) | bak | 4g | 25 % | BC2b |
| modulair-mat-063@groot | 4 (bekleed) | bak | 4h | 18 % | BC2b |
| modulair-mat-073@groot | 3 (bekleed) | bak | 3g | 2 % | BC2b |
| modulair-mat-073@groot | 3 (bekleed) | bak | 3h | 18 % | BC2b |
| modulair-mat-091@groot | 4 (bekleed) | bak | 4g | 15 % | BC2b |
| modulair-mat-091@groot | 4 (bekleed) | bak | 4h | 18 % | BC2b |
| modulair-mat-093@groot | 12 (bekleed) | bak | 12g | 2 % | BC2b |
| modulair-mat-093@groot | 12 (bekleed) | bak | 12h | 23 % | BC2b |
| modulair-reeks086-022@klein | 3 (bekleed) | bak | 3c | 1 % | BC2b |
| modulair-reeks086-022@klein | 3 (bekleed) | bak | 3d | 8 % | BC2b |
| modulair-reeks086-022@klein | 3 (bekleed) | bak | 3e | 38 % | BC2b |
| modulair-reeks086-022@klein | 3 (bekleed) | bak | 3i | 54 % | BC2b |
| modulair-reeks086-022@klein | 3 (bekleed) | bak | 3m | 0 % | BC2b |
| modulair-reeks086-040@klein | 14 (bekleed) | bak | 14c | 44 % | BC2b |
| modulair-reeks086-040@klein | 14 (bekleed) | bak | 14d | 56 % | BC2b |
| modulair-reeks086-040@klein | 14 (bekleed) | bak | 14g | 0 % | BC2b |
| modulair-reeks086-140@klein | 10 (bekleed) | bak | 10c | 39 % | BC2b |
| modulair-reeks086-140@klein | 10 (bekleed) | bak | 10d | 0 % | BC2b |
| modulair-reeks086-140@klein | 10 (bekleed) | bak | 10h | 1 % | BC2b |
| modulair-reeks086-140@klein | 10 (bekleed) | bak | 10m | 45 % | BC2b |
| modulair-reeks086-140@klein | 10 (bekleed) | bak | 10o | 45 % | BC2b |
| modulair-reeks086-184@klein | 12 (bekleed) | bak | 12c | 38 % | BC2b |
| modulair-reeks086-184@klein | 12 (bekleed) | bak | 12d | 0 % | BC2b |
| modulair-reeks086-184@klein | 12 (bekleed) | bak | 12e | 0 % | BC2b |
| modulair-reeks086-184@klein | 12 (bekleed) | bak | 12h | 1 % | BC2b |
| modulair-reeks086-184@klein | 12 (bekleed) | bak | 12m | 44 % | BC2b |

Per ontwerp:

| Ontwerp | Aantal | Beelden |
| --- | --- | --- |
| bakkentoren@standaard | 2 | 6d, 6i |
| modulair-ddw-022@groot | 2 | 8g, 8h |
| modulair-ddw-038@groot | 2 | 9g, 9h |
| modulair-mat-003@groot | 2 | 3g, 3h |
| modulair-mat-009@groot | 2 | 13g, 13h |
| modulair-mat-035@groot | 2 | 14g, 14h |
| modulair-mat-063@groot | 2 | 4g, 4h |
| modulair-mat-073@groot | 2 | 3g, 3h |
| modulair-mat-091@groot | 2 | 4g, 4h |
| modulair-mat-093@groot | 2 | 12g, 12h |
| modulair-reeks086-022@klein | 5 | 3c, 3d, 3e, 3i, 3m |
| modulair-reeks086-040@klein | 3 | 14c, 14d, 14g |
| modulair-reeks086-140@klein | 5 | 10c, 10d, 10h, 10m, 10o |
| modulair-reeks086-184@klein | 5 | 12c, 12d, 12e, 12h, 12m |

De camera van O5-1 ("Steunen plaatsen" kiest op de meting van BC2b, alleen `herzien`) verandert geen enkel ontwerp van de matrix: alle 1476 matrixhashes gelijk. O-093-12 (de kaart Doos met luikjes met hoogte 70, maat groot) is een unittest in `tests/h27-094-o51.test.ts`.
