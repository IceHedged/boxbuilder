# Mockup 0.8.5 – modulaire dozen

Open `index.html` in een browser (three.js komt van een CDN). Hoort bij `docs/Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten.md`, hoofdstuk 11.

| Bestand | Inhoud |
| --- | --- |
| `index.html` | De pagina. Stijl, lettertype en iconen komen uit `../ui-mockup-boxbuilder/` (mockup van 0.8.4). |
| `cellen.js` | Proefmodel: basisdoos › rijen › vakken › niveaus › module → blokken. Pasregels van het plan (5.4). Geen DOM. `pasToe()` = een gereedschap op een cel, met reden en remedie als het niet kan. |
| `drie.js` | Blokken naar three.js; bewegingen (open en dicht, uit elkaar) als groepen. |
| `mod.js` | De Studio, de vensters, de 11 schermen, de 4 voorbeeldpagina's van de export. |
| `iconen-085.js` | De 7 iconen van de gebruiker (`img/icons/0.8.5/`), omgezet naar het raster van 24 met standaardpijlen. |
| `mod.css` | Alleen wat de modulaire doos toevoegt. |

Schermen (ronde 2, 6 dec): 1 Niveau · 2 Bak, schotten, bak in bak · 3 Lade door elke wand · 4 Klep, deurtje, dicht · 5 Opbouw en volgorde · 6 Magneetdoos met lade · 7 Gevouwen inzet · 8 Toren (later) · 9 Export · 10 Hoofdmenu · 11 Functies en iconen.

Het rekenmodel is een proef, niet de kern. De mockup toont geen bekleding.

De exportpagina's (scherm 9) worden getekend met de dieptebuffer van three.js en hebben een eigen beeldcontrole (tabel onderaan de pagina).
