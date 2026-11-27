# Referentiedata uit StabApp 0.4.0 (Python, `jsb`)

Plan 0.7, S1 (5.1) en besluit B5: één keer gemaakt met de Python-versie, daarna is de TypeScript-kern
(`src/stab/kern`) de enige bron. Gemaakt met `maak_referentie.py` (zie de uitleg bovenin dat script) uit
`stab-binding.dev/stab-binding` in de stand van 27 november 2026 (na "update plan 2026-11", stage 1–5);
de SHA-256 van de `jsb`-bronnen staat in `index.json`.

- `patronen/`: de patronen (de voorbeelden, kraakteken en tortoise, en `lotus-148`: lotus met een eigen rugmaat).
- `<geval>/<maat>/`: uitgebreid patroon, stappen, reeks (EN en NL), controles, draad; `hidden/` met de verborgen knoop.
- `<geval>/<maat>/pdf/`: tekst per pagina (met plaats in mm) en een PNG per pagina van template, handleiding
  (EN, NL, met voorblad) en stappenblad (alleen de eerste maat; lotus 210 ook 3 kolommen en eenvoudige kop).
- `motieven/`, `renumber/`, `knippen/`: motiefcontrole, hernummeren en motief knippen.
- `lotus_template_210.pdf`: een echte template met het patroon als bijlage (Import uit PDF, K6).

Niet met de hand wijzigen. Klopt een referentie niet met `SKILL.md`, dan stopt het werk en wordt het verschil gemeld (W5).
