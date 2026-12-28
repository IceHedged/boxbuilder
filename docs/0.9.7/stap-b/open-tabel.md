# Tabel "Open" voor ronde 0.9.7 (uit stap B)

25 december 2026. Gemaakt uit `docs/0.9.7/stap-b/open-punten-096.md` (hierna O96) en `docs/0.9.7/stap-b/open-punten-ouder.md` (hierna OU), met de regels van de hoofdsessie voor STOP 1. Bestemd voor `docs/status/0.9.7-omzetten.md`. Alleen gelezen: geen test, geen meting, geen build (SD3). De groepen zijn voorstellen voor STOP 1, geen besluiten.

**Afkortingen.** S:n = `docs/status/0.9.6-vormen.md`, regel n. S4 = `docs/status/0.9.4-vrije-vorm.md`. S5 = `docs/status/0.9.5-lades.md`. PC = `docs/0.9.6/paginacontrole.md`. BL = `docs/0.9.6/blinde-lezer.md`. PC5 en BL5 = dezelfde bestanden in `docs/0.9.5/`. RD = het regeldocument. plan = het plan 0.9.7. "uitgevallen" = stond in de tabel van 0.9.4 en niet meer in die van 0.9.5 en 0.9.6.

**Groepen.** M = moet (stap C1). T = als er tijd is, per mechanisme. L = later. De kolom "Verandert" zegt of het herstel een maat of de stuklijst van een bestaand ontwerp verandert: ja, nee, of "naam" (alleen een naam).

## Open

| Nr | Punt | Groep | Mechanisme of stap | Verandert maat of stuklijst van een bestaand ontwerp | Staat |
|---|---|---|---|---|---|
| V276 | Het buitenvel in "bak buiten bekleden" vouwt scheef als een korte wand ontbreekt (9 ontwerpen in `BEKEND_090`). | M | C1; samen met O-096-35 | ja: het vel wordt een strook om drie wanden, zoals V605 (in een romp 676 × 94 in plaats van 803 × 94, RD:3900); niet nagemeten per ontwerp | open (S:265); V605 liet oude dozen hun vel houden |
| F-2 (met O-1) | De zin "Vouw de lange wand omhoog tegen de bak en wrijf aan (vel P1)" past niet bij een strook om staande hoeken. | M | C1; de zin van het recept van V276 | nee | open (S:265; PC:94) |
| O-092-4 (a) | mat-007: bij een lade van 4 dik met een halve maan legt de vouw het vel t/2 voorbij de hoek (`BEKEND_092`, 12 × BC3). | M | C1; de vouw bij dik karton | nee (beeld); niet nagemeten of het vel bij 4 mm klopt | open (S:266) |
| O-092-4 (b) | mat-034: in "klaar, open" schuift de lade in de wand van het losse deksel naast de doos (`BEKEND_092`, 1 × BC3). | M | C1; de stand in "klaar, open", met O-095-7 | nee | open (S:266) |
| O-091-1 | De maten x, y, l en b botsen in het snijbeeld van de inzet (`BEKEND_091`, 2 ontwerpen, BC39). | M | C1; de plaats van maten (zoals T1) | nee | bekend, herstel later; uitgevallen (S4:466) |
| O-095-7 | Een los deksel ligt bij "klaar, open" in de baan van een lade rechts, in oude ontwerpen. | M | C1; de stand in "klaar, open" (V486 uitbreiden) | nee | open (S:270) |
| O-096-52, O-095-27 | Is de voorwand helemaal open, dan bekleedt geen vel de voorrand van bodem A (2 hoog). | M | C1; papier rond een opening | ja: een omslag aan het bodemvel of een vel erbij | open; antwoord 8a (S:326; BL5:272) |
| PH-095-3 | De overlap van 5 van de strook steekt 3 mm in de opening, waar geen karton is. | M | C1; papier rond een opening | ja: het vel; bij "naad verleggen" alleen de plaats van de inkepingen (groep-m-papier.md:259) | open; naar 0.9.7 (S:273; PC5:75) |
| PH-095-4 | Het bodemvel ligt bij een volle opening met een strook erboven niet 1 binnen de rand. | M | C1; papier rond een opening (V508) | ja: het bodemvel wordt t korter | open (PC5:76) |
| PH-095-6 | De zijomslag van 15 is breder dan de stijl van 8 of 10 naast de opening. | M | C1; papier rond een opening (BK1) | ja: de omtrek van het vel; de maat niet (groep-m-papier.md:261) | open (PC5:78) |
| PH-095-5 | De flap van 8 van een steun staat in de open ladeopening, in de weg van de lade. | M | C1; papier rond een opening | ja bij "flap weglaten": de vorm van het vel van de steun | open (PC5:77); voorstel M, vraag bij STOP 1 (het plan: T) |
| O-096-38, PH-095-18 | De lussen van een losse bak gaan in "Deksel passen" en "Klaar" recht door het dichte deksel. | M | C1; `lusPlat` naar de kern (HZ4) | nee | open; antwoord 10a (S:312; PC5:104) |
| V37, B-5 | De lussen liggen in het beeld "dicht" niet plat (V37, zelfde herstel als O-096-38); de lijm onder de lus is niet als arcering te zien (B-5). | M | C1; HZ4 | nee | bewaard; uitgevallen (S4:473); herstellen of sluiten met een reden (HZ4) |
| O-096-4 | Een reeks lades die niet op niveau 1 begint, botst: de bovenplaat ligt in de opening. | M | C1; weigering met een reden | nee bij weigeren; onbekend bij "de bouw herstellen" | open (S:278); niet bevestigd dat het nog botst; voorstel M |
| O-096-23 | `modules.json` lezen en schrijven is nooit in de .msi getest. | M | geen code: test in de .msi door de gebruiker (plan 8.2) | nee | na te kijken (S:297; plan:204) |
| O-096-31 | De uitslag van het buitenvel van een bak met een opening over een hele wand houdt een driehoekje snijafval. | M | C1; de uitslag bij een wand die opening is | ja: de omtrek van het vel; de maat niet (groep-m-papier.md:262, niet nagegaan) | open; antwoord 8a (S:305) |
| O-096-32 | De oude Bakkentoren zegt "Lijm bak 2 in helft B" in de stap "Schotten in bak 2 plaatsen". | M | C1; zin; vervalt mogelijk door het omzetten (OZ1) | nee | open; antwoord 8a (S:306) |
| O-096-35 | Een oude modulaire doos met één lade over een hele zijwand: de strook vouwt schuin en het vel heeft een baan over de open kant. | M | C1; samen met V276 | ja: het vel wordt een strook om drie wanden (V605, RD:3900) | open; antwoord 8a (S:309) |
| O-096-44 | De snede voor een lus en een lusje staat in zin en beeld als 6; de regel zegt lusbreedte + 1 = 7. | M | C1; de maat van de snede in zin en beeld | ja: een maat in de handleiding (6 → 7); geen kartondeel, het band blijft 6 | open; antwoord 9a (S:318; RD:1315, RD:1918) |
| O-096-45 | In oude dozen met een deurtje of klep staat de strook linnen zichtbaar boven het papier. | M | C1; linnen onder het papier (V618) | nee | open; antwoord 8a (S:319) |
| O-096-46 | De oude Bakkentoren met dak: het binnenvel van DD ligt met de lijmkant van het karton af. | M | C1; beeld; vervalt mogelijk door het omzetten | nee | open; antwoord 8a (S:320) |
| O-096-48 | De uitleg van een stap staat in de app, maar bij geen enkele doos in de PDF. | M | C1; de uitleg in de PDF | nee; mogelijk meer pagina's | open; antwoord 8a (S:322) |
| O-096-49 | Het teken "× n" ontbreekt bij "papier in de boog insnijden" en "flappen omvouwen". | M | C1; het teken "× n" (zoals T12) | nee | open; antwoord 8a (S:323) |
| O-096-50 | Bij elke lage lade met een lusje gaat het binnenpapier maar 7 mm tegen de wand op en dekt het de lijmeinden niet. | M | C1; het binnenvel van een lage lade | ja: de maat van het binnenvel (11 langer aan één kant, groep-m-papier.md:265) | open; antwoord 8a (S:324) |
| O-096-51 | "Nodig" van de stap met het lusje noemt het lusje en het mes niet. | M | C1; "Nodig" (zoals T4); de snede met O-096-44 | nee | open; antwoord 8a (S:325) |
| O-096-53 | Een gewone doos met een lade met een halve maan: vel P4 ligt een kwart gedraaid en P5 valt niet op zijn doel. | M | C1; beeld van "lade buiten bekleden" met een boog | nee | ladetoren hersteld, gewone doos open; antwoord 8a (S:327) |
| O-096-55 | De middenklep (D7): 3 mm karton blijft kaal op de achterwand B1. | M | C1; het binnenvel over het linnen (V625) | ja: het binnenvel van D7 (294 × 184 → 294 × 195, afgeleid; groep-m-papier.md:268) | open; antwoord 8a (S:329) |
| O-096-56 | Bij een lade met een halve maan zijn de randen van het front in 3D en "Klaar" grijs. | M | C1; de kleur van een bekleed vlak | nee | open; antwoord 8a (S:330) |
| O-096-70 | De scharniersteun van een smalle klep (minder dan 50 breed) staat in het beeld op haar rand (8 × BC31). | M | C1; beeld van "klep plaatsen" | nee | open (S:344) |
| O-096-71 | In een gewone doos kunnen twee dekken op dezelfde hoogte komen (INV1); het gereedschap staat het toe. | M | C1; een botsing in de bouw | nee bij een weigering; ja als de bouw wordt hersteld | open (S:345) |
| O-096-72 | Het vel van een arm van de zwenkdoos is op 8,5 van de hoek geknipt; N10 zegt 9,5. | M | C1; de hoekmarge van een vel | ja als N10 wordt gevolgd (8,5 → 9,5); nee als ZN2 de uitzondering noemt; geen bestand van vóór 0.9.6 | open; een regel (S:346) |
| O-096-85, O-095-10, PH-095-12 | De namen "Lange wand" en "Korte wand" van een bak zijn omgekeerd aan hun maat. | M | C1; de naam volgt de lengte, voor elke bak | naam (alleen de naam in de stuklijst) | open (S:359; BL5:94; PC5:98); voorstel M, vraag: alleen de naam verandert |
| O-097-1 (nieuw) | `BEKEND_094`: in 14 oude ontwerpen dekt de geest de wand af in een vouwbeeld (38 × BC2c); de lijst moet leeg voor HZ5n. | M | C1; de camera met zicht (`kiesZicht`, V406) | nee (beelden); als algemene regel wel veel matrixhashes: 1144 van 1476, stand 0.9.4 (RD:3554) | nooit in een tabel "Open" (S4:95; OU:31) |
| O-097-2 (nieuw) | De binnenbodem van de Kraagdoos staat als blok in 3D, maar niet in de stuklijst (INV3, alle 3 maten). | M | C1; een regel in de stuklijst | ja: de stuklijst van de Kraagdoos krijgt een regel erbij | nieuw; alleen met akkoord (herzien-per-kaart.md:240-256) |
| O-097-3 (nieuw) | Chitsu, maat klein en groot: de blokken P1 en P3 steken 0,1 in S2 (2 × INV1 en 4 × BC3 per maat). | M | C1; de blokken de exacte maat geven | nee: de stuklijst en de buitenmaat niet; de blokken 0,1 mm | nieuw (herzien-per-kaart.md:258-266); de tweede INV1 is niet gemeten |
| O-094-17 (PH-094-4) | De labels PG1, PV1 en P11 staan onder elkaar en PG1 staat op de pijl. | T | T1 plaats van een getal, label of verwijslijn | nee | open (S4:528) |
| O-094-18 | De pijl van het vel loopt over het label "P11" en een verwijslijn eindigt bij het verkeerde label. | T | T1 plaats van een getal, label of verwijslijn | nee | open (S4:529) |
| O-095-9, O-096-96 b | Een los cijfer 1 zonder cirkel is het vaknummer en leest als een volgorde. | T | T1 plaats van een getal, label of verwijslijn | nee | open (BL5:93; PC:105) |
| O-095-11 | De lussen van een losse bak zijn grijs en hebben geen code. | T | T1 plaats van een getal, label of verwijslijn | nee | open (BL5:95) |
| O-095-13 | Lange aanwijslijnen kruisen het beeld en elkaar. | T | T1 plaats van een getal, label of verwijslijn | nee | open (BL5:97) |
| O-095-25 | De maat van de voet (54) loopt naast de zwevende plaat. | T | T1 plaats van een getal, label of verwijslijn | nee | open (BL5:270) |
| O-096-82 | Een getal staat tot 14 mm van zijn maatlijn, zonder verwijslijn. | T | T1 plaats van een getal, label of verwijslijn | nee | open (S:356) |
| O-096-96 a | Ladetoren p. 8: de loep toont 10 + 1,2 + 10 bij een strook van 22 en het label "NC L" ligt over de strook. | T | T1 plaats van een getal, label of verwijslijn | nee | open (PC:104) |
| O-096-96 d | Ladetoren p. 22: veel labels en een loep over de tekening; geen eigen stap voor de pen aan het lipje. | T | T1 plaats van een getal, label of verwijslijn (de stap: T9) | nee | open (PC:107) |
| O-096-96 f | Ladetoren p. 36: het label LV1 ligt dwars over lade 2. | T | T1 plaats van een getal, label of verwijslijn | nee | open (PC:109) |
| O-096-96 l | Zwenkdoos p. 11, 14, 16, 17: kruisende verwijslijnen naar "ZA" en "doorsnede" over zijn kader. | T | T1 plaats van een getal, label of verwijslijn | nee | open (PC:115) |
| PH-9 (R3) | Een label of verwijslijn staat op een pijl, door een contour of door een andere lijn. | T | T1 plaats van een getal, label of verwijslijn | nee | open; uitgevallen (S4:463) |
| PH-092-9 | Pijlen en verwijslijnen lopen door labels. | T | T1 plaats van een getal, label of verwijslijn | nee | open; uitgevallen (docs/0.9.2/paginacontrole.md; OU:91) |
| O-095-28, PH-093-6 | "Nodig" geeft één maat voor vellen die verschillen. | T | T4 "Nodig" | nee | open (BL5:273; S4:508; PC:86) |
| PH-095-2 | Mes, schaar, knop, lussen en lusje ontbreken bij "Nodig". | T | T4 "Nodig" | nee | open (PC5:97) |
| O-096-78 | Onderdelen staan onder "Hulpmiddelen"; "Gaten aftekenen en prikken" heeft geen delen; de legenda toont lijnen die niet voorkomen. | T | T4 "Nodig" (met een deel T3 en T2) | nee | open (S:352) |
| O-096-91 | De stroken linnen heten in de stap anders dan op het vel. | T | T4 "Nodig" | nee | open (S:365; PC:72) |
| O-9, PH-13 (R7) | Het silhouet in "Nodig" heeft niet de echte vorm; "Nodig" noemt vellen die de stap niet gebruikt. | T | T4 "Nodig" | nee | open; uitgevallen (S4:464) |
| PH-092-10 | "Nodig": de schaal van de silhouetten, WU1 als rechthoek, lelijke regelafbreking. | T | T4 "Nodig" | nee | open; uitgevallen (OU:92) |
| F7 (rest): PH-6, PH-7, O-6 | Pen en lus: "Nodig" zonder band, pen en lipje; "45, 159 mm" staat in geen beeld; lipje 24 tegen 49 × 8. | T | T4 "Nodig" (de zin: T8) | nee | later; uitgevallen (S4:461) |
| O-094-17 (PH-094-7) | "PG1" raakt een maatlijn op het vel. | T | T2 namen en maten op het snijvel | nee | open (S4:528) |
| PH-095-13 | De maten van een halve maan liggen op het snijvel over de code en over elkaar. | T | T2 namen en maten op het snijvel | nee | open (PC5:99) |
| O-096-84 | Het blad met het linnen van de ladetoren is niet af te lezen. | T | T2 namen en maten op het snijvel | nee | open; een keuze (S:358; PC:65) |
| O-096-86 | Namen en maten op smalle kartondelen staan niet goed. | T | T2 namen en maten op het snijvel | nee | open (S:360; PC:67) |
| O-096-96 g | Ladetoren p. 52–54: de maten 94 en 76 staan dubbel op de gedeelde snee. | T | T2 namen en maten op het snijvel | nee | open (PC:110) |
| O-096-96 n | Zwenkdoos p. 25: streepjes staan dicht op elkaar op het snijvel. | T | T2 namen en maten op het snijvel | nee | open (PC:117) |
| O-092-9, O-093-3 | De maten van een uitsparing liggen over de snijmaten ("125,5" over "125,5"). | T | T2 namen en maten op het snijvel | nee | open; uitgevallen (S4:489, S4:494) |
| O-093-16 (b) | Een naam staat over een snijlijn of de velrand ("ST3a", "ST3b"). | T | T2 namen en maten op het snijvel | nee | open; uitgevallen (S4:507) |
| PH-5 (R6) | Kruisende verwijslijnen op het linnenvel; een maat buiten het vel met een lijn door de velrand. | T | T2 namen en maten op het snijvel | nee | open; uitgevallen (S4:471) |
| PH-095-21 | Een interne naam staat op twee vellen: "steunen.bak.1.1 – Schotpapier ST1a". | T | T6 namen van delen en vellen | naam (de titel van een vel) | open (PC5:86) |
| O-096-33, PH-092-8, PH-8 | Een zin noemt een code met volgnummer ("CT1a en CT1b", B1, SK1), het beeld toont de code zonder. | T | T6 namen van delen en vellen | nee | open (S:307; PC:88); PH-8 en PH-092-8 uitgevallen |
| PH-092-13 | Het lusje is als een plaatje karton getekend; de titel "Schotpapier ST1a" staat bij een steun. | T | T6 namen van delen en vellen | nee (alleen de titel) | open; uitgevallen (docs/0.9.2/paginacontrole.md:63) |
| PH-093-4 | "SK.1" en "SK.2" in de titel van het vel van de schotten; twee schotten van verschillende maat heten beide "SK". | T | T6 namen van delen en vellen | naam | open; uitgevallen (S4:508) |
| PH-093-5 | "Schotpapier" staat ook bij een steun, de aanslag en de scharniersteun; het linnen van het deurtje staat onder "Binnenpapier". | T | T6 namen van delen en vellen | naam; onbekend als het linnen naar een andere soort gaat | open; uitgevallen (S4:508) |
| PH-095-8 | De hoeken staan op het vel van de frontplaat als snijlijn; het beeld knipt ze na het plakken. | T | T5 detailvakken en de tekening van een vel | nee (een lijn op het vel) | open; een keuze (PC5:80; PC:93) |
| PH-095-14 | In het detail van een driehoek staat het punt niet onder de top. | T | T5 detailvakken en de tekening van een vel | nee | open (PC5:100) |
| O-096-36 | De regel "… is één snee" loopt door tot de paginarand. | T | T5 detailvakken en de tekening van een vel | nee | open (S:310) |
| O-096-88 | De detailvakken van een vel zijn niet goed te lezen. | T | T5 detailvakken en de tekening van een vel | nee | open (S:362; PC:69) |
| O-096-90 | Twee getallen voor hetzelfde vel: de kop rondt naar boven af, het controleblok niet. | T | T5 detailvakken en de tekening van een vel | nee (de maat zelf blijft) | open; een keuze (S:364; PC:71) |
| O-096-96 h | p. 57, 66, 75–77, 100: een effen rechthoek zonder maat; de losse bodem vergroot op 1,7:1. | T | T5 detailvakken en de tekening van een vel | nee | open (PC:111) |
| O-096-96 i | p. 79, 89: veel wit op hoge beelden en snijplanpagina's. | T | T5 detailvakken en de tekening van een vel | nee | open (PC:112) |
| O-096-96 o | Zwenkdoos p. 38, 39: de hoogte van de lip staat niet in de tekening; geen slot na P14. | T | T5 detailvakken en de tekening van een vel | nee | open (PC:118) |
| PH-092-7, -12 | De code van een papierdeel staat op een vouwlijn; "8" leest als "∞"; "na drogen snijden" valt samen met een vouwlijn. | T | T5 detailvakken en de tekening van een vel | nee | open; uitgevallen (docs/0.9.2/paginacontrole.md:57, :62; PC:95) |
| "PH-092 (vel)" (geen nummer) | Een eenvoudig vel papier staat zonder maten in de tekening; een gat in een binnenvel zonder maat. | T | T5 detailvakken en de tekening van een vel | nee | later; nooit een eigen nummer (docs/0.9.4/paginacontrole.md:69) |
| "PH-092 (detail)" (geen nummer) | De tekst "recht 1" in een detailvakje wordt door een lijn geraakt; tekst door het kader. | T | T5 detailvakken en de tekening van een vel | nee | later (docs/0.9.4/paginacontrole.md:70) |
| 4 rijen zonder nummer van PC5:113–116 | 25,05 en 407,4 op het linnen; "Schaal 1:x" over de kaderlijn; "× 2" ontbreekt bij de halve maan; "Leg vel P17 op TB1" terwijl het van onder komt. | T | T5 detailvakken en de tekening van een vel (ook T1, T12 en T8) | nee | open (PC5:113-116); het deel 25,05 gaat met O-094-19 (L) |
| O-095-14 | Het teken "meet na" staat zonder maat in het beeld, bij de oude lades. | T | T3 legenda en tekens | nee | open; bij de frontplaat hersteld (BL5:98) |
| O-095-17 | Er zijn meer pijlen dan nummers; de lezer kent de regel niet. | T | T3 legenda en tekens | nee | open (BL5:158); een regel in de legenda vraagt akkoord (W17) |
| O-095-18 | De zigzaglijn staat niet in de legenda. | T | T3 legenda en tekens | nee | open (BL5:159); W17 |
| O-095-24 | "Schaal 1:5" staat niet in de legenda. | T | T3 legenda en tekens | nee | open (BL5:269); W17 |
| O-096-79 | Het middendeel kantelen: de draaipijl van 90° toont as en kant niet. | T | T3 legenda en tekens | nee | open (S:353); een nieuw teken vraagt akkoord (W17) |
| O-096-96 k | Zwenkdoos p. 3: een zwevend oog-teken en tekst tot in de voetzone. | T | T3 legenda en tekens | nee | open (PC:114) |
| PH-3, PH-4, PH-14, PH-15 (rest) | "stip" raakt zijn lijn in de loep; de legenda springt in; afbreekteken en grijze labels staan niet in de legenda. | T | T3 legenda en tekens | nee | open; nooit in een tabel overgenomen (docs/status/0.9.0-beeldtaal.md:900, :903); PH-14 gaat mee met PH-093-4 en O-096-90 |
| PH-092-2 | Kraftpapier staat in de stuklijst zonder het deel waarvoor het is; de bruine kleur staat niet in de legenda. | T | T3 legenda en tekens | nee (de naam van een regel, de maat niet) | open; uitgevallen (S4:490); W17 |
| PH-092-11 | Niet in de legenda: het bruine kader van een detailvak, het breekteken, de rode streeplijn, de blauwe maatlijn. | T | T3 legenda en tekens | nee | open; uitgevallen (S4:490); W17 |
| blinde lezer 0.9.3, nr. 3, 4, 5 (geen nummer) | Oranje streepjes zijn soms snijlijn en soms plaatslijn; een dunne oranje lijn staat niet in de legenda; een klaar-beeld zegt niet wat je moet doen. | T | T3 legenda en tekens | nee | niet hersteld; nooit in een tabel (docs/0.9.3/blinde-lezer.md:93-95); nr. 5 is mogelijk geen fout |
| "PH-092 (kubus)" en de rij "–" van 0.9.4 (geen nummer) | V en B op de kubus zijn half doorzichtig; "zet hem" bij twee delen; "Schaal 1:10" naast een eigen schaal per beeld. | T | T3 legenda en tekens (de zin: T8) | nee | later; nooit een eigen nummer (docs/0.9.4/paginacontrole.md:73, :74) |
| O-095-23 | Bij de omslagen onder de bodem is de bodem niet te zien. | T | T7 "doorzichtig" en grijs | nee | open (BL5:268) |
| PH-095-17 | Zes tot acht wanden zijn grijs bij binnen bekleden; de blauwe rand verdwijnt. | T | T7 "doorzichtig" en grijs | nee | open (PC5:103) |
| PH-095-20 | Het vel van de kast is weg uit de spleten. | T | T7 "doorzichtig" en grijs | nee | open (PC5:106) |
| O-096-96 c | Ladetoren p. 21: 14k is grijs na blauw. | T | T7 "doorzichtig" en grijs | nee | open (PC:106) |
| O-096-96 e | Ladetoren p. 26: de planken gaan door de wand, zonder het teken "doorzichtig". | T | T7 "doorzichtig" en grijs | nee | open (PC:108) |
| O-096-96 j | Zwenkdoos: "× n" ontbreekt in stap 5, 8 en 10; 4c zegt "alle 8" met "× 2". | T | T12 het teken "× n" | nee | open (PC:113) |
| O-095-6 (a) | De hoekzin van de LF van de Ladekast en D2 zegt 3,5; het vel heeft t·√2 ≈ 2,8. | T | T8 zinnen van oude recepten | nee (een getal in een zin) | open (S5:420); het rapport van de oudere punten stelt M voor (OU:138) |
| O-095-6 (b) | De uitleg van de middendriehoeken klopt niet bij elk ander onderdeel van soort plaat. | T | T8 zinnen van oude recepten | nee | open (S5:420) |
| O-095-6 (c) | `huitleg.skelet.lade` noemt de gleuf ook bij een knop. | T | T8 zinnen van oude recepten | nee | open (S5:420) |
| O-095-15 | De oude lades houden de snede zonder hoogte in de zin. | T | T8 zinnen van oude recepten | nee | open (BL5:161) |
| O-095-16, PH-095-10 | "Laat drogen onder gewicht" staat bij een front dat rechtop staat. | T | T8 zinnen van oude recepten | nee | open; een keuze (BL5:113; PC5:82) |
| O-095-19 | Hoe ver het lusje naar binnen gaat, staat niet in het beeld. | T | T8 zinnen van oude recepten | nee | open (BL5:160) |
| PH-095-11 | Bij een laag bakje heet de laatste ronde "Vouw de lange zijden om". | T | T8 zinnen van oude recepten | nee | open (PC5:83) |
| PH-095-15 | "Zet de knop vast" zegt niet hoe. | T | T8 zinnen van oude recepten | nee | open (PC5:101) |
| O-096-93 | De bouwstappen van de zwenkdoos zijn op zes punten onduidelijk voor wie de ronde niet kent. | T | T8 zinnen van oude recepten (ook T9) | nee | open (PC:74) |
| O-096-96 p | Elke doos met één romp: "vrije lengte lipje 46." staat zonder mm. | T | T8 zinnen van oude recepten | nee | open (`src/i18n/nl.json:292`) |
| O-091-2 (nr. 1, 2, 3, 7, 9, 12, 14) | Zeven bevindingen van de blinde lezers van 0.9.1 over zinnen en "Nodig" van bestaande recepten. | T | T8 zinnen van oude recepten (nr. 1 en 2: T4; nr. 9 met O-096-94: T11) | nee | later; uitgevallen (S4:467; docs/0.9.1/blinde-lezer.md:56-69) |
| O-094-14 | Steunen: de oranje omtrek van de hele wand leest als lijm op de buitenkant. | T | T9 beelden van oude recepten | nee | open (S4:525; BL5:99) |
| O-095-12 | De hoogte van een legplank (oude kaarten) staat niet in het beeld. | T | T9 beelden van oude recepten | nee | open; bij de ladeplank hersteld (BL5:96) |
| O-095-21 | Bij een frontplaat rechts ligt de wachtende plaat verborgen achter de doos. | T | T9 beelden van oude recepten | nee | open (BL5:164) |
| O-095-22 | `modulair-lade-032@klein` houdt het oude recept: de vierde wand in "Vouw alle omslagen" en losse hoekjes. | T | T9 beelden van oude recepten | onbekend | open (BL5:165); wordt M als het vel anders moet (OU:152) |
| O-095-26 | Oude ontwerpen met een lade links of achter: het binnenpapier van de strook boven de opening ligt in de beelden op de buitenkant. | T | T9 beelden van oude recepten | nee (alleen het beeld, volgens de bron) | open (BL5:271) |
| PH-095-1 | Het vel van een losse bak met een duimuitsparing ligt in een oud ontwerp ondersteboven of schuin. | T | T9 beelden van oude recepten | nee | open (PC5:96) |
| PH-095-7 | De lijm bij "ladeplank plaatsen" is niet in beeld. | T | T9 beelden van oude recepten | nee | open (PC5:79) |
| PH-095-16 | De lijm op de flappen van schotten en steunen heeft geen zin of beeld. | T | T9 beelden van oude recepten | nee | open (PC5:102) |
| PH-095-19 | De bak zweeft boven het bodemvel bij het insnijden van de boog. | T | T9 beelden van oude recepten | nee | open (PC5:105) |
| PH-095-22 (17 kleine punten) | De kleine punten van PC5:120–140, per kaart mee te nemen in C2. | T | T9 beelden van oude recepten (ook T8 en T5) | nee, behalve "stroken van 0,5 mm": dat is O-096-87 (L) | open; niet elk nagemeten |
| O-096-73 | "Druk de scharniersteun tegen de wand": de steun is niet te onderscheiden. | T | T9 beelden van oude recepten | nee | open (S:347; BL:121) |
| O-096-74 | De beelden van de bakkentoren in de toren en de toren met dak zijn op zes punten niet goed te lezen. | T | T9 beelden van oude recepten | nee | open (S:348; BL:122) |
| O-096-75 | De strook om een losse romp en de frontplaat passen zijn niet goed te lezen. | T | T9 beelden van oude recepten | nee | open (S:349) |
| O-096-76 | Bij "ladeplanken op de mal" zijn de pijl, één code op meer platen en het aantal mallen niet duidelijk. | T | T9 beelden van oude recepten | nee | open (S:350) |
| O-096-80 | Het vel op een korte wand NC: de romp staat ervoor. | T | T9 beelden van oude recepten | nee | open; een keuze (S:354) |
| O-096-81 | "Armen op de doos": op welke wand de armen bij de hoek komen, is niet te zien. | T | T9 beelden van oude recepten | nee | open; een keuze (S:355) |
| O-096-83 (1) | "Vouw de lange zijden om" van het vel om een arm: flappen, geesten en pijlen liggen over elkaar. | T | T9 beelden van oude recepten | nee | open (S:357) |
| O-096-83 (2) | De klep met haar steun bij "vulling op de plaat": de plaat lijkt te zweven. | T | T9 beelden van oude recepten | nee | open (S:357) |
| O-096-92 | De bouwstappen van de ladetoren zijn op zeven punten onduidelijk voor wie de ronde niet kent ((4) is O-096-50, (6) is O-096-91). | T | T9 beelden van oude recepten (ook T8) | nee | open (PC:73) |
| O-10 | Het hoofdbeeld van "flappen haaks" is druk; "× 2" is dubbelzinnig. | T | T9 beelden van oude recepten | nee | later; uitgevallen (S4:465) |
| O-2, O-3, O-4 | Een gat in een wand wordt niet als gat gelezen; welk deel beweegt bij "vel op de plaat"; de schuine hoekvouw wordt niet gelezen. | T | T9 beelden van oude recepten | nee | niet gebouwd; uitgevallen (S4:470) |
| PH-10 | Het teken "lijm" staat bij het beeld, maar er is geen arcering te zien. | T | T9 beelden van oude recepten | nee | niet gebouwd; uitgevallen (docs/status/0.9.0-beeldtaal.md:230) |
| D-5 | De lijm op de steunen is alleen een oranje omtrek, zonder arcering. | T | T9 beelden van oude recepten | nee | nooit in een tabel "Open" (docs/0.8.6/blinde-lezer.md:61) |
| O-092-8 | Blinde lezer 0.9.2: de code WU1 staat bij de uitsparing, geen dikke contour, een pijl lijkt "naar binnen vouwen", en vijf kleinere punten. | T | T9 beelden van oude recepten (de zinnen: T8) | nee | open; uitgevallen (S4:488) |
| O-093-14 | Bij "Leg/Zet DE1a … op de tafel" leest de lezer door de korte pijl omlaag ook "druk aan". | T | T9 beelden van oude recepten | nee | open; uitgevallen (S4:505); een teken "neerzetten" vraagt akkoord (W17) |
| rest van PH-093-2 (geen nummer) | Het dekseltje van 0.8.6 heeft in zijn klaar-beeld nog een pijl. | T | T9 beelden van oude recepten | nee | open, zonder nummer (S4:508; OU:111) |
| PH-095-9 | De buitenmaat 154 op het voorblad telt de frontplaat niet mee. | T | T11 voorblad en snijoverzicht | nee | open; een keuze (PC5:81) |
| O-096-94, PH-092-4, -6 | Op het voorblad en het snijoverzicht is de doos grijs, heeft een plaat twee volgordes van de maat, is de kolom "Loop" leeg en staan de koppen "AantalDikteVel" aan elkaar. | T | T11 voorblad en snijoverzicht | nee (de volgorde van een maat, niet de maat) | open (S:368; PC:75, PC:85) |
| PH-092-1 | Het voorblad noemt bij drie dikten drie keer "Grijsbord:" en "dikte 1,5" zonder mm. | T | T11 voorblad en snijoverzicht | nee | open; uitgevallen (S4:490) |
| PH-093-3 | Het stapnummer van twee cijfers valt buiten het zwarte vak. | T | T11 voorblad en snijoverzicht (opmaak van de pagina; past in geen van T1 … T13 precies) | nee | open; uitgevallen (S4:508; PC:84) |
| O-095-29 | Engels: "front plate" in oude teksten, "front panel" in de nieuwe. | T | T10 Engelse woorden | nee | open (BL5:274) |
| O-096-95 | Engels: V en B op de kubus; "body", "box" en "tray" door elkaar. | T | T10 Engelse woorden | nee | open (S:369; PC:76); eerst de lijst van vaste woorden |
| O-096-69 (2) | Geen rij van de reeks van de rompen gebruikt nog "etiketvak op een frontplaat". | T | T13 opruimen en dekking van de matrix | nee | open (S:343); in stap F |
| O-096-98 | Twee exports worden nergens gebruikt: `ladePlankenRompen` en `vergeetModulesOpslag`. | T | T13 opruimen en dekking van de matrix | nee | open (S:372) |
| O-096-77 | De open punten van de lezer van 0.9.5 gelden ook in de nieuwe vormen. | T | dubbel: T1, T3 en T8 | nee | open (S:351); gaat mee met O-095-9, -11, -13, -14, -16, -17 |
| O-096-13 | 3D is niet per romp nagekeken: de editor van de uitsnedes, de greep van een venster, de rand van een deurtje, het torendeksel. | T | bediening en 3D (stap D) | nee | open (S:287); antwoord 5a van STOP 3 (S:1035) |
| O-096-18 | De optiezone van Klep en Lade past niet op 1280 breed. | T | bediening en 3D (stap D) | nee | open (S:292) |
| O-096-20 | Straal heeft geen doel; het etiketvak is niet te slepen. | T | bediening en 3D (stap D) | nee | open (S:294) |
| O-096-21 | Een cel die weigert, wordt niet rood; de plaats van het venster Eigen modules. | T | bediening en 3D (stap D) | nee | open (S:295) |
| O-096-25 | "Dm 30 met een lade onderin" noemt de verkeerde oorzaak; de teksten van twee labels. | T | bediening en 3D (stap D) | nee | rest open (S:299) |
| O-096-30 | Niet gedaan of niet gekeurd: tussenstanden met KB5, het deksel van de toren buiten beeld, afgekapte labels, teksten zonder de grens 32. | T | bediening en 3D (stap D) | nee | open (S:304) |
| O-096-64 | 3D, "Uit elkaar": een losse bak gaat recht omhoog door de rand van de open zwenkbak. | T | bediening en 3D (stap D) | nee | open (S:338) |
| O-096-67 | Een klep met een knop en het scharnier links of rechts boven een lade: de deksteun staat in de lade (alleen in een bestand dat met de hand is gemaakt). | T | bediening en 3D (stap D) | nee | open (S:341) |
| O-096-68 | Een inzet gaat bij "Uit elkaar" door de baan van een lade; KB5 telt geen papier. | T | bediening en 3D (stap D) | nee | open (S:342) |
| O-095-8, O-092-3 | Tijdgrenzen van StabApp vallen op een trage machine soms om. | T | tijdgrenzen en wankele tests | nee | gemeld; de grens blijft (G16) (S:271; S4:483) |
| O-096-99, O-092-2 | De schermtest "MO5: de maatlijnen volgen camera en zoom" is wankel op een trage Windows-machine. | T | tijdgrenzen en wankele tests | nee | open (S:373; S4:482); uitzoeken, geen grens ruimer |
| O-092-7 | BG9 (`tests/ui/eigenschappen.spec.ts`) haalde één keer 30 s niet op Windows. | T | tijdgrenzen en wankele tests | nee | open; uitgevallen (S4:487); niet nagegaan of het terugkwam |
| O-096-2 | Een eigen module plaatsen kan de sleutels van papier per vlak laten verschuiven. | L | later | nee | open (S:276) |
| O-096-3 | Een gekochte metalen koffersluiting is niet gebouwd. | L | later | nee | niet gebouwd; later (S:277) |
| O-096-12 | Een knop op een deurtje botst in een lage doos van de zwenkniveaus; KB5 meldt het. | L | later | nee | open; later (S:286) |
| O-096-22 | De lijst Eigen modules heeft geen zoekveld, volgorde of plaatje. | L | later | nee | open; later (S:296) |
| O-096-41 | De Ladetoren rekent dicht onder 1500 ms. | L | later | nee | open; de pc van de gebruiker beslist (S:315) |
| O-096-42 | Ongeveer dertig oude tests duren langer dan 1 s; `npm test` 113 s tegen RS3 100 s. | L | later | nee | open (S:316); wordt in stap F gemeten |
| O-096-43 | Playwright `snelheid`: "alles exporteren (lotus) < 5 s" is rood op deze machine. | L | later | nee | open (S:317) |
| O-096-87, O-096-96 m | De indeling van het grijsbord; de rest van 31 × 64,5 staat niet in de kop. | L | later | onbekend (het aantal vellen kan veranderen) | open; een eigen ronde (S:361; PC:68, PC:116) |
| O-096-89 | Gelijke vellen hebben geen volgnummer en een naam met een dubbel woord ("Binnenkruis kruis (1)"); de ladetoren heeft 24 pagina's voor 3 tekeningen. | L | later | naam van vellen; het aantal pagina's | open (S:363; PC:70); stond in T6 |
| O-096-97 (b) | Poppler meldt "Unknown character collection" bij elke pagina; tekst en beeld zijn goed. | L | later | nee | gemeld (PC:126) |
| O-096-97 (c) | De contactbladen tonen een reserveletter in plaats van Libron. | L | later | nee | gemeld (PC:127) |
| – (S:376) | Meer dan twee zwenklagen boven elkaar is niet gebouwd; een zwenkdoos heeft nu één laag met twee bakken. | L | later | nee | later (antwoord 12a) |
| – (S:519, b) | Een eigen module uit een toestand die de gereedschappen niet meer toelaten, wordt geweigerd, ook in haar eigen cel. | L | later | nee | gemeld, niet hersteld (S:519) |
| O-094-19 | Papiervellen met maten tot op 0,01 (84,85); "35,96 × 24" op het vel tegen "36 × 24" in "Nodig". | L | later | naar de keuze: alleen het getal afronden verandert niets; de maat van het vel afronden verandert de papierstuklijst | open (S4:530); stond in T5 |
| O-094-20 | Kleine punten in de code van 0.9.4 (`"plateau.laag1"` staat vast, twee kaarten met dezelfde hash, en andere). | L | later | nee | later (S4:531); het deel `zoalsDoos` vervalt |
| OM1 | Een sleepbeweging is altijd één stap in "ongedaan maken". | L | later | nee | besloten bij STOP 3 van 0.9.0, niet gebouwd; uitgevallen (S4:462) |
| PH-11, PH-12, PH-16 | "Wrijf aan" zonder teken of andersom; de klep van de Doos met luikjes staat al haaks vóór zij vastzit; titels van kaarten. | L | later | nee | later; uitgevallen (docs/status/0.9.0-beeldtaal.md:231, :232, :236) |
| F8b (K3) | Schotten die schuin of gebogen dragen, zijn niet gebouwd. | L | later | nee | bewaard voor 1.0 (S4:479) |
| O-094-4, -8 | Een vrij gat of een gat in een plateau schuift niet mee als het vak of de cel van maat verandert. | L | later | ja als het gebouwd wordt (de plaats van een gat) | later; uitgevallen (S4:515, S4:519) |
| O-094-11 | De vrije vorm met veel bolle stukken rekent langer dan 1500 ms. | L | later | nee | later; niet verruimd; uitgevallen (S4:522) |
| O-091-2 (nr. 4, 5, 6, 10, 11, 13) | Zes bevindingen van de blinde lezers van 0.9.1: camera en eindbeeld (4, 5, 6) en de print 1:1 (10, 11, 13). | L | later | nee | later; uitgevallen (S4:467) |

## Voorstel: sluiten (de gebruiker bevestigt bij STOP 1)

Deze negen punten zegt de bron nog "open" of "gemeld"; O96 stelt voor ze te sluiten. Zij staan niet in de tabel en niet onder "Rechtgezet", tot de gebruiker het bevestigt.

| Nr | Punt | Reden om te sluiten | Bron |
|---|---|---|---|
| O-096-63 (2) | Een bestand van 0.9.6 heeft voor `ladebovenplaat` geen opgeslagen papier; er is geen omzetting. | 0.9.6 wordt niet uitgebracht (EK1); zo'n bestand bestaat alleen bij de tester | S:337; O96:170 |
| O-096-63 (3) | GV5 rekent met het aantal van het vlak van de stap. | hoort bij V628, akkoord bij STOP 3 | S:1031; O96:171 |
| O-096-63 (4) | In de ladetoren kan geen etiketvak meer. | gevolg van V627 (antwoord 2b) | O96:172 |
| O-096-63 (5) | In de matrix vervalt het paar "etiketvak op een frontplaat" met de ladetoren. | gevolg van V627; zie O-096-69 (2) | O96:173 |
| O-096-63 (6) | Het losse dekseltje ligt achter 1,8 van de wand (was 1,5). | gevolg van V629; alleen de ladetoren van 0.9.6 | O96:174 |
| O-096-97 (a) | De titel van twee PDF's is de id van de matrix. | zo heet het ontwerp in de test | PC:125; O96:225 |
| O-096-97 (d) | "Zwenkdoos met splitpen 8" heeft geen PDF. | stap H van 0.9.7 maakt de PDF's opnieuw | PC:128; O96:228 |
| O-096-97 (e) | `docs/0.9.5/paginacontrole.md` noemt `@standaard`, de export maakt `@klein`. | een fout in een document van een vorige ronde | PC:129; O96:229 |
| – (S:519, a) | `ModulesOpslag.laad()` gaf bij een leesfout een verkeerde reden. | de code geeft nu de reden `opslag` (`src/boxbuilder/ui/modulesopslag.ts:47–49`); geen test gezocht: niet bevestigd | S:519; O96:242 |

## Rechtgezet (al dicht; niet in de tabel)

**Stonden in de tabel van 0.9.6 of in het plan met de verkeerde staat:**

- O-094-13: hersteld in 0.9.4, V438 (S4:524; RD:3586). De tabel van 0.9.6 zei "open" (S:267).
- O-094-15: hersteld in 0.9.4, V439 (S4:526; RD:3587). De tabel van 0.9.6 zei "open" (S:267).
- O-094-16: hersteld, V437 (S4:527). Het plan zet "O-094-13 … -20" in T.
- O-094-17, de delen PH-094-1, -2, -3: hersteld (V442, V440, V441); PH-094-5 gesloten; PH-094-6 zo gelaten (S4:528). Alleen PH-094-4 en PH-094-7 zijn open (zie de tabel).
- O-095-5: opgelost in stap G van 0.9.5, V490 (S5:419; RD:3697; `src/boxbuilder/kern/bekleding/vouwreeks.ts:931`). De tabel van 0.9.6 zei "open" (S:268); het plan zet het in M (plan:149).
- O-096-60: gesloten bij STOP 3 (S:334, S:1032). Het plan noemt het nog onder L (plan:151).
- O-095-20: hersteld in stap H van 0.9.5 (BL5:162). Valt in de reeks "O-095-9 … -29" die het plan in T zet.
- O-094-21: onder de grens in stap H van 0.9.5, 1249 ms (S5:414, volgens OU:129).
- O-096-66: opgelost, op de chip Greep na (die kan niet, O-096-60) (S:340). De tabel hield de rij op "0.9.7".

**Dicht in de tabel van 0.9.6 (O96, hoofdstuk 2):** F10a en F11b (S:264); O-096-1 (S:275), -5 (S:279), -6 (S:280), -7 (S:281), -8 (S:282), -9 (S:283), -10 (S:284), -11 (S:285), -14 (S:288), -15 (zo bedoeld, S:289), -16 (S:290), -17 (zo bedoeld, S:291; de melding `magneet-tussen` is niet nagegaan), -19 (S:293), -24 (S:298), -26 (S:300), -27 (S:301), -28 (S:302), -29 (S:303), -34 (S:308), -37 (S:311; de rest is O-096-64), -39 (S:313), -40 (S:314), -47 (S:321), -54 (S:328), -57 (S:331), -58 (S:332), -59 (S:333), -61 (S:335), -62 (S:336), -63 (1) (S:337, S:1034), -65 (S:339; de rest is O-096-71), -69 (1) (S:343); de rijen zonder nummer S:374 (V630) en S:375 (V631, V633).

**Dicht in de oudere tabellen (OU, hoofdstuk 4):** O-5 en O-7 (V288); O-8, PH-1 en PH-2 (V287; PH-2 niet nagegaan); O5 (V100) (S4:472, S4:513); T-1 (dicht door SM3, als EK1 (a) geldt: een zaak van de gebruiker); PH-092-3 en -5 (zo gelaten, `docs/0.9.2/paginacontrole.md:45`, `:47`); O-092-1, -5, -6 (S4:481, S4:485, S4:486); O-093-16 (a) (S4:507); PH-093-1 en -2 (V359, V357; S4:508; de rest van PH-093-2 staat in de tabel); O-093-1, -2, -4 … -13, -15, -18, -19, -20 (S4:492-511); O-094-1 … -3, -5 … -7, -9, -10, -12 (S4:512-523); O-091-3, GS-1, CI-1, RS2, V283, O4, O7, O9 (`docs/status/0.9.0-beeldtaal.md:913-915`); D-1 van 0.8.6 (`docs/status/0.8.6-modulair.md:165`, `:179`, `:193`).

## Uitgevallen en teruggezet

De tabel van 0.9.5 nam alleen de punten over "die deze ronde raken" (S5:406); de tabel van 0.9.6 nam alleen die van 0.9.5 over (S:260). Daardoor viel de hele tabel van 0.9.4 uit (OU:20). Deze punten staan nu weer in de tabel hierboven.

| Punt | Stond op | Bron | Nu |
|---|---|---|---|
| O-091-1 | bekend, later | S4:466 | M |
| O-092-8 | 0.9.6 (0.9.7) | S4:488 | T9 |
| O-092-9 met O-093-3 | 0.9.6 (0.9.7) | S4:489, S4:494 | T2 |
| PH-092-1, -2, -4, -6, -7, -8, -9, -10, -11, -12, -13 | 0.9.6 (0.9.7) en "later" (twee keer in de tabel, S4:490 en S4:491) | S4:490; `docs/0.9.2/paginacontrole.md:43-63` | T (PH-092-4 en -6 bij O-096-94; PH-092-8 bij O-096-33); PH-092-3 en -5 zijn dicht |
| O-093-14 | 0.9.6 (0.9.7) | S4:505 | T9 |
| O-093-16 (b) | 0.9.6 (0.9.7) | S4:507 | T2 |
| O-093-17: PH-093-3, -4, -5, -6 | open | S4:508 | T11, T6, T6, T4 (PH-093-6 bij O-095-28) |
| V37, B-5 | 0.9.6 (0.9.7), "bewaard" | S4:473; het plan heeft het als HZ4 | M |
| D-5 | nooit in een tabel "Open" van 0.9 | `docs/0.8.6/blinde-lezer.md:61` | T9 |
| `BEKEND_094` (BC2c, 14 ontwerpen) | nooit in een tabel "Open" | S4:95; `tests/fixtures/0.9.4/bekend-094.json` | M, als O-097-1 |
| O-091-2 (14 bevindingen) | later | S4:467 | T8 (7 bevindingen) en L (6); zie de telling |
| F7 (rest): PH-6, PH-7, O-6 | later | S4:461 | T4 |
| OM1 | later (besloten bij STOP 3 van 0.9.0, niet gebouwd) | S4:462 | L |
| PH-9 (R3) | later | S4:463 | T1 |
| O-9, PH-13 (R7) | later | S4:464 | T4 |
| O-10 | later | S4:465 | T9 |
| O-2, O-3, O-4 | "per punt" | S4:470 | T9 |
| PH-8, PH-10, PH-11, PH-12, PH-14, PH-15 (rest), PH-16 | "per punt" | S4:470; `docs/status/0.9.0-beeldtaal.md:226-239` | PH-8 bij O-096-33 (T6); PH-10 T9; PH-14 en -15 T3; PH-11, -12, -16 L |
| PH-5 (R6) | open, ronde "–" | S4:471 | T2 |
| F8b | 1.0 (K3) | S4:479 | L |
| O-092-2, O-092-3, O-092-7 | open ("ik houd hem in het oog") | S4:482, S4:483, S4:487 | T, tijdgrenzen en wankele tests |
| O-094-4, O-094-8, O-094-11 | later | S4:515, S4:519, S4:522 | L |
| de rest van PH-093-2 (de pijl in het klaar-beeld van het dekseltje) | open, zonder nummer | S4:508 | T9 |
| PH-3, PH-4 (toegevoegd door de nakijker) | "klein punt" in 0.9.0, daarna nergens meer | `docs/status/0.9.0-beeldtaal.md:900`, `:903` | T3 |
| blinde lezer 0.9.3, nr. 3, 4, 5 (toegevoegd door de nakijker) | nooit in een tabel | `docs/0.9.3/blinde-lezer.md:93-95` | T3 |
| "PH-092 (vel)" (toegevoegd door de nakijker) | later; nooit een eigen nummer | `docs/0.9.4/paginacontrole.md:69` | T5 |
| "PH-092 (detail)" (toegevoegd door de nakijker) | later | `docs/0.9.4/paginacontrole.md:70` | T5 |
| "PH-092 (kubus)" en de rij "–" van 0.9.4 (toegevoegd door de nakijker) | later | `docs/0.9.4/paginacontrole.md:73`, `:74` | T3 |
| 4 rijen zonder nummer van de paginacontrole van 0.9.5 | open, "later" | PC5:113-116 | T5 |
| G-14 van 0.9.5 (de wrijfpijl op de bodem) | in het verslag, niet in de rij | BL5:99 | bij O-094-14 (T9) |

Niet teruggezet: T-1 (dicht door SM3) en V453, "de romp van de Ladekast in ronde 0.9.6" (S5:342; vervalt met EK3 (a), OU:272).

## 1. Telling

| Groep | Rijen |
|---|---|
| M | 35 |
| T | 121 |
| L | 21 |
| **Samen** | **177** |

Daarnaast: 9 punten "voorstel: sluiten" (niet in de tabel).

**Natelling: elk open punt precies één keer.** Nageteld met een opdracht die de kolom "Nr" en "Groep" van beide rapporten leest (O96, regel 33–243; OU, regel 52–193) en elke open rij aan precies één rij van deze tabel koppelt. Uitkomst: 0 fouten.

- O96: 195 rijen, waarvan 143 open (M 31, T 88, L 24), 9 "dicht (v)" en 43 dicht. Alle 143 staan precies één keer in de tabel.
- OU: 106 rijen, waarvan 87 open (M 13, T 65, L 9) en 19 dicht; daarbij de open rest in de dichte rij "PH-093-1, -2" (OU:111). Van de 87 staan er 45 ook in O96; 42 staan alleen in OU.
- Samen: 143 + 42 + 1 (de rest van PH-093-2) = 186 open rijen in de bronnen.
- Erbij: 2 nieuwe punten (O-097-2, O-097-3). O-097-1 is geen nieuwe rij: het is `BEKEND_094` uit OU:131.
- Gesplitst (+2): "V37, B-5 (en D-5)" werd "V37, B-5" (M) en "D-5" (T); O-091-2 werd een rij T (7 bevindingen) en een rij L (6 bevindingen).
- Samengevoegd (−13): O-095-27 bij O-096-52; PH-095-18 bij O-096-38; O-096-96 b bij O-095-9; PH-095-10 bij O-095-16; O-096-96 m bij O-096-87; O-095-10 en PH-095-12 bij O-096-85 (−2); PH-8 en PH-092-8 bij O-096-33 (−2); PH-092-4, -6 bij O-096-94; O-092-2 bij O-096-99; O-092-3 bij O-095-8; PH-093-6 bij O-095-28.
- 186 + 2 + 2 − 13 = **177** rijen: M 35, T 121, L 21.
- Waar OU één rij heeft en O96 er meer (O-095-6; O-095-17, -18, -24; O-095-15, -19; O-095-23, -25; PH-095-7, -16; PH-095-17, -20; PH-094-4, -7; O-092-4; O-095-11 met PH-095-18), volgt de tabel de rijen van O96.
- O-091-2 noemt 14 bevindingen, maar OU:59 deelt er 13 in (7 in T, 6 in L); nr. 8 staat in geen van beide groepen.

**Groep M tegen het plan (plan:149).** De vaste lijst van het plan zonder O-095-5: 27 rijen (O-096-31, -32, -35, -45, -46, -48, -49, -50, -51, -52 met O-095-27, -53, -55, -56, -44, -38 met PH-095-18; V276; F-2; O-092-4 (a) en (b); O-095-7; PH-095-3, -4, -6; O-096-70, -71, -72; O-091-1). Erbij 8 rijen: PH-095-5, O-096-4, O-096-23, O-096-85 met O-095-10 en PH-095-12, V37 met B-5, O-097-1, O-097-2, O-097-3. Samen 35.

## 2. De mechanismen van T, in de voorgestelde volgorde

| Volgorde | Mechanisme | Aantal | Punten | Opmerking |
|---|---|---|---|---|
| 1 | **T1 plaats van een getal, label of verwijslijn** | 13 | O-094-17 (PH-094-4); O-094-18; O-095-9, O-096-96 b; O-095-11; O-095-13; O-095-25; O-096-82; O-096-96 a; O-096-96 d; O-096-96 f; O-096-96 l; PH-9 (R3); PH-092-9 | Eén herstel in de tekenlaag (HT3). Gaat mee: O-091-1 van groep M (maakt `BEKEND_091` leeg als het ook het snijbeeld van de inzet oplost). |
| 2 | **T4 "Nodig"** | 7 | O-095-28, PH-093-6; PH-095-2; O-096-78; O-096-91; O-9, PH-13 (R7); PH-092-10; F7 (rest): PH-6, PH-7, O-6 | "Nodig" afleiden uit de tekens en de onderdelen van de stap; een maat per vel. Gaat mee: O-096-51 van groep M. |
| 3 | **T2 namen en maten op het snijvel** | 9 | O-094-17 (PH-094-7); PH-095-13; O-096-84; O-096-86; O-096-96 g; O-096-96 n; O-092-9, O-093-3; O-093-16 (b); PH-5 (R6) | De naam en de maat naast een smal deel (V436). Eén keuze: O-096-84. |
| 4 | **T6 namen van delen en vellen** | 5 | PH-095-21; O-096-33, PH-092-8, PH-8; PH-092-13; PH-093-4; PH-093-5 | Namen van vellen en codes. PH-093-4, PH-093-5 en PH-095-21 veranderen een naam of titel: alleen met akkoord. De namen van de wanden (O-096-85) staan in groep M; O-096-89 staat in L. |
| 5 | **T5 detailvakken en de tekening van een vel** | 12 | PH-095-8; PH-095-14; O-096-36; O-096-88; O-096-90; O-096-96 h; O-096-96 i; O-096-96 o; PH-092-7, -12; "PH-092 (vel)" (geen nummer); "PH-092 (detail)" (geen nummer); 4 rijen zonder nummer van PC5:113–116 | Eén keuze: O-096-90. Ook PH-095-8 vraagt een keuze. O-094-19 staat in L. |
| 6 | **T3 legenda en tekens** | 11 | O-095-14; O-095-17; O-095-18; O-095-24; O-096-79; O-096-96 k; PH-3, PH-4, PH-14, PH-15 (rest); PH-092-2; PH-092-11; blinde lezer 0.9.3, nr. 3, 4, 5 (geen nummer); "PH-092 (kubus)" en de rij "–" van 0.9.4 (geen nummer) | Nieuwe regels in de legenda en een teken voor 90°: pas na akkoord bij STOP 1 (W17). |
| 7 | **T7 "doorzichtig" en grijs** | 5 | O-095-23; PH-095-17; PH-095-20; O-096-96 c; O-096-96 e | De paginacontrole van 0.9.5 noemde dit "een eigen ronde". Ten hoogste drie pogingen (W10). |
| 8 | **T12 het teken "× n"** | 1 | O-096-96 j | Klein; gaat mee met O-096-49 van groep M. |
| 9 | **T8 zinnen van oude recepten** | 11 | O-095-6 (a); O-095-6 (b); O-095-6 (c); O-095-15; O-095-16, PH-095-10; O-095-19; PH-095-11; PH-095-15; O-096-93; O-096-96 p; O-091-2 (nr. 1, 2, 3, 7, 9, 12, 14) | Alleen tekst in nl en en; elke zin verandert een snapshot. Vraag: O-095-6 (a) in M of T. |
| 10 | **T9 beelden van oude recepten** | 26 | O-094-14; O-095-12; O-095-21; O-095-22; O-095-26; PH-095-1; PH-095-7; PH-095-16; PH-095-19; PH-095-22 (17 kleine punten); O-096-73; O-096-74; O-096-75; O-096-76; O-096-80; O-096-81; O-096-83 (1); O-096-83 (2); O-096-92; O-10; O-2, O-3, O-4; PH-10; D-5; O-092-8; O-093-14; rest van PH-093-2 (geen nummer) | Het meeste werk per punt. Hoort bij C2 (`herzien` per kaart). Twee keuzes: O-096-80 en -81. D-5 kan ook gesloten worden met een reden (groep-m-beeld-botsing.md, hoofdstuk 9). |
| 11 | **T11 voorblad en snijoverzicht** | 4 | PH-095-9; O-096-94, PH-092-4, -6; PH-092-1; PH-093-3 | PH-093-3 (het stapnummer) is opmaak van de pagina en past in geen mechanisme precies. |
| 12 | **T10 Engelse woorden** | 2 | O-095-29; O-096-95 | Eerst de lijst van vaste Engelse woorden van de gebruiker. |
| 13 | **T13 opruimen en dekking van de matrix** | 2 | O-096-69 (2); O-096-98 | Geen uitvoer; O-096-69 (2) in stap F. O-094-20 staat in L. |
| – | **dubbel (T1, T3 en T8)** | 1 | O-096-77 | Geen eigen werk: sluit mee met T1, T3 en T8. |
| – | **bediening en 3D (stap D)** | 9 | O-096-13; O-096-18; O-096-20; O-096-21; O-096-25; O-096-30; O-096-64; O-096-67; O-096-68 | Niet in C1 maar in stap D. Antwoord 5a van STOP 3 stuurde deze punten naar deze ronde (S:1035). |
| – | **tijdgrenzen en wankele tests** | 3 | O-095-8, O-092-3; O-096-99, O-092-2; O-092-7 | Alleen een besluit: de grenzen blijven (G16). O-096-99 uitzoeken, niets verruimen. |

De volgorde 1 … 13 is die van O96, hoofdstuk 4: wat veel punten sluit, in elke kaart zit en weinig keuzes vraagt, eerst. Grens: ten hoogste drie pogingen per mechanisme (W10); wat bij STOP 2 niet klaar is, gaat naar L met een reden (plan:153). De oudere punten zijn hier door deze stap bij T1 … T13 ingedeeld; OU gebruikte eigen namen voor de mechanismen (OU, hoofdstuk 5), dus die indeling is een oordeel.

## 3. Punten van M die een maat, een vel of de stuklijst van een bestaand ontwerp veranderen (akkoord bij STOP 1)

| Nr | Wat verandert | Bij welke kaarten of ontwerpen | Bron |
|---|---|---|---|
| V276 met O-096-35 | Het buitenvel van een bak waarvan een wand helemaal ontbreekt wordt een strook om de drie andere wanden, zonder de baan over de open kant. In een romp: 676 × 94 in plaats van 803 × 94. Volgens groep-m-papier.md ook het bodemvel. Niet nagemeten per ontwerp. | De 9 ontwerpen van `BEKEND_090`; oude modulaire dozen met één lade over een hele wand. Van de 19 oude kaarten: geen. | RD:3900; `tests/helpers/composities.ts:1604`; groep-m-papier.md:263 |
| O-096-31 | De omtrek van de uitslag van het buitenvel: geen driehoekje snijafval meer. De maat van het vel niet (niet nagegaan). | Elke doos met een opening over een hele wand. Oude kaarten: geen. | S:305; RD:3889; groep-m-papier.md:262 |
| O-096-44 (met O-096-51) | De snede voor een lus en een lusje: 7 mm in plaats van 6 in zin en beeld. Geen kartondeel; het band blijft 6. | Bakkentoren, Chitsu A, B, C, O3, O4, O5, D2, D6; Magneetdoos met pen; elke modulaire doos met pen en lus of een lusje. | RD:1315, RD:1918; `src/boxbuilder/kern/bouwstenen/sluiting.ts:61`; groep-m-papier.md:269 |
| O-096-50 | Het binnenvel van een lage lade met een lusje wordt hoger tegen de wand (11 langer aan één kant). | O3, O4, O5, D2, D6 (12 vellen); elke lage lade met een lusje in een modulaire doos. | S:324; groep-m-papier.md:265 |
| O-096-52 met O-095-27 | Een omslag aan het bodemvel, of een vel erbij, om de voorrand van bodem A als de voorwand helemaal open is. | Dozen met lades als hele voorkant (LK1). Oude kaarten: geen. | S:326; BL5:272; groep-m-papier.md:266 |
| O-096-55 | Het binnenvel op de achterwand B1 van de middenklep loopt over het linnen: 294 × 184 wordt 294 × 195 (afgeleid, niet gemeten). | De kaart D7 (ook de referentie `d7.json`). | S:329; RD:3920; groep-m-papier.md:268 |
| PH-095-3 | Bij "de naad naar een hoek zonder opening": alleen de plaats van de inkepingen in de strook. Bij "de overlap t breed": de strook wordt 3 korter. | 5 ontwerpen met een opening aan de naad; meer als oude lades achter of links meegaan. Oude kaarten: geen. | PC5:75; groep-m-papier.md:259 |
| PH-095-4 | Het bodemvel wordt t korter bij een volle opening met een strook erboven. | `lade-004`, `-006`, `-009`, `-012`; lade-in-bak; oude modulaire kaarten (Ladedoos, Sieradendoos). Van de 19: geen. | PC5:76; groep-m-papier.md:260 |
| PH-095-6 | De omtrek van het vel: de zijomslag wordt zo breed als de stijl en begint boven de bodem. De maat van het vel niet. | 7 ontwerpen met twee openingen naast elkaar; BK1 is gedeeld met oude ontwerpen (smalle stijlen: niet geteld). | PC5:78; groep-m-papier.md:261 |
| PH-095-5 (voorstel M) | De flap van een steun aan het eind bij een ladeopening valt weg of gaat om de steun: de vorm van het vel van de steun. | Ontwerpen met een lade onder een tussenbodem, ook oude; niet geteld. | PC5:77; OU:166 |
| O-096-85 met O-095-10 en PH-095-12 (voorstel M) | Alleen een naam in de stuklijst: "Lange wand" en "Korte wand" volgen de lengte, voor elke bak. Geen maat. | Elke kaart met een bak die dieper is dan breed (voorblad, snijoverzicht, zinnen); niet geteld. | S:359; PC:66; `src/i18n/nl.json:37`, `:318`, `:974` |
| O-097-2 | De stuklijst van de Kraagdoos krijgt een regel voor de binnenbodem (alleen met binnenbodem "karton"). Open: de code van de regel, en of het blok 2,4 dik blijft of 2. | Kraagdoos, alle 3 maten; `tests/referenties.test.ts` en `tests/invarianten.test.ts` gaan mee. | herzien-per-kaart.md:240-256 |
| O-096-71 (naar de keuze) | Alleen als de bouw wordt hersteld: de eigen ruimte stopt onder haar dek. Bij een weigering verandert niets. | Gewone dozen met vakken onder een dek. | S:345 |
| O-096-72 (naar de keuze) | Alleen als N10 wordt gevolgd: de knip in het vel van een arm gaat van 8,5 naar 9,5. Noemt ZN2 de uitzondering, dan blijft het vel. | De zwenkdoos (nieuw in 0.9.6; geen ouder bestand). | S:346; groep-m-papier.md:270 |
| O-096-4 (naar de keuze) | Onbekend, alleen bij "de bouw herstellen". Bij een weigering met een reden verandert niets. | Een reeks lades die niet op niveau 1 begint. | S:278 |

**Let op: twee rapporten, twee antwoorden.** O96 (hoofdstuk 5) zegt "ja" bij PH-095-3, PH-095-6 en O-096-31; groep-m-papier.md zegt bij dezelfde punten dat alleen de omtrek of de plaats van de inkepingen verandert, niet de maat (regel 259, 261, 262). De tabel hierboven geeft beide. Bij O-096-72 gebruiken de twee rapporten de letters (a) en (b) omgekeerd; daarom staan hier geen letters.

**Geen maat en geen stuklijst, wel groep M (19 rijen):** F-2, O-092-4 (a) en (b), O-091-1, O-095-7, O-096-38 met PH-095-18, V37 met B-5, O-096-23, -32, -45, -46, -48, -49, -51, -53, -56, -70, O-097-1, O-097-3. Ook O-096-4 en O-096-71 bij een weigering. De tabel hierboven heeft 15 regels voor 16 rijen van "Open" (V276 en O-096-35 zijn twee rijen); 19 + 16 = 35. O-097-1 verandert wel beelden: als algemene regel 1144 van de 1476 matrixhashes (stand 0.9.4; RD:3554; vandaag niet geteld). O-097-3 verandert de 3D-blokken van Chitsu met 0,1 mm bij maat klein en groot, niet de stuklijst.

**Buiten M, met een naam of een vel dat kan veranderen:** PH-095-21, PH-093-4, PH-093-5, PH-092-13 (namen en titels van vellen, T6); O-095-22 (onbekend, T9); O-096-89 en O-094-19 (L). De grens van de ronde staat een wijziging van een naam of maat alleen toe met akkoord.

## 4. Drie eerdere besluiten die worden omgedraaid

Deze drie besluiten zeggen letterlijk dat het oude gebrek in oude ontwerpen blijft. Groep M en HZ5n draaien dat om. Zij moeten bij STOP 1 met naam worden genoemd; het voorstel van OU (keuze 1c) is een nieuw V-nummer dat de oude zin vervangt.

| Besluit | De zin die vervalt | Omgedraaid door | Bron |
|---|---|---|---|
| V486 | "Het oude gebrek (deksel in de baan van een lade rechts) blijft in oude ontwerpen (zoals V313)." | O-095-7 en O-092-4 (b) (mat-034) | RD:3693 |
| V605 | "Dozen met één romp houden hun oude vel" | V276 en O-096-35 | RD:3900 |
| V406 | "geen algemene regel" voor de camera met zicht (`kiesZicht`); de oude ontwerpen houden hun beelden (`BEKEND_094`) | O-097-1 | RD:3554; `src/boxbuilder/kern/instructie/bekleden/index.ts:1324-1327` |

De rijen V276, V294, V313 en V406 in het regeldocument zeggen "mogen alleen dalen" en moeten mee (RD:2499, RD:4227, RD:3296, RD:3554; volgens OU:40). Zeven testbestanden houden de vier lijsten nu vast op hun inhoud (OU:40).

## 5. Waar deze tabel afwijkt van de rapporten

De zeven verschillen tussen O96 en OU (O96:332) zijn beslist zoals de hoofdsessie opgaf: O-094-20 in L; O-095-8 in T (tijdgrenzen), "gemeld; de grens blijft (G16)"; PH-095-17 en -20 in T7; PH-095-5 in M (voorstel); V276 in M met maat "ja"; O-095-22 in T met maat "onbekend"; O-096-33 met PH-092-8 één rij in T6.

Verder, door deze stap zelf gekozen (te bevestigen):

- O-096-99 staat in O96 op L en is dezelfde test als O-092-2, dat in OU op T staat (OU:95). Hier: één rij in T, "tijdgrenzen en wankele tests", zoals O-095-8.
- PH-8 (OU: L, "een eigen ronde") is hetzelfde punt als PH-092-8 en O-096-33 (OU:66) en staat hier in dezelfde rij, dus in T.
- O-096-23 staat in M zonder C1: er is geen code, alleen de test in de .msi door de gebruiker (plan 8.2).
- O-095-6 (a) staat in T8 (het plan); OU stelt M voor (OU:138, keuze 4).
- D-5 staat in T9; groep-m-beeld-botsing.md stelt voor het te sluiten met een reden.
- O-096-41, -42 en -43 (snelheid) blijven in L zoals in O96, terwijl de andere tijdgrenzen in T staan.
- V37 staat met B-5 in één rij (HZ4), niet bij O-096-38, al is het herstel hetzelfde (`lusPlat` naar de kern).
- O-096-89 en O-094-19 staan in L; O96 had ze in T6 en T5.
- De negen punten van bediening en 3D staan in T; O96 had ze in L.

## Nagekeken

25 december 2026, door een onafhankelijke nakijker. Alleen gelezen en geteld met kleine scripts; geen test, geen build (SD3). Alleen dit bestand is gewijzigd.

1. **Elk open punt precies één keer.** Een script las de kolommen "Nr" en "Groep" van O96 (regel 31–255) en OU (regel 50–194) en van de tabel "Open" hierboven, en vergeleek alle nummers (O-09x-n, PH-09x-n, V276, F-2, V37, B-5, D-5 en de oude O-n en PH-n). Uitkomst: geen open punt ontbreekt; geen nummer staat twee keer, behalve O-094-17 (twee delen: PH-094-4 en PH-094-7) en de drie rijen "PH-092 (…)" zonder nummer. De tellingen kloppen: O96 195 rijen (M 31, T 88, L 24, dicht 43, dicht (v) 9); OU 106 rijen (M 13, T 65, L 9, dicht 19); 45 open rijen van OU staan ook in O96 en 42 niet; de tabel heeft 177 rijen (M 35, T 121, L 21).
2. **De tabel "## Open" van 0.9.6 (S:262–376).** Elke rij staat in de tabel hierboven, onder "Voorstel: sluiten" of onder "Rechtgezet". Geen rij is zoek.
3. **Geen dicht punt in de tabel.** Voor elk nummer van de tabel is in `docs/status/0.9.6-vormen.md`, `docs/status/0.9.5-lades.md`, het regeldocument en `CHANGELOG.md` gezocht naar "hersteld", "opgelost", "gesloten" of "vervalt" vlak bij het nummer; de 20 treffers zijn gelezen. Daarbij een steekproef van 18 punten in de drie statusbestanden (O-092-7, PH-092-1, O-093-14, PH-093-3, O-094-14, O-094-18, O-095-12, O-095-21, O-095-23, PH-095-7, PH-095-13, PH-095-19, O-096-4, O-096-25, O-096-36, O-096-53, O-096-70, O-096-82). Geen van deze punten is dicht. O-095-12 en O-096-53 zijn voor een deel hersteld; dat staat in de kolom "Staat".
4. **De groepen.** Elke regel van de hoofdsessie is nagelopen: de zeven verschillen, de negen punten van bediening en 3D (T, stap D), O-096-4, O-096-23, O-096-85 met O-095-10 en PH-095-12, O-096-89 en O-094-19 (L), O-095-22, O-095-26 en PH-095-1 (T), O-097-1 … -3, V37 met B-5 (M) en D-5 (T). De vaste lijst van het plan (plan:149) staat zonder O-095-5 helemaal in M: 27 rijen. Geen fout gevonden. De eigen keuzes van de maker staan in hoofdstuk 5; twee daarvan volgen niet uit een regel van de hoofdsessie en vragen dus een bevestiging: O-096-99 in T (O96 zegt L, OU zegt T voor O-092-2) en PH-8 in T (OU zegt L).
5. **De tellingen onderaan.** Hoofdstuk 2 is met een script tegen de tabel gelegd: de 16 groepen hebben dezelfde punten en dezelfde aantallen als de kolom "Mechanisme of stap" (T1 13, T4 7, T2 9, T6 5, T5 12, T3 11, T7 5, T12 1, T8 11, T9 26, T11 4, T10 2, T13 2, dubbel 1, bediening en 3D 9, tijdgrenzen 3; samen 121). Het mechanisme van elk punt van O96 is gelijk aan dat in O96, behalve de punten die de hoofdsessie verplaatste. In hoofdstuk 3 is één zin verduidelijkt: de tabel heeft 15 regels voor 16 rijen.
6. **Leesbare zinnen.** Tien rijen waren een kop of een opsomming en zijn een zin geworden, zonder nieuwe inhoud: O-096-3 (RD:3895), de rij S:376, F8b, O-096-74 (S:348), O-096-76, O-096-89 (S:363), O-096-92 en O-096-93 (PC:73, PC:74), O-096-94 en O-094-11.

Niet nagegaan: of de punten in de code nog bestaan (geen test gedraaid); de maten in hoofdstuk 3 (zij komen uit groep-m-papier.md en het regeldocument); de bronregels van de lijst "Rechtgezet", op O-094-13, -15, O-095-5, O-096-60 en O-096-66 na (S:267, S:268, S:334, S:340).
