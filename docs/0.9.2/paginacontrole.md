# 0.9.2, stap H – eigen controle van elke pagina van twee kaarten

Twee kaarten, elke pagina bekeken. Per deel keek een aparte agent zonder kennis van de ronde naar elke losse pagina op volle grootte. Claude Code heeft de punten daarna zelf nagekeken en bij elk punt bepaald of het door deze ronde komt of al zo was in 0.9.1 (`main`).

| Kaart | Pagina's | Contactbladen | Verslag van de agent |
|---|---|---|---|
| Doos met eigen dikten (`docs/0.9.2/pdf/materiaal.pdf`), nieuw in deze ronde | 50 | `docs/0.9.2/contact/materiaal-01.png` … `-13.png` | `docs/0.9.2/paginacontrole/materiaal-1.md` (p. 1–25, 76 punten) en `materiaal-2.md` (p. 26–50, 58 punten) |
| Naaidoos (`docs/0.9.2/pdf/naaidoos.pdf`), een oude kaart van `herzien`: krijgt de pijl ≋ | 39 | `docs/0.9.2/contact/naaidoos-01.png` … `-10.png` | `docs/0.9.2/paginacontrole/naaidoos.md` (121 punten) |
| Doos met eigen dikten, Engels (`docs/0.9.2/pdf/materiaal-en.pdf`) | 50 | `docs/0.9.2/contact/materiaal-en-01.png` … `-13.png` | alleen de taal (hieronder) |

De agenten keken naar de uitvoer van vóór het herstel hieronder. De PDF's en de contactbladen in `docs/0.9.2/` zijn daarna opnieuw gemaakt. De agenten meldden wat zij zagen, niet of het fout is: veel punten zijn "onzeker" of klein. Op de 89 pagina's: geen leeg beeld, geen beeld zonder zin en geen afgesneden zin. Wel tekst over tekst: de maten van een uitsparing (O-092-9, hieronder; al zo in 0.8.7).

Vergeleken met: de uitvoer van `main` (`bf250ff`, 0.9.1) van dezelfde 17 oude kaarten, 744 pagina's, met het script dat de pijlgroepen en de legenda-pijl weghaalt.

## De uitvoer van deze ronde

22 PDF's in `docs/0.9.2/pdf/`, 1051 pagina's; contactbladen in `docs/0.9.2/contact/` (4 pagina's per blad).

- De 17 oude kaarten (`VOORBEELDEN`), `inzetEigen` met de print 1:1 (`PRINT=1`).
- De nieuwe kaart "Doos met eigen dikten" (`materiaal`) en haar Engelse PDF (`materiaal-en`, MT58).
- Drie ontwerpen uit de matrixgroep materiaal: `klep-dik` (`modulair-mat-032@standaard`, een klep van 3 mm, V311 a), `lade-dik` (`modulair-mat-037@groot`, een lade van 4 mm, V311 b) en `bak-camera` (`modulair-mat-025@klein`, V312).

**Tegenover `main` (G22, V309).** Van de 744 pagina's van de 17 oude kaarten zijn er 576 gelijk en 159 verschillen alleen door de pijl ≋ en de regel "looprichting" in de legenda van het vel (LP2: de kaarten van `herzien` krijgen de pijl). Op 9 pagina's (het laatste vel linnen of papier van een kaart) schoven daarnaast één of meer maten opzij voor de pijl (V315 d): Bak in bak p. 51, Magneetdoos met folie p. 22, Magneetdoos met inzet p. 26, Magneetdoos met lade p. 43, Magneetdoos met pen en lus p. 25, Naaidoos p. 39, Schrijfdoos p. 35, Sieradendoos p. 58, Sieradendoos met vanger p. 62. Geen titel, geen zin en geen maatgetal is anders. De referenties en de matrixhash van de oude ontwerpen veranderen niet: zij toetsen het beeldmodel, niet de plaats van een maat.

## Hersteld in stap H (V314, V315; tests in `tests/h27-092-lp2.test.ts` en `tests/h27-092-kern.test.ts`)

| Punt | Was | Nu |
|---|---|---|
| De pijl ≋ staat niet in de legenda (alle drie de verslagen; naaidoos p. 31–39, materiaal p. 38–50). | Wat de pijl betekent, stond nergens. | De legenda bovenaan een vel met een pijl heeft de pijl en het woord "looprichting" ("grain direction") (V315 a). Een vel zonder pijl (grijsbord, P2 en P12 van de Doos met eigen dikten) heeft de regel niet. |
| De verwijslijnen van twee maten "246,5" lopen door de pijl van P10 (Naaidoos p. 39). | De maten werden geplaatst zonder de pijl te kennen. | De pijl is een hindernis voor de maten en hun verwijslijnen (V315 d); test "geen verwijslijn van een maat door een pijl". In de controle over 151 ontwerpen (de voorbeelden en de matrixgroep): 1821 pijlen, 0 raken een maat, naam of verwijslijn, 0 ontbreken. |
| De punt van de pijl ligt vlak bij een vouwlijn (materiaal p. 43–47: P6–P10). | 0 mm lucht tot een lijn van het deel. | 1 mm lucht tot elke lijn (V315 b). |
| De strook P1 van de Schrijfdoos kreeg geen pijl (gevonden bij de vergelijking met `main`). | Een strook op een vel van haar eigen maat: naast de naam was in het vel geen plek. | Naast de naam mag de pijl tot 20 mm buiten het vel liggen, niet in de kolom rechts of de voet (V315 c). |
| "3 mm dik" in NODIG brak af: "3 mm" / "dik" (materiaal p. 16, 19). | De dikte stond achter de maat op dezelfde regel. | De dikte staat op een eigen regel onder de maat (V314). |

## De Engelse PDF

`materiaal-en.pdf`, 50 pagina's: de teksten uit de SVG's nagelopen; geen Nederlands woord. De nieuwe teksten van deze ronde staan er in het Engels: "1.5 mm thick" (6×), "3 mm thick" (2×), "grain direction" (op de 11 vellen papier met een pijl), "Kraft paper to counter-line (length × width): 1× 113 × 144", "Kraft paper 113 × 144", "kraft paper on the bare side of TB1, 2 mm inside the …", "board 1.5 mm" in de titels van de vellen grijsbord.

## Gezien bij de regels van deze ronde, niet hersteld (voorstel; de gebruiker beslist bij STOP 3)

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| PH-092-1 | **Het voorblad noemt het grijsbord per dikte** met drie keer "Grijsbord:" en "dikte 1,5" zonder "mm": "Grijsbord: 2 × A5, dikte 1,5 · Grijsbord: 4 × A5, 2 × A4, dikte 2 · Grijsbord: 1 × A5, dikte 3". De tekst (GB4) is van 0.6.x; meer dan één dikte kan pas sinds deze ronde. | Doos met eigen dikten p. 1 | Bij meer dan één dikte: "Grijsbord: 2 × A5 (1,5 mm) · 4 × A5, 2 × A4 (2 mm) · 1 × A5 (3 mm)". Met één dikte blijft de regel zoals hij is (G22). Stap I of later. |
| PH-092-2 | **Het kraftpapier** staat onder Hulpmiddelen zonder het deel waarvoor het is ("Kraftpapier om tegen te kasjeren: 1× 113 × 144"; dezelfde maat als MA1, dus verwarrend). De bruine kleur van het kraftpapier staat niet in de legenda (11a–11d). | Doos met eigen dikten p. 1, 3, 16 | "Kraftpapier voor TB1 (tegenkasjeren): 1× 113 × 144"; in de legenda het staal kraftpapier met het woord. Een regel in de legenda is een nieuw teken (W17): akkoord nodig. |
| PH-092-3 | **De dikte in de beelden.** TB1 van 3 mm is in de tekening niet zichtbaar dikker dan het bord van 2 mm; 1a toont alle delen op één vel, zonder onderscheid in dikte, terwijl het snijoverzicht 9 vellen in drie dikten noemt. | Doos met eigen dikten p. 4, 16 | Klein; de dikte staat in NODIG (V314) en op elk vel grijsbord. Bewaren. |
| PH-092-4 | **De kolom "Loop" in het snijoverzicht** staat overal op "–" (V304: karton is standaard vrij) en de legenda noemt "Loop" ook voor een vergroot detail (de loep). | p. 2 en 3 van elke kaart | De kop "Looprichting" voluit, of de kolom alleen tonen als één deel een looprichting heeft. Raakt elke kaart (G22): later. |
| PH-092-5 | **Geen pijl op P2 en P12** (Doos met eigen dikten) en op de vellen van lade-dik: de app kiest daar voor het papier geen looprichting (null; zo al in 0.9.1). | materiaal p. 39 en 49; lade-dik | Geen fout: een vrij deel heeft geen pijl (LP2). Alleen melden. |

## Gezien, al zo in 0.9.1 (voorstel)

Elk punt hieronder staat ook in de uitvoer van `main`. Het zijn geen punten van DI1–DI6, LP1–LP3 of TG1–TG2.

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| O-092-9 | **De maten van een uitsparing (OP5, `data-gat-maat`) liggen over de snijmaten**: "125,5" over "125,5", en "110,5 × 46,5" over "110,5". Al zo in 0.8.7 en 0.8.8 (Venster: "56 × 75" over KL1/KL2 in `main`; twee openingen; sieradendoos met halve maan). | Doos met eigen dikten p. 36 (vel 8, WU1); klep-dik p. 49; lade-dik p. 46; Venster | De maten van een gat als hindernis vóór de snijmaten plaatsen. Verandert oude kaarten (G22): later. |
| PH-092-6 | De koppen van het snijoverzicht "Aantal" en "Dikte" staan tegen elkaar aan ("AantalDikte"): de kolom begint 0,8 mm na het einde van de kop. | p. 2 van elke kaart | De schatting van de kopbreedte (0,5 em) vergroten voor vette letters. Verandert elke kaart (G22): later. |
| PH-092-7 | Het label van een papierdeel staat op de twee vouwlijnen (P4, P6–P10); de bovenmaat "8" leest als "∞" (gedraaid en klein); bovenmaten waaieren dicht op elkaar. | Naaidoos p. 34–39; materiaal p. 43–47 | Met PH-5 (de vellen). |
| PH-092-8 | Een zin noemt een code met volgnummer (B1, C1), het beeld een label zonder ("B", "C"); "korte" en "lange" wand bij de losse bak. | bijna elke stap | PH-8 (een eigen ronde). |
| PH-092-9 | Pijlen en verwijslijnen lopen door labels ("C", "B", "P1", "WU1", "TB1"). | o.a. materiaal 2d, 3b, 3e, 4f, 8b, 13a, 13b, 15c | PH-9 (R3). |
| PH-092-10 | NODIG: de schaal van de silhouetten (1:5) tegenover de voet (1:7); WU1 als rechthoek zonder uitsparing; regels die lelijk afbreken ("244 ×" / "102"). | materiaal p. 4, 5 | O-9, PH-13 (R7). |
| PH-092-11 | Niet in de legenda: het bruine kader van een detailvak, de schuine streepjes (breekteken), de rode streeplijn "na drogen snijden", de dunne blauwe maatlijn in een deel. | p. 3; de vellen | PH-15 (W17). |
| PH-092-12 | De bovenste en de onderste "na drogen snijden"-lijn vallen samen met een vouwlijn (P5); "recht 15" raakt het breekteken in een detailvak. | materiaal p. 42; Naaidoos p. 31–32 | Klein; met PH-5. |
| PH-092-13 | Het lusje (20b) als een plaatje karton getekend, niet als linnen; titel "Schotpapier ST1a" bij een steun. | materiaal p. 25; Naaidoos p. 36–37 | Bestaande recepten; later. |

## Wat ik zelf heb nagekeken

- Elk punt van de drie verslagen dat met de pijl ≋, de dikte of het kraftpapier te maken heeft: op de pagina zelf (de SVG en een PNG op volle grootte), en voor de oude kaarten naast de pagina van `main`.
- De overige punten heb ik gelezen en per soort in de tabellen hierboven ondergebracht, niet elk afzonderlijk op de pagina nagekeken.
- De herstelde pagina's in de nieuwe uitvoer: Naaidoos p. 39 (P10 en P11), Schrijfdoos p. 35 (P1), Doos met eigen dikten p. 16 en 19 (NODIG), p. 38–50 (de legenda van de vellen papier).
- De gatmaten (O-092-9) met een eigen script over alle SVG's: de overlap komt alleen voor bij een uitsparing en ook in `main`.
