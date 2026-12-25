# Herzien per kaart: voorbereiding van de meting (HZ1–HZ3)

**Datum:** 25 december 2026.
**Stap B van ronde 0.9.6 (versie 0.9.7).** Branch `0.9.7-omzetten`, commit `aad7d201`.

Dit rapport bereidt "herzien per kaart" voor (plan 0.9.7, 3.2 en stap C2). Het is gemaakt door te lezen: de nullijn, de testhelpers, de tests, `kern/herzien.ts`, `kern/instructie/proef.ts`, de templates en de referenties in `tests/referenties/`. Er is niets gedraaid (geen test, geen build) en geen bestaand bestand veranderd. **Niet nagegaan:** elk getal "met herzien aan" (dat is de meting van de hoofdsessie; de getallen van het plan 0.9.7, 3.2 staan hier alleen ter vergelijking); of het meetscript van hoofdstuk 2 loopt (het is geschreven, niet gedraaid); de tweede INV1 van Chitsu per maat (afgeleid uit de code, niet gemeten); welke beelden de 4 × BC3 van Chitsu per maat zijn (de nullijn bewaart één voorbeeld per ontwerp).

## 1. De nullijn per kaart en per maat (herzien uit)

Bron: `tests/fixtures/0.8.5/nullijn.json` (`ontwerpen: 57`; `perOntwerp`). Een punt (·) is 0. Alle andere controles van `CONTROLES` (50 codes) staan voor alle 57 ontwerpen op 0. De kolom "Zonder BC2b en BC3x" is het totaal min die twee: een **ondergrens** voor "telt", want de nullijn zegt niet in welke stap een BC2b of BC3x valt.

| Kaart (id) | Naam | Template | Preset | Maat | BC2b | BC3x | BC2 | BC3 | BC15 | BC18 | BC19 | BC22 | BC23 | INV1 | INV3 | Totaal | Zonder BC2b en BC3x |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| kraagdoos | Doosje met kraag | kraagdoos | – | standaard | 25 | 8 | · | · | · | · | · | · | 1 | · | 1 | 35 | 2 |
| kraagdoos | Doosje met kraag | kraagdoos | – | klein | 25 | 7 | · | · | · | · | · | · | 1 | · | 1 | 34 | 2 |
| kraagdoos | Doosje met kraag | kraagdoos | – | groot | 22 | 7 | · | · | · | · | · | · | 1 | · | 1 | 31 | 2 |
| **kraagdoos** | | | | **3 maten** | **72** | **22** | · | · | · | · | · | · | **3** | · | **3** | **100** | **6** |
| o1 | Vakkenbak | o1 | – | standaard | 9 | · | · | · | · | · | · | · | · | · | · | 9 | 0 |
| o1 | Vakkenbak | o1 | – | klein | 9 | · | · | · | · | · | · | · | · | · | · | 9 | 0 |
| o1 | Vakkenbak | o1 | – | groot | 9 | · | · | · | · | · | · | · | · | · | · | 9 | 0 |
| **o1** | | | | **3 maten** | **27** | · | · | · | · | · | · | · | · | · | · | **27** | **0** |
| o1-pennenbak | Pennenbak | o1 | pennenbak | standaard | 8 | 1 | · | · | · | · | · | · | · | · | · | 9 | 0 |
| o1-pennenbak | Pennenbak | o1 | pennenbak | klein | 8 | 1 | · | · | · | · | · | · | · | · | · | 9 | 0 |
| o1-pennenbak | Pennenbak | o1 | pennenbak | groot | 8 | 1 | · | · | · | · | · | · | · | · | · | 9 | 0 |
| **o1-pennenbak** | | | | **3 maten** | **24** | **3** | · | · | · | · | · | · | · | · | · | **27** | **0** |
| o2 | Scharnierdoos | o2 | – | standaard | 5 | 1 | · | · | · | · | · | · | · | · | · | 6 | 0 |
| o2 | Scharnierdoos | o2 | – | klein | 5 | 1 | · | · | · | · | · | · | · | · | · | 6 | 0 |
| o2 | Scharnierdoos | o2 | – | groot | 6 | 3 | · | · | · | · | 1 | · | · | · | · | 10 | 1 |
| **o2** | | | | **3 maten** | **16** | **5** | · | · | · | · | **1** | · | · | · | · | **22** | **1** |
| o3a | Clamshell | o3a | – | standaard | 6 | · | · | · | · | · | · | · | · | · | · | 6 | 0 |
| o3a | Clamshell | o3a | – | klein | 8 | · | · | · | · | · | · | · | · | · | · | 8 | 0 |
| o3a | Clamshell | o3a | – | groot | 7 | · | · | · | · | · | · | · | · | · | · | 7 | 0 |
| **o3a** | | | | **3 maten** | **21** | · | · | · | · | · | · | · | · | · | · | **21** | **0** |
| o3 | Clamshell met lade | o3 | – | standaard | 17 | 7 | · | · | · | · | · | · | · | · | · | 24 | 0 |
| o3 | Clamshell met lade | o3 | – | klein | 18 | 6 | · | · | · | · | 1 | · | · | · | · | 25 | 1 |
| o3 | Clamshell met lade | o3 | – | groot | 18 | 8 | · | · | · | · | 1 | · | · | · | · | 27 | 1 |
| **o3** | | | | **3 maten** | **53** | **21** | · | · | · | · | **2** | · | · | · | · | **76** | **2** |
| o4 | Kabinet | o4 | – | standaard | 14 | 1 | · | · | · | · | · | · | · | · | · | 15 | 0 |
| o4 | Kabinet | o4 | – | klein | 14 | 1 | · | · | · | · | · | · | · | · | · | 15 | 0 |
| o4 | Kabinet | o4 | – | groot | 14 | 1 | · | · | · | · | · | · | · | · | · | 15 | 0 |
| **o4** | | | | **3 maten** | **42** | **3** | · | · | · | · | · | · | · | · | · | **45** | **0** |
| o5 | Ladekast | o5 | – | standaard | 16 | · | · | · | · | · | · | · | · | · | · | 16 | 0 |
| o5 | Ladekast | o5 | – | klein | 16 | · | · | · | · | · | 2 | · | · | · | · | 18 | 2 |
| o5 | Ladekast | o5 | – | groot | 16 | · | · | · | · | · | 2 | · | · | · | · | 18 | 2 |
| **o5** | | | | **3 maten** | **48** | · | · | · | · | · | **4** | · | · | · | · | **52** | **4** |
| chitsu-A | Chitsu A | chitsu | A | standaard | 1 | · | · | · | · | · | · | · | · | · | · | 1 | 0 |
| chitsu-A | Chitsu A | chitsu | A | klein | 1 | · | · | 4 | · | · | · | · | · | 2 | · | 7 | 6 |
| chitsu-A | Chitsu A | chitsu | A | groot | 1 | · | · | 4 | · | · | · | · | · | 2 | · | 7 | 6 |
| **chitsu-A** | | | | **3 maten** | **3** | · | · | **8** | · | · | · | · | · | **4** | · | **15** | **12** |
| chitsu-B | Chitsu B | chitsu | B | standaard | 1 | · | · | · | · | 3 | · | · | · | · | · | 4 | 3 |
| chitsu-B | Chitsu B | chitsu | B | klein | 1 | · | · | 4 | · | 3 | · | · | · | 2 | · | 10 | 9 |
| chitsu-B | Chitsu B | chitsu | B | groot | 1 | · | · | 4 | · | 3 | · | · | · | 2 | · | 10 | 9 |
| **chitsu-B** | | | | **3 maten** | **3** | · | · | **8** | · | **9** | · | · | · | **4** | · | **24** | **21** |
| chitsu-C | Chitsu C | chitsu | C | standaard | 1 | · | · | · | · | 3 | · | · | · | · | · | 4 | 3 |
| chitsu-C | Chitsu C | chitsu | C | klein | 1 | · | · | 4 | · | 3 | · | · | · | 2 | · | 10 | 9 |
| chitsu-C | Chitsu C | chitsu | C | groot | 1 | · | · | 4 | · | 3 | · | · | · | 2 | · | 10 | 9 |
| **chitsu-C** | | | | **3 maten** | **3** | · | · | **8** | · | **9** | · | · | · | **4** | · | **24** | **21** |
| bakkentoren | Bakkentoren – diagonaal open | bakkentoren | – | standaard | 15 | 7 | · | · | · | · | · | · | · | · | · | 22 | 0 |
| bakkentoren | Bakkentoren – diagonaal open | bakkentoren | – | klein | 18 | 6 | · | · | · | · | · | · | · | · | · | 24 | 0 |
| bakkentoren | Bakkentoren – diagonaal open | bakkentoren | – | groot | 20 | 6 | · | · | · | · | · | · | · | · | · | 26 | 0 |
| **bakkentoren** | | | | **3 maten** | **53** | **19** | · | · | · | · | · | · | · | · | · | **72** | **0** |
| bakkentoren-d5 | Bakkentoren – vierkant open (D5) | bakkentoren | d5 | standaard | 19 | 1 | · | · | · | · | · | · | · | · | · | 20 | 0 |
| bakkentoren-d5 | Bakkentoren – vierkant open (D5) | bakkentoren | d5 | klein | 19 | 5 | · | · | · | · | · | · | · | · | · | 24 | 0 |
| bakkentoren-d5 | Bakkentoren – vierkant open (D5) | bakkentoren | d5 | groot | 15 | 5 | · | · | · | · | · | · | · | · | · | 20 | 0 |
| **bakkentoren-d5** | | | | **3 maten** | **53** | **11** | · | · | · | · | · | · | · | · | · | **64** | **0** |
| d2 | Ladekast met diagonale deuren | d2 | – | standaard | 31 | 3 | 2 | · | · | · | · | · | 1 | · | · | 37 | 3 |
| d2 | Ladekast met diagonale deuren | d2 | – | klein | 31 | 4 | · | · | · | · | 1 | · | 1 | · | · | 37 | 2 |
| d2 | Ladekast met diagonale deuren | d2 | – | groot | 30 | 4 | · | · | · | · | 1 | · | 1 | · | · | 36 | 2 |
| **d2** | | | | **3 maten** | **92** | **11** | **2** | · | · | · | **2** | · | **3** | · | · | **110** | **7** |
| d3 | Kubus – diagonale klep | d3 | – | standaard | 14 | 12 | · | · | · | · | · | · | · | · | · | 26 | 0 |
| d3 | Kubus – diagonale klep | d3 | – | klein | 14 | 12 | · | · | · | · | · | · | · | · | · | 26 | 0 |
| d3 | Kubus – diagonale klep | d3 | – | groot | 14 | 2 | · | · | · | · | · | · | · | · | · | 16 | 0 |
| **d3** | | | | **3 maten** | **42** | **26** | · | · | · | · | · | · | · | · | · | **68** | **0** |
| d4 | Vleugelkubus | d4 | – | standaard | 14 | · | · | · | · | · | · | · | · | · | · | 14 | 0 |
| d4 | Vleugelkubus | d4 | – | klein | 12 | · | · | · | 2 | · | · | 2 | · | · | · | 16 | 4 |
| d4 | Vleugelkubus | d4 | – | groot | 11 | · | · | · | 2 | · | · | 2 | · | · | · | 15 | 4 |
| **d4** | | | | **3 maten** | **37** | · | · | · | **4** | · | · | **4** | · | · | · | **45** | **8** |
| d6 | Molenwiek | d6 | – | standaard | 12 | 1 | · | · | · | · | · | · | · | · | · | 13 | 0 |
| d6 | Molenwiek | d6 | – | klein | 12 | 1 | · | · | · | · | · | · | · | · | · | 13 | 0 |
| d6 | Molenwiek | d6 | – | groot | 12 | 1 | · | · | · | · | · | · | · | · | · | 13 | 0 |
| **d6** | | | | **3 maten** | **36** | **3** | · | · | · | · | · | · | · | · | · | **39** | **0** |
| d7 | Middenklep met kopkappen | d7 | – | standaard | 14 | 3 | · | · | · | · | · | · | · | · | · | 17 | 0 |
| d7 | Middenklep met kopkappen | d7 | – | klein | 14 | 3 | · | · | · | · | · | · | · | · | · | 17 | 0 |
| d7 | Middenklep met kopkappen | d7 | – | groot | 14 | 3 | · | · | · | · | · | · | · | · | · | 17 | 0 |
| **d7** | | | | **3 maten** | **42** | **9** | · | · | · | · | · | · | · | · | · | **51** | **0** |
| veelhoek | Veelhoekbak | veelhoek | – | standaard | 10 | 2 | · | · | · | · | · | · | · | · | · | 12 | 0 |
| veelhoek | Veelhoekbak | veelhoek | – | klein | 10 | 2 | · | · | · | · | · | · | · | · | · | 12 | 0 |
| veelhoek | Veelhoekbak | veelhoek | – | groot | 10 | 4 | · | · | · | · | · | · | · | · | · | 14 | 0 |
| **veelhoek** | | | | **3 maten** | **30** | **8** | · | · | · | · | · | · | · | · | · | **38** | **0** |
| **Alle 57** | | | | | **697** | **141** | **2** | **24** | **4** | **18** | **9** | **4** | **6** | **12** | **3** | **920** | **82** |

Wat de nullijn verder zegt (veld `voorbeelden`, één eerste fout per ontwerp en controle):

| Controle | Kaart, maat | Eerste fout | Stap (uit `tests/referenties/<kaart>.json`) |
|---|---|---|---|
| INV3 | kraagdoos, alle 3 | "blok binnenbodem (binnenbodem, 111 × 71 × 2,4) heeft geen regel in de stuklijst" | geen stap (kern) |
| BC23 | kraagdoos, alle 3 | "beeld 11b: schuiven zonder pijl en zonder richtlijnen" | 11 Deksel passen |
| BC23 | d2, alle 3 | "beeld 11b: plaatsen zonder pijl en zonder richtlijnen" | 11 Middendriehoeken bouwen |
| BC2 | d2, standaard (2) | "beeld 7d: 58 % zichtbaar" | 7 Romp binnen bekleden |
| BC19 | o2 groot | "beeld 4f: vel P2 ligt niet op B1, B2" | 4 Bak binnen bekleden |
| BC19 | o3 klein, groot | "beeld 4g: vel P4 ligt niet op RA, RV" | 4 Romp binnen bekleden |
| BC19 | o5 klein, groot (2 elk) | "beeld 3i: vel P1 ligt niet op P4" | 3 Romp buiten bekleden |
| BC19 | d2 klein, groot | "beeld 7e: vel P17 ligt niet op P1, P4" | 7 Romp binnen bekleden |
| INV1 | chitsu A, B, C: klein, groot (2 elk) | "S2 en P1 overlappen 34 mm³" (klein A), 55 (groot A), 34,8 en 55,8 (B, C) | geen stap (kern) |
| BC3 | chitsu A, B, C: klein, groot (4 elk) | "beeld 4e: S2 en P1 overlappen …" | 4 Kast: sluiting |
| BC18 | chitsu B, C: alle 3 (3 elk) | "beeld 2c: vel P2: 57 panelen" (standaard), 79 (klein, groot) | 2 Kast buiten bekleden |
| BC2b | chitsu A, B, C: alle 3 (1 elk) | "beeld 4c: 0 % zichtbaar als de geest afdekt" | 4 Kast: sluiting (geen bekleedstap: telt dus) |
| BC2b | kraagdoos, alle 3 (eerste van 25, 25, 22) | "beeld 2d: 52 % zichtbaar als de geest afdekt" (53 % bij klein) | 2 `bak.skelet`, soort bouw (geen bekleedstap: telt dus) – *toegevoegd bij het nakijken* |
| BC2b | d4, alle 3 (eerste van 14, 12, 11) | "beeld 4a: 0 % zichtbaar als de geest afdekt" (13 % klein, 9 % groot) | 4 `samen.schalenScharnier`, soort samenvoegen (geen bekleedstap: telt dus) – *toegevoegd bij het nakijken* |
| BC15 | d4 klein, groot (2 elk) | "scharnier SZL-C1.buiten: middellijn 2.25 mm naast de spleet (4d)" | 4 Schalen: scharnieren van linnen |
| BC22 | d4 klein, groot (2 elk) | "beeld 4a: 17 woorden: …" | 4 Schalen: scharnieren van linnen |

Buiten de nullijn: BC2c staat niet in `CONTROLES`. Van de oude kaarten heeft alleen `bakkentoren@standaard` bekende BC2c: 2 (beelden 6d en 6i; `tests/fixtures/0.9.4/bekend-094.json`). Voor HZ5n (de lijst `BEKEND_094` leeg) moet dat ene ontwerp dus ook op 0.

**Scherpere ondergrens (toegevoegd bij het nakijken).** Het eerste voorbeeld van BC2b en BC3x van elk van de 57 ontwerpen is naast de stappenlijst van de standaardkaart gelegd (`tests/referenties/<kaart>.json`, veld `stappen[].soort`). Bij drie templates ligt het eerste voorbeeld van BC2b buiten een bekleedstap: Chitsu (4c, sluiting), Kraagdoos (2d, bouw) en D4 (4a, samenvoegen). Alle andere eerste voorbeelden (BC2b en BC3x) liggen in een bekleedstap. Per ontwerp telt dus ten minste één BC2b mee bij deze drie:

| Kaart | Zonder BC2b en BC3x | + BC2b buiten een bekleedstap (ten minste) | Ondergrens "telt", herzien uit |
|---|---|---|---|
| kraagdoos | 6 | 3 | **9** |
| d4 | 8 | 3 | **11** |
| chitsu-A | 12 | 3 | **15** |
| chitsu-B, chitsu-C | 21 elk | 3 elk | **24** elk |
| de andere 14 kaarten | samen 14 (o2 1, o3 2, o5 4, d2 7; de rest 0) | 0 bewezen | gelijk aan de kolom van de grote tabel |
| **Alle 57** | 82 | 15 | **97** |

Voorbehoud: het stapnummer is dat van de standaardmaat; voor klein en groot is aangenomen dat de stappenlijst gelijk is (niet gemeten). Meer dan het eerste voorbeeld bewaart de nullijn niet: het echte getal "telt" met herzien uit ligt tussen 97 en 920 en is niet bekend.

`tests/fixtures/0.8/nieuw-08.json` (de 19 kaarten in de standaardmaat plus 2 fixtures): alles 0, behalve BC2 = 2 bij d2; `v18` = 0.

## 2. De meting van 3.2 herhalen zonder de repo te veranderen

### 2.1 Welke functie geeft de foutenlijst

| Functie | Plaats | Handtekening | Geeft |
|---|---|---|---|
| `composities()` | `tests/helpers/composities.ts:86` | `(): Compositie[]` (`{ id, kaart, variant, maak }`) | elke kaart van `KAARTEN` × 3 maten (`MAATVARIANTEN`, regel 41: standaard 1, klein 0,8, groot 1,3). Een ontwerp: `schaal(nieuwOntwerpVan(template, "nl", preset, naam), factor)` (regel 61 en 93): alle invoer van de template × de factor, op 0,1; aantallen blijven; daarna `vulBekleding`. |
| `proefLicht(c)` | `composities.ts:128` | `(c): { o?, r?, fouten }` | `bereken` en INV1–INV7 |
| `proef(c, zie?, ook?)` | `composities.ts:157` | `(c): Uitkomst` (`Record<string, string[]>`) | alle fouten per controle, **zonder** splitsing. Hiermee is de nullijn gemaakt (`tests/composities.zwaar.test.ts:26-27`). |
| `proefNieuw(c, hash?)` | `composities.ts:1684` | `(c): { fouten: Uitkomst; bekend: Record<string, number>; bc2c: string[] }` | **de maat van een modulaire doos**: `fouten` = wat telt; `bekend` = aantal per code; `bc2c` = BC2c die niet bekend is. Dit gebruikt de matrix (`tests/h27-matrix.zwaar.test.ts:40-48`). |
| `beeldproef(o, r, hulp)` | `src/boxbuilder/kern/instructie/proef.ts:45` | `Record<string, string[]>` | de beeldcontroles (`BEELDPROEF`, regel 42), zonder INV |
| `oordeel(o, r, hulp)` / `splitsBekend` | `proef.ts:173` / `proef.ts:153` | `Oordeel` (`{ fouten: ProefFout[]; bekend: number }`) | dezelfde splitsing in de kern (voor de Studio); zonder INV en zonder BC2c |

Er is **geen** omgevingsvariabele die `herzien` aanzet (`src/boxbuilder/kern/` leest `process.env` nergens). Bestaande variabelen van de test: `GEVAL=o4` (begin van het id), `BIJWERKEN=1` (schrijft `nullijn.json`: niet gebruiken), `BC2C_TELLING=<pad>` (`tests/composities.zwaar.test.ts:5-6, 12, 20, 30`).

### 2.2 "Telt" tegenover "bekend"

- **Bekend:** een fout van `BC2b` of `BC3x` (`BEKEND_IN_BEKLEEDSTAP`, `proef.ts:108`) in een beeld van een stap met `soort === "bekleed"` (`proef.ts:161`; in de helper: `composities.ts:1712-1717`, het stapnummer uit "beeld <nummer>…"). Daarbij per ontwerp de vaste lijsten `BEKEND_090`, `_091`, `_092` (alleen modulaire ids) en `BEKEND_094` (BC2c; van de oude kaarten alleen `bakkentoren@standaard`).
- **Telt:** al het andere: `bereken`, INV1–INV7, N45, elke andere BC, en ook BC2b en BC3x in een stap die geen bekleedstap is (bouwen, scharnieren, sluiting, samenvoegen, klaar). En BC2c die niet in `BEKEND_094` staat.
- De eis voor een modulaire doos: telt = 0, BC2c = [], en bekend per code ≤ het getal in `nullijn-modulair.json` (`h27-matrix.zwaar.test.ts:46-48`).

### 2.3 Herzien tijdelijk aanzetten

`HERZIEN_085` is in TypeScript `readonly`, maar bij het draaien een gewone array (`src/boxbuilder/kern/herzien.ts:8`; geen `Object.freeze`). `herzien()` (regel 9) en alle plaatsen die `HERZIEN_085.includes(...)` schrijven, lezen dezelfde array. Een testbestand kan dus vóór de eerste proef een template toevoegen: `(HERZIEN_085 as string[]).push("o2")`. Dat verandert geen bronbestand. De schakelaar kent alleen de template: Chitsu A, B en C gaan samen, de Pennenbak met `o1`, D5 met `bakkentoren`.

**Beperking (zoals in het plan, 3.2):** dit zet alleen de lijst om. Plaatsen die direct op `m.template === "modulair"` kijken, gaan niet mee, onder meer in `src/boxbuilder/kern/instructie/camera.ts`: regel 770 is het vangnet voor BC2b en BC2c (V614, `vangnetZicht`), regel 724 is iets anders (`voetDicht(b)`; verbeterd bij het nakijken: het rapport noemde beide "het vangnet"). In `src/` staan 32 regels met een vergelijking met `"modulair"` (eigen telling met Grep op `=== "modulair"` en `!== "modulair"`; 2 daarvan in `camera.ts`); welke daarvan beelden raken, staat in de inventaris. Zie `docs/0.9.7/stap-b/inventaris-kern.md` (hoofdstuk 3 en 8). Voor "de meting met al die plaatsen" is een tweede loop nodig met een proefwijziging **in de werkmap** (niet in de repo): in `camera.ts:770` `m.template === "modulair"` vervangen door `HERZIEN_085.includes(m.template)` (de import staat er al, `camera.ts:7`). Wil de hoofdsessie ook `voetDicht` meenemen, dan dezelfde vervanging in `camera.ts:724`; meet de twee wijzigingen dan apart, anders is niet te zien welke een getal verandert. Geef alle uitkomsten naast elkaar.

**Herzien raakt meer dan beelden (toegevoegd bij het nakijken).** De schakelaar wordt ook gelezen in `kern/materiaal.ts:65, 90` (meldingen kromtrekken en looprichting, kraft), `kern/bekleding/papier.ts:145` (looprichting van papierdelen) en `kern/kartonindeling.ts:508` (letter per stuk op het snijvel). De inventaris (`inventaris-kern.md`, R1–R3) leidt uit de code af dat een oud bestand daardoor geen andere stuklijst of melding krijgt. Dat is gelezen, niet gemeten: het meetscript hieronder telt alleen de proef, niet de stuklijst. Vergelijk bij de meting daarom ook laag 1 (`referentieLicht`, `scripts/referenties`) met herzien aan en uit; dat staat niet in het script.

### 2.4 Werkwijze

1. Maak een werkmap buiten de repo, van de commit: `mkdir -p <werkmap> && git -C /home/user/boxbuilder archive HEAD | tar -x -C <werkmap>` en `ln -s /home/user/boxbuilder/node_modules <werkmap>/node_modules`. (Niet nagegaan: of vitest met een gelinkte `node_modules` loopt. Zo niet: `npm ci` in de werkmap. Vitest kan een cache in `node_modules/.vite` schrijven; die map staat buiten git.)
2. Zet het script hieronder in `<werkmap>/tests/zz-meet-herzien.zwaar.test.ts`.
3. Controle van het script, herzien uit: `cd <werkmap> && ZWAAR=1 MEET_UIT=<pad>/uit.json npx vitest run tests/zz-meet-herzien.zwaar.test.ts --no-file-parallelism`. Verwacht: per ontwerp en per code `telt + bekend` = het getal van `nullijn.json`, of lager. De som `telt + bekend` van het script is dan 922, niet 920: `bekend` bevat ook de 2 × BC2c van `bakkentoren@standaard` (`BEKEND_094`), en BC2c staat niet in de nullijn (verbeterd bij het nakijken). Het script meldt alleen een getal dat hóger is dan de nullijn ("BOVEN DE NULLIJN"), niet een getal dat lager is.
4. Meting: hetzelfde met `HERZIEN_AAN=alle MEET_UIT=<pad>/aan.json`. Eén template: `HERZIEN_AAN=o2 GEVAL=o2`. Per template meten geeft hetzelfde als alles in één keer, want de lijst raakt alleen ontwerpen van die template.
5. Tweede meting met de proefwijziging van 2.3 in de werkmap: `MEET_UIT=<pad>/aan-vangnet.json`.
6. Pas draaien als de snelheidsmeting (SD3) klaar is. De duur is niet nagegaan (57 ontwerpen; de test `composities.zwaar` geeft elk ontwerp 120 s ruimte).

### 2.5 Het meetscript (voorstel; niet in de repo)

```ts
// Meting plan 0.9.7, 3.2 (stap B): de 19 oude kaarten × 3 maten, "telt" en "bekend" per controle, met herzien aan.
// ZWAAR=1 HERZIEN_AAN=alle MEET_UIT=/pad/aan.json npx vitest run tests/zz-meet-herzien.zwaar.test.ts --no-file-parallelism
// HERZIEN_AAN: leeg (uit), "alle", of templates met komma's ("o2,o3a"). GEVAL: begin van het id ("o2,chitsu").
import { writeFileSync } from "node:fs";
import { afterAll, describe, it } from "vitest";
import { HERZIEN_085 } from "../src/boxbuilder/kern/herzien";
import { composities, CONTROLES, leesNullijn, proefNieuw, telling } from "./helpers/composities";
import { TEMPLATES_085 } from "./helpers/kaarten-08";

const kies = process.env.GEVAL?.split(",");
const oud = composities()
  .map((c) => ({ c, template: c.maak().template }))
  .filter((x) => !TEMPLATES_085.includes(x.template) && (!kies || kies.some((k) => x.c.id.startsWith(k))));
// de schakelaar: bij het draaien een gewone array (kern/herzien.ts:8); vóór de eerste proef, daarna niet meer aanraken
const vraag = (process.env.HERZIEN_AAN ?? "").split(",").filter(Boolean);
const aan = vraag.includes("alle") ? [...new Set(oud.map((x) => x.template))] : vraag;
const lijst = HERZIEN_085 as string[];
for (const t of aan) if (!lijst.includes(t)) lijst.push(t);

type Rij = { id: string; kaart: string; variant: string; template: string; herzien: boolean; telt: Record<string, number>; bekend: Record<string, number>; teltTotaal: number; bekendTotaal: number; nullijn: Record<string, number>; boven: string[]; eerste: Record<string, string> };
const nul = leesNullijn().perOntwerp;
const rijen: Rij[] = [];
const nietNul = (t: Record<string, number>) => Object.fromEntries(Object.entries(t).filter(([, n]) => n > 0));
const som = (t: Record<string, number>) => Object.values(t).reduce((s, n) => s + n, 0);

describe(`meting herzien: ${aan.join(", ") || "uit"}`, () => {
  for (const { c, template } of oud) {
    it(c.id, () => {
      const uit = proefNieuw(c);
      const telt = nietNul(telling(uit.fouten));
      if (uit.bc2c.length) telt.BC2c = uit.bc2c.length;
      const bekend = nietNul(uit.bekend);
      const n0 = nietNul(nul[c.id] ?? {});
      // per code: telt + bekend hoger dan de nullijn = een getal dat stijgt (G23: dat mag niet zonder herstel)
      const boven = [...new Set([...Object.keys(telt), ...Object.keys(bekend)])]
        .filter((k) => k !== "BC2c" && (telt[k] ?? 0) + (bekend[k] ?? 0) > (n0[k] ?? 0))
        .map((k) => `${k}: ${(telt[k] ?? 0) + (bekend[k] ?? 0)} > ${n0[k] ?? 0}`);
      const eerste = Object.fromEntries(Object.entries(uit.fouten).filter(([, f]) => f.length).map(([k, f]) => [k, f[0]!]));
      if (uit.bc2c.length) eerste.BC2c = uit.bc2c[0]!;
      rijen.push({ id: c.id, kaart: c.kaart, variant: c.variant, template, herzien: lijst.includes(template), telt, bekend, teltTotaal: som(telt), bekendTotaal: som(bekend), nullijn: n0, boven, eerste });
    }, 120000);
  }
  afterAll(() => {
    const perKaart: Record<string, { template: string; telt: number; bekend: number; perCode: Record<string, { telt: number; bekend: number }> }> = {};
    for (const r of rijen) {
      const k = (perKaart[r.kaart] ??= { template: r.template, telt: 0, bekend: 0, perCode: {} });
      k.telt += r.teltTotaal;
      k.bekend += r.bekendTotaal;
      for (const [code, n] of Object.entries(r.telt)) (k.perCode[code] ??= { telt: 0, bekend: 0 }).telt += n;
      for (const [code, n] of Object.entries(r.bekend)) (k.perCode[code] ??= { telt: 0, bekend: 0 }).bekend += n;
    }
    const totaal = { ontwerpen: rijen.length, telt: rijen.reduce((s, r) => s + r.teltTotaal, 0), bekend: rijen.reduce((s, r) => s + r.bekendTotaal, 0) };
    const uit = { herzienAan: aan, controles: CONTROLES.length, totaal, perKaart, perOntwerp: rijen };
    if (process.env.MEET_UIT) writeFileSync(process.env.MEET_UIT, JSON.stringify(uit, null, 1) + "\n");
    console.log(`herzien aan: ${aan.join(", ") || "geen"}; ontwerpen ${totaal.ontwerpen}; telt ${totaal.telt}; bekend ${totaal.bekend}`);
    for (const [kaart, k] of Object.entries(perKaart)) console.log(`${kaart} (${k.template}): telt ${k.telt}, bekend ${k.bekend} | ${Object.entries(k.perCode).map(([c, n]) => `${c} ${n.telt}/${n.bekend}`).join(", ")}`);
    for (const r of rijen) if (r.boven.length) console.log(`BOVEN DE NULLIJN ${r.id}: ${r.boven.join("; ")}`);
  });
});
```

Opmerkingen bij het script:
- Het stelt geen eis (geen `expect`): het meet alleen. Een ontwerp dat gooit, staat als `bereken` of `N45` in "telt".
- `bekend` van `proefNieuw` bevat ook BC2c uit `BEKEND_094` (alleen `bakkentoren@standaard`).
- De regel "BOVEN DE NULLIJN" is de belangrijkste uitvoer voor STOP 1: een kaart waarvan BC2b of BC3x met herzien aan hóger wordt dan haar getal in `nullijn.json`, kan niet in de lijst zonder herstel (een getal mag alleen dalen).
- Vitest controleert geen typen; de cast `as string[]` is alleen voor de editor.

## 3. De fouten in de kern (O10 van het bouwplan 0.8.6, regel 61)

### 3.1 Kraagdoos, INV3: de binnenbodem staat niet in de stuklijst

- Het blok: `src/boxbuilder/kern/templates/kraagdoos3d.ts:32-42`: een blok met id en code `binnenbodem`, materiaal `karton` als de instelling `binnenbodem` "karton" is, maat plaat × `db`.
- De plaat zelf: `src/boxbuilder/kern/templates/kraagdoos.ts:101-112` (H4, A6: Li − 1 × Wi − 1, naar binnen afgerond; standaard 111 × 71). `db = t + 2p` (`kraagdoos.ts:81`): het blok is 2,4 dik, niet 2.
- De stuklijst: `src/boxbuilder/kern/templates/index.ts:73`: `karton: Object.values(m.delen)`, en `m.delen` is alleen A … H (`kraagdoos.ts:177`). De plaat staat in `maten.binnenbodem.plaat` en nergens in `r.karton`.
- De controle: `src/boxbuilder/kern/invarianten.ts:134-164` (INV3: elk kartonblok hoort bij een regel; de melding in regel 157).
- Vastgelegd als afwijking: `tests/invarianten.test.ts:19-30` (`AFWIJKINGEN`, met de exacte tekst; "bestaand gedrag sinds 0.1"). Het scherm Resultaat toont de plaat apart (`src/boxbuilder/ui/Resultaat.svelte:39-44`); de stuklijst (H14), de kartonindeling en de PDF lezen `r.karton`: daar ontbreekt de plaat. In het echt mist de bouwer dus één kartondeel op het snijvel.

**Wat herstel verandert.** Een regel voor de binnenbodem in `r.karton` (alleen met binnenbodem "karton"):
- de stuklijst van elk oud Kraagdoos-bestand krijgt één regel erbij (111 × 71, 1 ×, bij de standaardmaat); de kartonindeling krijgt één deel erbij en kan een vel meer vragen; de PDF en het snijoverzicht veranderen;
- het lichte deel van `tests/referenties/kraagdoos.json` verandert (laag 1 van de overdracht, 3.1);
- `tests/invarianten.test.ts:19-30`: de afwijking moet weg (de test eist dat de lijst waar blijft, regel 51);
- de drie INV3 in `nullijn.json` gaan naar 0;
- `Resultaat.svelte:39-44` toont de plaat dan mogelijk dubbel (niet nagegaan).
- Open bij het herstel: welke code krijgt de regel (het blok heet nu `binnenbodem`; INV3 vergelijkt de code, `invarianten.ts:125`), en of het blok 2,4 dik blijft (plaat plus papier) of 2.

Dit is een wijziging van de stuklijst van oude bestanden: **alleen met akkoord bij STOP 1**, als punt van groep M. Zonder akkoord blijft INV3 staan en kan de Kraagdoos niet op "0 tellende fouten" komen: zij blijft dan buiten de lijst (HZ2), met de reden. De controle uitzetten of het blok uitzonderen is een controle minder (G16): niet doen.

### 3.2 Chitsu, INV1: S2 en P1 overlappen (4 per variant: 2 bij klein, 2 bij groot, 0 bij standaard)

- De maat van de ruimte is exact: `Wc = W + 2` (`src/boxbuilder/kern/bouwstenen/platenrij.ts:53`). De platen zijn afgerond op 0,5 ("overig", H1.1): `plaat("P1", Wc, …)` en `plaat("P3", Wc + t, …)` (`platenrij.ts:61, 66`; `src/boxbuilder/kern/afronden.ts:18-19`).
- De blokken: `src/boxbuilder/kern/templates/chitsu.ts:46-47` zet de wanden op de exacte `c.Wc` (`x0`, `x1`), en `chitsu.ts:55-56` geeft P1 en P3 hun **afgeronde** lengte (`x0 + P1.lengte`, `x0 − t + P3.lengte`). S2 staat op `x1` (`chitsu.ts:53`).
- Standaard: W = 148, Wc = 150: geen afronding, geen overlap. Klein: W = 118,4, Wc = 120,4, P1 = 120,5: P1 steekt 0,1 in S2. 0,1 × t (2) × lengte (170) = 34 mm³: precies de melding. Groot: Wc = 194,4, P1 = 194,5, lengte 275: 55 mm³. Bij B en C is de lengte 2t langer (174 en 279): 34,8 en 55,8.
- De tweede INV1 per maat is naar de code "S2 en P3" (P3 = 122,5 in een ruimte van 122,4, zelfde volume). **Niet gemeten**: de nullijn bewaart alleen het eerste voorbeeld.
- De controle: `invarianten.ts:55-69`. BC3 (4 per maat, "beeld 4e: S2 en P1 overlappen") is hetzelfde gebrek in de beelden van de stap "Kast: sluiting".

**Wat herstel verandert.** Het gebrek zit in de 3D-blokken, niet in de stuklijst. Herstel in `chitsu.ts:55-56`: de blokken P1 en P3 de exacte maat geven (Wc en Wc + t), zoals de wanden. INV3 past een blok ook op de exacte maat van de regel (`invarianten.ts:126`). Dan veranderen: de blokken van Chitsu bij maten die niet op 0,5 uitkomen (0,1 mm), dus de beelden en het beeldmodel bij die maten. **Niet**: de stuklijst, de buitenmaat (`platenrij.ts:99` rekent al exact) en de referenties van de standaardmaat (`tests/referenties/chitsu-*.json`: bij W = 148 is er geen verschil; niet gemeten). Hiervoor is geen akkoord op een stuklijst nodig. Het herstel neemt per variant 2 × INV1 en waarschijnlijk 4 × BC3 per maat weg (klein en groot); BC18 (9 per variant bij B en C) en BC2b in de sluitstap blijven en vragen eigen werk (HZ3).

## 4. Welke templates delen recepten

Er is geen recept per template. `RECEPT` (`src/boxbuilder/kern/instructie/stappen.ts:78-102`) kiest op de soort stap. Het bekleedrecept (`bekleden`, `src/boxbuilder/kern/instructie/bekleden/index.ts:335`) kiest op het type van het vlak via `VOUWSOORT` (`src/boxbuilder/kern/bekleding/vouwreeks.ts:28-50`). Samenvoegen (`samenvoegen.ts:110`) kiest op de verbinding. In de recepten staat een template maar op vier plaatsen bij naam, en alleen voor een tekst: `handleiding.ts:192` (d3), `handleiding.ts:195` (d6; o5 en d2), `handleiding.ts:913` (chitsu), `stappen.ts:758, 760` (d3, bakkentoren). Herstel in een recept raakt dus elke kaart in dezelfde kolom, én de modulaire doos (de matrix, laag 3), tenzij het achter `herzien` of een eigen voorwaarde staat.

Tabel: kaart × recept. Bron: de stappenlijst van de standaardkaart in `tests/referenties/<kaart>.json` en het type van elk vlak in de template (regels onder de tabel). X = de standaardkaart heeft zo'n stap. (o) = alleen met een optie (schotten, deksel, frontplaat, kraag), niet in de standaardkaart.

| Kaart | bouw (skelet) | kruis | strook | binnen | kast | schot | polygoon | plaat | veelhoekKraag | scharnieren | sluiting (pen en lus) | lusje | samen: lijm | samen: schuif | samen: linnen | samen: inzet | lade |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| kraagdoos | X | X (bak-buiten, deksel-buiten) | | X (kraag, binnenbodem, binnen-deksel: **alleen hier**) | | | | | | | | | X | X | | | |
| o1, o1-pennenbak | X | X | | X | | X | | | | | | | | (o) deksel | | X (schotten) | |
| o2 | X | | X (zonder bodem) | X (ook kast-binnen) | X | X | | | | X | | | X | | | X (schotten) | |
| o3a | X | | X (wand-3) | X | X | | | | | X | | | X | | | | |
| o3 | X | X (lade) | X (romp, wand-3) | X | X | (o) | | (o) lade-front | | X | | X | X | X (lade passen) | | | X |
| o4 | X | X (lade) | X (romp) | X (ook kast-binnen) | X | X | | (o) lade-front | | X | X | X | X | X (lade passen) | | X (schotten) | X |
| o5 | X | X (romp, lade) | | X | | X (legplank) | | (o) lade-front | | | | X | | X (lade passen), legplanken | | | X |
| chitsu A, B, C | – (geen bouwstap) | | | X (binnenlinnen: **alleen hier** als bekleedstap; kast-binnen) | X | | | | | | X | | | | | | |
| bakkentoren | X | X (bak) | | X (bak) | | (o) | X (helften) | | | | X | | X | | X | | (o) |
| bakkentoren-d5 | X | X (bak, deksel) | | X | | (o) | X (helften) | | | | | | X | X (deksel) | X | | |
| d2 | X | X (romp, lade) | | X | | X (legplank) | X (deuren, middendriehoek) | | | | | X | X | X (lade passen), legplanken | X | | X |
| d3 | X | | | | | X (kraag, type schotpapier) | X (bak en klep, buiten en binnen) | | | | | | | | X | X (kraag) | |
| d4 | X | X (middenbak) | | X (ook kast-binnen: schaal binnen) | | (o) | X (schaal buiten) | | | | (o) | | | | X | | |
| d6 | X | X (lade) | | X (koker binnen, lade) | | | X (koker buiten) | | | | | X | | X (lade passen) | | | X |
| d7 | X | X (doos) | | X (doos) | | | X (klep, bovenplaat, kap) | | | | | | X | X (kappen) | X (2 ×) | | |
| veelhoek | X | | X (veelhoek-buiten: **alleen hier**) | | | | X (bak binnen) | | (o) kraag: **alleen hier** | | | | (o) | (o) deksel | | | |
| modulair (ter vergelijking) | X | X | X | X | X | X | X | X | | X | X | X | X | X | X | X | X |

Waar de typen staan: `templates/index.ts:39-53` (kraagdoos), `o1-vakkenbak.ts:34, 59-60`, `o2-scharnierdoos.ts:49-52`, `o3a-clamshell.ts:84-89`, `o3-clamshell.ts:77-86`, `o4-kabinet.ts:78-82`, `o5-ladekast.ts:86-101`, `chitsu.ts:81-97`, `bakkentoren.ts:258-290`, `d2-diagonale-deuren.ts:110-119` (de romp van O5: `d2-diagonale-deuren.ts:13, 38, 116`), `d3-kubus.ts:120-150`, `d4-vleugelkubus.ts:67-89`, `d6-molenwiek.ts:79-97`, `d7-middenklep.ts:164-202`, `veelhoekbak.ts:60-130`; de hulpfuncties in `bekleding/vlakken.ts:309-470` (bakBuiten = bak-buiten of zonder bodem; bakBinnen = binnen-kruis; schotVlak = schotpapier; kastVlakken = kast-buiten en kast-binnen; rompBuiten = bak-buiten-zonder-bodem; ladeVlakken = bak-buiten, binnen-kruis, lade-front). De rij "modulair" is niet per recept nagegaan: de modulaire basissen rekenen met o1, o2 en bakkentoren (overdracht 3.2).

Wat hieruit volgt voor C2:

| Recept | Eigen aan | Gedeeld door |
|---|---|---|
| binnen voor kraag, binnenbodem, binnen-deksel; kruis voor deksel-buiten | **kraagdoos** | – (de typen komen alleen in `templates/index.ts:39-53` voor) |
| binnenlinnen als bekleedstap; de kast zonder bouwstap | **chitsu** | het recept "kast" zelf ook o2, o3, o3a, o4; kast-binnen ook o2, o4, d4 |
| strook voor veelhoek-buiten; veelhoekKraag | **veelhoek** | het recept "strook" zelf ook o2, o3, o3a, o4 |
| polygoon | – | bakkentoren, d2, d3, d4, d6, d7, veelhoek |
| kruis en binnen (bak-buiten, binnen-kruis) | – | o1, o3, o4, o5, bakkentoren, d2, d4, d6, d7 (en binnen ook o2, o3a) **en elke modulaire doos** |
| schot (schotpapier, legplank) | – | o1, o2, o4, o5, d2, d3 |
| lade: kruis, binnen, lusje, lade passen | – | o3, o4, o5, d2, d6 |
| scharnieren (linnen in de kast) | – | o2, o3a, o3, o4 |
| samen: linnen | – | bakkentoren, d2, d3, d4, d7 |
| de romp van O5 | – | o5 en d2 (dezelfde code; BC19 "vel P1 ligt niet op P4" staat bij allebei) |
| d4, d6, d7, d3, d2 | geen eigen recept | hun eigenheid zit in de vlakken (polygoon) en in de samenvoegingen |

De fouten die tellen en in een gedeeld recept zitten: BC19 in "binnen bekleden" (o2, o3, d2) en "buiten bekleden" (o5): het recept is ook dat van de modulaire doos. Een herstel moet achter een voorwaarde staan die geen modulaire hash verandert, of vooraf geteld worden (overdracht 3.1).

## 5. Tests die in dezelfde commit veranderen als een kaart in herzien gaat

| Test of bestand | Regel | Wat zij nu eist | Wat verandert per kaart |
|---|---|---|---|
| `src/boxbuilder/kern/herzien.ts` | 8 | de lijst | de template erbij (één regel) |
| `tests/h27-beelden.test.ts` | 29-30 | `HERZIEN_085` is precies `["modulair", "magneetdoos"]`; o1, o2, o3a, kraagdoos, d2, d4 zijn niet herzien | de lijst in de test volgt; de template gaat uit de rij "niet herzien". Voorstel: de test eist dat elke template in de lijst staat of in een lijst "bewust buiten", met reden. |
| `tests/fixtures/0.8.5/nullijn.json` | – | per ontwerp en controle een bovengrens | de drie ontwerpen van de kaart: zie de vraag hieronder |
| `tests/composities.zwaar.test.ts` | 33 | elke controle ≤ nullijn; een ontwerp dat niet in de nullijn staat: 0 (`?? 0`) | gaat de kaart uit de nullijn, dan eist deze regel vanzelf 0 op **alles**, ook op BC2b en BC3x in een bekleedstap |
| `tests/composities.zwaar.test.ts` | 44 | het aantal gemeten ontwerpen ≥ `oud.ontwerpen` | **let op:** krimpt `nullijn.ontwerpen`, dan wordt deze grens vanzelf ruimer (er kan een ontwerp wegvallen zonder rood). Zet de grens vast op 57 (of op het aantal oude kaarten × 3), los van de nullijn. |
| `tests/composities.zwaar.test.ts` | 31 | BC2c: alleen wat in `BEKEND_094` staat | blijft; voor HZ5n moet `bakkentoren@standaard` op 0 |
| `tests/composities.test.ts` | 43, 48 | de nullijn heeft ≥ 57 ontwerpen; elk ontwerp van een oude kaart staat erin | gaat een kaart eruit, dan moeten beide regels om. Niet verruimen: vervang door "elk ontwerp van een oude kaart staat in de nullijn óf haar template staat in de lijst herzien", en houd de telling van de matrix (regel 16) zoals zij is. |
| `tests/composities.test.ts` | 57, 67 | licht en steekproef: ≤ nullijn, anders 0 | werkt vanzelf mee (`?? 0`). Voor Kraagdoos (INV3) en Chitsu (INV1) is regel 57 direct rood zodra de kaart uit de nullijn is en de kern niet hersteld is. |
| `tests/h25-beeldcontrole-08.zwaar.test.ts` en `tests/fixtures/0.8/nieuw-08.json` | 53, 59, 61 | de groene controles 0; de totalen mogen alleen dalen (nu alleen BC2 = 2, d2) | niets verruimen. Daalt een totaal: het bestand bijwerken (BIJWERKEN=1) in dezelfde commit. D2 op 0: het bestand staat dan helemaal op 0. |
| `tests/referenties/<kaart>.json` en `tests/referenties.zwaar.test.ts` | 11 | beelden per stap en de hash van het beeldmodel | het zware deel van die ene kaart opnieuw, met naam en reden in het changelog (nooit alle referenties tegelijk). Ook de fixtures `scharnierdoos-li150` (o2) en `bakkentoren-3-lagen-bak1-sier2` (bakkentoren) met hun template. |
| `tests/referenties.test.ts` | 28 | stuklijst, buitenmaat, meldingen en stappenlijst gelijk (laag 1) | **hoort niet te veranderen**, behalve Kraagdoos als de binnenbodem bij STOP 1 is goedgekeurd. Niet bevestigd door meting: `herzien` wordt ook gelezen in `kern/materiaal.ts:65` (meldingen) en laag 1 bevat de meldingen; de inventaris leidt af dat een oude kaart geen melding krijgt (R1). Wordt deze test rood bij een kaart, dan is dat een wijziging van laag 1: stoppen en melden. |
| `tests/invarianten.test.ts` | 19-30, 51 | de afwijking INV3 van de Kraagdoos, exact | alleen bij het herstel van 3.1: de afwijking weg |
| `tests/h28-magneet.zwaar.test.ts` | 39, 47-49 | leest `o2@<maat>` uit `nullijn.json` (`ref.BC2b ≥ 4`, `ref.BC3x ≥ 1`) | gaat `o2` uit de nullijn, dan is `ref` leeg en gooit de test. In de commit van o2: de vergelijking met o2 anders vastleggen (bijvoorbeeld tegen de gemeten "bekend" van o2), zonder de eis op de Magneetdoos (`{ BC2b: 4, BC3x: 1 }`, regel 46) te veranderen. |
| Tests "een oude kaart houdt haar beeld (G22)" | | de oude kaart heeft de nieuwe beeldtaal níet | gaan om in de commit van de kaart die zij als voorbeeld nemen: |
| `tests/h25-090.test.ts` | 397, 503, 718, 895, 907, 1028, 1039 | Kraagdoos: geen vouwsymbool, BC41 telt niet, de plaat blijft 8 stukken, de tekst onder het symbool, 1:5, de oude zin in de legenda | met de Kraagdoos: de verwachting keert om, of de test neemt een kaart die nog buiten de lijst staat. Staat er geen kaart meer buiten: de test toetst de tak "niet herzien" met een model waarvan de template in de test is omgezet. |
| `tests/h25-stapg-090.test.ts` | 74, 280, 403 (o1); 132 (o4) | o1: geen `dicht`, geen inzet, de oude legenda; o4: de proef zonder "controleer" | met o1, met o4 |
| `tests/h27-092-lp2.test.ts` | 63 | O1 krijgt geen pijl van de looprichting | met o1 |
| `tests/h27-092-kern.test.ts` | 300 | een ontwerp met `template: "o1"` krijgt geen melding en geen kraft | met o1 (de inventaris zegt: ook in de lijst geen melding; de naam van de test klopt dan niet meer) |
| `tests/h27-095-herstel-de.test.ts` | 86, 120 | O5: de LF houdt haar hoekmarge; de legplank houdt haar naam | met o5: nalezen of `herzien` deze twee raakt (niet nagegaan) |
| `tests/h27-achterstand-086.test.ts` | 209-214 | `grijsbordKeuze(undefined, "o1").instelling` is `{ velrand: 0 }` (geen letter per stuk; `kartonindeling.ts:508`) | met o1 – *toegevoegd bij het nakijken* |
| `tests/h25-stapg-090.test.ts` | 354-358 | "zonder `herzien` geen inzet in de tekening van een oude kaart" (`inzetBeelden("o1", "nl", false)`) | met o1 – *toegevoegd bij het nakijken* |
| `tests/h25-090.test.ts` | 635, 924, 963, 1034 | "een oude kaart: geen label stip"; "een oude kaart blijft zo" (maten op het vel); "een oude kaart heeft ze niet" (voet, schaal, snijlijn op de velrand); "de oude kaarten houden hun zin" | welke oude kaart het voorbeeld is: alleen de titel gelezen – *toegevoegd bij het nakijken* |
| `tests/h25-beeldcontrole-081.zwaar.test.ts` met `tests/fixtures/0.8.1/rood-081.json` | – | de matrix van de analyse: per code ≤ het bestand (zie `vastgepinde-tests.md`, N-13); draait niet in de CI | mag alleen dalen; met de hand draaien – *toegevoegd bij het nakijken; niet zelf gelezen* |
| `tests/h27-095-blind.zwaar.test.ts` | 273 | "een oude kaart met een lade houdt haar beelden" (het voorbeeld is de Sieradendoos, modulair) | waarschijnlijk niet; nalezen |

Niet nagegaan: de andere tests met "G22" (78 bestanden in `tests/` noemen G22: nageteld; de meeste gaan over modulaire dozen). De volledige lijst staat in `docs/0.9.7/stap-b/vastgepinde-tests.md` (groep 3 en 4): dat rapport is leidend waar de twee verschillen. Zoek per kaart vóór de commit op de template in `tests/` (`nieuwOntwerpVan("<template>"`, `modelVan("<kaart>"`, `template: "<template>"`).

**Let op bij de rijen hierboven (toegevoegd bij het nakijken).** De rijen over `composities.zwaar.test.ts:44`, `composities.test.ts:43, 48` en `h28-magneet.zwaar.test.ts:39` beschrijven wat er gebeurt als een kaart uit `nullijn.json` wordt **gehaald**. Het voorstel hieronder, en `vastgepinde-tests.md` (N-1, N-4), is: haal geen kaart uit het bestand, zet haar tellers omlaag. Dan blijven die regels ongewijzigd en treden de twee valkuilen niet op. Voor `h28-magneet.zwaar.test.ts:48-50` geldt dan nog wel: daalt BC2b van `o2@<maat>` onder 4 of BC3x onder 1, dan wordt de test rood (nu o2: BC2b 5, 5, 6 en BC3x 1, 1, 3).

**Hoe de eis 0 wordt zonder een grens ruimer.** De nullijn telt BC2b en BC3x nu in één getal per ontwerp, in en buiten de bekleedstappen. De eis van een modulaire doos (telt = 0; bekend mag alleen dalen) is strenger dan de nullijn, zolang "bekend" per ontwerp en per code niet boven het oude getal komt. Voorstel voor `tests/composities.zwaar.test.ts`: voor een template in de lijst `proefNieuw` gebruiken: `telt` = 0, BC2c = [], en `bekend[code]` ≤ het getal dat voor dat ontwerp in de nullijn blijft staan (alleen BC2b en BC3x, ten hoogste het oude getal). Elke andere code van die kaart gaat in de nullijn naar 0 of de rij wordt tot die twee codes teruggebracht. Dan valt geen ontwerp weg, de tests op regel 43, 48 en 44 hoeven niet om, en "de nullijnen mogen alleen dalen" (EK2 a) klopt. Komt "bekend" met herzien aan hóger uit dan het oude getal (het meetscript meldt dat), dan eerst herstellen of de kaart buiten de lijst laten.

## 6. De volgorde van 3.2 naast de nullijn

| Kaart | Template | Nullijn totaal | waarvan BC2b + BC3x | Nullijn zonder BC2b en BC3x (ondergrens voor "telt") | Plan 3.2 "telt" (herzien aan) | Verschil |
|---|---|---|---|---|---|---|
| kraagdoos | kraagdoos | 100 | 94 | 6 | 12 | 6 |
| o1 | o1 | 27 | 27 | 0 | 0 | 0 |
| o1-pennenbak | o1 | 27 | 27 | 0 | 3 | 3 |
| o2 | o2 | 22 | 21 | 1 | 1 | 0 |
| o3a | o3a | 21 | 21 | 0 | 0 | 0 |
| o3 | o3 | 76 | 74 | 2 | 5 | 3 |
| o4 | o4 | 45 | 45 | 0 | 3 | 3 |
| o5 | o5 | 52 | 48 | 4 | 10 | 6 |
| chitsu-A | chitsu | 15 | 3 | 12 | 15 | 3 |
| chitsu-B | chitsu | 24 | 3 | 21 | 24 | 3 |
| chitsu-C | chitsu | 24 | 3 | 21 | 24 | 3 |
| bakkentoren | bakkentoren | 72 | 72 | 0 | 3 | 3 |
| bakkentoren-d5 | bakkentoren | 64 | 64 | 0 | 0 | 0 |
| d2 | d2 | 110 | 103 | 7 | 22 | 15 |
| d3 | d3 | 68 | 68 | 0 | 0 | 0 |
| d4 | d4 | 45 | 37 | 8 | 21 | 13 |
| d6 | d6 | 39 | 39 | 0 | 3 | 3 |
| d7 | d7 | 51 | 51 | 0 | 0 | 0 |
| veelhoek | veelhoek | 38 | 38 | 0 | 0 | 0 |
| **Som** | | **920** | **838** | **82** | **146** | **64** |

- De som van de groepen in 3.2 is 146: dat klopt met het totaal dat het plan noemt (nageteld: 1+3+3+3+3+5+10+12+15+21+22+24+24).
- Met de scherpere ondergrens van hoofdstuk 1 (toegevoegd bij het nakijken): kraagdoos ≥ 9 (plan 12), d4 ≥ 11 (plan 21), chitsu 15, 24, 24 (plan gelijk); som ≥ 97 (plan 146). Het onverklaarde verschil is dan 49, niet 64: kraagdoos 3, o1-pennenbak 3, o3 3, o4 3, o5 6, bakkentoren 3, d2 15, d4 10, d6 3.
- Voor elke kaart is de ondergrens uit de nullijn ≤ het getal van het plan. Er is geen tegenspraak. Het verschil (64) is wat het plan meer telt: BC2b en BC3x buiten een bekleedstap, en wat herzien zelf verandert. Welke van de twee: niet nagegaan.
- Chitsu: het getal van het plan (15, 24, 24) is precies het hele nullijntotaal. Dat past: Chitsu heeft BC2b alleen in de stap "Kast: sluiting" (beeld 4c), en die telt.
- Nullijn totaal 920 (herzien uit) tegenover 146 + 770 = 916 in het plan (herzien aan): 4 minder. De oorzaak is niet nagegaan.
- De rangorde klopt: de zes kaarten "geen tellende fout" hebben ook in de nullijn 0 buiten BC2b en BC3x; O2 (1) < O3 (2) < O5 (4) < Kraagdoos (6; scherper 9) < D2 (7), D4 (8; scherper 11) < Chitsu A (12; scherper 15) < Chitsu B, C (21; scherper 24). D2 en D4 liggen dicht bij elkaar (plan: D4 21, D2 22); dat is geen echt verschil.

**Wat de volgorde van 3.2 niet zegt:**

1. **De schakelaar is per template, niet per kaart.** Per template: o3a 0, d3 0, d7 0, veelhoek 0, o2 1, o1 3 (Vakkenbak 0 + Pennenbak 3), bakkentoren 3 (3 + D5 0), d6 3, o4 3, o3 5, o5 10, kraagdoos 12, d4 21, d2 22, chitsu 63 (15 + 24 + 24). "Eén commit per kaart" wordt bij o1, bakkentoren en chitsu één commit per template.
2. **O5 vóór D2.** D2 gebruikt de romp van O5 (`d2-diagonale-deuren.ts:13, 38`) en heeft dezelfde BC19. Het plan zet O5 (10) al vóór D2 (22): goed.
3. **Kraagdoos als laatste klopt met de inhoud, niet met het getal.** Naar het getal (12) staat zij vóór D4 en D2. Zij hoort toch achteraan, omdat zij als enige eigen recepten heeft (hoofdstuk 4) en een besluit over de stuklijst vraagt (3.1).
4. **Chitsu als laatste klopt.** Chitsu heeft de meeste fouten per template (63) en een fout in de kern. Het herstel van 3.2 hierboven is klein en kan vóór het werk aan de beelden: het neemt naar verwachting 12 × INV1 en 24 × BC3 weg (van de 63).
5. **O1, O2 en de Bakkentoren.** Het plan zet ze in C3 (omzetten), maar meet ze ook in 3.2. Onder EK4 (a) blijven hun oude templates bestaan voor oude bestanden in de vrije modus of met eigen onderdelen. Of die drie oude templates ook in de lijst gaan (C2), zegt het plan niet: vraag voor STOP 1.
6. **HZ1 van het bouwplan 0.9 noemt O5 niet** (regel 326: O3, O3a, O4, D2, D3, D4, D6, D7, Veelhoekbak, Kraagdoos, Chitsu A/B/C; nagekeken: ook O1, O2 en de Bakkentoren staan er niet in). Onder EK3 (a) komt O5 erbij.
7. **Het plan 3.1 zegt over BC2c: "in alle oude ontwerpen samen 38 bekende meldingen".** `tests/fixtures/0.9.4/bekend-094.json` heeft 14 ids met samen 38; 13 daarvan zijn modulair (36) en één is een oude kaart (`bakkentoren@standaard`, 2). "Oude ontwerpen" betekent daar dus "ontwerpen van vóór 0.9.4", niet "de 19 oude kaarten" (toegevoegd bij het nakijken).

## 7. Vragen voor STOP 1 (uit dit rapport)

| # | Vraag | Voorstel (a) | Andere keuze (b) |
|---|---|---|---|
| 1 | De binnenbodem van de Kraagdoos (INV3) | Een regel in de kartonstuklijst (groep M): de stuklijst van oude Kraagdoos-bestanden krijgt één deel erbij | De Kraagdoos blijft buiten de lijst (HZ2); INV3 blijft in de nullijn |
| 2 | Wat is "0" voor een oude kaart in de lijst | De maat van een modulaire doos: telt = 0; BC2b en BC3x in een bekleedstap blijven "bekend" in `nullijn.json` en mogen alleen dalen | Echt 0, ook BC2b en BC3x: dat is het herstel van de gedeelde recepten en zet de hele matrix om |
| 3 | Chitsu INV1 | De blokken P1 en P3 op de exacte maat (alleen 3D en beelden; geen stuklijst) | Niet herstellen; Chitsu buiten de lijst |
| 4 | De oude templates o1, o2 en bakkentoren (voor bestanden in de vrije modus) | Ook in de lijst, met de eis van vraag 2 | Buiten de lijst, met hun oude beelden en de reden in "Open" |
| 5 | Het vangnet van `camera.ts:770` | Onder `herzien` brengen als de tweede meting (2.3) minder tellende fouten geeft; kan beelden van de Magneetdoos veranderen (laag 3): eerst tellen | Laten zoals het is |

## Nagekeken

Onafhankelijk nagekeken op 25 december 2026, door lezen alleen (Read, Grep, `sed`, en een kleine telling op de JSON-bestanden). Geen test, geen build, geen ander bestand veranderd.

**Gecontroleerd en bevestigd**

1. De hele tabel van hoofdstuk 1: alle 57 rijen (11 kolommen en het totaal) zijn met een telling naast `tests/fixtures/0.8.5/nullijn.json` gelegd: 0 verschillen. Totalen 920 en 82; 50 codes in `totaal`.
2. De voorbeelden (INV3, BC23, BC2, BC19, INV1, BC3, BC18, BC15, BC22) staan zo in het veld `voorbeelden`; de stappen kloppen met `tests/referenties/<kaart>.json`.
3. `src/boxbuilder/kern/herzien.ts:8-9`: een gewone array, geen `Object.freeze`; nergens in `src/` een kopie van de lijst bij het laden (alleen `.includes`, `herzien(...)` en de heruitvoer in `instructie/recept.ts:21`). Een `push` in een testbestand bereikt dus elke lezer. Niet gedraaid.
4. Geen `process.env` en geen `import.meta.env` in `src/boxbuilder/kern/`.
5. `tests/helpers/composities.ts`: `MAATVARIANTEN` 41, `schaal` 61, `composities` 86, `proefLicht` 128, `proef` 157, `proefNieuw` 1684 met de handtekening uit 2.1, de splitsing op 1712-1717; `telling`, `leesNullijn`, `CONTROLES` en `TEMPLATES_085` (`tests/helpers/kaarten-08.ts:21`) bestaan en zijn geëxporteerd, zoals het script ze invoert.
6. `kern/instructie/proef.ts:108` (`BEKEND_IN_BEKLEEDSTAP = ["BC2b", "BC3x"]`) en regel 161 (`stap?.soort === "bekleed"`).
7. `tests/composities.zwaar.test.ts:26-27, 31, 33, 44` en `tests/composities.test.ts:43, 48, 57, 67`.
8. `tests/h27-beelden.test.ts:29-30`, `tests/h28-magneet.zwaar.test.ts:39, 46-49`, `tests/h27-matrix.zwaar.test.ts:40-48`, `tests/h25-beeldcontrole-08.zwaar.test.ts:53, 59, 61`, `tests/invarianten.test.ts:19-30, 51`.
9. Kraagdoos INV3: `kraagdoos3d.ts:32-42`, `kraagdoos.ts:81, 101-112, 177`, `templates/index.ts:73`, `invarianten.ts:125-126, 134, 157`, `ui/Resultaat.svelte:39-44`.
10. Chitsu INV1: `platenrij.ts:53, 61, 66`, `chitsu.ts:46-47, 53, 55-56`, `afronden.ts:18-19`; de rekensom 0,1 × 2 × 170 = 34 en 0,1 × 2 × 275 = 55 klopt met de voorbeelden (34,8 en 55,8 bij B en C).
11. `RECEPT` (`stappen.ts:78-102`), `VOUWSOORT` (`vouwreeks.ts:28-50`), `bekleden` (`bekleden/index.ts:335`), `samenvoegen` (`samenvoegen.ts:110`). De plaatsen met een template bij naam (`handleiding.ts:192, 195, 913`, `stappen.ts:758, 760`): een eigen Grep in `kern/instructie`, `kern/handleiding.ts` en `kern/bekleding` vond er nog één: `bekleding/toewijzing.ts:215` (kraagdoos, bij het vullen van de bekleding; geen recept).
12. De typen van de Kraagdoos in `templates/index.ts:39-53`; de stappenlijsten van 18 referenties naast de tabel van hoofdstuk 4 (de kolommen bouw, scharnieren, sluiting, lusje en de samenvoegingen van de standaardkaart).
13. Plan 0.9.7, 3.2: 146 telt, 770 bekend, de groepen en de getallen per kaart; hoofdstuk 7 (C2: "Eén commit per kaart"). Bouwplan 0.9, regel 326-328 (HZ1–HZ3). Bouwplan 0.8.6, regel 61 (O10).
14. `tests/fixtures/0.9.4/bekend-094.json`: alleen `bakkentoren@standaard` is een oude kaart (2, beelden 6d en 6i). `tests/fixtures/0.8/nieuw-08.json`: alles 0, behalve BC2 = 2 bij d2; `v18` 0.
15. De regelnummers van de G22-tests in hoofdstuk 5 (`h25-090`, `h25-stapg-090`, `h27-092-lp2`, `h27-092-kern`, `h27-095-herstel-de`, `h27-095-blind.zwaar`): de titels staan op die regels.
16. `camera.ts:7, 724, 770`.

**Fout en hersteld**

- 2.3: `camera.ts:724` is niet het vangnet maar `voetDicht(b)`; alleen regel 770 is het vangnet (V614).
- 2.4, stap 3: de verwachte som met herzien uit is 922 (met 2 × BC2c bekend), niet 920; het script meldt alleen stijgingen, niet "elk verschil".
- Hoofdstuk 1 en 6: het rapport zag alleen bij Chitsu dat BC2b buiten een bekleedstap valt. Dat geldt ook voor de Kraagdoos (beeld 2d, bouwstap) en D4 (beeld 4a, samenvoegstap). De ondergrens is 97, niet 82; het onverklaarde verschil met het plan 49, niet 64.
- Hoofdstuk 5: de rij `referenties.test.ts:28` zei stellig "verandert niet"; dat is afgeleid, niet gemeten, en staat nu zo.
- Hoofdstuk 6, punt 6: de aanhaling van HZ1 ("Chitsu A/B/C").

**Toegevoegd**

- De tabel "Scherpere ondergrens" in hoofdstuk 1 en twee rijen in de tabel van de voorbeelden.
- In 2.3: herzien wordt ook gelezen buiten de beelden (`materiaal.ts:65, 90`, `bekleding/papier.ts:145`, `kartonindeling.ts:508`); het meetscript ziet de stuklijst niet.
- In hoofdstuk 5: vier rijen met tests die het rapport miste, en de opmerking dat de twee valkuilen alleen spelen als een kaart uit de nullijn wordt gehaald.
- In hoofdstuk 6: punt 7 (de 38 BC2c van het plan zijn op 2 na modulair).

**Niet bevestigd / onzeker**

- Elk getal met herzien aan, en of het meetscript loopt (niet gedraaid; de invoer en de handtekeningen kloppen).
- De tweede INV1 per maat van Chitsu ("S2 en P3"): volgt uit de code (`chitsu.ts:56`), niet uit de nullijn.
- Dat het herstel van Chitsu de referenties van de standaardmaat niet raakt, en dat het 4 × BC3 per maat wegneemt.
- De cellen "(o)" in de tabel van hoofdstuk 4 (opties) en de rij "modulair": niet per cel nagegaan.
- Dat de stappenlijst bij klein en groot gelijk is aan die van de standaardmaat (aanname onder de scherpere ondergrens).
- Het verschil 920 tegenover 916 (146 + 770) in het plan: oorzaak onbekend.
- Of `Resultaat.svelte` de binnenbodem dubbel toont na het herstel van INV3.
- `tests/h25-090.test.ts:635, 924, 963, 1034` en `tests/h25-beeldcontrole-081.zwaar.test.ts`: alleen de titel gelezen.
- Dat `herzien` de stuklijst, de maten en de meldingen van een oud bestand niet verandert: afgeleid in `inventaris-kern.md` (R1–R3), niet gemeten.
