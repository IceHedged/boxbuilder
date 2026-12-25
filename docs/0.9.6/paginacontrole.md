# 0.9.6, stap H – eigen controle van elke pagina van twee kaarten

Twee kaarten van deze ronde zijn pagina voor pagina gecontroleerd: de Ladetoren (de grootste) en de Zwenkdoos. Per deel bekeek een aparte agent zonder kennis van de ronde elke losse pagina op volle grootte (100 dpi, uit de PDF zelf). Daarna heb ik elk punt nagekeken: is het fout, en komt het door deze ronde of was het al zo in 0.9.2 tot en met 0.9.5 (`docs/0.9.2/pdf/` … `docs/0.9.5/pdf/`)? Wat door deze ronde komt, echt fout is en zonder keuze te herstellen was, is hersteld (eerst een rode test; V638). Wat al zo was, blijft staan (G22) en heeft hieronder een nummer. Kleine punten staan bij elkaar in één rij (O-096-96).

| Kaart | Pagina's | Contactbladen | Verslag van de agent |
|---|---|---|---|
| Ladetoren (`docs/0.9.6/pdf/ladetoren.pdf`), nieuw in deze ronde | 102 | `docs/0.9.6/contact/ladetoren-01.png` … `-26.png` | `paginacontrole/ladetoren-1.md` (p. 1–51) en `ladetoren-2.md` (p. 52–102) |
| Zwenkdoos (`docs/0.9.6/pdf/zwenkdoos.pdf`), nieuw in deze ronde | 39 | `docs/0.9.6/contact/zwenkdoos-01.png` … `-10.png` | `paginacontrole/zwenkdoos-1.md` (p. 1–20) en `zwenkdoos-2.md` (p. 21–39) |
| De Ladetoren in het Engels (`docs/0.9.6/pdf/ladetoren-en.pdf`) | 102 | `docs/0.9.6/contact/ladetoren-en-01.png` … `-26.png` | `paginacontrole/ladetoren-en.md` (p. 1–102) |

De verslagen staan er letterlijk. **De agenten keken naar de uitvoer van vóór het herstel hieronder;** de PDF's en de contactbladen zijn daarna opnieuw gemaakt. Bekeken door de agenten: 243 pagina's (51 + 51 + 20 + 19 + 102), geen overgeslagen.

## De uitvoer van deze ronde

`docs/0.9.6/pdf/` bevat de vier kaarten, de Ladetoren in het Engels en acht ontwerpen: 13 PDF's, samen 889 pagina's. De contactbladen staan in `docs/0.9.6/contact/` (4 pagina's per blad, 226 bladen).

| PDF | Ontwerp | Pagina's | Contactbladen |
|---|---|---|---|
| `toren` | de kaart Toren met lade en klep (TO1–TO3) | 83 | 21 |
| `ladetoren`, `ladetoren-en` | de kaart Ladetoren (LO1–LO3); in het Engels "Drawer tower" | 102 en 102 | 26 en 26 |
| `zwenkdoos` | de kaart Zwenkdoos (ZN1–ZN4) | 39 | 10 |
| `sierdoos` | de kaart Doos met gevuld deksel, voetjes en etiketvak (SI1–SI3) | 32 | 8 |
| `toren-dak` | een toren met een dak | 56 | 14 |
| `toren-klep-wand` | `modulair-vormklep-001@standaard`: een toren met een klep onder de rand die vóór de wand stopt (V633) | 67 | 17 |
| `ladetoren-manen` | een ladetoren met 5 halve manen links en 3 rechts | 107 | 27 |
| `ladetoren-lusje-onderin` | de ladetoren van de foto: 5 lades met knoppen, een lade onderin | 101 | 26 |
| `zwenk-naad-lusje` | `modulair-vormzwenk-001@standaard`: een zwenkdoos met een lade aan de naad (V630) | 65 | 17 |
| `sier-scharnier` | de sierkeuzes op een andere basis: een scharnier met blokjes, een gevulde klep en een etiketvak | 44 | 11 |
| `reeks-doos` | een reeks van 8 lades boven elkaar in een gewone doos (LO3) | 68 | 17 |
| `eigen-module` | een eigen module (EG2) | 23 | 6 |

Gemaakt met `tests/h27-export-085.zwaar.test.ts` (`ZWAAR=1 EXPORT085=1 MAP=… KAART=…`, de Engelse met `TAAL=en`), de contactbladen met `scripts/svg-naar-png.cjs` en `scripts/contact-085.cjs`, zoals in 0.9.5. Elke PDF opent, heeft tekst en bevat geen "undefined", "NaN", kale vertaalsleutel of onvervulde "{naam}" (gezocht met `pdftotext`).

- **De oude kaarten (G22).** Ik heb alle 45 oude PDF's opnieuw gemaakt met de code ná het herstel, samen 2346 pagina's: 22 van 0.9.2 (1051 pagina's), 8 van 0.9.3 (426), 7 van 0.9.4 (355) en 8 van 0.9.5 (514). Vergeleken met de vastgelegde PDF's zijn er 44 gelijk in aantal pagina's, tekst (`pdftotext`) en beeld (40 dpi, grijs, 0 pixels verschil). De ene uitzondering is `inzetEigen` p. 8, beeld 5b (702 pixels; de maat 127 staat op een andere plaats): dat is geen wijziging van deze ronde maar het herstel van O-094-16 (V437, 0.9.4 stap I), de bekende uitzondering uit `docs/0.9.5/paginacontrole.md`. Ter controle is `inzetEigen` ook gemaakt met de code van `origin/0.9.5-lades`: die PDF is op alle 33 pagina's gelijk aan die van nu. De oude PDF's staan daarom niet nog eens in `docs/0.9.6/pdf/`. Het is een vergelijking door de computer; geen oude pagina is met het oog bekeken.

## Hersteld in stap H (V638)

Alleen in de ladetoren; een doos met één romp houdt haar namen en teksten (G22).

| Punt | Was | Nu |
|---|---|---|
| **De vellen van "Middendeel buiten" hadden de naam van een ander deel** (ladetoren p. 73–77; Engels: "P19/P20 heten 'Long wall' maar gaan op NB; P23 heet 'Loose base' maar gaat op de achterwand NA"). Het middendeel ligt bij het bekleden op zijn achterwand en gebruikt het recept van een bak. | "Losse bodem" (188 × 132, op de achterwand NA), "Lange wand" (2 × 214 × 92, op de bodem en het dak NB), "Korte wand" (2 × 134 × 75, op de zijwanden NC). | "Achterwand", "Bodem of dak" en "Zijwand"; in het Engels "Back wall", "Base or top" en "Side wall". In de titel van het vel, in het controleblok, in het paneel Papier en in Export. De vorm en de maat van de vellen zijn gelijk. |
| **De vrije lengte van het lipje zonder eenheid** (ladetoren p. 22, "Let op": "vrije lengte lipje 46."). | "… vrije lengte lipje 46." | "… vrije lengte lipje 46 mm." De zin van een doos met één romp is ouder en blijft (G22; zie O-096-96). |

Test: `tests/h27-096-herstel-h.test.ts` (6 tests, waarvan 4 eerst rood; een lichte test, in `npm test`). Teksten (W4; nl en en): nieuw `uitslag.deel.midden.buiten.bodem`, `.wandB` en `.wandC`; gewijzigd `sluiting.regelNaad`. Geen referentie en geen matrixhash is veranderd: de namen van de vellen en de zin van "Let op" zitten niet in de hash van het beeldmodel (de zin staat er als sleutel met waarden in).

De PDF's na het herstel: in `ladetoren`, `ladetoren-en`, `ladetoren-manen` en `ladetoren-lusje-onderin` zijn alleen de vijf pagina's van "Middendeel buiten" en de pagina "Sluiting over de naad" anders dan vóór het herstel (vergeleken met `pdftotext`); de negen andere PDF's zijn in tekst gelijk.

Zelf nagekeken op 100 dpi: vóór het herstel ladetoren p. 7, 22, 73, 77 en 102, zwenkdoos p. 1, 12 en 20; na het herstel ladetoren-en p. 77 en de tekst van ladetoren p. 22 en p. 73–77.

## Besluit bij STOP 3 (akkoord: "Alles akkoord op a", 25 december 2026)

| # | Voorstel |
|---|---|
| V638 | **De vellen van het middendeel heten naar hun plaat, en "mm" bij de vrije lengte van het lipje.** Gebouwd. |

## Open: gezien bij de nieuwe vormen, niet hersteld

Besluit bij STOP 3: deze punten (O-096-84 … O-096-97) gaan naar ronde 0.9.6 (versie 0.9.7), met de andere open punten.

Deze punten komen (ook) door de vormen van deze ronde, maar het herstel verandert een tekening of een naam die oude kaarten delen (G22), of vraagt een keuze.

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| O-096-84 | **Het blad met het linnen van de ladetoren is niet af te lezen.** De vier stroken (130 × 22 en 130 × 20) staan op een rol van 1000 × 50 op schaal 1:5,8: de namen P48–P51 zijn groter dan de stroken en staan over de snijlijnen, de maten 22, 20 en 130 staan door elkaar, en driekwart van de pagina is leeg. Tussen P49 (tot 260) en P50 (vanaf 264) zit 4 mm zonder uitleg. Het controleblok ernaast is wel goed te lezen. Oude dozen hebben langere stroken op een rol van 1000 × 250 of groter; daar valt het niet op. | ladetoren p. 102 (nl en en) | De tekening afbreken na het laatste deel en groter tekenen, of het linnen per strook op een eigen blad. De tekening van een vel is gedeeld met alle oude kaarten (G22): een keuze. |
| O-096-85 | **De namen van de wanden van de zwenkbak zijn omgekeerd aan hun maat.** BZ "Lange wand" is 121 × 40, CZ "Korte wand" is 150 × 40. De zinnen gebruiken de echte lengte: 6c en 14d zeggen "korte wand" en wijzen BZ aan, 6e en 14f "lange wand" met CZ. Dezelfde regel als bij een losse bak die dieper is dan breed (PH-095-12, O-095-10): de letter B heet "lang". Bij twee zwenkbakken naast elkaar is dit bijna altijd zo. | zwenkdoos p. 1, 2, 4, 8, 9, 18 | Met O-095-10: de naam volgt de lengte, voor elke bak tegelijk. Dat verandert de stuklijst van oude kaarten (G22). |
| O-096-86 | **Namen en maten op smalle kartondelen.** Op de stroken van 15 breed van de armen (ZA) en op delen van 22 breed staan de namen over de snijlijnen, over de velrand (ZA8, ZA14, ZA2–ZA4) of tegen elkaar ("ZA13ZA14", "BZ1121", "CZ2150"); een maatlabel dekt de naam af (LV2a, LZ2a, ZA19, ZA1). Elke strook ZA draagt twee keer 85,5 en nooit 15. | zwenkdoos p. 20–25; ladetoren p. 40, 47–51 | Met PH-095-13 en V436: de naam en de maten naast een smal deel. De opmaak van het snijvel is gedeeld (G22). |
| O-096-87 | **De indeling van het grijsbord.** Op vel 2 van de zwenkdoos is rechts een strook van 31 × 124,5 vrij waar ZA23 en ZA24 passen; toch krijgen zij een eigen A5-vel, en de kop noemt als rest alleen 62,5 × 60. De kop "Rest (bruikbaar)" noemt maar één rest. Delen beginnen op 0,5 of 1,5 mm van de velrand (een reepje van 0,5 mm is in grijsbord niet te snijden). Gelijke delen liggen in twee richtingen en het vel heeft geen looprichting. Twee delen per A5 (17 vellen voor de ladetoren). | zwenkdoos p. 20–25; ladetoren p. 44–48, 52–54 | De indeling is oud (`ladekastje` p. 38, 39 en 46 hebben dezelfde stroken van 0,5 mm; PH-095-22). Een eigen ronde voor de indeling, met PH-094-1. |
| O-096-88 | **De detailvakken van een vel.** "13 × 13 schuin" staat twee keer, één keer buiten het kader en één keer over de maat; twee vakken hebben dezelfde kop ("x 202, y 17", "x 202, y 77") met een andere tekening; het detail "x 98,5, y 0" van het vel van een arm is niet te lezen (een lijn door "recht 13"). De schuine snede begint op 14, daar staat geen streepje. | ladetoren p. 55, 64, 73, 74; zwenkdoos p. 26–36 | Met PH-095-14 en PH-092 (detail): het detail uit de echte omtrek tekenen en elk vak een eigen kop geven. |
| O-096-89 | **Gelijke vellen en hun namen.** "Lade buiten 1 – Kruis" (8 ×) en "Ladeplank – Plankpapier" (8 ×) hebben geen volgnummer; het binnenpapier heeft wel "(1)" tot "(4)". De ladetoren heeft 24 pagina's voor 3 tekeningen, de zwenkdoos 8 voor het vel van een arm. De naam "Binnenkruis kruis (1)" heeft het woord dubbel, en in het Engels staat er een Nederlands woord: "Inner cross kruis (1)" (8 pagina's). "Bak buiten – Strook buiten" is de naam van twee verschillende delen (205 en 101 breed, V597). "Bak binnen – Binnenkruis" is een T-vorm; nergens staat dat de voorkant open is. | ladetoren p. 55–98 (nl en en); zwenkdoos p. 29–36 | "kruis (n)" komt uit `kern/bekleding/uitslagen.ts` en staat ook in `docs/0.9.5/pdf/lk-vierkant.pdf` en `lk-niveau-boven.pdf` ("Binnenkruis kruis (1)"). Eén pagina per soort vel met "× n", en het volgnummer in de taal. Verandert oude kaarten (G22). |
| O-096-90 | **Twee getallen voor hetzelfde vel.** De kop zegt "kleinste vel 98 × 165", "298 × 161", "230 × 93" en "112 × 41"; het controleblok zegt 97,5 × 165, 298 × 160,5, 230 × 92,5 en 111,5 × 41. De kop rondt naar boven af op hele mm (H1.1), zonder uitleg. Een blauw getal ("165", "180") staat los bij de vouwlijnen of onder de rand, zonder maatlijn. | ladetoren p. 63, 72, 78, 85–88, 95–98, 101; zwenkdoos p. 29–36 | Oud: `docs/0.9.2/pdf/bak-camera.pdf` (kop 99 × 93, blok 98,5 × 93) en 300 vellen in de 45 oude PDF's. In de kop "ten minste" zetten, of de maat van het blok. |
| O-096-91 | **De stroken linnen heten in de stap anders dan op het vel.** Stap 4 en "Nodig" zeggen "strook C L–NC L" en "B L–NC L, B R–NC R · 22 × 130"; het vel noemt ze P48–P51, "Scharnier – Buitenstrook" en "Binnenstrook". De twee namen komen nergens samen. | ladetoren p. 7, 8 en 102 (nl en en) | De code van het vel in "Nodig" en in de zin. Bij oude kasten is het net zo (K1–K2 tegenover P21 en P22, `docs/0.9.5/paginacontrole.md`). |
| O-096-92 | **Ladetoren, bouwstappen: onduidelijk voor wie de ronde niet kent.** (1) Stap 14 "Romp buiten bekleden": de romp hangt al aan het beklede middendeel; het beeld toont alleen de romp (dat staat in "Let op"), dus niet hoe het papier langs het scharnier gaat. (2) "wand 2" en "vak 1, niveau 1–4" zijn kale tellers. (3) Stap 15: vier sneden in een wand die al gebouwd en bekleed is. (4) Het voeringvel van een lade (108 × 90) komt 7 mm de wand op; in 23a en 28a is de hele binnenwand in de kleur van de voering getekend. (5) "Glad op de bodem" terwijl het vlak de achterwand NA is (stap 5); 8b wisselt van gezichtspunt zonder draaistap. (6) De stroken heten "B L–NC L". (7) "Bovenplaat" is 2 van de 10 platen LG1: dat blijkt pas in stap 18; "(× 10)" in de titel naast "× 2" in het beeld. | ladetoren p. 7, 9, 11, 14, 20–22, 24–26, 29–31, 34–36 | Met O-096-76, O-096-79 en O-096-80 (planken op de mal, kantelen, het vel achter een romp). (4) is O-096-50 en PH-095-17. |
| O-096-93 | **Zwenkdoos, bouwstappen: onduidelijk voor wie de ronde niet kent.** (1) 7a "van het buiteneind" terwijl de zwenkbak dan nog aan twee kanten gelijk is; de maten 70,1 en 98,6 staan los bij twee maatlijnen dicht op elkaar. (2) 11a zegt niet in welke stand de armen staan en niet dat de kop van de splitpen buiten zit. (3) 13g "rusten 5,3 mm op de rand" is juist gerekend maar krom gezegd; de tekening toont de linkerbak los van de rand. (4) 9b: de strook ZA lijkt een hoge holle bak (de omtrek van haar weg naar het vel). (5) Nergens staat welke stroken ZA1–ZA24 bij welk vel P4–P11 horen (een arm is drie stroken). (6) "Droogtijd: 10 minuten onder gewicht" staat in "Nodig", zonder beeld met het klokje bij het bekleden. | zwenkdoos p. 6, 9, 10, 12, 14, 17, 21–36 | Zinnen en beelden van ZN2–ZN4 herzien met een lezer erbij; (4) en (6) zijn het recept van de plaat (oud). |
| O-096-94 | **Voorblad en snijoverzicht.** De doos is op het voorblad grijs getekend, niet bekleed. Onder "Hulpmiddelen:" staat geen hulpmiddel maar "Splitpen 4 × 15, 16 stuks" (O-096-78). Dezelfde plaat heeft twee volgordes van de maat (B 104 × 134 en 134 × 104; AZ 150 × 117 en 117 × 150). De kolom "Loop" heeft alleen streepjes. | ladetoren p. 1, 2, 4, 6, 43, 44; zwenkdoos p. 1, 2, 4, 8, 20 | Oud: het voorblad van `ladekastje` (0.9.5) is ook grijs en heeft dezelfde kop. Met PH-092 (snijoverzicht). |
| O-096-95 | **Engels: vaste woorden.** V en B op de kubus zijn Nederlandse letters; "body", "box" en "tray" door elkaar; hoofdletters wisselen in de titels van stap 17–19; "compartment 1, level 1–4" en "wall 2" als kale tellers. Het Engels van de zinnen leest natuurlijk. | ladetoren-en | Met het voorstel van 0.9.5: één ronde taal voor het Engels, met een lijst van vaste woorden. |

## Gezien, al open of al zo in 0.9.2 tot en met 0.9.5

Achter elk punt staat het nummer waaronder het al open staat, of een plaats in een oude PDF. Geen ervan is hersteld (G22).

| # | Punt | Waar nu | Al zo in |
|---|---|---|---|
| PH-093-3 | Het stapnummer van twee cijfers valt buiten het zwarte vak. | ladetoren p. 16–37; zwenkdoos p. 13–19 | `docs/0.9.3/paginacontrole.md`; al open |
| PH-092 (snijoverzicht) | "AantalDikteVel" ("ThicknessSheet") staat aan elkaar. | p. 2 van elke PDF | 28 van de 29 PDF's van 0.9.2–0.9.4; al open |
| PH-093-6, O-095-28 | "Nodig" geeft één maat voor vellen die verschillen (P19–P23 · 214 × 92; P1, P10, P2 … · 205 × 166). | ladetoren p. 9, 20 | 26 van de 29 oude PDF's; al open |
| PH-095-7, O-094-14 | "Tussenbodem plaatsen" en "Ladeplanken plaatsen" noemen lijm, maar geen beeld of zin zegt waar; ook niet dat de mal er weer uit moet. | ladetoren p. 14, 26 | `ladekastje` p. 10; al open |
| PH-092-8, O-096-33 | De zin noemt een code met volgnummer (NB1, C1, LV1a), het beeld zonder; "lijm de zijranden" waar de onderrand bedoeld is. | bijna elke bouwstap | elke oude handleiding; al open |
| O-095-14 | "Op de merktekens" zonder dat er staat waar je merktekens zet. | ladetoren p. 9–25 | 26 tot 28 oude PDF's; al open |
| PH-095-2, -15, O-096-51 | De knop staat niet bij "Nodig" en er staat niet hoe hij vast gaat; 12,3 mm is niet af te tekenen. | ladetoren p. 18, 30, 35 | `bak-camera` p. 12; al open |
| O-096-78 | Pen, lipje en band staan onder "Hulpmiddelen"; de legenda toont "na drogen snijden" terwijl er geen rode lijn op het vel staat; kop "Papier en linnen" zonder linnen. | ladetoren p. 22, 55–101; zwenkdoos p. 26–39 | al open (stap G) |
| O-096-79, O-096-80 | Het middendeel kantelt terwijl de rompen eraan vastzitten (5a). | ladetoren p. 9 | al open (stap G) |
| PH-095-8 | "Knip de hoeken af" komt na het insmeren en plakken (9c, met het teken van het mes). | zwenkdoos p. 12 | de frontplaat van 0.9.5; al open |
| V276, F-2 | "Vouw de lange wand omhoog tegen de bak": het papier gaat tegen de wand. | zwenkdoos p. 6, 9 | 9 oude ontwerpen; al open |
| PH-092-7 | De code op een vouwlijn of in het teken voor de looprichting; een vel zonder maat of looprichting in de tekening. | de vellen papier | bijna elk oud vel; al open |
| O-096-36 | De regel "… is één snee" loopt bij veel gelijke delen lang door. | zwenkdoos p. 20–24 | al open (stap E) |

## Kleine punten (O-096-96)

Niet hersteld. Ik heb ze niet elk op de pagina nagemeten.

| Pagina | Punt | Hoort bij |
|---|---|---|
| ladetoren p. 8 | De loep toont 10 + 1,2 + 10 bij een strook van 22; het label "NC L" ligt over de strook. | deze ronde |
| ladetoren p. 19, 31, 36 | Een losse "1" zonder rondje en zonder "2". | O-095-9 |
| ladetoren p. 21 | 14k is grijs na blauw. | PH-095-17 |
| ladetoren p. 22 | Veel labels en een loep over de tekening; er is geen eigen stap voor de pen aan het lipje. | deze ronde; met O-096-78 |
| ladetoren p. 26 | 19b: de planken gaan door de wand, zonder het teken "doorzichtig". | PH-095-17 |
| ladetoren p. 36 | Het label LV1 ligt dwars over lade 2. | deze ronde |
| ladetoren p. 52–54 | De maten 94 en 76 staan dubbel op de gedeelde snee. | oud (snijvel) |
| ladetoren p. 57, 66, 75–77, 100 | Een effen rechthoek zonder maat in de tekening; de losse bodem op schaal 1,7:1 (vergroot). | PH-092 (vel) |
| ladetoren p. 79, 89 | De hoge beelden en de snijplanpagina's hebben veel wit. | oud |
| zwenkdoos p. 2, 4, 8, 10 | Het teken "× n" ontbreekt in de beelden van stap 5, 8 en 10; 4c zegt "alle 8" met "× 2". | deze ronde en O-096-49 |
| zwenkdoos p. 3 | Een zwevend oog-teken en tekst tot in de voetzone. | de legenda, oud |
| zwenkdoos p. 11, 14, 16, 17 | Veel kruisende verwijslijnen naar "ZA"; "doorsnede" valt over zijn kader. | deze ronde (V624) |
| zwenkdoos p. 20 | De rest van 31 × 64,5 staat niet in de kop. | O-096-87 |
| zwenkdoos p. 25 | De streepjes 201, 204 en 209,5 en 284 en 286 staan dicht op elkaar. | oud (snijvel) |
| zwenkdoos p. 38, 39 | De hoogte van de lip staat niet in de tekening; het document eindigt zonder slot na P14. | oud |
| elke doos met één romp | "Let op" bij een sluiting zegt "vrije lengte lipje 46." zonder mm (`sluiting.regel`); in de ladetoren hersteld (V638). | oud (G22) |

Voorstel: samen bekijken in de ronde voor oude recepten (0.9.6, versie 0.9.7).

## Buiten de pagina's (O-096-97)

- De titel en de voettekst van `toren-klep-wand.pdf` en `zwenk-naad-lusje.pdf` zijn de id van de matrix ("modulair-vormklep-001", "modulair-vormzwenk-001"): zo heet het ontwerp in de test. Drie andere heten "Lege basisdoos" en twee "Ladetoren". Niet aangepast.
- `pdfinfo`, `pdftotext` en `pdftoppm` (Poppler) melden bij elke pagina "Unknown character collection 'Adobe-Identity-H'". Dat is niet nieuw (`docs/0.9.5/pdf/ladekastje.pdf` geeft dezelfde melding); de tekst komt er goed uit en de letters zijn Libron.
- De contactbladen zijn uit de SVG's gemaakt met Chromium en tonen een schreefloze reserveletter in plaats van Libron (zoals in 0.9.5). De PDF's hebben Libron.
- "Zwenkdoos met splitpen 8" heeft geen PDF gekregen (acht extra ontwerpen gekozen uit negen).
- `docs/0.9.5/paginacontrole.md` noemt `lk-niveau-boven` als `modulair-lade-008@standaard`; de export maakt `modulair-lade-008@klein`, en die PDF is gelijk aan de vastgelegde. De tekst van dat document klopt dus niet. Niet aangepast (een bestand van een vorige ronde).

## De Engelse PDF

`ladetoren-en.pdf` heeft 102 pagina's. De nieuwe teksten van deze ronde staan er in het Engels ("Drawer tower", "Middle part", "left body", "Closure over the seam", "Top plate paper"). Een grove zoekopdracht naar Nederlandse woorden (de, het, een, karton, lijm, snijd, vouw, bekleed) vond niets; de agent vond wel "Inner cross kruis (1)" op acht pagina's (O-096-89, al zo in 0.9.5). De namen van de vellen van het middendeel zijn hersteld (V638). Verder: O-096-95.

## Wat ik zelf heb nagekeken, en wat niet

- Elk punt van de vijf verslagen heeft hierboven een oordeel: hersteld (2), open met een nieuw nummer, al open, of klein.
- Met het oog bekeken op 100 dpi: de pagina's bij "Hersteld", en `docs/0.9.5/pdf/ladekastje.pdf` p. 1 (het grijze voorblad). De andere punten met "al zo in" zijn gezocht in de tekst van de 45 oude PDF's (`pdftotext`) of herleid tot een recept of een tekst die deze ronde niet veranderde (`uitslag.deel.*`, `sluiting.regel`, `kruis (n)`).
- Niet gedaan: ik heb niet elke pagina van de twee kaarten zelf met het oog bekeken; dat deden de vijf agenten. De acht extra ontwerpen en de kaarten Toren en Sierdoos zijn niet pagina voor pagina bekeken (alleen de controle met `pdftotext` en twee contactbladen). Na het herstel is er geen nieuwe lezing door een agent geweest.
