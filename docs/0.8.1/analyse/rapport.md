# Boxbuilder – analyse 0.8.1: de handleidingen van 0.8.0

2 december 2026. Basis: Bound 0.8.0 (tag `v0.8.0`, commit `c5c26a4`). Branch: `analyse-0.8.1`. De code van de app is niet veranderd. "H" = hoofdstuk van het regeldocument. "F-…" = een regel in [fouten.csv](fouten.csv). Alle paden in dit rapport zijn relatief aan `docs/0.8.1/analyse/`, behalve paden naar de code (`src/…`, `tests/…`, `scripts/…`).

## 1. Werkwijze en cijfers

### 1.1 Wat is gedaan

| Stap | Wat | Uitkomst |
| --- | --- | --- |
| 0 | `git pull`, `npm ci`, `npm test`, `npm run check` | HEAD = `v0.8.0`. 2099 tests groen, 40 overgeslagen, 0 rood. `svelte-check`: 0 fouten. `npm test` duurt 25,8 s (grens W1: 20 s). |
| 1 | Matrix | 126 gevallen in 15 templates: [matrix.md](matrix.md). |
| 2 | Renders | 4 530 pagina's, 1 483 stappen, 7 018 beelden: [cijfers.md](cijfers.md). Elk beeld is een uitsnede van de pagina die de app maakt. |
| 2 | Vergelijking met de app | 4 PDF's via de knoppen van de gebouwde app zijn gelijk aan de PDF's van het script (pagina's, tekens, paden): [vergelijking/](vergelijking/). |
| 3 | Automatische controle | BC1–BC16 van de app en 10 nieuwe controles A1–A10 op alle 126 gevallen: [controle.md](controle.md), [controle.csv](controle.csv) (5 154 regels). |
| 4 | Visuele controle | 15 lezers (één per template; de bakkentoren in twee delen). 2 170 regels op 1 473 beelden: [fouten.csv](fouten.csv), [fouten.md](fouten.md). |
| 4 | Steekproef | Ik heb 422 regels (19,4 %) zelf nagekeken op 22 stapbladen. 421 kloppen. 1 is op het stapblad niet na te gaan. 0 zijn onjuist. |
| 4 | Blinde lezer | 6 lezers, 331 beelden zonder zin: [blinde-lezer.md](blinde-lezer.md). |
| 5 | Oorzaken | 7 rode tests met metingen: `tests/analyse-081-oorzaken.zwaar.test.ts`, [oorzaken-metingen.json](oorzaken-metingen.json). |

### 1.2 Grenzen van deze analyse

Lees de cijfers met deze grenzen.

- **Niet elk PNG is op volle grootte bekeken.** De opdracht vraagt een blik op elk PNG. De gebruikslimiet is twee keer bereikt tijdens de visuele controle. De lezers hebben daarna zuiniger gewerkt. Standaardkaarten en fixtures (22 gevallen, 1 190 beelden): elk stapblad is bekeken (alle beelden van een stap op één blad, 800 px per beeld). Optiegevallen (70 gevallen): de stapbladen van de stappen die anders zijn dan in het standaardgeval. Klein, groot en de exports (34 gevallen): alleen het contactblad.
- **Het contactblad is te klein voor details.** Drie lezers melden dit. `d2-klein`, `d2-groot`, `o4-klein`, `o4-groot`, `o3a-groot`, `kraagdoos-groot` en de twee kraagdoos-exports hebben daarom geen regels. Dat is geen bewijs dat zij goed zijn.
- **Een deel van de regels is niet op volle grootte gezien.** 947 van de 2 170 regels hebben `zeker = ja` (de lezer heeft het PNG van 1600 px geopend). De rest is op het stapblad beoordeeld. De steekproef vond op de stapbladen geen onjuiste regel.
- **Enkele stappen van standaardkaarten hebben geen oordeel.** Lezers melden dat beelden uit hun geheugen verdwenen. Niet opnieuw beoordeeld: `bakkentoren-std` stap 1, 2, 3, 10, 11; `bakkentoren-deksel-5` stap 1–4, 6–8, 11; delen van `d7-std` en `chitsu-B-std`.
- **De kijklijst mist vervallen stappen.** `kraagdoos-binnen-kaal` heeft 57 beelden tegen 65 in het standaardgeval. `scripts/analyse-kijklijst.cjs` vergelijkt alleen stappen die in het geval bestaan. Een stap die vervalt, ziet het script niet.
- **De analyse "0.8.0 middenklep en ronde uitsparing (D7)" ontbreekt.** Zij staat niet in `docs/` en niet in `boxbuilder.dev\`. Ik heb de D7-fouten zelf onderzocht (O1 en O3 hieronder). Ik kan mijn uitkomst niet met die analyse vergelijken.
- **De waarden voor klein en groot zijn mijn keuze.** De UI heeft bijna geen grenzen (maat > 0; bakken 2–12; vakken 1–24).
- **A3 en A5 zijn aanwijzingen, geen oordeel.** A3 (papier niet op karton) telt ook een omslag die om een rand ligt. A5 (zichtbaarheid als een geest afdekt) telt elk beeld waarin het actiedeel achter een doorzichtig deel ligt. Gebruik deze twee controles om beelden te vinden, niet om fouten te tellen.

### 1.3 Fouten per soort en per template (visuele controle)

| template | plaatsing | kijkhoek | kleur | vouwreeks | scharnier | sluiting | tekenvolgorde | tekst | opmaak | constructie | totaal | ernst 3 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| kraagdoos | 15 | 12 | 14 | 26 | 0 | 0 | 0 | 31 | 24 | 8 | 130 | 43 |
| o1 | 21 | 36 | 25 | 32 | 0 | 0 | 0 | 21 | 50 | 0 | 185 | 28 |
| o2 | 25 | 15 | 1 | 31 | 10 | 0 | 0 | 28 | 37 | 2 | 149 | 34 |
| o3a | 12 | 13 | 8 | 24 | 0 | 0 | 7 | 7 | 27 | 0 | 98 | 32 |
| o3 | 24 | 6 | 19 | 40 | 9 | 0 | 17 | 25 | 27 | 7 | 174 | 59 |
| o4 | 16 | 10 | 14 | 6 | 12 | 5 | 3 | 38 | 38 | 2 | 144 | 31 |
| o5 | 12 | 0 | 11 | 29 | 0 | 0 | 0 | 14 | 50 | 3 | 119 | 21 |
| chitsu | 53 | 22 | 20 | 17 | 0 | 3 | 7 | 55 | 68 | 0 | 245 | 50 |
| bakkentoren | 20 | 15 | 8 | 31 | 0 | 0 | 10 | 35 | 45 | 30 | 194 | 50 |
| d2 | 25 | 2 | 11 | 30 | 2 | 0 | 2 | 18 | 26 | 9 | 125 | 24 |
| d3 | 27 | 6 | 5 | 21 | 4 | 0 | 0 | 12 | 15 | 3 | 93 | 26 |
| d4 | 5 | 2 | 8 | 23 | 5 | 6 | 0 | 18 | 9 | 25 | 101 | 48 |
| d6 | 7 | 0 | 11 | 21 | 0 | 4 | 0 | 3 | 17 | 8 | 71 | 8 |
| d7 | 20 | 6 | 11 | 15 | 3 | 0 | 1 | 19 | 20 | 3 | 98 | 23 |
| veelhoek | 11 | 18 | 6 | 75 | 0 | 0 | 5 | 54 | 61 | 14 | 244 | 70 |
| **totaal** | 293 | 163 | 172 | 421 | 45 | 18 | 52 | 378 | 514 | 114 | 2170 | 547 |

Eén regel = één fout in één beeld. Een fout die in acht beelden van een stap staat, telt acht keer. Een fout van het standaardgeval telt niet opnieuw bij een optiegeval. De aantallen per template zijn daarom niet onderling te vergelijken als "kwaliteit": een template met meer gevallen en meer beelden heeft meer regels.

### 1.4 Automatische controle

De beeldcontrole van de app (BC1–BC15) is een vaste eis in `tests/h25-beeldcontrole-08.zwaar.test.ts`. Zij draait op 19 kaarten en 2 fixtures (`tests/helpers/kaarten-08.ts` r. 16–19). Op de 126 gevallen van de matrix is zij niet groen:

| test | aantal | gevallen | waar |
| --- | ---: | ---: | --- |
| BC2 (zichtbaarheid) | 12 | 8 | chitsu C (ook de standaardkaart), chitsu klein en groot, `d2-deellijn`, `d6-klein`, `d7-klein`, `veelhoek-n12` |
| BC3 (papier in karton, overlap) | 174 | 6 | `chitsu-B-dunne-linnen` 108, `d7-klein` 33, `chitsu-A-dunne-linnen` 18, `bakkentoren-klein` 13 |
| BC10 (blok weg) | 18 | 9 | elk geval met de kast in sierpapier (sjabloon "een"), `o3-vrij` |
| BC12 (interne naam, maat) | 23 | 5 | "vlak.lade1.buiten" in de kop bij papier per lade; chitsu klein |
| BC15 (strook op de spleet) | 6 | 3 | chitsu met de kast in sierpapier, `d3-horizontaal` |
| N45 (export stopt) | 1 | 1 | `bakkentoren-groot`: "HM2: geen vrije baan" in stap 13 |

De nieuwe controles:

| test | aantal | gevallen | betekenis |
| --- | ---: | ---: | --- |
| A1 | 7 | 7 | een draaiend deel staat in een skeletstap (alle D7-gevallen) |
| A2 | 626 | 116 | een vel heeft meer dan 20 panelen in een beeld (hoogste: 227, `d7-klein`) |
| A3 | 1 579 | 112 | papier niet op karton in het laatste beeld van een bekleedstap (aanwijzing) |
| A4 | 80 | 23 | een strook wordt gelegd op een vlak dat al bekleed is (vraag voor de constructie) |
| A5 | 1 685 | 126 | actiedeel minder dan 60 % zichtbaar als een geest afdekt (aanwijzing) |
| A6, A7 | 9 | 5 | symbool lijm zonder lijmvlak; beeld zonder actiedeel |
| A8 | 379 | 120 | zin langer dan 15 woorden of langer dan 2 regels |
| A9 | 88 | 46 | de tekening vult minder dan 40 % van het tekengebied |
| A10 | 467 | 107 | vouwen zonder pijl; plaatsen zonder pijl en zonder richtlijnen |

### 1.5 Blinde lezer

| soort | beelden | gelijk | verschil | onduidelijk | verschil of onduidelijk |
| --- | ---: | ---: | ---: | ---: | ---: |
| samenvoegen | 108 | 65 | 13 | 30 | 40 % |
| scharnier | 48 | 37 | 5 | 6 | 23 % |
| sluiting en lusje | 48 | 0 | 7 | 41 | 100 % |
| bekleden | 127 | 72 | 8 | 47 | 43 % |
| **totaal** | 331 | 174 | 33 | 124 | 47 % |

Geen enkel beeld van een sluiting of een lusje is zonder zin te begrijpen. De meting van 0.8 gaf 72 van 294 (24 %). De twee metingen zijn niet precies te vergelijken: deze opdracht vraagt de lezer om "Onduidelijk" te schrijven en niet te raden.

---

## 2. De kern van het probleem

**Het handelingsmodel van plan 0.8 is goed. Het is half gebouwd. De helft die ontbreekt, is de helft die de meeste beelden maakt: het bekleden.**

Plan 0.8 stelde vast dat de tekeningen van 0.7.1 fout waren omdat zij uit het 3D-model werden afgeleid met algemene regels. Het plan verving de afleiding door data: elke handeling heeft een actiedeel, een gastheer, een richting en een zin. Voor **samenvoegen** en **skelet bouwen** is dat gebouwd. Daar werkt het: de richting komt uit een vrije baan, de pijl klopt met de beweging, de zin komt uit de handeling. De blinde lezer leest 60 % van de samenvoegbeelden en 77 % van de scharnierbeelden goed.

Voor **bekleden** is het niet gebouwd. Plan 0.8 vroeg in BR1: "De uitslaggenerator geeft elk paneel een rol. `panelen()` zoekt de rol niet meer uit de geometrie." Dat is niet gebeurd. De code zegt het zelf, in `src/boxbuilder/kern/instructie/bekleden/index.ts` r. 6–7: "de rol van een paneel komt nu nog uit de geometrie van de vouw (rolVan). BR1 zet de rol in de uitslaggenerator (W7); dan vervalt rolVan." De uitslaggenerators (`kern/bekleding/uitslagen.ts`, `vormen.ts`, `schuin.ts`, `kern/uitslag.ts`) kennen het woord "rol" niet. CHANGELOG 0.8.0 meldt W0 tot en met W11 als uitgevoerd.

Een bekleedbeeld ontstaat daardoor nog steeds in drie stappen van raden:

1. **Welke panelen heeft het vel?** `panelen()` maakt een vlakke graaf van de contour en de vouwlijnen. Elke vouwlijn wordt verlengd tot de contour (`kern/bekleding/vouwreeks.ts` r. 139–158). Elk gebied is een paneel.
2. **Waar ligt het vel?** `plaatsBasis()` en `vouw()` zoeken met een score het zijvlak van het skelet waar het basispaneel het best op past (`vouwreeks.ts` r. 363 en r. 434).
3. **Wat is elk paneel?** `rolVan()` kiest een rol uit de vouwhoek en uit drempels: hoek groter dan 135°, smaller dan 20 mm, hoger dan 0,4 × de velhoogte, groter dan 25 mm (`bekleden/index.ts` r. 33–66). Het basispaneel van elk "binnen"-vel heet "bodem".

Elke stap kan fout gaan, en dan gaat het beeld én de zin fout, want de zin komt uit de geraden rol. Dit geeft de fouten die de lezers het meest melden:

- een vel op het verkeerde vlak (D3 stap 4 en 7, D4 stap 8, D7 stap 10, bakkentoren klein stap 8);
- een vel dat rechtop staat, zweeft of door de tafel steekt;
- een vel dat in een web van lijnen valt (D7: 218 panelen);
- een zin over een "lange wand" bij een veelhoek, een schot of een kraag; een zin over een "bodem" en een "opening" bij een platte kast.

Twee andere zaken maken het erger:

- **Eén recept "binnen" voor zes vlaktypen.** `VOUWSOORT` (`vouwreeks.ts` r. 27–49) geeft `binnen-kruis`, `binnenlinnen`, `kast-binnen`, `kraag`, `binnenbodem` en `binnen-deksel` hetzelfde recept. Een strook linnen op een platte kast krijgt de beelden en de zinnen van een bak.
- **De tests zien het niet.** BC14 ("elk vlaktype heeft een recept") kan niet falen: `RECEPTEN` is de lijst van sleutels van `VOUWSOORT` zelf (`bekleden/index.ts` r. 20). BC2 telt een doorzichtig deel als "dekt niet af" (`kern/instructie/raster.ts` r. 206). En de vaste eisen draaien alleen op de standaardkaarten.

Het model zelf hoeft dus niet weg. Plan 0.8.1 moet het afmaken: de rollen in de uitslag (BR1), een recept per vlaktype dat de plaats van elk paneel kent, en een beeldcontrole die een beginner niet voor de gek houdt.

---

## 3. Oorzaken

| # | Oorzaak | Fouten (voorbeelden) | Bestand, functie, regels (v0.8.0) | Bewijs | Voorstel |
| --- | --- | --- | --- | --- | --- |
| O1 | **Panelen uit de geometrie (BR1 niet gebouwd).** Elke vouwlijn loopt door tot de contour. Een ronde uitsparing heeft per stukje boog een vouwlijn. | D7 stap 10: web van lijnen, verkreukeld vel (F in `d7-std` 10a–10i). Chitsu, kabinet: 33–57 panelen. A2: 626 beelden. | `kern/bekleding/vouwreeks.ts` `panelen()` r. 139–158 | Rode test O1: vel P5 van D7 heeft 23 vouwlijnen en **218** panelen. Proef: zonder de 18 vouwlijnen korter dan 15 mm (de boog): **10** panelen. Rode test O1b: 15 vellen van standaardkaarten hebben meer dan 20 panelen. | De generator levert de panelen met hun rol en hun vouwlijn. `panelen()` vervalt. |
| O2 | **De plaats van het vel wordt gezocht.** Het basispaneel komt op het zijvlak met de beste score. Bij gelijke maten of een schuine vorm wint het verkeerde vlak. | D3 4b–4h, 7c–7i (vel één plaats verschoven). D4 8b–8i (drie vellen "op de bodem"). Bakkentoren klein 8d, 9d. D7 10b (vel van KU onder KC). o1-pennenbak 3b, o5-n1 3c (vel rechtop). | `vouwreeks.ts` `plaatsBasis()` r. 363, `vouw()` r. 434 | Stapbladen [stap/d3-std/04.png](stap/d3-std/04.png), [stap/d4-std/08.png](stap/d4-std/08.png), [stap/d7-std/10.png](stap/d7-std/10.png). Niet met een eigen rode test bewezen. | Het vlak geeft per vel het doel: blok-id en zijvlak-index (dezelfde gegevens als `vlakIndexen`). Geen score. |
| O3 | **De rol wordt geraden uit hoek en drempels.** Het basispaneel van elk "binnen"-vel heet "bodem". | Label "bodem" op een wandvel (kraagdoos 6, D4 8). "Lange wand" bij een veelhoek (veelhoek 3b–3j), bij een schot (o1 5g, 5h). "Flap van de flap" (kraagdoos 4k). | `kern/instructie/bekleden/index.ts` `rolVan()` r. 33–66; `zinVan()` r. 661–669 | [stap/veelhoek-std/03.png](stap/veelhoek-std/03.png), [stap/o1-std/05.png](stap/o1-std/05.png), [stap/kraagdoos-std/04.png](stap/kraagdoos-std/04.png) | Zie O1: de rol komt uit de generator. De zin komt uit de rol en het doelvlak. |
| O4 | **Eén recept "binnen" voor zes vlaktypen.** | "Vouw het vel losjes voor en laat het in de opening zakken", "Strijk glad op de bodem" bij een strook binnenlinnen en bij een kraag. De strook ligt dwars over K1–K2–K3 (o2, o3a, o4 met de kast in sierpapier; chitsu A stap 3). | `vouwreeks.ts` `VOUWSOORT` r. 27–49; `bekleden/index.ts` r. 663 | Rode test O2: **20** zinnen over een opening of een bodem bij `binnenlinnen` en `kraag` in 4 gevallen. [stap/o2-sjabloon-een/09.png](stap/o2-sjabloon-een/09.png), [stap/o4-sjabloon-een/09.png](stap/o4-sjabloon-een/09.png), [stap/kraagdoos-std/06.png](stap/kraagdoos-std/06.png) | Eigen recepten: strook binnenlinnen (zoals een scharnierstrook, SN2), kraag (strook rondom), kast binnen (bestaat: `kastbinnen.ts`), binnenbodem, binnen-deksel. |
| O5 | **BC14 kan niet falen.** | Geen fout wordt gevonden; O4 blijft onzichtbaar. | `bekleden/index.ts` r. 20: `RECEPTEN = new Set(Object.keys(VOUWSOORT))` | Rode test O2b: 18 recepten, 18 vlaktypen, dezelfde lijst; er zijn 8 soorten recept. | Een recept is een functie per vlaktype. De test telt de functies. |
| O6 | **Een draaiend deel hoort bij het onderdeel dat als skelet gelijmd wordt.** | D7 2e (2d bij hele klep): "Lijm MK plat op B1 en B2." Daarna zit de klep vast. | `kern/onderdelen.ts` r. 231: `{ id: "binnendoos", soort: "bak", bij: groep("bak", "klep") }`; `kern/instructie/bouwen.ts` r. 101 (zin `beeld.plaatOp`) | Rode test O3: "binnendoos: MK draait". A1 in alle 7 D7-gevallen. [png/d7-std/2e.png](png/d7-std/2e.png) | De klep is een eigen onderdeel. Hij komt met zijn strook linnen in een samenvoeging, na het bekleden. Controle A1 naar de app. |
| O7 | **De werkstukstaat verandert alleen aan het eind van een stap, en alleen op de zijvlakken van het vlak.** Een omslag op een ander zijvlak telt niet. Een eerste vel van een stap telt niet bij het tweede vel. | Papier weg in het "lijm"-beeld van het volgende vel (bakkentoren 8c, 8e; kraagdoos methode band 3; veelhoek 3m). De omgevouwen linnen randen weg in de stap erna (o2 stap 8, o4 stap 8). Ladewand weer grijs na stap 8 (o5, D2). | `kern/instructie/werkstuk.ts` r. 49–82 (vooral r. 71–80); `kern/instructie/stappen.ts` r. 83 en r. 184–193 | [stap/o4-std/08.png](stap/o4-std/08.png) (linnen randen weg), [stap/veelhoek-std/03.png](stap/veelhoek-std/03.png) (3m: bak grijs). Soort "kleur": 172 regels. Niet met een eigen rode test bewezen. | De staat houdt de geplakte panelen zelf bij (per vel, per paneel), niet alleen een kleur per zijvlak. Elk beeld na het plakken tekent die panelen. |
| O8 | **Een bekleedstap tekent alleen het eigen onderdeel, ook als het al vastzit.** HM3 ("wat vastzit, beweegt mee") geldt alleen bij samenvoegen. | Bakkentoren stap 5, 6: de helft los, zonder de andere helft en de strook van stap 4. D4 stap 7, 8: de schaal los, na het scharnier van stap 6. | `bekleden/index.ts` r. 192 e.v. (het skelet = de blokken van het onderdeel) | [stap/d4-std/07.png](stap/d4-std/07.png), [stap/d4-std/08.png](stap/d4-std/08.png). Soort "constructie": bakkentoren 30, D4 25. Niet tot op de regel gezocht. | Het werkstuk van een stap = alles wat volgens `samen` aan het onderdeel vastzit. Zie ook de constructievraag V3. |
| O9 | **Geen beeld "Draai om" bij een rand aan de onderkant; de stand wisselt zonder beeld.** | Veelhoek 3k: de onderrand omvouwen met de bak op de tafel; pijlen van onder de tafel. Kraagdoos 9a/9b, o1 8b/9a: deksel met F boven op het vel. D3 stap 7: de klep per beeld op een andere kant. Methode band en stuk: omslag aan de tafelkant. | `bekleden/index.ts` r. 199–209 (omdraaien en kantelen alleen uit `stap.aanzicht`), r. 538, r. 666 (`beeld.omslagOnder`) | [stap/veelhoek-std/03.png](stap/veelhoek-std/03.png) (3k). Soort "kijkhoek": 163 regels. Niet tot op de regel gezocht. | Het recept bepaalt de stand per handeling. Een handeling aan de onderkant begint met "Draai om" (OM1). |
| O10 | **De loep toont niet het detail van de handeling.** | Loep leeg of op de tafel (chitsu 2c; bakkentoren 7c–7e; kraagdoos 4k; veelhoek 3e, 3i). Loep op een binnenhoek in plaats van op de rand met de maat (o2 10b). Loep groter dan de tekening (o1 methode strook 3b–3e; veelhoek-opgezet 6b–6j). | `kern/instructie/camera.ts` r. 276–335 | [png/o2-std/10b.png](png/o2-std/10b.png), [stap/veelhoek-opgezet/06.png](stap/veelhoek-opgezet/06.png), [stap/o1-methode-strook/03.png](stap/o1-methode-strook/03.png). Niet tot op de regel gezocht. | De handeling geeft het punt en de maat van de loep (rand tot rand). Geen loep als het detail in de loep geen actiedeel of maat toont (nieuwe controle). |
| O11 | **Eén schaal per stap, ook als de pagina's van de stap een ander raster hebben.** | Tekening klein in een groot kader op de vervolgpagina (o2 3e–3g, veelhoek 3k–3n, o3a 7c–7f, D2 13f–13i). A9: 88 beelden. | `kern/instructie/camera.ts` r. 258–274 (`fit = Math.min(...)` over alle beelden van de stap) | [stap/o3a-std/07.png](stap/o3a-std/07.png), [stap/d2-std/13.png](stap/d2-std/13.png) | Eén schaal per pagina van een stap, of één raster per stap. Dit raakt SH1a: zie vraag V8. |
| O12 | **Zinnen te lang; de pagina kapt af na twee regels; interne namen.** | "Lijm de zijrand van C1 en C2 en zet C1 en C2 tegen A, B2 en B1." (17 woorden, elke bak). "vlak.lade1.buiten" in de kop. "plaat", "wand", "bodem", "omslag" als label op een vel. "DZ L–Z L". "P1" is een plaat én een vel. "Zet de kap voor vak 1." | `teken/stapblad.ts` r. 229 (`.slice(0, 2)`); `kern/handleiding.ts` r. 344 (`vlak.${v.id}`); `bekleden/index.ts` r. 380 (`rol` als label) | Rode test O4: 46 zinnen langer dan 15 woorden op de standaardkaarten; 4 langer dan 2 regels in een kader van 73 mm. A8: 379. BC12: 23. | Zinnen per handeling korter (gelijke delen als "B1 en B2" één keer). Geen `slice`: een zin die niet past, is een fout van de test. Vel-labels krijgen de naam van het doel ("op BV"). |
| O13 | **De vaste eisen draaien alleen op 19 kaarten en 2 fixtures.** | `bakkentoren-groot`: geen PDF. BC2, BC3, BC10, BC12, BC15 rood buiten de standaardkaarten (zie 1.4). De kast in sierpapier: strook onder de platen, platen weg (o2, o3a, chitsu stap 2 of 7). | `tests/helpers/kaarten-08.ts` r. 16–19; `tests/h25-beeldcontrole-08.zwaar.test.ts` r. 19 | Rode test O5: de export gooit "stap 13 (samen.bakkenVerlijmen): HM2: geen vrije baan". [controle.md](controle.md). | De matrix van deze analyse wordt de testset van de zware beeldcontrole. Een harde fout van een recept stopt niet de hele PDF: zie vraag V9. |
| O14 | **BC2 telt een geest als doorzichtig.** Een beginner ziet de contour niet door een wand. | Binnen bekleden: geen actiedeel te zien (kraagdoos 4d–4f, o1 4, D7 7). Blinde lezer: 47 van 127 bekleedbeelden onduidelijk. | `kern/instructie/controle.ts` `bc2()` r. 54–66; `kern/instructie/raster.ts` `zichtDeel()` r. 206 | A5: 1 685 beelden onder 60 % als de geest afdekt. [stap/kraagdoos-std/04.png](stap/kraagdoos-std/04.png) | BC2 meet twee keer: met en zonder geest. Onder de grens zonder geest: doorsnede (KH5a) of een beeld van de andere kant. |
| O15 | **Sluiting en lusje: de geometrie toont de handeling niet.** | Lusje als plaatje op de rand van LV; de snede is nergens getekend; "aan de binnenkant" niet te zien. Band niet te zien (bakkentoren 7b). Blinde lezer: 0 van 48 goed. | `kern/instructie/overig.ts` r. 69–230 | [blinde-lezer.md](blinde-lezer.md). Niet tot op de regel gezocht. | Recept SU2/SU3 met een doorsnede of een beeld van binnen; de snede als lijn op de plaat (SU1). |
| O16 | **Skelet: een deel dat niets raakt, wordt "klaargelegd".** | `kraagdoos-klein` stap 5: de kraag wordt niet gebouwd. `o5-lade-vakken` 12: SL komt in geen beeld. `bakkentoren-vakken` 13, 14: het kruis wordt niet gebouwd. | `kern/instructie/bouwen.ts` r. 79–88 | F in `kraagdoos-klein` stap 5. Niet met een eigen rode test bewezen. | Een deel van een onderdeel dat niets raakt, is een fout van de test, geen beeld "klaarleggen" (behalve waar de template het zegt, D2). |
| O17 | **Labels over elkaar.** De rolnaam staat op het midden van het paneel, de code op het midden van het blok. | "plaat" over "WL", "bodem" over de pijl, het lusje over "LV". | `teken/beeld.ts` r. 218 | De PDF-vergelijking: in D7 op 17 van de 52 pagina's dezelfde tekens met een andere woordgrens ([vergelijking/d7-std.md](vergelijking/d7-std.md)). | Eén labelplaatsing met botsingscontrole; geen rolnaam op een vel dat al op zijn plaat ligt. |
| O18 | **Wat vastzit, beweegt niet overal mee.** Elke plaats in de code bepaalt zelf wat bij het actiedeel hoort. Bij een platte kast volgt een onderdeel de plaat die het raakt. Een onderdeel in een ander onderdeel (de schotten in de romp) raakt geen plaat en blijft staan. | Kabinet stap 11: SK staat los naast de romp (F-0797 tot F-0804; de PDF "Kabinet" van de gebruiker, pagina 18). Bakkentoren met vakken stap "bakken verlijmen". D6 met een schot in de lade, stap "lade passen". | `kern/instructie/samenvoegen.ts` r. 54–59 (`plaatVan` uit `contactVlakken(blokken, kastPlaten)`; zonder plaat: `EENHEID`). Voor de lagen (r. 257, keuze op blok-id) en de lades (r. 190–201) niet tot op de regel gezocht. | Meting S1 ([samen-metingen.json](samen-metingen.json)): **38** beelden in **9** gevallen: alle 7 gevallen van o4 met een schot, `bakkentoren-vakken`, `d6-lade-vakken`. | Eén functie geeft het werkstuk: alles wat volgens `samen` vastzit. Elke verplaatsing en draaiing geldt voor die hele groep. Zie hoofdstuk 9. |
| O19 | **Een vel heeft geen doel; het recept neemt alle platen van het onderdeel.** Het onderdeel "schotten" heeft alle schotten. Het beeld legt ze samen op het vel van één schot. Daarna liggen de platen plat en staat het vel in de stand van het gebouwde schot. | Kabinet met kruis stap 5 (PDF van de gebruiker, pagina 10 en 11): SK en SL samen op vel P5; in 5e–5g staat het vel rechtop door de liggende schotten. o2-kruis F-0432 tot F-0443. o1 5g, 5h (F-0164). D2: de platen van de middendriehoek. | `kern/instructie/bekleden/index.ts` r. 224 (`karton` = alle platen van het onderdeel) en r. 481 (`doel = kartonD`) | Meting S2: **15** gevallen (o1 7, `o2-kruis`, D2 7). Meting S3 in de stappen van de schotten: 16 beelden. | Het vel krijgt zijn doel uit de uitslag (BR1, fase P2): één blok per vel. Alleen dat blok staat in de beelden van dat vel. Gelijke schotten: één keer, met "× n". |
| O20 | **BC3 meet alleen de hoekpunten en het midden van een paneel.** Een paneel dat door een dunne plaat snijdt, heeft geen meetpunt in die plaat. | De standaardkaarten zijn groen op BC3, ook waar papier door karton steekt. | `kern/instructie/controle.ts` `bc3()` r. 114–129 | Meting S3 (het paneel exact geknipt met het blok, 0,3 mm diep, meer dan 2 mm²): **610** beelden in **105** gevallen; **355** beelden in 90 gevallen met meer dan 100 mm². Niet elk beeld is bekeken: een kleine doorsnede kan een omslag op een rand zijn. | BC3 met de exacte doorsnede. De grens (mm² en diepte) volgt uit de beelden die goed zijn. |

Voor O1, O4, O5, O6, O12, O13 is er een rode test; voor O18, O19 en O20 een meting op alle 126 gevallen (hoofdstuk 9). Voor de andere oorzaken is het bewijs het beeld en de plaats in de code. Waar staat "niet tot op de regel gezocht", weet ik in welke functie de keuze valt, maar heb ik de fout niet met een kleine wijziging weggehaald. De opdracht vroeg dat "waar mogelijk"; de tijd en de limiet lieten het alleen voor O1 toe.

---

## 4. Per template: de 5 ergste fouten

De volledige tabel met een PNG per fout staat in [per-template.md](per-template.md). De 50 ergste fouten over alle templates staan in [top50.md](top50.md). Hieronder per template de fouten die de lezer als de ergste noemt.

**Kraagdoos.** (1) Stap 6: de kraag krijgt de beelden en de zinnen van "binnen bekleden" ("bodem", "opening"); het vel staat tegen de binnenkant in een stap "buiten bekleden" – [stap/kraagdoos-std/06.png](stap/kraagdoos-std/06.png). (2) 9a, 9b: het deksel staat met F boven op het vel. (3) 7a: "Smeer lijm op de bak" zonder lijm; de kraag snijdt door de wand. (4) Methode strook 3b, 3c: de strook staat rechtop als een schutting. (5) `kraagdoos-klein` stap 5: de kraag wordt niet gebouwd.

**o1 vakkenbak.** (1) Stap 5: SK gaat samen met SL naar het vel van SL; vel P4 staat rechtop door SL – [stap/o1-std/05.png](stap/o1-std/05.png). (2) Pennenbak 4c–4e: de wandpanelen liggen plat buiten de bak. (3) Pennenbak 3b: het buitenvel staat rechtop en steekt door de tafel. (4) Deksel 8b, 9a: deksel met F boven. (5) Methode strook 3b–3i: de strook loopt los voorbij de bak – [stap/o1-methode-strook/03.png](stap/o1-methode-strook/03.png).

**o2 scharnierdoos.** (1) Kast in sierpapier, stap 9: de strook binnenlinnen ligt dwars over de platen – [stap/o2-sjabloon-een/09.png](stap/o2-sjabloon-een/09.png). (2) Kast in sierpapier, stap 7: de strook onder de platen, pijl omhoog, platen weg. (3) `o2-kruis` stap 5: vel rechtop, papier in de lucht. (4) 7c: hoeken al afgeknipt zonder kniplijn; K1 afgedekt. (5) 10b: de loep toont een binnenhoek – [png/o2-std/10b.png](png/o2-std/10b.png).

**o3a clamshell.** (1) Stap 3 en 6: de strook loopt weg van de bak of staat in de lucht; de derde wand ontbreekt. (2) Stap 7: de bak staat op zijn kant; het vel zakt langs de rechtopstaande bodem – [stap/o3a-std/07.png](stap/o3a-std/07.png). (3) Kast in sierpapier, stap 10: stroken dwars over de platen – [stap/o3a-sjabloon-een/10.png](stap/o3a-sjabloon-een/10.png). (4) Kast in sierpapier, stap 8: strook onder de platen. (5) `o3a-klein` stap 4: het vel is niet te zien.

**o3 clamshell met lade.** (1) Stap 7: het binnenvel van de dekselbak is een kruis met een "bodem"; de dekselbak heeft nog geen bodem; het paneel staat rechtop tegen G – [stap/o3-std/07.png](stap/o3-std/07.png). (2) 7e, 7f: panelen buiten de bak. (3) Stap 3: de overlap en de hoek bij RZ zijn niet te volgen. (4) Lusje 14c: gelezen als "op de buitenkant". (5) 16a: "Zet de lade voor vak 1" is niet de handeling van het beeld. (De lezer van o3 stopte door de limiet vlak voor zijn eindverslag; deze lijst komt uit zijn regels en de steekproef.)

**o4 kabinet.** (1) Kast in sierpapier, stap 9: vier stroken binnenlinnen in de lengte over K2, met de zinnen van een bak – [stap/o4-sjabloon-een/09.png](stap/o4-sjabloon-een/09.png). (2) Stap 8: de omgevouwen linnen randen van stap 7 zijn weg – [stap/o4-std/08.png](stap/o4-std/08.png). (3) 8g: de loep toont 14 · 2 · 14; de zin van 7b zegt een spleet van 3 mm voor alle platen. (4) 11c: gelezen als "de bak op K3". (5) Sluiting stap 9: geen beeld leesbaar zonder zin. (Ook deze lezer stopte vlak voor zijn eindverslag.)

**o5 ladekast.** (1) 6a: geen mal, geen maat voor de hoogte van de legplank, de loep op de buitenhoek. (2) `o5-n1` 3c: vel rechtop, stroken in de lucht. (3) Papier per lade, stap 9, 10: het vouwen van de wanden ontbreekt voor lade 2 en 3. (4) Papier per lade, stap 13, 14: het binnenvel als een deksel op de lade. (5) `o5-lade-vakken` 12: SL komt in geen beeld.

**Chitsu.** (1) `chitsu-B-dunne-linnen` stap 5: de kast dicht getekend; vier vellen op dezelfde plaats. (2) A stap 3: de strook binnenlinnen dwars over P1–S1–P2. (3) B en C 2c: de loep leeg, naast het linnen. (4) B en C 2d, 2e: P2 niet te zien, boogpijlen over het hele werkstuk. (5) Kast in sierpapier, stap 2: maten over elkaar in de loep; "E L" en "E R" in de zin, geen label E op de tekening – [stap/chitsu-B-sjabloon-een/02.png](stap/chitsu-B-sjabloon-een/02.png).

**Bakkentoren.** (1) Stap 5, 6: de helft los, zonder de andere helft en de strook. (2) Stap 7: de band niet te zien; loepen leeg. (3) Stap 8, 9: de zin noemt een andere wand dan de naam van het vel (niet nagegaan in de steekproef) – [stap/bakkentoren-std/08.png](stap/bakkentoren-std/08.png). (4) `bakkentoren-groot` stap 13: de export stopt; het beeld is de dichte doos. (5) `bakkentoren-vakken` 13, 14: het kruis van laag 2 wordt nergens gebouwd; `bakkentoren-n12` stap 13: de plaats van elke oneven bak verborgen – [stap/bakkentoren-n12/13.png](stap/bakkentoren-n12/13.png).

**D2.** (1) 12a–12c: MD1 komt van onderen door de tafel; geen beeld "draai om". (2) 13e, 13f: de buitenstrook is niet te zien; de loep toont een leeg vlak – [stap/d2-std/13.png](stap/d2-std/13.png). (3) 16b, 16c: het lusje als plaatje op de rand. (4) 18a, 19a: lades voor een kast met dichte deuren. (5) `d2-frontplaat` 15c–15e: de frontplaat zit er al; het vel verdwijnt erachter.

**D3.** (1) Stap 4, 7: elk binnenvel één vlak verschoven. (2) 3k, 6k: de bak zweeft als kaal karton omhoog; het papier blijft als huls staan – [stap/d3-std/03.png](stap/d3-std/03.png). (3) Stap 9: het kraagvel dwars; KV krijgt geen vel. (4) `d3-horizontaal` 11: de strook op de kraagwand. (5) `d3-hoek-tot-hoek` 11, 3m: strook op de tafel; bodemvel in de lucht.

**D4.** (1) Stap 8: de drie binnenvellen komen alle op de bodem SD; geen vel op een wand – [stap/d4-std/08.png](stap/d4-std/08.png). (2) Stap 7, 8: de schaal los, na het scharnier van stap 6 – [stap/d4-std/07.png](stap/d4-std/07.png). (3) 7b: een los stukje linnen op het vel. (4) Stap 6: binnen en buiten, links en rechts niet te onderscheiden (blinde lezer: 4 van 7 verschil). (5) `d4-sluiting-pen` 8a: lijm zonder lijmvlak. (De lezer van D4 en D6 stopte vlak voor zijn eindverslag.)

**D6.** (1) 4b, 4c: het kruisvel zakt in het bovenste vak van de romp op zijn kant; daarna een kluwen bij de tafel – [stap/d6-std/04.png](stap/d6-std/04.png). (2) Stap 4: een kruisvel voor een vak met een bodem, een dak en drie wanden. (3) Lade passen 9a–9e: de blinde lezer noemt alle vijf beelden onduidelijk. (4) Papier per lade: "vlak.lade1.buiten" in de kop. (5) `d6-klein`, `d6-groot`: papier in karton (BC3).

**D7.** (1) 2e: MK vast gelijmd in het skelet – [png/d7-std/2e.png](png/d7-std/2e.png). (2) 3f, 4c, 5c: de omslag om BP en MK bij een dichte bak. (3) 7b: het binnenvel moet onder de vaste bovenplaten komen. (4) Stap 10: het vel met de uitsparing onder de verkeerde plaat; web van lijnen – [stap/d7-std/10.png](stap/d7-std/10.png). (5) 11b, 11h: de zin noemt de verkeerde plaat.

**Veelhoekbak.** (1) Stap 3: de strook steekt onder de bak door de tafel; "de lange wand" bij acht gelijke wanden; "wand 7, 6, …" zonder nummer op de tekening – [stap/veelhoek-std/03.png](stap/veelhoek-std/03.png). (2) 3k: de onderrand omvouwen met de bak op de tafel. (3) 3n: het bodemvel is niet te zien. (4) `veelhoek-opgezet` stap 6: de strook zweeft in stukken achter het deksel; het deksel wisselt van stand – [stap/veelhoek-opgezet/06.png](stap/veelhoek-opgezet/06.png). (5) `veelhoek-kraag` 6a: lijm zonder lijmvlak en zonder actiedeel. (Deze lezer stopte vlak voor zijn eindverslag.)

---

## 5. Constructie: de bouwvolgorde en de recepten

Dit zijn geen tekenfouten. De volgorde of de vorm zelf klopt niet, of volgt niet uit het regeldocument. Bij elk punt staat de regel. Waar het regeldocument niet beslist, staat een vraag in hoofdstuk 6.

| # | Template | Wat de handleiding doet | Regel | Oordeel |
| --- | --- | --- | --- | --- |
| C1 | D7 | De middenklep MK wordt in stap 2 op de wanden gelijmd. | H18.5: MK scharniert op een strook linnen. BV2: scharnieren na het skelet. | **Fout.** Wat draait, mag niet in het skelet. Oorzaak O6. |
| C2 | D7 | De buitenvellen worden om BP en MK gevouwen bij een dichte bak (stap 3–5). Het binnenvel moet onder de vaste bovenplaten BP (stap 7). | GV1: bekleed binnen vóór er een inzet in komt. | **Fout in de volgorde.** BP sluit de bak af vóór het binnen bekleden. Vraag V1. |
| C3 | Bakkentoren, D4 | De helften (de schalen) krijgen hun scharnier vóór het buiten bekleden. Daarna tekent de handleiding elk deel los. | BV5: het linnen komt vóór het sierpapier. BV1: onderdelen eerst los. | BV5 en BV1 botsen hier. De volgorde volgt BV5; de tekening volgt BV1. Vraag V3. |
| C4 | o3 | De dekselbak (drie wanden, geen bodem) krijgt binnen een kruisvel met een bodempaneel vóór hij op K3 staat. | GV4: binnenwerk vóór samenvoegen. H15: vlak `dekselbak.binnen`. | **Niet uit te voeren.** Het bodempaneel heeft geen plaat. Vraag V2. |
| C5 | o3, D2, D3 | Een strook wordt gelegd op een vlak dat al bekleed is (A4: 80 keer in 23 gevallen). o3 9b: binnenstrook op het papier van de dekselbak. D2 13a: binnenstrook op het papier van de romp. D3 11: buitenstrook op het papier van de klep. | BV5: scharnieren onder sierpapier komen vóór het sierpapier. BB15, BB16: binnen- en buitenstrook als de skeletten klaar zijn. | D3: **in strijd met BV5** als de strook onder het papier hoort. D2, D4: BB15 en BB16 zeggen "als de skeletten klaar zijn"; de handleiding legt de stroken na het bekleden. Vraag V4. |
| C6 | D2, o5 met frontplaat | De frontplaat wordt op de lade gelijmd (stap 14) vóór het buitenvel tegen die kant komt (stap 15). | BV2 punt 7: front als laatste. | **Fout in de volgorde** (één lezer, niet nagekeken in de steekproef). |
| C7 | Kraagdoos | De kraag wordt "buiten bekleed" met het recept voor binnen. | H4: kraag. | Recept fout (O4). De volgorde (H5 punt 7) klopt. |
| C8 | Alle lades | Het lusje: de snede staat in geen beeld. | BV3: gleuf in de voorwand van het skelet (stap 1), papier bij de gleuf insnijden. | **Ontbreekt.** De handleiding toont geen gleuf in stap 1 en geen insnijden bij het bekleden. |
| C9 | D2 | De onderste middendriehoek komt van onderen tegen de romp. | – | Tekenfout met een constructievraag: de romp moet omgedraaid, of de driehoek komt eerder. |
| C10 | D6 | Het binnenvel van een vak is een kruis; het vak heeft een bodem, een dak en drie wanden. | GV7: minder stukken papier. | Niet uit het regeldocument te beslissen. Vraag V5. |
| C11 | Kraagdoos, o1, methode band en stuk | De omslag aan de onderkant wordt gevouwen terwijl die kant op de tafel ligt. | H3. | Tekenfout (O9): het beeld "Draai om" ontbreekt. De volgorde zelf klopt. |
| C12 | Chitsu A | Sluiting: de lus staat op de kant met het binnenlinnen (één lezer, `zeker = nee`). | BV4: lus na buiten bekleden, vóór binnen bekleden. | Niet nagegaan. |

---

## 6. Open vragen

| # | Vraag | Optie A | Optie B | Voorstel |
| --- | --- | --- | --- | --- |
| V1 | **D7: wanneer komen de vaste bovenplaten BP en de klep MK?** | BP en MK zijn eigen onderdelen. Bak bouwen → bak buiten en binnen bekleden → BP bekleden en lijmen → MK bekleden → MK met de strook linnen aan de bak. | BP blijft in het skelet. De bak wordt binnen bekleed met losse stukken door de opening van de klep. | **A.** Dit volgt GV1 en GV2 (inzetten los). B geeft werk op een plaats waar je niet bij kunt. |
| V2 | **o3: de dekselbak heeft geen bodem. Hoe wordt hij binnen bekleed?** | Eerst de dekselbak op K3 lijmen, daarna binnen bekleden met een kruis (K3 is de bodem). | De dekselbak los bekleden met een strook rondom (alleen de wanden); K3 krijgt het binnenvel van de kast. | **B.** GV4 (binnenwerk vóór samenvoegen) blijft gelden, en de kast is binnen al één vel (BB9). |
| V3 | **Bakkentoren en D4: het scharnier komt vóór het buiten bekleden. Hoe wordt daarna bekleed?** | De twee delen blijven aan elkaar; elk beeld toont beide delen, met het andere deel opzij geklapt. | Het scharnier komt ná het buiten bekleden; de strook ligt dan zichtbaar op het papier. | **A.** BV5 blijft; de tekening volgt het werkstuk (O8). |
| V4 | **D2, D3, D4: komen de stroken vóór of ná het sierpapier?** | Vóór: binnen- en buitenstrook op het kale karton "als de skeletten klaar zijn" (BB15, BB16, BV5). Het papier loopt eroverheen. | Ná: de strook ligt zichtbaar op het papier. | **A.** Dit staat al in BB15 en BB16. De handleiding van 0.8.0 legt ze ná het bekleden; dat lijkt een fout in de fases, niet een keuze. Bevestig dit. |
| V5 | **Een vak in een romp op zijn kant (D6, ook o5 en D2 binnen): welk vel?** | Een kruis: achterwand als bodem, vier armen. De romp ligt op zijn rug (KH2b). | Een strook rondom en een los achtervel. | **A**, zoals KH2b al zegt. Het recept moet dan de romp op zijn rug tekenen in elk beeld (nu niet in D6 4b). |
| V6 | **Een strook binnenlinnen op een platte kast (kast in sierpapier): welke richting en welke plaats?** | Over elke spleet, in de lengte van de spleet, zoals een binnenscharnier (SN2): 10 · spleet · 10. | Eén strook dwars over alle platen. | **A.** De tekening van 0.8.0 toont B; dat is niet te vouwen als scharnier. |
| V7 | **De rolnaam op een vel ("bodem", "plaat", "wand").** | Weg uit de tekening. Het vel heeft zijn P-code; het doel staat in de zin en als code op de plaat. | Blijft, maar met de naam van het doel ("op BV"). | **A** voor vellen met één paneel; **B** voor een kruis en een strook, waar de lezer panelen moet onderscheiden. |
| V8 | **Schaal: één schaal per stap (SH1a) geeft kleine tekeningen op de vervolgpagina.** | Eén schaal per pagina van een stap. | Eén raster voor alle pagina's van een stap (elk kader even groot). | **B.** De lezer houdt dezelfde schaal binnen een stap, en geen kader is half leeg. Je vroeg bij STOP 1 van 0.8: "als er ruimte is, moet een afbeelding die vullen". |
| V9 | **Een harde fout van een recept (N45) geeft nu geen PDF.** | Zo laten: liever geen PDF dan een foute. | De PDF komt er wel, met een rode pagina voor die stap en de melding in de app. | **B.** De gebruiker verliest nu ook het snijoverzicht en de aftekentekeningen door één stap. |
| V10 | **De testset.** De matrix heeft 126 gevallen; de zware beeldcontrole duurt daarmee ongeveer 10 minuten. | Alle 126 in de zware test (CI, niet in `npm test`). | Een keuze van ongeveer 45: elke optie één keer, geen klein en groot. | **A** in CI; `npm test` houdt de snelle tests. |
| V11 | **De analyse "0.8.0 middenklep en ronde uitsparing (D7)".** | Je geeft het document; ik leg het naast O1 en O6. | Verder zonder. | **A**, vóór plan 0.8.1 begint. Gedaan op 2 december: zie 9.3. |
| V12 | **`npm test` duurt 25,8 s; W1 zegt minder dan 20 s.** | Uitzoeken in 0.8.1. | Apart. | Apart: het hoort niet bij de handleidingen. |

---

## 7. Plan 0.8.1

Doel: het handelingsmodel van plan 0.8 afmaken voor het bekleden, de constructiefouten herstellen, en de beeldcontrole zo maken dat zij deze fouten vindt. Geen nieuwe beeldtaal. Tests eerst (rood → groen). Geen fout "oplossen" door een test te versoepelen.

### 7.1 Volgorde

| Fase | Wat | Oorzaken | Rood → groen |
| --- | --- | --- | --- |
| P0 | **Testset en controles.** De matrix (`scripts/analyse-matrix.ts`) wordt de testset van de zware beeldcontrole. A1, A2, A4, A6, A7, A8, A10 naar `kern/instructie/controle.ts` als BC17–BC23. BC2 ook zonder geest (O14). BC14 telt functies (O5). De metingen S1, S2 en S3 naar de app als BC27, BC29 en BC3 (exact). Nieuwe gevallen met meer dan één onderdeel in de matrix (9.4). | O5, O13, O14, O20 | De rode tests O1–O5 van deze analyse, plus de 234 rode BC-regels van 1.4. |
| P1 | **Constructie.** D7: de klep volgens het besluit van 1 december (9.3); de bovenplaten als eigen onderdelen (V1). o3: dekselbak binnen (V2). De fases van de stroken bij D2, D3, D4 (V4). Frontplaat na het bekleden (C6). Gleuf van het lusje (C8). | O6, C1–C8 | A1 = 0. A4 = 0 of elke uitzondering met een regel in H10. BV6 en GV9 uitgebreid. |
| P2 | **BR1: rollen in de uitslag.** De generators leveren panelen met rol, vouwlijn en doel (blok en zijvlak). `panelen()`, `plaatsBasis()` en `rolVan()` vervallen. Eerst kruis en strook, dan polygoon, kast, plaat, schot. | O1, O2, O3 | A2 = 0. Nieuwe test: elk paneel ligt in het eindbeeld op zijn doelvlak (≥ 95 % oppervlak). |
| P3 | **Een recept per vlaktype.** Strook binnenlinnen, kraag, binnenbodem, binnen-deksel krijgen een eigen recept (V6). Elk recept bepaalt de stand van het werkstuk per handeling en vraagt "Draai om" waar nodig. | O4, O9 | Rode test O2 groen. Nieuwe test: geen handeling aan een zijvlak dat op de tafel ligt. |
| P4 | **Werkstukstaat per paneel.** Geplakt papier blijft in elk later beeld, ook binnen de stap. Het werkstuk van een stap = alles wat vastzit (V3): één functie voor skelet, bekleden, samenvoegen, sluiting en klaar (O18). Een vel toont alleen zijn doelblok (O19, na P2). | O7, O8, O18, O19 | BC9 uitgebreid: elk geplakt paneel staat in elk later beeld. S1 = 0 (BC27). S2 = 0 (BC29). S3 = 0 of elke rest bekeken (BC3 exact). |
| P5 | **Loep, schaal, labels, zinnen.** Loep uit de handeling (O10). Eén raster per stap (V8). Labels zonder botsing (O17, V7). Zinnen ≤ 15 woorden, geen afkappen (O12). | O10, O11, O12, O17 | A8 = 0, A9 = 0. Nieuwe controle: de loep bevat een actiedeel of een maat. |
| P6 | **Sluiting, lusje, skelet.** SU2 en SU3 met een beeld van binnen of een doorsnede (O15). Een deel dat niets raakt, is een fout (O16). | O15, O16 | Blinde lezer op de sluitingsbeelden. |
| P7 | **Export en controle.** Alle 126 gevallen opnieuw; de scripts van deze analyse draaien ongewijzigd. Visuele controle en blinde lezer opnieuw. STOP voor het oordeel van de gebruiker. | – | Zie 7.3. |

### 7.2 Testgevallen per template

Naast de standaardkaart, uit de matrix:

| Template | Gevallen die in 0.8.0 fout gaan en groen moeten worden |
| --- | --- |
| kraagdoos | `kraagdoos-methode-strook`, `-band`, `-stuk`, `kraagdoos-bodem-papier`, `kraagdoos-klein` |
| o1 | `o1-pennenbak`, `o1-deksel`, `o1-kruis`, `o1-methode-strook` |
| o2 | `o2-sjabloon-een`, `o2-kruis`, `o2-binnen-kaal` |
| o3a | `o3a-sjabloon-een`, `o3a-klein` |
| o3 | `o3-std` (stap 7), `o3-vrij`, `o3-sjabloon-een` |
| o4 | `o4-sjabloon-een`, `o4-sluiting-1`, `o4-sluiting-3` |
| o5 | `o5-n1`, `o5-per-lade`, `o5-lade-vakken`, `o5-frontplaat` |
| chitsu | `chitsu-A-dunne-linnen`, `chitsu-B-dunne-linnen`, `chitsu-A-sjabloon-een`, `chitsu-B-sjabloon-een`, `chitsu-B-klein` |
| bakkentoren | `bakkentoren-groot`, `bakkentoren-klein`, `bakkentoren-vakken`, `bakkentoren-n12`, `bakkentoren-deksel-5` |
| d2 | `d2-frontplaat`, `d2-deellijn`, `d2-per-lade`, `d2-n1` |
| d3 | `d3-horizontaal`, `d3-hoek-tot-hoek`, `d3-vakken` |
| d4 | `d4-sluiting-pen` |
| d6 | `d6-per-lade`, `d6-klein`, `d6-groot` |
| d7 | alle zeven |
| veelhoek | `veelhoek-opgezet`, `veelhoek-kraag`, `veelhoek-n12`, `veelhoek-n3` |

### 7.3 Wat de beeldcontrole extra moet vinden

| Nieuw | Vindt | Grens |
| --- | --- | --- |
| BC17 (A1) | een draaiend deel in een skeletstap | 0 |
| BC18 (A2) | een vel met meer dan 20 panelen | 0 |
| BC19 | een paneel dat in het eindbeeld niet op zijn doelvlak ligt | ≥ 95 % oppervlak op het doel |
| BC20 (A4) | een strook op een vlak dat al bekleed is | 0, of een regel in H10 |
| BC21 (A6, A7) | symbool lijm zonder lijmvlak; beeld zonder actiedeel | 0 |
| BC22 (A8) | een zin langer dan 15 woorden of langer dan 2 regels in zijn kader | 0 |
| BC23 (A10) | vouwen zonder pijl; plaatsen zonder pijl en zonder richtlijnen | 0 |
| BC2b | actiedeel en doel minder dan 60 % zichtbaar als een geest afdekt, zonder doorsnede of tweede beeld | 0 |
| BC24 | een handeling aan een zijvlak dat op de tafel ligt (onder), zonder "Draai om" | 0 |
| BC25 | een loep zonder actiedeel en zonder maat in de cirkel | 0 |
| BC26 | papier dat in een eerder beeld geplakt is en in een later beeld ontbreekt | 0 |
| BC27 (S1) | een onderdeel dat volgens `samen` vastzit, maar los getekend is: de afstand tussen twee blokken wijkt meer dan 1 mm af van de gesloten stand | 0 |
| BC29 (S2) | een bekleedbeeld met een blok dat niet het doel van het vel is, als actiedeel | 0 |
| BC3 exact (S3) | een paneel dat door een blok snijdt (exacte doorsnede, niet alleen hoekpunten) | 0, of de grens uit 9.2 |
| BC28 | een zin van een recept bij een vlaktype waar hij niet bij hoort ("opening", "bodem" zonder bodem) | 0 |

Elke nieuwe controle krijgt, zoals in `tests/h25-beeldcontrole.test.ts`, een gemaakte fout die zij moet vinden.

### 7.4 Wat blijft

- De beeldtaal van H25 (kleur = materiaal, contour = actie, arcering = lijm, geest, kubus, pijlen).
- Samenvoegen (HM1–HM9) en skelet bouwen (RC1–RC3), behalve O16.
- De opmaak van de pagina (LY), behalve de schaal per stap (V8) en het afkappen van de zin.
- De scripts van deze analyse: zij maken na elke fase dezelfde renders, controles en bladen.

---

## 8. Bestanden

| Bestand | Inhoud |
| --- | --- |
| [matrix.md](matrix.md), `scripts/analyse-matrix.ts` | de 126 gevallen |
| [cijfers.md](cijfers.md), `index/` | pagina's, stappen, beelden, rekentijd per geval |
| [controle.md](controle.md), [controle.csv](controle.csv), `scripts/analyse-controle.ts` | de automatische controle |
| [kijklijst.md](kijklijst.md) | wat op welke grootte bekeken is |
| [fouten.csv](fouten.csv), [fouten.md](fouten.md), `visueel/` | de fouten uit de visuele controle; de opdracht voor de lezers; de steekproef |
| [top50.md](top50.md), [per-template.md](per-template.md) | de ergste fouten, met een PNG per fout |
| [blinde-lezer.md](blinde-lezer.md), `blind/` | de blinde lezer |
| [oorzaken-metingen.json](oorzaken-metingen.json), `tests/analyse-081-oorzaken.zwaar.test.ts` | de rode tests |
| [vergelijking/](vergelijking/) | app tegen script |
| [samen-metingen.json](samen-metingen.json), [samen.csv](samen.csv), `tests/analyse-081-samen.zwaar.test.ts` | de metingen S1, S2, S3 (hoofdstuk 9) |

---

## 9. Aanvulling van 2 december 2026: beelden met meer dan één onderdeel

De gebruiker gaf bij STOP 2 akkoord op de voorstellen V1 tot V12. Hij meldde één soort fout die het rapport niet als eigen punt had: onderdelen die samen in een beeld staan, staan fout ten opzichte van elkaar. Zijn voorbeeld: de PDF "Kabinet" (o4 met een kruis van schotten in de romp), stap 5 en stap 11. Hij leverde ook de D7-analyse.

### 9.1 Wat de analyse hierover had, en wat niet

- In [fouten.csv](fouten.csv) staan de fouten wel als losse regels: 72 regels over schotten, en 177 regels in 47 gevallen met woorden als "zweeft", "steekt door", "overlap". Stap 11 van het kabinet staat erin als F-0796 tot F-0804 (ernst 3).
- Het plan had één regel (BC27) en één zin in P4.
- Er was geen oorzaak, geen meting en geen plaats in de code. Dat was een gat.
- De matrix had geen kabinet met een kruis in de romp. Het geval van de gebruiker is dus niet gerenderd. `o2-kruis` en `o1-kruis` tonen dezelfde fout in stap 5.
- BC3 van de app ("geen overlap") is groen op de standaardkaarten. De controle mist dit soort fouten (O20).

### 9.2 Metingen (126 gevallen, 7 021 beelden)

`ZWAAR=1 ANALYSE081=samen npx vitest run tests/analyse-081-samen.zwaar.test.ts` (42 s). Uitkomst per beeld: [samen.csv](samen.csv).

| Meting | Wat | Uitkomst | Oorzaak |
| --- | --- | --- | --- |
| S1 | Twee onderdelen zijn met lijm of als inzet samengevoegd. In een later beeld staan hun blokken niet meer in dezelfde onderlinge stand (meer dan 1 mm). | 38 beelden, 9 gevallen | O18 |
| S2 | Eén beeld legt meer dan één losse plaat op één vel. | 15 beelden, 15 gevallen | O19 |
| S3 | Een paneel van papier snijdt door een blok karton (meer dan 2 mm², 0,3 mm diep). | 610 beelden, 105 gevallen; 355 beelden met meer dan 100 mm² | O19, O2, O20 |

Grenzen van deze metingen:

- S1 is een ondergrens. De meting slaat de platen van een kast en elk draaiend deel over, en ziet een schuifverbinding (lade in een vak) niet als "vast".
- S3 is niet per beeld bekeken. Een deel van de 255 kleine doorsneden kan een omslag op een rand zijn.
- De drie metingen zien niet: een onderdeel dat in een beeld hoort maar ontbreekt (O8), en een onderdeel dat op de verkeerde plaats aankomt terwijl het wel één geheel is.

### 9.3 De D7-analyse naast dit rapport

Bron: `docs/Boxbuilder – analyse 0.8.0 middenklep en ronde uitsparing (D7).md`.

| D7-analyse | Dit rapport | Verschil |
| --- | --- | --- |
| Probleem 1: `binnendoos` neemt `bak` en `klep`; de skeletstap lijmt MK. | O6, rode test O3. | Geen. De D7-analyse noemt drie punten extra: `strookParen` geeft één strook, `vlakFase` zet de strook in fase 4, en doos en klep zijn twee vellen. |
| Probleem 2: `panelen()` verlengt elke vouwlijn; 211 tot 244 panelen. | O1, rode test: 218 panelen; zonder de korte vouwlijnen 10. | Geen. De proef van de D7-analyse gaat verder: de vouwlijnen van de boog horen aan de punt van de inkeping vast. |
| Tweede fout: het vel met de boog gaat naar KB in plaats van KU; `plaatsBasis` en `pasVorm` vergelijken alleen de maat. | O2 (zonder eigen proef). | De D7-analyse is hier het bewijs voor O2. |
| De BSP splitst langs de 19 zijvlakken van KU. | Niet gezien. | Extra rekenwerk, geen fout in het beeld. |

**Het besluit van 1 december wijkt af van voorstel V1.** V1 (optie A) zette de klep MK ná het bekleden aan de bak. Het besluit zegt: buitenstrook vóór het buiten bekleden; één buitenvel over doos en klep; binnenstrook ná buiten en vóór binnen. Voorstel: het besluit van 1 december geldt voor MK. V1 blijft gelden voor de vaste bovenplaten BP. **Besluit gebruiker (2 december 2026): het besluit van 1 december geldt voor MK.**

De D7-analyse laat drie punten open ("niet zelf invullen"). Zij komen bij de open vragen:

| # | Vraag |
| --- | --- |
| V13 | D7: hoeveel extra ruimte krijgt het vel over de scharnierrand, zodat de klep 110° open kan? |
| V14 | D7: welke vorm heeft de inkeping waar het kruis (C1, C2) en het paneel van de klep bij de achterhoeken samenkomen? |
| V15 | D7: hoe loopt het ene buitenvel als "Hele bovenkant als klep" uit staat (met vaste bovenplaten)? |

### 9.3a Vraag V16: stroken vóór het papier (V4) tegen schotten vóór samenvoegen (N24, SC3)

Gevonden op 2 december bij het begin van fase P1. V4 zegt: bij D2, D3 en D4 komen de stroken op het kale karton, vóór het buiten bekleden van beide delen. N24 en SC3 zeggen: schotten (en de kraag van D3, de legplanken van D2) komen in de binnen beklede bak, vóór elke andere samenvoeging met die bak. De planner (`kern/handleiding.ts` `plan()`, r. 200–208) voert dat uit met `eerst`.

De twee regels samen geven een kring: de strook moet vóór "buiten bekleden" van de bak, en ná de schotten, die ná "binnen bekleden" komen. Proef met D4 (`fase` en `voor` ook voor de middenbak): `d4-std` krijgt de juiste volgorde, maar `d4-vakken` en `d4-kruis` stoppen met "BV: kring in de bouwvolgorde". De proef is teruggezet. D2 (legplanken) en D3 (kraag) hebben de kring altijd.

| Optie | Wat | Gevolg |
| --- | --- | --- |
| A | Een linnen scharnier dat onder het papier ligt, valt buiten N24. Volgorde: skeletten → stroken → buiten → binnen → schotten, kraag of legplanken in de bak (de klep, deur of schaal staat open). | N24, SC3 en 6.6 krijgen een uitzondering. De klep of deur hangt aan de bak tijdens het bekleden (V3). |
| B | N24 blijft zonder uitzondering. De stroken komen ná het bekleden, zichtbaar op het papier (zoals 0.8.0). | V4 vervalt voor D2, D3 en voor D4 met schotten. BB15 en BB16 ("als de skeletten klaar zijn") worden aangepast. |

Voorstel: **A.** Het doel van N24 is dat je nog bij de bak kunt. Een deel aan een scharnier klapt weg en staat niet in de weg.

**Besluit gebruiker (2 december 2026): optie A.** Vastgelegd als N49 in het regeldocument en gebouwd in fase P1.

### 9.3b Vraag V17: o3, de dekselbak binnen (V2 opnieuw)

Gevonden op 2 december in fase P1. Voorstel V2 (optie B, akkoord) zei: de dekselbak los bekleden met een strook rondom; "K3 krijgt het binnenvel van de kast". **Die tweede helft klopt niet.** De kast van o3 heeft geen binnenvel (`templates/o3-clamshell.ts` r. 85: `kastVlakken(…, { binnen: false })`). De binnenkant van K3 wordt alleen gedekt door het midden van het kruis `dekselbak.binnen`.

Het regeldocument zegt het ook zo: H2 punt 5 en besluit G3: "Binnen-kruis zonder arm aan de open kant, midden L × W op K3". Het kruis kan dus pas geplakt worden als de dekselbak op K3 staat. De handleiding van 0.8.0 plakt het ervoor (GV4); dat is fout C4.

| Optie | Wat | Gevolg |
| --- | --- | --- |
| A | Het regeldocument volgen (G3): kast buiten bekleden → binnenscharnieren → dekselbak op K3 → pas dan `dekselbak.binnen` als kruis, met K3 als bodem. | GV4 krijgt een uitzondering voor een bak zonder bodem. Eén vel, zoals nu. De binnenstrook K2–K3 ligt dan ónder het kruis (BC20 voor o3: 5 → 0). |
| B | De dekselbak los: een strook rondom op de drie wanden. K3 krijgt een eigen vel (nieuw vlak). | G3 en de tabel van H15 veranderen; één stuk papier erbij (GV7). |

Voorstel: **A.** Het volgt het regeldocument en houdt één vel. Mijn eerdere voorstel B ging uit van een vel dat o3 niet heeft.

### 9.3c C6, de frontplaat: ontwerp klaar, wacht op "één werkstuk"

Drie regels samen geven de volgorde: BK2 (frontplaat apart bekleden, daarna op de lade), U7 (de gleuf gaat door frontplaat en voorwand) en BV3 (het lusje vóór binnen bekleden). Dus: lade skelet → lade buiten → frontplaat bekleden → frontplaat op de lade → lusje → lade binnen.

Dit is gebouwd en geprobeerd (`docs/0.8.1/plan/frontplaat-apart.patch`, 16 regels in `kern/onderdelen.ts`). De volgorde klopt en de volgordetests zijn groen. De beelden zijn slechter dan nu, daarom is het teruggezet:

- "Frontplaat op de lade" toont de drie lades in de kast, terwijl de kast er nog niet bij hoort.
- "Lade: lusje" toont de lade zonder frontplaat en valt terug op het reservebeeld, want het lusje zit op de frontplaat en een stap van een onderdeel tekent alleen zijn eigen blokken (O8).

Hetzelfde gebrek zit nu in D2, D3, D4 en D7: de volgorde klopt, maar het bekleedbeeld toont het deel dat er al aan hangt niet. De oorzaak is O8 en O18 ("wat vastzit, hoort bij het werkstuk"). **Voorstel: dat deel van fase P4 eerst doen, vóór P2.** Het hangt niet van P2 af.

### 9.3d Eén werkstuk gebouwd; vraag V18: het vel aan de scharnierrand

Gebouwd op 2 december (regeldocument N52): een stap van een onderdeel tekent nu alles wat eraan vastzit, in de stand van dat onderdeel (`kern/instructie/geheel.ts`). Op een platte kast volgt een onderdeel de plaat uit de samenvoeging; de schotten volgen de romp.

| Controle | Voor | Na |
| --- | ---: | ---: |
| BC30, wat vastzit ontbreekt in het beeld | 1 251 | 0 |
| BC27, vast maar los getekend | 50 | 10 (bakkentoren met vakken, D6 met een schot in de lade: nog niet gezocht) |
| BC3, papier in karton | 174 | 277 |
| BC3x, papier door karton (exact) | 627 | 757 |

**BC3 stijgt, en dat is een echte fout die nu zichtbaar is.** Op de standaardkaarten zijn het 24 meldingen, alle van dezelfde soort: papier van het ene deel in het karton van het deel dat er met een scharnier aan hangt.

- Bakkentoren (bestond al in 0.8.0, was niet te zien): het vel van helft A loopt bij het scharnier door de wand van helft B (stap 5 en 6).
- D2: de omslag van het deurvel aan de scharnierrand loopt door de achterwand R en de zijwand Z van de romp (9g, 9o); de strook van de romp loopt door de voorwand van de deur (6c).
- D3: de omslag van het klepvel loopt door de voorwand van de bak (7k).

De oorzaak: de uitslagen zijn gemaakt voor een los onderdeel, met een omslag aan elke rand. Met het scharnier onder het papier (N49) kan er aan de scharnierrand geen omslag om de rand: het linnen zit ervoor. Voor D7 is dit al besloten (N50: geen omslag langs de scharnierrand, één vel). Voor D2, D3, D4 en de bakkentoren nog niet.

| Optie | Wat | Gevolg |
| --- | --- | --- |
| A | Aan de scharnierrand geen omslag: het vel stopt op de rand. Het linnen is in de naad te zien. | Kleine wijziging per uitslag. Twee vellen blijven twee vellen. |
| B | Het vel loopt door over het scharnier op het andere deel (één vel, zoals D7 en een kast in sierpapier). | Minder naden, groter vel; elke template een nieuwe uitslag. |

Voorstel: **A** voor D2, D3, D4 en de bakkentoren; D7 blijft bij N50. Tot het besluit staan deze meldingen apart geteld (`v18` in `tests/fixtures/0.8/nieuw-08.json`: 24; een test `it.fails` in `tests/h25-bekleden.test.ts`); het aantal mag alleen dalen.

**Besluit gebruiker (2 december 2026): optie A.** Regeldocument N54.

### 9.3e V18 gebouwd voor de bakkentoren en de deuren van D2; wat overblijft

| | Voor | Na |
| --- | ---: | ---: |
| BC3 op de standaardkaarten, papier in het karton van het deel aan het scharnier | 24 | 5 |
| BC3 op de hele matrix | 277 | 208 |
| BC3x (exact) | 757 | 705 |

Gebouwd: de strook van een helft van de bakkentoren en het vel van een deur van D2 hebben aan de scharnierrand geen omslag meer. Welk eind van de strook de scharnierrand is, heb ik met de botsingen bepaald (vier combinaties geprobeerd; alleen één geeft 0, ook met het scharnier voor en bij D5).

Wat overblijft (5 meldingen op de standaardkaarten):

1. **D2, het buitenvel van de romp (4).** Het vel is een kruis vanaf de achterwand; de romp ligt op zijn rug op het vel. De deuren hangen dan al aan de achterranden. Op de tafel kunnen zij hoogstens 90° open en liggen dan óp de armen van het kruis. Een arm kan zo niet omhoog tegen de zijwand. Dit is geen tekenfout: met de stroken vóór het papier (N49) past de vorm van dit vel niet meer. **Nieuwe vraag V19:** (A) de romp van D2 krijgt losse stukken: achterwand, en elke zijwand apart, geplakt met de deur open; (B) bij D2 komen de stroken toch ná het buiten bekleden van de romp (uitzondering op N49, zoals 0.8.0). Voorstel: A, maar dit is jouw ambacht.
2. **D3 (1).** De omslag van de voorwand van de klep raakt bij het scharnier de voorwand van de bak. De zijwanden van bak en klep aan de kant van het scharnier hebben hun omslag nog (N54 niet gebouwd): de uitslag weet niet welke rand van het vel op welke rand van de plaat komt. Dat is fase P2.
3. **D4.** Geen melding, N54 nog niet gebouwd, om dezelfde reden.

De andere BC3-meldingen in de matrix (chitsu 126, D7 33, bakkentoren klein 19, D2 16) bestonden al in 0.8.0 (rapport 1.4).

**Besluit gebruiker (2 december 2026) op V19: optie A.** Gebouwd (regeldocument N55): de romp van D2 heeft buiten vijf losse stukken; het stuk van een zijwand stopt op de achterrand. BC3 voor D2 op de standaardkaart: 4 → 0. Op de standaardkaarten blijft één melding over (D3, fase P2).

### 9.4 Oplossing in plan 0.8.1

1. **P0, tests eerst.** S1, S2 en S3 worden vaste eisen (BC27, BC29, BC3 exact) en beginnen rood. De matrix krijgt gevallen met meer dan één onderdeel in één beeld: o4 met een kruis in de romp (de PDF van de gebruiker), o4 met een kruis en vakken in de lade, o2 en o3 met een kruis in elke bak, D3 en D4 met vakken en de klep open, bakkentoren met een kruis in elke laag, o5 en D6 met vakken in elke lade.
2. **P2, het vel krijgt een doel.** De uitslag geeft per vel het blok en het zijvlak. Een vel van één schot toont één schot. Het vel en de plaat staan in dezelfde stand (beide plat op de tafel, of beide gebouwd).
3. **P4, één werkstuk.** Eén functie geeft bij een onderdeel alles wat vastzit, met de stand van dat geheel. Skelet, bekleden, samenvoegen (platte kast, lagen, lades), sluiting en "klaar" gebruiken die functie. Geen recept kiest nog zelf blokken op id of op contact.
4. **P7, kijken.** De visuele controle krijgt een eigen ronde voor elk beeld met meer dan één onderdeel: staat elk onderdeel op zijn plaats, raakt het wat het moet raken, snijdt niets door iets anders. De lezer krijgt de lijst van die beelden uit het beeldmodel.

De volgorde van de fasen verandert niet. P4 hangt voor O19 af van P2.
| `png/`, `svg/`, `pdf/`, `beeldmodel/`, `contact/`, `stap/`, `blind/<geval>/`, `app/` | niet in git (samen ongeveer 1,7 GB). Opnieuw maken: zie CHANGELOG.md, "Analyse 0.8.1". |
