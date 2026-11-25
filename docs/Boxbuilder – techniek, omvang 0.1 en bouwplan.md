# Boxbuilder – techniek, omvang 0.1 en bouwplan

25 nov 2026. Basis: "Boxbuilder – bekleedregels kartonnage" (bijgewerkt 25 nov 2026, met hoofdstuk 10 "Wijzigingen"). "H2" betekent: hoofdstuk 2 van dat document. Alle maten in mm.

**Status:** M0 is afgerond. Alle punten in hoofdstuk 4 zijn besloten en staan in het regeldocument. De volgende stap is M1.

**Repository:** https://github.com/IceHedged/boxbuilder (account IceHedged).

## Legenda

**Maten** (alle in mm)

| Term | Betekenis |
| --- | --- |
| Li, Wi, Hi | binnenlengte, -breedte, -hoogte van de bak (karton). Invoer van de gebruiker. |
| Lb, Wb | binnenlengte, -breedte van de bak na bekleden, bij de bovenrand |
| Lo, Wo, Ho | buitenlengte, -breedte, -hoogte van bak of deksel |
| t | dikte grijsbord (karton) |
| p | dikte papier + lijm, per laag |
| l | dikte linnen + lijm |
| k | dikte beklede kraag |
| sk | speling kraag (in de breedte) |
| u | uitsteek: hoe ver de kraag boven de wand uitkomt |
| o | omslag: papier over de bovenrand naar binnen |
| f | zijflap: papierflap om een verticale rib |
| s | speling deksel over de kraag |
| db | dikte binnenbodem |
| hd | wandhoogte deksel |
| g | scharnierspleet (scharnierdoos) |
| hl | hulslengte (lade) |

**Delen**

| Code | Deel |
| --- | --- |
| A | bodem |
| B | lange wand (2×) |
| C | korte wand (2×) |
| D | lange kraag (2×) |
| E | korte kraag (2×) |
| F | dekselplaat |
| G | lange dekselwand (2×) |
| H | korte dekselwand (2×) |
| S1, S2 | lange papierstroken bij "band + 2 stroken" (S1 met flappen, S2 zonder) |
| P1, P2… | label van een papier-uitslagdeel in de handleiding |
| p1, p2… | id van een papiersoort in het bestand |

**Verwijzingen**

| Term | Betekenis |
| --- | --- |
| H1 … H10 | hoofdstuk van het regeldocument (H1.1 = paragraaf 1.1) |
| A1 … A13 | besluit uit blok A (nodig voor versie 0.1) |
| B1 … B7 | besluit uit blok B (voor latere versies) |
| M0 … M8 | mijlpaal in dit bouwplan |
| 0.1, 0.2 … | versie van de app |

**Techniek en overig**

| Term | Betekenis |
| --- | --- |
| 3D | driedimensionaal |
| UI | scherm en bediening van de app |
| PDF | bestand van de handleiding |
| SVG | vectortekening (voor uitslagen en bouwstappen) |
| JSON | tekstformaat van een .boxbuilder-bestand |
| CI | automatisch bouwen en testen bij elke wijziging in de code |
| .msi | installatiebestand voor Windows |
| PVA | witte houtlijm (polyvinylacetaat) |
| Tauri | maakt van de webcode een Windows-app |
| Svelte | bouwt het scherm van de app |
| Three.js | tekent het 3D-model in de app |
| jsPDF, svg2pdf.js | maken de PDF uit SVG-tekeningen |
| zod | controleert een .boxbuilder-bestand bij openen |
| Vitest, Playwright | testen: Vitest de rekenkern, Playwright het scherm |

## 1. Techniek

| Onderdeel | Keuze | Reden |
| --- | --- | --- |
| App-schil | **Tauri 2** | Klein installatiebestand (ca. 10 MB). Tauri gebruikt WebView2. WebView2 zit al in Windows 10 en 11. Electron is ca. 100 MB groter en geeft hier geen voordeel. |
| Taal | **TypeScript** (strict) | Eén taal voor rekenkern, UI en tekenwerk. Typen vinden fouten in maten vroeg. |
| UI | **Svelte 5** | Weinig code voor parameterformulieren. Een rustige UI is eenvoudig. |
| 3D-weergave | **Three.js** | Stabiel en bekend. Alleen voor de interactieve weergave in de app. |
| 3D-bouwstappen in PDF | **Eigen isometrische projectie naar SVG** | Alle delen zijn platen. Een eigen projectie geeft scherpe lijntekeningen, een vaste kijkhoek en gestippelde verborgen flappen. Een schermafdruk van Three.js geeft dat niet. |
| Uitslagen en aftekentekeningen | **SVG uit eigen code** | Vectoren op ware maat. SVG is tekst, dus eenvoudig te testen. |
| PDF | **jsPDF + svg2pdf.js** | Zet SVG-pagina's om naar een vector-PDF met meer pagina's. Werkt in de app zelf. Eén ingebed lettertype met open licentie (bijv. Inter). |
| Bestand | **.boxbuilder (JSON) + zod-schema** | De app controleert het bestand bij openen. Bij een fout geeft de app een duidelijke melding. |
| Talen | **nl.json en en.json** | Vanaf de eerste mijlpaal. Ook voor de PDF. |
| Tests | **Vitest** (rekenkern), **snapshots** (SVG), **Playwright** (UI-rooktest) | Elke regel uit het regeldocument krijgt een test. |
| Bouwen | **GitHub Actions** (windows-latest, tauri-action) | Elke versie geeft een .msi-installatiebestand. |

**Opbouw van de code:**

```
src/kern/     maten, regels, uitslagen, indeling, stappen (geen UI, geen DOM)
src/teken/    SVG: uitslag, aftekentekening, isometrie
src/pdf/      PDF samenstellen
src/ui/       Svelte-schermen
src/drie-d/   Three.js-weergave
src-tauri/    Tauri (alleen bestanden openen en opslaan)
tests/        tests, gegroepeerd per hoofdstuk van het regeldocument
```

**Regels voor de code:**

- De rekenkern krijgt een ontwerp (JSON). De kern geeft alle berekende gegevens terug (H9.2). De kern heeft geen bijwerkingen.
- De kern rekent exact. Afronden gebeurt op één plaats, aan het eind (H1.1).
- Elke regel in de code verwijst naar het regeldocument, bijvoorbeeld `// H3: flap stopt 1 mm onder omslagvouw`.

**Andere opties, niet gekozen:**

- Electron: veel groter, geen winst.
- Alleen web: geen echte Windows-app, bestandstoegang is lastig.
- C# / WPF: 3D en PDF geven meer werk.

## 2. Omvang versie 0.1

**Doel:** een gebruiker bouwt met alleen de PDF een echt doosje met kraag.

**In 0.1:**

- Template "doosje met kraag".
- Parameters Li, Wi, Hi, u, s, hd (status afgeleid of vastgezet). Instellingen t, l, sk, o, f. p is vast 0,2.
- Keuze binnenbodem: karton (standaard) of papier.
- Nagemeten maten invoeren voor kraag en deksel. De app rekent alles daarna opnieuw uit. De PDF toont "meet na" met verwachte maat en formule.
- 3D-weergave: draaien, zoomen, deksel open en dicht, een kleur per papiersoort.
- Bekledingslagen: buiten bak, buiten deksel, kraag, binnenbodem, binnen deksel.
- Bekleedmethoden: **kruis** en **band + 2 stroken**, elk met standaard en verlaagde o en f (H2). Met inkepingen, flappen, overmaat voor "na drogen snijden", en de controle "één flap per verticale naad".
- Papiersoorten met vellen (optioneel). Status past / krap / past niet, met reden.
- Zonder velmaat: per deel het kleinste vel (H9.3).
- Indeling op het vel: rechthoeken, twee oriëntaties, looprichting, kleine delen in de vrije hoeken van een kruis.
- Aftekentekening per vel (H6).
- 3D-bouwstappen 1 t/m 9 (H5) als lijntekening, met hoekuitsnede en doorsnede.
- Stuklijst: karton, papier per soort, linnen.
- PDF-export in Nederlands en Engels.
- Opslaan en openen als .boxbuilder.
- Installatiebestand voor Windows.

**Niet in 0.1:**

- Vrij boetseren, wijzigingslog, pop-up en vertaalregels (H8).
- Lijmen, groepen, uitneembare bakjes, tussenschotten.
- Templates deksel over bak, scharnierdoos, lade.
- Methoden strook rondom en stuk per stuk. Als kruis en band niet passen, meldt de app "past niet" en noemt de kleinste velmaat die wel past.
- Print op ware grootte (1:1) verdeeld over A4's.
- Papierdikte per soort, schuine hoeken, ongedaan maken.
- macOS, Linux, automatische updates.

## 3. Bouwplan

| # | Mijlpaal | Inhoud | Testbaar resultaat |
| --- | --- | --- | --- |
| M0 | Besluiten ✓ | Open punten A1–A13 en B1–B7 beslissen. Regeldocument bijwerken. | **Afgerond 25 nov 2026.** Regeldocument H10 noemt elk besluit. |
| M1 | Skelet | Git-repository, Tauri + Svelte + TypeScript, Vitest, CI, taalbestanden. | `npm test` is groen. CI geeft een .msi. De app start, in NL en EN. |
| M2 | Rekenkern maten | Delen A–H, k, Lb, Wb, hd, binnenbodem (karton/papier), nagemeten maten, afronden (H1.1). | Tests met het voorbeeld hieronder, voor karton en papier. Nagemeten kraag lager: deksel rekent mee. |
| M3 | 3D, parameters, opslaan | Parameterpaneel, Three.js-model, opslaan en openen. | Li wijzigen: het model wijzigt direct. Opslaan → openen geeft hetzelfde ontwerp. Een fout bestand geeft een melding. |
| M4 | Uitslagen | Kruis en band + 2 stroken als 2D-vormen met snij-, vouw- en overmaatlijnen. | Tests: buitenmaat = formule H2, elke verticale naad heeft één flap, inkepingen volgens H3, o in het deksel = (hd − t) / 2. SVG-snapshots. Vouwproef: printen, snijden, om een kartonmodel vouwen. |
| M5 | Papier en indeling | Papierpaneel, keuzelogica H2, indeling H5, status per papiersoort. | Testtabel met vellen en verwachte status + reden. Vel 385 × 245, o = 15: kruis bak past niet (246 > 245); app kiest kruis met lagere o → "krap". Zonder velmaat: kleinste vel per deel. |
| M6 | Aftekentekening | Tekening per vel volgens H6. | SVG-snapshot. Atelierproef: iemand tekent een uitslag af met alleen de tekening. Het controleblok klopt binnen 0,5. |
| M7 | Bouwstappen en PDF | Isometrische stappen 1–9, stuklijst, "meet na", PDF in NL en EN. | De PDF opent in Acrobat en Edge. Geen tekst buiten de pagina. Alle 9 stappen staan erin. |
| M8 | Versie 0.1 | Afronden, installatiebestand, release v0.1.0. | Eén echt doosje gebouwd met alleen de PDF. Elke afwijking staat als issue in de repository. |

**Voorbeeld voor de tests in M2** (regels na de besluiten; binnenbodem karton):

| Gegeven | Formule | Waarde |
| --- | --- | --- |
| Invoer | | Li 112, Wi 72, Hi 66, t 2, p 0,2, l 0,3, u 15, s 0,5, sk 0,2 |
| k / db | t + 2p / t + 2p | 2,4 / 2,4 |
| A bodem | Li × Wi | 112 × 72 |
| B lange wand (2×) | (Li + 2t) × (Hi + t) | 116 × 68 |
| C korte wand (2×) | Wi × (Hi + t) | 72 × 68 |
| Buitenmaat bak | | 116 × 76 × 68 |
| Lb × Wb | Li − 2p − 2l | 111,0 × 71,0 |
| Binnenbodem karton | Li − 1 × Wi − 1; papier + 2(t + 8) | plaat 111 × 71; papier 131 × 91 |
| D lange kraag (2×) | (Lb − 0,5) × (Hi + u − db), naar beneden | 110,5 × 78,5 |
| E korte kraag (2×) | (Wb − 2k − sk) × (Hi + u − db), naar beneden | 66,0 × 78,5 |
| Papier D / E | D + 6 × (hoogte + t + 20) / E × idem | 116,5 × 100,5 / 66 × 100,5 |
| Nuttige binnenmaat kraag | (Lb − 2k) × E, hoogte Hi − db | 106,2 × 66,0 × 63,6 |
| Kraag buiten (verwacht) | (D + 2p) × (E + 2k) | 110,9 × 70,8 |
| F dekselplaat | kraag buiten + s + 4p, naar boven | 112,5 × 72,5 (exact 112,2 × 72,1) |
| G / H dekselwand | (F-lengte + 2t) × hd / F-breedte × hd | 116,5 × 18 / 72,5 × 18 |
| hd / binnenhoogte deksel | u + 1 + t / u + 1 | 18 / 16 |
| Kruis bak, o = 15 | Lo + 2(Ho + t + o) | 286 × 246 |
| Kruis deksel, o = (hd − t) / 2 = 8 | idem, Ho = hd | 172,5 × 132,5 |
| Binnenbekleding deksel | F + 2 × ((hd − t) / 2 + 2) | 132,5 × 92,5 |

**Na 0.1 (richting):**

- 0.2: strook rondom, stuk per stuk, print 1:1.
- 0.3: vrij boetseren en H8. Eerst de 18 testgevallen als automatische tests (H8.6), dan de functie.
- 0.4: lijmen, uitneembare bakjes, tussenschotten.
- 0.5: maatregels per template uitwerken (H7), dan de drie andere templates.

## 4. Tegenstrijdigheden en gaten

**Status: alle punten besloten op 25 nov 2026.** Alle voorstellen zijn overgenomen. Eén afwijking: bij A6 kiest de gebruiker de binnenbodem (karton of papier). De besluiten staan in het regeldocument, hoofdstuk 10. De tabellen hieronder blijven staan als achtergrond.

Later besloten: de papierstroken heten S1 en S2 (eerst G1 en G2). Zo is er geen verwarring met dekselwand G.

### Blok A – eerst oplossen (blokkeert 0.1)

| # | Probleem | Waar | Besluit |
| --- | --- | --- | --- |
| A1 | **Invoer: inhoud of Li?** "Binnenmaat met kraag = Li − 2k" en "Li = inhoud + 2k + 1" spreken elkaar tegen. De regel noemt Wi niet. | H1 | De gebruiker voert Li, Wi, Hi in (binnenmaat bak). De app toont de nuttige maat binnen de kraag. |
| A2 | **Kraag past niet in de bak.** k bevat 0,2 speling, en E telt 0,2 er weer bij. Omslag en linnen tellen niet mee. De kraag is 0,2 te breed. | H1, H4 | k = t + 2p. sk = 0,2. l = 0,3. De kraag rekent met Lb, Wb (binnenmaat na bekleden). |
| A3 | **Deksel past niet op de kraag.** Twee lagen papier per wand in het deksel. Ruimte −0,3. | H4 | F = buitenmaat kraag + s + 4p. |
| A4 | **Omslag o: vanaf welke lijn?** Kruisarm Ho + o mist t over de bovenrand. | H2, H3 | o = lengte aan de binnenzijde. Arm = Ho + t + o. |
| A5 | **"Binnenhoogte" bij papier D en E is niet eenduidig.** | H4 | Papierhoogte = hoogte kraagplaat + t + 20. |
| A6 | **Binnenbodem: karton of alleen papier?** | H4 | **Keuze van de gebruiker**: karton (standaard, db = t + 2p) of papier (db = p). Kraaghoogte = Hi + u − db. |
| A7 | **Volgorde bij krap vel.** H2 en H5 spreken elkaar tegen. | H2, H5 | Kruis met lagere o en f gaat vóór band. Alleen waar de omslag later bedekt is. |
| A8 | **Elk deel past apart, maar alles samen niet.** | H5, H9.3 | Eerst binnenlagen, dan de laag met de grootste winst. De app meldt de keuze. |
| A9 | **Afronden.** | H1 | Intern exact. Karton naar 0,5: ín iets naar beneden, óm iets naar boven. Papier op hele mm waar dat kan. |
| A10 | **"Eerst meten" in een PDF die vóór het bouwen komt.** | H5 | Verwachte maat + icoon "meet na" + formule. Na meten een nieuwe PDF. |
| A11 | **Looprichting is niet eenduidig.** | H5 | Evenwijdig aan de verticale ribben, per deel uitgeschreven. |
| A12 | **Omslag langer dan het deksel hoog is.** | H3, H4 | o ≤ binnenhoogte deksel − 1. Anders verlaagt de app o met een melding. *Later vervangen: o = (hd − t) / 2 (regeldocument H10).* |
| A13 | **Kleine punten** (flap per hoekpunt, tussenruimte, 20 px, print 1:1). | H3, H5, H6 | Elke verticale naad één flap; tussenruimte 2 (krap 1); 4 mm; 1:1 vanaf 0.2. |

### Blok B – later (vóór 0.3 t/m 0.5)

| # | Probleem | Waar | Besluit |
| --- | --- | --- | --- |
| B1 | **Testgeval 1 spreekt vertaalregel 2 tegen.** | H8 | Bepalende en volgende delen. Alleen bepalende delen tellen. |
| B2 | **hd is afgeleid én een eigen parameter.** | H4, H8 | Status afgeleid / vastgezet per parameter. |
| B3 | **Slepen aan een buitenvlak: verplaatsing of dikte?** | H8 | Aparte diktegreep. Dikte groeit naar buiten. |
| B4 | **Wijzigingslog gewist na de keuze.** | H8, H9 | Alleen wissen na "Parameters aanpassen" of "Vorm terugzetten". Log in het bestand. |
| B5 | **Datamodel** (opgeslagen onderdelen, sleutelnamen). | H9 | Onderdelen alleen bij uitzondering of vrij. Sleutels voluit. |
| B6 | **Andere templates hebben geen maatregels.** | H7, H8 | Uitwerken vóór 0.5. Waarschuwing deksel over bak: hd − t > Hi + t. |
| B7 | **Strook rondom: + 10 is niet verklaard.** | H2 | Lengte 2(Lo + Wo) + 5 overlap + 2 overmaat. |
