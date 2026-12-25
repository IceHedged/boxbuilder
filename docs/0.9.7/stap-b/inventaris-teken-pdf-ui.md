# Inventaris: wie kijkt op "modulair", "magneetdoos" of `herzien` (tekenlaag, PDF, bediening, tests, scripts)

25 december 2026 – Stap B van ronde 0.9.6 (versie 0.9.7) – stand van de code: commit `aad7d201` op `0.9.7-omzetten`.

Dit rapport is de lijst van plan 0.9.7, hoofdstuk 7, stap B (1), voor `src/boxbuilder/teken/`, `src/boxbuilder/pdf/`, `src/boxbuilder/ui/` (ook .svelte), `src/boxbuilder/drie-d/`, `src/start/`, `src/gedeeld/`, `tests/helpers/` en `scripts/`. Elke rij is één plaats die op de template `modulair` of `magneetdoos` kijkt, of op de schakelaar `herzien` (`src/boxbuilder/kern/herzien.ts:8-9`: `HERZIEN_085 = ["modulair", "magneetdoos"]`), direct of via een vlag die wordt doorgegeven. Alleen gelezen: er is geen test, geen build en geen app gedraaid. **Niet nagegaan:** de kern zelf (`src/boxbuilder/kern/`, ruim 60 plaatsen met `herzien`; alleen genoemd waar een vlag daar begint); wat elke plaats in getallen doet per kaart (dat is de meting van stap B (2)); het gedrag in de draaiende app; de Engelse teksten; de Playwright-tests; de tests buiten `tests/helpers/` behalve de vijf die bepalen wat de matrix en de referenties zien.

Soort: **B** = beeld of tekst van handleiding of PDF · **U** = bediening · **R** = rekenuitkomst · **T** = test of hulpmiddel.
Kolom "oud in herzien": wat er gebeurt als een oude template in de lijst `HERZIEN_085` komt (HZ1). Kolom "omgezet": wat er gebeurt als een ontwerp van O1, O2 of de Bakkentoren voortaan `template: "modulair"` heeft (OZ1).

## 1. De vlaggen (hoe `herzien` door de lagen loopt)

| Vlag | Begint bij | Gaat naar |
|---|---|---|
| `BeeldTeken.herzien` | `teken/stapblad.ts:71` (`HERZIEN_085.includes(m.template)`, in `tekenInstelling`) | `teken/beeld.ts` (alle rijen T8–T23), `teken/legenda.ts:27,161,179`, `teken/labelcontrole.ts:120`, `scripts/analyse-renders.ts:147` |
| `streng` (in het beeld) en `verslag.streng` | `teken/beeld.ts:487` (`!!t.herzien && opties.labels`) en `:1748` | `teken/beeld.ts` (labels), `teken/labelcontrole.ts:93,96,99` |
| `instelling.stukLetter` en `instelling.looprichting` | `kern/kartonindeling.ts:508` (`herzien({ template })`, in `grijsbordKeuze`) | `pdf/handleiding.ts:276-298,364,385`; `ui/Grijsbordpaneel.svelte:29`; `ui/studio/Studio.svelte:1515`; `ui/export/ExportScherm.svelte:322` |
| `naamBuiten`, `ht6` (parameters van `papierPaginas`) | `pdf/handleiding.ts:401,406` (`herzien(ontwerp)`) | `pdf/handleiding.ts:164,169,216-219` → `teken/aftekentekening.ts` |
| `naamBuiten` (scherm) | `ui/Papierpaneel.svelte:63` | `teken/aftekentekening.ts:297,309` |
| `modulair` (Studio) | `ui/studio/Studio.svelte:988` (`template === "modulair"`) | de rijen U1–U29 |
| `modulair` (Eigenschappen) | `ui/studio/Eigenschappen.svelte:325` | de rijen U34–U43; `inModulair` in `ui/Bakkentorenpaneel.svelte:19` |
| `wijzen` (3D) | `ui/studio/Studio.svelte:2132` | `drie-d/weergave.ts:1108` |
| meldingen en hulpmiddelen over materiaal | `kern/materiaal.ts:65,90` (`herzien(o)`), via `kern/templates/index.ts:135` | `ui/studio/Studio.svelte:261,1523,2274`; `ui/Templateresultaat.svelte:93`; de referentie (`scripts/referenties.ts:156-158`) |

## 2. Tekenlaag (`src/boxbuilder/teken/`)

| # | Plaats | Voorwaarde | Wat verandert als zij waar is | Soort | Oud in herzien | Omgezet (O1, O2, Bakkentoren) |
|---|---|---|---|---|---|---|
| T1 | `teken/stapblad.ts:71` | `HERZIEN_085.includes(m.template)` | zet `herzien: true` in de tekeninstelling van elk beeld (bron van T8–T23) | B | alle beelden van de kaart krijgen de regels HT1–HT7 | idem: de kaart is dan `modulair` |
| T2 | `teken/stapblad.ts:167-178` | idem (`nieuw`) | kolom "Nodig": alle silhouetten op één schaal, ware verhouding (HT7 a); anders vast 1:5 | B | de kolom "Nodig" van elk stapblad verandert | idem |
| T3 | `teken/stapblad.ts:172`, `teken/handleiding.ts:115-125` | `deel.<template>.<code>` bestaat in i18n | de naam van een deel komt uit de eigen sleutel van de template, anders `deel.<code>` | B | geen (de template blijft) | de sleutel wordt `deel.modulair.<code>`; `deel.bakkentoren.*` (9 sleutels, `src/i18n/nl.json:521-529`) wordt dan alleen nog via T31 gevonden. Voor O1 en O2 zijn er geen eigen sleutels `deel.o1.*`/`deel.o2.*` |
| T4 | `teken/legenda.ts:40,49` | `HERZIEN_085.includes(model.template)` en 5 of meer stalen | kader 36 hoog, tekst tot 4 regels (V288) | B | legenda verandert bij 5+ stalen | idem |
| T5 | `teken/legenda.ts:186` | idem en symbool "drogen" | de tijd staat naast het symbool (HT5) | B | legenda verandert | idem |
| T6 | `teken/legenda.ts:197` | idem | zin `legenda.tafelZin` in plaats van `legenda.tafel` (HT7 b) | B | andere zin onder de legenda | idem |
| T7 | `teken/legenda.ts:27,161,179` | via `tekenInstelling` (T1) | de voorbeeldbeelden van de legenda worden met `herzien` getekend | B | voorbeelden veranderen | idem |
| T8 | `teken/beeld.ts:487-492` | `streng = t.herzien && opties.labels` | een label ligt niet op een getekende lijn (HT3 a) | B | labels verschuiven | idem |
| T9 | `teken/beeld.ts:564-566` | `streng && !s.geest` | de vlakken met lijm worden onthouden als gearceerd (voor de witte rand van T10) | B | idem | idem |
| T10 | `teken/beeld.ts:690` | `streng` en tekst op arcering | witte rand om de tekst (HT3 c) | B | idem | idem |
| T11 | `teken/beeld.ts:777-779` | `streng` | strengere keuze van de plek van een code; valt terug op de oude keuze | B | idem | idem |
| T12 | `teken/beeld.ts:831` | `streng` | de twee regels van één label delen een groep | B | idem | idem |
| T13 | `teken/beeld.ts:889` | `streng` | eerst een vrije plek op een stuk van het deel | B | idem | idem |
| T14 | `teken/beeld.ts:925-935` | `streng` | naam op een vrije plek, tweede regel, zoekt op de stukken | B | idem | idem |
| T15 | `teken/beeld.ts:949-954` | `streng` | naam ook net buiten de rand; bij meer stukken per stuk (V268, V286) | B | idem | idem |
| T16 | `teken/beeld.ts:971` | `streng` | de lijn van een naam begint aan de rand van het tekstvak (V280) | B | idem | idem |
| T17 | `teken/beeld.ts:1693` | `t.herzien` | het verslag noemt de lijnen onder een tekst | B | idem | idem |
| T18 | `teken/beeld.ts:1701-1702` | `t.herzien && !t.klein` | een getal ligt niet op de maatlijn van een latere maat | B | maatgetallen verschuiven | idem |
| T19 | `teken/beeld.ts:1715-1724` | `t.herzien` | vaknummer: meer plekken, niet op een lijn, anders verderop met een lijntje (BT12) | B | vaknummers verschuiven | idem |
| T20 | `teken/beeld.ts:1747-1748` | `t.verslag && t.herzien && !t.klein` | `verslag.streng = true` (bron van T24) | T | de labelcontrole wordt streng voor de kaart | idem |
| T21 | `teken/beeld.ts:1770` | `t.herzien` en nummer op arcering | witte rand om het vaknummer | B | idem | idem |
| T22 | `teken/beeld.ts:1867` | `t.herzien` en symbool "drogen" met tekst | de tijd staat rechts naast het symbool (HT5) | B | idem | idem |
| T23 | `teken/beeld.ts:2099` | `t.herzien` | de stip op een magneet in de loep krijgt het label "stip" (HT2 b) | B | alleen kaarten met magneten | alleen als de kaart magneten heeft (niet nagegaan voor O1, O2 en de toren) |
| T24 | `teken/labelcontrole.ts:93,96,99` | `v.streng` | drie extra fouten: te weinig lucht tussen labels, twee codes op één plaat, tekst op een lijn | T | meer meldingen kunnen tellen (dit zit in de meting van 3.2 van het plan) | idem |
| T25 | `teken/aftekentekening.ts:297,309` | `t.naamBuiten` | de naam van een smalle strook staat naast de strook, met een lijn | B | de papiervellen in PDF en scherm veranderen | idem |
| T26 | `teken/aftekentekening.ts:297,320` | `t.naamVrij` | geen naam over een andere naam op het kartonvel (V358) | B | de kartonvellen veranderen | idem |
| T27 | `teken/aftekentekening.ts:192,280-281,380,766,935,947,951-955` | `t.ht6` | paginavoet en schaal op het vel, snijlijnen op de velrand, ruimte onderaan (HT6) | B | elk vel karton, papier en vouwkarton verandert | idem |
| T28 | `teken/aftekentekening.ts:359,731-733` | `t.looprichting` | de pijl van de looprichting per deel en in de kop (LP2) | B | de vellen krijgen pijlen | idem |
| T29 | `teken/aftekentekening.ts:513-518,602-607` | `stukLetter` | de labels van stukken: "ST1a" in plaats van "ST1.1" | B | namen van stukken op het snijvel veranderen | idem |
| T30 | `teken/rompnamen.ts:46` | `template !== "modulair"` of één romp | geen namen met een romp erin | B | geen | een omgezette Bakkentoren heeft meer rompen (basis toren, `kern/modulair/basis.ts:122`): namen als "Bodem bak · Bak 1" in PDF en scherm; O1 en O2: geen |
| T31 | `teken/rompnamen.ts:32,47,63` | basis met `rompen === "lagen"` | de delen van de toren heten zoals in de Bakkentoren (`deel.bakkentoren.<code>`) | B | geen | geldt voor de omgezette toren |
| T32 | `teken/handleiding.ts:238` | standaardwaarde `template.<r.template>` | de naam van de kaart op het voorblad (wordt overschreven door P7) | B | geen | zie P7 |
| T33 | `teken/handleiding.ts:204,258` | `deelNaamVan(tk, template, …)` | namen in snijoverzicht en voorblad (zelfde regel als T3) | B | geen | zie T3 |

## 3. PDF (`src/boxbuilder/pdf/`)

| # | Plaats | Voorwaarde | Wat verandert | Soort | Oud in herzien | Omgezet |
|---|---|---|---|---|---|---|
| P1 | `pdf/handleiding.ts:76` | `rompnamen(...)` (T30) | de teksten van de handleiding noemen de romp | B | geen | alleen de toren |
| P2 | `pdf/handleiding.ts:124-126` | `stukLetter` | "ST1a" in de naam van een uitslagdeel | B | namen veranderen | idem |
| P3 | `pdf/handleiding.ts:146,164,169,216-219` | parameters `naamBuiten`, `ht6` | geeft T25, T27, T28 door voor papier en linnen | B | zie T25–T28 | idem |
| P4 | `pdf/handleiding.ts:276-286,298` | `instelling.stukLetter` | geeft `ht6`, de looprichting, `naamVrij` en de stukletters door voor grijsbord (ook de print 1:1) | B | zie T26–T29 | idem |
| P5 | `pdf/handleiding.ts:359-361` | `inLagen(ontwerp)`, `r.modulair?.zwenk` | voorblad: het deksel naast de open toren; open stand van de zwenkdoos | B | geen | **nagekeken:** `inLagen` is alleen waar bij `template === "modulair"` met een basis in lagen (`kern/modulair/romp-los.ts:25-27`); voor de oude `bakkentoren` is zij onwaar. Het beeld "open" op het voorblad van de omgezette toren **verandert dus** (deksel naast de open toren). Dezelfde functie stuurt ook stappen in de kern (`kern/instructie/samenvoegen.ts:149,167,907,952`, `bekleden/index.ts:594,602`, `overig.ts:193`): de stappenlijst van de omgezette toren is niet die van de oude |
| P6 | `pdf/handleiding.ts:364` | `grijsbordKeuze(…, ontwerp.template, …)` → `kern/kartonindeling.ts:508` | `stukLetter` en de vastgezette looprichting in de kartonindeling | B, R | namen van stukken; een vastgezette looprichting gaat meetellen in de indeling (kan het aantal vellen veranderen; **niet gemeten**) | idem |
| P7 | `pdf/handleiding.ts:381` → `kern/templates/index.ts:298-309` | `kaartNaam(o)`: `template === "modulair"` → `"template.modulair"` | de naam van de kaart op het voorblad | B | geen | **"Vakkenbak", "Pennenbak", "Scharnierdoos", "Bakkentoren – diagonaal open" en "Bakkentoren – vierkant open" worden alle vijf "Modulaire doos"** (`src/i18n/nl.json:195,196,201,513,515,857`) |
| P8 | `pdf/handleiding.ts:385-386` | `instelling.looprichting` | de kolom Looprichting in het snijoverzicht | B | de kolom toont de keuze | idem |
| P9 | `pdf/handleiding.ts:401` | `herzien(ontwerp)` (twee keer) | `naamBuiten` en `ht6` voor papier en linnen | B | zie T25, T27, T28 | idem |
| P10 | `pdf/handleiding.ts:406` | `herzien(ontwerp)` | `ht6` voor vouwkarton | B | alleen met een inzet | idem |
| P11 | `pdf/handleiding08.ts:56` | `template: r.template` | geeft de template door aan T3 | B | geen | zie T3 |

## 4. Bediening (`src/boxbuilder/ui/`)

Er is één Studio (`ui/studio/Studio.svelte`). Zij heeft geen tweede editor: de vlag `modulair` (regel 988) zet gereedschappen, vensters en panelen aan of uit.

| # | Plaats | Voorwaarde | Wat verandert | Soort, scherm | Oud in herzien | Omgezet |
|---|---|---|---|---|---|---|
| U1 | `studio/Studio.svelte:988` | `template === "modulair"` | de vlag `modulair` (bron van U2–U29) | U, Studio | geen: kijkt niet op `herzien` | alles hieronder gaat aan |
| U2 | `Studio.svelte:195` | modulair en meer rompen | maatlijnen op de romp waarin gewerkt wordt | U, 3D | geen | alleen de toren |
| U3 | `Studio.svelte:376` | idem | lusjes per romp | U, 3D | geen | alleen de toren |
| U4 | `Studio.svelte:419-421,478-479` | `resultaat.modulair` | de greep van een venster slepen | U, 3D | geen | mogelijk na omzetten |
| U5 | `Studio.svelte:537,540,547-548` | `b.template === "modulair"` / `h.soort === "modulair"` | naam van de stap in Ongedaan maken ("Bak n" tegenover "Laag n"; "Vakken"; de naam van de cel) | U, menu Bewerken | geen | andere namen in Ongedaan maken |
| U6 | `Studio.svelte:645` | modulair, niet vrij, gereedschap Dikte | klik kiest de module of drager | U, 3D | geen | nieuw gereedschap |
| U7 | `Studio.svelte:657-664` | modulair, niet vrij | een klik gaat over de cel onder de muis | U, 3D | geen | ander klikgedrag |
| U8 | `Studio.svelte:807-815` | modulair | een schot slepen schrijft in de boom (`zetVakindeling`, kan weigeren); anders in `segmenten` | U, R (waar de vakindeling staat) | geen | vakindeling staat in de boom |
| U9 | `Studio.svelte:824` | `o.template === "o1"` | bij een nieuw ontwerp is het segment "bak" direct gekozen (H12.3 punt 1) | U, Studio | geen | **vervalt voor de omgezette Vakkenbak** tenzij de regel meegaat |
| U10 | `Studio.svelte:859-875,938,956,1102,2175` | modulair | negen extra gereedschappen: Niveau, Bak, Lade, Klep, Deurtje, Greep, Inzet, Plateau, Dikte; anders grijs "Alleen bij een modulaire doos" | U, gereedschapsbalk | geen | de gereedschappen komen erbij |
| U11 | `Studio.svelte:937` (via `kiesGereedschap`, 953-958) | `id === "vrij" && modulair` | de knop Vrij boetseren is grijs: "Niet bij een modulaire doos: een module volgt de maat van haar cel" | U, gereedschapsbalk | geen | **de vrije modus is weg** (plan 0.9.7, 3.4) |
| U12 | `Studio.svelte:1630` (en `wisselVrij`, 241-248) | geen voorwaarde | het menu Bewerken → Vrij boetseren roept `wisselVrij` direct aan, zonder `grijs` | U, menu Bewerken | geen | **gat:** volgens de code kan een modulaire doos via het menu toch in de vrije modus komen. In de kern is geen weigering gevonden (`grep "\.modus"` in `kern/`: alleen `kern/vrij/vertaal.ts`). Niet in de app geprobeerd. **Nagekeken:** bevestigd in de code. De toets F is wel dicht: zij gaat via `kiesGereedschap` (`Studio.svelte:1790` → `:953-954`, `grijsVan`). Alleen de menuregel `:1630` is open. De zin in plan 0.9.7, 3.4 ("de app weigert haar") klopt dus alleen voor de knop en de toets |
| U13 | `Studio.svelte:892` | `template === "modulair"` en gereedschap Greep | een lusje is dan niet te verslepen | U, 3D | geen | geldt |
| U14 | `Studio.svelte:928,939,1928`; `Eigenschappen.svelte:78,374,529` | `["d2","d3","bakkentoren"].includes(template)` | het gereedschap Deellijn, de voorbeelden (standaard, horizontaal, hoek tot hoek), de knoppen scharnier achter/voor en het Deellijnpaneel | U, gereedschapsbalk, optiezone, Eigenschappen | geen | **de omgezette toren verliest het gereedschap Deellijn en het Deellijnpaneel** (grijs: "niet bij deze template"). De scharnierhoek staat wel in het paneel Bakken (`Bakkentorenpaneel.svelte:114-116`). **Niet nagegaan** of de deellijn (a, b) in de modulaire toren nog ergens te zetten is |
| U15 | `Studio.svelte:933` | `template === "magneetdoos"` of basis met template magneetdoos, of lades, kleppen, deuren | het gereedschap Sluiting is te kiezen | U, gereedschapsbalk | geen | O2 heeft `resultaat.sluiting`: blijft |
| U16 | `Studio.svelte:1030-1068` | `modulair || template === "magneetdoos"` | de controle tijdens het ontwerpen (web worker, beeldcontrole; statusbalk regel 2356) | U, statusbalk | **geen: de plaats kijkt direct op de template, niet op `herzien`.** Een oude kaart in de lijst krijgt de controle niet vanzelf | de omgezette kaarten krijgen haar |
| U17 | `Studio.svelte:1013,1093` | `resultaat.modulair` | maatlijnen van de gekozen cel; de lijst van cellen | U, 3D | geen | geldt |
| U18 | `Studio.svelte:1111,1256,2241`; `studio/EigenModules.svelte:16` | modulair en niet vrij | een gereedschap op een cel toepassen; eigen modules plaatsen; anders "Alleen bij een modulaire doos" | U, venster Eigen modules | geen | komt erbij |
| U19 | `Studio.svelte:1364-1366,1687,1833` | modulair | het venster Opbouw (de boom) en de chips van de rompen; anders grijs | U, menu Venster, werkbalk | geen | komt erbij |
| U20 | `Studio.svelte:1391,1418,1435,1895` | modulair | de schuif "Uit elkaar" | U, werkbalk | geen | komt erbij |
| U21 | `Studio.svelte:1395,1402` | modulair en gereedschap Niveau; `resultaat.modulair` en Klep | een steun slepen; de klepkeuzes | U, 3D | geen | komt erbij |
| U22 | `Studio.svelte:1529` | modulair | het venster Meldingen toont de meldingen van de kern met reden en remedie | U, venster Meldingen | geen | meldingen staan in een ander venster (elders: het venster Stuklijst, regel 1527) |
| U23 | `Studio.svelte:1551` | `kartonNaam("modulair", code)` | naam van een deel in meldingen | U | geen | geldt |
| U24 | `Studio.svelte:1585` | modulair en meer rompen | namen met de romp in de statusbalk | U, statusbalk | geen | alleen de toren |
| U25 | `Studio.svelte:1730` | `meerRompen` of gereedschap Niveau/Bak | Esc legt het gereedschap weg | U, toetsen | geen | geldt |
| U26 | `Studio.svelte:1815` | `kaartNaam(staat.ontwerp)` | de regel "Template" in het venster Info | U, venster Info | geen | toont "Modulaire doos" (zie P7) |
| U27 | `Studio.svelte:1916-1918,1936,1956,1963,2346` | modulair | optiezone: de gum haalt een bak of niveau weg; de vangerkeuzes; het kruimelpad van de cel; de hulpregel | U, optiezone, statusbalk | geen | andere optiezone |
| U28 | `Studio.svelte:2132,2136` → `drie-d/weergave.ts:1108` | modulair en niet vrij | 3D wijst een cel aan (geest); de doorsnede | U, 3D | geen | komt erbij |
| U29 | `Studio.svelte:198` | `TEMPLATE_INFO[template].invoer` | welke maten in "Eenvoudig" op het model staan | U, 3D | geen | de invoer van `modulair` geldt (niet nagegaan welke velden verschillen) |
| U30 | `Studio.svelte:1515` | `grijsbordKeuze(…, template, …)` (`kern/kartonindeling.ts:508`) | de telling van de vellen grijsbord, met stukletters en looprichting | U, R | zie P6 | idem |
| U31 | `Studio.svelte:261,1523,2274`; `Templateresultaat.svelte:93`; `Materiaalmelding.svelte:15-24` | `herzien(o)` in `kern/materiaal.ts:65,90` | de meldingen "krom trekken" en "looprichting dwars", de knop Tegenkasjeren, kraftpapier bij Hulpmiddelen | U, R | **de meldingen en de hulpmiddelen van een oude kaart kunnen veranderen** (dat is laag 1 van de overdracht, 3.1). Alleen bij een vrije plaat met één kale kant groter dan de grens, of een vastgezette looprichting. **Niet gemeten** welke oude kaarten dit raken | idem |
| U32 | `Grijsbordpaneel.svelte:29` | `grijsbordKeuze` | de indeling in het paneel Grijsbord | U, R | zie P6 | idem |
| U33 | `Grijsbordpaneel.svelte:39,117-121` | `herzien(staat.ontwerp)` | de keuze van de looprichting per kartondeel (LP1) | U, paneel Grijsbord | het paneel krijgt de keuze | idem |
| U34 | `Papierpaneel.svelte:63` | `herzien(staat.ontwerp)` | `naamBuiten` in de vellen op het scherm (T25) | B, scherm Papier | de vellen op het scherm veranderen | idem |
| U35 | `Papierpaneel.svelte:298-304` | `herzien(o)` en er zijn keuzes | de looprichting per papierdeel (LP1); werkt door in `kern/bekleding/papier.ts:145` | U, R, scherm Papier | het paneel krijgt de keuze; een keuze verandert de papierindeling | idem |
| U36 | `export/ExportScherm.svelte:322` | `grijsbordKeuze` | de naam van het formaat in het exportscherm | U, Export | geen zichtbaar verschil verwacht (alleen `formaten` wordt gelezen) | idem |
| U37 | `studio/Eigenschappen.svelte:77,253,373` | modulair en basis met `invoer === "toren"` | de invoer is die van H17.2 (paneel Bakken), niet Li, Wi, Hi | U, Eigenschappen | geen | geldt voor de omgezette toren |
| U38 | `Eigenschappen.svelte:201` | `template === "modulair"` | de pasregels van het materiaalprofiel (MS1–MS4) als rijen | U, Eigenschappen | geen | komen erbij |
| U39 | `Eigenschappen.svelte:247,281,371` | `template === "bakkentoren"` | de oude toren: geen invoerrijen, eigen materiaalrijen, de groep Bakken | U, Eigenschappen | geen | vervalt; U37 neemt het over |
| U40 | `Eigenschappen.svelte:325,375-386,527` | modulair | de groepen Basisdoos, Cel, Losse bak, Lade, Dek, Deurtje, Greep, Inzet, Plateau, met `Modulairpaneel` | U, Eigenschappen | geen | **andere indeling van Eigenschappen** |
| U41 | `Eigenschappen.svelte:331-335,340,396,452` | modulair (en meer rompen) | meldingen van de basis, rompen die niet gebouwd zijn, de cel zonder eigen ruimte, de plaats van Bakken, de naam van de groep | U, Eigenschappen | geen | geldt |
| U42 | `Eigenschappen.svelte:528` → `Bakkentorenpaneel.svelte:19` | `inModulair={modulair}` | zie U43 | U | geen | geldt |
| U43 | `Bakkentorenpaneel.svelte:34-40,81,91-208,143,152-153,159,190` | `inModulair` | een keuze die TO2 breekt wordt geweigerd; controle KB5 in plaats van H17.6 bij fasen; hele getallen (`heel`); "Bak n" in plaats van "Laag n"; de vakken per laag en "Naar alle lagen" staan niet in het paneel; de dikte t staat niet in het paneel | U, paneel Bakken | geen | **het paneel Bakken van de omgezette toren is anders** op deze zes punten |
| U44 | `Sluitingpaneel.svelte:44,118,127,145` | `template === "magneetdoos"` of modulair met basis magneet | de soort sluiting en de magneetkeuzes | U, paneel Sluiting | geen | n.v.t. |
| U45 | `Sluitingpaneel.svelte:102` | modulair en meer rompen | lusjes heten naar lade en romp | U, paneel Sluiting | geen | alleen de toren |
| U46 | `Vakkenpaneel.svelte:48`, `studio/Vakkenopties.svelte:35` | `template === "modulair"` | de vakindeling gaat via `zetVakindeling` (de kaders gelden, kan weigeren) | U, R | geen | een indeling die nu mag, kan geweigerd worden (MR22). Niet nagegaan welke |
| U47 | `namen.ts:36-46` | `groep === "modulair"` | naam van een kartondeel: ook `deel.bakkentoren.<code>` en de letters van een romp | U, Stuklijst | geen | geldt |
| U48 | `namen.ts:49-54`; `uitslagnamen.ts:29,37`; `Papierpaneel.svelte:90`; `Templateresultaat.svelte:39` | modulair en meer rompen | namen met de romp in Stuklijst, Uitslagen en Papier | U | geen | alleen de toren |
| U49 | `namen.ts:114-117`; `begrippen.ts:297-298` met de rijen `…@modulair` (205-276), `…@bakkentoren` (237-249), `K4@magneetdoos` (205) | de sleutel `param.<template>.<naam>` of `<naam>@<template>` bestaat | label, groep en soort van een veld | U, Eigenschappen | geen | `param.o1.hd` ("Hoogte deksel hd", `nl.json:814`) wordt niet meer gevonden; de velden `n`, `c`, `v`, `meeOnder`, `meeBoven`, `hd` hebben wel `@bakkentoren` maar geen `@modulair` (`begrippen.ts:250-261`): **nagekeken:** het paneel Bakken geeft bij elk veld een oude tekst mee (`Bakkentorenpaneel.svelte:91,131,194,195`); zonder begrip is het label die tekst, zonder icoon (`namen.ts:124-128`). Dat is nu al zo op de kaart "Toren". Wat de test BG9 daarvan vindt: **niet nagegaan** |
| U50 | `Stuklijst.svelte:22`, `Templateresultaat.svelte:29` | `kartonNaam(template, code)` | namen in de stuklijst per template | U | geen | zie U47 |
| U51 | `Templateresultaat.svelte:60`; `Onderdelenlijst.svelte:11`; `Eigenschappen.svelte:533` | `resultaat.modulair?.ladetoren` / `.cellen` | tekst van de sluiting; namen van segmenten | U | geen | cellen krijgen de naam van hun cel |
| U52 | `studio/botsingoordeel.ts:18` | modulair en meer rompen | de botsingscontrole KB5 in de worker | U, R (melding) | geen | alleen de toren |
| U53 | `geschiedenis.ts:132,151,162` | `nieuw.modulair` verschilt | een stap "modulair" in Ongedaan maken | U | geen | geldt |
| U54 | `hoofdmenu/groepen.ts:12,15,22,24` | `k.template === "modulair"`; de vaste lijst `KASTEN` met `"bakkentoren"`, `"bakkentoren-d5"` | de groep van een kaart in het hoofdmenu: Dozen, Kasten en lades, Modulair | U, hoofdmenu | geen | **als de regels van `KAARTEN` (`kern/templates/index.ts:233`) een preset van `modulair` worden, verhuizen O1, Pennenbak en O2 van "Dozen" en de twee torens van "Kasten en lades" naar "Modulair", en hun sleutels veranderen** (`o1` → `modulair-…`). Blijven de regels staan en zet een functie om bij het openen (voorstel overdracht 3.2), dan verandert hier niets |
| U55 | `hoofdmenu/Hoofdmenu.svelte:52,177`; `TemplatesTab.svelte:15,32` | filter "modulair"; `data-template` | het filter van het hoofdmenu; het attribuut op de kaart | U, T (Playwright leest `data-template`: niet nagegaan) | geen | zie U54 |
| U56 | `hoofdmenu/OntwerpenTab.svelte:26` | `kaartNaam(o)` | de onderregel van een bewaard ontwerp | U, hoofdmenu Ontwerpen | geen | "Modulaire doos" (zie P7) |
| U57 | `BoxApp.svelte:50-58`; `hoofdmenu/modellen.ts:17-19` | `nieuwOntwerpVan(k.template, …, k.preset)` | het nieuwe ontwerp en het model op de kaart | U, R | geen | hier moet het omzetten van een nieuw ontwerp gebeuren (EK4: nieuwe ontwerpen zijn modulair) |
| U58 | `studio/Modulairpaneel.svelte`, `studio/Opbouw.svelte`, `studio/ModuleBewaren.svelte`, `studio/Uitsnedeeditor.svelte` | alleen bereikbaar met `modulair` (U18, U19, U40) | de schermen van de modulaire doos | U | geen | komen erbij |
| U59 | `Deellijnpaneel.svelte:24`, `Ladepaneel.svelte:20` | `template === "d3"`/`"d2"`/`"o5"` | kijkt op een andere oude template, niet op modulair of herzien (voor de volledigheid) | U | geen | geen |
| U60 | `begrippen.ts:81,304-306` (toegevoegd door de nakijker) | `KASTEN = ["o3","o4","o5","d2","d6","bakkentoren"]`.includes(template) | het woord van een maat: bij een kast "Breedte" (x) en "Diepte" (z), anders "Lengte" (x) en "Breedte" (z) | U, Eigenschappen, paneel Bakken | geen | **de omgezette toren is `modulair` en staat niet in `KASTEN`: `Ab` heet dan "Lengte" in plaats van "Breedte", `Db` "Breedte" in plaats van "Diepte"** (`Ab@modulair`, `Db@modulair`, `begrippen.ts:251-252`). Uit de code gelezen, niet in de app gezien. O1 en O2: geen (zij staan niet in `KASTEN`) |
| U61 | `studio/Studio.svelte:593-595`; `hoofdmenu/ontwerpen.svelte.ts:57` (toegevoegd door de nakijker) | `leesOntwerp(tekst)`; daarna `TEMPLATE_INFO[template]` bestaat | de twee plaatsen in de bediening waar een bestand of een bewaard ontwerp wordt geopend | U, R | geen | hier komt het omzetten bij "openen" binnen (OZ2, EK4). Beide roepen alleen `leesOntwerp` aan: zet `leesOntwerp` om, dan gaan beide mee, ook de twee fixtures van H2. `src/koppeling/boekdoos.ts:28-35` maakt alleen chitsu, o3a en kraagdoos: geen omzetten |

## 5. 3D, start en gedeeld

| # | Plaats | Voorwaarde | Wat verandert | Soort | Oud in herzien | Omgezet |
|---|---|---|---|---|---|---|
| D1 | `drie-d/weergave.ts:1106-1108` | `this.wijzen` (U28) | de gum en de gereedschappen wijzen een cel aan | U | geen | geldt |
| D2 | `drie-d/weergave.ts:11`, `vulling.ts:5`, `boom.ts:5`, `lus.ts:4` | invoer van groepsnamen uit `kern/modulair` (`GROEP_LUS`, `GROEP_VULLING`, `GROEP_ARM`, `LUS`) | tekent op de groep van een blok, niet op de template | U | geen | geen |

`src/start/` en `src/gedeeld/`: geen enkele plaats (de treffers van "template" zijn CSS `grid-template-…` en een opmerking in `gedeeld/lettertype/maten.ts:29`).

## 6. Tests en hulpmiddelen (`tests/helpers/`, `scripts/`)

| # | Plaats | Voorwaarde | Wat verandert | Soort | Oud in herzien | Omgezet |
|---|---|---|---|---|---|---|
| H1 | `tests/helpers/kaarten-08.ts:21` | `TEMPLATES_085 = ["magneetdoos", "modulair"]` | een eigen lijst, los van `HERZIEN_085` | T | geen: de lijst volgt `herzien` niet | zie H2, H3 |
| H2 | `tests/helpers/kaarten-08.ts:23-26` | `KAARTEN` zonder `TEMPLATES_085`, plus 2 fixtures | "de 19 kaarten en 2 fixtures": gebruikt door `tests/referenties.test.ts`, `h25-werkstuk`, `h25-export-08.zwaar`, `h25-beeldcontrole-08.zwaar`, `h25-controle-08.zwaar`, `h25-blind-08.zwaar`, `h20-bouwplan-data`, `invarianten` | T | de kaart blijft in deze lijst; haar beelden in de zware referentie veranderen | worden de regels van `KAARTEN` modulair, dan vallen vijf kaarten uit deze lijst en heet hun referentiebestand anders. De fixtures `scharnierdoos-li150` en `bakkentoren-3-lagen-bak1-sier2` worden via `leesOntwerp` gelezen (`:11-15`): zij volgen wat het openen van een oud bestand doet |
| H3 | `tests/helpers/kaarten-08.ts:33-36` | `KAARTEN` met `TEMPLATES_085`, plus `modulair-bakInBak` | de referenties van 0.8.5 en later | T | geen | zie H2 (spiegelbeeld) |
| H4 | `tests/helpers/composities.ts:61-83` | `o.modulair?.basis === "toren"` / `"ladetoren"`; anders `templateInfo(o.template).invoer` | hoe een ontwerp naar klein en groot geschaald wordt | T | geen | de omgezette toren schaalt op Ab, Db, H, hb; de oude `bakkentoren` op de invoer van haar template. **Niet nagegaan** of dat dezelfde maten geeft |
| H5 | `tests/helpers/composities.ts:86-97` | `KAARTEN` × 3 maten; `kaart` = `template` of `template-preset` | de ids van de composities ("o1@klein", "modulair-toren@groot") | T | geen | het id van een kaart verandert alleen als haar regel in `KAARTEN` verandert |
| H6 | `tests/helpers/composities.ts:184` (`NULLIJN`), `:1604` (`BEKEND_090`) e.v. | lijsten per id | de nullijn van de oude kaarten; de lijsten "bekend" van de matrix | T | de kaart moet uit `nullijn.json` (overdracht 3.3) | een nieuw id heeft geen regel in de nullijn |
| H7 | `tests/helpers/composities.ts:251-252,565`; de bouwers `modulaireMatrix`, `matrix086` … `matrix095…`, `tests/helpers/matrix-096.ts:162-257` | `nieuwOntwerpVan("modulair" / "magneetdoos", …)`; ids die met `modulair-` beginnen | de ontwerpen van de matrix | T | geen | geen (er is geen reeks met de omgezette kaarten) |
| H8 | `tests/helpers/ladetorens.ts`, `ontwerpen-093.ts`, `ontwerpen-094.ts`, `ontwerpen-095.ts`, `ontwerpen-096-3d.ts`, `ontwerpen-096-meldingen.ts`, `sierdozen.ts`, `torens.ts`, `zwenkdozen.ts`, `zwenk-inhoud.ts`, `svg-vormen.ts` | lezen en schrijven `o.modulair` | bouwen modulaire proefontwerpen; geen keuze op de template | T | geen | geen |
| H9 | `tests/helpers/zichtbaar.ts:23` (toegevoegd door de nakijker) | `verborgenZijvlakken(r.template)` (`kern/verborgen.ts:25`) | welke zijvlakken per template bewust verborgen zijn | T | geen | de lijst van `modulair` geldt in plaats van die van o1, o2 of bakkentoren; **niet nagegaan** of die verschillen |
| S1 | `scripts/referenties.ts:66,132-133` | `kaarten08()` + `kaarten085()`; schrijft `kaart: o.naam` en `template: o.template` in het bestand | welke 44 referenties er zijn en wat erin staat | T | geen | het veld `template` in het bestand wordt "modulair"; de lichte test vergelijkt dat veld niet (`tests/referenties.test.ts:27-34`), wel `kaart` (de naam van het ontwerp) |
| S2 | `scripts/meet-proef.ts:34` | `nieuwOntwerpVan("modulair", …)` | de proefontwerpen van de snelheidsmeting | T | geen | geen |
| S3 | `scripts/matrix-delen.mjs:13` | pad `nullijn-modulair.json` | telt de delen van de matrix samen | T | geen | geen |
| S4 | `scripts/analyse-renders.ts:147` | `tekenInstelling(model, …)` (T1) | de analyse tekent met de vlag van de template | T | de analyse volgt mee | idem |
| S5 | `scripts/analyse-fouten.cjs:47,98,111`, `analyse-rapportdelen.cjs:30,53`, `analyse-cijfers.cjs:20-47`, `analyse-kijklijst.cjs:19`, `analyse-controle-samen.cjs:7`, `analyse-matrix.ts:14-60` | groeperen op de kolom "template" van een oud rapport (analyse 0.8.1) | rapporten per template | T | geen | geen (oude analyse; niet nagegaan of zij nog gebruikt wordt) |
| S6 | `scripts/blind-085.cjs:16` | vaste lijst met "magneetdoos" | welke ontwerpen de blinde lezer van 0.8.5 kreeg | T | geen | geen |
| S8 | `scripts/meet-tabel.ts:9,12` (toegevoegd door de nakijker; gelezen door `scripts/meet-proef.ts`, `tests/h27-meet.test.ts`, `tests/h27-096-kaarten.test.ts`) | de vaste lijsten `MEET_VOORBEELDEN` en `MEET_VORMEN` (alleen modulaire voorbeelden) | welke ontwerpen de snelheidsmeting meet (grens 1500 ms, RS2) | T | geen | de omgezette Vakkenbak, Pennenbak en Scharnierdoos staan niet in de meting; de toren alleen als het voorbeeld "toren". Wie ze wil meten, moet ze toevoegen |
| S7 | `scripts/schets-092.py:224`, `schets-093.py:361`, `schets-094.py:285`, `schets-090/09-pen-lus-magneetdoos.cjs` | alleen tekst ("alleen op de kaarten van herzien") of een bestandsnaam | schetsen voor een STOP | T | de zin klopt niet meer | geen |

Vijf tests buiten `tests/helpers/` die bepalen wat de matrix en de referenties zien (voor hoofdstuk 9 hieronder):

| Plaats | Voorwaarde |
|---|---|
| `tests/h27-matrix.zwaar.test.ts:17` | `c.kaart.startsWith("modulair-")` of `"magneetdoos"`: alleen die kaarten gaan de matrix in |
| `tests/composities.zwaar.test.ts:15` | het omgekeerde: alles wat niet zo begint, valt onder "≤ nullijn" |
| `tests/composities.test.ts:48,64` | `!TEMPLATES_085.includes(x.maak().template)`: elk zo'n ontwerp moet een regel in `nullijn.json` hebben |
| `tests/referenties.test.ts:20-24` | 44 kaarten; de namen vanaf plaats 21 liggen vast; elk een bestand, geen bestand te veel |
| `tests/h27-beelden.test.ts:29-31` | `HERZIEN_085` is precies `["modulair", "magneetdoos"]` en `herzien` is onwaar voor o1, o2, o3a, kraagdoos, d2, d4 |
| `tests/ui-boxbuilder/kaartrenderer.test.ts:17,30,39` (toegevoegd door de nakijker) | legt de drie groepen van het hoofdmenu vast: het aantal kaarten per groep, de namen van de groep Modulair, en Kasten = `["o3","o4","o5","d2","d6","bakkentoren","bakkentoren-d5"]`. Wordt rood zodra een kaart van groep of sleutel wisselt (U54, weg b) |
| `tests/ui/` (Playwright; toegevoegd door de nakijker) | 25 bestanden kiezen een kaart op `data-template` (bijvoorbeeld `tests/ui/helpers/box.ts:24`, `tests/ui/aantal-velden.spec.ts:12`). Blijven de regels van `KAARTEN`, dan vinden zij de kaart nog; wat zij daarna van de Studio verwachten bij een omgezet ontwerp: **niet nagegaan** |

## 7. Aantallen per soort

Geteld in rijen van de tabellen 2 tot en met 6 (een rij met twee soorten telt bij de eerste).

| Soort | Rijen | Waar |
|---|---|---|
| B – beeld of tekst van handleiding of PDF | 43 | T1–T19, T21–T23, T25–T33 (31); P1–P11 (11); U34 (1) |
| U – bediening | 62 | U1–U33, U35–U61 (60); D1, D2 (2) |
| T – test of hulpmiddel | 19 | T20, T24 (2); H1–H9 (9); S1–S8 (8) |
| R – rekenuitkomst (alleen als tweede soort) | 10 | P6, U8, U30, U31, U32, U35, U46, U52, U57, U61 |

Totaal: 124 rijen (33 teken, 11 PDF, 61 bediening, 2 3D, 9 tests/helpers, 8 scripts). Naar eerste soort: B 43, U 62, T 19. R komt nergens als eerste soort voor: 10 rijen hebben R als tweede soort. In `src/start/` en `src/gedeeld/`: 0. (De eerste telling was 120; de nakijker voegde U60, U61, H9 en S8 toe.)

Van de 124 rijen kijken er op de **schakelaar `herzien`** (direct of via een vlag): T1, T2, T4–T29, P2–P4, P6, P8–P10, U30–U36, S4 = 43 rijen (hersteld: de eerste telling was 44 en telde T3 mee; T3 kijkt op de naam van de template in een i18n-sleutel, niet op `herzien`). De andere kijken direct op de template `modulair` of `magneetdoos`, op `o.modulair`/`resultaat.modulair`, of op een sleutel met de naam van de template erin.

## 8. Wat de gebruiker van O1, O2 en de Bakkentoren na het omzetten anders ziet

Dit geldt voor een ontwerp dat `template: "modulair"` heeft. De regelnummers staan in de rijen hierboven.

**Hoofdmenu, tab Templates**
- Niets, als de regels van `KAARTEN` blijven en het openen omzet. Anders verhuizen de vijf kaarten naar de groep "Modulair" (U54).

**Hoofdmenu, tab Ontwerpen**
- De onderregel van een bewaard ontwerp zegt "Modulaire doos" in plaats van "Vakkenbak", "Pennenbak", "Scharnierdoos" of de naam van de toren (U56).

**Studio, gereedschapsbalk en menu**
- Negen gereedschappen erbij: Niveau, Bak, Lade, Klep, Deurtje, Greep, Inzet, Plateau, Dikte (U10).
- Vrij boetseren is grijs (U11). Het menu Bewerken → Vrij boetseren is niet grijs (U12): dat is een gat.
- Bakkentoren: het gereedschap Deellijn is grijs; de voorbeelden en de knoppen scharnier achter/voor in de optiezone vervallen (U14).
- Vakkenbak: het segment "bak" is bij een nieuw ontwerp niet meer vanzelf gekozen (U9).
- Ongedaan maken noemt de stappen anders (U5, U53).

**Studio, 3D**
- Een klik gaat over de cel onder de muis, met een geest (U7, U28). Een schot slepen kan geweigerd worden (U8).
- De schuif "Uit elkaar" (U20), de doorsnede (U28), de maatlijnen van de cel (U17).
- Bakkentoren: maatlijnen en lusjes per romp; chips om een romp te kiezen (U2, U3, U19).

**Studio, vensters**
- Het venster Opbouw werkt (U19). Het venster Eigen modules werkt (U18).
- De meldingen van de kern staan in het venster Meldingen, met reden en remedie (U22).
- Het venster Info zegt "Modulaire doos" (U26).
- De statusbalk toont de controle tijdens het ontwerpen (U16).

**Studio, Eigenschappen**
- De groepen Basisdoos en Cel, en na een keuze Losse bak, Lade, Dek, Deurtje, Greep, Inzet, Plateau (U40).
- De pasregels van het materiaalprofiel als rijen (U38).
- Bakkentoren: het paneel Bakken staat na Basisdoos; hele getallen; "Bak n" in plaats van "Laag n"; de vakken per laag en "Naar alle lagen" staan niet meer in dit paneel; de dikte t staat in Materiaal; een keuze die een bak breekt wordt geweigerd; geen Deellijnpaneel (U37, U39, U41, U43, U14).
- Vakken: een indeling kan geweigerd worden door de kaders (U46).
- De labels van enkele velden kunnen anders zijn (`hd` van O1; `n`, `c`, `v`, `meeOnder`, `meeBoven`, `hd` van de toren: de oude tekst zonder icoon, U49).
- Bakkentoren: de maten `Ab` en `Db` heten "Lengte" en "Breedte" in plaats van "Breedte" en "Diepte" (U60; uit de code gelezen).

**Panelen Grijsbord en Papier**
- De looprichting per kartondeel en per papierdeel (U33, U35). De namen van smalle stroken naast de strook (U34). Stukletters "ST1a" (U30, U32).
- De meldingen "krom trekken" en "looprichting dwars" met de knop Tegenkasjeren, als het ontwerp ze oproept (U31).

**PDF**
- Het voorblad noemt de kaart "Modulaire doos" (P7).
- De hele beeldtaal van `herzien`: T1–T29 en P2–P10 (labels, maatgetallen, legenda, kolom Nodig, vellen met voet, schaal en looprichting).
- Bakkentoren: de namen van de delen noemen de romp (T30, T31, P1); het beeld "open" op het voorblad is anders: het deksel staat naast de open toren (P5). De stappen van de toren zijn die van de modulaire toren (`inLagen`, zie P5).

## 9. Wat de matrix en de referentietests van een omgezette kaart zien

Er zijn twee manieren om om te zetten. Zij geven een ander beeld in de tests.

**(a) De regels van `KAARTEN` blijven; een functie zet om bij "nieuw" en bij "openen"** (voorstel van de overdracht, 3.2).
- `nieuwOntwerpVan("o1")` geeft nog steeds de oude template. `kaarten08()`, `composities()` en dus de referenties, de nullijn en `composities.zwaar` zien de **oude** kaart, niet de omgezette (H2, H5).
- De matrix ziet de omgezette kaart niet: zij neemt alleen ids die met `modulair-` of `magneetdoos` beginnen (`tests/h27-matrix.zwaar.test.ts:17`). Er is een eigen reeks nodig (overdracht 3.2: "× 3 maten").
- De twee fixtures gaan door `leesOntwerp` (H2): zodra het openen omzet, zien de referenties `scharnierdoos-li150` en `bakkentoren-3-lagen-bak1-sier2` **wel** de omgezette doos. **Hersteld door de nakijker:** OZ2 en OZ3 eisen alleen dat de stuklijst en de maten gelijk blijven (bouwplan 0.9, regels 324-325: "De beelden en de zinnen zijn die van de modulaire doos"). De lichte test vergelijkt ook `meldingen` en `stappen` (`tests/referenties.test.ts`, het blok "A4" vanaf regel 27). Voor de toren verandert de stappenlijst zeker (`inLagen`, zie P5); voor de scharnierdoos: **niet nagegaan**. Deze twee referenties moeten dus mee met naam en reden (OZ3); alleen `stuklijst`, `buitenmaat` en `afgeleid` zijn de toets van OZ2. Of `afgeleid` gelijk blijft (de modulaire doos heeft andere tussenmaten): **niet nagegaan**. Het veld `template` in hun bestand wordt "modulair" (S1).
- Wat de gebruiker in de app krijgt, is dan nergens in de referenties van de 19 kaarten gedekt, tenzij een test de omzetfunctie op elke kaart toepast.

**(b) De regels van `KAARTEN` worden presets van `modulair`.**
- De vijf kaarten vallen uit `kaarten08()` en komen in `kaarten085()` (H2, H3). Hun bestanden heten dan `modulair-<preset>.json`; `o1.json`, `o1-pennenbak.json`, `o2.json`, `bakkentoren.json`, `bakkentoren-d5.json` zijn "een bestand te veel" (`tests/referenties.test.ts:23-24`). De test "19 kaarten" en de vaste namenlijst (regel 21) moeten mee.
- Zij komen vanzelf in de matrix (× 3 maten, eis 0 fouten buiten "bekend") en verdwijnen uit `composities.zwaar` en uit `nullijn.json` (`tests/composities.test.ts:48` eist dan geen regel meer).
- De hash van elke bestaande matrixregel blijft buiten schot: er komen alleen regels bij.
- Alle tests die `nieuwOntwerpVan("o1" / "o2" / "bakkentoren")` rechtstreeks aanroepen, blijven de oude template bouwen (de rekenmotor blijft, EK4).

**In beide gevallen**
- `tests/h27-beelden.test.ts:29-31` legt de lijst `HERZIEN_085` vast en eist `herzien` onwaar voor o1 en o2. Die test moet met HZ1 mee veranderen; dat is een regel die verandert, geen controle minder.
- `TEMPLATES_085` (H1) en de filters op de naam (`modulair-`) volgen `HERZIEN_085` niet. Een oude kaart die alleen in `herzien` komt (HZ1), blijft in `kaarten08()`, in `composities.zwaar` en onder de nullijn, tot een commit haar daar per kaart uithaalt (overdracht 3.3).
- De lichte referentie bevat `meldingen` en `stuklijst.hulpmiddelen` (`scripts/referenties.ts:156-158`). `herzien` zet `materiaalVan` aan (`kern/materiaal.ts:65`): die twee velden kunnen dus veranderen door HZ1 alleen (U31). Niet gemeten.

## 10. Wat opvalt (voor STOP 1)

1. **De naam.** `kaartNaam` geeft voor elk modulair ontwerp "Modulaire doos" (`kern/templates/index.ts:303`). Dat raakt het voorblad van de PDF (P7), het venster Info (U26) en de lijst Ontwerpen (U56). **Dit botst met OZ1** (bouwplan 0.9, regel 323: "De kaart houdt haar naam en haar plaats in het menu"): zonder een wijziging van `kaartNaam` is OZ1 niet gehaald.
2. **De vrije modus heeft twee ingangen.** De knop is grijs (U11), het menu niet (U12). EK4 gaat ervan uit dat een modulaire doos de vrije modus weigert; volgens de code doet alleen de knop dat.
3. **De controle tijdens het ontwerpen volgt `herzien` niet** (U16). Zij kijkt direct op `modulair` en `magneetdoos`.
4. **De Bakkentoren verliest in de bediening het meest**: Deellijn (U14), de vakken per laag in het paneel (U43), "Naar alle lagen" (U43). O1 en O2 verliezen alleen de vrije modus en (O1) het vooraf gekozen segment (U9).
5. **`herzien` is niet alleen beeld.** Via `kern/materiaal.ts:65,90`, `kern/kartonindeling.ts:508` en `kern/bekleding/papier.ts:145` raakt het ook meldingen, hulpmiddelen, de kartonindeling en de papierindeling (P6, U30–U35). Zonder een keuze van de gebruiker (looprichting, tegenkasjeren) blijft alleen de melding "krom trekken" over als mogelijke wijziging van laag 1.
6. **Drie lijsten die hetzelfde lijken**: `HERZIEN_085` (`kern/herzien.ts:8`), `TEMPLATES_085` (`tests/helpers/kaarten-08.ts:21`) en de naamfilters `modulair-`/`magneetdoos` in twee zware tests. Zij lopen na HZ1 uit elkaar.
7. **De woorden van de maten van de toren** (U60, toegevoegd): `KASTEN` in `ui/begrippen.ts:81` noemt `bakkentoren`, niet `modulair`. De omgezette toren krijgt "Lengte" en "Breedte" waar de Bakkentoren "Breedte" en "Diepte" zegt.
8. **De toren verandert ook in de stappen en op het voorblad** (P5, toegevoegd): `inLagen` is alleen waar voor `modulair`.

## Nagekeken

25 december 2026, door een tweede lezer. Alleen gelezen (Grep, sed, git log); geen test, geen build, geen app. Stand: commit `aad7d201`.

**Wat is gecontroleerd (23 beweringen, alle in de code of het document opgezocht)**

Bevestigd:
1. `kern/herzien.ts:8-9`: de lijst en de functie.
2. Alle plaatsen met `herzien`/`HERZIEN` buiten de kern (eigen Grep over `src/`): `teken/stapblad.ts:71,167`, `teken/legenda.ts:40,49,186,197`, `teken/beeld.ts` (487, 1693, 1701-1702, 1715-1724, 1747, 1770, 1867, 2099), `pdf/handleiding.ts:401,406`, `ui/Grijsbordpaneel.svelte:39`, `ui/Papierpaneel.svelte:63,298`. Geen plaats gemist.
3. `kern/kartonindeling.ts:508`, `kern/materiaal.ts:65,90`, `kern/bekleding/papier.ts:145`, `kern/templates/index.ts:135`.
4. De vlaggen in `teken/aftekentekening.ts` (192, 280-281, 297, 309, 320, 359, 380, 513-518, 602-607, 731-733, 766, 935, 947, 951-955) en `pdf/handleiding.ts` (124-126, 164, 169, 216-219, 276-286, 364, 381, 385).
5. `teken/labelcontrole.ts:93,96,99,120`; `teken/legenda.ts:27,161,179`; `scripts/analyse-renders.ts:147`; `drie-d/weergave.ts:1108`.
6. `kaartNaam` (`kern/templates/index.ts:298-309`, regel 303) en de zes namen in `src/i18n/nl.json:195,196,201,513,515,857`.
7. `KAARTEN` begint op `kern/templates/index.ts:233`.
8. `ui/hoofdmenu/groepen.ts:12,15,22,24`.
9. `Studio.svelte:988` (vlag), `:937` (knop grijs), `:1630` (menu zonder `grijs`), `:241-248` (`wisselVrij` zonder voorwaarde), `:824`, `:928`, `:933`, `:1030`, `:1529`, `:1815`, `:2132,2136`.
10. De negen gereedschappen (`Studio.svelte:861-874`).
11. `Eigenschappen.svelte:77,78,201,247,281,325,371,374,375,396,452,527-529`.
12. `Bakkentorenpaneel.svelte:19,34-40,81,143,152-153,159,190` en de scharnierhoek op `:114-116`.
13. `begrippen.ts`: de rijen `@bakkentoren` (237-249), `@modulair`, `K4@magneetdoos` (205); `n`, `c`, `v`, `meeOnder`, `meeBoven`, `hd` hebben geen `@modulair`.
14. `param.o1.hd` op `nl.json:814`; 9 sleutels `deel.bakkentoren.*` (`nl.json:521-529`); er zijn geen sleutels `deel.o1.*` of `deel.o2.*`.
15. `tests/helpers/kaarten-08.ts:9,11-15,21,23-26,33-36`.
16. `tests/helpers/composities.ts:61-83,86-97,184,1604`.
17. `tests/h27-matrix.zwaar.test.ts:17`, `tests/composities.zwaar.test.ts:15`, `tests/composities.test.ts:48,64`, `tests/referenties.test.ts:20-24`, `tests/h27-beelden.test.ts:29-31`.
18. `scripts/referenties.ts:66,132-133,155,158`; de lichte test vergelijkt `kaart`, niet `template`.
19. 44 referenties plus `matrix-088.json` = 45 bestanden in `tests/referenties/`.
20. `src/start/` en `src/gedeeld/`: geen plaats (eigen Grep). `src/koppeling/` maakt alleen chitsu, o3a en kraagdoos.
21. De optelling van de tabellen (120 rijen; B 43, U 60, T 17; R 9) klopte met de rijen zoals zij er stonden.

Fout, en hersteld:
22. De telling "44 rijen op `herzien`" telde T3 mee. T3 kijkt op een i18n-sleutel met de naam van de template. Hersteld: 43.
23. Hoofdstuk 9 (a) zei dat het lichte deel van de twee fixtures, met meldingen en stappen, gelijk moet blijven en dat dit de test van OZ2 is. OZ2 en OZ3 eisen alleen stuklijst en maten; de stappen van de toren veranderen zeker. Hersteld.

Opgelost wat "niet nagegaan" was:
- P5: `inLagen` is onwaar voor de oude `bakkentoren` (`kern/modulair/romp-los.ts:25-27`): het voorblad en de stappen van de omgezette toren veranderen.
- U49: het label van een veld zonder begrip is de oude tekst, zonder icoon (`namen.ts:124-128`).
- U12: bevestigd; de toets F is dicht, alleen de menuregel is open.

**Wat is toegevoegd**

- U60: `KASTEN` in `ui/begrippen.ts:81` (de woorden Breedte/Diepte tegenover Lengte/Breedte).
- U61: de twee plaatsen waar de bediening een bestand opent (`Studio.svelte:593`, `hoofdmenu/ontwerpen.svelte.ts:57`).
- H9: `tests/helpers/zichtbaar.ts:23`.
- S8: `scripts/meet-tabel.ts:9,12` (de lijsten van de snelheidsmeting).
- Twee regels in de tabel van tests buiten `tests/helpers/`: `tests/ui-boxbuilder/kaartrenderer.test.ts:17,30,39` en de 25 Playwright-bestanden met `data-template`.
- De botsing van `kaartNaam` met OZ1 (hoofdstuk 10, punt 1), en de punten 7 en 8.

Eigen zoekweg: één Grep op `modulair|magneetdoos|herzien|template ===|.template|kaartNaam|bakkentoren|"o1"|"o2"` over alle mappen van de opdracht plus `src/koppeling/` en `src/main.ts`, per bestand vergeleken met de bestandsnamen in dit rapport; daarna een Grep op vaste lijsten van templates (`[...].includes(`), op `templateInfo(`/`TEMPLATE_INFO[`, en op `leesOntwerp(`/`nieuwOntwerpVan(`. De vier bestanden die niet in het rapport stonden en alleen een type of een functie uit `kern/modulair` invoeren (`ui/VlakUitslagen.svelte:5`, `ui/studio/Bouwvolgorde.svelte:7`, `ui/eigenmodules.svelte.ts:7-8`, `ui/modulesopslag.ts:8-9`) kiezen niet op de template: geen rij. De overige scripts met een treffer (`schets-087.cjs`, `schets-090/04`, `05`, `06`, `10`, `schets-096.py`, `analyse-blind.cjs`, `beeldmodel.ts`, `profiel-top.mjs`) bevatten alleen tekst of het woord "kaarten": geen rij.

**Wat onzeker blijft (niet bevestigd)**

- Niet elke regel van de rijen U2–U58 is afzonderlijk nagelezen: ongeveer 40 van de 59 rijen van de bediening zijn op regelnummer en voorwaarde gecontroleerd; van de andere alleen dat de regel een treffer met `modulair` is. De omschrijving "wat verandert" in die rijen is **niet bevestigd**.
- T8–T16 (de negen plaatsen met `streng` in `teken/beeld.ts`): alleen 487 en de opmerkingen bij 826, 888, 934, 948, 951, 966 gezien; de regels 564-566, 690, 777-779 zijn **niet bevestigd**.
- Rij T30: "basis toren, `kern/modulair/basis.ts:122`" is **niet bevestigd** (regel niet geopend).
- Rij U16: "statusbalk regel 2356" en rij U22: "regel 1527" zijn **niet bevestigd**.
- Rij S5–S7 (oude analyses en schetsen): alleen de bestandsnamen gecontroleerd.
- U60: uit de code gelezen; niet in de app gezien.
- U12: of een modulaire doos in de vrije modus rekent, vastloopt of iets verliest: niet geprobeerd.
- Of `afgeleid`, `meldingen` en `stappen` van een omgezette O1 of O2 gelijk blijven aan de oude template: niet nagegaan (dat is een meting, geen leeswerk).
- Wat de test BG9 en de Playwright-tests van een omgezet ontwerp vinden: niet nagegaan.
- De Engelse teksten: niet nagegaan.
