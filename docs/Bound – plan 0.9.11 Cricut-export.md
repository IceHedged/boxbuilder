# Bound – plan 0.9.11: export voor de Cricut

30 december 2026. Status: alle keuzes gemaakt, klaar om te bouwen. Staat op de branch `plan-0.9.11`.

Is 0.9.11 bezet, neem dan het volgende nummer, ook in de naam van de branch.

**Bekeken:** GitHub `IceHedged/boxbuilder`, `main` op `c94858e1` (tag `v0.9.10`, 30 december). Er is niets in de repo veranderd.

**Omvang:** alle functies van het voorstel "Bound – voorstel Cricut-export" (in het project van de gebruiker) worden gebouwd, plus vouwkarton. Dit plan schrapt er geen. Buiten de ronde blijft alleen wat het voorstel zelf "later" noemt (hoofdstuk 10).

**Licht** betekent in dit plan: geen wijziging in bestaande code die niet nodig is, en alleen de zware tests die nodig zijn voor wat verandert. Het betekent niet: minder functies.

Dit plan staat op zichzelf: de cloudsessie heeft het voorstel niet nodig.

## 1. Kort

- Het exportscherm krijgt een regel **Cricut**. Die maakt per mat één SVG-snijbestand voor Cricut Design Space, en één PDF met de legkaarten.
- De invoer is wat Bound al heeft: de bestaande uitslagen van papier, linnen en vouwkarton, de bestaande stuklijst van het karton, en de vellen van het ontwerp. Niets daarvan wordt opnieuw berekend of veranderd.
- Een vorm die de gebruiker als SVG in Boxbuilder inlas voor een uitsnede van een inzet, komt vanzelf in het snijbestand van het vouwkarton.
- De Cricut-indeling is een eigen indeling in eigen bestanden. De bestaande indelingen, de PDF, de uitslagen in SVG en de handleiding veranderen niet.
- Hoofdregel: de rand van een vel is nooit een snijrand. Delen mogen wel een snijlijn delen.
- Twee schakelaars om te proeven: "Cricut snijdt de overmaten" en "Cricut snijdt de bogen".
- Zes stappen, één STOP.

## 2. Wat er wel en niet verandert

| Bestand | Wat |
|---|---|
| `src/boxbuilder/kern/cricut/` (nieuw) | De zuivere code, één bestand per stap van hoofdstuk 5. Geen DOM. |
| `src/boxbuilder/teken/cricutlegkaart.ts` (nieuw) | De legkaarten als SVG-tekst. |
| `src/boxbuilder/ui/export/cricut.ts` (nieuw) | Van de kern naar bestanden: de snijbestanden en de PDF met legkaarten. |
| `tests/modules/cricut/`, `tests/ui/cricut.spec.ts` (nieuw) | De tests van deze module. |
| `src/boxbuilder/ui/export/keuzes.ts` | De regel `cricut` en haar keuzes erbij. Standaard uit. |
| `src/boxbuilder/ui/export/ExportScherm.svelte` | De rij, de keuzes, het voorbeeld, de statusbalk en het opslaan, op dezelfde manier als de regel Kobo. Worden de keuzes te lang voor dit bestand, dan krijgen zij een eigen onderdeel `ui/export/CricutKeuzes.svelte`. |
| `src/i18n/nl.json`, `en.json` | De nieuwe sleutels. |
| Regelboek, `docs/regels-index.md`, `docs/kaart.md`, `CHANGELOG.md`, statusbestand | Paragraaf 25.15 en het verslag. |

**Niet aanraken:** `kern/uitslag.ts`, `kern/bekleding/`, `kern/papier.ts`, `kern/vouwkarton.ts`, `kern/indeling.ts`, `kern/kartonindeling.ts`, `kern/aftekenen.ts`, `kern/stuklijst.ts`, `kern/svgpad.ts`, `teken/uitslag.ts`, `pdf/`, elke vorm in `vormen/`, elke referentie, `tests/gouden/` (behalve `BASIS`, zie hoofdstuk 8). De Cricut-code mag zuivere functies uit deze bestanden aanroepen (CI7), maar wijzigt ze niet. Heeft zij iets anders nodig, dan krijgt zij een eigen functie in `kern/cricut/`.

Geen nieuwe bibliotheek. Is een wijziging buiten deze lijst toch nodig (bijvoorbeeld voor de submap van 6.1): doe alleen het kleinste dat nodig is, in een eigen commit, en noem het in het rapport.

## 3. Vaste feiten (gemeten, niet opnieuw onderzoeken)

| # | Feit |
|---|---|
| F1 | Mat klein: raster 304,8 × 304,8 mm, snijvlak 292,1 × 292,1 mm. Mat groot: raster 304,8 × 609,6 mm, snijvlak 292,1 × 596,9 mm. |
| F2 | Design Space leest 1 eenheid van een SVG als 1/72 inch en negeert `width`, `height` en de schaal van de `viewBox`. Getest op 30-12-2026: een bestand met coördinaten in punten kwam binnen op de goede maat. |
| F3 | Een pad met alleen een lijn (`fill="none"`) komt goed binnen, ook een open pad. Elke `<g>` wordt een groep in het lagenpaneel. De gebruiker zet een groep met één klik op een andere bewerking (Vouwlijn, Pen). De naam van elke groep is de `<title>` van het bestand, niet het `id`. |
| F4 | Na "Bijvoegen" blijven de delen op hun plaats ten opzichte van elkaar. Design Space zet het blok links boven op de mat. Aanname: 6,35 mm uit de rasterhoek (proef bij STOP). Is een blok groter dan 292 mm, dan kiest Design Space zelf de grote mat. |
| F5 | De machine is een Explore 4. Zij snijdt grijsbord met het Deep-Point Blade bijna door; de gebruiker snijdt het laatste deel met de hand. Mes in klem B, pen of rilpen in klem A (nog controleren op de machine). |
| F6 | Tekst (`<text>`) kan niet in het snijbestand. |

## 4. Regels (nieuwe paragraaf 25.15, voorvoegsels CR, CI en CM; alle drie zijn vrij in het regelboek)

### 4.1 Invoer en bewerking

| # | Regel |
|---|---|
| CI1 | **Apart.** De Cricut-indeling is een eigen indeling in eigen bestanden. De weergave Vellen, de aftekentekening, de print 1:1 en de PDF blijven de bestaande indelingen gebruiken (`deelIn`, `grijsbordVellen`). |
| CI2 | **Papier en linnen:** de bestaande uitslagen, zoals de kern ze nu maakt. Per uitslag: `contour`, `vouwlijnen`, `naDrogenSnijden`, `sneden`, `breedte`, `hoogte`, plus de code (P1…), de papiersoort en de looprichting die de bestaande export er al bij heeft. De export berekent geen uitslag opnieuw en verandert geen maat, omslag of flap. Eén uitzondering: de overmaat (CI8). |
| CI3 | **Grijsbord:** de kartondelen van de bestaande stuklijst (code, breedte, hoogte, dikte, aantal, looprichting per deel). Dezelfde lijst die `grijsbordPerDikte` nu krijgt. Eén groep per dikte. |
| CI4 | **Wat de export met een deel doet:** opschonen, de overmaat afsnijden (CI8), een kwartslag draaien (CR8), verschuiven naar zijn plaats. Niets anders. Teruggedraaid en teruggeschoven is de contour gelijk aan de exacte contour van de uitslag op ± 0,01 mm. |
| CI5 | **Lijnen.** Snijlijnen: de contour en de sneden (CI9, CI13). Rillijnen: alleen `vouwlijnen`. `hulpvouwen`, flapgegevens, afvalvlak en tekst gaan niet mee. |
| CI6 | **Gelijke vellen, eigen plaatsen.** De Cricut-indeling gebruikt dezelfde vellen als de bestaande indeling (CM1). De twee indelingen mogen een ander aantal vellen geven. De legkaart en het exportscherm zeggen dat het aantal van de Cricut-indeling geldt als de gebruiker met de Cricut snijdt. |
| CI7 | **Geen gedeelde code met gevolgen.** Aanroepen mag (bijvoorbeeld `rechteRanden`, `gedeeldeRand`), wijzigen niet. |
| CI8 | **Overmaat** (schakelaar CI11a). Een lijn uit `naDrogenSnijden` is een overmaatlijn als zij de contour verdeelt in een hoofddeel en een strook van ten hoogste de overmaat breed (`OVERMAAT`, `STROOK_OVERMAAT`, H3). Aan: de export snijdt de contour af op elke overmaatlijn; de strook vervalt, de overmaatlijn wordt de rand. De bestaande uitslag verandert niet. |
| CI9 | **Sneden in het vel** (schakelaar CI11b), bij papier en linnen. Elke lijn uit `naDrogenSnijden` die geen overmaatlijn is (de sneden bij een boog en de sneden van een binnenkruis), en elke lijn uit `sneden` (BK1, de inkeping van 45° bij een opening). Aan: zij staan als open paden in de groep `snijden`, op hun plaats en even lang als in de uitslag. De export verlengt of verkort geen snede. Voor CR2 telt een snede als een gewoon lijnstuk. |
| CI10 | **Controle op een los stuk.** Verdelen de sneden van CI9 samen met de contour een deel in twee losse stukken, dan meldt de export het deel en laat hij de sneden van dat deel weg. |
| CI11 | **Twee schakelaars**, los van elkaar, voor de hele export. Standaard: beide aan. Bound onthoudt elke stand bij de andere keuzes van Export. De eerste pagina van de legkaarten en elke legkaart noemen beide standen. |
| CI11a | **"Cricut snijdt de overmaten".** Aan: CI8 geldt. Uit: de contour van de bestaande uitslag, met de overmaat. De maat van een deel met overmaat verschilt 2 mm tussen de standen; de indeling kan daardoor verschillen. |
| CI11b | **"Cricut snijdt de bogen".** Aan: CI9 geldt. Uit: geen sneden van papier en linnen in het snijbestand. Deze schakelaar verandert de maat van geen deel en dus de indeling niet. |

### 4.2 Het snijbestand

| # | Regel |
|---|---|
| CR1 | **Velrand.** Geen snijlijn op of buiten de rand van het vel. Elke snijlijn ligt ten minste `rand` binnen het vel. Standaard: `rand` = 10 mm. Minimum: 6,35 mm. De gebruiker kiest `rand` per materiaal. |
| CR2 | **Gedeelde snijlijn.** Standaard liggen delen tegen elkaar (`tussen` = 0). Een lijnstuk dat twee delen delen, staat één keer in het bestand. Lijnstukken op dezelfde rechte die elkaar raken of overlappen, worden één doorlopende lijn. Een deel zonder gedeelde rand blijft één gesloten pad. De gebruiker kan per materiaal een `tussen` groter dan 0 kiezen. |
| CR2a | **Bijna gedeeld.** Twee evenwijdige snijlijnen vallen samen of liggen ten minste 3 mm uit elkaar. De indeling schuift een deel tot de lijnen samenvallen. |
| CR3 | **Snijvlak.** Het snijblok is ten hoogste 292,1 × 292,1 mm (klein) of 292,1 × 596,9 mm (groot). |
| CR4 | **Vel op de mat.** De linkerbovenhoek van het vel ligt op de rasterhoek van de mat. Het snijblok begint 6,35 mm uit die hoek (F4). |
| CR5 | **Ankersnede.** Het eerste pad van het blok is een snede van (0, 0) naar (2, 2) mm, in het afval. Het eerste deel ligt `rand` − 6,35 mm verder in x en in y. Zo ligt elk deel `rand` van de velrand, ook als Design Space het blok zelf plaatst. |
| CR6 | **Eenheid.** Coördinaten in punten (mm × 72 / 25,4), drie decimalen. `width` en `height` in mm, `viewBox` in punten. |
| CR7 | **Lagen.** `<svg>`, `<title>`, en de groepen `snijden` (lijn `#000000`), `rillen` (`#0096d6`) en `schrijven` (`#00a651`). Alleen `<path>` met `M`, `L`, `Z`, `fill="none"`. Geen tekst, `<use>`, `transform` of streeppatroon. Een eigen `<title>` per groep: zie de proef bij STOP (F3). |
| CR7a | **Code op het grijsbord.** Elk kartondeel krijgt zijn code (A, BZ1, ZA12) in lijnletters in de groep `schrijven`: paden van één lijn uit een eigen tabel (A–Z, 0–9; bijlage), hoogte 5 mm, midden op het deel, een kwartslag gedraaid als het deel hoger is dan breed. Past de code niet (deel smaller dan 8 mm), dan staat hij alleen op de legkaart. De gebruiker zet de groep op Tekenen › Pen. De keuze "code met de pen" kan uit. Papier, linnen en vouwkarton krijgen geen code in het bestand; hun code staat op de legkaart. |
| CR8 | **Draaien.** Een deel mag een kwartslag draaien als het daardoor past. Alle delen met een looprichting op één mat hebben na het draaien dezelfde looprichting. De legkaart toont die richting voor het vel. Bron: `Vel.looprichting`, de looprichting van het deel en `ontwerp.looprichting` (LP1). Zonder looprichting van het vel is draaien vrij. |
| CR9 | **Past niet.** Een deel dat op geen mat past, komt in geen snijbestand. De export meldt het met code, maat en reden. Het deel blijft op de aftekentekening. |
| CR10 | **Smalle rand.** Past een deel alleen met een velrand kleiner dan `rand`, maar ten minste 6,35 mm, dan krijgt het een eigen mat en een melding. |
| CR11 | **Grijsbord.** Mes: Deep-Point Blade. Geen vouwlijnen. Wel de groep `schrijven`. De legkaart noemt het materiaal dat de gebruiker in Design Space kiest: een tekstveld per materiaal onder de regel Cricut, leeg als standaard (besluit V3). Leeg: de legkaart noemt geen materiaal. |
| CR12 | **Gelijke matten.** Zijn twee matten gelijk, dan maakt de export één bestand en zegt de legkaart "2× snijden", met de codes van beide. |
| CR13 | **Bestaand gedrag.** Met de regel Cricut uit is elke uitvoer gelijk aan nu. Met de regel aan komen er alleen bestanden bij. |

### 4.3 Vellen en matten

De mat volgt uit het vel, niet andersom.

| # | Regel |
|---|---|
| CM1 | **Vellen.** Papier en linnen: `papiersoorten[].vellen` zoals in het ontwerp. Vouwkarton: de vellen van `vouwkartonVan` (de papiersoort van het ontwerp, anders de standaard van 500 × 700). Grijsbord: `grijsbord.formaten` met hun `voorraad` (GB2). De export leest of schrijft geen bestand van de papierlade. |
| CM2 | **Stuk te groot.** Een stuk breder dan 304,8 mm of langer dan 609,6 mm past niet op een mat. De gebruiker snijdt er eerst een matstuk uit (CM9). Een rol telt als een stuk van 304,8 × 609,6 mm. |
| CM3 | **Mat bij het vel.** Een stuk tot en met 304,8 mm lang: mat klein. Langer: mat groot. |
| CM4 | **Bruikbaar vlak.** Het stuk min `rand` aan elke zijde, en niet groter dan het snijvlak. |
| CM5 | **Vullen.** De export verdeelt de delen zo over de stukken dat het verbruikte oppervlak het kleinst is. Het kleinste stuk waarin een snijblok met `rand` past, gaat eerst; zo raken reststukken eerst op. Bij een gelijk oppervlak: de minste matten, daarna de kleinste totale lengte van de snijlijnen. Delen met gelijke maten liggen in één rij of kolom, zodat lange doorlopende snijlijnen ontstaan. |
| CM6 | **Vastzetten.** De gebruiker kiest per materiaal: automatisch (standaard), alleen klein of alleen groot. Bij "alleen klein" rekent de export een lang vel als stukken van 304,8 mm; de legkaart zegt dat. Bij "alleen groot" gaat een kort vel op de grote mat. |
| CM7 | **Mat ontbreekt.** Past een deel wel op de grote mat, maar staat die uit of is geen vel lang genoeg, dan komt het deel in de lijst "past niet" (CR9) met die reden. |
| CM8 | **Gelijk aan Design Space.** Bij een klein blok op een lang vel kiest Design Space de kleine mat. Dat is geen fout: de rasterhoek en de plaats van het blok zijn gelijk. De legkaart toont de mat van CM3. |
| CM9 | **Matstuk.** Het snijblok plus `rand` aan elke zijde, ten hoogste 304,8 × 609,6 mm. De gebruiker snijdt het uit een hoek van het vel, met twee rechte sneden. De legkaart toont het vel, het matstuk, de looprichting en de twee reststukken met hun maat. De export kiest de hoek en de richting die het grootste reststuk geven. |
| CM10 | **Tekort.** Zijn de vellen te klein voor alle delen van een materiaal, dan maakt de export de bestanden voor wat past en meldt per materiaal wat ontbreekt (oppervlak en de delen). |

### 4.4 Aansluiting op de papierlade (regels 26.9, gebouwd in 0.9.10)

| Wat er is | Hoe de Cricut-export het gebruikt |
|---|---|
| PL8: Bound schrijft niets in de papierlade. | De export boekt niets af. De legkaart geeft per mat het gebruikte stuk en de twee reststukken (CM9): de gegevens die het formulier "Gebruiken" van de papierlade vraagt. |
| PL10: "Reken met wat er ligt" zet de stukken als vellen in het ontwerp (`uitVoorraad`). | Met `uitVoorraad` zijn de vellen de echte stukken (CM5: kleinste stuk eerst). Zonder: één heel vel; de legkaart meldt dat de voorraad niet is meegerekend. |
| PL6: velmaat onbekend geeft geen vel. | Linnen: de standaardbaan telt als rol (CM2). Papier zonder vel: geen snijbestand, met de melding "geen maat". |

### 4.5 Vouwkarton en de ingelezen SVG (besluit van de gebruiker, 30-12-2026)

Vouwkarton is het dunne karton van de gevouwen inzet (hoofdstuk 29 van het regelboek). Voorbeeld van de gebruiker, "Inzet met eigen vorm": één deel VK1 van 192 × 192 mm op een vel van 500 × 700 mm, met vier rillijnen, vier schuine hoeken en vijf uitsnedes in een eigen vorm. De eigen vorm is in Boxbuilder ingelezen als SVG (regels SV1–SV11, `kern/svgpad.ts`).

| # | Regel |
|---|---|
| CI12 | **Invoer.** De delen van `berekenVouwkarton`: per vouwkarton elk `PapierDeel` met `label` (VK1), `looprichting` en `uitslag` (`vouwkartonUitslag`). Dezelfde vorm van gegevens als papier (CI2). Eén groep per vouwkarton. |
| CI13 | **Lijnen.** Snijlijnen: de `contour` en alle `sneden` van de uitslag. Bij vouwkarton zijn de `sneden` de uitsnedes; de Cricut snijdt ze **altijd**, los van de schakelaar "bogen" (CI11b). Rillijnen: de `vouwlijnen`, dus ook de rillijnen van de lippen van een uitsnede. Vouwkarton heeft geen overmaat. |
| CI14 | **De ingelezen SVG.** De export leest geen SVG-bestand. Bound bewaart een ingelezen vorm als veelhoek in mm (SV5, SV8: afwijking ten hoogste 0,2 mm, ten hoogste 120 punten). Die veelhoek staat al in `sneden` van de uitslag en komt zo in het snijbestand: zelfde punten, zelfde plaats, geen nieuwe vereenvoudiging. Een latere wijziging van de vorm in Boxbuilder staat bij de volgende export in het snijbestand. |
| CI15 | **Aansluitende stukjes worden één pad.** De uitslag bewaart een uitsnede als losse lijnstukjes. De export voegt lijnstukjes waarvan het eind op het begin van het volgende ligt, samen tot één pad; komt het pad terug op zijn begin, dan sluit het met `Z`. Zo snijdt het mes een uitsnede in één gang. Dit geldt voor alle sneden (ook CI9). |
| CI16 | **Code en gereedschap.** Mes en rilpen, zoals papier. De code (VK1) staat alleen op de legkaart, niet in het snijbestand: de rilpen en de pen gebruiken dezelfde klem (F5). |
| CI17 | **Looprichting.** CR8 geldt: de lange rillijnen blijven evenwijdig aan de looprichting van het vel (V147). |

De andere regels gelden zonder wijziging: de velrand (CR1), het matstuk uit het vel van 500 × 700 (CM9), de legkaart, de controle van stap 8.

Het voorbeeld laat ook drie andere dingen zien, goed voor de tests: "Strook rondom" (647 × 61 mm, met de overmaatlijnen x 645 en y 59) is ook zonder overmaat langer dan het snijvlak en komt in "past niet" (CR9); "Linnen – Kast buiten" (452,5 × 196,5) en "Vel – Kast binnen" (430,5 × 162,5) passen alleen op de grote mat.

## 5. De stappen in de kern (`kern/cricut/`, elk een zuivere functie)

| Stap | Invoer → uitvoer | Inhoud |
|---|---|---|
| 1. Verzamelen | ontwerp → delen | CI2, CI3 en CI12. Geen nieuwe berekening. |
| 2. Opschonen en bewerken | deel → deel | Dubbele punten weg, punten op een rechte lijn weg, contour gesloten, vouwlijnen ingekort tot binnen de contour. Overmaat en sneden volgens CI8, CI9, CI10, CI13. |
| 3. Groeperen | delen → groepen | Eén groep per materiaal. Elke groep krijgt een profiel: de vellen (CM1, CM2), de mat (CM3, CM6), `rand`, `tussen`, gereedschap (mes, rilpen, pen). |
| 4. Toetsen | deel + profiel → past / past gedraaid / smalle rand / past niet | Tegen het grootste bruikbare vlak (CM4). CR3, CR8, CR9, CR10, CM7. |
| 5. Plaatsen | delen + vellen → plaatsen | CM5 en CM9, met CR2, CR2a, CR8. Daarna CR12. Het prototype van de mockups (eenvoudige skyline, mat met de hand gekozen) is hiervoor te zwak: probeer een vaste, kleine reeks indelingen (volgorden en draaiingen) en kies de beste volgens CM5. De uitkomst is voor dezelfde invoer altijd dezelfde. |
| 5a. Snijlijnen | contouren → lijnstukken | Verdeel elke contour in lijnstukken. Voeg lijnstukken op dezelfde rechte samen (vereniging van intervallen). Resultaat: gesloten contouren zonder gedeelde rand, plus doorlopende lijnen. Sneden: aansluitende stukjes tot één pad (CI15). |
| 5b. Codes | kartondelen → lijnletters | CR7a. |
| 6. Schrijven | mat → snijbestand | CR5, CR6, CR7. |
| 7. Legkaart | mat → pagina | Hoofdstuk 6.2. |
| 8. Controle | snijbestand → goed / fout | Lees de geschreven tekst terug. Toets CR1, CR2, CR3 en CR6 op de geometrie. Bij een fout: geen export van dat bestand, wel een melding. |

## 6. Uitvoer en bediening

### 6.1 Bestanden

Map: `<ontwerp>/Cricut/`, in de map van de export.

- `<ontwerp> – Cricut – <materiaal> – mat <n> (klein|groot).svg`: het snijbestand.
- `<ontwerp> – Cricut – legkaarten.pdf`: één pagina per mat, met vooraan een pagina met de lijst van matten, de stukken die nodig zijn, de standen van de schakelaars en de delen die niet passen of ontbreken.

De PDF komt langs de bestaande weg van SVG naar PDF (aanroepen, niet wijzigen).

### 6.2 De legkaart

In de taal van de export. Kop: materiaal, mat, maat van het stuk, maat van het snijblok, de standen van de twee schakelaars, het materiaal in Design Space (CR11). Tekening: de mat met raster, het stuk, de grens van het snijvlak, de delen met hun code, de looprichting van het vel, de pijl "deze kant gaat de machine in". De meldingen van die mat. Bij een matstuk: het vel met het matstuk en de twee reststukken (CM9). "2× snijden" (CR12). Bij een vel zonder overmaat gesneden: "Zonder overmaat gesneden: de handeling 'gelijk snijden' vervalt." Bij een vel met sneden: "De sneden zijn al gemaakt." Zonder `uitVoorraad`: de melding van 4.4. De zin van CI6. De vier handelingen in Design Space:

1. Uploaden › Afbeelding uploaden › kies het bestand › Uploaden.
2. Papier, linnen en vouwkarton: kies in Lagen de groep met de vouwlijnen en zet de bewerking op Vouwlijn. Grijsbord: kies de groep met de codes en zet de bewerking op Tekenen › Pen.
3. Kies alles. Klik op Bijvoegen.
4. Klik op Maken. Leg het vel volgens de legkaart op de mat.

### 6.3 In het exportscherm

Nieuwe regel **Cricut** met een schakelaar (EX2). Standaard uit. Onder de regel, alleen als hij aan staat:

- per materiaal: de vellen van het ontwerp (alleen lezen; wijzigen doet de gebruiker in het papierpaneel of het paneel Grijsbord), de mat (automatisch, alleen klein, alleen groot; CM6), `rand`, delen tegen elkaar (standaard) of een afstand `tussen`, en het tekstveld "Materiaal in Design Space" (CR11);
- grijsbord: aan of uit; code met de pen: aan of uit;
- de schakelaar "Cricut snijdt de overmaten" (CI11a);
- de schakelaar "Cricut snijdt de bogen" (CI11b).

Het voorbeeld toont de legkaarten. De statusbalk toont het aantal matten en het aantal delen dat niet past. Het scherm zegt welk aantal vellen geldt (CI6). Staat alleen Cricut aan, dan werkt Exporteren ook. Afdrukken slaat de legkaarten over. Bound onthoudt alle keuzes.

## 7. Tests

Alles in `tests/modules/cricut/`. Geen nieuwe fixtures: de tests bouwen hun ontwerpen in de code, uit bestaande templates en referenties (een zwenkdoos; een ontwerp met een band, een strook, een binnenkruis met sneden en een boog; een ontwerp met een inzet en een uitsnede uit een ingelezen SVG).

**Snel (bij `npm test`):**

- CR6: de maat van het blok, in punten × 25,4 / 72, is de berekende maat op ± 0,01 mm.
- CR1: de kleinste afstand van een snijlijn tot de velrand is ≥ `rand`, of de melding van CR10 bestaat. Ook met een andere `rand`.
- CR2: geen lijnstuk staat twee keer in een bestand, ook niet voor een deel; elke rand van elk deel ligt op een snijlijn; twee delen overlappen niet. Met `tussen` 5: de kleinste afstand tussen twee delen is ≥ 5.
- CR2a: geen twee evenwijdige snijlijnen dichter dan 3 mm bij elkaar.
- CR3: geen blok groter dan het snijvlak.
- CR7: het bestand bevat alleen `svg`, `title`, `g` en `path`.
- CR7a: elk kartondeel breder dan 8 mm heeft zijn code binnen zijn contour, ten minste 2 mm van elke snijlijn. Met "code met de pen" uit is er geen groep `schrijven`.
- CR8: op een vel met een looprichting hebben alle delen met een looprichting na het draaien dezelfde looprichting.
- CR9: een deel van 492 × 334 staat in "past niet" en in geen bestand. Een strook van 647 × 61 met overmaatlijnen op 645 en 59 staat met beide standen van CI11a in "past niet".
- CR11: de tekst van het veld "Materiaal in Design Space" staat op de legkaart; leeg geeft geen regel.
- CR12: twee gelijke matten geven één bestand en "2× snijden".
- CI1, CR13: met de regel aan en uit geven `maakHandleidingVan`, de aftekentekening, de print 1:1 en de uitslagen in SVG dezelfde inhoud.
- CI4: contour en vouwlijnen zijn, teruggedraaid en teruggeschoven, gelijk aan de uitslag op ± 0,01 mm.
- CI5: geen lijn uit `hulpvouwen` in het bestand.
- CI8: een band en een strook hebben elk hun overmaatlijn; het deel is precies de overmaat korter; de rand ligt op de overmaatlijn; het oppervlak is dat van de uitslag min de strook.
- CI9: elke snede staat één keer in de groep `snijden`, met dezelfde eindpunten als in de uitslag; bij een boog is het aantal sneden gelijk aan het aantal in de uitslag. Een inkeping uit `sneden` (BK1) volgt de schakelaar "bogen".
- CI8 en CI9 samen: de overmaatlijn wordt de rand en de sneden blijven sneden.
- CI10: een proefdeel waarvan twee sneden een hoek afsnijden, geeft de melding en een bestand zonder die sneden.
- CI11: de vier combinaties op het ontwerp met band en boog. CI11b verandert geen plaats. Met CI11a uit en CI11b aan liggen de sneden op dezelfde plaats in het deel. Op een ontwerp zonder overmaat en zonder sneden geeft elke combinatie byte voor byte dezelfde snijbestanden. Beide standen staan op elke legkaart.
- CI12: een ontwerp met een inzet geeft een snijbestand voor het vouwkarton, met de groepen `snijden` en `rillen` en geen groep `schrijven`.
- CI13: met de schakelaar "bogen" uit staan alle uitsnedes van het vouwkarton nog in het bestand; de sneden van het papier in hetzelfde ontwerp niet. Elke rillijn van een lip staat in de groep `rillen`.
- CI14: een inzet met een uitsnede uit een ingelezen SVG (een bestaand bestand uit `tests/fixtures/svg/`): de punten van de uitsnede in het snijbestand zijn, teruggezet, gelijk aan de punten in `sneden` op ± 0,01 mm, en het aantal punten is gelijk.
- CI15: elke gesloten uitsnede is één gesloten pad; het aantal paden van de uitsnedes is gelijk aan het aantal uitsnedes.
- CI17: op een vel met looprichting liggen de lange rillijnen evenwijdig aan de looprichting.
- CM3: 210 × 297 geeft klein; 304,8 × 609,6 geeft groot.
- CM5: de zwenkdoos met alleen vellen van 304,8 × 304,8 gebruikt niet meer vellen dan zes voor het sierpapier en het binnenpapier samen; een binnenkruis van 424 × 266 staat dan in "past niet" met de reden van CM7. Vellen 290 × 410, 260 × 120 en 120 × 140 met een blok van 100 × 100: het stuk van 120 × 140.
- CM6: met "alleen klein" bevat geen bestand een blok langer dan 292,1 mm.
- CM9: vel 500 × 700 en blok 264,65 × 484,15 geven matstuk 284,65 × 504,15 en twee reststukken met samen het oppervlak van vel min matstuk. Een deel van 192 × 192 op een vel van 500 × 700 geeft een matstuk van 212 × 212 en mat klein.
- CM10: te weinig vellen geeft de bestanden voor wat past en de melding met de delen die ontbreken.
- Stap 8: een snijbestand met een met opzet verschoven deel (buiten de rand) wordt geweigerd.
- 4.4: de export roept geen functie aan die een bestand van de papierlade leest of schrijft.

**Zwaar, één bestand (`alle-kaarten.zwaar.test.ts`):** alle referentiekaarten door de export, met de schakelaar voor de overmaten aan en uit. Toets: geen fout, CR1, CR2 (geen dubbel lijnstuk), CR3, en stap 8 slaagt.

**Playwright, één bestand (`tests/ui/cricut.spec.ts`):** met alleen Cricut aan geeft Exporteren de snijbestanden en de PDF met legkaarten in de map `Cricut`; alle keuzes blijven na opnieuw laden; de statusbalk toont de matten en "past niet"; met Cricut uit zijn de bestanden gelijk aan nu.

**Wat draait wanneer:**

| Moment | Opdracht |
|---|---|
| Na elke commit die `src/boxbuilder/` raakt | `npx vitest run tests/modules/cricut` en `npm run meetlat:klein` |
| Eind van stap B, C, D en E | `npm run controle:snel` |
| Eén keer, eind van stap E | het zware bestand van deze module, `npx playwright test tests/ui/cricut.spec.ts` en het bestaande bestand met de tests van het exportscherm |
| Bij STOP | "Run workflow" in GitHub. Dat is nodig voor de .msi (CW6) en draait daarbij alles één keer. |

Niet lokaal draaien: `controle:volledig`, `test:zwaar`, `test:zwaar:boxbuilder`, `test:matrix` en de hele meetlat. De ronde raakt de kern, de vormen en de handleiding niet; `meetlat:klein` bewaakt dat. Dit wijkt af van `docs/werkwijze.md`, op verzoek van de gebruiker. Is `meetlat:klein` niet gelijk: stop, zoek de oorzaak, draai dan pas meer.

## 8. Werkplan

| Stap | Wat | Klaar als |
|---|---|---|
| **A. Controle en regels** | Hoofdstuk 9. Paragraaf 25.15 in het regelboek, `regels-index.md`. | De regels staan erin; de controle is leeg of gemeld. |
| **B. Invoer en bewerking** | Stap 1 tot en met 4 van hoofdstuk 5. | Hun snelle tests groen; `meetlat:klein` gelijk. |
| **C. Indeling** | Stap 5 en 5a. | De tests van CR2, CR2a, CR8, CR12, CI15 en CM groen. |
| **D. Uitvoer** | Stap 5b, 6, 7 en 8, en de PDF met legkaarten. | Alle snelle tests groen. |
| **E. Scherm** | `keuzes.ts`, `ExportScherm.svelte`, vertalingen, `docs/kaart.md`. | Playwright en het zware bestand groen; `controle:snel` groen. |
| **STOP** | De gebruiker probeert de .msi en de Cricut (lijst hieronder) en geeft akkoord op het verzetten van `tests/gouden/BASIS`. | Akkoord. |
| **F. Afronden** | Versie 0.9.11, changelog, statusbestand, open punten, pull request op "klaar". | CI groen, met de .msi. |

**`BASIS`.** Het regelboek en `src/i18n` staan in het verboden gebied van de meetlat. Deel 4 meldt daarom een verschil zodra stap A en E er zijn. Dat is verwacht. De basislijn zelf verandert niet. Verzet `BASIS` één keer, in een eigen commit, na het akkoord bij STOP.

**Te proberen bij STOP:**

1. Een bestaand ontwerp exporteren met Cricut uit: dezelfde bestanden als in 0.9.10.
2. De zwenkdoos exporteren met Cricut aan. Eén snijbestand uploaden: de maat in Design Space is de maat op de legkaart.
3. Proefsnede op gewoon papier, mat klein: meet de ankersnede vanaf de hoek van het vel (verwacht 6,35 mm) en de rand tot het eerste deel (verwacht `rand`). Is 10 mm genoeg?
4. Proefsnede met vouwlijnen: ligt de ril aan de goede kant van het papier?
5. Twee delen met een gedeelde snijlijn op papier: blijven de delen goed liggen?
6. Grijsbord met code: schrijft de machine de codes vóór het snijden? Zit de pen in klem A?
7. Hebben de groepen in Design Space een eigen naam (CR7, F3)?
8. Een ontwerp met een band en een boog, met elke combinatie van de schakelaars: wat werkt het handigst? Liggen de sneden na het lijmen op de goede plaats?
9. Een papier met "Reken met wat er ligt" en een vel van 500 × 700: klopt het matstuk, en kunt u de reststukken zo in de papierlade afboeken?
10. "Alleen klein" voor één materiaal, en een eigen `rand` en `tussen`: de legkaart en de bestanden volgen de keuze.
11. "Inzet met eigen vorm": het snijbestand van het vouwkarton op de Cricut. Snijdt het mes elke uitsnede in één gang? Is de vorm glad genoeg (zij is een veelhoek, CI14)? Liggen de rillijnen aan de goede kant? Past het voorwerp?

## 9. Controle vóór de start, en de besluiten

```
git fetch origin
git diff --stat v0.9.10 origin/main -- src/boxbuilder/ui/export src/boxbuilder/kern/uitslag.ts src/boxbuilder/kern/bekleding/uitslagen.ts src/boxbuilder/kern/papier.ts src/boxbuilder/kern/vouwkarton.ts src/boxbuilder/kern/aftekenen.ts src/boxbuilder/kern/stuklijst.ts src/boxbuilder/kern/kartonindeling.ts src/boxbuilder/kern/papierlade.ts src/i18n
```

Verwacht: leeg. Staat er iets in de lijst: lees die wijziging eerst en pas dit plan aan.

Zoek daarna uit in de code, vóór stap B. Wijkt iets af van dit plan: stop en meld het.

1. **CI2.** Welke weg geeft voor elk vel van de handleiding de uitslag met zijn code (P1…), papiersoort en looprichting: `berekenPapier` (`PapierDeel` met `label` en `uitslag`) of `uitslagenPerVlak` (de weg van de uitslagen in SVG)? Geven de twee een andere uitslag voor hetzelfde vel: stop.
2. **CI8.** Klopt de toets voor een overmaatlijn op elke uitslag met overmaat (`bouwBand`, `bouwStrook`, `kern/bekleding/vormen.ts`)? Tel in alle referentiekaarten de lijnen in `naDrogenSnijden` die overmaatlijn zijn en die snede zijn; zet de twee getallen in het statusbestand.
3. **6.1.** Kan de export nu in een submap schrijven, en een PDF maken uit eigen SVG-pagina's, zonder wijziging in `pdf/` of `src-tauri/`? Zo niet: meld wat het kleinste is dat nodig is, vóór je het doet.
4. **CI13, CI15.** Staan de punten van een uitsnede in `sneden` in de volgorde van de omtrek, zodat aansluitende stukjes één pad geven? Heeft een uitsnede met lippen open sneden (geen gesloten vorm)? Meld wat je vindt; open sneden blijven open paden.

**Besluiten van de gebruiker op 30-12-2026** (het voorstel zei hier niets over):

| # | Vraag | Besluit |
|---|---|---|
| V1 | Doet vouwkarton mee in de Cricut-export? | Ja, met de uitsnedes van een ingelezen SVG (4.5). |
| V2 | Een uitslag van papier kan naast `naDrogenSnijden` ook losse sneden hebben (`Uitslagdeel.sneden`, BK1: de inkeping van 45° bij een opening). Vallen die onder de schakelaar "bogen"? | Ja, voor papier en linnen (CI9, CI11b). Voor vouwkarton geldt CI13. |
| V3 | De legkaart noemt het materiaal dat de gebruiker in Design Space kiest. Waar komt die naam vandaan? | Een tekstveld per materiaal onder de regel Cricut, leeg als standaard (CR11). Bound onthoudt de tekst. |

## 10. Niet in deze ronde (alleen wat het voorstel zelf "later" noemt)

- Een deel dat op geen mat past, in twee stukken delen met een naad.
- Snijlijnen van contouren ketenen tot lange paden, zodat het mes minder vaak optilt. Het samenvoegen van de stukjes van een snede (CI15) hoort wel bij deze ronde.
- De oorspronkelijke krommen van een ingelezen SVG in het snijbestand. Bound bewaart de vorm als veelhoek, niet het SVG (SV8); dat veranderen is een wijziging in de kern.
- Afboeken in de papierlade vanuit Bound.
- Een eigen versie van de handleiding. De legkaart noemt de standen en de vervallen handelingen (6.2).
- Codes op papier, linnen en vouwkarton in het snijbestand (alleen op de legkaart).
- Na de proeven: `rand` vastleggen in het materiaalprofiel, een keuze "spiegelen" voor de ril als de proef dat vraagt, en de schakelaars houden of een vaste stand kiezen.

## 11. Startprompt voor de cloudsessie

```
Ronde 0.9.11: export voor de Cricut.

Het plan staat op de branch plan-0.9.11. Haal hem eerst op:
git fetch origin main plan-0.9.11

Lees CLAUDE.md en "docs/Bound – plan 0.9.11 Cricut-export.md" (op die branch).
Lees uit het regelboek alleen 25.14 (als voorbeeld van de vorm), 26.9 PL6 en PL10, en
uit hoofdstuk 29 alleen IZ9 en MD21 (via docs/regels-index.md).

Begin met de controle van hoofdstuk 9. Raakt een uitkomst dit plan: stop en meld het.

Maak de branch 0.9.11-cricut van origin/main, neem de commit met het plan over en open
een concept-pull-request.
Voer stap A tot en met E uit. Bouw elke regel van hoofdstuk 4, 5 en 6: schrap niets en
stel niets uit. Buiten de ronde blijft alleen wat in hoofdstuk 10 staat.

Werk licht:
- Alleen de bestanden van hoofdstuk 2. Verplaats niets, ruim niets op, verbeter niets
  wat de opdracht niet vraagt.
- Verander geen uitslag, geen bestaande indeling, geen referentie en niets aan de handleiding.
- Draai alleen de tests van hoofdstuk 7, op de momenten die daar staan.
  Niet lokaal: controle:volledig, test:zwaar, de matrix, de hele meetlat.
- meetlat:klein blijft gelijk. Deel 4 meldt het regelboek en src/i18n: dat is verwacht.
  Verzet BASIS pas na akkoord bij STOP.
De export leest of schrijft niets in de papierlade.
De feiten van hoofdstuk 3 zijn gemeten in Design Space: onderzoek ze niet opnieuw.
Je kunt niet bij de pc of de Cricut van de gebruiker.

Stop na E met een .msi uit de CI (Run workflow) en de lijst om te proberen (hoofdstuk 8).
Push alleen naar 0.9.11-cricut. Niets samenvoegen, geen tag, geen release.
```

## 12. Bijlage: de lijnletters van de mockups

Raster 4 breed, 6 hoog, y omlaag. Elke letter is een lijst van polylijnen. De afstand tussen twee letters is 5,4 eenheden. Deze twintig tekens zijn in de mockups gebruikt en bekeken; maak de andere letters in dezelfde stijl.

```
A: (0,6)(2,0)(4,6) | (0.8,3.8)(3.2,3.8)
B: (0,0)(0,6)(2.8,6)(4,5)(4,4)(2.8,3)(0,3) | (0,0)(2.6,0)(3.6,1)(3.6,2)(2.6,3)
C: (4,1)(3,0)(1,0)(0,1)(0,5)(1,6)(3,6)(4,5)
I: (2,0)(2,6)
K: (0,0)(0,6) | (4,0)(0,3.5) | (1.4,2.5)(4,6)
L: (0,0)(0,6)(4,6)
R: (0,6)(0,0)(3,0)(4,1)(4,2)(3,3)(0,3) | (2,3)(4,6)
S: (4,1)(3,0)(1,0)(0,1)(0,2)(1,3)(3,3)(4,4)(4,5)(3,6)(1,6)(0,5)
T: (0,0)(4,0) | (2,0)(2,6)
Z: (0,0)(4,0)(0,6)(4,6)
0: (1,0)(3,0)(4,1)(4,5)(3,6)(1,6)(0,5)(0,1)(1,0)
1: (1,1)(2,0)(2,6)
2: (0,1)(1,0)(3,0)(4,1)(4,2)(0,6)(4,6)
3: (0,1)(1,0)(3,0)(4,1)(4,2)(3,3)(1.5,3) | (3,3)(4,4)(4,5)(3,6)(1,6)(0,5)
4: (3,6)(3,0)(0,4)(4,4)
5: (4,0)(0,0)(0,2.6)(3,2.6)(4,3.6)(4,5)(3,6)(1,6)(0,5)
6: (4,1)(3,0)(1,0)(0,1)(0,5)(1,6)(3,6)(4,5)(4,4)(3,3)(0,3)
7: (0,0)(4,0)(1.5,6)
8: (1,0)(3,0)(4,1)(4,2)(3,3)(1,3)(0,2)(0,1)(1,0) | (1,3)(0,4)(0,5)(1,6)(3,6)(4,5)(4,4)(3,3)
9: (0,5)(1,6)(3,6)(4,5)(4,1)(3,0)(1,0)(0,1)(0,2)(1,3)(4,3)
```
