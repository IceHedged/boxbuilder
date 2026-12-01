# Bound – plan 0.7.3: binnenkant van de wikkel, gatenschema en stappenraster

30 nov 2026. Basis: Bound 0.7.2 (deel E van plan 0.7.2: dubbelzijdig, naaivolgorde binnenin), `src/gedeeld/wikkel/binnen.ts`, `korteVorm` in `src/stab/kern/reeks.ts`, en het voorbeeld van 30 nov (variant A, gekozen). Status: **besloten**.

**Doel:** de binnenkant van de wikkel is beter te lezen.

1. Bovenaan staat een klein gatenschema met genummerde gaten, in de stijl van het ponssjabloon. Zo weet de gebruiker welk gat welk nummer heeft.
2. De stappen hebben geen nummers meer. Elke stap staat in een eigen vak van een raster. Zeer dunne lijnen scheiden de vakken, horizontaal en verticaal.
3. De korte vorm is korter: "in 4" in plaats van "in bij 4".

**Tegelijk met ander werk:** een andere sessie werkt aan Boxbuilder plan 0.8 (handleidingen), op een eigen branch. Deze sessie werkt daarom ook op een eigen branch en volgt de regels in hoofdstuk 5 (SP-regels).

## 0. Besluiten (30 nov, bevestigd)

| # | Besluit |
| --- | --- |
| BK1 | **Variant A:** het gatenschema ligt bovenaan, onder de titel, in het eerste paneel (de binnenkant van de voorkant). De rugkant is liggend, de kop links (zoals het ponssjabloon). |
| BK2 | **Geen stapnummers.** Een raster van gelijke vakken met dunne scheidingslijnen. |
| BK3 | **Leesrichting:** per rij van links naar rechts, daarna de volgende rij. Eerst paneel 1 (onder het schema), daarna paneel 2. |
| BK4 | **Korte vorm:** "in 4", "uit 5 (rug)", "in 1 (rug, kop)"; Engels "in 4", "out 5 (spine)". Geen nummer, geen "bij"/"at". |
| BK5 | **Lettertype:** Sorts Mill Goudy blijft, ook voor de gatnummers (WB6). |

## 1. Regels

Alle maten in mm, in één wikkel, oorsprong linksboven. Het tekstvak van een paneel volgt WD6: x van 3 tot 48 (paneel 1, voorkant rechts aan) en van 57 tot 102 (paneel 2); y van 3 tot 96.

### 1.1 Korte vorm (kern)

| # | Regel |
| --- | --- |
| KV1 | `korteVorm` in `src/stab/kern/reeks.ts` geeft "<in/uit> <gat>" en daarna de omslagen tussen haakjes: "in 1 (rug, kop)", "uit 5", "in 4 (rug, staart)". Geen stapnummer, geen "bij"/"at". Engels: "in", "out". |
| KV2 | De bestaande uitvoer van de reeks (.txt, handleiding, stappenblad) verandert niet. Alleen `korteVorm` verandert. |
| KV3 | Werk de tests van WD5 bij (`tests/gedeeld/wikkel/w10-binnen.test.ts`): yotsume-99 NL → `["in 1 (rug, kop)", "uit 2", "in 3", "uit 4 (rug, staart)", "in 3 (rug)", "uit 2 (rug)"]`; EN eerste item → `"in 1 (spine, head)"`. |

### 1.2 Titel

| # | Regel |
| --- | --- |
| TI1 | Titel "Naaivolgorde" (i18n, Engels "Sewing order") blijft: 7 pt cursief, links boven in paneel 1 (x 3, top 3), zoals in 0.7.2. |

### 1.3 Gatenschema (variant A)

| # | Regel |
| --- | --- |
| GS1 | **Plaats:** paneel 1, onder de titel. Bovenkant van het schemavak: y 9,2. Breedte van het schema langs de rug: 0,96 × de breedte van het tekstvak (45 mm) = 43,2 mm. Gecentreerd in het tekstvak. Schaal S = 43,2 / rugmaat (rug 99 → S = 0,436). |
| GS2 | **Rugkant:** een liggende lijn over de hele rug (x 0 … rugmaat), dikte 0,3 mm, zwart (#111). Ligging: y_rug = 9,2 + (grootste diepte van een gat) × S + 2,2. |
| GS3 | **Gaten:** elk gat op (x0 + x·S, y_rug − d·S), met x langs de rug (0 = kop, links) en d de diepte. Teken een kruisje zoals het ponssjabloon: armen 1,1 mm, lijndikte 0,1 mm, en een punt met straal 0,28 mm. Geen gatcirkel. |
| GS4 | **Nummers:** het nummer van het gat (het nummer van het ponssjabloon, `holesOf`), 4,5 pt, regulier, zwart. |
| GS5 | **Plaats van een nummer:** probeer de plaatsen in deze volgorde: rechtsboven, linksboven, rechtsonder, linksonder (elk 0,9 mm schuin van het midden), rechts, links (1,4 mm), boven, onder (1,4 mm, gecentreerd). Neem de eerste plaats die niet overlapt met een ander nummer, met een gatpunt (± 0,5 mm), met de rugkantlijn (± 0,4 mm), en die binnen het schemavak blijft (x van het tekstvak, y van 8 tot y_rug + 3). |
| GS6 | Past geen plaats op 4,5 pt: probeer alles opnieuw op 4,25 pt en daarna op 4 pt (voor alle nummers samen). Past het op 4 pt niet: neem de eerste kandidaat, en geef een waarschuwing bij Export: "Gatnummers overlappen op de wikkel van <patroon>." De export gaat door. |
| GS7 | **Kop en staart:** onder de rugkantlijn, 2,4 mm lager: "kop" links uitgelijnd aan het begin van de lijn, "staart" rechts uitgelijnd aan het eind. 3,6 pt cursief, grijs (#666). Uit i18n (`wikkel.binnenKop`, `wikkel.binnenStaart`; Engels "head", "tail"). |
| GS8 | **Wat er niet in staat:** geen draadlijnen, geen omslagen, geen driehoekjes van schuine omslagen, geen tekst behalve nummers, kop en staart. |
| GS9 | **Geen eigen berekening van gaten:** de gaten en hun nummers komen uit de kern (`holesOf` van het uitgebreide patroon voor maat 99, K1). `src/gedeeld/wikkel/` kent geen steekbinding: het schema krijgt een lijst `{ nummer, x, d }` en de rugmaat binnen. De lijst komt uit `src/stab/wikkel/maak.ts`. |
| GS10 | **Gemengd vel (WV2):** elk vak krijgt het schema van zijn eigen patroon. |

### 1.4 Stappenraster

| # | Regel |
| --- | --- |
| SR1 | **Vlakken:** eerst paneel 1 van y_rug + 4 tot 96, daarna paneel 2 van 3 tot 96. x volgens WD6. |
| SR2 | **Vakbreedte:** de breedste stap (op de huidige grootte) + 2 × 0,7 mm. Aantal kolommen per vlak = vlakbreedte / vakbreedte, naar beneden afgerond, minstens 1. De kolommen verdelen de vlakbreedte gelijk. Beide panelen gebruiken dezelfde vakbreedte. |
| SR3 | **Rijhoogte:** 1,45 × de lettergrootte (in mm). Tekst links in het vak, 0,7 mm vanaf de linkerkant, verticaal gecentreerd. |
| SR4 | **Volgorde:** per rij van links naar rechts (BK3). Een rij is vol: volgende rij. Een vlak is vol: volgende vlak. |
| SR5 | **Scheidingslijnen:** dikte 0,06 mm, grijs (#8a8a8a). Een horizontale lijn boven elke rij behalve de eerste rij van een vlak, over de breedte van alle kolommen. Een verticale lijn links van elk vak behalve het eerste van een rij, 0,35 mm korter aan boven- en onderkant. Geen lijnen rond de buitenkant. |
| SR6 | **Lettergrootte:** begin op 6,5 pt, kleiner in stappen van 0,25 pt tot alle stappen passen, niet kleiner dan 5 pt (WD7). Passend maken met de maten van het lettertype (WP3), zonder DOM. De vakbreedte en het aantal kolommen worden voor elke grootte opnieuw berekend. |
| SR7 | **Past niet op 5 pt:** zelfde melding en gedrag als WD7 (geen PDF). Het schema telt mee in de beschikbare ruimte. |
| SR8 | Een stap is breder dan het vlak (één kolom): de stap mag niet afbreken. Dan past het niet (SR7). |

### 1.5 Wat blijft gelijk

WD1–WD4, WD6 (marges), WD8–WD12 blijven. De plaats van de binnenkant op het vel (WD3, `binnenPlaats`) verandert niet. Op de binnenpagina staan geen snijlijnen (WD9).

## 2. Opbouw

- `src/stab/kern/reeks.ts`: `korteVorm` volgens KV1.
- `src/gedeeld/wikkel/binnen.ts`: nieuwe constanten in `BINNEN` (schema en raster); `binnenIndeling` geeft het schema (gaten met nummerplaatsen, rugkantlijn, kop/staart) en de vakken van het raster (x, y, breedte, hoogte, tekst) en de lijnen. `maakBinnenSvg` tekent dit. Geen DOM.
- `BinnenInhoud.vakken` wordt per vak `{ stappen: string[]; gaten: { nummer: number; x: number; d: number }[]; rug: number }`.
- `src/stab/wikkel/maak.ts` (`binnenInhoud`): vult `gaten` en `rug` uit `holesOf` van het uitgebreide patroon (maat 99), voor elk vak (ook gemengd).
- i18n: `wikkel.binnenKop`, `wikkel.binnenStaart` in `nl.json` en `en.json`.

## 3. Tests

| # | Test |
| --- | --- |
| BT-1 | KV1/KV3: yotsume-99 NL en EN zoals KV3; kikko-99 heeft 22 items, geen item begint met een cijfer, geen item bevat " bij " of " at ". |
| BT-2 | KV2: de reeks (.txt) van alle referentiepatronen is gelijk aan de referentie (bestaande tests blijven groen). |
| BT-3 | GS1–GS3: kikko-99 → S = 43,2/99 (± 0,001); 12 kruisjes; gat 1 (x 10, d 10,7) op x0 + 10·S, y_rug − 10,7·S (± 0,01); de rugkantlijn is 43,2 mm lang. |
| BT-4 | GS5: kikko-99 en asanoha-99 → 12 en 7 nummers op 4,5 pt; geen nummer overlapt met een ander nummer, een gatpunt of de rugkantlijn; alle nummers binnen het schemavak. |
| BT-5 | GS6: een testpatroon met 30 gaten op 1 mm afstand → nummers kleiner tot 4 pt, daarna de waarschuwing; de PDF wordt gemaakt. |
| BT-6 | SR1–SR5: kikko-99 → op 6,5 pt 2 kolommen in paneel 1; de eerste rij is "in 1 (rug, kop)", "uit 5 (rug)"; aantal verticale lijnen = vakken − rijbegin; geen lijn op de buitenkant. |
| BT-7 | SR6/SR7: een testpatroon met heel veel stappen → kleiner dan 6,5 pt, niet onder 5 pt; te veel stappen → melding WD7, geen PDF. |
| BT-8 | GS10: gemengd vel met vier testpatronen → elk vak zijn eigen schema en stappen. |
| BT-9 | WD3, WD6, WT-19, WT-21 blijven groen: alle tekst en lijnen binnen het tekstvak en binnen de eigen wikkel. |
| BT-10 | Beeld: render de binnenpagina van kikko-99 naar PNG en bewaar hem in `docs/0.7.3/` (ter controle door de gebruiker). Geen beeldvergelijking met 0.7.2. |

## 4. Werkplan

| # | Stap | Resultaat |
| --- | --- | --- |
| B1 | `korteVorm` (KV1–KV3). | BT-1, BT-2 groen. |
| B2 | Gegevens: `BinnenInhoud` met gaten en rug; `binnenInhoud` in `maak.ts`. | Typecontrole groen; bestaande tests groen. |
| B3 | Gatenschema in `binnen.ts` (GS1–GS10), i18n. | BT-3, BT-4, BT-5 groen. |
| B4 | Stappenraster (SR1–SR8). | BT-6, BT-7, BT-8, BT-9 groen. |
| B5 | Voorbeeld in het paneel (WD11) en PDF; BT-10. | Rooktest (Playwright): dubbelzijdig, kikko-99 exporteren. PNG in `docs/0.7.3/`. |
| B6 | `docs/changelog/0.7.3-binnenkant.md` (SP5). Daarna einde volgens SP7. | Document aanwezig; pull request `0.7.3-binnenkant` open. |

## 5. Werken naast andere sessies (SP-regels)

Een andere sessie werkt aan Boxbuilder plan 0.8 (handleidingen), op een eigen branch. Die sessie verandert vooral `src/boxbuilder/`, tests van Boxbuilder, `CHANGELOG.md` en `src/i18n/`. Deze sessie mag dat werk niet hinderen.

| # | Regel |
| --- | --- |
| SP1 | Werk op een eigen branch `0.7.3-binnenkant`, gemaakt van `main`. Bestaat de branch al: ga daarop verder. Push nooit naar `main`. |
| SP2 | Verander alleen: `src/gedeeld/wikkel/`, `src/stab/wikkel/`, `src/stab/ui/export/` (alleen als het voorbeeld het nodig heeft), `korteVorm` in `src/stab/kern/reeks.ts`, `tests/gedeeld/wikkel/`, `docs/0.7.3/` en `docs/changelog/0.7.3-binnenkant.md`. Moet een ander bestand veranderen: noteer het bestand en de reden in de changelog van deze sessie. |
| SP3 | Verander niets in `src/boxbuilder/`, in de tests van Boxbuilder of in `docs/` van plan 0.8. |
| SP4 | **Teksten:** voeg alleen de twee nieuwe sleutels toe (`wikkel.binnenKop`, `wikkel.binnenStaart`), in `nl.json` en `en.json`, direct na de andere `wikkel.*`-sleutels. Verander, verplaats of sorteer geen andere sleutel. |
| SP5 | **CHANGELOG en versie:** schrijf alle wijzigingen in `docs/changelog/0.7.3-binnenkant.md`. Verander `CHANGELOG.md` niet. Verander het versienummer niet (`package.json`, `src-tauri/`). |
| SP6 | Een nieuwe bibliotheek: alleen met een reden in de changelog van deze sessie (W7). |
| SP7 | **Einde:** `git fetch`, de nieuwste `main` in de branch samenvoegen, alle tests draaien (`npm test` en `npm run check`). Groen: push de branch en open een pull request naar `main`, met de titel "0.7.3: binnenkant wikkel, gatenschema en stappenraster". Een conflict in een bestand van deze sessie: los het op. Een conflict in een ander bestand of een rode test die niet van deze sessie komt: los het niet op, noteer het in het pull request en open het als concept. |
| SP8 | **Na het samenvoegen (door de gebruiker, later):** een korte opdracht zet `docs/changelog/0.7.3-binnenkant.md` in `CHANGELOG.md` en kiest het versienummer van de release. Dat is niet het werk van deze sessie. |

## 6. Opdracht voor Claude Code

```
Lees docs/Bound – plan 0.7.3 binnenkant wikkel, gatenschema en stappenraster.md helemaal.
Lees ook plan 0.7.2 (hoofdstuk 3, deel E) en plan 0.7.1 (hoofdstuk 2 en 3) in docs/,
en src/gedeeld/wikkel/binnen.ts, src/stab/wikkel/maak.ts en korteVorm in src/stab/kern/reeks.ts.

Een andere sessie werkt tegelijk in deze repo aan Boxbuilder plan 0.8, op een eigen branch.
Raak dat werk niet aan. Volg de SP-regels in hoofdstuk 5.
Maak branch 0.7.3-binnenkant van main, of ga verder op die branch als hij bestaat.

Voer B1 t/m B6 uit (hoofdstuk 4), in die volgorde. Begin elke stap met de tests (rood).

Regels:
- Volg SP1–SP8 en de werkregels W1–W7 van plan 0.7 (hoofdstuk 6).
- De reeks (.txt, handleiding, stappenblad) verandert niet (KV2). Alleen korteVorm verandert.
- src/gedeeld/wikkel/ kent geen steekbinding. Gaten en nummers komen uit de kern via src/stab/wikkel/maak.ts (GS9).
- De maten uit hoofdstuk 1 zijn tests.
- Verander CHANGELOG.md en het versienummer niet. Schrijf in docs/changelog/0.7.3-binnenkant.md.
- Een regel is onduidelijk: kies de eenvoudigste uitleg, noteer de keuze in die changelog en ga door.
- Commit na elke groene stap. Push de branch na elke stap. Nooit naar main.
- Einde volgens SP7: main samenvoegen, alle tests, pull request openen.

Geef aan het einde een korte samenvatting: welke stappen klaar zijn, welke tests groen zijn,
de link naar het pull request en de open punten.
```
