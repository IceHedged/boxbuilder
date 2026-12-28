# Groep M: de punten die een vel, een vouw of een maat raken

25 december 2026. Stap B van ronde 0.9.6 (versie 0.9.7).

Dit rapport beschrijft de twaalf punten van groep M (plan 0.9.7, hoofdstuk 6) die een vel, een vouw of een maat raken, zodat de gebruiker bij STOP 1 per punt kan kiezen. Het is gemaakt door alleen te lezen: de statusbestanden, het regeldocument, de code en de referenties. Er is niets gedraaid (geen tests, geen handleiding gemaakt, geen PDF bekeken). Daardoor zijn **niet nagegaan**: de aantallen matrixregels (dat zijn schattingen uit de assen van de matrix, niet geteld), de precieze plaats van het driehoekje van O-096-31 in de omtrek, en of een herstel de hash van een beeld echt verandert. Waar een getal is afgeleid en niet gemeten, staat er "afgeleid".

Woorden: "de 19" = de 19 oude kaarten (templates). "Oud modulair bestand" = een bewaard modulair ontwerp van 0.8.5 tot en met 0.9.6. De vaste grens (maten en stuklijsten van oude bestanden veranderen niet zonder akkoord bij STOP 1) geldt voor allebei.

## Kort

- **Twee punten veranderen de papierstuklijst van een van de 19 als zij volledig hersteld worden:** O-096-50 (het binnenvel van elke lade met een lusje: O3, O4, O5, D2, D6; samen 12 vellen in de referenties) en O-096-55 (het binnenvel van D7). O-096-44 verandert geen stuklijst, maar wel beelden van 9 van de 19.
- **Vier punten veranderen de papierstuklijst van oude modulaire bestanden** als zij volledig hersteld worden: PH-095-4 (bodemvel), O-096-35 met V276 (de strook om de bak), O-096-52 (de voorrand van de bodem), O-096-50 (zie boven).
- **Geen enkel punt verandert een kartonmaat.**
- **O-096-44 staat verkeerd in de overdracht.** `LUSJE.breedte` is de breedte van het band (6, LT1 en LT5), niet de lengte van de snede. De kern rekent de snede al als 7. Alleen de beeldzin en de maat in het beeld tonen 6. Het herstel is klein en verandert geen stuklijst.
- **O-096-72 is geen fout in het vel.** Het vel van de arm doet wat elke plaat met omslag (BK3) doet. N10 gaat over linnen op platen van een kast.

## Schatting van de matrix (niet geteld)

`tests/referenties/matrix-088.json` heeft 1685 regels (geteld). De regel bevat alleen hashes; welke ontwerpen een lade hebben, staat er niet in. De schattingen hieronder komen uit de assen in `tests/helpers/composities.ts:345` (MATRIX086_ASSEN), `:525`, `:651`, `:1074` en `tests/helpers/matrix-096.ts:64`.

| Groep (id) | Regels (geteld) | Wat de as zegt |
|---|---|---|
| `reeks`, `reeks086` | 200 + 200 | willekeurige gereedschapsstappen; aandeel met een lade niet nagegaan |
| `mt12`, `mg`, `mm`, `sl`, `mat` | 71 + 71 + 42 + 72 + 94 = 350 | as `lade`: 8 van de 9 waarden hebben een lade (4 vol, 4 gedeeltelijk); as `greep`: 1 van de 3 is het lusje, 1 van de 3 de halve maan |
| `lade` (0.9.5) | 35 | elke regel heeft een lade; as `plek`: 2 van de 5 zijn lades boven elkaar |
| `lv`, `vorm`, `vormdoos`, `vormzwenk` (0.9.6) | 47 + 73 + 27 + 3 | rompen; as `eerste`: 4 van de 9 waarden hebben lades |
| de rest | 750 (nageteld: 1685 − 400 − 350 − 35 − 150) | onder meer `bak` 185, `magneet` 90, `scharnier` 90, `vv` 42, `ddw` 42, `mat-plaat` 39, `wand` 26, `inzet` 25, 25 losse `lade-…` met een naam, `svg` 24, `vn` 23, `vb` 21, kaarten in drie maten |

Nagekeken: de matrix bevat van de 19 oude kaarten alleen de Magneetdoos (12 regels: `magneetdoos`, `-sl-pen`, `-sl-folie`, `-sl-folie-papier`, elk in 3 maten). De andere oude kaarten staan niet in de matrix maar in `tests/referenties/<kaart>.json`. Een punt dat een oude kaart raakt, verandert dus die referentie, niet de matrix.

Ruwe uitkomst: een lade in ongeveer 400 tot 700 regels; een lusje in ongeveer 130 tot 300; een halve maan in ongeveer 100 tot 250; pen en lus in ten minste 30.

---

## 1. PH-095-3 – de overlap van 5 steekt 3 mm in de opening

**(a) Nu.** De strook om een bak heeft een overlap van 5 op de naad achter-links (`src/boxbuilder/kern/uitslag.ts:696` `STROOK_OVERLAP = 5`; de flap in `src/boxbuilder/kern/bekleding/vormen.ts:257-267`). Een volle opening begint t van de hoek (`vormen.ts:159-160`). Ligt de opening in de wand aan de naad, dan is de kop van die wand t = 2 breed. De overlap is 5: 3 mm ligt in de opening, zonder karton eronder. De vouwreeks kent dit geval en laat de strook dan in haar oude stand (`src/boxbuilder/kern/bekleding/vouwreeks.ts:886-889`). Een strook om drie wanden heeft geen overlap (`vormen.ts:257`: `flappen: wegOp ? [] : …`), dus daar speelt het niet.

**(b) Regel.** V505: "De overlap van 5 gaat haaks om de hoek op de volgende wand, in een eigen beeld, vóór die wand. […] Uitzondering: is de kop van de wand maar t breed, dan steekt de overlap 3 in de opening (PH-095-3, open)." V132: "Ligt de volle opening in de wand achter of links (de wanden aan de naad), dan houdt de strook haar stand: de overlap zou in de opening vallen."

**(c) Herstel.** (1) De naad naar een hoek leggen waar geen opening aan grenst. (2) De overlap daar t breed maken (2 in plaats van 5).

**(d) Wat verandert.** (1): de strook houdt haar maat (lengte × hoogte); de plaats van de inkepingen op de strook verschuift. Dus de uitslag en de beelden, niet de papierstuklijst. (2): de strook wordt 3 korter (voorbeeld: 803 → 800), dus ook de papierstuklijst.

**(e) Raakt.** Genoemd: `lade-004`, `-018`, `-020`, `-029`, `lade-vierkant-2-links-magneet` (`docs/0.9.5/paginacontrole.md:75`). V545 zegt dat elke romp met lades het ook krijgt; of dat na V597 en V605 nog zo is, is niet nagegaan (een romp met drie wanden heeft geen overlap). De 19: geen. Oude modulaire ontwerpen met een volle lade achter of links (`vol-achter`, `vol-links`: 2 van de 9 waarden van de as): niet nagegaan of zij dezelfde 3 mm hebben; als het herstel hen ook raakt, ruwweg 80 tot 150 regels, anders ongeveer 5.

**(f) Maat of stuklijst van een oud bestand.** Nee bij (1). Bij (2) ja voor oude modulaire bestanden, als het herstel hen ook raakt.

**(g) Keuze.** (a) De naad naar een hoek zonder opening; de maat van het vel blijft. Grenst elke hoek aan een opening: de overlap t breed. (b) De overlap altijd t breed bij een opening aan de naad.

**(h) Werk.** Middel. Risico: de vouwreeks kiest de stand op de naad achter-links (`vouwreeks.ts:883-890`); een andere naad raakt die keuze.

## 2. PH-095-4 – het bodemvel bij een volle opening met een strook erboven

**(a) Nu.** Het bodemvel is 1 kleiner rondom dan de buitenmaat (`vormen.ts:276`, `bouwBodem`). Alleen als een hele wand ontbreekt, is het aan die kant t korter (`vormen.ts:273-275`, V508). Staat er een strook boven de opening, dan niet. Voorbeeld (afgeleid uit `tests/referenties/modulair-ladedoos.json`): bodem A 240 × 150, buitenmaat 244 × 154, bodemvel P2 242 × 152. Aan de voorkant (lade op niveau 1, strook WB1 erboven) ligt de rand van A 2 achter de buitenkant; het vel stopt 1 achter de buitenkant. Het vel steekt dus 1 over de rand van A.

**(b) Regel.** H2 (regeldocument, regel 179): "Losse bodem (en bovenkant) 1 mm kleiner rondom, over de omgevouwen flappen." V508: "Ontbreekt een wand, dan is het bodemvel aan die kant t korter, zodat het ook daar 1 binnen de rand ligt. Alleen als de hele wand ontbreekt; met een strook boven de opening blijft het vel zoals het was (PH-095-4, open)."

**(c) Herstel.** (1) De regel van V508 ook hier: het vel t korter aan de kant van een volle opening die aan de onderrand begint (242 × 152 → 242 × 150). (2) Het vel laten en in de handleiding na het drogen gelijk laten snijden met de rand.

**(d) Wat verandert.** (1): de maat van het bodemvel (papierstuklijst). (2): alleen een zin en een beeld.

**(e) Raakt.** Genoemd: `lade-004`, `-006`, `-009`, `-012` en lade-in-bak (`paginacontrole.md:76`). Afgeleid: ook oude modulaire kaarten met een volle lade op niveau 1 onder een strook, zoals de Ladedoos en de Sieradendoos. De 19: geen (de romp van O3, O4 en O5 is een kruis; D2 en D6 niet nagegaan). Matrix: de 4 waarden `vol-*` van de as, ruwweg 150 tot 300 regels.

**(f) Maat of stuklijst van een oud bestand.** De 19: nee. Oude modulaire bestanden: ja bij (1).

**(g) Keuze.** (a) Het vel t korter, voor elk ontwerp (ook oude modulaire bestanden: hun bodemvel wordt 2 korter). (b) Het vel houden; de handleiding laat het gelijk snijden.

**(h) Werk.** Klein in de kern (één voorwaarde), groot in de referenties. Risico: laag.

## 3. PH-095-6 – de zijomslag van 15 is breder dan de stijl

**(a) Nu.** Elke opening die aan de onderrand begint, krijgt aan beide zijden een omslag o = 15 (`vormen.ts:154-168`: `x0: xa + o, x1: xb - o`). De omslag loopt tot de onderrib (`vormen.ts:223-231`). Is de stijl naast de opening 8 of 10 breed, dan valt de omslag over de stijl heen, en de onderste 2 mm steekt tussen de bodem en de wand (BC3x: 36 mm² in A, `paginacontrole.md:78`).

**(b) Regel.** BK1 (H15.3, regel 1417): "een opening in een wand krijgt dezelfde omslag o naar binnen als een bovenrand; hoeken van de opening volgens H3 (inkeping 45°)."

**(c) Herstel.** (1) De zijomslag zo breed als de stijl, en zij begint t boven de onderrib. (2) Alleen het begin t boven de onderrib; de breedte blijft 15 en de handleiding laat haar gelijk snijden.

**(d) Wat verandert.** De omtrek van de strook (de uitslag). De maat lengte × hoogte van het vel blijft. De papierstuklijst verandert dus niet. (De paginacontrole noemt dit "verandert het vel", `paginacontrole.md:78`: de vorm, niet de maat.) Het begin t boven de onderrib bestaat al voor een wand die ontbreekt (`vormen.ts:128-129`, LK1): dat stuk is herbruikbaar.

**(e) Raakt.** Genoemd: `lade-006`, `-011`, `-015`, `-017`, `-022`, `-033`, `-035` (`paginacontrole.md:36`). BK1 is gedeeld met oude ontwerpen: elk ontwerp met een gedeeltelijke opening en een stijl smaller dan 15. Hoeveel dat er zijn, is niet nagegaan (het voorbeeld van LC4 heeft een stijl van 71,5: geen wijziging). De 19: niet nagegaan, vermoedelijk geen.

**(f) Maat of stuklijst van een oud bestand.** Nee (alleen de omtrek in de uitslag, en alleen bij een smalle stijl).

**(g) Keuze.** (a) De omslag zo breed als de stijl en t boven de bodem, voor elk ontwerp. (b) Alleen t boven de bodem beginnen.

**(h) Werk.** Middel. Risico: de vouwreeks van de omslagen om twee openingen (P2) rekent met deze panelen.

## 4. O-096-31 – een driehoekje snijafval in de uitslag

**(a) Nu.** Bij een wand die helemaal opening is, houdt de uitslag een driehoekje van een paar millimeter over dat nergens aan vastzit. De beelden van een losse romp filteren het weg (`src/boxbuilder/kern/instructie/bekleden/index.ts:695-702`, alleen als `losseRomp`). In de uitslag en de PDF staat het nog. De plaats in de omtrek (`vormen.ts:130` en `:147`, de tak `wegOp`) is niet nagegaan.

**(b) Regel.** V594: "Snijafval van een uitslag is geen papier in de beelden. […] In de uitslag zelf staat het nog; een doos met één romp blijft zoals zij was (G22)."

**(c) Herstel.** (1) De omtrek van de strook om drie wanden herstellen, zodat er geen los stukje is; het filter in de beelden kan dan weg. (2) De uitslag laten en het filter ook voor een doos met één romp aanzetten.

**(d) Wat verandert.** (1): de omtrek in de uitslag en de PDF. De maat van het vel waarschijnlijk niet (niet nagegaan). (2): alleen beelden.

**(e) Raakt.** Alleen ontwerpen met een wand die helemaal ontbreekt (`weg`, gezet in `src/boxbuilder/kern/modulair/bouw.ts:692`): lades boven elkaar (0.9.5) en rompen (0.9.6). Kaarten: Ladekastje, Ladetoren, Toren, Zwenkdoos. De 19: geen. Matrix: ruwweg 60 tot 120 regels.

**(f) Maat of stuklijst van een oud bestand.** Nee.

**(g) Keuze.** (a) De omtrek herstellen. (b) Alleen de beelden.

**(h) Werk.** Klein tot middel. Risico: laag.

## 5. O-096-35 met V276 en F-2 – de strook om een bak waarvan een wand ontbreekt

**(a) Nu.** Een wand telt alleen als "ontbreekt" bij lades boven elkaar of in een losse romp (`bouw.ts:692`: `(o.lades || losseRomp) && o.z0 === 0 && o.z1 >= o.wand.hoogte`). Een oude doos met één romp en één lade over een hele wand houdt haar oude vel: een strook rondom, met een baan papier over de open kant. In "bak buiten bekleden" vouwt die strook als een kruis en ligt scheef. Het herstel bestaat al, maar staat alleen aan voor nieuwe keuzes (`bekleden/index.ts:416-418` `nieuweLade`, `:428-441` `strookMetLade`). Negen ontwerpen staan als bekend (`tests/helpers/composities.ts:1604-1614`, elk één BC41). F-2: de zin "Vouw de lange wand omhoog tegen de bak en wrijf aan (vel P1)" staat bij een strook die om staande hoeken gaat (Ladedoos 3c; `docs/0.9.0/blinde-lezer.md:105` en `:151`).

**(b) Regel.** V605: "Een romp waarvan een wand helemaal ontbreekt […]: het buitenvel is ook bij één gewone lade een strook om de drie andere wanden, zonder naad […]. Dozen met één romp houden hun oude vel. […] Voorbeeld: de zwenkdoos met een lade rechts: 676 × 94 in plaats van 803 × 94." V499: "[…] een strook om de drie andere wanden, zonder naad, met aan elk eind t + 15 om de kopse kant." VT2 (BC41): elke vouwlijn die vouwt, heeft een vouwsymbool.

**(c) Herstel.** (1) Het vel zelf: ook een doos met één romp krijgt de strook om drie wanden als de opening van de onderrand tot de bovenrand loopt, met het bodemvel t korter (V508). (2) Alleen het beeld: de oude strook vouwt als een strook (het bestaande pad), het vel blijft. F-2 apart: de zin kiezen naar de soort vouw ("om de hoek" of "omhoog").

**(d) Wat verandert.** (1): de strook en het bodemvel in de papierstuklijst (orde van grootte: 803 → 676 breed). (2): alleen beelden en zinnen. F-2: alleen een zin.

**(e) Raakt.** Het vel: de negen ontwerpen van `BEKEND_090` (allemaal `reeks086`, nageteld in `composities.ts:1604-1614`), en elk bewaard modulair bestand met zo'n lade. De negen zijn de ontwerpen waar BC41 iets vindt (een lade over een hele korte wand, V276). Of er matrixontwerpen zijn met zo'n lade over een lange wand, die bij (1) ook een ander vel krijgen zonder dat BC41 ze nu meldt: **niet bevestigd**. De 19: geen. De zin van F-2: de Ladedoos en drie andere modulaire referenties (`docs/status/0.9.5-lades.md:411`); in de matrix elk ontwerp met een strook om de bak: niet nagegaan, mogelijk honderden regels.

**(f) Maat of stuklijst van een oud bestand.** De 19: nee. Oude modulaire bestanden: ja bij (1).

**(g) Keuze.** (a) Het vel herstellen (zoals V605), ook in oude modulaire bestanden; `BEKEND_090` wordt leeg. (b) Alleen het beeld en de zin; het vel met de baan over de open kant blijft. Ook dan kan `BEKEND_090` leeg, als BC41 verdwijnt (niet nagegaan).

**(h) Werk.** Middel: het pad bestaat. Risico: middel. In 0.9.5 kostte dit pad meer herstelrondes (zie de reden van `HERSCHREVEN_095`, `composities.ts:1623-1627`).

## 6. O-092-4 – mat-007 en mat-034

**(a) Nu.** `BEKEND_092` (`composities.ts:1651-1654`). mat-007@klein: een lade van 4 dik met een halve maan; de vouw legt het vel t/2 voorbij de hoek en de korte wand vouwt scheef: 12 × BC3 in de beelden 12d tot 12j. mat-034@groot (320 × 220 × 120): in "klaar, open" schuift de lade (60 % uit) in de wand van het deksel dat naast de doos ligt: 1 × BC3 (KC2 en LL1b overlappen 1093 mm³, `docs/status/0.9.2-materiaal.md:371`).

**(b) Regel.** BC3: "Geen overlap van vaste delen: twee kartonblokken overlappen < 0,01 mm³; papier niet in karton (BR5)". V313 legt beide vast als bekend.

**(c) Herstel.** mat-007: (1) de lade met een halve maan vouwt overal als strook met een los bodemvel, zoals in de ladetoren (zie punt 9); of (2) de draaias in `vouw` (`vouwreeks.ts`) herstellen voor dik karton. mat-034: het deksel in "klaar, open" verder van de doos leggen, of de lade minder ver uit tekenen.

**(d) Wat verandert.** Alleen beelden. Geen vel, geen maat.

**(e) Raakt.** Twee matrixregels. De 19: geen. Verandert `vouw` voor elk ontwerp, dan elke regel; dat is de reden dat het in 0.9.2 niet gedaan is (`0.9.2-materiaal.md:447`).

**(f) Maat of stuklijst van een oud bestand.** Nee.

**(g) Keuze.** (a) Gericht herstellen: mat-007 samen met punt 9, mat-034 in het beeld "klaar, open". (b) `vouw` zelf herstellen; dat raakt elk beeld.

**(h) Werk.** Middel. Risico: bij (b) hoog. Of (1) mat-007 echt oplost, is niet nagegaan.

## 7. O-096-50 – het binnenpapier dekt de einden van het lusje niet

**(a) Nu.** Het binnenvel van een lade is een kruis met armen van Hi − o + 2 (`vormen.ts:488`); is de arm lager dan 3, dan is het alleen de bodem (`vormen.ts:483-487`). De einden van het lusje liggen 15 omhoog en 15 omlaag vanaf de snede op de binnenkant van de voorwand (`src/boxbuilder/kern/bouwstenen/lade.ts:57` `lijm: 15`). Het lusje komt ná het buitenvel, dus de einden liggen óp de omslag van het buitenvel; alleen het binnenvel kan ze dekken. Voorbeeld uit de status: de laagste lade (15 hoog) heeft een binnenvel van 94 × 75, zonder rand tegen de wand; een lade van 22 heeft een arm van 7. Afgeleid, **niet bevestigd**: het bovenste eind is pas helemaal gedekt als de lade ten minste 56 hoog is (H ÷ 2 + 15 ≤ H − 13); welke hoogte H hier telt (front of binnenhoogte), is niet nagegaan.

**(b) Regel.** BV3: "Lusje van een lade: gleuf (6 + 1) in de voorwand van het skelet (stap 1) → buiten bekleden, papier bij de gleuf insnijden en naar binnen vouwen → lusje door de gleuf, uiteinden 15 binnen verlijmd → binnen bekleden (het papier dekt de uiteinden)." H15.3 (regel 1418): "armhoogte = Hi − o + 2 […] is de armhoogte lager dan 3 (Hi < o + 1), dan heeft het vel geen armen".

**(c) Herstel.** (1) Op de voorwand met een lusje loopt de arm door tot 2 van de rand (Hi − 2), zoals V625 doet bij een wand met een scharnier (`vormen.ts:453-458`, `totScharnier`). (2) Een los strookje papier over de einden, en het binnenvel blijft.

**(d) Wat verandert.** (1): de maat van het binnenvel van elke lade met een lusje: één arm wordt o − 4 = 11 langer. (2): een regel erbij in de papierstuklijst en een beeld erbij.

**(e) Raakt.** De 19: O3, O4, O5, D2, D6 (elk een stap `lade.lusje` in de referentie, nageteld). Het aantal binnenvellen van lades in die referenties: O3 1, O4 1, O5 3, D2 3, D6 4, samen 12. Modulair (referenties met een stap `…lusje`, nageteld): Ladedoos (2 lades), Magneetdoos met lade, Materiaal, Sieradendoos, Toren. **Niet** de kaarten Ladetoren en Ladekastje: hun lades hebben knoppen (`modulair-ladetoren.json:855` `"band": []`, stappen `…knop`); een ladetoren met lusjes zit wel in de matrixgroep `vorm`. Matrix: ruwweg 130 tot 300 regels (niet geteld).

**(f) Maat of stuklijst van een oud bestand.** Ja, bij beide: de papierstuklijst van O3, O4, O5, D2 en D6 en van oude modulaire bestanden met een lusje.

**(g) Keuze.** (a) De arm op de voorwand tot 2 van de rand, voor elke lade met een lusje; de papierstuklijst van vijf oude kaarten verandert (één vel per lade, 11 langer). (b) Alleen voor nieuwe ontwerpen en modulaire dozen; de vijf oude kaarten houden hun vel en de einden blijven te zien.

**(h) Werk.** Middel. `totScharnier` kent nu alleen "links" en "rechts" (`vormen.ts:480`): het moet ook een voorwand kunnen. Risico: middel (de zijflappen van de lange armen).

## 8. O-096-52 met O-095-27 – de voorrand van bodem A is niet bekleed

**(a) Nu.** Ontbreekt de voorwand helemaal, dan stopt de strook op de kopse kanten van de zijwanden en is het bodemvel t korter. Geen vel dekt de voorrand van bodem A (in de ladetoren 100 × 2). De handleiding weet dat: een plaat waarvan alleen de kopse rand in de opening ligt, is geen doel van het vel (`bekleden/index.ts:766-781`). De beelden tekenen de rand toch blauw.

**(b) Regel.** V499: "De rand van de bodem in de opening blijft van karton (O-095-27)." LK1: de ladeplank heeft wel een beklede voorrand ("één vel om de plank: boven, onder en voor").

**(c) Herstel.** (1) Het bodemvel krijgt aan de open kant een omslag: om de voorrand en 15 op de bovenkant van A. (2) Een los strookje om de voorrand. (3) De regel laten en alleen het beeld herstellen (de rand grijs).

**(d) Wat verandert.** (1): de maat van het bodemvel (ongeveer t + 15 langer aan één kant). (2): een regel erbij in de papierstuklijst. (3): alleen een beeld.

**(e) Raakt.** Alleen ontwerpen met een wand die ontbreekt: Ladekastje, Ladetoren, Toren, Zwenkdoos, en bij keuze 5a ook oude modulaire dozen met een lade over een hele wand. De 19: geen (O5 heeft een kruis om de romp). Matrix: ruwweg 60 tot 120 regels.

**(f) Maat of stuklijst van een oud bestand.** De 19: nee. Bestanden van 0.9.5 en 0.9.6 met lades boven elkaar: ja bij (1) en (2).

**(g) Keuze.** (a) Een omslag aan het bodemvel. (b) De rand blijft karton (V499); het beeld tekent hem grijs.

**(h) Werk.** Middel. Risico: de omslag ligt op A onder de onderste lade; of de lade dan nog vrij loopt (p = 0,2 erbij), is niet nagegaan.

## 9. O-096-53 – een lade met een halve maan: het vel ligt een kwart gedraaid

**(a) Nu.** Het herstel bestaat, maar alleen in een romp van een nieuwe vorm: `ladeBoog` eist `c.o.modulair?.losVan !== undefined` (`bekleden/index.ts:422`; het gebruik in `:424-425` en `:589`). In een gewone doos ligt vel P4 een kwart gedraaid om de lade en valt P5 niet op zijn doel: "Handleiding: 2 fouten" (BC19) bij een halve maan van 98 × 22.

**(b) Regel.** BC19: "Een vel met een doel […] ligt in zijn laatste beeld met zijn grootste paneel op een zijvlak van een doelplaat". GP3: de bekleding van een halve maan volgt BK4.

**(c) Herstel.** De voorwaarde `losVan` weghalen, zodat het voor elke modulaire lade met een boog geldt.

**(d) Wat verandert.** Alleen beelden. De status zegt: "Alleen de beelden; de maten van de vellen kloppen."

**(e) Raakt.** Elke modulaire lade met een halve maan. De 19: geen. De matrix heeft de combinatie met de fout niet (status, O-096-53); welke regels met een halve maan een ander beeld krijgen, is niet nagegaan: ten hoogste ruwweg 100 tot 250.

**(f) Maat of stuklijst van een oud bestand.** Nee.

**(g) Keuze.** (a) Herstellen voor elke lade met een halve maan. (b) Alleen waar BC19 nu een fout meldt.

**(h) Werk.** Klein. Risico: laag tot middel (veel beeldhashes kunnen verschuiven).

## 10. O-096-55 – D7: 3 mm kaal karton op de achterwand B1

**(a) Nu.** Het binnenvel van D7 is een gewoon binnenkruis (`src/boxbuilder/kern/templates/d7-middenklep.ts:167`): elke arm is Hi − o + 2 en begint dus 13 onder de bovenrand. Op B1 ligt geen omslag van het buitenvel (N50), maar 10 linnen (`d7-middenklep.ts:202`, BB8). Tussen 10 en 13 blijft 3 mm karton kaal. Voorbeeld (referentie `d7.json`): doos binnen 220 × 110 × 50, arm 37, binnenvel P14 294 × 184. Wat er naast de klep gebeurt (waar B1 ook geen omslag heeft), is niet nagegaan.

**(b) Regel.** V625 (voor de ladetoren): "Op een wand met het linnen van een scharnier loopt het binnenpapier over het linnen heen, tot 2 van de rand (N49: het scharnier ligt onder het papier […]): de arm op NC is Hi − 2". N50: "De klep heeft […] geen omslag langs de scharnierrand."

**(c) Herstel.** (1) De arm op B1 wordt Hi − 2 (48 in plaats van 37): het vel wordt 294 × 195 (afgeleid). (2) Het binnenlinnen 13 op B1 in plaats van 10; dat botst met BB8 ("10 mm op elke plaat").

**(d) Wat verandert.** (1): de maat van één vel in de papierstuklijst van D7. (2): de maat van het linnen.

**(e) Raakt.** Alleen D7 (één van de 19). In de matrix staat D7 niet (nageteld: geen id met d7 of middenklep); het herstel verandert `tests/referenties/d7.json`.

**(f) Maat of stuklijst van een oud bestand.** Ja: de papierstuklijst van D7.

**(g) Keuze.** (a) De arm op B1 tot 2 van de rand; het binnenvel van D7 wordt 11 langer. (b) D7 zo laten.

**(h) Werk.** Klein tot middel: `totScharnier` moet ook "achter" kunnen, en de lange arm heeft zijflappen. Risico: laag (één kaart).

## 11. O-096-44 – de snede voor een lus: 6 of 7

**(a) Nu.** Er zijn twee dingen met 6. **Het band** is 6 breed: `LUS_BREEDTE = 6` (`src/boxbuilder/kern/bouwstenen/sluiting.ts:8`) en `LUSJE.breedte = 6` (`bouwstenen/lade.ts:57`); dat is S1, LT1 en LT5 en staat in de stuklijst. **De snede** van pen en lus is in de kern al 7: `snedeLengte: lusBreedte + 1` (`sluiting.ts:61`; tests `tests/h11-bouwstenen.test.ts:219`). Die waarde wordt in `src` nergens gelezen (alleen het type, `src/boxbuilder/kern/templates/type.ts:51`). Voor het lusje van een lade heeft de kern geen eigen maat voor de snede; alleen de vaste tekst zegt 7. De vaste teksten zeggen ook 7 (`src/i18n/nl.json:370` "een gleufje van 7 mm breed", `:1500` "6 + 1 = 7 mm breed"). Alleen de beelden tonen 6:
- de lus: de zin en de maat nemen de breedte van het band, `l: g(s.lus.breedte)` (`src/boxbuilder/kern/instructie/overig.ts:296`) en `waarde: … s.lus.breedte` (`overig.ts:307`);
- het lusje: de lengte van de snede wordt gemeten aan het blok van het band (`overig.ts:551`, uit `snedeOp`, `:223-235`), en gaat zo in de zin (`:572-573`) en in de maat (`:577`).

**(b) Regel.** S5: "Lus: 2 sneden evenwijdig aan de rand, afstand = penbreedte + 3, snedelengte = lusbreedte + 1, hoogte lus = pendikte + 1." BV3: "gleuf (6 + 1) in de voorwand van het skelet". S1: "Lus: linnen band 6 breed." LT5: "lint of linnen, breedte 6".

**(c) Herstel.** In de drie plaatsen de snedelengte tonen (breedte van het band + 1) en de lijn van de snede 0,5 langer aan elk eind. **Niet** `LUSJE.breedte` op 7 zetten: dan wordt het band 7 breed, tegen S1 en LT5, en verandert de stuklijst.

**(d) Wat verandert.** Alleen een zin en een maat in een beeld. Geen vel, geen band, geen karton.

**(e) Raakt.** De 19, met pen en lus: Bakkentoren, Chitsu A, B en C, O4. Met een lusje: O3, O4, O5, D2, D6. Samen 9 van de 19. Daarbij de Magneetdoos als de gebruiker pen en lus kiest (de standaardkaart heeft magneten; in de matrix `magneetdoos-sl-pen`, 3 regels). Modulair: Ladedoos, Magneetdoos met lade, Magneetdoos met pen, Materiaal, Sieradendoos, Toren, en de Ladetoren (door haar pen en lus; haar lades hebben knoppen). Nageteld: 17 referentiebestanden hebben nu een zin "snede(n) van 6 mm" (10 bestanden van 9 oude kaarten, de Bakkentoren heeft er twee; 7 modulaire). De lussen van een losse bak (Naaidoos, Bak in bak, Sieradendoos) hebben geen snede (MR20: op de binnenkant gelijmd). Matrix: ruwweg 150 tot 350 regels (niet geteld). Twee tests leggen de 6 vast en moeten mee: `tests/h28-090.test.ts:635-637` ("4 sneden van 6 mm") en `tests/h27-096-blind.test.ts:50` ("een snede van 6 mm").

**(f) Maat of stuklijst van een oud bestand.** Nee.

**(g) Keuze.** Al besloten bij STOP 2 (antwoord 9a: 7 mm, overal). Wel te bevestigen: (a) 7 in de beelden, het band blijft 6. (b) Ook het band 7 breed; dat verandert de stuklijst en botst met S1 en LT5.

**(h) Werk.** Klein. Risico: laag. De loep van het lusje staat op de snede (`tests/h27-096-blind-g2.test.ts:88`): die tests nalopen.

## 12. O-096-72 – de hoeken van het vel van een arm tegenover N10

**(a) Nu.** Het vel van een arm is een plaat met omslag (`src/boxbuilder/kern/modulair/zwenk.ts:615-622`): de arm is 6 dik en 15 breed, de omslag is 6 + 7,5 − 0,5 = 13. De hoek wordt geknipt met k = 2 × (omslag − t) = 14 (`vormen.ts:766`). De knip ligt dan t × √2 = 8,5 van de hoek van de plaat (afgeleid: (26 − 14) ÷ √2 = 8,49). Het vel is 111,5 × 41 (referentie `modulair-zwenkdoos.json`, 8 vellen). De handleiding noemt sinds V636 8,5.

**(b) Regel.** N10: "Hoekmarge bij een hoek van 45° in linnen op platen: hm = 1,5 × t + 0,5. Geldt voor alle kast- en platenrij-bekleding." Met t = 6 is dat 9,5. BK3 (H15.3, regel 1423): "plaat + omslag 15 rondom, één zijde, hoeken 45°". ZN2 noemt de hoek van het vel niet.

**(c) Herstel.** (1) ZN2 aanvullen: het vel van een arm volgt BK3 (de knip op t × √2 van de hoek, zoals elke plaat met omslag en zoals de frontplaat, `src/boxbuilder/kern/modulair/module/lade.ts:108-109`). Geen code. (2) Het vel van de arm de hoekmarge van N10 geven: k wordt ongeveer 12,6 in plaats van 14.

**(d) Wat verandert.** (1): alleen het regeldocument. (2): de omtrek van het vel (de vier hoeken), de zin en de maat in het beeld; de maat 111,5 × 41 blijft.

**(e) Raakt.** Alleen de zwenkdoos: de kaart en de matrixregels met "zwenk" in de naam (6 geteld) plus de regels van de groep `vorm` met de basis zwenk (ruwweg een kwart van 73). De 19: geen.

**(f) Maat of stuklijst van een oud bestand.** Nee.

**(g) Keuze.** (a) ZN2 noemt de regel: het vel van een arm volgt BK3 (8,5 bij 6 dik). Het vel verandert niet. (b) Het vel krijgt de hoekmarge van N10 (9,5). **Let op:** het rapport `docs/0.9.7/stap-b/open-punten-096.md:184` heeft de letters andersom ((a) N10 volgen, (b) de uitzondering in ZN2). De hoofdsessie moet bij STOP 1 één letter kiezen. De code steunt de keuze "ZN2 aanvullen": bij de frontplaat staat al dat de hoekmarge van het vel t × √2 is, "niet 1,5 × t + 0,5 van de doos" (`src/boxbuilder/kern/modulair/module/lade.ts:106-108`).

**(h) Werk.** (a) klein, geen risico. (b) klein tot middel; of de hoek over 6 dik met 8,5 netjes sluit, is een vraag voor de werkbank en is niet nagegaan.

---

## Overzicht

| Punt | Verandert vel of maat | Raakt oude kaarten (de 19) | Raakt matrix (schatting, niet geteld) | Voorstel |
|---|---|---|---|---|
| PH-095-3 overlap in de opening | nee bij (a): alleen de plaats van de inkepingen; ja bij (b): strook 3 korter | geen | 5 genoemd; 80–150 als oude lades achter of links meegaan | (a) naad naar een hoek zonder opening |
| PH-095-4 bodemvel | ja: bodemvel t korter | geen; wel oude modulaire kaarten (Ladedoos, Sieradendoos) | 150–300 | (a) t korter, voor elk ontwerp |
| PH-095-6 zijomslag | nee: alleen de omtrek | vermoedelijk geen (niet nagegaan) | 7 genoemd; meer bij smalle stijlen | (a) zo breed als de stijl, t boven de bodem |
| O-096-31 driehoekje | nee: alleen de omtrek (niet nagegaan) | geen | 60–120 | (a) de omtrek herstellen |
| O-096-35, V276, F-2 | ja bij (a): strook en bodemvel | geen; wel oude modulaire bestanden | 9 voor het vel; de zin van F-2 mogelijk honderden | (a) het vel herstellen zoals V605 |
| O-092-4 mat-007, mat-034 | nee: beelden | geen | 2 | (a) gericht herstellen |
| O-096-50 binnenpapier en lusje | ja: binnenvel van de lade 11 langer aan één kant | O3, O4, O5, D2, D6 (12 vellen) | 130–300 | (a) arm tot 2 van de rand |
| O-096-52 voorrand bodem A | ja bij (a): bodemvel met omslag | geen | 60–120 | (a) omslag aan het bodemvel |
| O-096-53 halve maan | nee: beelden | geen | 0 met de fout; tot 100–250 met een ander beeld | (a) voor elke lade met een halve maan |
| O-096-55 D7 | ja: binnenvel 294 × 184 → 294 × 195 (afgeleid) | D7 | 0 (nageteld; wel de referentie d7.json) | (a) arm op B1 tot 2 van de rand |
| O-096-44 snede 7 | nee: zin en maat in het beeld | Bakkentoren, Chitsu A, B, C, O3, O4, O5, D2, D6; Magneetdoos met pen | 150–350 | (a) 7 in de beelden; het band blijft 6 |
| O-096-72 vel van een arm | nee bij (a); bij (b) alleen de hoeken | geen | ongeveer 6–25 | (a) ZN2 noemt BK3; het vel blijft |

## Wat in de documenten niet klopt met de code of met elkaar

1. **O-096-44.** De overdracht (`docs/status/0.9.7-overdracht.md:158`) wijst `LUSJE.breedte` aan als de plaats van de 6. Dat is de breedte van het band. De snede is in de kern al 7 (`sluiting.ts:61`); alleen de beelden tonen 6 (`overig.ts:296`, `:307`, `:551`).
2. **O-096-72.** N10 gaat over linnen op platen van een kast. Het vel van de arm is een plaat met omslag (BK3); elke zulke plaat knipt op t × √2. De 9,5 uit het open punt is dus niet wat de regel voor dit vel zegt; er is geen regel die de hoek van dit vel noemt.
3. **PH-095-4.** De paginacontrole noemt alleen ontwerpen van 0.9.5. De referentie van de Ladedoos (0.8.6) heeft dezelfde maten (A 240 × 150, bodemvel 242 × 152): het punt is ouder dan de lijst zegt (afgeleid).
4. **Antwoord 8a tegenover de vaste grens.** Antwoord 8a (STOP 2) zegt: de fouten in oude dozen worden hersteld, "oude handleidingen veranderen dan iets". O-096-50 en O-096-55 veranderen bij volledig herstel ook de papierstuklijst van oude kaarten. Dat valt niet onder "iets in de handleiding" en vraagt een eigen akkoord bij STOP 1.
5. **V132 tegenover PH-095-3.** V132 houdt de strook in haar oude stand "omdat de overlap in de opening zou vallen". De uitslag heeft de naad altijd achter-links (`vormen.ts:259`). Of het oude vel in het echt dezelfde 3 mm heeft, staat nergens.
6. **`totScharnier`** kent alleen "links" en "rechts" (`vormen.ts:480`). V625 beschrijft de regel algemeen ("op een wand met het linnen van een scharnier"); voor D7 (achter) en voor een voorwand met een lusje moet het breder.

## Niet nagegaan

- De aantallen matrixregels per punt: schattingen uit de assen, niet geteld (er mocht niets draaien).
- De precieze punten van het driehoekje (O-096-31) in de omtrek, en of de maat van het vel gelijk blijft.
- Of de matrixhash en de referentiehash veranderen door een andere zin of maat (aangenomen: ja).
- Of oude modulaire ontwerpen met een volle lade achter of links PH-095-3 ook hebben.
- Of D2 en D6 het bodemvel van PH-095-4 hebben.
- Welke oude ontwerpen een stijl smaller dan 15 naast een gedeeltelijke opening hebben (PH-095-6).
- Of het strook-recept voor een halve maan mat-007 oplost.
- D7 naast de klep: of het karton van B1 daar ook kaal blijft.
- Of een omslag van het bodemvel op A de onderste lade laat klemmen (O-096-52).
- Per oude kaart de hoogte van de lade, en dus hoeveel van de einden van het lusje nu bloot ligt (O-096-50): alleen de formule is afgeleid.

## Nagekeken

Tweede lezer, 25 december 2026. Alleen gelezen (Grep, sed, git); niets gedraaid.

**Gecontroleerd en bevestigd (pad:regel gelezen, getal nagerekend).**
1. `STROOK_OVERLAP = 5` (`uitslag.ts:696`); de flap alleen zonder `wegOp` (`vormen.ts:257-267`).
2. De volle opening begint t van de hoek, de omslag is o aan elke zijde (`vormen.ts:154-168`).
3. De vouwreeks houdt de stand bij een opening achter of links (`vouwreeks.ts:888-889`).
4. Het bodemvel t korter alleen bij `wegOp` (`vormen.ts:273-276`).
5. `weg` alleen bij `o.lades || losseRomp` (`bouw.ts:692`).
6. `nieuweLade`, `ladeBoog` met `losVan`, `strookMetLade` (`bekleden/index.ts:418`, `:422`, `:440`); het filter van het driehoekje alleen bij `losseRomp` (`:698-702`); `alleenRand` (`:769-781`).
7. `BEKEND_090`: 9 ontwerpen, elk BC41: 1 (`composities.ts:1604-1614`); `BEKEND_092`: mat-034@groot 1 × BC3, mat-007@klein 12 × BC3 (`:1651-1654`).
8. `LUSJE = { breedte: 6, vrij: 25, lijm: 15 }` (`lade.ts:57`); `LUS_BREEDTE = 6` (`sluiting.ts:8`); `snedeLengte: lusBreedte + 1` (`sluiting.ts:61`).
9. De zin en de maat van de lus nemen `s.lus.breedte` (`overig.ts:296`, `:307`); de snede van het lusje is de breedte van het blok van het band (`overig.ts:223-235`, `:551`; het blok is `LUSJE.breedte` breed, `src/boxbuilder/kern/sluiting3d.ts:167`).
10. De vaste teksten zeggen 7 (`nl.json:370`, `:1500`).
11. `binnenKruis`: arm Hi − o + 2 (`vormen.ts:488`), alleen de bodem onder 3 (`:483-487`), `totScharnier` alleen "links" en "rechts" (`:480`), `armTotScharnier = Hi − 2` (`:460`).
12. D7: `bakBinnen` (`d7-middenklep.ts:167`), invoer Hi 50 (`:227`), dus arm 37; P14 294 × 184 (`tests/referenties/d7.json:313-316`).
13. De arm van de zwenkdoos: omslag 6 + 7,5 − 0,5 = 13 (`zwenk.ts:621`), k = 2 × (13 − 6) = 14 (`vormen.ts:766`), knip (26 − 14) ÷ √2 = 8,49; 8 vellen van 111,5 × 41 en de zin "8,5 mm van de plaat" (`modulair-zwenkdoos.json:806`).
14. Ladedoos: A 240 × 150, buitenmaat 244 × 154, P1 803 × 114, P2 242 × 152 (`modulair-ladedoos.json`).
15. De regels letterlijk: H2 (regel 179), BK1 (1417), binnen-kruis (1418), BK3 (1423), S1 (1311), S5 (1315), LT5 (1147), BV3 (1918), N10 (871), V132 (3112), V276 (2499), V313 (3296), V499 (3706), V505 (3712), V508 (3715), V594 (3889), V605 (3900), V625 (3920).
16. De open punten in `docs/status/0.9.6-vormen.md:305-346`, vraag 8 en 9 bij STOP 2 (`:980-1008`), de overdracht (`0.9.7-overdracht.md:158`), de paginacontrole (`:36`, `:75-78`), F-2 (`docs/0.9.0/blinde-lezer.md:105`, `:151`).
17. De matrix: 1685 regels; per groep nageteld op de id's (reeks 200, reeks086 200, mt12 71, mg 71, mm 42, sl 72, mat-NNN 94, lade-NNN 35, lv 47, vorm 73, vormdoos 27, vormzwenk 3); 6 id's met "zwenk".

**Fout en hersteld.**
- "Kort" zei "Drie punten" en noemde er twee: nu "Twee".
- De rest van de matrix was 565; het is 750.
- O-096-50 en O-096-44 noemden de kaart Ladetoren bij de lusjes. Haar lades hebben knoppen. Zij valt weg bij O-096-50 en blijft bij O-096-44 alleen door haar pen en lus.
- O-096-55: "0–3 matrixregels, niet nagegaan" is nu 0: D7 staat niet in de matrix.

**Toegevoegd.**
- De matrix bevat van de 19 alleen de Magneetdoos; de andere oude kaarten veranderen via hun eigen referentiebestand.
- O-096-44: de Magneetdoos met pen; 17 referentiebestanden met "snede(n) van 6 mm"; twee tests die de 6 vastleggen; `snedeLengte` wordt nergens gelezen; het lusje heeft in de kern geen eigen maat voor de snede.
- O-096-50: 12 binnenvellen van lades in de vijf oude kaarten.
- PH-095-6: het bestaande stuk code voor "t boven de onderrib" (`vormen.ts:128-129`).
- O-096-72: de letters (a) en (b) staan in `open-punten-096.md:184` andersom; de steun in de code voor "ZN2 aanvullen".
- O-096-35: wat de 9 wel en niet zegt.
- Gezien bij het zoeken, hoort bij groep T (O-095-6 c, al bekend): een lade met een knop zonder frontplaat krijgt de zin "Snijd in de voorwand een gleuf van 6 + 1 = 7 mm … daar komt straks het lusje door" (`src/boxbuilder/kern/handleiding.ts:202`; drie keer in `modulair-ladetoren.json:1486`, `:2186`, `:2474`). Wie O-096-44 herstelt, komt deze zin tegen.

**Blijft onzeker (niet bevestigd).**
- Alle matrixaantallen per punt behalve de groepstellingen hierboven: schattingen.
- De grens van 56 hoog bij O-096-50.
- De nieuwe maten "afgeleid": Ladedoos 242 × 150, D7 294 × 195, "11 langer" per lade. Niet gemeten.
- Of het herstel van O-096-50 met een arm tot 2 van de rand bij een lage lade goed vouwt (de arm ligt dan bijna helemaal op de omslag van het buitenvel).
- Of `BEKEND_090` ook bij keuze (b) van punt 5 leeg wordt.
- De plaats van het driehoekje van O-096-31 in de omtrek.
- PH-095-3 in oude ontwerpen met een volle lade achter of links.
- D2 en D6 bij PH-095-4; smalle stijlen in oude ontwerpen bij PH-095-6.
