# Bound – analyse en plan: stappenblad, platte draadstukken verdwijnen in de PDF

Datum: 3 december 2026. Aanleiding: export `thirds-tortoise-shell_steps_99.pdf` en `…_steps_hidden-knot_99.pdf`. In het eindbeeld ("Finished") is de afhechtlijn 4 → 1 niet te zien.

## 1. Wat is fout

| # | Waarneming |
| --- | --- |
| W1 | Eindbeeld: de lijn 4 → 1 is bijna onzichtbaar (een zeer lichte haarlijn). Met en zonder verborgen knoop. |
| W2 | Stap 23 toont de lijn 4 → 1 wel (vet, als huidige stap). |
| W3 | Ook gewone stapbeelden hebben de fout: stap 14 tot 17 tonen de grijze lijn 5–6 niet (stap 13 legt deze lijn). |

## 2. Oorzaak

1. De eerdere update werkt: `doneScene()` in `src/stab/teken/stappenblad.ts` voegt de afhechtlijn toe aan `sc.old`. In het SVG staat de lijn correct.
2. De fout zit in de stap SVG → PDF. `keten()` (K4) zet de eerdere draden één keer per pagina in `<defs>` als `<g id="oN">` en gebruikt per vakje `<use>`. Alleen de nieuwe draden van een vakje komen in een nieuwe groep.
3. In het eindbeeld is de afhechtlijn de enige nieuwe draad. Gat 1 en gat 4 hebben dezelfde diepte, dus de groep bevat alleen horizontale paden (`M42.44 16.62L20.69 16.62`). Het kader (bbox) van de groep heeft een hoogte van 0.
4. svg2pdf maakt van de groep een formulierobject met dat kader en knipt de inhoud op dat kader af. De streekbreedte telt niet mee. Resultaat: de lijn verdwijnt; alleen een rest van de anti-aliasing blijft over.
5. Bewijs: dezelfde export met `zetKetens(false)` geeft een PDF met de lijn 4 → 1 volledig zichtbaar.

### Waarom de tests dit niet vonden

- `s6-stappenblad-keten` vergelijkt het SVG met en zonder keten. In het SVG zijn beide gelijk en goed.
- Geen test kijkt naar het kader van een groep in `<defs>`, of naar de PDF zelf.

## 3. Omvang

Scan van alle referentiepatronen (maten 99, 148, 210, 297; 2 en 3 kolommen; met en zonder verborgen knoop): **333 groepen** met een kader van hoogte 0 (breedte 0: geen). In 10 patronen, onder andere dom-tower 55, running-fret 69, stars 78, lotus-blossom 68, tortoise 10. Elk geval is een draadstuk dat in de PDF ontbreekt.

Tortoise 99, 2 kolommen: pagina 2 (lijn 5–6 in stap 14–17) en pagina 3 (afhechtlijn in het eindbeeld).

## 4. Oplossing (voorstel)

| # | Regel |
| --- | --- |
| P1 | `keten()`: bereken het kader van elk nieuw stuk (de punten van de paden). Is de breedte of de hoogte kleiner dan 0,01 mm, dan gaat het stuk **niet** in `<defs>`. Het stuk komt direct in de pagina als `<g transform="translate(dx dy)">…</g>`, met dezelfde verschuiving als de `<use>`. |
| P2 | De keten bewaart per stuk een id **of** de tekst van het stuk. Een later vakje dat de keten volgt, schrijft het platte stuk opnieuw direct (geen `<use>`). Zo blijft de volgorde van tekenen gelijk. |
| P3 | Dezelfde controle in `blok()` (boek en arcering), als bescherming. Nu is daar geen plat blok. |
| P4 | Geen nieuwe bibliotheek, geen wijziging in svg2pdf (W7). |

Alternatieven (niet gekozen):

- Een onzichtbaar element in elke groep, zodat het kader nooit plat is. Nadeel: het hangt af van hoe svg2pdf een onzichtbaar element meet. Niet zeker.
- svg2pdf aanpassen of een fork. Nadeel: W7, onderhoud.
- De keten uitzetten. Nadeel: K4-doelen (grootte < 1 MB, < 1 s) vallen weg.

## 5. Tests

| # | Test |
| --- | --- |
| T1 | Nieuw, snel (kern, SVG): voor alle referentiepatronen, maten, 2 en 3 kolommen, met en zonder verborgen knoop: geen `<g id="o…">` in `<defs>` met een kader van breedte of hoogte < 0,01 mm. Rood vóór de fix (333), groen na de fix. |
| T2 | Nieuw, zwaar (PDF): tortoise 99 als PDF via `maakStabPdf`. Elk formulierobject (`/BBox`) heeft een breedte en hoogte > 0. |
| T3 | Bestaand: `s6-stappenblad-keten` blijft groen (het beeld is gelijk aan alles opnieuw tekenen). |
| T4 | Bestaand: `s3-pdf` (grootte < 1 MB en < 1 s) blijft groen. |
| T5 | Met de hand: export van thirds-tortoise-shell 99, met en zonder verborgen knoop. Controleer het eindbeeld (lijn 4 → 1) en stap 14 tot 17 (lijn 5–6). |

## 6. Werk

1. T1 en T2 schrijven (rood).
2. P1 tot P3 in `src/stab/teken/stappenblad.ts`.
3. Tests groen; snapshots bijwerken als nodig en noemen in CHANGELOG.md (W4).
4. CHANGELOG.md: oorzaak, omvang (333), en dat de eerdere update van het eindbeeld wel correct was.

## 7. Open vraag

| # | Vraag |
| --- | --- |
| V1 | In het eindbeeld zijn alle draden dun grijs, zonder gaten. Bij tortoise ligt de afhechtlijn op één rij met de omslag om de kop, lijn 4–5, lijn 5–6 en de omslag om de staart. Na de fix lijkt dit één lange rechte lijn. Moet de afhechtlijn in het eindbeeld opvallen (bijv. iets donkerder), of blijft alles gelijk? Voorstel: gelijk laten (het eindbeeld toont het resultaat, niet een handeling). |
