# Bound – plan 0.7.1: wikkel voor boekjes van 99 mm in Export

28 nov 2026. Basis: plan 0.7 (StabApp Studio in Bound) en de HTML-tool `wikkel_workshop_105x99_6up_A4.html` (de referentie). Status van dit plan: **voorstel**. Niets is gebouwd.

**Doel:**

1. De wikkel-tool wordt een deel van het scherm Export van de StabApp Studio.
2. Heeft het patroon een rugmaat van 99 mm, dan toont Export het deel **Wikkel**. Bij een andere rugmaat toont Export dit deel niet.
3. De opbouw is open voor later: andere rugmaten, andere wikkels en andere bindingen. Voor een nieuw formaat schrijf je één bestand met maten en één test. Je wijzigt geen scherm en geen PDF-code.
4. Nu werkt alleen het formaat voor een rug van 99 mm.

## 0. Besluiten

| # | Besluit | Status |
| --- | --- | --- |
| WB1 | **De HTML is de referentie.** Maten, plaatsen, lijnen en teksten van de wikkel zijn gelijk aan de HTML. Een test controleert elke maat uit hoofdstuk 2. | voorstel |
| WB2 | **De tekening komt uit het patroon.** Bound tekent de gaten en de draad van het geladen patroon (maat 99) op de achterkant. De vier vaste tekeningen uit de HTML (yotsume, asanoha, kikko, koki) gaan niet als keuze mee. Zij worden testdata (zie 5). | voorstel, zie V2 |
| WB3 | **Drie bronnen voor de afbeelding:** "Tekening van het patroon" (standaard), "Eigen afbeelding", "Geen afbeelding". | voorstel |
| WB4 | **Het patroonbestand verandert niet** (B4). De instellingen van de wikkel staan in een apart bestand naast het patroon. | voorstel |
| WB5 | **Uitvoer = PDF** (A4 staand, geen marges), met jsPDF + svg2pdf, zoals de andere PDF's van Bound (B2, K3). | voorstel |
| WB6 | **Lettertype van de wikkel: Sorts Mill Goudy** (OFL), ingebouwd, zoals in de HTML. Dit is een uitzondering op B9 (Libron overal), alleen voor de gedrukte wikkel. De schermen blijven Libron. | voorstel, zie V1 |
| WB7 | **Een register van formaten.** Elk formaat is een object met maten en een regel "wanneer past dit formaat". Export vraagt het register welke formaten passen. | voorstel |

## 1. Wat de HTML nu doet (samenvatting)

- Een halve wikkel van 105 × 99 mm: 50,5 mm achterkant, 4 mm rug, 50,5 mm voorkant.
- Zes wikkels op één A4 staand (2 kolommen × 3 rijen), zonder tussenruimte. De buitenranden zijn de papierrand.
- Snijlijnen (grijs, 0,1 mm): één verticaal op 105 mm, twee horizontaal op 99 en 198 mm.
- Vouwen op 50,5 en 54,5 mm vanaf de snijrand.
- Voorkant: bovenaan 50 × 50 mm vrij voor de stempel. Daaronder merknaam, streepje, naam van de binding (cursief), Japanse naam.
- Achterkant: de tekening, 90° gedraaid, de rug van de tekening naar de vouw.
- Keuze "Voorkant rechts (rug links)" (standaard aan) en "Snijlijnen" (standaard aan).
- Eigen afbeelding: PNG, JPG of SVG. Keuze van de rugkant (onder, boven, links, rechts). Lengte 85 mm langs de rug, diepte hoogstens 40 mm.
- De naam van de binding is zo groot als past: begin 15 pt, stappen van 0,5 pt, niet kleiner dan 9 pt, eventueel op twee regels.

## 2. Maten van het formaat "wikkel-99" (de referentie)

Alle maten in mm, gemeten in één wikkel, oorsprong linksboven. "Paneel" = achterkant of voorkant (50,5 breed).

| # | Maat | Waarde |
| --- | --- | --- |
| M1 | Wikkel breedte × hoogte | 105 × 99 |
| M2 | Rug | 4; paneel = (105 − 4) / 2 = 50,5 |
| M3 | Vel | A4 staand 210 × 297; 2 kolommen (x 0, 105), 3 rijen (y 0, 99, 198); tussenruimte 0 |
| M4 | Snijlijnen | alleen tussen wikkels: x 105; y 99 en 198; kleur #808080, dikte 0,1 |
| M5 | Vouwlijnen | 50,5 en 54,5 vanaf de linkerrand van de wikkel (niet gedrukt) |
| M6 | Voorkant rechts | voorkant x 54,5; achterkant x 0. Uit: voorkant x 0, achterkant x 54,5 |
| M7 | Stempelvak | bovenaan op de voorkant, 50 × 50, leeg |
| M8 | Merknaam | top 60, links en rechts 1 mm marge, gecentreerd, 11 pt, regelhoogte 1, één regel |
| M9 | Streepje | 8 × 0,2, gecentreerd, top 69,5, zwart (#111) |
| M10 | Naam van de binding | kader links en rechts 2 mm, top 72,5, hoogte 13; gecentreerd, cursief, regelhoogte 1,05; 15 pt → 9 pt in stappen van 0,5 |
| M11 | Japanse naam | top 87,5, gecentreerd, 8,5 pt, één regel; weg als het veld leeg is |
| M12 | Tekening | schaal S = 0,85 (99 mm rug → 84,15 mm); verticaal gecentreerd; rugrand van de tekening op AX = 50,5 / 2 + 4,2 = 29,45 mm vanaf de buitenkant van het paneel; diepte gaat naar de vouw toe. Draad 0,55, ronde einden; gaten wit, rand 0,2, straal 0,6; rugrand 0,2; omslag steekt 0,8 voorbij de rugrand |
| M13 | Eigen afbeelding | 85 lang langs de rug, hoogstens 40 diep; gecentreerd in het paneel; de rugkant draait naar de vouw |

## 3. Opbouw (open voor later)

### 3.1 Mappen

```
src/gedeeld/wikkel/           algemeen, voor elke binding
  formaat.ts                  type WikkelFormaat (zie 3.2)
  register.ts                 lijst van formaten, zoekFormaten(boek)
  formaten/wikkel-99.ts       het formaat uit hoofdstuk 2 (nu het enige)
  vel.ts                      vel opbouwen: plaatsen van de wikkels, snijlijnen (geen DOM)
  tekst.ts                    tekst passend maken met de maten van het lettertype (geen DOM)
  afbeelding.ts               eigen afbeelding: maat lezen, draaien, schalen (M13)
  svg.ts                      één vel als SVG (voor voorbeeld en PDF, K3)
  pdf.ts                      vel-SVG naar PDF (jsPDF + svg2pdf)
  instellingen.ts             lezen en bewaren van <naam>_wikkel.json
src/stab/wikkel/              alleen voor de steekbinding
  bron-patroon.ts             tekening uit het patroon (kern K1) voor één rugmaat
  boek.ts                     patroon + maat → "boek" voor het register (3.3)
src/stab/ui/export/Wikkel.svelte   het deel Wikkel in Export
src/gedeeld/fonts/            Sorts Mill Goudy regular en italic (OFL), met licentie
tests/gedeeld/wikkel/         tests per regel (hoofdstuk 5)
docs/referentie/wikkel_workshop_105x99_6up_A4.html   de HTML (alleen lezen)
```

Regel: `src/gedeeld/wikkel/` kent geen steekbinding. Het krijgt een "boek" en een "afbeeldingsbron". Een andere binding (later) schrijft alleen een eigen `boek.ts` en `bron-*.ts`.

### 3.2 Type `WikkelFormaat`

```ts
interface WikkelFormaat {
  id: string;                       // 'wikkel-99'
  naamSleutel: string;              // i18n-sleutel, bijv. 'wikkel.formaat.99'
  bindingen: string[];              // ['steek']; later andere
  past(boek: Boek): boolean;        // wikkel-99: Math.abs(boek.rugmaat - 99) <= 0.01
  wikkel: { breedte: number; hoogte: number; rug: number };          // M1, M2
  vel: { papier: 'A4'; staand: boolean; kolommen: number; rijen: number; tussenruimte: number }; // M3
  snijlijnen: { kleur: string; dikte: number; alleenTussen: boolean }; // M4
  stempel: { breedte: number; hoogte: number };                       // M7
  teksten: {
    merk:    TekstVak;              // M8
    streep:  { breedte: number; dikte: number; top: number };         // M9
    binding: TekstVak & { maxPt: number; minPt: number; stapPt: number; regels: 1 | 2 }; // M10
    jp:      TekstVak;              // M11
  };
  tekening: { schaal: number; rugrandAfstand: number; lijn: number; gatStraal: number; gatRand: number; omslag: number }; // M12
  eigenAfbeelding: { lengte: number; maxDiepte: number };           // M13
  lettertype: { regulier: string; cursief: string };                 // WB6
}
```

Het paneel (50,5) en de vouwen (M5) berekent de code uit `wikkel`. Zij staan niet dubbel in het formaat.

### 3.3 Type `Boek` en `AfbeeldingsBron`

```ts
interface Boek {
  binding: 'steek';                 // later andere
  titel: string;
  jpNaam?: string;
  rugmaat: number;                  // mm, kop tot staart
}

interface AfbeeldingsBron {
  id: 'patroon' | 'eigen' | 'geen';
  // geeft SVG-inhoud in mm voor één paneel, met de rug naar de vouw
  teken(formaat: WikkelFormaat, rugRechts: boolean): string;
}
```

`src/stab/wikkel/boek.ts` maakt één `Boek` per maat van het patroon. Export vraagt `zoekFormaten(boek)` voor elke maat.

## 4. Regels

### 4.1 Zichtbaar of niet

| # | Regel |
| --- | --- |
| WZ1 | Export laadt een patroon. Bound maakt een `Boek` per maat van het patroon en vraagt het register welke formaten passen. |
| WZ2 | Past geen formaat bij een maat, dan toont Export het deel Wikkel niet. Geen grijze knop, geen melding. |
| WZ3 | Past een formaat bij ten minste één maat, dan toont Export het deel Wikkel, met het vinkje "Wikkel (PDF)" bij de bestanden. |
| WZ4 | Een patroon met de maten 99 en 210: de wikkel is alleen voor maat 99. De tekst zegt "Wikkel voor rug 99 mm". |
| WZ5 | Is maat 99 niet gekozen bij Maten, dan is het vinkje grijs met de reden "Kies maat 99 bij Maten". |
| WZ6 | Een ander patroon laden: Bound vraagt het register opnieuw. Geen oude toestand blijft staan. |
| WZ7 | Later meer formaten voor één maat: Export toont een keuzelijst "Formaat". Met één formaat toont Export geen keuzelijst. |

### 4.2 Het deel Wikkel in Export

| # | Regel |
| --- | --- |
| WE1 | Velden: Naam van de binding, Japanse naam (mag leeg), Merknaam. |
| WE2 | Standaard: naam = titel van het patroon; Japanse naam = het veld uit het patroon als het bestaat (controleer het schema van S2), anders leeg; merknaam = de laatste merknaam (instelling van Bound, eerste keer "Atelier Zadoks"). |
| WE3 | Afbeelding: keuzelijst "Tekening van het patroon" (standaard), "Eigen afbeelding…", "Geen afbeelding". |
| WE4 | Eigen afbeelding: PNG, JPG of SVG. Daarna de keuzelijst "Rugkant van de afbeelding" (onder, boven, links, rechts; standaard onder) en de knop "Afbeelding verwijderen". Een tekst toont de gedrukte maat (zie WA3). |
| WE5 | Kan Bound het bestand niet lezen: melding "Dit bestand kan ik niet als afbeelding lezen. Probeer een PNG, JPG of SVG." De oude keuze blijft. |
| WE6 | Vinkjes: "Voorkant rechts (rug links)" (standaard aan), "Snijlijnen" (standaard aan). |
| WE7 | Voorbeeld: één A4-vel als SVG (zelfde SVG als in de PDF, K3), klein in het paneel. Het voorbeeld verandert na elke wijziging (< 100 ms). Geen live voorbeeld van de andere PDF's (B11). |
| WE8 | Een korte uitleg onder het voorbeeld, zoals in de HTML: snijden langs de grijze lijnen (1 keer verticaal, 2 keer horizontaal), vouwen op 50,5 en 54,5 mm, stempelvak 50 × 50. |
| WE9 | Exporteren (Ctrl+E) maakt `<naam> – wikkel 99.pdf` in de gekozen map, samen met de andere bestanden. |
| WE10 | Alle teksten uit `nl.json` en `en.json` (B14), sleutels onder `wikkel.*`. De teksten op de wikkel zelf (merk, naam, Japanse naam) komen uit de velden, niet uit i18n. |
| WE11 | Geen afgeknipte tekst in het paneel (H3). |

### 4.3 Tekening van het patroon

| # | Regel |
| --- | --- |
| WG1 | De tekening komt uit de kern (K1): gaten met plaats, draadlijnen en omslagen voor maat 99. Geen eigen berekening in `wikkel/`. |
| WG2 | Omzetting: x langs de rug (0 = kop) → verticaal; d = afstand vanaf de rugrand → horizontaal naar de vouw. Schaal en plaats volgens M12. Rug rechts: X = AX − d·S; rug links: X = 50,5 − AX + d·S; Y = (99 − 99·S) / 2 + x·S. |
| WG3 | Stijl volgens M12. Gaten boven de draad. Een omslag over de rugrand eindigt 0,8 mm voorbij de rugrand. |
| WG4 | Alleen de voorkant van het patroon. Geen nummers, geen labels, geen achterkant, geen over/onder bij kruisingen (eenvoudige lijnen). |
| WG5 | Valt de tekening buiten het paneel (bindingsdiepte groter dan (50,5 − AX) / S = 24,6 mm), dan een melding met de maat. De export gaat door; de tekening wordt afgeknipt op de paneelrand. |

### 4.4 Eigen afbeelding

| # | Regel |
| --- | --- |
| WA1 | Draaiing: rot = ((rugRechts ? 90 : 270) − hoek(rugkant) + 360) mod 360, met hoek: boven 0, rechts 90, onder 180, links 270. |
| WA2 | Schaal s = min(85 / lengte, 40 / diepte). Lengte = de maat langs de rug na het draaien; diepte = de maat haaks op de rug. Bij rot 90 of 270: lengte = breedte van het beeld, diepte = hoogte. Bij rot 0 of 180: omgekeerd. |
| WA3 | Tekst: "Afbeelding wordt L mm lang en D mm diep gedrukt." Bij begrenzing door de diepte: "(begrensd op 40 mm diepte, daardoor korter dan 85 mm)". Getallen met één decimaal en een komma. |
| WA4 | SVG: maat uit `viewBox`, anders uit `width` en `height`. Andere formaten: de pixelmaat. |
| WA5 | Bound bewaart een kopie van de afbeelding naast het patroon: `<naam>_wikkel.<ext>`. |

### 4.5 Bewaren van de instellingen

| # | Regel |
| --- | --- |
| WI1 | Bestand `<naam>_wikkel.json` naast het patroon in de Bibliotheek: formaat-id, naam, Japanse naam, merknaam, bron, rugkant, voorkant rechts, snijlijnen. Het patroonbestand verandert niet (WB4). |
| WI2 | Een patroon zonder dit bestand krijgt de standaard uit WE2 en WE6. |
| WI3 | Een patroon dat niet in de Bibliotheek staat (los geopend in Export): de instellingen blijven alleen in het geheugen. |
| WI4 | Hernoemen, Dupliceren en Verwijderen in de Bibliotheek nemen `<naam>_wikkel.json` en `<naam>_wikkel.<ext>` mee (zoals de versies, VS2, en de foto, FO6). |

### 4.6 PDF

| # | Regel |
| --- | --- |
| WP1 | Eén pagina A4 staand (210 × 297), marge 0, zes gelijke wikkels. Vector; de eigen afbeelding als beeld. |
| WP2 | Lettertype WB6 in de PDF ingebouwd (subset). |
| WP3 | Tekst passend maken (M10) met de maten van het lettertype (breedte per teken), niet met de DOM. Zelfde uitkomst in voorbeeld en PDF. |
| WP4 | Grootte < 300 kB zonder eigen afbeelding. Maken < 300 ms. |
| WP5 | Een tekst in het paneel en in de PDF-metadata: "Afdrukken op 100 % / werkelijke grootte, marges geen. Meet daarna een wikkel: 105 × 99 mm." |

### 4.7 Koppeling met andere functies

| # | Regel |
| --- | --- |
| WK1 | Exportbundel (N9): staat het vinkje Wikkel aan, dan gaat de wikkel-PDF mee in de map of zip. Het overzichtsblad (EB3) noemt het bestand. |
| WK2 | Direct afdrukken (N10): knop "Afdrukken…" bij de wikkel. Melding vooraf: 100 %, geen marges. Na het afdrukken de vraag "Is een wikkel 105 mm breed en 99 mm hoog?" Ja / Nee; bij Nee de uitleg van DA5. |
| WK3 | Zijn N9 of N10 nog niet gebouwd: sla WK1 of WK2 over en doe ze in de stap van N9 of N10 (S7). |

## 5. Tests

Elke stap begint met de tests (rood). Alle tests samen < 2 s (zonder de beeldtest WT-10).

| # | Test |
| --- | --- |
| WT-1 | Register: patroon met maat 99 → één formaat `wikkel-99`; maat 210 → geen formaat; maten 99 en 210 → alleen maat 99; maat 99,005 → past; maat 98,9 → past niet. |
| WT-2 | Vel: zes wikkels op (0,0), (105,0), (0,99), (105,99), (0,198), (105,198); snijlijnen x 105 en y 99, 198 (en geen lijn op de papierrand). |
| WT-3 | Panelen: voorkant rechts → voorkant x 54,5, achterkant x 0; uit → omgekeerd. |
| WT-4 | Teksten: merk top 60, streep top 69,5 (8 × 0,2), bindingskader top 72,5 hoogte 13, Japanse naam top 87,5; Japanse naam leeg → geen element. |
| WT-5 | Passend maken: "Vier gaten" → 15 pt; "Schildpadschil" → de grootte die de HTML geeft (meet in de HTML met Playwright en zet het getal in de test); een heel lange naam → twee regels, niet kleiner dan 9 pt. |
| WT-6 | Tekening, referentie uit de HTML: een testpatroon `yotsume-99` met de gaten R1 = 10, 36, 64, 89 op d = 10,7 → de polylines en cirkels gelijk aan de HTML binnen 0,01 mm (voorkant rechts en links). Zelfde voor `asanoha-99`, `kikko-99` en `koki-99` met de gaten en lijnen uit het object `P` van de HTML. |
| WT-7 | Eigen afbeelding, voorkant rechts, rugkant onder → rot 270. (a) 1000 × 500 px → s = min(85/1000, 40/500) = 0,08 → 80,0 mm lang, 40,0 mm diep, begrensd; tekst met "(begrensd …)". (b) 1000 × 200 px → s = 0,085 → 85,0 mm lang, 17,0 mm diep, niet begrensd. (c) Voorkant links, rugkant onder → rot 90. (d) SVG met alleen `width`/`height` → maat gelezen. Controleer (a)–(c) ook in de HTML via Playwright: zelfde rot en zelfde tekst. |
| WT-8 | Zichtbaarheid in Export (component-test): patroon 210 → geen deel Wikkel; patroon 99 → deel Wikkel; maat 99 uit bij Maten → vinkje grijs met de reden. |
| WT-9 | Instellingen: wijzigen, ander patroon, terug → zelfde waarden uit `<naam>_wikkel.json`; Hernoemen neemt de bestanden mee. |
| WT-10 | Beeld: render de HTML (Playwright, printmodus, A4, zonder het paneel) met preset yotsume en de PDF van Bound met het testpatroon `yotsume-99` naar PNG (300 dpi). Verschil binnen een kleine tolerantie. Bekend verschil (alleen als V1 = Libron): het lettertype; vergelijk dan zonder de tekstvakken. |
| WT-11 | PDF: één pagina, 210 × 297 mm, lettertype ingebouwd, grootte < 300 kB, tijd < 300 ms. |
| WT-12 | Handmatig (S8): één vel afdrukken op 100 %; een wikkel meet 105 ± 0,5 × 99 ± 0,5 mm; vouwen op de rug van een boekje van 99 mm. |

## 6. Werkplan

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| W0 | HTML in `docs/referentie/`. Lettertype Sorts Mill Goudy (of Libron, V1) in `src/gedeeld/fonts/` met licentie. Testpatronen `yotsume-99`, `asanoha-99`, `kikko-99`, `koki-99` in `tests/gedeeld/wikkel/data/`. | Bestanden aanwezig; de testpatronen zijn geldig volgens het schema (zod). |
| W1 | Type `WikkelFormaat`, `register.ts`, `formaten/wikkel-99.ts`. | WT-1 groen. |
| W2 | `vel.ts`, `tekst.ts`, `svg.ts` (zonder afbeelding). | WT-2, WT-3, WT-4, WT-5 groen. |
| W3 | `bron-patroon.ts` en `boek.ts`. | WT-6 groen. |
| W4 | `afbeelding.ts` (eigen afbeelding). | WT-7 groen. |
| W5 | `pdf.ts`. | WT-10, WT-11 groen. |
| W6 | `Wikkel.svelte` in Export, i18n, `instellingen.ts`. | WT-8, WT-9 groen. Rooktest (Playwright): patroon 99 laden, wikkel exporteren. |
| W7 | Koppeling N9 en N10 (WK1–WK3). | Test EB5 aangevuld: met wikkel 7 bestanden. |
| W8 | CHANGELOG.md, korte uitleg "Een nieuw wikkelformaat toevoegen" in `docs/` (zie 7). | Document aanwezig. |

**Plaats in plan 0.7:** begin met W0 als S6 (Export-scherm) groen is. W7 hoort bij S7. Is S8 al klaar, dan wordt dit versie 0.7.1.

## 7. Later uitbreiden (niet nu bouwen)

Een nieuw formaat (bijv. een rug van 210 mm):

1. Schrijf `src/gedeeld/wikkel/formaten/wikkel-210.ts` met de maten en `past()`.
2. Zet het in `register.ts`.
3. Schrijf een test zoals WT-1 en WT-2.

Een andere binding (bijv. later een module voor een andere binding): schrijf een `boek.ts` en een `bron-*.ts` voor die binding, en zet de naam in `bindingen` van het formaat. Het scherm en de PDF veranderen niet.

Mogelijk later (niet in dit plan): meer vellen in één PDF, een vel met verschillende wikkels, een volle wikkel (rond het hele boek), stempelvak op een andere plaats.

## 8. Vragen aan jou

| # | Vraag | Standaard als je niets zegt |
| --- | --- | --- |
| V1 | Lettertype op de wikkel: Sorts Mill Goudy (zoals de HTML) of Libron (B9)? | Sorts Mill Goudy (WB6) |
| V2 | Tekening: uit het patroon (WB2), of ook de vier vaste tekeningen uit de HTML als keuze? | Alleen uit het patroon |
| V3 | Merknaam: één vaste instelling voor heel Bound, of per patroon? | Per patroon, met de laatste waarde als standaard (WE2) |

## 9. Opdracht voor Claude Code

```
Lees docs/Bound – plan 0.7.1 wikkel voor boekjes van 99 mm in Export.md helemaal,
en ook docs/Bound – plan 0.7 StabApp Studio in Bound (audit en nieuwbouw).md (hoofdstuk 3, 4.9, 4.10, 6).
Lees docs/referentie/wikkel_workshop_105x99_6up_A4.html. Dit bestand is alleen lezen.
Voorwaarde: S6 van plan 0.7 is groen. Is dat niet zo: stop en meld het.
Voer W0 t/m W8 uit, in die volgorde. Begin elke stap met de tests (rood).
Regels:
- De maten uit hoofdstuk 2 zijn tests. Een verschil met de HTML: stop en meld het.
- src/gedeeld/wikkel/ kent geen steekbinding. Alleen src/stab/wikkel/ gebruikt de kern.
- De tekening komt uit de kern (WG1). Geen eigen berekening van gaten.
- Het patroonbestand verandert niet (WB4).
- Geen formaat → geen deel Wikkel in Export (WZ2).
- Vragen V1–V3: gebruik de standaard uit hoofdstuk 8, tenzij dit document een ander antwoord noemt.
- Zijn N9 of N10 nog niet gebouwd: sla W7 over en noteer het in CHANGELOG.md.
Commit na elke groene stap. Push na W6 en W8. Werk CHANGELOG.md bij.
```
