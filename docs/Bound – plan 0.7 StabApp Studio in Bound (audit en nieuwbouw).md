# Bound – plan 0.7: StabApp Studio in Bound (audit en nieuwbouw)

27 nov 2026. Basis: StabApp 0.4.0 (`stab-binding.dev/stab-binding`, stand na "update plan 2026-11", stage 1–5), Boxbuilder 0.6.1 (`boxbuilder.dev/boxbuilder`), en een proefrun van StabApp in mijn werkruimte (Linux, Python 3.13, Qt zonder scherm). Status van dit plan: **voorstel**. Niets is gebouwd.

**Bijgewerkt 27 nov, 23:55:** naaisimulatie ja (B17, regels NS1–NS7 in 4.3); geen foto lezen (B18). Open: alleen V9 (controle van de functielijst). Het plan is klaar voor Claude Code.

**Bijgewerkt 27 nov, 23:50:** keuzes voor de nieuwe functies, de skill, de taal, de repo en de versie verwerkt (B1, B8, B13–B16, 4.2, 4.5–4.10, S7). Open: naaisimulatie (N2), foto lezen (V6), controle van de functielijst (V9).

**Bijgewerkt 27 nov, 23:45:** jouw antwoorden zijn verwerkt (hoofdstuk 0, 4 en 8). De lijst van Studio-functies (2.4) is aangevuld na een volledige controle van de code. In de eerste versie ontbrak onder meer de keuze van de rugmaat in "New…". Dat was mijn fout.

**Doel van 0.7:**

1. Boxbuilder krijgt de naam **Bound**: een ontwerp- en bewerkingspakket voor boekbinders.
2. Bij de start toont Bound een venster met twee keuzes: **StabApp Studio** en **Boxbuilder 3D Suite**.
3. StabApp wordt opnieuw gebouwd, in dezelfde techniek als Boxbuilder. Alle functies blijven, behalve de generator.
4. De nieuwe StabApp is snel en eenvoudig te wijzigen.

## 0. Besluiten

| # | Besluit | Status |
| --- | --- | --- |
| B1 | **Eén app, één repo.** De repo `boxbuilder` krijgt de naam `bound`. StabApp Studio komt erin als tweede module. De Python-repo wordt archief (alleen lezen). | bevestigd 27 nov |
| B2 | **Techniek = Boxbuilder.** Tauri 2 + Svelte 5 + TypeScript. Tekeningen in SVG, PDF met jsPDF + svg2pdf (zoals Boxbuilder). Geen Python, geen Qt, geen PyInstaller. | voorstel |
| B3 | **Generator weg.** Niet overnemen: `latticegen/`, de pagina Generator, Training (Rate, Shapes), `generator.py`, `genband.py`, `shapelib.py`, `training.py`, "Use in generator", "Use as shape", de chip "generated", `reference/`, de goldens. Samen 3.350 regels Python plus tests. | bevestigd (opdracht) |
| B4 | **Bestanden blijven gelijk.** Het patroonbestand (`*_pattern.json`, `*.json`) en het motiefbestand (`*_motif.json`) houden hun vorm. Bound leest elk bestaand bestand. Een zod-schema controleert de vorm. | voorstel |
| B5 | **De Python-uitvoer is de referentie, één keer.** Ik maak één keer referentiedata met de huidige `jsb` (reeks, controles, draadlengte, uitgebreide gaten). De nieuwe kern moet die data exact geven. Daarna is de TypeScript-kern de enige bron. | voorstel |
| B6 | **Geen byte-gelijke PDF's meer.** Een PDF-test vergelijkt de inhoud (gaten, lijnen, teksten, maten) en een afbeelding per pagina met een kleine tolerantie. Niet de bytes. | voorstel |
| B7 | **Lichtere werkregels.** Een nieuwe `CLAUDE.md` voor Bound vervangt de stop- en poortregels van StabApp (zie 6). | voorstel |
| B8 | **De Claude-skill `stab-binding`.** Optie A: de skill blijft Python en wordt niet meer gewijzigd. Optie B: Bound krijgt een kleine opdrachtregel (`bound stab …`) uit dezelfde TypeScript-kern; de skill gebruikt die. | **B** bevestigd 27 nov. De opdrachtregel komt na S3 (S3b); tot dan blijft de Python-skill zoals hij is. |
| B9 | **Libron overal.** Eén lettertype voor heel Bound: schermen en PDF's van beide modules. | bevestigd 27 nov |
| B10 | **Sterren bij motieven blijven** (beoordeling zoals nu). | bevestigd 27 nov |
| B11 | **Geen live voorbeeld** van de PDF's in de Studio (N1). | bevestigd 27 nov |
| B12 | **"Maak een doos voor dit boek"** (N6) komt in 0.7. | bevestigd 27 nov |
| B13 | **Nieuwe functies in 0.7:** N4 naaiproef, N5 foto als onderlaag, N7 rij van kopieën, N8 versies, N9 exportbundel, N10 direct afdrukken (plus N6). | bevestigd 27 nov |
| B14 | **Schermen in het Nederlands en het Engels**, ook de Studio. Alle teksten uit `src/i18n/nl.json` en `en.json`, zoals Boxbuilder. Standaardtaal: Nederlands. | bevestigd 27 nov |
| B15 | **Versie 0.7.0** is de eerste versie van Bound. | bevestigd 27 nov |
| B16 | **Twee draden / kleuren (N11)** niet in 0.7. | bevestigd 27 nov (niet gekozen) |
| B17 | **Naaisimulatie (N2)** komt in 0.7. | bevestigd 27 nov |
| B18 | **Geen foto lezen.** `jsb photo` (OpenCV) en `stylerefs` gaan niet mee. De foto als onderlaag (N5) vervangt het lezen van foto's. | bevestigd 27 nov |

## 1. Uitleg in gewone taal: waarom Boxbuilder snel ging en StabApp traag

**Eerst een correctie.** Boxbuilder is bijna niet in Rust geschreven. Rust is alleen het "kozijn": het maakt het venster en opent en bewaart bestanden. Alle rekenwerk, tekeningen en schermen van Boxbuilder zijn TypeScript (de taal van websites). StabApp is Python met Qt (een bibliotheek voor vensters).

**Python of TypeScript is niet de grote oorzaak.** Beide talen zijn goed genoeg voor deze apps. De oorzaken zitten in de manier van bouwen:

| # | Oorzaak | Gemeten in StabApp | Boxbuilder |
| --- | --- | --- | --- |
| O1 | **De bouw verpakt een hele Python plus Qt.** PyInstaller kopieert Python, Qt en alle bibliotheken in één map. | `dist/` 196 MB. Daarna ook nog Inno Setup. | Vite maakt de schermen in seconden. Rust wordt maar één keer echt gecompileerd. GitHub bouwt de .msi. |
| O2 | **Elke bouw draait eerst alle tests.** `build.bat` start de "tier 2"-poort: alle ± 480 tests, goldens, hash-controle en baseline-exports. | Volgens `BLOCKED.md`: 8–10 min alleen voor de tests. Eén handleiding-test duurt 61 s. | `npm test` duurt seconden; de zware controles draaien in CI. |
| O3 | **De code zelf is traag.** Het stappenblad tekent elke draad opnieuw in elk vakje, in duizenden kleine stukjes. De labels zoeken hun plaats met "probeer alles". | Export van lotus (11 bestanden): **2 min**. Eén stappenblad: 8,8 s en **8–12 MB**, met 20.510 lijnen op pagina 1. Labelplaatsing: 1,3 miljoen controles per template. | Geen vergelijkbaar knelpunt. |
| O4 | **Strenge regels die vaak stoppen.** `CLAUDE.md` van StabApp: twee pogingen per probleem, stop na elke fase en wacht op "continue", `jsb/` alleen lezen, baselines byte-gelijk. | Op 27 nov stopte de update 5 keer voor jouw akkoord (zie `BLOCKED.md`). Elke kleine wijziging in een PDF maakt nieuwe baselines die je moet goedkeuren. | Regels per hoofdstuk, tests per regel, geen wachtpoort na elke stap. |
| O5 | **Twee kopieën van de kern.** De kern `jsb` staat in de skill én (als kopie) in de app. Een wijziging vraagt een patch voor de andere kopie. | `docs/jsb-patch-2026-11.diff`. | Eén kern. |
| O6 | **Sterke koppeling.** Delen hangen aan elkaar die los moeten zijn. | De Bibliotheek start niet zonder de generator (`motif_library.py` laadt `latticegen`). | `kern/` heeft geen scherm en geen DOM. |

**Kort:** Boxbuilder is een keuken waar je proeft tijdens het koken. Bij StabApp bak je na elke snuf zout de hele taart opnieuw. Een keurmeester vergelijkt elke kruimel met de vorige taart. Daarna gaat de taart in een kist van 200 MB.

## 2. Audit van StabApp 0.4.0

### 2.1 Omvang

| Deel | Regels Python |
| --- | --- |
| `jsb/` (kern: patroon, reeks, controles, draad, labels, template, handleiding, stappenblad, schets) | 4.507 |
| `stabapp/` (schermen en app-logica, met generator) | ± 8.600 |
| `latticegen/` + generatordelen in `stabapp/` | 3.350 (vervalt) |
| tests | 2.846 |
| **Totaal** | **± 19.300** |

### 2.2 Proefrun (27 nov, in mijn werkruimte)

- De app start zonder scherm. Alle vier pagina's tonen. Een patroon opent in de Studio.
- **Export lotus, alle bestanden (2 maten, 2 en 3 kolommen):** 120 s. Template 1,2 s, handleiding 4,3 s, stappenblad 8,8 s (per maat, per kolomkeuze).
- Het stappenblad is een vector-PDF van 16 pagina's en 8,1 MB (210 mm). Profiel: `steps.py` `seg_line`/`line2` 451.624 keer, `relation` 2,6 miljoen keer.
- Template: `labels.py` `hits_segment` 1,3 miljoen keer (4 s van de 7,5 s).
- **Niet getest in de proefrun:** de dialogen zelf (New…, Kalibreren, Motief knippen) en het tekenen met de muis. De functies daarvan staan in 2.4 uit de code, niet uit een proef.

### 2.3 Fouten en zwakke punten gevonden

| # | Probleem | Waar |
| --- | --- | --- |
| F1 | **Twee controle-motoren geven verschillende antwoorden.** Tornado 210: de Studio meldt "Busiest hole 5 with 7 passes", de Export meldt "Busiest hole 1 with 4 passes". | `stabapp/app/studio_checks.py` en `jsb/checks.py` |
| F2 | De Bibliotheek toont "0 designs" na Import. De lijst ververst niet. | `ui/library_view.py` |
| F3 | Het paneel Export knipt tekst af ("Sewn thicknes", "Hidden knot (start and end inside t"). | `ui/export_view.py` |
| F4 | Lettertypen: buiten de exe zoekt `template.py` Libron in `assets/fonts` van de repo; daar staan ze niet. De export stopt met `TTFError`. | `jsb/template.py`, `build.bat` |
| F5 | De Bibliotheek hangt af van de generator (O6). | `ui/motif_library.py` |
| F6 | Stappenbladen van 8–12 MB, traag (O3). | `jsb/steps.py` |
| F7 | Labelplaatsing kwadratisch (O3). | `jsb/labels.py` |
| F8 | Draadmarges staan alleen in `settings.json`; geen scherm. | `BLOCKED.md`, stage 3 |
| F9 | Kleine rest: de handleiding zegt nog "book block thickness" (nu "sewn thickness"). | `jsb/guide.py` |
| F10 | `run_tests.py` en de tests pinnen PDF-bytes en vaste teksten. Elke tekstwijziging breekt tests. | `scripts/tests`, `packaging/gate.py` |

### 2.4 Kernfuncties (blijven allemaal)

**Bibliotheek**

- Patronen: zoeken, sorteren (laatst gewijzigd), Nieuw, Import .json, Dupliceren, Hernoemen, Verwijderen (naar de prullenbak), Tonen in Verkenner, automatisch bewaren.
- Motieven: lijst met controle (alleen geldige), miniatuur, voorbeeld met 3 kopieën, Openen in Studio, beoordeling met sterren (blijft, B10).
- **Motief knippen** uit een patroon (Cut motif…): knippen, bewaren als concept.

**Studio**

- **Nieuw ontwerp (New…):** titel, rugmaat 210 / 297 / eigen maat (50–1000 mm), bindingsdiepte (5–200 mm), raster 1 / 1,25 / 2,5 / 5 mm / eigen (0,25–25 mm), dikte van het boekblok (0,5–100 mm). Het ontwerp komt direct in de Bibliotheek.
- **Gereedschap (toets):** Selecteren (V; filter "all" / gaten / lijnen / omslagen; klikken, Shift/Ctrl voegt toe of haalt weg, kader slepen), Lijn (L; gat of rasterpunt naar gat / rasterpunt / rand = omslag; rugrand weg van het gat = schuine omslag naar een punt; Shift = 45°), Gat (H), Knoop (K), Bindlijn (T), Gum (E).
- **Bewerken:** Verplaatsen (M) en Kopiëren (C) met een "spook" dat je neerzet; pijltoetsen verschuiven per rasterstap; Enter zet neer, Esc stopt. Ctrl+C / Ctrl+V, Ctrl+D (kopie één rasterstap verder), Ctrl+A, Delete / Backspace, Spiegelen (om het midden van de selectie), Ongedaan maken / Opnieuw (Ctrl+Z, Ctrl+Y, Ctrl+Shift+Z).
- **Hoeken en randen:** waar kop- of staartrand en rugrand samenkomen, vraagt de Studio welke omslag (menu bij de cursor). Gaten op een rand met één lijn: melding met "Fix", alles in één stap ongedaan te maken.
- **Haken:** haakstijl per draaipunt en per omslag; "no hook" per omslag; omslag "only first / last" (bij motieven).
- **Weergave:** Passend (Ctrl+0), Ware grootte (Ctrl+1), Kalibreren (meetlat van 100 mm op het scherm), zoomen met het wiel, slepen met spatie, Raster, Nummers (N; de nummers van de schrijver), Achterkant (B; gespiegeld en gearceerd, alleen kijken), Rechtop (R; rug links, kop boven), schaal in px/mm.
- **Panelen:** Ontwerp (feiten, vergrendelde kenmerken), Inspecteur (gat: doorsteken, lijnen, omslagen, "genaaid als", knoop; lijn: lengte, bindlijn; omslag; draaipunt: slepen langs de rugrand; kruising; meerdere gaten: bereik en spiegelas; niets: totale lijnlengte), Controles (live, 0,3 s na elke bewerking, klikbaar), Reeks (gegenereerde tekst tonen; volgorde van naaien zodra het ontwerp naaibaar is), Modules (maken, hernoemen, verwijderen, verplaatsen, oplichten), Notities en koppelingen (toevoegen, hernoemen, verwijderen, koppelingen als "1-8, 9-16"), Voorbeeld van één stap (het vakje uit het stappenblad).
- **Kruisingen en weven:** kruising selecteren, A over B of B over A, omdraaien met een klik, voorkant en achterkant apart; per draad "plain" (om en om, herschreven) of "top" (geen weefregels).
- **Motiefmodus:** lokale x (0 = middellijn), raster, kopieën in grijs op afstand, controle met de motiefregels van jsb (0,4 s na elke bewerking), Hernummeren (eerste gebruik), transformaties, tags, vergrendelde velden; alleen lezen voor vaste motiefpatronen.
- **Bewaren:** Opslaan, automatisch bewaren, herstel van een reservekopie na een crash, vraag bij sluiten zonder opslaan.
- Export diagram (lijntekening .png), Controleren en exporteren (stuurt naar Export).
- Foutzoeken: Ctrl+Shift+D (logboek en toestand op het canvas). Blijft als ontwikkelhulp.

**Export**

- Patroon laden (slepen of openen, Ctrl+O), feiten, controles (F5 opnieuw), draadberekening met opbouw. Exporteren Ctrl+E, map openen Ctrl+Shift+O.
- Maten (alle maten van het patroon), taal EN/NL, genaaide dikte (blok + omslagen), Verborgen knoop.
- Bestanden: Template (PDF, met het patroonbestand erin), Reeks (.txt), Handleiding (PDF, met of zonder voorblad), Stappenblad (PDF, 2 en/of 3 kolommen, eenvoudige kop), Lijndiagram (.png), Patroonbestand (.json).
- Voorbeeld van de PDF's in de app, map kiezen, voortgang, Annuleren.
- Uitlezen van een patroon uit een template-PDF (`jsb extract`).

**Kernregels (`jsb`)** – alle regels uit `SKILL.md`: uitbreiden van motieven en layout (fill, placements), nummering, reeksschrijver (stappen, omslagen, haken, terugweg), controles (afstand, drukste gat, randafstand, kruisingen, motiefregels 1–7), draadmodel (stage 3: D_HOLE 3,0, SLACK 0,05, staarten 6 + 10 cm, afronden op 5 cm; verborgen knoop 8 + 12 cm), labels, verborgen knoop.

**Niet in de app, wel in `jsb`:** `photo.py` (foto lezen met OpenCV) en `stylerefs` gaan niet mee (B18). `motif --count` komt in de opdrachtregel (S3b).

## 3. De nieuwe opbouw

### 3.1 Start

- Bound start met het venster **"Wat ga je maken?"**: twee grote kaarten, **StabApp Studio** (Japanse steekbinding) en **Boxbuilder 3D Suite** (kartonnage).
- Een vinkje "Onthoud mijn keuze". Een knop in de kop van elke module brengt je terug naar het startvenster.
- Een bestand dubbelklikken opent direct de juiste module (`.json` met `motifs`/`holes` → Studio; `.boxbuilder` → Boxbuilder).
- Plaats voor later: een derde en vierde kaart (andere bindingen), grijs "binnenkort".

### 3.2 Mappen

```
src/start/            startvenster, keuze onthouden
src/gedeeld/          thema, i18n, PDF-basis, bestanden, lettertype Libron, knoppen en velden
src/boxbuilder/       de huidige src/kern, teken, pdf, ui, drie-d (alleen verplaatst)
src/stab/kern/        patroon, uitbreiden, nummering, reeks, controles, draad, motief, knippen   (geen DOM)
src/stab/teken/       SVG: template, handleiding, stappenblad, lijndiagram, labels
src/stab/pdf/         PDF samenstellen, patroon in de PDF zetten en eruit lezen
src/stab/ui/          Bibliotheek, Studio, Export
src/koppeling/        boek naar doos (N6)
src/i18n/             nl.json, en.json (één set sleutels, ook voor de Studio)
src-tauri/            venster, bestanden openen en bewaren, map Documenten
tests/stab/           tests per regel; referentiedata uit de Python-versie
```

### 3.3 Regels voor de nieuwe kern

| # | Regel |
| --- | --- |
| K1 | `stab/kern` krijgt een patroon (JSON) en geeft alles terug: gaten per maat, nummers, reeks, controles, draad. Geen bijwerkingen. |
| K2 | **Eén controle-motor** voor Studio en Export (herstelt F1). |
| K3 | Tekeningen zijn **SVG**. Hetzelfde SVG toont in de app (voorbeeld in Export, voorbeeld van één stap) en gaat in de PDF. |
| K4 | **Stappenblad efficiënt:** de vaste tekening (rug, gaten, nummers) één keer als herbruikbaar blok per pagina; elke draad als één pad; over/onder één keer per kruising berekend. Doel: < 1 MB en < 1 s per stappenblad. |
| K5 | **Labels met een raster** (ruimtelijke index) in plaats van "probeer alles". Doel: < 100 ms per template. |
| K6 | Het patroonbestand gaat in de template-PDF (als bijlage), zoals nu. Bound leest het terug (Import uit PDF). |
| K7 | Alle maten in mm. Intern exact; afronden op één plaats. |
| K8 | Lettertype Libron (OFL) voor heel Bound, ingebouwd (B9). |
| K9 | Gebruikersdata: `Documenten\Bound\Steekbinding\Patronen` en `…\Motieven`. Bij de eerste start kopieert Bound de mappen van StabApp (`Documenten\StabApp\Library`, `…\Motifs`). Het origineel blijft staan. |

### 3.4 Snelheidsdoelen (testbaar)

| Handeling | StabApp nu | Doel Bound |
| --- | --- | --- |
| App starten | ± 3–5 s | < 1,5 s |
| Controles na een bewerking | 0,3–0,4 s vertraging | < 50 ms |
| Template (1 maat) | 1,2 s | < 0,3 s |
| Stappenblad (1 maat) | 8,8 s, 8 MB | < 1 s, < 1 MB |
| Alles exporteren (lotus) | 120 s | < 5 s |
| `npm test` (stab) | 19 s (snel) / 8–10 min (alles) | < 20 s (alles) |
| Bouw .msi (CI) | ± 30 min lokaal | ± 6 min (zoals Boxbuilder) |

## 4. Verbeteringen en nieuwe functies

### 4.1 Herstel (voorstel: altijd mee)

| # | Punt |
| --- | --- |
| H1 | Eén controle-motor (F1). |
| H2 | Bibliotheek ververst na Import, Hernoemen en Verwijderen (F2). |
| H3 | Panelen die meegroeien; geen afgeknipte tekst (F3). |
| H4 | Lettertype altijd ingebouwd (F4). |
| H5 | Snelle stappenbladen en labels (K4, K5). |
| H6 | Instellingenpaneel voor de draadmarges: speling, beginstaart, eindstaart (F8). |
| H7 | Tekst "sewn thickness" overal gelijk (F9). |

### 4.2 Nieuwe functies

Wat al bestaat, staat erbij. Een idee dat al bestaat, vervalt.

| # | Functie | Status | Wat je krijgt |
| --- | --- | --- | --- |
| N1 | Live voorbeeld van de PDF's | **nee** (B11) | – |
| N2 | **Naaisimulatie** | **ja** (B17) | Zie 4.3. |
| N3 | Elke rugmaat | **vervalt**: bestaat al in "New…" (eigen maat 50–1000 mm) | Blijft als kernfunctie (2.4). |
| N4 | **Naaiproef bewaren** | **ja** (4.5) | Na het naaien: gesneden lengte, rest en dikte invullen. Bound bewaart de proef bij het patroon en toont het verschil met de berekening. Met meer proeven: voorstel om de draadmarges bij te stellen (jij beslist). Nu staan proeven alleen als testbestanden in de repo. |
| N5 | **Foto als onderlaag** | **ja** (4.6) | Foto van een gebonden boek onder het canvas, schalen met twee punten, en erover tekenen (stadium "reconstruct"). |
| N6 | **Boek naar doos** | **ja** (B12) | Knop "Maak een doos voor dit boek". Bound opent Boxbuilder met de maten van het boek. Zie 4.4. |
| N7 | **Rij van kopieën** | **ja** (4.7) | Ctrl+D en Kopiëren bestaan al (één kopie per keer). Nieuw: n kopieën van een module in één keer langs de rug, gelijk verdeeld tussen kop en staart, of gespiegeld om het midden. |
| N8 | **Versies** | **ja** (4.8) | Automatisch bewaren en herstel na een crash bestaan al. Nieuw: een lijst van eerdere versies per patroon (bij elke opslag) en terugzetten met één klik. |
| N9 | **Exportbundel** | **ja** (4.9) | Eén knop "Alles voor het atelier": template, handleiding, stappenblad en reeks in één map of zip, met een overzichtsblad (draad, naald, gereedschap). |
| N10 | **Direct afdrukken** | **ja** (4.10) | De template heeft al een schaalbalk, en Kalibreren bestaat voor het scherm. Nieuw alleen: afdrukken vanuit Bound op 100 %, met een waarschuwing als de printer schaalt. |
| N11 | **Twee draden / kleuren** | **niet in 0.7** (B16) | Een lijn krijgt een draad. Reeks, draadlengte en stappenblad per draad. Groot punt; eerst de regels uitwerken. |

### 4.3 Naaisimulatie (N2) – uitleg

**Wat er nu is:** het paneel "Voorbeeld van één stap" toont één vakje uit het stappenblad. Het stappenblad zelf toont elke stap als een klein vakje op papier.

**Wat de naaisimulatie toevoegt:**

1. Een schuif onder het grote canvas van de Studio, van stap 1 tot de laatste stap.
2. Op stap k toont het canvas alleen de draad die er na k stappen ligt. Stap k zelf heeft de accentkleur. De naald staat in het gat van die stap, met "in" of "uit".
3. De draad aan de achterkant toont gestippeld (of op de achterkant met B).
4. Knoppen: vorige, volgende, afspelen (bijv. 2 stappen per seconde). De tekst van de stap staat erboven ("Stap 14: uit bij 4").
5. Een klik op een stap in het paneel Reeks springt naar die stap.

**Waarvoor:** je controleert de volgorde op het echte ontwerp, op ware grootte, zonder te exporteren. Je ziet waar een draad over of onder een andere komt. Ook handig naast het werk aan de tafel, in plaats van het stappenblad.

**Verschil met het stappenblad:** zelfde gegevens, maar groot, op het hele ontwerp, en interactief. Geen nieuwe regels; de kern levert de stappen al.

**Kosten:** klein tot middel. Het canvas en de reeks bestaan. Het werk is de schuif, de tekening per stap en de naald.

| # | Regel |
| --- | --- |
| NS1 | Knop "Naaisimulatie" (toets S) in de Studio. Aan: de schuif verschijnt onder het canvas; bewerken is uit tot je de simulatie sluit (Esc). |
| NS2 | De simulatie gebruikt de reeks van de kern (K1), voor de gekozen rugmaat en met of zonder verborgen knoop. Is het ontwerp niet naaibaar, dan is de knop grijs, met de reden. |
| NS3 | Stap k: de draad van stap 1 … k-1 normaal, stap k in de accentkleur, de rest niet zichtbaar. Omslagen en haken tonen zoals in het stappenblad. Achterkant gestippeld; met B de achterkant zelf. |
| NS4 | Naald in het gat van stap k, met "in" of "uit". De tekst van de stap (zelfde zin als de reeks, in de taal van de app) staat boven het canvas. |
| NS5 | Bediening: pijl links en rechts (vorige, volgende), Home en End, spatie (afspelen en pauze), snelheid 1, 2 of 4 stappen per seconde. Een klik op een stap in het paneel Reeks springt naar die stap; het paneel volgt de schuif. |
| NS6 | Over en onder bij kruisingen volgens de weefregels (zelfde berekening als het stappenblad, K4). |
| NS7 | Test: lotus 210, stap 14 → de draad van stap 1–13 normaal en stap 14 (van gat 5 naar gat 4) in de accentkleur, naald bij gat 4, tekst "Stap 14: uit bij 4"; de laatste stap toont dezelfde lijnen als het lijndiagram. |

### 4.4 Boek naar doos (N6)

| # | Regel |
| --- | --- |
| BD1 | Knop "Maak een doos voor dit boek" in de Studio (paneel Ontwerp) en in Export. |
| BD2 | Een venster vraagt wat het patroonbestand niet weet: de breedte van het boek (de rugmaat is de hoogte van kop tot staart; de breedte staat niet in het patroon) en de soort doos (Chitsu, doos met kraag, clamshell). De genaaide dikte komt uit Export (of de waarde van het patroon). |
| BD3 | Bound opent Boxbuilder met een nieuw ontwerp: binnenmaat = boek + speling volgens het regeldocument van Boxbuilder. De titel is "Doos voor <titel patroon>". |
| BD4 | Het .boxbuilder-bestand bewaart een verwijzing naar het patroon. Verandert de dikte later, dan meldt Boxbuilder dat. |
| BD5 | Test: lotus 210, breedte 148, dikte 5 → Chitsu met de binnenmaat volgens het regeldocument; de maten staan in de stuklijst. |

### 4.5 Naaiproef bewaren (N4)

| # | Regel |
| --- | --- |
| NP1 | Knop "Naaiproef toevoegen" in Export (bij de draadberekening). Velden: datum, maat (rug), genaaide dikte, gesneden lengte, rest aan het eind, afgeknipt van de beginstaart, verborgen knoop ja/nee, notitie. |
| NP2 | De proef komt in het patroonbestand, in een nieuwe lijst `sewn_tests`. Een oud bestand zonder lijst blijft geldig. De Python-skill negeert het veld (controleer dit in S1). |
| NP3 | Per proef toont Bound: gebruikt = gesneden − rest − afgeknipt; berekend (model van 2.4); verschil in cm en %. Kleur: groen binnen 5 %, oranje 5–15 %, rood daarboven. |
| NP4 | Met ten minste 3 proeven (over alle patronen in de Bibliotheek): knop "Draadmarges voorstellen". Bound zoekt de speling en de staarten die het verschil het kleinst maken, en toont oud en nieuw naast elkaar. Jij kiest "Overnemen" of "Annuleren". Nooit automatisch. |
| NP5 | De bestaande proeven (tortoise 99, kraakteken 210, `thread_calibration.json`) gaan als start mee. |
| NP6 | Test: tortoise 99 (dikte 3, gesneden 100, rest 40, afgeknipt 5) → gebruikt 55 cm; berekend 70 cm; verschil zichtbaar. |

### 4.6 Foto als onderlaag (N5)

| # | Regel |
| --- | --- |
| FO1 | Knop "Foto als onderlaag…" in de Studio. Formaten: JPG, PNG, HEIC als het systeem het leest. |
| FO2 | Schalen met twee punten: klik twee punten op de foto en geef de afstand in mm (bijv. kop en staart van de rug = rugmaat). Bound schaalt de foto naar ware grootte. |
| FO3 | Draaien en verschuiven: sleep de foto; draai met een schuif of met twee punten op de rugrand ("dit is de rug"). |
| FO4 | Doorzichtigheid (0–100 %), tonen of verbergen (toets P), vergrendelen tegen per ongeluk slepen. |
| FO5 | De foto staat onder het raster; tekenen werkt zoals altijd. Het raster blijft de maat (gaten springen naar het raster, niet naar de foto). |
| FO6 | De foto gaat niet in het patroonbestand. Bound bewaart een kopie naast het patroon in de Bibliotheek (`<naam>_foto.jpg`) met schaal en plaats in een klein bestand. Niet in de exports. |
| FO7 | Test: een foto van 2000 px met twee punten op 210 mm afstand → 1 mm op het canvas = 1 mm op de foto (binnen 0,5 %). |

### 4.7 Rij van kopieën (N7)

| # | Regel |
| --- | --- |
| RK1 | Opdracht "Rij van kopieën…" (knop in de werkbalk en toets Ctrl+R) voor een selectie of een module. Ctrl+Shift+D blijft Foutzoeken. |
| RK2 | Keuzes: aantal kopieën n; verdeling "gelijk tussen kop en staart" of "vaste afstand (mm)"; randafstand kop en staart; "spiegel elke tweede" en "spiegel om het midden". |
| RK3 | Een voorbeeld in grijs ("spook") vóór Plaatsen. Een kopie die buiten de rug valt of een gat raakt, kleurt rood; Plaatsen kan dan niet. |
| RK4 | Plaatsen = één stap in Ongedaan maken. Elke kopie wordt een module ("<naam> 2", "<naam> 3" …). |
| RK5 | Posities op het raster. Past de gelijke verdeling niet op het raster, dan meldt Bound de afwijking in mm per kopie. |
| RK6 | Test: lotus-motief, rug 210, 7 kopieën, gelijk verdeeld → zelfde gaten als de layout "fill" van `lotus.json` (210). |

### 4.8 Versies (N8)

| # | Regel |
| --- | --- |
| VS1 | Bij elke Opslaan maakt Bound een versie. Automatisch bewaren maakt geen versie (dat blijft de reservekopie). |
| VS2 | Versies staan in een map naast het patroon: `<naam>.versies/<datum tijd>.json`. Maximaal 50 per patroon; daarna vervalt de oudste. |
| VS3 | Paneel "Versies" in de Studio: datum, tijd, een korte samenvatting (gaten, lijnen, omslagen, verschil met de vorige) en een kleine afbeelding. |
| VS4 | "Bekijken" opent de versie alleen-lezen. "Terugzetten" maakt eerst een versie van de huidige stand en zet daarna de oude terug. Niets gaat verloren. |
| VS5 | Een versie een naam geven (bijv. "genaaid 27 nov"). Versies met een naam vervallen niet (VS2). |
| VS6 | Test: 3 keer opslaan met een wijziging → 3 versies; terugzetten van de eerste → 4 versies, patroon gelijk aan de eerste. |

### 4.9 Exportbundel (N9)

| # | Regel |
| --- | --- |
| EB1 | Knop "Alles voor het atelier" in Export. Inhoud: template, handleiding (met voorblad), stappenblad (de gekozen kolommen), reeks (.txt), patroonbestand, en een overzichtsblad. Taal en maten volgens de keuzes in Export. |
| EB2 | Uitvoer: een map `<naam> – atelier – <maat>` of een zip (keuze, laatste keuze onthouden). |
| EB3 | Overzichtsblad (1 pagina, PDF): titel, rugmaat, genaaide dikte, aantal gaten, draad te snijden (en bij verborgen knoop de staarten); lijst van de bestanden met het aantal pagina's; laatste naaiproef (N4) als die er is. |
| EB4 | Duurt < 5 s voor lotus (3.4). |
| EB5 | Test: lotus, 210, NL → 6 bestanden in de map, overzichtsblad noemt de draadlengte van de template. |

### 4.10 Direct afdrukken (N10)

| # | Regel |
| --- | --- |
| DA1 | Knop "Afdrukken…" bij elke PDF in Export (en in de bundel: "Alles afdrukken"). |
| DA2 | Bound opent het afdrukvenster van Windows met schaal 100 % ("werkelijke grootte"), geen "passend maken". |
| DA3 | Vóór het afdrukken een melding bij de template: "Druk af op 100 %. Meet daarna de schaalbalk: hij moet 100 mm zijn." |
| DA4 | Past de template niet op het gekozen papier (bijv. 297 op A4 staand), dan een waarschuwing met het juiste formaat of de juiste richting. |
| DA5 | Na het afdrukken van een template: vraag "Is de schaalbalk 100 mm?" Ja / Nee. Bij Nee: uitleg over de printerinstelling (schaal, marges). |
| DA6 | Test (handmatig in S8): template 210 afdrukken; schaalbalk 100 mm ± 0,5. |

## 5. Hoe ik de oude functies veilig overzet

1. **Referentiedata maken (één keer, met Python):** voor elk voorbeeld en elke fixture (lotus, tornado, tornado-spaced, woven, dom-tower, marionette, stars, running-fret, kraakteken, tortoise, de motieven): het uitgebreide patroon per maat (gaten met nummers), de reeks (.txt, EN en NL, gewoon en verborgen knoop), het controlerapport, de draadopbouw, en een PNG van elke PDF-pagina. Ook één ontwerp met een eigen rugmaat (bijv. 148 mm). Alles in `tests/stab/referentie/`.
2. **Kern overzetten** met de referentie als test: de reeks moet letter voor letter gelijk zijn; gaten, controles en draad gelijk binnen 0,01 mm.
3. **Tekeningen overzetten:** zelfde inhoud (gaten, lijnen, nummers, teksten, maten). Vergelijken met de PNG's van de oude PDF's, met een kleine tolerantie. Bewuste verschillen (Libron in de schermen, kleinere bestanden) noem ik in CHANGELOG.md.
4. **Studio overzetten** met een lijst van alle handelingen: uit de code (toetsen, menu's, dialogen) en uit `tests/studio_driver.py` en `tests/test_app.py`. Jij controleert die lijst vóór de bouw van het canvas. Elke handeling geeft hetzelfde patroonbestand als in StabApp.
5. **Pas als alles groen is:** StabApp naar archief.

## 6. Nieuwe werkregels (voor `CLAUDE.md` van Bound, deel steekbinding)

| # | Regel |
| --- | --- |
| W1 | `npm test` draait alle tests van de kern en de tekeningen in < 20 s. Een test van meer dan 1 s is een fout. |
| W2 | Elke regel uit `SKILL.md` (steekbinding) krijgt een verwijzing in de code en een test, zoals de H-verwijzingen van Boxbuilder (`// S4.2: omslag rond de kop`). |
| W3 | Geen byte-gelijke PDF's (B6). Wel een vergelijking van inhoud en beeld. |
| W4 | Een wijziging in een tekst of tekening werkt de snapshot bij en noemt hem in CHANGELOG.md. Geen goedkeuring per baseline. |
| W5 | Stoppen en vragen alleen bij: een regel die onduidelijk is, een referentie die niet klopt, of een keuze die jij moet maken. Niet na elke fase. |
| W6 | De bouw van de .msi gebeurt in GitHub (CI), niet lokaal. Lokaal: `npm run tauri dev` (direct zien). |
| W7 | Geen nieuwe bibliotheken zonder reden in CHANGELOG.md. |

## 7. Werkplan (versie 0.7)

Elke stap begint met de tests (rood).

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| S0 | **Bound-skelet:** repo hernoemen naar `bound` (GitHub), versie 0.7.0, alle teksten van de Studio in `nl.json` en `en.json` (B14), `src/` van Boxbuilder naar `src/boxbuilder/`, startvenster, `src/gedeeld/`, Libron overal. | Bound start met het keuzevenster. Alle tests van Boxbuilder groen. Een .boxbuilder-bestand opent direct. |
| S1 | **Referentiedata** uit de Python-versie (5.1). | `tests/stab/referentie/` met alle bestanden; een script legt uit hoe ze gemaakt zijn. |
| S2 | **Kern:** patroon lezen en controleren (zod), uitbreiden, nummeren, reeks, controles, draad, verborgen knoop, motiefregels, hernummeren, knippen. | Elke reeks letter voor letter gelijk aan de referentie. Controles en draad gelijk. |
| S3 | **Tekeningen en PDF:** template, handleiding (met of zonder voorblad), stappenblad (2 en 3 kolommen, eenvoudige kop), lijndiagram, patroon in de PDF en terug. | Beeldvergelijking met de referentie. Snelheidsdoelen 3.4. |
| S3b | **Opdrachtregel voor de skill** (B8): `bound stab` met de opdrachten check, sequence, template, finalise, steps, thread en extract, uit de TypeScript-kern, met dezelfde opties als `jsb`. Daarna een nieuwe versie van de skill `stab-binding` die deze opdrachtregel gebruikt. | Elke opdracht geeft dezelfde uitvoer als de app. De skill-tests (`run_tests.py`, overgezet) groen. |
| S4 | **Studio:** eerst de lijst van handelingen (5.4) ter controle aan jou; daarna canvas, gereedschap, ongedaan maken, panelen, kruisingen, omslagen, haken, modules, notities, achterkant, rechtop, kalibreren, motiefmodus, New…, herstel na crash. | Elke handeling uit de lijst heeft een test. Rooktest (Playwright). |
| S5 | **Bibliotheek en motieven:** lijsten, acties, sterren, motief knippen, overnemen van de StabApp-mappen. | Import van de oude mappen; lijst ververst (H2). |
| S6 | **Export-scherm** met voorbeeld, voortgang en instellingen voor de draadmarges (H6). | Alles exporteren (lotus) < 5 s. |
| S7 | **Nieuwe functies**, in deze volgorde: N8 versies, N7 rij van kopieën, N5 foto als onderlaag, N4 naaiproef, N9 exportbundel, N10 direct afdrukken, N6 boek naar doos, N2 naaisimulatie. | De tests BD5, NP6, FO7, RK6, VS6, EB5, NS7; DA6 handmatig in S8. |
| S8 | **Release Bound 0.7.0:** .msi via CI, proef: één bekend patroon (bijv. tortoise 99) naaien met alleen de PDF's uit Bound. | Elke afwijking is een issue. StabApp gaat naar archief. |

**Risico's:**

- **De reeksschrijver** (`sequence.py`, 565 regels) en het **stappenblad** (`steps.py`, 1.136 regels) hebben veel kleine regels. De referentiedata (S1) vangt elk verschil.
- **Kruisingen en weven** (over/onder) zijn het moeilijkste deel van de Studio. Eerst de kern, dan het canvas.
- **Twee kernen** (Python-skill en TypeScript) lopen uit elkaar als de skill nog verandert. Besluit B8 lost dit op.
- **Functies over het hoofd zien.** Mijn eerste lijst miste functies. Daarom begint S4 met een volledige lijst van handelingen uit de code en de tests, en jij controleert die.

## 8. Vragen aan jou

| # | Vraag | Status |
| --- | --- | --- |
| V1 | Repo `boxbuilder` hernoemen naar `bound`? | **ja** (B1) |
| V2 | Nieuwe functies | Ja: N2, N4, N5, N6, N7, N8, N9, N10. Nee: N1. Vervalt: N3. Niet in 0.7: N11. |
| V3 | Skill `stab-binding`: optie A of B (B8)? | **B** (S3b) |
| V4 | Lettertype | **Libron overal** (B9) |
| V5 | Sterren bij motieven | **houden** (B10) |
| V6 | `jsb photo` (foto lezen met OpenCV) en `stylerefs` overnemen? | **nee** (B18) |
| V7 | Schermen van de Studio ook in het Nederlands? | **ja** (B14) |
| V8 | Bound start op versie 0.7.0? | **ja** (B15) |
| V9 | Controleer de functielijst in 2.4. Mis ik nog iets? | open |

## 9. Opdracht voor Claude Code

```
Lees docs/Bound – plan 0.7 StabApp Studio in Bound (audit en nieuwbouw).md helemaal,
en ook SKILL.md, motif-format.md en CHANGELOG.md van stab-binding (map stab-binding.dev).
Voer S0 t/m S8 uit (met S3b), in die volgorde. Begin elke stap met de tests (rood).
Na de eerste helft van S4 (de lijst van handelingen): stop, en laat mij de lijst controleren.
Regels:
- De Python-repo stab-binding is alleen lezen. Gebruik hem in S1 voor de referentiedata.
- Neem niets van de generator over (B3).
- De reeks is letter voor letter gelijk aan de referentie. Klopt een referentie niet met SKILL.md:
  stop, en meld het verschil.
- Eén controle-motor voor Studio en Export (K2).
- Snelheidsdoelen uit 3.4 zijn tests.
- Nieuwe functies: alleen de punten met "ja" uit hoofdstuk 4.
- Elke functie uit 2.4 heeft een test in Bound, vóór StabApp naar archief gaat.
Commit na elke groene stap. Push na S0, S3, S6 en S8. Werk CHANGELOG.md bij.
```
