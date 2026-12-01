# Notitie: mockup UI-vernieuwing StabApp Studio

1 dec 2026. Bij "Bound – plan UI-vernieuwing StabApp Studio (mockups, werkbalk, menu's, palet).md", stappen K1 t/m K7. Er is geen code van Bound veranderd en geen PNG.

Artifact: https://claude.ai/artifact/H9cMabynJuNZH6pMxRKC15 (privé; delen via Share).

## Besluiten van de gebruiker (1 dec, na K7)

1. **Selectiefilter:** drie keuzes blijven (alles, gaten, lijnen en omslagen), zoals de code. De mockup is aangepast.
2. **Nieuwe taalsleutels:** akkoord.
3. **Gereedschap T** heet Afhechtlijn.
4. **"Genaaid als"** komt uit de kern: akkoord.
5. **Garen (`rope`)** is nu een klos met draad, naar het voorbeeld van de gebruiker.
6. **Het lege Design-canvas** is verwijderd.
7. **Bibliotheek:** de miniaturen tonen de omslagen om kop, staart en rug (en schuine omslagen). De echte versie moet dat ook doen.

## Wat klaar is

- **K1** De lijst van hoofdstuk 3 naast `src/stab/ui/` en `src/i18n/nl.json` gelegd. Verschillen: zie hieronder.
- **K2** 80 iconen in `img/icons/ui/*.svg`: de 34 omgezette PNG's (`patterrns` heet `patterns`) en 46 nieuwe, waaronder `naaiproef-toevoegen` (klos met plus) en `naaiproeven` (klos met vinkje). Raster 24, lijn 2,5, pijlpunt 6,5 × 4,5 (IR3). Generator: `docs/ui-mockup/iconen.py`.
- **K3** De tokens van hoofdstuk 5 in één CSS-blok (bovenaan `bron.html`), plus `--schaduw`.
- **K4** Raamwerk M1, ook op 1280 × 720. Vier rondes opmerkingen van de gebruiker verwerkt.
- **K5** M2 t/m M14, plus M13·wikkel (het tandwielpaneel van de wikkel) en op M2 alle toestanden van de optiezone, de toasts, het hoekmenu en de vergelijking twee/drie rijen (V4).
- **K6** Controles MC1–MC7, gemeten met `docs/ui-mockup/controle.js` (Playwright). Uitkomst ook in de tab K6 van de mockup.
- **K7** Deze notitie en het artifact.

Opnieuw bouwen: `python3 iconen.py <repo>/img/icons/ui`, dan `python3 bouw.py <map> <repo>` (zie de paden bovenaan `bouw.py`). Gegevens komen uit `tests/stab/referentie/` (lotus 210, stars 210, de motieven, de template-PNG).

## Controles

| # | Uitkomst |
| --- | --- |
| MC1 | 12 woorden buiten de menubalk (Exporteren · Klik kiest · Shift erbij · x d mm · mm · naaibaar · cm · mm). De labels kop, staart en rugkant op het canvas zijn niet meegeteld. |
| MC2 | Canvas 90,0 % op 1440 × 900 (87,5 % op 1280 × 720). |
| MC3 | 31 van 31 regels van 3.1 en 3.2 gevonden; lijst in tab K6. |
| MC4 | 478 knoppen met alleen een icoon, alle met een tooltip. |
| MC5 | 0 kleuren buiten de tokens, 0 teksten in vermiljoen. Het templatevoorbeeld in M13 is de echte PDF (KL6). |
| MC6 | Werkbalk op 1280 px op één regel (36 px), op alle schermen. |
| MC7 | 17 pijlen, alle met dezelfde punt als `repeat` (M15, bovenaan). |

## K1: verschillen tussen code en plan

1. Gereedschap T heet in `nl.json` "Afhechtlijn", in het plan "Bindlijn". De mockup gebruikt "Afhechtlijn".
2. Selectiefilter: de code heeft drie keuzes (alles, gaten, lijnen; omslagen vallen onder lijnen), het plan vier. Besluit: drie.
3. Formaat wijzigen in de Bibliotheek (FW1) staat in de code, niet in 4.3. Toegevoegd aan Bewerken en de werkbalk van de Bibliotheek.
4. De wikkel heeft meer opties dan 4.4 noemt (vellen, gemengd vel, stempelvak, rugkant, voorkant rechts, Japanse naam, Buiten/Binnen uit 0.7.3, afdrukken). Alle staan in M13·wikkel.
5. Meldingen met een actieknop ("Fix", reservekopie) bestaan; de toast heeft daar een knop voor (M2).
6. Het hoekmenu bij de cursor (welke omslag) staat niet in hoofdstuk 3; getoond in M2.
7. Ctrl+N, Ctrl+O en Ctrl+E bestaan nog niet in de Studio. I en U (0.7.2) zijn overgenomen.

## Keuzes die ik zelf maakte

- Gewone HTML-pagina, niet het Design-type: één interactieve pagina met schermwisselaar, versleepbare vensters en metingen in de browser.
- Hoofdstuk 9, standaardkeuzes: V1 (`repeat` = Omdraaien, Opnieuw = gespiegelde `undo`), V2 (Beeld › Taal), V3 (alleen StabApp Studio), V4 (twee rijen; drie rijen ter vergelijking in M2), V5 (Zoom grijs, optioneel). V6: 0.8.0 (besluit van de gebruiker).
- Korte hulptekst in de statusbalk ("Klik kiest · Shift erbij"); de hele tekst in de tooltip. Nodig voor MC1.
- Zelf gekozen sneltoetsen: F1 (Sneltoetsen…), Ctrl++ en Ctrl+− (zoomen), F2 (Hernoemen in de Bibliotheek), Enter (Openen in Studio).
- Libron mist ▾ ▸ ✓ ● ▲ ⋮ → en —; die zijn kleine SVG's of weggelaten.
- Bindingsdiepte 40 mm (lotus heeft er geen; 40 is de standaard van de Studio). Zoom in % van 96 dpi.
- M3 gebruikt Stars 210 (lotus heeft geen kruisingen). M6 heeft een los gat 57 om fouten te tonen. M8 zet Lotus flower op x 200, zodat twee gaten op de staartrand vallen.
- Spook in vermiljoen (CV3), niet in grijs (FW6 van 0.7.2): CV3 is de nieuwere regel.
- Sterren in de Bibliotheek, versies en notities zijn voorbeeldwaarden; de rest komt uit de referentie.
- Token `--schaduw` (inkt 14 %, doorzichtig) toegevoegd voor de schaduw van menu's en vensters.
- Op verzoek van de gebruiker:
  - geen onderstreepte letters in de menubalk (DM7);
  - geen gereedschapsknop met ▾ in de optiezone;
  - geen Hand in het gereedschapsvenster (GV2);
  - Gereedschap is een moersleutel.
  - Bibliotheek, Studio, Kalibreren, Gereedschap, Rij van kopieën en Garen zijn gevulde vormen zoals de originelen of de voorbeelden. Dat wijkt af van IR4.

## Open punten

1. Nieuwe taalsleutels toevoegen bij de bouw: korte hulpteksten (`stab.studio.hintKort.*`), "Module van selectie", de namen van de vensters, de teksten van de toasts.
2. "Genaaid als" in de optiezone komt uit de kern (de mockup toont 28 → 28).
3. ~~V6: versienummer van de vernieuwing.~~ Besluit: 0.8.0 (met de release van plan 0.8).
