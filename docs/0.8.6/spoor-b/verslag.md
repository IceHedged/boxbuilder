# Bouwplan 0.8.6, spoor B: verslag

Tak `0.8.6-spoor-b` (vanaf `0ed2d62`, STOP 1). Stap H (plak 3, de opening: H30, OP1–OP9, MD14, MD15) en stap K (H27, GP3: halve maan en duimuitsparing). Alles op een proefplaat zonder module: voorwand B 244 × 72 met een gat 70 × 56 op 166 en 8 (DT2), t = 2, o = 15; het front LF 253 × 37,5 met een halve maan.

## Werkwijze

Eerst de twee testbestanden, rood: `tests/h30-opening.test.ts` en `tests/h27-greep.test.ts` (alleen een `describe` voor GP3). Rood met "Cannot find module '../src/boxbuilder/kern/bouwstenen/opening'" en "… /bouwstenen/uitsparing". Daarna gebouwd tot groen.

Twee fouten zaten in de tests zelf, niet in de regels: (1) de tests riepen `vertaal(taal, sleutel, waarden)` aan, maar `vertaal` vult geen waarden in; nu `vul(vertaal(…), waarden)`, zoals `teksten()` in pdf/handleiding.ts. (2) "het laagste punt van de boog" zocht in de hele vorm en vond een hoek van de plaat; nu alleen de punten van de boog. Geen verwachting is losser gemaakt.

## H1: OP7, de vorm van een plaat met een gat

**Keuze: gesplitste blokken zonder naad** (niet een echte gatvorm in `Blok3D`).

- `gatBlokken` (bouwstenen/opening.ts) knipt de plaat langs elke rand van elk gat over de hele plaat (een raster); de vakken in het gat vallen weg. Eén gat: 8 blokken, ids `B1-g1` … `B1-g8`, elk met `stuk: "B1"` (nieuw, optioneel veld van `Blok3D`).
- Waarom: elke bestaande controle werkt met dozen (botsing, overlap, contact, baan, BC2, zicht). Met de delen zien zij het gat zonder één regel extra; een echte gatvorm zou elke controle een uitzondering geven. Een blok met de omvattende doos zou met het deurtje botsen.
- De test die de keuze draagt: `H1, de keuze: gesplitste blokken. Een blok met de omvattende doos botst met het deurtje; de delen niet` (overlapVolume van het deurtje met de hele plaat > 1000 mm³, met de delen 0).
- Zonder naad: `kern/stuk.ts`. `stukNaden` geeft de zijvlakken tussen twee delen ("binnen": niet tekenen) en per rand of het een naad is (geen lijn); `veelhoekenVan` (raster.ts) neemt ze over, zoals `strookNaden` (BB8a). `stukRanden` geeft 3D de randen van het stuk zonder naden, samengevoegd; `drie-d/weergave.ts` tekent die in plaats van `EdgesGeometry` voor blokken met `stuk`.
- Tests: "de delen vullen de plaat min het gat", "beeld zonder naad", "3D zonder naad: 12 + 12 randen", "BC2 door een gat".

## H2: gat en uitsparing (OP1–OP9, MD14, MD15)

| Regel | Waar | Test (h30-opening) |
|---|---|---|
| OP1, OP2 | `soortOpening` | OP2: vol / uitsparing / gat |
| OP3 (V17: 8 / 10 / 20) | `OPENING`, `plaatsOpeningen`, weigeringen `openingLaag`, `openingSmal` | DT2 (166, 8, 70 × 56), twee lades (130,5 / 141 / 196), grenzen, weigering 19 < 20 |
| MD14 | `Plaat.gaten?: Gat[]`, `Gat = {x, y, l, b}` (karton.ts), `metGaten` | MD14 |
| MD15 | `Opening.x0?`, `x1?` (vlakken.ts); strook in vormen.ts | MD15 |
| OP4 | `plaatToevoeging` ("met gat 70 × 56", "met uitsparing"); kartonindeling op de omvattende rechthoek; snijoverzicht houdt een plaat met gat apart | 3 tests |
| OP5 | `gatenOpVel`, `tekenAftekening` (omtrek, 166, 8, 70 × 56), `tegelSvg` (print 1:1, omtrek) | 3 tests |
| OP6, V33 | `gatFlappen` (t + o, ten hoogste de halve opening), `gatLijnen`, `flapVormen`; uitslag van een strook (vormen.ts) en van een veelhoek/vrij-plaat (schuin.ts) | 4 tests |
| OP7 | zie H1 | 5 tests |
| OP8 | recept `openingSnijden` (kern/instructie/opening.ts) | 2 tests |
| OP6 recept | `papierInsnijden`: (a) insnijden van hoek naar hoek, flappen afsnijden op 17; (b) omvouwen (8 stukken: 4 flappen, elk tegen de rand en op de binnenkant) | 1 test |
| OP9 | `inv7` (invariantfunctie, op een proefgeval) | 2 tests |

Uitvoer: `npx vitest run tests/h30-opening.test.ts tests/h27-greep.test.ts` → **2 bestanden, 33 tests groen, 329 ms** (h30-opening: 26 tests; de traagste 5 ms).

## K: halve maan en duimuitsparing (GP3)

- `bouwstenen/uitsparing.ts`: `halveMaan(p, straal = 10, midden = lengte / 2)`: de boog van D7 (BOOGSTAP 10°, 19 punten) in de bovenrand; de plaat houdt haar omvattende rechthoek; `uitsparingen = [{x: midden − r, y: H − r, l: 2r, b: r}]`; OP3: minder dan 8 tot een zijrand geeft een fout. `duimuitsparing` = dezelfde vorm (korte wanden van een losse bak). `halveMaanDeel` geeft het polygoondeel voor BK4.
- Niet gekoppeld aan `kern/modulair/`; geen greep-UI.
- Tests (h27-greep, 7): 19 punten, midden 126,5 / uitsparing 116,5 × 27,5 / 20 × 10, MT11 (de boog van D7, gedraaid), duimuitsparing 116 × 50,5 (midden 58), BK4 (inkepingen om de 10°), OP5 + OP8 (116,5, 27,5, 20 × 10; de zin), en OP5 in de aftekentekening: geen inzet per stukje boog (zonder de opgave van de uitsparing blijft de tekening gelijk, G1).

## Beelden

Gemaakt met `ZWAAR=1 EXPORT086B=1 npx vitest run tests/h30-beelden-export.zwaar.test.ts` (1,2 s), PNG met `SCHAAL=1 node scripts/svg-naar-png.cjs docs/0.8.6/spoor-b/svg/proefplaat docs/0.8.6/spoor-b/png/proefplaat`. Elke PNG bekeken.

| Beeld | SVG | PNG |
|---|---|---|
| 1a opening snijden (B, gat 70 × 56 op 166 en 8) | `docs/0.8.6/spoor-b/svg/proefplaat/01.svg` | `docs/0.8.6/spoor-b/png/proefplaat/01.png` |
| 2a halve maan snijden (LF) | `…/svg/proefplaat/02.svg` | `…/png/proefplaat/02.png` |
| 3a papier in de opening insnijden, 3b flappen omvouwen | `…/svg/proefplaat/03.svg` | `…/png/proefplaat/03.png` |
| aftekentekening van B en LF (OP5) | `…/svg/proefplaat/04-aftekening.svg` | `…/png/proefplaat/04-aftekening.png` |

Blinde lezer (AG5, MH10): `RECEPT='.*' ONTWERPEN=proefplaat node scripts/blind-085.cjs docs/0.8.6/spoor-b/svg docs/0.8.6/spoor-b/blind docs/0.8.6/spoor-b/blind-steekproef.json` → 4 uitgeknipte beelden in `docs/0.8.6/spoor-b/blind/` (zonder zin); de zinnen in `docs/0.8.6/spoor-b/blind-steekproef.json`. De blinde lezer zelf is niet gedraaid.

## Gedeelde bestanden (AG3: alleen toegevoegd)

- `src/i18n/nl.json`, `src/i18n/en.json`: 13 sleutels elk, naast verwante sleutels: `stuklijst.metGat`, `stuklijst.metGaten`, `stuklijst.metUitsparing`, `weiger.openingLaag.reden/remedie`, `weiger.openingSmal.reden/remedie`, `beeld.openingSnijden`, `beeld.uitsparingSnijden`, `beeld.openingenSnijden`, `beeld.papierInsnijden`, `beeld.papierInsnijdenTwee`, `beeld.papierOmvouwen`.
- `src/boxbuilder/teken/handleiding.ts`: het snijoverzicht tekent een gat; de stuklijst op het voorblad noemt "met gat l × b" / "met uitsparing" (alleen bij een plaat met gat of uitsparing).
- Niet aangeraakt: `onderdelen.ts`, `ontwerp.ts`, `type.ts`.
- Verder gewijzigd (binnen de toegestane mappen): kern/bouwstenen/karton.ts, kern/ruimte.ts, kern/instructie/raster.ts, kern/bekleding/{vlakken,vormen,schuin}.ts, kern/snijoverzicht.ts, teken/aftekentekening.ts, teken/tegel.ts, pdf/handleiding.ts (gaten naar de aftekening en de print 1:1), drie-d/weergave.ts (OP7). Nieuw: kern/bouwstenen/opening.ts, kern/bouwstenen/uitsparing.ts, kern/stuk.ts, kern/instructie/opening.ts.

## Klaar

- `npm test`: **162 bestanden groen, 2 overgeslagen; 3858 tests groen, 44 overgeslagen; 36,7 s** (< 45 s). De 26 referenties zijn niet bijgewerkt en groen (G1).
- `npm run check`: **0 fouten, 0 waarschuwingen** (1440 bestanden).
- `npx vitest run tests/h30-opening.test.ts tests/h27-greep.test.ts`: 33 groen, 329 ms.

## Open vragen (SP6), elk met een voorstel

1. **De flap van een gat steekt over de rand van de plaat.** OP6/V33: flap = t + o = 17, ten hoogste de halve opening. Bij DT2 ligt het gat maar 8 van de onder- en bovenrand (OP3); op de binnenkant ligt dan 15 papier, 7 meer dan er karton is (zichtbaar in beeld 3b). Voorstel: V33 uitbreiden: ten hoogste de halve opening **en** ten hoogste t + (de afstand tot de plaatrand) − 1 (H3: 1 mm van de rand); bij DT2 onder en boven 9, links 17, rechts 9. Niet zelf ingevuld.
2. **`Plaat.uitsparingen`** (naast MD14 `gaten`): toegevoegd omdat OP4/OP5 de omvattende rechthoek van een uitsparing nodig hebben en die niet betrouwbaar uit `vorm` te halen is. Optioneel, G1/G2-veilig. Voorstel: opnemen in MD14.
3. **"Hoeken volgens H3" en "van hoek naar hoek" (OP6)** bij een rechthoekig gat: gebouwd als insnijden precies van hoek naar hoek (de diagonalen), zonder H3-inkeping in de hoek van het gat. Voorstel: zo laten; H3 geldt voor de buitenhoeken.
4. **De lijnen van het gat in de uitslag**: de vouwlijnen en de sneden van het gat staan in de papieruitslag (als vouwlijnen en sneden). Het recept snijdt het papier pas in na het plakken. Voorstel: de sneden van het gat naar `naDrogenSnijden` (bestaat al), zodat niemand ze vóór het plakken snijdt.
5. **De zin van de halve maan noemt 116,5 van links** (de linkerkant van de omvattende rechthoek, OP5), GP3 noemt het midden 126,5. Voorstel: de zin noemt het midden ("met het midden op 126,5 mm van links"); de maten blijven volgens OP5.
6. **MD15: x0 en x1** zijn gemeten vanaf de linkerrand van de wand, van buiten gezien; de strook loopt van buiten gezien van rechts naar links, dus in de strook x = rib + wand − x. Voorstel: zo vastleggen in MD15.
7. **Meer gaten in één plaat** (OP8 zegt "één beeld per plaat"): één beeld met alle maten en de zin `beeld.openingenSnijden` ("Snijd de {n} openingen uit {code}, op de maten in het beeld."); stuklijst "met {n} gaten" (`stuklijst.metGaten`). Voorstel: akkoord, of één beeld per gat.
8. **Niet ondersteund**: een volle opening of een uitsparing aan de bovenrand in de strook (strookRondom kent de uitsparing aan de onderrand en het gat); een gat in een veelhoekplaat (fout, OP7). Voorstel: pas bouwen als een module het vraagt.
9. **INV7 en `stuk` zijn niet gekoppeld** aan `invarianten.ts` en de modules (kern/modulair valt buiten spoor B). Voorstel: de integrator roept `inv7` aan met de openingen van de cel en `gatBlokken` voor de wand.

## Wat niet goed ging

- De aftekentekening op het hele vel (schaal ± 0,68): de labels van de gatmaten (8 bij de rand, 27,5 naast 20 × 10) raken elkaar of de rand; zij gaan nog niet door het bestaande systeem dat labels uit elkaar houdt. De print 1:1 heeft dit niet.
- In beeld 1a ligt het opgetilde stuk karton half over de maat 70.
- De 3D-weergave (weergave.ts) is alleen getypecontroleerd, niet in de app bekeken (geen UI in spoor B); de textuur van papier op een stuk van meer blokken kan per blok verspringen (UV per blok).
