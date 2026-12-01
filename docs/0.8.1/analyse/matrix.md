# Analyse 0.8.1 – testmatrix

Elk geval is een ontwerp. Het script `scripts/analyse-matrix.ts` maakt het ontwerp met de functies van de app.
Een optie staat in de matrix als zij de constructie verandert (delen, stappen, recepten). Een optie die alleen een
maat of een kleur verandert, staat er niet in. Elke template heeft ook één klein en één groot geval.

Aantal gevallen: 126.

| id | template | kaart | opties | maten | reden |
| --- | --- | --- | --- | --- | --- |
| `kraagdoos-std` | kraagdoos | Doosje met kraag | standaard | Li 112, Wi 72, Hi 66 | standaardkaart |
| `kraagdoos-bodem-papier` | kraagdoos | Doosje met kraag | binnenbodem = papier | standaard | geen kartonnen binnenbodem: andere delen en andere bekleding |
| `kraagdoos-methode-kruis` | kraagdoos | Doosje met kraag | bak buiten: methode kruis | standaard | elke bekleedmethode heeft een eigen uitslag en een eigen recept |
| `kraagdoos-methode-band` | kraagdoos | Doosje met kraag | bak buiten: methode band | standaard | elke bekleedmethode heeft een eigen uitslag en een eigen recept |
| `kraagdoos-methode-strook` | kraagdoos | Doosje met kraag | bak buiten: methode strook | standaard | elke bekleedmethode heeft een eigen uitslag en een eigen recept |
| `kraagdoos-methode-stuk` | kraagdoos | Doosje met kraag | bak buiten: methode stuk | standaard | elke bekleedmethode heeft een eigen uitslag en een eigen recept |
| `kraagdoos-binnen-kaal` | kraagdoos | Doosje met kraag | deksel binnen: niet bekleden | standaard | een vlak zonder papier: de stap vervalt |
| `kraagdoos-klein` | kraagdoos | Doosje met kraag | standaard | Li 40, Wi 30, Hi 20 | extreme maat: klein |
| `kraagdoos-groot` | kraagdoos | Doosje met kraag | standaard | Li 320, Wi 230, Hi 120 | extreme maat: groot |
| `kraagdoos-export-100` | kraagdoos | Doosje met kraag | standaard | Li 100, Wi 100, Hi 70 | export van de gebruiker (Doosje met kraag_100.pdf): vierkante bak |
| `kraagdoos-export-20` | kraagdoos | Doosje met kraag | standaard | Li 112, Wi 72, Hi 20 | export van de gebruiker (Doosje met kraag_20.pdf): lage bak, kraag hoger dan de bak |
| `o1-std` | o1 | Vakkenbak | standaard (2 rijen van 3 vakken) | Li 225, Wi 150, Hi 35 | standaardkaart |
| `o1-pennenbak` | o1 | Pennenbak | preset pennenbak (1 schot op 78) | Li 120, Wi 46, Hi 72 | standaardkaart |
| `o1-pennenbak-deksel` | o1 | Pennenbak | preset pennenbak, Heeft deksel = aan | Li 120, Wi 46, Hi 72 | export van de gebruiker (Vakkenbak – Pennenbak2.pdf) |
| `o1-deksel` | o1 | Vakkenbak | Heeft deksel = aan | standaard | een tweede onderdeel (deksel) met eigen stappen |
| `o1-kruis` | o1 | Vakkenbak | schotten: methode kruis | standaard | schotten met inkepingen: andere bouwvolgorde |
| `o1-geen-schot` | o1 | Vakkenbak | 1 vak (geen schotten) | standaard | de stappen van de schotten vervallen |
| `o1-breedte` | o1 | Vakkenbak | schotten in de richting breedte, 3 rijen van 2 | standaard | de doorlopende schotten lopen in de andere richting |
| `o1-methode-band` | o1 | Vakkenbak | bak buiten: methode band | standaard | elke bekleedmethode heeft een eigen recept |
| `o1-methode-strook` | o1 | Vakkenbak | bak buiten: methode strook | standaard | elke bekleedmethode heeft een eigen recept |
| `o1-methode-stuk` | o1 | Vakkenbak | bak buiten: methode stuk | standaard | elke bekleedmethode heeft een eigen recept |
| `o1-klein` | o1 | Vakkenbak | standaard | Li 70, Wi 50, Hi 15 | extreme maat: klein |
| `o1-groot` | o1 | Vakkenbak | standaard | Li 400, Wi 300, Hi 90 | extreme maat: groot |
| `o2-std` | o2 | Scharnierdoos | standaard (2 vakken, kast in linnen) | Li 135, Wi 92,5, Hi 24 | standaardkaart |
| `o2-li150` | o2 | Scharnierdoos | fixture 0.8 (app-export analyse 01) | Li 150 | fixture tests/fixtures/0.8/scharnierdoos-li150.boxbuilder |
| `o2-sjabloon-een` | o2 | Scharnierdoos | papiersjabloon "een" | standaard | kast in sierpapier: losse linnen stroken onder het papier (N22, BV5) |
| `o2-sjabloon-buitenBinnen` | o2 | Scharnierdoos | papiersjabloon "buitenBinnen" | standaard | kast in sierpapier, binnen in binnenpapier |
| `o2-geen-schot` | o2 | Scharnierdoos | 1 vak (geen schot) | standaard | de stappen van het schot vervallen |
| `o2-kruis` | o2 | Scharnierdoos | 2 × 2 vakken, methode kruis | standaard | kruisschotten in een bak op een kast |
| `o2-binnen-kaal` | o2 | Scharnierdoos | bak binnen en kast binnen: niet bekleden | standaard | vlakken zonder papier: binnenscharnieren zonder binnenvel |
| `o2-klein` | o2 | Scharnierdoos | standaard | Li 60, Wi 40, Hi 12 | extreme maat: klein |
| `o2-groot` | o2 | Scharnierdoos | standaard | Li 320, Wi 230, Hi 80 | extreme maat: groot |
| `o3a-std` | o3a | Clamshell | standaard | L 210, W 148, T 20 | standaardkaart |
| `o3a-sjabloon-een` | o3a | Clamshell | papiersjabloon "een" | standaard | kast in sierpapier: losse linnen stroken |
| `o3a-sjabloon-dekselBakBinnen` | o3a | Clamshell | papiersjabloon "dekselBakBinnen" | standaard | deksel, bak en binnen elk een eigen papier |
| `o3a-klein` | o3a | Clamshell | standaard | L 100, W 70, T 8 | extreme maat: klein |
| `o3a-groot` | o3a | Clamshell | standaard | L 320, W 230, T 60 | extreme maat: groot |
| `o3-std` | o3 | Clamshell met lade | standaard | Li 210, Wi 144,5, Hk 45, Hb 45,5 | standaardkaart |
| `o3-sjabloon-een` | o3 | Clamshell met lade | papiersjabloon "een" | standaard | kast in sierpapier: losse linnen stroken |
| `o3-vakken` | o3 | Clamshell met lade | bak boven: 2 vakken; lade: 2 vakken | standaard | schotten in de bovenbak en in de lade (LD1–LD4) |
| `o3-vrij` | o3 | Clamshell met lade | vrije modus (fixture 0.6: uitzondering en vrij deel) | Li 65, Wi 32, Hk 15, Hb 27 | fixture tests/fixtures/0.6: blokken uit de vrije modus (VB1) |
| `o3-klein` | o3 | Clamshell met lade | standaard | Li 80, Wi 55, Hk 18, Hb 25 | extreme maat: klein |
| `o3-groot` | o3 | Clamshell met lade | standaard | Li 320, Wi 230, Hk 80, Hb 80 | extreme maat: groot |
| `o4-std` | o4 | Kabinet | standaard (2 kolommen, sluiting automatisch) | Li 170, Wi 130, Hk 45, Hb 80 | standaardkaart |
| `o4-sjabloon-een` | o4 | Kabinet | papiersjabloon "een" | standaard | kast in sierpapier: losse linnen stroken |
| `o4-sluiting-1` | o4 | Kabinet | sluiting: 1 pen | standaard | aantal sluitingen verandert de sneden en de beelden |
| `o4-sluiting-3` | o4 | Kabinet | sluiting: 3 pennen | standaard | aantal sluitingen |
| `o4-geen-schot` | o4 | Kabinet | bak boven: 1 vak | standaard | de stappen van de schotten vervallen |
| `o4-lade-vakken` | o4 | Kabinet | lade: 3 vakken | standaard | schotten in de lade |
| `o4-klein` | o4 | Kabinet | standaard | Li 90, Wi 70, Hk 20, Hb 30 | extreme maat: klein |
| `o4-groot` | o4 | Kabinet | standaard | Li 320, Wi 230, Hk 80, Hb 120 | extreme maat: groot |
| `o5-std` | o5 | Ladekast | standaard (3 lades, frontplaat uit) | Bi 160, D 125, n 3, Hk 42 | standaardkaart |
| `o5-frontplaat` | o5 | Ladekast | Frontplaat = aan | standaard | een extra plaat per lade met een eigen bekleding |
| `o5-n1` | o5 | Ladekast | 1 lade (geen legplank) | n 1 | de stappen van de legplanken vervallen |
| `o5-per-lade` | o5 | Ladekast | papier per lade | standaard | elke lade eigen vlakken en eigen stappen (K14) |
| `o5-lade-vakken` | o5 | Ladekast | lade 1: 2 vakken; lade 2: kruis 2 × 2 | standaard | schotten in lades (LD1–LD4) |
| `o5-hk-per-lade` | o5 | Ladekast | lade 2 met eigen hoogte | Hk2 60 | ongelijke lades: legplanken op andere hoogten, andere mal |
| `o5-klein` | o5 | Ladekast | standaard | Bi 70, D 55, n 2, Hk 18 | extreme maat: klein |
| `o5-groot` | o5 | Ladekast | standaard | Bi 300, D 220, n 6, Hk 60 | extreme maat: groot |
| `chitsu-A-std` | chitsu | Chitsu A | preset A | W 148, H 210, T 15 | standaardkaart |
| `chitsu-B-std` | chitsu | Chitsu B | preset B | W 148, H 210, T 15 | standaardkaart |
| `chitsu-C-std` | chitsu | Chitsu C | preset C | W 148, H 210, T 15 | standaardkaart |
| `chitsu-A-dunne-linnen` | chitsu | Chitsu A | Dunne platen in linnen laten = aan | standaard | CH6: de dunne platen krijgen geen sierpapier |
| `chitsu-B-dunne-linnen` | chitsu | Chitsu B | Dunne platen in linnen laten = aan | standaard | CH6 met kopkleppen |
| `chitsu-A-sjabloon-een` | chitsu | Chitsu A | papiersjabloon "een" | standaard | kast in sierpapier: losse linnen stroken |
| `chitsu-B-sjabloon-een` | chitsu | Chitsu B | papiersjabloon "een" | standaard | kast in sierpapier met kopkleppen |
| `chitsu-A-sluiting-1` | chitsu | Chitsu A | sluiting: 1 pen | standaard | aantal sluitingen |
| `chitsu-C-verhouding` | chitsu | Chitsu C | verhouding kopkleppen 0,3 | verhouding 0,3 | ongelijke kopkleppen: andere overlap |
| `chitsu-A-klein` | chitsu | Chitsu A | standaard | W 74, H 105, T 6 | extreme maat: klein |
| `chitsu-A-groot` | chitsu | Chitsu A | standaard | W 210, H 297, T 60 | extreme maat: groot |
| `chitsu-B-klein` | chitsu | Chitsu B | standaard | W 74, H 105, T 6 | extreme maat: klein |
| `chitsu-B-groot` | chitsu | Chitsu B | standaard | W 210, H 297, T 60 | extreme maat: groot |
| `bakkentoren-std` | bakkentoren | Bakkentoren | standaard D1 (5 bakken, dak, scharnier achter) | Ab 117, Db 117, n 5, H 160 | standaardkaart |
| `bakkentoren-d5` | bakkentoren | Bakkentoren D5 | preset D5 (2 bakken, deksel) | Ab 124, Db 124, n 2, hb 62 | standaardkaart |
| `bakkentoren-3-lagen` | bakkentoren | Bakkentoren | fixture 0.8: 3 lagen, Bekleed alle bakken uit, bak 1 binnen Sierpapier 2 | n 3 | fixture tests/fixtures/0.8 (app-export analyse 02) |
| `bakkentoren-scharnier-voor` | bakkentoren | Bakkentoren | scharnierhoek = voor | standaard | het scharnier op de andere ribbe: andere kijkhoek en andere strook |
| `bakkentoren-helft-gewisseld` | bakkentoren | Bakkentoren | laag 2 en 3 in dezelfde helft (helft 3 gewisseld) | standaard | BT3: twee bakken na elkaar in één helft |
| `bakkentoren-per-bak` | bakkentoren | Bakkentoren | Bekleed alle bakken = uit | standaard | N35: elke bak eigen vlakken en eigen stappen |
| `bakkentoren-vakken` | bakkentoren | Bakkentoren | laag 1: 2 vakken; laag 2: kruis 2 × 2 | standaard | schotten in een bak van de toren (K6) |
| `bakkentoren-deksel-5` | bakkentoren | Bakkentoren | bovenkant = deksel, 5 bakken | standaard | deksel met 5 bakken (D5 heeft er 2) |
| `bakkentoren-n2` | bakkentoren | Bakkentoren | 2 bakken (minimum), dak | n 2 | kleinste aantal lagen |
| `bakkentoren-n12` | bakkentoren | Bakkentoren | 12 bakken (maximum van de UI) | n 12, H 400 | grootste aantal lagen |
| `bakkentoren-klein` | bakkentoren | Bakkentoren | standaard | Ab 60, Db 60, n 2, H 70 | extreme maat: klein |
| `bakkentoren-groot` | bakkentoren | Bakkentoren | standaard | Ab 220, Db 180, n 6, H 360 | extreme maat: groot |
| `d2-std` | d2 | D2 ladekast met diagonale deuren | standaard | Bi 160, D 125, n 3, Hk 42 | standaardkaart |
| `d2-frontplaat` | d2 | D2 ladekast met diagonale deuren | Frontplaat = aan | standaard | een extra plaat per lade |
| `d2-n1` | d2 | D2 ladekast met diagonale deuren | 1 lade (geen legplank) | n 1 | de stappen van de legplanken vervallen |
| `d2-deellijn` | d2 | D2 ladekast met diagonale deuren | deellijn verschoven (S, P_L, P_R) | S 60, PL 30, PR 150 | ongelijke deuren: andere driehoeken en andere vellen |
| `d2-per-lade` | d2 | D2 ladekast met diagonale deuren | papier per lade | standaard | elke lade eigen stappen (K14) |
| `d2-klein` | d2 | D2 ladekast met diagonale deuren | standaard | Bi 80, D 60, n 2, Hk 20 | extreme maat: klein |
| `d2-groot` | d2 | D2 ladekast met diagonale deuren | standaard | Bi 300, D 200, n 5, Hk 60 | extreme maat: groot |
| `d3-std` | d3 | D3 diagonale kubus | standaard | L 114, W 114, H 114 | standaardkaart |
| `d3-scharnier-rechts` | d3 | D3 diagonale kubus | scharnier = rechts | standaard | het scharnier op de andere kant van de deellijn |
| `d3-horizontaal` | d3 | D3 diagonale kubus | deellijn horizontaal (voorbeeld) | a 57, b 57 | rechte deellijn: geen schuine wanden |
| `d3-hoek-tot-hoek` | d3 | D3 diagonale kubus | deellijn hoek tot hoek (voorbeeld) | a 0, b 114 | steilste deellijn: driehoekige wanden |
| `d3-vakken` | d3 | D3 diagonale kubus | bak: kruis 2 × 2 vakken | standaard | schotten onder een schuine klep |
| `d3-klein` | d3 | D3 diagonale kubus | standaard | L 60, W 60, H 60 | extreme maat: klein |
| `d3-groot` | d3 | D3 diagonale kubus | standaard | L 250, W 200, H 220 | extreme maat: groot |
| `d4-std` | d4 | D4 vleugelkubus | standaard (lint) | Mx 94, Mz 94, Mh 92 | standaardkaart |
| `d4-sluiting-pen` | d4 | D4 vleugelkubus | sluiting = pen en lus | standaard | een sluitingstap erbij |
| `d4-vakken` | d4 | D4 vleugelkubus | middenbak: 2 vakken | standaard | een schot in de middenbak |
| `d4-klein` | d4 | D4 vleugelkubus | standaard | Mx 50, Mz 50, Mh 50 | extreme maat: klein |
| `d4-groot` | d4 | D4 vleugelkubus | standaard | Mx 200, Mz 160, Mh 180 | extreme maat: groot |
| `d6-std` | d6 | D6 molenwiek | standaard (4 lades) | S 168, H 53 | standaardkaart |
| `d6-per-lade` | d6 | D6 molenwiek | papier per lade | standaard | elke lade eigen stappen (K14) |
| `d6-lade-vakken` | d6 | D6 molenwiek | lade 1: 2 vakken | standaard | een schot in een lade |
| `d6-klein` | d6 | D6 molenwiek | standaard | S 100, H 28 | extreme maat: klein |
| `d6-groot` | d6 | D6 molenwiek | standaard | S 320, H 100 | extreme maat: groot |
| `d7-std` | d7 | D7 middenklep met kopkappen | standaard (uitsparing aan, hele klep uit) | Li 220, Wi 110, Hi 50, e 70, ov 10, ru 25 | standaardkaart |
| `d7-uitsparing-uit` | d7 | D7 middenklep met kopkappen | Ronde uitsparing = uit | standaard | geen ronde uitsparing: rechte rand van de klep |
| `d7-heleklep` | d7 | D7 middenklep met kopkappen | Hele klep = aan | standaard | de klep loopt over de hele lengte: andere kappen |
| `d7-heleklep-zonder-uitsparing` | d7 | D7 middenklep met kopkappen | Hele klep = aan, uitsparing = uit | standaard | beide schakelaars samen |
| `d7-sjabloon-linnenBinnen` | d7 | D7 middenklep met kopkappen | papiersjabloon "linnenBinnen" | standaard | linnen aan de buitenkant van de klep |
| `d7-klein` | d7 | D7 middenklep met kopkappen | standaard | Li 110, Wi 60, Hi 25, e 35, ov 10, ru 14 | extreme maat: klein |
| `d7-groot` | d7 | D7 middenklep met kopkappen | standaard | Li 400, Wi 200, Hi 100, e 120, ov 20, ru 45 | extreme maat: groot |
| `veelhoek-std` | veelhoek | Veelhoekbak | standaard (8 zijden, geen bovenkant, hoek: strook) | n 8, W 120, Hi 60 | standaardkaart |
| `veelhoek-opgezet` | veelhoek | Veelhoekbak | bovenkant = opgezet deksel | standaard | een deksel als tweede onderdeel |
| `veelhoek-kraag` | veelhoek | Veelhoekbak | bovenkant = kraag | standaard | kraag en deksel (VK4) |
| `veelhoek-verstek` | veelhoek | Veelhoekbak | hoek = verstek | standaard | hoekmethode verstek: andere wanden |
| `veelhoek-vgroef` | veelhoek | Veelhoekbak | hoek = V-groef | standaard | hoekmethode V-groef: één strook met groeven |
| `veelhoek-kraag-vgroef` | veelhoek | Veelhoekbak | bovenkant = kraag, hoek = V-groef | standaard | beide keuzes samen |
| `veelhoek-n3` | veelhoek | Veelhoekbak | 3 zijden | n 3 | kleinste aantal zijden: scherpe hoeken |
| `veelhoek-n5` | veelhoek | Veelhoekbak | 5 zijden (oneven), kraag | n 5 | oneven aantal zijden met kraag |
| `veelhoek-n12` | veelhoek | Veelhoekbak | 12 zijden | n 12 | veel zijden: smalle wanden |
| `veelhoek-klein` | veelhoek | Veelhoekbak | standaard | n 6, W 50, Hi 25 | extreme maat: klein |
| `veelhoek-groot` | veelhoek | Veelhoekbak | standaard | n 8, W 300, Hi 150 | extreme maat: groot |
