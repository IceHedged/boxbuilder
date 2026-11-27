# Controlelijst per PDF (plan 0.6.1, hoofdstuk 11, W9)

PDF's in [pdf/](pdf/), de pagina's tot de eerste aftekentekening (voorblad, snijoverzicht, stappen) als PNG in [pdf/png/](pdf/png/). Maken: `EXPORT=1 npx vitest run tests/h20-export.test.ts`, daarna `EXPORT=1 npx playwright test pdf-paginas`. De lijst van ontwerpen staat in `tests/exports-061.ts`: elke kaart, de extra gevallen van 0.6 en de 10 exports van 27 nov (`export-…`, met dezelfde instellingen, afgeleid uit de PDF's in `exports_0.6`; het vrij-bestand geëxporteerd met "Doorvoeren").

**Hoe gecontroleerd.** Plan 0.6, hoofdstuk 12 blijft gelden ([docs/0.6/controle.md](../0.6/controle.md)); de tests daarvan zijn groen. De 11 punten hieronder rekent `tests/h20-controle-061.test.ts` voor élke PDF na (met `CONTROLE=1` schrijft hij de tabel); daarnaast is een steekproef van de pagina's bekeken.

| # | Punt | Hoe |
| --- | --- | --- |
| 1 | Elk deel uit de stuklijst op een vel grijsbord; geen "–" in de kolom Vel | aantal delen op de vellen = stuklijst (GB6, `h24-grijsbord`) |
| 2 | A5 standaard; A4 alleen voor delen die niet op A5 passen (of A4 gekozen) | elk A4-vel heeft een deel dat niet op A5 past (GB10) |
| 3 | Geen ruimte tussen twee rechthoekige delen die één snee kunnen delen | geen spleet 0 < x < 2 tussen buren die een van beide zou kunnen sluiten (GB7) |
| 4 | Schotten: eigen stap per gastheer, vóór het samenvoegen; tekening van de gastheer; eigen vakdiagram | stap `schottenPlaatsen.<segment>` met segment, GV4 (`h12-schotten-segment`) |
| 5 | Inzetten los bekleed, daarna geplaatst; geen binnenbekleding na een inzet | `gvFouten` GV1, GV2 (`h20-bouwvolgorde-gv`) |
| 6 | Geen zin over schotten, lusjes of scharnieren zonder die delen | TX4 |
| 7 | Linnen stroken op de pagina "Linnen" | geen scharnierstrook bij een papier dat geen linnen is (N34) |
| 8 | Kast plat: alle platen in één rij, K4 achter K3 (kabinet) | alle platen van de kast in één vlak (F9, `h18-templates-061` 6.3) |
| 9 | Bakkentoren: helft binnen vóór bakken; bodem van elke bak binnen in binnenpapier | volgorde en zijvlak boven van elke bodem in een binnenvlak (N28, BZ-a) |
| 10 | Veelhoekbak: kraagpapier in één stuk met vouwlijnen en insnijdingen | één deel, vouwlijnen, inkepingen (VK1–VK3) |
| 11 | Vrij boetseren: maten in stuklijst en tekeningen = maten in 3D | RA 69 × 35 na Doorvoeren (VB6, `h8-vrij-handleiding`) |

| PDF | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| kraagdoos | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| o1 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| o1-pennenbak | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| o2 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| o3a | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| o3 | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| o4 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| o5 | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| chitsu-A | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| chitsu-B | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| chitsu-C | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| bakkentoren | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | ✓ | n.v.t. | n.v.t. |
| bakkentoren-d5 | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | ✓ | n.v.t. | n.v.t. |
| d2 | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| d3 | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| d4 | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| d6 | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| d7 | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| veelhoek | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| o4-twee-sierpapieren | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| chitsu-A-sierpapier-buiten | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| o1-deksel | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| veelhoek-opgezet | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| veelhoek-kraag | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | ✓ | n.v.t. |
| export-Bakkentoren – diagonaal open N | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | ✓ | n.v.t. | n.v.t. |
| export-Bakkentoren – vierkant open N | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | ✓ | n.v.t. | n.v.t. |
| export-Clamshell met lade N | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| export-Clamshell met lade_vrij | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | ✓ |
| export-KabinetN | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. |
| export-Kubus – diagonale klep N | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| export-Ladekast N | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| export-Ladekast met diagonale deuren N | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| export-Middenklep met kopkappen N | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | n.v.t. |
| export-Veelhoekbak N | ✓ | ✓ | ✓ | n.v.t. | ✓ | ✓ | n.v.t. | n.v.t. | n.v.t. | ✓ | n.v.t. |

**Bekende punten (steekproef van de pagina's):**

- Grijsbord, punt 3: in het vrij-bestand ligt 0,5 mm tussen SK (31,5 breed, onder A van 32) en LB. SK deelt links een snee met H1 en LB rechts met LZ2; sluiten zou een andere gedeelde snee kosten. Geen fout.
- D6 (molenwiek): de bouwvolgorde van de koker is die van 0.6 (één skelet met het kruisschot); het plan stelde een andere volgorde voor (H10, AF6).
- Veelhoekbak: variant B van de kraag; de testwaarden van het plan (variant A) gelden niet (H10, AF7).
- Clamshell met lade: vakken in de dekselbak bestaan niet; de export had schotten in de romp en in de lade (H10, AF4).
- Kabinet, stap "Kast buiten bekleden": in de kleine inzetten van de vouwreeks is K0 aan de rand smal; de hoofdtekening toont K0–K4 in één rij.
- De PNG's tonen de pagina's tot de eerste aftekentekening, zoals in 0.6; de aftekentekeningen en de print 1:1 staan in de PDF's.
