# Bound – plan 0.9.17: KaftCraft (kaft, binding, reliëf en doos bij een steekbinding)

2 januari 2027. Status: klaar voor de bouw. De keuzes van de gebruiker staan in hoofdstuk 2. Dit plan, de mockup en het referentiebestand staan op de branch `plan-0.9.17`.

Is 0.9.17 bezet of komt deze ronde eerder klaar dan 0.9.16: neem het volgende vrije nummer, ook in de naam van de branch. De rondes hangen niet van elkaar af (hoofdstuk 3).

**Maat:** groot (`docs/werkwijze.md`): een nieuwe module van Bound.

**Bekeken:** `main` op `a2f7106` (0.9.14): `src/start/`, `src/koppeling/boekdoos.ts`, `src/stab/ui/StabApp.svelte`, `DoosVenster.svelte`, `scripts/meetlat.ts`, `scripts/controle.ts`, `tests/structuur.test.ts`, `src-tauri/`, `Templatekaart.svelte`, `kaartrenderer.ts`, `bibliotheekopslag.svelte.ts`, `tauri-bestanden.ts`, `bestand.ts` (deels). De rest is niet gelezen. Hoofdstuk 14 zegt wat de sessie eerst zelf controleert.

## 1. Kort

KaftCraft is de derde module van Bound, naast StabApp Studio en Boxbuilder 3D Suite. De gebruiker laadt een steekpatroon en ziet het boek in 3D, met garen, papier en linnen. Hij kiest de omslag, de bekleding en het reliëf. Bij het boek hoort een doos op maat. De uitvoer is een snijdocument (PDF) en snijbestanden voor de Cricut.

**De mockup is het voorbeeld.** Open `docs/ui-mockup-kaft/index.html` in een browser. Hij werkt zonder internet. `LEESMIJ.md` in die map noemt elk bestand. `beelden/` heeft acht schermafdrukken. `referentie.json` heeft de maten die de tests gebruiken.

| Is er een verschil? | Wat telt |
| --- | --- |
| Dit plan tegen de mockup | dit plan |
| De mockup tegen iets wat dit plan niet noemt | de mockup |
| KaftCraft tegen de huisstijl van Bound (raam, menubalk, knoppen, tokens) | `docs/Bound – regels kleur en thema.md` en `src/gedeeld/ui/raam/` |

## 2. Besluiten van de gebruiker

Elke code van KaftCraft krijgt in de code en in de tests het voorvoegsel `KC:` (bijvoorbeeld `// KC:KR4`). Reden: KB, KP, KS en KT bestaan al in het regelboek van Boxbuilder en betekenen daar iets anders.

| # | Besluit |
| --- | --- |
| KB1 | Twee omslagen met een scharnier: **Enkel** en **Notebook**. Zonder scharnier: **Vast**. |
| KB2 | Notebook: het voorplat gaat met drie knepen om de rug en ligt daarna plat tegen het achterplat (of andersom). |
| KB3 | Voor en achter allebei Enkel geeft een boek dat aan twee kanten opent. |
| KB4 | Een kaft uit één stuk om de rug komt er **niet**. |
| KB5 | Het formaat is het boekblok. De kaft is even groot. Overstek is een veld en staat op 0. |
| KB6 | De kneep is standaard 7 mm. |
| KB7 | De rugmaat komt uit het steekpatroon en is niet te wijzigen. |
| KB8 | Kadogire, materiaal onder de binding en hoekjes staan standaard uit. |
| KB9 | Voor en achter hebben elk een eigen scharnier, kneep en bindstrook. |
| KB10 | 3D toont de scans op ware grootte en hoge kwaliteit, zoals Boxbuilder 3D Suite. |
| KB11 | Een gekozen deel heeft een pijl. Slepen wijzigt de maat per 1 mm. Het invoerveld blijft. |
| KB12 | Het boek draait vrij in 3D, ook van onderen. Er is een schakelaar Verborgen knoop. |
| KB13 | De export geeft Cricut-bestanden, uitslagen en een snijplan voor grijsbord op de Acropaq (stapelsnijder met aanslag). |
| KB14 | De steekpatronen komen uit de Bibliotheek van StabApp (`Documenten\Bound\Steekbinding\Patronen`). |
| KB15 | De naam is **KaftCraft**, ook in het Engels. |
| KB16 | De dozen zijn de clamshell (`o3a`) en chitsu A, B en C. |
| KB17 | De maten van de doos volgen altijd het boek. |
| KB18 | Drie weergaven: Boek in doos, Boek los, Doos los. De gebruiker ziet en bewerkt alleen die keuze. |
| KB19 | De doos is een gewoon `.boxbuilder`-bestand, los te openen in Boxbuilder. |
| KB20 | De lade is een palet: een klik op een papier pakt het penseel, een klik op een deel (3D of zijpaneel) legt het papier erop. |
| KB21 | Reliëf in kaft en doos, verdiept en verhoogd, uit standaardvormen, veelhoeken en een SVG (hoofdstuk 8). |
| KB22 | Het rugdeel van een notebook wordt vanzelf breder bij een verhoogde vorm (KR10). |
| KB23 | Een patroon opent met een standaardformaat (KR11). |
| KB24 | De knop "Doos voor dit boek" in StabApp heet "Ontwerp kaft en doos" en leidt naar KaftCraft, met het patroon al geladen. |
| KB25 | De doos met kraag vervalt in deze koppeling. In Boxbuilder blijft zij bestaan. |
| KB26 | Die knop opent eerst een keuzemenu met twee 3D-kaarten, zoals de templatekeuze van Boxbuilder: Clamshell en Chitsu (getoond als chitsu A). In KaftCraft staan daarna A, B en C. |

## 3. Omvang

| In 0.9.17 | Niet in 0.9.17 |
| --- | --- |
| De module KaftCraft met alles uit hoofdstuk 6 tot en met 11 | Reliëf tonen, bewerken of snijden in Boxbuilder (eigen ronde; zie BS5) |
| Koppeling StabApp → keuzemenu → KaftCraft | Terugweg: een wijziging in Boxbuilder komt niet terug in KaftCraft |
| Eigen bestand voor het boekontwerp (`.kaftcraft`) | Een bouwhandleiding met stapbeelden voor de kaft |
| Doos opslaan als `.boxbuilder` | De doos exporteren (PDF, Cricut) in KaftCraft; dat doet Boxbuilder. Uitzondering: platen met reliëf (RL10) |
| Garen: drie meegeleverde scans en een eigen garenlade laden | Garen scannen in de app (`garen_scan.py` blijft een los script) |
| | De doos met kraag, chitsu D, de hulzen en andere templates in KaftCraft |

Bouw niets uit de rechter kolom "alvast".

**Verband met 0.9.16** (hulzen, chitsu D, boekenkast): die ronde voegt preset `D` toe aan de template `chitsu`. KaftCraft noemt zijn soorten zelf (A, B, C) en toont D niet. Gedeelde bestanden: `nl.json`, `en.json`, `CHANGELOG.md`, de versie en `tests/gouden/BASIS`. Wie het laatst samenvoegt, lost dat op.

## 4. Opbouw van de code

| Map | Inhoud | Mag importeren uit |
| --- | --- | --- |
| `src/kaft/kern/` | maten, omslag, stukken, draadloop, export, bestand. Geen DOM, geen three.js, geen Svelte. | `src/boxbuilder/kern`, `src/stab/kern`, `src/koppeling`, `src/i18n` |
| `src/kaft/teken/` | SVG van de bladen | ook `src/boxbuilder/teken` |
| `src/kaft/drie-d/` | three.js: boek, draad, doos, reliëf, camera, pijlen | ook `src/boxbuilder/drie-d` |
| `src/kaft/ui/` | Svelte: `KaftApp.svelte` en panelen | alles hierboven, `src/gedeeld`, `src/boxbuilder/ui` (kaart, papierbibliotheek) |
| `src/boxbuilder/kern/bouwstenen/relief.ts` | de rekenkern van het reliëf; daar kan Boxbuilder haar later ook gebruiken | zie `bron/LEESMIJ.md` in de mockup |
| `tests/kaft/`, `tests/ui/kaft/` | de tests | |

`src/boxbuilder` en `src/stab` importeren nooit uit `src/kaft`. Een bestand heeft ten hoogste 600 regels. Zet deze twee regels en de regel "de kern is zonder DOM" in `tests/kaft/structuur.test.ts`.

### Van mockup naar app

De mockup is gewone JavaScript met lange regels. Neem de **rekenregels en het gedrag** over, niet de stijl van de code. Schrijf TypeScript (strict) en Svelte 5.

| Mockup | Wat het doet | In de app |
| --- | --- | --- |
| `omslag.js` | de keten van borden en knepen, de standen, de huid | `kern/omslag.ts`, `drie-d/huid.ts` |
| `boek.js` | alle maten van het boek (`Boek.maten`), de velden voor reliëf, het 3D-boek | `kern/maten.ts`, `drie-d/boek.ts` |
| `draad.js` | de loop van de draad, met kruisingen en weven | `kern/draadloop.ts`, `drie-d/draad.ts` |
| `kadogire.js` | de uitslag van de kadogire (de formules zijn van de gebruiker: letterlijk overnemen) | `kern/kadogire.ts` |
| `stukken.js` | borden en uitslagen met codes, groepen voor de Cricut | `kern/stukken.ts` |
| `doos.js`, `bron/doos.ts` | buitenmaat van het boek, het doosontwerp, de 3D-doos | `kern/doos.ts`, `drie-d/doos.ts` |
| `bron/export.ts`, `uitvoer.js` | snijplan, Cricut, bladen, exportscherm | `kern/snijplan.ts`, `kern/uitvoer.ts`, `teken/bladen.ts`, `ui/Uitvoer.svelte` |
| `bron/relief.ts`, `relief-lezen.ts`, `relief.test.ts` | reliëf: klaar en getest | volgens `bron/LEESMIJ.md` |
| `lade.js` | papier en garen | vervalt: gebruik `bibliotheekopslag.svelte.ts` (GA1) |
| `toneel.js` | camera, licht, raster, vrij draaien | `drie-d/toneel.ts` |
| `app.js` | scherm, staat, menu, penseel, reliëf, toetsen, keuzemenu | `ui/`, verdeeld over panelen |
| `kern-*.js`, `iconen.js`, `logo.js`, `libron.css`, `drie/` | bundels van code die al in `src/` staat | niet overnemen: importeer uit `src/` |

Teksten: de tabel `TXT` in `app.js` en `T` in `uitvoer.js` hebben Nederlands en Engels. Zet ze in `nl.json` en `en.json` onder `kaft.…`.

## 5. Gegevens en bestand

| # | Regel |
| --- | --- |
| BS1 | Het boekontwerp is JSON met de extensie `.kaftcraft`. Zod-schema, `versie: 1`. Een onbekend veld geeft een waarschuwing, geen weigering (zoals G21 van Boxbuilder). |
| BS2 | Het bestand bevat het **hele steekpatroon**, niet alleen de naam. Zo opent het ook als het patroon in de Bibliotheek is veranderd of weg is. |
| BS3 | Velden: `patroon`, `maat`, `W`, `T`, `c`, `o` (overstek), `d` (dikte draad, 0 = van het garen), `verborgen`, `sch` (per kant: soort, kneep, bindstrook), `strook`, `strookb`, `kado`, `kL`, `kD`, `hoek`, `hoekm`, `achterZelfde`, `garen`, `blok`, `mat` (per deel: papier, draai, dx, dy), `doos` (soort, t, dunne, lagen), `relief`, `reliefLaag`, `ex` (exportkeuzes). De namen zijn die van de mockup (`STD` in `app.js`). Weergave, keuze, thema en taal staan niet in het bestand. |
| BS4 | Bestand › Opslaan (Ctrl+S) bewaart het boekontwerp. Bestand › Doos opslaan als Boxbuilder-bestand… bewaart de doos. De mockup gebruikt Ctrl+S voor de doos; dat vervalt. Een wijziging die niet is opgeslagen, geeft een vraag bij sluiten, bij openen en bij terug naar het startvenster. |
| BS5 | Het doosbestand krijgt bij reliëf het veld `relief` (RL12). Boxbuilder krijgt dit veld als optioneel veld in `kern/bestand.ts`: lezen, **bewaren en weer schrijven**, met de melding "Dit ontwerp heeft reliëf. Boxbuilder toont het nog niet." Zonder dit punt verliest de gebruiker het reliëf als hij de doos in Boxbuilder opslaat. Meer verandert er niet in Boxbuilder. |
| BS6 | `.kaftcraft` opent KaftCraft: in `moduleVoorBestand` (`src/start/keuze.ts`), in Bestand › Openen van het hoofdmenu en als `fileAssociations` in `tauri.conf.json`. |
| BS7 | Een bestand dat niet te lezen is, geeft een melding met de reden. Het ontwerp op het scherm blijft staan. |

**Standaard bij een nieuw ontwerp:** voor Enkel, achter Vast, kneep 7, bindstrook auto, c = 2, overstek 0, dikte boekblok uit het patroon (KS4), formaat volgens KR11, weergave Boek los, raster aan, maten uit.

| # | Garen en papier |
| --- | --- |
| GA1 | Papier en linnen komen uit de bestaande papierbibliotheek en Papierlade (`bib`, `laadBibliotheek`, `volgLade`, `werkbeeld`). KaftCraft schrijft nooit in de Papierlade. |
| GA2 | Een nieuw ontwerp neemt de materialen van het vorige ontwerp (`bound.kaft.materiaal` in `localStorage`). Is er geen vorig ontwerp of is het papier weg: een effen kleur, zoals een vlak zonder scan in Boxbuilder. De nummers `L001`, `L004`, `O050` en `P022` in de mockup zijn geen standaard voor de app. |
| GA3 | Drie garens zitten in de app: G001, G002 en G003 uit `garen/garenlade.js` van de mockup. |
| GA4 | Bestand › Garenlade openen… leest een `garenlade.js` van `garen_scan.py`. De app bewaart de garens in `Documenten\Bound\KaftCraft\garen.json`. Keur elk garen: dikte > 0 en beide beelden zijn een data-URL van JPEG of PNG. Lees het bestand als JSON; voer het nooit uit. |

## 6. Rekenregels (KR)

S = bindstrook, k = kneep, c = dikte grijsbord, T = dikte boekblok, W = breedte, d = dikte draad, h = 2d + 0,6 (ruimte voor de draad), R = 2k ÷ π (maat van een bocht van 90°). Alle maten in mm. De formules staan in `OMSLAG.delen` en `Boek.maten`.

| # | Regel |
| --- | --- |
| KR1 | S auto = het diepste gat + 5, naar boven op hele mm. Melding als S < het diepste gat + 3. |
| KR2 | Enkel: strook S, kneep, plat. Vast: één bord. |
| KR3 | Notebook: strook S, kneep, klapdeel, kneep, rugdeel, kneep, plat. |
| KR4 | Klapdeel = S + h − R, ten minste 5. Rugdeel = T + 2c + 2h − 2R, ten minste 4; daaronder de melding `dunblok`. Beide naar boven op 0,5. |
| KR5 | Materiaal onder de binding, auto = tot 12 mm voorbij het laatste scharnier, per kant. |
| KR6 | De kadogire zit op het boekblok, onder de kaft. De uitslag is die van `kadogire.js` (omslag 3, zijlipje 3, speling 0). |
| KR7 | Papier staat op ware grootte. Het midden van het beeld ligt op het midden van het onderdeel. |
| KR8 | De draad volgt `write()` uit `src/stab/kern/reeks.ts`, voor en achter. Bij een kruising ligt de latere draad boven, tenzij het weefschema "onder" zegt. Verborgen knoop = `hidden_knot`. |
| KR9 | Ligt een Notebook-kant open of omgeslagen, dan is de andere kant dicht. |
| KR10 | Verhoogde vorm bij een Notebook (r = de reliëflaag). Het rugdeel krijgt + r voor elk bord met een verhoogde vorm dat bij het omslaan ertussen ligt: het klapdeel, het plat en de andere kant van de kaft. Een verhoogde vorm op het rugdeel maakt het klapdeel r langer. Het plat wordt evenveel smaller; de kaft blijft even breed. Het scherm noemt hoeveel breder het rugdeel is. |
| KR11 | **Standaardbreedte.** De rug is de korte zijde van een gulden snede: W = rug × 1,618, op hele mm. Uitzonderingen: 148 → 105 (A6), 210 → 148 (A5), 297 → 210 (A4). Uitkomsten: 50 → 81, 60 → 97, 99 → 160, 105 → 170, 117 → 189, 180 → 291. |
| KR12 | KaftCraft zet de standaardbreedte als de **rugmaat** verandert. Is het plat dan te smal voor het gekozen scharnier (KR13), dan neemt het de kleinste breedte die past. Een ander patroon met dezelfde rugmaat houdt de breedte. Een ander scharnier of een andere dikte verandert de breedte niet; dan komt alleen de melding. |
| KR13 | Melding `smalplat` als het plat smaller is dan 25. Voorbeeld: A6 met Notebook en T = 12. |
| KR14 | Grenzen van de invoer: W 30 tot en met 400. De andere grenzen staan in `LIM` en in de aanroepen van `getal(…)` in `app.js`. |

## 7. Doos (KD)

| # | Regel |
| --- | --- |
| KD1 | Gebruik de bestaande kern: `doosVoorBoek` (BD3), de templates `o3a` en `chitsu`, de bekledingsvlakken (H15) en `schrijfOntwerp` (H9). `bron/doos.ts` toont de aansluiting. Geen kopie van een formule. |
| KD2 | De invoer van de doos is het **dichte boek van buiten**: kaft, borden, draad en verhoogd reliëf mee, naar boven op 0,5. De template telt zelf de speling erbij (H11.6, H11.7). |
| KD3 | `bron` in het bestand (BD4) bewaart het patroon, de titel, de rugmaat, de breedte en de dikte van het **boekblok**. Zo blijft de melding "dikte veranderd" werken. |
| KD4 | Te wijzigen: het model, de dikte van het grijsbord, en bij een chitsu "Dunne platen in linnen laten". De andere maten tonen een slotje. |
| KD5 | Een vlak zonder eigen keuze volgt het boek: sierpapier = voorplat, binnen = schutblad, linnen = materiaal onder de binding. De knop "Zoals het boek" zet een vlak terug. |
| KD6 | Het papier staat in het bestand met het nummer van de Papierlade (PL2). Boxbuilder toont dan dezelfde scan. |
| KD7 | De clamshell valt in 3D open tot de rug plat op de tafel ligt. In Boxbuilder draait alleen het deksel. Het bestand is gelijk. |
| KD8 | In "Boek in doos" is het boek dicht. |
| KD9 | Is het boek te dik voor een chitsu (`inhoud-te-dik` van de template), dan toont KaftCraft: "Te dik voor een chitsu: kies de clamshell". |

## 8. Reliëf (RL)

De kern is klaar: `bron/relief.ts`, met 12 tests. De bediening staat in `app.js` (`reliefDeel`, `reliefPijlen`, `sleepVorm`, `vormLijst`, `kiesMeer`, `zetGroep`).

| # | Regel |
| --- | --- |
| RL1 | Vormen: cirkel (ook ovaal), rechthoek, afgeronde rechthoek, veelhoek (3 tot en met 24 hoeken), ster, SVG. |
| RL2 | Een vorm heeft een midden (vanaf het midden van het veld), breedte, hoogte en draaiing. x naar rechts, y naar de kop, van buiten gezien. |
| RL3 | De reliëflaag is standaard 1 mm, één waarde voor het hele ontwerp. Verdiept: onderlaag = dikte van de plaat − reliëflaag; de plaat wordt niet dikker. Onderlaag < 0,5: melding. Reliëf aan twee kanten van één plaat telt twee bovenlagen. |
| RL4 | Zijpijl = één maat. Hoekpijl = beide maten in verhouding. Kruis = verplaatsen; het klikt vast in het midden. "Verhouding vast" staat aan bij een SVG. |
| RL5 | Een vorm blijft 5 van de rand. Op een bord smaller dan 25 is dat 20 % van de maat, ten minste 2. De kleinste vorm is 5. Geen reliëf op een bord van de kaft onder 9 of een plaat van de doos onder 12. |
| RL6 | SVG: alle paden samen zijn één vorm; ook rect, circle, ellipse en polygon. Alleen de lijnen tellen. Open lijnen vallen weg met een melding. Een lijn die zichzelf kruist, geeft een weigering. De parser is `svgpad.ts`. |
| RL7 | Even-oneven per soort: een vorm in een vorm van dezelfde soort ligt weer gelijk met de plaat. |
| RL8 | In 3D daalt de bekleding vanaf de snijrand en ligt na 1,9 × de laag op de bodem. In een smalle punt komt zij niet helemaal beneden. |
| RL9 | Meldingen: onderlaag te dun, twee vormen kruisen elkaar, vorm te smal, verdiepte vorm onder een verhoogde. |
| RL10 | Uitvoer: een verdiepte plaat krijgt twee codes (B1 onderlaag, B2 bovenlaag; bij de doos K3-1 en K3-2). Elke dikte heeft eigen vellen in het snijplan. De gebruiker kiest: de vorm snijden met de Cricut (buitenrand en vorm in één bestand) of met de hand. |
| RL11 | Per vlak met reliëf een blad met de snijmal op ware grootte en de werkstappen. Het blad noemt het aantal losse stukken. Past het bord niet op A4: een vel A3 in het snijbestand en de afstand tot de randen op het blad. |
| RL12 | Veld `relief` in het doosbestand: per plaat `plaat`, `zijvlak`, `laag` en `vormen`, in de assen van `papierAssen` (PR3). |
| RL13 | Verhoogd: de plaat blijft heel. De vorm is een extra laag. De bekleding ligt op 1,4 × de laag van de vorm weer plat. Een verhoogd stuk in een verdiepte vorm ligt gelijk met de plaat. Uitvoer: een plaat met code V (DV, K3-V), even groot als het bord, met de vorm erin gesneden. De rand is de mal bij het lijmen. |
| RL14 | Verhoogd kan op elk bord van de kaft en op de buitenkant van de doos (clamshell: bodem, rug, deksel; chitsu: bodem, bovenste klep, zijkanten). Niet aan de binnenkant en niet op een klep die onder een andere plaat ligt. |
| RL15 | Groep: twee of meer vormen op hetzelfde vlak. Kiezen met het vakje in de lijst of met Shift en een klik in 3D. Groeperen Ctrl+G, opheffen Ctrl+Shift+G. Een groep schaalt in verhouding om haar midden en draait per 90°. Een klik in 3D kiest de groep; een klik in de lijst kiest één vorm. In het bestand: veld `groep` bij elke vorm. |
| RL16 | Wordt een vlak kleiner, dan schuift of krimpt een vorm of groep vanzelf, in verhouding, zodat zij op het vlak blijft. |
| RL17 | Vlakken van de kaft: het plat, en bij een Notebook ook het klapdeel en het rugdeel, voor en achter. Niet de bindstrook. Bij Vast begint het veld voorbij de bindstrook. |
| RL18 | De maan in `vormen.js` is een voorbeeld van de mockup en komt niet in de app. De lijst "Uit een SVG" begint leeg en onthoudt de geladen vormen. |

## 9. Penseel (KP) en bediening

| # | Regel |
| --- | --- |
| KP1 | Hetzelfde papier nog een keer kiezen, Esc of × legt het penseel weg. Zonder penseel kiest een klik een deel. |
| KP2 | "In dit ontwerp" toont de gebruikte papieren. Toets 1 tot en met 9 = papier, 0 = gum. |
| KP3 | Gum: een optioneel deel gaat uit; een vlak van de doos wordt kaal; een ander deel houdt zijn papier. |
| KP4 | Een linnen scharnier neemt alleen linnen. |
| KP5 | Een klik op het staal in het zijpaneel zonder penseel neemt dat papier op. |
| KP6 | Met het penseel op het achterplat krijgt het achterplat een eigen papier. |
| KP7 | Garen werkt ook met het penseel. |

| # | Scherm |
| --- | --- |
| UI1 | Menubalk, knoppen, iconen, meldingen en dialogen zijn de gedeelde onderdelen uit `src/gedeeld/ui/raam/`. Kleuren alleen uit tokens. Licht en donker werken. |
| UI2 | Het scherm heeft links het palet, in het midden 3D met de schuif van de kaft of de doos, rechts de eigenschappen, onder de statusbalk. Volgorde en groepen zoals in de mockup. |
| UI3 | Ongedaan maken en opnieuw: ten minste 80 stappen. Slepen is één stap. Ctrl+Z werkt ook als een knop de focus heeft, niet in een tekstveld. |
| UI4 | Bestand: Nieuw, Openen…, Opslaan, Opslaan als…, Ontwerp kaft en doos…, Steekpatroon kiezen…, Garenlade openen…, Exporteren…, Doos opslaan als Boxbuilder-bestand…, Terug naar het startvenster. "Patronenmap koppelen" en "Papierlade koppelen" van de mockup vervallen: de Bibliotheek en de bestaande koppeling doen dat. |
| UI5 | Steekpatroon kiezen toont de patronen van de Bibliotheek, elke rugmaat een eigen regel, met een tekening en een zoekveld. |
| UI6 | Bewegingen volgen `prefers-reduced-motion`. Alles is met het toetsenbord te bedienen. |
| UI7 | Het hoofdmenu van Bound krijgt een derde kaart: KaftCraft, "Kaft, reliëf en doos bij je boek". De illustratie is het boek van StabApp (`illustratie/boek.ts`) met een kaft die open- en omslaat; zonder draadbeweging. De drie kaarten staan naast elkaar; onder 1000 px breed onder elkaar. |

## 10. Export (KE)

| # | Regel |
| --- | --- |
| KE1 | Gebruik de kern van Boxbuilder: Cricut (H25.15), grijsbord (H24), aftekenen (H6) en PDF. Alleen de bron van de delen is anders. `bron/export.ts` toont de aansluiting. |
| KE2 | Omslag 15 rondom. Hoek 45°, op 1,5 × c + 0,5 van de hoek van het bord (H2.1). |
| KE3 | Is er materiaal onder de binding, dan begint het papier op de rand daarvan. Het linnen loopt 5 door onder het papier. De hoekjes hebben ook 5 overlap. |
| KE4 | Schutblad: 3 kleiner aan elke kant. |
| KE5 | Codes: borden A, B, C …; bekleding P, onder de binding L, hoekjes H, schutblad S, kadogire K. |
| KE6 | Richting op het vel: standaard het motief zoals in 3D. Andere keuzes: looprichting langs de rug, of vrij. Melding als de bekende looprichting dwars op de rug loopt. |
| KE7 | Voorraad en vellen komen uit de Papierlade. Linnen zonder voorraad telt als rol. |
| KE8 | Grijsbord: A5, en A4 als het nodig is, of alleen A4. Looprichting langs de rug staat aan. |
| KE9 | Snijplan voor de Acropaq: elke snede loopt over de volle breedte van het stuk. De stap noemt de maat van de aanslag, de rand tegen de aanslag en het resultaat. Een snede langer dan 305 geeft een melding. |
| KE10 | Uitvoer: het snijdocument (PDF) en de map Cricut met een SVG per mat, op ware grootte. De app schrijft losse bestanden in een map, zoals het exportscherm van Boxbuilder, met dezelfde melding na de export. De ZIP van de mockup vervalt. |
| KE11 | De export gebruikt nooit de kleuren van het scherm (IN5) en volgt de taal van de app. |

## 11. Koppeling met StabApp (KS)

| # | Regel |
| --- | --- |
| KS1 | De opdracht heet "Ontwerp kaft en doos…" (EN: "Design cover and box…") in het menu van de Studio en van Export (`stab.ui.doos`). De oude namen verdwijnen in NL en EN, ook `koppeling.knop` en `koppeling.titel`. |
| KS2 | De opdracht opent het keuzemenu. Het vervangt de inhoud van `DoosVenster.svelte`. Het heeft twee kaarten: Clamshell en Chitsu (preset A). Gebruik `Templatekaart.svelte` met `kaartModel` (TK1 tot en met TK14). De doos op de kaart heeft de maat van het boekblok: rug × standaardbreedte (KS5) × dikte. Eén klik of Enter kiest en opent KaftCraft; een dubbelklik mag niet twee keer openen. Esc, × en een klik naast het venster sluiten zonder wijziging. De vraag naar de breedte vervalt. Hetzelfde menu staat in KaftCraft (Bestand, UI4). Daar verandert een keuze alleen het model van de doos en de weergave (Boek in doos); het ontwerp blijft. |
| KS3 | KaftCraft krijgt het patroon **zoals het nu op het scherm staat**, ook als het niet is opgeslagen (`d.naarPatroon()` in de Studio), met de gekozen rugmaat. |
| KS4 | De dikte van het boekblok komt uit `dikteVanPatroon` (laatste naaiproef, anders het patroon) of uit de optie dikte in Export, zoals nu. |
| KS5 | De breedte: eerst de breedte die de gebruiker voor dit patroon **en deze rugmaat** in KaftCraft koos (`bound.kaft.breedte.<patroon>.<maat>`). Anders de breedte van het oude venster (`bound.doos.breedte.<patroon>`), maar alleen als het patroon één rugmaat heeft: de oude sleutel kent de rugmaat niet. Anders KR11. |
| KS6 | Staan er in Export meer maten aan, dan gaat de maat mee die `doosVoorExport` nu ook kiest (de eerste). |
| KS7 | Is er geen ontwerp of heeft het patroon fouten, dan is de opdracht grijs, met de reden in de tooltip. |
| KS8 | `Module` krijgt de waarde `"kaft"`. `Bound.svelte` krijgt `naarKaft({ patroon, maat, dikte, doos })`; `doos` is `"clamshell"` of `"chitsuA"`. KaftCraft opent met een **nieuw** ontwerp in de weergave Boek in doos. |
| KS9 | **Terug naar StabApp zonder verlies.** `Bound.svelte` haalt een module nu weg bij een wissel. Dan gaat werk in de Studio verloren. Houd StabApp daarom geladen maar verborgen zolang KaftCraft vanuit StabApp is geopend. Een verborgen StabApp reageert niet op toetsen: geef `StabApp` een eigenschap `actief` die naar de drie schermen gaat (die hebben haar al). In KaftCraft staat dan "Terug naar StabApp Studio" bovenaan Bestand. |
| KS10 | De keuze "Onthoud mijn keuze" van het startvenster verandert niet door `naarKaft`. |
| KS11 | `kraagdoos` gaat uit `Doossoort` en `DOOSSOORTEN` in `boekdoos.ts` en uit `koppeling.soort.*`. De template blijft in Boxbuilder. Een oud bestand met `bron` en een doos met kraag opent nog. |
| KS12 | KaftCraft heeft ook "Doos openen in Boxbuilder" (Bestand). Het gebruikt het bestaande `naarDoos`. De directe weg van StabApp naar Boxbuilder is met KB24 immers weg. |

## 12. Tests

De tests bouwen hun ontwerpen in de code. Patronen: `tests/stab/referentie/patronen/` (dezelfde als in de mockup). De verwachte maten staan in `docs/ui-mockup-kaft/referentie.json`; kopieer het bestand in fase B naar `tests/kaft/referentie.json`. Een andere uitkomst is een fout in de app of een afwijking die dit plan noemt. Noem elke afwijking in het rapport.

**Snel (`npm test`, samen ten hoogste 10 s erbij; CW1 blijft 45 s):**

| # | Test |
| --- | --- |
| KT1 | `formaten`: elk patroon en elke rugmaat uit de referentie. KR11 voor 50, 60, 99, 105, 117, 148, 180, 210 en 297. |
| KT2 | `ontwerpen`: 96 ontwerpen. Keten, bindstrook, linnen, meldingen, borden en delen zijn gelijk (verschil ≤ 0,001). |
| KT3 | `dozen`: 8 dozen. Buitenmaat van het boek, buitenmaat van de doos en elk karton. |
| KT4 | KR10: het rugdeel met een verhoogde vorm: één kant 10,5; plat en rugdeel 12,5 (Tornado 210, T = 10; zie `KR10` in `boek.js`). KR12: de breedte blijft bij een ander scharnier. |
| KT5 | De draad: voor elk patroon geen gat zonder draad; begin en eind op het goede gat; met en zonder verborgen knoop. |
| KT6 | Het snijplan nagespeeld: elke snede over de volle breedte; het resultaat heeft de maten van de borden. |
| KT7 | Het bestand: schrijven en lezen geeft hetzelfde; een onbekend veld waarschuwt; een kapot bestand weigert met een reden. |
| KT8 | Het doosbestand: `leesOntwerp` zonder fout; `bron` klopt; `relief` blijft staan na lezen en schrijven in Boxbuilder (BS5). |
| KT9 | De 12 tests van het reliëf. De structuurtest van hoofdstuk 4. |

**Zwaar:** alle patronen × 4 omslagen × 3 diktes: de kaft gaat in geen stand door het blok of de binding (tolerantie 0,3); alle Cricut-bestanden komen door de bestaande controle; de hele PDF in NL en EN. Zet de zware tests van `tests/kaft/` in het script `test:zwaar:boxbuilder` van `package.json`, zodat de CI ze draait.

**Playwright (`tests/ui/kaft/`):**

| # | Test |
| --- | --- |
| KT10 | Studio, patroon van 210, opdracht, Chitsu: KaftCraft toont dat patroon, rug 210, breedte 148, de dikte van het patroon, chitsu A gekozen, en A, B en C in de keuze. |
| KT11 | Export, patroon van 297: breedte 210. Rug 148: breedte 105. |
| KT12 | Het keuzemenu: precies twee kaarten met een getekend beeld; aanwijzen en focus spelen de beweging; Esc verandert niets; geen doos met kraag. |
| KT13 | Wijzig het patroon in de Studio en sla niet op: KaftCraft toont de wijziging. Terug: de wijziging staat er nog. Een toets in KaftCraft verandert niets in de Studio. |
| KT14 | Twee patronen na elkaar: elke keer het juiste patroon. Een gekozen breedte komt terug voor hetzelfde patroon en dezelfde maat (KS5). |
| KT15 | Een patroon met fouten: de opdracht is grijs met de reden. |
| KT16 | Penseel in 3D en in het zijpaneel; gum; ongedaan maken. |
| KT17 | Reliëf: vorm toevoegen, slepen, veld, groeperen, SVG laden, weigering bij een lijn die zichzelf kruist. |
| KT18 | Opslaan, openen, exporteren; doos openen in Boxbuilder; een oud bestand van een doos met kraag openen in Boxbuilder. |
| KT19 | KaftCraft in licht en donker staat in de lijst van `tests/ui/helpers/schermen/`. |

**Bestaande tests die mogen veranderen.** Alleen deze, en het rapport noemt elke wijziging:

| Bestand | Waarom |
| --- | --- |
| `tests/koppeling/s7-boekdoos.test.ts` | het deel over de doos met kraag vervalt (KS11) |
| `tests/ui/stab.spec.ts` (N6), `tests/ui/helpers/schermen/stab.ts` | de dialoog is nu het keuzemenu |
| `tests/ui/start.spec.ts`, `tests/start/hoofdmenu.test.ts`, `tests/ui/helpers/schermen/start.ts` | drie kaarten in plaats van twee |
| `tests/start/s0-bound.test.ts` | de versie en de nieuwe module |
| `tests/ui/thema-licht.spec.ts-snapshots/` | alleen `stab-export-doos` en de beelden van het startvenster |
| `tests/gouden/tests.json` | alleen de namen van de vervallen en gewijzigde tests, bij STOP 2 |

## 13. Werkplan

| Fase | Wat | Klaar als |
| --- | --- | --- |
| **A. Controle** | Hoofdstuk 14. Nieuw bestand `docs/KaftCraft – regels.md` met de tabellen van hoofdstuk 5 tot en met 11. | **STOP 1:** ten hoogste vijf vragen (hoofdstuk 15) |
| **B. Kern** | `src/kaft/kern/`, `relief.ts`, het bestand, BS5 | KT1 tot en met KT9 groen |
| **C. 3D en scherm** | boek, draad, doos, schuif, palet, penseel, eigenschappen, ongedaan maken | KT16 groen; beelden naast `beelden/` van de mockup gelegd |
| **D. Reliëf** | 3D, pijlen, lijst, groepen, SVG | KT17 groen |
| **E. Export** | bladen, snijplan, Cricut, exportscherm | de zware tests groen |
| **F. Koppeling** | StabApp, keuzemenu, hoofdmenu, `.kaftcraft`, Boxbuilder | KT10 tot en met KT19 groen. **STOP 2:** de .msi en één PDF met een map Cricut |
| **G. Afronden** | opmerkingen, versie, changelog, `docs/kaart.md` (via `scripts/kaart.ts`), `docs/open.md`, statusbestand, `CLAUDE.md` (kaart van de mappen), pull request op "klaar" | CI groen, met de .msi |

| # | Regel voor de sessie |
| --- | --- |
| VP1 | **De meetlat.** Deel 1, 2 en 3 (de uitvoer van Boxbuilder) blijven gelijk na elke commit. Deel 4 wordt rood zodra `src/stab`, `src/start`, `src/koppeling`, `src/i18n` of `src-tauri` verandert; deze ronde moet daar zijn. Los dat zo op: leg de wijziging vast en zet in een eigen commit de hash van die commit in `tests/gouden/BASIS`. De gebruiker geeft daarvoor akkoord in de startprompt. De bestanden `kaarten.json` en `matrix.json` veranderen niet. |
| VP2 | Alleen deze bestaande code verandert: `src/start/`, `src/koppeling/boekdoos.ts`, `StabApp.svelte`, `DoosVenster.svelte`, de regel van het menu in `Studio.svelte` en `ExportScherm.svelte` van StabApp, `src/boxbuilder/kern/bestand.ts` en `ontwerp.ts` (BS5), de melding in de Studio van Boxbuilder, de twee taalbestanden, `src-tauri/tauri.conf.json`, `scripts/kaart.ts`, `package.json`, en in fase G de versiebestanden (skill `release`) en de documenten. Is meer nodig: het kleinste, in een eigen commit, en noem het. |
| VP3 | Geen nieuwe bibliotheek. three.js, fflate en zod zijn er al. |
| VP4 | De mockup gebruikt three.js r160, de app 0.187. Vergelijk kleur en licht met `beelden/`. |
| VP5 | Elke regel heeft een verwijzing in de code (`KC:…`) en een test. |
| VP6 | Tussen de stops wacht de sessie niet. Zij kiest haar voorstel, noemt het "voorlopig" en schrijft het in het statusbestand. |
| VP7 | Wel stoppen: een bestaande test buiten de lijst van hoofdstuk 12 moet anders; een regel botst met het regelboek; iets uit "Niet in 0.9.17" lijkt nodig. |
| VP8 | Blijft een fout na drie pogingen: in het statusbestand, en verder met de volgende stap die er niet van afhangt. |
| VP9 | De repo is openbaar. Zet geen eigen patronen, scans van papier of persoonlijke bestanden van de gebruiker in de repo. |

**Te proberen door de gebruiker bij STOP 2:** een boek maken vanuit StabApp; terug naar StabApp; papier leggen; reliëf laden uit een eigen SVG; opslaan en openen; de doos openen in Boxbuilder; één mat snijden in Design Space; één vel op de Acropaq.

## 14. Controle vóór de start (fase A)

```
git fetch origin
git diff --stat a2f7106 origin/main
```

Staat er meer dan dit plan kent: lees die wijziging eerst. Zoek daarna uit in de code. Wijkt iets af: meld het bij STOP 1, met een voorstel.

1. Draait `npm ci`, `npm run controle:snel` en de mockup in een browser?
2. Kan `bibliotheekopslag.svelte.ts` zonder wijziging door KaftCraft gebruikt worden, met `volgLade` en `werkbeeld`?
3. `Templatekaart.svelte` kiest bij een klik en opent bij een dubbelklik. Is één klik = openen mogelijk zonder wijziging aan de kaart (`onkies` opent, `onopen` doet niets)?
4. KS9: blijft een verborgen StabApp stil (toetsen, `window`-luisteraars, naaisimulatie, reservekopie)?
5. Hoe schrijft `ExportScherm.svelte` van Boxbuilder naar een map, en is dat deel te gebruiken zonder kopie?
6. Heeft `fs:scope` in `src-tauri/capabilities/default.json` iets nodig? Verwacht: nee, `$DOCUMENT/Bound/**` staat er al.
7. Welke test leest de lijst van vertaalsleutels of van modules, en staat niet in hoofdstuk 12?
8. Hoe komt de melding van BS5 in de statusbalk van Boxbuilder zonder een bestand van de lijst van ST5 te laten groeien?

## 15. Vragen bij STOP 1

De sessie mag een vraag vervangen door een vraag uit hoofdstuk 14 die zwaarder weegt. Ten hoogste vijf.

| # | Vraag | Voorstel |
| --- | --- | --- |
| 1 | Een eigen bestand `.kaftcraft` met het hele steekpatroon erin? | Ja (BS1, BS2). |
| 2 | KaftCraft als derde kaart in het hoofdmenu? | Ja (UI7). |
| 3 | De drie garens van de mockup meeleveren in de app? | Ja (GA3). |
| 4 | "Doos openen in Boxbuilder" in KaftCraft? | Ja (KS12). |
| 5 | Overlap 5 (KE3) en schutblad 3 kleiner (KE4)? | Ja; een proef beslist. |

## 16. Nog niet beproefd

Alles is gerekend en in de computer getest. Deze proeven doet de gebruiker. De uitkomst kan een standaardwaarde veranderen, niet de opbouw.

1. Notebook in karton, T = 10, c = 2, k = 7 (KR4), ook met een verhoogde vorm (KR10).
2. Linnen in een smalle punt van het reliëf (RL8) en 5 mm rand (RL5).
3. Grijsbord van 1 mm met de Cricut.
4. Eén mat in Design Space en één vel op de Acropaq.

## 17. Startprompt voor de cloudsessie

```
Ronde 0.9.17: KaftCraft, de derde module van Bound.

Het plan en de mockup staan op de branch plan-0.9.17. Haal hem eerst op:
git fetch origin main plan-0.9.17

Lees CLAUDE.md, docs/werkwijze.md, "docs/Bound – plan 0.9.17 KaftCraft.md",
docs/ui-mockup-kaft/LEESMIJ.md en "docs/Bound – regels kleur en thema.md".
Open de mockup in een browser en bekijk docs/ui-mockup-kaft/beelden/.
Lees uit het regelboek alleen H2.1, H5, H6, H9, H11.6, H11.7, H15, H16, H24 en H25.15,
via docs/regels-index.md. Lees geen ander plan.

Dit is werk van de maat groot. Maak de branch 0.9.17-kaftcraft van origin/main, neem de
commits van plan-0.9.17 over en open een concept-pull-request.

Begin met fase A (hoofdstuk 14). Stop daarna (STOP 1) met ten hoogste vijf vragen, elk met
een voorstel. Voer dan de fasen B tot en met G uit, met STOP 2 na F.
Bouw elke regel van hoofdstuk 5 tot en met 11. Bouw niets uit "Niet in 0.9.17" (hoofdstuk 3).

Vaste punten (VP1 tot en met VP9, hoofdstuk 13):
- De uitvoer van Boxbuilder blijft gelijk: deel 1, 2 en 3 van de meetlat.
- Akkoord: je mag de hash in tests/gouden/BASIS verzetten voor deze ronde, in een eigen
  commit. kaarten.json en matrix.json veranderen niet.
- Alleen de bestaande tests van de lijst in hoofdstuk 12 mogen veranderen.
- De maten zijn gelijk aan docs/ui-mockup-kaft/referentie.json.
- Codes van KaftCraft krijgen in de code het voorvoegsel KC:.
- Tussen de stops wacht je niet: kies je voorstel, noem het "voorlopig", schrijf het in
  docs/status/0.9.17-kaftcraft.md (ten hoogste 80 regels).
- De repo is openbaar: geen eigen bestanden van mij erin.
Je kunt niet bij mijn pc. Stuur een beeld dat ik moet zien in het gesprek.
Een rapport heeft ten hoogste 15 regels, in eenvoudig Nederlands.

Bij elke stop: wat ik moet beslissen of proberen. Bij STOP 2 ook een .msi uit de CI.
Push alleen naar 0.9.17-kaftcraft. Niets samenvoegen, geen tag, geen release.
```

### 17.1 Hervatprompt

Begin een cloudsessie op de branch `0.9.17-kaftcraft`.

```
Ronde 0.9.17, hervatten.
Lees docs/status/0.9.17-kaftcraft.md en "docs/Bound – plan 0.9.17 KaftCraft.md".
Draai npm ci en npm run controle:snel. Ga verder bij de eerste fase die niet "klaar" is.
Een fase die "bezig" was: git status en git log tonen of de commit er is; zo niet, begin
de fase opnieuw vanaf een schone werkmap. Alle regels en akkoorden van de startprompt
(hoofdstuk 17) gelden.
```
