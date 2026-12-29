# Bound – plan 0.9.8: visuele vernieuwing (kleurregels, donkere modus, hoofdmenu, logo)

**Datum:** 25 december 2026.
**Voor:** Claude Code (uitvoering, in een cloudsessie op de repo `IceHedged/boxbuilder`) en de gebruiker (besluiten).
**Status:** klaar voor de start. De keuzes VK2–VK8 volgen voorstel (a), tenzij de gebruiker anders beslist.
**Wijziging 1 (28 december 2026):** de lichte werkwijze (hoofdstuk 9: LW1–LW9, één stop). 0.9.7 staat in `main` (`288c767d`, pull request #24). De branch `0.9.8-visueel` bestaat al, met dit plan en de lichte CI. Gewijzigd: de samenvatting, 2.3, N2, hoofdstuk 8 (slot), 9, 10 (VK1) en 11.
**Mockup:** het canvas "Bound – mockup hoofdmenu en logo" (zes artboards). De bestanden van de mockup staan in `Claude outputs/Bound 0.9.8 mockup/` op de pc van de gebruiker (bijlage 1).
**Bekeken voor dit document:** GitHub op 25 december 2026, na 15:13 UTC. `main` staat op `d054ee8b` (merge van #23, versie 0.9.6). `0.9.7-omzetten` staat op `299564ef` (STOP 1, pull request #24). De code van `main` is gelezen in een losse kopie. Er is niets in de repo veranderd.

**Let op.** De schermafbeeldingen van de donkere modus in de mockup komen uit een oude build (de map `dist` van begin december). Alle getallen en bestandsnamen in dit plan komen uit `main` (`d054ee8b`), niet uit die build.

---

## 0. Samenvatting

- Dit werk wordt versie **0.9.8**. 0.9.7 staat in `main`; het werk kan beginnen.
- 0.9.8 verandert alleen het uiterlijk. Daarom geldt de lichte werkwijze (hoofdstuk 9): geen zware tests van de rekenkern, één run van de CI aan het eind, één stop.
- De volgorde in dit plan is: eerst de regels voor kleur en contrast (hoofdstuk 3), daarna de bouw.
- De donkere modus is één wissel: `--papier` en `--inkt` wisselen van waarde. Alle andere tinten zijn mengsels en volgen vanzelf. De gebruiker heeft dit goedgekeurd.
- Een nieuw scherm krijgt de donkere modus vanzelf, als het alleen de tokens gebruikt. Drie tests bewaken dit (hoofdstuk 8).
- De UI van `main` gebruikt de tokens al bijna overal. Er zijn vier groepen uitzonderingen (2.2). Die zijn klein.
- Ronde 0.9.7 is klaar en samengevoegd (2.3). Er is geen conflict meer.

---

## 1. Omvang

| Wel in 0.9.8 | Niet in 0.9.8 |
| --- | --- |
| Regels voor kleur en contrast, met tests | Een wijziging in een PDF, een SVG-export of een rekenregel |
| Donkere modus voor heel Bound | Een nieuw palet of nieuwe kleuren |
| Nieuw hoofdmenu (startvenster) met twee kaarten | Nieuwe functies in StabApp of Boxbuilder |
| Twee 3D-illustraties met animatie bij hover | Andere bindingen in het hoofdmenu |
| Het logo op zes plaatsen, en het programma-icoon | Een nieuwe iconenset |

---

## 2. De staat

### 2.1 Wat er al is (`main`, `d054ee8b`)

| Onderdeel | Staat |
| --- | --- |
| `src/gedeeld/thema.css` | Drie kleuren en negen mengsels (`color-mix(in oklab, …)`). Gelijk aan het plan UI-vernieuwing, hoofdstuk 5. |
| Gebruik van de tokens | Ruim 800 keer `var(--…)` in de componenten. |
| `tests/ui-boxbuilder/kleuren.test.ts` | Verbiedt hex, `rgb(`, `hsl(` en kleurnamen in SVG-attributen in `src/boxbuilder/ui/`. |
| `tests/gedeeld/raam.test.ts` | Verbiedt hex en `rgb(` in de stijl van `src/gedeeld/ui/raam/`. |
| `src/start/Startvenster.svelte` | Nog het oude venster van plan 0.7. Het gebruikt 15 losse kleuren en geen tokens. |
| Thema of donkere modus | Bestaat niet. Geen `prefers-color-scheme`, geen `color-scheme`, geen `data-thema`. |
| Taal | Bewaard in `localStorage` (`boxbuilder.taal`), in `src/i18n/taal.svelte.ts`. Het thema volgt dit voorbeeld. |
| Programma-icoon | `src-tauri/icons/` heeft nog de standaardiconen. |

### 2.2 De uitzonderingen op de tokens

| # | Plaats | Wat er staat | Gevolg in donker |
| --- | --- | --- | --- |
| U1 | `Vakkenpaneel`, `VlakUitslagen`, `VrijPopup`, `Papierpaneel`, `Papierbibliotheek` (2 ×), `Vouwkartonpaneel` in `src/boxbuilder/ui/` | `background: white` (7 ×). De bestaande test ziet dit niet: zij zoekt kleurnamen alleen in attributen. | Witte vlakken. Als de tekst erop `--inkt` is, is zij niet leesbaar. In de oude build was dat zo in de weergave Vellen. |
| U2 | `src/boxbuilder/drie-d/weergave.ts` | `setClearColor(0xfaf8f4)`, de randlijn `0x3a3a3a`, de stippellijn `0x222222`, de greep `0x1f6feb`, de labels (`#ffffff`). | De 3D-achtergrond blijft licht. Hulplijnen worden slecht zichtbaar. |
| U3 | `src/boxbuilder/ui/kaartrenderer.ts` | Leest `--inkt` één keer en bewaart beelden (`toDataURL`). | Na een wissel van thema houden de templatekaarten de oude lijnkleur. |
| U4 | `src/start/Startvenster.svelte` | 15 losse kleuren (geteld op 28 december). | Vervalt: het venster wordt nieuw gebouwd (hoofdstuk 4). |

Geen fout, maar inhoud (regel IN1): de kleuren in `src/boxbuilder/kern/` (papier, materiaal, palet), in `src/*/teken/` en `src/*/pdf/` (tekeningen voor de PDF), in `drie-d/kleuren.ts` (materialen) en in `Kleurkiezer.svelte`.

### 2.3 Ronde 0.9.7 en de conflicten

**Staat op 28 december 2026:** ronde 0.9.7 is klaar en staat in `main` (`288c767d`). De tabel hieronder is geschiedenis: de conflicten C1–C5 bestaan niet meer. 0.9.7 heeft 21 bestanden in `src/boxbuilder/ui/` en de twee taalbestanden veranderd. De bevindingen U1–U3 zijn op 28 december opnieuw geteld op de code van 0.9.7 en kloppen.

| # | Bestand of map | 0.9.7 | 0.9.8 | Oplossing |
| --- | --- | --- | --- | --- |
| C1 | `src/i18n/nl.json`, `en.json` | Stap E: nieuwe zinnen | Nieuwe sleutels voor het hoofdmenu, het thema en "Over Bound" | 0.9.8 begint na de samenvoeging van #24. |
| C2 | `CHANGELOG.md` en de vijf versiebestanden | Stap I: versie 0.9.7 | Versie 0.9.8 | Zelfde. |
| C3 | `src/boxbuilder/ui/` | Stap D: de bediening van de omgezette kaarten | De zeven bestanden van U1, `BoxApp.svelte` (menu Beeld), `kaartrenderer.ts` | Zelfde. Dit is het grootste risico. |
| C4 | De templatekaarten (O1, O2, Bakkentoren worden modulair) | Stap C3 en F: nieuwe beelden van de kaarten | U3: de kaarten opnieuw tekenen bij een wissel van thema | Zelfde. 0.9.8 verandert het beeld van een kaart in licht niet. |
| C5 | `tests/ui/schermafdrukken*.spec.ts` en referentiebeelden | Stap F: de referenties één keer opnieuw | Geen wijziging in licht (regel TH9) | De referenties van 0.9.7 blijven geldig. 0.9.8 voegt beelden in donker toe; het vervangt er geen. |

**Geen conflict:** de kern, de tekeningen en de PDF's. 0.9.8 verandert daar niets (KL6 blijft gelden). De nullijnen en de matrix van 0.9.7 veranderen dus niet door 0.9.8.

**Besluit (VK1):** gedaan. #24 is samengevoegd. Er is geen branch `plan-0.9.8`: dit plan staat op de branch `0.9.8-visueel`, in `docs/`.

**Let op de tag `v0.9.7`.** De tag en de release "Bound v0.9.7" staan op `d054ee8b`. Dat is de code van 0.9.6. 0.9.8 verandert daar niets aan. De release van 0.9.8 bevat alles van 0.9.7.

### 2.4 Nieuw sinds de oude build, waar 0.9.8 rekening mee houdt

| # | Nieuw | Gevolg voor 0.9.8 |
| --- | --- | --- |
| N1 | Het hoofdmenu van Boxbuilder speelt al een beweging als de muis op een templatekaart staat. | De hover-animatie van het nieuwe hoofdmenu past bij dit gedrag. Gebruik dezelfde regels voor start en stop (5.4). |
| N2 | `npm test` heeft 9510 tests en duurt ongeveer 100 s; de grens is 100 s (RS3). | De nieuwe tests van 0.9.8 zijn licht (samen minder dan 2 s). Geen test van meer dan 1 s (W1). De sessie draait `npm test` één keer, aan het eind (LW3). |
| N3 | `tests/ui/start.spec.ts` verwacht de kop "Wat ga je maken?" en een keuzelijst Taal op het startvenster. | Het nieuwe hoofdmenu heeft die niet meer. De tests veranderen mee (4.3). Noem dit in het changelog. |
| N4 | W7: geen nieuwe bibliotheken zonder reden. | De illustraties gebruiken een eigen kleine tekenaar (WebGL, geen bibliotheek). Het icoon komt uit `npm run tauri icon`. |
| N5 | Tot en met 0.9.7 zijn er meer dan 25 kaarten en veel nieuwe vensters in Boxbuilder (lades, zwenkniveaus, ladetoren, eigen modules). | De inventaris van stap B loopt over de code van `main` na 0.9.7, niet over de lijst in dit plan. |

---

## 3. Regels voor kleur en contrast

Dit hoofdstuk komt in het regeldocument van de UI: `docs/Bound – regels kleur en thema.md` (nieuw). De regels KL1–KL6 van het plan UI-vernieuwing blijven gelden. De regels hieronder maken ze onafhankelijk van het thema.

### 3.1 Rollen

| # | Regel |
| --- | --- |
| TH1 | Er zijn drie basiskleuren met een **rol**: `--papier` (het vlak), `--inkt` (alles op het vlak) en `--vermiljoen` (het accent). |
| TH2 | Een thema geeft alleen `--papier` en `--inkt` een waarde. Licht: `#faf5ea` en `#2a2620`. Donker: `#2a2620` en `#faf5ea`. `--vermiljoen` is in beide thema's `#e34234`. |
| TH3 | Elke andere tint is een mengsel van de basiskleuren, met één vast percentage voor beide thema's (tabel 3.2). Een mengsel krijgt nooit een eigen waarde per thema. Enige uitzondering: `--schaduw` (TH7). |
| TH4 | Het thema staat op `<html>` als `data-thema="licht"` of `data-thema="donker"`. Alleen `src/gedeeld/thema.css` heeft een selector op `data-thema`. Het blok voor donker zet `--papier`, `--inkt`, `--schaduw` en `color-scheme`. |
| TH5 | Een component kent het thema niet. Geen `if (donker)`, geen selector op `data-thema`, geen `prefers-color-scheme` buiten `src/gedeeld/`. |
| TH6 | Geen kleur buiten de tokens in de UI: geen hex, geen `rgb(`, geen `hsl(`, geen kleurnaam (ook niet `white` en `black` in CSS). Dit geldt voor `src/start/`, `src/gedeeld/ui/`, `src/stab/ui/` en `src/boxbuilder/ui/`. |
| TH7 | `--schaduw` is in licht `inkt 14 % + transparant`. In donker is inkt licht; een lichte schaduw is fout. Daarom in donker: `zwart 45 % + transparant` (voorstel; stap B toont beide naast elkaar). Een zwevend vlak heeft in beide thema's ook een rand van 1 px in `--rand`. |
| TH8 | Een inktvlak (de primaire knop, een actief gereedschap, een tooltip) is altijd `background: var(--inkt)` met `color: var(--papier)`. Nooit een van de twee los. |
| TH9 | Het lichte thema verandert niet door 0.9.8. Elk scherm in licht is na 0.9.8 pixel voor pixel gelijk aan het scherm ervoor, behalve het hoofdmenu, de menubalk (logo) en de vlakken van IN2. |

### 3.2 De tokens en hun contrast

Berekend met `color-mix(in oklab)` en de formule van WCAG 2. "Tekst" is 4,5 : 1 of meer. "Niet-tekst" is 3 : 1 of meer.

| Token | Mengsel | Licht | Donker | Op papier: licht | Op papier: donker | Mag voor |
| --- | --- | --- | --- | --- | --- | --- |
| `--inkt` | – | `#2a2620` | `#faf5ea` | 13,8 | 13,8 | alle tekst, iconen, lijnen |
| `--inkt-70` | inkt 70 % | `#625d56` | `#b6b1a7` | 6,0 | 7,0 | tweede tekst |
| `--inkt-55` | inkt 55 % | `#807b73` | `#959088` | **3,9** | 4,8 | zie VK2 |
| `--inkt-30` | inkt 30 % | `#b6b1a7` | `#625d56` | 2,0 | 2,3 | alleen uitgeschakeld (geen eis) |
| `--rand` | inkt 15 % | `#d7d2c8` | `#45413a` | 1,4 | 1,5 | scheidingslijnen (sier) |
| `--raster` | inkt 12 % | `#ded9cf` | `#3f3b34` | – | – | raster |
| `--hover` | inkt 8 % | `#e7e2d8` | `#38342d` | – | – | vlak onder tekst in `--inkt` (11,4 of meer) |
| `--werkvlak` | inkt 6 % | `#ece7dc` | `#35302a` | – | – | vlak |
| `--balk` | inkt 4 % | `#f1ece1` | `#312d27` | – | – | vlak onder tekst in `--inkt` (12,6 of meer) |
| `--vermiljoen` | – | `#e34234` | `#e34234` | 3,8 | 3,7 | niet-tekst; geen kleine tekst (KL2) |
| `--verm-zacht` | vermiljoen 12 % | `#fbe1d4` | `#3f2c23` | – | – | vlak onder tekst in `--inkt` (12,1) |

**Bevinding.** `--inkt-55` op papier is in licht 3,9 : 1. Het plan UI-vernieuwing gebruikt deze tint voor sneltoetsen en eenheden (kleine tekst). Dat is minder dan 4,5 : 1. Op `--balk` is het 3,5 : 1. Dit bestaat al; de donkere modus maakt het niet erger (4,8). Zie VK2.

### 3.3 Regels voor contrast

| # | Regel |
| --- | --- |
| CT1 | Tekst onder 18 px vet of 24 px gewoon: 4,5 : 1 of meer op haar vlak, in beide thema's. Dat is `--inkt` of `--inkt-70`. |
| CT2 | Iconen, lijnen, de focusring en de rand van een invoerveld: 3 : 1 of meer. |
| CT3 | Geen tekst in vermiljoen onder 18 px vet (KL2). Vermiljoen op een inktvlak is 3,7 : 1 in licht en 3,8 : 1 in donker: alleen niet-tekst. |
| CT4 | Een staat verschilt ook in vorm, niet alleen in kleur (KL4). |
| CT5 | De test `tests/gedeeld/contrast.test.ts` rekent tabel 3.2 na uit `thema.css`, voor beide thema's. Een nieuw token zonder regel in de tabel "mag voor" maakt de test rood. |

### 3.4 Inhoud en UI

| # | Regel |
| --- | --- |
| IN1 | **Inhoud houdt haar kleur in elk thema.** Inhoud is: de kleur van een papier, een materiaal of het palet; een scan of foto; de PDF; een SVG- of PNG-export; een materiaal op het 3D-model. |
| IN2 | **Een vel is altijd licht.** Een voorbeeld van een pagina, een uitslag, een vel of een print 1:1 ligt op een vlak `--vel` met tekst en lijnen in `--vel-inkt`. Deze twee tokens hebben in beide thema's de lichte waarde (`#faf5ea` en `#2a2620`; voorstel, zie VK3). De zeven keer `background: white` (U1) wordt `var(--vel)`. Tekst op een vel is `--vel-inkt`, nooit `--inkt`. |
| IN3 | **De 3D-ruimte is UI, het model is inhoud.** De achtergrond is `--werkvlak`. Randlijnen, stippellijnen, maatlijnen, labels en grepen lezen een token. De materialen in `drie-d/kleuren.ts` blijven vast. |
| IN4 | **Code die op een canvas tekent** (three.js, 2D-canvas, WebGL) leest kleuren van de UI alleen met `themaKleur(naam)` uit `src/gedeeld/thema.ts`. Deze code luistert naar het signaal `themaGewijzigd` en tekent dan opnieuw. Een bewaard beeld (U3) vervalt bij dat signaal. |
| IN5 | **Een export gebruikt nooit de kleuren van het scherm.** Het lijndiagram (PNG) en elke andere export tekenen met vaste, lichte kleuren (KL6). Stap B controleert `Studio.svelte` (regel 167) en `ExportScherm.svelte` (regel 266), waar een beeld naar een canvas gaat. |
| IN6 | Iconen gebruiken `currentColor` (IR1). Het logo in de UI ook. |
| IN7 | De illustraties van het hoofdmenu zijn UI: zij volgen het thema. In donker is het boek licht en het vlak donker. |

### 3.5 De keuze van het thema

| # | Regel |
| --- | --- |
| TK1 | Beeld › Thema heeft drie keuzes: **Systeem** (standaard), **Licht**, **Donker**. De keuze staat in `localStorage` (`bound.thema`), zoals de taal. |
| TK2 | Bij "Systeem" volgt Bound `prefers-color-scheme`, ook als Windows wisselt terwijl de app open is. |
| TK3 | Het thema staat op `<html>` vóór de eerste tekening (in `src/main.ts`, vóór `mount`). Er is geen lichte flits bij de start in donker. |
| TK4 | De titelbalk van het venster volgt het thema, als Tauri 2 dat toelaat (`setTheme` op het venster). Stap B controleert dit in de documentatie van Tauri. Kan het niet: de titelbalk volgt Windows; noteer het. |
| TK5 | De wissel heeft geen animatie. Bij `prefers-reduced-motion` verandert er dus niets extra. |
| TK6 | Sleutels: `thema.titel`, `thema.systeem`, `thema.licht`, `thema.donker` (nl en en). |

---

## 4. Het hoofdmenu

Bron: artboard "Hoofdmenu" en "Hoofdmenu, donker". Bestand: `src/start/Startvenster.svelte` (nieuw gebouwd; alleen tokens).

### 4.1 Opbouw

| # | Regel |
| --- | --- |
| HM1 | Rij 1 is de gedeelde `Menubalk` (hoogte 30 px): logo (22 px), "Bound", de menu's Bestand, Beeld, Help; rechts het versienummer in `--inkt-70`. Geen schermkeuze (er is maar één scherm). |
| HM2 | Bestand: Openen… (Ctrl+O), Afsluiten. Beeld: Thema ›, Taal ›. Help: Over Bound. Een bestand openen kiest de module, zoals `startbestand.ts` nu doet. |
| HM3 | Kop: logo (96 px), titel "Bound" (60 px, vet), subtitel (18 px, `--inkt-70`). |
| HM4 | Twee kaarten naast elkaar, even breed. Elke kaart is één `<button>`: boven de illustratie (vlak `--balk`), onder de titel (24 px, vet), de subtitel (15 px, `--inkt-70`) en een pijl (IR3). |
| HM5 | Hover en focus: de rand van de kaart wordt `--inkt`. Focus heeft ook de ring in vermiljoen. Enter of een klik opent de module. |
| HM6 | Onder de kaarten: het vinkje "Onthoud mijn keuze". Het gedrag van `keuze.ts` verandert niet. |
| HM7 | Achtergrond: het logo, groot (ongeveer 70 % van de vensterhoogte), rechts, deels buiten beeld, in `--inkt` met dekking 4,5 %. Geen invloed op klikken. |
| HM8 | De kaart "Andere bindingen – binnenkort" en de vraag "Wat ga je maken?" vervallen. De taalkeuze staat in Beeld › Taal. |
| HM9 | Kleinste venster: 1024 × 640. Onder 900 px breed staan de kaarten onder elkaar. |

### 4.2 Teksten

| Sleutel | nl | en |
| --- | --- | --- |
| `app.ondertitelBound` | Ontwerpstudio voor boekbinden en kartonnage. | Design studio for bookbinding and box making. |
| `start.stab` | StabApp Studio | StabApp Studio |
| `start.stabUitleg` | Japanse steekbindingen | Japanese stabbinding (zie VK6) |
| `start.boxbuilder` | Boxbuilder 3D Suite | Boxbuilder 3D Suite |
| `start.boxbuilderUitleg` | Kartonnage | Box making |

De sleutels `start.vraag`, `start.binnenkort` en `start.andereBinding` vervallen in beide talen.

### 4.3 Tests die veranderen (N3)

`tests/ui/start.spec.ts`: de kop is nu "Bound"; de taal wisselt via Beeld › Taal; de knoppen heten nog "StabApp Studio" en "Boxbuilder 3D Suite"; "Onthoud mijn keuze" en "Terug naar het startvenster" blijven. `tests/start/s0-bound.test.ts` blijft groen zonder wijziging, of de reden staat in het changelog.

---

## 5. De illustraties

Bron: `bound-anim.js` van de mockup (bijlage 1). In de app: `src/start/illustratie/` in TypeScript: `tekenaar.ts` (WebGL, vlakke kleur per vlak, geen bibliotheek), `boek.ts`, `doos.ts`, `tijdlijn.ts`.

### 5.1 Stijl

| # | Regel |
| --- | --- |
| IL1 | Vlakke kleur per vlak. Geen omtreklijn, geen verloop, geen textuur. |
| IL2 | Elke kleur is een mengsel van `--papier` en `--inkt`, of `--vermiljoen`. De tekenaar leest ze met `themaKleur` (IN4). |
| IL3 | Het licht komt van linksboven. Een vlak naar het licht wordt tot 42 % lichter gemengd, een vlak van het licht af tot 50 % donkerder. De percentages staan op één plaats. |
| IL4 | In rust tekent de illustratie één beeld. Er loopt geen lus. |
| IL5 | Geen WebGL: de kaart toont een stilstaand SVG-beeld van de ruststand (gemaakt in stap C). |

### 5.2 Het boek (StabApp Studio)

| # | Regel |
| --- | --- |
| BK1 | Een boek van 148 × 210 × 14 mm, van voren gezien, iets gedraaid. De rug staat **links**. |
| BK2 | Kaft donker (inkt 84 %), boekblok in papier met bladlijnen, titelstrook op het voorplat, draad in vermiljoen. |
| BK3 | Hoekstukken (kadogire) bij de rug: alleen zichtbaar op de rug, de kop en de staart. Niet op het voorplat en het achterplat. |
| BK4 | Patroon **yotsume-toji** (viergatenbinding): 4 gaten op 15 mm van de rug, op 21, 77, 133 en 189 mm van de kop (rug 210 mm). **Gat 1 is het bovenste gat** (bij de kop); de knoop zit in gat 1. 4 gaten, 3 lijnen, 6 omslagen: om de rug bij elk gat, om de kop bij gat 1, om de staart bij gat 4 (bijlage 1: `yotsume-toji_pattern.json`). Besluit van de gebruiker van 25 december; het vervangt asanoha-toji uit de eerdere mockup. |
| BK5 | De naaivolgorde komt uit `src/stab/kern` (de reeks van dit patroonbestand), niet uit een vaste lijst in de illustratie. Een test vergelijkt de stappen van de illustratie met de reeks van de kern: 6 stappen, 6 omslagen. De reeks: in 1, om de rug, om de kop; uit 2; in 3; uit 4, om de rug, om de staart; in 3, om de rug; uit 2, om de rug; op de voorkant van 2 naar 1 en afbinden. |
| BK6 | Hover: (1) de camera gaat naar de rug, het boek ligt met de rug naar de kijker; (2) de draad verdwijnt; (3) de naald naait de hele reeks en de camera volgt de naald; (4) de naald gaat weg; (5) het voorplat gaat open (het eerste blad heeft **horizontale** regels) en dicht; (6) het boek keert terug naar de ruststand. |
| BK7 | Duur: naaien ongeveer 4,5 s; alles samen ongeveer 9 s. |

### 5.3 De doos (Boxbuilder 3D Suite)

| # | Regel |
| --- | --- |
| DS1 | Een magneetdoos, dicht, schuin van voren gezien: kast (bodem, rug, deksel, voorklep) in donker linnen, bak in een middentint, een etiket op het deksel. |
| DS2 | Hover: de doos verdwijnt; de camera gaat naar de open stand; de delen komen één voor één: bodemplaat, rug, deksel, voorklep, bodem van de bak, achterwand, linkerwand, rechterwand, voorwand. Daarna sluiten rug, deksel en voorklep, en de camera keert terug. |
| DS3 | **Geen magneten in beeld.** |
| DS4 | Duur: ongeveer 6 s. |

### 5.4 Start en stop (N1)

| # | Regel |
| --- | --- |
| AN1 | De animatie start bij `pointerenter` of focus op de kaart. Zij speelt één keer. |
| AN2 | Gaat de muis weg of verliest de kaart de focus: de illustratie gaat in 0,55 s terug naar de ruststand. |
| AN3 | `prefers-reduced-motion`: geen animatie. De kaart toont de ruststand. |
| AN4 | Is het venster niet zichtbaar: de animatie stopt. |
| AN5 | Een klik opent de module direct; de animatie houdt dat niet op. |

---

## 6. Het logo

Bron: `Bound_logo_grote_kwast_wit.svg` van de gebruiker (één pad). In de repo: `img/logo/bound-logo.svg` (bron, niet wijzigen) en `img/logo/bound-logo-klein.svg` (silhouet zonder binnenlijnen; voorstel uit de mockup, zie VK5).

| # | Plaats | Regel |
| --- | --- | --- |
| LG1 | Programma-icoon | `src-tauri/icons/` opnieuw gemaakt met `npm run tauri icon`. 16 en 24 px: het silhouet. Vanaf 32 px: het volledige logo. Het icoon is inkt op papier, met een marge van 6 %. Stap B controleert of `tauri icon` twee bronnen per maat aankan; zo niet, dan maakt een script het `.ico` uit de PNG's. |
| LG2 | Menubalk | Het logo (22 px, `currentColor`) staat links van "Bound", in alle schermen. In een suite is het samen met "Bound" de knop "Terug naar het startvenster" (nu het icoon `terug`). |
| LG3 | Schaduw in het werkvlak | In StabApp Studio en Boxbuilder Studio: het logo in `--inkt` met dekking 7 %, rechtsonder in het werkvlak, achter het ontwerp, vaste maat (ongeveer 40 % van de hoogte van het werkvlak). Zoom en schuiven veranderen het niet. In Boxbuilder ligt het in de CSS-laag achter een doorzichtig 3D-canvas, of als vlak in de scène; stap B kiest. Beeld › Logo in de achtergrond zet het uit. |
| LG4 | Lege toestand | Een lege bibliotheek, een lege lijst Ontwerpen of een leeg zoekresultaat: het logo (84 px, dekking 30 %), een regel in vet, een regel uitleg, de primaire knop. |
| LG5 | Laadscherm | Alleen als de start langer dan 400 ms duurt: logo (96 px), "Bound", en een voortgangsbalk van maatstrepen (240 × 12 px). De gevulde strepen zijn vermiljoen. |
| LG6 | Venster "Over Bound" | Help › Over Bound: logo (64 px), "Bound" met de versie, de subtitel, de knop Sluiten. Een gewone `Dialoog`. |
| LG7 | Het logo staat nooit in een PDF of een export (KL6). |
| LG8 | Het logo als schaduw (HM7, LG3) is sier: `aria-hidden`, geen invloed op klikken. |

---

## 7. De bouw van de donkere modus

| # | Werk |
| --- | --- |
| DM1 | `thema.css`: het blok `:root[data-thema="donker"]` (TH4), de tokens `--vel` en `--vel-inkt` (IN2), `--schaduw` voor donker (TH7). |
| DM2 | `src/gedeeld/thema.ts`: `kiesThema`, `leesThema`, `themaKleur(naam)`, het signaal `themaGewijzigd` (TK1–TK3, IN4). |
| DM3 | U1: zeven keer `background: white` naar `var(--vel)`, met de tekst erop naar `--vel-inkt`. |
| DM4 | U2: `weergave.ts` leest de achtergrond en de hulpkleuren met `themaKleur` en tekent opnieuw bij `themaGewijzigd`. |
| DM5 | U3: `kaartrenderer.ts` leest `--inkt` bij elk signaal opnieuw en gooit bewaarde beelden weg. |
| DM6 | Beeld › Thema in de drie menubalken (hoofdmenu, StabApp, Boxbuilder). |
| DM7 | De inventaris van stap B: elk scherm, venster en dialoog van `main` in donker, met een beeld. Elk verschil met de regels krijgt een nummer en een herstel. |
| DM8 | Vellen-voorbeelden (IN2): Export van StabApp, Export van Boxbuilder, Uitslag, Vellen, Papierbibliotheek (ware grootte), AfdrukVenster. |

---

## 8. Tests

| # | Test | Bewaakt |
| --- | --- | --- |
| TT1 | `tests/gedeeld/kleuren-ui.test.ts`: de bestaande kleurtest, nu over `src/start/`, `src/gedeeld/ui/`, `src/stab/ui/` en `src/boxbuilder/ui/`, en ook op `white`, `black` en andere kleurnamen in CSS. Een lijst met uitzonderingen noemt elk bestand met inhoud (bijvoorbeeld `Kleurkiezer.svelte`), met de reden. | TH6 |
| TT2 | `tests/gedeeld/thema.test.ts`: alleen `thema.css` heeft `data-thema`; alleen `src/gedeeld/` heeft `prefers-color-scheme`; het blok voor donker zet precies vier dingen. | TH4, TH5 |
| TT3 | `tests/gedeeld/contrast.test.ts`: rekent tabel 3.2 na. | CT1–CT5 |
| TT4 | Playwright `thema.spec.ts`: Beeld › Thema wisselt; de keuze blijft na herladen; "Systeem" volgt `colorScheme` van de browser; geen lichte flits (het eerste beeld is donker). | TK1–TK3 |
| TT5 | Playwright `thema-schermen.spec.ts`: een lijst van schermen (elk scherm van de rooktest). Voor elk scherm in donker: de achtergrond van `body` is `--papier` donker; geen zichtbaar element met tekst heeft een contrast onder 3 : 1 met zijn eigen achtergrond, behalve op een vel (IN2) en bij een uitgeschakelde knop. **Een nieuw scherm hoort in deze lijst;** een test controleert dat de lijst gelijk is aan de lijst van de rooktest. | automatisch donker |
| TT6 | Playwright: elk scherm van `schermafdrukken*.spec.ts` in licht is gelijk aan vóór 0.9.8 (TH9), behalve de menubalk en de vlakken van IN2. | TH9 |
| TT7 | Vitest: de stappen van de illustratie zijn gelijk aan de reeks van `src/stab/kern` voor het patroon van BK4. De tijdlijn is een zuivere functie: `staat(0)` en `staat(einde)` zijn de ruststand. | BK5 |
| TT8 | Playwright: hover op een kaart start de animatie; `prefers-reduced-motion` start haar niet; een klik opent de module. | AN1–AN5 |
| TT9 | `tests/talen.test.ts` blijft groen (gelijke sleutels in nl en en). | – |
| TT10 | Het slot (LW1): `git diff --name-only origin/main...HEAD` noemt geen bestand in `src/*/kern/`, `src/*/teken/`, `src/*/pdf/`, `src/gedeeld/pdf/`, `src/gedeeld/wikkel/`, `src/koppeling/`, `tests/fixtures/` en `tests/referenties/`. De CI doet dezelfde controle met de lijst LICHT in `.github/workflows/build.yml`. | KL6, LW1 |

**Welke tests draaien:** zie LW2 en LW3 in hoofdstuk 9. De tests van de rekenkern (`test:zwaar`, `test:zwaar:boxbuilder`, de matrix) draaien niet in 0.9.8.

---

## 9. Werkplan

Eén sessie, op de branch `0.9.8-visueel`. De branch bestaat al (gemaakt van `main` op 28 december 2026, met dit plan en de lichte CI). Begin elke stap met de tests (rood).

### 9.1 De lichte werkwijze

De regels van de bouwplannen 0.8.5 tot en met 0.9.7 (CL, G, RS, SD, SP, MT en de stappen A tot en met I met drie stops) gelden **niet** voor 0.9.8. Deze regels gelden wel:

| # | Regel |
| --- | --- |
| LW1 | **Slot op de rekenkern.** 0.9.8 verandert geen bestand van TT10. Raakt de sessie zo'n bestand toch: stop en meld het. |
| LW2 | **De sessie draait niet:** `npm run test:zwaar`, `npm run test:zwaar:boxbuilder`, `npm run test:matrix`, `npm run meet`. Er is geen blinde lezer, geen paginacontrole, geen PDF en geen contactblad. |
| LW3 | **De sessie draait wel:** `npm run check`; de tests van het uiterlijk (`npx vitest run tests/gedeeld tests/start tests/ui-boxbuilder tests/talen.test.ts` en de nieuwe tests); Playwright, het project `ui`. `npm test` draait één keer, in stap E, als vangnet (ongeveer 2 minuten). |
| LW4 | **Lichte CI.** De CI slaat de twee zware stappen over als de wijziging alleen bestanden van de lijst LICHT raakt (`.github/workflows/build.yml`, de stap `slot`). De sessie maakt die lijst niet ruimer. |
| LW5 | **CI alleen aan het eind.** Het pull request blijft een concept tot stap E. Een concept start geen bouw. De sessie zet het pull request één keer op "klaar". |
| LW6 | **Eén stop,** na stap E. Tussen het begin en de stop wacht de sessie niet: zij neemt haar voorstel, noemt het "voorlopig" en schrijft het in het statusbestand. Wel stoppen: LW1, een regel van hoofdstuk 3 die niet uitvoerbaar is, of een scherm in licht dat verandert buiten TH9. |
| LW7 | **Weinig beelden in de repo.** Ten hoogste 12 PNG-bestanden in `docs/0.9.8/png/`, elk kleiner dan 300 kB. Referentiebeelden van Playwright staan bij de tests, niet in `docs/`. |
| LW8 | **Geen handwerk in GitHub.** De gebruiker klikt alleen op "Merge" ("Create a merge commit"). De CI op `main` maakt daarna zelf de tag `v0.9.8` en de release met de .msi. De sessie zet geen tag. |
| LW9 | **Niet lezen:** het regeldocument (`docs/Boxbuilder – bekleedregels kartonnage.md`), de bouwplannen 0.8.5 tot en met 0.9.7 en hun statusbestanden. Het statusbestand `docs/status/0.9.8-visueel.md` is kort: de tabel van de stappen, "Voorlopig" en "Open". |

### 9.2 De stappen

| Stap | Inhoud | Klaar als |
| --- | --- | --- |
| **A** | Concept-pull-request van `0.9.8-visueel` naar `main`. Nulmeting volgens LW3. Referentiebeelden van elk scherm in licht (voor TT6). `docs/Bound – regels kleur en thema.md` uit hoofdstuk 3. De tests TT1, TT2, TT3 (rood waar het hoort). | De cijfers staan in het statusbestand. |
| **B** | Thema: DM1–DM8. De inventaris DM7 en het herstel ervan, zonder stop. De antwoorden op TK4, LG1, LG3 en IN5 komen als "voorlopig" in het statusbestand. | TT1–TT6 groen. |
| **C** | Hoofdmenu (hoofdstuk 4) en de illustraties (hoofdstuk 5). | TT7, TT8 en `start.spec.ts` groen. |
| **D** | Logo: LG1–LG6. | Playwright `ui` groen. |
| **E** | Het slot (TT10). `npm test` één keer. Versie 0.9.8 in de vijf versiebestanden, het changelog. Ten hoogste 12 beelden (LW7): het hoofdmenu in licht en donker, drie schermen in donker, de plaatsen van het logo. Het pull request op "klaar". | De CI is groen, met de .msi. **STOP:** de gebruiker bekijkt de beelden en test de .msi: het hoofdmenu, beide animaties, het logo, drie schermen in donker. |
| **F** | Herstel van wat de gebruiker meldt. | De CI is groen op de laatste code. |

De gebruiker klikt op "Merge" met "Create a merge commit". Meer is niet nodig (LW8).

---

## 10. Keuzes voor de gebruiker

**Zonder antwoord geldt het voorstel (a).**

| # | Keuze | Voorstel (a) | Andere keuze (b) |
| --- | --- | --- | --- |
| VK1 | Wanneer begint 0.9.8 (2.3) | **Gedaan:** #24 is samengevoegd op 28 december 2026 | – |
| VK2 | `--inkt-55` voor kleine tekst (3.2) | Laat het zoals het is; noteer het als bekend punt. Het lichte thema verandert niet (TH9). | Maak het mengsel sterker (stap B rekent het percentage voor 4,5 : 1 uit). Sneltoetsen en eenheden worden dan iets donkerder in licht. |
| VK3 | De kleur van een vel (IN2) | Het lichte papier `#faf5ea`, ook in donker | Zuiver wit `#ffffff`, zoals nu op zeven plaatsen |
| VK4 | Wie kiest het thema (TK1) | Systeem, Licht en Donker; standaard Systeem | Alleen Licht en Donker; standaard Licht |
| VK5 | Het silhouet voor 16 en 24 px (LG1) | De afgeleide versie uit de mockup | De gebruiker tekent zelf een kleine versie |
| VK6 | De Engelse subtitel van StabApp | "Japanese stabbinding", zoals de gebruiker schreef | "Japanese stab binding", zoals de app nu overal schrijft |
| VK7 | De schaduw in donker (TH7) | Zwart 45 % | Geen schaduw in donker, alleen de rand |
| VK8 | Het logo in het werkvlak (LG3) | Standaard aan, uit te zetten in Beeld | Standaard uit |

---

## 11. Startprompt

Begin de cloudsessie op de branch `0.9.8-visueel`. De gebruiker hoeft vooraf niets in GitHub te doen.

```
Versie 0.9.8: visuele vernieuwing (kleurregels, donkere modus, hoofdmenu, logo).
Je werkt en pusht alleen op de branch 0.9.8-visueel. Die branch bestaat al.

Lees helemaal:
- docs/Bound – plan 0.9.8 visuele vernieuwing (kleurregels, donkere modus, hoofdmenu, logo).md
- docs/Bound – plan UI-vernieuwing StabApp Studio (mockups, werkbalk, menu's, palet).md, hoofdstuk 5 en 6
- docs/Bound – bouwplan 0.8.4 UI-vernieuwing Boxbuilder 3D Suite.md, hoofdstuk 2
- CLAUDE.md
Lees niet: het regeldocument, de bouwplannen 0.8.5 tot en met 0.9.7 en hun statusbestanden (LW9).

Controleer eerst: origin/main bevat origin/0.9.7-omzetten (git merge-base --is-ancestor) en
docs/0.9.8/mockup/ bestaat. Zo niet: stop en meld het.

Dit is een lichte ronde. Volg hoofdstuk 9 van het plan: de regels LW1–LW9 en de stappen A tot en met F.
Er is één stop, na stap E. De regels van de oudere bouwplannen (CL, G, RS, SD, SP, MT, drie stops) gelden niet.

Regels:
- Draai geen zware tests, geen matrix en geen meting van de snelheid (LW2). Draai wat LW3 noemt.
- Verander niets in src/*/kern/, src/*/teken/, src/*/pdf/ en in de referenties (LW1, TT10, KL6).
- Het pull request blijft een concept tot stap E (LW5). Zet het dan één keer op "klaar".
- Hoofdstuk 3 van het plan geldt voor elke regel code. Schrijf eerst het regeldocument van kleur en thema (stap A).
- Het lichte thema verandert niet (TH9), behalve het hoofdmenu, de menubalk en de vlakken van IN2.
- Geen nieuwe bibliotheek en geen test van meer dan 1 s (CLAUDE.md, W7 en W1).
- De keuzes VK2–VK8: volg voorstel (a), tenzij de gebruiker anders heeft beslist.
- Een open vraag stopt de sessie niet: neem je voorstel en noem het "voorlopig" (LW6).
- Ten hoogste 12 beelden in docs/ (LW7).
- Niets samenvoegen en geen tag. De CI maakt de release na de merge (LW8).
- Schrijf elk rapport voor de gebruiker in eenvoudige taal, zonder programmeertermen, in ten hoogste 15 regels.
```

---

## Bijlage 1: de bestanden van de mockup

Map `Claude outputs/Bound 0.9.8 mockup/` op de pc van de gebruiker. Zij moet als `docs/0.9.8/mockup/` op de branch `0.9.8-visueel` staan vóór de start (de startprompt controleert dit).

| Bestand | Inhoud |
| --- | --- |
| `bound-anim.js` | De tekenaar en de twee illustraties, met de tijdlijnen en de camera's. De bron voor hoofdstuk 5. |
| `yotsume-toji_pattern.json` | Het patroon van BK4 (formaat van de stab-binding-toolkit). |
| `yotsume-toji_sequence_210.txt` | De reeks van de toolkit: 6 stappen, 6 omslagen. De controle van de toolkit is geslaagd. |
| `bound-logo.svg`, `bound-logo-klein.svg` | Het logo van de gebruiker en het afgeleide silhouet (in inkt). |
| `donker-stab-studio.png`, `donker-box-hoofdmenu.png`, `donker-box-studio.png` | Drie schermen van de oude build met alleen de wissel van TH2 (en de 3D-achtergrond met de hand donker). |
| `hoofdmenu-licht.png`, `hoofdmenu-donker.png`, `logo-in-de-app.png` | Beelden van de drie artboards van de mockup. |

De bestanden `asanoha-toji-7_pattern.json` en `asanoha-toji-7_sequence_210.txt` in dezelfde map zijn van de eerdere mockup. Zij gelden niet meer. Zet ze niet in de repo.
