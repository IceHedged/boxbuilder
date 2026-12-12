# Bound – bouwplan 0.8.7, deel B: handleiding, bediening, grenzen, tests, werkplan, opdracht

> Dit is deel B van 2 (hoofdstuk 8 t/m 15 en twee bijlagen). Deel A heeft hoofdstuk 0 t/m 7 (staat, omvang, keuzes, cloud, begrippen, gegevens, regels).

---

## 8. Handleiding

| Onderdeel | Bestaat | Nieuw |
| --- | --- | --- |
| Inzet | – | Het recept van IZ10: omtrek snijden, uitsnedes snijden, rillen, (lippen vouwen), zijden vouwen, lijmlippen lijmen, inzet in de cel, voorwerp erin. Een nieuw symbool "ril" in de legenda. |
| Vouwkarton op het vel | Indeling van vellen (H5, H26) | Een vel vouwkarton met de uitslag: snijlijnen vol, rillijnen gestreept, de maten van IZ9. |
| Magneetdoos als basisdoos | Alle recepten van de Magneetdoos (0.8.5) en van de modulaire doos | – |
| Ladevanger | MG10 (a–g) | De plaats van de inkeping in de achterwand van de lade en in de achtergrens van het ladevak. |
| Magneetvlak | Steun plaatsen; plaat op een drager | "Magneetvlak op de steun" (lijmvlak, richtlijnen). |
| Aanslag met magneet | Aanslag plaatsen (0.8.6) | – (de aanslag is breder) |
| Venster | Opening snijden (OP8); papier insnijden en omvouwen (OP6) | Met folie: "leg de folie over het venster" (lijm rondom, niet op het venster). |

| # | Regel |
| --- | --- |
| MH11 | Eén handeling per beeld. Geen stap zonder recept. Geen opvulbeeld. Een samenvoeging noemt de plaat, de richting en de fase. |
| MH12 | Een zin heeft ten hoogste 15 woorden, in het Nederlands en in het Engels (HS7). |
| MH13 | De blinde lezer leest elk nieuw beeld in de stap waarin het ontstaat. Een verschil in handeling, deel of plaats is een fout. |
| MH14 | De inzet heeft geen bekleedstap en geen vouwreeks van de bekleding. Zijn stappen staan na de stappen van de cel waarin hij komt. |

---

## 9. Bediening

In gebruik als sneltoets: V, B, I, E, R, P, D, W, Q, F, N, K, T, M, S, L, C, U, G. De X is vrij.

| # | Regel |
| --- | --- |
| MU34 | **Inzet (X).** Klik op een cel: een inzet zonder uitsnede. De geest toont de inzet en de speling. Weigering volgens IZ12. Het goedgekeurde icoon `inzet` staat in de repo in `docs/ui-mockup-modulair/iconen-085.js` (sleutel `inzet`, raster van 24). Zet het in `img/icons/ui/inzet.svg` en in `iconen.ts`, zoals `klep` in 0.8.6; volg IC1–IC3. Het bronbestand `img/icons/0.8.5/inzet.svg` staat alleen op de pc van de gebruiker. |
| MU35 | **Eigenschappen › Inzet:** materiaal (uit de categorie Vouwkarton), hoogte van het plateau, speling, de lijst uitsnedes en de knop "Uitsnedes bewerken". Elke berekende maat heeft het slot "berekend" (B15). |
| MU36 | **Uitsnede-editor.** Een venster met het bovenaanzicht van het plateau op ware verhouding, een liniaal in mm en de vouwlijnen als rand. Links de vormen (K6). Klik op een vorm: de uitsnede komt in het midden. Slepen verplaatst; een greep op de rand verandert de maat; getallen typen kan in het paneel rechts (x, y, lengte, breedte, straal, draai, speling). Schakelaars: Open · Met lippen, Vingeruitsparing. Een controle van IZ8 die faalt, kleurt de uitsnede en toont de melding met de remedie. Ctrl + Z en Ctrl + Y werken. Sluiten bewaart. |
| MU37 | **Veelhoek.** Klik zet punten; een klik op het eerste punt sluit de vorm. Een punt slepen verplaatst het; dubbelklik op een lijn voegt een punt toe; Delete haalt een punt weg. Eén straal rondt alle hoeken af. |
| MU38 | **Voorwerp** (K7). In de editor kiest de gebruiker een voorwerp uit de lijst of maakt hij een nieuw. De uitsnede krijgt de vorm en de maat van het voorwerp plus de speling (IZ5). De lijst staat in de bibliotheek: toevoegen, wijzigen, verwijderen. |
| MU39 | **Vouwkarton** is een categorie in de papierbibliotheek, met dezelfde bediening als papier (H26): toevoegen, bewerken, kleur, velformaat. |
| MU40 | **Basis.** De keuze van de basisdoos heeft drie chips: Bak · Scharnierdoos · Magneetdoos. Een keuze die een module breekt (MG19), is grijs met de reden. |
| MU41 | **Magneet op een module.** Het gereedschap Sluiting (M) werkt ook op een lade, een klep, een dekseltje en een deurtje: een klik zet de magneet aan of uit. De optiezone toont magneet, paar en "Automatisch". Slepen verplaatst de magneet binnen MG6. |
| MU42 | **Venster.** Een schakelaar "Venster" en "Folie" bij Eigenschappen › Dek en in de optiezone van Klep. Het venster is te slepen en te schalen op het dek; getallen typen kan. |
| MU43 | **Uit elkaar.** De inzet gaat omhoog uit zijn cel, na de dekseltjes en kleppen. |
| MU44 | **Opbouw** toont de inzet, zijn uitsnedes, de magneet op een module en het venster in de boom. |
| MU45 | **Weergave Uitslag en Vellen** tonen het vouwkarton als eigen groep. |
| MU46 | **Kaarten** in de groep Modulair: Magneetdoos met inzet (naar de afbeelding `magneetdoos`, beschreven in bijlage 2: één vak, een inzet met één uitsnede met lippen), Magneetdoos met lade (naar het voorbeeld `maglade` van de mockup), Doos met venster (bak met Deksel; twee vakken, elk met een klep met een venster). |
| MU47 | **Rekentijd.** De controle in de worker blijft onder 2 s op het grootste voorbeeld, gemeten in Node en in de Chrome van de schermtest. Boven 2 s: controleer per onderdeel (AR9) en meld het. |
| MU48 | Elke nieuwe module is `proef` tot haar stap klaar is. Het gereedschapsvenster leest het register (MU14). |

---

## 10. Grenzen

G1 t/m G8 van het bouwplan 0.8.5 en G9 t/m G11 van het bouwplan 0.8.6 blijven gelden. Aanvulling:

| # | Regel |
| --- | --- |
| G1 | **De 30 referenties geven dezelfde uitvoer.** Uitzonderingen, elk met naam in het changelog: (a) de stappen B1 t/m B5 en B7 veranderen alleen de referenties `modulair-*` en `magneetdoos`; (b) stap B6 verandert de referenties van templates met een lade, alleen door HS8; (c) stap B8 verandert geen referentie. Geen andere stap verandert een bestaande referentie. |
| G2 | Het bestand `.boxbuilder` houdt zijn vorm. Een bestand van 0.8.6 opent en geeft dezelfde uitvoer. |
| G5 | `npm test` duurt minder dan 45 s op de pc van de gebruiker. In de cloud geldt geen grens in seconden; een test van meer dan 1 s is ook daar een fout. De nieuwe tests van 0.8.7 voegen samen ten hoogste 5 s toe. |
| G12 | **De inzet en de steun delen geen code, geen materiaal en geen gereedschap** (besluit B6). De inzet gebruikt de bouwsteen schotten niet. |
| G13 | **Linux en Windows geven dezelfde uitkomst.** Een test die op Linux anders uitkomt dan in 0.8.6 op Windows is een fout van het platform. Herstel de oorzaak; verander de verwachting niet. |
| G14 | **Niets buiten de branch.** Geen wijziging in `main`, geen tag, geen release, geen wijziging van de instellingen van de repo of de CI, behalve wat CL4 vraagt. |

---

## 11. Tests

MT1 t/m MT23 van de bouwplannen 0.8.5 en 0.8.6 blijven gelden. Nieuw:

| # | Test |
| --- | --- |
| MT24 | **Nulmeting in de cloud** (stap A): `npm ci`, `npm test`, `npm run check`, de 30 referenties, de matrix, Playwright. De aantallen zijn die van 0.8.6: 4492 groen; 30 van 30; 838 van 840 met dezelfde twee rode; 197 groen. Elk verschil staat in het statusbestand met zijn oorzaak. |
| MT25 | **Gelijkheid met 0.8.6.** Een ontwerp zonder de velden van hoofdstuk 6 geeft de uitvoer van 0.8.6, behalve de uitzonderingen van G1. |
| MT26 | **Herstel.** Elk punt van 7.1 heeft een test die eerst rood is. De matrix is 840 van 840. |
| MT27 | **Inzet, kern.** IZ1–IZ16, elk met het voorbeeld uit het regeldocument. De omtrek van de uitslag is gesloten en kruist zichzelf niet. De uitslag past op het standaardvel of geeft de melding. |
| MT28 | **Uitsnedes.** Elke vorm van K6, open en met lippen; elke controle van IZ8 met haar melding en remedie; de vingeruitsparing; een voorwerp dat het deksel raakt. |
| MT29 | **Vouwkarton.** De groep in de stuklijst; het vel in de indeling; de print 1:1; bewaren en openen van het materiaal. |
| MT30 | **Magneetdoos als basisdoos.** MG17–MG21. De gelijkheid van MG18 met de referentie `magneetdoos`. |
| MT31 | **Magneet op een module.** MG22–MG26; MG6 en MG7 per paar; de weigering van MG23 bij een korte cel. |
| MT32 | **Venster.** VN1–VN6; BC2 kijkt door het venster; met en zonder folie. |
| MT33 | **Matrix 0.8.7.** Nieuwe assen: basis (bak · bak met deksel · scharnier · magneet), inzet (geen · zonder uitsnede · open · met lippen, elke vorm), magneet op een module (geen · lade · klep · deurtje), venster (geen · open · folie). Paarsgewijs, met een vaste seed. Plus 200 reeksen van 8 gereedschap-stappen met de nieuwe gereedschappen. In delen (CL7). |
| MT34 | **Invarianten.** INV8 (IZ15) en INV1–INV7 op elk ontwerp van de matrix. |
| MT35 | **Bestand.** Elk nieuw veld bewaren en openen geeft hetzelfde ontwerp. Een bestand van 0.8.6 opent zonder verschil. |
| MT36 | **Teksten.** Elke sleutel bestaat in `nl.json` en `en.json`; BC22 in beide talen op elk ontwerp van de matrix. |
| MT37 | **Playwright.** Lege basisdoos → Inzet (X) → Uitsnedes bewerken → rechthoek → slepen → Met lippen → voorwerp kiezen → sluiten → Export → de PDF heeft het vel vouwkarton. Basis Magneetdoos → Lade voor → de magneten staan boven de opening. Klep → Venster → Folie. Magneet (M) op een lade. |
| MT38 | **Grootte.** Elke pagina van elke proef-PDF is kleiner dan 3 MB. |
| MT39 | Elke regel van hoofdstuk 7 heeft een verwijzing in de code en een test (`tests/h27-herstel-087.test.ts`, `h29-inzet.test.ts`, `h29-uitsnede.test.ts`, `h28-magneet-basis.test.ts`, `h28-magneet-module.test.ts`, `h30-venster.test.ts`). |

---

## 12. Werkplan

| Stap | Inhoud | Klaar als |
| --- | --- | --- |
| **A** | Start in de cloud. CL1 en CL2: de documenten, de branch, het concept-pull-request. CL4: Playwright op Linux. CL11: de hulpprogramma's. MT24: de nulmeting. | De cijfers staan in het statusbestand. Elk verschil met 0.8.6 heeft een oorzaak. Verschilt een referentie op Linux: stop en meld het (G13). |
| **B** | Herstel (7.1). B1 de matrix naar 0 (HS1, HS2). B2 HS3 en HS4. B3 HS5. B4 HS6. B5 HS7. B6 HS8. B7 HS9. B8 HS10. | Matrix 840 van 840. Blinde lezer op de gewijzigde beelden. De gewijzigde referenties staan met naam in het changelog. |
| **C** | Regeldocument: concept H29 (inzet), 28.10 en 28.11 (magneet), 30.3 (venster), en 7.1 als aanvulling. Elke regel met een voorbeeld met getallen. Doorsneden en schetsen als SVG en PNG in `docs/0.8.7/schets/`: de uitslag van een inzet, een uitsnede met lippen (rechthoek en cirkel), de inzet in een cel met een voorwerp, de ladevanger, het magneetvlak onder een klep, de aanslag met magneet, het venster met folie. Een test rekent elk voorbeeld na. De rijen BL1 en BL2 in de tabellen "Later" (deel A, 2.1, BL3). | **STOP 1.** De gebruiker ziet de regels, de schetsen, de keuzes K1–K10 met getallen en elke maat met "voorstel". |
| **D** | Plak 1, inzet. MD18, MD21, MD22. Vouwkarton als materiaal. De inzet zonder uitsnede en met één open rechthoek: IZ1–IZ3, IZ7, IZ9–IZ16. Stuklijst, uitslag, vellen, print 1:1, 3D, recept. | Matrix 0. Blinde lezer. PDF "Bak met inzet", elke pagina bekeken. |
| **E** | Uitsnedes. MD19, MD20. Alle vormen, lippen, vingeruitsparing, voorwerp, de controles van IZ8 (IZ4–IZ6, IZ8). | Matrix 0. Blinde lezer. PDF "Inzet met drie uitsnedes". |
| **F** | Bediening van de inzet: MU34–MU39, MU43–MU45. Schermbeelden van de editor in `docs/0.8.7/png/studio/`. MT37 (het deel van de inzet). | Playwright groen. De inzet is `vrij`. |
| **G** | Plak 2, Magneetdoos als basisdoos. MD23, MG17–MG21, MU40. De kaarten Magneetdoos met inzet en Magneetdoos met lade. | Matrix 0. Blinde lezer. Twee PDF's. **STOP 2.** De gebruiker ziet de schermbeelden en de PDF's. Hierna kan 0.8.7 uitkomen. |
| **H** | Plak 3, ladevanger. MD24, MG22, MG25, MG26, MU41. De punten B-1 t/m B-3 van de blinde lezer. | Matrix 0. Blinde lezer. PDF: Sieradendoos met een ladevanger. |
| **I** | Magneet op een klep, een dekseltje en een deurtje. MG23, MG24. | Matrix 0. Blinde lezer. PDF: Theedoos met magneten; Doos met luikjes met een magneet op het deurtje. |
| **J** | Venster. MD25, VN1–VN6, MU42. De kaart Doos met venster. | Matrix 0. Blinde lezer. PDF. |
| **K** | De hele matrix (MT33). Blinde lezer op een steekproef van alle nieuwe recepten. Eigen controle van elke pagina van de drie nieuwe kaarten. Eén Engelse PDF. Rekentijd (MU47). De uitkomst van de CI. | **STOP 3.** De gebruiker ziet de PDF's, de schermbeelden en de tabel "Open". |
| **L** | Opruimen. Nieuwe referenties. Changelog. Versie 0.8.7. Het pull request van concept naar "klaar voor beoordeling". Niet samenvoegen. | Pull request "0.8.7: herstel, gevouwen inzet, Magneetdoos als basisdoos, magneet op modules, venster". |

| # | Regel |
| --- | --- |
| W1 | Begin elke stap met de tests (rood). |
| W2 | De matrix van een stap is 0 vóór de volgende stap begint. Is de matrix bij een stop niet 0, dan staat dat in de eerste regel van het rapport. |
| W3 | De blinde lezer leest de nieuwe beelden van een stap in die stap. |
| W4 | Een module blijft `proef` tot haar stap klaar is. |
| W5 | **Afkappunt.** Blijkt plak 3 (H, I, J) groter dan gedacht, stop dan na de stap die af is en meld het. De gebruiker kiest: 0.8.7 uitbrengen met wat `vrij` is, of doorgaan. |
| W6 | **Een open vraag tussen twee stops stopt de sessie niet.** Claude Code kiest zijn voorstel, voert het uit en schrijft het met een V-nummer in de tabel "Voorlopig" van het statusbestand en in het regeldocument (label "voorlopig 0.8.7"). Bij de volgende stop ziet de gebruiker alle voorlopige besluiten bij elkaar. |
| W7 | **Wel stoppen, ook tussen de stops:** een oude referentie verandert buiten G1; een test moet versoepeld worden om groen te zijn; een regel van dit bouwplan botst met het regeldocument en beide wegen veranderen bestaande uitvoer; iets uit de kolom "Niet in 0.8.7" lijkt nodig. |
| W8 | **Bij een stop:** alles vastleggen en pushen; het rapport in het statusbestand en als commentaar in het pull request; dan wachten (K2). |
| W9 | Elke gewijzigde referentie staat met naam en reden in het changelog, in de stap die haar verandert. |
| W10 | **Geen eindeloze lus.** Blijft een fout na drie pogingen, dan schrijft Claude Code wat hij probeerde en wat hij zag, zet het punt in de tabel "Open" en gaat verder met een stap die er niet van afhangt. Hangt alles ervan af: stop en meld het. |
| W11 | Playwright loopt na elke stap met bediening (F, G, H, I, J) en bij elke stop (LS8). |
| W12 | Het statusbestand heeft één tabel "Open" met elk V-nummer, zijn staat (open, voorlopig, besloten, uitgevoerd) en de stap (LS9). |

---

## 13. Inzet van agents

AG1 t/m AG8 van de vorige bouwplannen blijven gelden. Aanvulling:

| # | Regel |
| --- | --- |
| AG1 | De hoofdsessie is de integrator. Hij doet A, B en C zelf, na elkaar. |
| AG2 | Na STOP 1 mogen twee sporen naast elkaar lopen, elk in een eigen git worktree in dezelfde cloudsessie. **Spoor A:** D, E, F. **Spoor B:** G en H. Na STOP 2: I, J en K na elkaar. |
| AG9 | Een spoor levert vóór het samenvoegen: groene tests, de matrix van zijn stappen op 0, het verslag van de blinde lezer en, bij bediening, schermbeelden uit de draaiende webversie. |
| AG10 | De blinde lezer en de test-agent zien de implementatie niet. |

---

## 14. Werkregels

SP1 t/m SP10 van het bouwplan 0.8.5 blijven gelden, met deze namen: branch `0.8.7-inzet`, statusbestand `docs/status/0.8.7-inzet.md`, changelog `docs/changelog/0.8.7-inzet.md`, beelden en PDF's in `docs/0.8.7/`. Versie 0.8.7 pas in stap L.

---

## 15. Opdracht voor Claude Code

### 15.1 Startprompt

```
Lees deze twee bestanden helemaal:
- docs/Bound – bouwplan 0.8.7 – A (staat, omvang, keuzes, cloud, begrippen, gegevens, regels).md
- docs/Bound – bouwplan 0.8.7 – B (handleiding, bediening, tests, werkplan, opdracht).md
Lees ook:
- CLAUDE.md
- docs/Bound – bouwplan 0.8.6 modulaire dozen deel 2 (dek, lade, klep, deurtje, grepen, openingen).md
- docs/Bound – bouwplan 0.8.5 modulaire dozen (fundament, modulair v1, magneetdoos).md (hoofdstukken 1, 6, 8, 9)
- docs/Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten.md (hoofdstukken 7, 8, 9, 10)
- docs/status/0.8.6-modulair.md en docs/0.8.6/blinde-lezer.md
- docs/Boxbuilder – bekleedregels kartonnage.md: H11, H12, H21, H25, H26, H27, H28 en H30
- bijlage 2 van deel B: de afbeelding "magneetdoos" in woorden (het bestand zelf staat niet in de repo)

Je draait in een cloudsessie. De gebruiker kijkt niet mee en zijn pc staat uit. Volg hoofdstuk 4 (CL1–CL14).
Ontbreekt een van de documenten hierboven in de repo: stop en meld welk.

Voer de stappen A t/m L uit (hoofdstuk 12), in die volgorde. Begin elke stap met de tests (rood).
Doe A, B en C zelf, na elkaar. Stop na C (STOP 1), na G (STOP 2) en na K (STOP 3).
Na STOP 1 mag je twee sporen inzetten volgens hoofdstuk 13.

Regels:
- Volg G1–G14, W1–W12, CL1–CL14 en SP1–SP10.
- De keuzes K1–K10 (hoofdstuk 3): volg het voorstel, tenzij de gebruiker anders heeft beslist.
- Tussen twee stops wacht je niet op een antwoord: neem je voorstel, noem het "voorlopig" (W6).
  Stop wel in de gevallen van W7.
- Na elke stap: vastleggen, pushen, het statusbestand bijwerken (CL8, CL9).
- Eén motor: geen tweede weg naar een tekening. Geen stap zonder recept. Geen opvulbeeld.
- De inzet en de steun delen geen code (G12).
- Linux en Windows geven dezelfde uitkomst (G13). Verander geen verwachting om een test groen te krijgen.
- De matrix van een stap is 0 en de blinde lezer heeft gelezen vóór de volgende stap begint.
- Blijft een fout na drie pogingen: schrijf het op en ga verder volgens W10.
- Bouw alleen wat hoofdstuk 2 onder "In 0.8.7" noemt.
- Bewaar de ideeën BL1 en BL2 (deel A, 2.1): volg BL3 t/m BL6. Bouw ze niet.
- Niets samenvoegen in main, geen tag, geen release (CL14, G14).
- docs/ is leidend. Versoepel geen test. Meld wat niet gelukt is.
- Geef bij elke stop, in het statusbestand en als commentaar in het pull request: de stappen die klaar zijn,
  de cijfers van de tests, de uitkomst van de CI, de paden naar de PDF's, de contactbladen en de schermbeelden,
  de tabel "Voorlopig" en de tabel "Open".
```

### 15.2 Hervatprompt

Gebruik deze prompt als een sessie is gestopt (limiet, verlopen machine) en een nieuwe sessie verder moet.

```
Lees docs/status/0.8.7-inzet.md en de twee delen van het bouwplan 0.8.7 in docs/.
Werk op de branch 0.8.7-inzet. Ga verder bij de eerste stap die in de tabel bovenaan niet "klaar" is.
Controleer eerst: npm ci, npm test en de referenties. Meld elk verschil met de cijfers in het statusbestand.
Alle regels van de startprompt in hoofdstuk 15.1 van deel B gelden.
```

---

## Bijlage 1: zo start de gebruiker de cloudsessie

| # | Handeling |
| --- | --- |
| 1 | Gedaan (7 dec 2026): de twee delen van dit bouwplan staan op GitHub, op de branch `plan-0.8.7`, in `docs/`. De cloudsessie leest GitHub, niet de schijf van de pc. |
| 2 | Gedaan: versie 0.8.6 is samengevoegd in `main` (pull request #13). De branch `plan-0.8.7` begint daar. |
| 3 | Begin een cloudsessie voor de repo `IceHedged/boxbuilder` en kies de branch `plan-0.8.7`: in de browser op claude.ai/code, in de Code-tab van de Claude-app op de telefoon, of in de desktop-app met de keuze Cloud. |
| 4 | Plak de startprompt van hoofdstuk 15.1. |
| 5 | Zet de pc uit. De sessie loopt door. |
| 6 | Volg de sessie op de telefoon. Bij een stop staat het rapport in de sessie en in het pull request. Antwoord in de sessie. |
| 7 | Is de sessie gestopt zonder stop (limiet, verlopen machine): begin een nieuwe cloudsessie met de hervatprompt van hoofdstuk 15.2. |

Wat de cloud niet doet: de app als Windows-programma starten en de .msi bouwen. De CI op GitHub bouwt de .msi bij elke push naar het pull request. De gebruiker test de .msi zelf na STOP 3.

---

## Bijlage 2: de afbeelding `magneetdoos` in woorden

De map `img/0.8.5/` staat alleen op de pc van de gebruiker. Zij staat niet op GitHub. De afbeelding `magneetdoos.jpg` is een stockbeeld met een watermerk; de gebruiker beslist of zij in de repo komt. Deze beschrijving vervangt de afbeelding voor de cloudsessie. Ontbreekt het bestand, dan is dat geen reden om te stoppen.

| Deel van de afbeelding | Wat het toont |
| --- | --- |
| De doos, dicht | Een platte, langwerpige doos. De kast ligt om de bak: bodem, rug, deksel en een voorklep die over de voorwand valt. |
| De doos, open | De bak staat op de bodemplaat van de kast. Het deksel staat omhoog aan de rug. In de bak ligt een inzet. Het vlak van de inzet ligt een paar mm onder de rand van de bak. |
| Het voorwerp | Een plat, langwerpig flesje met een smalle dop. Het ligt op zijn kant in één uitsnede in het midden van de inzet. Ongeveer de helft van zijn dikte ligt onder het plateau. |
| De uitsnede | Zij volgt de vorm van het voorwerp: een lang deel voor het flesje en een smaller, korter deel voor de dop. Rond de dop is vrije ruimte om het flesje te pakken (de vingeruitsparing van IZ8). |
| De uitslag van de inzet ("Hard Paper 350 gsm, Support Box") | Eén stuk: een rechthoek (het plateau) met vier zijden die omlaag vouwen en lijmlippen op de hoeken. In het plateau staat de uitsnede. Langs de lange zijden van de uitsnede staan lijnen evenwijdig aan de rand: de lippen die omlaag vouwen en het voorwerp dragen (K10, IZ6). |
| De magneten | Twee magneten van 1 dik in de voorwand van de bak, vóór het bekleden. Twee magneten op dezelfde afstand in de voorklep van de kast, onder het papier (MG14–MG16). |
| De stappen 1 t/m 5 | Karton van de kast op het papier; magneten in de klep; binnenvel erover; magneten in de bak; bak bekleden; bak in de kast; inzet in de bak. |

| # | Regel |
| --- | --- |
| BA1 | De kaart Magneetdoos met inzet (MU46) volgt deze beschrijving: één vak, één inzet, één uitsnede "afgerond" met lippen langs de lange zijden en een vingeruitsparing. De smalle hals voor de dop hoort niet bij de kaart. De veelhoek (K6) kan die vorm geven, maar alleen als open uitsnede (K10). |
| BA2 | Kopieer de afbeelding niet in de PDF, de app of de documenten. |
