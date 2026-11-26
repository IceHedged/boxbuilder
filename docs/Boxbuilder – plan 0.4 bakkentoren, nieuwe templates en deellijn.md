# Boxbuilder – plan 0.4: bakkentoren, nieuwe templates en deellijn

26 nov 2026. Basis: versie 0.3.0 (CHANGELOG), plan 0.2, plan 0.3, het regeldocument (H1–H16). De ontwerpen D1–D7 en de prototypes komen uit de chat van 26 nov 2026. Alle maten in mm. "H" = hoofdstuk van het regeldocument.

**Doel van 0.4:**

1. Nieuwe template **bakkentoren** (D1 en D5 in één familie). Het aantal lagen is een invulveld.
2. Nieuwe templates **D2, D3, D4, D6 en D7**.
3. Nieuwe functie **deellijn**: schuine deelvlakken die de gebruiker in de app tekent en bewerkt, met een botsingscontrole.
4. Elke lade krijgt altijd een **lusje** om aan te trekken.
5. Drie besluiten over papier en linnen uit plan 0.3 veranderen (F5, lades, linnen op rol).

Alles komt in één versie: 0.4.0.

## 0. Besluiten (26 nov 2026, bevestigd)

| # | Besluit |
| --- | --- |
| K1 | D1 en D5 worden één template **bakkentoren**: twee L-helften met één scharnier in een hoek. Elke bak zit vast in de hoek van één helft. Bovenkant: **dak** (D1) of **deksel** (D5). |
| K2 | **Aantal lagen** n is een invulveld. Een schakelaar kiest wat gelijk blijft: **totale hoogte** (standaard; de bakken worden lager) of **bakhoogte** (de toren wordt hoger). |
| K3 | Grenzen: 2 ≤ n ≤ 12. Bakhoogte binnen ≥ 20 (vmin); daaronder een waarschuwing. |
| K4 | Plaats van de scharnier: **achterhoek** (standaard; de voorhoek gaat open) of voorhoek. |
| K5 | Grondvlak mag **rechthoekig** zijn (controle in 2.6). |
| K6 | Per laag mag de bak een **vakindeling** krijgen (paneel "Vakken", H12). Elke bak is een segment. |
| K7 | Sluiting D1: **pen met lus (kohaze)**. D5: geen sluiting; het deksel houdt de helften dicht. |
| K8 | Open diagonale rand van een L-helft: de bekleding slaat om de rand, **omslag 10**. |
| K9 | D2, D3, D4, D5, D6, D7 zijn bevestigd. |
| K10 | **Elke lade heeft altijd een lusje** (alle templates met lades: O3, O4, O5, D2, D6). |
| K11 | De deellijn-editor is een **paneel in de template**: vooraanzicht of bovenaanzicht, schuif "open – dicht", dezelfde botsingscontrole als het prototype. |
| K12 | Alles in één versie 0.4.0. |
| K13 (vervangt F5) | Een uitzondering in een vlak met methode **kruis** of **band** zet de methode automatisch op **stuk per stuk**. Melding: "Methode veranderd naar stuk per stuk door een uitzondering op <deel>." De gebruiker kan terug naar kruis; dan geldt de grootste maat (oude F5) met de oude melding. |
| K14 (vervangt G2, lades) | Papier voor lades: standaard één toewijzing **"Alle lades"**. De knop **"Per lade"** geeft elke lade een eigen toewijzing. |
| K15 (vervangt G2, linnen) | Linnen: standaard **rol** (breedte invullen, standaard 1000; de app geeft de benodigde lengte). Keuze **"vel"** met een eigen maat blijft mogelijk. |

**Vervalt:** de regel "geen schuine hoeken" (plan 0.2, "Niet in 0.2"). Schuine randen zijn vanaf 0.4 toegestaan, alleen via de deellijn (hoofdstuk 4).

**Niet in 0.4:** lijmfunctie en groepen (H7), ongedaan maken, macOS en Linux, ronde vormen anders dan de halve cirkel van D7.

## Legenda (aanvulling)

| Term | Betekenis |
| --- | --- |
| L-helft | rigide groep van twee wanden die in een hoek aan elkaar vastzitten, met eventueel een bodem- en een daldriehoek |
| hoek van een helft | de verticale ribbe waar de twee wanden van een helft samenkomen (Rc of Lc) |
| scharnierhoek | de ribbe waar de twee helften met linnen verbonden zijn (achterhoek B of voorhoek F) |
| n | aantal lagen (bakken) van de bakkentoren |
| Ab, Db | buitenmaat van een bak (breedte, diepte), na bekleden |
| hb | buitenhoogte van een bak |
| c | speling tussen een bak en de wanden van de andere helft (standaard 1) |
| v | verticale speling tussen lagen (standaard 1) |
| j | naad langs een deellijn (standaard 1) |
| deellijn | rechte lijn waarlangs een vlak schuin gedeeld wordt; in het vooraanzicht of het bovenaanzicht |
| lusje | lus van lint of linnen aan het front van een lade, om de lade open te trekken |

## 1. Huidige stand (0.3.0)

| Onderdeel | Stand |
| --- | --- |
| Templates | kraagdoos, O1–O5, chitsu A, B, C (`kern/templates`). Allemaal met rechthoekige platen. |
| Scharnieren | Elk scharnier heeft een as; één schuif "open – dicht" (T10). Geen botsingscontrole. |
| Stuklijst | Eén effectieve stuklijst (H14). Platen zijn rechthoeken (lengte × breedte, `plaatAssen`). |
| Bekleding | Bekledingsvlakken per template (H15), papier per vlak (H16), uitslagen voor rechthoekige vlakken. |
| Lade | Bouwsteen lade met trekker "lintje, knop of ring" (3.5 van plan 0.2). Trekker is optioneel. |
| F5 / G2 | Grootste maat bij kruis en band; één toewijzing voor alle lades; linnen op vel 1000 × 700. |

## 2. Bakkentoren (nieuw H17)

### 2.1 Bouw

- De toren is een balk met buitenmaat **Sx × Sy × H**. Een verticaal diagonaal vlak deelt de toren van de scharnierhoek naar de tegenoverliggende hoek.
- Elke helft is een **L-helft**: twee wanden die in de hoek van de helft vastzitten. Met dak: plus een bodemdriehoek en een daldriehoek. Het diagonale vlak heeft geen wand; het is open.
- De helften zijn verbonden met een **linnen scharnier** over de volle hoogte, buiten op de scharnierhoek.
- **Regel BT1:** elke bak zit verlijmd in de hoek van één helft, tegen de twee wanden van die helft. Laag 1 (onder) zit in helft A, laag 2 in helft B, enz. (oneven = A, even = B).
- **Regel BT2:** in gesloten stand ligt een deel van elke bak in de andere helft. Dat mag, want op die hoogte heeft de andere helft geen bak.
- **Regel BT3:** de gebruiker kan per laag de helft omwisselen (A ↔ B). De app controleert daarna de botsing (2.6).

### 2.2 Invoer

| Veld | Standaard | Opmerking |
| --- | --- | --- |
| Ab × Db (bak buiten) | 117 × 117 | of binnenmaat van de bak; de bouwsteen bak rekent om |
| n (lagen) | 5 (dak), 2 (deksel) | 2–12 |
| Schakelaar | totale hoogte vast | of bakhoogte vast |
| H (totaal) of hb | H = 160 (dak) | het andere veld is afgeleid |
| Bovenkant | dak | of deksel |
| Scharnierhoek | achter | of voor |
| c, v | 1, 1 | instellingen |

### 2.3 Formules

- Sx = Ab + c + 2t; Sy = Db + c + 2t.
- **Met dak:** H = 2t + n·hb + (n + 1)·v. Totale hoogte vast → hb = (H − 2t − (n + 1)·v) / n, naar beneden op 0,5 (H1.1).
- **Met deksel:** H = n·hb + (n − 1)·v. De onderste bak staat op tafel; zijn bodem is de bodem van de toren.
- Bak z-positie laag i (i = 1 … n): met dak z = t + v + (i − 1)(hb + v); met deksel z = (i − 1)(hb + v).
- Wanden per helft: één lange wand Sx × H en één korte wand (Sy − t) × H (de korte wand staat tegen de kopse kant van de lange).
- Bodem- en daldriehoek (dak): rechthoekige driehoek tussen de wanden, rechthoekszijden (Sx − t) en (Sy − t). De schuine zijde ligt j/2 terug van de deellijn.
- Deksel (D5): dekselbak binnen = (Sx + 1,5) × (Sy + 1,5); dekselhoogte hd = 0,45 × H, naar beneden op 1.
- Bak binnenhoogte < 20 → waarschuwing "Bak te laag. Kies minder lagen of maak de toren hoger."

### 2.4 Testwaarden (t = 2, c = 1, v = 1)

| # | Invoer | Verwacht |
| --- | --- | --- |
| BT-a | D1: Ab = Db = 117, n = 5, dak, H = 160 | Sx = Sy = 122; hb = 30; wanden 122 × 160 en 120 × 160 (per helft); driehoeken 120 × 120; laag 1 in A, laag 2 in B |
| BT-b | als BT-a, n = 6, totale hoogte vast | hb = (160 − 4 − 7) / 6 = 24,8 → 24,5 |
| BT-c | als BT-a, n = 6, bakhoogte vast | hb = 30; H = 4 + 180 + 7 = 191 |
| BT-d | als BT-a, n = 8, totale hoogte vast | hb = (160 − 4 − 9) / 8 = 18,4 → 18; binnenhoogte 16 < 20 → waarschuwing |
| BT-e | D5: Ab = Db = 124, n = 2, deksel, hb = 62 | Sx = Sy = 129; H = 125; dekselbak binnen 130,5 × 130,5; hd = 56 |
| BT-f | rechthoekig: Ab = 155, Db = 95, n = 3, dak | Sx = 160, Sy = 100; botsingscontrole vrij tot 120° |

### 2.5 Sluiting en handleiding

- D1 (dak): pen met lus (kohaze, H13). Pen op de voorwand van helft A, lus op helft B, bij de open hoek. Aantal en plaats volgens S3.
- D5 (deksel): geen sluiting.
- Bouwvolgorde in de handleiding: helft A bouwen (wanden, driehoeken) → helft B → buiten bekleden (omslag 10 om de open diagonale rand, K8) → linnen scharnier → bakken bouwen en bekleden → bakken verlijmen per laag (onder naar boven, met afstandsstrookjes van v) → binnen bekleden → sluiting.

### 2.6 Botsingscontrole (algemeen, regel KB)

- **KB1:** elk onderdeel hoort bij één rigide groep (helft, deur, deksel, romp). Een groep draait om zijn scharnieras.
- **KB2:** de app draait de groep in stappen van 1° van 0 tot de maximale hoek (standaard 120°). Bij elke stap test de app de overlap van de bovenaanzichten (of vooraanzichten) van elk onderdeel met elk onderdeel van een andere groep op dezelfde hoogte (SAT, convexe polygonen, tolerantie 0,3).
- **KB3:** het resultaat is per onderdeel "vrij" of "botst bij x°". In 3D wordt een onderdeel dat botst rood bij de huidige stand van de schuif.
- **KB4:** test "samen openen" (alle groepen dezelfde hoek) en "één groep open, de rest dicht".
- **Bewezen regel (bakkentoren):** een bak die in de hoek van zijn helft zit, botst nooit met de wanden van de andere helft; die draaien om dezelfde scharnier weg. Controle: BT-a en BT-f vrij tot 120°, samen en apart.
- **Fout die de app moet melden:** een bak die vastzit aan één losse wand (een deur zonder tweede wand) botst met de wand aan de open kant. Melding: "Deze bak zit aan één wand. Zet hem in de hoek van een helft."

## 3. Nieuwe templates (nieuw H18)

Alle templates gebruiken de bestaande bouwstenen. Elke lade krijgt een lusje (5.1).

| Template | Bouw | Invoer (standaard) | Testwaarden |
| --- | --- | --- | --- |
| **D2 ladekast met diagonale deuren** | O5-korpus met 3 lades + mantel van 2 deuren. Elke deur = halve voorkant + één zijkant + een driehoek in dak en bodem (van het midden van de voorrand S naar de achterhoek). De middendriehoeken (S – achterhoeken) zijn vast op het korpus. Scharnieren: achterste verticale ribben. | korpus als O5 (Bi 160, D 125, Hk 40, n = 3) | korpus 164 × 127 × 134; buiten 168 × 129 × 138; deur open 0–110° vrij (KB); r ladefront = dikte lusje + 1 |
| **D3 diagonale kubus** | Bak met schuine voor- en achterwand; deksel = rest van de kubus. Deellijn op voor- en achterkant van hoogte r (scharnierkant, links) naar H − r. Kraag binnen in de bak, dikte t + 2p. | L = W = H = 114, r = 14 | hoek deellijn 37,0°; naad 142,8; kraag hk = H − r − 2 = 98; kraag 106 → botsing (KB), app stelt max. 100 voor |
| **D4 vleugelkubus** | Middenbak + 2 halve schalen. Elke schaal = één zijwand + halve dak + halve voor- en achterwand; scharnier op de onderrand van de zijwand. Sluiting: lint (standaard) of pen met lus. | middenbak 94 × 94 × 92 (buiten) | dicht 98 × 98 × 95; schalen open 0–180° vrij |
| **D6 molenwiek** | Vierkante koker met kruisschot (H12, methode kruis). 4 lades van 2 × 2; elke lade gaat naar een andere kant open. Elke zijkant heeft één halve wand (achter de lade van de buurman). | S = 168, H = 53 | vak 81 × 81; lade 79 × 81 × 47 (4×), elk met lusje |
| **D7 middenklep met kopkappen** | Lange onderbak, aan elk eind een vaste kap (lengte e). Elke kap heeft een halve cirkel als uitsparing (straal ru). Middenklep met voorklep, scharnier achter. | onderbak 224 × 114 × 52, e = 70, ru = 25 | middenklep lengte 224 − 2·70 − 2·1 = 82; uitsparing in de uitslag als boog met inkepingen om de 10° |

**Opdracht bij H18:** werk per template de volledige formules uit in het regeldocument (zoals 3.6 van plan 0.2), met deze testwaarden als controle. Als een testwaarde niet uit de formules volgt, stop en meld het verschil in H10 (geen stille correctie).

## 4. Deellijn (nieuw H19)

### 4.1 Begrip

- Een **deellijn** deelt één of meer vlakken schuin. Ze heeft twee eindpunten op de rand van het vlak, een aanzicht (voor of boven) en een scharnier (welke kant draait).
- Gebruik: D3 (vooraanzicht), bakkentoren met dak, D2 (bovenaanzicht). Andere templates krijgen de functie niet in 0.4.
- Een gedeelde plaat wordt een **polygoon** (`Plaat.vorm: [x, y][]`). Een rechthoekige plaat blijft een rechthoek (geen verandering in bestaande bestanden).

### 4.2 Paneel "Deellijn" (K11)

- **Vooraanzicht** (type D3): rechthoek L × H. Twee blauwe punten (a links, b rechts) zijn te slepen. Velden voor a en b. Keuze scharnier: links (lage kant) of rechts. Veld kraaghoogte.
- **Bovenaanzicht** (type D1/D2): het grondvlak met de voorrand onder. D2: punt S op de voorrand, P_L en P_R op de achterrand. Bakkentoren: de diagonaal ligt vast (scharnierhoek → open hoek); alleen de keuze van de hoek.
- **Vastklikken:** midden, rand 10, hoekpunt (binnen 3 mm).
- **Voorbeelden:** knoppen met vaste instellingen (D3 standaard, horizontaal, hoek tot hoek).
- **Schuif "open"** 0–120°. 3D toont de stand live.
- **Uitlezing:** hoek, lengte van de naad, kraaghoogte; per onderdeel "vrij" of "botst bij x°" (KB).
- **Waarschuwingen (DL1–DL3):** DL1 hoek < 15°: "Schuine naad te vlak." DL2 rand < 10 bij een hoekpunt. DL3 botsing: de app geeft een oplossing met een getal ("Maak de kraag maximaal 100 mm hoog of zet de scharnier aan de andere kant.").
- Wijzigingen in het paneel zijn parametrisch (vastMm); vrij boetseren mag de deellijn niet verplaatsen (alleen het paneel).

### 4.3 Uitslag langs een schuine rand (BK4)

- Langs een schuine rand: omslag o (of 10 bij een open rand, K8) evenwijdig aan de rand.
- Op een hoek tussen een schuine en een rechte rand: inkeping op de bissectrice van de hoek, tot t van het hoekpunt.
- Naad j = 1 tussen twee platen langs dezelfde deellijn (elke plaat j/2 terug).
- Aftekentekening en print 1:1: de schuine lijn met de maten van beide eindpunten vanaf een rechte rand ("a 14 – b 100"), niet de hoek. De hoek staat er klein bij ter controle.

### 4.4 Testwaarden

| # | Situatie | Verwacht |
| --- | --- | --- |
| DL-a | D3, a = 14, b = 100, scharnier links, kraag 98 | hoek 37,0°; naad 142,8; vrij tot 120° |
| DL-b | als DL-a, kraag 106 | botst bij 1°; voorstel kraag max. 100 |
| DL-c | a = 57, b = 57 | hoek 0° → DL1 |
| DL-d | D2: S = 84, P_L = 0, P_R = 168 (168 × 131) | beide deuren vrij tot 110° |
| DL-e | bakkentoren met dak, D1-maten | daldriehoek per helft is een polygoon met 3 punten; naad j = 1 langs de diagonaal |

## 5. Overige wijzigingen

### 5.1 Lusje aan elke lade (K10, regel LT)

- **LT1:** elke lade krijgt een lusje in het midden van het front, op 0,5 × fronthoogte. Standaard: linnen of lint, breedte 6, vrije lengte 25.
- **LT2:** de trekker "knop" of "ring" mag erbij, maar het lusje blijft. Het veld "geen trekker" vervalt.
- **LT3:** als een deur of klep voor de lade sluit: r = dikte van het lusje + 1 (bestaande regel, nu altijd actief).
- **LT4:** in de handleiding: een gleufje in het front (6 + 1 breed) vóór het bekleden; de uiteinden van het lusje binnen verlijmen, onder de binnenbekleding.
- **LT5:** het lusje staat in de stuklijst (lint of linnen, lengte = 2 × 25 + 2 × 15).

### 5.2 Papier en linnen (K13–K15)

- K13: aanpassing van de keuzelogica (H15.3, F5). Testgeval: O1 met kruis, één wand 5 hoger als uitzondering → methode stuk per stuk + melding; terug naar kruis → grootste maat + oude melding.
- K14: paneel "Papier": groep Lade met regel "Alle lades" en knop "Per lade" (O3, O4, O5, D2, D6).
- K15: papiersoort linnen: velden "rol, breedte" (standaard 1000) of "vel, maat". Bij rol geeft de indeling de lengte in cm, naar boven op 5 cm. Bestaande bestanden met linnen op vel 1000 × 700 blijven "vel".

## 6. Werkplan (versie 0.4)

Elke stap begint met de tests (rood). Doe de stappen in deze volgorde.

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| X0 | **Regeldocument:** H17 (hoofdstuk 2, met BT1–BT3 en KB1–KB4), H18 (hoofdstuk 3), H19 (hoofdstuk 4, met DL1–DL3 en BK4); LT1–LT5; H10 met K1–K15; vervallen regel "geen schuine hoeken". | Regels staan in `docs/`. |
| X1 | **Polygoonplaten** in de kern: `Plaat.vorm`, stuklijst (omvattende rechthoek + vorm), grijsbordindeling met de omvattende rechthoek, 3D-prisma's. | Alle 0.3-snapshots gelijk; een driehoek 120 × 120 staat in de stuklijst als driehoek. |
| X2 | **Botsingscontrole** (`kern/botsing.ts`, KB1–KB4): rigide groepen, rotatie per 1°, SAT. | DL-a, DL-b, DL-d en BT-a, BT-f; de fout "bak aan één wand" geeft de melding. |
| X3 | **Template bakkentoren** (BT1–BT3, formules 2.3, dak en deksel, lagen, schakelaar, scharnierhoek, rechthoek). | BT-a … BT-f. Presets "D1 draaitoren" en "D5 deksel met vouwwand". |
| X4 | **Paneel bakkentoren:** veld lagen, schakelaar, per laag helft A/B, vakindeling per laag (segment). 3D: schuif open – dicht met rode onderdelen bij een botsing. | Playwright: n van 5 naar 6 (totale hoogte vast) → hb 24,5; per laag A/B wisselen. |
| X5 | **Deellijn** in de kern (H19): deling van platen, polygonen, naad j. | DL-a, DL-c, DL-e. |
| X6 | **Paneel "Deellijn"** (vooraanzicht en bovenaanzicht, slepen, vastklikken, voorbeelden, schuif, uitlezing, waarschuwingen). | Playwright: punt b slepen naar het midden → vastgeklikt op H/2; kraag 106 → rode deksel en voorstel 100. |
| X7 | **Templates D2, D3, D4, D6, D7** (H18) met 3D, scharnieren en botsingscontrole. | Testwaarden hoofdstuk 3; snapshots per template. |
| X8 | **Lusje** (LT1–LT5) in de bouwsteen lade, stuklijst en handleiding. | Elke lade in O3, O4, O5, D2, D6 heeft een lusje; geen lade zonder lusje mogelijk. |
| X9 | **Bekleding** voor de nieuwe templates: bekledingsvlakken (H15) met polygonen, BK4, omslag 10 om open randen (K8), uitslag van de halve cirkel (D7). | Uitslagen D1 (helft A buiten), D3 (bak voorwand), D7 (kap met uitsparing): snapshots. |
| X10 | **Papier en linnen** (K13–K15). | Testgeval K13; O5 "Per lade" → 3 papiersoorten; linnen rol 1000 → lengte in cm. |
| X11 | **Handleiding** voor de nieuwe templates (bouwvolgorde 2.5; bakken verlijmen per laag; deellijn als maten a/b). | PDF per nieuwe template. |
| X12 | **Release 0.4.0 + atelierproeven:** D1 met 5 lagen; D5; D3 met kraag. | Elke afwijking is een issue. Release v0.4.0. |

**Risico's:**

- **Polygonen in de grijsbordindeling:** gedeelde sneden (R6) alleen bij rechte randen. Driehoeken krijgen eerst de omvattende rechthoek; twee driehoeken met dezelfde schuine zijde mogen samen in één rechthoek (één schuine snee).
- **Rood in 3D bij de schuif:** de botsingscontrole per 1° moet snel zijn. Reken de botsingshoek één keer per wijziging, niet bij elke beweging van de schuif.
- **Vakindeling per laag** in de bakkentoren: elk segment heeft dezelfde maat. Zorg dat "kopiëren naar alle lagen" mogelijk is.

## 7. Opdracht voor Claude Code

```
Lees docs/Boxbuilder – plan 0.4 bakkentoren, nieuwe templates en deellijn.md helemaal,
en ook het regeldocument, plan 0.2 en plan 0.3.
Voer X0 t/m X12 uit, in die volgorde. Begin elke stap met de tests (rood).
Regels:
- Een bak van de bakkentoren zit altijd in de hoek van één L-helft (BT1).
- Schuine randen alleen via de deellijn (H19). Rechthoekige platen blijven rechthoeken.
- Alle bestaande tests en snapshots van 0.3 blijven groen, behalve waar K13–K15 en LT2 ze bewust veranderen.
- Elke regel krijgt een verwijzing, bijv. // H17, BT1: bak in de hoek van één helft
Gebruik de testwaarden uit 2.4, 3, 4.4 en 6 letterlijk. Als een testwaarde niet uit de
formules volgt: stop, en meld het verschil in H10. Geen stille correctie.
Commit na elke groene stap. Push na X4, X8 en X12. Werk CHANGELOG.md bij.
Maak na X4 en X6 schermafdrukken (bakkentoren D1 met 5 lagen half open;
paneel Deellijn met D3) en zet ze in docs/0.4/.
```

## 8. Open punten

Geen. Alle keuzes zijn besloten (hoofdstuk 0).
