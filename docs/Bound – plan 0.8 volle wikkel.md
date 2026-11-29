# Bound – plan 0.8: volle wikkel (rond het hele boek)

29 nov 2026. Basis: Bound 0.7.2 (wikkel-99). Status: **voorstel**. Niets is gebouwd. Alle maten zijn **vragen aan jou** (hoofdstuk 8). De kolom "voorstel" is een afleiding. Zij is geen besluit.

**Doel:**

1. Een wikkel die rond het hele boek gaat: achterkant, rug, voorkant en voorsnede, met een overslag.
2. De maten komen waar het kan uit het patroon en uit Export. De breedte van het boek weet het patroon niet (zoals BD2). Bound vraagt haar.
3. Het register van formaten (WB7) krijgt een nieuw soort formaat: één waarvan de maten uit het boek volgen.
4. Alle opties van 0.7.2 werken ook hier: stempelvak, aantal vellen, gemengd vel, dubbelzijdig met naaivolgorde binnenin.

## 0. Besluiten

| # | Besluit | Status |
| --- | --- | --- |
| VW1 | De "halve wikkel" van 0.7.1 (105 × 99) dekt voorkant, rug en achterkant. De volle wikkel gaat ook om de voorsnede en heeft een overslag. | voorstel |
| VW2 | De volle wikkel is een **formaat dat uit het boek volgt**. De maten staan niet in een vast bestand per rugmaat. Het register krijgt naast het vaste formaat (`WikkelFormaat`) een formaat dat een functie is: `maak(boek, invoer) → WikkelFormaat`. | voorstel |
| VW3 | De invoer die het patroon niet kent: de breedte van het boek (b) en de overslag (o). De rugmaat en de dikte komen uit het patroon en uit Export. | voorstel, zie V1 en V2 |
| VW4 | De invoer staat in `<naam>_wikkel.json` (WI1). Het patroonbestand verandert niet (B4). | voorstel |
| VW5 | Hergebruik: stempelvak, vellen, gemengd vel, dubbelzijdig, tekst passend maken, PDF en afdrukken blijven dezelfde code. Alleen de maten en de indeling van de panelen komen uit het formaat (hoofdstuk 4). | voorstel |

## 1. Maten: wat komt waaruit?

| Maat | Bron | Opmerking |
| --- | --- | --- |
| Rugmaat (kop tot staart), r | het patroon (maat) | Dit is de hoogte van het boek. |
| Genaaide dikte, d | Export (blok + omslagen), of de waarde van het patroon | Dit is de breedte van de rug en van de voorsnede. |
| Breedte van het boek, b | **jij** (BD2) | Het patroon kent haar niet. |
| Overslag, o | **jij** | Het deel dat over de voorkant of de achterkant valt. |
| Speling, s | **jij** | Ruimte tussen wikkel en boek per vouw. |

Eén keer rond het boek is: achterkant (b) + rug (d) + voorkant (b) + voorsnede (d). Dat is 2b + 2d. Dan komt de overslag erbij.

| Deel (van links naar rechts, buitenkant) | Breedte | Voorbeeld: r = 99, b = 50,5, d = 4, o = 15, s = 0 |
| --- | --- | --- |
| Overslag (wordt aan de binnenkant van de achterkant gelegd) | o | 15 |
| Achterkant | b | 50,5 |
| Rug | d | 4 |
| Voorkant | b | 50,5 |
| Voorsnede | d | 4 |
| Totaal | 2b + 2d + o (+ 4s) | 124 |
| Hoogte | r (+ 2s) | 99 |

Het voorbeeld heeft dezelfde b, d en r als de halve wikkel van 0.7.1. De volle wikkel is dan 124 × 99 in plaats van 105 × 99. De afstanden (vouwen) vanaf de linkerrand zijn: o, o + b, o + b + d, o + 2b + d, o + 2b + 2d.

## 2. Vouwen, overslag en plaats van de tekst

### 2.1 Voorstel

| # | Regel |
| --- | --- |
| VW10 | Vouwen (niet gedrukt) op o, o + b, o + b + d en o + 2b + d. De rest tot de rand is de voorsnede, daarna eindigt de wikkel. |
| VW11 | De overslag ligt aan de **binnenkant van de achterkant**. Hij is blanco. De wikkel sluit met lijm of met een strookje tape (V3). |
| VW12 | Voorkant: stempelvak, merknaam, naam van de binding, Japanse naam, zoals bij de halve wikkel (M7–M11), met de maten van b. |
| VW13 | Achterkant: de tekening van het patroon, 90° gedraaid, de rug van de tekening naar de rug van de wikkel (WG2). De schaal volgt uit r (V5). |
| VW14 | Rug: de naam van de binding, gedraaid, langs de rug (alleen als d ≥ 8 mm; V6). Anders blijft de rug leeg. |
| VW15 | Voorsnede: leeg. |
| VW16 | "Voorkant rechts" bepaalt de volgorde van links naar rechts (zoals M6). Rug rechts = achterkant aan de rechterkant. De overslag ligt dan links, en de voorsnede rechts of links naar het spiegelbeeld. |
| VW17 | Snijlijnen alleen tussen de wikkels op het vel (zoals M4). |

### 2.2 Dubbelzijdig met de naaivolgorde binnenin

De binnenkant van de volle wikkel ligt tegen het boek. Daar is de ruimte het grootst: voorkant en achterkant zijn elk b breed.

| # | Regel |
| --- | --- |
| VW20 | Dezelfde regels als WD1–WD12. Het eerste tekstvak is het paneel dat binnen de voorkant ligt; het tweede is het paneel dat binnen de achterkant ligt. |
| VW21 | De overslag, de rug en de voorsnede zijn geen tekstvak. De tekst staat niet binnen 2,5 mm van een vouw of snijlijn en niet binnen 3 mm van de papierrand. |
| VW22 | Plaats op de binnenkant: het hele vel wordt gespiegeld om de lange as (WD3). De panelen ruilen binnen de wikkel. De maat van de wikkel is nu W = 2b + 2d + o. De plaats van een deel op de buitenkant op afstand x van de linkerrand is op de binnenpagina W − x − (breedte van het deel). |
| VW23 | Past de naaivolgorde niet op 5 pt, dan de melding van WD7. |

## 3. Hoeveel wikkels staan op één vel?

De tabel hoort bij het voorbeeld (b = 50,5, d = 4, o = 15, r = 99). W = 124.

| Papier | Kolommen × rijen | Aantal |
| --- | --- | --- |
| A4 staand (210 × 297) | ⌊210 / 124⌋ × ⌊297 / 99⌋ = 1 × 3 | 3 |
| A4 liggend (297 × 210) | ⌊297 / 124⌋ × ⌊210 / 99⌋ = 2 × 2 | 4 |
| A3 staand (297 × 420) | 2 × 4 | 8 |

Het formaat is niet vast. Bound berekent het aantal uit W, de hoogte en het papier. Het kiest de richting met de meeste wikkels (V7).

## 4. Opbouw (wat verandert in de code)

| Plaats | Nu | Straks |
| --- | --- | --- |
| `formaat.ts` | `WikkelFormaat` heeft de panelen "achter", rug, "voor" | Een lijst van delen: `delen: { soort: "achter" \| "rug" \| "voor" \| "snede" \| "overslag"; breedte: number }[]` in volgorde. De halve wikkel heeft 3 delen; de volle wikkel 5. De helper `paneelBreedte` komt uit de delen. |
| `register.ts` | `zoekFormaten(boek)` filtert vaste formaten | Plus `ParametrischFormaat` met `past(boek)` en `maak(boek, invoer)`. De volle wikkel past bij elk steekpatroon (V4). |
| `vel.ts` | `achterX`, `voorX`, `vouwen` voor 3 delen | De plaatsen en de vouwen komen uit de lijst van delen. Aantal kolommen en rijen uit het papier. |
| `svg.ts` | voorkant en tekening op de plaats van het paneel | De voorkant en de tekening gaan naar het deel `voor` en `achter`. De rugtekst komt bij `rug`. |
| `binnen.ts` | de twee tekstvakken uit het paneel en de rug | De tekstvakken zijn de binnenkant van `voor` en `achter`. De regels voor de marges gelden voor elk deel. |
| `instellingen.ts` | veld `formaat` | Plus `boekBreedte`, `overslag`, `speling`. |
| `Wikkel.svelte` | keuzelijst "Formaat" bij meer dan één formaat (WZ7) | Plus invoervelden b, o en s als het gekozen formaat parametrisch is. |
| i18n | teksten met "50,5", "105 × 99" | Zoals in plan 0.8 (rug 210 en 297): sleutels met velden. |

Het patroonbestand verandert niet (B4). De reeks en de draad komen uit de kern (K1).

## 5. Tests

Elke stap begint met de tests (rood). Alle tests samen < 2 s (zonder de zware tests).

| # | Test |
| --- | --- |
| VT-1 | Maten: met r = 99, b = 50,5, d = 4, o = 15, s = 0 geeft het formaat 124 × 99; de vouwen op 15, 65,5, 69,5 en 120. Met s = 1: 128 × 101. |
| VT-2 | Het register: `wikkel-99` blijft het vaste formaat. De volle wikkel is een apart formaat. Een patroon van 99 mm krijgt beide (keuzelijst "Formaat"). |
| VT-3 | De volle wikkel met b = 50,5, d = 4 en zonder overslag (o = 0) en zonder voorsnede (d = 0 voor dat deel) is gelijk aan de halve wikkel (een regressietest). |
| VT-4 | Vel: het aantal wikkels volgt het papier (tabel van hoofdstuk 3, voor A4 staand, A4 liggend en A3 staand). |
| VT-5 | Voorkant en tekening staan op de juiste delen, voor "voorkant rechts" aan en uit. Teksten gelijk aan de plaatsen van M8–M11 met de maten van b. |
| VT-6 | Rug: de naam van de binding staat gedraaid, binnen de rug, alleen als d ≥ 8 mm (V6). |
| VT-7 | Dubbelzijdig: de tekstvakken liggen binnen de delen `voor` en `achter` (gespiegeld), niet op de rug, niet op de voorsnede, niet op de overslag, niet binnen 2,5 mm van een vouw en niet binnen 3 mm van de papierrand. |
| VT-8 | Passend maken: de naam van de binding en de naaivolgorde met de maten van b. |
| VT-9 | Instellingen: `boekBreedte`, `overslag` en `speling` gaan heen en terug; een oud bestand krijgt de standaard. Een ontbrekende breedte geeft de melding van V1. |
| VT-10 | Alle tests van 0.7.1 en 0.7.2 blijven groen. |
| VT-11 | Handmatig (atelierproef): één vel afdrukken; een wikkel knippen en om een boekje van 99 mm leggen; de overslag sluiten; meten of de wikkel past. |

## 6. Werkplan

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| C0 | Jouw antwoorden op hoofdstuk 8. | Maten goedgekeurd. |
| C1 | De lijst van delen in `formaat.ts`, `vel.ts` en `svg.ts`. De halve wikkel gebruikt hem al (3 delen). | Alle tests van 0.7.1 en 0.7.2 groen; VT-3 groen. |
| C2 | `ParametrischFormaat` en `maak` in het register. Het formaat "Volle wikkel". | VT-1, VT-2 groen. |
| C3 | Invoervelden in Export, instellingen. | VT-9 groen. |
| C4 | Vel en papier: het aantal wikkels uit het papier. | VT-4 groen. |
| C5 | Voorkant, tekening en rug. | VT-5, VT-6, VT-8 groen. |
| C6 | Dubbelzijdig. | VT-7 groen. |
| C7 | Rooktest (Playwright), changelog en uitleg. | Rooktest groen. |

## 7. Wat dit plan niet doet

- Geen kaft met flappen die boven en onder over het boek vouwen (een "stofomslag" met flappen aan 4 kanten).
- Geen twee draden en geen kleuren (N11).
- Geen wikkel voor boeken die geen steekbinding zijn (alleen steekbinding, `bindingen: ["steek"]`).

## 8. Vragen aan jou

| # | Vraag | Standaard als je niets zegt |
| --- | --- | --- |
| V1 | Hoe weet Bound de breedte van het boek (b)? Een veld in Export, of een veld in het patroon? Het patroonbestand mag niet veranderen (B4). | Een veld in het deel Wikkel; bewaard in `<naam>_wikkel.json`. De eerste waarde: 0,51 × de rugmaat (de verhouding van wikkel-99). |
| V2 | Hoe groot is de overslag? | 15 mm. |
| V3 | Hoe sluit de wikkel? Lijm, tape, of een strook die in een gleuf steekt? | Lijm of tape; de overslag is blanco, zonder lijmmerk. |
| V4 | Voor welke patronen is de volle wikkel er? Voor elk steekpatroon, of alleen voor rug 99, 210 en 297 (zoals de halve wikkel)? | Voor elk steekpatroon, want de maten volgen uit het boek. |
| V5 | Schaal van de tekening op de achterkant: 0,85 zoals bij wikkel-99, of aangepast aan b? | 0,85 en gecentreerd in de achterkant. Valt de tekening buiten b, dan de melding van WG5. |
| V6 | Staat er tekst op de rug? Vanaf welke dikte? | Ja, de naam van de binding, vanaf d = 8 mm, 90° gedraaid, in het lettertype van de wikkel (WB6). |
| V7 | Hoe kiest Bound het papier? A4 staand zoals nu, of de richting met de meeste wikkels? | De richting met de meeste wikkels; bij gelijk aantal staand. |
| V8 | Speling: nul, of een instelling? | Een instelling, standaard 0 mm. |
| V9 | De halve wikkel (0.7.1) blijft bestaan. Is dat goed? | Ja. |
| V10 | De voorsnede: alleen leeg, of ook een motief of een regel tekst? | Leeg. |

## 9. Opdracht voor Claude Code (voor later)

```
Lees docs/Bound – plan 0.8 volle wikkel.md helemaal, en plan 0.7.1 en 0.7.2 (wikkel).
Lees ook docs/Bound – plan 0.8 wikkel voor rug 210 en 297.md (de teksten met maten in i18n volgen daar).
Voorwaarde: de maten van hoofdstuk 1 en de antwoorden op hoofdstuk 8 zijn goedgekeurd. Zo niet: stop en meld het.
Voer C1 t/m C7 uit, in die volgorde. Begin elke stap met de tests (rood).
Regels: het patroonbestand verandert niet (B4). Alle tests van 0.7.1 en 0.7.2 blijven groen.
Reeks en draad komen alleen uit de kern (K1).
Commit na elke groene stap.
```
