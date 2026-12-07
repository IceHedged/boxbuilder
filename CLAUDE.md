# Bound – werkafspraken

Bound (vanaf 0.7.0, plan 0.7) is een Windows-app (Tauri 2 + Svelte 5 + TypeScript strict) voor boekbinders met twee modules:

- **Boxbuilder 3D Suite** (`src/boxbuilder/`): zet een kartonnage-ontwerp om in karton- en papierdelen, uitslagen, aftekentekeningen en een bouwhandleiding (PDF).
- **StabApp Studio** (`src/stab/`): Japanse steekbinding; patronen, sjablonen, reeksen, handleidingen en stappenbladen. Opnieuw gebouwd uit StabApp 0.4.0 (Python, alleen lezen: `stab-binding.dev/stab-binding`).

## Taal

- Antwoord altijd in het Nederlands.
- Namen in de code (variabelen, functies, bestanden) zijn Nederlands, zoals in de documenten (`kern`, `teken`, `vertaal`).
- Alle teksten in de UI en de PDF komen uit `src/i18n/nl.json` en `src/i18n/en.json`. Beide bestanden hebben altijd dezelfde sleutels (de test in `tests/talen.test.ts` controleert dat).

## Bronnen: docs/ is leidend

- `docs/Boxbuilder – bekleedregels kartonnage.md` (het **regeldocument**) is de bron voor elke regel, maat en formule. H1 … H10 = hoofdstuk 1 … 10 daarvan.
- `docs/Boxbuilder – techniek, omvang 0.1 en bouwplan.md` (het **bouwplan**) bepaalt techniek, mapopbouw, omvang van 0.1 en de mijlpalen M0 … M8.
- Wijkt de code af van docs/, dan is docs/ juist. Is een regel onduidelijk of tegenstrijdig: niet zelf invullen, maar melden en een voorstel doen.
- Werk alleen aan de mijlpaal die aan de beurt is. Niets bouwen wat het bouwplan onder "Niet in 0.1" zet.

## Verwijzing per regel

Elke regel uit het regeldocument die in de code staat, krijgt een verwijzing naar het hoofdstuk (of de paragraaf):

```ts
// H3: flap stopt 1 mm onder de omslagvouw
// H1.1: kraag past ín de bak → naar beneden afronden op 0,5
```

Gebruik ook besluitnummers waar dat helpt (`// H4, A3: F = buitenmaat kraag + s + 4p`).

## Mapopbouw (bouwplan H1, plan 0.7 3.2)

```
src/start/              startvenster, keuze onthouden, bestand → module
src/gedeeld/            thema, taalkeuze, lettertypen (Libron + DejaVu als reserve), PDF-letters
src/boxbuilder/kern/    maten, regels, uitslagen, indeling, stappen (geen UI, geen DOM)
src/boxbuilder/teken/   SVG: uitslag, aftekentekening, isometrie
src/boxbuilder/pdf/     PDF samenstellen
src/boxbuilder/ui/      Svelte-schermen
src/boxbuilder/drie-d/  Three.js-weergave
src/stab/kern/          steekbinding: patroon, uitbreiden, nummering, reeks, controles, draad, motief (geen DOM)
src/stab/teken/         SVG: template, handleiding, stappenblad, lijndiagram, labels
src/stab/pdf/           PDF samenstellen, patroon in de PDF en eruit
src/stab/ui/            Bibliotheek, Studio, Export
src/koppeling/          boek naar doos (N6)
src/i18n/               nl.json, en.json en vertaalfuncties (één set sleutels voor heel Bound)
src-tauri/              Tauri (venster, bestanden openen en opslaan)
tests/                  Boxbuilder: per hoofdstuk van het regeldocument
tests/stab/             steekbinding: per regel uit SKILL.md; referentiedata uit de Python-versie
```

## Regels voor de code

- De rekenkern krijgt een ontwerp (JSON) en geeft alle berekende gegevens terug (H9.2). Geen bijwerkingen, geen DOM.
- Intern exact rekenen; afronden op één plaats, aan het eind (H1.1).
- Alle maten in mm.
- Elke regel uit het regeldocument krijgt een test in `tests/`, in een bestand per hoofdstuk (bijv. `tests/h1-maten.test.ts`).

## Opdrachten

```
npm test             Vitest (eenmalig)
npm run check        svelte-check / TypeScript
npm run tauri dev    app starten
npm run tauri build  .msi bouwen
```

CI: `.github/workflows/build.yml` draait typecontrole, tests en bouwt een .msi op windows-latest.

## Steekbinding (plan 0.7, hoofdstuk 6)

- Bron voor elke regel: `SKILL.md`, `references/*.md` en `motif-format.md` van stab-binding (alleen lezen), en `tests/stab/referentie/` (één keer gemaakt met de Python-`jsb`, B5). Daarna is `src/stab/kern` de enige bron.
- W1: `npm test` draait alle tests van de kern en de tekeningen in < 45 s (besluit K6 c, bouwplan 0.8.6; was 20 s). Een test van meer dan 1 s is een fout.
- W2: elke regel uit `SKILL.md` krijgt een verwijzing in de code en een test (`// S: twist – later wraps pass under the whole twist`, of de naam van de paragraaf).
- W3: geen byte-gelijke PDF's (B6): een vergelijking van inhoud (gaten, lijnen, teksten, maten) en beeld.
- W4: een wijziging in een tekst of tekening werkt de snapshot bij en noemt hem in CHANGELOG.md. Geen goedkeuring per baseline.
- W5: stoppen en vragen alleen bij een regel die onduidelijk is, een referentie die niet klopt (de reeks is letter voor letter gelijk aan de referentie), of een keuze die de gebruiker moet maken. Niet na elke fase.
- W6: de .msi wordt in GitHub (CI) gebouwd, niet lokaal. Lokaal: `npm run tauri dev`.
- W7: geen nieuwe bibliotheken zonder reden in CHANGELOG.md.
- Neem niets van de generator over (B3: latticegen, Generator, Training, "Use in generator", "generated").
