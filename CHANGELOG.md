# Wijzigingen

## 0.4.0 – in ontwikkeling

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
