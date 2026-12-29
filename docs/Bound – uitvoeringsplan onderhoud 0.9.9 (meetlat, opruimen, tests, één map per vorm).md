# Bound – uitvoeringsplan onderhoud 0.9.9: meetlat, opruimen, tests en één map per vorm

**Datum:** 28 december 2026.
**Voor:** Claude Code (uitvoering, in een cloudsessie op de repo `IceHedged/boxbuilder`) en de gebruiker (één klik aan het eind).
**Status:** klaar voor uitvoering. 0.9.8 staat in `main` (`bea8ebdd`, tag `v0.9.8`, gecontroleerd op 29 december 2026).
**Vervangt:** "Bound – plan onderhoud (structuur van de code, tests, werkwijze, opruimen)". Dat plan had aannames die niet klopten (hoofdstuk 1).
**Bekeken en beproefd voor dit document:** `main` op `288c767d` (versie 0.9.7), met `npm ci` en echte testruns op een losse kopie. De getallen en de bestandsnamen komen uit die code. 0.9.8 heeft daarna het scherm en de CI veranderd; de sessie telt daarom elk getal opnieuw op de code van nu, en bij een verschil geldt de code.

**Wat dit plan doet.** Het maakt een meetlat die bewijst dat Bound hetzelfde doet. Daarna ruimt het op, maakt het de controles sneller en geeft het drie vormen (zwenkdoos, ladetoren, toren) elk één eigen map. **Het verandert geen functie, geen maat, geen zin en geen beeld van de app.**

**Wat de gebruiker doet.** De startprompt plakken (hoofdstuk 14). Aan het eind: de .msi testen (hoofdstuk 12) en op "Merge" klikken. Tussendoor niets.

---

## 1. De controle van de aannames

Elke aanname van het vorige plan is gecontroleerd met een proef op de code.

### 1.1 Bevestigd

| # | Aanname | Proef | Uitkomst |
| --- | --- | --- | --- |
| B1 | De uitvoer van de app is elke keer gelijk (nodig voor elke vergelijking). | Van vijf dozen (magneetdoos, O3a, D2, ladetoren, zwenkdoos) is twee keer, in twee processen, een afdruk gemaakt van het hele resultaat en van alle pagina's van de handleiding in het Nederlands en het Engels (63 tot 273 pagina's per doos). | Beide keren gelijk. Kosten: 1,2 tot 7,0 s per doos. |
| B2 | De uitvoer is gelijk op een andere machine. | 29 ontwerpen van de matrix nagerekend op een machine met 2 kernen, tegen de bewaarde afdrukken uit de cloudsessie. | Alle 29 gelijk. |
| B3 | De zware tests mogen in één proces en naast elkaar draaien. | Acht zware testbestanden (244 tests) op de oude manier en op de nieuwe manier. | Zelfde uitkomst: 244 van 244. Tijd: 186 s tegen 151 s (19 % korter op 2 kernen). |
| B4 | De zware tests hebben geen tijdgrenzen die parallel draaien verbieden. | Gezocht naar klokmetingen. | Eén zwaar bestand, en dat bestand draait nooit. In de snelle tests: 11 bestanden. |
| B5 | De hulpmiddelen kunnen tests verdelen en kiezen. | `vitest --help` (5.1.2) en `playwright test --help` (1.65.1). | `--shard`, `--changed`, `--only-changed`, `--no-isolate` bestaan. |
| B6 | Alle tests draaien op Linux. | De statusbestanden van 0.9.x: de cloudsessies draaien alle tests op Linux. De proeven B1–B3 ook. | Bevestigd. |
| B7 | Een register dat plug-ins leest, werkt in deze code. | `kern/modulair/register.ts` doet dit al voor 9 modules. | Bevestigd. |
| B8 | De lagen zijn zuiver. | Geteld: `kern` gebruikt geen `ui`, `teken`, `pdf` of `drie-d`. | Bevestigd. |

### 1.2 Fout, en hersteld in dit plan

| # | Aanname | Wat de proef toonde | Gevolg |
| --- | --- | --- | --- |
| F1 | "De vingerafdruk van 1701 dozen bewijst dat de app hetzelfde doet." | De afdruk van de matrix bevat alleen het beeldmodel en de lijst fouten. De referenties van 49 kaarten bevatten ook de maten, de stuklijst en de stappen. **Niet** bewaakt: de pagina's zelf (aftekening, print 1:1, vellen), de Engelse tekst, de blokken voor 3D en de kartonindeling per ontwerp. | Fase A bouwt eerst een volledige meetlat (hoofdstuk 4). |
| F2 | "Er zijn schermbeelden als referentie." | Geen enkele schermtest vergelijkt een beeld. De 312 schermtests controleren gedrag. | De meetlat krijgt een afdruk van de panelen (4.3). |
| F3 | "De mappen `docs/0.x` kunnen in één keer weg." | 112 testbestanden lezen `docs/`. Zij lezen schetsen, verslagen, statusbestanden en het regelboek. | Opruimen volgt een leeslogboek: wat een test leest, blijft (fase B). De proef: het logboek werkt (39 gelezen bestanden bij drie testbestanden). |
| F4 | "Het regelboek kan gesplitst worden." | 32 testbestanden lezen het ene bestand via zijn pad. | Niet splitsen. Er komt een inhoudsopgave met regelnummers per hoofdstuk (D3). |
| F5 | "`CHANGELOG.md`, de statusbestanden en de oude plannen kunnen korter of naar een archief." | Tests lezen ze. | Zij blijven staan. Zij zijn samen 4 MB. |
| F6 | "De taalbestanden kunnen per vorm gesplitst worden." | 99 plaatsen lezen `nl.json` of `en.json` via het pad. | Niet splitsen. |
| F7 | "De schakelaar `herzien` is dood en kan weg." | In de app is zij altijd waar. Maar 15 testbestanden testen de andere tak. | Niet in dit plan. Weghalen verwijdert tests; dat verbiedt R7. |
| F8 | "Er zijn 178 kringen in de afhankelijkheden." | Zonder de typen: 13. | Het plan noemt 13. Zij worden niet groter (ST6). |
| F9 | "Een bewaarde uitkomst op schijf maakt de tests sneller." | Niet beproefd. Een verouderde bewaarde uitkomst geeft een test die ten onrechte groen is. | Geschrapt. |
| F10 | "De tests van een vorm komen in de map van de vorm in `src/`." | 35 testbestanden lezen bronbestanden via een pad; het contract van een module noemt 23 paden van tests. | De tests krijgen een gespiegelde map in `tests/` (fase I). |
| F11 | "De zware tests worden veel sneller door delen van uitkomsten." | B3: 19 % op 2 kernen. | De winst komt van het verdelen over machines. Die winst is niet gemeten; fase C meet haar. |
| F12 | "De voorlopige besluiten kunnen in één keer vast." | Het regelboek wordt door tests gelezen. | Geschrapt. |

### 1.3 Niet te beproeven vooraf

| # | Punt | Hoe het plan dit opvangt |
| --- | --- | --- |
| N1 | De lijst van aansluitpunten (hoofdstuk 8) komt uit het lezen van de code van de zwenkdoos. Zij is niet gebouwd als proef. | Elke aansluiting is een eigen commit met de meetlat erna. Lukt één niet in twee pogingen, dan gaat zij terug en komt zij op een lijst (R12). |
| N2 | De Linux-machine van GitHub heeft een browser voor de schermtests. | Stap C5 heeft een vaste terugval. |
| N3 | De tijden van de nieuwe controles. | Fase C meet ze. Het plan belooft geen getal. |
| N4 | De 15 zware testbestanden die nooit draaien: groen of rood. | Stap C2 draait ze één keer en volgt een vaste regel. |

---

## 2. De harde regels

Deze regels gaan vóór elke andere regel in dit plan, in `CLAUDE.md` en in een ouder plan. Geen regel heeft een uitzondering die hier niet staat.

| # | Regel |
| --- | --- |
| R1 | **De meetlat beslist.** Na elke commit die een bestand in `src/` raakt, is de meetlat-klein gelijk aan de basislijn (hoofdstuk 4). Aan het eind van elke fase is de meetlat-volledig gelijk. Gelijk is: teken voor teken. |
| R2 | **Bij een verschil: terug.** Is de meetlat niet gelijk, dan zoekt de sessie de oorzaak in haar eigen wijziging. Zij heeft twee pogingen. Daarna draait zij de commit terug (`git revert`), schrijft zij het punt in het statusbestand en gaat zij door met de volgende stap (R12). |
| R3 | **De basislijn is heilig.** De bestanden in `tests/gouden/` worden één keer geschreven, in fase A. Geen latere commit verandert ze. De CI controleert dit. |
| R4 | **Verboden gebied.** Deze mappen en bestanden veranderen niet: `src/stab/`, `src/gedeeld/`, `src/koppeling/`, `src/start/`, `src/i18n/`, `src-tauri/` (behalve de versie in fase J), `tests/fixtures/`, `tests/referenties/`, `tests/__snapshots__/`, `tests/stab/`, `docs/Boxbuilder – bekleedregels kartonnage.md`, `CHANGELOG.md` (behalve de nieuwe kop in fase J). |
| R5 | **Alleen verplaatsen.** In `src/boxbuilder/` verandert de sessie geen getal, geen formule, geen tekstsleutel, geen volgorde van uitvoer en geen naam van een export die een test gebruikt. Zij verplaatst code en vervangt een vertakking op een vorm door een aanroep van het register. |
| R6 | **Het bestandsformaat.** Het type van het ontwerp (`Ontwerp`, `Modulair` in `boom.ts`) en `kern/bestand.ts` veranderen niet van inhoud. |
| R7 | **Geen test weg.** Geen test wordt verwijderd, overgeslagen (`skip`, `todo`) of zachter gemaakt. Geen verwachte waarde verandert. Toegestaan in een testbestand: het pad van een import, het pad van een gelezen bronbestand na een verplaatsing, en de map waar een test een beeld schrijft (C1). Elke zo'n wijziging staat in `docs/0.9.9/testwijzigingen.md`. |
| R8 | **De testlijst is gelijk.** De lijst van alle tests (naam van de groep en van de test, met de uitkomst) is aan het eind gelijk aan de lijst van fase A. Er mogen alleen tests bij komen. |
| R9 | **Geen nieuwe bibliotheek** in `dependencies` of `devDependencies`. |
| R10 | **Eén branch.** De sessie pusht alleen naar `onderhoud-0.9.9`. Zij voegt niets samen in `main`, zet geen tag en maakt geen release. |
| R11 | **Niet stoppen voor een vraag.** De sessie stelt de gebruiker geen vraag. Bij twijfel kiest zij de weg die het minst verandert, en schrijft zij de keuze in het statusbestand. |
| R12 | **Overslaan in plaats van forceren.** Een stap die na twee pogingen niet door de meetlat komt, wordt overgeslagen. De code blijft zoals zij was. De stappen die van haar afhangen, vervallen ook (de tabel in hoofdstuk 13 zegt welke). |
| R13 | **Wel stoppen, zonder verder te gaan:** (a) de basislijn van fase A is niet twee keer gelijk; (b) de mutatieproef van A6 faalt; (c) `main` is niet groen bij de start; (d) de volle controle van `main` is rood vóór de eerste wijziging. In deze gevallen klopt de meetlat niet, en dan mag er niets veranderen. |
| R14 | **Verwijderen alleen met bewijs.** Een bestand in `docs/` gaat alleen weg als het leeslogboek van B1 het niet noemt en het geen `.md` is. Een branch gaat alleen weg als `git merge-base --is-ancestor` zegt dat hij in `main` zit; de naam en de commit staan dan in `docs/archief.md`. |
| R15 | **De werkmap is schoon.** Na de volle controle meldt `git status` geen gewijzigd en geen nieuw bestand. |

---

## 3. Omvang

| Wel | Niet (later, met een eigen besluit) |
| --- | --- |
| De meetlat (fase A) | Een nieuwe functie, ook niet "meer lagen zwenkarmen" |
| Opruimen van `docs/` met het leeslogboek, de branches (fase B) | Het regelboek, de changelog, de statusbestanden en de plannen verplaatsen of inkorten |
| Tests: geen beelden in de repo schrijven, de lijst van zware tests, verdelen over machines, drie niveaus (fase C) | Tests samenvoegen, hernoemen of verwijderen |
| Bestanden voor de agent: `CLAUDE.md`, procedures, inhoudsopgave, kaart (fase D) | De taalbestanden splitsen |
| De test van de structuur (fase E) | De schakelaar `herzien` weghalen |
| Het contract en het register van een vorm (fase F) | De modules, de oude kaarten en de grote bestanden ombouwen |
| De zwenkdoos, de ladetoren en de toren naar een eigen map (fase G, H) | StabApp, het startvenster, het thema |
| De tests van die drie vormen naar een gespiegelde map (fase I) | |

---

## 4. De meetlat

De meetlat is een opdracht die de uitvoer van de app vastlegt en vergelijkt. Zij bestaat uit vijf delen. De bestanden van de basislijn staan in `tests/gouden/`.

### 4.1 Deel 1 – kaarten en bestanden (`gouden/kaarten.json`)

| Punt | Inhoud |
| --- | --- |
| Ontwerpen | Elke kaart van `composities()` in elke maat, de omgezette kaarten, en elk van de 84 bestanden `.boxbuilder` in `tests/fixtures/` (geopend zoals de app het opent). |
| Per ontwerp, elk met een eigen afdruk | (a) het hele resultaat van `berekenTemplate` (karton, bekleding, blokken, maten, meldingen, bewegingen, alles); (b) de stuklijst; (c) de kartonindeling; (d) elke pagina van `maakHandleidingVan` met de keuze "alles aan", in het Nederlands: de titel en de SVG; (e) hetzelfde in het Engels; (f) het beeldmodel. |
| Normaliseren | Alleen de nummers van `id="…"` en `url(#…)` in een SVG, zoals `tests/exportkeuze.zwaar.test.ts` al doet. Niets anders. |
| Vorm van het bestand | Eén regel per ontwerp, met de afdrukken naast elkaar. Bij een verschil toont de opdracht het ontwerp, het deel en de eerste pagina die verschilt. |

### 4.2 Deel 2 – de matrix (`gouden/matrix.json`)

Elk ontwerp van de matrix (nu 1701): de afdruk van het hele resultaat en één afdruk van alle Nederlandse pagina's samen. De bestaande afdruk `tests/referenties/matrix-088.json` blijft daarnaast gelden.

### 4.3 Deel 3 – het scherm (`gouden/scherm.json`)

Een schermtest opent de Studio met elke voorbeeldkaart van de groep Modulair en met elke basis. Hij legt van het paneel Modulair, het paneel Eigenschappen en het venster Opbouw de opbouw vast (de HTML), in de beginstand en na elke schakelaar van de basis. Hij verwijdert alleen de klassen `svelte-…`; die hangen af van het pad van een bestand. Hij draait in het lichte thema. Daarnaast geldt de lijst van de schermtests (deel 5).

### 4.4 Deel 4 – verboden gebied

`git diff --stat <basiscommit> -- <de paden van R4>` is leeg.

### 4.5 Deel 5 – de testlijst (`gouden/tests.json`)

De naam van elke test (groep en test, zonder het pad van het bestand) met zijn uitkomst: van `npm test`, de zware tests van StabApp en Boxbuilder, en Playwright.

### 4.6 De opdrachten

| Opdracht | Inhoud | Wanneer |
| --- | --- | --- |
| `npm run meetlat:klein` | Deel 1 voor de kaarten van de drie vormen en twaalf andere kaarten (vast gekozen in A3); deel 4; de typecontrole; de tests van `tests/structuur.test.ts`. | Na elke commit in `src/` (R1). |
| `npm run meetlat` | Delen 1 tot en met 5, helemaal. | Aan het eind van elke fase, en in fase J. |

---

## 5. Begin

| Stap | Handeling | Klaar als |
| --- | --- | --- |
| S1 | Controleer: de tag `v0.9.8` bestaat, `origin/main` bevat hem, en de laatste CI-run op `main` is groen. Zo niet: stop en meld het (R13 c). | – |
| S2 | Maak de branch `onderhoud-0.9.9` van `origin/main`. Kopieer dit plan van de branch `plan-0.9.9` naar `docs/` (`git show`), letterlijk. Voeg `plan-0.9.9` niet samen. Maak een concept-pull-request naar `main`: "0.9.9: onderhoud (meetlat, opruimen, tests, één map per vorm)". | Het pull request bestaat. |
| S3 | Maak `docs/status/0.9.9-onderhoud.md` met de tabel van hoofdstuk 13. Schrijf na elke stap de staat en de commit. Dit bestand is het geheugen bij een hervatting. | – |
| S4 | Draai op de onveranderde code: `npm run check`, `npm test`, `npm run test:zwaar`, `npm run test:zwaar:boxbuilder`, `npm run test:matrix`, Playwright (`ui` en `snelheid`). Noteer de cijfers en de tijden. Is iets rood: stop (R13 d). | Alles groen; de cijfers staan in het statusbestand. |

---

## 6. Fase A – de meetlat bouwen en bewijzen

| Stap | Handeling | Klaar als |
| --- | --- | --- |
| A1 | Schrijf `scripts/meetlat.ts` en de tests `tests/gouden/*.gouden.test.ts` voor deel 1 en 2. Gebruik de bestaande functies; verander niets in `src/`. Een schakelaar `GOUDEN=schrijf` schrijft de basislijn; zonder schakelaar vergelijkt de test. | – |
| A2 | Schrijf de schermtest van deel 3 (`tests/ui/gouden-scherm.spec.ts`). | – |
| A3 | Kies de vaste lijst van `meetlat:klein`: elke kaart met de zwenkdoos, de ladetoren en de toren in elke maat, en twaalf andere kaarten: Vakkenbak, Scharnierdoos, Magneetdoos, Bakkentoren, O3, O4, O5, D2, D7, Kraagdoos, Chitsu A, en de modulaire kaart met de meeste modules. | De lijst staat in `scripts/meetlat.ts`. |
| A4 | Schrijf de basislijn (delen 1, 2, 3 en 5) op de onveranderde code. | De bestanden staan in `tests/gouden/`. |
| A5 | **Bewijs 1: herhaalbaar.** Schrijf de basislijn een tweede keer in een andere map, in een nieuw proces, en vergelijk. Niet gelijk: zoek de bron van het verschil in de meetlat (niet in `src/`) en normaliseer alleen dat ene punt, met de reden in het statusbestand. Na drie pogingen nog niet gelijk: stop (R13 a). | Twee basislijnen zijn gelijk. |
| A6 | **Bewijs 2: gevoelig (de mutatieproef).** Doe vijf keer: verander één ding in `src/`, draai `meetlat:klein`, controleer dat zij rood is, draai de wijziging terug. De vijf wijzigingen: (1) een maat van de zwenkarm in `kern/modulair/zwenk.ts` met 0,5 mm; (2) een Nederlandse zin van de handleiding van de ladetoren in `nl.json`; (3) de dikte van een lijn in `teken/beeld.ts`; (4) de volgorde van twee stappen in `kern/instructie/zwenk.ts`; (5) een label in het paneel van de zwenkdoos in `Modulairpaneel.svelte` (deel 3). Blijft de meetlat bij één wijziging groen: breid de meetlat uit tot zij rood is. Lukt dat niet: stop (R13 b). | Vijf keer rood; daarna is `git status` schoon. |
| A7 | Zet de commit van A4 als basiscommit in `tests/gouden/BASIS` (de hash). Voeg de CI-controle van R3 toe: een verschil in `tests/gouden/` tegen de basiscommit maakt de run rood. Leg vast en push. | De basislijn staat op GitHub. |
| A8 | Meet de tijd van `meetlat:klein` en `meetlat`. Is `meetlat:klein` langer dan 5 minuten: maak de lijst van A3 korter tot de drie vormen en zes andere kaarten. | De tijden staan in het statusbestand. |

---

## 7. Fase B, C, D en E

### 7.1 Fase B – opruimen

| Stap | Handeling | Bewijs |
| --- | --- | --- |
| B1 | **Het leeslogboek.** Schrijf `scripts/leeslog.cjs`: een voorlader (`NODE_OPTIONS=--require`) die elk pad onder `docs/` noteert dat een proces leest of waarvan het vraagt of het bestaat (`readFileSync`, `existsSync`, `statSync`, `lstatSync`, `readdirSync`, `openSync`, `accessSync`, `createReadStream`, `copyFileSync`, en `fs.promises`). Roep na het vervangen `syncBuiltinESMExports()` aan. Draai er alles mee: `npm test`, beide zware reeksen, de matrix, Playwright, de 15 zware bestanden van C2, en elk script dat `package.json` noemt. | `docs/0.9.9/gelezen.txt` |
| B2 | **De blijflijst.** Blijft: elk pad in `gelezen.txt`; bij een gelezen map de hele map; elk `.md`-bestand in `docs/`; `docs/0.9.8/` en `docs/0.9.9/` helemaal; elk pad dat `src/`, `scripts/` (alleen de scripts van `package.json` en de scripts die een test importeert), `package.json` of de CI letterlijk noemt. | `docs/0.9.9/blijft.txt` |
| B3 | **Verwijderen.** `git rm` van elk bestand in `docs/` buiten de blijflijst. Schrijf `docs/archief.md`: de verwijderde mappen met hun grootte, en de zin dat alles terug te vinden is bij de tag `v0.9.8`. | `npm run meetlat` gelijk (R1, R8). Noteer de grootte van `docs/` vóór en na. |
| B4 | **De branches.** Voor elke branch op GitHub behalve `main`, `onderhoud-0.9.9` en `plan-0.9.9`: zit hij in `main` (R14), schrijf dan de naam en de commit in `docs/archief.md` en verwijder hem. `claude/gracious-archimedes-954ywn` en elke andere branch met eigen commits blijven. Mag de sessie geen branch verwijderen: sla de stap over en noteer het. | De lijst in `docs/archief.md`. |

### 7.2 Fase C – de tests en de CI

| Stap | Handeling | Bewijs |
| --- | --- | --- |
| C1 | **Tests schrijven niet in de repo.** Elke test die een beeld of een bestand in `docs/` of een andere bewaakte map schrijft, schrijft voortaan in `test-results/` (staat in `.gitignore`). Alleen het pad verandert (R7). | R15 na de volle controle. |
| C2 | **De 15 zware bestanden die nooit draaien.** Draai elk één keer. Groen: het bestand gaat mee in C3. Rood of een fout bij het laden: het bestand komt met de reden op de lijst `NIET_IN_CI` in `vitest.config.ts`. Het bestand zelf verandert niet (R7). | De lijst met de reden. |
| C3 | **Eén patroon.** `test:zwaar:boxbuilder` wordt: alle `tests/**/*.zwaar.test.ts` behalve `tests/stab/`, `tests/gedeeld/`, de matrix en `NIET_IN_CI`. Controleer: de lijst van bestanden is de oude lijst plus de groene van C2. | De twee lijsten naast elkaar in het statusbestand. |
| C4 | **Naast elkaar.** De zware tests van Boxbuilder draaien met `--no-isolate` en zonder `--no-file-parallelism`. Draai de reeks drie keer. Elke keer dezelfde testlijst en uitkomst als S4: de wijziging blijft. Eén keer een verschil: de wijziging gaat terug (R2). De zware tests van StabApp veranderen niet. | Drie gelijke runs. |
| C5 | **De CI in delen.** Nieuwe opbouw van `.github/workflows/build.yml`: (1) `snel` op `ubuntu-latest`: typecontrole, `npm test`, `meetlat:klein`; (2) `zwaar` op `ubuntu-latest`, vier delen naast elkaar (`--shard=i/4`), met de matrix en deel 1 en 2 van de meetlat; (3) `scherm` op `ubuntu-latest`, vier delen (`playwright test --shard=i/4`), met deel 3; (4) `windows`: de .msi bouwen en de rooktest (`tests/ui/rooktest.spec.ts` en `start.spec.ts`) in Edge. **Terugval voor de browser op Linux:** start de browser niet, dan installeert de stap hem met `npx playwright install --with-deps chromium`; dit voegt geen pakket toe aan `package.json`. Lukt `scherm` op Linux na twee pogingen niet: `scherm` draait op `windows-latest` in vier delen. De stappen van 0.9.8 blijven werken: een concept bouwt niet, en een push naar `main` met een nieuwe versie maakt de tag en de release. | Een groene run van elk deel, met de tijden. |
| C6 | **Drie niveaus.** Een concept bouwt niet. Een push naar een pull request dat "klaar" is: `snel`. De knop "Volledig" (`workflow_dispatch`) en een push naar `main`: alles, ook alle tests één keer op `windows-latest` (`volledig-windows`). | Eén run van elk niveau. |
| C7 | **Opdrachten.** `npm run controle -- <onderdeel>`: de tests in `tests/vormen/<onderdeel>/` of `tests/modules/<onderdeel>/`, `tests/structuur.test.ts` en `meetlat:klein`. `npm run controle:snel`: zoals de CI-taak `snel`. `npm run controle:volledig`: S4 plus `npm run meetlat`. | De opdrachten werken. |
| C8 | **De meting.** Noteer de tijd van `snel`, van `volledig` op Linux en van `volledig-windows`, naast de 36 tot 67 minuten van vóór dit plan. | De tabel in het statusbestand. |

### 7.3 Fase D – bestanden voor de agent

Deze fase maakt alleen nieuwe bestanden en herschrijft `CLAUDE.md`. Vóór D1: het leeslogboek van B1 uitbreiden tot `CLAUDE.md` en `README.md`. Leest een test `CLAUDE.md`: draai na D1 die test; is hij rood, dan blijft de oude tekst staan en komt de nieuwe tekst erboven.

| Stap | Handeling |
| --- | --- |
| D1 | **`CLAUDE.md`, ten hoogste 80 regels:** wat Bound is; de kaart van de mappen; de regels R1, R3, R5, R7 als vaste regels voor elk later werk; de drie opdrachten van C7; de drie maten van werk (D5); de regel "antwoord in eenvoudig Nederlands, een rapport heeft ten hoogste 15 regels". De regels W1–W7 staan er nog één keer in, met een eigen naam (`CW1`–`CW7`), zodat zij niet botsen met W1–W17 van de oude plannen. |
| D2 | **Procedures** in `.claude/skills/`: `kleine-toevoeging`, `nieuwe-module`, `nieuwe-vorm`, `meetlat`, `release`. Elke procedure is een lijst van stappen met de opdrachten erbij. |
| D3 | **De inhoudsopgave van het regelboek:** `docs/regels-index.md`, gemaakt door `scripts/regels-index.ts`: per hoofdstuk en paragraaf de eerste en de laatste regel in het bestand, en de regelnummers die erin staan. Een test controleert dat de inhoudsopgave klopt met het regelboek. Het regelboek zelf verandert niet (R4). |
| D4 | **De kaart:** `docs/kaart.md`, gemaakt door `scripts/kaart.ts`: per vorm en per module de bronbestanden, de tests, de hoofdstukken van het regelboek en de voorbeelden. Een test controleert dat de kaart actueel is. |
| D5 | **De werkwijze voor later** in `docs/werkwijze.md`: de maten klein, middel en groot; ten hoogste vijf vragen per stop; een test toetst de app en niet een document; proefbeelden staan bij de CI-run, niet in de repo. |
| D6 | **Open punten:** `docs/open.md`, één regel per open punt uit de tabel "Open" van 0.9.7 en 0.9.8, met het onderdeel. Het oude statusbestand verandert niet. |

### 7.4 Fase E – de test van de structuur

`tests/structuur.test.ts`, zonder nieuwe bibliotheek (zij leest de bronbestanden en hun `import`-regels).

| # | Regel | Vorm |
| --- | --- | --- |
| ST1 | `src/boxbuilder/kern/` importeert niets uit `teken/`, `pdf/`, `drie-d/`, `ui/`. | hard: dit is nu al zo |
| ST2 | Een map `vormen/<a>/` importeert niets uit `vormen/<b>/`. | hard zodra er twee vormen zijn |
| ST3 | Buiten `vormen/<naam>/` staat de naam van de vorm niet in code van `src/boxbuilder/` (`"zwenk"`, `?.zwenk`, `.zwenk!`). Toegestaan: `kern/modulair/boom.ts` (het type), `kern/bestand.ts`, `kern/contract/vormen.ts`. | een lijst van plaatsen die alleen korter mag worden |
| ST4 | Een `.ts`-bestand in `vormen/` gebruikt geen DOM en geen Svelte. | hard |
| ST5 | Een bronbestand heeft ten hoogste 600 regels. | een lijst van de bestanden die nu groter zijn; elk mag niet groeien |
| ST6 | Geen nieuwe kring in de afhankelijkheden (zonder typen). | de kringen van nu als lijst die alleen korter mag worden |
| ST7 | Een nieuw bestand heeft geen versie in de naam. | geldt voor bestanden die na de basiscommit zijn gemaakt |

De lijsten worden gevuld met de staat van nu. De test is dus groen bij de start.

---

## 8. Fase F – het contract en het register van een vorm

### 8.1 De doelstructuur

```
src/boxbuilder/
  kern/contract/vorm.ts        het contract van een vorm (de aansluitingen)
  kern/contract/vormen.ts      het register: leest de index van elke vorm
  vormen/zwenk/                index.ts  regels.ts  beeld.ts  handleiding.ts  paneel.svelte  CLAUDE.md
  vormen/ladetoren/            zelfde opbouw
  vormen/toren/                zelfde opbouw
```

De andere mappen blijven waar zij zijn. De modules, de oude kaarten, `teken/`, `pdf/`, `drie-d/` en `ui/` veranderen alleen op de plaatsen van 8.2.

### 8.2 De aansluitingen

Een aansluiting is een functie in het contract. De gedeelde code roept haar aan via het register. Elke aansluiting heeft een standaard die precies doet wat de gedeelde code nu doet voor een doos zonder die vorm.

| # | Aansluiting | Vervangt de vertakking in | Regels die "zwenk" noemen |
| --- | --- | --- | --- |
| H1 | `rompen` | `modulair/rompen.ts`, `romp-bediening.ts`, `romp-los.ts` | 56 |
| H2 | `bouw` | `modulair/bouw.ts`, `plaats.ts`, `kern/onderdelen.ts`, `modulair/toren.ts` | 23 |
| H3 | `gereedschap` | `modulair/gereedschap.ts` | 31 |
| H4 | `beweging` | `kern/stand.ts`, `kern/botsing-baan.ts`, `modulair/schuiven.ts`, `klep-wand.ts` | 15 |
| H5 | `stappen` | `kern/handleiding.ts`, `instructie/stappen.ts`, `instructie/handeling.ts` | 13 |
| H6 | `recepten` | `instructie/samenvoegen.ts`, `overig.ts`, `rompen.ts`, `recept.ts`, `sier.ts`, `bekleden/index.ts` | 20 |
| H7 | `namen` | `teken/rompnamen.ts`, `ui/namen.ts` | 11 |
| H8 | `openStand` | `pdf/handleiding.ts` | 3 |
| H9 | `paneel` | `ui/studio/Modulairpaneel.svelte`, `Eigenschappen.svelte`, `Studio.svelte` | 37 |
| H10 | `voorbeelden` | `modulair/voorbeeld-vormen.ts`, `voorbeeld-rompen.ts`, `kern/templates/index.ts` | 7 |

De getallen zijn geteld op `288c767d`. De sessie telt ze opnieuw vóór fase G.

### 8.3 De stappen

| Stap | Handeling | Bewijs |
| --- | --- | --- |
| F1 | Lees alle plaatsen van 8.2 voor de zwenkdoos, de ladetoren en de toren. Schrijf per aansluiting in `docs/0.9.9/aansluitingen.md`: de plaatsen, wat de vertakking doet, en de vorm van de functie die alle drie de vormen dekt. Dekt één functie niet alle drie: maak twee aansluitingen. | Het document. |
| F2 | Schrijf `kern/contract/vorm.ts` (het type) en `kern/contract/vormen.ts` (het register, nog leeg). Elke aansluiting is optioneel. | `meetlat:klein` gelijk; de typecontrole 0 fouten. |
| F3 | Schrijf de functie `vormVan(r)`: zij geeft de vorm van een resultaat, of de lege vorm. Nog niemand roept haar aan. | Zelfde. |

---

## 9. Fase G en H – drie vormen naar een eigen map

Volgorde: de zwenkdoos (G), dan de ladetoren (H1), dan de toren (H2). Elke vorm volgt dezelfde stappen. Elke stap is één commit, met `meetlat:klein` erna (R1).

| Stap | Handeling |
| --- | --- |
| V1 | **De eigen bestanden verplaatsen** met `git mv`, zonder de inhoud te veranderen. Zwenkdoos: `kern/modulair/zwenk.ts` → `vormen/zwenk/regels.ts`; `kern/modulair/zwenk-beeld.ts` → `vormen/zwenk/beeld.ts`; `kern/instructie/zwenk.ts` → `vormen/zwenk/handleiding.ts`. Op de oude plaats blijft een bestand van één regel dat alles doorgeeft (`export * from …`), zodat geen import en geen test breekt. |
| V2 | **`index.ts`:** meldt de vorm aan in het register, nog zonder aansluitingen. |
| V3 | **Eén aansluiting per commit,** in de volgorde H8, H7, H10, H4, H1, H2, H3, H5, H6, H9 (van eenvoudig naar moeilijk). Per aansluiting: (a) verplaats de code van de vertakking naar een functie in de map van de vorm, letterlijk; (b) vervang de vertakking door de aanroep via het register; (c) `meetlat:klein`; (d) bij een verschil: R2. |
| V4 | **Het paneel (H9):** het blok van de vorm uit `Modulairpaneel.svelte` wordt `vormen/<naam>/paneel.svelte`, met dezelfde HTML, dezelfde `id`'s, dezelfde `data-`-kenmerken en dezelfde volgorde. Na deze commit ook: deel 3 van de meetlat en de schermtests die de vorm noemen. |
| V5 | **De lijst van ST3 bijwerken:** elke plaats die weg is, gaat van de lijst. Wat is overgeslagen (R12), blijft op de lijst, met de reden. |
| V6 | **`CLAUDE.md` van de vorm** (ten hoogste 40 regels): wat de vorm is, de hoofdstukken van het regelboek (uit de inhoudsopgave), de bestanden, de opdracht `npm run controle -- <naam>`. |
| V7 | **De doorgeefbestanden van V1 weghalen:** elke import in `src/` en in `tests/` wijst naar de nieuwe plaats (in een test is dit een padwijziging, R7). Lukt het niet in twee pogingen: de doorgeefbestanden blijven. |
| V8 | **Einde van de vorm:** `npm run meetlat` (volledig), de typecontrole, `npm test`. Push. |

**Regel bij een aansluiting die niet past.** Vraagt een vertakking gegevens die de aansluiting niet heeft: geef die gegevens mee als argument. Vraagt zij een wijziging in de volgorde van de uitvoer: sla haar over (R12). Een aansluiting verandert nooit om één vorm passend te maken nadat een eerdere vorm haar al gebruikt, tenzij `meetlat:klein` daarna voor beide vormen gelijk is.

---

## 10. Fase I – de tests van de drie vormen

| Stap | Handeling | Bewijs |
| --- | --- | --- |
| I1 | Maak de lijst: een testbestand hoort bij een vorm als zijn naam de vorm noemt, of als het alleen voorbeelden van die vorm gebruikt (`tests/helpers/zwenkdozen.ts`, `ladetorens.ts`, `torens.ts`). Een bestand dat twee vormen of ook andere kaarten test, blijft waar het is. | `docs/0.9.9/tests-per-vorm.md` |
| I2 | `git mv` naar `tests/vormen/<naam>/`. De inhoud verandert niet, behalve de paden van imports en van gelezen bestanden (R7). De naam van het bestand blijft. Schermtests gaan naar `tests/ui/vormen/<naam>/`. | Deel 5 van de meetlat: de testlijst is gelijk (R8). |
| I3 | Werk de paden bij die het contract van een module noemt (`tests:` in `src/`), als een verplaatst bestand daar staat. | De test van het contract is groen. |
| I4 | Werk `docs/kaart.md` bij (D4) en meet `npm run controle -- zwenk`. | De tijd staat in het statusbestand. |

---

## 11. Fase J – afsluiten

| Stap | Handeling | Klaar als |
| --- | --- | --- |
| J1 | `npm run controle:volledig` op de laatste code. | Alles groen; de meetlat gelijk. |
| J2 | Controleer elke harde regel en schrijf de uitkomst in `docs/0.9.9/eindcontrole.md`: R3 (de basislijn is niet veranderd sinds de basiscommit), R4 (`git diff --stat` van het verboden gebied is leeg, behalve de versie), R7 (de lijst van testwijzigingen; `git diff` van `tests/` toont geen gewijzigde verwachte waarde), R8 (de testlijst), R9 (`package.json`: geen nieuw pakket), R15. | Elke regel heeft "voldaan" met het bewijs. |
| J3 | Versie 0.9.9 in de vijf versiebestanden. `CHANGELOG.md`: een nieuwe kop "0.9.9 – onderhoud" met de zin "Geen wijziging voor de gebruiker van de app" en de lijst van wat is gedaan en wat is overgeslagen. | – |
| J4 | Zet het pull request op "klaar". Start de knop "Volledig". | De CI is groen op alle delen, ook `volledig-windows`, met de .msi. |
| J5 | Schrijf het eindrapport als commentaar in het pull request, in eenvoudige taal, ten hoogste 25 regels: wat is gedaan; wat is overgeslagen en waarom; de tijden vóór en na; de grootte van de repo vóór en na; de test voor de gebruiker (hoofdstuk 12). | Het rapport staat er. |

---

## 12. De test door de gebruiker

De .msi staat bij de laatste CI-run, onder "Artifacts", met de naam `bound-msi`.

| # | Handeling | Goed als |
| --- | --- | --- |
| 1 | Installeer de .msi over de vorige versie. | De app start en toont 0.9.9. |
| 2 | Open drie eigen bestanden: een zwenkdoos of ladetoren, een oude kaart, en één ander ontwerp. Maak eerst een kopie. | De maten en de stuklijst zijn gelijk aan die in 0.9.8. |
| 3 | Maak een nieuwe zwenkdoos, verander de hoogte van de bakken en zet een schakelaar om. | Het paneel werkt zoals in 0.9.8. |
| 4 | Exporteer de PDF van die zwenkdoos en van één eigen bestand. | De PDF's zijn gelijk aan die van 0.9.8. |
| 5 | Open StabApp Studio en één eigen patroon. | Het werkt zoals in 0.9.8. |

Alles goed: klik op "Merge" met "Create a merge commit". De CI maakt de release. Iets niet goed: klik niet op "Merge" en meld het in de sessie; `main` is dan niet veranderd.

---

## 13. De volgorde, de afhankelijkheden en het statusbestand

| Fase | Stappen | Hangt af van | Vervalt deze fase, dan vervalt ook |
| --- | --- | --- | --- |
| Begin | S1–S4 | – | alles (R13) |
| A | A1–A8 | Begin | alles (R13) |
| B | B1–B4 | A | niets |
| C | C1–C8 | A | niets; elke stap van C staat los |
| D | D1–D6 | A | niets |
| E | ST1–ST7 | A | niets |
| F | F1–F3 | A, E | G, H, I |
| G | V1–V8 zwenk | F | niets; H gaat door |
| H1 | V1–V8 ladetoren | F | niets |
| H2 | V1–V8 toren | F | niets |
| I | I1–I4 | de vormen die klaar zijn | niets |
| J | J1–J5 | alles wat is gedaan | – |

**Het statusbestand** (`docs/status/0.9.9-onderhoud.md`, ten hoogste 80 regels): deze tabel met per stap de staat (`klaar`, `overgeslagen`, `bezig`) en de commit; de lijst "Overgeslagen" met de reden; de lijst "Keuzes" (R11); de metingen.

**Hervatten.** Stopt de sessie zonder reden, dan begint een nieuwe sessie met de hervatprompt. Zij leest het statusbestand, draait `npm ci` en `npm run meetlat:klein`, en gaat verder bij de eerste stap die niet `klaar` of `overgeslagen` is. Een stap die `bezig` was: `git status` en `git log` tonen of de commit er is; zo niet, dan begint de stap opnieuw vanaf een schone werkmap (`git checkout .`).

---

## 14. Prompts

### 14.1 Startprompt

Dit plan staat op GitHub op de branch `plan-0.9.9`, in `docs/` (alleen dit ene bestand is nieuw op die branch). Begin een cloudsessie op de branch `main`.

```
Onderhoud 0.9.9. Dit werk verandert geen functie van de app.
Het plan staat op de branch plan-0.9.9, in docs/. Lees het daar helemaal (git show):
docs/Bound – uitvoeringsplan onderhoud 0.9.9 (meetlat, opruimen, tests, één map per vorm).md
Ontbreekt het plan: stop en meld het.
Lees ook CLAUDE.md. Lees geen ander plan en niet het regelboek.

Voer het plan uit van hoofdstuk 5 tot en met hoofdstuk 11, in die volgorde, zonder stop.
De harde regels R1–R15 van hoofdstuk 2 gaan vóór alles, ook vóór CLAUDE.md.
Stel mij geen vraag (R11). Sla over wat niet door de meetlat komt (R2, R12). Stop alleen in de gevallen van R13.
Werk en push alleen op de branch onderhoud-0.9.9 (R10). Niets samenvoegen, geen tag, geen release.
Schrijf na elke stap het statusbestand en push.
Aan het eind: het eindrapport van J5, in eenvoudige taal.
```

### 14.2 Hervatprompt

Begin een cloudsessie op de branch `onderhoud-0.9.9`.

```
Onderhoud 0.9.9, hervatten.
Lees docs/status/0.9.9-onderhoud.md en
docs/Bound – uitvoeringsplan onderhoud 0.9.9 (meetlat, opruimen, tests, één map per vorm).md.
Volg "Hervatten" in hoofdstuk 13. Alle regels van de startprompt gelden.
```

---

## 15. Wat dit plan oplevert en wat niet

| Onderwerp | Na dit plan |
| --- | --- |
| Zekerheid | Een meetlat die bij elke latere wijziging toont of de uitvoer van de app verandert. Dit ontbrak voor de pagina's, de Engelse tekst en de panelen. |
| Opslag | `docs/` zonder de bestanden die niemand leest. De winst in MB volgt uit het leeslogboek en is vooraf niet bekend; van de 2319 MB is 1676 MB PNG. |
| Controles | Drie niveaus, verdeeld over machines. De tijden worden gemeten in C8. |
| De code | De zwenkdoos, de ladetoren en de toren hebben elk één map, voor zover elke aansluiting door de meetlat komt. |
| Een latere toevoeging | "Meer lagen zwenkarmen" is daarna een eigen, klein plan, met de werkwijze "klein". |
| Niet opgelost | De modules en de oude kaarten staan nog verspreid. De schakelaar `herzien`, het regelboek van 1,16 MB en het taalbestand van 316 kB zijn niet veranderd. |
