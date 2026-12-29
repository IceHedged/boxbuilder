---
name: kleine-toevoeging
description: Eén onderdeel van Bound verbeteren of uitbreiden zonder nieuwe regel in het regelboek (maat "klein"). Gebruik dit bij een fout, een open punt of een kleine wens.
---

1. Zoek het onderdeel op in `docs/kaart.md`. Lees alleen die bronbestanden, en van het regelboek alleen de regelnummers uit `docs/regels-index.md`.
2. Schrijf eerst een test die rood is. Een test toetst de app, niet een document.
3. Maak de wijziging. Zet de verwijzing naar de regel in de code.
4. Draai de controle van het onderdeel:
   ```bash
   npm run controle -- zwenk
   ```
5. Is de meetlat anders? Kijk welk ontwerp en welke pagina. Bedoeld: volg de procedure `meetlat`. Niet bedoeld: herstel de wijziging.
6. Draai `npm run controle:snel`. Haal een opgelost punt uit `docs/open.md`.
7. Rapport: ten hoogste 15 regels.
