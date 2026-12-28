# Proef van het omzetten (OZ1–OZ3, EK4): blijven de maten en de stuklijst gelijk?

25 december 2026. Stap B (4) van ronde 0.9.6 (versie 0.9.7); voorbereiding voor STOP 1. Stap C3 begint met de twee bestanden van de bijlage.

Gemeten in de werkmap met de code van 0.9.6 (`.claude/worktrees/wf_f9d1934b-8a8-2`). Elk getal komt uit de proeftest `tests/proef-omzetten.zwaar.test.ts` (uitvoer: `docs/0.9.7/stap-b/proef-omzetten.json`) of uit een genoemde regel in de code. Paden zonder map zijn `src/boxbuilder/kern/`.

## 1. Uitkomst in het kort

| Vraag | Uitkomst |
| --- | --- |
| Buitenmaat, afgeleide maten en de hele stuklijst gelijk vóór en na `zetOm` | **51 van 51 gevallen: ja** (11 bestanden, 5 kaarten, 35 eigen gevallen) |
| Ook gelijk aan de vastgelegde "voor"-stand van 0.9.6 (`tests/fixtures/0.9.7/uitvoer-096.json`) | 16 van 16 (de 11 bestanden en de 5 kaarten): ja |
| Steekproef, vaste seed 97: 60 willekeurige ontwerpen per template | maten gelijk 180 van 180; stuklijst gelijk 180 van 180 |
| `schrijfOntwerp` → `leesOntwerp` geeft hetzelfde ontwerp | 51 van 51 gevallen, zonder waarschuwing; steekproef 180 van 180 |
| De stappenlijst (aantal, id, soort, fase, kop, uitleg) | gelijk in 51 van 51 gevallen; steekproef 180 van 180 |
| De meldingen | anders in 2 van 51 gevallen: alleen meldingen erbij (`kader-vak`, bij de toren `toren-kader-breedte`), geen melding weg. Steekproef: 165 van 180 gelijk, 15 met alleen zulke meldingen erbij |
| De invarianten INV1 … INV7 | in alle 51 gevallen hetzelfde aantal vóór en na |
| Tellende beeldfouten na het omzetten (`proefNieuw`) | de 5 kaarten: **1** (Pennenbak, BC12); Vakkenbak, Scharnierdoos en beide Bakkentorens 0. Alle 51 gevallen: 17 in 5 gevallen (hoofdstuk 5) |
| Ligt een verschil aan `zetOm`? | Nee. Elk gemeten verschil komt uit de modulaire motor of uit de herziene beelden (hoofdstuk 6). `zetOm` is in deze sessie niet gewijzigd. |

De proef draait groen: 59 tests in 12,4 s (beeldproef op de 5 kaarten) en 105 tests in 100,6 s (beeldproef op alle 51 gevallen, `PROEF_BEELD=alles`). `npm run check`: 0 fouten in 1711 bestanden. `tests/h27-097-bestanden.test.ts`: 20 tests groen.

## 2. Wat de proef vergelijkt

- **Maten en stuklijst** uit `referentieLicht` (`scripts/referenties.ts:126-162`): `buitenmaat`, `afgeleid`, en de stuklijst met `karton`, `vrij`, `papier` (per soort: status, aantal vellen, rol, minimale velmaat, vlakken, en elk deel met laag, methode, naam, b en h), `linnen`, `scharnieren`, `band`, `hulpmiddelen` en `sluiting`. De test eist letterlijke gelijkheid (`toEqual`).
- **Gemeten, niet geëist:** de meldingen (template, stuklijst, papier), de stappenlijst, de invarianten (geëist: niet anders dan ervoor), en met `proefNieuw` (`tests/helpers/composities.ts:1684`) de tellende en bekende beeldfouten.
- **Heen en terug:** `leesOntwerp(schrijfOntwerp(zetOm(o)))` is gelijk aan `zetOm(o)`.
- **EK4:** een ontwerp met `modus: "vrij"` geeft `zetOm` ongewijzigd terug (hetzelfde object); een ontwerp van O5 en een al omgezet ontwerp ook.

## 3. Per geval: maten en stuklijst

"Stappen" = aantal vóór / na. "Meldingen" = aantal vóór / na. "Heen en terug" = het bestand schrijven en lezen geeft hetzelfde ontwerp.

| Nr. | Geval | Template | Buitenmaat (l × b × h) | Maten gelijk | Stuklijst gelijk | Stappen | Stappen gelijk | Meldingen | Erbij | Weg | Heen en terug |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.4/bakkentoren-buitenBinnen.boxbuilder | bakkentoren | 122 × 122 × 160 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 2 | 0.4/bakkentoren-linnenBinnen.boxbuilder | bakkentoren | 122 × 122 × 160 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 3 | 0.4/bakkentoren.boxbuilder | bakkentoren | 122 × 122 × 160 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 4 | 0.4/o1-buitenBinnen.boxbuilder | o1 | 229 × 154 × 37 | ja | ja | 7 / 7 | ja | 0 / 0 | – | – | ja |
| 5 | 0.4/o1.boxbuilder | o1 | 229 × 154 × 37 | ja | ja | 7 / 7 | ja | 0 / 0 | – | – | ja |
| 6 | 0.4/o2-buitenBinnen.boxbuilder | o2 | 145,5 × 102 × 30,5 | ja | ja | 12 / 12 | ja | 1 / 1 | – | – | ja |
| 7 | 0.4/o2-en-eigen.boxbuilder | o2 | 145,5 × 102 × 30,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 8 | 0.4/o2-linnenBinnen.boxbuilder | o2 | 145,5 × 102 × 30,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 9 | 0.4/o2.boxbuilder | o2 | 145,5 × 102 × 30,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 10 | 0.8/bakkentoren-3-lagen-bak1-sier2.boxbuilder | bakkentoren | 122 × 122 × 160 | ja | ja | 17 / 17 | ja | 0 / 0 | – | – | ja |
| 11 | 0.8/scharnierdoos-li150.boxbuilder | o2 | 160,5 × 102 × 30,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 12 | kaart:o1 | o1 | 229 × 154 × 37 | ja | ja | 7 / 7 | ja | 0 / 0 | – | – | ja |
| 13 | kaart:o1:pennenbak | o1 | 124 × 50 × 74 | ja | ja | 7 / 7 | ja | 0 / 0 | – | – | ja |
| 14 | kaart:o2 | o2 | 145,5 × 102 × 30,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 15 | kaart:bakkentoren | bakkentoren | 122 × 122 × 160 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 16 | kaart:bakkentoren:d5 | bakkentoren | 134,5 × 134,5 × 127 | ja | ja | 17 / 17 | ja | 0 / 0 | – | – | ja |
| 17 | extra:o1 met deksel | o1 | 234,5 × 159,5 × 39 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 18 | extra:o1 met deksel, hd vastgezet 25 | o1 | 234,5 × 159,5 × 39 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 19 | extra:o1 met deksel, vakindeling breedte 2 + 1 met vastMm | o1 | 234,5 × 159,5 × 39 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 20 | extra:o1 kruis 2 x 2 | o1 | 229 × 154 × 37 | ja | ja | 7 / 7 | ja | 0 / 0 | – | – | ja |
| 21 | extra:o1 een vak | o1 | 229 × 154 × 37 | ja | ja | 5 / 5 | ja | 0 / 0 | – | – | ja |
| 22 | extra:o1 zonder segmenten (standaard 3 + 3) | o1 | 229 × 154 × 37 | ja | ja | 7 / 7 | ja | 0 / 0 | – | – | ja |
| 23 | extra:o1 klein 60 x 40 x 20 | o1 | 64 × 44 × 22 | ja | ja | 7 / 7 | ja | 6 / 12 | kader-vak × 6 | – | ja |
| 24 | extra:o1 groot 600 x 400 x 120, t 3 | o1 | 606 × 406 × 123 | ja | ja | 7 / 7 | ja | 0 / 0 | – | – | ja |
| 25 | extra:o1 kruis niet regelmatig (2 + 3) | o1 | 229 × 154 × 37 | ja | ja | 7 / 7 | ja | 1 / 1 | – | – | ja |
| 26 | extra:o1 hs vastgezet 20 | o1 | 229 × 154 × 37 | ja | ja | 7 / 7 | ja | 0 / 0 | – | – | ja |
| 27 | extra:o1 met deksel, papier per vlak | o1 | 234,5 × 159,5 × 39 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 28 | extra:o2 met sluiting pen en lus | o2 | 145,5 × 102 × 30,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 29 | extra:o2 240 x 150 x 100, t 3, uk en g vastgezet | o2 | 258,5 × 165,5 × 109,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 30 | extra:o2 kruis 2 x 2 | o2 | 250,5 × 159,5 × 106,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 31 | extra:o2 zonder segmenten (standaard 2 vakken) | o2 | 145,5 × 102 × 30,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 32 | extra:o2 klein 70 x 50 x 15 | o2 | 80,5 × 59,5 × 21,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 33 | extra:o2 groot 400 x 300 x 120 | o2 | 410,5 × 309,5 × 126,5 | ja | ja | 11 / 11 | ja | 0 / 0 | – | – | ja |
| 34 | extra:o2 hs vastgezet 30 (te hoog) | o2 | 145,5 × 102 × 30,5 | ja | ja | 11 / 11 | ja | 2 / 2 | – | – | ja |
| 35 | extra:o2 papier per vlak | o2 | 145,5 × 102 × 30,5 | ja | ja | 12 / 12 | ja | 1 / 1 | – | – | ja |
| 36 | extra:toren 2 lagen | bakkentoren | 122 × 122 × 160 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 37 | extra:toren 5 lagen, vakken per laag | bakkentoren | 122 × 122 × 160 | ja | ja | 16 / 16 | ja | 0 / 0 | – | – | ja |
| 38 | extra:toren 12 lagen, H 400 | bakkentoren | 122 × 122 × 400 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 39 | extra:toren n 15 (boven de grens), H 400 | bakkentoren | 122 × 122 × 400 | ja | ja | 14 / 14 | ja | 1 / 1 | – | – | ja |
| 40 | extra:toren 3 lagen met een vakindeling voor laag 5 (boven n) | bakkentoren | 122 × 122 × 160 | ja | ja | 16 / 16 | ja | 0 / 0 | – | – | ja |
| 41 | extra:toren met dak en sluiting 2 pennen, penlengte 25 | bakkentoren | 122 × 122 × 160 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 42 | extra:toren met dak, sluiting 0 (geen) | bakkentoren | 122 × 122 × 160 | ja | ja | 13 / 13 | ja | 0 / 0 | – | – | ja |
| 43 | extra:toren d5 met 5 lagen | bakkentoren | 134,5 × 134,5 × 316 | ja | ja | 17 / 17 | ja | 0 / 0 | – | – | ja |
| 44 | extra:toren d5 met vakken in bak 2 | bakkentoren | 134,5 × 134,5 × 127 | ja | ja | 19 / 19 | ja | 0 / 0 | – | – | ja |
| 45 | extra:toren klein 80 x 80, H 100, n 3 | bakkentoren | 85 × 85 × 100 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 46 | extra:toren groot 200 x 160, H 300, n 6, t 3 | bakkentoren | 207 × 167 × 300 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 47 | extra:toren scharnierhoek voor, helft 2 omgewisseld, vast 1, hb 40, c v j | bakkentoren | 123 × 123 × 214 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 48 | extra:toren hs vastgezet 15 in laag 2 met 2 vakken | bakkentoren | 122 × 122 × 160 | ja | ja | 16 / 16 | ja | 0 / 0 | – | – | ja |
| 49 | extra:toren klein 60 x 60 met 3 + 3 vakken in bak 1 en 2 (vak te klein) | bakkentoren | 65 × 65 × 160 | ja | ja | 16 / 16 | ja | 12 / 24 | toren-kader-breedte × 12 | – | ja |
| 50 | extra:toren papier per vlak | bakkentoren | 122 × 122 × 160 | ja | ja | 14 / 14 | ja | 0 / 0 | – | – | ja |
| 51 | extra:toren bakken apart, papier per bak | bakkentoren | 122 × 122 × 160 | ja | ja | 17 / 17 | ja | 0 / 0 | – | – | ja |

De eerste 11 regels zijn de bestanden uit `tests/fixtures/`, de volgende 5 de kaarten, de rest de eigen gevallen. De gevraagde eigen gevallen zitten erin: O1 met deksel (ook met hd vastgezet); O1 met een andere vakindeling met deksel; O2 met pen en lus; O2 met andere maten en dikte; de toren met 2, 5 en 12 lagen, met vakken per laag, met dak, met een sluiting; klein en groot; papier per vlak. Erbij: de standaard-vakindeling zonder `segmenten` (O1 3 + 3, O2 2 vakken), een vastgezette hs, kruis (regelmatig en niet), n boven de grens, een laag boven n, een omgewisselde helft met de scharnierhoek voor, en `bakkenApart`.

### 3.1 De stuklijst per onderdeel

In alle 51 gevallen is elk van de acht onderdelen gelijk: karton, vrij, papier, linnen, scharnieren, band, hulpmiddelen, sluiting (het veld `gelijk.stuklijst` per geval in de JSON).

### 3.2 Wat `zetOm` verhuist (gezien in de uitvoer)

| Geval | Wat er na het omzetten staat |
| --- | --- |
| kaart:o1 | `modulair.basis` bak; `deksel` False; rompen: geen; `segmenten` na: geen; parameter `deksel` na: weg |
| extra:o1 met deksel | `modulair.basis` bak; `deksel` True; rompen: geen; `segmenten` na: geen; parameter `deksel` na: weg |
| extra:o1 hs vastgezet 20 | `modulair.basis` bak; `deksel` False; rompen: geen; `segmenten` na: bak (schotHoogte); parameter `deksel` na: weg |
| kaart:o2 | `modulair.basis` scharnier; `deksel` False; rompen: geen; `segmenten` na: geen; parameter `deksel` na: weg |
| extra:toren 5 lagen, vakken per laag | `modulair.basis` toren; `deksel` False; rompen: laag3, laag4; `segmenten` na: geen; parameter `deksel` na: weg |
| extra:toren 3 lagen met een vakindeling voor laag 5 (boven n) | `modulair.basis` toren; `deksel` False; rompen: laag2; `segmenten` na: laag5 (vakindeling); parameter `deksel` na: weg |
| extra:toren hs vastgezet 15 in laag 2 met 2 vakken | `modulair.basis` toren; `deksel` False; rompen: laag2; `segmenten` na: laag2 (schotHoogte); parameter `deksel` na: weg |
| kaart:bakkentoren:d5 | `modulair.basis` toren; `deksel` False; rompen: geen; `segmenten` na: geen; parameter `deksel` na: weg |

## 4. Wat wel verschilt: meldingen en stappen

### 4.1 Meldingen

| Geval | Vóór | Na | Erbij | Weg |
| --- | --- | --- | --- | --- |
| 0.4/o2-buitenBinnen.boxbuilder | scharnier-niet-linnen × 1 | scharnier-niet-linnen × 1 | – | – |
| extra:o1 klein 60 x 40 x 20 | vak-te-klein × 6 | vak-te-klein × 6, kader-vak × 6 | kader-vak × 6 | – |
| extra:o1 kruis niet regelmatig (2 + 3) | kruis-niet-regelmatig × 1 | kruis-niet-regelmatig × 1 | – | – |
| extra:o2 hs vastgezet 30 (te hoog) | schot-te-hoog × 1, schot-raakt-deksel × 1 | schot-te-hoog × 1, schot-raakt-deksel × 1 | – | – |
| extra:o2 papier per vlak | scharnier-niet-linnen × 1 | scharnier-niet-linnen × 1 | – | – |
| extra:toren n 15 (boven de grens), H 400 | lagen-grens × 1 | lagen-grens × 1 | – | – |
| extra:toren klein 60 x 60 met 3 + 3 vakken in bak 1 en 2 (vak te klein) | vak-te-klein × 12 | vak-te-klein × 12, toren-kader-breedte × 12 | toren-kader-breedte × 12 | – |

Steekproef (seed 97, 60 ontwerpen per template):

| Template | Meldingen gelijk | Alleen `kader-vak` erbij | Anders | `vak-te-klein` vóór | `kader-vak` na | Ontwerpen met `vak-te-klein` |
| --- | --- | --- | --- | --- | --- | --- |
| o1 | 53 | 7 | 0 | 36 | 36 | 7 |
| o2 | 56 | 4 | 0 | 18 | 18 | 4 |
| bakkentoren | 56 | 0 | 4 (alleen `toren-kader-breedte` erbij: 16 regels; niets weg) | 16 | 0 | 4 |

- Bij O1 en O2 komt er per te smal vak precies één `kader-vak` bij: 36 tegen 36 en 18 tegen 18; in geen ontwerp verschilt het aantal. Daarmee is het open punt van de invoertabel (hoofdstuk 11: "toetsen `kader-vak` en `vak-te-klein` op dezelfde maat?") voor deze 120 ontwerpen en de eigen gevallen bevestigd.
- Bij de toren heet de extra melding **`toren-kader-breedte`**, niet `kader-vak` (`modulair/bouw.ts:297`; tekst `src/i18n/nl.json:3862`). De invoertabel (4.2 nr. 1) noemt voor de toren `kader-vak`: dat klopt niet met de meting. Het aantal is wel gelijk: 16 keer `vak-te-klein` vóór, 16 regels `toren-kader-breedte` erbij, in dezelfde 4 ontwerpen.
- Geen enkele melding verdwijnt. Geen grens wordt ruimer (G16).

### 4.2 Stappen

De stappenlijst is in alle 51 gevallen en in de 180 ontwerpen van de steekproef gelijk: hetzelfde aantal, dezelfde koppen, dezelfde uitleg, hetzelfde id, dezelfde soort en fase. Voor de 5 kaarten is ook de hele stap van `handleidingStappen` (alle velden) vergeleken met een losse meting: 0 stappen anders (7/7, 7/7, 11/11, 14/14, 17/17).

Wat anders is, zit in de **beelden** per stap (hoofdstuk 5), niet in de stappenlijst.

## 5. De beelden na het omzetten

Een omgezet ontwerp is modulair en krijgt dus de herziene beelden (`herzien.ts:8-9`). `proefNieuw` is gedraaid op het ontwerp vóór (met het id van de kaart, zodat haar bekende lijsten gelden) en na (met een id dat in geen lijst staat: alleen de bekende fouten in een bekleedstap gelden, `tests/helpers/composities.ts:1712-1717`).

### 5.1 De 5 kaarten

| Kaart | Tellend vóór | Bekend vóór | **Tellend na** | Bekend na | Beelden vóór / na | Beelden anders (zin / soort / camera / delen) |
| --- | --- | --- | --- | --- | --- | --- |
| kaart:o1 | 0 | BC2b 9 | **0** | BC2b 9 | 28 / 28 | 0 / 0 / 0 / 2 |
| kaart:o1:pennenbak | BC2b 1 | BC2b 7, BC3x 1 | **BC12 1** | BC2b 6, BC3x 1 | 25 / 24 | 16 / 10 / 1 / 11 |
| kaart:o2 | 0 | BC2b 5, BC3x 1 | **0** | BC2b 5, BC3x 1 | 45 / 45 | 0 / 0 / 0 / 2 |
| kaart:bakkentoren | BC2b 1 | BC2b 14, BC3x 7, BC2c 2 | **0** | BC2b 15, BC3x 8 | 72 / 74 | 48 / 26 / 17 / 43 |
| kaart:bakkentoren:d5 | 0 | BC2b 19, BC3x 1 | **0** | BC2b 19, BC3x 1 | 68 / 68 | 2 / 1 / 0 / 1 |

"Beelden anders" vergelijkt beeld voor beeld op volgorde. Komt er een beeld bij of gaat er een weg, dan schuift alles daarna op: het getal is dan een bovengrens, geen telling van echt andere beelden.

- **Pennenbak: 1 tellende fout na het omzetten.** `BC12`, "beeld 6a: maat wand (39,6) niet in de zin". Oorzaak in hoofdstuk 6, nr. 3.
- Vakkenbak en Scharnierdoos: geen zin, soort of camera anders; alleen de delen van 2 beelden. Welke delen: niet per beeld nagezocht. Bij de Pennenbak gezien: beeld 6b (aandrukken) heeft vóór `geest: ["B2"]`, na niet.
- Bakkentoren: 72 beelden worden 74; de tellende BC2b van vóór (beeld 7c) is weg.
- Bakkentoren D5: 2 zinnen anders in stap 16: "Schuif het deksel in vak 1." wordt "Zet het deksel op de toren."; "Schuif het deksel helemaal in vak 1." wordt "Controleer of het deksel past: het schuift er zonder kracht op en af."

### 5.2 Alle 51 gevallen

Tellende beeldfouten in totaal: vóór 48 (in 28 gevallen), na 17 (in 5 gevallen). Bekend: vóór 713, na 741. BC2c na: 0 in alle gevallen. Het beeldmodel zelf meldt in geen geval een fout (vóór en na).

De gevallen met een tellende fout ná het omzetten:

| Geval | Tellend vóór | Tellend na | Voorbeeld na |
| --- | --- | --- | --- |
| 0.4/o2-buitenBinnen.boxbuilder | BC10 2, BC2b 4 | BC10 2, BC2b 4 | BC10: beeld 8a: 4 blokken weg (K1-K2.buiten:K1, K1-K2.buiten:K2, K2-K3.buiten:K2, K2-K3.buiten:K3); BC2b: beeld 7a: 8 % zichtbaar als de geest afdekt |
| kaart:o1:pennenbak | BC2b 1 | BC12 1 | BC12: beeld 6a: maat wand (39,6) niet in de zin |
| extra:o2 hs vastgezet 30 (te hoog) | INV5 1, INV6 1 | INV5 1, INV6 1 | INV5: scharnier K3: K3 en SK1 botsen bij 1°; INV6: hoogte: de blokken meten 34,2, de buitenmaat is 30,5 |
| extra:o2 papier per vlak | BC10 2, BC2b 4 | BC10 2, BC2b 4 | BC10: beeld 8a: 4 blokken weg (K1-K2.buiten:K1, K1-K2.buiten:K2, K2-K3.buiten:K2, K2-K3.buiten:K3); BC2b: beeld 7a: 8 % zichtbaar als de geest afdekt |
| extra:toren klein 60 x 60 met 3 + 3 vakken in bak 1 en 2 (vak te klein) | BC2b 2, BC23 1, BC34 1 | BC23 1, BC34 1 | BC23: beeld 13b: plaatsen zonder pijl en zonder richtlijnen; BC34: stap 13 (schotten.bak.skelet), beeld 13b: SK1, SK2, SK3, SK4 raakt niets en wordt klaargelegd |

De gevallen met een tellende fout vóór en geen erna:

| Geval | Tellend vóór | Bekend vóór | Bekend na |
| --- | --- | --- | --- |
| 0.4/bakkentoren-buitenBinnen.boxbuilder | BC2b 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| 0.4/bakkentoren-linnenBinnen.boxbuilder | BC2b 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| 0.4/bakkentoren.boxbuilder | BC2b 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| 0.8/bakkentoren-3-lagen-bak1-sier2.boxbuilder | BC2b 1, BC37 1 | BC2b 19, BC3x 7 | BC2b 20, BC3x 8 |
| kaart:bakkentoren | BC2b 1 | BC2b 14, BC3x 7, BC2c 2 | BC2b 15, BC3x 8 |
| extra:o1 met deksel | BC23 1 | BC2b 13 | BC2b 13 |
| extra:o1 met deksel, hd vastgezet 25 | BC23 1 | BC2b 16 | BC2b 16 |
| extra:o1 met deksel, vakindeling breedte 2 + 1 met vastMm | BC23 1 | BC2b 13 | BC2b 13 |
| extra:o1 met deksel, papier per vlak | BC23 1 | BC2b 13 | BC2b 13 |
| extra:o2 kruis 2 x 2 | BC2b 1 | BC2b 8, BC3x 1 | BC2b 8, BC3x 1 |
| extra:toren 2 lagen | BC2b 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| extra:toren 5 lagen, vakken per laag | BC2b 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| extra:toren 12 lagen, H 400 | BC2b 1 | BC2b 17, BC3x 2 | BC2b 20, BC3x 2 |
| extra:toren n 15 (boven de grens), H 400 | BC2b 1 | BC2b 17, BC3x 2 | BC2b 20, BC3x 2 |
| extra:toren 3 lagen met een vakindeling voor laag 5 (boven n) | BC2b 1, BC37 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| extra:toren met dak en sluiting 2 pennen, penlengte 25 | BC2b 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| extra:toren d5 met 5 lagen | BC19 1 | BC2b 19, BC3x 4 | BC2b 21, BC3x 2 |
| extra:toren klein 80 x 80, H 100, n 3 | BC2b 1, BC37 1 | BC2b 18, BC3x 6 | BC2b 18, BC3x 6 |
| extra:toren groot 200 x 160, H 300, n 6, t 3 | BC4 3, BC2b 1 | BC2b 19, BC3x 5 | BC2b 19, BC3x 5 |
| extra:toren scharnierhoek voor, helft 2 omgewisseld, vast 1, hb 40, c v j | BC2b 1 | BC2b 17, BC3x 3 | BC2b 15, BC3x 2 |
| extra:toren hs vastgezet 15 in laag 2 met 2 vakken | BC2b 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| extra:toren papier per vlak | BC2b 1 | BC2b 14, BC3x 7 | BC2b 15, BC3x 8 |
| extra:toren bakken apart, papier per bak | BC2b 1 | BC2b 19, BC3x 7 | BC2b 20, BC3x 8 |

Let op bij "vóór": de oude kaarten staan in de matrix met hun eigen nullijn; `proefNieuw` op een oud ontwerp dat geen kaart is (de bestanden en de eigen gevallen) kent die lijsten niet. De kolom "vóór" is daar een vergelijking, geen oordeel.

## 6. De oorzaak van elk verschil

| Nr. | Verschil | Ligt aan | Oorzaak (pad:regel) |
| --- | --- | --- | --- |
| 1 | Extra melding `kader-vak` bij O1 en O2 met een vak smaller dan vmin | de modulaire basis (echt verschil) | De modulaire doos toetst de kaders zelf: `modulair/kaders.ts:96` (MA8 b), gemeld in `modulair/bouw.ts:367`. De oude template meldt daarnaast `vak-te-klein` zoals voorheen. Voorspeld in de invoertabel (4.2 nr. 1; vraag 6). |
| 2 | Extra melding `toren-kader-breedte` per te smal vak in een bak van de toren | de modulaire basis (echt verschil) | `modulair/bouw.ts:294-297`: de kaders per bak; de code krijgt bij de toren een eigen naam. De invoertabel noemt hier `kader-vak`: te verbeteren. |
| 3 | Pennenbak: `BC12` in beeld 6a ("Zet de schotten in de bak.") | de herziene beelden (echt verschil; een gebrek in het recept) | Met `herzien` krijgt het beeld "schotten plaatsen" de maat tot de wand als het schot niet in het midden staat: `instructie/samenvoegen.ts:375-381` (V43) met `wandMaat` (`:565-586`, naam "wand"). De zin van dat beeld noemt die maat niet; BC12 eist dat (`instructie/controle.ts:422-426`). De Pennenbak heeft een vak met `vastMm: 78`: het schot staat 39,6 mm van de dichtste wand. Geen ander geval van de proef geeft deze fout (ook niet "O1 met deksel, vakindeling met vastMm 40"). Herstel hoort bij stap C/E (de zin noemt de maat), niet bij `zetOm`. |
| 4 | Andere beelden (zinnen, soort, camera, delen), een ander aantal beelden bij de toren | de herziene beelden (bedoeld, OZ3) | `herzien.ts:8-9`: `herzien` geldt voor `modulair`, niet voor `o1`, `o2`, `bakkentoren`. |
| 5 | O2 met sierpapier op de kast (`o2-buitenBinnen.boxbuilder` en "o2 papier per vlak"): BC10 2 en BC2b 4, vóór en na gelijk | geen verschil door het omzetten | Dezelfde bevindingen vóór en na; zij staan na het omzetten niet in een bekende lijst. **Voor de matrix van stap E:** een omgezette Scharnierdoos met sierpapier op de kast telt 6 fouten. Oorzaak in het recept: niet gezocht. |
| 6 | "o2 hs vastgezet 30 (te hoog)": INV5 1 en INV6 1, vóór en na gelijk | geen verschil door het omzetten | Het ontwerp is met opzet fout (hs boven Hi − p; de melding `schot-raakt-deksel` staat er vóór en na). |
| 7 | "toren klein 60 × 60 met 3 + 3 vakken": BC23 1 en BC34 1, vóór en na; vóór ook BC2b 2 | geen verschil door het omzetten | Het ontwerp heeft 12 meldingen `vak-te-klein`, maar dat is niet de oorzaak: dezelfde twee fouten staan vóór en na in twee torens zonder die melding (N49 en N50, hoofdstuk 10.5). Oorzaak in het recept: niet gezocht. |

**Geen geval vroeg een tweede poging:** de gelijkheid van maten en stuklijst lukte overal in één keer.

## 7. Wat `zetOm` doet (de proefversie)

- Plaats: `src/boxbuilder/kern/modulair/zet-om.ts` (93 regels; de invoertabel stelde de naam `omzetten.ts` voor). Twee zuivere functies: `houdtOudeTemplate(o)` en `zetOm(o)`.
- EK4: `modus: "vrij"`, een niet-lege `wijzigingslog` of ten minste één sleutel in `onderdelen`: het object zelf terug.
- O1 en O2: `segmenten.bak.vakindeling` gaat naar `modulair.ruimte.vakindeling`; ontbreekt zij, dan de standaard van de template (O1 3 + 3, O2 2 vakken). De schothoogte blijft in `segmenten.bak`. O1: `parameters.deksel` = 1 wordt `modulair.deksel: true` en de parameter gaat weg (ook als hij 0 is). O2: de parameters blijven zoals zij zijn.
- Toren: laag 1 naar `modulair.ruimte`, laag 2 … n naar `modulair.rompen.laagK`; een laag met één vak krijgt geen romp. n komt uit `torenMaten` (2 … 12). Een laag boven n blijft in `segmenten` (voorstel 4a van de invoertabel): gemeten in "toren 3 lagen met een vakindeling voor laag 5": maten en stuklijst gelijk, geen melding erbij.
- Niet in de proef: het veld `kaart` (vraag 2 van de invoertabel), de aanroep in `leesOntwerp` en in `openTemplate`, een melding bij het openen (vraag 3).

## 8. Niet gemeten

- De notities van een stap in het beeldmodel (de zin over de diagonaal, `instructie/stappen.ts:760`, alleen bij `template === "bakkentoren"`): de proef vergelijkt de stappenlijst en de beelden, niet de notities. Vraag 5 van de invoertabel blijft open.
- De PDF, de tekeningen (uitslag, aftekentekening) en de bediening: niet gedraaid.
- Een bestand in de vrije modus of met eigen onderdelen door de hele keten (PDF, bediening): niet gemeten. Wel gemeten: `zetOm` geeft het ongewijzigd terug bij `modus: "vrij"`, bij een wijzigingslog en bij eigen onderdelen, ook na schrijven en lezen (hoofdstuk 10.3).
- De oorzaak van de bevindingen van nr. 5 en nr. 7 in hoofdstuk 6 (zij bestaan ook vóór het omzetten).
- `npm test` als geheel en de Playwright-tests: niet gedraaid (alleen de proeftest, `tests/h27-097-bestanden.test.ts` en `npm run check`).
- De taal en: in hoofdstuk 3 alleen het bestand `o2-en-eigen.boxbuilder`; de nakijker mat er 5 bij (N31 … N34, N49, hoofdstuk 10.2). De Engelse tekst van de PDF zelf: niet gedraaid.

## 9. Draaien

```
ZWAAR=1 PROEF_UIT=<pad>.json npx vitest run tests/proef-omzetten.zwaar.test.ts
ZWAAR=1 PROEF_BEELD=alles PROEF_UIT=<pad>.json npx vitest run tests/proef-omzetten.zwaar.test.ts
```

De JSON naast dit rapport is de uitvoer van de tweede opdracht: per geval `gelijk`, `meldingen`, `stappen`, `heenTerug`, `invarianten`; `steekproef`; `beeld` (vóór, na en het beeldmodel) voor alle 51 gevallen.

## 10. Aanvulling van de nakijker: 52 eigen lastige gevallen

Een tweede agent heeft dit rapport nagekeken en eigen gevallen gemeten (N1 … N52), in dezelfde werkmap, met een tijdelijke test (bijlage C; na de meting uit de werkmap verwijderd). De uitvoer staat in `proef-omzetten.json` onder `nakijker`. `zetOm` en de proeftest zijn niet gewijzigd.

### 10.1 Wat hier strenger is vergeleken

- **Stuklijst volledig:** de hele uitvoer van `effectieveStuklijst` (alle velden, ook de blokken per deel), niet alleen de velden van `referentieLicht`.
- **Papier volledig:** de hele uitvoer van `berekenPapier` per soort: de keuzes, elk deel, de vellen en de plaats van elk deel op het vel. In de kolom staat (aantal delen / aantal vellen) na het omzetten.
- **Blokken:** alle 3D-blokken van `berekenTemplate` gelijk; de ids van de bekledingsvlakken gelijk.
- **Stappen ruw:** de uitvoer van `handleidingStappen` zelf (de sleutels en waarden van de teksten, dus onafhankelijk van de taal), naast de Nederlandse tekst.
- **De weg van de app:** eerst `leesOntwerp(schrijfOntwerp(o))`, dan `zetOm`: de stuklijst gelijk aan vóór.

### 10.2 De gevallen die worden omgezet (48)

| Nr. | Geval | Buitenmaat | Maten gelijk | Stuklijst volledig gelijk | Papier volledig gelijk (delen / vellen) | Stappen vóór / na, gelijk | Meldingen vóór | Erbij | Heen en terug |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| N1 | o1 deksel = 2 (geen 1: geen deksel) | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N2 | o1 deksel = 0, vastgezet | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N3 | o1 deksel = 1 met status afgeleid | 234,5 × 159,5 × 39 | ja | ja | ja (9 / 0) | 11 / 11 ja | – | – | ja |
| N4 | o1 heel klein 10 x 10 x 5, t 1 | 12 × 12 × 6 | ja | ja | ja (7 / 0) | 7 / 7 ja | vak-te-klein × 6 | kader-vak × 6 | ja |
| N5 | o1 met deksel, hd 1 (te laag) | 234,5 × 159,5 × 39 | ja | ja | ja (9 / 0) | 11 / 11 ja | – | – | ja |
| N6 | o2 uk 0 en g 0 | 139,5 × 99 × 30,5 | ja | ja | ja (7 / 1) | 11 / 11 ja | – | – | ja |
| N7 | o2 met parameter deksel = 1 (O2 leest hem niet) | 145,5 × 102 × 30,5 | ja | ja | ja (7 / 1) | 11 / 11 ja | – | – | ja |
| N8 | toren n 1 (onder de grens) | 122 × 122 × 160 | ja | ja | ja (19 / 1) | 14 / 14 ja | lagen-grens × 1 | – | ja |
| N9 | toren n 2,5 (geen heel getal) | 122 × 122 × 160 | ja | ja | ja (21 / 1) | 14 / 14 ja | – | – | ja |
| N10 | toren n 12 met vakken in laag 12 | 122 × 122 × 400 | ja | ja | ja (39 / 1) | 16 / 16 ja | – | – | ja |
| N11 | toren hb 20 vast (bak te laag) | 122 × 122 × 110 | ja | ja | ja (25 / 1) | 14 / 14 ja | bak-te-laag × 1 | – | ja |
| N12 | o1 vmin 80, vmax 81 (elk vak te klein) | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | vak-te-klein × 6 | kader-vak × 6 | ja |
| N13 | o1 l 0, sk 0, binnenbodem papier, t 4 | 233 × 158 × 39 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N14 | toren n 2 met vakken in laag 3, 12 en 13 | 122 × 122 × 160 | ja | ja | ja (19 / 1) | 14 / 14 ja | – | – | ja |
| N15 | toren n 15 met vakken in laag 13 en 15 | 122 × 122 × 400 | ja | ja | ja (39 / 1) | 14 / 14 ja | lagen-grens × 1 | – | ja |
| N16 | toren d5 n 2 met vakken en hs in laag 3 (boven n) | 134,5 × 134,5 × 127 | ja | ja | ja (13 / 1) | 17 / 17 ja | – | – | ja |
| N17 | toren met een segment 'bak' en 'laag0' (vreemde sleutels) | 122 × 122 × 160 | ja | ja | ja (25 / 1) | 14 / 14 ja | – | – | ja |
| N18 | toren laag 2 met één vak met vastMm | 122 × 122 × 160 | ja | ja | ja (25 / 1) | 14 / 14 ja | – | – | ja |
| N19 | toren laag 1 kruis niet regelmatig, laag 2 kruis 2 x 2 | 122 × 122 × 160 | ja | ja | ja (25 / 1) | 16 / 16 ja | kruis-niet-regelmatig × 1 | – | ja |
| N20 | o1 met deksel, kruis 2 x 2 | 234,5 × 159,5 × 39 | ja | ja | ja (6 / 0) | 11 / 11 ja | – | – | ja |
| N21 | o1 met deksel, kruis 3 x 3 met vastMm in rij en vak | 234,5 × 159,5 × 39 | ja | ja | ja (8 / 0) | 11 / 11 ja | – | – | ja |
| N22 | o1 met deksel, kruis niet regelmatig (1 + 2 + 3), hs 12 | 234,5 × 159,5 × 39 | ja | ja | ja (9 / 0) | 11 / 11 ja | kruis-niet-regelmatig × 1, vak-verhouding × 1 | – | ja |
| N23 | pennenbak met deksel en kruis | 129,5 × 55,5 × 76 | ja | ja | ja (5 / 0) | 11 / 11 ja | – | – | ja |
| N24 | o1 zonder deksel met lagen deksel.buiten en deksel.binnen (p9) | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N25 | o2 met een laag kast.scharnieren (p9) en sierpapier op kast.buiten | 145,5 × 102 × 30,5 | ja | ja | ja (9 / 0) | 12 / 12 ja | scharnier-niet-linnen × 1 | – | ja |
| N26 | toren met lagen schotten, bak3.buiten (zonder bakkenApart) en lade.buiten | 122 × 122 × 160 | ja | ja | ja (25 / 1) | 16 / 16 ja | – | – | ja |
| N27 | toren bakken apart (n 4), daarna n 2: lagen bak3 en bak4 blijven | 122 × 122 × 160 | ja | ja | ja (19 / 1) | 14 / 14 ja | – | – | ja |
| N28 | o1 papier null op bak.buiten, methode en o, f per laag, draai | 229 × 154 × 37 | ja | ja | ja (6 / 0) | 6 / 6 ja | – | – | ja |
| N29 | toren d5: tegenkasjeren en looprichting (karton:A, karton:F) | 134,5 × 134,5 × 127 | ja | ja | ja (13 / 1) | 17 / 17 ja | – | – | ja |
| N30 | o2 looprichting en grijsbord (A4, velrand 5) | 145,5 × 102 × 30,5 | ja | ja | ja (7 / 1) | 11 / 11 ja | – | – | ja |
| N31 | o1 met deksel, taal en, eigen naam | 234,5 × 159,5 × 39 | ja | ja | ja (9 / 0) | 11 / 11 ja | – | – | ja |
| N32 | o2 taal en, kruis 2 x 2 | 250,5 × 159,5 × 106,5 | ja | ja | ja (8 / 1) | 11 / 11 ja | – | – | ja |
| N33 | toren taal en, 3 lagen, vakken, sluiting | 122 × 122 × 160 | ja | ja | ja (21 / 1) | 16 / 16 ja | – | – | ja |
| N34 | toren d5 taal en, naam 'Modulaire doos' | 134,5 × 134,5 × 127 | ja | ja | ja (13 / 1) | 17 / 17 ja | – | – | ja |
| N35 | o1 naam leeg, materiaalprofiel | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N36 | o1 met sluiting pen (O1 leest haar niet) | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N37 | toren d5 met sluiting (alleen bij dak) | 134,5 × 134,5 × 127 | ja | ja | ja (13 / 1) | 17 / 17 ja | – | – | ja |
| N38 | o1 vakindeling met lege lijst rijen | 229 × 154 × 37 | ja | ja | ja (2 / 0) | 5 / 5 ja | – | – | ja |
| N43 | o1 met deksel en instellingen.pas (losseBak 3, schuifbak 3, bovenrand 5) | 234,5 × 159,5 × 39 | ja | ja | ja (9 / 0) | 11 / 11 ja | – | – | ja |
| N44 | toren met instellingen.pas en parameters Li, Wi, Hi, deksel = 1, uk, g | 122 × 122 × 160 | ja | ja | ja (25 / 1) | 14 / 14 ja | – | – | ja |
| N45 | o1 zonder deksel met hd, uk, g, n, Ab, Db, H, bovenkant = 1 | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N46 | o2 met hd, n, Ab, Db, bovenkant en ladesApart, lusjes | 145,5 × 102 × 30,5 | ja | ja | ja (7 / 1) | 11 / 11 ja | – | – | ja |
| N47 | o1 segment bak met alleen schotHoogte 18 (geen vakindeling: standaard 3 + 3) | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N48 | o1 met al een veld modulair (basis toren) in het oude bestand | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |
| N49 | toren n 12, alle 12 lagen met vakken, bakken apart, taal en | 122 × 122 × 420 | ja | ja | ja (39 / 1) | 16 / 16 ja | – | – | ja |
| N50 | toren d5 met vakken in laag 1 en 2 en hs in laag 1 | 134,5 × 134,5 × 127 | ja | ja | ja (13 / 1) | 19 / 19 ja | – | – | ja |
| N52 | o1 met deksel: hd met status afgeleid en waarde 99 | 234,5 × 159,5 × 39 | ja | ja | ja (9 / 0) | 11 / 11 ja | – | – | ja |
| N42 | o1 met onderdelen = {} en wijzigingslog = [] (wordt wel omgezet) | 229 × 154 × 37 | ja | ja | ja (7 / 0) | 7 / 7 ja | – | – | ja |

Uitkomst: maten gelijk 48 van 48; stuklijst volledig gelijk 48 van 48; papier volledig gelijk 48 van 48; blokken gelijk 48 van 48; stappen (ruw en in tekst) gelijk 48 van 48; heen en terug 48 van 48, zonder waarschuwing; invarianten gelijk 48 van 48; de weg van de app gelijk 48 van 48. In geen geval verdwijnt een melding. Meldingen erbij: alleen `kader-vak` in N4 en N12 (6 naast 6 keer `vak-te-klein`).

Wat de gevallen laten zien:

- **De grens (N1 … N13).** `deksel` = 2 of 0 geeft geen deksel, vóór en na; de parameter gaat weg (N1, N2). `deksel` = 1 met de status afgeleid geeft wel een deksel, vóór en na (N3; `templates/o1-vakkenbak.ts:37` leest alleen de waarde). n = 1 wordt 2 en n = 2,5 wordt 3 in beide (N8, N9; `templates/bakkentoren.ts:64-65`). n = 12 met vakken in laag 12 geeft de romp `laag12` (N10).
- **Een laag boven n (N14 … N17).** De vakindeling van laag 3, 12, 13 en 15 blijft in `segmenten` staan en telt niet mee, zoals in de oude template. Het bestand met `segmenten.laag13` en `laag15` leest terug zonder fout en zonder waarschuwing. Vreemde sleutels (`bak`, `laag0` bij de toren) blijven liggen.
- **O1 met deksel en kruis (N20 … N23).** Regelmatig, met `vastMm` in rij en vak, niet regelmatig (de melding `kruis-niet-regelmatig` blijft) en de Pennenbak: alles gelijk.
- **Een papiersleutel die de doos niet heeft (N24 … N28).** Een laag voor `deksel.buiten` zonder deksel, voor `kast.scharnieren`, voor `schotten`, `bak3.buiten` en `lade.buiten` bij de toren, en de lagen `bak3`, `bak4` na het verlagen van n: geen verschil in papier, delen of vellen. De lagen blijven in het bestand staan.
- **Taal en, een eigen naam (N31 … N35, N49).** `taal` en `naam` gaan ongewijzigd mee (ook een lege naam, aanhalingstekens en de naam "Modulaire doos"); de stappen zijn als sleutels gelijk.
- **Velden die alleen de modulaire doos leest (N43 … N46).** `instellingen.pas` en parameters van een andere template (`hd`, `uk`, `g`, `n`, `Ab`, `Li`, `deksel` bij O2 en de toren) in een oud bestand veranderen niets aan maten of stuklijst.
- **N47:** `segmenten.bak` met alleen een schothoogte: de standaard 3 + 3 wordt ingevuld en hs blijft. **N48:** een oud O1-bestand met al een veld `modulair` (basis toren): `zetOm` schrijft er de basis bak overheen.

### 10.3 EK4: de oude template houden

| Nr. | Geval | `houdtOudeTemplate` | `zetOm` geeft het object zelf | Template na | Na schrijven en lezen nog steeds de oude template |
| --- | --- | --- | --- | --- | --- |
| N39 | o1 modus vrij | ja | ja | o1 | ja |
| N40 | o2 met een wijzigingslog (parametrisch) | ja | ja | o2 | ja |
| N41 | toren met onderdelen (één uitzondering) | ja | ja | bakkentoren | ja |

- N39 … N41 worden niet omgezet: maten en stuklijst zijn dus per definitie gelijk (hetzelfde object). De drie bestanden lezen zonder fout.
- N42 (O1 met `onderdelen: {}` en `wijzigingslog: []`) wordt wél omgezet (lege velden tellen niet, invoertabel 3.3) en staat in de tabel van 10.2: alles gelijk.

### 10.4 Eén geval waar vóór en na niet te vergelijken zijn

**N51, een toren zonder de parameter `n`.** In het geheugen: de oude template stopt met een fout (`templates/bakkentoren.ts:64`, "Cannot read properties of undefined"); het omgezette ontwerp rekent wel (122 × 122 × 160), want `metTorenInvoer` vult n = 5 in (`modulair/rompen.ts:26-31`). Als bestand: `leesOntwerp` weigert het (`parameters.n` ontbreekt), dus `zetOm` krijgt zo'n bestand in de app nooit. Geen fout van `zetOm`; de opmerking in `zet-om.ts` ("een bestand zonder Ab, Db of n krijgt daar de standaard") beschrijft een geval dat via een bestand niet voorkomt.

### 10.5 Beeldproef op 9 van deze gevallen (`proefNieuw`)

| Nr. | Tellend vóór | Bekend vóór | **Tellend na** | Bekend na |
| --- | --- | --- | --- | --- |
| N14 | BC2b 1 | BC2b 14, BC3x 7 | **0** | BC2b 15, BC3x 8 |
| N20 | BC23 1 | BC2b 13 | **0** | BC2b 13 |
| N21 | BC23 1 | BC2b 13 | **0** | BC2b 13 |
| N23 | BC2b 1, BC23 1 | BC2b 15, BC3x 2 | **BC12 1** | BC2b 14, BC3x 2 |
| N25 | BC10 2, BC2b 4 | BC2b 7, BC3x 1 | **BC10 2, BC2b 4** | BC2b 7, BC3x 1 |
| N31 | BC23 1 | BC2b 13 | **0** | BC2b 13 |
| N33 | BC2b 1 | BC2b 14, BC3x 7 | **0** | BC2b 15, BC3x 8 |
| N49 | BC2b 1, BC23 1, BC34 1 | BC2b 17, BC3x 2 | **BC23 1, BC34 1** | BC2b 18, BC3x 2 |
| N50 | BC2b 1, BC23 1, BC34 1 | BC2b 19, BC3x 1 | **BC23 1, BC34 1** | BC2b 19, BC3x 1 |

BC2c na: 0 in alle 9.

- **N23 (Pennenbak met deksel en kruis): dezelfde nieuwe fout BC12** als de kaart Pennenbak ("beeld 6a: maat wand (39,6) niet in de zin"). Zij hoort dus bij de vakindeling met `vastMm: 78`, niet bij de kaart alleen.
- **N49 en N50: BC23 1 en BC34 1, vóór en na** ("plaatsen zonder pijl en zonder richtlijnen"; "SK1, SK2 raakt niets en wordt klaargelegd", stap `schotten.bak.skelet`). Deze twee ontwerpen hebben géén melding `vak-te-klein`. De fout van hoofdstuk 6, nr. 7 komt dus niet door de te kleine vakken; zij komt ook voor bij een gewone toren met twee rijen vakken in een bak. Oorzaak in het recept: niet gezocht. Zij staat na het omzetten in geen bekende lijst: **voor de matrix van stap E**.
- N25 bevestigt hoofdstuk 6, nr. 5 (Scharnierdoos met sierpapier op de kast: BC10 2 en BC2b 4, vóór en na).

### 10.6 Wat het nakijken van hoofdstuk 1 … 9 opleverde

- De proef opnieuw gedraaid met `PROEF_BEELD=alles`: 105 tests groen in 95,4 s. De uitvoer is, op de tijden (`ms`) na, gelijk aan `proef-omzetten.json`.
- Elke regel van de tabel in hoofdstuk 3 (template, maten gelijk, stuklijst gelijk, stappen, meldingen, heen en terug) is met een script naast die uitvoer gelegd: 51 van 51 regels kloppen.
- De getallen van hoofdstuk 1, 4 en 5 kloppen met de uitvoer: 16 van 16 tegen de voor-stand; steekproef 180 van 180; meldingen 53 + 7, 56 + 4, 56 + 4; beeldfouten 48 in 28 gevallen vóór, 17 in 5 gevallen na; bekend 713 en 741; BC2c na 0.
- De verwijzingen `modulair/bouw.ts:294-297` en `:367`, `modulair/kaders.ts:96`, `herzien.ts:8-9`, `instructie/samenvoegen.ts:375-381`, `instructie/controle.ts:422-426`, `src/i18n/nl.json:3862` en `tests/helpers/composities.ts:1684` zijn nagelezen: zij kloppen.
- Bijlage A en B zijn letter voor letter gelijk aan de twee bestanden in de werkmap.
- **Verbeterd in dit rapport:** hoofdstuk 6, nr. 7 (de oorzaak is niet de melding `vak-te-klein`) en hoofdstuk 8 (taal en, EK4: nu gemeten in 10.2 en 10.3).
- Niet gedaan: `npm test` als geheel, `npm run check`, `tests/h27-097-bestanden.test.ts` en de Playwright-tests (de getallen daarover in hoofdstuk 1 zijn die van de maker).

## Bijlage A. `src/boxbuilder/kern/modulair/zet-om.ts` (volledig)

```ts
// Plan 0.9.7, 3.3 en hoofdstuk 7 (stap C3); bouwplan 0.9, 6.6 (OZ1–OZ3); EK4. PROEF van stap B: een zuivere functie
// die een ontwerp van O1 Vakkenbak, O2 Scharnierdoos of de Bakkentoren omzet in een modulair ontwerp (basis bak,
// scharnier, toren). De invoertabel: docs/0.9.7/stap-b/omzetten-invoertabel.md. Geen DOM, geen bijwerking.
import type { Ontwerp, Segment, Vakindeling } from "../ontwerp";
import { BAKKENTOREN, torenMaten } from "../templates/bakkentoren";
import { O1 } from "../templates/o1-vakkenbak";
import { O2 } from "../templates/o2-scharnierdoos";
import { legeRuimte, type Modulair, type Romp } from "./boom";
import { metTorenInvoer, ruimteLeeg } from "./rompen";

/** OZ1: de templates die een modulaire basis worden, met hun basis (MA2; 27.31, TO1). */
const BASIS_VAN = { o1: "bak", o2: "scharnier", bakkentoren: "toren" } as const;
type Oud = keyof typeof BASIS_VAN;

const isOud = (t: string): t is Oud => t in BASIS_VAN;

/**
 * EK4 (voorstel, omzetten-invoertabel 3.3): een ontwerp in de vrije modus, met open handelingen van Vrij boetseren of
 * met eigen onderdelen houdt de oude template: een modulaire doos kent Vrij boetseren niet. De sluiting telt niet mee.
 */
export function houdtOudeTemplate(o: Ontwerp): boolean {
  return o.modus === "vrij" || (o.wijzigingslog?.length ?? 0) > 0 || Object.keys(o.onderdelen ?? {}).length > 0;
}

/** Het segment zonder zijn vakindeling (de schothoogte blijft, MA7); niets over: undefined. */
function zonderVakindeling(s: Segment | undefined): Segment | undefined {
  if (!s) return undefined;
  const { vakindeling: _v, ...rest } = s;
  void _v;
  return Object.keys(rest).length > 0 ? rest : undefined;
}

/** De segmenten met `nieuw` op de plaats van de genoemde; een segment dat leeg is, valt weg; geen segment over: geen veld. */
function metSegmenten(o: Ontwerp, nieuw: Record<string, Segment | undefined>): Pick<Ontwerp, "segmenten"> {
  const alle: Record<string, Segment> = {};
  for (const [id, s] of Object.entries(o.segmenten ?? {})) {
    if (!(id in nieuw)) alle[id] = s;
    else if (nieuw[id]) alle[id] = nieuw[id]!;
  }
  return Object.keys(alle).length > 0 ? { segmenten: alle } : {};
}

/**
 * OZ2: het modulaire ontwerp met dezelfde stuklijst en dezelfde maten. Een ontwerp van een andere template, en een
 * ontwerp dat de oude template houdt (EK4): het object zelf.
 * (1) `template: "modulair"` en `modulair.basis` uit de oude template.
 * (2) MA7: de vakindeling van het segment "bak" is de vakindeling van de ruimte van de doos; ontbreekt zij, dan de
 *     standaard van de template (O1: 3 + 3, H12.4; O2: 2 vakken), want de modulaire doos kent die standaard niet.
 * (3) MR15: de schakelaar Deksel van O1 (`parameters.deksel` = 1) is `modulair.deksel`; de parameter gaat weg.
 * (4) 27.31, TO1, RP1: de toren: laag 1 is `modulair.ruimte`, laag 2 … n een romp in `modulair.rompen`; een laag met
 *     één vak krijgt geen regel. Een laag boven n blijft in `segmenten` (voorstel 4a van de invoertabel).
 * (5) Al het andere blijft (parameters, instellingen, papier, bekleding, sluiting, schothoogte).
 */
export function zetOm(o: Ontwerp): Ontwerp {
  if (!isOud(o.template) || houdtOudeTemplate(o)) return o;
  const { segmenten: _s, ...rest } = o;
  void _s;
  const kopie = (v: Vakindeling): Vakindeling => structuredClone(v);

  if (o.template === "bakkentoren") {
    // K3: 2 ≤ n ≤ 12 (dezelfde functie als de template; een bestand zonder Ab, Db of n krijgt daar de standaard)
    const n = torenMaten(metTorenInvoer(o)).n;
    const standaard = (id: string): Vakindeling | undefined => BAKKENTOREN.segmenten[id];
    const laag = (k: number): Vakindeling | undefined => o.segmenten?.[`laag${k}`]?.vakindeling ?? standaard(`laag${k}`);
    const eerste = laag(1);
    const rompen: Record<string, Romp> = {};
    const nieuw: Record<string, Segment | undefined> = { laag1: zonderVakindeling(o.segmenten?.laag1) };
    for (let k = 2; k <= n; k++) {
      const v = laag(k);
      nieuw[`laag${k}`] = zonderVakindeling(o.segmenten?.[`laag${k}`]);
      if (!v) continue;
      const ruimte = legeRuimte(kopie(v));
      if (!ruimteLeeg(ruimte)) rompen[`laag${k}`] = { ruimte };
    }
    const modulair: Modulair = { basis: "toren", ruimte: legeRuimte(eerste ? kopie(eerste) : undefined), ...(Object.keys(rompen).length > 0 ? { rompen } : {}) };
    return { ...rest, template: "modulair", ...metSegmenten(o, nieuw), modulair };
  }

  const info = o.template === "o1" ? O1 : O2;
  const vakindeling = kopie(o.segmenten?.bak?.vakindeling ?? info.segmenten.bak!);
  const { deksel, ...parameters } = o.parameters;
  // MR15: alleen de basis bak heeft de schakelaar; O1 leest precies de waarde 1 (o1-vakkenbak.ts:37)
  const metDeksel = o.template === "o1" && deksel?.waarde === 1;
  const modulair: Modulair = { basis: BASIS_VAN[o.template], ...(metDeksel ? { deksel: true } : {}), ruimte: legeRuimte(vakindeling) };
  return {
    ...rest,
    template: "modulair",
    // O2 leest `deksel` niet: daar blijft de parameter liggen zoals hij was
    parameters: o.template === "o1" ? parameters : o.parameters,
    ...metSegmenten(o, { bak: zonderVakindeling(o.segmenten?.bak) }),
    modulair,
  };
}
```

## Bijlage B. `tests/proef-omzetten.zwaar.test.ts` (volledig)

```ts
// Plan 0.9.7, 3.3, EK4 en hoofdstuk 7 (stap B (4) en C3); bouwplan 0.9, 6.6 (OZ1–OZ3). PROEF van het omzetten: een
// meting vóór STOP 1, geen deel van de branch. Per geval: de referentie (referentieLicht) vóór en na `zetOm`.
// OZ2: buitenmaat, afgeleide maten en stuklijst moeten gelijk zijn (dat toetst de test). De meldingen, de stappen en
// de beeldfouten worden gemeten en geschreven naar PROEF_UIT (JSON); zij horen niet bij OZ2.
// Draaien: ZWAAR=1 PROEF_UIT=<pad>.json npx vitest run tests/proef-omzetten.zwaar.test.ts
// PROEF_BEELD=kaarten (standaard): proefNieuw op de 5 omgezette kaarten; PROEF_BEELD=geen: zonder beeldproef.
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { referentieLicht, referentieVan, type Referentie } from "../scripts/referenties";
import { perBak, vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { INVARIANTEN, INV_CODES } from "../src/boxbuilder/kern/invarianten";
import { houdtOudeTemplate, zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import type { Ontwerp, Parameter, Sluiting, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { proefNieuw, willekeur, type Compositie } from "./helpers/composities";

const VOOR = "tests/fixtures/0.9.7/uitvoer-096.json";
const OUD = ["o1", "o2", "bakkentoren"];
type Json = unknown;
type Voor = { template: string; buitenmaat: Json; afgeleid: Json; stuklijst: Record<string, Json>; meldingen: Json };

const par = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });
const metPar = (o: Ontwerp, p: Record<string, number>): Ontwerp => ({ ...o, parameters: { ...o.parameters, ...Object.fromEntries(Object.entries(p).map(([k, w]) => [k, par(w)])) } });
const metT = (o: Ontwerp, t: number): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, t } });
const metVak = (o: Ontwerp, id: string, vakindeling: Vakindeling): Ontwerp => ({ ...o, segmenten: { ...(o.segmenten ?? {}), [id]: { ...(o.segmenten?.[id] ?? {}), vakindeling } } });
const metHs = (o: Ontwerp, id: string, hs: number): Ontwerp => ({ ...o, segmenten: { ...(o.segmenten ?? {}), [id]: { ...(o.segmenten?.[id] ?? {}), schotHoogte: { waarde: hs, bron: "gebruiker", status: "vastgezet" } } } });
const kruis = (v: Vakindeling): Vakindeling => ({ ...v, methode: "kruis" });
const PEN: Sluiting = { aantal: "auto", penLengte: 30, soort: "pen" };

/** Papier per vlak gekozen: een extra sierpapier (p9); de vlakken krijgen om de beurt p9 en het eerste papier. */
function papierPerVlak(o: Ontwerp): Ontwerp {
  const soorten = o.papiersoorten ?? [];
  const eerste = soorten.find((p) => p.soort === "papier")!;
  const p9 = { ...eerste, id: "p9", naam: "Proefpapier 9", kleur: "#336699" };
  const vol = vulBekleding({ ...o, papiersoorten: [...soorten, p9] });
  return { ...vol, bekleding: (vol.bekleding ?? []).map((b, i) => ({ ...b, papier: i % 2 === 0 ? "p9" : eerste.id })) };
}

function bestanden(map: string): string[] {
  return readdirSync(map)
    .sort()
    .flatMap((n) => {
      const p = join(map, n).replaceAll("\\", "/");
      return statSync(p).isDirectory() ? bestanden(p) : p.endsWith(".boxbuilder") ? [p] : [];
    });
}

interface Geval {
  naam: string;
  groep: "bestand" | "kaart" | "extra";
  o: Ontwerp;
}

function gevallen(): Geval[] {
  const uit: Geval[] = [];
  for (const pad of bestanden("tests/fixtures")) {
    const tekst = readFileSync(pad, "utf8");
    let template: unknown;
    try {
      template = (JSON.parse(tekst) as { template?: unknown }).template;
    } catch {
      continue;
    }
    if (typeof template !== "string" || !OUD.includes(template)) continue;
    const r = leesOntwerp(tekst);
    if (!r.ok) throw new Error(`${pad} opent niet`);
    uit.push({ naam: pad, groep: "bestand", o: r.ontwerp });
  }
  const k = (t: "o1" | "o2" | "bakkentoren", preset?: string): Geval => ({ naam: `kaart:${t}${preset ? `:${preset}` : ""}`, groep: "kaart", o: nieuwOntwerpVan(t, "nl", preset) });
  uit.push(k("o1"), k("o1", "pennenbak"), k("o2"), k("bakkentoren"), k("bakkentoren", "d5"));

  const o1 = () => nieuwOntwerpVan("o1", "nl");
  const o2 = () => nieuwOntwerpVan("o2", "nl");
  const bt = () => nieuwOntwerpVan("bakkentoren", "nl");
  const d5 = () => nieuwOntwerpVan("bakkentoren", "nl", "d5");
  const zonderSegmenten = (o: Ontwerp): Ontwerp => {
    const { segmenten: _s, ...rest } = o;
    void _s;
    return rest;
  };
  const x = (naam: string, o: Ontwerp) => uit.push({ naam: `extra:${naam}`, groep: "extra", o });
  // O1
  x("o1 met deksel", vulBekleding(metPar(o1(), { deksel: 1 })));
  x("o1 met deksel, hd vastgezet 25", vulBekleding(metPar(o1(), { deksel: 1, hd: 25 })));
  x("o1 met deksel, vakindeling breedte 2 + 1 met vastMm", vulBekleding(metVak(metPar(o1(), { deksel: 1 }), "bak", { richting: "breedte", methode: "doorlopend", rijen: [{ aandeel: 2, vakken: [{ aandeel: 1, vastMm: 40 }, { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] })));
  x("o1 kruis 2 x 2", metVak(o1(), "bak", kruis(gelijkeIndeling("breedte", [2, 2]))));
  x("o1 een vak", metVak(o1(), "bak", gelijkeIndeling("lengte", [1])));
  x("o1 zonder segmenten (standaard 3 + 3)", zonderSegmenten(o1()));
  x("o1 klein 60 x 40 x 20", metPar(o1(), { Li: 60, Wi: 40, Hi: 20 }));
  x("o1 groot 600 x 400 x 120, t 3", metT(metPar(o1(), { Li: 600, Wi: 400, Hi: 120 }), 3));
  x("o1 kruis niet regelmatig (2 + 3)", metVak(o1(), "bak", kruis(gelijkeIndeling("lengte", [2, 3]))));
  x("o1 hs vastgezet 20", metHs(o1(), "bak", 20));
  x("o1 met deksel, papier per vlak", papierPerVlak(metPar(o1(), { deksel: 1 })));
  // O2
  x("o2 met sluiting pen en lus", { ...o2(), sluiting: PEN });
  x("o2 240 x 150 x 100, t 3, uk en g vastgezet", metT(metPar(o2(), { Li: 240, Wi: 150, Hi: 100, uk: 6, g: 5 }), 3));
  x("o2 kruis 2 x 2", metVak(metPar(o2(), { Li: 240, Wi: 150, Hi: 100 }), "bak", kruis(gelijkeIndeling("breedte", [2, 2]))));
  x("o2 zonder segmenten (standaard 2 vakken)", zonderSegmenten(o2()));
  x("o2 klein 70 x 50 x 15", metPar(o2(), { Li: 70, Wi: 50, Hi: 15 }));
  x("o2 groot 400 x 300 x 120", metPar(o2(), { Li: 400, Wi: 300, Hi: 120 }));
  x("o2 hs vastgezet 30 (te hoog)", metHs(o2(), "bak", 30));
  x("o2 papier per vlak", papierPerVlak(o2()));
  // Bakkentoren
  x("toren 2 lagen", metPar(bt(), { n: 2 }));
  x("toren 5 lagen, vakken per laag", metVak(metVak(metVak(metPar(bt(), { n: 5 }), "laag1", gelijkeIndeling("lengte", [2])), "laag3", kruis(gelijkeIndeling("breedte", [2, 2]))), "laag4", gelijkeIndeling("lengte", [2, 1])));
  x("toren 12 lagen, H 400", metPar(bt(), { n: 12, H: 400 }));
  x("toren n 15 (boven de grens), H 400", metPar(bt(), { n: 15, H: 400 }));
  x("toren 3 lagen met een vakindeling voor laag 5 (boven n)", metVak(metVak(metPar(bt(), { n: 3 }), "laag2", gelijkeIndeling("lengte", [2])), "laag5", gelijkeIndeling("lengte", [3])));
  x("toren met dak en sluiting 2 pennen, penlengte 25", { ...bt(), sluiting: { aantal: 2, penLengte: 25 } });
  x("toren met dak, sluiting 0 (geen)", { ...bt(), sluiting: { aantal: 0, penLengte: 30 } });
  x("toren d5 met 5 lagen", vulBekleding(metPar(d5(), { n: 5 })));
  x("toren d5 met vakken in bak 2", metVak(d5(), "laag2", gelijkeIndeling("lengte", [2])));
  x("toren klein 80 x 80, H 100, n 3", metPar(bt(), { Ab: 80, Db: 80, H: 100, n: 3 }));
  x("toren groot 200 x 160, H 300, n 6, t 3", metT(metPar(bt(), { Ab: 200, Db: 160, H: 300, n: 6 }), 3));
  x("toren scharnierhoek voor, helft 2 omgewisseld, vast 1, hb 40, c v j", metPar(bt(), { scharnierhoek: 1, helft2: 0, vast: 1, hb: 40, c: 2, v: 2, j: 2 }));
  x("toren hs vastgezet 15 in laag 2 met 2 vakken", metHs(metVak(bt(), "laag2", gelijkeIndeling("lengte", [2])), "laag2", 15));
  x("toren klein 60 x 60 met 3 + 3 vakken in bak 1 en 2 (vak te klein)", metVak(metVak(metPar(bt(), { Ab: 60, Db: 60, n: 3 }), "laag1", gelijkeIndeling("lengte", [3, 3])), "laag2", gelijkeIndeling("lengte", [3, 3])));
  x("toren papier per vlak", papierPerVlak(bt()));
  x("toren bakken apart, papier per bak", papierPerVlak(perBak(metPar(bt(), { n: 3 }))));
  return uit;
}

/** Sleutels gesorteerd, zonder undefined: de vergelijking hangt niet af van de volgorde van de velden. */
function vast(x: Json): Json {
  if (Array.isArray(x)) return x.map(vast);
  if (x !== null && typeof x === "object") return Object.fromEntries(Object.keys(x).sort().filter((k) => (x as Record<string, Json>)[k] !== undefined).map((k) => [k, vast((x as Record<string, Json>)[k])]));
  return x;
}
const gelijk = (a: Json, b: Json): boolean => JSON.stringify(vast(a)) === JSON.stringify(vast(b));
const STUK = ["karton", "vrij", "papier", "linnen", "scharnieren", "band", "hulpmiddelen", "sluiting"] as const;

/** De meldingen als platte regels ("template: code {waarden}"), om erbij en weg te tellen. */
function meldingRegels(m: Json): string[] {
  const uit: string[] = [];
  for (const [bron, lijst] of Object.entries((m ?? {}) as Record<string, Json[]>)) for (const x of lijst) uit.push(`${bron}: ${JSON.stringify(x)}`);
  return uit;
}

function verschilLijst(voor: string[], na: string[]): { erbij: string[]; weg: string[] } {
  const rest = [...voor];
  const erbij: string[] = [];
  for (const x of na) {
    const i = rest.indexOf(x);
    if (i >= 0) rest.splice(i, 1);
    else erbij.push(x);
  }
  return { erbij, weg: rest };
}

function stappenVerschil(voor: Referentie["stappen"], na: Referentie["stappen"]) {
  const n = Math.max(voor.length, na.length);
  const koppen: { nummer: number; voor: string | null; na: string | null }[] = [];
  let uitleg = 0;
  let idSoort = 0;
  for (let i = 0; i < n; i++) {
    const [a, b] = [voor[i], na[i]];
    if (a?.kop !== b?.kop) koppen.push({ nummer: i + 1, voor: a?.kop ?? null, na: b?.kop ?? null });
    if (a?.uitleg !== b?.uitleg) uitleg++;
    if (a?.id !== b?.id || a?.soort !== b?.soort || a?.fase !== b?.fase) idSoort++;
  }
  return { aantalVoor: voor.length, aantalNa: na.length, koppenAnders: koppen, uitlegAnders: uitleg, idSoortFaseAnders: idSoort, gelijk: gelijk(voor, na) };
}

const UIT: Record<string, unknown> = {};
const BEELD: Record<string, unknown> = {};
let STEEKPROEF: unknown = null;

describe("Proef OZ2: zetOm houdt de buitenmaat, de afgeleide maten en de stuklijst gelijk", () => {
  const lijst = gevallen();
  const voor096 = JSON.parse(readFileSync(VOOR, "utf8")) as Record<string, Voor>;

  it("11 bestanden, 5 kaarten en ten minste 12 extra gevallen", () => {
    expect(lijst.filter((g) => g.groep === "bestand")).toHaveLength(11);
    expect(lijst.filter((g) => g.groep === "kaart")).toHaveLength(5);
    expect(lijst.filter((g) => g.groep === "extra").length).toBeGreaterThanOrEqual(12);
  });

  it("EK4: de vrije modus, een wijzigingslog of eigen onderdelen: zetOm geeft het object zelf terug; een andere template ook", () => {
    const o = nieuwOntwerpVan("o1", "nl");
    const vrij: Ontwerp = { ...o, modus: "vrij" };
    expect(houdtOudeTemplate(vrij)).toBe(true);
    expect(zetOm(vrij)).toBe(vrij);
    const o5 = nieuwOntwerpVan("o5", "nl");
    expect(zetOm(o5)).toBe(o5);
    const m = zetOm(o);
    expect(zetOm(m)).toBe(m);
    expect(houdtOudeTemplate(o)).toBe(false);
  });

  for (const g of lijst) {
    it(`${g.naam}: buitenmaat, afgeleide maten en stuklijst gelijk vóór en na zetOm`, () => {
      const invoer = JSON.stringify(g.o);
      const om = zetOm(g.o);
      // zuiver: de invoer verandert niet
      expect(JSON.stringify(g.o)).toBe(invoer);
      const voor = referentieLicht(g.o);
      const na = referentieLicht(om);
      const was = voor096[g.naam];
      const stuk = Object.fromEntries(STUK.map((k) => [k, gelijk(voor.stuklijst[k], na.stuklijst[k])]));
      // heen en terug door het bestand
      const terug = leesOntwerp(schrijfOntwerp(om));
      const heenTerug = terug.ok && gelijk(terug.ontwerp, om);
      const r = berekenTemplate(om);
      const invarianten = Object.fromEntries(INV_CODES.map((c) => [c, INVARIANTEN[c](r).length]));
      const rVoor = berekenTemplate(g.o);
      const invariantenVoor = Object.fromEntries(INV_CODES.map((c) => [c, INVARIANTEN[c](rVoor).length]));
      const mv = verschilLijst(meldingRegels(voor.meldingen), meldingRegels(na.meldingen));
      UIT[g.naam] = {
        groep: g.groep,
        templateVoor: g.o.template,
        modulair: om.modulair,
        segmentenNa: om.segmenten ?? null,
        dekselParameterNa: om.parameters.deksel ?? null,
        gelijk: {
          buitenmaat: gelijk(voor.buitenmaat, na.buitenmaat),
          afgeleid: gelijk(voor.afgeleid, na.afgeleid),
          stuklijst: stuk,
          ...(was ? { voor096: { buitenmaat: gelijk(was.buitenmaat, na.buitenmaat), afgeleid: gelijk(was.afgeleid, na.afgeleid), stuklijst: gelijk(was.stuklijst, na.stuklijst), codeNuGelijkAan096: gelijk(was.stuklijst, voor.stuklijst) && gelijk(was.buitenmaat, voor.buitenmaat) && gelijk(was.afgeleid, voor.afgeleid) } } : {}),
        },
        buitenmaat: na.buitenmaat,
        afgeleidVoor: voor.afgeleid,
        afgeleidNa: na.afgeleid,
        aantallen: Object.fromEntries(STUK.map((k) => [k, Array.isArray(na.stuklijst[k]) ? (na.stuklijst[k] as unknown[]).length : na.stuklijst[k] === null ? 0 : 1])),
        meldingen: { voor: meldingRegels(voor.meldingen), na: meldingRegels(na.meldingen), ...mv },
        stappen: stappenVerschil(voor.stappen, na.stappen),
        heenTerug: { ok: terug.ok, gelijk: heenTerug, waarschuwingen: terug.ok ? (terug.waarschuwingen ?? []) : terug.fouten },
        invarianten,
        invariantenVoor,
      };
      expect(na.template).toBe("modulair");
      expect(na.buitenmaat).toEqual(voor.buitenmaat);
      expect(na.afgeleid).toEqual(voor.afgeleid);
      expect(na.stuklijst).toEqual(voor.stuklijst);
      if (was) {
        expect(na.buitenmaat).toEqual(was.buitenmaat);
        expect(na.afgeleid).toEqual(was.afgeleid);
        expect(na.stuklijst).toEqual(was.stuklijst);
      }
      expect(heenTerug).toBe(true);
      // de invarianten (INV1 … INV7): na het omzetten niet meer fouten dan ervoor
      expect(invarianten).toEqual(invariantenVoor);
    });
  }

  it("steekproef met een vaste seed (97): 60 willekeurige ontwerpen per template; maten en stuklijst gelijk; vak-te-klein tegenover kader-vak", () => {
    const kans = willekeur(97);
    const tussen = (a: number, b: number, stap = 0.5) => Math.round((a + kans() * (b - a)) / stap) * stap;
    const kies = <T,>(l: readonly T[]): T => l[Math.floor(kans() * l.length)]!;
    const indeling = (): Vakindeling => {
      const v = gelijkeIndeling(kies(["lengte", "breedte"] as const), Array.from({ length: kies([1, 1, 2, 3]) }, () => kies([1, 2, 3, 4])));
      return kans() < 0.25 ? { ...v, methode: "kruis" } : v;
    };
    const inst = (o: Ontwerp): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, t: kies([1.5, 2, 2.5, 3]), binnenbodem: kies(["karton", "papier"] as const) } });
    const maak: Record<string, () => Ontwerp> = {
      o1: () => vulBekleding(metVak(inst(metPar(nieuwOntwerpVan("o1", "nl"), { Li: tussen(50, 500), Wi: tussen(40, 350), Hi: tussen(15, 150), ...(kans() < 0.4 ? { deksel: 1 } : {}) })), "bak", indeling())),
      o2: () => vulBekleding(metVak(inst(metPar(nieuwOntwerpVan("o2", "nl"), { Li: tussen(60, 450), Wi: tussen(45, 320), Hi: tussen(15, 140) })), "bak", indeling())),
      bakkentoren: () => {
        const n = kies([2, 3, 4, 5, 6, 8, 12]);
        let o = inst(metPar(nieuwOntwerpVan("bakkentoren", "nl"), { Ab: tussen(70, 220), Db: tussen(70, 220), n, H: tussen(80, 420, 1), bovenkant: kies([0, 1]), scharnierhoek: kies([0, 1]), vast: kies([0, 1]), hb: tussen(25, 70, 1) }));
        for (let k = 1; k <= n; k++) if (kans() < 0.4) o = metVak(o, `laag${k}`, indeling());
        if (kans() < 0.3) o = { ...o, sluiting: { aantal: kies(["auto", 0, 1, 2] as const), penLengte: kies([25, 30]) } };
        return vulBekleding(o);
      },
    };
    const uit: Record<string, unknown> = {};
    for (const [t, f] of Object.entries(maak)) {
      const tel = { ontwerpen: 0, matenGelijk: 0, stuklijstGelijk: 0, stappenGelijk: 0, meldingenGelijk: 0, alleenKaderVakErbij: 0, andersInMeldingen: [] as unknown[], vakTeKlein: 0, kaderVak: 0, ontwerpenMetVakTeKlein: 0, ontwerpenWaarAantalVerschilt: 0, heenTerug: 0 };
      for (let i = 0; i < 60; i++) {
        const o = f();
        const om = zetOm(o);
        const [a, b] = [referentieLicht(o), referentieLicht(om)];
        tel.ontwerpen++;
        if (gelijk(a.buitenmaat, b.buitenmaat) && gelijk(a.afgeleid, b.afgeleid)) tel.matenGelijk++;
        if (gelijk(a.stuklijst, b.stuklijst)) tel.stuklijstGelijk++;
        if (gelijk(a.stappen, b.stappen)) tel.stappenGelijk++;
        const mv = verschilLijst(meldingRegels(a.meldingen), meldingRegels(b.meldingen));
        if (mv.erbij.length === 0 && mv.weg.length === 0) tel.meldingenGelijk++;
        else if (mv.weg.length === 0 && mv.erbij.every((x) => x.includes('"kader-vak"'))) tel.alleenKaderVakErbij++;
        else tel.andersInMeldingen.push({ nr: i, ...mv });
        const klein = meldingRegels(a.meldingen).filter((x) => x.includes('"vak-te-klein"')).length;
        const kader = meldingRegels(b.meldingen).filter((x) => x.includes('"kader-vak"')).length;
        tel.vakTeKlein += klein;
        tel.kaderVak += kader;
        if (klein > 0) tel.ontwerpenMetVakTeKlein++;
        if (klein !== kader) tel.ontwerpenWaarAantalVerschilt++;
        const terug = leesOntwerp(schrijfOntwerp(om));
        if (terug.ok && gelijk(terug.ontwerp, om)) tel.heenTerug++;
      }
      uit[t] = tel;
      expect(tel.matenGelijk).toBe(60);
      expect(tel.stuklijstGelijk).toBe(60);
      expect(tel.heenTerug).toBe(60);
    }
    STEEKPROEF = uit;
  }, 120000);

  // De beeldproef van de omgezette kaart (zij is modulair, dus herzien): tellende en bekende beeldfouten.
  // Het id "omgezet-…" staat in geen lijst van bekende fouten: alleen BEKEND_IN_BEKLEEDSTAP geldt (voor elk ontwerp).
  const metBeeld = process.env.PROEF_BEELD === "geen" ? [] : lijst.filter((g) => (process.env.PROEF_BEELD === "alles" ? true : g.groep === "kaart"));
  for (const g of metBeeld) {
    it(`${g.naam}: de beeldproef (proefNieuw) vóór en na het omzetten`, () => {
      const tel = (u: Record<string, string[]>) => Object.fromEntries(Object.entries(u).filter(([, f]) => f.length > 0).map(([c, f]) => [c, f.length]));
      const som = (x: Record<string, number>) => Object.values(x).reduce((s, n) => s + n, 0);
      const meet = (id: string, o: Ontwerp) => {
        const c: Compositie = { id, kaart: id.split("@")[0]!, variant: "standaard", maak: () => o };
        const t0 = Date.now();
        const p = proefNieuw(c);
        const telt = tel(p.fouten);
        const bekend = Object.fromEntries(Object.entries(p.bekend).filter(([, n]) => n > 0));
        return { id, telt, teltSom: som(telt), bekend, bekendSom: som(bekend), bc2c: p.bc2c.length, voorbeelden: Object.fromEntries(Object.entries(p.fouten).filter(([, f]) => f.length > 0).map(([c2, f]) => [c2, f.slice(0, 3)])), ms: Date.now() - t0 };
      };
      // vóór: het id van de kaart in de matrix (o1@standaard …), zodat de bekende lijsten van die kaart gelden
      const oudId = g.groep === "kaart" ? `${g.naam.replace("kaart:", "").replace(":", "-")}@standaard` : `oud-${g.naam}@standaard`;
      // het beeldmodel zelf: de beelden per stap vóór (oude recepten) en na (herzien)
      const [ra, rb] = [referentieVan(g.o), referentieVan(zetOm(g.o))];
      const beelden = (r: Referentie) => r.stappen.flatMap((s) => (s.beelden ?? []).map((b) => ({ stap: s.nummer, ...b })));
      const [ba, bb] = [beelden(ra), beelden(rb)];
      const n = Math.max(ba.length, bb.length);
      const anders = { zin: 0, soort: 0, camera: 0, delen: 0, id: 0 };
      const zinnen: { beeld: string; voor: string | null; na: string | null }[] = [];
      for (let i = 0; i < n; i++) {
        const [a, b] = [ba[i], bb[i]];
        if (a?.id !== b?.id) anders.id++;
        if (a?.soort !== b?.soort) anders.soort++;
        if (!gelijk(a?.camera, b?.camera)) anders.camera++;
        if (!gelijk(a?.delen, b?.delen)) anders.delen++;
        if (a?.zin !== b?.zin) {
          anders.zin++;
          if (zinnen.length < 6) zinnen.push({ beeld: a?.id ?? b?.id ?? "", voor: a?.zin ?? null, na: b?.zin ?? null });
        }
      }
      const model = { voor: ra.beeldmodel, na: rb.beeldmodel, beeldenAnders: anders, zinnenVoorbeeld: zinnen };
      BEELD[g.naam] = { voor: meet(oudId, g.o), na: meet(`omgezet-${g.naam.replace(/[^a-z0-9]+/gi, "-")}@standaard`, zetOm(g.o)), model };
    }, 600000);
  }

  afterAll(() => {
    if (process.env.PROEF_UIT) writeFileSync(process.env.PROEF_UIT, JSON.stringify({ gevallen: UIT, steekproef: STEEKPROEF, beeld: BEELD }, null, 1) + "\n");
  });
});
```

## Bijlage C. De test van de nakijker (`tests/nakijk-omzetten.zwaar.test.ts`, tijdelijk; staat niet meer in de werkmap)

Draaien: `ZWAAR=1 NAKIJK_UIT=<pad>.json npx vitest run tests/nakijk-omzetten.zwaar.test.ts` (61 tests, 18,8 s met de beeldproef op 9 gevallen).

```ts
// NAKIJKER (stap B): eigen lastige gevallen voor zetOm; tijdelijk, wordt na de meting verwijderd.
import { writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { referentieLicht } from "../scripts/referenties";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { perBak, vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { gelijkeIndeling } from "../src/boxbuilder/kern/bouwstenen/vakindeling";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { INVARIANTEN, INV_CODES } from "../src/boxbuilder/kern/invarianten";
import { legeRuimte } from "../src/boxbuilder/kern/modulair/boom";
import { houdtOudeTemplate, zetOm } from "../src/boxbuilder/kern/modulair/zet-om";
import type { Ontwerp, Parameter, Vakindeling } from "../src/boxbuilder/kern/ontwerp";
import { proefNieuw } from "./helpers/composities";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";

type J = unknown;
const par = (waarde: number, status: Parameter["status"] = "vastgezet"): Parameter => ({ waarde, bron: "gebruiker", status });
const metPar = (o: Ontwerp, p: Record<string, number>): Ontwerp => ({ ...o, parameters: { ...o.parameters, ...Object.fromEntries(Object.entries(p).map(([k, w]) => [k, par(w)])) } });
const metVak = (o: Ontwerp, id: string, vakindeling: Vakindeling): Ontwerp => ({ ...o, segmenten: { ...(o.segmenten ?? {}), [id]: { ...(o.segmenten?.[id] ?? {}), vakindeling } } });
const metHs = (o: Ontwerp, id: string, hs: number): Ontwerp => ({ ...o, segmenten: { ...(o.segmenten ?? {}), [id]: { ...(o.segmenten?.[id] ?? {}), schotHoogte: { waarde: hs, bron: "gebruiker", status: "vastgezet" } } } });
const kruis = (v: Vakindeling): Vakindeling => ({ ...v, methode: "kruis" });
const inst = (o: Ontwerp, i: Record<string, unknown>): Ontwerp => ({ ...o, instellingen: { ...o.instellingen, ...i } as Ontwerp["instellingen"] });
const o1 = (taal: "nl" | "en" = "nl") => nieuwOntwerpVan("o1", taal);
const o2 = (taal: "nl" | "en" = "nl") => nieuwOntwerpVan("o2", taal);
const bt = (taal: "nl" | "en" = "nl", preset?: string) => nieuwOntwerpVan("bakkentoren", taal, preset);
const laag = (o: Ontwerp, vlakken: string, papier: string | null): Ontwerp => ({ ...o, bekleding: [...(o.bekleding ?? []), { vlakken, papier, methode: "automatisch" }] as Ontwerp["bekleding"] });
const p9 = (o: Ontwerp): Ontwerp => {
  const eerste = (o.papiersoorten ?? []).find((p) => p.soort === "papier")!;
  const { palet: _p, ...zonder } = eerste;
  void _p;
  return { ...o, papiersoorten: [...(o.papiersoorten ?? []), { ...zonder, id: "p9", naam: "Proefpapier 9", kleur: "#336699" }] };
};
function vast(x: J): J {
  if (Array.isArray(x)) return x.map(vast);
  if (x !== null && typeof x === "object") return Object.fromEntries(Object.keys(x).sort().filter((k) => (x as Record<string, J>)[k] !== undefined).map((k) => [k, vast((x as Record<string, J>)[k])]));
  return x;
}
const js = (x: J) => JSON.stringify(vast(JSON.parse(JSON.stringify(x ?? null))));
const gelijk = (a: J, b: J) => js(a) === js(b);

interface G { naam: string; o: Ontwerp; houdt?: boolean }
const L: G[] = [];
const x = (naam: string, o: Ontwerp, houdt = false) => L.push({ naam, o, houdt });

// 1. parameters op de grens
x("N1 o1 deksel = 2 (geen 1: geen deksel)", metPar(o1(), { deksel: 2 }));
x("N2 o1 deksel = 0, vastgezet", metPar(o1(), { deksel: 0 }));
x("N3 o1 deksel = 1 met status afgeleid", vulBekleding({ ...o1(), parameters: { ...o1().parameters, deksel: par(1, "afgeleid") } }));
x("N4 o1 heel klein 10 x 10 x 5, t 1", inst(metPar(o1(), { Li: 10, Wi: 10, Hi: 5 }), { t: 1 }));
x("N5 o1 met deksel, hd 1 (te laag)", vulBekleding(metPar(o1(), { deksel: 1, hd: 1 })));
x("N6 o2 uk 0 en g 0", metPar(o2(), { uk: 0, g: 0 }));
x("N7 o2 met parameter deksel = 1 (O2 leest hem niet)", metPar(o2(), { deksel: 1 }));
x("N8 toren n 1 (onder de grens)", metPar(bt(), { n: 1 }));
x("N9 toren n 2,5 (geen heel getal)", metPar(bt(), { n: 2.5 }));
x("N10 toren n 12 met vakken in laag 12", metVak(metPar(bt(), { n: 12, H: 400 }), "laag12", gelijkeIndeling("lengte", [2, 2])));
x("N11 toren hb 20 vast (bak te laag)", metPar(bt(), { vast: 1, hb: 20 }));
x("N12 o1 vmin 80, vmax 81 (elk vak te klein)", inst(o1(), { vmin: 80, vmax: 81 }));
x("N13 o1 l 0, sk 0, binnenbodem papier, t 4", inst(o1(), { l: 0, sk: 0, binnenbodem: "papier", t: 4 }));
// 2. toren: vakindeling voor een laag boven n
x("N14 toren n 2 met vakken in laag 3, 12 en 13", metVak(metVak(metVak(metPar(bt(), { n: 2 }), "laag3", gelijkeIndeling("lengte", [2])), "laag12", kruis(gelijkeIndeling("breedte", [2, 2]))), "laag13", gelijkeIndeling("lengte", [3])));
x("N15 toren n 15 met vakken in laag 13 en 15", metVak(metVak(metPar(bt(), { n: 15, H: 400 }), "laag13", gelijkeIndeling("lengte", [2])), "laag15", gelijkeIndeling("lengte", [2])));
x("N16 toren d5 n 2 met vakken en hs in laag 3 (boven n)", metHs(metVak(bt("nl", "d5"), "laag3", gelijkeIndeling("lengte", [2, 2])), "laag3", 12));
x("N17 toren met een segment 'bak' en 'laag0' (vreemde sleutels)", metVak(metVak(bt(), "bak", gelijkeIndeling("lengte", [3, 3])), "laag0", gelijkeIndeling("lengte", [2])));
x("N18 toren laag 2 met één vak met vastMm", metVak(bt(), "laag2", { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1, vastMm: 40 }] }] }));
x("N19 toren laag 1 kruis niet regelmatig, laag 2 kruis 2 x 2", metVak(metVak(bt(), "laag1", kruis(gelijkeIndeling("lengte", [2, 3]))), "laag2", kruis(gelijkeIndeling("breedte", [2, 2]))));
// 3. O1 met deksel en de methode kruis
x("N20 o1 met deksel, kruis 2 x 2", vulBekleding(metVak(metPar(o1(), { deksel: 1 }), "bak", kruis(gelijkeIndeling("breedte", [2, 2])))));
x("N21 o1 met deksel, kruis 3 x 3 met vastMm in rij en vak", vulBekleding(metVak(metPar(o1(), { deksel: 1 }), "bak", { richting: "lengte", methode: "kruis", rijen: [0, 1, 2].map((i) => ({ aandeel: 1, ...(i === 0 ? { vastMm: 30 } : {}), vakken: [0, 1, 2].map((k) => ({ aandeel: 1, ...(k === 0 ? { vastMm: 50 } : {}) })) })) })));
x("N22 o1 met deksel, kruis niet regelmatig (1 + 2 + 3), hs 12", vulBekleding(metHs(metVak(metPar(o1(), { deksel: 1 }), "bak", kruis(gelijkeIndeling("lengte", [1, 2, 3]))), "bak", 12)));
x("N23 pennenbak met deksel en kruis", vulBekleding(metPar({ ...nieuwOntwerpVan("o1", "nl", "pennenbak"), segmenten: { bak: { vakindeling: kruis(nieuwOntwerpVan("o1", "nl", "pennenbak").segmenten!.bak!.vakindeling!) } } }, { deksel: 1 })));
// 4. papier per vlak met een sleutel die alleen de oude template kent (of die geen van beide kent)
x("N24 o1 zonder deksel met lagen deksel.buiten en deksel.binnen (p9)", laag(laag(p9(o1()), "deksel.buiten", "p9"), "deksel.binnen", "p9"));
x("N25 o2 met een laag kast.scharnieren (p9) en sierpapier op kast.buiten", (() => { const o = p9(o2()); return laag({ ...o, bekleding: (o.bekleding ?? []).map((b) => (b.vlakken === "kast.buiten" ? { ...b, papier: "p9" } : b)) }, "kast.scharnieren", "p9"); })());
x("N26 toren met lagen schotten, bak3.buiten (zonder bakkenApart) en lade.buiten", laag(laag(laag(p9(metVak(bt(), "laag1", gelijkeIndeling("lengte", [2]))), "schotten", "p9"), "bak3.buiten", "p9"), "lade.buiten", "p9"));
x("N27 toren bakken apart (n 4), daarna n 2: lagen bak3 en bak4 blijven", metPar(perBak(vulBekleding(metPar(bt(), { n: 4 }))), { n: 2 }));
x("N28 o1 papier null op bak.buiten, methode en o, f per laag, draai", (() => { const o = p9(o1()); return { ...o, bekleding: (o.bekleding ?? []).map((b, i) => (i === 0 ? { ...b, papier: null } : { ...b, papier: "p9", o: 20, f: 10, draai: 90 })) } as Ontwerp; })());
x("N29 toren d5: tegenkasjeren en looprichting (karton:A, karton:F)", { ...bt("nl", "d5"), tegenkasjeren: ["deksel.binnen", "bak.binnen"], looprichting: { "karton:A": "y", "karton:F": "x" } });
x("N30 o2 looprichting en grijsbord (A4, velrand 5)", { ...o2(), looprichting: { "karton:K1": "y", "karton:A": "x" }, grijsbord: { formaat: "A4", velrand: 5 } });
// 6. taal en; 7. een eigen naam
x("N31 o1 met deksel, taal en, eigen naam", { ...vulBekleding(metPar(o1("en"), { deksel: 1 })), naam: "Grandma's sewing box – n° 3 \"proef\"" });
x("N32 o2 taal en, kruis 2 x 2", metVak(metPar(o2("en"), { Li: 240, Wi: 150, Hi: 100 }), "bak", kruis(gelijkeIndeling("breedte", [2, 2]))));
x("N33 toren taal en, 3 lagen, vakken, sluiting", { ...metVak(metPar(bt("en"), { n: 3 }), "laag2", gelijkeIndeling("lengte", [2])), sluiting: { aantal: 1, penLengte: 30 } });
x("N34 toren d5 taal en, naam 'Modulaire doos'", { ...bt("en", "d5"), naam: "Modulaire doos" });
x("N35 o1 naam leeg, materiaalprofiel", { ...o1(), naam: "", materiaalprofiel: "Eigen profiel" });
x("N36 o1 met sluiting pen (O1 leest haar niet)", { ...o1(), sluiting: { aantal: 2, penLengte: 30, soort: "pen" } });
x("N37 toren d5 met sluiting (alleen bij dak)", { ...bt("nl", "d5"), sluiting: { aantal: 2, penLengte: 25 } });
x("N38 o1 vakindeling met lege lijst rijen", metVak(o1(), "bak", { richting: "lengte", methode: "doorlopend", rijen: [] }));
// 8. velden die alleen de modulaire doos leest, of alleen een andere template
x("N43 o1 met deksel en instellingen.pas (losseBak 3, schuifbak 3, bovenrand 5)", vulBekleding(inst(metPar(o1(), { deksel: 1 }), { pas: { losseBak: 3, schuifbak: 3, bovenrand: 5 } })));
x("N44 toren met instellingen.pas en parameters Li, Wi, Hi, deksel = 1, uk, g", inst(metPar(bt(), { Li: 300, Wi: 200, Hi: 50, deksel: 1, uk: 9, g: 9 }), { pas: { losseBak: 3, schuifbak: 3, bovenrand: 5 } }));
x("N45 o1 zonder deksel met hd, uk, g, n, Ab, Db, H, bovenkant = 1", metPar(o1(), { hd: 30, uk: 9, g: 9, n: 4, Ab: 80, Db: 80, H: 300, bovenkant: 1 }));
x("N46 o2 met hd, n, Ab, Db, bovenkant en ladesApart, lusjes", { ...metPar(o2(), { hd: 30, n: 4, Ab: 80, Db: 80, bovenkant: 1 }), ladesApart: true, lusjes: { lade1: 40 } });
x("N47 o1 segment bak met alleen schotHoogte 18 (geen vakindeling: standaard 3 + 3)", { ...o1(), segmenten: { bak: { schotHoogte: { waarde: 18, bron: "gebruiker", status: "vastgezet" } } } });
x("N48 o1 met al een veld modulair (basis toren) in het oude bestand", { ...o1(), modulair: { basis: "toren", ruimte: legeRuimte(gelijkeIndeling("lengte", [4])) } });
x("N49 toren n 12, alle 12 lagen met vakken, bakken apart, taal en", (() => { let o = metPar(bt("en"), { n: 12, H: 420 }); for (let k = 1; k <= 12; k++) o = metVak(o, `laag${k}`, k % 3 === 0 ? kruis(gelijkeIndeling("breedte", [2, 2])) : gelijkeIndeling(k % 2 ? "lengte" : "breedte", [k % 2 ? 2 : 1, 2])); return perBak(vulBekleding(o)); })());
x("N50 toren d5 met vakken in laag 1 en 2 en hs in laag 1", metHs(metVak(metVak(bt("nl", "d5"), "laag1", gelijkeIndeling("lengte", [2, 2])), "laag2", kruis(gelijkeIndeling("breedte", [2, 2]))), "laag1", 20));
x("N51 toren zonder de parameter n", (() => { const o = bt(); const { n: _n, ...parameters } = o.parameters; void _n; return { ...o, parameters }; })());
x("N52 o1 met deksel: hd met status afgeleid en waarde 99", vulBekleding({ ...metPar(o1(), { deksel: 1 }), parameters: { ...metPar(o1(), { deksel: 1 }).parameters, hd: par(99, "afgeleid") } }));
// 5. EK4: de oude template houden
x("N39 o1 modus vrij", { ...o1(), modus: "vrij" }, true);
x("N40 o2 met een wijzigingslog (parametrisch)", { ...o2(), wijzigingslog: [{ onderdeel: "bak:A", vlak: "boven", as: "z", verschuiving: 2, tijdstip: "2026-12-25T10:00:00Z" }] }, true);
x("N41 toren met onderdelen (één uitzondering)", { ...bt(), onderdelen: { "bak1:A": { code: "A", lengte: 117, breedte: 117, dikte: 2, positie: { x: 0, y: 0, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "verwijderd" } } }, true);
x("N42 o1 met onderdelen = {} en wijzigingslog = [] (wordt wel omgezet)", { ...o1(), onderdelen: {}, wijzigingslog: [] });

const UIT: Record<string, unknown> = {};
describe("nakijker: eigen gevallen", () => {
  for (const g of L) {
    it(g.naam, () => {
      const uit: Record<string, unknown> = {};
      UIT[g.naam] = uit;
      try {
        if (g.naam.startsWith("N51")) {
          const l = leesOntwerp(schrijfOntwerp(g.o));
          uit.n51 = { leest: l.ok, fouten: l.ok ? [] : l.fouten };
          let oud = "rekent"; try { berekenTemplate(g.o); } catch (e) { oud = "fout: " + (e as Error).message; }
          let nieuw = "rekent"; try { const r = berekenTemplate(zetOm(g.o)); nieuw = "rekent: " + JSON.stringify(r.buitenmaat); } catch (e) { nieuw = "fout: " + (e as Error).message; }
          uit.n51 = { ...(uit.n51 as object), oud, nieuw };
          return;
        }
        const invoer = JSON.stringify(g.o);
        const om = zetOm(g.o);
        uit.zuiver = JSON.stringify(g.o) === invoer;
        uit.houdtOud = houdtOudeTemplate(g.o);
        uit.zelfdeObject = om === g.o;
        uit.templateNa = om.template;
        uit.modulair = om.modulair ?? null;
        uit.segmentenNa = om.segmenten ?? null;
        if (g.houdt) {
          const terug = leesOntwerp(schrijfOntwerp(g.o));
          uit.leest = terug.ok;
          if (terug.ok) uit.naLezenHoudtOud = zetOm(terug.ontwerp) === terug.ontwerp && terug.ontwerp.template === g.o.template;
          else uit.leesFouten = terug.fouten;
          return;
        }
        const [a, b] = [referentieLicht(g.o), referentieLicht(om)];
        const [ra, rb] = [berekenTemplate(g.o), berekenTemplate(om)];
        const [sa, sb] = [effectieveStuklijst(g.o, ra), effectieveStuklijst(om, rb)];
        const [pa, pb] = [berekenPapier(g.o, ra), berekenPapier(om, rb)];
        const m = (r: typeof a) => Object.entries(r.meldingen as Record<string, J[]>).flatMap(([k, l]) => l.map((y) => `${k}: ${JSON.stringify(y)}`));
        const [ma, mb] = [m(a), m(b)];
        const rest = [...ma];
        const erbij: string[] = [];
        for (const y of mb) { const i = rest.indexOf(y); if (i >= 0) rest.splice(i, 1); else erbij.push(y); }
        const code = (l: string[]) => { const t: Record<string, number> = {}; for (const y of l) { const c = /"code":"([^"]+)"/.exec(y)?.[1] ?? y.slice(0, 40); t[c] = (t[c] ?? 0) + 1; } return t; };
        const terug = leesOntwerp(schrijfOntwerp(om));
        const terugOud = leesOntwerp(schrijfOntwerp(g.o));
        Object.assign(uit, {
          buitenmaat: b.buitenmaat,
          matenGelijk: gelijk(a.buitenmaat, b.buitenmaat) && gelijk(a.afgeleid, b.afgeleid),
          stuklijstGelijk: Object.fromEntries(Object.keys(a.stuklijst).map((k) => [k, gelijk((a.stuklijst as Record<string, J>)[k], (b.stuklijst as Record<string, J>)[k])])),
          // de VOLLEDIGE stuklijst: alle velden van effectieveStuklijst (ook de blokken) en van berekenPapier (vellen, plaatsen, delen)
          stuklijstVolledigGelijk: gelijk({ ...sa, meldingen: null }, { ...sb, meldingen: null }),
          papierVolledigGelijk: gelijk(pa.map((p) => ({ ...p, meldingen: null })), pb.map((p) => ({ ...p, meldingen: null }))),
          papierDelen: pb.reduce((s, p) => s + p.keuzes.reduce((s2, k) => s2 + k.optie.delen.length, 0), 0),
          papierVellen: pb.reduce((s, p) => s + p.vellen.length, 0),
          karton: sb.karton.length,
          bekledingVlakkenGelijk: gelijk(ra.bekleding.map((v) => v.id), rb.bekleding.map((v) => v.id)),
          blokkenGelijk: gelijk(ra.blokken, rb.blokken),
          stappen: `${a.stappen.length} / ${b.stappen.length}`,
          stappenGelijk: gelijk(a.stappen, b.stappen),
          stappenRuwGelijk: gelijk(handleidingStappen(g.o, ra), handleidingStappen(om, rb)),
          meldingenVoor: code(ma), meldingenNa: code(mb), erbij: code(erbij), weg: code(rest),
          heenTerug: terug.ok && gelijk(terug.ontwerp, om),
          heenTerugWaarschuwingen: terug.ok ? (terug.waarschuwingen ?? []) : terug.fouten,
          oudLeest: terugOud.ok, oudLeesFouten: terugOud.ok ? [] : terugOud.fouten,
          // de weg van de app: bestand lezen en daarna omzetten
          lezenDanOmzettenGelijk: terugOud.ok ? gelijk(referentieLicht(zetOm(terugOud.ontwerp)).stuklijst, a.stuklijst) : null,
          invariantenGelijk: gelijk(Object.fromEntries(INV_CODES.map((c) => [c, INVARIANTEN[c](ra).length])), Object.fromEntries(INV_CODES.map((c) => [c, INVARIANTEN[c](rb).length]))),
          taal: om.taal, naam: om.naam, naamGelijk: om.naam === g.o.naam && b.kaart === a.kaart,
        });
      } catch (e) {
        uit.fout = String((e as Error).stack ?? e).split("\n").slice(0, 6).join(" | ");
      }
      expect(true).toBe(true);
    });
  }
  for (const g of L.filter((y) => !y.houdt && /^N(20|21|23|31|33|49|50|14|25) /.test(y.naam))) {
    it(`${g.naam}: beeldproef`, () => {
      const meet = (id: string, o: Ontwerp) => {
        const p = proefNieuw({ id, kaart: id.split("@")[0]!, variant: "standaard", maak: () => o });
        const telt = Object.fromEntries(Object.entries(p.fouten).filter(([, f]) => f.length > 0).map(([c, f]) => [c, f.length]));
        return { telt, voorbeeld: Object.fromEntries(Object.entries(p.fouten).filter(([, f]) => f.length > 0).map(([c, f]) => [c, f.slice(0, 2)])), bekend: Object.fromEntries(Object.entries(p.bekend).filter(([, n]) => n > 0)), bc2c: p.bc2c.length };
      };
      const id = g.naam.split(" ")[0]!;
      (UIT[g.naam] as Record<string, unknown>).beeld = { voor: meet(`oud-${id}@standaard`, g.o), na: meet(`omgezet-${id}@standaard`, zetOm(g.o)) };
    }, 600000);
  }
  afterAll(() => writeFileSync(process.env.NAKIJK_UIT!, JSON.stringify(UIT, null, 1)));
});
```

## Nagekeken

25 december 2026, door een onafhankelijke nakijker (een tweede agent). De proef is opnieuw gedraaid en elke "gelijk: ja/nee" van hoofdstuk 3 is vergeleken met de uitvoer: 51 van 51 kloppen. Erbij gemeten: 52 eigen gevallen (hoofdstuk 10): 48 omgezet, alle 48 gelijk in maten, volledige stuklijst en papier per deel; 3 houden de oude template (EK4); 1 is niet te vergelijken (N51). Verbeterd: hoofdstuk 6 nr. 7 en hoofdstuk 8. Geen fout in `zetOm` gevonden.
