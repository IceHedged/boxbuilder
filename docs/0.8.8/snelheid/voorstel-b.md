# Snelheid: de tien zwaarste plaatsen en de verwachte winst (stap B, STOP 1)

Bron: `docs/0.8.8/snelheid/profiel-nul.md` (het profiel van de Sieradendoos en de Doos met venster, 24,5 s, de proef van de worker) en `cloud-nul.json`. De percentages zijn van de hele rekentijd van de proef. De winst is een schatting vóór het bouwen; stap C meet elke kandidaat apart naast `cloud-nul` (SD4) en vergelijkt de matrixhash (SD22).

## De tien zwaarste plaatsen

| # | Plaats | Eigen tijd | Met aanroepen | Wat er gebeurt |
|---|---|---|---|---|
| 1 | De binnenlus van `maakRaster` (`raster.ts`, regel 286) | 32,1 % | 35,5 % (`maakRaster`) | Voor elke veelhoek loopt de lus over elk vakje van de omhullende rechthoek en vraagt per vakje "ligt het punt in de veelhoek" (`binnen`). Bijna alles komt van `zichtDeel` (31,0 %) in `pasCameraToe` (30,9 %): de camera kiezen. |
| 2 | `orakelStukken` (`raster.ts`) | 13,8 % | 15,5 % | Het orakel van BC8 (17,8 %): per stuk van het beeld alle veelhoeken ervoor zoeken. |
| 3 | `matPunt`, `transformeer`, `hoekenEigen` (`ruimte.ts`) | 9,8 % | 12,7 % (het bestand) | Dezelfde punten van dezelfde blokken steeds opnieuw omrekenen. |
| 4 | `overlapVolume` en `doos` (`geometrie.ts`) | 7,7 % | 11,3 % en 8,0 % | De botsingen van BC2, BC2b en BC4 (`botsingInBaan` 8,5 %): elk paar blokken, zonder eerst de omhullingen te vergelijken. |
| 5 | `veelhoekenVan`, `vlakkenVan` (`raster.ts`, `zicht.ts`) | 2,2 % | 10,1 % en 7,2 % | De veelhoeken van één beeld worden meer keren gemaakt: voor de camera, voor de controle en voor BC8. |
| 6 | `kiesCamera` (`camera.ts`) | 0,1 % | 10,4 % | Per beeld meer camera's proberen; elke poging maakt een raster (plaats 1). |
| 7 | `maakGeesten` (`camera.ts`) | 0,4 % | 8,5 % | Per beeld bepalen welke delen een geest worden; ook hier een raster per poging. |
| 8 | `samenvoegen` (`samenvoegen.ts`) | – | 8,0 % | De beelden van het samenvoegen bouwen (de staat van het werk per beeld). |
| 9 | De garbage collector | 3,8 % | 3,8 % | Veel korte lijsten en punten (plaats 1, 3 en 5). |
| 10 | `stukNaden` (`stuk.ts`) en `inVeelhoek` (`controle.ts`) | 3,9 % | 5,4 % | De naden van de stukken; punt in veelhoek in de controles. |

Niet zwaar: `berekenTemplate` (0 tot 2 ms per ontwerp) en de tweede `handleidingStappen` in `oordeel` (0 tot 3 ms).

## Verwachte winst per kandidaat

| Kandidaat | Wat | Raakt plaats | Verwachte winst (rekentijd van de proef) | Risico voor de uitvoer |
|---|---|---|---|---|
| SD13 | De veelhoeken en de dozen van een beeld één keer per run maken en doorgeven; `handleidingStappen` en `handleidingVlakken` één keer | 3, 5, 9 | 4 tot 6 %. De tweede `handleidingStappen` zelf geeft geen meetbare winst (0 tot 3 ms) | geen: dezelfde waarden, één keer berekend |
| SD14 a | Het raster per rij vullen: per rij de snijpunten met de randen van de veelhoek, in plaats van per vakje `binnen` | 1, 6, 7 | 20 tot 24 % | klein: een vakje op een rand moet dezelfde uitkomst geven; de matrixhash bewaakt het |
| SD14 b | `orakelStukken`: eerst de omhulling op papier vergelijken, dan pas de veelhoek | 2 | 8 tot 10 % | geen: alleen paren die elkaar niet kunnen raken vallen af |
| SD14 c | `overlapVolume`: eerst de omhullende dozen vergelijken; de omgerekende hoeken van een blok bewaren | 3, 4 | 5 tot 8 % | geen: dezelfde som, minder paren |
| SD15 | Gelijke beelden één keer controleren (gelijke onderdelen, × n) | 2, 4 | 0 tot 10 %; eerst tellen hoeveel beelden gelijk zijn | middel: de sleutel moet alles bevatten wat het oordeel bepaalt; alleen bouwen als de telling het waard is (W14) |
| Samen, C | SD13 + SD14 (+ SD15) | | van 100 % naar 50 tot 60 % van de nulmeting (doel SD7: ≤ 70 %, streven 50 %) | |
| SD16 | Tests: één helper die de uitkomst van een template deelt binnen een bestand | – | `npm test`: de winst van C werkt direct door (de twintig traagste bestanden zijn 75 % van de tijd en rekenen bijna allemaal beeldmodellen); samen naar ≤ 70 % (SD9) | geen test verdwijnt (K4) |
| SD17 | De matrix in delen naast elkaar, met één opdracht | – | 4 kernen: van 25,8 min naar 8 tot 10 min, plus de winst van C (doel SD10: ≤ 60 %). De matrix is één testbestand; `vitest --shard` deelt per bestand. De opdracht deelt daarom de lijst van 1150 ontwerpen zelf in delen (een omgevingsvariabele per deel) en start per deel één proces | dezelfde 1150 ontwerpen; de matrixhash telt ze |
| SD18 | CI: `concurrency` met afbreken per branch; `paths-ignore` voor `docs/**` en `*.md` bij een pull request | – | een push met alleen het statusbestand start geen run (nu 18 tot 23 min per push) | een push naar `main` en een tag draaien altijd |
| SD19 | Een verouderde vraag afbreken (SD8) | – | van twee rekentijden naar één na de laatste wijziging | eerst meten; de eenvoudigste weg |
| SD20 | Onthouden tussen twee wijzigingen | – | alleen volgens K3 | het grootste risico; niet in het voorstel |

## Volgorde in stap C

1. SD14 a (het raster), 2. SD14 b (het orakel), 3. SD14 c (de botsingen), 4. SD13 (één keer per run), 5. SD15 (eerst tellen). Na elke kandidaat: de matrixhash gelijk (SD22), `MEET_NAAST=cloud-nul npm run meet`, en een regel in het changelog. Een kandidaat onder 3 % die de code moeilijker maakt, gaat terug (W14).
