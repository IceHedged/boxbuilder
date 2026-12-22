# 0.9.5, stap H – eigen controle van elke pagina van twee kaarten

Ik heb twee kaarten pagina voor pagina gecontroleerd. Per deel bekeek een aparte agent zonder kennis van de ronde elke losse pagina op volle grootte (100 dpi). Daarna heb ik de punten nagekeken: is het fout, en komt het door deze ronde of was het al zo in 0.9.2, 0.9.3 of 0.9.4 (`docs/0.9.2/pdf/`, `docs/0.9.3/pdf/`, `docs/0.9.4/pdf/`)? Wat door deze ronde komt en echt fout is, is hersteld (eerst een rode test). Wat al zo was, blijft staan (G22) en heeft hieronder een nummer. Kleine punten die geen eigen rij kregen, staan bij elkaar in "Kleine punten" (PH-095-22).

| Kaart | Pagina's | Contactbladen | Verslag van de agent |
|---|---|---|---|
| Ladekastje met frontplaten (`docs/0.9.5/pdf/ladekastje.pdf`), nieuw in deze ronde | 57 | `docs/0.9.5/contact/ladekastje-01.png` … | `paginacontrole/ladekastje-1.md` (p. 1–28) en `ladekastje-2.md` (p. 29–57) |
| `lade-in-bak`: de Naaidoos met een lade in een losse bak, en een bakje in die lade | 70 | `docs/0.9.5/contact/lade-in-bak-01.png` … | `paginacontrole/lade-in-bak-1.md` (p. 1–35) en `lade-in-bak-2.md` (p. 36–70) |
| De kaart in het Engels (`docs/0.9.5/pdf/ladekastje-en.pdf`) | 57 | `docs/0.9.5/contact/ladekastje-en-01.png` … | `paginacontrole/ladekastje-en.md` (p. 1–57) |

De verslagen staan er letterlijk. **De agenten keken naar de uitvoer van vóór het herstel hieronder;** de PDF's en de contactbladen zijn daarna opnieuw gemaakt. Beeldnummers in de verslagen kunnen daardoor verschillen: "Losse bak buiten bekleden" heeft nu meer beelden.

## De uitvoer van deze ronde

- `docs/0.9.5/pdf/` bevat de kaart (nl en en) en zes ontwerpen, samen 514 pagina's. De contactbladen staan in `docs/0.9.5/contact/` (4 pagina's per blad, 132 bladen).

| PDF | Ontwerp | Pagina's |
|---|---|---|
| `ladekastje`, `ladekastje-en` | de kaart (2 lades boven elkaar, frontplaten met een knop, een bakje) | 57 en 57 |
| `lade-in-bak` | de Naaidoos met een lade rechts in een losse bak (LN1), een bakje erin (LR1) | 70 |
| `lade-niveau-lusje` | `modulair-lade-012@klein`: lade op een niveau, frontplaat met een lusje | 63 |
| `lk-niveau-boven` | `modulair-lade-008@standaard`: twee lades boven elkaar en een niveau erboven | 81 |
| `lk-scharnier` | `modulair-lade-031@klein`: drie lades boven elkaar, scharnierdeksel | 76 |
| `lk-magneet` | `modulair-lade-016@klein`: drie lades boven elkaar, Magneetdoos | 80 |
| `lk-vierkant` | `modulair-lade-vierkant-2-voor`: twee gelijke lades, vierkante bodem | 30 |

- **De oude kaarten (G22).** Ik heb alle 37 oude PDF's opnieuw gemaakt met de code ná het herstel, samen 1832 pagina's: 22 van 0.9.2, 8 van 0.9.3 en 7 van 0.9.4. Vergeleken met de vastgelegde PDF's zijn er 36 gelijk in aantal pagina's, tekst (`pdftotext`) en beeld (40 dpi, grijs, 0 pixels verschil). De ene uitzondering is `inzetEigen` p. 8, beeld 5b: dat is geen wijziging van deze ronde maar het herstel van O-094-16 (V437, 0.9.4 stap I). De PDF van 0.9.2 is ouder dan dat herstel. De oude PDF's staan daarom niet nog eens in `docs/0.9.5/pdf/`.

## Hersteld in stap H

Alles geldt alleen voor de nieuwe keuzes van 0.9.5: een frontplaat, een ruimte in een lade, een lade in een losse bak, of lades boven elkaar. P-nummers zijn de punten van de laatste controle van stap G.

| Punt | Was | Nu |
|---|---|---|
| **P1: het vel van een bakje met een duimuitsparing lag ondersteboven of schuin** (ladekastje 21, lade-in-bak 24, en 13 ontwerpen van de matrix). De agenten zagen de gevolgen: "Vouw de lange wand omhoog" bij een wand die al vast zat, een beeld dat ontbrak, een kale bak bij het bodemvel. | Het recept "bak op het vel" van de oude losse bak. | Hetzelfde recept als de band van een bak met een lade (V499, V500, V504): het begin, de overlap van 5, elke wand een beeld, onderrand, bovenrand, en bij het bodemvel zit de band er al om. Bij een laag bakje (tot 13 hoog) nam het recept de omslag van 15 voor een wand; het kijkt nu naar de baan tussen de vouwlijnen. De onderrand vouwt plat onder de bodem, ook als het vel met de boog 0,3 tot 1,3 te hoog of te laag paste. |
| **P2: de omslagen om twee openingen naast elkaar vouwden nooit** (zeven ontwerpen, `lade-006`, `-011`, `-015`, `-017`, `-022`, `-033`, `-035`). | De zin zei "ook om de openingen", het papier bleef plat voor de opening staan. | Zij vouwen in één beeld met de onderrand: "Vouw de omslagen onder de bodem en om de openingen". Daarna pas de bovenrand. |
| **P5: bij "Vouw de bovenrand naar binnen" vouwde ook de omslag onder de strook boven de opening.** | Eén beeld voor twee plaatsen. | Die omslag vouwt in het beeld van de opening. |
| **Een gelijke tweede lade (× 2) had een kaal grijs front,** ook in "Klaar" (lk-vierkant 9a, 11, 12; O-095-20). | Het buitenvel van een lade zonder frontplaat dekt ook het front, maar dat telde alleen voor de eerste lade. | Elk front heeft het papier van de lade. |
| **De hoeken van het vel van de frontplaat waren al af vóór "Knip de hoeken af"** (ladekastje p. 16 en 31). | In 12a en 12b lag het vel met schuine hoeken. | Het vel is heel tot en met 12b. |
| **NODIG bij de frontplaat** (p. 15, 16, 17, 30, 31, 32). | "Frontplaat bouwen" vroeg lijm, winkelhaak, gewicht en 10 minuten drogen voor één losse plaat; het mes ontbrak bij het knippen; "ga intussen verder met: Lade 1" terwijl juist lade 1 droogt. | Alleen de plaat; het mes staat erbij; "ga verder met: Lade 2" (bij de laatste lade valt de zin weg). |
| **Ladeplank en bovenplaat** (p. 10). | De zin noemde alleen de ladeplank, het beeld plaatste ook de bovenplaat. | "Zet de ladeplank op de mal van 47,5 mm, de bovenplaat gelijk met de rand." en "Leg gewicht op de ladeplank (mal 47,5 mm) en de bovenplaat. Laat drogen." |
| **"Lade 2 passen" zei "vak 1"** (p. 29; Engels "fout"). | Twee lades boven elkaar hebben hetzelfde vak. | "Schuif de lade in vak 1, niveau 2." (voorstel V513). Bij het proeven: "Controleer of de lade in vak 1, niveau 2 vrij loopt." ("heen en terug: zij loopt vrij" werd met het niveau te lang, BC22) |
| **De maat zonder eenheid** (p. 17, 32): "0,5 van de onderrand". | – | "0,5 mm van de onderrand". |
| **Interne namen op de vellen** (lade-in-bak p. 69: "spiegel.strook.MC1b.rechts.boven.binnen"; `lade-niveau-lusje`: "steunen.lade.1"). | Het blok stond in de sleutel, en de sleutel had geen tekst. | "Spiegel op de strook boven de opening (rechts)" en "Steunen in de lade, vak 1". |
| **"Legplank" op de vellen van de ladeplank,** ook in de Engelse PDF (p. 56, 57). | De naam van O5. | "Ladeplank – Plankpapier" en "Shelf paper". Het vel van de frontplaat heet "Frontplaat 1 – Frontpapier" (was "Lade 1 front"). |
| **Engels:** "before the opening", en "front plate" in twee nieuwe teksten van het venster. | – | "at the opening" en "front panel". |

Test: `tests/h27-095-herstel-h.zwaar.test.ts` (43 tests, waarvan 41 eerst rood op de code van stap G; in `test:zwaar:boxbuilder`). De twee andere bewaken dat de lage flappen van het binnenvel in beeld blijven.

Zelf nagekeken op 100 dpi, na het herstel: ladekastje p. 7, 8, 10, 14–17, 25, 26 en 28; lk-niveau-boven p. 6–10, 23, 24, 26 en 28; lade-in-bak p. 14, 15, 19, 20 en 29–32; lk-magneet p. 5, 8, 11, 16, 17, 21, 36 en 45; lk-vierkant p. 10 en 12–16; lk-scharnier p. 9, 14–16 en 34; lade-niveau-lusje p. 6–9 en 12–15; ladekastje-en p. 3, 4, 10, 14, 16, 17, 27 en 53.

## Besluit bij STOP 3 (akkoord: "Ja", 22 december 2026)

| # | Voorstel |
|---|---|
| V513 | **Het niveau in de zin.** Zitten er lades boven elkaar in hetzelfde vak, dan noemt "lade passen" ook het niveau: "vak 1, niveau 2" (zoals in het venster). Andere lades houden "vak 1". Gebouwd. |

Rijen van 27.30 die een aanvulling vroegen (verwerkt in 27.30, met V513):

| Rij | Voorstel |
|---|---|
| V493 | Geldt ook bij een lade met alleen een ruimte (LR1), bijvoorbeeld `lade-007` 13a en `lade-035` 19a. |
| V504 | Klopt nu ook voor een bakje of losse bak met een duimuitsparing (P1). |
| V505 | Uitzondering: is de kop van de wand maar t breed (een opening aan de naad), dan steekt de overlap van 5 voor 3 mm in de opening. Zie PH-095-3. |
| V506 | Klopt nu ook bij twee openingen naast elkaar en boven een opening (P2, P5). |
| V508 | Geldt alleen als de hele wand ontbreekt. Zie PH-095-4. |
| V512 | Er staan zes teksten met "front plate", niet vier. De twee van 0.9.5 zijn nu "front panel"; de vier oude blijven (O-095-29). |

## Gezien bij de regels van deze ronde, niet hersteld

Besluit bij STOP 3: PH-095-3, -4 en -6 gaan naar ronde 0.9.6, met de andere open punten.

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| PH-095-3 | **De overlap van 5 steekt 3 mm in de opening** (P3). De naad van de strook ligt bij een wand die maar t = 2 breed is, en die 3 mm heeft geen karton. | `lade-004` 3c–3j, `-018`, `-020`, `-029`, `lade-vierkant-2-links-magneet` | De naad aan een hoek zonder opening leggen, of de overlap daar t breed maken. Beide veranderen het vel: een besluit. |
| PH-095-4 | **Het bodemvel ligt bij een volle opening met een strook erboven niet 1 binnen de rand van A** (P4): gelijk met de rand, of tot 1 eroverheen. | `lade-004`, `-006`, `-009`, `-012`; lade-in-bak | De regel van V508 (t korter) ook hier. Dat verandert een vel: een besluit. |
| PH-095-5 | **De flap van 8 van een steun staat in de open ladeopening** en zit daar in de weg van de lade. De steun ligt tegen de achter- en de voorwand; aan de kant van de lade is onder in de wand niets om op te plakken. Het recept geeft elke steun aan elk eind twee flappen (zo ook in 24 van de 29 oude PDF's met steunen of schotten). | lade-in-bak p. 20 (15c) | Bij een eind aan een ladeopening de flap weglaten of om de steun vouwen. Raakt ook oude lades onder een tussenbodem (G22): een eigen besluit. |
| PH-095-6 | **De zijomslag van 15 is breder dan de stijl naast de opening** (8 of 10) en loopt tot de onderrand: plat om de stijl gevouwen valt hij over de stijl heen, en de onderste 2 mm steekt tussen de bodem en de wand (BC3x: 36 mm² in A). Vóór het herstel van P2 bleef hij plat voor de opening staan, dus was dit niet te zien. | de zeven ontwerpen van P2, 3g | De omslag daar zo breed maken als de stijl en pas boven de bodem laten beginnen. Dat verandert het vel (BK1, met oude ontwerpen gedeeld): een besluit. |
| PH-095-7 | **De lijm bij "ladeplank plaatsen" is niet in beeld:** NODIG noemt lijm, geen beeld of zin zegt waar. Hetzelfde recept als "legplank plaatsen" van de Ladekast. | ladekastje p. 10 | Een lijmbeeld (zoals bij de steunen); samen met O-094-14. |
| PH-095-8 | **De hoeken staan op het vel van de frontplaat als snijlijn (18 × 18),** en het beeld knipt ze na het plakken. Zo werkt ook het linnen van een kast (P20). | ladekastje p. 48 en 50; lade-in-bak p. 70 | Eén keuze voor alle vellen: op het vel "na het plakken knippen", of vooraf snijden en het knipbeeld weg. |
| PH-095-9 | **De buitenmaat 154 telt de frontplaat niet mee** (de agent kwam op 155; het karton steekt 3,2 voor de bak uit, tot 157,2). Dit is V467. | ladekastje p. 1 | Geen wijziging, of op het voorblad "+ frontplaat 3" zetten. |
| PH-095-10 | **Het front droogt "onder gewicht", maar staat rechtop.** | ladekastje p. 17 en 32 | De zin aanvullen: "leg de doos op de rug". |
| PH-095-11 | **Bij een laag bakje heet de laatste ronde van het binnenvel "Vouw de lange zijden om"** (20g) of "Druk de omslag aan" (25g), terwijl het om de lage wanden gaat. Het binnenvel van een losse bak is een oud recept. | lk-niveau-boven p. 26; lade-in-bak p. 32 | De rol per paneel bepalen zoals nu bij het buitenvel. Met O-095-9 en -10. |
| O-095-9 … -29 | De lijst van de blinde lezer blijft gelden, onder meer het losse vaknummer "1" in 10a en 24a (-9), de lussen (-11), "meet na" zonder maat (-14) en NODIG met één maat (-28). O-095-20 is hersteld. | `docs/0.9.5/blinde-lezer.md` | Zie daar. |

| PH-095-21 | **Een interne naam op twee vellen:** "steunen.bak.1.1 – Schotpapier ST1a" (P15) en ST1b (P16), in de titel en het controleblok. De naam voor steunen boven een niveau van de bak ontbreekt in de teksten. Oud: `docs/0.9.2/pdf/lade-dik.pdf` p. 62 en 63 heeft "steunen.bak.2.1". | lk-niveau-boven p. 72 en 73 | De ontbrekende naam toevoegen. Dat verandert een vel van oude ontwerpen (G22): met de andere oude punten in 0.9.6. |

Verder gezien en bewust zo: de lade staat in lade-in-bak 27b nog 40 open bij "helemaal in vak 1" (V510).

## Gezien, al zo in 0.9.2, 0.9.3 of 0.9.4 (voorstel)

Achter elk punt staat een plaats in een oude PDF, of het oude recept.

| # | Punt | Waar nu | Al zo in | Voorstel |
|---|---|---|---|---|
| PH-095-1 | Het vel van een losse bak met een duimuitsparing ligt ondersteboven of schuin in een oud ontwerp (zoals P1). | – | `modulair-bak-duim@standaard` 6f; `ddw-duim` p. 15 | Hetzelfde herstel voor oude ontwerpen, in 0.9.6 (G22). |
| PH-095-2 | Het mes of de schaar staat niet bij NODIG, wel in het beeld (de hoeken van een kast, de boog, de snede van het lusje); ook de knop, de lussen en het lusje ontbreken daar. | ladekastje p. 18, 25, 33; lade-in-bak p. 16, 26, 29, 35 | elke kast (`naaidoos`, `schrijfdoos`); `bak-camera` p. 12 | NODIG afleiden uit de symbolen en de onderdelen van de stap. |
| PH-095-12 | "Lange wand" en "Korte wand" van een losse bak zijn verwisseld als de bak dieper is dan breed: MB1 = 64,5 heet lang, MC1 = 139 kort. | ladekastje p. 1, 2, 4, 24; lade-in-bak p. 13, 17 | `bak-camera`, `bakInBak`, `materiaal`, `naaidoos` p. 1 | O-095-10: de naam volgt de lengte. |
| PH-095-13 | De maten van een halve maan liggen op het snijvel over de code en over elkaar (MB1a, MC2a; 22,25 en 40,5 dubbel). | ladekastje p. 39; lade-in-bak p. 49 | elk snijvel met een duimuitsparing (`ddw-duim`, `lade-dik`) | Met V436: de naam en de maten naast het gat. |
| PH-095-14 | In het detail van een driehoek staat het punt niet onder de top, en de lijn loopt buiten het vel. | ladekastje p. 43, 45; lade-in-bak p. 52, 54 | het detailvak van elke strook | Het detail uit de echte omtrek tekenen. Met PH-092 (detail). |
| PH-095-15 | "Zet de knop vast" zegt niet hoe, en "van de randen" niet welke. | ladekastje p. 18, 33 | `bak-camera` p. 12, `ddw-schot-knop` p. 21 | "van links en van onder"; de pen door het gat. |
| PH-095-16 | De lijm op de flappen van schotten en steunen heeft geen zin of beeld; een zin smeert een ander deel in dan het groen toont. | ladekastje p. 23; lade-in-bak p. 5, 10, 12, 24, 28 | elke bak met schotten | O-094-14. |
| PH-095-17 | Zes tot acht grijze wanden: bij binnen bekleden en bij "bak op het vel" zijn beklede wanden doorzichtig of grijs, en de blauwe rand boven het binnenvel verdwijnt. | ladekastje p. 7, 12, 20, 26; lade-in-bak p. 8, 15, 17, 27, 30–32 | elke bak en lade (`ladedoos`, `sieradendoos`) | Een eigen ronde voor "doorzichtig" (de kleur van het papier houden). |
| PH-095-18 | De lussen van een losse bak steken door het dichte deksel. | lade-in-bak p. 1, 40 | `naaidoos` p. 1 | De lus bij een dichte doos plat tekenen (O-095-11). |
| PH-095-19 | De bak zweeft boven het bodemvel bij het insnijden van de boog. | ladekastje 21k, 21l; lade-in-bak 24k, 24l | `ddw-duim` p. 15, `lade-dik` p. 28 | De stand van het vorige beeld houden. |
| PH-095-20 | Het vel van de kast is weg uit de spleten als de bak in de kast gaat. | lade-in-bak p. 38, 39 | `naaidoos` (dezelfde stap) | Met PH-095-17. |
| PH-093-3 | Het stapnummer van twee cijfers valt buiten het zwarte vak. | elke stap 10 of hoger | `docs/0.9.3/paginacontrole.md` | Al open. |
| PH-092-8 | De zin noemt een code met volgnummer (B1, LV1a, ST2a, SK1), het beeld zonder. | bijna elke bouwstap | `bakInBak`, `ddw-duim` p. 5 | PH-8, een eigen ronde. |
| PH-093-6, O-095-28 | NODIG geeft één maat voor twee of drie vellen (P1/P2, P3/P4, P20–P22). | ladekastje p. 6, 25; lade-in-bak p. 14, 29, 35 | 26 van de 29 oude PDF's | Elk vel zijn maat. |
| PH-092 (snijoverzicht) | "AantalDikteVel"; de mal staat niet in het overzicht (V502); een maat in de uitsparing. | p. 2 | 28 van de 29 oude PDF's | Al open. |
| PH-092-7 | De code op een vouwlijn of in het teken voor de looprichting; een vel zonder looprichting. | bijna elk vel | bijna elk oud vel | PH-5. |
| PH-092 (detail, vel) | Tekst over een lijn of door het kader; een vel zonder maten in de tekening. | de vellen papier | `docs/0.9.2/paginacontrole.md` | Al open. |
| – | De maat 25,05 en 407,4 op het linnen van een kast; codes K1–K2 heten op het vel P21 en P22. | lade-in-bak p. 36, 70 | 13 oude PDF's (`bakInBak` p. 51) | Afronden op 0,5 (met PH-094-1); de code op het vel. |
| – | "Schaal 1:x" over de kaderlijn; "van boven" past niet in zijn vakje; verwijslijnen over codes; de loep bij de halve maan voegt niets toe. | verspreid | de indeling van het beeld, ongewijzigd (`bak-camera` p. 3) | Klein; met PH-9. |
| – | "Meet na" zonder maat; "op de merktekens" zonder merktekens in beeld; "× 2" ontbreekt bij de halve maan; enkelvoud bij twee wanden; "schotten" bij één schot. | verspreid | 26 tot 28 oude PDF's | O-095-14; de rest later. |
| – | Leg vel P17 "op TB1", terwijl het van onder komt; "Losse bak 1 binnen bekleden – Losse bak 1 binnen"; "vak 1", "niveau 1" en "spiegel" zonder uitleg. | lade-in-bak p. 17, 18, 20–22 | `lade-dik` p. 18, `ladedoos` p. 15; "Bak binnen bekleden – Bak binnen" in twee oude PDF's | Later. |

## Kleine punten (PH-095-22)

De eindcontrole legde de vijf verslagen naast dit bestand en vond punten zonder oordeel. Geen ervan is hersteld. Ik heb ze niet elk op de pagina nagemeten; "onzeker" is het woord van de agent.

| Pagina | Punt | Hoort bij |
|---|---|---|
| ladekastje p. 1 | De dikte 3 van LF1 en LF2 staat niet op het voorblad. | deze ronde; met PH-095-9 |
| ladekastje p. 9 | P15 staat bij NODIG, maar in geen beeld of zin. | deze ronde |
| ladekastje p. 10 (6b) | Er staat niet wanneer de mal weg mag; de mal staat alleen vooraan. | deze ronde; met PH-095-7 |
| ladekastje p. 31 (26d, 26e) | Het vouwen gebeurt achter, de kubus toont voor; de hoekvouw is niet te zien. | deze ronde |
| ladekastje p. 33 (28a) | De losse bak is weg uit lade 2, en geen zin zegt dat de lade eruit gaat. | deze ronde |
| ladekastje p. 56, 57 | De naam van de vellen is hersteld, maar de code LG1 en de plank waar het vel bij hoort staan er niet op. | deze ronde |
| lade-in-bak p. 26 (21a) | "opzij 68, onder 11,7 mm": er staat niet van welke rand. | deze ronde; met O-095-19 |
| lade-in-bak p. 40 (33b) | Er staat niet wanneer de lade en losse bak 2 erin gaan (onzeker). | deze ronde |
| lade-in-bak p. 13 (9d) | "27,5 mm boven de vloer" is gemeten vanaf de tafel; de loep bedekt de pijl. | oude zin (`ladedoos`: 29,5 mm) |
| lade-in-bak p. 18 (13b, 13c) | Geen maat voor de hoogte van P19 en de inslag. | waarschijnlijk oud recept (BK1) |
| ladekastje p. 23 | De maat 67,5 tegenover een vak van 67. | waarschijnlijk oud recept |
| ladekastje p. 38, 39, 46 | Stroken van 0,5 mm om af te snijden; maten als 141,75. | waarschijnlijk oud; met PH-094-1 |
| ladekastje p. 45; lade-in-bak p. 54 | Rode halve cirkels ("na drogen snijden") zonder straal. | waarschijnlijk oud |
| lade-in-bak p. 38 | 3,3 mm en de afstand links en rechts staan niet in het beeld. | waarschijnlijk oud |
| lade-in-bak p. 52, 59, 65, 66 | Schuine sneden zonder maat; vier vouwlijnen per spleet zonder uitleg; misschien 5 mm karton bloot onder de boog (onzeker); P16 zonder hoeksneden (onzeker). | waarschijnlijk oud |
| lade-in-bak p. 23, 36 | Het groen of oranje ligt op een ander deel dan de zin zegt. | met PH-095-16 |
| verspreid | "wrijf aan" zonder teken; "Bodem van losse bak 1 1×" op p. 1. | waarschijnlijk oud |

Voorstel: samen bekijken in de ronde voor oude recepten (0.9.6, omzetten en herzien).

## De Engelse PDF

`ladekastje-en.pdf` heeft 57 pagina's. De nieuwe teksten van deze ronde staan er in het Engels: "drawer shelf", "top plate", "front panel", "spacer". Het Nederlandse woord "legplank" (p. 56 en 57) is hersteld; een test zoekt het nu op.

Gezien en al zo in `materiaal-en` en `dekDeurWand-en`, dus niet gewijzigd: V en B op de kubus, "Check block", "Inner cross", "star-wise", "Swing", en "Box" naast "Tray" voor de bak. Voorstel: één ronde taal voor het Engels, met een lijst van vaste woorden (tray, box, drawer).

## Wat ik zelf heb nagekeken

- De pagina's hierboven bij "Hersteld", en van alle ontwerpen met lades (42 van de matrix en de kaart) de lijst van beelden vóór en na het herstel. Alleen de stappen die ik wilde veranderen, zijn anders.
- De punten van de laatste controle (P1–P6): P1, P2 en P5 hersteld; P3 en P4 als PH-095-3 en -4. P6 (de lijmkant van de strook ligt in enkele ontwerpen naar buiten) klopt, maar is oud (de Sieradendoos) en in het beeld niet te zien: geen wijziging.
- De punten met "al zo in": gezocht in de tekst van 29 oude PDF's, of herleid tot een recept dat deze ronde niet veranderde. Kleine punten over een lijn door een letter heb ik per soort nagekeken, niet elk apart op de pagina.
