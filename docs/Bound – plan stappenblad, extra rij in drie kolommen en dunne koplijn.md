# Bound – plan stappenblad: extra rij in drie kolommen en dunne koplijn

Datum: 2026-12-03. Module: StabApp Studio (`src/stab/`). Status: plan, nog geen code.

## 1. Opdracht

1. Het stappenblad in 3 kolommen krijgt een extra rij vakjes onderaan pagina 1.
2. Maak daarvoor de titel en de legenda kleiner en smaller (alleen in 3 kolommen).
3. Vervang de gestreepte lijn onder de kop door een dunne, ononderbroken lijn. Doe dit in het stappenblad met 2 kolommen en in het stappenblad met 3 kolommen.

## 2. Wat de code nu doet

Bestand: `src/stab/teken/stappenblad.ts`, functie `maakStappenbladIn` en functie `legend`.

Kop op pagina 1 (maten in mm vanaf de bovenkant, A4 staand, marge 5):

| Deel | Nu |
|---|---|
| Titel | Libron-Bold 24 pt, basislijn op 13 |
| Ondertitel | Libron-Regular 9,5 pt, basislijn op 19,5 |
| Lijntekening (`mini`) | 50 mm breed, rechts |
| Koplijn | 1,3 pt, `CUR`, streepjes `[4, 2.5]`, op 24 |
| Legenda | kader van 10 mm hoog (28–38), tekst 7 pt, noot 6,6 pt |
| Ruimte tot de vakjes | `VGAP` = 4 |
| Eerste rij vakjes | begint op 42 |

- Pagina 1 gebruikt 37 mm voor kop en legenda. Pagina 2 en verder hebben geen kop.
- Het aantal rijen: `rows = floor((ty − m + VGAP) / (PH + VGAP))`.
- De hoogte van een vakje (`PH`) is niet vast. `PH` komt uit `Geom` en hangt af van het patroon (rugmaat, diepte van de gaten, zoom) en van het aantal regels van het onderschrift.

### Meting: lotus 210, 3 kolommen (referentie)

Bron: `tests/stab/referentie/lotus/210/pdf/steps_3col.json`.

- Afstand tussen de rijen: 45,65 mm. Dus `PH` = 41,65 mm.
- Pagina 1: 5 rijen (15 vakjes). De laatste rij stopt op 266,2 mm. Vrij tot de marge (292): 25,8 mm.
- Een extra rij heeft 45,65 mm nodig. Er is 19,9 mm te weinig.

### Berekening: patroon zonder zoom, rug 210, gaten 15 mm diep

- `PH` ≈ 33,7 mm. Nu: 6 rijen op pagina 1. Vrij: 27,8 mm. Te weinig: 9,9 mm.

Conclusie: een kop die ongeveer 20 mm lager is, geeft in beide gevallen een extra rij.

## 3. Ontwerp: compacte kop voor 3 kolommen

### 3.1 Maten (mm vanaf de bovenkant)

| Deel | 2 kolommen (blijft) | 3 kolommen (nieuw) |
|---|---|---|
| Titel | 24 pt, basislijn 13 | 16 pt, basislijn 11 |
| Ondertitel | 9,5 pt, eigen regel (19,5) | 8 pt, grijs (`GREY`), op dezelfde regel als de titel, 4 mm na de titel |
| Lijntekening | 50 mm breed | 40 mm breed, tussen 5 en 13 |
| Koplijn | 0,5 pt, ononderbroken, op 24 | 0,5 pt, ononderbroken, op 14 |
| Legenda | kader 10 mm, tekst 7 pt | geen kader, 1 regel van 5 mm (15,5–20,5), tekst 5,8 pt, noot 5,5 pt cursief |
| Lijntjes in de legenda | 9 mm | 6 mm |
| Ruimte tot de vakjes | 4 | 2,5 |
| Ruimte tussen de rijen | 4 | 3 |
| Eerste rij vakjes | 42 | 23 |

Schets van de compacte kop (3 kolommen):

```
 5 ┌──────────────────────────────────────────────────────────────┐
11 │ Lotus   56 holes · 153 steps · thread 11.9 × spine   [mini]   │
14 ├──────────────────────────────────────────────────────────────┤  0,5 pt, ononderbroken
18 │ ─ earlier  ━▶ this step  ┄ hidden  ⟶ needle     front cover … │  5,8 pt, geen kader
23 │ ┌────────┐ ┌────────┐ ┌────────┐                              │
   │ │   T    │ │   1    │ │   2    │   …                          │
```

### 3.2 Regels

- R1: De compacte kop is alleen voor 3 kolommen. Het stappenblad met 2 kolommen houdt de kop en de legenda van nu.
- R2: Past de titel met de ondertitel niet naast de lijntekening (breedte > 200 − 40 − 4 = 156 mm), dan staat de ondertitel op een tweede regel (8 pt, basislijn 15). De koplijn gaat dan naar 17,5 en alles daaronder 3,5 mm omlaag.
- R3: `simple` (alleen titel en lijntekening): geen ondertitel. De kop heeft dezelfde maten als in 3.1.
- R4: De legenda staat op 1 regel, ook met het extra item "inside the block" (verborgen knoop). Schatting van de breedte met 5 items: ongeveer 175 mm. Dat past in 200 mm. Past de noot niet, dan staat de noot op 2 regels rechts (zoals nu), binnen dezelfde 5 mm.
- R5: Een vakje wordt niet kleiner. De extra rij komt alleen als hij past. De formule voor `rows` blijft, met de nieuwe ruimte tussen de rijen.
- R6: Geen vakje komt onder de marge van 5 mm.

### 3.3 Controle met de maten

- Lotus 210: ruimte van 23 tot 292 = 269 mm. `rows = floor((269 + 3) / (41,65 + 3))` = 6. Rest: 4 mm. Resultaat: 18 vakjes op pagina 1 (was 15).
- Voorbeeld zonder zoom (`PH` 33,7): `floor(272 / 36,7)` = 7 rijen (was 6). Resultaat: 21 vakjes (was 18).
- Pagina 2 en verder (lotus): 6 rijen, met 3 mm tussen de rijen. Een 7e rij past niet (nodig: 309,6 mm, er is 287 mm).
- Aantal pagina's van lotus 210 blijft 9 (155 vakjes: 18 + 8 × 18). Bij andere patronen kan het 1 pagina minder zijn.

Let op: met R2 (ondertitel op een tweede regel) begint de eerste rij op 26,5. Lotus 210 heeft dan geen extra rij (te weinig: 0,6 mm). Zie open vraag V1.

## 4. Koplijn: dun en ononderbroken (2 en 3 kolommen)

Nu (`maakStappenbladIn`):

```ts
c.lijn([[m, y], [PAGE_W - m, y]], 1.3, CUR, [4, 2.5], 0);
```

Nieuw:

```ts
// S3 (plan stappenblad 3 kolommen): koplijn dun en ononderbroken (was 1,3 pt gestreept)
c.lijn([[m, y], [PAGE_W - m, y]], 0.5, INK, undefined, 0);
```

- 0,5 pt = 0,18 mm. Kleur `INK` (#1A1A1A).
- Verander de andere streepjes niet. De streepjes in de legenda ("hidden") en in de knoopdoorsnede hebben een betekenis.

## 5. Stappen in de code

Alle stappen in `src/stab/teken/stappenblad.ts`, tenzij anders vermeld.

1. Zet in `Layout` en `LAYOUTS` een nieuw veld `vgap` (2: 4 mm, 3: 3 mm). Vervang de vaste `VGAP` door `g.lay.vgap * mm` in de berekening van `rows` en van `y`.
2. Maak een tabel `KOP` per aantal kolommen met de maten uit 3.1: `titel`, `sub`, `subNaast`, `mini`, `lijnY`, `legendaH`, `legendaTekst`, `legendaNoot`, `legendaLijn`, `legendaKader`, `naLegenda`.
3. Zet de kop in een eigen functie `kop(c, inst, H, frames, thread, ncols, simple, hidden): number`. De functie tekent titel, ondertitel, lijntekening, koplijn en legenda. De functie geeft `ty` terug: de bovenkant van de eerste rij vakjes.
4. Pas R2 toe in `kop`: meet de breedte met `breedtePt` (titel + 4 mm + ondertitel). Is de breedte te groot, zet de ondertitel op een tweede regel.
5. Geef `mini` de breedte uit `KOP` (50 of 40 mm).
6. Geef `legend` een parameter `maat` (hoogte, tekstgrootte, grootte van de noot, lengte van de lijntjes, kader ja/nee). Teken het kader alleen als `kader` waar is. Gebruik voor de afstanden tussen de items de tekstgrootte uit `maat` (niet meer vast 7,0).
7. Vervang de gestreepte koplijn (hoofdstuk 4).
8. Zet bij elke nieuwe regel een verwijzing in een commentaar (CLAUDE.md, W2), bijvoorbeeld `// S3-K1: compacte kop alleen bij 3 kolommen`.
9. Werk de beschrijving bovenaan het bestand bij (regel 2–5): "3 kolommen: compacte kop".
10. `maakVakje` (Studio) verandert niet. `Geom` verandert niet.
11. Schrijf de wijziging in `CHANGELOG.md` (W4): de kop van 3 kolommen wijkt nu bewust af van de Python-referentie.

## 6. Tests

### 6.1 Bestaande tests die veranderen

- `tests/stab/s3-stappenblad.test.ts` vergelijkt de teksten met de Python-referentie (binnen 0,3 mm). Voor 3 kolommen werkt dat niet meer: alle vakjes schuiven op.
  - 2 kolommen en `simple`: geen verandering. De test blijft. (De vergelijking telt alleen teksten. De koplijn is geen tekst.)
  - 3 kolommen: vergelijk `verslag` zonder `pages` (frames, zoomed, window_mm, scale, split blijven gelijk). Controleer `pages ≤ referentie`.
  - 3 kolommen: vergelijk de teksten per vakje, ten opzichte van de linkerbovenhoek van het vakje. Maak daarvoor een hulpfunctie `vergelijkVakjes` in `tests/stab/helpers/pdfvergelijk.ts`. De volgorde van de vakjes is in beide gelijk.
- `tests/stab/s6-stappenblad-keten.test.ts`: geen verandering verwacht. Draai de test.
- `s3-pdf.zwaar.test.ts` en `s8-snelheid.test.ts`: draai de tests. De grenzen (< 1 MB, < 1 s) blijven.

### 6.2 Nieuwe tests: `tests/stab/s10-stappenblad-kop.test.ts`

1. Lotus 210, 3 kolommen: pagina 1 heeft 6 rijen (18 vakjes). Was 5 rijen.
2. Alle gevallen in `referentie/index.json`, 2 en 3 kolommen, met en zonder `simple`: de onderkant van elk vakje is ≥ 5 mm boven de onderrand.
3. Alle gevallen, 3 kolommen: pagina 1 heeft niet minder vakjes dan de referentie.
4. De koplijn: geen `stroke-dasharray`, `stroke-width` 0,18 mm (± 0,01), in 2 en 3 kolommen en in `simple`.
5. Legenda in 3 kolommen: alle items op 1 basislijn, met en zonder verborgen knoop. Geen tekst buiten 5–205 mm.
6. Titel en ondertitel raken de lijntekening niet (vakken van de tekst en van `mini` overlappen niet). Test met een lange titel (R2).
7. 2 kolommen: alle teksten van de kop staan op dezelfde plaats als in de referentie (de kop verandert niet).

## 7. Open vragen

- V1: Een patroon met een lange titel (R2) of een hoog vakje mist de extra rij soms met een paar mm. Mag de ruimte tussen de rijen dan omlaag tot 2 mm, alleen op pagina 1? Voorstel: nee. De vakjes blijven gelijk verdeeld over alle pagina's.
- V2: De legenda in 3 kolommen heeft geen kader. Is dat goed, of wilt u een dun kader van 5 mm hoog?
- V3: Moet de ondertitel in 3 kolommen korter? Voorstel: "(210 mm spine)" weglaten, want de titel van het bestand noemt de rugmaat al. Dan past R2 minder vaak.
