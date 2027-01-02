# Bound – plan 0.9.16: hulzen, driehoek-chitsu en boekenkast

2 januari 2027, tweede versie. Status: de keuzes van de gebruiker zijn gemaakt (hoofdstuk 2). Fase A stelt nog ten hoogste vijf vragen. Staat op de branch `plan-0.9.16`, met de foto's.

Is 0.9.16 bezet, neem dan het volgende nummer, ook in de naam van de branch.

**Bekeken:** zes foto's van de gebruiker (in `img/huls/`, `img/chitsu/`, `img/boekenkast/`). GitHub `IceHedged/boxbuilder`, `main` op `a2f7106` (versie 0.9.14). Gelezen: `CLAUDE.md`, `docs/werkwijze.md`, `kern/bouwstenen/uitsparing.ts`, `platenrij.ts`, `lint.ts`, `kern/deellijn.ts`, `kern/templates/chitsu.ts`, `d3-kubus.ts` (tot regel 120), `o3-clamshell.ts`, de kop van `o3a-clamshell.ts`, de lijst `KAARTEN`, de plaatsen waar de code een template noemt (gezocht op `o3a`), de koppen van `docs/regels-index.md` en `tests/structuur.test.ts`. Niet gelezen: de rest. Hoofdstuk 13 zegt wat de sessie eerst zelf controleert.

**Maat:** groot (`docs/werkwijze.md`): drie nieuwe dozen met nieuwe regels, in één versie.

**Anders dan de eerste versie van dit plan:** alle dozen komen in één versie (0.9.16), niet in drie. De driehoek loopt van zijde tot zijde. Het elastiek is een schakelaar. De valklep staat vóór de zijwanden. De foto's staan in de repo.

**De foto's hebben geen maten.** Elke maat is een voorstel, behalve waar dit plan een bestaande regel noemt. De proefstukken bij STOP 2 beslissen.

## 1. Kort

Vijf nieuwe kaarten, uit drie templates:

| Deel | Template | Kaarten | Foto |
| --- | --- | --- | --- |
| H | `huls` (nieuw) | Huls · Huls met duimgreep · Huls met driehoek | `img/huls/standaard.webp`, `rond.avif`, `driehoek.jpg` |
| D | `chitsu` (bestaat), preset `D` | Chitsu D (driehoek) | `img/chitsu/chitsud.jpg` |
| K | `boekenkast` (nieuw) | Boekenkast | `img/boekenkast/dicht.jpg`, `open.jpg` |

- Een **huls** is een doos met 5 wanden om één boek of een rij boeken. De lange voorkant is open.
- De **chitsu D** is een rugplaat met twee wanden en twee driehoekige kleppen. De naad is de diagonaal van de voorkant.
- De **boekenkast** is een staande doos voor een rij boeken. De voorwand valt naar voren. Een kapdeksel valt over de valklep en houdt haar dicht.
- De andere templates en kaarten veranderen niet.
- Zes fasen, twee stops.

## 2. Besluiten van de gebruiker (2 januari 2027)

| # | Besluit |
| --- | --- |
| B1 | Alle dozen van dit plan komen in één versie: 0.9.16. |
| B2 | De driehoek in de huls is zoals de foto: van zijde tot zijde. |
| B3 | Het elastiek van de chitsu D is een schakelaar: met of zonder. Op de foto zit het los. Met de schakelaar aan zit het vast zoals EL2 en EL3 zeggen. |
| B4 | De valklep van de boekenkast staat vóór de zijwanden. |
| B5 | De foto's staan in de repo. |

## 3. Verband met het plan 0.9.15 (pop-updoos)

De pop-updoos gebruikt dezelfde huls. Er is één bouwsteen: `kern/bouwstenen/huls.ts`.

| Geval | Wat de sessie doet |
| --- | --- |
| 0.9.15 is nog niet gebouwd | Deze ronde maakt `huls.ts`. De ronde 0.9.15 gebruikt haar daarna; haar regels PU1 tot en met PU3 verwijzen dan naar HU2 en HU3. |
| 0.9.15 is al gebouwd | Deze ronde gebruikt de bestaande `huls.ts`. Zij voegt de spelingen van HU1 en de uitsparingen toe. Een wijziging aan de pop-updoos is geen doel: `meetlat:klein` blijft gelijk. |

## 4. Wat de foto's tonen

| Foto | Zeker | Niet te zien |
| --- | --- | --- |
| `huls/standaard.webp` | Doos met 5 wanden, open aan de lange voorkant. Buiten linnen, binnen grijs papier. De omslag van het linnen ligt in de opening. | de spelingen |
| `huls/rond.avif` | In elke brede zijde een halve cirkel aan de open rand, op de halve hoogte. De rug van het boek is zichtbaar. | of beide zijden gelijk zijn (aanname: ja) |
| `huls/driehoek.jpg` | In de kopwand een driehoek aan de open rand, met de punt naar binnen. De driehoek begint bij de binnenkant van elke zijde. De brede zijden zijn recht. | de staartwand |
| `chitsu/chitsud.jpg` | Rugplaat, twee smalle wanden, twee driehoekige kleppen. De naad is de diagonaal. Kop en staart zijn open. Buiten linnen, binnen wit papier. Een grijs elastiek loopt in de lengte, in het midden van de breedte. | hoe het elastiek vastzit (B3: los) |
| `boekenkast/dicht.jpg` | Een deksel met een rand aan de voorkant en een schuine rand aan elke zijde. Het deksel steekt aan de zijde iets uit. | de achterkant |
| `boekenkast/open.jpg` | Bodem, achterwand van volle hoogte, twee zijwanden met een schuine bovenrand (achter hoog, voor laag). De voorwand ligt plat naar voren. Het deksel scharniert aan de achterwand. | het scharnier zelf |

## 5. Omvang

| In 0.9.16 | Niet in 0.9.16 |
| --- | --- |
| Template `huls` met drie kaarten | De huls als keuze in "boek naar doos" (`src/koppeling/boekdoos.ts`) |
| De vorm driehoek in `uitsparing.ts` | Een uitsparing met een vrije vorm of een SVG-pad in de huls |
| Chitsu preset D met de schakelaar elastiek | Kopkleppen bij preset D; pen en lus bij preset D |
| Template `boekenkast` | Schotten en vakken in de boekenkast; de boekenkast als basis van de modulaire doos |
| Boeken als voorwerp in 3D bij de huls en de boekenkast | Een magneet of pen en lus op de valklep |
| Kern, 3D, bediening, handleiding, stuklijst, aftekentekening, print 1:1, Cricut, voor alle vijf de kaarten | Een deksel dat gelijk ligt met de romp (deellijn zoals D3) |

Bouw niets uit de rechter kolom "alvast".

## 6. Begrippen

| Begrip | Betekenis |
| --- | --- |
| Huls | Een doos met 5 wanden, open aan de voorsnede-kant van de doos. Het boek schuift erin met de rug naar de opening. |
| Zijde (Z1, Z2) | De twee brede platen van de huls. |
| Rugwand (R) | De wand tegenover de opening. |
| Kop- en staartwand (E) | De twee korte wanden van de huls. |
| Open rand | De rand van een plaat aan de opening van de huls. |
| Voorvlak (F) | Bij de chitsu D: de rechthoek die de twee driehoeken samen dekken. |
| Val (hk) | Bij de boekenkast: het verschil in hoogte tussen de achterkant en de voorkant van een zijwand. |
| Kapdeksel | Een deksel met randen dat óm de romp valt. |
| Overlap (o) | De afstand die het kapdeksel over de valklep en de zijwanden valt. |

## 7. Gegevens

### 7.1 Huls

Template `huls`, bestand `kern/templates/huls.ts`. Drie kaarten via presets: `standaard`, `rond`, `driehoek`.

| Parameter | Betekenis | Standaard | Grenzen |
| --- | --- | --- | --- |
| `Bh`, `Bb`, `Bd` | het boek: kop–staart, rug–voorsnede, dikte | 210, 148, 28 | Bd ≥ 5 |
| `aantal` | boeken van gelijke dikte | 1 | 1 tot en met 10 |
| `sh`, `sb`, `sd` | speling in de hoogte, de diepte en de dikte | 2, 1, 1 | afgeleid, vast te zetten |
| `uitsparing` | 0 = geen, 1 = rond, 2 = driehoek | per kaart | |
| `straal` | rond: de straal | 15 | 8 tot en met 30 |
| `diepte` | driehoek: de punt vanaf de open rand | Di ÷ 2 | HU8 |
| `staart` (schakelaar) | driehoek ook in de staartwand | uit | |

### 7.2 Chitsu D

Een vierde preset `D` van de template `chitsu`. Een nieuwe parameter `driehoek` (0 of 1) in `ChitsuOpties`; de presets A, B en C hebben haar niet.

| Parameter | Betekenis | Standaard |
| --- | --- | --- |
| `W`, `H`, `T`, `aantal`, `dikte` | de inhoud, zoals preset A | 148, 210, 15 |
| `diagonaal` | 0 = de naad loopt van linksboven naar rechtsonder; 1 = gespiegeld | 0 |
| `elastiek` (schakelaar) | het elastiek vast in de rugplaat (B3) | aan |
| `punt` | de scherpe punt afgesneden | 3 |

De schakelaar staat naast `dunneLinnen` in `schakelaars` van de template. Zij is alleen zichtbaar bij preset D.

### 7.3 Boekenkast

Template `boekenkast`, bestand `kern/templates/boekenkast.ts`.

| Parameter | Betekenis | Standaard | Grenzen |
| --- | --- | --- | --- |
| `Bh`, `Bb` | het grootste boek: kop–staart, rug–voorsnede | 210, 148 | |
| `breedte` | de som van de dikten van de boeken | 120 | ≥ 30 |
| `hk` | de val van de schuine rand | 0,25 × Hi, naar boven op 0,5 | 20 tot en met 0,5 × Hi |
| `o` | de overlap van het kapdeksel | 10 | 5 tot en met 30 |
| `c` | de speling van het kapdeksel om de romp, totaal | 1 (H11.6) | ≥ 0,5 |
| `g` | de kneep van een scharnier | t + 1 (H11.3) | |
| `klepstop` (schakelaar) | een lint houdt het deksel open op 100° | uit | |

Alle nieuwe velden zijn optioneel in het bestand. Een bestand van 0.9.14 leest en schrijft gelijk aan nu.

## 8. Regels

De voorvoegsels HU, DC, EL en BX zijn vrij in `docs/regels-index.md` (geteld op `a2f7106`); controleer dat in fase A. De regels komen in een nieuw hoofdstuk 31 van het regelboek (of het eerstvolgende vrije nummer): 31.1 huls, 31.2 chitsu D en elastiek, 31.3 boekenkast. De voorbeelden rekenen met t = 2, p = 0,2, l = 0,3.

### 8.1 Huls (HU)

| # | Regel |
| --- | --- |
| HU1 | Binnenmaat karton: Li = Bh + sh. Wi = Bb + sb: de rug ligt sb terug. Di = aantal × Bd + sd. Voorbeeld (210 × 148 × 28, één boek): 212 × 149 × 29. |
| HU2 | Platen: Z1 = Li × Wi. E (2×) = Wi × (Di + t). R = (Li + 2t) × (Di + t). Z2 = (Li + 2t) × (Wi + t). E en R staan om Z1; Z2 ligt op E en R. Voorbeeld: Z1 212 × 149; E 149 × 31 (2×); R 216 × 31; Z2 216 × 151. Buiten karton: 216 × 151 × 33. |
| HU3 | **Binnen vóór het bouwen.** Elke plaat krijgt haar binnenpapier vóór het bouwen: de plaat − 2 rondom aan de randen die tegen een andere plaat komen; aan de open rand loopt het papier tot de rand. Na het sluiten kan de bouwer er niet meer bij. |
| HU4 | **Buiten.** Eén strook linnen of papier om Z1, R en Z2, met een omslag van de instelling `o` in de opening en op kop en staart. Daarna één stuk op de kopwand en één op de staartwand, 2 kleiner rondom, met een omslag in de opening. |
| HU5 | **Rond.** Een halve cirkel in de open rand van Z1 en van Z2, met het midden op de halve lengte. De bestaande functie `randMaan` (GP3) geeft de vorm: de boog in stappen van 10°. OP3 geldt: ten minste 8 tot de zijrand; de straal is kleiner dan Wi. De bekleding volgt BK4 (`halveMaanDeel`): inkepingen om de 10°. |
| HU6 | **Driehoek** (B2). Een driehoek in de open rand van de kopwand E. De basis ligt op de open rand, van de binnenkant van Z1 tot de binnenkant van Z2: zij is Di lang. De punt ligt `diepte` naar binnen, in het midden van de basis. Standaard diepte = Di ÷ 2 (hoeken van 45° aan de basis). Voorbeeld: basis 29, diepte 14,5. |
| HU7 | Op de plaat E (Wi × (Di + t)) ligt de basis van t tot Di + t, gemeten vanaf de rand bij Z1. Bij Z1 blijft een strook van t: zij ligt tegen de rand van Z1. Bij Z2 loopt de plaat uit in een punt onder Z2. |
| HU8 | Grenzen van de driehoek: de hoek bij de punt is ten minste 60° en ten hoogste 120° (diepte van 0,29 × Di tot en met 0,87 × Di). De diepte is ten hoogste Wi ÷ 4. Daarbuiten: weigering `hulsDriehoek` met de grens. |
| HU9 | De driehoek is een nieuwe functie `randDriehoek` in `uitsparing.ts`, naast `randMaan`. De plaat houdt haar omvattende rechthoek (OP4); `uitsparingen` noemt de omvattende rechthoek van de driehoek (OP5). |
| HU10 | Bekleding van de driehoek: het buitenstuk van de kopwand krijgt één knip van de open rand naar de punt en slaat met twee flappen om de schuine randen naar binnen. Het binnenpapier van E volgt de driehoek, 1 terug van de schuine randen. Bij de twee hoeken aan de basis stopt de omslag van de strook van HU4 op de hoek (geen omslag over de punt van E). |
| HU11 | Met de schakelaar `staart` heeft de staartwand dezelfde driehoek, gespiegeld. |
| HU12 | Meldingen, geen weigering: `hulsKrap` als Di − 2p < aantal × Bd + 0,5 ("Het boek klemt"). `hulsLos` als Di − 2p > aantal × Bd + 2 ("Het boek staat los"). `hulsRugUit` als Wi − p < Bb ("De rug steekt uit"). |
| HU13 | Rond en driehoek samen kan niet in deze ronde: `uitsparing` heeft één waarde. |
| HU14 | 3D toont het boek (of de rij boeken) als voorwerp, met de rug naar de opening. Een schuif "Boek" schuift het 0,75 × Wi uit de huls (zoals een lade). |
| HU15 | De aftekentekening en de print 1:1 tonen de uitsparing met haar maten tot de randen. De Cricut snijdt de uitsparing in het grijsbord. |

### 8.2 Chitsu D (DC) en elastiek (EL)

Stand van de code: preset A heeft de rij P1 – S1 – P2 – S2 – P3 met Wc = W + 2, Hc = H + 2, Tc = T + 1, S1 = Tc + 2t, S2 = Tc + 3t en P3 = Wc + t. P1 ligt tussen de wanden; P3 ligt over S1.

| # | Regel |
| --- | --- |
| DC1 | De rij is D1 – S1 – P2 – S2 – D2. P2 = Wc × Hc. S1 = S2 = Tc + 2t breed en Hc lang: de twee kleppen liggen in één vlak, dus er is geen derde laag. Voorbeeld (148 × 210 × 15): P2 150 × 212; S1 en S2 20 × 212. |
| DC2 | Het voorvlak F = Wc × Hc. Het ligt tussen de wanden (zoals P1 van preset A). `deelPlaat` (H19.3) deelt F langs de diagonaal met de naad j = 1 (H19.1): elk deel ligt j ÷ 2 terug. Het deel aan S1 is D1; het deel aan S2 is D2. |
| DC3 | D1 scharniert aan S1 met haar lange rechte zijde (Hc). D2 scharniert aan S2. De rechte hoek van D1 ligt aan de kop, die van D2 aan de staart (bij `diagonaal` 0). D1 en D2 zijn gelijk na een halve draai: één soort in de stuklijst, × 2. |
| DC4 | De scherpe hoek is atan(Wc ÷ Hc). Voorbeeld: 35,3°. Onder 15° (DL1): weigering `chitsuScherp`, remedie "Kies een breder of korter boek". |
| DC5 | De scherpe punt is `punt` (standaard 3) afgesneden, haaks op de lange rechte zijde. Zo ontstaat een vierhoek met een korte zijde; het linnen kan om de hoek. |
| DC6 | De kneep tussen elke twee platen van de rij is g (H11.3), zoals preset A. |
| DC7 | Buitenlinnen in één stuk (CH2): de omtrek volgt de rij, met een omslag van 15 aan elke rand, ook langs de twee schuine randen. De hoeken krijgen een knip met de hoekmarge hm (N10); bij een hoek die niet 90° is, ligt de knip op de deellijn van de hoek. Het vlaktype `kast-buiten` krijgt per stuk een optionele vorm; zonder vorm is alles gelijk aan nu. |
| DC8 | Binnenlinnen op S1 en S2 (CH4), ongewijzigd: de strook is S + 2g + 2 × 15 breed en Hc − 2 lang. Waar de strook op een driehoek voorbij de schuine rand komt, is zij langs die rand afgesneden, 2 terug. |
| DC9 | Binnenpapier (CH6): op P2 de plaat − 2 rondom; op D1 en D2 de driehoek − 2 rondom (polygoon, BK4). Het ene vel over de rij (BB9) geldt niet bij preset D: elke plaat heeft een eigen vel. |
| DC10 | Preset D heeft geen pen en lus: `sluiting.soort` is "geen". De velden van de sluiting zijn bij preset D niet zichtbaar. |
| DC11 | De kleppen overlappen niet. 3D opent S1 met D1 en S2 met D2, zoals S1/P1 en S2/P3 bij preset A; de volgorde is vrij. Open ligt alles plat. |
| DC12 | De presets A, B en C rekenen, tekenen en schrijven gelijk aan nu. `meetlat:klein` bewijst dat. |
| EL1 | Het elastiek is 10 breed (6 tot en met 20) en 1 dik. Met de schakelaar aan staat het in de stuklijst onder Hulpmiddelen, met zijn lengte. |
| EL2 | Het loopt in de lengte om de map, in het midden van Wc. Het gaat door twee sleuven in P2, elk 15 van de kop- en de staartrand. Een sleuf is de breedte + 2 lang en 1,5 hoog. |
| EL3 | Elk eind ligt 20 op de binnenkant van P2, onder het binnenpapier (zoals LI1). |
| EL4 | Vrije lengte = 0,9 × (Hc + 2 × S + 2 × 15), naar beneden op 1. De factor 0,9 is de rek. Totale lengte = vrij + 2 × 20. Voorbeeld: 0,9 × (212 + 40 + 30) = 253,8 → 253; totaal 293. |
| EL5 | De sleuven staan op de aftekentekening en de print 1:1. De Cricut snijdt ze. |
| EL6 | Met de schakelaar uit (B3): geen sleuven, geen elastiek in de stuklijst, geen stap. De handleiding zegt in de laatste stap: "Sluit de map met een los elastiek of een lint." |
| EL7 | Handleiding met de schakelaar aan: de sleuven snijden vóór het bekleden; na het buitenlinnen de sleuven openen met één snede; het elastiek erdoor; de einden lijmen; daarna het binnenpapier van P2 (zoals CH5 voor de pen). |

### 8.3 Boekenkast (BX)

De bouw volgt het patroon van D3 (`d3-kubus.ts`): `polygoonPlaat` en `prismaBlok` voor een schuine plaat, `polyVlak` en `PolyDeel` voor de bekleding stuk per stuk.

| # | Regel |
| --- | --- |
| BX1 | Binnenmaat karton: Li = breedte + 3 (langs de rij boeken). Wi = Bb + 2 (de diepte). Hi = Bh + 5. De boeken staan met de rug naar de valklep. Voorbeeld (210 × 148, breedte 120): 123 × 150 × 215. |
| BX2 | Romp. Bodem A = Li × Wi. Achterwand B = (Li + 2t) × (Hi + t): zij staat achter A en achter de zijwanden. Zijwand C (2×, gespiegeld): breed Wi; hoog Hi + t aan de achterkant en Hi + t − hk aan de voorkant; de bovenrand is één rechte lijn. Voorbeeld met hk = 54: A 123 × 150; B 127 × 217; C 150 breed, 217 en 163 hoog. |
| BX3 | hk standaard = 0,25 × Hi, naar boven op 0,5 (voorbeeld: 53,75 → 54). De hoek van de schuine rand is atan(hk ÷ Wi) (voorbeeld: 19,8°). Onder 15°: melding `boekenkastVlak`, geen weigering. |
| BX4 | **Valklep** (B4). V = (Li + 2t) × (Hi + t − hk). Zij staat vóór de voorranden van A en van de twee zijwanden C, met haar onderrand op de tafel. Voorbeeld: 127 × 163. |
| BX5 | Het scharnier van de valklep is van linnen, op de onderste buitenribbe (de voorrand van A en de onderrand van V), met de stroken van BB8 (10 op elke plaat) en een binnenscharnier. De kneep is g. De valklep opent 90°, tot plat op de tafel. |
| BX6 | **Kapdeksel, binnenmaat.** Ld = de beklede lengte van de romp + 2p + c, naar boven op 0,5. Wd = de beklede diepte van de romp met de valklep + p + c ÷ 2, naar boven op 0,5: het deksel heeft geen rand aan de achterkant. Voorbeeld: romp bekleed 127,4 lang en 154,4 diep; Ld = 128,8 → 129; Wd = 155,1 → 155,5. |
| BX7 | Dekplaat K = (Ld + 2t) × (Wd + t). Haar onderkant ligt 0,5 boven de beklede bovenrand van B (zoals Hd van H11.6). Voorbeeld: 133 × 157,5. |
| BX8 | Voorrand FR = (Ld + 2t) × (hk + o). Zij hangt onder K, vóór de valklep. Haar onderrand ligt o onder de bovenrand van de valklep. Voorbeeld: 133 × 64. |
| BX9 | Zijrand DZ (2×, gespiegeld): een vierhoek onder K, buiten de zijwand. Lang Wd. Hoog hk + o aan de voorkant en o aan de achterkant. Haar onderrand loopt evenwijdig aan de schuine rand van C, o lager. Voorbeeld: 155,5 lang, 64 en 10 hoog. |
| BX10 | Het scharnier van het deksel is van linnen, op de buitenribbe tussen B en K, met de stroken van BB8 en de kneep g. De open hoek is 100°. |
| BX11 | Met de schakelaar `klepstop`: één lint bij Ld ≤ 150, anders twee (KT1), met de maten van `klepstopMaat` (KT2 tot en met KT4) voor 100°. Het lint loopt van K naar de binnenkant van C. Zonder de schakelaar opent het deksel tot het achterover op de tafel kan rusten; 3D toont 100°. |
| BX12 | **Volgorde.** Openen: eerst het deksel, dan de valklep. Sluiten: eerst de valklep, dan het deksel. Het scharnier van het deksel heeft volgorde 1, dat van de valklep volgorde 2. De baancontrole toetst dat de valklep dicht niet kan draaien (zij ligt achter FR). |
| BX13 | Bekleding, stuk per stuk (zoals D3): de schuine platen C en DZ als polygoon met een omslag langs de schuine rand (BK4). Een scharnier komt vóór de buitenbekleding (BV5). Geen omslag aan een scharnierrand (N54). |
| BX14 | Bouwvolgorde: de romp (A, B, C) bouwen; de valklep met het scharnier aan de romp; buiten bekleden; binnen bekleden. Het deksel (K, FR, DZ) bouwen; met het scharnier aan B; buiten bekleden; binnen bekleden. |
| BX15 | Meldingen: `boekenkastLaag` als hk + o > Hi + t − hk − 20 (de valklep wordt lager dan de voorrand van het deksel + 20). `boekenkastSmal` als Li < 40. Geen weigering. |
| BX16 | 3D toont de boeken als voorwerpen: een rij van `breedte`. Twee schuiven: Deksel en Valklep. "Alles open" volgt BX12. |
| BX17 | De open stand op het voorblad: het deksel 100° open, de valklep plat. |

## 9. Bediening

| # | Regel |
| --- | --- |
| UI1 | Vijf nieuwe kaarten in de templatekeuze. Huls, Huls met duimgreep en Huls met driehoek: in de groep Dozen, na de Clamshell. Chitsu D: na Chitsu C. Boekenkast: na de Ladekast. |
| UI2 | Elke kaart heeft een eigen beeld in de stijl van de bestaande kaarten. |
| UI3 | De parameters van hoofdstuk 7 staan in het bestaande paneel Eigenschappen, via `invoer`, `afgeleid`, `extra` en `schakelaars` van de template. Er komt geen nieuw paneel. |
| UI4 | `uitsparing` is een keuzelijst: Geen, Rond, Driehoek. De velden `straal`, `diepte` en `staart` zijn alleen zichtbaar bij hun keuze. |
| UI5 | Elke weigering en melding toont reden en remedie in de statusbalk, zoals nu. |
| UI6 | Alle teksten in `nl.json` en `en.json`, met dezelfde sleutels. Engelse namen: Slipcase, Slipcase with thumb notch, Slipcase with triangle notch, Chitsu D, Book box. |

## 10. Wat er verandert

| Bestand | Wat |
| --- | --- |
| `kern/bouwstenen/huls.ts` (nieuw, of bestaand uit 0.9.15) | HU1 tot en met HU4, HU12 |
| `kern/bouwstenen/uitsparing.ts` | `randDriehoek` en haar `PolyDeel` (HU6 tot en met HU10). Het bestand heeft nu 92 regels. |
| `kern/templates/huls.ts` (nieuw) | de template en haar drie presets |
| `kern/bouwstenen/platenrij.ts`, `kern/templates/chitsu.ts` | de optie `driehoek`, preset D, de schakelaar (DC1 tot en met DC12) |
| `kern/bouwstenen/elastiek.ts` (nieuw) | EL1 tot en met EL4. Zuivere functies. |
| `kern/templates/boekenkast.ts` (nieuw) | BX1 tot en met BX17 |
| `kern/ontwerp.ts` (`TEMPLATES`, invoer), `kern/templates/index.ts` (register, `KAARTEN`), `kern/herzien.ts`, `kern/verborgen.ts`, `kern/maatlijnen.ts`, `ui/begrippen.ts` | de plaatsen waar een nieuwe template zich meldt (gevonden met een zoekopdracht op `o3a`). Alleen de regel voor de nieuwe template. |
| De bekleding (`kern/bekleding/`), de uitslag, de handleiding en haar recepten | wat HU3, HU4, HU10, DC7 tot en met DC9 en BX13 vragen, in nieuwe bestanden waar een bestaand bestand op de lijst van ST5 staat |
| `src/i18n/nl.json`, `en.json` | de nieuwe sleutels |
| `tests/` | hoofdstuk 11. Tests van een template staan naast de bestaande tests van templates; een nieuw bestand heeft geen versie in de naam (ST7). |
| Regelboek, `docs/regels-index.md`, `docs/kaart.md`, `CHANGELOG.md`, `docs/open.md`, statusbestand | verslag |

**Een test die het aantal kaarten telt**, past de sessie aan (+ 5) en noemt zij in de changelog. Dit is de enige verwachte waarde die mag veranderen.

**Niet aanraken:** `vormen/`, `kern/modulair/`, `src/stab/`, `tests/gouden/` (behalve volgens VP5), elke andere bestaande test, de uitvoer van elke bestaande kaart.

Geen nieuwe bibliotheek. Is een wijziging buiten deze lijst toch nodig: doe alleen het kleinste dat nodig is, in een eigen commit, en noem het in het rapport.

## 11. Tests

De tests bouwen hun ontwerpen in de code, uit de standaardvoorbeelden.

**Snel (bij `npm test`):**

- HU1, HU2: de platen van het voorbeeld; `aantal` 3 geeft Di = 85; een vastgezette speling blijft.
- HU3, HU4: elk binnenvel is kleiner dan zijn plaat; de strook is één stuk om Z1, R en Z2.
- HU5: 19 punten in de boog; het midden op de halve lengte; Z1 en Z2 hebben dezelfde uitsparing; straal 40 wordt geweigerd.
- HU6, HU7: basis 29 van y = 2 tot y = 31; punt op 14,5; alleen de kopwand heeft de vorm. HU11: met `staart` ook de staartwand, gespiegeld.
- HU8: een diepte van 6 (hoek 135°) en een diepte van 30 (hoek 52°) worden geweigerd met de grens.
- HU12: de drie meldingen.
- DC1 tot en met DC3: de platen van het voorbeeld; S1 = S2 = 20; de twee driehoeken zijn gelijk na een halve draai; de naad is 1 over de hele diagonaal.
- DC4, DC5: `chitsuScherp` bij W = 50 en H = 210; de punt is 3 afgesneden.
- DC7 tot en met DC9: het buitenlinnen is één stuk en dekt elke plaat met 15 omslag; elk binnenvel ligt 2 binnen zijn plaat.
- DC10, DC11: geen pen in de stuklijst; de scharnieren van D1 en D2 hebben S1 en S2 als ouder.
- DC12: de presets A, B en C geven hetzelfde resultaat als vóór de ronde (een momentopname in de test, naast de meetlat).
- EL1 tot en met EL4: de plaats en de maat van de twee sleuven; vrij 253, totaal 293. EL6: met de schakelaar uit geen sleuf, geen hulpmiddel en geen stap.
- BX1, BX2, BX4: de platen van het voorbeeld; C heeft 4 hoekpunten en is gespiegeld; V staat vóór C.
- BX3, BX15: de grenzen van hk; de meldingen.
- BX6 tot en met BX9: K 133 × 157,5; FR 133 × 64; DZ 155,5 lang, 64 en 10 hoog; in de dichte stand raakt het deksel de romp niet (INV1) en dekt FR de valklep 10.
- BX11: één lint bij Ld = 129; twee bij Ld = 200.
- BX12: een proefontwerp waarin de valklep eerst opent, botst (eerst rood).
- Het bestand: een ontwerp van elke nieuwe kaart lezen en schrijven; een bestand van 0.9.14.
- De structuurtest is groen en `tests/structuur.json` is niet langer geworden.

**Zwaar:** de hele handleiding van de vijf kaarten: beeldcontroles 0; elke kaart in drie maten door de invarianten; de Cricut-export van elke kaart (de uitsparing en de sleuven zijn snijlijnen).

**Playwright:** elke kaart openen; `uitsparing` wisselen; de schakelaar elastiek; de schuiven Boek, Deksel en Valklep.

**Wat draait wanneer:**

| Moment | Opdracht |
| --- | --- |
| Na elke commit die `src/boxbuilder/` raakt | `npm run controle:snel` |
| Eind van elke fase | `npm run controle:volledig` |
| Bij elke stop | "Run workflow" in GitHub (de .msi, CW6) |

## 12. Werkplan

| Fase | Wat | Klaar als |
| --- | --- | --- |
| **A. Controle en regels** | Hoofdstuk 13. De regels van hoofdstuk 8 in het regelboek en in `regels-index.md`. De voorbeelden nagerekend met `rondKarton`. | **STOP 1:** ten hoogste vijf vragen, elk met een voorstel (hoofdstuk 14). |
| **B. Huls** | 8.1: kern, stuklijst, tekeningen, 3D, bediening, handleiding. | de tests van HU groen; `meetlat:klein` gelijk |
| **C. Chitsu D** | 8.2: kern, bekleding met een vorm, elastiek, 3D, bediening, handleiding. | de tests van DC en EL groen; A, B en C gelijk |
| **D. Boekenkast** | 8.3: kern, 3D met twee scharnieren, bekleding, bediening, handleiding. | de tests van BX groen |
| **E. Geheel** | De zware tests, Playwright, de Cricut-export. `npm test` binnen CW1. | **STOP 2:** de .msi en de PDF van de vijf kaarten. De gebruiker bouwt proefstukken. |
| **F. Afronden** | De uitkomst van de proefstukken. De basislijn in een eigen commit, na akkoord. Versie 0.9.16, changelog, statusbestand, `docs/kaart.md`, `docs/open.md`, pull request op "klaar". | CI groen, met de .msi |

**Regels voor de sessie:**

| # | Regel |
| --- | --- |
| VP1 | `meetlat:klein` blijft gelijk na elke commit. Geen bestaande test verandert, behalve de telling van de kaarten. |
| VP2 | Nieuwe code komt in nieuwe bestanden van ten hoogste 600 regels. Een bestand van de lijst van ST5 groeit niet. |
| VP3 | Elke regel heeft een verwijzing in de code en een test. |
| VP4 | Een functie is klaar als zij in de kern, in 3D, in de bediening en in de handleiding staat. |
| VP5 | De basislijn (`tests/gouden/`) verandert alleen in een eigen commit, na akkoord bij STOP 2. |
| VP6 | Tussen de stops wacht de sessie niet. Zij kiest haar voorstel, noemt het "voorlopig" en schrijft het in het statusbestand. |
| VP7 | Wel stoppen: `meetlat:klein` is niet gelijk en de oorzaak is niet in één commit te herstellen; een bestaande test moet anders; een regel van dit plan botst met het regelboek; iets uit "Niet in 0.9.16" lijkt nodig. |
| VP8 | Blijft een fout na drie pogingen: schrijf het op in het statusbestand en ga verder met de volgende stap die er niet van afhangt. |

**Agents.** De fasen B, C en D raken elk hun eigen bestanden. Zij mogen naast elkaar, elk in een eigen werkmap. De gedeelde bestanden (`ontwerp.ts`, `templates/index.ts`, `herzien.ts`, `verborgen.ts`, `maatlijnen.ts`, `begrippen.ts`, de twee taalbestanden) wijzigt alleen de hoofdsessie, bij het samenvoegen. Na elke samenvoeging draait `controle:snel`. Tijdens een run van de meetlat loopt er niets anders.

**Te proberen bij STOP 2:**

1. Een bestaand ontwerp openen en exporteren: dezelfde bestanden als in 0.9.14.
2. **Huls, proefstuk:** zakt het boek er met lichte wrijving in; ligt de rug 1 terug; pakt de duim het boek bij de ronde uitsparing; is de driehoek stevig genoeg aan de twee hoeken?
3. **Chitsu D, proefstuk:** sluiten de twee driehoeken met een naad van 1; ligt het linnen goed om de afgesneden punt; trekt het elastiek de map dicht zonder het bord te buigen?
4. **Boekenkast, proefstuk:** valt het deksel om de romp met 0,5 per kant; houdt het deksel de valklep dicht; ligt de valklep plat; is hk = 54 genoeg om een boek te pakken?
5. De PDF van elke kaart: bouwt u de doos met alleen de PDF? Elke twijfel bij een beeld is een punt voor `docs/open.md`.

## 13. Controle vóór de start (fase A)

```
git fetch origin
git diff --stat v0.9.14 origin/main -- src/boxbuilder/kern/templates src/boxbuilder/kern/bouwstenen src/boxbuilder/kern/bekleding tests/structuur.test.ts tests/structuur.json
```

Verwacht: leeg, of alleen de ronde 0.9.15. Staat er iets anders: lees die wijziging eerst.

Zoek daarna uit in de code. Wijkt iets af van dit plan: meld het bij STOP 1, met een voorstel.

1. **Huls.** Bestaat `kern/bouwstenen/huls.ts` al (hoofdstuk 3)? Geeft `bakMetDrieWanden` (O3a) de platen Z1, E en R zonder kopie?
2. **HU3, HU4.** Welk vlaktype bekleedt een plaat binnen vóór het bouwen? Welke handleiding-recepten gelden voor "plaat apart binnen bekleden" en "strook om drie wanden"?
3. **HU9, HU10.** `randMaan` en `halveMaanDeel` zijn het voorbeeld. Welke functie maakt de inkepingen van BK4, en kan zij een binnenhoek met één knip aan?
4. **DC7.** Hoe tekent `kast-buiten` het linnen uit `stukken.rij`? Wat is het kleinste dat nodig is voor een stuk met een vorm, zonder dat A, B en C veranderen?
5. **DC10.** Waar staat de keuze van de sluiting van de chitsu, en hoe blijft zij bij preset D uit beeld?
6. **BX.** Welke code van D3 (schuine wanden, `polyVlak`, verstek op de schuine rand) is te gebruiken zonder kopie? Staat zij in `d3-kubus.ts`, dan komt er eerst een commit die haar naar `kern/bouwstenen/` verplaatst, zonder een getal te veranderen.
7. **BX5.** Draait een scharnier een plaat 90° naar buiten tot onder y = 0 zonder melding van de botsing met de tafel?
8. **De plaatsen van een nieuwe template** (hoofdstuk 10): is de lijst volledig? Welke van die bestanden staan op de lijst van ST5?
9. **De meetlat en de matrix.** Hoe komen de vijf nieuwe kaarten in de matrix? Wat meldt de volle meetlat over een kaart die nog niet in de basislijn staat?
10. **De voorbeelden.** Reken alle voorbeelden van hoofdstuk 8 na.

## 14. Vragen bij STOP 1

De sessie mag een vraag vervangen door een vraag uit hoofdstuk 13 die zwaarder weegt. Ten hoogste vijf.

| # | Vraag | Voorstel |
| --- | --- | --- |
| 1 | De spelingen van de huls: + 2 (hoogte), + 1 (diepte), + 1 (dikte)? | Ja; het proefstuk beslist. |
| 2 | Chitsu D: de scherpe punt 3 afsnijden? | Ja. |
| 3 | Boekenkast: het deksel valt óm de romp, met o = 10? | Ja, zoals de foto. |
| 4 | Boekenkast: de maten van het standaardvoorbeeld (boeken 210 × 148, samen 120 dik)? | Ja. |
| 5 | De Engelse namen van UI6? | Ja. |

## 15. Startprompt voor de cloudsessie

```
Ronde 0.9.16: hulzen, driehoek-chitsu en boekenkast (vijf nieuwe kaarten).

Het plan en de foto's staan op de branch plan-0.9.16. Haal hem eerst op:
git fetch origin main plan-0.9.16

Lees CLAUDE.md, docs/werkwijze.md en
"docs/Bound – plan 0.9.16 hulzen, driehoek-chitsu en boekenkast.md" (op die branch).
Bekijk de zes foto's in img/huls/, img/chitsu/ en img/boekenkast/.
Lees uit het regelboek alleen H11.3, H11.6, H11.7, H18.2, H19, GP3, H30 (OP1 tot en met OP5),
LI1 en KT1 tot en met KT4, via docs/regels-index.md. Lees geen ander plan.

Dit is werk van de maat groot. Maak de branch 0.9.16-dozen van origin/main, neem de commits
met het plan en de foto's over en open een concept-pull-request.

Begin met fase A: de controle van hoofdstuk 13 en de regels in het regelboek.
Stop daarna (STOP 1) met ten hoogste vijf vragen, elk met een voorstel.
Voer daarna de fasen B tot en met F uit, met STOP 2 na E.
Bouw elke regel van hoofdstuk 8 en 9. Bouw niets uit "Niet in 0.9.16" (hoofdstuk 5).

Vaste punten (VP1 tot en met VP8, hoofdstuk 12):
- meetlat:klein blijft gelijk na elke commit. Geen bestaande test verandert, behalve de
  telling van de kaarten. De presets A, B en C van de chitsu geven dezelfde uitvoer.
- Nieuwe code in nieuwe bestanden van ten hoogste 600 regels. Een bestand van de lijst
  van ST5 groeit niet. Verplaatsen en veranderen zijn aparte commits.
- De basislijn (tests/gouden/) verandert pas na mijn akkoord bij STOP 2.
- Een functie is klaar als zij in de kern, in 3D, in de bediening en in de handleiding staat.
- Alleen de bestanden van hoofdstuk 10. Verbeter niets wat de opdracht niet vraagt.
- Tussen de stops wacht je niet: kies je voorstel, noem het "voorlopig", schrijf het in het
  statusbestand (docs/status/0.9.16-dozen.md, ten hoogste 80 regels).
- De fasen B, C en D mogen naast elkaar, volgens "Agents" in hoofdstuk 12.
Je kunt niet bij de pc van de gebruiker. Stuur een beeld dat ik moet zien in het gesprek.
Een rapport heeft ten hoogste 15 regels, in eenvoudig Nederlands.

Bij elke stop: een .msi uit de CI (Run workflow) en de lijst om te proberen (hoofdstuk 12).
Push alleen naar 0.9.16-dozen. Niets samenvoegen, geen tag, geen release.
```

### 15.1 Hervatprompt

Begin een cloudsessie op de branch `0.9.16-dozen`.

```
Ronde 0.9.16, hervatten.
Lees docs/status/0.9.16-dozen.md en
"docs/Bound – plan 0.9.16 hulzen, driehoek-chitsu en boekenkast.md".
Draai npm ci en npm run controle:snel. Ga verder bij de eerste fase die niet "klaar" is.
Een fase die "bezig" was: git status en git log tonen of de commit er is; zo niet, begin
de fase opnieuw vanaf een schone werkmap. Alle regels van de startprompt gelden.
```
