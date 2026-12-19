# 0.9.3, stap H – eigen controle van elke pagina van twee kaarten

Twee kaarten, elke pagina bekeken. Per deel keek een aparte agent zonder kennis van de ronde naar elke losse pagina op volle grootte (100 dpi). Daarna heb ik de punten zelf nagekeken. Per punt heb ik bepaald of het door deze ronde komt of al zo was in 0.9.2 (`docs/0.9.2/pdf/`).

| Kaart | Pagina's | Contactbladen | Verslag van de agent |
|---|---|---|---|
| Doos met klepstop, valklep en geheim vak (`docs/0.9.3/pdf/dekDeurWand.pdf`), nieuw in deze ronde | 60 | `docs/0.9.3/contact/dekDeurWand-01.png` … `-15.png` | `paginacontrole/dekDeurWand-1.md` (p. 1–30, 97 punten) en `dekDeurWand-2.md` (p. 31–60, 74 punten) |
| `ddw-schuif-onder` (`modulair-ddw-003@klein`): klepstop van de basis (V349), schuifdeksel, valklep onder | 63 | `docs/0.9.3/contact/ddw-schuif-onder-01.png` … `-16.png` | `paginacontrole/ddw-schuif-onder-1.md` (p. 1–32, 98 punten) en `ddw-schuif-onder-2.md` (p. 33–63, 76 punten) |
| De kaart in het Engels (`docs/0.9.3/pdf/dekDeurWand-en.pdf`) | 60 | `docs/0.9.3/contact/dekDeurWand-en-01.png` … | alleen de taal (hieronder) |

De agenten keken naar de uitvoer van vóór het herstel hieronder. De PDF's en de contactbladen zijn daarna opnieuw gemaakt. De agenten meldden wat zij zagen, niet of het fout is; veel punten zijn klein of "onzeker". Op de 123 pagina's: geen leeg beeld, geen beeld zonder zin en geen afgesneden zin.

## De uitvoer van deze ronde

- `docs/0.9.3/pdf/`: de kaart (nl en en) en vijf ontwerpen uit de matrix: `ddw-schuif-onder`, `ddw-boven` (`ddw-021@klein`), `ddw-schot` (`ddw-005@standaard`), `ddw-schot-knop` (`ddw-006@klein`) en `ddw-wand` (`wand-012@standaard`). Samen 392 pagina's; contactbladen in `docs/0.9.3/contact/` (4 pagina's per blad).
- **De oude kaarten (G22).** De 18 kaarten van `VOORBEELDEN` (de 17 oude en "Doos met eigen dikten"; `inzetEigen` met de print 1:1) zijn opnieuw gemaakt en vergeleken met `docs/0.9.2/pdf/`: 794 pagina's. Even veel pagina's, de tekst (`pdftotext`) gelijk, en het beeld (40 dpi, grijs) gelijk. Ze staan daarom niet nog eens in `docs/0.9.3/pdf/`.

## Hersteld in stap H

| Punt | Was | Nu |
|---|---|---|
| **Een strook van 0,2 mm in WU1** (ddw-schuif-onder p. 41, detail "recht 0,2"). | De uitsparing van de lage wand van het schuifdeksel volgt de cel, en die begint p na de plaat. Er bleef een strook van 0,2 × 9 staan: niet te snijden. | **V355** (voorlopig; HS4): een strook onder 8 vervalt, de uitsparing loopt tot het eind. Het snijbeeld zegt "Snijd linksboven uit WU1 een uitsparing van 58,8 × 9 mm", met de maten l en b. Zo in 5 ontwerpen van de matrix (ddw-003, -018, -023, -029, -037). |
| **Programmanamen** in de titels van de vellen papier: "valseBodem.boven", "valseBodem.onderzijde" (kaart p. 55–56); "schuifdeksel.boven/onderzijde/geleiders" (ddw-schuif-onder); "losseWand.zijde/tegenzijde/geleiders" (ddw-wand). | Geen tekst voor die vlakken. | "Valse bodem boven", "Geleiders van het schuifdeksel", "Losse wand, eerste zijde" … (nl en en); een test over alle nieuwe ontwerpen. |
| **"lipje" in het beeld, "lusje" in de zin** (kaart 28a, p. 34; de valse bodem). | Een lusje van lint kreeg de naam van een lipje. | Het lusje van lint heet "lusje". |
| **Een zin van 16 woorden** in "Let op" (kaart p. 33, BC22). | `klepstop.lintKlepLos` (V353). | nl: "Klepstop: lijm het losse lint 20 mm op de klep, 30 mm van het scharnier."; en: twee zinnen. Een test op alle zinnen van de klepstop. |

## De Engelse PDF

`dekDeurWand-en.pdf`, 60 pagina's: de tekst nagelopen met een lijst van Nederlandse woorden; geen gevonden. De nieuwe teksten van deze ronde staan er in het Engels: "False bottom", "Hinge support", "Check strap: 1 × ribbon 8 × 81 mm", "Fold the ribbon double", "the loop at the front", "door stop", "False bottom top" en "False bottom underside" (na het herstel).

## Gezien bij de regels van deze ronde, niet hersteld (voorstel; de gebruiker beslist bij STOP 3)

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| O-093-15 | **Het lint van de klepstop staat in geen beeld** en niet bij de materialen in NODIG; alleen in "Let op" (alle vier de verslagen). | kaart p. 6, 21, 23, 27, 33; ddw-schuif-onder p. 6, 19, 21, 33 | Het lint tekenen als dunne strook in de stappen met een klepstop (met l en a), en het lint in NODIG onder "Papier en linnen". Een nieuw teken (W17): akkoord nodig. |
| O-093-16 | **De namen van twee smalle delen naast elkaar liggen over elkaar** op het vel: "GE1a" en "GE1b" (geleiders van 5 mm) lezen als "GEE1b"; ook "ST2a" over "AS1". | ddw-schuif-onder p. 35; kaart p. 37 | De naam van een strook smaller dan de naam langs de strook (90° gedraaid), of naast de strook (zoals `naamBuiten`, B5). Het plaatsen van namen is gedeeld met alle kaarten (G22): eerst nagaan of oude vellen veranderen. |
| PH-093-1 | **"de klep" bij een valklep:** de klepstop van een valklep zegt "op de klep"; de lezer twijfelt of dat het deurtje (DE1) is. | ddw-schuif-onder p. 21 | De code noemen ("op DE1") in plaats van "de klep". Klein; met O-093-15. |
| PH-093-2 | **"Klaar" met een pijl:** 28b ("Klaar: de valse bodem ligt los …") heeft nog de oranje contour en een pijl omlaag. | kaart p. 34 | Het klaar-beeld zonder pijl en zonder "doe dit". Niet nagekeken of het dekseltje (0.8.6) dit ook heeft. |

## Gezien, al zo in 0.9.2 (voorstel)

Elk punt hieronder staat ook in de uitvoer van 0.9.2, of hoort bij een recept van vóór deze ronde.

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| PH-093-3 | **Het stapnummer van twee cijfers valt rechts buiten het zwarte blok** (van "14" is de 4 half te zien). Nagekeken: ook "Doos met eigen dikten" p. 20 in 0.9.2. | elke stap 10 of hoger, elke kaart | Het blok breder bij twee cijfers. Verandert elke kaart (G22): later. |
| PH-092-8 | De zin noemt een code met volgnummer of letter (B1, C2, SK2, DE1a, ST1a), het beeld de code zonder ("B", "C", "SK"). Ook de nieuwe regels van de klepstop ("op C2"). | bijna elke stap | PH-8 (een eigen ronde). |
| O-092-9 | De maten van een uitsparing liggen over de snijmaten ("58,8" over "58,8 × 9"). | ddw-schuif-onder p. 41 | Al open (O-093-3). |
| PH-092-11 | Een dunne blauwe maatlijn in een deel lijkt een snijlijn ("164" in WG1, "99,5" in WG1). | kaart p. 37; ddw-schuif-onder p. 40 | PH-15 (W17). |
| PH-092-7 | Het label van een papierdeel op een vouwlijn of over de pijl van de looprichting. | bijna elk vel papier | Met PH-5. |
| PH-093-4 | "SK.1" en "SK.2" in de titel van het vel van de schotten. Nagekeken: ook in de Theedoos van 0.9.2. | kaart p. 43–44 | De naam van een schot met volgnummer zonder punt ("SK1"). Later. |
| PH-093-5 | "Schotpapier" ook bij een steun, de aanslag en de scharniersteun; linnen van het deurtje onder "Binnenpapier" en in die kleur. | kaart p. 43–60 | Recepten van 0.8.6; later. |
| PH-093-6 | NODIG: een groep vellen deelt één maat (P4–P6, P8–P11, P20–P22); vakken zonder nummer in het beeld; het snijoverzicht toont geen vellen. | ddw-schuif-onder p. 1–32; kaart p. 2–30 | Met O-9, PH-13 (R7) en PH-092-4. |
| O-093-14 | De pijl omlaag bij "op de tafel" (deurtje). | kaart p. 13 | Al open (blinde lezer). |

## Wat ik zelf heb nagekeken

- Elke pagina met een regel van de klepstop (kaart p. 6, 21, 23, 27, 33; ddw-schuif-onder p. 6, 19, 21, 33), op volle grootte en in de tekst.
- De punten die een nieuw deel of een nieuwe regel raken: p. 34 (lusje), p. 35 (GE1a/GE1b), p. 37 (de lijn "164"), p. 41 (de strook van 0,2), p. 55–56 (de namen).
- Na het herstel: beeld 1b en vel 7 van ddw-schuif-onder, de titels van de vellen in alle PDF's van deze ronde (geen programmanaam meer; alleen "SK.1/SK.2", PH-093-4).
- De oude kaarten: alle 794 pagina's met een script (tekst en beeld) tegen 0.9.2.
- De overige punten van de verslagen heb ik gelezen en per soort in de tabellen hierboven ondergebracht, niet elk afzonderlijk op de pagina nagekeken.
