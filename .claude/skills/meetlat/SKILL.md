---
name: meetlat
description: De meetlat van Bound gebruiken, een verschil uitzoeken of de basislijn bijwerken. Gebruik dit als meetlat of meetlat:klein "ANDERS" zegt, of als een bedoelde wijziging de uitvoer verandert.
---

De meetlat vergelijkt de uitvoer van de app met `tests/gouden/`: resultaat, stuklijst, kartonindeling, beeldmodel, elke pagina (Nederlands en Engels), de matrix, het paneel en de testlijst.

## Een verschil uitzoeken

1. De opdracht noemt het ontwerp, het deel en de eerste pagina die anders is.
   ```bash
   npm run meetlat:klein
   ```
2. Een verschil op het scherm: de HTML staat na een run in `test-results-scherm/`.
   ```bash
   npx playwright test gouden-scherm --project=ui
   ```
3. Niet bedoeld: herstel de code. Na twee pogingen: draai de commit terug en meld het.

## De basislijn bijwerken (alleen bij een bedoelde wijziging)

1. Laat de gebruiker zien welke ontwerpen en pagina's veranderen. Vraag akkoord.
2. Leg eerst de code vast in een eigen commit. Haal dan `tests/gouden/BASIS` weg en schrijf de basislijn opnieuw:
   ```bash
   npm run meetlat -- --schrijf --deel=1,2
   ```
   ```bash
   GOUDEN=schrijf npx playwright test gouden-scherm --project=ui
   ```
   Veranderde een naam van een test met opzet: ook `npm run meetlat -- --schrijf --deel=5`.
3. Leg `tests/gouden/` vast in één commit. Schrijf de hash van die commit in `tests/gouden/BASIS` en leg dat vast. De CI vergelijkt met die commit.
4. Noem de verandering in `CHANGELOG.md`.

Een wijziging in het verboden gebied (deel 4, zoals `src/stab/` of `src/i18n/`) vraagt ook een nieuwe `BASIS`: de basislijn blijft dan gelijk, alleen de hash verandert.
