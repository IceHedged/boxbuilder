---
name: nieuwe-vorm
description: Een nieuwe vorm (basis met een eigen opbouw, zoals zwenkdoos, ladetoren of toren) toevoegen aan Boxbuilder, of een bestaande vorm uitbreiden met een nieuwe aansluiting. Maat "groot".
---

1. Schrijf een plan met fasen. Leg het met ten hoogste vijf vragen voor.
2. Lees `docs/0.9.9/aansluitingen.md` en de `CLAUDE.md` van een bestaande vorm. De zwenkdoos is het beste voorbeeld.
3. Zet de regels in het regelboek (hoofdstuk 27) en draai `node scripts/regels-index.ts`.
4. Zet de basis in het type (`kern/modulair/boom.ts`), het bestand (`kern/bestand.ts`) en de tabel (`kern/modulair/basis.ts`).
5. Maak `src/boxbuilder/vormen/<naam>/`: `index.ts` (licht), `regels.ts`, `aansluiting.ts`, `handleiding.ts`, `voorbeelden.ts`, `paneel.svelte`, `CLAUDE.md`.
6. Meld de vorm aan in de registers: `kern/contract/vormen.ts`, `vormen-regels.ts`, `vormen-handleiding.ts` en `ui/studio/vormpanelen.ts`. `index.ts` importeert nooit `regels.ts` (anders een kring).
7. Past een aansluiting niet? Voeg een optionele functie toe aan `kern/contract/vorm.ts`. Schrijf geen vertakking op de naam van de vorm in de gedeelde code: `tests/structuur.test.ts` wordt dan rood.
8. Na elke commit:
   ```bash
   npm run meetlat:klein
   ```
   Elke andere doos blijft gelijk.
9. Zet de tests in `tests/vormen/<naam>/`, voeg de vorm toe aan `scripts/kaart.ts` en draai `node scripts/kaart.ts`.
10. Draai `npm run controle:volledig` en werk de basislijn bij met de procedure `meetlat`.
