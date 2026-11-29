# Bound – plan 0.8: wikkel voor rug 210 en 297

29 nov 2026. Basis: Bound 0.7.2 (wikkel-99 met stempelvak, vellen, gemengd vel en dubbelzijdig). Status: **voorstel**. Niets is gebouwd. Alle maten in dit plan zijn **vragen aan jou** (hoofdstuk 8). De kolom "voorstel" is een afleiding van wikkel-99. Zij is geen besluit.

**Doel:**

1. Er komen twee nieuwe formaten in het register (WB7): `wikkel-210` en `wikkel-297`.
2. Heeft een patroon een rugmaat van 210 of 297 mm, dan toont Export het deel Wikkel. Dit geldt voor lotus (maten 297 en 210) en voor elk ander patroon met die maten.
3. Alle opties van 0.7.2 werken ook voor de nieuwe formaten: stempelvak, aantal vellen, gemengd vel, dubbelzijdig met naaivolgorde.
4. Een nieuw formaat blijft één bestand met maten en één test. Waar de code nu "A4 staand" of "105 × 99" vastlegt, wordt dat een waarde uit het formaat (hoofdstuk 4).

## 0. Besluiten

| # | Besluit | Status |
| --- | --- | --- |
| WR1 | De wikkelhoogte is de rugmaat (zoals bij wikkel-99: 99 mm hoog bij rug 99). | voorstel |
| WR2 | Een formaat per rugmaat. `past()` gebruikt dezelfde regel als wikkel-99: `abs(rugmaat − maat) ≤ 0,01`. | voorstel |
| WR3 | Geen HTML-referentie. Voor wikkel-99 is de HTML de referentie (WB1). Voor 210 en 297 bestaat zij niet. De referentie is de tabel in hoofdstuk 2, nadat jij haar hebt goedgekeurd. | voorstel, zie V1 |
| WR4 | Papier komt uit het formaat: `vel.papier` (A4 of A3) en `vel.staand`. | voorstel |
| WR5 | De regels van 0.7.2 (WV1–WV10, WD1–WD12) gelden onveranderd. Alleen maten en papier komen uit het formaat. | voorstel |

## 1. Wat wikkel-99 zegt (de basis voor de afleiding)

| Maat | wikkel-99 | Verhouding tot de rugmaat (99) |
| --- | --- | --- |
| Hoogte (= rugmaat) | 99 | 1,000 |
| Paneel (achter- en voorkant) | 50,5 | 0,510 |
| Rug (dikte van het boekje) | 4 | 0,040 |
| Breedte van de wikkel | 105 | 1,061 |
| Schaal van de tekening | 0,85 (de tekening is 84,15 mm lang) | 0,85 |
| Afstand rugrand tot paneelrand (AX) | paneel / 2 + 4,2 = 29,45 | – |
| Stempelvak | 50 × 50 | 0,505 |
| Merknaam, naam van de binding, Japanse naam | 11 pt, 15 → 9 pt, 8,5 pt | – |
| Tekstplaatsen (top merk, streep, binding, Japanse naam) | 60 · 69,5 · 72,5 · 87,5 | 0,61 · 0,70 · 0,73 · 0,88 |
| Vel | A4 staand, 2 × 3 wikkels | – |

De rug van de wikkel is de dikte van het boekje. Zij hangt niet van de rugmaat af. De andere maten hangen er wel van af.

## 2. Voorgestelde maten (alle maten zijn vragen)

Regel van de afleiding: factor k = rugmaat / 99. Paneel = 0,51 × rugmaat, afgerond op 0,5 mm. Rug: zie V2.

| Maat | wikkel-99 | wikkel-210 (voorstel) | wikkel-297 (voorstel) |
| --- | --- | --- | --- |
| k | 1 | 2,121 | 3,000 |
| Hoogte | 99 | 210 | 297 |
| Paneel | 50,5 | 107 | 151,5 |
| Rug | 4 | 6 | 8 |
| Breedte van de wikkel (2 × paneel + rug) | 105 | 220 | 311 |
| Schaal van de tekening | 0,85 | 0,85 | 0,85 |
| Lengte van de tekening | 84,15 | 178,5 | 252,45 |
| Afstand AX | 29,45 | 57,7 (paneel / 2 + 4,2) | 79,95 (paneel / 2 + 4,2) |
| Diepte die past (WG5: (paneel − AX) / schaal) | 24,76 | 57,9 | 84,1 |
| Stempelvak | 50 × 50 | 100 × 100 | 150 × 150 |
| Merknaam | 11 pt | 16,5 pt (1,5 ×) | 22 pt (2 ×) |
| Naam van de binding | 15 → 9 pt | 22,5 → 13,5 pt | 30 → 18 pt |
| Japanse naam | 8,5 pt | 12,75 pt | 17 pt |
| Tekstplaatsen | zie hoofdstuk 1 | verhoudingen van wikkel-99 × 210 | verhoudingen van wikkel-99 × 297 |
| Naaivolgorde binnenin: begin → eind | 6,5 → 5 pt | 8 → 6 pt | 10 → 7 pt |

Opmerkingen:

- De tekeningen van de patronen zijn niet groter dan 24,76 mm diep (bij wikkel-99). Bij 210 en 297 is er veel meer ruimte. De tekening kan dus ook groter dan schaal 0,85 (V4).
- De tekst op de wikkel is geen verhouding van de rugmaat. Een hogere wikkel heeft meer ruimte. Hij heeft niet automatisch grotere letters nodig (V5).

## 3. Past het op het papier, en hoeveel wikkels staan op één vel?

De rug van de wikkel loopt langs de korte zijde van het papier als de wikkelhoogte gelijk is aan de papierbreedte. Dan is de wikkelbreedte de maat langs de lange zijde van het papier.

| Formaat | Wikkel (b × h) | A4 (210 × 297) | A3 (297 × 420) |
| --- | --- | --- | --- |
| wikkel-99 | 105 × 99 | 2 × 3 = 6, staand | 2 × 4 = 8 (niet gebouwd) |
| wikkel-210 | 220 × 210 | **1**, liggend (210 breed = precies de rug, geen marge) | **2**, A3 staand: 1 kolom (220 ≤ 297) × 2 rijen (2 × 210 = 420) |
| wikkel-297 | 311 × 297 | past niet (311 > 297 en 297 > 210) | **1**, A3 liggend (311 ≤ 420; 297 = precies de rug, geen marge) |

Gevolgen:

- Bij 210 op A4 en bij 297 op A3 is de rug precies zo hoog als het papier breed is. De printer drukt dan niet tot de rand. De wikkel moet dan een stukje afgesneden worden, of de tekening moet in de marge van de printer blijven (V3).
- Op A4 past wikkel-297 niet. Het formaat is alleen voor A3.
- Het register moet nu ook de papiermaat kennen. In 0.7.1 is "A4 staand, 2 × 3" een vaste waarde. Nu wordt het een berekening: kolommen = ⌊papierbreedte / wikkelbreedte⌋, rijen = ⌊papierhoogte / wikkelhoogte⌋, voor staand en liggend. Het formaat noemt het papier waarvoor het bedoeld is.

## 4. Opbouw (wat verandert in de code)

Alleen deze plaatsen kennen nu A4 of de maten van wikkel-99. Elke plaats krijgt een waarde uit het formaat.

| Plaats | Nu | Straks |
| --- | --- | --- |
| `formaat.ts`, `vel` | `papier: "A4"` | `papier: "A4" \| "A3"`, `staand: boolean`, `kolommen`, `rijen` blijven uit het formaat |
| `vel.ts`, `velPlan` | rekent met kolommen en rijen | gelijk; het vel heeft de maat van het papier (210 × 297 of 297 × 420) |
| `pdf.ts` | `format: "a4"`, `portrait` | het papier en de richting uit het formaat |
| `pdf.ts`, `AFDRUKTEKST` | "105 × 99 mm" | de maat komt uit het formaat: "Meet daarna een wikkel: {b} × {h} mm" |
| `i18n`, `wikkel.uitleg`, `wikkel.da.vraag` | "50,5 en 54,5 mm", "105 mm breed en 99 mm hoog", "50 × 50" | sleutels met velden `{vouw1}`, `{vouw2}`, `{b}`, `{h}`, `{stempel}` |
| `AfdrukVenster.svelte` | papierkeuze A4, A3, Letter | de papierkeuze begint bij het papier van het formaat |
| `binnen.ts` | `BINNEN.startPt` 6,5 en `minPt` 5 | `startPt` en `minPt` komen uit het formaat (V5) |
| `plaats.ts` | gebruikt `stempel.hoogte`, `teksten.*` | gelijk |
| `tekst.ts`, `goudy-maten.json` | tekenbreedtes van het lettertype | gelijk (zelfde lettertype, V6) |
| `formaten/` | `wikkel-99.ts` | plus `wikkel-210.ts` en `wikkel-297.ts` |
| `register.ts` | `[wikkel99]` | plus de twee formaten |

Het patroonbestand verandert niet (B4). `<naam>_wikkel.json` krijgt een ander `formaat` (id). De overige velden blijven gelijk.

Het deel Wikkel in Export (WZ1–WZ7) werkt al voor meer formaten. Een patroon met de maten 210 en 297 (lotus) krijgt per maat een formaat. Export toont de wikkel voor de gekozen maat. Zijn beide maten gekozen, dan komt er een keuze welke maat de wikkel krijgt, of twee PDF's (V7).

## 5. Regels

| # | Regel |
| --- | --- |
| WR10 | Het register geeft voor rug 210 `wikkel-210` en voor rug 297 `wikkel-297`. Voor andere maten niets (WZ2). |
| WR11 | De wikkelhoogte is gelijk aan de rugmaat (WR1). De tekening is `schaal` × rugmaat lang en staat verticaal in het midden (WG2). |
| WR12 | De naam van het formaat noemt de maat en het papier: "Wikkel 220 × 210 mm, één op een A4 liggend". |
| WR13 | Past de wikkel niet binnen de marge van de printer, dan een melding vóór Exporteren en Afdrukken (V3). |
| WR14 | De tekening van het patroon volgt WG1–WG5. Alleen de maten komen uit het nieuwe formaat. |
| WR15 | Alle regels van 0.7.2 gelden. Een gemengd vel van wikkel-210 heeft 1 vak op A4 en 2 vakken op A3. Een gemengd vel van wikkel-297 heeft 1 vak. Bij 1 vak toont het paneel geen raster. |
| WR16 | Dubbelzijdig: de binnenpagina wordt gespiegeld om de lange as van het vel (WD3). Heeft het vel 1 kolom, dan blijft de kolom gelijk en ruilen alleen de panelen. De tekstvakken volgen uit het paneel (WD6). |

## 6. Tests

Elke stap begint met de tests (rood). Alle tests samen < 2 s (zonder de zware tests).

| # | Test |
| --- | --- |
| WR-T1 | Register: rug 210 → `wikkel-210`; rug 297 → `wikkel-297`; lotus (297 en 210) → twee formaten, één per maat; rug 99 → alleen `wikkel-99`; rug 148 → geen formaat. |
| WR-T2 | Vel: wikkel-210 geeft 1 wikkel op A4 liggend en 2 op A3 staand; wikkel-297 geeft 1 wikkel op A3 liggend. De plaatsen van de wikkels en de snijlijnen komen uit de tabel van hoofdstuk 2 (na jouw goedkeuring). |
| WR-T3 | Teksten en stempelvak: de plaatsen uit hoofdstuk 2; stempel boven, onder en geen (zoals WT-15). |
| WR-T4 | Tekening: het testpatroon `yotsume-210` (gaten op de verhoudingen van `yotsume-99`) geeft polylines en cirkels binnen 0,01 mm gelijk aan een handberekening met de formule van WG2 en de maten van hoofdstuk 2. |
| WR-T5 | PDF: papier A4 liggend of A3 (de maat van de pagina klopt), lettertype ingebed, < 300 kB per vel (A3: < 400 kB). |
| WR-T6 | Dubbelzijdig: de tekstvakken liggen binnen het paneel, niet op de rug, niet binnen 2,5 mm van een vouw en niet binnen 3 mm van de papierrand (zoals WT-21, met de maten van het formaat). |
| WR-T7 | Passend maken van de naam van de binding bij de nieuwe lettergroottes (zoals WT-5): één naam die past, één die kleiner wordt, één van twee regels. |
| WR-T8 | Teksten: `wikkel.uitleg` en `wikkel.da.vraag` bevatten de maten van het gekozen formaat, niet "105" of "99". |
| WR-T9 | Alle tests van 0.7.1 en 0.7.2 blijven groen (wikkel-99 verandert niet). |
| WR-T10 | Handmatig (atelierproef): één wikkel-210 op A4 en één wikkel-297 op A3 afdrukken; de maat meten; vouwen op de rug van een boek van 210 en van 297 mm. |

## 7. Werkplan

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| B0 | Jouw antwoorden op hoofdstuk 8. De maten van hoofdstuk 2 worden de referentie. | Tabel goedgekeurd. |
| B1 | Papier en maat uit het formaat: `vel.papier`, `vel.staand`, `AFDRUKTEKST`, de i18n-velden (hoofdstuk 4). Geen nieuw formaat. | WR-T8 groen; alle tests van wikkel-99 groen. |
| B2 | `wikkel-210.ts` en het register. | WR-T1, WR-T2, WR-T3 voor 210 groen. |
| B3 | `wikkel-297.ts`. | WR-T1, WR-T2, WR-T3 voor 297 groen. |
| B4 | Tekening en passend maken voor de nieuwe maten. | WR-T4, WR-T7 groen. |
| B5 | PDF en dubbelzijdig. | WR-T5, WR-T6 groen. |
| B6 | Export: keuze van de maat, melding van de marge (WR13), rooktest met lotus. | Rooktest (Playwright) groen. |
| B7 | `docs/Een nieuw wikkelformaat toevoegen.md` en de changelog. | Document aanwezig. |

## 8. Vragen aan jou

| # | Vraag | Standaard als je niets zegt |
| --- | --- | --- |
| V1 | Zijn de maten van hoofdstuk 2 goed? Heb je een eigen ontwerp of een HTML als referentie voor 210 en 297? | De tabel van hoofdstuk 2 is de referentie. |
| V2 | Hoe dik is de rug (de dikte van het boekje) bij 210 en 297? Is de dikte een vaste waarde, of komt zij uit de genaaide dikte van Export? | Vaste waarden: 6 mm (210) en 8 mm (297). |
| V3 | Wat gebeurt er bij een wikkel die precies zo hoog is als het papier breed is (210 op A4, 297 op A3)? Randloos afdrukken, afsnijden, of een grotere wikkel op A3 (210) en A2 (297)? | Melding vóór het afdrukken; de wikkel blijft op de maat. Je snijdt zelf af. |
| V4 | Blijft de schaal van de tekening 0,85, of wordt de tekening groter bij een hogere wikkel? | 0,85 voor alle formaten. |
| V5 | Welke lettergroottes op de wikkel en in de naaivolgorde? | Hoofdstuk 2: 1,5 × bij 210 en 2 × bij 297; naaivolgorde 8 → 6 pt en 10 → 7 pt. |
| V6 | Blijft het lettertype Sorts Mill Goudy? | Ja (WB6). |
| V7 | Een patroon met de maten 210 en 297: één wikkel voor de gekozen maat, of twee PDF's? | Eén PDF per gekozen maat met een formaat (zoals WE9: `<naam> – wikkel 210.pdf` en `<naam> – wikkel 297.pdf`). |
| V8 | Is A3 een papier dat je kunt afdrukken? Zo niet: moet wikkel-297 dan op twee A4-vellen komen (tegels)? | Alleen A3. Geen tegels. |
| V9 | Is de verhouding paneel = 0,51 × rugmaat goed voor boeken van 210 en 297 mm hoog? Een boek van 210 mm hoog is vaak 148 mm breed (A5), niet 107 mm. | Ja, zoals wikkel-99. Zie ook het plan "volle wikkel" (hierin staat de breedte als invoer). |

## 9. Opdracht voor Claude Code (voor later)

```
Lees docs/Bound – plan 0.8 wikkel voor rug 210 en 297.md helemaal, en plan 0.7.1 en 0.7.2 (wikkel).
Voorwaarde: de maten van hoofdstuk 2 zijn goedgekeurd. Zo niet: stop en meld het.
Voer B1 t/m B7 uit, in die volgorde. Begin elke stap met de tests (rood).
Regels: het patroonbestand verandert niet (B4). Alle tests van 0.7.1 en 0.7.2 blijven groen.
Een nieuw formaat is één bestand en één regel in het register.
Commit na elke groene stap.
```
