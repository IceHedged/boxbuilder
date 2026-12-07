# Blinde lezer 0.8.7 (MH13, W3)

## Stap B: de gewijzigde beelden van het herstel

De blinde lezer is een aparte agent zonder context (AG10). Hij kreeg alleen de map `docs/0.8.7/blind-b/`: 49 beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, en de 7 legenda's ("Zo lees je de tekeningen") van de handleidingen waar de beelden uit komen. De echte zinnen staan in `docs/0.8.7/blind-b-steekproef.json`, het antwoord in `docs/0.8.7/blind-b-antwoord.json`.

Beelden maken:

```
MAP=docs/0.8.7 EXPORT085=1 KAART=sieradendoos,sieradendoos-halve-maan,luikjes,theedoos,dek-op-steunen,o4,twee-openingen,naaidoos-duim ZWAAR=1 npx vitest run tests/h27-export-085.zwaar.test.ts
RECEPT='^samen\.dekPlaatsen' ONTWERPEN=dek-op-steunen node scripts/blind-085.cjs docs/0.8.7/svg <map> <lijst>
```

(en zo per ontwerp: Luikjes `^(samen\.klepPlaatsen|bak\.buiten:bak\.buiten)`, Theedoos `^samen\.dekseltjePassen`, Sieradendoos `^bak\.buiten:bak\.buiten`, Sieradendoos met halve maan `^karton$`, Twee openingen `^(bak\.buiten:bak\.buiten|samen\.dekPlaatsen)`, O4 `^samen\.ladePassen`; daarna samengevoegd en gemengd.) Nieuw in de export: `dek-op-steunen` (reeks 127, HS1) en `o4` (HS8).

### De gewijzigde beelden

| Beeld | Wijziging | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- | --- |
| Dek op steunen 18a, Twee openingen 16a | HS1: dek omgedraaid, lijm op de onderkant | Draai de bovenkant om. Smeer lijm op de onderkant, langs de randen. | Breng lijm aan op DK1 en draai hem om, naast de doos | gelijk in handeling en deel (de lijm op het dek, niet op de steunen); de lezer zag niet op welke kant (B-6) |
| Luikjes 27a | V125: KS1 naast de plaat | Smeer lijm op de buitenkant van de scharniersteun KS1. | Breng lijm aan op KS1 (vast aan klep KL1) | gelijk |
| Luikjes 27b | V125 | Zet de klep in het vak, de scharniersteun tegen de achterwand. | Laat klep KL1 met KS1 omlaag in het vak | gelijk |
| Luikjes 27c | (V125 gold hier niet) | Druk de scharniersteun KS1 tegen de achterwand; laat drogen onder gewicht. | Druk klep KL1 aan op zijn plaats en laat 24 uur drogen | **verschil in deel**: KS1 stond niet in het beeld. Hersteld: ook "klep aandrukken" krijgt `codeNaast` (test in `tests/h27-herstel-087.test.ts`) |
| Theedoos 16a | V126: deksteunen gestippeld | Leg het dekseltje op de deksteunen in vak 1, 2 en 3. | Leg de drie dekseltjes DS1 op de vakken | gelijk |
| Theedoos 16b | V126 | Klaar: het dekseltje ligt los en vlak in vak 1, 2 en 3. | Druk de drie dekseltjes omlaag zodat ze vlak liggen | gelijk in deel en plaats; "controleren" las als "aandrukken" (bekend punt B-4 van 0.8.6) |
| Sieradendoos met halve maan 1b | V107: maat tot het midden | Snijd een halve maan van 20 × 10 uit LH1, midden 126,5 mm van links. | Snij in LH1 een halfronde uitsparing van 20 mm op 126,5 mm | gelijk; de lezer twijfelde nog of 126,5 tot het midden loopt (B-7) |
| Sieradendoos 3a–3h | V99: de naad achter-links, de omslag 180° om de opening | (8 zinnen) | 3a, 3b, 3c, 3d, 3e, 3f, 3h gelijk | 3g: echt "Vouw de omslagen om de randen van de opening", de lezer "vouw P1 aan de voorrand over A naar binnen": zelfde plaats en handeling, maar hij zag de opening niet als opening (B-8) |
| Twee openingen 3a–3i | V133, V134 | (9 zinnen) | handeling en deel gelijk; volgorde van de flappen soms onduidelijk | gelijk (B-9) |
| O4 16a, 16b | HS8: papier zichtbaar, geen lijm | Schuif de lade (helemaal) in vak 1. | Schuif de lade in de doos | gelijk; in 16b zag de lezer een symbool dat hij als "omdraaien" las (B-10) |

Maat MH13: een verschil in handeling, deel of plaats is een fout. Eén fout (Luikjes 27c) is hersteld.

### Wat de lezer verder zag (open, met voorstel)

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| B-6 | Dek op steunen 18a | De lijm "langs de randen" is een dikke rand zonder arcering; de lezer zag niet op welke kant. | De lijm op een omgedraaid deel ook arceren (zoals een vel). Later, met B-5 van 0.8.6. |
| B-7 | Halve maan 1b | Tot het midden of tot de rand? (zelfde vraag als K-1 in 0.8.6) | Een kleine middellijn in de boog waar de maat eindigt. |
| B-8 | Sieradendoos 3g | De opening onder in de voorwand heeft geen code; de lezer las "A" (de bodem door de opening) als de voorwand. | Het label van de wand (WB1) ook in dit beeld. |
| B-9 | Bekleden van een strook (13c–13g, 3c–3g) | Bij twee of meer pijlen: welke flap eerst. | Bestaand punt van de strookbeelden; niet in de omvang van 0.8.7. |
| B-10 | O4 16b | Een symbool bij "helemaal inschuiven" las als "omdraaien". | Nakijken bij stap H (ladevanger). |

### Ronde 2 (Luikjes 27a–27c, na de herstelling)

Drie beelden in `docs/0.8.7/blind-b2/` (zinnen: `blind-b2-steekproef.json`, antwoord: `blind-b2-antwoord.json`).

| Beeld | Echte zin | De lezer | Uitkomst |
| --- | --- | --- | --- |
| 27a | Smeer lijm op de buitenkant van de scharniersteun KS1. | Smeer lijm op de zijkant KS1 van het luikje KL1, naast de doos. | gelijk |
| 27b | Zet de klep in het vak, de scharniersteun tegen de achterwand. | Zet KL1 met KS1 omlaag in het vak, met KS1 tegen wand SK. | handeling en deel gelijk; plaats: de lezer noemt het schot SK (B-11) |
| 27c | Druk de scharniersteun KS1 tegen de achterwand; laat drogen onder gewicht. | Wrijf KS1 vast tegen SK en laat 24 uur drogen. | deel nu gelijk (KS1); plaats als 27b (B-11) |

| # | Beeld | Verschil | Voorstel |
| --- | --- | --- | --- |
| B-11 | Luikjes 27b, 27c | De wand waar KS1 tegen komt heeft geen code in het beeld; de lezer nam het dichtstbijzijnde label (SK). | De code van de gastheer (de achterwand) in het beeld, zoals "op B". Klein; met B-8. |
