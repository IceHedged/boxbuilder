# Groep M: de punten die een beeld, een zin of een botsing raken

**Datum:** 25 december 2026.
**Stap B van ronde 0.9.6 (versie 0.9.7).**

Dit rapport is ruwe data voor STOP 1. Het beschrijft per punt van groep M (plan 0.9.7, hoofdstuk 6) en voor HZ4 wat de code nu doet, welke regel geldt, hoe het te herstellen is, en wat het herstel raakt. Er is alleen gelezen: geen test, geen build, geen code gedraaid (er loopt een snelheidsmeting). **Niet nagegaan:** alle aantallen in de matrix zijn schattingen op de naam van het ontwerp en op de code die het ontwerp maakt; geen enkel beeld is opnieuw gemaakt of bekeken; welke van de 19 oude kaarten een fout echt laten zien, is afgeleid uit de code van de template en niet gemeten. Waar dat geldt, staat "schatting" of "niet nagegaan".

Vaste grens: maten en stuklijsten van oude bestanden veranderen niet. Geen controle minder, geen grens ruimer (G16, G23).

---

## 0. Wat vooraf opvalt

1. **O-095-5 is hersteld.** De tabel "Open" van 0.9.6 zegt nog "open" (`docs/status/0.9.6-vormen.md:268`). De code heeft het herstel (V490). Zie punt 10.
2. **O-091-1 is half weg.** `BEKEND_091` noemt twee ontwerpen. In `tests/referenties/matrix-088.json` heeft alleen `modulair-svg-010@standaard` nog BC39 (3 keer, regel 1425). `modulair-svg-009@standaard` heeft er 0 (regel 1424). Zie punt 14.
3. **O-095-7 en `mat-034` van O-092-4 zijn dezelfde fout.** Eén herstel kan beide sluiten. Zie punt 11.
4. **De uitleg van een stap staat nergens in beeld.** Het statusbestand zegt "staat in de app". Ik vond in `src/boxbuilder/ui`, `teken` en `pdf` geen plaats die het veld `uitleg` van een stap toont. Zie punt 4.
5. **`lusPlat` is 0,3 dik, de regel zegt 0,6.** `src/boxbuilder/drie-d/lus.ts:8` tegenover MR20 ("dikte 0,6, binnen MS3"). Zie punt 8.
6. **D-5 is veel groter dan B-5.** B-5 raakt de stap met de lussen. D-5 raakt het lijmbeeld van elk dek of elke tussenbodem op steunen: dat zit in bijna elk modulair ontwerp. Zie punt 9.
7. **De matrix heeft geen oude kaarten.** Alle 1685 regels zijn `modulair-…` (1673) of `magneetdoos…` (12). De 19 oude kaarten staan in de losse referenties en in `nullijn.json`. (Nagekeken: de matrix telt alleen BC2b (1685 regels), BC3x (1220), BC41 (9), BC3 (2: `mat-034`, `mat-007`) en BC39 (1: `svg-010`); geen enkele INV-code en geen BC31. `tests/referenties/` heeft 22 bestanden die niet `modulair-…` of de matrix zijn, de Magneetdoos meegeteld; welke 19 het plan bedoelt, is niet nagegaan.)

---

## 1. O-096-32: de zin van de oude Bakkentoren bij schotten in een bak

- **(a) Nu.** In de stap "Schotten in bak 2 plaatsen" staat de zin "Lijm bak 2 in helft B". De oorzaak: een samenvoeging met blokken van een laag gaat altijd naar `lagenVerlijmen` (`src/boxbuilder/kern/instructie/samenvoegen.ts:168`). De uitzondering voor schotten geldt alleen voor de basis toren: `schotInBak = inLagen(c.o) && … soort === "schotten"` (`samenvoegen.ts:167`). `inLagen` is alleen waar voor `template === "modulair"` (`src/boxbuilder/kern/modulair/romp-los.ts:25-27`).
- **(b) Regel.** TO3 (regeldocument, regel 3746): "Niet gelijk: de beelden en de zinnen van de handleiding … (de toren is `herzien`, de Bakkentoren niet tot ronde 0.9.6). De kaart Bakkentoren verandert niet (G22)." TS2 (regel 2334): "De zin komt uit de handeling".
- **(c) Herstel.** (1) Met OZ1 wordt een nieuw ontwerp van de Bakkentoren modulair: dan geldt het herstel van de toren vanzelf. (2) Voor een oud bestand dat de oude template houdt (EK4): de voorwaarde op `samenvoegen.ts:167` ook waar maken voor de template `bakkentoren` (bijvoorbeeld op `c.r.lagen`). "Gewoon aan" voor een doos met één romp speelt hier niet: alleen een toren heeft lagen.
- **(d) Verandert.** Een zin en het beeld van die ene stap (schotten in de bak in plaats van de bak in de helft). Geen maat, geen pagina.
- **(e) Raakt.** Oude kaarten: de Bakkentoren en D5, alleen met schotten in een bak (`bakkentoren-3-lagen-bak1-sier2.json` mogelijk; niet nagegaan). Matrix: 0 (schatting; er is geen regel met de template bakkentoren).
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) Herstel ook in de oude template, voor bestanden die haar houden. (b) Alleen via het omzetten; een bestand in de vrije modus houdt de oude zin.
- **(i) Werk.** Klein.

## 2. O-096-45: strook linnen zichtbaar boven het papier

- **(a) Nu.** De strook linnen blijft in elk beeld als blok bovenop liggen, ook als de plaat daarna bekleed is. Het herstel bestaat: `linnenOnderPapier` (`src/boxbuilder/kern/instructie/stappen.ts:143-161`). Het staat alleen aan voor de ladetoren: `r.modulair?.ladetoren ? linnenOnderPapier(alleHeel, voor) : alleHeel` (`stappen.ts:228`).
- **(b) Regel.** N49 (regel 973): "… komen de stroken van linnen op het kale karton, als de skeletten klaar zijn …, vóór het buiten bekleden van beide delen." KP6 (regel 2972): "Het linnen ligt dus onder het papier van de onderzijde (zoals N49)."
- **(c) Herstel.** De functie is algemeen geschreven (zij kijkt per strook of het zijvlak van haar plaat al bekleed is). (1) De voorwaarde op `stappen.ts:228` weghalen: aan voor elke doos. (2) Alleen aan voor modulaire dozen en voor kaarten in `HERZIEN`. Kan het "gewoon aan"? Waarschijnlijk wel; niet nagegaan of BC3x of BC10 dan iets melden bij een strook die helemaal onder papier ligt (de functie maakt er een punt in de plaat van, `stappen.ts:159-160`).
- **(d) Verandert.** Beelden: de strook verdwijnt onder het papier, alleen de spleet blijft te zien. Geen zin, geen pagina, geen maat.
- **(e) Raakt.** Oude kaarten met een linnen scharnier onder het papier: D2, D3, D4 (N49 noemt ze), D7, O2, O3, O3a, O4, de Bakkentoren, Chitsu en de Magneetdoos (`templates/magneetdoos.ts`; toegevoegd bij het nakijken) hebben `scharnieren` of `linnenScharnieren` in hun template; welke de fout echt tonen is niet nagegaan. De stroken van de oude kaarten komen uit `src/boxbuilder/kern/scharnieren.ts:139`, `:175` en `:214` met de groep `scharnier-buiten` of `scharnier-binnen` en `volgt` = de plaat: `linnenOnderPapier` (die op `groep.startsWith("scharnier-")` en `volgt` kijkt, `stappen.ts:146`) pakt ze dus ook. Modulaire referenties: `modulair-luikjes`, `modulair-dekDeurWand`, en mogelijk elke kaart met de basis scharnier of magneet. Matrix (schatting): ten minste 66 regels op de naam aan het begin (geteld: deur 10, klep 8, ddw 42, luikjes 3, dekDeurWand 3; "deur" en "klep" ergens in de naam: 11 en 10); geldt het ook voor het scharnier van de basis scharnier en magneet (geteld op naam: scharnier 90, magneet 90, sl 72, mg 71, mm 42, mt12 71, en een deel van reeks en reeks086, elk 200), dan 600 of meer. Tel dit vóór het besluit.
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) Aan voor elke doos, in C1, na een telling. (b) Alleen modulair en `HERZIEN`; een kaart buiten de lijst houdt het oude beeld.
- **(i) Werk.** Klein in code; middel door het aantal referenties.

## 3. O-096-46: binnenvel DD van de Bakkentoren met dak op zijn kop

- **(a) Nu.** Het binnenvel van de driehoek DD ligt in het beeld met de lijmkant van het karton af, en de helft staat op haar kop. Het herstel (V620, V622) geldt alleen voor de basis toren: `soort === "polygoon" && inLagen(c.o)` op twee plaatsen (`src/boxbuilder/kern/instructie/bekleden/index.ts:594` en `:602`).
- **(b) Regel.** BR4 (regel 2249): "Het eerste beeld van een bekleedstap is het echte vel (de uitslag …), plat op de tafel". HL8a (regel 1094): "van gelijke polygoondelen is elk tweede het spiegelbeeld … Een vel van het andere exemplaar … staat in de handleiding op dat exemplaar".
- **(c) Herstel.** (1) Via OZ1: een modulaire Bakkentoren heeft het herstel al. (2) Voor de oude template: de voorwaarde op `index.ts:594` en `:602` ook waar maken voor de template `bakkentoren`. Voor een doos met één romp speelt het niet (alleen een toren heeft DD).
- **(d) Verandert.** Alleen beelden van "helft binnen bekleden" (en buiten, bij de scharnierhoek voor). De vellen kloppen al.
- **(e) Raakt.** Oude kaarten: de Bakkentoren met dak (`bakkentoren.json`, `bakkentoren-3-lagen-bak1-sier2.json`; of zij een dak hebben is niet nagegaan). D5 heeft een deksel, geen dak. Matrix: 0 (schatting).
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) Ook in de oude template. (b) Alleen via het omzetten.
- **(i) Werk.** Klein.

## 4. O-096-48: de uitleg van een stap staat niet in de PDF

- **(a) Nu.** Elke stap heeft een veld `uitleg` (`src/boxbuilder/kern/handleiding.ts:64`), met 144 sleutels `huitleg.*`, `samen.*.uitleg` en `tstap.*.uitleg` in `src/i18n/nl.json` (nageteld: 144 als de sleutel precies op `.uitleg` eindigt; met de varianten zoals `.uitlegBoven` en `.uitleg.bodem` zijn het er 174: huitleg 59, samen 76, tstap 39; daarnaast 11 oude sleutels `stap.N.uitleg`). De kop van het stapblad tekent alleen het nummer, de kop en "Onderdeel: …" (`src/boxbuilder/teken/stapblad.ts:116-130`). De bouwvolgorde in de app toont ook alleen de kop (`src/boxbuilder/ui/studio/Bouwvolgorde.svelte:30`). De enige lezer van `uitleg` is één noodbeeld dat de uitleg als zin gebruikt (`src/boxbuilder/kern/instructie/stappen.ts:531`). **De uitleg staat dus ook niet in de app**, voor zover ik kon vinden. Nagekeken met een eigen zoekweg (elk gebruik van het woord `uitleg` in `src/boxbuilder`, `src/gedeeld` en `src/koppeling`): bevestigd. Het veld wordt gevuld (`handleiding.ts:505` … `:913`, `modules.ts`, `onderdelen.ts`) en alleen gelezen op `stappen.ts:531` en in de lijst van sleutels `kern/modulair/contract.ts:133`. De code zegt het zelf: "(de uitleg van een stap staat niet op de pagina)" (`samenvoegen.ts:752`). Let op twee dingen: (1) de keuze "uitleg" in het exportscherm (`ui/export/ExportScherm.svelte:56`, `pdf/handleiding.ts:35-38` en `:392`) is de legenda "uitleg tekeningen", niet de uitleg van een stap; (2) de proef telt een beeld waarvan de zin een `huitleg.`-sleutel is als fout "reserve" (`kern/instructie/proef.ts:93`): de uitleg mag dus niet als zin onder een beeld komen.
- **(b) Regel.** TS1 (regel 2333): "Eén zin per beeld, gebiedende wijs, werkwoord eerst, ten hoogste 15 woorden." Er is geen regel gevonden die zegt waar de uitleg hoort te staan; niet nagegaan of een ouder plan (0.6, 0.8) dat wel zegt. LY1 (de kop van het stapblad) noemt de uitleg niet.
- **(c) Herstel.** (1) De uitleg als kleine tekst onder de kop van het stapblad, ten hoogste 3 regels; de kop is nu 22 mm hoog (`stapblad.ts:23`), dus de beelden schuiven naar beneden. (2) Geen uitleg in de PDF, maar elke maat die alleen in de uitleg staat, naar de zin onder het beeld brengen (zo is het in de ladetoren gedaan, V623 (9)); de uitleg vervalt dan als bron. (3) Een blok "Uitleg" per stap op een eigen regel onder de beelden.
- **(d) Verandert.** Bij (1) en (3): elke pagina met een stap, en mogelijk het aantal pagina's (minder ruimte per blad). Bij (2): alleen de zinnen van de stappen waar een maat ontbreekt (onder meer de stopstrook van "Lade passen", LC5). TS1 (15 woorden) kan dan knellen.
- **(e) Raakt.** (1): elke PDF van elke kaart, oud en modulair. De matrixhash is de hash van het beeldmodel plus de hash van de lijst fouten en de telling (`tests/helpers/composities.ts:1763-1777`); tekent het stapblad de uitleg rechtstreeks uit de stap, dan verandert geen matrixregel (schatting: 0), wel de snapshots van pagina's en teksten. (2): alleen ontwerpen met die stappen; schatting 50 tot 200 matrixregels (lades).
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee. Wel een nieuw vak op het stapblad bij (1) of (3): dat is opmaak, geen teken, maar laat het bij STOP 1 zien.
- **(h) Keuze.** (a) Variant (1): de uitleg onder de kop, klein, ten hoogste 3 regels; meer pagina's is toegestaan. (b) Variant (2): geen uitleg in de PDF; alleen ontbrekende maten naar de zinnen.
- **(i) Werk.** Middel (1) of groot (2: 144 teksten nalopen).

## 5. O-096-49: "× n" bij de halve maan

- **(a) Nu.** Bij meer gelijke lades met een halve maan krijgen de beelden "papier in de boog insnijden" en "flappen omvouwen" geen "× n". De code: `const n = c.o.modulair?.losVan !== undefined ? (c.stap.herhaling ?? 1) : 1;` (`src/boxbuilder/kern/instructie/opening.ts:294`), met het commentaar "Een doos met één romp heeft hier geen teken (G22, O-096-49)" (`opening.ts:292-293`).
- **(b) Regel.** HL8 (regeldocument, regel 1834; opgezocht bij het nakijken): "**Herhaalde bouwstenen** (n lades, n bakken): de stappen één keer, met "× n" en een tabel met de verschillen." De kop van het stapblad zet "(× n)" achter de titel (`src/boxbuilder/teken/stapblad.ts:121`).
- **(c) Herstel.** De voorwaarde `losVan !== undefined` weghalen: `n = c.stap.herhaling ?? 1`. Dat is "gewoon aan".
- **(d) Verandert.** Twee beelden per zo'n stap krijgen het bestaande teken "× n". Geen zin, geen pagina.
- **(e) Raakt.** Oude kaarten: geen (geen oude template heeft een halve maan; `halveMaan` komt in `src/boxbuilder/kern/templates/` niet voor). Modulair: alleen een doos met twee of meer gelijke lades met een halve maan. Matrix (schatting): minder dan 20.
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee (het teken "herhaal" bestaat).
- **(h) Keuze.** (a) Aan voor elke doos. (b) Zo laten; de kop noemt het aantal al.
- **(i) Werk.** Klein.

## 6. O-096-51: "Nodig" bij het lusje

- **(a) Nu.** "Nodig" noemt bij de stap met het lusje alleen lijm en gewicht. Het band en het mes komen er alleen bij als de lade een eigen maat voor het lusje heeft: `lusjeKort = … find((l) => l.lusje && …)?.lusje` (`src/boxbuilder/kern/instructie/stappen.ts:726-730`). Dat veld `lusje` bestaat alleen bij het korte lusje van de ladetoren (`src/boxbuilder/kern/modulair/module/lade.ts:273`). De tekst: "Linnen band {maat} (lusje), één per lade" (`src/i18n/nl.json:3803`).
- **(b) Regel.** BV3 (regel 1918): "**Lusje van een lade:** gleuf (6 + 1) in de voorwand van het skelet (stap 1) → buiten bekleden, papier bij de gleuf insnijden en naar binnen vouwen → lusje door de gleuf, uiteinden 15 binnen verlijmd → binnen bekleden (het papier dekt de uiteinden)."
- **(c) Herstel.** Bij elke stap van de soort "lusje" het band (met de vaste maat van LT5: 80 × de breedte) en het mes in "Nodig" zetten; bij de ladetoren de eigen lengte. "Gewoon aan": ja, met één voorbehoud (toegevoegd bij het nakijken): ook de stap "lussen" van een losse bak heeft de soort "lusje" (`src/boxbuilder/kern/handleiding.ts:885`), naast het lusje van de lade (`handleiding.ts:878`) en van de frontplaat (`handleiding.ts:589`). De tekst `hulp.lusje` zegt "één per lade" (`nl.json:3803`): voor de lussen van een bak is een eigen tekst nodig, of de voorwaarde moet op de kop `hkop.lusje` kijken. Let op: antwoord 9a (O-096-44) maakt de snede 7; de maat in "Nodig" moet dezelfde bron gebruiken.
- **(d) Verandert.** Twee regels in "Nodig" van die stap. Geen beeld van het werkstuk, geen pagina (tenzij de kolom Nodig overloopt: niet nagegaan).
- **(e) Raakt.** Oude kaarten: O5 Ladekast (lades met een lusje; de stap komt uit de algemene code voor elk onderdeel van de soort "lade", `handleiding.ts:874-878`, dus waarschijnlijk ook bij O5; niet bevestigd met een beeld). Modulair: elke lade met de standaardgreep (`greep ?? "lusje"`, `src/boxbuilder/kern/modulair/bediening.ts:294`): de referenties sieradendoos, ladedoos, ladekastje, magneetLade en andere. Matrix (schatting): 150 tot 300 (lade 60, lv 47, een deel van mat, reeks en vorm).
- **(f) Maat of stuklijst.** Nee: de stuklijst noemt het band al (niet nagegaan per template).
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) Aan voor elke doos, samen met O-096-44. (b) Zo laten.
- **(i) Werk.** Klein.

## 7. O-096-56: grijze randen van een front met een halve maan

- **(a) Nu.** In 3D en in "Klaar" zijn de randen en de boog van zo'n front grijs. Het herstel `maanRanden` bestaat (`src/boxbuilder/kern/modulair/maanrand.ts:18-28`), maar staat alleen aan voor de ladetoren: `metMaanRanden` geeft alleen waar bij `BASIS[basis].rompen === "twee"` (`maanrand.ts:12-15`). Gebruikt in de handleiding (`src/boxbuilder/kern/instructie/werkstuk.ts:140`) en in 3D (`src/boxbuilder/ui/studio/Studio.svelte:291-292`).
- **(b) Regel.** BK4 (genoemd in `maanrand.ts:1`: het buitenvel slaat 15 om; de tekst van BK4 is niet letterlijk opgezocht). WS4 (regel 2166): "**Voorblad en Klaar** tonen de staat na de laatste stap: alle papier en linnen in kleur (dicht en open)."
- **(c) Herstel.** `metMaanRanden` waar maken voor elke modulaire doos. "Gewoon aan": ja, de functie kijkt alleen naar vlakken met `deel: "randen"` op een prisma.
- **(d) Verandert.** De kleur van de randen in 3D, in "Klaar", op het voorblad en in elk beeld na het bekleden van de lade. Geen zin, geen maat.
- **(e) Raakt.** Oude kaarten: geen. Modulair: elke lade met een halve maan. Matrix (schatting): 10 tot 40 (op naam "maan" 6; verder in mat en reeks).
- **(f) Maat of stuklijst.** Nee.
- **Toegevoegd bij het nakijken.** De test `tests/h27-096-scharnier-dekking.test.ts:118` legt vast dat "een gewone doos haar beeld houdt (G22, O-096-56)" en moet mee omkeren. Op naam hebben 6 matrixregels "maan" (geteld).
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) Aan voor elke modulaire doos. (b) Zo laten.
- **(i) Werk.** Klein.

## 8. O-096-38 met V37: de lussen omgevouwen in het beeld "dicht" (HZ4)

- **(a) Nu.** Een lus van een losse bak is in de kern één staand blok, 25 boven de rand (`src/boxbuilder/kern/modulair/module/bak.ts:88-105`). In "Deksel passen", in "Klaar: de doos dicht" en op het voorblad steekt het door het deksel of de klep. Een test legt dat nu zelfs vast: "0.8.5: de lus steekt door de klep" (`tests/h27-achterstand-086.test.ts:276`). In 3D ligt de lus plat: `lusPlat` (`src/boxbuilder/drie-d/lus.ts:14-35`), gekozen in `zetLussen` (`src/boxbuilder/drie-d/weergave.ts:666-671`). Alleen de basis toren heeft iets in de kern: `torenDicht` schuift de lus haar eigen lengte naar beneden (`src/boxbuilder/kern/modulair/romp-los.ts:34-37`); dat is verbergen, niet omvouwen.
- **(b) Regel.** MR20 (regel 2758): "de lus steekt 25 boven de rand uit en ligt plat naar binnen als de doos dicht is. … onder een dekseltje of klep liggen zij plat over de rand (dikte 0,6, binnen MS3)." V37 (27.19, regel 3046): "De lussen in het beeld "doos dicht" van de handleiding liggen nog niet plat (alleen in 3D, stap B6); dat komt in 0.9 met O5, niet in 0.8.6 (G1)". Antwoord 10a bij STOP 2: "Omgevouwen tekenen, in versie 0.9.7".
- **(c) Wat is nodig om `lusPlat` in de kern te gebruiken.** De functie is zuiver rekenwerk: zij importeert alleen `LUS` uit `kern/modulair/modules` en de typen `Blok3D` en `Vec3` uit `kern/ruimte` (`lus.ts:4-5`), geen Three.js. Dus:
  1. Het bestand verplaatsen naar de kern (bijvoorbeeld `src/boxbuilder/kern/modulair/lus.ts`); de import in `weergave.ts:9` en in `tests/h27-achterstand-086.test.ts:24` aanpassen.
  2. Een functie "dicht" in de kern die in een lijst blokken elke lus (`groep === GROEP_LUS`, met `volgt` = haar wand) vervangt door de twee blokken van `lusPlat`. Zij komt op de plaats van `torenDicht`, of ernaast.
  3. Die functie aanroepen op de drie plaatsen waar de doos dicht getekend wordt (zie hieronder).
  4. De ids worden `lus.<wand>:vast` en `lus.<wand>:plat` (`lus.ts:32-33`). Nagaan wat op het id of op `code === "lus"` zoekt: `werkstuk.ts:71`, `soorten.ts:35`, `samenvoegen.ts:786`, en de materiaalstaat per blok (WS1). Niet nagegaan of de staat een blok met een nieuw id kleurt.
  5. De dikte: `lus.ts:8` zegt 0,3; MR20 zegt 0,6 (dubbel band). Bij STOP 1 beslissen; met 0,6 opnieuw nagaan dat het platte deel binnen MS3 (1,0) blijft. Nagekeken: ook de staande lus in de kern is 0,3 dik (`bak.ts:99-100`), en de test eist `p.max[1] <= wand.max[1] + 0,3` (`tests/h27-achterstand-086.test.ts:281`). Met 0,6 moet die grens naar 0,6: dat is een grens in een test die ruimer wordt (G16, G23), al volgt zij dan MR20. Dat vraagt een uitdrukkelijk akkoord bij STOP 1.
  6. De test op `h27-achterstand-086.test.ts:276` ("steekt door de klep") verandert alleen als `standVan` zelf de lussen plat legt. Wordt de functie "dicht" in de recepten aangeroepen, na `standVan` (zoals `torenDicht` nu), dan blijft deze test zoals zij is. (Verbeterd bij het nakijken: het rapport zei dat de test zeker omkeert.)
  7. Toegevoegd bij het nakijken: wie op het id of de code van een lus rekent. `kern/modulair/soorten.ts:35` en `:43` halen de wand uit het id met `b.id.slice("lus.".length)`: met `:vast` of `:plat` erachter klopt dat niet meer. `kern/instructie/overig.ts:264`, `:280` en `:471-472` kiezen op `code === "lus"` en `id.startsWith(…)` (de lus van pen en lus heeft dezelfde code). `kern/handleiding.ts:881` zoekt de lussen op de groep. De tests van `torenDicht` staan in `tests/h27-096-handleiding.test.ts:162` en `:178`.
- **Welke beelden veranderen.**
  - "Klaar: de doos dicht": `klaar` (`src/boxbuilder/kern/instructie/overig.ts:180`).
  - "Deksel passen" (en elke andere samenvoeging die de doos dicht toont): `src/boxbuilder/kern/instructie/samenvoegen.ts:149-151`; nu alleen voor de toren.
  - Het voorblad van de PDF, het beeld "dicht": `src/boxbuilder/pdf/handleiding.ts:359`.
  - Mogelijk "sluiting proeven" bij een basis met een klep (`overig.ts:251`, `heelDicht`); niet nagegaan.
  - **Gemist in het rapport, toegevoegd bij het nakijken:** de locator rechtsboven op elk stapblad tekent het hele werkstuk dicht, met `standVan(r, 0, werkstukBlokken(r))` (`src/boxbuilder/pdf/handleiding08.ts:17-19`): ook daar steken de lussen door het deksel, op elke pagina. Of de locator in de matrixhash zit, is niet nagegaan.
  - **Ook gemist:** elke samenvoeging begint met de stand "dicht" (`samenvoegen.ts:115`), gefilterd op wat al bestaat. Elke samenvoeging ná de stap van de lussen waarin de klep of het deksel al te zien is, toont de lus dus ook staand. Andere plaatsen met de dichte stand: `sier.ts:52` (etiketvak), `sier.ts:179` (voetjes), `magneet.ts:500`, `overig.ts:465`, en de stand voor de controles (`controle.ts:1087`). Welke daarvan echt een lus onder een deksel tonen: niet nagegaan.
  - "Klaar, open" verandert niet: daar staan de lussen.
  - De basis toren: kiest de gebruiker ook daar omgevouwen in plaats van naar beneden geschoven, dan veranderen de referenties van de toren ook.
- **(d) Verandert.** Beelden. Geen zin (de zin "Elke lus steekt 25 mm boven de rand uit" blijft bij de stap van de lussen), geen maat, geen pagina. Mogelijk verdwijnen meldingen BC3x in die beelden; de nullijn mag dan dalen.
- **(e) Raakt.** Oude kaarten: geen (een lus van band bestaat alleen in de modulaire doos, `bak.ts:103`). Modulaire referenties: de Naaidoos, de Sieradendoos en de Sieradendoos met vanger (`src/boxbuilder/kern/modulair/voorbeeld-bomen.ts:61`, `:95`, `:208`); V37 noemde "3 referenties". Matrix (schatting): 162 regels in de basismatrix (3 bases met deksel of klep × 3 dragers × 3 vakindelingen × 3 soorten bak met lussen × 2 maten; een nieuwe bak krijgt lussen als er geen vast dek is, `src/boxbuilder/kern/modulair/gereedschap.ts:894`), plus reeksen en ddw: samen 180 tot 260.
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee. De omgevouwen lus is een deel van het werkstuk, geen teken.
- **(h) Keuze.** (a) Omgevouwen met `lusPlat` in alle beelden "dicht", dikte 0,6 volgens MR20, ook in de basis toren. (b) Omgevouwen in de gewone doos; de toren houdt `torenDicht`; dikte 0,3 zoals 3D nu.
- **(i) Werk.** Middel.

## 9. B-5 en D-5: lijm niet als arcering te zien

- **(a) Nu.** B-5 (`docs/0.8.6/blinde-lezer.md:36`): "Lus 1 (11a, 13a): Lijmsymbool, maar de lijm op de wand is in het beeld niet als arcering te zien (de lus bedekt haar)." Het lijmbeeld van een lus zet de arcering op de wand onder de uiteinden (`a.lijm = contact.map(…)`, `src/boxbuilder/kern/instructie/modulair.ts:566`), maar de lus is in hetzelfde beeld het actiedeel en ligt er al op (`modulair.ts:556`). D-5 (`blinde-lezer.md:61`): "16a: Lijm alleen als oranje omtrek op de bovenkant van de steunen, zonder arcering (het vlak is smal en ligt plat)."
- **(b) Regel.** N40 (genoemd in `src/boxbuilder/kern/instructie/handeling.ts:74` en `:376`: "lijm op de kant naar de kijker (arcering)"; de tekst in het regeldocument is niet letterlijk opgezocht). HZ4 (bouwplan 0.9, regel 329): "**B-5** van de blinde lezer van 0.8.6 wordt hersteld of gesloten met een reden." D-5 staat niet in HZ4, en ook niet in groep M van het plan 0.9.7 (`docs/Bound – plan 0.9.7 laatste ronde, samenvoegen en release.md:149`); B-5 staat daar alleen via HZ4 (regel 167). N40 letterlijk (regeldocument, regel 963): "**Arcering = lijm.** Een lijmvlak heeft een vaste arcering. Dit geldt voor papier, linnen en karton."
- **(c) Herstel.** B-5: (1) de lus in het lijmbeeld opgetild tekenen, aan het begin van haar pijl, zodat de arcering op de wand vrij ligt; (2) een loep op de plaats van de lijm, met de lus als omtrek (de loep bestaat: SH3, `handeling.ts:315`, met `loepPunten` voor "de lijm in de plaat", `handeling.ts:459-460`). D-5: een loep op de bovenkant van één steun met de arcering, "× n" ernaast (`loepAantal`, `handeling.ts:465-466`).
- **(d) Verandert.** Beelden. Geen zin, geen maat. Een loep kan een label verschuiven (BC39): per recept nameten.
- **(e) Raakt.** B-5: elk ontwerp met lussen. Matrix (schatting): 230 tot 300 (216 in de basismatrix: ook de basis bak zonder deksel). D-5: elk ontwerp met een dek of tussenbodem op steunen: de hele basismatrix (360) en de meeste andere groepen; schatting 1000 of meer van de 1685. Oude kaarten: geen (beide zijn beelden van een modulaire doos; het bouwplan noemt B-5 ten onrechte "van de oude kaarten", `docs/Bound – bouwplan 0.9 (bewaarde functies in zeven rondes).md:53`).
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee, als de bestaande loep en de bestaande arcering gebruikt worden. Een lus "als omtrek" (geest) is ook een bestaande tekenwijze; niet nagegaan of een actiedeel als geest mag.
- **(h) Keuze.** (a) B-5 herstellen met variant (1) (de lus opgetild; geen loep nodig); D-5 sluiten met de reden "het lijmsymbool en de oranje omtrek staan er; een loep op elk dek raakt meer dan 1000 matrixregels" en naar groep T of L zetten. (b) Beide herstellen met een loep.
- **(i) Werk.** B-5 klein tot middel; D-5 groot door het aantal referenties.

## 10. O-095-5: het binnenkruis bij een vierkante bodem (controle)

- **(a) Nu.** Hersteld. De overdracht heeft gelijk. De code: `opWanden` voor het binnenvel van de bak bij een LK-groep (`src/boxbuilder/kern/instructie/bekleden/index.ts:573-578`) en de keuze van de stand waarbij elk wandpaneel langs een wand omhoog gaat (`src/boxbuilder/kern/bekleding/vouwreeks.ts:931-940`). Het statusbestand van 0.9.5 zegt "opgelost in stap G (V490)" (`docs/status/0.9.5-lades.md:419` en `:225`). De matrix heeft de zeven ontwerpen `modulair-lade-vierkant-*` en geen van hen heeft BC19 in de telling.
- **(b) Regel.** V490 (27.30): "Ook het binnenvel van de bak herstellen, alleen voor een LK-groep (uitbreiding van V474)".
- **(c) tot (i).** Geen werk aan de code. Alleen de rij in de tabel "Open" op "opgelost (V490)" zetten (`docs/status/0.9.6-vormen.md:268` zegt nog "open"). Niet gedraaid: of de test van V490 groen is.
- **(h) Keuze.** (a) Sluiten als "al hersteld (V490)". (b) Geen.

## 11. O-095-7: een los deksel in de baan van een lade rechts

- **(a) Nu.** Bij "klaar, open" ligt het losse deksel rechts naast de bak. De afstand houdt alleen rekening met een lade met de nieuwe keuzes van 0.9.5: `.filter((l) => l.vrijVanDeksel && l.richting[0] > 0.5)` (`src/boxbuilder/kern/stand.ts:262-265`), met het commentaar "Zonder zo'n lade: zoals vroeger (G22, V455)" (`stand.ts:261`). Een oude lade naar rechts schuift 60 % uit, in het deksel. `BEKEND_092` heeft precies dit: "mat-034 (de maat groot): in "klaar, open" schuift de lade (60 % uit) in de wand van het deksel naast de doos" (`tests/helpers/composities.ts:1646-1653`; BC3, 1 keer, beeld 31b).
- **(b) Regel.** V486 (27.30; `docs/status/0.9.5-lades.md:375`): "Bij "klaar, open" ligt een los deksel 10 voorbij de open lade, alleen bij de nieuwe keuzes; oude ontwerpen houden het oude gebrek". TK9 (in `stand.ts:270-274`): de eindstand van het deksel naast de bak.
- **(c) Herstel.** (1) De voorwaarde `l.vrijVanDeksel` weghalen: elke lade naar rechts telt. "Gewoon aan": ja. (2) Het deksel aan de andere kant leggen als rechts een lade uitkomt; dat is meer werk en raakt de animatie in 3D.
- **(d) Verandert.** Het beeld "klaar, open", het voorblad (open) en de eindstand van het deksel in 3D: het deksel ligt verder naar rechts. Geen zin, geen maat. Het beeld wordt breder, dus de doos kleiner op het blad.
- **(e) Raakt.** Oude kaarten: geen (alleen een modulaire doos heeft een lade naast een los deksel; niet nagegaan voor O5). Matrix (schatting): 5 tot 30 (mat-034 en de ontwerpen van reeks086 met bak-deksel en een lade naar rechts). `BEKEND_092` verliest waarschijnlijk mat-034; mat-007 is een ander gebrek (de vouw bij 4 mm) en blijft.
- **(f) Maat of stuklijst.** Nee.
- **Toegevoegd bij het nakijken.** `dekselMaten` wordt ook gebruikt in `src/boxbuilder/drie-d/boom.ts:66` (3D) en in `src/boxbuilder/kern/invarianten.ts:307`; de invariant gebruikt alleen `optil`, niet `opzij`, en verandert dus niet. De test `tests/h27-095-herstel-f2.test.ts:43` legt het oude gedrag vast ("zonder de nieuwe keuzes ligt het deksel waar het lag … ook al steekt de lade erin") en moet mee omkeren. `mat-034@groot` heeft in de matrix BC3: 1 (`matrix-088.json:553`): bevestigd. Dat het herstel juist die ene BC3 wegneemt, is **niet bevestigd** (niet gedraaid).
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) Variant (1), ook voor oude ontwerpen; de regel "mag alleen dalen" haalt mat-034 uit `BEKEND_092`. (b) Zo laten; dan kan `BEKEND_092` niet leeg en haalt HZ5n het niet.
- **(i) Werk.** Klein.

## 12. O-096-70: de scharniersteun van een smalle klep staat op haar rand (BC31)

- **(a) Nu.** Bij een klep smaller dan 50 met het scharnier voor of achter staat haar scharniersteun (41 × 2 = 82 mm²) in het beeld van haar stap op haar rand: 8 × BC31. Welke 8 beelden het zijn is niet nagegaan (de status zegt "het beeld van haar stap"; vermoedelijk "scharniersteun bekleden", `src/i18n/nl.json:1327`). Er zijn al twee plaatsen die een te smal deel plat leggen: één staande plaat in een bouwstap (`src/boxbuilder/kern/instructie/bouwen.ts:65-72`) en een korte steun of aanslag bij "flappen" (`src/boxbuilder/kern/instructie/bekleden/index.ts:1380-1387`, V102). De scharniersteun valt daar kennelijk buiten.
- **(b) Regel.** BC31 (regel 2379): "Het werkstuk rust op een vlak (N57): de laagste punten (± 0,5 mm) van het karton dat niet beweegt, liggen niet op één lijn en beslaan ≥ 100 mm²." N57 (regel 981): "In elk beeld rust het karton dat niet beweegt op een vlak op de tafel, niet op een rand of een punt (controle BC31)."
- **(c) Herstel.** (1) De regel van V102 ook op de scharniersteun toepassen: zij blijft liggen, met de zin van "plat" (`beeld.flappenPlat`). (2) Een klep die zo smal is weigeren of melden ("klep te smal"). Variant (2) is een nieuwe weigering en raakt bestaande bestanden.
- **(d) Verandert.** Bij (1): de beelden en één zin van die stap. Bij (2): een nieuwe melding of weigering.
- **(e) Raakt.** Oude kaarten: geen. Matrix: 0 regels hebben BC31 in de telling (geteld in `matrix-088.json`), dus geen matrixontwerp heeft zo'n klep; het herstel raakt de matrix alleen als de nieuwe voorwaarde ruimer uitvalt (schatting: 0 tot 10). De fixture `meldingen-ladetoren-klep-wand` ontwijkt de fout nu met het scharnier links (`docs/status/0.9.6-vormen.md:344`).
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) Plat leggen, zoals V102; een test met een klep van 41 breed erbij (W16). (b) Een melding "klep te smal" zonder weigering.
- **(i) Werk.** Klein tot middel (eerst de 8 beelden opzoeken).

## 13. O-096-71: twee dekken op dezelfde hoogte in een gewone doos (INV1)

- **(a) Nu.** In een doos met één romp kan een cel op het bovenste niveau een dek hebben en daaronder een eigen ruimte met vakken; een dek, lade of losse bak bovenin zo'n vak ligt dan in het dek van de cel (gemeten in 0.9.6: DK1 en DK2 beide op y 131,1). De weigering `vakOnderDek` staat alleen op het pad voor meer rompen: `inRompToe` (de functie begint op `src/boxbuilder/kern/modulair/gereedschap.ts:377`; de weigering staat op `:399-402`; bevestigd: het is de enige plaats, `volOnderDek` wordt verder alleen in tests gebruikt). De zoekfunctie `volOnderDek` is algemeen (`src/boxbuilder/kern/modulair/dek-onder-dek.ts:13-29`). De tekst bestaat: "Onder het dek van een cel met vakken blijft het bovenste niveau van elk vak leeg …" (`src/i18n/nl.json:1304-1305`).
- **(b) Regel.** V634 (regel 3929): "(2) **De regel.** In een doos met meer rompen (toren, zwenkniveaus, ladetoren) weigert het gereedschap zo'n nieuwe combinatie (`vakOnderDek`) …" en "De fout is echt en bestaat ook in een gewone doos met één romp." DR6 (regel 2742): "De schotten daarin hebben de hoogte van een steun (DR1) … Hun bovenkant draagt de bak of het dek." MR22: alleen een nieuwe fout weigert.
- **(c) Herstel.** (1) Dezelfde weigering in de gewone doos (de controle van `gereedschap.ts:399-402` ook op het pad van één romp), plus een melding bij het openen van een bestand dat de combinatie al heeft. "Gewoon aan": ja; MR22 houdt bestaande ontwerpen heel. (2) De bouw herstellen: de eigen ruimte stopt onder haar eigen dek. Dat verandert de hoogte van schotten en van wat erin staat: een maat in een oud bestand.
- **(d) Verandert.** Bij (1): een weigering in de bediening en een melding; geen beeld, geen maat. Bij (2): maten en de stuklijst van bestanden met deze combinatie.
- **(e) Raakt.** Oude kaarten: geen. Matrix: 0 regels hebben INV1 in de telling; de matrix maakt ontwerpen met het gereedschap, dus een nieuwe weigering kan een willekeurige reeks veranderen (een stap wordt geweigerd en het ontwerp wordt anders). Schatting: 0 tot 10 van de 400 reeksen; tel dit vóór het bouwen.
- **Toegevoegd bij het nakijken.** Twee tests leggen de huidige stand vast en moeten mee: `tests/h27-096-vooraf.test.ts:124` ("in een doos met één romp … liggen de twee dekken op dezelfde hoogte (INV1); dat blijft zo") en `tests/h27-096.test.ts:2473` (eist in V634 de tekst "(3) **Niet in de gewone doos (O-096-71).**"). De rij V634 in het regeldocument verandert dus ook. De matrix telt geen enkele INV-code (zie 0.7): "0 regels met INV1" is geteld en klopt.
- **(f) Maat of stuklijst.** Bij (1) nee. Bij (2) ja, voor een bestand van 0.9.6 met deze combinatie: dat vraagt akkoord bij STOP 1.
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) Variant (1): weigeren zoals bij meer rompen, en een melding voor een bestaand bestand; geen maat verandert. (b) Variant (2): de bouw herstellen; maten van zulke bestanden veranderen.
- **(i) Werk.** Klein (1) of middel tot groot (2).

## 14. O-091-1: BC39 in het snijbeeld van de inzet (`BEKEND_091`)

- **(a) Nu.** `BEKEND_091` noemt `modulair-svg-009@standaard` (BC39, beeld 10b, 4) en `modulair-svg-010@standaard` (BC39, beeld 8b, 3) (`tests/helpers/composities.ts:1637-1640`). In de matrix heeft alleen svg-010 nog BC39: 3 (`tests/referenties/matrix-088.json:1425`); svg-009 heeft BC2b 9 en BC3x 1, geen BC39 (`matrix-088.json:1424`). Het statusbestand van 0.9.4 bevestigt het: "In `svg-009` gaf het 3 in plaats van 0" (`docs/status/0.9.4-vrije-vorm.md:273`). De vier maten x, y, b en l komen samen in de hoek linksvoor van het gat (`src/boxbuilder/kern/instructie/inzet.ts:106-116`); bij een uitsnede die geen rechthoek is op `inzet.ts:136-139`.
- **(b) Regel.** HS26 (regel 2410): "**Een label ligt vrij** (BC39 …). Een label raakt geen symbool, geen loep, geen vierkantje van een loep, geen pijl en geen ander label." BC39 (regel 2422). IZ9 (regel 4149): "Elke uitsnede heeft twee plaatsmaten (vanaf de linkerrand en de voorrand van het plateau) en haar maat."
- **(c) Herstel.** (1) Eerst de regel van svg-009 uit `BEKEND_091` halen: zij is al 0 (bevestigd: de telling in de matrix is de hele lijst fouten vóór de splitsing in "telt" en "bekend", `tests/helpers/composities.ts:1698-1699`, dus 0 is echt 0) ("mag alleen dalen"); de test `tests/h27-matrix-091.test.ts:55` en de rij V294 (`tests/h29-091.test.ts:154`) noemen het ontwerp en moeten mee. (2) Voor svg-010 (3 keer in beeld 8b): de plaats van één maat kiezen op de vrije ruimte in plaats van vast (bijvoorbeeld b aan de rechterkant van het gat als links x al staat), of de maat l en b naar een tweede beeld. Een eerdere poging (l langs de achterkant) gaf juist meer BC39 (`0.9.4-vrije-vorm.md:273`): W10, ten hoogste drie pogingen.
- **(d) Verandert.** De plaats van maten in het snijbeeld van de inzet; bij een tweede beeld één beeld meer in die stap (mogelijk een pagina meer).
- **(e) Raakt.** Oude kaarten: geen. Modulaire referenties: `modulair-magneetInzet`, `modulair-inzetEigen` en elke kaart met een inzet met een uitsnede, als de plaatsing algemeen verandert. Matrix (schatting): 24 (svg) tot ongeveer 70 (svg 24, inzet 22, inzetEigen 3, mg met inzet). Kiest het herstel alleen een andere plaats als er een botsing is, dan 1 (svg-010).
- **(f) Maat of stuklijst.** Nee.
- **(g) Nieuw teken.** Nee.
- **(h) Keuze.** (a) svg-009 uit de lijst (al 0); svg-010 herstellen met "wijk alleen uit bij een botsing", zodat andere ontwerpen gelijk blijven. (b) De plaatsing voor elke inzet herzien; meer referenties veranderen.
- **(i) Werk.** Klein (svg-009) plus middel (svg-010).

---

## 15. Slottabel

| Punt | Soort wijziging | Nieuw teken nodig | Raakt oude kaarten | Raakt matrix (schatting) | Voorstel |
|---|---|---|---|---|---|
| O-096-32 | zin en beeld van één stap | nee | Bakkentoren, D5 (met schotten in een bak) | 0 | (a) ook in de oude template |
| O-096-45 | beeld | nee | waarschijnlijk D2, D3, D4, D7, de Magneetdoos en andere met linnen; niet gemeten | 66 tot 600 of meer; eerst tellen | (a) aan voor elke doos |
| O-096-46 | beeld | nee | Bakkentoren met dak | 0 | (a) ook in de oude template |
| O-096-48 | opmaak van het stapblad; mogelijk meer pagina's | nee (wel een nieuw tekstvak) | alle 19 | 0 als de uitleg buiten het beeldmodel blijft | (a) uitleg onder de kop, ten hoogste 3 regels |
| O-096-49 | teken "× n" in twee beelden | nee | geen | minder dan 20 | (a) aan voor elke doos |
| O-096-51 | twee regels in "Nodig" | nee | O5 (waarschijnlijk; niet bevestigd) | 150 tot 300 | (a) aan, samen met O-096-44; de lussen van een bak apart |
| O-096-56 | kleur in 3D en "Klaar" | nee | geen | 10 tot 40 | (a) aan voor elke modulaire doos |
| O-096-38, V37 | beeld "dicht" (Klaar, Deksel passen, voorblad; ook de locator op elk stapblad en latere samenvoegingen) | nee | geen | 180 tot 260 (niet bevestigd) | (a) `lusPlat` naar de kern; de dikte 0,6 vraagt een ruimere grens in een test |
| B-5 | beeld van de lijmstap van de lus | nee | geen | 230 tot 300 | (a) de lus opgetild tekenen |
| D-5 | beeld van elk dek op steunen | nee (bestaande loep) | geen | 1000 of meer | (a) sluiten met een reden, of naar T/L |
| O-095-5 | geen: al hersteld (V490) | nee | geen | 0 | (a) sluiten |
| O-095-7 | beeld "klaar, open", eindstand deksel in 3D | nee | geen | 5 tot 30; `mat-034` uit `BEKEND_092` | (a) elke lade naar rechts telt |
| O-096-70 | beeld en één zin; of een melding | nee | geen | 0 tot 10 | (a) plat leggen zoals V102 |
| O-096-71 | weigering en melding; of maten | nee | geen | 0 tot 10 (reeksen) | (a) weigeren zoals bij meer rompen |
| O-091-1 | plaats van maten in één beeld | nee | geen | 1 (alleen svg-010) tot 70 | (a) svg-009 uit de lijst; svg-010 uitwijken bij een botsing |

**Geen van deze punten vraagt een nieuw teken (W17).** Geen van de voorstellen (a) verandert een maat of de stuklijst van een oud bestand. Alleen keuze (b) van O-096-71 doet dat.

## 16. Niet nagegaan

- Geen test, geen beeld en geen PDF is gemaakt of bekeken. Alle uitspraken over "het beeld toont" komen uit de statusbestanden en de code.
- De aantallen matrixregels zijn schattingen op naam en op `tests/helpers/composities.ts`; alleen de tellingen van BC31, INV1, BC39 en BC3 in `matrix-088.json` zijn echt geteld.
- Welke van de 19 oude kaarten de strook linnen boven het papier tonen (O-096-45).
- Welke 8 beelden BC31 geven bij de smalle klep (O-096-70).
- Of de materiaalstaat (WS1) de twee nieuwe blokken van een platte lus goed kleurt, en of een platte lus van 0,6 binnen MS3 blijft.
- De letterlijke tekst van BK4 in het regeldocument (HL8 en N40 zijn bij het nakijken opgezocht: regel 1834 en 963).
- Of O5 Ladekast de stap van de soort "lusje" gebruikt (O-096-51).
- Of een ouder plan zegt waar de uitleg van een stap hoort te staan (O-096-48).

## 17. Nagekeken

Door een onafhankelijke nakijker, 25 december 2026. Alleen gelezen (Read, Grep, sed); geen test, geen build.

**Wat is gecontroleerd (in de code of het document, elk bevestigd tenzij anders gezegd).**

1. O-096-32: `samenvoegen.ts:167-168` en `romp-los.ts:25-27` (`inLagen` alleen voor `template === "modulair"`). Bevestigd.
2. O-096-45: `stappen.ts:143-161` en `:228` (alleen `r.modulair?.ladetoren`). Bevestigd.
3. O-096-46: `bekleden/index.ts:594` en `:602`. Bevestigd.
4. O-096-48: `handleiding.ts:64`, `stapblad.ts:23` en `:116-130`, `Bouwvolgorde.svelte:30`, `stappen.ts:531`; het aantal sleutels. Bevestigd, met de aanvulling in punt 4.
5. O-096-49: `opening.ts:292-295` en `stapblad.ts:121`. Bevestigd.
6. O-096-51: `stappen.ts:724-730`, `lade.ts:273`, `nl.json:3803`, `bediening.ts:294`. Bevestigd.
7. O-096-56: `maanrand.ts:12-15` en `:18-29`, `werkstuk.ts:140`, `Studio.svelte:291-292`. Bevestigd.
8. V37: `lus.ts:4-5`, `:8`, `:14-35`; `weergave.ts:9`, `:666-671`; `bak.ts:88-104`; `romp-los.ts:34-37`; `overig.ts:180`, `:251`; `samenvoegen.ts:149-151`; `pdf/handleiding.ts:359`; de test `:24` en `:276`; MR20 (regel 2758), V37 (regel 3046), MS3 (regel 2774), antwoord 10a (`0.9.6-vormen.md:993`). Bevestigd.
9. B-5 en D-5: `blinde-lezer.md:36` en `:61`, `modulair.ts:556` en `:566`, `handeling.ts:315`, `:459-460`, `:465-466`, bouwplan 0.9 regel 53 en 329. Bevestigd.
10. O-095-5: `bekleden/index.ts:573-578`, `vouwreeks.ts:931-940`, `0.9.5-lades.md:225` en `:419`, `0.9.6-vormen.md:268` ("open"), de zeven regels `modulair-lade-vierkant-*` (`matrix-088.json:345-351`) zonder BC19. Bevestigd.
11. O-095-7: `stand.ts:259-265`, `composities.ts:1646-1654`, `0.9.5-lades.md:375`. Bevestigd.
12. O-096-70: `bouwen.ts:65-72`, `bekleden/index.ts:1380-1387`, `nl.json:1327`, BC31 (regel 2379), N57 (regel 981), 0 regels met BC31 in de matrix. Bevestigd.
13. O-096-71: `gereedschap.ts:399-402`, `dek-onder-dek.ts:13-29`, `nl.json:1304-1305`, V634 (regel 3929), DR6 (regel 2742). Bevestigd.
14. O-091-1: `composities.ts:1637-1640`, `matrix-088.json:1424-1425`, `0.9.4-vrije-vorm.md:273`, `inzet.ts:106-116` en `:136-139`, `h27-matrix-091.test.ts:55`, `h29-091.test.ts:154`, HS26 (2410), BC39 (2422), IZ9 (4149). Bevestigd.
15. De regels N49 (973), KP6 (2972), TO3 (3746), TS1 (2333), TS2 (2334), BR4 (2249), HL8a (1094), BV3 (1918), WS4 (2166): de aangehaalde zinnen staan er letterlijk.
16. Geteld: 1685 matrixregels (1673 `modulair-…`, 12 `magneetdoos…`); per naam: reeks 200, reeks086 200, bak 185, mat 133, scharnier 90, magneet 90, vorm 73, sl 72, mt12 71, mg 71, lade 60, lv 47, ddw 42, svg 24, inzet 22.

**Wat fout was en is hersteld.**

- Punt 8, stap 6: de test `h27-achterstand-086.test.ts:276` keert niet zeker om; alleen als `standVan` zelf verandert.
- Punt 4 (e): de matrixhash is niet alleen het beeldmodel, maar ook de lijst fouten en de telling.
- Punt 2 (e): 66 regels op naam, niet "ongeveer 70"; de Magneetdoos ontbrak in de lijst oude kaarten.
- Punt 5 (b): de tekst van HL8 is nu opgezocht. Punt 9 (b): de tekst van N40 ook.
- Punt 6 (e): O5 is "waarschijnlijk", niet "niet nagegaan"; de reden staat erbij.

**Wat is toegevoegd.**

- V37: de locator op elk stapblad (`pdf/handleiding08.ts:17-19`) en de dichte stand van elke samenvoeging (`samenvoegen.ts:115`) en van vier andere recepten tonen de lus ook staand. Het rapport noemde alleen Klaar, Deksel passen en het voorblad.
- V37: de dikte 0,6 vraagt een ruimere grens in een bestaande test (`:281`, nu 0,3): G16 en G23. En drie plaatsen die op het id of de code van de lus rekenen (`soorten.ts:35`, `:43`; `overig.ts:471-472`).
- O-096-51: ook de stap "lussen" van een losse bak heeft de soort "lusje" (`handleiding.ts:885`); de tekst "één per lade" past daar niet.
- O-096-48: de keuze "uitleg" in het exportscherm is de legenda, niet de uitleg van een stap; de proef telt een `huitleg`-zin onder een beeld als fout (`proef.ts:93`).
- Tests die het oude gedrag vastleggen en mee moeten: `h27-095-herstel-f2.test.ts:43` (O-095-7), `h27-096-scharnier-dekking.test.ts:118` (O-096-56), `h27-096-vooraf.test.ts:124` en `h27-096.test.ts:2473` (O-096-71), `h27-096.test.ts:2284`, `:2311` en `:2468` (rijen O-096-46, -56 en -70 in het statusbestand en het regeldocument).
- D-5 staat niet in groep M van het plan 0.9.7 (regel 149) en niet in HZ4: het is een eigen voorstel van dit rapport om het hier te behandelen.

**Wat onzeker blijft (niet bevestigd).**

- Alle schattingen van het aantal matrixregels per punt, behalve de tellingen op naam hierboven. Vooral: V37 "180 tot 260", B-5 "230 tot 300", D-5 "1000 of meer", O-096-51 "150 tot 300": niet bevestigd.
- Dat het herstel van O-095-7 de BC3 van `mat-034` wegneemt: niet bevestigd (afgeleid uit de beschrijving in `composities.ts:1648`).
- Dat `linnenOnderPapier` voor elke doos "gewoon aan" kan zonder nieuwe meldingen: niet bevestigd.
- Welke oude kaarten O-096-32, -45 en -46 echt tonen; de referentiebestanden van de Bakkentoren bevatten geen leesbare zinnen waaruit dat blijkt.
- Welke 8 beelden BC31 geven (O-096-70), en of de regel van V102 de scharniersteun kan pakken.
- Of de locator in de matrixhash zit.
- Of `inzet.ts:113-114` (l langs de achterrand) klopt met "l blijft zoals V368" in `0.9.4-vrije-vorm.md:273`: het commentaar en het statusbestand lijken elkaar tegen te spreken; niet uitgezocht.
