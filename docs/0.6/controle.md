# Controlelijst per PDF (plan 0.6, hoofdstuk 12, Z10)

PDF's in [pdf/](pdf/), elke pagina als PNG in [pdf/png/](pdf/png/). Maken: `EXPORT=1 npx vitest run tests/h20-export.test.ts`, daarna `EXPORT=1 npx playwright test pdf-paginas`.

**Hoe gecontroleerd.** De punten 1–10 en 12 worden voor élke template (en elke preset) door een test bewaakt; daarnaast is een steekproef van de pagina's bekeken (zie "Bekende punten").

| # | Punt | Test |
| --- | --- | --- |
| 1 | Voorblad open = 3D open (deuren, kleppen, lades uit) | `h20-stand-os1` (OS1, alle templates, stand 1 en 0,5) |
| 2 | Elk onderdeel eigen pagina's, los getekend | `h20-onderdelen` (OD1, OD2), `h20-handleiding` (BV1, 6.2, 6.5) |
| 3 | Elke bekleedstap ≥ 3 inzetten uit de echte uitslag | `h23-vouwreeks` (VR2, VR6) |
| 4 | Binnen bekleden toont de binnenkant; deksel binnen omgedraaid | `h20-handleiding` (AZ1 ≥ 40 %, AZ3) |
| 5 | Codes op de vlakken leesbaar | AZ6 in `tafereel.ts`; `h20-templates-06` (6.3) en de tekstkadertest `h9-handleiding-template` |
| 6 | Scharnieren onder sierpapier vóór de buitenbekleding; binnenscharnieren tussen buiten en binnen | `h20-handleiding` (BV6), `h11-chitsu-sierpapier` |
| 7 | Lusje, lus en pen ná buiten, vóór binnen | `h20-handleiding` (BV6), `h11-lusje` (BV3) |
| 8 | Dunne platen zijn dun | `h20-stand-os1` (AZ7) |
| 9 | Geen dubbele koppen | `h20-handleiding` (AZ5) |
| 10 | Grijsbord: één pagina per vel, A5/A4 vermeld | `h24-grijsbord` (GB4) |
| 11 | Geen raster in Edge | n.v.t.: door de gebruiker zelf opgelost (H10, U6) |
| 12 | Naam van de template volgens 8.1 | `tests/ui/templatekeuze.spec.ts`, voorblad met `kaartNaam` |

| PDF | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kraagdoos | ✓ | ✓¹ | ✓ | ✓¹ | –¹ | – | – | ✓ | ✓¹ | –¹ | n.v.t. | ✓ |
| o1 | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| o1-pennenbak | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| o1-deksel | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| o2 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| o3a | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| o3 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| o4 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| o4-twee-sierpapieren | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| o5 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| chitsu-A | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| chitsu-A-sierpapier-buiten | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| chitsu-B | ✓ | ✓ | ✓² | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| chitsu-C | ✓ | ✓ | ✓² | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| bakkentoren | ✓ | ✓ | ✓³ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| bakkentoren-d5 | ✓ | ✓ | ✓³ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| d2 | ✓ | ✓ | ✓³ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| d3 | ✓ | ✓ | ✓³ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| d4 | ✓ | ✓ | ✓³ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| d6 | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| d7 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| veelhoek | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| veelhoek-opgezet | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |
| veelhoek-kraag | ✓ | ✓ | ✓ | ✓ | ✓ | – | – | ✓ | ✓ | ✓ | n.v.t. | ✓ |

– = niet van toepassing (geen scharnieren, lusjes of sluiting).

¹ Het doosje met kraag houdt zijn eigen 9 stappen (de norm, HL1); alleen stap 5 kreeg de vouwreeks (VR, 3.4). Het heeft geen grijsbordpagina's en geen codes op de vlakken (ongewijzigd ten opzichte van 0.5).

² Zie bekend punt 1. ³ Zie bekend punt 2.

## Bekende punten (steekproef van de PNG's)

1. **Chitsu B en C, "Kast buiten bekleden", inzet c en d:** het middendeel van het linnen (rond P2, de stroken van S1, S2 en E) wordt over P2 getekend in plaats van eronder. De vouwen zelf kloppen (a, b en de omslag aan de rand). Tekenvolgorde van grote papierdelen zonder één drager.
2. **Linnen strook van een samenvoeging** (bakkentoren, D2, D3, D4): in de inzetten b en c ligt de strook deels achter de platen; de hoofdtekening toont hem wel.
3. **Open tekeningen met veel schuine delen** (D7 open, D2 deuren open): op een enkele plek tekent een achterliggend vlak over een voorliggend (de tekenvolgorde rekent per blok).
4. De vouwreeks volgt de vouwhoek die het best op het skelet past; bij de 180°-omslag van een kast of bak ligt de omslag op de binnenkant van de plaat (de dikte t is meegenomen).

Elke afwijking uit de atelierproef (Z11) wordt een issue.
