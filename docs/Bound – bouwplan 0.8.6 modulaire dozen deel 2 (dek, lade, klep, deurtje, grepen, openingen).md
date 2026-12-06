# Bound – bouwplan 0.8.6: modulaire dozen, deel 2 (dek, lade, klep, deurtje, grepen, openingen)

**Datum:** 6 december 2026.
**Voor:** Claude Code (uitvoering) en de gebruiker (besluiten).
**Vorige documenten:** "Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten" (het **plan**), "Bound – bouwplan 0.8.5" (het **bouwplan 0.8.5**), het regeldocument (H27, H28), `docs/status/0.8.5-modulair.md`, `docs/0.8.5/blinde-lezer.md`.
**Bekeken voor dit document:** de repo op 6 december 2026 (versie 0.8.5 in `package.json`), het statusbestand, het changelog, het verslag van de blinde lezer, en de code in `src/boxbuilder/kern/modulair/`, `kern/bouwstenen/`, `kern/bekleding/vlakken.ts`, `kern/instructie/recept.ts`, `kern/templates/` en `ui/studio/Studio.svelte`.

---

## 0. Samenvatting

- 0.8.5 is klaar en samengevoegd. Het fundament werkt: referenties, invarianten, contract, matrix, blinde lezer.
- 0.8.6 bouwt fase 4 van het plan: **dek** (tussenbodem, dichte bovenkant, dekseltje, klep), **lade in een cel**, **deurtje**, **grepen** en de **plaat met een gat of uitsparing**.
- Twee vondsten in de code maken 0.8.6 kleiner dan het plan dacht:
  1. Een opening over de hele lengte van een wand **bestaat al** (BK1 en de romp met ladevak, H11.4). Alleen een opening in een deel van een wand is nieuw.
  2. Een uitsparing aan de rand **bestaat al** als veelhoek (H19.1; de boog van D7). Alleen het gat binnen de omtrek is nieuw.
- Eén principe voor vier dingen: een plaat die op een **drager** ligt. Er zijn drie dragers: **steun** (standaard, bestaat), **richel** en **vakken als steun** (besluiten van 6 dec 2026, hoofdstuk 3).
- Het werk gaat in **drie plakken met drie stops**. Na de tweede stop kan 0.8.6 al uitkomen. De rest kan dan in 0.8.6.1.
- De gebruiker heeft de keuzes van hoofdstuk 3 beslist (6 dec 2026). Bij STOP 1 ziet hij ze terug met getallen en een doorsnede.

---

## 1. De staat van 0.8.5

### 1.1 Wat klaar is

| Onderwerp | Staat |
| --- | --- |
| Stappen A t/m L van het bouwplan 0.8.5 | Alle klaar. STOP 1 en STOP 2: akkoord van de gebruiker (6 dec 2026). |
| Versie | 0.8.5 in `package.json` en `src-tauri/`. Pull request IceHedged/boxbuilder#11 is samengevoegd. |
| Kaarten | 23: Dozen 13 (met de Magneetdoos), Kasten en lades 7, Modulair 3 (Lege basisdoos, Naaidoos, Schrijfdoos). |
| Kern | `kern/modulair/` (boom, cellen, steun, losse-bak, modules, gereedschap, kaders, pasregels, plaats, contract, register, soorten), `kern/bouwstenen/magneet.ts`, `kern/templates/magneetdoos.ts`, `kern/invarianten.ts`, `kern/bouwplan.ts`. |
| Handleiding | Recepten "steun tegen de wand", "bak op de steunen", "lussen", "magneten" (`kern/instructie/modulair.ts`, `magneet.ts`). |
| Bediening | Gereedschap Niveau (N) en Bak (K), geest vóór de klik, weigering met reden en remedie, vensters Opbouw en Bouwvolgorde, schuif Uit elkaar, magneet slepen, "Handleiding: goed" in de statusbalk (worker). |
| Regeldocument | H27 en H28, status akkoord. |

### 1.2 Cijfers (uit het statusbestand)

| Meting | Uitkomst |
| --- | --- |
| `npm test` | 158 bestanden groen, 3746 tests, 37 s |
| `npm run check` | 0 fouten |
| Referenties | 26 ontwerpen (21 van vóór 0.8.5, 5 nieuw). De 21 oude zijn byte-gelijk gebleven. |
| Zware matrix modulair | 492 ontwerpen, 0 fouten (eerste loop: 284 rood, 7 oorzaken) |
| Blinde lezer | 102 van 111 beelden gelijk; 9 open |
| Rekentijd controle in de worker | Naaidoos 0,9 s; Bak in bak 1,2 s (grens 2 s) |

### 1.3 Wat open staat

| # | Punt | Bron | Voorstel voor 0.8.6 |
| --- | --- | --- | --- |
| O1 | De modules `steun` en `losseBak` hebben in `register.ts` nog de status `proef`. Geen bestand in `src/` roept `vrijeModules()` aan. De regel "de app toont alleen `vrij`" (AR4) werkt dus niet. | code | Stap B1: beide naar `vrij`; de Studio leest het register. Dit is nodig voor het werken in plakken (hoofdstuk 11). |
| O2 | De zware tests van Boxbuilder draaien niet in de CI. `test:zwaar` noemt alleen `tests/stab` en `tests/gedeeld`. | status A, open punt 2 | Stap B2: script en CI-stap (K6). |
| O3 | `npm test` duurt 37 s. De grens W1 is 20 s. Op `main` vóór 0.8.5 was het al 41 s. | status, open punt 1 | K6: de grens herzien of tests verplaatsen. |
| O4 | Besluit V2 (H27.12): "de app toont het draagvlak bij de cel". Het woord "draagvlak" staat nergens in `src/`. Niet gebouwd. | code | Stap B3. |
| O5 | De verbeterde beelden gelden alleen voor `modulair` en `magneetdoos` (`HERZIEN_085` in `recept.ts`). De 19 oude kaarten houden de oude beelden. | status K, vraag 10 | Niet in 0.8.6. Alle modules van 0.8.6 horen bij de template `modulair` en zijn dus al "herzien". In 0.9 worden de oude templates modulair; dan verdwijnt het verschil vanzelf. |
| O6 | Blinde lezer, 9 beelden open: 8 × de flappen van een steun (bestaand schotrecept), 1 × de stip op de magneet. Plus de punten 7 t/m 13 (symbolen, codes over elkaar, waarop een bak rust). | `blinde-lezer.md` | Stap B4: de drie symbolen uit het verslag (dubbele pijl, merk, halve slag). De lade van 0.8.6 heeft de dubbele pijl nodig. De flappen: met O5, in 0.9. |
| O7 | In een bekleedstap staan BC2b (7764) en BC3x (366) apart als "bekend". Dit zijn de bestaande bekleedrecepten. | status K, vraag 9 | Niet in 0.8.6. De aantallen mogen alleen dalen. |
| O8 | Namen op het snijvel: "MC11" is stuk 1 van MC1. Namen van smalle stroken op het linnenvel vallen over elkaar. | status K, vraag 11 en 12 | Stap B5, alleen voor `modulair` en `magneetdoos` (G1). |
| O9 | Gum op een modulaire doos staat niet in de statusbalk. De lussen steken in 3D door een dicht deksel. | status I, vraag 5 en 6 | Stap B6 (klein). |
| O10 | Kraagdoos: de binnenbodem staat niet in de kartonstuklijst. Chitsu: overlap bij andere maten dan de standaard. | status C en D | Niet in 0.8.6. Eigen kleine versie. |
| O11 | De Engelse PDF's zijn niet bekeken. De klik op een fout in de statusbalk is niet in de UI getest. | status K en J | In 0.8.6: één Engelse PDF per stop. Een proefontwerp met een fout voor de klik-test. |
| O12 | De lokale werkmap staat op de branch `0.8.5-ci-mu11`. `origin/main` is daarna bijgewerkt. Ik kan niet zien of die branch is samengevoegd. | `.git` | Stap A: Claude Code controleert dit en meldt het. |

### 1.4 Lessen uit 0.8.5 voor 0.8.6

| # | Les | Gevolg |
| --- | --- | --- |
| LS1 | De zware matrix liep pas in stap K. De eerste loop gaf 284 rode ontwerpen. | De matrix van een module is 0 **vóór** de volgende module begint (W2). |
| LS2 | De blinde lezer vond 18 verschillen in 111 beelden. | De blinde lezer leest elk nieuw recept in de plak waarin het ontstaat (W3). |
| LS3 | Een patroon in een loep gaf een pagina van 72 MB. | Test: elke pagina van een proef-PDF is kleiner dan 3 MB (MT17). |
| LS4 | De tekst `band.lus` ontbrak. De talentest ziet een sleutel die uit een code wordt gemaakt niet. | Test: elke samengestelde sleutel van elk ontwerp van de matrix bestaat in beide talen (MT18). |
| LS5 | Spoor B had de app niet gestart. | Een spoor met bediening levert een schermbeeld van de draaiende app vóór het samenvoegen (AG7). |
| LS6 | De tijdtest MU11 was rood in de CI door drukte. | Elke tijdmeting staat in het project "snelheid" (bestaat nu). |
| LS7 | Het fundament werkte: geen enkele oude kaart veranderde. | Dezelfde aanpak: referenties eerst, gelijkheidstest, één motor. |

---

## 2. Omvang

| In 0.8.6 | Niet in 0.8.6 |
| --- | --- |
| Achterstand van 0.8.5: O1, O2, O4, O6 (deels), O8, O9 | `herzien` voor de 19 oude kaarten (O5, 0.9); kraagdoos en chitsu (O10) |
| **Dragers:** richel (met mal) en vakken als steun, naast de steun | Schotten die schuin of gebogen dragen; eigen borddikte per drager |
| **Dek:** tussenbodem, dichte bovenkant, dekseltje, klep (één principe: plaat op een drager) | Klepstop; valse bodem; schuifdeksel |
| **Lade in een cel**, door elke buitenwand (MR7) | Lade in een losse bak; niveaus of bakken in een lade; frontplaat |
| **Plaat met een gat**; uitsparing aan de rand in een wand (H30) | Venster in een klep (0.8.7) |
| **Deurtje** in een buitenwand, scharnier links of rechts | Valklep (scharnier onder of boven); deurtje in een schot |
| **Grepen:** lipje, knop, halve maan, duimuitsparing | Magneet op klep, deurtje of lade (K1: 0.8.7) |
| Gereedschap Lade (L), Klep (C), Deurtje (U), Greep (G) | Gevouwen inzet en vouwkarton; Magneetdoos als basisdoos (0.8.7) |
| Voorbeelden Sieradendoos, Theedoos, Doos met luikjes | Toren, zwenkniveaus, oude templates omzetten (0.9) |
| Vaste vakken op een tussenbodem (K5) en het voorbeeld Ladedoos | |
| Doorsnede in 3D (K7) | |

Bouw niets uit de rechterkolom "alvast".

---

## 3. Besluiten van de gebruiker (6 dec 2026)

De gebruiker is akkoord met de voorstellen K1 en K3 t/m K9. K2 is anders beslist: de richel komt als keuze naast de steun. Nieuw is K10: vakken als steun. Bij STOP 1 ziet de gebruiker elk besluit terug met getallen en een doorsnede.

| # | Onderwerp | Besluit | Toelichting |
| --- | --- | --- | --- |
| K1 | **Magneet op een klep, een deurtje of een lade.** Het plan zet dit in 0.8.6. | **Akkoord:** naar 0.8.7. | Een magneet van 10 × 10 heeft een vlak van ten minste 20 × 20 nodig waar hij tegenaan sluit. Een klep rust op een rand van 2,4 breed. Er is dus eerst een aanslagvlak nodig. Dat is een eigen ontwerp. |
| K2 | **Waar rust een plaat of een bak op?** | **De richel komt in 0.8.6 als keuze naast de steun.** De steun blijft de standaard (B3, B10). | Steun: staat op de vloer, geen mal, de cel eronder is aan elke zijde 2,4 smaller. Richel: 12 hoog, hoog tegen de wand, mal nodig, de cel eronder houdt de volle breedte. Regels: 6.9. |
| K10 | **Vakken als steun.** | **De schotten van de cel onder een niveau kunnen de drager zijn.** Aanzetten kan op twee manieren: (1) klik met Kiezen op een bestaande steun; Eigenschappen toont dan de bestaande bediening van Vakken; (2) klik met het gereedschap Vakken op een bestaand niveau of op een bestaande steun. De hoogte van deze vakken sleept de gebruiker met dezelfde greep als bij de steun. | Dit is regel MR3 van het plan ("schotten dragen mee"). Regels: 6.9. Bediening: MU30–MU32. |
| K3 | **Lade: wat draagt de plaat erboven?** | **Akkoord:** twee dragers langs de schuifrichting: steunen (standaard) of richels. | Met steunen is de lade 2 × 2,4 smaller dan het vak; de steunen zijn de geleiders. Met richels houdt de lade de volle breedte en blijft zij onder de richels. |
| K4 | **Deurtje:** in de wand (vlak) of op de wand (opliggend)? | **Akkoord:** in de wand, met een aanslagstrook aan de binnenkant en het scharnier onder het papier (zoals D2 en D7). | Zo toont de mockup het. |
| K5 | **Vaste vakken boven een tussenbodem** (schotten die op de tussenbodem staan). | **Akkoord:** wel. | Dezelfde bouwsteen als K10: een cel met een eigen ruimte (MD13). De bouwsteen komt in stap D; het voorbeeld Ladedoos in stap L. |
| K6 | **Achterstand:** (a) register en AR4, (b) zware tests in de CI, (c) de grens van `npm test`, (d) draagvlak tonen, (e) drie nieuwe symbolen, (f) namen op snijvel en linnenvel. | **Akkoord:** (a) ja. (b) ja: referenties en composities in de CI; de volle modulaire matrix alleen met de hand en vóór een release. (c) de grens W1 wordt 45 s; "een test van meer dan 1 s is een fout" blijft. (d), (e), (f): ja, alleen voor `modulair` en `magneetdoos`. | (c): pas CLAUDE.md aan (W1) en noem het in het changelog. |
| K7 | **Doorsnede** (schuif in 3D; icoon akkoord in B14). | **Akkoord:** wel, als laatste stap van de bediening. Alleen 3D, geen kern. | Vervalt als eerste bij tijdnood; meld het dan. |
| K8 | **Standaard greep.** | **Akkoord:** lade: lusje (LT1). Klep, dekseltje en deurtje: lipje van linnen. Losse bak: lussen (blijft). | – |
| K9 | **Nieuwe kaarten** in de groep Modulair. | **Akkoord:** Sieradendoos, Theedoos, Doos met luikjes, Ladedoos. | Elk voorbeeld toont één nieuwe module. |

De voorstellen in hoofdstuk 6 waar "voorstel" bij staat (maten en spelingen) zijn nog geen besluit. De gebruiker bevestigt ze bij STOP 1, met getallen.

---

## 4. Begrippen (nieuw)

Gebruik deze woorden in de code, de tests, de teksten en de documenten. Gebruik geen synoniemen.

| Begrip | Betekenis |
| --- | --- |
| **Dek** | Een plaat van grijsbord die op een cel ligt. Vier soorten: tussenbodem, dichte bovenkant, dekseltje, klep. |
| **Tussenbodem** | Een vast dek tussen twee niveaus. De bovenkant is de vloer van het niveau erboven. |
| **Dichte bovenkant** | Een vast dek op het bovenste niveau van een vak. |
| **Dekseltje** | Een los dek op het bovenste niveau, met een greep. |
| **Klep** | Een dek op het bovenste niveau met een linnen scharnier aan één zijde. |
| **Drager** (herzien) | Waar een niveau of een dek op rust. Een drager heeft een soort (steun, richel of vakken) en zijden (kort, lang of rondom). |
| **Richel** | Een beklede strook van grijsbord, 12 hoog, hoog tegen een binnenwand. De bovenkant draagt een bak of een dek. De richel staat niet op de vloer. |
| **Mal** | Een strook grijsbord uit de rest. De maker zet de mal op de vloer tegen de wand en legt de richel erop. Zo komt de richel op de goede hoogte. Hulpmiddel in de stuklijst (bestaat: GV3). |
| **Vakken als steun** | De schotten van een cel hebben de hoogte van een steun. Hun bovenkant draagt de bak of het dek erboven. |
| **Cel met een eigen ruimte** | Een cel die zelf in vakken is verdeeld. De schotten staan op de vloer van de cel. |
| **Deksteun** | Een drager (steun, richel of vakken) onder een dek op het bovenste niveau. |
| **Scharniersteun** | De steun of richel aan de scharnierzijde van een klep. Het linnen van de klep zit eraan vast. |
| **Opening** | De plaats in een buitenwand waar een lade doorheen schuift of een deurtje in draait. |
| **Volle opening** | Een opening over de hele lengte van de wandplaat. De wand bestaat dan uit stroken (bestaat: BK1, H11.4). |
| **Gedeeltelijke opening** | Een opening in een deel van de lengte. Zij is een gat of een uitsparing. |
| **Gat** | Een opening door de plaat heen, binnen de omtrek. Nieuw. |
| **Uitsparing** | Een opening door de plaat heen die de rand raakt. Bestaat als veelhoek (H19.1, D7). |
| **Inkeping** | Een verdieping die niet door de plaat gaat (H28, MG5). Bestaat. |
| **Kant** | De buitenwand van een lade of deurtje: voor, achter, links of rechts. |
| **Deurtje** | Een scharnierend luik in een opening van een buitenwand. |
| **Aanslag** | Een strook aan de binnenkant van de wand waar een deurtje tegenaan sluit. |
| **Greep** | Lussen, lusje, lipje, knop, halve maan of duimuitsparing. |

**Let op:** het plan 0.8.5 (R2-6) noemt de uitsparing "inkeping aan de rand". H28 gebruikt "inkeping" al voor de verdieping van een magneet. Vanaf nu: **inkeping = niet door, uitsparing = door en aan de rand, gat = door en binnen de omtrek.**

---

## 5. Gegevens

| # | Regel |
| --- | --- |
| MD7 | `Niveau` krijgt drie optionele velden: `module` (nu ook een lade), `dek` en `deur`. Een bestand van 0.8.5 opent zonder verschil (G2). |
| MD8 | `Lade = { soort: "lade", kant, vakindeling?, greep? }`. Een lade heeft een vakindeling (H12.8), geen niveaus en geen bakken. |
| MD9 | `Dek = { soort: "vast" \| "los" \| "klep", drager?, dragerSoort?, kant?, greep?, speling? }`. `kant` is de scharnierzijde van een klep. `drager` en `dragerSoort` (MD17) gelden voor het bovenste niveau (deksteunen); bij een tussenbodem is de drager die van het niveau erboven. |
| MD10 | `Deur = { kant, scharnier: "links" \| "rechts", greep? }`. |
| MD11 | `LosseBak.greep?: "lussen" \| "duim" \| "geen"`. Het veld `lussen` van 0.8.5 blijft leesbaar: `lussen: true` = "lussen". |
| MD12 | `Greep` per module is een gesloten lijst (GP1). Elke maat van een greep is een `Parameter`: berekend, en vrij te geven (B15). |
| MD13 | `Niveau.ruimte?`: de cel heeft een eigen ruimte: een vakindeling van H12 met inhoud (K5, K10). Alleen in een cel met een vloer: de bodem of een tussenbodem. Het pad van een cel daarin: het pad van de cel, een schuine streep, en het pad in de ruimte (zoals MA6). Het segment-id is het pad van de cel (MA7). Een cel met een eigen ruimte telt als één laag in MA8 (a). |
| MD17 | `Niveau.dragerSoort?: "steun" \| "richel" \| "vakken"` (standaard "steun"). `Dek.dragerSoort?` op dezelfde manier voor het bovenste niveau. `Niveau.drager` en `Dek.drager` (de zijden) krijgen de extra waarde "geen"; die is alleen geldig bij de soort "vakken". Een bestand van 0.8.5 heeft deze velden niet en opent gelijk. |
| MD14 | `Plaat.gaten?: Gat[]` met `Gat = { x, y, l, b }`: de hoek linksonder en de maat, op de kant waar gesneden wordt. Een uitsparing staat in `Plaat.vorm` (bestaat). De omvattende rechthoek van een uitsparing staat in `Plaat.uitsparingen` (besluit V45). |
| MD15 | `Opening` in `kern/bekleding/vlakken.ts` (nu: `wand`, `z0`, `z1`) krijgt de optionele velden `x0` en `x1`. Zonder deze velden: een volle opening, zoals nu. `x0` en `x1` tellen vanaf de linkerrand van de wand, van buiten gezien; in de strook: x = rib + wand − x (besluit V49). |
| MD16 | `pasToe` krijgt de gereedschappen `lade`, `dek`, `deur`, `greep` en `kant`. Elke weigering heeft een reden en een remedie (MR22). |

---

## 6. Regels (voorstel voor het regeldocument)

Claude Code schrijft deze regels in stap C uit in het regeldocument, elk met een voorbeeld met getallen dat een test narekent. De nummers hieronder zijn de nummers voor het regeldocument. De prefixen DK, OP, LC, KP, DT, GP en DR zijn vrij (gecontroleerd). Waar "voorstel" staat, geeft het plan of het regeldocument de maat niet.

### 6.1 Dek (H27, nieuw 27.14)

| # | Regel |
| --- | --- |
| DK1 | Een dek is een plaat van grijsbord, dikte t, op een cel. Een tussenbodem ligt tussen twee niveaus. De drie andere soorten liggen op het bovenste niveau van een vak, van de doos of van een losse bak. |
| DK2 | **Een dek rust op een drager** (6.9): steun (standaard), richel of vakken. Tussenbodem: de drager van het niveau erboven (MR13). Bovenste niveau: deksteunen met een eigen soort en eigen zijden (standaard: steun, kort). |
| DK3 | **Vloer.** De hoogte van een niveau loopt van vloer tot vloer (MR17). Met een tussenbodem is de vloer van het niveau erboven de bovenkant van de beklede plaat. De steun is dan (t + 2p) lager dan zonder tussenbodem. De eigenaar van de niveaulijn verandert niet (ME1). |
| DK4 | **Steunen boven een tussenbodem** staan op de tussenbodem, niet op de bodem (tweede zin van MR12). Een steun staat op de hoogste vloerplaat onder zijn niveau. |
| DK5 | **Hoogte op het bovenste niveau.** De bovenkant van het beklede dek ligt 0,5 onder de bovenrand van de wand (voorstel, pasregel MS6). |
| DK6 | **Maat.** Vast dek: de netto maat van het vak min 0,5 per zijde (voorstel, MS7). Dekseltje en klep: min 1,0 per zijde (besluit B4, MS5). Naar beneden op 0,5 (H1.1). |
| DK7 | **Bereikbaar** (MR6, MR14). Een cel onder een vast dek zonder lade en zonder deurtje geeft de melding "Deze cel is niet bereikbaar", met de remedie: maak een lade of een deurtje, of kies een dekseltje of een klep. De app weigert niet (AR10). |
| DK8 | **Module onder een dek** (MR11, herzien). Met steunen: een losse bak staat tussen de deksteunen; zijn bovenrand ligt ten minste MS3 onder de onderkant van het dek. Met richels: de bak houdt de volle breedte; zijn bovenrand ligt ten minste MS3 onder de onderkant van de richels. |
| DK9 | **Bekleden.** Elk dek is aan beide zijden bekleed (vlaktype vrij-plaat, BK3; tegen kromtrekken). Een vast dek is bekleed vóór het op de steunen komt. |
| DK10 | **Volgorde** (na MR23). Steunen plaatsen → wat in de cel hoort en niet door een opening kan → dek plaatsen → de modules van het niveau erboven. Verbinding: lijm op de bovenkant van de steunen. |

### 6.2 Opening (nieuw hoofdstuk H30; H29 blijft vrij voor de gevouwen inzet)

| # | Regel |
| --- | --- |
| OP1 | Drie bewerkingen van een plaat: inkeping (niet door; bestaat), uitsparing (door, aan de rand; bestaat als veelhoek), gat (door, binnen de omtrek; nieuw). |
| OP2 | Een opening is vol of gedeeltelijk. **De app kiest**, de gebruiker niet. Vol: het vak van de cel beslaat de hele lengte van de wand (er ligt geen ander vak aan die wand). De wand bestaat dan uit een strook onder en een strook boven de opening (H11.4); een strook met hoogte 0 vervalt. Gedeeltelijk: een uitsparing als de opening de onderrand of de bovenrand van de plaat raakt, anders een gat. |
| OP3 | **Randen** (voorstel). Tussen een gat en de rand van de plaat: ten minste 8. Tussen twee openingen in één wand: ten minste 10. Past dat niet, dan wordt de opening smaller; de lade of het deurtje volgt de opening. Wordt de opening kleiner dan 20: weigering met reden en remedie. |
| OP4 | **Stuklijst.** Eén regel per plaat, met de toevoeging "met gat l × b" of "met uitsparing". De kartonindeling rekent met de omvattende rechthoek. |
| OP5 | **Aftekentekening.** Elke opening heeft twee plaatsmaten (vanaf de linkerrand en vanaf de onderrand) en haar lengte en hoogte. De print 1:1 toont de omtrek. |
| OP6 | **Bekleden** (BK1, uitgebreid). Een opening krijgt de omslag o naar binnen, zoals een bovenrand. Hoeken volgens H3. Bij een gat: het papier in de opening insnijden van hoek naar hoek en de flappen om de randen vouwen. Is de flap langer dan de halve opening, dan wordt hij ingekort. |
| OP7 | **In 3D en in de beelden is een plaat met een gat één plaat.** Geen naad. Door een gat kijk je heen: de beeldcontrole (BC2) telt een gat niet als dekking. Claude Code onderzoekt in stap H1 hoe: een echte vorm met een gat in `Blok3D`, of gesplitste blokken zonder naad. Hij meldt de keuze in het statusbestand, met een test. |
| OP8 | **Recept "opening snijden"** in de stap karton: één beeld per plaat met een gat of uitsparing, met de maten van OP5. |
| OP9 | **Invariant INV7.** Elke opening heeft precies één deel dat erdoor beweegt (lade) of erin draait (deurtje). In de dichte stand ligt geen ander blok in de opening. |

### 6.3 Lade in een cel (H27, nieuw 27.15)

| # | Regel |
| --- | --- |
| LC1 | **Waar** (MR7). In elke cel van de doos die een buitenwand raakt. De lade heeft een `kant`. Geweigerd, met reden en remedie: (a) de cel raakt geen buitenwand; (b) de kant is de achterwand en de rug van een kast ligt ervoor; (c) de cel ligt in een losse bak; (d) de opening ligt achter de rand van het deksel (MR28). |
| LC2 | **Dek erboven, vloer eronder.** Boven een lade ligt altijd een vast dek: een tussenbodem of een dichte bovenkant. Een lade op niveau 2 of hoger ligt op een tussenbodem. Het gereedschap Lade maakt beide erbij. De zijden van de drager onder het dek zijn afgeleid: de twee zijden langs de schuifrichting (K3). De keuze voor de zijden is dan grijs, met de reden. De soort is steun (standaard) of richel. De soort "vakken" kan niet: een cel met een lade heeft geen eigen ruimte. |
| LC3 | **Ladevak.** Met steunen: de ruimte tussen de twee steunen, de vloer en het dek. Met richels: de ruimte tussen de wanden, de vloer en de onderkant van de richels. De diepte loopt van de buitenkant van de wand tot de achtergrens van de cel. De lade is de bouwsteen lade (H11.5) met dit vak: sl uit het ontwerp (standaard 1), tf = 0, r = 0. De stopstrook van H11.5 blijft. |
| LC4 | **Opening.** Hoogte = het ladevak; de onderkant ligt op de vloer. Breedte bij een gedeeltelijke opening = het ladevak. Een volle opening loopt over de hele lengte van de wandplaat: naast het ladefront zijn dan de koppen van de zijwanden en van de steunen te zien, zoals bij de romp (H11.4). De kop van een steun aan een opening is bekleed: de flap gaat om de kop (voorstel). Op niveau 1 loopt een gedeeltelijke opening door tot de onderrand van de wand (uitsparing): onder de opening blijft geen strook van 2 mm staan (voorstel). |
| LC5 | **Vakken.** Een lade is een segment (LD1–LD5). Het paneel Vakken en het gereedschap Vakken (W) werken erop. |
| LC6 | **Kaders.** De lade is buiten ten minste 15 hoog en 30 breed (voorstel). Het gereedschap weigert; een maat die het kader breekt, geeft een melding (MR22). |
| LC7 | **Beweging.** De lade schuift langs haar kant, over haar hele diepte. INV5: de baan is vrij. De lade hangt niet af van het deksel, behalve bij MR28. |
| LC8 | **Onderdelen en samenvoeging.** Onderdeel van de soort `lade` (bestaat). Samenvoeging `ladePassen` (schuif, meet na; bestaat). Gelijke lades doen hun stappen samen (× n). |
| LC9 | **Gelijkheid.** Een lade in een cel heeft dezelfde delen als `bouwLade` met hetzelfde vak. Een wand met een volle opening heeft dezelfde stroken als de romp van H11.4 met dezelfde maten. Een test bewijst beide. |

### 6.4 Klep en dekseltje (H27, nieuw 27.16)

| # | Regel |
| --- | --- |
| KP1 | **Waar.** Op het bovenste niveau van een vak, van de doos of van een losse bak. Niet in een cel met een lade (daar ligt een vast dek). |
| KP2 | **Dekseltje.** Een los dek met een greep. Het rust op de deksteunen. Samenvoeging: schuif, zoals "deksel passen". |
| KP3 | **Klep.** Een dek met een linnen scharnier aan de zijde `kant` (standaard achter). Tussen de klep en de wand aan die zijde ligt de spleet g = t + 1 (H11.3). |
| KP4 | **Scharnier** (voorstel). Eén strook linnen aan de onderkant: 10 op de klep en 10 op de binnenkant van de scharniersteun; lengte = de klep − 4 (BB8). De maker zet de klep en de scharniersteun vlak op tafel aan het linnen. Daarna gaat de scharniersteun tegen de wand. Zo is geen maat op het werkstuk nodig. |
| KP5 | **Rusten.** De klep rust op de deksteunen aan de twee zijden haaks op het scharnier. Met de drager rondom ook op een steun aan de vrije rand. |
| KP6 | **Volgorde van bekleden.** Bovenzijde bekleden → scharnier en lipje op de onderzijde → onderzijde bekleden. Het linnen ligt dus onder het papier van de onderzijde (zoals N49). |
| KP7 | **Beweging.** De klep draait van 0 tot ten minste 100° (INV5). Zij opent na het deksel of de kast van de basisdoos (MR29). |
| KP8 | **Knop onder een deksel.** Ligt er een deksel of een kast boven de klep, dan ligt een klep met een knop (knophoogte + 1) lager (zoals LT3). |
| KP9 | **Kaders.** De kleinste zijde van een klep of dekseltje is ten minste 30 (voorstel). |

### 6.5 Deurtje (H27, nieuw 27.17)

| # | Regel |
| --- | --- |
| DT1 | **Waar.** Zoals LC1 (a) t/m (d). Ook geweigerd: een cel met een lade, en een wand waar een steun van dit vak voor de opening staat (remedie: kies een andere drager). Het deurtje heeft een `kant` en een scharnierzijde: links of rechts, van buiten gezien. |
| DT2 | **Opening.** De doorsnede van de cel aan die wand, met ten minste 8 wand rondom (OP3). Een deurtje heeft dus altijd een gat. Onder het deurtje blijft een drempel staan. |
| DT3 | **Deurtje.** Een plaat in de opening, vlak met de buitenkant van de wand (K4). Speling 1,0 per zijde (MS5). De spleet aan de scharnierzijde stelt Claude Code voor in stap C, met H18.1 en H21 als bron. |
| DT4 | **Scharnier onder het papier** (N49, N54, N55; zoals `deurenOpRomp` van D2). Buitenstrook van linnen op het kale karton, vóór buiten bekleden. Binnenstrook na buiten bekleden. |
| DT5 | **Aanslag.** Een strook grijsbord van 10 breed aan de binnenkant van de wand, langs de vrije rand; 5 ervan ligt voor de opening (voorstel). Een schot of een steun op die plaats is ook een aanslag; dan vervalt de strook. |
| DT6 | **Bekleden.** Het deurtje heeft een eigen vel buiten (omslag aan de drie vrije randen) en een spiegel binnen. De wand volgt OP6. |
| DT7 | **Beweging.** Het deurtje draait naar buiten van 0 tot ten minste 110° (INV5, KB). "Scharnieren tonen" (H21) toont de stroken. |
| DT8 | Een deurtje maakt zijn cel bereikbaar (DK7). |

### 6.6 Greep (H27, nieuw 27.18)

| # | Regel |
| --- | --- |
| GP1 | **Gesloten lijst per module.** Losse bak: lussen (MR20) · duimuitsparing · geen. Lade: lusje (LT1–LT5) · halve maan · knop. Klep, dekseltje, deurtje: lipje · knop. |
| GP2 | **Lipje** (voorstel). Een strook linnen, dubbel gevouwen, 15 breed, 15 vrij en 15 gelijmd; lengte 60. In het midden van de vrije rand, onder het papier van de onderzijde. Het lipje staat in de stuklijst. |
| GP3 | **Halve maan en duimuitsparing.** Een uitsparing (OP1) in de bovenrand: een halve cirkel met straal 10 (voorstel; vrij te geven). Lade: in het front. Bak: in de twee korte wanden. De vorm is een veelhoek met een boog in stappen van 10°, zoals D7 (H19.4). De bekleding volgt BK4. |
| GP4 | **Knop.** Een onderdeel dat de gebruiker koopt. Invoer: doorsnee en hoogte (voorstel: 10 en 10). In de stuklijst onder Hulpmiddelen. Recept: één beeld, "prik een gat en zet de knop vast". |
| GP5 | Het gereedschap Greep (G) wisselt de greep van de module onder de muis. De optiezone toont de keuzes van GP1. |

### 6.7 Algemeen (H27, aanvulling op 27.8 en 27.9)

| # | Regel |
| --- | --- |
| MR26 | **Buitenwand.** Een cel raakt een buitenwand als er geen ander vak tussen de cel en die wand ligt. |
| MR27 | **Cel met een eigen ruimte** (K5, K10; MD13). Een cel met een vloer kan een eigen ruimte hebben. De schotten staan op de vloer (H12.9). Dragen zij niets, dan hebben zij de gewone schothoogte (H11.2). Dragen zij een niveau of een dek, dan geldt DR6. |
| MR28 | **Rand van het deksel.** Bij de basis bak met Deksel ligt elke opening geheel onder de rand van het deksel, met 1 ertussen. Het gereedschap weigert anders, met de remedie "Maak de rand van het deksel lager of het niveau lager". |
| MR29 | **Volgorde van openen.** Eerst het deksel of de kast. Daarna kleppen en dekseltjes. Lades en deurtjes zijn onafhankelijk. `standBij` is de enige bron (L5). |
| MR30 | **Gum.** De gum haalt weg in deze volgorde: module (bak of lade) → deurtje → dek → niveau. Haalt de gum een lade weg, dan blijft het dek liggen; de melding DK7 volgt. |

### 6.8 Pasregels (aanvulling op 27.6)

| # | Pasregel | Waarde |
| --- | --- | --- |
| MS5 | Dekseltje, klep en deurtje, per zijde | 1,0 (dekseltje: besluit B4; klep en deurtje: voorstel) |
| MS6 | Bovenkant van een dek onder de bovenrand van de wand | 0,5 (voorstel) |
| MS7 | Vast dek, per zijde | 0,5 (voorstel) |
| MS8 | Lade | sl, de bestaande regel van H11.5 |
| MS9 | Hoogte van een richel | 12 (plan 5.4, besluit B4) |

De pasregels staan in het materiaalprofiel (MS4). Een bestand zonder deze waarden gebruikt de standaard.

### 6.9 Drager: steun, richel en vakken (H27, aanvulling op 27.3)

Besluiten K2 en K10. De steun van 0.8.5 verandert niet.

| # | Regel |
| --- | --- |
| DR1 | Een drager heeft een **soort** (steun, richel of vakken) en **zijden** (kort, lang of rondom; MR13). De soort is een keuze per niveau en per dek. Standaard: steun, kort (B3, B10). De bovenkant van elke drager ligt op dezelfde hoogte: de hoogte van de steun (MR2, DK3). De vloer, de hoogte van het niveau en de eigenaar van de niveaulijn hangen dus niet af van de soort. |
| DR2 | **Richel.** Een strook grijsbord, dikte t, bekleed als een schot (ts = t + 2p), hoogte MS9 = 12. Hij zit tegen de wand, het schot of de steun aan zijn zijde. Zijn bovenkant ligt op de hoogte van DR1. Lengte: zoals de steun (MR2). Een richel hangt alleen in de cel direct onder wat hij draagt; hij loopt niet door lagere cellen. Is de cel lager dan 12 + 15 (voorstel), dan weigert het gereedschap de soort richel, met de remedie "Kies steunen". |
| DR3 | **Netto maat onder een richel.** De cel onder een richel houdt de volle lengte en breedte (anders dan MR2). Een module in die cel blijft onder de richel: DK8 en LC3. |
| DR4 | **Mal.** Elke richelhoogte heeft één mal: een strook grijsbord uit de rest, met de hoogte van de vloer tot de onderkant van de beklede richel. De formule en de afronding volgen uit DR1; Claude Code geeft ze in stap C met een voorbeeld. De mal staat op de hoogste vloerplaat onder de richel (DK4). De mal staat in de stuklijst onder Hulpmiddelen (zoals GV3). Is er geen vloerplaat in de cel (de cel rust zelf op steunen zonder tussenbodem), dan meet de mal vanaf de bodem van het vak. |
| DR5 | **Richel plaatsen** (samenvoeging, verbinding lijm, zoals MR23). Volgorde in de gastheer: na "steunen plaatsen". De samenvoeging noemt de wand, de richting en de mal. Richels bekleden gebruikt het recept van het schot. |
| DR6 | **Vakken als steun** (MR3 van het plan, K10). De cel onder een niveau of onder een dek krijgt een eigen ruimte (MD13). De schotten daarin hebben de hoogte van een steun (DR1), niet de gewone schothoogte van H11.2. Hun bovenkant draagt de bak of het dek. Voorwaarde: de cel heeft een vloer (de bodem of een tussenbodem); anders weigert het gereedschap, met de remedie "Maak eerst een tussenbodem". |
| DR7 | **Steunen aan de wand bij vakken als steun.** Standaard blijven de steunen aan de gekozen zijden staan; de schotten dragen mee. De gebruiker kan de zijden op "geen" zetten. Dan dragen alleen de schotten. De app meldt "De bak kan kantelen" als de schotten de middelste helft van de bak niet omvatten, in de lengte en in de breedte (voorstel). De app weigert niet (AR10). |
| DR8 | **Eén eigenaar** (ME1, ME3). De bovenkant van een dragend schot en de bovenkant van een richel zijn een greep met dezelfde eigenaar als de steun: de hoogte van het niveau eronder. Slepen zet die hoogte vast. Een dubbelklik geeft haar weer vrij (ME2). |
| DR9 | **Terug naar steun.** Heeft de cel onder een drager van de soort "vakken" nog maar één vak, dan wordt de soort weer "steun" en vervalt de eigen ruimte. Staat de zijde op "geen", dan worden de zijden weer "kort". De gum op een dragend schot haalt dat schot weg (zoals H12). |
| DR10 | **Niet samen.** Een cel met een eigen ruimte heeft zelf geen module; de modules staan in haar vakken. Een cel met een lade heeft geen eigen ruimte (LC2). |
| DR11 | **Onderdelen** (G7). Richels van één cel zijn samen één onderdeel van de soort `steun`. Dragende schotten zijn een onderdeel van de soort `schotten` (bestaat); hun gastheer volgt SC2. Geen nieuwe soort onderdeel. |
| DR12 | **Draagvlak** (besluit V2). De app toont bij de cel het draagvlak per drager: steun en richel ts min de speling; een dragend schot ts over zijn hele lengte. |

---

## 7. Handleiding

| Onderdeel | Bestaat | Nieuw |
| --- | --- | --- |
| Deksteunen | Steunen bekleden en plaatsen (0.8.5) | – |
| Richel | Schot bekleden (zoals de steun) | Beeld "mal op de vloer tegen de wand" en beeld "richel op de mal, tegen de wand" (lijmvlak, richtlijnen, de maat van de mal). De mal in de stap karton. |
| Vakken als steun | Schotten bekleden en plaatsen (H12.9) | De maat van de hoogte in het beeld "schotten aandrukken"; beeld "bak op de schotten" (of "plaat op de schotten") |
| Vast dek | Plaat bekleden (BK3) | Beeld "plaat op de steunen": lijm op de steunen, de plaat van boven, richtlijnen. Lijkt op "bak op de steunen". |
| Wand met een volle opening | Romp met ladevak (H11.4), BK1 | – |
| Wand met een gat of uitsparing | Veelhoek (H19.1), boog (BK4) | "Opening snijden" (OP8); "papier in de opening insnijden en omvouwen" (OP6) |
| Lade | Lade bouwen, bekleden, lusje (BV3), `ladePassen` | Beeld "lade in de opening" met de dubbele pijl (heen en terug) |
| Dekseltje | Plaat bekleden | Lipje; "dekseltje past" |
| Klep | Scharnier onder het papier (N49, N50) | "Klep en scharniersteun op het linnen"; "klep in de cel" |
| Deurtje | `deurenOpRomp` (D2), N54, N55 | Aanslag plaatsen; "deurtje in de opening" |
| Halve maan, duimuitsparing | Boog van D7 | – |
| Knop | – | "Knop zetten" |

| # | Regel |
| --- | --- |
| MH7 | Eén handeling per beeld (H25). Geen stap zonder recept (BC14). Geen reservebeeld en geen opvulbeeld. |
| MH8 | Een samenvoeging noemt de plaat, de richting en de fase (L4). De app raadt niets uit het contact. |
| MH9 | Nieuwe symbolen (stap B4): dubbele pijl "heen en terug", "merk" (potlood) en "halve slag draaien". Een symbool staat alleen in de legenda van een handleiding die het gebruikt. Anders veranderen alle kaarten (G1). |
| MH10 | De blinde lezer leest elk nieuw beeld in de plak waarin het ontstaat (LS2). Een verschil in handeling, deel of plaats is een fout. |

---

## 8. Bediening

De sneltoetsen L, C, U en G zijn vrij. In gebruik: V, B, I, E, R, P, D, W, Q, F, N, K, T, M, S.

| # | Regel |
| --- | --- |
| MU14 | Het gereedschapsvenster leest het register (AR4, O1). Een module met de status `proef` is alleen te zien met `?proef=1`. Zo kan een halve module op `main` staan zonder dat de gebruiker haar ziet. De halve maan is tot stap K grijs en met `?proef=1` te kiezen (besluit V85). |
| MU15 | **Lade (L).** Klik op een cel aan een buitenwand: een lade aan de eerste vrije wand. Nog een klik: de volgende wand. De geest toont de lade, de opening en het dek. Optiezone: kant (4 chips; grijs met de reden), greep. Lade, Klep, Greep en Vakken blijven na een klik gekozen; Niveau en Bak gaan terug naar Kiezen (besluit V84). |
| MU16 | **Klep (C).** Klik op een cel op het bovenste niveau: een klep met het scharnier achter. Klik op een rand van de cel: die rand is de scharnierzijde. Optiezone: Klep · Dekseltje · Dicht, drager (MU29), greep. |
| MU17 | **Bovenkant dicht** en **Tussenbodem**: schakelaars in de optiezone van Kiezen en in Eigenschappen › Cel, zoals Deksel. |
| MU18 | **Deurtje (U).** Klik op een cel aan een buitenwand: een deurtje. Klik op een verticale rand van het deurtje: het scharnier links of rechts. Nog een klik op de cel: de volgende wand. |
| MU19 | **Greep (G)** volgens GP5. |
| MU20 | **Gum (E)** volgens MR30. De statusbalk noemt wat de gum weghaalt (O9). |
| MU21 | **Eigenschappen:** groepen Lade, Dek, Deurtje en Greep. Elke berekende maat heeft het slot "berekend" en is vrij te geven (B15, ME2): speling, straal, lipje, knop. Het lipje houdt vaste maten (besluit V86); de speling van een lade is de parameter sl, één voor alle lades (besluit V87). |
| MU22 | **Cel:** "Draagvlak per steun" in mm (O4, besluit V2). |
| MU23 | **Uit elkaar.** Eerste kwart: de doos opent (bestaat). Tweede kwart: kleppen en deurtjes open, dekseltjes omhoog, lades uit. Daarna: de bakken omhoog (bestaat). |
| MU24 | **Opbouw** toont lade, dek, deurtje en greep in de boom. **Bouwvolgorde** leest `handleidingStappen` (bestaat). |
| MU25 | **Iconen.** `lade` en `deur` bestaan in `img/icons/ui/`. `klep`: uit `img/icons/0.8.5/klep.svg`. `greep` en `doorsnede`: de voorstellen van de mockup (akkoord in B14). Volg de regels IC1–IC3 van het bouwplan 0.8.5. Geen ander icoon wijzigen. |
| MU26 | **Kaarten** (K9): Sieradendoos (basis scharnierdoos; één vak; niveau 1 een lade voor; niveau 2 een losse bak met 3 vakken), Theedoos (bak met Deksel; 3 vakken, elk met een dekseltje met lipje), Doos met luikjes (3 vakken: klep, open, deurtje met dichte bovenkant). Ladedoos naar `img/0.8.5/modulair_d1.jpg` (K5). Doos met luikjes in stap J, Ladedoos in stap L (besluit V90). |
| MU27 | **Doorsnede** (K7). Een schuif in de werkbalk; een snijvlak in 3D. Geen kern, geen invloed op de handleiding. |
| MU28 | De controle in de worker blijft onder 2 s op het grootste voorbeeld. Meet eerst. Boven 2 s: controleer per onderdeel (AR9) en meld het. |
| MU29 | **Drager kiezen** (K2). De optiezone van Niveau en van Klep, en Eigenschappen › Cel, tonen twee rijen chips: soort (Steun · Richel · Vakken) en zijden (Korte zijden · Lange zijden · Rondom; bij Vakken ook Geen). Een chip die niet kan, is grijs met de reden en de remedie (DR2, DR6, LC2). In de optiezone van Kiezen alleen de soort en Bovenkant dicht; de zijden in Eigenschappen › Cel (besluit V88). |
| MU30 | **Vakken als steun, weg 1** (K10). Klik met Kiezen op een bestaande steun of richel. Eigenschappen toont de groep Vakken van de cel die deze drager draagt: de bestaande bediening van Vakken (`Vakkenpaneel`, `Vakkenopties`: rij erbij, rij weg, vakken ±, methode, het bovenaanzicht met de verdeling). Zodra de cel meer dan één vak heeft, is de soort van de drager "vakken" (DR6). |
| MU31 | **Vakken als steun, weg 2** (K10). Klik met het gereedschap Vakken (W) op een cel met een niveau of een dek erboven, of op een steun of richel. De vakken komen in die cel, niet in de hele ruimte. De geest toont de schotten op de hoogte van de steun. In een vak met één niveau en zonder dek werkt Vakken zoals in 0.8.5: op de ruimte. Alt + klik kiest altijd de ruimte eromheen (zoals MU5). Dit is een wijziging van het gedrag van 0.8.5 voor een vak met meer dan één niveau; noem het in het changelog. |
| MU32 | **Hoogte slepen** (DR8). De bovenkant van een dragend schot en van een richel is een greep, zoals de bovenkant van een steun. Slepen toont de maat op het model en zet de hoogte van het niveau vast. Een schot in het bovenaanzicht slepen verandert de vakmaat, zoals altijd (H12.5). |
| MU33 | **Icoon.** De chips Steun, Richel en Vakken hebben geen eigen icoon nodig. Wil Claude Code er een, dan volgt hij IC1–IC3 en vraagt hij akkoord bij STOP 2. Geen icoon (besluit V89). |

---

## 9. Grenzen

G1 t/m G8 van het bouwplan 0.8.5 blijven gelden. Aanvulling:

| # | Regel |
| --- | --- |
| G1 | **De 26 referenties geven dezelfde uitvoer.** Uitzondering: de 5 referenties van 0.8.5 (`magneetdoos`, `modulair-*`) mogen veranderen door de stappen B4 en B5. Elke wijziging staat in het changelog met de reden. De 21 oudere referenties veranderen niet. |
| G2 | Het bestand `.boxbuilder` houdt zijn vorm. De velden van hoofdstuk 5 zijn optioneel. Een bestand van 0.8.5 opent en geeft dezelfde uitvoer. |
| G5 | `npm test`: de grens van K6 (c). De nieuwe tests van 0.8.6 voegen samen ten hoogste 5 s toe. Zware proeven heten `*.zwaar.test.ts`. |
| G9 | **Elke plak is af.** Een plak eindigt met: tests groen, matrix van de plak 0, blinde lezer gelezen, een PDF die Claude Code pagina voor pagina heeft bekeken. Pas dan begint de volgende plak. |
| G10 | **Drie dragers, één regel voor de hoogte.** 0.8.6 heeft de dragers steun, richel en vakken (6.9). De bovenkant van elke drager ligt op dezelfde hoogte (DR1). Elk dek en elke bak rust op een drager van 6.9. Er is één bron voor een opening (H30). Een module die iets anders nodig heeft, stopt en meldt het (SP6). |
| G11 | **De steun van 0.8.5 verandert niet.** Een ontwerp zonder `dragerSoort` geeft de uitvoer van 0.8.5 (MT10). |

---

## 10. Tests

MT1 t/m MT9 van het bouwplan 0.8.5 blijven gelden. Nieuw:

| # | Test |
| --- | --- |
| MT10 | **Gelijkheid met 0.8.5.** Een modulair ontwerp zonder de velden van hoofdstuk 5 geeft de uitvoer van 0.8.5 (de referenties). |
| MT11 | **Gelijkheid met de bouwstenen** (LC9): lade = `bouwLade`; wand met volle opening = de romp van H11.4; boog = de boog van D7. |
| MT12 | **Matrix 0.8.6.** Nieuwe assen: dragersoort (steun · richel · vakken, met en zonder steunen aan de wand), lade (geen · vol · gedeeltelijk, op elke kant), dek (open · vast · los · klep, op elke scharnierzijde), deurtje (geen · links · rechts), greep (elke keuze van GP1), basis (bak · bak met deksel · scharnier). Kies de combinaties paarsgewijs, met een vaste seed. Plus 200 reeksen van 8 gereedschap-stappen met de nieuwe gereedschappen. De zware loop duurt ten hoogste 15 min; anders minder combinaties, en melden. |
| MT13 | **INV7** (OP9) en de bestaande INV1–INV6 op elk ontwerp van de matrix. INV5 loopt nu ook over lades, kleppen en deurtjes van modules. |
| MT14 | **Elke weigering van LC1, DT1, KP1 en MR28** heeft een eigen test: de reden, de remedie, en "het ontwerp is niet veranderd". |
| MT15 | **Plaat met een gat:** stuklijst, aftekentekening (2 plaatsmaten en de maat), print 1:1, 3D zonder naad, beeld zonder naad, BC2 door een gat. |
| MT16 | **Bestand:** elk nieuw veld bewaren en openen geeft hetzelfde ontwerp. Een bestand van 0.8.5 opent zonder verschil. |
| MT17 | **Grootte:** elke pagina van elke proef-PDF is kleiner dan 3 MB (LS3). |
| MT18 | **Teksten:** elke samengestelde sleutel (onderdeel, band, deel, samenvoeging) van elk ontwerp van de matrix bestaat in `nl.json` en `en.json` (LS4). |
| MT19 | **Playwright:** Lege basisdoos → Niveau → Lade (klik, klik = andere wand) → Klep op niveau 2 (besluit V82) → Greep → Deurtje → Gum → Ongedaan maken → Export → PDF. En: een proefontwerp met een fout → klik op "Handleiding: 1 fout" kiest de cel (O11). |
| MT20 | Elke regel van hoofdstuk 6 heeft een verwijzing in de code en een test (`tests/h27-drager.test.ts`, `h27-dek.test.ts`, `h27-lade.test.ts`, `h27-klep.test.ts`, `h27-deurtje.test.ts`, `h27-greep.test.ts`, `h30-opening.test.ts`). |
| MT21 | **Richel.** De bovenkant van een richel ligt op de hoogte van een steun met dezelfde invoer (DR1). De cel eronder houdt de volle maat (DR3). Elke richelhoogte heeft één mal in de stuklijst, met de goede maat (DR4). De stap "richels plaatsen" noemt de mal. |
| MT22 | **Vakken als steun.** De dragende schotten hebben de hoogte van de steun, niet de gewone schothoogte (DR6). Beide wegen (MU30, MU31) geven hetzelfde ontwerp. Slepen aan een dragend schot en slepen aan de steun schrijven dezelfde parameter (DR8). Terug naar één vak geeft weer het ontwerp met steunen (DR9). De melding "kan kantelen" komt bij 2 dwarsschotten zonder steunen en niet bij een kruis (DR7). |
| MT23 | **Playwright, dragers:** Naaidoos → Kiezen → klik op de steun → Eigenschappen › Vakken → 2 vakken → de bak rust op het schot. Lege basisdoos → Niveau → Bak → Vakken (W) → klik op niveau 1 → schotten onder de bak → sleep een schot omhoog → de maat op het model verandert. Naaidoos → drager Richel → Export → de PDF heeft de stap met de mal. |

---

## 11. Werkplan

Volgorde: van weinig nieuw naar veel nieuw. De plakken 1 en 2 gebruiken alleen bestaande recepten voor wanden. Plak 3 heeft het gat.

| Stap | Inhoud | Klaar als |
| --- | --- | --- |
| **A** | Start. Controleer O12. Branch `0.8.6-modulair` van `main`. Nulmeting: `npm test`, `npm run check`, referenties (26), zware matrix (492). | De cijfers staan in het statusbestand. |
| **B** | Achterstand (K6). B1 register en MU14. B2 CI. B3 draagvlak. B4 symbolen (MH9), met de blinde lezer op de gewijzigde beelden. B5 namen op snijvel en linnenvel. B6 gum en lussen in 3D. | Tests groen. Gewijzigde referenties staan in het changelog. |
| **C** | Regeldocument: concept 27.14 t/m 27.18, de aanvullingen op 27.6, 27.8, 27.9 en 27.10, en H30. Elke regel met een voorbeeld met getallen. Ook 6.9 (DR1–DR12) als aanvulling op 27.3. Per module een doorsnede als SVG in `docs/0.8.6/schets/` (steun, richel met mal, vakken als steun, plaat op een drager, lade in een cel met steunen en met richels, klep met scharniersteun, deurtje met aanslag). Test `tests/h27-h30-regeldocument.test.ts` rekent elk voorbeeld na. | **STOP 1.** De gebruiker ziet de regels, de doorsneden, de besluiten K1–K10 met getallen en elke maat met "voorstel". |
| **D** | Plak 1, dragers en dek. **D1 richel:** MD17, DR1–DR5, DR8, DR11, de mal, het recept "richel op de mal". **D2 vakken als steun:** MD13, DR6–DR10, MR27, de cel met een eigen ruimte, de greep op een dragend schot. **D3 dek:** MD7, MD9, DK1–DK10, tussenbodem en dichte bovenkant, deksteunen, melding "niet bereikbaar", `pasToe`, recept "plaat op de steunen". Elk deel eerst alleen, daarna samen. | Per deel: matrix 0, blinde lezer, MT21 en MT22 groen. PDF's: de Naaidoos met richels; de Naaidoos met vakken als steun; een proefdoos met een tussenbodem. |
| **E** | Plak 1, lade met een volle opening. LC1–LC9, wand in stroken, lade als segment, lusje, `ladePassen`. Voorbeeld Sieradendoos. | Matrix 0. Blinde lezer. PDF Sieradendoos, elke pagina bekeken. |
| **F** | Plak 2, dekseltje en klep. KP1–KP9. Grepen lipje en knop (GP1, GP2, GP4). Voorbeeld Theedoos. | Matrix 0. Blinde lezer. PDF Theedoos. |
| **G** | Bediening van plak 1 en 2: MU15–MU17, MU19–MU26 (zonder Deurtje) en MU29–MU33 (dragers, beide wegen naar vakken als steun, hoogte slepen). Iconen. Rooktest MT19 en MT23. Modules van D, E en F naar `vrij`. | **STOP 2.** De gebruiker ziet de app en vijf PDF's (richel, vakken als steun, tussenbodem, Sieradendoos, Theedoos). Hierna kan 0.8.6 uitkomen. |
| **H** | Plak 3, opening. H1 onderzoek (OP7), met de keuze in het statusbestand. H2 gat en uitsparing: OP1–OP9, MD14, MD15. Getest op een proefplaat, zonder module. | MT15 groen. Een beeld "opening snijden" en "papier insnijden" door de blinde lezer gelezen. |
| **I** | Lade met een gedeeltelijke opening (elke cel aan een buitenwand, elke kant). | Matrix 0. PDF van een doos met een lade links en een lade achter. |
| **J** | Deurtje. DT1–DT8, MU18. Voorbeeld Doos met luikjes. | Matrix 0. Blinde lezer. PDF. |
| **K** | Halve maan en duimuitsparing (GP3). | Matrix 0. PDF: Sieradendoos met een halve maan. |
| **L** | Vaste vakken op een tussenbodem (K5): de cel met een eigen ruimte van D2, nu op een tussenbodem en met een lade of een dek in haar vakken. Voorbeeld Ladedoos. Doorsnede (K7, MU27). | Matrix 0. PDF Ladedoos. |
| **M** | De hele zware matrix (MT12). Blinde lezer op een steekproef van alle nieuwe recepten. Eigen controle van elke pagina van de vier kaarten. Eén Engelse PDF. Rekentijd in de worker (MU28). | **STOP 3.** De gebruiker ziet de app, de PDF's en de open punten. |
| **N** | Opruimen. Nieuwe referenties. Changelog. Versie 0.8.6. `main` samenvoegen. Pull request. | Pull request "0.8.6: dek, lade, klep, deurtje en grepen". |

| # | Regel |
| --- | --- |
| W1 | Begin elke stap met de tests (rood). |
| W2 | De matrix van een stap is 0 vóór de volgende stap begint (LS1). |
| W3 | De blinde lezer leest de nieuwe beelden van een stap in die stap (LS2). |
| W4 | Een module blijft `proef` tot haar stap klaar is. Daarna pas `vrij`. |
| W5 | **Afkappunt.** Blijkt plak 3 (H t/m L) groter dan gedacht, stop dan na de stap die af is en meld het. De gebruiker kiest: 0.8.6 uitbrengen met wat `vrij` is, of doorgaan. Bouw geen halve module af onder tijdsdruk. |

---

## 12. Inzet van agents

AG1 t/m AG6 van het bouwplan 0.8.5 blijven gelden. Aanvulling:

| # | Regel |
| --- | --- |
| AG1 | De hoofdsessie is de integrator. Hij doet A, B en C zelf, na elkaar. |
| AG2 | Na STOP 1 mogen twee sporen naast elkaar lopen, elk in een eigen git worktree. **Spoor A:** D, E, F, G. **Spoor B:** H en K (alleen kern en tekenen; geen module). Na STOP 2 en na H: I, J en L na elkaar, door de integrator of één agent. |
| AG7 | Een spoor met bediening start de app en levert een schermbeeld vóór het samenvoegen (LS5). |
| AG8 | De test-agent (AG4) schrijft de rode tests van elke stap uit hoofdstuk 6 en het regeldocument. Hij ziet de implementatie niet. |

---

## 13. Werkregels

SP1 t/m SP10 van het bouwplan 0.8.5 blijven gelden, met deze namen: branch `0.8.6-modulair`, statusbestand `docs/status/0.8.6-modulair.md`, changelog `docs/changelog/0.8.6-modulair.md`, beelden en PDF's in `docs/0.8.6/`. Versie 0.8.6 pas in stap N.

---

## 14. Opdracht voor Claude Code

```
Lees docs/Bound – bouwplan 0.8.6 modulaire dozen deel 2 (dek, lade, klep, deurtje, grepen, openingen).md helemaal.
Lees ook:
- CLAUDE.md
- docs/Bound – bouwplan 0.8.5 modulaire dozen (fundament, modulair v1, magneetdoos).md
  (hoofdstukken 1, 6, 8 en 9: G1–G8, MT1–MT9, AG1–AG6, SP1–SP10)
- docs/Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten.md
  (hoofdstukken 4, 5, 6, 10 en 11.2)
- docs/status/0.8.5-modulair.md en docs/0.8.5/blinde-lezer.md
- docs/Boxbuilder – bekleedregels kartonnage.md: H11.3, H11.4, H11.5, H12.8, H12.9, H15.3, H18.1, H18.5,
  H19, H21, H25, H27 en H28
Open docs/ui-mockup-modulair/index.html in een browser (Playwright) en bedien de schermen 3 en 4.
De mockup is een voorbeeld van het gedrag, geen bron van rekenregels (G8). Let op: de mockup tekent
onder een klep alleen richels. Dit bouwplan heeft drie dragers: steun (standaard), richel en vakken (6.9).
Lees src/boxbuilder/kern/modulair/ (alles), bouwstenen/ (lade, romp, karton, schotten, kast),
bekleding/vlakken.ts (Opening, rompBuiten, ladeVlakken), scharnieren.ts, templates/ (o4, o5, d2, d7),
instructie/ (modulair.ts, recept.ts, samenvoegen.ts, scharnier.ts, proef.ts), ui/studio/ en
ui/Vakkenpaneel.svelte met ui/studio/Vakkenopties.svelte (de bestaande bediening van Vakken, K10).

Voer de stappen A t/m N uit (hoofdstuk 11), in die volgorde. Begin elke stap met de tests (rood).
Doe A, B en C zelf, na elkaar. Stop na C (STOP 1), na G (STOP 2) en na M (STOP 3).
Na STOP 1 mag je twee sporen inzetten volgens hoofdstuk 12.

Regels:
- Volg G1–G11, W1–W5 en SP1–SP10.
- De besluiten K1–K10 (hoofdstuk 3) gelden. Een maat met "voorstel" in hoofdstuk 6 leg je bij STOP 1 voor.
- De 21 oudere referenties blijven gelijk. De 5 van 0.8.5 veranderen alleen door B4 en B5.
- Eén motor: geen tweede weg naar een tekening. Geen stap zonder recept. Geen opvulbeeld.
- Elk dek en elke bak rust op een drager van 6.9 (steun, richel of vakken). Eén bron voor een opening: H30.
- De steun van 0.8.5 verandert niet (G11).
- De matrix van een stap is 0 en de blinde lezer heeft gelezen vóór de volgende stap begint.
- Een module is `proef` tot haar stap klaar is.
- Bouw alleen wat hoofdstuk 2 onder "In 0.8.6" noemt.
- docs/ is leidend. Een onduidelijke regel: melden en voorstellen, niet raden.
- Versoepel geen test. Meld wat niet gelukt is.
- Geef bij elke stop: de stappen die klaar zijn, de cijfers van de tests, de paden naar de PDF's,
  de beelden en de doorsneden, de open vragen met een voorstel, en bij het einde de link naar het pull request.
```

---

## Bijlage A: van mockup naar app

| Mockup (`docs/ui-mockup-modulair/`) | App |
| --- | --- |
| Scherm 3, gereedschap Lade; lade aan elke buitenwand | LC1–LC9, MU15 |
| Dekplaat boven een lade (zweeft tussen de wanden) | Tussenbodem op een drager (DK2, LC2). **Anders dan de mockup.** |
| Scherm 4, klep op richels van 12 | Klep op een drager: steun (standaard) of richel, met een scharniersteun (KP4, DR2) |
| Scherm 4, "bovenkant dicht" op richels | Dichte bovenkant op een drager (DK2) |
| – (niet in de mockup) | Vakken als steun (DR6–DR10, MU30–MU32) |
| Scherm 4, deurtje als plaat in een gat | DT1–DT8, met aanslag en scharnier onder het papier |
| Halve maan als hap uit de omtrek (R2-6) | Uitsparing als veelhoek (GP3, OP1) |
| `plafond()`: de module blijft onder de richels | DK8: de module staat tussen de deksteunen |
| Voorbeelden `thee`, `luiken`, `sieraden` | MU26 |
| Voorbeeld `maglade` (Magneetdoos met lade) | Niet in 0.8.6 (Magneetdoos als basisdoos: 0.8.7) |
| Gereedschap Magneet op een klep | Niet in 0.8.6 (K1) |

## Bijlage B: wat al bestaat en opnieuw gebruikt wordt

| Bestaat | Waar | Gebruik in 0.8.6 |
| --- | --- | --- |
| Steun: maten, blokken, bekleden, plaatsen | `kern/modulair/steun.ts`, `modules.ts`, `instructie/modulair.ts` | Deksteun, steun onder een tussenbodem, geleider van een lade |
| Romp met ladevak: wand in stroken, tussenbodem | `kern/bouwstenen/romp.ts` (H11.4) | Wand met een volle opening |
| Opening in een bekledingsvlak (BK1) | `Opening` in `kern/bekleding/vlakken.ts` | Volle opening; uitbreiden met `x0` en `x1` |
| Lade, lusje, ladesegment | `kern/bouwstenen/lade.ts`, `kern/templates/lades.ts` | Lade in een cel |
| `ladePassen`, legplank | `kern/bouwplan.ts` | Samenvoeging van de lade |
| Veelhoekplaat en boog | `Plaat.vorm`, `kern/templates/d7-middenklep.ts` | Uitsparing, halve maan |
| Linnen scharnier onder het papier | `kern/scharnieren.ts`, D2, D7 | Klep, deurtje |
| Vrije plaat (BK3) | vlaktype `vrij-plaat` | Dek, deurtje |
| Geest, weigering, vasthouden, kiezen | `kern/modulair/plaats.ts`, `gereedschap.ts`, `Studio.svelte` | Elk nieuw gereedschap |
| Bediening van Vakken; schot slepen | `ui/Vakkenpaneel.svelte`, `ui/studio/Vakkenopties.svelte`, H12.3, H12.5 | Vakken als steun (MU30, MU31) |
| Schotten in een bestaande bak; gastheer | H12.9, SC1, SC2; `kern/bouwstenen/schotten.ts` | Dragende schotten (DR6, DR11) |
| Mal als hulpmiddel | `hulpmiddelen` in `kern/templates/o5-ladekast.ts` (GV3) | Mal van de richel (DR4) |
| Greep op een steun met eigenaar | `SteunPlaats.eigenaar`, `sleepNiveau` in `kern/modulair/plaats.ts` | Greep op een richel en op een dragend schot (DR8) |
| Contract, register, matrix, proef | `kern/modulair/contract.ts`, `register.ts`, `tests/helpers/composities.ts`, `kern/instructie/proef.ts` | Elke nieuwe module |
