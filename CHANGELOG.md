# Wijzigingen

## 0.9.5 (in aanbouw) – bouwplan 0.9, ronde 0.9.5 (lades)

- **Bediening en 3D (stap D; W16, MT56):** de kern geeft de keuzes (`kern/modulair/bediening.ts`): `frontplaatKeuzes` (FP1: aan/uit en de dikte 1–4, stap 0,5; grijs met de weigering van de kern, bijvoorbeeld de halve maan of een lade in een losse bak), `bakKeuzes` (LR1: een bak in een lade is een bakje, de lussen en de schuif grijs), `ladePlank` (LK1: een lade in een groep boven elkaar heeft een ladeplank of een bovenplaat en geen tussenbodem; de schakelaar Dek, de klepchips en de groep Dek vallen weg), `ladeRuimteDoel` (V459: Niveau, Bak en Vakken op de bodem in een lade maken de ruimte van de lade), `bewegingNamen` en `uitElkaarStand` (LN2). Opbouw (`opbouwBoom` in `kern/modulair/plaats.ts`) toont de ruimte van een lade, de frontplaat ("Frontplaat · 2,5 mm") en de ladeplank of bovenplaat (`ladePlanken`). Eigenschappen: de chip Frontplaat en het veld "Dikte frontplaat" in de groep Lade; in Losse bak bij een bakje de lussen en de schuif grijs met uitleg; in Cel de uitleg van de ladeplank. Werkbalk: de chip Frontplaat bij het gereedschap Lade; geen nieuw gereedschap (MU1 gelijk). 3D: een lade in een losse bak hangt onder de groep van de bak (`drie-d/boom.ts`), de bakjes en steunen in een lade schuiven mee; Open en dicht heeft een schuif "Losse bak" (beweging `bak.<pad>`); Uit elkaar tilt een lade in een bak niet dubbel op (de UI zet `bak.*` en `naBak` op 0). Een ontwerp zonder deze keuzes verandert niet (G22).
  - Nieuwe teksten (nl en en): `drie-d.bak`, `box.frontplaat`, `box.frontplaat.dikte`, `box.frontplaat.dikte.tip`, `box.opbouw.frontplaat`, `box.opbouw.ladeplank`, `box.opbouw.bovenplaat`, `box.cel.plank.tussen`, `box.cel.plank.boven`, `box.lossebak.bakje`.
  - Gewijzigde teksten (W4): `box.hulp.lade` ("… of in een losse bak"), `box.hulp.niveau` ("Klik in een lade: een niveau in de lade") en `box.hulp.bak` ("Klik in een lade: een bakje").
  - Tests: `tests/h27-095-bediening.test.ts`; UI: `tests/ui/lades-095.spec.ts` (schermbeelden in `docs/0.9.5/png/studio/`). Geen nieuwe bibliotheken (W7).
- **Handleiding (stap E; MT50, MT54):** de recepten, zinnen en beeldcontroles van 27.29.
  - LR1–LR3: de lade, haar steunen en schotten, de bakjes (bak passen met de lade als gastheer), dan lade passen. De uitleg van steunen plaatsen in een lade zegt dat een richel daar alleen past als de cel eronder 27 hoog is (DR2, V461). De melding `ladeInhoud` (LR2, V448) staat in de meldingenlijst; de handleiding blijft heel.
  - FP1–FP3: het onderdeel frontplaat (het vel om LF, omslag 12); frontplaat passen ná lade passen met een eigen recept (`kern/instructie/frontplaat.ts`): de maat tegen de opening controleren (FP3), lijm op het front met de lade dicht, aandrukken en drogen onder gewicht. B8: het lusje (een gleuf door plaat en front, met het papier erop) en de knop (de pen door plaat en front) komen ná frontplaat passen. `frontplaatVoorklep` gaat vóór `knopVoorklep` (de remedie "Kies een lusje of een halve maan" helpt met een frontplaat niet); zonder frontplaat zoals het was.
  - LN1–LN3: lade passen in de losse bak vóór bak passen (MR24), met een kop, een uitleg en zinnen die de bak noemen. Het papier om een volle opening in de wand van de bak rekent met de dikte van de bak en staat in de stand van die wand; een lade zonder eigen dikte in een bak met een eigen dikte houdt t van het ontwerp (DI1; stuklijst en 3D gelijk, INV3). De spiegel op de strook in de wand van de bak heet zonder intern id (BC12).
  - LK1–LK3: legplanken plaatsen met de mal (157,5 × 41,5 bij Nodig) vóór lade passen; de uitleg noemt de bovenplaat "gelijk met de rand".
  - V474: voor een LK-groep begint het buitenvel van de bak (een band om drie wanden) op de bodem of de middelste wand als het midden van het vel op een smalle strook valt (BC41, V276), en het beeld "lusje door de snede" kiest de camera waarin het lusje te zien is (BC2b). De negen oude ontwerpen van V276 blijven zoals ze waren (tot 0.9.6).
  - Nieuwe teksten (nl en en): `samen.frontplaatPassen.kopMeer`, `beeld.frontplaatMaat`, `beeld.frontplaatLijm`, `beeld.frontplaatDrukken`, `beeld.lusjeSnedeFrontplaat`, `huitleg.lusjeFrontplaat`, `huitleg.knopFrontplaat`, `samen.ladePassen.kopIn`, `samen.ladePassen.kopMeerIn`, `samen.ladePassen.uitlegIn`, `beeld.schuifVoorIn`, `beeld.schuifIn`, `beeld.ladeLooptIn`, `samen.steunenPlaatsen.uitleg.achterVoorLade`, `…linksRechtsLade`, `…rondomLade`, `…meerLade`, `samen.legplankenPlaatsen.uitlegBoven`, `hulp.malMaat`. Geen bestaande tekst gewijzigd.
  - Snapshots (W4), veranderd met naam en reden (V474): `tests/referenties/matrix-088.json`, alleen `modulair-reeks086-029@standaard` (een LK-groep sinds LK1; het vel van "bak buiten bekleden" en het lusje achter hersteld; BC2b bekend 25 → 17). De andere 1521 hashes van de matrix en alle andere referenties zijn gelijk (G22). Naam en reden staan in `HERSCHREVEN_095` (`tests/helpers/composities.ts`).
  - Tests: `tests/h27-095-handleiding.test.ts` en `tests/h27-095-handleiding.zwaar.test.ts` (in `npm run test:zwaar:boxbuilder`), op de ontwerpen van `tests/helpers/ontwerpen-095.ts`. Geen nieuwe bibliotheken (W7).
- **Herstel na de controle van stap D en E:**
  - B8: bij meer lades met een frontplaat verscheen het lusje van lade 2 en 3 al in "Frontplaat 2/3 passen" ("Houd LF2, lusje tegen de wand"): het lusje van een lade met een frontplaat bestaat nu pas na haar eigen stap lusje (`kern/handleiding.ts`, `werkstukStaat` in `kern/instructie/werkstuk.ts`), en het recept frontplaat passen neemt alleen de plaat als actiedeel (`kern/instructie/frontplaat.ts`).
  - FP3: "Frontplaat bouwen" heeft een eigen uitleg (was die van de middendriehoeken). "Knip de hoeken af" noemt de hoekmarge van het vel van de frontplaat, d × √2 (k = 2 × (12 − d)): 2,1 bij 1,5, 4,2 bij 3, 5,7 bij 4 (was 3,5 bij elke dikte).
  - FP1, LT4: met een frontplaat noemt "Lade bouwen" geen gleuf in de voorwand meer: er is één gleuf door frontplaat en front, ná frontplaat passen (met een knop: de knop komt ná frontplaat passen).
  - LK1: de uitleg in Cel zegt dat de ladeplank bóven de lade ligt (was "onder").
  - V443: in de handleiding heet de plank van lades boven elkaar "Ladeplank" (met de bovenplaat: "Ladeplank en bovenplaat"; "Ladeplanken (en bovenplaat) plaatsen"), niet "Legplank"; één frontplaat heet "Frontplaat", niet "Frontplaten". O5 houdt "Legplank" (G22).
  - Nieuwe teksten (nl en en): `huitleg.skelet.frontplaat`, `huitleg.skelet.ladeFrontplaat`, `huitleg.skelet.ladeFrontplaatKnop`, `onderdeel.frontplaatLade`, `onderdeel.ladeplank`, `onderdeel.ladeplankBoven`, `lid.ladeplank`, `samen.ladeplankenPlaatsen.kop`, `.kopBoven`, `.uitleg`, `.uitlegBoven`. Gewijzigd (W4): `box.cel.plank.tussen`. Weg: `samen.legplankenPlaatsen.uitlegBoven` (stap E; nu `samen.ladeplankenPlaatsen.uitlegBoven`).
  - Tests: `tests/h27-095-herstel-de.test.ts`, en in `tests/h27-095-handleiding.zwaar.test.ts` de zinnen van de beelden. Het schermbeeld `docs/0.9.5/png/studio/lades-boven-elkaar.png` opnieuw (de uitleg van de ladeplank).
  - Snapshot (W4, V474): `tests/referenties/matrix-088.json`, alleen weer `modulair-reeks086-029@standaard` (de LK-groep van V474): de hash van het beeldmodel 721b396117481b34 (was d3955eefca7d272c), omdat de plank daar nu ladeplank en bovenplaat heet; de lijst fouten (bab0093da7bf6a20, BC2b 17, BC3x 5) is gelijk. De reden staat in `HERSCHREVEN_095`. De matrix: 1522 ontwerpen, rood: geen; de andere 1521 hashes gelijk (G22).
- **Matrix (stap F, deel 1; MT53, V456, RS4):** de matrixgroep `lade-*`: `MATRIX095_ASSEN`, `paarsgewijs095` en `matrix095Lades` in `tests/helpers/composities.ts` (33 ontwerpen `modulair-lade-NNN`, paarsgewijs: maat, basis, plek (lade in een vak, in een losse bak, LK-groep van 2 of 3), kant, ruimte (bakje, twee niveaus, twee vakken), frontplaat (lusje, knop, dikte 1,5 en 4), eigen dikte van de module en materiaal (looprichting)); in de zware matrix; licht: `tests/h27-matrix-095.test.ts` (invarianten en KB open en dicht).
  - Herstel in de kern (MT50, eerst rood; `tests/h27-095-herstel-f.test.ts`): LN1, de opening van een lade voor of links in een losse bak lag in de verkeerde wand van de bak (`BAKWAND`: voor en links verwisseld; INV1–INV5); LN1 met LC1 (b) en MG19: een lade achter in een losse bak bij een kast (scharnier, magneet) wordt geweigerd (`ladeKast`, `ladeMagneetRug`; ook na het gereedschap Basis), want het open deksel staat achter de doos (INV5); LK1, B10: blijft het niveau boven een groep, dan komt de ladeplank door de opening (`open` op de samenvoeging; was HM2/N45); FP3: bij een front rechts wacht de frontplaat bij "lijm op het front" links naast de doos (BC2b).
  - Snapshot (W4): `tests/referenties/matrix-088.json`, 33 nieuwe ids (`modulair-lade-001` … `033`); de 1522 oude hashes gelijk (V474: `modulair-reeks086-029@standaard` zoals in stap E). `tests/h27-092.test.ts` (DI6) telt de nieuwe reeks apart.
  - Nog rood in de matrix (6 ontwerpen, gemeld): het losse deksel ligt in de eindstand "klaar, open" naast de doos in de baan van een lade rechts (BC3 met een frontplaat; een oud gebrek, verandert oude ontwerpen); het buitenvel (strook) van de bak bij een LK-groep met een kast (BC19, BC2c, BC41; V276).
- **Voorbeeldkaart (stap F, deel 2; MT55, RS2):** nieuwe kaart "Ladekastje met frontplaten" (`ladekastje`, `preset.ladekastje`; en "Small chest of drawers with drawer fronts") in de groep Modulair: een bak zonder deksel, 210 × 150 × 100, twee lades voor boven elkaar (LK1: ladeplank en bovenplaat, B10), elk met een frontplaat (FP1, dikte 3) en een knop (GP4); in de bovenste lade twee vakken (1 : 2) met een bakje (LR1–LR3). Referentie `tests/referenties/modulair-ladekastje.json` (de 39 oude byte-gelijk); in `npm run meet` (`scripts/meet-tabel.ts`). RS2: de eerste opzet (drie lades van 42, 200 × 150 × 126) duurde 1757 ms (mediaan van drie; grens 1500); nu 1220 ms (1130, 1274, 1220; de kaart vrijeVorm ernaast 952). 200 × 150 gaf in de maat klein van de matrix (160 × 120 × 80) BC3 in "bak buiten bekleden" bij de LK-groep, daarom 210 (gemeld: een LK-groep van 2 lades voor geeft in enkele maten BC3, BC19 of BC16 in "bak buiten bekleden", ook zonder frontplaat of bakje).
  - Herstel in de kern (MT50, eerst rood: 8 tests; `tests/h27-095-kaart.test.ts`), gevonden met de kaart (de tests van alle kaarten toetsen PZ3, BV6 en GV9; de matrix niet): PZ3, FP3: de achterkant van de frontplaat steekt rondom om het front van de lade uit en is met de omslag van 12 bekleed; zij hoort nu bij het vlak van de frontplaat (`frontplaatVlak` in `kern/modulair/module/lade.ts`; was "LF1#5 (achter) open"). BV6 en GV8, B8: het lusje en de knop ná frontplaat passen tellen niet voor de samenvoegingen tot en met frontplaat passen van hun lade (ook bak passen en schotten plaatsen in die lade), en BV6 eist nu dat zij erna liggen (`volgordeFouten`, `gvFouten` in `kern/handleiding.ts`).
  - Snapshot (W4): `tests/referenties/matrix-088.json`: 4 nieuwe ids (`modulair-ladekastje@standaard`, `@klein`, `@groot`, `modulair-vb-ladekastje@standaard`); de hash van het beeldmodel van 15 ontwerpen `modulair-lade-NNN` met een frontplaat opnieuw (de achterkant van de frontplaat heeft nu papier; bij lade-016, lade-028 en lade-030 ook de lijst fouten: minder BC2b); de oude hashes gelijk. PZ3 staat in `tests/helpers/zichtbaar.ts` (uit `tests/h16-zichtbare-zijden.test.ts`). `tests/h27-095-frontplaat.test.ts` (FP3) eist nu ook de achterkant van LF1 in het vlak van de frontplaat.
  - Tests die de kaarten tellen, met naam en reden: HM2 (`kaartrenderer.test.ts`: 17 in Modulair, 37; `tests/ui/hoofdmenu.spec.ts`: 17), 8.1 en TN1 (`tests/ui/templatekeuze.spec.ts`: 37), `tests/referenties.test.ts` (40), `tests/h27-modulair.test.ts`, `tests/h27-meet.test.ts` (21), `tests/h27-092.test.ts` (DI6). UI: `tests/ui/lades-kaart-095.spec.ts`, schermbeeld `docs/0.9.5/png/studio/kaart.png`. Geen nieuwe bibliotheken (W7).
- **Herstel na de controle van stap F (MT53, MT50):**
  - MT53: de paarsgewijze reeks `lade-*` gaf het gereedschap combinaties die een regel verbiedt; het weigerde dan stappen, en 5 van de 33 ontwerpen hadden geen lade, 7 geen frontplaat (36 van de 365 paren ontbraken in de echte ontwerpen). Nu `paarsgewijsGeldig` met `verbodenLade095` (FP1 `frontplaatBak` en `frontplaatVoorklep`, LC1 b `ladeKast`, MG19 `ladeMagneetRug`, MR28 `ladeDeksel` bij 3 lades onder een deksel) in `tests/helpers/composities.ts`; de 7 paren die geen geldige combinatie hebben, staan met hun regel in `onmogelijkeParen095`. De as `plek` kreeg `naast` (FP2: twee lades naast elkaar in dezelfde wand, elk met een frontplaat). 35 ontwerpen `modulair-lade-001` … `035`; `tests/h27-matrix-095.test.ts` toetst nu het ontwerp zelf: het gereedschap weigert geen stap, elk ontwerp heeft de gevraagde combinatie (gelezen uit het ontwerp), elk mogelijk paar komt in een echt ontwerp voor, en twee frontplaten naast elkaar liggen ten minste 2 uit elkaar (eerst rood: 5 tests).
  - BC3 in "klaar, open" (`tests/h27-095-herstel-f2.test.ts`, eerst rood: 4 tests): het losse deksel ligt naast de doos in de baan van een lade rechts. Het gebrek is oud (ook zonder frontplaat steken de wanden van de lade dwars door de rand van het deksel; BC3 ziet zo'n kruis niet, BC3b; V313 `modulair-mat-034`); de frontplaat maakte het zichtbaar. Herstel alleen voor de nieuwe keuzes (G22, V455): een lade met een frontplaat, een ruimte of in een LK-groep krijgt `vrijVanDeksel` (`Ladebeweging`, `kern/ruimte.ts`), en `dekselMaten` (`kern/stand.ts`) legt het deksel dan 10 voorbij die lade (ook in 3D).
  - Beeldcontroles van de nieuwe ontwerpen (`tests/h27-095-herstel-f2.zwaar.test.ts`, eerst rood: 9 tests; in `test:zwaar:boxbuilder`): BC2b, het lusje van een lade met een frontplaat, een ruimte of in een losse bak kiest de camera met zicht (`kiesZicht`, zoals V474), en bij het vastlijmen binnen wordt een schot van de lade laag afgesneden (`snijTotZicht`, V428); BC37, de knop op een frontplaat heeft haar buitenkant als doel (`kern/instructie/greep.ts`); BC2c, de vouwbeelden van het buitenvel van de bak van zo'n doos kiezen de camera met zicht (O5-1, V406; de oude ontwerpen en BEKEND_094 blijven).
  - GV8, BV6 en B8 (`kern/handleiding.ts`, punt 3 van de controle): niet veranderd. De vrijstelling geldt alleen voor het lusje en de knop, en alleen tegenover de samenvoegingen tot en met frontplaat passen van hun lade. B8 eist dat zij ná frontplaat passen liggen, dus ook ná een bakje of schot in de lade (LR1). De oude, smallere vrijstelling maakte LR1 met B8 altijd rood. Test: een andere stap van de lade na zo'n samenvoeging blijft een fout van GV8.
  - Snapshot (W4): `tests/referenties/matrix-088.json`: de hashes van `modulair-lade-001` … `033` opnieuw (andere combinaties), 2 nieuwe ids (`034`, `035`), de 4 ids van de kaart ladekastje opnieuw, en `modulair-reeks086-029@standaard` (V474, een LK-groep: 2 bekende BC2b minder; `HERSCHREVEN_095` met de reden); `tests/referenties/modulair-ladekastje.json` opnieuw (stap 3 "bak buiten bekleden": een vouwbeeld met een andere camera, één beeld van achter minder). De andere 1521 oude hashes zijn gelijk. Volle matrix (`npm run test:matrix`): 1561 ontwerpen in 855 s.
  - Nog rood in de matrix (3 ontwerpen, gemeld): `modulair-lade-013@klein` en `-031@klein` (BC19), `-016@klein` (BC41). Het buitenvel van de bak is een strook (een kast: scharnier of Magneetdoos) bij een LK-groep van 3 met een volle opening. De wand C2 hangt in de vouwreeks via de smalle onderrand onder de opening en komt scheef te liggen. Dit is V276; V474 herstelde alleen het kruis.

## 0.9.4 – 21 december 2026 – bouwplan 0.9, ronde 0.9.3 (vrije vorm)

Bouwplan 0.9, ronde 0.9.3 (stappen A t/m I, branch `0.9.4-vrije-vorm`, gemaakt van `0.9.3-dek-deur-wand`; VO1): één vorm voor elke opening (het vrije gat in een wand of schot, het venster met een vorm, het SVG-pad overal), de acrylspiegel, het plateau van grijsbord met een bed of een door, de maat van het voorwerp, en BC2b per beeld (regels VV1–VV7, SPI1–SPI3, BE1–BE5, VM1–VM4 en O5-1 in 27.27 van het regeldocument; besluiten V363–V437 in 27.28, akkoord bij STOP 1, 2 en 3). De regels gelden voor de kaarten met `herzien` (modulair en Magneetdoos). **Een bestand van 0.8.8 opent met dezelfde uitvoer (G21). De oude kaarten veranderen niet (G22), met één uitzondering waarvoor de gebruiker akkoord gaf bij STOP 1 (V368): "Inzet met eigen vorm" toont in beeld 5b de echte omtrek van de ingelezen vorm.** De 30 oude PDF's (1477 pagina's) hebben dezelfde tekst als in 0.9.2 en 0.9.3. De matrix: 1522 ontwerpen, rood: geen.

**Versie:** 0.9.4 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock` (test B15).

**Snapshots, veranderd met naam en reden (W4):**
- `tests/referenties/modulair-inzetEigen.json`: de hash van het beeldmodel (VV7, V368; en V437). De stuklijst en de stappen zijn gelijk.
- `tests/referenties/matrix-088.json`:
  - 28 hashes van de ontwerpen met een ingelezen vorm in een inzet (V368, V437): `modulair-inzetEigen@standaard`, `@klein` en `@groot`, `modulair-vb-inzetEigen@standaard`, en 24 × `modulair-svg-…`;
  - 46 nieuwe ontwerpen: 35 × `modulair-vv-…`, de kaart `vrijeVorm` (3 maten en `modulair-vb-vrijeVorm`), en 7 varianten van de kaart (`modulair-vv-kaart-…`, `matrix094Kaart`).
  - De hashes van alle andere ontwerpen zijn gelijk.
- Nieuw: `tests/referenties/modulair-vrijeVorm.json` (de kaart "Doos met grijpgat, bed en acrylspiegel").
- Herstel na stap I (V438–V442): `tests/referenties/modulair-vrijeVorm.json` (de zinnen van SO1 en PG1 met de maten op 0,5, V442; het bedvel in het gat, V439; "plaat PV1" bij het vel, V440; de hash van het beeldmodel) en de 46 hashes van 0.9.4 in `matrix-088.json` (35 × `modulair-vv-…`, 4 × de kaart `vrijeVorm`, 7 × `modulair-vv-kaart-…`), opnieuw geschreven. De 38 andere referenties en de 1476 andere hashes zijn gelijk (G22).

- **Herstel na stap I (V438–V442; tabel A van `docs/status/0.9.5-overdracht.md`, akkoord bij STOP R, "ja"):** het vel op de onderkant van een door-plateau en van een klep met een venster met een vorm ligt na het omdraaien bovenop de plaat, met zijn gat boven het gat (V438, O-094-13; `heleStukken`, `plaatsBasis` en `gatMiddens` in `kern/bekleding/vouwreeks.ts`). Het bedvel ligt in het gat, het midden op het midden en de lengte langs de lengte van de plaat (V439, O-094-15; `kern/instructie/bekleden/index.ts`). Is de plaat uit de zin "Leg vel … op PV1" in het beeld een geest, dan draagt het vel haar code ("plaat PV1"; V440, PH-094-2; `plaatUitZinOpVel` in `kern/instructie/stappen.ts`). Bij het omdraaien van een plateau staat "180°" buiten de boog (V441, PH-094-3; `BeeldPijl.hoekBuiten`, `pijlSvg` en `beeldSvg` in `teken/beeld.ts`; de hoek telt als tekst voor BC39). De getoonde maten van een vrij gat met een vorm gaan op 0,5, zoals een uitsnede (V204): plaatsmaten naar beneden, de maat naar boven, op het snijvel, in de stuklijst en in de zin; de vorm blijft exact (V442, PH-094-1, een regelvraag bij STOP R; `getoondeGatMaat` in `kern/bouwstenen/opening.ts`, `BeeldMaat.getoond`). PH-094-5 was geen fout (de grijze baan is het kale karton van PV1). Tests: `tests/h27-094-handleiding.zwaar.test.ts` ("Herstel na stap I"), `tests/h27-greep.test.ts` (V442), `tests/h27-094.test.ts`. De PDF's van de ronde in `docs/0.9.4/pdf/` en de contactbladen van `vrijeVorm` opnieuw. Een gat zonder vorm, een uitsparing, een rechthoekig venster en de oude kaarten veranderen niet (G22: 30 oude PDF's, 1477 pagina's, gelijk).
- **Opruimen in stap I (V437; O-094-1 … 3, O-094-16):**
  - "Inzet met eigen vorm", beeld 5b (`kern/instructie/inzet.ts`): x, y en b vormen weer één ketting vanuit de hoek (het linkse en het voorste punt van de omtrek), zoals in 0.9.2. Daardoor staan 35,5, 42 en 44 weer samen in de loep. Met V368 viel x buiten de loep.
  - Het regeldocument, alleen tekst:
    - de tweede regel KH4a heet KH4b (de handeling aan de binnenkant);
    - het voorbeeld van HS28 klopt met HS19 (V100 is niet gebouwd);
    - verouderde verwijzingen hersteld in 30.2, VN2, OP7, V51, IZ4, K6, SV7, SV9, V289 en 29.6.
  - Test: `tests/h27-094-bekleden.test.ts`.

- **Paginacontrole van stap H (V436):** de aftekentekening van het karton (`gatenOpVel` en `tekenAftekening` in `teken/aftekentekening.ts`): een vrij gat met een vorm en zonder eigen omtrek (het venster van een klep, VV6) heeft de omtrek van die vorm (VV2), niet de omvattende rechthoek; een rond gat heeft de maat "Ø 29". De naam van een plaat met een vrij gat staat niet meer onder het witte gat, maar tussen de bovenrand van de plaat en het gat. Een gat zonder vorm en een uitsparing blijven zoals ze waren (G22: de oude PDF's zijn gelijk). Test: `tests/h27-greep.test.ts`. De PDF's van de ronde in `docs/0.9.4/pdf/`, met contactbladen in `docs/0.9.4/contact/`; de paginacontrole in `docs/0.9.4/paginacontrole.md`.
- **Blinde lezer van stap G (MT57; V431–V435):** 50 beelden van zes ontwerpen (`docs/0.9.4/blinde-lezer.md`). Het vel op de onderkant van een plateau met een bed: eerst omdraaien, dan het vel, dan terugdraaien (V431, `aanzichtVan` in `kern/handleiding.ts`). Een vrij gat met een vorm: het uitgesneden stuk in die vorm en een zin die de vorm noemt, "een rond gat van Ø 20 mm" of "een gat in de vorm van een ovaal van 30 × 20 mm" (V432, `openingSnijden` in `kern/instructie/opening.ts`; nieuwe sleutels `beeld.openingSnijdenRond` en `beeld.openingSnijdenVorm`). Een vrije opening zonder inkepingen: "van hoek naar hoek" in plaats van "0 inkepingen" (V433). "Leg vel … op …": ligt het midden van het vel boven een gat, de plaat onder de omtrek van het vel; het bedvel op de onderste laag (V434, `kern/instructie/bekleden/index.ts`). Het bedvel: geen beeld "hoeken afknippen" (V435). De beelden en de hashes van de ontwerpen van deze ronde veranderen (W4: `modulair-vv-…`, de kaart `vrijeVorm`); open: O-094-13 (het vel onder een door-plateau), O-094-14 (de lijm van de steunen, MR23) en O-094-15 (de plaats van het bedvel bij drie lagen). Een tweede lezing van 15 herstelde beelden: 14 goed.
- **Herstel in stap G (V428–V430; O-094-9, O-094-10):** steunen plaatsen binnen in de bak (`snijTotZicht` in `kern/instructie/camera.ts`, vlag `snijTotZicht` uit `modulair.ts`, alleen herzien): haalt het beeld geen 60 % als de geest afdekt (BC2b), dan worden de delen die het doel het meest bedekken één voor één laag afgesneden, ook onder 15 % (V428; de kaart met een door-plateau: 58 %). Het vel op een plateau-laag (`heleStukken` in `kern/bekleding/vouwreeks.ts`): de rechte stukken rond een rechthoekige uitsnede hebben een prisma in hun vorm; wijzen hun vlaknummers op de samengevoegde doos een andere kant op, dan de vlaknummers als bij de bolle stukken (V429; het vel lag op de zijkant, BC19 2 %). KH4 (`geestTotZicht` in `camera.ts`, alleen herzien): haalt een beeld in geen camera en ook niet van achter 60 %, dan volgt het papier op een wand die een geest is die wand en wordt het deel dat het doel het meest bedekt een geest, tot 60 % (V430; "deksel binnen bekleden" in een lage deksel, met en zonder acrylspiegel). Nieuw in de matrix: `matrix094Kaart` (7 ontwerpen: de kaart met bed en door, rechthoek, ovaal en cirkel; de kaart in 220 × 120, klein). De matrix (1527 ontwerpen) is groen; de hashes van alle bestaande ontwerpen en de referenties zijn gelijk (G22); 7 nieuwe hashes in `tests/referenties/matrix-088.json`.
- **Matrix, kaart en snelheid (stap F; V419–V427):** de matrixgroep "vrije vorm" (MT53, V424): 35 paarsgewijze ontwerpen `modulair-vv-…` (maat, basis, gat, dek, acrylspiegel van de basis, plateau, voorwerp; `MATRIX094_ASSEN`, `paarsgewijs094` en `matrix094VrijeVorm` in `tests/helpers/composities.ts`); test `tests/h27-matrix-094.test.ts`; 39 nieuwe hashes in `tests/referenties/matrix-088.json` (de 35 en de nieuwe kaart in drie maten en als voorbeeld), de oude gelijk. Nieuwe kaart "Doos met grijpgat, bed en acrylspiegel" (MT55, V423; `vrijeVorm`, `preset.vrijeVorm`; 200 × 130 × 60; een rond grijpgat, een rechthoekig bed: met een ovaal bed duurde de kaart 1667 ms, O-094-11): referentie `tests/referenties/modulair-vrijeVorm.json` (de 38 oude byte-gelijk), in `npm run meet`. Herstel in de handleiding, gevonden met de matrix: een schot met een vrij gat ligt bij het bekleden plat met zijn prisma's mee gedraaid (V419, `prismaPlat` in `handleiding.ts`), het insnijden begint bij het laatste beeld met dat schot (V420, `opening.ts`) en de flappen van het schotpapier horen aan het hele schot (V421, `samenvoegen.ts`); een vrij gat buiten het midden van een plat liggend schot komt op het gat van het recept (V425, `liggend` in `opening.ts`); de lagen van een plateau worden samen een geest (BE5, `camera.ts`); een plateau "door" ligt omgedraaid voor de onderzijde (BE4, `handleiding.ts`); de stukken van een schot met een vrij gat zoeken samen één gastheer (VV4, `onderdelen.ts`; was een kring in de bouwvolgorde). Sneller met dezelfde uitkomst (V422): `stukNaden` (`kern/stuk.ts`) vergelijkt alleen vlakken met een gemeenschappelijke hoek en onthoudt de naden per groep blokken; `papierBuitenKarton` (`instructie/geometrie.ts`) slaat lichamen buiten de doos van een paneel over. De zichtbaarheid van een vlak (`kern/zicht.ts`, V426) rekent de diepte uit drie punten die in beeld niet op één lijn liggen: de onderkant van een laag van het bed was "zichtbaar" van onder (PZ3, kaart V423). INV5 verschuift elk bewegend blok één keer per stap (V427; `invarianten.ts`): 4,0 → 1,0 s voor de 35 ontwerpen. `tests/h27-matrix-094.test.ts` maakt elk ontwerp één keer (7,6 → 2,1 s; RS3: een nieuw bestand ten hoogste 5 s); `tests/h27-094-o51.test.ts` toetst `ook` met de Lege basisdoos (2,3 → 0,5 s; W1). UI: `hoofdmenu.spec.ts` (HM2) en `templatekeuze.spec.ts` (8.1, TN1) tellen de nieuwe kaart (16 in Modulair, 36 in totaal). Snelheid: `docs/0.9.4/snelheid/cloud-f*.json`, de code van de nulmeting op dezelfde machine in `nulcode-f/` (CL18).
- **Handleiding (stap E; V415–V418):** de recepten van 27.27. Een vrij gat in een wand of schot en een venster met een vorm: na het buitenvel het papier vanuit het midden insnijden (`beeld.vrijInsnijden`, met het aantal inkepingen en de flap) en per zijde van de omtrek omvouwen (`beeld.vrijOmvouwen`; `vrijPapierInsnijden` in `kern/instructie/opening.ts`); het werkstuk staat zoals in het laatste beeld. De acrylspiegel: een eigen stap (soort greep) direct vóór het eerste binnenvel, met lijm en leggen (`acrylBeelden` in `instructie/greep.ts`), in de beelden blauwgrijs met witte glansstrepen (`glans` in `teken/beeld.ts`), een staal in de legenda (acht stalen: een kleiner vak) en de maat bij "nodig". Het plateau: de stap "lagen lijmen" in plaats van het skelet (`instructie/plateau.ts`: per laag lijm en leggen, dan drogen onder gewicht; geen stap bij één laag), het bovenvel in het gat (bed: langs de wand en op de bodem, `beeld.plateauBedVouwen`; door: om de rand) en "plateau plaatsen" recht van boven (`beeld.plateauInVak`). Voor de vouwreeks en de controles BC19 en BC41 zijn de gelijmde lagen één plaat; een wand met een vrij gat vouwt het binnenvel tegen één doos (de bolle stukken samen, `heleStukken`), en BC15 telt de stukken van een plaat met een vrij gat samen. Nieuwe teksten (nl en en): `hkop.plateauLagen`, `huitleg.plateauLagen`, `beeld.plateauLaagLijm`, `beeld.plateauLaagLeggen`, `beeld.plateauDrogen`, `beeld.plateauInVak(ken)`, `beeld.plateauBedVouwen`, `beeld.vrijInsnijden(Maten)(In)`, `beeld.vrijOmvouwen(In)`, `hkop.acrylspiegel`, `huitleg.acrylspiegel`, `beeld.acrylLijm`, `beeld.acrylLeggen`, `rolkort.acrylspiegel`, `hulp.acrylspiegel`, `legenda.acrylspiegel`. Alle nieuwe ontwerpen (`tests/helpers/ontwerpen-094.ts`, 13) zonder tellende melding van de beeldcontroles. Test: `tests/h27-094-handleiding.test.ts` (volgorde) en `tests/h27-094-handleiding.zwaar.test.ts` (beelden en controles, in `npm run test:zwaar:boxbuilder`).
- **Bediening en 3D (stap D; W16, MT56, V414):** de kern geeft de keuzes (`kern/modulair/bediening.ts`): `gatKeuzes` (per zijde een chip met een beginvoorstel, `gatVoorstel` in `cellen.ts`: een cirkel Ø 20 midden in het deel van de cel; het schot aan die zijde als er een is), `acrylspiegelKeuzes` (klep, dekseltje, deksel F of K3; de dikte berekend of vast), `plateauKeuzes` (bed · door, 1 · 2 · 3 lagen, de maten) en `voorwerpKeuzes` (grijs zonder voorwerp: `weiger.voorwerpGeen`). Eigenschappen: in Cel de vrije gaten (vorm, midden, maat, weg) en het voorwerp met "Maat van het voorwerp"; in Dek de acrylspiegel en de vorm van het venster; in Basisdoos de acrylspiegel; een nieuwe groep Plateau. De werkbalk krijgt het gereedschap Plateau (Z, nieuw icoon `img/icons/ui/plateau.svg`); de module plateau is `vrij`. Opbouw toont het plateau, de vrije gaten en de acrylspiegel. In 3D krijgt de acrylspiegel een eigen kleur (`ACRYL` in `drie-d/kleuren.ts`). Herstel: de kern kopieerde een vorm, gat of voorwerp met `structuredClone`; met het reactieve ontwerp van de UI (een proxy) faalde dat. Nu een gegevenskopie (gereedschap, `klepGereedschap`, `modules.ts`, `plateau.ts`). De lijsten van de gereedschappen in `h27-achterstand-086`, `h27-bediening-g` en `h27-094-plateau` noemen nu het plateau. Test: `tests/h27-094-bediening.test.ts`; UI: `tests/ui/vrije-vorm-094.spec.ts` (schermbeelden in `docs/0.9.4/png/studio/`).
- **Bekleden van een vrije opening (VV3, V365; BE4, V383):** `vrijeOpening` en `vrijGatLijnen` in `kern/bouwstenen/opening.ts`: één flap rondom (V33, V44; met de diepte van het plateau), inkepingen langs een boog (⌈lengte ÷ 5⌉, loodrecht op de rand, tot 1 van de rand), een snede naar elke hoek onder 180°, een inkeping op de bissectrice tot t bij een hoek boven 180° en de binnenrand. Een rechthoek zonder draai blijft OP6; de halve maan en de duimuitsparing blijven BK4. De strook rondom (`bekleding/vormen.ts`) kent een gat met een vorm (`Opening.vorm`). Test: `tests/h27-094-bekleden.test.ts`.
- **Vrij gat in een wand of schot (VV4, VV5, V366, V379, V380, V386):** `Niveau.gaten` in de kern; OP3 op de omvattende rechthoek (8 tot de rand, 10 tot een ander gat, minstens 20) met de weigeringen `gatRand`, `gatKlein`, `gatDeur`, `gatVorm` en `gatPlaats`; het gereedschap `gat`. In 3D één plaat uit bolle stukken zonder naad rond de omtrek; in de stuklijst "met gat (cirkel) 30 × 30" (een rechthoek blijft "met gat l × b", OP4). De uitslag gebruikt de bouwsteen van VV3; de aftekentekening en het snijoverzicht tekenen de echte omtrek. Test: `tests/h27-094-gat.test.ts`. Na het nakijken: OP3 toetst een veelhoek (of SVG-vorm) met de omvattende rechthoek van haar punten, en een omtrek met minder dan 3 punten of zonder oppervlak is `gatKlein`; de plaat WG#/SO# neemt alleen de magneetinkepingen van haar eigen blok mee (MG20); voorstel `gatSluiting`: geen vrij gat in de voorwand van de basis magneet (magneten, folie of lus); het snijoverzicht draait een vrij gat in een staande plaat echt 90° (geen spiegeling).
- **Venster met een vorm (VV6, V367):** `DekVenster.vorm` (met straal, punten, bron) in de klep, het dekseltje en de dichte bovenkant. x en y blijven de hoek van de omvattende rechthoek (V189); VN2 en VN5 rekenen met die rechthoek; de folie blijft de rechthoek + 2 × 10. Het karton heeft een gat met de vorm (stuklijst "met gat (ovaal) …"), het bovenvel het recept VV3, het binnenvel een gat dat de vorm volgt, 1 groter rondom (`verschuifOmtrek` +1). In 3D bolle stukken rond de omtrek (zoals het vrije gat). Het gereedschap Venster neemt de vorm mee. Een venster zonder vorm (of met de vorm rechthoek) blijft precies zoals het was.
- **Acrylspiegel (SPI1–SPI3, V369–V371, V378, V381, V384, V385):** `Dek.acrylspiegel` (klep, dekseltje) en `Modulair.acrylspiegel` (het deksel F of K3; ook de basis magneet), in `kern/modulair/module/acrylspiegel.ts`. Standaard de plaat − 20 rondom en 1 dik; rondom ten minste 15 en 5 van het scharnier, het lipje, de knop en de magneet (kader `spiegelRand`); geweigerd op een schuifdeksel, een vast dek, een valse bodem en een tussenbodem (`spiegelDek`), met een venster (`spiegelVenster`) en met een knop op een dekseltje (`spiegelKnop`). Het binnenvel krijgt een venster van 3 kleiner rondom, ook bij F (`deksel.binnen`) en K3 (het gedeelde binnenvel). De deksteun blijft; een module onder het dek (DK8) en elk dek onder het deksel van de basis met een acrylspiegel liggen d lager (knop en acrylspiegel tellen op); niet in `Dek.dikte`; klepstop en vrije hoek van de eigen klep gelijk. In 3D een blok (groep `acrylspiegel`) dat de plaat volgt; in de stuklijst "Acrylspiegel (rechthoek) 35,5 × 45 × 1". Gereedschap `acrylspiegel` (pad "" voor het deksel); zonder deksel bouwt de basis de acrylspiegel niet: het veld blijft (zoals de klepstop) en het bouwen meldt `acrylspiegel-basis`; het deksel weer aan zet haar terug. Test: `tests/h27-094-spiegel.test.ts`.
- **Herstel na nakijken (VV6, SPI1–SPI3, V381, V384):** een venster met een vorm wordt ook getoetst op de omvattende rechthoek van zijn omtrek; een omtrek met minder dan 3 punten of zonder oppervlak is `vensterRand` (melding `venster-rand`). Een acrylspiegel die niet gebouwd wordt (venster, `spiegelRand`, een melding bij F of K3) zet niets lager. Een acrylspiegel van F of K3 die een schot, een module of een geleider eronder zou raken: melding `acrylspiegel-ruimte` (de doos zoals zonder acrylspiegel), weigering `spiegelRuimte`. Klep ↔ dekseltje houdt de acrylspiegel. Tekst van `melding.acrylspiegel-rand` met `{min}` en de tweede oorzaak.
- **Plateau van grijsbord (BE1–BE5, V372, V373, V379, V380, V382, V383, V387):** nieuwe module `plateau` (`Niveau.module`, `kern/modulair/module/plateau.ts`) in een cel van de doos met een vloer: 1, 2 of 3 lagen grijsbord op steunen rondom, met een bed (de onderste laag vol) of een gat door alle lagen. De plaat is de netto maat − 2 × 1,0 − 2p (naar beneden op 0,5), het gat het voorwerp + 2 × speling (1,0, vrij te geven) + 2p (naar boven op 0,5), standaard in het midden (V380). De bovenkant P volgt BE3; de steun P − p − (n × t + 2p), naar beneden op 0,5; lager dan 5 vervalt de steun. De steunen rondom krijgen de id `steunen.plateau.<gast>.<vak>.<niveau>` en hun codes komen na die van de gewone steunen. Karton PV# (volle laag) en PG# (laag met gat, stuklijst "met gat (afgerond) …"); in 3D bolle stukken rond het gat (groep `plateau`). Bekleding: `plateau.boven` (VV3 met de diepte van het bed of n × t, V383), `plateau.bedvel` (bed) en `plateau.onderzijde`. Weigeringen en kaders `plateauCel`, `plateauLagen`, `plateauHoog`, `plateauGat` en `celPlateau`. Gereedschap `plateau` (standaard bed, 3 lagen); in het register als `proef` (de bediening volgt in stap D). Test: `tests/h27-094-plateau.test.ts`; de lijsten van het register in `h27-achterstand-086`, `h27-bediening-g` en `h27-modules` hebben het plateau erbij.
- **Plateau, herstel na nakijken (BE1, BE2, BE4, BE5; voorstel bij V372):** geen plateau in een cel met een deurtje en geen deurtje in een cel met een plateau (de aanslag DT5 botste met de steunen rondom: weigering `celDeur` en `celPlateau`, uit een bestand het kader `plateauCel`, en dan geen plateau in 3D). Het bedvel heeft de vorm van het gat, naar binnen verschoven (`plaat.omtrek` van een `vrij-plaat` zonder omslag, `velMetOmtrek`); bij een cirkel past het nu op de bodem van het bed. Plateaus met een andere steun of bovenkant P zijn een andere soort (eigen onderdeel en eigen uitleg). Een uitsnede zonder oppervlak is geen gat. Het gereedschap neemt p uit de instellingen (`dikten`). Tests in `tests/h27-094-plateau.test.ts` (ook de flap 19 en 17,25 op de echte uitslag en de eigen ruimte).
- **Maat van het voorwerp (VM1–VM4, V374, V375, V388, V389):** `Vak.voorwerp` en `Vak.voorwerpMaat` werken in de kern (`kern/modulair/voorwerp-maat.ts`). De vraag van een vak: het voorwerp + 2 × 1,0 + de marge van de inhoud (leeg 0, inzet 13, plateau 4p + 18), naar boven op 0,5; de hoogte het voorwerp + 3 (bed + t + 2p). Het voorwerp schrijft bij het bouwen `vastMm` van zijn vak en zijn rij (niet in het bestand, V389); de doos groeit tot de vraag en krimpt niet (Li, Wi, Hi = de grootste van invoer en vraag, V375); de hoogte groeit alleen voor het bovenste niveau (V388). In een losse bak loopt de keten naar boven (VM4: de ruimte, de bak, de cel, de doos). Meldingen `voorwerpRij`, `voorwerpKruis`, `voorwerpLosseWand`, `voorwerpNiveau` (met `pad` in de waarden: de cel, of bij `voorwerpRij` de ruimte, zodat een vak in een losse bak niet met een vak van de doos samenvalt); het gereedschap `voorwerp` en `zetDoosMaat` (weigering `voorwerpMaat` onder de vraag). Zonder de keuze verandert er niets (hetzelfde ontwerp-object, G22).
- **Maat van het voorwerp, vervolg (V405, V391, V404 g):** een vrij vak met inhoud vraagt meer dan vmin (V405): met een losse bak of eigen ruimte de keten van VM4 met vmin per binnenvak (de Naaidoos met een voorwerp in vak 2: vak 1 ten minste 26,9, de bak 20,5); met een deurtje of lade ten minste de kleinste maat volgens zijn kaders (herstel na nakijken: niet de maat bij de ingevoerde Li en Wi, die groeide mee met de doos, zodat de greep op een wand niet terug kon naar een maat die goed was; de Doos met luikjes met een voorwerp in vak 1: het deurtje 28,5, Li 280,5). Ook een leeg vrij vak houdt dan ten minste vmin. Krijgt zo'n vak naar aandeel minder, dan houdt het bij het bouwen zijn ondergrens als `vastMm` (afgeleid, niet in het bestand). `voorwerpMaat` is geen kadercode meer (V391); `melding.kader-voorwerpMaat(.remedie)` is uit nl.json en en.json gehaald, de weigering `weiger.voorwerpMaat` van `zetDoosMaat` blijft. `voorwerpKruis` en `voorwerpLosseWand` gelden ook voor het buitenste vak van een losse bak of eigen ruimte met een voorwerp (V404 g): dan doet de keuze niets, ook niet in de bak.
- **Maat van het voorwerp, de kleinste maat van een vrij vak met inhoud (V408, V409):** ook een vrij vak met een dek (niet vast), een inzet, een plateau of een vrij gat vraagt ten minste de kleinste maat volgens zijn kaders (KP9 klep 30, SPI1 spiegelRand, IZ13 inzetPlateau, IZ8 inzetRand, OP3 plateauGat en gatRand), op 0,5, zoals een deurtje of lade (`KADER_INHOUD` in `voorwerp-maat.ts`). De Doos met luikjes met een voorwerp van 220 × 60 × 80 op vak 2 gaf `weiger.klep` (de klep 17,5); nu de klep in vak 1 32,5 (de plaat 30), het deurtje 28,8, Li 288,5, kaders leeg. Een klep of dekseltje naast het voorwerp in de Lege basisdoos: Li 257,5; een inzet: 266; een plateau met het flesje: 369,5; een vrij gat Ø 30 op x 60 in vak 1: 306. V409 nagelopen (een losse wand naast de bak: binnen geen afgeleide maat, de melding blijft); test erbij. Oude ontwerpen en referenties veranderen niet (alleen met `voorwerpMaat`).
- **Plateau, vervolg (V403, V402):** `plateauHoog` bij een bed rekent met de echte bovenkant P, ook als de steun vervalt (`plateauTeHoog` in `kern/modulair/module/plateau.ts`): geweigerd als P − diepte + h hoger is dan Hc − 3. De Naaidoos, vak 2, bed met 3 lagen: een voorwerp van 95 hoog (≤ Hc − 3 = 96,8) legt het plateau op de vloer (P = 6,4), de bovenkant komt op 97,4: nu `plateauHoog`; 94,4 past precies. Tekst (W4): de reden van `weiger.plateauHoog` (nl en en) noemt nu de bovenkant van het voorwerp, die minder dan 3 mm onder de bovenkant van de cel komt (niet meer "hoger dan de cel min 3 mm", wat bij een vervallen steun niet klopte); de remedie blijft. Door blijft h ≤ Hc − 3. V402 nagelopen: alles was al gebouwd; tests erbij voor de fase van de vlakken, de begintoestand van het gereedschap en de speling. Test: `tests/h27-094-plateau.test.ts`.
- **Vrij gat, vervolg (V398, V397):** een vrij gat ligt binnen het deel van de plaat dat bij zijn cel hoort (de breedte van het vak, de hoogte van het niveau), ten minste 8 van de aansluiting van een schot, steun, deksteun, richel of geleider en ten minste 10 van de magneetinkeping van een ladevanger in dezelfde plaat; anders `gatRand` (na de andere weigeringen, `metCelDelen` in `kern/modulair/cellen.ts`). Een gat in een doorlopend schot met aan de andere kant meer vakken krijgt geen `gatPlaats` meer. MG9: de inkepingen van een ladevanger in een plaat met een vrij gat meten vanaf de rand van de hele plaat en tellen de platen (niet het stuk). V397 nagelopen: "WG1 Wand met gat 204 × 72 met gat (cirkel) 30 × 30" op het voorblad. Test: `tests/h27-094-gat.test.ts`. Na nakijken: in een schot rekent de toets van 10 met het midden van de inkeping zoals de stuklijst het afrondt (op 0,5 vanaf het begin van het schot), en een gat in een schot meet x vanaf het begin van het schot van welke kant de cel ook ligt (V380, zoals de stuklijst en 3D; was gespiegeld bij een cel rechts of achter het schot).
- **Plateau en vrij gat, vervolg (V410, V411):** `plateauHoog` ook als de echte bovenkant P hoger komt dan Hc − 1,0 (BE3), bij bed en door, ook zonder voorwerp: de Lege basisdoos met Hi 7,2 (Hc 7,0), 3 lagen: de steun vervalt, P = 6,4 > 6,0; Hc 7,4 past precies. Een vrij gat houdt ten minste 8 van de magneetsteun en het magneetvlak van een klep of dekseltje (V151, tegen de plaat aan de vrije zijde; in de Lege basisdoos met een klep met magneet is de wand voor helemaal bezet), van de kop van de aanslag van een deurtje (DT5, als zij tot het schot loopt) en van de onderkant van een tussenbodem of vast dek (alleen een gat eronder; in een schot ook die van het vak aan de andere kant); de geleider van een losse wand telt met haar papier. De magneetinkeping van de ladevanger van een lade in een eigen ruimte telt mee (10) als haar achtergrens een plaat van de doos is. De scharniersteun van een klep was al een drager (test erbij). Test: `tests/h27-094-gat.test.ts`, `tests/h27-094-plateau.test.ts`.
- **Plateau en vrij gat, slot (V413):** de steunen rondom een plateau (BE5) zijn dragers voor een vrij gat in de wand of het schot erachter (in de Lege basisdoos met een bed van 3 lagen, steun 60, zijn B1, B2 en C1 helemaal bezet). De reden en de melding van `plateauHoog` noemen nu beide grenzen (het voorwerp 3, het plateau 1). Test: `tests/h27-094-gat.test.ts`, `tests/h27-094-plateau.test.ts`.
- **Bekleden van een vrije opening, vervolg (V395, V394, V393):** een inkeping loopt van de binnenrand tot 1 van de rand; raakt zij de binnenrand niet (een boog scherper dan de flap), dan loopt zij tot de middensnede: het punt dat even ver van haar eigen rand ligt als van de rest van de rand (`vrijeOpening` in `kern/bouwstenen/opening.ts`). Een inkeping staat loodrecht op de boog (de normaal tussen die van de einden van de zijde in; op de aansluiting op een rechte rand de normaal van die rand); ook een snede naar een hoek (V46) stopt op de middensnede. Met een binnenrand verbindt de middensnede alleen de einden die de binnenrand niet raken, en het eind dat het dichtst bij de binnenrand ligt met de dichtstbijzijnde hoek ervan. KL1 met de ovaal 35,5 × 45 (f 17): 8 inkepingen 16, aan elke punt 9 korter (13,0; 2 × 13,3; 2 × 14,1; 2 × 15,0; 2 × 15,8), de middensnede op de lange as van 3,9 tot 8,5 van het midden; het gat van het plateau 122,5 × 42,5 (r 5), bed (f 19) en door (f 17,25): alle 12 inkepingen 4, de middensnede van het middelpunt van elke hoekboog naar de hoek van de binnenrand (19,8 en 17,3). V394: een veelhoek (niet alleen een SVG-vorm) volgt de regel van afwijking en draai. V393 nagelopen: gebouwd zoals beschreven. Test: `tests/h27-094-bekleden.test.ts`; `tests/h27-094-spiegel.test.ts` telt de inkepingen van de ovaal opnieuw. Na nakijken: een boog met r ≤ 1 (geen inkeping) houdt zijn middensnede naar de hoek van de binnenrand, zodat de flappen loskomen; de einden van beide kanten van een boog vallen op de middensnede samen (binnen 0,01, op het snijpunt van de inkepingen), zodat elke middensnede één keer getekend wordt (KL1: 10 middensneden, samen 9,2; het plateau: 4).
- **BC2b per beeld (O5-1, V376, V390; O-093-12):** nieuwe controle `bc2c` ("BC2b per beeld", `kern/instructie/controle.ts`): een beeld dat BC2 of BC2b niet haalt, telt alleen als zijn eigen beeld van achter (het volgende beeld van de stap, `vanAchter`, zelfde soort en groep) 60 % haalt. BC2 en BC2b blijven zoals ze zijn; BC2c meldt alleen wat de strengere regel méér vindt en staat buiten `BC_EXTRA` en `CONTROLES`, dus de matrixhashes en de nullijnen veranderen niet (G22). Wat BC2c in de oude ontwerpen vindt, staat als `BEKEND_094` in `tests/fixtures/0.9.4/bekend-094.json`: 38 bevindingen in 14 ontwerpen (13 van de matrix, de bakkentoren), alle in een bekleedstap; per beeld in `docs/0.9.4/o51-telling.md`. De matrix (`tests/h27-matrix.zwaar.test.ts`) en de oude kaarten (`tests/composities.zwaar.test.ts`) toetsen BC2c. Camera (alleen `herzien`): het beeld "steun plaatsen" kiest zijn camera op de meting van BC2b (`kiesZicht`, zoals V312); in de kaart Doos met luikjes met hoogte 70, maat groot, was dat 59 %. Geen enkel beeldmodel van de matrix verandert. V100 (HS19) is één keer geprobeerd en niet gebouwd (zie het verslag van stap C).
- **VV7 (V368):** in de inzet toont het beeld "uitsnede snijden" van een ingelezen vorm (bron "svg") de echte omtrek in plaats van de omvattende rechthoek; de maten x, y, l en b beginnen op de uiterste punten van de omtrek, met een korte peillijn (BC37).
- **Snapshots (W4), veranderd met naam en reden (VV7, V368):** `tests/referenties/modulair-inzetEigen.json` (de kaart "Inzet met eigen vorm": de hash van het beeldmodel; de stuklijst en de stappen zijn gelijk); `tests/referenties/matrix-088.json`: 28 hashes van ontwerpen met een ingelezen vorm in een inzet (`modulair-inzetEigen@standaard/@klein/@groot`, `modulair-vb-inzetEigen@standaard` en 24 × `modulair-svg-*`). Daarvan verandert alleen het beeldmodel, behalve bij `modulair-svg-009@standaard`: daar valt de bekende BC39 (4, V294, O-091-1) weg. Alle andere hashes en de 37 andere referenties zijn gelijk (G22).

## 0.9.3 – 19 december 2026 – bouwplan 0.9, ronde 0.9.2 (dek, deur en wand)

Bouwplan 0.9, ronde 0.9.2 (stappen A t/m I, branch `0.9.3-dek-deur-wand`, gemaakt van `0.9.2-materiaal`; VO1): de klepstop, de valse bodem, het schuifdeksel, de valklep, het deurtje in een schot en de losse tussenwand, met lint en geleider als bouwstenen (regels LI1–LI2, GL1, KT1–KT4, VZ1–VZ4, SF1–SF4, VL1–VL3, DH1–DH4 en LW1–LW4 in 27.25 van het regeldocument). De regels gelden voor de kaarten met `herzien` (modulair en Magneetdoos). **Een bestand van 0.8.8 opent met dezelfde uitvoer (G21); de oude kaarten veranderen niet (G22): de 37 oude referenties zijn byte-gelijk, de matrixhash van elk bestaand ontwerp is gelijk en de 794 pagina's van de oude kaarten zijn gelijk aan 0.9.2.** Bij STOP 1, STOP 2 en STOP 3 (18 en 19 december 2026) heeft de gebruiker de voorstellen overgenomen (V316–V330, V331–V347 en V348–V355; V335 is vervallen). Geen nieuwe bibliotheken (W7). Details per stap: `docs/changelog/0.9.3-dek-deur-wand.md`; de stand, de metingen en de open punten: `docs/status/0.9.3-dek-deur-wand.md`.

**Versie:** 0.9.3 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock` (test B15).

- **Lint en geleider (LI1–LI2, GL1):** nieuwe bouwstenen. Het lint staat in de stuklijst onder Linnen; het lusje van lint gaat zoals het lipje (V342).
- **Klepstop (KT1–KT4):** twee linten houden een klep op 100° (V316–V318). Ook voor het deksel K3 van de basis scharnier (V349). 3D: de linten bewegen mee. De handleiding zegt waar elk eind komt, onder "Let op" (V343, V350, V353). De onderzijde van de klep komt als laatste, met de doos op de kant van het scharnier (V320, V348).
- **Valse bodem (VZ1–VZ4):** een losse plaat VB op steunen, aan twee kanten bekleed, met een lusje van lint.
- **Schuifdeksel (SF1–SF4):** het deksel SH schuift tussen de geleiders GE; de wand aan de schuifkant is lager. De chip kiest de eerste buitenwand die kan (V334); niet naar achter bij de basis scharnier of magneet (V344). De uitsparing van de lage wand laat geen strook onder 8 mm staan (V355).
- **Valklep (VL1–VL3):** een deurtje met het scharnier onder of boven; onder standaard met een klepstop, anders de melding `klepValt`.
- **Deurtje in een schot (DH1–DH4):** het schot wordt een plaat met een gat (SG, V332), in stukken gesneden (V345); het deurtje draait tot 90° (V326). De knop op het open deurtje (V346, V352).
- **Losse tussenwand (LW1–LW4):** de wand TW tussen vier geleiders GW, met een lusje; in Opbouw en in "Uit elkaar".
- Gereedschappen Klepstop en Losse wand; chips in Eigenschappen en in de optiezone van Klep en Deurtje.
- **Nieuwe voorbeeldkaart in de groep Modulair: "Doos met klepstop, valklep en geheim vak"** (`dekDeurWand`, 240 × 90 × 60).
- De matrix kreeg de groep "dek, deur en wand" (64 ontwerpen); samen met de kaart 68 nieuwe hashes. Matrix: 1472 van 1472.
- **Snapshots (W4), nieuwe referenties met naam en reden:** nieuw `tests/referenties/modulair-dekDeurWand.json` (de nieuwe kaart); `tests/referenties/matrix-088.json` 68 hashes erbij (de nieuwe groep en de kaart), 0 veranderd.
- Blinde lezer: `docs/0.9.3/blinde-lezer.md`. PDF's: `docs/0.9.3/pdf/` (7, met de Engelse `dekDeurWand-en.pdf`), contactbladen `docs/0.9.3/contact/`, eigen paginacontrole `docs/0.9.3/paginacontrole.md`. Schetsen: `docs/0.9.3/schets/`.
- Nieuwe tests: `tests/h27-093.test.ts`, `tests/h27-093-kern.test.ts`, `tests/h27-093-bediening.test.ts`, `tests/h27-093-handleiding.test.ts`, `tests/h27-matrix-093.test.ts`, `tests/ui/dek-deur-wand-093.spec.ts`. `npm test`: 6153 groen.
- **Herstel na stap I** (de open punten van 0.9.3, tabel A van `docs/status/0.9.4-overdracht.md`; de versie blijft 0.9.3; V356–V362, akkoord bij STOP R, "ja"):
  - V356 (O-093-13): de klepstop van de basis magneet zit op het deksel K3, zoals bij de basis scharnier; de voorklep K4 zonder lint.
  - V357 (PH-093-2): het klaar-beeld van de valse bodem en de losse wand zonder pijl en zonder oranje contour.
  - V358 (O-093-16): op een kartonvel van een herziene kaart ligt de naam van een smal deel niet meer over een andere naam (90° of ernaast).
  - V359 (O-093-15, PH-093-1): het lint van de klepstop staat in het eerste beeld van elke stap met een klepstop, met de maten; de zin noemt de klep met haar code ("op DE1").
  - V360, V361 (O-093-4): de duimuitsparing als greep van het schuifdeksel (lipje → knop → duimuitsparing), aan de rand van de schuifkant, met de bekleding aan twee kanten; niet samen met een magneet of een venster (kader `duimSamen`).
  - V362 (O-093-18): het bijschrift van een loep ligt niet op "Schaal 1:n" in het beeld.
  - O-093-8: drie zware tests naar `*.zwaar.test.ts` (T11 PDF per template, `m7-pdf`, de proef van HS2), ook in `test:zwaar:boxbuilder`; geen controle verruimd. `npm test`: 89–93 s (was 101–126 s).
  - **Snapshots (W4):** `tests/referenties/modulair-dekDeurWand.json` opnieuw (V356–V359: het lint in de beelden, de klaar-beelden); `tests/referenties/matrix-088.json`: 46 van de 68 hashes van de groep "dek, deur en wand" veranderd (V357–V359), 4 erbij (`modulair-ddw-duim-rechts/-links/-voor/-achter`); de 1404 oude hashes en de 37 oude referenties gelijk (G22). Matrix: 1476 van 1476.
  - PDF's in `docs/0.9.3/pdf/` opnieuw, met `ddw-duim.pdf` (nieuw); de 18 oude kaarten op papier gelijk aan 0.9.2 (794 pagina's).
- Open na 0.9.3 (na het herstel): de pijl bij "op de tafel" (O-093-14), de maten van een uitsparing over de snijmaten (O-093-3, O-092-9), de kleine punten PH-093-3 … 6, de blinde lezer en de paginacontrole van 0.9.2 (O-092-8, PH-092-1 … 13): ronde 0.9.6 (G22). De snelheid van de kaart `dekDeurWand` (RS2) op een trage machine.

## 0.9.2 – 18 december 2026 – bouwplan 0.9, ronde 0.9.1 (materiaal)

Bouwplan 0.9, ronde 0.9.1 (stappen A t/m I, branch `0.9.2-materiaal`): een eigen borddikte per deel (DI1–DI6), de looprichting (LP1–LP3) en tegenkasjeren (TG1–TG2; regels in 27.23 van het regeldocument). De regels gelden voor de kaarten met `herzien` (modulair en Magneetdoos). **Een bestand van 0.8.8 opent met dezelfde uitvoer (G21); de oude kaarten veranderen niet (G22), op de pijl ≋ van de looprichting na (LP2): geen tekst en geen maatgetal van een oude kaart is anders, en de matrixhash van elk bestaand ontwerp is gelijk.** Bij STOP 1, STOP 2 en STOP 3 (18 december 2026) heeft de gebruiker de voorstellen overgenomen (V297–V309, V310 en V313, V311–V315 en mat-007 als bekend). Geen nieuwe bibliotheken (W7). Details per stap: `docs/changelog/0.9.2-materiaal.md`; de stand, de metingen en de open punten: `docs/status/0.9.2-materiaal.md`.

**Versie:** 0.9.2 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock` (test B15).

- **Eigen dikte:** het gereedschap Dikte (toets A) op een losse bak, lade, steun, klep, dek, scharniersteun of deurtje: 1 tot en met 4 mm in stappen van 0,5. De maten, de bekleding (V310), 3D en de handleiding rekenen met de dikte van het deel; elke dikte krijgt eigen vellen grijsbord; NODIG noemt een eigen dikte ("3 mm dik", V314). De melding "de cel eronder is smaller" (`dikteCel`).
- **Looprichting:** per kartondeel en per papierdeel vast te zetten (x, y, vrij) in de panelen Grijsbord en Papier. Een pijl met ≋ toont de looprichting op de vellen, met een regel in de legenda (V306, V315); het snijoverzicht heeft de kolom "Loop". De melding "looprichting dwars".
- **Tegenkasjeren:** een vrije plaat groter dan 100 cm² die aan één kant bekleed is, krijgt de melding "Deze plaat kan krom trekken" met de knop "Tegenkasjeren": kraftpapier (de plaat min 2 mm rondom) in de stuklijst en een eigen stap in de handleiding.
- **Nieuwe voorbeeldkaart in de groep Modulair: "Doos met eigen dikten"** (een losse bak van 1,5 en een vast dek van 3 met kraftpapier).
- De matrix kreeg de groep "materiaal" (133 ontwerpen, met de nieuwe maat groot); twee ontwerpen met een gebrek van vóór deze ronde staan als bekend (V313, `BEKEND_092`).
- **Snapshots (W4):** nieuw `tests/referenties/modulair-materiaal.json` (de nieuwe kaart); `tests/referenties/matrix-088.json` 137 ontwerpen erbij, 0 veranderd.
- Blinde lezer: `docs/0.9.2/blinde-lezer.md`. PDF's: `docs/0.9.2/pdf/` (22, met de Engelse `materiaal-en.pdf`), contactbladen `docs/0.9.2/contact/`, eigen paginacontrole `docs/0.9.2/paginacontrole.md`.
- Nieuwe tests: `tests/h27-092.test.ts`, `tests/h27-092-kern.test.ts`, `tests/h27-092-lp2.test.ts`, `tests/h27-matrix-092.test.ts`, `tests/ui/materiaal-092.spec.ts`. `npm test`: 5874 groen; matrix 1404 van 1404.
- Open na 0.9.2: de maten van een uitsparing over de snijmaten (O-092-9, al zo in 0.8.7), mat-007 en mat-034 (O-092-4), en de punten van de paginacontrole (PH-092-1 … 13): de tabel "Open" in het statusbestand.

## 0.9.1 – 15 december 2026 – hotfix: SVG-pad als uitsnede

Hotfix 0.9.1 (stappen A t/m F, branch `hotfix-0.9.1-svg`): een eigen vorm uit een SVG-bestand als uitsnede van een inzet (F5, BL2, I16; regels SV1–SV11 in H29.9). **Geen bestaande uitvoer verandert (HG2): de referenties van alle kaarten en de matrixhash van elk ontwerp van 0.9.0 zijn gelijk; een bestand van 0.9.0 of 0.8.8 opent met dezelfde uitvoer (HG3).** Geen nieuwe bibliotheken (W7). Details per stap: `docs/changelog/0.9.1-svg.md`; de stand en de open punten: `docs/status/0.9.1-svg.md`.

**Versie:** 0.9.1 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock` (test B15).

- **SVG inlezen** in de uitsnede-editor: een bestand kiezen of tekst plakken (een heel bestand, één `<path>` of alleen `d`); alle padcommando's, transformaties en eenheden; een venster met voorbeeld, maat en naam; "Plaatsen" in het midden van het plateau, in één stap van ongedaan maken. Een vorm die niet gesloten is, zichzelf kruist, uit meer vormen bestaat of te veel detail heeft, wordt geweigerd met reden en remedie.
- **Te smal om te snijden:** een deel van een veelhoek smaller dan 3 mm krijgt een melding met de plaats in de editor (SV7).
- De vorm staat op de aftekentekening en in de print 1:1; de handleiding zegt "Snijd langs de mal (print 1:1)" met de omvattende rechthoek en zijn plaats (SV9; herstel na de blinde lezer, F-1). Op de print 1:1 staat "Leg de mal op de buitenkant." (V296, besluit van de gebruiker).
- **Nieuwe voorbeeldkaart in de groep Modulair: "Inzet met eigen vorm"** (een sleutel).
- De matrix kreeg de as "uitsnede uit SVG" (24 ontwerpen); twee bevindingen van BC39 in een bestaand recept staan als bekend (V294).
- Blinde lezer van de nieuwe kaart: `docs/0.9.1/blinde-lezer.md`.
- Nieuwe tests: `tests/h29-091.test.ts`, `tests/h29-svgpad.test.ts`, `tests/h29-svgpad-uitvoer.test.ts`, `tests/h27-matrix-091.test.ts`, `tests/ui/svg-091.spec.ts`.

## 0.9.0 – 14 december 2026 – bouwplan 0.9, ronde 0.9.0 (beeldtaal en sluiting)

Bouwplan 0.9, ronde 0.9.0 (stappen A t/m I, branch `0.9.0-beeldtaal`): de beeldtaal van de handleiding (het vouwsymbool, HT1–HT8) en twee sluitingen voor de Magneetdoos (pen en lus, magneetfolie). De regels gelden voor de kaarten met `herzien` (modulair en Magneetdoos); **de 19 oude kaarten veranderen niet (G22) en een bestand van 0.8.8 opent met dezelfde uitvoer (G21).** Bij STOP 1, STOP 2 en STOP 3 (14 december 2026) heeft de gebruiker de voorstellen overgenomen (V238–V257, V258–V276, V277–V286) en de inzet "van boven" laten bouwen (V287). Geen nieuwe bibliotheken (W7). Alle details per stap: `docs/changelog/0.9.0-beeldtaal.md`; de stand, de metingen en de open punten: `docs/status/0.9.0-beeldtaal.md`.

**Versie:** 0.9.0 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock` (test B15).

### Sluiting van de Magneetdoos (stap C, D, E: PN1–PN3, MF1–MF3)

- **Pen en lus** op de Magneetdoos (was alleen op o4): kern, het paneel en het gereedschap Sluiting, 3D en het recept in de handleiding. **Magneetfolie** als sluiting: twee stroken, de dikte vrij te geven (0,3 tot 1,5), op het bord of op het papier.
- Het gereedschap Sluiting is ook aan bij een modulaire doos met de basis Magneetdoos.
- Twee nieuwe voorbeeldkaarten in de groep Modulair: **Magneetdoos met pen en lus** en **Magneetdoos met magneetfolie** (MT55).

### De beeldtaal van de handleiding (stap E, G, H, I; alleen met `herzien`)

- **VT1, VT2: één vouwsymbool** voor elk vouwbeeld: de vouwlijn als streep-punt in de actiekleur en een boog die de hoek toont (een kwart voor 90°, een half voor 180°); gestreept als de pijl achter het vel langs gaat. De controle BC41 toetst elk vouwbeeld.
- **HT8: flappen haaks.** De plaat is dicht, met haar code en de maat van de flap; staat de plaat op haar rand, dan toont **de inzet "van boven"** naar welke kant elke flap vouwt (V287).
- **HT1** het gat onder een vel dat nog niet is ingesneden, is niet meer te zien. **HT2** het label "magneet" en een grotere stip. **HT3** een label ligt vrij van lijnen en van andere labels (1 mm); de lijn van een naam begint aan de rand van de tekst en eindigt op het dichtstbijzijnde stuk van het eigen deel. **HT4** het staal vouwkarton in de legenda. **HT5** de tijd naast het teken "drogen". **HT6** de vellen met voet en schaal, maten vrij van de velrand. **HT7** de silhouetten in NODIG op één schaal per kolom; de zin over de tafel.
- De legenda: "Vouw: om de streep-punt-lijn, zoals de pijl wijst. Gestreept: de pijl gaat achter het vel langs."; "Volgorde van de pijlen"; "Cirkel "van boven": de vouw recht van boven. Gestreept: de flap vóór het vouwen." (alleen als de handleiding het gebruikt, HS21).
- Een plaat met een vorm (de T van een aanslag) houdt die vorm als zij plat ligt (V278).
- De legenda noemt gestippeld papier ("Gestippeld: papier met bijna de kleur van karton", BT3) en magneetfolie ("Magneetfolie: de donkere strook; geel: het merk"), met een staal, alleen als de handleiding ze gebruikt (V288; antwoord van de gebruiker "regels in legenda").

### Snelheid

- De voorbeelden: 99 tot 120 % van de nulmeting in de cloud na stap I (grens 130 % en 1500 ms, RS2); `npm test` 70 s (grens 100 s, RS3); de matrix 337 s (grens 600 s, RS4). De export van StabApp is sneller (O7-1: 4143 ms, grens 5000). De generator van de vakindeling is sneller (O9-1); op de pc is `npm test` groen in 35,07 s (O9 en W1). Geen grens is ruimer gemaakt.
- **Op de pc (`pc-090`): 103 tot 140 % van v0.8.8 op dezelfde pc; vijf rijen boven 130 % (RS2 niet gehaald).** De labelproef van HT3 is sneller gemaakt met dezelfde uitvoer (een rooster voor de randen, eerst de omhulling van een stuk; de 1698 SVG's van de export byte voor byte gelijk). Tweede meting op de pc (`pc-090b`): 105 tot 133 %; alleen de Magneetdoos met inzet ligt nog boven 130 %. Oorzaak gevonden met een profiel van de pc: het beeldmodel werd trager als een voorbeeld na andere voorbeelden werd gerekend, door de vergelijking van hoeken in `kern/stuk.ts` (`stukNaden`). Die rekent nu met de hoeken als getallen op een rij, met dezelfde uitkomst; in de cloud met node 26 is de Magneetdoos met inzet nu 79 % van v0.8.8. **Derde meting op de pc (`pc-090c`): 82 tot 112 % van v0.8.8, grootste tijd 701 ms: RS2 gehaald.**

### Tests

- Nieuw: `tests/h25-090.test.ts`, `tests/h28-090.test.ts`, `tests/h25-stapg-090.test.ts`, `tests/h27-matrix-090.test.ts`, `tests/ui/sluiting-090.spec.ts` en de tests bij de stappen C–E (zie het changelog per stap).
- `npm test`: 5446 groen (0.8.8: 5122). Matrix: 1239 van 1239. Playwright: 210 groen. De referenties en de matrixhash zijn bij elke wijziging van een beeld opnieuw geschreven, met naam en reden (W4, `docs/changelog/0.9.0-beeldtaal.md`).

### PDF's

- Alle PDF's van de ronde in `docs/0.9.0/pdf/` (22), met contactbladen in `docs/0.9.0/contact/` (237) en de Engelse PDF `magneetPen-en.pdf`. De blinde lezer: `docs/0.9.0/blinde-lezer.md`; de eigen controle van elke pagina van twee kaarten: `docs/0.9.0/paginacontrole.md`.

### Open na 0.9.0

- Het recept van pen en lus in NODIG en een sleepbeweging als één stap in "ongedaan maken": ronde 0.9.1. De punten die al zo waren in 0.8.8: zie de tabel "Open" in het statusbestand.

## 0.8.8 – 13 december 2026 – bouwplan 0.8.8 (herstel en snelheid)

Bouwplan 0.8.8 (stappen A t/m J, branch `0.8.8-herstel`): alleen herstel en snelheid; geen nieuwe functie (FB1–FB4, G17). De uitvoer van de snelheidsstappen is gelijk (de matrixhash van 1150 ontwerpen, SD21–SD24). Bij STOP 1 (12 december), STOP 2 en STOP 3 (13 december 2026) heeft de gebruiker de voorstellen overgenomen (V200–V213, V214–V219, V221–V237; V220 vervalt); wat 0.8.8 niet herstelt, gaat naar 0.9 (regeldocument 27.10: F1–F11 en R1–R7). Geen nieuwe bibliotheken (W7). Alle details per stap: `docs/changelog/0.8.8-herstel.md`; de stand, de metingen en de open punten: `docs/status/0.8.8-herstel.md`.

**Versie:** 0.8.8 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock` (test B15).

### Snelheid (stap A, C, D; gemeten in stap I naast een nieuwe nulmeting op v0.8.7)

- **`npm run meet`** (SD1): de proef van de worker op de 14 voorbeelden, met de tijd per deel (template, beeldmodel, beeldcontrole, BC8, extra); schrijft `docs/0.8.8/snelheid/<naam>.json`.
- **De controle tijdens het ontwerpen** (SD7): 46 tot 65 % van de tijd van 0.8.7 (de Doos met venster 899 ms, was 1644 ms). Het raster per rij, een snellere orakeltoets en botsingstoets (SD14); de veelhoeken van een beeld één keer per run (SD13); SD15 (gelijke beelden één keer) niet gebouwd: er is niets te winnen.
- **Van wijziging tot oordeel** (SD8, SD19): een wijziging tijdens het rekenen breekt de oude vraag af; het oordeel komt na de rust van 400 ms en één rekentijd.
- **De tooltip van de chip Handleiding** (SD5) eindigt met **"Rekentijd: … ms"** ("Rekentijd: {ms} ms", sleutel `box.status.rekentijd`, nl en en).
- **`npm test`** 62 % van 0.8.7 (72 s; `isolate: false`, SD16); **de matrix** 19 % (280 s; `npm run test:matrix` in 4 delen, SD17); **de CI** 84 % (19,6 min), breekt een oude run van dezelfde branch af en slaat het bouwen over bij een push met alleen documenten (SD18); **de export** 84–89 % (Sieradendoos, Doos met venster).

### Herstel van maat, constructie en bediening (stap F: HS12–HS20)

- **HS12** Playwright EX5 op Linux (de naam van de download). **HS13** het paginanummer in het contactblad onder de pagina. **HS14** de straal in de uitsnede-editor toont de straal van de kern (5).
- **HS15** de maten van de inzet op het vel vouwkarton zijn veelvouden van 0,5 (de zijde naar beneden). **HS16** een opening tot de bovenrand: het gat in het buitenvel loopt tot de bovenrand. **HS17** steunen zonder papier krijgen geen skeletstap (O2).
- **HS18** het vel van een aanslag met uitstek volgt de vorm van de plaat (V221). **HS19** (V100) gesloten na drie pogingen (W10). **HS20** de inzet heet in zin en beeld met zijn code (VK1).

### Herstel van de tekeningen (stap G en H: HS21–HS28)

- **HS21** de legenda is compleet (BC35): de staal "Folie: doorzichtig", het symbool "meet na" in de onderdelenlijst. **HS22** het symbool "controleer" (vinkje in een cirkel) in elk proefbeeld (BC36). **HS25** elk deel dat te zien is, heeft zijn code (BC38); het snijbeeld toont elk exemplaar.
- **HS23** een maat heeft twee zichtbare einden (BC37): de middenlijn (streep-punt) en peillijnen. **HS24** een loep op een deel van een vlak (één lijmlip, "× 4"); de stip op een magneet ten minste 2 mm in de loep.
- **HS26** een label ligt vrij van symbolen, loep, pijlen, getallen en andere labels (BC39); de lijn van een naam eindigt op het eigen deel.
- **HS27** de staat van het werk: de ingesneden inkeping blijft te zien tot de magneet erin ligt; geen geestranden van een gat onder een vel dat nog niet is ingesneden (deels; de rest in 0.9, R1); de magneten in het proefbeeld van de ladevanger.
- **HS28** pijlen met een volgorde krijgen een nummer in een cirkel (BC40), met een regel in de legenda; de nummers raken elkaar niet.
- De legenda: streepjes zijn ook een snijlijn, streep-punt het midden van een deel; de kubus "Geen V of B: die zijde ligt onder of achter".

### Eigen paginacontrole (stap I)

- Het snijoverzicht in het Engels: de koppen "Thickness" en "Sheet" liggen niet meer over elkaar. Getallen in een maat in een zin in de notatie van de taal ("10 × 10 × 1.5"). In een Engels ontwerp "Folding board 350 g" en "Bottle" (was "Vouwkarton 350 g", "Flesje"); "Supplies" boven de magneten (was "Tools"). "Linnen" zonder "(linnen)" erachter.
- Alle PDF's opnieuw in `docs/0.8.8/pdf/`, met contactbladen in `docs/0.8.8/contact/` en de Engelse PDF `magneetInzet-en.pdf`.

### Tests

- Nieuw: `tests/h27-meet.test.ts`, `tests/h27-herstel-088.test.ts` (en `.zwaar`), `tests/h27-regeldocument-088.test.ts` (en `.zwaar`), `tests/h27-snelheid-d-088.test.ts`, `tests/h25-tekening-088.test.ts` (en `.zwaar`), `tests/h25-tekening-088-h.test.ts` (en `.zwaar`), `tests/h27-paginacontrole-088.test.ts`. Elke herstelregel heeft een test die op v0.8.7 rood was (MT45).
- `npm test`: 5122 groen (0.8.7: 5007). Matrix: 1150 van 1150. De referenties en de matrixhash zijn bij elk herstel opnieuw geschreven, met naam en reden (G18, `docs/changelog/0.8.8-herstel.md`).

## 0.8.7 – 12 december 2026 – bouwplan 0.8.7

Bouwplan 0.8.7 (stappen A t/m L, branch `0.8.7-inzet`): herstel van 0.8.6 (HS1–HS10), de gevouwen inzet van vouwkarton met uitsnedes (H29), de Magneetdoos als basisdoos van de modulaire doos (H28, 28.10), de magneet op modules: de ladevanger en de magneet op een klep, een dekseltje en een deurtje (28.11), en het venster met folie (30.3). Nieuwe kaarten in de groep Modulair: Magneetdoos met inzet, Magneetdoos met lade en Doos met venster. Bij STOP 3 (12 december 2026) heeft de gebruiker de voorstellen overgenomen: het symbool "meet na" is een liniaal met een vinkje, vouwkarton krijgt streepjes, de lijm voor het magneetvlak ligt op de magneetsteun en de proef van de magneten heeft geen symbool (stap L). Geen nieuwe bibliotheken (W7). De stand per stap, de voorlopige besluiten (V155–V199) en de open punten staan in `docs/status/0.8.7-inzet.md`.

**Versie:** 0.8.7 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock`.

### Stap A – start in de cloud

- `playwright.config.ts` (CL4): op Linux (niet in CI) start Playwright de Chrome van `CHROME_PATH`, met `--disable-gpu`; op Windows en in CI blijft het Edge.
- Geen nieuwe bibliotheken (W7).

### Stap B – herstel van 0.8.6

#### B1: de matrix naar 0 (HS1, HS2)

- **HS1 (V122)**, `kern/instructie/modulair.ts` (`dekPlaatsen`): dekt een module in de cel de steunen af (in een van de vier camera's minder dan 60 % te zien na het afsnijden van de wanden), dan draait het dek om en ligt de lijm op zijn onderkant, langs de rand. Nieuwe zin `beeld.dekLijmOnder` (nl, en). Alleen bij steunen; richels en schotten houden hun zin (V42), voorlopig V130. `zichtNaSnijden` in `camera.ts` is nu geëxporteerd.
- **HS2 (V123)**, `kern/modulair/steun.ts` (`steunenVan`): een richel aan de scharnierzijde van een klep vervalt; de scharniersteun is daar de drager (KP4). De geest van het gereedschap Klep toont de richel bij "weg".

#### B2: HS3 en HS4

- **HS3 (V115, K3)**, `kern/modulair/gereedschap.ts`: twee volle openingen boven elkaar in één wand: weigering `weiger.openingBoven` met reden en remedie (nl, en). Een deurtje onder een volle opening houdt `openingVol`.
- **HS4 (V114, K4)**, `kern/modulair/cellen.ts`: een strook boven een volle opening lager dan 8 (`STROOK_MIN`) vervalt, met haar spiegel; de opening loopt tot de bovenrand.

#### B3: HS5 (V95, V99)

- **V95**, `kern/bekleding/vormen.ts` (`binnenKruis`): een binnenkruis zonder arm noemt zijn bodem als basispaneel (`basis`); het binnenvel ligt dan op de bodem, ook als een arm langer is dan de halve bodem. Een kruis met vier armen houdt zijn stand.
- **V99**, `kern/bekleding/vormen.ts`, `kern/uitslag.ts`, `kern/bekleding/vouwreeks.ts`: de strook om een wand met een volle opening krijgt `volleOpening` (de wanden) en ligt met de naad achter-links; een smalle omslag om de opening gaat dan 180° om de rand. De overlap aan het eind van de strook en een gedeeltelijke opening houden hun vouw. Niet bij de romp (V131) en niet bij een opening in de wand achter of links (V132).

- **V133, V134** (na de matrix van B3, 12 rood): een volle opening tot de bovenrand (HS4) telt niet voor V99 (`vormen.ts`: `op.z1 < Ho`); twee openingen tot de bovenrand in twee rondes: de tweede ronde krijgt `beeld.omslagOpeningVolgende` (nl, en) (`instructie/bekleden/index.ts`).

#### B4: HS6 (V107, V125, V126, V127, J-9)

- **V107**, `instructie/opening.ts`: bij een halve maan meet de maat "links" in het beeld tot het midden van de boog (126,5), zoals de zin.
- **V127**, `teken/beeld.ts` (BT12): een code zonder vrije plek in haar vlak staat naast het deel, met een korte lijn (`data-codelijn`).
- **V125**, `instructie/handeling.ts`, `instructie/samenvoegen.ts`, `teken/beeld.ts`: een beeld kan codes noemen die er altijd staan (`codeNaast`); bij "klep plaatsen" de scharniersteun, naast de plaat met een korte lijn als zij afgedekt is (V135).
- **V126**, `instructie/samenvoegen.ts`, `teken/beeld.ts`: bij "dekseltje leggen" zijn de deksteunen onder het dekseltje `doorzien`: hun bovenkant staat gestippeld in de actiekleur in het beeld.
- **J-9**, `teken/beeld.ts`: de oriëntatiekubus draait mee met de bodem A als die gedraaid in het beeld staat (V136).

#### B5: HS7 (V124, V128, V129)

- **V124**, `pdf/handleiding.ts`: `uitslagdeelNaam`: de naam van een uitslagdeel in de titels van de aftekeningen komt uit `uitslag.deel.<naam>` (de sleutels die het paneel Papier en Export › Uitslagen al gebruiken; voorlopig V137).
- **V128**, `instructie/controle.ts`, `instructie/proef.ts`, `tests/helpers/composities.ts`: BC22 toetst ook de Engelse zin (`tekstEn`); de matrix geeft het Engels mee. Engelse zinnen korter gemaakt (zelfde betekenis, zelfde plaatshouders): `beeld.wandenTegen`, `beeld.steunenPlaatsTb`, `beeld.lusLijm`, `beeld.schuifbakPast`, `beeld.lipjeLijm`, `beeld.aanslagPlaats`, `beeld.steunFlappen`, `beeld.richelFlappen`, `beeld.aanslagFlappen`, `beeld.schotFlappen`, `beeld.kraagDelen`, `beeld.kraagDelenSpleet`, `beeld.strookDoor`, `beeld.magneetAftekenen*`, `beeld.magneetSnijden*`, `beeld.magneetLijmen`, `beeld.uitsparingSnijden`, `beeld.uitsparingRechthoek*`, `beeld.openingenSnijden`, `beeld.papierInsnijden*` (Twee, Maten, ScharnierMaten, MatenIn, ScharnierMatenIn), `beeld.boogInsnijden`, `beeld.velNaast`, `beeld.steunAan*`.
- **V129**, `teken/stapblad.ts`: `maatTekst`: de maten in de kolom "Nodig" (karton en papier) met het getal van de taal.

#### B6: HS8 (V57)

- `instructie/stappen.ts`: de stap "lade passen" (`ladePassen`) in de oudere templates heeft geen "Lijm en kwast" bij Nodig.
- `instructie/samenvoegen.ts`: het papier op de lade blijft te zien (`papierMetActie`, KH5), zoals in de modulaire doos (LC8).
- Alleen "lade passen"; "deksel passen" (o1, d5, veelhoek) en "kappen schuiven" (d7) blijven gelijk (voorlopig V138).

#### B7: HS9 (V108, V109, V110, P10)

- **V108**, `bouwstenen/karton.ts` (`Plaat.naam`), `modulair/modules.ts`, `teken/handleiding.ts`, `kern/snijoverzicht.ts`, `instructie/stappen.ts`, `ui/Stuklijst.svelte`: een plaat kan een eigen naam hebben. Met een halve maan is LV alleen de achterkant: `deel.modulair.LVachter#` "Achterkant lade" / "Drawer back" (nl, en), in de stuklijst, het snijoverzicht, de PDF en Nodig.
- **V109**, `bekleding/vormen.ts` (`opleg`), `bekleding/vlakken.ts` (`front.boog`), `bekleding/uitslagen.ts`, `modulair/modules.ts`: een opleg op een front met een halve maan heeft dezelfde boog, 1 ruimer (voorlopig V139).
- **V110**, `modulair/kaders.ts` (`straalMeldingen`), `modulair/bouw.ts`: het kader `straal` meldt een schot onder de duimuitsparing (`kader-straalSchot`) en een straal groter dan o − 2 (`kader-straalKruis`), met remedie (nl, en). Een melding, geen weigering (voorlopig V140).
- **P10**, `teken/aftekentekening.ts`: een naam naast een smalle strook ligt niet over een ander deel van het vel (voorlopig V141).

- **Matrix van B5** (152 rood, allemaal BC22 in het Engels, V128): korter gemaakt (zelfde betekenis, zelfde plaatshouders): `beeld.omslagBinnenOpening`, `beeld.omslagBinnenOpeningen` ("Fold all turn-ins in, also around the opening, and rub down."), `beeld.bakOpSteunenSchotten` (zonder "straight"), `beeld.papierOmvouwenIn` ("around the hole edges").

#### B8: HS10 (opruimen, geen ander gedrag)

- `kern/modulair/modules.ts` (103 kB) is gesplitst: per module een bestand in `kern/modulair/module/`: `drager.ts` (steunen, richels, schotten van een eigen ruimte, de melding "kantelen"), `bak.ts` (losse bak), `dek.ts` (vast dek, tussenbodem), `lade.ts`, `klep.ts` (dekseltje en klep), `deurtje.ts`, `greep.ts` (halve maan, duimuitsparing, knop, lipje) en `gedeeld.ts` (de groepen, de gegevens voor het bouwplan, `letter`, `leesStap`, `TEGENOVER`). `modules.ts` (25 kB) houdt het verzamelen (stap 1), de volgorde van de stappen en `modulesBouwplan`, en exporteert wat het eerder exporteerde (geen import elders veranderd).
- Bewijs (HS10): de 30 referenties gelijk; tests 4530 groen; de matrix vóór (B7) en na (B8) gelijk (zie het statusbestand).

#### Blinde lezer van stap B

- `instructie/samenvoegen.ts`: ook "klep aandrukken" (`beeld.klepAan`) toont de code van de scharniersteun (`codeNaast`, V125); de lezer zag KS1 niet in Luikjes 27c. Referentie `modulair-luikjes.json`: alleen de hash van het beeldmodel.
- `tests/h27-export-085.zwaar.test.ts`: twee ontwerpen erbij voor de export (`dek-op-steunen`: reeks 127, HS1; `o4`: HS8).
- Verslag: `docs/0.8.7/blinde-lezer.md`; beelden in `docs/0.8.7/blind-b/` en `blind-b2/`; PDF's en SVG's van de export in `docs/0.8.7/pdf/` en `docs/0.8.7/svg/`.

#### CI (na B5 rood)

- `tests/composities.zwaar.test.ts` (de oude templates, in de CI) faalde op BC22 in het Engels (V128): o3 "Place the lid tray on the case: front 2 mm, back 3 mm from the edge." (16 woorden) en d4 "Glue strip SZ L–C L and lay it across the gap …" (17). Korter: `beeld.plaatsVoorAchter` ("front {voor}, back {achter} mm from the edge") en `beeld.strookLijm` ("Glue strip {code} across the gap between {a} and {b}."). De Nederlandse zin van d4 (17 woorden) staat al in de nullijn; niet veranderd (G1).

#### Tests die veranderen (met reden)

- `tests/h27-lade.test.ts`: een tweede lade onder een volle opening geeft nu `openingBoven` (HS3), niet `openingVol`; de lade op niveau 2 van de Lege basisdoos heeft geen strook boven meer (HS4: 3 < 8).
- `tests/h27-ladedoos.test.ts`: de opening rechts heeft geen strook boven meer (was 3, HS4); z1 is de hoogte van de wand.
- `tests/h27-lade-i.test.ts` (V53, V96, V55): het ontwerp had een lade op het bovenste niveau, met een strook boven van 3; die vervalt (HS4). Het ontwerp is nu een lade op niveau 2 van 3 (strook boven 27), zodat er een strook onder en boven blijft. V96: de flappen zijn 10,3 (de halve opening van 20,5) en 17 (t + o): zin `beeld.papierInsnijdenTwee`.
- `tests/h27-greep.test.ts` (OP5, OP8): de maat "links" van de halve maan is 126,5 (V107), niet 116,5.
- Nieuw: `tests/h27-herstel-087.test.ts` (HS1–HS9) en in `tests/h25-tekenen.test.ts` de test van V127.

#### Referenties die veranderen (G1, W4)

- `tests/referenties/modulair-sieradendoos.json`: V99 (de naad achter-links; de overlap ligt nu op de hoek achter-links).
- `tests/referenties/modulair-ladedoos.json`: HS4 (de strook boven van 3 en haar spiegel vervallen).
- `tests/referenties/modulair-theedoos.json`: alleen de hash van het beeldmodel (V126: de deksteunen `doorzien`).
- `tests/referenties/modulair-luikjes.json`: alleen de hash van het beeldmodel (V125: `codeNaast` bij "klep plaatsen" en, na de blinde lezer, bij "klep aandrukken").
- `tests/referenties/o3.json`, `o4.json`, `o5.json`, `d2.json`, `d6.json`: alleen de hash van het beeldmodel (HS8: `papierMetActie` bij "lade passen"). Het plan noemde ongeveer 21; het zijn er 5 (de stuklijst en de stappen in de referentie veranderen niet, Nodig staat er niet in).
- De andere 21 referenties zijn gelijk.

### Stap C – regeldocument en schetsen (STOP 1)

- Regeldocument: nieuw **H29 Gevouwen inzet** (IZ1–IZ16, 29.1–29.8, met de keuzes K1–K10 in 29.7), **28.10** Magneetdoos als basisdoos (MG17–MG21), **28.11** magneet op een lade, klep, dekseltje of deurtje (MG22–MG26), **30.3** Venster (VN1–VN6) en **27.21** Herstel van 0.8.6 (HS1–HS10). Elke regel heeft een voorbeeld met getallen; alles "Voorstel 0.8.7" tot STOP 1.
- Voorlopige besluiten V142–V154 in 27.19 (W6). Twee ervan wijken af van een maat van het bouwplan, met reden: V151 (magneetvlak 21,5 in plaats van 20) en V152 (aanslag 22 voor de opening in plaats van 15); met 20 en 15 ligt de magneet in de klep 8,8 en in het deurtje 3,4 van de rand, tegen MG6.
- BL1 in de tabellen "Later" van 27.10 en 30.2; BL2 in 29.6 (BL3). I15 en I16 stonden al in het plan 0.8.5; BL4 (HS3) stond al in `gereedschap.ts`. BL1 en BL2 staan in de tabel Open van het statusbestand als "bewaard" (BL6).
- Schetsen: `scripts/schets-087.cjs` → `docs/0.8.7/schets/*.svg` en `png/` (7: inzet-uitslag, uitsnede-lippen, inzet-in-cel, ladevanger, magneetvlak-klep, aanslag-magneet, venster-folie). Geen nieuwe bibliotheek.
- Geen code van de app veranderd; de matrix en de referenties blijven die van stap B.

#### Tests (stap C)

- Nieuw: `tests/h29-regeldocument.test.ts` (32 tests): de hoofdstukken, elke regel met voorbeeld, de voorstellen, V142–V154, K1–K10, BL1 en BL2, en elk voorbeeld nagerekend met de bouwstenen en de kern (de cel, de opening van de Magneetdoos met lade, de klep en het deurtje van de Doos met luikjes); de schetsen als SVG en PNG met hun maten.
- `tests/h27-h30-regeldocument.test.ts`: "H29 blijft vrij" wordt "H29 is alleen de gevouwen inzet" (bouwplan 0.8.7 vult H29).
- `tests/h27-h28-regeldocument.test.ts` (E2): de telling van de 50 regels van 0.8.5 laat MG17–MG26 weg, zoals zij de regels van 0.8.6 al wegliet; die telt `tests/h29-regeldocument.test.ts`.

#### STOP 1 (7 dec 2026)

- De gebruiker is akkoord met alle voorstellen (K1–K10, V130–V154). In het regeldocument: "Voorstel 0.8.7" wordt "Akkoord 0.8.7", "Voorlopig 0.8.7" wordt "Besluit 0.8.7". `tests/h29-regeldocument.test.ts` toetst nu het akkoord.

### Stap D – de inzet zonder uitsnede en met één open rechthoek (H29)

- **Bouwsteen** `kern/bouwstenen/inzet.ts`: de maten (IZ3, IZ7), de kaders (IZ13, IZ15) en de uitslag (IZ9) van een gevouwen inzet. Deelt geen code met de steun (G12; de test zoekt naar "schotten" en "steun" in het bestand).
- **Module** `kern/modulair/module/inzet.ts`: de inzetten in de cellen; gelijke inzetten zijn één soort × n (IZ16); de inzet gaat recht omhoog uit de cel, tot 5 mm boven de rand (IZ14). In het register als `proef` (AR4); `vrij` na stap F. Het gereedschap Inzet komt in stap F in het venster.
- **Contract AR3 (1):** een module zonder karton is goed als zij ten minste één deel vouwkarton heeft, met een omtrek die zichzelf niet kruist (IZ15).
- **Gereedschap** (IZ12): `inzet`, `inzetMaat`, `uitsnedes`; de weigeringen `celInzet`, `inzetVloer`, `geenInzet` en de kaders van IZ13 met remedie. Bak, lade en vakken weigeren een cel met een inzet.
- **Vouwkarton** (MD21, MD22) `kern/vouwkarton.ts`: de standaard "Vouwkarton 350 g" (0,5 dik, vel 500 × 700), de uitslag als uitslagdeel (rillijnen gestreept, uitsnedes als snede), de indeling van de vellen met dezelfde motor als papier (H5). Vouwkarton bekleedt niets: het staat niet in het papier.
- **Handleiding** (IZ10): de stap "Inzet maken" (soort `vouwkarton`): omtrek snijden, uitsnede snijden (het stuk gaat eruit), rillen, vouwen, lijmlippen lijmen; de samenvoeging "Inzet in vak n" (plaatsen zonder lijm, controleren). Nieuw symbool **ril** (vouwbeen over een gestreepte lijn), in de legenda alleen als het gebruikt wordt. Een rillijn wordt gestreept getekend (`Richtlijn.ril`). Nodig: kop "Vouwkarton".
- **Werkstukstaat** (WS2): na de vouwkartonstap is elk zijvlak van de inzet vouwkarton (de beelden "Klaar" en de miniatuur).
- **PDF:** het voorblad heeft de groep "Vouwkarton" (VK1 Inzet: 266,5 × 196,5, 1×, en het aantal vellen); de vellen vouwkarton (aftekening en print 1:1) komen na het papier.
- **App:** de stuklijst (venster Stuklijst) heeft de groep Vouwkarton; de weergave Uitslag een groep Vouwkarton met de uitslag van elke inzet (SVG opslaan); de weergave Vellen het paneel `Vouwkartonpaneel`; 3D tekent de inzet in de kleur van zijn vouwkarton. Inventaris: I230–I232.
- **Matrix** (MT33, het deel van de inzet): 11 nieuwe ontwerpen in `modulaireVoorbeelden` (inzet, open rechthoek, drie vakken, twee soorten, naast een bak, in een bak, onder een niveau, met deksel, in een scharnierdoos).
- **Blinde lezer** (twee rondes): een beeld "Draai inzet om" na het lijmen; de maten van de uitsnede samen in de hoek linksvoor van het gat (x, y, b in de loep, l in het beeld).
- **Voorlopig** (W6): V155 (lijmlip min(12, zijde − 1)), V156 (zonder uitsnede geen (b); het beeld omdraaien), V157 (open stand: 5 mm boven de rand), V158 (geen inzet boven steunen).
- Geen nieuwe bibliotheek.

#### Tests (stap D)

- Nieuw: `tests/h29-inzet.test.ts` (19, de bouwsteen) en `tests/h29-inzet-module.test.ts` (14: module, contract, gereedschap, IZ16 met 3 vakken, handleiding, werkstukstaat, vouwkarton, bewaren en openen).
- Verwachtingen die veranderen omdat er een module en een symbool bijkomen (geen versoepeling): het register in `tests/h27-modules.test.ts`, `tests/h27-achterstand-086.test.ts` en `tests/h27-bediening-g.test.ts` heeft de regel `["inzet", "proef"]`; `SYMBOLEN_EXTRA` in `tests/h27-achterstand-086.test.ts` heeft `ril`.
- `docs/ui-boxbuilder/inventaris.md`: I230–I232 (de test van de inventaris eist elk Svelte-onderdeel en elke testid).

### Stap E – uitsnedes (H29, IZ4–IZ6, IZ8)

- **Bouwsteen** `kern/bouwstenen/uitsnede.ts` (nieuw): de vormen van K6 (rechthoek, afgeronde rechthoek met standaard straal 5, cirkel, ovaal, veelhoek met punten in mm en afgeronde hoeken), gedraaid (`draai`); open of met lippen (K10): H-snede (twee lippen langs de lange zijden) en stersnede (acht lippen); een te lange lip wordt ingekort en het midden is open (V145); de vingeruitsparing (Ø 15 aan een korte rand, IZ8). De vorm wordt gemaakt met de lange as langs x (een staande uitsnede wordt een kwart gedraaid). `BL2: SVG-pad inlezen, later` staat in de kop (BL4).
- **Voorwerp** (MD20, K7) `kern/voorwerpen.ts`: de voorwerpenlijst (standaard het flesje 120 × 40 × 24) met lezen en schrijven (voorwerpen.json). Een uitsnede voor een voorwerp is het voorwerp + 2 × 1,0 en bewaart een kopie; zij volgt het voorwerp zolang zij een speling heeft; vrijgeven (`geefVrij`) houdt de maat (IZ5).
- **Controles** (IZ8, IZ15): afstand tot de rillijn en tussen uitsnedes langs de vorm (met de vinger), nieuw `inzetAfstand` (minder dan 6, niet overlappend), `inzetStraal` (binnenstraal kleiner dan 1,5), `inzetVel` (past niet op het vel), `inzetLooprichting` (past alleen dwars op de looprichting, V147). Elk met melding en remedie, en als weigering van het gereedschap (MR22).
- **Uitslag** (IZ9): de sneden en de rillijnen van de lippen staan in de uitslag, de vellen en de print 1:1 (`vouwkartonUitslag`).
- **3D** (IZ1, IZ6): het plateau rond de gaten is één stuk uit delen (`stukken`: stroken die weer samengaan; twee delen delen hun rand in dezelfde punten, zodat de naad niet getekend wordt, OP7); de lippen hangen gevouwen onder het plateau (`lipBlok`, een gedraaide plaat).
- **Handleiding** (IZ10): (b) de lippen zijn los gesneden, wat eruit gaat ligt opgetild boven zijn gat; de rillijnen staan al gestreept in (b) (blinde lezer D-6); met lippen tussen (c) en (d) "Vouw de n lippen haaks om"; (d)–(f) tekenen de inzet met gaten en lippen; met een voorwerp is (g) "Leg … in de uitsnede; controleer: het blijft onder de rand" (het voorwerp in een eigen kleur, met lippen half in het plateau). De legenda heeft een vierde staal "Vouwkarton" als de handleiding een inzet heeft (D-4).
- **Matrix** (MT28, MT33): 11 nieuwe ontwerpen: elke vorm open en met lippen, de vinger, gedraaid, drie uitsnedes, lippen met deksel.
- **PDF:** `docs/0.8.7/pdf/inzet-drie.pdf` ("Inzet met drie uitsnedes"); `bak-met-inzet.pdf` en `inzet-open.pdf` opnieuw (het vel heeft een echt gat; de legenda het staal Vouwkarton).
- **Blinde lezer, ronde 1** (`docs/0.8.7/blind-e/`): in (b) staat de maat l langs de achterrand van het gat (52 en 82 lagen op elkaar bij een smalle uitsnede); in (omdraaien) staat de pijl "180°" vóór de inzet en niet over de ster; in (g) beginnen de voorwerpen boven de rand van de doos (het lage ovale voorwerp leek plat in zijn gat, de pijl wees door wand C).
- **Blinde lezer, ronde 2** (`docs/0.8.7/blind-e2/`): alle handelingen gelezen zoals bedoeld. De lezer zag dat de kubus vóór en na het omdraaien "B boven" toonde. Nu toont hij in (a) t/m het lijmen "B onder" (KH2: de inzet ligt met het plateau op de tafel) en na het omdraaien "B boven".
- **Tekening** (V166): de naad tussen twee zichtbare buurvlakken van één deel met bijna dezelfde richting (≤ 12°) is geen rand: een rond voorwerp (64 facetten) toont geen streepjes meer. De omtrek blijft. Alleen voor de tekening (`gladdeNaden`), de controles rekenen zoals eerst. Snapshots met afgeronde of ronde delen veranderen (W4).
- **Voorlopig** (W6): V159–V166 (zie het statusbestand).
- Geen nieuwe bibliotheek.

#### Tests (stap E)

- Nieuw: `tests/h29-uitsnede.test.ts` (39; KH2: de kubus tot het omdraaien; V166: een cilinder zonder naden, de omtrek blijft; een doos verandert niet): elke vorm, IZ5 met het flesje (122 × 42, 127, vrijgegeven 130), IZ6 (2 lippen van 122 × 21; Ø 32: 8 lippen van 16; plateau 12: lip 10, midden Ø 12), IZ8 (30,5; 4 uit elkaar; straal 1; het vel; de looprichting), IZ15, de stukken van het plateau, het recept en V166.
- Een verwachting in mijn eigen nieuwe test is veranderd vóór de eerste vastlegging: het ovaal met lippen en vinger staat in een plateau van 50 in plaats van 34,5 (bij 34,5 wordt de lip ingekort en komt er een snede bij; dat toetst een andere test).
- `tests/h27-modules.test.ts`, MR25 "geen opvulbeeld en geen reservebeeld": één test per voorbeeld (`it.each`) in plaats van één test voor alle 97. Dezelfde controles, geen andere verwachting. Reden: W1 (een test van meer dan 1 s is een fout); met de 11 nieuwe voorbeelden kwam de ene test boven 20 s (CI d54f65c rood, time-out). Nu ten hoogste ongeveer 0,5 s per voorbeeld.

### Stap F – de bediening van de inzet (MU34–MU39, MU43–MU45)

- **Icoon** (MU34, IC1–IC3): `img/icons/ui/inzet.svg`, gelijk aan het goedgekeurde voorstel in `docs/ui-mockup-modulair/iconen-085.js` (sleutel `inzet`). `iconen.ts` leest de map vanzelf.
- **Register** (AR4): de inzet is `vrij`; het gereedschap Inzet hoort bij de module inzet (`GEREEDSCHAP_MODULE.inzet`).
- **Vouwkarton** (MU35, MU39, MD21): nieuw gereedschap `inzetMateriaal` (de naam van het vouwkarton; null = de standaard). De papierbibliotheek kent de soort `vouwkarton`; in het ontwerp krijgt hij de dikte en het gewicht van de standaard (0,5; 350 g).
- **Bewerkmodel** (MU36–MU38) `kern/modulair/uitsnede-bewerking.ts` (nieuw, zonder DOM): een nieuwe vorm in het midden, slepen, een greep op de rand (de rand ertegenover blijft staan), de getallen, het voorwerp (IZ5), de veelhoek (punten zetten, slepen, invoegen, weghalen; ten minste 3), de controles van IZ8 per uitsnede, ongedaan maken en opnieuw, de keuzes voor het vouwkarton.
- **Gereedschap Inzet (X)** (MU34): in het venster Gereedschap, ook zonder `?proef=1`; een klik in een cel zet een inzet (MK4, `pasToe`); hulptekst in de statusbalk (`box.hulp.inzet`). `celVanBlok` kent ook de inzet (kiezen, gum).
- **Eigenschappen › Inzet** (MU35): het vouwkarton (standaard, ontwerp, bibliotheek), de hoogte en de speling (berekend/vrij, met slot), de lijst van de uitsnedes en de knop "Uitsnedes bewerken".
- **Uitsnede-editor** (MU36–MU38) `ui/studio/Uitsnedeeditor.svelte` (nieuw): het plateau van boven op ware verhouding met liniaal in mm; de vijf vormen; slepen, grepen, veelhoekpunten (dubbelklik op een lijn voegt een punt in); de velden x, y, lengte, breedte, straal, draai, speling; open of met lippen; vingeruitsparing; het voorwerp; de meldingen van IZ8 per uitsnede; Ctrl + Z / Ctrl + Y; Delete. "Sluiten en bewaren" gaat door `pasToe` (één stap in de geschiedenis van de Studio); een weigering blijft in de editor staan.
- **Voorwerpenlijst** (MU38, K7): toevoegen, wijzigen, verwijderen (`kern/voorwerpen.ts`); bewaard in localStorage (`bound.boxbuilder.voorwerpen`), zoals de materiaalprofielen (V167); beheer in de editor (uitklapdeel "Voorwerpenlijst").
- **Opbouw** (MU44): de inzet en haar uitsnedes als knopen.
- **Palet** (MU45): vouwkarton staat niet in het palet (het is geen bekleding).
- **Papierbibliotheek** (MU39): de soort "Vouwkarton (voor de inzet)".
- **Herstel (gevonden door MT37):** het exportscherm gaf alleen het papier en linnen door als papiersoorten van de PDF; het vel vouwkarton viel daardoor weg uit de PDF van de app (de kern en de matrix hadden het wel). Nieuw `kern/export-soorten.ts` (`soortenVoorExport`): papier, linnen en daarna het vouwkarton; ook als knop onder "Papier en linnen" in het exportscherm.

#### Tests (stap F)

- Nieuw: `tests/h29-bediening.test.ts`.
- Een verwachting in mijn eigen nieuwe test is veranderd vóór de eerste vastlegging: een greep naar binnen is een negatieve verschuiving (−500, niet 500).
- Veranderd met reden (bouwplan 0.8.7, stap F: "De inzet is `vrij`"): `tests/h27-achterstand-086.test.ts`, `tests/h27-bediening-g.test.ts` en `tests/h29-inzet-module.test.ts` verwachtten de inzet als `proef` en zonder gereedschap; nu `vrij`, met het gereedschap Inzet achteraan in de lijst.
- Nieuw: `tests/ui/inzet-087.spec.ts` (MT37, het deel van de inzet; schermbeelden `docs/0.8.7/png/studio/uitsnede-editor.png` en `inzet-eigenschappen.png`). Eerst rood: de PDF had geen vel vouwkarton (herstel hierboven); daarna groen. Een verwachting in deze nieuwe test is veranderd vóór de eerste vastlegging: de lijst in Eigenschappen noemt het voorwerp ("Flesje 122 × 42, met lippen"), niet de vorm.
- CI van e6ca8ea en 9781fe2 rood: `tests/ui-boxbuilder/systeemvensters.test.ts` (geen `<select>` van het systeem; regel 0.8.4). Hersteld met de Keuzelijst (Eigenschappen › Inzet › Vouwkarton, het voorwerp en de vorm in de voorwerpenlijst); de test is niet veranderd. Ook `kleuren.test.ts` (kleuren op de tokens) en `inventaris.test.ts` (I233–I238 in `docs/ui-boxbuilder/inventaris.md`).
- CI van cfbaf87 rood (Playwright op Windows, 192 groen, 1 rood): `tests/ui/modulair.spec.ts` MU1 telde 16 gereedschappen bij een modulaire doos. Veranderd met reden (bouwplan 0.8.7, stap F, MU34: de inzet is `vrij`, het gereedschap Inzet (X) staat in het venster): 17, en Inzet staat erin (zoals Deurtje in 0.8.6, stap J).
- Nieuw in `h29-inzet-module.test.ts`: de keuze van het exportscherm houdt het vel vouwkarton (eerst rood). Nieuw in `h29-bediening.test.ts`: elk gereedschap van een module heeft een hulptekst (eerst rood: `box.hulp.inzet` ontbrak).


### Stap G – de Magneetdoos als basisdoos (MD23, MG17–MG21, MU40)

- **MD23** `kern/modulair/boom.ts`, `kern/bestand.ts`: `Modulair.basis` heeft de waarde `magneet` (naast `bak` en `scharnier`); het bestand leest en schrijft haar.
- **MG17** `kern/modulair/bouw.ts`: de basis magneet is de template Magneetdoos, ongewijzigd (MA2, MA3): de bak staat in de kast K1–K4; de cel is de binnenmaat van de bak. `cellen.ts`: bij de basis magneet is boven de bak een deksel (K3), net als bij de scharnierdoos.
- **MG18**: de modulaire doos met de basis magneet en zonder modules is gelijk aan de template magneetdoos (K1–K4, de magneten, de plaatsen; test zoals MK3).
- **MG19** `kern/modulair/gereedschap.ts`: een lade of deurtje aan de achterkant (`weiger.ladeMagneetRug`, `weiger.deurMagneetRug`) en een knop op de voorklep (`weiger.knopVoorklep`) worden geweigerd, met reden en remedie (nl, en). `basisWeigering(o, basis)` zegt of een andere basisdoos een module breekt (via `pasToe`; V172).
- **MG20** `kern/bouwstenen/magneet.ts`, `kern/templates/magneetdoos.ts`: de magneten liggen boven de hoogste volle opening in de voorwand (MG6 vanaf de opening, V149); is daar geen plaats, dan één melding `magneet-opening` met remedie (nl, en) en geen `magneet-rand`. `berekenMagneetdoos(o, openingen)` krijgt de openingen van de modulaire doos. In `modulair/bouw.ts` gaan de inkepingen van de voorwand naar de strook boven de opening (WB, eigen code; de inkepingen zitten in de sleutel van de code) en de wand van de magneet wordt dat stuk (`magneetInStuk`, met `wandOnder`/`wandLinks`; V170).
- **MG21**: K4 valt over de hele voorwand en opent eerst (volgorde van de kleppen; −90°). `kern/maatlijnen.ts` en `ui/begrippen.ts` kennen K4 bij de modulaire doos.
- **MU40** `kern/modulair/bediening.ts` (`basisKeuzes`), `ui/studio/Modulairpaneel.svelte`: drie chips Bak · Scharnierdoos · Magneetdoos; een keuze die een module breekt, is grijs met de reden. `box.cel.basis.magneet` (nl, en).
- **Sluiting** `ui/Sluitingpaneel.svelte`: bij de basis magneet toont het paneel Sluiting de magneten met hun plaats, zoals bij de template Magneetdoos (MM10; V173).
- **Kaarten** `kern/modulair/voorbeeld-bomen.ts`, `voorbeelden.ts`, `templates/index.ts`: "Magneetdoos met inzet" (200 × 110 × 70; inzet met een afgeronde uitsnede met lippen en vinger voor het Flesje) en "Magneetdoos met lade" (niveau 1 van 30 met een lade voor, dek vast).
- **Snijplan (MG9)**: de inkepingen van de strook WB1 stonden niet op het snijplan (zij droegen het blok `B2.boven`, het snijplan zoekt op het label `WB1`). De strook heeft nu inkepingen zonder blok (eigen code).
- **Lade passen (HM4d, matrix)** `kern/instructie/samenvoegen.ts`: bij de basis magneet hangt K4 voor de opening van de lade. Staat de lade met alle scharnieren open nog vast (een deurtje of een klep in de bak staat dan in de weg), dan gaat alleen de kast open (V175). Aanleiding: de matrix van stap G, 3 rood (`modulair-mg-002@klein` BC4 en BC2b, `mg-051@klein` en `mg-055@standaard` BC2b): de kast stond dicht.
- **Tekening (V127, blinde lezer)** `teken/beeld.ts`: een code naast haar deel (V127) staat niet op een ander deel (een zichtbaar stuk, ook papier, dat niet op het eigen deel ligt); haar korte lijn loopt niet door een andere tekst en liefst alleen over het eigen deel; een latere tekst komt niet op zo'n lijn; de lijn begint aan de rand van de tekst, niet in haar midden (V174). Aanleiding: 19d (K3 stond boven K4 met een lijn door K4) en 19b (de lijn van TB1 streepte de tekst door).

#### Tests (stap G)

- Nieuw: `tests/h28-magneet-basis.test.ts` (MD23, MG17–MG21, MU40, de kaarten; MG9 op het snijplan van WB1; de codelijnen). Eerst rood, daarna groen.
- Nieuw: `tests/ui/magneet-087.spec.ts` (MU40 en het deel van MT37 "Basis Magneetdoos → Lade voor → de magneten staan boven de opening"; schermbeelden `docs/0.8.7/png/studio/magneet-basis.png` en `magneet-basis-grijs.png`). Eerst rood (het paneel Sluiting ontbrak bij de basis magneet). Een stap in deze nieuwe test is veranderd vóór de eerste vastlegging: de klik op de grijze chip wachtte op de tip die over de chip ligt; nu een klik zonder wachten (`dispatchEvent`).
- Veranderd met reden (bouwplan 0.8.7, stap G: twee nieuwe kaarten en een vierde basisdoos): `tests/h27-modulair.test.ts` (MA1: de lijst van de voorbeelden met `magneetInzet` en `magneetLade`), `tests/ui-boxbuilder/kaartrenderer.test.ts` (modulair 9 kaarten, 29 in totaal), `tests/referenties.test.ts` (32 kaarten), `tests/h27-matrix.test.ts` (4 basisdozen × … = 360).
- `tests/helpers/composities.ts`: `MODULAIR_BASIS` kent `magneet`; nieuwe reeks `matrix087Magneet()` (de combinaties van 0.8.6 met de basis magneet, ids `modulair-mg-NNN@maat`), in `tests/h27-matrix.zwaar.test.ts`. `MATRIX086_ASSEN` blijft gelijk: een extra waarde daar verschoof de nummers van MT12 (`h27-deurtje` 051, `h27-herstel` HS2); teruggedraaid (V171).
- Nieuwe referenties (W4): `tests/referenties/modulair-magneetInzet.json`, `tests/referenties/modulair-magneetLade.json`. De referentie `modulair-magneetLade.json` is opnieuw geschreven na de herstelling van het snijplan: alleen de twee regels `"blok": "B2.boven"` vielen weg.
- Nieuw: `tests/h28-magneet-basis.zwaar.test.ts` (in `test:zwaar:boxbuilder`, `package.json`): de codelijnen in alle beelden van beide kaarten en de drie rode ontwerpen van de matrix (eerst rood). Zwaar omdat elke test langer dan 1 s duurt (W1); de codelijn-test stond eerst in `h28-magneet-basis.test.ts` en is verplaatst.
- Geen nieuwe bibliotheken (W7).

### Stap H – de ladevanger (MD24, MG22, MG25, MG26, MU41; B-1 t/m B-3)

- **MD24** `kern/modulair/boom.ts`, `kern/bestand.ts`: `Lade.vanger?: { magneet, paar, plaats? }` (ten hoogste 2 plaatsen); het bestand leest en schrijft haar.
- **MG22** `kern/modulair/module/vanger.ts` (nieuw): één of twee paren (S3, ten hoogste 2); de ene magneet in de buitenkant van de achterwand van de lade (een eigen plaat LA1, met inkepingen), de andere recht ertegenover in de achtergrens van het ladevak (wand of schot), beide in een inkeping (MG5) onder het papier (MG5a). Met een ladevanger vervalt de stopstrook (H11.5): achter de lade blijft 0,1 over (`VANGER_STOP`, V150); `bouwstenen/lade.ts` kent `stop`. De tussenlaag (MG7) = papier 2p + lucht. Meldingen `magneet-lade-laag` (met remedie, nl en en), `magneet-rand`, `magneet-tussen`, `magneet-te-dik`, `magneet-tussenlaag`. In de hoogte het midden, naar beneden op 0,5; in de achtergrens op 0,5 afgerond (V176).
- **MG9** `teken/aftekentekening.ts`: een inkeping kan bij één exemplaar van een plaat horen (`Inkeping.exemplaar`); de inkepingen staan op het snijplan in LA1 en in de achtergrens.
- **MG25, MG10** `kern/handleiding.ts`, `kern/instructie/vanger.ts` (nieuw): het recept per paar ("ladevanger, paar n"), vóór het skelet van de doos en van de lade, met beide platen plat: aftekenen, snijden, stip, lijmen, tweede magneet, in de lade, proef. De namen in de zin zijn de codes van de tekening. MG11: één regel over veiligheid op het voorblad.
- **MG26**: standaard geen ladevanger; nieuw voorbeeld "Sieradendoos met ladevanger" (`sieradendoosVanger`, geen kaart) voor de PDF.
- **MU41** `kern/modulair/gereedschap.ts` (`soort: "magneet"`), `kern/modulair/bediening.ts` (`vangerKeuzes`), `module/vanger.ts` (`vangerGrenzen`, `sleepVanger`, `vangerAs`), `ui/studio/Studio.svelte`: het gereedschap Sluiting (M) op een lade zet de ladevanger aan of uit; de optiezone toont Ladevanger, de magneet (keuzelijst: vier chips passen niet op één regel), het paar (+ magneet, + staal) en Automatisch; slepen aan een magneet in 3D binnen MG6 (en 40 tussen de paren), dubbelklik = automatisch. Op een cel zonder lade: geweigerd met reden (`weiger.magneetModule`); een te lage lade: `weiger.magneetLaag`. Nieuwe teksten (nl, en): `box.vanger.aan`, `box.vanger.paarMagneet`, `box.vanger.paarStaal`, `box.hulp.vanger`. `kern/ruimte.ts`: `SleepAs.soort` kent `vanger`. Inventaris I239.
- **B-1, B-2** `kern/instructie/magneet.ts`: bij aftekenen de symbolen merk en meet na; bij de tweede magneet het symbool merk.
- **B-3** `kern/instructie/magneet.ts`, `instructie/camera.ts`, `instructie/handeling.ts`, `teken/beeld.ts`: de lijm in 3f staat in de loep (`Beeld.loepPunten`); g zonder rechte pijl, met het symbool aandrukken. De lijm was in 3f onzichtbaar omdat een later stuk van hetzelfde (door de BSP gedeelde) vlak eroverheen schilderde: een lijmstrook wordt nu getekend bij het stuk van haar vlak waar haar midden in ligt, één keer per bron (het vlak en elk vast papier erop, N40a).

- **BC22 (matrix)** `kern/instructie/vanger.ts`, nl/en: de zin van 2a had 18 woorden ("70,5 en 70,5 uit het midden"); de matrix gaf 1 rood (`modulair-vb-sieradendoosVanger@standaard`). Nu bij gelijke afstand één getal en "een inkeping" zonder "af" (15 woorden, `beeld.vangerAftekenen`); bij een verschillende afstand een eigen vorm (`beeld.vangerAftekenenApart`, 15 woorden). De nieuwe reeks `modulair-lv` gaf daarna 46 rood, alle BC22: de afwijkende aftekenzin (16 woorden) en de snijzin (16). Nu "Teken af op {wand}: … ; op {lade}: … en …" en "Snijd in {wand} en {lade} inkepingen van …" (zoals de Magneetdoos). Alle zinnen van de ladevanger hebben ten hoogste 15 woorden, in nl en en.

#### Tests (stap H)

- Nieuw: `tests/h28-ladevanger.test.ts` (MD24, MG22, MG25, MG26, MU41, de optiezone en het slepen; eerst rood) en `tests/h28-ladevanger.zwaar.test.ts` (het beeldmodel, het recept, de lijm in de loep, de matrixreeks; in `test:zwaar:boxbuilder`).
- Nieuw: `tests/ui/vanger-087.spec.ts` (MU41: klik op de lade, keuzelijst, paar, slepen, Automatisch, uit; schermbeelden `docs/0.8.7/png/studio/vanger-aan.png` en `vanger-slepen.png`). Vóór de eerste vastlegging veranderd: de controle op het aantal delen viel weg (LV1b wordt LA1, het aantal blijft gelijk); de magneet werd een keuzelijst.
- Nieuw in `tests/h28-magneet-handleiding.test.ts`: B-1/B-2 (merk) en B-3 (lijm in de loep, g zonder rechte pijl).
- Veranderd met reden (nieuw voorbeeld, stap H): `tests/h27-modulair.test.ts` (MA1: de lijst met `sieradendoosVanger`).
- Nieuwe matrixreeks `matrix087Vanger()` in `tests/helpers/composities.ts` (ids `modulair-lv-NNN@maat`: de combinaties van MT12 met een lade die er staat, plus een ladevanger, om en om met een staalplaatje), in `tests/h27-matrix.zwaar.test.ts`. De nieuwe test van de reeks verwachtte eerst in elk ontwerp een vanger; in twee ontwerpen wordt de lade ná de vanger lager (de richel), en dan geeft de kern de melding `magneet-lade-laag` met remedie (MG6). De test (nog niet vastgelegd) aanvaardt nu een vanger óf die melding.

#### Referenties die veranderen (W4)

- `tests/referenties/magneetdoos.json`, `modulair-magneetInzet.json`, `modulair-magneetLade.json`: het beeldmodel van het recept `bak.magneet` (B-1 t/m B-3: symbolen, loep, pijl, begin van de lijmbeweging). Geen andere referentie verandert.
- PDF's opnieuw: `docs/0.8.7/pdf/magneetInzet.pdf`, `magneetLade.pdf` (B-1 t/m B-3), `sieradendoosVanger.pdf` (nieuw).
- Geen nieuwe bibliotheken (W7).

### Stap I – magneet op de klep, het dekseltje en het deurtje (MD24, MG23, MG24, MG25, MG26, MU41)

- **MD24** `kern/modulair/boom.ts`, `kern/bestand.ts`: `Dek.magneet?` en `Deur.magneet?` (`{ magneet, paar, plaats? }`, zoals `Lade.vanger`); het bestand leest en schrijft ze.
- **MG23** `kern/modulair/module/klep.ts`, `module/vanger.ts`: onder de vrije rand van een klep of dekseltje een magneetvlak MV (plaat "in", lengte tussen de dragers, breedte 2 · afstand + spleet, de bovenkant op de hoogte van de deksteunen) op een magneetsteun MS (rechtop tegen de wand aan de vrije zijde). De vrije zijde: bij een klep tegenover het scharnier; bij een dekseltje de eerste zijde zonder deksteun (`vrijeZijde`). Eén of twee paren (`sluitingen`, automatisch), 10 van de vrije rand, op 0,5. Meldingen `magneet-kort` (cel < 60 haaks op de vrije rand, `MAGNEET_CEL`) en `magneet-cel` (V181).
- **MG24** `module/deurtje.ts`, `module/vanger.ts`: met een magneet is de aanslag één plaat van 25 breed met een uitstek (2 · rand hoog) waar de magneet in komt; de magneet in het deurtje 10 van de vrije rand, in de hoogte in het midden; die in de aanslag ertegenover. De aanslag wordt bekleed met een vel van de nieuwe lengte (BC19).
- **MG25** `kern/handleiding.ts`, `kern/instructie/vanger.ts`, `kern/modulair/modules.ts`: hetzelfde recept per paar (aftekenen, snijden, stip, lijmen, tweede magneet, proef) met beide platen plat; nieuwe kop `hkop.magneetModule`; de onderdelen magneetsteun en magneetvlak (bekleden, plaatsen: `samen.magneetsteunPlaatsen`, `samen.magneetvlakPlaatsen`) vóór de klep. Gelijke paren (één soort klep × n) zijn één stap met × n (HL8). `vangerBlokken` is veralgemeend (`vangerAssen`: de as langs, de hoogte, de dikterichting en "onder").
- **MG26**: standaard geen magneet; twee nieuwe voorbeelden zonder kaart voor de PDF: "Theedoos met magneten" (`theedoosMagneet`, drie dekseltjes) en "Doos met luikjes met magneet" (`luikjesMagneet`, het deurtje).
- **MU41** `kern/modulair/gereedschap.ts`, `bediening.ts`, `ui/studio/Studio.svelte`: het gereedschap Sluiting (M) op een klep, dekseltje of deurtje zet de magneet aan of uit; de optiezone toont "Magneet" (in plaats van "Ladevanger"), het paar en Automatisch; slepen langs de vrije rand (en bij het deurtje in de hoogte). Weigeringen met reden en remedie: `weiger.magneetKort`, `weiger.magneetVrij` (een deksteun aan de vrije zijde), `weiger.magneetCel` (een module of ruimte in de cel, of geen vast dek eronder); een vast dek: `weiger.magneetModule`.
- **I-1 (blinde lezer)** `kern/instructie/bekleden/index.ts`: de zin bij de flappen van de magneetsteun noemde "het schot"; nu `beeld.magneetsteunFlappen` (nl, en).
- Nieuwe teksten (nl, en): `lid.magneetvlak`, `lid.magneetsteun`, `onderdeel.magneetvlak.*`, `onderdeel.magneetsteun.*`, `vlak.*.magneetvlak`, `vlak.*.magneetsteun`, `huitleg.magneetvlakBekleden`, `huitleg.magneetsteunBekleden`, `samen.magneetsteunPlaatsen.*`, `samen.magneetvlakPlaatsen.*`, `samen.aanslagPlaatsen.uitlegMagneet`, `melding.magneet-kort`, `melding.magneet-cel`, `hkop.magneetModule`, `beeld.vangerStipModule`, `beeld.vangerAftekenenRand*`, `beeld.magneetsteunFlappen`, `box.vanger.magneet`; veranderd: `weiger.magneetModule.remedie`, `box.hulp.vanger` (algemeen).

#### Tests (stap I)

- Nieuw: `tests/h28-magneet-module.test.ts` (MD24, MG23, MG24, MG25 met × 3, MG11, MG26, MU41; eerst rood) en `tests/h28-magneet-module.zwaar.test.ts` (de matrixreeks; in `test:zwaar:boxbuilder`).
- Nieuw: `tests/ui/magneet-module-087.spec.ts` (MU41 op de klep en het deurtje; schermbeelden `docs/0.8.7/png/studio/magneet-klep.png` en `magneet-deurtje.png`).
- Nieuwe matrixreeks `matrix087Module()` in `tests/helpers/composities.ts` (51 ontwerpen `modulair-mm-NNN@maat`: kleppen, dekseltjes en deurtjes met een magneet), in `tests/h27-matrix.zwaar.test.ts`. Rood eerst: 34 van 53 (de magneetsteun botste met lagere steunen, richels en schotten; kringen in de volgorde; HM2; BC22; BC19). Hersteld met V181 en V182 (zie de status); daarna 44 van 44 in het deel.
- Veranderd met reden (nieuwe voorbeelden, stap I): `tests/h27-modulair.test.ts` (MA1: de lijst met `theedoosMagneet` en `luikjesMagneet`), `tests/h28-ladevanger.test.ts` (MG26: het aantal vangers per voorbeeld; de twee nieuwe voorbeelden hebben er 3 en 1).

#### Referenties die veranderen (W4)

- Geen: de 32 referenties blijven gelijk (`test:zwaar:boxbuilder` 114 groen).
- Schermbeelden opnieuw (Playwright): `docs/0.8.7/png/studio/vanger-aan.png`, `vanger-slepen.png` (het label van de optiezone).
- PDF's nieuw: `docs/0.8.7/pdf/theedoosMagneet.pdf`, `docs/0.8.7/pdf/luikjesMagneet.pdf`.
- Geen nieuwe bibliotheken (W7).

### Stap J – het venster (MD25, VN1–VN6, MU42, MU44)

- **MD25** `kern/modulair/boom.ts`, `kern/bestand.ts`: `Dek.venster?` (`DekVenster`: `{ x, y, l, b, folie? }`, x van de linkerrand, y van de voorrand, zoals OP5; zonder folie een open gat); het bestand leest en schrijft het.
- **VN1–VN5** `kern/modulair/module/venster.ts` (nieuw): het venster in een klep, een dekseltje of een dichte bovenkant (niet in een tussenbodem: `melding.venster-dek`). Standaard 20 rondom (`vensterStandaard`); rondom ten minste 15, het kleinste venster 20 (`vensterMinimum`, V153); scharnier, lipje, knop en magneet ten minste 5 van het venster (VN5; `melding.venster-afstand`, `melding.venster-rand`). De plaat wordt een plaat met gat (OP7: stukken `-g1` … `-g8`).
- **VN3** `kern/bekleding/vormen.ts`, `uitslagen.ts`, `vlakken.ts`: het bovenvel loopt over het gat en wordt na het drogen van hoek naar hoek ingesneden (`plaatMetVenster`: gatranden als vouwlijnen, flappen t + o); de spiegel krijgt een gat 1 groter per zijde, vooraf uitgesneden (`spiegelMetVenster`).
- **VN4, VN6** `kern/handleiding.ts`, `kern/instructie/greep.ts`: de folie (`folieMaat`: 10 groter rondom) als greepstap "folie": lijm rondom het venster op de flappen, folie leggen. Bij een klep of dekseltje na het lipje, vóór de onderzijde; bij een dichte bovenkant tussen boven- en onderzijde, met het dek omgedraaid. In 3D een doorzichtig vlak van 0,05 (`FOLIE_DIKTE`, `GROEP_FOLIE`), in de werkstukstaat pas na haar stap (`werkstuk.ts`).
- **MU42** `kern/modulair/gereedschap.ts`, `bediening.ts`, `ui/studio/Studio.svelte`, `ui/studio/Modulairpaneel.svelte`: het gereedschap Klep zet het venster aan en uit (`vensterKeuzes`: schakelaars Venster en Folie, de vier maten om te typen); slepen van een rand schaalt het venster, slepen in het midden schuift het (`vensterGreep`, `sleepVenster`); dubbelklik zet de standaard terug. Weigeringen met reden en remedie: `weiger.vensterDek`, `weiger.vensterEen`, `weiger.vensterKlein`, `weiger.vensterRand`, `weiger.vensterAfstand`.
- **MU44** `kern/modulair/plaats.ts`, `ui/studio/Opbouw.svelte`: de Opbouw toont de magneet op een module ("Magneet 10 × 3 · 2 paar") en het venster ("Venster", "Venster · folie").
- **3D** `drie-d/boom.ts`, `drie-d/weergave.ts`, `ui/Weergave3D.svelte`: de stand per scharnier uit `standBij` (AZ4, MR29): eerst het deksel, dan de kleppen; anders sneed een klep met venster door de bak (h20).
- **Voorbeeld** `kern/modulair/voorbeeld-bomen.ts`: "Doos met venster" (`venster`, een klep met venster en folie).
- **Het insnijden in het beeld** `kern/instructie/opening.ts` (`liggend`): het bovenvel van een plaat met gat wordt ingesneden met het werkstuk omgedraaid: "Draai om", de beelden van het recept met de stukken van het werkstuk (BC10), "Draai terug". Een spiegel (gat vooraf uitgesneden) krijgt geen insnijden.
- **De spiegel als één vel** `kern/bekleding/vouwreeks.ts` (`gatRingen`), `instructie/bekleden/index.ts`, `instructie/raster.ts` (`rondGat`), `instructie/handeling.ts` (`BeeldPapier.gaten`), `instructie/controle.ts` (BC19): een gesloten ring van sneden binnen het vel (het gat van de spiegel) deelt het vel niet in panelen; het beeld tekent het vel met zijn gat (in stukken rond het gat, de hulplijnen zonder rand); BC19 telt het vel buiten zijn gat tegen de doelplaten samen. Ook gerepareerd: `heleStukken` nam bij een gedraaide plaat met gat de vorm van het eerste stuk over (het vel lag op één hoekstuk, blinde lezer: "P11 ligt verkeerd").
- **Geesten** `instructie/camera.ts`: een plaat met gat (stukken) telt als één plaat, ook buiten de bak (V104 veralgemeend).
- **Draai om (OM1)** `instructie/stappen.ts`: geen tweede "Draai om" als de vorige stap het deel omgedraaid liet (de onderzijde van een klep na lipje en folie: blinde lezer); een stap op een deel dat nog niet omgedraaid ligt, zonder eigen beeld "Draai om" (het lipje van een dekseltje, de folie van een dek), krijgt er een.
- **Dek** `kern/modulair/modules.ts`, `module/dek.ts`, `instructie/modulair.ts`: alle stukken van een dek met gat (en de folie) horen bij het dek (INV2, INV4); "dek plaatsen" kent de stukken (BC22).
- **Folie-lijmbeeld** `instructie/greep.ts`: de plaat is het actiedeel (BC21) en de zin noemt haar code (BC12); veranderde tekst `beeld.folieLijm` (nl, en).
- Nieuwe teksten (nl, en): `hulpmiddel.folie`, `weiger.venster*`, `melding.venster-*`, `hkop.folie`, `huitleg.folie`, `beeld.folieLijm`, `beeld.folieLeggen`, `rolkort.folie`, `hulp.folie`, `box.klep.venster*`, `box.klep.folie`, `box.opbouw.magneet`, `box.opbouw.venster`, `box.opbouw.vensterFolie`.

#### Tests (stap J)

- Nieuw: `tests/h30-venster.test.ts` (MD25, VN1–VN6, het recept, MU42 keuzes en slepen, MU44, `rondGat`; eerst rood) en `tests/h30-venster.zwaar.test.ts` (de matrixreeks; het insnijden met omdraaien bij een klep en een dek).
- Nieuw: `tests/ui/venster-087.spec.ts` (MU42: schakelaars, maten, slepen; schermbeelden `docs/0.8.7/png/studio/venster-folie.png` en `venster-slepen.png`).
- Nieuwe matrixreeks `matrix087Venster()` in `tests/helpers/composities.ts` (23 ontwerpen `modulair-vn-NNN@standaard`: de paarsgewijze combinaties van MT12 met een klep, dekseltje of dichte bovenkant, om en om met folie; een klein ontwerp weigert terecht, VN2), in `tests/h27-matrix.zwaar.test.ts`. Rood eerst in het deel: INV2, INV4, BC10, BC12, BC19, BC21, BC22, BC2, BC2b; hersteld (zie boven).
- Veranderd met reden: `tests/h20-stand-os1.test.ts` (de helper zet de stand per scharnier, zoals de Studio: `zetScharnieren(boom, open, null, scharnieren)`), `tests/h27-modulair.test.ts` (MA1: de lijst met `venster`), `tests/h27-m2.test.ts` (V81, F-5: het lijmbeeld van het lipje is niet meer het eerste beeld van de stap, want het dekseltje wordt nu eerst omgedraaid; de test zoekt het lijmbeeld, de verwachtingen blijven gelijk).
- **De stand van de spiegel** `bekleding/vouwreeks.ts` (`plaatsBasis`): een rechthoekig vel met gat past in twee standen even goed; bij een venster uit het midden kiest de vouwreeks de stand waarin de rand van het gat op het karton van de plaat ligt (matrix: BC19 bij `modulair-vn-013`, `-065`).
- **Kubus (J-1, blinde lezer)** `instructie/stappen.ts`: in een omgedraaide stap toont de oriëntatiekubus B onder in elk beeld na "Draai om", ook in de beelden van het bekleden (bestond al bij het binnen bekleden van een deksel).
- **Het gat van de spiegel in elk beeld** `instructie/bekleden/index.ts`: ook in het vel naast het werkstuk (16a) en in het hele vel.

#### Referenties die veranderen (W4)

- `tests/referenties/modulair-theedoos.json`: "Draai de plaat om" vóór het lipje van het dekseltje (14a); het dubbele "Draai de plaat om" vóór de onderzijde valt weg; de kubus B onder.
- `tests/referenties/modulair-luikjes.json`: het dubbele "Draai de klep om" vóór de onderzijde valt weg (10a); in stap 13 is een beeld van achter niet meer nodig (de wand B2 met opening is als geheel doorzichtig); de kubus B onder.
- `tests/referenties/kraagdoos.json`, `o3.json`, `bakkentoren-d5.json`, `d3.json`, `d7.json`: alleen de kubus (`omgedraaid`) in de beelden van een omgedraaide stap (39 beelden in 7 referenties samen).
- PDF nieuw: `docs/0.8.7/pdf/venster.pdf` (Doos met venster, 58 pagina's); PNG's `docs/0.8.7/png/venster/`, contactbladen `docs/0.8.7/contact/venster-01.png` … `-15.png`.
- Schermbeelden nieuw: `docs/0.8.7/png/studio/venster-folie.png`, `venster-slepen.png`.
- Blinde lezer: `docs/0.8.7/blind-j1/` (ronde 1), `docs/0.8.7/blind-j/` (ronde 2); zie `docs/0.8.7/blinde-lezer.md`.
- Geen nieuwe bibliotheken (W7).

### Stap K – de hele matrix, blinde lezer, paginacontrole, Engelse PDF, rekentijd (STOP 3)

#### Hersteld

- **Kaart Doos met venster (MU46)** `kern/templates/index.ts`: de kaart stond niet in `KAARTEN` (in stap J vergeten; Playwright vond het, de groep Modulair had 9 kaarten). Nieuwe tekst `preset.venster` (nl "Doos met venster", en "Box with a window").
- **BC15 (SN5) bij een plaat in stukken** `instructie/controle.ts`: de spleet wordt gemeten langs de stukken van de plaat onder de helft van de strook (een klep met een venster uit het midden: het linnen ligt over drie stukken; een deurtje: één stuk, DT4). Gevonden door de matrix: `modulair-venster@groot` ("middellijn 51,95 mm naast de spleet"). Test eerst rood in `tests/h30-venster.zwaar.test.ts`. Geen beeld verandert.
- **Namen in de PDF (eigen paginacontrole)** `pdf/handleiding.ts` (`laagNaam`, `uitslagdeelNaam`), `ui/uitslagnamen.ts`, `ui/namen.ts`:
  - de laag van een klep, dekseltje of deurtje met nummer heet "Klep boven 2" (was "klep2.boven" in de titel van de aftekening);
  - een deelnaam die zelf een uitslagdeel is komt er niet nog eens achter ("Binnenkruis", was "Binnenkruis kruis"; en "Inner cross", was "Inner cross kruis"), en een intern id ook niet ("Binnenlinnen", was "binnenlinnen klep1.scharnier");
  - de onderdelenlijst en het snijoverzicht noemden "deel.KL1", "deel.KS1", "deel.DS1", "deel.MV1", "deel.MS1" (ouder dan 0.8.7: Theedoos, Doos met luikjes, de magneetvoorbeelden, Doos met venster).
  - Nieuwe teksten (nl, en): `uitslag.deel.vel`, `uitslag.deel.binnenlinnen`, `deel.modulair.KL#`, `DS#`, `KS#`, `MV#`, `MS#`, `preset.venster`.

#### Tests (stap K)

- Nieuw in `tests/h27-herstel-087.test.ts` (eerst rood): de namen van de uitslagdelen (nl, en), elk kartondeel van elk voorbeeld heeft een naam, de titels van de aftekeningen noemen geen intern id, de drie kaarten van MU46.
- Nieuw in `tests/ui/modulair-snelheid.spec.ts`: MU47, de rekentijd in de worker op de drie nieuwe kaarten.
- Veranderd met reden (MU46, drie nieuwe kaarten in de groep Modulair; zo ook in stap G voor de kern, maar daar vergeten in Playwright): `tests/ui-boxbuilder/kaartrenderer.test.ts` (modulair 10, 30 kaarten), `tests/referenties.test.ts` (33), `tests/ui/hoofdmenu.spec.ts` (HM2: modulair 10, was 7), `tests/ui/templatekeuze.spec.ts` (8.1, TN1–TN3: 30 kaarten met de namen, was 27).

#### Referenties die veranderen (W4)

- Nieuw: `tests/referenties/modulair-venster.json` (de kaart Doos met venster).
- Alle 17 PDF's in `docs/0.8.7/pdf/` opnieuw gemaakt met de code van stap K (de stappen D–J veranderden de beelden; de namen hierboven), met hun PNG's en contactbladen. Nieuw: `docs/0.8.7/pdf/magneetInzet-en.pdf` (de Engelse PDF), `docs/0.8.7/png/magneetInzet-en/`, `docs/0.8.7/contact/magneetInzet-en-01.png` … `-07.png`.
- Schermbeeld nieuw: `docs/0.8.7/png/studio/hoofdmenu-modulair.png` (de groep Modulair, 10 kaarten).
- Blinde lezer: `docs/0.8.7/blind-k/`; zie `docs/0.8.7/blinde-lezer.md`.
- Geen nieuwe bibliotheken (W7).

### Stap L – besluit STOP 3, opruimen, versie 0.8.7

#### STOP 3 (12 dec 2026): "neem de voorstellen over"

De gebruiker neemt de voorstellen van STOP 3 over. V197, V198 en V199 zijn besloten zoals voorgesteld (geen controle per onderdeel in 0.8.7; de rekentijd wordt op Windows gemeten). De vier punten van de blinde lezer met een voorstel zijn uitgevoerd:

- **H-1 (ook B-10, K-2), `teken/symbolen.ts`:** het symbool "meet na" is een liniaal met maatstreepjes en een vinkje. Het was een ronde pijl; die las als "omdraaien". Het symbool staat in de legenda van elke handleiding (dat was al zo); "merk" staat in de legenda van een handleiding die het gebruikt (MH9). De blinde lezer kreeg een legenda van een handleiding zonder "merk". In de onderdelenlijst blijft het teken ⟲ achter een maat staan (tekst, geen tekening).
- **J-9, `teken/beeld.ts` (BT3a):** vouwkarton in een kleur dicht bij karton krijgt streepjes (0,7 mm, om de rij verschoven) in plaats van stippen. Papier houdt de stippen van BT3.
- **K-1, `kern/instructie/samenvoegen.ts`, `kern/instructie/camera.ts` (MG23):** het beeld "Smeer lijm op de bak, op de plaats van het magneetvlak" toont de lijm op de bovenkant van de magneetsteun (2 breed), met een loep op een stuk van 6 mm van de eerste strook. De steun is het actiedeel (BC21, BC25); in de loep (10:1) ligt de lijm tussen de contouren. `zetLoep` kent nu een beeld met alleen `loepPunten`. Een eerste poging met de steun als gastheer (zonder contour) gaf 17 rood in de matrix (BC21 "geen actiedeel", BC25): teruggedraaid, geen controle veranderd.
- **K-3, `kern/instructie/magneet.ts`, `kern/instructie/vanger.ts` (MG10 g, MG22–MG24):** het beeld "controleer of de magneten aantrekken" heeft geen symbool meer (was "aandrukken").
- **Regeldocument:** 25.2.3 (liniaal met een vinkje), BT3a (nieuw), MG10 (beeld g zonder symbool), MG23 (de lijm op de magneetsteun).

#### Tests (stap L)

- Nieuw `tests/h25-besluit-stop3-087.test.ts` (4 tests): het symbool "meet na" (liniaal, geen boog); stippen voor papier en streepjes voor vouwkarton.
- `tests/h28-magneet-module.zwaar.test.ts`: K-1 (Theedoos met magneten: 3 lijmstroken van 2 × 84 op MS1, de steun is het actiedeel, de loep staat op de lijm).
- `tests/h28-magneet-handleiding.test.ts` en `tests/h28-ladevanger.zwaar.test.ts`: het proefbeeld heeft geen symbool (was: bevat "aandrukken"). De regel is veranderd door het besluit bij K-3, niet versoepeld.

#### Referenties die veranderen (W4, W9)

- `magneetdoos`, `modulair-magneetInzet`, `modulair-magneetLade`: alleen de hash van het beeldmodel (K-3: het proefbeeld zonder symbool). De beelden per stap en de stuklijst zijn gelijk. De andere 30 referenties zijn gelijk.

#### PDF's en beelden

- Alle 18 PDF's in `docs/0.8.7/pdf/` opnieuw, met PNG's en contactbladen: de legenda van elke PDF heeft het nieuwe symbool "meet na"; de PDF's met een inzet (`bak-met-inzet`, `inzet-open`, `inzet-drie`, `magneetInzet`, `magneetInzet-en`) hebben streepjes op het vouwkarton; `theedoosMagneet` pagina 23 (19a–19c: de lijm op de magneetsteun, een andere kijkrichting voor de stap); de proefbeelden met magneten zonder symbool (`magneetInzet`, `magneetLade`, `sieradendoosVanger`, `theedoosMagneet`, `luikjesMagneet`).

#### Versie en opruimen

- Versie 0.8.7 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock`.
- `CHANGELOG.md`: het blok 0.8.7.
- Alle modules van 0.8.7 zijn `vrij` (W4); geen tijdelijke tests. Geen nieuwe bibliotheken (W7).

## 0.8.6 – 7 december 2026 – plan 0.8.6

Bouwplan 0.8.6: modulaire dozen deel 2 (stappen A t/m N, branch `0.8.6-modulair`). Nieuw in de modulaire doos: de richel en vakken als steun, het vaste dek, de lade (met een volle of een gedeeltelijke opening), het dekseltje en de klep, het deurtje, een gat en een uitsparing in een wand, vaste vakken op een tussenbodem, en de grepen lipje, knop, halve maan en duimuitsparing (H27, H30). Nieuwe kaarten in de groep Modulair: Sieradendoos, Theedoos, Doos met luikjes en Ladedoos. De handleiding kan een doorsnede tonen (K7), en een voorbeeld kan als Engelse PDF. De zware matrix (MT12) toetst 840 gevallen (een ontwerp in een maat). Eén motor (G6): alles gaat langs dezelfde weg naar stuklijst, uitslagen, tekeningen en handleiding. De oude kaarten geven dezelfde uitvoer (G1), behalve de pijlen van de flappen van een schot (J-4, stap M2): de referenties `o1`, `o2`, `o4` en `scharnierdoos-li150` hebben daardoor een nieuwe hash. Geen nieuwe bibliotheken (W7). Het verslag van de blinde lezer staat in `docs/0.8.6/blinde-lezer.md`; de open voorstellen staan in `docs/status/0.8.6-modulair.md`.

**Versie:** 0.8.6 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock`.

### Stap A: nulmeting

- Geen wijziging in de code. De cijfers staan in `docs/status/0.8.6-modulair.md`.

### Stap B: achterstand van 0.8.5 (K6)

#### B1 register en MU14 (O1)

- `kern/modulair/register.ts`: de steun en de losse bak hebben de status `vrij`. Nieuw: `GEREEDSCHAP_MODULE` (Niveau → steun, Bak → losse bak), `zichtbareGereedschappen(proef)` en `proefAan(zoek)`.
- De Studio leest het register: een gereedschap van een module met de status `proef` staat alleen in het venster (en werkt alleen met de sneltoets) met `?proef=1` in het adres.

#### B2 zware tests in de CI (O2, K6 b)

- Nieuwe scripts: `npm run test:zwaar:boxbuilder` (referenties, composities en Magneetdoos, zwaar; 94 tests, ongeveer 1 min lokaal) en `npm run test:matrix` (de volle modulaire matrix, ongeveer 6 min; alleen met de hand en vóór een release).
- `.github/workflows/build.yml`: nieuwe stap "Zware tests Boxbuilder" (`test:zwaar:boxbuilder`).

#### B3 draagvlak (O4, MU22, besluit V2)

- Nieuw: `draagvlakVan(ontwerp, pad)` in `kern/modulair/cellen.ts`: per steun ts − de speling aan die zijde (na het afronden van de bak). Naaidoos: 2,4 − 1,1 = 1,3.
- Eigenschappen › Cel toont "Draagvlak per steun" (berekend) als er een bak op steunen rust. Nieuwe teksten: `box.cel.draagvlak`, `box.cel.draagvlak.tip`.

#### B4 drie symbolen (MH9, O6 deels)

- Nieuwe pijl `heenEnTerug` (punt aan beide einden, ten minste 16 mm) en nieuwe symbolen `merk` (potlood met stip) en `halveSlag` (halve slag om de staande as). De vaste lijst `SYMBOLEN` blijft gelijk; nieuw is `SYMBOLEN_EXTRA`.
- De legenda toont de nieuwe pijl en symbolen alleen als de handleiding ze gebruikt; zonder die staat de legenda op de plaats van 0.8.5 (G1).
- Recepten (alleen modulair en Magneetdoos):
  - de schuifbak: een dubbele pijl in plaats van een rechte pijl;
  - de tweede lus: het symbool "halve slag" in plaats van "omdraaien";
  - Magneetdoos 3c (stip zetten): het symbool "merk", geen pijl, handeling `controleren` in plaats van `plaatsen`.
- Gewijzigde tekst (SP4): `beeld.lusLijmVolgende` "Draai de bak een halve slag. Lijm de tweede lus zo op wand {wand}." (BC22: ten hoogste 16 woorden). Nieuw: `symbool.merk`, `symbool.halveSlag`, `legenda.pijlHeenEnTerug`.
- Regeldocument: H25.2.3 (twee symbolen) en BT6 (de dubbele pijl).
- `tests/h27-beelden.test.ts` (MR20, tweede lus): verwacht nu "halve slag" in plaats van "omdraaien" (de regel is veranderd door B4, niet versoepeld).
- **Gewijzigde referenties (G1):**
  - `magneetdoos.json`: beeld 3c, soort `plaatsen` → `controleren`; hash van het beeldmodel.
  - `modulair-naaidoos.json`, `modulair-schrijfdoos.json`, `modulair-bakInBak.json`: de zin van de tweede lus; hash van het beeldmodel.
  - `modulair-leeg.json` en de 21 oudere referenties: gelijk.
- Blinde lezer: `docs/0.8.6/blinde-lezer.md`; de 5 gewijzigde beelden zijn gelijk gelezen.

#### B5 namen op snijvel en linnenvel (O8, alleen modulair en magneetdoos)

- `plaatLabels` (`kern/kartonindeling.ts`, één functie, ook voor de inkepingen van de magneten): een code die op een cijfer eindigt krijgt een punt voor het stuknummer: "MC1.1" in plaats van "MC11". `grijsbordKeuze(grijsbord, template)` zet dit aan voor modulair en magneetdoos (`kern/herzien.ts`: `herzien` staat nu in een eigen bestand; `recept.ts` geeft het door).
- Aftekening van papier en linnen (`naamBuiten`): past de naam niet in een smalle strook, dan staat hij ernaast met een lijntje naar de strook (Naaidoos: P10 en P11 op het linnenvel).
- Geen referentie gewijzigd door B5 (de namen staan niet in de referenties).

#### B6 gum en lussen (O9)

- Nieuw: `gumDoel(ontwerp, pad)` (`kern/modulair/gereedschap.ts`): wat de gum weghaalt (de bak of het bovenste niveau). De statusbalk toont met de gum op een modulaire doos de uitleg, en boven een bak of niveau wat weggaat. Nieuwe teksten: `box.gum.uitleg`, `box.gum.bak`, `box.gum.niveau`.
- Gedrag: de gum wijst nu ook een cel aan in 3D (de geest in vermiljoen vóór de klik, MU4). In 0.8.5 kreeg de gum geen geest, omdat de weergave in de penseelstand alleen het zweven doorgaf.
- 3D: in een dichte doos liggen de lussen plat over de rand van hun bak (`drie-d/lus.ts`, `lusPlat`); open staan zij. Alleen de weergave; de beelden van de handleiding veranderen niet (G1; zie de open vraag in het statusbestand).

#### K6 (c): grens van `npm test`

- W1 in CLAUDE.md: `npm test` < 45 s (was 20 s). "Een test van meer dan 1 s is een fout" blijft.

#### Overig

- `tests/h27-export-085.zwaar.test.ts`: de uitvoermap komt uit `MAP` (standaard `docs/0.8.5`). `scripts/blind-085.cjs`: `RECEPT` en `ONTWERPEN` uit de omgeving.
- Nieuwe tests: `tests/h27-achterstand-086.test.ts` (23 tests, eerst rood) en een UI-rooktest in `tests/ui/modulair.spec.ts` (draagvlak, gum, doos dicht).

### Stap C: regeldocument (concept)

- Regeldocument, concept 0.8.6:
  - 27.1: nieuwe begrippen
  - 27.3: drager, DR1–DR12
  - 27.6: MS5–MS9
  - 27.8 en 27.9: MR26–MR30
  - 27.10: stand en "niet in 0.8.6"
  - 27.14 t/m 27.18: dek, lade in een cel, klep en dekseltje, deurtje, greep
  - 27.19: K1–K10 met getallen en de voorstellen V14–V34
  - 27.20: testwaarden
  - nieuw hoofdstuk H30 (opening, OP1–OP9)
- Elke regel heeft een voorbeeld met getallen. `tests/h27-h30-regeldocument.test.ts` rekent ze na met de bouwstenen.
- Doorsneden: `docs/0.8.6/schets/` (7 SVG's en PNG's), getekend door `scripts/schets-086.cjs`.
- `tests/h27-h28-regeldocument.test.ts` telt de 50 regels van 0.8.5 zonder de nieuwe regels van 0.8.6. `tests/h27-modules.test.ts` (MT9) sluit de regels van 0.8.6 uit, zoals de regels van 27.10. Hun test komt met MT20.
- Geen wijziging in de code; de referenties zijn gelijk.

### STOP 1: akkoord

- De gebruiker gaf akkoord op 27.14–27.19, H30 en alle voorstellen (6 dec 2026).
- Regeldocument: het label "Concept 0.8.6" is nu "Akkoord 0.8.6". 27.19 heet "Besluiten bij STOP 1"; V35–V37 zijn nieuw (drager lang bij een deurtje, vloer 0,1 lager, lussen in het dicht-beeld in 0.9).
- `tests/h27-h30-regeldocument.test.ts` controleert het nieuwe label.

### Stap D: dragers en dek (plak 1, spoor A)

Eerst rood: `tests/h27-drager.test.ts` (D1, D2) en `tests/h27-dek.test.ts` (D3); samen 95 tests.

#### D1 richel (MD17, DR1–DR5, DR8, DR11)

- Model (`kern/modulair/boom.ts`, `bestand.ts`): `Niveau.dragerSoort` (steun · richel · vakken) en de zijden "geen" (`DragerZijden`). Een bestand van 0.8.5 heeft ze niet en opent gelijk (G11).
- `kern/modulair/steun.ts`: `DragerInvoer` (zijden, soort, top, basis, vanaf). Een richel is 12 hoog (MS9), bekleed als een schot, met de bovenkant op de hoogte van een steun (DR1). De cel eronder houdt de volle maat (DR3).
- Kader `richel` (`kaders.ts`, DR2): de cel onder een richel is ten minste 12 + 15 hoog, met de remedie "Kies steunen" (`weiger.richel`).
- De mal (DR4) staat in de stuklijst onder Hulpmiddelen (`rolkort.mal`). Recept "richel op de mal" (`samen.richelsPlaatsen`): mal plaatsen, richel lijmen, mal weg, per zijde. Bij "mal weg" begint de pijl aan de mal en wijst van de wand af, met richtlijnen naar waar hij stond (blinde lezer D).

#### D2 vakken als steun (MD13, DR6–DR10, MR27)

- `Niveau.ruimte`: een cel met een eigen ruimte (een vakindeling van H12, zonder bak). `ruimteIn(niveau)` geeft de eigen ruimte of die van de losse bak.
- Gereedschap Vakken/Indeling op een cel (`gereedschap.ts`): maakt de eigen ruimte; weigert zonder vloer (`weiger.vloer`) of op een cel zonder dek en zonder niveau erboven (`weiger.cel`). Gereedschap Bak weigert in een cel met een eigen ruimte (`weiger.eigenRuimte`). Gereedschap Drager: "geen" alleen bij de soort vakken (`weiger.dragerGeen`).
- Dragende schotten: hoogte = de top van de drager (`draagTop`), en ze staan in de onderdelen als `schotten` (DR11). De greep in de Studio ligt op het dragende schot (`grepen(r)` in `plaats.ts`).
- Melding `kantelen` (V29): een bak die alleen op schotten rust en tussen ¼ en ¾ van de beklede bak steun krijgt.
- Recept "schotten in een cel" (`samen.schottenInVakPlaatsen`): ná de steunen en de schotten van de gastheer; die staan in het beeld (MR27).

#### D3 dek, alleen de soort "vast" (MD7, MD9, DK1–DK10)

- `Niveau.dek` (`Dek`: soort, zijden en soort van de deksteunen, kant, greep, speling). Gereedschap Dek; de gum neemt eerst de module, dan het dek, dan het niveau (`box.gum.dek`).
- Tussenbodem (TB) en dichte bovenkant (DK): karton = vak − 2 · 0,5 − 2p (`DEK_PAS`), midden in het vak; deksteunen DK5. De vloer boven een tussenbodem: basis + top + p + ts (DK3, DK4).
- Onderdelen `tussenbodem.<gast>.<vak>.<niveau>` en `dek.<gast>.<vak>` (soort `plaat`): een boven- en een onderkant (`vrij-plaat`, omslag 15; de onderkant L − 4 × B − 4, zonder omslag). `kern/bekleding`: een plaat kan een eigen omslag hebben (`omslag`, standaard 15).
- Recept "plaat op de steunen" (`samen.dekPlaatsen`): lijm op de bovenkant van de dragers (alleen waar het dek rust), plaatsen, aandrukken. Koppen `hkop.dekBoven` en `hkop.dekOnder`.
- Melding `niet-bereikbaar` (DK7): een cel onder een dek zonder lade, deurtje, dekseltje of klep.

#### Tests en hulpmiddelen

- `tests/helpers/composities.ts`: zes composities van D in `modulaireVoorbeelden` (richel, vakken-als-steun, vakken-zonder-steunen, tussenbodem, dichte-bovenkant, richel-onder-dek).
- `tests/h27-export-085.zwaar.test.ts`: drie nieuwe kaarten (`naaidoos-richels`, `naaidoos-vakken`, `tussenbodem`).
- Twee tests van de testagent hersteld, niet versoepeld: DR5 zocht de stap op een id zonder het achtervoegsel `:richels.bak.1`; DK6 mat vanaf de bovenkant van het blok, niet vanaf de bovenrand van de beklede wand (0,8 mm).
- De tests van D roepen `vulBekleding` aan na het veranderen van het ontwerp, zoals de Studio.
- Geen referentie veranderd (G1).

#### Besluiten na stap D (V38–V52, 6 dec 2026)

De gebruiker: "Alle voorstellen akkoord. Losse bak mag tussen de richels staan." Vastgelegd in 27.19 (V38–V52) en in de regels DR3, DK8, DK9, DK10, GP1, MR20 en OP6. Eerst rood: 11 tests in `tests/h27-dek.test.ts` en `tests/h27-drager.test.ts`.

- **V38 (DR3, DK8):** een losse bak onder richels staat tussen de richels: `NiveauMaat.bakRuimte` (`cellen.ts`) is de cel min ts aan elke richelzijde; de volle maat (`netto`) blijft voor een lade (LC3). Naaidoos: losse bak onder richels binnen 112 × 138 (was 143). De tests van DR3 en DK8 verwachten nu 138 (de regel is veranderd, niet versoepeld).
- **"Plaat op de steunen" met de klep open (N49):** staat de klep van de kast dicht boven het vak, dan staat hij in deze stap open, zoals bij een inzet en een lade.
- **V39 (MR20, GP1):** het gereedschap Bak geeft onder een vast dek een bak zonder lussen; een vast dek op een cel met een bak zet de lussen uit. Kaderfout `lussen` (`kaders.ts`): lussen onder een vast dek; het gereedschap weigert ze, een bestand geeft de melding. Nieuwe teksten: `melding.kader-lussen` (+ `.remedie`), `weiger.lussen.reden`, `weiger.lussen.remedie`.
- **V40 (DK9):** sjabloon "buiten/binnen": de onderkant van een dek en beide kanten van een tussenbodem krijgen het binnenpapier (`toewijzing.ts`).
- **V42 (DK10):** de lijmzin noemt de soort drager: nieuwe teksten `beeld.dekLijmRichels` en `beeld.dekLijmSchotten`.
- **V41, V43:** geen wijziging nu (V43: in stap M).
- **V44–V52 (spoor B):** vastgelegd in het regeldocument; de code volgt bij het samenvoegen van spoor B.
- PDF `docs/0.8.6/pdf/tussenbodem.pdf` opnieuw: de bak onder de tussenbodem heeft geen lussen meer (stap 15 zonder lussen door TB1).

### Stap E: lade met een volle opening (plak 1, spoor A)

Eerst rood: `tests/h27-lade.test.ts` (85 tests; 81 nu groen, 4 rood: zie de status, open vragen 1 en 2). Voorbeeld: Sieradendoos.

#### E1 model en gereedschap (MD15, LC1, LC2, LC5, LC6, MR28)

- `kern/modulair/boom.ts`: `Niveau.module` is nu `LosseBak | Lade`; `Lade` heeft een kant (voor, rechts, achter, links), een vakindeling en een greep (lusje, halve maan, knop). Hulpjes `bakIn(n)` en `ladeIn(n)`. `bestand.ts` bewaart de lade (zod); een bestand van 0.8.5 opent gelijk (G11).
- Gereedschap Lade (`gereedschap.ts`): alleen in een cel die over de hele lengte aan een buitenwand ligt. Een klik zet de lade aan de volgende wand die kan. Gereedschap Greep wisselt de greep. Weigeringen met reden en remedie: `celLade`, `ladeBuitenwand`, `ladeKast` (achter bij een scharnier), `ladeInBak`, `ladeVakken`, `ladeGedeeltelijk`, `ladeNiveau`, `ladeDrager`, `ladeDek`, `lade`, `greep`. De gum neemt eerst de lade (`box.gum.lade`).
- LC2: boven een lade ligt altijd een vast dek. De zijden van de drager eronder worden bij het rekenen afgeleid (`ladeDrager`): niet aan de kant van de lade. Dragers van de soort vakken weigert de lade.
- LC5: de lade is een segment; Vakken en Indeling werken erop (`Lade.vakindeling`).
- Kaders (`kaders.ts`): `lade` (vak ten minste 15 hoog en 30 lang, LC6) en `ladeDeksel` (MR28: de opening blijft 1 mm onder de rand van het deksel). Teksten `melding.kader-lade` en `melding.kader-ladeDeksel` (+ `.remedie`).

#### E2 maten en wand in stroken (LC3, LC4, LC9, OP2)

- `cellen.ts`: `LadeInCel` met het ladevak (lengte, hoogte, diepte tot de buitenkant van de wand), de maten van `bouwLade` en de opening. Sieradendoos: ladevak 254,8 × 39,2 × 162; lade 253 × 37,5 × 160; bodem 249 × 156.
- `bouw.ts`, `metOpeningen`: de wandplaat aan de kant van de lade wordt een strook boven (WB) en, als er een vloer onder ligt, een strook onder (WO). Sieradendoos: WB1 264 × 70,5, geen strook onder (LC4). Het bekleden van de buitenkant krijgt de opening (omslagen om de randen); het binnenkruis heeft geen arm aan de kant van de lade (`binnenKruis(…, zonderArm)`, nu voor elke kant; de uitslag voor "achter" blijft gelijk).
- Delen in de stuklijst: `deel.modulair.WB#`, `WO#`, `LB#`, `LV#`, `LZ#`, `LL#`, `LS#`.

#### E3 lade, lusje en passen (LC7, LC8, H11.5)

- `modules.ts`, `bouwLades`: karton LB, LV, LZ (genummerd per soort lade), de blokken in 3D, schotten LL en LS, de beweging (`Ladebeweging`, schuifweg = diepte) en het lusje (band). Gelijke lades doen hun stappen samen.
- Onderdeel `lade` (soort `lade`) en samenvoeging `ladePassen` (schuif, meet na), ná de dragers en het dek van het vak. Het deksel van de basis wacht op de lades.
- `samenvoegen.ts`: lade passen in een cel heeft per richting twee beelden: de lade schuift erin (de voorkant is het actiedeel en het doel), en "lade loopt" met de lade half uit en de dubbele pijl heen en terug (`beeld.ladeLoopt`, MH9). Het doel van die beelden telt zonder de geest (`Beeld.zonderGeest`, KH4): ligt de voorkant achter iets, dan komt er een beeld van achter (`camera.ts`, BC2b).
- `onderdelen.ts`, `handleiding.ts`: `Samenvoeging.blijftIn`: de lade zit daarna in de doos, zoals een losse bak (het deksel komt erbij met de lade).
- `stappen.ts`: lade passen vraagt geen lijm en kwast (zoals een losse bak passen, MR24).
- `werkstuk.ts`: het lusje van de lade verschijnt in de stap "lusje" van de lade, niet al bij de lussen van de losse bak (BC10).
- `camera.ts`, `maakGeesten` (KH5): in het beeld "schuif de lade in" van een lade in een cel (`Beeld.papierMetActie`) wordt een paneel dat op het actiedeel geplakt is, nooit een geest. Zonder dat was het papier op de voorkant van de lade doorzichtig (blinde lezer E-7). Alleen daar: voor alle beelden zouden 18 oudere referenties veranderen (G1; zie de status, open vraag 5).

#### E4 bekleden met een opening (BK1, H2 punt 5)

- `bouw.ts`: het binnenkruis legt geen vel op de stroken van een open wand (BC19); met twee lades heeft het kruis aan beide kanten geen arm (`zonderArm` neemt een lijst).
- `vormen.ts`, `strookRondom`: met een omslag onder de opening knipt de strook onder elke zij-omslag van de opening een hoek van o × o weg. Zonder die snede bleef er een vlak van 0° over dat niet te vouwen is (BC23).
- `onderdelen.ts`: de schotten van een lade zijn een eigen onderdeel (`schotten.lade`), zoals bij een losse bak (BC34). Teksten `vlak.schotten.lade`, `vlak.lade#.buiten`, `.binnen`, `.front`, `onderdeel.lade#`, `onderdeel.schottenVan.lade#`, `gastheer.lade#`.
- `templates/lades.ts`: een modulaire lade heeft geen eigen segment-id's van een template.

#### Tests en hulpmiddelen

- `tests/helpers/composities.ts`: zeven composities van E (lade voor, lade achter, lade rechts op niveau 2, twee lades, lade onder richels, lade met vakken, lade onder het deksel).
- `tests/h27-modulair.test.ts` (MA1): de lijst van voorbeelden noemt nu ook de Sieradendoos (nieuw voorbeeld, MU26).
- `tests/h27-bediening`, `h27-dek`, `h27-modulair`: `bakIn(…)` waar een test een losse bak leest (alleen typen; geen test versoepeld).
- `tests/h27-export-085.zwaar.test.ts`: kaart `sieradendoos`.
- PDF: `docs/0.8.6/pdf/sieradendoos.pdf` (56 pagina's); beelden per pagina in `docs/0.8.6/png/sieradendoos/`.
- Blinde lezer: `docs/0.8.6/blind-e/` (29 beelden, 3 legenda's), `blind-e-steekproef.json`, `blind-e-antwoord.json`; na de wijziging van lade passen `docs/0.8.6/blind-e2/` (3 beelden); verslag in `docs/0.8.6/blinde-lezer.md` (stap E).

#### Besluiten na stap E (V53–V62, 6 dec 2026)

- Regeldocument: V53–V62 in 27.19; BK1 (de hoek o × o onder de zij-omslag), LT1 en LT2 (de greep van GP1 gaat voor), LC1 (geen gereedschap `kant`), LC6 (`kader-lade`), MR26 (volgorde van de kanten) en MR30 (klik 3 weigert; klik 4 en 5 op niveau 2).
- `tests/h27-lade.test.ts`: MR30 volgt het nieuwe voorbeeld (V54). `tests/h27-h30-regeldocument.test.ts`: een test voor V53–V62.
- Geen wijziging in de code.

### Stap F: dekseltje en klep, grepen lipje en knop (plak 2, spoor A)

Eerst rood: `tests/h27-klep.test.ts` (67 tests, KP1–KP9, DK5–DK7, MR29, MR30) en `tests/h27-greep-f.test.ts` (17 tests, GP1, GP2, GP4, GP5); op HEAD 78 van de 84 rood. Nu alle groen. Voorbeeld: Theedoos (MU26).

#### F1 model, maten en gereedschap (MD9, MD12, MD16, KP1, KP3, KP5, KP8, KP9, DK6)

- `kern/modulair/boom.ts`, `bestand.ts`: `Dek.greep` (`lipje` of `knop`; ontbreekt = lipje, K8) en `Dek.knop` / `Lade.knop` (`{ doorsnee?, hoogte? }`, Parameters). Een bestand van 0.8.5 opent gelijk (G11).
- `kern/modulair/grepen.ts` (nieuw): `LIPJE` (15 × 60, 15 gelijmd, 15 vrij; V24), `KNOP` (10 × 10; V26), `knopMaat`, `dekGreep`.
- `cellen.ts`: `dekPlaat` rekent de plaat van een dek: vast 0,5 per zijde, dekseltje en klep 1,0 (MS5), een klep aan de scharnierzijde de spleet g = t + 1 (KP3); karton − 2p, naar beneden. KP5: bij een klep zijn de zijden van de deksteunen afgeleid (`klepZijden`: haaks op het scharnier, de scharniersteun ertussen; rondom blijft). KP8: met een knop onder een deksel, kast of in een losse bak ligt het dek knophoogte + 1 lager (`verlaagd`).
- `steun.ts`: `DragerInvoer.lijst`, `.scharnier`, `.verlaagd`; de scharniersteun is gemarkeerd (`Steun.scharnier`). Richels van één niveau op twee dwarse zijden liggen tussen elkaar, zoals steunen (de scharniersteun als richel; ook richels rondom).
- Gereedschap (`gereedschap.ts`): Dek `{ soort: "los" | "klep", kant? }`; KP1: een dekseltje of klep alleen op het bovenste niveau (`dekBoven`); Greep wisselt bij een dekseltje of klep lipje ↔ knop (GP5) en weigert een greep buiten de lijst (`greep`). Kader `klep` (KP9, V21: kleinste zijde ten minste 30) met melding `kader-klep`.

#### F2 dekseltje en klep in 3D, beweging (KP2–KP7, MR29, GP2, GP4)

- `modules.ts`, `bouwKleppen`: per soort (gelijke dekseltjes of kleppen zijn één soort, × n) de plaat (DS#, KL#), de scharniersteun (KS#), het lipje (3 blokken: gelijmd onder de plaat, de vouw, plat op de bovenkant), de knop (een cilinder als veelhoek), de karton- en papierdelen, de mal bij een scharniersteun als richel, en in de stuklijst het lipje (band) en de knop (hulpmiddel: lengte = doorsnee, breedte = hoogte).
- Klep: een linnen scharnier (`klepStrook`, 20,6 × (klep − 4), KP4, V20) op een eigen vlak `<klep>.linnen` en een `Scharnier` met `module: true` (KP7: 100°). Dekseltje: een `Ladebeweging` recht omhoog met `naDeksel` (KP2).
- `stand.ts`: MR29: eerst het deksel of de kast (t van 0 tot 0,5), dan de kleppen en dekseltjes (0,5 tot 1). `losDeksel` telt de scharnieren van modules niet mee.
- Lade met de greep knop (GP4, V59): de knop midden op het front, in de hulpmiddelen; geen lusje.

#### F3 handleiding en recepten (KP4, KP6, GP2, GP4)

- `handleiding.ts`: een dekseltje en een klep zijn één plaat (geen skelet, DK9). Volgorde KP6: bovenzijde (`hkop.dekBoven`), de scharniersteun (`hkop.scharniersteun`), klep en scharniersteun op het linnen (`hkop.klepLinnen`), het lipje (`hkop.lipje`, fase 5), de onderzijde (`hkop.dekOnder`, fase 6), de knop (`hkop.knop`, fase 7). Stapsoort `greep` (nieuw). Bij het linnen, het lipje en de onderzijde ligt de plaat omgedraaid.
- `instructie/greep.ts` (nieuw): het lipje (één beeld: dubbel vouwen en 15 mm lijmen, met de maat) en de knop (één beeld: "prik een gat en zet de knop vast", met de plaats vanaf de randen).
- `werkstuk.ts`: het lipje en de knop bestaan pas na hun stap.
- Samenvoegingen `dekseltjePassen.<id>` (schuif, blijft in de doos, geen lijm; "dekseltje past") en `klepPlaatsen.<id>` (lijm; "klep in de cel"), ná de dragers van het vak; het deksel van de basis wacht erop.

#### F4 botsing en invarianten (KP7, KP8, MR29)

- `botsing.ts`: een scharnier van een module botst niet met de delen van het deksel of de kast van de basis: die zijn dan al open (MR29).
- `invarianten.ts`, INV5: een dekseltje gaat omhoog als het losse deksel weg is en de kast open staat; een klep van een module draait zonder het losse deksel.
- `modules.ts`, `klepHoek` (voorstel, open vraag): een klep die voor haar knop lager ligt (KP8), draait tot zij tegen de bovenrand van de wand rust (ten minste 90°).

#### F5 matrix 0 (MT2): de beelden van het dekseltje en de klep

De matrix gaf 13 rode composities (alle van F). Opgelost in de recepten en de bouw, niet in de controles:

- `modules.ts`, `klepStrook`: de stroken heten `<scharnier>:a` en `:b`, zoals elke scharnierstrook (`handleiding.ts` leest de stap van een strook uit het deel vóór de `:`); ze bleven anders na hun stap uit beeld (BC10). De strook op de scharniersteun ligt op het karton, zoals die op de klep (BC15).
- `handleiding.ts`: in de linnenstap van een klep zijn de stroken het vel (papier), geen 3D-blok; ze bestaan ná de stap. Een klep ligt in alle stappen plat (geen scharnier open bij de onderzijde en de knop; BC31, BC12).
- `instructie/samenvoegen.ts`: klep plaatsen: de lijm op de rug van de scharniersteun, alleen het vlak tegen de wand (het grootste contactvlak, MR2; BC21), zoals de uitleg zegt; in het lijmbeeld ligt de klep naast de doos een halve slag gedraaid (`halveSlag`), zodat de rug met de lijm te zien is (KH4); geen aanslagmaat (de steun staat tegen de wand); aandrukken met de wanden laag afgesneden (`inBak`, BC2b). `frontBlokken`: de knop van een lade hoort bij het front, zoals het lusje (BC2b). Dekseltje passen: het vaknummer (TS4) in plaats van het id van de beweging ("000"), en eigen zinnen: leggen, niet schuiven.
- `instructie/bekleden/index.ts`: het linnen van een klep: de binnenstrook over de naad van klep en scharniersteun, 10 mm op elke plaat (`binnenStrook`, BB8), in plaats van een vel midden op de plaat.
- `instructie/stappen.ts`, `handleiding.ts`: de knop: Nodig is een priem (`hulp.priem`); geen lijm, geen gewicht, geen droogtijd.
- `instructie/greep.ts`: de knop: het gat vanaf de dichtstbijzijnde randen, beide maten in de zin (BC12); de grepen moeten te zien zijn als de geest afdekt, anders een beeld van achter (`zonderGeest`, KH4, BC2b).
- `modules.ts`: een dekseltje of klep in een losse bak komt erin vóór de losse bak in de doos gaat (MR24: de bak is helemaal klaar; BC10).
- Na de blinde lezer (F-1, F-2, 10d): het vel van de scharniersteun gaat om de onderrand (hij hangt onder de klep; `beeld.vouwOverOnderrand`), niet "over de bovenrand" zoals bij een schot. Klep aandrukken noemt de scharniersteun (`beeld.klepAan`: "Druk de scharniersteun KS1 tegen de wand"), en de pijl staat boven de scharniersteun, niet midden op de klep (die mag niet vastplakken). De knop hangt in zijn beeld boven het gat (2 × zijn hoogte), zodat de maten naar het gat te zien zijn; de maat 15 van de klepknop viel binnen de knop.
- Teksten: `beeld.lipjeLijm` korter (BC22: ten hoogste 15 woorden; de breedte staat in de stuklijst), `beeld.knop` met de maten `{a}` en `{b}` in plaats van `{d}`. Nieuw: `beeld.klepLijm`, `beeld.klepPlaats`, `beeld.klepAan`, `beeld.vouwOverOnderrand`, `beeld.dekseltjeLeg`, `beeld.dekseltjeLigt`, `lid.dekseltje`, `hulp.priem`.

#### Tests en hulpmiddelen

- Teksten (nl en en): `weiger.dekBoven.*`, `weiger.klep.*`, `melding.kader-klep(.remedie)`, `weiger.greep.remedie` (nu ook dekseltje en klep), `onderdeel.dekseltje(#)`, `onderdeel.klep#`, `lid.klep`, `band.lipje`, `hulpmiddel.knop`, `hkop.`/`huitleg.` `lipje`, `knop`, `klepLinnen`, `scharniersteun`, `huitleg.dekOnderzijde`, `beeld.lipjeLijm`, `beeld.knop`, `rolkort.knop`, `samen.dekseltjePassen.*`, `samen.klepPlaatsen.*`, `vlak.dekseltje.*`, `vlak.klep.*`.
- `ui/namen.ts`: genummerde vlakken van dekseltjes en kleppen ("Klep boven 2").
- `tests/helpers/composities.ts`: twaalf composities van F (dekseltjes, dekseltje met knop, klep aan elke kant, rondom, richel, klep met knop onder het deksel, dekseltje in een losse bak, klep in een scharnierdoos, lade met knop).
- `tests/h27-modulair.test.ts` (MA1): de lijst van voorbeelden noemt nu ook de Theedoos.
- `tests/h27-klep.test.ts`: MU26 (cellen): de cel is de vakmaat min de deksteunen (MR1: 78,27 × 84,8); de test las de vakmaat als celmaat. Erbij: tests voor de voorstellen (hoek van een verlaagde klep, scharniersteun als richel). `tests/h27-greep-f.test.ts`: de plaats van het lipje (GP2: midden op 37,75).
- `tests/h27-export-085.zwaar.test.ts`: kaarten `theedoos` (voorbeeld), `klep`, `klep-knop`, `lade-knop`.
- `tests/h27-beeld-f.test.ts` (nieuw, 15 tests): de regels van F5 (lijm van de klep, aandrukken van de scharniersteun, het vel om de onderrand van de scharniersteun, stroken, klep plat, lipjezin, knopmaten, de knop boven zijn gat, Nodig bij de knop, knop bij het front, dekseltje vóór de losse bak).
- W4: de tekeningen van de klep (aandrukken) en de knop veranderen; dat zijn nieuwe beelden van 0.8.6, geen oudere referentie (94 van 94 gelijk).

#### Besluiten na stap F (V63–V81, 6 dec 2026)

- Regeldocument: V63–V81 in 27.19; KP1 (eerst de lade), KP2 (beweging omhoog, één soort × n), KP3 (klep tegen een schot), KP4 (lijm op de rug van de scharniersteun, strook op het karton), KP5 (lang of kort telt niet), KP7 (verlaagde klep tot de bovenrand, ten minste 90°), KP8 (ook in een losse bak), GP2 (lipje van een dekseltje), GP4 (plaats, stuklijst, geen lijm), GP5 (ook in een losse bak), MR13 (richels tussen elkaar), MR24 (dekseltje of klep vóór bak passen), MR29 (geen botsing met het open deksel).
- `tests/h27-h30-regeldocument.test.ts`: een test voor V63–V81.
- Geen wijziging in de code: de code deed al wat de voorstellen zeiden. V77 (de beelden 14a en 14c) en V81 (kleine punten van de blinde lezer) komen in stap M.

### Stap G: bediening, iconen, rooktest (plak 1 en 2, spoor A)

Eerst rood: `tests/h27-bediening-g.test.ts` (20 tests: W4, MU14–MU17, MU19, MU21, MU23–MU26, MU29–MU31). Nu alle groen. Daarna de rooktests MT19 en MT23 (`tests/ui/modulair-086.spec.ts`, Playwright).

#### Register en kaarten (W4, MU14, MU26)

- `kern/modulair/soorten.ts`: de modules `dek`, `lade` en `klep` (elk volgens het contract, AR3); `register.ts`: alle vijf de modules van D, E en F zijn `vrij`. `GEREEDSCHAP_MODULE` geeft per gereedschap een lijst modules (Greep hoort bij de lade en de klep).
- Nieuwe kaarten Sieradendoos en Theedoos in de groep Modulair (K9; 25 kaarten). Nieuwe referenties `tests/referenties/modulair-sieradendoos.json` en `modulair-theedoos.json`; de 94 oudere referenties zijn gelijk.
- `kern/maatlijnen.ts`: de maatlijn `hd` (hoogte van het deksel) staat ook op een modulaire doos; de kaart Theedoos liet zien dat hij ontbrak (MO1).

#### Bediening in de kern (`kern/modulair/bediening.ts`, nieuw; geen DOM)

- De keuzes van de optiezone en van Eigenschappen, elk met de weigering van `pasToe` (grijs met de reden, MB2): de kanten van een lade (MU15), Klep · Dekseltje · Dicht en de scharnierzijde onder de muis (MU16, binnen een vijfde van de kleinste celmaat), Bovenkant dicht of Tussenbodem (MU17), de cel met een greep onder de muis en de volgende greep (MU19, GP5), de drager: soort en zijden (MU29, ook de deksteunen), het deel van de schuif Uit elkaar dat de doos opent (MU23), de cel of de ruimte van Vakken (MU31) en het virtuele segment van een cel met één vak (MU30).
- Gereedschap (`gereedschap.ts`): `knop` (doorsnee en hoogte vastzetten of vrijgeven) en `dekSpeling` (de speling van een dekseltje of klep, MU21, ME2). Weigeringen `geenKnop`, `geenDek`, `greepProef`.
- De halve maan is grijs met een reden tot stap K (`GREPEN_PROEF`); met `?proef=1` is hij te kiezen.

#### Studio (MU15–MU17, MU19–MU26, MU29–MU33)

- Gereedschappen Lade (L), Klep (C) en Greep (G); een modulaire doos heeft er 15 (was 12). Lade, Klep, Greep en Vakken blijven na een klik gekozen (een tweede klik zet de lade aan de volgende wand, GP5 wisselt de greep); Niveau en Bak gaan zoals in 0.8.5 terug naar Kiezen (MB3).
- Optiezone: de chips van de lade, de klep, de greep, de drager en Bovenkant dicht/Tussenbodem; een gekozen chip is gevuld (`aria-pressed`), een grijze chip toont de reden.
- Eigenschappen (`Modulairpaneel.svelte`): de groepen Lade (kant, speling), Dek (soort, scharnier, deksteunen, speling) en Greep (soort, knop: doorsnee en hoogte). Kiezen op een steun, richel of dragend schot opent de groep Vakken van de cel die hij draagt (MU30).
- **Gedragswijziging (MU31):** Vakken (W) op een cel met een niveau of dek erboven maakt de vakken in die cel, niet meer in de hele ruimte van het vak. In een vak met één niveau en zonder dek werkt Vakken zoals in 0.8.5; Alt + klik kiest altijd de ruimte eromheen.
- Opbouw toont de lade, de tussenbodem, het dek en hun greep (MU24); elke knoop behalve een vak is te kiezen. De gum neemt ook een lade, dek, klep, lipje of knop weg (MU20).
- Uit elkaar (MU23): met kleppen, dekseltjes of lades opent de eerste helft van de schuif de doos en de modules, de tweede helft tilt de bakken.
- De kop van het Vakkenpaneel noemt de cel ("Vakken · vak 1 · niveau 1"); eerder stond er de sleutel `segment.0.0.1` (ook bij een losse bak in 0.8.5). De lijst Onderdelen noemde de vakken van een lade "Losse bak · …"; nu "Lade · vak 1 · niveau 1". `ui/namen.ts`: `segmentNaamIn` voor beide.
- Iconen (MU25, IC1–IC3): `img/icons/ui/klep.svg`, `greep.svg`, `doorsnede.svg` (nieuw; `lade.svg` en `deur.svg` waren er al). MU33: de chips Steun, Richel en Vakken zonder eigen icoon.
- Testhaak voor de rooktest: `blokOp(x, y)` op de 3D-weergave (het zichtbare blok onder een schermpunt), zoals `puntOpScherm`.

#### Steunen op een tussenbodem (DK4, DK10) (gevonden door MT19)

- De rooktest MT19 (lade op niveau 1, klep op niveau 2) gaf geen PDF: "geen vrije baan (TB1 raakt ST1a)". Ook het voorbeeld van DK4 zelf (Naaidoos, vak 1 met drie niveaus en een tussenbodem) had die fout, al sinds stap D. Oorzaak: alle steunen van een vak waren één onderdeel, geplaatst vóór de tussenbodem, ook de steunen die óp de tussenbodem staan.
- `modules.ts`: de steunen (en richels) op een tussenbodem zijn een eigen onderdeel, `steunen.<gastheer>.<vak>.<niveau>` ("Steunen in vak 1, op de tussenbodem boven niveau 1"), met hun eigen stap "steunen plaatsen" ná "dek plaatsen" van die tussenbodem; de bakken erboven komen daarna. Nieuwe teksten `onderdeel.steunen.bak.#.#`, `onderdeel.steunen.losseBak.#.#`, `onderdeel.steunen.losseBak#.#.#` en dezelfde voor richels. Geen referentie verandert (geen kaart en geen compositie heeft een steun op een tussenbodem).
- `tests/h27-dek.test.ts` (DK4): drie tests erbij (het onderdeel, de volgorde, een vrije baan voor elk deel).

#### Tests en hulpmiddelen

- `tests/ui/modulair-086.spec.ts` (nieuw, 5 tests): MT19 (Lege basisdoos → Niveau → Lade, klik, klik → Klep op niveau 2 → Greep → Gum → Ongedaan maken → Export → PDF; het Deurtje komt in stap J), O11 (het proefontwerp `tests/fixtures/0.8.6/proef-een-fout.boxbuilder`: "Handleiding: 1 fout", de klik kiest cel 0.0.0), MT23 (Kiezen op de steun → 2 vakken → de bak rust op het schot; Vakken op niveau 1 → schot omhoog slepen → de maat op het model van 33,7 naar 43,7; Richel → Export: de stap met de mal). Schermafdrukken in `docs/0.8.6/png/studio/`.
- `tests/ui/modulair.spec.ts` (MU1): 15 gereedschappen bij een modulaire doos.
- Aangepaste tests (G4): `tests/h27-achterstand-086.test.ts` en `tests/h27-modules.test.ts` (vijf modules, alle vrij), `tests/ui-boxbuilder/kaartrenderer.test.ts` (25 kaarten, 5 modulair), `tests/referenties.test.ts` (28 referenties).
- Teksten (nl en en): `module.dek/.lade/.klep`, `preset.sieradendoos`, `preset.theedoos`, `box.gr.lade/.klep/.greep`, `box.hulp.*`, `box.lade.kant.*`, `box.greep.*`, `box.klep.*`, `box.cel.dragerSoort.*`, `box.cel.deksteunen`, `box.cel.dicht`, `box.cel.tussenbodem`, `box.dek.speling`, `box.knop.*`, `box.lade.speling`, `box.opbouw.*`, `bb.groep.dek`, `bb.groep.greep`, `weiger.geenKnop.*`, `weiger.geenDek.*`, `weiger.greepProef.*` en de namen van de steunen op een tussenbodem.
- Bekend rood, niet versoepeld: de drie tests van een lade op niveau 2 (`tests/h27-lade.test.ts`, V53, stap I) en PZ3 "modulair sieradendoos" in `tests/h16-zichtbare-zijden.test.ts` (de binnenkant van de strook boven de volle opening; V55, stap I). PZ3 is rood sinds de Sieradendoos een kaart is.

#### Besluiten na stap G (V82–V92, 7 dec 2026)

- Regeldocument: V82–V92 in 27.19; DK4 en DK10 (steunen en richels op een tussenbodem komen na "dek plaatsen" van die tussenbodem, V83), GP3 (halve maan grijs tot stap K, straal in stap K; V85, V86).
- Bouwplan 0.8.6 (deel 2): MT19 "Klep op niveau 2" (was "vak 2", V82); MU14, MU15, MU21, MU26, MU29 en MU33 noemen hun besluit (V84–V90).
- Studio (V88): de optiezone van Kiezen op een niveau toont de soort van de drager en Bovenkant dicht; de zijden alleen in Eigenschappen › Cel. Eerst rood: `tests/ui/modulair-086.spec.ts` (MT23 c: 3 chips voor de soort, geen chip voor de zijden).
- W4: de schermafdrukken `docs/0.8.6/png/studio/vakken-als-steun.png`, `schot-slepen.png` en `draagvlak.png` zijn bijgewerkt (de optiezone zonder de zijden).
- `tests/h27-h30-regeldocument.test.ts`: een test voor V82–V92 (27.19, DK4, DK10, GP3 en het bouwplan).
- De overige besluiten deed de code al (V83, V84, V85, V87, V92 in stap G; V86, V89 zonder code); V90 en V91 zijn voor later (stap J, stap L, een later plan).

### Spoor B samengevoegd: stap H (gat en uitsparing) en stap K (halve maan en duimuitsparing)

Gebouwd in een eigen worktree op `0.8.6-spoor-b` (verslag: `docs/0.8.6/spoor-b/verslag.md`); samengevoegd op 7 dec 2026.

- **H (H30, OP1–OP9, MD14, MD15):** `kern/bouwstenen/opening.ts` (soort, plaats en grenzen van een opening, V17; gesplitste blokken voor een plaat met een gat, OP7), `kern/stuk.ts` (een plaat uit meer blokken zonder naad, in de tekening en in 3D), `kern/instructie/opening.ts` (recepten opening snijden, papier insnijden en omvouwen); `Plaat.gaten` en `uitsparingen` (karton.ts); `Opening.x0`, `x1` (vlakken.ts); flappen van een gat in de uitslag (vormen.ts, schuin.ts); gaten in de aftekentekening, de print 1:1, het snijoverzicht en de stuklijst.
- **K (H27, GP3):** `kern/bouwstenen/uitsparing.ts`: halve maan (boog van D7, 19 punten) en duimuitsparing.
- Teksten: 13 sleutels (`stuklijst.metGat`, `weiger.openingLaag`, `beeld.openingSnijden` …).
- Tests: `tests/h30-opening.test.ts` (26), `tests/h27-greep.test.ts` (7), `tests/h30-beelden-export.zwaar.test.ts` (de beelden van de proefplaat).
- Beelden van de proefplaat: `docs/0.8.6/spoor-b/svg/proefplaat/`, `png/proefplaat/`, en de steekproef van de blinde lezer.
- Nog niet gekoppeld aan de modulaire doos: dat komt in de stappen I, J en (de halve maan in de lade) na V85.

#### Besluiten van spoor B in de code (V44–V52, 7 dec 2026)

- V44: de flap van een gat blijft 1 mm binnen de plaat (`gatFlappen` met de rechthoek van de plaat): DT2 onder en boven 9, links 17, rechts 9. Het recept "papier insnijden" geeft één maat per lengte en noemt beide lengtes; nieuwe tekst `beeld.papierInsnijdenMaten` (bij meer dan twee lengtes).
- V47: de sneden van een gat in de papieruitslag komen bij "na drogen snijden".
- V48: de zin van de halve maan noemt het midden (`beeld.uitsparingSnijden`, nl en en).
- V52: het koppelen aan de modules gebeurt in stap I en J.
- Regeldocument: OP5–OP9 en GP3 noemen V44–V52; bouwplan: MD14 (V45), MD15 (V49).
- W4: beelden van de proefplaat 02 en 03 en `zinnen.json` bijgewerkt (de zin van de halve maan; de flappen 9 en 17).

### Stap I: lade met een gedeeltelijke opening (plak 3)

Eerst rood: `tests/h27-lade-i.test.ts` (LC1–LC4, LC6, OP2–OP4, OP6, OP7, OP9, V53, V55, V93). Nu 37 tests, alle groen. Een lade staat nu in elke cel aan een buitenwand, aan elke kant (voor, achter, links, rechts), en ook op niveau 2.

#### I1 model en gereedschap (LC1–LC4, LC6, OP2, OP3)

- `kern/modulair/cellen.ts`: een lade in een cel die de wand niet over de hele lengte beslaat, krijgt een gedeeltelijke opening (`soort`: uitsparing of gat, `gebied` op de wand; OP2). De randen van OP3 (8 tot de plaatrand, 10 tussen twee openingen) maken de opening smaller; het ladevak ligt tussen de randen van de opening (`vak.van`), de lade is kleiner (speling, H11.5).
- `gereedschap.ts`, `kaders.ts`: de weigeringen `ladeGedeeltelijk` en `ladeNiveau` vervallen (stap I). Nieuw: de kaders `openingLaag` en `openingSmal` (opening kleiner dan 20, OP3) met de meldingen `kader-openingLaag` en `kader-openingSmal`.
- `modules.ts`: `WandOpening.soort` en `.gebied`; het plan van de openingen draagt ze mee.

#### I2 de wand met een gat of uitsparing (OP4, OP7, MD14, MD15)

- `kern/modulair/bouw.ts`, `metOpeningen`: een wand met een gedeeltelijke opening is één plaat, met code WG# (gat) of WU# (uitsparing), `gaten` of `uitsparingen` en een vorm; in 3D blokken van één stuk (`gatBlokken`, `stuk` = de wand). `wandAssen(kant)` en `openingRuimte` (de opening in de wereld) zijn gedeeld.
- Namen: `deel.modulair.WU#` ("Wand met uitsparing") en `deel.modulair.WG#` ("Wand met gat").
- INV3, BC19 en het vouwen (`heleStukken` in `vouwreeks.ts`) behandelen de blokken van één stuk als één plaat; de vouwlijnen rond een gat (`gatRanden`) maken geen panelen.

#### I3 lade op niveau 2 en de spiegels (V53, V55)

- V53: een volle opening op niveau 2: een gat in het buitenvel tussen de strook onder (WO) en boven (WB) (`strookRondom`).
- V55: een spiegel van binnenpapier op de binnenkant van elke strook bij een volle opening, met een inslag om de rand bij de opening (`spiegelMetInslag`, `vlak.spiegel.strook.<kant>.<boven|onder>.binnen`), als eigen stap na het binnenkruis. Zin: "Vouw de inslag om de rand bij de opening en wrijf aan." (`beeld.inslagOpening`).

#### I4 binnenkruis bij een gedeeltelijke opening (OP6, besluit V93)

- `vormen.ts`, `binnenKruis`: het kruis houdt zijn arm; in de uitslag staat de opening bij "na drogen snijden".
- `instructie/opening.ts`, `binnenpapierNaDrogen`: een beeld aan het eind van het binnenvel: het papier in de opening (actie). Zin: "Snijd na het drogen het binnenpapier in de opening langs de rand weg." (`beeld.binnenpapierOpening`, `…Openingen`).

#### I5 handleiding (OP6, OP8)

- Stap karton: na het snijoverzicht één beeld per plaat met een uitsparing of gat (`openingenInKarton`). Een rechthoekige uitsparing heeft een eigen zin (`beeld.uitsparingRechthoek`, `…Boven`). De loep staat alleen op een klein uitgesneden stuk (de halve maan); een groot stuk vulde de loep met één kleur.
- Buitenvel: een ronde omslagen die ook om de randen van de opening gaat, noemt de opening: "Vouw alle omslagen naar binnen, ook om de opening, en wrijf aan." (`beeld.omslagBinnenOpening`, `…Openingen`).
- Een gat: "papier insnijden" in de doos zelf (`gatPapierNaBekleden`, de doos ligt op die wand; `inDeDoos`), met een boogpijl per gat.
- OP7: de code van een plaat uit meer blokken staat één keer in een beeld, op het grootste blok (`eenCodePerStuk` in `stappen.ts`).
- BK1, OP2 (blinde lezer I, 021–024): bij gelijke wanden tegenover elkaar past de strook ook 180° gedraaid; de inkepingen lagen dan op de achterwand in plaats van op de wand met de lades. `vouwreeks.ts`: bij een strook om een wand met een gedeeltelijke opening telt de stand met de naad (de overlap) op de hoek achter-links. Een volle opening houdt haar stand (G1: de Sieradendoos blijft gelijk aan haar referentie).
- BK1 (blinde lezer I, 3c): de zin "Vouw de korte wand omhoog" bij de lange wanden van zo'n strook: de rol kwam uit de lengte van de vouwlijn, en die is bij een strook voor elke wand de hoogte. `bekleden/index.ts`: de zin noemt de wand naar de breedte van de panelen langs de strook. Alleen de zin (3c) verandert in `lades-links-achter`, `lade-uitsparing` en `twee-openingen`; de referenties blijven gelijk.
- OP3, MR22: een opening lager dan 20 mm wordt geweigerd (`weiger.openingLaag`, getest op niveau 1 van 44 mm met een lade voor: 18,5 mm).

#### I6 INV7 (OP9, MT13, besluit V52)

- `invarianten.ts`: INV7 op de modulaire doos (`inv7Doos`): elke opening heeft precies één lade; in de dichte stand ligt geen ander blok in de opening. `INV_CODES` heeft nu 7 invarianten.
- De nullijn van fase 1 (`tests/fixtures/0.8.5/nullijn.json`) heeft INV7 = 0 voor alle 57 ontwerpen (nagerekend: 0 fouten). `tests/invarianten.test.ts` telt zeven invarianten en draait INV7 ook op de 19 kaarten en de 2 fixtures.

#### Tests en hulpmiddelen

- `tests/h27-lade-i.test.ts` (37), `tests/h27-h30-regeldocument.test.ts` (V93), `tests/invarianten.test.ts` (INV7).
- Matrix (MT2): 7 nieuwe ontwerpen in `modulaireVoorbeelden` (`lade-uitsparing`, `lade-gat`, `twee-openingen`, `lades-links-achter`, `lade-rechts-deel`, `lade-niveau-2`, `lade-uitsparing-deksel`): elk 0 fouten.
- PDF's (`tests/h27-export-085.zwaar.test.ts`): `docs/0.8.6/pdf/lades-links-achter.pdf` (een lade links en een lade achter, 240 × 240 × 80), `lade-uitsparing.pdf`, `twee-openingen.pdf`; `sieradendoos.pdf` opnieuw (V55).
- Regeldocument: V93 in 27.19, OP6 noemt V93; LC6 kreeg het tweede voorbeeld met een volle opening (besluit V60): Lege basisdoos van binnen 36 × 130 × 70, lade voor 29 breed: geweigerd; van 38: 31.

#### Gewijzigde teksten en referenties (W4)

- Korter (BC22, ten hoogste 15 woorden): `beeld.openingSnijden` ("Snijd in {code} een gat van {l} × {b} mm: links {x}, onder {y} mm."), `beeld.papierInsnijden`, `…Twee`, `…Maten` ("…; flappen {f} mm."), `beeld.openingenSnijden`. Verwacht in `tests/h30-opening.test.ts` en `tests/h30-beelden-export.zwaar.test.ts`; de beelden van de proefplaat (`docs/0.8.6/spoor-b/svg/proefplaat/01.svg`, `03.svg`, `zinnen.json`, `png/proefplaat/01.png`, `03.png`) zijn bijgewerkt.
- `tests/referenties/modulair-sieradendoos.json` (V55): de spiegel op de strook boven de opening is vel P6 en een eigen stap (5); de vellen daarna schuiven één nummer op (P6 … P16 → P7 … P17).
- Nieuwe sleutels (nl en en): `melding.kader-openingLaag`, `…Smal`, 8 × `vlak.spiegel.strook.*`, `beeld.uitsparingRechthoek`, `…Boven`, `beeld.inslagOpening`, `beeld.omslagBinnenOpening`, `…Openingen`, `beeld.binnenpapierOpening`, `…Openingen`, `deel.modulair.WU#`, `deel.modulair.WG#`. Weg: `weiger.ladeGedeeltelijk.*`, `weiger.ladeNiveau.*`.

### Besluiten na stap I (V94–V100)

De gebruiker neemt de voorstellen bij de open vragen van stap I over (7 dec 2026: "Neem voorstellen over en ga verder"). Ze staan in 27.19 van het regeldocument; test in `tests/h27-h30-regeldocument.test.ts`.

- V94: een smalle, hoge lade ligt voor "lusje vastzetten" en het binnenvel op haar rug (stap M). V95: BC19 bij een volle opening achter gaat mee (stap M).
- V96: "papier insnijden" voor het gat in het buitenvel tussen de stroken (V53), en V98: de maat 17 in beeld 3a (beide stap J).
- V97: het ladevak mag tot 0,5 breder zijn dan de cel (zo laten).
- V99: de strook van de Sieradendoos ook met de naad achter-links, twee omslagrondes, nieuwe referentie (stap M). V100: een eigen ronde voor de laatste wand van een strook met openingen (stap M).

### Stap J: deurtje (plak 3)

Het deurtje in de modulaire doos (H27, 27.17: DT1–DT8; MU18 en de bediening; MR30; GP1, GP5) en de kaart Doos met luikjes (MU26). Besluiten V96 en V98 van stap I zijn verwerkt.

#### Model en gereedschap (DT1–DT3, DT5, DT7, DT8)

- `kern/modulair/modules.ts`: het deurtje als soort (`DeurSoort`, exemplaren per cel), met de opening in de wand (DT2: altijd een gat, ook op de onderrand of de bovenrand: `bouwstenen/opening.ts`, `plaatsOpeningen`), het deurtje met een spleet (DT3), het linnen buiten en binnen (DT4), de aanslag langs de vrije rand (DT5, V23: 5 voor de opening, 3 op de wand; een eigen onderdeel), het scharnier van 110° naar buiten (DT7) en de samenvoegingen "deurtje in de opening", "linnen binnen" en "aanslag plaatsen".
- `kern/modulair/gereedschap.ts`, `boom.ts`, `cellen.ts`, `kaders.ts`: het gereedschap `deur` (kant, scharnier, greep), de gum (MR30: module → deurtje → dek → niveau), de weigeringen (een opening te laag of te smal) en DT8 (een dichte bovenkant is met een deurtje bereikbaar).
- `bestand.ts` (MT16): het deurtje blijft bewaard. `invarianten.ts`: INV7 kent het deurtje (de opening heeft precies één deel). `stand.ts`: zonder deksel en zonder kast bewegen kleppen en deurtje meteen (de 3D-weergave en het voorblad gelijk).
- `kern/modulair/soorten.ts`, `register.ts`: de module `deurtje` (status `vrij` aan het eind van deze stap); `GEREEDSCHAP_MODULE.deur` en de greep ook voor het deurtje.
- De kaart Doos met luikjes (`voorbeelden.ts`, `voorbeeld-bomen.ts`, `templates/index.ts`): vak 1 een klep, vak 2 open, vak 3 een deurtje voor met een dichte bovenkant.

#### Bediening en Studio (MU18–MU24)

- `bediening.ts`: `deurRand` (een klik dicht bij de rand kiest het scharnier, van buiten gezien), `deurGereedschap`, `deurKeuzes`; de greep van een deurtje (lipje, knop) in `greepKeuzes`; `celVanBlok` en `openDeel` kennen het deurtje.
- Studio: het gereedschap Deurtje (U), de chips voor kant en scharnier, de groep "Deurtje" in de begrippen, het deurtje in de Opbouw ("Deurtje voor · scharnier links · lipje") en in Eigenschappen.

#### Bekleden en handleiding (DT4, DT6, N54, OP6)

- `bekleding/vormen.ts` (DT6, N54): het buitenvel van het deurtje heeft een omslag aan drie randen, geen aan de scharnierrand; een spiegel binnen.
- `bouwstenen/karton.ts`, `modulair/bouw.ts`: een gat kent zijn scharnierzijde (`zonderFlap`). `instructie/opening.ts`: "papier insnijden" snijdt ook langs het scharnier, daar geen flap (`beeld.papierInsnijdenScharnier`, `…ScharnierMaten`).
- V96: een volle opening boven de onderrand (V53) krijgt "papier insnijden" in het buitenvel tussen de stroken, in de doos. V98: de maat van de zijflap en die van de onderflap vormen een hoek (beeld 3a van de proefplaat).
- V103 (voorstel, zie de status): bij een gat met een deurtje blijft de bak voor het insnijden en omvouwen op zijn bodem staan, met het deurtje open (zoals N55); hij ligt niet op die wand (het deurtje hing door de tafel, BC31).
- DT5 (aanslag plaatsen, `samenvoegen.ts`): de aanslag ligt 2p van de wand (het papier van beide); de lijm zoekt dan het contact op 1 mm, alleen tegen een staand vlak, niet tegen het deurtje, en eerst op een strook waar de aanslag op ligt (het binnenlinnen van een tweede deurtje op dezelfde stijl). Het beeld is binnen in de bak (KH5a, KH4a). De maat is wat voor de opening uitsteekt: "Zet aanslag AS1 tegen de wand; 5 mm steekt voor de opening uit." (was "2,4 mm van de voorrand").
- V102 (voorstel): een korte aanslag (een laag deurtje, rand onder 100 mm²) staat bij het omvouwen van de flappen niet op zijn rand van 2 mm: hij ligt, de maker tilt hem op: "Til de aanslag op. Vouw de flappen van 8 mm haaks naar buiten." (`beeld.aanslagFlappenPlat`; een steun of richel: `beeld.flappenPlat`, "Til het deel op"; eerst "Houd … boven de tafel", te lang met "(vel P6)", BC22 in twee reeksen van de matrix). Een los deurtje met zo'n kleine rand ligt bij "deurtje bouwen" plat (`instructie/bouwen.ts`).
- V104 (voorstel): binnen in de bak (doorsnede) tellen de stukken van een wand met een gat samen bij het afsnijden (`camera.ts`, `maakGeesten`); elk stuk apart bleef onder de grens van 15 %.
- Namen in de zinnen (blinde lezer J): het deurtje heet "het deurtje", de aanslag "de aanslag" (`Onderdeel.lid`, `lidSleutel`); was "de deur" en "de steunen". De flappen van de aanslag: "Houd de aanslag rechtop".
- DT6, H23.3 (blinde lezer J, 006/007): de rondes van een plaat met drie omslagen (het buitenvel van het deurtje) volgen de langste vouwlijn, niet het vel (65 × 53 gaf een vel van 80 × 83 en vouwde de vrije rand eerst als "de lange zijden"). Nu eerst boven en onder, dan de vrije rand: "Vouw de omslag om de vrije rand en stop de hoekvouw in." (`bekleding/vouwreeks.ts`, `rondes`; `beeld.omslagVrijeRand`, `…Hoek`). Alleen een plaat met precies drie vouwlijnen; de andere referenties zijn gelijk.
- `ruimte.ts`: `inverseMat` (uit `bekleden/index.ts`).

#### Tests en hulpmiddelen

- `tests/h27-deurtje.test.ts` (57), `tests/h27-lade-i.test.ts` (V96), `tests/h30-opening.test.ts` (V98), en de register- en bedieningstests (`h27-achterstand-086`, `h27-bediening-g`, `h27-modules`).
- Matrix (MT2): 11 nieuwe ontwerpen in `modulaireVoorbeelden` (`deur-voor`, `-achter`, `-links`, `-rechts`, `-scharnier-rechts`, `-knop`, `-niveau-2`, `-dicht`, `-deksel`, `-scharnierdoos`, `twee-deuren`) en de kaart Doos met luikjes in drie maten.
- PDF's (`tests/h27-export-085.zwaar.test.ts`): `docs/0.8.6/pdf/luikjes.pdf`, `twee-deuren.pdf`, `deur-deksel.pdf`.
- Blinde lezer: `docs/0.8.6/blind-j/`, `blind-j2/` (zie `docs/0.8.6/blinde-lezer.md`).

#### Gewijzigde teksten en referenties (W4)

- Nieuw: `tests/referenties/modulair-luikjes.json` (de nieuwe kaart). De andere referenties zijn gelijk (G1).
- Gewijzigd: `melding.kader-openingLaag` en `…Smal` ("De opening in vak …": ook voor een deurtje), `box.hulp.greep` (noemt het deurtje), `huitleg.scharniersteun` ("zoals een steun, met papier over de bovenrand").
- Nieuwe sleutels (nl en en): `preset.luikjes`, `deel.modulair.DE#`, `deel.modulair.AS#`, `melding.kader-deurDeksel` (met `.remedie`), `weiger.deur*` en `weiger.celDeur` (reden en remedie), `vlak.deurtje.*`, `huitleg.deurtjeBuiten`, `…Binnen`, `huitleg.aanslagBekleden`, `module.deurtje`, `box.gr.deur`, `box.hulp.deur`, `box.gum.deur`, `box.deur.scharnier` (met `.links`, `.rechts`), `bb.groep.deurtje`, `box.opbouw.deur`, `beeld.papierInsnijdenScharnier`, `…ScharnierMaten`, `beeld.aanslagPlaats`, `beeld.aanslagFlappen`, `…Plat`, `beeld.flappenPlat`, `beeld.omslagVrijeRand`, `…Hoek`, `lid.deurtje`, `lid.aanslag`, en de teksten van de stappen van het deurtje (`samen.deurtjeInOpening.*`, `samen.deurtjeBinnenScharnier.*`, `samen.aanslagPlaatsen.*`, `onderdeel.deurtje*`, `onderdeel.aanslag.deurtje*`).

### Stap K: halve maan en duimuitsparing (GP3)

De halve maan in het front van een lade en de duimuitsparing in de korte wanden van een losse bak (H27, GP1, GP3, GP5; V48, V85, V86). Besluit V106 (de gebruiker, na een tegenspraak tussen V48 en BC22/BC12) is verwerkt.

#### Model en gereedschap (GP1, GP3, GP5, V86)

- `kern/modulair/boom.ts`, `bestand.ts` (MT16): een losse bak heeft `duim` en `straal`, een lade `straal` (bij de greep halve maan). `BAK_GREPEN` = lussen · duimuitsparing · geen; `bakGreep`.
- `kern/modulair/gereedschap.ts`: de greep van een losse bak (GP5: lussen → duim → geen → lussen; lussen aan haalt duim en straal weg), en het gereedschap `straal` (V86: een vaste straal of terug naar 10; zonder halve maan of duimuitsparing de weigering `geenUitsparing`).
- `kern/modulair/kaders.ts`: het kader `straal` (`straalPast`): de boog past als hij 8 mm van de zijrand blijft en lager is dan de plaat; anders een melding met de grootste straal.
- `kern/modulair/modules.ts`, `soorten.ts`: het front van een lade met een halve maan heeft een eigen code LH (V105, voorstel): het front en de achterkant zijn niet meer gelijk (LV blijft de achterkant, 1 ×). De korte wanden van een losse bak met duimuitsparing krijgen de uitsparing (`maanPlaat`). In 3D zijn ze een prisma met de vorm van de plaat (23 punten); het buitenvel krijgt een opening met een boog (`duimOpeningen`, `maanOpening`).
- `kern/modulair/bediening.ts`: de halve maan is te kiezen (V85: `GREPEN_PROEF` is leeg); de losse bak heeft een greep (`greepKeuzes`, `heeftGreep`).
- Studio: in de Eigenschappen de greep van de losse bak; in het paneel Modulair het getal "Straal van de boog" bij een halve maan of duimuitsparing.

#### Bekleden en handleiding (BK1, BK4, OP8)

- `bekleding/vlakken.ts`, `vormen.ts` (BK4): een opening met een boog in de bovenrand van een strook. De omslag boven valt daar weg (een inkeping); in de wand 18 vouwlijnen langs de boog en 17 sneden van het midden tot t van de boog (na het bekleden insnijden).
- `instructie/opening.ts`, `stappen.ts` (BK4): na het buitenvel twee beelden: "Snijd het papier in de boog stervormig in, tot 2 mm van de rand." en "Vouw de flappen om de boog naar binnen en wrijf ze aan." (`boogPapierNaBekleden`). Het vel staat op de plaats van het vorige beeld.
- V106 (besluit gebruiker): "Snijd een halve maan van 20 × 10 uit LH1, midden 126,5 mm van links." (was 19 woorden; BC22). Een uitsparing in de bovenrand krijgt geen maat "onder" (BC12: die maat stond niet in de zin).
- `bekleding/vouwreeks.ts`: een paneel dat op een rand van een opening eindigt, is een eind (`panelen`); de meetpunten van een wand met een boog komen van zijn echte hoeken (`zonderRechtePunten`).
- `instructie/bekleden/index.ts` (BR7e, BK1): bij de strook met een boog hangen de omslagen onder aan hun eigen wand (de inkeping knipt de bovenrand door). Wat helemaal buiten de baan van het basispaneel ligt, is dan een omslag, geen flap; zo bekleedt de strook alle vier wanden zoals een strook zonder boog (de voorwand bleef eerst kaal). De omslagen noemen geen opening: een boog heeft geen omslag (OP6). Alleen bij een boog (een schuine rand van een gat); de strook met het gat van een deurtje blijft gelijk (G1).
- BT13 (blinde lezer K): het papier in de boog draagt de code van de strook (het vel met de boog), niet die van het laatste vel van de stap (de bodem: "P4" wees naar de boog).

#### Tests en hulpmiddelen

- `tests/h27-greep-k.test.ts` (17), `tests/h27-greep.test.ts` (V106), `tests/h27-bediening-g.test.ts` (de greep van een losse bak; de halve maan weigert niet meer).
- Matrix (MT2): 11 nieuwe ontwerpen in `modulaireVoorbeelden` (`lade-halve-maan`, `-straal`, `-achter`, `-rechts`, `-niveau-2`, `-deksel`, `bak-duim`, `-niveau-2`, `-straal`, `-breed`, `twee-bakken-duim`).
- PDF's (`tests/h27-export-085.zwaar.test.ts`): `docs/0.8.6/pdf/sieradendoos-halve-maan.pdf`, `naaidoos-duim.pdf`.
- Blinde lezer: `docs/0.8.6/blind-k/`, `blind-k3/` (zie `docs/0.8.6/blinde-lezer.md`).

#### Gewijzigde teksten en referenties (W4)

- Referenties: alle 29 gelijk (G1); de twee nieuwe kaarten zijn ontwerpen in de matrix, geen referentie.
- Gewijzigd: `beeld.uitsparingSnijden` (V106: "Snijd een halve maan van {l} × {b} uit {code}, midden {x} mm van links."), `box.hulp.greep` (noemt de losse bak).
- Nieuwe sleutels (nl en en): `deel.modulair.LH#`, `melding.kader-straal` (met `.remedie`), `weiger.geenUitsparing.*`, `weiger.straalPast.*`, `beeld.boogInsnijden`, `beeld.boogOmvouwen`, `box.greep.lussen`, `…duim`, `…geen`, `box.greep.straal` (met `.tip`).

### Stap L: vaste vakken op een tussenbodem (K5), de Ladedoos, de doorsnede (K7)

Een cel met een eigen ruimte (MD13) op een tussenbodem, met vaste vakken, steunen, een dichte bovenkant en een lade in een vak van die ruimte (K5, MR26, MR27, LC1, LC2, DK4). De kaart Ladedoos (MU26, K9, V90). De doorsnede in de 3D-weergave (K7, MU27).

#### Model en gereedschap (K5, MR26, MR27, LC1)

- `kern/modulair/cellen.ts`: een lade in een vak van de eigen ruimte van een cel van de doos. Haar vak, haar opening en de wand zijn die van de doos (`ladeInCel` met de cel gemeten vanaf de hoek van de doos). `vakInDoos(doos, pad)`: het vak van een cel in de ruimte van de doos.
- `kern/modulair/gereedschap.ts` (LC1 c): een lade in de eigen ruimte van een cel van de doos mag, als haar vak een buitenwand raakt; in een losse bak (`ladeInBak`) of dieper (`ladeVakken`) niet.
- `kern/modulair/modules.ts`:
  - V111 (voorstel): de vakken van een eigen ruimte tellen door na de vakken van hun gastheer (vak 1 van de doos; de drie vakken daarin: vak 2, 3, 4). Zo heeft elk vak een eigen nummer in de namen ("Steunen in vak 4").
  - DK4: steunen en schotten in een eigen ruimte op een tussenbodem komen ná "dek plaatsen" van die tussenbodem (`opDek`, `Vloerplaat`); een dek in een vak van een eigen ruimte komt ná de schotten van die ruimte (`inRuimte`).
  - AZ5: met meer lades noemt de kop de lade ("Lade 2 passen", `samen.ladePassen.kopMeer`).
- `kern/handleiding.ts` (DK4, V112, voorstel): een inzet die op een plaat in de gastheer staat (na "dek plaatsen") is geen fout in de volgorde.
- `kern/modulair/voorbeeld-bomen.ts`, `voorbeelden.ts`, `templates/index.ts`: de kaart Ladedoos (bak 240 × 150 × 80; niveau 1 van 30 met een lade voor onder een tussenbodem; niveau 2 een eigen ruimte van drie vakken 1 : 1 : 2, het derde vak een lade rechts onder een dichte bovenkant).

#### Bekleden en handleiding (LC4, DK4, OP6, V96)

- `bekleding/vormen.ts` (LC4, H15.3): een binnenkruis met twee open kanten naast elkaar (een lade voor en een opening rechts) heeft de hoek van de bodem tussen die kanten in zijn omtrek. Zonder die hoek sneed de omtrek schuin over de bodem (vel P5 van de Ladedoos; BC19 in de matrix).
- `instructie/modulair.ts`, `modulair/soorten.ts` (DK4): steunen op een tussenbodem: "Zet de steunen ST2 op de tussenbodem, tegen …", "… mm boven de tussenbodem." (`beeld.steunPlaatsTb`, `…enPlaatsTb`, `beeld.steunAanTb`, `…MeerTb`).
- `instructie/opening.ts` (V96): twee volle openingen boven de onderrand in één bekleed vel (twee lades): de zinnen noemen de wand ("Gat in de linkerwand: snijd van hoek naar hoek; flappen 4 en 17 mm."). Zonder de wand stonden twee gelijke zinnen in twee beelden (BC11).
- `kartonindeling.ts` (V113, voorstel): na het indelen sluit `sluitSpleten` een spleet van minder dan 2 mm tussen twee delen (het ene deel schuift tegen het andere, als dat op het vel en vrij van andere delen kan). Zo'n spleet is niet te snijden.

#### Doorsnede (K7, MU27)

- `drie-d/weergave.ts`: `zetDoorsnede(deel)`: een snijvlak evenwijdig aan de voorwand; wat ervoor ligt, valt weg (0 = geen, tot 1 = de achterwand). De diepte volgt de doos in rust. Alleen de weergave: geen invloed op de kern of de handleiding.
- `ui/Weergave3D.svelte`, `ui/studio/Studio.svelte`: een schuif "Doorsnede" naast Uit elkaar (alleen bij een modulaire doos, in 3D), met het icoon `img/icons/ui/doorsnede.svg` (stap G).

#### Tests en hulpmiddelen

- `tests/h27-ladedoos.test.ts` (18): de kaart, de lade in de eigen ruimte (LC1), de nummering van de vakken (V111), de volgorde (DK4), de koppen (AZ5), de zinnen op de tussenbodem en het binnenkruis (LC4).
- Matrix (MT2): 11 nieuwe ontwerpen (de kaart Ladedoos in twee maten en als voorbeeld, de Ladedoos via het gereedschap in twee maten, en `vakken-op-tussenbodem-lade-links`, `-lade-voor`, `-twee-lades`, `-bak`, `-dek`).
- Het aantal kaarten in `tests/h27-modulair.test.ts`, `tests/referenties.test.ts` en `tests/ui-boxbuilder/kaartrenderer.test.ts` (Modulair 7, 27 kaarten).
- PDF: `docs/0.8.6/pdf/ladedoos.pdf`.
- Blinde lezer: `docs/0.8.6/blind-l/` (zie `docs/0.8.6/blinde-lezer.md`).

#### Gewijzigde teksten en referenties (W4)

- Nieuw: `tests/referenties/modulair-ladedoos.json` (de nieuwe kaart). De andere 29 referenties zijn gelijk (G1).
- Nieuwe sleutels (nl en en): `preset.ladedoos`, `samen.ladePassen.kopMeer`, `beeld.steunPlaatsTb`, `beeld.steunenPlaatsTb`, `beeld.steunAanTb`, `beeld.steunAanMeerTb`, `beeld.papierInsnijdenIn`, `…TweeIn`, `…MatenIn`, `beeld.papierOmvouwenIn`, `box.studio.doorsnede`.

### Stap M: de hele zware matrix (MT12), blinde lezer, Engelse PDF, rekentijd (MU28)

De matrix van 0.8.6 met alle nieuwe assen (MT12), de herstellingen die zij vond, de blinde lezer op een steekproef van de nieuwe recepten, een Engelse PDF en de meting van de controle in de worker (MU28).

#### Matrix (MT12)

- `tests/helpers/composities.ts`:
  - `MATRIX086_ASSEN`, `paarsgewijs086`, `matrix086`, `maakCombinatie086`, `stappenCombinatie086`: de assen dragersoort, lade (geen, vol, gedeeltelijk; elke kant), dek (open, vast, los, klep op elke zijde), deurtje en greep, paarsgewijs met een vaste seed (elk paar van twee assen ten minste één keer). Elk ontwerp is met het gereedschap gemaakt (MK4), in 2 × 2 vakken; wat een regel verbiedt, weigert het gereedschap, zoals in de app.
  - `gereedschapReeksen086`: 200 willekeurige reeksen van 8 gereedschap-stappen met de nieuwe gereedschappen (lade, deurtje, greep, dek, dragersoort, knop, speling, straal) en die van 0.8.5. Eigen id's (`modulair-reeks086-…`): de reeksen van 0.8.5 blijven gelijk.
- `tests/h27-matrix.zwaar.test.ts`: `GEVAL=modulair-mt12` en `GEVAL=modulair-reeks086`.

#### Gereedschap: wat de matrix liet zien (MK4, W5)

- `kern/modulair/gereedschap.ts`:
  - V116: LC1 en DT1 gelden ook ná de lade of het deurtje (`moduleFouten`). Een gereedschap dat een steun voor de opening zet, iets in de cel van een deurtje zet, de cel van haar buitenwand haalt (Vakken) of de rug van een kast voor de opening zet (Basis), wordt geweigerd. Een cel met een losse bak krijgt geen deurtje (de aanslag steekt in de cel, `celVol`).
  - V118 (voorstel): een wand met een volle opening heeft geen tweede opening (`weiger.openingVol`).
  - V120 (voorstel): een dekseltje of klep op een losse bak onder een vast dek kan niet open (INV5): `weiger.dekOnderDek`.
  - V121 (voorstel, KP1): op een cel met een dekseltje of klep komt geen niveau erboven (`weiger.niveauOnderDek`); een vaste bovenkant mag (zij wordt een tussenbodem, DK4).
- `kern/modulair/modules.ts`:
  - DK10: het dek op een losse bak komt vóór "bak passen" van die bak.
  - V117 (voorstel): ligt er na het afronden niets van de aanslag op de wand, dan ligt zij tegen de rand van de cel (het schot of de steun is haar lijmvlak, DT5).

#### Handleiding en beelden

- `instructie/modulair.ts` (KP4, HM3): een klep, dekseltje of dek in een losse bak gaat mee als de bak in zijn cel komt. Alleen een scharnier van de doos zelf zet de doos open op de tafel; de klep van een module blijft dicht.
- `bouwstenen/opening.ts`, `instructie/opening.ts`, `instructie/bouwen.ts` (OP2, OP7):
  - Een plaat met een gat én een uitsparing (een lade op de bodem naast een deurtje in dezelfde wand) is in de beelden de omvattende rechthoek in delen; de snede van de uitsparing loopt alleen door haar eigen kolom.
  - Een plaat in delen (`stuk`) wordt in één groep gebouwd, ook als bodem.
- `instructie/opening.ts`:
  - BC11: twee platen met een gat in één vel (twee deurtjes in twee wanden): de zin noemt de wand (`beeld.papierInsnijdenScharnierIn`, `…MatenIn`).
  - Het papier dat al om de doos zit, gaat mee naar de eindplaats; het vel op de tafel blijft liggen.
- `instructie/overig.ts`, `kern/invarianten.ts` (MR29, V119): lades en deurtjes zijn onafhankelijk. In "Klaar" (open) en in INV5 blijft een deurtje dicht als het een uitgeschoven lade zou raken.
- `instructie/camera.ts`, `instructie/bekleden/index.ts` (V94, uitleg in de status):
  - In een smalle, hoge lade dekt de zijwand de binnenkant van het front af (BC2b bij het lusje). Haalt geen camera 60 %, dan worden de wanden die het doel bedekken laag afgesneden, zoals binnen in een bak (MR20), met hun papier (`snijPapierMee`).
  - Een lange wand die met 70° helt en in het karton van de overkant komt, helt minder (stappen van 10°).
  - Alleen in een lade: de oude beelden blijven gelijk (G1).
- `instructie/camera.ts` (GP3): binnen in een losse bak wordt ook een staande prisma-wand (de korte wand met de duimuitsparing) afgesneden (`snijAf` knipt het profiel, `knipOnder`).

#### Gevonden bij het nakijken van de pagina's en de blinde lezer

- `instructie/scharnier.ts` (TS3, TS3a): de strook buiten en binnen van één deurtje (dezelfde twee platen) zijn geen twee deuren. De wand met het gat heette in de Doos met luikjes "B2-g4" (het blok-id van een stuk naast het gat), de strook "B2-g4–DE1a"; nu "WG1" en "WG1–DE1".
- `instructie/samenvoegen.ts` (KP3, KP4; blinde lezer M, 014): de zinnen van de klep noemen de wand van de scharniersteun ("Zet de klep in het vak, de scharniersteun tegen de achterwand.", "Druk de scharniersteun KS1 tegen de achterwand; laat drogen onder gewicht."), of "het schot". Zonder kant: achter (KP3).

#### Engelse PDF

- `tests/h27-export-085.zwaar.test.ts`: `TAAL=en` maakt de Engelse PDF van een voorbeeld (`<naam>-en.pdf`). Nieuw: `docs/0.8.6/pdf/ladedoos-en.pdf`.
- `teken/stapblad.ts`, `teken/beeld.ts`, `teken/legenda.ts`: de kern kent geen taal. `kernTekst` zet wat zij schrijft in de taal: de opsomming "A en B1" ("A and B1"), de droogtijd "24 u" ("24 h"), ook bij het droogteken, in de legenda en bij het doelvak ("1, 2 and 3"). Een naam na een woord met een kleine letter begint klein ("Place supports in compartment 4"; was "Place Supports …"). In het Nederlands verandert niets (de vier PDF's zijn woord voor woord gelijk, op de herstellingen hierboven na).

#### Tests en hulpmiddelen

- Rode tests eerst, per fout: `tests/h27-dek.test.ts`, `h27-lade.test.ts`, `h27-klep.test.ts`, `h27-deurtje.test.ts`, `h30-opening.test.ts`, `h27-ladedoos.test.ts` (de Engelse teksten).
- PDF: `docs/0.8.6/pdf/luikjes.pdf` (57 pagina's), `ladedoos-en.pdf`.
- Blinde lezer: `docs/0.8.6/blind-m/` (zie `docs/0.8.6/blinde-lezer.md`).

#### Gewijzigde teksten en referenties (W4)

- Opnieuw geschreven: `tests/referenties/modulair-luikjes.json` (de wand met het gat als één wand in "Bak bouwen", het papier in het gat, de namen WG1 en WG1–DE1, de zinnen van de klep). De andere 29 referenties zijn gelijk (G1).
- Gewijzigd: `beeld.klepPlaats` ("… de scharniersteun tegen {wand}."), `beeld.klepAan` ("Druk de scharniersteun {code} tegen {wand}; laat drogen onder gewicht."; de oude vorm met "achterwand" was 3 regels, BC22).
- Nieuwe sleutels (nl en en): `woord.en`, `eenheid.uur`, `wand.schot`;
  - `onderdeel.dek.schuifbak.#`, `onderdeel.dek.schuifbak#.#`, `onderdeel.tussenbodem.schuifbak.#.#`, `onderdeel.tussenbodem.schuifbak#.#.#`;
  - `beeld.papierInsnijdenScharnierIn`, `beeld.papierInsnijdenScharnierMatenIn`;
  - `weiger.openingVol.*`, `weiger.dekOnderDek.*`, `weiger.niveauOnderDek.*`.

### Stap M2: kleine beeldpunten (V43, V58, V77, V81, J-4)

Besluit na STOP 3: "Stap M2, dan N". V99, V100 en J-9 gaan naar 0.8.7.

#### Handleiding en beelden

- `teken/beeld.ts` (V43, D-2): geen label of naam onder de loep. De loep komt in het vak `bezet`, zoals een pijl (BT12); het label "mal" in 8a en 8d schuift opzij. `loepMidden` is uit `loepSvg` gehaald.
- `instructie/camera.ts`, `instructie/modulair.ts` (V43, D-3): bij het plaatsen van een richel kijkt het beeld tegen de binnenkant van de wand. Een beeld kan zeggen op welk vlak het kijkt (`kijkOp`); `kijkNaar` klapt de camera om als dat vlak van de camera af kijkt. Andere uitleg dan het voorstel (een oog-symbool), zie de status.
- `instructie/modulair.ts` (V43, D-4): het droogsymbool staat bij het lijmbeeld van de richel (8b, 8e), niet meer bij "mal weg".
- `instructie/camera.ts`, `instructie/samenvoegen.ts` (V43, D-7): het beeld "schotten in de bak zetten" (10a) toont de rest van de bak zoals het volgende beeld (`snedeAls: "volgende"`, `neemSnedeOver`): dezelfde snede en dezelfde steunen. Staat een schot niet in het midden van het vak (meer dan 1 mm verschil), dan krijgt het de maat tot de dichtste wand (`wandMaat`). Alleen in de nieuwe modulaire kaarten (G1).
- `instructie/bouwen.ts` (V58, E-1): een wandstrook boven een opening (Sieradendoos 2d) krijgt de maat van de opening ("41,5") en de zin noemt de hoogte: "Lijm de zijrand van WB1 tegen C1 en C2, 41,5 mm boven de vloer." (De vorm "… en zet hem tegen …, 41,5 mm boven de vloer" had 17 woorden; BC22 staat er 15 toe. De matrix vond dat.) Alleen in de nieuwe modulaire kaarten.
- `instructie/samenvoegen.ts`, `instructie/camera.ts` (V77): het lijmbeeld van de klep (luikjes 27a) toont de klep naast de doos in dezelfde stand als in het plaatsbeeld (geen halve slag meer), van achteren gezien: de lijm op de rug van de scharniersteun is te zien. Bij aandrukken (27c) een rechte pijl op de hoogte van de scharniersteun naar de wand, in plaats van de wrijfpijl.
- `instructie/greep.ts` (V81, F-5): in het lijmbeeld van het lipje (theedoos 14a, luikjes) steekt het lipje recht uit, met de maten "15" (gelijmd) en "15" (uit). Hersteld: de maat liep soms langs de rand in plaats van er loodrecht op (`randAs`).
- `instructie/samenvoegen.ts`, `teken/beeld.ts` (V81, F-6): bij meer dekseltjes heeft elk dekseltje zijn eigen doelvak met zijn nummer (theedoos 16a: 1, 2, 3; `vakken`). Een nummer onder een pijl schuift opzij (`naastPijlen`).
- `instructie/stappen.ts`, `teken/beeld.ts` (V81, F-8): het eerste beeld van de samenvoeging waarin het lipje af is, noemt het ("lipje", "tab"; `namen`), met een korte lijn in grijs.
- `teken/stapblad.ts` (`zinTekst`; gevonden in M2): een getal dat de kern als tekst in een zin zet ("29,5"), volgt de taal: in de Engelse PDF "29.5 mm above the floor", "116.5 mm from the edge" (was "29,5", "116,5"). In het Nederlands verandert niets (de SVG's zijn byte-gelijk).
- `instructie/bekleden/index.ts` (J-4): de flappen van het schotpapier krijgen per flap een rechte pijl van de vouwlijn naar buiten, van het karton af; de boogpijlen vallen weg. Dit raakt ook de oude kaarten met schotten.

#### Tests

- Rode tests eerst: `tests/h27-m2.test.ts` (24 tests).
- Gewijzigd per besluit (niet versoepeld):
  - `tests/h27-beeld-f.test.ts`: twee KP4-tests beschrijven nu V77 (de rug aan de kant van de wand, −z, van achteren gezien; een rechte pijl naar de achterwand).
  - `tests/h27-ladedoos.test.ts`: nieuw: een getal in een Engelse zin heeft een punt.
  - `tests/h27-ladedoos.test.ts`: de test van het doelvak "1, 2 en 3" gebruikt een eigen vak op het beeld van de theedoos (het beeld zelf heeft nu drie vakken).

#### Gewijzigde teksten en referenties (W4)

- Nieuwe sleutels (nl en en): `beeld.wandTegenBoven`, `beeld.wandenTegenBoven` ("Lijm de zijrand van {actie} tegen {gastheer}, {o} mm boven de vloer." / "Glue the side edge of {actie} to {gastheer}, {o} mm above the floor."; meervoud: "zijranden", "side edges").
- Opnieuw geschreven: de modulaire referenties `bakInBak`, `ladedoos`, `luikjes`, `naaidoos`, `schrijfdoos`, `sieradendoos`, `theedoos`.
- Oude referenties `o1`, `o2`, `o4`, `scharnierdoos-li150`: alleen de hash, en alleen door J-4 (de pijlen van de flappen van het schot). Nagekeken: verder geen verschil.
- PDF's opnieuw gemaakt (W4): zie de status.

### Stap N: versie 0.8.6

- Versie 0.8.6 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock` (eerst rood: `tests/start/s0-bound.test.ts`, B15).
- De changelog van de branch (`docs/changelog/0.8.6-modulair.md`) is de sectie 0.8.6 van `CHANGELOG.md` (SP3).
- Opgeruimd: `tests/tmp-klad/` (kladbestanden, nooit in git).
- Referenties: 30 van 30 gelijk (`ZWAAR=1`); de versie staat er niet in.
- Playwright (`npx playwright test`, alles): 197 groen, 22 overgeslagen. Vijf UI-tests liepen achter op het plan (rood sinds stap G, J, K en L; Playwright was sinds stap H niet meer helemaal gedraaid). Aangepast aan het plan, niet versoepeld:
  - `tests/ui/modulair.spec.ts` (MU1): 16 gereedschappen bij een modulaire doos (was 15); Deurtje (U) is erbij (MU18, stap J).
  - `tests/ui/modulair-086.spec.ts` (MT19): de halve maan is niet meer grijs (GP3: "tot stap K grijs", V85).
  - `tests/ui/hoofdmenu.spec.ts` (HM2): 7 kaarten in de groep Modulair (was 3); `tests/ui/templatekeuze.spec.ts` (8.1, TN1–TN3): 27 kaarten (was 23), met de namen Sieradendoos, Theedoos, Doos met luikjes en Ladedoos (MU26, K9).

## 0.8.5 – 6 december 2026 – plan 0.8.5

Bouwplan 0.8.5: fundament, modulaire doos v1 en Magneetdoos (stappen A t/m L, branch `0.8.5-modulair`). Nieuw is de groep Modulair (Lege basisdoos, Naaidoos, Schrijfdoos): een basisdoos (bak of scharnierdoos) met vakken, niveaus op steunen, losse bakken met lussen, bakken in bakken en een schuifbak, te bedienen met gereedschap in de Studio. Nieuw is ook de kaart Magneetdoos en de sluiting met magneten (H28). Eén motor (G6): de modulaire doos rekent met de bestaande templates O1 en O2 en gebruikt dezelfde weg naar stuklijst, uitslagen, tekeningen en handleiding. De 19 bestaande kaarten geven dezelfde uitvoer (G1): hun referenties uit stap A zijn gelijk. Geen nieuwe bibliotheken (W7). Het verslag van de blinde lezer staat in `docs/0.8.5/blinde-lezer.md`; de open vragen staan in `docs/status/0.8.5-modulair.md`.

**Versie:** 0.8.5 in `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` en `src-tauri/Cargo.lock`.

### Fase 1: fundament (geen zichtbare wijziging)

#### Stap A: referenties

- Nieuw: `scripts/referenties.ts` schrijft per kaart `tests/referenties/<kaart>.json` (19 kaarten en 2 fixtures): stuklijst, buitenmaat, meldingen, stappenlijst, de beelden per stap en een hash van het beeldmodel.
- Nieuw: `tests/referenties.test.ts` (in `npm test`) en `tests/referenties.zwaar.test.ts` (met `ZWAAR=1`).
- De referenties zijn de nullijn van G1: een verschil is een fout, of een wijziging die het bouwplan noemt. In het tweede geval staat het bestand hier.

#### Stap B: bouwplan als data

- De onderdelen en samenvoegingen per template staan niet meer in een `switch` in `kern/onderdelen.ts`. Elke template geeft ze zelf terug: `TemplateInfo.bouwplan(r, bekleding)`. Nieuw: `kern/bouwplan.ts` (typen en gedeelde hulpfuncties).
- Geen wijziging in de uitvoer: alle referenties zijn gelijk, ook de hash van het beeldmodel.
- Nieuw: `tests/h20-bouwplan-data.test.ts`.

#### Stap C: invarianten

- Nieuw: `kern/invarianten.ts` met zes controles op elk berekend ontwerp (INV1 … INV6): geen overlap van karton, elk blok in één onderdeel, stuklijst en blokken gelijk, elk vlak een recept, elke beweging een vrije baan, alles binnen de buitenmaat.
- Nieuw: `tests/invarianten.test.ts` (alle kaarten; één bekende afwijking: de binnenbodem van de kraagdoos staat niet in de kartonstuklijst).
- `kern/stand.ts`: `eerstSchuiven(r)` is een eigen functie (gedrag gelijk).

#### Stap D: contract, register en matrix

- Nieuw: `kern/modulair/contract.ts` (wat een module moet leveren, AR3) en `kern/modulair/register.ts` (status `proef` of `vrij`; nog geen modules).
- Nieuw: `tests/helpers/composities.ts`, `tests/composities.test.ts`, `tests/composities.zwaar.test.ts`, `tests/modulair-contract.test.ts` en de nullijn `tests/fixtures/0.8.5/nullijn.json` (57 ontwerpen).

#### Stap E: regeldocument

- Nieuw in `docs/Boxbuilder – bekleedregels kartonnage.md`: het concept van **H27 Modulaire doos** en **H28 Magneetsluiting** (50 regels, elk met een voorbeeld met getallen; botsingen en open vragen per hoofdstuk). De bestaande hoofdstukken zijn niet veranderd.
- Nieuw: `tests/h27-h28-regeldocument.test.ts` (de nummers, de voorbeelden nagerekend met de bouwstenen).
- STOP 1 (6 dec 2026): de gebruiker is akkoord. H27 en H28 hebben de status **akkoord**; de voorstellen V1–V13 zijn besluiten (27.12 en 28.8).

#### Stap F: de modulaire doos, kern

- Nieuw: de template `modulair` met de boom van ruimtes, vakken, niveaus en losse bakken (`kern/modulair/boom.ts`, `cellen.ts`, `steun.ts`, `losse-bak.ts`, `pasregels.ts`, `kaders.ts`, `gereedschap.ts`, `voorbeelden.ts`, `bouw.ts`). De basisdoos rekent met O1 (bak) of O2 (scharnier): geen dubbele formule.
- Nieuw: `pasToe(ontwerp, gereedschap, pad)`: een nieuw ontwerp, of een weigering met reden en remedie (34 nieuwe teksten in `nl.json` en `en.json`).
- Nieuw: het veld `modulair` in het bestand (optioneel; oude bestanden openen gelijk).
- Nieuw: de groep Modulair in het hoofdmenu met de kaarten Lege basisdoos, Naaidoos en Schrijfdoos.
- Nieuw: `tests/h27-modulair.test.ts` (52 tests) en de snapshot `tests/__snapshots__/template-modulair.svg`.
- Aangepaste tests (G4): `tests/ui-boxbuilder/kaartrenderer.test.ts` telt 22 kaarten in 3 groepen (was 19 in 2). `tests/h20-bouwvolgorde-gv.test.ts` (GV7) loopt over de 19 kaarten van 0.6.0; de eis per kaart is gelijk. `tests/composities.test.ts`: een nieuw ontwerp moet 0 fouten hebben; de nullijn mag groeien, niet krimpen.

#### Stap G: steunen, losse bak, schuifbak, bak in bak

- Nieuw: steunen in een vak, de losse bak (met 2 lussen van band), de schuifbak en de bak in een bak (`kern/modulair/modules.ts`). In de handleiding: "Steunen bekleden", "Steunen plaatsen", de stappen van elke losse bak, en "Bak passen".
- Nieuw: drie recepten voor de beelden (`kern/instructie/modulair.ts`): steun tegen de wand, bak op de steunen (of in het vak), lussen.
- Nieuw: de pasregels (speling losse bak, speling schuifbak, bovenrand) in het ontwerp, het bestand en het materiaalprofiel (`Instellingen.pas`, optioneel; oude bestanden openen gelijk).
- Nieuw: de modules `steun` en `losseBak` in het register (`kern/modulair/soorten.ts`), status `proef`.
- Nieuw: 109 teksten in `nl.json` en `en.json` (alleen toegevoegd).
- `vertaal` leest een sleutel met een nummer ook als patroon met "#" ("onderdeel.losseBak2" → "onderdeel.losseBak#" met {n1}).
- De maatlijn `hs` staat op een schot van de doos zelf. Een bak die te laag is, geeft één melding.
- `scripts/svg-naar-png.cjs` gebruikt Edge of Chrome van het systeem als Playwright geen eigen Chromium heeft (geen download).
- Nieuw: `tests/h27-modules.test.ts`, `tests/h27-matrix.test.ts`, `tests/h27-matrix.zwaar.test.ts` (met `tests/fixtures/0.8.5/nullijn-modulair.json`) en `tests/h27-export-085.zwaar.test.ts` (PDF en pagina's van een kaart naar `docs/0.8.5/`).
- Aangepaste test: `tests/composities.zwaar.test.ts` slaat de kaarten van 0.8.5 over; zij staan in de eigen matrix.

#### Stap H: magneetsluiting en Magneetdoos

- Nieuw: de template **Magneetdoos** (de bak van O2 in een kast met een voorklep) en de **magneetsluiting**: magneet + magneet of magneet + staalplaatje, blok of schijf, inkepingen in de voorwand en de voorklep (`kern/bouwstenen/magneet.ts`, `kern/templates/magneetdoos.ts`).
- Nieuw: de stap "Magneten" in de handleiding, vóór het bekleden, met een eigen recept (`kern/instructie/magneet.ts`); magneten en staalplaatjes op het voorblad met de veiligheidsregel; de inkepingen op de aftekentekening en de print 1:1.
- Nieuw: Eigenschappen › Sluiting voor de Magneetdoos (soort, magneet, paar, aantal, plaats, symmetrisch, Automatisch).
- Nieuw: 55 teksten in `nl.json` en `en.json`; de snapshot `tests/__snapshots__/template-magneetdoos.svg`.
- Nieuw: `tests/h28-magneet.test.ts`, `tests/h28-magneet-handleiding.test.ts`, `tests/h28-magneet.zwaar.test.ts`.
- Aangepaste tests (G4): `tests/ui-boxbuilder/kaartrenderer.test.ts` telt 23 kaarten (dozen 13, kasten 7, modulair 3); `tests/h20-bouwvolgorde-gv.test.ts` en `tests/ui-boxbuilder/begrippen.test.ts` kennen de Magneetdoos.

#### Stap I: bediening van de modulaire doos

- Nieuw: gereedschap **Niveau (N)** en **Bak (K)** bij een modulaire doos, met de geest vóór de klik, de weigering met reden en remedie, en vasthouden met dubbelklik (Esc = Kiezen). Vakken (W) en Gum (E) werken ook op een modulaire ruimte. Vrij boetseren is grijs bij een modulaire doos.
- Nieuw: een cel kiezen (klik, Alt + klik, nog een klik); het pad staat in de optiezone, de netto maat op het model.
- Nieuw: de vensters **Opbouw** en **Bouwvolgorde**, de schuif **Uit elkaar**, de knop Deksel en de chips voor de drager in de optiezone.
- Nieuw: Eigenschappen › Basisdoos, Cel en Losse bak; de pasregels in de groep Materiaal en in het venster Materiaalprofielen.
- Nieuw: een steun slepen = de hoogte van het niveau eronder; een magneet slepen in 3D, in x en y (Magneetdoos).
- Nieuw: de iconen `niveau`, `volgorde`, `opbouw`, `magneet`, `bak`, `uit-elkaar`; het icoon `bekleding` is vervangen (IC1–IC3).
- Nieuw: 49 teksten in `nl.json` en `en.json`.
- Nieuw: `tests/h27-bediening.test.ts`, `tests/ui/modulair.spec.ts`; schermbeelden in `docs/0.8.5/png/studio/`.
- Aangepaste tests (G4): `tests/ui/hoofdmenu.spec.ts` (drie groepen: Dozen 13, Kasten en lades 7, Modulair 3) en `tests/ui/templatekeuze.spec.ts` (23 kaarten).
- Intern: de beeldproef van de matrix staat nu in `kern/instructie/proef.ts` (één bron voor de matrix en voor de controle tijdens het ontwerpen, stap J); de uitkomst is gelijk.

#### Stap J: controle tijdens het ontwerpen

- Nieuw: de statusbalk van de Studio toont bij een modulaire doos en bij de Magneetdoos "Handleiding: goed", het aantal fouten of "Handleiding: bezig". De controle (het beeldmodel en alle beeldcontroles) draait 400 ms na de laatste wijziging in een web worker; een klik kiest de cel van de volgende fout.
- Geen nieuwe bibliotheek (W7): de worker is die van de browser (`new Worker(new URL(…), { type: "module" })`, door Vite gebundeld).
- Nieuw: 11 teksten in `nl.json` en `en.json` (`box.status.handleiding…`).
- Nieuw: `tests/h27-controle.test.ts`; `tests/ui/modulair.spec.ts` meet de rekentijd in de worker (Naaidoos: 0,9 s). Schermbeeld `docs/0.8.5/png/studio/handleiding-oordeel.png`; de vijf schermbeelden van stap I zijn opnieuw gemaakt (de statusbalk heeft een vak erbij).
- Intern: `BEKEND_IN_BEKLEEDSTAP` staat nu in `kern/instructie/proef.ts` (één bron met de matrix); de uitkomst van de matrix is gelijk.

#### Stap K: zware matrix, blinde lezer, eigen controle van de PDF's

- Hersteld: de zware matrix van de modulaire doos (492 ontwerpen) gaf in de eerste loop 284 rode ontwerpen; nu 0. De oorzaken, elk met een test in `tests/h27-beelden.test.ts`:
  - "Het deksel past" had geen pijl (BC23): het beeld heeft nu een pijl die op het deksel eindigt.
  - Schotten aandrukken en lussen lijmen in een bak: de wand die ervoor staat is nu laag afgesneden in plaats van doorzichtig (BC2b).
  - De flap van een hoge steun stak door een lage steun (BC3x): de flap ligt nu 0,1 mm buiten het eind van de steun.
  - Een bak in een vak zonder steunen: het doel is nu de opening van het vak (streeplijn en nummer), niet de bodem.
  - Een bak die hoger is dan breed: het kruis van de bekleding ligt nu op het middelste paneel (BC16).
  - De zin van "bak past" was drie regels (BC22): `beeld.bakPast2` en `beeld.bakkenPassen2` zijn ingekort ("… mm speling, zonder klemmen.").
- Deze verbeteringen gelden alleen voor de ontwerpen van 0.8.5 (`herzien`: modulair en Magneetdoos). De 19 bestaande kaarten houden hun beelden; de referenties van stap A zijn gelijk (G1).
- Hersteld: een patroon (stippels, weefsel, arcering) in een loep werd voor het hele vlak getekend. Nu alleen binnen de loep. Een pagina van de Naaidoos ging van 72 MB naar 0,8 MB; het beeld is byte-gelijk.
- Hersteld: op het voorblad stond de kale sleutel "band.lus". Nieuwe tekst `band.lus` ("Lus (band, om de bak uit te tillen)" / "Loop (tape, to lift the tray out)"), met een test voor elke bandcode.
- Hersteld na de blinde lezer: het beeld van de tweede lus heeft het symbool "omdraaien" en de zin `beeld.lusLijmVolgende` is nu "Draai de bak om. Lijm de tweede lus net zo op de andere wand {wand}." De maat bij "steunen aandrukken" staat aan het eind van de steun dat de lezer ziet.
- Hersteld na STOP 2 (blinde lezer, punt 5 en 6; de gebruiker vroeg erom): in de beelden van "bak passen" heeft een steun die de bak niet draagt geen code meer (de lezer las "tot op de steunen" bij een bak op de bodem). De maat van de speling staat aan de zijde waar de camera in de spleet kijkt: nieuw veld `overkant` op een maat en `kiesZijde` in `kern/instructie/camera.ts`. Alleen het recept "bak passen" (modulair) gebruikt het; de 19 bestaande kaarten zijn gelijk. Twee tests in `tests/h27-beelden.test.ts`. De beelden, PNG's en PDF's van Drie niveaus en Rondom en schuifbak in `docs/0.8.5/` zijn opnieuw gemaakt.
- Nieuw: `tests/fixtures/0.8.5/nullijn-modulair.json` (492 ontwerpen: 0 fouten; bekend en apart geteld: BC2b 7764, BC3x 366 in bekleedstappen).
- Nieuw: `tests/h27-export-085.zwaar.test.ts` exporteert ook Magneetdoos, Drie niveaus en Rondom en schuifbak, en schrijft per ontwerp `zinnen.json` voor de blinde lezer.
- Nieuw: `scripts/contact-085.cjs` (contactbladen van 2 × 2 pagina's) en `scripts/blind-085.cjs` (beelden zonder zin voor de blinde lezer).
- Nieuw in `docs/0.8.5/`: `pdf/` (7 handleidingen), `png/` (alle pagina's), `contact/` (contactbladen), `blind/` (de beelden van de blinde lezer) en `blinde-lezer.md` (het verslag).
- Geen nieuwe bibliotheek (W7): de scripts gebruiken Playwright, dat er al was.

#### Stap L: opruimen, referenties, versie

- Nieuw: vijf referenties van 0.8.5 in `tests/referenties/` (zie hieronder); `kaarten085()` in `tests/helpers/kaarten-08.ts`.
- Versie 0.8.5; de versietest `tests/start/s0-bound.test.ts` (B15) verwacht 0.8.5.
- Na het samenvoegen (CI rood op `main`): de grens van MU11 (rekentijd in de worker onder 2 s op de Naaidoos) staat nu in `tests/ui/modulair-snelheid.spec.ts`. Die test draait in het project "snelheid": alleen, na de andere UI-tests, op CI × 3 zoals elke meting in de browser (`tests/helpers/snelheid.ts`). In de volle loop mat de test de drukte van de andere tests mee (2058 ms lokaal, 2330 ms op CI; alleen 892 ms). De grens van 2 s is gelijk; `tests/ui/modulair.spec.ts` houdt de rest van MU11.
- `docs/changelog/0.8.5-modulair.md` is deze sectie geworden (SP3).

### Referenties die veranderd zijn (W4)

Geen van de 21 bestaande (19 kaarten en 2 fixtures van 0.8): zij zijn gelijk aan stap A (G1).

Nieuw in stap L, na het akkoord bij STOP 2 (3.5, MM12): `tests/referenties/magneetdoos.json`, `modulair-leeg.json`, `modulair-naaidoos.json`, `modulair-schrijfdoos.json` en `modulair-bakInBak.json` (alleen test). `tests/referenties.test.ts` en `tests/referenties.zwaar.test.ts` vergelijken nu 26 ontwerpen.

### Nieuwe bibliotheken (SP5)

Geen.

## 0.8.4 – 5 december 2026 – plan 0.8.4

Bouwplan 0.8.4: UI-vernieuwing van de Boxbuilder 3D Suite (stappen A t/m K, branch `0.8.4-ui-boxbuilder`). Boxbuilder krijgt de opbouw van StabApp Studio: een hoofdmenu (Templates met kaarten in WebGL, Ontwerpen, Papier), een Studio met rij 1, werkbalk, zwevend gereedschap, vensters en statusbalk, het venster Eigenschappen met begrippen in plaats van letters, Ongedaan maken, materiaalprofielen, maten op het model (tonen en typen) en een scherm Export met voorbeeld. De gedeelde onderdelen staan in `src/gedeeld/ui/raam/`; StabApp werkt gelijk. De rekenregels van de kern zijn gelijk, behalve X1, EX3, de materiaalprofielen, TK9 en TK12. Geen nieuwe bibliotheken (W7). Elke functie van 0.8.3 staat in `docs/ui-boxbuilder/inventaris.md`, met zijn nieuwe plaats en zijn test.

### Stap A: gedeelde onderdelen (GD1–GD6)

- **Verplaatst** (GD1, `git mv`, inhoud gelijk): `src/stab/ui/raam/` → `src/gedeeld/ui/raam/`: Dialoog, Dropdown, Icoon, Knop, Menubalk, Toast, Tooltip, Zwevend, `iconen.ts`, `menu.ts`. Enige wijziging in deze bestanden: Dropdown importeert `plaats` nu als `../plaats`.
- **Nieuw, gedeelde basis** (GD1): `src/gedeeld/ui/raam/Statusbalk.svelte` (de balk van 24 px met vakken; de vakken komen van de module) en `src/gedeeld/ui/raam/Optiezone.svelte` (de zone in de werkbalk, `data-optiezone`; de inhoud komt van de module). De Studio van StabApp gebruikt beide; de stijlregels zijn dezelfde als ervoor (`.statusbalk button` in de Studio heet nu `:global(.statusbalk) button`, zelfde werking).
- **Keuze (SP6):** de statusbalken van de Bibliotheek en Export van StabApp houden hun eigen opmaak. Ze verschillen een beetje van die van de Studio (Bibliotheek zonder `tabular-nums` en met `min-width: 0` per vak; Export met eigen knoppen). Overzetten zou het beeld van StabApp veranderen (G3).
- **StabApp** (GD2): alle imports wijzen naar `src/gedeeld/ui/raam/`. Geen andere wijziging.
- **Thema** (GD3, GD4): `src/gedeeld/thema.css` was al het enige thema met Libron; niets veranderd. De roze kleur van de scharnieren (`#d6336c`, Boxbuilder) gaat in stap E naar `--vermiljoen`.
- **Tests:** nieuw `tests/gedeeld/raam.test.ts` (GD1, GD2, GD3 voor de gedeelde onderdelen, GD5). `npm test`, `npm run check` en de Playwright-tests van StabApp (`stab*`, `start`, `wikkel*`) groen.

### Stap B: inventaris (11.1)

- **Nieuw:** `docs/ui-boxbuilder/inventaris.md`: 215 regels met de plaats nu en nieuw van elke functie, en de test per regel (T4). Plaatsen die het plan niet noemt, zijn gemarkeerd (⚑).
- **Tests:** nieuw `tests/ui-boxbuilder/inventaris.test.ts` (vorm van de regels, alle onderdelen en `data-testid`'s van `src/boxbuilder/ui/`, alle sneltoetsen van BB-B11 en GD6).

### Stap C: kern (TK8, TK9 met DW4, TK11, TK12, X1)

- **TK8, TK11:** nieuw `kaartStand(r, t, tafel?)` in `src/boxbuilder/kern/stand.ts`: de stand van de templatekaart. Elk scharnier gaat zo ver open als `tafelHoeken` toelaat, in de volgorde van de kern (`scharnierHoeken(…, open)[id] / hoek × tafelHoeken[id]`). Vleugelkubus: 0,5 van 180° (de vleugels plat op de tafel, BB-B18); Kubus – diagonale klep: 0,8 van 120°; chitsu: eerst de buitenste klep. De kaart gebruikt dit vanaf stap D.
- **TK9:** het losse deksel (Doosje met kraag; ook O1 en de veelhoekbak als die een los deksel hebben) beweegt in drie fasen: recht omhoog (`optil` in `dekselMaten`), opzij met een halve slag, omlaag naast de bak. Nieuw `dekselPlaats`; `dekselMatrix` gebruikt het. De eindstand is gelijk (het voorblad verandert niet).
- **DW4:** `zetDekselGroep` (`src/boxbuilder/drie-d/boom.ts`) neemt plaats en hoek uit `dekselPlaats` van de kern; de 3D-weergave en de kern bewegen het deksel dus gelijk (test OS1). Nog te doen in stap E: de schuif "Open en dicht" volgt `standBij` (nu heeft de 3D-weergave een schuif per lade).
- **TK12:** `standBij`: ook een lade `deksel` met scharnieren (bakkentoren D5) gaat eerst helemaal omhoog (t 0–0,5), dan draait de toren open (t 0,5–1). Eindstand gelijk. Gevolg: de tussenstanden van D5 (3D-schuif, handleiding) zijn anders; dat is de bedoeling.
- **X1:** `src/boxbuilder/teken/tegel.ts`: de titel van het tegeloverzicht van de print 1:1 had `font-size="3" font-size="5"`. Keuze (G1): de tweede is weg, de eerste (3) bleef altijd gelden. Met 5 past de titel niet op de pagina (test T11 "geen tekst buiten de pagina").
- **Tests:** nieuw `tests/tk-084-standen.test.ts` (TK10 c, d, e, f), `tests/x1-geldige-xml.test.ts` (snel) en `tests/x1-geldige-xml.zwaar.test.ts` (alle 19 templatekaarten met print 1:1), hulp `tests/helpers/xml.ts`.

### Stap D: raamwerk, hoofdmenu, templatekaart in WebGL

- **Nieuw `src/boxbuilder/ui/BoxApp.svelte`** (hoofdstuk 3, RM1): rij 1 (de gedeelde Menubalk) met de schermkeuze **Hoofdmenu · Studio · Export** en de sneltoetsen Ctrl+S, Ctrl+O, Ctrl+N, Ctrl+E, Ctrl+H (GD6). Bound start Boxbuilder nu met `BoxApp` in plaats van `App`.
- **HM1:** Boxbuilder opent in het hoofdmenu. Een dubbelgeklikt `.boxbuilder`-bestand en "Maak een doos voor dit boek" openen direct in de Studio.
- **Studio in stap D:** het oude scherm (`App.svelte`) onder rij 1, met zijn eigen kop; stap E vervangt het. "Nieuw" in de oude kop gaat naar Hoofdmenu › Templates (vervangt het venster Templatekeuze, HM2). Rij 1 van de Studio heeft voorlopig Bestand (Nieuw, Openen, Opslaan, PDF, Naar het hoofdmenu, Terug), Beeld (Taal) en Help; de volledige menu's van RM2 komen in stap E.
- **Export in stap D:** de tab Export opent het oude exportvenster in de Studio; het scherm Export komt in stap I.
- **Hoofdmenu** (`hoofdmenu/Hoofdmenu.svelte`, HM1–HM6, RM3, RM4): drie tabs van 72 px (Templates, Ontwerpen, Papier), werkbalk per tab met rechts de primaire knop, statusbalk (hulptekst, aantal, map), menu's Bestand · Bewerken · Beeld · Help; Beeld › Taal (RM4).
- **Templates** (`TemplatesTab.svelte`, HM2, BB-B7, BB-B8): groepen Dozen (12) en Kasten en lades (7) met kop en aantal (`groepen.ts`); kaarten van minstens 214 px, tekening 150 px, alleen de naam. Klik kiest, dubbelklik of Enter opent; zoeken en een filter op groep.
- **Ontwerpen** (`OntwerpenTab.svelte`, `ontwerpen.svelte.ts`, HM3). Keuze (SP6, open punt 2 van de inventaris): Bound had geen opslag van eigen ontwerpen. Nieuw: een lijst (in de opslag van de app) van de ontwerpen die je maakt, opent of bewaart, met hun tekst; bij het verlaten van de Studio wordt het ontwerp in de lijst bijgewerkt. Kaart: miniatuur met de kleuren van het eigen papier (TK7), naam, "template · buitenmaat · bewerkt". Werkbalk: Nieuw, Importeren, Openen, Dupliceren, Hernoemen, Uit de lijst halen, Tonen in map, zoeken, sorteren.
- **Papier** (HM4): de papierbibliotheek als tab (`Papierbibliotheek.svelte` met `ingebed`: geen venster, geen Sluiten; `data-testid="papiertab"`). Vanuit de Studio blijft het dezelfde inhoud als dialoog. "Op het palet" zet de gekozen papieren op het palet van het ontwerp in de Studio.
- **Templatekaart in WebGL** (hoofdstuk 9): `kaartmodel.ts` (rekenkant: standen uit `kaartStand`/`standVan`/`vlakkenVan` (TK5, TK8, TK11), minstens 33 standen (TK14), kaders groot en klein (TK1), fasen van de hover (TK3), beweegt (TK13), duur per stap (TK14)), `kaartrenderer.ts` (één gedeelde WebGL-renderer, beeld naar het 2D-canvas van de kaart, scherp op devicePixelRatio, licht van de 3D-weergave; TK2, TK4) en `hoofdmenu/Templatekaart.svelte`. `templatekaartFrames` en `templatekaartSvg` blijven (TK6); `teken/templatekaart.ts` exporteert nu zijn kleuren (`kleurVanGroep`, zelfde uitvoer).
- **Gedeeld:** `Menubalk` kreeg een optionele `schermNaam` (Boxbuilder: "Hoofdmenu"); StabApp gebruikt de oude namen (G3).
- **Bestanden:** `kiesEnLeesMetPad` in `bestanden.ts` (het pad voor Ontwerpen › Tonen in map).
- **Taal:** nieuwe sleutels `box.scherm.*`, `box.menu.*`, `hoofdmenu.*` (SP4).
- **Tests:** nieuw `tests/ui-boxbuilder/kaartrenderer.test.ts` (BB-B7, TK1, TK3, TK5, TK8, TK13, TK14) en `tests/ui/hoofdmenu.spec.ts` (HM1–HM4, RM1, RM3, RM4, TK10 a, b, g, TK3).
- **Tests aangepast (W4):** de Playwright-tests van Boxbuilder beginnen nu in het hoofdmenu. Nieuwe hulp `tests/ui/helpers/box.ts` (`naarStudio`: via de schermkeuze naar de Studio); een templatekaart opent met dubbelklik in plaats van klik. `tests/ui/templatekeuze.spec.ts`: de namen staan nu per groep (vergelijking zonder volgorde); de tests van de oude SVG-beelden (`data-frame`, `data-wissels`, schermafdrukken Z9) zijn weg, vervangen door TK10 en TK3 in `hoofdmenu.spec.ts`.
- **Herstel PB19–PB27** (open punt 4): in het venster papierbibliotheek bereikte Esc het venster niet als de focus nog op de knop stond die het opende ("Bewerken in bibliotheek"). Een modaal venster neemt Esc nu ook dan; na het sluiten van een deel gaat de focus terug naar het venster. De test was ook op een schone v0.8.3 rood; nu groen.
- **Venstertitel** (I3): `BoxApp` zet de titel per scherm ("Boxbuilder 3D Suite – Bound" in het hoofdmenu, "naam – Boxbuilder" in de Studio).

### Stap E: Studio (6.1–6.4, 6.8–6.11, RM2, DW1–DW4, GR1–GR5)

- **Nieuw `src/boxbuilder/ui/studio/Studio.svelte`** (het oude `App.svelte`, met `git mv`): rij 1 met de menu's van RM2 (Bestand, Bewerken, Beeld, Ontwerp met infoblok, Bekleden, Venster, Help) en rechts de vensterknoppen; daaronder de werkbalk van 36 px (6.2), het werkvlak en de statusbalk van 24 px (6.9). De oude kop van de Studio en de voorlopige menu's van stap D in `BoxApp` zijn weg.
- **Werkbalk** (6.2): Nieuw, Openen, Opslaan; Ongedaan maken en Opnieuw (grijs tot stap G); 3D · Uitslag · Vellen (F5, F6, F7); Passend (Ctrl+0), Bovenaanzicht (T), Maten tonen (grijs tot stap H), Scharnieren tonen (S), Open en dicht; de optiezone; rechts de primaire knop PDF (naar het scherm Export).
- **Gereedschap** (6.3, GR1–GR5): een zwevend venster met tien gereedschappen en hun sneltoetsen (V, B, I, E, R, P, D, W, Q, F; BB-B11). Meten is grijs; Deellijn alleen bij d2, d3 en de bakkentoren; Vakken alleen bij een ontwerp met vakken; Sluiting alleen bij een sluiting. Vrij boetseren is een modus (GR5): label bij de titel, eigen gereedschap (Kiezen, Nieuw deel, Deel verwijderen, Vrij boetseren), Doorvoeren in de optiezone. Nieuw `studio/vrij.ts` (`legWijziging`, `nieuwDeel`, `verwijderDeel`); `Vrijpaneel.svelte` gebruikt het.
- **Vensters** (6.8): Gereedschap, Eigenschappen (rechts, 304 px), Palet, Stuklijst, Bekleding (rechts), Meldingen en Open en dicht; open of dicht wordt bewaard (`bound.boxbuilder.vensters`), plaats en grootte per venster (Zwevend). Eigenschappen bevat nog de oude panelen (stap F).
- **Open en dicht** (DW4): schuif Alles (volgt `standBij`, dus eerst het deksel af bij D5), Open – dicht, een schuif per lade en het deksel, en een knop die dicht → open → dicht afspeelt.
- **3D-weergave** (DW1–DW3): geen knoppen en schuiven meer op het canvas; het canvas schuift niet als vensters open of dicht gaan (T6). Kiezen: een klik kleurt het deel in vermiljoen (DW2, `zetGekozen`). `passend()` en `zetVrijeRuimte()` in `drie-d/weergave.ts`; `zetDeksel` neemt nu ook een getal.
- **Pipet** (I): een klik op een vlak maakt zijn papier actief en zet het penseel aan.
- **Kleur scharnieren:** van `#d6336c` naar `--vermiljoen` (`#e34234`), in 3D en in de legenda (GD4).
- **Fouten** gaan naar een Toast (waarschuwing of fout) in plaats van het oude foutblok.
- **Globale stijl** in `BoxApp`: geen marge op `body`, het venster vult de hoogte.
- **Taal:** nieuwe sleutels `box.menu.*`, `box.studio.*`, `box.gr.*`, `box.hulp.*`, `box.venster.*`, `box.info.*`, `box.status.*`, `box.melding.nietBekleed` (SP4).
- **Tests:** nieuw `tests/ui/studio.spec.ts` (12: 6.1, 6.2, 6.3, 6.9, 6.10, RM2, GR2, GR5, BB-B10, BB-B11, T6, DW2, DW3, DW4).
- **Tests aangepast (W4):** hulp `tests/ui/helpers/box.ts` kreeg `naarHoofdmenu`, `inStudio`, `nieuwOntwerp`, `toonVenster`, `zorgVoorVenster`, `openDicht`. In de oude specs: "Nieuw" in de kop → Hoofdmenu › Templates; "PDF…" → de werkbalkknop PDF; "Opslaan…" → "Opslaan (Ctrl+S)"; de tabs 3D/Uitslag/Vellen → de werkbalk; de schuif Open – dicht en Deksel open → het venster Open en dicht; Stuklijst en Bekleding → hun venster; taal via Beeld › Taal; scharnieren: knop "Scharnieren tonen (S)", kleur `#e34234`, grijs bij O1 (was verborgen).
- **Schermafdrukken bijgewerkt (W4):** `docs/0.6/z4-clamshell-met-lade-3d-open.png`, `docs/0.6/z8-paneel-grijsbord.png`, `docs/0.8.2/pr10-scan-op-kast.png` (de nieuwe Studio).
- **Inventaris:** de 69 regels "nieuw E" hebben hun test; regels die tot stap F in het oude paneel staan, zijn gemarkeerd; open punten 5–7 erbij.

### Stap F: Eigenschappen en begrippen (6.5, 6.6, met 6.4)

- **Nieuw `src/boxbuilder/ui/begrippen.ts`** (BG6): voor elke parameter van de 19 templates (invoer, extra, afgeleid, schakelaars, keuzes, instellingen, de nagemeten maten van de kraagdoos) de groep (BG2), de plaats binnen / buiten / inhoud (BG3), het begrip met icoon (BG4, BG5) of "intern". Kasten en lades (O3, O4, O5, D2, D6, bakkentorens): breedte × diepte × hoogte; dozen: lengte × breedte × hoogte; het icoon volgt de richting. D2 `Mx`, `Mz`, `Mh` = Mantel · buiten (BG7).
- **Nieuw `studio/Eigenschappen.svelte`** (EV1–EV8): bovenaan Eenvoudig / Alles (standaard Eenvoudig, onthouden) met het aantal velden; groepen die je inklapt (onthouden), met icoon, naam, plaats en samenvatting. Eenvoudig = de invoer, de keuzes en de schakelaars; Alles = ook de afgeleide maten (`slot`: klik = zelf invullen, nog een klik = weer berekend), de berekende maten (D2: kast en mantel buiten) en de groep Materiaal (dikte grijsbord, dikte linnen, speling kraag, omslag, flap, binnenbodem). Een veld met een andere plaats dan de groep krijgt een eigen groep (Kast · binnen en Kast · buiten). Een klik op een deel in 3D opent zijn groep en licht de kop op (EV4).
- **Vervangt** het Templatepaneel en het Parameterpaneel in de Studio (de bestanden gaan weg in stap K). De rekenkant is dezelfde (zelfde parameters, zelfde bron en status). De groep Nagemeten van de kraagdoos is weg: de meetlat bij lengte en breedte na bekleden, de kraag buiten en de uitsteek opent "gemeten [ ] mm" (EV7); een nagemeten maat heeft een stip.
- **Bijzondere panelen** als groep in Eigenschappen: Bakken (bakkentoren), Deellijn, Sluiting, Onderdelen, Lade, Vakken. Hun velden hebben nu ook het begrip (BG1): woord, icoon, oude naam en letter in de tooltip.
- **`Getalveld`** (EV5, EV6): icoon (20 px), woord, getal met eenheid in het veld, rechts `slot` of `ruler`; ↑↓ = 1 mm, Shift = 10, Alt = 0,1; muiswiel met focus; een som mag (`120+2*3`, nieuw `som.ts`, zonder `eval`); fout = rand en icoon in vermiljoen, de reden in de tooltip. Ook in de panelen Papier en Vrij boetseren.
- **Optiezone** (6.4): Sluiting (symmetrie, automatisch), Vakken (nieuw `studio/Vakkenopties.svelte`: rij erbij en weg, vakken ± van rij 1, draai, gelijk, methode, fout-icoon), Deellijn (links / rechts bij D3, achter / voor bij de bakkentoren). Het gereedschap Sluiting, Deellijn of Vakken opent ook zijn groep in Eigenschappen; Vakken kiest het eerste segment als er geen gekozen is.
- **Taal:** nieuwe sleutels `bb.begrip.*`, `bb.groep.*`, `bb.plaats.*` (BG8), `bb.niveau`, `bb.eenvoudig`, `bb.alles`, `bb.velden`, `bb.slot.*`, `bb.meet`, `bb.gemeten`, `bb.nagemeten`, `veld.fout.*`, `box.studio.optiesSluiting`, `box.studio.optiesVakken` (SP4).
- **Tests:** nieuw `tests/ui-boxbuilder/begrippen.test.ts` (28: BG9 voor de 19 kaarten, BG1, BG4, BG5, BG7, BG8, EV4, EV6) en `tests/ui/eigenschappen.spec.ts` (11: EV2–EV8, BG4, BG7, BG9 op het scherm, 6.4).
- **Tests aangepast (W4):** een veld heet nu met zijn begrip; de tests zoeken het op id: `bakafstand` (`#bt-vo`, `#bt-vb`), `stab` N6 (`#W`, `#H`, `#T`). `deksels` 8.3: `hd` staat onder Alles. `aantal-velden`: het aantal lades staat in de groep Lades (de bakkentoren houdt "Aantal"). `rooktest` deellijn X6: de tekening op naam (de velden hebben nu ook een svg). `schermafdrukken-061`: de schakelaar "Hele bovenkant als klep" via `data-keuze`.
- **Schermafdrukken bijgewerkt (W4):** `docs/0.6/z4-clamshell-met-lade-3d-open.png`, `docs/0.8.2/pr10-scan-op-kast.png` (het venster Eigenschappen).

### Stap G: Ongedaan maken (6.12) en materiaalprofielen (8)

- **Nieuw `src/boxbuilder/ui/geschiedenis.ts`** (OM1–OM3): elke wijziging van het ontwerp maakt een stap; wijzigingen kort na elkaar (typen, slepen) zijn één stap na 400 ms rust; hoogstens 100 stappen. Ctrl+Z, Ctrl+Y en Ctrl+Shift+Z, de werkbalk en het menu Bewerken; de tooltip en het menu noemen de handeling ("Ongedaan maken: breedte 170", met het begrip van 6.6). Openen en Nieuw wissen de geschiedenis. In vrij boetseren zijn Ongedaan maken en Opnieuw grijs (eigen log); het resultaat is daarna één stap. PB25b (Ctrl+Z na Loskoppelen) gaat voor. Gewone TypeScript in plaats van `geschiedenis.svelte.ts`, zodat de unit-test hem zonder Svelte draait.
- **Nieuw `src/boxbuilder/kern/materiaalprofiel.ts`** (MP1, MP3, MP5): profiel = naam + `t`, `l`, `sk`, `o`, `f`, binnenbodem; `standaardProfiel`, `pasProfielToe`, `profielUit`, `profielStatus` (gekozen, gewijzigd, eigen waarden). De rekenregels lezen nog steeds alleen de instellingen.
- **Bestand** (G2, MP3): nieuw optioneel veld `materiaalprofiel` (de naam) in `Ontwerp` en in het schema van `bestand.ts`. Een oud bestand zonder het veld opent; Materiaal toont dan "eigen waarden".
- **Nieuw `src/boxbuilder/ui/materiaalprofielen.svelte.ts`** (MP2, MP7): de profielen in localStorage (`bound.boxbuilder.materiaalprofielen`), zoals de eigen grijsbordformaten; bij de eerste start één profiel "Standaard". Een nieuw ontwerp (ook het eerste Doosje met kraag) krijgt het standaardprofiel.
- **Eigenschappen › Materiaal** (EV8, MP4, MP5): bovenaan de keuze van het profiel, ook onder Eenvoudig; kiezen zet de zes waarden in één stap. Een afwijkende waarde: `•` naast de naam, met de knoppen "Profiel bijwerken" en "Als nieuw profiel bewaren" (naam "Standaard 2" enz.; hernoemen in het beheer). De samenvatting van de groep is de naam van het profiel.
- **Nieuw `studio/Materiaalprofielen.svelte`** (MP6): Bekleden › Materiaalprofielen…: lijst met naam (hernoemen), de zes waarden, Dupliceren, Verwijderen (het laatste profiel blijft), Standaard voor nieuwe ontwerpen, Nieuw. Een hernoemd profiel blijft gekozen in het open ontwerp.
- **Taal:** nieuwe sleutels `bb.profiel*`, `box.handeling.*` (SP4).
- **Tests:** nieuw `tests/ui-boxbuilder/geschiedenis.test.ts` (7: OM1–OM3, de naam van de handeling), `tests/materiaalprofiel.test.ts` (9: MP1, MP2, MP3, MP5, MP8) en `tests/ui/geschiedenis.spec.ts` (5: T5 tot en met Ongedaan maken, OM1–OM3, MP4–MP7). Geen bestaande test aangepast.
- **Schermafdrukken bijgewerkt (W4):** `docs/0.6/z4-clamshell-met-lade-3d-open.png`, `docs/0.8.2/pr10-scan-op-kast.png` (de groep Materiaal met het profiel).

### Stap H: Maat op het model, stap 1 (6.7, MO1–MO3, MO5, MO6)

- **Nieuw `src/boxbuilder/kern/maatlijnen.ts`** (MO1): `maatlijnen(ontwerp, resultaat)` geeft per zichtbare parameter een maatlijn `{ van, naar }` in wereldcoördinaten (dicht model), of een punt bij Punt en Aantal (deellijn, hoek, aantal lades of bakken). Per template een eigen functie uit de blokken en maten van `bereken`, zonder DOM. Een lijn op een deel dat beweegt (deksel, kap, lade) noemt dat blok (`volgt`).
- **Weergave** (MO2, MO5): `naarScherm` zet punten om naar het scherm en volgt daarbij het blok (deksel open, lade uit, klep); een verborgen deel (bovenaanzicht) geeft geen lijn. `onTeken` meldt elk nieuw beeld (camera, zoom, open en dicht).
- **Nieuw `ui/Maatlaag.svelte`** (MO2, MO3): een SVG-laag over het canvas, boven het model (geen diepte-test), met pijlpunten en een label met het getal. Het actieve veld in vermiljoen, de andere in inkt.
- **Studio:** muis op een veld of focus in een veld van Eigenschappen licht zijn maat op (MO2; de muis gaat voor de focus). **Maten tonen** in de werkbalk, Beeld › Maten tonen en de toets M (MO3): de maten van de velden van Eenvoudig. Grijs buiten 3D en tijdens vrij boetseren. Eigenschappen geeft de velden van Eenvoudig door (`bind:eenvoudig`).
- **Inventaris:** I201 en I209 bijgewerkt.
- **Tests:** nieuw `tests/maatlijnen.test.ts` (22: **MO6** voor alle 19 kaarten, plus MO1: elk zichtbaar veld heeft een maat, punt of lijn, de maat volgt de invoer en het deksel) en `tests/ui/maatlijnen.spec.ts` (5: MO2, MO3 twee keer, MO5 camera en zoom, MO5 open en dicht). Geen bestaande test aangepast.
- **Schermafdrukken bijgewerkt (W4):** `docs/0.6/z4-clamshell-met-lade-3d-open.png`, `docs/0.8.2/pr10-scan-op-kast.png` (opnieuw gemaakt door de Playwright-run; geen zichtbaar verschil bedoeld).

### Stap I: Export (hoofdstuk 7, EX1–EX7)

- **Kern** (`pdf/handleiding.ts`, EX3, EX4): `Exportkeuze` kreeg drie optionele velden: `handleiding` (voorblad, snijoverzicht, uitleg tekeningen, of `false`), `papiersoorten` (aftekenen per soort, ook `grijsbord`) en `printsoorten` (print 1:1 per soort). Zonder die velden is de PDF gelijk aan 0.8.3. Nieuw `handleidingDelen` / `handleidingLui`: de pagina's als lijst met titel en deel (handleiding, grijsbord, papier, print); elke pagina wordt pas getekend als je hem bekijkt (`maak()`), zodat het voorbeeld snel is. `maakTemplateHandleiding` gebruikt dezelfde lijst.
- **Nieuw `ui/export/ExportScherm.svelte`** (EX1–EX7): het scherm Export onder rij 1. Links de lijst (Handleiding, Grijsbord, Papier, Print 1:1, Uitslagen) met een schakelaar per regel en de keuzes eronder als chips (alleen als de regel aan staat); midden een groot voorbeeld van één pagina met bladeren (pijlen, ← →; een klik op een regel springt naar zijn eerste pagina); werkbalk met map kiezen en openen, EN/NL voor de PDF, het paneel Grijsbord, papier voor de print, de chip Meldingen en de split-knop Exporteren ▾ (PDF, Alles in één map, Afdrukken…); statusbalk met delen, map en laatste export. Keuzes onthouden in `bound.boxbuilder.export`, het papier voor de print in `bound.boxbuilder.printpapier`. Sneltoetsen Ctrl+E, Ctrl+Shift+E, Ctrl+P, Ctrl+Shift+O.
- **Exporteren schrijft in de map** (zoals StabApp): `Documenten\Bound\Boxbuilder\<naam>` of een gekozen map; in de browser een download. Daarna de melding Map openen naast Exporteren (plan 0.8.2) en de vraag bij een open log van vrij boetseren (EX6). Een open uitklappaneel gaat dicht met Esc of een klik ernaast.
- **Studio:** het oude exportvenster, de PDF-functie en de vraag van vrij boetseren zijn weg uit `Studio.svelte`; de werkbalkknop PDF opent het scherm Export (`BoxApp.svelte`).
- **Nieuw `ui/uitslagnamen.ts`:** de namen van lagen en uitslagen, gedeeld door de weergave Uitslag en Export.
- **StabApp:** `AfdrukVenster.svelte` kreeg een optionele prop `sleutel` (de plaats van het onthouden papier); de standaard is de oude sleutel, StabApp werkt gelijk.
- **Taal:** nieuwe sleutels `box.e.*` en `box.menu.instellingen` (SP4).
- **Tests:** nieuw `tests/exportkeuze.test.ts` (6: EX3, EX4 en gelijk aan 0.8.3 zonder keuzes) en `tests/ui/export.spec.ts` (8: **T5**, EX1, EX2 twee keer, EX4, EX5 twee keer, EX6, EX7).
- **Tests aangepast (W4):** `tests/ui/exportmelding.spec.ts`: de export gaat nu via het scherm Export en schrijft in de map; de nagebootste Tauri geeft de documentenmap; de melding staat naast Exporteren. EM6 (annuleren) is nu: Map kiezen annuleren laat de map staan en schrijft niets, want er is geen opslaandialoog meer. `tests/ui/analyse-081-export.spec.ts` (alleen met `ANALYSE081=1`): Exporteren in plaats van de dialoog PDF maken.
- **Inventaris:** I11, I12, I14–I17, I133, I143 en I213 bijgewerkt.

### Stap J: Maat op het model, stap 2 (6.7, MO4)

- **Nieuw `ui/Maatinvoer.svelte`** (MO4): een dubbelklik op een maatlabel opent een klein getalveld op die plaats (vermiljoen rand). Enter zet de waarde (via het veld van Eigenschappen, dus één stap Ongedaan maken met de naam van de handeling); Esc of een klik ernaast stopt zonder wijziging. Een fout houdt het veld open, met de reden in de tooltip. De maat blijft actief (vermiljoen) zolang je typt.
- **Nieuw `ui/getalregels.ts` en `ui/getalfout.ts`** (EV6, MO4): de regels van een getalveld (som, stap 1 / Shift 10 / Alt 0,1, grenzen, hele getallen, de reden van een fout) op één plaats. `Getalveld.svelte` gebruikt ze nu ook; het gedrag van Eigenschappen is gelijk.
- **Maatlaag:** een label met een veld vangt de muis (tekstcursor, dubbelklik); de rest van de laag blijft doorzichtig voor de muis. **Weergave3D** geeft `maatBewerkbaar`, `onmaat` en een `bovenop`-snippet door. **Eigenschappen** geeft `veldVan` door (het veld bij een maat, met dezelfde regels als het Getalveld).
- **Tests:** nieuw `tests/ui-boxbuilder/getalregels.test.ts` (7: EV6 en MO4: controle, lezen, stap) en `tests/ui/maatinvoer.spec.ts` (4: MO4 op D2: plaats, Enter, Ongedaan maken, Esc, klik ernaast, som, pijltjes, fout met reden, aantal). Geen bestaande test aangepast.
- **Inventaris:** I210 en de handmatige controle bij I210 bijgewerkt; open punt over de keuzes van MO4 erbij.
- **Schermafdruk bijgewerkt (W4):** `docs/0.8.2/pr10-scan-op-kast.png` (opnieuw gemaakt door de Playwright-run; geen zichtbaar verschil bedoeld).

### Stap K: opruimen, versie 0.8.4

- **Weg** (niet meer gebruikt): `ui/Templatepaneel.svelte` en `ui/Parameterpaneel.svelte` (vervangen door Eigenschappen, stap F) en `ui/Templatekeuze.svelte` (vervangen door Hoofdmenu › Templates, stap D). De inventaris noemt ze nog in de kolom *Nu*.
- **Weg:** de hulptests `tests/tmp-bc11`, `tmp-bc15`, `tmp-diag`, `tmp-diep` (`.zwaar.test.ts`, uit plan 0.8). Ze schreven naar `/tmp/claude-0/…` en faalden op elke pc behalve die van plan 0.8; de CI draaide ze niet (open punt 5).
- **Taal** (SP4): 13 sleutels weg die alleen het oude exportvenster, de oude templatekeuze en de oude panelen gebruikten: `export.maak`, `export.titel`, `export.uitleg`, `handleiding.bezig`, `keuze.annuleren`, `keuze.titel`, `keuze.uitleg`, `paneel.afgeleid`, `paneel.bak`, `paneel.kraagDeksel`, `paneel.maten`, `paneel.nagemeten`, `paneel.nagemetenUitleg`. De sleutels `param.*` en `keuze.<naam>` blijven (ze worden met de naam van een parameter opgebouwd).
- **T7, kleuren** (KL5): de oude panelen (Bakkentoren, Deellijn, Vakken, Papier, Papierbibliotheek, Toewijzing, Stuklijst, Palet, Ware grootte, Vrij boetseren en andere) hadden nog vaste kleuren. Nu alleen de tokens van `src/gedeeld/thema.css`: grijze tekst `--inkt-70` / `--inkt-55`, randen `--rand` / `--inkt-30`, vlakken `--papier` / `--hover` / `--werkvlak` / `--balk`, goed `--inkt`, waarschuwing en fout `--vermiljoen` op `--verm-zacht`, schaduw `--schaduw`, overlays een mengsel met `--inkt` of `--papier`. In de tekening van de deellijn is de lijn vermiljoen (was blauw). Het palet heeft geen groen en oranje; "goed" is daarom inkt, "waarschuwing" vermiljoen (SP6). De kleuren van het 3D-materiaal (oplichten, pennen, standaardlinnen) staan nu in `drie-d/kleuren.ts` (three.js leest geen CSS-variabelen); waarden gelijk.
- **Versie 0.8.4** (SP3): `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock`. Deze tekst staat als sectie 0.8.4 in `CHANGELOG.md`.
- **Tests:** nieuw `tests/ui-boxbuilder/kleuren.test.ts` (**T7**). **Aangepast (W4):** `tests/start/s0-bound.test.ts` (B15: versie 0.8.4).
- **Schermafdrukken bijgewerkt (W4):** `docs/0.6/z4-clamshell-met-lade-3d-open.png`, `docs/0.6/z8-paneel-grijsbord.png`, `docs/0.8.2/pr10-scan-op-kast.png` (de kleuren van de tokens).
- **Overig:** opmerking in `scripts/analyse-matrix.ts` wijst naar Eigenschappen in plaats van het Templatepaneel.

### Na controle door de gebruiker

- **Palet** (de vorm van de mockup, `bb.css` `.stalen`): het venster Palet toont een raster van stalen van 34 px in vier kolommen, daarna de stalen Papier toevoegen (icoon papier, met het menu nieuw papier / uit de bibliotheek) en Gum (icoon gum, toets 0), en de naam van het gekozen papier eronder. Een papier uit de bibliotheek toont de scan **op schaal 1:10** (1 mm = 96/25,4/10 px; op ware grootte was alleen 9 mm van het papier te zien, te weinig voor het patroon), uitgesneden uit het midden; een papier zonder scan toont zijn kleur. Het gekozen staal heeft een vermiljoen rand. De tooltip geeft de naam en de sneltoets. Het venster is 170 px breed (was 480).
- **Tooltips:** BoxApp zet de gedeelde `Tooltip` van StabApp neer; alle `title=` in `src/boxbuilder/ui/` (38) zijn `data-tip`, dus een tooltip in de stijl van de app bij hover en focus.
- **Geen systeemvensters na een handeling:** drie nieuwe gedeelde onderdelen in `src/gedeeld/ui/raam/`:
  - `Keuzelijst.svelte` vervangt de 15 `<select>`'s (Grijsbord, Papier, Papierbibliotheek, Eigenschappen, Materiaalprofiel, Vakken, Toewijzing): een knop met de keuze en ▾, de lijst in de stijl van de dropdowns, vinkje bij de huidige keuze, pijlen / Home / End / Enter / Esc, een klik ernaast sluit.
  - `Kleurkiezer.svelte` vervangt `<input type="color">` in het papierpaneel: 28 stalen en een veld voor `#rrggbb`.
  - `Voorstelveld.svelte` vervangt de `<datalist>` voor de categorie (nieuwe scan en Categorie wijzigen…): vrije tekst met een lijst van voorstellen van de app.
  - De vensters Openen, Opslaan en Map kiezen blijven die van Windows (SP6). StabApp is niet veranderd.
- **Startvenster:** de taalkeuze is ook een `Keuzelijst` (gedeelde `Taalkeuze.svelte`); test in `tests/ui/start.spec.ts`.
- **Papierbibliotheek:** de iconen zijn die van de app: bewerken = potlood (het potlood van het icoon Studio), verwijderen = de prullenbak, ware grootte = een dubbele pijl met gevulde punten zoals de andere pijlen; Scan toevoegen en Sluiten zijn icoonknoppen (nieuw icoon `scan-toevoegen`, van de gebruiker). De regel met de maat is kleiner (11 px).
- **Hoofdmenu:** de subkoppen onder de tabs zijn weg (bijv. "19 modellen · kies en begin"); alleen de kop. Taalsleutels `hoofdmenu.templatesSub`, `ontwerpenSub`, `papierSub` weg.
- **Iconen:** `iconen.ts` haalt de C2PA-gegevens (`<metadata>`) uit de SVG's; die tekst stond in de naam van elk element met een icoon (open punt 10). Nieuwe iconen in `img/icons/ui/`: `potlood`, `vergroten`, `scan-toevoegen`.
- **Tests:** nieuw `tests/ui-boxbuilder/systeemvensters.test.ts` (6: geen `title=`, `<select>`, `<datalist>`, `type="color"`, `alert`/`confirm`/`prompt` in de Boxbuilder-UI; de Tooltip in BoxApp), `tests/ui/keuzelijsten.spec.ts` (3: keuzelijst, kleurkiezer, voorstelveld), `tests/ui/tooltips.spec.ts` (2), een test voor de iconen in `tests/gedeeld/raam.test.ts` en in `tests/ui/papierbibliotheek.spec.ts`, en de schaal van het staal in PB13–PB18. Hulp `tests/ui/helpers/keuzelijst.ts` (`kiesUit`).
- **Tests aangepast (W4):** `geschiedenis`, `palet`, `papierbibliotheek`, `penseel-zijden`, `rooktest`, `schermafdrukken-05`, `schermafdrukken-061`: kiezen met `kiesUit` in plaats van `selectOption`, de waarde in `data-waarde` of de tekst op de knop; de knop heet "Papier toevoegen" (was "+ Papier toevoegen"). `eigenschappen` en `maatinvoer`: `data-tip` in plaats van `title`. `hoofdmenu` (HM1): alleen de koppen.
- **Schermafdrukken bijgewerkt (W4):** `docs/0.6/z8-paneel-grijsbord.png` (de keuzelijsten van de app), `docs/0.8.2/pr10-scan-op-kast.png` (het nieuwe palet).
- **Inventaris:** I96 en I100 bijgewerkt; I216 (keuzelijsten, kleurkiezer, voorstellen) en I217 (tooltips) erbij.

### Release: ruimere marge voor tijdtests op CI

- **Tests aangepast (W4), besluit van de gebruiker:** op CI is de grens van een tijdtest van de kern nu × 2,5 (was × 1,5; `tests/helpers/snelheid.ts`), en de tijdgrens van "S6: lotus, alle bestanden" volgt die factor (`grens(30_000)`, was vast 30 s). Lokaal blijven de grenzen van het plan (1 s). Aanleiding: de release-run van v0.8.4 faalde twee keer op een trage runner (stappenblad tot 1,67 × de grens, S6 41 s), terwijl dezelfde commit op `main` groen was en 0.8.3 en 0.8.4 lokaal even snel zijn.

## 0.8.3 – 4 december 2026 – plan 0.8.3

Plan 0.8.3: papierbibliotheek (bewerken, categorie, kleur, ware grootte) en samen plaatsen van schuine delen. Geen nieuwe bibliotheken (W7). Geen nieuwe `SCHEMAVERSIE`; `versie` van `bibliotheek.json` blijft 1. Alle nieuwe velden zijn optioneel: bestanden van 0.8.2 en ouder openen zonder melding met dezelfde maten.

- **A, de bibliotheek is de bron (PB19–PB27, H26.5, B7):** een papier uit de bibliotheek heeft in elk ontwerp de naam, kleur, soort en het eerste vel van de bibliotheek (`metBibliotheek`, PB23–PB25c). Wijkt een ontwerp af, dan past de app het aan bij het openen en meldt wat er veranderd is. In het papierpaneel zijn die velden alleen te lezen, met "Bewerken in bibliotheek" en "Loskoppelen" (Ctrl+Z maakt loskoppelen ongedaan). Op de kaarten zijn ✎ en 🗑 zichtbaar bij hover en focus, met de toetsen E, Del en Enter en een contextmenu.
- **B, categorie (PC1–PC12):** nieuw veld **`categorie`** in `bibliotheek.json`. Een keuzelijst met de bestaande categorieën, "Ordenen op" (onthouden), een filter, groepen met titel en aantal, en "Categorie wijzigen…" voor meer kaarten tegelijk (Ctrl-klik).
- **C, ordenen op kleur (PK1–PK9):** nieuw veld **`hoofdkleur`** in `bibliotheek.json`, berekend uit een werkbeeld van 64 × 64. Een oude bibliotheek krijgt het veld bij het laden. Er zijn elf kleurgroepen en een stip op elke kaart.
- **D, ware grootte (PW1–PW10):** ⤢ op een kaart en in het contextmenu toont het origineel (niet het werkbeeld). Toets 1 geeft 100 %, 0 geeft passend. Esc brengt je terug naar de bibliotheek met dezelfde selectie en focus.
- **E, samen plaatsen van schuine delen (SM1–SM27, H5.1):**
  - De codes uit het plan, SP1–SP27, waren bezet (SP = "Geen sluitpennen", 0.8.2). Daarom heten ze **SM1–SM27**.
  - Nieuwe kern: `kern/paren.ts` (paren maken, uitpakken) en `kern/samenplaatsen.ts` (koppeling met de indeling).
  - De indeling van grijsbord, papier en linnen probeert met en zonder paren en neemt de beste uitkomst.
  - Nieuw veld **`draai`** (0, 90, 180, 270) in de plaatsing. `gedraaid` blijft bestaan.
  - De aftekening heeft een gedeelde snee met `as: "schuin"`: één blauwe lijn, labels in de veelhoek, en de snijvolgorde in het controleblok.
  - Nieuw in het bestand: **`grijsbord.samenPlaatsen`** en **`Papiersoort.samenPlaatsen`**. Ontbreekt het veld, dan staat het aan; `false` geeft de indeling van 0.8.2. Een schakelaar zit in het paneel Grijsbord en per papiersoort.
  - **SM22:** een ontwerp van 0.8.2 opent met de schakelaar aan. De maten van de delen veranderen niet. Alleen de plaats op het vel kan veranderen, en het aantal vellen kan kleiner worden. Grijsbord bij standaardmaten: bakkentoren 13 → 11, D2 18 → 15, D3 6 → 5. Templates met alleen rechthoeken geven dezelfde indeling als 0.8.2.
  - **Afwijkingen van het plan:**
    - SM17: de sleutel heet `afteken.gedeeldeSchuin`, zoals de andere sleutels van de aftekening (het plan noemt `aftekening.gedeeldeSchuin`).
    - SM20: de snijvolgorde staat in het controleblok van de aftekentekening (app en handleiding). De stap "Karton snijden" kent de indeling niet en verwijst al naar die tekening.
    - SM25: D3 (diagonale kubus) en D6 (molenwiek) hebben geen schuine kartondelen. De test gebruikt bakkentoren, D2 en D3.
    - De controlelijst H20 (punt 2, "A4 alleen als nodig") telt een paar als één deel (SM5).
- **Tests:**
  - Nieuw: `tests/h5-samen-plaatsen.test.ts`.
  - SM25 en SM27 in `tests/h24-grijsbord.test.ts`; PB/PC/PK in `tests/h26-papierbibliotheek.test.ts`.
  - UI: `papierbibliotheek.spec.ts` (PB27, PC12, PK9, PW10) en `samen-plaatsen.spec.ts`.
- **Niet in 0.8.3 (F4):** samen plaatsen van concave veelhoeken; spiegelen bij grijsbord; vrije hoeken voor een paar; een schaal in mm in "Ware grootte"; meer categorieën per papier; slepen naar een andere categorie.
- **Niet met de hand geproefd (F2):** `npm run tauri dev` en de proef met een scan van 600 dpi, A3, zijn niet gedaan. De bibliotheek en ware grootte zijn alleen in de browser (Playwright) getest.

## 0.8.2 – 4 december 2026 – plan 0.8.2

Volgens [het plan](docs/Bound%20–%20plan%200.8.2%20bakafstand,%20kabinet%20zonder%20sluitpennen,%20papierbibliotheek,%20exportmelding%20en%20templatekaarten.md). Geen nieuwe bibliotheken (W7): three, zod, @tauri-apps/plugin-fs en plugin-dialog waren er al. Geen nieuwe `SCHEMAVERSIE`: alle nieuwe velden zijn optioneel; bestanden van 0.8.1 en ouder openen zonder melding met dezelfde maten.

- **A, templatekaarten (TN1–TN3, H20.7):** onder een kaart in "Nieuw ontwerp" staat alleen de naam; de buitenmaat, het veld `buiten` en de sleutel `keuze.buiten` zijn weg. Schermafdrukken in `docs/0.6/` (z4, z9) zijn bijgewerkt.
- **B, melding "Map openen" na de PDF-export (EM1–EM7, H20.10):** `MapOpenen.svelte` en `plaats.ts` staan nu in `src/gedeeld/ui/` (StabApp Studio werkt als in 0.8.1). `kiesEnSchrijf` en `kiesEnSchrijfBinair` geven het pad terug (`null` bij annuleren, `""` in de browser). Na een geslaagde PDF-export staat de melding naast de knop "PDF…"; "Openen" roept `toon_in_verkenner` aan. De CSS-variabelen stonden al op `:root` in `src/gedeeld/thema.css`.
- **C, kabinet "Geen sluitpennen" (SP1–SP5, H13 en H11.6):** de code GS uit het plan is bezet (wikkel, `src/gedeeld/wikkel/binnen.ts`); gekozen is **SP**. Nieuw in het bestand: **`sluiting.aantal = 0`** (zod: `nonnegative`). `bouwSluiting` geeft dan geen sluiting; O4 zet geen veld `sluiting`; de andere maten blijven gelijk. `TemplateInfo.sluitingKeuze` (alleen O4) toont in het paneel Sluiting "Pen en lus" / "Geen sluitpennen".
- **D, bakkentoren: onderste en bovenste bak op hun plaats (BA1–BA11, H17.3):** met dak drie afstanden vo, v en vb. Nieuw in het bestand: **`meeOnder`, `meeBoven`, `vo`, `vb`** (parameters). Een nieuw ontwerp: beide schakelaars uit, vo = vb = 1 (B1, via `TemplateInfo.nieuw`); een bestand zonder deze velden: beide aan, zelfde maten als 0.8.1. De rest van de afronding volgt BA5. `afgeleid` krijgt `vo`, `vb`, `vTussen`. Geen andere code rekende de plaats van een bak zelf uit (BA10).
- **E, papierbibliotheek en papier in 3D (PB1–PB18, PR1–PR10, PO1–PO8, nieuw hoofdstuk H26):**
  - E1: bibliotheek in `Documenten\Bound\Boxbuilder\Papierbibliotheek\` (scan, werkbeeld, `bibliotheek.json` met zod); in de browser in localStorage. JPG/PNG/WebP (aan de eerste bytes), werkbeeld ≤ 4096 px als JPG 0,9, maat uit dpi (JFIF, PNG `pHYs`), waarschuwing bij een verhouding die > 2 % afwijkt, bewerken, verwijderen naar de prullenbak, dezelfde naam (Vervangen / Beide bewaren). Kern: `kern/papierbibliotheek.ts`; opslag: `ui/bibliotheekopslag.svelte.ts`; venster: `ui/Papierbibliotheek.svelte`.
  - E2: "+ Papier toevoegen" en "+ papiersoort" openen een menu (`ui/PapierMenu.svelte`): "Nieuw papier (kleur)" of "Uit de bibliotheek…". Nieuw in het bestand: **`Papiersoort.bibliotheek`**. Miniatuur in palet en papierpaneel.
  - E3: `kern/bekleding/papieruv.ts` (zonder three): ware maat, rechtop, doorlopend patroon rond het midden van het bekledingsvlak. `weergave.ts`: één textuur per bibliotheekpapier, UV's in de geometrie (een klep neemt het patroon mee), opruimen van ongebruikte texturen, de kleur zolang de scan laadt of ontbreekt. `kleurenInBeeld()` meldt de id van het papier; nieuw `uvVan()`.
  - E4: nieuw in het bestand: **`Bekledingslaag.draai`** (0, 90, 180, 270). Popup bij de muis (⟲, ⟳, Rechtop, hoek), R / Shift+R met het penseel, dezelfde knoppen in "Papier per vlak". Alleen 3D (PO6).
  - De vier delen E1–E4 staan in één commit: ze wijzigen dezelfde bestanden (App, Papierpaneel, kern).
- **Tests:** nieuw `tests/h13-geen-sluitpennen.test.ts`, `tests/h26-papierbibliotheek.test.ts`, BA11 in `tests/h17-bakkentoren.test.ts`; UI: `exportmelding.spec.ts`, `bakafstand.spec.ts`, `papierbibliotheek.spec.ts`, en TN/SP in `templatekeuze.spec.ts` en `sluiting.spec.ts`. `tests/h9-bestand.test.ts` leest het regeldocument nu ook met CRLF.
- **Niet in 0.8.2 (F4):** de scan in de PDF; een vrije hoek en verschuiven van het patroon; een doorlopend patroon om een hoek; "Geen sluitpennen" bij chitsu en bakkentoren; de melding "Map openen" na een SVG-export.
- **Niet met de hand geproefd (F2):** `npm run tauri dev` is niet gedraaid; de Tauri-functies (bestanden in Documenten, prullenbak, Verkenner) zijn alleen nagebootst getest.

## Stappenblad: platte draadstukken verdwijnen niet meer in de PDF

Volgens [de analyse](docs/Bound%20–%20analyse%20en%20plan%20stappenblad,%20platte%20draadstukken%20verdwijnen%20in%20de%20PDF.md). Geen nieuwe bibliotheken (W7).

- **Oorzaak:** `keten()` zette de nieuwe draden van een vakje als `<g id="oN">` in `<defs>`. Had zo'n groep breedte of hoogte 0 (bijv. de afhechtlijn 4 → 1 in het eindbeeld, of lijn 5–6 in stap 14–17 van tortoise 99), dan knipte svg2pdf de groep af op dat kader (de streekbreedte telt niet mee) en verdween de lijn. In het SVG stond de lijn wel goed; de eerdere update van het eindbeeld (`doneScene`) was correct.
- **Omvang:** 333 groepen met een plat kader in 10 referentiepatronen (o.a. dom-tower 55, running-fret 69, stars 78, lotus-blossom 68, tortoise 10).
- **Fix (P1–P3, `src/stab/teken/stappenblad.ts`):** een stuk met een plat kader (< 0,01 mm) gaat niet in `<defs>` maar direct in de pagina als `<g transform="translate(dx dy)">`, in dezelfde volgorde van tekenen. Dezelfde bescherming in `blok()`.
- **Tests:** `s6-stappenblad-keten` (geen plat kader in `<defs>`; het uitrollen kent de translate-groep) en `s3-pdf.zwaar` (geen `/BBox` met breedte of hoogte 0). Geen snapshot gewijzigd.
- V1 (afhechtlijn in het eindbeeld) blijft gelijk aan de andere draden, zoals voorgesteld.

## Stappenblad StabApp: extra rij in drie kolommen en dunne koplijn

Volgens [het plan](docs/Bound%20–%20plan%20stappenblad,%20extra%20rij%20in%20drie%20kolommen%20en%20dunne%20koplijn.md). Geen nieuwe bibliotheken (W7).

- **S3-K1: compacte kop, alleen bij 3 kolommen** (`src/stab/teken/stappenblad.ts`): titel 16 pt, ondertitel 8 pt grijs op dezelfde regel, lijntekening 40 mm, koplijn op 14 mm, legenda op één regel van 5 mm zonder kader (5,8 pt, noot 5,5 pt), eerste rij vakjes op 23 mm, ruimte tussen de rijen 3 mm (nieuw veld `vgap` in `Layout`). Lotus 210: 6 rijen (18 vakjes) op pagina 1 in plaats van 5; het stappenblad blijft 9 pagina's.
- **S3-K2 (R2):** past de ondertitel niet naast de titel en de lijntekening, dan staat hij op een tweede regel en schuift alles 3,5 mm omlaag.
- **S3-K3: koplijn dun (0,5 pt) en ononderbroken**, in 2 en 3 kolommen (was 1,3 pt gestreept). De streepjes in de legenda en de knoopdoorsnede blijven.
- 2 kolommen en `simple` zijn op de koplijn na ongewijzigd.
- **Bewust anders dan de Python-referentie:** de kop en de indeling van 3 kolommen. `tests/stab/s3-stappenblad.test.ts` vergelijkt 3 kolommen nu alle pagina's samen (teksten, x en lettergrootte; `vergelijkVakjes` in `tests/stab/helpers/pdfvergelijk.ts`) en eist `pages ≤ referentie`. Nieuw: `tests/stab/s10-stappenblad-kop.test.ts`.
- Open vragen V1–V3 uit het plan zijn niet beslist; uitgevoerd zijn de voorstellen (geen kleinere ruimte tussen rijen, geen kader om de legenda, ondertitel ongewijzigd).

## 0.8.1 – 4 december 2026 – plan 0.8.1

Volgens hoofdstuk 7 en 9 van [het rapport van de analyse](docs/0.8.1/analyse/rapport.md). Besluit gebruiker (2 december 2026): de voorstellen V1 tot V12 zijn akkoord; voor de middenklep van D7 geldt het besluit van 1 december, niet V1. Regeldocument: N48 en de tabel in 25.10.

- **P0, testset en controles** (tests eerst; de tekeningen van de app zijn niet veranderd):
  - Nieuwe controles in `kern/instructie/controle.ts`: BC2b (zichtbaar als de geest afdekt), BC3x (papier door karton, exacte doorsnede), BC17 (draaiend deel in het skelet), BC18 (meer dan 20 panelen), BC20 (strook op bekleed vlak), BC21 (lijm zonder lijmvlak, beeld zonder actiedeel), BC22 (zin te lang), BC23 (handeling zonder pijl), BC27 (vast, maar los getekend), BC29 (meer platen op één vel). Elke controle heeft een gemaakte fout in `tests/h25-beeldcontrole-081.test.ts`.
  - `tests/h25-beeldcontrole-081.zwaar.test.ts` (`ZWAAR=1`, 75 s): BC1–BC15 zonder BC8, BC16 en de nieuwe controles op de matrix. Rode start in `tests/fixtures/0.8.1/rood-081.json` (131 gevallen, 7 400 beelden): BC2 12, BC3 174, BC10 18, BC12 23, BC15 6, N45 1, BC2b 1 724, BC3x 627, BC17 7, BC18 659, BC20 85, BC21 9, BC22 391, BC23 480, BC27 50, BC29 20. Een aantal mag alleen dalen; het doel is 0.
  - De matrix heeft vijf gevallen erbij met meer dan één onderdeel in één beeld: `o4-vakken-2x2` (de export "Kabinet" van de gebruiker), `o4-kruis`, `o4-kruis-lade`, `o3-kruis`, `d4-kruis`. Zij zijn nog niet gerenderd en niet bekeken; [matrix.md](docs/0.8.1/analyse/matrix.md) toont nog de 126 van de analyse.
  - Nog niet gebouwd (latere fase): BC19, BC24–BC26, BC28; BC14 telt nog geen functies.
- **P1, constructie: stroken vóór het papier bij D2, D3 en D4** (V4; besluit V16, regeldocument N49 met een uitzondering in N24, SC3 en GV4):
  - De volgorde van de stappen verandert: skeletten → stroken van linnen op het kale karton → buiten bekleden → binnen bekleden → schotten, kraag of legplanken (`kern/onderdelen.ts`: `fase` en `voor` van `deurenOpRomp`, `klepScharnier`, `schalenScharnier`; `kern/handleiding.ts` `plan()` en `gvFouten()`). In 0.8.0 lagen de stroken op het papier. Een D4 met vakken gaf met de oude planner een kring in de bouwvolgorde.
  - Een inzet in een bak met een klep, deur of schaal eraan: het scharnier staat in die stap open (`kern/instructie/samenvoegen.ts`). Bij een kast op zijn rug draait de deur eerst rechtop open en kantelt dan mee (`ReceptContext.kantel`). Hangt de open klep nog boven de bak (D3, scharnier rechts), dan begint de inzet boven de bak en onder de klep.
  - Nieuwe test `tests/h20-scharnier-onder-papier.test.ts`. Rode start bijgewerkt: BC20 85 → 5 (rest: o3, vraag V2), BC15 6 → 5.
  - **Gestegen door de nieuwe volgorde, nog niet opgelost:** BC2b 1 724 → 1 736, BC2 12 → 13 (`d4-klein` 6c, 58 %), BC22 391 → 392 (`d3-horizontaal` 4a, 19 woorden). De delen hangen nu eerder aan elkaar; de bekleedbeelden tonen nog alleen het eigen onderdeel (O8). Dit hoort bij P4 en P5.
  - De stappagina's van D2, D3 en D4 zijn veranderd (volgorde en nummers van de stappen). Zij zijn niet opnieuw gerenderd en niet bekeken.
- **P1, constructie: D7, klep en bovenplaten als eigen onderdelen** (besluit gebruiker 1 en 2 december: V1, V13, V14, V15; regeldocument N50 en H18.5):
  - De klep MK is geen deel van het skelet meer; "Lijm MK plat op C1, C2, B1 en B2" is weg (BC17 7 → 0). Hij hangt aan de achterwand met twee stroken linnen: buiten (Lm − 4) × (2 × 10 + t), was 2 × 10 + 1; binnen (Lm − 4) × (2 × 10), nieuw vlak `binnenscharnier`. Volgorde: skelet doos → klep klaarleggen → buitenstrook → buiten bekleden → binnenstrook → binnen bekleden.
  - De vaste bovenplaten BP zijn een eigen onderdeel (blokgroep `bovenplaat`): los bekleed, en op de doos gelijmd als de doos binnen bekleed is (nieuwe stap "Bovenplaten op de doos").
  - `kern/onderdelen.ts` (case d7), `kern/templates/d7-middenklep.ts`, `kern/instructie/samenvoegen.ts` (binnenstrook als samenvoeging), `kern/bekleding/palet.ts` en `toewijzing.ts` (de binnenstrook is linnen), nieuwe teksten in `nl.json` en `en.json`.
  - BC15 meet een strook om een rand (haakse platen, buiten) tegen de draaias (SN5b in N50); de oude meting gaf daar een getal langs de lengte van de platen.
  - Tests bijgewerkt: `h18-d7-kappen`, `h18-templates-061` (strook 22 breed), `h20-onderdelen` (tabel D7), GV7 (D7 één stuk linnen erbij). Nieuw: D7 in `tests/h20-scharnier-onder-papier.test.ts`.
  - **Nog niet gebouwd:** het ene buitenvel over doos en klep, met de snede bij de achterhoeken (V13, V14). Dat vraagt de panelen met rol en doel uit fase P2. Tot dan heeft de klep het eigen vel `middenklep.buiten`, met een omslag aan vier randen.
  - Een bestand van 0.8.0 met D7 krijgt het vlak `binnenscharnier` zonder toewijzing; niet getest of het openen dat aanvult.
  - De binnenstrook van D7 wordt getekend met de klep open (`kern/instructie/bekleden/index.ts`). Renders na een fase komen in een eigen map: `ANALYSE_MAP=docs/0.8.1/p1` (niet in git).
- **P1, constructie: o3, de dekselbak op K3 vóór binnen bekleden** (besluit V17; regeldocument N51, uitzondering in GV4): `dekselbakOpK3` komt na buiten bekleden en vóór binnen bekleden van de dekselbak (`kern/onderdelen.ts`). Het binnenkruis ligt nu over de binnenstrook K2–K3: BC20 5 → 0 (alle templates nu 0). Tests `h15-handleiding` en `h20-handleiding` volgen de nieuwe volgorde; nieuw: N51 in `tests/h20-scharnier-onder-papier.test.ts`. Het beeld van "dekselbak binnen bekleden" toont nog alleen de dekselbak, zonder K3 (O8, fase P4).
- **P4 (eerste deel), één werkstuk** (besluit gebruiker: "eerst werkstuk"; regeldocument N52; oorzaken O8 en O18):
  - Nieuwe module `kern/instructie/geheel.ts`: een stap van een onderdeel (bekleden, lusje, sluiting) tekent alles wat er al aan vastzit, in de stand van dat onderdeel. Een deel aan een scharnier staat open, of dicht als open in de weg zit; een onderdeel op een kast ligt met de kast plat open (dan geen "Draai om"); het platte vel ligt naast het hele werkstuk; wat vastzit beweegt mee. `HStap.vast` (`kern/handleiding.ts`) zegt wat vastzit.
  - Samenvoegen op een platte kast: de plaat komt uit de samenvoeging (`Samenvoeging.plaat`: "romp op K1" → K1), niet uit het eerste contact. In 0.8.0 kwam de romp van het kabinet omgekeerd op K3 (F-0796). Een onderdeel in een ander onderdeel (de schotten in de romp) volgt dat onderdeel (F-0797, de export "Kabinet" van de gebruiker, stap 11).
  - Nieuwe controle BC30 (wat vastzit, staat in het beeld): 1 251 → 0. BC27: 50 → 10 (rest: bakkentoren met vakken, D6 met een schot in de lade). BC27 meet een afgesneden wand nu op het hele blok. BC29 telt de platen die de zin noemt.
  - **Gestegen, en open (vraag V18, rapport 9.3d):** BC3 174 → 277, BC3x 627 → 757. Het papier van het ene deel loopt bij de scharnierrand door het deel dat eraan hangt (bakkentoren, D2, D3). Dat was er al, maar was niet te zien. De zware test van 0.8 telt deze 24 meldingen op de standaardkaarten apart (`v18`); `tests/h25-bekleden.test.ts` heeft er een `it.fails` voor. Ook gestegen: BC2b 1 721 → 1 745, BC22 392 → 402 (de zin van "romp op de kast" noemt nu twee maten).
  - `maakBeeldmodel(o, r, { geheel: false })` geeft het recept alleen (voor de tests van een recept). Tests: `tests/h25-geheel.test.ts` (nieuw), `h25-bekleden`, `h25-skelet` (o3: geen "Draai om" op de platte kast).
  - De stappagina's van o2, o3, o3a, o4, D2, D3, D4, D7 en de bakkentoren zijn veranderd. Bekeken: D3 stap 5, o3 stap 11, kabinet stap 11 (vóór de laatste twee herstellingen). Niet opnieuw gerenderd als geheel.
- **P2 (eerste deel): het vel heeft een doel; de boog valt niet meer uiteen** (regeldocument N56; oorzaken O1 en O2):
  - Elk polygoondeel van D2, D3, D4, D6, D7, de bakkentoren en de veelhoek (binnen) noemt de platen waar het vel op komt (`PolyDeel.doel`). Het recept legt het vel op die platen (`kern/instructie/bekleden/index.ts`); het zoekt niet meer met een score. D7: het vel met de ronde uitsparing komt nu op KU (was: op KC of KB).
  - `panelen()` (`kern/bekleding/vouwreeks.ts`): de inkepingen van een uitslag tellen mee als sneden; een vouwlijn die bij een inkeping van een inspringende rand stopt, loopt niet meer door over het hele vel. De kap van D7: 218 → 30 panelen; geen scherven meer in stap "Kap buiten bekleden".
  - Nieuwe controle BC19 (het vel ligt op zijn doel): 248 → 89. BC3 188 → 157 (D7 −33). BC18: de grens is 35 in plaats van 20 (een boog in stappen van 10° heeft 19 omslagen; de analyse koos 20 zonder dat te weten).
  - Gestegen: BC2b 1 728 → 1 751.
  - Bekeken: D7 stap 14 (kap buiten). De 89 resterende meldingen van BC19 zijn niet per stuk bekeken.
- **P2: het vel ligt met zijn echte vorm op zijn doel** (regeldocument N56 c; BC19 69 → 15):
  - De meting van BC19 is verbeterd (`kern/instructie/controle.ts`): monsterpunten in het vlak (een plaat met een boog of een driehoek wordt goed gemeten); een vel dat iets groter of iets kleiner is dan zijn plaat is goed; bij twee panelen van dezelfde grootte telt het paneel dat op het doel ligt; zonder doelplaat in het beeld geen oordeel. Nieuw en strenger: een vel met meer doelplaten moet op elke doelplaat liggen. 69 → 33 door de meting; de rest waren echte fouten.
  - Hersteld, `kern/bekleding/vouwreeks.ts` (`plaatsBasis`, `lichaamVan`, `afstand`): (1) D2, deur binnen: de driehoek lag langs de assen van de tafel terwijl de deur open (gedraaid) staat; het paneel ligt nu langs de randen van de plaat. (2) D7, kap buiten en binnen: het vel met de boog lag gespiegeld op KU (de boog van het vel aan de andere kant dan de boog van de plaat); de afstandsmaat rekende een plaat met een inspringende rand als bolle vorm. (3) D3 (horizontaal, hoek tot hoek, vakken): het vel van de scharnierwand lag op de bodem, omdat de wand door de strook linnen niet meer vrij was (`kern/instructie/bekleden/index.ts`, `opDoel`).
  - BC18 telt een paneel dat doorzichtig in zijn stand vóór de vouw staat niet dubbel: 57 → 30. BC3x 644 → 625, BC2b 1 758 → 1 745.
  - **Niet opgelost:** de binnenstrook van een veelhoek (bak en deksel) wordt niet om de wanden gevouwen; hij staat plat tegen één wand (de 15 meldingen van BC19 die overblijven). Dit is een recept dat ontbreekt (fase P3).
  - De zin van een vel met een doel noemt de doelplaat: "Leg vel P25 op DD" (bij de gedraaide deur stond er DZ).
  - Bekeken na de wijziging (beeld): D7 stap 14, D2 stap 10, D3-horizontaal stap 6. Gezien en niet opgelost: D7 beeld 14c, de boog ligt nu aan de achterkant van de kap; de pijlen van de omslagen langs de boog staan daar los boven de kap (aanzicht, fase P5).
- **P2: elk vel heeft een doel** (regeldocument N56 d): een deel dat naar een plaat heet, komt op die plaat (`kern/instructie/bekleden/index.ts`). Hersteld: D4 stap 8, het binnenvel van het halve dak (SD) lag op een halve wand (SV); D3 stap 10, het vel van de lange kraagwand (KV) lag op de korte (KZ) en de zin noemde KZ; chitsu stap 3, een strook binnenlinnen lag voor 25 % op zijn plaat. Een kruis en een strook (één vel per exemplaar) hebben alle platen van hun vlak als doel; dat doel dient alleen voor controle BC19. Band en stuk per stuk zonder plaatnaam: nog geen doel.
  - **BC19 meet nu meer vellen: 15 → 59.** Dit zijn fouten die er al waren en die de controle niet zag: de strook om de romp en de dekselbak van o3 en o3a (29), en losse gevallen bij o1-pennenbak, o5, chitsu B, d2-n1, d2-klein, d3-scharnier-rechts, d4-groot en de veelhoek. Niet opgelost. BC3x 577 → 563, BC2b 1 844 → 1 838 (chitsu-B-dunne-linnen +2).
  - Bekeken: D4 stap 8, D3 stap 10, o3 stap 3 en 6. o3 stap 3 (3d–3f) en stap 6 (6c, 6d): de strook ligt niet om de wanden; de beelden zijn niet te volgen.
- **P2: de naam van het basispaneel uit de uitslag** (oorzaak O3; regeldocument N58, uitwerking van BR1): het paneel dat het eerst op het karton komt, heet naar het deel van de uitslag: bodem (kruis, "bodem"), wand (strook, band, "wand…", kraag), strook (binnenlinnen) of plaat (`kern/instructie/bekleden/index.ts` `basisRol`). Hersteld: "bodem" op de binnenvellen van de schalen van D4 (stap 8), op de wandstukken van de romp van D2 (stap 6), op het vel van de kraag (kraagdoos stap 6) en op het binnenlinnen van de chitsu (stap 3); "wand" op het bodemvel van de veelhoek. D2 stap 6: "Vouw de flap om de hoek" in plaats van "Vouw de lange wand omhoog tegen de romp"; de stap heeft één beeld minder. Teksten in de handleiding veranderen; geen snapshot geraakt. BC2b 1 852 → 1 844 (bakkentoren-klein +1). Nog niet: "lange wand" bij een veelhoek en bij de kraag (P3).
- **P2: D3, geen omslag aan de scharnierrand** (regeldocument N54, besluit V18): het buitenvel van de zijwand aan de kant van het scharnier stopt op de scharnierrand: bij de bak boven geen omslag, bij het deksel onder niet (`templates/d3-kubus.ts`; ook met het scharnier rechts). **De maten van deze twee vellen in de stuklijst en de aftekentekening van D3 veranderen** (15 mm korter). D4 had aan de scharnierrand al geen omslag; nu met een test. N54 is hiermee voor alle templates gebouwd. BC2b 1 861 → 1 852 (d3-scharnier-rechts +1, de andere D3-gevallen −1 of −2), BC3x 578 → 577. Bekeken: D3 stap 7, beeld 7f: één omslag (over de bovenrand), geen omslag meer in de naad.
- **P2: het werkstuk rust op een vlak** (regeldocument N57, voorstel V20, akkoord gebruiker 2 dec 2026; nieuwe controle BC31):
  - Gezien bij D3 stap 7 "Klep buiten bekleden": de bak hing scheef onder de klep en stond op een hoek; een vel lag door de doos. Geen controle zag dit. Nieuwe controle BC31 (het karton dat niet beweegt rust op een vlak, niet op een rand of punt): 343 meldingen bij de start (D3 144, bakkentoren 96, D2 56, D7 42).
  - Open tot de tafel (`kern/stand.ts` `openOpTafel`, `tafelHoeken`): een scharnier gaat in de handleiding niet verder open dan de tafel toelaat (de klep van D3 zakte met 120° onder de bodem). Bij binnen bekleden (`kern/handleiding.ts`), in samenvoegstappen en in "klaar, open" (`kern/instructie/samenvoegen.ts`, `overig.ts`). De 3D-weergave is niet veranderd.
  - Het draaiende deel bekleden (`kern/instructie/geheel.ts`): derde stand naast open en dicht: de doos dicht, en alleen in een vouwbeeld waar dicht botst klapt het onderdeel met zijn papier open om het scharnier (`draaiBeeld`). De keuze: minste botsingen (BC3), dan het vaakst op een vlak (BC31).
  - Hersteld (`kern/instructie/bekleden/index.ts`): in het beeld "Zet … op het vel" bleven de vellen die al op het onderdeel zaten beneden hangen terwijl het onderdeel opgetild getekend werd. Ze gaan nu mee omhoog.
  - BC31 343 → 79. BC3 156 → 147 (D3: 0). BC3x 625 → 572. De test "geen papier in het karton bij het scharnier (d3)" was "verwacht fout" en is nu een gewone, groene test.
  - Daarna (zelfde regel, tweede commit): de gemengde stand kiest per beeld uit dicht, het onderdeel open om het scharnier (alleen een vouwbeeld), haaks open (90°) en open tot de tafel; reservekeuze "helemaal open" als de tafelgrens meer botst (d4-groot). BC31 79 → 5. D2 "Deur buiten bekleden": de romp hangt niet meer scheef aan de deur.
  - Het platte vel ligt op de tafel (N57 d, BR4; `kern/instructie/geheel.ts` `velOpTafel`): een vel "plat, lijmkant boven" zweefde op de hoogte waar het later op het onderdeel komt (ongeveer 200 beelden op de matrix, onder andere chitsu 45, D2 43, D3 29). Het ligt nu op de hoogte van het laagste karton, naast het werkstuk. BC31 controleert dit ook (grens 6 mm): 0 meldingen.
  - **Gestegen:** BC2b 1 745 → 1 861 (met de doos dicht staat er meer vóór het actiedeel; het vel naast het werkstuk ligt soms achter het werkstuk), BC2 12 → 17 en BC3x 572 → 578. Niet opgelost; hoort bij het aanzicht (fase P5).
  - **Niet opgelost (BC31, 5):** o3-vrij (3), kraagdoos-klein (1), veelhoek-n3 (1).
  - Bekeken (beeld): D3 stap 7. Gezien en niet opgelost: beeld 7c, de omslag gaat naar binnen terwijl de doos dicht is (de controle ziet geen botsing, maar zo kan het niet); beeld 7j, vel P10 zweeft; beeld 7k, de doos staat niet met T op het vel. Dit zijn fouten van het recept voor een onderdeel met schuine wanden (fase P3).
- **D2: de romp buiten in losse stukken** (besluit V19, optie A; regeldocument N55): `romp.buiten` van D2 is altijd stuk per stuk: boven en onder, twee zijwanden, achterwand (was één kruis). Het stuk van een zijwand stopt op de achterrand, waar de deur hangt (`kern/uitslag.ts` `bouwStukPerStuk`, `kern/papier.ts`, `templates/d2-diagonale-deuren.ts`; nieuw veld `VlakExtra.scharnierOnder`). **De stuklijst van D2 verandert:** vijf vellen voor de romp in plaats van één; de codes van de andere vellen schuiven op (de deuren zijn nu P9–P14). Totaal 34 stukken (0.6.0: 35). Kiest de gebruiker kruis, band of strook voor dit vlak, dan krijgt hij toch stuk per stuk, zonder melding in de app. BC3 op de standaardkaarten 5 → 1 (rest: D3). Bekeken: D2 stap 6. De rolnaam "bodem" staat daar nog op elk stuk (O3).
- **Schotten bekleden: elk vel zijn eigen schot** (oorzaak O19; de export "Kabinet" van de gebruiker, stap 5): het vel van een schot hoort bij het schot met dezelfde code ("SL", "SK.1"); alleen dat schot staat in de beelden van dat vel, en elk vel volgt hetzelfde recept (`kern/instructie/bekleden/index.ts`). In 0.8.0 lagen SK en SL samen op het vel van SL, en stond het tweede vel rechtop door de liggende schotten. BC29 20 → 7 (rest: de twee middendriehoeken van D2 op één vel). BC10 volgt dezelfde regel. Ook: BC27 meet alleen blokken die elkaar in de gesloten doos raken (het schot van bak 1 en de wand van bak 2 zitten niet aan elkaar): 10 → 0. BC17, BC20, BC27 en BC30 staan op 0 en zijn in de zware test vastgezet. Bekeken: kabinet 2 × 2, stap 5. De zin zegt nog "Vouw de omslag naar binnen" waar het vel over de bovenrand van het schot gaat (SC6); de tekst komt in fase P3.
- **Geen omslag aan de scharnierrand** (besluit V18, optie A; regeldocument N54): de strook om de twee wanden van een helft van de bakkentoren is 10 mm korter (omslag 10 alleen aan de open rand); het vel van een deur van D2 heeft aan het vrije eind van de zijwand geen omslag. `templates/bakkentoren.ts`, `templates/d2-diagonale-deuren.ts`. **De maten in de stuklijst en de aftekentekening van deze vellen veranderen.** Snapshot bijgewerkt: `tests/__snapshots__/h19-bekleding-schuin.test.ts.snap` (strook van helft A). BC3 op de standaardkaarten 24 → 5 (`v18` in `tests/fixtures/0.8/nieuw-08.json`), op de matrix 277 → 208. Nog open: D2 romp (nieuwe vraag V19, rapport 9.3e), D3 en D4 (fase P2). De zin "om de open randen" (bakkentoren 5e) is nu één rand; de tekst is niet aangepast.
- **P1, constructie: de frontplaat van een lade apart** (C6; regeldocument N53, uit BK2, U7 en BV3): de frontplaat LF is een eigen onderdeel; hij wordt los bekleed en ná het buitenvel van de lade en vóór het lusje op de lade gelijmd (`kern/onderdelen.ts` `frontplaatApart`; nieuwe stap "Frontplaat op de lade"). Een plaat die op een onderdeel gelijmd is, hoort daarna bij dat onderdeel (`kern/handleiding.ts`: `ingelijfd`, `stapBlokken`). Een samenvoegstap toont alleen de onderdelen van die samenvoeging met wat eraan vastzit (was: alles wat ooit was samengevoegd), en bij n gelijke delen het eerste exemplaar. Bekeken: o5 met frontplaat, stap 11 en 12. Nog fout in stap 11: de maat "2 mm van de achterrand" en de plaat komt van boven. De patch in `docs/0.8.1/plan/` is toegepast en weg.
  - **Eerder in P1, nu achterhaald:** o3 dekselbak: voorstel V2 ging uit van een binnenvel van de kast dat o3 niet heeft; nieuwe vraag V17 (rapport 9.3b). Frontplaat (C6): gebouwd, geprobeerd en teruggezet, want de beelden werden slechter; het ontwerp staat in rapport 9.3c en in `docs/0.8.1/plan/frontplaat-apart.patch` en wacht op "één werkstuk" (P4). Gleuf van het lusje (C8): hoort bij het recept van het lusje (P6).
- **P2: D7, één buitenvel over doos en klep** (besluit gebruiker V13, V14 en V21 optie A; regeldocument N50):
  - `doos.buiten` is één vel voor doos en klep, altijd een kruis (ook als de gebruiker band of stuk per stuk kiest). De arm van de achterwand is Ho hoog (geen omslag over de bovenrand, V21: BP dekt de rand af). Daarboven zit het paneel van de klep, Lm × (t + Wo), met de omslag aan de drie vrije randen. Naast de klep: één rechte snede op de lijn van de naad aan elke kant (V14). Geen extra maat over de naad (V13).
  - **De stuklijst van D7 verandert:** het losse vel `middenklep.buiten` vervalt (één vel minder); het vel `doos.buiten` is langer. De stap "Klep buiten bekleden" vervalt; de nummers van de stappen daarna schuiven op. De uitslag en de aftekentekening van `doos.buiten` zijn nieuw. De sleutel `vlak.middenklep.buiten` blijft in `nl.json` en `en.json` staan (niet meer gebruikt).
  - `kern/uitslag.ts`: `bouwKruis(…, klep?)` met `KlepOpArm`; `Uitslagdeel.basis` (een punt in het basispaneel: een klep over de hele bovenkant is groter dan de bodem); `normaliseer` verschuift ook `sneden`. `kern/papier.ts`, `kern/bekleding/vlakken.ts` (`VlakExtra.klep`), `uitslagen.ts`, `kern/templates/d7-middenklep.ts`.
  - `kern/bekleding/vouwreeks.ts`: bij een kruis met een klep stopt een vouwlijn op het eind van een snede (de zijrand van de klep splitst de bodem niet), en de stand van het kruis is de stand waarbij het paneel van de klep op de klep komt. Bij andere uitslagen is niets veranderd.
  - De beelden: de klep staat in de stap rechtop boven B1 (`klepStand`, `GeheelContext.stand`); het vel begint op de bodem en ligt aan het eind op wanden en klep.
  - Tests: `tests/h20-scharnier-onder-papier.test.ts` (uitslag, één vel, stand van de klep, BC19 en BC3 = 0, standaard en hele klep), `tests/h18-d7-kappen.test.ts` (lijst van vlakken). Meting (alleen D7 verandert): BC3x 563 → 543 (7 → 3 per geval), BC2b 1 838 → 1 829, beelden 7 464 → 7 443.
  - **Nog niet goed (P3):** de namen in de beelden van de klep ("paneel") en de zinnen van 5c tot 5f noemen de klep niet. De stappagina's van D7 zijn gerenderd en bekeken voor `d7-std` en `d7-heleklep-zonder-uitsparing`, stap 5; de andere stappen en gevallen niet.
- **P3: de strook om drie wanden loopt om de bak** (H15.3 wand-3; de dekselbak van O3, de binnenbak en de buitenbak van O3a):
  - De fout (ook in 0.8.0): de strook begon op de goede zijwand, maar liep van de bak af en bleef plat staan; de omslag zat aan de verkeerde rand. Nu: zijwand → rugwand → zijwand, daarna de rand naar binnen.
  - `kern/bekleding/vouwreeks.ts`: bij een strook wordt de stand van het basispaneel getoetst aan de rest van het vel; een andere stand wint alleen als hij duidelijk beter past (een strook rondom houdt zijn stand). Het basispaneel komt op zijn wand zonder de overmaat (na drogen gelijk snijden): de overmaat steekt voorbij de open rand.
  - Test in `tests/h25-bekleden.test.ts`. Meting: BC19 59 → 43, BC3x 543 → 514. **Gestegen, nog niet opgelost (P5, aanzicht):** BC2b 1 829 → 1 840 (o3 en o3a: de omslag ligt nu binnen in de bak en is in sommige beelden afgedekt).
  - Bekeken: `o3-std` stap 6. De andere gevallen zijn niet opnieuw gerenderd.
- **P3: de strook om een romp met een opening** (H2, B7, BK1; de romp van O3 en O4):
  - De fout (ook in 0.8.0): de vouwlijn van de opening liep door over de hele strook en sneed elke wand in twee helften; de zij-omslagen van de opening telden als overlap, zodat de strook op de verkeerde wand begon en na één wand losraakte.
  - `kern/bekleding/vouwreeks.ts`: bij een strook stopt een vouwlijn op het eind van een snede (zoals bij het kruis met klep van D7); de overmaat aan een verborgen onderrand steekt onder de rand uit (de vouw van de bovenrand ligt op de rand). `kern/instructie/bekleden/index.ts`: `isOverlap` (alleen een smal stuk aan een eind van de strook).
  - Nu: wand 1 → overlap om de hoek → wand 2, 3, 4 (de laatste dekt de overlap af) → omslagen. Test in `tests/h25-bekleden.test.ts`. Meting: BC19 43 → 38, BC3x 514 → 498, BC16 blijft 0.
  - **Gestegen, nog niet opgelost:** BC2b 1 840 → 1 848 (o3, o4; P5). BC3x bij `o2-klein` 1 → 5 en `o4-klein` 3 → 4: de omslag van 15 mm is daar hoger dan de wand en raakt de bodem (uiterste maat; de vouw ligt nu precies op de rand, eerder 1 mm erboven).
  - **Nog niet goed:** de zin van o3 3g ("vouw de onderrand om, op de bodem") hoort bij de omslagen van de opening; in 3b begint de strook op de achterwand (weinig te zien). Bekeken: `o3-std` stap 3. o4 en de andere gevallen zijn niet bekeken.
- **P3: de binnenstrook van de veelhoekbak vouwt langs de wanden** (VH8):
  - De fout (ook in 0.8.0): de binnenstrook had geen vouwlijnen en stond als één plat vel dwars door de bak. Nu heeft de uitslag een vouwlijn in elke binnenhoek (`kern/templates/veelhoekbak.ts`, `knikken`); de strook ligt aan het eind op elke wand.
  - **De uitslag en de aftekentekening van de binnenstrook van de veelhoekbak tonen nu n vouwlijnen** (W4). De maten zijn niet veranderd.
  - Test in `tests/h25-bekleden.test.ts`. Meting: BC19 38 → 27.
  - **Gestegen, nog niet opgelost (P5):** BC2b 1 848 → 1 864 (het nieuwe vouwbeeld: de binnenkant is deels afgedekt), BC2 17 → 18, BC3x 498 → 499.
  - Ook de binnenstrook van het opgezette deksel (vouwlijn op k · Wp · tan(180°/n)): BC19 27 → 23; BC2b 1 864 → 1 868, BC3x 499 → 502 (P5). Bekeken: `veelhoek-kraag` stap 9.
  - **Nog niet goed:** in het beeld "plaatsen" (4b) staat de strook nog plat door de wanden voor hij vouwt; de zin noemt de wanden "omslagen". Bekeken: `veelhoek-std` stap 4; de andere gevallen niet. De kraagstap: zie het volgende punt.
- **P3: de strook om de kraag van de veelhoekbak** (VK4, H2):
  - De fout (ook in 0.8.0): elke volgende wand van de strook vouwde 180° terug op de binnenkant van de eerste wand; de strook was in de beelden bijna niet te zien. De binnenkant (het deel dat over de rand naar binnen gaat) telde als wand: 16 "wanden" bij een achthoek. De strook stond ondersteboven.
  - `kern/bekleding/vouwreeks.ts`: de volgende wand van een strook (vouwlijn dwars op de strook, paneel ≥ 20 mm) vouwt nooit 180° terug; de stand waarbij meer dan 0,4 × de hoogte van de uitslag onder het karton uitsteekt, komt achteraan. `kern/instructie/bekleden/index.ts`: wat aan een omslag hangt, is omslag.
  - Nu: acht wanden (5b tot 5i), dan de bovenrand naar binnen (5j); 10 beelden. Test in `tests/h25-bekleden.test.ts`. Meting: BC19 23 → 22, BC3x 502 → 498.
  - **Gestegen, nog niet opgelost:** BC2b 1 868 → 1 883 en BC2 18 → 22 (de wanden aan de achterkant zijn afgedekt; P5), BC22 402 → 409 (de zin "Vouw de strook om de hoek op wand n, de korte wand, en wrijf aan" is te lang; elke wand van een veelhoek heet "korte wand").
  - Bekeken: `veelhoek-kraag` stap 5. De andere veelhoek-gevallen (n 3, 5, 12, V-groef, verstek) zijn niet bekeken.
- **P3: de kraag van de veelhoekbak wordt op het papier gemaakt** (VK4 a tot d, VK5):
  - De fout: de beelden toonden een kraag die al in elkaar zat, met de strook er wand na wand omheen (10 beelden). VK4 zegt: de kraagdelen op het platte vel, dan rollen.
  - `kern/instructie/bekleden/index.ts`: een eigen tak voor `veelhoekKraag`. Vijf beelden: 5a het vel plat met lijm · 5b de delen op het vel (met de spleet g, of tegen elkaar bij g = 0) · 5c halverwege het rollen · 5d de n-hoek gesloten, de overlap van 15 mm vast · 5e de bovenrand naar binnen. De delen rollen als een ketting om hun ribben; het eerste deel blijft op de tafel.
  - `kern/bekleding/vouwreeks.ts`: het eerste paneel ligt op de buitenkant van zijn kraagdeel (VK4b; het lag op de binnenkant, de ring van papier lag daardoor 2 mm naast de ring van karton); elke wand maakt dezelfde hoek als de vorige (VK4c; de laatste wand, breder door de overlap, koos 51° in plaats van 45°).
  - Tekst (nieuw, `nl.json` en `en.json`): `beeld.kraagDelen`, `beeld.kraagDelenSpleet`, `beeld.kraagRollen`, `beeld.kraagSluiten`. De stapbladen van de veelhoek met kraag zijn veranderd (W4).
  - Test in `tests/h25-bekleden.test.ts` (de reeks, het vel plat, de delen met g ertussen, n wanden rondom, BC19). Meting: BC19 22 → 20, BC3x 498 → 485, BC2b 1 883 → 1 874, BC23 500 → 497; geen telling gestegen.
  - **Nog niet goed:** de 3D-delen van de kraag zijn 2p · tan(180°/n) breder dan het karton (de ring in 3D telt het papier mee, VH7); het vel is daardoor bij een achthoek rondom ca. 1 mm korter dan de ring in het beeld. De strook g per hoek (VK3, VK4d) is geen eigen handeling in 5e.
  - Bekeken: `veelhoek-kraag` en `veelhoek-n5`, stap 5 en 6. Niet bekeken: `veelhoek-kraag-vgroef` (alleen gemeten).
- **P3: het binnenvel van een smalle, hoge bak begint op de bodem** (H5, BR1):
  - De fout (ook in 0.8.0): bij Hi > Wi (de pennenbak: 120 × 46 × 72) is een wandpaneel van het binnenvel groter dan het bodempaneel. Het grootste paneel werd de bodem: het vel lag een wand verschoven, de lange wanden lagen plat door de wanden B op de tafel en heetten "omslag".
  - `kern/bekleding/vouwreeks.ts`: een binnenvel begint bij het paneel in het midden van het vel (als dat ten minste half zo groot is als het grootste paneel).
  - Nu: bodem, lange wanden, flappen, korte wanden (6 beelden; was 5). De stapbladen "binnen bekleden" van smalle, hoge bakken en rompen zijn veranderd (W4). Test in `tests/h25-bekleden.test.ts`.
  - Meting: BC19 20 → 15 (o1-pennenbak 2×, o5, d2, d4), BC3x 485 → 451, BC3 147 → 145, BC2 22 → 21; geen telling gestegen.
  - Bekeken: `o1-pennenbak` stap 4. Niet bekeken: de andere gevallen die veranderd zijn (o5, d2, d4, d6; alleen gemeten).
- **P3: besluit over VH7** (2 december 2026): de zijde van een kraagdeel blijft ak = Wk · tan(180°/n). De snijmaat en de stuklijst veranderen niet. Het 3D-model tekent de delen 2p · tan(180°/n) breder; daardoor blijft één melding BC19 bij `veelhoek-n5` (het vel is in het beeld rondom ca. 1 mm korter dan de ring). Geen code veranderd.
- **P3: het linnen van chitsu B ligt op elke plaat** (H2.1, BR1):
  - Fout 1 (ook in 0.8.0): de vouwreeks bereikte de strook tussen de middenplaat P2 en de kopklep E via een omgevouwen hoekje van de omslag, niet via P2. De panelen voor E en F erfden die vouw van 180° en lagen bovenop P2; de kopkleppen bleven in de beelden kaal.
  - Fout 2: het linnen lag gespiegeld onder de platen (kopklep F1 is 1 mm langer dan F2): elk paneel lag 1 mm naast zijn plaat.
  - `kern/bekleding/vouwreeks.ts`: een kast loopt eerst het vlakke net af (platen en spleten), dan de omslagen; van de standen die even goed passen, telt de stand waarbij elk paneel op zijn eigen plaat ligt.
  - De stapbladen "Kast buiten bekleden" van chitsu B zijn veranderd (W4). Test in `tests/h25-bekleden.test.ts`.
  - Meting: BC19 15 → 10 (chitsu B 5×), BC2 21 → 17, BC2b 1 873 → 1 866, BC18 30 → 28; geen telling gestegen.
  - **Nog niet goed:** de panelen onder de kopkleppen E en F heten "omslag", niet "plaat"; in beeld 2c staat het paneel "plaat" op de plaats van P3 en is P3 zelf niet te zien. Bekeken: `chitsu-B-std` stap 2; de andere gevallen van chitsu B zijn alleen gemeten.
- **P3: het vel van een lade met een eigen hoogte komt op die lade** (H11.5, BR1, N56):
  - De fout (ook in 0.8.0): bij O5 met een eigen hoogte voor een lade (Hk2) heeft die lade een eigen vel, buiten en binnen. Het vel wist niet bij welke lade het hoort; het recept vouwde het om de eerste lade. De wanden pasten niet en klapten naar binnen op de bodem (buiten), of bleven plat onder de lade liggen (binnen).
  - `kern/bekleding/vlakken.ts`: de vlakken `lade.buiten`, `lade.binnen` en `lade.front` noemen per lade de platen. `kern/bekleding/uitslagen.ts`: het vel van lade i heeft de platen van lade i als doel. `kern/instructie/bekleden/index.ts`: een kruis met een doel houdt alle zijden van zijn platen (ook de onderranden van de wanden).
  - Nu: lade 2 heeft de volledige reeks (bodem, lange wand, flap, korte wand, omslag), op lade 2. De stapbladen "Lade buiten bekleden" en "Lade binnen bekleden" van een ladekast met ongelijke lades zijn veranderd (W4). Test in `tests/h25-bekleden.test.ts`.
  - Meting: BC19 10 → 8, BC3x 451 → 447. **Gestegen:** BC2b 1 866 → 1 867 (een afgedekt paneel in de nieuwe beelden van lade 2; P5).
  - Bekeken: `o5-hk-per-lade` stap 8. Stap 10 (binnen) is alleen gemeten.
- **P3: het binnenvel van een lage bak of lade is alleen een bodemvel** (H15.3, besluit gebruiker 2 december 2026):
  - De fout (ook in 0.8.0): H15.3 geeft armhoogte = Hi − o + 2. Bij een lage wand (lade van O3 in de vrije modus: binnen 11 hoog, o = 15) is dat −2. De uitslag had dan geen wanden, maar snippers van 1–2 mm; in de beelden zweefden die los.
  - Besluit: is de armhoogte lager dan 3, dan is het binnenvel een rechthoek Li × Wi op de bodem, zonder armen. De omslag van het buitenvel dekt de hele wand. Geen melding. In het regeldocument bij H15.3.
  - `kern/bekleding/vormen.ts` (`binnenKruisMetArmen`, `ARM_MINIMUM`), `kern/bekleding/uitslagen.ts`: de uitslag. `kern/instructie/bekleden/index.ts`: het doel van zo'n vel is de plaat waar het op ligt (de bodem), niet de wanden.
  - **Uitslag veranderd** voor elke bak, lade of dekselbak met Hi < o + 1 (bij o = 15: binnenhoogte onder 16): het binnenvel is kleiner. De stapbladen "binnen bekleden" van die gevallen zijn veranderd (W4). Tests in `tests/h15-uitslagen.test.ts` en `tests/h25-bekleden.test.ts`.
  - Meting: BC19 8 → 5 (o3-vrij 1×, o3a-klein 2×), BC2b 1 867 → 1 859; geen telling gestegen.
  - **Nog niet goed:** het bodemvel heet in het beeld "plaat", niet "bodem"; de zin van het tweede beeld zegt "Vouw vel … losjes voor", maar er is niets te vouwen. Bekeken: `o3-vrij` stap 18. `o3a-klein`, `o1-klein` en `o2-klein` zijn alleen gemeten.
- **P3: het binnenvel van een diepe, smalle romp begint op de rugwand** (H5, BR1):
  - De fout (ook in 0.8.0): bij een ladekast met één lade (O5 en D2, n = 1) is de romp 160 × 42 en 125 diep. Het bodempaneel van het binnenkruis is kleiner dan de helft van een wandpaneel. Het recept begon dan op een wand: de "bodem" hing halverwege tegen de onderplaat en de wanden staken door het karton.
  - `kern/bekleding/vouwreeks.ts`: een binnenkruis begint altijd op zijn middenpaneel (de bodem). De grens van de helft geldt alleen nog voor de andere binnenvellen.
  - De stapbladen "Romp binnen bekleden" van O5 en D2 met één lade zijn veranderd (W4). Test in `tests/h25-bekleden.test.ts`.
  - Meting: BC19 5 → 3, BC3x 447 → 441; geen telling gestegen.
  - **Nog niet goed:** in de beelden 4c en 4e liggen de panelen die nog niet zijn aangedrukt, door de wanden heen of los op de bodem. Bekeken: `o5-n1` stap 4; `d2-n1` is alleen gemeten.
- **P3: het papier van een schot of kraagdeel heeft een eigen paneel voor de bovenrand** (H11.2, BR1):
  - De fout (ook in 0.8.0): de uitslag van het schotpapier had één vouwlijn over de bovenrand. De rand (t breed) zat daardoor vast aan een zijpaneel; dat paneel was t te hoog. Bij een lage kraag (D3 met scharnier rechts: kraag 9,8 hoog) stak het 2 mm buiten het kraagdeel (85 % op het doel).
  - `kern/bekleding/vormen.ts` (`schotpapier`): een vouwlijn aan elke kant van de bovenrand (op hs en op hs + t). De maat van het vel is niet veranderd.
  - **Tekening veranderd** (W4): de uitslag van elk schotpapier (O1 … O5, D-templates, kraag van D3) toont een vouwlijn meer. De stapbladen "Kraag buiten bekleden" van D3 zijn veranderd. Tests in `tests/h15-uitslagen.test.ts` en `tests/h25-bekleden.test.ts`.
  - Meting: BC19 3 → 1 (alleen `veelhoek-n5` blijft, besluit VH7), BC3x 441 → 435. **Gestegen:** BC3x bij `d3-scharnier-rechts` 12 → 15 (de panelen die nog niet zijn gevouwen, staan in beeld 10b en 10e boven de lage kraag uit; P5). De andere D3-gevallen dalen (16 → 12, 16 → 12, 7 → 6).
  - **Nog niet goed:** de zin zegt "Vouw de lange wand omhoog tegen de kraag"; het paneel is de binnenkant van het kraagdeel. Bekeken: `d3-scharnier-rechts` stap 10 en `o1-std` stap 5; de andere gevallen zijn alleen gemeten.
- **P3: de rand in het kraagvel van D3 is zo breed als het kraagdeel dik is** (M3, BR5):
  - De fout: de uitslag van het kraagvel rekende de bovenrand met t (2 mm). Het kraagdeel is kt = t + 2p (2,4 mm) dik, en de template rekent het vel ook met kt (breedte = 2 × hoogte + kt). Het vel paste daardoor niet haaks om de rand: de vouwreeks koos scheve hoeken en het binnenpaneel sneed door het kraagdeel (BC3x).
  - `kern/bouwstenen/schotten.ts`: `Schotpapier.rand` (de breedte van de bovenrand, als die niet t is). `kern/templates/d3-kubus.ts`: rand = kt. `kern/bekleding/uitslagen.ts`: de uitslag gebruikt die rand. Voor gewone schotten verandert niets (rand = t, H11.2).
  - **Tekening veranderd** (W4): de vouwlijnen over de bovenrand in de uitslag van het kraagvel van D3 liggen 0,2 mm verder uit elkaar; de maat van het vel is gelijk. De stapbladen "Kraag buiten bekleden" van D3 zijn veranderd. Test in `tests/h25-bekleden.test.ts`.
  - Meting: BC3x 435 → 429 (`d3-scharnier-rechts` 15 → 12, `d3-klein` 6 → 3); geen telling gestegen. De stijging uit het vorige punt is hiermee weg.
  - Bekeken: `d3-scharnier-rechts` stap 10. `d3-klein` is alleen gemeten.
- **P3: namen en zinnen, deel 1** (BR1, TS1, TS2; de open punten uit de blokken hierboven):
  - **Bodemvel** (binnenkruis zonder armen, H15.3): het paneel heet "bodem", niet "plaat". De zin van het tweede beeld is "Laat vel {code} in de opening zakken." (er is niets te vouwen); daarna "Strijk vel … glad op de bodem."
  - **Vel van een schot of kraagdeel** (H11.2): de strook over de bovenrand heet "bovenrand", niet "lange wand". De zin is "Vouw het vel over de bovenrand en wrijf aan." (was: "Vouw de lange wand omhoog tegen de schotten / de kraag").
  - **Strook om een veelhoek** (VH8): de zin is "Vouw de strook om de hoek op wand {n} en wrijf aan." Een veelhoek heeft geen lange en korte wanden; de zin was ook te lang (BC22). Een bak met vier wanden houdt "de lange wand" en "de korte wand".
  - `kern/instructie/bekleden/index.ts`; nieuwe teksten in `src/i18n/nl.json` en `en.json`: `beeld.velBovenPlat`, `beeld.vouwOverRand`, `beeld.strookWandN`, `rol.rand`. De stapbladen van deze stappen zijn veranderd (W4). Tests in `tests/h25-bekleden.test.ts`.
  - Meting: BC22 409 → 310 (alle veelhoekgevallen); geen telling gestegen.
  - **Gezien, niet opgelost:** (1) schotten, beeld 5c: de flappen van 8 mm aan de einden van het schotpapier worden om het schot gevouwen; volgens H11.2 komen ze op de wanden van de bak. (2) De strook om een veelhoek telt de wanden af (wand 7, 6, … 1). (3) De uitslag van het kraagvel van D3 heeft vouwlijnen op 8 mm van de einden, maar het vel heeft daar geen flappen. (4) Nog open uit de eerdere blokken: chitsu B ("omslag" onder de kopkleppen), de klep van D7 ("paneel"), o3 beeld 3g ("onderrand"), veelhoek beeld 4c ("omslagen"). Bekeken: alleen de zinnen (tekst), niet de beelden.
- **P3: de flappen van het schotpapier staan haaks, na de vouw over de bovenrand** (H11.2, SC6):
  - De fout (ook in 0.8.0): de flappen van 8 mm aan de einden van het schotpapier gingen 180° om de kopse kant van het schot, en dat vóór de vouw over de bovenrand. H11.2 zegt "flappen van 8 op de wanden"; SC6 zegt: eerst over de bovenrand (b), dan de flappen (c).
  - Fout 2: bij het korte schot (SK) ging het vel niet over de rand, maar 180° om één lijn; de achterkant lag 2 mm verschoven. Oorzaak: de test "niet terugvouwen op de ouder" telde een smalle strook van 90° aan één kant als terugvouwen.
  - `kern/bekleding/vouwreeks.ts`: een flap aan een eind van het schotpapier vouwt 90° van het schot af en hangt aan zijn eigen paneel (zijde, rand, andere zijde); bij een schot telt alleen een vouw boven 135° als terugvouwen. `kern/bekleding/vormen.ts`: `SCHOT_FLAP`. `kern/instructie/bekleden/index.ts`: de rol "flap" en de zin `beeld.schotFlappen` ("Vouw de flappen van {f} mm haaks naar buiten."; nieuw in `nl.json` en `en.json`).
  - Het regeldocument, SC6 c: de uitwerking "haaks naar buiten, van het schot af; bij het plaatsen komen ze op de wanden".
  - De stapbladen "Schotten bekleden" zijn veranderd voor elke template met schotten (W4): 5c is nu "Vouw het vel over de bovenrand", 5d "Vouw de flappen van 8 mm haaks naar buiten"; hetzelfde voor het korte schot. Het kraagvel van D3 is niet veranderd (geen flappen: het vel is zo lang als het kraagdeel). Tests in `tests/h25-bekleden.test.ts`.
  - Meting: **Gestegen:** BC2b 1 859 → 1 895 (o1, o2, o4: de flappen aan de onderkant van het liggende schot zijn in het flapbeeld afgedekt; P5). Geen andere telling veranderd.
  - **Nog niet goed:** in het flapbeeld (5d, 5h) wijzen de onderste flappen door de tafel (het schot ligt plat). In "Schotten plaatsen" (6a, 6b) zijn de flappen op de wanden niet te zien. De uitslag van het kraagvel van D3 heeft nog vouwlijnen op 8 mm van de einden. Bekeken: `o1-std` stap 5 en 6; de andere gevallen zijn alleen gemeten.
- **P3: het schot staat rechtop in het flapbeeld** (H11.2, SC6 c):
  - De fout (uit het vorige punt): het schot lag plat; de flappen van de onderste zijde wezen in het beeld door de tafel.
  - `kern/instructie/bekleden/index.ts`: in het beeld van de flappen staat het schot rechtop op zijn onderrand, de bovenrand boven. De flappen van de twee zijden wijzen naar voren en naar achteren. De zin is nu "Houd het schot rechtop. Vouw de flappen van {f} mm haaks naar buiten." (`beeld.schotFlappen` in `nl.json` en `en.json`).
  - De stapbladen "Schotten bekleden" zijn veranderd (W4). Test in `tests/h25-bekleden.test.ts`: het schot staat op de tafel en geen punt van het papier ligt onder de tafel.
  - Meting: BC2b 1 895 → 1 890. **Gestegen:** BC31 5 → 7 (`o1-klein`, `o2-klein`: het korte schot is daar zo kort dat het op minder dan 100 mm² staat; de controle noemt dat "op een rand"). De controle is niet veranderd: een schot van 2 mm dik blijft niet zelf staan, de maker houdt het vast.
  - Bekeken: `o1-std` stap 5. De andere gevallen zijn alleen gemeten.
- **P3: de omslag van elke plaat van een kast vouwt om** (H2.1, BR1):
  - De fout: een omslag naast een plaat die niet de basis is (O2: K2 en K3; chitsu B: P1, P3 en de kopkleppen) hoorde bij het vlakke net van de kast. Hij bleef plat onder de platen liggen; de beelden "Vouw de lange zijden om" en "Vouw de korte zijden om" toonden alleen de omslag van de eerste plaat.
  - `kern/bekleding/vouwreeks.ts`: een paneel met een rand op de contour van het vel is omslag en hoort niet bij het vlakke net. `kern/instructie/bekleden/index.ts`: in het beeld "Knip de hoeken af" zijn alle omslagen het deel met de actie.
  - De stapbladen "Kast buiten bekleden" van O2, O5, D2 en chitsu zijn veranderd (W4). Test in `tests/h25-bekleden.test.ts`.
  - Meting: BC2b 1 890 → 1 888; geen telling gestegen. Bekeken: `chitsu-B-std` stap 2, `o2-std` stap 7.
  - De eerdere melding "de panelen onder de kopkleppen E en F heten omslag" klopte niet meer: de namen waren goed, de omslagen vouwden niet.
- **P3: namen en zinnen, deel 2: strook binnen in een veelhoek, opening van de romp, klep van D7** (BR1, TS1, TS2):
  - Veelhoek (VH8): de panelen van de strook binnen heetten "omslag"; de zin was "Vouw de omslagen om op B". Nu heten ze "wand" (de vouw van een achthoek is 45°). Nieuwe zin `beeld.strookBinnenWanden`: "Druk de strook aan, wand na wand, tot in elke hoek." De overlap gaat mee in hetzelfde beeld.
  - Romp met een opening (O3, O4; G4, BK1): de omslagen van de opening kregen de zin van de onderrand ("Knip de inkepingen en vouw de onderrand om, op de bodem"). Nieuwe zin `beeld.omslagOpening`: "Vouw de omslagen om de randen van de opening en wrijf aan." Alleen bij een vlak met een opening.
  - D7 (H18.5, N50): het paneel van het vel op de middenklep heette "paneel"; de zinnen noemden de klep niet. Nieuwe rol "klep" (`rol.klep`, `rolkort.klep`) en de zinnen `beeld.vouwOpKlep` ("… tegen de bak en tegen klep MK …") en `beeld.vouwBinnenKlep` ("… ook om klep MK …").
  - `kern/instructie/bekleden/index.ts`; `i18n/nl.json` en `en.json`: 7 nieuwe sleutels (`beeld.overlapBinnen` is reserve voor een overlap in een eigen beeld). De stapbladen "Bak binnen bekleden" (veelhoek), "Romp buiten bekleden" (O3, O4) en "Binnendoos buiten bekleden" (D7) zijn veranderd (W4). Tests in `tests/h25-bekleden.test.ts`.
  - Meting: BC2b 1 888 → 1 887, BC3x 429 → 428; geen telling gestegen. Bekeken: `veelhoek-std` stap 4, `d7-std` stap 5. `o3-std` stap 3 is alleen gemeten en getest.
- **P3: de flappen van het schotpapier zijn te zien in "Schotten plaatsen"** (H11.2, SC6 c):
  - De fout: de stap toonde alleen het karton van het schot. De flappen van 8 mm uit "Schotten bekleden" waren weg; de lezer zag niet dat ze op de wanden komen.
  - `kern/instructie/samenvoegen.ts` (`schotFlappen`): bij het inzetten van een schot met flappen (het vel is 2 × 8 mm langer dan het schot, zoals `eindFlap` in de vouwreeks) staan aan elk eind 2 flappen, haaks naar buiten. In het beeld van het plaatsen gaan ze mee met het schot; in het beeld van het aandrukken liggen ze op de wanden. Een kraagdeel van D3 heeft geen flappen.
  - Nieuwe zin `beeld.inzetFlappen`: "Zet de schotten in de bak; de flappen van 8 mm komen op de wanden." (`i18n/nl.json`, `en.json`). De stapbladen "Schotten plaatsen" zijn veranderd (W4). Tests in `tests/h25-bekleden.test.ts`.
  - Meting: **gestegen:** BC2b 1 887 → 1 890 (`o4-vakken-2x2`, `o4-kruis`, `o4-kruis-lade`, beeld "aandrukken": een deel van de flappen zit achter een wand; aanzicht, P5). De andere tellingen zijn gelijk.
  - Bekeken: `o1-pennenbak` stap 6, `o4-vakken-2x2` stap 6.
- **P3: het vel van een kraagdeel van D3: geen vouwlijnen op 8 mm, binnen korter, over de bovenrand** (M3a, besluit 2 dec 2026):
  - Het regeldocument zei alleen "kraag als schotpapier" (M3). Twee gaten: de binnenhelft van het vel van KV was 2 × kt te lang voor de gebouwde kraag, en de vouwlijnen op 8 mm hadden geen functie. Besluit van de gebruiker (nieuwe regel M3a in `docs/Boxbuilder – bekleedregels kartonnage.md`): 4 vellen op de gebouwde kraag, geen flappen en geen vouwlijnen op 8, de binnenhelft van het vel van KV aan elk eind kt korter (een T). De kopse kanten van KV blijven kaal.
  - `kern/bekleding/vormen.ts` (`kraagvel`), `uitslagen.ts`, `bouwstenen/schotten.ts` (`flappen`, `binnenKorter`), `templates/d3-kubus.ts`. De uitslag van de vellen KV en KZ van D3 is veranderd (W4).
  - Ook hersteld (fout ook in 0.8.0): het vel ging in de beelden om de onderrand van de kraag en hing onder de tafel. `kern/bekleding/vouwreeks.ts`: van de standen die even goed passen, telt de stand met de rand boven. De stapbladen "Kraag buiten bekleden" van D3 zijn veranderd (W4).
  - Tests in `tests/h15-uitslagen.test.ts` en `tests/h25-bekleden.test.ts`. Meting: alle tellingen gelijk. Bekeken: `d3-std` stap 10.
  - **Nog niet goed:** de stap heet "Kraag buiten bekleden", maar het vel dekt buiten en binnen; de panelen heten "plaat" en "omslag".
- **P4: geplakt papier blijft in elk later beeld** (O7, WS5, H25.4; nieuwe controle BC32):
  - De fout (ook in 0.8.0): de werkstukstaat kende alleen de zijvlakken van het vlak van een stap. Een paneel op een ander zijvlak (de omslag van het buitenvel op de binnenwand) verdween na zijn stap: de binnenwand was in "Bak binnen bekleden" kaal karton.
  - Nieuwe controle BC32 (regeldocument H25.10): een paneel dat plat op een zijvlak zonder kleur is geplakt, staat in elk later beeld. Nulmeting: 2 983 fouten in 7 459 beelden.
  - `kern/instructie/werkstuk.ts`: `vastePanelen` (na elke stap: de panelen die plat op een zijvlak liggen, in het eigen stelsel van hun blok) en `metVastePanelen` (in elk later beeld, in de stand van het blok). Een paneel ligt exact op het zijvlak; het deel buiten de rand van het zijvlak blijft niet (`binnenRand`). Een latere stap die het zijvlak bekleedt, of een vel van het beeld op hetzelfde zijvlak, dekt het paneel af.
  - `kern/instructie/camera.ts`: een paneel volgt zijn blok (KH5): is het blok een geest of afgesneden, dan is het paneel een geest (`volgBlok`). De dekking van een paneel telt bij zijn blok.
  - `kern/instructie/controle.ts`: een geplakt paneel op het doelvlak hoort bij het doel (BC2). BC3x: snijdt een geplakt paneel in een later beeld door hetzelfde blok als eerder, dan is dat dezelfde fout; zij telt één keer. Een later geplaatst blok telt wel.
  - Niet voor een blok dat een recept als een nieuwe doos met verwisselde assen neerlegt (een schot plat op tafel): zijn eigen stelsel is daar een ander (`maatVan`). Zo'n blok houdt zijn kleur uit de staat (WS3).
  - De stapbladen na elke bekleedstap zijn veranderd (W4): de omslagen van eerdere vellen staan erin. Tests in `tests/h25-werkstuk.test.ts` en `tests/h25-beeldcontrole-081.test.ts`.
  - Meting: BC32 2 983 → 15. Gelijk: BC3 145, BC3x 428, BC16 0, BC9 0, BC27 0. **Gestegen:** BC2 17 → 22, BC2b 1 890 → 1 947, BC23 497 → 503: het geplakte papier dekt nu een deel van het doel af; in 6 gevallen komt er een beeld van achter bij (P5). Op de kaarten van 0.8: BC2 1 → 2.
  - **Nog niet goed:** BC32 rest 15 (o4 beeld 10e, 9 gevallen; d3 beeld 6f, 6 gevallen): niet bekeken. Een paneel dat in zijn eigen stap door karton snijdt (BC3x), doet dat ook in de latere beelden. Bekeken: `o1-std` en `o2-std` stap 4; de andere gevallen zijn alleen gemeten.
- **P4, rest: BC32 en BC29 op 0; de kast van een chitsu ligt plat bij binnen bekleden** (O7, O19, CH6):
  - BC32 15 → 0. (a) Een vel dat in een latere stap verder gevouwen is (D3): de nieuwe stand van een paneel vervangt de oude (`vastePanelen`). (b) Een doorzichtig vel op een zijvlak dekt het oude paneel ook af (o4, het beeld "proef").
  - BC29 7 → 0 (D2, "Middendriehoeken buiten bekleden"). De fout (ook in 0.8.0): MD1 en MD2 gingen samen naar het ene vel; MD2 hing erboven. Nu (`kern/instructie/bekleden/index.ts`): bij een onderdeel van losse platen komt alleen de doelplaat van het vel op het vel; de andere plaat wacht ernaast ("× 2"). De zin noemt alleen MD1.
  - BC3 145 → 19 (chitsu A en B met "dunne platen in linnen laten"). De fout (ook in 0.8.0): in "Kast binnen bekleden" lagen P1, P2 en P3 in elkaar. De stand "elk scharnier open tot de tafel" vouwt de platen van een kast op elkaar. Nu (`kern/handleiding.ts`): een kast ligt bij binnen bekleden open en plat (CH6, zoals met één binnenvel, BB9).
  - De stapbladen van deze stappen zijn veranderd (W4). Tests in `tests/h25-werkstuk.test.ts`. BC29 en BC32 staan in de lijst KLAAR van de zware test: zij blijven 0.
  - Meting: BC2b 1 947 → 1 944; geen telling gestegen (één geval van D2: BC2b + 1, chitsu − 4).
  - **Nog niet goed:** BC3 19 (bakkentoren-klein: twee pennen overlappen; regel S3 dekt een rand korter dan 90 mm niet, gemeld). Chitsu met dunne platen in linnen: de zin zegt "laat het in de opening zakken" bij een platte plaat. D2 stap 12: de plaat die wacht, hangt boven de tafel. Bekeken: `d2-std` stap 12 en 13, `chitsu-B-dunne-linnen` stap 5; de andere gevallen zijn alleen gemeten.
- **P4: S3: een rand korter dan 90 mm krijgt één sluiting, in het midden** (H13, besluit gebruiker 3 dec 2026):
  - De regel dekte een korte rand niet: 2 sluitingen op 30 mm van elk eind; de twee pennen van 30 mm lagen in elkaar (bakkentoren 60 × 60).
  - Regeldocument S3 en `kern/bouwstenen/sluiting.ts`: rand < 90 → 1 sluiting; 90 … 250 → 2; > 250 → 3. Een aantal dat de gebruiker kiest, blijft. Test in `tests/h11-bouwstenen.test.ts`.
  - Stuklijst, aftekentekening en stapbladen van een doos met zo'n korte rand zijn veranderd (W4).
  - Meting: BC3 19 → 0; geen telling gestegen. BC3 staat in de lijst KLAAR van de zware test. Alleen gemeten, niet bekeken.
- **P5: zinnen ten hoogste 15 woorden; geen afkappen; geen interne naam in de kop** (TS1, TS4, O12; BC22 310 → 0):
  - De fout (ook in 0.8.0): een zin noemde de delen twee keer ("Lijm de zijrand van C1 en C2 en zet C1 en C2 tegen A, B2 en B1.", 17 woorden; bij een veelhoek met 12 wanden 34). De pagina kapte een zin af na twee regels.
  - Nieuwe zinnen (nl en en): "Lijm de zijranden van C1 en C2 en zet ze tegen A, B2 en B1." (`beeld.wandenTegen`, `beeld.wandenOp`; één deel: "… en zet hem tegen …"). Vier of meer codes op een rij staan als reeks: "B1–B8" (`reeksen` in `kern/instructie/recept.ts`).
  - Korter gemaakt: `beeld.plaatsVoorAchter` ("Zet de bak op de kast: voor 3,3 mm, achter 2,2 mm van de rand."), `beeld.platenOpVel` ("… op het linnen, 3 mm uit elkaar."; meer dan vijf platen: "Leg de 9 platen op het linnen, …", `beeld.platenOpVelN`), `beeld.strookOver`, `beeld.strookDoor`, `beeld.strookBinnenEvenwijdig`, `beeld.strookBuitenEvenwijdig` ("… 10 mm op elke plaat."), `beeld.strookWand` en `beeld.strookWandN` ("Vouw de strook om naar wand 2, …"), `beeld.losDeel`, `samen.bakkenVerlijmen.uitleg`, `samen.klepScharnier.uitleg`.
  - `teken/stapblad.ts`: de zin onder een beeld wordt niet meer afgekapt na twee regels. Een zin van meer dan twee regels is een fout van de test (BC22).
  - `kern/handleiding.ts`: de kop van een stap voor één lade heet "Lade buiten bekleden – Lade buiten 2" (zoals in de app, K14), niet "vlak.lade2.buiten" (`hkop.buitenVlakNr`, `hkop.binnenVlakNr`, `hkop.binnenOmVlakNr`, `hkop.frontVlakNr`).
  - Alle stapbladen met deze zinnen zijn veranderd (W4). Tests in `tests/h25-skelet.test.ts`. BC22 staat in de lijst KLAAR van de zware test.
  - Meting: BC22 310 → 0, BC12 23 → 3; geen telling gestegen.
  - **Nog niet goed:** BC12 rest 3 (chitsu B: een spleet van 17 of 19 mm staat als maat in het beeld, niet in de zin). De Engelse zinnen zijn niet gemeten (BC22 meet Nederlands). `opsomming` schrijft "en" ook in een Engelse zin (was al zo). De stapbladen zijn alleen gemeten, niet bekeken.
- **P5: één raster per stap** (LY3b, V8, O11; nieuwe controle BC33, A9 van de analyse):
  - De fout: elke pagina van een stap koos haar eigen raster (LY3a). De stap heeft één schaal (SH1a). Een vervolgpagina met minder beelden had dus grote kaders met een kleine tekening.
  - `kern/instructie/camera.ts`: `stapRaster` kiest één raster voor de hele stap: de indeling van de volste pagina, de breedte van de eerste pagina. Elk beeld draagt dat raster (`Beeld.raster`); `teken/stapblad.ts` tekent ermee. Een vervolgpagina met minder beelden heeft lege plaatsen.
  - Regeldocument: nieuwe rij LY3b (H25) en BC33 (tabel van de controles).
  - Nieuwe controle BC33 (`bc33` in `kern/instructie/controle.ts`): de tekening is ten minste 40 % van de breedte of van de hoogte van het tekengebied van haar kader. Tests in `tests/h25-beeldcontrole-081.test.ts`.
  - De stapbladen van een stap met meer dan één pagina zijn veranderd (W4).
  - Meting: BC33 86 (nieuw); geen andere telling veranderd.
  - **Nog niet goed:** BC33 = 86. De rest komt niet door het raster, maar door de ene schaal per stap (SH1a): een klein beeld (de doos dicht, de eerste plaat op de tafel) staat in dezelfde stap als een groot beeld (de kast open, het vel plat ernaast). Voorbeelden: `beeld.klapDicht` (13), `beeld.sluitProef` (13), `beeld.vouwBinnen` (7), `beeld.bodemOpTafel` (12), `beeld.klaarDicht` (6). De vulling is 21 tot 40 %. Dit vraagt een besluit over SH1a.
- **P5: de loep staat op een actiedeel** (SH3d, O10; nieuwe controle BC25 9 → 2):
  - De fout: bij twee actiedelen uit elkaar (de twee uiteinden van de band, bakkentoren 7c) stond de loep op het midden ertussen. De loep toonde alleen de wand.
  - `kern/instructie/camera.ts` (`zetLoep`): ligt het midden op geen van de actiedelen, dan staat de loep op het eerste actiedeel.
  - Nieuwe controle BC25 (`bc25` in `kern/instructie/controle.ts`): in de cirkel van de loep staat een maat of een actiedeel, en de loep is kleiner dan de tekening. Regeldocument: rij SH3d en BC25. Tests in `tests/h25-beeldcontrole-081.test.ts`.
  - De stapbladen van de bakkentoren (stap 7, beeld c) zijn veranderd (W4).
  - Meting: BC25 9 → 2; geen andere telling veranderd. Van de 862 loepen in de matrix zijn 8 bekeken.
  - **Nog niet goed:** BC25 rest 2 (bakkentoren n12, beeld 2a en 3a): de tekening is 15 mm op papier, kleiner dan de loep. De oorzaak is de ene schaal per stap (zie BC33).
  - **Nog niet goed (BC25 meet dit niet):** een loep zonder maat toont vaak alleen een vlak in één kleur (veelhoek 3e en 3i, kraagdoos 4k, veelhoek-opgezet 6b). Een maat van 3,3 mm op schaal 1:6 is in een loep van 4:1 nog 2,2 mm (o2 10b). "Rand tot rand" uit O10 is niet gebouwd: dat vraagt een besluit over SH3 (vergroting ten hoogste 4:1) en BB7 (lange zijde < 30 mm).
- **P5: labels zonder botsing; "op A" in plaats van de rolnaam** (BR1a, BT12; V7, O17):
  - De fout: de rolnaam stond op het midden van het paneel en de code op het midden van het blok, zonder controle ("plaat" over "WL", "bodem" over de pijl). Een later getekend vlak kon over een tekst liggen.
  - `teken/beeld.ts`: één plaatsing voor de codes en de labels, na alle vlakken (BT12). Eerst de codes, dan de labels. Een tekst die een andere tekst of een pijl raakt, schuift binnen haar vlak. Past een label nergens, dan vervalt het.
  - `kern/instructie/bekleden/index.ts` (BR1a, V7): een vel met één hoofdpaneel heeft geen rolnaam meer (`BeeldPapier.kaal`). Op een vel met meer hoofdpanelen (kruis, strook, kast) staat de plaat waar het paneel op komt: "op A", "op B" (`BeeldPapier.op`; nieuwe sleutel `rolkort.op`, nl en en). Een paneel dat al op zijn plaat ligt, heeft geen label.
  - Regeldocument: nieuwe rijen BR1a en BT12. Tests in `tests/h25-tekenen.test.ts`.
  - Alle stapbladen met een vel zijn veranderd (W4).
  - **Nog niet goed:** twee codes die elkaar raken, blijven staan als de code nergens anders past (kraagdoos 4a: "binnenbodem" over "B"). "binnenbodem" is een interne naam als code (O12). Er is geen controle in de zware test die botsende teksten telt. Bekeken: 8 beelden (o2, kraagdoos, bakkentoren).
- **P5: een klein beeld krijgt een eigen schaal** (SH1c, besluit gebruiker 3 dec 2026; BC33 86 → 0, BC25 2 → 0):
  - De fout: een stap heeft één schaal (SH1a). Een klein beeld (de doos dicht, de eerste plaat op de tafel) stond in dezelfde stap als een groot beeld (de kast open, het vel plat ernaast). De tekening vulde 21 tot 40 % van haar kader.
  - `kern/instructie/camera.ts` (`pasCameraToe`): een beeld dat met de schaal van de stap minder dan 40 % van de breedte en van de hoogte van zijn tekengebied vult, krijgt de grootste ronde schaal die in zijn kader past. "Schaal 1:n" staat in het beeld, rechtsonder (zoals SH1b). De grens is `VUL_MIN`.
  - BC33 telt een beeld op schaal 1:1 niet: dat is de grootste schaal van SH1a (o3-vrij 5a: één wand op ware grootte vult 33 %).
  - Regeldocument: nieuwe rij SH1c; BC33 aangevuld. Test in `tests/h25-beeldcontrole-081.test.ts`. BC25 en BC33 staan in de lijst KLAAR van de zware test.
  - De stapbladen met zo'n beeld zijn veranderd (W4): 85 beelden in de matrix.
  - Meting: BC33 86 → 0, BC25 2 → 0; geen andere telling veranderd.
  - **Nog niet goed:** de stapbladen zijn gemeten, niet bekeken. Twee beelden van één stap kunnen nu een verschillende schaal hebben; de lezer ziet dat alleen aan "Schaal 1:n" in het beeld.
- **P5: de vergroting van de loep volgt uit de maat** (SH3e, besluit gebruiker 3 dec 2026; O10 "rand tot rand"):
  - De fout: de loep had ten hoogste 4:1 (SH3). Een maat van 3,3 mm op schaal 1:6 was in de loep 2,2 mm (o2 10b). Een actiedeel tot 30 mm lang (BB7) vulde de loep met één kleur.
  - `kern/instructie/camera.ts` (`zetLoep`): bij een maat is de vergroting het kleinste hele getal van 2 tot 20 waarbij de maat 8 mm op papier is; de maatketting past in de loep (26 mm). In de rand staat bijvoorbeeld "17:1".
  - Een actiedeel zonder kleine maat krijgt alleen een loep als het op 2:1 helemaal in de loep past (korte zijde < 8 mm, lange zijde ≤ 13 mm op papier); de vergroting is dan 2 tot 4. BC7 gebruikt dezelfde grens (`LOEP_DEEL`).
  - `Loep.vergroting` is een getal (was 2, 3 of 4). Regeldocument: nieuwe rij SH3e (vervangt "2:1, 3:1 of 4:1" van SH3 en "< 30 mm" van BB7). Tests in `tests/h25-beeldcontrole-081.test.ts`.
  - Alle stapbladen met een loep zijn veranderd (W4).
  - **Nog niet goed:** bij een hoge vergroting toont de loep de maat op een vlak in één kleur, zonder de randen waartussen de maat ligt (o2 10b: 3,3 mm van de rand; o2 7b: de spleet van 3 mm terwijl de platen nog boven het linnen hangen). De maat is leesbaar; de plaats is niet duidelijker dan eerst. Een klein actiedeel dat achter karton ligt of dezelfde kleur heeft als zijn achtergrond, geeft een loep in één kleur (kraagdoos 4k, veelhoek-opgezet 6b). Bekeken: 8 loepen.
- **P6: het skelet legt geen deel meer klaar** (RC1b, O16; nieuwe controle BC34 6 → 0):
  - De fout: een deel dat niets raakte, kreeg het beeld "Leg … klaar naast het werkstuk". Zo werd de kraag van een kleine kraagdoos niet gebouwd, en het kruis van schotten van O3, D3 en D4 ook niet.
  - Oorzaak 1 (kraagdoos-klein): de spleet tussen de kraagwanden is precies 0,1 mm, de grens van de contactherkenning. Door afronding van de machine was dat soms geen contact. `kern/instructie/geometrie.ts` (`contactVlakken`): de grens is nu 0,1 mm + 0,000001.
  - Oorzaak 2 (kruis): twee schotten met een halve inkeping kruisen elkaar; ze raken elkaar niet met een zijvlak. `kern/instructie/bouwen.ts`: het tweede schot schuift van boven in de inkeping van het eerste, zonder lijm. Nieuwe zin `beeld.kruisSchuif` (nl en en): "Schuif SL1 van boven in de inkeping van SK1."
  - `bouwen.ts`: een groep die nog niets raakt, wacht tot een latere groep geplaatst is (RC1b a).
  - `kruisMetInkeping` staat nu in `geometrie.ts` (was `controle.ts`). BC4 telt een schot dat door zijn inkeping schuift niet als botsing (zoals BC3b).
  - Nieuwe controle BC34 (`bc34`): geen beeld "klaarleggen" buiten de middendriehoek van D2. Regeldocument: rij RC1b en BC34. Tests in `tests/h25-skelet.test.ts`. BC34 staat in de lijst KLAAR.
  - Veranderde stapbladen (W4): kraagdoos-klein stap 5; o3-kruis stap 5 en 18; d3-vakken stap 3; d4-kruis stap 3.
  - Meting: BC34 6 → 0, BC23 503 → 497, BC31 7 → 8; geen andere telling veranderd.
  - **Nog niet goed:** BC31 +1 (kraagdoos-klein 5b): de eerste kraagwand staat alleen op zijn rand van 92 mm² terwijl de korte wanden komen (5a had die fout al). De schotten van O3, D3 en D4 hebben geen bekleedstap; het regeldocument (H12.6) zegt dat een schot bekleed is als het kruis in elkaar schuift. Dat is niet onderzocht. De nieuwe beelden zijn gemeten, niet bekeken.
- **P6: de sluiting en het lusje tonen de binnenkant** (S5a, SU2b, KH4a; O15):
  - De fout: het beeld "Lijm de uiteinden … aan de binnenkant vast" toonde de buitenkant. De uiteinden van de band bestonden niet in de tekening.
  - Besluit gebruiker (3 dec 2026), nieuwe regel S5a: elk uiteinde van de band van de lus ligt 15 mm plat op de binnenkant, van zijn snede af. Een uiteinde stopt bij de rand van de plaat.
  - `kern/instructie/overig.ts` (`uiteindeBinnen`): het beeld "binnen vastlijmen" van de sluiting en van het lusje heeft de uiteinden op de binnenkant als actiedeel; de lijm staat op de plaat. Het lusje: 15 mm naar boven en 15 mm naar beneden vanaf de snede (BV3).
  - `kern/instructie/camera.ts` (KH4a, `Beeld.vanBinnen`): toont de camera van de groep de uiteinden niet voor 60 %, dan krijgt dit ene beeld een andere camera. Er komt geen tweede beeld "van achter" bij.
  - `kern/instructie/stappen.ts`: zit de lus op een plaat van een ander onderdeel (bakkentoren), dan blijft de stap in de stand van het recept (het hele werkstuk, dicht). Eerst stond de lus in een andere stand dan zijn plaat: de sneden, de lus en de pen stonden op verschillende plaatsen.
  - Regeldocument: rijen S5a, SU2b en KH4a. Tests in `tests/h25-skelet.test.ts`.
  - Veranderde stapbladen (W4): elke stap "sluiting" (beeld c; bij de bakkentoren alle beelden van de stap) en elke stap "lusje" (beeld c).
  - Bekeken: bakkentoren-std 7, o4-std 9, chitsu-A-std 4, o5-std 9.
  - Meting: BC2 22 → 21, BC2b 1 944 → 1 906, BC3x 428 → 427; geen controle van de lijst KLAAR veranderd. BC2b bij de bakkentoren +1 per geval (het beeld van binnen door doorzichtige wanden).
  - **Nog niet goed:** de bakkentoren is dicht terwijl de uiteinden binnen vastgelijmd worden; het beeld toont de binnenkant door doorzichtige wanden. Op een smalle rug (chitsu) is een uiteinde 5 mm lang, niet 15. De richting van de uiteinden van het lusje (naar boven en naar beneden) staat niet in het regeldocument van vóór deze wijziging; dat is een keuze van de bouwer, nu vastgelegd in SU2b.
- **P7: alle gevallen opnieuw; meting na plan 0.8.1** (geen wijziging in de app):
  - Alle 126 gevallen van de matrix zijn gerenderd naar `docs/0.8.1/p7` (PDF, SVG, PNG per stap, contactbladen; niet in git). De renders van de analyse in `docs/0.8.1/analyse` zijn niet veranderd.
  - De automatische controle van de analyse (`scripts/analyse-controle.ts`, ongewijzigd) op de nieuwe beelden: 7 087 beelden, 4 240 uitkomsten (0.8.0: 7 018 beelden, 5 154). Uitkomst: `docs/0.8.1/p7/controle.md`.
  - Op 0: A1 (was 7), A4 (80), A8 (379), BC3 (174). Lager: A9 88 → 1, A3 1 579 → 1 179, BC12 23 → 3, BC15 6 → 5.
  - **Niet beter:** A2 626 → 650, A5 1 685 → 1 868, A10 467 → 484, BC2 12 → 21, BC10 18 → 18, A6 5 → 5, A7 4 → 4, N45 1 → 1 (bakkentoren-groot: de export stopt in stap 13), BC8 0 → 1 (chitsu-B-klein 4e).
  - **De rode tests bij de oorzaken** (`ANALYSE081=oorzaken`): 2 groen, 5 rood (O1b, O2, O2b, O4, O5). O4 liep tegen de tijdgrens van 5 s; de andere vier zijn echte uitkomsten.
  - Niet gedaan: de visuele controle van alle bladen en de blinde lezer.
- **P7: twee rode tests van de analyse hersteld** (O2: BR6b; O5: HM2b):
  - O2, de fout: een strook binnenlinnen en de bekleding van een kraag kregen de zin "Vouw vel … losjes voor en laat het in de opening zakken". Die vlakken hebben geen opening. `kern/instructie/bekleden/index.ts`: voor de vlaktypen binnenlinnen, kraag en kast-binnen de nieuwe zin `beeld.velBovenPlaats` (nl en en): "Vouw vel P3 losjes voor en houd het boven zijn plaats." Regeldocument: rij BR6b. Tests in `tests/h25-bekleden.test.ts`.
  - O5, de fout: de export van een bakkentoren 220 × 180, 6 bakken, H 360 stopte in stap 13 ("geen vrije baan"). De pen aan zijn lipje hangt voor de open kant van helft A, op de hoogte van laag 3. `kern/instructie/samenvoegen.ts` (`lagenVerlijmen`): is er geen baan die ook de band vrij laat, dan tellen lipje, pen en lus niet als hindernis (linnen band buigt opzij). Regeldocument: rij HM2b. Test in `tests/h25-samenvoegen.test.ts`.
  - Veranderde stapbladen (W4): het beeld "vel voorgevouwen" van elke strook binnenlinnen en elke kraag (alleen de zin); bakkentoren-groot stap 13 en verder (bestond niet).
  - Meting: N45 1 → 0. BC4 0 → 2 (bakkentoren-groot: de bak gaat in zijn baan door de pen; dat is de uitzondering van HM2b, de controle kent haar niet). Geen andere telling veranderd. Alle 2 348 tests groen.
  - Rode tests bij de oorzaken: 5 groen, 2 rood. O4 was al goed (0 zinnen te lang); de test liep in P7 tegen de tijdgrens van 5 s.
  - **Nog rood, niet hersteld:** O1b en O2b meten `panelen()` (`bekleding/vouwreeks.ts`) en `RECEPTEN` (`bekleden/index.ts`). De app gebruikt die twee niet meer; de tekening telt panelen met BC18 (grens 35, besluit P2; 0 fouten). De tests zijn dus verouderd, niet de app. Voorstel: `panelen()` en `RECEPTEN` verwijderen en de twee tests laten vervallen. Dat is niet gedaan (scripts van de analyse ongewijzigd).
- **P7: blinde lezer opnieuw** (geen wijziging in de app; uitkomst in `docs/0.8.1/p7/blinde-lezer.md`, niet in git):
  - Zes lezers zonder context, 346 beelden zonder zin (dezelfde steekproef als de analyse, op de beelden van na plan 0.8.1).
  - Gelijk 190, verschil 29, onduidelijk 127: 45 % met een verschil of onduidelijk (0.8.0: 47 % van 331).
  - Per soort, met verschil of onduidelijk: samenvoegen 32 % (was 40 %), scharnier 33 % (was 23 %), sluiting 83 % (was 100 %), bekleden 47 % (was 43 %).
  - Sluiting: 8 van 48 gelijk (was 0). In elk beeld "binnen vastlijmen" leest de lezer nu "aan de binnenkant" (O15). De proef "Sluit de doos" heeft geen pijl en is in elk geval onduidelijk.
  - Wat de lezers het vaakst onduidelijk noemen: een deel zonder code (40), geen pijl of symbool (33), welk deel het is (25), een maat (20).
  - **Niet gehaald:** het doel van plan 0.8 was 0 verschillen. Een zin met "Onduidelijk" telt als onduidelijk, ook als alleen een code ontbreekt. Het oordeel gelijk of verschil is van één beoordelaar en niet nagekeken.
- **P7: naam bij het actiedeel zonder code** (BT13; blinde lezer, grootste groep "deel zonder code", 40 beelden):
  - De fout: de zin noemt "vel P4", "het lusje", "de band", "de strook"; op de tekening stond bij dat deel geen naam.
  - `kern/instructie/stappen.ts`, `overig.ts` (`Beeld.actieNaam`): een vel als actiedeel draagt zijn P-code; de strook van een scharnier "strook"; de band, het lusje en het lipje hun naam.
  - `teken/beeld.ts`: de naam staat op het grootste zichtbare stuk van het actiedeel als hij past en niets raakt; anders ernaast met een dunne lijn in de actiekleur. `teken/stapblad.ts` geeft de tekst.
  - Nieuwe teksten: `rolkort.band`, `rolkort.lusje`, `rolkort.lipje` (nl, en).
  - Regeldocument: rij BT13. Tests in `tests/h25-tekenen.test.ts`.
  - Veranderde stapbladen (W4): elk beeld met een vel, een scharnierstrook, de band, het lusje of het lipje als actiedeel.
  - Bekeken: o5-std 9, o4-std 9, o3a-std 7, d4-std 4.
  - **Nog niet goed:** de naam naast het deel staat soms op een rand van een plaat (d4-std 4e, 4f). De blinde lezer is niet opnieuw gedraaid.
- **P7: blinde lezer, ronde 2** (na BT13; geen wijziging in de app; uitkomst in `docs/0.8.1/p7/blinde-lezer.md`, ronde 1 in `blinde-lezer-run1.md`, niet in git):
  - Dezelfde 346 beelden, zes nieuwe lezers. Gelijk 220 (was 190), verschil 32 (was 29), onduidelijk 94 (was 127): 36 % met verschil of onduidelijk (ronde 1: 45 %; 0.8.0: 47 %).
  - Per soort: samenvoegen 35 % (was 32), scharnier 29 % (was 33), sluiting 52 % (was 83), bekleden 35 % (was 47).
  - "Deel zonder code" als reden: 3 beelden (was 40). Van de 23 beelden die in ronde 1 onduidelijk waren door een deel zonder code, zijn er nu 15 niet meer onduidelijk.
  - **Nog niet goed:** geen pijl of symbool 33 beelden (onder andere 6 keer "Sluit de doos"); maat niet te begrijpen 17 beelden (onder andere 6 keer de 4 mm van "de lus staat 4 mm hoog"). 12 keer leest de lezer "schuif in" bij "Zet de lade/kap/het deksel voor vak N"; 5 keer leest hij "meet na" of "draai om" bij "Schuif helemaal in". De naam P17 is 2 keer als "P 7" gelezen (d2-std 7b, 7d). Twee lezers van twee ronden verschillen ook zonder wijziging; een deel van het verschil is toeval. Het oordeel is van één beoordelaar.
- **P7: zin, pijl en maat tonen de handeling** (HM6b, SU2c, SU2d; blinde lezer ronde 2):
  - HM6b: de zin bij de lade vóór haar vak is "Schuif de lade in vak n" (was "Zet de lade voor vak n"; de lezer las 12 keer "schuif in"). Engels: "Slide … into compartment n". Het beeld "helemaal in" heeft per richting een pijl naar het vak (`kern/instructie/samenvoegen.ts`).
  - SU2c: de maat "de lus staat 4 mm hoog" staat op de getekende lus. Eerst stond zij op de eindplaats, onder de plaat; de loep toonde alleen linnen met een maat (`kern/instructie/overig.ts`).
  - SU2d: de proef "Sluit de doos: de lus gaat over de pen" heeft per lus een pijl naar de lus.
  - Regeldocument: rijen HM6b, SU2c, SU2d. Tests in `tests/h25-sluiting.test.ts`.
  - Veranderde stapbladen (W4): elke stap "sluiting" (beeld b en e) en elke stap met een lade, kap of deksel die schuift (zin van het eerste beeld, pijl in het laatste).
  - Meting (app-controles): BC23 497 → 440; de andere controles gelijk. Fixture `rood-081.json` bijgewerkt.
  - Bekeken: o4-std 9 en 16, d7-std 15.
  - **Nog niet goed:** de aanslagmaten "voor 3,3 mm, achter 2,2 mm" staan in de loep zonder rand (6 beelden in de blinde lezer); lijmbeelden zonder arcering (6); de codes van de bakkentoren staan over elkaar (10). De blinde lezer is na deze wijziging niet opnieuw gedraaid.
- **P7: tekst, lijm en maat op een zichtbare plaats** (BT12a, N40a, SH3f; blinde lezer ronde 2):
  - BT12a: sinds BT12 (P5) stonden de codes ná alle vlakken; daardoor stond ook de code van een bedekt deel in het beeld (de gesloten bakkentoren: WK, WL en DD door elkaar; een dichte doos: de codes van de platen binnenin op het deksel). Een code of label staat nu alleen op een stuk dat te zien is (`teken/beeld.ts`).
  - N40a: de lijmstrook onder de dekselbak lag onder de linnen inslag van de kast en was niet te zien. De arcering staat nu ook boven vast papier op het vlak.
  - SH3f: de aanslagmaat "voor" lag achter de bak die boven zijn plaats hangt; de loep toonde de binnenkant van de bak met een maat. De loep staat nu op een maat die te zien is (`kern/instructie/camera.ts`, `maatBedekt`).
  - Regeldocument: rijen BT12a, N40a, SH3f. Tests in `tests/h25-tekenen.test.ts`.
  - Veranderde stapbladen (W4): elk beeld waar een deel achter een ander deel ligt (minder codes); de lijmbeelden van een bak of dekselbak op de kast; de beelden "Zet … op de kast: voor …, achter …".
  - Bekeken: bakkentoren-std 13, o2-std 10, o3-std 10, o3a-std 10 en 11.
  - **Nog niet goed:** in o2-std 10b staat de maat 2,2 op de linnen strook bij de rug; de rand van de bak is in de loep niet te zien, want de bak hangt boven zijn plaats. Ligt elke aanslagmaat achter het actiedeel (o5-klein 6a, d2-klein 8a), dan blijft de maat verborgen: de maat naar het beeld "aandrukken" verplaatsen is geprobeerd, maar de zin daar noemt de maat niet (TS3, BC12 3 → 5). Voorstel: een zin met de maat in dat beeld ("Meet na: voor 20 mm."); dat is een keuze van de gebruiker.
  - Meting (matrix, 132 gevallen): geen verandering in de tellingen.
- **P7: blinde lezer, ronde 3** (na HM6b, SU2c, SU2d, BT12a, N40a, SH3f; geen wijziging in de app; uitkomst in `docs/0.8.1/p7/blinde-lezer.md`, ronde 2 in `blinde-lezer-run2.md`, niet in git):
  - Dezelfde 346 beelden, zes nieuwe lezers, letterlijk de opdracht van ronde 2. Gelijk 261, verschil 17, onduidelijk 68: **25 %** met verschil of onduidelijk (ronde 2: 36 %; ronde 1: 45 %; 0.8.0: 47 %).
  - Per soort: samenvoegen 12 % (was 35), scharnier 12 % (29), sluiting 52 % (52), bekleden 30 % (35).
  - Redenen "onduidelijk": wat de maat meet 19, geen pijl of symbool 18, deel zonder code of code bedekt 12, sluiten en band 10, lijmsymbool zonder lijmvlak 5, overig 4.
  - **Voorbehoud:** één lezer (pakket 4: chitsu B en C, bakkentoren) schreef 33 van de 68 keer "Onduidelijk". Een eerste poging met een anders geschreven opdracht gaf 12 %; die telt niet mee. Het verschil tussen lezers is dus groot; het oordeel "gelijk of verschil" is van één beoordelaar.
  - **Nog niet goed:** de sluiting (snede, band, lipje, lus over de pen); "Leg vel … en wrijf het glad" zonder pijl; de maat in de loep zonder de twee randen waartussen zij geldt.
- **P7: pijl bij een vel dat op zijn plaats ligt** (HM6c; blinde lezer ronde 3, "geen pijl of symbool", 18 beelden):
  - De fout: de beelden "Leg vel … op …, op de merktekens, en wrijf het glad" en "Leg het begin van de strook tegen …" toonden alleen het vel op zijn plaats; de lezer zag geen handeling.
  - `kern/instructie/bekleden/index.ts`: een rechte pijl van buiten, haaks op het vlak, tot op het vel; niet op het midden (daar staat de code).
  - Regeldocument: rij HM6c. Test in `tests/h25-tekenen.test.ts`.
  - Veranderde stapbladen (W4): elk beeld "Leg vel … op …" en "Leg het begin van de strook …".
  - Bekeken: bakkentoren-std 8, o2-std 3, d3-std 6.
  - Meting (matrix, 132 gevallen): BC23 440 → 24; geen andere telling verandert.
- **P7: aanslagmaat in het beeld waar zij te zien is** (SH3g; open punt van BT12a/SH3f):
  - De fout: in o5-klein 6a en d2-klein 8a hangt de legplank boven de romp en ligt de maat "20 mm van de achterrand" achter de wand; de maat was niet te zien.
  - `kern/instructie/camera.ts`: de maat staat nu in het volgende beeld (aandrukken), waar zij te zien is. De zin van dat beeld noemt de maat (TS3).
  - Nieuwe tekst: `beeld.aandrukkenMeet` (nl: "Druk {actie} aan en meet na: {maten}. Laat drogen onder een gewicht."; en: "Press {actie} down and check: {maten}. Let it dry under a weight.").
  - Regeldocument: rij SH3g. Tests in `tests/h25-tekenen.test.ts`.
  - Veranderde stapbladen (W4): o5-klein 6a en 6b, d2-klein 8a en 8b. Bekeken: o5-klein 6.
  - Meting (matrix, 132 gevallen): geen verandering in de tellingen (BC12 blijft 3).
- **P7: band en lipje komen haaks op de plaat** (SU2e; blinde lezer ronde 3, sluiting):
  - De fout: in de bakkentoren kwam de band van boven de toren, langs de rand van WL naar beneden; ook het lipje gleed langs de rand, en de twee lipjes lagen op één lijn (de lezer zag één lipje). De vrije baan van HM2 koos "omhoog" omdat die baan vrij is.
  - `kern/instructie/overig.ts`: de band komt haaks op de plaat met de sneden (15 mm voor zijn plaats); het lipje komt haaks op de plaat met de pen. Alleen als die baan vrij is; anders de baan van HM2.
  - Regeldocument: rij SU2e. Tests in `tests/h25-sluiting.test.ts`.
  - Veranderde stapbladen (W4): de beelden "Haal de band door de sneden" en "Lijm het lipje met de pen" van de bakkentoren (alle varianten). Chitsu en o4 veranderen niet (de baan was al haaks).
  - Bekeken: bakkentoren-std 7, o4-std 9, chitsu-B-std 4.
  - Meting (matrix, 132 gevallen): geen verandering in de tellingen.
  - **Nog niet goed (sluiting):** de lezer weet zonder zin niet wat de maten 6, 10, 4 en 24 mm meten; de plaats van de sneden op de plaat heeft geen maat; het beeld "Sluit de doos" toont alleen een pijl naar de lus. In chitsu 4e is de sluiting pas in het beeld "van achter" te zien. In o4 9b komt de band van onder de liggende kast.
- **P7: proef van de sluiting met eigen camera; "meet na" bij de sneden** (SU2f; blinde lezer ronde 3, sluiting):
  - De fout: de proef "Sluit de doos" kreeg de camera van de beelden a–d (de kast open en plat). In chitsu was de sluiting dan niet te zien; er volgde een extra beeld "van achter".
  - `kern/instructie/overig.ts`: de proef heeft een eigen cameragroep. Het beeld "sneden" heeft het symbool meet na (S7: de plaats van de lus is een "meet na"-maat).
  - Regeldocument: rij SU2f. Tests in `tests/h25-sluiting.test.ts`.
  - Veranderde stapbladen (W4): de stap sluiting van elke doos met een sluiting (symbool bij a; camera van e; chitsu: één beeld minder).
  - Bekeken: chitsu-B-std 4, o4-std 9, bakkentoren-std 7.
  - Meting (matrix, 132 gevallen): BC2b 1906 → 1893; geen andere telling verandert.
  - **Niet gedaan (sluiting):** een maat voor de plaats van de sneden (S7 zegt: meet na, na de proefvouw). Wat de maten 6, 10, 4 en 24 mm meten, staat in de zin, niet in de tekening. In o4 9b komt de band van onder de liggende kast.
- **P7: blinde lezer, ronde 4** (na HM6c, SH3g, SU2e, SU2f; commit 78742a5):
  - Zelfde 346 beelden, zes nieuwe lezers, letterlijk de opdracht van ronde 2. Rapport: `docs/0.8.1/p7/blinde-lezer.md` (niet in git).
  - Uitkomst: gelijk 257, verschil 19, onduidelijk 70 = 26 % met verschil of onduidelijk (ronde 3: 25 %, ronde 2: 36 %, ronde 1: 45 %, 0.8.0: 47 %).
  - Per soort: samenvoegen 14 % (was 12 %), scharnier 15 % (12 %), sluiting 67 % (52 %), bekleden 24 % (30 %).
  - **Geen verbetering ten opzichte van ronde 3.** De meting is grof: 30 beelden waren in ronde 3 onduidelijk en nu niet, 32 beelden andersom, 38 in beide rondes. Een verschil van enkele procenten tussen twee rondes zegt niets.
  - Blijft bij de sluiting in beide rondes: wat de maat 4 mm bij de lus en 24/25 mm bij het lipje meet, hoe lus en pen in elkaar gaan, de lengte van de snede, of het lusje door de snede gaat.
  - Voorbehoud: oordeel van één beoordelaar; de lezers stonden halverwege stil (limiet) en gingen daarna verder; een fout aantal sneden telt in deze ronde als verschil (4 beelden).
- **P7: sluiting en lusje na blinde lezer ronde 4** (SU2g, SU3c, SU3d, SH3h):
  - SU2g: het beeld "sneden" heeft bij twee lussen het symbool herhaal "× 2". De loep toont de sneden van één lus; lezers lazen 2 sneden, de zin zegt 4.
  - SU3c: het beeld "snede in het front" toont de lengte van de snede (6 mm) als hoofdmaat, met de loep op de snede. De plaats vanaf de rand blijft als gewone maat in het beeld.
  - SU3d: het lusje komt haaks op het front, van buiten (was: van boven langs de wand). Het beeld heeft zijn eigen groep en dus zijn eigen camera; de camera van de andere beelden van de lade verandert niet.
  - SH3h: de proef "Sluit de doos" heeft een loep (2:1 tot 4:1) op één lus met zijn pen en lipje (`Beeld.loepDelen`, `camera.ts`).
  - Regeldocument: rijen SU2g, SU3c, SU3d, SH3h. Tests in `tests/h25-sluiting.test.ts`. Beeldcontrole (`rood-081.json`) ongewijzigd.
  - Veranderde stapbladen (W4): sluiting (chitsu A/B/C, o4, bakkentoren: beelden "sneden" en "sluit de doos") en lusje (o3, o4, o5, d2, d6: beelden "snede" en "lusje door de snede").
  - Bekeken: o3-std 14, chitsu-A-std 4.
  - Geprobeerd en teruggedraaid: de lus als geest op zijn eindplaats met de maat 4 mm. De geest is in de loep (20:1) niet te zien; de maat hing dan los boven de plaat.
- **P7 afgesloten; open punten (bekend gebrek):**
  - De blinde lezer is na deze wijzigingen niet opnieuw gedraaid. Stand ronde 4: 26 % (sluiting 67 %).
  - Sluiting: wat de maat 4 mm bij de lus meet en wat de maat 24/25 mm bij het lipje meet, staat alleen in de zin.
  - o3-std 14b: de naam "lusje" staat voor een deel achter de loep.
  - o4-std 9b: de band komt van onder de liggende kast. Bakkentoren 7d: het lipje begint 127 mm van zijn plaats.
  - o2-std 10b: de maat 2,2 mm staat op de linnen strook.
  - De zin "Schuif … in vak 1" bij een deksel of kap (bakkentoren-d5 16a, d7 15a, 15b): de lezer leest "over", niet "in vak".
  - Scharnier, buitenstrook om de rand (d2 5e/5f, d4 4e/4f): de lezer wijst een andere plaats aan.
- **P7: visuele controle van alle bladen opnieuw** (geen wijziging in de app; uitkomst in `docs/0.8.1/p7/fouten.csv`, `fouten.md`, `top50.md`, `per-template.md`, niet in git):
  - Alle 131 gevallen opnieuw gerenderd (7 475 beelden). Vijftien lezers, dezelfde opdracht en dezelfde groepen als in de analyse (groep 1: 22 gevallen op volle grootte; groep 2: 75; groep 3: 34 op het contactblad).
  - Uitkomst: 2 320 regels op 1 590 beelden; ernst 3: 401, ernst 2: 1 391, ernst 1: 528. Analyse 0.8.0: 2 170 regels op 1 473 beelden (126 gevallen, 7 018 beelden); ernst 3: 547, ernst 2: 1 233, ernst 1: 390.
  - Ernst 3 per template, 0.8.0 → nu: kraagdoos 43 → 49, o1 28 → 30, o2 34 → 12, o3a 32 → 22, o3 59 → 24, o4 31 → 21, o5 21 → 18, chitsu 50 → 28, bakkentoren 50 → 40, d2 24 → 39, d3 26 → 32, d4 48 → 14, d6 8 → 7, d7 23 → 3, veelhoek 70 → 62.
  - Per soort, 0.8.0 → nu: plaatsing 293 → 339, kijkhoek 163 → 112, kleur 172 → 205, vouwreeks 421 → 361, scharnier 45 → 75, sluiting 18 → 38, tekenvolgorde 52 → 32, tekst 378 → 448, opmaak 514 → 617, constructie 114 → 93.
  - **Niet gehaald:** het totaal is niet lager. Minder ernstige fouten (547 → 401), meer lichte. Slechter in ernst 3: kraagdoos, o1, d2, d3.
  - Ernstige fouten die terugkomen: de lade schuift door de dichte kast of dekselbak (o3 16a, o4 16a); T ligt als deksel op de romp (o3, o4 2e); de strook binnenlinnen ligt dwars op de spleten en de scharnierstrook onder de platen (sjabloongevallen o2, o3a, o3, o4, chitsu); een kruis van schotten zonder sleuf; een vel rechtop door de tafel (o1, o5, d4, d6, veelhoek); de veelhoek: vel als rechte band door de wanden (4b); een bak hangt los in de helft (bakkentoren-d5 12b); de zin "Vouw de flap van de flap om de hoek" (kraagdoos 4k); bij lade 2 en 3 is de lade al bekleed (d2-per-lade 16, 17).
  - **Voorbehoud:** het zijn andere lezers dan in de analyse en de telling hangt af van hoe streng een lezer is; 714 regels zijn `zeker = nee` (contactblad of niet op volle grootte bekeken); de lezers stopten en hervatten door een limiet. De steekproef van de analyse (19,4 %) is niet herhaald. Zelf nagekeken: 6 regels van ernst 3 uit een vaste steekproef; 5 kloppen, 1 klopt voor een deel (o5-klein 6b). De twee tellingen zijn dus een richting, geen maat.
- **P8: ernstige fouten uit de visuele controle hersteld** (keuze gebruiker, 4 dec 2026: punten 1, 2, 7 en 10 van het overzicht):
  - **HM4d, lade in een open doos** (o3 16a, o4 16a, d2 18a). De fout: de lade schoof door de dichte dekselbak, klep of deur. `kern/instructie/samenvoegen.ts`: staat een deel aan een scharnier vóór het vak, dan staat de doos in de stap "Lade passen" open. Het beeld "van achter gezien" vervalt daar waar het niet meer nodig is (o4-klein, o4-kruis, o4-lade-vakken, o4-kruis-lade, d2-klein, d2-deellijn).
  - **RC2a, T tussen de wanden** (o3 en o4, 2e). De fout: zin "Lijm T plat op RZ2, RZ1, RV en RA" en T als een deksel op de romp. `kern/instructie/bouwen.ts`: nieuwe zin `beeld.plaatTussen` "Lijm T tussen de wanden, 45,5 mm onder de bovenrand.", de maat op de buitenhoek vooraan, T begint 15 mm boven de wanden.
  - **HM4e, hoogte van een bak in zijn helft** (bakkentoren, stap "Bakken verlijmen"). De fout: een bak hing in zijn helft zonder maat. Nieuwe zin `beeld.laagInHoog` "Lijm bak 2 in helft B, 63 mm boven de tafel." met de maat onder de bak. Een bak die op een plaat rust, houdt de oude zin.
  - **Zinnen:** BR7d: "Vouw de flap van de flap om de hoek" bestaat niet meer (kraagdoos 4k: "Vouw de flappen van de omslag om de hoek en wrijf aan."). TS3b: "Leg lade1.SK1 plat op het vel" is "Leg SK plat op het vel" (o4-lade-vakken, o4-kruis-lade). BR7e: o3a-klein noemde wand 2 tot en met 6 bij drie wanden; een paneel onder of boven de baan van de strook is nu omslag. Dezelfde fout bij de veelhoek met kraag ("wand 15" bij acht wanden) is daarmee ook weg. KH2d: "22 mm van de achterrand" (d2-klein) en "20 mm" (o5-klein) was de hoogte van het vak; nu "2 mm van de achterrand", zoals het standaardgeval. WS4a: een bak zonder deksel, scharnier of lade: "Klaar: de bak." (o1, veelhoek zonder deksel; 17 gevallen).
  - Nieuwe teksten (nl, en): `beeld.plaatTussen`, `beeld.laagInHoog`, `beeld.klaarBak`.
  - Regeldocument: rijen HM4d, RC2a, HM4e, KH2d, TS3b, BR7d, BR7e, WS4a. Tests in `tests/h25-samenvoegen.test.ts` (12 nieuwe) en `tests/h25-tekenen.test.ts`.
  - **Veranderde test:** het voorbeeld van SH3g (o5-klein, "meet na: 20 mm") was zelf de fout van KH2d. Die test is vervangen door een test van KH2d. Geen geval van de matrix heeft nu nog een verplaatste maat; het mechanisme van SH3g staat nog in `camera.ts`, zonder voorbeeld. De test "bakkentoren 220 × 180" (HM2b) heeft een tijdgrens van 20 s (alleen 2 s; in de volle reeks meer dan 5 s).
  - Beeldcontrole (`rood-081.json`): BC2 21 → 19 (d2), BC2b 1 893 → 1 886 (o3a, veelhoek). Geen telling hoger. Alle 2 385 tests groen, typecontrole 0 fouten.
  - Veranderde stapbladen (W4): o3 en o4 stap 2 (T) en "Lade passen"; d2 "Lade passen"; bakkentoren "Bakken verlijmen"; kraagdoos 4k; o4-lade-vakken en o4-kruis-lade 16b; o3a-klein 6; veelhoek-kraag en veelhoek-kraag-vgroef 8; d2-klein 8, o5-klein 6; "Klaar" van o1 en veelhoek zonder deksel.
  - Bekeken: o3-std 2e en 16a, o4-std 16a, d2-std 18a, bakkentoren-d5 12b, bakkentoren-std 13c, o3a-klein 6f, veelhoek-kraag 8k.
  - **Nog niet goed:** bakkentoren-std 13c: de bak komt van onder en de maat van de hoogte staat in de loep op de bodem van de bak. De hoogte van een legplank boven de bodem staat in geen beeld (ook niet in het standaardgeval). De visuele controle en de blinde lezer zijn na P8 niet opnieuw gedraaid.
- **Release 0.8.1: bouw in GitHub** (geen wijziging in de app):
  - De eerste bouw van de tag v0.8.1 mislukte: vijf tests van plan 0.8.1 (`tests/h25-sluiting.test.ts` vier, `tests/h25-skelet.test.ts` één) haalden op windows-latest de tijdgrens van 5 s niet. Lokaal duren zij 1 tot 1,6 s. Geen test gaf een fout antwoord.
  - `vitest.config.ts`: `testTimeout` 20 s. De twee testbestanden maken elk model één keer.

## Analyse 0.8.1 – 1 december 2026

Analyse van de handleidingen van Boxbuilder 0.8.0 (branch `analyse-0.8.1`). De code van de app is niet veranderd. De documenten staan in [docs/0.8.1/analyse](docs/0.8.1/analyse/).

- **Matrix** ([matrix.md](docs/0.8.1/analyse/matrix.md), `scripts/analyse-matrix.ts`): 126 gevallen. Per template: de standaardkaart, elke optie die de constructie verandert (schakelaars, keuzes, vakindeling, papiersjabloon, bekleedmethode, sluiting, per bak, per lade, vrije modus), één klein en één groot geval, de fixtures van 0.8 en 0.6 en de exports uit `boxbuilder.dev\`.
- **Renders** (`scripts/analyse-renders.ts`, `tests/analyse-081-renders.zwaar.test.ts` met `ANALYSE081=renders`): per geval de PDF, het beeldmodel per beeld (JSON), elk beeld als SVG en een index. Het script roept dezelfde functies aan als de app (`berekenTemplate` → `maakHandleidingVan` → `maakPdf`). Een beeld is een uitsnede van de pagina die de app maakt; het script tekent zelf niets.
- **PNG en contactbladen** (`scripts/analyse-png.cjs`): elk beeld als PNG van 1600 px breed, één contactblad per geval. Met Playwright en de Edge van Windows (de Chromium van Playwright is op deze machine niet gedownload). Geen nieuwe bibliotheek.
- **Cijfers** (`scripts/analyse-cijfers.cjs` → [cijfers.md](docs/0.8.1/analyse/cijfers.md)): pagina's, stappen, beelden en rekentijd per geval; het aantal beelden dat niet gelijk is aan een beeld van een eerder geval.
- **Gelijkheid met de app** (`tests/ui/analyse-081-export.spec.ts` met `ANALYSE081=1`, `scripts/analyse-vergelijk.cjs`): vier PDF's via de knoppen van de gebouwde app (o2, d7, kraagdoos, bakkentoren) zijn gelijk aan de PDF's van het script: aantal pagina's, tekens per pagina, aantal paden per pagina ([vergelijking](docs/0.8.1/analyse/vergelijking/)).
- **Automatische controle** (`scripts/analyse-controle.ts`, `tests/analyse-081-controle.zwaar.test.ts` met `ANALYSE081=controle`, `scripts/analyse-controle-samen.cjs`): de beeldcontrole van de app (BC1–BC16, ongewijzigd) en tien nieuwe controles A1–A10 op alle 126 gevallen; uitkomsten in [controle.csv](docs/0.8.1/analyse/controle.csv) (5308 regels) en de telling in [controle.md](docs/0.8.1/analyse/controle.md). De vaste eisen van de app zijn buiten de standaardkaarten niet groen: BC2 12, BC3 174, BC10 18, BC12 23, BC15 6, en één export die stopt (N45).
- **Visuele controle** (`scripts/analyse-kijklijst.cjs` → [kijklijst.md](docs/0.8.1/analyse/kijklijst.md); stapbladen en blinde beelden met `STAP=1` en `BLIND=…` in `scripts/analyse-png.cjs`; de opdracht voor de lezers in [visueel/OPDRACHT.md](docs/0.8.1/analyse/visueel/OPDRACHT.md)).
- **Fouten** (`scripts/analyse-fouten.cjs` → [fouten.csv](docs/0.8.1/analyse/fouten.csv), [fouten.md](docs/0.8.1/analyse/fouten.md)): 15 lezers, 2170 regels op 1473 beelden, 547 met ernst 3. Steekproef door de hoofdsessie: 422 regels (19,4 %) op 22 stapbladen, 421 juist, 0 onjuist. De tabellen [top50.md](docs/0.8.1/analyse/top50.md) en [per-template.md](docs/0.8.1/analyse/per-template.md) met `scripts/analyse-rapportdelen.cjs`.
- **Blinde lezer** (`scripts/analyse-blind.cjs` → [blinde-lezer.md](docs/0.8.1/analyse/blinde-lezer.md)): 331 beelden zonder zin, 6 lezers: 174 gelijk, 33 verschil, 124 onduidelijk; sluiting en lusje 0 van 48 gelijk.
- **Oorzaken** (`tests/analyse-081-oorzaken.zwaar.test.ts` met `ANALYSE081=oorzaken`; rode tests, niet in `npm test` en niet in CI): zeven tests die de fout van 0.8.0 tonen, met de metingen in [oorzaken-metingen.json](docs/0.8.1/analyse/oorzaken-metingen.json) (o.a. vel P5 van D7: 218 panelen; zonder de 18 korte vouwlijnen van de boog: 10).
- **Rapport**: [rapport.md](docs/0.8.1/analyse/rapport.md): werkwijze en grenzen, de kern (BR1 van plan 0.8 is niet gebouwd: de panelen, de plaats en de rol van een vel komen nog uit de geometrie), 17 oorzaken met bestand en regels, per template de ergste fouten, 12 punten over de constructie, 12 open vragen en plan 0.8.1.
- **Aanvulling 2 december** (na STOP 2; de voorstellen V1 tot V12 zijn akkoord): beelden met meer dan één onderdeel. Nieuwe metingen S1 (vast, maar los getekend: 38 beelden in 9 gevallen), S2 (meer platen op één vel: 15 gevallen) en S3 (papier door karton, exacte doorsnede: 610 beelden in 105 gevallen) in `tests/analyse-081-samen.zwaar.test.ts` (`ANALYSE081=samen`) → [samen-metingen.json](docs/0.8.1/analyse/samen-metingen.json), [samen.csv](docs/0.8.1/analyse/samen.csv). Rapport: oorzaken O18 tot O20, hoofdstuk 9 (ook de D7-analyse naast het rapport, vragen V13 tot V15), plan P0, P1 en P4 aangevuld.
- **Niet in git** (samen > 50 MB, zie `.gitignore`): `docs/0.8.1/analyse/png/`, `svg/`, `pdf/`, `beeldmodel/`, `contact/`, `stap/`, `blind/<geval>/`, `app/`. Opnieuw maken: `ZWAAR=1 ANALYSE081=renders npx vitest run tests/analyse-081-renders.zwaar.test.ts` (in groepen met `GEVAL=…`: één run met alle gevallen stopt door geheugen), daarna `node scripts/analyse-png.cjs` en `node scripts/analyse-cijfers.cjs`.

## 0.7.4 – 2 december 2026 – plan 0.7.4 (Bibliotheek, status, exportmelding, motiefbibliotheek)

Vervalt: **B10 uit plan 0.7 (de sterren)**. De beoordeling met sterren is weg uit de kaarten, het venster "Motief invoegen", het motiefpaneel en de code; een oud veld `rating` in een motiefbestand wordt genegeerd bij het lezen en niet meer geschreven. De status `delivered` is vervallen: een bestand met `delivered` wordt gelezen als `sewn` (genaaid) en bij de volgende bewaring als `sewn` geschreven, zonder melding.

- **A, dropdowns**: de lijsten van Sorteren, Filter en de menu's zijn een popup (`position: fixed`, `ui/raam/plaats.ts`) direct onder de knop, schuiven naar binnen en sluiten met Esc, een klik buiten of een keuze. Oorzaak: de werkbalk had `overflow: hidden` en sneed de lijst af. Sorteren en Filter hebben nu een `aria-label`.
- **B, status**: twee statussen, `draft` = "concept" en `sewn` = "genaaid" (`status.draft`, `status.sewn`; EN: draft, sewn). Een klik op het statusicoon van een kaart opent een popup met twee regels (huidige status: inkt 8 %); een keuze bewaart het patroon (`Bibliotheek.zetStatus`), Esc of buiten klikken verandert niets, de selectie en het openen blijven ongemoeid. De kaart is een `div role=button` (geen knop in een knop). De filter Status toont alleen concept en genaaid.
- **C, exportmelding**: na elke geslaagde export (ook de bundel in map of zip en Ctrl+E) staat naast Exporteren "Map openen in Verkenner?" met de knop "Openen" (`export.open_folder.*`, `ui/export/MapOpenen.svelte`). Openen kiest het eerste nieuwe bestand (bij een zip de zip). Sluit met Esc, een klik buiten of een nieuwe export; niet na een fout of annuleren. Alleen in de app (in de browser is er geen Verkenner).
- **D, motieven**: knop "Motief toevoegen" (importeren of knippen uit een patroon); een ongeldig of onleesbaar motief komt niet in de bibliotheek, met de reden in de melding; bij dezelfde naam kiest de gebruiker Vervangen, Beide bewaren ("<naam>-2", titel "<titel> 2") of Annuleren; verwijderen met knop, Del en het contextmenu, meer tegelijk, naar de prullenbak; motieven zijn te kiezen met een klik (Ctrl of Shift voegt toe). In de Motieven staat geen Engelse statusterm meer ("Dupliceren als concept", "Bewaren als concept" gebruiken `status.draft`; ook `approved` is vertaald: "goedgekeurd").
- Tests: `tests/stab/s5-bibliotheek.test.ts` (importeren met controle, botsing, verwijderen, status, `delivered`), `tests/stab/s4-motiefmodus.test.ts` (geen `rating` meer), nieuw `tests/ui/stab-bibliotheek-074.spec.ts` (A6, B9, D9); `tests/ui/stab-motief.spec.ts` gebruikt het nieuwe menu. De motieven `lotus-flower` en `tornado-funnel` uit de referentie zijn niet geldig en dus niet meer te importeren; de test gebruikt `lotus-blossom` en `stars`.

## 0.8.0 – 1 december 2026

Volgens [plan 0.8](docs/Boxbuilder%20%E2%80%93%20plan%200.8%20handleidingen%2C%20%C3%A9%C3%A9n%20handeling%20per%20beeld.md): elke tekening toont één handeling. Uitgevoerd: W0 t/m W11 (STOP 1 en STOP 2 met het oordeel van de gebruiker; de controlelijst in docs/0.8/controle.md is voor alle kaarten groen). De atelierproef (W11: de scharnierdoos bouwen met alleen de PDF) doet de gebruiker met deze release; elke twijfel bij een beeld wordt een issue. Versie 0.8.0 in package.json, tauri.conf.json en Cargo.toml (test B15 in `tests/start/s0-bound.test.ts` aangepast). Vanaf W9 is het beeldmodel de enige weg voor de stappagina's; de oude stappagina's (0.7.1) zijn weg. Bevat ook plan 0.7.3 (binnenkant van de wikkel, StabApp), van main: zie [docs/changelog/0.7.3-binnenkant.md](docs/changelog/0.7.3-binnenkant.md).

- **W0, regeldocument**: nieuw H25 "Beeldtaal van de handleiding"; besluiten N36–N47 in H10; AZ1–AZ3, AZ6 en VR1–VR6 vervallen. Verschillen en vragen: BB1–BB13 in H10.
- **W1, beeldcontrole** (`kern/instructie/controle.ts`, BC1–BC15) op het beeldmodel, niet op pixels. Rode start op 0.7.1 via een tijdelijke omzetting (`tests/helpers/oud-beeldmodel.ts`): BC1 23 beelden van onder (gelijk aan de analyse), BC4 11 van 28 samenvoegingen zonder vrije baan, 21 vouwreeksen met een dubbele zin (`tests/fixtures/0.8/rood-071.json`).
- **W2, werkstukstaat en beeldmodel**: `werkstukStaat` (WS1–WS5), het beeldmodel als data (`kern/instructie/handeling.ts`), recepten per soort stap (skelet RC, bekleden BR, scharnier SN, samenvoegen HM, sluiting en lusje als basis), JSON van elke kaart in `docs/0.8/beeldmodel/` (AR5, `scripts/beeldmodel.ts`).
- **W3, tekenen**: BSP-boom met splitsen van vlakken (`teken/bsp.ts`, TV1–TV3) met de z-buffer als orakel; één beeld → SVG (`teken/beeld.ts`): kleur = materiaal, contour = actie, arcering = lijm, geest, tafel met "VOOR", oriëntatiekubus, pijlen, richtlijnen, maten, loep; symbolen (`teken/symbolen.ts`); legenda (`teken/legenda.ts`).
- **W4, camera en opmaak**: altijd van boven, één camera en één schaal (1:n) per onderdeel en samenvoeging, geest bij > 15 % bedekking, beeld van achter onder 60 %, loep (`kern/instructie/camera.ts`); stappagina A4 liggend met kop, locator, kolom "Nodig", raster van grote beelden, zin van 9 pt, voet met schaal en legenda-sleutel (`teken/stapblad.ts`, `pdf/handleiding08.ts`).
- **Proefbladen** (STOP 1): `docs/0.8/proef/scharnierdoos-proef.pdf` en de PNG's in `docs/0.8/proef/png/`.
- **Fixtures** `tests/fixtures/0.8/`: scharnierdoos Li 150 en bakkentoren 3 lagen (bak 1 binnen Sierpapier 2), gemaakt uit de beschrijving in het plan (BB1: de analyse en de PDF's ontbreken).
- **Rekenhulp** `vouwreeks.ts` (AR3): `vouw()` neemt een keuze voor het basispaneel en een voorkeurskant; `platBij`, `rondes` en `lokaal` zijn te gebruiken door de recepten. De oude vouwreeks werkt gelijk (alle tests van 0.7.2 groen).
- **Teksten**: nieuwe sleutels `beeld.*`, `rol.*`, `rolkort.*`, `rand.*`, `lid.*`, `nodig.*`, `hulp.*`, `stapblad.*`, `legenda.*`, `symbool.*` in `nl.json` en `en.json`. Geen bestaande sleutel veranderd.
- **Na STOP 1 (oordeel gebruiker)**: kwast en hobbymes als iconen; pijlen met vaste lengte en de lijn op de as van de punt (BT6a); maten in het vlak van het gemeten deel, als ketting (BT8a); één schaal per stap en de beelden gelijk over de pagina's, zodat elk beeld zijn kader vult (SH1a, LY5a; de scharnierdoos van 1:6–1:7 naar 1:3–1:4); de loep op de leegste plek, niet over het detail (SH3a). Besluiten in H10 (BB6, BB7, BB10 bevestigd; BB8: 10 mm per kant, nog te bouwen).
- **BB8, scharnierstroken 10 mm per kant** (besluit gebruiker): losse binnenscharnieren en alle andere scharnierstroken zijn spleet + 2 × 10 (o2: 33 → 23 mm; D7: 31 → 21 mm). Het chitsu-binnenlinnen, de omslag van 15 en de hoekversterking blijven. In 3D ligt de strook nu op het midden van de spleet (was 16,5 per kant). Veranderde tests en snapshot: `h11-chitsu-sierpapier`, `h11-o4-l-deksel`, `h15-uitslagen`, `h15-uitslagen-scherm` (snapshot, 7 waarden 33 → 23), `h18-d7-kappen`, `h18-templates-061`, `h20-templates-06`, `h21-scharnieren`.
- **BB8a, strook als één vel**: geen naad tussen de helften, een band boven de spleet (het scharnier); de strook in zijn eigen stap al in de linnenkleur; de witte rand van de contour met platte uiteinden (geen gaatjes).
- **BB9, binnenkant van een kast als één vel** (besluit gebruiker): scharnierdoos, kabinet, chitsu A/B/C (kruis); de naad, als het vel niet past, midden in een spleet. Uitslag `binnenVelStukken`/`binnenVelKeuzes` (`bekleding/vormen.ts`), recept `instructie/bekleden/kastbinnen.ts`. Scharnierdoos: P4 240,5 × 141,5 in plaats van drie spiegels. Veranderd: `h15-uitslagen` (kast-binnen), snapshot `h15-uitslagen-scherm` (o2, o4, chitsu). Nieuw: `h25-binnenvel`. BC3 daalt van 1016 naar 554.
- **SH1b** (bevestigd): het vel plat op de tafel (eerste beeld van elke bekleedstap) op een eigen schaal, in het beeld vermeld; de andere beelden van de stap vullen hun kader.
- **W9 (AR1, AR4, N45, TS4)**: de PDF uit de app gebruikt de legenda en de stappagina's uit het beeldmodel (na het voorblad en het snijoverzicht), ook voor de kraagdoos; een harde fout van de recepten stopt de export. BC12 = 0 en vaste eis ("Zet de legplank in de romp, 2 mm van de achterrand"; "Bak 2" als naam van een exemplaar). "Nodig" heeft "Let op" (laaghoogte bakkentoren, deellijn D2/D3, diagonaal, plaats van de sluitingen), het vakdiagram met de netto vakmaten bij de schotten, de stroken met platen en maat bij een scharnierstap, en past altijd op de pagina (zonder tekeningetjes als het niet past). HM2: een overlap die er in de eindstand al is (eigen maat, vrije modus), blokkeert de baan niet. Tests aangepast aan de nieuwe pagina's: `h13-sluiting-3d`, `h15-handleiding`, `h17-h19-handleiding`, `h20-templates-06`, `h9-handleiding-template`, `h15-uitslagen-scherm` (time-out 60 s). Nieuwe sleutels `nodig.letOp`, `handleiding.deellijnHoek`, `beeld.inzetAchter`.
- **W9 (AR2): oude code weg.** Weg: `pdf/inzetten.ts` (`inzettenVan`, `vouwInzetten`), `kern/stappen.ts` (`bouwStappen`, `maakStuklijst`), de eigen handleiding van de kraagdoos (`maakHandleiding`, `kraagdoosVouw`, `titelPagina`), in `teken/handleiding.ts` `stapPagina`, `stapPaginaH20`, `tafereel`, `hoekuitsnede`, `doorsnede`, `tekenBlokken` met ACCENT/GRIJS, `extraRegels`; in `kern/handleiding.ts` `aanzichtVan` (alleen de stand en "omgedraaid" blijven), `verschuivingVan`, `samenStand`, `doorsneden`; de opvulfases van `vouwreeks()` (VR1 vervallen, H25). `tafereelSvg` en `pasIn` blijven: het voorblad en de templatekaarten in de app gebruiken ze (afwijking van AR2, die `tafereel()`/`pasIn()` noemt). Ongebruikte namen in `src/boxbuilder` weg (`npm run check` en `tsc --noUnusedLocals` schoon voor Boxbuilder). Tests weg of aangepast: `tests/h25-rood-071.zwaar.test.ts` en `tests/helpers/oud-beeldmodel.ts` (de rode start van W1 meet de oude weg, die er niet meer is), de snapshots `tests/__snapshots__/handleiding-*.svg` (10), in `h5-h6-handleiding` de tests van de 9 vaste stappen en de stuklijst van M7 (de kraagdoos gaat nu door `maakHandleidingVan`), `m7-pdf`, `h6-print-1op1`, `h20-export` (via `maakHandleidingVan`), in `h20-handleiding` "AZ1, AZ2 ≥ 40 % zichtbaar" (vervangen door KH1–KH4 en BC2), `h23-vouwreeks` en `h11-chitsu-sierpapier` (≥ 1 fase in plaats van ≥ 3).
- **W9, H16.3: kraagdoos uit een oud bestand.** De papierkeuzes van de kraagdoos heten naar de laag ("buiten-bak", "binnenbodem"); het bekleedrecept en "Nodig" zochten op het vlak-id en vielen terug op het reservebeeld (de uitleg van 0.7.1). Nu op `extra.laag`. Nieuwe test in `h25-bekleden`; de zware beeldcontrole meldt elk reservebeeld als fout.
- **W10: export en controle.** Alle 19 kaarten en de 2 fixtures als PDF in [docs/0.8/pdf](docs/0.8/pdf/) (`tests/h25-export-08.zwaar.test.ts`, `EXPORT08=1`), elke pagina als PNG in [docs/0.8/png](docs/0.8/png/) (741 pagina's, 4 px/mm, 128 kleuren zonder dithering; `scripts/png-08.sh`, `SCHAAL` in `scripts/svg-naar-png.cjs`), één contactblad per kaart met de pagina's van de legenda tot en met Klaar in [docs/0.8/contact](docs/0.8/contact/). Controlelijst van hoofdstuk 15 nagerekend per PDF in [docs/0.8/controle.md](docs/0.8/controle.md) (`tests/h25-controle-08.zwaar.test.ts`, `CONTROLE08=1`). De beeldmodellen in docs/0.8/beeldmodel opnieuw gemaakt. Geen nieuwe bibliotheek (ImageMagick `convert`/`montage` alleen in het script, niet in de app).
- **W10, H25.8: tekst ≥ 2,8 mm.** Codes op de delen (2,4), rolnamen (2,2), de letters van de oriëntatiekubus (1,8; de kubus nu 9 mm), de teksten in de symbolen "drogen" en "omdraaien" (1,5), de schaal in "Nodig" (2,4), "Let op" (2,7) en de legenda in de voet (2,6) zijn nu 2,8 mm (`TEKST_MIN` in `teken/beeld.ts`). Test in `h25-tekenen`.
- **W10, N39 (punt 3): één actiedeel met contour.** "Karton snijden": alle delen zijn actiedeel; sneden voor lus en lusje: de plaat waarin gesneden wordt; "Smeer lijm op …" (HM7 a): het deel dat de lijm krijgt; de overlap van een strook (veelhoek) wordt niet meer afgebroken (BB6) en is het actiedeel. Zinnen: `beeld.sneden` en `beeld.lusjeSnede` noemen de plaat ("Snijd 4 sneden van 15 mm in K1, 30 mm uit elkaar."); nieuwe sleutel `lid.delen`.
- **W10, N40 (punt 4): lijm als arcering.** Bakken verlijmen (bakkentoren): het lijmvlak is de wand of bodem die de bak met speling raakt (`contactVlakken` met een tolerantie); lus, lusje, lipje en pen krijgen arcering op hun lijmkant (`contactVlakken(…, "alle")`). Open: o4 (kabinet) 9d, het lipje ligt buiten plaat K4 (zie controle.md).
- **W10, TS4 (punt 15): namen van vlakken.** Nieuwe sleutels `vlak.helftA.buiten` … `vlak.koker.binnen` (helften, deur, middendriehoek, middenbak, schaal, koker); bakken van de bakkentoren heten "Bak buiten 2" (zoals lades) in de aftekentekeningen en in de app.
- **W10: blinde lezer.** Zes aparte agents beschreven 294 beelden (alle samenvoeg- en scharnierbeelden, per recept 2 bekleedstappen) zonder de zin; verslag in [docs/0.8/blinde-lezer.md](docs/0.8/blinde-lezer.md): 72 beelden met een verschil in handeling, actiedeel of plaats (doel 0, niet gehaald), in 9 soorten met een voorstel per soort, voor STOP 2. Scripts: `tests/h25-blind-08.zwaar.test.ts` (steekproef, `BLIND08=1`), `scripts/blind-08.py` (uitknippen zonder zin).
- **W10, TS3: strooknaam zoals op de tekening.** De zin van een scharnierstrook noemt de codes van de platen (bakkentoren: "strook WK–WL" in plaats van het blok-id "WB2–WA1"), als dat codepaar uniek is in de kaart; bij twee gelijke paren (de deuren van D2 en D4) blijft het id (`plaatCode` in `kern/instructie/scharnier.ts`, test in `h25-samenvoegen`). Ook in "Nodig".
- **STOP 2 (besluiten gebruiker, 1 dec 2026), regels in H10:**
  - **SH3c kleine loep:** 30 mm op papier (was 45), `LOEP_STRAAL` in `kern/instructie/camera.ts`. Zonder hoofdmaat telt de kleinste maat (de hoekstrook van de bakkentoren kreeg geen loep).
  - **KH5a doorsnede bij binnen bekleden:** een wand die het doel bedekt, wordt laag afgesneden (1/10, ≥ 3 mm) met een donker snijvlak (`KLEUR.snede`); dekt hij nog, of haalt het beeld geen 60 %, dan ook doorzichtig. Een beeld van achter toont de hele wand met geesten.
  - **TS3a links en rechts:** twee stroken met hetzelfde codepaar (D2, D4): "DZ L–Z L", in de zin én op de tekening; de legenda noemt L en R.
  - **BR7c flapjes eerst, naadloos:** elk paneel dat op een flapje of overlap ligt, wordt later gevouwen (`naadloos()` in `bekleden/index.ts`); een strook begint naast zijn overlap; vierkante bodem: de wanden langs één as zijn "lang" (de korte wand ontbrak bij vierkante bakken). Controle `bc16` (in de zware beeldcontrole).
  - **KH2b een kast is een bak op zijn zij:** romp en bak met een open zijkant (o5, D2, D6, o3a) worden voor buiten en binnen bekleden op de achterkant gelegd ("Leg de romp op de achterkant: de open voorkant boven.") en daarna weer rechtop gezet; legplanken en schotten in een romp idem (het hele werkstuk draait mee, `kantelMat`). Het binnenvel legt zijn bodem op de zijde die naar boven wijst (de achterwand). Nieuwe sleutels `beeld.kantel`, `beeld.rechtop`, `beeld.opVelRug`.
  - **LY8 leesbare contactbladen:** 6 px per mm, 2 × 3 pagina's per blad (`docs/0.8/contact/<kaart>-<n>.png`); kleuren 256 per beeld ná het samenvoegen (met 128 werd grijs karton olijfgroen, ook in de pagina-PNG's).
- **STOP 2, ronde 2 (feedback gebruiker op de contactbladen):**
  - o5 en D2, romp buiten: het buitenvel legde zijn bodem op de open kant (de voorranden van de wanden vormen na het kantelen samen één groot vlak); nu op de achterwand (`plaatsBasis` telt de echte oppervlakte van een groep). Daardoor ligt het vel plat, staat de romp op het vel en is de lijm te zien. De kantelpijl loopt over de kast naar achter (`kantelPijl`).
  - KH2c: de romp blijft liggen van buiten bekleden tot de legplanken (geen rechtop en opnieuw kantelen tussendoor).
  - Scharnierdoos: de strook begint bij de wand waarop de overlap zichtbaar wordt vastgezet (geen beeld "van achter"), de strook is in elk beeld op dezelfde manier afgebroken (dezelfde schaal).
  - BR4b: bakkentoren-helften, deuren, kappen: het onderdeel ligt met de plaat op het vel (buiten) of met de plaat boven (binnen); elke zijde één vel; het geplakte papier draait mee.
  - BR4c: bij een vouw staat het paneel ook doorzichtig in zijn stand vóór de vouw.
  - SN6: D7 binnenlinnen: een strook binnen over de naad tussen MK en B1, met de klep open (was: de hele bak op een strookje linnen).
  - BC10: een bekleedbeeld zonder delen (schotten o1) toont het skelet.
- **STOP 2, ronde 3 (feedback gebruiker: bakkentoren stap 5 en 6 "onmogelijk"):**
  - BR4d (H17.7, H3): het vel van een helft is een strook om WL en WK, maar de uitslag was één rechthoek zonder vouw en het recept legde hem plat op WL; de helft van het vel stak in de lucht. Nu: een vouwlijn op de buitenhoek en een verstekinkeping onder en boven in de omslag (`knikken` in `PolyDeel`, `bekleding/schuin.ts`); handleiding: helft met WL op het vel → vel om de hoek tegen WK → omslagen op DD → omslagen om de open randen naar binnen. Ook de deuren van D2 (zijwand en halve voorwand). Nieuwe sleutels `beeld.velOmHoek`, `beeld.omslagOp`, `beeld.omslagOpenRand`.
  - BR4e: de driehoek P2 lag op de verkeerde helft van zijn omhulling (de vorm telde niet) en zijn omslag hing 135° in de lucht; nu telt de echte vorm, elk zijvlak is een eigen doel, de stand van het basispaneel is die waarbij de rest van het vel het best past (`vouw()` in `bekleding/vouwreeks.ts`; niet bij de kap van D7, die buiten deze ronde valt).
  - HL8a: van gelijke polygoondelen is elk tweede het spiegelbeeld (`gespiegeld` in `bekleding/uitslagen.ts`): bij D2 waren de driehoeken van dak en bodem gelijk, terwijl ze van buiten gezien elkaars spiegelbeeld zijn. Het vel van de rechterdeur (D2) en de rechterschaal (D4) staat nu op dat exemplaar; BC10 telt dat niet als "blokken weg".
  - Zinnen noemen een plaat bij zijn code zoals op de tekening ("Zet de deur met DZ op het vel", "Leg vel P23 op DZ").
  - Veranderd: snapshot `h19-bekleding-schuin` (helft A buiten: vouwlijn en inkepingen op de hoek), de papierpagina's van bakkentoren (P1, P4), D2 (P5, P8; P7, P10, P22, P26 gespiegeld) en D4 (de tweede halve dak en twee van de vier halve wanden gespiegeld). Nieuwe tests in `h19-bekleding-schuin` en `h25-bekleden`.
- **CI, zware tests na elkaar** (besluit gebruiker, 1 dec 2026): `npm run test:zwaar` draait met `--no-file-parallelism`. Op een trage gedeelde runner liepen de zware StabApp-bestanden (`s6-export`, `s3-handleiding`, `s3-pdf`, `s6-stappenblad-keten`) tegelijk op 4 kernen en haalden de tijdgrenzen niet (runs 46725361226 en 46725491905; dezelfde tests duurden eerder 45 s in totaal). De tijdgrenzen en de CI-factor (× 1,5) blijven. Lokaal: 678 tests in 44 s.
- **Open punten vóór de release (besluit gebruiker):**
  - CH4a: chitsu A, B, C: de stroken binnenlinnen lagen allemaal op dezelfde plek (het midden van de binnenvlakken); nu elk over zijn eigen dunne plaat.
  - S4a: o4 (kabinet), beeld 9d: het lipje had geen lijmvlak (het steekt voorbij de rand van K4); nu aan de binnenkant van K4 met een lijmvlak van 25 en lijm op K4. Het lipje in 3D is nu de vrije lengte van S4 (tot 12 voorbij het midden van de lus; was tot het midden): de zin noemt dezelfde lengte als "Let op" (o4 24,5 in plaats van 12,5; chitsu A 24 in plaats van 12). Tests in `h25-bekleden`.
- **STOP 2, kleine fouten uit de review van de contactbladen:**
  - tekst ≥ 2,8 mm ook in de legenda (drie regels per voorbeeld); "180°" uit het kleine omdraaisymbool; meer ruimte tussen de symbolen;
  - de kubus toont "V" ook als die zijde van achter is (gestippeld, bovenop);
  - geen lege kolom "Nodig" (Klaar); linnen één keer in "Nodig" bij een scharnierstap;
  - delen heten in de zin zoals op de tekening (`naamOpTekening`: WK, B2, A in plaats van WA2, L1B2, L1A), ook in de sluiting en "Let op";
  - "Leg SK plat op het vel" bij een losse plaat (`beeld.plaatOpVel`); "Leg vel P13 op WK, op de merktekens" bij een veelhoekig vel (`beeld.velOpPlaat`), met omslagen in plaats van "lange wand"; binnenkant van een liggend vlak: het vel erop, niet eronder;
  - gelijke vellen die één keer getekend zijn, krijgen "× n";
  - BC12 meldt een niet-ingevulde plaatshouder ("{rol}").
- **BB16 (besluit gebruiker)**: D2 ook een binnen- en een buitenstrook per deur (10 mm op elk vlak; de buitenstrook om de achterrand op de achterwand R). Zin "Lijm strook … buiten om de rand: 10 mm op DZL, 10 mm op R" (de plaat waar de strook op ligt). **KH4a**: beeld van achter met de beste camera, zelfde raster als BC2. Linnen D2 P27–P30; test `h20-templates-06` (4 stroken).
- **BB15 (besluit gebruiker)**: BC15 vaste eis; SN4-stapelen alleen voor evenwijdige stroken. D4: per schaal een binnenstrook (2 × 10, de zijkant van de bak met de binnenkant van de schaal; de schaal open) en een buitenstrook (10 + t + 10 om de onderribbe; de schaal dicht). Linnen P21, P22 erbij; GV7 D4 +2; BC15 = 0. D2 heeft dezelfde vorm: vraag BB16. Nieuwe sleutels `beeld.strookBinnenEvenwijdig`, `beeld.strookBuitenEvenwijdig`, `beeld.strookAanBinnen`, `beeld.strookAanBuiten`.
- **BR7b (besluit gebruiker)**: wat later wordt aangedrukt, ligt erover. Binnen bekleden: een paneel dat nog niet is aangedrukt, helt 70° naar binnen, zodat de flapjes van de lange wand zichtbaar zijn tot de korte wand erover komt (eerst stond de losse korte wand ervoor); geen zigzag op kleine panelen; BR5a schuift papier niet meer door de wand naar de andere kant.
- **W8 (SU2a, SU3a, SN5a)**: sluiting in vijf handelingen (sneden, band erdoor, binnen vastlijmen, lipje met pen, proef dicht), lusje in drie (snede, erdoor, vastlijmen); richtlijnen (sneden) ook in de loep; BC15 in het eindbeeld van de stap waarin de strook gelegd wordt. BC15 37 → 2 (alleen D4, melding BB15); `rood-071.json` bijgewerkt (de nieuwe definitie van BC15). "Draai terug" alleen na een beeld "Draai om". Nieuwe sleutels `beeld.sneden`, `beeld.lusDoor`, `beeld.lusVast`, `beeld.lipjePen`, `beeld.sluitProef`, `beeld.lusjeSnede`, `beeld.lusjeDoor`, `beeld.lusjeVast`. Test `h25-sluiting`.
- **BR6a, BR7a (W7)**: binnen bekleden: de panelen die nog niet zijn aangedrukt staan losjes in de bak, aandrukken met een zigzag; geen dubbele zinnen meer (vel-code bij meer vellen, omslag onder/boven, flappen van de omslag, lange/korte zijden). BC11 43 → 0 en vaste eis. Nieuwe sleutels `beeld.velAchter`, `beeld.vouwBinnenVan`, `beeld.vouwOmVan`, `beeld.flapOmslag`, `beeld.omslagOnderRand`. Test `h25-bekleden`.
- **BR5a (W7)**: papier nooit door karton: een paneel dat door de afronding van de uitslag tot 2,5 mm in karton valt, schuift naar het oppervlak (`papierBuitenKarton`). BC3 414 → 0; BC3, BC4, BC5 en BC14 zijn nu vaste eisen in `h25-beeldcontrole-08`.
- **W6 (RC1a, OM1a)**: skelet bouwen: ondersteboven onderdelen rechtop (o3a buitenbak: A2 eerst), binnenbodem na de wanden ("plat op"), staande eerste plaat "rechtop", wand tegen wand "tegen", los deel zonder lijm (D2), geen dubbel blok (D3: DZR). Na binnen bekleden van een omgedraaid deel: "Draai terug". D2 middendriehoek: de zin noemt de code van elk los stuk (BC11). Nieuwe sleutels `beeld.wandOpTafel`, `beeld.wandTegen`, `beeld.plaatOp`, `beeld.losDeel`, `beeld.draaiTerug`. Test `h25-skelet`. `nieuw-08.json`: BC11 46 → 43, BC2 3 → 1.
- **Chitsu (BB14, besluiten gebruiker)**: chitsu B heeft kleppen van bord (de oude tabelregel "zonder bord" gemarkeerd als tot 0.4). De kopwand E staat op de bodem: **E = Wc × (Tc + t)** (was Tc + 2t). Standaard B en C: E 150 × 18 (was 20), kruis 540 × 505 (was 509), binnenlinnen E 54 × 148 (was 56). In 3D (dicht): P1 tussen de wanden, P3 over S1, de kopkleppen binnen de kopwanden onder P1; geen overlap meer (dicht en open). Tests `h11-bouwstenen`, `h11-chitsu-familie`, `h11-h13-chitsu-sluiting` op de nieuwe maten; snapshot `h9-3d-beweging` (chitsu dicht). Fixtures: `nieuw-08.json` BC3 418 → 414 (nu alleen papier in karton, W7), `rood-071.json` BC3 489 → 485.
- **BC3b (W5)**: kruisschotten met inkepingen tellen niet als overlap (`nieuw-08.json` BC3 445 → 424; `rood-071.json` BC3 543 → 495). Karton-overlap over alle kaarten nu alleen nog de chitsu in de stand dicht (melding BB14 in H10, keuze aan de gebruiker); de rest van BC3 is papier in karton (W7).
- **HM4b (W5)**: dichtklappen met een tussenbeeld op 90° (o2, o3, o3a, o4); een onderdeel op de kast volgt zijn eigen plaat (de romp van o3 ging eerst mee met K3); `platteKast` neemt de dikte-as van de ouder zoals hij ligt. Nieuwe sleutels `beeld.klapHalf`, `beeld.plaatsAchter`. Proefbladen opnieuw.
- **HM2a, HM6a (W5)**: D2 middendriehoek per los stuk; lades (D6, O3, O5) elk in hun eigen richting, de kappen van D7 van beide koppen; het deksel van de kraagdoos passen zonder lijm ("Controleer of het deksel past …"). Geen fouten "geen vrije baan" meer en BC4 = 0. `nieuw-08.json` bijgewerkt: BC4 3 → 0, fouten 1 → 0; BC3 442 → 445 en BC11 43 → 46 door de nieuwe beelden (D6: de kruisschotten KS1/KS2 grijpen in elkaar; D2: de stap had eerst geen beelden). Nieuwe sleutels `beeld.schuifAlle`, `beeld.zitOp`, `beeld.laagIn`, `beeld.lagenAan`.
- **HM4a (W5)**: bakkentoren, D5 en 3 lagen: bakken verlijmen per laag met de helften open, elke bak uit een vrije baan; de wachtende bakken als stapel naast het werkstuk. Twee van de vier fouten "geen vrije baan" weg.
- **BC3a**: `overlapVolume` telt een rasterpunt op een gedeeld raakvlak van gedraaide platen niet meer mee. Fixtures `rood-071.json` (BC3 655 → 543) en `nieuw-08.json` (BC3 554 → 442, fouten 4 → 1) bijgewerkt.
- **Legenda**: het loepvoorbeeld past weer in zijn kader (kleiner voorbeeld; de loep in een klein kader kleiner).
- **BB12**: een plaat tussen twee scharnieren zonder binnenbekleding (o3, o3a: K2) krijgt één strook linnen 10 · g · plaat · g · 10 in plaats van twee binnenscharnieren (o3a 53 × 223,5; o3 123 × 222). Eén stuk op de pagina Linnen, één handeling, één vel in de tekening (`Blok3D.vel`). Snapshot `h15-uitslagen-scherm` (o3: `scharnier 222 × 123`) bijgewerkt; nieuwe sleutels `beeld.strookDoor`, `beeld.strookAanDoor`.
- **SH3b**: de loep staat op het midden van een maatketting en toont hem helemaal; een maat van ≥ 8 mm op papier staat in het beeld zelf.
- **BT6a, boogpijl**: ten minste 8 mm op papier (om de punt vergroot) en met een witte rand; de vouwpijlen van een bovenrand (scharnierdoos 3g) waren alleen een punt.
- **BT10**: geen "VOOR" meer in elk beeld; de oriëntatiekubus toont de richting. Sleutel `beeld.voor` vervalt, `legenda.tafel` aangepast.
- **LY3a**: het raster van een pagina past zich aan de vorm van de beelden aan (bijv. 2 × 2 in plaats van 3 smalle kaders); de scharnierdoos stap 3 van 1:4 naar 1:3.
- **Tests**: `h25-regeldocument-08`, `h25-beeldcontrole` (elke BC vindt een gemaakte fout), `h25-werkstuk` (WS1–WS5), `h25-tekenen` (BSP, kanalen, symbolen, legenda); zwaar: `h25-rood-071`, `h25-beeldcontrole-08` (alle kaarten), `h25-proef` (PROEF=1). Geen snapshot veranderd; geen nieuwe bibliotheek.

### StabApp Studio: nieuwe user interface

Volgens het [plan UI-vernieuwing](docs/Bound%20%E2%80%93%20plan%20UI-vernieuwing%20StabApp%20Studio%20%28mockups%2C%20werkbalk%2C%20menu%27s%2C%20palet%29.md) en de goedgekeurde mockups (`docs/ui-mockup/`, notitie in `docs/ui-mockup/NOTITIE.md`). Versie: 0.8.0 (besluit V6 van de gebruiker).

#### Wat er verandert

- **Geen zijpaneel meer (U1, U2).** Het canvas van de Studio krijgt de hele breedte. De kaarten van het zijpaneel staan nu in menu's, de optiezone, de statusbalk, zwevende vensters of dialogen.
- **Rij 1: menubalk (2.1).** Elk scherm heeft een menubalk: terug naar het startvenster, de menu's van het scherm, de titel (met een bolletje in vermiljoen als er niet bewaarde wijzigingen zijn), de schermkeuze Bibliotheek / Studio / Export en in de Studio de vensterschakelaars. De taalkeuze staat in Beeld › Taal (V2).
- **Rij 2: werkbalk met optiezone (2.2).** Knoppen met iconen; naam en sneltoets in de tooltip; een grijze knop noemt de reden. De optiezone volgt het gereedschap of de selectie: het selectiefilter (drie keuzes, besluit van de gebruiker), Hoek 45° bij Lijn, één gat (x, d, tellers), meer gaten, een lijn (weven), een omslag, een draaipunt, een kruising (Omdraaien), het spook, de foto. Dit was het paneel Inspecteur.
- **Gereedschapsvenster (2.3).** Versleepbaar, klikt vast aan de rand, Bound onthoudt de plaats. Selecteren, Verplaatsen, Kopiëren, Lijn, Gat, Knoop, Afhechtlijn, Gum. Hand vervalt (slepen blijft de spatie). Zoom is niet gebouwd (V5: optioneel).
- **Zwevende vensters (2.4).** Reeks (met de draadlengte en onderaan het voorbeeld van de gekozen stap; een klik op een stap kiest de draad), Controles, Modules, Stap. Doorzichtig als de muis er niet op staat (ZV1); Venster › Indeling herstellen (ZV2).
- **Statusbalk (2.5).** Korte hulptekst (de hele tekst in de tooltip), cursor in mm, selectie of de totale lijnlengte, controles als chip (klik opent het venster), draad, rugmaat, zoom met Ware grootte en Passend.
- **Meldingen als toast (U9)** rechtsonder; info verdwijnt na 4 s, een waarschuwing of fout blijft; een actie ("Fix") staat als knop erin.
- **Naaisimulatie (2.6):** een smalle strook onder in het canvas en de zin van de stap in een label erboven.
- **Dialogen (4.5):** Nieuw ontwerp, Kalibreren, Versies, Foto als onderlaag, Notities en koppelingen, Motiefgegevens, Sneltoetsen, Over Bound; in Export Draadmarges, Controles en Naaiproeven.
- **Bibliotheek (4.3):** menubalk, werkbalk met iconen, zoekveld, sorteren en filter als dropdown, kaarten met één regel en een statusicoon; de miniatuur toont gaten, lijnen en omslagen in inkt. Bij een motief verschijnen de knoppen bij hover.
- **Export (4.4):** werkbalk met maten en taal als schakelchips, dikte, verborgen knoop, controles en de split-knop Exporteren (Alles voor het atelier, Alles afdrukken). Links de bestanden als schakelaars met hun subopties, in het midden het voorbeeld van het gekozen bestand met paginakeuze, de wikkel achter een tandwiel. Voortgang als dunne streep in vermiljoen.
- **Palet (5).** Alle kleuren van de schermen zijn tokens in `src/gedeeld/thema.css` (papier, inkt, vermiljoen en mengsels). Geen tekst in vermiljoen (KL2): een fout is inkt met een streep in vermiljoen. De PDF's veranderen niet (KL6).
- **Iconen (6).** 80 SVG's in `img/icons/ui/` (raster 24, lijn 2,5, pijlen zoals `repeat`), gemaakt met `docs/ui-mockup/iconen.py`.

#### Sneltoetsen

| Toets | Werking | Scherm |
| --- | --- | --- |
| Ctrl+N | Nieuw… | Studio, Bibliotheek |
| Ctrl+O | Openen uit de Bibliotheek | Studio |
| Ctrl+E | Controleren en exporteren | Studio (Bibliotheek: Naar Export) |
| Ctrl++ / Ctrl+− | Inzoomen / uitzoomen | Studio |
| F1 | Sneltoetsen… | alle schermen |
| F2, Del, Enter | Hernoemen, Verwijderen, Openen in Studio | Bibliotheek |

#### Bestanden

- Nieuw: `src/stab/ui/raam/` (Menubalk, Dropdown, Knop, Icoon, Tooltip, Toast, Zwevend, Dialoog, `iconen.ts`, `menu.ts`); in `src/stab/ui/studio/` Optiezone, ReeksVenster, ControlesVenster, ModulesVenster, StapVenster, NotitiesVenster, SneltoetsenVenster, VraagVenster en `stapkeuze.ts`; `src/stab/ui/bibliotheek/miniatuur.ts`.
- Weg: `src/stab/ui/studio/Panelen.svelte` (de inhoud staat in de optiezone, de vensters en de dialogen).
- Veranderd: `StabApp.svelte`, `Studio.svelte`, `BibliotheekScherm.svelte`, `ExportScherm.svelte`; in `Canvas.svelte` alleen de kleuren, de cursor en de schaal voor de statusbalk, Hoek 45° en passend maken na het tonen; de kleuren van de overige dialogen. `toestand.svelte.ts` kreeg vier velden voor het scherm (cursor, schaal, hoek 45°, gekozen stap). De kern is niet veranderd.
- Teksten: nieuwe sleutels `stab.ui.*` en `knop.ok` in `nl.json` en `en.json`; geen bestaande sleutel veranderd.
- Geen nieuwe bibliotheken (W7). De iconen worden met `import.meta.glob` van Vite gelezen.

#### Tests

- `npm test` (2004 tests), `npm run check` en alle UI-tests (96, lokaal met Chromium) zijn groen. De snelheidstest is in de container van deze sessie net boven de grens van het plan (alles exporteren 5,8 s, stappenblad 1,1 s); de vorige versie is daar even traag (5,9 s en 1,1 s), dus de nieuwe UI maakt het niet trager. Op CI geldt × 3.
- De UI-tests van StabApp (`tests/ui/stab*.spec.ts`, `wikkel*.spec.ts`) zijn aangepast aan de nieuwe opbouw: het zijpaneel bestaat niet meer, dus de tests openen het infoblok in het menu Ontwerp, de vensters (Reeks, Controles, Modules) en de dialogen (Versies, Foto, Naaiproeven, Draadmarges). Nieuwe hulpfuncties in `tests/ui/helpers/studio.ts`. Wat de tests controleren, is niet veranderd.

#### Keuzes

- De hulptekst in de statusbalk is een korte vorm (nieuwe sleutels `stab.ui.kort.*`); de hele tekst blijft in de tooltip.
- Een vraag om een naam (module, notitie) is een kleine dialoog in plaats van `prompt()`.
- Bij het kiezen van twee punten op een foto gaat de dialoog Foto dicht; de optiezone telt de punten; na twee punten komt de dialoog terug.
- Het wikkelpaneel blijft open tot het tandwiel het sluit; de split-knop sluit bij een klik elders.
- De werkbalk kapt de optiezone af als er te weinig ruimte is; een knop `»` met de rest (WB1) is nog niet gebouwd.
- Passend laat links 100 px vrij, zodat het gereedschapsvenster (standaard links boven, GV6) de tekening niet bedekt. Het canvas zelf verschuift niet (U2).
- Het canvas maakt een ontwerp passend zodra het zichtbaar wordt (een ontwerp dat geopend werd terwijl de Studio verborgen was, bleef eerder op de oude maat).

## 0.7.2 – 29 november 2026

Volgens [plan 0.7.2](docs/Bound%20%E2%80%93%20plan%200.7.2%20wikkel-opties%20en%20drie%20plannen%20%28meer%20rugmaten%2C%20volle%20wikkel%2C%20twee%20draden%29.md) en de [splitsing in twee sessies](docs/Bound%20%E2%80%93%20plan%200.7.2%20splitsing%20in%20twee%20sessies%20%28wikkel%20en%20studio%29.md): sessie W (wikkel, stappen W-1–W-8) en sessie S (studio, stappen S-1–S-6). Samengevoegd uit `docs/changelog/0.7.2-wikkel.md` en `docs/changelog/0.7.2-studio.md`.

### Sessie W: wikkel

#### Nieuw in de wikkel

- **Stempelvak (deel A1, WV5–WV7).** Keuzelijst "Stempelvak": boven (standaard, gelijk aan 0.7.1), onder of geen. Onder: alle tekstvakken staan 50 mm hoger (merk top 10, streep 19,5, binding 22,5, Japanse naam 37,5); het stempelvak staat op y 49–99; de ruimte tussen tekst en stempelvak is 8,5 mm. Geen: het tekstblok staat verticaal in het midden. De plaatsen staan in het formaat (`stempel.plaatsen`); de berekening staat in `src/gedeeld/wikkel/plaats.ts`.
- **Aantal vellen (deel A2, WV1).** Veld "Aantal vellen", 1–20, standaard 1. Het veld weigert 0 en 21. Elk vel in de PDF is gelijk.
- **Gemengd vel (deel A3, WV2–WV4, WV8, WV9).** Vinkje "Verschillende wikkels op één vel". Het paneel toont een raster van de vakken (2 × 3, uit het formaat). Elk vak kiest een patroon uit de Bibliotheek (alleen patronen met een wikkelformaat), een naam, een Japanse naam en een bron voor de afbeelding. Een vak zonder keuze krijgt het geladen patroon. "Vak kopiëren naar alle vakken" zet één vak in alle vakken. Merknaam, voorkant rechts en snijlijnen gelden voor het hele vel. Het bestand bewaart de patroonnaam per vak, niet een kopie. Een verdwenen patroon geeft de melding "Patroon … bestaat niet meer. Vak … gebruikt het geladen patroon."
- **Dubbelzijdig met de naaivolgorde binnenin (deel E, WD1–WD12).** Vinkje "Dubbelzijdig: naaivolgorde binnenin". Elk vel krijgt twee pagina's: buiten en binnen, om en om. De binnenkant van de wikkel in kolom c staat op de binnenpagina in kolom 1 − c; de panelen ruilen ook. De tekst is de korte vorm van de reeks (`korteVorm` in `src/stab/kern/reeks.ts`, bijvoorbeeld "1 in bij 1 (rug, kop) · 2 uit bij 2 · …") in de taal van Export, onder de titel "Naaivolgorde" ("Sewing order"). Lettergrootte 6,5 pt, in stappen van 0,25 pt tot 5 pt. Past de reeks op 5 pt niet, dan een melding en geen PDF. Het voorbeeld heeft een knop Buitenkant / Binnenkant. Afdrukken: tekst "Druk dubbelzijdig af, omslaan langs de lange zijde, op 100 %." en daarna de vraag "Staat de naaivolgorde binnen de juiste wikkel?".

#### Bestanden

- Nieuw: `src/gedeeld/wikkel/plaats.ts`, `vellen.ts`, `binnen.ts`; `src/stab/wikkel/vakken.ts`.
- Veranderd: `formaat.ts`, `formaten/wikkel-99.ts`, `svg.ts`, `pdf.ts`, `vel.ts`, `instellingen.ts` (nieuwe velden `stempel`, `vellen`, `gemengd`, `vakken`, `dubbelzijdig`; een oud `<naam>_wikkel.json` blijft geldig), `src/stab/wikkel/maak.ts`, `src/stab/ui/export/Wikkel.svelte`, `ExportScherm.svelte`, `AfdrukVenster.svelte` (optie `hulp`).
- Kern (SP3): alleen een nieuwe functie `korteVorm` in `reeks.ts`. `write`, `STRINGS` en `formatText` zijn gelijk. De referentietests van de reeks zijn groen en niet aangepast.
- Teksten (SP5): 20 nieuwe sleutels `wikkel.*` in `nl.json` en `en.json`. Geen bestaande sleutel is veranderd.
- Geen sneltoetsen (SP7). Geen nieuwe bibliotheken (W7).

#### Tests

- Nieuw: `tests/gedeeld/wikkel/w7-stempel.test.ts` (WT-15), `w8-vellen.test.ts` en `w8-vellen.zwaar.test.ts` (WT-13, WT-17, WT-18, WT-22, WV4), `w9-gemengd.test.ts` (WT-14, WT-16, WD12), `w10-binnen.test.ts` (WT-18 t/m WT-23 en de korte vorm), aanvulling in `w6-status-bewaren.test.ts` (patronen voor de vakken), `tests/ui/wikkel-072.spec.ts` (rooktest).
- Alle tests van 0.7.1 blijven groen, ook WT-10.
- WT-24 (één vel dubbelzijdig afdrukken en vouwen) is handwerk voor de atelierproef.

#### Keuzes bij onduidelijke regels

- Korte vorm: "<nr> <in|uit> bij <gat>", omslagen tussen haakjes; een weefnoot staat er niet in.
- Stempel "geen": onderkant van het tekstblok = top Japanse naam + regelhoogte × lettergrootte (zonder Japanse naam: onderkant bindingskader).
- Een vak zonder patroonkeuze neemt de naam en de Japanse naam van het deel Wikkel. Een vak met een patroon neemt de titel van dat patroon; de Japanse naam is dan leeg (het schema heeft er geen veld voor). "Eigen afbeelding" in een vak gebruikt de eigen afbeelding van het deel Wikkel.
- Binnenpagina: regelhoogte 1,2 × lettergrootte; elk vak gebruikt dezelfde marges (3 mm tot de buitenrand en de snijlijnen, 2,5 mm tot een vouw en de rug), zodat elke wikkel dezelfde grootte krijgt.
- Afdrukken van een dubbelzijdig vel: één vel, twee pagina's. "Aantal vellen" geldt alleen voor de PDF.

### Sessie S: studio

#### Deel F: het canvas van de Studio staat vast

- De balken boven het canvas hebben een vaste hoogte en breken niet meer af. Een melding en de hulptekst staan in een vaste statusrij onder de balken.
- Een melding, een gereedschap, een filter, een selectie of een paneel verschuift het canvas niet meer (VT-1).

#### Deel I: millimeters weergeven

- Twee linialen langs het canvas: langs de rug (0 = kop) en in de diepte (0 = rugrand). Streepjes van 1, 5 en 10 mm met getallen bij 10 mm. Bij een kleine zoom verdwijnen eerst de 1 mm-streepjes en dan de 5 mm-streepjes.
- Een markering toont de cursor op beide linialen; een selectie kleurt een vlak.
- De linialen volgen Rechtop en Achterkant. De stand wordt onthouden (`bound.stab.mm`).
- Het canvas verandert niet van plaats of maat.

#### Deel H: motief invoegen

- Kies een geldig motief uit de motiefbibliotheek en zet het als spook in het open ontwerp. Het spook volgt de muis langs de rug. Enter of een klik zet het neer; het motief wordt een module.
- Een gat dat niet past, is rood. Een gat precies op een bestaand gat: de vraag of de gaten samenvoegen.
- Gevonden en hersteld: de pijltoetsen bij een spook (Verplaatsen, Kopiëren, plakken) deden niets bij gewone zoom.

#### Deel G: formaat wijzigen

- Opdracht "Formaat wijzigen…" in de Studio en bij een patroon in de Bibliotheek: nieuwe rugmaat (210, 297 of eigen 50–1000 mm) en bindingsdiepte (5–200 mm).
- Methode langs de rug: opnieuw verdelen (patroon met motieven en layout), schalen, vast vanaf de kop, in het midden of vanaf de staart. In de diepte: vast of schalen. Na schalen springen de gaten naar het raster; de grootste afwijking staat in het venster.
- Een patroon met meer maten: kies de maat die verandert, of voeg een maat toe.
- Voorbeeld als grijs spook op het canvas; een gat buiten de rug of de bindingsdiepte is rood. Toepassen kan altijd; de controles melden het daarna.
- Als kopie bewaren (standaard): een nieuw patroon "<titel> <maat>". Anders: eerst een versie, dan verandert het patroon; Toepassen is één stap in Ongedaan maken.
- Nieuw bestand `src/stab/kern/formaat.ts`. Het patroonbestand houdt zijn vorm (B4).

#### Nieuwe sneltoetsen

| Toets | Werking | Gecontroleerd |
| --- | --- | --- |
| U | Millimeters weergeven aan of uit | vrij in Studio en Export |
| I | Motief invoegen | vrij in Studio en Export |

Formaat wijzigen heeft geen sneltoets.

#### Niet-zichtbare wijzigingen

- `Ontwerp.momentopname` bewaart ook `spine` (voor Ongedaan maken van Formaat wijzigen).
- Nieuwe taalsleutels: `stab.studio.mm.*`, `stab.studio.motiefInvoegen.*`, `stab.studio.hint.motief`, `stab.studio.formaat.*`, `stab.handeling.motiefInvoegen`, `stab.handeling.formaat`, `stab.melding.motief*`, `stab.melding.formaat*`, `stab.melding.fout.formaat*`. Geen sleutel is gewijzigd of verplaatst (SP5). Geen nieuwe bibliotheken (W7).
- Nieuwe tests: `tests/stab/s9-liniaal.test.ts`, `s9-motief-invoegen.test.ts`, `s9-formaat.test.ts`, `s9-formaat-bib.test.ts`; `tests/ui/stab-vast.spec.ts`, `stab-liniaal.spec.ts`, `stab-motief.spec.ts`, `stab-formaat.spec.ts`.

- Versie 0.7.2 (package, Tauri, Cargo).

## 0.7.1 – 28 november 2026

Volgens [plan 0.7.1](docs/Bound%20%E2%80%93%20plan%200.7.1%20wikkel%20voor%20boekjes%20van%2099%20mm%20in%20Export.md), stappen W0–W8. De wikkel-tool voor boekjes van 99 mm zit nu in het scherm Export van StabApp Studio.

- **Wikkel in Export.** Heeft een patroon een maat van 99 mm (± 0,01), dan toont Export het deel **Wikkel** en het vinkje "Wikkel (PDF)" bij de bestanden; bij elke andere maat niets (WZ2). Een patroon met de maten 99 en 210 krijgt de wikkel alleen voor 99 (WZ4); staat 99 niet aan bij Maten, dan is het vinkje grijs met "Kies maat 99 bij Maten" (WZ5). Velden: naam van de binding (standaard de titel), Japanse naam (leeg: het patroonschema heeft er geen veld voor), merknaam (eerste keer "Atelier Zadoks", daarna de laatste waarde). Afbeelding: tekening van het patroon (standaard), eigen afbeelding (PNG, JPG of SVG, met rugkant, de gedrukte maat en Afbeelding verwijderen) of geen. Voorkant rechts en snijlijnen; voorbeeld van het hele vel (hetzelfde SVG als in de PDF), uitleg, Afdrukken… (100 %-melding en de vraag "Is een wikkel 105 mm breed en 99 mm hoog?"). Exporteren maakt `<naam> – wikkel 99.pdf` (één pagina A4, zes wikkels, ruim 10 kB zonder eigen afbeelding); in de exportbundel gaat hij mee (7 bestanden) en staat hij op het overzichtsblad.
- **Opbouw, open voor later.** `src/gedeeld/wikkel/` kent geen steekbinding: `formaat.ts` (type `WikkelFormaat`), `register.ts`, `formaten/wikkel-99.ts`, `vel.ts`, `tekst.ts`, `afbeelding.ts`, `svg.ts`, `pdf.ts`, `instellingen.ts`. `src/stab/wikkel/` (`boek.ts`, `bron-patroon.ts`, `status.ts`, `bewaren.ts`, `maak.ts`) koppelt de steekbinding. Een nieuw formaat is één bestand en één regel in het register: [docs/Een nieuw wikkelformaat toevoegen.md](docs/Een%20nieuw%20wikkelformaat%20toevoegen.md).
- **Tekening uit het patroon (WG1–WG5).** Gaten, lijnen en omslagen komen uit de kern (de uitgebreide instance van maat 99); geen eigen berekening. De vier tekeningen uit de HTML (yotsume, asanoha, kikko, koki) zijn testpatronen in `tests/gedeeld/wikkel/data/`; de tekening van Bound is er binnen 0,01 mm gelijk aan (WT-6, beide kanten). Valt een tekening dieper dan het paneel (24,76 mm), dan een melding en afknippen op de paneelrand.
- **Instellingen naast het patroon (WB4, WI1–WI4).** `<naam>_wikkel.json` en een kopie van de eigen afbeelding `<naam>_wikkel.<ext>` staan in de map van het patroon; het patroonbestand verandert niet. Hernoemen en Dupliceren in de Bibliotheek nemen ze mee; Verwijderen haalt de map weg. Een patroon dat niet uit de Bibliotheek komt bewaart niets (WI3).
- **Lettertype (WB6, V1).** Sorts Mill Goudy (OFL; regulier en cursief, `src/gedeeld/fonts/` met licentie), zoals de HTML, alleen voor de gedrukte wikkel en het voorbeeld ervan: een uitzondering op B9. De TTF's zijn gemaakt uit de woff2 in de HTML (`fonttools`, eenmalig, geen afhankelijkheid van de app). Tekst wordt passend gemaakt met eigen tekenbreedtes (`scripts/goudy_maten.py` → `goudy-maten.json`), zonder DOM, dus gelijk in voorbeeld en PDF (WP3).
- **Tests.** `tests/gedeeld/wikkel/` (register WT-1, vel en panelen WT-2/3, teksten WT-4, passend maken WT-5 tegen de HTML, tekening WT-6, eigen afbeelding WT-7 tegen de HTML, zichtbaarheid WT-8, instellingen WT-9), de PDF (WT-11; zwaar, `npm run test:zwaar` draait nu ook `tests/gedeeld`), de bundel (EB5 aangevuld: 7 bestanden), en Playwright: `tests/ui/wikkel.spec.ts` (rooktest) en `tests/ui/wikkel-beeld.spec.ts` (WT-10). De referentie-uitvoer van de HTML staat in `tests/gedeeld/wikkel/data/html-referentie.json` (gemaakt met `scripts/wikkel_referentie.mjs`).
- **Afwijkingen van het plan, graag nakijken.** (1) *WT-10:* vergeleken wordt het SVG van Bound met de HTML in dezelfde browser op 300 dpi (verschil zonder tekst < 0,4 % van de pixels, met tekst < 1 %; gemeten 0,2 %, randruis van de afronding in de HTML), niet de PDF via pdftoppm: poppler staat niet op de CI-runner. De PDF zelf is met pdftoppm nagekeken (tekening, tekst en gedraaide eigen afbeelding). (2) *WT-5:* een heel lange naam geeft in de HTML **drie** regels op 11,5 pt (het kader is 13 mm hoog), niet twee; het plan zegt "de HTML is de referentie" (WB1), dus de test volgt de HTML (`regels` in het formaat bestaat daarom niet). (3) *WG5:* het plan noemt 24,6 mm; (50,5 − 29,45) / 0,85 is 24,76 mm; de test volgt de formule. (4) *Japanse naam (WE2):* het schema van S2 heeft geen veld, dus altijd leeg. (5) *Eigen SVG* komt in de PDF als vector (zonder scripts en gebeurtenissen); PNG en JPG als beeld, op elke achterkant. (6) *Push:* na W6 niet apart gepusht; één keer na W8.
- **Nieuwe afhankelijkheden (W7):** geen in de app. `fonttools` en `brotli` (Python, pip) zijn eenmalig gebruikt om het lettertype om te zetten; ze staan niet in de repo.
- Versie 0.7.1 (package, Tauri, Cargo).

## 0.7.0 – 28 november 2026

Volgens [plan 0.7](docs/Bound%20%E2%80%93%20plan%200.7%20StabApp%20Studio%20in%20Bound%20%28audit%20en%20nieuwbouw%29.md), stappen S0–S8. Boxbuilder heet nu **Bound**: een ontwerp- en bewerkingspakket voor boekbinders met twee modules, **StabApp Studio** (Japanse steekbinding, opnieuw gebouwd in TypeScript) en **Boxbuilder 3D Suite** (kartonnage).

- S0: Bound-skelet. Versie 0.7.0, productnaam Bound (package, Tauri, Cargo; de Rust-bibliotheek heet `bound_lib`). De bronnen van Boxbuilder staan nu in `src/boxbuilder/` (kern, teken, pdf, ui, drie-d; alleen verplaatst, imports aangepast; alle 1.326 bestaande tests ongewijzigd groen). Nieuw: `src/start/` met het startvenster "Wat ga je maken?" (twee kaarten, een grijze kaart "Andere bindingen – binnenkort", vinkje "Onthoud mijn keuze"; de knop "← Bound" in de kop van elke module brengt je terug en vergeet de keuze), `src/gedeeld/` (thema, taalkeuze, lettertypen, PDF-letters), `src/stab/` (de module StabApp Studio, nog leeg) en `src/koppeling/`. Een dubbelgeklikt bestand opent direct de juiste module: Tauri geeft pad en inhoud (opdracht `startbestand`); `.boxbuilder` → Boxbuilder, `.json` met `motifs` of `holes` → Studio. De .msi koppelt `.boxbuilder` aan Bound. **Libron overal (B9):** schermen en PDF's in Libron (OFL, ingebouwd in `src/gedeeld/lettertype/`). Libron heeft geen pijlen (→, ⟲); die tekens zet Bound in de PDF met DejaVu Sans als reserve (per teken, via de cmap van Libron; `gedeeld/pdf/letters.ts`), en in de schermen via `@font-face`. **Bewust veranderd:** de PDF's van Boxbuilder hebben nu Libron in plaats van DejaVu Sans (`m7-pdf` controleert "Libron"); de Playwright-tests van Boxbuilder starten met de onthouden keuze "boxbuilder" (`storageState` in `playwright.config.ts`); de identifier van de app blijft `dev.boxbuilder.app`, zodat taal en grijsbordformaten van Boxbuilder bewaard blijven. Nieuwe tests `tests/start/s0-bound.test.ts` (moduleherkenning, keuze onthouden, versie, teksten, Libron en reserve) en `tests/ui/start.spec.ts` (startvenster, onthouden, terug, lettertype). **Nog te doen door jou:** de repo op GitHub hernoemen naar `bound` (Settings → Repository name); GitHub stuurt de oude naam door, daarna `git remote set-url origin https://github.com/IceHedged/bound.git`.
- S1: referentiedata uit de Python-versie (B5) in `tests/stab/referentie/`, gemaakt met `maak_referentie.py` (uitleg in het script en in de README daar): 14 patronen (de 11 voorbeelden, kraakteken 210, tortoise 99 en lotus met een eigen rugmaat van 148 mm), per maat het uitgebreide patroon, de stappen, de reeks in het Engels en het Nederlands, controles, draad (3, 5, 8 mm, andere marges, de naaiproeven van tortoise en kraakteken), puntbeschrijvingen, alles ook met de verborgen knoop; motiefcontrole van 6 motieven, hernummeren, motief knippen (elk motief en de eerste module van elke groep); van elke PDF (template, handleiding EN/NL/met voorblad, stappenblad) de tekst per pagina met plaats in mm en een PNG per pagina (18 MB in totaal). Een echte template-PDF met het patroon als bijlage (`lotus_template_210.pdf`).
- S2: de kern in `src/stab/kern/`: `patroon.ts` (lezen met een zod-schema, B4; uitbreiden, meetkunde, hernummeren), `reeks.ts` (reeksschrijver, tekst, lezen van een reeks), `controles.ts` (één controle-motor, K2), `draad.ts`, `punten.ts`, `motief.ts` (regels 1–9), `knippen.ts` (motief knippen, hernummeren van een motief). `py.ts` rondt af zoals Python (gelijkstand naar even) en `json.ts` leest JSON met de volgorde van het bestand: JavaScript zet getal-sleutels altijd oplopend, Python niet (lotus heeft de maten "297, 210", woven gaten in aflopende volgorde). Tests `tests/stab/s2-kern-referentie.test.ts` en `s2-motief-knippen.test.ts` (103 tests): elke reeks letter voor letter gelijk aan de referentie, controles, rapport, draad en punten gelijk; alle tests van de steekbinding samen < 1 s.
- S3: tekeningen en PDF in `src/stab/teken/` en `src/stab/pdf/` (K3: alles SVG; hetzelfde SVG voor het scherm en de PDF): `template.ts` (draaddiagram en ponssjabloon, afgewerkt patroon, draadregel, hulpblok), `handleiding.ts` (voorblad, reekspagina's in 3 of 4 kolommen, verborgen knoop met doorsnede, sjabloon als laatste pagina; EN en NL), `stappenblad.ts` (schuin aanzicht, twists, weven, loep, a/b-vakjes, achterkant met arcering, verborgen knoop, eenvoudige kop, 2 en 3 kolommen), `schets.ts` (de schets van `jsb sketch` en het lijndiagram), `labels.ts` (gatnummers en vakken met een raster, K5). Tekstbreedtes zonder DOM met de breedtes van Libron zoals ReportLab ze meet (`src/gedeeld/lettertype/libron-maten.json`, gemaakt met `scripts/libron_maten.py`), zodat afbreken en plaatsen gelijk uitvallen. `maakStabPdf` zet de pagina's (staand en liggend) in één PDF met Libron in vier snitten; het patroon gaat er als bijlage in en komt er weer uit (K6; ook uit een template van StabApp). **Vergelijking met de referentie (B6, W3):** van elke pagina van elke template (17), handleiding (51) en stappenblad (15) dezelfde teksten op dezelfde plaats binnen 0,3 mm en in dezelfde grootte (`tests/stab/helpers/pdfvergelijk.ts` tegen de PyMuPDF-tekst); de schets letter voor letter. **Bewust anders (K4):** het stappenblad tekent een vervagende boekrand in 8 stukjes (StabApp: 90–140), voegt stukjes met dezelfde tint samen, arceert per lijn per grijstint, laat punten op een rechte draad weg en tekent het boek één keer per pagina als blok (`<use>`, in de PDF een formulierobject); tekst die buiten een kaartje of de loep valt wordt niet geschreven. **Snelheid en grootte (3.4):** template < 0,3 s (alle 17); stappenblad lotus 0,2 s en 0,8 MB als PDF (StabApp: 8,8 s en 8,0 MB), dom-tower (181 vakjes) 0,45 s en 1,1 MB (StabApp: 11,6 MB). Gevonden en hersteld: `expand` van een motief met lead-gaten werkte alleen als de reeksmodule al geladen was. Nieuw: `npm run test:zwaar` voor de tests die PDF's via jsdom opbouwen (> 1 s, W1); CI draait ze ook. Nieuwe afhankelijkheid `fflate` (W7): het pakket zat al in de app via jsPDF; nu direct, om een gecomprimeerde bijlage te kunnen lezen.
- S3b: opdrachtregel `bound stab` (B8) in `src/stab/cli/`: check, sequence, sketch, template, finalise, thread, verify, expand, renumber, extract, steps en motif, met dezelfde opties, uitvoer en bestandsnamen als `jsb` (zonder photo en stylerefs, B18). Nieuw daarvoor: `kern/project.ts` (indexregels, PROJECT UPDATES, het patroonbestand bewaren zoals jsb). `npm run build:cli` bouwt er één bestand van (`skill/stab-binding/scripts/bound.mjs`, 6 MB met jsdom voor svg2pdf; rolldown, dat al bij Vite zit) en zet de lettertypen ernaast. De nieuwe versie van de skill staat in `skill/stab-binding/`: SKILL.md met `node scripts/bound.mjs stab …`, de referenties en voorbeelden ongewijzigd uit stab-binding (de Python-repo blijft alleen lezen; de skill installeer je uit deze map). Tests: `tests/stab/s3b-cli.test.ts` (58 opdrachten: check, thread en sequence voor elk patroon en elke maat, motif voor 6 motieven; uitvoer letter voor letter gelijk aan `jsb`, referentie `tests/stab/referentie/cli.json`) en `tests/stab/s3b-skill.test.ts` (de 31 controles van `run_tests.py`, overgezet; PDF-teksten uit de SVG in plaats van pdftotext). Met de hand nagelopen: `bound stab check`, `thread --cut --left`, `sequence --lang nl` en `motif` geven dezelfde uitvoer als `python -m jsb`; `template` en `finalise` schrijven de PDF's met het patroon als bijlage.
- S4 (eerste helft): de lijst van alle handelingen van de Studio, uit de code en de tests van StabApp, in [docs/Bound – S4 lijst van handelingen StabApp Studio (ter controle).md](docs/Bound%20%E2%80%93%20S4%20lijst%20van%20handelingen%20StabApp%20Studio%20%28ter%20controle%29.md): 11 groepen, met per handeling de bron en de test in StabApp, 11 handelingen die in de functielijst 2.4 ontbraken, en 4 vragen. **Wacht op controle (V9)** voordat het canvas gebouwd wordt.
- S4 (tweede helft, na jouw akkoord op de lijst en de vragen Q1–Q4): de Studio in `src/stab/ui/studio/`. Het ontwerpmodel `kern/ontwerp.ts` (port van design.py, 93 tests) en de motiefmodus `kern/motiefontwerp.ts` (entry, exit, tie, generatorblok, vergrendelde kenmerken, hernummeren; 9 tests). Canvas (alle gereedschappen V, L, H, K, T, E; vangen op raster, gat en rand; schuine en hoekomslagen met keuzemenu; kader- en Shift/Ctrl-selectie; slepen, kopiëren en plakken met een spookbeeld; zoomen rond de muis, Passend, Ware grootte na Kalibreren), panelen (Ontwerp, Inspecteur, Stapvoorbeeld, Controles, Reeks, Modules, Notities en koppelingen), ongedaan maken en opnieuw met de naam van de handeling, autosave elke 2 minuten met een reservekopie (Q2), Foutzoeken met Ctrl+Shift+D alleen in de ontwikkelversie (Q3). Eén controlemotor voor Studio en Export (K2): de motor schrijft zijn regels in het Engels, gelijk aan de referentie; het nieuwe `controletekst.ts` toont ze in de taal van de interface met de termen van de handleiding (Q4; 45 regelvormen, test `s4-controletekst`: Engels komt letter voor letter terug). De reeks in het paneel volgt de taal van de interface. Bij de proef in de browser gevonden en hersteld: vanaf de rand een leeg rasterpunt klikken brak de omslag af (StabApp: melding, de randklik blijft staan); hetzelfde gat twee keer klikken stopte de lijn; na een omslag liep de lijn door (StabApp: het gereedschap stopt); Ctrl+S en de lettertoetsen deden niets zolang een vinkje de focus had.
- S5: de Bibliotheek in `src/stab/bibliotheek/` en `ui/bibliotheek/`: patronen en motieven, zoeken en sorteren, nieuw, openen, dupliceren, hernoemen, verwijderen (naar de prullenbak, Rust-opdracht `naar_prullenbak` met de crate `trash`, W7: Tauri heeft zelf geen opdracht voor de prullenbak, en verwijderen moet terug te halen zijn), tonen in de Verkenner, importeren, motief knippen, motieven beoordelen en als concept dupliceren. De mappen staan in `Documenten\Bound\Steekbinding\{Patronen,Motieven}`; bij de eerste start neemt Bound de mappen van StabApp over (K9, het origineel blijft staan). In de browser (ontwikkelen en Playwright) staat alles in localStorage. Hersteld: na opslaan in de Studio liet de Bibliotheek de oude stand zien tot je iets anders deed. Test `s5-bibliotheek`.
- S6: Export in `src/stab/export/` en `ui/export/`: patroon kiezen of slepen (ook een template-PDF met bijlage), maten, taal, dikte, verborgen knoop, welke bestanden (template, reeks, handleiding met of zonder voorblad, stappenblad in 2 of 3 kolommen of eenvoudig, diagram, patroonbestand), marges van de draad, voorbeeld van de pagina's, voortgang en Annuleren. Test `s6-export`; Playwright `tests/ui/stab.spec.ts`: een ontwerp tekenen tot alle controles slagen, ongedaan maken, opslaan, en lotus importeren en exporteren.
- S6, snelheid (3.4): **alles exporteren voor lotus** (2 maten, alle bestanden, stappenblad in 2 en 3 kolommen, diagram; StabApp: 120 s) duurde eerst 9,5 s in de gebouwde app en nu **4,1–4,2 s**. Test `tests/ui/stab-snelheid.spec.ts` (< 5 s); die draait in een eigen Playwright-project ná de andere UI-tests, alleen, omdat parallelle tests de tijd verstoren. Gemeten met de profiler van Edge; de stappenbladen waren het meeste werk (svg2pdf kost per SVG-element ± 40 µs). **Correctie op S3:** daar stond "stappenblad lotus 0,2 s"; dat was alleen de SVG. De PDF ervan kostte 2,6 s; nu ± 0,8 s. Wat er veranderd is: (1) **K4, gaten en nummers als blok:** de plaats van elk nummer blijft per vakje berekend (de nummers ontwijken de draden), maar vakjes met dezelfde gaten en dezelfde keuzes delen één blok per pagina. (2) **K4, elke eerdere draad als één pad:** één pad voor de witte rand en één voor de draad. **Bewust anders:** waar een draad van de rug op de kaft overgaat, tekende StabApp een kleine witte inkeping (de witte rand van het volgende stuk viel over het vorige); dat is weg. Kruisingen tussen draden blijven zoals ze waren. (3) **K4, eerdere draden als keten:** elk vakje toont de draden van het vorige plus één; per kader houdt de pagina een keten van blokken bij en een vakje tekent alleen de nieuwe draden. Vergeleken wordt op de getekende tekst zelf, dus het beeld is gelijk aan alles opnieuw tekenen (test `s6-stappenblad-keten`: de pagina's plat uitgerold, element voor element gelijk; met de hand: de PDF-pagina's met en zonder keten pixel voor pixel naast elkaar, alleen afrondingsverschillen onder een pixel). Geen `<use>` binnen een blok: svg2pdf rekent het kader van een blok zonder de `<use>`'s erin en knipte de rest weg (zo gevonden en hersteld). (4) De andere gaten bij het plaatsen van een nummer via een raster in plaats van langs alle gaten (zelfde toets). (5) Lettertypen één keer per sessie laden; DejaVu (de reserve) alleen in de PDF als een teken hem nodig heeft. (6) svg2pdf maakt voor elke tekst een nieuw canvas om de breedte te meten (voor een omhullend kader); `maakStabPdf` geeft het tijdens `doc.svg()` steeds hetzelfde canvas (de maten blijven gelijk). De test `s6-export.zwaar` controleert dat alle 13 bestanden gemaakt worden; de tijd meet hij niet meer, want daar draait svg2pdf op jsdom (± 1,5 × zo traag als de app).
- S7, N8 **Versies** (4.8): elke Opslaan in de Studio maakt een versie in `<naam>.versies/` naast het patroon (bestandsnaam = datum en tijd, zonder dubbele punt voor Windows); de autosave niet (VS1, VS2). Ten hoogste 50; daarna vervalt de oudste zonder naam (VS5). Paneel Versies onderaan de Studio: datum en tijd, aantallen gaten, lijnen en omslagen, het verschil met de vorige en een miniatuur (VS3). Bekijken opent een versie alleen-lezen; "Terug naar je ontwerp" geeft de eigen stand terug, met de geschiedenis. Terugzetten maakt eerst een versie van de huidige stand (ook als die niet opgeslagen is) en is één stap in Ongedaan maken (VS4). Naam geven (VS5). Hernoemen neemt de versies mee. Nieuw: `src/stab/bibliotheek/versies.ts`, `ui/studio/VersiePaneel.svelte`; tests `s7-versies` (VS6 en de andere regels) en een Playwright-test.
- S7, N7 **Rij van kopieën** (4.7): knop "Rij van kopieën…" en Ctrl+R voor een selectie of een module (RK1). Keuzes: aantal in de rij (het origineel telt mee: het is plek 1), gelijk verdeeld tussen kop en staart (de middens van n gelijke cellen, zoals de layout "fill") of een vaste afstand (de rij in het midden), randafstand kop en staart, spiegel elke tweede, spiegel om het midden (RK2). Het venster zweeft op het canvas, zodat het spookbeeld van de rij zichtbaar blijft; een plek die buiten de rug valt of een gat raakt is rood en Plaatsen kan dan niet (RK3). Plaatsen is één stap in Ongedaan maken; elke kopie wordt een module, genummerd zoals de layout ("flower 2" …) (RK4). Posities op het raster, met de afwijking in mm per kopie (RK5). Test `s7-rij` (RK6: lotus-motief, 7 op 210 → dezelfde gaten als fill; de lijnen zijn die van fill zonder de 6 verbindingen tussen de bloemen, die bij de layout horen en niet bij het motief) en een Playwright-test.
- S7, N5 **Foto als onderlaag** (4.6): paneel "Foto als onderlaag" in de Studio (FO1: JPG en PNG; HEIC als het systeem hem leest, anders een melding). Een nieuwe foto is zo breed als de rug; daarna schalen met twee punten en hun afstand in mm, of als "kop en staart van de rugkant": dan ook draaien en plaatsen in één keer (FO2, FO3). Foto verschuiven (slepen), draaien met een schuif, dekking 0–100 %, tonen of verbergen met P, vergrendelen (FO3, FO4). De foto ligt onder het raster; gaten springen naar het raster (FO5). Bound bewaart een kopie naast het patroon (`<naam>_foto.<ext>` en `<naam>_foto.json` met schaal en plaats), niet in het patroonbestand en niet in de exports; Hernoemen neemt hem mee (FO6). Nieuw: `kern/onderlaag.ts` (de rekenregel pixel ↔ mm, ook de SVG-matrix), `bibliotheek/foto.ts`, `ui/studio/FotoPaneel.svelte`. Tests `s7-onderlaag` (FO7: 2000 px, twee punten op 210 mm → 1 mm = 1 mm binnen 0,5 %) en een Playwright-test met een echte PNG.
- S7, N4 **Naaiproef bewaren** (4.5): paneel Naaiproeven in Export, bij de draadberekening. "Naaiproef toevoegen": datum, maat, genaaide dikte, gesneden lengte, rest aan het eind, afgeknipt van de beginstaart, verborgen knoop, notitie (NP1). De proef komt in het patroonbestand in de lijst `sewn_tests`; Bound voegt hem tekstueel toe, de rest van het bestand blijft letter voor letter (NP2). Alleen voor een patroon uit de Bibliotheek, niet voor een los geladen bestand. **Gecontroleerd (NP2):** `jsb check` van de Python-skill geeft met en zonder `sewn_tests` dezelfde uitvoer. Per proef: gebruikt, berekend (de snijlengte van het model bij de gemeten dikte), verschil in cm en %, groen/oranje/rood (NP3). "Draadmarges voorstellen" met ten minste 3 proeven (de Bibliotheek samen plus de startproeven): speling en staarten met het kleinste gemiddelde verschil, oud en nieuw naast elkaar, Overnemen of Annuleren, nooit automatisch (NP4). Gezocht op een rooster met de afronding van de snijlengte erin, zodat het voorstel nooit slechter is dan de huidige marges. **Eigen keuze, graag nakijken:** "gebruikt" telt de staarten niet mee en "berekend" wel; zonder ondergrens trekt het voorstel de staarten daardoor naar bijna 0. Daarom is elke staart ten minste 3 cm, en houden begin- en eindstaart hun verhouding (alleen hun som is uit proeven te halen). Startproeven tortoise 99 en kraakteken 210 uit `thread_calibration.json` in `src/stab/data/naaiproeven.json` (NP5; tornado en lotus niet: draad te kort, of dikte niet gemeten). Nieuw: `kern/naaiproef.ts`, `ui/export/NaaiproefPaneel.svelte`; tests `s7-naaiproef` (NP6: tortoise 99 → gebruikt 55, berekend 70) en een Playwright-test.
- S7, N9 **Exportbundel** (4.9): knop "Alles voor het atelier" in Export: per gekozen maat template, handleiding met voorblad, stappenblad (de gekozen kolommen, ook als het stappenblad in Export uit stond), reeks, patroonbestand en een overzichtsblad (EB1). In een map `<naam> – atelier – <maat>` of als zip met die map erin; de keuze wordt onthouden (EB2). Overzichtsblad van één pagina: titel, rugmaat, genaaide dikte, aantal gaten, draad te snijden (dezelfde berekening als de template), bij een verborgen knoop de staarten, wat je nodig hebt, de bestanden met hun aantal pagina's, en de laatste naaiproef van die maat (EB3); de teksten in de taal van de export, uit de i18n-bestanden. Lotus 210: 0,95 s (EB4, in `stab-snelheid.spec.ts`). Nieuw: `src/stab/export/bundel.ts`; test `s7-bundel` (EB5: lotus, 210, NL → 6 bestanden, het overzichtsblad noemt de draadlengte van de template; zip; naaiproef en staarten) en een Playwright-test.
- S7, N10 **Direct afdrukken** (4.10): knop "Afdrukken…" bij elke PDF in Export en "Alles afdrukken" bij de bundel (DA1). Bound drukt dezelfde SVG-pagina's af als in de PDF (K3), in een verborgen document met de paginamaat in mm en marge 0, elke pagina in zijn eigen richting (benoemde CSS-pagina's); zo staat de afdruk op werkelijke grootte en niet "passend gemaakt" (DA2). Met de hand nagekeken in headless Edge: template liggend 297 × 210 mm en stappenblad staand 210 × 297 mm, Libron ingebed. Bij een template eerst de melding over 100 % en de schaalbalk (DA3). Papierkeuze A4, A3 of Letter (onthouden); past een pagina niet, dan een waarschuwing met het papier dat wel past (DA4; de richting kiest Bound zelf per pagina). Na het afdrukken van een template de vraag "Is de schaalbalk 100 mm?", bij Nee uitleg over schaal, passend maken, marges en papierformaat (DA5). De paginaopbouw van de export staat nu in één functie `pdfPaginas` (export en afdrukken gebruiken dezelfde pagina's). DA6 (de schaalbalk echt meten) is de handmatige proef in S8. Nieuw: `export/afdrukken.ts`, `ui/export/AfdrukVenster.svelte`, `ui/export/drukaf.ts`, `letterCss()` in `gedeeld/pdf/letters.ts`; test `s7-afdrukken` en een Playwright-test.
- S7, N6 **Boek naar doos** (4.4): knop "Maak een doos voor dit boek" in de Studio (paneel Ontwerp) en in Export (BD1). Een venster vraagt de breedte van het boek (onthouden per patroon) en de soort doos: Chitsu, doos met kraag of clamshell; rugmaat (= de hoogte van het boek) en genaaide dikte komen uit de Studio of Export, met een gemeten dikte uit de laatste naaiproef als die er is (BD2). Bound opent Boxbuilder met een nieuw ontwerp "Doos voor <titel>" (BD3): **Chitsu** met W × H × T = het boek (de template rekent de ruimte, H11.7: W + 2, H + 2, T + 1); **clamshell** = O3a met L × W × T = het boek (H11.6: L + 2, W + 1, T + 1); **doos met kraag**: invoer is de binnenmaat van de bak, dus Li = hoogte + 2k + 1 en Wi = breedte + 2k + 1 met k = t + 2p (de inhoudsregel uit het regeldocument, A1), Hi = dikte + 1. **Eigen keuze, graag nakijken:** voor de doos met kraag noemt het regeldocument geen boekregel; dit is de oorspronkelijke inhoudsregel, en de hoogte dikte + 1 heb ik zelf gekozen. Het .boxbuilder-bestand bewaart de verwijzing naar het patroon (nieuw veld `bron` in het schema); bij het openen kijkt Boxbuilder in de Bibliotheek of de dikte veranderd is en meldt het dan (BD4). Nieuw: `src/koppeling/boekdoos.ts`, `src/koppeling/controleer.ts`, `src/stab/ui/DoosVenster.svelte`; test `tests/koppeling/s7-boekdoos.test.ts` (BD5: lotus 210 × 148 × 5 → chitsu, P2 in de stuklijst 150 × 212; clamshell en kraagdoos; de verwijzing en de dikte-melding) en een Playwright-test.
- S7, N2 **Naaisimulatie** (4.3): knop "Naaisimulatie" (toets S) in de Studio; de schuif staat onder het canvas en bewerken is uit tot Esc (NS1). Gebruikt de reeks van de kern voor het ontwerp zoals het is (rugmaat, verborgen knoop); niet naaibaar → de knop is grijs met de reden (NS2). Stap k: de draad van stap 1 … k−1 normaal, stap k in de accentkleur, de rest niet; de draad aan de andere kant gestippeld, met B de achterkant zelf; omslagen naar hun rand; het afhechten vormt aan het eind de laatste lijn op de voorkant (NS3). De naald in het gat van stap k en de zin erboven, "Stap 14: uit bij 4" (NS4). Pijl links en rechts, Home, End, spatie (afspelen en pauze), 1, 2 of 4 stappen per seconde; een klik op een stap in de Reeks springt erheen en de Reeks volgt de schuif (NS5). Bij kruisingen ligt de draad volgens de weefregels boven (met `back: "swap"` omgekeerd op de achterkant), zonder regel de later genaaide (NS6). **Let op:** NS4 zegt "zelfde zin als de reeks", NS7 "Stap 14: uit bij 4"; de reeks zelf zegt (gelijk aan de referentie) "Step 14: uit 4". Ik heb NS7 gevolgd: een eigen zin in de taal van de app. Nieuw: `kern/simulatie.ts`; test `s7-simulatie` (NS7: lotus 210, stap 14 van gat 5 naar gat 4 aan de achterkant, naald bij 4; na de laatste stap elke lijn van het lijndiagram één keer op elke kant; NS6 met stars: 3–4 boven 1–2) en een Playwright-test.
- S8: **release Bound 0.7.0**. Alle snelheidsdoelen van 3.4 zijn nu tests, gemeten in de gebouwde app (Playwright-project "snelheid", alleen en als laatste): app starten 145 ms (doel 1,5 s), stappenblad lotus 210 als PDF 0,79 s (doel 1 s), alles exporteren lotus 4,1 s (doel 5 s), alles voor het atelier 0,95 s; controles na een bewerking < 50 ms (`s8-snelheid`, tortoise, kraakteken en lotus); alle tests van de steekbinding samen 13 s (doel 20 s). De analyse van de Studio staat daarvoor nu in de kern (`kern/analyse.ts`), zonder scherm te testen. Opdrachtregel: `template`, `finalise` en `steps` zonder `-o` geven nu dezelfde melding als `jsb` (foutcode 2) in plaats van een Node-fout; `skill/stab-binding/scripts/bound.mjs` opnieuw gebouwd met het stappenblad van S6. **Nog te doen door jou:** de proef van S8 (tortoise 99 naaien met alleen de PDF's uit Bound; elke afwijking wordt een issue), DA6 (een template 210 afdrukken en de schaalbalk meten: 100 mm ± 0,5), de repo op GitHub hernoemen naar `bound`, en het besluit om StabApp naar het archief te zetten (de Python-repo blijft voor mij alleen lezen).
- Studio, controles met de nummers van het canvas (G2): `analyseer()` hernummerde de gaten pas bij het opslaan, dus de controles, de reeks en de waarschuwingen gebruikten de interne nummers van het tekenen. Een naaibaar patroon met het knoopgat op nummer 26 gaf "holes are not numbered in order of first use (first wrong: [26, 3, 2])" en de reeks zei "in 26", terwijl het canvas de nummers van de schrijver toonde. Nu voert `analyseer()` onder dezelfde voorwaarden als `bewaarPatroon()` (bewerkbaar, naaibaar, geen vaste route) eerst `renumberMet()` uit (nieuw in `kern/patroon.ts`: `renumber()` plus de totale toewijzing intern → nieuw) en draait reeks, controles, rapport, draad en waarschuwingen op de hernummerde instance: dezelfde nummers als in het opgeslagen bestand. `Analyse.nummers` is intern → nieuw (het canvas blijft met interne sleutels werken), nieuw is `Analyse.intern` (nieuw → intern). Rood en oker op het canvas en het aanklikken van een controleregel (`selecteerUitTekst`) zetten de gatnummers uit de tekst terug naar interne nummers. Ook aangepast: het stapvoorbeeld in het paneel (de instance van de analyse in plaats van een nieuwe, ongenummerde; draadsleutels van een kruising via `nieuweSleutel()`; volgorde van de omslagen bij een punt) en het lijndiagram dat Studio exporteert. De naaisimulatie rekent op `analyse.inst` en de stappen in dezelfde nummers; die hoefde niet te veranderen. Een ontwerp dat al genummerd is, of een vaste route, geeft dezelfde uitkomst als eerder. De reeksen van `tests/stab/referentie/` zijn letter voor letter gelijk. Test `tests/stab/s4-analyse-nummers.test.ts`.
- Bibliotheek, miniaturen direct zichtbaar: de cache in `BibliotheekScherm.svelte` was een gewone `Map`; na het laden deed de code `items = [...items]`, maar de nieuwe array had dezelfde objecten, dus het keyed `{#each}` rekende `{@html miniatuur(it)}` niet opnieuw uit. De miniaturen verschenen pas bij een andere sortering. Nu is de cache een `SvelteMap` (uit `svelte/reactivity`, geen nieuwe bibliotheek, W7), is `items = [...items]` weg, leest het effect de cache met `untrack()` en houdt een niet-reactieve set `bezig` bij, zodat een bestand niet twee keer wordt gelezen. De motiefvoorbeelden (`motiefVoorbeeld`) worden synchroon gemaakt en hadden dit probleem niet; die zijn niet veranderd. Playwright-test in `tests/ui/stab.spec.ts`: na het importeren bevat elke `.mini` een `<svg>`, zonder de sortering te wijzigen (zonder de aanpassing mist de `<svg>`).
- S8, CI: de eerste release-run faalde op de snelheidstests (alle andere tests slaagden): de runner van GitHub is 1,4 tot 2 keer zo traag als de eigen machine (template dom-tower 353 ms tegen 300, alles exporteren 5,8 s tegen 5, stappenblad 1,15 s tegen 1). **Besluit:** lokaal gelden de grenzen van 3.4; op CI (GitHub zet `CI=true`) een ruimere grens (`tests/helpers/snelheid.ts`): × 1,5 voor de kern (vitest) en × 3 voor de metingen in de app (Playwright). De browsertests bleken op de runners van GitHub per run 1,4 tot 2,9 keer zo traag (alles exporteren 5,8 s in run #48, 11,2 s in run #51); met × 1,5 faalde de tweede release-run nog. De template-test meet nu de snelste van 3 keer, zodat het opwarmen van de JavaScript-motor niet meetelt (zoals eerder bij de vakindeling). De tag `v0.7.0` staat opnieuw, op de herstelde commit.

## 0.6.1 – 27 november 2026

Volgens [plan 0.6.1](docs/Boxbuilder%20%E2%80%93%20plan%200.6.1%20schotten%2C%20binnen%20en%20buiten%2C%20bouwvolgorde%20en%20grijsbord.md), stappen W0–W10. Open punt V5 (veelhoekbak, kraag in één stuk): variant B, gekozen 27 nov.

- W0: regeldocument aangevuld: H8.7 vrij boetseren naar handleiding (VB1–VB6; AF1: plan 0.6.1 noemt H8.5, dat bestaat al), H12.9 schotten in een bestaande bak (SC1–SC8), H15.7 binnen en buiten per exemplaar (BZ1–BZ6), H16.6 zijden en penseel (PZ1–PZ4) en linnen blijft linnen (N34), H17.7 schakelaar "Bekleed alle bakken" (N35), H18.5 hele bovenkant als klep (N32), H18.6 kraag in één stuk papier (VK1–VK7, variant B), H20.1 teksten (TX1–TX4), H20.9 gebruiksvriendelijke bouwvolgorde (GV1–GV9), H24 GB6–GB13; besluiten N23–N35 en de correctie van plan 0.6 (6.9) in H10. Fixture `tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder`.
- W1: grijsbord (GB6, GB7). Oorzaken F14 en F15 bevestigd met rode tests (O3 en D7 verloren delen; LV2–LV3 4 mm uit elkaar). Nieuwe guillotine-indeling in `kern/kartonindeling.ts`: een vel komt erbij zolang een deel nergens past (geen deel kwijt), de delen die een groter formaat nodig hebben eerst en de kleine vullen de rest (GB10), tussenruimte 0 tussen rechthoeken en 2 naast een polygoon (N30), 30 combinaties van volgorde, keuzeregel en splitsing, de beste op aantal vellen, oppervlak en gedeelde sneden (GB11); `sluitAan()` wordt niet meer gebruikt voor het grijsbord. Clamshell met lade: 4 × A4 (K1 + RV + LV1, K3 + LV2 + LZ1, K2 + G, RA + H1 + RZ1) en 5 × A5, alle 17 delen op een vel. Veranderde snapshot: `h24-grijsbord` (kraagdoos, nog steeds 4 × A5, andere verdeling: GB7). Nieuwe tests GB6 (elke kaart), F14, LV (x = 40 en 80), tussenruimte bij een polygoon.
- W2: binnen en buiten per exemplaar (BZ1–BZ6, N25). Oorzaak F5/F7a bevestigd met rode tests (bakkentoren D1/D5 n = 2 … 12 en D6: BZ-a, BZ-b, BZ5, BZ6 rood op 0.6.0). `Blokzijde.exemplaar`: `blokzijden()` rekent midden en randen per exemplaar; `metExemplaren()` (`kern/onderdelen.ts`) vult het exemplaar in `berekenTemplate` uit de exemplaren van de onderdelen (lades, bakken, deuren, kappen, schalen; BZ2). De bodem van elke bak van de bakkentoren expliciet (BZ3). Nieuw ook gevonden: het front van een gedraaide lade (D6, lade 2–4) had een vaste zijde "voor"; nu het vlak van de dikte-as met het midden van front en achterwand (`deel`, `ref`). Tests `h15-binnen-buiten` (BZ-a, BZ-b, BZ5 en BZ6 voor elke kaart en de bakkentoren D1/D5 met n = 2 … 12); de bestaande tests van O5 en O3 blijven groen (BZ-c). Schermafdruk [W2](docs/0.6.1/w2-bakkentoren-5-lagen-binnen.png).
- W3: penseel en zichtbare zijden (PZ1–PZ4, N26). Eén bron: de 3D-kleuren en het penseel gebruiken `vlakIndexen()` (`kern/zicht.ts`) per zijvlak-index; `Zijdekleuren` is nu blok → index → kleur. Een prisma heeft een eigen geometrie met een materiaalgroep per zijvlak (PZ2), niet meer één kleur dubbelzijdig (F6b); een klik geeft het zijvlak. `vlakIndexen` rekent het midden per exemplaar en voegt een blok dat binnen én buiten in één vlak staat samen; een platte prisma (dak, driehoek) krijgt geen dunne zijkant meer als groot vlak. Dekkingstest PZ3 (`h16-zichtbare-zijden`, `zichtPerZijvlak`): elke kaart dicht en open, 6 kijkhoeken, ≥ 5 %; plaatranden (vierhoek met een zijde ≤ 3,5) tellen niet (AF3); bewust verborgen zijden met reden in `kern/verborgen.ts` (O3, O3a: binnenzijde van de rug onder de binnenscharnieren; O3a: rand van K1 onder de omslag). De test vond en herstelde (vervroegd uit W6): bakkentoren `helftA/B.binnen` met de binnenzijde van dak en bodem, als polygonen met spiegel − 2 (F6c); D2 `romp.buiten` terug (F8) en `deur.binnen` met de binnenzijde van de deurdriehoeken (polygonen, spiegel − 2); D3 kraag aan beide zijden (schotpapier over de bovenrand). Playwright PZ4 (`penseel-zijden.spec.ts`): bakkentoren D1, D5 en D6: een klik met het penseel op een zichtbaar punt van de binnenkant verandert alleen het binnenvlak, vaste punten op de buitenkant houden hun kleur. Schermafdruk [W3](docs/0.6.1/w3-d6-penseel-binnen-lades-open.png).
- W4: schotten per segment (SC1–SC8, N23, N24). Oorzaken F1 en F2 bevestigd met rode tests (SC-a, SC-b, SC-c, OD1 bij O5 en D2 met vakken). Elk schot met een segment hoort bij het onderdeel waarvan de omhulling het bevat (SC2: het kleinste exemplaar); per gastheer een onderdeel `schotten.<segment>` (bij herhaling één onderdeel × n), direct na de gastheer, met een eigen vlak `schotten.<segment>` als er meer gastheren zijn (het papier van "schotten" geldt tot de gebruiker iets anders kiest). Samenvoeging "Schotten in de <gastheer> plaatsen" (bij een deel van de bakken "Schotten in bak 2 plaatsen") ná binnen bekleden van de gastheer en vóór elke andere samenvoeging met die gastheer (SC3, `eerst`). Tekening: de gastheer alleen, open, met de schotten in de accentkleur, groot naast het vakdiagram van dit segment (SC5); schotten bekleden: één schot per soort, plat (SC4). Vouwreeks schotpapier met eigen fases (SC6, vlaktype → soort "schot"). OD1 is een harde fout: melding `blok-zonder-onderdeel` in het resultaat en de export weigert (SC-d). D6: het kruisschot KS (zonder segment) blijft bij de koker. Veranderde testwaarden: `h20-onderdelen` (O1, O2, O4: `schotten.bak`, `schotten.bakBoven`, `schottenPlaatsen.<segment>`), `h9-handleiding-template` (kop "Schotten in de bak plaatsen"; Engels "Dividers into the box", ≤ 5 woorden). Schermafdrukken [W4 romp](docs/0.6.1/w4-clamshell-schotten-plaatsen-1.png) en [W4 lade](docs/0.6.1/w4-clamshell-schotten-plaatsen-2.png).
- W5: bouwvolgorde GV en teksten TX. `gvFouten()` (GV9 naast BV6 en HL9): GV1 (geen binnen bekleden van de gastheer na een inzet), GV2 (inzet klaar vóór plaatsen), GV4 (inzet vóór elke andere samenvoeging van de gastheer), GV5 (× n), GV8 (een onderdeel niet opnieuw opgepakt na een samenvoeging; een scharnier onder het papier, BV5, uitgezonderd). De test vond: bakkentoren helften binnen ná de bakken (F18; nu N28: helften binnen vóór de bakken, correctie van plan 0.6, 6.9) en D3 kraag ná de klep (nu de kraag in de beklede bak vóór het klepscharnier, 6.6). Schotten plaatsen komt nu ná de hele gastheer (ook een front). TX1–TX3: de uitleg van een bekleedstap volgt uit vlaktype, onderdeel en eigenschappen (schotten, lusje, binnenscharnieren, sluiting): geen "De schotten komen daarna" zonder schotten, binnenlinnen en de linnen strook van D7 "Lijm het linnen over de spleet", een kraag is geen schot; nieuwe teksten `huitleg.bakBinnen`, `binnenNaLusje`, `binnenNaSluiting`, `binnenNaScharnier`, `linnenStrook`, `kraagBekleden`. GV6: droogtijd per stap (10 min onder gewicht; 24 uur bij kast bekleden en lijmen op de kast) met "ga intussen verder met <onderdeel>". Tests `h20-bouwvolgorde-gv` (GV9, TX4, GV6) voor elke kaart en de varianten met schotten en kraag. Veranderde testwaarden: `h17-h19-handleiding` (bakkentoren: helften binnen vóór de bakken), `h20-onderdelen` (D3: kraagPlaatsen vóór klepScharnier).
- W6: correcties per template (hoofdstuk 6). **6.1 ladekast** (N27, F17): legplanken P2 … Pn zijn een eigen onderdeel `legplank` (× n − 1); romp binnen in één binnen-kruis met de achterwand als midden (V6: kruis, geen strook; 384 × 354 bij de standaard, was 15 stukken); vlaktype `legplank` (één vel om elke plank: boven, voorrand, onder; 158 × 252); stap "Legplanken plaatsen (× 2)" met een mal van de vakhoogte (GV3, "Hulpmiddelen" in de stuklijst en op het voorblad); de stappen noemen P1, P4 bij de romp en P2, P3 bij de legplanken. **6.2 D2**: idem via de gedeelde romp; `romp.buiten` terug (W3). **6.3 kabinet**: F9 bevestigd: het scharnier K3–K4 kreeg de as van de beweging van het L-deksel (`draaiVan`); nu de geometrische as, en `platteKast` legt elke plaat exact op het linnen (één vlak, spleet = strook − 2 × 15: g, en t bij de vaste hoek). F10/N34: met sierpapier op de kast een eigen vlak `kast.scharnieren` (rol Linnen) met de buitenstroken onder het papier en de binnenscharnieren; die staan bij Linnen, niet bij het sierpapier. **6.5 bakkentoren**: schakelaar "Bekleed alle bakken" (N35, standaard aan; `bakkenApart`, `perBak`, `alleBakken`): uit = vlakken `bak1.buiten` … met het papier van alle bakken als start; de handleiding houdt bakken met hetzelfde papier samen (× n) en geeft een bak met eigen papier een eigen reeks. **6.6** vakken in D3 (binnen de kraag, schotten ná de kraag, KB vrij) en D4 (middenbak) (F11); de gastheer van een schot is het onderdeel waarin het op een plaat staat (SC2; anders werd een schaal van D4 de gastheer). **6.7 D6**: `koker.binnen` (F7b): per vak één binnen-kruis (AF6: bouwvolgorde zoals 0.6, de koker zonder kruisschot en top is niet stevig). **6.8 D7**: schakelaar "Hele bovenkant als klep" (N32): klep Lo × Wo, scharnier (Lo − 4) × 31, geen BP, kappen eraf (schuif ekb + 5), KB vrij pas met de kappen eraf, e en ov grijs. **6.9 veelhoekbak**: kraag in één stuk papier, variant B (N33, VK1–VK7, AF7): vlaktype `veelhoek-kraag` (8 × (ak + g) + 15 × 2·kh + t − 2, vouwlijnen per hoek en op de bovenrand, V-inkeping en strook g per hoek), één stap "Kraag maken en bekleden" met een vouwreeks van 5 fases, label "strook rondom". GV7-test: stukken papier per kaart tegen 0.6.0 (O5 22 → 10, D2 35 → 28; bakkentoren + 4 en D6 + 4 voor de nieuwe binnenvlakken). Veranderde testwaarden en snapshots: `h15-uitslagen-scherm` (O5: romp.binnen kruis, legplank), `h15-bekledingsvlakken` (O5 met legplank), `h20-onderdelen` (O5, D2 met legplank), `h16-sjablonen` (N34: kast.scharnieren blijft linnen). Schermafdrukken [ladekast legplanken](docs/0.6.1/w6-ladekast-legplanken-plaatsen-1.png), [kabinet kast plat](docs/0.6.1/w6-kabinet-kast-plat-1.png), [D7 hele klep open](docs/0.6.1/w6-d7-hele-klep-open.png), [veelhoekbak kraag](docs/0.6.1/w6-veelhoekbak-kraag-vouwreeks-1.png), [bakkentoren alle bakken uit](docs/0.6.1/w6-bakkentoren-alle-bakken-uit.png).
- W7: grijsbord beter (GB8–GB13). Velrand bijsnijden (0 / 2 / 5, GB8): het bruikbare deel begint na de rand; het snijoverzicht noemt hem. Formaatkeuze (GB13) in het paneel Grijsbord: A5 (A4 als nodig) / A4 / een eigen formaat (`grijsbordKeuze`, bewaard in het ontwerp als `grijsbord.formaat` en `grijsbord.velrand`). Elk vel noemt het grootste restdeel ("Rest (bruikbaar) 148 × 52", GB12). De zoektocht over volgordes, keuzeregels en splitsingen (GB11, W1) haalt de testwaarden van 7.3 precies: ladekast (3 lades, 2 × 2 vakken) 13 × A5, met A4 gekozen 6 × A4; clamshell met lade (21 delen) 4 × A4 (K1 + RV, K3, K2 + G, RA) en 5 × A5, met A4 gekozen 7 × A4; kraagdoos 4 × A5; rekentijd < 20 ms. Veranderde testwaarde: `h24-grijsbord` (de titel van een vel kan het restdeel noemen). Schermafdrukken [W7 snijoverzicht](docs/0.6.1/w7-ladekast-snijoverzicht-1.png) en [W7 vel met LV](docs/0.6.1/w7-ladekast-grijsbord-vel-1.png).
- W8: vrij boetseren naar handleiding (VB1–VB6, N31). `zoalsIn3D` (het open log per blok een uitzondering, een nieuw deel vrij, een verwijderd deel verwijderd), `effectiefOntwerp` en `effectiefResultaat` (VB1): met een open log rekenen stuklijst, papier en grijsbord in de app met het ontwerp zoals in 3D; de PDF tekent voorblad en stappen met de blokken zoals in 3D (uitzonderingen, vrije delen). Export met een open log (VB2): dialoog "Doorvoeren en exporteren" (standaard), "Exporteren zoals in 3D", "Annuleren". Papier volgt (VB4): een vlak met een gewijzigd blok krijgt zijn maat uit de omhulling van zijn blokken, met de melding "Papier van … past niet meer" als de blokken ongelijk veranderd zijn. F13 bevestigd en een tweede oorzaak gevonden: bij "Doorvoeren" van het vrij-bestand werd SK 31,5 × 5 in plaats van 9,5 lager, omdat de schothoogte werd verschoven vanaf de al verlaagde afgeleide hoogte (na Hb − 11) en in elk segment; nu vanaf de hoogte van vóór de wijzigingen en alleen in het segment van het verschoven schot. VB6 met `tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder`: Doorvoeren en Zoals in 3D geven RA 69 × 35, RZ 32 × 35, SK 31,5 × 16; voorblad en 3D-weergave gelijk (OS1); het papier van de romp 11 lager. VB3: RV staat als 69 × 18, dikte 2. Schermafdrukken [W8 voorblad](docs/0.6.1/w8-vrij-voorblad.png) en [W8 stap 2](docs/0.6.1/w8-vrij-stap-2.png).
- W9: PDF van elke kaart, de extra gevallen van 0.6 en de 10 exports van 27 nov opnieuw met dezelfde instellingen (afgeleid uit de PDF's; `tests/exports-061.ts`; het vrij-bestand met "Doorvoeren") in [docs/0.6.1/pdf](docs/0.6.1/pdf/) (34 PDF's), de pagina's tot de eerste aftekentekening als PNG (492) in [docs/0.6.1/pdf/png](docs/0.6.1/pdf/png/). Controlelijst [docs/0.6.1/controle.md](docs/0.6.1/controle.md): de 11 punten van hoofdstuk 11 worden voor elke PDF nagerekend door `tests/h20-controle-061.test.ts`; alle 35 gevallen groen.
- W10: versie 0.6.1. De atelierproef (ladekast met de nieuwe volgorde: romp binnen in één stuk, legplanken los met de mal, met alleen de PDF) is nog niet gedaan; elke afwijking wordt een issue. De besluiten N23–N35 met status "voorstel" en de afwijkingen AF1–AF7 in H10 zijn nog niet bevestigd.

## 0.6.0 – 27 november 2026

Volgens [plan 0.6](docs/Boxbuilder%20%E2%80%93%20plan%200.6%20handleidingen%20per%20onderdeel%2C%20vouwreeksen%20en%20grijsbord.md), stappen Z0–Z11. Hoofdstuk 10 van het plan (raster in Edge) is niet uitgevoerd: door de gebruiker zelf opgelost (H10, U6).

- Z0: regeldocument aangevuld: H20.4 onderdelen (OD1–OD4, tabel per template), H20.5 aanzicht van een stap (AZ1–AZ7), H20.6 bouwvolgorde (BV1–BV7, vervangt LT4), H20.7 templatekeuze (TK1–TK5), H20.8 terminologie (TM1–TM4), H23 vouwreeks (VR1–VR6), H24 grijsbord in vellen (GB1–GB5), H11.5 frontplaat optioneel, H11.7 chitsu met sierpapier buiten, H18.5 D7 met kappen die elkaar raken, HL1 en HL10 herzien; besluiten N11–N22 in H10. Verschillen en voorstellen (te bevestigen) U1–U10 in H10: U1 de nieuwe hoofdstukken heten H23 en H24 (H22 bestond al), U2 D7: de invoer e bepaalt alleen nog Lm en de vaste platen, U3 de foto box7.jpg toont kappen die elkaar niet raken (N15 geldt), U4 bakkentoren D1 = de basis, U5 eigen assenstelsel = gesloten stand op de tafel (deksel omgedraaid voor binnen), U6 raster overgeslagen, U7 gleuf door voorwand (en frontplaat), U8 kast plat op het linnen, U9 veelhoekbak: strook 5 fases + bodem = 6, U10 bakkentoren: sluiting volgens BV4 (vóór de binnenbekleding).
- Z2: terminologie (N18): korpus → romp (vlak-ids `korpus.*` → `romp.*`, delen, teksten), karkas → skelet; migratie van oude bestanden (TM2: een bestand van 0.4/0.5 opent met dezelfde kleuren). D2: groep "korpus" van de middendriehoeken heet "middendriehoek". Veranderd: snapshots `h15-uitslagen-scherm` (O5 `romp.*`) en `handleiding-stap-2.svg` ("Skelet lijmen"); tests h5-h6-handleiding, h15-bekledingsvlakken, h18-templates.
- Z3: onderdelen in de kern (`kern/onderdelen.ts`, OD1–OD4): per template de onderdelen (bak, deksel, romp, kast, lade × n …) en samenvoegingen; elk blok (ook sluiting, lusje, strook) bij precies één onderdeel; eigen assenstelsel (OD2); een kast plat op het linnen (U8).
- Z4: "open" heeft één bron (AZ4): `kern/stand.ts` (`standVan`, `standBij`): scharnieren, lades (60 % uit), D7 eerst de kappen, het losse deksel; de 3D-weergave bouwt haar bewegingsboom met `drie-d/boom.ts` uit dezelfde maten; test OS1 vergelijkt voor elke template de hoeken van het voorblad met de 3D-boom. Gedraaide blokken houden hun vorm (AZ7, `Blok3D.vorm` met matrix): K3 van de scharnierdoos is geen dik blok meer. Kijkhoeken en zichtbaarheid (`kern/zicht.ts`, AZ1: 6 kijkhoeken, raster met verdekking, voorkeur van boven, ≥ 40 %), doorsnede bij binnen bekleden (AZ2), deksel en dekselbak binnen omgedraaid (AZ3), codes op de grootste zichtbare zijde van elk kartondeel (AZ6). Nieuwe tekenaar `teken/tafereel.ts` (kijkhoek, vorm, kleur per zijvlak, codes, papier, pijlen).
- Z1, Z5: handleiding per onderdeel (BV1–BV7): karton snijden → per onderdeel skelet, scharnieren onder papier, buiten, binnenscharnieren, lusjes en sluiting, binnen, front → samenvoegingen zodra hun onderdelen klaar zijn → Klaar (dicht en open). Unieke kop per stap (AZ5, bijv. "Deksel binnen bekleden (omgedraaid)", "Binnendoos buiten bekleden – Vaste bovenplaten"); tussenkop "Onderdeel: …" met een kleine tekening; samenvoegstap met het nieuwe onderdeel verschoven en een pijl (OD3); volgordetest `volgordeFouten` (BV6) naast de dekkingstest (HL9). De vaste stappenreeks (`templates/stappen.ts`, REEKS) is vervallen. De bakkentoren gebruikt de algemene generator (N16); `pdf/bakkentoren.ts`, `teken/bakkentoren.ts` en het vangnet `h20-bakkentoren-pdf` zijn vervallen (de lagen per helft en de diagonaal staan in de stappen). Een front zonder frontplaat met het papier van de lade heeft geen eigen stap meer (BK2). Bewust herschreven tests: h9-handleiding-template, h15-handleiding, h17-h19-handleiding, h20-handleiding, h11-lusje (stap-ids per onderdeel; kop max. 5 woorden zonder de naam van het vlak na "–"; codes in het vlak in de tekstkadertest).
- Z6: vouwreeks (H23, `kern/bekleding/vouwreeks.ts`): de uitslag wordt een vlakke graaf van contour en vouwlijnen; elk gebied een paneel; het basispaneel op zijn zijde van het skelet; elk ander paneel draait om zijn vouwlijn tot het op het karton past (ook 180° om de dikte t, n-hoeken); fases per vlaktype (kruis, strook, kast, plaat, polygoon, binnen, scharnierstrook), andere delen als eigen fase (VR4), 3 … 6 inzetten met tekst, pijlen en gearceerde lijmkant. In elke bekleedstap, en in stap 5 van de kraagdoos in plaats van de vaste hoekuitsnede (veranderde snapshot `handleiding-stap-5.svg`). Zijvlakken per index (ook prisma's: veelhoekbak, D2–D7). Schermafdrukken [docs/0.6/z6-vouwreeks-kraagdoos.png](docs/0.6/z6-vouwreeks-kraagdoos.png), [docs/0.6/z6-vouwreeks-o2-kast.png](docs/0.6/z6-vouwreeks-o2-kast.png).
- Z7: correcties per template. **Frontplaat (N14)**: schakelaar "Frontplaat" (O5, D2), standaard uit; zonder frontplaat één voorwand, geen LF; een bestand van vóór 0.6 houdt de frontplaat met een melding. Veranderde testwaarden: O5-lade zonder frontplaat bodem 154 × 119 en zij 119 × 40 (met frontplaat blijven 154 × 117 en 117 × 40 gelden; de tests met die waarden zetten de frontplaat aan: h11-templates-o3-o5, h12-lades-bewerken, h13-sluiting-3d, h15-uitslagen, h18-templates, h20-snijoverzicht Q2 × 9); D2-lade LB/LZ 115,5 → 117,5; snapshots `h15-uitslagen-scherm` (O5), `h18-templates` (D2), `template-o5.svg`, `template-d2.svg`. **D7 (N15)**: de kappen raken elkaar in het midden: ek = Lo/2 + 0,5 = 112,5, buitenlengte 114,9, schuif Lm/2 + 5 = 59, overlap 53,5 (testgeval letterlijk); melding bij overlap < 20. Veranderde testwaarden: kapD 68 → 112,5; KC 55,5 × 70 → 55,5 × 114,5; KB/KU 119,5 × 70 → 119,5 × 114,5; buitenmaat 228 → 229; schuif 15 → 59; KB: botst bij 50 mm, vrij bij 59; snapshots `h18-templates` (D7), `h19-bekleding-schuin` (kap), `template-d7.svg`. **Sierpapier buiten op een kast (N22, 6.6, 6.8)**: de buitenscharnieren worden losse linnen stroken (g + 2 × 15 × plaatlengte) in een stap vóór de buitenbekleding. **Scharnierstroken** van D2 (deur aan romp Z1/Z2), D7 (klep aan achterwand B1) en de bakkentoren (WB2–WA1) zitten aan de juiste vaste plaat (niet meer aan een lade, kap of bak). Tests per punt in `h20-templates-06`, `h11-frontplaat`, `h11-chitsu-sierpapier`, `h18-d7-kappen`. Schermafdrukken [O1 deksel binnen omgedraaid](docs/0.6/z7-o1-deksel-binnen-omgedraaid.png), [D7 dicht en open](docs/0.6/z7-d7-kappen-dicht-open.png).
- Z8: grijsbord in vellen (H24, GB1–GB5): standaard A5 (148 × 210), A4 voor een deel dat niet op A5 past, eigen formaten (paneel "Grijsbord" bij de stuklijst, bewaard in het ontwerp en onthouden voor een volgend ontwerp), een te groot deel geeft "Groter vel nodig voor …" en een vel op maat; zo weinig mogelijk vellen, kleine vellen eerst. PDF: één aftekenpagina per vel "Grijsbord – vel 2 van 5 (A5, 148 × 210)", kolom "Vel" in het snijoverzicht, "Grijsbord: 4 × A5, dikte 2" op het voorblad. Nieuwe snapshot `h24-grijsbord` (kraagdoos: 4 × A5). Schermafdrukken [vel 1 A5](docs/0.6/z8-grijsbord-vel1-a5.png), [paneel](docs/0.6/z8-paneel-grijsbord.png).
- Z9: templatekeuze met 19 kaarten en vaste namen (8.1, zonder codes; i18n `template.*`, `preset.*`); animatie één keer bij hover of focus (dicht → open 0,8 s, 0,4 s stil, open → dicht 0,8 s), 24 frames uit `standVan`, gemaakt bij de eerste hover; met `prefers-reduced-motion` de open stand. Playwright `templatekeuze.spec.ts` (TK5, namen) en `grijsbord.spec.ts`. De ondertitel van het voorblad is de naam van de kaart. `schermafdrukken-05.spec.ts` kiest chitsu A (er is geen kaart "chitsu" meer). Schermafdrukken [Z4 3D open](docs/0.6/z4-clamshell-met-lade-3d-open.png) en [voorblad open](docs/0.6/z4-clamshell-met-lade-voorblad-open.png), Z9 hover in 3 frames (`docs/0.6/z9-hover-*.png`).
- Z10: PDF van elke kaart (ook Pennenbak, Chitsu A/B/C, beide bakkentorens), het kabinet met 2 sierpapieren, chitsu A met sierpapier buiten, O1 met deksel en de veelhoekbak met opgezet deksel en met kraag + deksel (24 PDF's) in [docs/0.6/pdf](docs/0.6/pdf/), elke pagina als PNG (306) in [docs/0.6/pdf/png](docs/0.6/pdf/png/). Controlelijst per PDF in [docs/0.6/controle.md](docs/0.6/controle.md), met de bekende punten uit de steekproef.
- Z11: versie 0.6.0. De atelierproef (clamshell met lade en ladekast met alleen de PDF) is nog niet gedaan; elke afwijking wordt een issue. De voorstellen U1–U10 in H10 zijn nog niet bevestigd.

## 0.5.0 – 27 november 2026

Volgens [plan 0.5](docs/Boxbuilder%20%E2%80%93%20plan%200.5%20handleidingen%2C%20penseel%2C%20scharnieren%20en%20templates.md), stappen Y0–Y14.

- Y0: regeldocument aangevuld: H20 handleiding (HL1–HL10, stappenbibliotheek), H21 scharnieren tonen (SZ1–SZ6), H22 aantal-velden, palet en penseel (H16.6, PS1–PS7), pen, lus en lusje in 3D (H13, SG1–SG7), lades bewerken (H12.8, LD1–LD5), O3a clamshell en O3b clamshell met lade, O4 L-deksel, O1 met deksel, bakkentoren met deksel (hd, sd), chitsu als één familie (H11.7, CH1–CH7), hoekmarge hm = 1,5 × t + 0,5 (H2.1), D7 herbouw (H18.5), veelhoekbak (H18.6, VH1–VH9); besluiten N1–N10 in H10. Verschillen in plan 0.5 besloten zoals voorgesteld: Q1 (6 korte schotten, niet 9), Q2 (snijoverzicht O5: × 9 voor voor/achter/front), Q3 (chitsu B blijft 0,5 : 0,5; foto wijkt af, na te meten). Uitgewerkt zonder testwaarde in het plan: Q4 (O3a rekent met de kartonmaat van de binnenbak), Q5 (testwaarden veelhoekbak zijn exacte maten; de stuklijst rondt af volgens H1.1).
- Y1: aantal-velden (H22, N9): `Getalveld` heeft een soort (maat, aantal, hoek); een aantal is een heel getal met knoppen − / + en een eenheid als woord (lades, bakken, stuks), nooit "mm". Aantallen staan in een eigen groep "Aantal" boven de maten (O5, D2, bakkentoren, chitsu aantal × dikte). Playwright: geen aantal-veld met "mm" in alle templates.
- Y2: palet en penseel (H16.6, PS1–PS7): vast palet Sierpapier 1–3, Binnenpapier, Linnen + Gum in elk ontwerp, met "Papier toevoegen" (Sierpapier 4 …); één component `Palet.svelte` boven de weergave voor alle templates; sneltoetsen 1–5, 0 = gum, Esc; het penseel werkt in 3D, in de lijst "Toewijzen" en op de uitslagen; scharnieren blijven linnen (PS6). Migratie PS7: "Sierpapier" → Sierpapier 1, "Binnenpapier" → Binnenpapier, linnen → Linnen, andere soorten → extra rollen; ids en kleuren blijven. Test met 45 echte bestanden van 0.4 (`tests/fixtures/0.4`, gemaakt met de code van 0.4.0): elk vlak houdt zijn kleur. Een rol die niets bekleedt, staat niet in de stuklijst of de handleiding. Bewust veranderde tests: de sjablonen gebruiken de rollen van het palet (h16-sjablonen "Papier 1 …", h15-handleiding "Papier 3", rooktest penseel "Papier 3" → Sierpapier 2), de standaardrol heet "Sierpapier 1" (h16-papier-datamodel); de fixtures van 0.2.0 in h16-papier-datamodel zijn nu vaste papiersoorten van 0.2.0. Geen snapshot veranderd. Schermafdruk [docs/0.5/y2-palet-penseel.png](docs/0.5/y2-palet-penseel.png).
- Y3: scharnieren in de kern en weergave "Scharnieren" (H21, SZ1–SZ6): `linnenScharnieren` in elk resultaat (`kern/scharnieren.ts`): elke spleet van kast en platenrij een buitenscharnier (in het linnen in één stuk) en een binnenscharnier (G5), chitsu B/C ook de kolom E – P2 en F – E, de templates van 0.4 één strook per draaias; met platen, as, zijde, maat, vlak en bouwstap. Het linnen van de losse stroken in de stuklijst is de som van de stroken (test voor elke template). In 3D: schakelaar "Scharnieren" (sneltoets S), grijsbord 35 % doorzichtig, stroken in een vaste accentkleur (buiten vol, binnen gearceerd), elke strook als twee helften die hun plaat volgen, draaias gestippeld, legenda rechtsonder, hover met naam en maat, klik toont de bekleedstap, knop "Half open" (45°). Het veld heet `linnenScharnieren` omdat `scharnieren` sinds 0.2 de draaiassen zijn (SZ6 in het regeldocument aangepast). Schermafdruk [docs/0.5/y3-chitsu-a-half-open-scharnieren.png](docs/0.5/y3-chitsu-a-half-open-scharnieren.png).
- Y4: sluiting en lusjes in 3D (H13, SG1–SG7): pen (30 × 7 × 3, been), lipje (band 8) en lus (band 6, boog van pendikte + 1) van elke sluiting en het lusje van elke lade (band 6, op halve fronthoogte) als blokken uit de kern (`kern/sluiting3d.ts`); ze volgen hun plaat of front. Verslepen: hover toont een greep, slepen langs de rand (stap 1 mm, Alt = 0,1), symmetrie standaard aan (Shift = alleen deze), grenzen ≥ 30 van het eind en ≥ 40 tussen twee sluitingen, lusje ≥ 10 van de rand (`sleepSluiting`, `sleepLusje`); de camera staat stil tijdens het slepen. Na loslaten is de plaats vastgezet (slotje in het nieuwe paneel "Sluiting"); dubbelklik = automatisch (S3). De plaatsen staan in het bestand (`sluiting.posities`, `lusjes`); stuklijst en handleiding gebruiken ze (test: na slepen naar 67 / 145 staat "67, 145" in de handleiding). Opgelost: na het opnieuw opbouwen van het 3D-model raakte een klik vóór het volgende beeld niets. Schermafdruk [docs/0.5/y4-pen-slepen.png](docs/0.5/y4-pen-slepen.png).
- Y5: lades bewerken (H12.8, LD1–LD5): in O3b, O4, O5, D2 en D6 is elke lade een segment "lade1" … "ladeN" (standaard 1 vak; `kern/templates/lades.ts`): netto = lade binnen − 2p, schothoogte = lade binnenhoogte − p − 1; de schotten staan in de stuklijst, in het vlak "schotten" en schuiven in 3D mee met hun lade; klik op een lade (3D of lijst) opent het nieuwe paneel "Lade" (hoogte Hk per lade bij O5 en D2, lusje, papier Alle lades / Per lade, "Kopieer naar alle lades") met het paneel "Vakken" eronder. Test Q1: O5, lade 2 → 3 vakken, kopieer → 6 korte schotten.
- Y6: **O3a clamshell** (klassieke drop-spine, N2, H11.3/H11.6): binnenbak en buitenbak met elk 3 wanden (kop, voet, voorkant), open aan de rug; binnenbak op K1, buitenbak op K3; formules en testgeval 210 × 148 × 20 in H11.6 (binnenbak 216 × 151 × 23, buitenbak binnen 217,5 × 152,5 × 24, K1 = K3 = 227,5 × 159,5, K2 = 227,5 × 27, doos 227,5 × 159,5 × 31); bekleding binnenbak en buitenbak buiten (strook om 3 wanden) en binnen (kruis zonder arm aan de rug), kast. **O3b clamshell met lade** = de vroegere O3 (id `o3`, bestanden blijven openen); templatekaarten "Clamshell" en "Clamshell met lade". Nieuwe snapshot: `template-o3a.svg`.
- Y7: **O4 L-deksel** (N3, H11.3, bron img/box1.png): K3 en K4 zijn één rigide groep "deksel" met het scharnier op de rug (K2–K3); K4 staat vast onder de voorrand van K3; K0 valt naar voren. Op het linnen is de afstand K3–K4 nu t (de rand van K3) in plaats van g; binnen een hoekversterking van 2 × 15 × (plaatlengte − 4) in plaats van een binnenscharnier. KB-test: deksel vrij van 0 tot 180°, K0 van 0 tot 90° (standaardmaten); O4 heeft nu ook de botsingscontrole in 3D. De testwaarden van H11.6 blijven. Bewust veranderde snapshots: `h15-uitslagen-scherm.test.ts.snap` (O4: linnen 576,5 → 575,5 × 210, scharnier4 176 × 33 → 176 × 30) en `template-o4.svg` (K3 hoort nu bij het deksel: lichtere kleur); de test "O4: K0 sluit eerst, K4 erover" heet nu "… het L-deksel erover".
- Y8: **O1 met deksel** (plan 0.5, 8.3): schakelaar "Heeft deksel" (standaard uit) geeft een opgezet deksel: F = karton bak buiten + 2p + s (s = 1,0), naar boven op 0,5; G = (F-lengte + 2t) × hd, H = F-breedte × hd; hd = max(15, 0,35 × Ho), naar boven op 1, vast te zetten; vlakken deksel.buiten en deksel.binnen, zodat het sjabloon "Deksel / bak / binnen" ook voor O1 werkt; testgeval F 230,5 × 155,5, G 234,5 × 15, H 155,5 × 15. **Bakkentoren met deksel** (8.4): velden dekselhoogte hd (afgeleid 0,45 × H, vast te zetten, grens hd ≤ H, waarschuwing bij hd < 15) en speling sd (standaard 1,5; dekselbak binnen = S + sd). Een afgeleide maat staat alleen in het paneel als de template hem heeft.
- Y9: **chitsu als één familie** (N6, H11.7, plan 0.5, 8.5): één template "chitsu" met de presets A (geen kopkleppen), B (kopkleppen van bord, 0,5 : 0,5) en C (0,37 : 0,63), plus 3 × A5 × 5; F1 + F2 + 1 = Hc. Buitenlinnen in één stuk (CH2), met kopkleppen een kruis (`bouwKruisLinnen`, binnenhoeken ingesneden tot g/2 voor de hoek van P2). Hoeken 45° met hoekmarge hm = 1,5 × t + 0,5 (N10, CH3) voor al het kastlinnen (chitsu en O2–O4). Binnenlinnen op elke dunne plaat (CH4, nieuw vlak "binnenlinnen", standaard Linnen): strook S + 2g + 30 × (plaatlengte − 2) over de plaat en beide spleten; dit zijn de binnenscharnieren (de losse binnenscharnieren van 33 × 208 vervallen bij chitsu; de hovertekst noemt de strook, bijv. "Binnenscharnier S1–P2 · binnenlinnen S1 56 × 210"). Binnenpapier per plaat óver het binnenlinnen (CH6), met de optie "Dunne platen in linnen laten" (geen papier op S en E). In 3D kiest een klik op de binnenkant de bovenste laag (het binnenpapier). Oude bestanden `chitsuA/B/C` openen als preset A/B/C; B en C met de melding "Chitsu … is herzien in 0.5: controleer de maten". Testwaarden letterlijk uit 8.5 in `tests/h11-chitsu-familie.test.ts`: A platen 150 × 212 / 20 / 150 / 22 / 152, linnen 536 × 242, binnenlinnen S1 56 × 210 en S2 58 × 210, hm 3,5 (t = 2) en 5 (t = 3) in de uitslag; B S1 22, S2 24, F1 106, F2 105, kruis 540 × 509 in één stuk, binnenlinnen S1 58 × 214, S2 60 × 214, E 56 × 148 (2×). Bewust veranderde tests: h11-bouwstenen (bouwChitsu krijgt opties via `presetOpties`; B met kopkleppen van bord), h11-h13-chitsu-sluiting (A: linnen met binnenlinnen; B: E 150 × 20, F1/F2 van bord, dicht 154 × 216 × 24), h15-bekledingsvlakken (vlak binnenlinnen; het binnenpapier mag over het binnenlinnen liggen), h15-uitslagen-scherm (aftekening linnen: linnen, S2, S1 in plaats van scharnier1–4), h21-scharnieren (binnenscharnieren van chitsu = binnenlinnen; de stuklijsttest telt ook de delen "binnenlinnen"). Veranderde snapshots: `h15-uitslagen-scherm.test.ts.snap` (chitsuA/B/C → chitsu: kast.buiten alleen linnen 536 × 242, nieuw vlak binnenlinnen S1 210 × 56 en S2 210 × 58); `template-chitsuA.svg`, `template-chitsuB.svg`, `template-chitsuC.svg` vervangen door `template-chitsu.svg`. De kastlinnen van O2–O4 hebben nu hoeken van 45°; hun maten blijven gelijk en er is geen snapshot van de contour, dus geen snapshot van O2–O4 veranderd. Schermafdruk [docs/0.5/y9-chitsu-b-open.png](docs/0.5/y9-chitsu-b-open.png).
- Y10: **D7 opnieuw gebouwd** (N7, H18.5, plan 0.5, 8.6, foto img/box7.jpg, klopt met het plan): binnendoos (bouwsteen bak, wanden om de bodem) met twee vaste bovenplaten en een middenklep met linnen scharnier achter (Lm − 4) × (2 × 15 + j) en een trekker voor; twee kopkappen (bouwsteen bak, liggend: kopse kant als bodem, binnen (Wo + 2p + 1) × (Ho + 2p + 1) naar boven op 0,5, diepte e − t) met optionele uitsparing (halve cirkel ru in de bovenwand aan de binnenrand, schakelaar "Uitsparing in de kappen", standaard aan). Invoer: doos binnen Li × Wi × Hi, e, ov, ru. Testgeval letterlijk uit 8.6 in `tests/h18-d7-kappen.test.ts`: Lo 224, Lm 108, vaste plaat 57,5 (2×). 3D: schuif "Kappen" (0 = dicht, ov + 5 = vrij; de twee kappen schuiven elk naar hun eigen eind, `Ladebeweging.tegen`) en de klep 0–110°. KB: de botsingscontrole rekent met de stand van de kappen (`botsingVan(r, standen)`, `Ladebeweging.botsing`): de klep botst bij kappen dicht en bij 9 mm, en is vrij vanaf ov = 10. Bekleding: doos.buiten, doos.binnen, bovenplaat, middenklep.buiten/binnen, kap.buiten/binnen (stuk per stuk, Q7), scharnier. Bestanden van 0.4 openen: L × W × Ho → Li = L − 2t, Wi = W − 2t, Hi = Ho − t, ov = 10; vlakken onderbak.* → doos.* (de PS7-test kent die hernoeming). Voorstellen Q6 (trekker 10 × 40) en Q7 (kap stuk per stuk) staan in H10. Bewust veranderde tests: h18-templates (de oude D7-testwaarden 82 / 70 × 114 vervallen, de boog van 23 punten blijft), h16-palet (PS7: onderbak.* → doos.*). Veranderde snapshots: `h18-templates.test.ts.snap` (d7: nieuwe stuklijst A, B, C, BP, MK, KA, KB, KU, KC; buitenmaat 228 × 119,5 × 59,5; 1 schuif), `h19-bekleding-schuin.test.ts.snap` (D7 kap: bovenwand 70 × 119,5 in plaats van 70 × 114), `template-d7.svg`. Schermafdruk [docs/0.5/y10-d7-kappen-open.png](docs/0.5/y10-d7-kappen-open.png).
- Y11: **veelhoekbak** (N8, H18.6, VH1–VH9, plan 0.5, 8.7): nieuwe template `veelhoek` met n = 5–12 zijden (aantal-veld "zijden", melding buiten 5–12), W over de vlakken en Hi; keuzes (nieuw: `TemplateInfo.keuzes`, een keuzelijst in het paneel) **bovenkant** geen / opgezet deksel / kraag + deksel en **hoekmethode** strook / verstek / V-groef. Bouwsteen `kern/bouwstenen/veelhoek.ts`: a = W · tan(180°/n), ao = (W + 2t) · tan(180°/n), spleet g = 2t · tan(180°/n) (strook), kant 180°/n (verstek), één strook n · ao met n − 1 groeven van 360°/n en 0,3 heel (V-groef); opgezet deksel Wd = W + 2t + 2p + 1 naar boven op 0,5, hd = max(15, 0,35 × Ho) (vast te zetten); kraag + deksel volgens H1/H4 (Wk = Wb − 2k − sk, ak, hoogte Hi + u − db, dekselplaat = kraag buiten + s + 4p naar boven op 0,5, hd = u + 1 + t; kraag en deksel "meet na"). Bodem, binnenbodem en dekselplaat als polygoonplaten (X1); 3D met prisma's (wanden als trapezium bij verstek en V-groef). Bekleding (VH8): strook rondom n · ao + 15 met V-inkepingen van 45° boven en onder bij elke hoek (`bouwVeelhoekStrook`, nieuw vlaktype `veelhoek-buiten`), de bodem als losse n-hoek, de dekselplaat met omslag en BK4; bak.binnen, kraag, deksel.binnen. Testwaarden letterlijk uit 8.7 in `tests/h18-veelhoekbak.test.ts` (VH-a: a 49,7 / 49,706, g 1,66, wand 49,7 × 62 (8×), buitenzijde 51,36, strook 425,9, opgezet deksel 125,5; VH-b: Wk 114,6, ak 47,5, kraaghoogte 72,6, kraag buiten 119,4, dekselplaat 121; VH-c verstek; VH-d n = 5 en 12 met elke bovenkant en hoekmethode). Voorstellen Q8 (Wb = W − 2p zonder l, zoals het plan) en Q9 (binnenbodem W − 1, losse bodem) in H10. Een keuze of schakelaar (ook O1 "Heeft deksel") geeft nieuwe vlakken nu meteen de standaardtoewijzing. Nieuwe snapshot `template-veelhoek.svg`; geen bestaande snapshot veranderd. Schermafdruk [docs/0.5/y11-veelhoekbak-kraag.png](docs/0.5/y11-veelhoekbak-kraag.png).
- Y12: **handleidinggenerator H20** (HL1–HL10, N1). Eén ingang `maakHandleidingVan` (pdf/handleiding.ts): de kraagdoos houdt zijn eigen stappen (de norm), de bakkentoren houdt zijn PDF van 0.4 (de oude route heet nu `pdf/bakkentoren.ts` en `teken/bakkentoren.ts`; vangnet `tests/h20-bakkentoren-pdf.test.ts` met een hash van elke pagina van D1 en D5, vóór de omzetting vastgelegd), alle andere templates gebruiken de generator; `templatehandleiding.ts` is vervallen. Kern (`kern/handleiding.ts`): stappenbibliotheek uit de stappenreeks van elke template, met per stap de toestand van het werkstuk (HL4: zichtbare en nieuwe blokken, open of dicht; `blokkenInStand` draait de kleppen plat), één bekleedstap per vlak (HL5), de linnen scharnieren in de stap van hun vlak of een eigen stap (HL6), sluiting (pen, lipje, lus) en een nieuwe stap "Lusje aan de lade" (HL7), ladestappen één keer met × n (HL8), "Klaar" als enige stap met het eindresultaat; `dekking()` is de dekkingstest HL9 (groen voor alle templates en presets behalve de bakkentoren, ook O1 met deksel, veelhoek met kraag, O5 met 3 lades; de test noemt elk ontbrekend item). Snijoverzicht grijsbord (HL3, `kern/snijoverzicht.ts`): elk uniek formaat één keer op dezelfde schaal, code en maat in het deel, "× n" ernaast, tabel code/naam/maat/aantal/dikte/looprichting, polygonen met hun vorm; O5: LV + LF 158 × 40 → één regel × 9 (Q2). Tekeningen (`teken/handleiding.ts`): voorblad met isometrie dicht en open, stuklijst, papier per paletrol, overige materialen (HL2); per stap een eigen isometrische tekening (nieuwe delen in de accentkleur, eerdere grijs, het vlak in de kleur van zijn rol, linnen stroken donkerblauw), papier met P-codes en als detail de uitslag van het vlak (chitsu: de knip van 45°); "Karton snijden" toont de losse delen plat; het vakdiagram bij "Schotten plaatsen". Volgorde HL10: voorblad → snijoverzicht → stappen → grijsbord → papier → linnen → print 1:1. Opgelost: D7 kreeg in 3D een lusje op de kappen (`lusjeBlokken` slaat de kappen over). Nog niet: lijmvlakken gearceerd (HL4) en de detailinzetten a/b/c (plooi, omslag, over de flap) van HL5; de looprichting van het karton is "–" omdat de stuklijst er geen kent. Bewust veranderde tests: h15-handleiding en h17-h19-handleiding nummeren de stappen nu volgens H20 (één bekleedstap per vlak); de andere handleidingtests gebruiken `maakHandleidingVan`. Nieuwe snapshots: `h20-bakkentoren-pdf.test.ts.snap`, `h20-snijoverzicht.test.ts.snap` (O5); geen bestaande snapshot veranderd.
- Y13: PDF van elke template (met elke preset, de veelhoekbak ook met opgezet deksel en met kraag + deksel; 23 PDF's) in [docs/0.5/pdf](docs/0.5/pdf/), en de pagina's voorblad, snijoverzicht en stappen als PNG in [docs/0.5/pdf/png](docs/0.5/pdf/png/) (264 pagina's). Maken: `EXPORT=1 npx vitest run tests/h20-export.test.ts`, daarna `EXPORT=1 npx playwright test pdf-paginas`. Elke PDF opent (de test controleert de kop en dat er niets "past niet"); "geen tekst buiten de pagina" controleert h9-handleiding-template voor elke template. De vergelijking met "Doosje met kraag.pdf" is aan de gebruiker.
- Y14: versie 0.5.0. De atelierproeven (chitsu A, O3a, veelhoekbak 8-hoek, met alleen de PDF) zijn nog niet gedaan; elke afwijking wordt een issue. De voorstellen Q6–Q9 in H10 zijn nog niet bevestigd.

## 0.4.0 – 26 november 2026

Volgens [plan 0.4](docs/Boxbuilder%20%E2%80%93%20plan%200.4%20bakkentoren%2C%20nieuwe%20templates%20en%20deellijn.md), stappen X0–X12.

- X0: regeldocument aangevuld: H17 bakkentoren (BT1–BT3, botsingscontrole KB1–KB4), H18 nieuwe templates D2, D3, D4, D6, D7 met formules, H19 deellijn (DL1–DL3, BK4), lusje aan elke lade (LT1–LT5), K13–K15 (H15.6, H16); besluiten K1–K15 in H10. Verschillen in de testwaarden van plan 0.4 besloten: L1 (D2 met Hk 42), L2 (D2 grondvlak 168 × 129), L3 (bakkentoren met stompe hoeken: wanden 122 en 118, driehoek 117 × 117). Open punten M1–M12 staan als voorstel in H10.
- X1: polygoonplaten: een gedeelde plaat heeft een vorm (`Plaat.vorm`); de stuklijst toont de omvattende rechthoek met de vorm (driehoek, vierhoek, veelhoek); de grijsbordindeling legt de omvattende rechthoek en tekent de polygoon als snijlijn (M11); 3D en de isometrische tekeningen tonen een prisma. Rechthoekige platen en bestaande bestanden veranderen niet.
- X2: botsingscontrole (`kern/botsing.ts`, KB1–KB4): rigide groepen draaien per 1° om hun scharnier; SAT op de doorsneden loodrecht op de as, tolerantie 0,3; "samen" en "één groep open"; per onderdeel "vrij" of "botst bij x°". Een bak aan één losse wand geeft de melding "Deze bak zit aan één wand".
- X3: template **bakkentoren** (H17): twee L-helften met een linnen scharnier in de achter- of voorhoek, dak (D1) of deksel (D5), 2–12 lagen, schakelaar totale hoogte of bakhoogte vast, elke bak in de hoek van zijn helft (oneven A, even B, per laag om te wisselen), elke bak een segment met eigen vakindeling, sluiting pen met lus bij D1. Presets "D1 draaitoren" en "D5 deksel met vouwwand".
- X4: paneel Bakkentoren: maten, lagen, schakelaar, bovenkant, scharnierhoek, per laag A/B en vakken (met "Naar alle lagen"), uitslag van de botsingscontrole. In 3D wordt een onderdeel rood als het bij de stand van de schuif botst (de controle rekent één keer per wijziging). Het deksel van D5 heeft een eigen schuif. Schermafdruk in [docs/0.4](docs/0.4/).
- X5: deellijn in de kern (`kern/deellijn.ts`, H19): een plaat langs een rechte delen met naad j (elk deel j/2 terug), hoek en lengte van de naad, DL1 (naad te vlak) en DL2 (eindpunt te dicht bij een hoek), vastklikken op midden, rand 10 en hoekpunt, voorbeelden. De bakkentoren deelt zijn driehoeken hiermee.
- X6: paneel **Deellijn** (K11): vooraanzicht met sleepbare punten a en b (vastklikken), velden a, b en kraaghoogte, scharnier links of rechts, voorbeelden (D3 standaard, horizontaal, hoek tot hoek), schuif "open" in graden, uitlezing (hoek, naad, kraag met maximum) en per onderdeel vrij of botst; DL3 geeft een voorstel met een getal. Bovenaanzicht voor de bakkentoren (vaste diagonaal, keuze van de hoek). Daarvoor is de template **D3 diagonale kubus** (H18.2) al gebouwd. Schermafdrukken in [docs/0.4](docs/0.4/).
- X7: templates **D2 ladekast met diagonale deuren** (O5-korpus met lades r = 1,6 in een mantel van 2 deuren met driehoeken in dak en bodem; deellijn S, P_L, P_R in het bovenaanzicht), **D4 vleugelkubus** (middenbak + 2 schalen, lint of pen met lus), **D6 molenwiek** (koker met kruisschot, 4 lades naar 4 kanten) en **D7 middenklep met kopkappen** (kappen met een halve cirkel als uitsparing, middenklep met voorklep), elk met 3D, scharnieren en botsingscontrole. Het korpus van O5 is een gedeelde functie (de 3D-front van een O5-lade schuift r terug). Testwaarden van H18 en een snapshot per nieuwe template.
- X8: **lusje aan elke lade** (K10, LT1–LT5): de bouwsteen lade heeft altijd een lusje (6 breed, 25 vrij, op halve fronthoogte); de stuklijst in de app en de handleiding hebben "Band en lint" met de lusjes (lengte 2 × 25 + 2 × 15 = 80) en het lint van D4; de stap "Lade bekleden" noemt het gleufje en het verlijmen van de uiteinden. LT3 (M2): de dekselbak van O3 sluit voor de lade, dus r = 0,6 + 1 = 1,6 — de lade van O3 wordt 1,5 korter (uitslagen en tekening van O3 bewust veranderd); O4 houdt r = 4.
- X9: bekleding voor de nieuwe templates (H15, H19.4): vlaktype "polygoon" (stuk per stuk) met omslag per rand, een inkeping op de bissectrice tot t van elk hoekpunt (BK4), omslag 10 om open randen (K8) en de boog van de uitsparing van D7 met inkepingen om de 10°; een negatieve omslag geeft de spiegel (− 2 rondom). Vlakken per template: bakkentoren (helft A/B buiten en binnen, bakken samen, deksel bij D5), D2 (deuren, middendriehoek, korpus binnen, lades), D3 (bak en deksel buiten en binnen, kraag), D4 (middenbak, schalen), D6 (koker, lades), D7 (onderbak, kappen, middenklep); elk met een linnen scharnier (standaard Linnen, M8). Snapshots van de uitslagen D1 helft A, D3 bak voorwand en D7 kap.
- X10: papier en linnen. K13 (vervangt F5): een uitzondering zet de automatische methode (kruis, band) op stuk per stuk, met de melding "Methode veranderd naar stuk per stuk door een uitzondering op …"; kiest de gebruiker kruis, dan de grootste maat met de oude melding. K14 (vervangt G2 voor lades): standaard "Alle lades", met de knop "Per lade" krijgt elke lade een eigen toewijzing (lade1.buiten … ladeN.front) en weer terug; wordt bewaard in het bestand. K15 (vervangt G2 voor linnen): nieuw linnen staat op een rol van 1000 breed; de indeling geeft de lengte in cm (naar boven op 5 cm), ook in de stuklijst en de handleiding; "vel" met een eigen maat blijft mogelijk; bestaande bestanden met linnen zonder rol blijven op vel 1000 × 700. De tests van F5 en van het linnenvel van chitsu A zijn daarom bewust aangepast.
- X11: handleiding voor de nieuwe templates: bouwvolgorde van de bakkentoren (H17.5: helften → buiten bekleden → scharnier → bakken → verlijmen per laag → binnen → sluiting of deksel); stap "Bakken verlijmen" met per laag de helft en de hoogte van de onderkant; de deellijn als maten van de eindpunten (D3: "a 14 – b 100", hoek klein ter controle; D2: S – P_L, S – P_R); elk vlak in één bekleedstap; PDF met aftekening en print 1:1 voor elke nieuwe template.
- X12: versie 0.4.0. De atelierproeven (D1 met 5 lagen; D5; D3 met kraag) zijn nog niet gedaan; elke afwijking wordt een issue. De open punten M1–M12 staan als voorstel in H10 en zijn nog niet bevestigd.

## 0.3.0 – 26 november 2026

Volgens [plan 0.3](docs/Boxbuilder%20%E2%80%93%20plan%200.3%20stuklijst%2C%20bekleding%20en%20papier.md), stappen W0–W9.

- W0: regeldocument aangevuld: H14 effectieve stuklijst, H15 bekledingsvlakken (met BK1–BK3), H16 papier per onderdeel; H9 datamodel (soort papier/linnen, onderdeel "verwijderd", bekleding per vlak); besluiten F1–F5, G1 (een uitzondering heet zoals het blok in 3D) en G2 (open punten van plan 0.3 zoals voorgesteld) in H10.
- W1: effectieve stuklijst in de kern (`kern/stuklijst.ts`, E1–E8): een uitzondering splitst de regel (eigen maat, icoon, parametrische maat in grijs), andere dikte, vrije delen in een eigen groep, verwijderde delen doorgestreept met een melding. De stuklijst in de app (alle templates, ook de kraagdoos), de handleiding en de grijsbordindeling (een eigen vel per dikte) gebruiken hem. Diktegreep op een wand groeit nu langs de dikte-as van het deel. Nieuwe losse delen heten V1, V2 …
- W2: datamodel: papiersoort met soort papier of linnen (F3), één bekledingslaag per vlak-id, papier leeg = niet bekleden. Bestanden van 0.2.0 openen: de oude laag-ids van de kraagdoos worden vlak-ids (zelfde uitslagen en papier), "buitenkant"/"binnenkant" blijven aliassen, een lege bekleding van een nieuwe template krijgt de standaardtoewijzing met een papiersoort Linnen voor kast.buiten (H16.2, H16.3). Een nieuwe template krijgt nooit meer een lege bekleding.
- W3: bekledingsvlakken per template in de kern (`kern/bekleding/vlakken.ts`, H15.1, H15.2), met type, maat, randen, opening van het ladevak (BK1), zichtbaarheid en bouwstap, en de koppeling aan de 3D-blokzijden (elke zijde hoort bij hoogstens één vlak).
- W4: uitslag per vlaktype (`kern/bekleding/uitslagen.ts`, `vormen.ts`, H15.3): bak buiten met de keuzelogica van H2; bak zonder bodem (strook rondom zonder omslag onder, 2 mm overmaat; kruis mag ook); opening van het ladevak met omslag naar binnen en inkeping van 45° (BK1); strook om 3 wanden van de dekselbak (wand-3); binnen-kruis, ook zonder arm aan de open kant (dekselbak O3, H2 punt 5); kast buiten op linnen met binnenscharnieren van linnen; spiegel per plaat; schotpapier; ladefront met frontplaat (omslag 12) of opleg bij ander papier (BK2); vrije plaat (BK3). Een uitzondering (F5): kruis en band rekenen met de grootste maat, met een melding; strook rondom en stuk per stuk met de eigen lengte per wand. Een opening wordt alleen in de strook rondom gesneden. De kraagdoos geeft dezelfde uitslagen als in 0.2.
- W5: papierindeling met bekledingsvlakken voor alle templates (`kern/bekleding/papier.ts`, H16.5): per papiersoort de delen van alle vlakken, keuzelogica H2 per vlak, indeling H5, A8; status per soort en per vlak; linnen als papiersoort op banen (zonder opgegeven baan 1000 × 700, G2); melding als de binnenscharnieren geen linnen zijn; zichtbare vlakken zonder papier worden gemeld. De kraagdoos geeft hetzelfde papier als in 0.2.
- W6: paneel "Papier per vlak" in de zijbalk voor alle templates (H16.4): vlakken gegroepeerd (Buiten, Binnen, Lade, Schotten, Kast, Vrij) met papiersoort, methode en status; meer vlakken tegelijk kiezen (Shift / Ctrl); sjablonen "Eén papier overal", "Buiten + binnen", "Deksel / bak / binnen" en "Linnen buiten + papier binnen" (maken ontbrekende papiersoorten aan, elk met een eigen kleur); penseel in 3D (klik op een vlak; bij hover de vlaknaam; Esc = uit); in 3D de kleur van het papier op elke blokzijde, niet bekleed = grijsbord; melding "Niet bekleed". Het tabblad Papier (papiersoorten met soort papier/linnen, vellen, status en indeling) is er voor alle templates. Schermafdrukken in [docs/0.3](docs/0.3/).
- W7: uitslagen-scherm voor alle templates: voor elk vlak de vormen (per methode) met snij-, vouw- en overmaatlijnen, per groep in te klappen; klik op een uitslag = het vlak licht op in 3D. Aftekentekening en print 1:1 voor elke papiersoort, ook linnen (vel = baan), in de app en in de PDF van elke template. De stuklijst in de app toont papier per soort (oppervlak, aantal vellen of kleinste vel) met linnen als papiersoort; de aparte linnenlijst en de tekst "volgt later" zijn weg. De inkeping van een opening (BK1) staat in de uitslag, de aftekentekening en de tegels.
- W8: handleiding per template: elk vlak staat in de bekleedstap van zijn bouwsteen (H15.4: bak buiten → binnen → schotten; kast buiten → sluiting → kast binnen; dekselbak vóór het vastlijmen; lade buiten → binnen → front), met papiernaam, kleurstip en methode; een bekleedstap zonder vlak vervalt (O3: de kast binnen is verborgen). De titelpagina heeft een stuklijst per papiersoort (oppervlak, vellen, vlakken) in plaats van de linnenlijst; eigen maten met icoon en parametrische maat (E4).
- W9: versie 0.3.0. De atelierproeven (O2 met papier 1 / 2 / 3 en linnen; O3 met lade en ander frontpapier; één doos met een uitzondering) zijn nog niet gedaan.

Na de release bevestigd (H10): G3 binnenbekleding van de dekselbak (O3), G4 romp met de opening van het ladevak (alleen strook rondom), G5 binnenscharnieren bij het linnen van de kast, G6 korpus van O5, G7 hoogte van de strook bij een uitzondering, G8 zichtbaarheid "nooit", lade buiten standaard Sierpapier, en E1–E3 van 0.2.

## 0.2.0 – 26 november 2026

Volgens [plan 0.2](docs/Boxbuilder%20%E2%80%93%20plan%200.2%20templates%2C%20vakindeling%20en%20sluiting.md), stappen T0–T13.

- T0: regeldocument aangevuld: H11 bouwstenen en templates, H12 vakindeling, H13 sluiting, strook rondom en stuk per stuk (H2), kastbekleding (H2.1), print 1:1 (H6, P1–P7), inkeping ts + 0,3 (H7), eigenaarstabellen en testgevallen 19–30 (H8), besluiten C1–C5 en D1–D4 (H10).
- T1: datamodel schema 2 (templates, segmenten met vakindeling, sluiting, wijzigingslog, onderdelen); bestanden van 0.1 (schema 1) openen als schema 2 met dezelfde maten; verplichte invoer per template.
- T2: bouwstenen in de kern (`src/kern/bouwstenen/`): bak, schotten (doorlopend en kruis), kast, romp, lade, platenrij (chitsu), sluiting. De kraagdoos (`templates/kraagdoos.ts`) gebruikt de bouwsteen bak.
- T3: templates O1 vakkenbak (met preset pennenbak) en O2 scharnierdoos (preset speelkaarten); register `kern/templates`; templatekeuze bij "Nieuw" met een tekening, naam en buitenmaat per template; parameterpaneel met afgeleide maten die je kunt vastzetten; 3D toont bak, schotten en kast.
- T4: vakindeling in de kern (H12): generator V1–V8 (hoogstens 8 varianten, deterministisch), controle V4 met rij en vak, bewerkingen (vak/rij erbij en weg, draai, gelijk verdelen, vastzetten), schotten slepen SL2–SL7, methode kruis alleen bij een regelmatig raster.
- T5: paneel "Vakken" (H12.3): aantal intypen → varianten ("Huidig" eerst), kiezen, bewerken met − / + per rij, Rij erbij/weg, Draai, Gelijk verdelen, Terug naar varianten, slotjes voor vastgezette maten, keuze doorlopend/kruis; segment kiezen in 3D of in de lijst "Onderdelen"; schotten slepen in het diagram en in 3D in het bovenaanzicht (SL1–SL9). Schermafdrukken in [docs/0.2](docs/0.2/).
- T6: templates O3 clamshell (romp, dekselbak met 3 wanden, kast, lade), O4 kabinet (romp, kast met K0 en K4, lade met r = 4) en O5 ladekast (zijwanden, legplanken, achterwand, lades met frontplaat); Hk per lade; meldingen Hd < romp + 0,5, c < 0,5, r < trekker + 1, lade te laag.
- T7: chitsu A, B, C (bouwsteen platenrij) met invoer W × H × T of aantal × dikte, preset 3 × A5 × 5; stofkleppen van chitsu B als linnen; melding bij te dikke inhoud. Sluiting met pen en lus (H13) voor chitsu (pen aan P3, lus op S1) en O4 (pen aan K4, lus op K0): aantal en plaats (S3), vrije lengte (S4), lus (S5), nagemeten lusplaats (S7); linnen en sluiting in de stuklijst.
- T8: bekleden: strook rondom (H2, 391 × 100 voor 116 × 76 × 68, o 15) met losse bodem en inkepingen bij de hoeken; stuk per stuk met één flap per verticale naad; kastbekleding op linnen (H2.1); keuzelogica stap 5: na kruis en band probeert de app strook rondom en dan stuk per stuk, "past niet" alleen als ook stuk per stuk niet past; strook en stuk per stuk ook zelf te kiezen in het papierpaneel.
- T9: print 1:1 over A4 (H6, P1–P7): tegels staand of liggend met de minste pagina's (vel 500 × 350 → 4 tegels liggend), overlap 10 met kruisjes, tegelcode en pijlen naar de buren, controlevierkant 50 × 50 op een vrije plek, alleen tegels met inhoud plus een overzichtspagina; maten nooit over een tegelrand; eigen hoofdstuk na de aftekentekeningen; keuze in het exportvenster: aftekentekening, print 1:1 of beide.
- T10: 3D generiek: elk scharnier heeft een as; één schuif "open – dicht" draait de kleppen in de goede volgorde (chitsu: E → F → S1/P1 → S2/P3; O4: K0 dan K4); lades schuiven uit met een eigen schuif; in het bovenaanzicht staan de kleppen open. Aftekening van de kartondelen als rechthoeken op grijsbord 1000 × 700 met gedeelde sneden (R6). Snapshots per template. Niet gedaan: de vouwproef met een geprinte uitslag van chitsu A.
- T11: handleiding per template (PDF): titelpagina met stuklijst (karton, linnen, sluiting) en tekening; vaste stappenreeks uit de bouwstenen (bak, schotten, kast, sluiting S8 tussen buiten- en binnenbekleding, binnenbekleding, romp vastlijmen na het drogen, lade passen met stopstrook als "meet na"); vakdiagram met maten bij "schotten plaatsen"; aftekentekening van het karton en de print 1:1. Compact controleblok bij veel kartondelen.
- T12: vrij boetseren (H8) voor alle templates: testgevallen 1–30 als automatische tests (H8.5, H8.6); wijzigingslog in het bestand (H8.1, met verplaatsen, toevoegen, verwijderen, lijmen en dikte); eigenaarstabellen voor alle templates (H8.2); vertaalregels 1–8 (H8.3); toggle "Vrij boetseren", oranje pijlen op de vlakken van het gekozen deel, deel verslepen, diktegreep (B3), nieuw los deel, verwijderen; pop-up bij uitschakelen met voor/na, één regel per wijziging, Doorvoeren/Uitzondering en de drie keuzes (H8.4); uitzonderingen (goud) en vrije onderdelen (groen) in 3D (B5). Nog niet: een uitzondering verandert de stuklijst niet; die toont de parametrische maten.
- T13: versie 0.2.0. De atelierproeven (O1 met 6 vakken doorlopend, O1 met kruis, chitsu A, één doos met print 1:1, met alleen de PDF) zijn nog niet gedaan.

Open punten om te bevestigen (H10): E1 plaats van de sluitingen bij O4 (S3: 39,6 in plaats van 45), E2 vrije lengte lipje bij testgeval 28 (+1,5 in plaats van +3), E3 grijsbordvel 1000 × 700. Uitslagen en papier in de app zijn er nog alleen voor de kraagdoos; voor de nieuwe templates staan de stappen, het karton en de print 1:1 in de handleiding.

## 0.1.1 – 26 november 2026

Eenvoudige potloodtekening (zie [update 0.1.1](docs/Boxbuilder%20%E2%80%93%20update%200.1.1%20potloodtekening.md), regels R1–R8 in H6):

- Liniaal alleen met het raster per deel: buitenranden, ribben, eerste omslagvouw (R1).
- Alleen de eerste omslagvouw; de vouw t verder staat alleen nog in de uitslagweergave van de app (R2).
- Lijnen in elkaars verlengde zijn één lijn: bodemrib en flapvouw van omslag tot omslag (R3).
- Maten op de hoofdtekening alleen bij snijlijnen van 20 mm of langer (R4).
- Inzetten per type vorm, vanaf een rasterpunt ("x 80, y 16"), met "4×" of "andere hoeken: gespiegeld"; geen nummers of rondjes meer (R5).
- Gedeelde snee: delen met rechte randen liggen tegen elkaar; het controleblok noemt de snee (R6, R8).
- Geen afvalvlak en geen rasterlijnen over het vel (R7).
- Voorbeeld 112 × 72 × 66 op vellen 297 × 210: [docs/0.1.1](docs/0.1.1/).

U7: de tekeningen zijn op het oog goedgekeurd; een atelierproef met alleen de nieuwe tekening is niet gedaan.

## 0.1.0 – 26 november 2026

Eerste versie (bouwplan M1–M8). Doel: een gebruiker bouwt met alleen de PDF een echt doosje met kraag.

- Template "doosje met kraag": parameters Li, Wi, Hi, u, s, hd (afgeleid of vastgezet); instellingen t, l, sk, o, f; binnenbodem karton of papier.
- Rekenkern volgens H1 en H4, met afronden volgens H1.1 en nagemeten maten (binnenmaat bak, buitenmaat kraag, uitsteek).
- 3D-weergave: draaien, zoomen, deksel open en dicht, een kleur per papiersoort.
- Uitslagen kruis en band + 2 stroken (H2, H3): inkepingen, zijflappen, overmaat, één flap per verticale naad; kraag- en binnenbodempapier; binnenbekleding deksel.
- Omslag in het deksel = de helft van de binnenhoogte; binnenbekleding bedekt de andere helft met 2 mm overlap (besluit M5).
- Papiersoorten met vellen: keuzelogica (H2), indeling op het vel (H5), status past / krap / past niet met reden; zonder velmaat het kleinste vel per deel.
- Aftekentekening per vel (H6): linialen, maten bij elke snijlijn (leesbaar, met verwijslijnen), details vergroot, controleblok.
- Handleiding als PDF in NL en EN: stuklijst, bouwstappen 1–9 met "meet na", hoekuitsnede en doorsnede, aftekentekeningen.
- Opslaan en openen als `.boxbuilder` (met controle bij openen).
- Installatiebestand voor Windows (.msi).

Bekend, nog niet gecontroleerd: openen in Acrobat, afdrukken op papier, een echt gebouwd doosje.
