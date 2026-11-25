# Boxbuilder – werkafspraken

Boxbuilder is een Windows-app (Tauri 2 + Svelte 5 + TypeScript strict) die een kartonnage-ontwerp omzet in karton- en papierdelen, uitslagen, aftekentekeningen en een bouwhandleiding (PDF).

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

## Mapopbouw (bouwplan H1)

```
src/kern/     maten, regels, uitslagen, indeling, stappen (geen UI, geen DOM)
src/teken/    SVG: uitslag, aftekentekening, isometrie
src/pdf/      PDF samenstellen
src/ui/       Svelte-schermen
src/drie-d/   Three.js-weergave
src/i18n/     nl.json, en.json en vertaalfuncties
src-tauri/    Tauri (alleen bestanden openen en opslaan)
tests/        tests, gegroepeerd per hoofdstuk van het regeldocument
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
