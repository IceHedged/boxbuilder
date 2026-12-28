# Bound – regels kleur en thema

**Datum:** 28 december 2026.
**Status:** geldt vanaf 0.9.8.
**Voor:** iedereen die een scherm, venster of dialoog van Bound bouwt of verandert.
**Bron:** hoofdstuk 3 en 8 van `docs/Bound – plan 0.9.8 visuele vernieuwing (kleurregels, donkere modus, hoofdmenu, logo).md` en hoofdstuk 5.3 van `docs/Bound – plan UI-vernieuwing StabApp Studio (mockups, werkbalk, menu's, palet).md`.
**Voorlopig:** vier regels volgen een voorstel waar de gebruiker nog over kan beslissen (VK2, VK3, VK4, VK7). Zij staan in paragraaf 7 en zijn in de tekst gemerkt met "voorlopig".

---

## 0. Voor wie een nieuw scherm bouwt

Bound heeft twee thema's: licht en donker. Het verschil is één wissel: `--papier` en `--inkt` wisselen van waarde. Alle andere tinten zijn mengsels van die twee en volgen vanzelf.

**Gebruik alleen tokens. Dan werkt donker vanzelf.**

In het kort:

1. Elke kleur in de UI is een token uit `src/gedeeld/thema.css` (TH6). Geen hex, geen `rgb(`, geen `hsl(`, geen kleurnaam.
2. Een component kent het thema niet (TH5).
3. Tekst is `--inkt` of `--inkt-70` (CT1). Vermiljoen is voor niet-tekst (CT3).
4. Een inktvlak heeft altijd `--inkt` als vlak en `--papier` als tekst, samen (TH8).
5. Een vel is altijd licht: `--vel` met `--vel-inkt` (IN2).
6. Inhoud houdt haar kleur (IN1). Een export gebruikt nooit de kleuren van het scherm (IN5).
7. Code die op een canvas tekent, leest kleuren met `themaKleur(naam)` en tekent opnieuw bij `themaGewijzigd` (IN4).
8. Een nieuw token krijgt een regel in de tabel van paragraaf 3 (CT5). Een nieuw scherm komt in de lijst van TT5 (paragraaf 8).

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
| TH3 | Elke andere tint is een mengsel van de basiskleuren, met één vast percentage voor beide thema's (tabel in paragraaf 3). Een mengsel krijgt nooit een eigen waarde per thema. Enige uitzondering: `--schaduw` (TH7). |
| TH4 | Het thema staat op `<html>` als `data-thema="licht"` of `data-thema="donker"`. Alleen `src/gedeeld/thema.css` heeft een selector op `data-thema`. Het blok voor donker zet `--papier`, `--inkt`, `--schaduw` en `color-scheme`. |
| TH5 | Een component kent het thema niet. Geen `if (donker)`, geen selector op `data-thema`, geen `prefers-color-scheme` buiten `src/gedeeld/`. Enige uitzondering: het startblok van `index.html` (TK3, voorlopig). |
| TH6 | Geen kleur buiten de tokens in de UI: geen hex, geen `rgb(`, geen `hsl(`, geen kleurnaam (ook niet `white` en `black` in CSS). Dit geldt voor `src/start/`, `src/gedeeld/ui/`, `src/stab/ui/` en `src/boxbuilder/ui/`. |
| TH7 | `--schaduw` is in licht `inkt 14 % + transparant`. In donker is inkt licht; een lichte schaduw is fout. Daarom in donker: `zwart 45 % + transparant` (voorlopig, VK7). Een zwevend vlak heeft in beide thema's ook een rand van 1 px in `--rand`. |
| TH8 | Een inktvlak (de primaire knop, een actief gereedschap, een tooltip) is altijd `background: var(--inkt)` met `color: var(--papier)`. Nooit een van de twee los. |
| TH9 | Het lichte thema verandert niet door 0.9.8. Elk scherm in licht is na 0.9.8 pixel voor pixel gelijk aan het scherm ervoor, behalve het hoofdmenu, de menubalk (logo) en de vlakken van IN2. |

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

`--vel` en `--vel-inkt` hebben in beide thema's de lichte waarde. `--schaduw` is het enige token met een eigen waarde per thema (TH3).

### 3.3 De 3D-ruimte (voorlopig)

IN3 zegt: de achtergrond van de 3D-ruimte is `--werkvlak`. Maar de lichte 3D-achtergrond van vóór 0.9.8 is `#faf8f4`. Dat is geen mengsel van papier en inkt, en `--werkvlak` is in licht `#ece7dc`. Met `--werkvlak` zou de 3D-weergave in licht dus veranderen, en dat mag niet (TH9). Daarom heeft de 3D-ruimte voorlopig eigen tokens. In licht hebben zij de kleur van vóór 0.9.8; in donker volgen de achtergrond en de assen het thema.

| Token | Licht | Donker | Op `--ruimte`: licht | Op `--ruimte`: donker | Mag voor |
| --- | --- | --- | --- | --- | --- |
| `--ruimte` | `#faf8f4` | `--werkvlak` (`#35302a`) | – | – | het vlak van de 3D-ruimte |
| `--ruimte-as` | `#222222` | `--inkt` (`#faf5ea`) | 15,0 | 12,0 | stippellijnen, maatlijnen en assen in de 3D-ruimte (CT2: 3 : 1 of meer in beide thema's) |
| `--ruimte-lijn` | `#3a3a3a` | `#3a3a3a` | – | – | de randlijn van een deel; ligt op het model (IN1), geen eis |
| `--ruimte-greep` | `#1f6feb` | `#1f6feb` | 4,4 | **2,8** | de greep om een deel te verslepen; ligt op het model |
| `--ruimte-pijl` | `#d9822b` | `#d9822b` | 2,8 | 4,5 | de pijl van een beweging bij het model |
| `--ruimte-botsing` | `#d03030` | `#d03030` | 4,8 | 2,6 | een botsing: de kleur van het deel van het model dat botst |

Hoe het werkt: `--ruimte` en `--ruimte-as` zijn `light-dark(licht, donker)`. Die functie volgt `color-scheme`, en dat zet het thema al (TH4). Het blok voor donker blijft dus precies vier dingen zetten. De vier andere tokens liggen op het model (inhoud, IN1) en hebben één vaste waarde.

Bekend punt: `--ruimte-greep` haalt naast het model, op `--ruimte`, in donker 2,8 : 1. Dat is net onder 3 : 1 (CT2). Op het model zelf hangt het contrast af van het materiaal. De test legt de waarde vast.

**Open vraag aan de gebruiker.** Mag de lichte 3D-achtergrond later `--werkvlak` worden (iets donkerder dan nu)? Dan vervallen `--ruimte` en `--ruimte-as`: de 3D-ruimte gebruikt dan `--werkvlak` en `--inkt`, zoals IN3 zegt. Tot dat besluit gelden de tokens hierboven.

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
| IN2 | **Een vel is altijd licht.** Een voorbeeld van een pagina, een uitslag, een vel of een print 1:1 ligt op een vlak `--vel` met tekst en lijnen in `--vel-inkt`. Deze twee tokens hebben in beide thema's de lichte waarde (`#faf5ea` en `#2a2620`; voorlopig, VK3). De zeven keer `background: white` wordt `var(--vel)`. Tekst op een vel is `--vel-inkt`, nooit `--inkt`. |
| IN3 | **De 3D-ruimte is UI, het model is inhoud.** De achtergrond is `--werkvlak` (voorlopig: `--ruimte`, zie 3.3). Randlijnen, stippellijnen, maatlijnen, labels en grepen lezen een token. De materialen in `drie-d/kleuren.ts` blijven vast. |
| IN4 | **Code die op een canvas tekent** (three.js, 2D-canvas, WebGL) leest kleuren van de UI alleen met `themaKleur(naam)` uit `src/gedeeld/thema.ts`. Deze code luistert naar het signaal `themaGewijzigd` en tekent dan opnieuw. Een bewaard beeld vervalt bij dat signaal. |
| IN5 | **Een export gebruikt nooit de kleuren van het scherm.** Het lijndiagram (PNG) en elke andere export tekenen met vaste, lichte kleuren (KL6). |
| IN6 | Iconen gebruiken `currentColor` (IR1). Het logo in de UI ook. |
| IN7 | De illustraties van het hoofdmenu zijn UI: zij volgen het thema. In donker is het boek licht en het vlak donker. |

Bij IN1: de kleuren in `src/boxbuilder/kern/` (papier, materiaal, palet), in `src/*/teken/` en `src/*/pdf/` (tekeningen voor de PDF), in `drie-d/kleuren.ts` (materialen) en in `Kleurkiezer.svelte` zijn inhoud. Zij zijn geen fout tegen TH6.

Bij IN2: de zeven plaatsen zijn `Vakkenpaneel`, `VlakUitslagen`, `VrijPopup`, `Papierpaneel`, `Papierbibliotheek` (2 ×) en `Vouwkartonpaneel` in `src/boxbuilder/ui/`. De voorbeelden van vellen zijn: Export van StabApp, Export van Boxbuilder, Uitslag, Vellen, Papierbibliotheek (ware grootte) en AfdrukVenster.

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

Deze regels volgen voorstel (a) van het plan 0.9.8, hoofdstuk 10. Zij gelden voorlopig, tot de gebruiker anders beslist. Beslist de gebruiker anders, dan verandert dit document mee.

| # | Keuze | Wat nu geldt (voorlopig) | De andere keuze | Regel |
| --- | --- | --- | --- | --- |
| VK2 | `--inkt-55` voor kleine tekst | Het blijft zoals het is; het is een bekend punt (3.4). Het lichte thema verandert niet (TH9). | Het mengsel sterker maken, tot 4,5 : 1. Sneltoetsen en eenheden worden dan iets donkerder in licht. | tabel 3.1 |
| VK3 | De kleur van een vel | Het lichte papier `#faf5ea`, ook in donker. | Zuiver wit `#ffffff`. | IN2, tabel 3.2 |
| VK4 | Wie kiest het thema | Systeem, Licht en Donker; standaard Systeem. | Alleen Licht en Donker; standaard Licht. | TK1 |
| VK7 | De schaduw in donker | Zwart 45 %. | Geen schaduw in donker, alleen de rand. | TH7, tabel 3.2 |

De keuzes VK5 (het silhouet van het logo voor 16 en 24 px), VK6 (de Engelse subtitel van StabApp) en VK8 (het logo in het werkvlak) gaan over het logo en het hoofdmenu. Zij veranderen geen regel van dit document. Ook daar geldt voorlopig voorstel (a): de afgeleide versie uit de mockup, "Japanese stabbinding", en het logo in het werkvlak standaard aan.

---

## 8. Tests die deze regels bewaken

| # | Test | Bewaakt |
| --- | --- | --- |
| TT1 | `tests/gedeeld/kleuren-ui.test.ts`: de bestaande kleurtest, nu over `src/start/`, `src/gedeeld/ui/`, `src/stab/ui/` en `src/boxbuilder/ui/`, en ook op `white`, `black` en andere kleurnamen in CSS. Een lijst met uitzonderingen noemt elk bestand met inhoud (bijvoorbeeld `Kleurkiezer.svelte`), met de reden. | TH6 |
| TT2 | `tests/gedeeld/thema.test.ts`: alleen `thema.css` heeft `data-thema`; alleen `src/gedeeld/` heeft `prefers-color-scheme`; het blok voor donker zet precies vier dingen. | TH4, TH5 |
| TT3 | `tests/gedeeld/contrast.test.ts`: rekent de tabel van paragraaf 3 na. | CT1–CT5 |
| TT4 | Playwright `thema.spec.ts`: Beeld › Thema wisselt; de keuze blijft na herladen; "Systeem" volgt `colorScheme` van de browser; geen lichte flits (het eerste beeld is donker). | TK1–TK3 |
| TT5 | Playwright `thema-schermen.spec.ts`: een lijst van schermen (elk scherm van de rooktest). Voor elk scherm in donker: de achtergrond van `body` is `--papier` donker; geen zichtbaar element met tekst heeft een contrast onder 3 : 1 met zijn eigen achtergrond, behalve op een vel (IN2) en bij een uitgeschakelde knop. **Een nieuw scherm hoort in deze lijst;** een test controleert dat de lijst gelijk is aan de lijst van de rooktest. | automatisch donker |
| TT6 | Playwright: elk scherm van `schermafdrukken*.spec.ts` in licht is gelijk aan vóór 0.9.8 (TH9), behalve de menubalk en de vlakken van IN2. | TH9 |

De Playwright-tests staan in `tests/ui/`.
