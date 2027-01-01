# Bound – plan hotfix 0.9.13: een lange strook in twee stukken

1 januari 2027. Maat: middel (één nieuwe regel). Branch `hotfix-0.9.13-strook`, gebouwd op `0.9.12-opbouw`.

## 1. Het probleem

- De gebruiker exporteert "Doos met brede middenbak (doos 2)". Het materiaal `linnen_donkerrood` krijgt geen tekening en geen snijbestand.
- De buitenkant van de doos (404 × 159) is één strook rondom: 2 × (404 + 159) + 5 + 2 = 1133 mm. Het vel is 1000 × 1000 mm.
- De voorwand heeft een opening voor de lade. Dan staat de app alleen de strook rondom toe (BK1). Er is geen andere vorm.
- Past één vlak niet, dan vervallen alle tekeningen van dat materiaal.

## 2. De regel (regelboek, 2.2)

| # | Regel |
| --- | --- |
| TW1 | Past de hele strook op geen vel, dan rekent de app met twee stukken. De knip ligt op een hoek van de doos. |
| TW2 | Stuk 1 heeft aan beide einden 5 mm overlap en gaat eerst op de doos. Stuk 2 heeft aan beide einden 2 mm overmaat en ligt over de overlappen. |
| TW3 | De app kiest de hoek met het kortste langste stuk. Een hoek vlak bij een opening telt niet mee. |
| TW4 | Een strook die heel past, blijft heel. Bestaande ontwerpen die passen, veranderen niet. |
| TW5 | De app meldt de twee stukken. |
| TW6 | Passen twee stukken ook niet, dan blijft de status "past niet". |

Voorbeeld van de gebruiker: stuk 1 is 573 mm, stuk 2 is 567 mm.

## 3. Wat verandert

| Bestand | Wat |
| --- | --- |
| `kern/bekleding/strook-delen.ts` (nieuw) | De knip (TW1, TW2, TW3). |
| `kern/papier.ts` | De keuze en de melding (TW4, TW5, TW6). |
| `i18n/nl.json`, `en.json` | De tekst van de melding. |
| `tests/h2-strook-in-tweeen.test.ts` (nieuw) | Vier tests. |

De aftekentekening, de Cricut-export en de handleiding veranderen niet: zij lezen de twee stukken als gewone delen.

## 4. Niet in deze hotfix

- Tekeningen maken voor de delen die wel passen, als één vlak niet past.
- De reden met maten in het exportscherm.
- Het advies "andere methode" weghalen als er geen andere methode is.
- Een strook in drie stukken, en een strook om drie wanden in twee stukken.
- Een strook die alleen past, maar niet samen met de andere delen, blijft heel. De app vraagt dan om een extra vel.
- De handleiding toont de overlap aan het begin van stuk 1 in een eigen beeld, maar de overlap aan het eind niet.

## 5. Controle

- De typecontrole, `npm test`, `meetlat:klein` (28 ontwerpen gelijk).
- Een proef met een doos van 400 × 155 met een lade en een vel van 1000 × 1000: de delen passen op één vel, beide stukken passen op de grote Cricut-mat (609,6 mm), en de handleiding heeft dezelfde meldingen als met een groter vel.
- Geen zware tests, op verzoek van de gebruiker.
