# Bound – plan 0.7.4: bibliotheek, status, exportmelding en motiefbibliotheek

Plan voor Claude Code. Vier delen: A t/m D. Doe de delen in deze volgorde. Elk deel is één commit.

## 0. Vooraf

| # | Regel |
| --- | --- |
| V1 | Lees eerst `ui/library_view.py`, `ui/motif_library.py`, `ui/export_view.py`, `nl.json` en `en.json`. Zoek alle plaatsen waar `sewn`, `draft`, `delivered` en `rating` (sterren) staan: `grep -rn "delivered\|rating\|stars\|sewn\|draft"`. Noteer de lijst in de commit. |
| V2 | Alle zichtbare teksten komen uit `nl.json` en `en.json`. Zet geen tekst vast in de code. |
| V3 | Tests die vaste teksten of PDF-bytes pinnen (F10): pas de verwachte waarde aan. Verwijder geen test zonder reden in de commit. |
| V4 | Dit plan vervangt B10 uit plan 0.7 ("sterren blijven"). De sterren gaan weg (deel D). |

## A. Dropdown naast het zoekveld valt achter het raster

**Probleem:** in de Bibliotheek opent de dropdown naast het zoekveld (Filter ▾ / Sorteren ▾). De lijst valt achter het raster met patroonkaarten.

| # | Regel |
| --- | --- |
| A1 | Zoek de oorzaak. Waarschijnlijk is de lijst een gewoon kind-widget van de werkbalk. Het raster ligt dan in de stapel erboven. |
| A2 | Oplossing: maak de lijst een eigen popup-venster (`Qt.Popup`, of een `QMenu`), niet een kind-widget in de layout. Een popup ligt altijd boven het hoofdvenster. Gebruik geen `raise_()` als oplossing: dat werkt niet bij elke herschikking van de layout. |
| A3 | Plaats de popup direct onder de knop (`mapToGlobal`). Valt de popup buiten het scherm, schuif hem naar binnen. |
| A4 | De popup sluit met een klik buiten de popup, met Esc, en na een keuze. |
| A5 | Controleer alle andere dropdowns in Bibliotheek, Studio en Export op dezelfde fout. Herstel ze met dezelfde oplossing. |
| A6 | Test: Bibliotheek met ≥ 12 patronen. Open Filter ▾ en Sorteren ▾. De hele lijst is zichtbaar boven de kaarten. Klik op een keuze: de keuze werkt. |

## B. Status van een patroon: wijzigen en vertalen

**Nu:** naast elk patroon staat een statusicoon: sewn, draft of delivered. De status is niet te wijzigen. De termen zijn niet vertaald.

| # | Regel |
| --- | --- |
| B1 | Twee statussen blijven: `draft` en `sewn`. De status `delivered` gaat uit de app: uit de code, de filters, de iconen, `nl.json`, `en.json` en de tests. |
| B2 | Vertaling: `draft` = "concept", `sewn` = "genaaid". Engels blijft "draft" en "sewn". Sleutels: `status.draft`, `status.sewn`. |
| B3 | Klik op het statusicoon van een patroon. Een klein venster (popup, zoals A2) verschijnt bij het icoon. Het venster toont twee regels: icoon concept + "concept", icoon genaaid + "genaaid". Geen titel, geen knoppen, geen uitleg. |
| B4 | De huidige status is gemarkeerd (achtergrond inkt 8 %). |
| B5 | Klik op een status: het patroon krijgt die status, het patroon wordt bewaard, het venster sluit, het icoon op de kaart verandert direct. Esc of een klik buiten het venster: geen wijziging. |
| B6 | Een klik op het icoon opent niet het patroon en verandert de selectie niet. |
| B7 | Bestaande bestanden met `delivered`: lees ze als `sewn` (genaaid). Schrijf bij de volgende bewaring `sewn`. Geen melding. (Besloten 2 dec 2026.) |
| B8 | De filter "status" (Filter ▾) toont alleen "concept" en "genaaid". |
| B9 | Test: zet een patroon van concept naar genaaid. Herstart Bound. De status is genaaid. Een testbestand met `delivered` toont genaaid. Het statusvenster toont precies twee regels. Taal NL: geen Engelse statusterm zichtbaar. |

## C. Melding na het exporteren: map openen in Verkenner

| # | Regel |
| --- | --- |
| C1 | Na elke geslaagde export verschijnt een kleine melding naast de knop **Exporteren**. Dit geldt ook voor "Alles voor het atelier" (map en zip) en voor Ctrl+E. |
| C2 | Tekst (NL): "Map openen in Verkenner?" Eén knop: "Openen". Sleutels: `export.open_folder.ask`, `export.open_folder.button`. EN: "Open folder in Explorer?" / "Open". |
| C3 | Klik op "Openen": Bound opent de exportmap in Verkenner en kiest het eerste nieuwe bestand (`explorer /select,"<pad>"`). Bij een zip: kies de zip. Daarna sluit de melding. |
| C4 | De melding sluit ook met Esc, met een klik buiten de melding, of bij een nieuwe export. Geen automatische sluiting op tijd (de gebruiker moet tijd hebben). |
| C5 | Mislukt de export, dan geen melding "Map openen"; de bestaande foutmelding blijft. |
| C6 | Gebruik dezelfde popup-techniek als A2, zodat de melding boven het voorbeeld ligt. |
| C7 | Test: exporteer lotus 210. De melding staat naast Exporteren. Klik Openen: Verkenner toont de map met het bestand gekozen; de melding is weg. |

## D. Motiefbibliotheek bewerken

| # | Regel |
| --- | --- |
| D1 | **Sterren weg.** Verwijder de beoordeling met sterren uit de kaarten, het venster "Motief invoegen" (MI2), de sortering en de filters. Verwijder de code en de teksten. Een bestaand veld `rating` in een motiefbestand: negeer het bij lezen; schrijf het niet meer. |
| D2 | **Toevoegen.** Knop "Motief toevoegen" in de werkbalk van de Motieven (icoon `import` + plus). Twee wegen: (a) motiefbestand importeren (.json, meer bestanden tegelijk), (b) "Motief knippen…" uit een patroon (bestaat al; zet het ook in dit menu). |
| D3 | Een geïmporteerd motief gaat door de controle (alleen geldige motieven). Is het motief ongeldig, dan een melding met de reden. Het bestand komt niet in de bibliotheek. |
| D4 | Dezelfde naam bestaat al: vraag "Vervangen" / "Beide bewaren" ("<naam> 2") / "Annuleren". |
| D5 | **Verwijderen.** Knop "Verwijderen" (`delete`), toets Del en een regel in het contextmenu. Meer motieven tegelijk kan. Bevestiging: "<n> motief/motieven naar de prullenbak?" Het bestand gaat naar de prullenbak van Windows, niet definitief weg. |
| D6 | Patronen die een motief als module gebruiken, veranderen niet. Een module is een kopie (MI5). |
| D7 | **Status van motieven.** Ook hier `draft` = "concept" (B2). Zoek alle zichtbare "draft" in de Motieven (o.a. "Dupliceren als concept" en Motief knippen "bewaren als concept"). Gebruik dezelfde sleutel `status.draft`. |
| D8 | De lijst ververst direct na Toevoegen en Verwijderen (vergelijk F2). |
| D9 | Test: importeer twee motiefbestanden (één geldig, één ongeldig) → één nieuw motief, één melding. Verwijder het nieuwe motief → in de prullenbak van Windows, weg uit de lijst. Geen ster zichtbaar in Bibliotheek en Studio. Taal NL: geen "draft" zichtbaar. |

## E. Afronden

| # | Regel |
| --- | --- |
| E1 | Draai alle tests. Doe een korte proef met de hand: A6, B9, C7, D9. |
| E2 | Schrijf de wijzigingen in `CHANGELOG.md` onder 0.7.4. Noem dat B10 (sterren) vervalt en dat `delivered` nu `sewn` wordt. |
