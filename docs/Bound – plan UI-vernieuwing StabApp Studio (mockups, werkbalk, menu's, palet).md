# Bound – plan UI-vernieuwing StabApp Studio: mockups

1 dec 2026. Basis: de code van StabApp Studio in `boxbuilder.dev/boxbuilder/src/stab/ui/` (stand 29 nov), plan 0.7, 0.7.2 en 0.7.3, de iconen in `img/icons/` (34 stuks) en de wensen van de gebruiker. Status: **opdracht voor een mockup**. Er wordt nog geen code van Bound veranderd.

**Doel:** een nieuwe, rustige user interface voor StabApp Studio. Eerst als mockup. De gebruiker kiest daarna wat Bound bouwt.

**Uitgangspunt:** gebruiksgemak, overzicht en duidelijkheid. Minder tekst op het scherm. Elke functie blijft bereikbaar.

**Voorbeeld:** Paint.NET. Een menubalk, een werkbalk met iconen, een optiebalk per gereedschap, een versleepbaar gereedschapsvenster, zwevende vensters die je aan- en uitzet, en een statusbalk.

## 0. Besluiten (voorstel)

| # | Besluit |
| --- | --- |
| U1 | **Geen zijpaneel meer.** De kaarten Ontwerp, Inspecteur, Stapvoorbeeld, Controles, Reeks, Modules, Notities, Vergrendelde kenmerken, Foto, Versies en Motief gaan naar menu's, de optiebalk, de statusbalk, zwevende vensters of dialogen (zie 3). |
| U2 | **Het canvas krijgt de hele breedte.** Zwevende vensters liggen boven het canvas. Ze veranderen de maat en de plaats van het canvas niet (regel VF1 en VF5 van plan 0.7.2 blijven). |
| U3 | **Gereedschap in een versleepbaar venster** (zoals Paint.NET): Selecteren, Verplaatsen, Kopiëren, Lijn, Gat, Knoop, Bindlijn, Gum. Andere functies staan in de werkbalk en in de menu's. |
| U4 | **Iconen in plaats van tekst** op knoppen. De naam en de sneltoets staan in de tooltip. Uitzondering: de primaire knop van een scherm (bijv. "Exporteren") heeft icoon en woord. |
| U5 | **Eén palet uit drie kleuren:** papier `#faf5ea`, inkt `#2a2620`, vermiljoen `#e34234`. Andere tinten zijn mengsels van deze drie (zie 5). |
| U6 | **Libron** blijft het enige lettertype van de schermen (B9 van plan 0.7). |
| U7 | **Eén stijl voor alle iconen.** Pijlen volgen het icoon `repeat` (zie 6). |
| U8 | **Hulpteksten weg uit de vensters.** Een hulptekst staat in de tooltip of in de statusbalk (één regel). |
| U9 | **Meldingen als toast** rechtsonder, boven de statusbalk. Een toast verschuift niets. Info verdwijnt na 4 s; een waarschuwing of fout blijft tot je hem sluit. |

## 1. Wat er nu is (inventaris)

### 1.1 Opbouw nu

- **Kop van de module:** knop terug naar start, naam "StabApp Studio", tabs Bibliotheek / Studio / Export, taalkeuze.
- **Studio, balk 1:** titel, label motiefmodus, Opslaan, Controleren en exporteren, Diagram, Nieuw, Passend, Ware grootte, Kalibreren, vinkje Raster, vinkje Nummers.
- **Studio, balk 2:** zes gereedschapsknoppen met tekst, filter van Selecteren, Verplaatsen, Kopiëren, Ongedaan maken (met naam van de handeling), Opnieuw, Spiegelen, Rij van kopieën, Naaisimulatie, Verwijderen, vinkje Achterkant, vinkje Rechtop, hulptekst.
- **Beide balken lopen door op een tweede regel** als het venster smal is (`flex-wrap`). Dat is een oorzaak van een springend canvas.
- **Zijpaneel (18–22 rem breed):** tot 11 kaarten onder elkaar, met veel tekst.
- **Simulatie:** een zin boven het canvas en een balk onder het canvas.
- **Dialogen:** Nieuw, Kalibreren, Rij van kopieën, Foto, Versies, Doos, Afdrukken, Motief knippen. Sinds 0.7.2 ook Formaat wijzigen en Motief invoegen.
- **Kleuren nu:** losse waarden in elk bestand (`#3a3328`, `#6b5a45`, `#faf8f4`, `#e2ddd3`, `#efe7d6`, `#b03a2e`, `#8a6d0a`, `#2d6a3e`, `#f6dcc8` en meer). Geen gedeelde set.

### 1.2 Het probleem in het kort

| # | Probleem |
| --- | --- |
| P1 | Meer dan 25 knoppen met tekst in twee balken. Het oog vindt geen rustpunt. |
| P2 | Het zijpaneel toont alles tegelijk, ook wat de gebruiker zelden leest (feiten, hulpteksten, reeks, notities). |
| P3 | Gereedschap en eenmalige opdrachten staan door elkaar in dezelfde balk. |
| P4 | Statusinformatie (controles, draadlengte, hulptekst) staat op drie plaatsen. |
| P5 | Kleuren zijn niet gedeeld. Elk scherm heeft eigen tinten. |

## 2. Nieuwe opbouw van het venster

Van boven naar onder, alle hoogtes vast (VF2):

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ ◂ Bound │ Bestand Bewerken Beeld Ontwerp Naaien Venster Help │ lotus 210 • │ [Bibliotheek|Studio|Export] │ ▣▣▣▣ │  rij 1: menubalk     30 px
├──────────────────────────────────────────────────────────────────────────────┤
│ 🗋 💾 │ ↶ ↷ │ ⧉ ✕ ⇋ ⋯ │ ⊕ ⤢ │ # ▦ 📏 ◐ ↱ │ ⛶ │ 🪡 │ ▸ opties van gereedschap / selectie … │ [✓ Exporteren] │  rij 2: werkbalk     36 px
├────┬─────────────────────────────────────────────────────────────────────────┤
│ ▢▢ │                                                                         │
│ ▢▢ │                         canvas (hele breedte)                           │
│ ▢▢ │                  zwevende vensters liggen hierboven                     │
│ ▢▢ │                                                                         │
├────┴─────────────────────────────────────────────────────────────────────────┤
│ hulptekst gereedschap … │ x 104,5  d 12,0 mm │ 3 gaten │ ✓ naaibaar │ 92 cm │ 210 mm │ − ━━●━━ + 140 % │ 1:1 │ ⛶ │  statusbalk 24 px
└──────────────────────────────────────────────────────────────────────────────┘
```

### 2.1 Rij 1: menubalk

| # | Regel |
| --- | --- |
| MB1 | Links: knop terug naar het startvenster (pijl, stijl `repeat`) en het woord "Bound". |
| MB2 | Daarna de menu's van het actieve scherm. Studio: Bestand, Bewerken, Beeld, Ontwerp, Naaien, Venster, Help. Bibliotheek en Export: zie 4. |
| MB3 | Midden: de titel van het ontwerp, met `•` in vermiljoen als er niet bewaarde wijzigingen zijn. In motiefmodus een klein label "motief". |
| MB4 | Rechts: de schermkeuze Bibliotheek / Studio / Export als drie knoppen met icoon en kort woord (`library`, `studio`, `check-export`). Dit is de enige plaats met woorden naast iconen in rij 1. |
| MB5 | Uiterst rechts (zoals Paint.NET): vensterschakelaars als iconen: Gereedschap, Reeks, Controles, Modules. Aan = inktvlak met papieren icoon. |

### 2.2 Rij 2: werkbalk en optiebalk

De werkbalk heeft twee zones. Links een vaste zone met opdrachten. Rechts een zone die verandert met het gereedschap of de selectie (de optiebalk).

**Vaste zone (Studio), in groepen met een dunne scheidingslijn:**

| Groep | Knoppen (icoon) |
| --- | --- |
| Bestand | Nieuw (`new-document`), Opslaan (`save`) |
| Geschiedenis | Ongedaan maken (`undo`), Opnieuw (nieuw icoon: `undo` gespiegeld). De tooltip noemt de handeling: "Ongedaan maken: lijn (Ctrl+Z)". |
| Selectie | Verwijderen (`delete`), Spiegelen (`flip`), Rij van kopieën (`row_of_copies`) |
| Ontwerp | Motief invoegen (`insert_motif`), Formaat wijzigen (`resize`) |
| Weergave (schakelaars) | Nummers (nieuw icoon `#`), Raster (nieuw icoon), Millimeters (`ruler`), Achterkant (`achterkant`), Rechtop (`turn_upright`) |
| Zoom | Passend (`fit_to_frame`) |
| Naaien | Naaisimulatie (`needle`) |
| Rechts, vast | Primaire knop **Controleren en exporteren**: icoon `check-export` en het woord "Exporteren". |

**Optiezone (zoals de "tool bar" van Paint.NET):**

| Toestand | Inhoud van de optiezone |
| --- | --- |
| Selecteren, niets gekozen | Icoon van het gereedschap met ▾ (wissel van gereedschap). Filter als vier kleine schakelknoppen: alles / gaten / lijnen / omslagen. |
| Lijn | "Hoek 45°" als schakelaar (zelfde als Shift). |
| Gat, Knoop, Bindlijn, Gum | Alleen het icoon van het gereedschap. |
| Eén gat gekozen | `Gat 7 → 4` (nummer en "genaaid als"), velden x en y (mm), drie kleine tellers met icoon: doorsteken, lijnen, omslagen. Knoop-icoon als het gat de knoop is. |
| Meer gaten gekozen | `5 gaten · 30–180 mm · as 105 mm`. |
| Eén lijn gekozen | `Lijn 3–7 · 42,5 mm` en een schakelaar weven: "om en om" / "boven". |
| Omslag gekozen | Soort (icoon), haakstijl (dropdown), "geen haak" (schakelaar). In motiefmodus: "alleen eerste / laatste" (dropdown). |
| Draaipunt gekozen | Haakstijl (dropdown), knop "Omslagen (3) ▾" met de lijst en per omslag de haak. |
| Kruising gekozen | `A over B` of `B over A`, knop Omdraaien (icoon `repeat`), achterkant "gelijk / gewisseld" (dropdown). |
| Spook actief (Verplaatsen, Kopiëren, Motief invoegen, Rij) | `Enter neerzetten · Esc stoppen` en de afwijking in mm als die er is. |
| Foto bewerken | Dekking (schuif), tonen (P), vergrendelen, "Klaar". |

| # | Regel |
| --- | --- |
| WB1 | De werkbalk loopt nooit door op een tweede regel. Te weinig ruimte: de optiezone kapt af en toont een knop `»` met de rest in een dropdown. |
| WB2 | Knoppen 28 × 28 px, icoon 20 px. Scheidingslijn 1 px, 18 px hoog. |
| WB3 | Een knop zonder doel (bijv. Spiegelen zonder selectie) is grijs (inkt 30 %). Hij verdwijnt niet. |
| WB4 | Een schakelaar die aan staat: inktvlak, papieren icoon. |

### 2.3 Gereedschapsvenster (versleepbaar)

| # | Regel |
| --- | --- |
| GV1 | Een klein venster met een titelbalk van 18 px (geen tekst, alleen een greep `⋮⋮` en een sluitknop). Twee kolommen knoppen van 32 × 32 px. |
| GV2 | Volgorde: Selecteren (V, `selection`), Verplaatsen (M, `move`), Kopiëren (C, `copy`), Hand / slepen (spatie, nieuw icoon), Lijn (L, `line`), Gat (H, `hole`), Knoop (K, `knot`), Bindlijn (T, `tie-off`), Gum (E, `eraser`), Zoom (nieuw icoon, optioneel). |
| GV3 | Actief gereedschap: inktvlak, papieren icoon, een streep van 2 px in vermiljoen links. |
| GV4 | Verplaatsen en Kopiëren zijn grijs zonder selectie. |
| GV5 | Slepen aan de titelbalk. Dicht bij de linker- of rechterrand van het canvas (< 16 px): het venster klikt vast aan die rand. Bound onthoudt de plaats. |
| GV6 | Standaard: vast links boven in het canvas. |
| GV7 | Tooltip: naam en sneltoets ("Lijn (L)"). Geen letters op de knoppen. |

### 2.4 Zwevende vensters

Zelfde gedrag als het gereedschapsvenster: versleepbaar, vastklikken aan een rand, plaats en maat onthouden, sluiten met `×`, aanzetten met de schakelaar in rij 1 of in het menu Venster. Titel in één woord.

| Venster | Inhoud | Standaard |
| --- | --- | --- |
| **Reeks** | De reeks als lijst. Een klik op een stap kiest de draad op het canvas. In de simulatie volgt de lijst de schuif. Bovenaan: draadlengte. Onderaan, inklapbaar: voorbeeld van de gekozen stap (het vakje van het stappenblad). | uit |
| **Controles** | De lijst van problemen en waarschuwingen. Een klik kiest het onderdeel op het canvas. Geen hulptekst. | uit (de statusbalk toont de stand) |
| **Modules** | Lijst van modules: naam, aantal gaten, slepen om te ordenen, hernoemen en verwijderen met iconen. Onderaan: veld en knop "Module van selectie". | uit |
| **Stap** | Alleen het vakje van één stap, groot. | uit |

| # | Regel |
| --- | --- |
| ZV1 | Een zwevend venster dat de muis niet raakt, wordt iets doorzichtig (dekking 85 %), zoals in Paint.NET. Instelbaar in Venster > Doorzichtige vensters. |
| ZV2 | Venster > Indeling herstellen zet alle vensters terug naar de standaard. |

### 2.5 Statusbalk

Van links naar rechts:

| # | Deel | Inhoud |
| --- | --- | --- |
| SB1 | Hulptekst | De hulptekst van het gereedschap (nu `stab.studio.hint.*`). Eén regel, afgekapt met `…`, volledige tekst in de tooltip. |
| SB2 | Cursor | `x 104,5  d 12,0 mm` (langs de rug en diepte). |
| SB3 | Selectie | `3 gaten` / `1 lijn · 42,5 mm` / leeg. Niets gekozen: totale lijnlengte. |
| SB4 | Controles | Een chip: `✓ naaibaar` (inkt), of `● 2  ▲ 1` (fouten gevuld bolletje, waarschuwingen open driehoek, beide in vermiljoen). Een klik opent het venster Controles. |
| SB5 | Draad | `92 cm` met icoon `rope`. Tooltip: de opbouw. |
| SB6 | Rug | `210 mm`. |
| SB7 | Zoom | `−` schuif `+` en het percentage; knop `1:1` (Ware grootte); knop Passend. |

### 2.6 Naaisimulatie

| # | Regel |
| --- | --- |
| NSU1 | Simulatie aan: een smalle bedieningsstrook zweeft onder in het canvas (geen balk over de hele breedte). Iconen: begin, vorige, afspelen/pauze, volgende, eind; schuif; `14 / 62`; snelheid 1× 2× 4× (dropdown); sluiten. |
| NSU2 | De zin van de stap ("Stap 14: uit bij 4") staat in een klein label boven het canvas, midden, in inkt op papier met een streep vermiljoen links. |
| NSU3 | De huidige draad en de naald in vermiljoen. |
| NSU4 | Het gereedschapsvenster is grijs zolang de simulatie loopt (bewerken is uit, NS1). |

### 2.7 Canvas

| # | Regel |
| --- | --- |
| CV1 | Omgeving van het ontwerp: papier gemengd met 6 % inkt. Het ontwerpvlak (rug × diepte): papier. |
| CV2 | Raster: inkt 12 %. Rugrand: inkt 100 %, 1,5 px. |
| CV3 | Gaten en draad: inkt. Selectie, spook en huidige stap: vermiljoen. Een fout gat (rood in een spook): vermiljoen gevuld met een wit kruisje, zodat het niet alleen kleur is. |
| CV4 | Linialen (deel I van 0.7.2) in een vaste rand van 18 px, achtergrond papier gemengd met 4 % inkt, streepjes en getallen in inkt 60 %. |

## 3. Waar elke functie naartoe gaat (Studio)

Dit is de controlelijst. Elke regel moet in de mockup te vinden zijn.

### 3.1 Van de balken

| Nu | Nieuw |
| --- | --- |
| Titel + `•` | Rij 1, midden (MB3) |
| Label motiefmodus | Rij 1, label naast de titel |
| Opslaan | Werkbalk + Bestand |
| Controleren en exporteren | Werkbalk, primaire knop + Bestand |
| Diagram | Bestand > Exporteren > Lijndiagram (PNG) (`diagram`) |
| Nieuw | Werkbalk + Bestand |
| Passend, Ware grootte | Werkbalk (Passend), statusbalk (beide), Beeld |
| Kalibreren | Beeld > Kalibreren… (`calibrate`) |
| Raster, Nummers | Werkbalk (schakelaars) + Beeld |
| Zes gereedschappen + filter | Gereedschapsvenster + optiezone |
| Verplaatsen, Kopiëren | Gereedschapsvenster + Bewerken |
| Ongedaan maken, Opnieuw | Werkbalk + Bewerken |
| Spiegelen, Rij van kopieën, Verwijderen | Werkbalk + Bewerken |
| Naaisimulatie | Werkbalk + Naaien |
| Achterkant, Rechtop | Werkbalk (schakelaars) + Beeld |
| Hulptekst | Statusbalk (SB1) |
| Meldingsbalk | Toast (U9) |
| Simulatiebalk en -zin | 2.6 |

### 3.2 Van het zijpaneel

| Kaart nu | Nieuw |
| --- | --- |
| **Ontwerp** (rug, gaten, lijnen, omslagen, raster, diepte, blok, draad) | Infoblok bovenaan het menu Ontwerp (alleen lezen, twee kolommen, klein). Rug en draad ook in de statusbalk. |
| Knop "Maak een doos voor dit boek" | Ontwerp > Doos voor dit boek… (`box`) |
| **Inspecteur** | Optiezone (2.2) |
| **Stapvoorbeeld** | Venster Reeks (onderaan) of venster Stap |
| **Controles** + hulptekst | Statusbalk (SB4) + venster Controles + Naaien > Controles. Hulptekst vervalt. |
| **Reeks** + vinkje "reeks tonen" | Venster Reeks. Het vinkje vervalt. |
| **Modules** + hulptekst | Venster Modules. Hulptekst vervalt. |
| **Notities en koppelingen** | Ontwerp > Notities en koppelingen… (dialoog) |
| **Vergrendelde kenmerken** | Infoblok in het menu Ontwerp, met een slot-icoon |
| **Foto als onderlaag** | Beeld > Foto als onderlaag… (dialoog: kiezen, twee punten, hoek). Daarna: optiezone "Foto bewerken" (2.2). Tonen (P) ook in Beeld. |
| **Versies** | Bestand > Versies… (dialoog met lijst, miniatuur, Bekijken, Terugzetten, Naam geven) |
| **Motief** (motiefmodus) | Ontwerp > Motiefgegevens… (dialoog). Hernummeren in Ontwerp. Motiefregels in de statusbalk (SB4). |
| Foutzoeken (Ctrl+Shift+D) | Help > Foutzoeken (alleen in de ontwikkelversie) |

## 4. Menu's

### 4.1 Vorm van een dropdown (zoals Paint.NET)

| # | Regel |
| --- | --- |
| DM1 | Kolom van 20 px voor het icoon, daarna de naam, rechts de sneltoets in inkt 55 %. |
| DM2 | Een schakelaar toont een vinkje in de icoonkolom als hij aan staat. |
| DM3 | Een submenu heeft `▸`. Een opdracht met een dialoog eindigt op `…`. |
| DM4 | Groepen met een dunne lijn. Maximaal 12 regels per menu; meer gaat naar een submenu. |
| DM5 | Regelhoogte 26 px. Achtergrond papier, rand inkt 15 %, schaduw zacht. Hover: inkt 8 %. |
| DM6 | Een grijze opdracht toont in de tooltip waarom (bijv. "Kies eerst gaten"). |
| DM7 | Menu's openen met een klik en daarna met hover naar het buurmenu. Alt opent de menubalk; de letters onderstreept. |

### 4.2 Studio

Sneltoetsen: alle bestaande blijven. Neem ook de sneltoetsen over die sessie S in 0.7.2 koos (Motief invoegen, Millimeters, Formaat wijzigen; zie `docs/changelog/0.7.2-studio.md`). Hieronder staat `(0.7.2)` als de toets daar staat.

**Bestand**
- Nieuw… Ctrl+N · Openen uit de Bibliotheek… Ctrl+O
- Opslaan Ctrl+S · Versies…
- ─ Exporteren ▸ (Controleren en exporteren Ctrl+E · Lijndiagram (PNG))
- ─ Terug naar het startvenster · Sluiten

**Bewerken**
- Ongedaan maken: <handeling> Ctrl+Z · Opnieuw Ctrl+Y
- ─ Kopiëren Ctrl+C · Plakken Ctrl+V · Dupliceren Ctrl+D · Verwijderen Del
- ─ Alles selecteren Ctrl+A · Selectiefilter ▸ (alles / gaten / lijnen / omslagen)
- ─ Verplaatsen M · Kopie plaatsen C · Spiegelen · Rij van kopieën… Ctrl+R

**Beeld**
- Passend Ctrl+0 · Ware grootte Ctrl+1 · Inzoomen · Uitzoomen
- ─ Raster · Nummers N · Millimeters (0.7.2) · Achterkant B · Rechtop R
- ─ Foto als onderlaag… · Foto tonen P
- ─ Kalibreren… · Taal ▸ (Nederlands / English)

**Ontwerp**
- Infoblok: rug, diepte, raster, blok, gaten, lijnen, omslagen, draad; daaronder vergrendelde kenmerken met slot
- ─ Formaat wijzigen… (0.7.2) · Motief invoegen… (0.7.2)
- ─ Modules (venster) · Notities en koppelingen…
- ─ In motiefmodus: Motiefgegevens… · Hernummeren
- ─ Doos voor dit boek…

**Naaien**
- Controles (venster) · Reeks (venster) · Stap (venster)
- ─ Naaisimulatie S
- ─ Draadlengte: 92 cm (alleen lezen, tooltip met de opbouw)
- ─ Naar Export Ctrl+E

**Venster**
- Gereedschap · Reeks · Controles · Modules · Stap (alle als schakelaar)
- ─ Doorzichtige vensters · Indeling herstellen

**Help**
- Sneltoetsen… (één overzicht in een dialoog) · Over Bound
- (ontwikkelversie) Foutzoeken Ctrl+Shift+D

### 4.3 Bibliotheek

**Menu's:** Bestand (Nieuw patroon, Importeren .json…, Importeren motieven…), Bewerken (Openen, Dupliceren, Hernoemen, Verwijderen, Tonen in map, Motief knippen…), Beeld (Sorteren ▸, Filter ▸, Taal ▸), Help.

**Werkbalk:** Nieuw (`new-document`), Importeren (`import`) │ Openen (`studio`), Naar Export (`check-export`), Dupliceren (`copy`), Hernoemen (`rename`), Verwijderen (`delete`), Tonen in map (`find_in_folder`), Motief knippen (nieuw icoon: schaar) │ rechts: zoekveld met icoon (geen woord), Filter ▾ (tag, kenmerk, rol, status, "alleen geldig"), Sorteren ▾.

**Inhoud:**
- Schakelaar Patronen (`patterrns`) / Motieven (nieuw icoon) links boven de lijst, als twee iconen met woord.
- Kaarten in een raster: grote miniatuur, titel, één regel `210 mm · 24 gaten`, een statusicoon. "Bewerkt" alleen in de tooltip.
- Motieven: miniatuur, titel, sterren, icoon geldig of ongeldig. De knoppen Openen, Voorbeeld (3 kopieën), Dupliceren als concept en "Invoegen in het open ontwerp" verschijnen bij hover, als iconen.
- Dubbelklik opent in de Studio.

### 4.4 Export

**Menu's:** Bestand (Patroon laden… Ctrl+O, Exporteren Ctrl+E, Map openen Ctrl+Shift+O, Alles voor het atelier ▸ (map / zip), Afdrukken ▸), Instellingen (Draadmarges…, Map kiezen…, Taal van de PDF ▸), Naaien (Naaiproef toevoegen…, Naaiproeven…, Draadmarges voorstellen…, Doos voor dit boek…), Help.

**Werkbalk:** Laden (`import`) │ maten als schakelchips (`99` `210` `297`) │ taal EN/NL (schakelchips) │ dikte (veld, mm) │ Verborgen knoop (schakelaar, `knot`) │ rechts: Controles-chip, primaire knop **Exporteren** (`export` + woord), split-knop ▾ met Alles voor het atelier (map / zip) en Alles afdrukken.

**Inhoud:**
- Links een smalle kolom met de bestanden als lijst van schakelaars met icoon: Template, Handleiding (+ voorblad), Stappenblad (+ 2 / 3 kolommen, eenvoudige kop), Reeks (.txt), Lijndiagram, Wikkel, Patroonbestand. De suboptie verschijnt pas als het bestand aan staat.
- Midden: groot voorbeeld van het gekozen bestand (bestaat al), met paginakeuze onder.
- De Wikkel krijgt een eigen dropdown-paneel (formaat, bron, merk, snijlijnen, dubbelzijdig …) achter een tandwiel naast de regel Wikkel. Geen uitlegtekst; uitleg in tooltips.
- Draadmarges (speling, beginstaart, eindstaart): Instellingen > Draadmarges… (dialoog).
- Voortgang: een dunne balk in vermiljoen onder de werkbalk en de tekst in de statusbalk. Annuleren in de statusbalk.
- Statusbalk: map (afgekapt), draadlengte, voortgang.

### 4.5 Dialogen (alle schermen)

| # | Regel |
| --- | --- |
| DL1 | Titel links boven (14 px, Libron, inkt). Sluitknop rechts boven. |
| DL2 | Velden in twee kolommen: label rechts uitgelijnd, veld links. Eenheden (mm, cm, %) in het veld, rechts, in inkt 55 %. |
| DL3 | Geen uitlegtekst in de dialoog. Uitleg in een `?`-icoon met tooltip, naast het veld. |
| DL4 | Knoppen rechts onder: Annuleren (rand), primaire knop (inktvlak). Enter = primair, Esc = annuleren. |
| DL5 | Voorbeelden (Rij van kopieën, Formaat wijzigen, Motief invoegen) tonen een kleine tekening, geen zinnen. |

## 5. Palet

### 5.1 Basis

| Token | Waarde | Gebruik |
| --- | --- | --- |
| `--papier` | `#faf5ea` | Achtergrond van alle vlakken, menu's, dialogen, het ontwerpvlak |
| `--inkt` | `#2a2620` | Tekst, iconen, lijnen, gaten, draad, primaire knop |
| `--vermiljoen` | `#e34234` | Accent: selectie, actief gereedschap (streep), focusring, `•` niet bewaard, fout, huidige stap, voortgang |

### 5.2 Afgeleide tinten (mengsels, `color-mix(in oklab, …)`)

| Token | Mengsel | Gebruik |
| --- | --- | --- |
| `--inkt-70` | inkt 70 % + papier | Tweede tekst (labels in het infoblok) |
| `--inkt-55` | inkt 55 % | Sneltoetsen, eenheden |
| `--inkt-30` | inkt 30 % | Grijze knoppen en iconen |
| `--rand` | inkt 15 % | Randen van balken, menu's, vensters |
| `--raster` | inkt 12 % | Raster op het canvas |
| `--hover` | inkt 8 % | Hover van knoppen en menuregels |
| `--balk` | inkt 4 % | Achtergrond van menubalk, werkbalk, statusbalk, linialen |
| `--werkvlak` | inkt 6 % | Ruimte rond het ontwerp op het canvas |
| `--verm-zacht` | vermiljoen 12 % + papier | Selectievlak, achtergrond van een fout-toast, simulatieregel in de reeks |

### 5.3 Regels voor kleur

| # | Regel |
| --- | --- |
| KL1 | Contrast inkt op papier: 13,8 : 1. Alle tekst is inkt of `--inkt-70` (± 7 : 1). |
| KL2 | Contrast vermiljoen op papier: 3,8 : 1. Dat is te laag voor kleine tekst (AA vraagt 4,5 : 1). **Geen tekst in vermiljoen** onder 18 px vet. Vermiljoen wel voor iconen, strepen, bolletjes, randen, selectie en focusring (genoeg voor niet-tekst, 3 : 1). |
| KL3 | De primaire knop is een inktvlak met papieren tekst, niet vermiljoen. Vermiljoen alleen als 2 px streep onder een actieve tab of links van een actief gereedschap. |
| KL4 | Fout, waarschuwing en goed verschillen ook in vorm: fout = gevuld bolletje, waarschuwing = open driehoek, goed = vinkje. Fout en waarschuwing in vermiljoen, goed in inkt. Geen groen, geen geel. |
| KL5 | Alle kleuren als CSS-variabelen in één bestand (`src/gedeeld/thema.css`). Geen losse kleurwaarden in de componenten. Zo kan later een donkere modus (papier en inkt omgekeerd). Donker valt buiten deze mockup. |
| KL6 | PDF's veranderen niet. Het palet geldt alleen voor de schermen. |

### 5.4 Letters

Libron. Basis 13 px. Menu en werkbalk 13 px. Statusbalk en sneltoetsen 12 px. Titel in rij 1 en dialoogtitels 14 px. Getallen met `font-variant-numeric: tabular-nums` (de statusbalk springt dan niet).

## 6. Iconen

### 6.1 Wat er is (34 PNG's, 512 × 512, zwart, transparant)

| Icoon | Functie |
| --- | --- |
| `selection` | Selecteren (V) |
| `move` | Verplaatsen (M) |
| `copy` | Kopiëren (C), Dupliceren |
| `line` | Lijn (L) |
| `hole` | Gat (H) |
| `knot` | Knoop (K), Verborgen knoop (Export) |
| `tie-off` | Bindlijn (T) |
| `eraser` | Gum (E) |
| `delete` | Verwijderen |
| `undo` | Ongedaan maken |
| `flip` | Spiegelen |
| `row_of_copies` | Rij van kopieën |
| `insert_motif` | Motief invoegen |
| `resize` | Formaat wijzigen |
| `ruler` | Millimeters (linialen) |
| `achterkant` | Achterkant (B) |
| `turn_upright` | Rechtop (R) |
| `fit_to_frame` | Passend (Ctrl+0) |
| `calibrate` | Kalibreren |
| `needle` | Naaisimulatie (S), menu Naaien |
| `rope` | Draadlengte, Draadmarges |
| `diagram` | Lijndiagram (PNG) |
| `check-export` | Controleren en exporteren; scherm Export |
| `export` | Exporteren (knop in Export) |
| `import` | Importeren, Patroon laden |
| `save` | Opslaan |
| `new-document` | Nieuw |
| `rename` | Hernoemen |
| `find_in_folder` | Tonen in map, Map openen |
| `library` | Scherm Bibliotheek |
| `studio` | Scherm Studio |
| `patterrns` | Patronen (Bibliotheek). **Hernoem het bestand naar `patterns`.** |
| `box` | Doos voor dit boek |
| `repeat` | **Referentie voor pijlen.** Functie: Omdraaien bij een kruising (A over B ↔ B over A). Zie V1. |

### 6.2 Wat niet gelijk is

Gemeten op 512 px (mediaan van de lijndikte):

| # | Verschil | Iconen |
| --- | --- | --- |
| IC1 | **Lijndikte wisselt** van ± 22 px tot ± 120 px. `repeat` heeft ± 64–72 px. | dun: `achterkant` (22), `line` (31), `resize` (32), `copy` (40), `fit_to_frame` (47); dik: `undo` (105), `turn_upright` (120, gevuld deel) |
| IC2 | **Pijlpunten verschillen:** `repeat` heeft een gevulde driehoek. Andere hebben een open punthaak (`undo`, `fit_to_frame`, `resize`, `insert_motif`, `achterkant`) of een andere verhouding (`move`, `export`, `import`). | `undo`, `fit_to_frame`, `resize`, `insert_motif`, `achterkant`, `export`, `import`, `move`, `turn_upright` |
| IC3 | **Vol en open door elkaar:** vlakke vormen (`box`, `save`, `library`, `ruler`, `hole`, `check-export`, `insert_motif`) naast lijntekeningen (`copy`, `new-document`, `selection`, `resize`, `flip`). | zie links |
| IC4 | **Geen witruimte:** elk icoon raakt de rand. Grote vormen lijken daardoor zwaarder dan dunne. | alle |
| IC5 | **Details te fijn voor 20 px:** de hand in `diagram`, de touwlussen in `rope`, het potlood in `calibrate`. | `diagram`, `rope`, `calibrate`, `needle`, `knot` |

### 6.3 Regels voor de nieuwe set

| # | Regel |
| --- | --- |
| IR1 | Tekenraster 24 × 24, veilige zone 20 × 20 (2 px rand vrij). Eén kleur: `currentColor`. Uitvoer: SVG. |
| IR2 | **Lijndikte 2,5 px** op 24 px (= de dikte van `repeat`, ± 0,14 × de icoongrootte). Rechte uiteinden, zoals `repeat`. Hoeken van lijnen rond met straal 1 px. |
| IR3 | **Pijlen:** schacht 2,5 px; punt = gevulde gelijkbenige driehoek, breedte 6,5 px, lengte 4,5 px, zoals `repeat`. Geldt voor `undo`, opnieuw, `export`, `import`, `move`, `fit_to_frame`, `resize`, `insert_motif`, `achterkant`, `turn_upright` en de terugknop van rij 1. |
| IR4 | **Mengvorm:** omtrek in lijnen van 2,5 px, met hoogstens één gevuld vlak als accent (zoals de punt van `repeat`). Grote gevulde vlakken (`box`, `save`, `library`, `ruler`, `hole`) worden omtrek met één gevuld detail. Uitzondering: `hole` mag een gevulde stip van 6 px houden (een gat is een punt). |
| IR5 | Vereenvoudig de fijne iconen (IC5): `diagram` zonder hand (blad met drie lijnen en twee punten), `rope` als twee lussen, `calibrate` als winkelhaak met drie streepjes, `needle` zonder draad of met één boog, `knot` als lus. |
| IR6 | Hetzelfde optische gewicht: een vierkant icoon gebruikt 18 × 18, een rond icoon 20 × 20, een hoog icoon 14 × 20. |
| IR7 | Bewaar de nieuwe set in `img/icons/ui/*.svg`. Verander de PNG's in `img/icons/` niet (bron van de gebruiker). |
| IR8 | Maak een iconenblad: oud (PNG) en nieuw (SVG) naast elkaar, op 20 px en op 48 px, in inkt op papier en in papier op inkt (actieve staat). |

### 6.4 Nieuwe iconen (zelfde stijl)

Opnieuw (gespiegelde `undo`), Plakken, Nummers (`#`), Raster, Hand (slepen), Zoom, Ware grootte (`1:1`), Foto als onderlaag, Versies (klok met pijl, pijl volgens IR3), Controles (vinkje in een schild of lijst), Reeks (lijst met nummers), Modules (drie blokjes), Notities, Stap, Motieven (Bibliotheek), Motief knippen (schaar), Zoeken, Filter, Sorteren, Afdrukken, Bundel / zip, Instellingen (tandwiel), Taal, Naaiproef, Afspelen, Pauze, Vorige, Volgende, Begin, Eind, Slot (vergrendeld), Help.

## 7. De mockups

### 7.1 Vorm

- Eén interactieve HTML-pagina, gepubliceerd als artifact (gebruik het Design-type als de sessie het aanbiedt).
- Geen echte logica. Wel: menu's openen met een klik, het gereedschapsvenster en de zwevende vensters zijn versleepbaar, een knop wisselt tussen de schermen M1–M14, tooltips werken.
- Vensterformaat: 1440 × 900 (laptop). Ook één beeld van M1 op 1280 × 720 (smal: test WB1).
- Ontwerp op het canvas: een echt patroon uit de repo als dat er is (bijv. lotus 210 of kikko 99, `holes`, `lines`, `wraps` uit het `.json`). Anders een eenvoudig yotsume-ontwerp (4 gaten, rug 210, diepte 12).
- Teksten in het Nederlands. Gebruik waar mogelijk de bestaande teksten uit `src/i18n/nl.json`.

### 7.2 Lijst van mockups

| # | Scherm | Wat het toont |
| --- | --- | --- |
| M1 | Studio, rust | Ontwerp open, niets gekozen, Selecteren actief, gereedschapsvenster links, geen zwevende vensters, statusbalk `✓ naaibaar`. |
| M2 | Studio, gat gekozen | Optiezone voor één gat (2.2). Selectie in vermiljoen. |
| M3 | Studio, kruising gekozen | Optiezone voor een kruising met Omdraaien. |
| M4 | Studio, menu's | Elk menu van 4.2 open (één beeld per menu, of interactief). Ontwerp met het infoblok. |
| M5 | Studio, vensters | Reeks, Controles en Modules open; gereedschapsvenster versleept naar rechts; één venster doorzichtig (ZV1). |
| M6 | Studio, fouten | Statusbalk `● 2 ▲ 1`, venster Controles open, één fout gekozen op het canvas; een waarschuwing-toast. |
| M7 | Studio, naaisimulatie | 2.6: strook onder, zin boven, stap 14 in vermiljoen, gereedschap grijs. |
| M8 | Studio, spook | Motief invoegen met een rood gat (CV3) en de optiezone "Enter neerzetten · Esc stoppen". |
| M9 | Studio, motiefmodus | Label "motief", menu Ontwerp met Motiefgegevens en Hernummeren. |
| M10 | Studio, leeg | Geen ontwerp: midden een icoon `new-document` groot en twee knoppen: Nieuw, Openen. |
| M11 | Bibliotheek, patronen | 4.3, met het Filter-menu open. |
| M12 | Bibliotheek, motieven | 4.3, hover op een kaart met de iconen. |
| M13 | Export | 4.4, Template gekozen, voorbeeld midden, split-knop open. |
| M14 | Dialogen | Nieuw, Formaat wijzigen, Motief invoegen, Rij van kopieën, Kalibreren, Versies, Notities en koppelingen, Draadmarges, Sneltoetsen (volgens 4.5). |
| M15 | Iconenblad | IR8. |
| M16 | Palet | De tokens van 5 met staal, waarde en gebruik; de contrastwaarden van KL1–KL2. |

### 7.3 Controles op de mockup

| # | Controle |
| --- | --- |
| MC1 | In M1 staan buiten de menubalk hoogstens 12 woorden (hulptekst, statusbalk, primaire knop). Tel ze. |
| MC2 | In M1 op 1440 × 900 is het canvas minstens 85 % van de oppervlakte van het venster. |
| MC3 | Elke regel van 3.1 en 3.2 is te vinden. Maak een lijst met per regel het mockup-nummer. |
| MC4 | Elke knop met alleen een icoon heeft een tooltip met naam en sneltoets. |
| MC5 | Geen tekst in vermiljoen (KL2). Geen kleur buiten de tokens van 5. |
| MC6 | De werkbalk loopt op 1280 px niet door op een tweede regel (WB1). |
| MC7 | Alle pijlen volgen IR3. Leg ze op het iconenblad naast `repeat`. |

## 8. Werkplan voor de mockup-chat

| # | Stap | Resultaat |
| --- | --- | --- |
| K1 | Lees dit plan. Lees `src/stab/ui/` (Studio.svelte, Panelen.svelte, toestand.svelte.ts, BibliotheekScherm.svelte, ExportScherm.svelte, Wikkel.svelte) en `src/i18n/nl.json`. Controleer de lijst in 3 tegen de code. | Lijst van verschillen (bijv. functies uit 0.7.2 of 0.7.3 die hier ontbreken). |
| K2 | Iconen: zet de 34 PNG's om naar SVG volgens 6.3. Teken de pijlen opnieuw (IR3). Teken de nieuwe iconen (6.4). | `img/icons/ui/*.svg`, iconenblad M15. |
| K3 | Thema: tokens van 5 in één CSS-blok. | Palet M16. |
| K4 | Raamwerk: menubalk, werkbalk, gereedschapsvenster, statusbalk, canvas (M1). | M1, en M1 op 1280 px. Laat dit zien aan de gebruiker vóór K5. |
| K5 | De andere schermen M2–M14. | Alle mockups. |
| K6 | Controles MC1–MC7. | Lijst met resultaat per controle. |
| K7 | Publiceer de pagina. Schrijf een korte notitie in het project: wat klaar is, de keuzes die je zelf maakte, de open vragen. | Artifact en notitie. |

## 9. Open vragen (met standaardkeuze)

De mockup-chat gebruikt de standaardkeuze. De gebruiker kan later wisselen.

| # | Vraag | Standaard |
| --- | --- | --- |
| V1 | Wat is de functie van `repeat`? | Omdraaien bij een kruising. Opnieuw krijgt een gespiegelde `undo`. |
| V2 | Waar staat de taalkeuze? | Beeld > Taal (geen knop meer in de kop). |
| V3 | Het startvenster en Boxbuilder 3D Suite ook in deze stijl? | Niet in deze mockup. Wel het palet, zodat het later past. |
| V4 | Twee rijen (menubalk + werkbalk met optiezone) of drie rijen (optiebalk apart)? | Twee rijen. Toon in M2 ook een klein beeld met drie rijen ter vergelijking. |
| V5 | Hand en Zoom als gereedschap? | Hand ja (spatie blijft). Zoom optioneel, grijs in de mockup. |
| V6 | Versienummer van deze vernieuwing? | Kiest de gebruiker na de mockup. |

## 10. Opdracht voor de mockup-chat

```
Lees "Bound – plan UI-vernieuwing StabApp Studio (mockups, werkbalk, menu's, palet).md"
in het project helemaal. Lees ook plan 0.7 (hoofdstuk 2.4) en plan 0.7.2 (deel F, G, H, I).

De code staat in C:\Users\Gebruiker\boxbuilder.dev\boxbuilder (src/stab/ui/, src/i18n/nl.json).
De iconen staan in img/icons/ (34 PNG's, 512 px). Verander geen code van Bound en geen PNG.

Voer K1 t/m K7 uit (hoofdstuk 8), in die volgorde.
Na K4: stop en laat M1 zien. Ga pas verder na akkoord van de gebruiker.

Regels:
- Elke functie uit hoofdstuk 3 is te vinden in de mockups (MC3).
- Alleen de kleuren van hoofdstuk 5. Geen tekst in vermiljoen (KL2).
- Alle iconen volgens 6.3. Pijlen zoals repeat (IR3).
- Libron voor alle tekst.
- Een vraag uit hoofdstuk 9: neem de standaardkeuze en noteer het.
- Een regel is onduidelijk: kies de eenvoudigste uitleg, noteer de keuze en ga door.
- Schrijf de nieuwe SVG's naar img/icons/ui/.
- Geef aan het einde: de link naar het artifact, de resultaten van MC1–MC7, de keuzes en de open punten.
```
