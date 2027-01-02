# Mockup KaftCraft

Het voorbeeld bij `docs/Bound – plan 0.9.17 KaftCraft.md`. Dit is geen code van de app.

**Openen:** open `index.html` in een browser. Er is geen server en geen internet nodig. In de console: `KAFT.S` is de staat, `KAFT.m` zijn de maten, `KAFT.zet({...})` wijzigt de staat.

| Bestand | Inhoud |
| --- | --- |
| `app.js` | scherm, staat (`STD`), teksten (`TXT`), menu, penseel, reliëf, keuzemenu |
| `omslag.js`, `boek.js`, `draad.js`, `kadogire.js` | het boek: maten en 3D |
| `doos.js` | de doos in 3D |
| `stukken.js`, `uitvoer.js` | borden, uitslagen, snijplan, exportscherm |
| `toneel.js`, `lade.js` | camera en licht; papier en garen |
| `bron/*.ts` | de aansluiting op de kern van Bound; `relief.ts` met test is klaar om over te nemen (`bron/LEESMIJ.md`) |
| `bron/bouw.mjs` | maakt de bundels `kern-*.js` opnieuw |
| `bron/referentie.mjs` | maakt `referentie.json` en de beelden opnieuw |
| `referentie.json` | de maten van de mockup: 8 formaten, 96 ontwerpen, 8 dozen. De tests van de app vergelijken daarmee. |
| `beelden/` | acht schermafdrukken |
| `kern-*.js`, `iconen.js`, `logo.js`, `libron.css`, `drie/` | gemaakt of van anderen: niet lezen, niet overnemen |
| `garen_scan.py` | maakt een garenlade uit scans van garen |

**Proefmateriaal.** Deze repo is openbaar. Daarom zijn de papieren zelf getekend, zijn de patronen die van `tests/stab/referentie/patronen/`, en is de voorbeeldvorm een maan. De mockup van de gebruiker heeft zijn eigen papier en patronen. De werking is gelijk.

**Borden in `referentie.json`:** `[code, naam, dikte, breedte, hoogte]`. **Delen:** `[code, naam, breedte, hoogte]`. **Keten:** `[naam, begin, eind]` vanaf de rug. **Karton:** `[code, lengte, breedte, aantal]`.
