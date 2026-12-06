# Bound – bouwplan 0.8.5: fundament, modulaire doos v1 en Magneetdoos

6 dec 2026. Basis: Bound 0.8.4, "Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten.md" (hierna: **het plan**), "Bound – mockup 0.8.5 modulaire dozen (besluiten en bevindingen).md", de mockup in `docs/ui-mockup-modulair/` (goedgekeurd 6 dec) en de iconen in `img/icons/0.8.5/`. Status: **opdracht voor Claude Code**. Versie na deze update: **0.8.5**.

**Doel:** de gebruiker bouwt een doos uit een basisdoos, vakken, niveaus en losse bakken, met gereedschap en één klik per cel. De app rekent alle maten uit. Daarnaast komt de template Magneetdoos met een magneetsluiting. De PDF-handleiding blijft bij elke stap correct.

**Belangrijkste regel van dit bouwplan:** eerst de controles, dan de functies. Fase 1 verandert niets dat de gebruiker ziet. Fase 1 maakt wel elke latere stap toetsbaar. Sla fase 1 niet over en verkort hem niet.

Alle maten in mm. "H" = hoofdstuk van het regeldocument (`docs/Boxbuilder – bekleedregels kartonnage.md`). MR, MG, AR, MB, MZ = regels van het plan. Waar dit bouwplan en het plan verschillen, geldt dit bouwplan.

---

## 0. Omvang

| In 0.8.5 | Niet in 0.8.5 |
| --- | --- |
| Fase 1: fundament (referenties, bouwplan als data, invarianten, contract, matrix) | Lade in een cel, klep, dekseltje, deurtje, bovenkant dicht, grepen (0.8.6) |
| Fase 2: modulaire doos v1: basisdoos Bak (met schakelaar Deksel) en Scharnierdoos; vakken; niveaus; steunen; losse bak met eigen vakken, niveaus en bakken (bak in bak); schuifbak | Plaat met gaten en inkepingen aan de rand (0.8.6) |
| Fase 3: magneetsluiting en template Magneetdoos | Magneet op een klep of deurtje; Magneetdoos als basisdoos van de modulaire doos (0.8.6, 0.8.7) |
| Vensters Opbouw en Bouwvolgorde; schuif Uit elkaar; controle van de handleiding tijdens het ontwerpen | Gevouwen inzet en vouwkarton (0.8.7) |
| De iconen van `img/icons/0.8.5/` in de app | Toren, zwenkniveaus, bestaande templates omzetten (0.9) |

De gereedschappen L, C, U, X en G uit de mockup komen dus nog niet in de app. Bouw ze niet "alvast". Het gereedschapsvenster toont in 0.8.5 alleen wat werkt.

---

## 1. Grenzen

| # | Regel |
| --- | --- |
| G1 | **De 19 bestaande kaarten geven dezelfde uitvoer.** Bewijs: de referenties van stap A zijn vóór en na elke stap gelijk. Uitzondering: een wijziging die dit bouwplan noemt. |
| G2 | **Het bestand `.boxbuilder` houdt zijn vorm.** Nieuwe velden zijn optioneel (`modulair`, `sluiting.soort`, `sluiting.magneet`). Een bestand van 0.8.4 opent en geeft dezelfde uitvoer. |
| G3 | **StabApp Studio verandert niet.** Alle tests van StabApp blijven groen. |
| G4 | **Alle bestaande tests blijven groen.** Versoepel geen test om een fout weg te krijgen. Een test die het aantal kaarten telt (19), past u aan en noemt u in de changelog. |
| G5 | `npm test` blijft onder 20 s (W1). Zware proeven krijgen de naam `*.zwaar.test.ts`, zoals de bestaande; zij draaien alleen met `ZWAAR=1` (`vitest.config.ts`). Let op: het script `test:zwaar` in `package.json` noemt nu alleen `tests/stab` en `tests/gedeeld`. Controleer in stap A hoe de zware tests van Boxbuilder draaien (lokaal en in CI), en meld het bij STOP 1 met een voorstel. Waar dit bouwplan "`test:zwaar`" zegt, betekent dat: alle `*.zwaar.test.ts` van Boxbuilder. |
| G6 | **Eén motor (AR1).** De modulaire doos en de Magneetdoos geven een `TemplateResultaat` en lopen door `handleidingStappen`, `maakBeeldmodel`, de beeldcontrole en de bestaande tekenaar. Schrijf geen tweede weg naar een tekening (AR13). |
| G7 | **Gesloten lijsten (AR5).** Een nieuwe soort onderdeel, verbinding, vlaktype of stap komt er alleen met: een regel in het regeldocument, een recept, een beeldtest en teksten in `nl.json` en `en.json`. |
| G8 | **De mockup is een voorbeeld, geen bron.** `docs/ui-mockup-modulair/cellen.js` toont het gedrag. De rekenregels komen uit het regeldocument (H27, H28) en uit de bestaande bouwstenen. Neem geen code over uit de mockup zonder de regel erbij te zoeken. |

---

## 2. Fase 1: fundament (geen zichtbare wijziging)

### Stap A: referenties

| # | Regel |
| --- | --- |
| A1 | Maak `scripts/referenties.ts`. Het schrijft per kaart één JSON-bestand in `tests/referenties/<kaart>.json`: de stuklijst (karton, papier, linnen, band, hulpmiddelen, met maten), de buitenmaat, de meldingen, de stappenlijst (id, soort, fase, kop en uitleg als tekst in het Nederlands), en per stap de beelden (soort, zin als tekst, camera, id's van de delen met hun rol). Getallen afgerond op 0,01. Sleutels gesorteerd. |
| A2 | Kaarten: de 19 kaarten van `KAARTEN` met hun standaardmaten, en de fixtures in `tests/fixtures/0.8/`. |
| A3 | Schrijf ook een samenvatting van het volledige beeldmodel per kaart (een hash over de genormaliseerde JSON) in hetzelfde bestand. |
| A4 | Test `tests/referenties.test.ts`: de stuklijst en de stappenlijst van elke kaart zijn gelijk aan het bestand. De hash van het beeldmodel vergelijkt `tests/referenties.zwaar.test.ts`. |
| A5 | **Commit de referenties vóór elke andere wijziging.** Een verschil later is een fout, of een wijziging die dit bouwplan noemt. In het tweede geval: werk het bestand bij en noem het in de changelog (W4). |

### Stap B: bouwplan als data (AR2)

| # | Regel |
| --- | --- |
| B1 | Nu staan de onderdelen en samenvoegingen per template in een `switch` in `definities()` (`kern/onderdelen.ts`). Verplaats elk geval naar zijn eigen templatebestand, als een functie `bouwplan(r, bekleding)` in `TemplateInfo`. `definities()` roept die functie aan. De `switch` verdwijnt. |
| B2 | Verander de inhoud van geen enkel geval. De hulpfuncties (`frontplaatApart`, `schottenPerSegment`, `legplankenPlaatsen`, `ladePassen`) blijven gedeeld. |
| B3 | De andere plaatsen met `r.template === …` (`kern/handleiding.ts`, `kern/instructie/stappen.ts`, `kern/scharnieren.ts`) blijven in deze stap zoals ze zijn. Maak er een lijst van in het statusbestand; een nieuwe template mag er geen geval bij zetten. |
| B4 | Bewijs: de referenties van stap A zijn gelijk, ook de hash van het beeldmodel. |

### Stap C: invarianten (AR7)

| # | Regel |
| --- | --- |
| C1 | Maak `kern/invarianten.ts`: zuivere functies op een `TemplateResultaat` met zijn bouwplan. Elke functie geeft een lijst fouten (tekst); leeg = goed. |
| C2 | INV1: geen twee kartonblokken overlappen in de dichte stand (> 0,01 mm³; gebruik `overlapVolume` en de uitzondering voor kruisschotten). INV2: elk blok hoort bij precies één onderdeel. INV3: elke regel van de kartonstuklijst heeft blokken, en het aantal klopt. INV4: elk bekledingsvlak heeft een type met een recept. INV5: elke beweging (scharnier, lade, los deksel) heeft een vrije baan van dicht naar open (`kern/botsing.ts`). INV6: alle blokken liggen binnen de buitenmaat (dicht). |
| C3 | Test `tests/invarianten.test.ts`: alle 19 kaarten. Faalt een bestaande kaart op een invariant: herstel de kaart niet in deze stap. Zet de afwijking met reden in een lijst in de test en meld haar bij STOP 1. |

### Stap D: contract en matrix (AR3, AR4, AR6)

| # | Regel |
| --- | --- |
| D1 | Maak `kern/modulair/contract.ts`: het type `ModuleSoort` met de elf punten van AR3 (maten, blokken, onderdeel, samenvoeging, vlakken, beweging, grepen, maatlijnen en begrippen, tekstsleutels, meldingen, tests). Maak `kern/modulair/register.ts` met per module de status `proef` of `vrij`. De UI toont alleen `vrij`. |
| D2 | Maak `tests/helpers/composities.ts`: een generator van ontwerpen met een vaste seed. In fase 1: de 19 kaarten × 3 maatvarianten (standaard, alle invoer × 0,8, alle invoer × 1,3). In fase 2 en 3 komen de modulaire bomen en de Magneetdoos erbij. |
| D3 | Proef per ontwerp: `berekenTemplate` zonder fout, de invarianten van stap C, `maakBeeldmodel` zonder harde fout, alle beeldcontroles. Een klein deel in `npm test`; alles in `test:zwaar`. |
| D4 | Schrijf de uitkomst van de eerste zware loop in het statusbestand: aantal ontwerpen, aantal fouten per controle en per kaart. Herstel in deze stap geen bestaande fout. De cijfers zijn de nullijn. |

### Stap E: regeldocument

| # | Regel |
| --- | --- |
| E1 | Schrijf in het regeldocument een concept van **H27 Modulaire doos** en **H28 Magneetsluiting**. Bron: het plan (MR1–MR16, 5.4 pasregels, ME1–ME3, MG1–MG12) en de besluiten B1–B16. Neem alleen op wat in 0.8.5 gebouwd wordt; noem de rest "later". |
| E2 | Elke regel krijgt een nummer en een voorbeeld met getallen. Waar het plan en een bestaand hoofdstuk botsen, geldt het bestaande hoofdstuk; noem de botsing. Bekende punten: (1) de randhoogte van het deksel: O1 heeft de regel al (`hd = max(15; 0,35 × Ho)`, naar boven op 1, vrij te geven; `o1-vakkenbak.ts`). Die regel geldt. De bovengrens 40 van MR15 en van de mockup vervalt. (2) de spleet van de voorklep van de Magneetdoos: de bestaande regel van de kast (H11.3, `g = t + 1`) geldt. |

**STOP 1.** Laat de gebruiker zien: het bewijs van stap B, de afwijkingen van stap C, de nullijn van stap D en het concept van H27 en H28. Ga pas door na een akkoord op H27 en H28.

---

## 3. Fase 2: modulaire doos v1 (spoor A)

### 3.1 Gegevens

| # | Regel |
| --- | --- |
| MD1 | Nieuwe template-id `modulair`. Invoer: `Li`, `Wi`, `Hi`. Het ontwerp krijgt het optionele veld `modulair`: `{ basis: "bak" \| "scharnier", deksel?: boolean, ruimte: Ruimte }`. |
| MD2 | `Ruimte = { vakindeling: Vakindeling, inhoud: Record<string, Niveau[]> }`. De sleutel van `inhoud` is "rij.vak". **Gebruik het bestaande type `Vakindeling` ongewijzigd.** Zo werken `bewerk`, `verschuifSchot`, `vakMaten`, het gereedschap Vakken, de optiezone, het bovenaanzicht en het slepen van een schot ook hier (besluit B16). Verandert de vakindeling, dan verhuist `inhoud` mee (functie `herindeel`, met tests voor rij erbij, rij weg, vak erbij, vak weg). |
| MD3 | `Niveau = { hoogte?: Parameter, drager?: "kort" \| "lang" \| "rondom", module?: Bak }`. Het bovenste niveau heeft geen hoogte: het krijgt de rest. Standaard drager: "kort" (besluit B10). |
| MD4 | `Bak = { soort: "bak", ruimte: Ruimte, lussen?: boolean, schuif?: boolean }`. Een bak heeft dus dezelfde boom als de doos (MR16). |
| MD5 | Een cel heeft een pad: "0.1.1" of "0.1.1/0.0.0". Kaders (MR16): ten hoogste 3 lagen; elke zijde van een vak ≥ `vmin` (20); binnenhoogte van een bak ≥ 15; ten hoogste 3 niveaus per vak. |
| MD6 | Elke ruimte is een **segment** van de kern (zoals een lade nu, H12.8). Het segment-id is het pad van de ruimte. |

### 3.2 Kern

| # | Regel |
| --- | --- |
| MK1 | Map `kern/modulair/`: `boom.ts` (typen, paden, `herindeel`), `cellen.ts` (netto ruimte per cel), `bouw.ts` (`TemplateResultaat` en bouwplan), `gereedschap.ts` (`pasToe`), en één bestand per module. |
| MK2 | **Basisdoos = bestaande rekenregels.** Basis "bak" rekent als O1 (bouwsteen bak; met `deksel` het deksel van O1). Basis "scharnier" rekent als O2 (bouwstenen bak en kast). Roep de bestaande bouwstenen aan; schrijf de formules niet opnieuw. |
| MK3 | **Gelijkheidstest.** Een modulair ontwerp zonder niveaus en zonder bakken geeft dezelfde kartonstuklijst, dezelfde bekledingsvlakken en dezelfde stappenlijst als O1 (basis bak) of O2 (basis scharnier) met dezelfde maten en dezelfde vakindeling. Dit is de sterkste test van fase 2. |
| MK4 | `pasToe(ontwerp, gereedschap, pad)` is een zuivere functie. Uitkomst: het nieuwe ontwerp, of `{ reden, remedie }` als tekstsleutels (MB2, AR10). Geen stille correctie. |
| MK5 | Module **steun**: strook van grijsbord, bekleed als een schot. Hoogte = de hoogte van het niveau eronder (MR2). Twee stuks aan de korte zijden, twee aan de lange zijden, of vier (MR13). Staan er steunen van twee niveaus aan dezelfde zijde: de hoge tegen de wand, de lage daarbinnen (MR12). Nieuwe soort onderdeel `steun`; samenvoeging "steunen plaatsen": verbinding lijm, na het binnen bekleden van de gastheer, vóór elke andere samenvoeging met die gastheer (zoals `schotten plaatsen`). De samenvoeging noemt de wand en de richting (L4 van het plan: niet raden uit het contact). |
| MK6 | Module **losse bak**: bouwsteen bak. Buitenmaat (bekleed) = netto cel − 2 × pasregel (MR4, 1,0). Bovenrand 1 onder de wandrand (MR5). Soort onderdeel `bak`; samenvoeging "bak passen": verbinding schuif. Gelijke bakken doen hun stappen samen (× n), zoals de bakken van de bakkentoren. Lussen: band in de stuklijst, stap zoals `lusje`. |
| MK7 | **Schuifbak:** een losse bak met de halve lengte van de cel, op steunen aan de lange zijden. |
| MK8 | De schotten in een bak volgen de bestaande regel `schottenPerSegment`: de gastheer volgt uit de geometrie. Controleer met een test dat een schot in een bak in een bak de juiste gastheer krijgt (het kleinste exemplaar dat het schot omvat). |
| MK9 | Pasregels (plan 5.4) komen in het materiaalprofiel als een nieuwe groep, met de waarden van besluit B4. Een bestand zonder deze velden gebruikt de standaard. |
| MK10 | Elke berekende maat is vrij te geven (besluit B15): niveauhoogte, randhoogte van het deksel, speling van een bak. Status `afgeleid` of `vastgezet`, zoals nu. |
| MK11 | Meldingen met remedie: bak te laag, vak te smal na een wijziging van een maat, twee vastgezette maten die samen niet passen (MR9). Elke invoer toetst de kaders van MD5 (besluit B13). |

### 3.3 Handleiding

| # | Regel |
| --- | --- |
| MH1 | Schrijf **eerst** de tests, rood: de matrix (MT2) en de beeldcontrole voor de nieuwe stappen. Bouw daarna de module. |
| MH2 | Nieuw in de recepten: het beeld "steun tegen de wand" (lijmvlak, richtlijnen, maat van de hoogte) en het beeld "bak op de steunen" (richtlijnen, speling). Alle andere stappen gebruiken bestaande recepten: bak bouwen, bak bekleden, schot bekleden, schotten plaatsen, deksel passen, bak op de kast. |
| MH3 | Geen opvulbeeld en geen reservebeeld voor een nieuwe stap. Een stap zonder recept is een harde fout (BC14). |
| MH4 | Elke naam in de PDF komt uit `nl.json` en `en.json`: "Bak 2 in vak 1", "Steunen in vak 1". Geen pad en geen id in de tekst (TS4). |
| MH5 | **Blinde lezer (AR11, AR14).** Na het bouwen van een nieuw recept: render de beelden als PNG. Geef ze zonder zin aan een aparte agent zonder context. De agent schrijft in één zin wat hij moet doen. Vergelijk met de zin van het beeld. Elk verschil in handeling, plaats of actiedeel is een fout. Het verslag staat in `docs/0.8.5/blinde-lezer.md`. |
| MH6 | Bekijk zelf van elk voorbeeld (3.5) de volledige PDF als beelden, vóór STOP 2. Noem in het statusbestand welke pagina's u bekeken hebt. |

### 3.4 Bediening

De mockup is de referentie voor vorm en gedrag (schermen 1, 2, 5 en 10). Bouw met de onderdelen van de Studio van 0.8.4.

| # | Regel |
| --- | --- |
| MU1 | Gereedschap, onder een scheidingslijn: **Niveau (N)** en **Bak (K)**. Vakken (W) en Gum (E) werken ook op een modulaire ruimte. Vrij boetseren (F) is grijs bij de template `modulair`, met de reden (besluit B8). |
| MU2 | Niveau: klik op een vak = nieuw niveau met steunen aan de korte zijden; slepen = de hoogte van het niveau eronder (één eigenaar, ME1). De drager kiest de gebruiker met chips in de optiezone en in Eigenschappen › Cel. |
| MU3 | Bak: klik op een cel = losse bak. Klik in een bak = een bak in de bak, binnen de kaders. |
| MU4 | **Geest vóór de klik (MB1):** pas het gereedschap toe op een kopie van het ontwerp en toon de blokken die anders zijn. **Weigering (MB2):** tooltip met reden en remedie; geen wijziging. **Vasthouden (MB3):** dubbelklik op het gereedschap; Esc = Kiezen. |
| MU5 | **Kiezen:** klik = de binnenste cel onder de muis; Alt + klik = de cel eromheen; nog een klik op dezelfde plaats = de cel eronder. De optiezone toont het pad; een klik op een deel van het pad kiest die cel. |
| MU6 | Eigenschappen: groep Basisdoos (soort, maten, schakelaar Deksel bij basis bak), groep Cel (netto maat met slot, hoogte, drager), groep Losse bak (lussen, schuifbak, speling met slot), groep Vakken (bestaand). Begrippen en iconen volgens `begrippen.ts`; elke nieuwe parameter krijgt een regel (BG9). |
| MU7 | Optiezone bij basis bak: knop **Deksel**, altijd zichtbaar. |
| MU8 | Vensters: **Opbouw** (de boom; klik kiest de cel) en **Bouwvolgorde** (de stappen van `handleidingStappen` met onderdeel en verbinding; alleen lezen). Schakelaars in rij 1 en in het menu Venster. |
| MU9 | Werkbalk: **Uit elkaar** (schuif). Elke losse bak stijgt langs zijn eigen baan; een bak in een bak stijgt mee met zijn ouder. Zelfde bron als Open en dicht (`standBij`). De schuif Doorsnede komt later. |
| MU10 | Maat op het model: de netto maat van de gekozen cel (lengte, breedte, hoogte), via `maatlijnen.ts`. |
| MU11 | **Controle tijdens het ontwerpen (AR9).** Na elke wijziging (400 ms rust) draait een web worker `maakBeeldmodel` en de beeldcontrole. De statusbalk toont "Handleiding: goed" of het aantal fouten; een klik kiest de cel. Meet eerst de rekentijd op het voorbeeld Naaidoos en schrijf hem in het statusbestand. Boven 2 s: reken alleen de onderdelen opnieuw die veranderd zijn, of toon "bezig". |
| MU12 | Hoofdmenu › Templates: derde groep **Modulair** met de kaarten Lege basisdoos, Naaidoos en Schrijfdoos. De kaarten gebruiken de bestaande kaartrenderer. |
| MU13 | Ongedaan maken werkt per handeling (bestaande `geschiedenis.ts`). |

### 3.5 Voorbeelden (ook de referenties van fase 2)

| Voorbeeld | Inhoud |
| --- | --- |
| Lege basisdoos | Bak 200 × 130 × 70, één vak. |
| Naaidoos | Scharnierdoos 240 × 150 × 100, 2 vakken; vak 1: niveau 1 van 48, niveau 2 met een losse bak met lussen. |
| Schrijfdoos | Scharnierdoos 280 × 120 × 70, één vak, schuifbak met 2 vakken op niveau 2. |
| Bak in bak (alleen test) | Naaidoos, met in de losse bak 2 rijen en in één vak een kleinere bak met 2 vakken. |

Na akkoord van de gebruiker bij STOP 2 komen deze vier in `tests/referenties/`.

---

## 4. Fase 3: magneetsluiting en Magneetdoos (spoor B)

| # | Regel |
| --- | --- |
| MM1 | `Sluiting` krijgt `soort?: "pen" \| "magneet" \| "geen"`. Zonder `soort`: het gedrag van 0.8.4 (`aantal: 0` = geen). |
| MM2 | `sluiting.magneet?: { vorm: "blok" \| "schijf", l, b, d, paar: "magneet" \| "staal", symmetrisch: boolean, plaatsen?: { x, y }[] }`. Standaard (besluiten B5, B12): blok 10 × 10 × 1,5, magneet + magneet, symmetrisch. |
| MM3 | **Plaats (MG2, MG12).** `x` = van de linkerrand van de voorwand, `y` = van de onderkant van de voorwand. Zonder `plaatsen`: automatisch, met de verdeling van S3 langs de lengte en het midden op (grootste maat ÷ 2 + 5) van de vrije rand van de voorklep. De tweede magneet van een paar volgt uit de eerste via de dichte stand. Er is één bron voor beide plaatsen. |
| MM4 | Grenzen (MG5, MG6): t − dikte magneet ≥ 0,5; midden ≥ grootste maat ÷ 2 + 5 van elke rand van zijn plaat; ≥ 40 tussen twee paren. Buiten een grens: melding met remedie. De regel "boven een opening" (MG12) bouwt u als functie met een lijst openingen; in 0.8.5 is die lijst leeg. |
| MM5 | **Inkeping in de plaat.** `Plaat` krijgt `inkepingen?: { x, y, l, b, diepte }[]` (niet door de plaat). De aftekentekening toont elke inkeping met haar maat vanaf de middenlijn van de plaat (MG9). De print 1:1 toont de omtrek. De kartonindeling verandert niet. Dit is het enige deel van AR12 in 0.8.5. |
| MM6 | De magneten staan in de stuklijst onder Hulpmiddelen ("4 magneten blok 10 × 10 × 1,5"). |
| MM7 | **Altijd verstopt (MG5a, MG8).** De magneet komt vóór het bekleden van zijn plaat: fase 2 van BV2, zoals het scharnier onder het papier. De 3D-weergave toont de magneten alleen met het gereedschap Sluiting of met "Scharnieren tonen". |
| MM8 | **Recept (MG10),** stap van de soort `sluiting`: (a) inkeping aftekenen, (b) insnijden en lagen wegpellen, (c) stip op de pool, (d) magneet vlak lijmen, (e) tweede magneet op de eerste en stip zetten, (f) tweede magneet lijmen, (g) dichtklappen en controleren. Eén handeling per beeld. Een loep waar de magneet kleiner is dan 8 mm op papier (BC7). |
| MM9 | **Template `magneetdoos`** (nieuwe template-id, kaart in de groep Dozen): de bak en de kast van O2, met een scharnierende voorklep K4 uit `bouwKast` (de bouwsteen kent K4 al). Invoer: `Li`, `Wi`, `Hi`. Afgeleid en vrij te geven: `uk`, `g`, de hoogte van K4. De voorklep opent eerst, daarna het deksel (volgorde in de scharnieren; ook op de templatekaart). |
| MM10 | Bediening: het bestaande gereedschap Sluiting (P) sleept een magneet over de voorwand, in x en y, stap 1 mm (Alt: 0,1), met symmetrie (zoals SG3–SG6). Eigenschappen › Sluiting: soort, magneet, paar, per paar "van links" en "hoogte", symmetrisch, knop Automatisch, de tussenlaag in mm (MG7, berekend). |
| MM11 | Het voorblad van de PDF krijgt één regel over veiligheid als het ontwerp magneten heeft (MG11). |
| MM12 | Tests eerst (rood): plaatsen en grenzen; paar ligt tegenover elkaar in de dichte stand (± 0,1); inkeping op de aftekentekening; stuklijst; de stap staat vóór de bekleedstap van zijn plaat; beeldcontrole; blinde lezer (MH5); referentie van de kaart Magneetdoos. |

---

## 5. Iconen

| # | Regel |
| --- | --- |
| IC1 | De goedgekeurde iconen staan als SVG in `img/icons/0.8.5/`: `niveau`, `volgorde`, `opbouw`, `magneet`, `bekleding`, `klep`, `inzet`. Zet in 0.8.5 in `img/icons/ui/` en in `iconen.ts`: `niveau`, `volgorde`, `opbouw`, `magneet` en `bekleding` (vervangt het oude icoon). `klep` en `inzet` wachten op hun functie. |
| IC2 | De vier goedgekeurde voorstellen (besluit B14) staan in `docs/ui-mockup-modulair/mod.js` (`NIEUW_IC`): `bak`, `greep`, `uit-elkaar`, `doorsnede`. Neem `bak` en `uit-elkaar` over in 0.8.5. |
| IC3 | Verander geen bestaand icoon behalve `bekleding`. |

---

## 6. Tests

| # | Test |
| --- | --- |
| MT1 | Referenties (stap A) gelijk na elke stap. Gelijkheidstest MK3. |
| MT2 | **Matrix modulair** (`composities.ts`): elke basisdoos × elke drager × vakindeling (1, 2, 2 × 2) × 2 maten × losse bak (geen, één, met vakken, bak in bak, schuifbak) × deksel aan en uit, plus 200 willekeurige reeksen van 8 gereedschap-stappen met een vaste seed. Per ontwerp: invarianten, `maakBeeldmodel`, alle beeldcontroles: 0 fouten. Klein deel in `npm test`, alles in `test:zwaar`. |
| MT3 | `pasToe`: elke weigering heeft een reden en een remedie met een tekstsleutel in beide talen. Een geweigerde stap verandert het ontwerp niet. |
| MT4 | `herindeel`: na elke bewerking van de vakindeling staat elke module in het juiste vak, of de gebruiker krijgt een melding. |
| MT5 | Bestand: een modulair ontwerp bewaren en openen geeft hetzelfde ontwerp. Een bestand van 0.8.4 opent zonder verschil (G2). |
| MT6 | Tests van fase 3 (MM12). |
| MT7 | Playwright, rooktest: hoofdmenu → Naaidoos → Niveau op vak 2 → Bak op de nieuwe cel → Bak in de bak → Ongedaan maken → Export → PDF. En: Magneetdoos → magneet slepen → Export → PDF. |
| MT8 | Het canvas schuift niet bij het openen van Opbouw of Bouwvolgorde (zoals T6 van 0.8.4). Geen kleur buiten de tokens (T7). |
| MT9 | Elke regel van H27 en H28 heeft een verwijzing in de code en een test (`tests/h27-modulair.test.ts`, `tests/h28-magneet.test.ts`). |

---

## 7. Werkplan

Begin elke stap met de tests (rood). Commit na elke groene stap.

| # | Stap | Resultaat |
| --- | --- | --- |
| A | Referenties (2, stap A). | Bestanden gecommit; test groen. |
| B | Bouwplan als data. | Referenties gelijk. |
| C | Invarianten. | Test groen of afwijkingen genoteerd. |
| D | Contract, register, matrix-helper, nullijn. | Cijfers in het statusbestand. |
| E | Concept H27 en H28. **STOP 1.** | Akkoord van de gebruiker. |
| F | Spoor A, kern: boom, cellen, basisdoos (MK1–MK4), gelijkheidstest. | MK3 groen. |
| G | Spoor A, modules: steun, losse bak, bak in bak, schuifbak, deksel, pasregels (MK5–MK11) met hun recepten (MH1–MH4). | MT2 klein deel groen. |
| H | Spoor B (parallel aan F en G): magneet en Magneetdoos (4). | MT6 groen. |
| I | Bediening (3.4), iconen (5), hoofdmenu. | MT7, MT8 groen. |
| J | Controle tijdens het ontwerpen (MU11). | Rekentijd gemeten. |
| K | Zware matrix, blinde lezer, eigen controle van de PDF's (MH5, MH6). **STOP 2: laat de gebruiker de app en vier PDF's zien** (Naaidoos, Schrijfdoos, Bak in bak, Magneetdoos). | 0 fouten; verslag. |
| L | Opruimen; nieuwe referenties; changelog; versie 0.8.5; alle tests. | Pull request. |

---

## 8. Inzet van agents

| # | Regel |
| --- | --- |
| AG1 | De hoofdsessie is de **integrator**. Hij doet de stappen A t/m E zelf, na elkaar. Hier werkt niemand parallel. |
| AG2 | Na STOP 1 mag de integrator subagents inzetten, elk in een eigen git worktree: één voor spoor A kern (F, G), één voor spoor B (H), en na F één voor de bediening (I). Elke opdracht noemt: de regels van dit bouwplan, de paragrafen van H27 of H28, de bestanden die de agent mag wijzigen, en de tests die groen moeten zijn. |
| AG3 | Gedeelde bestanden (`onderdelen.ts`, `handleiding.ts`, `ontwerp.ts`, `type.ts`, `nl.json`, `en.json`, `CHANGELOG.md`): alleen de integrator voegt samen. Een agent voegt alleen toe; hij sorteert en hernoemt niets. |
| AG4 | Een **test-agent** schrijft de rode tests van een stap uit dit bouwplan en het regeldocument, vóór de bouw. Hij ziet de implementatie niet. |
| AG5 | De **blinde lezer** (MH5) is altijd een aparte agent zonder context. |
| AG6 | De integrator draait na elke samenvoeging `npm test` en `npm run check`, en de referenties. Een rode test van een andere module is een reden om te stoppen, niet om de test aan te passen. |

---

## 9. Werkregels

| # | Regel |
| --- | --- |
| SP1 | Eigen branch `0.8.5-modulair` van `main`; bestaat hij, ga verder. Nooit naar `main` pushen. |
| SP2 | Commit en push na elke groene stap. Statusbestand `docs/status/0.8.5-modulair.md` na elke stap: stap, resultaat, tests, cijfers, open punten, volgende stap. |
| SP3 | Changelog tijdens het werk in `docs/changelog/0.8.5-modulair.md`. In stap L: versie **0.8.5** (`package.json`, `src-tauri/`) en de changelog als sectie in `CHANGELOG.md`. |
| SP4 | Taalsleutels alleen toevoegen. `nl.json` en `en.json` houden dezelfde sleutels. |
| SP5 | Geen nieuwe bibliotheek zonder reden in de changelog. |
| SP6 | Een regel is onduidelijk of botst met het regeldocument: vul hem niet zelf in. Noteer de vraag met een voorstel en ga door met een andere stap. Stop als geen andere stap mogelijk is. |
| SP7 | **Geen fout oplossen door een test te versoepelen, een drempel te verlagen of een beeld weg te laten.** |
| SP8 | Werk in kleine stappen. Een stop door een limiet mag geen werk kosten. |
| SP9 | Een bewering over een beeld in het statusbestand heeft een pad naar het PNG. Een bewering over een test heeft de uitvoer. Meld wat niet gelukt is. |
| SP10 | Einde: `git fetch`, `main` samenvoegen, `npm test`, `npm run check`, `npm run test:zwaar`. Groen: pull request "0.8.5: modulaire doos v1 en Magneetdoos". |

---

## 10. Opdracht voor Claude Code

```
Lees docs/Bound – bouwplan 0.8.5 modulaire dozen (fundament, modulair v1, magneetdoos).md helemaal.
Lees ook:
- CLAUDE.md
- docs/Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten.md
  (hoofdstukken 4, 5, 6, 7, 10, 11.1, 11.2 en 14)
- docs/Boxbuilder – analyse 0.7.1 waarom de handleidingen niet werken.md (hoofdstuk 5)
- docs/Boxbuilder – plan 0.8 handleidingen, één handeling per beeld.md (hoofdstukken 0, 11 en 12)
Open docs/ui-mockup-modulair/index.html in een browser (Playwright) en bedien de schermen 1, 2, 5, 6 en 10.
De mockup is een voorbeeld van het gedrag, geen bron van rekenregels (G8).
Lees src/boxbuilder/kern/onderdelen.ts, handleiding.ts, templates/ (type.ts, index.ts, o1, o2, o4),
bouwstenen/ (bak, kast, schotten, sluiting, vakindeling), instructie/ (stappen.ts, recept.ts, controle.ts)
en src/boxbuilder/ui/studio/.

Maak branch 0.8.5-modulair van main, of ga verder op die branch als hij bestaat.
Lees docs/status/0.8.5-modulair.md als dit bestand bestaat. Ga verder bij de eerste stap die niet klaar is.

Voer de stappen A t/m L uit (hoofdstuk 7), in die volgorde. Begin elke stap met de tests (rood).
Doe de stappen A t/m E zelf, na elkaar. Stop na stap E (STOP 1) en na stap K (STOP 2).
Na STOP 1 mag je subagents inzetten volgens hoofdstuk 8.

Regels:
- Volg G1–G8 (hoofdstuk 1) en SP1–SP10 (hoofdstuk 9).
- Commit de referenties van stap A vóór elke andere wijziging. Zij moeten gelijk blijven.
- Eén motor: geen tweede weg naar een tekening. Geen stap zonder recept. Geen opvulbeeld.
- Bouw alleen wat hoofdstuk 0 onder "In 0.8.5" noemt.
- docs/ is leidend. Een onduidelijke regel: melden en voorstellen, niet raden.
- Versoepel geen test. Meld wat niet gelukt is.
- Versie 0.8.5 pas in stap L.
- Geef bij elke stop: de stappen die klaar zijn, de cijfers van de tests, de paden naar de PDF's
  en de beelden, de open vragen met een voorstel, en bij het einde de link naar het pull request.
```

---

## Bijlage: van mockup naar app

| Mockup | App |
| --- | --- |
| `cellen.js` `indeling`, `bouw` | `kern/modulair/cellen.ts`, `bouw.ts`, met de bestaande bouwstenen |
| `cellen.js` `pasToe` | `kern/modulair/gereedschap.ts` |
| Voorbeelden `leeg`, `naaidoos`, `schrijf`, `nest` | 3.5 |
| Geest, weigering, vasthouden, kiezen (`mod.js`) | MU4, MU5 |
| Vensters Opbouw en Bouwvolgorde | MU8 (Bouwvolgorde leest `handleidingStappen`, niet een eigen lijst) |
| Statusbalk "Handleiding: goed" | MU11 (de echte beeldcontrole, in een worker) |
| Scherm 6, magneten slepen | MM10 (met het bestaande gereedschap Sluiting) |
| Scherm 9, exportpagina's | Niet overnemen. De app gebruikt de stapblad-motor. |
| Schermen 3, 4, 7, 8 | Later (0.8.6, 0.8.7, 0.9) |
