# Inventaris Boxbuilder-UI: waar elke functie naartoe gaat (0.8.4)

5 dec 2026. Bouwplan 0.8.4, stap B (11.1). Bron: `src/boxbuilder/ui/` van release 0.8.3 (tag `v0.8.3`, op 5 dec in deze branch samengevoegd): `App.svelte` en alle panelen, sneltoetsen, vensters, popups en `data-testid`'s. Begin: bijlage 1 van het bouwplan.

**Kolommen.** *Nu*: de plaats in de huidige UI. *Nieuw*: de plaats na 0.8.4 (met de regel uit het bouwplan). *testid*: de `data-testid` nu (blijft waar het kan, bouwplan 3). *Test*: de test die de functie in de nieuwe UI bewijst (T4). `ui/…` = een bestaande Playwright-test die mee verhuist; `unit/…` = een bestaande unit-test; **nieuw X** = een nieuwe test in stap X; **hand** = een handmatige controle in stap K (lijst onderaan).

**⚑ =** het bouwplan noemt geen plaats voor deze functie; Claude koos de plaats volgens het plan (de eenvoudigste uitleg, SP6). Controleer deze regels in het bijzonder.

**(0.8.3)** = de functie kwam erbij in 0.8.3 (plan 0.8.3: papierbibliotheek, schuine delen samen plaatsen).

## 1. Kop, bestand en meldingen (`App.svelte`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I1 | Terug naar het startvenster | Kop: knop "Start" | Rij 1: "◂ Bound" (Menubalk, RM1) + Bestand › Terug naar het startvenster | – | ui/start |
| I2 | Naam en ondertitel van de module | Kop: "Boxbuilder 3D Suite" en ondertitel | Rij 1: titel van het ontwerp met `•` bij niet bewaard (RM1); de modulenaam in Help › Over Bound ⚑ | – | nieuw D (rij 1) |
| I3 | Venstertitel "naam – Boxbuilder 3D Suite" | `App.svelte` (`document.title`) | `BoxApp.svelte`, gelijk | – | hand |
| I4 | Nieuw ontwerp | Kop: Nieuw → venster Templatekeuze | Werkbalk Nieuw + Bestand › Nieuw (Ctrl+N) → Hoofdmenu › Templates (HM2) | – | ui/templatekeuze |
| I5 | Openen (`.boxbuilder`, bestandskeuze) | Kop: Openen | Werkbalk Openen + Bestand › Openen… (Ctrl+O); Hoofdmenu › Ontwerpen › Openen en Importeren (HM3) | – | ui/rooktest |
| I6 | Opslaan | Kop: Opslaan | Werkbalk Opslaan + Bestand › Opslaan (Ctrl+S, GD6) | – | ui/rooktest |
| I7 | Een dubbelgeklikt `.boxbuilder`-bestand opent direct (`startTekst`) | `App.svelte`, `laadTekst` | `BoxApp.svelte`: opent in de Studio | – | unit/start + hand |
| I8 | Waarschuwing bij openen (oud chitsu-bestand als preset, template volgt, nieuwere versie) | Foutblok onder de kop | Toast "waarschuwing" (U9) | – | unit/bestand + hand |
| I9 | Doos voor een boek: het boek is dikker of dunner geworden (N6, `controleerBoek`) | Foutblok | Toast "waarschuwing" | – | unit/koppeling + hand |
| I10 | Foutmelding (lezen, schrijven, PDF) met Sluiten | Foutblok onder de kop | Toast "fout", blijft tot sluiten (bijlage 1, U9) | – | hand |
| I11 | PDF… met keuzevenster | Kop: knop PDF… | Werkbalk: primaire knop **PDF** → scherm Export (Ctrl+E, RM1, 6.2) | – | ui/export (T5) |
| I12 | Keuze aftekentekening / print 1:1 / beide | Exportvenster (keuzerondjes) | Export › lijst: Handleiding (voorblad, snijoverzicht, uitleg tekeningen), Grijsbord, Papier (per soort), Print 1:1 (grijsbord, papier per soort), Uitslagen (EX2, EX3); keuzes in `bound.boxbuilder.export` | – | unit/exportkeuze (EX3), ui/export (EX2), ui/pdf-paginas |
| I13 | Uitleg bij de keuze | Exportvenster, tekst | Tooltip van de regel in de lijst (U8) | – | hand |
| I14 | PDF maken, "Bezig…" | Exportvenster › Maken | Export › Exporteren (Ctrl+E) en ▾ › PDF / Alles in één map (Ctrl+Shift+E) / Afdrukken… (Ctrl+P); schrijft in Documenten\Bound\Boxbuilder\<naam> of de gekozen map (in de browser: download); "Bezig…" en laatste export in de statusbalk (EX5, EX7) ⚑ | – | ui/export (T5, EX5), ui/exportmelding |
| I15 | Melding "past niet" na de PDF | Foutblok | Toast "waarschuwing" in Export + chip Meldingen (EX5) | – | unit/h17-h19-handleiding (past niet), ui/export (EX5: meldingen) |
| I16 | Melding na de export: Map openen (plan 0.8.2) | `MapOpenen` naast de knop PDF | Blijft, naast Exporteren (EX6) | – | ui/exportmelding (EM3–EM6) |
| I17 | Vraag bij open wijzigingen van vrij boetseren: doorvoeren / zoals in 3D / annuleren | Dialoog bij PDF | Blijft als Dialoog bij Exporteren in `ExportScherm` (EX6, GR5) | `vrij-export` | ui/export (EX6) |
| I18 | Taalkeuze | Kop: `Taalkeuze` | Beeld › Taal (RM4); in Export ook EN/NL voor de PDF (EX5) | – | unit/talen + nieuw D |

## 2. Templatekeuze (`Templatekeuze.svelte`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I19 | Venster met 19 templatekaarten | Dialoog Templatekeuze | Hoofdmenu › Templates (`TemplatesTab.svelte`), groepen Dozen (12) en Kasten en lades (7) (HM2, BB-B7) | – | ui/templatekeuze, ui/hoofdmenu (HM2), unit/ui-boxbuilder/kaartrenderer |
| I20 | Klik op een kaart = nieuw ontwerp | Templatekeuze | Klik kiest; dubbelklik of Enter maakt het ontwerp en opent de Studio (HM2) | – | ui/hoofdmenu (HM2) |
| I21 | Animatie bij hover en focus | Templatekeuze (SVG-beelden) | `Templatekaart.svelte` in WebGL, `kaartrenderer.ts`, `kaartmodel.ts` (TK1–TK14) | – | ui/hoofdmenu (TK10 a, b, g; TK3), unit/ui-boxbuilder/kaartrenderer |
| I22 | Annuleren, Esc, klik buiten | Templatekeuze | Vervalt: het hoofdmenu is een scherm; terug naar de Studio met de schermkeuze in rij 1 ⚑ | – | ui/hoofdmenu (HM2: terug via de schermkeuze) |
| I23 | Uitleg "Eén klik opent de template…" | Templatekeuze, tekst | Statusbalk, hulptekst (HM6) | – | hand |
| I24 | Presets als eigen kaart (chitsu A/B/C, clamshell met lade …) | Templatekeuze | Templatekaarten in hun groep (BB-B7); geen standaardmaten onder de naam (BB-B8) | – | ui/templatekeuze (TN1–TN3), unit/ui-boxbuilder/kaartrenderer (BB-B7) |

## 3. Maten en instellingen (`Templatepaneel`, `Parameterpaneel`, `Getalveld`; vanaf stap F `Eigenschappen`, `Vakkenopties`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I25 | Invoermaten van de template (binnenmaat) | Templatepaneel › Maten | Eigenschappen, groepen per deel, Eenvoudig (EV2, EV3, 6.6) | – | ui/eigenschappen (BG9, EV2, EV3), unit/begrippen (BG9) |
| I26 | Aantal (lades, lagen, vakken …) | Templatepaneel, Bakkentorenpaneel | Eigenschappen, veld met `b-aantal` | `groep-aantal` | ui/aantal-velden |
| I27 | Keuzes van de template (bijv. soort deksel) | Templatepaneel | Eigenschappen, keuzeveld in de groep | `keuzes` (tot stap K), `data-keuze` | ui/rooktest; ui/eigenschappen (BG9) |
| I28 | Schakelaars (bijv. "Heeft deksel") | Templatepaneel | Eigenschappen › Eenvoudig (EV2) | `schakelaars` (tot stap K), `data-keuze` | ui/bakafstand, ui/deksels |
| I29 | Afgeleide maten met "vast" / vrijgeven | Templatepaneel › Afgeleid | Eigenschappen › Alles, `slot` rechts; klik = vrijgeven (EV2, EV5, BB-B12) | – | ui/eigenschappen (EV5: slot) |
| I30 | Dikte grijsbord `t` | Templatepaneel › Instellingen | Eigenschappen › Materiaal (Alles) + materiaalprofiel (EV8, 8) | – | ui/eigenschappen (EV8), unit/materiaalprofiel (MP8), ui/geschiedenis (MP4, MP5) |
| I31 | Getalveld: knoppen één minder / één meer | `Getalveld` | Getalveld: ↑↓ 1 mm, Shift 10, Alt 0,1, muiswiel, som, fout in vermiljoen (EV6); knoppen − + alleen bij een aantal (mockup) ⚑ | – | ui/eigenschappen (EV6), unit/begrippen (som, stap) |
| I32 | Eenheid naast het getal | `Getalveld` | Eenheid in het veld (EV5) | – | ui/eigenschappen (EV5) |
| I33 | Kraagdoos: lengte, breedte, hoogte binnen (`Li`, `Wi`, `Hi`) | Parameterpaneel › Bak | Eigenschappen › Bak, label binnen | – | unit/h1-maten + ui/eigenschappen (EV5) |
| I34 | Binnenbodem karton / papier | Parameterpaneel | Eigenschappen › Materiaal (Alles); deel van het profiel (MP1) | – | ui/eigenschappen (EV8), unit/materiaalprofiel (MP8), ui/geschiedenis (MP4, MP5) |
| I35 | Uitsteek kraag `u` en "u is nagemeten" | Parameterpaneel › Kraag en deksel | Eigenschappen › Kraag; nagemeten via de meetlat (EV7) | – | ui/eigenschappen (EV7) |
| I36 | Speling deksel `s` | Parameterpaneel | Eigenschappen › Deksel | – | ui/eigenschappen (BG9) |
| I37 | Wandhoogte deksel `hd` met "vastzetten" | Parameterpaneel | Eigenschappen › Deksel, `slot` (EV5) | – | ui/deksels, ui/eigenschappen (EV5) |
| I38 | Nagemeten: binnenlengte en -breedte bak, kraag buiten lengte en breedte (leeg = berekend) | Parameterpaneel › Nagemeten | Meetlat-icoon bij het veld: regel "gemeten [ ] mm", stip bij een nagemeten maat (EV7) | – | ui/eigenschappen (EV7) |
| I39 | Instellingen `t`, `l`, `sk`, `o`, `f` | Parameterpaneel › Instellingen | Eigenschappen › Materiaal (Alles) + materiaalprofiel (EV8, MP1) | – | ui/eigenschappen (EV8), unit/materiaalprofiel (MP8), ui/geschiedenis (MP4, MP5) |

## 4. Bakkentoren (`Bakkentorenpaneel`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I40 | Paneel van de bakkentoren | Linkerkolom | Eigenschappen › groep Bakken, met de inhoud van het oude paneel (zie open punt 8) ⚑ | `bakkentoren` | ui/bakafstand, ui/eigenschappen (BG9) |
| I41 | Aantal lagen `n` | Bakkentorenpaneel | Eigenschappen › Lagen, aantal | – | ui/rooktest (bakkentoren), ui/eigenschappen (BG9); in de groep Bakken ⚑ |
| I42 | Bak buiten `Ab`, `Db` | Bakkentorenpaneel › Maten | Eigenschappen › Bakken, label buiten | – | ui/rooktest (bakkentoren), ui/eigenschappen (BG9); in de groep Bakken ⚑ |
| I43 | Wat blijft gelijk: totale hoogte `H` of bakhoogte `hb` | Bakkentorenpaneel | Eigenschappen › Lagen, keuze bovenaan de groep ⚑ | – | ui/rooktest (bakkentoren), ui/eigenschappen (BG9); in de groep Bakken ⚑ |
| I44 | Bovenkant: dak of deksel | Bakkentorenpaneel | Eigenschappen › Deksel, keuze ⚑ | – | ui/deksels |
| I45 | Scharnierhoek achter / voor | Bakkentorenpaneel | Eigenschappen › Lagen, keuze ⚑ | – | ui/rooktest (bakkentoren), ui/eigenschappen (BG9); in de groep Bakken ⚑ |
| I46 | Bekleed alle bakken | Bakkentorenpaneel | Eigenschappen › Bakken, schakelaar ⚑ | `alle-bakken` | ui/schermafdrukken-061 |
| I47 | Deksel: dekselhoogte `hd` (vast) en speling `sd` | Bakkentorenpaneel › Deksel | Eigenschappen › Deksel | `bt-deksel` | ui/deksels |
| I48 | Regel "Toren … × …, bak hb …" | Bakkentorenpaneel › Lagen | Eigenschappen › Lagen, samenvatting rechts in de kop (EV3) | – | ui/rooktest (bakkentoren), ui/eigenschappen (BG9); in de groep Bakken ⚑ |
| I49 | Per laag: helft A / B | Bakkentorenpaneel › Lagen | Eigenschappen › Lagen, per laag een regel ⚑ | – | ui/rooktest (bakkentoren), ui/eigenschappen (BG9); in de groep Bakken ⚑ |
| I50 | Per laag: Vakken (kiest het segment) | Bakkentorenpaneel | Gereedschap Vakken (W), klik op de laag; Eigenschappen › Vakken | – | ui/rooktest |
| I51 | Per laag: Naar alle lagen | Bakkentorenpaneel | Eigenschappen › Vakken, knop "Naar alle lagen" ⚑ | – | ui/rooktest (bakkentoren X4); in de groep Bakken ⚑ |
| I52 | Botsingscontrole: vrij tot … ° / … botst bij … ° | Bakkentorenpaneel | Statusbalk (meldingen) + venster Meldingen ⚑ | `botsing`; bij een modulaire toren die in fasen beweegt de verwijzing `botsing-kb5` (0.9.6, V580) | ui/rooktest; ui/vormen-096-gebruik |
| I53 | Instellingen `t`, speling `c`, speling tussen lagen `v` | Bakkentorenpaneel › Instellingen | `t`: Eigenschappen › Materiaal; `c`, `v`: Eigenschappen › Lagen (Alles) | – | ui/rooktest (bakkentoren), ui/eigenschappen (BG9); in de groep Bakken ⚑ |
| I54 | Onderste bak beweegt mee, afstand onder `vo` | Bakkentorenpaneel | Eigenschappen › Lagen (Alles) | `bt-mee-onder` | ui/bakafstand |
| I55 | Bovenste bak beweegt mee, afstand boven `vb` | Bakkentorenpaneel | Eigenschappen › Lagen (Alles) | `bt-mee-boven` | ui/bakafstand |
| I56 | Uitleg "Een bak die niet meebeweegt…" | Bakkentorenpaneel, tekst | Tooltip van de schakelaar (U8) | – | hand |

## 5. Deellijn (`Deellijnpaneel`, alleen D3, D2, bakkentoren)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I57 | Paneel Deellijn | Linkerkolom (alleen D3, D2, bakkentoren) | Gereedschap Deellijn (D), grijs bij andere templates (GR2) + optiezone + Eigenschappen › Deuren (bijlage 1) | `deellijn` | ui/rooktest |
| I58 | Kraaghoogte `hk` (D3) | Deellijnpaneel | Eigenschappen › Kraag | – | ui/rooktest (deellijn X6), ui/eigenschappen (BG9) |
| I59 | Scharnier links / rechts | Deellijnpaneel, keuzerondjes | Optiezone Deellijn, schakelaar links / rechts ⚑ | – | ui/eigenschappen (6.4: optiezone Deellijn); ook in de groep Deellijn |
| I60 | Voorbeelden: D3 standaard, horizontaal, hoek tot hoek | Deellijnpaneel, knoppen | Optiezone Deellijn: standaard, horizontaal ⚑, hoek tot hoek (6.4) | – | ui/rooktest (deellijn X6); optiezone Deellijn: hand |
| I61 | Punten van de deellijn slepen | Deellijnpaneel, diagram | Gereedschap Deellijn: punten slepen in het diagram in Eigenschappen › Deuren ⚑ (slepen op het model: open punt) | – | ui/rooktest (deellijn X6) |
| I62 | Scharnierhoek achter / voor (bakkentoren) | Deellijnpaneel | Optiezone Deellijn ⚑ | – | ui/eigenschappen (6.4: optiezone Deellijn); ook in de groep Deellijn |
| I63 | Schuif "Open" (hoek) | Deellijnpaneel | Werkbalk › Open en dicht (venster met schuiven, 6.2) | – | ui/studio (6.2, DW4), ui/scharnieren |
| I64 | Uitkomst: hoek, naad, kraag, max. | Deellijnpaneel | Optiezone Deellijn (hoek, standaard: 6.4); naad en kraag in de tooltip ⚑ | `dl-hoek`, `dl-naad` | ui/rooktest |
| I65 | Melding: botst | Deellijnpaneel | Eigenschappen › Deellijn (SP6, open punt 8) ⚑ | `dl-botst` | ui/rooktest (deellijn X6); in de groep Deellijn ⚑ |

## 6. Sluiting (`Sluitingpaneel`, slepen in 3D)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I66 | Paneel Sluiting | Linkerkolom | Gereedschap Sluiting (P) + optiezone + Eigenschappen › Sluiting (bijlage 1) | `sluitingpaneel` | ui/sluiting |
| I67 | Pen en lus / Geen sluitpennen | Sluitingpaneel, keuzerondjes | Optiezone Sluiting (soort) + Eigenschappen › Sluiting | `sluiting-pen-en-lus`, `sluiting-geen` | ui/sluiting |
| I68 | Vastgezet: versleept in 3D | Sluitingpaneel | Eigenschappen › Sluiting, `slot` (klik = automatisch) | `sluiting-slot` | ui/sluiting |
| I69 | Plaats langs de rand | Sluitingpaneel | Eigenschappen › Sluiting | `sluiting-plaatsen` | ui/sluiting |
| I70 | Symmetrie (Shift tijdens slepen = alleen deze) | Sluitingpaneel, vinkje | Optiezone Sluiting, schakelaar symmetrie (6.4) | – | ui/sluiting |
| I71 | Automatisch | Sluitingpaneel, knop | Optiezone Sluiting, automatisch (6.4) | – | ui/sluiting |
| I72 | Lusje: automatisch | Sluitingpaneel, per lusje | Eigenschappen › Sluiting, per lusje (SP6, open punt 8) ⚑ | – | ui/sluiting (SG6); in de groep Sluiting ⚑ |
| I73 | Pen en lus slepen langs de rand; Alt = fijn, Shift = alleen deze | 3D-weergave | Gereedschap Sluiting (P), slepen; Alt en Shift blijven | – | ui/sluiting |
| I74 | Dubbelklik op pen of lusje = automatisch | 3D-weergave | Gereedschap Sluiting, dubbelklik blijft | – | ui/sluiting |

## 7. Onderdelen, lades en vakken

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I75 | Onderdelenlijst: kies een segment (bak, lade …) | `Onderdelenlijst`, linkerkolom | Venster Stuklijst (klik kiest in 3D) + Gereedschap Kiezen (V) (bijlage 1) | – | ui/lades (LD2) |
| I76 | Ladepaneel bij een gekozen lade | `Ladepaneel`, linkerkolom | Eigenschappen › Lades (bijlage 1) | `ladepaneel` | ui/lades |
| I77 | Hoogte ladevak `Hk` | Ladepaneel | Eigenschappen › Lades | – | ui/lades |
| I78 | Lusje: vanaf links (versleept) of midden; Automatisch | Ladepaneel | Eigenschappen › Lades + optiezone Sluiting | – | ui/lades |
| I79 | Papier: alle lades / per lade | Ladepaneel en Toewijzing | Optiezone Penseel: alle lades / per lade (6.4) + venster Bekleding | `per-lade` | ui/rooktest |
| I80 | Kopieer naar alle lades | Ladepaneel | Eigenschappen › Lades, knop ⚑ | `kopieer-lades` | ui/lades |
| I81 | Uitleg "Vakken: zie het paneel hieronder…" | Ladepaneel, tekst | Statusbalk, hulptekst van Vakken (U8) | – | hand |
| I82 | Vakkenpaneel bij een gekozen segment | `Vakkenpaneel`, linkerkolom | Gereedschap Vakken (W), grijs zonder segment (GR2) + optiezone + Eigenschappen › Vakken | `vakkenpaneel` | ui/rooktest |
| I83 | Aantal vakken en varianten (huidig, voorstellen) | Vakkenpaneel | Eigenschappen › Vakken, de varianten als kleine knoppen ⚑ | – | ui/rooktest (vakken); in de groep Vakken |
| I84 | Bewerken | Vakkenpaneel | Gereedschap Vakken | – | ui/studio (GR2), ui/rooktest (vakken) |
| I85 | Diagram: schot slepen, dubbelklik | Vakkenpaneel, diagram | Gereedschap Vakken op het model (bovenaanzicht) + diagram in Eigenschappen › Vakken ⚑ | – | ui/rooktest (vakken: slepen SL2, SL6) |
| I86 | Per rij: vak erbij / vak eraf | Vakkenpaneel | Optiezone Vakken: vakken ± (6.4) | – | ui/rooktest (vakken: + en −), ui/eigenschappen (6.4: optiezone, rij 1) |
| I87 | Per rij: smaller / breder (Shift = 5 mm) | Vakkenpaneel | Eigenschappen › Vakken, per rij (SP6, open punt 8) ⚑ | – | ui/rooktest (vakken); in de groep Vakken ⚑ |
| I88 | Slot per rij of vak: vastgezet, klik = weer afleiden | Vakkenpaneel (🔒) | Eigenschappen › Vakken, `slot` (BB-B12) | – | ui/rooktest (vakken: slepen SL2, SL6) |
| I89 | Rij erbij / Rij weg | Vakkenpaneel | Optiezone Vakken (6.4) | – | ui/rooktest (vakken), ui/eigenschappen (6.4: optiezone Vakken) |
| I90 | Draai | Vakkenpaneel | Optiezone Vakken ⚑ | – | ui/rooktest (vakken), ui/eigenschappen (6.4: optiezone Vakken) |
| I91 | Gelijk verdelen | Vakkenpaneel | Optiezone Vakken ⚑ | – | ui/rooktest (vakken), ui/eigenschappen (6.4: optiezone Vakken) |
| I92 | Terug naar varianten | Vakkenpaneel | Eigenschappen › Vakken ⚑ | – | ui/rooktest (vakken); in de groep Vakken |
| I93 | Methode: doorlopend / kruis | Vakkenpaneel | Optiezone Vakken, methode (6.4) | – | ui/rooktest (vakken), ui/eigenschappen (6.4: optiezone Vakken) |
| I94 | Fout in de vakindeling | Vakkenpaneel, tekst | Groep Vakken (tekst) en optiezone (fout-icoon in vermiljoen, reden in de tooltip) ⚑ | – | ui/rooktest (vakken: ongeldige bewerking); ui/eigenschappen (6.4: fout-icoon in de optiezone) |
| I95 | Schot slepen in 3D in het bovenaanzicht (Alt = fijn) | 3D-weergave | Gereedschap Vakken (W), slepen; Alt blijft | – | ui/rooktest (vakken: slepen SL2, SL6) |

## 8. Bekleden (`Palet`, `PapierMenu`, `Toewijzing`, 3D)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I96 | Palet met de papiersoorten | Balk boven de weergave | Venster Palet, stalen 34 px in vier kolommen, papier toevoegen en gum als staal, de naam van het gekozen papier eronder (6.8; controle 0.8.4: de vorm van de mockup) | `palet`, `palet-naam` | ui/palet, ui/papierbibliotheek |
| I97 | Klik op een staal = penseel aan | Palet | Venster Palet; kiest ook gereedschap Penseel (B) | – | ui/palet |
| I98 | Sneltoetsen 1–5 = staal, 0 = gum, Esc = penseel uit | Palet | Blijven; ook E = Gum (BB-B11) | – | ui/palet |
| I99 | Gum | Palet | Gereedschap Gum (E) + knop in het venster Palet | – | ui/palet |
| I100 | Scan als staal (bibliotheekpapier) | Palet | Venster Palet, staal = scan op schaal 1:10 (1 mm = 96/25,4/10 px), het midden (controle 0.8.4) | `palet-mini` | ui/papierbibliotheek (PB13–PB18) |
| I101 | Papier toevoegen → menu: nieuw papier (kleur) / uit de bibliotheek | Palet › `PapierMenu` | Venster Palet › papier toevoegen: dezelfde twee keuzes; de bibliotheek als dialoog (HM4) | `papier-menu` | ui/palet |
| I102 | Penseel op een vlak (klik in 3D; een scharnier blijft linnen) | 3D-weergave | Gereedschap Penseel (B) | – | ui/penseel-zijden |
| I103 | Penseelmelding: papier en naam van het vlak | Strook in de 3D-weergave | Optiezone: actief papier en het vlak onder de muis (`role="status"`) + statusbalk: hulptekst (6.4, 6.9) ⚑ | – | ui/palet (PS4), ui/rooktest (papier) |
| I104 | Hover licht het vlak op | 3D-weergave | Blijft | – | ui/penseel-zijden |
| I105 | Papier per vlak (lijst) | `Toewijzing`, linkerkolom | Venster Bekleding (6.8) | `toewijzing` | ui/palet |
| I106 | Sjablonen | Toewijzing | Venster Bekleding, bovenaan ⚑ | – | ui/rooktest (papier: sjabloon) |
| I107 | Vlakken kiezen (meer tegelijk); "n vlakken gekozen" | Toewijzing | Venster Bekleding | – | ui/palet (PS5) |
| I108 | Papier van een vlak | Toewijzing, keuze | Venster Bekleding + optiezone bij een gekozen vlak (6.4) | – | ui/rooktest |
| I109 | Methode van een vlak | Toewijzing, keuze | Venster Bekleding (SP6, open punt 8) ⚑ | – | ui/palet (PS5); optiezone: niet gebouwd (open punt 8) ⚑ |
| I110 | Oriëntatie: draai links / rechts | Toewijzing | Venster Bekleding + de draaipopup bij de muis (PO3) en het gereedschap Papier draaien (R) ⚑ | `toewijzing-draai` | ui/papierbibliotheek (PR10, PO3); optiezone: niet gebouwd (open punt 8) ⚑ |
| I111 | Status per vlak | Toewijzing | Venster Bekleding | – | ui/palet (PS5) |
| I112 | Niet bekleed: … | Toewijzing, onderaan | Venster Bekleding + venster Meldingen | – | ui/palet (PS5); venster Meldingen: ui/studio (6.9) |
| I113 | Popup Papier draaien bij een klik op een vlak met bibliotheekpapier: links, rechts, rechtop, hoek | Popup bij de muis | Gereedschap Papier draaien (R) + optiezone: draaien, hoek (bijlage 1) | `draai-popup` | ui/papierbibliotheek |
| I114 | R = +90°, Shift+R = −90° (penseel aan, muis op een vlak) | Toets in `App.svelte` | R kiest het gereedschap Papier draaien (BB-B11); in Penseel blijven R en Shift+R op het vlak onder de muis draaien (GR4) ⚑ | – | ui/papierbibliotheek |
| I115 | Een vlak licht 2,5 s op na een klik in de uitslag | `App.svelte` | Blijft | – | ui/rooktest (uitslagen: klik licht op) |

## 9. Weergaven en 3D (`Weergave3D`, `VlakUitslagen`, `drie-d/`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I116 | Tabs 3D / Uitslagen / Papier | Boven de weergave | Werkbalk 3D · Uitslag · Vellen + Beeld; F5, F6, F7 (6.10) | – | ui/studio (6.10) |
| I117 | 3D-weergave | Midden | Studio, canvas over de hele breedte (6.1) | `weergave3d` | ui/rooktest |
| I118 | Draaien met slepen, zoomen met het wiel | 3D-weergave | Rechts of middelste knop: altijd draaien; links alleen met Kiezen (GR3) | – | hand |
| I119 | Klik op een deel kiest het segment | 3D-weergave | Gereedschap Kiezen (V); opent de groep in Eigenschappen (EV4); kleur vermiljoen (DW2) | – | ui/studio (DW2), ui/rooktest (vakken), ui/eigenschappen (EV4) |
| I120 | Knop Vrij boetseren | Op de 3D-weergave | Gereedschap Vrij boetseren (F), modus (GR5) | – | ui/rooktest |
| I121 | Scharnieren tonen (S) | Knop op de 3D-weergave | Werkbalk Scharnieren tonen + Beeld; S blijft (GR4) | – | ui/scharnieren |
| I122 | Half open | Knop bij Scharnieren | Werkbalk › Open en dicht, knop "half open" in het venster ⚑ | – | ui/scharnieren |
| I123 | Legenda scharnieren | Rechtsonder op de weergave | Venster Legenda, open zolang Scharnieren tonen aan is (6.8) | `scharnier-legenda` | ui/scharnieren |
| I124 | Hover of klik op een strook: info en bekleedstap | Strook op de weergave | Statusbalk (gekozen deel) + tooltip (bijlage 1) | `scharnier-info` | ui/scharnieren (SZ1–SZ5) |
| I125 | Bovenaanzicht / Vrij draaien | Knop op de weergave | Werkbalk Bovenaanzicht + Beeld | – | ui/schermafdrukken |
| I126 | Schuif open – dicht | Op de weergave | Werkbalk › Open en dicht (klein venster met een schuif per deur, klep, lade en deksel) | – | ui/studio (6.2, DW4), ui/scharnieren |
| I127 | Schuif per lade, deksel en kappen | Op de weergave | Werkbalk › Open en dicht | – | ui/studio (6.2, DW4), ui/lades |
| I128 | Deksel open / dicht (knop) | Op de weergave | Werkbalk › Open en dicht + Beeld | – | ui/deksels |
| I129 | Rood bij een botsing | 3D-weergave | Blijft | – | ui/rooktest |
| I130 | Kader van de camera per template | 3D-weergave | Blijft; het model staat midden in de vrije ruimte links van Eigenschappen (6.1) | – | ui/studio (T6) |
| I131 | Uitslag per vlak | `VlakUitslagen` | Weergave Uitslag (F6) | – | unit/h15-uitslagen-scherm |
| I132 | Klik op een uitslag = vlak licht op in 3D | VlakUitslagen | Weergave Uitslag | – | ui/rooktest (uitslagen: klik licht op) |
| I133 | SVG opslaan per uitslag | VlakUitslagen, knop | Export › Uitslagen (SVG per vlak) (bijlage 1) + knop in Weergave Uitslag ⚑ | – | ui/export (EX5: Alles in één map), unit/h15-uitslagen-scherm |
| I134 | Uitleg bij de uitslagen | VlakUitslagen, tekst | Tooltip / statusbalk (U8) | – | hand |

## 10. Vellen (`Papierpaneel`, `Papierlijst`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I135 | Papiersoorten: kleur, naam, soort, verwijderen (bij een bibliotheekpapier alleen lezen, 0.8.3) | Papierpaneel | Weergave Vellen + optiezone; de soorten ook in Hoofdmenu › Papier (bijlage 1) | `soort-naam` | ui/rooktest (uitslagen en papier), ui/papierbibliotheek (PB16, PB19–PB27) |
| I136 | Rol of vel, rolbreedte | Papierpaneel | Weergave Vellen, paneel Papier (SP6, open punt 8) ⚑ | `rol-…` | ui/samen-plaatsen (SM21); in het paneel van de weergave Vellen ⚑ |
| I137 | Vellen: maat, looprichting, + vel, verwijderen | Papierpaneel | Weergave Vellen | – | ui/rooktest (uitslagen en papier) |
| I138 | + papiersoort (menu) | Papierpaneel | Weergave Vellen + venster Palet | – | ui/palet |
| I139 | Papierbibliotheek… | Papierpaneel, knop | Hoofdmenu › Papier (HM4) | `bib-openen` | ui/papierbibliotheek |
| I140 | Scan niet gevonden | Papierpaneel | Weergave Vellen, melding blijft | `scan-weg` | ui/papierbibliotheek |
| I141 | Indeling per vel met speling | Papierpaneel | Weergave Vellen (6.10) | – | unit/h16-papierindeling |
| I142 | Aftekeningen: bekijken / verbergen | Papierpaneel | Weergave Vellen | – | ui/papierbibliotheek |
| I143 | Aftekening opslaan (SVG) | Papierpaneel | Export › Print 1:1 ⚑ + knop in Weergave Vellen | – | ui/export (EX2: Print 1:1), ui/papierbibliotheek |
| I144 | Papierlijst: oppervlak, rol, min. vel, vellen | `Papierlijst` in het resultaat | Venster Stuklijst | `papierlijst` | ui/rooktest (taalkeuze: venster Stuklijst) |
| I145 | (0.8.3) Bewerken in bibliotheek | Papierpaneel | Weergave Vellen + Hoofdmenu › Papier | `bewerk-in-bib` | ui/papierbibliotheek |
| I146 | (0.8.3) Loskoppelen van de bibliotheek | Papierpaneel | Weergave Vellen | `loskoppelen` | ui/papierbibliotheek |
| I147 | (0.8.3) Melding: gewijzigd in de papierbibliotheek | Strook in de Studio | Toast "info" ⚑ | `bib-gewijzigd` | ui/papierbibliotheek |
| I148 | (0.8.3) Schuine delen samen plaatsen, per soort | Papierpaneel | Weergave Vellen, optiezone per soort ⚑ | `samen-…` | ui/samen-plaatsen |

## 11. Papierbibliotheek (`Papierbibliotheek`, plan 0.8.2 en 0.8.3)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I149 | Venster papierbibliotheek (beheren of kiezen) | Dialoog | Hoofdmenu › Papier (HM4); kiezen vanuit de Studio = dezelfde inhoud als dialoog | `papierbibliotheek` | ui/papierbibliotheek |
| I150 | Scan toevoegen (bestand kiezen) | Dialoog | Hoofdmenu › Papier, werkbalk Importeren | `bib-invoer` | ui/papierbibliotheek |
| I151 | Formulier: naam, breedte, hoogte, looprichting, soort | Dialoog | Dialoog (DL1–DL4) | `bib-formulier`, `bib-naam`, `bib-breedte`, `bib-hoogte` | ui/papierbibliotheek |
| I152 | Naam bestaat al: vervangen / beide bewaren | Dialoog | Dialoog | `bib-dubbel` | ui/papierbibliotheek |
| I153 | Verhouding past niet: hoogte uit de scan / toch bewaren | Dialoog | Dialoog | `bib-verhouding` | ui/papierbibliotheek |
| I154 | Formaat niet leesbaar | Melding in het venster | Toast "fout" | `bib-melding` | ui/papierbibliotheek |
| I155 | Bewerken (ook met rechtsklik) | Dialoog | Hoofdmenu › Papier, werkbalk Bewerken + rechtsklik | – | ui/papierbibliotheek |
| I156 | Verwijderen met vraag (ook Delete) | Dialoog | Werkbalk Verwijderen + Dialoog; Delete blijft | `bib-bevestig` | ui/papierbibliotheek |
| I157 | Kiezen (meer) en Toevoegen aan het palet | Dialoog (kiezen) | Primaire knop "Op het palet" (HM5) | – | ui/papierbibliotheek |
| I158 | Dubbelklik op een kaart | Dialoog | Kiezen: op het palet; beheren: bewerken | – | ui/papierbibliotheek |
| I159 | Esc sluit; Sluiten | Dialoog | Dialoog: Esc blijft; in het hoofdmenu niet nodig | – | ui/papierbibliotheek |
| I160 | Lege bibliotheek: uitleg | Dialoog | Lege staat in de tab Papier | – | nieuw D |
| I161 | (0.8.3) Categorie: kiezen, nieuw, wijzigen | Dialoog | Hoofdmenu › Papier: werkbalk + dialoog | `bib-categorie`, `bib-categorie-nieuw`, `bib-categorie-venster` | ui/papierbibliotheek |
| I162 | (0.8.3) Filter op categorie | Dialoog | Hoofdmenu › Papier, filter (HM4) | `bib-filter` | ui/papierbibliotheek |
| I163 | (0.8.3) Ordenen op naam, categorie, kleur (hoofdkleur) | Dialoog | Hoofdmenu › Papier, werkbalk Sorteren | `bib-orden` | ui/papierbibliotheek |
| I164 | (0.8.3) Kaartmenu: bewerken, verwijderen, ware grootte | Kaart | Kaart in Hoofdmenu › Papier (zelfde menu) | `kaart-menu`, `kaart-bewerken`, `kaart-verwijderen`, `kaart-ware` | ui/papierbibliotheek |
| I165 | (0.8.3) "In gebruik in het huidige ontwerp" | Dialoog | Dialoog bij verwijderen | `bib-in-gebruik` | ui/papierbibliotheek |
| I166 | (0.8.3) Toetsen op een kaart: Enter, spatie, E, Delete | Kaart | Blijven in de tab Papier | – | ui/papierbibliotheek |
| I167 | (0.8.3) Ware grootte: beeld, zoom, balk, dpi, px; 0 en 1; Esc | `WareGrootte` | Dialoog vanuit Hoofdmenu › Papier | `ware-grootte`, `ware-beeld`, `ware-zoom`, `ware-balk`, `ware-dpi`, `ware-px`, `ware-weg` | ui/papierbibliotheek |

## 12. Resultaat en stuklijst (`Resultaat`, `Templateresultaat`, `Stuklijst`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I168 | Kartondelen | Rechterkolom | Venster Stuklijst (6.8) | – | ui/rooktest, ui/deksels, ui/lades (venster Stuklijst) |
| I169 | Buitenmaat (bak, deksel) en nuttige maat binnen de kraag | Rechterkolom | Statusbalk: buitenmaat (6.9) + infoblok van het menu Ontwerp (RM2) | – | ui/studio (6.9, RM2) |
| I170 | Sluiting: regel en delen | Rechterkolom | Venster Stuklijst | – | hand |
| I171 | Band en lint | Rechterkolom | Venster Stuklijst | `band` | hand |
| I172 | Hulpmiddelen | Rechterkolom | Venster Stuklijst | `hulpmiddelen` | hand |
| I173 | Meldingen (uitslag, template) | Rechterkolom | Statusbalk: `goed` of aantal + venster Meldingen (6.8, 6.9) | – | ui/studio (6.9) |
| I174 | Stuklijst: vrije delen, eigen maat, meet na | Rechterkolom | Venster Stuklijst | `stuklijst` | ui/rooktest (vrij boetseren: venster Stuklijst) |

## 13. Grijsbord (`Grijsbordpaneel`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I175 | Paneel Grijsbord | Rechterkolom | Export › werkbalk › paneel Grijsbord (EX5) | `grijsbord` | ui/grijsbord |
| I176 | Formaat: A5 (A4 als nodig), A4, eigen | Grijsbordpaneel | Export › paneel Grijsbord; ook in de lijst onder Grijsbord (EX2) | `grijsbord-formaat` | ui/grijsbord |
| I177 | Velrand bijsnijden (korte zijde) | Grijsbordpaneel | Export › paneel Grijsbord | `grijsbord-velrand` | ui/grijsbord |
| I178 | Op voorraad: weg, standaard | Grijsbordpaneel | Export › paneel Grijsbord | – | ui/grijsbord |
| I179 | Eigen formaat: naam, breedte, hoogte, looprichting, toevoegen | Grijsbordpaneel | Export › paneel Grijsbord | `grijsbord-naam`, `grijsbord-breedte`, `grijsbord-hoogte`, `grijsbord-toevoegen` | ui/grijsbord |
| I180 | Telling: vellen, dikte | Grijsbordpaneel | Export › lijst, regel Grijsbord (aantal) + paneel | `grijsbord-telling` | ui/grijsbord |
| I181 | Groter vel nodig | Grijsbordpaneel | Export › meldingen | – | ui/grijsbord |
| I182 | (0.8.3) Schuine delen samen plaatsen | Grijsbordpaneel | Export › paneel Grijsbord | `grijsbord-samen` | ui/samen-plaatsen |

## 14. Vrij boetseren (`Vrijpaneel`, `VrijPopup`)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I183 | Vrij boetseren aan / uit | Knop op de weergave | Gereedschap F → modus; label naast de titel; het gereedschapsvenster wisselt (GR5) | – | ui/rooktest |
| I184 | Paneel: gekozen deel met maat | `Vrijpaneel`, linkerkolom | Optiezone (deel gekozen) | `vrijpaneel` | ui/rooktest |
| I185 | Dikte (diktegreep) | Vrijpaneel | Eigenschappen in vrij boetseren (SP6, open punt 8) ⚑ | – | ui/rooktest (vrij boetseren); in Eigenschappen (vrij boetseren) ⚑ |
| I186 | Deel verwijderen | Vrijpaneel | Gereedschap Deel verwijderen (GR5) + Bewerken › Deel verwijderen (Del) | – | ui/studio (GR5), ui/rooktest (vrij boetseren) |
| I187 | Nieuw los deel | Vrijpaneel | Gereedschap Nieuw deel (GR5) | – | ui/studio (GR5), ui/rooktest (vrij boetseren) |
| I188 | Vlak slepen (oranje pijlen), deel verplaatsen | 3D-weergave | Gereedschap Kiezen / Verplaatsen (GR5) | – | ui/rooktest |
| I189 | "n handelingen vastgelegd" | Vrijpaneel | Eigenschappen in vrij boetseren (SP6, open punt 8) ⚑ | – | ui/rooktest (vrij boetseren); in Eigenschappen (vrij boetseren) ⚑ |
| I190 | Klaar met vrij boetseren | Vrijpaneel | Optiezone: Doorvoeren (6.4, GR5); de vraag bij uitschakelen blijft de pop-up (I191) ⚑ | – | ui/studio (GR5) |
| I191 | Popup bij uitschakelen: parameters aanpassen / vorm terugzetten / blijf | `VrijPopup` | Dialoog, blijft (GR5) | – | ui/rooktest (vrij boetseren: pop-up) |
| I192 | Geen palet en bekleding in vrij boetseren | `App.svelte` | Blijft: Palet en Bekleding niet getoond in de modus | – | ui/studio (GR5) |

## 15. Sneltoetsen

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I193 | S = Scharnieren tonen | `App.svelte` | Blijft (GR4) | – | ui/scharnieren |
| I194 | R / Shift+R = papier draaien | `App.svelte` | R = gereedschap Papier draaien; zie I114 | – | ui/papierbibliotheek |
| I195 | 1–5, 0, Esc in het palet | `Palet` | Blijven (I98) | – | ui/palet |
| I196 | Alt = fijn, Shift = alleen deze, tijdens slepen | 3D-weergave | Blijven | – | ui/sluiting |
| I197 | Delete in de papierbibliotheek | `Papierbibliotheek` | Blijft (I156) | – | ui/papierbibliotheek |
| I198 | Esc sluit popups en menu's | Draaipopup, PapierMenu, Templatekeuze | Esc sluit dialoog, menu, popup; zet het penseel uit; anders gereedschap Kiezen (GD6) | – | ui/palet (PS4), ui/papierbibliotheek (PB19–PB27) |
| I199 | Ctrl+S, Ctrl+Z, Ctrl+Y (ook Ctrl+Shift+Z), Ctrl+0, Ctrl+E, F1 | – (nieuw) | Zelfde werking als in StabApp (GD6, OM2); Ctrl+0 = Passend; F1 = Help › Sneltoetsen | – | ui/studio (BB-B11), ui/rooktest; Ctrl+Z/Y: ui/geschiedenis (OM2); Ctrl+0, F1: hand |
| I200 | V Kiezen, B Penseel, I Pipet, E Gum, R Papier draaien, P Sluiting, D Deellijn, W Vakken, Q Meten, F Vrij boetseren | – (nieuw) | Gereedschapsvenster (BB-B11, 6.3) | – | ui/studio (BB-B11, T6) |
| I201 | M = Maten tonen | – (nieuw) | Werkbalk + Beeld + M (MO3): de velden van Eenvoudig in inkt; grijs buiten 3D en tijdens vrij boetseren ⚑ | – | ui/maatlijnen (MO3) |
| I202 | F4 = Eigenschappen; F5, F6, F7 = 3D, Uitslag, Vellen | – (nieuw) | Venster Eigenschappen (EV1); weergaven (6.10) | – | ui/studio (6.10) |

## 16. Nieuw in 0.8.4 (geen functie nu)

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I203 | Hoofdmenu met drie tabs: Templates, Ontwerpen, Papier | – (nieuw) | `BoxApp.svelte`, `hoofdmenu/Hoofdmenu.svelte` (HM1–HM6, RM1, RM3, RM4) | `papiertab` | ui/hoofdmenu |
| I204 | Ontwerpen: eigen `.boxbuilder`-bestanden met miniatuur | – (nieuw) | Hoofdmenu › Ontwerpen (`OntwerpenTab.svelte`, `ontwerpen.svelte.ts`; HM3, TK7) | – | ui/hoofdmenu (HM3) |
| I205 | Ongedaan maken / Opnieuw | – (nieuw) | Werkbalk + Bewerken (6.12) | – | ui/geschiedenis (T5 deel, OM1–OM3), unit/geschiedenis |
| I206 | Materiaalprofielen | – (nieuw) | Eigenschappen › Materiaal + Bekleden › Materiaalprofielen… (8) | `data-profiel` | unit/materiaalprofiel (MP1–MP3, MP5, MP8), ui/geschiedenis (MP4–MP7) |
| I207 | Pipet | – (nieuw) | Gereedschap Pipet (I) (BB-B10) | – | ui/studio (6.3, BB-B10: Pipet) |
| I208 | Meten (optioneel, grijs) | – (nieuw) | Gereedschap Meten (Q), grijs (BB-B10) | – | ui/studio (GR2) |
| I209 | Maat op het model: oplichten, Maten tonen | – (nieuw) | `Maatlaag` (SVG-laag over het canvas) uit `kern/maatlijnen.ts`; muis op of focus in een veld van Eigenschappen (MO1–MO3, MO5) | – | unit/maatlijnen (MO1, MO6), ui/maatlijnen (MO2, MO3, MO5) |
| I210 | Maat op het model: typen op het model | – (nieuw) | Dubbelklik op een maatlabel: `Maatinvoer` (klein getalveld op die plaats) met de regels van `getalregels.ts`, gedeeld met `Getalveld` (EV6); het veld komt uit Eigenschappen (MO4) | – | ui/maatinvoer (MO4), unit/ui-boxbuilder/getalregels + hand (J) |
| I211 | Menu's Bestand · Bewerken · Beeld · Ontwerp · Bekleden · Venster · Help | – (nieuw) | Rij 1 (RM2, RM3) | – | ui/studio (RM2) |
| I212 | Infoblok in het menu Ontwerp | – (nieuw) | Ontwerp: template, buitenmaat, delen, karton, berekende maten (RM2) | – | ui/studio (RM2) |
| I213 | Export-scherm met lijst, voorbeeld en bladeren | – (nieuw) | `export/ExportScherm.svelte` (EX1–EX7): lijst links, voorbeeld met bladeren (← →, klik op een regel), werkbalk (map kiezen en openen, EN/NL, grijsbord, print op, meldingen, Exporteren ▾), statusbalk; namen van de uitslagen uit `uitslagnamen.ts` | – | ui/export (T5, EX1–EX7), unit/exportkeuze |
| I214 | Vensters onthouden hun plaats; Indeling herstellen | – (nieuw) | Zwevend (gedeeld, stap A) | – | ui/studio (T6), unit/gedeeld/raam |
| I215 | Statusbalk: hulptekst, gekozen deel, meldingen, buitenmaat, delen, karton dm², vellen, zoom | – (nieuw) | Studio (6.9) | – | ui/studio (6.9) |
| I216 | Keuzelijsten, kleurkiezer en categorievoorstellen in de stijl van de app | `<select>`, `<input type="color">`, `<datalist>` (systeem) | `Keuzelijst`, `Kleurkiezer`, `Voorstelveld` (gedeeld, controle 0.8.4); de vensters Openen, Opslaan en Map kiezen van Windows blijven | – | ui/keuzelijsten, unit/ui-boxbuilder/systeemvensters |
| I217 | Tooltips bij hover | `title=` (systeem) | `data-tip` + de gedeelde `Tooltip` in BoxApp, zoals StabApp (controle 0.8.4) | – | ui/tooltips, unit/ui-boxbuilder/systeemvensters |

## Handmatige controles (stap K)

| Regel | Controle |
| --- | --- |
| bij I3 | De venstertitel is "naam – Boxbuilder 3D Suite". |
| bij I7 | Een `.boxbuilder` dubbelklikken in de Verkenner (`npm run tauri dev`, of de .msi) opent de Studio met het ontwerp. |
| bij I9 | Een doos voor een boek openen nadat het boek in StabApp dikker is gemaakt: toast met de oude en nieuwe dikte. |
| bij I13, I56, I81, I134 | De uitleg staat in de tooltip of de statusbalk, niet meer als zin in een venster. |
| bij I8, I10 | Een bestand met een fout openen: de toast "fout" blijft tot Sluiten; een oud chitsu-bestand: toast "waarschuwing". |
| bij I118 | Slepen met de rechter- of middelste knop draait de camera in elk gereedschap; met Kiezen ook links. |
| bij I170, I171, I172 | Venster Stuklijst: sluiting (chitsu A), band (kast met lades) en de mal (ladekast met diagonale deuren). |
| bij I199 | Ctrl+0 zet het model weer passend; F1 opent Help › Sneltoetsen. |
| bij I60 | Gereedschap Deellijn (D): de voorbeelden in de optiezone zetten a en b zoals de knoppen in het paneel. |
| bij I210 | Met Maten tonen (M): dubbelklik op een maatlabel, getal typen, Enter: de maat verandert, één stap Ongedaan maken; Esc stopt; een som (`120+2*3`) en de pijltjes werken; bij een fout blijft het veld open met de reden in de tooltip. Probeer ook na draaien en zoomen (het veld staat op het label) en bij een kast met lades (aantal). |

## Open punten bij deze inventaris

1. **0.8.3 (opgelost 5 dec).** Release 0.8.3 (tag `v0.8.3`) stond niet in `main`. Op verzoek van de gebruiker is de tag in deze branch samengevoegd; `main` zelf is niet veranderd.
2. **HM3, Ontwerpen:** het plan noemt `bibliotheekopslag.svelte.ts` als "de bestaande opslag van de bibliotheek", maar dat bestand bewaart alleen de **papier**bibliotheek. Er is nu geen lijst van eigen ontwerpen. Keuze (SP6, eenvoudigste uitleg): een lijst van de laatst geopende en bewaarde `.boxbuilder`-bestanden (pad, naam, template, buitenmaat, datum, miniatuur) in de opslag van Bound, op dezelfde manier als de papierbibliotheek; Importeren voegt een bestand toe aan de lijst.
3. **I114, R:** R kiest het gereedschap Papier draaien (BB-B11). Het oude gedrag (penseel aan, muis op een vlak, R draait) blijft in het gereedschap Penseel. Zo verandert er niets voor wie het al gebruikt.
4. **I61, deellijn slepen:** de punten slepen nu in het diagram van het paneel. Het plan zegt "punten slepen" bij het gereedschap Deellijn. Keuze: het diagram blijft in Eigenschappen › Deuren; slepen op het model zelf is een latere stap.
5. **Stap E (5 dec), tussenstand tot stap F.** De Studio heeft de nieuwe opbouw (rij 1, werkbalk, gereedschap, vensters, statusbalk). De inhoud van Eigenschappen is nog die van het oude linkerpaneel (Templatepaneel, Bakkentorenpaneel, Deellijnpaneel, Sluitingpaneel, Onderdelenlijst, Ladepaneel, Vakkenpaneel); stap F maakt er groepen en begrippen van. Daardoor staan de knoppen die het plan in de optiezone zet (Vakken, Sluiting, deellijn links/rechts en hoek, dikte in vrij boetseren, methode en draai van een vlak) nog in hun paneel; de regels met "nog in het oude paneel (stap F) ⚑". In de optiezone staan nu: penseel en gum (papier en vlak), de voorbeelden van de deellijn, Doorvoeren in vrij boetseren, het gekozen deel of vlak.
6. **GR5, Verplaatsen:** in vrij boetseren heeft het gereedschapsvenster Kiezen, Nieuw deel, Deel verwijderen en Vrij boetseren (terug). Verplaatsen is geen eigen gereedschap: slepen aan het gekozen deel verplaatst het, slepen aan een pijl verandert een maat (zoals in 0.8.3). Keuze (SP6): geen gereedschap dat hetzelfde doet als Kiezen.
7. **6.9, vellen:** het aantal in de statusbalk is het aantal vellen grijsbord (de indeling van het paneel Grijsbord). Het papier staat in de weergave Vellen. De zoom staat nog niet in de statusbalk (de 3D-weergave heeft geen zoomgetal); Passend staat in de werkbalk (Ctrl+0).
8. **Stap F (5 dec): Eigenschappen.** `studio/Eigenschappen.svelte` vervangt het Templatepaneel en het Parameterpaneel (die blijven tot stap K in de map, ongebruikt). Groepen per deel met begrippen (`begrippen.ts`). De bijzondere panelen staan als groep in Eigenschappen, met hun eigen inhoud: Bakken (het paneel van de bakkentoren, met zijn tussenkoppen), Deellijn, Sluiting, Onderdelen, Lade, Vakken. In de optiezone (6.4) staan nu ook: Sluiting (symmetrie, automatisch), Vakken (rij erbij en weg, vakken ± van rij 1, draai, gelijk, methode, fout-icoon), Deellijn (links of rechts bij D3, achter of voor bij de bakkentoren). Keuze (SP6): wat per rij, per vak of per lusje werkt (rijmaat, sloten, lusje automatisch), de varianten van Vakken, de meldingen van de deellijn, methode en draai van een vlak (venster Bekleding en draaipopup), rol of vel (weergave Vellen) en de dikte in vrij boetseren blijven in hun venster; de optiezone heeft er geen plaats voor zonder een tweede regel (WB1).
9. **Stap G (5 dec): Ongedaan maken en materiaalprofielen.** De geschiedenis staat in `ui/geschiedenis.ts` (gewone TypeScript, zodat de unit-test hem zonder Svelte draait; het plan noemt `geschiedenis.svelte.ts`). PB25b (Ctrl+Z na "Loskoppelen van bibliotheek") gaat nog steeds voor. In vrij boetseren zijn Ongedaan maken en Opnieuw grijs (eigen log, OM3); Doorvoeren is daarna één stap.
10. **Stap J (5 dec): typen op het model (MO4).** Het veld op het model gebruikt het veld van Eigenschappen (`veldVan`): dezelfde regels (EV6, nu in `getalregels.ts`, ook voor het Getalveld) en dezelfde handeling (Ongedaan maken). Keuzes (SP6): de pijltjes en het muiswiel veranderen het getal in het veld, Enter zet het (Esc of een klik ernaast: geen wijziging); alleen een maat met een veld in Eigenschappen is te typen, dus niet als het venster Eigenschappen dicht is, niet in vrij boetseren en niet bij de maten uit de panelen Bakken en Deellijn (`bt-`, `dl-`) of een veld dat uit staat; het label krijgt dan geen tekstcursor.

## 0.8.5: modulaire doos en Magneetdoos (bouwplan 0.8.5, 3.4 en 4)

6 dec 2026. Nieuwe functies (kolom *Nu*: nieuw in 0.8.5).

| # | Functie | Nu | Nieuw | testid | Test |
| --- | --- | --- | --- | --- | --- |
| I218 | Gereedschap Niveau (N): klik op een vak = nieuw niveau; slepen aan een steun = de hoogte van het niveau eronder | nieuw in 0.8.5 | Gereedschap, onder de scheidingslijn, alleen bij de template `modulair` (MU1, MU2) | – | ui/modulair (MT7), unit/h27-bediening |
| I219 | Gereedschap Bak (K): klik op een cel = losse bak; klik in een bak = bak in de bak | nieuw in 0.8.5 | Gereedschap, onder de scheidingslijn (MU1, MU3) | – | ui/modulair (MT7), unit/h27-bediening |
| I220 | Geest vóór de klik, weigering met reden en remedie, vasthouden met dubbelklik (Esc = Kiezen) | nieuw in 0.8.5 | 3D-weergave (`Weergave3D`, `geest`); tooltip bij de muis; chip in de optiezone (MU4) | – | ui/modulair (MT7), unit/h27-bediening |
| I221 | Kiezen van een cel: klik, Alt + klik = de cel eromheen; het pad in de optiezone | nieuw in 0.8.5 | Optiezone (kruimels), MU5 | – | ui/modulair, unit/h27-bediening |
| I222 | Groepen Basisdoos, Cel en Losse bak | nieuw in 0.8.5 | Eigenschappen (`studio/Modulairpaneel.svelte`), MU6 | – | ui/modulair, unit/ui-boxbuilder/begrippen |
| I223 | Knop Deksel bij basis bak; chips voor de drager van een niveau | nieuw in 0.8.5 | Optiezone (MU2, MU7) | – | ui/modulair |
| I224 | Venster Opbouw: de boom; klik kiest de cel | nieuw in 0.8.5 | Venster › Opbouw en rij 1 (`studio/Opbouw.svelte`), MU8 | – | ui/modulair (MT8), unit/h27-bediening |
| I225 | Venster Bouwvolgorde: de stappen van de handleiding, alleen lezen | nieuw in 0.8.5 | Venster › Bouwvolgorde en rij 1 (`studio/Bouwvolgorde.svelte`), MU8 | – | ui/modulair (MT8) |
| I226 | Schuif Uit elkaar | nieuw in 0.8.5 | Werkbalk, alleen bij de template `modulair` (MU9) | – | ui/modulair, unit/h27-bediening |
| I227 | De netto maat van de gekozen cel op het model | nieuw in 0.8.5 | 3D-weergave, `Maatlaag` (MU10) | – | unit/h27-bediening |
| I228 | Vakken (W) en Gum (E) op een modulaire ruimte; Shift + Gum = niet bekleden op een module | nieuw in 0.8.5 | `Vakkenpaneel`, `Vakkenopties`, 3D (MU1) | – | unit/h27-bediening, ui/modulair |
| I229 | Een magneet slepen in 3D, in x en y (dubbelklik = automatisch) | nieuw in 0.8.5 | 3D-weergave met het gereedschap Sluiting P (MM10) | – | ui/modulair (MT7), unit/h28-magneet |
| I230 | Vouwkarton: de delen van de inzetten, het aantal vellen en de aftekening per vel (SVG opslaan) | nieuw in 0.8.7 | `Vouwkartonpaneel` in de weergave Vellen (H29, MD22) | – | unit/h29-inzet-module (MT29) |
| I231 | Vouwkarton in de stuklijst: VK1 Inzet l × b, n×, met het materiaal | nieuw in 0.8.7 | `Templateresultaat`, venster Stuklijst (MD22) | `vouwkarton` | unit/h29-inzet-module (MT29) |
| I232 | De uitslag van elke inzet (snijlijnen, rillijnen, uitsnedes), SVG opslaan | nieuw in 0.8.7 | `VlakUitslagen`, groep Vouwkarton (IZ9, MU45) | – | unit/h29-inzet-module |
| I233 | Gereedschap Inzet (X): een klik in een cel zet een inzet van vouwkarton | nieuw in 0.8.7 | venster Gereedschap, `studio/Studio.svelte` (MU34) | – | ui/inzet-087 (MT37), unit/h29-bediening |
| I234 | Eigenschappen › Inzet: het vouwkarton, de hoogte, de speling, de lijst van de uitsnedes, Uitsnedes bewerken | nieuw in 0.8.7 | `studio/Modulairpaneel.svelte` (MU35, MU39) | `eg-inzet-materiaal` | ui/inzet-087 (MT37) |
| I235 | De uitsnede-editor: het plateau van boven, vijf vormen, slepen, grepen, veelhoekpunten, de getallen, open of met lippen, vinger, voorwerp, de controles van IZ8, Ctrl + Z / Ctrl + Y | nieuw in 0.8.7 | `studio/Uitsnedeeditor.svelte` (MU36, MU37) | `uitsnede-voorwerp` | ui/inzet-087 (MT37), unit/h29-bediening |
| I236 | De voorwerpenlijst: toevoegen, wijzigen, verwijderen (bewaard op deze computer) | nieuw in 0.8.7 | `studio/Uitsnedeeditor.svelte`, uitklapdeel Voorwerpenlijst; `voorwerpen.svelte.ts` (MU38, K7) | – | unit/h29-bediening |
| I237 | Opbouw: de inzet en haar uitsnedes | nieuw in 0.8.7 | `studio/Opbouw.svelte` (MU44) | – | ui/inzet-087, unit/h29-bediening |
| I238 | Papierbibliotheek: de soort Vouwkarton | nieuw in 0.8.7 | `Papierbibliotheek.svelte` (MU39) | – | unit/h29-bediening |
| I239 | Sluiting (M) op een lade: een klik zet de ladevanger aan of uit; de optiezone toont Ladevanger, de magneet (keuzelijst), het paar (+ magneet, + staal) en Automatisch; slepen aan een magneet binnen MG6, dubbelklik = automatisch | nieuw in 0.8.7 | venster Gereedschap, optiezone, `studio/Studio.svelte` (MU41) | `vanger-magneet` | ui/vanger-087, unit/h28-ladevanger |
| I240 | Soort sluiting van de Magneetdoos (de template en de basis "magneet"): Magneet / Pen en lus / Geen (H28.12, PN1) | Sluitingpaneel, keuzerondjes (magneet en geen: 0.8.5; pen en lus: nieuw in 0.9.0) | Eigenschappen › Sluiting, `Sluitingpaneel.svelte` | `sluiting-soort-magneet`, `sluiting-soort-pen`, `sluiting-soort-geen` | ui/sluiting-090, ui/magneet-087 |
| I241 | Magneetfolie: het paar "Magneetfolie + magneetfolie", de strook (2 × lengte × breedte), de dikte van de folie (0,3 tot 1,5; V258), "Op het papier (zelfklevende folie)" en de tussenlaag (H28.13, MF1–MF3) | nieuw in 0.9.0 | Eigenschappen › Sluiting, `Sluitingpaneel.svelte`; slepen aan de strook in 3D | `sluiting-paar`, `sluiting-strook`, `sluiting-folie-dikte`, `sluiting-op-papier`, `sluiting-tussenlaag` | ui/sluiting-090, unit/h28-090 |
| I242 | Gereedschap Dikte (A): een klik op een losse bak, lade, dek, klep, deurtje of steun; de optiezone toont het doel, de dikte (1 tot en met 4, stap 0,5) en "Zoals het ontwerp" (H27.23, DI5) | nieuw in 0.9.2 | venster Gereedschap, optiezone, `studio/Studio.svelte` | – | ui/materiaal-092, unit/h27-092-kern |
| I243 | Looprichting per deel: x, y, vrij of zoals de app, per kartondeel en per papierdeel; alleen modulair en magneetdoos (H27.23, LP1, V309) | nieuw in 0.9.2 | weergave Vellen, `Grijsbordpaneel` en `Papierpaneel`, onderdeel `Looprichtingkeuze` | `looprichting-karton`, `looprichting-` | ui/materiaal-092, unit/h27-092-kern |
| I244 | Melding over het materiaal met haar remedie: "Looprichting dwars", "Deze plaat kan krom trekken" met de knop Tegenkasjeren (H27.23, LP3, TG1, TG2) | nieuw in 0.9.2 | venster Meldingen en venster Stuklijst, onderdeel `Materiaalmelding` | – | ui/materiaal-092, unit/h27-092-kern |
| I245 | Opbouw: "Bewaar als module…": de gekozen cel met een naam in de bibliotheek Eigen modules; de melding wat niet mee gaat | nieuw in 0.9.6 | Venster › Opbouw (`studio/ModuleBewaren.svelte`), EG1, V579 | `data-module-bewaar` | ui/vormen-096-modules, unit/h27-096-modules-bediening |
| I246 | Venster Eigen modules: de lijst, hernoemen, weghalen met een bevestiging, export en import; een module kiezen en met de geest in een lege cel zetten; een beschadigd of nieuwer bestand | nieuw in 0.9.6 | Venster › Eigen modules (`studio/EigenModules.svelte`), EG2, EG3, V579 | `data-modules` | ui/vormen-096-modules, unit/h27-096-modules-bediening |
| I247 | Papierlade: de tegels in palet, kaart en papierpaneel; kaartmenu en knop "Papierlade openen" in plaats van bewerken en verwijderen; de knop "Papierlade koppelen…"; melding bij een fout bestand of een lade die weg is (H26.9, PL5, PL8, PL12, PL16) | nieuw in 0.9.10 | Hoofdmenu › Papier (`Papierkaart`) en weergave Vellen (`Bibliotheekregel`) | `kaart-tonen`, `toon-lade`, `lade-fout`, `lade-koppelen`, `lade-weg` | ui/papierlade, unit/h26-papierlade |
| I248 | Papierlade: wat er ligt, "Reken met wat er ligt" en "Reken met hele vellen" (H26.9, PL10) | nieuw in 0.9.10 | weergave Vellen, onderdeel `Bibliotheekregel` | `voorraad`, `reken-voorraad`, `reken-heel` | ui/papierlade, unit/h26-papierlade |
| I249 | Export: de regel Kobo met staand en liggend; het voorbeeld (`Exportvoorbeeld`) toont de pagina's rechtop (H25.14) | nieuw in 0.9.10 | `export/ExportScherm.svelte`, `export/Exportvoorbeeld.svelte` | – | ui/kobo, unit/h25-kobo |
| I250 | Export: de regel Cricut met haar keuzes (`CricutKeuzes`: overmaten, bogen, grijsbord, pen; per materiaal mat, rand, afstand en materiaal in Design Space); het voorbeeld toont de legkaarten (H25.15) | nieuw in 0.9.11 | `export/ExportScherm.svelte`, `export/CricutKeuzes.svelte` | – | ui/cricut, unit/modules/cricut |
