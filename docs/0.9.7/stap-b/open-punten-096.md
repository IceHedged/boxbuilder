# Open punten van 0.9.6, ingedeeld in M, T, L en "al dicht"

**Datum:** 25 december 2026.
**Stap B van ronde 0.9.6 (versie 0.9.7).** Deel (3) van stap B: plan 0.9.7, hoofdstuk 6 en 7.

Dit rapport is de volledige lijst van de open punten uit ronde 0.9.5 (versie 0.9.6), elk in precies één groep. De bron is de tabel "Open" van `docs/status/0.9.6-vormen.md` (regel 258–376), met de bestanden waar die tabel naar verwijst. Het is een voorstel voor STOP 1, geen besluit. Er is alleen gelezen: geen test, geen meting en geen build is gedraaid (er liep een snelheidsmeting). Of een punt nu nog bestaat, is alleen nagegaan waar een regel van de code bij het punt staat. De kolom "raakt" is uit de tekst van het punt afgeleid; het aantal referenties en matrixregels per herstel is **niet geteld**. De punten van 0.9.2 en 0.9.3 die alleen in `docs/status/0.9.4-vrije-vorm.md` staan, zijn niet per punt ingedeeld (zie 2.3 en 6); zij staan in `docs/0.9.7/stap-b/open-punten-ouder.md`.

**Nagekeken door een tweede lezer** (zelfde dag): zie hoofdstuk 7. De aantallen in hoofdstuk 3 en 5 zijn daarna bijgewerkt.

## 1. Leeswijzer

- **S:n** = `docs/status/0.9.6-vormen.md`, regel n. **RD:n** = `docs/Boxbuilder – bekleedregels kartonnage.md`, regel n. **PC:n** = `docs/0.9.6/paginacontrole.md`. **BL:n** = `docs/0.9.6/blinde-lezer.md`. **PC5:n** en **BL5:n** = dezelfde bestanden in `docs/0.9.5/`. **S5:n** = `docs/status/0.9.5-lades.md`. **S4:n** = `docs/status/0.9.4-vrije-vorm.md`.
- **Groep.** M = moet. T = als er tijd is. L = later. dicht = opgelost, gesloten, vervalt of "zo bedoeld" in de bron. **dicht (v)** = de bron zegt nog "open", maar het voorstel is sluiten; de gebruiker bevestigt.
- **Raakt.** OK = oude kaarten (de 19). MR = modulaire referenties en matrix. UI = alleen bediening of 3D. TE = alleen tests. DOC = alleen documenten.
- **Maat/stuklijst.** Verandert het herstel een maat of de stuklijst (karton of papier) van een bestaand ontwerp? "naam" = alleen een naam in de stuklijst verandert.
- **Mechanismen van T** (de vaste lijst):
  - T1 plaats van een getal, label of verwijslijn in een beeld
  - T2 namen en maten op het snijvel (smalle delen, het linnenblad)
  - T3 legenda en tekens
  - T4 "Nodig"
  - T5 detailvakken en de tekening van een vel (ook het getal in de kop)
  - T6 namen van delen en vellen
  - T7 "doorzichtig" en grijs (de kleur van het papier houden)
  - T8 zinnen van oude recepten (alleen tekst)
  - T9 beelden van oude recepten (stand, camera, lijm in beeld)
  - T10 Engelse woorden
  - T11 voorblad en snijoverzicht
  - T12 het teken "× n"
  - T13 opruimen in code en dekking van de matrix (geen uitvoer)

## 2. De lijst

### 2.1 Punten van vóór 0.9.6 (S:264–274, en O-091-1)

| Nr | Punt | Staat in 0.9.6 | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze |
|---|---|---|---|---|---|---|---|
| F10a, F11b | Nieuwe vormen. | gebouwd in de ronde (S:264) | dicht | – | – | nee | – |
| V276 | Het vel in "bak buiten bekleden" vouwt scheef als een korte wand ontbreekt; 9 matrixontwerpen in `BEKEND_090` (`tests/helpers/composities.ts:1604`). | open (S:265) | M | recept "bak buiten bekleden", wand ontbreekt; samen met O-096-35 | MR | **ja, waarschijnlijk**: het herstel in een romp (V605) gaf een ander vel, 676 × 94 in plaats van 803 × 94 (RD:3900). Alleen het beeld herstellen is niet onderzocht. **Niet bevestigd:** V276 zelf (RD:2499) noemt alleen het beeld ("scheef getekend"); `open-punten-ouder.md:54` zegt daarom "nee", `groep-m-papier.md:261` zegt "ja bij (a)". | akkoord voor het andere vel, of alleen het beeld |
| F-2 | De zin "Vouw de lange wand omhoog tegen de bak en wrijf aan (vel P1)": het papier gaat tegen de wand (PC:94). | open (S:265) | M | zin van hetzelfde recept | OK, MR | nee (een zin) | – |
| O-092-4 (a) | mat-007: een lade van 4 dik met een halve maan; de vouw legt het vel t/2 voorbij de hoek (`tests/helpers/composities.ts:1648–1649`; de regel van `BEKEND_092`: `:1653`, 12 × BC3 in 6 beelden). | open (S:266) | M | de vouw bij dik karton (`vouwreeks.ts`) | MR | nee (beeld); niet nagemeten | – |
| O-092-4 (b) | mat-034: in "klaar, open" schuift de lade in de wand van het deksel naast de doos (`tests/helpers/composities.ts:1647`; de regel van `BEKEND_092`: `:1652`, 1 × BC3 in beeld 31b). | open (S:266) | M | de stand in "klaar, open" | MR | nee (stand in een beeld) | – |
| O-091-1 | BC39: de maten x, y, l en b botsen in het snijbeeld van de inzet; 2 ontwerpen in `BEKEND_091` (`tests/helpers/composities.ts:1637`: svg-009 4 × BC39, svg-010 3 × BC39; `docs/status/0.9.1-svg.md:218`). **Staat niet in de tabel van 0.9.6**, wel in het plan (nodig voor HZ5n). | bekend, herstel later | M | T1 (plaats van maten) | MR | nee | – |
| O-094-13 | Het vel van een door-plateau na het omdraaien. | de tabel zegt "open" (S:267); **hersteld in 0.9.4, V438** (S4:524, RD:3586) | dicht | – | – | nee | – |
| O-094-14 | Steunen: de oranje omtrek van de hele wand leest als lijm op de buitenkant (S4:525; BL5:99). | open | T | T9 | OK, MR | nee | – |
| O-094-15 | Het bedvel van een plateau met drie lagen. | de tabel zegt "open" (S:267); **hersteld in 0.9.4, V439** (S4:526, RD:3587) | dicht | – | – | nee | – |
| O-094-17 (PH-094-1, -2, -3) | Gatmaten op 0,01; label PV1; "180°" over PG1. | hersteld (V442, V440, V441; S4:528) | dicht | – | – | nee | – |
| O-094-17 (PH-094-5, -6) | PV1 grijs na omdraaien; het gat zonder maat. | gesloten en "zo gelaten" (S4:528) | dicht | – | – | nee | – |
| O-094-17 (PH-094-4) | De labels PG1, PV1 en P11 onder elkaar; PG1 op de pijl. | open (S4:528) | T | T1 | OK, MR | nee | – |
| O-094-17 (PH-094-7) | "PG1" raakt een maatlijn op het vel. | open (S4:528) | T | T2 | OK, MR | nee | – |
| O-094-18 | De pijl van het vel loopt over het label "P11"; een verwijslijn eindigt bij het verkeerde label (S4:529). | open | T | T1 | OK, MR | nee | – |
| O-094-19 | Papiervellen met maten tot op 0,01 (84,85); "35,96 × 24" op het vel tegen "36 × 24" in Nodig (S4:530). | open | T | T5 | OK, MR | **onbekend**: het getal op het vel verandert; of de papierstuklijst meegaat, hangt af van de keuze | afronden op 0,5 op het vel: ja of nee |
| O-094-20 | Kleine punten in de code van 0.9.4 (S4:531). Eén deel klopt niet meer: `zoalsDoos` wordt gebruikt (`src/boxbuilder/kern/bekleding/vouwreeks.ts:524` en `:545`). | open; in 0.9.4 "later" | T | T13 | TE | nee | – |
| O-095-5 | LK-groep met een vierkante bodem: het binnenkruis een kwart gedraaid. | de tabel zegt "open" (S:268); **opgelost in 0.9.5, V490** (S5:419, RD:3697; `vouwreeks.ts:931`; test `tests/h27-095-herstel-g.zwaar.test.ts:14`, niet gedraaid) | dicht | – | – | nee | bevestigen (het plan zet het in M) |
| O-095-6 (a) | De hoekzin van de LF van de Ladekast en D2 zegt 3,5; het vel heeft t·√2 ≈ 2,8 (S5:420). | open | T | T8 | OK | nee (een getal in een zin) | – |
| O-095-6 (b) | De uitleg van de middendriehoeken bij elk ander onderdeel van soort plaat. | open | T | T8 | OK, MR | nee | – |
| O-095-6 (c) | `huitleg.skelet.lade` noemt de gleuf ook bij een knop. | open | T | T8 | OK, MR | nee | – |
| O-095-7 | Een los deksel ligt bij "klaar, open" in de baan van een lade rechts (oude ontwerpen van 086); in de nieuwe paden hersteld, V486 (S5:421). | open | M | de stand in "klaar, open" | MR | nee (stand in een beeld) | – |
| O-095-8 | Tijdgrenzen van StabApp vallen op een trage machine soms om. | gemeld; niet verruimd (S:271) | L | snelheid en wankele tests | TE | nee | de grens houden (G16) |
| O-095-9 | Een los cijfer 1 zonder cirkel is het vaknummer; het leest als een volgorde (BL5:93). | open | T | T1 | OK, MR | nee | "vak 1" |
| O-095-10 | "Lange wand" 116 en "Korte wand" 143 bij een losse bak die "breder dan lang" is (zo zegt BL5:94; PC5:98 zegt "dieper dan breed"). | open | T | T6 (met O-096-85, PH-095-12) | OK, MR | **naam** in de stuklijst | de naam volgt de lengte |
| O-095-11 | De lussen van een losse bak zijn grijs en hebben geen code (BL5:95). | open | T | T1 | OK, MR | nee | – |
| O-095-12 | De hoogte van een legplank (oude kaarten) staat niet in het beeld (BL5:96). | open; bij de ladeplank hersteld | T | T9 | OK | nee | – |
| O-095-13 | Lange aanwijslijnen kruisen het beeld en elkaar (BL5:97). | open | T | T1 | OK, MR | nee | – |
| O-095-14 | Het teken "meet na" zonder maat, bij de oude lades (BL5:98). | open; bij de frontplaat hersteld | T | T3 | OK, MR | nee | – |
| O-095-15 | De oude lades houden de snede zonder hoogte in de zin (BL5:161). | open | T | T8 | OK, MR | nee | – |
| O-095-16 | "Laat drogen onder gewicht" bij een front dat rechtop staat (BL5:113). | open | T | T8 (met PH-095-10) | OK, MR | nee | op de rug leggen, of klemmen |
| O-095-17 | Meer pijlen dan nummers; de lezer kent de regel niet (BL5:158). | open | T | T3 | OK, MR | nee | een nieuwe regel in de legenda (W17) |
| O-095-18 | De zigzaglijn staat niet in de legenda (BL5:159). | open | T | T3 | OK, MR | nee | een nieuwe regel in de legenda (W17) |
| O-095-19 | Hoe ver het lusje naar binnen gaat, staat niet in het beeld (BL5:160). | open | T | T8 | OK, MR | nee | – |
| O-095-20 | Kaal grijs front bij een LK-groep. | hersteld in stap H van 0.9.5 (BL5:162) | dicht | – | – | nee | – |
| O-095-21 | Bij een frontplaat rechts ligt de wachtende plaat verborgen achter de doos (BL5:164). | open | T | T9 | MR | nee | – |
| O-095-22 | `modulair-lade-032@klein` houdt het oude recept: de vierde wand in "Vouw alle omslagen", losse hoekjes (BL5:165). | open | T | T9 | MR | nee | kandidaat M (het beeld klopt niet) |
| O-095-23 | Bij de omslagen onder de bodem is de bodem niet te zien (BL5:268). | open | T | T7 | OK, MR | nee | – |
| O-095-24 | "Schaal 1:5" staat niet in de legenda (BL5:269). | open | T | T3 | OK, MR | nee | een nieuwe regel in de legenda (W17) |
| O-095-25 | De maat van de voet (54) loopt naast de zwevende plaat (BL5:270). | open | T | T1 | MR | nee | – |
| O-095-26 | Oude ontwerpen met een lade links of achter: het binnenpapier van de strook boven de opening ligt in de beelden op de buitenkant (BL5:271). | open | T | T9 | MR | nee (alleen het beeld, volgens de bron) | kandidaat M (het beeld legt een vel verkeerd) |
| O-095-27 | Ontbreekt een wand, dan blijft de rand van de bodem (2 hoog) in de opening van karton (BL5:272). | open | M | dubbel met O-096-52 | OK, MR | **ja** (een omslag aan het bodemvel of een vel erbij) | zie O-096-52 |
| O-095-28 | Nodig geeft één maat voor twee vellen die verschillen (BL5:273). | open | T | T4 (met PH-093-6) | OK, MR | nee | – |
| O-095-29 | Engels: "front plate" in vier oude teksten, "front panel" in de nieuwe (BL5:274; "front plate" staat nu op 6 regels van `src/i18n/en.json`: `:1523`, `:1660`, `:3196` en, uit 0.9.6, `:4069`, `:4072`, `:4083`; "front panel" op 24 regels). | open | T | T10 | OK, MR | nee | overal "front panel" |
| PH-095-3 | De overlap van 5 steekt 3 mm in de opening (PC5:75). | open; naar 0.9.7 (S:273) | M | papier rond een opening | MR | **ja** (het vel verandert) | de naad aan een hoek zonder opening, of de overlap t breed |
| PH-095-4 | Het bodemvel ligt bij een volle opening met een strook erboven niet 1 binnen de rand (PC5:76). | open | M | papier rond een opening | MR | **ja** (het vel wordt t korter) | de regel van V508 ook hier |
| PH-095-6 | De zijomslag van 15 is breder dan de stijl van 8 of 10 (PC5:78). | open | M | papier rond een opening | MR; BK1 is gedeeld met oude ontwerpen | **ja** (het vel verandert) | de omslag zo breed als de stijl |
| PH-095-1 | Het vel van een losse bak met een duimuitsparing ligt in een oud ontwerp ondersteboven of schuin (PC5:96). | open | T | T9 | OK, MR | nee | kandidaat M (het beeld klopt niet) |
| PH-095-2 | Mes, schaar, knop, lussen en lusje ontbreken bij Nodig (PC5:97). | open | T | T4 | OK, MR | nee | – |
| PH-095-5 | De flap van 8 van een steun staat in de open ladeopening, in de weg van de lade (PC5:77). | open | T | papier rond een opening | OK, MR | **ja** bij "flap weglaten" (de vorm van het vel) | kandidaat M (klopt niet in het echt); het plan zet het in T |
| PH-095-7 | De lijm bij "ladeplank plaatsen" is niet in beeld (PC5:79). | open | T | T9 (met O-094-14) | OK, MR | nee | – |
| PH-095-8 | De hoeken staan op het vel van de frontplaat als snijlijn; het beeld knipt ze na het plakken (PC5:80; PC:93). | open | T | T5 | OK, MR | nee (een lijn op het vel) | op het vel "na het plakken knippen", of vooraf snijden |
| PH-095-9 | De buitenmaat 154 telt de frontplaat niet mee (PC5:81). | open | T | T11 | MR | nee | geen wijziging, of "+ frontplaat 3" op het voorblad |
| PH-095-10 | Het front droogt "onder gewicht", maar staat rechtop (PC5:82). | open | T | T8 (met O-095-16) | MR | nee | – |
| PH-095-11 | Bij een laag bakje heet de laatste ronde "Vouw de lange zijden om" (PC5:83). | open | T | T8 | OK, MR | nee | – |
| PH-095-12 | "Lange wand" en "Korte wand" verwisseld (PC5:98). | open | T | T6 (met O-095-10) | OK, MR | **naam** | zie O-096-85 |
| PH-095-13 | De maten van een halve maan liggen op het snijvel over de code (PC5:99). | open | T | T2 | OK, MR | nee | – |
| PH-095-14 | In het detail van een driehoek staat het punt niet onder de top (PC5:100). | open | T | T5 | OK, MR | nee | – |
| PH-095-15 | "Zet de knop vast" zegt niet hoe (PC5:101). | open | T | T8 | OK, MR | nee | – |
| PH-095-16 | De lijm op de flappen van schotten en steunen heeft geen zin of beeld (PC5:102). | open | T | T9 (met O-094-14) | OK, MR | nee | – |
| PH-095-17 | Zes tot acht grijze wanden; de blauwe rand verdwijnt (PC5:103). | open | T | T7 | OK, MR | nee | – |
| PH-095-18 | De lussen van een losse bak steken door het dichte deksel (PC5:104). | open | M | dubbel met O-096-38 (antwoord 10a) | OK, MR | nee | – |
| PH-095-19 | De bak zweeft boven het bodemvel bij het insnijden van de boog (PC5:105). | open | T | T9 | OK, MR | nee | – |
| PH-095-20 | Het vel van de kast is weg uit de spleten (PC5:106). | open | T | T7 | OK, MR | nee | – |
| PH-095-21 | Een interne naam op twee vellen: "steunen.bak.1.1 – Schotpapier ST1a" (PC5:86). | open | T | T6 | OK, MR | **naam** van een vel | – |
| PH-095-22 (17 rijen) | De kleine punten van PC5:120–140. Per rij: 6 × T9 of T8 "deze ronde" (p. 9, 10, 31, 33, 40; 21a "van welke rand"), 2 × T11/T6 (de dikte 3 op het voorblad; de code LG1 op het vel), 9 × "waarschijnlijk oud" (T1, T5 of T2). Niet elk nagemeten, ook niet door de schrijver van PC5. | open | T | T8, T9, T5 (per kaart, in C2) | OK, MR | nee, behalve "stroken van 0,5 mm" (p. 38, 39, 46): dat is O-096-87 (L) | – |

### 2.2 Punten van 0.9.6 (S:275–376)

| Nr | Punt | Staat in 0.9.6 | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze |
|---|---|---|---|---|---|---|---|
| O-096-1 | Vijf fouten in de documenten. | hersteld in stap C (S:275) | dicht | – | – | nee | – |
| O-096-2 | Een eigen module plaatsen kan de sleutels van papier per vlak laten verschuiven. | open (S:276) | L | een eigen module met papier is een nieuwe functie | UI | nee | – |
| O-096-3 | De gekochte koffersluiting. | niet gebouwd; later (S:277) | L | nieuwe functie | – | nee | – |
| O-096-4 | Een reeks lades die niet op niveau 1 begint, botst: de bovenplaat ligt in de opening (S:278). | open; niet nagemeten in stap B: **niet bevestigd** dat het nu nog botst | M (voorstel van dit rapport) | een botsing; het plan noemt het punt in geen groep; de overdracht zet het bij "3D, botsing en bediening" | MR, UI | nee bij "weigeren met een reden"; onbekend bij "de bouw herstellen" | (a) het gereedschap weigert het en een bestand krijgt een melding; (b) naar L |
| O-096-5 | LV1 op een rand vanaf 10 lades. | hersteld in stap E (S:279) | dicht | – | – | nee | – |
| O-096-6 | De gum op een reeks lades. | gedaan, V580 (S:280) | dicht | – | – | nee | – |
| O-096-7 | Twee teksten bij een weigering. | gedaan, V578 (S:281) | dicht | – | – | nee | – |
| O-096-8 | Greep en Knop zonder doel. | gedaan, V578 (S:282) | dicht | – | – | nee | – |
| O-096-9 | De tekst bij Vakken op een cel zonder niveaus. | gedaan, V578 (S:283) | dicht | – | – | nee | – |
| O-096-10 | De tekst boven in `CHANGELOG.md`. | gedaan in stap I (S:284) | dicht | – | – | nee | – |
| O-096-11 | Dubbel met O-096-7, -8, -9. | vervalt (S:285) | dicht | – | – | nee | – |
| O-096-12 | Een knop op een deurtje botst in een lage doos van de zwenkniveaus; KB5 meldt het. | open; later (S:286) | L | de melding bestaat; weigeren is een nieuwe regel | UI | nee | – |
| O-096-13 | 3D, niet per romp nagekeken: de editor van de uitsnedes, de greep van een venster, de rand van een deurtje, het torendeksel. | open (S:287) | L | 3D | UI | nee | – |
| O-096-14 | De chip Handleiding meldt fouten bij de nieuwe basissen. | hersteld in stap E (S:288) | dicht | – | – | nee | – |
| O-096-15 | Een klik op de buitenkant van een wand kiest geen cel. | open; zo bedoeld (S:289) | dicht | – | – | nee | – |
| O-096-16 | Een losse bak tegen de wand van de zwenkdoos. | opgelost, V630 (S:290) | dicht | – | – | nee | – |
| O-096-17 | 3D: "Half open" zonder fasen; gaten van splitpennen niet getekend. Het testontwerp geeft `magneet-tussen` (38 < 40), niet onderzocht. | open; zo bedoeld (S:291); de melding `magneet-tussen` is **niet nagegaan** | dicht | – | – | nee | – |
| O-096-18 | De optiezone van Klep en Lade past niet op 1280 breed; zij schuift sinds V580. | open (S:292) | L | bediening | UI | nee | – |
| O-096-19 | BC22 en BC10 bij voetjes en etiketvak. | hersteld in stap E (S:293) | dicht | – | – | nee | – |
| O-096-20 | Straal heeft geen doel; het etiketvak is niet te slepen. | open (S:294) | L | bediening | UI | nee | – |
| O-096-21 | Een cel die weigert, wordt niet rood; de plaats van het venster Eigen modules. | open (S:295) | L | bediening | UI | nee | – |
| O-096-22 | De lijst Eigen modules: geen zoekveld, volgorde of plaatje. | open; later (S:296) | L | nieuwe functie (plan, hoofdstuk 6) | UI | nee | – |
| O-096-23 | `modules.json` lezen en schrijven is nooit in de .msi getest. | na te kijken (S:297) | M | geen code: een controle door de gebruiker (plan 8.2, handeling 3; plan:204). Past niet bij de regel van M in hoofdstuk 6 van het plan; staat hier omdat de release erop wacht | UI | nee | – |
| O-096-24 | Namen van kartondelen met de letters van een romp in de PDF. | hersteld in stap E (S:298) | dicht | – | – | nee | – |
| O-096-25 | Rest: "Dm 30 met een lade onderin noemt de verkeerde oorzaak"; de teksten van twee labels. | grotendeels hersteld; rest open (S:299) | L | bediening | UI | nee | – |
| O-096-26 | De melding `niet-bereikbaar`. | gebouwd, V621 (S:300) | dicht | – | – | nee | – |
| O-096-27 | 3D van etiketvak en vulling; remedie; tip. | hersteld, V581, V582 (S:301) | dicht | – | – | nee | – |
| O-096-28 | De grens naar boven van hb. | beantwoord; blijft (S:302) | dicht | – | – | nee | – |
| O-096-29 | Esc en de gum bij één romp. | beantwoord: zo laten (S:303) | dicht | – | – | nee | – |
| O-096-30 | Niet gedaan of niet gekeurd: tussenstanden met KB5, het deksel van de toren buiten beeld, afgekapte labels, teksten zonder de grens 32. | open (S:304) | L | bediening en 3D | UI | nee | – |
| O-096-31 | De uitslag van het buitenvel van een bak met een opening over een hele wand houdt een driehoekje snijafval (S:305; V594, RD:3889). | open; antwoord 8a | M | de uitslag bij een wand die opening is | OK, MR | **ja** (de vorm van het vel; de kleinste maat: onbekend) | akkoord voor de andere uitslag |
| O-096-32 | De oude Bakkentoren: "Lijm bak 2 in helft B" in de stap "Schotten in bak 2 plaatsen" (S:306). | open; antwoord 8a | M | zin; vervalt mogelijk door het omzetten (OZ1) | OK | nee | – |
| O-096-33 | Een zin noemt "CT1a en CT1b", de tekening toont CT1 (S:307; PC:88). | open | T | T6 | OK, MR | nee | – |
| O-096-34 | De nieuwe tekens van ZN4. | opgelost, V624 (S:308) | dicht | – | – | nee | – |
| O-096-35 | Een oude modulaire doos met één lade over een hele zijwand: de strook vouwt schuin en het vel heeft een baan over de open kant (S:309). | open; antwoord 8a | M | samen met V276 | MR | **ja**: in een romp werd het vel 676 × 94 in plaats van 803 × 94 (V605, RD:3900) | akkoord voor het andere vel |
| O-096-36 | De regel "… is één snee" loopt door tot de paginarand (S:310). | open | T | T5 (het controleblok breekt niet af) | OK, MR | nee | – |
| O-096-37 | 3D: een losse inzet door de rand van een open zwenkbak. | opgelost, V630; rest is O-096-64 (S:311) | dicht | – | – | nee | – |
| O-096-38 | De lussen van een losse bak gaan in "Deksel passen" en "Klaar" recht door het deksel (S:312). `lusPlat` bestaat alleen in 3D (`src/boxbuilder/drie-d/lus.ts:14`). | open; antwoord 10a | M | de lus plat in het beeld "dicht" | OK, MR | nee | – |
| O-096-39 | BC2c rood in een toren met dak. | opgelost, V620 (S:313) | dicht | – | – | nee | – |
| O-096-40 | De kleur van de bovenplaat. | opgelost, V628 (S:314) | dicht | – | – | nee | – |
| O-096-41 | De Ladetoren rekent dicht onder 1500 ms. | open; de pc van de gebruiker beslist (S:315) | L | snelheid; wordt in stap F toch gemeten | TE | nee | de grens houden |
| O-096-42 | Ongeveer dertig oude tests duren langer dan 1 s; `npm test` 113 s tegen RS3 100 s. | open (S:316) | L | snelheid | TE | nee | de grenzen houden |
| O-096-43 | Playwright `snelheid`: "alles exporteren (lotus) < 5 s" rood op deze machine. | open (S:317) | L | snelheid | TE | nee | de grens houden |
| O-096-44 | De snede voor een lus: S5 zegt lusbreedte + 1 = 7 (RD:1315), BV3 zegt een gleuf van 6 + 1 (RD:1918); de handleiding zegt 6. In de code is `snedeLengte: lusBreedte + 1` (`src/boxbuilder/kern/bouwstenen/sluiting.ts:61`) en `LUSJE.breedte` 6 (`kern/bouwstenen/lade.ts:57`): dat is de breedte van het band, niet de snede. **Waar de 6 vandaan komt (nagekeken):** de zin "Snijd {n} sneden van {l} mm" krijgt `l: g(s.lus.breedte)`, dus 6 (`src/boxbuilder/kern/instructie/overig.ts:296`); `snedeLengte` wordt in `src` nergens gelezen (alleen `sluiting.ts:61` en het type `templates/type.ts:51`). Bij het lusje is `l` de lengte van de getekende snede (`overig.ts:551`); waar die 6 wordt gezet, is niet tot op de regel nagegaan. De uitleg zegt al 7 (`src/i18n/nl.json:370`, `:1500`). | open; antwoord 9a | M | de maat van de snede in zin en beeld | OK, MR | **ja**: een maat in de handleiding (6 → 7). De kartondelen en het band (6 breed) niet. Of de snede ook op het snijvel staat: niet nagegaan. | al besloten (9a); het akkoord bij STOP 1 dekt de maat |
| O-096-45 | In oude dozen met een deurtje of klep staat de strook linnen zichtbaar boven het papier (S:319). | open; antwoord 8a | M | linnen onder het papier (V618, RD:3913) | OK, MR | nee | – |
| O-096-46 | De oude Bakkentoren met dak: het binnenvel van DD ligt met de lijmkant van het karton af (S:320). | open; antwoord 8a | M | beeld; vervalt mogelijk door het omzetten (V622 geldt in de toren) | OK | nee (de vellen kloppen) | – |
| O-096-47 | De 9,5 van een lade onderin met een knop. | opgelost, V628 (S:321) | dicht | – | – | nee | – |
| O-096-48 | De uitleg van een stap staat in de app, maar bij geen enkele doos in de PDF (S:322). | open; antwoord 8a | M | de uitleg in de PDF | OK, MR | nee; de PDF krijgt meer tekst, mogelijk meer pagina's | (a) de uitleg onder de beelden; (b) alleen de maten in de zinnen, zoals in de ladetoren |
| O-096-49 | Geen "× n" bij "papier in de boog insnijden" en "flappen omvouwen" (`src/boxbuilder/kern/instructie/opening.ts:183`). | open; antwoord 8a | M | T12 | OK, MR | nee | – |
| O-096-50 | Elke lage lade met een lusje: het binnenpapier gaat maar 7 mm tegen de wand op en dekt de lijmeinden niet (S:324). | open; antwoord 8a | M | het binnenvel van een lage lade | OK, MR | **ja** (de maat van het binnenvel) | hoe hoog het papier tegen de wand komt |
| O-096-51 | "Nodig" van de stap met het lusje noemt het lusje en het mes niet; de snede van 6 (S:325). | open; antwoord 8a | M | T4; de snede met O-096-44 | OK, MR | nee voor Nodig; de snede: zie O-096-44 | – |
| O-096-52 | Is de voorwand helemaal open, dan bekleedt geen vel de voorrand van bodem A (S:326). | open; antwoord 8a | M | papier rond een opening (met O-095-27) | OK, MR | **ja** (een vel erbij, of een omslag aan een vel) | een nieuw vel of een omslag |
| O-096-53 | Een gewone doos met een lade met een halve maan: vel P4 ligt een kwart gedraaid, P5 valt niet op zijn doel (S:327; herstel in rompen: `kern/instructie/bekleden/index.ts:589`, `:1623`). | ladetoren hersteld; gewone doos open; antwoord 8a | M | beeld van "lade buiten bekleden" met een boog | OK, MR | nee (de maten van de vellen kloppen) | – |
| O-096-54 | De spleet boven een lade. | deels opgelost, V629; de rest gesloten bij STOP 3 (S:328) | dicht | – | – | nee | – |
| O-096-55 | De middenklep (D7): 3 mm karton blijft kaal op de achterwand B1 (S:329). | open; antwoord 8a | M | het binnenvel over het linnen (V625, RD:3920) | OK (D7) | **ja**: in de ladetoren werd de arm Hi − 2 in plaats van Hi − o + 2 (RD:3920) | akkoord voor het andere binnenvel van D7 |
| O-096-56 | Een lade met een halve maan: de randen van het front zijn in 3D en "Klaar" grijs (S:330; herstel in rompen: `kern/modulair/maanrand.ts:18`). | open; antwoord 8a | M | de kleur van een bekleed vlak | OK, MR | nee | – |
| O-096-57 | Het schuifdeksel boven een lade. | gesloten bij STOP 3 (S:331) | dicht | – | – | nee | – |
| O-096-58 | De klep met een knop houdt 1,7. | gesloten bij STOP 3 (S:332) | dicht | – | – | nee | – |
| O-096-59 | De knop is geen stille standaard. | gesloten bij STOP 3 (S:333) | dicht | – | – | nee | – |
| O-096-60 | Een klep of dekseltje recht boven een lade is niet te kiezen. | gesloten bij STOP 3 (S:334). Het plan noemt het nog onder L. | dicht | – | – | nee | – |
| O-096-61 | Een klep die tegen een wand stoot. | opgelost, V633 (S:335) | dicht | – | – | nee | – |
| O-096-62 | Referenties na V627–V630. | opgelost (S:336) | dicht | – | – | nee | – |
| O-096-63 (1) | De bovenplaat: één vel buitenpapier. | bevestigd bij STOP 3 (S:337, S:1034) | dicht | – | – | nee | – |
| O-096-63 (2) | Een bestand van 0.9.6 heeft voor `ladebovenplaat` nog geen opgeslagen papier; er is geen omzetting. | open, gemeld (S:337) | dicht (v) | 0.9.6 wordt niet uitgebracht (EK1); zo'n bestand bestaat alleen bij de tester | – | nee | sluiten, of toch een omzetting |
| O-096-63 (3) | GV5 rekent met het aantal van het vlak van de stap (preciezer, niet ruimer). | open, gemeld | dicht (v) | hoort bij V628, akkoord bij STOP 3 (S:1031) | – | nee | sluiten |
| O-096-63 (4) | In de ladetoren kan geen etiketvak meer. | open, gemeld | dicht (v) | gevolg van V627 (antwoord 2b) | – | nee | sluiten |
| O-096-63 (5) | In de matrix vervalt het paar "etiketvak op een frontplaat" met de ladetoren. | open, gemeld | dicht (v) | gevolg van V627; zie ook O-096-69 (2) | TE | nee | sluiten |
| O-096-63 (6) | Het losse dekseltje ligt achter 1,8 van de wand (was 1,5). | open, gemeld | dicht (v) | gevolg van V629; alleen de ladetoren van 0.9.6 | – | nee (geen bestand van vóór 0.9.6) | sluiten |
| O-096-64 | 3D, "Uit elkaar": een losse bak gaat recht omhoog door de rand van de open zwenkbak (S:338). | open | L | 3D | UI | nee | – |
| O-096-65 | Een cel met vakken onder een dek. | opgelost voor meer rompen, V634; de rest is O-096-71 (S:339) | dicht | – | – | nee | – |
| O-096-66 | Niet gezien of niet gedraaid. | opgelost, op de chip Greep na; die kan niet (O-096-60) (S:340). De tabel houdt de rij op "0.9.7" | dicht | – | – | nee | – |
| O-096-67 | Een klep met een knop en het scharnier links of rechts boven een lade: de deksteun staat in de lade (INV1, INV5). Alleen in een bestand dat met de hand is gemaakt (S:341). | open | L | hoort bij O-096-60 (gesloten) | – | nee | – |
| O-096-68 | Een inzet gaat bij "Uit elkaar" door de baan van een lade; KB5 telt geen papier (S:342). | open | L | 3D; KB5 uitbreiden raakt elke doos met fasen | UI | nee | KB5 ook papier laten tellen: later |
| O-096-69 (1) | "Nodig" bij "Ladeplanken bekleden". | opgelost, V635 (S:343) | dicht | – | – | nee | – |
| O-096-69 (2) | Geen rij van de reeks van de rompen gebruikt nog "etiketvak op een frontplaat". | open | T | T13 (dekking van de matrix; in stap F) | TE | nee | – |
| O-096-70 | Een smalle klep (minder dan 50 breed), scharnier voor of achter: de scharniersteun staat in het beeld op haar rand, 8 × BC31. Ook in een gewone doos (S:344). | open | M | beeld van "klep plaatsen" | OK, MR | nee | (a) de steun in dat beeld plat leggen; (b) een melding "klep te smal" |
| O-096-71 | Een gewone doos: een dek op het bovenste niveau van een vak onder het dek van zijn cel; twee dekken op dezelfde hoogte (INV1). Het gereedschap staat het toe (S:345). De weigering bestaat voor meer rompen (`src/boxbuilder/kern/modulair/dek-onder-dek.ts`). | open | M | een botsing in de bouw | MR, UI | **nee bij (a)**; **ja bij (b)** | (a) dezelfde weigering `vakOnderDek`, met een melding voor een bestand; (b) de bouw herstellen: de eigen ruimte stopt onder haar dek |
| O-096-72 | Het vel van een arm van de zwenkdoos is op 8,5 van de hoek geknipt; N10 zegt 9,5 (S:346). | open; een regel | M | de hoekmarge van een vel | MR (alleen de zwenkdoos, nieuw in 0.9.6) | **ja bij (a)**: de knip in het vel; geen bestand van vóór 0.9.6 | (a) N10 volgen; (b) de uitzondering in ZN2 noemen |
| O-096-73 | "Druk de scharniersteun tegen de wand": de steun is niet te onderscheiden (S:347; BL:121). | open | T | T9 | OK, MR | nee | – |
| O-096-74 | De beelden van de bakkentoren in de toren: zes punten (S:348; BL:122). | open | T | T9 | OK, MR | nee | – |
| O-096-75 | De strook om een losse romp; de frontplaat passen (S:349). | open | T | T9 | OK, MR | nee | – |
| O-096-76 | Ladeplanken op de mal: de pijl, één code op meer platen, het aantal mallen (S:350). | open | T | T9 | OK, MR | nee | – |
| O-096-77 | De open punten van de lezer van 0.9.5 gelden ook in de nieuwe vormen (S:351). | open | T | dubbel: T1 (O-095-9, -11, -13), T3 (O-095-14, -17), T8 (O-095-16) | OK, MR | nee | – |
| O-096-78 | "Nodig", snijvellen en legenda: onderdelen onder "Hulpmiddelen"; "Gaten aftekenen en prikken" zonder delen; de legenda toont lijnen die niet voorkomen (S:352). | open | T | T4, met een deel T3 en T2 | OK, MR | nee | – |
| O-096-79 | Het middendeel kantelen: de draaipijl van 90° toont as en kant niet (S:353). | open | T | T3 | OK, MR | nee | een nieuw teken voor 90° (W17) |
| O-096-80 | Het vel op een korte wand NC: de romp staat ervoor (S:354). | open; een keuze | T | T9 | MR (ladetoren) | nee | (a) de romp opengeklapt tekenen; (b) het middendeel eerder bekleden |
| O-096-81 | "Armen op de doos": op welke wand komen de armen bij de hoek (S:355). | open | T | T9 | MR (zwenkdoos) | nee | (a) de camera recht op de wand; (b) één paar armen per beeld |
| O-096-82 | Een getal staat tot 14 mm van zijn maatlijn, zonder verwijslijn (S:356). | open | T | T1 | OK, MR | nee | – |
| O-096-83 (1) | "Vouw de lange zijden om" van het vel om een arm: flappen, geesten en pijlen over elkaar (S:357). | open | T | T9 (het recept van de plaat) | OK, MR | nee | – |
| O-096-83 (2) | De klep met haar steun bij "vulling op de plaat": de plaat lijkt te zweven (S:357). | open | T | T9 | OK, MR | nee | – |
| O-096-84 | Het blad met het linnen van de ladetoren is niet af te lezen (S:358; PC:65). | open; een keuze | T | T2 | OK, MR | nee | (a) de tekening afbreken na het laatste deel en groter tekenen; (b) per strook een blad |
| O-096-85 | De namen van de wanden van de zwenkbak zijn omgekeerd aan hun maat (S:359; PC:66; de tekst: `src/i18n/nl.json:37`, `:318`, `:974`). | open | T | T6 | OK, MR | **naam** in de stuklijst van oude kaarten | de naam volgt de lengte, voor elke bak tegelijk: ja of nee |
| O-096-86 | Namen en maten op smalle kartondelen (S:360; PC:67). | open | T | T2 | OK, MR | nee | – |
| O-096-87 | De indeling van het grijsbord (S:361; PC:68). | open; een eigen ronde | L | een eigen ronde (plan, hoofdstuk 6) | OK, MR | onbekend (het aantal vellen kan veranderen) | – |
| O-096-88 | De detailvakken van een vel (S:362; PC:69). | open | T | T5 | OK, MR | nee | – |
| O-096-89 | Gelijke vellen en hun namen; "Binnenkruis kruis (1)" (`src/boxbuilder/kern/bekleding/uitslagen.ts:211`); 24 pagina's voor 3 tekeningen (S:363; PC:70). | open | T | T6; "kruis" in het Engels ook T10 | OK, MR | **naam** van vellen; het aantal pagina's | één pagina per soort vel met "× n": ja of nee |
| O-096-90 | Twee getallen voor hetzelfde vel: de kop rondt naar boven af (`afteken.deel`, `src/i18n/nl.json:126`), het controleblok niet (S:364; PC:71). | open | T | T5 | OK, MR | nee (de maat zelf blijft) | (a) "ten minste" in de kop; (b) de maat van het blok |
| O-096-91 | De stroken linnen heten in de stap anders dan op het vel (S:365; PC:72). | open | T | T4 | OK, MR | nee | de code van het vel in Nodig en in de zin |
| O-096-92 | Ladetoren, bouwstappen: zeven punten (PC:73). (4) is O-096-50; (6) is O-096-91; de rest met O-096-76, -79, -80. | open | T | T9, T8 | MR | nee | – |
| O-096-93 | Zwenkdoos, bouwstappen: zes punten (PC:74). (4) en (6) zijn het recept van de plaat. | open | T | T8, T9 | MR | nee | – |
| O-096-94 | Voorblad en snijoverzicht: de doos grijs; twee volgordes van de maat; de kolom "Loop" leeg (S:368; PC:75). | open | T | T11 | OK, MR | nee (de volgorde van een maat, niet de maat) | – |
| O-096-95 | Engels: V en B op de kubus; "body", "box" en "tray" door elkaar (S:369; PC:76). | open | T | T10 | OK, MR | nee | een lijst van vaste Engelse woorden |
| O-096-96 a | Ladetoren p. 8: de loep toont 10 + 1,2 + 10 bij een strook van 22; het label "NC L" over de strook (PC:104). | open | T | T1 | MR | nee | – |
| O-096-96 b | p. 19, 31, 36: een losse "1" zonder rondje (PC:105). | open | T | T1 (O-095-9) | OK, MR | nee | – |
| O-096-96 c | p. 21: 14k is grijs na blauw (PC:106). | open | T | T7 | OK, MR | nee | – |
| O-096-96 d | p. 22: veel labels en een loep over de tekening; geen eigen stap voor de pen aan het lipje (PC:107). | open | T | T1; de stap: T9 | MR | nee | – |
| O-096-96 e | p. 26: de planken gaan door de wand, zonder het teken "doorzichtig" (PC:108). | open | T | T7 | OK, MR | nee | – |
| O-096-96 f | p. 36: het label LV1 ligt dwars over lade 2 (PC:109). | open | T | T1 | MR | nee | – |
| O-096-96 g | p. 52–54: de maten 94 en 76 staan dubbel op de gedeelde snee (PC:110). | open | T | T2 | OK, MR | nee | – |
| O-096-96 h | p. 57, 66, 75–77, 100: een effen rechthoek zonder maat; de losse bodem vergroot op 1,7:1 (PC:111). | open | T | T5 | OK, MR | nee | – |
| O-096-96 i | p. 79, 89: veel wit op hoge beelden en snijplanpagina's (PC:112). | open | T | T5 | OK, MR | nee | – |
| O-096-96 j | Zwenkdoos: "× n" ontbreekt in stap 5, 8 en 10; 4c zegt "alle 8" met "× 2" (PC:113). | open | T | T12 (met O-096-49) | MR | nee | – |
| O-096-96 k | Zwenkdoos p. 3: een zwevend oog-teken en tekst tot in de voetzone (PC:114). | open | T | T3 | OK, MR | nee | – |
| O-096-96 l | Zwenkdoos p. 11, 14, 16, 17: kruisende verwijslijnen naar "ZA"; "doorsnede" over zijn kader (PC:115). | open | T | T1 | MR | nee | – |
| O-096-96 m | Zwenkdoos p. 20: de rest van 31 × 64,5 staat niet in de kop (PC:116). | open | L | hoort bij O-096-87 | OK, MR | nee | – |
| O-096-96 n | Zwenkdoos p. 25: streepjes dicht op elkaar op het snijvel (PC:117). | open | T | T2 | OK, MR | nee | – |
| O-096-96 o | Zwenkdoos p. 38, 39: de hoogte van de lip staat niet in de tekening; geen slot na P14 (PC:118). | open | T | T5 | OK, MR | nee | – |
| O-096-96 p | Elke doos met één romp: "vrije lengte lipje 46." zonder mm (`sluiting.regel`, `src/i18n/nl.json:292` en `en.json:292`). | open | T | T8 | OK, MR | nee | – |
| O-096-97 (a) | De titel van twee PDF's is de id van de matrix (PC:125). | open; gemeld | dicht (v) | zo heet het ontwerp in de test | DOC | nee | sluiten |
| O-096-97 (b) | Poppler meldt "Unknown character collection" bij elke pagina; tekst en beeld zijn goed (PC:126). | open; gemeld | L | PDF-letters; al zo in 0.9.5 | – | nee | – |
| O-096-97 (c) | De contactbladen tonen een reserveletter in plaats van Libron (PC:127). | open; gemeld | L | hulpmiddel van de controle | DOC | nee | – |
| O-096-97 (d) | "Zwenkdoos met splitpen 8" heeft geen PDF (PC:128). | open; gemeld | dicht (v) | stap H van 0.9.7 maakt de PDF's opnieuw | DOC | nee | sluiten |
| O-096-97 (e) | `docs/0.9.5/paginacontrole.md` noemt `@standaard`, de export maakt `@klein` (PC:129). | open; gemeld | dicht (v) | een fout in een document van een vorige ronde | DOC | nee | rechtzetten met een regel in het changelog, of zo laten |
| O-096-98 | Twee exports worden nergens gebruikt: `ladePlankenRompen` (`src/boxbuilder/kern/modulair/romp-bediening.ts:387`) en `vergeetModulesOpslag` (`src/boxbuilder/ui/modulesopslag.ts:152`). Een zoekopdracht in `src` en `tests` vindt alleen de declaratie. | open (S:372) | T | T13 | TE | nee | – |
| O-096-99 | De schermtest "MO5: de maatlijnen volgen camera en zoom" is wankel op een trage Windows-machine (S:373). | open | L | snelheid en wankele tests | TE | nee | uitzoeken; geen grens ruimer |
| – (S:374) | Een lade in de wand waar de zwenkbakken elkaar raken. | opgelost, V630 | dicht | – | – | nee | – |
| – (S:375) | Een klep onder de rand die naar een wand scharniert. | opgelost, V631, V633 | dicht | – | – | nee | – |
| – (S:376) | Meer dan twee zwenklagen. | open; later (antwoord 12a) | L | nieuwe functie | – | nee | – |

### 2.3 Toegevoegd bij het nakijken

**Punten zonder nummer, buiten de tabel "Open" (wel geteld in hoofdstuk 3).**

| Nr | Punt | Staat in 0.9.6 | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze |
|---|---|---|---|---|---|---|---|
| – (S:519, a) | `ModulesOpslag.laad()` gaf bij een leesfout de reden "geen versienummer of geen lijst". | "gemeld, niet hersteld" (S:519); de code geeft nu de reden `opslag` met `moduleOpslag` (`src/boxbuilder/ui/modulesopslag.ts:47–49`). Geen test gezocht: **niet bevestigd** | dicht (v) | – | UI | nee | sluiten |
| – (S:519, b) | Een eigen module uit een toestand die de gereedschappen niet meer toelaten (een magneet op een dek waar later vakken onder kwamen, en dergelijke) wordt geweigerd, ook in haar eigen cel. | "gemeld, niet hersteld" (S:519); geen rij in de tabel | L | bediening (eigen modules) | UI | nee | – |

**Punten van 0.9.2 en 0.9.3 die `docs/0.9.6/paginacontrole.md` "al open" noemt (PC:84–95) en die geen eigen rij in de tabel van 0.9.6 hebben.** Zij staan met een groep in `docs/0.9.7/stap-b/open-punten-ouder.md`; hier alleen de verwijzing, niet geteld.

| Nr | Punt | Waar in PC | Groep in open-punten-ouder.md |
|---|---|---|---|
| PH-093-3 | Het stapnummer van twee cijfers valt buiten het zwarte vak. | PC:84 | T (regel 105) |
| PH-092-4, -6 | "AantalDikteVel" staat aan elkaar; de kolom "Loop" is leeg (ook O-096-94). | PC:85 | T (regel 86) |
| PH-093-6 | "Nodig" geeft één maat voor vellen die verschillen (met O-095-28). | PC:86 | T (regel 108) |
| PH-092-8 | De zin noemt een code met volgnummer, het beeld zonder (met O-096-33). | PC:88 | L (regel 88); O-096-33 staat hier in T: **tegenstrijdig** |
| PH-092-7 | De code op een vouwlijn of in het teken voor de looprichting. | PC:95 | T (regel 87) |
| 4 rijen zonder nummer van `docs/0.9.5/paginacontrole.md:113–116` | 25,05 en 407,4 op het linnen; "Schaal 1:x" over de kaderlijn; "× 2" ontbreekt bij de halve maan; "Leg vel P17 op TB1". | – | regel 178 |

## 3. Aantal per groep

Geteld in de rijen van 2.1, 2.2 en de eerste tabel van 2.3 (een rij is één punt; PH-095-22 telt als één rij met 17 kleine punten). Nageteld met een opdracht op de kolom "Groep": 2.1 en 2.2 samen 193 rijen (M 31, T 88, L 23, dicht 43, dicht (v) 8); 2.3 voegt 1 × L en 1 × dicht (v) toe.

| Groep | Aantal rijen |
|---|---|
| M | 31 |
| T | 88 |
| L | 24 |
| dicht | 43 |
| dicht (v) | 9 |
| **Samen** | **195** |

Van de 88 rijen T zijn er 4 met "kandidaat M" (O-095-22, O-095-26, PH-095-1, PH-095-5). Per mechanisme van T (nageteld): T1 12, T2 6, T3 6, T4 4, T5 9, T6 6, T7 5, T8 12, T9 18, T10 2, T11 2, T12 1, T13 3, O-096-77 (dubbel) 1, PH-095-5 (geen T-mechanisme) 1; samen 88. Van de 31 rijen M zijn er 4 dubbel met een ander punt (F-2 met V276; O-095-27 met O-096-52; PH-095-18 met O-096-38; O-096-51 deels met O-096-44) en is er 1 geen code (O-096-23).

## 4. De mechanismen van T, in de voorgestelde volgorde

Wat het meeste oplevert eerst: een mechanisme dat veel punten sluit, in elke kaart zit en weinig keuzes vraagt.

| Volgorde | Mechanisme | Punten | Opmerking |
|---|---|---|---|
| 1 | **T1 plaats van een getal, label of verwijslijn** | O-096-82; O-095-9, -11, -13, -25; O-094-18; PH-094-4; O-096-96 a, b, d, f, l; (O-096-77 deels). Ook O-091-1 van groep M. | Eén herstel in de tekenlaag (HT3). Maakt `BEKEND_091` leeg als het ook de maten van het snijbeeld van de inzet oplost. |
| 2 | **T4 "Nodig"** | O-096-78, -91; PH-095-2; O-095-28. Ook O-096-51 van groep M. | Nodig afleiden uit de tekens en de onderdelen van de stap; een maat per vel. |
| 3 | **T2 namen en maten op het snijvel** | O-096-86, -84; PH-095-13; PH-094-7; O-096-96 g, n. | De naam en de maat naast een smal deel (V436). Eén keuze: O-096-84. |
| 4 | **T6 namen van delen en vellen** | O-096-85, O-095-10, PH-095-12; O-096-89; PH-095-21; O-096-33. | Verandert namen in de stuklijst: vraagt een akkoord bij STOP 1. |
| 5 | **T5 detailvakken en de tekening van een vel** | O-096-88, -90, -36; PH-095-14, -8; O-094-19; O-096-96 h, i, o. | Twee keuzes: O-096-90 en O-094-19. |
| 6 | **T3 legenda en tekens** | O-095-14, -17, -18, -24; O-096-79; O-096-96 k; (O-096-78 deels). | Nieuwe regels in de legenda en een teken voor 90°: pas na STOP 1 (W17). |
| 7 | **T7 "doorzichtig" en grijs** | PH-095-17, -20; O-095-23; O-096-96 c, e. | PC5 noemde dit "een eigen ronde". Ten hoogste drie pogingen (W10). |
| 8 | **T12 het teken "× n"** | O-096-96 j. Ook O-096-49 van groep M. | Klein; gaat mee met O-096-49. |
| 9 | **T8 zinnen van oude recepten** | O-095-6 (a), (b), (c); O-095-15, -16, -19; PH-095-10, -11, -15; O-096-96 p; O-096-93 deels. | Alleen tekst in nl en en; elke zin verandert een snapshot. |
| 10 | **T9 beelden van oude recepten** | O-094-14, PH-095-7, -16; O-095-12, -21, -22, -26; PH-095-1, -19; O-096-73, -74, -75, -76, -80, -81, -83 (1), (2); O-096-92; PH-095-22. | Het meeste werk per punt. Hoort bij C2 (`herzien` per kaart). Twee keuzes: O-096-80, -81. |
| 11 | **T11 voorblad en snijoverzicht** | O-096-94; PH-095-9. | – |
| 12 | **T10 Engelse woorden** | O-096-95; O-095-29; "kruis" in O-096-89. | Eerst de lijst van vaste woorden van de gebruiker. |
| 13 | **T13 opruimen en dekking van de matrix** | O-096-98; O-094-20; O-096-69 (2). | Geen uitvoer; O-096-69 (2) in stap F. |
| – | papier rond een opening (geen T-mechanisme) | PH-095-5 | Verandert een vel: alleen met een akkoord; zie hoofdstuk 5. |

## 5. Punten van M die een maat of de stuklijst veranderen (akkoord bij STOP 1)

| Nr | Wat verandert | Bij welke ontwerpen | Bron |
|---|---|---|---|
| V276 met O-096-35 | Het buitenvel van een bak waarvan een wand helemaal ontbreekt: een strook om drie wanden. In een romp: 676 × 94 in plaats van 803 × 94. | modulaire dozen met één lade over een hele wand; de 9 ontwerpen van `BEKEND_090` | RD:3900; `tests/helpers/composities.ts:1604` |
| O-096-31 | De uitslag van het buitenvel bij een opening over een hele wand: geen driehoekje snijafval meer. | elke doos met zo'n opening | S:305; RD:3889 |
| O-096-44 (met O-096-51) | De snede voor een lus en voor een lusje: 7 mm in plaats van 6 in zin en beeld. Geen kartondeel en geen band verandert. | elke doos met pen en lus of met een lusje | RD:1315, RD:1918; `kern/bouwstenen/sluiting.ts:61` |
| O-096-50 | Het binnenvel van een lage lade met een lusje wordt hoger tegen de wand. | elke lage lade met een lusje, ook in een gewone doos | S:324 |
| O-096-52 met O-095-27 | Een vel of een omslag om de voorrand van bodem A als de voorwand helemaal open is. | dozen met lades als hele voorkant (LK1) | S:326; BL5:272 |
| O-096-55 | Het binnenvel op de achterwand B1 van de middenklep loopt over het linnen. | de kaart D7 | S:329; RD:3920 |
| PH-095-3 | De naad van de strook of de breedte van de overlap. | 5 ontwerpen met een opening aan de naad | PC5:75 |
| PH-095-4 | Het bodemvel wordt t korter bij een volle opening met een strook erboven. | `lade-004`, `-006`, `-009`, `-012`; lade-in-bak | PC5:76 |
| PH-095-6 | De zijomslag wordt zo breed als de stijl en begint boven de bodem. | 7 ontwerpen met twee openingen naast elkaar; BK1 is gedeeld met oude ontwerpen | PC5:78 |
| O-096-71 | Alleen bij keuze (b): de eigen ruimte stopt onder haar dek. Bij keuze (a), een weigering, verandert niets. | gewone dozen met vakken onder een dek | S:345 |
| O-096-72 | Alleen bij keuze (a): de knip in het vel van een arm gaat van 8,5 naar 9,5. | de zwenkdoos (nieuw in 0.9.6; geen ouder bestand) | S:346 |
| O-096-4 | Onbekend: alleen bij "de bouw herstellen". Bij "weigeren" verandert niets. | een reeks lades die niet op niveau 1 begint | S:278 |

De tabel heeft 12 regels met samen 14 rijen van M (V276 en O-096-35; O-096-52 en O-095-27). Volgens de bron verandert er iets bij 11 daarvan (bij V276 zelf niet bevestigd, zie de rij); bij O-096-71, -72 en -4 hangt het af van de keuze.

Geen maat en geen stuklijst, wel groep M (17 rijen): F-2, O-092-4 (a) en (b), O-091-1, O-095-7, PH-095-18, O-096-23, -32, -38, -45, -46, -48, -49, -51 (alleen "Nodig"; de snede hoort bij O-096-44), -53, -56, -70.

Buiten M, maar met een naam in de stuklijst of een vel dat verandert: O-096-85 met O-095-10 en PH-095-12 (de naam volgt de lengte), O-096-89 en PH-095-21 (namen van vellen), O-094-19 (afronden op het vel), PH-095-5 (een flap weglaten). De grens van de ronde staat dit alleen toe voor een punt van groep M met een akkoord. Voor deze vier is dus eerst een besluit nodig: naar M met akkoord, of laten liggen.

## 6. Wat niet klopt tussen de documenten, en wat niet is nagegaan

**Verschillen.**

1. De tabel van 0.9.6 zet O-095-5 op "open" (S:268). Het statusbestand van 0.9.5 zegt "opgelost in stap G (V490)" (S5:419), het regeldocument heeft V490 (RD:3697) en de code en een test bestaan. Het plan 0.9.7 zet O-095-5 in M.
2. De tabel van 0.9.6 noemt O-094-13 en O-094-15 als open (S:267). Beide zijn in 0.9.4 hersteld (V438, V439; S4:524, S4:526).
3. O-091-1 staat in het plan onder M, maar niet in de tabel "Open" van 0.9.6. De bron is `docs/status/0.9.1-svg.md:218`.
4. Het plan zet O-096-60 onder L ("een dek boven een lade in de ladetoren"). Het punt is bij STOP 3 gesloten (S:334, S:1032).
5. Het plan noemt K3 (schuine schotten) onder L. K3 staat niet in de tabel "Open".
6. Het plan zet de hele reeks "O-096-88 … -96" en "de andere PH-095" in T. Daarin zitten punten die iets in het echt raken (PH-095-5) en een punt dat het plan zelf onder L noemt (O-096-87 ligt buiten de reeks, maar O-096-96 m hoort erbij).
7. De overdracht (3.5) zegt bij antwoord 9a: "`LUSJE.breedte` is nu 6". Dat is de breedte van het band (`kern/bouwstenen/lade.ts:56–57`), niet de snede. Voor pen en lus rekent de code al met lusbreedte + 1 (`kern/bouwstenen/sluiting.ts:61`). De 6 in de zin van de sluiting komt uit `kern/instructie/overig.ts:296` (`s.lus.breedte`); `snedeLengte` (7) wordt in `src` niet gelezen. Het herstel van antwoord 9a is dus: de zin en het beeld de snedelengte geven, niet `LUSJE.breedte` veranderen (dan verandert het band in de stuklijst: `kern/modulair/module/lade.ts:323`, `kern/templates/index.ts:187`).
8. De overdracht (3.5) zegt dat `zoalsDoos` in O-094-20 wel wordt gebruikt. Dat klopt (`vouwreeks.ts:524`, `:545`).
9. De overdracht telt "113 rijen, 75 open, ongeveer 117 punten". De tabel heeft 113 rijen (S:264–376). Nageteld: 113 rijen, waarvan 75 met "0.9.7" of "0.9.6 (0.9.7)" in de laatste kolom (63 + 12). Dit rapport komt, met de gesplitste rijen en de twee rijen van 2.3, op 195 rijen, waarvan 143 in M, T of L.
10. **Dit rapport tegen het plan, groep M.** Vijf verschillen, niet drie: O-095-5 is dicht (het plan: M); O-096-4 en O-096-23 zijn erbij gezet (het plan noemt ze in geen groep); O-095-27 en PH-095-18 staan hier in M omdat zij dubbel zijn met O-096-52 en O-096-38 (het plan zet ze met "O-095-9 … -29" en "de andere PH-095" in T).
11. **De reeksen van het plan voor T bevatten punten die al dicht zijn:** O-094-13 en -15 (V438, V439; RD:3586, RD:3587), O-094-17 voor vijf van de zeven delen (S4:528) en O-095-20 (BL5:162).
12. **Het plan noemt deze open punten in geen enkele groep:** O-096-2, -4, -12, -13, -18, -20, -21, -23, -25, -30, -41, -42, -43, -63 (2)–(6), -64, -67, -68, -69 (2), -97, -98, -99 en O-095-8. De groep hier is dus een voorstel van dit rapport.
13. **De punten van bediening en 3D** (O-096-13, -18, -20, -21, -25, -30, -64, -67, -68) staan in de tabel van 0.9.6 op "0.9.7", en antwoord 5a van STOP 3 stuurt O-096-64 … -97 naar deze ronde (S:1035). Dit rapport stelt voor ze naar L te zetten. Dat is een keuze voor de gebruiker, geen gegeven.
14. **Dit rapport tegen `docs/0.9.7/stap-b/open-punten-ouder.md`** (dezelfde punten, een andere lezer): O-094-20 hier T, daar L (regel 124); O-095-8 hier L, daar T (regel 138); PH-095-17 en -20 hier T (T7), daar L (regel 174); PH-095-5 hier T met "kandidaat M", daar "M (voorstel)" (regel 164); V276 hier "maat: ja, waarschijnlijk", daar "nee" (regel 54); O-095-22 hier "maat: nee", daar "onbekend" (regel 150); O-096-33 hier T, PH-092-8 (hetzelfde punt) daar L (regel 88). De hoofdsessie moet per punt één groep kiezen.
15. Het statusbestand zegt bij twee punten van eigen modules "gemeld, niet hersteld" (S:519); zij hebben geen rij in de tabel "Open". Eén ervan lijkt in de code al anders (zie 2.3).

**Niet nagegaan.**

- Geen punt is opnieuw gemeten. "Bestaat nog" is alleen gezien waar een regel van de code bij het punt staat.
- Het aantal referenties en matrixregels dat een herstel raakt (de telling vooraf van de overdracht, 3.1).
- De open punten die alleen in `docs/status/0.9.4-vrije-vorm.md` op "0.9.6 (0.9.7)" staan en niet in de tabel van 0.9.6: O-092-8, O-092-9 met O-093-3, PH-092-1 … -13, O-093-14, O-093-16 (b), O-093-17 (PH-093-3, -4, -5, -6). PC noemt er enkele als "al open" (PC:84–95). Zij passen bij T1, T2, T4, T5 en T11, maar zijn niet per punt gelezen.
- De 17 rijen van PH-095-22 en de 7 en 6 deelpunten van O-096-92 en O-096-93 zijn niet elk in een eigen rij gezet.
- Of het herstel van V276 en O-096-35 kan zonder het vel te veranderen.
- Of O-096-32, -46 en -74 vervallen door het omzetten van de Bakkentoren (OZ1).

## 7. Nagekeken

Een tweede lezer heeft dit rapport nagekeken (25 december 2026). Alleen gelezen: geen test, geen meting, geen build.

**Wat is gecontroleerd (bevestigd, tenzij er iets bij staat).**

1. De tabel "Open" heeft 113 rijen (S:264–376); elke rij heeft hier ten minste één rij. Nagelopen met een opdracht: O-096-1 … -99, O-095-5 … -29 en PH-095-1 … -22 staan er alle.
2. De aantallen van hoofdstuk 3, met een opdracht op de kolom "Groep": 193 rijen in 2.1 en 2.2 (M 31, T 88, L 23, dicht 43, dicht (v) 8).
3. `BEKEND_090`: 9 ontwerpen, elk 1 × BC41 (`tests/helpers/composities.ts:1604–1614`). `BEKEND_091`: 2 ontwerpen (`:1637–1640`). `BEKEND_092`: 2 ontwerpen (`:1651–1654`).
4. V605: "676 × 94 in plaats van 803 × 94" (RD:3900). V594 (RD:3889), V618 (RD:3913), V625: de arm Hi − 2 in plaats van Hi − o + 2 (RD:3920).
5. S5: snedelengte = lusbreedte + 1 (RD:1315); BV3: gleuf (6 + 1) (RD:1918); `snedeLengte: lusBreedte + 1` (`src/boxbuilder/kern/bouwstenen/sluiting.ts:61`); `LUSJE = { breedte: 6, … }` (`kern/bouwstenen/lade.ts:57`).
6. O-095-5: "opgelost in stap G (V490)" (S5:419); V490 (RD:3697); de code (`kern/bekleding/vouwreeks.ts:931`); de test bestaat (`tests/h27-095-herstel-g.zwaar.test.ts:14`, niet gedraaid).
7. O-094-13 en -15: hersteld (S4:524, S4:526; RD:3586, RD:3587). O-094-17: vijf van de zeven delen dicht (S4:528).
8. `zoalsDoos` wordt gebruikt (`vouwreeks.ts:524`, `:545`).
9. `lusPlat` staat alleen in `src/boxbuilder/drie-d/lus.ts:14` en `drie-d/weergave.ts`.
10. `ladePlankenRompen` (`kern/modulair/romp-bediening.ts:387`) en `vergeetModulesOpslag` (`ui/modulesopslag.ts:152`): een zoekopdracht in `src` en `tests` vindt alleen de declaratie.
11. De teksten: `deel.B` (`src/i18n/nl.json:37`), `afteken.deel` (`:126`), `sluiting.regel` zonder "mm" (`:292`, `en.json:292`), `uitslag.deel.wandB` (`:318`), `deel.modulair.MB#` (`:974`); de naam "kruis (n)" (`kern/bekleding/uitslagen.ts:211`).
12. `boogPapierNaBekleden` (`kern/instructie/opening.ts:183`); `boogNaastFront` (`kern/instructie/bekleden/index.ts:589`, `:1623`), alleen bij een losse romp (`ladeBoog`, `:422`); `maanRanden` (`kern/modulair/maanrand.ts:18`), alleen bij rompen (`:12–15`).
13. De antwoorden van STOP 2 ("1a 2b 3a 4a 5b 6a 7b 8a 9a 10a 11a 12a", S:980) en STOP 3 ("Alles akkoord op a", S:1027–1036); de punten van antwoord 8a (S:990) zijn gelijk aan de lijst van het plan.
14. Plan 8.2, handeling 3 noemt O-096-23 (plan:204). N10: hm = 1,5 × t + 0,5 (RD:871).
15. De regelnummers van `docs/0.9.6/paginacontrole.md` (PC:65–76, 84–96, 104–119, 125–129), van `docs/0.9.6/blinde-lezer.md` (BL:121, 122), van `docs/0.9.5/blinde-lezer.md` (22 regels) en van `docs/0.9.5/paginacontrole.md` (21 regels en de 17 rijen van PH-095-22: 8 "deze ronde", 9 "oud").
16. De overdracht: 75 rijen op "0.9.7" of "0.9.6 (0.9.7)": nageteld, 63 + 12.

**Wat fout was en is hersteld.**

- O-092-4: de regels waren verwisseld. mat-034 staat op `composities.ts:1647`, mat-007 op `:1648–1649`.
- O-095-10: BL5:94 zegt "breder dan lang", niet "dieper dan breed" (dat is PC5:98).
- O-095-29: "front plate" staat op 6 regels van `en.json`, niet op 3.
- O-096-44 en verschil 7: de bron van de 6 was "niet nagegaan"; zij staat er nu (`kern/instructie/overig.ts:296`).
- Hoofdstuk 5: "12 punten" was 12 regels met 14 rijen; O-096-51 ontbrak in de lijst zonder maat (16 werd 17; 14 + 17 = 31).
- De samenvatting zei "M volgt het plan met drie verschillen": het zijn er vijf (verschil 10).
- Verschil 9: het totaal is 195 rijen, 143 in M, T of L.

**Wat is toegevoegd.**

- Paragraaf 2.3: twee punten zonder nummer uit S:519 (eigen modules), en de verwijzing naar de punten van 0.9.2 en 0.9.3 uit PC:84–95.
- De telling per mechanisme van T (hoofdstuk 3).
- De verschillen 10 tot en met 15 in hoofdstuk 6, waaronder de zeven punten waar dit rapport en `open-punten-ouder.md` een andere groep of een ander antwoord op "maat" geven.
- "Niet bevestigd" bij V276 (verandert het vel?), O-096-4 (botst het nog?), O-096-17 (`magneet-tussen`) en S:519 (a).

**Wat onzeker blijft.**

- De kolom "Raakt" en de kolom "Maat/stuklijst" zijn bij de T-punten uit de tekst afgeleid en niet in de code nagegaan. Niets is gemeten.
- Of V276 kan zonder een ander vel. Het regeldocument geeft alleen het voorbeeld van een romp (RD:3900).
- Of O-096-50, -52 en -55 een maat in de papierstuklijst van een oud bestand veranderen, staat alleen in de tekst van het punt; de formule is hier niet nagelezen (zie `groep-m-papier.md`).
- De groep van de punten van bediening en 3D (L of deze ronde) en van O-096-4 en O-096-23 (M of niet): een keuze van de gebruiker.
- De indeling van een T-punt in een mechanisme is een oordeel; bij O-095-11, O-095-19 en O-096-36 kan een ander mechanisme evengoed.
- De 17 rijen van PH-095-22 en de deelpunten van O-096-92 en -93 hebben nog geen eigen rij.
- De besluiten "gesloten met een reden" van de blinde lezer (G-9 en G-14, `docs/0.9.6/blinde-lezer.md:159`, `:231`) zijn niet opnieuw beoordeeld.
