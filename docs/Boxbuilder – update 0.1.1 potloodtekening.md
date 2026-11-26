# Boxbuilder – update 0.1.1: eenvoudige potloodtekening

26 nov 2026. Basis: export van versie 0.1.0 (vel 297 × 210, P1 en P2) en de twee originele potloodtekeningen van het doosje met kraag ("Potloodlijnen voor kruis P1" en "Potloodlijnen deksel"). Verwijzingen: H = hoofdstuk van het regeldocument. Alle maten in mm.

**Doel:** de potloodtekening heeft zo weinig mogelijk lijnen en maten. De originele tekeningen zijn de norm: daarmee is het doosje echt gebouwd.

## 1. Waarom de app nu zo tekent

De app volgt de regels van H6 letterlijk. H6 zegt **wat** op de tekening mag staan, maar niet dat de tekening **minimaal** moet zijn. De tests leggen het huidige gedrag vast. Daarom bleef het zo.

| # | Wat je ziet in de export | Oorzaak | Plaats in de code |
| --- | --- | --- | --- |
| 1 | Te veel maten op de linialen (22 waarden boven, 20 links) | Elk hoekpunt van elke snijlijn en elk eindpunt van elke vouwlijn wordt een liniaalwaarde. H6: "alleen de coördinaten die getekend moeten worden" is uitgelegd als "alle". | `src/kern/aftekenen.ts`, `maakAftekening` (xLiniaal, yLiniaal) |
| 2 | Twee vouwlijnen bij elke omslag (bijv. y 15 en 17, y 39 en 41) | Elke arm krijgt de bovenrib én een binnenvouw t verder. Dezelfde dubbele vouw staat bij de binnenbodem en het kraagpapier. | `src/kern/uitslag.ts`, `armVouwen`; binnenbodem `rand(m)` + `rand(onder)`; kraag |
| 3 | Losse korte vouwlijnen langs elke zijflap | De flapvouw is een eigen lijn. Hij ligt in het verlengde van de bodemrib, maar de app voegt die lijnen niet samen. | `src/kern/uitslag.ts`, `armVouwen` |
| 4 | Een maat bij elk stukje snijlijn (9, 12, 22, 15, 12 × 12 …) | H6: "lengte van elk snijsegment vet bij het segment". | `src/teken/aftekentekening.ts`, segmentlabels |
| 5 | 16 genummerde rondjes op het vel | Elke hoek is een eigen detail. De inzet toont elk type één keer, maar elk exemplaar krijgt een nummer op de tekening. | `src/kern/aftekenen.ts`, `zoekDetails`; tekening: verwijzingen |
| 6 | P1 en P2 liggen 2 mm uit elkaar; elk deel heeft een eigen snijlijn | H5 staat een gedeelde snee toe, maar de code daarvoor bestaat niet. De indeling houdt altijd 2 mm tussenruimte. Het verschuiven naar hele mm eist ook 1 mm afstand. | `src/kern/indeling.ts` (`TUSSENRUIMTE`); `src/kern/aftekenen.ts`, `verschuiving` |
| 7 | Rasterlijnen en een rood afvalvlak over het hele vel | Elke liniaalwaarde krijgt een rasterlijn over het hele vel. Het hele vel is "afval", de delen liggen erop. | `src/teken/aftekentekening.ts` |

**De originele tekening werkt anders:**

- Een **raster** met weinig lijnen per deel: de buitenranden van de armen, de ribben van de bodem en de eerste omslagvouw. Bij kruis P1 zijn dat 6 waarden per as (x 0, 12, 80, 196, 264, 276; y 4, 16, 84, 160, 228, 240).
- **Kleine vormen** (flap, V-inkeping, schuine hoek) staan in een vergrote inzet. De inzet meet vanaf één rasterpunt ("x 80, y 16"). Elk type staat er één keer, met "gespiegeld" voor de andere hoeken.
- **Maten** alleen bij de lange snijlijnen (112, 55, 68, 72).
- **Gedeelde snee:** band, S1 en S2 liggen tegen elkaar; "x 79,5 is één snee over de hele lengte".

## 2. Nieuwe regels (vervangen "Per uitslag (aftekentekening)" in H6)

| # | Regel |
| --- | --- |
| R1 | **Raster.** Per deel alleen lijnen die over het hele deel lopen: buitenranden van de armen (snijlijn), ribben van bodem of bovenkant (vouwlijn), eerste omslagvouw. De liniaal toont alleen deze waarden. |
| R2 | **Omslag: alleen de eerste vouwlijn.** De vouw t verder (binnenkant van de bovenrand) teken je niet. Het papier vouwt zelf om de rand van het karton. Dit geldt ook voor binnenbodem en kraagpapier. De maat van de omslag blijft volgens H2 (Ho + t + o). |
| R3 | **Samenvoegen.** Lijnen in elkaars verlengde zijn één lijn: vouw met vouw, snee met snee, ook over twee delen. Bijvoorbeeld: bodemrib en flapvouw zijn samen één vouwlijn van omslag tot omslag. |
| R4 | **Maten op de hoofdtekening:** alleen de lengte van lange snijlijnen (20 mm of langer). Korte stukken krijgen hun maat in een inzet. |
| R5 | **Inzetten.** Elke vorm die niet op het raster ligt, staat in een inzet, 7–8× vergroot. De inzet begint op een rasterpunt en noemt dat punt ("x 80, y 16"). Elk type één keer, met één regel: "andere hoeken: gespiegeld" of "4×". Geen nummers of rondjes op de hoofdtekening. |
| R6 | **Gedeelde snee.** Twee delen met een rechte buitenrand komen tegen elkaar, zonder tussenruimte. De gedeelde rand is één snijlijn met één liniaalwaarde. Het controleblok noemt hem: "x 154 is één snee". Bij randen die niet recht zijn, blijft de tussenruimte 2 (krap 1). |
| R7 | **Geen opvulling over het vel.** Geen afvalvlak en geen rasterlijnen over het hele vel. Wel: velrand dik, delen in een lichte kleur, vouwlijnen gestippeld, snijlijnen dik. |
| R8 | **Controleblok** blijft: totaalmaten en plaats per deel, plus de gedeelde sneden. |

De uitslagweergave in de app (scherm "Uitslagen") mag alle lijnen blijven tonen. R1–R8 gelden voor de potloodtekening in de PDF.

## 3. Werkplan

Elke stap heeft een testbaar resultaat. Doe de stappen in deze volgorde.

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| U0 | Regeldocument: H6 "Per uitslag" vervangen door R1–R8; H5 "gedeelde snee" verwijzen naar R6; H10 aanvullen. | Regels staan in `docs/`. |
| U1 | **Referentietest eerst** (rood). Bouw kruis P1 van het origineel na: Lo 116, Wo 76, Ho 68, t 2, o 10, f 12, op het vel op x 0, y 4. | Test verwacht: liniaal x = 0, 12, 80, 196, 264, 276; y = 4, 16, 84, 160, 228, 240. Precies 8 vouwlijnen. 2 typen inzet. Maten op de hoofdtekening alleen 112, 55, 68, 72. De test faalt nu en slaagt na U4. |
| U2 | **Vouwlijnen** (R2, R3): tweede omslagvouw weg; lijnen in elkaars verlengde samenvoegen. In `uitslag.ts`. | Geen twee evenwijdige vouwlijnen op t afstand. Kruis heeft 8 vouwlijnen. Bestaande maattests (H2, H3) blijven groen. |
| U3 | **Raster en inzetten** (R1, R5): liniaal alleen uit het raster; kleine vormen als inzet vanaf een rasterpunt; elk type één keer; geen nummers. In `aftekenen.ts`. | Referentietest: liniaal klopt. Per kruis hoogstens 6 waarden per as. Aantal inzetten = aantal typen. |
| U4 | **Maten** (R4): alleen snijlijnen van 20 mm of langer op de hoofdtekening. In `aftekentekening.ts`. | Referentietest groen. Leesbaarheidstest aangepast: geen overlap, en geen maat korter dan 20 op de hoofdtekening. |
| U5 | **Gedeelde snee** (R6): in `indeling.ts` delen met rechte buitenranden tegen elkaar plaatsen; in `aftekenen.ts` verschuiven zonder de gedeelde rand te breken. | Test 1: twee kruisen op A4 delen één x-snee (export van 0.1.0 nagebouwd). Test 2: band + S1 + S2 van het deksel delen "x 79,5" zoals in het origineel. Controleblok noemt de gedeelde snee. |
| U6 | **Opschonen** (R7, R8): afvalvlak en volle rasterlijnen weg. Snapshots vernieuwen. | Nieuwe snapshots met het oog vergeleken met de twee originele tekeningen. PDF van het voorbeeld exporteren en naast de originelen leggen. |
| U7 | **Atelierproef.** Eén vel aftekenen en snijden met alleen de nieuwe tekening. | Controleblok klopt binnen 0,5. Elke afwijking als issue. Release v0.1.1. |

**Risico's:**

- **Gedeelde snee en precisie:** een snee die twee delen scheidt, moet precies zijn. Daarom alleen bij rechte randen, en alleen waar beide delen de rand op dezelfde x of y hebben.
- **Inzetten vanaf een rasterpunt:** de maten in een inzet zijn relatief. Elke inzet noemt daarom altijd het rasterpunt in absolute maten (vanaf de velranden, H5).

## 4. Opdracht voor Claude Code

```
Lees docs/Boxbuilder – update 0.1.1 potloodtekening.md helemaal.
Voer U0 t/m U6 uit, in die volgorde. Begin met U1: schrijf de referentietest
eerst en laat zien dat hij faalt. Pas daarna de code aan.
Markeer de referentietest tot en met U3 als "verwacht falend" (test.fails),
zodat de tests groen blijven. Haal die markering weg in U4.
Regels: minimaal aantal lijnen gaat vóór volledigheid. De uitslagweergave in de
app blijft volledig; alleen de potloodtekening in de PDF wordt minimaal.
Commit na elke stap waarin de tests groen zijn. Push pas na de laatste stap.
Exporteer na U6 de PDF van het voorbeeld 112 × 72 × 66 en
zet de pagina's met potloodtekeningen als PNG in docs/0.1.1/ zodat ik ze kan
vergelijken met de originelen.
```
