# Blinde lezer 0.9.2 (MT57, MH13)

Stap G van ronde 0.9.1 "materiaal" (versie 0.9.2). De blinde lezer leest de nieuwe en de gewijzigde beelden van deze ronde. Hij is een aparte agent zonder context. Hij krijgt een map met beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, met de legenda's, de kolom NODIG en twee vellen grijsbord. Per beeld schrijft hij op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. Daarna beoordeel ik elke rij met de maat van MH13: **een verschil in handeling, deel of plaats is een fout.**

| Ronde | Map | Echte zinnen | Antwoord | Inhoud |
| --- | --- | --- | --- | --- |
| g1 | `docs/0.9.2/blind-g1/` | `blind-g1-steekproef.json` | `blind-g1-antwoord.json` | 34 beelden van vier ontwerpen, 2 vellen grijsbord (1,5 en 3 mm), 1 keer NODIG, 4 legenda's |

De vier ontwerpen:

| Naam | Ontwerp | Waarom | Beelden |
| --- | --- | --- | --- |
| materiaal | de kaart "Doos met eigen dikten" (MT55) | alle nieuwe stappen: karton snijden (1a, 1b), tegenkasjeren (11a–11d, TG2), tussenbodem van 3 mm (12a–13c), losse bak van 1,5 mm (14a–15f), bak passen met V312 (17a, 17b) | 25 |
| klep-dik | `modulair-mat-032@standaard` | een klep van 2,5 met V311 a (klep plaatsen; klaar, open op 97,5°) | 33a–33c, 35b |
| lade-dik | `modulair-mat-037@groot` | een lade van 4 met V311 b (het front tot 4) | 26a–26c |
| bak-camera | `modulair-mat-025@klein` | "bak passen" met de camera van V312 | 27a, 27b |

Beelden maken:

```
MAP=docs/0.9.2 EXPORT085=1 ZWAAR=1 KAART=materiaal,klep-dik,lade-dik,bak-camera npx vitest run tests/h27-export-085.zwaar.test.ts
BEELDEN="materiaal:1a,1b,11a,11b,11c,11d,12a,12b,12c,12d,13a,13b,13c,14a,14b,14c,14d,15a,15b,15c,15d,15e,15f,17a,17b;klep-dik:33a,33b,33c,35b;lade-dik:26a,26b,26c;bak-camera:27a,27b" BLADEN="materiaal:29,37" NODIG="materiaal:16" ZAAD=92 node scripts/blind-090.cjs docs/0.9.2/svg docs/0.9.2/blind-g1 docs/0.9.2/blind-g1-steekproef.json
```

## Uitkomst

| | g1 |
| --- | --- |
| Beelden met een zin | 34 |
| Goed gelezen (handeling, deel en plaats gelijk) | 31 |
| Verschil in handeling, deel of plaats (MH13) | **3 (1b, 12b, 15e)**, alle drie in een recept van vóór deze ronde |
| Verschil in een beeld van een nieuwe functie (DI, LP, TG; V311, V312) | **0** |
| Bevinding over de nieuwe functies | 2: G-1 hersteld (V314), G-2 gesloten met een reden |
| Bevindingen over bestaande recepten | open (O-092-8) |

De nieuwe beelden leest hij goed: de vier beelden van het tegenkasjeren (11a–11d: omdraaien, kraftpapier insmeren, op de kale kant leggen met 2 mm rand, terugdraaien), de klep van 2,5 (33a–33c: lijm op de buitenkant van KS1, in het vak, aandrukken en drogen), de lade van 4 (26a–26c: schuiven, helemaal in, heen en terug) en "bak passen" met de camera van V312 (17a, 17b, 27a, 27b: recht laten zakken, 1,1 mm speling).

## Verschillen (MH13)

| Beeld | Zin | De lezer | Oordeel |
| --- | --- | --- | --- |
| materiaal 1b | "Snijd onderaan uit WU1 een uitsparing van 110,5 × 46,5 mm, 125,5 mm van links." | "De strook WU1 (110,5 × 46,5) uit het vel snijden en wegnemen." | **Verschil in deel.** De code WU1 staat bij de omtrek van de uitsparing, niet op de wand; het stuk dat eruit gaat, lijkt WU1. Recept "uitsparing snijden" (H30, OP5, 0.8.6), zo op elke kaart met een uitsparing. Niet in deze ronde (G22): O-092-8. |
| materiaal 12b | "Leg vel P12 op TB1, op de merktekens, en wrijf het glad." | "TB1 op het ingelijmde papier P12 leggen … (of P12 op TB1)." | **Verschil in deel** (welk deel beweegt). Het beeld heeft geen dikke contour (bewegend deel); de pijl wijst omlaag op beide codes. Recept "plaat bekleden" (BK3), zo voor elke tussenbodem en elk dek. O-092-8. |
| materiaal 15e | "Vouw de lange wand omhoog tegen de bak en wrijf aan." | "De MC1-flappen omhoog … en de omslagen aan de MB1-wanden over de bovenrand naar binnen." | **Verschil in handeling** (een handeling te veel). De pijl achteraan, bij de code MB1, loopt in de isometrie over de bovenrand en lijkt "naar binnen vouwen"; de lezer leest daarom ook de omslag van 15f. Recept "losse bak buiten bekleden" (0.8.x), zo op elke kaart met een losse bak. O-092-8. |

Een herstel van deze drie verandert de beelden van bestaande kaarten (G22, W7). Ik herstel ze niet in deze ronde en zet ze in de tabel "Open" (O-092-8), met een voorstel.

## Bevindingen over de nieuwe functies

### G-1: de dikte staat niet in de beelden en niet in NODIG (hersteld, V314)

De lezer: "In de beelden en in 1a staat nergens een dikte … ik moet het vel erbij pakken om te weten welk karton ik vasthoud." DI4 zet de dikte in de stuklijst, op de vellen ("Grijsbord 1,5 mm") en in het snijoverzicht, maar niet in de kolom NODIG van een stap.

Herstel (voorlopig, **V314**): NODIG noemt bij een kartondeel met een eigen dikte die dikte op een regel onder de maat: onder "TB1  Tussenbodem  1×  117 × 148" staat "3 mm dik" (en: "3 mm thick"). Eerst stond zij achter de maat; dan brak "3 mm" / "dik" over twee regels (gezien in stap H). Een deel met t krijgt niets, dus de uitvoer van elk ontwerp zonder eigen dikte blijft gelijk (DI6).

- Kern: `Nodig.karton[].dikte` (`kern/instructie/stappen.ts`, `nodigVan`); tekening: `teken/stapblad.ts`; tekst `nodig.dikte` in `nl.json` en `en.json`.
- Test: `tests/h27-092-kern.test.ts`, "DI4, V314": TB1 3, MA1 1,5, A zonder; de Lege basisdoos zonder.
- Referentie: alleen `tests/referenties/modulair-materiaal.json` (nieuw in deze ronde, stap F) krijgt een andere hash; de 36 oude zijn gelijk.

### G-2: het kraftpapier ligt onder de omslagen van P12 (gesloten)

De lezer: "Het kraftpapier op TB1 … gaat erop vóór P12. De omslagen van P12 komen daar dan overheen; is dat de bedoeling?"

Ja. TG2 (besloten bij STOP 1) zet het tegenkasjeren vóór het bekleden van de andere kant, met kraftpapier van de plaat min 2 rondom. Zo voeren boekbinders het "voorkasjeren" van een plaat ook uit: eerst de kale kant voeren, dan bekleden; de omslagen komen over het dunne kraft. Geen fout; de regel blijft.

## Andere punten, gesloten met een reden

| Nr. | Beeld | Bevinding | Reden |
| --- | --- | --- | --- |
| G-3 | 11a, 11d | 11d is precies 11a; je ziet niet dat het het teruggedraaide stuk is. | Juist: na het terugdraaien ligt het kraft onder; de bovenkant is weer grijs. De zin zegt "Draai de plaat terug". |
| G-4 | 11b | Het kraftpapier heeft geen code. | Het is een hulpmiddel zonder code (V308); de zin noemt "het kraftpapier" en NODIG "Kraftpapier 113 × 144". |
| G-5 | legenda's | Drie van de vier legenda's zijn oranje; de oranje beelden zijn niet aan één doos te koppelen. | Een gevolg van de steekproef: drie ontwerpen uit de matrix hebben de standaardkleur. Een lezer heeft één PDF. |
| G-6 | 26a–c, 27b, 33a | De kubus toont alleen B: de doos van achteren. | Zo gekozen: V274 en V312 nemen de camera waarin het doel te zien is. De kubus zegt welke kant je ziet (legenda). |
| G-7 | 17b, 27b | 1,1 mm speling per kant of in totaal? | De zin zegt "rondom 1,1 mm speling": per zijde (MR4; zie het voorbeeld van DI3). |
| G-8 | vel-1, 1a | "MC1a" op het vel, "MC1" in 1a. | HT6 c (0.9.0): een stuk van een code heeft een letter op het vel. |
| G-9 | 26a, 27a | Alleen pijl 2 of 3 in een beeld. | De nummers lopen per stap over de beelden (0.8.8). |

## Bevindingen over bestaande recepten (niet hersteld)

Deze punten horen bij recepten van 0.8.x en 0.9.0, die de beelden van deze ronde hergebruiken. Een herstel verandert de uitvoer van bestaande kaarten (G22). Ik zet ze in de tabel "Open" (O-092-8), naast O-091-2.

| Nr. | Beeld | Bevinding | Recept |
| --- | --- | --- | --- |
| 1 | 1b | De code WU1 staat bij de uitsparing (zie hierboven). Voorstel: de code op de wand, de uitsparing met "uitsparing" of zonder code. | H30, OP5 (0.8.6) |
| 2 | 12b | Geen dikke contour: welk deel beweegt? Voorstel: het deel dat beweegt (P12) krijgt de dikke contour, zoals de legenda die uitlegt. | BK3 (0.8.x) |
| 3 | 15e | De pijl achteraan lijkt "over de rand naar binnen". Voorstel: die pijl helemaal aan de buitenkant van de wand, of de code MB1 niet naast die pijl. | losse bak buiten (0.8.x) |
| 4 | 14b, 14c | Staan de wanden óp of om de bodem? (O-091-2, nr. 3) | bak bouwen (0.8.x) |
| 5 | 12c, 12d | Geen maat van de omslag; hoe knip je de hoeken in? | BK3 (0.8.x) |
| 6 | 33a–c | Waar zit het scharnier van de klep; wat wordt gelijmd? | klep plaatsen (0.8.6) |
| 7 | NODIG, vel-2 | 117 × 148 in NODIG, 148 × 117 op het vel (O-091-2, nr. 9). | 0.8.x |
| 8 | 26b, 26c | "Meet na" en "proef" zonder maat of criterium. | lade passen (0.8.6) |
