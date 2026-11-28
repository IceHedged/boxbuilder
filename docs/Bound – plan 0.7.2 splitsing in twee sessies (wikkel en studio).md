# Bound – plan 0.7.2: splitsing in twee sessies

28 nov 2026. Hoort bij "Bound – plan 0.7.2 wikkel-opties en drie plannen (meer rugmaten, volle wikkel, twee draden).md". Dit document **vervangt hoofdstuk 8 en 9** van dat plan. Alle regels en tests van dat plan blijven gelden.

**Doel:** twee sessies die los van elkaar draaien, ook tegelijk. Geen sessie wacht op de andere. Geen sessie verandert een bestand van de andere.

## 1. Verdeling

| Sessie | Delen | Branch | Statusbestand |
| --- | --- | --- | --- |
| **W – wikkel** | A (meer vellen, gemengd vel, stempelvak), E (dubbelzijdig, naaivolgorde), B en C (alleen plannen) | `0.7.2-wikkel` | `docs/status/0.7.2-wikkel.md` |
| **S – studio** | F (canvas staat vast), I (millimeters weergeven), H (motief invoegen), G (formaat wijzigen) | `0.7.2-studio` | `docs/status/0.7.2-studio.md` |

## 2. Regels tegen conflicten

| # | Regel |
| --- | --- |
| SP1 | Elke sessie maakt zijn eigen branch van `main`. Geen sessie pusht naar `main`. |
| SP2 | **Bestanden per sessie.** W verandert alleen `src/gedeeld/wikkel/`, `src/stab/wikkel/`, `src/stab/export/`, `src/stab/ui/export/`, `tests/gedeeld/wikkel/` en `src/stab/kern/reeks.ts` (zie SP3). S verandert alleen `src/stab/ui/studio/`, `src/stab/ui/bibliotheek/`, `src/stab/bibliotheek/`, `src/stab/ui/StabApp.svelte` (bovenbalk), nieuwe testbestanden onder `tests/`, en nieuwe bestanden in `src/stab/kern/` (zie SP4). Een sessie moet een ander bestand veranderen: dat mag, maar noteer het bestand en de reden in het statusbestand. |
| SP3 | **Kern, sessie W:** de korte vorm van de stappen (WD5) komt als nieuwe functie in `reeks.ts`. De bestaande uitvoer van de reeks verandert niet. De referentietests van de reeks blijven groen. |
| SP4 | **Kern, sessie S:** formaat wijzigen (deel G) komt in een nieuw bestand `src/stab/kern/formaat.ts`. Sessie S verandert `reeks.ts` niet. |
| SP5 | **Teksten:** W voegt sleutels toe onder `wikkel.*`, S onder `studio.*`. Alleen toevoegen; geen bestaande sleutel wijzigen, verplaatsen of sorteren. |
| SP6 | **CHANGELOG:** elke sessie schrijft in een eigen bestand: `docs/changelog/0.7.2-wikkel.md` en `docs/changelog/0.7.2-studio.md`. Geen sessie verandert `CHANGELOG.md` of het versienummer. |
| SP7 | **Sneltoetsen:** alleen sessie S kiest nieuwe sneltoetsen. Sessie W maakt geen sneltoetsen. |
| SP8 | **Einde van de sessie:** `git fetch`, `main` in de branch samenvoegen, alle tests draaien (`npm test`). Groen: een pull request naar `main` openen. Rood door de samenvoeging: herstel alleen een conflict in je eigen bestanden; anders noteer het en open het pull request als concept. |

## 3. Werkplan sessie W (wikkel)

| # | Stap | Resultaat |
| --- | --- | --- |
| W-1 | Deel A1: `stempel.plaatsen`, `svg.ts` voor WV5–WV7. | WT-15 groen; WT-4, WT-10 groen. |
| W-2 | Deel A2: aantal vellen in `pdf.ts`. | WT-13, WT-17 groen. |
| W-3 | Deel A3: gemengd vel. | WT-14, WT-16 groen. |
| W-4 | Deel E: korte vorm in de reeksschrijver (SP3), binnenpagina, passend maken. | WT-18 t/m WT-23 groen; referentietests van de reeks groen. |
| W-5 | UI van de wikkel voor A en E, teksten (SP5). | Rooktest (Playwright): gemengd vel, stempel onder, dubbelzijdig, 2 vellen. |
| W-6 | `docs/changelog/0.7.2-wikkel.md`, uitleg in `docs/` bijwerken. | Document aanwezig. |
| W-7 | Deel B en C: de twee plannen (plan 0.7.2, hoofdstuk 7). | Twee documenten in `docs/`. |
| W-8 | Einde volgens SP8. | Pull request `0.7.2-wikkel`. |

## 4. Werkplan sessie S (studio)

| # | Stap | Resultaat |
| --- | --- | --- |
| S-1 | Deel F: oorzaak met een rode test, herstel. | VT-1 groen. |
| S-2 | Deel I: linialen. | MMT-1 t/m MMT-5 groen. |
| S-3 | Deel H: motief invoegen. | MT-1 t/m MT-5 groen. |
| S-4 | Deel G: `kern/formaat.ts` (SP4), daarna het venster. | FT-1 t/m FT-6 groen. |
| S-5 | `docs/changelog/0.7.2-studio.md` met de nieuwe sneltoetsen. | Document aanwezig. |
| S-6 | Einde volgens SP8. | Pull request `0.7.2-studio`. |

## 5. Na beide sessies (klein, door jou of een korte sessie)

1. Voeg beide pull requests samen (eerst het pull request dat het eerst klaar is).
2. Een korte opdracht: "Voeg docs/changelog/0.7.2-*.md samen in CHANGELOG.md, zet de versie op 0.7.2, draai npm test, commit en push."

## 6. Opdracht sessie W

```
Lees docs/Bound – plan 0.7.2 wikkel-opties en drie plannen (meer rugmaten, volle wikkel, twee draden).md helemaal.
Lees docs/Bound – plan 0.7.2 splitsing in twee sessies (wikkel en studio).md helemaal. Dit document vervangt
hoofdstuk 8 en 9 van het plan. Lees ook plan 0.7.1 (wikkel) en plan 0.7 (hoofdstuk 3, 4.9, 4.10, 6) in docs/.

Jij bent sessie W (wikkel). Een andere sessie (S, studio) werkt tegelijk in dezelfde repo. Raak haar werk niet aan.
Maak branch 0.7.2-wikkel van main, of ga verder op die branch als hij bestaat.
Lees docs/status/0.7.2-wikkel.md als dit bestand bestaat. Ga verder bij de eerste stap die niet klaar is.

Voer W-1 t/m W-8 uit (hoofdstuk 3 van de splitsing), in die volgorde. Begin elke stap met de tests (rood).
Bouw niets voor deel B en C. Stop na W-8.

Regels:
- Volg SP1–SP8 en de werkregels W1–W7 van plan 0.7 (hoofdstuk 6).
- Alle tests van 0.7.1 blijven groen. Een test van 0.7.1 wordt rood: stop en noteer het in het statusbestand.
- Het patroonbestand verandert niet van vorm (B4). Reeks en draad komen alleen uit de kern (K1).
- Een regel is onduidelijk: kies de eenvoudigste uitleg, noteer de keuze en ga door.
- Commit na elke groene stap. Push de branch na elke stap. Nooit naar main.
- Schrijf na elke stap docs/status/0.7.2-wikkel.md: stap, resultaat, tests, open punten, volgende stap.
- Werk in kleine stappen. Een stop door een limiet mag geen werk kosten.
```

## 7. Opdracht sessie S

```
Lees docs/Bound – plan 0.7.2 wikkel-opties en drie plannen (meer rugmaten, volle wikkel, twee draden).md helemaal.
Lees docs/Bound – plan 0.7.2 splitsing in twee sessies (wikkel en studio).md helemaal. Dit document vervangt
hoofdstuk 8 en 9 van het plan. Lees ook plan 0.7 (hoofdstuk 2.4, 3, 4.7, 4.8, 6) in docs/.

Jij bent sessie S (studio). Een andere sessie (W, wikkel) werkt tegelijk in dezelfde repo. Raak haar werk niet aan.
Maak branch 0.7.2-studio van main, of ga verder op die branch als hij bestaat.
Lees docs/status/0.7.2-studio.md als dit bestand bestaat. Ga verder bij de eerste stap die niet klaar is.

Voer S-1 t/m S-6 uit (hoofdstuk 4 van de splitsing), in die volgorde. Begin elke stap met de tests (rood).
Stop na S-6.

Regels:
- Volg SP1–SP8 en de werkregels W1–W7 van plan 0.7 (hoofdstuk 6).
- Alle bestaande tests blijven groen. Een bestaande test wordt rood: stop en noteer het in het statusbestand.
- Het patroonbestand en het motiefbestand veranderen niet van vorm (B4).
- Controles, reeks en draad komen alleen uit de kern (K1, K2). Verander reeks.ts niet (SP4).
- Een nieuwe sneltoets: controleer eerst dat hij vrij is.
- Een regel is onduidelijk: kies de eenvoudigste uitleg, noteer de keuze en ga door.
- Commit na elke groene stap. Push de branch na elke stap. Nooit naar main.
- Schrijf na elke stap docs/status/0.7.2-studio.md: stap, resultaat, tests, open punten, volgende stap.
- Werk in kleine stappen. Een stop door een limiet mag geen werk kosten.
```
