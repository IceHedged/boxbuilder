# Bound – hotfix 0.9.1: een SVG-pad inlezen als uitsnede

**Datum:** 15 december 2026.
**Voor:** Claude Code (uitvoering, in een cloudsessie op de repo `IceHedged/boxbuilder`) en de gebruiker (besluiten).
**Vorige documenten:** het bouwplan 0.9 (hoofdstuk 4, 5, 7, 8 en 9; K12), het bouwplan 0.8.7 – A (2.1: BL2, BL5; K6, K10), het plan 0.8.5 (IZ2–IZ8, I16), het regeldocument (H29).
**Bekeken voor dit document:** de map van de gebruiker op versie 0.9.0: `src/boxbuilder/kern/bouwstenen/uitsnede.ts`, `src/boxbuilder/kern/modulair/uitsnede-bewerking.ts`, `src/boxbuilder/ui/studio/Uitsnedeeditor.svelte`, `src/boxbuilder/kern/instructie/inzet.ts`, `CHANGELOG.md`.

---

## 0. Samenvatting

- De hotfix voegt **één functie** toe: de gebruiker leest een SVG-pad in als uitsnede van een inzet (F5, BL2, I16).
- Alles anders blijft gelijk. Geen bestaande uitvoer verandert.
- Versie **0.9.1**. Eén cloudsessie, één branch, één pull request, **één stop** aan het eind.
- De rondes van het bouwplan 0.9 schuiven daarom één versie op (hoofdstuk 8).

---

## 1. Uitgangspunt

| Onderwerp | Staat op 15 december 2026 |
| --- | --- |
| Versie | 0.9.0 (ronde "beeldtaal en sluiting"), branch `0.9.0-beeldtaal`. |
| Uitsnede | `kern/bouwstenen/uitsnede.ts`: de vormen rechthoek, afgerond, cirkel, ovaal en veelhoek (K6). De veelhoek bewaart haar punten in mm, ten opzichte van het midden (BL5). Een veelhoek heeft afgeronde hoeken (`afgerondeVeelhoek`, V146) en is alleen open (K10). |
| Editor | `ui/studio/Uitsnedeeditor.svelte`: een bovenaanzicht van het plateau. Punten slepen, vormen plaatsen. Geen knop om een SVG in te lezen. |
| 3D | De plaat met gaten werkt voor elke veelhoek. Zij maakt een strook per x-waarde van de punten (`uitsnede.ts`, de functie voor de stukken van een plaat). Veel punten geven dus veel vlakken. |
| Handleiding | Een uitsnede die geen rechthoek is, heeft een eigen regel (HS23, BC37 in `kern/instructie/inzet.ts`). |
| Verwijzing | Bovenaan `uitsnede.ts` staat `// BL2: SVG-pad inlezen, later`. |

---

## 2. Omvang

| Wel | Niet |
| --- | --- |
| SVG inlezen als uitsnede van een **inzet** (de uitsnede-editor). | Een SVG-vorm voor een gat in een wand, een venster, een spiegel of een bed. Dat is VV1 en VV7 van ronde "vrije vorm" (bouwplan 0.9, 6.3). |
| De parser, de controles, het omzetten naar een veelhoek, het plaatsen. | Het recept met inkepingen bij een boog (VV3). De vorm gebruikt het bestaande recept (HS23). |
| Eén nieuwe voorbeeldkaart. | Wijzigingen aan de oude kaarten of aan de bestaande modulaire kaarten. |
| De versie 0.9.1, een release met .msi. | Een functie uit het bouwplan 0.9 (G20 geldt ook hier). |

---

## 3. Keuzes voor de gebruiker

Elke keuze heeft een voorstel. **Zonder antwoord geldt het voorstel.**

| # | Keuze | Voorstel | Waarom |
| --- | --- | --- | --- |
| HK1 | **Stops.** | Eén stop, aan het eind (stap F). Tussen het begin en het eind wacht Claude Code niet (W6). | Het is een hotfix. De regels zijn klein en staan hieronder al uit. |
| HK2 | **Grens van de punten.** | Ten hoogste 120 punten na vereenvoudiging (SV5). | Meer punten maken 3D en de handleiding trager (TV1, RS2). |
| HK3 | **Versie.** | 0.9.1, met tag `v0.9.1` en een release met .msi. De gebruiker voegt samen en zet de tag. | Tauri en de .msi vragen major.minor.patch. Een versie "0.9.0.1" kan niet. |
| HK4 | **Start.** | Van `main` als 0.9.0 daar is samengevoegd (tag `v0.9.0`). Anders van `0.9.0-beeldtaal` (VO1), met een melding in de eerste regel van het statusbestand. | De hotfix bouwt op 0.9.0. |

---

## 4. Regels

Claude Code schrijft deze regels in stap B in het regeldocument (H29, bij de uitsnede), elk met een voorbeeld en een test (MT50). Een bestaande regel gaat voor (E2). Het voorvoegsel SV is gereserveerd door het bouwplan 0.9 (G25) en is voor deze regels.

| # | Regel | Bron |
| --- | --- | --- |
| SV1 | **Inlezen** (K12). De uitsnede-editor krijgt de knop "SVG inlezen". De gebruiker kiest een SVG-bestand, of plakt tekst: een heel SVG-bestand, één `<path>`-element of alleen de waarde van `d`. De app leest de commando's M, L, H, V, C, S, Q, T, A en Z, absoluut en relatief. | F5, BL2, I16 |
| SV2 | **Eén vorm.** Het bestand heeft precies één `path` met één deelpad. Andere elementen (`rect`, `circle`, tekst, afbeelding) negeert de app, met een melding. Twee of meer paden of deelpaden: weigering met de reden "Het bestand heeft meer dan één vorm" en de remedie "Voeg de vormen samen in je tekenprogramma". | F5 |
| SV3 | **Transformaties en eenheden.** De app past het attribuut `transform` toe van het pad en van elke groep erboven (matrix, translate, scale, rotate, skewX, skewY). `width` en `height` met een eenheid (mm, cm, in, pt, px = 1/96 in) en de `viewBox` geven de beginmaat in mm. Zonder eenheid krijgt de vorm een beginmaat van 80 % van de kleinste zijde van het plateau. `<use>` of `clip-path`: weigering met reden. | F5 |
| SV4 | **Controle** (K12). Het pad is gesloten (Z, of het eindpunt ligt binnen 0,01 van het beginpunt). Het kruist zichzelf niet. Het oppervlak is groter dan 0. Anders: weigering met de reden en het nummer van het segment. | F5 |
| SV5 | **Omzetten naar een veelhoek.** Op de maat bij "Plaatsen" wordt een curve of boog een veelhoek met een afwijking van ten hoogste 0,2 mm. Daarna vereenvoudigt de app de veelhoek (Douglas–Peucker, tolerantie 0,2). Ten hoogste 120 punten (HK2). Zijn het er meer, dan gaat de tolerantie in stappen van 0,1 omhoog tot 0,5. Zijn het er dan nog meer: weigering met de reden "De vorm heeft te veel detail" en de remedie "Vereenvoudig de vorm in je tekenprogramma". | F5, TV1 |
| SV6 | **Plaatsen** (K12). Een venster toont de vorm, de maat in mm (breedte en hoogte, met vaste verhouding) en een naam. Met "Plaatsen" komt de vorm in het midden van het plateau. Daarna is de vorm een gewone veelhoek: slepen, draaien, schalen, punten slepen. Ongedaan maken neemt het plaatsen terug in één stap. | F5 |
| SV7 | **Controles van de uitsnede.** De bestaande regels gelden zonder wijziging: IZ6 (binnenstraal, afstanden), IZ8 (marges), V146 (de straal van de hoeken), K10 (een veelhoek is alleen open). Nieuw: een deel van de vorm dat smaller is dan 3 krijgt de melding "Te smal om te snijden", met de plaats in de editor. | F5, IZ6 |
| SV8 | **Gegevens** (G21). `Uitsnede.vorm` blijft `veelhoek`. Nieuwe optionele velden: `naam` (tekst) en `bron` (`"svg"`). Het ontwerp bewaart de punten in mm, niet de SVG (K12). Een bestand van 0.9.0 en van 0.8.8 opent met dezelfde uitvoer. | F5, BL5 |
| SV9 | **Uitvoer.** De vorm staat op de aftekentekening en in de print 1:1 als snijmal (IZ7). De handleiding gebruikt het bestaande recept voor een uitsnede die geen rechthoek is (HS23, BC37). Een test controleert dat de print 1:1 de vorm op ± 0,1 mm toont. | F5, IZ7 |
| SV10 | **Code.** De parser staat in een eigen bestand: `src/boxbuilder/kern/svgpad.ts`. Zijn uitvoer is een lijst van punten in mm. Hij kent de inzet niet, zodat ronde "vrije vorm" hem zonder wijziging gebruikt (VV7). Het lezen van het XML (de elementen, de groepen, de attributen) gebeurt in de bediening met `DOMParser`. De kern krijgt alleen `d`, de lijst van transformaties, `width`, `height` en `viewBox`. Geen nieuwe bibliotheek (W7). De verwijzing `// BL2` in `uitsnede.ts` wordt een verwijzing naar SV1–SV10 (FB4). BL2, I16 en F5 krijgen de staat "klaar" in het statusbestand en in het regeldocument (tabel "Later" van H29). | F5, FB4 |
| SV11 | **Tests.** (a) Een test per commando, absoluut en relatief, met bestanden in `tests/fixtures/svg/` die Claude Code zelf maakt. (b) Een boog A met elke combinatie van large-arc en sweep. (c) Een weigering voor: een open pad, een pad dat zichzelf kruist, twee deelpaden, twee paden, `<use>`, te veel detail. (d) Transformaties en eenheden (SV3). (e) De parser rekent een pad van 2000 segmenten in minder dan 50 ms (RS3). (f) Playwright (MT56): inlezen, plaatsen, ongedaan maken, de vorm in 3D. (g) Een nieuwe voorbeeldkaart in de groep Modulair, "Inzet met eigen vorm", met een vorm die Claude Code zelf tekent (MT55). (h) De matrix krijgt de as "uitsnede uit SVG", paarsgewijs (MT53). (i) Een vorm van 120 punten: het aantal vlakken per beeld blijft onder 3000 (TV1). | F5 |

---

## 5. Grenzen

| # | Regel |
| --- | --- |
| HG1 | Alleen SV1–SV11. Geen andere functie, geen opruimwerk buiten de bestanden die SV1–SV11 nodig hebben. |
| HG2 | **Geen bestaande uitvoer verandert.** De referenties van alle bestaande kaarten blijven gelijk. De matrixhash blijft gelijk voor elk bestaand ontwerp; alleen de nieuwe ontwerpen met een SVG-vorm komen erbij. |
| HG3 | Een bestand van 0.9.0 en van 0.8.8 opent met dezelfde uitvoer (G21, MT51). |
| HG4 | Geen controle minder en geen ruimere grens (G16, G23). |
| HG5 | **Snelheid.** RS1–RS3 van het bouwplan 0.9 gelden, met de nulmeting op 0.9.0. |
| HG6 | De regels CL1–CL18 (cloud), G1–G19, W1–W15 en SP1–SP10 van de vorige bouwplannen gelden. |
| HG7 | **Wel stoppen**, ook vóór het eind: een bestaande referentie verandert; een controle of grens moet ruimer; een CI-run heeft geen stappen; een functie uit het bouwplan 0.9 lijkt nodig; een bestand van 0.9.0 opent anders. |

---

## 6. Werkplan

| Stap | Inhoud | Klaar als |
| --- | --- | --- |
| **A** | Start. De branch `hotfix-0.9.1-svg` (HK4). Een concept-pull-request naar `main`. De CI start (CL17). Een korte nulmeting: `npm run meet` en de wandtijd van `npm test`. | De cijfers staan in het statusbestand. |
| **B** | Regels. SV1–SV11 in het regeldocument (H29), elk met een voorbeeld en een test (MT50). Het gegevensmodel (SV8). | De tests van de voorbeelden zijn rood. |
| **C** | Kern. `kern/svgpad.ts` (SV1–SV5, SV10), de velden (SV8), de controle "te smal" (SV7). Eerst de tests (SV11 a–e, i), dan de code. | `npm test` groen. |
| **D** | Bediening. De knop "SVG inlezen", het venster, plakken, plaatsen, ongedaan maken (SV1, SV6). De vorm in 3D. Playwright (SV11 f). | Een schermbeeld van de draaiende app met een ingelezen vorm, in het statusbestand. |
| **E** | Uitvoer en voorbeeld. De aftekentekening en de print 1:1 (SV9). De voorbeeldkaart "Inzet met eigen vorm" (SV11 g). De beeldcontroles 0 op die kaart. De as in de matrix (SV11 h). De snelheid (HG5). | Matrix 0 rood. De PDF van de nieuwe kaart in `docs/0.9.1/pdf/`, in het Nederlands en in het Engels. |
| **F** | Afsluiten. Een blinde lezer leest alleen de PDF van de nieuwe kaart (MT57). Herstel wat hij vindt. Het changelog (`CHANGELOG.md` en `docs/changelog/0.9.1-svg.md`). De versie 0.9.1 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock` (test B15). Het pull request van concept naar "klaar voor beoordeling". Niet samenvoegen. | **STOP.** Het rapport staat in het statusbestand en als commentaar in het pull request. |

**Statusbestand:** `docs/status/0.9.1-svg.md`, met bovenaan de tabel van de stappen (stap, staat, laatste commit), en de tabellen "Voorlopig" en "Open". De tabel "Open" neemt de open punten van 0.9.0 over.

---

## 7. Opdracht voor Claude Code

### 7.1 Startprompt

```
Hotfix 0.9.1: SVG-pad als uitsnede.
Lees dit bestand helemaal:
- docs/Bound – hotfix 0.9.1 SVG-pad als uitsnede.md
Lees ook:
- CLAUDE.md
- docs/Bound – bouwplan 0.9 (bewaarde functies in zeven rondes).md: hoofdstuk 4, 5, 7, 8 en 9 en K12
- docs/Bound – bouwplan 0.8.7 – A (staat, omvang, keuzes, cloud, begrippen, gegevens, regels).md: 2.1, K6, K10, hoofdstuk 4
- docs/Boxbuilder – bekleedregels kartonnage.md: H29
- docs/status/0.9.0-beeldtaal.md: de tabel "Open"
- src/boxbuilder/kern/bouwstenen/uitsnede.ts, src/boxbuilder/kern/modulair/uitsnede-bewerking.ts,
  src/boxbuilder/ui/studio/Uitsnedeeditor.svelte en src/boxbuilder/kern/instructie/inzet.ts

Je draait in een cloudsessie. De gebruiker kijkt niet mee.
Ontbreekt een document hierboven: stop en meld welk.

Voer de stappen A t/m F van hoofdstuk 6 uit, in die volgorde. Stop alleen na F (HK1), of in de gevallen van HG7.

Regels:
- Bouw alleen SV1–SV11 (HG1). Geen bestaande uitvoer verandert (HG2, HG3).
- De keuzes HK1–HK4: volg het voorstel, tenzij de gebruiker anders heeft beslist.
- Een open vraag: neem je voorstel, noem het "voorlopig" en schrijf het met een V-nummer in het statusbestand (W6).
- Geen nieuwe bibliotheek (SV10).
- Push alleen naar de branch hotfix-0.9.1-svg. Na elke stap: vastleggen, pushen, het statusbestand als laatste.
- Niets samenvoegen in main, geen tag, geen release.
- Geef bij de stop, in het statusbestand en als commentaar in het pull request: de stappen die klaar zijn,
  de tabel van de snelheid (nulmeting, nu, percentage), de cijfers van de tests, de uitkomst van de CI,
  het schermbeeld, de paden naar de PDF's, de tabel "Voorlopig" en de tabel "Open".
```

### 7.2 Hervatprompt

```
Hotfix 0.9.1: SVG-pad als uitsnede.
Lees docs/status/0.9.1-svg.md en docs/Bound – hotfix 0.9.1 SVG-pad als uitsnede.md.
Werk op de branch hotfix-0.9.1-svg. Ga verder bij de eerste stap die in de tabel bovenaan niet "klaar" is.
Controleer eerst: npm ci, npm test en de referenties.
Alle regels van de startprompt in 7.1 gelden.
```

---

## 8. Gevolg voor het bouwplan 0.9

| # | Gevolg |
| --- | --- |
| BP1 | F5 (SV1–SV11) is klaar na deze hotfix. Ronde "vrije vorm" bouwt F5 niet opnieuw. Zij gebruikt `kern/svgpad.ts` zonder wijziging voor het gat, het venster, de spiegel en het bed (VV7). |
| BP2 | De versies van de rondes schuiven één op. Ronde "materiaal" wordt versie 0.9.2, en zo verder tot "omzetten" = 0.9.7. De namen van de rondes blijven. De tabel staat in hoofdstuk 10 van het bouwplan 0.9 (wijziging 2). |

---

## Bijlage: zo start de gebruiker de hotfix

| # | Handeling |
| --- | --- |
| 1 | Zet dit document in `docs/` op `main` (of op de branch `0.9.0-beeldtaal`, als 0.9.0 nog niet is samengevoegd). Zet ook het bijgewerkte bouwplan 0.9 daar neer. |
| 2 | Bij voorkeur: voeg het pull request van 0.9.0 samen in `main` en zet de tag `v0.9.0` (HK4). |
| 3 | Begin een cloudsessie voor `IceHedged/boxbuilder` op die branch. Plak de startprompt van 7.1. |
| 4 | Bij de stop: lees het rapport in het pull request. Test de .msi: lees een SVG in, plaats de vorm, exporteer de PDF van de nieuwe kaart. Voeg samen en zet de tag `v0.9.1`. |
