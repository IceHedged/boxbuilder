---
name: nieuwe-module
description: Een nieuwe module voor de modulaire doos van Boxbuilder bouwen (zoals lade, klep, inzet of plateau). Maat "middel".
---

1. Schrijf een plan van één bladzijde: wat de module doet, haar maten, wat zij weigert. Leg het met ten hoogste vijf vragen voor.
2. Zet de regels in het regelboek (hoofdstuk 27) en draai `node scripts/regels-index.ts`.
3. Schrijf het contract in `src/boxbuilder/kern/modulair/soorten.ts` (type in `contract.ts`): voorbeelden, begrippen, teksten, meldingen, tests. Meld de module aan in `register.ts` met de status `proef`.
4. Bouw in deze volgorde: `kern/modulair/module/<naam>.ts`, het veld in `boom.ts` en `bestand.ts` (optioneel, zodat oude bestanden blijven werken), het gereedschap, de stappen, de beelden, het paneel. Na elke stap een commit en:
   ```bash
   npm run meetlat:klein
   ```
   Een doos zonder de module blijft gelijk.
5. Zet de tests in `tests/modules/<naam>/`. Voeg de module toe aan `scripts/kaart.ts` en draai `node scripts/kaart.ts`.
6. Voeg voorbeelden toe aan de matrix. Zet de status op `vrij` als de matrix nul fouten geeft.
7. Draai `npm run controle:volledig` en werk de basislijn bij met de procedure `meetlat`.
