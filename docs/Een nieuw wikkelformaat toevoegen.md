# Een nieuw wikkelformaat toevoegen

Plan 0.7.1, hoofdstuk 7. De wikkel (`src/gedeeld/wikkel/`) kent geen steekbinding. Een nieuw formaat verandert dus geen scherm en geen PDF-code.

## Een ander formaat (bijvoorbeeld een rug van 210 mm)

1. Schrijf `src/gedeeld/wikkel/formaten/wikkel-210.ts`. Kopieer `wikkel-99.ts` en pas de maten aan: `id`, `naamSleutel`, `past()` (wanneer past dit formaat bij een boek, bijvoorbeeld `Math.abs(boek.rugmaat - 210) <= 0.01`), `wikkel` (breedte, hoogte, rug), `vel`, `snijlijnen`, `stempel`, `teksten`, `tekening` en `eigenAfbeelding`. Het paneel en de vouwen volgen uit `wikkel`.
2. Zet het formaat in `src/gedeeld/wikkel/register.ts`, in de lijst `formaten`.
3. Voeg de naam toe aan `src/i18n/nl.json` en `src/i18n/en.json` onder de sleutel uit `naamSleutel` (bijvoorbeeld `wikkel.formaat.210`).
4. Schrijf een test zoals `tests/gedeeld/wikkel/w1-register.test.ts` (WT-1: welke rugmaten passen) en `w2-vel-tekst.test.ts` (WT-2: de plaatsen van de wikkels en de snijlijnen). Meet de maten in een referentie (een HTML of een tekening) en zet die getallen in de test.

Heeft een patroon meer dan één formaat voor dezelfde maat, dan toont Export vanzelf de keuzelijst "Formaat" (WZ7). Met één formaat verschijnt hij niet.

De tekening van het patroon (`src/stab/wikkel/bron-patroon.ts`) rekent met `schaal` en `rugrandAfstand` uit het formaat; pas die aan voor het nieuwe formaat. Het lettertype staat in `lettertype`; een ander lettertype vraagt ook nieuwe tekenbreedtes (`scripts/goudy_maten.py` als voorbeeld).

## Een andere binding

Schrijf voor die binding een `boek.ts` (patroon en maat → `Boek`) en een `bron-*.ts` (de tekening → `AfbeeldingsBron`), en zet de naam van de binding in `bindingen` van het formaat. Het scherm en de PDF veranderen niet.

## Opties van plan 0.7.2 (stempelvak, vellen, gemengd vel, dubbelzijdig)

Deze opties werken voor elk formaat. Het formaat levert alleen maten:

- `stempel.plaatsen`: de plaatsen die het formaat toestaat (`boven`, `onder`, `geen`). `plaats.ts` rekent de verticale plaats van de tekstvakken uit de maten van het formaat. Een formaat met een ander stempelvak past `stempel.hoogte` aan.
- `vel.kolommen` en `vel.rijen`: het aantal vakken van een gemengd vel (WV9). De code kent geen vast getal 6.
- Dubbelzijdig (`binnen.ts`): de binnenpagina gebruikt `wikkel`, `vel` en `lettertype`. Het tekstvak volgt uit het paneel (50,5 mm bij wikkel-99), de rug en de marges `BINNEN.margeVouw` en `BINNEN.margeRand`. Een nieuw formaat hoeft niets toe te voegen. Controleer wel of de tekst op het paneel leesbaar blijft (5 pt of groter).

## Niet in dit plan

Een volle wikkel (rond het hele boek) en wikkels voor andere rugmaten staan in de plannen voor versie 0.8 (zie `docs/`).
