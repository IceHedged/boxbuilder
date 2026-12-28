# Bound – plan 0.9.7: de laatste ronde, samenvoegen en release

**Datum:** 25 december 2026.
**Voor:** Claude Code (uitvoering, in een cloudsessie op de repo `IceHedged/boxbuilder`) en de gebruiker (besluiten).
**Status:** voorstel. De keuzes EK1–EK6 wachten op de gebruiker.
**Vorige documenten:** het bouwplan 0.9 (6.6, hoofdstuk 7 tot en met 11), `docs/status/0.9.6-vormen.md` (de tabel "Open"; de vragen bij STOP 2 en STOP 3).
**Bekeken voor dit document:** GitHub op 25 december 2026, 09:15 UTC: `main` op `bf250ff1` (tag `v0.9.1`) en `0.9.6-vormen` op `063e37f8`. De code is gelezen en deels gemeten in een losse kopie. Er is niets in de repo veranderd.

**Let op de naam.** Ronde 0.9.5 is versie 0.9.6. Ronde 0.9.6 is versie **0.9.7**. Dit plan gebruikt de versie.

---

## 0. Samenvatting

- De vijf open branches liggen precies op elkaar. `0.9.6-vormen` bevat alles van 0.9.2 tot en met 0.9.6. Eén samenvoeging is dus genoeg.
- De actieve sessie (0.9.6) staat stil bij STOP 3. Zij wacht op zes antwoorden. Daarna volgt alleen stap I.
- De laatste ronde (0.9.7) kan na stap I beginnen. Zij hoeft niet naast 0.9.6 te lopen: dat wint weinig tijd.
- Voeg #23 samen in `main` vóór de code van 0.9.7. Maak nog geen tag.
- Drie regels van het bouwplan kloppen niet met de code. Zij vragen een besluit vóór de start: HZ5, de Ladekast (O5) en de vrije modus (hoofdstuk 3).
- Na 0.9.7 komt er één release: `v0.9.7`, met alles van 0.9.2 tot en met 0.9.7.

---

## 1. De staat

### 1.1 Branches en pull requests

| Versie | Branch | Laatste commit | Pull request | Staat | CI |
| --- | --- | --- | --- | --- | --- |
| 0.9.2 materiaal | `0.9.2-materiaal` | `f943779f` | #19 | klaar, open | groen |
| 0.9.3 dek, deur en wand | `0.9.3-dek-deur-wand` | `a87908f0` | #20 | klaar, open | groen |
| 0.9.4 vrije vorm | `0.9.4-vrije-vorm` | `493d0e01` | #21 | klaar, open | groen |
| 0.9.5 lades | `0.9.5-lades` | `a623e06a` | #22 | klaar, open | groen |
| 0.9.6 nieuwe vormen | `0.9.6-vormen` | `063e37f8` | #23 (concept) | STOP 3 | groen op `fc1e6b8f`, met de .msi |
| 0.9.7 omzetten en herzien | – | – | – | niet begonnen | – |

- Elke branch bevat de vorige branch helemaal. `main` zit in alle vijf. Samen zijn het 179 commits.
- Een proef van het samenvoegen van `0.9.6-vormen` in `main` gaf geen conflict. De uitkomst is bestand voor bestand gelijk aan `0.9.6-vormen`.
- De versie in `package.json` op `0.9.6-vormen` is nog 0.9.5. Stap I verandert dat.
- `claude/gracious-archimedes-954ywn` (5 commits, iconen en mockup van begin december) hoort **niet** bij 0.9. Laat deze branch buiten de samenvoeging.
- `plan-0.9` heeft 2 commits met een oudere versie van het bouwplan. De nieuwere versie staat al in `0.9.6-vormen`. Voeg `plan-0.9` niet samen.

### 1.2 De actieve sessie

De stappen A tot en met H zijn klaar. De laatste push was om 08:15 UTC. Er loopt geen CI-run. Stap I is: het akkoord verwerken, het changelog, versie 0.9.6 en #23 van concept naar "klaar". Bij 0.9.5 duurde dit deel, van STOP 3 tot een groene CI, ongeveer 80 minuten.

---

## 2. Kan de laatste ronde al beginnen?

| Werk | Nu al? | Reden |
| --- | --- | --- |
| De keuzes EK1–EK6 maken | **Ja** | Dit is werk voor de gebruiker. Het houdt de sessie van 0.9.6 niet op. |
| Stap A en B van 0.9.7 (nulmeting, inventaris, regels, schetsen) | Kan, na de antwoorden op STOP 3. **Voorstel: wacht op stap I.** | De code verandert dan niet meer (bij antwoord 4a). Maar stap I en stap B schrijven allebei in het regeldocument, het changelog en de documenttests. De winst is ongeveer een uur. |
| Stap C en verder (code) | **Nee** | 0.9.7 verandert bijna alle referenties. Dat vraagt een vaste basis: 0.9.6 klaar en in `main` (VO1). |

---

## 3. Bevindingen die het bouwplan veranderen

### 3.1 HZ5 is niet haalbaar zoals het er staat

HZ5 zegt: de nullijn `nullijn-modulair.json` is leeg na deze ronde.

- De nullijn heeft 8130 bekende meldingen van BC2b en BC3x, in 492 modulaire ontwerpen.
- Een steekproef van 82 ontwerpen gaf nu 1353 meldingen. In de nullijn hebben deze ontwerpen ook 1353 meldingen. Sinds 0.8.5 is er dus niets gedaald.
- Alle meldingen liggen in de bekleedstappen. Zij komen uit de gedeelde recepten.
- Sinds 0.9.4 is er een controle per beeld: BC2c. Zij heeft in alle oude ontwerpen samen 38 bekende meldingen.

**Voorstel (EK2):** HZ5 vervalt. In de plaats komt HZ5n: de lijsten `BEKEND_090`, `BEKEND_091`, `BEKEND_092` en `BEKEND_094` zijn leeg. De nullijnen blijven bestaan en mogen alleen dalen. Geen controle wordt ruimer (G16).

### 3.2 HZ1: de oude kaarten, gemeten

Alle 19 oude kaarten zijn gemeten in 3 maten, met de lijst `HERZIEN` voor elke kaart aan. "Telt" is een fout die ook bij een modulaire doos telt. "Bekend" is BC2b of BC3x in een bekleedstap (3.1). Totaal: 146 telt, 770 bekend.

| Groep | Kaart (aantal "telt") |
| --- | --- |
| Geen tellende fout | O1 Vakkenbak, O3a, Bakkentoren met deksel (D5), D3, D7, Veelhoekbak |
| Klein (1 tot 5) | O2 (1), Pennenbak (3), Bakkentoren (3), D6 (3), O4 (3), O3 (5) |
| Middel (10 tot 12) | O5 Ladekast (10), Kraagdoos (12) |
| Groot (15 tot 24) | Chitsu A (15), D4 (21), D2 (22), Chitsu B (24), Chitsu C (24) |

**Beperking:** deze meting zet alleen de lijst `HERZIEN` om. Er zijn ook plaatsen in de code die direct op `modulair` kijken. Stap B zoekt die plaatsen op. De aantallen kunnen daarna veranderen.

### 3.3 OZ: drie van de vier templates zijn om te zetten

| Template | Bewijs van gelijkheid | Uitkomst |
| --- | --- | --- |
| O1 Vakkenbak, O2 Scharnierdoos | MA3 en haar tests: zelfde karton, vlakken en stappen | om te zetten |
| Bakkentoren | TO3 en haar tests: ook de blokken, de scharnieren en de sluiting zijn gelijk | om te zetten |
| **O5 Ladekast** | LK2 en V453: alleen de lades en de buitenmaat zijn gelijk. De romp is anders: de platen P zijn 160 × 125 en de ladeplanken 159,5 × 124,5. Vanaf 6 lades is de doos 0,5 lager. | OZ2 en OZ3 zijn niet haalbaar |

**Voorstel (EK3):** O5 blijft een eigen template en krijgt `herzien` (HZ1). De modulaire doos met lades boven elkaar bestaat al als kaart ("Ladekastje met frontplaten").

### 3.4 De vrije modus

Een modulaire doos heeft geen vrije modus: de app weigert haar ("een module volgt de maat van haar cel"). De Vakkenbak, de Scharnierdoos en de Bakkentoren hebben haar wel. Na het omzetten verliest de gebruiker deze functie op die kaarten.

**Voorstel (EK4):**
- Een bestand in de vrije modus, of met eigen (uitzonderlijke) onderdelen, blijft openen met de oude template. Er verandert niets aan het bestand.
- Een nieuw ontwerp van deze kaarten is modulair.
- De oude templates blijven in de code. De modulaire basissen rekenen er ook mee.

---

## 4. Keuzes voor de gebruiker

**Zonder antwoord geldt het voorstel.** Alleen EK2, EK3 en EK4 veranderen het bouwplan.

| # | Keuze | Voorstel (a) | Andere keuze (b) |
| --- | --- | --- | --- |
| EK1 | Eén release of een release per ronde (K2) | Eén release: `v0.9.7` | Ook een release van 0.9.6 vóór 0.9.7 |
| EK2 | HZ5 (3.1) | HZ5n: de vier lijsten `BEKEND_…` leeg | De recepten herstellen tot de nullijn leeg is. Dat is een eigen, grote ronde. |
| EK3 | O5 Ladekast (3.3) | Eigen template, met `herzien` | Omzetten; de stuklijst van oude bestanden verandert dan |
| EK4 | Vrije modus (3.4) | Oude bestanden houden haar; nieuwe ontwerpen zijn modulair | O1, O2 en de Bakkentoren niet omzetten, alleen `herzien` |
| EK5 | De open punten (hoofdstuk 6) | Drie groepen: moet, als er tijd is, later | Alles in 0.9.7 |
| EK6 | #23 samenvoegen vóór 0.9.7 | Ja, zonder tag | Alles pas aan het eind samenvoegen |

---

## 5. De volgorde

| Fase | Wie | Handeling | Klaar als |
| --- | --- | --- | --- |
| **1** | Gebruiker | Antwoord op STOP 3 in de actieve sessie. Voorstel: `1a 2a 3a 4a 5a 6a`. | De sessie begint stap I. |
| **2** | Sessie 0.9.6 | Stap I. Zij schrijft ook `docs/status/0.9.7-overdracht.md`. | #23 is "klaar"; de CI is groen op de laatste code; versie 0.9.6. |
| **3** | Gebruiker | Voeg **alleen #23** samen, met "Create a merge commit". | `main` bevat `0.9.6-vormen`; de CI op `main` is groen. |
| **4** | Nieuwe sessie | Ronde 0.9.7 (hoofdstuk 7), op `0.9.7-omzetten`, gemaakt van `main`. | STOP 1, 2 en 3; het pull request is "klaar". |
| **5** | Gebruiker | Test de .msi uit de CI (8.2). | Geen blokkerende fout. |
| **6** | Gebruiker | Voeg het pull request van 0.9.7 samen. Zet de tag `v0.9.7`. | De release staat op GitHub, met de .msi. |

**Regels bij fase 3:**

| # | Regel |
| --- | --- |
| SM1 | Gebruik geen squash en geen rebase. De branches delen hun commits. Een squash breekt dat verband, en #19 tot en met #22 geven dan conflicten. |
| SM2 | GitHub zet #19 tot en met #22 normaal zelf op "merged", want hun commits staan dan in `main`. Gebeurt dat niet: controleer met `git merge-base --is-ancestor` dat de branch in `main` zit en sluit het pull request met een verwijzing naar #23. |
| SM3 | Zet geen tag `v0.9.2` tot en met `v0.9.6`, en ook niet alsnog `v0.9.0`. Elke tag `v*` maakt een release. Een late tag van een oude versie kan dan als nieuwste release op GitHub staan. |
| SM4 | Is de CI op `main` rood: begin niet aan 0.9.7. Herstel eerst op een eigen branch. |

---

## 6. De open punten

De tabel "Open" van 0.9.6 heeft nog ongeveer 80 open rijen. Sommige rijen bevatten meer punten. Zonder grens komt 0.9.7 niet af. Daarom drie groepen. Stap B maakt de volledige lijst en zet elk punt in één groep.

| Groep | Regel | Punten |
| --- | --- | --- |
| **M – moet** (houdt de release tegen) | Iets klopt niet in het echt: een vel, een maat, een botsing. Of de gebruiker heeft het al besloten. | De antwoorden 8a, 9a en 10a van STOP 2 (O-096-31, -32, -35, -45, -46, -48 t/m -53, -55, -56; O-096-44; O-096-38). V276 en F-2. O-092-4. O-095-5, O-095-7. PH-095-3, -4, -6. O-096-70, -71, -72. O-091-1 (nodig voor HZ5n). |
| **T – als er tijd is** | Iets is niet duidelijk op papier. Herstel per mechanisme in de gedeelde tekenlaag, niet per kaart. | O-094-13 … -20, O-095-6, O-095-9 … -29, de andere PH-095, O-096-33, -36, -73 … -86, -88 … -96. |
| **L – later** (0.9.8 of 1.0) | Een nieuwe functie, of een eigen ronde. | De kartonindeling (O-096-87), de koffersluiting (O-096-3), meer zwenklagen (antwoord 12a), de lijst Eigen modules uitbreiden (O-096-22), een dek boven een lade in de ladetoren (O-096-60), schuine schotten (K3). |

**Grens voor T:** ten hoogste drie pogingen per mechanisme (W10). Wat bij STOP 2 niet klaar is, gaat naar L, met een reden.

---

## 7. Ronde 0.9.7

Het werkplan van het bouwplan 0.9 (hoofdstuk 9, stap A tot en met I, met STOP 1, 2 en 3) blijft gelden. De inhoud per stap:

| Stap | Inhoud | Klaar als |
| --- | --- | --- |
| **A** | De branch, het concept-pull-request, de nulmeting op `main`. | De cijfers staan in het statusbestand. |
| **B** | (1) De lijst van alle plaatsen in de code die op `modulair` of `HERZIEN` kijken. (2) De meting van 3.2 opnieuw, met al die plaatsen. (3) De groepen M, T en L. (4) Een tabel met elke invoer van O1, O2 en de Bakkentoren, en haar plaats in de modulaire doos. (5) De regels OZ1–OZ3, HZ1–HZ4 en HZ5n in het regeldocument (27.33 en 27.34; V-nummers na het hoogste nummer). | **STOP 1.** |
| **C1** | **Eerst de gedeelde laag:** groep M, daarna groep T per mechanisme. De modulaire kaarten veranderen mee. | De matrix is 0 rood; de lijsten van HZ5n zijn leeg. |
| **C2** | **`herzien` per kaart** (HZ1–HZ3), van klein naar groot: de volgorde van 3.2. Kraagdoos en Chitsu als laatste. Eén commit per kaart. | Elke kaart: 0 tellende fouten, of buiten `HERZIEN` met een reden (HZ2). |
| **C3** | **Omzetten** (OZ1–OZ3): O1 met de Pennenbak, O2, de Bakkentoren met D5. Het openen van oude bestanden (EK4). | De 11 bestanden van deze templates in `tests/fixtures/` geven dezelfde stuklijst en maten; V37 en B-5 zijn hersteld of gesloten (HZ4). |
| **D, E** | De bediening van de omgezette kaarten; de zinnen in nl en en. | Playwright groen. |
| **F** | De omgezette kaarten in de matrix. De snelheid. De referenties **één keer** opnieuw schrijven, met naam en reden per kaart. | **STOP 2.** |
| **G** | De blinde lezer: elke oude kaart, want elke oude kaart is veranderd. | Elk punt is hersteld, gesloten of open met een nummer. |
| **H** | De PDF's van alle kaarten, de contactbladen, de volledige eindcontrole (8.1). | **STOP 3.** |
| **I** | Versie 0.9.7, het changelog, de releasetekst, het pull request op "klaar". | De CI is groen op de laatste code, met de .msi. |

**Waarom C1 vóór C2 en C3:** een fout in de gedeelde laag zit in elke kaart. Herstelt de sessie haar eerst, dan krijgt elke kaart maar één keer nieuwe referenties.

**Als de ronde te groot wordt:** bij STOP 2 mag de gebruiker de kaarten van de groep "groot" (D2, D4, Chitsu) buiten `HERZIEN` laten. Zij houden dan hun oude beelden en blijven werken. De release wacht daar niet op.

**Duur.** 0.9.4, 0.9.5 en 0.9.6 duurden 1,4 tot 2,4 dagen per ronde, met het wachten op antwoorden erbij. 0.9.7 raakt alle oude kaarten. Reken daarom op ten minste de tijd van 0.9.6.

---

## 8. De release

### 8.1 Controle vóór het samenvoegen (sessie, stap H en I)

De CI draait de volledige matrix niet. De sessie draait daarom zelf, op de laatste code:

1. `npm run check` en `npm test`
2. `npm run test:matrix` (0 rood)
3. `npm run test:zwaar` en `npm run test:zwaar:boxbuilder`
4. Playwright, de projecten `ui` en `snelheid`
5. Elk bestand in `tests/fixtures/` opent. O1, O2 en de Bakkentoren houden hun stuklijst en maten.
6. De versie is 0.9.7 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock`.
7. `CHANGELOG.md` heeft geen kop meer met "in bewerking". Boven 0.9.7 staat een korte samenvatting van 0.9.2 tot en met 0.9.7 voor de gebruiker van de app.

### 8.2 Test van de .msi (gebruiker)

De .msi staat bij de CI-run, onder "Artifacts", met de naam `bound-msi`.

| # | Handeling | Goed als |
| --- | --- | --- |
| 1 | Installeer de .msi over 0.9.1. | De app start en toont 0.9.7. |
| 2 | Open een oud, eigen bestand van een Vakkenbak, een Scharnierdoos en een Bakkentoren. Maak eerst een kopie. | De maten en de stuklijst zijn gelijk aan die in 0.9.1. |
| 3 | Bewaar een cel als eigen module. Sluit de app en open haar weer. | De module staat er nog. Dit deel is nog nooit in de .msi getest (O-096-23). |
| 4 | Maak een ladetoren en exporteer de PDF. | De PDF opent en is volledig. |
| 5 | Draai `npm test` op de pc (bijlage 2 van het bouwplan). | 0 rood. |

### 8.3 Samenvoegen en tag (gebruiker)

1. Voeg het pull request van 0.9.7 samen met "Create a merge commit".
2. Wacht tot de CI op `main` groen is (de laatste runs duurden 20 tot 45 minuten).
3. Zet de tag op die commit van `main`: `git switch main`, `git pull`, `git tag v0.9.7`, `git push origin v0.9.7`.
4. De tag start een nieuwe CI-run. Die run maakt de release met `Bound_0.9.7_x64_en-US.msi`.
5. Controleer dat de release bestaat en dat de .msi erbij staat.

**Is de run van de tag rood?** Start de run eerst opnieuw. Blijft hij rood, herstel dan de code op een branch. Verplaats een tag nooit als er al een release bij staat. Gebruik dan 0.9.8.

**Na de release:** de branches `0.9.2-…` tot en met `0.9.7-…` en `plan-0.9` mogen weg. De punten van groep L gaan naar een nieuw plan.

---

## 9. Prompts

### 9.1 Antwoord voor de actieve sessie (STOP 3)

```
1a 2a 3a 4a 5a 6a
Doe stap I. Schrijf daarna docs/status/0.9.7-overdracht.md, zoals de vorige overdrachten,
voor ronde 0.9.6 (versie 0.9.7).
Niets samenvoegen, geen tag, geen release. Meld het als de CI groen is.
```

### 9.2 Startprompt voor 0.9.7 (pas na fase 3)

Zet eerst dit document in `docs/` op GitHub, op de branch `plan-0.9.7`. Begin de cloudsessie op de branch `main`.

```
Ronde 0.9.6 (omzetten en herzien, versie 0.9.7). Dit is de laatste ronde van 0.9.
Je begint op main. Je werkt en pusht alleen op de nieuwe branch 0.9.7-omzetten (zie hieronder).
Het plan 0.9.7 staat op de branch plan-0.9.7, in docs/. Lees het daar (git show) en kopieer het naar docs/
op 0.9.7-omzetten. Voeg plan-0.9.7 niet samen. Ontbreekt het plan: stop en meld het.
Lees eerst helemaal:
- docs/Bound – plan 0.9.7 laatste ronde, samenvoegen en release.md
- docs/status/0.9.7-overdracht.md (ontbreekt het: meld het en gebruik docs/status/0.9.6-vormen.md)
- de documenten van de startprompt in hoofdstuk 11.1 van
  docs/Bound – bouwplan 0.9 (bewaarde functies in zeven rondes).md, met 6.6 en wijziging 2
- docs/status/0.9.6-vormen.md: de tabel "Open" en de vragen bij STOP 2 en STOP 3

Controleer: origin/main bevat origin/0.9.6-vormen (git merge-base --is-ancestor). Zo niet: stop en meld het.
Maak de branch 0.9.7-omzetten van origin/main en een concept-pull-request naar main,
"0.9.7: omzetten en herzien".

Volg hoofdstuk 7 van het plan 0.9.7 voor de inhoud per stap, en de regels van het bouwplan 0.9 voor de rest.
Staat iets in allebei, dan geldt het plan 0.9.7.
De keuzes EK1–EK6: volg voorstel (a), tenzij de gebruiker anders heeft beslist.
G22 geldt niet meer voor de oude kaarten: hun beelden mogen veranderen, met naam en reden.
Maten en stuklijsten van oude bestanden veranderen niet, behalve door een punt van groep M dat de gebruiker
bij STOP 1 heeft goedgekeurd.
Geen controle minder en geen grens ruimer (G16, G23).
Stop na B, F en H. Push alleen naar 0.9.7-omzetten. Niets samenvoegen, geen tag, geen release.
```
