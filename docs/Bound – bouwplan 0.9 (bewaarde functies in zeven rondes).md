# Bound – bouwplan 0.9: de bewaarde functies, in zeven rondes

**Datum:** 13 december 2026.
**Voor:** Claude Code (uitvoering, in een cloudsessie op de repo `IceHedged/boxbuilder`) en de gebruiker (besluiten).
**Vorige documenten:** het bouwplan 0.8.8, `docs/status/0.8.8-herstel.md` (de tabel "Open"), het regeldocument (27.10 "Bewaard voor 0.9", 28.6, 29.6, 30.2), het bouwplan 0.8.7 (deel A, hoofdstuk 4: CL1–CL14; deel B, hoofdstuk 10 en 12), het bouwplan 0.8.5 (hoofdstuk 9: SP1–SP10), de brainstorm 0.8.5 (hoofdstuk 2, 7, 8 en 9: I1–I16).
**Bekeken voor dit document:** `main` op `16c24b0` (tag `v0.8.8`), het datamodel in `src/boxbuilder/kern/modulair/boom.ts`, het register en de modules in `kern/modulair/`, `kern/herzien.ts`, de matrix (`tests/h27-matrix.zwaar.test.ts`), de regels DK, LC, KP, DT, GP, OP en VN.
**Wijziging 2 (15 december 2026; vervangt wijziging 1):** het SVG-pad (F5) komt in een eigen hotfix, **versie 0.9.1** (document "Bound – hotfix 0.9.1 SVG-pad als uitsnede", regels SV1–SV11). Ronde "vrije vorm" bouwt F5 niet meer; zij gebruikt de parser van de hotfix (VV7).
**Gevolg voor de nummers.** De rondes houden hun nummer als naam: "ronde 0.9.1" is nog steeds de ronde materiaal. Maar de **versie, de tag, de branch, de map, het statusbestand en het changelog** van ronde 0.9.n (n ≥ 1) krijgen het nummer 0.9.(n+1). Hoofdstuk 10 geeft de tabel. Dit geldt voor K2, CL19, stap I (de versie) en bijlage 1. Voorbeeld: ronde 0.9.1 krijgt de branch `0.9.2-materiaal`, de versie 0.9.2 en de tag `v0.9.2`. Ronde 0.9.1 begint pas na de hotfix (VO1).

---

## 0. Samenvatting

- 0.9 bouwt alle functies F1–F11 en de punten R1–R7 die 0.8.8 heeft bewaard. Eén uitzondering is het voorstel van K3: de schuine en gebogen schotten.
- Het werk is te groot voor één sessie. Het is daarom verdeeld in **zeven rondes** (0.9.0 tot en met 0.9.6). Elke ronde is één cloudsessie met een eigen branch, een eigen pull request en een eigen tag.
- De volgorde volgt één regel: **bouw eerst wat de latere rondes gebruiken.** Dan bouwt geen ronde iets wat een latere ronde weer moet veranderen (hoofdstuk 2).
- De volgorde is:
  1. beeldtaal;
  2. materiaal;
  3. dek, deur en wand;
  4. vrije vorm;
  5. lades;
  6. nieuwe modulaire vormen;
  7. omzetten en herzien van de oude kaarten.
- Elke ronde heeft dezelfde stappen A tot en met I en drie stops (hoofdstuk 9).
- De oude kaarten veranderen pas in de laatste ronde. Daarna krijgen zij één keer nieuwe referenties, met alle verbeteringen van 0.9 erin.

---

## 1. Uitgangspunt

| Onderwerp | Staat op 13 december 2026 |
| --- | --- |
| Versie | 0.8.8 staat op `main` (`16c24b0`), met de tag `v0.8.8`. Pull request #16 is samengevoegd. |
| Tests | `npm test`: 5122 groen, 51 overgeslagen, 0 rood (193 bestanden; 72,4 s in de cloud). `npx tsc --noEmit`: 0 fouten. `test:zwaar:boxbuilder`: 181 groen. |
| Matrix | 1150 van 1150 groen, in 4 delen (ongeveer 280 s). Matrixhash: `tests/referenties/matrix-088.json`. |
| Snelheid (cloud, `cloud-stap-i`) | De worker: 135 tot 924 ms per voorbeeld. MU47 in de browser: ongeveer 1,1 s. Export Sieradendoos: 5,15 s. |
| CI | Eén volle run duurt ongeveer 20 minuten. Een push met alleen documenten slaat de bouw over (SD18). |
| Kaarten | 30, waarvan 10 in de groep Modulair. De 19 oude kaarten houden hun beelden van 0.8.4 (`HERZIEN_085` = `modulair`, `magneetdoos`). |
| Datamodel | `Module` = `LosseBak` · `Lade` · `Inzet`. `DekSoort` = `vast` · `los` · `klep`. `DeurScharnier` = `links` · `rechts`. Een deurtje zit alleen in een buitenwand. Een gat en een venster zijn rechthoekig, behalve de boog van GP3. |

**Open uit 0.8.8**, met de plaats in dit plan:

| # | Punt | Ronde |
| --- | --- | --- |
| R1–R7 | Beeld en pagina (regeldocument 27.10) | 0.9.0 |
| E-3 | Eén vouwsymbool (F11) | 0.9.0 |
| F-1 | Het bekende punt J-4 (blinde lezer F, 20d) | 0.9.0 |
| O7 | Twee snelheidstests van StabApp zijn rood in de cloud | 0.9.0 |
| O4 | `npm test` op de pc van de gebruiker (grens 45 s). **Gemeten op 13 december 2026** op `main` (`16c24b0`): 36,06 s; 5121 groen, 51 overgeslagen, 1 rood (O9). | gesloten: de grens is gehaald |
| O9 | **Nieuw (13 december 2026).** `tests/h12-vakindeling.test.ts`, "H12.2 generator > rekentijd n = 24 < 50 ms": rood in de volle run op de pc (51,7 ms). Alleen gedraaid: groen (19 tests, 414 ms). De test hangt af van de belasting door de andere testbestanden. | 0.9.0 (O9-1) |
| O5 | V100: een eigen ronde voor de laatste wand van een strook met openingen. Voorstel: eerst BC2b per beeld. | 0.9.3 |
| V37, B-5 | De lussen in het beeld "dicht" en de blinde lezer B-5 van de oude kaarten | 0.9.6 |

**Lessen** LS1–LS15 blijven gelden. Nieuw:

| # | Les | Gevolg in 0.9 |
| --- | --- | --- |
| LS16 | De gebruiker heeft de .msi van 0.8.7 niet getest. Er waren dus geen bevindingen van de gebruiker (U-…). | Een bevinding is niet nodig om door te gaan. De sessie wacht er niet op. Bijlage 2 heeft één korte test per ronde. |
| LS17 | 0.8.8 heeft de rekentijd gehalveerd. Nieuwe functies maken haar weer langer. | Elke ronde meet aan het begin en aan het eind (RS1–RS4). |

---

## 2. De volgorde en waarom

### 2.1 Wat elke functie gebruikt

| Functie | Gebruikt | Wordt gebruikt door |
| --- | --- | --- |
| R1–R7, E-3 (beeldtaal) | – | elk nieuw beeld van 0.9 |
| F8a eigen borddikte, F11c looprichting en tegenkasjeren | de diktegreep (E6, B3) | elke nieuwe module; de frontplaat (F2); de toren en de zwenkarmen (F10) |
| F1 klepstop, valklep | het lint (nieuw), de klep (27.16), het deurtje (27.17) | de valklep gebruikt de klepstop; de zwenkniveaus (F10) |
| F1 schuifdeksel, F11a losse tussenwand | de geleider (nieuw) | – |
| F1 valse bodem | de tussenbodem (DK), het lint | – |
| F4a deurtje in een schot | de opening (H30), het deurtje | F4b (een vrij gat in een schot) |
| F5 SVG-pad (hotfix 0.9.1, wijziging 2) | de uitsnede en de veelhoek van 0.8.7 (`bouwstenen/uitsnede.ts`) | de vrije vorm (F4b–d, VV7) |
| F4b–d vrije vorm, spiegel | de uitsnede (`bouwstenen/uitsnede.ts`), het SVG-pad (F5), de opening, het venster | het verdiepte bed (F6), het etiketvak (F11b) |
| F6 verdiept bed, maat van het voorwerp | de vrije vorm, de voorwerpenlijst | het etiketvak (F11b) |
| F2 lades, F3 lades boven elkaar | de lade (27.15), de losse bak, de frontplaat (H11.5, N14), de eigen borddikte | het omzetten van de Ladekast (F10) |
| F10 toren, zwenkniveaus, ladetoren, eigen modules | alles hierboven | het omzetten (F10) |
| F10 omzetten, F9 herzien | alles hierboven | – |

### 2.2 De rondes

| Ronde | Naam | Inhoud | Waarom op deze plaats |
| --- | --- | --- | --- |
| **0.9.0** | Beeldtaal en sluiting | R1–R7, E-3, F-1, O7, O9, F7 | Elk nieuw beeld van 0.9 gebruikt de beeldtaal. Een betere BC39 (R3) vindt fouten in de nieuwe beelden meteen. F7 is klein en hangt van niets af. |
| **0.9.1** | Materiaal | F8a (eigen borddikte), F11c (looprichting, tegenkasjeren) | Een module die na deze ronde komt, kent haar eigen dikte vanaf het begin. Zo is er later geen tweede ronde door alle modules nodig. |
| **0.9.2** | Dek, deur en wand | F1, F4a, F11a | Deze ronde bouwt twee nieuwe bouwstenen, het lint en de geleider. Vijf functies gebruiken ze. |
| **0.9.3** | Vrije vorm | F4b–d, F6, O5 | Eén vorm en één recept voor het bekleden dienen vier functies. Het SVG-pad (F5) komt uit de hotfix 0.9.1. |
| **0.9.4** | Lades | F2, F3 | De frontplaat gebruikt de eigen dikte (0.9.1). De Ladekast (0.9.6) gebruikt F3. |
| **0.9.5** | Nieuwe vormen | F10a (toren, zwenkniveaus, ladetoren, eigen modules), F11b (sierkeuzes) | Deze vormen gebruiken alle modules. Het etiketvak gebruikt het bed (0.9.3). |
| **0.9.6** | Omzetten en herzien | F10b (oude templates omzetten), F9 (`herzien`; kraagdoos en chitsu), V37, B-5 | Een kaart die omgezet is, krijgt de nieuwe recepten zonder eigen werk. `herzien` is alleen nodig voor de rest. De oude referenties veranderen één keer, aan het eind. |

### 2.3 Regels voor de volgorde

| # | Regel |
| --- | --- |
| VO1 | Een ronde begint pas als de vorige ronde is samengevoegd in `main`. Is zij niet samengevoegd, dan begint de nieuwe ronde op de branch van de vorige ronde. Claude Code meldt dat in de eerste regel van het statusbestand. |
| VO2 | Een ronde bouwt alleen haar eigen functies (G20). Een functie van een latere ronde blijft weg, ook "alvast". |
| VO3 | Is een ronde klaar vóór de tijd op is, dan begint de sessie **niet** aan de volgende ronde. Elke ronde eindigt met een pull request dat de gebruiker beoordeelt. |
| VO4 | Kan een functie niet in haar ronde af, dan gaat zij naar de tabel "Open" met een reden (W10). Een latere ronde die haar nodig heeft, stopt bij stap B en meldt het (W7). |

---

## 3. Keuzes voor de gebruiker

Elke keuze heeft een voorstel. **Zonder antwoord geldt het voorstel.** De gebruiker kan een keuze veranderen vóór de start van een ronde, of bij STOP 1 van die ronde.

| # | Keuze | Voorstel | Waarom |
| --- | --- | --- | --- |
| K1 | **Volgorde van de rondes.** | Zoals 2.2. | Zie 2.1. |
| K2 | **Eén release per ronde.** | Ja. Elke ronde krijgt een tag en een release met de .msi (0.9.0 … 0.9.6). De gebruiker voegt samen en zet de tag. | Een kleine release is makkelijker te testen. Een fout in één ronde houdt de volgende niet tegen. |
| K3 | **Schotten die schuin of gebogen dragen** (F8b). | Niet in 0.9. Bewaard voor 1.0. | Het celmodel is rechthoekig (vakindeling H12). Een schuin of gebogen schot raakt elke cel, elke pasregel en de botsingscontrole. Dat is een eigen versie. |
| K4 | **Pen en lus op de Magneetdoos** (F7). | De keuze magneet · pen en lus · geen, zoals MG1. Pen en lus volgt H13 (S1–S10) zonder wijziging: de pen aan K4, de lus op de buitenkant van de voorwand van de bak. | H13 bestaat en is getest op het kabinet. |
| K5 | **Magneetfolie** (F7). | Een strook van 10 breed langs de vrije rand, onder het papier. De tussenlaag is ten hoogste 0,5. Is zij groter, dan geeft de app een melding met de remedie "Leg de folie op het papier". | Folie werkt alleen bij bijna direct contact (brainstorm 0.8.5, 7.1). |
| K6 | **Eigen borddikte** (F8a). | Per module en per drager. De dikte groeit naar buiten, de binnenmaat blijft (B3). Het gereedschap is de bestaande diktegreep. | Dezelfde regel als de oude templates. |
| K7 | **Tegenkasjeren** (F11c). | Een melding met de remedie "Tegenkasjeren", plus een vel kraftpapier in de stuklijst als de gebruiker de remedie kiest. De app kasjeert niet zelf. | De meeste platen zijn al aan twee kanten bekleed (DK9). De melding is alleen voor de uitzonderingen. |
| K8 | **Schuifdeksel** (F1). | Twee geleiders van grijsbord per zijwand. Het deksel schuift naar de korte wand, en die wand is lager. Er is geen groef in het bord. | Grijsbord van 2 mm is niet te frezen. |
| K9 | **Valklep** (F1). | Scharnier onder én boven. Onder: standaard met een klepstop (lint), zodat de klep op 90° blijft staan. Boven: open tot 110°, met de greep onder. | Zonder stop valt een klep met het scharnier onder tot op de tafel en scheurt het linnen. |
| K10 | **Losse tussenwand** (F11a). | Een doorlopend schot tussen twee paar geleiders, met een lusje van lint aan de bovenrand. Alleen met de methode O1 (geen kruis). | Een kruis houdt de wand vast. |
| K11 | **Spiegel** (F4d). | Een spiegel van acryl (gekocht, een hulpmiddel), standaard 1 mm dik. Hij ligt op de binnenkant van een klep, een dekseltje of het deksel van de basisdoos. Het binnenvel heeft een venster in de vorm van de spiegel en ligt 3 over de rand van de spiegel. | Glas is zwaar en breekt. Acryl is licht en de gebruiker kan het snijden. |
| K12 | **SVG-pad** (F5, hotfix 0.9.1, wijziging 2). | De app leest één gesloten pad, zonder gaten en zonder kruising. Bogen worden een veelhoek met een afwijking van ten hoogste 0,2. Ten hoogste 120 punten (SV5 van de hotfix). Het ontwerp bewaart de punten, niet de SVG. Eerst alleen voor de uitsnede van de inzet; in ronde 0.9.3 ook voor gat, venster, spiegel en bed (VV7). | Het bestand blijft klein. De vorm is dezelfde op elke machine. Veel punten maken 3D en de handleiding traag (TV1, RS2). |
| K13 | **Verdiept bed** (F6). | Een plateau van 1 tot en met 3 lagen grijsbord op steunen. De bovenste lagen hebben een gat in de vorm van het voorwerp. Twee soorten: **bed** (de onderste laag is vol) en **door** (het voorwerp zakt tot de vloer). | Dit is de techniek uit de bronnen (M16, M17). |
| K14 | **De cel neemt de maat van het voorwerp** (F6, MR8). | Aan of uit per vak. Aan: het voorwerp is de eigenaar van de netto maat van het vak (ME), en de doos groeit mee. Een rij neemt de grootste maat van haar vakken. | Eén eigenaar per maat (ME1). |
| K15 | **Lade in een losse bak** (F2). | De lade opent pas als de bak uit de doos is. De doos krijgt geen opening. | Een opening door twee wanden tegelijk (de bak en de doos) vraagt een eigen constructie. |
| K16 | **Sierkeuzes** (F11b). | Gevuld deksel, voetjes en etiketvak. De schuine onderplaat is bewaard voor 1.0. | De schuine onderplaat vraagt een schuine wand. Dat hoort bij K3. |
| K17 | **Zwenkniveaus** (F10a). | Eén vorm: twee bakken boven de doos op twee paar armen, die naar links en naar rechts zwenken (de klassieke naaidoos). De armen zijn drie lagen grijsbord. De draaipunten zijn splitpennen (een hulpmiddel). | De bronnen tonen deze vorm het meest (de bronnen K14 en K23 van de brainstorm 0.8.5, hoofdstuk 15; niet de keuze K14 van dit bouwplan). |
| K18 | **Welke oude templates omzetten** (F10b). | O1 Vakkenbak, O2 Scharnierdoos, O5 Ladekast (met F3) en de Bakkentoren (met de toren van 0.9.5). De rest krijgt `herzien` (F9). | Deze vier passen in het modulaire model zonder nieuwe soort. |
| K19 | **Eigen modules** (F10a). | De gebruiker bewaart een cel met haar inhoud als module in de bibliotheek "Eigen modules", met een naam. Slepen in een andere cel past de maten aan. Bewaard in de instellingen van de app, met export en import als JSON. | Zoals de papierbibliotheek (H26). |

---

## 4. Onbeheerd draaien in de cloud

CL1 tot en met CL18 van de bouwplannen 0.8.7 (deel A, hoofdstuk 4) en 0.8.8 (hoofdstuk 4) blijven gelden. Staat een nummer hieronder, dan geldt deze tekst.

| # | Regel |
| --- | --- |
| CL15 | **Begin van een ronde.** Dit bouwplan staat op de branch `plan-0.9`, in `docs/`. Maak de branch van de ronde (hoofdstuk 10, "Namen") van `main`. Volg VO1. Kopieer dit bouwplan naar `docs/` als het daar niet staat. Open een concept-pull-request naar `main`. |
| CL16 | **Eén branch per ronde.** Push alleen naar de branch van de ronde. Mag de sessie daar niet naar pushen, dan pusht zij naar de branch die zij wel mag gebruiken, altijd dezelfde. Zij noemt die branch in de eerste regel van het statusbestand en in het pull request. |
| CL17 | **De CI moet starten.** Lees na elke push bij een stop de run (`gh api repos/IceHedged/boxbuilder/actions/runs?branch=<branch>&per_page=3`). Een run zonder stappen: stop en meld het (W7). |
| CL18 | **Meten in de cloud.** Na het hervatten meet Claude Code de nulmeting van RS1 opnieuw op de tag van de vorige ronde, vóór hij een nieuwe meting vergelijkt. |
| CL19 | **De ronde staat in de prompt.** De startprompt noemt de ronde (bijvoorbeeld "ronde 0.9.2"). Noemt de prompt geen ronde, dan neemt Claude Code de eerste ronde zonder tag `v0.9.x` en meldt hij welke. |

---

## 5. Grenzen

G1 tot en met G19 van de vorige bouwplannen blijven gelden, behalve G17. Aanvulling:

| # | Regel |
| --- | --- |
| G17 | **Vervalt** voor 0.9. Het bestand `.boxbuilder` krijgt nieuwe velden. Zie G21. |
| G20 | **Alleen de functies van de ronde.** Een ronde bouwt alleen wat hoofdstuk 6 voor die ronde noemt (VO2). |
| G21 | **Het bestand.** Elk nieuw veld is optioneel. Een bestand van 0.8.8 opent in 0.9 met dezelfde stuklijst, dezelfde maten en dezelfde stappen. Een test opent elk bestand in `tests/fixtures/` en vergelijkt de uitkomst met 0.8.8. Een bestand met een veld dat de app niet kent, opent met een melding en zonder het veld. |
| G22 | **De oude kaarten.** De 19 oude kaarten houden hun referenties tot en met ronde 0.9.5. Alleen ronde 0.9.6 verandert ze (HZ1, OZ3). Beeldtaal (0.9.0) en materiaal (0.9.1) gelden in die rondes alleen voor `herzien`-kaarten (`modulair`, `magneetdoos`). |
| G23 | **Geen controle minder.** Geen beeldcontrole, invariant of test verdwijnt of wordt ruimer (G16). Een nieuwe functie krijgt haar eigen controles. Elke nieuwe module voldoet aan het contract AR3. |
| G24 | **Eén weg.** Een nieuwe module is een `ModuleSoort` in het register (AR3, AR4). De worker, de matrix, `npm run meet` en de export gebruiken dezelfde motor (G6, SD24). |
| G25 | **Nieuwe voorvoegsels.** Claude Code controleert in stap B van elke ronde dat elk voorvoegsel van dit plan (VO, HT, VT, PN, MF, DI, LP, TG, LI, GL, KT, VZ, SF, VL, DH, LW, VV, SV, SPI, BE, VM, LN, LR, FP, LK, SI, TO, ZN, LO, EG, RP, OZ, HZ, RS) vrij is in het regeldocument. Is een voorvoegsel bezet, dan kiest hij een ander, meldt hij het en past hij dit plan aan. |

---

## 6. De rondes

De regels hieronder zijn **voorstellen**. In stap B van elke ronde schrijft Claude Code ze uit in het regeldocument, elk met een voorbeeld met getallen. Een test rekent elk voorbeeld na. Een getal in dit plan dat niet klopt met een bestaande regel: de bestaande regel geldt (E2), en Claude Code meldt het verschil bij STOP 1.

### 6.0 Ronde 0.9.0 – beeldtaal en sluiting

**Doel.** De punten R1–R7 en E-3 herstellen, vóór 0.9 nieuwe beelden maakt. F7 bouwen.

| # | Regel | Bron |
| --- | --- | --- |
| HT1 | **Het gat onder een vel.** Ligt een vel op een plaat met een gat en is het vel nog niet ingesneden, dan tekent de app de plaat als één vlak, zonder gat en zonder lichter deel. Het gat verschijnt pas in het beeld "insnijden". | R1, HS27b, J-7 |
| HT2 | **De magneet in een proefbeeld** krijgt het label "magneet". De stip in de loep is ten minste 3 mm groot op het papier en krijgt het label "stip". | R2, LH-1, LH-2, K-2 |
| HT3 | **BC39 strenger.** Ook randen, maatlijnen en middenlijnen zijn een hindernis voor een label. Tussen twee labels is ten minste 1 mm lucht. Een label op een arcering krijgt een witte rand. Een binnenwand met de code van de buitenwand: de code staat één keer in het beeld. | R3, LH-3, LH-4, PC-1 |
| HT4 | De legenda heeft een staal "vouwkarton" (de streepjes) in elke handleiding met vouwkarton. | R4, LH-5, F-2 |
| HT5 | De tijd staat naast het symbool "drogen", niet over het gewicht. | R5, PC-2 |
| HT6 | Elk vel (karton, papier, linnen) heeft een paginavoet en een schaal. De lengte van een snijlijn staat aan de kant van het eigen deel. Een stuk heeft één schrijfwijze op het vel en in de zin (`ST1a`). Een maat ligt vrij van de velrand. | R6, PC-3 … PC-6 |
| HT7 | De silhouetten in de kolom NODIG zijn op schaal en compleet. "De tafel;" onder de symbolen is een zin. | R7, PC-7, PC-8 |
| HT8 | **F-1 (J-4).** Claude Code leest J-4 en F-1 opnieuw (`docs/0.8.7/blinde-lezer.md`, `docs/0.8.8/blinde-lezer.md`). Hij herstelt het punt met een test die eerst rood is, of hij sluit het met een reden. | F-1 |
| VT1 | **Eén vouwsymbool** (E-3). Elk beeld met een vouw toont hetzelfde teken: de vouwlijn als streep-punt en een halve cirkelpijl in de richting van de vouw. Het teken staat in de legenda als "vouw". Een vouw "naar je toe" en "van je af" hebben elk een eigen pijlrichting. Claude Code toont het teken als schets bij STOP 1. | E-3 |
| VT2 | Een beeldcontrole met het volgende vrije nummer telt in elk vouwbeeld van de matrix ten minste één vouwsymbool per vouwlijn die in die stap vouwt. | E-3 |
| PN1 | **Pen en lus op de Magneetdoos** (K4). De sluiting van de template `magneetdoos` en van de basis `magneet` krijgt de soort pen en lus. H13 (S1–S10) geldt: de pen aan een lipje op de binnenkant van K4, de lus door twee sneden in de voorwand van de bak. Met pen en lus zijn er geen magneten, geen inkeping en geen regel over veiligheid op het voorblad (MG11). | F7, MG1 |
| PN2 | **Plaats van de lus.** Volgt S3 (2 of 3 sluitingen naar de lengte van de rand) en ligt boven de hoogste opening in de voorwand, zoals MG20. Past dat niet: een melding met de remedie "Maak de opening lager of kies een magneet". | F7 |
| PN3 | **Moment.** De lus komt ná het buiten bekleden en vóór het binnen bekleden (S6). De handleiding gebruikt de bestaande recepten SU1–SU3. | F7 |
| MF1 | **Magneetfolie** (K5). Een paar is magneet + magneet, magneet + staal (MG3), of folie + folie. Een strook folie is 10 breed (voorstel). De lengte is de vrije rand min 2 × 10. Zij ligt onder het papier. Er is geen inkeping. | F7 |
| MF2 | **Tussenlaag.** Bij folie is de tussenlaag (MG7) ten hoogste 0,5. Is zij groter, dan geeft de app een melding met de remedie "Leg de folie op het papier". Met die remedie ligt de folie op het binnenpapier, en de stuklijst noemt zelfklevende folie. | F7 |
| MF3 | Folie staat in de stuklijst onder Hulpmiddelen (lengte × breedte). Het voorblad krijgt geen regel over veiligheid. | F7 |
| O9-1 | **O9.** Claude Code maakt een profiel van de generator van H12.2 bij n = 24. Hij maakt de generator sneller, tot de snelste meting in de volle run van `npm test` in de cloud ten hoogste de helft van de grens is (25 ms). De grens van 50 ms verandert niet (SD6, G16). De test blijft in `npm test`. Lukt het niet in drie pogingen: W10, met de metingen in het statusbestand. | O9 |
| O7-1 | **O7.** Claude Code maakt een profiel van de twee tests van StabApp ("alles exporteren (lotus)" en "stappenblad lotus 210"). Hij maakt de code sneller tot de tests in de cloud groen zijn. De grens verandert niet (SD6). Lukt het niet in drie pogingen: W10. | O7 |

**Referenties.** HT1–HT7 en VT1 veranderen de beelden van `modulair` en `magneetdoos`. De oude kaarten veranderen niet (G22).

### 6.1 Ronde 0.9.1 – materiaal (versie 0.9.2)

**Doel.** Elk deel kent zijn dikte en zijn looprichting. Een nieuwe module van een latere ronde gebruikt dat vanaf het begin.

| # | Regel | Bron |
| --- | --- | --- |
| DI1 | **Eigen borddikte** (K6). Een module (losse bak, lade, dek, klep, dekseltje, deurtje, inzet niet: vouwkarton) en een drager (steun, richel) hebben een optioneel veld `dikte`. Ontbreekt het, dan geldt t van het ontwerp. | F8a, MR10 |
| DI2 | **Naar buiten.** De dikte groeit naar buiten. De binnenmaat van de module blijft (B3). Bij een drager: de dikte groeit naar de cel toe. De cel wordt dus smaller, en de app meldt dat. | F8a |
| DI3 | **Pasregels.** Elke regel die t gebruikt (bijvoorbeeld ts = t + 2p, g = t + 1, DK3, DK5, DK6, LC3), gebruikt de dikte van het deel waar de regel over gaat. Voorbeeld voor stap B: de Naaidoos, de losse bak van vak 1 met dikte 1,5. | F8a |
| DI4 | **Stuklijst en kartonindeling** volgen E6: de regel toont de dikte, en een deel met een andere dikte komt op een eigen vel ("grijsbord 1,5 mm"). | F8a, E6 |
| DI5 | **Bediening.** De diktegreep werkt op de module of de drager onder de muis. De optiezone toont de dikte en een knop "Zoals het ontwerp". | F8a |
| DI6 | **Gelijkheid.** Een ontwerp zonder `dikte` geeft dezelfde uitvoer als 0.9.0. De matrixhash blijft gelijk voor alle bestaande ontwerpen (zoals SD22). | G21 |
| LP1 | **Looprichting per deel.** Elk kartondeel en elk vel papier heeft een looprichting: "x", "y" of "vrij". De app kiest hem volgens H5 en de regels van de indeling (SM2). De gebruiker kan hem per deel vastzetten. | F11c, I12 |
| LP2 | De aftekentekening en de indeling tonen de looprichting als een pijl met het teken ≋ in elk deel. | F11c |
| LP3 | **Melding.** Een deel dat langer is dan 150 en dwars op zijn vouwlijn of buiglijn loopt, krijgt de melding "Looprichting dwars" met de remedie "Draai het deel op het vel". | F11c |
| TG1 | **Tegenkasjeren** (K7). Een plaat groter dan 100 cm² die maar aan één kant bekleed is, krijgt de melding "Deze plaat kan krom trekken" met de remedie "Tegenkasjeren". | F11c, I12 |
| TG2 | Kiest de gebruiker de remedie, dan krijgt de stuklijst een vel kraftpapier (de maat van de plaat min 2 rondom). De handleiding krijgt de stap "tegenkasjeren": vóór het bekleden van de andere kant, met het symbool "drogen" en een gewicht. | F11c |

**Referenties.** Geen. DI6 is het bewijs.

### 6.2 Ronde 0.9.2 – dek, deur en wand

**Doel.** Twee nieuwe bouwstenen: het **lint** en de **geleider**. Daarmee vijf functies.

**Bouwstenen:**

| # | Regel |
| --- | --- |
| LI1 | **Lint.** Een band van linnen of lint, 8 breed (voorstel, bron K2/K3: 200 × 8). Beide einden zijn gelijmd onder het papier, met een lijmvlak van ten minste 20 per eind. Het lint staat in de stuklijst onder Linnen. |
| LI2 | **Lusje van lint** (voor een losse plaat): een lint van 8 breed, dubbel, 40 lang. Het steekt 10 uit. Het ligt onder het papier van de onderzijde, in het midden van de rand. Zoals het lipje (GP2), maar smaller. |
| GL1 | **Geleider.** Een strook grijsbord langs de binnenkant van een wand, gelijmd en bekleed met het binnenpapier. Twee geleiders vormen een sleuf. De sleuf is (dikte van de plaat die erin glijdt) + 2p + 0,5 breed (voorstel). Een geleider is ten minste 5 breed. |

**Functies:**

| # | Regel | Bron |
| --- | --- | --- |
| KT1 | **Klepstop.** Een klep (27.16), het deksel van de basis scharnier en de voorklep K4 kunnen een klepstop hebben: 1 of 2 linten tussen de klep en een zijwand. Standaard bij een klep breder dan 150: 2 linten. | F1, I4 |
| KT2 | **Hoek.** De gebruiker kiest de openingshoek α (standaard 100°, van 95° tot 120°). De app rekent de lengte van het vrije lint uit. Het lint is vast op de klep op afstand a van de scharnieras en op de zijwand op afstand b onder de as. Dicht ligt de klep vlak en het punt op de wand recht onder de as. Dan is de lengte L = √(a² + b² + 2ab·sin α). Voorbeeld voor stap B: a = b = 30, α = 100°: L = √(900 + 900 + 1772,6) ≈ 59,8; met 2 × 20 lijmvlak: 99,8 → 100. Claude Code controleert de formule met een tekening en een test vóór hij haar gebruikt. | F1 |
| KT3 | **Dicht.** Het lint vouwt in de cel. De helft van L is kleiner dan de hoogte van de cel − 5. Anders: een melding met de remedie "Kies een kleinere hoek". | F1 |
| KT4 | **Beweging.** Met een klepstop draait de klep van 0 tot α. INV5 en KB gebruiken α. | F1 |
| VZ1 | **Valse bodem.** Een nieuwe soort dek: `vals`. Het is een losse plaat boven niveau 1 van een vak. Onder de plaat ligt een geheim vak. | F1, I2 |
| VZ2 | **Maten.** De plaat rust op steunen rondom (drager rondom, standaard steun). Het geheim vak is standaard 15 hoog, ten minste 8. De speling is 1,0 per zijde (MS5). | F1 |
| VZ3 | **Bekleden.** Beide zijden met het binnenpapier van de bodem (DK9), zodat de plaat eruitziet als de bodem. Een lusje van lint (LI2) aan één rand. Er is geen greep die te zien is. | F1 |
| VZ4 | **Bereikbaar.** Het geheim vak is bereikbaar (DK7): de plaat is los. Niveau 1 heeft geen module. | F1 |
| SF1 | **Schuifdeksel** (K8). Een nieuwe soort dek: `schuif`. Het ligt op het bovenste niveau van de doos of van een vak dat een buitenwand raakt (zoals LC1). | F1, I5 |
| SF2 | **Constructie.** Langs de twee wanden in de schuifrichting: een geleider onder (de deksteun) en een geleider boven. Samen vormen zij een sleuf (GL1). De wand aan de schuifkant is lager tot de onderkant van de sleuf, zodat het deksel eruit kan. | F1 |
| SF3 | **Maat.** Het deksel is de netto breedte + 2 × (diepte van de sleuf − 1,0) breed. De diepte van de sleuf is 5 (voorstel). Het deksel is aan beide zijden bekleed. Greep: lipje, knop of duimuitsparing in de rand aan de schuifkant. | F1 |
| SF4 | **Beweging.** Het deksel schuift langs de schuifrichting, over zijn hele lengte. INV5: de baan is vrij. | F1 |
| VL1 | **Valklep** (K9). `DeurScharnier` krijgt de waarden `onder` en `boven`. De opening, de spleet en het linnen volgen DT2–DT6, met het scharnier aan de onderrand of de bovenrand van de opening. | F1 |
| VL2 | **Onder.** Standaard met een klepstop (KT1) aan beide zijden, α = 90°. Zonder klepstop: een melding "De klep valt tot op de tafel". De drempel (DT2) is ten minste 8. | F1 |
| VL3 | **Boven.** De klep draait naar buiten tot 110°. De greep ligt aan de onderrand. | F1 |
| DH1 | **Deurtje in een schot.** Een deurtje kan ook in een schot tussen twee cellen liggen. Het deurtje heeft dan als `kant` het schot, met de cel waar het in draait. | F4a, 30.2 |
| DH2 | **Opening.** Een gat in het schot, met de randen van OP3. Het schot is een doorlopend schot of een kort schot van de methode O1. Met de methode kruis: geweigerd, met de remedie "Kies schotten in delen". | F4a |
| DH3 | **Scharnier en aanslag** zoals DT4 en DT5, maar binnen in de doos. Het schot wordt eerst bekleed en krijgt het scharnier, vóór het in de doos komt. | F4a |
| DH4 | **Bereikbaar.** De cel achter het deurtje is bereikbaar als de cel ervoor bereikbaar is (DK7). De draaibaan van het deurtje in de cel ervoor is vrij (INV5). | F4a |
| LW1 | **Losse tussenwand** (K10). Een doorlopend schot kan los zijn. Het staat tussen twee paar geleiders (GL1), één paar op elke wand. | F11a, I3 |
| LW2 | **Maten.** De wand is de netto hoogte van het vak − 0,5. De speling in de sleuf: GL1. Een lusje van lint (LI2) aan de bovenrand. | F11a |
| LW3 | **Beweging.** De wand gaat recht omhoog uit de doos. Hij opent na het deksel (MR29). | F11a |
| LW4 | De cel achter de wand is een gewone cel. De app geeft de cel geen naam "geheim" en geen eigen regel. | F11a |

### 6.3 Ronde 0.9.3 – vrije vorm

**Doel.** Eén vorm voor elke opening en één recept om een vrije opening te bekleden. Daarmee F4b–d en F6. Het SVG-pad (F5) is gebouwd in de hotfix 0.9.1 (wijziging 2).

| # | Regel | Bron |
| --- | --- | --- |
| VV1 | **Eén vorm.** Een gat in een plaat, een venster, een spiegel en een bed gebruiken de vormen van de uitsnede (K6 van 0.8.7: rechthoek, afgeronde rechthoek, cirkel, ovaal, veelhoek) en het pad van SV1. Eén type en één functie voor de omtrek. | F4b, F4c |
| VV2 | **Boog.** Een boog is een veelhoek in stappen van ten hoogste 10° (zoals GP3), en ten hoogste 3 mm per zijde. | F4b |
| VV3 | **Bekleden van een vrije opening.** Een eigen recept, **niet** de algemene vouwreeks (analyse 0.8.0: 211 panelen bij D7). Het papier wordt van het midden uit ingesneden. Een rechte rand krijgt een flap zoals OP6. Een boog krijgt inkepingen: om de 5 mm langs de rand, tot 1 mm van de rand van het karton. Een binnenhoek krijgt één snede naar de hoek. | F4b, IZ8 van 0.8.5 |
| VV4 | **In 3D** is een plaat met een vrij gat één plaat (OP7). Claude Code kiest de weg (een echte vorm met een gat, of iets anders) in stap C en schrijft de keuze met een test in het statusbestand. Het aantal vlakken per beeld blijft onder 3000 (TV1). | F4b |
| VV5 | **Gat.** Een gat in een wand of in een schot mag elke vorm van VV1 hebben. OP3 geldt voor de omvattende rechthoek. De stuklijst zegt "met gat (vorm)". | F4b |
| VV6 | **Venster.** VN2 geldt met de vorm van VV1. De folie blijft een rechthoek: de omvattende rechthoek + 2 × 10. | F4c |
| SPI1 | **Spiegel** (K11). Een klep, een dekseltje of het deksel van de basisdoos kan een spiegel hebben aan de binnenkant. De vorm is een vorm van VV1. Rondom blijft ten minste 15 plaat. | F4d, I6 |
| SPI2 | **Lagen.** De spiegel ligt op het kale karton van de binnenkant. Het binnenvel heeft een venster in de vorm van de spiegel, 3 kleiner rondom. Het binnenvel ligt dus 3 over de rand van de spiegel. | F4d |
| SPI3 | **Dikte.** De spiegel maakt het dek dikker. KP8 en DK5 rekenen met die dikte. De spiegel staat in de stuklijst onder Hulpmiddelen (vorm, maat, dikte). | F4d |
| VV7 | **SVG-pad overal.** Het SVG-pad van de hotfix 0.9.1 (SV1–SV11 van dat document) geldt ook voor een gat, een venster, een spiegel en een bed (VV1). De parser `kern/svgpad.ts` verandert niet. Het recept VV3 vervangt het voorlopige recept (SV9) voor een ingelezen vorm in een inzet. De referenties van de voorbeeldkaart "Inzet met eigen vorm" veranderen daarom, met naam en reden. | F5, wijziging 2 |
| BE1 | **Plateau van grijsbord** (K13). Een nieuwe module `plateau` in een cel met een vloer: 1 tot en met 3 lagen grijsbord op steunen. Eén plateau per cel. Niet in een cel met een andere module (zoals IZ12). | F6, I14 |
| BE2 | **Soorten.** **Bed:** de onderste laag is vol; de lagen erboven hebben een gat in de vorm van het voorwerp. **Door:** alle lagen hebben het gat; het voorwerp zakt tot de vloer. | F6 |
| BE3 | **Maten.** Het gat is het voorwerp + 2 × speling (standaard 1,0; bij glas 1,5; IZ3 van 0.8.5). De diepte van het bed = het aantal lagen met een gat × t. De bovenkant van het voorwerp ligt 2 tot 3 onder de bovenkant van het plateau of onder het deksel (IZ5 van 0.8.5). | F6, M14 |
| BE4 | **Bekleden.** Het bovenste papier gaat in het bed: aandrukken met een vouwbeen, een X-snede in het midden, inkepingen bij een boog (VV3). Bij "door": het papier gaat om de rand van het gat naar onder. | F6, M16, M17 |
| BE5 | **Volgorde.** Lagen op elkaar lijmen → drogen onder gewicht → bekleden → plateau op de steunen. | F6 |
| VM1 | **De cel neemt de maat van het voorwerp** (K14, MR8). Een vak heeft een optioneel voorwerp uit de voorwerpenlijst en de keuze "maat van het voorwerp". Aan: de netto maat van het vak = het voorwerp + 2 × speling (+ de marge van een inzet of plateau, als die er is). | F6, MR8, I10 |
| VM2 | **Eigenaar.** Het voorwerp is de eigenaar van de netto maat van dat vak (ME1). De vakindeling verdeelt de rest. Een rij neemt de grootste maat van haar vakken haaks op de rij. De doos groeit: Li en Wi volgen uit de vakken en de schotten. Hi volgt uit het hoogste voorwerp + de marge van IZ7. | F6 |
| VM3 | **Melding.** Twee voorwerpen die in één rij verschillende maten vragen: een melding met de rij en de remedie "Zet de voorwerpen in een andere rij". | F6 |
| VM4 | In een losse bak geldt hetzelfde. De bak groeit, en daarna de cel van de bak (een keten naar boven). | F6 |
| O5-1 | **O5 / V100.** Eerst BC2b per beeld (het voorstel uit 0.8.8). Daarna één poging aan de eigen ronde voor de laatste wand van een strook met openingen. Lukt het niet binnen W10: sluiten, met de reden in het regeldocument. | O5 |

### 6.4 Ronde 0.9.4 – lades

| # | Regel | Bron |
| --- | --- | --- |
| LN1 | **Lade in een losse bak** (K15). LC1 (c) vervalt voor een losse bak die geen schuifbak is. De opening ligt in een wand van de bak. De doos krijgt geen opening. | F2 |
| LN2 | **Beweging.** De lade opent pas als de bak uit de doos is (MR29). INV5 controleert de volgorde: eerst de bak, dan de lade. | F2 |
| LN3 | De kaders van de lade (LC6) gelden in de bak. De bak heeft dan altijd lussen of een duimuitsparing (GP1), want hij moet eruit. | F2 |
| LR1 | **Ruimte in een lade.** Een lade kan een `ruimte` hebben in plaats van alleen een vakindeling: vakken met losse bakjes, of één niveau op steunen. Ten hoogste 2 niveaus. | F2 |
| LR2 | **Kaders.** Een bakje in een lade is ten minste 15 hoog (KADERS). Een lade die te laag is voor de inhoud: een melding met de remedie "Maak de lade hoger". | F2 |
| LR3 | De lade blijft een segment (LC5). Een lade met een ruimte heeft geen vakindeling van LC5; de ruimte heeft haar eigen vakindeling. | F2 |
| FP1 | **Frontplaat.** Een lade in een cel kan een frontplaat hebben, zoals H11.5 (N14, de code LF). Standaard is de dikte 3 (een eigen dikte, DI1). | F2 |
| FP2 | **Maat.** De frontplaat bedekt de opening en de spleet rondom: de opening + 2 × 3 (voorstel). Twee frontplaten naast elkaar of boven elkaar raken elkaar niet: ten minste 2 ertussen. | F2 |
| FP3 | **Recept.** Het front past vóór het lijmen (bron K1): "Controleer de maat van het front tegen de opening". Dan lijmen op het front van de lade. | F2 |
| LK1 | **Lades boven elkaar aan dezelfde kant** (F3, BL1). HS3 vervalt. De wand heeft één opening over alle lades. De tussenbodem loopt door tot de buitenkant van de wand. Zijn voorrand is bekleed en ligt in het zicht tussen de ladefronten, zoals de legplank van de Ladekast (O5). Er is geen wandstrook tussen de lades. | F3, 27.10, I15 |
| LK2 | **Gelijkheid.** Een modulaire doos met één vak en n lades boven elkaar aan de voorkant geeft dezelfde delen als de Ladekast (O5) met dezelfde maten. Een test bewijst het (zoals LC9). | F3 |
| LK3 | De verwijzingen `// BL1` in de code worden de regels LK1–LK3. | F3, FB4 |

### 6.5 Ronde 0.9.5 – nieuwe vormen

| # | Regel | Bron |
| --- | --- | --- |
| TO1 | **Toren.** Een nieuwe basis `toren`: de constructie van de Bakkentoren (H17), waarbij elke bak een ruimte is met een modulaire inhoud. | F10a, I8 |
| TO2 | **Modules in de toren:** een klep op de bovenste bak; een lade onderin. De andere regels van H27 gelden per bak. | F10a, I8 |
| TO3 | **Gelijkheid.** Een toren zonder modules geeft dezelfde delen als de Bakkentoren met dezelfde maten (zoals MG18). | F10a |
| ZN1 | **Zwenkniveaus** (K17). Een nieuwe basis `zwenk`: een doos met twee losse bakken erop. Elke bak hangt aan twee paar armen. De armen draaien om splitpennen in de wanden van de doos en de bakken. | F10a, I7 |
| ZN2 | **Armen.** Drie lagen grijsbord, gelijmd (een eigen dikte, DI1), bekleed. Lengte en plaats van de draaipunten: zo dat de bak open naast de doos staat en dicht precies op de doos ligt (een parallellogram). Claude Code rekent het uit in stap B en toont de stand open en dicht als schets. | F10a |
| ZN3 | **Spel.** Een draaipunt heeft een gat van de doorsnee van de splitpen + 0,5. Te strak is stroef (de bronnen K14 en K23 van de brainstorm 0.8.5, hoofdstuk 15). De splitpennen staan in de stuklijst onder Hulpmiddelen. | F10a |
| ZN4 | **Beweging en botsing.** De bakken draaien van dicht naar open. INV5 en KB controleren de baan. | F10a |
| LO1 | **Ladetoren.** Een nieuwe basis `ladetoren`: twee rompen met lades, die met linnen om een middendeel scharnieren (zoals de deuren van D2). | F10a, I9 |
| LO2 | De lades van elke romp volgen 27.15 en LK1. De scharnieren volgen DT4. | F10a |
| EG1 | **Eigen modules** (K19). In het venster Opbouw: "Bewaar als module". De app bewaart de cel met haar inhoud in de bibliotheek "Eigen modules". | F10a |
| EG2 | **Plaatsen.** Slepen naar een cel. De inhoud krijgt de maten van de nieuwe cel. Past de inhoud niet (een kader of een pasregel), dan weigert de app met reden. | F10a |
| EG3 | **Opslag.** De bibliotheek staat in de instellingen van de app, zoals de papierbibliotheek (H26). Export en import als JSON. Een ontwerp bewaart een kopie van de module, geen verwijzing. | F10a |
| SI1 | **Gevuld deksel** (K16). Een klep, een dekseltje of het deksel van de basisdoos kan gevuld zijn: een laag vulling (vilt of watten, 3 dik, voorstel) onder het buitenpapier. De omslag van het papier is de dikte van de vulling langer. | F11b, I11 |
| SI2 | **Voetjes.** 4 voetjes onder de bodem: blokjes van grijsbord (3 lagen, 10 × 10, voorstel) of gekochte voetjes (een hulpmiddel). Op 10 van elke hoek. | F11b |
| SI3 | **Etiketvak.** Een verdiept vak op de buitenkant van een wand of een front: een dun bord met een venster (VV1) op de wand, bekleed zoals BE4. Standaard 40 × 15. | F11b |

### 6.6 Ronde 0.9.6 – omzetten en herzien

| # | Regel | Bron |
| --- | --- | --- |
| OZ1 | **Omzetten** (K18). O1, O2, O5 en de Bakkentoren krijgen een modulaire beschrijving. De kaart houdt haar naam en haar plaats in het menu. | F10b |
| OZ2 | **Bestanden.** Een bestand van zo'n template opent als een modulair ontwerp met dezelfde maten. Een test opent elk bestand in `tests/fixtures/` van die templates en vergelijkt de stuklijst en de maten. | F10b, G21 |
| OZ3 | **Gelijkheid.** De stuklijst en de maten zijn gelijk aan de template. De beelden en de zinnen zijn die van de modulaire doos (de nieuwe recepten). Elke kaart krijgt nieuwe referenties, met naam en reden in het changelog. | F10b |
| HZ1 | **`herzien` voor de rest** (F9). De andere oude kaarten (O3, O3a, O4, D2, D3, D4, D6, D7, Veelhoekbak, Kraagdoos, Chitsu A/B/C) gaan in `HERZIEN`. De beeldcontroles gelden dan zonder nullijn: 0 fouten. | F9, O5 van 0.8.5 |
| HZ2 | **Per kaart.** Claude Code werkt kaart na kaart: de beelden, de blinde lezer, de referenties. Een kaart die niet op 0 komt binnen W10, blijft buiten `HERZIEN`, met de reden in de tabel "Open". | F9 |
| HZ3 | **Kraagdoos en chitsu** (O10 van 0.8.5) krijgen een eigen kleine versie van hun recepten waar de algemene recepten niet passen. | F9 |
| HZ4 | **V37.** De lussen liggen plat in het beeld "dicht" (`lusPlat`). **B-5** van de blinde lezer van 0.8.6 wordt hersteld of gesloten met een reden. | V37, B-5 |
| HZ5 | Na deze ronde is de nullijn van 0.8.5 (`tests/fixtures/0.8.5/nullijn-modulair.json`) leeg. De test controleert dat. | F9 |

---

## 7. Snelheid

| # | Regel |
| --- | --- |
| RS1 | **Nulmeting** in stap A van elke ronde, op de tag van de vorige ronde: `npm run meet`, de wandtijd van `npm test` (mediaan van drie), de matrix (`npm run test:matrix`) en de export van de grootste kaart. SD1–SD4 gelden. |
| RS2 | **Grens per ronde.** Elk voorbeeld van `npm run meet` blijft onder 130 % van de nulmeting van de ronde, en onder 1500 ms in de cloud. Een nieuw voorbeeld blijft onder 1500 ms. MU47 en MU11 blijven groen (2 s). |
| RS3 | **`npm test`** blijft in de cloud onder 100 s. Een nieuw testbestand duurt ten hoogste 5 s. Een test van meer dan 1 s is een fout (W1 van CLAUDE.md). |
| RS4 | **De matrix** groeit met elke ronde. Nieuwe assen komen er paarsgewijs bij (zoals MT12), niet als volledig product. De wandtijd blijft onder 10 minuten in 4 delen. Wordt het meer: meer delen (SD17), geen kleinere steekproef. |
| RS5 | Een nieuwe beeldcontrole die een grens breekt, wordt sneller gemaakt, niet weggelaten (G19). |

---

## 8. Tests

MT1 tot en met MT49 blijven gelden. Nieuw:

| # | Test |
| --- | --- |
| MT50 | **Regels.** Elke regel van hoofdstuk 6 die het regeldocument opneemt, heeft een voorbeeld en een test die het voorbeeld narekent (`tests/h<hoofdstuk>-<ronde>.test.ts`). De test is eerst rood. |
| MT51 | **Bestand** (G21). Elk bestand in `tests/fixtures/` opent met dezelfde uitvoer als 0.8.8, tot en met ronde 0.9.5. In 0.9.6: OZ2. |
| MT52 | **Contract.** Elke nieuwe `ModuleSoort` voldoet aan AR3 (`contractFouten` = 0) op elk voorbeeld. |
| MT53 | **Matrix.** Per ronde komen de nieuwe assen in de matrix: de nieuwe modules, de nieuwe velden en de nieuwe gereedschappen, paarsgewijs met de bestaande assen. 0 rood. De matrixhash wordt na elke ronde opnieuw geschreven, met het aantal ontwerpen dat veranderde. |
| MT54 | **Beweging.** Elke nieuwe beweging (klepstop, valklep, schuifdeksel, losse wand, lade in een bak, zwenkarm) heeft een test van INV5 en KB in de stand open en dicht. |
| MT55 | **Voorbeelden.** Elke ronde met een nieuwe functie maakt ten minste één nieuwe voorbeeldkaart in de groep Modulair (hoofdstuk 9, stap F). |
| MT56 | **Playwright.** Elk nieuw gereedschap en elke nieuwe keuze in een paneel heeft een test: kiezen, de uitkomst in 3D, ongedaan maken. EX5 en de reeks `snelheid` blijven groen. |
| MT57 | **Blinde lezer** per ronde: alle nieuwe en gewijzigde beelden. Hij ziet de implementatie niet. |
| MT58 | **Talen.** Elke nieuwe sleutel staat in `nl.json` en `en.json` (MT18). Eén Engelse PDF per ronde. |

---

## 9. Werkplan per ronde

Elke ronde heeft deze stappen. Ronde 0.9.0 en 0.9.6 hebben geen nieuwe module: daar vervallen de delen van C en D die over een module gaan.

| Stap | Inhoud | Klaar als |
| --- | --- | --- |
| **A** | Start. CL15–CL17, CL19: de branch, het concept-pull-request, de CI start. De nulmeting (RS1). | De cijfers staan in het statusbestand. |
| **B** | Regels en schetsen. De regels van de ronde in het regeldocument, elk met een voorbeeld (MT50). De voorvoegsels (G25). De schetsen in `docs/0.9.x/schets/`: een doorsnede per nieuwe constructie, de stand open en dicht, elk nieuw teken. Het gegevensmodel (de nieuwe velden, G21). | **STOP 1.** De gebruiker ziet de regels, de schetsen, het gegevensmodel en de keuzes van de ronde. |
| **C** | Kern. De bouwstenen en de module(s) in `kern/`, het register (AR3, AR4), de invarianten, de stuklijst, de kartonindeling, het bestand. De tests eerst rood. | `npm test` groen; MT50–MT52. |
| **D** | Bediening en 3D. Het gereedschap, de optiezone, het paneel, de beweging in 3D, "Uit elkaar", de doorsnede. Playwright (MT56). | Een schermbeeld van de draaiende app met elke nieuwe functie. |
| **E** | Handleiding. De recepten, de legenda, de zinnen in beide talen, de nieuwe beeldcontroles. | De beeldcontroles 0 op de voorbeelden. |
| **F** | Matrix en voorbeelden. De nieuwe assen in de matrix (MT53), de nieuwe voorbeeldkaarten (MT55), de snelheid (RS2–RS4). | **STOP 2.** Matrix 0 rood; de tabel van de snelheid (nulmeting, nu, percentage). |
| **G** | Blinde lezer (MT57) en herstel van wat hij vindt. | Elk punt is hersteld of gesloten met een reden. |
| **H** | De PDF's van alle kaarten van de ronde in `docs/0.9.x/pdf/`, met contactbladen. Eén Engelse PDF. Eigen controle van elke pagina van twee kaarten. De tabel "Open". | **STOP 3.** |
| **I** | Opruimen. Nieuwe referenties met naam en reden. Changelog. Versie 0.9.x. Het pull request van concept naar "klaar voor beoordeling". Niet samenvoegen. | Pull request "0.9.x: <naam van de ronde>". |

W1 tot en met W15 van de bouwplannen 0.8.7 en 0.8.8 blijven gelden. Staat een nummer hieronder, dan geldt deze tekst.

| # | Regel |
| --- | --- |
| W6 | Een open vraag tussen twee stops stopt de sessie niet. Claude Code kiest zijn voorstel, noemt het "voorlopig" en schrijft het met een V-nummer in het statusbestand en in het regeldocument. De nummers lopen door na het hoogste V-nummer in het regeldocument. |
| W7 | **Wel stoppen, ook tussen de stops:** een oude referentie verandert buiten G22; een controle of grens moet ruimer; een CI-run heeft geen stappen; een functie van een andere ronde lijkt nodig (VO4); een bestand van 0.8.8 opent anders (G21). |
| W16 | **Een functie is klaar** als zij in de kern, in 3D, in de bediening, in de handleiding en in de matrix staat. Een functie die alleen in de kern staat, is niet klaar. |
| W17 | **Een nieuw teken** in een tekening komt pas na het akkoord van STOP 1 (zoals K8 van 0.8.8). |

**Agents.** De hoofdsessie doet A, B en F zelf. Na STOP 1 mogen D en E in een eigen werkmap lopen naast C, als zij niet dezelfde bestanden raken. De hoofdsessie voegt samen. Tijdens een meting loopt er niets anders (SD3). De blinde lezer en de test-agent zien de implementatie niet.

---

## 10. Namen

Na wijziging 2: de versie en de tag van een ronde staan in de tweede kolom. De hotfix 0.9.1 heeft een eigen plan.

| Ronde | Versie en tag | Branch | Statusbestand | Changelog | Map |
| --- | --- | --- | --- | --- | --- |
| 0.9.0 | 0.9.0, `v0.9.0` | `0.9.0-beeldtaal` | `docs/status/0.9.0-beeldtaal.md` | `docs/changelog/0.9.0-beeldtaal.md` | `docs/0.9.0/` |
| hotfix | 0.9.1, `v0.9.1` | `hotfix-0.9.1-svg` | `docs/status/0.9.1-svg.md` | `docs/changelog/0.9.1-svg.md` | `docs/0.9.1/` |
| 0.9.1 | 0.9.2, `v0.9.2` | `0.9.2-materiaal` | `docs/status/0.9.2-materiaal.md` | `docs/changelog/0.9.2-materiaal.md` | `docs/0.9.2/` |
| 0.9.2 | 0.9.3, `v0.9.3` | `0.9.3-dek-deur-wand` | `docs/status/0.9.3-dek-deur-wand.md` | `docs/changelog/0.9.3-dek-deur-wand.md` | `docs/0.9.3/` |
| 0.9.3 | 0.9.4, `v0.9.4` | `0.9.4-vrije-vorm` | `docs/status/0.9.4-vrije-vorm.md` | `docs/changelog/0.9.4-vrije-vorm.md` | `docs/0.9.4/` |
| 0.9.4 | 0.9.5, `v0.9.5` | `0.9.5-lades` | `docs/status/0.9.5-lades.md` | `docs/changelog/0.9.5-lades.md` | `docs/0.9.5/` |
| 0.9.5 | 0.9.6, `v0.9.6` | `0.9.6-vormen` | `docs/status/0.9.6-vormen.md` | `docs/changelog/0.9.6-vormen.md` | `docs/0.9.6/` |
| 0.9.6 | 0.9.7, `v0.9.7` | `0.9.7-omzetten` | `docs/status/0.9.7-omzetten.md` | `docs/changelog/0.9.7-omzetten.md` | `docs/0.9.7/` |

Het statusbestand heeft bovenaan de tabel van de stappen (stap, staat, laatste commit), zoals 0.8.8 (W13). Het heeft de tabellen "Voorlopig" en "Open". De tabel "Open" neemt de open punten van de vorige ronde over.

---

## 11. Opdracht voor Claude Code

### 11.1 Startprompt (één ronde)

Vervang `0.9.x` door de ronde.

```
Ronde 0.9.x.
Lees dit bestand helemaal:
- docs/Bound – bouwplan 0.9 (bewaarde functies in zeven rondes).md
Lees ook:
- CLAUDE.md
- docs/Bound – bouwplan 0.8.8 (herstel en snelheid).md: hoofdstuk 4 (CL15–CL18), 5.1 (SD1–SD6), 7 (G15–G19), 9 (W1–W15)
- docs/Bound – bouwplan 0.8.7 – A (staat, omvang, keuzes, cloud, begrippen, gegevens, regels).md: hoofdstuk 4 (CL1–CL14)
- docs/Bound – bouwplan 0.8.7 – B (handleiding, bediening, tests, werkplan, opdracht).md: hoofdstuk 10 en 12
- docs/Bound – bouwplan 0.8.5 modulaire dozen (fundament, modulair v1, magneetdoos).md: hoofdstuk 9 (SP1–SP10)
- docs/Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten.md: hoofdstuk 2, 7, 8 en 9
- het statusbestand van de vorige ronde (voor 0.9.0: docs/status/0.8.8-herstel.md): de tabel "Open"
- docs/Boxbuilder – bekleedregels kartonnage.md: H25, H27, H28, H29, H30 en de hoofdstukken die hoofdstuk 6
  van het bouwplan 0.9 voor deze ronde noemt
- src/boxbuilder/kern/modulair/boom.ts, register.ts, contract.ts en modules.ts
- de wijziging 2 bovenaan het bouwplan 0.9: de versie en de branch van de ronde staan in hoofdstuk 10

Je draait in een cloudsessie. De gebruiker kijkt niet mee.
Volg CL1–CL19 en VO1–VO4. Ontbreekt een document hierboven: stop en meld welk.

Voer de stappen A t/m I van hoofdstuk 9 uit voor deze ronde, in die volgorde.
Stop na B (STOP 1), na F (STOP 2) en na H (STOP 3).
Begin niet aan de volgende ronde (VO3).

Regels:
- Volg G1–G25, W1–W17, CL1–CL19, RS1–RS5 en SP1–SP10.
- Bouw alleen de functies van deze ronde (hoofdstuk 6, G20).
- Een bestand van 0.8.8 opent met dezelfde uitvoer (G21).
- De oude kaarten veranderen alleen in ronde 0.9.6 (G22).
- De keuzes K1–K19: volg het voorstel, tenzij de gebruiker anders heeft beslist.
- De regels van hoofdstuk 6 zijn voorstellen. Schrijf ze in stap B uit, elk met een voorbeeld en een test.
  Een bestaande regel gaat voor.
- Tussen twee stops wacht je niet: neem je voorstel, noem het "voorlopig" (W6). Stop wel in de gevallen van W7.
- Een nieuw teken in een tekening bouw je pas na het akkoord van STOP 1 (W17).
- Push alleen naar de branch van de ronde. Na elke stap: vastleggen, pushen, het statusbestand als laatste.
- Controleer bij elke stop dat de CI is gestart (CL17).
- Niets samenvoegen in main, geen tag, geen release.
- docs/ is leidend. Meld wat niet gelukt is.
- Geef bij elke stop, in het statusbestand en als commentaar in het pull request: de stappen die klaar zijn,
  de tabel van de snelheid (nulmeting, nu, percentage), de cijfers van de tests, de uitkomst van de CI,
  de paden naar de schetsen, de PDF's en de contactbladen, de tabel "Voorlopig" en de tabel "Open".
```

### 11.2 Hervatprompt

```
Ronde 0.9.x.
Lees het statusbestand van deze ronde (hoofdstuk 10 van het bouwplan 0.9) en
docs/Bound – bouwplan 0.9 (bewaarde functies in zeven rondes).md.
Werk op de branch van deze ronde. Ga verder bij de eerste stap die in de tabel bovenaan niet "klaar" is.
Controleer eerst: npm ci, npm test en de referenties. Meet de nulmeting opnieuw volgens CL18.
Alle regels van de startprompt in hoofdstuk 11.1 gelden.
```

---

## Bijlage 1: zo start de gebruiker een ronde

| # | Handeling |
| --- | --- |
| 1 | Gedaan (13 december 2026): dit bouwplan staat op GitHub, op de branch `plan-0.9`, in `docs/`. De branch is gemaakt van `main` (`16c24b0`). |
| 2 | Is de vorige ronde klaar: voeg haar pull request samen in `main` en zet de tag `v0.9.x` (K2). |
| 3 | Begin een cloudsessie voor de repo `IceHedged/boxbuilder` en kies de branch `plan-0.9`. |
| 4 | Plak de startprompt van hoofdstuk 11.1, met het nummer van de ronde. |
| 5 | Volg de sessie op de telefoon. Bij een stop staat het rapport in de sessie en in het pull request. Antwoord in de sessie. |
| 6 | Is de sessie gestopt zonder stop: begin een nieuwe cloudsessie op de branch van de ronde, met de hervatprompt van hoofdstuk 11.2. |

## Bijlage 2: zo test en meet de gebruiker (niet verplicht)

| # | Handeling | Wanneer |
| --- | --- | --- |
| 1 | **Test de .msi van de vorige ronde.** Installeer haar. Maak één doos met de nieuwe functies van die ronde. Exporteer de PDF. Schrijf op wat niet klopt, met de naam van de kaart en de handeling. Geef de lijst in de sessie. Een fout krijgt een nummer U-… en wordt hersteld in stap G van de lopende ronde. | Vóór de start of bij STOP 1 |
| 2 | **`npm test` op de pc** (O4). Gedaan (13 december 2026): 36,06 s op `main` (`16c24b0`). Eén tijdtest was rood in de volle run en groen alleen (O9). Herhaal de meting na ronde 0.9.1 en 0.9.5: `git switch main`, `git pull`, `npm ci`, `npm test`. | Na 0.9.1 en na 0.9.5 |
| 3 | **De tekens.** Beslis over elk nieuw teken met de schetsen in `docs/0.9.x/schets/` (W17). | Bij STOP 1 |
