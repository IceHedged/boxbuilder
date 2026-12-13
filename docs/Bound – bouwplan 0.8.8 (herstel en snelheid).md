# Bound – bouwplan 0.8.8: herstel en snelheid

**Datum:** 12 december 2026.
**Voor:** Claude Code (uitvoering, in een cloudsessie) en de gebruiker (besluiten).
**Vorige documenten:** het bouwplan 0.8.7 (deel A en B), `docs/status/0.8.7-inzet.md`, `docs/0.8.7/blinde-lezer.md`, het regeldocument (H25, H27, H28, H29, H30).
**Bekeken voor dit document:** de repo op 12 december 2026 (`main` op `a793438`, tag `v0.8.7`, de branch `claude/upbeat-keller-qqiita`), een eigen run van `npm test` met de tijd per bestand, de CI-run van `main`, vier pagina's uit de PDF's van 0.8.7, de worker van de controle en `kern/instructie/proef.ts`.

---

## 0. Samenvatting

- 0.8.8 heeft twee doelen: **herstel** van de open punten van 0.8.7 en **snelheid**. 0.8.8 bouwt geen nieuwe functie.
- Alle functies die klaarliggen, zijn bewaard voor 0.9 (2.1).
- Eerst de snelheid, dan het herstel. Werk aan de snelheid verandert geen uitvoer; dat is alleen te bewijzen als de beelden in die stappen gelijk blijven.
- Elke meting staat naast een nulmeting van dezelfde machine, zonder andere belasting.
- Het herstel van de tekeningen gaat per mechanisme, niet per punt. Elk mechanisme krijgt een controle die het punt daarna bewaakt.
- Drie stops. De sessie draait in de cloud, zoals 0.8.7.

---

## 1. Uitgangspunt

| Onderwerp | Staat op 12 december 2026 |
| --- | --- |
| Versie | 0.8.7 staat op `main` (`a793438`), met de tag `v0.8.7` en een release met de .msi. De repo is openbaar. |
| Niet op `main` | Drie commits op `claude/upbeat-keller-qqiita`: de blinde lezer van stap L, het bijgewerkte statusbestand en het opwarmen van de app vóór de UI-tests. |
| Tests | `npm test`: 5007 groen, 51 overgeslagen, 0 rood (187 bestanden). `npm run check`: 0 fouten. Referenties: 33. `test:zwaar:boxbuilder`: 116 groen. |
| Matrix | 1150 van 1150. |
| Playwright | Linux: 196 groen, 1 rood (EX5), 22 overgeslagen. De reeks `snelheid`: MU47 rood in de cloud (3 van 3). |
| Kaarten | 30; 10 in de groep Modulair. |

Metingen van de snelheid:

| Meting | 0.8.6, pc van de gebruiker | Cloud (4 kernen) | Machine met 2 kernen | CI (Windows) |
| --- | --- | --- | --- | --- |
| `npm test`, wandtijd | 39 s | 108–181 s (de code van 0.8.6: 130 s) | 401 s | 211 s |
| Controle in de worker, grootste voorbeeld | 1,3–1,4 s | 2,4–2,6 s (de code van 0.8.6: 2,3 s) | – | – |
| Matrix | 11 min (840 ontwerpen) | 36 min (1150 ontwerpen) | – | niet in de CI |
| Een hele CI-run | – | – | – | 21 min: tests 3,5, zware tests 3,4, UI-rooktest 10, .msi 2 |

Wat de eigen run van `npm test` laat zien (machine met 2 kernen):

- De 10 traagste bestanden zijn 56 % van de testtijd; de 20 traagste 77 %.
- De vijf traagste: `h9-handleiding-template` (27 s), `h27-herstel-087` (22 s), `stab/s10-stappenblad-kop` (18 s), `h27-modules` (17 s), `h17-h19-handleiding` (17 s).
- Boxbuilder is 257 s van de 296 s testtijd. De trage tests maken alle een hele handleiding van een template.
- 74 tests duren daar langer dan 1 s.

Wat de code laat zien:

- De worker rekent bij elke wijziging het hele ontwerp opnieuw: `berekenTemplate`, `maakBeeldmodel`, alle beeldcontroles. Het beeldmodel is ongeveer de helft van de tijd; de controles zijn de andere helft (BC8 ongeveer 20 %).
- `oordeel` rekent `handleidingStappen` nog een keer uit na `beeldproef`.
- Er is één vraag tegelijk. Een nieuwe wijziging wacht tot het antwoord op de oude vraag er is.

**Schatting voor de pc van de gebruiker.** De cloud is 1,7 tot 3,3 keer trager dan de pc. 0.8.7 voegt op de oude voorbeelden 0 tot 7 % toe. De pc haalt de grenzen (45 s en 2 s) dus waarschijnlijk nog, met weinig marge. De gebruiker meet dit (bijlage 2).

Lessen uit 0.8.7:

| # | Les | Gevolg in 0.8.8 |
| --- | --- | --- |
| LS12 | De CI startte vier dagen niet. De stappen F t/m L hadden geen Windows-controle. | Een CI-run zonder stappen is een reden om te stoppen (W7). De CI draait niet meer voor een push met alleen documenten (K5). |
| LS13 | Het statusbestand op `main` zegt "niet samengevoegd". Drie commits kwamen na het samenvoegen op een andere branch. | Push alleen naar de werkbranch. De laatste commit van elke beurt is het statusbestand (W13). |
| LS14 | De rekentijd is gemeten op een andere machine en soms onder belasting. | Meetregels SD1–SD6: dezelfde machine, zonder belasting, naast de nulmeting. |
| LS15 | Ongeveer 30 kleine punten van de blinde lezer bleven per stap staan. | Herstel per mechanisme, met een controle die het punt bewaakt (6.3). |

---

## 2. Omvang

| In 0.8.8 | Niet in 0.8.8 |
| --- | --- |
| Snelheid van de controle tijdens het ontwerpen (de worker) | Een nieuwe module, een nieuw gereedschap, een nieuwe kaart, een nieuw veld in het bestand |
| Snelheid van `npm test` en van de matrix | Een controle weghalen, een grens ruimer maken, een steekproef kleiner maken |
| Een zuinige CI | De .msi lokaal bouwen |
| Een meetopdracht die op elke machine dezelfde tabel geeft | Alles uit 2.1 |
| Herstel: de open punten van 0.8.7 (hoofdstuk 6) | `herzien` voor de oude kaarten |

### 2.1 Bewaard voor 0.9

De gebruiker heeft op 12 december 2026 besloten: 0.8.8 is alleen herstel en snelheid; de functies blijven bewaard voor 0.9.

| # | Functie | Bron |
| --- | --- | --- |
| F1 | Klepstop; valse bodem; schuifdeksel; valklep | 27.10 |
| F2 | Lade in een losse bak; niveaus of bakken in een lade; frontplaat aan een lade in een cel | 27.10 |
| F3 | Lades boven elkaar aan dezelfde kant, zoals de Ladekast | BL1, I15 |
| F4 | Deurtje in een schot; een gat dat geen rechthoek is; een venster dat geen rechthoek is; spiegel | 30.2 |
| F5 | Een SVG-pad inlezen als uitsnede | BL2, I16 |
| F6 | Plateau van grijsbord met een verdiept bed; de cel neemt de maat van het voorwerp over | 29.6, I14, MR8 |
| F7 | Pen en lus op de Magneetdoos; magneetfolie | 28.6 |
| F8 | Eigen borddikte per module of drager; schotten die schuin of gebogen dragen | 27.10 |
| F9 | `herzien` voor de oude kaarten; kraagdoos en chitsu | 27.10 |
| F10 | Toren, zwenkniveaus, ladetoren; de oude templates omzetten; eigen modules | plan 0.8.5, fase 6 |
| F11 | Losse tussenwand; sierkeuzes; looprichting per deel en tegenkasjeren; een vouwsymbool voor alle vouwbeelden | I3, I11, I12, E-3 |

| # | Regel |
| --- | --- |
| FB1 | Bouw geen functie uit deze tabel in 0.8.8, ook niet "alvast". |
| FB2 | Claude Code zet in stap B in de tabellen "Later" van het regeldocument (27.10, 28.6, 29.6, 30.2) bij elke rij van F1–F11 de waarde "0.9 (kandidaat)". Een test controleert dat geen rij verdwijnt. |
| FB3 | F1–F11 staan in de tabel "Open" van het statusbestand met de staat "bewaard". Het plan 0.9 kiest eruit. |
| FB4 | De verwijzingen `// BL1` en `// BL2` in de code blijven staan. |

---

## 3. Keuzes voor de gebruiker

Elke keuze heeft een voorstel. **Zonder antwoord geldt het voorstel.** De gebruiker kan een keuze veranderen vóór de start, of bij STOP 1.

| # | Keuze | Voorstel | Waarom |
| --- | --- | --- | --- |
| K1 | **Volgorde.** | Nulmeting → snelheid → herstel. | Snelheid verandert geen uitvoer. Het bewijs is schoon zolang het herstel de beelden nog niet heeft veranderd. |
| K2 | **Wachten bij een stop.** | Claude Code wacht bij STOP 1, STOP 2 en STOP 3. Tussen de stops wacht hij niet (W6). | Zoals 0.8.7. |
| K3 | **Onthouden tussen twee wijzigingen** (AR9: de controle per onderdeel). | Alleen bouwen als het doel SD7 na stap C niet is gehaald, of als de meting van de gebruiker op Windows bij STOP 2 boven 2 s is (bijlage 2; besluit V198 van 0.8.7). | Dit is het grootste risico: een oud oordeel bij een nieuw ontwerp. Eerst de winst zonder risico. |
| K4 | **Een trage test verplaatsen naar de zware tests.** | Nee. Alleen met naam en reden bij STOP 2, en alleen als de CI de test daar draait. | Een verplaatste test draait niet meer bij `npm test`. |
| K5 | **Zuinige CI.** | Ja: een nieuwe push breekt de lopende run van dezelfde branch af; een push met alleen documenten start geen run. | De sessie pusht na elke stap, vaak alleen het statusbestand. Elke run kost 21 minuten op Windows. |
| K6 | **V100** (een eigen ronde voor de laatste wand van een strook met openingen). | Eén poging, met een schets van de beelden vóór en na bij STOP 1. Lukt het niet binnen W10: sluiten, met de reden in het regeldocument. | Het punt is twee keer geprobeerd en teruggedraaid. |
| K7 | **Maten op het vel vouwkarton.** | Elke maat is een veelvoud van 0,5. De zijde gaat naar beneden op 0,5; de inzet wordt ten hoogste 0,25 lager. | Het vel toont nu 34,25 en 162,25. Een kwart millimeter is niet af te tekenen (H1.1). |
| K8 | **Nieuwe tekens.** | Een symbool "controleer" (een vinkje in een cirkel). Een middenlijn (streep-punt) bij een maat "uit het midden". Nummers 1, 2 bij pijlen met een volgorde. Claude Code toont elk teken als schets bij STOP 1. | Een tekening verandert alleen met akkoord van de gebruiker (W4 van CLAUDE.md). |
| K9 | **O1: de flap van 1 mm boven een opening tot de bovenrand.** | Het gat in het buitenvel loopt ook tot de bovenrand; het papier slaat alleen om de twee zijden en de onderkant van de opening. Schets bij STOP 1. | Het regeldocument heeft hier geen regel. |

---

## 4. Onbeheerd draaien in de cloud

CL1 t/m CL14 van het bouwplan 0.8.7 (deel A, hoofdstuk 4) blijven gelden. Aanvulling:

| # | Regel |
| --- | --- |
| CL15 | **Begin.** Dit bouwplan staat op de branch `plan-0.8.8`. Die branch bevat `main` van 12 december en de drie commits van `claude/upbeat-keller-qqiita`. Maak de branch `0.8.8-herstel` van `plan-0.8.8`. Is `main` daarna veranderd, voeg `main` dan eerst samen in de nieuwe branch en meld het. Open een concept-pull-request naar `main`. |
| CL16 | **Eén branch.** Push alleen naar `0.8.8-herstel`, ook als de sessie zelf een andere branchnaam voorstelt. Het pull request komt van deze branch. Mag de sessie niet naar `0.8.8-herstel` pushen, dan pusht zij naar de branch die zij wel mag gebruiken, altijd dezelfde. Zij noemt die branch in de eerste regel van het statusbestand en in het pull request. |
| CL17 | **De CI moet starten.** Lees na elke push bij een stop de run (`gh api repos/IceHedged/boxbuilder/actions/runs?branch=0.8.8-herstel&per_page=3`). Een run zonder stappen: stop en meld het (W7). |
| CL18 | **Meten in de cloud.** De machine van een nieuwe sessie kan anders zijn. Na het hervatten meet Claude Code de nulmeting van SD2 opnieuw op de code van `v0.8.7` (een eigen werkmap) vóór hij een nieuwe meting vergelijkt. |

---

## 5. Snelheid

### 5.1 Meetregels

| # | Regel |
| --- | --- |
| SD1 | **Eén meetopdracht:** `npm run meet`. Zij draait de proef van de worker (`oordeel` met `berekenTemplate`, zoals `handleiding.worker.ts`) op de 14 voorbeelden van de tabel in "Stap K" van het statusbestand 0.8.7. Per voorbeeld: één keer opwarmen, dan vijf keer; de uitkomst is de mediaan. De opdracht splitst de tijd in: template, beeldmodel, beeldcontrole, BC8, extra. Zij schrijft `docs/0.8.8/snelheid/<naam>.json` en toont een tabel. `<naam>` is de waarde van `MEET_NAAM` (bijvoorbeeld `cloud-nul`, `cloud-stap-c`, `pc`). |
| SD2 | **Nulmeting** (stap A), op de code van `v0.8.7`: `npm run meet`; de wandtijd van `npm test` (drie keer, de mediaan) met de tijd per bestand (`--reporter=json`); de wandtijd van de matrix; de reeks `snelheid` van Playwright; de tijd van de export van de PDF van de grootste kaart. |
| SD3 | **Geen andere belasting** tijdens een meting. Geen matrix op de achtergrond, geen tweede spoor. |
| SD4 | Een meting na een stap staat in het statusbestand **naast de nulmeting van dezelfde sessie**, met het percentage. |
| SD5 | De rekentijd is ook in de app te zien: de tooltip van de chip Handleiding in de statusbalk toont "Rekentijd: … ms". In 0.8.7 staat de rekentijd alleen in het attribuut `data-ms`; de gebruiker ziet haar niet. |
| SD6 | Een grens in een test (2 s voor MU11 en MU47; 1 s per test; 45 s voor `npm test` op de pc) verandert niet. |

### 5.2 Doelen

| # | Doel | Maat |
| --- | --- | --- |
| SD7 | **De controle tijdens het ontwerpen.** | Elk van de 14 voorbeelden: ten hoogste 70 % van zijn nulmeting (streven: 50 %). MU47 is groen in de cloud. |
| SD8 | **Van wijziging tot oordeel.** | Bij twee wijzigingen kort na elkaar: ten hoogste de rust van 400 ms plus één rekentijd, gerekend vanaf de laatste wijziging. Nu kan het twee rekentijden duren. |
| SD9 | **`npm test`.** | De wandtijd is ten hoogste 70 % van de nulmeting. Het aantal tests is niet lager. |
| SD10 | **De matrix.** | De wandtijd is ten hoogste 60 % van de nulmeting, met dezelfde 1150 ontwerpen. |
| SD11 | **De CI.** | Een push met alleen documenten start geen run. Een nieuwe push breekt de oude run van dezelfde branch af. Een hele run duurt niet langer dan de nulmeting. |
| SD12 | **De export.** | De PDF van de grootste kaart is niet trager dan de nulmeting. |

Is een doel na de kandidaten van 5.3 niet gehaald, dan meldt Claude Code de meting en het profiel bij STOP 2. De gebruiker beslist.

### 5.3 Kandidaten, in deze volgorde

Stap A maakt eerst een profiel (`node --cpu-prof` op de proef van de Sieradendoos en de Doos met venster). Stap B toont de tien plaatsen waar de meeste tijd zit. De volgorde hieronder is van weinig naar veel risico.

| # | Kandidaat | Raakt |
| --- | --- | --- |
| SD13 | **Dubbel werk in één run.** Reken `handleidingStappen`, `handleidingVlakken` en de veelhoeken van een beeld één keer per run en geef ze door. | worker, tests, matrix, export |
| SD14 | **De zwaarste plaatsen uit het profiel** (de BSP-volgorde, het raster, BC8). Dezelfde uitkomst, minder werk. | worker, tests, matrix |
| SD15 | **Gelijke beelden één keer controleren.** Twee beelden met dezelfde inhoud (gelijke onderdelen, × n) geven hetzelfde oordeel. | worker, matrix |
| SD16 | **Tests.** Een testbestand dat dezelfde template meer keren uitrekent, deelt de uitkomst via één helper. Geen test verdwijnt. `isolate: false` alleen met het bewijs dat alle tests gelijk blijven. | `npm test` |
| SD17 | **De matrix in delen naast elkaar** (`vitest --shard`), met één opdracht die de delen start en de rode gevallen verzamelt. | matrix |
| SD18 | **De CI** (K5): `concurrency` met afbreken per branch; `paths-ignore` voor `docs/**` en `*.md` bij een pull request. Een push naar `main` en een tag draaien altijd. | CI |
| SD19 | **Een verouderde vraag afbreken** (SD8). Claude Code meet eerst en kiest de eenvoudigste weg die het doel haalt. | worker |
| SD20 | **Onthouden tussen twee wijzigingen** (AR9), alleen volgens K3. De sleutel is de inhoud van alles wat een onderdeel of beeld bepaalt, niet een naam of een nummer. | worker |

### 5.4 Bewijs dat de uitvoer gelijk is

| # | Regel |
| --- | --- |
| SD21 | **Matrixhash.** Stap A schrijft van elk van de 1150 ontwerpen de hash van het beeldmodel en de lijst fouten van de proef naar `tests/referenties/matrix-088.json`. |
| SD22 | Na elke stap van de snelheid (C, D, E) is die lijst gelijk, voor alle 1150 ontwerpen. De 33 referenties zijn gelijk. Een verschil is een fout van de stap, geen nieuwe verwachting. |
| SD23 | Met SD20: een test rekent van elk ontwerp van de matrix het oordeel met en zonder onthouden. De twee zijn gelijk. Een tweede test past op elk voorbeeld 20 willekeurige wijzigingen toe (vaste seed) en vergelijkt na elke wijziging. |
| SD24 | G6 blijft: er is één weg naar een oordeel. De matrix, de worker en `npm run meet` gebruiken dezelfde functie. |

---

## 6. Herstel

Claude Code schrijft elke regel van 6.2 en 6.3 in stap B uit in het regeldocument (27.22 en H25), met een voorbeeld dat een test narekent. De nummers lopen door na HS10.

### 6.1 Repo en proces

| # | Regel |
| --- | --- |
| HS11 | Het statusbestand van 0.8.7 krijgt bovenaan één regel: samengevoegd in `main` op 12 december 2026 (pull request #14 en #15), tag `v0.8.7`, release met de .msi. De zin "niet samengevoegd, geen tag" vervalt. |
| HS12 | **O3.** De Playwright-test EX5 leest de naam van de download op een manier die op Linux en op Windows werkt. De tests erna draaien weer. Ligt de fout in de app, herstel dan de app. |
| HS13 | **K-8.** In het contactblad valt "Schaal 1" niet meer onder het paginanummer. |

### 6.2 Maat, constructie en bediening

| # | Regel |
| --- | --- |
| HS14 | **De straal in de uitsnede-editor.** Bij een afgeronde rechthoek zonder eigen straal toont het veld nu 0; de kern rekent met 5 (V146). Het veld toont de waarde waarmee de kern rekent. Gevonden in `Uitsnedeeditor.svelte` (`u.straal ?? 0`) tegen `bouwstenen/uitsnede.ts` (`u.straal ?? UITSNEDE.straal`). |
| HS15 | **E-5** (K7). Elke maat op het vel vouwkarton en in de beelden van de inzet is een veelvoud van 0,5. De som van de delen is gelijk aan het geheel. |
| HS16 | **O1** (K9). Een opening die tot de bovenrand loopt, heeft in het buitenvel geen flap aan de bovenkant. |
| HS17 | **O2.** Onderzoek "ST1b raakt niets" (BC23, BC34) bij een basisdoos van binnen 113 × 78 × 100 met een lade voor of achter. Herstel de oorzaak. Is het ontwerp niet te bouwen, dan weigert het gereedschap met reden en remedie. |
| HS18 | **I-5.** Het vel van een aanslag met uitstek volgt de vorm van het uitstek. |
| HS19 | **V100** (K6). |
| HS20 | **De naam van de inzet.** Het vel noemt de inzet VK1; het beeld en de zin noemen hem "inzet" ("Zet inzet recht in vak 1"). Het beeld en de zin gebruiken de code, zoals bij elk ander deel. |

### 6.3 Tekeningen, per mechanisme

Elk mechanisme krijgt, waar dat kan, een beeldcontrole met het volgende vrije nummer (na BC34). De controle loopt over de hele matrix.

| # | Mechanisme | Punten van de blinde lezer |
| --- | --- | --- |
| HS21 | **De legenda is compleet.** Elk symbool, elk pijlsoort en elk materiaal in de beelden van een handleiding staat in de legenda van die handleiding: "merk" (potlood met stip), de pijl met krul van een lip, de folie, het staal Vouwkarton. Het teken ⟲ in de onderdelenlijst wordt het getekende symbool "meet na". | G-1, K-2, K-5, J-8, L-1 |
| HS22 | **Het symbool "controleer"** (K8) bij elke proef. In het proefbeeld van de magneten blijft het magneetvlak te zien. | L-3, H-4, K-3 |
| HS23 | **Een maat heeft twee zichtbare einden.** Elke maatlijn begint en eindigt op een getekende lijn. Een maat "uit het midden" heeft een middenlijn (K8). Een loep met een maat toont de twee lijnen waar de maat tussen ligt. | H-2, B-7, I-3, G-5 |
| HS24 | **Een loep op een deel van een vlak.** De lijm op een lijmlip en de stip op een magneet staan in een loep, groot genoeg om te lezen. | D-1, L-4, K-2 |
| HS25 | **Elk deel in een beeld heeft zijn code.** Ook de gastheer waar een deel tegen komt, de plaat in "gat snijden", elk exemplaar in een snijbeeld, de platen op de pagina's van de kast binnen, en een deel dat grijs is. | B-8, B-11, J-5, J-6, K-7, K-6 |
| HS26 | **Een label ligt vrij.** Geen label onder een symbool, tegen een loep, tegen een ander label of tegen het vierkantje van een loep. De lijn van een naam wijst naar het eigen deel. | K-6, G-7, en "MV1" onder het symbool in Theedoos met magneten 19c |
| HS27 | **Het beeld toont de staat van het werk.** Een inkeping blijft getekend tot de magneet erin ligt. De randen van een gat op een vel verschijnen pas na het insnijden. Lijm op een omgedraaid deel is gearceerd. | H-3, J-7, B-6 |
| HS28 | **Volgorde bij meer pijlen** (K8). Hebben de pijlen van één beeld een volgorde, dan staan er nummers bij. | B-9 |

### 6.4 Bevindingen van de gebruiker

| # | Regel |
| --- | --- |
| HS29 | De gebruiker test de .msi van 0.8.7 op Windows (bijlage 2). Elke bevinding die hij vóór de start of bij een stop geeft, krijgt een nummer (U-1, U-2, …) in de tabel "Open". Een fout herstelt Claude Code in stap F, met een test die eerst rood is. Een wens voor een functie gaat naar 2.1 (bewaard voor 0.9). Een bevinding na STOP 2 die een beeld verandert, gaat naar stap G of H. |

### 6.5 Gesloten zonder wijziging

Deze punten van de blinde lezer krijgen in het statusbestand de staat "gesloten, geen wijziging", met de reden uit `docs/0.8.7/blinde-lezer.md`: D-2, D-3, D-5, D-7, E-1, E-2, E-4, G-2, G-3, G-4, G-6, H-5, I-2, I-4, K-4. E-3 is bewaard (F11).

---

## 7. Grenzen

G1 t/m G14 van de vorige bouwplannen blijven gelden. Aanvulling:

| # | Regel |
| --- | --- |
| G15 | **Snelheid verandert geen uitvoer.** In de stappen C, D en E verandert geen referentie, geen beeld, geen zin en geen maat (SD22). |
| G16 | **Geen controle minder.** Geen beeldcontrole, invariant of test verdwijnt of wordt ruimer. Geen steekproef wordt kleiner. Het aantal tests van `npm test` daalt niet. |
| G17 | **Geen nieuwe functie.** Het bestand `.boxbuilder` houdt zijn vorm. Het register van de modules en de lijst gereedschappen zijn gelijk aan 0.8.7. |
| G18 | **Een herstel verandert een referentie alleen in zijn eigen stap**, met naam en reden in het changelog. Na de stappen F, G en H schrijft Claude Code `matrix-088.json` opnieuw en noemt hij het aantal ontwerpen dat veranderde. |
| G19 | **De winst blijft.** Na het herstel (stap I) gelden de doelen SD7, SD9 en SD10 nog. Een nieuwe beeldcontrole die een doel breekt, wordt sneller gemaakt, niet weggelaten. |

---

## 8. Tests

MT1 t/m MT39 blijven gelden. Nieuw:

| # | Test |
| --- | --- |
| MT40 | **Nulmeting** (stap A): de cijfers van hoofdstuk 1 en SD2. Elk verschil met 0.8.7 heeft een oorzaak. |
| MT41 | **Gelijke uitvoer** na elke stap van de snelheid: SD22; met SD20 ook SD23. |
| MT42 | **`npm run meet`** draait op Linux en op Windows en geeft dezelfde tabelvorm. Een test controleert dat de opdracht dezelfde functie gebruikt als de worker (SD24). |
| MT43 | **MU47 en MU11** zijn groen in de cloud, met de grens van 2 s. |
| MT44 | **SD8:** een test van `handleidingcontrole.ts` met twee wijzigingen kort na elkaar. |
| MT45 | **Herstel.** Elke regel HS11–HS28 en elke fout van HS29 heeft een test die eerst rood is (`tests/h27-herstel-088.test.ts`, `tests/h25-tekening-088.test.ts`). |
| MT46 | **Nieuwe beeldcontroles** (6.3) op elk ontwerp van de matrix: 0 fouten. Vindt een controle een fout in een oud beeld, dan is dat een punt van herstel in dezelfde stap. |
| MT47 | **Playwright:** de straal in de uitsnede-editor (HS14); EX5 en de tests erna op Linux (HS12). |
| MT48 | **Blinde lezer** per mechanisme van 6.3: de beelden van de punten in de derde kolom, opnieuw gelezen. |
| MT49 | **Bewaard:** de rijen F1–F11 en BL1, BL2 staan in het regeldocument (FB2). |

---

## 9. Werkplan

| Stap | Inhoud | Klaar als |
| --- | --- | --- |
| **A** | Start. CL15–CL17: de branch, het concept-pull-request, de CI start. HS11. `npm run meet` (SD1). De nulmeting (SD2, MT40), het profiel, de matrixhash (SD21). | De cijfers staan in het statusbestand. |
| **B** | Voorstellen. Uit het profiel: de tien zwaarste plaatsen en de verwachte winst per kandidaat. Het regeldocument: concept 27.22 (HS14–HS20) en de aanvulling op H25 (HS21–HS28), elk met een voorbeeld. Schetsen in `docs/0.8.8/schets/`: het symbool "controleer", de middenlijn, de pijlen met nummers, de loep op een lijmlip, het buitenvel van O1, de beelden van V100 vóór en na. FB2. | **STOP 1.** De gebruiker ziet de nulmeting, het profiel, de regels, de schetsen en K1–K9. |
| **C** | Snelheid van de kern: SD13, SD14, SD15. Na elke kandidaat: MT41 en `npm run meet`. | SD22. De tabel vóór en na. |
| **D** | Snelheid eromheen: SD16 (tests), SD17 (matrix), SD18 (CI), SD19 (verouderde vraag). | **STOP 2.** De tabel met alle doelen SD7–SD12: nulmeting, nu, percentage. De gebruiker kan `npm run meet` op Windows draaien (bijlage 2). |
| **E** | Alleen volgens K3, of als de gebruiker het bij STOP 2 vraagt: SD20 met SD23. | SD7 gehaald; MT41. |
| **F** | Herstel van maat, constructie en bediening: HS12–HS20. De bevindingen van de gebruiker (HS29). | Matrix 0 rood. Blinde lezer op de gewijzigde beelden. De gewijzigde referenties met naam. |
| **G** | Tekeningen 1: HS21, HS22, HS25. | Matrix 0 rood met de nieuwe controles. Blinde lezer (MT48). |
| **H** | Tekeningen 2: HS23, HS24, HS26, HS27, HS28. | Matrix 0 rood. Blinde lezer (MT48). |
| **I** | De hele matrix. Alle PDF's van 0.8.7 opnieuw in `docs/0.8.8/pdf/`, met contactbladen. Eén Engelse PDF. Eigen controle van elke pagina van drie kaarten. De snelheid opnieuw (G19). De tabel "Open": elk punt van 0.8.7 heeft een staat. | **STOP 3.** |
| **J** | Opruimen. Nieuwe referenties. Changelog. Versie 0.8.8. Het pull request van concept naar "klaar voor beoordeling". Niet samenvoegen. | Pull request "0.8.8: herstel en snelheid". |

W1 t/m W12 van het bouwplan 0.8.7 (deel B, hoofdstuk 12) blijven gelden. Staat een nummer hieronder, dan geldt deze tekst. W13 t/m W15 zijn nieuw.

| # | Regel |
| --- | --- |
| W1 | Begin elke stap van het herstel met de tests (rood). Begin elke stap van de snelheid met de meting. |
| W2 | De matrix is 0 rood vóór de volgende stap begint. Is zij bij een stop niet 0, dan staat dat in de eerste regel van het rapport. |
| W3 | De blinde lezer leest de gewijzigde beelden van een stap in die stap. Hij ziet de implementatie niet. |
| W6 | Een open vraag tussen twee stops stopt de sessie niet. Claude Code kiest zijn voorstel, noemt het "voorlopig" en schrijft het met een V-nummer (vanaf V200) in het statusbestand en in het regeldocument. |
| W7 | **Wel stoppen, ook tussen de stops:** de matrixhash verandert in stap C, D of E; een controle of grens moet ruimer om een doel te halen; een CI-run heeft geen stappen; een functie uit 2.1 lijkt nodig; een oude referentie verandert buiten G18. |
| W8 | Bij een stop: alles vastleggen en pushen; het rapport in het statusbestand en als commentaar in het pull request; dan wachten. |
| W10 | Blijft een fout na drie pogingen, dan schrijft Claude Code wat hij probeerde en zag, zet het punt in de tabel "Open" en gaat verder met een stap die er niet van afhangt. |
| W13 | De laatste commit van elke beurt is het statusbestand. De tabel bovenaan (stap, staat, laatste commit) klopt altijd met de branch. |
| W14 | Een kandidaat van de snelheid die minder dan 3 % wint en de code moeilijker maakt, gaat terug. Meld het in het changelog. |
| W15 | Het herstel volgt de volgorde van 6.2 en 6.3. Is de tijd op, dan stopt Claude Code na een hele stap en meldt hij wat open blijft. |

**Agents.** De hoofdsessie doet A t/m E zelf, na elkaar: tijdens een meting loopt er niets anders (SD3). Na STOP 2 mogen G en H in een eigen werkmap lopen naast F; de hoofdsessie voegt samen. De blinde lezer en de test-agent zien de implementatie niet.

**Namen.** Branch `0.8.8-herstel`; statusbestand `docs/status/0.8.8-herstel.md`; changelog `docs/changelog/0.8.8-herstel.md`; beelden, PDF's, schetsen en metingen in `docs/0.8.8/`. Versie 0.8.8 pas in stap J. De werkregels SP1 t/m SP10 van het bouwplan 0.8.5 blijven gelden.

---

## 10. Opdracht voor Claude Code

### 10.1 Startprompt

```
Lees dit bestand helemaal:
- docs/Bound – bouwplan 0.8.8 (herstel en snelheid).md
Lees ook:
- CLAUDE.md
- docs/Bound – bouwplan 0.8.7 – A (staat, omvang, keuzes, cloud, begrippen, gegevens, regels).md: hoofdstuk 4 (CL1–CL14)
- docs/Bound – bouwplan 0.8.7 – B (handleiding, bediening, tests, werkplan, opdracht).md: hoofdstuk 10 (grenzen)
  en hoofdstuk 12 (W1–W12)
- docs/Bound – bouwplan 0.8.5 modulaire dozen (fundament, modulair v1, magneetdoos).md: hoofdstuk 9 (SP1–SP10)
- docs/status/0.8.7-inzet.md: het eindrapport, "Stap K" (de rekentijd) en de tabel "Open"
- docs/status/0.8.7-overdracht.md: hoofdstuk 6 (opdrachten en valkuilen in de cloud)
- docs/0.8.7/blinde-lezer.md
- docs/Boxbuilder – bekleedregels kartonnage.md: H1.1, H25, 27.10, 27.21, 28.6, H29, H30
- src/boxbuilder/kern/instructie/proef.ts, src/boxbuilder/ui/studio/handleiding.worker.ts
  en src/boxbuilder/ui/studio/handleidingcontrole.ts

Je draait in een cloudsessie. De gebruiker kijkt niet mee en zijn pc staat uit.
Je begint op de branch plan-0.8.8. Maak daarvan de branch 0.8.8-herstel en een concept-pull-request naar main (CL15).
Volg CL1–CL18. Ontbreekt een van de documenten hierboven in de repo: stop en meld welk.

Voer de stappen A t/m J uit (hoofdstuk 9), in die volgorde.
Stop na B (STOP 1), na D (STOP 2) en na I (STOP 3). Stap E alleen volgens K3.

Regels:
- Volg G1–G19, W1–W15, CL1–CL18 en SP1–SP10.
- 0.8.8 is alleen herstel en snelheid. Bouw geen functie (FB1–FB4, G17).
- Snelheid verandert geen uitvoer (G15, SD21–SD24). Geen controle minder, geen grens ruimer (G16, SD6).
- Meet zonder andere belasting, naast de nulmeting van dezelfde sessie (SD1–SD4, CL18).
- De keuzes K1–K9: volg het voorstel, tenzij de gebruiker anders heeft beslist.
- Tussen twee stops wacht je niet: neem je voorstel, noem het "voorlopig" (W6). Stop wel in de gevallen van W7.
- Herstel de tekeningen per mechanisme, met een beeldcontrole over de hele matrix (6.3, MT46).
- Een nieuw teken in een tekening bouw je pas na het akkoord van STOP 1 (K8).
- Push alleen naar 0.8.8-herstel. Na elke stap: vastleggen, pushen, het statusbestand als laatste (CL16, W13).
- Controleer bij elke stop dat de CI is gestart (CL17).
- Niets samenvoegen in main, geen tag, geen release.
- docs/ is leidend. Meld wat niet gelukt is.
- Geef bij elke stop, in het statusbestand en als commentaar in het pull request: de stappen die klaar zijn,
  de tabel van de snelheid (nulmeting, nu, percentage), de cijfers van de tests, de uitkomst van de CI,
  de paden naar de schetsen, de PDF's en de contactbladen, de tabel "Voorlopig" en de tabel "Open".
```

### 10.2 Hervatprompt

```
Lees docs/status/0.8.8-herstel.md en docs/Bound – bouwplan 0.8.8 (herstel en snelheid).md.
Werk op de branch 0.8.8-herstel. Ga verder bij de eerste stap die in de tabel bovenaan niet "klaar" is.
Controleer eerst: npm ci, npm test en de referenties. Meet de nulmeting opnieuw volgens CL18.
Alle regels van de startprompt in hoofdstuk 10.1 gelden.
```

---

## Bijlage 1: zo start de gebruiker de cloudsessie

| # | Handeling |
| --- | --- |
| 1 | Gedaan (12 december 2026): dit bouwplan staat op GitHub, op de branch `plan-0.8.8`, in `docs/`. Die branch is gemaakt van `claude/upbeat-keller-qqiita`. |
| 2 | Begin een cloudsessie voor de repo `IceHedged/boxbuilder` en kies de branch `plan-0.8.8`. |
| 3 | Plak de startprompt van hoofdstuk 10.1. |
| 4 | Volg de sessie op de telefoon. Bij een stop staat het rapport in de sessie en in het pull request. Antwoord in de sessie. |
| 5 | Is de sessie gestopt zonder stop: begin een nieuwe cloudsessie op de branch `0.8.8-herstel` met de hervatprompt van hoofdstuk 10.2. |

De drie commits van `claude/upbeat-keller-qqiita` hoeft de gebruiker niet zelf samen te voegen: zij komen met het pull request van 0.8.8 in `main` (CL15). Tot dan kan de UI-rooktest op `main` vallen op een koude start; start de run dan opnieuw.

## Bijlage 2: zo meet de gebruiker op Windows

De sessie meet in de cloud. Alleen de gebruiker kan op de eigen pc meten. De meting is niet nodig om door te gaan, maar zij beslist of de grenzen van 45 s en 2 s daar gehaald zijn.

| # | Handeling | Wanneer |
| --- | --- | --- |
| 1 | **Test de .msi van 0.8.7.** Installeer haar. Maak een doos met elke nieuwe functie: een inzet met een uitsnede, de basis Magneetdoos, een ladevanger, een magneet op een klep, een venster met folie. Exporteer van één doos de PDF. Schrijf op wat niet klopt, met de naam van de kaart en de handeling. Geef de lijst in de sessie (HS29). | Vóór de start, of bij STOP 1 |
| 2 | **`npm test` op 0.8.7.** Draai op `main`: `npm ci`, dan `npm test`. Lees de regel "Duration". Dit is de nulmeting van de pc; de grens is 45 s. | Vóór de start, of bij STOP 1 |
| 3 | **De rekentijd.** In 0.8.7 toont de app de rekentijd niet (SD5). Meet daarom op de werkbranch: haal `0.8.8-herstel` op, draai `npm ci`, zet `MEET_NAAM` op `pc` en draai `npm run meet`. Leg het bestand `docs/0.8.8/snelheid/pc.json` vast en push het, of plak de tabel in de sessie. Is een voorbeeld boven 2 s, dan bouwt de sessie stap E (K3). | Bij STOP 2 |
| 4 | **`npm test` op 0.8.8.** Draai `npm test` op de werkbranch en vergelijk met handeling 2. | Bij STOP 2 |
| 5 | **De tekens.** Beslis over het symbool "controleer" en de andere tekens van K8, met de schetsen in `docs/0.8.8/schets/`. | Bij STOP 1 |
