# Blinde lezer 0.9.7 (MT57, MH13)

Stap G van ronde 0.9.6 "omzetten en herzien" (versie 0.9.7). De methode is die van `docs/0.9.6/blinde-lezer.md`: een lezer zonder context krijgt beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, met legenda's, kolommen "Nodig" en vellen. Per beeld schrijft hij op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. De maat is MH13: **een verschil in handeling, deel of plaats is een fout.**

Nieuw in deze ronde: alle 20 oude kaarten zijn gelezen. Zij staan sinds stap C2 in de lijst `HERZIEN`, dus een herstel geldt nu voor elke kaart (in 0.9.6 bleven zij buiten: G22).

| Ronde | Map | Zinnen, antwoorden, oordeel | Inhoud |
| --- | --- | --- | --- |
| g1 | `docs/0.9.7/blind-g1/deel-1` tot en met `deel-6` | `blind-g1-steekproef.json`, `blind-g1-antwoord.json`, `blind-g1-oordeel.json`, `blind-g1-punten.json` | 428 bestanden: 368 beelden, 40 kolommen "Nodig", 20 vellen; 3 legenda's per deel |
| g2 | `docs/0.9.7/blind-g2/deel-1`, `deel-2` | `blind-g2-steekproef.json`, `blind-g2-antwoord.json`, `blind-g2-oordeel.json` | 125 bestanden: 118 beelden, 5 kolommen "Nodig", 2 vellen: de herstelde beelden van g1, hetzelfde recept in een andere kaart en tien buren |

## Uitkomst per ronde

| | g1 | g2 |
| --- | --- | --- |
| Lezers | 6 | 2 (nieuw) |
| Bestanden gelezen | 428 (73 + 73 + 71 + 71 + 70 + 70) | 125 (63 + 62) |
| Goed: gelijk in handeling, deel en plaats | **335** (58 + 59 + 62 + 55 + 50 + 51) | **116** (56 + 60) |
| Verschil in handeling | 16 | 2 (055, 068; in handeling of deel) |
| Verschil in deel | 7 | – |
| Verschil in plaats | 10 | 1 (075) |
| Een maat die ontbreekt, verkeerd staat of niet te plaatsen is | 24 | 4 (017, 019, 076, 077) |
| "Ik zou het niet weten" | 17 | 2 (057, nodig-5) |
| Opmaak (de handeling klopt) | 19 | – |
| Som | 335 + 93 = 428 | 116 + 9 = 125 |
| Punten | 39 (G-1 tot en met G-39) | 11 (G2-1 tot en met G2-11; 6 bij de 9 verschillen, 5 meldingen bij goed gelezen beelden) |
| Aandeel goed | 78 % | 93 % |

De tellingen zijn het oordeel van de beoordelaars per rij (MH13), niet dat van de lezers. De 93 rijen van g1 staan elk precies één keer in een punt.

| Slot van de 39 punten van g1 | Aantal |
| --- | --- |
| Hersteld | 27 |
| Deels hersteld (G-24) | 1 |
| Open, een keuze van de gebruiker (G-3) | 1 |
| Al bekend onder een ander nummer (G-31 tot en met G-34, G-37) | 5 |
| Gesloten met een reden (G-30, G-35, G-36, G-38, G-39) | 5 |
| Som | 39 |

Vijf punten van g1 konden tot een verkeerd gebouwde doos leiden: G-1 tot en met G-5. G-1, G-2, G-4 en G-5 zijn hersteld en in g2 goed gelezen. **G-3 is open.** In g2 leidt geen beeld aantoonbaar tot een verkeerd gebouwde doos.

## De vraag voor STOP 3: G-3

"Deksel buiten bekleden" van een los deksel (D5 14b tot en met 14e): de zin zegt "Zet het deksel met de bodem op het vel", maar in het beeld ligt F boven en de open kant op het vel. Een lezer plakt de verkeerde kant op het vel. Het stond als O-097-51 en O-097-60 in groep L (antwoord 16a). Bij de Kubus (7k) is het met V940 al goed.

- **(a) nu herstellen (voorstel):** het deksel ligt in deze beelden op zijn kop, met F op het vel. Geen vel en geen maat verandert, wel een reeks beelden.
- **(b) laten staan** in groep L.

## Welke beelden in g1

`scripts/blind-097-kies.cjs` kiest de beelden. De 20 handleidingen hebben samen 1051 beelden. Elke zin die na het weglaten van codes en getallen verschilt, komt één keer voor; daarna krijgt elke kaart beelden erbij tot het minimum van 15, verspreid over haar handleiding. Dat geeft 368 beelden. Per kaart komen er twee kolommen "Nodig" bij (40) en één vel (20).

| Kaart | Beelden in g1 | Beelden in g2 |
| --- | --- | --- |
| bakkentoren | 45 | 8 |
| bakkentoren-d5 | 26 | 5 |
| chitsu-A | 15 | 4 |
| chitsu-B | 15 | 5 |
| chitsu-C | 15 | 7 |
| d2 | 38 | 13 |
| d3 | 15 | 6 |
| d4 | 15 | 5 |
| d6 | 15 | 4 |
| d7 | 16 | 9 |
| kraagdoos | 15 | 8 |
| magneetdoos | 18 | 4 |
| o1 | 15 | 1 |
| o1-pennenbak | 15 | 3 |
| o2 | 15 | 3 |
| o3 | 15 | 7 |
| o3a | 15 | 6 |
| o4 | 15 | 12 |
| o5 | 15 | 3 |
| veelhoek | 15 | 5 |
| **Samen** | **368** | **118** |

Niet gelezen: de andere 683 beelden (dezelfde zin met andere codes of getallen), de maten klein en groot, de Engelse handleidingen, en de modulaire voorbeelden (die lazen de lezers van 0.9.6).

```
MAP=docs/0.9.7 EXPORT085=1 ZWAAR=1 KAART=<alle oud-…> npx vitest run tests/h27-export-085.zwaar.test.ts
node scripts/blind-097-kies.cjs docs/0.9.7/svg g1.sh && . ./g1.sh
export ZAAD=97 DELEN=6
node scripts/blind-090.cjs docs/0.9.7/svg docs/0.9.7/blind-g1 docs/0.9.7/blind-g1-steekproef.json
node scripts/blind-096-delen.cjs docs/0.9.7/svg docs/0.9.7/blind-g1 docs/0.9.7/blind-g1-steekproef.json
```

De SVG's staan niet in git. De beelden van g1 zijn van vóór het herstel; voor g2 is opnieuw geëxporteerd (`ZAAD=972`, `DELEN=2`).

## De punten van g1

"Wat" is ingekort; de volle tekst met de oorzaak staat in `blind-g1-punten.json`.

| Nr. | Beelden (kaart en beeld in g1) | Wat | Ernst | Slot |
| --- | --- | --- | --- | --- |
| G-1 | o3a 11b; o3 10b | Een bak op K3 zetten (O3a 11b, O3 10b): de zin zegt "voor 2 mm, achter 3 mm van de rand". Volgens het beeld is de 2 de afstand tot de voeg (de rug) en de 3 die tot de buitenrand. | misbouw | **Hersteld**: V913 (`h27-097-lijm-en-maat`). g2: goed |
| G-2 | magneetdoos 3f | Magneetdoos 3f: de loep toont "stip" boven de losse magneet. De lezer legt hem met de stip boven; de zin zegt beneden. | misbouw | **Hersteld**: V920 (`h27-097-blind-g1-details`). g2: goed |
| G-3 | bakkentoren-d5 14b; bakkentoren-d5 14c; bakkentoren-d5 14e; d3 7k | Een deksel op het vel. Los deksel (D5 14b, 14c, 14e): F ligt in het beeld boven en de open kant op het vel, terwijl de zin zegt "met de bodem op het vel"; daarna gaan de pijlen omlaag en zegt de zin "omhoog". | misbouw | **Open**: O-097-51 (en de Kubus: O-097-60, dat deel is met V940 hersteld). Vraag bij STOP 3: (a) nu herstellen (voorstel), (b) laten staan |
| G-4 | chitsu-A 4e; chitsu-C 4e; bakkentoren 7e | Het lipje met de pen op de plaat (Chitsu 4e, Bakkentoren 7e). De 24 of 25 leest als een afstand van de rand naar binnen; het gelijmde deel van 25 staat niet in het beeld. | misbouw | **Hersteld**: V921 (`h27-097-blind-g1-details`). g2: goed; vanwaar het vrije deel telt en aan welke kant de pen zit: O-097-67, O-097-68; de plaats langs de rand: O-097-72 |
| G-5 | d7 12a; bakkentoren 13a | Het groene lijmvlak is de hele plaats van het nieuwe deel, ook waar geen karton ligt. D7 12a: de arcering vult de open bak en de lezer smeert lijm in de bak (op C en A) in plaats van op de bovenranden. | misbouw | **Hersteld**: V914 (`h27-097-lijm-en-maat`, `h27-097-blind-g2`). g2: goed |
| G-6 | d2 16b | Lusje van een oude lade (D2 16b): de snede in LV is niet te zien, ook niet in de loep; het lusje lijkt onder de wand te gaan. | hindert | **Hersteld**: V924 (`h27-097-blind-g1-details`). g2: goed |
| G-7 | chitsu-B 4b; bakkentoren 7b; chitsu-C 4c | De band door de sneden (Chitsu 4b, Bakkentoren 7b) en de uiteinden vastlijmen (Chitsu 4c). In de loep van 14:1 of 20:1 is alleen de band te zien, geen snede. | hindert | **Hersteld**: V922 (`h27-097-blind-g1-details`, `h27-097-blind-g2`). g2: goed; O-097-73 |
| G-8 | d2 16a; o5 9a; chitsu-A 4a; chitsu-C 4a | De plaats van een snede: tot het begin, het midden of het eind? Bij het lusje (79) en bij de Chitsu (46,5 en 47,5) loopt de maat tot het midden, maar zin en beeld zeggen dat niet; wie tot het begin meet, snijdt 3,5 mm ernaast. | hindert | **Hersteld**: V923 (`h27-097-blind-g1-details`). g2: goed |
| G-9 | magneetdoos 9b; o3 9b; o2 10b | De bak of romp op K1 (Magneetdoos 9b, O3 9b, O2 10b): de loep van 20:1 toont de maat van 2 of 2,2 naast de voeg, zonder de plaats van de bak; de lezer weet niet waartussen hij meet. | hindert | **Hersteld**: V915 (`h27-097-lijm-en-maat`, `h27-097-blind-g2`). g2: goed, behalve O3 10b: V948 |
| G-10 | d2 5a; d4 4g; d2 5e; d4 4a | Strook linnen op twee haakse platen (D2 5a en 5e, D4 4a en 4g): "10 mm op elke plaat" staat als twee maten over elkaar op één vlak, of op de zwevende strook. | hindert | **Hersteld**: V927 (`h27-097-blind-g1-details`). g2: goed; D4 daarna nog V945 |
| G-11 | o1-pennenbak 6a; o4 6a; bakkentoren 13b; o3 2e; d2 13c | Een maat eindigt los in de ruimte, omdat het deel nog boven zijn plaats hangt: het schot 39,6 en 56,1 van de wand, de bak 34 boven de tafel, T 45,5 onder de bovenrand (boven- of onderkant?), en MD1 2 mm van de voorrand in een onleesbare loep. | hindert | **Hersteld**: V916 (`h27-097-lijm-en-maat`). g2: goed, behalve MD1 van D2: V949; Bakkentoren 13b en 13d: O-097-71 |
| G-12 | chitsu-A 5b; chitsu-B 5b; magneetdoos 4c; veelhoek 3c; magneetdoos 3a | Een maat uit de zin staat niet in het beeld: het voeringvel 2 mm van de buitenrand (Chitsu 5b), de overlap van 5 en van 15 mm. | hindert | **Hersteld**: V925 (`h27-097-blind-g1-details`). g2: goed, behalve de magneten (3a): V946 |
| G-13 | bakkentoren 5c; veelhoek 3h; o4 3b; kraagdoos 8g; o3a 7d; d3 8c | De plaat waar het papier tegen komt, is in het beeld niet te vinden: de code staat er niet, of hetzelfde teken staat op een andere plaat. | hindert | **Hersteld**: V929 (`h27-097-blind-g1-beelden`); O-097-28 ging mee. g2: goed, behalve Kraagdoos 8g: V943 |
| G-14 | chitsu-B 3h; chitsu-A 3e; d4 8h | "Vouw vel … losjes voor en houd het boven zijn plaats", terwijl het vel vlak getekend is (Chitsu 3e en 3h, D4 8h). | hindert | **Hersteld**: V930 (`h27-097-blind-g1-beelden`). g2: goed |
| G-15 | d2 8c; o5 6c | Legplanken drogen (D2 8c, O5 6c): de zin vraagt gewicht, drogen en de mallen weghalen; het beeld toont wrijven (zigzagpijl en het teken aanwrijven). | hindert | **Hersteld**: V917 (`h27-097-lijm-en-maat`). g2: goed |
| G-16 | d7 12c | D7 12c: de zigzagpijl voor het aandrukken van de twee platen BP ligt op klep MK, die los moet blijven. | hindert | **Hersteld**: V918 (`h27-097-lijm-en-maat`). g2: goed |
| G-17 | d7 16a | D7 16a tot en met 16c: de kap gaat over de doos heen, maar zin en beeld zeggen "Schuif de kap in vak 1" en tekenen een opening op het eind van de doos. | hindert | **Hersteld**: V919 (`h27-097-lijm-en-maat`). g2: goed |
| G-18 | d2 Nodig, 08.svg; o3a Nodig, 13.svg | Namen van stroken onder Nodig. D2 stap 5: P31, P32 (22 breed) en P33, P34 (20 breed) heten precies gelijk, zonder binnen of buiten. | hindert | **Hersteld**: V931 (`h27-097-blind-g1-beelden`). g2: goed |
| G-19 | veelhoek 4c | Veelhoek 4c: de strook hoort aan de binnenkant, maar de pijlen beginnen buiten en wijzen tegen de buitenkant; de voorste wanden zijn doorzichtig met papier ervoor. | hindert | **Hersteld**: V932 (`h27-097-blind-g1-beelden`). g2: goed |
| G-20 | veelhoek 3k | Veelhoek 3k: "Knip de inkepingen en vouw de onderrand om". In het beeld is geen knip of schaar te zien en de inkepingen zijn al open. | klein | **Hersteld**: V933 (`h27-097-blind-g1-beelden`). g2: goed |
| G-21 | d7 5c | D7 5c: de zin zegt "tegen de bak en tegen klep MK", maar MK staat niet in het beeld. Het stuk papier op de klep lijkt al te staan, zonder eigen pijl. | klein | **Hersteld**: V934 (`h27-097-blind-g1-beelden`). g2: goed |
| G-22 | d2 9g | D2 9g: "Zet de deur met DD op het vel". Het ingelijmde vel P10, P11 ligt achter de deur en is nergens te zien; de zichtbare DD is de bovenste. | hindert | **Hersteld**: V940 (`h27-097-blind-g1-beelden`). g2: goed |
| G-23 | d2 12b; veelhoek 3n | De richtlijnen staan op de hoeken van de rechthoek om het deel, niet op het deel zelf: bij de driehoek MD1 en de achthoek zweven oranje streepjes los boven de tafel (ook in beeld-330, het kruisvormige vel). | klein | **Hersteld**: V935 (`h27-097-blind-g1-beelden`). g2: goed |
| G-24 | bakkentoren-d5 15c; bakkentoren-d5 11b; bakkentoren 12b; o1-pennenbak 4c; bakkentoren 12c | Een voorgevouwen binnenvel boven of in de bak: de oranje contour is niet gesloten, de lijnen kruisen in de hoeken en verborgen randen lopen dwars over de bodem. | hindert | **Deels hersteld**: V941 (`h27-097-blind-g1-beelden`, `h27-097-blind-g2`), V944. g2: het vel boven de opening goed; het vel bij het gladstrijken: O-097-66, vraag bij STOP 3 |
| G-25 | chitsu-B 5d | Chitsu B 5d: "Druk het papier in elke spleet", maar er staan alleen wrijfpijlen in de vier spleten bij S1 en S2 en geen in de vier spleten naar F1 en F2. | klein | **Hersteld**: V926 (`h27-097-blind-g1-details`, `h27-097-blind-g2`). g2: goed |
| G-26 | kraagdoos 5c | Kraagdoos 5c: de 2,8 bij "Knip de hoeken af" ligt in de loep op de tafel, buiten de kniplijn; de lezer weet niet wat hij meet. | hindert | **Hersteld**: V936 (`h27-097-blind-g1-beelden`). g2: goed |
| G-27 | d7 vel, 25.svg | D7, vel met KU2: bij de halve maan staat alleen 34,75; straal en breedte ontbreken. De 115,5 van KA1 staat in de opening van de boog en leest als de breedte. | hindert | **Hersteld**: V937 (`h27-097-blind-g1-beelden`, `h27-097-blind-g2`). g2: goed |
| G-28 | o3a 9a; o3 10a | Tekeningen waarin iets kleins wordt afgedekt. O3a 9a: in de loep dekt het getal 3 de 10 af ("1C") en de code K2 ontbreekt. | klein | **Hersteld**: V928 (`h27-097-blind-g1-details`). g2: goed |
| G-29 | d3 8j | Kubus 8j "Draai het deksel terug": het label 180° staat oranje op donkerblauw en over de rand, en is bijna niet te lezen. | klein | **Hersteld**: V938 (`h27-097-blind-g1-beelden`). g2: het label goed; wat er draait: V942 |
| G-30 | bakkentoren 2b; bakkentoren-d5 13b; d3 2c | "Lijm de zijrand van WK en zet hem tegen de rand van DD" (ook G op F, BZL op A): zonder de zin is niet te zien of de wand op of naast de plaat komt; het groen staat op de vaste plaat en niet op de wand. | klein | **Gesloten**: de zin zegt "tegen de rand van" (V718); lijm op de wand of op de plaat geeft dezelfde verbinding |
| G-31 | chitsu-A 3a; chitsu-B 3c; chitsu-A 5c; chitsu-A Nodig, 05.svg | Chitsu A, B en C: P1, P2 en P3 zijn zowel platen karton als vellen papier of linnen, in één beeld en onder Nodig. | hindert | **Al bekend**: O-097-60 (groep L); geldt ook voor Chitsu A. De handeling is steeds goed gelezen |
| G-32 | d2 11b | D2 11b: twee losse platen MD met het teken "10 min drogen onder gewicht", terwijl niets gelijmd is. De eerste plaat heet in 11a MD1 en in 11b MD. | klein | **Al bekend**: O-097-48 (de droogtijd onder "Nodig"). Het teken in het beeld is hersteld: V939 (`h27-097-blind-g1-beelden`) |
| G-33 | d3 5f | Kubus 5f: losse blauwe hoekpunten van het vel van de bak steken bij BZR en BZL in de lucht uit. | klein | **Al bekend**: O-097-57, vraag bij STOP 3; Kubus 5f hoort erbij |
| G-34 | o1-pennenbak 5d; chitsu-A 2e; d6 6e; d7 14d; d6 4e | Volle of kleine vouwbeelden waarvan de handeling met de zin klopt: flappen haaks (Pennenbak 5d), de hoekvouw (Chitsu 2e), twee vouwen in één beeld (D6 6e), de tandjes bij de halve maan (D7 14d) en het vak van de koker met drie wrijfpijlen (D6 4e). | klein | **Al bekend**: eerder gesloten of verwerkt (V790, V791, V904); de handeling klopt met de zin |
| G-35 | magneetdoos 3g; chitsu-B 4f | Twee proefbeelden: Magneetdoos 3g (K4 ligt over B2, dus de voorwand lijkt te ontbreken) en Chitsu 4f (pen en lus hebben allebei een oranje rand). | klein | **Gesloten**: "Houd K4 tegen B2" en "de lus gaat over de pen" zeggen het; geen pijl in 3g is een eerder besluit na een blinde lezer |
| G-36 | bakkentoren-d5 vel, 23.svg | Vellen karton: de blauwe snijlijn ligt op de velrand. De lezer vraagt of hij daar ook moet snijden (ook in vel-8, vel-14 en vel-20, daar als goed geteld). | klein | **Gesloten**: de snijlijn op de velrand is een besluit van de gebruiker (HT6 d, V249, V264); alle maten goed gelezen |
| G-37 | chitsu-C vel, 16.svg | Linnen vel van Chitsu C: de pijlen van de looprichting van P4 en P5 staan naast elkaar buiten hun deel, en de details staan op 1× met teksten over de snijlijnen. | klein | **Al bekend**: V728 en O-097-19 (6), (13), (15), groep L; vel-5 hoort erbij |
| G-38 | d2 8a | D2 8a: in de loep lijkt de lijm maar op de halve dikte van de legplank te zitten, en er staat geen "× 2". | klein | **Gesloten**: de zin zegt "alle legplanken" en de lezer smeerde de goede drie randen in |
| G-39 | chitsu-C 6b; o1-pennenbak 7a; bakkentoren 14a; chitsu-B 6a; d2 Nodig, 21.svg | Beelden "Klaar" zonder pijl of teken (Chitsu C 6b, Pennenbak 7a, Bakkentoren 14a, Chitsu B 6a) en Nodig van een montagestap zonder eerder gemaakte delen (D2 stap 13). | klein | **Gesloten**: een vinkje of een lijst van eerder gemaakte delen zou nieuw zijn (W17); eerder zo gesloten (V357, G-9 van 0.9.6) |

## De punten van g2

| Nr. | Beelden | Wat | Slot |
| --- | --- | --- | --- |
| G2-1 | Kubus 8j (055), Middenklep 9a (068) | "Draai het deksel om": alleen het deksel had de contour, maar het zit met linnen vast. De hele doos moet om. | **Hersteld**: V942 (`h27-097-blind-g2`) |
| G2-2 | Kraagdoos 8g (075) | De omslag van het kraagvel gaat over de rand naar buiten; de lezer wreef binnen. | **Hersteld**: V943 (`h27-097-blind-g2`) |
| G2-3 | Magneetdoos 3a (019) | Lopen 11 en 10,5 tot het midden of tot de rand van de inkeping? | **Hersteld**: V946 (`h27-097-blind-g2`) |
| G2-4 | D2 13c (076), 13d (017) | De 2 mm van MD1 is niet te plaatsen; de voorrand lag achteraan. | **Hersteld**: V949 (`h27-097-blind-g2`) |
| G2-5 | O3 10b (077) | De 2 van de spleet is aan de buitenrand gelezen; alleen hier stond de spleet niet in de loep. | **Hersteld**: V948 (`h27-097-blind-g2`) |
| G2-6 | D2 11b (057), D7 stap 12 (nodig-5) | "Ik zou het niet weten": een los deel klaarleggen; "Nodig" zonder eerder gemaakte delen. | **Gesloten**: de zin noemt de handeling en de kop de delen; een nieuw teken of een nieuwe lijst mag niet (W17). Zoals G-39 |
| G2-7 | 047, 063, 081, 115 | Waar langs de rand komt het lipje met de pen? De maat staat alleen onder "Let op". Verder goed gelezen. | **Open**: O-097-72 |
| G2-8 | Bakkentoren 13b (090) | De 34 staat vlak naast bak 1. Goed gelezen, met twijfel. | **Open**: O-097-71 |
| G2-9 | O4 9e (008), Chitsu C 4e (048) | De lijm bij de uiteinden van de band is niet bij elk uiteinde te zien. Goed gelezen. | **Open**: O-097-73 |
| G2-10 | Pennenbak 4c (083), D6 4c (043), Bakkentoren 12c (032) | De losse flappen bij "Strijk vel … glad op de bodem" zijn onleesbaar; de handeling is goed gelezen. | **Open**: O-097-66, als bewijs bij de vraag voor STOP 3 |
| G2-11 | O3 4e (092), D7 7a (056), Chitsu 3b en 3e (031, 012) | Drie kleine verschillen tussen kaarten, zonder leesfout. | **Open**: O-097-74 |

## Na g2 hersteld, dus niet opnieuw blind gelezen

Er is geen derde lezing. Wat hieronder staat, heeft geen lezer zonder context gezien. Het is vastgelegd in `tests/h27-097-blind-g2.test.ts`, en ik heb de beelden na het herstel als PNG bekeken.

| Besluit | Beelden | Van wie |
| --- | --- | --- |
| V942 | D3 8a en 8j, D7 9a en 9d: "Draai de doos om." en "Draai de doos terug." | G2-1 |
| V943 | Kraagdoos 8g en 8l: "… buiten aan tegen wand D." | G2-2 |
| V944 | Kraagdoos 8b en 8i: de omslag staat weer duidelijk schuin | nakijker (L11-1) |
| V945 | D4 4e en 4g: "10 mm op SZ L en onder de doos." | nakijker (L11-3) |
| V946 | Magneetdoos 3a, en elke modulaire doos met ingelaten magneten in de voorwand | G2-3 |
| V947 | een voetlijn per los stuk: Theedoos met magneten 15b en 19b | nakijker (L11-2) |
| V948 | O3 10b | G2-5 |
| V949 | D2 13c, 13d, 13g en 13h | G2-4 |

Ook veranderd en niet blind gelezen: de Engelse zin "Spread glue on …, where … will go." (V918, L11-4). De Engelse handleidingen zijn in beide rondes niet gelezen.

Zelf bekeken na het herstel: D2 13c, 13d, 13e en 13h; D3 8a en 8j; D4 4e; D7 9a; Kraagdoos 8b, 8g en 8i; Magneetdoos 3a; de modulaire Magneetdoos met lade 3a; O2 10b; O3 9b en 10b; O3a 10b en 11b; O4 11b; Theedoos met magneten 15b en 19b. Wat ik zag en niet herstelde: de loep van Theedoos 15b staat op een lege wand (O-097-70).

## Open na g2

De punten staan met hun keuzes in `docs/status/0.9.7-omzetten.md` onder "Open": O-097-51 (G-3), O-097-57, O-097-60, O-097-65 tot en met O-097-75.
