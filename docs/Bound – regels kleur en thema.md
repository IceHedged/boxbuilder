# Bound – regels kleur en thema

**Datum:** 28 december 2026.
**Status:** geldt vanaf 0.9.8.
**Voor:** iedereen die een scherm, venster of dialoog van Bound bouwt of verandert.
**Bron:** hoofdstuk 3 en 8 van `docs/Bound – plan 0.9.8 visuele vernieuwing (kleurregels, donkere modus, hoofdmenu, logo).md` en hoofdstuk 5.3 van `docs/Bound – plan UI-vernieuwing StabApp Studio (mockups, werkbalk, menu's, palet).md`.
**Voorlopig:** vier regels volgen een voorstel waar de gebruiker nog over kan beslissen (VK2, VK3, VK4, VK7). Daarnaast nam de bouw zelf een aantal keuzes (paragraaf 7.2). Alles staat in paragraaf 7 en is in de tekst gemerkt met "voorlopig".
**Besluiten van de gebruiker na stap E (K1–K5):** paragraaf 7.4. Die zijn niet meer voorlopig.

---

## 0. Voor wie een nieuw scherm bouwt

Bound heeft twee thema's: licht en donker. Het verschil is één wissel: `--papier` en `--inkt` wisselen van waarde. Alle andere tinten zijn mengsels van die twee en volgen vanzelf.

**Gebruik alleen tokens. Dan werkt donker vanzelf.**

In het kort:

1. Elke kleur in de UI is een token uit `src/gedeeld/thema.css` (TH6). Geen hex, geen `rgb(`, geen `hsl(`, geen kleurnaam.
2. Een component kent het thema niet (TH5).
3. Tekst is `--inkt` of `--inkt-70` (CT1). Vermiljoen is voor niet-tekst (CT3).
4. Een inktvlak heeft altijd `--inkt` als vlak en `--papier` als tekst, samen (TH8).
5. Een vel is altijd licht: `--vel` met `--vel-inkt` (IN2). Een formulier of een kaart is geen vel: dat is `--papier`.
6. Inhoud houdt haar kleur (IN1). Een export gebruikt nooit de kleuren van het scherm (IN5).
7. Code die op een canvas tekent, leest kleuren met `themaKleur(naam)` en tekent opnieuw bij `themaGewijzigd` (IN4).
8. Een sluier, een schaduw of de rand van een veld is een token uit tabel 3.2 (`--sluier`, `--schaduw`, `--veld-rand`). Meng `--inkt` nooit zelf met transparant: dat is in donker een lichte waas (TH7).
9. Een klein venster (een dialoog, een zwevend formulier, een paneel met knoppen) krijgt de klasse `bound-venster` op zijn wortel. Kale knoppen en velden hebben dan in beide thema's de stijl van Bound; de hoofdknop is `<button class="primair">`, een inktvlak (K1, onder tabel 3.2). Zonder de klasse tekent in licht de browser een kale knop; in donker krijgt hij vanzelf de tokens. Zet je zelf een `background`, zet dan ook `color` (TH8).
10. Een nieuw token krijgt een regel in de tabel van paragraaf 3 (CT5). Een nieuw scherm komt in de lijst van TT5 (paragraaf 8).

---

## 1. Wat al gold

De regels KL1–KL6 van het plan UI-vernieuwing (hoofdstuk 5.3) blijven gelden. De regels vanaf paragraaf 2 maken ze onafhankelijk van het thema.

| # | Regel |
| --- | --- |
| KL1 | Contrast inkt op papier: 13,8 : 1. Alle tekst is inkt of `--inkt-70` (± 7 : 1). |
| KL2 | Contrast vermiljoen op papier: 3,8 : 1. Dat is te laag voor kleine tekst (AA vraagt 4,5 : 1). **Geen tekst in vermiljoen** onder 18 px vet. Vermiljoen wel voor iconen, strepen, bolletjes, randen, selectie en focusring (genoeg voor niet-tekst, 3 : 1). |
| KL3 | De primaire knop is een inktvlak met papieren tekst, niet vermiljoen. Vermiljoen alleen als 2 px streep onder een actieve tab of links van een actief gereedschap. |
| KL4 | Fout, waarschuwing en goed verschillen ook in vorm: fout = gevuld bolletje, waarschuwing = open driehoek, goed = vinkje. Fout en waarschuwing in vermiljoen, goed in inkt. Geen groen, geen geel. |
| KL5 | Alle kleuren als CSS-variabelen in één bestand (`src/gedeeld/thema.css`). Geen losse kleurwaarden in de componenten. Zo kan later een donkere modus (papier en inkt omgekeerd). Donker valt buiten deze mockup. |
| KL6 | PDF's veranderen niet. Het palet geldt alleen voor de schermen. |

Bij KL5: de donkere modus bestaat vanaf 0.9.8. De laatste zin van KL5 ("Donker valt buiten deze mockup") gaat over de mockup van toen.

---

## 2. Rollen

| # | Regel |
| --- | --- |
| TH1 | Er zijn drie basiskleuren met een **rol**: `--papier` (het vlak), `--inkt` (alles op het vlak) en `--vermiljoen` (het accent). |
| TH2 | Een thema geeft alleen `--papier` en `--inkt` een waarde. Licht: `#faf5ea` en `#2a2620`. Donker: `#2a2620` en `#faf5ea`. `--vermiljoen` is in beide thema's `#e34234`. |
| TH3 | Elke andere tint is een mengsel van de basiskleuren, met één vast percentage voor beide thema's (tabel in paragraaf 3). Een mengsel krijgt nooit een eigen waarde per thema. Uitzonderingen: `--schaduw` (TH7) en de zeven tokens met `light-dark()` in tabel 3.2 (voorlopig, 7.2). `--ruimte` en `--ruimte-as` zijn geen uitzondering meer: zij geven `--werkvlak` en `--inkt` door (besluit K2, 3.3). |
| TH4 | Het thema staat op `<html>` als `data-thema="licht"` of `data-thema="donker"`. Alleen `src/gedeeld/thema.css` heeft een selector op `data-thema`. Het blok voor donker zet `--papier`, `--inkt`, `--schaduw` en `color-scheme`; alleen dit blok zet tokens. Daarnaast heeft `thema.css` vijf regels voor donker met gewicht nul, voor knoppen, velden en plaatshouders zonder eigen stijl (onder tabel 3.2; voorlopig). De regels van `.bound-venster` (besluit K1, onder tabel 3.2) kennen het thema niet: zij hebben geen selector op `data-thema`. |
| TH5 | Een component kent het thema niet. Geen `if (donker)`, geen selector op `data-thema`, geen `prefers-color-scheme` buiten `src/gedeeld/`. Ook geen `light-dark()` en geen `color-scheme` in een component: alleen tokens. Uitzonderingen: het startblok van `index.html` (TK3, voorlopig) en het menu Beeld › Thema zelf (`beeld.svelte.ts` en `beeldmenu.ts` in `src/gedeeld/ui/raam/`), dat de keuze toont en zet. |
| TH6 | Geen kleur buiten de tokens in de UI: geen hex, geen `rgb(`, geen `hsl(`, geen kleurnaam (ook niet `white` en `black` in CSS). Dit geldt voor `src/start/`, `src/gedeeld/ui/`, `src/stab/ui/` en `src/boxbuilder/ui/`. |
| TH7 | `--schaduw` is in licht `inkt 14 % + transparant`. In donker is inkt licht; een lichte schaduw is fout. Daarom in donker: `zwart 45 % + transparant` (voorlopig, VK7). Een sluier of schaduw is nooit een eigen mengsel van `--inkt` met transparant: gebruik `--sluier`, `--sluier-zwaar`, `--schaduw`, of `--schaduw-inkt` voor een eigen percentage (tabel 3.2). Een zwevend vlak heeft ook een rand van 1 px in `--rand`. Voorlopig: een zwevend vlak dat vóór 0.9.8 geen rand had (de tooltip, de eigen dialogen van StabApp, de Papierbibliotheek, VrijPopup), heeft de rand alleen in donker, met `--tip-rand`; in licht blijft het zoals het was (TH9). |
| TH8 | Een inktvlak (de primaire knop, een actief gereedschap, een tooltip) is altijd `background: var(--inkt)` met `color: var(--papier)`. Nooit een van de twee los. |
| TH9 | Het lichte thema verandert niet door 0.9.8. Elk scherm in licht is na 0.9.8 pixel voor pixel gelijk aan het scherm ervoor, behalve op de plaatsen die het plan 0.9.8 zelf nieuw bouwt: het hoofdmenu (ook het vinkje "Onthoud mijn keuze"); de menubalk (het logo, en de menu's Beeld en Help, die langer worden); de vlakken van IN2; de lege toestanden (LG4); het venster Over Bound (LG6); het logo in het werkvlak (LG3, standaard aan; TT6 vergelijkt met het logo uit); en het nieuwe menu Beeld in StabApp Export (DM6, voorlopig). Daarbij komen drie besluiten van de gebruiker na stap E (7.4): de kale knoppen en velden van een klein venster met `bound-venster`, met de hoofdknop als inktvlak (K1); de 3D-ruimte in de kleur van het werkvlak (K2); en de lege toestand van de Papierbibliotheek (K5). Een verschil in licht dat niet in deze lijst staat, is een fout of staat in 7.2. |

---

## 3. De tokens en hun contrast

Berekend met `color-mix(in oklab)` en de formule van WCAG 2. "Tekst" is 4,5 : 1 of meer. "Niet-tekst" is 3 : 1 of meer. De kolommen "Op papier" geven het contrast van het token op `--papier`.

### 3.1 De basiskleuren en de mengsels

| Token | Mengsel | Licht | Donker | Op papier: licht | Op papier: donker | Mag voor |
| --- | --- | --- | --- | --- | --- | --- |
| `--papier` | – | `#faf5ea` | `#2a2620` | – | – | het vlak: de achtergrond van alle vlakken, menu's en dialogen; tekst op een inktvlak (TH8) |
| `--inkt` | – | `#2a2620` | `#faf5ea` | 13,8 | 13,8 | alle tekst, iconen, lijnen |
| `--inkt-70` | inkt 70 % | `#625d56` | `#b6b1a7` | 6,0 | 7,0 | tweede tekst |
| `--inkt-55` | inkt 55 % | `#807b73` | `#959088` | **3,9** | 4,8 | sneltoetsen en eenheden, zoals het was (bekend punt, voorlopig, VK2); niet voor nieuwe kleine tekst |
| `--inkt-30` | inkt 30 % | `#b6b1a7` | `#625d56` | 2,0 | 2,3 | alleen uitgeschakeld (geen eis) |
| `--rand` | inkt 15 % | `#d7d2c8` | `#45413a` | 1,4 | 1,5 | scheidingslijnen (sier) |
| `--raster` | inkt 12 % | `#ded9cf` | `#3f3b34` | – | – | raster |
| `--hover` | inkt 8 % | `#e7e2d8` | `#38342d` | – | – | vlak onder tekst in `--inkt` (11,4 of meer) |
| `--werkvlak` | inkt 6 % | `#ece7dc` | `#35302a` | – | – | vlak |
| `--balk` | inkt 4 % | `#f1ece1` | `#312d27` | – | – | vlak onder tekst in `--inkt` (12,6 of meer) |
| `--vermiljoen` | – | `#e34234` | `#e34234` | 3,8 | 3,7 | niet-tekst; geen kleine tekst (KL2) |
| `--verm-zacht` | vermiljoen 12 % | `#fbe1d4` | `#3f2c23` | – | – | vlak onder tekst in `--inkt` (12,1) |

Een mengsel met inkt is "inkt + papier"; `--verm-zacht` is "vermiljoen 12 % + papier".

### 3.2 De tokens die niet met het thema wisselen zoals de rest

| Token | Waarde in licht | Waarde in donker | Contrast | Mag voor |
| --- | --- | --- | --- | --- |
| `--vel` | `#faf5ea` | `#faf5ea` (voorlopig, VK3) | – | het vlak van een vel: een voorbeeld van een pagina, een uitslag, een vel of een print 1:1 (IN2) |
| `--vel-inkt` | `#2a2620` | `#2a2620` | 13,8 op `--vel`, in beide thema's | tekst en lijnen op een vel (IN2); nergens anders |
| `--schaduw` | inkt 14 % + transparant | zwart 45 % + transparant (voorlopig, VK7) | – (sier, geen eis) | de schaduw van een zwevend vlak, samen met een rand van 1 px in `--rand` (TH7) |
| `--schaduw-inkt` | `--inkt` (`#2a2620`) | zwart (`#000000`) | – (geen eis) | de kleur van een sluier, een schaduw of een ring om inhoud met een eigen percentage: `color-mix(in oklab, var(--schaduw-inkt) 60%, transparent)` (TH7). In gebruik: het vlak en de balken rond een scan in Ware grootte, en de ring om de stip van een papierkleur in Export. Nooit dekkend, nooit voor tekst |
| `--sluier` | inkt 18 % + transparant | zwart 45 % + transparant (voorlopig) | – (geen eis) | de sluier achter een dialoog (TH7) |
| `--sluier-zwaar` | inkt 35 % + transparant | zwart 60 % + transparant (voorlopig) | – (geen eis) | de sluier achter een venster over het hele scherm (TH7) |
| `--schaduw-18` | inkt 18 % + transparant | `--schaduw` (zwart 45 % + transparant) | – (sier, geen eis) | de schaduw van een vel en van een zwevend paneel in Export, zoals vóór 0.9.8 (TH7, TH9) |
| `--schaduw-20` | inkt 20 % + transparant | `--schaduw` (zwart 45 % + transparant) | – (sier, geen eis) | de schaduw van het venster in de Uitsnede-editor, zoals vóór 0.9.8 (TH7, TH9) |
| `--veld-rand` | `--rand` (`#d7d2c8`) | `--inkt-55` (`#959088`) | op papier: licht **1,4**, donker 4,8 | de rand van een invoerveld of een staal dat al een eigen rand in `--rand` had (CT2). In licht zoals het was (bekend punt, TH9); voorlopig |
| `--tip-rand` | transparant (geen lijn) | `--rand` (`#45413a`) | – (sier, geen eis) | de haarlijn van 1 px om een zwevend vlak dat in licht geen rand had, als `box-shadow: 0 0 0 1px`: de tooltip, de vijf eigen dialogen van StabApp, de Papierbibliotheek en VrijPopup (TH7); voorlopig. Staat er een uitgeschakeld veld in het vlak (Formaat wijzigen), dan `inset`: een doorzichtige schaduw buiten het vlak verandert in licht de kleur van dat veld met 1 van 255 (TH9) |

`--vel` en `--vel-inkt` hebben in beide thema's de lichte waarde. `--schaduw` is het enige token dat het blok voor donker een eigen waarde geeft (TH3, TH4). De zeven tokens eronder zijn `light-dark(licht, donker)`: in licht letterlijk de waarde van vóór 0.9.8 (TH9), in donker zwart of een bestaand token, omdat een mengsel van inkt met transparant in donker licht is (TH7). Dit is de tweede uitzondering op TH3 (voorlopig; voorstel aan de gebruiker).

Geen token, wel in `thema.css`: knoppen, velden, keuzelijsten, vinkjes en plaatshouders **zonder eigen stijl** tekent in licht de browser (TH9), behalve in een klein venster (zie de volgende alinea). In donker krijgen zij de tokens met regels van gewicht nul (`:where(:root[data-thema="donker"]) :where(button, select, textarea, input)`: vlak `--papier`, tekst `--inkt`, rand `--inkt-55`; uitgeschakeld `--inkt-30`; `accent-color: var(--inkt)`; plaatshouder `--inkt-70`). Elke stijl van een component wint, per eigenschap. Dit zijn de enige selectors op `data-thema` naast het blok voor donker (TH4; voorlopig, voorstel aan de gebruiker). `input[type=color]` en `input[type=file]` vallen erbuiten. Er is geen basisregel voor beide thema's met `light-dark()`: in Chromium zet elke regel van de auteur op het vlak of de rand de systeemtekening uit, en dan verandert licht.

**Een klein venster: de klasse `bound-venster` (besluit K1).** Staat die klasse op de wortel van een venster (in de markup van de component), dan hebben de kale knoppen en velden daarbinnen in **beide** thema's de stijl van Bound, gelijk aan `.dknop` en de velden van `Dialoog.svelte`:

- knop: 28 px hoog, rand 1 px `--inkt-55`, hoeken 3 px, vlak `--papier`, tekst `--inkt`; onder de muis `--hover`;
- hoofdknop `button.primair`: een inktvlak (vlak `--inkt`, tekst `--papier`, vet; KL3, TH8). Eén hoofdknop per venster;
- veld en keuzelijst: ten minste 24 px hoog, rand 1 px `--veld-rand`, hoeken 2 px, vlak `--papier`, tekst `--inkt`;
- uitgeschakeld: dekking 45 %; vinkje, keuzerondje en schuif: `accent-color: var(--inkt)`; focus: 2 px `--vermiljoen`; plaatshouder: `--inkt-70`.

De regels staan alleen in `thema.css`, na de regels voor donker, en hebben gewicht nul (`:where(.bound-venster) :where(button)`): elke stijl van een component wint, per eigenschap. Een component schrijft de selector `.bound-venster` nooit zelf. Een knop met meer dan één regel tekst zet zelf `height: auto`. `input[type=color]` en `input[type=file]` vallen erbuiten. De vorm van het venster zelf (rand, schaduw, hoeken) hoort niet bij K1 en is in licht gebleven zoals zij was. De klasse staat op: de vijf eigen dialogen van StabApp (Doos, Knippen, Afdrukken, Formaat wijzigen, Motief invoegen), Rij van kopieën, de panelen Versies, Foto, Motiefgegevens, Naaiproeven en Wikkel, en in Boxbuilder op VrijPopup, de Papierbibliotheek (ook als tab Papier van het hoofdmenu), Ware grootte en het paneel Grijsbord in Export.

De kleur van de pagina staat alleen op `<html>` (`background: var(--papier)`, `color: var(--inkt)`); `body` erft de achtergrond. Zet geen eigen achtergrond op `body`: dan komt de lichte flits bij de start in donker terug (TK3).

Eén tint buiten de tabel (voorlopig): de tekst op het donkere vlak van Ware grootte is `color-mix(in oklab, var(--vel-inkt) 8%, var(--vel))`, in de component zelf. Dat is in beide thema's de lichte waarde van `--hover` (`#e7e2d8`). Het hoort een token te worden (7.2).

### 3.3 De 3D-ruimte

IN3 zegt: de achtergrond van de 3D-ruimte is `--werkvlak`. Besluit K2 van de gebruiker: dat geldt in beide thema's. De lichte 3D-achtergrond is daardoor `#ece7dc` (vóór 0.9.8 en tot stap F: `#faf8f4`) en de assen zijn `--inkt` (was `#222222`). De namen `--ruimte` en `--ruimte-as` blijven bestaan voor de code die op het canvas tekent; zij geven alleen een ander token door.

| Token | Licht | Donker | Op `--ruimte`: licht | Op `--ruimte`: donker | Mag voor |
| --- | --- | --- | --- | --- | --- |
| `--ruimte` | `--werkvlak` (`#ece7dc`) | `--werkvlak` (`#35302a`) | – | – | het vlak van de 3D-ruimte (besluit K2: in beide thema's het werkvlak, IN3) |
| `--ruimte-as` | `--inkt` (`#2a2620`) | `--inkt` (`#faf5ea`) | 12,2 | 12,0 | stippellijnen, maatlijnen en assen in de 3D-ruimte (CT2: 3 : 1 of meer in beide thema's) |
| `--ruimte-lijn` | `#3a3a3a` | `#3a3a3a` | – | – | de randlijn van een deel; ligt op het model (IN1), geen eis |
| `--ruimte-greep` | `#1f6feb` | `#1f6feb` | 3,8 | **2,8** | de greep om een deel te verslepen; ligt op het model |
| `--ruimte-pijl` | `#d9822b` | `#d9822b` | 2,4 | 4,5 | de pijl van een beweging bij het model |
| `--ruimte-botsing` | `#d03030` | `#d03030` | 4,1 | 2,6 | een botsing: de kleur van het deel van het model dat botst |

Hoe het werkt: `--ruimte` is `var(--werkvlak)` en `--ruimte-as` is `var(--inkt)`; zij wisselen dus met het thema mee zoals elk mengsel (TH3). De vier andere tokens liggen op het model (inhoud, IN1) en hebben één vaste waarde.

Bekende punten: `--ruimte-greep` haalt naast het model, op `--ruimte`, in donker 2,8 : 1, en `--ruimte-pijl` in licht 2,4 : 1 (was 2,8 op het oude lichte vlak). Dat is onder 3 : 1 (CT2). Op het model zelf hangt het contrast af van het materiaal. De test legt de waarden vast.

### 3.4 Bekend punt: `--inkt-55`

`--inkt-55` op papier is in licht 3,9 : 1. Het plan UI-vernieuwing gebruikt deze tint voor sneltoetsen en eenheden (kleine tekst). Dat is minder dan 4,5 : 1. Op `--balk` is het 3,5 : 1. Dit bestaat al; de donkere modus maakt het niet erger (4,8).

Voorlopig (VK2): het blijft zoals het is. Het lichte thema verandert niet (TH9).

---

## 4. Regels voor contrast

| # | Regel |
| --- | --- |
| CT1 | Tekst onder 18 px vet of 24 px gewoon: 4,5 : 1 of meer op haar vlak, in beide thema's. Dat is `--inkt` of `--inkt-70`. |
| CT2 | Iconen, lijnen, de focusring en de rand van een invoerveld: 3 : 1 of meer. |
| CT3 | Geen tekst in vermiljoen onder 18 px vet (KL2). Vermiljoen op een inktvlak is 3,7 : 1 in licht en 3,8 : 1 in donker: alleen niet-tekst. |
| CT4 | Een staat verschilt ook in vorm, niet alleen in kleur (KL4). |
| CT5 | De test `tests/gedeeld/contrast.test.ts` rekent de tabel van paragraaf 3 na uit `thema.css`, voor beide thema's. Een nieuw token zonder regel in de tabel "mag voor" maakt de test rood. |

---

## 5. Inhoud en UI

| # | Regel |
| --- | --- |
| IN1 | **Inhoud houdt haar kleur in elk thema.** Inhoud is: de kleur van een papier, een materiaal of het palet; een scan of foto; de PDF; een SVG- of PNG-export; een materiaal op het 3D-model. |
| IN2 | **Een vel is altijd licht.** Een voorbeeld van een pagina, een uitslag, een vel of een print 1:1 ligt op een vlak `--vel` met tekst en lijnen in `--vel-inkt`. Deze twee tokens hebben in beide thema's de lichte waarde (`#faf5ea` en `#2a2620`; voorlopig, VK3). Tekst op een vel is `--vel-inkt`, nooit `--inkt`. Een formulier, een kaart of een kader met velden en knoppen is geen vel maar UI: `--papier`, en het volgt het thema (voorlopig, zie hieronder). |
| IN3 | **De 3D-ruimte is UI, het model is inhoud.** De achtergrond is `--werkvlak`, in beide thema's (besluit K2; de code leest het token `--ruimte`, zie 3.3). Randlijnen, stippellijnen, maatlijnen, labels en grepen lezen een token. De materialen in `drie-d/kleuren.ts` blijven vast. |
| IN4 | **Code die op een canvas tekent** (three.js, 2D-canvas, WebGL) leest kleuren van de UI alleen met `themaKleur(naam)` uit `src/gedeeld/thema.ts`. Deze code luistert naar het signaal `themaGewijzigd` en tekent dan opnieuw. Een bewaard beeld vervalt bij dat signaal. |
| IN5 | **Een export gebruikt nooit de kleuren van het scherm.** Het lijndiagram (PNG) en elke andere export tekenen met vaste, lichte kleuren (KL6). |
| IN6 | Iconen gebruiken `currentColor` (IR1). Het logo in de UI ook. |
| IN7 | De illustraties van het hoofdmenu zijn UI: zij volgen het thema. In donker is het boek licht en het vlak donker. |

Bij IN1: de kleuren in `src/boxbuilder/kern/` (papier, materiaal, palet), in `src/*/teken/` en `src/*/pdf/` (tekeningen voor de PDF), in `drie-d/kleuren.ts` (materialen) en in `Kleurkiezer.svelte` zijn inhoud. Zij zijn geen fout tegen TH6.

Bij IN2: vóór 0.9.8 stond in `src/boxbuilder/ui/` zeven keer `background: white`. Drie daarvan zijn een vel en zijn nu `var(--vel)`: de tekeningen in `VlakUitslagen`, de tekening in `Vouwkartonpaneel` en de tekening in `VrijPopup` (het onderschrift daar is `--vel-inkt`). Vier zijn UI en zijn nu `var(--papier)`: het formulier en de kaart in `Papierbibliotheek`, de kaders van papiersoort en resultaat in `Papierpaneel` en de varianten in `Vakkenpaneel`. Op die vier staan velden, knoppen en tekst in tokens; als `--vel` zouden het in donker lichte eilanden zijn en moest alles erop naar `--vel-inkt`. In licht zijn `--papier` en `--vel` gelijk (`#faf5ea`), dus het verschil is alleen in donker te zien. Dit wijkt af van het plan (U1, DM3: alle zeven `--vel`) en is voorlopig (7.2). De voorbeelden van vellen zijn: Export van StabApp, Export van Boxbuilder, Uitslag, Vellen, Papierbibliotheek (ware grootte) en AfdrukVenster.

Bij IN5: de plaatsen waar een beeld naar een canvas gaat, zijn `Studio.svelte` en `ExportScherm.svelte`.

---

## 6. De keuze van het thema

| # | Regel |
| --- | --- |
| TK1 | Beeld › Thema heeft drie keuzes: **Systeem** (standaard), **Licht**, **Donker** (voorlopig, VK4). De keuze staat in `localStorage` (`bound.thema`), zoals de taal. |
| TK2 | Bij "Systeem" volgt Bound `prefers-color-scheme`, ook als Windows wisselt terwijl de app open is. |
| TK3 | Het thema staat op `<html>` vóór de eerste tekening. `src/main.ts` roept daarvoor `startThema()` uit `src/gedeeld/thema.ts` aan, vóór `mount`. Alleen `thema.ts` zet het attribuut; `index.html` heeft het niet. Er is geen lichte flits bij de start in donker. **Eén uitzondering (voorlopig):** `index.html` loopt vóór de bundel en kan `thema.css` en `thema.ts` dan nog niet gebruiken. Een klein blok daar leest de keuze (`bound.thema`, bij "Systeem" `prefers-color-scheme`) en zet alleen de achtergrond en de tekstkleur van `<html>`, met de waarden van TH2. Het laadscherm (LG5) staat in hetzelfde bestand en gebruikt ook `--vermiljoen` als vaste waarde. `src/main.ts` haalt die kleuren en het laadscherm weg zodra de app er is. `tests/gedeeld/thema.test.ts` vergelijkt de waarden met `thema.css`. |
| TK4 | De titelbalk van het venster volgt het thema, als Tauri 2 dat toelaat (`setTheme` op het venster). Kan het niet: de titelbalk volgt Windows; noteer het. |
| TK5 | De wissel heeft geen animatie. Bij `prefers-reduced-motion` verandert er dus niets extra. |
| TK6 | Sleutels: `thema.titel`, `thema.systeem`, `thema.licht`, `thema.donker` (nl en en). |

---

## 7. Voorlopige keuzes

### 7.1 Keuzes uit het plan

Deze regels volgen voorstel (a) van het plan 0.9.8, hoofdstuk 10. Zij gelden voorlopig, tot de gebruiker anders beslist. Beslist de gebruiker anders, dan verandert dit document mee.

| # | Keuze | Wat nu geldt (voorlopig) | De andere keuze | Regel |
| --- | --- | --- | --- | --- |
| VK2 | `--inkt-55` voor kleine tekst | Het blijft zoals het is; het is een bekend punt (3.4). Het lichte thema verandert niet (TH9). | Het mengsel sterker maken, tot 4,5 : 1. Sneltoetsen en eenheden worden dan iets donkerder in licht. | tabel 3.1 |
| VK3 | De kleur van een vel | Het lichte papier `#faf5ea`, ook in donker. | Zuiver wit `#ffffff`. | IN2, tabel 3.2 |
| VK4 | Wie kiest het thema | Systeem, Licht en Donker; standaard Systeem. | Alleen Licht en Donker; standaard Licht. | TK1 |
| VK7 | De schaduw in donker | Zwart 45 %. | Geen schaduw in donker, alleen de rand. | TH7, tabel 3.2 |

### 7.2 Keuzes van de bouw

Deze keuzes staan niet in het plan. De bouw nam ze om donker goed te krijgen zonder licht te veranderen (TH9). De gebruiker kan ze bij de stop veranderen. De volledige lijst, ook van wat open is, staat in `docs/status/0.9.8-visueel.md`.

| Keuze | Wat nu geldt (voorlopig) | Regel |
| --- | --- | --- |
| Tokens met `light-dark()` | Zeven tokens voor sluier, schaduw en rand: in licht de oude waarde, in donker zwart of een bestaand token. | TH3, tabel 3.2 |
| De sluier in donker | Zwart 45 % (`--sluier`) en zwart 60 % (`--sluier-zwaar`). Niet in een browser gemeten. | TH7, tabel 3.2 |
| Kale knoppen en velden buiten een klein venster | In licht tekent de browser ze; in donker krijgen zij de tokens uit vijf regels in `thema.css`. In een klein venster geldt besluit K1 (7.4). | TH4, onder tabel 3.2 |
| De rand om een zwevend vlak | Waar licht geen rand had: alleen in donker (`--tip-rand`). | TH7 |
| De rand van een veld | `--veld-rand`: in licht `--rand` (1,4 : 1, onder CT2), in donker `--inkt-55`. | CT2, tabel 3.2 |
| Formulier en kaart | Vier van de zeven witte vlakken zijn `--papier`, niet `--vel`. | IN2 |
| Ware grootte | Het vlak rond de scan is in beide thema's donker; de tekst is een vaste lichte tint in de component. | onder tabel 3.2 |
| Het startblok | `index.html` kent vijf vaste kleuren en zet de achtergrond vóór de bundel. | TH5, TK3 |
| Het menu Beeld in StabApp Export | Nieuw menu met alleen Thema en Taal. | TH9 |
| Speling in TT6 | Twee schermen van StabApp Export mogen in licht 20 beeldpunten verschillen. De oorzaak is niet gevonden. | TT6 |

Bekende punten die blijven (herstel verandert licht): `--inkt-55` voor kleine tekst (VK2); de rand van een veld in licht; de rand om een zwevend vlak dat in licht geen rand had; de focusring van de browser om een dialoog en om enkele velden (besluit K4: blijft zo); "Past niet" en het actieve maatlabel in vermiljoen (CT3); de baan van een wissel die uit staat (`--inkt-30`); een zwevend venster dat doorzichtig is (ZV1) in donker.

### 7.3 Logo en hoofdmenu

De keuzes VK5 (het silhouet van het logo voor 16 en 24 px), VK6 (de Engelse subtitel van StabApp) en VK8 (het logo in het werkvlak) gaan over het logo en het hoofdmenu. Zij veranderen geen regel van dit document. Ook daar geldt voorlopig voorstel (a): de afgeleide versie uit de mockup, "Japanese stabbinding", en het logo in het werkvlak standaard aan.

### 7.4 Besluiten van de gebruiker na stap E

Deze vijf keuzes heeft de gebruiker op 28 december 2026 beslist. Zij zijn niet voorlopig.

| # | Besluit | Regel |
| --- | --- | --- |
| K1 | Ja: kale knoppen en velden in de kleine vensters hebben ook in licht de stijl van Bound; de hoofdknop is een inktvlak. Mechanisme: de klasse `bound-venster`. | KL3, TH8, TH9, onder tabel 3.2 |
| K2 | Ja: de 3D-ruimte heeft in beide thema's de kleur van het werkvlak (`--ruimte` = `--werkvlak`, `--ruimte-as` = `--inkt`). | IN3, 3.3, TH9 |
| K3 | Het grote logo achter het hoofdmenu blijft zoals het voorbeeld (de mockup: 113 % van de vensterhoogte). | HM7 van het plan |
| K4 | De focusrand van de browser om een venster en om het veld in ModuleBewaren en EigenModules blijft zoals hij is. | – |
| K5 | Ja: de lege Papierbibliotheek toont de lege toestand met het logo (`LegeToestand`), met de knop "Scan toevoegen…". | LG4, TH9 |

---

## 8. Tests die deze regels bewaken

| # | Test | Bewaakt |
| --- | --- | --- |
| TT1 | `tests/gedeeld/kleuren-ui.test.ts`: de kleurtest over `src/start/`, `src/gedeeld/ui/`, `src/stab/ui/` en `src/boxbuilder/ui/`. Een treffer is: een hex, `rgb(`, `hsl(`, `color(`, elke CSS-kleurnaam (ook `white` en `black`), een systeemkleur (`Canvas`, `ButtonText`) als waarde, `new Color(getallen)`, en een eigen eigenschap (`--x`) in een component met een andere waarde dan een token, een maat of een getal. Een lijst met uitzonderingen noemt elk bestand met inhoud (bijvoorbeeld `Kleurkiezer.svelte`), met de reden. | TH6 |
| TT2 | `tests/gedeeld/thema.test.ts`: alleen `thema.css` heeft `data-thema`; alleen `src/gedeeld/` heeft `prefers-color-scheme`; precies één blok met `data-thema` zet tokens, en dat zet precies vier dingen; elke andere regel met `data-thema` begint met `:where(:root[data-thema="donker"])`, heeft gewicht nul, zet geen token en gebruikt alleen tokens als kleur. In de mappen van de UI staat ook geen `light-dark(`, `color-scheme`, `themaVan`, `leesThema`, `beeld.thema` of de tekst "donker" of "licht", behalve in het menu Beeld › Thema zelf (twee benoemde bestanden). De test vergelijkt ook de vaste kleuren van `index.html` met `thema.css` (TK3). Blok "TT2 (K1)": de regels van `.bound-venster` hebben gewicht nul, geen `data-thema`, zetten geen token, gebruiken alleen tokens, hebben de maten van `Dialoog.svelte` en staan na de regels voor donker; `.primair` is de enige klasse; geen component schrijft de selector zelf. | TH4, TH5, K1 |
| TT3 | `tests/gedeeld/contrast.test.ts`: rekent de tabel van paragraaf 3 na. Elke `--naam` in `thema.css` is een kleurtoken en heeft een regel in de lijst "mag voor" van de test (behalve `--letter`). Een token staat alleen in `:root` of in het blok voor donker. `thema.css` heeft geen `@media`, `@supports` of geneste regel: de test leest die niet. | CT1–CT5 |
| TT4 | Playwright `thema.spec.ts`: Beeld › Thema wisselt; de keuze blijft na herladen; "Systeem" volgt `colorScheme` van de browser; geen flits: vóór de bundel loopt, heeft het scherm al de kleur van het papier van de keuze (keuze donker bij systeem licht, en omgekeerd). De illustratie van het hoofdmenu wisselt mee (IN7). | TK1–TK3, IN7 |
| TT5 | Playwright `thema-schermen.spec.ts`: de lijst van schermen in `tests/ui/helpers/schermen/`. Voor elk scherm in donker: de achtergrond van `body` is `--papier` donker; geen zichtbaar element met eigen tekst heeft een contrast onder 3 : 1 met zijn eigen achtergrond. Niet gemeten: tekst op een vel (IN2, het veld `vel` van het scherm); inhoud (IN1: een staal, een scan, `<img>`, `<canvas>`, een vlak met een eigen beeld of kleur); tekst in `<svg>` (wordt wel geteld en gemeld); uitgeschakelde elementen (`:disabled`, `aria-disabled`, `.grijs`, `[inert]`); en tekst waar iets anders overheen ligt. **Een nieuw scherm hoort in deze lijst.** De test `tests/gedeeld/thema-schermen.test.ts` controleert dat elk `.svelte`-bestand van de UI in de lijst voorkomt (behalve wat alleen in de Tauri-app te zien is) en dat de referentiebeelden bij de lijst horen. | automatisch donker |
| TT6 | Playwright `thema-licht.spec.ts`: elk scherm van de lijst is in licht gelijk aan het beeld van vóór 0.9.8 (TH9), met het logo in het werkvlak uit. Afgedekt: de linkerhoek van de menubalk, de vellen van het scherm (`vel`) en wat het scherm in `masker` noemt (29 schermen; de reden staat erbij). Zonder referentie: de module start (het hoofdmenu is nieuw) en 8 schermen met `geenReferentie` (lege toestanden, Over Bound, het menu Beeld, een kleurkiezer of voorstelveld op een vlak dat verandert). Twee schermen hebben een speling van 20 beeldpunten (7.2). Na de besluiten K1, K2 en K5 zijn 57 van de 122 referenties vernieuwd (stap F): 19 schermen met een klein venster, 7 met een klein venster boven de 3D-ruimte, 30 met de 3D-ruimte en de lege Papierbibliotheek; die beelden zijn dus van 0.9.8 en niet van vóór 0.9.8. De referenties zijn beelden van Chrome op Linux. De test draait daarom alleen lokaal, met `THEMA_LICHT=1` op Linux; in de CI (Windows) is zij overgeslagen. | TH9 |

De Playwright-tests staan in `tests/ui/`.
