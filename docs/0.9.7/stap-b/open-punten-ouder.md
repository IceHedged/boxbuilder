# Open punten van de oudere rondes (0.9.0 tot en met 0.9.5), in groepen M, T en L

25 december 2026. Stap B van ronde 0.9.6 (versie 0.9.7).

Dit rapport is de lijst van alle open punten uit de rondes vóór 0.9.6 die nog niet dicht zijn, elk gevolgd tot zijn laatste staat en in één groep gezet (plan 0.9.7, hoofdstuk 6; stap B (3)). Het is alleen gelezen: de statusbestanden, de verslagen van de blinde lezer en de paginacontrole, het regeldocument (met Grep) en een paar plaatsen in de code. **Niet nagegaan:** er is geen test gedraaid en niets gemeten (SD3), dus of een punt in de beelden van vandaag nog zo te zien is, is alleen voor enkele punten in de code nagekeken (staat erbij); de punten O-096-… zelf (de eigen punten van 0.9.6) staan hier alleen waar zij een ouder punt raken; de open punten van vóór 0.9.0 (0.8.x) zijn niet nagelopen, behalve V37, B-5 en D-5; de kleine punten onder PH-095-22 en de 14 bevindingen van O-091-2 zijn niet elk op de pagina nagekeken.

Afkortingen in de kolom "Raakt": **OK** = de 19 oude kaarten (hun beelden of vellen), **MR** = modulaire referenties en de matrix (laag 3 van de overdracht, 3.1), **B** = bediening, **T** = tests. De kolom "Maat/stuklijst" zegt of het herstel een maat of de stuklijst van een bestaand ontwerp verandert.

Groepen (plan 0.9.7, hoofdstuk 6): **M** = moet, **T** = als er tijd is, **L** = later, **dicht** = al dicht, met de bron.

## 1. De controle van de drie fouten uit de overdracht

| Bewering van de overdracht (`docs/status/0.9.7-overdracht.md:40-43`) | Uitkomst | Bron |
|---|---|---|
| (1) O-094-13 en O-094-15 zijn hersteld | **klopt.** V438 en V439, akkoord bij STOP R | `docs/status/0.9.4-vrije-vorm.md:524` en `:526`; regeldocument `:3586` en `:3587` |
| (1) van O-094-17 zijn alleen PH-094-4 en PH-094-7 open | **klopt.** PH-094-1 hersteld (V442), -2 (V440), -3 (V441), -5 gesloten, -6 zo gelaten | `docs/status/0.9.4-vrije-vorm.md:528` |
| (2) O-095-5 is hersteld | **klopt.** "opgelost in stap G (V490)" | `docs/status/0.9.5-lades.md:419`; regeldocument `:3697`. De tabel van 0.9.6 zegt nog "open" (`docs/status/0.9.6-vormen.md:268`) |
| (3) uitgevallen: O-092-8, O-092-9 met O-093-3, PH-092-1 … -13, O-093-14, O-093-16 (b), O-093-17 (PH-093-3 … -6), O-091-1 | **klopt.** Geen van deze nummers staat als rij in de tabel van 0.9.5 (`docs/status/0.9.5-lades.md:408-425`) of 0.9.6 (`docs/status/0.9.6-vormen.md:262-376`). In 0.9.6 komt van deze nummers alleen "PH-092 (detail)" voor, als verwijzing in O-096-88 (`:362`); O-096-87 (`:361`) noemt PH-094-1. PH-093-3 staat in `docs/status/0.9.6-vormen.md` nergens, wel in `docs/0.9.6/paginacontrole.md:84` (nagekeken; de eerste lezer schreef hier ten onrechte dat PH-093-3 in O-096-87/-88 staat) | `docs/status/0.9.4-vrije-vorm.md:466`, `:488-491`, `:494`, `:505`, `:507`, `:508` |

De oorzaak van (3): de tabel van 0.9.5 zegt "De open punten van de vorige rondes staan in `docs/status/0.9.4-vrije-vorm.md` ("Open"); die tabel blijft gelden" (`docs/status/0.9.5-lades.md:406`) en neemt alleen de punten over "die deze ronde raken". De tabel van 0.9.6 nam daarna alleen de tabel van 0.9.5 over (`docs/status/0.9.6-vormen.md:260`). Daardoor is **de hele tabel van 0.9.4 uitgevallen**, niet alleen de rijen met "0.9.6 (0.9.7)". Zie hoofdstuk 8 voor de volledige lijst; er zijn meer punten dan de overdracht noemt.

## 2. De vier lijsten "bekend" (HZ5n: zij moeten leeg)

Alle vier staan in `tests/helpers/composities.ts`. `proefNieuw` haalt de bekende bevindingen uit de lijst fouten en telt ze apart (`tests/helpers/composities.ts:1718-1742`). "Leeg" betekent hier: het gebrek herstellen, zodat de controle niets meer vindt. De controle zelf blijft (G16, G23).

| Lijst | Ontwerpen (precies) | Controle | Wat het punt inhoudt | Herstel dat al bestaat |
|---|---|---|---|---|
| `BEKEND_090` (`composities.ts:1604-1614`) | 9: `modulair-reeks086-018@klein`, `-025@standaard`, `-075@standaard`, `-119@standaard`, `-139@standaard`, `-155@standaard`, `-161@standaard`, `-181@standaard`, `-189@standaard`; elk `{ BC41: 1 }` | BC41 (VT2: een paneel vouwt zonder vouwlijn), alleen in een bekleedstap | **V276**: in "bak buiten bekleden" is het vel scheef getekend bij een bak met één vak en een lade over een hele korte wand (die wand ontbreekt). Al zo in 0.8.8 (`composities.ts:1596-1602`). **F-2** (met O-1 van 0.9.0) is de zin erbij: "Vouw de lange wand omhoog tegen de bak en wrijf aan (vel P1)" past niet bij een strook om staande hoeken (`docs/0.9.0/blinde-lezer.md:151`) | Voor een LK-groep: V474 (`composities.ts:1616-1628`, `HERSCHREVEN_095`). In een romp: V605 (O-096-35, `docs/status/0.9.6-vormen.md:309`). De oude doos met één romp niet |
| `BEKEND_091` (`composities.ts:1637-1640`) | 2: `modulair-svg-009@standaard` (beeld 10b, 4 bevindingen), `modulair-svg-010@standaard` (beeld 8b, 3) | BC39, alleen in dat ene beeld | **O-091-1** (V294): in het snijbeeld van de inzet (HS23/BC37; recept "uitsnede snijden", IZ9, V148) botsen de maten x, y, l en b bij sommige maten van de uitsnede; ook met een gewone rechthoek (svg-009) (`docs/status/0.9.1-svg.md:216`) | Geen. V437 heeft dezelfde ketting van maten in 0.9.4 al eens verlegd; l bleef toen zoals V368, "langs de achterkant gaf BC39 meer bevindingen in svg-009 en svg-010" (`docs/status/0.9.4-vrije-vorm.md:527`) |
| `BEKEND_092` (`composities.ts:1651-1654`) | 2: `modulair-mat-034@groot` (BC3, beeld 31b, 1), `modulair-mat-007@klein` (BC3, 12 bevindingen in zes beelden: 12d, 12e, 12f, 12h, 12i, 12j) | BC3 (botsing), alleen in die beelden | **O-092-4** (V313). mat-034: in "klaar, open" schuift de lade (60 % uit) in de wand van het losse deksel dat naast de doos ligt. mat-007: een lade van 4 mm met een halve maan, maat klein: de vouw (`vouw`, `vouwreeks.ts`) legt het vel t/2 voorbij de hoek, en bij 4 mm vouwt de korte wand scheef; ook met t = 4 voor de hele doos (`composities.ts:1642-1650`) | mat-034: hetzelfde gebrek als O-095-7; voor de nieuwe keuzes van 0.9.5 hersteld in `dekselMaten` (`stand.ts`; V486; `tests/h27-095-herstel-f2.test.ts:1-7`). mat-007: geen |
| `BEKEND_094` (`composities.ts:1663-1664`; `tests/fixtures/0.9.4/bekend-094.json`) | 14, samen 38 bevindingen. Elk 2: `bakkentoren@standaard` (6d, 6i), `modulair-ddw-022@groot` (8g, 8h), `-ddw-038@groot` (9g, 9h), `-mat-003@groot` (3g, 3h), `-mat-009@groot` (13g, 13h), `-mat-035@groot` (14g, 14h), `-mat-063@groot` (4g, 4h), `-mat-073@groot` (3g, 3h), `-mat-091@groot` (4g, 4h), `-mat-093@groot` (12g, 12h). Verder `modulair-reeks086-022@klein` (3c, 3d, 3e, 3i, 3m; 5), `-040@klein` (14c, 14d, 14g; 3), `-140@klein` (10c, 10d, 10h, 10m, 10o; 5), `-184@klein` (12c, 12d, 12e, 12h, 12m; 5) | BC2c ("BC2b per beeld"; staat buiten `CONTROLES`, dus niet in de matrixhash) | **Geen nummer in een tabel "Open".** Bron: O5-1, V376, V390 (`docs/status/0.9.4-vrije-vorm.md:95`, `:400`). In een vouwbeeld van "bak buiten bekleden" (of de helft van de bakkentoren) dekt de geest de wand af; het beeld haalt 60 % zicht niet, en alleen een ánder beeld van achter redt de stap. Alle 38 op de meting van BC2b, alle in een bekleedstap (`docs/0.9.4/o51-telling.md:1-10`) | V406: voor de nieuwe keuzes van 0.9.5 kiest elk vouwbeeld de camera met zicht (`kiesZicht`; `src/boxbuilder/kern/instructie/bekleden/index.ts:1324-1327`). "De oude ontwerpen houden hun beelden (G22; BEKEND_094)" |

Gevolgen voor HZ5n:

- `BEKEND_094` is door niemand als open punt genummerd. Het plan 0.9.7 noemt in groep M wel V276, F-2, O-092-4 en O-091-1, maar geen punt voor `BEKEND_094` (plan, hoofdstuk 6). Voorstel: een nieuw nummer (O-097-…) in groep M.
- 13 van de 14 ontwerpen van `BEKEND_094` en alle 13 van de andere drie lijsten zijn matrixontwerpen. Het herstel verandert hun beelden, dus hun `model`-hash in `tests/referenties/matrix-088.json` (laag 3). Tel vooraf: 9 + 2 + 2 + 13 = 26 matrixregels, plus `bakkentoren@standaard` (een oude kaart, wordt in C3 toch omgezet).
- **Toegevoegd door de nakijker.** `kiesZicht` als algemene regel verandert veel meer dan deze 14 ontwerpen: V406 zegt "een algemene regel verandert 1144 van de 1476 matrixhashes (G22)" (regeldocument `:3554`; ook `docs/status/0.9.4-vrije-vorm.md:416`). Dat getal is van 0.9.4; de matrix heeft nu 1685 regels (`tests/referenties/matrix-088.json`), het getal van vandaag is niet geteld. Het herstel van `BEKEND_094` is dus óf de hele matrix om, óf een smallere regel (alleen de vouwbeelden waar BC2c nu iets vindt: niet geteld hoeveel ontwerpen dat raakt). Dit is een keuze voor STOP 1 (hoofdstuk 7, punt 1).
- **Toegevoegd door de nakijker.** Drie eerdere besluiten zeggen letterlijk dat het oude gebrek blijft; groep M en HZ5n draaien ze om, dus zij moeten bij STOP 1 met naam genoemd worden: V486 "Het oude gebrek (deksel in de baan van een lade rechts) blijft in oude ontwerpen (zoals V313)" (regeldocument `:3693`); V605 "Dozen met één romp houden hun oude vel" (`:3900`); V406 "geen algemene regel" (`:3554`).
- Nagekeken: alle 26 matrixontwerpen staan als sleutel in `tests/referenties/matrix-088.json`; `bakkentoren@standaard` niet (een oude kaart). De vier lijsten overlappen niet.
- Zeven testbestanden houden de lijsten nu vast op hun inhoud en moeten mee: `tests/h27-matrix-090.test.ts:155-157`, `tests/h27-sluiting-090.zwaar.test.ts:80`, `tests/h27-095-handleiding.test.ts:225-226` (eist 9 in `BEKEND_090`), `tests/h27-matrix-091.test.ts:54-56`, `tests/h29-091.test.ts:153-154` (eist de tekst van V294 in het regeldocument), `tests/h27-matrix-092.test.ts:91-98`, `tests/h27-094-o51.test.ts:119-137` (eist dat het bestand bestaat en dat de telling in `docs/0.9.4/o51-telling.md` klopt). Dat is geen controle minder: de eis wordt "leeg", strenger dan nu. Nagekeken met Grep op `BEKEND_09` in `tests/` en `src/`: dit zijn de zeven bestanden die de inhoud vasthouden. Daarnaast noemen vier testbestanden de lijsten alleen in commentaar (`tests/composities.zwaar.test.ts:28`, `tests/h27-matrix.zwaar.test.ts:45`, `tests/h27-095-herstel-f2.test.ts:6`, `tests/h27-095-herstel-f2.zwaar.test.ts:10`) en één bronbestand (`src/boxbuilder/kern/instructie/bekleden/index.ts:1326`). De rijen V276, V294, V313 en V406 in het regeldocument zeggen "mogen alleen dalen" en moeten mee (`:2499`, `:4227`, `:3296`, `:3554`).

## 3. V37, B-5 en D-5: de letterlijke tekst

- **V37** (regeldocument, 27.19, `:3046`): "De lussen in het beeld "doos dicht" van de handleiding liggen nog niet plat (alleen in 3D, stap B6); dat komt in 0.9 met O5, niet in 0.8.6 (G1)"; voorbeeld: "3 referenties blijven gelijk"; verwijzing: MR20.
- **B-5** (`docs/0.8.6/blinde-lezer.md:36`): "Lus 1 (11a, 13a) | Lijmsymbool, maar de lijm op de wand is in het beeld niet als arcering te zien (de lus bedekt haar). | Loep met arcering; 0.9 met O5 (`herzien` voor alle kaarten)."
- **D-5** (`docs/0.8.6/blinde-lezer.md:61`): "16a | Lijm alleen als oranje omtrek op de bovenkant van de steunen, zonder arcering (het vlak is smal en ligt plat). | Zoals B-5: loep met arcering, 0.9 met O5."

Stand: "V37, B-5 | bewaard | 0.9.6 (0.9.7)" in elke tabel van 0.9.0 tot en met 0.9.4 (laatst `docs/status/0.9.4-vrije-vorm.md:473`). In de tabellen van 0.9.5 en 0.9.6 staat de rij niet meer. D-5 staat in geen enkele tabel "Open" van 0.9. `lusPlat` staat alleen in `src/boxbuilder/drie-d/lus.ts:14` en wordt alleen gebruikt in `src/boxbuilder/drie-d/weergave.ts:398`. Verwant: D-1 (`docs/0.8.6/blinde-lezer.md:57`: de lussen van de losse bak steken door TB1). **Nagekeken: D-1 is dicht.** Het was open vraag 2 van 0.8.6 (`docs/status/0.8.6-modulair.md:165`), de gebruiker gaf akkoord (`:179`), en de PDF is opnieuw gemaakt: "stap 15: geen lussen meer door TB1" (`:193`). Hetzelfde verschijnsel onder een deksel is O-096-38.

## 4. De punten, per ronde van herkomst

### 4.1 Uit 0.9.0 en 0.9.1 (laatste tabel: `docs/status/0.9.4-vrije-vorm.md:458-480`)

| Nr | Het punt | Laatste staat (bron) | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze voor de gebruiker |
|---|---|---|---|---|---|---|---|
| V276 | Het vel in "bak buiten bekleden" scheef getekend bij een bak zonder één korte wand (`BEKEND_090`, 9 ontwerpen) | besloten: herstellen (STOP 2 van 0.9.0); naar ronde 0.9.6 bij STOP 1 van 0.9.5 (`0.9.5-lades.md:411`); open in 0.9.6 (`0.9.6-vormen.md:265`) | M | recept bak buiten, strook bij een ontbrekende wand (`bekleden/index.ts`); herstel van V474 en V605 uitbreiden | MR (9 matrixregels; referenties met een lade over een hele wand), T | **waarschijnlijk ja** (verbeterd door de nakijker; was "nee … onbekend"). V276 zelf noemt alleen het beeld, maar het herstel dat bestaat (V605, in een romp) maakt het vel kleiner: "676 × 94 in plaats van 803 × 94", en "Dozen met één romp houden hun oude vel" (regeldocument `:3900`). Hetzelfde herstel op de negen ontwerpen verandert dus de maat van hun buitenvel in de papierstuklijst. Niet nagemeten per ontwerp | **ja, een keuze** (was "geen"): mag het buitenvel van deze oude ontwerpen een andere maat krijgen (zoals V605), of alleen het beeld recht (dan blijft de baan papier over de open kant, O-096-35); samen met O-096-35 en O-096-31 |
| F-2 (met O-1) | De zin "Vouw de lange wand omhoog tegen de bak" bij een strook om staande hoeken (Ladedoos 3c, ook in 3 andere modulaire referenties) | open, met V276 (`0.9.5-lades.md:411`) | M | de zin per soort vouw kiezen (om de hoek / omhoog) | MR (4 referenties: tekst), T | nee | geen |
| O-091-1 | BC39: de maten x, y, l, b botsen in het snijbeeld van de inzet (`BEKEND_091`, 2 ontwerpen) | "besloten: bekend … later" (`0.9.4-vrije-vorm.md:466`); **uitgevallen** uit 0.9.5 en 0.9.6 | M (nodig voor HZ5n) | plaatsing van maten in het snijbeeld van de inzet (HS23/BC37) | MR (2 matrixregels; mogelijk de kaart "Inzet met eigen vorm", beeld 5b, zie V437), T | nee | geen; W10: drie pogingen, V437 liet zien dat het gevoelig is |
| O-091-2 | 14 bevindingen van de blinde lezers over bestaande recepten (`docs/0.9.1/blinde-lezer.md:56-69`): NODIG van de bak, winkelhaak, wanden op of om de bodem, kubus "V", doorzicht 6a/7a, 7b, het nulpunt van "35,5 van links", legenda, 266 × 196 tegen 196 × 266, de print 1:1 (blad, samenvoegen, kop) | "open; niet in deze ronde" → later (`0.9.4-vrije-vorm.md:467`); **uitgevallen** | T (nr. 1, 2, 3, 7, 9, 12, 14: zinnen en NODIG); L (nr. 10, 11, 13: de print 1:1; nr. 4, 5, 6: camera en eindbeeld) | NODIG; maatvolgorde; print 1:1 | MR, OK (inzet, O3/O4 niet nagegaan) | nee | nr. 9 valt samen met O-096-94 (twee volgordes van een maat) |
| F7 (rest): PH-6, PH-7, O-6 | Pen en lus: NODIG zonder band, pen en lipje; "45, 159 mm" in geen beeld; lipje 24 tegen 49 × 8; de proef toont de dichte doos | "niet in deze ronde" → later (`0.9.4-vrije-vorm.md:461`); **uitgevallen** | T | recept pen en lus (SU2a), NODIG | MR (Magneetdoos met pen en lus) | nee | PH-7: een nieuwe zin (was "bij STOP 3 beslissen", `docs/0.9.0/paginacontrole.md:38`) |
| OM1 | Een sleepbeweging is altijd één stap in "ongedaan maken" | besloten bij STOP 3 van 0.9.0, niet gebouwd → later (`0.9.4-vrije-vorm.md:462`); **uitgevallen** | L (bediening; al besloten, maar raakt geen vel of maat) | undo in de UI | B, T | nee | al besloten dát het moet; alleen wanneer |
| PH-9 (R3) | Een label of verwijslijn op een pijl, door een contour of door een andere lijn | open (voorstel), later (`0.9.4-vrije-vorm.md:463`); **uitgevallen**. Zelfde mechanisme: PH-092-9, PH-094-4, PH-094-7, O-094-18, O-095-13 | T | labelplaatsing in de gedeelde tekenlaag (HT3 houdt tekst vrij van lijnen, niet van pijlen) | OK, MR (elke kaart) | nee | geen; één mechanisme, drie pogingen (W10) |
| O-9, PH-13 (R7) | Het silhouet in NODIG met de echte vorm; NODIG noemt vellen die de stap niet gebruikt | open (voorstel), later (`0.9.4-vrije-vorm.md:464`); **uitgevallen**. Met PH-092-10, PH-093-6, O-095-28, PH-095-2 | T | NODIG per stap afleiden | OK, MR | nee | geen |
| O-10 | Het hoofdbeeld van "flappen haaks" is druk; "× 2" dubbelzinnig | open (voorstel), later (`0.9.4-vrije-vorm.md:465`); **uitgevallen** | T | recept flappen haaks (inzet) | MR, OK (inzetten) | nee | geen |
| O-2, O-3, O-4 | Een gat in een wand niet als gat gelezen; welk deel beweegt bij "vel op de plaat" (geen actiecontour); de schuine hoekvouw niet gelezen | "vraag van de gebruiker, niet gebouwd … per punt" (`0.9.4-vrije-vorm.md:470`); voorstel was ronde 0.9.4 (`docs/0.9.0/blinde-lezer.md:152-154`); **uitgevallen**. O-3 is hetzelfde als O-092-8 nr. 2 | T | actiecontour (BK3); code van de wand met het gat; loep op de hoek | OK, MR | nee | geen |
| PH-8 | De zin noemt een code met volgnummer (B1, SK1), het beeld zonder; "wand 2, 3, 4" zonder nummers in beeld | niet gebouwd; "een eigen ronde" (`0.9.0-beeldtaal.md:228`); later herhaald als PH-092-8, O-096-33 | L (zo voorgesteld: eigen ronde; raakt elke zin en elk beeld) | één schrijfwijze in zin en beeld | OK, MR (alles) | nee | bevestigen: later, of in T samen met O-096-33 |
| PH-10 | Het teken "lijm" bij het beeld, maar geen arcering te zien (lijm op een snijkant of onder het deel) | niet gebouwd (`0.9.0-beeldtaal.md:230`); **uitgevallen**. Zelfde soort als B-5 en D-5 | T (met HZ4: B-5) | lijmvlak tonen vóór het plaatsen, of een loep | OK, MR | nee | een loep met arcering is mogelijk een nieuw teken (W17) |
| PH-11, PH-12, PH-16 | "Wrijf aan" zonder teken of andersom; de klep van de Doos met luikjes staat al haaks vóór zij vastzit; titels ("Magneetdoos met pen en lus" zonder magneet, "Schotten" bij één schot) | "later" / "een eigen punt voor een latere ronde" / "een keuze van de gebruiker" (`0.9.0-beeldtaal.md:231`, `:232`, `:236`); **uitgevallen** | L | per recept | MR | nee | PH-16: de naam van de kaart |
| PH-3, PH-4, PH-14, PH-15 (rest) | "stip" raakt zijn lijn in de loep; de legenda springt in; "SK.1" naast "SK1", een punt te veel, de maat van het kleinste vel afgerond; afbreekteken en grijze labels niet in de legenda | voorstel 0.9.1, niet gebouwd voor zover te zien: PH-14 "SK.1" is later PH-093-4, de afronding is O-096-90, het afbreekteken is O-095-18. PH-3 en PH-4: in geen later statusbestand of changelog meer genoemd (Grep; laatste vermelding `0.9.0-beeldtaal.md:900`, `:903`), dus open en nooit in een tabel overgenomen; niet in het beeld van vandaag nagekeken | T | zie PH-093-4, O-096-90, O-095-18 | OK, MR | nee | legenda: W17 |
| PH-5 (R6) | Kruisende verwijslijnen op het linnenvel; een maat buiten het vel met een lijn door de velrand | open, ronde "–" (`0.9.4-vrije-vorm.md:471`); **uitgevallen**. Met PH-092-7 en -12 | T | maatplaatsing op de vellen (`kern/aftekenen.ts`) | OK, MR (vellen) | nee | geen |
| V37, B-5 (en D-5) | De lussen liggen in het beeld "dicht" niet plat; lijm onder de lus en op de steunen niet als arcering te zien | bewaard voor 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:473`); **uitgevallen** uit 0.9.5 en 0.9.6, maar het plan 0.9.7 heeft het als HZ4 (stap C3). D-5 stond nooit in een tabel | M (regel van de ronde: HZ4; V37 hoort bij O-096-38, antwoord 10a) | `lusPlat` naar de kern en in het beeld "dicht"; B-5/D-5: loep met arcering of sluiten met een reden | MR (elke doos met een losse bak met lussen onder een deksel), OK (Naaidoos is modulair; oude kaarten met lussen: niet nagegaan), T | nee | B-5 en D-5: herstellen (loep, W17) of sluiten met een reden |
| O-5, O-7 | Stippen op papier en magneetfolie in de legenda | gebouwd na stap I (V288) (`0.9.0-beeldtaal.md:916`) | dicht | – | – | – | – |
| O-8, PH-1, PH-2 | Flappen haaks niet te lezen | O-8 en PH-1 gesloten (V287) (`0.9.0-beeldtaal.md:916`); PH-2 "samen met PH-1": niet nagegaan | dicht | – | – | – | – |
| O5 (V100) | Een eigen ronde voor de laatste wand van een strook met openingen | in ronde 0.9.3 gedaan als O5-1 (V376); V100 niet gebouwd (HS19, V407) (`0.9.4-vrije-vorm.md:472`, `:513`) | dicht | – | – | – | – |
| F8b | Schotten die schuin of gebogen dragen | bewaard voor 1.0 (K3) (`0.9.4-vrije-vorm.md:479`) | L | – | – | – | – |
| T-1 | De tag `v0.9.0` ontbreekt | "aan de gebruiker" (`0.9.4-vrije-vorm.md:480`). Het plan 0.9.7 (SM3) zegt: zet die tag niet alsnog | dicht (door SM3, als EK1 (a) geldt) | – | – | – | – |

### 4.2 Uit 0.9.2 (ronde 0.9.1)

| Nr | Het punt | Laatste staat (bron) | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze voor de gebruiker |
|---|---|---|---|---|---|---|---|
| O-092-4 | mat-034 (lade in de wand van het deksel bij "klaar, open") en mat-007 (de vouw van een lade van 4 mm met een halve maan), `BEKEND_092` | naar ronde 0.9.6 (akkoord bij STOP 1 van 0.9.5) (`0.9.5-lades.md:412`); open (`0.9.6-vormen.md:266`) | M | mat-034: `dekselMaten` in `stand.ts` (V486 uitbreiden; zelfde als O-095-7). mat-007: `vouw` in `kern/bekleding/vouwreeks.ts` (t/2 voorbij de hoek) | MR (2 matrixregels; het herstel van `dekselMaten` raakt elk oud ontwerp met een los deksel en een lade rechts: tellen), T | nee (beelden). mat-007: onbekend of het vel zelf klopt bij 4 mm | geen |
| O-092-8 | Blinde lezer 0.9.2: 3 verschillen (1b: de code WU1 staat bij de uitsparing; 12b: geen dikke contour, welk deel beweegt; 15e: een pijl lijkt "naar binnen vouwen") en 5 kleinere (wanden op of om de bodem; geen maat van de omslag; scharnier van de klep; 117 × 148 tegen 148 × 117; "meet na" zonder maat) (`docs/0.9.2/blinde-lezer.md:84-91`) | open, 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:488`); **uitgevallen** | T | 1b: code op de wand (OP5); 12b: actiecontour (BK3, zelfde als O-3); 15e: pijl bij losse bak buiten; rest: zinnen | OK, MR | nee | geen |
| O-092-9, O-093-3 | De maten van een uitsparing (OP5) liggen over de snijmaten ("125,5" over "125,5"); ook bij het deurtje in een schot en de valklep. Al zo in 0.8.7 | open, 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:489`, `:494`); **uitgevallen** | T | de gatmaten als hindernis vóór de snijmaten (snijvel) | OK (Venster), MR (snijvellen) | nee | geen; samen met O-096-86 en PH-095-13 |
| PH-092-1 | Het voorblad noemt bij drie dikten drie keer "Grijsbord:" en "dikte 1,5" zonder mm | open, 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:490`); **uitgevallen** | T | tekst van het voorblad (GB4), alleen bij meer dan één dikte | MR (`modulair-materiaal`: "Doos met eigen dikten") | nee | geen |
| PH-092-2 | Kraftpapier in de stuklijst zonder het deel waarvoor het is; de bruine kleur niet in de legenda | idem | T | tekst van de stuklijst; legenda | MR (zelfde kaart) | nee (de naam van een regel verandert, de maat niet) | een regel in de legenda is een nieuw teken (W17) |
| PH-092-3, -5 | De dikte is in het beeld niet te zien; geen pijl op een vel zonder looprichting | PH-092-3 "bewaren", PH-092-5 "geen fout, alleen melden" (`docs/0.9.2/paginacontrole.md:45`, `:47`) | dicht (zo gelaten) | – | – | – | – |
| PH-092-4, -6 | Het snijoverzicht: de kolom "Loop" heeft alleen streepjes; de koppen staan aan elkaar ("AantalDikte", nu "AantalDikteVel") | open (`0.9.4-vrije-vorm.md:490`; herhaald in `docs/0.9.5/paginacontrole.md:110` en `docs/0.9.6/paginacontrole.md:85`, 28 van de 29 PDF's); **uitgevallen** als eigen rij; hoort bij O-096-94 | T | kopbreedte en kolommen van het snijoverzicht (de schatting 0,5 em staat in `src/boxbuilder/teken/handleiding.ts:197`). Erbij, zonder eigen nummer: het witte gat valt in het snijoverzicht over de naam en de maat (`docs/0.9.4/paginacontrole.md:67`); de mal staat niet in het overzicht (`docs/0.9.5/paginacontrole.md:110`) | OK, MR (p. 2 van elke PDF) | nee | geen |
| PH-092-7, -12 | De code van een papierdeel op een vouwlijn; "8" leest als "∞"; "na drogen snijden" valt samen met een vouwlijn | open; "met PH-5" (`docs/0.9.2/paginacontrole.md:57`, `:62`); **uitgevallen** | T | plaatsing op de papiervellen (`kern/aftekenen.ts`) | OK, MR (bijna elk vel) | nee | geen |
| PH-092-8 | Zin met volgnummer, beeld zonder; "korte" en "lange" wand bij de losse bak | open; "PH-8 (een eigen ronde)" (`docs/0.9.2/paginacontrole.md:58`); met O-096-33 | L (zie PH-8) | – | OK, MR | nee | zie PH-8 |
| PH-092-9 | Pijlen en verwijslijnen door labels | open; PH-9 | T (met PH-9) | labelplaatsing | OK, MR | nee | geen |
| PH-092-10 | NODIG: schaal van de silhouetten, WU1 als rechthoek, lelijke regelafbreking | open; O-9, PH-13 | T (met O-9) | NODIG | OK, MR | nee | geen |
| PH-092-11 | Niet in de legenda: het bruine kader van een detailvak, het breekteken, de rode streeplijn, de blauwe maatlijn | open; PH-15 (W17) | T | legenda | OK, MR (p. 3) | nee | nieuwe regels in de legenda (W17): één besluit met O-095-17, -18, -24 |
| PH-092-13 | Het lusje als een plaatje karton getekend; titel "Schotpapier ST1a" bij een steun | open, "later" (`docs/0.9.2/paginacontrole.md:63`); met PH-093-5 en PH-095-21 | T | naam van het vel van een steun | MR | nee (alleen de titel) | geen |
| O-092-2 | De UI-rooktest MO5 (`tests/ui/maatlijnen.spec.ts`) liep vast op Windows | "open: ik kijk of hij terugkomt" (`0.9.4-vrije-vorm.md:482`); **uitgevallen**. Het is dezelfde test als O-096-99 (`0.9.6-vormen.md:373`), dat daar "nieuw" heet | T (met O-096-99) | uitzoeken waarom het slepen in 3D blijft hangen | T | nee | niet verruimen (G16) |
| O-092-3 | `s3-stappenblad` "dom-tower 210 steps_2col" 1026 ms (W1: 1 s) | open (`0.9.4-vrije-vorm.md:483`); **uitgevallen** als nummer; hetzelfde als O-095-8 | T (met O-095-8) | – | T | nee | zie O-095-8 |
| O-092-7 | BG9 (`tests/ui/eigenschappen.spec.ts`) haalde één keer 30 s niet op Windows | "open: ik houd hem in het oog" (`0.9.4-vrije-vorm.md:487`); **uitgevallen**; niet nagegaan of het daarna terugkwam | T (met O-096-99) | – | T | nee | niet verruimen (G16) |
| O-092-1, -5, -6 | RS3 bij de nulmeting; "1 vlakken niet bekleed"; geen CI-run | niet meer nodig / hersteld (`5597f6b6`) / opgelost (`0.9.4-vrije-vorm.md:481`, `:485`, `:486`) | dicht | – | – | – | – |

### 4.3 Uit 0.9.3 (ronde 0.9.2)

| Nr | Het punt | Laatste staat (bron) | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze voor de gebruiker |
|---|---|---|---|---|---|---|---|
| O-093-14 | Bij "Leg/Zet DE1a … op de tafel" leest de lezer door de korte pijl omlaag ook "druk aan" (4 beelden; recept deurtje van 0.8.6) | open, 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:505`); **uitgevallen** | T | geen pijl bij neerzetten, of een teken "neerzetten" | MR (elk deurtje), OK niet nagegaan | nee | een teken "neerzetten" is nieuw (W17); voorstel (a): geen pijl |
| O-093-16 (b) | Een naam over een snijlijn of de velrand ("ST3a", "ST3b") | open, 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:507`); **uitgevallen**; met O-096-86 | T | naamplaatsing op het snijvel (V358 uitbreiden) | OK, MR (vellen; de matrixhash bevat geen vellen, `0.9.4-vrije-vorm.md:511`) | nee | geen |
| O-093-16 (a) | `wand-007@klein`: zes geleiders aan de rand van een vol A5, geen plaats naast de naam | "de naam blijft" (`0.9.4-vrije-vorm.md:507`) | dicht (zo gelaten) | – | – | – | – |
| PH-093-3 | Het stapnummer van twee cijfers valt buiten het zwarte blok (van "14" is de 4 half te zien) | open (`0.9.4-vrije-vorm.md:508`); herhaald in `docs/0.9.5/paginacontrole.md:107` en `docs/0.9.6/paginacontrole.md:84`; **uitgevallen** als rij | T (klein en zeker; raakt elke kaart vanaf stap 10) | het blok breder bij twee cijfers (`teken/stapblad.ts`, niet nagegaan welke regel) | OK, MR (elke PDF) | nee | geen |
| PH-093-4 | "SK.1" en "SK.2" in de titel van het vel van de schotten; ook: twee schotten van verschillende maat hebben beide de code "SK" en "Schotpapier SK" staat twee keer (`docs/0.9.4/paginacontrole.md:66`; toegevoegd door de nakijker) | open; **uitgevallen** | T | naam van een schot zonder punt | OK, MR (titels van vellen) | nee (naam) | geen |
| PH-093-5 | "Schotpapier" ook bij een steun, de aanslag en de scharniersteun; linnen van het deurtje onder "Binnenpapier" en in die kleur | open; **uitgevallen** | T | namen en soort van papiervellen | MR; OK niet nagegaan | naam in de papierstuklijst: ja; maat: nee. Linnen onder "Binnenpapier": als het vel naar een andere soort verhuist, verandert de materiaallijst (onbekend) | of een naam in de stuklijst mag veranderen (zie ook O-096-85) |
| PH-093-6 | NODIG: een groep vellen deelt één maat; vakken zonder nummer; het snijoverzicht toont geen vellen | open; met O-095-28 (26 van de 29 oude PDF's, `docs/0.9.5/paginacontrole.md:109`); **uitgevallen** | T (met O-9) | NODIG: elk vel zijn maat | OK, MR | nee | geen |
| PH-093-1, -2 | "de klep" bij een valklep; "Klaar" met een pijl | hersteld (V359, V357) (`0.9.4-vrije-vorm.md:508`). Rest: het dekseltje van 0.8.6 heeft dezelfde pijl in zijn klaar-beeld (G22): **open, zonder nummer** | dicht; de rest T | klaar-beeld zonder pijl | MR (Theedoos) | nee | geen |
| O-093-1, -2, -4 … -13, -15, -18, -19, -20 | (klepstop, maten, duimuitsparing, snelheid, …) | hersteld, besloten of gesloten (`0.9.4-vrije-vorm.md:492-511`) | dicht | – | – | – | – |

### 4.4 Uit 0.9.4 (ronde 0.9.3)

| Nr | Het punt | Laatste staat (bron) | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze voor de gebruiker |
|---|---|---|---|---|---|---|---|
| O-094-13 | Door-plateau na het omdraaien | **hersteld (V438)** (`0.9.4-vrije-vorm.md:524`) | dicht | – | – | – | – |
| O-094-15 | Het bedvel bij drie lagen | **hersteld (V439)** (`0.9.4-vrije-vorm.md:526`) | dicht | – | – | – | – |
| O-094-16 | De maat x in beeld 5b van de inzet | hersteld (V437) (`0.9.4-vrije-vorm.md:527`) | dicht | – | – | – | – |
| O-094-14 | Steunen (MR23, beeld a): de oranje omtrek van de hele wand leest als lijm op de buitenkant | open, 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:525`; `0.9.5-lades.md:413`; `0.9.6-vormen.md:267`). Met PH-095-7, PH-095-16 en D-5. Ook G-14 van 0.9.5: de lijm op de achterkant is niet te zien en de wrijfpijl staat op de bodem (`docs/0.9.5/blinde-lezer.md:99`; toegevoegd door de nakijker) | T | de wanden als rest, alleen de lijmstrook als actie, de pijl op de steun (recept steunen) | MR (elke doos met steunen), OK (D2/O5 legplank: niet nagegaan) | nee | geen |
| O-094-17: PH-094-4, -7 | Labels PG1, PV1, P11 onder elkaar en op de pijl; "PG1" raakt een maatlijn | open (`0.9.4-vrije-vorm.md:528`) | T (met PH-9) | labelplaatsing | OK, MR (alle kaarten) | nee | geen |
| O-094-17: PH-094-1, -2, -3, -5, -6 | gatmaten op 0,01; PV1 zonder label; "180°" over PG1; PV1 na het omdraaien; gat zonder maat | hersteld (V442, V440, V441), gesloten, zo gelaten (`0.9.4-vrije-vorm.md:528`) | dicht | – | – | – | – |
| O-094-18 | De pijl van het vel loopt over het label "P11"; de verwijslijn "plaat PV1" eindigt bij P11 of P12 | open, 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:529`) | T (met PH-9) | labelplaatsing | OK, MR | nee | geen |
| O-094-19 | Papiervellen met maten tot op 0,01 (84,85; 94,19; 72,99); P18 "35,96 × 24" op het vel tegen "36 × 24" in NODIG | open, 0.9.6 (0.9.7) (`0.9.4-vrije-vorm.md:530`). Verwant: 25,05 en 407,4 op het linnen van een kast, in 13 oude PDF's (`docs/0.9.5/paginacontrole.md:113`); O-096-90 | T | het raster in `kern/aftekenen.ts`; afronden aan het eind (H1.1) | OK, MR (de vellen van alle kaarten) | **ja of nee, naar de keuze**: alleen het getal op het vel afronden verandert de vorm niet; de maat van het vel zelf afronden verandert de papierstuklijst | papiervellen op 0,5: alleen het getal, of ook de maat van het vel (overdracht 3.7, punt 8) |
| O-094-20 | Kleine punten in de code: `"plateau.laag1"` staat vast; twee kaarten met dezelfde hash; de zin van V432; `gatPunten` bij een holle vorm; drie kleine beeldpunten | open, "later" (`0.9.4-vrije-vorm.md:531`). Nagekeken: `"plateau.laag1"` staat er nog (`src/boxbuilder/kern/instructie/bekleden/index.ts:1128`); `zoalsDoos` wordt wél gebruikt (`src/boxbuilder/kern/bekleding/vouwreeks.ts:524`, `:545`), dat deel vervalt | L (zo besloten); het plan 0.9.7 zet O-094-13 … -20 in T | – | MR (vv-kaarten) | nee | geen |
| O-094-4, -8 | Een vrij gat of een gat in een plateau schuift niet mee als het vak of de cel van maat verandert | gemeld; "voorstel voor later" (`0.9.4-vrije-vorm.md:515`, `:519`); **uitgevallen** | L (nieuw gedrag van de kern) | het gat met zijn vak meeschuiven | B, MR | ja als het gebouwd wordt (de plaats van een gat in een bestaand ontwerp) | later |
| O-094-11 | Snelheid van de vrije vorm met veel bolle stukken (boven 1500 ms) | later; niet verruimd (`0.9.4-vrije-vorm.md:522`); **uitgevallen** | L | de bolle stukken van één plaat als één veelhoek in de beelden | T, MR (beelden van vv) | nee | later |
| O-094-21 | `dekDeurWand` boven 1500 ms | stap H van 0.9.5: 1249 ms, onder de grens (`0.9.5-lades.md:414`) | dicht | – | – | – | – |
| O-094-1 … -3, -5 … -7, -9, -10, -12 | (regeldocument, magneetvlak, middensneden, BC2 op de kaart, de machine) | gesloten, zo gelaten of hersteld (`0.9.4-vrije-vorm.md:512-523`) | dicht | – | – | – | – |
| (geen nummer) `BEKEND_094` | BC2c: 38 bevindingen in 14 oude ontwerpen; de wand is in een vouwbeeld van "bak buiten bekleden" niet te zien | vastgelegd als bekend (V390, V406); nooit in "Open" gezet | M (nodig voor HZ5n) | `kiesZicht` (V406) ook voor de oude ontwerpen | MR (13 matrixregels, mogelijk veel meer: tellen), OK (bakkentoren), T | nee | nieuw nummer geven; mag het herstel de matrix omzetten (overdracht 3.7, punt 7) |

### 4.5 Uit 0.9.5 (ronde 0.9.4): de tabel "Open" en de blinde lezer

| Nr | Het punt | Laatste staat (bron) | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze voor de gebruiker |
|---|---|---|---|---|---|---|---|
| O-095-5 | Een LK-groep van 2 lades met een vierkante bodem: het binnenkruis een kwart gedraaid | **opgelost in stap G (V490)** (`0.9.5-lades.md:419`). Het plan 0.9.7 noemt het nog in groep M | dicht | – | – | – | – |
| O-095-6 | Oude teksten met dezelfde fout als de herstelde nieuwe paden: (a) de hoekzin van de LF van de Ladekast en D2 (3,5 tegen t·√2 ≈ 2,8 in het vel); (b) de uitleg van de middendriehoeken; (c) `huitleg.skelet.lade` noemt de gleuf ook bij een knop | open (`0.9.5-lades.md:420`; `0.9.6-vormen.md:269`) | T volgens het plan. (a) is een getal in een zin dat niet klopt met het vel: voorstel **M voor (a)** | zinnen in `nl.json` en `en.json`; het herstel bestaat in de nieuwe paden | OK (O5, D2), MR (elke lade met een knop) | nee (het vel is goed, de zin niet) | (a) in M of T |
| O-095-7 | Een los deksel ligt bij "klaar, open" in de baan van een lade rechts (oude ontwerpen van 086 met bak-deksel); INV1 en BC3 zien het niet | open (`0.9.5-lades.md:421`; `0.9.6-vormen.md:270`); het plan 0.9.7: M | M | `dekselMaten` (`stand.ts`), V486 ook voor oude ontwerpen; zelfde als mat-034 | MR (elk oud ontwerp met een los deksel en een lade rechts: het beeld "klaar, open" en de 3D-stand) | nee | geen |
| O-095-8 | Tijdgrenzen van StabApp vallen op een trage machine soms om (`stab-snelheid.spec.ts`, `s3-stappenblad.test.ts`) | gemeld; niet verruimd (G16) (`0.9.5-lades.md:422`; `0.9.6-vormen.md:271`) | T (geen herstel in de code van Boxbuilder; alleen een besluit) | – | T | nee | de grenzen houden of verruimen (overdracht 3.7, punt 10); voorstel (a): houden |
| O-095-9 | Een los cijfer 1 zonder cirkel is het vaknummer en leest als een volgorde | open (`docs/0.9.5/blinde-lezer.md:93`) | T | "vak 1" in plaats van "1" | MR, OK | nee | geen |
| O-095-10, PH-095-12 | "Lange wand" en "Korte wand" van een losse bak zijn verwisseld als de bak dieper is dan breed | open (`docs/0.9.5/blinde-lezer.md:94`; `docs/0.9.5/paginacontrole.md:98`); met O-096-85 | T | de naam volgt de lengte, voor elke bak | MR, OK (voorblad, snijoverzicht, zinnen) | **naam in de stuklijst: ja; maat: nee** | mag een naam in de stuklijst van een oud ontwerp veranderen (O-096-85) |
| O-095-11, PH-095-18 | De lussen van een losse bak zijn grijs en zonder code; zij steken door het dichte deksel | open (`docs/0.9.5/blinde-lezer.md:95`; `docs/0.9.5/paginacontrole.md:104`) | M voor het deel "door het deksel" (O-096-38, antwoord 10a; HZ4, V37); T voor het label "lus" | `lusPlat` in de kern; label | MR | nee | geen |
| O-095-12 | De hoogte van een legplank (oude kaarten) staat in de uitleg, niet in het beeld | bij de ladeplank hersteld; oude kaarten open (`docs/0.9.5/blinde-lezer.md:96`) | T | een beeld met de mal, zoals bij de ladeplank | OK (O5, D2) | nee | geen |
| O-095-13 | Lange aanwijslijnen kruisen het beeld en elkaar | open (`docs/0.9.5/blinde-lezer.md:97`) | T (met PH-9) | labelplaatsing | OK, MR | nee | geen |
| O-095-14 | Het teken "meet na" zonder maat in het beeld, bij de oude lades | bij de nieuwe hersteld; oude open (`docs/0.9.5/blinde-lezer.md:98`) | T | het teken alleen met een maat | MR (elke oude lade) | nee | geen |
| O-095-15, O-095-19 | De snede voor een lusje zonder hoogte in de zin (oude lades); hoe ver het lusje naar binnen gaat ("tot het midden") | open (`docs/0.9.5/blinde-lezer.md:160-161`) | T (samen met O-096-44, de snede van 7 mm, antwoord 9a: die is M) | zinnen van het lusje | MR | nee | geen |
| O-095-16, PH-095-10 | "Laat drogen onder gewicht" bij een front dat rechtop staat | open; "een keuze voor de gebruiker" (`docs/0.9.5/blinde-lezer.md:113-115`; `docs/0.9.5/paginacontrole.md:82`) | T | de zin van FP3 | MR | nee | "leg de doos op zijn achterkant" (a) of klemmen (b) |
| O-095-17, -18, -24 | Pijlen zonder nummer; de zigzaglijn; "Schaal 1:5": geen van drie staat in de legenda | open (`docs/0.9.5/blinde-lezer.md:158-159`, `:269`) | T | legenda | OK, MR (p. 3 van elke PDF) | nee | nieuwe regels in de legenda (W17) |
| O-095-20 | Het front van een LK-groep kaal grijs in het snijbeeld | hersteld in stap H (`docs/0.9.5/blinde-lezer.md:162`) | dicht | – | – | – | – |
| O-095-21 | Bij een frontplaat rechts ligt de wachtende plaat verborgen achter de doos | open (`docs/0.9.5/blinde-lezer.md:164`) | T | `naast` in `frontplaat.ts` | MR (frontplaten van 0.9.5) | nee | geen |
| O-095-22 | `modulair-lade-032@klein`: een lade met een opening van een deel van de wand houdt het oude recept; de losse hoekjes blijven liggen | open (`docs/0.9.5/blinde-lezer.md:165`) | T; wordt M als blijkt dat het vel anders moet (niet nagegaan) | het recept van de nieuwe lades (G-5, G-22) | MR | onbekend | geen |
| O-095-23, -25 | Bij de omslagen onder de bodem is de bodem niet te zien; de maat van de voet (54) loopt naast de zwevende plaat | open (`docs/0.9.5/blinde-lezer.md:268`, `:270`) | T | bodem doorzichtig met code; loep | MR | nee | geen |
| O-095-26 | Oude ontwerpen met een lade links of achter: het binnenpapier van de strook boven de opening ligt in de beelden op de buitenkant | open (`docs/0.9.5/blinde-lezer.md:271`) | T (een fout beeld; het herstel G-34 bestaat) | G-34 ook voor oude ontwerpen | MR (bijv. `modulair-reeks086-087`, `-130`) | nee | geen |
| O-095-27 | Ontbreekt een wand (LK-groep over de volle hoogte), dan blijft de rand van de bodem (2 hoog) in de opening van karton | open (`docs/0.9.5/blinde-lezer.md:272`); met O-096-52 (antwoord 8a) | M | een omslag aan het bodemvel, of een eigen vel | MR | **ja** (een vel wordt groter of er komt een vel bij) | O-096-52: een vel of een omslag |
| O-095-28 | NODIG geeft één maat voor twee vellen, ook als zij verschillen | open (`docs/0.9.5/blinde-lezer.md:273`) | T (met PH-093-6) | NODIG | OK, MR | nee | geen |
| O-095-29 | Engels: "front plate" in oude teksten, "front panel" in de nieuwe | open (`docs/0.9.5/blinde-lezer.md:274`). Nagekeken: `src/i18n/en.json` heeft nu 7 regels met "front plate" (`:1523`, `:1659`, `:1660`, `:3196`, `:4069`, `:4072`, `:4083`); de bron sprak van vier | T | `en.json` | Engelse snapshots | nee | een lijst van vaste Engelse woorden (overdracht 3.7, punt 11) |

### 4.6 Uit 0.9.5: de paginacontrole (`docs/0.9.5/paginacontrole.md`)

| Nr | Het punt | Laatste staat (bron) | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze voor de gebruiker |
|---|---|---|---|---|---|---|---|
| PH-095-3 | De overlap van 5 steekt 3 mm in de opening (P3); daar is geen karton | naar ronde 0.9.6 (akkoord bij STOP 3 van 0.9.5) (`paginacontrole.md:75`; `0.9.6-vormen.md:273`) | M | de naad aan een hoek zonder opening, of de overlap daar t breed | MR (5 ontwerpen met lades van 0.9.5; ook de ladetoren) | **ja** (het vel) | naad verleggen (a) of overlap t breed (b) |
| PH-095-4 | Het bodemvel ligt bij een volle opening met een strook erboven niet 1 binnen de rand van A | idem (`paginacontrole.md:76`) | M | de regel van V508 (t korter) ook hier | MR (lade-004, -006, -009, -012; lade-in-bak) | **ja** (het vel) | akkoord met V508 ook hier |
| PH-095-6 | De zijomslag van 15 is breder dan de stijl naast de opening (8 of 10); de onderste 2 mm steekt tussen bodem en wand (BC3x) | idem (`paginacontrole.md:78`) | M | de omslag zo breed als de stijl, pas boven de bodem (BK1) | MR (7 ontwerpen); **BK1 is gedeeld met oude ontwerpen** | **ja** (het vel; mogelijk ook van oude ontwerpen met een smalle stijl: tellen) | akkoord dat een oud vel verandert |
| PH-095-5 | De flap van 8 van een steun staat in de open ladeopening, in de weg van de lade | open; "een eigen besluit" (`paginacontrole.md:77`); het plan zet "de andere PH-095" in T | **M (voorstel)**: het is een botsing in het echt | bij een eind aan een ladeopening de flap weglaten of om de steun vouwen | MR (lade onder een tussenbodem, ook oude). Het recept geeft elke steun aan elk eind twee flappen, "zo ook in 24 van de 29 oude PDF's met steunen of schotten" (`paginacontrole.md:77`): alleen het eind aan een ladeopening verandert; hoeveel oude ontwerpen dat zijn, is niet geteld | **ja** (de vorm van de steun of zijn papier) | M of T; flap weg (a) of om de steun (b) |
| PH-095-1 | Het vel van een losse bak met een duimuitsparing ligt in een oud ontwerp ondersteboven of schuin in het beeld | open (`paginacontrole.md:96`) | T (een fout beeld; het herstel bestaat in de nieuwe paden) | zelfde herstel als P1 | MR (`modulair-bak-duim`, `ddw-duim`) | nee | geen |
| PH-095-2 | Het mes of de schaar staat niet bij NODIG, wel in het beeld; ook knop, lussen en lusje ontbreken | open (`paginacontrole.md:97`) | T (met O-9) | NODIG afleiden uit de symbolen | OK, MR | nee | geen |
| PH-095-7, PH-095-16 | De lijm bij "ladeplank plaatsen" en op de flappen van schotten en steunen is niet in beeld; een zin smeert een ander deel in dan het groen toont | open (`paginacontrole.md:79`, `:102`) | T (met O-094-14 en D-5) | een lijmbeeld | OK (O5, D2: legplank), MR | nee | geen |
| PH-095-8 | De hoeken staan op het vel van de frontplaat als snijlijn (18 × 18), het beeld knipt ze na het plakken; zo ook het linnen van een kast | open (`paginacontrole.md:80`) | T | één keuze voor alle vellen | OK, MR (vellen) | nee voor de maat; de snijlijnen op het vel veranderen | op het vel "na het plakken knippen" (a), of vooraf snijden en het knipbeeld weg (b) |
| PH-095-9 | De buitenmaat 154 op het voorblad telt de frontplaat niet mee (V467) | open; "geen wijziging, of + frontplaat 3" (`paginacontrole.md:81`) | T | tekst van het voorblad | MR | nee (alleen een toevoeging aan de tekst) | zo laten (a) of de tekst erbij (b) |
| PH-095-11 | Bij een laag bakje heet de laatste ronde van het binnenvel "Vouw de lange zijden om" | open (`paginacontrole.md:83`) | T | de rol per paneel bepalen | MR | nee | geen |
| PH-095-13 | De maten van een halve maan liggen op het snijvel over de code en over elkaar | open (`paginacontrole.md:99`); met O-096-86 | T | naam en maten naast het gat (V436) | MR, OK (snijvellen) | nee | geen |
| PH-095-14 | In het detail van een driehoek staat het punt niet onder de top | open (`paginacontrole.md:100`); met O-096-88 | T | het detail uit de echte omtrek tekenen | OK, MR (detailvak van elke strook) | nee | geen |
| PH-095-15 | "Zet de knop vast" zegt niet hoe | open (`paginacontrole.md:101`) | T | zin | MR | nee | geen |
| PH-095-17, -20 | Beklede wanden zijn doorzichtig of grijs bij binnen bekleden; het vel van de kast is weg uit de spleten | open; "een eigen ronde voor doorzichtig" (`paginacontrole.md:103`, `:106`) | L (zo voorgesteld); het deel (4) hoort bij O-096-50 (M) | de kleur van het papier houden bij "doorzichtig" | OK, MR (elke bak en lade) | nee | deze ronde of later |
| PH-095-19 | De bak zweeft boven het bodemvel bij het insnijden van de boog | open (`paginacontrole.md:105`) | T | de stand van het vorige beeld houden | MR | nee | geen |
| PH-095-21 | Een interne naam op twee vellen: "steunen.bak.1.1 – Schotpapier ST1a" | open; "met de andere oude punten in 0.9.6" (`paginacontrole.md:86`) | T (klein en zeker: een ontbrekende tekst) | de ontbrekende naam in `nl.json` en `en.json`. Aanwijzing (nakijker): `onderdeel.steunen.bak.#.#` bestaat (`src/i18n/nl.json:882`), `vlak.steunen.bak.#.#` niet (alleen `vlak.steunen.bak.#`, `:939`); niet bevestigd dat dit de sleutel is die het vel zoekt | MR (vellen van oude ontwerpen) | nee (titel) | geen |
| PH-095-22 | 17 kleine punten zonder oordeel (`paginacontrole.md:122-140`) | open; niet elk nagemeten | T | per kaart meenemen | MR | onbekend voor "stroken van 0,5 mm; maten als 141,75" (met PH-094-1 en O-096-87) | geen |
| 4 rijen zonder nummer | 25,05 en 407,4 op het linnen, codes K1–K2 heten P21 en P22; "Schaal 1:x" over de kaderlijn; "meet na" zonder maat, "× 2" ontbreekt; "Leg vel P17 op TB1" terwijl het van onder komt (`paginacontrole.md:113-116`) | open; "later" of met PH-9, O-095-14 | T | zie O-094-19, PH-9, O-095-14 | OK, MR | nee | geen |

### 4.7 Toegevoegd door de nakijker: rijen zonder nummer die in 4.1 tot en met 4.6 ontbraken

Gevonden met een eigen zoekweg: de koppen "Bevindingen over bestaande recepten" en "Gezien, al zo in …" van elk verslag van de blinde lezer en de paginacontrole, rij voor rij gelezen, ook de rijen zonder O- of PH-nummer.

| Nr | Het punt | Laatste staat (bron) | Groep | Mechanisme | Raakt | Maat/stuklijst | Keuze voor de gebruiker |
|---|---|---|---|---|---|---|---|
| (geen nummer) blinde lezer 0.9.3, nr. 3, 4, 5 | Oranje streepjes zijn soms snijlijn, soms plaatslijn; een dunne doorgetrokken oranje lijn staat niet in de legenda; een klaar-beeld zegt niet wat je moet doen | "niet hersteld", recepten van 0.8.x en MT54 (`docs/0.9.3/blinde-lezer.md:93-95`); in geen tabel "Open" opgenomen. Nr. 5 is mogelijk geen fout (een klaar-beeld heeft geen handeling, `docs/0.9.3/blinde-lezer.md:73`): niet bevestigd | T | lijnsoorten en de legenda | OK, MR | nee | nr. 4: een regel in de legenda (W17), samen met keuze 7 |
| (geen nummer) "PH-092 (vel)" | Een eenvoudig vel papier zonder maten in de tekening (alleen in de titel en het controleblok); een gat in een binnenvel zonder maat. Ook in "Doos met venster" van 0.9.2 | "Later, met O-092-9" (`docs/0.9.4/paginacontrole.md:69`); "al open" (`docs/0.9.5/paginacontrole.md:112`); nooit een eigen nummer, in geen tabel | T | maten op de papiervellen (`kern/aftekenen.ts`) | OK, MR (vellen) | nee | geen |
| (geen nummer) "PH-092 (detail)" | De tekst "recht 1" in een detailvakje wordt door een lijn geraakt; tekst door het kader | "Later" (`docs/0.9.4/paginacontrole.md:70`; `docs/0.9.5/paginacontrole.md:112`). In 0.9.6 alleen als verwijzing in O-096-88 (`docs/status/0.9.6-vormen.md:362`) | T (met O-096-88 en PH-095-14) | het detailvak van een vel | OK, MR (vellen) | nee | geen |
| (geen nummer) "PH-092 (kubus)" en de rij "–" van 0.9.4 | V en B op de oriëntatiekubus zijn half doorzichtig; een zin in het enkelvoud ("zet hem") bij twee delen; "Rest (bruikbaar)"; "Schaal 1:10" onder aan de pagina naast een eigen schaal per beeld | "Later" (`docs/0.9.4/paginacontrole.md:73`, `:74`). "Rest (bruikbaar)" komt terug in O-096-87 | T (klein; per kaart meenemen) | per punt | OK, MR | nee | geen |
| O-091-3; GS-1, CI-1, RS2, V283, O4, O7, O9 (0.9.0) | De mal op de buitenkant; het gereedschap Sluiting; de CI en de matrix; de snelheid op de pc; de twee tests van StabApp | besloten en gebouwd (V296) of gesloten (`docs/status/0.9.1-svg.md`, tabel "Open", rij O-091-3; `docs/status/0.9.0-beeldtaal.md:913-915` en de koppen `:120`, `:145`) | dicht | – | – | – | – |
| D-1 (0.8.6) | De lussen van de losse bak steken door de tussenbodem TB1 | akkoord en hersteld in 0.8.6 (`docs/status/0.8.6-modulair.md:165`, `:179`, `:193`) | dicht | – | – | – | – |

## 5. Mechanismen: wat samen één herstel is

| Mechanisme | Punten uit dit rapport | Groep |
|---|---|---|
| Het vel en de vouw van "bak buiten bekleden" bij een opening over een hele wand | V276, F-2, (O-096-31, -35), PH-095-3, -4, -6, O-095-27 | M |
| De stand van het losse deksel bij "klaar, open" | O-095-7, O-092-4 (mat-034) | M |
| De vouw t/2 voorbij de hoek bij dik karton | O-092-4 (mat-007) | M |
| De camera met zicht in een vouwbeeld (`kiesZicht`) | `BEKEND_094` | M |
| De plaats van de maten in het snijbeeld van de inzet | O-091-1 | M |
| De lussen plat (`lusPlat` in de kern) | V37, O-095-11 (deel), PH-095-18, (O-096-38) | M |
| De lijm in beeld (arcering, loep, lijmbeeld) | B-5, D-5, PH-10, O-094-14, PH-095-7, PH-095-16 | T (B-5: besluit in HZ4) |
| Labels en verwijslijnen vrij van pijlen en lijnen | PH-9, PH-092-9, PH-094-4, -7, O-094-18, O-095-13, de rij "Schaal 1:x" | T |
| Namen en maten op het snijvel en het papiervel | O-092-9 met O-093-3, O-093-16 (b), PH-5, PH-092-7, -12, PH-095-13, -14, O-094-19 | T |
| NODIG per stap | O-9, PH-13, PH-092-10, PH-093-6, O-095-28, PH-095-2, O-091-2 (nr. 1, 2) | T |
| De legenda (W17) | PH-092-2, PH-092-11, PH-15 (rest), O-095-17, -18, -24 | T, na akkoord |
| Namen in de stuklijst | O-095-10 met PH-095-12, PH-093-4, PH-093-5, PH-092-13, PH-095-21 | T, na akkoord over "de naam mag veranderen" |
| Opmaak van de pagina | PH-093-3, PH-092-1, PH-092-4, -6 | T |
| Zinnen van oude recepten | O-095-6, -9, -12, -14, -15, -16, -19, -23, -25, PH-095-8 … -11, -15, O-092-8, O-093-14, F7 (rest), O-10, O-2 … O-4 | T |
| Tijdgrenzen en wankele tests | O-095-8, O-092-2, O-092-3, O-092-7 | T (alleen een besluit) |

## 6. Aantallen per groep

Geteld per rij van de tabellen in hoofdstuk 4 (een rij kan meer punten bevatten; een rij met twee groepen telt bij de zwaarste).

| Groep | Rijen | Welke |
|---|---|---|
| **M** | 13 | V276; F-2; O-091-1; V37 met B-5 en D-5; O-092-4; `BEKEND_094`; O-095-7; O-095-11 met PH-095-18 (het deel "door het deksel"); O-095-27; PH-095-3; PH-095-4; PH-095-6; PH-095-5 (voorstel; het plan zet het in T). Volgt de gebruiker het voorstel voor O-095-6 (a), dan 14 |
| **T** | 65 | alle andere open rijen van 4.1 tot en met 4.7 (O-095-6 telt hier); 61 van de eerste lezer en 4 toegevoegd in 4.7 |
| **L** | 9 | OM1; PH-8; PH-11, -12, -16; F8b; PH-092-8; O-094-20; O-094-4, -8; O-094-11; PH-095-17, -20 |
| **dicht** | 19 | de rijen "dicht"; daaronder O-094-13, O-094-15, O-094-16, O-094-21, O-095-5 en O-095-20; 2 toegevoegd in 4.7 |
| Totaal | 106 | |

De rijen zijn nageteld met een opdracht op de kolom "Groep" van hoofdstuk 4. De telling van de eerste lezer (M 13, T 61, L 9, dicht 17; samen 100) klopte voor 4.1 tot en met 4.6. Met de zes rijen van 4.7: M 13, T 65, L 9, dicht 19; samen 106. Open, dus voor de nieuwe tabel "Open": 87 rijen.

Rijen die een maat of de stuklijst van een bestaand ontwerp veranderen ("ja"): PH-095-3, PH-095-4, PH-095-6, PH-095-5, O-095-27. "Waarschijnlijk ja" (nakijker): V276, als het herstel van V605 wordt gevolgd (het buitenvel wordt korter; regeldocument `:3900`). "Naar de keuze" of alleen een naam: O-094-19, O-095-10 met PH-095-12, PH-093-5. "Onbekend": O-092-4 (mat-007), O-095-22, PH-095-22 (één punt). L, alleen als het gebouwd wordt: O-094-4, -8.

## 7. Keuzes voor de gebruiker bij STOP 1 (uit dit rapport)

1. `BEKEND_094` heeft geen open punt. Voorstel (a): een nieuw nummer in groep M; het herstel is `kiesZicht` (V406), na een telling vooraf. **Let op (nakijker):** als algemene regel verandert dat volgens V406 1144 van de 1476 matrixhashes (stand 0.9.4; regeldocument `:3554`). Dus drie wegen: (a1) de algemene regel, de matrix bijna helemaal om; (a2) `kiesZicht` alleen in de vouwbeelden waar BC2c nu iets vindt (hoeveel ontwerpen dat raakt, is niet geteld); (b) HZ5n geldt alleen voor `BEKEND_090`, `_091` en `_092`. Weg (b) wijkt af van EK2 (a) en kan dus alleen de gebruiker kiezen.
1b. **Toegevoegd (nakijker).** V276: mag het buitenvel van de negen ontwerpen (en van elke oude doos met één romp en een lade over een hele wand, O-096-35) de maat van V605 krijgen (korter, zonder de baan over de open kant)? Voorstel (a): ja, het is een punt van groep M en het vel klopt nu niet met de doos; (b): alleen het beeld recht, het vel blijft.
1c. **Toegevoegd (nakijker).** De besluiten V486, V605 en V406 zeggen dat het oude gebrek in oude ontwerpen blijft. Groep M (O-095-7, O-092-4, V276) en HZ5n draaien dat om. Voorstel (a): akkoord, met een nieuw V-nummer dat de oude zin vervangt.
2. PH-095-3, -4 en -6: drie besluiten over een vel (zie de rijen). Voorstel (a) per punt staat in de tabel.
3. PH-095-5 (de flap van een steun in de ladeopening): M of T. Voorstel (a): M, de flap weglaten aan dat eind.
4. O-095-6 (a) (3,5 in de zin tegen 2,8 in het vel): M of T. Voorstel (a): M, alleen de zin.
5. O-094-19: papiervellen op 0,5. Voorstel (a): alleen het getal op het vel en in NODIG gelijk maken, de vorm blijft exact (zoals PH-094-1, V442).
6. Namen in de stuklijst (O-095-10 met PH-095-12, PH-093-4, PH-093-5): mag een naam in de stuklijst van een oud ontwerp veranderen als de maat gelijk blijft? Voorstel (a): ja, met naam en reden in het changelog.
7. Nieuwe regels in de legenda en een teken "neerzetten" (W17): PH-092-2, PH-092-11, O-095-17, -18, -24, O-093-14, en de dunne oranje lijn van 4.7 (blinde lezer 0.9.3, nr. 4). Voorstel (a): de regels in de legenda wel, geen nieuw teken (O-093-14: de pijl weg).
8. B-5 en D-5 (HZ4): herstellen met een loep met arcering, of sluiten met een reden. Voorstel (a): samen met O-094-14 en PH-10 één lijmbeeld; lukt dat niet in drie pogingen, sluiten met de reden.
9. De uitgevallen punten met "later" (OM1, PH-8, PH-11, -12, -16, O-094-4, -8, -11, O-094-20): bevestigen dat zij L blijven. Voorstel (a): ja.
10. De tijdgrenzen (O-095-8, O-092-2, -3, -7): voorstel (a): houden; O-092-2 en O-096-99 zijn dezelfde test.

## 8. Punten die uit de tabel van 0.9.6 waren gevallen

Zij staan in `docs/status/0.9.4-vrije-vorm.md` ("Open") en komen in `docs/status/0.9.5-lades.md` en `docs/status/0.9.6-vormen.md` niet terug als rij.

**Genoemd door de overdracht (bevestigd):** O-092-8; O-092-9 met O-093-3; PH-092-1 … -13; O-093-14; O-093-16 (b); O-093-17 (PH-093-3 … -6); O-091-1.

**Meer, gevonden in deze stap:**

| Punt | Stond op | Bron |
|---|---|---|
| V37, B-5 | 0.9.6 (0.9.7), "bewaard" | `docs/status/0.9.4-vrije-vorm.md:473` (het plan 0.9.7 heeft het wel, als HZ4) |
| D-5 | nooit in een tabel "Open" van 0.9 | `docs/0.8.6/blinde-lezer.md:61` |
| `BEKEND_094` (BC2c, 14 ontwerpen) | nooit in een tabel "Open" | `docs/status/0.9.4-vrije-vorm.md:95`; `tests/fixtures/0.9.4/bekend-094.json` |
| O-091-2 (14 bevindingen) | later | `docs/status/0.9.4-vrije-vorm.md:467` |
| F7 (rest): PH-6, PH-7, O-6 | later | `:461` |
| OM1 | later (besloten bij STOP 3 van 0.9.0, niet gebouwd) | `:462` |
| PH-9 (R3) | later | `:463` |
| O-9, PH-13 (R7) | later | `:464` |
| O-10 | later | `:465` |
| O-1 … O-4 en PH-8 … PH-16 (de rest: O-2, O-3, O-4, PH-8, PH-10, PH-11, PH-12, PH-14, PH-15 rest, PH-16) | "per punt" | `:470`; `docs/status/0.9.0-beeldtaal.md:226-239` |
| PH-5 (R6) | open, "–" | `:471` |
| F8b | 1.0 (K3) | `:479` |
| T-1 | aan de gebruiker | `:480` |
| O-092-2, O-092-3, O-092-7 | open ("ik houd hem in het oog") | `:482`, `:483`, `:487` |
| O-094-4, O-094-8, O-094-11 | later | `:515`, `:519`, `:522` |
| de rest van PH-093-2 (de pijl in het klaar-beeld van het dekseltje van 0.8.6) | open, zonder nummer | `:508` |
| V453: "de romp [van de Ladekast] in ronde 0.9.6" | een belofte in "Voorlopig" van 0.9.5 | `docs/status/0.9.5-lades.md:342`; vervalt met EK3 (a) |
| PH-3, PH-4 (toegevoegd door de nakijker) | "klein punt" in de tabel van 0.9.0, daarna nergens meer | `docs/status/0.9.0-beeldtaal.md:900`, `:903` |
| blinde lezer 0.9.3, nr. 3, 4, 5 (toegevoegd) | nooit in een tabel "Open" | `docs/0.9.3/blinde-lezer.md:93-95` |
| "PH-092 (vel)", "PH-092 (detail)", "PH-092 (kubus)" en de rij "–" van 0.9.4 (toegevoegd) | "later"; nooit een eigen nummer | `docs/0.9.4/paginacontrole.md:69`, `:70`, `:73`, `:74` |
| G-14 van 0.9.5 (de wrijfpijl op de bodem, bij O-094-14) (toegevoegd) | in het verslag, niet in de rij van O-094-14 | `docs/0.9.5/blinde-lezer.md:99` |

**In de tabel van 0.9.6 wel aanwezig, maar met de verkeerde staat:** O-094-13 en O-094-15 (hersteld, V438 en V439), O-094-17 (alleen PH-094-4 en -7 open), O-095-5 (hersteld, V490). O-094-20 staat er in de reeks "-17 … -20" op "0.9.6 (0.9.7)" (`docs/status/0.9.6-vormen.md:267`), terwijl de tabel van 0.9.4 het op "later" zet (`docs/status/0.9.4-vrije-vorm.md:531`).

## 9. Wat in de documenten niet met elkaar klopt

- Het plan 0.9.7 (hoofdstuk 6) zet **O-095-5** in groep M; het punt is hersteld (V490).
- Het plan 0.9.7 zet "O-094-13 … -20" in groep T; O-094-13 en -15 zijn hersteld, -16 ook (V437), en O-094-20 stond op "later".
- Het plan 0.9.7 (hoofdstuk 6, groep L) noemt O-096-60; dat punt is bij STOP 3 gesloten (`docs/status/0.9.6-vormen.md:260`).
- HZ5n eist `BEKEND_094` leeg, maar geen punt in M dekt dat.
- De tabel van 0.9.4 heeft PH-092-3 … -13 twee keer, met een andere ronde: "0.9.6 (0.9.7)" (`:490`) en "later" (`:491`).
- O-096-99 heet "nieuw" (`docs/status/0.9.6-vormen.md:373`); dezelfde test viel al in 0.9.2 om (O-092-2).
- O-095-29 spreekt van "vier oude teksten" met "front plate"; `src/i18n/en.json` heeft er nu 7 regels mee (drie bij de sierkeuzes van 0.9.6, `:4069`, `:4072`, `:4083`: niet nagegaan of die bedoeld zijn).
- De overdracht (3.5) zegt over O-094-20 dat `zoalsDoos` wel wordt gebruikt: klopt (`src/boxbuilder/kern/bekleding/vouwreeks.ts:524`, `:545`).
- **Toegevoegd (nakijker).** V486, V605 en V406 leggen vast dat het oude gebrek in oude ontwerpen blijft (regeldocument `:3693`, `:3900`, `:3554`); het plan 0.9.7 zet het herstel van dezelfde gebreken in groep M en in HZ5n. De regels van stap B (27.33, 27.34) moeten zeggen dat deze drie zinnen vervallen.
- **Toegevoegd (nakijker).** V276 zegt alleen dat het vel "scheef getekend" is (een beeld); V605 laat zien dat het vel zelf ook anders wordt (676 × 94 in plaats van 803 × 94). De tabel "Open" noemde tot nu toe alleen het beeld.
- **Toegevoegd (nakijker).** De tabel van 0.9.5 zet O-094-21 op "0.9.4 (0.9.6)" (`docs/status/0.9.5-lades.md:414`); het punt is daar gesloten (onder de grens), de ronde in de laatste kolom is een schrijffout.
- V37 zegt "dat komt in 0.9 met O5": "O5" is hier het open punt van 0.8.5 (`herzien` voor alle kaarten), niet de Ladekast (zie ook de overdracht 3.6).

## Nagekeken

Door een onafhankelijke nakijker, 25 december 2026. Alleen gelezen (Read, Grep, `sed`, een kort script dat JSON leest); geen test gedraaid, niets gemeten (SD3).

**Wat ik controleerde (in de bron zelf):**

1. De vier lijsten in `tests/helpers/composities.ts:1604-1664` en `tests/fixtures/0.9.4/bekend-094.json`: 9, 2, 2 en 14 ontwerpen; 10 × 2 + 5 + 3 + 5 + 5 = 38 bevindingen van BC2c. Klopt.
2. Alle 26 matrixontwerpen van de lijsten staan in `tests/referenties/matrix-088.json`; `bakkentoren@standaard` niet. De lijsten overlappen niet. Klopt.
3. De regelnummers van de tabel "Open" van 0.9.4 (`docs/status/0.9.4-vrije-vorm.md:461-532`): elke rij die het rapport noemt, staat op de genoemde regel.
4. De tabellen "Open" van 0.9.5 (`:408-425`) en 0.9.6 (`:262-376`): geen rij voor O-091-…, O-092-8, -9, O-093-…, PH-092-…, PH-093-…, V37, B-5, OM1, PH-9 (Grep). De drie fouten van de overdracht kloppen: V438 (`:524`), V439 (`:526`), O-094-17 (`:528`), V490 (`docs/status/0.9.5-lades.md:419`).
5. V37 (regeldocument `:3046`), B-5, D-1 en D-5 (`docs/0.8.6/blinde-lezer.md:36`, `:57`, `:61`): de letterlijke tekst klopt.
6. De code: `lusPlat` alleen in `drie-d/` (`lus.ts:14`, `weergave.ts:9`, `:390`, `:398`); `kiesZicht` met de zin over `BEKEND_094` (`bekleden/index.ts:1326-1327`); `"plateau.laag1"` (`bekleden/index.ts:1128`); `zoalsDoos` (`vouwreeks.ts:524`, `:545`); `dekselMaten` (`kern/stand.ts:249`); `LUSJE.breedte` 6 (`kern/bouwstenen/lade.ts:57`); 7 regels met "front plate" in `src/i18n/en.json`. Klopt.
7. De zeven testbestanden die de lijsten vasthouden, met hun regels. Klopt; vier andere noemen de lijsten alleen in commentaar (toegevoegd in hoofdstuk 2).
8. Het plan 0.9.7, hoofdstuk 6 (`:149-151`): O-095-5 in M, "O-094-13 … -20" in T, O-096-60 in L; O-096-60 is gesloten (`docs/status/0.9.6-vormen.md:260`, `:1032`). Klopt.
9. De regels van `docs/0.9.5/blinde-lezer.md` (`:93-98`, `:113-115`, `:158-165`, `:268-274`), `docs/0.9.5/paginacontrole.md` (`:75-86`, `:96-116`, 17 rijen onder PH-095-22), `docs/0.9.2/paginacontrole.md` (`:43-63`), `docs/0.9.1/blinde-lezer.md:56-69` (14 rijen), `docs/0.9.0/blinde-lezer.md:151-154`. Klopt.
10. De telling per groep, met een eigen opdracht op de kolom "Groep": 100 rijen in 4.1 tot en met 4.6 (M 13, T 61, L 9, dicht 17). Klopt.
11. De getallen "5 ontwerpen" (PH-095-3) en "7 ontwerpen" (PH-095-6), V486, V474, V605, V313, V294, V276 in het regeldocument.

**Wat fout was en is hersteld:**

- Vier regelnummers in `docs/status/0.9.0-beeldtaal.md` stonden twee te laag (PH-8 `:228`, PH-10 `:230`, PH-11 `:231`, PH-12 `:232`, PH-16 `:236`; de tabel `:226-239`).
- "PH-092 en PH-093-3 komen in 0.9.6 voor in O-096-87 en -88": PH-093-3 staat nergens in `docs/status/0.9.6-vormen.md`; `:361` noemt PH-094-1, `:362` noemt "PH-092 (detail)".
- `BEKEND_092`, mat-007: de losse "12" in de lijst van beelden is het aantal bevindingen, geen beeld (zes beelden, 12 bevindingen).
- V276, kolom "Maat/stuklijst": "nee … onbekend" is "waarschijnlijk ja" geworden, met V605 als bron. Daardoor is er een keuze bij (1b).
- D-1 van 0.8.6 stond als "niet nagegaan"; het is dicht.
- `kiesZicht` voor alle ontwerpen stond als "niet nagegaan, waarschijnlijk meer": V406 geeft het getal (1144 van 1476 matrixhashes, stand 0.9.4).
- De aantallen: T 61 → 65, dicht 17 → 19, totaal 100 → 106, open 83 → 87.

**Wat ik toevoegde:** hoofdstuk 4.7 (zes rijen: vier open in T, twee dicht); de uitbreidingen bij PH-093-4, PH-092-4/-6, O-094-14, PH-095-5 en PH-095-21; de keuzes 1b en 1c; drie regels in hoofdstuk 9; vier rijen in hoofdstuk 8.

**Wat onzeker blijft (niet bevestigd):**

- Of V276 de maat van het vel van de negen ontwerpen werkelijk verandert: afgeleid uit V605, niet nagemeten.
- Hoeveel matrixregels en referenties elk herstel van groep M vandaag verandert (`kiesZicht`, `dekselMaten`, V605 voor één romp, BK1 bij PH-095-6, de flap van PH-095-5): niets geteld. Het getal 1144 is van 0.9.4, toen de matrix 1476 ontwerpen had.
- Of de punten van vóór 0.9.5 vandaag nog zo in de beelden staan: alleen de zes plaatsen in de code van punt 6 zijn nagekeken. De 14 bevindingen van O-091-2, de 17 rijen onder PH-095-22, PH-3 en PH-4 zijn niet op de pagina bekeken.
- De groep van PH-095-5 (M of T), O-095-6 (a) (M of T) en O-095-22 (T, of M als het vel anders moet): voorstellen, geen besluit.
- "T-1 is dicht door SM3" geldt alleen als de gebruiker EK1 (a) volgt; het blijft een zaak van de gebruiker.
- Of blinde lezer 0.9.3 nr. 5 (een klaar-beeld zegt niet wat je moet doen) een punt is of zo bedoeld (MT54).
- PH-095-21: de ontbrekende sleutel is een aanwijzing uit `nl.json`, niet gevolgd tot in de code die de titel van het vel maakt.
- De open punten van 0.8.x (de tabellen "Open" van `docs/status/0.8.7-inzet.md` en `0.8.8-herstel.md`) zijn niet rij voor rij nagelopen; alleen D-1, V37, B-5 en D-5.
- De schermtests O-092-2 en O-092-7: niet nagegaan of zij na 0.9.2 nog zijn omgevallen, behalve O-096-99 voor MO5.
