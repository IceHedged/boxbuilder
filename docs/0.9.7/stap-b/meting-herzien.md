# Meting "herzien per kaart" met alle plaatsen (stap B (2))

**Datum:** 25 december 2026. **Ronde 0.9.6 (versie 0.9.7), stap B.** Gemeten in een eigen werkmap op commit `d054ee8b` (de code is gelijk aan `aad7d201` van `0.9.7-omzetten`: `git diff --stat HEAD aad7d201` geeft alleen 3 bestanden in `docs/`).

Elk getal hieronder komt uit het meetscript van de bijlage (5 runs, elk 57 ontwerpen en 2 fixtures, 34 tot 39 s per run) of uit een genoemde bron. De ruwe getallen staan in `docs/0.9.7/stap-b/meting-herzien.json`. Er is niets in de repo veranderd; de proefwijziging in `camera.ts` stond alleen in de werkmap.

## 1. Uitkomst in het kort

| Meting | Wat staat aan | Telt | Bekend (BC2b, BC3x in een bekleedstap) | BC2c bekend | BC2c telt | Som |
|---|---|---|---|---|---|---|
| M0 | herzien uit | 147 | 773 | 2 | 0 | 922 |
| M1 | de lijst `HERZIEN_085` met alle 15 oude templates | 146 | 770 | 2 | 0 | 918 |
| M2 | M1 en het vangnet (`camera.ts:770`) | 121 | 770 | 0 | 1 | 891 |
| M3 | M2 en `voetDicht` (`camera.ts:724`) | 121 | 770 | 0 | 1 | 891 |
| M2V | M1 en alleen `voetDicht` (extra, om de twee te scheiden) | 146 | 770 | 2 | 0 | 918 |

"Telt" in deze tabel is met BC2c erbij (M2 en M3: 120 en 1 × BC2c). "Bekend" in het script (`bekendTotaal`) is de som van de twee kolommen "bekend".

- **M0 klopt met de nullijn.** Per ontwerp en per controle is telt + bekend (zonder BC2c) gelijk aan `tests/fixtures/0.8.5/nullijn.json`: 0 afwijkingen in 57 ontwerpen; som 920, met de 2 × BC2c van `bakkentoren@standaard` 922. Nieuw: met herzien uit tellen er **147** (de nullijn zei dat niet; het vorige rapport gaf alleen de ondergrens 97).
- **M1 bevestigt het plan 3.2:** 146 telt, en per kaart precies de getallen van het plan. Bekend is 770 (plan: 770) plus 2 × BC2c. Het verschil "920 tegenover 916" uit het vorige rapport is hiermee verklaard: 146 + 770 = 916; herzien aan neemt per saldo 4 meldingen weg (zie hoofdstuk 4).
- **M2: het vangnet neemt 26 tellende BC2b weg** (62 → 36) bij 4 kaarten: Kraagdoos 12 → 6, O5 10 → 7, D2 22 → 14, D4 21 → 12. Bij de Bakkentoren komt er 1 tellende BC2c bij (3 → 4, zie hieronder). Per saldo telt er 25 minder (146 → 121). Geen enkel getal "bekend" van BC2b of BC3x verandert. Het beeldmodel verandert alleen bij 13 ontwerpen (deze 4 kaarten × 3 maten en `bakkentoren@standaard`); bij de andere 44 is de hash van het beeldmodel gelijk aan M1.
- **Bakkentoren in M2: 1 × BC2c gaat tellen.** Het vangnet herstelt beeld 6d (er komt een beeld van achter bij: stap 6 heeft 10 beelden in plaats van 9). Het andere bekende beeld (6i, 1 %) heet daardoor 6j en staat niet meer in `BEKEND_094` (`tests/fixtures/0.9.4/bekend-094.json:2`: 6d en 6i). Er is dus 1 BC2c minder (2 → 1), maar die ene telt nu. Gemeten met een losse proef (bijlage C).
- **M3: `voetDicht` verandert niets.** M3 is op elk ontwerp gelijk aan M2, en M2V aan M1: dezelfde hash van het beeldmodel en dezelfde lijst fouten bij alle 57. Het is voor een oude template dus niet zinvol (wel onschadelijk): de functie raakt alleen een lijmbeeld met een plat vel naast een werkstuk waarvan het onderste kartondeel een geest is (`camera.ts:626-636`); dat komt in deze 57 ontwerpen niet voor.
- **Stijgingen (G23), al in M1, ook in M2:** `o1-pennenbak` BC12 0 → 1 in alle 3 maten ("beeld 6a: maat wand (39,6) niet in de zin") en `d4@klein`, `d4@groot` BC22 2 → 4 (beeld 2c, twee meldingen: de zin in het Nederlands, 17 woorden, en in het Engels, 18 woorden). Dit zijn getallen bóven de nullijn: eerst herstellen, dan pas in de lijst.
- **Laag 1 verandert niet.** Zie hoofdstuk 7. **Snijvel:** alleen bij O3a veranderen namen (C11 → C1a). Zie hoofdstuk 8.

## 2. Per kaart (3 maten samen), naast het plan 3.2

| Kaart | Template | M0 telt | M0 bekend | M1 telt | M1 bekend | Plan 3.2 telt | M2 telt | M2 bekend | M3 telt | M2 − M1 |
|---|---|---|---|---|---|---|---|---|---|---|
| kraagdoos | kraagdoos | 15 | 85 | 12 | 85 | 12 | 6 | 85 | 6 | -6 |
| o1 | o1 | · | 27 | · | 27 | · | · | 27 | · | · |
| o1-pennenbak | o1 | 3 | 24 | 3 | 21 | 3 | 3 | 21 | 3 | · |
| o2 | o2 | 1 | 21 | 1 | 21 | 1 | 1 | 21 | 1 | · |
| o3a | o3a | · | 21 | · | 21 | · | · | 21 | · | · |
| o3 | o3 | 5 | 71 | 5 | 71 | 5 | 5 | 71 | 5 | · |
| o4 | o4 | 3 | 42 | 3 | 42 | 3 | 3 | 42 | 3 | · |
| o5 | o5 | 10 | 42 | 10 | 42 | 10 | 7 | 42 | 7 | -3 |
| chitsu-A | chitsu | 15 | · | 15 | · | 15 | 15 | · | 15 | · |
| chitsu-B | chitsu | 24 | · | 24 | · | 24 | 24 | · | 24 | · |
| chitsu-C | chitsu | 24 | · | 24 | · | 24 | 24 | · | 24 | · |
| bakkentoren | bakkentoren | 3 | 71 | 3 | 71 | 3 | 4 | 69 | 4 | 1 |
| bakkentoren-d5 | bakkentoren | · | 64 | · | 64 | · | · | 64 | · | · |
| d2 | d2 | 24 | 86 | 22 | 86 | 22 | 14 | 86 | 14 | -8 |
| d3 | d3 | · | 68 | · | 68 | · | · | 68 | · | · |
| d4 | d4 | 17 | 28 | 21 | 28 | 21 | 12 | 28 | 12 | -9 |
| d6 | d6 | 3 | 36 | 3 | 36 | 3 | 3 | 36 | 3 | · |
| d7 | d7 | · | 51 | · | 51 | · | · | 51 | · | · |
| veelhoek | veelhoek | · | 38 | · | 38 | · | · | 38 | · | · |
| **Som** | | **147** | **775** | **146** | **772** | **146** | **121** | **770** | **121** | **-25** |

"Bekend" is hier met de 2 × BC2c van `bakkentoren@standaard` (M0, M1); "telt" met BC2c (M2, M3: 1).

### Per controle, per kaart (telt / bekend)

| Kaart | M0 | M1 | M2 (= M3) |
|---|---|---|---|
| kraagdoos | INV3 3/0, BC2b 9/63, BC23 3/0, BC3x 0/22 | INV3 3/0, BC2b 9/63, BC3x 0/22 | INV3 3/0, BC2b 3/63, BC3x 0/22 |
| o1 | BC2b 0/27 | BC2b 0/27 | BC2b 0/27 |
| o1-pennenbak | BC2b 3/21, BC3x 0/3 | BC12 3/0, BC2b 0/18, BC3x 0/3 | BC12 3/0, BC2b 0/18, BC3x 0/3 |
| o2 | BC2b 0/16, BC3x 0/5, BC19 1/0 | BC2b 0/16, BC3x 0/5, BC19 1/0 | BC2b 0/16, BC3x 0/5, BC19 1/0 |
| o3a | BC2b 0/21 | BC2b 0/21 | BC2b 0/21 |
| o3 | BC2b 3/50, BC3x 0/21, BC19 2/0 | BC2b 3/50, BC3x 0/21, BC19 2/0 | BC2b 3/50, BC3x 0/21, BC19 2/0 |
| o4 | BC2b 3/39, BC3x 0/3 | BC2b 3/39, BC3x 0/3 | BC2b 3/39, BC3x 0/3 |
| o5 | BC2b 6/42, BC19 4/0 | BC2b 6/42, BC19 4/0 | BC2b 3/42, BC19 4/0 |
| chitsu-A | BC2b 3/0, INV1 4/0, BC3 8/0 | BC2b 3/0, INV1 4/0, BC3 8/0 | BC2b 3/0, INV1 4/0, BC3 8/0 |
| chitsu-B | BC2b 3/0, BC18 9/0, INV1 4/0, BC3 8/0 | BC2b 3/0, BC18 9/0, INV1 4/0, BC3 8/0 | BC2b 3/0, BC18 9/0, INV1 4/0, BC3 8/0 |
| chitsu-C | BC2b 3/0, BC18 9/0, INV1 4/0, BC3 8/0 | BC2b 3/0, BC18 9/0, INV1 4/0, BC3 8/0 | BC2b 3/0, BC18 9/0, INV1 4/0, BC3 8/0 |
| bakkentoren | BC2b 3/50, BC3x 0/19, BC2c 0/2 | BC2b 3/50, BC3x 0/19, BC2c 0/2 | BC2b 3/50, BC2c 1/0, BC3x 0/19 |
| bakkentoren-d5 | BC2b 0/53, BC3x 0/11 | BC2b 0/53, BC3x 0/11 | BC2b 0/53, BC3x 0/11 |
| d2 | BC2 2/0, BC2b 17/75, BC23 3/0, BC3x 0/11, BC19 2/0 | BC2b 17/75, BC23 3/0, BC3x 0/11, BC19 2/0 | BC2b 9/75, BC23 3/0, BC3x 0/11, BC19 2/0 |
| d3 | BC2b 0/42, BC3x 0/26 | BC2b 0/42, BC3x 0/26 | BC2b 0/42, BC3x 0/26 |
| d4 | BC2b 9/28, BC15 4/0, BC22 4/0 | BC2b 9/28, BC15 4/0, BC22 8/0 | BC2b 0/28, BC15 4/0, BC22 8/0 |
| d6 | BC2b 3/33, BC3x 0/3 | BC2b 3/33, BC3x 0/3 | BC2b 3/33, BC3x 0/3 |
| d7 | BC2b 0/42, BC3x 0/9 | BC2b 0/42, BC3x 0/9 | BC2b 0/42, BC3x 0/9 |
| veelhoek | BC2b 0/30, BC3x 0/8 | BC2b 0/30, BC3x 0/8 | BC2b 0/30, BC3x 0/8 |

## 3. De volgorde van klein naar groot

De schakelaar kent alleen de template (`kern/herzien.ts:9`). Per template, het aantal "telt" over haar kaarten × 3 maten:

| Template | Kaarten | M1 telt | M2 telt | M2 bekend | Stijging boven de nullijn | Wat er telt in M2 |
|---|---|---|---|---|---|---|
| o3a | o3a | · | · | 21 | · | · |
| d3 | d3 | · | · | 68 | · | · |
| d7 | d7 | · | · | 51 | · | · |
| veelhoek | veelhoek | · | · | 38 | · | · |
| o2 | o2 | 1 | 1 | 21 | · | BC19 1 |
| o1 | o1, o1-pennenbak | 3 | 3 | 48 | BC12 | BC12 3 |
| o4 | o4 | 3 | 3 | 42 | · | BC2b 3 |
| d6 | d6 | 3 | 3 | 36 | · | BC2b 3 |
| bakkentoren | bakkentoren, bakkentoren-d5 | 3 | 4 | 133 | · | BC2b 3, BC2c 1 |
| o3 | o3 | 5 | 5 | 71 | · | BC2b 3, BC19 2 |
| kraagdoos | kraagdoos | 12 | 6 | 85 | · | INV3 3, BC2b 3 |
| o5 | o5 | 10 | 7 | 42 | · | BC2b 3, BC19 4 |
| d4 | d4 | 21 | 12 | 28 | BC22 | BC15 4, BC22 8 |
| d2 | d2 | 22 | 14 | 86 | · | BC2b 9, BC23 3, BC19 2 |
| chitsu | chitsu-A, chitsu-B, chitsu-C | 63 | 63 | 0 | · | BC2b 9, INV1 12, BC3 24, BC18 18 |

Gelezen uit deze tabel (voorstel, geen besluit):
- 0 tellende fouten in M1 en M2: o3a, d3, d7, veelhoek (en de kaarten O1 Vakkenbak en D5; hun template heeft nog wel de Pennenbak en de Bakkentoren).
- Met het vangnet schuift de Kraagdoos van 12 naar 6 (INV3 × 3 en BC2b beeld 2d × 3), O5 van 10 naar 7, D4 van 21 naar 12, D2 van 22 naar 14. De volgorde van het plan blijft bruikbaar; alleen D4 komt nu vóór D2 (12 tegenover 14).
- Chitsu blijft 63 (15 + 24 + 24): het vangnet raakt geen sluitstap en geen fout van de kern.
- o1: de 3 zijn in M1 en M2 niet meer BC2b maar BC12 (een stijging, zie hoofdstuk 4).

## 4. Wat herzien aan verandert (M0 → M1)

Het beeldmodel verandert bij alle 57 ontwerpen (de hash van het beeldmodel is bij geen enkel ontwerp gelijk). In de tellingen verandert dit:

| Ontwerp | M0 telt | M0 bekend | M1 telt | M1 bekend |
|---|---|---|---|---|
| kraagdoos@standaard | INV3 1, BC2b 3, BC23 1 | BC2b 22, BC3x 8 | INV3 1, BC2b 3 | BC2b 22, BC3x 8 |
| kraagdoos@klein | INV3 1, BC2b 3, BC23 1 | BC2b 22, BC3x 7 | INV3 1, BC2b 3 | BC2b 22, BC3x 7 |
| kraagdoos@groot | INV3 1, BC2b 3, BC23 1 | BC2b 19, BC3x 7 | INV3 1, BC2b 3 | BC2b 19, BC3x 7 |
| o1-pennenbak@standaard | BC2b 1 | BC2b 7, BC3x 1 | BC12 1 | BC2b 6, BC3x 1 |
| o1-pennenbak@klein | BC2b 1 | BC2b 7, BC3x 1 | BC12 1 | BC2b 6, BC3x 1 |
| o1-pennenbak@groot | BC2b 1 | BC2b 7, BC3x 1 | BC12 1 | BC2b 6, BC3x 1 |
| d2@standaard | BC2 2, BC2b 6, BC23 1 | BC2b 25, BC3x 3 | BC2b 6, BC23 1 | BC2b 25, BC3x 3 |
| d4@klein | BC15 2, BC2b 2, BC22 2 | BC2b 10 | BC15 2, BC2b 2, BC22 4 | BC2b 10 |
| d4@groot | BC15 2, BC2b 2, BC22 2 | BC2b 9 | BC15 2, BC2b 2, BC22 4 | BC2b 9 |

- Kraagdoos: BC23 (beeld 11b, "schuiven zonder pijl") vervalt in alle 3 maten (−3).
- D2 standaard: BC2 × 2 vervalt (−2).
- Pennenbak: per maat 1 tellende BC2b en 1 bekende BC2b minder, en 1 BC12 erbij (telt blijft 3, bekend −3).
- D4 klein en groot: BC22 2 → 4 (+4); D4 telt daardoor 21 in plaats van 17.
- Per saldo: telt 147 → 146, bekend 775 → 772.

**Boven de nullijn (per code telt + bekend hoger dan `nullijn.json`), M1 en M2 gelijk:**

- `o1-pennenbak@standaard`: BC12: 1 > 0
- `o1-pennenbak@klein`: BC12: 1 > 0
- `o1-pennenbak@groot`: BC12: 1 > 0
- `d4@klein`: BC22: 4 > 2
- `d4@groot`: BC22: 4 > 2

## 5. Wat het vangnet oplevert (M1 → M2)

| Ontwerp | M1 telt | M2 telt | M1 bekend | M2 bekend |
|---|---|---|---|---|
| kraagdoos@standaard | INV3 1, BC2b 3 | INV3 1, BC2b 1 | BC2b 22, BC3x 8 | BC2b 22, BC3x 8 |
| kraagdoos@klein | INV3 1, BC2b 3 | INV3 1, BC2b 1 | BC2b 22, BC3x 7 | BC2b 22, BC3x 7 |
| kraagdoos@groot | INV3 1, BC2b 3 | INV3 1, BC2b 1 | BC2b 19, BC3x 7 | BC2b 19, BC3x 7 |
| o5@standaard | BC2b 2 | BC2b 1 | BC2b 14 | BC2b 14 |
| o5@klein | BC2b 2, BC19 2 | BC2b 1, BC19 2 | BC2b 14 | BC2b 14 |
| o5@groot | BC2b 2, BC19 2 | BC2b 1, BC19 2 | BC2b 14 | BC2b 14 |
| bakkentoren@standaard | BC2b 1 | BC2b 1, BC2c 1 | BC2b 14, BC3x 7, BC2c 2 | BC2b 14, BC3x 7 |
| d2@standaard | BC2b 6, BC23 1 | BC2b 3, BC23 1 | BC2b 25, BC3x 3 | BC2b 25, BC3x 3 |
| d2@klein | BC2b 6, BC19 1, BC23 1 | BC2b 3, BC19 1, BC23 1 | BC2b 25, BC3x 4 | BC2b 25, BC3x 4 |
| d2@groot | BC2b 5, BC19 1, BC23 1 | BC2b 3, BC19 1, BC23 1 | BC2b 25, BC3x 4 | BC2b 25, BC3x 4 |
| d4@standaard | BC2b 5 | · | BC2b 9 | BC2b 9 |
| d4@klein | BC15 2, BC2b 2, BC22 4 | BC15 2, BC22 4 | BC2b 10 | BC2b 10 |
| d4@groot | BC15 2, BC2b 2, BC22 4 | BC15 2, BC22 4 | BC2b 9 | BC2b 9 |

De tellende meldingen van M1 die in M2 weg zijn (stap, beeld; maten):

| Kaart | Controle | Stap | Beeld | Maten in M1 | Maten in M2 | Tekst (eerste) |
|---|---|---|---|---|---|---|
| kraagdoos | BC2b | 7 Kraag in de bak [samen.kraagInBak, samenvoegen] | 7a | standaard, klein, groot | · | beeld 7a: 5 % zichtbaar als de geest afdekt |
| kraagdoos | BC2b | 7 Kraag in de bak [samen.kraagInBak, samenvoegen] | 7c | standaard, klein, groot | · | beeld 7c: 48 % zichtbaar als de geest afdekt |
| o5 | BC2b | 6 Legplanken plaatsen [samen.legplankenPlaatsen, samenvoegen] | 6b | standaard, klein, groot | · | beeld 6b: 40 % zichtbaar als de geest afdekt |
| d2 | BC2b | 5 Deuren op de romp [samen.deurenOpRomp, samenvoegen] | 5a | standaard, klein, groot | · | beeld 5a: 4 % zichtbaar als de geest afdekt |
| d2 | BC2b | 5 Deuren op de romp [samen.deurenOpRomp, samenvoegen] | 5b | standaard, klein | · | beeld 5b: 4 % zichtbaar als de geest afdekt |
| d2 | BC2b | 8 Legplanken plaatsen [samen.legplankenPlaatsen, samenvoegen] | 8b | standaard, klein, groot | · | beeld 8b: 39 % zichtbaar als de geest afdekt |
| d4 | BC2b | 4 Schalen: scharnieren van linnen [samen.schalenScharnier, samenvoegen] | 4a | standaard, klein, groot | · | beeld 4a: 0 % zichtbaar als de geest afdekt |
| d4 | BC2b | 4 Schalen: scharnieren van linnen [samen.schalenScharnier, samenvoegen] | 4b | standaard, klein, groot | · | beeld 4b: 0 % zichtbaar als de geest afdekt |
| d4 | BC2b | 4 Schalen: scharnieren van linnen [samen.schalenScharnier, samenvoegen] | 4d | standaard | · | beeld 4d: 52 % zichtbaar als de geest afdekt |
| d4 | BC2b | 4 Schalen: scharnieren van linnen [samen.schalenScharnier, samenvoegen] | 4e | standaard | · | beeld 4e: 29 % zichtbaar als de geest afdekt |
| d4 | BC2b | 4 Schalen: scharnieren van linnen [samen.schalenScharnier, samenvoegen] | 4f | standaard | · | beeld 4f: 0 % zichtbaar als de geest afdekt |
| bakkentoren | BC2c (nieuw in M2) | 6 Helft B buiten bekleden [helftB.buiten:helftB.buiten, bekleed] | 6j | · | standaard | beeld 6j: 1 % zichtbaar als de geest afdekt; geen eigen beeld van achter |

- Het vangnet werkt alleen op een stap "samen.…" of "helft….…" (`camera.ts:548-549`). Daarom blijven staan: BC2b in een bouwstap (Kraagdoos 2d), in een sluitstap (Chitsu 4c, Bakkentoren 7c) en in "Lade passen" (O3 16b, O4 16b, O5 11b, D2 18b, D6 9e) en "Middendriehoeken op de romp" (D2 13b, 13d): daar vindt het vangnet geen camera waarin het lukt.
- Geen stijging door het vangnet in BC2b of BC3x. De enige nieuwe tellende melding is de BC2c van de Bakkentoren (beeld 6j; zie hoofdstuk 1). Zij is te herstellen door `BEKEND_094` niet aan te raken en de fout zelf op te lossen, of telt als "bekend, één minder, andere letter": dat is een keuze voor STOP 1 (een lijst aanpassen aan een nieuwe letter is geen ruimere grens, maar moet genoemd worden).
- Het vangnet staat nu niet aan voor de Magneetdoos; komt het onder `herzien`, dan krijgt ook zij het. Dat is hier niet gemeten (de meting gaat over de 19 oude kaarten).

## 6. De tabellen per meting (kaart | maat | telt | bekend | per controle)

### M0: herzien uit

| Kaart | Maat | Telt | Bekend | Telt per controle | Bekend per controle | BC2c |
|---|---|---|---|---|---|---|
| kraagdoos | standaard | 5 | 30 | INV3 1, BC2b 3, BC23 1 | BC2b 22, BC3x 8 | · |
| kraagdoos | klein | 5 | 29 | INV3 1, BC2b 3, BC23 1 | BC2b 22, BC3x 7 | · |
| kraagdoos | groot | 5 | 26 | INV3 1, BC2b 3, BC23 1 | BC2b 19, BC3x 7 | · |
| o1 | standaard | · | 9 | · | BC2b 9 | · |
| o1 | klein | · | 9 | · | BC2b 9 | · |
| o1 | groot | · | 9 | · | BC2b 9 | · |
| o1-pennenbak | standaard | 1 | 8 | BC2b 1 | BC2b 7, BC3x 1 | · |
| o1-pennenbak | klein | 1 | 8 | BC2b 1 | BC2b 7, BC3x 1 | · |
| o1-pennenbak | groot | 1 | 8 | BC2b 1 | BC2b 7, BC3x 1 | · |
| o2 | standaard | · | 6 | · | BC2b 5, BC3x 1 | · |
| o2 | klein | · | 6 | · | BC2b 5, BC3x 1 | · |
| o2 | groot | 1 | 9 | BC19 1 | BC2b 6, BC3x 3 | · |
| o3a | standaard | · | 6 | · | BC2b 6 | · |
| o3a | klein | · | 8 | · | BC2b 8 | · |
| o3a | groot | · | 7 | · | BC2b 7 | · |
| o3 | standaard | 1 | 23 | BC2b 1 | BC2b 16, BC3x 7 | · |
| o3 | klein | 2 | 23 | BC2b 1, BC19 1 | BC2b 17, BC3x 6 | · |
| o3 | groot | 2 | 25 | BC2b 1, BC19 1 | BC2b 17, BC3x 8 | · |
| o4 | standaard | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o4 | klein | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o4 | groot | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o5 | standaard | 2 | 14 | BC2b 2 | BC2b 14 | · |
| o5 | klein | 4 | 14 | BC2b 2, BC19 2 | BC2b 14 | · |
| o5 | groot | 4 | 14 | BC2b 2, BC19 2 | BC2b 14 | · |
| chitsu-A | standaard | 1 | · | BC2b 1 | · | · |
| chitsu-A | klein | 7 | · | INV1 2, BC3 4, BC2b 1 | · | · |
| chitsu-A | groot | 7 | · | INV1 2, BC3 4, BC2b 1 | · | · |
| chitsu-B | standaard | 4 | · | BC2b 1, BC18 3 | · | · |
| chitsu-B | klein | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-B | groot | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-C | standaard | 4 | · | BC2b 1, BC18 3 | · | · |
| chitsu-C | klein | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-C | groot | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| bakkentoren | standaard | 1 | 21 | BC2b 1 | BC2b 14, BC3x 7 | 0 telt, 2 bekend |
| bakkentoren | klein | 1 | 23 | BC2b 1 | BC2b 17, BC3x 6 | · |
| bakkentoren | groot | 1 | 25 | BC2b 1 | BC2b 19, BC3x 6 | · |
| bakkentoren-d5 | standaard | · | 20 | · | BC2b 19, BC3x 1 | · |
| bakkentoren-d5 | klein | · | 24 | · | BC2b 19, BC3x 5 | · |
| bakkentoren-d5 | groot | · | 20 | · | BC2b 15, BC3x 5 | · |
| d2 | standaard | 9 | 28 | BC2 2, BC2b 6, BC23 1 | BC2b 25, BC3x 3 | · |
| d2 | klein | 8 | 29 | BC2b 6, BC19 1, BC23 1 | BC2b 25, BC3x 4 | · |
| d2 | groot | 7 | 29 | BC2b 5, BC19 1, BC23 1 | BC2b 25, BC3x 4 | · |
| d3 | standaard | · | 26 | · | BC2b 14, BC3x 12 | · |
| d3 | klein | · | 26 | · | BC2b 14, BC3x 12 | · |
| d3 | groot | · | 16 | · | BC2b 14, BC3x 2 | · |
| d4 | standaard | 5 | 9 | BC2b 5 | BC2b 9 | · |
| d4 | klein | 6 | 10 | BC15 2, BC2b 2, BC22 2 | BC2b 10 | · |
| d4 | groot | 6 | 9 | BC15 2, BC2b 2, BC22 2 | BC2b 9 | · |
| d6 | standaard | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d6 | klein | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d6 | groot | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d7 | standaard | · | 17 | · | BC2b 14, BC3x 3 | · |
| d7 | klein | · | 17 | · | BC2b 14, BC3x 3 | · |
| d7 | groot | · | 17 | · | BC2b 14, BC3x 3 | · |
| veelhoek | standaard | · | 12 | · | BC2b 10, BC3x 2 | · |
| veelhoek | klein | · | 12 | · | BC2b 10, BC3x 2 | · |
| veelhoek | groot | · | 14 | · | BC2b 10, BC3x 4 | · |

### M1: herzien aan

| Kaart | Maat | Telt | Bekend | Telt per controle | Bekend per controle | BC2c |
|---|---|---|---|---|---|---|
| kraagdoos | standaard | 4 | 30 | INV3 1, BC2b 3 | BC2b 22, BC3x 8 | · |
| kraagdoos | klein | 4 | 29 | INV3 1, BC2b 3 | BC2b 22, BC3x 7 | · |
| kraagdoos | groot | 4 | 26 | INV3 1, BC2b 3 | BC2b 19, BC3x 7 | · |
| o1 | standaard | · | 9 | · | BC2b 9 | · |
| o1 | klein | · | 9 | · | BC2b 9 | · |
| o1 | groot | · | 9 | · | BC2b 9 | · |
| o1-pennenbak | standaard | 1 | 7 | BC12 1 | BC2b 6, BC3x 1 | · |
| o1-pennenbak | klein | 1 | 7 | BC12 1 | BC2b 6, BC3x 1 | · |
| o1-pennenbak | groot | 1 | 7 | BC12 1 | BC2b 6, BC3x 1 | · |
| o2 | standaard | · | 6 | · | BC2b 5, BC3x 1 | · |
| o2 | klein | · | 6 | · | BC2b 5, BC3x 1 | · |
| o2 | groot | 1 | 9 | BC19 1 | BC2b 6, BC3x 3 | · |
| o3a | standaard | · | 6 | · | BC2b 6 | · |
| o3a | klein | · | 8 | · | BC2b 8 | · |
| o3a | groot | · | 7 | · | BC2b 7 | · |
| o3 | standaard | 1 | 23 | BC2b 1 | BC2b 16, BC3x 7 | · |
| o3 | klein | 2 | 23 | BC2b 1, BC19 1 | BC2b 17, BC3x 6 | · |
| o3 | groot | 2 | 25 | BC2b 1, BC19 1 | BC2b 17, BC3x 8 | · |
| o4 | standaard | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o4 | klein | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o4 | groot | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o5 | standaard | 2 | 14 | BC2b 2 | BC2b 14 | · |
| o5 | klein | 4 | 14 | BC2b 2, BC19 2 | BC2b 14 | · |
| o5 | groot | 4 | 14 | BC2b 2, BC19 2 | BC2b 14 | · |
| chitsu-A | standaard | 1 | · | BC2b 1 | · | · |
| chitsu-A | klein | 7 | · | INV1 2, BC3 4, BC2b 1 | · | · |
| chitsu-A | groot | 7 | · | INV1 2, BC3 4, BC2b 1 | · | · |
| chitsu-B | standaard | 4 | · | BC2b 1, BC18 3 | · | · |
| chitsu-B | klein | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-B | groot | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-C | standaard | 4 | · | BC2b 1, BC18 3 | · | · |
| chitsu-C | klein | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-C | groot | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| bakkentoren | standaard | 1 | 21 | BC2b 1 | BC2b 14, BC3x 7 | 0 telt, 2 bekend |
| bakkentoren | klein | 1 | 23 | BC2b 1 | BC2b 17, BC3x 6 | · |
| bakkentoren | groot | 1 | 25 | BC2b 1 | BC2b 19, BC3x 6 | · |
| bakkentoren-d5 | standaard | · | 20 | · | BC2b 19, BC3x 1 | · |
| bakkentoren-d5 | klein | · | 24 | · | BC2b 19, BC3x 5 | · |
| bakkentoren-d5 | groot | · | 20 | · | BC2b 15, BC3x 5 | · |
| d2 | standaard | 7 | 28 | BC2b 6, BC23 1 | BC2b 25, BC3x 3 | · |
| d2 | klein | 8 | 29 | BC2b 6, BC19 1, BC23 1 | BC2b 25, BC3x 4 | · |
| d2 | groot | 7 | 29 | BC2b 5, BC19 1, BC23 1 | BC2b 25, BC3x 4 | · |
| d3 | standaard | · | 26 | · | BC2b 14, BC3x 12 | · |
| d3 | klein | · | 26 | · | BC2b 14, BC3x 12 | · |
| d3 | groot | · | 16 | · | BC2b 14, BC3x 2 | · |
| d4 | standaard | 5 | 9 | BC2b 5 | BC2b 9 | · |
| d4 | klein | 8 | 10 | BC15 2, BC2b 2, BC22 4 | BC2b 10 | · |
| d4 | groot | 8 | 9 | BC15 2, BC2b 2, BC22 4 | BC2b 9 | · |
| d6 | standaard | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d6 | klein | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d6 | groot | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d7 | standaard | · | 17 | · | BC2b 14, BC3x 3 | · |
| d7 | klein | · | 17 | · | BC2b 14, BC3x 3 | · |
| d7 | groot | · | 17 | · | BC2b 14, BC3x 3 | · |
| veelhoek | standaard | · | 12 | · | BC2b 10, BC3x 2 | · |
| veelhoek | klein | · | 12 | · | BC2b 10, BC3x 2 | · |
| veelhoek | groot | · | 14 | · | BC2b 10, BC3x 4 | · |

### M2: herzien aan en het vangnet (M3 is op elk ontwerp gelijk aan M2)

| Kaart | Maat | Telt | Bekend | Telt per controle | Bekend per controle | BC2c |
|---|---|---|---|---|---|---|
| kraagdoos | standaard | 2 | 30 | INV3 1, BC2b 1 | BC2b 22, BC3x 8 | · |
| kraagdoos | klein | 2 | 29 | INV3 1, BC2b 1 | BC2b 22, BC3x 7 | · |
| kraagdoos | groot | 2 | 26 | INV3 1, BC2b 1 | BC2b 19, BC3x 7 | · |
| o1 | standaard | · | 9 | · | BC2b 9 | · |
| o1 | klein | · | 9 | · | BC2b 9 | · |
| o1 | groot | · | 9 | · | BC2b 9 | · |
| o1-pennenbak | standaard | 1 | 7 | BC12 1 | BC2b 6, BC3x 1 | · |
| o1-pennenbak | klein | 1 | 7 | BC12 1 | BC2b 6, BC3x 1 | · |
| o1-pennenbak | groot | 1 | 7 | BC12 1 | BC2b 6, BC3x 1 | · |
| o2 | standaard | · | 6 | · | BC2b 5, BC3x 1 | · |
| o2 | klein | · | 6 | · | BC2b 5, BC3x 1 | · |
| o2 | groot | 1 | 9 | BC19 1 | BC2b 6, BC3x 3 | · |
| o3a | standaard | · | 6 | · | BC2b 6 | · |
| o3a | klein | · | 8 | · | BC2b 8 | · |
| o3a | groot | · | 7 | · | BC2b 7 | · |
| o3 | standaard | 1 | 23 | BC2b 1 | BC2b 16, BC3x 7 | · |
| o3 | klein | 2 | 23 | BC2b 1, BC19 1 | BC2b 17, BC3x 6 | · |
| o3 | groot | 2 | 25 | BC2b 1, BC19 1 | BC2b 17, BC3x 8 | · |
| o4 | standaard | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o4 | klein | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o4 | groot | 1 | 14 | BC2b 1 | BC2b 13, BC3x 1 | · |
| o5 | standaard | 1 | 14 | BC2b 1 | BC2b 14 | · |
| o5 | klein | 3 | 14 | BC2b 1, BC19 2 | BC2b 14 | · |
| o5 | groot | 3 | 14 | BC2b 1, BC19 2 | BC2b 14 | · |
| chitsu-A | standaard | 1 | · | BC2b 1 | · | · |
| chitsu-A | klein | 7 | · | INV1 2, BC3 4, BC2b 1 | · | · |
| chitsu-A | groot | 7 | · | INV1 2, BC3 4, BC2b 1 | · | · |
| chitsu-B | standaard | 4 | · | BC2b 1, BC18 3 | · | · |
| chitsu-B | klein | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-B | groot | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-C | standaard | 4 | · | BC2b 1, BC18 3 | · | · |
| chitsu-C | klein | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| chitsu-C | groot | 10 | · | INV1 2, BC3 4, BC2b 1, BC18 3 | · | · |
| bakkentoren | standaard | 2 | 21 | BC2b 1, BC2c 1 | BC2b 14, BC3x 7 | 1 telt, 0 bekend |
| bakkentoren | klein | 1 | 23 | BC2b 1 | BC2b 17, BC3x 6 | · |
| bakkentoren | groot | 1 | 25 | BC2b 1 | BC2b 19, BC3x 6 | · |
| bakkentoren-d5 | standaard | · | 20 | · | BC2b 19, BC3x 1 | · |
| bakkentoren-d5 | klein | · | 24 | · | BC2b 19, BC3x 5 | · |
| bakkentoren-d5 | groot | · | 20 | · | BC2b 15, BC3x 5 | · |
| d2 | standaard | 4 | 28 | BC2b 3, BC23 1 | BC2b 25, BC3x 3 | · |
| d2 | klein | 5 | 29 | BC2b 3, BC19 1, BC23 1 | BC2b 25, BC3x 4 | · |
| d2 | groot | 5 | 29 | BC2b 3, BC19 1, BC23 1 | BC2b 25, BC3x 4 | · |
| d3 | standaard | · | 26 | · | BC2b 14, BC3x 12 | · |
| d3 | klein | · | 26 | · | BC2b 14, BC3x 12 | · |
| d3 | groot | · | 16 | · | BC2b 14, BC3x 2 | · |
| d4 | standaard | · | 9 | · | BC2b 9 | · |
| d4 | klein | 6 | 10 | BC15 2, BC22 4 | BC2b 10 | · |
| d4 | groot | 6 | 9 | BC15 2, BC22 4 | BC2b 9 | · |
| d6 | standaard | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d6 | klein | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d6 | groot | 1 | 12 | BC2b 1 | BC2b 11, BC3x 1 | · |
| d7 | standaard | · | 17 | · | BC2b 14, BC3x 3 | · |
| d7 | klein | · | 17 | · | BC2b 14, BC3x 3 | · |
| d7 | groot | · | 17 | · | BC2b 14, BC3x 3 | · |
| veelhoek | standaard | · | 12 | · | BC2b 10, BC3x 2 | · |
| veelhoek | klein | · | 12 | · | BC2b 10, BC3x 2 | · |
| veelhoek | groot | · | 14 | · | BC2b 10, BC3x 4 | · |

"Bekend" in deze tabellen is zonder BC2c; BC2c staat in de laatste kolom.

### De eerste drie tellende meldingen per kaart (M2; letterlijk)

Per kaart de eerste drie verschillende plaatsen (controle en beeld), in de volgorde standaard, klein, groot. Alle tellende meldingen van elke meting staan in het JSON-bestand (`metingen.<M>.perOntwerp[].meldingen`). Waar M1 meer heeft dan M2: zie de tabel van hoofdstuk 5.

| Kaart | Aantal telt (M2) | Controle | Stap [id, soort] | Beeld | Tekst | Maten |
|---|---|---|---|---|---|---|
| kraagdoos | 6 | INV3 | geen stap (kern) | – | blok binnenbodem (binnenbodem, 111 × 71 × 2,4) heeft geen regel in de stuklijst | standaard, klein, groot |
| kraagdoos | 6 | BC2b | 2 Bak bouwen [bak.skelet, bouw] | 2d | beeld 2d: 52 % zichtbaar als de geest afdekt | standaard, klein, groot |
| o1 | · | – | – | – | geen tellende melding | – |
| o1-pennenbak | 3 | BC12 | 6 Schotten in de bak plaatsen [samen.schottenPlaatsen.bak, samenvoegen] | 6a | beeld 6a: maat wand (39,6) niet in de zin | standaard, klein, groot |
| o2 | 1 | BC19 | 4 Bak binnen bekleden [bak.binnen:bak.binnen, bekleed] | 4f | beeld 4f: vel P2 ligt niet op B1, B2 (doel: A, B1, B2, C1, C2) | groot |
| o3a | · | – | – | – | geen tellende melding | – |
| o3 | 5 | BC2b | 16 Lade passen [samen.ladePassen, samenvoegen] | 16b | beeld 16b: 1 % zichtbaar als de geest afdekt | standaard, klein, groot |
| o3 | 5 | BC19 | 4 Romp binnen bekleden [romp.binnen:bak.binnen, bekleed] | 4g | beeld 4g: vel P4 ligt niet op RA, RV (doel: T, RA, RZ1, RZ2, RV) | klein, groot |
| o4 | 3 | BC2b | 16 Lade passen [samen.ladePassen, samenvoegen] | 16b | beeld 16b: 1 % zichtbaar als de geest afdekt | standaard, klein, groot |
| o5 | 7 | BC2b | 11 Lade passen [samen.ladePassen, samenvoegen] | 11b | beeld 11b: 24 % zichtbaar als de geest afdekt | standaard, klein, groot |
| o5 | 7 | BC19 | 3 Romp buiten bekleden [romp.buiten:romp.buiten, bekleed] | 3i | beeld 3i: vel P1 ligt niet op P4 (doel: Z1, Z2, R, P1, P4) | klein, groot |
| o5 | 7 | BC19 | 4 Romp binnen bekleden [romp.binnen:romp.binnen, bekleed] | 4e | beeld 4e: vel P5 ligt niet op P1, P4 (doel: Z1, Z2, R, P1, P4) | klein, groot |
| chitsu-A | 15 | BC2b | 4 Kast: sluiting [kast.sluiting, sluiting] | 4c | beeld 4c: 0 % zichtbaar als de geest afdekt | standaard, klein, groot |
| chitsu-A | 15 | INV1 | geen stap (kern) | – | S2 en P1 overlappen 34 mm³ | klein, klein, groot, groot |
| chitsu-A | 15 | BC3 | 4 Kast: sluiting [kast.sluiting, sluiting] | 4e | beeld 4e: S2 en P1 overlappen 34 mm³ | klein, klein, groot, groot |
| chitsu-A | | | | | (nog 1 andere plaatsen: BC3 6a) | |
| chitsu-B | 24 | BC2b | 4 Kast: sluiting [kast.sluiting, sluiting] | 4c | beeld 4c: 0 % zichtbaar als de geest afdekt | standaard, klein, groot |
| chitsu-B | 24 | BC18 | 2 Kast buiten bekleden [kast.buiten:kast.buiten, bekleed] | 2c | beeld 2c: vel P2: 57 panelen | standaard, klein, groot |
| chitsu-B | 24 | BC18 | 2 Kast buiten bekleden [kast.buiten:kast.buiten, bekleed] | 2d | beeld 2d: vel P2: 57 panelen | standaard, klein, groot |
| chitsu-B | | | | | (nog 4 andere plaatsen: BC18 2e, INV1 , BC3 4e, BC3 6a) | |
| chitsu-C | 24 | BC2b | 4 Kast: sluiting [kast.sluiting, sluiting] | 4c | beeld 4c: 0 % zichtbaar als de geest afdekt | standaard, klein, groot |
| chitsu-C | 24 | BC18 | 2 Kast buiten bekleden [kast.buiten:kast.buiten, bekleed] | 2c | beeld 2c: vel P2: 57 panelen | standaard, klein, groot |
| chitsu-C | 24 | BC18 | 2 Kast buiten bekleden [kast.buiten:kast.buiten, bekleed] | 2d | beeld 2d: vel P2: 57 panelen | standaard, klein, groot |
| chitsu-C | | | | | (nog 4 andere plaatsen: BC18 2e, INV1 , BC3 4e, BC3 6a) | |
| bakkentoren | 4 | BC2b | 7 Helft A: sluiting [helftA.sluiting, sluiting] | 7c | beeld 7c: 7 % zichtbaar als de geest afdekt | standaard, klein, groot |
| bakkentoren | 4 | BC2c | 6 Helft B buiten bekleden [helftB.buiten:helftB.buiten, bekleed] | 6j | beeld 6j: 1 % zichtbaar als de geest afdekt; geen eigen beeld van achter | standaard |
| bakkentoren-d5 | · | – | – | – | geen tellende melding | – |
| d2 | 14 | BC2b | 13 Middendriehoeken op de romp [samen.middendriehoekOpRomp, samenvoegen] | 13b | beeld 13b: 21 % zichtbaar als de geest afdekt | standaard, klein, groot |
| d2 | 14 | BC2b | 13 Middendriehoeken op de romp [samen.middendriehoekOpRomp, samenvoegen] | 13d | beeld 13d: 3 % zichtbaar als de geest afdekt | standaard, klein, groot |
| d2 | 14 | BC2b | 18 Lade passen [samen.ladePassen, samenvoegen] | 18b | beeld 18b: 23 % zichtbaar als de geest afdekt | standaard, klein, groot |
| d2 | | | | | (nog 2 andere plaatsen: BC23 11b, BC19 7e) | |
| d3 | · | – | – | – | geen tellende melding | – |
| d4 | 12 | BC15 | 4 Schalen: scharnieren van linnen [samen.schalenScharnier, samenvoegen] | 4d | scharnier SZL-C1.buiten: middellijn 2.25 mm naast de spleet (4d) | klein, klein, groot, groot |
| d4 | 12 | BC22 | 2 Middenbak bouwen [middenbak.skelet, bouw] | 2c | beeld 2c: 17 woorden: "Lijm de zijranden van C1 en C2 tegen A, B2 en B1, 1 mm boven de vloer." | klein, klein, groot, groot |
| d4 | 12 | BC22 | 4 Schalen: scharnieren van linnen [samen.schalenScharnier, samenvoegen] | 4a | beeld 4a: 17 woorden: "Lijm strook SZ L–C L en leg hem over de spleet tussen SZ L en C L." | klein, groot |
| d4 | | | | | (nog 1 andere plaatsen: BC22 4c) | |
| d6 | 3 | BC2b | 9 Lade passen [samen.ladePassen, samenvoegen] | 9e | beeld 9e: 18 % zichtbaar als de geest afdekt | standaard, klein, groot |
| d7 | · | – | – | – | geen tellende melding | – |
| veelhoek | · | – | – | – | geen tellende melding | – |

Bij Chitsu staat een maat twee keer als er twee meldingen op dezelfde plaats zijn (S2 en P1, S2 en P3). De tweede INV1 is gemeten: "S2 en P3 overlappen 34 mm³" (`chitsu-A@klein`); het vorige rapport had dat alleen afgeleid.

## 7. Laag 1 met herzien aan

Gemeten in M0 en in M1, met `referentieLicht(o)` (`scripts/referenties.ts:125`) naast `zonderBeelden(leesReferentie(<kaart>))` voor de 19 kaarten in de standaardmaat en de 2 fixtures van 0.8 (`scharnierdoos-li150`, template o2; `bakkentoren-3-lagen-bak1-sier2`, template bakkentoren):

| Deel | M0: verschil met het bestand | M1: verschil met het bestand |
|---|---|---|
| kaart | 0 van 21 | 0 van 21 |
| buitenmaat | 0 van 21 | 0 van 21 |
| afgeleid | 0 van 21 | 0 van 21 |
| stuklijst | 0 van 21 | 0 van 21 |
| meldingen | 0 van 21 | 0 van 21 |
| stappen | 0 van 21 | 0 van 21 |

Voor klein en groot is er geen bestand; daar is de hash per deel van M1, M2 en M3 naast die van M0 gelegd: 0 van 57 ontwerpen verschillen (alle 6 delen).

**De bewering "herzien aan verandert geen maat, geen stuklijst en geen melding van een oude kaart" is hiermee gemeten en klopt** voor de 19 kaarten in 3 maten en de 2 fixtures, ook de stappenlijst (kop, uitleg, soort; zonder beelden). Voorbehoud: geen van deze ontwerpen heeft het veld `looprichting` of `tegenkasjeren` (inventaris, R2 en R3: met die velden kan het wel veranderen; niet gemeten). Het aantal beelden per stap staat niet in laag 1.

## 8. De namen op het snijvel (kartonindeling)

Gemeten met `grijsbordKeuze(o.grijsbord, o.template, o.looprichting)` en `grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)), …)`, zoals `pdf/handleiding.ts:364-365`; per ontwerp de namen (`aftekening.delen[].label`), het aantal vellen en de plaatsen (x, y, breedte, hoogte, draai).

| Ontwerp | Namen anders (M0 → M1) | Van → naar | Plaatsen gelijk | Vellen M0 / M1 |
|---|---|---|---|---|
| o3a@standaard | 4 van 11 | C21 → C2a, C22 → C2b, C11 → C1a, C12 → C1b | ja | 4 / 4 |
| o3a@klein | 4 van 11 | C21 → C2a, C22 → C2b, C11 → C1a, C12 → C1b | ja | 5 / 5 |
| o3a@groot | 4 van 11 | C12 → C1b, C21 → C2a, C22 → C2b, C11 → C1a | ja | 6 / 6 |

- `stukLetter` staat in M1 bij alle 57 ontwerpen en de 2 fixtures aan (in M0 bij geen). Toch veranderen er alleen namen bij **O3a** (3 ontwerpen): C11, C12, C21, C22 worden C1a, C1b, C2a, C2b. Bij de andere 18 kaarten en de 2 fixtures: geen naam anders, de plaatsen gelijk, evenveel vellen.
- Bij O3a blijven de plaatsen en het aantal vellen gelijk; alleen de naam verandert. Dit beantwoordt de open vraag van de inventaris (R4 a): het raakt één template.
- `tests/h27-achterstand-086.test.ts:209-214` (`grijsbordKeuze(undefined, "o1")` geeft `{ velrand: 0 }`) gaat wel om zodra o1 in de lijst staat, ook al verandert er op het snijvel van O1 geen naam.

### Bijvangst: de kartonindeling gooit bij `d7@groot`

- `d7@groot`: M0 `TypeError: Cannot read properties of null (reading 'ri')`; M1, M2, M3 en M2V dezelfde fout. **Het gebeurt ook met herzien uit: het is geen gevolg van herzien.** Ook met `samenPlaatsen: false` (losse proef).
- **Plaats:** `src/boxbuilder/kern/kartonindeling.ts:302` (`vel.vrij[keus.ri]`); `keus = zoek(vel)!` op regel 300 is `null` op een nieuw, leeg vel. Aangeroepen via `beste` (regel 415), `grijsbordVellen` (regel 468) en `grijsbordPerDikte` (regel 515).
- **Oorzaak (gemeten met een losse proef, niet in de repo):** twee functies meten "past" verschillend.
  - `pastMet` (`kartonindeling.ts:138-141`) vergelijkt alleen de kale maat van het deel met het vel. `pak` kiest daarmee het formaat voor een nieuw vel (`klasse`, regel 267; `lijst[klasse(d)]`, regel 296), en `grijsbordVellen` bepaalt ermee of een deel "op maat" moet (regel 464).
  - `ruimteVoor` (`kartonindeling.ts:189-199`) telt bij een polygoon 2 mm tussenruimte op (`TUSSENRUIMTE = 2`, `kern/indeling.ts:96`; GB7, regeldocument regel 2056) aan elke kant waar het deel de velrand niet precies raakt (regel 196-197).
  - Een polygoon die minder dan 2 mm smaller is dan het vel (maar niet precies even breed) past dus volgens `pastMet` wel en volgens `ruimteVoor` niet: `zoek` geeft `null` en regel 302 leest `null.ri`.
- **Het deel:** KU (de U-vormige kapwand van D7, `kern/templates/d7-middenklep.ts:105`), in de maat groot 147,5 × 152,5 mm, een polygoon. A5 is 148 × 210 (`kartonindeling.ts:94`): 147,5 ≤ 148, dus `pastMet` kiest A5; `ruimteVoor` vraagt 147,5 + 2 = 149,5 > 148; gedraaid is 152,5 > 148.
- **Proef met KU alleen** (`grijsbordVellen`, 2 stuks):

| Formaten | Uitkomst |
|---|---|
| A5 en A4 (standaard) | gooit |
| alleen A5 | gooit |
| alleen A4 | goed: 2 × A4, 0 meldingen |
| eigen 147,5 × 210 | goed (het deel raakt de rand: geen tussenruimte) |
| eigen 148 × 210, 149 × 210, 149,4 × 210 | gooit |
| eigen 149,5 × 210, 149,6 × 210, 150 × 210 | goed |
| A5 en A4, velrand 2 | goed: 2 × A4 (144 bruikbaar: `pastMet` wijst A5 af) |

- **Hoe vaak:** van alle 123 ontwerpen van `composities()` (oud en nieuw) gooit alleen `d7@groot`. In `d7@standaard` (KU 114,5 × 119,5) en `d7@klein` (92,5 × 97,5) gaat het goed.
- **Gevolg in de app:** dezelfde aanroep staat in `pdf/handleiding.ts:241` en `:365`, `ui/Grijsbordpaneel.svelte:30` en `ui/studio/Studio.svelte:1516`. Een ontwerp met een polygoon in deze band van 2 mm geeft daar dus dezelfde fout (niet in de app zelf geprobeerd).
- **Waarom het niet eerder opviel:** de proef (`proefNieuw`) roept de kartonindeling niet aan; daarom staat dit niet in de nullijn. De maat "groot" (factor 1,3, `tests/helpers/composities.ts:44`) komt alleen in de matrix voor. In `docs/` staat het nergens anders (grep op `reading 'ri'` en `zoek(vel)!`: alleen dit rapport).
- **Voorstel (geen besluit, niets veranderd):** als open punt opnemen. Het herstel hoort in `pastMet` of in een eigen toets voor polygonen (dezelfde maatstaf als `ruimteVoor`: een polygoon past op een formaat als hij de rand precies raakt of 2 mm overhoudt), zodat `pak` voor KU het A4 kiest. Welke van de twee (A4 kiezen, of de tussenruimte aan de velrand laten vervallen) is een keuze bij GB7: het regeldocument zegt "tussenruimte 2 alleen naast een polygoon", niet wat er aan de velrand geldt.

## 9. Niet nagegaan

- Het vangnet en `voetDicht` voor de Magneetdoos en voor modulaire dozen (laag 3): niet gemeten; de proefwijziging laat `modulair` ongemoeid en de Magneetdoos zat niet in de meting.
- De andere 13 plaatsen die direct op `modulair` kijken (inventaris T3–T15): de inventaris noemt ze structuur zonder gevolg voor een oude template; hier niet omgezet.
- Het zware deel van de referenties (beelden per stap) en het aantal beelden per stap per ontwerp: niet vergeleken, behalve `bakkentoren@standaard` (bijlage C).
- Waarom het vangnet de overgebleven BC2b in "Lade passen" niet redt.
- (Vervallen na het nakijken: elke meting is nu twee keer gedraaid, met dezelfde uitkomst; zie "Nagekeken".)
- Ontwerpen met `looprichting` of `tegenkasjeren`.
- De fout van de kartonindeling bij `d7@groot` (hoofdstuk 8): de oorzaak is gemeten, het herstel niet geprobeerd; ook niet in de app zelf (venster, PDF) bekeken.
- (Vervallen na het nakijken: de 5 runs zijn door de nakijker opnieuw gedraaid en alle tabellen zijn ernaast gelegd; zie "Nagekeken".)

## Bijlage A: de opdrachten

```
ln -s /home/user/boxbuilder/node_modules node_modules
# de proefwijziging van bijlage B in src/boxbuilder/kern/instructie/camera.ts; het script van bijlage D in tests/
for M in M0 M1 M2 M3 M2V; do
  ZWAAR=1 METING=$M MEET_UIT=<map>/$M.json npx vitest run tests/zz-meet-herzien.zwaar.test.ts --no-file-parallelism
done
```

Uitkomst van vitest per run: 59 tests geslaagd (57 ontwerpen, 2 fixtures); duur 34,2 s (M0), 35,1 s (M1), 39,0 s (M2), 38,4 s (M3), 37,1 s (M2V). De controle van M0 tegen de nullijn en alle tabellen van dit rapport zijn met een klein Python-script uit de vijf JSON-bestanden gemaakt (samengevoegd in `meting-herzien.json`).

## Bijlage B: de proefwijziging in de werkmap (niet in de repo)

Met de vlaggen uit (M0, M1) is het gedrag gelijk aan de repo.

```diff
diff --git a/src/boxbuilder/kern/instructie/camera.ts b/src/boxbuilder/kern/instructie/camera.ts
index 97fc4c70..69aac810 100644
--- a/src/boxbuilder/kern/instructie/camera.ts
+++ b/src/boxbuilder/kern/instructie/camera.ts
@@ -721,7 +721,7 @@ export function pasCameraToe(m: Beeldmodel): void {
         }
       }
       maakGeesten(b, raster, binnen || !!b.inBak);
-      if (m.template === "modulair") voetDicht(b);
+      if (m.template === "modulair" || ((globalThis as { MEET_VOET?: boolean }).MEET_VOET && HERZIEN_085.includes(m.template))) voetDicht(b);
       if (b.snijTotZicht) snijTotZicht(b);
       delete b.snijTotZicht;
       if (b.elkDeelInZicht) snijPerDeel(b);
@@ -767,7 +767,7 @@ export function pasCameraToe(m: Beeldmodel): void {
       }
     }
     // V614 (0.9.6, stap F): het vangnet voor BC2b en BC2c (alleen de modulaire doos)
-    if (m.template === "modulair") {
+    if (m.template === "modulair" || ((globalThis as { MEET_VANGNET?: boolean }).MEET_VANGNET && HERZIEN_085.includes(m.template))) {
       const na = vangnetZicht(s.id, nieuw);
       nieuw.splice(0, nieuw.length, ...na);
     }
```

## Bijlage C: de losse proef voor BC2c van `bakkentoren@standaard`

`proef(c, zie, ook)` met `bc2c(m)` (zoals `tests/composities.zwaar.test.ts:26-27`), met `bakkentoren` in de lijst, het vangnet uit en aan:

```
M1 ["beeld 6d: 25 % zichtbaar als de geest afdekt; geen eigen beeld van achter","beeld 6i: 1 % zichtbaar als de geest afdekt; geen eigen beeld van achter"] | beelden per stap: 1:1 2:5 3:5 4:2 5:8 6:9 7:5 8:6 9:6 10:4 11:6 12:7 13:6 14:2
M2 ["beeld 6j: 1 % zichtbaar als de geest afdekt; geen eigen beeld van achter"] | beelden per stap: 1:1 2:5 3:5 4:2 5:8 6:10 7:5 8:6 9:6 10:4 11:6 12:7 13:6 14:2
```

## Bijlage D: het meetscript (`tests/zz-meet-herzien.zwaar.test.ts`, alleen in de werkmap)

```ts
// Meting plan 0.9.7, 3.2 en hoofdstuk 7 stap B (2): de 19 oude kaarten × 3 maten, "telt" en "bekend" per controle.
// Niet in de repo: alleen in de werkmap van de meting. Het stelt geen eis (geen expect): het meet alleen.
//   ZWAAR=1 METING=M0 MEET_UIT=/pad/M0.json npx vitest run tests/zz-meet-herzien.zwaar.test.ts --no-file-parallelism
// METING: M0 = herzien uit; M1 = de lijst HERZIEN_085 aangevuld met elke oude template; M2 = M1 en het vangnet
// (camera.ts:770); M3 = M2 en voetDicht (camera.ts:724). M2V = M1 en alleen voetDicht (om de twee te scheiden).
// M2 en M3 vragen de proefwijziging in src/boxbuilder/kern/instructie/camera.ts (twee regels, zie het rapport):
// de toets `m.template === "modulair"` krijgt erbij `|| (globalThis.MEET_VANGNET && HERZIEN_085.includes(m.template))`
// (regel 770) en `|| (globalThis.MEET_VOET && HERZIEN_085.includes(m.template))` (regel 724).
// GEVAL: begin van het id ("o2,chitsu").
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { afterAll, describe, it } from "vitest";
import { leesReferentie, referentieLicht, zonderBeelden, type Referentie } from "../scripts/referenties";
import { HERZIEN_085 } from "../src/boxbuilder/kern/herzien";
import { grijsbordKeuze, grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { composities, CONTROLES, leesNullijn, proefNieuw, telling, type MatrixHash } from "./helpers/composities";
import { fixture08, FIXTURES_08, TEMPLATES_085 } from "./helpers/kaarten-08";

const meting = process.env.METING ?? "M0";
const kies = process.env.GEVAL?.split(",");
const oud = composities()
  .map((c) => ({ c, template: c.maak().template }))
  .filter((x) => !TEMPLATES_085.includes(x.template) && (!kies || kies.some((k) => x.c.id.startsWith(k))));
// de schakelaar: bij het draaien een gewone array (kern/herzien.ts:8); vóór de eerste proef, daarna niet meer aanraken
const aan = meting === "M0" ? [] : [...new Set(oud.map((x) => x.template))];
const lijst = HERZIEN_085 as string[];
for (const t of aan) if (!lijst.includes(t)) lijst.push(t);
const vlag = globalThis as { MEET_VANGNET?: boolean; MEET_VOET?: boolean };
vlag.MEET_VANGNET = meting === "M2" || meting === "M3";
vlag.MEET_VOET = meting === "M3" || meting === "M2V";

const hashVan = (x: unknown) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);
const DELEN = ["kaart", "buitenmaat", "afgeleid", "stuklijst", "meldingen", "stappen"] as const;
type Laag1 = { hash: Record<string, string>; verschilMetBestand?: string[]; stuklijstDelen?: string[] };

/** Laag 1: referentieLicht per deel als hash; voor de standaardmaat ook naast het bestand in tests/referenties/. */
function laag1(o: Ontwerp, bestand?: string): { l: Laag1; ref: Referentie } {
  const nu = referentieLicht(o);
  const l: Laag1 = { hash: Object.fromEntries(DELEN.map((d) => [d, hashVan(nu[d])])) };
  if (bestand) {
    const ref = zonderBeelden(leesReferentie(bestand));
    l.verschilMetBestand = DELEN.filter((d) => JSON.stringify(nu[d]) !== JSON.stringify(ref[d]));
    l.stuklijstDelen = Object.keys(nu.stuklijst).filter((k) => JSON.stringify((nu.stuklijst as Record<string, unknown>)[k]) !== JSON.stringify((ref.stuklijst as Record<string, unknown>)[k]));
  }
  return { l, ref: nu };
}

/** Het snijvel (kartonindeling): de namen van de stukken per dikte, het aantal vellen en de plaatsen zonder naam. */
function snijvel(o: Ontwerp): { stukLetter: boolean; vellen: number; labels: string[]; plaatsenHash: string; meldingen: number; fout?: string } {
  const { formaten, instelling } = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
  let reeksen: ReturnType<typeof grijsbordPerDikte>;
  try {
    reeksen = grijsbordPerDikte(effectieveStuklijst(o, berekenTemplate(o)), formaten, instelling);
  } catch (e) {
    // de kartonindeling gooit (gemeten: d7@groot, ook met herzien uit): de fout als tekst, geen namen
    return { stukLetter: !!instelling.stukLetter, vellen: 0, labels: [], plaatsenHash: "", meldingen: 0, fout: String(e) };
  }
  const labels = reeksen.flatMap((x) => x.vellen.flatMap((v) => v.aftekening.delen.map((d) => d.label)));
  const plaatsen = reeksen.map((x) => x.vellen.map((v) => [v.naam, v.aftekening.delen.map((d) => [d.x, d.y, d.breedte, d.hoogte, d.draai])]));
  return { stukLetter: !!instelling.stukLetter, vellen: reeksen.reduce((n, x) => n + x.vellen.length, 0), labels, plaatsenHash: hashVan(plaatsen), meldingen: reeksen.reduce((n, x) => n + x.meldingen.length, 0) };
}

type Melding = { code: string; stap: string; beeld: string; tekst: string };
type Rij = { id: string; kaart: string; variant: string; template: string; herzien: boolean; telt: Record<string, number>; bekend: Record<string, number>; bc2c: number; teltTotaal: number; bekendTotaal: number; nullijn: Record<string, number>; boven: string[]; meldingen: Melding[]; hash?: MatrixHash; laag1: Laag1; snijvel: ReturnType<typeof snijvel>; duur: number };
const nul = leesNullijn().perOntwerp;
const rijen: Rij[] = [];
const fixtures: Record<string, { template: string; laag1: Laag1; snijvel: ReturnType<typeof snijvel> }> = {};
const nietNul = (t: Record<string, number>) => Object.fromEntries(Object.entries(t).filter(([, n]) => n > 0));
const som = (t: Record<string, number>) => Object.values(t).reduce((s, n) => s + n, 0);

describe(`meting herzien ${meting}: ${aan.join(", ") || "uit"}`, () => {
  for (const { c, template } of oud) {
    it(c.id, () => {
      const t0 = Date.now();
      let hash: MatrixHash | undefined;
      const uit = proefNieuw(c, (h) => (hash = h));
      const telt = nietNul(telling(uit.fouten));
      // "telt" met BC2c erbij (BC2c staat niet in CONTROLES); "bekend" bevat BC2c uit BEKEND_094
      if (uit.bc2c.length) telt.BC2c = uit.bc2c.length;
      const bekend = nietNul(uit.bekend);
      const n0 = nietNul(nul[c.id] ?? {});
      // per code: telt + bekend hoger dan de nullijn = een getal dat stijgt (G23)
      const boven = [...new Set([...Object.keys(telt), ...Object.keys(bekend)])]
        .filter((k) => k !== "BC2c" && (telt[k] ?? 0) + (bekend[k] ?? 0) > (n0[k] ?? 0))
        .map((k) => `${k}: ${(telt[k] ?? 0) + (bekend[k] ?? 0)} > ${n0[k] ?? 0}`);
      const o = c.maak();
      const { l, ref } = laag1(o, c.variant === "standaard" ? c.kaart : undefined);
      const stapVan = (tekst: string): { stap: string; beeld: string } => {
        const b = /^beeld (\d+)([a-z]*)/.exec(tekst) ?? /\((\d+)([a-z]+)\)$/.exec(tekst);
        if (!b) return { stap: "geen stap (kern)", beeld: "" };
        const s = ref.stappen.find((x) => x.nummer === Number(b[1]));
        return { stap: s ? `${s.nummer} ${s.kop} [${s.id}, ${s.soort}]` : `${b[1]} (onbekend)`, beeld: `${b[1]}${b[2]}` };
      };
      const meldingen: Melding[] = [
        ...CONTROLES.flatMap((code) => (uit.fouten[code] ?? []).map((tekst) => ({ code, ...stapVan(tekst), tekst }))),
        ...uit.bc2c.map((tekst) => ({ code: "BC2c", ...stapVan(tekst), tekst })),
      ];
      rijen.push({ id: c.id, kaart: c.kaart, variant: c.variant, template, herzien: lijst.includes(template), telt, bekend, bc2c: uit.bc2c.length, teltTotaal: som(telt), bekendTotaal: som(bekend), nullijn: n0, boven, meldingen, hash, laag1: l, snijvel: snijvel(o), duur: Date.now() - t0 });
    }, 600000);
  }
  // laag 1 voor de twee fixtures van 0.8 (templates o2 en bakkentoren), alleen stuklijst en snijvel
  for (const naam of kies ? [] : FIXTURES_08) {
    it(`fixture ${naam}`, () => {
      const o = fixture08(naam);
      fixtures[naam] = { template: o.template, laag1: laag1(o, naam).l, snijvel: snijvel(o) };
    }, 600000);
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
    const uit = { meting, herzienAan: aan, vangnet: !!vlag.MEET_VANGNET, voetDicht: !!vlag.MEET_VOET, controles: CONTROLES.length, totaal, perKaart, perOntwerp: rijen, fixtures };
    if (process.env.MEET_UIT) writeFileSync(process.env.MEET_UIT, JSON.stringify(uit, null, 1) + "\n");
    console.log(`${meting}: herzien aan: ${aan.join(", ") || "geen"}; ontwerpen ${totaal.ontwerpen}; telt ${totaal.telt}; bekend ${totaal.bekend}`);
    for (const [kaart, k] of Object.entries(perKaart)) console.log(`${kaart} (${k.template}): telt ${k.telt}, bekend ${k.bekend} | ${Object.entries(k.perCode).map(([c, n]) => `${c} ${n.telt}/${n.bekend}`).join(", ")}`);
    for (const r of rijen) if (r.boven.length) console.log(`BOVEN DE NULLIJN ${r.id}: ${r.boven.join("; ")}`);
  });
});
```

## Nagekeken

**25 december 2026, door een onafhankelijke nakijker.** In dezelfde werkmap (commit `d054ee8b`, met de proefwijziging van bijlage B en het script van bijlage D).

- **Alle 5 runs opnieuw gedraaid** (M0, M1, M2, M3, M2V; elk 57 ontwerpen en 2 fixtures, dus alle 19 kaarten × 3 maten, ook Kraagdoos, Chitsu A, B, C en D4). Per ontwerp is elk veld (telt, bekend, BC2c, de meldingen letterlijk, de hash van het beeldmodel, laag 1, het snijvel; zonder de duur) gelijk aan `meting-herzien.json`: 0 van 5 × 57 ontwerpen anders, ook `perKaart` en de fixtures. Duur: 49,0 s, 49,6 s, 46,9 s, 47,9 s en 34,5 s (de 34 tot 39 s van bijlage A zijn van de eerste keer).
- **M0 tegen de nullijn, alle 57:** telt + bekend (zonder BC2c) per ontwerp en per controle gelijk aan `tests/fixtures/0.8.5/nullijn.json`: 0 afwijkingen; som 920 aan beide kanten; daarnaast 2 × BC2c bekend.
- **De telling:** het script telt met `proefNieuw` (`tests/helpers/composities.ts:1684`). "Telt" = `telling(uit.fouten)` over de 50 controles van `CONTROLES` (`composities.ts:117`), plus de BC2c die niet in `BEKEND_094` staat. "Bekend" = BC2b en BC3x met een beeld in een stap van de soort "bekleed" (`composities.ts:1712-1717`; dezelfde regel als `BEKEND_IN_BEKLEEDSTAP` en `splitsBekend`, `kern/instructie/proef.ts:108` en `:161`), plus de BC2c uit `BEKEND_094`. In deze 57 ontwerpen komt geen andere code in "bekend" voor (de lijst `BEKEND_090` raakt ze niet). `tests/helpers/composities.ts` en `kern/instructie/proef.ts` zijn in de werkmap gelijk aan de hoofdmap.
- **De sommen nageteld uit de eigen runs:** telt 147, 146, 121, 121, 146; bekend met BC2c 775, 772, 770, 770, 772. BC2b telt 65, 62, 36, 36, 62 (het vangnet: 26 weg: Kraagdoos 6, O5 3, D2 8, D4 9); BC2b bekend 632, 629, 629, 629, 629; BC3x bekend 141 in elke meting; BC2c bekend 2, 2, 0, 0, 2 en telt 0, 0, 1, 1, 0. M3 = M2 en M2V = M1 op alle 57. Het beeldmodel is in M1 bij 57 van 57 anders dan in M0 en in M2 bij 13 anders dan in M1.
- **De tabellen van het rapport** zijn met een script naast de eigen runs gelegd: hoofdstuk 6 (3 × 57 rijen), hoofdstuk 2 (19 rijen, twee tabellen) en de kolom "Plan 3.2" tegen het plan (regel 76-81): 0 rijen anders. Hoofdstuk 3, 4, 5 en "de eerste drie tellende meldingen" zijn uit de eigen runs opnieuw afgeleid en regel voor regel gelijk.
- **Laag 1, los nagegaan voor 5 kaarten** (Kraagdoos, Chitsu B, D4, O3a, Bakkentoren; standaardmaat): de hele uitkomst van `referentieLicht(o)` is met herzien uit en met herzien aan letter voor letter gelijk aan `zonderBeelden(leesReferentie(<kaart>))`. De schakelaar stond echt aan (`herzien(o)` waar, `stukLetter` aan). Tegenproef: dezelfde kaart in de maat klein is niet gelijk aan het bestand, dus de vergelijking ziet een verschil wel.
- **Bijlage C** opnieuw gedraaid: dezelfde twee regels (6d en 6i zonder het vangnet, 6j met; stap 6 heeft 9 en 10 beelden).
- **`d7@groot`** opnieuw gedraaid: van de 123 ontwerpen van `composities()` gooit alleen `d7@groot`, op `kartonindeling.ts:302`; ook met herzien uit en met `samenPlaatsen: false`. KU is 147,5 × 152,5 (standaard 114,5 × 119,5; klein 92,5 × 97,5), een polygoon. De proeftabel met KU alleen is rij voor rij gelijk. De regelnummers van hoofdstuk 8 kloppen.
- **Verbeterd in het rapport:** één zin in hoofdstuk 1 (de stijging van BC22 bij D4 is twee meldingen op beeld 2c: Nederlands 17 woorden, Engels 18 woorden) en twee regels in hoofdstuk 9 die niet meer gelden. Geen getal is veranderd.
- **Niet nagekeken:** de fout bij `d7@groot` in de app zelf; de punten van hoofdstuk 9 die er nog staan.
