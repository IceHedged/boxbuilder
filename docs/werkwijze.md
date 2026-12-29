# De werkwijze

## Drie maten

| Maat | Voorbeeld | Plan | Stops | Controle |
| --- | --- | --- | --- | --- |
| Klein | een fout, een open punt, een extra keuze in één onderdeel | geen | geen | `npm run controle -- <onderdeel>` en `npm run controle:snel` |
| Middel | een nieuwe module, een nieuwe regel, meer lagen zwenkarmen | één bladzijde | één, vóór het bouwen | `npm run controle:volledig` |
| Groot | een nieuwe vorm, een andere opbouw van de code | een plan met fasen | één per beslissing van de gebruiker | na elke fase `npm run controle:volledig` |

Twijfel je tussen twee maten? Neem de kleinste, en stap over als blijkt dat er een nieuwe regel nodig is.

## Vragen

- Ten hoogste vijf vragen per stop, met bij elke vraag een voorstel.
- Vraag alleen wat de gebruiker moet beslissen: hoe iets eruitziet, welke maat, wat weg mag. Zoek de rest zelf uit.

## Tests

- Een test toetst de app, niet een document. Schrijf geen test die leest of een zin in een plan of statusbestand staat.
- Een test van meer dan 1 s heet `….zwaar.test.ts`.
- De tests van een vorm staan in `tests/vormen/<naam>/`, die van een module in `tests/modules/<naam>/`. Een nieuw bestand heeft geen versie in de naam.
- Schrijf niets in `docs/`. Een test schrijft in `test-results/`.

## Beelden

- Proefbeelden staan bij de run in GitHub (Artifacts), niet in de repo.
- Moet de gebruiker iets zien? Stuur het beeld in het gesprek.

## Verslag

- Eén statusbestand per ronde, ten hoogste 80 regels: wat klaar is, wat is overgeslagen en waarom, de keuzes.
- Open punten gaan naar `docs/open.md`, één regel per punt.
- Het rapport aan de gebruiker is in eenvoudige taal en heeft ten hoogste 15 regels.
