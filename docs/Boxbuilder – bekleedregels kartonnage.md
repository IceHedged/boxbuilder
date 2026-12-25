# Boxbuilder – bekleedregels kartonnage

Nov 25, 2026 · @Ice · bijgewerkt 25 nov 2026 met besluiten A1–A13 en B1–B7, 26 nov 2026 met plan 0.2 (C1–C5, D1–D4, H11–H13) plan 0.3 (F1–F5, G1–G8, H14–H16) en plan 0.4 (K1–K15, L1–L3, M1–M12, H17–H19) en plan 0.5 (N1–N10, Q1–Q5, H20–H22; zie hoofdstuk 10)

Regels die de app toepast om een kartonnage-ontwerp om te zetten in karton- en papierdelen, uitslagen en een bouwvolgorde. Afgeleid van het doosje met kraag (Atelier Zadoks, nov 2026). Alle maten in mm.

## Legenda

**Maten** (alle in mm)

| Term | Betekenis |
| --- | --- |
| Li, Wi, Hi | binnenlengte, -breedte, -hoogte van de bak (karton). Invoer van de gebruiker. |
| Lb, Wb | binnenlengte, -breedte van de bak na bekleden, bij de bovenrand |
| Lo, Wo, Ho | buitenlengte, -breedte, -hoogte van bak of deksel |
| t | dikte grijsbord (karton) |
| p | dikte papier + lijm, per laag |
| l | dikte linnen + lijm |
| k | dikte beklede kraag |
| sk | speling kraag (in de breedte) |
| u | uitsteek: hoe ver de kraag boven de wand uitkomt |
| o | omslag: papier over de bovenrand naar binnen |
| f | zijflap: papierflap om een verticale rib |
| s | speling deksel over de kraag |
| db | dikte binnenbodem |
| hd | wandhoogte deksel |
| g | scharnierspleet (scharnierdoos) |
| hl | hulslengte (lade) |
| ts | dikte bekleed schot = t + 2p (H11.2) |
| hs | schothoogte (H11.2) |
| vmin, vmax | kleinste vakzijde (standaard 20) en grootste verhouding van een vak (standaard 4) (H12) |
| sl | ladespeling, totaal per richting (standaard 1,0) (H11.5) |
| uk | uitsteek van de kast aan de zijkanten (standaard 1,5t = 3) (H11.3) |
| c | speling dekselbak over de romp, totaal (standaard 1,0) (H11.6, O3) |
| r | terugligging van de ladefront (H11.5) |
| tf | dikte frontplaat van een lade (0 als er geen is) (H11.5) |
| Hb, Hk, Hr, Hd | binnenhoogte bak boven, hoogte ladevak, romphoogte, binnenhoogte dekselbak (H11.4, H11.6) |
| Bi, D, n | binnenbreedte, binnendiepte en aantal lades (O5) |
| Wc, Hc, Tc | inhoudsmaat chitsu met ruimte: breedte, hoogte, dikte (H11.7) |

**Delen**

| Code | Deel |
| --- | --- |
| A | bodem |
| B | lange wand (2×) |
| C | korte wand (2×) |
| D | lange kraag (2×) |
| E | korte kraag (2×) |
| F | dekselplaat |
| G | lange dekselwand (2×) |
| H | korte dekselwand (2×) |
| S1, S2 | lange papierstroken bij "band + 2 stroken" (S1 met flappen, S2 zonder) |
| P1, P2… | label van een papier-uitslagdeel in de handleiding |
| p1, p2… | id van een papiersoort in het bestand |
| K0 … K4 | kastplaten: K0 onderklep, K1 bodemplaat, K2 rug, K3 dekselplaat, K4 bovenklep (H11.3) |
| T | tussenbodem van een romp (H11.4) |
| P1, P2, P3, S1, S2, E, F | chitsu: binnenklep, bodem, buitenklep, wand (lussen), wand (rug), kopwand, kopklep (H11.7). Niet te verwarren met de papierlabels P1… en stroken S1, S2. |

**Verwijzingen**

| Term | Betekenis |
| --- | --- |
| H1 … H10 | hoofdstuk van dit regeldocument (H1.1 = paragraaf 1.1) |
| A1 … A13 | besluit uit blok A (nodig voor versie 0.1) |
| B1 … B7 | besluit uit blok B (voor latere versies) |
| M0 … M8 | mijlpaal in het bouwplan |
| 0.1, 0.2 … | versie van de app |
| C1 … C5, D1 … D4 | besluit bij plan 0.2 (H10) |
| V1 … V8, SL1 … SL9 | regels voor de vakindeling en het slepen van schotten (H12) |
| S1 … S10 (sluiting) | regels voor de sluiting met pen en lus (H13) |
| P1 … P7 (print) | regels voor de print 1:1 (H6) |
| O1 … O5 | templates vakkenbak, scharnierdoos, clamshell, kabinet, ladekast (H11) |

**Overig**

| Term | Betekenis |
| --- | --- |
| PVA | witte houtlijm (polyvinylacetaat) |
| 3D | driedimensionaal |
| UI | scherm en bediening van de app |
| PDF | bestand van de handleiding |
| SVG | vectortekening (voor uitslagen en bouwstappen) |
| JSON | tekstformaat van een .boxbuilder-bestand |
| bouwsteen | herbruikbaar deel van een ontwerp: bak, schotten, kast, romp, lade, platenrij, sluiting |
| template | vaste samenstelling van bouwstenen (kraagdoos, O1 … O5, chitsu A, B, C) |
| segment | een vlak van een doos dat vakken kan krijgen (bijv. "bak" van O1) |
| vakindeling | richting, methode, rijen en vakken van één segment |
| tegel | één A4-pagina van een vel dat op ware grootte (1:1) geprint wordt |
| L-helft | rigide groep van twee wanden die in een hoek aan elkaar vastzitten, met eventueel een bodem- en een daldriehoek (H17) |
| scharnierhoek | de ribbe waar de twee helften van de bakkentoren met linnen verbonden zijn (achter of voor) (H17) |
| n, Ab, Db, hb | aantal lagen, buitenmaat van een bak (na bekleden) en buitenhoogte van een bak (H17) |
| v, j | verticale speling tussen lagen (standaard 1); naad langs een deellijn (standaard 1) (H17, H19) |
| deellijn | rechte lijn waarlangs een vlak schuin gedeeld wordt, in het vooraanzicht of het bovenaanzicht (H19) |
| lusje | lus van lint of linnen aan het front van een lade, om de lade open te trekken (H11.5, LT1–LT5) |
| skelet | de onbeklede kartonconstructie van een onderdeel (een toestand): "skelet van de bak lijmen" (vanaf 0.6, N18; vervangt "karkas"). Engels: frame |
| romp | de vaste behuizing waarin een lade schuift, met of zonder bak erboven (O3, O4, O5, D2, D6; vanaf 0.6 ook voor de vroegere "korpus"). Engels: body |
| kast | platen verbonden met linnen (kastband): K0–K4 of de platenrij van een chitsu. In de UI de eerste keer "Kast (platen op linnen)". Engels: case |
| onderdeel | deel van een ontwerp dat los gebouwd, bekleed en getekend wordt, en daarna samengevoegd: bak, deksel, dekselbak, romp, kast, lade, kap … (H20.4) |
| vouwreeks | reeks kleine tekeningen (a, b, c …) bij een bekleedstap: hoe het vel papier vouwt en lijmt, uit de echte uitslag (H23) |
| rigide groep | onderdelen die samen om één scharnieras draaien (helft, deur, deksel, romp) (H17.6, KB1) |

## 1. Begrippen en maatregels

De gebruiker geeft de **binnenmaat van de bak** op: Li, Wi, Hi. Alle andere maten volgen daaruit. Buitenmaten zijn nooit invoer, alleen resultaat. De app toont de nuttige maat binnen de kraag als resultaat. (Invoer van een gewenste nuttige maat komt in een latere versie.)

| Symbool | Betekenis | Standaard |
| --- | --- | --- |
| Li, Wi, Hi | binnenlengte, -breedte, -hoogte onderbak (karton) | invoer |
| t | dikte grijsbord | 2 |
| p | dikte papier + lijm per laag | 0,2 |
| l | dikte linnen + lijm in de binnenhoeken | 0,3 (na te meten) |
| k | dikte beklede kraag (t + 2p) | 2,4 |
| sk | speling kraag in de breedte (totaal) | 0,2 |
| u | uitsteek kraag boven buitenwand | 15 |
| o | omslag: lengte van het papier aan de binnenzijde, gemeten vanaf de binnenrand van de bovenkant | 15, min. 8 |
| f | zijflap om verticale rib | 12, min. 3 |
| s | speling deksel over kraag | 0,5 |
| db | dikte binnenbodem: karton = t + 2p, papier = p | 2,4 / 0,2 |

**Opbouw onderbak** (wanden staan óm de bodem, lange wanden lopen over de kopse kanten van de korte):

| Deel | Lengte | Hoogte / breedte |
| --- | --- | --- |
| A bodem | Li | Wi |
| B lange wand (2×) | Li + 2t | Hi + t |
| C korte wand (2×) | Wi | Hi + t |
| Buitenmaat | Li + 2t | Wi + 2t, hoogte Hi + t |

**Binnenmaat na bekleden** (bij de bovenrand, waar de omslag ligt):

- Lb = Li − 2p − 2l
- Wb = Wi − 2p − 2l

**Regels:**

- Nuttige binnenmaat kraag = (Lb − 2k) × (Wb − 2k − sk), hoogte Hi − db.
- Elk volgend deel wordt berekend op de werkelijke maat van het vorige. De gebruiker kan een nagemeten maat invoeren (bijv. kraag 80 i.p.v. 81). De app rekent alles daarna opnieuw uit.
- Afronden: zie 1.1.

### 1.1 Afronden

- De app rekent intern exact. Afronden gebeurt op één plaats, aan het eind.
- Kartonmaten naar 0,5:
  - delen die **ín** iets passen (kraag, inzetbakje, schot): naar beneden;
  - delen die **óm** iets passen (deksel, huls): naar boven;
  - overige delen: naar de dichtstbijzijnde 0,5.
- Aftekenmaten van papier: op hele millimeters waar dat kan. De app verschuift de uitslag op het vel om dat te bereiken.

## 2. Bekleedmethoden en keuzevolgorde

De app kiest per bak of deksel de methode met de **minste naden** die op het beschikbare vel past. Voorkeursvolgorde:

| # | Methode | Vorm | Naden zichtbaar | Nodig vel (buitenmaat Lo × Wo × Ho) |
| --- | --- | --- | --- | --- |
| 1 | Kruis | bodem/bovenkant + 4 armen in één stuk | 4 verticale ribben | (Lo + 2(Ho + t + o)) × (Wo + 2(Ho + t + o)) |
| 2 | Band + 2 stroken | bovenkant + korte armen in één stuk, lange wanden los | 4 verticale + 2 lange bovenribben | band Lo + 2(Ho + t + o) lang, Wo + f breed; stroken Lo (+ 2f) × (Ho + t + o) |
| 3 | Strook rondom | één strook om 4 wanden + losse bodem/bovenkant | 1 verticale rib + omtrek bodem | 2(Lo + Wo) + 7 × (Ho + t + 2o) |
| 4 | Stuk per stuk | elk vlak los, met flappen | alle ribben | per vlak |
| – | Kastbekleding (H2.1) | platen op linnen in één stuk | scharnieren | som van de platen + spleten + 2 × 15 |

**Kruis (voorkeur):**

- Midden = bodem Lo × Wo; vouwlijnen op de bodemribben.
- Lange armen (B): breedte Lo, hoogte Ho + t + o, met zijflap f aan beide kanten, alleen in de wandzone. Flap begint 1 mm onder de omslaglijn, eindigt 45° schuin naar het hoekpunt van de bodem.
- Korte armen (C): breedte Wo, hoogte Ho + t + o, zonder flappen; rand valt precies op de hoekrib, over de flappen.
- Geen naden op de onderkant: bodemranden zijn vouwen.

**Band + 2 stroken (als kruis niet past):**

- Band = bovenkant + beide korte armen; korte armen krijgen zijflap aan één kant.
- Strook S1 met flap aan beide einden, strook S2 zonder flap. Zo ligt onder elke verticale naad een flap.
- Lange stroken met bovenrand precies op de bovenrib; na drogen gelijk snijden.

**Strook rondom** (vanaf 0.2):

- Strook = 2(Lo + Wo) + 5 overlap + 2 overmaat lang, Ho + t + 2o hoog. Test: bak 116 × 76 × 68, o = 15 → strook 391 × 100 (besluit D3).
- Begint 5 mm om een achterhoek (overlap). Het einde krijgt 2 mm overmaat en wordt na drogen precies op dezelfde hoekrib gesneden.
- Losse bodem (en bovenkant) 1 mm kleiner rondom, over de omgevouwen flappen.
- Inkepingen bij de hoeken volgens H3.

**Stuk per stuk** (vanaf 0.2):

- Elk vlak los. Elke verticale naad heeft één flap (A13), bij de lange wanden.
- Bodem- en bovenstuk 1 mm kleiner rondom.
- De app meldt deze methode altijd als laatste keuze, met het aantal naden.

**Keuzelogica:**

1. Probeer per laag de stappen hieronder, op elk vel van de gebruiker, in beide oriëntaties. Kies de eerste die past.
   1. Kruis met standaard o en f.
   2. Kruis met o en f verlaagd tot hun minimum. Alleen waar de omslag later bedekt is (H3).
   3. Band + 2 stroken met standaard o en f.
   4. Band + 2 stroken met o en f verlaagd.
   5. Strook rondom, dan stuk per stuk (zelfde volgorde: eerst standaard, dan verlaagd).
2. De app meldt welke methode gekozen is en waarom ("kruis past niet: 112,5 > 108").
3. Verlaagde o of f toont de app als waarschuwing.
4. Vanaf 0.2 werkt stap 5 echt: als kruis en band niet passen, probeert de app strook rondom en daarna stuk per stuk. De melding "past niet" verschijnt alleen als ook stuk per stuk niet past.
5. Dekselbak met 3 wanden (O3): kruis zonder arm aan de open kant.

### 2.1 Kastbekleding (O2, O3, O4, chitsu)

- Platen op linnen in één stuk, met spleet g tussen de platen en omslag 15 rondom.
- Chitsu met kopkleppen (vanaf 0.5, N6): kruisvorm **in één stuk** (rij P1 … P3 en kolom F – E – P2 – E – F). Binnenhoeken van het kruis: insnijden tot g/2 vóór de hoek van P2; de flappen vouwen om. (Tot 0.4: twee stukken met overlap 15 op P2.)
- **Hoekmarge (vanaf 0.5, N10):** elke buitenhoek van het linnen wordt op 45° geknipt, met hm = 1,5 × t + 0,5 tussen de knip en het hoekpunt van het grijsbord (t = 2 → 3,5; t = 3 → 5). Geldt voor alle kast- en platenrij-bekleding (O2, O3a, O3b, O4, chitsu).
- Binnenbekleding (vanaf 0.8, BB9): **één vel** over alle platen en spleten, 2 mm van de buitenrand, in elke spleet gedrukt (per spleet t omlaag, g, t omhoog). Past het niet op het papier: stukken met de naad midden in een spleet. Tot 0.8: per plaat, plaat − 2 rondom. Over scharnieren: binnenscharnier van linnen, breedte g + 2 × 10 (BB8; tot 0.8: 2 × 15). Een middelste plaat zonder binnenbekleding: één strook 10 · g · plaat · g · 10 over beide spleten (BB12). Chitsu: binnenlinnen over elke dunne plaat, zie H11.7.
- Looprichting van linnen en papier evenwijdig aan de scharnieren (A11).
- Schotpapier (H11.2): (lengte + 2 × 8) × (2 × hs + t); flappen van 8 op de wanden.

## 3. Hoeken, omslag en flappen

| Situatie | Regel | Maten |
| --- | --- | --- |
| Naad op verticale rib | Bovenste laag eindigt precies op de rib; daaronder ligt altijd een zijflap | flap f, 12 (min. 3) |
| Omslag bovenrand, binnenhoek (hol) | V-inkeping: flap stopt t voor de binnenhoek | punt op vouwlijn; t breed op t boven vouw; dan recht naar rand |
| Omslag onderrand, buitenhoek (bol) | Schuine hoek, flappen sluiten in verstek op de onderkant | punt t onder vouwlijn, 45° naar rand |
| Zijflap, eind bij bodem/bovenkant | 45° schuin vanaf het hoekpunt | breedte f |
| Zijflap, eind bij omslag | 1 mm onder de omslagvouw stoppen | – |
| Omslag zichtbaar binnen | volle omslag | o = 15 |
| Omslag later bedekt (kraag, binnenbekleding) | kortere omslag toegestaan | o ≥ 8 |
| Omslag in een deksel | omslag bedekt de onderste helft van de binnenwand; de binnenbekleding de bovenste helft (H4) | o = (hd − t) / 2, de helft van de binnenhoogte van het deksel. Onder 8: waarschuwing. |

**Regels:**

- Inkepingen en flappen zitten in de uitslag en worden **vooraf** gesneden. Kleine overlap door rekken van papier wordt na het plakken bijgeknipt.
- Een zijflap ligt altijd onder het vlak dat de zichtbare naad vormt; nooit erbovenop.
- **Elke verticale naad krijgt precies één flap.** De app controleert dit en meldt naden zonder flap.
- Randen die "na drogen gelijk snijden" krijgen 1–2 mm overmaat in de uitslag, aangegeven met een rode stippellijn.

## 4. Kraag, deksel en binnenbekleding

**Kraag** (vier losse platen, binnen tegen de wand, staat op de binnenbodem):

| Deel | Lengte | Hoogte |
| --- | --- | --- |
| D lange kraag (2×) | Lb − 0,5 | Hi + u − db |
| E korte kraag (2×) | Wb − 2k − sk (past tussen beide D) | Hi + u − db |
| Papier D | D + 2 × 3 (flappen) | hoogte kraagplaat + t + 20 |
| Papier E | E | hoogte kraagplaat + t + 20 |

- De kraag rekent met de binnenmaat na bekleden (Lb, Wb). "Nagemeten" = die binnenmaat, gemeten bij de bovenrand van de beklede bak.
- Papier eerst op de binnenzijde, dan over de bovenrand, dan 20 mm (≥ u + 5) op de buitenzijde.
- D krijgt flappen van 3 om de kopse kant, **alleen** in het uitstekende deel (u + t); flaphoek 45°. Onder de wandlijn geen flap: daar zit de kraag tegen de wand.
- Inlijmen: eerst D, dan E; lijm alleen onder de uitsteeklijn; afstandsblokje van u mm.

**Deksel** (opgebouwd als onderbak, ondersteboven):

| Deel | Maat |
| --- | --- |
| F dekselplaat | buitenmaat kraag + s + 4p (gemeten op werkstuk; standaard + 1,3) |
| G lange wand (2×) | (F-lengte + 2t) × hd |
| H korte wand (2×) | F-breedte × hd |
| hd (wandhoogte) | u + 1 + t (afgeleid; kan vastgezet worden, zie H8) |

- 4p: in het deksel liggen per wand twee lagen papier (omslag + binnenbekleding).
- Verwachte buitenmaat kraag: lengte D + 2p, breedte E + 2k.
- Deksel rust op de buitenwand, niet op de kraag: binnenhoogte deksel = u + 1.
- Het deksel is ongeveer even groot als de onderbak (verschil kleiner dan 0,5). Niet zichtbaar; geen correctie nodig.

**Binnenbodem** (keuze van de gebruiker, standaard karton):

| Keuze | Opbouw | Maat | db |
| --- | --- | --- | --- |
| Karton | beklede kartonplaat, los ingelegd en gelijmd | plaat Li − 1 × Wi − 1; papier plaat + 2 × (t + 8), hoeken in verstek, omslag onder de plaat | t + 2p |
| Papier | alleen papier, direct op de bodem gelijmd | Li − 1 × Wi − 1 | p |

- De binnenbodem komt na de buitenbekleding, vóór de kraag.
- De kraag staat op de binnenbodem. Daarom is de kraaghoogte Hi + u − db.

**Binnenbekleding deksel:**

- De binnenwand van het deksel (hoogte hd − t) is in twee helften bedekt: de onderste helft (vanaf de rand) door de omslag van de buitenbekleding, o = (hd − t) / 2; de bovenste helft (tegen de dekselplaat) door de binnenbekleding.
- Binnenbekleding = kruis: midden = binnenkant dekselplaat (F-lengte × F-breedte); armen (hd − t) / 2 + 2 hoog (2 mm overlap over de omslagrand, zodat die bedekt is).
- Lange armen met zijflap f om de binnenhoek: 45° vanaf het hoekpunt van de plaat, stopt 1 mm voor de rand van de arm. Korte armen zonder flap, rand precies op de hoekrib (zoals H2).
- Looprichting evenwijdig aan de hoogte van de lange armen (zoals het kruis, H5).
- Binnenbekleding mag een andere papiersoort zijn; de app kleurt elke papiersoort apart.

## 5. Bouwvolgorde, aftekenen en vel-indeling

**Bouwvolgorde** (de app genereert stappen in deze volgorde):

1. Karton snijden: alleen onderbak. Kraag en deksel pas na meten op het werkstuk.
2. Skelet lijmen (PVA), haaks zetten.
3. Linnen 15 breed in de binnenhoeken (verborgen onder kraag of binnenbekleding).
4. Randen en hoeken vlak schuren.
5. Buitenbekleding: midden/bodem eerst, dan armen met flappen, dan armen zonder flappen over de flappen heen, dan de omslag.
6. Binnenbodem (beklede kartonplaat of papier).
7. Kraag meten, snijden, bekleden, inlijmen.
8. Deksel meten op de kraag, bouwen, passen, bekleden, binnenbekleding.
9. Delen apart 24 u drogen onder licht gewicht; pas daarna sluiten.

**Delen die pas na meten bekend zijn (kraag, deksel):**

- De handleiding toont de verwachte maat met het icoon "meet na".
- Bij elk van die delen staat één regel met de formule, bijvoorbeeld "F = gemeten kraag + 1,3".
- Na invoer van de nagemeten maat maakt de gebruiker een nieuwe PDF.

**Lijm:** karton PVA; papier PVA + methylcellulose 1:1 (langere open tijd, minder rek).

**Aftekenen:**

- Alle maten vanaf de linkerrand (x) en bovenrand (y) van het vel; nooit vanaf een ander onderdeel.
- Eerst hulplijnen (worden vouwlijnen) licht trekken, dan snijlijnen vanaf het raster.
- Een rechte velrand mag een snijlijn zijn; de app benut dat.
- Controleblok per uitslag: totale breedte en lengte vóór het snijden nameten.

**Indeling op vel (nesting):**

- Invoer: vellen van de gebruiker (maat, papiersoort, looprichting).
- Tussenruimte standaard 2 mm; bij krap 1 mm. Rechte randen van twee delen zijn één gedeelde snee, zonder tussenruimte (H6, R6): alleen bij rechte randen, en alleen waar beide delen de rand op dezelfde x of y hebben.
- **Looprichting** evenwijdig aan de verticale ribben (de hoogte van de wand):
  - strook: evenwijdig aan de korte zijde;
  - kruis: evenwijdig aan de hoogte van de lange armen (B);
  - band: evenwijdig aan de hoogte van de korte armen;
  - kraagpapier: evenwijdig aan de hoogte van de kraag.
- Volgorde: eerst grootste deel plaatsen (kruis/band), dan stroken in de rest, dan kleine delen in hoeken.
- **Past het niet:**
  1. Per laag de keuzelogica van hoofdstuk 2 volgen.
  2. Past elk deel apart, maar alles samen niet: eerst de binnenlagen een eenvoudiger methode geven. Daarna de laag met de grootste winst in vel-oppervlak. De app meldt welke laag zij heeft aangepast.
  3. Pas daarna een extra vel vragen.
- Toon resterende speling in mm; waarschuw onder 2 mm.

### 5.1 Samen plaatsen van schuine delen (SM, vanaf 0.8.3)

Plan 0.8.3, deel E. De codes SP1–SP27 uit het plan waren al bezet (SP: sluitpennen van het kabinet, 0.8.2); hier SM1–SM27, in dezelfde volgorde. Besluiten: B5 een deel mag 180° draaien; 90° en 270° alleen als het deel of het vel geen looprichting heeft; nooit spiegelen. B6 alleen convexe veelhoeken.

Werkwijze: vóór de indeling paren maken (twee veelhoeken met één zijde tegen elkaar worden één samengesteld deel), dan de bestaande indeling, dan uitpakken. De indeling probeert altijd met én zonder paren en neemt de beste uitkomst: een uitkomst wordt nooit slechter dan in 0.8.2.

| # | Regel |
| --- | --- |
| SM1 | Deze paragraaf (SM1–SM27); verwijzingen bij R6 (H6), GB7 en GB9 (H24). |
| SM2 | `kern/paren.ts`: invoer een lijst delen met `id`, `contour` (mm, eigen assenstelsel), `looprichting` ("x", "y" of null) en de toegestane draaiingen (B5); uitvoer een lijst waarin sommige delen samengesteld zijn (SM6). Zuiver, met de functies van `kern/polygoon.ts`. |
| SM3 | **Wie doet mee.** Een deel met een veelhoek als contour (`isPolygoon`), convex (`isConvex`, B6), met meer dan 3 % lege ruimte in zijn omvattende rechthoek. Een rechthoek doet niet mee. |
| SM4 | **Kandidaat.** Voor elke zijde a van A en b van B met dezelfde lengte (verschil ≤ 0,05 mm): B draait zo dat b op a ligt, in tegengestelde richting (B ligt buiten A). De draaiing moet toegestaan zijn (B5; 0° mag ook). A en B overlappen niet (doorsnede ≤ 0,01 mm²). |
| SM5 | **Score.** Vulling = (opp. A + opp. B) / opp. van de omvattende rechthoek van A ∪ B. Goed als de vulling ≥ 0,98 (een rechthoek) of minstens 0,15 hoger is dan de beste vulling van A of B alleen. Het paar past op het grootste vel (grijsbord: het grootste formaat na de velrand GB8; papier: het grootste vel). Met looprichting: na de draaiing dezelfde as. |
| SM6 | **Samengesteld deel**: id "paar:<idA>+<idB>", contour = omtrek van A ∪ B, b, h, looprichting, leden (deel, x, y, draai 0/90/180/270 in het samengestelde deel), gedeeld (van, naar). Is de omtrek een rechthoek, dan krijgt het de rechte randen van R6. |
| SM7 | **Kiezen.** Eerst een rechthoek (vulling ≥ 0,98), dan de hoogste vulling, dan de langste gedeelde zijde. Een deel zit in ten hoogste één paar per ronde. |
| SM8 | **Rondes.** Ten hoogste 3. Een samengesteld deel doet in een volgende ronde mee als het zelf een convexe veelhoek is (SM3). Een ronde zonder nieuw paar: stop. |
| SM9 | **Gelijke delen** (zelfde contour) vormen eerst samen een paar (na de rechthoek-voorrang van SM7): gelijke blokken (GB11). |
| SM10 | **Tussenruimte 0 op de gedeelde zijde**: één snee. Papier en linnen: een zijde waar een vouwlijn (of een lijn "na drogen snijden") op uitkomt, is de rand van een omslag of flap en doet niet mee in SM4. Grijsbord: elke zijde is een snijlijn. |
| SM11 | **Uitpakken** (`pakUit`): een samengesteld deel op het vel (x, y, gedraaid) wordt een plaatsing per lid, met `draai` = draai van het samengestelde deel + draai van het lid (mod 360). Een gewoon deel blijft gelijk. |
| SM12 | Rekentijd: de zijden worden geïndexeerd op lengte (0,1 mm); de tijdslimiet van de indeling (250 ms, GB11) geldt ook voor het maken van paren. |
| SM13 | **Draaiing 180° en 270°**: `draai` (0, 90, 180, 270) in de plaatsing (papier, grijsbord, aftekening); `gedraaid` = draai 90 of 270. Op het vel, met B × H de maat van de uitslag: 0 = (x, y); 90 = (H − y, x); 180 = (B − x, H − y); 270 = (y, B − x). |
| SM14 | **Grijsbord**: de zoektocht (GB11) probeert met paren (eerst) en zonder; maatstaf GB9. De gedeelde schuine sneden binnen een paar tellen mee als gedeelde snee. |
| SM15 | **Papier en linnen**: de indeling probeert met en zonder paren. Lukt het met beide: de minste gebruikte vellen, dan de grootste speling. Lukt het alleen met paren: die. |
| SM16 | **Gedeelde schuine snee** (R6): twee zijden op één lijn, in tegengestelde richting, die elkaar overlappen: één snee (`as` "schuin", van, naar). De delen schuiven samen (R6). |
| SM17 | **Aftekentekening**: een gedeelde schuine snee is één lijn in de kleur van een gedeelde snee (#1d4e89), met een stip aan elk eind; de maat één keer; in het controleblok: "Schuine snee van (x1, y1) naar (x2, y2) is één snee (D3a, D3b)". |
| SM18 | **Raster en liniaal**: de eindpunten van een gedeelde schuine snee zijn hoekpunten van de contour en staan in het raster; R4 blijft. |
| SM19 | **Labels**: het label van een veelhoek staat in de veelhoek, op het punt dat het verst van de rand ligt (niet het midden van de omvattende rechthoek). |
| SM20 | **Handleiding**: heeft een vel een paar met een schuine snee, dan een regel in het controleblok van de aftekentekening van dat vel (in de app en in de handleiding): "Snijd eerst de rechthoek van <A> en <B> uit. Snijd daarna de schuine lijn." De stap "Karton snijden" verwijst al naar de aftekentekening. |
| SM21 | Schakelaar "Schuine delen samen plaatsen" in het paneel Grijsbord en per papiersoort in het papierpaneel, standaard aan (`samenPlaatsen`, ontbreekt = aan). Uit = het gedrag van 0.8.2. |
| SM22 | Een ontwerp van 0.8.2 opent met de schakelaar aan: de maten van de delen veranderen niet, de plaats op het vel kan veranderen (CHANGELOG). |
| SM23 | Stuklijst en snijoverzicht: geen wijziging; het aantal vellen komt uit de indeling. |
| SM24 | Test (`tests/h5-samen-plaatsen.test.ts`): twee rechthoekige driehoeken 100 × 60 → één deel 100 × 60, vulling 1, gedeelde zijde 116,6; twee trapezia → een rechthoek; driehoek en rechthoek → geen paar; looprichting die alleen met 90° past → geen paar; concaaf → doet niet mee; vier gelijke driehoeken → twee paren; `pakUit` met gedraaid → draai 90 en 270. |
| SM25 | Test (grijsbord): de templates met driehoeken in het grijsbord (bakkentoren DD1–DD4, D2 DD1–DD2; D3 en D6 hebben in 0.8.3 geen schuine kartondelen): aantal vellen ≤ 0.8.2, de driehoeken in paren; alleen rechthoeken: dezelfde indeling; `samenPlaatsen` uit: dezelfde indeling als 0.8.2. |
| SM26 | Test (aftekening): één snee met `as` "schuin" en de twee labels; één lijn in de SVG; elk label in zijn driehoek; `opVel` met draai 180 en 270 binnen de omvattende rechthoek. |
| SM27 | Test (UI): de grijsbordindeling met één blauwe schuine lijn; de PDF heeft dezelfde tekening; schakelaar uit: de driehoeken liggen los. |

## 6. Tekenconventies voor de handleiding

| Element | Weergave |
| --- | --- |
| Snijlijn | dik, accentkleur |
| Vouwlijn / hulplijn | dun gestippeld grijs |
| Wegknippen / afval | rood vlak, lage dekking (alleen in de uitslagweergave; niet op de aftekentekening, R7) |
| Na drogen snijden | rode stippellijn |
| Grijsbord | grijs |
| Papiersoort 1, 2, … | eigen kleur per soort, legenda bovenaan |
| Linnen | donkergrijs/blauw |
| Maat na meten | icoon "meet na" + formule in één regel |

**Per uitslag (aftekentekening, de potloodtekening in de PDF):** zo weinig mogelijk lijnen en maten; minimaal gaat vóór volledig (update 0.1.1).

| # | Regel |
| --- | --- |
| R1 | **Raster.** Per deel alleen lijnen die over het hele deel lopen: buitenranden van de armen (snijlijn), ribben van bodem of bovenkant (vouwlijn), eerste omslagvouw. De liniaal boven (x) en links (y) toont alleen deze waarden; labels draaien als ze dichter dan 4 mm bij elkaar staan. |
| R2 | **Omslag: alleen de eerste vouwlijn.** De vouw t verder (binnenkant van de bovenrand) teken je niet; het papier vouwt zelf om de rand van het karton. Dit geldt ook voor binnenbodem en kraagpapier. De maat van de omslag blijft volgens H2 (Ho + t + o). |
| R3 | **Samenvoegen.** Lijnen in elkaars verlengde zijn één lijn: vouw met vouw, snee met snee, ook over twee delen. Bijvoorbeeld: bodemrib en flapvouw zijn samen één vouwlijn van omslag tot omslag. |
| R4 | **Maten op de hoofdtekening:** alleen de lengte van lange snijlijnen (20 mm of langer). Korte stukken krijgen hun maat in een inzet. |
| R5 | **Inzetten.** Elke vorm die niet op het raster ligt, staat in een inzet, 7–8× vergroot, met "recht" en "a × b schuin". De inzet begint op een rasterpunt en noemt dat punt ("x 80, y 16"). Elk type één keer, met één regel: "andere hoeken: gespiegeld" of "4×". Geen nummers of rondjes op de hoofdtekening. |
| R6 | **Gedeelde snee.** Twee delen met een rechte buitenrand komen tegen elkaar, zonder tussenruimte. De gedeelde rand is één snijlijn met één liniaalwaarde. Het controleblok noemt hem: "x 154 is één snee". Bij randen die niet recht zijn, blijft de tussenruimte 2 (krap 1). Vanaf 0.8.3 ook een gedeelde schuine snee tussen twee samen geplaatste veelhoeken (H5.1, SM16, SM17). |
| R7 | **Geen opvulling over het vel.** Geen afvalvlak en geen rasterlijnen over het hele vel. Wel: velrand dik (met "vanaf linkerrand" en "vanaf bovenrand"), delen in een lichte kleur, vouwlijnen gestippeld, snijlijnen dik. |
| R8 | **Controleblok** blijft: totaalmaten en plaats per deel, plus de gedeelde sneden. |

Tekst minimaal: alleen maten, namen van delen (A, B, S1…) en één regel per inzet. De uitslagweergave in de app (scherm "Uitslagen") mag alle lijnen blijven tonen; R1–R8 gelden voor de potloodtekening in de PDF.

**Per bouwstap (3D):**

- Isometrisch aanzicht, vaste kijkhoek, één stap per paneel; stapnummer + kop van max. 5 woorden + één regel uitleg.
- Bij bekleden: uitsnede van één hoek (40 mm per wand), plat → omhoog → over de flap.
- Verborgen flappen als gestippelde lijn zichtbaar.
- Doorsnede met maatlijnen voor kraag, deksel en binnenmaat.

**Print 1:1 over A4 (vanaf 0.2, A13):**

| # | Regel |
| --- | --- |
| P1 | Schaal 1:1. De PDF-pagina heeft het formaat A4. Op elke tegel staat de printinstructie: "Print op werkelijke grootte (100 %)". |
| P2 | Een vel wordt verdeeld in tegels. Bruikbaar per tegel: 190 × 277 (staand) of 277 × 190 (liggend), marge 10. Overlap 10 → stap 180 × 267 (of 267 × 180). De app kiest de oriëntatie met de minste tegels. Test: vel 500 × 350 → 3 × 2 staand of 2 × 2 liggend → liggend (4 tegels). |
| P3 | Elke tegel: kruisjes op de hoeken van de overlap, tegelcode (rij + kolom, bijv. B2) en pijlen naar de buren. |
| P4 | Op elke tegel staat een controlevierkant van 50 × 50. Meet het na het printen. |
| P5 | Alleen tegels met inhoud worden geprint. Een overzichtspagina toont het tegelraster op het vel. |
| P6 | De lijnen komen uit de potloodtekening (R1–R8). Een maat wordt nooit over een tegelrand verdeeld; het label schuift naar één tegel. |
| P7 | De print 1:1 is een eigen hoofdstuk in de PDF, na de aftekentekeningen. Keuze in het exportvenster: "aftekentekening", "print 1:1" of beide. |

## 7. App-besluiten en open punten

**Besloten:**

- **Parametrisch als basis**, met een **toggle "vrij boetseren"**. Parametrisch: delen zijn gekoppeld via de regels hierboven; één maat wijzigen rekent de rest mee. Vrij: koppelingen los, delen verslepen en schalen met pijlen; de bekleedregels blijven gelden.
- **Lijmfunctie is kernfunctie**, nodig voor eigen ontwerpen met uitneembare bakjes en vakverdelingen. Selecteer delen → app toont contactvlakken → gebruiker bevestigt → delen worden één groep die als geheel te verplaatsen en te schalen is.
- Opslaan en openen van ontwerpen; export naar PDF.
- **Dikte** wijzigt de gebruiker met een aparte greep, niet door een vlak te verslepen. Dikte groeit naar buiten; de binnenmaat blijft gelijk.

**Regels voor inzetbakjes en vakken (uit te werken):**

- Uitneembaar bakje: buitenmaat = binnenmaat ontvangende bak − 1 (0,5 speling per kant, na bekleding). Optie: duimgat of lintje om uit te nemen.
- Tussenschotten (vanaf 0.2, zie H11.2 en H12): methode "doorlopend" (standaard) of "kruis" met halve inkeping; inkeping breedte **ts + 0,3** (het schot is al bekleed als het in elkaar schuift), diepte halve schothoogte. Schot 1 lager dan de wand of kraag.
- Schotten bekleden: papier over de bovenrand, beide zijden, vóór het in elkaar schuiven.

**Vanaf 0.2:** de maatregels voor de nieuwe templates staan in H11 (bouwstenen en templates), H12 (vakindeling) en H13 (sluiting). Deksel over bak en lade/schuifdoos (met huls) blijven uit te werken; ze zitten niet in 0.2.

**Beslist op de open punten:**

- **Lijmen:** alleen snap rand-op-vlak; geen schuine hoeken in de eerste versie. (Vanaf 0.4 zijn schuine randen toegestaan, alleen via de deellijn, H19. De lijmfunctie zelf blijft schuin-vrij.)
- **Terugschakelen van vrij boetseren:** parametrische koppelingen blijven bewaard. Na bewerkingen in vrij boetseren verschijnt bij uitschakelen een pop-up met drie keuzes:
  - parameters aanpassen aan de nieuwe vorm;
  - vorm terugzetten naar de parameters;
  - blijf in vrij boetseren.
- **Templates bij de start (0.2):** doosje met kraag, O1 vakkenbak, O2 scharnierdoos, O3 clamshell, O4 kabinet, O5 ladekast, chitsu A, B, C (H11). Deksel over bak en lade/schuifdoos komen later.
- **Papierdikte:** één standaardwaarde (p = 0,2), niet per papiersoort.
- **Taal:** app en handleiding in Nederlands en Engels.

## 8. Van vrij boetseren terug naar parameters

De app interpreteert niet de eindvorm, maar de vastgelegde handelingen. Elke handeling wordt via een vaste eigenaarstabel naar één parameter vertaald. De regel is af als alle testgevallen hieronder zonder twijfel in te vullen zijn.

### 8.1 Wijzigingen vastleggen

- Elke sleep- of maatwijziging in vrij boetseren wordt opgeslagen als: onderdeel · vlak · as · verschuiving (mm). Bijvoorbeeld: "B-voor · rechter kopse kant · x · +5".
- Verschuivingen kleiner dan 0,25 tellen als 0.
- Verplaatsen zonder maatwijziging, toevoegen, verwijderen en lijmen worden apart vastgelegd.
- Dikte-wijzigingen (met de aparte greep) worden apart vastgelegd.

### 8.2 Eigenaarstabellen per template

Elke eigenaar heeft **bepalende delen** en **volgende delen**. Alleen de bepalende delen tellen voor vertaalregel 2 en 3. Volgende delen rekenen mee bij doorvoeren.

Elke parameter heeft de status **afgeleid** (volgt uit andere parameters) of **vastgezet** (eigen waarde van de gebruiker). Een vastgezette parameter volgt de andere parameters niet meer, tot de gebruiker hem terugzet.

**Doosje met kraag** (Li, Wi, Hi, t, u, s, hd):

| Vlak dat verschuift | Eigenaar | Bepalende delen | Volgende delen / gevolg |
| --- | --- | --- | --- |
| Kopse kant | Li | A, B | D, F, G, alle lengtes in uitslagen |
| Zijkant | Wi | A, C | E, F, H, alle breedtes in uitslagen |
| Bovenrand B, C | Hi | B, C | D, E (hoogte), uitslag wanden |
| Bovenrand D, E | u | D, E | G, H als hd afgeleid is (hd = u + 1 + t) |
| Dikte (aparte greep) | t | alle platen | alle delen; buitenmaten groeien |
| Binnenkant deksel (G, H naar buiten) | s | G, H | F |
| Bovenrand G, H | hd (wordt vastgezet) | G, H | –; waarschuwing als hd < u + 1 + t |

Een wijziging aan alleen volgende delen (bijv. alleen D langer) is lokaal: regel 3.

**Deksel over bak** (Li, Wi, Hi, t, hd, s): deksel past over de buitenkant van de bak. Bepalende delen: de bak; volgende delen: het deksel (behalve bij hd en s).

| Vlak dat verschuift | Eigenaar | Gevolg bij doorvoeren |
| --- | --- | --- |
| Kopse kant bak | Li | bak + deksel (deksel binnen = bak buiten + s) |
| Zijkant bak | Wi | bak + deksel |
| Bovenrand bak | Hi | bakwanden |
| Bovenrand dekselwand | hd | dekselwanden; waarschuwing als binnenhoogte deksel (hd − t) > buitenhoogte bak (Hi + t) |
| Binnenkant dekselwand | s | dekselplaat en -wanden |
| Dikte | t | alle delen |

**Scharnierdoos / cassette** (Li, Wi, Hi, t, hd, g): bak en deksel met gelijke buitenmaat, linnen scharnier aan de achterkant. Bepalende en volgende delen: uit te werken met de maatregels (H7).

| Vlak dat verschuift | Eigenaar | Gevolg bij doorvoeren |
| --- | --- | --- |
| Kopse kant bak of deksel | Li | bak + deksel + scharnierstrook |
| Zijkant bak of deksel | Wi | bak + deksel |
| Bovenrand bak | Hi | bakwanden |
| Bovenrand dekselwand | hd | dekselwanden |
| Afstand bak–deksel aan scharnierzijde | g (scharnierspleet, standaard 2t, afgeleid) | breedte linnen scharnier |
| Dikte | t | alle delen, g mee als g afgeleid is |

**Lade / schuifdoos** (Li, Wi, Hi van de lade, t, s, hl): huls om de lade. Bepalende delen: de lade; volgende delen: de huls (behalve bij s en hl).

| Vlak dat verschuift | Eigenaar | Gevolg bij doorvoeren |
| --- | --- | --- |
| Kopse kant lade | Li | lade + huls (huls binnen = lade buiten + s) |
| Zijkant lade | Wi | lade + huls |
| Bovenrand lade | Hi | lade + hulshoogte |
| Binnenkant huls | s | alleen huls |
| Lengte huls los van lade | hl (hulslengte, standaard = ladelengte, afgeleid) | alleen huls; waarschuwing als hl < 0,8 × ladelengte |
| Dikte | t | alle delen |

**O1 vakkenbak** (Li, Wi, Hi, t, vakindeling)

| Vlak dat verschuift | Eigenaar | Bepalende delen | Gevolg |
| --- | --- | --- | --- |
| Kopse kant | Li | A, B | schotten verdelen naar aandeel; vastgezette vakmaten blijven |
| Zijkant | Wi | A, C | idem |
| Bovenrand B, C | Hi | B, C | hs (als afgeleid) |
| Bovenrand schot | hs (vastgezet) | schot | alle schotten van het segment; waarschuwing als hs > Hi − p |
| Schot verplaatst | rij- of vakmaat (vastgezet) | schot | twee buurvakken (SL2) |
| Schot toegevoegd, over een hele rij | vakindeling | schot | vraag: Doorvoeren (nieuw vak in de vakindeling) of Uitzondering (vrij onderdeel) |
| Dikte | t | alle platen | alle delen |

**O2 scharnierdoos** (Li, Wi, Hi, t, uk, g): bak = bepalend; K1, K2, K3 = volgend.

| Vlak dat verschuift | Eigenaar | Gevolg |
| --- | --- | --- |
| Kopse kant / zijkant bak | Li / Wi | bak + kast |
| Bovenrand bak | Hi | bakwanden + K2 |
| Rand K1 of K3 (zijkant, voorkant) | uk (vastgezet) | K1 en K3 samen; alleen één plaat → vraag (regel 3) |
| Spleet aan de rug | g (vastgezet) | linnen; waarschuwing als g < t |

**O3 clamshell** (Li, Wi, Hb, Hk, c, t): romp = bepalend; dekselbak en kast = volgend.

| Vlak dat verschuift | Eigenaar | Gevolg |
| --- | --- | --- |
| Kopse kant / zijkant romp | Li / Wi | romp, lade, dekselbak, kast |
| Bovenrand romp | Hb | romp, Hd, K2 |
| Tussenbodem | Hk (vastgezet) en Hb (volgt) | lade, voorwand boven |
| Binnenkant dekselwand | c (vastgezet) | dekselbak, kast; waarschuwing als c < 0,5 |
| Bovenrand dekselwand | Hd (vastgezet) | dekselwanden, K2; waarschuwing als Hd < romp + 0,5 |

**O4 kabinet** (Li, Wi, Hb, Hk, r, naadhoogte, t)

| Vlak dat verschuift | Eigenaar | Gevolg |
| --- | --- | --- |
| Kopse kant / zijkant romp | Li / Wi | romp, lade, kast |
| Bovenrand K0 (naad) | naadhoogte (vastgezet) | K0 en K4 samen (K0 + K4 + 0,5 = Hr) |
| Front lade naar achter | r (vastgezet) | ladediepte; waarschuwing als r < dikte trekker + 1 |
| Tussenbodem | Hk (vastgezet), Hb volgt | lade, K0 (als naad afgeleid) |

**O5 ladekast** (Bi, D, Hk per lade, t)

| Vlak dat verschuift | Eigenaar | Gevolg |
| --- | --- | --- |
| Zijwand naar buiten | Bi | P-platen, R, alle lades |
| Voorkant | D | Z, P, alle lades |
| Legplank | Hk van de lade erboven en eronder (vastgezet) | die twee lades; Z en R behouden de totale hoogte |
| Top | Hk van de bovenste lade | Z, R, bovenste lade |

**Chitsu A, B, C** (W, H, T, t, g)

| Vlak dat verschuift | Eigenaar | Gevolg |
| --- | --- | --- |
| Breedte P2 | W | P1, P2, P3 |
| Lengte P2 | H | alle platen |
| Hoogte S1 of S2 | T | S1, S2, E (en de sluiting) |
| Alleen P3 breder | Uitzondering (regel 3) | – |
| Lus verplaatst | lusPositie (bron "nagemeten") | lipjeslengte |

**Vakindeling en vrij boetseren:** een schot slepen in het paneel "Vakken" (H12, SL1–SL9) is een parametrische bewerking: het verandert de vastgezette vak- of rijmaat. Een schot slepen in vrij boetseren komt in het log en wordt bij uitschakelen vertaald naar dezelfde vastgezette maat (eigenaarstabel O1). Beide wegen geven hetzelfde ontwerp (test 30).

### 8.3 Vertaalregels

1. **Binnenmaat voor.** Een buitenvlak dat x mm naar buiten gaat, maakt de binnenmaat x mm groter; t blijft gelijk. Alleen wijzigingen met de diktegreep gaan naar t.
2. **Consistent:** alle bepalende delen van dezelfde eigenaar zijn evenveel veranderd → parameter aanpassen, geen vraag.
3. **Lokaal:** slechts een deel van de bepalende delen is veranderd, of alleen volgende delen → per wijziging kiezen: **Doorvoeren** (parameter wijzigt, alles volgt) of **Uitzondering** (alleen dit onderdeel houdt eigen maat, gemarkeerd met icoon).
4. **Tegenstrijdig:** twee onderdelen van dezelfde eigenaar zijn verschillend veranderd → de grootste wijziging wordt voorgesteld als Doorvoeren; de andere als Uitzondering.
5. **Niet uit te drukken:** verplaatst, nieuw, gelijmd of verwijderd → vrij onderdeel binnen het ontwerp, zonder koppeling; bij verwijderen van een verplicht onderdeel een waarschuwing.
6. **Regelcontrole na vertalen:** speling, uitsteek en deksel-/hulsmaat opnieuw toetsen aan hoofdstuk 1 en 4; waarschuwen bij overtreding, niet stil corrigeren.
7. Uitzonderingen blijven bewaard bij latere parameterwijzigingen, tot de gebruiker ze opheft.
8. Een wijziging van een afgeleide parameter (bijv. hd) zet die parameter vast.

### 8.4 Pop-up bij uitschakelen

- 3D-weergave voor en na (na als schaduw over voor).
- Lijst in gewone taal, één regel per wijziging, met het aantal onderdelen dat meeverandert. Bij lokale wijzigingen twee knoppen: Doorvoeren / Uitzondering.
- Onderaan de drie keuzes: **Parameters aanpassen** · **Vorm terugzetten** · **Blijf in vrij boetseren**.
- Het wijzigingslog wordt alleen gewist na **Parameters aanpassen** of **Vorm terugzetten**. Bij **Blijf in vrij boetseren** blijft het log bewaard.

### 8.5 Testgevallen (doosje met kraag, tenzij anders vermeld)

| # | Handeling in vrij boetseren | Verwacht resultaat |
| --- | --- | --- |
| 1 | Beide B-wanden en A +5 in lengte | Li +5, geen vraag (alle bepalende delen gelijk); D, F, G en uitslagen volgen |
| 2 | Alleen B-voor +5 in lengte | Vraag: Doorvoeren (Li +5) of Uitzondering op B-voor |
| 3 | B-voor +5, B-achter +3 | Voorstel: Doorvoeren +5; B-achter als Uitzondering (−2 t.o.v. nieuw) |
| 4 | Alle bovenranden van B en C +10 | Hi +10; D, E +10 hoog; deksel ongewijzigd |
| 5 | Kraag D en E 1 lager | u = 14; G, H 1 lager (hd = 17, afgeleid) |
| 6 | Alleen kraag D-voor 1 lager | Vraag: Doorvoeren (u = 14) of Uitzondering |
| 7 | Dekselwanden 3 hoger, kraag gelijk | hd +3, status vastgezet; melding: meer ruimte boven kraag, geen fout |
| 8 | Dekselwanden 2 lager | hd vastgezet; waarschuwing: hd < u + 1 + t, deksel rust op kraag |
| 9 | Plaatdikte A van 2 naar 3 (diktegreep) | Vraag: alleen A (Uitzondering) of t = 3 voor alles; dikte groeit naar buiten, binnenmaat blijft |
| 10 | Wijziging van 0,2 mm | Genegeerd |
| 11 | Kraagplaat E verplaatst, maat gelijk | E wordt vrij onderdeel; waarschuwing: kraag niet gesloten |
| 12 | Nieuw tussenschot toegevoegd en gelijmd | Vrij onderdeel; parameters ongewijzigd |
| 13 | Gebruiker kiest Vorm terugzetten na test 1 | Alles terug naar Li oud; vrije onderdelen blijven bestaan |
| 14 | Uitzondering uit test 2, daarna Li via parameter +10 | Andere delen +10; B-voor houdt eigen maat; icoon blijft |
| 15 | Deksel over bak: dekselwand hoger dan bak | Waarschuwing hd − t > Hi + t; doorvoeren toegestaan |
| 16 | Lade: huls 20 korter dan lade | hl vastgezet; waarschuwing onder 0,8 × ladelengte |
| 17 | Scharnierdoos: deksel +4 in lengte, bak niet | Vraag: Doorvoeren (bak en scharnier mee) of Uitzondering op deksel |
| 18 | Lade: binnenkant huls 1 naar binnen | s − 1; waarschuwing als s < 0,5 (lade klemt) |
| 19 | O1: schot tussen vak 1 en 2 +10 | vak 1 +10, vak 2 −10; beide vastgezet; andere vakken gelijk |
| 20 | O1: Li +20, vak 1 vastgezet | vak 1 gelijk; de andere vakken van die rij verdelen +20 |
| 21 | O1: nieuw schot over een hele rij | vraag Doorvoeren (vakindeling +1 vak) / Uitzondering (vrij onderdeel) |
| 22 | O1: schot 1 hoger dan de wand | hs vastgezet; waarschuwing hs > Hi − p |
| 23 | O2: alleen K3 3 breder | vraag: Doorvoeren (uk +3, K1 mee) of Uitzondering op K3 |
| 24 | O3: dekselwand 1 lager | Hd vastgezet; waarschuwing Hd < romp + 0,5 |
| 25 | O4: naad 10 hoger | K0 +10, K4 −10; naadhoogte vastgezet |
| 26 | O4: ladefront 2 naar voren | r = 2; waarschuwing r < dikte trekker + 1 |
| 27 | O5: middelste legplank 5 omhoog | de lade onder de plank +5, de lade erboven −5; de kasthoogte blijft gelijk |
| 28 | chitsu A: S1 en S2 3 hoger | T +3; S1, S2 +3; vrije lengte lipje +3 |
| 29 | chitsu B: alleen P3 2 breder | vraag: Uitzondering op P3 (regel 3) |
| 30 | O1 vakindeling via paneel na vrij boetseren (test 19) | vastgezette maten uit test 19 staan in het paneel met slotje |

### 8.6 Volgende stappen

1. Testgevallen aanvullen tot elke rij in elke eigenaarstabel minstens één keer getest wordt.
2. Per testgeval vastleggen wat de pop-up precies toont.
3. De tabel overnemen als automatische test in de code, vóór de functie gebouwd wordt.

### 8.7 Vrij boetseren naar handleiding (vanaf 0.6.1, N31, AF1)

Na vrij boetseren blijven de wijzigingen in het log staan tot de gebruiker "Parameters aanpassen" kiest. Het open log telt mee voor alles wat de app toont en exporteert.

| # | Regel |
| --- | --- |
| VB1 | **Eén effectief ontwerp** (N31): `effectiefResultaat(o)` = template(parameters) → uitzonderingen en vrije onderdelen (`pasOnderdelenToe`) → open log (`blokkenMetLog`). 3D, stuklijst, handleiding, papier, grijsbord, vakdiagram en voorblad gebruiken alleen deze functie. |
| VB2 | **Export met open log**: een dialoog vóór de export: "Er zijn wijzigingen uit vrij boetseren die nog niet zijn doorgevoerd." Knoppen: **Doorvoeren en exporteren** (standaard; `pasToe` met de standaardkeuzes) · **Exporteren zoals in 3D** (het log wordt per blok een uitzondering) · **Annuleren**. Nooit stil negeren. |
| VB3 | **Maten uit de blokken.** Een kartondeel met een uitzondering of uit het log krijgt zijn maat uit zijn blok: de twee grootste maten = lengte × breedte, de kleinste = dikte (B3). Test: voor elk blok is `dikte` = kleinste blokmaat. |
| VB4 | **Papier volgt.** Een vlak met ten minste één gewijzigd blok krijgt zijn maat (Lo, Wo, Ho) uit de omhulling van zijn blokken per exemplaar (BZ1). Past de uitslag dan niet bij de regels van het vlaktype (bijv. wanden met een verschillende hoogte): melding "Papier van <vlak> past niet meer: controleer de uitslag" en een uitslag stuk per stuk (BK3) per gewijzigd blok. |
| VB5 | **Schotten en vakken volgen.** Het vakdiagram rekent met de effectieve schotmaten en de effectieve binnenmaat. |
| VB6 | **Bestandstest** `tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder`: met "Doorvoeren" is de romp 11 lager (RA 69 × 35, RZ 32 × 35), SK 9,5 lager, en het voorblad toont dezelfde hoogte als de 3D-weergave (OS1). Met "Zoals in 3D": dezelfde maten als uitzonderingen. In beide gevallen past het papier van de romp bij de nieuwe hoogte. |

## 9. Datamodel

Een ontwerp wordt opgeslagen als één JSON-bestand (`.boxbuilder`, met schemaversie). Alles in mm. Het bestand bevat alleen wat de gebruiker bepaalt; uitslagen, vel-indeling en stappenplan worden altijd opnieuw berekend. Sleutels zijn voluit geschreven (bijv. `breedte`, niet `b`).

### 9.1 Opgeslagen gegevens

| Object | Velden | Toelichting |
| --- | --- | --- |
| Ontwerp | schemaversie (2 vanaf 0.2), naam, template (kraagdoos, o1 … o5, chitsuA/B/C), modus (parametrisch / vrij), taal | Eén per bestand. Schema 1 opent als template "kraagdoos". |
| Segment | id (per template), vakindeling (richting, methode, rijen met aandeel/vastMm en vakken met aandeel/vastMm), schothoogte | H12 |
| Sluiting | aantal (auto of getal), penlengte, lusplaats (bron "nagemeten") | H13 |
| Instellingen | t (standaard bordikte), p (papierdikte, vast 0,2), l, sk, standaard o, f, s, binnenbodem (karton / papier) | Overschrijfbaar per ontwerp |
| Parameter | naam (Li, Wi, Hi, u, hd, s, g, hl), waarde, bron (template / gebruiker / nagemeten), status (afgeleid / vastgezet) | "Nagemeten" = werkelijke maat uit het atelier |
| Onderdeel | id, code (A, B, D…), lengte, breedte, dikte, positie, rotatie, status (uitzondering / vrij / verwijderd) | Alleen opgeslagen bij status uitzondering, vrij of verwijderd (H14, E8). Gekoppelde delen berekent de app. |
| Vlak | onderdeel-id, zijde (boven, onder, voor, achter, links, rechts), eigenaar-parameter, zichtbaarheid (buiten / binnen / verborgen) | 6 per onderdeel; eigenaar volgt uit de eigenaarstabel (hoofdstuk 8) |
| Lijmnaad | rand van onderdeel X, vlak van onderdeel Y, bevestigd (ja/nee) | Alleen rand-op-vlak |
| Groep | id, onderdelen, lijmnaden | Ontstaat na lijmen; beweegt en schaalt als geheel |
| Papiersoort | id, naam, kleur in app, vellen (lijst, mag leeg zijn), soort (papier / linnen) | Kleur alleen voor weergave. Soort ontbreekt = papier (H16.3). Linnen: dikte l, vel = baan. |
| Vel | breedte, hoogte, aantal, looprichting (optioneel) | Beschikbaar papier van de gebruiker |
| Bekledingslaag | papiersoort-id (of leeg: niet bekleden), vlakken, methode (automatisch / kruis / band / strook / stuk), o, f | Vanaf 0.3: één laag per bekledingsvlak (H15); `vlakken` is een vlak-id. Oude ids en "buitenkant" / "binnenkant" blijven aliassen (H16.3). |
| Linnen | onderdelen of hoeken, breedte | Standaard 15. Vanaf 0.3 is linnen voor de kast een papiersoort met soort linnen (F3). |
| Nagemeten | binnenmaat bak (lengte, breedte: Lb, Wb bij de bovenrand), buitenmaat kraag (lengte, breedte) | Elk veld optioneel; leeg = berekende maat. Een lagere kraag is parameter u met bron "nagemeten" (H8.2: u → hd). |
| Wijzigingslog | onderdeel, vlak, as, verschuiving, tijdstip | Alleen tijdens vrij boetseren. Wordt mee opgeslagen. Gewist na "Parameters aanpassen" of "Vorm terugzetten". |

### 9.2 Berekende gegevens (niet opgeslagen)

| Object | Inhoud |
| --- | --- |
| Onderdeel (gekoppeld) | Maten en positie uit de parameters |
| Uitslagdeel | Contour (snijlijnen), vouwlijnen, flappen, inkepingen, "na drogen snijden"-randen, label (P1, S1…) |
| Vel-indeling | Per vel: geplaatste uitslagdelen met x/y vanaf linker- en bovenrand, gedeelde sneden, resterende speling |
| Status per papiersoort | Past / krap / past niet, met reden en alternatief |
| Stuklijst | Effectieve stuklijst (H14): karton per onderdeel na uitzonderingen en vrije delen, papier per soort (linnen is een soort) |
| Bekledingsvlakken | Per template de vlakken met type, maat, randen en 3D-blokzijden (H15) |
| Stappenplan | Geordende stappen met 3D-paneel, uitslagen en aftekentekeningen |

### 9.3 Papiermaat opgeven en ermee rekenen

**In de UI:** elke papiersoort in het papierpaneel heeft direct zichtbaar een regel **Vel: \[breedte\] × \[hoogte\] mm**, met een knop om nog een vel toe te voegen. Leeg laten is toegestaan en wordt getoond als "geen maat".

**Met velmaat:**

1. Voor elke bekledingslaag van die soort volgt de app de keuzelogica van hoofdstuk 2, in beide oriëntaties, op de opgegeven vellen.
2. Daarna worden alle delen van die soort samen op de vellen geplaatst (hoofdstuk 5).
3. Uitkomst per papiersoort bij exporteren en in het papierpaneel:
   - **Past** – met speling in mm.
   - **Krap** – speling onder 2 mm, of o/f verlaagd naar het minimum; de app noemt wat er is aangepast.
   - **Past niet** – met reden ("kruis deksel: 112,5 > 108") en alternatieven: andere methode, andere papiersoort voor een deel, of de kleinste velmaat die wel past.
4. De vel-indeling wordt de aftekentekening in de handleiding.

**Zonder velmaat:**

- De app kiest per laag de simpelste en mooiste vorm: zo weinig mogelijk naden (kruis waar mogelijk), standaard o en f, maten op hele millimeters.
- Elk uitslagdeel krijgt een eigen aftekentekening, gemeten vanaf de linker- en bovenrand van het kleinste rechthoekige vel dat dit deel nodig heeft.
- De stuklijst noemt per papiersoort de minimale velmaat, zodat de gebruiker weet wat te kopen.

### 9.4 Voorbeeld (ingekort)

```json
{
  "schema": 1,
  "naam": "Doosje met kraag",
  "template": "kraagdoos",
  "modus": "parametrisch",
  "taal": "nl",
  "instellingen": { "t": 2, "binnenbodem": "karton" },
  "parameters": {
    "Li": { "waarde": 112, "bron": "gebruiker", "status": "vastgezet" },
    "Wi": { "waarde": 72, "bron": "gebruiker", "status": "vastgezet" },
    "Hi": { "waarde": 66, "bron": "gebruiker", "status": "vastgezet" },
    "u":  { "waarde": 15, "bron": "template", "status": "vastgezet" },
    "s":  { "waarde": 0.5, "bron": "template", "status": "vastgezet" },
    "hd": { "waarde": 18, "bron": "template", "status": "afgeleid" }
  },
  "papiersoorten": [
    { "id": "p1", "naam": "Sierpapier blauw", "kleur": "#7fb3d5",
      "vellen": [ { "breedte": 385, "hoogte": 245, "aantal": 1 } ] },
    { "id": "p2", "naam": "Binnenpapier", "kleur": "#e8dcc8", "vellen": [] }
  ],
  "bekleding": [
    { "papier": "p1", "vlakken": "buitenkant", "methode": "automatisch", "o": 12, "f": 12 },
    { "papier": "p2", "vlakken": "binnenkant", "methode": "automatisch" }
  ]
}
```

## 10. Wijzigingen

**25 nov 2026 – besluiten na het bouwplan** (zie "Boxbuilder – techniek, omvang 0.1 en bouwplan"):

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| A1 | Invoer is Li, Wi, Hi (binnenmaat bak). Formule "Li = inhoud + 2k + 1" vervalt. Nuttige maat is resultaat. | H1 |
| A2 | k = t + 2p (2,4). Nieuw: sk = 0,2, l = 0,3, Lb, Wb. Kraag rekent met binnenmaat na bekleden. | H1, H4 |
| A3 | F = buitenmaat kraag + s + 4p. | H4 |
| A4 | o = lengte aan de binnenzijde. Armhoogte Ho + t + o. Minimum o blijft 8 (aan de binnenzijde). | H1, H2, H3 |
| A5 | Papierhoogte kraag = hoogte kraagplaat + t + 20. | H4 |
| A6 | Binnenbodem: keuze karton (standaard) of papier. Kraaghoogte = Hi + u − db. | H1, H4, H5, H9 |
| A7 | Keuzelogica: kruis met verlaagde o/f gaat vóór band. | H2 |
| A8 | Alles samen past niet: eerst binnenlagen versimpelen, dan grootste winst. | H5 |
| A9 | Afrondregels in 1.1. | H1 |
| A10 | "Meet na" met verwachte maat en formule in de handleiding. | H5, H6 |
| A11 | Looprichting evenwijdig aan de verticale ribben, per deel uitgeschreven. | H5 |
| A12 | o ≤ binnenhoogte deksel − 1. | H3 |
| A13 | "Elke verticale naad één flap"; tussenruimte 2 (krap 1); 4 mm i.p.v. 20 px; print 1:1 vanaf 0.2. | H3, H5, H6 |
| B1 | Bepalende en volgende delen in de eigenaarstabel. | H8 |
| B2 | Status afgeleid / vastgezet per parameter; hd in de parameterlijst. | H8, H9 |
| B3 | Aparte diktegreep; dikte groeit naar buiten. | H7, H8 |
| B4 | Log alleen wissen na "Parameters aanpassen" of "Vorm terugzetten"; log in bestand. | H8, H9 |
| B5 | Onderdelen alleen opslaan bij uitzondering of vrij; sleutels voluit; voorbeeld aangevuld. | H9 |
| B6 | Maatregels per template uit te werken vóór 0.5; waarschuwing deksel over bak gecorrigeerd. | H7, H8 |
| B7 | Strook rondom: lengte 2(Lo + Wo) + 5 overlap + 2 overmaat. In de beelden (H25, plan 0.8.1 P3): de overlap is het smalle stuk aan een eind van de strook; een smal stuk midden in de strook (de zij-omslag van een opening, BK1) is een omslag. De strook begint op de wand naast de overlap; de laatste wand dekt de overlap af. De overmaat (eind van de strook, verborgen onderrand) steekt voorbij de rand van het karton. Een vouwlijn die op het eind van een snede eindigt (opening, BK1), loopt niet door over de strook: de wanden blijven heel. | H2 |
| – | Papierstroken G1, G2 heten nu S1, S2 (niet te verwarren met dekselwand G). | Legenda, H2, H6, H9 |

**25 nov 2026 – na M2:**

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| – | Nieuw object "Nagemeten" in het datamodel: binnenmaat bak en buitenmaat kraag. Lagere kraag = parameter u met bron "nagemeten". | H9.1 |

**25 nov 2026 – binnenbekleding deksel (M5):**

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| – | Omslag in het deksel = de helft van de binnenhoogte: o = (hd − t) / 2. Vervangt A12 (o ≤ binnenhoogte − 1). | H3, H4 |
| – | Binnenbekleding deksel = kruis: plaat + armen (hd − t) / 2 + 2 mm overlap over de omslagrand; lange armen met zijflap. | H4 |

**26 nov 2026 – update 0.1.1: eenvoudige potloodtekening** (zie "Boxbuilder – update 0.1.1 potloodtekening"):

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| R1–R8 | Aftekentekening minimaal: raster per deel, alleen de eerste omslagvouw, lijnen in elkaars verlengde samengevoegd, maten alleen bij snijlijnen ≥ 20 mm, inzetten per type vanaf een rasterpunt, gedeelde snee bij rechte randen, geen afvalvlak en geen rasterlijnen. Vervangt "Per uitslag (aftekentekening)". | H6 |
| – | Rechte randen van twee delen: gedeelde snee zonder tussenruimte (R6). | H5 |

**26 nov 2026 – plan 0.2: templates, vakindeling en sluiting** (zie "Boxbuilder – plan 0.2 templates, vakindeling en sluiting"):

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| C1 | Eén update 0.2 met nieuwe templates en bouwstenen, vakindeling, sluiting, strook rondom, stuk per stuk, print 1:1 en vrij boetseren. | H2, H6, H8, H11–H13 |
| C2 | Methode "kruis" (schotten met halve inkeping) in 0.2; inkeping ts + 0,3. | H7, H11.2, H12 |
| C3 | vmin = 20, verhouding hoogstens 1 : 4; beide instellingen. | H12 |
| C4 | Schotten slepen in het diagram en in 3D. | H12 |
| C5 | Ontwerpen O1–O5 en chitsu A, B, C bevestigd (O4: scharnier K3/K4, naad op de tussenbodem; chitsu B: stofkleppen zonder bord; chitsu C: kopkleppen 0,37 : 0,63). | H11 |
| D1 | Kastplaten K1, K3: de testwaarden gelden letterlijk; per template staat in H11 van welke buitenmaat de plaat uitgaat (O2: beklede bak; O3: karton dekselbak; O4: karton romp, breedte + 2p + 2t). | H11.3 |
| D2 | O3 standaard: Li 210, Wi 144,5, Hk 45, Hb 45,5. O4 standaard (afgeleid uit de testwaarden): Li 170, Wi 130, Hk 45, Hb 80. | H11.6 |
| D3 | Strook rondom: hoogte Ho + t + 2o (H2). De testwaarde wordt 391 × 100 (plan 0.2 noemde 115). | H2 |
| D4 | Chitsu B: stofklep F naar boven op 0,5. Chitsu C: kopklep F1 naar beneden op 0,5, F2 vult aan. O5-lades hebben een frontplaat tf = t. | H11.5, H11.7 |
| – | Bouwplan 0.1 "Na 0.1" vervalt; plan 0.2 is het bouwplan voor 0.2. | – |

**Open punten bij T7 (bevestigd 26 nov 2026):**

| # | Punt | Voorstel (zo gebouwd) |
| --- | --- | --- |
| E1 | Plan 0.2 (H13, toepassing O4) noemt "45 van de zijkanten"; regel S3 geeft 0,22 × 180 = 39,6. | S3 geldt: 39,6. |
| E2 | Testgeval 28 (chitsu A, S1 en S2 3 hoger) noemt "vrije lengte lipje +3"; met de lus in het midden van S1 (H13) wordt dat +1,5. | H13 geldt: +1,5. |
| E3 | Plan 0.2 noemt geen velmaat voor grijsbord bij de aftekening van de kartondelen. | Standaard 1000 × 700 (70 × 100 cm); delen die niet passen gaan naar een volgend vel. |

**26 nov 2026 – plan 0.3: stuklijst, bekleding en papier** (zie "Boxbuilder – plan 0.3 stuklijst, bekleding en papier"):

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| F1 | Eén effectieve stuklijst in de kern. Stuklijst in de app, grijsbordindeling, handleiding, PDF en print 1:1 lezen dezelfde functie. | H14 |
| F2 | Bekledingsvlak is het basisbegrip voor papier. Elke template geeft zijn bekledingsvlakken; elk vlak krijgt één papiersoort en één methode. | H15, H16 |
| F3 | Linnen is een papiersoort met soort "linnen" (dikte l). Binnenscharnieren blijven altijd linnen. | H9, H16 |
| F4 | Toewijzen per vlak in de lijst, met een sjabloon (één klik) en met een penseel in 3D. | H16.4 |
| F5 | Een uitzondering verandert de bekleding niet stil: kruis en band rekenen met de grootste maat van het vlak, met een melding. | H15.6 |
| G1 | Een uitzondering heet in de stuklijst zoals het blok in 3D (B2, H1, P3, V1). ES1 wordt daarom "B2 121 × 68" (plan 0.3 noemde B1; de voorwand heet in 3D B2). | H14 |
| G2 | Open punten van plan 0.3, hoofdstuk 8, zoals voorgesteld: omvattende maat bij kruis en band (F5); één toewijzing voor alle lades van O5; linnen op banen van 1000 × 700. Plan 0.3 (4.2) noemt lade.buiten niet: standaard Sierpapier (bevestigd). | H15, H16 |

**Open punten bij W3–W8 (bevestigd 26 nov 2026):** plan 0.3 liet deze punten open; zo is het gebouwd en zo blijft het.

| # | Punt | Voorstel (zo gebouwd) |
| --- | --- | --- |
| G3 | O3 dekselbak.binnen heeft in H15.3 geen type. | Binnen-kruis zonder arm aan de open kant (H2 punt 5), midden L × W op K3, armen (Hd + t) − o + 2. |
| G4 | Romp buiten (O3, O4) en de opening van het ladevak (BK1). | Type bak-buiten-zonder-bodem (onderkant op K1). De opening loopt tussen de zijwanden (t van elke hoek), vanaf de onderrand; alleen de strook rondom krijgt de opening; kruis en stuk per stuk vallen dan weg. |
| G5 | Binnenscharnieren van linnen (H2.1) horen bij de binnenbekleding, maar zijn altijd linnen. | Ze staan bij kast.buiten (het linnen); een melding als kast.buiten geen linnen is. Maat: (g + 2 × 10) × (plaatlengte − 4) (BB8; tot 0.8: 2 × 15). |
| G6 | O5 korpus.binnen heeft geen type. | Kast-binnen: spiegel (− 2 rondom) voor achterwand, zijwanden, bodem en plafond van elk vak. Korpus.buiten: bak-buiten met de achterwand als bodem, open aan de voorkant. |
| G7 | F5 bij strook rondom en stuk per stuk: "elk wanddeel met zijn eigen maat". | De lengte per wand is exact; de hoogte van de strook volgt de hoogste wand (een strook met trappen is niet gebouwd). |
| G8 | Een vlak met zichtbaar "nooit" (H15.2). | Nu heeft geen vlak "nooit": de onderkant op K1 valt weg via de rand "verborgen" (bak.buiten van O2, romp.buiten). |

**26 nov 2026 – plan 0.4: bakkentoren, nieuwe templates en deellijn** (zie "Boxbuilder – plan 0.4 bakkentoren, nieuwe templates en deellijn"):

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| K1 | D1 en D5 worden één template **bakkentoren**: twee L-helften met één scharnier in een hoek. Elke bak zit vast in de hoek van één helft. Bovenkant: dak (D1) of deksel (D5). | H17 |
| K2 | Aantal lagen n is een invulveld. Schakelaar: totale hoogte vast (standaard) of bakhoogte vast. | H17.2 |
| K3 | 2 ≤ n ≤ 12. Bakhoogte binnen ≥ 20 (vmin); daaronder een waarschuwing. | H17.3 |
| K4 | Scharnierhoek achter (standaard) of voor. | H17.1 |
| K5 | Grondvlak mag rechthoekig zijn (botsingscontrole H17.6). | H17 |
| K6 | Per laag mag de bak een vakindeling krijgen (H12). Elke bak is een segment. | H17.2 |
| K7 | Sluiting D1: pen met lus (kohaze). D5: geen sluiting. | H17.5 |
| K8 | Open diagonale rand van een L-helft: de bekleding slaat om de rand, omslag 10. | H17.7, H19.4 |
| K9 | D2, D3, D4, D5, D6, D7 bevestigd. | H18 |
| K10 | Elke lade heeft altijd een lusje (O3, O4, O5, D2, D6). | H11.5 (LT1–LT5) |
| K11 | De deellijn-editor is een paneel in de template (vooraanzicht of bovenaanzicht, schuif "open – dicht", botsingscontrole). | H19.2 |
| K12 | Alles in één versie 0.4.0. | – |
| K13 | Vervangt F5: een uitzondering in een vlak met kruis of band zet de methode op stuk per stuk, met een melding; terug naar kruis = grootste maat met de oude melding. | H15.6 |
| K14 | Vervangt G2 (lades): standaard één toewijzing "Alle lades"; knop "Per lade". | H16.2, H16.4 |
| K15 | Vervangt G2 (linnen): standaard rol (breedte, standaard 1000; de app geeft de lengte); keuze "vel" blijft. | H16.5 |
| – | Vervalt: de regel "geen schuine hoeken" (plan 0.2, "Niet in 0.2"). Schuine randen alleen via de deellijn (H19). | H19 |

**Verschillen in de testwaarden van plan 0.4 (besloten 26 nov 2026):**

| # | Verschil | Besluit |
| --- | --- | --- |
| L1 | D2: korpus 164 × 127 × 134 volgt uit O5 met Hk 42 (de O5-standaard), niet met Hk 40 (dat geeft 164 × 127 × 128). | Hk 42. Testwaarden korpus 164 × 127 × 134 en buiten 168 × 129 × 138 blijven. |
| L2 | D2: DL-d noemt een grondvlak 168 × 131; de buitenmaat is 168 × 129 (korpus 127 + voorwand van de deur t). | 129: geen mantelwand aan de achterkant. DL-d rekent met 168 × 129. |
| L3 | Bakkentoren BT-a: wanden 122 en 120 per helft en driehoeken 120 × 120 passen niet in een gesloten toren (in de scharnierhoek en de open hoek liggen dan twee wanden over elkaar; de driehoeken van de helften overlappen 2,8). | Stompe hoeken: per helft een lange wand Sx × H en een korte wand (Sy − 2t) × H. De lange wand van A dekt de scharnierhoek, die van B de open hoek. Driehoek binnen de wanden, schuine zijde j/2 terug van de diagonaal. BT-a wordt: wanden 122 × 160 en 118 × 160; driehoek 117 × 117 (omvattend, naar beneden op 0,5). |

**Open punten bij X0 (voorstel, zo gebouwd, te bevestigen):** plan 0.4 laat deze punten open.

| # | Punt | Voorstel (zo gebouwd) |
| --- | --- | --- |
| M1 | K3 noemt "bakhoogte binnen"; BT-d geeft 16. | Binnenhoogte in de waarschuwing = hb − t (karton, zonder papier). BT-d: 18 − 2 = 16. |
| M2 | LT3 noemt de dikte van het lusje niet. | dl = 2l = 0,6 (dubbel linnen); r = 1,6. O3: de dekselbak sluit voor de lade → r = 1,6 (de lade wordt 1,6 korter). O4 houdt r = 4 (knop/ring, dikte 3). O5, D6: geen klep → r = 0. |
| M3 | D3: "kraaghoogte" (98) en de grens 100. | hk = hoogte van de bovenkant van de kraag, gemeten vanaf de onderkant van de doos. Kraagdelen zijn hk − t − p hoog. De maximale kraag (DL3) is het laagste punt van het deksel boven de kraag: b + j/2 aan de hoge kant, naar beneden op 1 mm (100). Dat is veilig: in stappen van 1° (KB2) botst een kraag pas boven ongeveer 101. |
| M3a | D3: hoe wordt de kraag bekleed? "Kraag als schotpapier" zegt niet wat er in de hoeken gebeurt. | (Besluit gebruiker, 2 dec 2026; plan 0.8.1, P3.) Vier vellen op de gebouwde kraag, één per kraagdeel: buiten, over de bovenrand (kt breed), binnen. Het vel is zo lang als het kraagdeel: **geen flappen van 8 en geen vouwlijnen op 8**. Het deel KV loopt door over de kopse kanten van KZ; binnen is zijn vrije lengte 2 × kt minder. De **binnenhelft van het vel van KV is daarom aan elk eind kt korter** (de uitslag is een T). Het vel van KZ is een rechthoek. De kopse kanten van KV blijven kaal. |
| M4 | D3: zijwanden aan de deellijn. | De zijwanden zijn rechthoeken; ze worden horizontaal gedeeld op de hoogte van de deellijn aan de buitenkant (a links, b rechts), elk deel j/2 terug. Voor- en achterwand zijn polygonen. |
| M5 | D4: plaats van de scharnieras en de sluiting "lint". | As op de onderste buitenribbe van de zijwand. Lint 10 breed, lengte 2 × hoogte dicht + breedte dicht + 2 × 150 (strik), onder de middenbak gelijmd. |
| M6 | D6: dikte van het kruisschot en de halve wanden. | Kruisschot onbekleed (ts = t, de vakken zijn niet zichtbaar), 2× S × (H − 2t) met halve inkeping (t + 0,3). Halve wand (S/2 − t/2) × (H − 2t), 4×. Bodem en top S × S. |
| M7 | D7: hoogte van de voorklep en plaats van de uitsparing. | Voorklep hv = 20 (invoer). De halve cirkel ligt in het midden van de binnenrand van elke kap (middelpunt op de rand). |
| M8 | D2: scharnier van de deuren. | Linnen strook per deur (g + 2 × 10, BB8) × (Mh − 4) op de achterste verticale ribbe, zoals G5. |
| M9 | Bakkentoren: scharnierhoek "voor". | Spiegelbeeld van "achter": de scharnier ligt in de voorhoek, de achterhoek gaat open. |
| M10 | D5: het deksel in 3D. | Het deksel gaat bij de schuif "open" recht omhoog (geen scharnier); de helften draaien pas als het deksel van de toren is. |
| M11 | Grijsbordindeling van polygonen (risico in plan 0.4, 6). | Elke polygoon krijgt zijn omvattende rechthoek; gedeelde sneden (R6) alleen langs rechte randen. Twee driehoeken met dezelfde schuine zijde worden (nog) niet samengevoegd. |
| M12 | Bakkentoren: bakken in de bekleding. | Eén vlak bak.buiten (groep Buiten) en één vlak bak.binnen (groep Binnen) voor alle bakken samen, zoals "Alle lades" (G2). Een knop "Per bak" is (nog) niet gebouwd. |

**26 nov 2026 – plan 0.5: handleidingen, penseel, scharnieren, sluitingen en herziene templates** (zie "Boxbuilder – plan 0.5 handleidingen, penseel, scharnieren en templates"):

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| N1 | Alle handleidingen behalve de bakkentoren worden opnieuw gemaakt volgens H20. Norm: "Doosje met kraag.pdf". | H20 |
| N2 | Clamshell wordt twee templates: **O3a clamshell** (klassieke drop-spine) en **O3b clamshell met lade** (de vroegere O3). | H11.3, H11.6 |
| N3 | Kabinet O4: K3 en K4 zijn samen één **L-deksel**. Scharnier op de rug (K2–K3). K0 valt naar voren. | H11.3, H11.6 |
| N4 | Penseel: vast palet van 5 + gum, plus "Papier toevoegen". Hetzelfde in elk ontwerp. | H16.6 |
| N5 | Bronfoto's in `img/` gelden voor chitsu, O3a, O4 en D7. | H11, H18 |
| N6 | Chitsu A, B, C worden één familie **chitsu** met drie presets. | H11.7 |
| N7 | D7 opnieuw gebouwd: vaste bovenplaten, middenklep, kappen schuiven ov = 10 over de klep. | H18.5 |
| N8 | Veelhoekbak: n = 5–12, hoek "strook" standaard. Bovenkant geen, opgezet deksel of kraag + deksel. | H18.6 |
| N9 | Aantal-velden hebben een eigen veldtype zonder "mm". | H22 |
| N10 | Hoekmarge bij een hoek van 45° in linnen op platen: hm = 1,5 × t + 0,5. Geldt voor alle kast- en platenrij-bekleding. | H2.1, H11.7 |

**Verschillen in plan 0.5 (besloten 26 nov 2026, zoals voorgesteld):**

| # | Verschil | Besluit |
| --- | --- | --- |
| Q1 | Plan 0.5, hoofdstuk 7: "O5, lade 2 → 3 vakken, kopieer naar alle lades → 9 korte schotten". Met H11.2 geeft 3 vakken in één rij 2 korte schotten per lade (rijen 1 + 2: 1 doorlopend + 1 kort). 3 lades → 6, nooit 9. | Testwaarde: 3 vakken → **6 korte schotten**. |
| Q2 | Plan 0.5, 2.3: "× 6 bij lade voor/achter". De frontplaat LF van O5 (tf = t, 3×) heeft dezelfde maat 158 × 40 als voor/achter LV (6×). HL3: elk uniek formaat één keer. | Eén tekening **× 9**; in de tabel één regel "lade voor/achter/front 158 × 40". |
| Q3 | Foto's chitsu B en C (gemeten, met correctie voor perspectief): bij B ligt de naad dicht op ongeveer 0,44 : 0,56 (net als C dicht); in b1 en c1 is de E-plaat naast de grootste klep ongeveer 1,3 × zo breed als de andere. Plan 0.5 zegt B 0,5 : 0,5 en "de kleppen vormen één laag" (gelijke E). | B blijft **0,5 : 0,5**, beide E gelijk (N6). Foto wijkt af; na te meten in de atelierproef. |
| Q4 | Plan 0.5, 8.1 (O3a): "buitenbak binnen = binnenbak buiten + 2p + c". De vroegere O3 rekent met de beklede buitenmaat van de romp; plan 0.5 definieert "Buiten" van de binnenbak als kartonmaat. | Zo uitgewerkt: binnenbak buiten = **kartonmaat** (letterlijk plan 0.5). Ruimte in de lengte na bekleden: c − 2p = 0,6, na afronden 0,7. |
| Q5 | Plan 0.5, 8.7: de testwaarden van de wand (49,7) en de kraag (114,6; 47,5; 72,6; 119,4) zijn exacte maten op 0,1, niet op 0,5 (H1.1). | De testwaarden gelden voor de exacte maat. De stuklijst rondt af volgens H1.1 (wand 49,5; kraag ín: 47; kraaghoogte 72,5). |

**Voorstellen tijdens de uitvoering van plan 0.5 (nog te bevestigen):**

| # | Verschil of ontbrekende regel | Voorstel (zo gebouwd) |
| --- | --- | --- |
| Q6 | Plan 0.5, 8.6 (D7): "Lintje (trekker) aan de voorrand" zonder maat. | Trekker van lint **10 breed, 40 lang** (15 verlijmd onder de voorrand van de klep + 25 vrij, zoals het lusje LT1); in de stuklijst onder "Band en lint". |
| Q7 | Plan 0.5, 8.6 (D7): kap.buiten is "bak-buiten met uitsparing (BK4)"; de kruis- en strookuitslag van een bak kennen geen uitsparing. | kap.buiten **stuk per stuk** (vlaktype polygoon, H19.4): bovenwand met de boog (omslag 10 langs de binnenrand en de boog, inkepingen om de 10°), onderwand, 2 zijwanden en de kopse kant, elk met omslag o; kap.binnen idem met − 2 rondom. |
| Q8 | Plan 0.5, 8.7 (VH7): "Wb = W − 2p". H1 rekent Wb = Wi − 2p − 2l (l = 0,3, linnen in de binnenhoeken); dan zou Wk = 114,0 zijn in plaats van 114,6. De testwaarde 114,6 volgt uit Wb = W − 2p. | Gebouwd zoals plan 0.5 (**Wb = W − 2p**): de veelhoekbak (strook) heeft linnen óver de buitenhoeken, niet in de binnenhoeken. Te bevestigen; bij linnen in de binnenhoeken − 2l. |
| Q9 | Plan 0.5, 8.7 (VH7, VH8) noemt de binnenbodem en de onderkant van de bodem niet. | Binnenbodem karton (A6, db = t + 2p) als n-hoek **W − 1** over de vlakken (H4: Li − 1 × Wi − 1). bak.buiten = strook rondom (omslag o boven en onder, V-inkepingen) + de bodem als losse n-hoek W + 2t met − 2 rondom (zoals de losse bodem bij strook rondom, H2); de dekselplaat met omslag o en inkeping BK4 (VH8). |

**27 nov 2026 – plan 0.6: handleidingen per onderdeel, vouwreeksen, grijsbord A5 en templatekeuze** (zie "Boxbuilder – plan 0.6 handleidingen per onderdeel, vouwreeksen en grijsbord"):

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| N11 | **Vouwreeks**: elke bekleedstap krijgt ten minste 3 inzetten (a, b, c …) uit de echte uitslag. | H23 |
| N12 | **Onderdelen eerst los** (BV1). Elk onderdeel krijgt eigen pagina's. Samenvoegen is een eigen stap. | H20.4, H20.6 |
| N13 | **Bouwvolgorde** per onderdeel: skelet → scharnieren onder papier → buiten bekleden → binnenscharnieren → lusjes, lussen en pennen → binnen bekleden → samenvoegen (BV2–BV5). | H20.6 |
| N14 | **Frontplaat van een lade** (LF) is optioneel, **standaard uit**. Schakelaar "Frontplaat". Besluit D4 (O5: tf = t) vervalt. | H11.5 |
| N15 | **D7: de kopkappen raken elkaar in het midden** als ze dicht zijn. De middenklep blijft. Openen: elke kap schuift ≥ Lm/2 + 5 naar buiten, of gaat eraf. | H18.5 |
| N16 | **Bakkentoren in de algemene generator.** De uitzondering in HL1 vervalt. "Diagonaal open" = basis (= preset D1), "vierkant open" = preset D5. | H20.1 |
| N17 | **Grijsbord** in vellen A5; A4 als een deel niet op A5 past; eigen formaten. | H24 |
| N18 | **Terminologie**: skelet (toestand), romp (behuizing met ladevak), kast (platen op linnen). "Karkas" en "korpus" vervallen. Engels: frame, body, case. | Legenda, H20.8 |
| N19 | **Templatekeuze**: 19 kaarten met vaste namen; animatie één keer bij hover. | H20.7 |
| N20 | **Code op elk vlak**: elk kartondeel toont zijn code klein op zijn grootste zichtbare zijde (AZ6). | H20.5 |
| N21 | **Looprichting** van de standaardvellen A5 en A4: langs de lange zijde. | H24 |
| N22 | **Chitsu met sierpapier buiten**: linnen scharnierstroken over elke spleet, vóór het sierpapier (BV5); daarna het sierpapier. | H11.7 |

**Verschillen en voorstellen bij de uitvoering van plan 0.6 (te bevestigen):**

| # | Verschil of ontbrekende regel | Voorstel (zo gebouwd) |
| --- | --- | --- |
| U1 | Plan 0.6 noemt de vouwreeks "nieuw H22" en het grijsbord "H23"; H22 is sinds 0.5 "Aantal-velden". | Vouwreeks = **H23**, grijsbord in vellen = **H24**. De regelcodes (VR, GB) blijven. |
| U2 | Plan 0.6, 6.12 (D7): "Lm en de vaste bovenplaat blijven", maar Lm = Lo − 2(e − t) + 2·ov gebruikt de kaplengte e, die nu uit Lo volgt (e = 114,9). | De invoer **e (70) blijft** en bepaalt alleen nog Lm en de vaste bovenplaten (Lm 108, plaat 57,5). De kaplengte volgt uit N15: binnen **ek**, buiten **ekb** = ek + t + 2p. ov blijft alleen in de formule van Lm. |
| U3 | Foto `img/box7.jpg` (D7): dicht is de paarse middenband met de klep zichtbaar tussen de kappen. N15 zegt: de kappen raken in het midden. | **N15 geldt** (bevestigd 27 nov). De foto wijkt af. |
| U4 | Plan 0.6, 6.9: verschillen de basis en preset D1 van de bakkentoren? | Nee: D1 heeft geen eigen parameters. "Bakkentoren – diagonaal open" = de basis; de preset D1 blijft voor oude bestanden, zonder eigen kaart. |
| U5 | OD2 ("opening naar boven") en AZ3 ("deksel binnen: omgedraaid") spreken elkaar tegen voor een deksel of klep. | Het eigen assenstelsel van een onderdeel is zijn **gesloten stand**, op de tafel gezet (onderkant op y = 0). Een deksel ligt dus met de plaat boven; bij binnen bekleden draait de tekening hem om (AZ3). |
| U6 | Plan 0.6, hoofdstuk 10 (raster in Edge). | Niet uitgevoerd: door de gebruiker zelf opgelost (27 nov). |
| U7 | BV3 vervangt LT4; LT4 noemt het front, BV3 de voorwand van het skelet. | Zonder frontplaat (N14) is de voorwand het front. Met frontplaat gaat de gleuf door frontplaat en voorwand. |
| U9 | Plan 0.6, 3.4: "veelhoekbak 8-hoek: strook buiten … 5 fases". De strook rondom heeft 5 fases (H23.3, a–e); de losse bodem (Q9) is een tweede deel en krijgt volgens VR4 een eigen fase. | De strook heeft **5 fases**; met de bodem samen **6**. De test controleert de 5 fases van de strook en de 6e fase "deel 2". |
| U10 | Plan 0.6, 6.9 (bakkentoren): "… helften binnen → sluiting of deksel"; BV4 zegt: lus en pen ná buiten, vóór binnen. | **BV4 geldt** (volgordetest BV6): de sluiting komt ná de buitenbekleding van de helften en vóór hun binnenbekleding. |
| U8 | Kast van platen op linnen (O2, O3a, O3, O4): de stand "open" van de 3D-weergave ligt niet plat (K3 op 105°). | Het eigen assenstelsel van een kast is **plat op het linnen** (alle platen uitgeklapt om hun linnen scharnier, H20.4). De samenvoegstap toont de kast in de gesloten stand van het geheel. |

**27 nov 2026 – plan 0.6.1: schotten, binnen en buiten, bouwvolgorde, grijsbord en vrij boetseren** (zie "Boxbuilder – plan 0.6.1 schotten, binnen en buiten, bouwvolgorde en grijsbord"):

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| N23 | **Schotten per segment.** Elk segment met schotten is een eigen onderdeel `schotten.<segment>`; het hoort bij zijn eigen bak (romp, dekselbak, lade, laag). | H12.9 |
| N24 | **Schotten vóór samenvoegen.** Schotten komen in de bak direct na "binnen bekleden" van die bak, vóór de bak op de kast komt en vóór de lade in de romp schuift. **Uitzondering (N49):** een linnen scharnier dat onder het papier ligt, komt vóór de schotten. | H12.9 |
| N25 | **Binnen en buiten per exemplaar.** "Binnen" van een blokzijde wijst naar het midden van zijn eigen exemplaar (één bak, één lade). | H15.7 |
| N26 | **Elke zichtbare zijde heeft een vlak.** Een test bewaakt dit. | H16.6 |
| N27 | **Inzetten los bekleden** (GV): legplanken, schotten en kraag los bekleed en daarna in de al beklede romp of bak gezet; eerst de romp binnen in één stuk. Bevestigd 27 nov voor de ladekast. | H20.9 |
| N28 | **Bakkentoren: helft binnen vóór bakken.** | H20.9 |
| N29 | **Grijsbord: A5 standaard**, A4 alleen als een deel niet op A5 past of als de gebruiker A4 kiest (vervangt GB3). Bevestigd 27 nov. | H24 |
| N30 | **Gedeelde snede tussen rechthoeken**: tussenruimte 0; 2 alleen naast een polygoon. | H24 |
| N31 | **Vrij boetseren: één effectief ontwerp** (template + parameters + uitzonderingen + open log). | H8.7 |
| N32 | **D7 "Hele bovenkant als klep"** (schakelaar, standaard uit). Bevestigd 27 nov. | H18.5 |
| N33 | **Veelhoekbak: kraagpapier in één stuk**; variant B van V5 (papier buiten als scharnier, binnen tot de bodem). Bevestigd 27 nov. | H18.6 |
| N34 | **Linnen blijft linnen.** Een scharnierstrook heeft altijd de rol Linnen, ook onder sierpapier. | H16.6 |
| N35 | **Bakkentoren: schakelaar "Bekleed alle bakken"** (standaard aan); uit: per bak eigen vlakken `bak<i>.buiten`, `bak<i>.binnen`. Bevestigd 27 nov. | H17.7 |

**Correctie van plan 0.6, 6.9 (bakkentoren):** plan 0.6 zette "Bakken verlijmen" vóór "Helft binnen bekleden". Een helft met bakken erin is niet goed meer te bekleden. Vanaf 0.6.1 (N28): helften binnen vóór de bakken.

**Verschillen en voorstellen bij de uitvoering van plan 0.6.1 (te bevestigen):**

| # | Verschil of ontbrekende regel | Voorstel (zo gebouwd) |
| --- | --- | --- |
| AF1 | Plan 0.6.1 noemt "nieuw H8.5" voor vrij boetseren naar handleiding; H8.5 bestaat al (testgevallen). | Het nieuwe hoofdstuk heet **H8.7**. De regelcodes (VB) blijven. |
| AF2 | BZ2 noemt per template welke vlakken het exemplaar vullen; BZ3 vraagt een expliciete bodem in elke bak. | Het exemplaar komt op één plaats uit de onderdelen (`metExemplaren`), voor elk onderdeel met herhaling. Met BZ1 volgt de bodem van een doosvormige bak vanzelf (binnen = naar het midden); expliciet gemaakt bij de bakken van de bakkentoren, waar de fout zat. BZ6 bewaakt alle templates. Daarbij gevonden: het front van een gedraaide lade (D6) had een vaste zijde "voor"; nu volgt het de lade. |
| AF3 | PZ3 zegt "elk zijvlak van een kartonblok"; dan tellen ook de randen van 2 mm van elke plaat, die in het echt onder de omslag van het vlak van die plaat liggen (H3) of een open kartonrand zijn. | Een **plaatrand** (een vierhoek met een zijde ≤ 3,5 mm) telt niet mee in PZ3. De lijst bewust verborgen zijden staat in `kern/verborgen.ts`, met een reden per zijde. |
| AF4 | Plan 0.6.1, SC-a: "clamshell met lade met 2 vakken in de romp en 2 vakken in de dekselbak". De dekselbak van de clamshell met lade heeft geen segment (geen vakken); de export van 27 nov heeft schotten in de romp (SL 209,5 × 44) en in de lade (SL 203,5 × 39,5, SK 68 × 39,5). | SC-a test de romp en de lade: twee onderdelen (`schotten.bakBoven` bij de romp, `schotten.lade1` bij de lade), elk vóór zijn samenvoeging. Vakken in de dekselbak zijn niet gebouwd (niet in het plan). Bij lades (× n) is er één onderdeel `schotten.<segment>` met een exemplaar per lade (SC3: × n), niet één onderdeel per lade. |
| AF5 | GV6 zegt: na een lange droogtijd volgt een stap aan een ander onderdeel; GV8 zegt: opeenvolgende stappen aan hetzelfde onderdeel bij elkaar. | De volgorde blijft die van BV1/GV8 (een onderdeel af, dan het volgende). Na een lange droogtijd (kast bekleden, lijmen op de kast) noemt de stap het volgende onderdeel: "ga intussen verder met …". GV8 geldt niet voor een samenvoeging met een scharnier onder het papier (BV5): die komt bewust vóór de verdere fases. |
| AF6 | Plan 0.6.1, 6.7 (D6): koker skelet zonder kruisschot → koker binnen → kruisschot los → plaatsen → T; "anders T eerst en KS van voren". | Zonder kruisschot en zonder T staan de vier halve wanden alleen met hun onderrand (2 mm) op de bodem: niet stevig. Met T eerst kan het kruisschot met een halve inkeping niet meer geplaatst worden (de twee helften moeten verticaal in elkaar schuiven). De koker blijft één skelet met het kruisschot (zoals 0.6); `koker.binnen` (nieuw, F7b) bekleedt elk vak door zijn opening met één binnen-kruis (achter de helft van het kruisschot, opzij de andere helft en de halve wand, onder A, boven T): 4 stukken. |
| AF7 | Plan 0.6.1, 6.9: de testwaarden (strook ≈ 8 × ak + 15, hoogte 112,5 + 2 + 20 = 134,5, 8 insnijdingen) horen bij variant A; gekozen is variant B (V5). VK1 in de eerste versie van dit hoofdstuk telde de spleet g twee keer. | Variant B, testgeval n = 8, W 100, Hi 100, u 15, t 2 (export van 27 nov): kraagdelen exact 39,18 × 112,6 (stuklijst 39 × 112,5); g = 1,66; strook 8 × (39,18 + 1,66) + 15 = 341,73 lang, 2 × 112,6 + 2 − 2 = 225,2 hoog; 7 vouwlijnen per hoek + 1 bovenrand; 7 V-inkepingen met de strook g eruit (de naad heeft de overlap); vouwreeks 5 fases. De kraagdikte k = t + 2p telt het papier aan beide kanten al mee (VH7): Wk blijft gelijk. |

**30 nov 2026 – plan 0.8: handleidingen, één handeling per beeld** (zie "Boxbuilder – plan 0.8 handleidingen, één handeling per beeld"):
| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| N36 | **Eén handeling per beeld.** Een stap heeft 1 tot n beelden. Elk beeld toont één handeling, met één zin. | H25 |
| N37 | **Altijd van boven.** De camera kijkt altijd van boven op de tafel. Een tekening van onder bestaat niet meer. Moet de lezer aan de onderkant werken, dan is er een beeld "Draai om". | H25 |
| N38 | **Kleur = materiaal.** Karton is grijs, papier en linnen hebben hun echte paletkleur, in elk beeld en in elke stap na het bekleden. De kleur zegt nooit "nieuw". | H25 |
| N39 | **Contour = actie.** Het actiedeel krijgt een dikke contour in de actiekleur. Pijlen hebben dezelfde kleur. | H25 |
| N40 | **Arcering = lijm.** Een lijmvlak heeft een vaste arcering. Dit geldt voor papier, linnen en karton. | H25 |
| N40a | **Lijm boven vast papier** (plan 0.8.1, P7, blinde lezer). Ligt er vast papier of linnen op het vlak met de lijmstrook (de inslag van de kast), dan staat de arcering ook boven dat papier. |
| N41 | **Doorzicht, niet weglaten.** Een deel dat de handeling verbergt, wordt een geest. Geen enkel deel van het werkstuk verdwijnt. Dit vervangt de doorsnede (AZ2). | H25 |
| N42 | **Handelingsmodel.** Elke samenvoeging, bekleding, scharnier en sluiting heeft een recept in data. De richting van een beweging komt uit het contactvlak en een vrije baan, niet uit middelpunten. | H25 |
| N43 | **Eén schaal per onderdeel.** Alle beelden van één onderdeel hebben dezelfde schaal en dezelfde camera. Een klein detail krijgt een loep. | H25 |
| N44 | **Nieuwe opmaak.** A4 liggend, kolom "Nodig" links, een raster van grote beelden rechts, ten minste 9 pt tekst. Een stap mag over meer pagina's lopen. | H25 |
| N45 | **Beeldcontrole is een harde test.** De export stopt bij een fout van de beeldcontrole (hoofdstuk 12). | H25 |
| N46 | **Legenda vooraan.** Na het voorblad komt een pagina met alle kleuren, lijnen en symbolen. | H25 |
| N47 | **Eén tekenweg.** Alle templates (ook de kraagdoos van 0.1) gebruiken het nieuwe beeldmodel. De oude weg (`isometrie.ts` `tafereel()`, `stapPagina()`, `hoekuitsnede()`) verdwijnt. | H25 |
| N48 | **Plan 0.8.1: de beeldcontrole draait op de matrix** (besluit gebruiker, 2 dec 2026: de voorstellen V1–V12 van `docs/0.8.1/analyse/rapport.md` zijn akkoord). Nieuwe controles BC2b, BC3x, BC17, BC18, BC20–BC23, BC27 en BC29 (25.10). Voor de middenklep van D7 geldt het besluit van 1 dec 2026 (`docs/Boxbuilder – analyse 0.8.0 middenklep en ronde uitsparing (D7).md`), niet voorstel V1; V1 geldt voor de vaste bovenplaten. | H25 |
| N49 | **Scharnier onder het papier vóór de inzetten** (besluit gebruiker, 2 dec 2026, vraag V16; bevestigt V4). Bij D2, D3 en D4 komen de stroken van linnen op het kale karton, als de skeletten klaar zijn (BB15, BB16, BB8), vóór het buiten bekleden van beide delen. Volgorde: skeletten → stroken → buiten bekleden → binnen bekleden → schotten, kraag of legplanken in de bak. Zo'n scharnier valt buiten N24, SC3, GV4 en 6.6 ("de kraag vóór de klep"): het deel aan het scharnier klapt weg. In de stap van de inzet staat de klep, deur of schaal open; hangt hij dan nog boven de bak, dan begint de inzet boven de bak en onder de klep (HM2: de baan van daar is vrij). | H20, H25.5 |
| N50 | **D7: klep en bovenplaten zijn eigen onderdelen** (besluit gebruiker, 1 en 2 dec 2026; `docs/Boxbuilder – analyse 0.8.0 middenklep en ronde uitsparing (D7).md`; vragen V1, V13, V14, V15). **Klep MK:** geen deel van het skelet; hij wordt niet op de wanden gelijmd. Hij hangt aan de achterwand B1 met twee stroken linnen (BB8). Volgorde: skelet doos (A, B, C) → buitenstrook → buiten bekleden → binnenstrook (SN6) → binnen bekleden doos → binnen bekleden klep. **Buitenbekleding:** één vel voor doos en klep; het paneel van de klep zit aan de arm van de achterwand. Het vel wordt geplakt met de klep in het verlengde van B1 en in de naad gewreven; geen extra maat over de naad (V13). De klep heeft een omslag langs de drie vrije randen, geen omslag langs de scharnierrand. Bij elke achterhoek een rechte snede op de lijn van de naad, van de rand van het vel tot 1 mm vóór de hoek van het karton; de omslag van de klep stopt op die snede, de omslag van de zijwand loopt door tot de achterhoek (V14). **Klep smaller dan de doos** (besluit gebruiker, 2 dec 2026, vraag V21, optie A): naast de klep krijgt B1 geen omslag over de bovenrand; het vel stopt daar op de bovenrand van B1. De bovenplaat BP (eigen vel, omslag rondom) dekt die rand af. De klep houdt zijn omslag aan de drie vrije randen. Aan elke kant van de klep één rechte snede op de lijn van de naad. **Vaste bovenplaten BP** ("Hele bovenkant als klep" uit): inzetten (GV1, GV2); een eigen vel, los bekleed; op de doos gelijmd als de doos binnen bekleed is (V1, V15). Het ene buitenvel loopt dan alleen over doos en klep. **Stand in de code:** de onderdelen, de twee stroken en de volgorde zijn gebouwd in plan 0.8.1, P1; het ene buitenvel is gebouwd in P2: `doos.buiten` is altijd een kruis (ook als de gebruiker band of stuk per stuk kiest), de arm van de achterwand is Ho hoog en heeft daarboven het paneel van de klep, Lm × (t + Wo), met de omslag aan de drie vrije randen; t is de dikte van de klep om zijn achterrand, geen extra maat over de naad. Het vlak `middenklep.buiten` vervalt. In de beelden staat de klep in deze stap rechtop boven B1 (scharnier 90°); het vel begint op de bodem. **SN5b:** een strook om een rand (haakse platen) wordt in BC15 gemeten tegen de draaias: de naad van de helften ligt ≤ 0,5 + de halve spleet + de dikte van de strook van de as. | H18.5, H25.7 |
| N51 | **O3: de dekselbak komt op K3 vóór hij binnen bekleed wordt** (besluit gebruiker, 2 dec 2026, vraag V17). De dekselbak heeft drie wanden en geen bodem; het midden van zijn binnenkruis ligt op K3 (H2 punt 5, G3). Volgorde: dekselbak skelet → buiten bekleden → kast buiten bekleden → binnenscharnieren → romp op K1 → dekselbak op K3 → dekselbak binnen bekleden (het kruis dekt K3 en de binnenstrook K2–K3). Uitzondering op GV4. | H2, H20 |
| N52 | **Eén werkstuk** (plan 0.8.1, besluit gebruiker 2 dec 2026: V3 en "eerst werkstuk"). In een stap van een onderdeel (bekleden, lusje, sluiting) staat alles wat er al aan vastzit (lijm, inzet of linnen; niet een schuifverbinding) in elk beeld, in de stand van dat onderdeel (HM3). Regels: **a.** een deel aan een scharnier staat open (opzij geklapt); zit het open in de weg van het werk, dan dicht; dezelfde stand in alle beelden van de stap (V3). **b.** Zit het onderdeel op een kast, dan ligt de kast plat open (HM4); een beeld "Draai om" en "Draai terug" vervalt. **c.** Beweegt het hele onderdeel (de bak op het vel), dan beweegt wat vastzit mee. **d.** Het platte vel ligt naast het hele werkstuk. **e.** Bij herhaling (HL8) alleen het exemplaar dat het getekende exemplaar raakt. **f.** Op een platte kast volgt een onderdeel de plaat uit de samenvoeging ("romp op K1": K1; "dekselbak op K3": K3), niet de plaat die het toevallig raakt; een onderdeel in een ander onderdeel (schotten in de romp) volgt dat onderdeel. Losse platen (schotten, legplanken, platen) en een kast tekenen hun eigen stappen zonder de rest. Controles: BC27 en BC30. **Open (V18):** bij een scharnier onder het papier loopt de omslag of het paneel aan de scharnierrand nu door het andere deel; de uitslagen zijn gemaakt voor een los onderdeel. | H25.4, H25.5 |
| N53 | **Frontplaat van een lade: eigen onderdeel** (plan 0.8.1, C6; volgt uit BK2, U7 en BV3). Volgorde: lade skelet (zonder LF) → lade buiten bekleden → frontplaat bekleden (BK2: omslag 12 rondom) → frontplaat op de lade lijmen → lusje door frontplaat en voorwand (U7) → lade binnen bekleden (BV3: het papier dekt de uiteinden). Na het lijmen hoort de frontplaat bij de lade: de stappen van de lade tekenen hem als eigen deel. In 0.8.0 zat LF in het skelet van de lade, vóór het buitenvel. | H11.5, H20 |
| N54 | **Geen omslag aan de scharnierrand** (besluit gebruiker, 2 dec 2026, vraag V18, optie A). Bij een scharnier onder het papier (N49) stopt het vel op de scharnierrand; het linnen is in de naad te zien. Geldt voor D2, D3, D4 en de bakkentoren (D7: N50). **Gebouwd:** bakkentoren, de strook om de twee wanden van een helft: omslag 10 alleen aan de open rand (K8), 0 aan de scharnierrand; de strook is (Sx + Sy − t + 10) × (H + 2o). D2, het vel van een deur: 0 aan het vrije eind van de zijwand (achter), 10 aan het eind van de voorwand. D3, de zijwand aan de kant van het scharnier: het vel van de bak heeft boven geen omslag, het vel van het deksel onder niet (de andere zijwand houdt beide). D4, de zijwand van een schaal: onder geen omslag (was al zo, H18.3). D2, het buitenvel van de romp: zie N55. | H17.7, H18.1, K8 |
| N55 | **D2: de romp buiten in losse stukken** (besluit gebruiker, 2 dec 2026, vraag V19, optie A). De deuren hangen met hun stroken aan de achterranden van de zijwanden vóór de romp bekleed wordt (N49). Een kruis vanaf de achterwand kan dan niet: de deuren liggen op de armen. `romp.buiten` van D2 is daarom altijd stuk per stuk (H2), ook als de gebruiker kruis, band of strook kiest: boven en onder (wandB, met zijflappen en een flap op de achterwand), de twee zijwanden (wandC), en de achterwand als laatste. Het stuk van een zijwand stopt op de achterrand (N54): hoogte = diepte + o + t, zonder flap op de achterwand. De zijwanden worden geplakt met de deuren open. | H2, H18.1 |
| N56 | **BR1, eerste deel: het vel heeft een doel; de boog valt niet meer uiteen** (plan 0.8.1, fase P2). **a. Doel.** Een polygoondeel van een template noemt de platen waar het vel op komt (`PolyDeel.doel`, blok-ids per exemplaar): D2 (deuren, driehoeken, middendriehoeken), D3 (voorwand, zijwanden, bodem, top), D4 (schalen), D6 (koker), D7 (bovenplaten, klep, kappen), bakkentoren (wanden, driehoeken), veelhoek (binnen). Het recept legt het basispaneel op een zijvlak van die platen en zoekt niet meer met een score tussen alle platen van het onderdeel. Bij herhaling: het exemplaar met de doelplaten. Controle BC19. **b. Inspringende rand.** Een vouwlijn die bij een inkeping van een inspringende rand stopt (de boog van de uitsparing van D7, in stukjes van 10°), loopt niet meer door tot de contour; het eind krijgt een snede naar de punt van de inkeping (BK4). De inkepingen (`sneden`) tellen mee als sneden van het vel. Op een gewone bolle hoek verandert niets. Het vel van de kap van D7 heeft zo 30 panelen in plaats van 218. **c. De echte vorm.** Het basispaneel ligt met zijn echte vorm op de doelplaat: (1) langs de randen van de plaat, ook als de plaat gedraaid op de tafel ligt (de open deur van D2); (2) niet gespiegeld: het deel van de plaat dat niet onder het paneel ligt, telt mee, en een plaat met een inspringende rand (de boog van KU van D7) wordt als zijn echte omtrek gemeten, niet als bolle vorm; (3) is de zijde van het doel niet meer vrij (de scharnierwand van D3 met zijn strook linnen), dan blijft het doel het doel: het vel gaat niet naar een andere vrije zijde. **d. Een vel zonder doel uit de template.** (1) Heet het deel naar een plaat ("SD.1", "KV.2", "S1"), dan is die plaat het doel en komt het vel op die plaat; zijn het exemplaren van één plaat (× 2), dan ligt het vel op één ervan. Dit geldt niet voor het vel van een schot (dat heeft zijn eigen regel, SC4). (2) Heeft het vlak één vel per exemplaar (kruis, strook), dan zijn alle platen van het vlak het doel; dit doel dient alleen voor de controle. (3) Anders (band, stuk per stuk met de namen "wandB1" …): geen doel, de controle oordeelt niet. **Nog niet:** de namen van de andere panelen (`rolVan` raadt nog; het basispaneel: N58); een doel voor band en voor stuk per stuk; de strook om de romp en om de dekselbak van o3 en o3a ligt niet op al zijn wanden; de binnenstrook van een veelhoek (bak en deksel) wordt niet om de wanden gevouwen (BC19: 59 meldingen; fase P3). | H25.6 |
| N57 | **Het werkstuk rust op een vlak** (plan 0.8.1, fase P2; aanvulling op N52). (Besluit gebruiker, 2 dec 2026: voorstel V20 akkoord.) In elk beeld rust het karton dat niet beweegt op een vlak op de tafel, niet op een rand of een punt (controle BC31). Regels: **a. Open tot de tafel.** Een scharnier gaat in de handleiding niet verder open dan de tafel toelaat: het deel dat draait, zakt niet onder het laagste punt van de gesloten doos (de klep van D3: ongeveer 96° in plaats van 120°). Dit geldt bij binnen bekleden, in een samenvoegstap en in het beeld "klaar, open". De 3D-weergave in de app verandert niet. **b. Het draaiende deel bekleden.** Is het onderdeel van de stap het deel dat om het scharnier draait (de klep van D3, een deur van D2) en zit de rest er al aan vast, dan zijn er vier standen: open (tot de tafel), dicht, gemengd, en helemaal open (voorbij de tafel; alleen als open tot de tafel minder ver is). *Gemengd* kiest per beeld, in deze volgorde: dicht (de doos ligt stabiel); dicht, met het onderdeel en zijn papier open om het scharnier (alleen in een vouwbeeld: een omslag gaat naar binnen, de rest blijft liggen); haaks open (90°: de rest staat op een vlak, niet op een rand); open tot de tafel. Per beeld wint de stand met de minste botsingen (BC3), daarna de stand waarin het werkstuk op een vlak rust (BC31). Voor de hele stap wint de stand met de minste botsingen; bij gelijke stand de stand waarin het werkstuk het vaakst op een vlak rust; daarna in de volgorde open, dicht, gemengd, helemaal open. **c.** Wordt een onderdeel opgetild boven een vel getekend ("Zet … op het vel"), dan gaan de vellen die er al op zitten mee omhoog (WS1). **d. Het platte vel ligt op de tafel** (BR4). Een vel dat plat ligt met de lijmkant boven ("Leg vel … plat"), ligt op de hoogte van het laagste karton in het beeld en naast het werkstuk (10 mm ruimte). Het zweeft niet op de hoogte waar het later op het onderdeel komt. Ligt het vel al binnen 6 mm van de tafel (op of onder een plaat), dan blijft het liggen. **Nog niet:** kraagdoos-klein, o3-vrij en veelhoek-n3 (BC31: 5 meldingen over). | H25.4 |
| N58 | **De naam van het basispaneel komt uit de uitslag** (plan 0.8.1, fase P2; oorzaak O3; uitwerking van BR1). Het paneel van een vel dat het eerst op het karton komt, heet in het beeld en in de zin naar het deel van de uitslag: een kruis en een deel "bodem" of "binnenbodem" → *bodem*; een strook, een band, een stuk "wand…" en het vel van een kraag → *wand*; een strook binnenlinnen → *strook* (de zin zegt: op de plaat); elk ander deel (een stuk op één plaat) → *plaat*. Bij stuk per stuk (H2) heet het deel van een wandstuk dat om de hoek op de wand ernaast komt *flap* (zin: "Vouw de flap om de hoek"). In 0.8.0 heette het basispaneel van elk binnenvel en van elk stuk "bodem". **Nog niet:** de namen "lange wand" en "korte wand" bij een veelhoek en bij de kraag (recept per vlaktype, fase P3). | H25.6.2 |

---

**Verschillen en voorstellen bij de uitvoering van plan 0.8 (te bevestigen):**

| # | Verschil of ontbrekende regel | Voorstel (zo gebouwd) |
| --- | --- | --- |
| BB1 | Plan 0.8 noemt als basis `docs/Boxbuilder – analyse 0.7.1 waarom de handleidingen niet werken.md` en de PDF's `boxbuilder.dev/analyse 01 Scharnierdoos Li150.pdf` en `analyse 02 Bakkentoren 3 lagen bak1 sier2.pdf`. Geen van de drie staat in de repository of bij de opdracht. | De oorzaken R1–R23 komen uit de tabel van plan 0.8, H1 (daar staan de plaatsen in de code). De twee fixtures in `tests/fixtures/0.8/` zijn gemaakt uit de namen en de beschrijving in plan 0.8 (o2 met Li = 150, standaard verder; bakkentoren met n = 3, "Bekleed alle bakken" uit, bak 1 binnen Sierpapier 2). Graag de analyse en de PDF's toevoegen; dan vergelijk ik de fixtures met de PDF's. |
| BB2 | BT9 verwijst naar "de lijst in H25.6"; H25.6 heeft geen lijst van valkuilen. | De lijst staat in **H25.11** (start: lijmkant, looprichting, V3). |
| BB3 | **Rode start (W1)**: BC1–BC15 op de handleiding van 0.7.1, 18 kaarten (de kraagdoos van 0.1 heeft geen aanzicht en is niet gemeten, AR4), via een tijdelijke omzetting (`tests/helpers/oud-beeldmodel.ts`). Aantallen (`tests/fixtures/0.8/rood-071.json`): BC1 **23** beelden van onder (analyse: 23, gelijk) · BC4 **11** van 28 samenvoegstappen zonder vrije baan (analyse: 7 van 30) · vouwreeksen met een dubbele zin **21** (analyse: 22) · BC2 178 · BC3 671 (vooral papier in karton bij binnen bekleden; ook platen op elkaar bij chitsu binnen) · BC5 0 · BC6 66 (na STOP 1 per stap geteld: 113) · BC7 22 · BC8 309 · BC9 322 · BC10 162 · BC11 32 · BC12 56 · BC13 108 · BC14 367 · BC15 49. | Verschillen: (1) BC4 telt elke botsing in de baan van begin naar eind, ook een kleine (B1 raakt K1); de analyse telde "tegen de richting in". (2) 28 i.p.v. 30 samenvoegstappen: de analyse telde mogelijk ook de kraagdoos of de fixtures. (3) BC8 op 0.7.1 is een benadering: blokken in de volgorde van `tekenvolgorde()`, papier daarna (de "drager"-regels van `tafereel.ts` zijn niet nagebouwd). (4) BC5 = 0: de oude pijl volgt zijn eigen verschuiving; de fout zit in de richting zelf (BC4). (5) BC2, BC7, BC8 en BC10 zijn na W4 opnieuw geteld met de verfijnde controles (TV2-laaghoogte, BB7, BC10 per beeld). Ik ga door (plan 0.8, H12). |
| BB4 | RC2: "lijm op de rand (arcering op de smalle zijde van de wand die de bodem raakt)". Die zijde ligt onder de zwevende wand en is van boven niet te zien. | De lijm staat als strook op de **plaats** waar de rand komt (het contactvlak van de gastheer, HM1), met een lichte vulling en arcering in de lijmkleur. |
| BB5 | BT1/BT2 hebben één reservekleur. Bij de scharnierdoos ligt Sierpapier 2 (palet, niet gebruikt) dicht bij oranje en Sierpapier 1 dicht bij blauw: geen van beide past. | Alleen het **papier dat het ontwerp gebruikt** telt; daarna een reeks: oranje → blauw → magenta → violet (actie) en groen → paars → petrol → olijf (lijm, ook ver van de actiekleur). |
| BB6 | **Vraag (STOP 1).** SH1 met een strook rondom: het vlakke vel P1 (478 mm) bepaalt de schaal van alle beelden van de bak: 1:10. | Een lange strook wordt **afgebroken** getekend (breuklijn, tot 30 mm na de laatst gevouwen wand); de volle maat staat in "Nodig" ("P1 · 478 × 45"). De bak komt zo op 1:6. Alternatief: het vel-beeld krijgt een eigen schaal. |
| BB7 | **Vraag (STOP 1).** SH3 letterlijk: elke wand van 24 mm hoog is op 1:6 maar 4 mm: elk vouwbeeld kreeg een loep die het beeld bedekte. | Een loep alleen bij een **klein detail**: korte zijde < 8 mm **én** lange zijde < 30 mm op papier, of een hoofdmaat < 8 mm. De loep staat naast de tekening als er plaats is (de tekening schuift opzij); de maten van dat beeld staan dan in de loep. |
| BB8 | **Vraag (STOP 1).** SN2 "15 · j · 15" en SN4 "overlap 3,5 (2 × 33 op K2 26,5)". In het 3D-model ligt elke strookhelft **16,5** mm op zijn plaat en ligt de spleet j = 3 tussen de helften: de overlap op K2 is **6,5**. De waarde 3,5 volgt niet uit de geometrie. | De beelden tonen de geometrie (16,5 · 3 · 16,5; overlap 6,5). Voorstel W8: de strook van 33 = 15 + j + 15 in de template (dan overlap 3,5). Graag een besluit. |
| SH1b | **Bevestigd (30 nov 2026)**: het beeld met het vel plat op de tafel (het eerste beeld van elke bekleedstap, BR4) heeft een eigen, kleinere schaal ("Schaal 1:n" in het beeld zelf, rechtsonder); de andere beelden van de stap delen de grootste schaal die in hun kaders past (SH1a). Geldt voor alle ontwerpen. |
| LY3a | **Raster naar de vorm van de beelden** (STOP 1): per pagina de indeling (1–3 kolommen × 1–3 rijen) waarin het kleinste beeld het grootst getekend kan worden, met kaders van ten minste 70 × 70 mm (LY4); bij gelijke waarde de minste lege kaders. Vervangt de vaste tabel van LY3 (3 brede beelden: 2 × 2 in plaats van 3 smalle naast elkaar). |
| LY3b | **Eén raster per stap** (plan 0.8.1, P5; V8, O11): alle pagina's van een stap hebben hetzelfde raster. De indeling (kolommen × rijen) is die van de volste pagina van de stap; de breedte is die van de eerste pagina (met de kolom "Nodig", als de stap die heeft). Elk kader van de stap is dus even groot. De keuze is die van LY3a, over alle beelden van de stap zonder eigen schaal (SH1b). Een vervolgpagina met minder beelden heeft lege plaatsen. |
| BB9 | 14.1 "o2 st. 3, strook P1, 508 × 45" en 6.3 "o2 st. 11 Klap de kast dicht" horen bij de app-export Li 150 (analyse 01). Bij de standaardmaten (Li 135) is P1 478 × 45 en is "Klap de kast dicht" beeld d van "Bak op de kast" (stap 10). | De testgevallen van 14.1 en 6.3 gebruiken de fixture `scharnierdoos-li150`. |
| BB10 | Strook rondom (H2): de overlap aan het begin van de strook moet onder de laatste wand komen. 14.1 zet "f. overlap op de hoek" ná "c. tot e. rollen". | Gebouwd: de overlap om de hoek **vóór** de laatste wand (die bedekt hem). Volgt dit niet uit H2: graag bevestigen. |
| BB11 | LY: "tekst ten minste 2,8 mm". In de tekening staan codes (2,4 mm), paneelnamen (2,2 mm) en de kubus (1,8 mm). | De regel van 2,8 mm geldt voor de tekst op de pagina (kop, "Nodig", zinnen 3,2 mm, maten 3 mm). Kleinere letters alleen ín de tekening. |
| BB12 | KH3 kiest de camera "met geest"; met geest is bijna elk actiedeel uit elke hoek zichtbaar. | De camera komt uit de zichtbaarheid **zonder** geest (de minste geesten); gelijk (± 2 %): boven-voor-rechts. |
| BB13 | Stand na W4 (`tests/fixtures/0.8/nieuw-08.json`): BC1, BC6, BC7, BC9, BC10, BC13 = 0 en BC8 = 0 (zonder beelden met overlap van karton) voor alle kaarten. Nog open: BC2 7 beelden (chitsu B/C, D3: binnen bekleden), BC3 980 (vooral papier in karton bij binnen bekleden, W7), BC4 3 en 4 harde fouten "geen vrije baan" (bakken verlijmen, middendriehoek D2, veelhoekbak skelet: W5, W6), BC11 43, BC12 8, BC15 44 (chitsu, W8). | Volgens het werkplan: W5–W8. |
| BB14 | **Chitsu dicht (W5, BC3)**: P1 en P3 lagen in de stand dicht zijdelings over de wanden S1, S2 (A, B, C); de kopkleppen F lagen op de hoogte van P1 (B, C). Ook sprak H11.7 zichzelf tegen over chitsu B (kleppen met of zonder bord). | **Opgelost** (besluiten gebruiker, 30 nov 2026): chitsu B heeft kleppen **van bord**; de kopwand E staat **op de bodem** P2 en is inhoud + kopklep hoog: E = Wc × (Tc + t) (was Tc + 2t). Standaard B/C: E 150 × 18, kruis 540 × 505, binnenlinnen E 54 × 148. In 3D: P1 tussen de wanden, P3 over S1, F binnen de kopwanden op de inhoud; geen overlap meer, dicht en open. |
| BB15 | **D4: scharnier tussen twee evenwijdige platen** (W8): de zijwand van de schaal (SZL, SZR) staat tegen de wand van de middenbak (C1, C2). | **Besluit gebruiker (1 dec 2026)**: per schaal twee stroken van linnen, 10 mm op elk vlak, geplaatst als de skeletten van bak en schalen klaar zijn. **Binnen** (2 × 10): de zijkant van de bak met de binnenkant van de schaal; gelegd met de schaal open. **Buiten** (10 + t + 10): de buitenkant van de schaal, onder de dikte door, met de onderkant van de bak; gelegd met de schaal dicht. |
| BB16 | **D2: scharnier van de deur** (W8): de deurwand (DZL, DZR) staat evenwijdig tegen de zijwand van de romp (Z1, Z2); het scharnier staat rechtop op de achterste buitenrand. | **Besluit gebruiker (1 dec 2026)**: zoals D4 (BB15): per deur een binnenstrook (2 × 10, tussen de deurwand en de zijwand; gelegd met de deur open) en een buitenstrook (10 + t + 10, om de achterrand van de deurwand op de achterwand R van de romp; gelegd met de deur dicht, beeld van achter, KH4). |

**30 nov 2026 – oordeel STOP 1 en antwoorden (gebruiker):**

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| BB6 | **Bevestigd**: een lange strook afgebroken met een breuklijn. Elk beeld mag zijn kader meer vullen (SH1a, LY5a). | H25.3 |
| BB7 | **Akkoord**: loep alleen bij een klein detail (SH3a). | H25.3 |
| BB10 | **Bevestigd**: de overlap om de hoek vóór de laatste wand (zo naadloos mogelijk). | H25.6 |
| BB8 | **Een losse scharnierstrook ligt 10 mm op elke plaat**: breedte = spleet + 2 × 10. Geldt voor de losse binnenscharnieren (G5) en alle andere scharnierstroken (buitenstroken onder sierpapier N22, D2, D3, D4, bakkentoren, D7). **Blijft**: het binnenlinnen van de chitsu (CH4, 15 op de buurplaten), de omslag van het linnen in één stuk rond de kast (15) en de hoekversterking van een vaste hoek (N3, 2 × 15). In 3D ligt de strook met zijn midden op het midden van de spleet (de 16,5 per kant was een rekenfout: de spleet werd niet afgetrokken). Constante `STROOK_PER_KANT` in `kern/scharnieren.ts`. | H2.1, G5, N22, M8, H18 |

**Nieuwe regels na STOP 1:**

| # | Regel |
| --- | --- |
| BT6a | **Pijlen**: de lijn eindigt altijd in het midden van de basis van de punt (op de as van de punt). Een rechte pijl is altijd 8 mm op papier (punt 2,5 mm), dikte 0,5 mm; hij begint aan de voorkant van het actiedeel ("begin") of eindigt op het doel ("eind"); één pijl per deel. Een aandrukpijl is 12 mm: recht in, zigzag, recht uit, met aan beide kanten een punt op de as. Een boog- en draaipijl: de punt volgt de raaklijn aan het eind; een boogpijl is op papier ten minste 8 mm (koorde) en zichtbaar krom (het hoogste punt ten minste ¼ van de koorde ernaast); hij wordt om de punt vergroot als de beweging kleiner is (bijv. een bovenrand die naar binnen vouwt), met een witte rand zoals de rechte pijl. |
| BT8a | **Maten**: de hulplijnen lopen in het vlak van wat gemeten wordt, dus onder de hoek van dat vlak in de tekening. Maten van één handeling staan als één ketting op één lijn, buiten het deel (bijv. aan het eind van een strook). De hoekmarge hm staat op de hoek van de plaat, langs de diagonaal tot de knip. |
| SH1a | **Eén schaal per stap** (was per onderdeel): de grootste ronde schaal (1:1 … 1:50, met 1:3,5 en 1:4,5) waarbij elk beeld van de stap in zijn kader past. Het tekengebied is het kader min 1,5 mm rand en de rij voor letter en symbolen (7 mm); de tafel steekt 6 mm uit. |
| SH3a | **Loep**: op de plaats in het kader waar hij het minst van de tekening bedekt (getest op de getekende vlakken), nooit over het detail zelf; een cirkel op het detail en een lijn ernaartoe. In de loep alleen de maten van het detail. |
| LY5a | **Verdeling**: de beelden van een stap gelijk over de pagina's (7 → 4 + 3), nooit één beeld alleen op een vervolgpagina. |
| 3.3a | **Iconen**: "lijm" is een platte kwast (steel, metalen bus, haren met lijm) met een lijmstreek; "snijden" is het silhouet van een hobbymes (greep met ribbels, klembus, schuin lemmet). |
| BB8a | **Een strook is één vel.** De twee helften van een strook (elk volgt zijn plaat) worden als één vel getekend: geen lijn op de naad, geen zijvlak tussen de helften, één doorlopende contour. Boven de spleet ligt een donkerdere band met dunne streeplijnen op de randen van de platen: het linnen dat in de gleuf zakt en het scharnier vormt. |
| SH1b | **Bevestigd (30 nov 2026)**: het beeld met het vel plat op de tafel (het eerste beeld van elke bekleedstap, BR4) heeft een eigen, kleinere schaal ("Schaal 1:n" in het beeld zelf, rechtsonder); de andere beelden van de stap delen de grootste schaal die in hun kaders past (SH1a). Geldt voor alle ontwerpen. |
| SH1c | **Besluit gebruiker (3 dec 2026)**: een beeld dat met de schaal van de stap (SH1a) minder dan 40 % van de breedte en van de hoogte van zijn tekengebied vult, krijgt een eigen, grotere schaal: de grootste ronde schaal waarbij het in zijn kader past. "Schaal 1:n" staat in het beeld zelf, rechtsonder (zoals SH1b). Voorbeelden: de doos dicht na een beeld met de kast open; de eerste plaat op de tafel. Controle: BC33. |
| BB9 | **De binnenkant van een kast is één vel** (besluit gebruiker, 30 nov 2026). Geldt voor elke kast of platenrij met scharnieren en binnenbekleding: scharnierdoos (o2), kabinet (o4), chitsu A, B en C (met kopkleppen een kruis). Het vel ligt 2 mm van de buitenranden en wordt in elke spleet gedrukt: per spleet t omlaag, g op de bodem, t omhoog (4 vouwlijnen). Keuzes (H2, H9.3): één vel; past dat niet, twee stukken (naad in de middelste spleet); dan een stuk per plaat. **De naad ligt altijd midden op de bodem van een spleet**: daar valt hij het minst op. Niet voor scharnieren tussen twee aparte dozen (bakkentoren, D2, D3, D4, D7: elke kant een eigen binnenruimte), niet voor de schalen van D4 (geen scharnier tussen hun platen) en niet met "dunne platen in linnen". Recept: vel naast de kast · vel op de platen · glad strijken · in de spleten drukken · proefvouw. |
| BB12 | **Eén strook over een plaat tussen twee scharnieren zonder binnenbekleding** (besluit gebruiker, 30 nov 2026). Heeft een middelste plaat van een kast geen binnenbekleding (clamshell o3 en o3a: de rug K2), dan zijn de twee binnenscharnieren één strook linnen: 10 · g · plaat · g · 10 (o3a: 10 + 3 + 27 + 3 + 10 = 53 × 223,5; o3: 123 × 222). Eén stuk op de pagina Linnen, één handeling in de handleiding ("Lijm strook K1–K2–K3 …"), in de tekening één vel. Niet bij platen met binnenbekleding (o2, o4: BB9) en niet naast een vaste hoek (hoekversterking). |
| SH3b | **Loep op een maatketting** (bij BB12): sluit de hoofdmaat aan op andere maten (een ketting), dan staat de loep op het midden van het deel van de ketting dat op papier kleiner is dan 8 mm; de vergroting is de kleinste die 8 mm haalt, maar de ketting past in de loep. Een maat van ten minste 8 mm op papier staat in het beeld zelf (o3: de 97 van K2 in het beeld, 10 · 3 in de loep). |
| HM4a | **Bakken verlijmen per laag** (6.3, W5): bij de bakkentoren en D5 staan de helften open; elke laag is één beeld "Lijm bak n in helft A/B", van onder naar boven. De bak komt van boven of uit de open kant van zijn helft (horizontaal, van de wanden af); blokkeert een pen van de sluiting die baan, dan een horizontale richting zo dicht mogelijk bij de open kant (stappen van 5°). De bakken die nog komen, staan als stapel naast het werkstuk (BC10). Tot slot één beeld "Druk alle bakken aan". |
| BC3a | **Overlap van gedraaide delen** (W5): twee gedraaide platen die tegen elkaar liggen, overlappen niet; een rasterpunt op het gedeelde raakvlak telt niet als overlap (BC3 en de vrije baan, HM2). |
| HM2a | **Losse stukken** (W5): heeft het hele actiedeel geen vrije baan, maar bestaat het uit losse stukken (D2: de middendriehoek onder en boven de romp), dan wordt elk stuk apart geplaatst, van onder naar boven; de stukken die nog komen, wachten naast het werkstuk. |
| HM6a | **Elke lade in haar eigen richting** (W5): elke lade (en de tweede kap van D7) schuift langs haar eigen as vóór haar vak; lades met dezelfde richting in één beeld; daarna één beeld "helemaal in". Een samenvoeging "schuif" zonder lade (een deksel passen) is plaatsen met een vrije baan, zonder lijm: twee beelden (b, c), c zonder aandrukken en drogen (HM7). |
| HM6b | **Schuiven in zin en beeld** (plan 0.8.1, P7, blinde lezer): het beeld met de lade vóór haar vak heeft de zin "Schuif de lade in vak n" (de pijl wijst in het vak; de lezer leest "schuif in", niet "zet voor"). Het beeld "helemaal in" heeft per richting een rechte pijl die op het front van de lade (de kap, het deksel) eindigt, in de richting van het vak. |
| HM6c | **Pijl bij een vel dat op zijn plaats ligt** (plan 0.8.1, P7, blinde lezer ronde 3). Het beeld "Leg vel … op …, op de merktekens, en wrijf het glad" en het beeld "Leg het begin van de strook tegen …" tonen het vel op zijn plaats. Zij krijgen een rechte pijl van buiten, haaks op het vlak, die op het vel eindigt. De pijl komt van de kant waar het vel ligt (niet door het karton) en eindigt halverwege het midden en een rand van het paneel, niet op de code. |
| HM4b | **Dichtklappen met een tussenbeeld** (6.3, W5): heeft de kast een tweede scharnierlaag (de deksel aan de rug), dan eerst "Klap de kast half dicht: de rug rechtop" (de eerste laag dicht, 90°; de deksel in het verlengde van de rug), dan "Klap de kast dicht"; elk met een boogpijl. Een onderdeel op de kast (de romp, de bak) volgt de plaat waar het op staat, ook in de platte stand. |
| BC3b | **Kruis met inkepingen** (W5): twee rechte platen die elkaar loodrecht kruisen, elk aan beide kanten door de andere heen, met een overlap van precies dikte × dikte (kruisschotten van D6 en O1), grijpen in elkaar: BC3 telt dat niet als overlap. |
| RC1a | **Skelet rechtop en in de goede volgorde** (W6): hangt een onderdeel in het model ondersteboven (de grootste liggende plaat boven, geen even grote onder; o3a: de buitenbak), dan wordt het rechtop gebouwd. Eerst de wanden; een liggende plaat op de bodem (binnenbodem) daarna, "plat op" gelijmd. Is het eerste deel een staande plaat (kraag, helft zonder bodem): "Zet … rechtop op de tafel"; een wand die alleen tegen een andere wand komt: "Lijm de zijrand … en zet … tegen …". Een deel dat niets raakt (D2: de tweede plaat van de middendriehoek) is een los deel: het ligt klaar naast het werkstuk; zonder lijm geen winkelhaak. |
| RC1b | **Geen deel wordt klaargelegd** (plan 0.8.1, P6, O16). a. Raakt de volgende groep van RC1 nog niets, dan komt eerst een latere groep die wel iets raakt (een kleine kraag: D1, dan E1 en E2, dan D2). b. Twee schotten die elkaar kruisen met een halve inkeping (H12.6, BC3b) zitten aan elkaar vast: het tweede schot schuift van boven in de inkeping van het eerste, zonder lijm ("Schuif SK1 van boven in de inkeping van SL1."). c. Een deel dat daarna nog niets raakt, is een fout (BC34). Uitzondering: de tweede plaat van de middendriehoek van D2. | H25.5 |
| OM1a | **Draai terug** (W6): na een bekleedstap aan een omgedraaid deel volgt "Draai … terug", tenzij de volgende stap hetzelfde deel omgedraaid wil. |
| BR5a | **Papier op het karton** (W7): de uitslag is afgerond (H1.1) en het papier wordt om de randen van het basispaneel gevouwen; daardoor kan een paneel tot een kartondikte in een wand vallen. In elk beeld schuift zo'n paneel (≤ 2,5 mm diep) met de kleinste verschuiving naar buiten (richtingen: het dichtste zijvlak, de normaal van het vel, de hoofdrichtingen). Dieper blijft een fout (BC3). |
| BR6a | **Binnen bekleden** (W7): het vel hangt voorgevouwen boven de opening (de wanden van het vel 2 mm binnen de wanden van de bak). Een paneel dat nog niet is aangedrukt, staat losjes 2 mm van zijn wand (niet plat onder de wanden door). Aandrukken met een zigzagpijl op het paneel (geen vouwboog). |
| BR6b | **Binnen bekleden zonder opening** (plan 0.8.1, P7, O2): een strook binnenlinnen, een kraag en het binnenvel van een kast hebben geen opening en geen bodem. De zin van het beeld "vel voorgevouwen" is dan "Vouw vel P3 losjes voor en houd het boven zijn plaats.", niet "… laat het in de opening zakken". |
| BR7a | **Geen dubbele zin** (W7): heeft een stap meer vellen, dan noemt elke zin het vel ("(vel P5)"). Komt dezelfde handeling twee keer voor in één vel: de omslag onder ("Vouw de onderrand om") of boven, de wand waaraan hij vastzit, "de flappen van de omslag", of de lange of korte zijden. |
| SU2a | **Sluiting in vijf handelingen** (W8): a. sneden aftekenen en snijden (lijnen op de plaat; maten: afstand van de sneden, lengte van een snede) · b. de band door de sneden (hoogte van de lus) · c. de band binnen vastlijmen · d. het lipje met de pen op de andere plaat (lengte van het lipje) · e. proef in de stand dicht. Zit de lus op een plaat van een ander onderdeel dat al verbonden is (bakkentoren: WB1), dan toont de stap het hele werkstuk. |
| SU3a | **Lusje in drie handelingen** (W8): a. de snede in het front aftekenen en snijden (plaats vanaf de rand) · b. het lusje door de snede · c. binnen vastlijmen. |
| SU2b | **De binnenkant in beeld** (plan 0.8.1, P6, O15): het beeld "binnen vastlijmen" van de sluiting (SU2a c) en van het lusje (SU3a c) toont de uiteinden op de binnenkant van de plaat als actiedeel: bij de lus 15 van elke snede af (S5a); bij het lusje 15 naar boven en 15 naar beneden vanaf de snede (BV3). De lijm staat op de plaat. De camera volgt KH4b. |
| SU2c | **Maat van de lus op de lus** (plan 0.8.1, P7, blinde lezer): in het beeld "band door de sneden" staat de maat van de hoogte van de lus op de lus zoals hij getekend is (vóór de sneden), niet op de eindplaats aan de andere kant van de plaat. De loep toont de lus met de maat. |
| SU2d | **Pijl bij de proef** (plan 0.8.1, P7, blinde lezer): het beeld "Sluit de doos: de lus gaat over de pen" heeft per lus een rechte pijl die op de boog van de lus eindigt, van buiten, loodrecht op de plaat. |
| SU2e | **Band en lipje komen haaks op de plaat** (plan 0.8.1, P7, blinde lezer ronde 3). De band komt haaks op de plaat met de sneden, van de kant waar de lus blijft staan. Het lipje met de pen komt haaks op de plaat waarop het gelijmd wordt, van de kant waar het ligt. De afstand volgt HM5. Dit geldt alleen als die baan vrij is (HM2); anders geldt de vrije baan van HM2. Een band of lipje komt dus niet van ver langs de rand van de plaat. |
| SU2f | **Proef met eigen camera; "meet na" bij de sneden** (plan 0.8.1, P7, blinde lezer ronde 3). De proef "Sluit de doos" staat in de stand dicht, een andere stand dan de beelden a–d. Zij heeft een eigen cameragroep (KH1): de camera waarin de sluiting te zien is; een beeld "van achter" is dan niet nodig. Het beeld "sneden" (SU2a a) heeft het symbool meet na: de plaats van de lus is een "meet na"-maat (S7) en heeft daarom geen maat in het beeld. |
| SU2g | **Herhaal bij de sneden** (plan 0.8.1, P7, blinde lezer ronde 4). De loep in het beeld "sneden" toont de sneden van één lus. Heeft de sluiting meer lussen, dan heeft het beeld het symbool herhaal "× n" (n = aantal lussen). De zin noemt alle sneden. |
| SU3c | **Lengte van de snede van het lusje** (plan 0.8.1, P7, blinde lezer ronde 4). Het beeld "snede in het front" toont de lengte van de snede als maat. Zij is de hoofdmaat: de loep staat op de snede. De plaats vanaf de rand is een gewone maat in het beeld zelf. |
| SU3d | **Lusje haaks op het front** (plan 0.8.1, P7, blinde lezer ronde 4; als SU2e). Het lusje komt haaks op het front, van de kant waar het blijft uitsteken, op de afstand van HM5. Alleen als die baan vrij is (HM2); anders de baan van HM2. |
| SN5a | **BC15** (W8): de strook wordt gecontroleerd in het laatste beeld van de stap waarin hij gelegd wordt (beide helften zijn het actiedeel). Een strook die nooit gelegd wordt (het linnen in één stuk van een chitsu, alleen in 3D), telt niet. |
| BR7b | **Later ligt erover** (besluit gebruiker, 1 dec 2026): wat later wordt gevouwen of aangedrukt, ligt over wat eerder is gedaan; de vellen van een beeld staan in de volgorde van de rondes. Bij binnen bekleden helt een paneel dat nog niet is aangedrukt 70° naar binnen om zijn vouwlijn (een kind volgt zijn ouder), zodat wat ervoor wordt aangedrukt zichtbaar is: de flapjes van de lange wand zijn te zien tot de korte wand erover komt. Geen zigzagpijl op een klein paneel (< 400 mm²): die zou het paneel bedekken. BR5a schuift papier nooit door het karton naar de andere kant. |
| KH4a | **Beeld van achter** (W8): is het doel in een beeld minder dan 60 % zichtbaar, dan eerst de tegenovergestelde camera; haalt die het niet, dan de camera waarin het doel het best te zien is. Gemeten met hetzelfde raster als BC2 (een dunne strook valt anders tussen de punten). |

**1 dec 2026 – oordeel STOP 2 (gebruiker):**

| # | Besluit | Hoofdstuk |
| --- | --- | --- |
| SH3c | **Een kleine loep**: 30 mm op papier (was 45 mm, SH3), zodat hij naast de tekening past en er minder van bedekt. In de loep past een maatketting van 26 mm. | H25.3 |
| SH3d | **De loep staat op een actiedeel** (plan 0.8.1, P5, O10): heeft het beeld twee of meer actiedelen die uit elkaar liggen (de twee uiteinden van de band), en ligt het midden ertussen op geen van de actiedelen, dan staat de loep op het eerste actiedeel. Een loep zonder actiedeel en zonder maat is een fout (BC25). | H25.3 |
| SH3e | **Besluit gebruiker (3 dec 2026; O10, "rand tot rand")**. De vergroting van de loep volgt uit het detail: het kleinste hele getal van 2 tot 20 waarbij de hoofdmaat 8 mm op papier is. Een actiedeel zonder kleine maat: 2 tot 4 (een grotere vergroting toont één kleur). Het hele detail past in de loep (26 mm, SH3c): de maatketting (SH3b) of het actiedeel. Dit vervangt "2:1, 3:1 of 4:1" van SH3. Een actiedeel zonder kleine maat krijgt alleen een loep als het op 2:1 helemaal in de loep past: korte zijde < 8 mm en lange zijde ≤ 13 mm op papier. Dit vervangt "lange zijde < 30 mm" van BB7: een groter deel vult de loep met één kleur. Passen alle actiedelen samen niet, maar zijn ze samen korter dan 30 mm op papier, dan telt het eerste actiedeel alleen (SH3d). BC7 gebruikt dezelfde grens. | H25.3 |
| SH3f | **De loep op een maat die te zien is** (plan 0.8.1, P7, blinde lezer). Ligt de hoofdmaat achter een deel (meer dan 3 mm diepte; een strook linnen of een vel op het vlak van de maat telt niet), dan wordt een andere maat die wel te zien is de hoofdmaat. |
| SH3g | **Aanslagmaat in het beeld waar zij te zien is** (plan 0.8.1, P7, blinde lezer). Hangt het actiedeel boven zijn plaats en ligt elke aanslagmaat van het beeld achter een deel, en volgt het beeld "Druk … aan en laat drogen onder een gewicht" zonder maat, dan staan de maten die in dat volgende beeld te zien zijn, daar en niet in het eerste beeld. De zin van het volgende beeld noemt de maten (TS3): "Druk {actie} aan en meet na: 20 mm. Laat drogen onder een gewicht." Het beeld krijgt het symbool meet na. De zin van het eerste beeld blijft de maat noemen. |
| SH3h | **Loep op aangewezen delen** (plan 0.8.1, P7, blinde lezer ronde 4). Een beeld kan de delen voor de loep zelf aanwijzen. De proef van de sluiting wijst de eerste lus met zijn pen en lipje aan (binnen 20 mm van de lus): de lussen liggen uit elkaar en zijn samen te groot voor een loep. De vergroting is 2 tot 4 (SH3e). |
| KH5a | **Doorsnede bij binnen bekleden** (in plaats van een geest): een staande kartonwand die het doel bedekt, wordt laag afgesneden (1/10 van de hoogte, ten minste 3 mm); de bovenkant van het afgesneden stuk is donker (het snijvlak). Dekt het afgesneden stuk nog meer dan 15 %, of haalt het beeld geen 60 % (BC2), dan is het afgesneden stuk ook doorzichtig. Een beeld van achter (KH4) toont de hele wand met geesten. Elders blijft KH5 (geest). | H25.3 |
| KH4b | **Handeling aan de binnenkant** (plan 0.8.1, P6, O15; tot 0.9.4: tweede KH4a): is het actiedeel in de camera van de groep geen 60 % te zien, dan krijgt dit ene beeld de tegenovergestelde camera, of de camera waarin het actiedeel zonder geest het best te zien is. Er komt geen tweede beeld "van achter" (KH4) bij. | H25.3 |
| TS3a | **Links en rechts bij gelijke codes**: hebben twee stroken hetzelfde codepaar (de deuren van D2: DZ–Z; de schaal van D4: SZ–C), dan krijgen die platen "L" of "R" achter hun code, van voren gezien (de kleinste x is links), in de zin én op de tekening ("Lijm strook DZ L–Z L binnen …"). De legenda noemt L en R. | H25.9 |
| LY8 | **Contactbladen leesbaar**: een contactblad toont de pagina's zo groot dat elk detail te lezen is (6 px per mm, tekst van 2,8 mm ≥ 16 px); per blad hoogstens 6 pagina's, zo veel bladen als nodig. | W10 |
| BR7c | **Flapjes eerst, naadloos** (besluit gebruiker, 1 dec 2026): bij elke bekleding, binnen en buiten, in elk model, worden de kleine flapjes eerst gevouwen en gelijmd; daarna het paneel dat ze bedekt. Regel: elk paneel dat in de eindstand in hetzelfde vlak op een flapje (of een overlap) ligt, wordt later gevouwen dan dat flapje; zijn kinderen gaan mee. Een strook met een overlap begint bij de wand naast de overlap: de overlap gaat eerst om de hoek, de laatste wand dekt hem af (BB10). Controle BC16: in het laatste beeld van een bekleedstap ligt geen paneel onder een flapje. Of de uitslag een flapje helemaal afdekt, bepaalt de uitslag (H3), niet het recept. | H25.6 |
| KH2b | **Een kast is een bak op zijn zij** (besluit gebruiker, 1 dec 2026): wie in of aan een kast werkt (een romp met een open voorkant), kantelt hem eerst zodat de achterwand op de tafel ligt en de opening boven is, zoals een bak met de bodem op de tafel. Dan buiten bekleden (de achterwand midden in het kruis), binnen bekleden en delen erin zetten zoals bij een bak. Daarna weer rechtop. Elk kantelen is een eigen beeld (KH2). Echte mensen doen deze handelingen in een echte ruimte; de beelden volgen die logica. | H25.3 |
| KH2c | **Blijft liggen** (besluit gebruiker, 1 dec 2026): een gekantelde kast blijft op zijn rug als de volgende stap met dat onderdeel hem ook gekanteld wil (o5: buiten → binnen → legplanken); pas daarna "Zet … weer rechtop". De pijl van het kantelen loopt van de bovenrand aan de open kant over de kast naar achter. | H25.3 |
| HM4d | **De lade schuift in een open doos** (plan 0.8.1, P8, visuele controle). Staat een deel aan een scharnier (dekselbak, klep, deur) in de dichte stand vóór het vak van een lade, dan staat het in de stap "Lade passen" open (de open stand van "Klaar: de doos open"). De lade raakt op haar weg geen ander blok. Is de baan in de dichte stand vrij, dan blijft de doos dicht. |
| RC2a | **Een plaat tussen de wanden** (plan 0.8.1, P8). Een liggende plaat die alleen met haar randen tegen staande wanden komt en niet op de bodem ligt (de tussenbodem T van o3 en o4), zakt tussen de wanden. Zin: "Lijm T tussen de wanden, d mm onder de bovenrand." De maat d (bovenrand van de wanden tot de bovenkant van de plaat) staat als hoofdmaat op de buitenhoek vooraan. De plaat begint ten minste 15 mm boven de wanden. |
| HM4e | **Hoogte van een bak in zijn helft** (plan 0.8.1, P8). Rust een bak van de bakkentoren op geen plaat of bak (hij hangt aan de wanden van zijn helft), dan noemt de zin de hoogte van zijn onderkant boven de tafel: "Lijm bak n in helft B, h mm boven de tafel." De maat h staat rechtop onder de hoek van de bak aan de open kant, van de tafel tot de onderkant van de bak. Een bak die ergens op rust, houdt de zin van HM4a. |
| KH2d | **Geen voor of achter langs de hoogte** (plan 0.8.1, P8). Ligt de kast op zijn rug (KH2b), dan is alleen de hoogte boven de onderrand van de wanden een afstand tot de achterrand. De afstand langs de hoogte van de kast (de hoogte van een vak) is geen aanslagmaat "voor" of "achter". |
| TS3b | **Geen naam van een segment in een zin** (plan 0.8.1, P8). De zin "Leg … plat op het vel" noemt één plaat bij haar code (SK), meer platen bij code en volgnummer (SK1 en SK2). Nooit "lade1.SK1". |
| BR7d | **Een flap aan een flap** (plan 0.8.1, P8) noemt het paneel waar de eerste flap aan vastzit; is die zin al gebruikt, dan "Vouw de flappen van de omslag om de hoek". Nooit "de flap van de flap". |
| BR7e | **Een wand ligt in de baan van de strook** (plan 0.8.1, P8). Bij de methode strook is een paneel alleen een wand als het op het vel in de hoogte overlapt met het basispaneel. Een paneel helemaal onder of boven die baan is omslag, ook als het zo hoog is als een wand (o3a klein: "wand 4, 5, 6" bij drie wanden; veelhoek met kraag: "wand 15" bij acht wanden). |
| WS4a | **Klaar zonder dicht** (plan 0.8.1, P8). Een doos zonder deksel, scharnier of lade heeft één eindbeeld met de zin "Klaar: de bak." |
| BR4b | **Eén plaat op het vel** (besluit gebruiker, 1 dec 2026): een vel dat één plaat bekleedt (een wand of driehoek van een helft, een deur, een kap) gaat zoals een mens het doet: buiten ligt het onderdeel met die plaat op het ingelijmde vel ("Zet de helft met WL op het vel"), binnen ligt die plaat boven en komt het vel erop ("Leg vel P13 op WK"). Het onderdeel draait daarvoor (alleen rechte vlakken; een schuine wand, D3, niet); het al geplakte papier draait mee. Elke zijde krijgt één vel. | H25.6 |
| BR4c | **Vouwen zichtbaar** (STOP 2): bij een vouw staat het paneel ook doorzichtig in zijn stand vóór de vouw, zodat de pijl bij iets begint. | H25.2 |
| SN6 | **Binnenstrook zonder 3D-strook** (D7, middenklep): het binnenlinnen van een scharnier wordt gelegd met de klep open, binnen over de naad, 10 mm op elke plaat (BB8), lijmen en aanwrijven. | H25.7 |
| BR4d | **Een vel om twee wanden** (STOP 2, ronde 3; H17.7 "strook om de twee wanden", H18.1 deur): het vel van een helft (bakkentoren) en van een deur (D2) heeft een vouwlijn op de buitenhoek en in de omslag onder en boven een verstekinkeping (H3, buitenhoek bol: punt t voorbij de vouwlijn, 45° naar de rand). Handleiding: het onderdeel ligt met de eerste wand op het ingelijmde vel, dan "Vouw het vel om de hoek omhoog tegen WK", dan de omslagen op de driehoeken ("Vouw de omslagen om op DD"), dan de omslagen om de open randen naar binnen (K8). Een groot paneel van een veelhoekig vel vouwt nooit 180° om een rand. | H17.7, H25.6 |
| BR4e | **Vorm en lijmkant** (STOP 2, ronde 3): een veelhoekig vel ligt met zijn echte vorm op zijn zijde (een driehoek niet op de verkeerde helft van zijn omhullende rechthoek), met de lijmkant naar het karton, en op een zijde van zijn eigen grootte. Elk zijvlak is een eigen doel (niet samen met de randen van de wanden in hetzelfde vlak). | H25.6 |
| HL8a | **Gespiegelde exemplaren** (STOP 2, ronde 3; H18.1 "2×, gespiegeld"): van gelijke polygoondelen is elk tweede het spiegelbeeld (dak en bodem, links en rechts; sierpapier heeft één goede kant). Een vel van het andere exemplaar (de rechterdeur van D2, de rechterschaal van D4) staat in de handleiding op dat exemplaar; BC10 telt een beeld met een volledig ander exemplaar niet als "blokken weg". Een gelijk vel ("× 2") bezet zijn eigen zijde. | H18.1, H25.6 |
| CH4a | **Binnenlinnen op zijn eigen plaat** (STOP 2, open punt): elke strook binnenlinnen (chitsu) ligt in de handleiding over de dunne plaat waar hij naar heet (S1, S2, E), niet op het midden van alle binnenvlakken. | CH4, H25.6 |
| S4a | **Lipje: vrije lengte en lijmvlak** (STOP 2, open punt): het lipje in 3D loopt van de klepkant tot 12 voorbij het midden van de lus (S4), zodat tekening, maat, zin en "Let op" dezelfde vrije lengte noemen. Raakt het lipje de plaat met de pen niet (o4: het steekt voorbij de rand van K4), dan toont het beeld "lipje met pen" het lipje aan de binnenkant van die plaat met een lijmvlak van 25 (S4, BV4); de lijm staat op de plaat. | S4, SU2 |

## 11. Bouwstenen en templates (vanaf 0.2)

Eén rekenkern met bouwstenen. Elke template is een samenstelling van bouwstenen; een regel staat op één plaats. Afronden volgens H1.1: delen ín iets naar beneden op 0,5, delen óm iets naar boven op 0,5. Standaard t = 2, p = 0,2, l = 0,3, sl = 1,0, g = t + 1 = 3, uk = 1,5t = 3, c = 1,0.

### 11.1 Bak

A = Li × Wi; B = (Li + 2t) × (Hi + t), 2×; C = Wi × (Hi + t), 2×. Wanden staan om de bodem (H1). Kartonbuitenmaat Li + 2t × Wi + 2t × Hi + t. Bekleed buiten: Lo = Li + 2t + 2p, Wo = Wi + 2t + 2p, Ho = Hi + t + p. Netto binnenmaat na binnenbekleding: Li − 2p × Wi − 2p.

### 11.2 Schotten

- ts = t + 2p. hs = Hi − p − 1, naar beneden (H7: schot 1 lager dan de wand; het schot staat op de beklede bodem).
- **Doorlopend:** doorlopende schotten over de netto lengte A (Li − 2p), naar beneden, aantal = rijen − 1. Korte schotten per rij: lengte = rijmaat, naar beneden, aantal = vakken in de rij − 1.
- **Kruis** (H12.6): elk schot loopt door over de netto maat. Inkeping breedte ts + 0,3, diepte hs / 2. Schotten in de ene richting ingekeept van boven, in de andere richting van onder.
- Schotpapier = (lengte + 2 × 8) × (2 × hs + t). Flappen van 8 op de wanden. Bij "kruis": papier rond het schot vóór het inkepen; daarna de inkeping door papier en karton snijden.
- Volgorde: bak binnen bekleden → schotten bekleden → doorlopende schotten → korte schotten.
- Melding O2/O3: hs > ruimte onder het deksel → "Schot raakt het deksel."

### 11.3 Kast (O2, O3, O4)

- De rug K2 staat óp K1 en ónder K3. K1 en K3 steken t achter de inhoud uit.
- Platen naar boven op 0,5 (ze liggen óm de inhoud).
- **O2** (zonder klep), L × W = beklede buitenmaat bak: K1 = K3 = (Lo + 2uk) × (Wo + t + uk); K2 = (Lo + 2uk) × Ho.
- **O3**, L × W = kartonbuitenmaat dekselbak: K1 = K3 = (L + 2uk) × (W + t + uk); K2 = (L + 2uk) × (Hd + t).
- **O3a** (vanaf 0.5, N2), L × W = kartonbuitenmaat buitenbak: K1 = K3 = (L + 2uk) × (W + t + uk); K2 = (L + 2uk) × (Ho buitenbak + 0,5), Ho = bekleed buiten (H11.1). Binnenbak op K1, buitenbak op K3, beide met de open kant tegen de rug; uk aan 3 kanten.
- **O4**, L × W = kartonbuitenmaat romp: K1 = K3 = (L + 2uk) × (W + 2p + 2t); K2 = (L + 2uk) × Hr; K0 = (L + 2uk) × (2t + Hk); K4 = (L + 2uk) × (Hr − K0 − 0,5).
- **O4 L-deksel (vanaf 0.5, N3):** K3 en K4 zijn één rigide groep. K4 staat onder de voorrand van K3, verlijmd; binnen een linnen hoekversterking 2 × 15 breed, lengte plaatlengte − 4. Op het buitenlinnen is de afstand K3–K4 gelijk aan t (de rand van K3), niet g. Scharnier deksel: op de rug (K2–K3). Scharnier voorklep: K1–K0. KB: deksel vrij van 0 tot ten minste 180°, K0 van 0 tot 90° (plat op tafel). Sluiting blijft: pen aan K4, lus op K0.
- Spleet tussen platen g = t + 1. Linnen in één stuk, omslag 15 (H2.1).
- **Overslaande platen:** een plaat die later sluit, ligt over de rand van de vorige laag. Elke volgende wand is één t hoger; de buitenste klep is één t breder. De app leidt dit af uit het aantal lagen.

### 11.4 Romp met ladevak (O3, O4)

Hr = t + Hk + t + Hb. A en T (tussenbodem) = Li × Wi. Achterwand (Li + 2t) × Hr. Voorwand boven (Li + 2t) × (Hb + t). Zijwanden Wi × Hr, 2×. Het ladevak is Li × Hk × D met D = Wi + t (van de voorkant van de voorwand tot de achterwand).

### 11.5 Lade (O3, O4, O5)

Vak (karton) B × H × D, bekleed met p.

- Lade buiten (karton) = vak − 2p − sl − 2p, naar beneden (breedte en hoogte).
- Diepte = D − p − 1 − tf − 3p − r, naar beneden. tf = dikte frontplaat (0 als er geen is). **Frontplaat (vanaf 0.6, N14):** schakelaar "Frontplaat" per lade, **standaard uit** (tf = 0, geen LF, geen vlak lade.front met frontplaat). Aan: tf = t (zoals O5 tot 0.5; besluit D4 vervalt). Een bestand van 0.5 met O5 houdt de frontplaat (aan) en toont een melding. r = terugligging (0 als de front gelijk ligt met de voorkant).
- Delen: bodem (L − 2t) × (D − 2t); voor/achter L × H, 2×; zij (D − 2t) × H, 2×; frontplaat L × H (als tf > 0).
- De 1 mm achter vult de gebruiker na passen met een stopstrook ("meet na", A10).
- Trekker (vanaf 0.4, K10): elke lade heeft altijd een lusje (LT1–LT5). Een knop of ring mag erbij. Vanaf 0.8.6 (GP1, besluit V59): een lade in een cel van een modulaire doos heeft één greep uit drie (lusje, halve maan, knop); een halve maan of knop vervangt het lusje.

| # | Regel (lusje, vanaf 0.4) |
| --- | --- |
| LT1 | Elke lade krijgt een lusje in het midden van het front, op 0,5 × fronthoogte. Standaard: linnen of lint, breedte 6, vrije lengte 25. Vanaf 0.8.6: bij een lade met de greep "lusje" (GP1; besluit V59). |
| LT2 | De trekker "knop" of "ring" mag erbij, maar het lusje blijft. Het veld "geen trekker" vervalt. Vanaf 0.8.6 geldt dit niet voor de greep van een lade in een cel: daar vervangen de halve maan en de knop het lusje (GP1; besluit V59). |
| LT3 | Als een deur of klep voor de lade sluit: r = dikte van de trekker + 1. Dikte lusje dl = 2l = 0,6 (M2); met alleen een lusje is r = 1,6. Met een knop of ring geldt de grootste dikte (O4: r = 4). |
| LT4 | Handleiding: vanaf 0.6 vervangen door BV3 (H20.6): gleuf (6 + 1) in de voorwand van het skelet → buiten bekleden, papier bij de gleuf insnijden en naar binnen vouwen → lusje door de gleuf, uiteinden 15 binnen verlijmd → binnen bekleden. |
| LT5 | Het lusje staat in de stuklijst: lint of linnen, breedte 6, lengte = 2 × 25 + 2 × 15 = 80. |

### 11.6 Templates

| Template | Kern van de regel | Testwaarden (standaard) |
| --- | --- | --- |
| O1 vakkenbak | bak + schotten | 225 × 150 × 35 → buiten 229 × 154 × 37; hs = 33,5; lang schot 224,5 × 33,5; kort schot 73,5 × 33,5 (4×) |
| O1 met deksel (vanaf 0.5) | schakelaar "Heeft deksel" (standaard uit): opgezet deksel over de bak. F = karton bak buiten + 2p + s, s = 1,0 totaal, naar boven op 0,5. G = (F-lengte + 2t) × hd, 2×; H = F-breedte × hd, 2×. hd = max(15, 0,35 × Ho), naar boven op 1; vast te zetten. Vlakken deksel.buiten, deksel.binnen | 225 × 150 × 35 → F 230,5 × 155,5; G 234,5 × 15; H 155,5 × 15 |
| O3a clamshell (vanaf 0.5, N2) | inhoud L × W × T; ruimte Li = L + 2, Wi = W + 1, Ti = T + 1. Binnenbak (3 wanden, open aan de rug): bodem Li × Wi; kop/voet Wi × (Ti + t), 2×; voorwand (Li + 2t) × (Ti + t); buiten (karton) (Li + 2t) × (Wi + t) × (Ti + t). Buitenbak binnen = binnenbak buiten (karton, Q4) + 2p + c in lengte en breedte, hoogte = binnenbak hoogte + p + 0,5; naar boven op 0,5. Zelfde opbouw met 3 wanden. Kast H11.3 | 210 × 148 × 20 → binnenbak 216 × 151 × 23 (bodem 212 × 149; kop/voet 149 × 23; voorwand 216 × 23); buitenbak binnen 217,5 × 152,5 × 24, buiten 221,5 × 154,5 × 26 (bodem 217,5 × 152,5; kop/voet 152,5 × 26; voorwand 221,5 × 26); K1 = K3 = 227,5 × 159,5; K2 = 227,5 × 27; doos 227,5 × 159,5 × 31 |
| O2 scharnierdoos | bak op kast | bak 135 × 92,5 × 24; K1 = K3 = 145,5 × 102; K2 = 145,5 × 26,5; doos 145,5 × 102 × 30,5 |
| O3b clamshell met lade (tot 0.4: O3) | romp op K1; dekselbak met 3 wanden (open aan de rugkant) op K3 valt over de romp tot op K1. Dekselbak binnen = romp buiten (bekleed) + 2p + c, naar boven; Hd = Hr + 0,5. G = (L + 2t) × (Hd + t); H = W × (Hd + t), 2× | Li 210, Wi 144,5, Hk 45, Hb 45,5 → dekselbak 216 × 150,5 × 95; G 220 × 97; H 150,5 × 97 (2×); K1 = K3 = 226 × 157,5; K2 = 226 × 97; doos 226 × 157,5 × 101 |
| O4 kabinet | romp + kast: K0 onderklep (scharnier aan K1), K3 + K4 L-deksel (scharnier op de rug, vanaf 0.5; tot 0.4: K4 scharnier aan K3); naad op de tussenbodem; vanaf 0.8.2 keuze "Geen sluitpennen" (H13, SP1) | Li 170, Wi 130, Hk 45, Hb 80 → K1 = K3 = 180 × 138,5; K2 = 180 × 129; K0 = 180 × 49; K4 = 180 × 79,5; lade zonder frontplaat, r = 4 → 168 × 43, bodem 164 × 122; doos 180 × 138,5 × 133 |
| O5 ladekast | zijwanden Z over de volle hoogte; bodem, legplanken en top P tussen de zijwanden; achterwand R achter alles. Z = D × (nHk + (n + 1)t); P = Bi × D, (n + 1)×; R = (Bi + 2t) × Z-hoogte | Bi 160, D 125, n 3, Hk 42 → Z 125 × 134 (2×); P 160 × 125 (4×); R 164 × 134; lade 158 × 40, bodem 154 × 117 (3×) met frontplaat (tf = t); vanaf 0.6 standaard zonder frontplaat (N14): bodem 154 × 119, zij 119 × 40, geen LF; kast 164 × 127 × 134 |

Presets: O1 "pennenbak" (120 × 46 × 72, 1 schot op 78), O2 "speelkaarten" (2 vakken 66 × 92), chitsu "3 × A5 × 5".

**Meldingen:** O5: Hk < 20 → "Lade te laag." O2/O3: hs > ruimte onder het deksel → "Schot raakt het deksel."

### 11.7 Chitsu (platenrij)

Invoer: inhoud W × H × T (of aantal × dikte). Wc = W + 2, Hc = H + 2, Tc = T + 1. Rij P1 – S1 – P2 – S2 – P3, spleet g, linnen in één stuk (H2.1).

| Variant | Regel | Testwaarden (3 × A5 × 5: W 148, H 210, T 15) |
| --- | --- | --- |
| A | Kopse kanten open. P1 = P2 = Wc, S1 = Tc + 2t, S2 = Tc + 3t, P3 = Wc + t; lengte Hc. Dicht: (Wc + 2t) × Hc × S2. Linnen: (som + 4g + 2 × 15) × (lengte + 2 × 15) | 150 × 212 / 20 / 150 / 22 / 152; dicht 154 × 212 × 22; linnen 536 × 242 |
| B (tot 0.4) | A + kopwanden E + stofkleppen F zonder bord (vanaf 0.5: kleppen van bord, zie de presets hieronder; bevestigd 30 nov 2026). Lengte P1, S1, S2, P3 = Hc + 2t. E = Wc × (Tc + t). F = (Wc − 2) × 0,3Hc, naar boven (D4) | lengte 216; E 150 × 18; F 148 × 64; dicht 154 × 216 × 22 |
| C | B met kopkleppen van bord die samen een volle laag vormen. S1 = Tc + 3t, S2 = Tc + 4t, E = Wc × (Tc + t) (BB14: E staat op de bodem), F1 = 0,37Hc naar beneden, F2 = Hc − F1 − 1 (breedte Wc − 2) | S1 22; S2 24; E 150 × 18; F1 78; F2 133; dicht 154 × 216 × 24 |

De tabel hierboven geldt tot 0.4. **Vanaf 0.5 (N6) is chitsu één familie** met de presets A, B en C (standaard handboekbindmethode, bron: foto's `img/chitsua1–4`, `chitsub1–3`, `chitsuc1–3`).

**Opbouw (alle presets):**

| # | Regel |
| --- | --- |
| CH1 | Platen in een rij P1 – S1 – P2 – S2 – P3. S1 en S2 zijn de **dunne platen** (zijwanden). Met kopkleppen ook in de kolom F1 – E – P2 – E – F2. |
| CH2 | **Buitenlinnen in één stuk** (met kopkleppen: kruisvorm in één stuk, H2.1). Spleet g tussen de platen, omslag 15. |
| CH3 | **Hoeken 45°:** elke buitenhoek op 45° geknipt, met hoekmarge hm = 1,5 × t + 0,5 (N10). Binnenhoeken van het kruis: insnijden tot g/2 vóór de hoek van P2. |
| CH4 | **Binnenlinnen** op elke dunne plaat (S1, S2, E): één strook over de plaat en beide spleten, 15 op de buurplaten. Breedte = S + 2g + 2 × 15, lengte = plaatlengte − 2. Dit is de verbinding en het scharnier. |
| CH5 | **Sluiting** (S8): pennen aan P3, lussen op S1. Ná het buitenlinnen, vóór het binnenpapier. |
| CH6 | **Binnenpapier** als één vel over alle platen (met kopkleppen een kruis door P2), óver het binnenlinnen (BB9; tot 0.8: per plaat). Optie "Dunne platen in linnen laten": geen papier op S en E; dan per plaat, plaat − 2 rondom. |
| CH7 | **Lagenregel:** elke laag die later sluit, ligt over de rand van de vorige. Volgorde F → P1 → P3. Elke volgende wand is één t hoger; P3 is één t breder. |

**Presets en formules** (Wc = W + 2, Hc = H + 2, Tc = T + 1):

| Preset | Kopkleppen | Maten |
| --- | --- | --- |
| A | geen | P1 = P2 = Wc, S1 = Tc + 2t, S2 = Tc + 3t, P3 = Wc + t; lengte Hc. Dicht (Wc + 2t) × Hc × S2 |
| B | van bord, F1 : F2 = 0,5 : 0,5 (naad in het midden; Q3) | lengte Hc + 2t; S1 = Tc + 3t, S2 = Tc + 4t; E = Wc × (Tc + t), 2× (BB14: E staat op de bodem P2, hoogte = inhoud + kopklep); F1 = 0,5 Hc naar beneden op 0,5, F2 = Hc − F1 − 1, breedte Wc − 2 |
| C | van bord, F1 : F2 = 0,37 : 0,63 | als B met F1 = 0,37 Hc |

- F1 + F2 + 1 = Hc: de kleppen sluiten tegen elkaar en vormen één laag; beide E zijn gelijk (Q3).
- Buitenlinnen A: (som platen + 4g + 2 × 15) × (lengte + 2 × 15). Kruis: rij als A met lengte Hc + 2t; kolom (Wc + 2 × 15) × (F1 + E + Hc + 2t + E + F2 + 4g + 2 × 15).
- Vrije lengte lipje (S4) = S1 / 2 + t + 12.

**Testwaarden (3 × A5 × 5: W 148, H 210, T 15, g = 3):**

| Preset | Verwacht |
| --- | --- |
| A, t = 2 | platen 150 × 212 / 20 / 150 / 22 / 152; linnen 536 × 242; binnenlinnen S1 = 20 + 6 + 30 = 56 × 210, S2 = 58 × 210; hoekmarge 3,5 |
| A, t = 3 | hoekmarge 5 |
| B, t = 2 | lengte 216; S1 22, S2 24; E 150 × 18 (2×); F1 106, F2 105 (breedte 148); kruis in één stuk 540 × 505; binnenlinnen S1 58 × 214, S2 60 × 214, E 54 × 148 (2×); dicht 154 × 216 × 24 |
| C, t = 2 | als B met F1 78, F2 133 |

**Migratie (plan 0.5, risico's):** een bestand van chitsu B (stofkleppen zonder bord) of C opent als preset B of C van de familie, met de melding "Chitsu {B/C} is herzien in 0.5: controleer de maten."

**Melding:** Tc > 0,4 × Wc → "Inhoud te dik voor een chitsu. Kies O2 of O3."

**Sierpapier buiten (vanaf 0.6, N22):** heeft `kast.buiten` een andere rol dan Linnen, dan komt eerst over elke spleet een **buitenscharnierstrook** van linnen: breedte g + 2 × 10 (g = de spleet; BB8), lengte = plaatlengte (BV5: vóór het sierpapier). Daarna het sierpapier over de platen en de stroken, met dezelfde uitslag als het buitenlinnen (kast-buiten: in één stuk, hoeken 45° met hm, omslag o; chitsu B en C: twee stukken). Keuzevolgorde (H2): één stuk als het op het vel past; anders de stukken van de kast-buiten. De stroken staan in de stuklijst onder linnen (strook per spleet). De stroken krijgen een eigen stap vóór de buitenbekleding (BV2, fase 2), met een tekening per spleet; daarna de bekleedstap met de vouwreeks (H23). Dit geldt ook voor de kast van O2, O3a, O3 en O4 met sierpapier buiten (6.6).

## 12. Vakindeling (vanaf 0.2)

### 12.1 Constructie

Een vakindeling bestaat uit **doorlopende schotten** in één richting en **korte schotten in delen** per rij (methode "doorlopend"). Zo bekleedt de gebruiker elk schot apart, zonder inkeping. Elke indeling is: richting + rijen + vakken per rij. Elke rij mag een ander aantal vakken hebben. Bij een regelmatig raster kan de gebruiker kiezen voor "kruis" (12.6).

### 12.2 Regels voor de varianten (generator)

| # | Regel |
| --- | --- |
| V1 | **Invoer:** aantal vakken n (1–24) en de netto binnenmaat van het segment: Lb × Wb (na binnenbekleding). ts = t + 2p. |
| V2 | **Kandidaten:** richting ∈ {lengte, breedte} × verdeling van n over r rijen (r ≤ 5, hoogstens 8 vakken per rij) × rijmaat ∈ {gelijk, naar aantal vakken (gelijk oppervlak), gulden snede 1,618 : 1 (alleen bij r = 2)} × vakken ∈ {gelijk, één dubbel vak in de langste rij (alleen als die rij ≥ 3 vakken heeft)}. |
| V3 | **Maat:** rijmaat = (B − (r − 1) ts) × aandeel / som. Vakmaat = (A − (k − 1) ts) × aandeel / som. A = lengte van de doorlopende schotten, B = de andere richting. Vastgezette maten (vastMm) eerst; de rest verdeelt naar aandeel. |
| V4 | **Filter:** elke vakzijde ≥ vmin. Verhouding van elk vak ≤ 1 : vmax. |
| V5 | **Dubbelen weg:** twee kandidaten met dezelfde vakken op dezelfde plaats (na draaien) tellen één keer. |
| V6 | **Keuze van hoogstens 8 varianten:** de eerste is de meest regelmatige (kleinste som van gemiddelde \|ln verhouding\| en ln(Amax / Amin)). Elke volgende variant heeft de grootste afstand tot de al gekozen varianten. Kenmerken: aantal rijen, spreiding van oppervlak, gemiddelde verhouding, aantal verschillende vakmaten, richting. |
| V7 | **Deterministisch:** dezelfde invoer geeft dezelfde varianten in dezelfde volgorde. |
| V8 | **Geen variant mogelijk:** melding "Geen indeling met vakken van minstens {vmin} mm. Kies minder vakken." |

### 12.3 Paneel "Vakken"

1. Het paneel verschijnt als de gebruiker een segment kiest (klik in 3D of in de lijst "Onderdelen"). Bij O1 is het segment direct gekozen.
2. Invulveld "Aantal vakken": na 150 ms verschijnen de varianten, zonder knop.
3. Varianten: een raster van diagrammen (2 kolommen) in de echte verhouding, met onderschrift ("rijen 3 + 3"). De huidige indeling is altijd de eerste kaart, "Huidig".
4. Eén klik zet de variant in het ontwerp; 3D, stuklijst en uitslagen veranderen direct.
5. Bewerken: groot diagram met de netto vakmaat (op 0,5); per rij vakken − / + en rijmaat − / + (stap 1 mm, Shift = 5 mm); schot slepen (12.5); knoppen Rij erbij, Rij weg, Draai, Gelijk verdelen, Terug naar varianten; keuze methode (alleen bij een regelmatig raster).
6. Vastzetten: een maat die de gebruiker zelf instelt, krijgt de status "vastgezet" (slotje). Klik op het slotje = weer afgeleid. Wijzigt de doos, dan blijven vastgezette maten staan; de rest verdeelt naar aandeel. Past het niet meer, dan meldt de app welke rij.
7. Een bewerking die V4 breekt, gaat niet door. De melding zegt welk vak te klein is.
8. Aantal opnieuw intypen geeft nieuwe varianten; "Huidig" blijft de eerste kaart.

### 12.4 Segmenten

| Template | Segment | Standaard |
| --- | --- | --- |
| O1 | bak | 3 + 3 |
| O2 | bak | 2 kolommen |
| O3 | bak boven | 1 vak |
| O4 | bak boven | 2 kolommen, 1 : 2 |
| O5 | elke lade (later) | 1 vak |

De schothoogte is een parameter per segment (standaard Hi − p − 1 of Hb − p − 1, H11.2).

### 12.5 Schotten slepen

| # | Regel |
| --- | --- |
| SL1 | Een schot is een greep. De cursor verandert boven een schot. |
| SL2 | Slepen verplaatst alleen dat schot. De twee vakken (of rijen) aan weerszijden veranderen; de andere blijven gelijk. |
| SL3 | Sprong 0,5 mm. Met Alt: sprong 0,1 (intern exact; afronden alleen in de uitvoer, H1.1). |
| SL4 | Tijdens het slepen toont het diagram de twee nieuwe vakmaten. |
| SL5 | Grens: het schot stopt waar een vak vmin of de verhouding 1 : vmax bereikt. |
| SL6 | Na het loslaten krijgen beide vakken (of rijen) de status "vastgezet". |
| SL7 | Dubbelklik op een schot: de twee vakken worden weer gelijk en afgeleid. |
| SL8 | Bij methode "kruis" schuift een doorlopend schot over de hele lengte. De inkepingen schuiven mee. |
| SL9 | In 3D werkt slepen alleen in de bovenaanzicht-stand (camera loodrecht op het segment). |

### 12.6 Methode "kruis"

- Alleen bij een regelmatig raster: alle rijen hebben hetzelfde aantal vakken en de vakgrenzen liggen in elkaars verlengde.
- Inkeping: breedte ts + 0,3, diepte hs / 2 (H7, C2).
- De handleiding toont de inkeping in een inzet (R5).

### 12.7 Uitvoer

Schotten als kartondelen in de stuklijst. Schotpapier in de papierindeling (H5). Een vakdiagram met maten in de handleiding, bij de bouwstap "schotten plaatsen". De volgorde volgt H11.2.

### 12.8 Lades bewerken (vanaf 0.5)

| # | Regel |
| --- | --- |
| LD1 | Templates met lades: O3b, O4, O5, D2, D6 (de bakkentoren heeft dit al per laag). Elke lade is een segment "lade1" … "ladeN" (standaard 1 vak). |
| LD2 | Klik op een lade in 3D of in de lijst = paneel **"Lade"**: hoogte (waar de template dat toelaat, O5: Hk per lade), lusje (plaats, H13 SG), papier (Alle lades / Per lade, K14), vakindeling (paneel "Vakken", H12.3). |
| LD3 | Knop **"Kopieer naar alle lades"**: dezelfde vakindeling in elke lade. |
| LD4 | Netto maat van het segment = lade binnen (karton) − 2p. Schothoogte in een lade = lade binnenhoogte − p − 1 (H11.2), naar beneden op 0,5. |
| LD5 | Test (Q1): O5, lade 2 → 3 vakken, kopieer naar alle lades → 6 korte schotten in de stuklijst. |

### 12.9 Schotten in een bestaande bak (vanaf 0.6.1, N23, N24)

| # | Regel |
| --- | --- |
| SC1 | **Eén onderdeel per segment** (N23). Elk segment met ten minste één schot geeft een onderdeel `schotten.<segment>` (soort "schotten"). Het onderdeel weet zijn **gastheer**: het onderdeel waarin het segment ligt (bak, romp, dekselbak, lade × n, bak × n van de bakkentoren). |
| SC2 | **Gastheer uit de geometrie.** De gastheer is het onderdeel waarvan de binnenruimte het segment bevat. Geen vaste naam per template. Test: elk schot ligt binnen de omhulling van zijn gastheer. |
| SC3 | **Volgorde** (N24, BV2 fase 6b): skelet gastheer → buiten → binnen → **schotten bekleden** → **schotten plaatsen** → daarna pas samenvoegen (op de kast, in de romp, in de toren). Bij herhaling (lades, bakken): schotten × n, direct na "binnen bekleden (× n)". **Uitzondering (N49):** een scharnier onder het papier komt na de skeletten, vóór buiten bekleden. |
| SC4 | **Schotten bekleden**: tekening van één schot per soort (SL, SK), los, plat op de tafel, met "× n". Geen samengesteld kruis. Bij methode "kruis": tweede tekening met de inkeping. |
| SC5 | **Schotten plaatsen**: tekening van de gastheer **alleen**, open, binnen bekleed (AZ2), de schotten in de accentkleur met een pijl van boven. Het vakdiagram van **dit** segment staat ernaast. Kop: "Schotten in de <gastheer> plaatsen". |
| SC6 | **Vouwreeks schotpapier** (H23.3): a. papier plat, schot op de middellijn · b. papier over de bovenrand naar de andere zijde · c. flappen van 8 aan de uiteinden omvouwen: haaks naar buiten, van het schot af; bij het plaatsen komen ze op de wanden (H11.2; uitwerking plan 0.8.1, P3) · d. (methode kruis) inkeping door papier en karton snijden. |
| SC7 | **Geen "schotten"-tekst zonder schotten** (TX2). |
| SC8 | **Lade met schotten**: zelfde regels. Gastheer = de lade (× n). De stap komt vóór "Lade passen". |

Tests: SC-a (clamshell met lade, schotten in romp en dekselbak: twee onderdelen, elk vóór zijn samenvoeging met de kast), SC-b (ladekast met schotten in de lades: stap vóór "Lade passen"), SC-c (bakkentoren met vakken in laag 2: vóór "Bakken verlijmen"), SC-d (OD1 is een harde fout: een blok zonder onderdeel geeft een melding in de app en een rode test).

## 13. Sluiting met pen en lus (vanaf 0.2)

| # | Regel |
| --- | --- |
| S1 | Pen 24–36 (standaard 30, breedte ca. 7, dikte ca. 3). Lipje: linnen band 8 breed. Lus: linnen band 6 breed. |
| S2 | De pen zit aan de klep die als laatste sluit. De lus zit op het vlak waar die klep op valt. De pen ligt evenwijdig aan de rand; de lus staat haaks op de rand. |
| S3 | Rand < 90: 1 sluiting, in het midden (besluit gebruiker, 3 dec 2026: twee pennen van 30 op 30 van elk eind overlappen daar). Rand 90 … 250: 2 sluitingen; > 250: 3. Afstand tot het eind 0,22 × lengte, minstens 30. |
| S4 | Vrije lengte lipje = afstand van de klepkant tot het midden van de lus + 12. Lijmvlak ≥ 25. |
| S5 | Lus: 2 sneden evenwijdig aan de rand, afstand = penbreedte + 3, snedelengte = lusbreedte + 1, hoogte lus = pendikte + 1. |
| S5a | **Uiteinden van de lus** (besluit gebruiker, 3 dec 2026): elk uiteinde van de band ligt 15 plat op de binnenkant van de plaat, van zijn snede af (zoals het lusje, BV3). Een uiteinde stopt bij de rand van de plaat. |
| S6 | Moment: ná de buitenbekleding, vóór de binnenbekleding. |
| S7 | Eerst proefvouwen om de echte inhoud; daarna klepkant en lus markeren. De lusplaats is een "meet na"-maat (A10). |
| S8 | Volgorde: sneden → lus → pen aan lipje → lipje eerst bij de rand lijmen, sluiten, controleren → heel lijmvlak → vulpapier → binnenpapier → open drogen onder gewicht. |
| S9 | Spanning: dicht ligt het lipje vlak. Corrigeer ±1. |
| S10 | Dozen met een romp: de sluiting maken terwijl de kast plat ligt; proefvouw met de romp los erin; de romp pas vastlijmen na het drogen. |

Toepassing: O4: pen aan K4, lus op K0, 12 onder de naad, vrije lengte 24,5. Chitsu: pen aan P3, lus op S1, midden van S1; vrije lengte = S1 / 2 + t + 12 = 24 (A, B) of 25 (C).

In de app is de sluiting een bouwsteen. In de handleiding staat stap S8 na "buitenbekleding" en vóór "binnenbekleding". In de stuklijst staan pen, lipje en lus.

**Pen, lus en lusje in 3D (vanaf 0.5, regel SG):**

| # | Regel |
| --- | --- |
| SG1 | 3D toont elke sluiting: pen (staaf 30 × 7 × 3, kleur been), lipje (band 8, linnen), lus (band 6, boog van pendikte + 1). Dicht: de pen zit in de lus. |
| SG2 | Elk lusje van een lade is zichtbaar (band 6, vrije lengte 25). |
| SG3 | **Verslepen:** hover toont een greep (bolletje). Slepen beweegt de sluiting alleen langs zijn rand (1 as). Stap 1 mm; Alt = 0,1. De camera staat stil tijdens het slepen. |
| SG4 | **Symmetrie** standaard aan: de andere sluitingen spiegelen om het midden van de rand. Shift tijdens slepen = alleen deze sluiting. |
| SG5 | Grenzen: ≥ 30 van het eind (S3); afstand tussen twee sluitingen ≥ 40. Lusje: binnen het front, ≥ 10 van de rand. |
| SG6 | Na loslaten: plaats "vastgezet" (slotje) in het paneel "Sluiting". Dubbelklik op de greep = terug naar automatisch (S3). |
| SG7 | De plaatsen komen uit de kern (`sluiting.posities`, `lusjes`). Stuklijst, vrije lengte lipje (S4), 3D en handleiding (HL7) lezen dezelfde lijst. |

**Geen sluitpennen (vanaf 0.8.2, regel SP; in plan 0.8.2 heette dit GS, maar GS is bezet door de wikkel):**

| # | Regel |
| --- | --- |
| SP1 | Sluiting `aantal` = 0: geen sluitpennen. Geen pen, geen lipje, geen lus. `bouwSluiting` geeft dan geen sluiting; de template zet geen veld `sluiting`. Vanaf 0.8.2, keuze bij O4 (H11.6). De kern maakt het mogelijk voor elke template met een sluiting. |
| SP2 | Zonder sluiting: geen pen, lipje en lus in 3D, stuklijst en handleiding (geen stap "Sluiting maken", geen lege kop). De andere maten (K0, K4, naad, r, linnen) blijven gelijk. |
| SP3 | Paneel "Sluiting": bij een template met `sluitingKeuze` (in 0.8.2 alleen O4) altijd een keuze met twee knoppen: "Pen en lus" en "Geen sluitpennen". Het paneel blijft zichtbaar zonder sluiting. |
| SP4 | "Geen sluitpennen" zet `aantal` = 0 en verwijdert `posities`; plaatsen, symmetrie en "Automatisch" verdwijnen uit het paneel. "Pen en lus" zet `aantal` = "auto". |
| SP5 | Test: O4 met `aantal` 0 → geen sluiting, alle andere maten gelijk, handleiding zonder stap Sluiting; bewaren → openen: `aantal` blijft 0. UI: geen pen en lus in 3D; "Pen en lus" → alles terug. |

## 14. Effectieve stuklijst (vanaf 0.3)

De stuklijst na uitzonderingen en vrije delen uit vrij boetseren (B5). Elke uitvoer leest deze stuklijst (F1): de stuklijst in de app, de grijsbordindeling, de handleiding, de PDF en print 1:1.

| # | Regel |
| --- | --- |
| E1 | **Functie.** `effectieveStuklijst(ontwerp, resultaat)` geeft de stuklijst na uitzonderingen en vrije delen. |
| E2 | **Van blok naar plaat.** Een kartondeel (code, lengte × breedte) hoort bij één of meer 3D-blokken met dezelfde code. De plaatmaten zijn de twee maten van het blok die niet de dikte-as zijn. Dikte-as = de as met maat t (of de maat van de diktegreep). De app koppelt elke as aan "lengte" of "breedte" door de parametrische blokmaat te vergelijken met de plaatmaat (verschil < 0,01). |
| E3 | **Uitzondering splitst de regel.** Een uitzondering op één exemplaar haalt dat exemplaar uit de regel. De nieuwe regel heet zoals het blok in 3D (G1). Voorbeeld: "H 150,5 × 97, 2×" wordt "H 150,5 × 97, 1×" en "H1 150,5 × 100, 1×, eigen maat". |
| E4 | **Weergave.** Een regel met eigen maat krijgt het icoon van de uitzondering (goud, zoals in 3D). Kleine grijze tekst: de parametrische maat ("parameter: 97"). |
| E5 | **Afronden.** Een eigen maat wordt afgerond zoals het deel zelf (H1.1: ín of óm). Intern blijft de maat exact. |
| E6 | **Andere dikte** (diktegreep). De regel toont de dikte. In de grijsbordindeling komt het deel op een eigen vel met die dikte ("grijsbord 3 mm"). |
| E7 | **Vrije delen** komen in een eigen groep "Vrije delen", met de code uit het log (bijv. "V1") en de maat. Ze komen ook in de grijsbordindeling. |
| E8 | **Verwijderd deel** (H8.1): de regel telt één exemplaar minder. Bij aantal 0 staat de regel doorgestreept, met de melding uit H8.3, regel 5. Een verwijderd deel wordt bewaard als onderdeel met status "verwijderd". |
| E9 | **Gevolgen voor de bekleding:** H15.6. |

**Tests:**

| # | Geval | Verwacht |
| --- | --- | --- |
| ES1 | Kraagdoos, testgeval 2 uit H8.5 (B-voor +5, Uitzondering) | B 116 × 68 1×; B2 121 × 68 1× eigen maat (G1) |
| ES2 | O3: H1 3 hoger, Uitzondering | H 150,5 × 97 1×; H1 150,5 × 100 1× eigen maat (parameter 97) |
| ES3 | O1: nieuw los schot, Uitzondering (testgeval 21) | groep "Vrije delen": V1 met de maat uit het log |
| ES4 | O5: diktegreep P3 → 3 | P 160 × 125 3× (t 2); P3 160 × 125 1× (t 3); grijsbordindeling met een vel van 3 mm |
| ES5 | Uitzondering daarna opgeheven | stuklijst gelijk aan de parametrische stuklijst |
| ES6 | Handleiding en grijsbordindeling na ES2 | dezelfde maten als de stuklijst in de app |

## 15. Bekledingsvlakken (vanaf 0.3)

### 15.1 Begrip

Een **bekledingsvlak** is een samenhangend deel van de buiten- of binnenkant dat met één papiersoort bekleed wordt. Het heeft: id (bijv. "deksel.buiten", "bak.binnen", "lade.front"), groep (buiten, binnen, lade, schotten, kast, vrij), type (bepaalt de uitslag, 15.3), maat Lo × Wo × Ho (karton-buitenmaat of binnenmaat, volgens het type), randen (boven: omslag / verborgen; onder: omslag / bodem / verborgen), openingen (wand, z0, z1), zichtbaar (dicht / open / nooit), de 3D-blokzijden die het vlak kleurt, en de bouwstap waarin het bekleed wordt.

Elke template geeft de lijst van zijn bekledingsvlakken. De kraagdoos ook: zijn 5 lagen zijn bekledingsvlakken. Elke zichtbare blokzijde hoort bij precies één vlak.

### 15.2 Vlakken per template

| Template | Bekledingsvlakken (groep) |
| --- | --- |
| kraagdoos | bak.buiten, deksel.buiten (buiten); kraag, bak.binnenbodem, deksel.binnen (binnen) |
| O1 | bak.buiten (buiten); bak.binnen (binnen); schotten |
| O2 | bak.buiten (buiten, onder = verborgen op K1); bak.binnen (binnen); schotten; kast.buiten, kast.binnen (kast) |
| O3 | dekselbak.buiten (buiten); romp.buiten, bak.binnen, dekselbak.binnen (binnen); lade.buiten, lade.binnen, lade.front (lade); schotten; kast.buiten (kast) |
| O4 | romp.buiten (buiten, opening voor de lade); bak.binnen (binnen); lade.buiten, lade.binnen, lade.front (lade); schotten; kast.buiten, kast.binnen (kast) |
| O5 | romp.buiten (buiten); romp.binnen (binnen, optioneel); lade.buiten, lade.binnen, lade.front (lade, één toewijzing voor alle lades, G2) |
| chitsu A, B, C | kast.buiten (kast, standaard linnen); kast.binnen (binnen, per plaat) |
| bakkentoren (D1, D5) | helftA.buiten, helftB.buiten (buiten, omslag 10 om de open diagonale rand, K8); helftA.binnen, helftB.binnen (binnen); bak.buiten (buiten), bak.binnen (binnen): één toewijzing voor alle bakken (M12); deksel.buiten, deksel.binnen (D5); scharnier (kast, linnen) |
| D2 | romp.buiten, romp.binnen, lades (zoals O5); deur.buiten (beide deuren, buiten); deur.binnen (binnen); middendriehoek (buiten); scharnier (kast, linnen) |
| D3 | bak.buiten, deksel.buiten (buiten); bak.binnen, deksel.binnen, kraag (binnen); scharnier (kast, linnen) |
| D4 | middenbak.buiten, schaal.buiten (buiten); middenbak.binnen, schaal.binnen (binnen); scharnier (kast, linnen) |
| D6 | koker.buiten (buiten); lades (lade, K14) |
| D7 | onderbak.buiten, kap.buiten, middenklep.buiten (buiten); onderbak.binnen, kap.binnen, middenklep.binnen (binnen); scharnier (kast, linnen) |
| O1 met deksel (vanaf 0.5) | als O1, plus deksel.buiten (buiten) en deksel.binnen (binnen) |
| O3a (vanaf 0.5) | binnenbak.buiten, buitenbak.buiten (buiten, wand-3); binnenbak.binnen, buitenbak.binnen (binnen); kast.buiten, kast.binnen (kast) |
| chitsu (vanaf 0.5) | kast.buiten (kast, linnen in één stuk); binnenlinnen (kast, linnen, per dunne plaat); kast.binnen (binnen, per plaat; optie dunne platen in linnen) |
| D7 (vanaf 0.5) | doos.buiten (vanaf 0.8.1 één vel voor doos en klep, N50), bovenplaat, kap.buiten (buiten); doos.binnen, middenklep.binnen, kap.binnen (binnen); scharnier (kast, linnen) |
| veelhoekbak (vanaf 0.5) | bak.buiten (strook rondom), bak.bodem (polygoon), bak.binnen; deksel.buiten, deksel.binnen; kraag (bij kraag + deksel) |
| vrije delen | vrij.V1 … (vrij, standaard geen bekleding) |

"Schotten" bestaat alleen als de vakindeling schotten heeft. `zichtbaar = "nooit"` (bijv. de onderkant van een bak op K1) krijgt geen papier, tenzij de gebruiker dat kiest.

### 15.3 Vlaktypen en hun uitslag

| Type | Uitslag | Regel |
| --- | --- | --- |
| bak-buiten | keuzelogica H2: kruis → band + 2 stroken → strook rondom → stuk per stuk | H2, H3 |
| bak-buiten-zonder-bodem | strook rondom (standaard), kruis mag ook | onderrand verborgen: omslag 0, alleen 2 mm overmaat, na drogen gelijk snijden |
| wand-3 (dekselbak O3) | strook om 3 wanden | lengte = 2(Wd + t) + (Ld + 2t) + 2 × 2 overmaat (gelijk snijden aan de rugkant); hoogte = (Hd + t) + o; bovenrand onder K3 zonder omslag. Wd, Ld = binnenmaat dekselbak. In de beelden (H25, plan 0.8.1 P3): de strook begint op een zijwand, loopt om de rugwand naar de andere zijwand en ligt op alle drie; de overmaat steekt aan elk eind 2 mm voorbij de open rand. |
| opening (BK1) | in elke uitslag: een opening in een wand krijgt dezelfde omslag o naar binnen als een bovenrand; hoeken van de opening volgens H3 (inkeping 45°). Onder de zij-omslag van een volle opening vervalt de hoek o × o van de omslag onder; anders blijft daar een vlak dat niet te vouwen is (H3; besluit V56). | BK1 |
| binnen-kruis | bodem + 4 armen, lange armen met zijflap | midden = Li × Wi; armhoogte = Hi − o + 2 (2 mm over de omslag, zoals H4 binnen-deksel). H4 binnen-deksel blijft de regel voor de kraagdoos. **Besluit (2 december 2026):** is de armhoogte lager dan 3 (Hi < o + 1), dan heeft het vel geen armen: een rechthoek Li × Wi op de bodem. De omslag van het buitenvel dekt de hele wand. Geen melding. |
| kast-buiten | kastbekleding (H2.1) | chitsu B/C: twee stukken, overlap 15 op P2 |
| kast-binnen | één vel over alle platen en spleten (BB9); te groot: stukken met de naad in een spleet; binnenscharnier linnen g + 2 × 10 (BB8) | H2.1 |
| schotpapier | (lengte + 2 × 8) × (2 × hs + t) | H11.2 |
| lade-front (BK2) | met frontplaat (tf > 0): frontplaat apart bekleden, omslag 12 rondom, hoek 45°, daarna op de lade lijmen; zonder frontplaat: opleg = front − 1 rondom, alleen als het papier anders is dan lade.buiten | BK2 |
| vrij-plaat (BK3) | plaat + omslag 15 rondom, één zijde, hoeken 45° | BK3 |

**Testwaarden** (o = 15, t = 2):

| Vlak | Verwacht |
| --- | --- |
| O1 bak.buiten, kruis | 337 × 262 (229 + 2(37 + 2 + 15); 154 + 108) |
| O1 bak.binnen, binnen-kruis | 269 × 194 (225 + 2 × 22; 150 + 2 × 22) |
| O2 kast.buiten | 266,5 × 175,5 (102 + 3 + 26,5 + 3 + 102 + 30; 145,5 + 30) |
| O3 dekselbak.buiten, wand-3 | 529 × 112 (2 × 152,5 + 220 + 4; 97 + 15) |
| chitsu A kast.buiten | 536 × 242 |
| kraagdoos | alle uitslagen gelijk aan 0.2 |

### 15.4 Bouwvolgorde

Elk vlak heeft een bouwstap. De handleiding zet de bekleedstap op die plek. Vaste volgorde per bouwsteen:

- bak buiten → bak binnen → schotten;
- kast buiten → sluiting (S8) → kast binnen;
- dekselbak buiten en binnen vóór het vastlijmen op K3;
- lade buiten → lade binnen → front.

### 15.5 Binnen-kruis met schotten

Binnen eerst bekleden, dan de schotten (15.4). De handleiding toont dat in die volgorde.

### 15.6 Uitzonderingen en bekleding (F5)

- **Vanaf 0.4 (K13, vervangt F5):** een uitzondering in een vlak met methode kruis of band zet de methode automatisch op **stuk per stuk**. Melding: "Methode veranderd naar stuk per stuk door een uitzondering op {deel}." De gebruiker kan terug naar kruis (of band); dan rekent het vlak met de omvattende maat (de grootste maat van de delen in het vlak), met de oude melding: "Bekleding volgt de grootste maat van {deel}. Controleer na het bouwen."
- Testgeval K13: O1 met kruis, één wand 5 hoger als uitzondering → stuk per stuk + melding; terug naar kruis → grootste maat + oude melding.
- Bij strook rondom en stuk per stuk rekent elk wanddeel met zijn eigen maat (exact).
- Een vrij deel heeft standaard geen bekleding. De gebruiker kan een papier kiezen (type vrij-plaat).

### 15.7 Binnen en buiten per exemplaar (vanaf 0.6.1, N25)

| # | Regel |
| --- | --- |
| BZ1 | **Exemplaar als referentie.** Een blokzijde kan een exemplaar hebben (bijv. "lade3", "bak2"). De zijde "binnen" wijst naar het midden van de omhulling van de blokken van **dat exemplaar**, niet naar het midden van het hele vlak. Zonder exemplaar: het hele vlak is één exemplaar. |
| BZ2 | **Vlakken met herhaling vullen het exemplaar**: lades, de bakken van de bakkentoren, de kappen van D7, de deuren van D2, de schalen van D4. Bron: de exemplaren van de onderdelen (H20.4). |
| BZ3 | **Bodem en plaat expliciet.** Een bodem, dak of plaat in een bak krijgt een expliciete zijde: bij een bak binnen = boven, buiten = onder; bij een deksel dat omgekeerd ligt omgekeerd. |
| BZ4 | **Randen per exemplaar.** De omslag op de randen rekent met de omhulling van het exemplaar. |
| BZ5 | **Geen overlap**: voor elke template en preset staat geen blokzijde in twee vlakken met een verschillende zijde (binnen en buiten), behalve de bewuste lagen (CH6: binnenpapier óver binnenlinnen). |
| BZ6 | **Richting**: voor elke blokzijde "binnen" wijst de normaal van de gekozen zijde naar het midden van haar exemplaar; voor "buiten" ervan weg. |

Testgevallen: BZ-a (bakkentoren D1, 5 lagen: bodem van laag 5 binnen = boven), BZ-b (D6: LZ1a binnen = +x, LZ1b binnen = −x), BZ-c (lades boven elkaar, O5 en O3: ongewijzigd).

## 16. Papier per onderdeel (vanaf 0.3)

### 16.1 Datamodel

Papiersoort krijgt het veld soort (papier / linnen; F3). Een bekledingslaag hoort bij één vlak-id; papier leeg = niet bekleden (H9.1).

### 16.2 Standaardtoewijzing

Bij een nieuw ontwerp: groep "buiten" en lade.front = Sierpapier; groep "binnen", "schotten" en lade.binnen = Binnenpapier; lade.buiten = Sierpapier; groep "kast": kast.buiten = Linnen, kast.binnen = Binnenpapier. Vrije delen en vlakken met zichtbaar "nooit": niet bekleden. Een nieuwe template krijgt dus nooit meer een lege bekleding.

**Lades (vanaf 0.4, K14, vervangt G2 voor lades):** standaard is er één toewijzing "Alle lades" (lade.buiten, lade.binnen, lade.front). De knop **"Per lade"** geeft elke lade een eigen toewijzing (lade1.buiten … ladeN.front), met eerst hetzelfde papier. Terug naar "Alle lades" neemt het papier van lade 1. Geldt voor O3, O4, O5, D2 en D6 (en de bakken van de bakkentoren).

### 16.3 Migratie

Schema 2 blijft. Het veld soort ontbreekt → "papier". Kraagdoos: buiten-bak → bak.buiten, buiten-deksel → deksel.buiten, binnenbodem → bak.binnenbodem, binnen-deksel → deksel.binnen; kraag blijft kraag. "buitenkant" en "binnenkant" (H9.4) blijven aliassen. Een bestand van 0.2.0 met een lege bekleding krijgt de standaardtoewijzing (16.2), met een papiersoort "Linnen" (soort linnen) voor kast.buiten. Test: elk bestand van 0.2.0 opent met dezelfde uitslagen.

### 16.4 Paneel "Papier" (alle templates)

1. **Papiersoorten:** naam, kleur, soort (papier / linnen), vellen. Knop "Papier toevoegen". Geen grens aan het aantal.
2. **Toewijzen:** de vlakken van de template, gegroepeerd (Buiten, Binnen, Lade, Schotten, Kast, Vrij). Per vlak: naam, keuzelijst papiersoort (met kleurstip), methode, status (past / krap / past niet). Meer vlakken tegelijk kiezen (Shift / Ctrl) en één papier geven. Groep Lade: regel "Alle lades" en knop "Per lade" (K14).
3. **Sjablonen** (één klik, daarna vrij aan te passen): "Eén papier overal"; "Buiten + binnen"; "Deksel / bak / binnen" (deksel buiten = papier 1, bak buiten = papier 2, binnenkant deksel en bak = papier 3; valt weg bij templates zonder deksel); "Linnen buiten + papier binnen" (kast-templates, chitsu). Een sjabloon maakt ontbrekende papiersoorten aan ("Papier 1", "Papier 2", "Papier 3") en vraagt niets. **Vanaf 0.5 (H16.6):** de sjablonen gebruiken de rollen van het palet: papier 1 = Sierpapier 1, papier 2 = Sierpapier 2, papier 3 (binnenkant) = Binnenpapier, linnen = Linnen; er wordt niets meer aangemaakt. Scharnieren blijven linnen (PS6).
4. **Penseel in 3D:** kies een papiersoort, klik op een vlak in 3D. Alle blokzijden van dat bekledingsvlak krijgen het papier. Bij hover toont de app de vlaknaam. Esc = penseel uit.
5. **3D-kleur per vlak:** elke blokzijde krijgt de kleur van zijn papiersoort. Niet beklede zijden tonen de kleur van grijsbord.
6. **Controle:** een vlak met zichtbaar "dicht" of "open" zonder papier → melding "Niet bekleed: {vlak}". Dit is geen fout.
7. **Status per papiersoort** (H9.3): past / krap / past niet, met reden; zonder velmaat het kleinste vel per deel.

### 16.5 Papierindeling

`berekenPapier(ontwerp, resultaat)` werkt met de bekledingsvlakken. Per papiersoort: alle delen van alle vlakken met dat papier, keuzelogica H2 per vlak, indeling H5 op de vellen, A8 bij te weinig ruimte. Linnen volgt dezelfde indeling op linnenbanen (vel = baan, standaard 1000 × 700, looprichting A11; G2).

**Linnen op rol (vanaf 0.4, K15, vervangt G2 voor linnen):** een papiersoort linnen heeft standaard **rol** met een breedte (standaard 1000). De indeling legt alle delen op één baan van die breedte; de app geeft de benodigde lengte in cm, naar boven op 5 cm. Keuze **"vel"** met een eigen maat blijft mogelijk. Een bestaand bestand met linnen op vel 1000 × 700 blijft "vel". Testgeval: chitsu A, linnen rol 1000 → lengte in cm.

### 16.6 Palet en penseel (vanaf 0.5, N4)

| # | Regel |
| --- | --- |
| PS1 | Vast palet in elk ontwerp: **Sierpapier 1, Sierpapier 2, Sierpapier 3, Binnenpapier, Linnen**, plus **Gum** (geen bekleding). Knop "Papier toevoegen" maakt extra rollen (Sierpapier 4 …). |
| PS2 | Elke rol is een papiersoort (naam, kleur, vellen of rol). De gebruiker kan naam en kleur veranderen. |
| PS3 | Eén component `Palet.svelte` voor alle templates, ook kraagdoos en bakkentoren. Plaats: boven de 3D-weergave, altijd zichtbaar. |
| PS4 | Klik op een rol = penseel aan. Klik op een vlak in 3D = het bekledingsvlak krijgt die rol. Hover toont de vlaknaam. Sneltoetsen 1–5 = rollen, 0 = gum, Esc = penseel uit. |
| PS5 | Het penseel werkt ook in de lijst "Toewijzen" en op de uitslagen. |
| PS6 | Scharnieren zijn altijd linnen (F3). Het penseel verandert ze niet. |
| PS7 | **Migratie:** "Sierpapier" → Sierpapier 1, "Binnenpapier" → Binnenpapier, soort linnen → Linnen, andere soorten → extra rollen in de bestaande volgorde. Kleuren blijven gelijk. Test: elk bestand van 0.4 opent met dezelfde kleuren. |

De standaardtoewijzing (16.2) gebruikt Sierpapier 1 waar "Sierpapier" staat.

**Vanaf 0.6.1 (N26): zijden en penseel**

| # | Regel |
| --- | --- |
| PZ1 | **Eén bron voor zijden.** Het penseel, de kleuren in 3D, de handleiding en de vouwreeks gebruiken dezelfde functie `vlakIndexen()` (`kern/zicht.ts`). Die kent doos en prisma. |
| PZ2 | **Prisma per zijvlak.** Een prisma krijgt in 3D een kleur per zijvlak, niet één kleur dubbelzijdig. Een klik geeft het zijvlak terug. |
| PZ3 | **Dekking zichtbare zijden.** Voor elke template en preset, dicht en open (`standVan`, t = 0 en t = 1): elk zijvlak van een kartonblok dat voor ≥ 5 % zichtbaar is uit een van de 6 kijkhoeken, hoort bij een vlak. Uitzondering: een lijst bewust verborgen zijden per template, met een reden in de code. De test noemt blok, zijde en stand. |
| PZ4 | **Rooktest penseel** (Playwright): bakkentoren D1, D5 en D6: een klik met Binnenpapier op de binnenkant van de bovenste bak of van een lade verandert alleen zijden van het binnenvlak. |

**Linnen blijft linnen (vanaf 0.6.1, N34):** een scharnierstrook (buiten of binnen, ook de stroken onder sierpapier, N22) heeft altijd de rol Linnen, in een eigen vlak (bijv. `kast.scharnieren`), en staat op de pagina "Linnen".

## 17. Bakkentoren (vanaf 0.4)

Template "bakkentoren" (K1): D1 (met dak) en D5 (met deksel) in één familie. Presets: "D1 draaitoren" en "D5 deksel met vouwwand".

### 17.1 Bouw

- De toren is een balk met buitenmaat **Sx × Sy × H**. Een verticaal diagonaal vlak deelt de toren van de scharnierhoek naar de tegenoverliggende (open) hoek. De diagonaal loopt door de buitenhoeken.
- Elke helft is een **L-helft**: twee wanden die in de hoek van de helft vastzitten (helft A: hoek Rc; helft B: hoek Lc). Met dak: plus een bodemdriehoek en een daldriehoek. Het diagonale vlak heeft geen wand; het is open.
- **Wanden (L3, stompe hoeken):** per helft een lange wand Sx × H en een korte wand (Sy − 2t) × H. De korte wand staat tegen de binnenkant van de lange wand (H1). De lange wand van A dekt de scharnierhoek, de lange wand van B de open hoek. De helften zijn gelijk (180° gedraaid).
- Scharnierhoek (K4): **achter** (standaard; de voorhoek gaat open) of **voor** (spiegelbeeld, M9).
- De helften zijn verbonden met een **linnen scharnier** over de volle hoogte, buiten op de scharnierhoek. Het scharnier draait om de buitenribbe.
- **BT1:** elke bak zit verlijmd in de hoek van één helft, tegen de twee wanden van die helft. Laag 1 (onder) zit in helft A, laag 2 in helft B, enz. (oneven = A, even = B).
- **BT2:** in gesloten stand ligt een deel van elke bak in de andere helft. Dat mag: op die hoogte heeft de andere helft geen bak.
- **BT3:** de gebruiker kan per laag de helft omwisselen (A ↔ B). De app controleert daarna de botsing (17.6).

### 17.2 Invoer

| Veld | Standaard | Opmerking |
| --- | --- | --- |
| Ab × Db (bak buiten, bekleed) | 117 × 117 | |
| n (lagen) | 5 (dak), 2 (deksel) | 2–12 (K3) |
| Schakelaar | totale hoogte vast | of bakhoogte vast (K2) |
| H (totaal) of hb | H = 160 (dak) | het andere veld is afgeleid |
| Bovenkant | dak | of deksel |
| Scharnierhoek | achter | of voor |
| c, v, j | 1, 1, 1 | instellingen |
| helft per laag | oneven A, even B | BT3 |
| vakindeling per laag | 1 vak | K6; elke bak is een segment ("laag1" … "laagN"); "kopiëren naar alle lagen" |

### 17.3 Formules

- Sx = Ab + c + 2t; Sy = Db + c + 2t.
- **Met dak (vanaf 0.8.2, BA1):** drie afstanden: vo = afstand onder de onderste bak (tussen bodem en laag 1), vb = afstand boven de bovenste bak (tussen laag n en dak), v = afstand tussen twee bakken. H = 2t + n·hb + vo + vb + (n − 1)·v. Totale hoogte vast → hb = (H − 2t − vo − vb − (n − 1)·v) / n, naar beneden op 0,5 (H1.1). Tot 0.8.1: vo = vb = v, dus H = 2t + n·hb + (n + 1)·v.
- **Met deksel:** H = n·hb + (n − 1)·v. De onderste bak staat op tafel; zijn bodem is de bodem van de toren. Totale hoogte vast → hb = (H − (n − 1)·v) / n, naar beneden op 0,5.
- Bakhoogte vast → H volgt uit de formule.
- Bak laag i (i = 1 … n), onderkant (BA7): met dak z = t + vo + (i − 1)(hb + v′), met v′ = de echte afstand tussen de bakken (BA5); met deksel z = (i − 1)(hb + v).

**Onderste en bovenste bak op hun plaats (vanaf 0.8.2, regel BA, alleen met dak):**

| # | Regel |
| --- | --- |
| BA2 | Twee schakelaars per ontwerp: "Onderste bak beweegt mee" (`meeOnder`) en "Bovenste bak beweegt mee" (`meeBoven`), 1 = aan, 0 = uit. Aan = de afstand aan die kant is v (gedrag van 0.8.1). Uit = de afstand aan die kant blijft vast (`vo` of `vb`) als v verandert. |
| BA3 | Nieuw ontwerp: beide schakelaars uit, vo = vb = 1 (besluit B1). Een bestand zonder `meeOnder` / `meeBoven`: beide aan (zelfde maten als 0.8.1). |
| BA4 | Een schakelaar gaat uit: de afstand aan die kant krijgt de huidige waarde (zoals K2). Een schakelaar gaat aan: de afstand aan die kant wordt v. |
| BA5 | Totale hoogte vast: de rest uit de afronding van hb (0 … 0,5·n) gaat naar een kant die meebeweegt: (a) bovenste bak beweegt mee → boven; (b) anders onderste bak beweegt mee → onder; (c) beide vast → gelijk over de n − 1 afstanden tussen de bakken (v′ iets groter dan v). Een vaste bak staat exact op zijn plaats: onderkant laag 1 op t + vo, bovenkant laag n op H − t − vb. |
| BA6 | Bakhoogte vast: H volgt uit BA1. De onderste bak blijft op t + vo; de bovenste bak houdt vb tot het dak; de toren wordt hoger of lager. |
| BA8 | Met deksel (D5): geen schakelaars, geen vo en vb, geen effect. |
| BA9 | Paneel, groep Instellingen: onder "Speling tussen lagen v" de twee schakelaars; is een schakelaar uit, dan een getalveld "Afstand onder vo" of "Afstand boven vb" (min 0) en een uitleg. |
| BA10 | `afgeleid` heeft `vo`, `vb` en `vTussen` (v′). Stuklijst, handleiding, botsingscontrole en 3D lezen alleen `lagen[].y0` en `afgeleid`. |
| BA11 | Test: D1 standaard, beide vast: v = 3 → onderkant laag 1 en bovenkant laag n gelijk, hb kleiner. Onderste beweegt mee en v = 3: laag 1 2 omhoog. Oud bestand: y0 en hb gelijk aan 0.8.1. Bakhoogte vast: laag 1 blijft, H + 2·(n − 1). Deksel: geen verschil. |
- Bak = bouwsteen bak (H11.1) met Li = Ab − 2t − 2p, Wi = Db − 2t − 2p, Hi = hb − t − p. De bak staat in de hoek van zijn helft, tegen de binnenkant van beide wanden.
- Wanden per helft: lange wand Sx × H en korte wand (Sy − 2t) × H (L3).
- Bodem- en daldriehoek (dak, per helft): polygoon binnen de wanden van de helft. De rechte hoek ligt in de binnenhoek van de helft; de schuine zijde ligt j/2 terug van de diagonaal. In de stuklijst: driehoek met de omvattende rechthoek, naar beneden op 0,5.
- Deksel (D5): dekselbak binnen = (Sx + sd) × (Sy + sd), speling sd standaard 1,5 (veld, vanaf 0.5); dekselhoogte hd = 0,45 × H, naar beneden op 1, afgeleid en vast te zetten (veld, vanaf 0.5). Dekselbak = bouwsteen bak met Hi = hd.
- Grens (vanaf 0.5): hd ≤ H (de app zet hd op H). Waarschuwing bij hd < 15: "Deksel lager dan 15 mm." Het veld "aantal bakken" is een aantal-veld (H22).
- **Waarschuwing (K3, M1):** binnenhoogte hb − t < 20 → "Bak te laag. Kies minder lagen of maak de toren hoger."
- n buiten 2–12 → de app zet n op de grens.

### 17.4 Testwaarden (t = 2, c = 1, v = 1, j = 1)

| # | Invoer | Verwacht |
| --- | --- | --- |
| BT-a | D1: Ab = Db = 117, n = 5, dak, H = 160 | Sx = Sy = 122; hb = 30; wanden 122 × 160 en 118 × 160 per helft (L3); driehoek 117 × 117 (L3); laag 1 in A, laag 2 in B |
| BT-b | als BT-a, n = 6, totale hoogte vast | hb = (160 − 4 − 7) / 6 = 24,8 → 24,5 |
| BT-c | als BT-a, n = 6, bakhoogte vast | hb = 30; H = 4 + 180 + 7 = 191 |
| BT-d | als BT-a, n = 8, totale hoogte vast | hb = (160 − 4 − 9) / 8 = 18,4 → 18; binnenhoogte 16 < 20 → waarschuwing |
| BT-e | D5: Ab = Db = 124, n = 2, deksel, hb = 62 | Sx = Sy = 129; H = 125; dekselbak binnen 130,5 × 130,5; hd = 56 |
| BT-f | rechthoekig: Ab = 155, Db = 95, n = 3, dak | Sx = 160, Sy = 100; botsingscontrole vrij tot 120° |

### 17.5 Sluiting en handleiding

- D1 (dak): pen met lus (kohaze, H13). Pen op de korte wand van helft A, lus op de lange wand van helft B, bij de open hoek. De rand is de hoogte H; aantal en plaats volgens S3.
- D5 (deksel): geen sluiting.
- Bouwvolgorde in de handleiding (vanaf 0.6.1: N28, H20.9): helft A bouwen (wanden, driehoeken) → helft B → linnen scharnier op het kale karton (BV5) → buiten bekleden (omslag 10 om de open diagonale rand, K8) → sluiting (D1) → binnen bekleden → bakken bouwen en bekleden → bakken verlijmen per laag (onder naar boven, met afstandsstrookjes van v) → deksel (D5).

### 17.6 Botsingscontrole (algemeen, regel KB)

- **KB1:** elk onderdeel hoort bij één rigide groep (helft, deur, deksel, romp). Een groep draait om zijn scharnieras.
- **KB2:** de app draait de groep in stappen van 1° van 0 tot de maximale hoek (standaard 120°). Bij elke stap test de app de overlap van de doorsneden loodrecht op de as (bovenaanzicht bij een verticale as, vooraanzicht bij een horizontale as) van elk onderdeel met elk onderdeel van een andere groep dat langs de as dezelfde zone heeft (SAT, convexe polygonen, tolerantie 0,3).
- **KB3:** het resultaat is per onderdeel "vrij" of "botst bij x°". In 3D wordt een onderdeel dat botst rood bij de huidige stand van de schuif. De app rekent de botsingshoek één keer per wijziging, niet bij elke beweging van de schuif.
- **KB4:** test "samen openen" (alle groepen dezelfde hoek) en "één groep open, de rest dicht".
- **Bewezen regel (bakkentoren):** een bak die in de hoek van zijn helft zit, botst nooit met de wanden van de andere helft; die draaien om dezelfde scharnier weg. Controle: BT-a en BT-f vrij tot 120°, samen en apart.
- **Fout die de app meldt:** een bak die vastzit aan één losse wand (een deur zonder tweede wand) botst met de wand aan de open kant. Melding: "Deze bak zit aan één wand. Zet hem in de hoek van een helft."

### 17.7 Bekleding

- helftA.buiten, helftB.buiten: strook om de twee wanden (buitenkant), omslag 10 om de open diagonale rand (K8), boven en onder omslag o.
- helftA.binnen, helftB.binnen: spiegel per wand (− 2 rondom, H2.1), vóór het verlijmen van de bakken (N28, H20.9).
- Bakken: bak.buiten en bak.binnen als bij een bak (H15.3), één groep "Bakken" (M12).
- scharnier: linnen strook H × (2 × 10 + t) buiten op de scharnierhoek (BB8).
- D5: deksel.buiten (bak-buiten), deksel.binnen (binnen-kruis).

**Vanaf 0.6.1:** binnen en buiten per bak (BZ1). `helftA.binnen` en `helftB.binnen` bevatten ook de binnenzijde van dak en bodem (DA, DB; polygoon met spiegel − 2). Schakelaar **"Bekleed alle bakken"** (N35, paneel Bakkentoren, standaard aan): aan = één vlak `bak.buiten` en `bak.binnen` voor alle bakken; uit = per bak `bak<i>.buiten` en `bak<i>.binnen`, met de toewijzing van "alle bakken" als start; het penseel kleurt alleen de bak waarop de gebruiker klikt (zoals "Alle lades / Per lade", K14). Handleiding: aan = één reeks "Bak … (× n)"; uit = bakken met een eigen papier een eigen reeks, gelijke bakken samen (GV5). Een bestand van 0.6 opent met de schakelaar aan. Bouwvolgorde: H20.9 (N28).

## 18. Nieuwe templates (vanaf 0.4)

Alle templates gebruiken de bestaande bouwstenen. Elke lade krijgt een lusje (LT1–LT5). Maten in mm; t = 2, p = 0,2, l = 0,3, j = 1.

### 18.1 D2 ladekast met diagonale deuren

**Bouw:** O5-romp met n lades (H11.6) en een mantel van 2 deuren. Elke deur = halve voorwand + één zijwand + een driehoek in dak en bodem (van het midden van de voorrand S naar de achterhoek P_L of P_R). De middendriehoeken (S – P_L – P_R) zijn vast op de romp. Scharnieren op de achterste verticale ribben.

**Invoer:** zoals O5: Bi 160, D 125, n 3, Hk 42 (L1). Deellijn in het bovenaanzicht: S (op de voorrand, standaard het midden), P_L en P_R (op de achterrand, standaard de hoeken).

**Formules:**

- Romp = O5 (H11.6): Kx = Bi + 2t, Kz = D + t, Kh = nHk + (n + 1)t. Lades: O5-lade met r = dl + 1 = 1,6 (LT3: de deuren sluiten voor de lades).
- Mantel buiten: Mx = Kx + 2t; Mz = Kz + t (L2); Mh = Kh + 2t. De romp staat op de bodemdriehoeken (op hoogte t).
- Deur (2×, gespiegeld): zijwand DZ = Mz × Mh; halve voorwand DV = (Mx/2 − t − j/2) × Mh. De zijwand dekt de kopse kant van de voorwand.
- Driehoeken (bovenaanzicht, polygonen): deurdriehoek (dak en bodem, 2 per deur) binnen de zijwand en de voorwand van de deur, schuine zijde j/2 terug van de deellijn S–P. Middendriehoek (dak en bodem) tussen de deellijnen S–P_L en S–P_R (elk j/2 terug), van de achterrand tot de binnenkant van de voorwanden.
- Scharnier per deur (BB16, zoals D4: BB15): twee stroken van linnen, 10 op elk vlak (BB8), elk Mh − 4 lang: een buitenstrook (10 + t + 10) om de achterrand van de deurwand op de achterwand van de romp, en een binnenstrook (2 × 10) tussen de deurwand en de zijwand van de romp.

**Testwaarden:** romp 164 × 127 × 134; buiten 168 × 129 × 138; deur open 0–110° vrij (KB); r ladefront = 0,6 + 1 = 1,6; DL-d (H19.5).

**Bekleding:** romp en lades als O5; deur.buiten (beide deuren); deur.binnen; middendriehoek; scharnier (linnen).

### 18.2 D3 diagonale kubus

**Bouw:** bak met schuine voor- en achterwand; het deksel is de rest van de kubus. Deellijn op voor- en achterwand van hoogte a (scharnierkant, links) naar b. Scharnier op de buitenribbe aan de lage kant, op hoogte a. Kraag binnen in de bak, dikte t + 2p.

**Invoer:** L = W = H = 114 (karton buitenmaat), r = 14 → a = r, b = H − r. Scharnier links (standaard) of rechts. Kraag hk (standaard b − 2).

**Formules:**

- Hoek α = atan((b − a) / L); naad = √((b − a)² + L²).
- Bodem A en top T = (L − 2t) × (W − 2t) (binnen de wanden, H1).
- Voor- en achterwand L × H, gedeeld langs de deellijn. Bak: polygoon (0, 0), (L, 0), (L, b − e), (0, a − e); deksel: (0, a + e), (L, b + e), (L, H), (0, H), met e = j / (2 cos α) (j/2 loodrecht op de lijn). 2× elk.
- Zijwanden (W − 2t) × hoogte, horizontaal gedeeld (M4): links bak a − j/2, deksel H − a − j/2; rechts bak b − j/2, deksel H − b − j/2.
- Kraag (M3): hk = bovenkant kraag vanaf de onderkant. Kraagdelen KV = (L − 2t − 2p) × (hk − t − p), 2×; KZ = (W − 2t − 2p − 2(t + 2p)) × (hk − t − p), 2×; naar beneden op 0,5. Standaard hk = b − 2.
- Maximale kraag (M3, DL3): het laagste punt van het deksel boven de kraag, b + j/2, naar beneden op 1 mm. Een kraag die hoger is, toetst de app met KB.
- Scharnier: linnen W × (2 × 10 + j) op de lage zijwand (BB8).

**Testwaarden:** hoek deellijn 37,0°; naad 142,8; kraag hk = H − r − 2 = 98; kraag 106 → botsing (KB), de app stelt max. 100 voor.

**Bekleding:** bak.buiten, deksel.buiten (stuk per stuk; voor- en achterwand als polygoon met BK4); bak.binnen, deksel.binnen; kraag; scharnier.

### 18.3 D4 vleugelkubus

**Bouw:** middenbak + 2 halve schalen. Elke schaal = één zijwand + halve dak + halve voor- en achterwand. Scharnier op de onderste buitenribbe van de zijwand (M5). Sluiting: lint (standaard) of pen met lus.

**Invoer:** middenbak buiten (karton) Mx × Mz × Mh = 94 × 94 × 92; s = 1 (speling boven de middenbak).

**Formules:**

- Middenbak = bouwsteen bak met Li = Mx − 2t, Wi = Mz − 2t, Hi = Mh − t.
- Dicht: (Mx + 2t) × (Mz + 2t) × (Mh + s + t).
- Schaal (2×, gespiegeld): zijwand SZ = (Mz + 2t) × (Mh + s + t); halve dak SD = (Mx/2 − j/2) × (Mz + 2t); halve voor- en achterwand SV = (Mx/2 − j/2) × (Mh + s), 2×. De zijwand dekt de kopse kanten; het dak ligt op de halve wanden.
- Lint (M5): 10 breed, lengte 2 × (Mh + s + t) + (Mx + 2t) + 2 × 150. Pen met lus: pen op de halve dak van de rechterschaal, lus op de linker (H13, rand = Mz + 2t).
- Scharnier per schaal: linnen (Mz + 2t − 4) × (2 × 10 + t) (BB8).

**Testwaarden:** dicht 98 × 98 × 95; schalen open 0–180° vrij.

**Bekleding:** middenbak.buiten (bak-buiten), schaal.buiten (beide schalen), middenbak.binnen, schaal.binnen, scharnier.

### 18.4 D6 molenwiek

**Bouw:** vierkante koker met kruisschot (H12, methode kruis). 4 lades van 2 × 2; elke lade gaat naar een andere kant open (molenwiek). Elke zijkant heeft één halve wand (achter de lade van de buurman).

**Invoer:** S = 168 (buiten), H = 53.

**Formules:**

- Bodem en top: S × S. Wanden en schotten staan ertussen, hoogte H − 2t.
- Kruisschot (M6): 2× S × (H − 2t), halve inkeping t + 0,3, onbekleed (ts = t).
- Halve wand: (S/2 − t/2) × (H − 2t), 4×; elke halve wand dekt één buitenhoek.
- Vak = (S − 2t − t) / 2.
- Lade (4×) = bouwsteen lade met B = vak, H = H − 2t, D = vak + t (geen wand aan de open kant), tf = 0, r = 0.

**Testwaarden:** vak 81 × 81; lade 79 × 81 × 47 (4×), elk met lusje.

**Bekleding:** koker.buiten (stuk per stuk: bodem, top, halve wanden); lades (K14).

### 18.5 D7 middenklep met kopkappen

**Bouw:** lange onderbak; aan elk eind een vaste kap (lengte e) op de wanden. Elke kap heeft een halve cirkel als uitsparing (straal ru) in het midden van de binnenrand (M7). Middenklep met voorklep, scharnier achter.

**Invoer:** onderbak (karton buiten) L × W × Ho = 224 × 114 × 52; e = 70; ru = 25; voorklep hv = 20 (M7).

**Formules:**

- Onderbak = bouwsteen bak met Li = L − 2t, Wi = W − 2t, Hi = Ho − t.
- Kap KK = e × W, 2×, met uitsparing (halve cirkel, straal ru, middelpunt op de binnenrand, midden van W).
- Middenklep MK = (L − 2e − 2 × 1) × W; voorklep VK = (L − 2e − 2 × 1) × hv, voor de voorwand.
- Scharnier: linnen (MK-lengte − 4) × (2 × 10 + t) op de achterrand van MK (BB8).

**Testwaarden:** middenklep lengte 224 − 2·70 − 2·1 = 82; uitsparing in de uitslag als boog met inkepingen om de 10°.

**Bekleding:** onderbak.buiten (bak-buiten), kap.buiten (vrij-plaat met uitsparing, BK4), middenklep.buiten, onderbak.binnen, kap.binnen, middenklep.binnen, scharnier.

**Vanaf 0.5 (N7) vervangt de volgende opbouw de tekst hierboven** (bron: foto `img/box7.jpg`):

- **Binnendoos:** bodem, 4 wanden en bovenaan twee **vaste bovenplaten** aan de uiteinden. In het midden een **middenklep**, gelijk met de vaste platen, scharnier aan de achterrand (linnen). Lintje (trekker) aan de voorrand.
- **Kopkappen (2×):** een koker met één dicht eind (boven, onder, voor, achter, kopse kant). Binnenmaat = doos buiten + 2p + 1, naar boven op 0,5. De kap schuift over het eind van de doos. Kap = bouwsteen bak (liggend): bodem = kopse kant, binnenhoogte e − t.
- **Slot:** dicht schuiven de kappen ov = 10 over de randen van de middenklep; dan kan de klep niet open. Schuif de kappen ≥ ov naar buiten (of eraf): de klep is vrij.
- **Uitsparing:** halve cirkel (straal ru) in de bovenkant van elke kap, aan de binnenrand (M7). Optioneel, standaard aan.
- **Invoer:** doos binnen Li × Wi × Hi = 220 × 110 × 50; e = 70 (kaplengte buiten); ov = 10; ru = 25; j = 1.
- **Formules** (t = 2): Lo = Li + 2t, Wo = Wi + 2t, Ho = Hi + 2t (bodem en bovenplaten). Lengte middenklep Lm = Lo − 2(e − t) + 2·ov. Vaste bovenplaat = (Lo − Lm)/2 − j/2, 2×, breedte Wo. Middenklep Lm × Wo. Bodem Li × Wi; lange wand Lo × (Hi + t), 2×; korte wand Wi × (Hi + t), 2× (H1: wanden om de bodem; de bovenplaten liggen op de wanden).
- Kap binnen = (Wo + 2p + 1) × (Ho + 2p + 1), naar boven op 0,5; diepte e − t.
- Scharnier middenklep (N50): twee stroken linnen. Buiten: (Lm − 4) × (2 × 10 + t), 10 op de achterwand B1, om de achterrand van de klep, 10 op de klep; op het kale karton, vóór buiten bekleden. Binnen (SN6): (Lm − 4) × (2 × 10), over de naad, met de klep open; ná buiten bekleden, vóór binnen bekleden.
- **Testgeval:** doos binnen 220 × 110 × 50, e = 70, ov = 10 → Lo 224; Lm 108; vaste plaat 57,5 (2×).
- **Kappen vanaf 0.6 (N15, U2):** de kappen raken elkaar in het midden als ze dicht zijn en dekken de hele klep. Kap binnen (doorsnede) blijft doos buiten + 2p + 1. Kap binnenlengte **ek = Lo/2 + 0,5** (0,5 speling tussen het eind van de doos en de kopse plaat). Kap buitenlengte **ekb = ek + t + 2p**. Dicht: de voorranden raken (naad 0) op Lo/2 + 0,5 + t + 2p van elk eind van de doos buiten. Openen: schuif "kappen" van 0 tot **Lm/2 + 5** (of "eraf"); grens: overlap van de kap op de doos na schuiven ≥ 20, anders een melding. De invoer e bepaalt alleen nog Lm en de vaste bovenplaten (U2). Uitsparing: de twee halve cirkels vormen samen één greep in het midden.
- **Testgeval kappen (t = 2, p = 0,2):** ek = 112,5; ekb = 114,9; schuif open = 59; overlap na schuiven = 112,5 − 59 = 53,5 ≥ 20. **KB:** de klep botst bij kappen < Lm/2 + 5 en is vrij daarboven.
- **3D:** schuif "kappen" (0 = dicht, ov + 5 = vrij), daarna schuif "klep" 0–110°. **KB:** de klep botst bij kappen dicht en is vrij bij kappen open (≥ ov).
- **Bekleding:** doos.buiten (bak-buiten zonder de bovenkant, met het paneel van de klep aan de arm van de achterwand), bovenplaat (vrij-plaat), middenklep.binnen (de buitenkant van de klep zit aan het vel doos.buiten, N50), doos.binnen (binnen-kruis), kap.buiten (bak-buiten met uitsparing, BK4), kap.binnen, scharnier (linnen).

- **Hele bovenkant als klep (vanaf 0.6.1, N32):** schakelaar in het paneel (naast "Uitsparing"), standaard uit; bestanden van 0.6 houden "uit". **Aan:** geen vaste bovenplaten; de klep MK = Lo × Wo, op de wanden. Scharnier achter langs de hele lengte: twee stroken linnen, buiten (Lo − 4) × (2 × 10 + t) en binnen (Lo − 4) × (2 × 10) (N50). Openen: eerst de kappen eraf (schuif "kappen" tot ekb + 5, de kap is los), daarna de klep 0–110° (`standVan`). De invoer e en ov vervallen (geen Lm; de kappen gebruiken e niet, N15); de velden zijn grijs. **KB:** de klep botst zolang een kap op de doos zit; vrij als beide kappen eraf zijn. De uitsparing in de kappen blijft optioneel (greep om de kappen eraf te trekken). **Testgeval** (t = 2, p = 0,2; doos binnen 220 × 110 × 50): Lo 224, Wo 114; MK 224 × 114; scharnier 220 × 31; geen BP in de stuklijst; KB vrij pas bij kappen eraf. Voorblad open en templatekaart: kappen eraf (naast de doos), klep open.

### 18.6 Veelhoekbak (vanaf 0.5, N8)

**Invoer:** aantal zijden n (5–12, standaard 8), W binnen over de vlakken, Hi. Bovenkant: **geen**, **opgezet deksel** of **kraag + deksel**. Hoekmethode: **strook** (standaard), **verstek**, **V-groef**.

| # | Regel |
| --- | --- |
| VH1 | Zijde binnen a = W · tan(180°/n). Bodem: regelmatige n-hoek, W over de vlakken (polygoonplaat, X1). |
| VH2 | **Strook:** wanden a × (Hi + t), n×, om de bodem, rechte kanten; spleet aan de buitenhoek g = 2t · tan(180°/n); een strook (linnen of papier) over elke buitenhoek. |
| VH3 | **Verstek:** elke kant 180°/n schuin; wand buiten ao × (Hi + t), binnen a; geen spleet. |
| VH4 | **V-groef:** één strook bord, lengte n · ao, V-groeven van 360°/n vanaf de binnenkant, 0,3 bord heel; één naad. |
| VH5 | Buitenzijde ao = (W + 2t) · tan(180°/n). |
| VH6 | **Opgezet deksel:** binnen over de vlakken Wd = W + 2t + 2p + s (s = 1,0), naar boven op 0,5; hd = max(15, 0,35 × Ho), naar boven op 1 (zoals O1 met deksel). Dekselwanden met dezelfde hoekmethode. |
| VH7 | **Kraag + deksel** (H1, H4 toegepast op de n-hoek): Wb = W − 2p. Kraag: n stroken (zelfde hoekmethode), dikte k = t + 2p. Kraag binnen Wk = Wb − 2k − sk (sk = 0,2); zijde ak = Wk · tan(180°/n); hoogte Hi + u − db. Kraag buiten = Wk + 2k. Dekselplaat over de vlakken = kraag buiten + s + 4p (A3, s = 0,5), naar boven op 0,5; dekselwanden om de plaat, hd = u + 1 + t. Kraag en deksel krijgen "meet na" (A10). **Besluit (2 december 2026):** de zijde van een kraagdeel blijft ak = Wk · tan(180°/n), niet (Wk + 2p) · tan(180°/n). Het 3D-model tekent de kraagdelen 2p · tan(180°/n) breder (het karton tussen twee lagen papier); dat verschil in het beeld is aanvaard. |
| VH8 | **Bekleding:** strook rondom (lengte n · ao + 15); V-inkepingen van 45° boven en onder bij elke hoek; bodem en dekselplaat als polygoon met omslag en inkeping op de bissectrice tot t van het hoekpunt (BK4). **Binnenstrook** (plan 0.8.1 P3): n · a + overlap lang, Hi hoog; een vouwlijn in elke binnenhoek (op k · a), het laatste stuk is de overlap. In de handleiding vouwt de strook langs alle binnenwanden. |
| VH9 | Afronden (Q5): de rekenkern rekent exact; de stuklijst rondt af volgens H1.1 (wand: dichtstbijzijnde 0,5; kraag: naar beneden; deksel: naar boven). |

**Testwaarden** (exacte maten, Q5):

| # | Invoer | Verwacht |
| --- | --- | --- |
| VH-a | n = 8, W = 120, Hi = 60, t = 2, strook | a = 49,7 (exact 49,706); g = 1,66; wand 49,7 × 62 (8×); buitenzijde 51,36; strook buiten 425,9 lang; opgezet deksel binnen 125,5 |
| VH-b | VH-a met kraag: u = 15, p = 0,2, db = 2,4 | Wk = 114,6; ak = 47,5; kraaghoogte 72,6; kraag buiten 119,4; dekselplaat 121 |
| VH-c | VH-a, verstek | wand binnen 49,7, buiten 51,36, kant 22,5° |
| VH-d | n = 5 en n = 12 | rekenen zonder fout |

**Kraag in één stuk papier (vanaf 0.6.1, N33, variant B van V5, bevestigd 27 nov).** De kraag is n losse kraagdelen. Het papier houdt ze samen; het is uit één stuk en meteen de bekleding van de kraag. Het papier ligt **buiten** en is het scharnier (zoals de strook rondom van de bak): de kraagdelen liggen met de buitenkant op het papier, met spleet g = 2k · tan(180°/n) tussen twee delen, zodat ze in de n-hoek aan de binnenkant stomp tegen elkaar komen. Het papier gaat over de bovenrand en loopt binnen tot de bodem van de kraag. Binnen is de omtrek kleiner: per hoek een V-inkeping op de bovenrand en daaronder een strook van g breed eruit.

| # | Regel |
| --- | --- |
| VK1 | **Vlaktype `veelhoek-kraag`.** Eén strook, lengte = n × (w + g) + overlap 15 (w = breedte van een kraagdeel, g = 2t · tan(180°/n) bij strook, 0 bij verstek en V-groef; zoals de strook rondom van de bak, VH8); hoogte = kraaghoogte (buiten) + t (bovenrand) + kraaghoogte (binnen) − 2. |
| VK2 | **Vouwlijnen in de uitslag**: een vouwlijn per hoek (n − 1, de spleten g) over de buitenhoogte; de vouwlijnen van de bovenrand (twee: buitenrand en binnenrand van het kartondeel, afstand k). |
| VK3 | **Per hoek in het binnendeel**: een V-inkeping op de bovenrand (aan de binnenkant komen de panelen tegen elkaar) en daaronder een strook van g breed eruit, tot de onderrand. |
| VK4 | **Bouwvolgorde** (vervangt "Kraag bouwen"): a. papier plat, lijmkant boven · b. kraagdelen op het papier, buitenkant op het papier, spleet g, de bovenrand op de eerste vouwlijn · c. rollen tot een n-hoek, overlap 15 vastlijmen · d. papier over de bovenrand naar binnen, per hoek de strook g eruit · e. kraag in de bak. **In de beelden (plan 0.8.1 P3):** vijf beelden. a. het vel plat op de tafel, lijmkant boven, lijm erop · b. de n kraagdelen komen van boven op het vel, de buitenkant op het papier, op één lijn, met g ertussen (g = 0: tegen elkaar), de bovenrand op de eerste vouwlijn · c. halverwege het rollen, en dan de gesloten n-hoek met de overlap van 15 vast; de delen rollen als een ketting om hun ribben, het eerste deel blijft op de tafel liggen · d. het deel boven de rand gaat in één beeld naar binnen. Elke wand van de strook maakt dezelfde hoek als de vorige (een regelmatige n-hoek); geen wand vouwt 180° terug. **Stand in de code:** `kern/instructie/bekleden/index.ts` (tak `veelhoekKraag`), `kern/bekleding/vouwreeks.ts` (het eerste paneel op de buitenkant van zijn kraagdeel; dezelfde hoek per wand). **Open:** de strook g per hoek in het binnendeel (VK3) staat in de uitslag, niet als eigen handeling in beeld d. |
| VK5 | **Eén stap** "Kraag maken en bekleden" met deze vouwreeks (VR1), daarna "Kraag in de bak". Geen aparte stap "Kraag bouwen" zonder papier. |
| VK6 | **3D**: het vlak bekleedt de binnenzijde, de bovenrand en de buitenzijde van de kraagdelen. |
| VK7 | **Label**: "Kraag: Binnenpapier (strook rondom)", niet "stuk per stuk". |

Bij variant B wordt de kraag buiten 2p dikker (het papier buiten): Wk wordt met H4 gecontroleerd (de kraag past in de bak binnen Wb met de bekleding; zie H10, AF5).

## 19. Deellijn (vanaf 0.4)

### 19.1 Begrip

- Een **deellijn** deelt één of meer vlakken schuin. Ze heeft twee eindpunten op de rand van het vlak, een aanzicht (voor of boven) en een scharnier (welke kant draait).
- Gebruik: D3 (vooraanzicht), bakkentoren met dak, D2 (bovenaanzicht). Andere templates krijgen de functie niet in 0.4.
- Een gedeelde plaat wordt een **polygoon** (`Plaat.vorm: [x, y][]`, in de assen van de plaat: x langs de lengte, y langs de breedte). Een rechthoekige plaat blijft een rechthoek (geen verandering in bestaande bestanden).
- Stuklijst: een polygoon staat er met zijn omvattende rechthoek en zijn vorm (driehoek, vierhoek, veelhoek). Grijsbordindeling: de omvattende rechthoek (M11). 3D: een prisma.
- Naad j = 1 tussen twee platen langs dezelfde deellijn: elke plaat ligt j/2 terug (loodrecht op de lijn).

### 19.2 Paneel "Deellijn" (K11)

- **Vooraanzicht** (D3): rechthoek L × H. Twee blauwe punten (a links, b rechts) zijn te slepen. Velden voor a en b. Keuze scharnier: links (lage kant) of rechts. Veld kraaghoogte.
- **Bovenaanzicht** (D2): het grondvlak met de voorrand onder. Punt S op de voorrand, P_L en P_R op de achterrand. Bakkentoren: de diagonaal ligt vast (scharnierhoek → open hoek); alleen de keuze van de hoek.
- **Vastklikken:** midden, rand 10, hoekpunt (binnen 3 mm).
- **Voorbeelden:** knoppen met vaste instellingen (D3 standaard, horizontaal, hoek tot hoek).
- **Schuif "open"** 0–120°. 3D toont de stand live.
- **Uitlezing:** hoek, lengte van de naad, kraaghoogte; per onderdeel "vrij" of "botst bij x°" (KB).
- **DL1:** hoek < 15° → "Schuine naad te vlak."
- **DL2:** een eindpunt ligt minder dan 10 van een hoekpunt (maar niet op het hoekpunt) → "Eindpunt te dicht bij de hoek (minder dan 10 mm)."
- **DL3:** botsing → de app geeft een oplossing met een getal ("Maak de kraag maximaal 100 mm hoog of zet de scharnier aan de andere kant.").
- Wijzigingen in het paneel zijn parametrisch (vastgezet); vrij boetseren mag de deellijn niet verplaatsen (alleen het paneel).

### 19.3 Rekenregels

- Deling van een plaat: de plaat (polygoon) wordt gesneden met de halfvlakken links en rechts van de deellijn, elk j/2 verschoven. Elke helft blijft een convexe polygoon.
- Hoek van de deellijn: met de horizontale rand (vooraanzicht) of de voorrand (bovenaanzicht).
- Naad: lengte van de deellijn binnen het vlak.

### 19.4 Uitslag langs een schuine rand (BK4)

- Langs een schuine rand: omslag o (of 10 bij een open rand, K8) evenwijdig aan de rand.
- Op een hoek tussen twee randen met omslag: inkeping op de bissectrice van de hoek, tot t van het hoekpunt.
- Een uitsparing (D7, halve cirkel): de rand van de uitsparing is een boog; de omslag naar binnen krijgt inkepingen om de 10°, tot t van de boog.
- Naad j = 1 tussen twee platen langs dezelfde deellijn (elke plaat j/2 terug).
- Aftekentekening en print 1:1: de schuine lijn met de maten van beide eindpunten vanaf een rechte rand ("a 14 – b 100"), niet de hoek. De hoek staat er klein bij ter controle.

### 19.5 Testwaarden

| # | Situatie | Verwacht |
| --- | --- | --- |
| DL-a | D3, a = 14, b = 100, scharnier links, kraag 98 | hoek 37,0°; naad 142,8; vrij tot 120° |
| DL-b | als DL-a, kraag 106 | botst bij 1°; voorstel kraag max. 100 |
| DL-c | a = 57, b = 57 | hoek 0° → DL1 |
| DL-d | D2: S = 84, P_L = 0, P_R = 168 (grondvlak 168 × 129, L2) | beide deuren vrij tot 110° |
| DL-e | bakkentoren met dak, D1-maten | daldriehoek per helft is een polygoon met 3 punten; naad j = 1 langs de diagonaal |

## 20. Handleiding (vanaf 0.5)

Norm: de PDF "Doosje met kraag" (export van de kraagdoos, N1).

### 20.1 Regels

| # | Regel |
| --- | --- |
| HL1 | **Eén generator.** Alle templates gebruiken de route van de kraagdoos (`teken/handleiding.ts`). `templatehandleiding.ts` vervalt. Vanaf 0.6 (N16) ook de bakkentoren; zijn PDF van 0.4 vervalt. |
| HL2 | **Voorblad:** isometrie dicht en open, buitenmaat, stuklijst karton, papier per paletrol, linnen (rol of vel), overige materialen (pennen, lint, lusjes). |
| HL3 | **Snijoverzicht grijsbord** (pagina 2): elk uniek formaat één keer getekend, alle delen op dezelfde schaal. Label: code en maat in het deel. Bij aantal > 1: groot "× n" naast het deel. Naast de tekening een tabel: code, naam, maat, aantal, dikte, looprichting. Delen met dezelfde maat en dikte (ook uit verschillende bouwstenen) zijn één regel (Q2). Polygonen tonen hun vorm. |
| HL4 | **Bouwstap = eigen tekening.** Elke stap toont het werkstuk in de toestand van die stap. Nieuwe delen in de accentkleur, eerdere delen grijs, lijmvlakken gearceerd. Alleen de laatste stap toont het eindresultaat. |
| HL5 | **Bekleedstap per bekledingsvlak.** Tekening met het vlak in de kleur van zijn paletrol; naam van het papier en de P-code van de uitslag; volgorde bodem → wanden → flappen → omslag; detailinzetten zoals stap 5 van de kraagdoos (a. plooi, b. omslag, c. over de flap). |
| HL6 | **Scharnierstap.** Elk linnen scharnier (buiten en binnen) staat in een stap met tekening, stripmaat en plaats (uit `scharnieren`, H21, SZ6). |
| HL7 | **Sluiting en lusje.** Eigen stap met inzet: sneden, lus, lipje, pen, maten langs de rand (uit S3 of de versleepte plaats, SG7). Lusje van een lade: gleuf in het front, uiteinden binnen verlijmd (LT4). |
| HL8 | **Herhaalde bouwstenen** (n lades, n bakken): de stappen één keer, met "× n" en een tabel met de verschillen. |
| HL9 | **Dekkingstest.** Elk kartondeel komt in ten minste één bouwstap. Elk bekledingsvlak met papier staat in precies één bekleedstap. Elk scharnier, elke sluiting en elk lusje staat in een stap. Geen stap toont alleen het eindresultaat, behalve "Klaar". De test noemt elk ontbrekend item. |
| HL10 | **Volgorde in de PDF** (vanaf 0.6): voorblad → snijoverzicht grijsbord (met vel A5/A4) → per onderdeel (volgorde BV1): bouw-, scharnier-, bekleed- en lusjestappen → samenvoegstappen → Klaar (dicht en open) → aftekentekeningen grijsbord, één pagina per vel → papier → linnen → print 1:1. Elk onderdeel begint op een nieuwe pagina met een tussenkop ("Onderdeel: Lade (× 3)") en een kleine tekening van het onderdeel los. Het voorblad toont dicht en open (AZ4); lades open = 60 % uit; D7 open = kappen uit, klep open. |

**Teksten van de stappen (vanaf 0.6.1):**

| # | Regel |
| --- | --- |
| TX1 | De tekst van een stap volgt uit **stapsoort × vlaktype × onderdeel × eigenschappen** (heeft schotten, heeft lusje, heeft scharnieren, omgedraaid). Geen vaste zin per stapsoort. |
| TX2 | Een zin over schotten, lussen, lusjes of scharnieren staat er alleen als het onderdeel ze heeft. |
| TX3 | De werkwoorden passen bij het vlak: "binnenlinnen" → "Lijm het linnen over de spleet …", niet "Bekleed de buitenkant". Kraag → "kraag", niet "schot". |
| TX4 | Test: voor elke template en preset bevat geen staptekst het woord "schot" als het onderdeel geen schotten heeft; "binnen bekleden" bevat niet "buitenkant"; een kraagstap bevat niet "schot". |

### 20.2 Stappenbibliotheek per bouwsteen

Elke bouwsteen levert zijn stappen met tekening. Een template zet ze in volgorde (H15.4).

| Bouwsteen | Stappen |
| --- | --- |
| bak | karton snijden → skelet lijmen → linnen in de binnenhoeken → schuren → buiten bekleden → binnen bekleden |
| schotten | bekleden → (kruis: inkepen) → plaatsen, met vakdiagram |
| kast / platenrij | platen op linnen → hoeken 45° → omslag → binnenscharnieren → sluiting → binnenpapier |
| romp | als bak, plus tussenbodem en voorwand boven |
| lade | skelet → buiten → binnen → front → gleuf + lusje → passen + stopstrook |
| deksel | skelet → buiten → binnen → passen |
| sluiting | HL7 |

### 20.3 Tests

- Snapshot van het snijoverzicht voor O5 (3 lades): één tekening per uniek formaat, "× 9" bij lade voor/achter/front 158 × 40 (Q2).
- HL9 groen voor alle templates behalve de bakkentoren.
- Chitsu A: de stappen tonen de platen op het linnen, de hoeken van 45°, het binnenlinnen op S1 en S2, de pen met lipje en de lus.

### 20.4 Onderdelen (vanaf 0.6, N12)

Elke template levert zijn **onderdelen** (`onderdelen` in het resultaat van de kern): id, soort (bak, deksel, dekselbak, romp, kast, lade, kap, helft, deur, schaal, kraag, schotten), de blokken, de linnen scharnieren binnen het onderdeel, de plaats in het geheel en het aantal (herhaling). Daarnaast de **samenvoegingen**: welke onderdelen samenkomen en hoe (lijm, linnen, schuif, inzet).

| # | Regel |
| --- | --- |
| OD1 | Elke template levert zijn onderdelen. Elk blok hoort bij precies één onderdeel. Test: geen blok zonder onderdeel, geen blok in twee onderdelen. |
| OD2 | Een onderdeel wordt in zijn **eigen assenstelsel** getekend, los van de rest: zijn gesloten stand, op de tafel gezet (U5). Een kast ligt plat op het linnen (U8). |
| OD3 | Een **samenvoegstap** toont de betrokken onderdelen; het nieuwe onderdeel in de accentkleur, met een pijl van de losse plaats naar de eindplaats (verschoven met 40 % van zijn maat). |
| OD4 | De onderdelen per template staan in de tabel hieronder. |

| Template | Onderdelen (volgorde BV1) | Samenvoegen |
| --- | --- | --- |
| Doosje met kraag | bak, kraag, deksel | kraag in bak (lijm), deksel passen |
| Vakkenbak, Pennenbak | bak, schotten (vanaf 0.6.1: per segment, SC1), deksel | schotten plaatsen, deksel passen |
| Scharnierdoos | bak, kast, schotten | bak op kast (lijm), schotten |
| Clamshell | binnenbak, buitenbak, kast | binnenbak op K1, buitenbak op K3 |
| Clamshell met lade | romp, dekselbak, kast, lade × n | romp op K1, dekselbak op K3, lade passen |
| Kabinet | romp, kast, schotten, lade | romp op K1 (S10: na drogen sluiting), schotten, lade passen |
| Ladekast | romp, lade × n | lades passen |
| Chitsu A/B/C | kast | – |
| Bakkentoren (2×) | helft A, helft B, bak × n, (deksel) | bakken verlijmen (vanaf 0.6.1 ná helften binnen, N28), deksel passen |
| Ladekast met diagonale deuren | romp, deur × 2, middendriehoek, lade × n | deuren op romp (linnen), lades passen |
| Kubus – diagonale klep | bak, klep, kraag | kraag (vanaf 0.6.1 vóór de klep, GV4), klep (linnen) |
| Vleugelkubus | middenbak, schaal × 2 | schalen (linnen), sluiting |
| Molenwiek | romp (koker met kruisschot), lade × 4 | lades passen |
| Middenklep met kopkappen | binnendoos (met klep), kap × 2 | klep (linnen), kappen schuiven |
| Veelhoekbak | bak, (kraag), (deksel) | kraag, deksel passen |

### 20.5 Aanzicht van een stap (vanaf 0.6)

> **Vanaf 0.8:** AZ1, AZ2, AZ3 en AZ6 vervallen; zie H25 (KH1–KH5, BT, N37, N41). AZ4, AZ5 en AZ7 blijven.

Elke stap heeft een **aanzicht**: welke onderdelen de tekening toont, de stand (scharnier → 0 dicht … 1 open; lade → uitschuif 0 … 1), de kijkhoek (6 hoeken: boven-voor-rechts, boven-voor-links, boven-achter-rechts, boven-achter-links, onder-voor-rechts, onder-voor-links), omgedraaid (onderdeel 180° om de lengteas) en optioneel een doorsnede.

| # | Regel |
| --- | --- |
| AZ1 | **Kijkhoek automatisch**: kies uit de 6 kijkhoeken de hoek met het grootste zichtbare oppervlak van de blokzijden van het vlak (of van de nieuwe delen). Voorkeur per stapsoort (bouw: boven-voor-rechts); wijk alleen af als het vlak in de voorkeurshoek < 40 % zichtbaar is. Test: het vlak van de stap is voor ≥ 40 % van zijn oppervlak zichtbaar. |
| AZ2 | **Binnen bekleden**: het onderdeel staat open (alle eigen scharnieren op 1, lades 60 % uit). Kijk van boven in de bak. Is het vlak dan nog < 40 % zichtbaar: een doorsnede door de voorste wand. |
| AZ3 | **Deksel en klep binnen**: omgedraaid. De binnenkant ligt boven. De kop zegt "Deksel binnen bekleden (omgedraaid)". |
| AZ4 | **Open = één bron.** Voorblad, handleiding, 3D en templatekaart gebruiken dezelfde functie `standVan(r, t)` met dezelfde scharnierassen en hoeken. Test (OS1): voor elke template zijn de blokhoeken van het voorblad "open" gelijk aan die van de 3D-weergave met de schuif op 1 (tolerantie 0,01). |
| AZ5 | **Unieke kop per stap**: kop = stapsoort + onderdeel + vlak ("Deksel bouwen", "Deksel buiten bekleden", "Deksel binnen bekleden"). Twee stappen hebben nooit dezelfde kop, behalve bij herhaling (HL8). |
| AZ6 | **Code op het vlak** (N20): elk kartondeel in een bouw-, scharnier- of samenvoegstap toont zijn code op zijn grootste zichtbare zijde, in het vlak van die zijde geprojecteerd. Letter ≥ 1,6 mm; geen code als de zijde < 8 mm is. In een bekleedstap staat de code grijs op het skelet. |
| AZ7 | **Dunne platen blijven dun.** Een plaat heeft altijd dikte t, ook na draaien (een gedraaid blok blijft een gedraaid blok, geen omvattende doos). Test: voor elke plaat is de kleinste blokmaat = t in elke stand. |

### 20.6 Bouwvolgorde (vanaf 0.6, regel BV)

| # | Regel |
| --- | --- |
| BV1 | **Onderdelen eerst los.** Elk onderdeel wordt volledig gebouwd, bekleed en getekend (OD2) voordat het in een samenvoegstap aan het geheel komt. Clamshell met lade = romp → dekselbak → kast → romp en dekselbak op de kast → lade → lade passen. Ladekast = romp → lades → lades passen. |
| BV2 | **Volgorde per onderdeel:** 1. skelet lijmen · 2. scharnieren die onder sierpapier liggen · 3. buiten bekleden · 4. binnenscharnieren · 5. lusjes, lussen, lipjes en pennen · 6. binnen bekleden · 7. samenvoegen. |
| BV3 | **Lusje van een lade:** gleuf (6 + 1) in de voorwand van het skelet (stap 1) → buiten bekleden, papier bij de gleuf insnijden en naar binnen vouwen → lusje door de gleuf, uiteinden 15 binnen verlijmd → binnen bekleden (het papier dekt de uiteinden). Vervangt LT4. |
| BV4 | **Lus en lipje van een sluiting:** ná buiten bekleden, vóór binnen bekleden. De uiteinden liggen onder het binnenpapier (S8). |
| BV5 | **Scharnieren onder sierpapier:** het linnen komt vóór het sierpapier; het sierpapier loopt over het scharnier. Binnenscharnieren komen ná buiten bekleden en vóór binnen bekleden. |
| BV6 | **Volgordetest** (naast HL9): voor elk onderdeel geldt BV2. Voor elk lusje, elke lus en elk binnenscharnier: index(buiten bekleden) < index(item) < index(binnen bekleden). Voor elk scharnier onder sierpapier: index(scharnier) < index(buiten bekleden). De test noemt elke fout. |
| BV7 | De vaste stappenreeks per template vervalt. De reeks volgt uit de onderdelen (20.4), BV2 en de samenvoegingen. |

Bron voor BV3: in cartonnage maakt men eerst het lint aan het front vast en lijmt men daarna pas de binnenbekleding van de lade; ook bij een deksel gaat het lint door het gat, de uiteinden worden plat verlijmd en pas daarna komt de binnenplaat.

### 20.7 Templatekeuze (vanaf 0.6, N19)

De kaarten en de PDF-titels gebruiken vaste namen (i18n `template.*`): Doosje met kraag · Vakkenbak · Pennenbak · Scharnierdoos · Clamshell · Clamshell met lade · Kabinet · Ladekast · Chitsu A · Chitsu B – kleppen symmetrisch · Chitsu C – kleppen asymmetrisch · Bakkentoren – diagonaal open · Bakkentoren – vierkant open · Ladekast met diagonale deuren · Kubus – diagonale klep · Vleugelkubus · Molenwiek · Middenklep met kopkappen · Veelhoekbak. Codes (O1, D2 …) staan niet in de zichtbare namen; andere presets blijven te kiezen in het paneel van de template.

| # | Regel |
| --- | --- |
| TK1 | Bij hover (muis of focus) speelt de kaart **één keer** de beweging: dicht → open (0,8 s), 0,4 s stil, open → dicht (0,8 s). Geen lus. Een nieuwe hover speelt opnieuw. |
| TK2 | Beweging uit de kern (`standVan`, AZ4): deksels omhoog, kleppen en deuren draaien, lades 60 % uit, D7 eerst kappen uit en dan klep open, bakkentoren helften draaien. |
| TK3 | SVG-frames (24 per beweging) met de isometrie van de templatekaart, gemaakt bij de eerste hover en bewaard. Geen WebGL per kaart. |
| TK4 | `prefers-reduced-motion`: geen animatie; de kaart toont bij hover de open stand. |
| TK5 | Test (Playwright): hover op "Clamshell met lade" wisselt ten minste 10 frames en eindigt op het dichte frame; met reduced motion één wissel. |
| TN1 | Vanaf 0.8.2: een kaart toont alleen de tekening en de naam. Geen buitenmaat onder de kaart (plan 0.8.2, A). |
| TN2 | De tekening en de beweging bij hover (TK1–TK4) blijven. |
| TN3 | Test (Playwright): op geen enkele kaart staat een maat; elke kaart heeft een naam. |

### 20.8 Terminologie (vanaf 0.6, N18)

| # | Regel |
| --- | --- |
| TM1 | Alle teksten met karkas of korpus worden skelet of romp. Test: `nl.json` en `en.json` bevatten geen "karkas", "korpus", "carcass", "corpus". |
| TM2 | In de code wordt `korpus` → `romp` (ids van vlakken en delen: `korpus.buiten` → `romp.buiten`). Een opgeslagen toewijzing met de oude ids krijgt de nieuwe ids. Test: een bestand van 0.5 (O5, D2) opent met dezelfde kleuren. |
| TM3 | Het regeldocument gebruikt skelet, romp en kast (legenda); karkas en korpus staan alleen nog in H10. |
| TM4 | De naam "Ladekast" (template) blijft; dat is geen onderdeelnaam. |

### 20.9 Gebruiksvriendelijke bouwvolgorde (vanaf 0.6.1, regel GV)

Echte mensen bouwen deze dozen. Efficiëntie en handigheid gaan voor. BV1–BV7 blijven gelden; GV voegt deze regels toe.

| # | Regel |
| --- | --- |
| GV1 | **Groot vóór klein.** Bekleed een romp, bak of helft binnen in zo weinig mogelijk stukken, **vóór** er een inzet in komt. Een inzet = legplank, schot, kraag, tussenbodem. |
| GV2 | **Inzetten los** (N27). Een inzet wordt los bekleed (alle zichtbare zijden en de voorkant) en daarna in de al beklede gastheer gezet. De inzet is een eigen onderdeel. |
| GV3 | **Mal bij plaatsen.** Een stap die een inzet op hoogte zet, geeft een mal: een strook grijsbord met de vakhoogte. Tekst: "Zet een mal van <h> mm op de bodem; zet de legplank erop." De mal staat in de stuklijst bij "Hulpmiddelen". |
| GV4 | **Binnenwerk vóór samenvoegen.** Alles in een bak (schotten, kraag, binnenpapier) komt vóór de bak aan de kast, de toren of de romp vastzit. Uitzondering: wat pas na het passen bekend is (A10, "meet na"). **Uitzondering (N49):** een scharnier onder het papier. **Uitzondering (N51):** een bak zonder bodem (de dekselbak van O3) wordt binnen bekleed als hij op zijn plaat staat. |
| GV5 | **Gelijke delen in één reeks.** Gelijke onderdelen (n lades, n bakken, 2 deuren) doen elke stap samen (× n). |
| GV6 | **Droogtijd.** Elke stap heeft een droogtijd (kort: 10 min onder gewicht; lang: 24 uur). Na een lange droogtijd volgt, als het kan, een stap aan een ander onderdeel: "Laat drogen; ga intussen verder met <onderdeel>". |
| GV7 | **Minder stukken papier.** Per vlak het minste aantal stukken dat H2 toestaat. Test: het aantal stukken per template stijgt niet ten opzichte van 0.6.0 en daalt voor de ladekast en D2. |
| GV8 | **Minder omdraaien.** Opeenvolgende stappen aan hetzelfde onderdeel staan bij elkaar. Een onderdeel wordt niet opnieuw opgepakt na een samenvoeging, behalve voor GV4 (meet na). |
| GV9 | **Volgordetest** (naast BV6): GV1 (geen binnen bekleden ná het plaatsen van een inzet in die gastheer), GV2, GV4 en GV5. De test noemt elke fout. |

Bron: in cartonnage worden vakken en schotten los bekleed en pas daarna in de beklede doos gelijmd; binnen bekleden na het plaatsen van schotten geeft veel kleine stukken en slechte hoeken (H4: kraag los bekleed, daarna in de bak; H11.2 schotpapier).

**Ladekast en ladekast met diagonale deuren (N27):** romp = zijwanden, achterwand, bodem en top (geen legplanken) → romp buiten → romp binnen in één stuk → legplanken (× (n − 1)) los bekleed (beide zijden en de voorkant) → legplanken plaatsen met een mal (GV3), van onder naar boven → lades.

**Bakkentoren (N28):** helften skelet → scharnier (linnen) → helften buiten → sluiting (BV4) → **helften binnen** → bakken (× n): skelet → buiten → binnen → schotten → bakken verlijmen → deksel (D5). Correctie van plan 0.6, 6.9 (zie H10).

### 20.10 Melding "Map openen" na de PDF-export (vanaf 0.8.2, regel EM)

| # | Regel |
| --- | --- |
| EM1 | De melding is dezelfde als in StabApp Studio (plan 0.7.4, C): `src/gedeeld/ui/MapOpenen.svelte`, met `src/gedeeld/ui/plaats.ts`. |
| EM2 | Opslaan geeft het pad van het nieuwe bestand terug; `null` bij annuleren; `""` in de browser (geen pad). |
| EM3 | Na een geslaagde PDF-export staat de melding "Map openen in Verkenner?" met één knop "Openen" naast de knop van de handleiding in de kopbalk. |
| EM4 | "Openen": de melding sluit en Verkenner opent de map met het nieuwe bestand gekozen (opdracht `toon_in_verkenner`). |
| EM5 | De melding sluit met Esc, een klik buiten de melding en een nieuwe export. Geen sluiting op tijd. |
| EM6 | Geen melding bij annuleren, een mislukte export of zonder pad (browser). De melding "past niet" mag er tegelijk staan. |
| EM7 | Test (Playwright, Tauri nagebootst): melding naast de knop, "Openen" geeft het pad, annuleren geeft geen melding. |

## 21. Scharnieren tonen (vanaf 0.5, regel SZ)

| # | Regel |
| --- | --- |
| SZ1 | Schakelaar **"Scharnieren"** in de werkbalk van de 3D-weergave (icoon + sneltoets S). |
| SZ2 | Aan: het grijsbord wordt 35 % doorzichtig. Elk linnen scharnier wordt een vlakke strook in een vaste accentkleur. Buitenscharnier = vol; binnenscharnier = gearceerd. De draaias is een stippellijn. |
| SZ3 | Hover op een strook: "Binnenscharnier S1–P2 · linnen 36 × 210". Klik: de strook licht op en de lijst toont de bekleedstap. |
| SZ4 | Een legenda rechtsonder (buiten / binnen / as). |
| SZ5 | Knop "Half open" naast de schakelaar: zet de schuif open – dicht op 45°, zodat de scharnieren te zien zijn. |
| SZ6 | De stroken komen uit de kern (`linnenScharnieren: LinnenScharnier[]` in `TemplateResultaat`: platen, as, zijde, maat; plan 0.5 noemt het veld `scharnieren`, maar die naam is sinds 0.2 in gebruik voor de draaiassen van hoofdstuk 9). Dezelfde lijst geeft de stuklijst (linnen) en HL6. Elke spleet tussen twee platen heeft een scharnier; het linnen van de binnenscharnieren in de stuklijst is de som van de stroken. |

## 22. Aantal-velden (vanaf 0.5, N9)

- Een invulveld heeft een soort: maat, aantal of hoek. Een aantal is een heel getal met knoppen − / + en een eenheid als woord ("bakken", "lades", "vakken", "zijden"); nooit "mm".
- Aantal-velden staan in een eigen groep "Aantal", boven de maten.
- Test: geen aantal-veld toont "mm" (Playwright, alle templates).

## 23. Vouwreeks (vanaf 0.6, N11, U1)

### 23.1 Regels

> **Vanaf 0.8:** VR1–VR6 vervallen; zie H25.6 (recepten BR1–BR9). H23.2 (boom van panelen) blijft als rekenhulp (AR3).

| # | Regel |
| --- | --- |
| VR1 | Elke bekleedstap krijgt een **vouwreeks**: ten minste 3 inzetten (a, b, c …, hoogstens 6), in een kolom naast de hoofdtekening, zoals stap 5 van de kraagdoos. |
| VR2 | **Waarheidsgetrouw**: de inzetten gebruiken de contour, de vouwlijnen, de inkepingen en de hoekmarges van de echte uitslag (dezelfde P-code als de printpagina). Geen schema of vaste figuur. |
| VR3 | Elke inzet toont het skelet (grijs, met codes), het papier in de kleur van zijn paletrol, de vouwen van die fase met een pijl (draairichting) en de lijmvlakken gearceerd. Al gevouwen papier blijft zichtbaar. |
| VR4 | **Vellen in delen**: is het papier gesplitst (vel te klein, eigen papierformaat), dan toont de reeks elk deel en de naad of overlap als eigen fase ("c. tweede deel, 15 over het eerste"). |
| VR5 | Onder elke inzet één korte regel tekst (≤ 12 woorden), uit i18n. |
| VR6 | Test: elk vlaktype (H15.3) heeft een fasedefinitie; elke bekleedstap van elke template heeft ≥ 3 fases; elke fase verandert ten minste één vouw of één deel. |

### 23.2 Kern

De uitslag van het vlak wordt een **boom van panelen**: elk paneel is een polygoon, elke vouwlijn een rand tussen twee panelen. De wortel is het **lijmbasispaneel** (het paneel dat eerst op het karton gaat, bijv. de bodem). Elk paneel krijgt een doelhoek (90° voor een wand, 180° voor een omslag) en een fase. Elke fase geeft de 3D-polygonen van het papier na die fase (starre vouw om de vouwlijn). De tekening toont elke fase in de isometrie van de stap.

### 23.3 Fases per vlaktype

| Vlaktype | Fases |
| --- | --- |
| kruis (bak-buiten, bak-buiten-zonder-bodem, deksel-buiten) | a. papier plat, bodem van het skelet erop · b. lange wanden omhoog, flappen om de hoek · c. korte wanden omhoog, over de flappen · d. omslag naar binnen |
| strook rondom (bak-buiten bij methode strook, wand-3, veelhoek-buiten) | a. strook plat, beginlijn gemarkeerd · b. skelet rollen: wand 1 en 2 op de strook · c. rondom tot de overlap · d. onder inkepen en omslaan op de bodem · e. boven omslaan naar binnen |
| stuk per stuk | a. bodem · b. lange wanden met hoekflappen · c. korte wanden over de flappen · d. omslag |
| plaat (vrij-plaat, lade-front met frontplaat) | a. papier plat, plaat erop · b. hoeken afknippen met hoekmarge · c. lange zijden om · d. korte zijden om, hoekvouw ingestopt |
| kast / platenrij op linnen (kast-buiten) | a. platen op het linnen, spleten g · b. hoeken 45° met hm (N10) · c. omslag lange zijden · d. omslag korte zijden |
| binnen (binnen-kruis, kast-binnen, binnen-deksel, binnenbodem, binnenlinnen, schotpapier, kraag, lade-front zonder frontplaat) | a. vel ingelijmd · b. bodem of eerste wand plaatsen · c. de andere wanden in de volgorde van H15.4 |
| polygoon (bodem, deksel veelhoek, polygoondelen BK4) | a. papier plat, plaat erop · b. inkepingen op de bissectrice tot t van het hoekpunt (BK4) · c. elke tweede zijde om · d. de andere zijden om |
| schuine rand (deellijn, BK4) | a. papier plat · b. vouw langs de schuine rand · c. omslag |
| scharnierstrook (linnen) | a. strook gelijmd op plaat 1 · b. over de spleet op plaat 2 · c. scharnier proefvouwen |

### 23.4 Testwaarden

- Kraagdoos (P1 kruis): de reeks toont a. plat, b. omhoog, c. over de flap (zoals stap 5 tot 0.5), plus d. omslag.
- O2 kast buiten (linnen, P2): 4 fases; hoekknip op 45° met hm = 3,5 (t = 2).
- Veelhoekbak 8-hoek: strook buiten 425,9 lang, 5 fases, 8 V-inkepingen boven en onder zichtbaar.
- Een vel dat in 2 delen gesplitst is: de reeks heeft een fase "naad".

## 24. Grijsbord in vellen (vanaf 0.6, N17, N21, U1)

| # | Regel |
| --- | --- |
| GB1 | Standaard: vellen **A5, 148 × 210**. Een deel dat niet op A5 past (in geen van beide richtingen, met snijmarge en looprichting), gaat op **A4, 210 × 297**. Past een deel niet op A4: melding "Groter vel nodig voor <code>" en een vel op maat (het grootste eigen formaat waarop het past, anders de kleinste rechthoek om het deel). Looprichting van A5 en A4: langs de lange zijde (N21). |
| GB2 | Paneel **"Grijsbord"** (bij de stuklijst): lijst van beschikbare formaten, standaard A5 en A4. Knop "Formaat toevoegen": breedte × hoogte, naam, looprichting (standaard langs de lange zijde), optioneel een aantal op voorraad. Het ontwerp bewaart de gekozen lijst, zodat een bestand altijd met dezelfde indeling opent. |
| GB3 | Indeling over **meer vellen**. Doel 1: zo weinig mogelijk vellen; doel 2: kleine vellen eerst. Guillotine-sneden (rechte doorlopende sneden), looprichting volgens H5. Delen met dezelfde maat liggen bij elkaar. |
| GB4 | PDF: elk vel een eigen aftekenpagina "Grijsbord – vel 2 van 5 (A5, 148 × 210)", 1:1 als het op de pagina past. Het snijoverzicht krijgt een kolom "Vel". Het voorblad toont "Grijsbord: 4 × A5, 1 × A4, dikte t". |
| GB5 | Tests: kraagdoos standaard → aantal vellen en indeling (snapshot); een deel 200 × 160 gaat op A4; een deel 320 × 220 geeft de melding; met een eigen formaat 500 × 350 komt alles op één vel. |

**Vanaf 0.6.1 (N29, N30; GB3 vervalt, zie GB9–GB11):**

| # | Regel |
| --- | --- |
| GB6 | **Geen deel kwijt.** De indeling controleert of alle delen geplaatst zijn. Lukt de laatste indeling niet: één vel meer van het kleinste passende formaat en opnieuw. Test: voor elke template en preset staat elk deel uit de stuklijst op precies één vel. De kolom "Vel" heeft nooit "–". |
| GB7 | **Gedeelde snede** (N30). Tussen twee rechthoekige delen is de tussenruimte 0: de rand is één snee. Tussenruimte 2 alleen naast een polygoon (H19.1). De plaatsing zelf legt rechthoeken tegen elkaar. Vanaf 0.8.3: twee veelhoeken die samen (bijna) een rechthoek vormen, liggen tegen elkaar met één schuine snee (H5.1, SM). |
| GB8 | **Velrand.** Instelling "Velrand bijsnijden" (standaard 0, keuze 0 / 2 / 5): een rand die eerst recht gesneden wordt. Het snijoverzicht noemt hem. |
| GB9 | **Doelen**: 1. elk deel op een vel · 2. zo weinig mogelijk vellen van het gekozen formaat · 3. zo veel mogelijk gedeelde sneden (vanaf 0.8.3 ook de schuine, SM14) · 4. kleine vellen eerst in de lijst. |
| GB10 | **A4 alleen als nodig.** Eerst de delen die niet op A5 passen: zo weinig mogelijk A4. Vul de rest van die A4-vellen met andere delen. Daarna A5 voor wat over is. Een A4 alleen voor delen die op A5 passen, komt er niet. |
| GB11 | **Methode**: guillotine (rechte doorlopende sneden, H5). Meer volgordes (oppervlak, lange zijde, korte zijde, hoogte) en keuzeregels (beste korte zijde, beste oppervlak, beste lange zijde), beide richtingen met looprichting (A11). De beste volgens GB9. Gelijke delen in een blok met gedeelde sneden. Rekentijd < 300 ms per template, met een tijdslimiet. |
| GB12 | **Rest tonen.** Elk vel noemt het grootste restdeel (b × h) als "Rest (bruikbaar)". |
| GB13 | **Paneel Grijsbord**: keuze "Formaat" = A5 (A4 als nodig) (standaard) / A4 / een eigen formaat uit GB2. Met A4 gekozen: alle delen op A4. |

Testwaarden (t = 2, tussenruimte 0): ladekast standaard 13 × A5 (met A4 gekozen ≤ 6 × A4); clamshell met lade: alle delen op een vel, 4 × A4 voor de delen die niet op A5 passen (met A4 gekozen ≤ 7 × A4); LV1, LV2, LV3 naast elkaar met 2 gedeelde sneden; kraagdoos ≤ 4 × A5.

## 25. Beeldtaal van de handleiding (vanaf 0.8, N36–N47)

Bron: plan 0.8 ("Boxbuilder – plan 0.8 handleidingen, één handeling per beeld"). Dit hoofdstuk vervangt AZ1–AZ3 en AZ6 (H20.5) en VR1–VR6 (H23.1). Regelcodes: BT, KH, SH, WS, HM, RC, BR, SN, SU, OM, TV, LY, TS, BC.

### 25.1 Begrippen

Gebruik deze woorden in de code, de tests en de documenten. Gebruik geen synoniemen.

| Begrip | Betekenis |
| --- | --- |
| **Stap** | Een genummerde taak in de handleiding (bijv. "7. Kast buiten bekleden"). Een stap heeft één of meer beelden. |
| **Beeld** | Eén tekening in een kader, met een letter (7a, 7b …) en één zin. Eén beeld = één handeling. |
| **Handeling** | Wat de lezer in één beeld doet: plaatsen, schuiven, vouwen, lijmen, omdraaien, snijden, aandrukken, dichtklappen, controleren. |
| **Actiedeel** | Het deel (of de groep delen) dat in het beeld beweegt of bewerkt wordt. |
| **Gastheer** | Het deel waarop of waarin het actiedeel komt. |
| **Werkstukstaat** | Per stap: welke delen bestaan, waar ze staan, welke zijden bekleed zijn en met welk papier. |
| **Geest** | Een deel dat doorzichtig getekend is (lichte vulling, dunne lijn), zodat de lezer erachter kan kijken. |
| **Loep** | Een rond kader met een vergroting van een klein detail (bijv. 2:1), met een lijn naar zijn plaats. |
| **Recept** | De vaste reeks handelingen voor een soort stap (een bekleding, een skelet, een scharnier, een sluiting). |
| **Beeldmodel** | De gegevens van een beeld (camera, delen met hun rol, papier, pijlen, maten, symbolen, zin). Het beeldmodel is data. De tekening en de tests lezen hetzelfde beeldmodel. |

---

### 25.2 Beeldtaal

#### 25.2.1 Drie kanalen

Een beeld gebruikt drie kanalen. Elk kanaal heeft één betekenis. Een kanaal heeft nooit twee betekenissen.

| Kanaal | Betekenis | Waarde |
| --- | --- | --- |
| **Vulkleur** | Het materiaal | Karton `#cfccc4` (grijsbord). Papier en linnen: de kleur uit het palet. Elke zijde heeft de kleur van haar bekleding volgens de werkstukstaat. |
| **Contour** | De handeling: "dit deel" | Actiedeel: contour 0,6 mm in de actiekleur, met een witte rand van 0,3 mm erbuiten. Andere delen: lijn 0,2 mm `#333`. |
| **Arcering** | Lijm | Lijnen onder 45°, 0,15 mm, afstand 1,2 mm, kleur lijm. Alleen op het vlak waar de lezer lijm aanbrengt. |

#### 25.2.2 Regels

| # | Regel |
| --- | --- |
| BT1 | **Actiekleur** `#e8590c` (oranje). Ligt een papierkleur van het palet binnen ΔE 25 (CIEDE2000) van de actiekleur, dan gebruikt de hele PDF `#1971c2` (blauw). Eén actiekleur per PDF. |
| BT2 | **Lijmkleur** `#2b8a3e` (groen). Zelfde regel: binnen ΔE 25 van een papierkleur → `#7048e8` (paars). Eén lijmkleur per PDF. |
| BT3 | **Contrast papier en karton.** Ligt een papierkleur binnen ΔE 12 van de kartonkleur, dan krijgt dat papier een fijn stippelpatroon (0,15 mm stippen, afstand 1,5 mm). Zo ziet de lezer altijd: bekleed of niet. |
| BT3a | **Vouwkarton** (besluit 0.8.7, STOP 3, blinde lezer J-9). Vouwkarton (de inzet, H29) in een kleur binnen ΔE 12 van de kartonkleur krijgt geen stippen maar fijne streepjes: 0,7 mm lang, 0,15 mm dik, afstand 1,5 mm, om de rij 0,75 mm verschoven. Papier houdt de stippen van BT3. Zo leest papier met stippen niet als vouwkarton. |
| BT4 | **Linnen** heeft de kleur van zijn paletrol (N34), in alle beelden. Geen vaste kleur `#3b4f7a`. Linnen krijgt een patroon van fijne kruislijnen (weefsel), zodat het van papier te onderscheiden is. |
| BT5 | **Geest:** vulling in de eigen kleur met dekking 0,12; lijn 0,2 mm `#8a8a8a`. Een beeld met een geest heeft rechtsboven het symbool "doorzichtig". |
| BT6 | **Pijlen** in de actiekleur, 0,5 mm, met een gevulde punt van 2,5 mm. Soorten: rechte pijl (verplaatsen), boogpijl om een as (vouwen, klappen), dubbele zigzag (aandrukken, wrijven), ronde pijl met "180°" (omdraaien), en (bouwplan 0.8.6, MH9) een rechte pijl met een punt aan beide einden, ten minste 16 mm (heen en terug schuiven; de schuifbak). Een pijl begint aan het actiedeel en eindigt op het doel. |
| BT7 | **Richtlijnen:** bij plaatsen lopen dunne streeplijnen (0,15 mm, actiekleur, 1 / 1) van 2 tot 4 hoeken van het actiedeel naar dezelfde hoeken op het doel. Zo ziet de lezer de precieze plaats. |
| BT8 | **Maatlijnen** zwart, 0,15 mm, getal 3 mm hoog. Alleen een maat die de lezer nodig heeft voor deze handeling (aanslag, uitsteek, spleet, overlap, mal). |
| BT9 | **Fout-beeld (✗)** alleen voor een valkuil uit de lijst in H25.6 (start: lijm op de verkeerde kant van het papier; looprichting dwars). Het fout-beeld is klein (de helft van een beeld), met een rood ✗ en naast het goede beeld met een groen ✓. |
| BT10 | **Tafel.** Elk beeld heeft een tafelvlak: een lichte rechthoek `#f4f2ee` onder het werkstuk, zonder tekst; waar voor is, toont de oriëntatiekubus linksonder (STOP 1: geen "VOOR" meer in elk beeld). |
| BT11 | **Oriëntatiekubus.** Elk beeld heeft linksonder een kubus van 6 mm. De zijde "V" (voor) en de zijde "B" (boven) zijn gemarkeerd. Na "Draai om" staat "B" onder; dat is te zien. |
| BT12 | **Eén plaatsing voor de teksten op de delen** (plan 0.8.1, P5, O17). De codes en de labels komen na alle vlakken: geen vlak ligt over een tekst. Eerst de codes, dan de labels. Raakt een tekst een andere tekst of een pijl, dan schuift zij binnen haar vlak: boven, onder, links, rechts. Past een label nergens, dan vervalt het. Een code vervalt niet: zij blijft op het midden van haar vlak. |
| BT12a | **Geen tekst op een bedekt stuk** (plan 0.8.1, P7, blinde lezer). Een code of een label staat alleen op een stuk dat op die plaats te zien is. Ligt er karton van een ander deel vóór het midden van het stuk, dan komt de tekst op het grootste stuk van het deel dat wel te zien is. Is geen stuk te zien, dan krijgt het deel in dit beeld geen tekst. Vast papier op de plaat bedekt de code van de plaat niet; een geest en een doorzichtig deel bedekken niet. |
| BT13 | **Naam bij het actiedeel zonder code** (plan 0.8.1, P7, blinde lezer). Heeft het actiedeel geen code op de tekening, dan krijgt het een naam: een vel zijn P-code ("P4", zoals in de zin), een strook "strook", de band van de sluiting "band", het lusje "lusje", het lipje "lipje". De naam staat op het grootste zichtbare stuk van het deel als hij daar past en geen andere tekst raakt; anders ernaast, met een dunne lijn in de actiekleur naar het deel. De naam blijft binnen het kader. Een actiedeel met een code (een plaat) krijgt geen naam. |

#### 25.2.3 Symbolen

Een vaste set, in `teken/symbolen.ts`. Geen ander symbool zonder een regel in H25.

| Symbool | Betekenis |
| --- | --- |
| Penseel met arcering | Lijm aanbrengen |
| Twee zigzagpijlen | Aandrukken, wrijven met het vouwbeen |
| Ronde pijl "180°" | Werkstuk omdraaien |
| Klok + gewicht | Drogen (kort: "10 min"; lang: "24 u") |
| Mes | Snijden |
| Winkelhaak | Controleren of het haaks is |
| Liniaal met een vinkje | Meet na (besluit 0.8.7, STOP 3, blinde lezer H-1: was ⟲; dat las als "omdraaien"). In de onderdelenlijst blijft het teken ⟲ achter een maat staan (tekst). |
| Oog met streeplijn | Doorzichtig getekend (geest) |
| × n | Herhaal voor n gelijke delen |
| Potlood met een stip | Merk met potlood: een teken zetten (bouwplan 0.8.6, MH9; Magneetdoos: de stip op de magneet) |
| Staande streeplijn met een halve ellips en een punt | Halve slag draaien, om de staande as (MH9; de tweede lus van een losse bak). Niet hetzelfde als "omdraaien" (op de kop). |

MH9 (bouwplan 0.8.6): de twee laatste symbolen en de dubbele pijl (BT6) staan alleen in de legenda van een handleiding die ze gebruikt. Zo blijft de legenda van de andere kaarten gelijk (G1).

---

### 25.3 Kijkhoek, oriëntatie, schaal en loep

| # | Regel |
| --- | --- |
| KH1 | **Alleen van boven.** De camera is een van de vier kijkhoeken "boven-…" (N37). `onder-voor-rechts` en `onder-voor-links` verdwijnen uit `KIJKEN`. Een test faalt als een beeldmodel een andere camera heeft. |
| KH2 | **Werkstuk draait, camera blijft.** Moet de lezer aan de onderkant of de binnenkant van een omgekeerd deel werken, dan heeft de stap een beeld "Draai om" (symbool 180°, de as van de draaiing getekend). In de beelden daarna ligt het deel omgedraaid op de tafel. De oriëntatiekubus toont dat. Dit vervangt `omgedraaid` zonder melding (AZ3). |
| KH3 | **Eén camera per onderdeel.** Alle beelden van een onderdeel (skelet, bekleden, scharnieren, sluiting) hebben dezelfde camera. De keuze: de camera "boven-…" waarin de som van de zichtbaarheid van alle actiedelen van dat onderdeel het grootst is (met geest, KH5). Bij gelijke waarde: `boven-voor-rechts`. Een samenvoeging heeft de camera van de gastheer. |
| KH4 | **Tweede beeld van een andere kant.** Haalt een actiedeel minder dan 60 % zichtbaarheid (ook met geest), dan krijgt de stap een extra beeld van de tegenovergestelde camera ("boven-achter-…"). Titel: "Zelfde handeling, van achter gezien". De oriëntatiekubus toont de draaiing. |
| KH5 | **Geest in plaats van weglaten.** Elk deel dat meer dan 15 % van de geprojecteerde oppervlakte van het actiedeel of van het doelvlak bedekt, wordt een geest (BT5). Het actiedeel en het doelvlak zijn nooit een geest. `doorsneden()` en `doorsnede` verdwijnen. |
| SH1 | **Eén schaal per onderdeel** (N43). De schaal komt uit de grootste omhulling van het onderdeel in al zijn beelden (ook met het papier plat ernaast). Alle beelden van het onderdeel gebruiken die schaal. |
| SH2 | **Een samenvoeging** heeft één schaal voor al haar beelden, uit de omhulling van de begin- en de eindstand. |
| SH3 | **Loep.** Is het actiedeel of de belangrijkste maat in het beeld kleiner dan 8 mm op papier (korte zijde), dan krijgt het beeld een loep: diameter 30 mm (SH3c; was 45 mm), vergroting 2:1, 3:1 of 4:1 (de kleinste die 8 mm haalt), een dunne lijn naar de plaats, de vergroting in de rand ("3:1"). Voorbeelden: linnen strook, spleet j, overlap op K2, lusje, pen, sneden van de lus. |
| SH4 | **Schaal op de pagina.** Rechtsonder op elke stappagina: "Schaal 1:n" voor de beelden van die pagina. Op de pagina "Nodig" (LY3) staan de delen op een vaste schaal met een schaalbalk van 50 mm. |

---

### 25.4 Werkstukstaat

| # | Regel |
| --- | --- |
| WS1 | **Nieuwe functie** `werkstukStaat(o, r, stappen): Staat[]` in `kern/instructie/werkstuk.ts`. Per stap (vóór en na): de bestaande blokken, hun matrix, hun stand, en per zijvlak (blok-id + index uit `vlakkenVan`) het materiaal: `karton`, of `{ papier: rol-id, vlak: vlak-id, stap: n }`. |
| WS2 | **Eén bron.** Na een bekleedstap van vlak v zijn alle zijvlakken van `vlakIndexen(v)` bekleed met het papier van v. Na een scharnierstap is de strook een blok met materiaal linnen. Na een sluitingstap bestaan pen, lus en lipje. |
| WS3 | **Elk beeld leest de staat.** Een beeld van stap n toont de staat vóór stap n plus de handeling. Het eindbeeld van stap n is gelijk aan de staat na stap n. |
| WS4 | **Voorblad en Klaar** tonen de staat na de laatste stap: alle papier en linnen in kleur (dicht en open). |
| WS5 | **Test:** voor elke template en preset: een zijvlak dat in stap k bekleed is, heeft in elk beeld van stap > k de kleur van zijn papier (behalve als het geest is: dan dezelfde kleur, met lage dekking). |

---

### 25.5 Handelingsmodel (samenvoegen)

#### 25.5.1 Gegevens

```ts
// kern/instructie/handeling.ts
type HandelingSoort =
  | "plaatsen"      // van boven neerzetten op een contactvlak
  | "schuiven"      // horizontaal in een vak of tegen een aanslag
  | "dichtklappen"  // om een scharnieras
  | "omdraaien"     // het werkstuk 180° om een horizontale as
  | "lijmen"        // lijm op een vlak (arcering)
  | "vouwen"        // papier of linnen om een vouwlijn
  | "aandrukken"    // wrijven, vouwbeen
  | "snijden"
  | "controleren";  // haaks, passen, meet na

interface Handeling {
  soort: HandelingSoort;
  actie: string[];            // blok-ids van het actiedeel (met alles wat er al aan vastzit, HM3)
  gastheer?: string[];        // blok-ids
  richting?: Vec3;            // eenheidsvector (plaatsen, schuiven)
  afstand?: number;           // mm, begin → eind
  as?: { punt: Vec3; richting: Vec3; hoek: number }; // vouwen, klappen, omdraaien
  lijm?: { blok: string; index: number }[];          // zijvlakken met arcering
  aanslag?: { van: Vec3; naar: Vec3; maat: number; naam: string }[]; // maatlijnen (uk, mal, spleet)
  stand?: Stand;              // stand van de gastheer in dit beeld (HM4)
  zin: Tekst;                 // TS1–TS4
}
```

#### 25.5.2 Regels

| # | Regel |
| --- | --- |
| HM1 | **Contactvlak.** In de eindstand zoekt `contactVlakken(actie, rest)` alle paren zijvlakken die elkaar raken: tegengestelde normaal (cos < −0,999), in hetzelfde vlak (≤ 0,1 mm), overlap > 1 mm². |
| HM2 | **Richting uit een vrije baan.** Kandidaten voor de richting: de normalen van de contactvlakken van de gastheer, van het actiedeel af gezien (dus de richting waarin het actiedeel weg kan). Volgorde van voorkeur: 1. omhoog (+y: de lezer zet het deel van boven neer); 2. de richting van een open zijde van de gastheer (een vak, een lade-opening, de open kant van een helft); 3. de andere normalen. Voor elke kandidaat: veeg het actiedeel over afstand d (HM5) en controleer met `kern/botsing.ts` dat het geen ander blok raakt. De eerste vrije kandidaat wint. Geen vrije baan: harde fout "geen vrije baan voor <samenvoeging>" in test en export. |
| HM2b | **Band is geen hindernis** (plan 0.8.1, P7, O5): het lipje met de pen en de lus van een sluiting zijn van linnen band en buigen opzij. Is er voor een bak in zijn helft (bakkentoren, 6.3) geen baan die ook de band vrij laat, dan tellen zij niet als hindernis. In de tekening blijven zij op hun plaats. |
| HM3 | **Wat vastzit, beweegt mee.** Het actiedeel = de blokken van het nieuwe onderdeel plus alle blokken die in eerdere samenvoegingen aan dat onderdeel zijn vastgezet (transitieve sluiting). Voorbeeld: romp + schot SK (o4 st. 11). |
| HM4 | **Stand van de gastheer per soort.** `plaatsen` op een kast met scharnieren: de kast plat open op de tafel (alle platen in één vlak, scharnieren op 180° of de vlakke stand). `dichtklappen`: begin open (zoals de vorige stap), eind dicht, met tussenbeelden op 90° als de hoek > 120°. `schuiven` van een lade: de lade vóór haar eigen vak, op de as van het vak, daarna helemaal in (stand 0). Een kap van D7: de klep dicht. Een template mag een andere stand opgeven met een reden in de code. `samenStand()` verdwijnt. |
| HM5 | **Afstand.** Beginstand = eindstand + richting × d, met d = max(15, 0,5 × de maat van het actiedeel langs de richting), en groot genoeg zodat de omhullingen niet overlappen + 5 mm. |
| HM6 | **Doelvak markeren.** Bij `schuiven` in een vak (lade, kap): het vak krijgt een contour in de actiekleur (streeplijn) en het nummer van de lade. Bij n lades: n beelden "Lade k in vak k", of één beeld met alle lades als ze gelijk zijn, met de nummers. |
| HM7 | **Drie beelden per samenvoeging met lijm.** a. lijm op het contactvlak van de gastheer (arcering, symbool penseel) · b. het actiedeel boven of vóór zijn plaats, richtlijnen (BT7), pijl, aanslagmaten · c. op zijn plaats, aandrukken (zigzag), droogsymbool. Bij `schuiven` zonder lijm: twee beelden (b, c). |
| HM8 | **Aanslag uit de geometrie.** Een contactvlak dat geen lijm krijgt, maar de plaats bepaalt (tegen de rug, tegen een wand), wordt een aanslag: maatlijn 0 met het woord "tegen …". Een afstand tot een rand (uitsteek uk, mal) wordt een maatlijn met het getal. De template geeft de naam van de maat; de waarde komt uit de geometrie. |
| HM9 | **Mal (GV3).** Bij een legplank: de mal staat getekend op de bodem van het vak (grijs, met de maat), de legplank erop. Na het plaatsen: beeld "Haal de mal weg". |

#### 25.5.3 Testgevallen (standaardmaten van elke kaart)

- **o2 st. 10 "Bak op de kast"**: kast plat open; beeld b: bak.min.y > K1.max.y; de voetafdruk van de bak (x, z) ligt binnen K1 met de uitsteek uk aan de voorkant en de rug als aanslag; beeld c: bak.min.y = K1.max.y (± 0,05). Richting = (0, −1, 0) van begin naar eind.
- **o3 st. 10, o3a st. 10, o4 st. 11 "Romp op K1"**: zoals o2; bij o4 beweegt SK mee (HM3).
- **o2 st. 11 / o3 st. 11 "Klap de kast dicht"**: begin open, eind dicht, tussenbeeld 90°; boogpijl om de as K1–K2.
- **Bakkentoren st. 13, D5 st. 12, app-export 3 lagen "Bakken verlijmen"**: per laag een beeld; elke bak komt van de open kant van zijn helft (of van boven als die baan vrij is); geen botsing in de hele baan; eindstand = de hoogte uit `r.lagen` (y0).
- **D2 st. 18, D6 st. 9, o3 st. 16 lades**: elke lade vóór haar eigen vak, vak gemarkeerd met het nummer, eind: lade helemaal in.
- **D7 st. 12 "Kappen schuiven"**: middenklep dicht; kappen van de kop naar het midden.
- Voor alle 30 samenvoegstappen van de 19 kaarten: 0 botsingen in de baan, 0 bewegingen tegen de richting in (analyse: 7 van 30).

---

### 25.6 Recepten per soort stap

Een recept is data: een lijst handelingen met rollen. De zin en het beeld komen uit hetzelfde recept. Geen vaste tekstlijst per index.

#### 25.6.1 Skelet bouwen

| # | Regel |
| --- | --- |
| RC1 | **Bouwrecept uit de geometrie.** De plaat die het grootste contact met de tafel heeft, ligt eerst (bodem). Daarna komen de delen die de bodem raken, per code, langste eerst (B vóór C). Daarna de delen die alleen wanden raken (dak, schuine plaat). |
| RC2 | **Beelden:** a. bodem op de tafel · per code: lijm op de rand (arcering op de smalle zijde van de wand die de bodem raakt) en de wand(en) op hun plaats met richtlijnen (HM7, zonder apart lijmbeeld als de lijm op de wand zelf zit) · laatste: controleren met de winkelhaak. Gelijke wanden (2 × B) in één beeld. |
| RC3 | **Volgorde en aanslag uit het regeldocument** (H1: lange wanden over de kopse kanten van de korte wanden) staan als maatlijn of als aanslag in het beeld. |

#### 25.6.2 Bekleden (vervangt VR1–VR6)

| # | Regel |
| --- | --- |
| BR1 | **Panelen met een rol.** De uitslaggenerator (`kern/bekleding/uitslagen.ts`, `vormen.ts`) geeft elk paneel een rol: `bodem`, `langeWand`, `korteWand`, `flap`, `omslag`, `plaat`, `rug`, `strook`, `overlap`, `inkeping`. De generator maakt de panelen zelf, dus hij kent de rol. `panelen()` in `vouwreeks.ts` zoekt de rol niet meer uit de geometrie. |
| BR1a | **Het label van een paneel** (plan 0.8.1, P5; V7, O17). Een hoofdpaneel is een paneel dat op een plaat komt (bodem, wand, plaat, strook, klep). Een vel met één hoofdpaneel: geen label op dat paneel (het vel heeft zijn code in de zin en in "Nodig"). Een vel met meer hoofdpanelen (een kruis, een strook, het vel van een kast): het label is de plaat waar het paneel op komt: "op A", "op B" (de code die op de plaat staat). Een paneel dat al op zijn plaat ligt, heeft geen label. Flappen en omslagen houden hun naam tot ze geplakt zijn. |
| BR2 | **Recept per vlaktype.** Elk vlaktype (H15.3) heeft een recept: een lijst handelingen op rollen. Voorbeeld `bak-buiten` (kruis): 1. vel plat, lijmkant boven, lijm (arcering) · 2. zet de bak met de bodem op het vel, op de merktekens (richtlijnen naar de hoeken van het bodempaneel) · 3. vouw de lange wanden omhoog (boogpijlen) · 4. vouw de flappen om de hoek · 5. vouw de korte wanden omhoog · 6. vouw de omslag naar binnen en druk aan. Een recept heeft geen opvulstap. |
| BR3 | **Recepten in 0.8:** kruis (bak buiten, deksel buiten), strook rondom (met overlap op een hoek), binnen-kruis, binnen stuk per stuk, kast plat (platen op het linnen, spleten, hoeken, omslag), plaat met omslag (legplank, front, vrije plaat), schot, polygoon, veelhoek-kraag (VK4), binnenlinnen, kast binnen (plaat per plaat). Elk vlaktype in `VOUWSOORT` heeft een recept. Test: geen vlaktype zonder recept. |
| BR4 | **Eerste beeld: het vel.** Het eerste beeld van een bekleedstap is het echte vel (de uitslag, zelfde P-code als de printpagina), plat op de tafel, op de schaal van het onderdeel (SH1). De panelen hebben hun rolnaam in kleine letters ("bodem", "lange wand"). Dezelfde namen staan op de 3D-panelen in de volgende beelden. Dit vervangt het losse detail "Uitslag P…" (R22). |
| BR5 | **Papier nooit door karton.** In elk beeld ligt elk paneel op of buiten het karton. Test: geen punt van papier meer dan 0,05 mm binnen een kartonblok (`afstand()` in `vouwreeks.ts` geeft al de diepte). |
| BR6 | **Binnen bekleden.** Het vel gaat niet "zwevend boven de bak". Beelden: a. vel plat, lijm · b. het vel losjes voorgevouwen (wanden van het vel op de hoek waarbij het vel juist door de opening past, min. 2 mm vrij), boven de opening, pijl omlaag; de voorste wanden van de bak zijn geest · c. bodem aandrukken · d. lange wanden aandrukken · e. korte wanden aandrukken. De voorvouwhoek komt uit een berekening (vrij van het karton), niet uit een vaste lift. |
| BR7 | **Elk beeld verandert iets.** Twee opeenvolgende beelden met dezelfde staat bestaan niet. Twee beelden met dezelfde zin in één stap bestaan niet. |
| BR8 | **Gedeelde vellen.** Heeft een vlak meer vellen (P4, P5, P6), dan heeft elk vel zijn eigen beelden met zijn P-code en zijn plaats. Geen "deel 2/3/4 (spiegel) erbij". |
| BR9 | **Aantal beelden.** Geen maximum van 6 en geen minimum van 3 meer. Het recept bepaalt het aantal. Een stap met meer dan 6 beelden loopt door op de volgende pagina (LY5). |

#### 25.6.3 Linnen scharnieren

| # | Regel |
| --- | --- |
| SN1 | **Strook als vel, niet als blok.** Een strook is een dun vel (dikte 0,3 in de tekening) met een vouwlijn op de as van de spleet. |
| SN2 | **Recept buitenscharnier (platen plat):** a. platen op de tafel met spleet j, maatlijn j (loep als j < 8 mm op papier) · b. lijm op de strook (arcering), strook boven de spleet, de middellijn van de strook boven het midden van de spleet, maten "15 · j · 15" · c. strook neerleggen en aandrukken, ook in de spleet (zigzag) · d. proefvouwen: de plaat 90° omhoog (boogpijl), de strook volgt. |
| SN3 | **Recept scharnier tussen staande delen** (bakkentoren helften, D-templates): de delen in de stand waarin de lezer werkt (meestal dicht, naast elkaar), de camera van het onderdeel; de strook verticaal over de ribbe; beelden zoals SN2 b–d. De strook staat op de ribbe die het scharnier vormt, niet op een dak of een andere groep (R11). |
| SN4 | **Binnenscharnieren met overlap.** Overlappen twee stroken op een plaat (o2: 2 × 33 op een rug K2 van 26,5 → overlap 3,5), dan: K2 blijft zichtbaar (de stroken met dekking 0,7), een loep met de maat van de overlap, en de volgorde: eerst strook K1–K2, dan strook K2–K3 erover. |
| SN5 | **Test:** elke strook ligt in zijn eindbeeld binnen 0,1 mm op beide platen; de middellijn ligt binnen 0,5 mm van het midden van de spleet; geen strook "los boven". |

#### 25.6.4 Sluiting en lusje

| # | Regel |
| --- | --- |
| SU1 | **Geometrie.** `sluiting3d.ts` maakt ook: de twee sneden van de lus (lijnen op de plaat), de lus als gebogen band (3 segmenten: door snede 1, over de plaat, door snede 2), het lipje en de pen op de plaat (geen zwevende pen, R17). |
| SU2 | **Recept sluiting:** a. sneden aftekenen en snijden (mes, maten: afstand sneden, lengte snede) · b. band door de sneden halen (lus, hoogte als maat) · c. band aan de binnenkant vastlijmen · d. lipje met pen aan de andere plaat lijmen (vrije lengte als maat) · e. proef: lus over de pen. Loep bij elk detail < 8 mm. |
| SU3 | **Recept lusje:** a. plaats op het front (maat) · b. snede · c. lusje door de snede, aan de binnenkant vastlijmen. |

#### 25.6.5 Omdraaien

| # | Regel |
| --- | --- |
| OM1 | Een recept dat aan de onderkant of de binnenkant van een omgekeerd deel werkt, begint met een beeld `omdraaien` (KH2). Na het werk volgt, als de volgende stap het nodig heeft, een beeld "Draai terug". |

---

### 25.7 Tekenvolgorde

| # | Regel |
| --- | --- |
| TV1 | **BSP-boom.** `teken/bsp.ts` zet alle zijvlakken (blokken, papier, linnen, geesten) in een BSP-boom en tekent van achter naar voor, met splitsing van vlakken die elkaar snijden. Dit vervangt `tekenvolgorde()` en de "drager"-regels in `tafereel.ts` (R15). Aantal vlakken per beeld < 3000: de rekentijd blijft klein. |
| TV2 | **Papier op een zijvlak** krijgt een verschuiving van 0,05 mm langs de normaal (naar buiten), zodat het altijd vóór zijn karton ligt. |
| TV3 | **Orakeltest.** Het raster van `zichtbaarheid()` (z-buffer) is het orakel. Voor elk beeld van elke kaart: op 2000 punten is het vlak dat de BSP-volgorde bovenaan tekent, gelijk aan de winnaar van de z-buffer, in ≥ 99,5 % van de punten. Randen tellen niet (een punt binnen 0,3 mm van een rand slaat de test over). |

---

### 25.8 Opmaak van de pagina

A4 liggend (297 × 210). Tekst ten minste 2,8 mm (8 pt); zinnen bij beelden 3,2 mm (9 pt).

```
┌──────────────────────────────────────────────────────────────────────┐
│ [7]  Kast buiten bekleden              Onderdeel: Kast   [locator]    │ kop 22 mm
├──────────────┬───────────────────────────────────────────────────────┤
│ NODIG        │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐    │
│ K1 K2 K3     │  │ 7a           │ │ 7b           │ │ 7c           │    │
│ (mini, 1:4)  │  │   beeld      │ │   beeld      │ │   beeld      │    │
│ ● Linnen P7  │  │              │ │              │ │              │    │
│ lijm, vouw-  │  └──────────────┘ └──────────────┘ └──────────────┘    │
│ been         │   zin 7a           zin 7b           zin 7c             │
│              │  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐    │
│ ⏱ 24 u       │  │ 7d           │ │ 7e           │ │ 7f           │    │
│              │  └──────────────┘ └──────────────┘ └──────────────┘    │
│              │   zin 7d           zin 7e           zin 7f             │
├──────────────┴───────────────────────────────────────────────────────┤
│ voet: naam · pagina · Schaal 1:3 · legenda-sleutel                    │
└──────────────────────────────────────────────────────────────────────┘
```

| # | Regel |
| --- | --- |
| LY1 | **Kop** (22 mm): stapnummer in een zwart vak (12 × 12, cijfer wit 8 mm), kop (6 mm, vet), "Onderdeel: <naam>" (3,4 mm), rechts een locator: het hele werkstuk klein (30 × 18), het onderdeel in de actiekleur, de rest geest. |
| LY2 | **Kolom "Nodig"** (links, 58 mm breed) alleen op de eerste pagina van een stap: de kartondelen met code, naam, aantal en maat en een mini-tekening op de vaste schaal (SH4); het papier met een kleurstip, rol en P-code; linnen; hulpmiddelen (mal, gewicht, vouwbeen); de droogtijd met het symbool. Op een vervolgpagina is de kolom er niet; de beelden worden breder. |
| LY3 | **Raster van beelden** (rechts). Aantal beelden op de pagina → raster: 1 → 1 × 1 (225 × 160); 2 → 2 × 1 (110 × 160); 3 → 3 × 1 (73 × 150); 4 → 2 × 2 (110 × 75); 5–6 → 3 × 2 (73 × 75). Onder elk beeld de zin (ten hoogste 2 regels, 3,2 mm). De letter (7a) staat linksboven in het beeld, vet 4 mm. |
| LY4 | **Grootte.** Een beeld is ten minste 70 × 70 mm. Past dat niet, dan gaat het volgende beeld naar een nieuwe pagina. |
| LY5 | **Vervolg.** Heeft een stap meer dan 6 beelden, dan volgt een pagina "7. Kast buiten bekleden (vervolg)" met de beelden 7g … Het stapnummer blijft gelijk. |
| LY6 | **Voet:** naam, pagina "n van m", schaal, en een kleine legenda-sleutel (actiekleur = "doe dit", arcering = "lijm", geest = "doorzichtig"). |
| LY7 | **Legenda-pagina** (N46) na het voorblad: alle kanalen (3.1), alle symbolen (3.3), een voorbeeld van een geest, een loep, een richtlijn en de oriëntatiekubus. Op de schaal van een echt beeld. |
| LY8 | **Karton snijden** (stap 1): verwijst naar het snijoverzicht en toont de delen in de kartonkleur, met dezelfde codes en dezelfde schaal als het snijoverzicht (R20). |
| LY9 | **Samenvoegstap met vakdiagram** (schotten plaatsen, SC5): het vakdiagram vervangt de kolom "Nodig" niet; het staat als eerste beeld (beeld a) op beeldgrootte. |

---

### 25.9 Teksten bij de beelden

| # | Regel |
| --- | --- |
| TS1 | **Eén zin per beeld**, gebiedende wijs, werkwoord eerst, ten hoogste 15 woorden. Vorm: werkwoord + actiedeel + plaats (+ maat). Voorbeeld: "Zet de bak op K1, tegen de rug, 3 mm van de voorrand." |
| TS2 | **De zin komt uit de handeling:** `zin` = sleutel per `HandelingSoort` + rol van het actiedeel + rol of code van de gastheer + aanslagmaten. Geen vaste lijst per index. |
| TS3 | **De zin noemt wat het beeld toont.** Test: elk actiedeel met een contour staat in de zin (code of rolnaam); elke maatlijn in het beeld staat in de zin of in de kolom "Nodig". |
| TS4 | **Geen interne namen** (R18). Test op de tekst van elke PDF: geen woord dat past op `/\b(onderdeel|vlak|laag|samen|tstap|huitleg|hkop)\.[\w.]+/`, `/\b[a-z]+[A-Z]\w*\.(buiten|binnen)\b/`, `/\bbak\d+\b/` of een andere sleutel uit `nl.json`. Exemplaren krijgen een naam uit een sleutel met een getal: "Bak 2", "Lade 3", "Laag 2 (helft B)". |
| TS5 | **Taal:** korte zinnen, actieve vorm, één handeling per zin, vaste woorden uit hoofdstuk 0 (zie de regels ASD-STE100, toegepast op het Nederlands). Beide taalbestanden (`nl.json`, `en.json`) krijgen dezelfde sleutels. |

---

### 25.10 Beeldcontrole (tests)

Alle tests lopen op het beeldmodel (data), niet op pixels. Zo blijft `npm test` snel (W1 van CLAUDE.md). De tests draaien voor alle 19 kaarten met de standaardmaten, plus de twee app-exports uit de analyse (scharnierdoos Li 150; bakkentoren 3 lagen, "Bekleed alle bakken" uit, bak 1 binnen Sierpapier 2), als fixtures in `tests/fixtures/0.8/`.

| # | Test | Grens |
| --- | --- | --- |
| BC1 | Camera van boven (KH1) | 0 beelden van onder |
| BC2 | Zichtbaarheid van het actiedeel en het doelvlak, met geest | ≥ 60 % per beeld, of een tweede beeld (KH4) met ≥ 60 % |
| BC3 | Geen overlap van vaste delen: twee kartonblokken overlappen < 0,01 mm³; papier niet in karton (BR5) | 0 fouten |
| BC4 | Beweging: eind − begin = richting × afstand; vrije baan (HM2) | 0 fouten |
| BC5 | Pijl van begin naar eind (hoek tussen pijl en beweging < 5°) | 0 fouten |
| BC6 | Eén schaal per onderdeel en per samenvoeging (SH1, SH2) | 0 fouten |
| BC7 | Actiedeel of belangrijkste maat ≥ 8 mm op papier, anders een loep (SH3) | 0 fouten |
| BC8 | Tekenvolgorde gelijk aan het orakel (TV3) | ≥ 99,5 % |
| BC9 | Werkstukstaat: bekleed blijft bekleed (WS5) | 0 fouten |
| BC10 | Elk blok van het werkstuk in het beeld (vol of geest); geen blok weggelaten | 0 fouten |
| BC11 | Geen dubbel beeld, geen dubbele zin in een stap (BR7) | 0 fouten |
| BC12 | Zin noemt elk actiedeel en elke maat (TS3); geen interne naam (TS4) | 0 fouten |
| BC13 | Contrast: papier en karton ΔE ≥ 12 of patroon; actie- en lijmkleur ΔE ≥ 25 van elk papier (BT1–BT3) | 0 fouten |
| BC14 | Elk vlaktype heeft een recept (BR3); geen opvulbeeld | 0 fouten |
| BC15 | Strook op de spleet (SN5) | 0 fouten |

**Plan 0.8.1 (N48).** De controles hieronder komen uit de analyse van 0.8.0 (`docs/0.8.1/analyse/rapport.md`). Zij draaien, met BC1–BC15, op de matrix van de analyse (`scripts/analyse-matrix.ts`: elke template met elke optie die de constructie verandert, een kleine en een grote maat). De aantallen van 0.8.0 staan in `tests/fixtures/0.8.1/rood-081.json`; een aantal mag alleen dalen en het doel is 0.

| # | Test | Grens |
| --- | --- | --- |
| BC2b | Zichtbaarheid van het actiedeel en het doelvlak als een geest wél afdekt | ≥ 60 % per beeld, of een tweede beeld (KH4) met ≥ 60 % |
| BC3x | Geen paneel snijdt door een blok karton; de doorsnede is exact (BC3 meet alleen hoekpunten en het midden) | ≤ 2 mm², 0,3 mm diep |
| BC17 | Een deel dat om een scharnier draait, staat niet in een skeletstap met een vast deel (GV1) | 0 fouten |
| BC18 | Een vel heeft in een beeld ten hoogste 35 panelen (BR1; een boog in stappen van 10° geeft 19 omslagen). Een paneel dat doorzichtig in zijn stand vóór de vouw staat, telt één keer | 0 fouten |
| BC19 | Een vel met een doel (de platen uit de template, of het doel van N56 d) ligt in zijn laatste beeld met zijn grootste paneel op een zijvlak van een doelplaat (het vel mag iets groter of iets kleiner zijn dan de plaat). Een vel met meer doelplaten ligt op een groot zijvlak van elke doelplaat in het beeld (niet als de doelplaten exemplaren van één plaat zijn). Staat geen doelplaat in het beeld: geen oordeel | ≥ 95 % van het paneel op het vlak, of ≥ 95 % van het vlak gedekt; per doelplaat ≥ 50 % |
| BC20 | Een scharnierstrook wordt niet gelegd op een vlak dat al bekleed is (BB15, BB16, BV5) | 0 fouten |
| BC21 | Een beeld met het symbool lijm heeft een lijmvlak (N40); elk beeld heeft een actiedeel (N39), behalve controleren en klaar | 0 fouten |
| BC22 | Een zin heeft ten hoogste 15 woorden (TS1) en past in 2 regels in het smalste kader (73 mm) | 0 fouten |
| BC23 | Vouwen heeft een pijl; plaatsen en schuiven hebben een pijl of richtlijnen (BT6) | 0 fouten |
| BC27 | Twee onderdelen die met lijm of als inzet zijn samengevoegd, staan in elk later beeld in dezelfde onderlinge stand (HM3) | ≤ 1 mm tussen de middens van hun blokken |
| BC29 | Een beeld legt ten hoogste één losse plaat op een vel (elk schot zijn eigen vel) | 0 fouten |
| BC30 | In een stap van een onderdeel (bekleden, lusje, sluiting) staat elk onderdeel dat er al aan vastzit (lijm, inzet of linnen) in elk beeld (HM3, N52) | 0 fouten |
| BC31 | Het werkstuk rust op een vlak (N57): de laagste punten (± 0,5 mm) van het karton dat niet beweegt, liggen niet op één lijn en beslaan ≥ 100 mm². In een beeld "lijmen" ligt een plat vel met lijm ≤ 6 mm van het laagste karton (N57 d) | 0 fouten |
| BC32 | Geplakt papier blijft (WS5, plan 0.8.1 P4, O7): een paneel dat in stap k plat op een zijvlak zonder kleur in de staat is geplakt (een omslag op een ander zijvlak), staat in elk beeld van stap > k op dat zijvlak. Uitzonderingen: het blok is een geest of afgesneden (dan is het paneel ook een geest), een vel van het beeld dekt hetzelfde zijvlak, of een latere stap bekleedt het zijvlak. Papier buiten de rand van het zijvlak blijft niet | 0 fouten |
| BC33 | De tekening vult haar kader (LY3b, SH1a; plan 0.8.1 P5, O11; A9 van de analyse): de tekening is ten minste 40 % van de breedte of van de hoogte van het tekengebied van haar kader. Een beeld op schaal 1:1 telt niet (de grootste schaal, SH1a) | 0 fouten |
| BC25 | De loep toont het detail van de handeling (SH3, SH3d; plan 0.8.1 P5, O10): in de cirkel van de loep staat een maat (beide einden) of een actiedeel (ten minste 2 mm op papier in de loep). De loep is kleiner dan de tekening | 0 fouten |
| BC34 | Een skeletstap legt geen deel "klaar" (RC1b; plan 0.8.1 P6, O16): geen beeld "Leg … klaar naast het werkstuk" buiten de middendriehoek van D2 | 0 fouten |

BC24, BC26 en BC28 komen in de fase die het doel, de stand en de werkstukstaat per paneel bouwt (plan 0.8.1, P2–P4).

De oude tests HL9 (dekking), BV6, GV9 blijven groen.

**Rode start.** Schrijf BC1–BC15 eerst en draai ze op de code van 0.7.1. De aantallen moeten de analyse bevestigen (bijv. BC1: 23 beelden van onder; BC4: 7 van 30 samenvoegingen; BC11: 22 vouwreeksen met een dubbele zin). Wijkt een aantal af: noem het verschil in H10 en ga door.

**Blinde lezer (W10).** Een aparte agent zonder deze context krijgt alleen de PNG van een beeld, zonder zin. De agent schrijft in één zin wat hij moet doen. Vergelijk met de zin van het beeld. Steekproef: alle samenvoegbeelden, alle scharnierbeelden, en per recept 2 bekleedstappen. Elk verschil is een issue in `docs/0.8/blinde-lezer.md` met beeld, verwachte zin en gelezen zin. Doel: 0 verschillen in de handeling, de plaats en het actiedeel.

---

### 25.11 Valkuilen voor een fout-beeld (BT9)

Start (V3): 1. lijm op de verkeerde kant van het papier; 2. looprichting dwars. De atelierproef (plan 0.8, W11) vult de lijst aan.

### 25.12 Herstel van de tekeningen (vanaf 0.8.8)

**Akkoord STOP 1 van het bouwplan 0.8.8** (besluit gebruiker, 12 dec 2026: akkoord met de voorstellen 1–7 van STOP 1, ook met de drie nieuwe tekens zoals de schetsen, K8) (hoofdstuk 6.3; stap B). Het herstel gaat per mechanisme, niet per punt van de blinde lezer. Elk mechanisme krijgt, waar dat kan, een beeldcontrole (BC35–BC40) die over de hele matrix loopt (MT46). Een nieuw teken (HS22, HS23, HS28) wordt pas gebouwd na het akkoord van de gebruiker (K8); dat akkoord is er (12 dec 2026): de tekens worden gebouwd zoals de schetsen, in stap G en H. De schetsen staan in `docs/0.8.8/schets/`. De test `tests/h27-regeldocument-088.test.ts` rekent de voorbeelden na; `tests/h25-tekening-088.test.ts` toetst elke regel in de code (stap G en H).

| # | Regel |
| --- | --- |
| HS21 | **De legenda is compleet** (BC35; blinde lezer G-1, K-2, K-5, J-8, L-1). Elk symbool, elke pijlsoort en elk materiaal in de beelden van een handleiding staat in de legenda van die handleiding. De legenda en de controle lezen dezelfde lijst. Folie krijgt een staal "Folie: doorzichtig" als de handleiding folie gebruikt. Het teken ⟲ achter een maat in de onderdelenlijst wordt het getekende symbool "meet na" (de liniaal met het vinkje). Voorbeeld: Magneetdoos met inzet: 11 symbolen in de beelden (aandrukken, controleer, drogen, haaks, lijm, meet na, merk, omdraaien, ril, snijden, × n); de legenda toont de 9 vaste en 3 extra (merk, ril, controleer; "controleer" van HS22, V227); 4 pijlsoorten (recht, boog, zigzag, draai); 4 stalen (grijsbord, papier, linnen, vouwkarton). Lege basisdoos: 5 symbolen in de beelden; de legenda toont de 9 vaste; 3 stalen. |
| HS22 | **Het symbool "controleer"** (BC36; K8; blinde lezer L-3, H-4, K-3). Een vinkje in een cirkel. Het staat rechtsboven in elk beeld van een proef: een beeld waarvan de zin de lezer laat controleren of iets past, loopt, draait of aantrekt (voorstel V209). De winkelhaak blijft het symbool van "haaks". In het proefbeeld van de magneten blijft het deel met de eerste magneet te zien: het tweede deel dekt het niet af. Voorbeeld: Sieradendoos met ladevanger: 5 proefbeelden (2g en 3g: de magneten; 25e: het scharnier; 27b: de losse bak; 28c: de lade), elk met het symbool (was 0). Magneetdoos met inzet: 3 (3g, 7b, 10e). Theedoos met magneten 16g: DS1 ligt op MV1; MV1 blijft te zien. Schets: `symbool-controleer`. |
| HS23 | **Een maat heeft twee zichtbare einden** (BC37; blinde lezer H-2, B-7, I-3, G-5). Elke maatlijn begint en eindigt op een getekende lijn: de rand van een deel, een middenlijn of de rand van een gat. Een maat "uit het midden" heeft een middenlijn: een streep-punt-lijn over het deel, 2 mm voorbij elke rand (K8; voorstel V212). Een loep met een maat toont de twee lijnen waar de maat tussen ligt. Voorbeeld: Sieradendoos met ladevanger 2a: "70,5 uit het midden": 2 middenlijnen (op B en op LA1); elke maat 70,5 loopt van de middenlijn tot het midden van de inkeping. Magneetdoos met inzet 3a: 57 uit het midden, op B2 en op K4. Sieradendoos met halve maan 1b: de maat 126,5 eindigt op een middenlijn in de boog. Schets: `middenlijn`. |
| HS24 | **Een loep op een deel van een vlak** (blinde lezer D-1, L-4, K-2). Een loep kan op een punt van een vlak staan, niet alleen op een heel deel. De lijm op een lijmlip staat in een loep van ten minste 3:1, met de arcering en "× 4". De stip op een magneet is in de loep ten minste 2 mm op papier. Voorbeeld: Bak met inzet: de lijmlip is 12 × 33 (HS15); op schaal 1:4 is dat 3 × 8,25 mm op papier; in een loep 3:1 is het 9 × 24,75 mm. De stip op een magneet (Ø 3) op schaal 1:4 in een loep 3:1: 3 × 0,25 × 3 = 2,25 mm. Schets: `loep-lijmlip`. |
| HS25 | **Elk deel in een beeld heeft zijn code** (BC38; blinde lezer B-8, B-11, J-5, J-6, K-7, K-6). Elk kartondeel dat in een beeld te zien is en geen geest is, heeft zijn code in het beeld: het actiedeel, de gastheer waar een deel tegen komt, de plaat in "gat snijden", elk exemplaar in een snijbeeld, de platen op de pagina's van de kast binnen, en een deel dat grijs is. Het rollabel "plaat" krijgt de code erbij. Is er geen plaats op het deel, dan staat de code ernaast met een korte lijn (BT12, V127). De stukken van één plaat (OP2) delen één code. Voorbeeld: Doos met luikjes 27c: KS1 komt tegen de achterwand (B): het beeld toont "KS1" en "B". Doos met venster 1a: G is 2 keer nodig (209,5 × 22): het snijbeeld toont 2 stroken, elk met "G" (was 1 strook). |
| HS26 | **Een label ligt vrij** (BC39; blinde lezer K-6, G-7). Een label raakt geen symbool, geen loep, geen vierkantje van een loep, geen pijl en geen ander label. De lijn van een naam eindigt op het eigen deel. Past een label niet op zijn deel, dan staat het ernaast met een korte lijn; een code vervalt niet (BT12). Voorbeeld: Theedoos met magneten 19c: "MV1" lag onder het symbool rechtsboven; nu ligt het ten minste 1 mm van het symbool. |
| HS27 | **Het beeld toont de staat van het werk** (blinde lezer H-3, J-7, B-6). (a) Een inkeping blijft getekend tot de magneet erin ligt. (b) De randen van een gat op een vel verschijnen pas in het beeld van het insnijden. (c) Lijm op een omgedraaid deel is gearceerd, zoals op een vel. Voorbeeld: Sieradendoos met ladevanger, stap 2 (7 beelden, 2a–2g): de inkeping in B is te zien tot de magneet erin ligt (2d); de inkeping in LA1 tot 2f. Doos met venster: de gatranden op het vel staan in 11f (insnijden), niet in 11c en 11d. |
| HS28 | **Volgorde bij meer pijlen** (BC40; K8; blinde lezer B-9). Hebben de pijlen van één beeld een volgorde, dan staat bij elke pijl een nummer (1, 2, …) in een cirkel, aan het begin van de pijl. Een volgorde is er als het ene deel van het vel over het andere komt: het deel dat onder ligt, gaat eerst (voorstel V211). Pijlen zonder volgorde hebben geen nummer. Voorbeeld: twee-openingen 3e, in het voorstel van HS19 (9 beelden): pijl 1 de overlap van 5 om de hoek achter-links, pijl 2 de laatste wand erover; de 5 pijlen van de omslagen in 3f hebben geen nummer. V100 is niet gebouwd (HS19, V407): stap 3 houdt 8 beelden. De regel geldt voor elk beeld met pijlen die een volgorde hebben. Schets: `pijlen-nummers`. |

**Nieuwe beeldcontroles** (na BC34; elk 0 fouten op elk ontwerp van de matrix, MT46):

| # | Test | Regel |
| --- | --- | --- |
| BC35 | Elk symbool, elke pijlsoort en elk materiaal van de beelden staat in de legenda | HS21 |
| BC36 | Elk proefbeeld heeft het symbool "controleer"; geen ander beeld heeft het | HS22 |
| BC37 | Elk einde van een maatlijn ligt op een getekende lijn (≤ 0,5 mm); een maat uit het midden heeft een middenlijn | HS23 |
| BC38 | Elk kartondeel dat te zien is en geen geest is, heeft een code in het beeld | HS25 |
| BC39 | Geen label raakt een symbool, een loep, een pijl of een ander label; de lijn van een naam eindigt op het eigen deel | HS26 |
| BC40 | Pijlen van delen die over elkaar komen, hebben een nummer; het nummer volgt de vouwreeks | HS28 |

HS24 en HS27 hebben geen eigen beeldcontrole: BC25 (de loep toont het detail) en BC9 (de werkstukstaat) bewaken ze al; een test per regel staat in `tests/h25-tekening-088.test.ts`. G19: een nieuwe controle die een doel van de snelheid breekt, wordt sneller gemaakt, niet weggelaten.

**Aanvulling op 25.2.3 (symbolen) en BT6, BT8 (na akkoord, K8):**

| Teken | Betekenis | Vorm |
| --- | --- | --- |
| Vinkje in een cirkel | Controleer (een proef) | cirkel met straal 0,4 × de maat van het symbool, lijn 0,07; het vinkje 1,4 keer zo dik |
| Middenlijn | Het midden van een deel, bij een maat "uit het midden" | streep-punt: 4 / 1 / 0,5 / 1 mm, 0,15 mm, zwart; 2 mm voorbij elke rand |
| Nummer bij een pijl | De volgorde van twee of meer pijlen in één beeld | cijfer 2,2 mm in een cirkel van 3,4 mm, in de actiekleur, aan het begin van de pijl |

### 25.13 Beeldtaal (vanaf 0.9.0)

**Akkoord van de gebruiker bij STOP 1 van het bouwplan 0.9, ronde 0.9.0 (14 december 2026)** (hoofdstuk 6.0; stap B). De regels HT1–HT8 herstellen de punten R1–R7 en F-1 (27.10). VT1 en VT2 zijn het vouwsymbool (E-3, F11). De regels gelden voor de kaarten met `herzien` (`modulair`, `magneetdoos`); de 19 oude kaarten veranderen niet (G22). **De nieuwe tekens zijn bij STOP 1 goedgekeurd (W17):** het vouwsymbool (VT1, variant A van de schets), het label "magneet" en het label "stip" (HT2). De schetsen staan in `docs/0.9.0/schets/`. De test `tests/h25-090.test.ts` rekent de voorbeelden na. De besluiten V240–V250 staan onder de tabellen. De voorbeelden: de 14 voorbeelden van de groep Modulair en de template Magneetdoos (samen 15; 1279 beelden).

| # | Regel |
| --- | --- |
| HT1 | **Het gat onder een vel** (R1, HS27b, J-7). Bedekt een vel een plaat met een gat en is het vel nog niet ingesneden, dan tekent de app de plaat als één vlak: zonder gat, zonder randen van het gat en zonder lichter deel. Dat geldt voor elk beeld waarin het vel tussen de kijker en de plaat ligt (V244). Ligt de plaat naast het vel of boven op het vel, dan blijft het gat te zien: het is er echt. Het gat op het vel verschijnt in het beeld "insnijden" (HS27b). Voorbeeld: Doos met venster, stap 11: de klep KL1 is 96 × 115 met een venster van 56 × 75 (VN2: het dek − 20 rondom); de plaat is 8 stukken met één code (OP2). In 11c en 11d ligt het vel P10 (126 × 145) op de plaat: de plaat is 1 vlak van 96 × 115, 0 randen van het gat. In 11a ligt de plaat naast het vel: het gat is te zien. In 11f (insnijden) staan de snijlijnen van hoek naar hoek en de flap van 17. Schets 0.9.0: `gat-onder-vel`. |
| HT2 | **De magneet in een proefbeeld; de stip** (R2, LH-1, LH-2, K-2). (a) In een proefbeeld van magneten (MG10 g, MG22–MG24) krijgt elk paar één label "magneet" met een korte lijn naar de magneet (V245). (b) De stip op een magneet is in de loep ten minste 3 mm op het papier (was 2, HS24) en krijgt het label "stip". Is de stip op schaal kleiner, dan tekent de app haar 3 mm groot; de loep verandert niet. Voorbeeld: Magneetdoos met inzet 3g: 2 paren, 2 labels "magneet" (was 0). Sieradendoos met ladevanger 2g: 1 paar, 1 label. De stip (Ø 3): Magneetdoos met inzet 3c: schaal 0,22, loep 4 : 1: 3 × 0,22 × 4 = 2,64 → 3 mm. Sieradendoos met ladevanger 2c: schaal 0,25, loep 3 : 1: 2,25 → 3 mm. Theedoos met magneten 16c: schaal 0,4, loep 2 : 1: 2,4 → 3 mm. Doos met luikjes met magneet 11c: schaal 0,5, loep 2 : 1: 3,0 mm (blijft). Schets 0.9.0: `magneet-stip`. |
| HT3 | **Een label ligt vrij, strenger** (BC39; R3, LH-3, LH-4, PC-1). Aanvulling op HS26. (a) Ook de getekende rand van een deel, een maatlijn en een middenlijn zijn een hindernis: een label ligt er niet op. (b) Tussen twee labels is ten minste 1 mm lucht. Twee regels van één label (de naam van een vel met "op B" eronder) tellen als één label. (c) Een label op een arcering heeft een witte rand van 0,4 mm. (d) Eén plaat heeft in een beeld ten hoogste één code. Twee platen met dezelfde code (de voorwand B en de achterwand B) houden elk hun code: HS25 gaat voor (V246). Past een label niet, dan staat het naast het deel met een korte lijn (BT12); een code vervalt niet. Voorbeeld (nulmeting, stap B): in de 15 voorbeelden liggen 171 paren van labels dichter dan 1 mm bij elkaar, in 142 van de 1279 beelden. Doos met luikjes 27c: "KL1" en "KS1" liggen 0,11 mm van elkaar; nieuw: ten minste 1 mm. Magneetdoos met inzet 3a: "B" ligt op de middenlijn; nieuw: naast de lijn. Magneetdoos met inzet 7b: de codes B, C, A, B, C: 5 platen, 5 codes; geen plaat heeft 2 codes. Schets 0.9.0: `labels`. |
| HT4 | **Het staal "vouwkarton"** (R4, LH-5). De legenda heeft in elke handleiding met vouwkarton een staal met de streepjes van het vouwkarton in de beelden (het bestaat sinds HS21). Nieuw: de tekst noemt de streepjes: "Vouwkarton (de inzet): met streepjes; niet bekleed". BC35 controleert ook dat het staal de streepjes heeft (V247). Voorbeeld: Magneetdoos met inzet: 4 stalen (grijsbord, papier, linnen, vouwkarton); het staal vouwkarton heeft het patroon van de beelden 6a–6g. Lege basisdoos: 3 stalen, geen vouwkarton. Schets 0.9.0: `legenda-drogen-tafel`. |
| HT5 | **De tijd naast het symbool "drogen"** (R5, PC-2). De tijd ("10 min", "24 u") staat rechts van het symbool, 1 mm ernaast, met het midden van de tekst op het midden van het symbool. Zij ligt niet over de klok en niet over het gewicht. Het vak van het symbool (voor BC39) is het symbool met de tekst. Voorbeeld: in een beeld is het symbool 6 mm. Het gewicht ligt van 3,3 tot 4,3 mm onder de bovenkant. Nu staat de tekst (2,8 mm hoog, de basislijn op 6,1 mm) eronder: zij begint op 4,1 mm en ligt 0,2 mm over het gewicht. Nieuw: de tekst begint 6 + 1 = 7 mm van de linkerkant van het symbool; de overlap is 0. Sieradendoos met ladevanger 4e: "10 min"; 9c: "24 u". Schets 0.9.0: `legenda-drogen-tafel`. |
| HT6 | **De vellen** (karton, papier, linnen, vouwkarton; R6, PC-3 … PC-6). (a) Elk vel heeft de paginavoet van de handleiding ("naam · Boxbuilder · pagina N van M") en de schaal ("Schaal 1:n"; 1:1 is ook een schaal). (b) Aan een snijlijn tussen twee delen staat de lengte van elk deel aan de kant van dat deel. (c) Een stuk heeft op het vel dezelfde schrijfwijze als in de zin: `ST1a`, niet `ST1.1`. (d) Een maat ligt ten minste 2 mm van de velrand en van een andere maat; een snijlijn op de velrand is een lijn van 0,5 mm in de actiekleur (V249). Voorbeeld: Doos met venster, vel 1 grijsbord: F is 205,5 × 125,5 en G is 209,5 × 22; aan de snijlijn tussen F en G staat "205,5" aan de kant van F en "209,5" aan de kant van G (was andersom). De handleiding heeft 58 pagina's; de vellen zijn pagina 35 tot en met 58: 24 vellen, elk met een voet en een schaal (was 0). Sieradendoos met ladevanger: "ST1a" en "MB1a" op het vel (was "ST1.1" en "MB1.1"). Schets 0.9.0: `vel`. |
| HT7 | **De kolom NODIG en de tafel** (R7, PC-7, PC-8). (a) Elke plaat in de kolom NODIG heeft een silhouet. Alle silhouetten van één kolom hebben dezelfde schaal: de grootste uit 1:5, 1:10 en 1:20 waarbij de langste plaat ten hoogste 52 mm lang is. Een silhouet heeft de ware verhouding van de plaat; de hoogte wordt niet afgekapt (was: ten hoogste 14 mm). De schaalbalk is 50 mm (1:5), 100 mm (1:10) of 200 mm (1:20) en altijd 10 mm lang op het papier (V250). (b) Onder de symbolen van de legenda staat een hele zin: "Grijs vlak: de tafel. De kubus linksonder toont waar voor (V) en boven (B) is." Voorbeeld: Sieradendoos met ladevanger, stap 4: A 260 × 160, B 264 × 112, C 160 × 112 en WB1 264 × 70,5. Op 1:5 is B 52,8 mm lang: te lang. De kolom neemt 1:10: A 26 × 16, B 26,4 × 11,2, C 16 × 11,2, WB1 26,4 × 7,05 mm; 4 silhouetten (was 2: A als 52 × 14 in plaats van 52 × 32, en C). Doos met venster, stap 11: KL1 96 × 115 en KS1 93,5 × 56,5 op 1:5: 19,2 × 23 en 18,7 × 11,3 mm. Schets 0.9.0: `nodig-silhouet` en `legenda-drogen-tafel`. |
| HT8 | **Flappen haaks** (F-1, J-4). De blinde lezer las "Vouw de flappen haaks naar buiten" als "glad trekken" (0.8.6: J-4; 0.8.8: F-1, Doos met luikjes met magneet 20d). Oorzaak: het beeld toont de flappen met rechte pijlen en met het symbool "aandrukken"; de vouw zelf is niet getekend. Herstel (V243): de vijf recepten met flappen haaks (schot, steun, aanslag, magneetsteun en "flappen plat") krijgen het vouwsymbool van VT1 met een kwartboog (90°) per vouwlijn. De rechte pijlen en het symbool "aandrukken" vervallen in deze beelden; de maat van de flap blijft. Voorbeeld: in de 15 voorbeelden zijn er 37 van deze beelden; elk heeft nu 0 boogpijlen. Doos met luikjes met magneet 20d: AS1 is 25 × 56, de flappen zijn 8; 6 rechte pijlen en "aandrukken" worden 4 vouwlijnen met elk een kwartboog (per kopse kant de flap van de voorkant en die van de achterkant; het strookje van 2 mm over de rand heeft alleen zijn lijn, V261). Schets 0.9.0: `flappen-haaks`. Sinds V277 (stap G) is de plaat dicht, met haar code en de maat van de flap. Sinds V287 (stap I, besluit van de gebruiker bij STOP 3) toont de inzet "van boven" naar welke kant elke flap vouwt, als de plaat op haar rand staat; schets 0.9.0: `flappen-haaks-bovenaanzicht`. |
| VT1 | **Eén vouwsymbool** (E-3, F11; nieuw teken, W17). Elk beeld met een vouw toont hetzelfde teken: de **vouwlijn** en een **boogpijl om de vouwlijn**. (a) De vouwlijn is een streep-punt-lijn op de lijn waar het vel of het vouwkarton om vouwt, in de actiekleur, 0,35 mm dik, met het ritme 3 / 0,8 / 0,4 / 0,8 mm; zij loopt van eind tot eind van de vouw (V240). De middenlijn van HS23 blijft zwart en dun (0,15 mm; 4 / 1 / 0,5 / 1): de kleur en de dikte houden de twee uit elkaar. (b) De boogpijl ligt om het midden van de vouwlijn, in het vlak haaks op de lijn, met een straal van 4 mm op het papier. Zij toont de hoek van de vouw: een halve cirkel voor 180° (plat om), een kwart voor 90° (haaks) (V241). (c) **Naar je toe:** de flap komt omhoog naar de kijker; de hele boog ligt vóór het vel. **Van je af:** de flap gaat om de rand naar achter; de boog begint vóór het vel en eindigt erachter, en het deel achter het vel is gestreept. (d) De legenda heeft de regel "Vouw: om de streep-punt-lijn, zoals de pijl wijst. Gestreept: de pijl gaat achter het vel langs." (de tweede zin sinds stap G, V284). De regel van de boogpijl wordt "Klappen" (was "Vouwen, klappen"): de boogpijl zonder vouwlijn blijft het teken van een deel dat om zijn scharnier klapt en van de proef (BT6; V242). De regel van de richtlijn noemt de twee lijnen: "Streep-punt, dun en zwart: het midden van een deel. Streep-punt, dik en in kleur: een vouw." Voorbeeld: de 15 voorbeelden hebben 265 vouwbeelden (soort "vouwen", 23 recepten) met 675 boogpijlen en 222 rechte pijlen; 37 vouwbeelden hebben geen boogpijl (HT8). Daarnaast zijn er 24 beelden met een boogpijl die geen vouw is (klappen en de proef): die houden hun pijl. Na stap E: de 265 vouwbeelden hebben 660 vouwsymbolen (356 met een kwartboog, 304 met een halve boog) en 0 boogpijlen (V262, V263). Na stap G (V277: een flappenpaar deelt geen boog meer; V278: de aanslag met een uitstek heeft zijn eigen vorm): 658 vouwsymbolen (353 met een kwartboog, 305 met een halve boog). Magneetdoos met inzet 6d: 2 lippen, 2 vouwlijnen, 2 tekens met een kwartboog (was 1 boogpijl, geen lijn). Doos met venster 11d (de korte zijden om KL1, van je af): was 3 boogpijlen; nieuw: één teken per vouwlijn. Schets 0.9.0: `vouwsymbool`. |
| VT2 | **Beeldcontrole BC41** (E-3). In elk vouwbeeld heeft elke vouwlijn die in dat beeld vouwt ten minste één vouwsymbool: de lijn en de boog. Een vouwlijn is de rechte lijn tussen een deel dat in het beeld vouwt (een paneel van een vel, een lip of een zijde van vouwkarton) en het deel waar het aan vast zit; panelen die om dezelfde rechte lijn vouwen, delen één vouwlijn. Geen ander beeld heeft een vouwlijn. De richting van de boog (naar je toe of van je af) volgt de beweging van het paneel. BC41 loopt over de hele matrix (0 fouten, MT46). Voorbeeld: per voorbeeld het aantal vouwbeelden dat BC41 telt: Lege basisdoos 4, Naaidoos 15, Schrijfdoos 15, Bak in bak 23, Sieradendoos 23, Theedoos 18, Doos met luikjes 21, Ladedoos 23, Magneetdoos met inzet 9, Magneetdoos met lade 17, Sieradendoos met ladevanger 23, Theedoos met magneten 22, Doos met luikjes met magneet 21, Doos met venster 24, Magneetdoos 7; samen 265. Nulmeting: 0 vouwsymbolen (het teken bestaat nog niet). |

**Nieuwe beeldcontrole** (na BC40; 0 fouten op elk ontwerp van de matrix, MT46):

| # | Test | Regel |
| --- | --- | --- |
| BC41 | Elke vouwlijn die in een vouwbeeld vouwt, heeft ten minste één vouwsymbool; geen ander beeld heeft een vouwlijn; de boog wijst in de richting van de vouw | VT1, VT2 |

BC39 wordt strenger (HT3 a, b, d). BC35 telt ook het staal vouwkarton (HT4) en het vouwsymbool in de legenda (VT1 d). HT1, HT2, HT5, HT6 en HT7 hebben geen eigen beeldcontrole; een test per regel staat in `tests/h25-090.test.ts` (stap C en E). RS5: een nieuwe controle die een grens van de snelheid breekt, wordt sneller gemaakt, niet weggelaten.

**Aanvulling op 25.2.3 (symbolen), BT6 en BT8 (akkoord bij STOP 1, W17):**

| Teken | Betekenis | Vorm |
| --- | --- | --- |
| Vouwlijn | De lijn waar een vel of vouwkarton om vouwt | streep-punt: 3 / 0,8 / 0,4 / 0,8 mm, 0,35 mm, in de actiekleur; van eind tot eind van de vouw |
| Boogpijl om de vouwlijn | De richting en de hoek van de vouw | straal 4 mm, lijn 0,5 mm (zoals BT6), met een witte rand; halve cirkel = 180°, kwart = 90°; achter het vel gestreept |
| Label "magneet" | De magneet in een proefbeeld | tekst 2,8 mm met een korte lijn (zoals een naam, BT12) |
| Label "stip" | De stip op een magneet, in de loep | tekst 2,8 mm met een korte lijn; de stip ten minste 3 mm |

**Besluiten 0.9.0, beeldtaal** (W6; akkoord van de gebruiker bij STOP 1, 14 december 2026: het voorstel geldt):

| # | Vraag | Voorstel |
| --- | --- | --- |
| V240 | VT1 zegt "de vouwlijn als streep-punt". Streep-punt is al de middenlijn (HS23). | De vouwlijn in de actiekleur, 0,35 mm, ritme 3 / 0,8 / 0,4 / 0,8 (variant A van de schets). Andere keuze: streep-punt-punt (variant B). |
| V241 | VT1 zegt "een halve cirkelpijl". Een flap die haaks blijft staan, vouwt 90°. | De boog toont de hoek: een halve cirkel voor 180°, een kwart voor 90°. Zo lost VT1 ook HT8 op. |
| V242 | Blijft de boogpijl van BT6? | Ja, voor klappen (een deel om zijn scharnier) en de proef: 24 beelden in de 15 voorbeelden. In de legenda: "Klappen". |
| V243 | HT8: herstellen of sluiten? | Herstellen met VT1: de 5 recepten "flappen haaks" krijgen het vouwsymbool met een kwartboog; de rechte pijlen en "aandrukken" vervallen daar. |
| V244 | HT1: in welke beelden is de plaat één vlak? | In elk beeld waarin het vel tussen de kijker en de plaat ligt en het vel nog niet is ingesneden. |
| V245 | HT2: hoeveel labels "magneet"? | Eén per paar (de twee magneten liggen op elkaar). De stip wordt 3 mm getekend; de vergroting van de loep verandert niet. |
| V246 | HT3 zegt: "een binnenwand met de code van de buitenwand: de code staat één keer". In 7b zijn B en B twee platen (voor en achter), geen binnen- en buitenwand. HS25 en BC38 vragen een code op elke plaat. | HS25 gaat voor (bestaande regel). HT3 d wordt: één plaat heeft ten hoogste één code. Nulmeting: 0 platen met 2 codes. |
| V247 | HT4: het staal bestaat al (HS21). De lezer vond het niet (LH-5). | De tekst noemt de streepjes; BC35 controleert het patroon van het staal. De blinde lezer van stap G toetst het opnieuw. |
| V248 | F-2 (Ladedoos 3c: de lange of de korte wand) staat bij R4, maar gaat niet over vouwkarton. | VT1 lost het op: de vouwlijn ligt langs de wand die omhoog komt. De blinde lezer van stap G toetst het. De Ladedoos is een voorbeeld van Modulair. |
| V249 | HT6: hoe ver ligt een maat van de velrand? | Ten minste 2 mm; een snijlijn op de velrand 0,5 mm dik in de actiekleur. |
| V250 | HT7: welke schaal hebben de silhouetten? | Eén schaal per kolom, uit 1:5, 1:10 en 1:20, zodat de langste plaat ten hoogste 52 mm is; de schaalbalk is 10 mm op het papier. |
| V261 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** VT1 a zegt: één teken per vouwlijn, van eind tot eind. Drie gevallen uit de code: (1) een vel dat om de rand van een bord gaat, vouwt twee keer haaks, de dikte van het bord uit elkaar; (2) bij de flappen aan een kopse kant is er een vouwlijn van 2 mm (het strookje over de dikte van het bord): de boog van 4 mm bedekt haar; (3) de hoekvouw ligt in het verlengde van de lange vouw, de dikte van het bord lager. | (1) Eén teken met een halve boog op de eerste vouwlijn (V241: "plat om"). (2) Een vouwlijn korter dan 4 mm krijgt geen eigen boog: zij is een extra lijn van de vouw die aan haar eind begint. (3) De hoekvouw hoort bij de lange vouw: één lijn van eind tot eind. BC41 telt een paneel als goed als een rand ervan op een vouwlijn ligt (de dikte van het bord mag ertussen liggen) of als het vastzit aan een paneel dat vouwt. In de loep staat het teken van een vouw die op papier korter is dan 8 mm (zoals de maten, SH3b). Gevolg: het voorbeeld van HT8 (Doos met luikjes met magneet 20d) heeft 4 vouwlijnen met een boog, niet 2. Andere keuze: elke vouwlijn haar eigen boog (771 tekens in plaats van 670; na V262: 660). |
| V262 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** Het vouwsymbool liet een fout in de vouwreeks van 0.8.8 zien (HS5, V99). Bij een strook met de naad achter-links moest elke smalle omslag 180° om een rand. Dat gold ook voor de omslag die aan het strookje over de dikte van de bovenrand hangt. Dat strookje is al 180° om de rand; de omslag vouwde daardoor terug omhoog en stond 15 mm boven de rand (Sieradendoos, stap 3, beeld 3h: drie van de vier wanden). | De regel van HS5 geldt niet voor een paneel waarvan de ouder al meer dan 135° gevouwen is: de omslag ligt plat achter het strookje, binnen tegen de wand. Het beeld toont per rand één vouwlijn met een halve boog. De maten, de uitslagen en de 19 oude kaarten veranderen niet (G22; de referenties van de oude kaarten zijn gelijk). Andere keuze: de fout laten staan tot een latere ronde; dan toont het vouwsymbool per rand twee bogen in tegengestelde richting. |
| V263 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** VT1 b zegt: de boog ligt om het midden van de vouwlijn. In een klein beeld liggen de bogen (8 mm breed) over elkaar (Ladedoos 3d, schaal 1:15: 9 vouwlijnen in 30 mm). | De langste vouwlijn kiest eerst en houdt haar boog in het midden. Een boog die een boog raakt die er al staat (minder dan 2,5 mm lucht), schuift langs zijn vouwlijn, in stappen van 1 mm, zo dicht mogelijk bij het midden; de boog blijft tussen de einden van de lijn. Is er geen vrije plaats, dan heeft de vouw alleen haar vouwlijn. Twee bogen die op één plaats beginnen en uit elkaar gaan (flappen haaks naar twee kanten) raken elkaar niet. Het nummer van HS28 staat aan het begin van een boog: een vouw zonder boog heeft geen nummer, en de nummers in het beeld zijn 1 … n in dezelfde volgorde. In het beeldmodel houdt elke vouw haar boog en haar nummer (BC40, BC41). Gevolg: in de 14 voorbeelden van Modulair zijn 14 bogen verschoven en hebben 23 vouwlijnen geen boog. Ladedoos 3d: 3 bogen met de nummers 1, 2 en 3 (was 9 bogen en 7 nummers over elkaar). Andere keuze: een kleinere boog in een klein beeld. |
| V264 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** HT6 d zegt: "een snijlijn op de velrand is een lijn van 0,5 mm in de actiekleur". Op een vel is de snijlijn blauw (de legenda van het vel: "snijlijn"); de actiekleur van de beelden is oranje. | De snijlijn op de velrand heeft de kleur van de snijlijnen van het vel (blauw), 0,5 mm, boven op de zwarte velrand van 0,9 mm. Een oranje lijn zou een nieuw teken op het vel zijn (W17). Andere keuze: alle snijlijnen op de vellen in de actiekleur van de beelden. |
| V265 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** HT6 a: welke schaal staat op een vel dat groter getekend is dan het is (een klein vel linnen van 92 × 21)? | "Schaal n:1" (zoals de loep: "2:1"); een vel op ware grootte heeft "Schaal 1:1". Voorbeeld: Doos met venster, P13 (92 × 21): "Schaal 1,9:1"; vel 1 grijsbord (148 × 210): "Schaal 1:1,4". Het tekenvlak van een vel is 6 mm lager (172 × 154 in plaats van 172 × 160), voor de voet. Andere keuze: een klein vel nooit groter dan 1:1 tekenen. |
| V266 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** HT6 b en d: waar staat een maat die niet in het eigen deel past (een smalle strook) of niet 2 mm van de velrand kan liggen? | In de vrije ruimte van het vel of buiten het vel, met een verwijslijn naar haar snijlijn; nooit in het deel aan de andere kant van de snijlijn. De 15 voorbeelden: 288 vellen, 1228 maten aan een snijlijn; 0 maten binnen 2 mm van de velrand of van een andere maat (was 332); 165 maten hebben een verwijslijn (was 30). HT6 c: de letter komt uit de kern (`plaatLabels`: "ST1a"); zij vervangt de punt van B5 (0.8.6: "ST1.1"). |
| V267 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** HT3 a: wanneer ligt een label "op" een lijn, en welke rand telt? | De inkt van de tekst telt: het vak van de tekst zonder de lucht (bij 2,8 mm: 2,24 mm hoog). Een rand telt waar hij te zien is (niet onder een dekkend deel). Een vouwlijn van papier is geen rand. De gestreepte rand van een doorzichtig deel telt wel. Het getal van een maat ligt ook niet op de eigen maatlijn en niet op de maatlijn van een andere maat. De 15 voorbeelden: 681 van de 1279 beelden hadden een label op een lijn (1035 codes, 191 namen, 40 labels, 30 maten op een rand); nu 0. |
| V268 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** HT3: "Past een label niet, dan staat het naast het deel met een korte lijn (BT12); een code vervalt niet." In welke volgorde, en geldt het ook voor "op B"? | (1) Een vrije plek op het eigen deel: het zwaartepunt van het grootste stuk, dan een raster over de acht grootste stukken. (2) Naast het deel met een korte lijn. (3) Geen plek: een code staat zoals in 0.8.8; een rollabel ("op B", "flap") vervalt. Nieuw: een rollabel dat niet past, staat naast het deel met een lijn (was: vervalt). De 15 voorbeelden: 964 codes met een lijn (was 1032), 366 namen met een lijn (was 505), 20 rollabels met een lijn (was 0); 380 rollabels (was 297); geen code minder. |
| V269 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** HT3 a: een getal van een maat of een nummer van een doelvak dat in een vol beeld nergens bij zijn plaats past. | Op een vrije plek verderop (8 tot 36 mm), met een korte lijn van 0,15 mm naar het midden van de maatlijn of van het vak (BT12; geen nieuw teken). Een label ligt ook niet op die korte lijn. De 15 voorbeelden: 0 keer; de matrix (374 ontwerpen): 4 beelden. |
| V270 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** HT3 b, c en d: hoe gemeten en getekend? | (b) De lucht van 1 mm is de afstand tussen de vakken van twee teksten (elk vak heeft 0,3 mm lucht om de tekst). De naam van een vel direct boven het label van hetzelfde vlak ("P2" boven "op A") is één label. (c) De witte rand: de tekst eerst in wit met een lijn van 0,8 mm (0,4 mm aan elke kant), dan de tekst zelf. Voor een code, een rollabel, een naam en een vaknummer op een lijmvlak; het getal van een maat heeft al een wit vak. (d) De code van een vel ("plaat KL1" past niet: "KL1") telt als code van de plaat KL1. De 15 voorbeelden: 0 paren dichter dan 1 mm (was 175 in 146 beelden); 0 platen met 2 codes. |
| V271 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** O7-1: de export van StabApp sneller, zonder de grens te veranderen (SD6). Mag de PDF van de steekbinding getallen met minder decimalen schrijven? | Ja, voorlopig. jsPDF schreef elk getal met 16 decimalen; nu met 5 decimalen voor een getal van 1 of meer, en met 16 voor een getal tussen −1 en 1 (de eigen stand "smart" van jsPDF). De pagina rekent in mm met één matrix: 2,83465 pt per mm (was 2,8346456692913384). De grootste afwijking is 0,0005 mm over de volle breedte van A4 (297 mm); een maat op het sjabloon van 100 mm wijkt 0,00015 mm af. De tekst en de inhoud zijn gelijk (W3). In het rasterbeeld op 110 dpi verschilt 0,03 tot 0,26 % van de pixels: een dunne lijn die precies op een pixelgrens ligt, valt een rij verder; in de PDF zelf is dat ten hoogste 0,0005 mm. Het bestand is kleiner (lotus 210: sjabloon 2 %, stappenblad 21 %). De zes andere maatregelen van O7-1 geven PDF's die even groot zijn en pixel voor pixel gelijk. Alleen StabApp; de PDF van Boxbuilder is niet veranderd (G21). Andere keuze: 16 decimalen houden; dan is het stappenblad in de cloud ongeveer 0,91 s in plaats van 0,85 s (grens 1 s) en "alles exporteren" ongeveer 4,4 s in plaats van 4,1 s (grens 5 s). |
| V272 | **Besluit (stap F; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** MT55: welke nieuwe voorbeeldkaarten krijgt de groep Modulair in ronde 0.9.0? | Twee kaarten, één per nieuwe sluiting. **Magneetdoos met pen en lus** (`magneetPen`): basis Magneetdoos, binnenmaat 200 × 110 × 70 mm, twee vakken in de lengte, sluiting pen en lus (H28.12: aantal automatisch, pen 30 mm). **Magneetdoos met magneetfolie** (`magneetFolie`): basis Magneetdoos, dezelfde maat, één vak, het paar magneetfolie + magneetfolie (H28.13: strook 10 mm hoog, folie 0,5 mm, onder het papier). De maat is die van de kaart Magneetdoos, zodat de uitkomsten van H28.12 en H28.13 (plaatsen 44,9 en 159,1; stroken 2 × 176,5 × 10) op de kaart terug te vinden zijn. Folie op het papier (MF2) krijgt geen eigen kaart: het is één vinkje op de tweede kaart en staat in de matrix. De twee kaarten staan in `npm run meet`, zonder nulmeting: voor hen geldt alleen de grens van 1500 ms (RS2). De 19 oude kaarten en de 10 oudere kaarten van Modulair veranderen niet (G22): hun referenties zijn byte-gelijk. |
| V273 | **Besluit (stap F; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** H28.12, PN2: pen en lus met een opening over (bijna) de hele hoogte van de voorwand (een deurtje, een lade over de hele hoogte). K4 = Ho − 0,5 − 27 − de opening is dan 0 of negatief; PN2 zegt alleen dat er een melding volgt. Hoe hoog is K4? | K4 is nooit lager dan 10 (de rand onder de onderste snede, SG5). Is de uitkomst lager, dan is K4 10 hoog, met de melding `pen-lus-plaats` en de remedie van PN2 ("Maak de opening lager of kies een magneet"). Zo blijft de doos een geldige vorm (geen plaat met een negatieve hoogte) terwijl de gebruiker de melding leest. Het voorbeeld van PN2 (Magneetdoos met lade: K4 = 15,5) verandert niet. Gevonden door de matrix (MT53): 15 van de 72 combinaties met pen en lus en een deurtje waren rood (INV1, INV3, INV6, BC3, BC19). |
| V274 | **Besluit (stap F; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** KP4, BC2b: in het beeld "druk de scharniersteun tegen de wand" (een klep plaatsen) zit de klep met haar steun in de cel. In één combinatie van de matrix (een lade voor, een klep met het scharnier links, een deurtje rechts) was zij in de camera van de groep voor 57 % te zien (de grens is 60 %); in de drie andere camera's voor 85 %. Deze fout zat al in 0.8.8 (hetzelfde beeld op main); de combinatie stond niet in de matrix. | Haalt het beeld "klep aandrukken" in de camera van de groep geen 60 % als de geest afdekt, dan kiest dit beeld de eerste camera die 60 % haalt (eerst de tegenovergestelde), anders de beste. Een beeld dat 60 % haalt, verandert niet: geen bestaand ontwerp van de matrix verandert door deze regel (geteld: 1 van de 1239, het nieuwe ontwerp). Alleen de kaarten met `herzien` (G22). |
| V275 | **Besluit (stap F; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** HT1 (V244) in de matrix: 105 ontwerpen met een deurtje of een lade in een wand waren rood na stap E. (a) De plaat onder het vel werd pas ná de keuze van de camera één vlak: het zicht was gemeten door het gat (BC2). (b) BC10 miste de stukken van de plaat. (c) Het papier van een lade die in de opening zit, telde als "een vel over het gat" (BC3, BC27). | (a) HT1 geldt vóór het zicht wordt gemeten: door een gat onder een vel is niets te zien. Is het actiedeel daardoor geen 60 % te zien, dan komt het beeld van de andere kant erbij (KH4, zoals altijd); dat beeld begint bij de plaat mét het gat. Eerst volgt elk geplakt paneel zijn stuk (O7), daarna wordt de plaat één vlak: een omslag die al om de plaat ligt, blijft te zien (de pagina's van "Doos met venster", "Kast met luikjes" en "Ladedoos" zijn gelijk aan die van stap E). (b) De plaat als één vlak kent haar stukken; BC10 telt ze als aanwezig. (c) Een vel ligt óver het gat als het verder loopt dan de rand van het gat; het papier van een lade of een deurtje ín de opening maakt de wand niet dicht. BC30 volgt het werkstuk van het beeld, zoals BC10 (PN3, MF3). De proef van pen en lus (PN3, beeld e) toont de kast, de bak en wat daaraan vastzit; een klep, een lade of een schot dat nog los klaarligt, staat er niet in. Gevolg voor de telling "bekend" (BC2b en BC3x in een bekleedstap; vergeleken met de matrixhash van 0.8.8): in 57 ontwerpen meer BC3x (55 keer één, 2 keer twee) en in 7 ontwerpen meer BC2b, telkens dezelfde bekende bevinding in het extra beeld van de andere kant; in 2 en 2 ontwerpen minder. Samen over de 1150 ontwerpen van 0.8.8: BC2b 20.192 → 20.188, BC3x 2.860 → 2.917. |
| V276 | **Besluit (stap F; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** BC41 (VT2, nieuw in 0.9.0) vindt in negen ontwerpen van de matrix (de reeks van 0.8.6: één vak met een lade over een hele korte wand, zodat die wand ontbreekt) een paneel dat vouwt zonder vouwlijn, in de stap "bak buiten bekleden". Het vel om de bak is daar al in 0.8.8 scheef getekend (hetzelfde beeld op main; 0.8.8 had geen controle die het zag). | Niet hersteld in 0.9.0 (G20: alleen de functies van de ronde; het recept "bak buiten bekleden" is van 0.8.x). De negen ontwerpen staan met naam in de lijst `BEKEND_090` van de matrix: elk één bevinding van BC41 in een bekleedstap telt apart als "bekend" (zoals BC2b en BC3x) en mag alleen dalen; meer bevindingen, een andere code of een ander ontwerp is rood. Voorstel voor de gebruiker (tabel "Open"): het recept herstellen voor een bak zonder korte wand, in 0.9.0 of in een latere ronde. |

**Akkoord van de gebruiker bij STOP 2 van het bouwplan 0.9, ronde 0.9.0 (14 december 2026): "voorstellen akkoord".** V258–V276 gelden zoals voorgesteld. Het recept "bak buiten bekleden" voor een bak zonder één korte wand (V276) wordt hersteld in ronde 0.9.4 (lades); tot dan staan de negen ontwerpen met naam in `BEKEND_090`. Het gereedschap Sluiting is ook aan bij een modulaire doos met de basis Magneetdoos, zoals bij de template Magneetdoos (GR2: een gereedschap is grijs als het niet bij het ontwerp past; magneten, folie en pen en lus zijn daar met dit gereedschap te slepen); test: `tests/ui/sluiting-090.spec.ts` (MT55). De CI draait de matrix niet (K6 b); de matrix draait met de hand vóór elke push die een beeld verandert.

**Besluiten van stap G, H en I (bouwplan 0.9, ronde 0.9.0; de blinde lezer, MT57; de eigen paginacontrole; de inzet "van boven").** V277–V286: eerst voorlopig (W6), akkoord van de gebruiker bij STOP 3 (14 december 2026: "7. akkoord"). V287: besluit van de gebruiker bij STOP 3 ("1. bouwen in stap I"). Elk besluit volgt uit een punt van de lezer (`docs/0.9.0/blinde-lezer.md`, G-1 … G-5) en geldt alleen op een kaart met `herzien` (modulair en Magneetdoos, G22). Tests: `tests/h25-stapg-090.test.ts` en `tests/h27-herstel-088.zwaar.test.ts`.

| # | Vraag | Besluit |
| --- | --- | --- |
| V277 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** HT8, G-1: de lezer las "flappen haaks" na stap E nog niet. Magneetdoos met pen en lus 4d: "vouw de strook papier om de kopse kant van de wand"; "de wand heeft geen code"; "de gebogen pijl met twee punten is dubbelzinnig". Theedoos met magneten 14d en 18d: "de ene helft op de voorkant, de andere op de achterkant van de plaat"; "geen maat". Het beeld week af van de schets `flappen-haaks` van STOP 1: de plaat was een geest zonder code, twee vouwlijnen in één hoek deelden één boog met twee punten, en de maat 8 stond alleen in de zin. | Zoals de schets. (a) De plaat (schot, steun, aanslag of magneetsteun) en het papier dat er al op ligt zijn dicht getekend, geen geest (`dicht` op het beeld; KH5 slaat die delen over); de code van de plaat staat naast de plaat (`codeNaast`). (b) Twee vouwlijnen van 90° die in één hoek beginnen (een flap van de voorkant en een flap van de achterkant: een T) krijgen elk een eigen kwartboog: de bogen schuiven 3,5 mm van het midden van hun lijn, elk een andere kant op (ten minste 1,5 mm; is een lijn korter dan 3 mm, dan blijft de regel van V263). (c) De maat van de flap (8) staat in het beeld op de flap het dichtst bij de kijker, langs de vouwlijn, als hoofdmaat (in de loep als die er is). Voorbeeld: Magneetdoos met pen en lus 4d: SK1 dicht met "SK1" ernaast, 4 vouwlijnen met elk een kwartboog, 0 boogpijlen, de maat 8. Een oude kaart (o1) houdt haar beeld. |
| V278 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** G-2: de aanslag met een uitstek (MG24: een T) was in de stap "aanslag bekleden" getekend als blokken zo dik als de aanslag breed is (25). De lezer bij Doos met luikjes met magneet 20c en 20d: "Dit beeld begrijp ik niet goed. Ik zie niet wat AS1 hier is: het label staat op een gestippelde band die om een dik grijs blok loopt." Oorzaak (al in 0.8.8): een plat gelegde plaat (SC4) verloor haar vorm, het prisma bleef in de assen van de doos staan. | (a) Een plaat met een vorm houdt die vorm als zij plat ligt: de langste maat langs x, de andere langs z, de dikte omhoog. De strook (de rand waar de plaat over haar hele lengte loopt; de kale rand van HS18) ligt op z = 0, het uitstek daarna. (b) Het vel (HS18, V208) ligt op de T: het basispaneel is de T-zijde van het vel (het paneel met de strook langs de rand y = 0 van de uitslag; `basis` in `schotpapierUitstek`), ook als de achterkant van het uitstek groter is. Zo ligt in het beeld "leg het vel plat" en "leg de plaat op het vel" de T van het vel in dezelfde richting als de T van de plaat (tweede lezer, Doos met luikjes met magneet 20a en 20b: "de T van het vel en de T van de plaat wijzen tegen elkaar in"). Past een basispaneel in twee standen even goed, dan telt de stand waarbij de rest van het vel op het karton komt (de rand om het eind van het uitstek, de strook van het vel op de strook van de plaat). (c) In het beeld "flappen haaks" staat de plaat op haar strook als die voet ten minste 100 mm² is (BC31, V102); het uitstek wijst omhoog. Anders blijft zij liggen ("flappen plat"). Voorbeeld: Doos met luikjes met magneet, stap 20: AS1 is 56 × 25 × 2 met een strook van 8 en een uitstek van 20 × 17; de voet is 56 × 2 = 112 mm²: zij staat. `modulair-mm-064@klein`: AS1 66 × 26,3, strook 5; de rand van het vel ligt op z = 26,3 (was op z = 0, met de strook van het vel in de lucht). De telling van VT1 verandert: 658 vouwsymbolen (was 660). |
| V279 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** PN3, G-3: (a) het beeld van de proef van pen en lus (`beeld.sluitProef`) had geen proefsymbool (BC36 kende de zin niet). De lezer bij 6e en 7e: "Wat de twee gekruiste stukken zijn (lipje, lus, pen) staat er niet bij"; "er is geen pictogram (geen proef, geen aandrukken)". (b) In het beeld "lipje op K4" (6d, 7d) was het lijmvlak een streepje van 0,6 × 8 mm op de snijkant van K4. De lezer: "Er is geen groene arcering, dus waar precies de lijm komt is niet te zien." | (a) `beeld.sluitProef` is op een kaart met `herzien` een proefzin (`PROEF_ZINNEN_090`, `isProefZin`): het beeld heeft het symbool "controleer" (BC36). De pen en de lus hebben in de beelden van het lipje en van de proef hun naam ("pen", "lus"; `rolkort.pen`, nieuw in beide talen). (b) Raakt het lipje K4 alleen op de snijkant (elk contact kleiner dan 25 mm²), dan toont het beeld het lijmdeel van PN1 op de plaat: 25 lang (de maat 24 … 25 van het lipje dat op K4 ligt) × 8 breed. Een oude kaart (o4) houdt haar beeld. |
| V280 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** HT3, G-5: de lijn van een naam ("strook folie", "tweede strook") begon in het midden van de tekst en liep door de letters. De lezer bij folie op het papier 8b: "De oranje aanwijslijn loopt dwars door het woord 'folie' heen (de tekst lijkt doorgestreept)"; bij Magneetdoos met pen en lus 7c: "de aanwijslijn van 'band' begint in het woord zelf". | De lijn begint aan de rand van het vak van de tekst, 0,2 mm erbuiten, aan de kant van het punt waar zij heen wijst. Ligt dat punt in het vak, dan is er geen lijn. Zonder `herzien` blijft de lijn zoals zij was (G22). |
| V281 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** MF3, G-4: in het beeld "plak de tweede strook op K4" (folie op het papier, 8e) had de pijl een vaste lengte vanaf het begin van de beweging. De lezer: "De pijl is lang en eindigt in het scharnier tussen K3 en K4, niet op de gestreepte rechthoek: je kunt lezen dat de strook naar het scharnier moet." | De pijl eindigt met haar punt op de plaats van de strook, op de afgetekende lijnen (`vast: "eind"`); zij begint boven die plaats. Hetzelfde geldt voor de eerste strook op de wand (8b en 3b; tweede lezer bij 8b: "de pijl eindigt op de bovenrand van de wand, niet op de lijnen"). Zonder `herzien` blijft de pijl zoals zij was (G22). |
| V282 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** HS28, G-6: de lezer bij Ladedoos 3d: "cijfers niet in de legenda"; bij Sieradendoos 3h: "alleen twee van vijf pijlen genummerd". Sinds VT1 staat het nummer van de volgorde aan de boog van een vouwsymbool (V263), niet meer aan een pijl. De legenda toonde de regel "Volgorde van de pijlen: eerst 1, dan 2" alleen bij een pijl met een nummer: op de kaarten met `herzien` was de regel verdwenen. | De regel staat in de legenda als een pijl of een vouwsymbool van de handleiding een nummer heeft (HS21: alleen wat de handleiding gebruikt). De tekst blijft gelijk. Een vouw zonder boog heeft geen nummer (V263): dat blijft zo. Test: `tests/h25-stapg-090.test.ts`, G-6. |
| V283 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** MT57 zegt: "alle nieuwe en gewijzigde beelden". In ronde 0.9.0 verandert bijna elk beeld van een kaart met `herzien` (HT1–HT3, VT1): alleen al 265 vouwbeelden in de 15 voorbeelden. | De lezer kreeg een steekproef: de beelden van de nieuwe recepten (pen en lus 7a–7e, en 6d en 6e op de template; magneetfolie met lijm 3a–3e; magneetfolie op het papier 8a, 8b, 8d, 8e en 8f: 17 beelden) en 35 beelden met de regels HT1–HT8, VT1 en VT2 uit acht kaarten; samen 52 beelden, 3 vellen (HT6) en 3 keer de kolom NODIG (HT7), in twee mappen. Daarna een tweede lezer op de herstelde beelden. De lijst staat in `docs/0.9.0/blinde-lezer.md`. Voorstel voor de gebruiker (tabel "Open"): zo laten, of een ronde met alle vouwbeelden vóór de release. |
| V284 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** VT1, G-7: een boog van een vouwsymbool die achter het vel langs loopt, is gestreept (VT1 b). De legenda zei dat niet. De tweede lezer bij Doos met luikjes met magneet 20c: "gestreepte bogen: staan niet in de legenda". | De regel van het vouwsymbool in de legenda krijgt een tweede zin: "Vouw: om de streep-punt-lijn, zoals de pijl wijst. Gestreept: de pijl gaat achter het vel langs." (Engels: "Fold: around the dash-dot line, the way the arrow points. Dashed: the arrow passes behind the sheet."). De tekst staat in ten hoogste drie regels naast het teken. Geen nieuw teken (W17): alleen de uitleg van een teken dat bij STOP 2 is goedgekeurd. |
| V285 | **Besluit (stap G; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** De CI was na twee pushes van stap G rood op de UI-rooktest (`tests/ui/sluiting-090.spec.ts`, nieuw in deze ronde): de test nam aan dat twee wijzigingen kort na elkaar (twee keer typen; een sleepbeweging van 8 muisbewegingen) altijd één stap in de geschiedenis zijn. OM1 (bouwplan 0.8.4) zegt: één stap na 400 ms rust. Op de machine van de CI kost een wijziging meer dan 400 ms: na één keer ongedaan maken stond de dikte op 0,8 (niet 0,5) en de pen op 50 of 60 (niet 44,9). | De test hangt niet meer van de snelheid af: tussen twee wijzigingen die elk een stap moeten zijn, wacht hij de rust af; na het slepen maakt hij ongedaan tot de plaatsen terug zijn, ten hoogste 8 keer (één per muisbeweging), en toetst dan dat de soort nog pen en lus is en de volgende stap de soort terugzet. De code van de geschiedenis verandert niet (G20). Voorstel voor de gebruiker (tabel "Open"): een sleepbeweging altijd één stap maken (de geschiedenis wacht van muis-neer tot muis-los); dat raakt elke sleepbeweging van 0.8.4 en hoort niet in deze ronde. |
| V286 | **Besluit (stap H; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 3, 14 december 2026).** De eigen controle van elke pagina (stap H; `docs/0.9.0/paginacontrole.md`) vond twee punten die door deze ronde zijn ontstaan. (a) HS28, V282: met de regel "Volgorde van de pijlen" erbij heeft de legenda van een grote kaart twaalf regels symbolen (Doos met luikjes met magneet); zij stonden 4,9 mm uit elkaar en de zin over de tafel (HT7 b) sloot zonder wit aan op de laatste regel. (b) HT3, V268, G-1: in "flappen haaks" is de plaat sinds V277 dicht, met haar code. De naam van het vel (P7 in 23d, P9 in 25d) staat naast de rechter flap, maar haar lijn liep 40 mm dwars over de plaat, onder de code ST1 door, naar de linker flap: het eindpunt was altijd het grootste stuk van het vel. | (a) Bij meer dan tien regels symbolen staan de pijlen in de legenda 15,5 mm uit elkaar (was 19; zoals al bij meer dan vijf soorten pijlen): de regels symbolen staan dan ten minste 6 mm uit elkaar en de zin over de tafel staat vrij. (b) Heeft het deel van een naam meer stukken in beeld, dan eindigt de lijn op het zichtbare punt (HS26) van het stuk dat het dichtst bij de tekst ligt. Voorbeeld: Doos met luikjes met magneet 23d: de lijn van P7 is 5,5 mm lang (was 40) en eindigt op de rechter flap. Alleen met `herzien` (G22). De matrixhash verandert niet (de hash toetst het beeldmodel, niet de plaats van een tekst). Test: `tests/h25-stapg-090.test.ts` (legenda; "Paginacontrole stap H"). |
| V287 | **Besluit van de gebruiker bij STOP 3 (14 december 2026): "bouwen in stap I".** HT8, derde poging (W10): na V243 (kwartbogen) en V277 (de plaat dicht, de vouwlijn van eind tot eind, de maat van de flap) las de blinde lezer in stap H nog niet naar welke kant elke flap vouwt: in het isometrische beeld staat de plaat op haar rand en liggen de twee flappen van een kopse kant, de dikte van het bord uit elkaar, bijna over elkaar. | **De inzet "van boven"** (schets 0.9.0: `flappen-haaks-bovenaanzicht`). Staat de plaat in "flappen haaks" op haar rand (de vouwlijnen rechtop; schot, steun, aanslag, magneetsteun), dan heeft het beeld rechts een cirkel van 30 mm met het bijschrift "van boven" (Engels: "from above") in plaats van een schaal: het eind van de plaat recht van boven gezien. (a) De plaat is een balk in de kartonkleur, op haar dikte; zij ligt aan dezelfde kant van het vouwpunt als in het beeld. (b) Elke flap heeft twee standen: vóór het vouwen een gestreepte lijn in het verlengde van de plaat, na het vouwen een dikke lijn (0,9 mm) in de actiekleur, haaks op de plaat. De twee flappen van één eind gaan uit elkaar: elk naar haar eigen kant. (c) Eén kwartboog met punt per flap, van de gestreepte stand naar de dikke. (d) De maat van de flap (8) staat in de inzet, langs één flap; in het beeld zelf vervalt zij. (e) In het beeld zelf houdt elke vouw alleen haar vouwlijn (VT1 a); de bogen staan in de inzet (was: bogen van 4 mm over elkaar op de rand). (f) Het cirkeltje om het detail staat op het eind van de plaat dat het dichtst bij de inzet ligt (de twee einden zijn elkaars spiegelbeeld): de lijn loopt dan niet over de plaat en haar code. (g) De legenda legt de inzet uit bij het voorbeeld van de loep, alleen als de handleiding haar gebruikt (HS21): "Cirkel "van boven": de vouw recht van boven. Gestreept: de flap vóór het vouwen." Een plaat die plat ligt ("flappen plat") heeft geen inzet: daar is de vouw in het beeld te zien. Alleen met `herzien` (G22): de 19 oude kaarten veranderen niet. Voorbeeld: Doos met luikjes met magneet 3d, 20d, 23d en 25d; Magneetdoos met pen en lus 4d. Blinde lezer (stap I, twee beelden zonder zin): "twee flappen op dit eind, elk naar een andere kant van de plaat, elk over ongeveer 90°"; de plaat ligt aan de juiste kant. Het beeldmodel krijgt het veld `inzet`; de referenties en de matrixhash van de kaarten met deze beelden zijn opnieuw geschreven (W4, changelog). Test: `tests/h25-stapg-090.test.ts` ("Stap I"). |
| V288 | **Besluit van de gebruiker na STOP 3 (14 december 2026): "regels in legenda"** (O-5, O-7, PH-15). De blinde lezer zag de stippen op het binnenpapier (BT3) en de donkere strook magneetfolie (MF3), maar de legenda noemde ze niet. Bij STOP 3 vroeg de gebruiker wat "gestippeld papier" is: geen nieuwe functie, maar de bestaande tekenregel BT3 (papier binnen ΔE 12 van de kartonkleur krijgt stippen). | Twee nieuwe stalen in de rij "Drie kanalen" van de legenda (HS21: alleen als de beelden ze gebruiken; alleen met `herzien`, G22). (a) **"stippen"**, direct na "papier": een plaat met het eerste papier met stippen uit de beelden (niet het vouwkarton, geen magneet); tekst "Gestippeld: papier met bijna de kleur van karton" / "Dotted: paper almost the colour of board". (b) **"magneetfolie"**, als laatste: een plaat met de donkere strook (#4a4541) en het gele merk (#ffe066), zoals in de beelden; tekst "Magneetfolie: de donkere strook; geel: het merk" / "Magnetic sheet: the dark strip; yellow: the mark". (c) Met vijf of meer stalen is een staal 36 hoog (was 40) en de tekst ten hoogste vier regels; zes stalen 28 breed, zeven 24 breed. BC35 leest dezelfde lijst. De tekeningen in de stappen veranderen niet; de referenties en de matrixhash ook niet (de legenda is geen deel van het beeldmodel). Voorbeeld: elke voorbeeldkaart van Modulair heeft nu "stippen" (het binnenpapier #e8dcc8); de Magneetdoos met magneetfolie ook "magneetfolie" (vijf stalen). Test: `tests/h25-stapg-090.test.ts` ("V288"). |

---

## 26. Papierbibliotheek en papier in 3D (vanaf 0.8.2)

Besluiten (plan 0.8.2): B3 de oriëntatie gaat in stappen van 90°, geen vrije hoek. B4 een ontwerp bewaart een verwijzing naar het papier in de bibliotheek, niet de scan; ontbreekt de scan (ander pc), dan toont 3D de kleur. B5 de scan is alleen voor 3D; de PDF (handleiding, aftekentekening) blijft met de kleur; de kleur van een bibliotheekpapier is de gemiddelde kleur van de scan.

### 26.1 De bibliotheek (PB)

| # | Regel |
| --- | --- |
| PB2 | De bibliotheek staat op schijf: `Documenten\Bound\Boxbuilder\Papierbibliotheek\`. Per papier: de scan (origineel), een werkbeeld en één regel in `bibliotheek.json`. In de browser (ontwikkelen, Playwright): in het geheugen, bewaard in localStorage. |
| PB3 | Een regel: `id` (uniek, blijft gelijk), `naam`, `breedte` en `hoogte` in mm, `looprichting` (optioneel: "breedte" of "hoogte"), `soort` ("papier" of "linnen"), `kleur` (gemiddelde kleur van de scan, hex), `origineel`, `werkbeeld` (bestandsnamen), `toegevoegd` (datum). Het bestand wordt met zod gecontroleerd. |
| PB4 | Toegestane scans: JPG, PNG, WebP (herkend aan de eerste bytes). Een ander formaat: melding "Dit formaat kan Bound niet lezen. Bewaar de scan als JPG of PNG."; het bestand komt niet in de bibliotheek. |
| PB5 | Werkbeeld: de scan verkleind tot de lange zijde ≤ 4096 px en ≤ de grootste textuur van de grafische kaart, als JPG kwaliteit 0,9. Het origineel verandert niet. |
| PB6 | Venster "Papierbibliotheek": een raster van kaarten (miniatuur, naam, maat in mm). Knop "Scan toevoegen…" (meer bestanden tegelijk). Per nieuwe scan een formulier: naam (standaard de bestandsnaam), breedte, hoogte, looprichting, soort; "Bewaren" en "Annuleren". |
| PB7 | Heeft de scan een resolutie (dpi in JFIF of PNG `pHYs`), dan vult het formulier breedte en hoogte in uit pixels en dpi. De gebruiker kan de maat altijd wijzigen. |
| PB8 | Wijkt breedte / hoogte (mm) meer dan 2 % af van breedte / hoogte (px), dan de waarschuwing "De verhouding van de scan past niet bij de maat. Het patroon wordt dan uitgerekt." met "Hoogte uit de scan nemen" (hoogte = breedte × px-hoogte / px-breedte) en "Toch bewaren". |
| PB9 | Bewerken (dubbelklik of contextmenu): naam, maat, looprichting en soort. PB8 geldt ook hier. |
| PB10 | Verwijderen (knop of Del, met bevestiging): de bestanden gaan naar de prullenbak. Ontwerpen met dit papier werken door met de kleur (B4). |
| PB11 | Dezelfde naam bestaat al: "Vervangen" / "Beide bewaren" ("<naam> 2") / "Annuleren". |
| PB12 | Test: een PNG met dpi en een JPG zonder dpi toevoegen; de PNG krijgt de maat uit de dpi; een TIFF geeft PB4; een verkeerde verhouding geeft PB8; na herstart is de bibliotheek er nog; verwijderen haalt het papier uit de lijst. |

### 26.2 Papier uit de bibliotheek kiezen (PB)

| # | Regel |
| --- | --- |
| PB13 | "+ Papier toevoegen" (palet) en "+ papiersoort" (papierpaneel) openen een menu: "Nieuw papier (kleur)" (zoals vóór 0.8.2) en "Uit de bibliotheek…". |
| PB14 | "Uit de bibliotheek…" opent de bibliotheek in kiesstand. Een klik of dubbelklik op een kaart: het papier komt als extra rol in het palet, het penseel staat aan met dit papier, het venster sluit. Ctrl-klik kiest er meer, dan "Toevoegen". |
| PB15 | `Papiersoort.bibliotheek` = de id uit PB3 (ook in het bestand). Bij het kiezen: naam, kleur (gemiddelde kleur), soort en één vel met de maat en de looprichting uit de bibliotheek (`aantal` 1). De papierindeling (H16) rekent direct met de echte velmaat. |
| PB16 | Palet en papierpaneel tonen bij een bibliotheekpapier een miniatuur in plaats van de kleurstip. (Vanaf 0.8.3: wat te wijzigen is, staat in PB25a.) |
| PB17 | Een al gekozen bibliotheekpapier opnieuw kiezen geeft geen tweede rol; het penseel gaat aan met de bestaande rol. |
| PB18 | Test: kiezen geeft een extra rol met miniatuur en het penseel aan; het papierpaneel toont één vel met de maat van de scan; bewaren → openen: `bibliotheek` blijft. |

### 26.3 Het papier op het 3D-model (PR)

| # | Regel |
| --- | --- |
| PR1 | Een vlak met een bibliotheekpapier toont de scan als textuur; een gewoon papier de kleur. Het oplichten (oranje) gaat vóór de textuur. |
| PR2 | Ware maat: 1 mm op het model = 1 mm op het papier, in beide richtingen dezelfde schaal. Een vlak kleiner dan het vel toont een deel; een groter vlak toont het patroon herhaald. |
| PR3 | Rechtop (standaard): "boven" = de wereldrichting omhoog (+y) op het vlak geprojecteerd; is die bijna nul (liggend vlak), dan naar achter (−z). "Rechts" = boven × normaal: van buiten gezien niet gespiegeld. Ook voor prisma's en schuine vlakken. |
| PR4 | Doorlopend patroon: de UV's zijn wereldmaten in mm (gesloten stand) langs "rechts" en "boven". Het midden van de scan ligt op het midden van het bekledingsvlak (omvattende doos van al zijn zijvlakken). Op een hoek mag een naad in het patroon zitten. |
| PR5 | De UV's horen bij de geometrie van het blok in de gesloten stand: een klep, deksel of helft die draait of schuift, neemt het patroon mee. |
| PR6 | Eén textuur per bibliotheekpapier, gedeeld door alle vlakken (herhalen, sRGB, mipmaps, maximale anisotropie). Schaal, draai en midden staan in de UV's. Het werkbeeld wordt gelezen als bestand (geen asset-protocol). |
| PR7 | Laadt de textuur nog of ontbreekt het werkbeeld: de kleur, zonder foutmelding in 3D. Het papierpaneel meldt: "Scan niet gevonden in de bibliotheek." |
| PR8 | Een textuur die geen vlak meer gebruikt, wordt opgeruimd; ook bij het sluiten van het ontwerp. |
| PR9 | De rooktest leest voor een vlak met textuur de id van het bibliotheekpapier; `uvVan(blok, zijde)` geeft de UV's. |
| PR10 | Test: `papierUv` (kern, geen three): staand vlak 100 × 50 met een vel 200 × 100 → UV-breedte en -hoogte 0,5; boven = v groter; liggend vlak: boven = −z; twee blokken in één vlak: de UV loopt door. UI: de scharnierdoos bekleed met een bibliotheekpapier; deksel open: het patroon gaat mee. |

### 26.4 Oriëntatie (PO)

| # | Regel |
| --- | --- |
| PO1 | Per bekledingsvlak een draai van 0°, 90°, 180° of 270° (`Bekledingslaag.draai`, ook in het bestand). Ontbreekt = 0° = rechtop (PR3). |
| PO2 | De draai draait het beeld om het midden uit PR4 (met de klok mee, van buiten gezien). Bij 90° en 270° wisselen breedte en hoogte van het vel op het vlak. Nooit rek. |
| PO3 | Penseel uit, klik op een vlak met een bibliotheekpapier: een kleine popup bij de muis met ⟲ (−90°), ⟳ (+90°), "Rechtop" (0°) en de hoek. Geen titel. Esc of een klik buiten sluit hem. |
| PO4 | Penseel aan, de muis op een vlak met een bibliotheekpapier: R = +90°, Shift+R = −90°. Niet tijdens typen. |
| PO5 | In "Papier per vlak" staat bij een vlak met een bibliotheekpapier dezelfde ⟲ / ⟳ en de hoek. |
| PO6 | De draai verandert alleen 3D: geen invloed op uitslagen, papierindeling, looprichting of PDF (0.8.2). |
| PO8 | Test: 90° draaien → de UV-richting "boven" draait mee; bewaren → openen: de draai blijft; "Rechtop" = 0°; andere vlakken met hetzelfde papier veranderen niet. |

### 26.5 Bewerken en de bibliotheek als bron (PB, vanaf 0.8.3)

Besluit B7 (plan 0.8.3): de bibliotheek is de bron, in de hele app. Naam, maat, looprichting, soort en kleur van een bibliotheekpapier komen uit de bibliotheek, voor alle ontwerpen, bij het openen en bij elke wijziging. Bound schrijft geen ontwerpbestanden om. Alleen het `aantal` (en extra vellen) blijft per ontwerp. De kopie in het bestand is een reserve (ander pc, papier verwijderd).

| # | Regel |
| --- | --- |
| PB19 | Elke kaart toont bij hover (en bij focus) rechtsboven ✎ (bewerken) en 🗑 (verwijderen), in beide standen. De knoppen hebben een title en een aria-label ("Bewerken", "Verwijderen"). |
| PB20 | Toetsen op een kaart met focus: E = bewerken, Del = verwijderen (met bevestiging, PB10). |
| PB21 | Rechtsklik op een kaart: een contextmenu bij de muis met "Bewerken", "Categorie wijzigen…", "Ware grootte" en "Verwijderen". Esc of een klik buiten sluit het. |
| PB22 | In kiesstand kiezen ✎ en 🗑 niet (de klik gaat niet naar de kaart); een dubbelklik op de kaart kiest nog steeds. |
| PB23 | Waarden uit de bibliotheek (B7): `metBibliotheek(ontwerp, regels)` (kern, zuiver). Voor elke papiersoort met een `bibliotheek`-id die in de regels staat: naam, kleur en soort uit de regel; het eerste vel krijgt breedte, hoogte en looprichting uit de regel, het `aantal` blijft; de andere vellen veranderen niet. Een onbekende id: niets verandert. Uitkomst: het ontwerp en de lijst verschillen (papier, veld, oud, nieuw). |
| PB24 | De app rekent (stuklijst, papierindeling, aftekening, 3D, handleiding, PDF) met het ontwerp na PB23: bij het openen, bij elke wijziging in de bibliotheek en bij het toevoegen uit de bibliotheek. Bij Bewaren schrijft Bound de huidige waarden als kopie. |
| PB25 | Geeft PB23 bij het openen verschillen, dan meldt het papierpaneel per papier: "<naam>: gewijzigd in de papierbibliotheek (maat 300 × 400 → 320 × 400)." De melding is te sluiten (×). Het ontwerp telt niet als gewijzigd. |
| PB25a | In het papierpaneel zijn bij een bibliotheekpapier naam, kleur, soort en maat en looprichting van het eerste vel alleen te lezen (grijs), met de knop "Bewerken in bibliotheek": de bibliotheek opent met het formulier van dit papier. Aantal en extra vellen blijven te wijzigen. Vervangt PB16. Staat het papier niet (meer) in de bibliotheek, dan is alles te wijzigen (de reserve). |
| PB25b | "Loskoppelen van bibliotheek": het veld `bibliotheek` gaat weg; het papier wordt een gewoon papier met de huidige waarden. Ctrl+Z maakt het ongedaan. |
| PB25c | De vraag bij verwijderen (PB10) krijgt een extra regel: "Ontwerpen met dit papier tonen daarna de kleur en de laatste maat." Is het papier in gebruik in het open ontwerp, dan ook: "Dit papier is in gebruik in het huidige ontwerp." |
| PB26 | Verwijderen gaat in de app naar de prullenbak van Windows (opdracht `naar_prullenbak`, ook voor de scans van de bibliotheek). |
| PB27 | Test: `metBibliotheek` (naam, kleur, soort, eerste vel, aantal blijft, extra vel blijft, onbekende id, geen verschillen). UI: papier X 300 × 400 in ontwerp Y; in de bibliotheek 320 × 400; Y openen geeft de melding en rekent met 320; velden alleen te lezen; "Bewerken in bibliotheek" opent het formulier; Loskoppelen en Ctrl+Z; ✎ en 🗑 zichtbaar bij hover in kiesstand en ✎ voegt niets toe aan het palet. |

### 26.6 Categorie (PC, vanaf 0.8.3)

Besluiten (plan 0.8.3): B1 één categorie per papier, vrije tekst met voorstellen uit de bestaande categorieën; leeg = "Zonder categorie". B2 per categorie een blok onder elkaar met een dunne lijn; de kaarten in rijen over de volle breedte.

| # | Regel |
| --- | --- |
| PC1 | Een regel in `bibliotheek.json` heeft een optionele `categorie` (tekst, getrimd, hoogstens 40 tekens). Ontbreekt = "Zonder categorie". Een bibliotheek van 0.8.2 opent zonder melding. |
| PC2 | Het formulier (nieuwe scan en bewerken) heeft onder Soort het veld "Categorie": vrije tekst met als voorstellen de bestaande categorieën (gesorteerd, zonder dubbele, hoofdletters tellen niet). |
| PC3 | Normaal maken: getrimd, hoogstens 40 tekens; is er al een categorie die alleen in hoofdletters verschilt, dan de bestaande schrijfwijze. Leeg = geen categorie (het veld komt niet in het bestand). |
| PC4 | Meer scans tegelijk: de volgende scan in de rij krijgt de categorie van de vorige. |
| PC5 | "Categorie wijzigen…" (contextmenu) opent een klein venster voor alle gekozen kaarten (of de kaart van het menu); één keer schrijven, één keer laden. |
| PC6 | "Ordenen op": Naam, Categorie, Kleur (PK). Standaard Categorie. De keuze wordt onthouden (localStorage `bound.boxbuilder.papierbibliotheek.orden`). |
| PC7 | Filter "Categorie": Alle categorieën, elke categorie, Zonder categorie. Alleen zichtbaar als er ten minste één categorie is. Niet onthouden. |
| PC8 | Groeperen (`groepeer(regels, orden, filter)`, kern): eerst het filter, dan de groepen. Naam: één groep zonder titel, A–Z (natuurlijke volgorde). Categorie: per categorie A–Z, "Zonder categorie" als laatste; in elke groep A–Z. Kleur: zie PK5. |
| PC9 | Weergave: de groepen onder elkaar, over de volle breedte. Boven elke groep (niet de eerste) een lijn van 1 px; de titel klein en vet met het aantal ("Marmer · 7"). Kaarten in een raster (`repeat(auto-fill, minmax(9.5rem, 1fr))`), 0,8rem tussen de groepen. |
| PC10 | Kiezen, Ctrl-klik, Del en "Toevoegen" werken over alle zichtbare groepen. Een kaart die door het filter verdwijnt, is niet meer gekozen. |
| PC11 | Een papier in een ontwerp verandert niet door een categorie (de categorie is alleen voor de bibliotheek). |
| PC12 | Test: schema (schrijven → lezen houdt `categorie`; > 40 tekens geweigerd; oud bestand zonder categorie); `normaalCategorie`; `groepeer` (Naam, Categorie met "Zonder categorie" als laatste, filter); UI: twee categorieën geven twee blokken met titel en aantal; het filter; "Categorie wijzigen…" voor twee kaarten; de volgende scan krijgt de vorige categorie; de ordening blijft na herstart. |

### 26.7 Hoofdkleur en ordenen op kleur (PK, vanaf 0.8.3)

Besluit B3 (plan 0.8.3): ordenen op kleur gebruikt de nieuwe `hoofdkleur`; `kleur` (gemiddelde kleur) blijft voor de PDF en 3D.

| # | Regel |
| --- | --- |
| PK1 | Een regel in `bibliotheek.json` heeft een optionele `hoofdkleur` (hex). |
| PK2 | Hoofdkleur (`hoofdkleur(rgba)`, kern): uit een versie van 64 × 64 px. Per pixel HSL. Verzadiging < 0,15: één van vijf grijsbakken naar de lichtheid. Anders: 12 tinten (30°) × 3 lichtheden (< 0,3; 0,3–0,7; > 0,7). Bakken met minder dan 1 % van de pixels tellen niet. De bak met de meeste pixels wint; de hoofdkleur is de gemiddelde RGB van die bak. (Doorzichtige pixels tellen niet.) |
| PK3 | Bij een nieuwe scan maakt het werkbeeld ook de versie van 64 × 64; Bewaren schrijft `hoofdkleur`. |
| PK4 | Een regel zonder `hoofdkleur` (bibliotheek van 0.8.2): bij het laden berekent Bound hem uit het werkbeeld en schrijft `bibliotheek.json` één keer opnieuw. Geen werkbeeld: de `kleur` geldt (niet bewaard). |
| PK5 | Kleurgroep (`kleurgroep(hex)`, kern), in deze volgorde getoetst (h in graden, s en l van 0 tot 1): Wit (s < 0,15 en l ≥ 0,85), Grijs (s < 0,15 en 0,15 ≤ l < 0,85), Zwart (l < 0,15), Bruin (h 15–50 en l < 0,45), Rood (h ≥ 345 of < 15), Oranje (15–40), Geel (40–70), Groen (70–165), Blauw (165–255), Paars (255–290), Roze (290–345). |
| PK6 | Ordenen op kleur: groepen in de volgorde Rood, Oranje, Geel, Groen, Blauw, Paars, Roze, Bruin, Wit, Grijs, Zwart; lege groepen vallen weg. In een groep op tint (rood begint bij 345°), dan van licht naar donker. Het filter (PC7) gaat voor. |
| PK7 | Elke kaart toont links van de naam een stip van 8 px in de hoofdkleur. |
| PK8 | De hoofdkleur verandert niets aan een ontwerp (B3). |
| PK9 | Test: 70 % rood en 30 % wit = rood; grijs met 2 % blauw = grijs; de grenzen van `kleurgroep`; de volgorde van `groepeer` op kleur; UI: een bibliotheek zonder hoofdkleur krijgt hem bij het laden. |

### 26.8 Ware grootte (PW, vanaf 0.8.3)

Besluit B4 (plan 0.8.3): "Ware grootte" toont het origineel met 1 pixel van de scan = 1 pixel van het scherm; geen schaal in mm.

| # | Regel |
| --- | --- |
| PW1 | Op elke kaart rechtsonder in de miniatuur een knop ⤢ (20 × 20 px, half doorzichtig wit) "Ware grootte"; ook in het contextmenu (PB21). Ontbreken werkbeeld én origineel, dan geen knop. |
| PW2 | De knop opent een venster over het hele scherm, boven de bibliotheek, achtergrond zwart (90 %). Toetsen en klikken in dit venster gaan niet naar de bibliotheek. |
| PW3 | Het origineel wordt gelezen als bestand (`origineel(id)`: binair lezen, een Blob met het type uit de extensie, een object-URL). Tijdens het laden: het werkbeeld, vergroot, met "Laden…". |
| PW4 | Ontbreekt het origineel: het werkbeeld met de melding "Origineel niet gevonden. Dit is het werkbeeld." |
| PW5 | Zoom: de start is Passend (het hele beeld zichtbaar). Toets 1 = 100 % (1 scanpixel = 1 schermpixel, met `devicePixelRatio`), toets 0 = Passend. Het muiswiel zoomt naar de muis, van Passend tot 400 %. |
| PW6 | Een klik wisselt Passend en 100 %, met het punt onder de muis vast. Slepen schuift het beeld. De zoom is een CSS-transform op het beeld; boven 100 % `image-rendering: pixelated`, anders `auto`. |
| PW7 | Onderbalk: naam, maat in mm, pixels, dpi (uit pixels en maat), zoom en "Sluiten (Esc)". |
| PW8 | Esc (window, in de capture-fase, gaat niet verder) sluit het venster. Terug in de bibliotheek blijven keuze, ordening, filter en scrollstand; de kaart krijgt de focus. Een klik buiten het beeld sluit niet. |
| PW9 | Bij het sluiten wordt de object-URL vrijgegeven. |
| PW10 | Test: ⤢ op een kaart opent het venster met het origineel (pixels en dpi in de onderbalk); 1 = 100 %, 0 = Passend; Esc sluit en de kaart heeft de focus; de keuze blijft; zonder origineel: de melding. |

## 27. Modulaire doos (vanaf 0.8.5)

**Status: akkoord (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.5).** De voorstellen V1 … V7 en V13 (27.12) zijn besluiten. Bron: "Bound – brainstorm en plan 0.8.5 modulaire dozen, magneetsluiting en inzetten" (MR1–MR16, 5.4 pasregels, ME1–ME3), de besluiten B1–B16 en "Bound – bouwplan 0.8.5" (MD1–MD6, MK1–MK11). Dit hoofdstuk bevat alleen wat 0.8.5 bouwt. De rest staat in 27.10.

- De nummers MR en ME zijn de nummers van het plan. Nieuwe regels: MA (opbouw), MS (pasregels) en MR17 en hoger.
- **Voorstel** = het plan en het bouwplan geven deze maat of keuze niet. De gebruiker bevestigt hem bij STOP 1 (27.12).
- De voorbeelden rekenen met t = 2, p = 0,2 en ts = t + 2p = 2,4. De test `tests/h27-h28-regeldocument.test.ts` rekent elk voorbeeld na met de bouwstenen van H11 en H12.
- De vier voorbeelden (bouwplan 3.5): **Lege basisdoos** (bak 200 × 130 × 70, één vak), **Naaidoos** (scharnierdoos 240 × 150 × 100, 2 vakken; vak 1: niveau 1 van 48, niveau 2 met een losse bak met lussen), **Schrijfdoos** (scharnierdoos 280 × 120 × 70, één vak, niveau 1 van 36, op niveau 2 een schuifbak met 2 vakken) en **Bak in bak** (de Naaidoos, met in de losse bak 2 rijen en in één vak een kleinere bak met 2 vakken).

### 27.1 Begrippen

Gebruik deze woorden in de code, de tests, de teksten en de documenten. Gebruik geen synoniemen.

| Begrip | Betekenis |
| --- | --- |
| **Basisdoos** | De buitenste doos. In 0.8.5: een bak (met of zonder los deksel) of een scharnierdoos. |
| **Ruimte** | De binnenruimte van de basisdoos of van een losse bak: een vakindeling (H12) en per vak de niveaus. |
| **Vak** | Een deel van de plattegrond van een ruimte, tussen wanden en schotten (H12). |
| **Niveau** | Een laag in de hoogte van één vak. Niveau 1 is onder. |
| **Vloer** | Waar een niveau op rust: de beklede bodem (niveau 1) of de bovenkant van de steunen. |
| **Cel** | Eén vak op één niveau. De cel is het doel van elk gereedschap. |
| **Pad** | De plaats van een cel in de boom (MA6). |
| **Module** | Wat in een cel zit. In 0.8.5: een losse bak (ook als schuifbak). |
| **Drager** | Waar een niveau op rust. In 0.8.5: steunen aan de korte zijden, aan de lange zijden of rondom. |
| **Steun** | Een beklede strook van grijsbord tegen een binnenwand. De bovenkant draagt een bak. Een steun houdt geen voorwerp vast. |
| **Losse bak** | Een bak die de gebruiker uit zijn cel tilt. Hij heeft een eigen ruimte. |
| **Schuifbak** | Een losse bak met de halve lengte van zijn cel. Hij schuift over de steunen. |
| **Pasregel** | Een speling of marge van een module, gemeten na het bekleden (27.6). |

**Nieuwe begrippen (vanaf 0.8.6).** **Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6) (bouwplan 0.8.6, hoofdstuk 4). "Drager" en "Module" hierboven gelden voor 0.8.5; vanaf 0.8.6 gelden de regels hieronder.

| Begrip | Betekenis |
| --- | --- |
| **Dek** | Een plaat van grijsbord die op een cel ligt. Vier soorten: tussenbodem, dichte bovenkant, dekseltje, klep (27.14). |
| **Tussenbodem** | Een vast dek tussen twee niveaus. De bovenkant is de vloer van het niveau erboven. |
| **Dichte bovenkant** | Een vast dek op het bovenste niveau van een vak. |
| **Dekseltje** | Een los dek op het bovenste niveau, met een greep. |
| **Klep** | Een dek op het bovenste niveau met een linnen scharnier aan één zijde. |
| **Drager** (herzien) | Waar een niveau of een dek op rust. Een drager heeft een soort (steun, richel of vakken) en zijden (kort, lang of rondom; bij vakken ook "geen"). |
| **Richel** | Een beklede strook van grijsbord, 12 hoog, hoog tegen een binnenwand. De bovenkant draagt een bak of een dek. De richel staat niet op de vloer. |
| **Mal** | Een strook grijsbord uit de rest. De maker zet de mal op de vloer tegen de wand en legt de richel erop. Zo komt de richel op de goede hoogte. Hulpmiddel in de stuklijst (GV3). |
| **Vakken als steun** | De schotten van een cel hebben de hoogte van een steun. Hun bovenkant draagt de bak of het dek erboven. |
| **Cel met een eigen ruimte** | Een cel die zelf in vakken is verdeeld. De schotten staan op de vloer van de cel. |
| **Deksteun** | Een drager (steun, richel of vakken) onder een dek op het bovenste niveau. |
| **Scharniersteun** | De steun of richel aan de scharnierzijde van een klep. Het linnen van de klep zit eraan vast. |
| **Opening** | De plaats in een buitenwand waar een lade doorheen schuift of een deurtje in draait (H30). |
| **Volle opening** | Een opening over de hele lengte van de wandplaat. De wand bestaat dan uit stroken (BK1, H11.4). |
| **Gedeeltelijke opening** | Een opening in een deel van de lengte. Zij is een gat of een uitsparing. |
| **Gat** | Een opening door de plaat heen, binnen de omtrek. |
| **Uitsparing** | Een opening door de plaat heen die de rand raakt (veelhoek, H19.1, D7). |
| **Inkeping** | Een verdieping die niet door de plaat gaat (H28, MG5). |
| **Kant** | De buitenwand van een lade of deurtje: voor, achter, links of rechts. |
| **Deurtje** | Een scharnierend luik in een opening van een buitenwand. |
| **Aanslag** | Een strook aan de binnenkant van de wand waar een deurtje tegenaan sluit. |
| **Greep** | Lussen, lusje, lipje, knop, halve maan of duimuitsparing. |

**Let op:** het plan 0.8.5 (R2-6) noemt de uitsparing "inkeping aan de rand". H28 gebruikt "inkeping" al voor de verdieping van een magneet. Vanaf 0.8.6: **inkeping = niet door, uitsparing = door en aan de rand, gat = door en binnen de omtrek** (H30, OP1).

### 27.2 Opbouw (MA)

| # | Regel |
| --- | --- |
| MA1 | Template-id `modulair`. Invoer: Li, Wi, Hi (de binnenmaat van de basisdoos, H11.1). Het ontwerp krijgt het optionele veld `modulair`: de basis ("bak" of "scharnier"), de schakelaar `deksel` (alleen bij de basis bak) en de ruimte van de doos. Een bestand zonder dit veld opent zoals in 0.8.4. Voorbeeld: de Lege basisdoos is basis "bak", Li × Wi × Hi = 200 × 130 × 70, één vak, geen deksel. |
| MA2 | De basisdoos rekent met de bestaande regels. Basis "bak" = O1 (H11.1; met de schakelaar Deksel: MR15). Basis "scharnier" = O2 (H11.1 en H11.3). Voorbeeld: bak 200 × 130 × 70 → A 200 × 130; B 204 × 72 (2×); C 130 × 72 (2×); karton buiten 204 × 134 × 72. Scharnierdoos 240 × 150 × 100 → K1 = K3 = 250,5 × 159,5; K2 = 250,5 × 102,5; doos 250,5 × 159,5 × 106,5. |
| MA3 | **Gelijkheid.** Een modulair ontwerp zonder niveaus en zonder bakken geeft dezelfde kartonstuklijst, dezelfde bekledingsvlakken en dezelfde stappenlijst als O1 (basis bak) of O2 (basis scharnier) met dezelfde maten en dezelfde vakindeling. Voorbeeld: basis bak 225 × 150 × 35 met 3 + 3 vakken geeft de testwaarden van O1 (H11.6): buiten 229 × 154 × 37; hs = 33,5; lang schot 224,5 × 33,5; kort schot 73,5 × 33,5 (4×). |
| MA4 | Een **ruimte** = een vakindeling van H12, ongewijzigd (richting, rijen, vakken, aandeel of vaste maat, methode; V3 en V4), en per vak een lijst niveaus van onder naar boven. De sleutel van een vak is "rij.vak", geteld vanaf 0. De doos heeft één ruimte; elke losse bak heeft een eigen ruimte. Verandert de vakindeling, dan verhuist de inhoud mee met zijn vak; een vak dat verdwijnt met een module erin, geeft een melding (MR22). Voorbeeld: de Naaidoos heeft 1 rij met 2 vakken: netto 239,6 × 149,6 → elk vak 118,6 × 149,6. Vak "0.0" heeft 2 niveaus, vak "0.1" heeft 1 niveau. |
| MA5 | Een **niveau** heeft: een hoogte (parameter: afgeleid of vastgezet, MR18), een drager (kort, lang of rondom; standaard kort, besluiten B3 en B10) en een module (leeg of een losse bak). Het bovenste niveau heeft geen hoogte: het krijgt de rest (MR17). Niveau 1 ligt op de bodem en heeft geen drager. Voorbeeld: Naaidoos, vak 1: niveau 1 = hoogte 48 (vastgezet), leeg; niveau 2 = de rest (52,1), drager kort, een losse bak. |
| MA6 | Het **pad** van een cel is "rij.vak.niveau", geteld vanaf 0. Een cel in een losse bak: het pad van de cel met de bak, een schuine streep, en het pad in de bak. Een tekst voor de gebruiker noemt nooit een pad (TS4), maar "Bak in vak 1" of "Steunen in vak 1". Voorbeeld: "0.0.1" = rij 1, vak 1, niveau 2 (de cel met de losse bak van de Naaidoos). "0.0.1/0.1.0" = in die bak: rij 1, vak 2, niveau 1. |
| MA7 | Elke ruimte is een **segment** (H12.4, H12.8): het paneel Vakken, het bovenaanzicht en het slepen van een schot (H12.5) werken er ongewijzigd op (besluit B16). De ruimte van de doos heeft het segment-id "bak", zoals O1 en O2 (nodig voor MA3). De ruimte van een losse bak heeft als id het pad van zijn cel. De gastheer van de schotten volgt uit de geometrie (SC2): het kleinste onderdeel dat het segment omvat. Voorbeeld: de schuifbak van de Schrijfdoos is het segment "0.0.1"; zijn schot van 112,5 × 29 heeft de schuifbak als gastheer, niet de doos. |
| MA8 | **Kaders** (MR16, besluit B13). (a) Ten hoogste 3 bakken in elkaar: doos › bak › bak › bak. (b) Elke zijde van een vak ≥ vmin = 20 (V4). (c) De binnenhoogte van een losse bak ≥ 15. (d) Ten hoogste 3 niveaus per vak. Elk gereedschap en elke invoer toetst de kaders (MR22). Voorbeeld: (b) 11 vakken in de rij van de Naaidoos: (239,6 − 10 × 2,4) ÷ 11 = 19,6 < 20: geweigerd, "Kies minder vakken of maak de doos langer." |

### 27.3 Netto maat van een cel

| # | Regel |
| --- | --- |
| MR1 | De netto maat van een cel volgt uit de binnenmaat van de basisdoos, de vakindeling en de niveaus. Ruimte van de doos: netto Li − 2p × Wi − 2p (H11.1); ruimtehoogte Hr = Hi − p (van de beklede bodem tot de bovenrand van de wand). Vak: V3 (H12). Cel: lengte en breedte = de vakmaat min de steunen van de niveaus erboven (MR2); hoogte = van zijn vloer tot de vloer van het niveau erboven, of tot de bovenrand van de wand (MR17). Voorbeeld: Lege basisdoos: netto 199,6 × 129,6, Hr = 69,8; de enige cel is 199,6 × 129,6 × 69,8. Naaidoos: Hr = 99,8. |
| MR2 | Een **steun** is een strook van grijsbord, dikte t, bekleed als een schot (H11.2): bekleed ts = t + 2p. Hij staat op de beklede bodem, tegen een wand, een schot of een hogere steun. Hoogte (karton) = de som van de hoogten van alle niveaus eronder − p, naar beneden op 0,5. Lengte = de vrije lengte van zijn zijde (de vakmaat, min de steunen die al aan zijn uiteinden staan), naar beneden op 0,5. Papier, zoals schotpapier: (lengte + 2 × 8) × (2 × hoogte + t). Een steun maakt elke cel eronder ts korter aan zijn zijde. Voorbeeld: Naaidoos, vak 1, niveau 2: 2 steunen van 118,5 × 47,5 (48 − 0,2 = 47,8 → 47,5); papier 134,5 × 97; cel niveau 1: 118,6 × 144,8 × 47,7 (149,6 − 2 × 2,4 = 144,8). |
| MR17 | **Vloer en hoogte.** De vloer van niveau 1 is de beklede bodem. De vloer van een hoger niveau is de bovenkant van zijn beklede steunen: de hoogte van de steun (karton) + p. De netto hoogte van een cel = de vloer erboven − zijn eigen vloer. Bovenste niveau: Hr − zijn vloer. Voorbeeld: Naaidoos, vak 1: vloer van niveau 2 = 47,5 + 0,2 = 47,7; cel niveau 2: 118,6 × 149,6 × 52,1 (99,8 − 47,7 = 52,1). |
| MR18 | **Hoogte van een niveau** (voorstel V1). Een hoogte is afgeleid of vastgezet. Afgeleid: de vrije hoogte gelijk verdeeld over de niveaus zonder vastgezette hoogte (het bovenste telt mee): (Hr − de som van de vastgezette hoogten) ÷ het aantal, naar beneden op 1. Slepen of typen zet de hoogte vast (ME1). De netto hoogte van elk niveau is ten minste 15 + t + p + 1,0 = 18,2 (bij t = 2): een bak met een binnenhoogte van 15 past er dan in (MA8 c). Voorbeeld: het gereedschap Niveau op een doos met Hi = 100 en één niveau: 99,8 ÷ 2 = 49,9 → 49; steun 48,5, vloer 48,7, niveau 2 = 51,1. Drie niveaus met niveau 1 vastgezet op 30: (99,8 − 30) ÷ 2 = 34,9 → 34. Te laag: Hi = 36 → 35,8 ÷ 2 = 17,9 → 17 < 18,2: geweigerd, "Maak de doos hoger." |
| MR13 | **Drager** per niveau: steunen aan de 2 korte zijden van het vak ("kort", de standaard), aan de 2 lange zijden ("lang") of rondom (4 steunen). Een korte zijde is een zijde met de kleinste netto vakmaat; zijn beide maten gelijk, dan zijn het de zijden links en rechts. Rondom (voorstel V7): de 2 steunen aan de korte zijden lopen door; de 2 aan de lange zijden staan ertussen. Voorbeeld: Naaidoos, vak 118,6 × 149,6: de korte zijden zijn 118,6 lang; zij liggen tegen de achterwand en de voorwand, niet links en rechts. Rondom in dit vak, niveau 1 van 48: 2 × 118,5 × 47,5 en 2 × 144,5 × 47,5; cel niveau 1 dan 113,8 × 144,8. Richels van één niveau op twee dwarse zijden (rondom, of de scharniersteun als richel) liggen tussen elkaar, zoals steunen (besluit V68). |
| MR12 | Staan er steunen van twee niveaus aan dezelfde zijde, dan staat de hoge steun tegen de wand en de lage steun daarbinnen, tegen de hoge. De hoge steun komt eerst (MR23). Voorbeeld: vak 118,6 × 149,6 met 3 niveaus, niveau 1 en 2 elk 30, beide drager kort: steun van niveau 3: 118,5 × 59,5 tegen de wand; steun van niveau 2: 118,5 × 29,5 ertegenaan; cel niveau 1: 140 breed; cel niveau 2: 144,8; cel niveau 3: 149,6; hoog 29,7, 30 en 40,1. |

**Drager: steun, richel en vakken (aanvulling op 27.3, vanaf 0.8.6).** **Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6) (bouwplan 0.8.6, 6.9; besluiten K2 en K10). De steun van 0.8.5 verandert niet (G11): een ontwerp zonder `dragerSoort` geeft de uitvoer van 0.8.5. De voorbeelden rekenen in de Naaidoos, vak 1 (118,6 × 149,6), niveau 1 van 48. Doorsneden: `docs/0.8.6/schets/steun.svg`, `richel-met-mal.svg` en `vakken-als-steun.svg`.

| # | Regel |
| --- | --- |
| DR1 | Een drager heeft een **soort** (steun, richel of vakken) en **zijden** (kort, lang of rondom; MR13). De soort is een keuze per niveau en per dek. Standaard: steun, kort (B3, B10). De bovenkant van elke drager ligt op dezelfde hoogte: de hoogte van de steun (MR2, DK3). De vloer, de hoogte van het niveau en de eigenaar van de niveaulijn hangen dus niet af van de soort. Voorbeeld: steun, richel en dragend schot hebben hun bovenkant (karton) op 47,5; de vloer van niveau 2 ligt op 47,7. |
| DR2 | **Richel.** Een strook grijsbord, dikte t, bekleed als een schot (ts = t + 2p; papier (lengte + 2 × 8) × (2 × 12 + t)), hoogte MS9 = 12. Hij zit tegen de wand, het schot of de steun aan zijn zijde. Zijn bovenkant ligt op de hoogte van DR1. Lengte: zoals de steun (MR2). Een richel hangt alleen in de cel direct onder wat hij draagt; hij loopt niet door lagere cellen. Is de cel onder de richel lager dan 12 + 15 (voorstel: een bak van 15 moet eronder passen), dan weigert het gereedschap de soort richel, met de remedie "Kies steunen". Voorbeeld: 2 richels van 118,5 × 12, bovenkant op 47,5, onderkant op 35,5; papier 134,5 × 26. Te laag: niveau 1 van 26: de cel eronder is 25,7 hoog, lager dan 27: geweigerd. |
| DR3 | **Netto maat onder een richel.** De cel onder een richel houdt de volle lengte en breedte (anders dan MR2). Een module in die cel blijft onder de richel: haar cel is zo hoog als de onderkant van de richel (DK8, LC3). De volle maat geldt voor wat horizontaal in de cel schuift: een lade (LC3). Een losse bak gaat recht omhoog uit zijn cel en staat daarom tussen de richels: zijn cel is netto breedte − 2 × ts, zoals onder steunen (besluit V38). Voorbeeld: cel niveau 1: 118,6 × 149,6 × 47,7 (met steunen: 118,6 × 144,8); losse bak in die cel: binnen 112 × 138 × 32 (MR4, MR5 met een cel van 118,6 × 144,8 × 35,5). |
| DR4 | **Mal.** Elke richelhoogte heeft één mal: een strook grijsbord uit de rest, onbekleed, met de hoogte van de vloer tot de onderkant van de beklede richel. **Formule (voorstel):** mal = de hoogte van de steun (karton, MR2 of DK3) − 12. De steun is al op 0,5 afgerond (H1.1); de mal heeft dus geen eigen afronding, en de bovenkant van de richel komt precies op de hoogte van DR1 (de richel is aan de onderkant niet bekleed, zoals een schot). Lengte = de lengte van de richel. De mal staat op de hoogste vloerplaat onder de richel (DK4). De mal staat in de stuklijst onder Hulpmiddelen (zoals GV3). Is er geen vloerplaat in de cel (de cel rust zelf op steunen zonder tussenbodem), dan meet de mal vanaf de bodem van het vak. Voorbeeld: mal = 47,5 − 12 = 35,5; mal 118,5 × 35,5. Met een tussenbodem (DK3): Sieradendoos, steun 39 → mal 27. |
| DR5 | **Richel plaatsen** (samenvoeging, verbinding lijm, zoals MR23). Volgorde in de gastheer: na "steunen plaatsen". De samenvoeging noemt de wand, de richting en de mal. Richels bekleden gebruikt het recept van het schot. Recept: beeld "mal op de vloer tegen de wand" en beeld "richel op de mal, tegen de wand" (lijmvlak, richtlijnen, de maat van de mal); daarna "haal de mal weg" (HM9). Voorbeeld: Naaidoos met richels: "Richels in vak 1 plaatsen": mal 35,5 tegen de achterwand, richel 118,5 × 12 erop; daarna de voorwand. |
| DR6 | **Vakken als steun** (MR3 van het plan, K10). De cel onder een niveau of onder een dek krijgt een eigen ruimte (MD13, MR27). De schotten daarin hebben de hoogte van een steun (DR1), niet de gewone schothoogte van H11.2. Hun bovenkant draagt de bak of het dek. Voorwaarde: de cel heeft een vloer (de bodem of een tussenbodem); anders weigert het gereedschap, met de remedie "Maak eerst een tussenbodem". Voorbeeld: dragende schotten 47,5 hoog in plaats van 46,5 (H11.2: 47,7 − 1 = 46,7 → 46,5). Met drager kort en 2 rijen in de cel (118,6 × 144,8): schot 118,5 × 47,5; papier 134,5 × 97; 2 vakken van 118,6 × 71,2. |
| DR7 | **Steunen aan de wand bij vakken als steun.** Standaard blijven de steunen aan de gekozen zijden staan; de schotten dragen mee. De gebruiker kan de zijden op "geen" zetten. Dan dragen alleen de schotten. De app meldt "De bak kan kantelen" als de schotten de middelste helft van de bak niet omvatten, in de lengte en in de breedte. **Maat (voorstel):** per richting vanaf de buitenkant van de buitenste dragende schotten; de middelste helft is het deel van de beklede bak van ¼ tot ¾, op zijn plaats in de cel (met de speling). De app weigert niet (AR10). Voorbeeld: zijden "geen", 3 rijen in de cel van 149,6 (2 schotten evenwijdig aan de voorwand): de schotten dragen van 48,27 tot 101,33; de middelste helft van de bak loopt van 37,95 tot 111,65: melding. Een kruis (2 × 2 vakken): de schotten lopen in beide richtingen over de volle maat: geen melding. |
| DR8 | **Eén eigenaar** (ME1, ME3). De bovenkant van een dragend schot en de bovenkant van een richel zijn een greep met dezelfde eigenaar als de steun: de hoogte van het niveau eronder. Slepen zet die hoogte vast. Een dubbelklik geeft haar weer vrij (ME2). Voorbeeld: van 48 naar 52 → steun 51,5, richel van 39,5 tot 51,5, mal 39,5, dragend schot 51,5. |
| DR9 | **Terug naar steun.** Heeft de cel onder een drager van de soort "vakken" nog maar één vak, dan wordt de soort weer "steun" en vervalt de eigen ruimte. Staat de zijde op "geen", dan worden de zijden weer "kort". De gum op een dragend schot haalt dat schot weg (zoals H12). Voorbeeld: de cel met 2 vakken van 118,6 × 71,2: de gum op het schot → 1 vak → 2 steunen van 118,5 × 47,5, zoals de Naaidoos van 0.8.5. |
| DR10 | **Niet samen.** Een cel met een eigen ruimte heeft zelf geen module; de modules staan in haar vakken. Een cel met een lade heeft geen eigen ruimte (LC2). Voorbeeld: de cel "0.0.0" met 2 vakken: een losse bak kan in "0.0.0/0.0.0" of "0.0.0/0.1.0" staan, niet in "0.0.0". |
| DR11 | **Onderdelen** (G7). Richels van één cel zijn samen één onderdeel van de soort `steun`. Dragende schotten zijn een onderdeel van de soort `schotten` (bestaat); hun gastheer volgt SC2. Geen nieuwe soort onderdeel. Voorbeeld: de Naaidoos met richels heeft 5 onderdelen, zoals in 0.8.5: bak, schotten in de bak, richels in vak 1 (2 richels), losse bak, kast; en 1 hulpmiddel: de mal 118,5 × 35,5. |
| DR12 | **Draagvlak** (besluit V2). De app toont bij de cel het draagvlak per drager: steun en richel ts min de speling; een dragend schot ts over zijn hele lengte. Voorbeeld: steun 2,4 − 1,1 = 1,3; richel 2,4 − 1,1 = 1,3; dragend schot 2,4 over 118,5. |

### 27.4 Losse bak en schuifbak

| # | Regel |
| --- | --- |
| MR4 | Een **losse bak** is de bouwsteen bak (H11.1). Zijn buitenmaat na bekleden = de netto maat van de cel − 2 × MS1. De invoer van de bouwsteen: Li = netto lengte van de cel − 2 × MS1 − 2p − 2t, naar beneden op 0,5; Wi op dezelfde manier. Voorbeeld: Naaidoos, cel niveau 2 (118,6 × 149,6 × 52,1): 118,6 − 2 − 0,4 − 4 = 112,2 → 112 en 149,6 − 6,4 = 143,2 → 143; de bak is binnen 112 × 143 × 48,5; karton buiten 116 × 147 × 50,5; bekleed 116,4 × 147,4 × 50,7; speling 1,1 per zijde. De bak rust op de steunen: draagvlak per steun 2,4 − 1,1 = 1,3 (open vraag V2). |
| MR5 | De bovenrand van een losse bak ligt ten minste MS3 onder de bovenkant van zijn cel: de bovenrand van de wand (bovenste niveau) of de vloer van het niveau erboven (voorstel V4; het plan noemt alleen de bovenste bak). Hi van de bak = netto hoogte van de cel − MS3 − p − t, naar beneden op 0,5. Voorbeeld: Naaidoos: 52,1 − 1 − 0,2 − 2 = 48,9 → 48,5; de beklede bak is 50,7 hoog en ligt 1,4 onder de wandrand. |
| MR16 | **Bak in bak.** Een losse bak heeft dezelfde boom als de doos: een ruimte met vakken, niveaus en bakken, binnen de kaders van MA8. De ruimte van een bak: netto Li − 2p × Wi − 2p, Hr = Hi − p (met de Li, Wi en Hi van de bak). Schotten in een bak: H11.2 en LD4. Voorbeeld: Bak in bak: ruimte van de bak: netto 111,6 × 142,6, Hr = 48,3; 2 rijen: elk vak 111,6 × 70,1; de bak in de bak: binnen 105 × 63,5 × 45, karton buiten 109 × 67,5 × 47, met 2 vakken van 51,1 × 63,1. |
| MR19 | **Schuifbak** (bouwplan MK7). Een losse bak die langs de lange zijde van zijn cel schuift. De drager is altijd "lang". Buitenmaat na bekleden in de schuifrichting = de halve netto lengte van de cel (voorstel V6); dwars = netto breedte − 2 × MS2. De hoogte volgt MR5. Voorbeeld: Schrijfdoos (K1 = K3 = 290,5 × 129,5; K2 = 290,5 × 72,5; doos 290,5 × 129,5 × 76,5), niveau 1 van 36: 2 steunen van 279,5 × 35,5 tegen de achterwand en de voorwand; cel niveau 2: 279,6 × 119,6 × 34,1; schuifbak: 279,6 ÷ 2 − 0,4 − 4 = 135,4 → 135; binnen 135 × 113 × 30,5; karton buiten 139 × 117 × 32,5; schuifweg 279,6 − 139,4 = 140,2; 2 vakken van 66,1 × 112,6; schot 112,5 × 29. |
| MR20 | **Lussen** (voorstel V3). Een losse bak kan 2 lussen van band hebben om hem uit te tillen (schakelaar; bij een schuifbak standaard uit). Elke lus zit in het midden van een korte wand van de bak, aan de binnenkant: de twee uiteinden liggen 15 op de wand, onder het binnenpapier; de lus steekt 25 boven de rand uit en ligt plat naar binnen als de doos dicht is. Onder een vast dek heeft een losse bak standaard geen lussen; onder een dekseltje of klep liggen zij plat over de rand (dikte 0,6, binnen MS3). Een lus telt mee in de controle op botsingen (besluit V39). Maten zoals het lusje van een lade (LT1, LT5): band 6 breed, lengte 2 × 25 + 2 × 15 = 80 per lus. De band staat in de stuklijst. Moment: na buiten bekleden, vóór binnen bekleden (zoals BV3). Voorbeeld: Naaidoos: band 6 breed, 2 × 80. |

### 27.5 Deksel

| # | Regel |
| --- | --- |
| MR15 | **Deksel.** De schakelaar Deksel op de basisdoos bak geeft het opgezette deksel van O1 (H11.6, "O1 met deksel"): F = karton buiten van de bak + 2p + s (s = 1,0 totaal), naar boven op 0,5; G = (F-lengte + 2t) × hd, 2×; H = F-breedte × hd, 2×; hd = max(15; 0,35 × Ho), naar boven op 1; Ho = Hi + t + p. De randhoogte hd is berekend; de gebruiker kan haar vrijgeven en zelf invullen (B15). De basisdoos "bak met los deksel" is geen aparte soort. Voorbeeld: Lege basisdoos met deksel: Ho = 72,2; 0,35 × 72,2 = 25,27 → hd = 26; F 205,5 × 135,5; G 209,5 × 26 (2×); H 135,5 × 26 (2×). Geen bovengrens: Hi = 150 → Ho = 152,2 → hd = 54. |

### 27.6 Pasregels (MS)

Alle pasregels gelden **na** het bekleden; de app telt p al mee. Door het afronden op 0,5 (H1.1, naar beneden) is de echte speling de pasregel of tot 0,25 per zijde meer.

| # | Regel |
| --- | --- |
| MS1 | Losse bak in zijn cel: 1,0 per zijde (besluit B4). Voorbeeld: cel 118,6 lang → beklede bak ten hoogste 116,6; na het afronden 116,4 (speling 1,1). |
| MS2 | Schuifbak, per zijde dwars op de schuifrichting: 1,0. Voorbeeld: cel 119,6 breed → beklede bak ten hoogste 117,6; na het afronden 117,4. |
| MS3 | Bovenrand van een bak onder de bovenkant van zijn cel: 1,0 (besluit B4). Voorbeeld: cel 52,1 hoog → beklede bak ten hoogste 51,1; na het afronden 50,7. |
| MS4 | De pasregels staan in het materiaalprofiel, in een nieuwe groep (bouwplan MK9). Een bestand zonder deze waarden gebruikt de standaard. De speling van één bak is vrij te geven (ME2). Voorbeeld: een profiel met MS1 = 1,5 geeft in de Naaidoos een bak van binnen 111 × 142. |
| MS5 | **Dekseltje, klep en deurtje, per zijde: 1,0** (dekseltje: besluit B4; klep en deurtje: voorstel). Vanaf 0.8.6. Aan de scharnierzijde van een klep en een deurtje geldt de spleet g (KP3, DT3). Voorbeeld: vak 118,6 → dekseltje bekleed ten hoogste 116,6; karton 116 (bekleed 116,4; speling 1,1). |
| MS6 | **Bovenkant van een dek onder de bovenrand van de wand: 0,5** (voorstel). Vanaf 0.8.6. Voorbeeld: Naaidoos, Hr = 99,8: de bovenkant van het dek ligt ten hoogste op 99,8 − 0,5 = 99,3; na het afronden van de deksteun op 99,1 (DK5). |
| MS7 | **Vast dek, per zijde: 0,5** (voorstel). Vanaf 0.8.6. Voorbeeld: vak 118,6 → vast dek bekleed ten hoogste 117,6; karton 117 (bekleed 117,4; speling 0,6). |
| MS8 | **Lade: sl**, de bestaande regel van H11.5 (totaal per richting; standaard 1). Vanaf 0.8.6. Voorbeeld: Sieradendoos, ladevak 254,8 breed: lade 253 (sl = 1); bekleed 253,4. |
| MS9 | **Hoogte van een richel: 12** (plan 5.4, besluit B4). Vanaf 0.8.6. Voorbeeld: Naaidoos: richel 12 hoog, van 35,5 tot 47,5 (DR2). |

### 27.7 Eén eigenaar per maat (ME)

| # | Regel |
| --- | --- |
| ME1 | Elke greep in 3D heeft één eigenaar: één parameter in de boom. Slepen schrijft direct in die parameter en zet hem vast. Er is geen pop-up "Doorvoeren of Uitzondering" (H8.4 geldt niet voor de modulaire doos). Eigenaars in 0.8.5: een wand → Li, Wi of Hi; een schot → de vakmaat (H12.5); een niveaulijn → de hoogte van het niveau eronder. Voorbeeld: Naaidoos, de niveaulijn van 48 naar 52 → steun 51,5, bak binnen 44,5 hoog. |
| ME2 | Een maat die volgt uit een andere maat, toont het slot: "berekend". Een klik op het slot geeft de maat vrij; de gebruiker typt een eigen waarde en de maat is vastgezet (B15). In 0.8.5: de hoogte van een niveau (MR18), de randhoogte van het deksel (MR15) en de speling van een losse bak (MS1). De netto lengte en breedte van een cel hebben als eigenaar de vakmaat (vaste maat, H12.3 punt 6); de netto hoogte heeft als eigenaar de hoogte van het niveau (voorstel V5). Voorbeeld: Naaidoos, speling 1,5 → bak binnen 111 × 142. |
| ME3 | De eigenaarstabellen van H8.2 krijgen geen regels voor de modulaire doos. Elke module levert zijn eigen grepen met hun eigenaar (contract AR3, punt 7). Voorbeeld: de steunen van de Naaidoos leveren 1 greep (de bovenkant van de steun, as y) met als eigenaar de hoogte van niveau 1 (48). |
| MR9 | Twee vastgezette maten die samen niet passen: de app waarschuwt en noemt beide maten. De app corrigeert niet stil (zoals H8.3, regel 6). Voorbeeld: Hi = 100 (Hr = 99,8), niveau 1 vastgezet op 60 en niveau 2 op 45, met een niveau 3 erboven: "Niveau 1 (60) en niveau 2 (45) passen samen niet in de hoogte van 99,8. Maak een van beide lager of geef er een vrij." |

### 27.8 Weigeren en melden

| # | Regel |
| --- | --- |
| MR22 | **Reden en remedie** (bouwplan MK4, MK11; AR10). Een gereedschap dat niet kan, wordt geweigerd: de tooltip noemt de reden en de remedie, en het ontwerp verandert niet. Een wijziging van een maat die een kader breekt, gaat wel door: de app meldt wat niet meer past, met de remedie. Geen stille correctie. Meldingen in 0.8.5: bak te laag (MA8 c), vak te smal (MA8 b), twee vastgezette maten passen niet (MR9), een module verliest zijn vak (MA4). Voorbeeld: Naaidoos, niveau 1 van 82 → de bak is binnen 14,5 hoog (minimum 15): "Maak niveau 1 lager of de doos hoger." |
| MR26 | **Buitenwand** (vanaf 0.8.6). Een cel raakt een buitenwand als er geen ander vak tussen de cel en die wand ligt. De kanten volgen elkaar met de klok mee vanaf voor: voor, rechts, achter, links (besluit V61). Een klik met het gereedschap Lade op een lade zet haar aan de volgende kant; een wand die geen buitenwand is of geen volle opening geeft, wordt overgeslagen; de klik weigert alleen als er geen andere wand is. Voorbeeld: Lege basisdoos met 3 × 3 vakken: 8 van de 9 cellen raken een buitenwand; de middelste niet (LC1 a, DT1). |
| MR27 | **Cel met een eigen ruimte** (vanaf 0.8.6; K5, K10; MD13). Een cel met een vloer kan een eigen ruimte hebben: een vakindeling van H12. De schotten staan op de vloer (H12.9). Dragen zij niets, dan hebben zij de gewone schothoogte (H11.2: de netto hoogte van de cel − 1, naar beneden). Dragen zij een niveau of een dek, dan geldt DR6. Voorbeeld: Lege basisdoos, niveau 1 van 34 met een tussenbodem (vloer 33,6); niveau 2 met 2 vakken: cel 36,2 hoog → schot 35. |
| MR28 | **Rand van het deksel** (vanaf 0.8.6). Bij de basis bak met Deksel ligt elke opening geheel onder de rand van het deksel, met 1 ertussen. **Formule (voorstel):** het deksel ligt met F op de wand en G is hd hoog (MR15); de onderrand ligt dus hd − t onder de bovenrand van de wand. De bovenkant van de opening ligt ten hoogste op (Hi + t) − (hd − t) − 1, gemeten op de wandplaat. Het papier maakt de rand iets hoger; de regel is dus aan de veilige kant. Het gereedschap weigert anders, met de remedie "Maak de rand van het deksel lager of het niveau lager". Voorbeeld: Lege basisdoos met deksel (hd = 26): 72 − (26 − 2) − 1 = 47. Een lade op niveau 1 van 48: opening tot 47,5: geweigerd; van 46: tot 45,5. |

**Meldingen en weigeringen van 0.8.6** (aanvulling op MR22). Meldingen (de app weigert niet): "Deze cel is niet bereikbaar" (DK7), "De bak kan kantelen" (DR7). Weigeringen met reden en remedie: lade (LC1, LC6), klep en dekseltje (KP1, KP9), deurtje (DT1), richel (DR2), vakken als steun (DR6), opening (OP3), rand van het deksel (MR28).

### 27.9 Onderdelen, bouwvolgorde en handleiding

| # | Regel |
| --- | --- |
| MR21 | **Onderdelen** (gesloten lijsten, G7). Nieuwe soort onderdeel `steun`: de steunen van één vak zijn samen één onderdeel, met als gastheer de bak waarin het vak ligt. Een losse bak is een onderdeel van de bestaande soort `bak`; zijn schotten volgen SC1 en SC2. Gelijke losse bakken doen hun stappen samen (× n), zoals de bakken van de bakkentoren. Voorbeeld: de Naaidoos heeft 5 onderdelen: bak, schotten in de bak, steunen in vak 1 (2 steunen), losse bak, kast. |
| MR23 | **Steunen plaatsen** (nieuwe samenvoeging, verbinding lijm). Volgorde in de gastheer (SC3): skelet → buiten → binnen → schotten bekleden → schotten plaatsen → steunen bekleden → steunen plaatsen → daarna elke andere samenvoeging met die gastheer (bak op de kast, bak passen). De hoge steun komt vóór de lage (MR12). De samenvoeging noemt de wand en de richting; de app raadt ze niet uit het contact. Steunen bekleden gebruikt het recept van het schot (SC4, SC6). Voorbeeld: Naaidoos, "Steunen in vak 1 plaatsen": 2 steunen van 118,5 × 47,5, één tegen de achterwand en één tegen de voorwand; daarna "Bak op de kast". |
| MR24 | **Bak passen** (nieuwe samenvoeging, verbinding schuif, zoals deksel passen). Een losse bak is helemaal klaar (skelet, buiten, lussen, binnen, schotten, eigen steunen en eigen bakken) vóór hij in zijn cel gaat. De gastheer is dan ook klaar. In één vak gaat de bak van het laagste niveau eerst. Voorbeeld: Bak in bak: eerst de kleine bak (109 × 67,5 × 47) in zijn vak van de losse bak; daarna de losse bak in vak 1 van de doos, op de steunen, met 1,1 speling per zijde. Ook een dekseltje of klep in de losse bak gaat erin vóór de losse bak in de doos gaat (besluit V79). |
| MR25 | **Recepten** (bouwplan MH2, MH3). Bestaand: bak bouwen, bak bekleden, schot bekleden, schotten plaatsen, deksel passen, bak op de kast. Nieuw: het beeld "steun tegen de wand" (lijmvlak, richtlijnen, de maat van de hoogte) en het beeld "bak op de steunen" (richtlijnen, de speling). Eén handeling per beeld (H25). Geen opvulbeeld en geen reservebeeld: een stap zonder recept is een harde fout (BC14). Voorbeeld: het beeld "steun tegen de wand" van de Naaidoos toont de maat 47,5; het beeld "bak op de steunen" toont de speling 1,1. |
| MR29 | **Volgorde van openen** (vanaf 0.8.6). Eerst het deksel of de kast. Daarna kleppen en dekseltjes. Lades en deurtjes zijn onafhankelijk. `standBij` is de enige bron (L5). Voorbeeld: Theedoos, schuif "Uit elkaar": van 0 tot 0,25 gaat het deksel (hd = 26) open; van 0,25 tot 0,5 komen de 3 dekseltjes omhoog (MU23). Een scharnier van een module botst niet met de delen van het deksel of de kast van de basis: die zijn dan al open (besluit V73). |
| MR30 | **Gum** (vanaf 0.8.6). De gum haalt weg in deze volgorde: module (bak of lade) → deurtje → dek → niveau. Haalt de gum een lade weg, dan blijft het dek liggen; de melding DK7 volgt. De gum haalt alleen het bovenste niveau van een vak weg; op een lager niveau weigert hij, met de reden "Boven dit niveau ligt nog een niveau" (MR22, vanaf 0.8.5; besluit V54). Voorbeeld: Sieradendoos, de cel met de lade (vak 1, niveau 1): klik 1 haalt de lade weg (de melding "niet bereikbaar" volgt), klik 2 de tussenbodem van 258 × 158, klik 3 weigert (boven niveau 1 ligt de losse bak op niveau 2). Daarna op niveau 2: klik 4 haalt de losse bak weg, klik 5 het niveau; vak 1 heeft dan nog één niveau. |

**Recepten van 0.8.6** (aanvulling op MR25; bouwplan 0.8.6, hoofdstuk 7). Bestaand: steunen bekleden en plaatsen, schot bekleden (ook voor de richel), schotten plaatsen, plaat bekleden (BK3), romp met ladevak (H11.4), lade bouwen, bekleden en lusje (BV3), `ladePassen`, scharnier onder het papier (N49, N50), `deurenOpRomp` (D2), boog van D7. Nieuw: "mal op de vloer" en "richel op de mal" (DR5); "bak (of plaat) op de schotten" (DR6); "plaat op de steunen" (DK10); "opening snijden" en "papier in de opening insnijden" (OP6, OP8); "lade in de opening" met de dubbele pijl; "dekseltje past"; "klep en scharniersteun op het linnen" en "klep in de cel" (KP4); "aanslag plaatsen" en "deurtje in de opening" (DT5); "knop zetten" (GP4). Eén handeling per beeld; geen stap zonder recept (BC14); geen opvulbeeld (MH7). Voorbeeld: Naaidoos met richels: 2 beelden voor de richel aan de achterwand (mal 35,5, richel 118,5 × 12) en 1 beeld "haal de mal weg".

### 27.10 Later (niet in 0.8.5)

| Onderwerp | Regel van het plan | Wanneer |
| --- | --- | --- |
| Schotten dragen mee | MR3 | later |
| Tussenbodem; "Niveau 1 is niet bereikbaar" | MR6 | 0.8.6 |
| Lade of deurtje in een cel aan een buitenwand | MR7 | 0.8.6 |
| Van binnen naar buiten: de netto maat van een cel vastzetten, de basisdoos volgt | MR8 | 0.9 (kandidaat) (F6; zie V5) |
| Eigen borddikte per module | MR10 | 0.9 (kandidaat) (F8) |
| Een cel met een klep: de module blijft onder de richels | MR11 | 0.8.6 |
| Een steun staat op de dekplaat van een lade (tweede zin van MR12) | MR12 | 0.8.6 |
| Bovenkant dicht | MR14 | 0.8.6 |
| Pasregels: los dekseltje 1,0; richel 12; lade (H11.5); scharnierspleet van klep en deurtje (H21) | 5.4 | 0.8.6 |
| Modules lade, klep, dekseltje, deurtje, tussenbodem, greep; plaat met gaten | 5.2, AR12 | 0.8.6 |
| Gevouwen inzet en vouwkarton; Magneetdoos als basisdoos | hoofdstuk 8 | 0.8.7 |
| Toren, zwenkniveaus, bestaande templates omzetten | hoofdstuk 12 | 0.9 (kandidaat) (F10) |

**Stand na 0.8.6 (akkoord).** Wat de tabel hierboven aan 0.8.6 gaf, staat nu hier: schotten dragen mee (MR3) → DR6–DR10; tussenbodem en "niet bereikbaar" (MR6) → DK1–DK4, DK7; lade of deurtje (MR7) → 27.15 en 27.17; een module onder een dek (MR11) → DK8; een steun boven een tussenbodem (tweede zin van MR12) → DK4; bovenkant dicht (MR14) → DK5, DK6; de pasregels → MS5–MS9; de modules en de plaat met gaten → 27.14–27.18 en H30.

**Niet in 0.8.6** (bouwplan 0.8.6, hoofdstuk 2):

| Onderwerp | Wanneer |
| --- | --- |
| `herzien` voor de 19 oude kaarten (O5); kraagdoos en chitsu (O10) | 0.9 (kandidaat) (F9); eigen kleine versie |
| Schotten die schuin of gebogen dragen; eigen borddikte per drager | 0.9 (kandidaat) (F8) |
| Klepstop; valse bodem; schuifdeksel | 0.9 (kandidaat) (F1) |
| Lade in een losse bak; niveaus of bakken in een lade; frontplaat aan een lade in een cel | 0.9 (kandidaat) (F2) |
| Venster in een klep | 0.8.7 |
| Valklep (scharnier onder of boven); deurtje in een schot | 0.9 (kandidaat) (F1, F4) |
| Magneet op een klep, een deurtje of een lade (K1) | 0.8.7 |
| Gevouwen inzet en vouwkarton; Magneetdoos als basisdoos | 0.8.7 |
| Toren, zwenkniveaus, oude templates omzetten | 0.9 (kandidaat) (F10) |

**Bewaard voor later** (bouwplan 0.8.7, 2.1; besluit gebruiker, 7 dec 2026):

| Onderwerp | Wanneer |
| --- | --- |
| BL1: lades boven elkaar aan dezelfde kant, met de constructie van de Ladekast. Eén opening over alle lades; de tussenbodem loopt door tot de buitenkant van de wand; zijn voorrand is bekleed en ligt in het zicht tussen de ladefronten, zoals de legplank van de Ladekast (O5). Geen wandstrook tussen de lades. In 0.8.7 weigert de app twee volle openingen boven elkaar in één wand (HS3; I15) | 0.9 (kandidaat) (F3), bij het omzetten van de Ladekast naar een modulaire beschrijving; **klaar in 0.9.5** (LK1–LK3) |

**Bewaard voor 0.9** (bouwplan 0.8.8, 2.1; besluit gebruiker, 12 dec 2026). 0.8.8 is alleen herstel en snelheid; 0.8.8 bouwt geen functie uit deze tabel (FB1). Het plan 0.9 kiest eruit (FB3). De rijen van de tabellen "Later" (27.10, 28.6, 29.6, 30.2) die bij F1–F11 horen, hebben de waarde "0.9 (kandidaat)" (FB2). De verwijzingen `// BL1` en `// BL2` in de code blijven staan (FB4). De test `tests/h27-regeldocument-088.test.ts` controleert dat geen rij verdwijnt (MT49).

| # | Functie | Bron | Wanneer |
| --- | --- | --- | --- |
| F1 | Klepstop; valse bodem; schuifdeksel; valklep | 27.10 | 0.9 (kandidaat) |
| F2 | Lade in een losse bak; niveaus of bakken in een lade; frontplaat aan een lade in een cel | 27.10 | 0.9 (kandidaat) |
| F3 | Lades boven elkaar aan dezelfde kant, zoals de Ladekast | BL1, I15 | 0.9 (kandidaat) |
| F4 | Deurtje in een schot; een gat dat geen rechthoek is; een venster dat geen rechthoek is; spiegel | 30.2 | 0.9 (kandidaat) |
| F5 | Een SVG-pad inlezen als uitsnede | BL2, I16 | 0.9 (kandidaat) |
| F6 | Plateau van grijsbord met een verdiept bed; de cel neemt de maat van het voorwerp over | 29.6, I14, MR8 | 0.9 (kandidaat) |
| F7 | Pen en lus op de Magneetdoos; magneetfolie | 28.6 | 0.9 (kandidaat) |
| F8 | Eigen borddikte per module of drager; schotten die schuin of gebogen dragen | 27.10 | 0.9 (kandidaat) |
| F9 | `herzien` voor de oude kaarten; kraagdoos en chitsu | 27.10 | 0.9 (kandidaat) |
| F10 | Toren, zwenkniveaus, ladetoren; de oude templates omzetten; eigen modules | plan 0.8.5, fase 6 | 0.9 (kandidaat) |
| F11 | Losse tussenwand; sierkeuzes; looprichting per deel en tegenkasjeren; een vouwsymbool voor alle vouwbeelden | I3, I11, I12, E-3 | 0.9 (kandidaat) |

**Bewaard voor 0.9, uit het herstel** (bouwplan 0.8.8, stap H en I; besluit gebruiker bij STOP 3, 13 dec 2026). Punten van de blinde lezer en de paginacontrole die 0.8.8 niet herstelt (G17); het plan 0.9 kiest eruit. Details: `docs/0.8.8/blinde-lezer.md` en `docs/0.8.8/paginacontrole.md`.

| # | Punt | Bron | Wanneer |
| --- | --- | --- | --- |
| R1 | Het gat onder een vel dat nog niet is ingesneden, is nog te zien als een lichter vlak (de plaat onder het vel als één vlak tekenen) | HS27b, J-7, V237 | 0.9 (kandidaat) |
| R2 | Een magneet in een proefbeeld met een label "magneet"; de stip in de loep groter, met een label "stip" | LH-1, LH-2, K-2 | 0.9 (kandidaat) |
| R3 | BC39 ook met randen, maatlijnen en middenlijnen als hindernis; ten minste 1 mm lucht tussen twee labels; een witte rand om een label op een arcering; een binnenwand met de code van de buitenwand eenmaal | LH-3, LH-4, PC-1 | 0.9 (kandidaat) |
| R4 | Een staal "vouwkarton" (de streepjes) in de legenda | LH-5, F-2 | 0.9 (kandidaat) |
| R5 | De tijd naast het symbool "drogen" (niet over het gewicht) | PC-2 | 0.9 (kandidaat) |
| R6 | De vellen met paginavoet en schaal; de lengte van een snijlijn aan de kant van het eigen deel; één schrijfwijze voor de stukken (ST1a op het vel en in de zin); maten vrij van de velrand | PC-3 … PC-6 | 0.9 (kandidaat) |
| R7 | De silhouetten in de kolom NODIG op schaal en compleet; "De tafel;" onder de symbolen als zin | PC-7, PC-8 | 0.9 (kandidaat) |
**Stand 0.9.0** (bouwplan 0.9, ronde 0.9.0; de rijen hierboven blijven zoals bij 0.8.8 staan). R1–R7 zijn de regels HT1–HT7 (25.13). F-1 is HT8. Het vouwsymbool (E-3, in F11) is VT1 en VT2 (25.13). F7 is PN1–PN3 (28.12) en MF1–MF3 (28.13). De andere functies: F8a en F11c (looprichting, tegenkasjeren) in ronde 0.9.1; F1, F4a en F11a in 0.9.2; F4b–d, F5 en F6 in 0.9.3; F2 en F3 in 0.9.4; F10a en F11b in 0.9.5; F10b en F9 in 0.9.6; F8b (schuin of gebogen dragen) is bewaard voor 1.0 (K3).

**Stand 0.9.2** (bouwplan 0.9, ronde 0.9.1 "materiaal", versie 0.9.2; de rijen hierboven blijven staan). F8a (eigen borddikte, MR10) is DI1–DI6 en F11c (looprichting en tegenkasjeren, I12) is LP1–LP3 en TG1–TG2, in 27.23; de besluiten in 27.24 (V297–V315; akkoord bij STOP 1, 2 en 3).

**Stand 0.9.3** (bouwplan 0.9, ronde 0.9.2 "dek, deur en wand", versie 0.9.3; de rijen hierboven blijven staan). F1 (klepstop, valse bodem, schuifdeksel, valklep) is KT1–KT4, VZ1–VZ4, SF1–SF4 en VL1–VL3; F4a (deurtje in een schot, 30.2) is DH1–DH4; F11a (losse tussenwand, I3) is LW1–LW4; de bouwstenen lint en geleider zijn LI1, LI2 en GL1; alle in 27.25. De besluiten staan in 27.26 (V316–V355; V335 vervallen; akkoord bij STOP 1, 2 en 3). Het herstel na stap I: V356–V362, akkoord bij STOP R.

**Stand 0.9.4** (bouwplan 0.9, ronde 0.9.3 "vrije vorm", versie 0.9.4; de rijen hierboven blijven staan). F4b (vrije vorm, gat) is VV1–VV5, F4c (venster met een vorm) is VV6, F4d (spiegel) is SPI1–SPI3 (de acrylspiegel), F5 (SVG-pad overal) is VV7, F6 (verdiept bed, de maat van het voorwerp; MR8, I14, 29.6) is BE1–BE5 en VM1–VM4; O5 (V100) is O5-1; alle in 27.27. De besluiten staan in 27.28 (V363–V437; akkoord bij STOP 1, 2 en 3).

**Stand 0.9.5** (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5; de rijen hierboven blijven staan). F2 (lade in een losse bak, ruimte in een lade, frontplaat) is LN1–LN3, LR1–LR3 en FP1–FP3; F3 (lades boven elkaar; BL1, I15) is LK1–LK3; alle in 27.29. De besluiten staan in 27.30 (V443–V457 akkoord bij STOP 1, V458–V490 bij STOP 2, V491–V513 bij STOP 3).

**Stand 0.9.6** (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; de rijen hierboven blijven staan). F10a (toren, zwenkniveaus, ladetoren, eigen modules; I7, I8, I9) is RP1–RP6 (meer rompen), TO1–TO3, ZN1–ZN4, LO1–LO3 en EG1–EG3; F11b (gevuld deksel, voetjes, etiketvak; I11) is SI1–SI3; alle in 27.31. De besluiten staan in 27.32 (V514–V626; V514–V545 akkoord bij STOP 1, V546 en V547 het antwoord van de gebruiker bij STOP 1, V548–V573 voorlopig uit stap C, V574–V584 voorlopig uit stap D (V583, V584 en V580 (3) akkoord op 24 december 2026), V585–V595 voorlopig uit stap E: de handleiding van de toren, V596–V600 voorlopig uit stap E: de handleiding van de ladetoren, V601–V605 voorlopig uit stap E: de handleiding van de zwenkniveaus, V606–V610 voorlopig uit stap E: de handleiding van de sierkeuzes, V611–V617 voorlopig uit stap F: de kaarten, de matrix en de snelheid, V618 en V619 voorlopig uit het nakijken van stap D, E en F, V620 voorlopig: het rode ontwerp van de matrix, V621 akkoord: "niet bereikbaar" in Meldingen, V622 voorlopig: het binnenvel van de driehoek van een toren met dak, V623 akkoord: geen naad bij lusjes en halve manen in de ladetoren; de uitwerking voorlopig, V624 akkoord bij STOP 1: de twee tekens van de zwenkniveaus; de uitwerking voorlopig, V625 voorlopig: geen kaal karton bij het scharnier van de ladetoren, V626 voorlopig: de voorrand van linnen, de benen in beeld, de namen in de doorsnede en de losse splitpen).

### 27.11 Botsingen met het plan en de mockup

Waar het plan en een bestaand hoofdstuk botsen, geldt het bestaande hoofdstuk (bouwplan E2). De mockup is een voorbeeld van het gedrag, geen bron (G8).

1. **Randhoogte van het deksel.** Plan MR15 en de mockup: 0,35 × de hoogte, tussen 15 en 40. H11.6 heeft de regel al, uit Ho en naar boven op 1 (MR15). H11.6 geldt; de bovengrens van 40 vervalt.
2. **Vakken.** Plan MR16: "ten hoogste 4 vakken per rij en 3 rijen". Dit vervalt: H12 geldt ongewijzigd (besluit B16), met vmin = 20 en de verhouding 1 : vmax (V4).
3. **Speling van het deksel.** De mockup rekent 0,75 per zijde. H11.6 geldt: s = 1,0 totaal.
4. **Schuifbak.** De mockup zet de schuifbak op steunen rondom. Het bouwplan (MK7) zegt: aan de lange zijden. Het bouwplan geldt (MR19).
5. **Steun.** Plan MR2: "de netto lengte van de cel eronder 2 × (t + 2p) korter". Preciezer: de cel wordt korter aan de zijde van de steunen; dat is de lengte of de breedte (MR13).
6. **Afronden.** Het plan en de mockup ronden niet af. H1.1 geldt: een steun en een losse bak passen ín iets → naar beneden op 0,5. Daardoor ligt de vloer tot 0,5 lager dan de som van de niveaus, en is de speling tot 0,25 per zijde groter dan de pasregel.

### 27.12 Besluiten bij STOP 1 (6 dec 2026)

De gebruiker is akkoord met elk voorstel. Bij V2 geldt: zo laten, en het draagvlak tonen.

| # | Vraag | Besluit |
| --- | --- | --- |
| V1 | Het plan noemt geen hoogte voor een nieuw niveau, en geen kleinste hoogte. | MR18: de vrije hoogte gelijk verdeeld, naar beneden op 1; ten minste 15 + t + p + 1,0 netto. (De mockup: de helft, ten minste 18.) |
| V2 | Een losse bak rust per steun op ts − speling = 1,3 mm (bij t = 2). Is dat genoeg? | Zo laten in 0.8.5 (de bron K1 gebruikt ook stroken van bord); de app toont het draagvlak bij de cel. Andere keuze: de speling aan de zijde van de steunen 0,5. |
| V3 | Het plan noemt "lussen van lint", zonder aantal, plaats en maat. | MR20: 2 lussen, midden op de korte wanden, aan de binnenkant, maten van het lusje (LT). |
| V4 | MR5 noemt alleen de bovenste bak. Wat geldt voor een bak onder een ander niveau? | Dezelfde 1,0 onder de vloer van het niveau erboven. |
| V5 | MR8 (netto maat van een cel vastzetten, de basisdoos volgt) staat niet in het bouwplan. | Later. In 0.8.5 schrijft de netto maat van een cel in de vakmaat (H12) of in de hoogte van het niveau (ME2); de doos volgt niet. |
| V6 | "Schuifbak: de halve lengte van de cel" (MK7): welke maat is de helft? | MR19: de buitenmaat na bekleden = de halve netto lengte van de cel. |
| V7 | Rondom: welke steunen lopen door? | MR13: de steunen aan de korte zijden lopen door. |
| V13 | De Schrijfdoos (bouwplan 3.5) heeft geen hoogte voor niveau 1. | 36, zoals in de mockup. |

### 27.13 Testwaarden (t = 2, p = 0,2)

| Voorbeeld | Waarden |
| --- | --- |
| Lege basisdoos 200 × 130 × 70 | karton buiten 204 × 134 × 72; netto 199,6 × 129,6; Hr = 69,8. Met deksel: hd = 26; F 205,5 × 135,5; G 209,5 × 26 (2×); H 135,5 × 26 (2×) |
| Naaidoos 240 × 150 × 100 | doos 250,5 × 159,5 × 106,5; vakken 118,6 × 149,6; steunen 118,5 × 47,5 (2×), papier 134,5 × 97; vloer 47,7; losse bak binnen 112 × 143 × 48,5, karton buiten 116 × 147 × 50,5; band 6 × 80 (2×) |
| Schrijfdoos 280 × 120 × 70 | doos 290,5 × 129,5 × 76,5; steunen 279,5 × 35,5 (2×); vloer 35,7; schuifbak binnen 135 × 113 × 30,5, karton buiten 139 × 117 × 32,5; vakken 66,1 × 112,6; schot 112,5 × 29 |
| Bak in bak | de Naaidoos; in de losse bak 2 rijen van 111,6 × 70,1; kleine bak binnen 105 × 63,5 × 45, karton buiten 109 × 67,5 × 47; vakken 51,1 × 63,1 |

### 27.14 Dek

**Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6); bouwplan 0.8.6, 6.1; de voorstellen staan in 27.19 en zijn besluiten. 27.14 t/m 27.18 en H30 bevatten alleen wat 0.8.6 bouwt (bouwplan 0.8.6, hoofdstuk 2). De voorbeelden rekenen met t = 2, p = 0,2, ts = 2,4, sl = 1, g = t + 1 = 3 en o = 15. De test `tests/h27-h30-regeldocument.test.ts` rekent elk voorbeeld na met de bouwstenen van H11 en H12. De voorbeelden (MU26; maten: voorstel V34): de **Naaidoos** (27.13), de **Sieradendoos** (scharnierdoos 260 × 160 × 110, één vak; niveau 1 van 42 met een lade voor; niveau 2 een losse bak met 3 vakken), de **Theedoos** (bak met Deksel 240 × 90 × 70; 3 vakken, elk met een dekseltje met lipje) en de **Doos met luikjes** (bak 240 × 90 × 70; vak 1 een klep, vak 2 open, vak 3 een deurtje voor met een dichte bovenkant). Doorsnede: `docs/0.8.6/schets/plaat-op-drager.svg`.

| # | Regel |
| --- | --- |
| DK1 | Een dek is een plaat van grijsbord, dikte t, op een cel. Een tussenbodem ligt tussen twee niveaus. De drie andere soorten liggen op het bovenste niveau van een vak, van de doos of van een losse bak. Voorbeeld: Naaidoos, vak 1, tussen niveau 1 en 2: tussenbodem 117 × 148, dikte 2 (DK6). |
| DK2 | **Een dek rust op een drager** (DR1–DR12): steun (standaard), richel of vakken. Tussenbodem: de drager van het niveau erboven (MR13). Bovenste niveau: deksteunen met een eigen soort en eigen zijden (standaard: steun, kort; bij een klep: KP5). Voorbeeld: Naaidoos, vak 2 met een dichte bovenkant: 2 deksteunen van 118,5 × 96,5 tegen de achterwand en de voorwand (DK5). |
| DK3 | **Vloer.** De hoogte van een niveau loopt van vloer tot vloer (MR17). Met een tussenbodem is de vloer van het niveau erboven de bovenkant van de beklede plaat. De steun is dan (t + 2p) lager dan zonder tussenbodem: steun = de niveaus eronder − p − (t + 2p), naar beneden op 0,5. Door het afronden ligt de vloer tot 0,5 lager dan zonder tussenbodem (H1.1). De eigenaar van de niveaulijn verandert niet (ME1). Voorbeeld: Naaidoos, vak 1, niveau 1 van 48 met een tussenbodem: 48 − 0,2 − 2,4 = 45,4 → 45; vloer 45 + 0,2 + 2,4 = 47,6 (zonder tussenbodem 47,7); de losse bak erboven: binnen 112 × 143 × 49. |
| DK4 | **Steunen boven een tussenbodem** staan op de tussenbodem, niet op de bodem (tweede zin van MR12). Een steun staat op de hoogste vloerplaat onder zijn niveau; zijn hoogte telt vanaf die vloer. Voorbeeld: Naaidoos, vak 1 met 3 niveaus: niveau 1 van 48 met een tussenbodem, niveau 2 van 30: steun van niveau 3: 30 − 0,2 = 29,8 → 29,5, op de tussenbodem; vloer van niveau 3 = 47,6 + 29,5 + 0,2 = 77,3. Volgorde: DK10 (besluit V83). |
| DK5 | **Hoogte op het bovenste niveau.** De bovenkant van het beklede dek ligt 0,5 onder de bovenrand van de wand (voorstel, pasregel MS6). Deksteun = de hoogte van de cel − 0,5 − (t + 2p) − p, naar beneden op 0,5. Voorbeeld: Naaidoos, vak 2 (cel 99,8 hoog): 99,8 − 0,5 − 2,4 − 0,2 = 96,7 → 96,5; het dek ligt van 96,7 tot 99,1, 0,7 onder de wandrand. |
| DK6 | **Maat.** Vast dek: de netto maat van het vak min 0,5 per zijde (voorstel, MS7). Dekseltje en klep: min 1,0 per zijde (besluit B4, MS5). Het dek is aan beide zijden bekleed: karton = die maat − 2p, naar beneden op 0,5 (H1.1). Voorbeeld: Naaidoos, vak 118,6 × 149,6: vast dek 117 × 148 (speling 0,6); dekseltje 116 × 147 (speling 1,1). |
| DK7 | **Bereikbaar** (MR6, MR14). Een cel onder een vast dek zonder lade en zonder deurtje geeft de melding "Deze cel is niet bereikbaar", met de remedie: maak een lade of een deurtje, of kies een dekseltje of een klep. De app weigert niet (AR10). Voorbeeld: Naaidoos, vak 2 met een dichte bovenkant: de melding voor de cel onder het dek (vak 2, niveau 1); met een deurtje of een klep: geen melding. |
| DK8 | **Module onder een dek** (MR11, herzien). Met steunen: een losse bak staat tussen de deksteunen; zijn bovenrand ligt ten minste MS3 onder de onderkant van het dek. Met richels: de bak staat tussen de richels (DR3, besluit V38); zijn bovenrand ligt ten minste MS3 onder de onderkant van de richels. Voorbeeld: Naaidoos, vak 2 met een dekseltje (deksteun 96,5; de onderkant van een richel op 84,5): met steunen: losse bak binnen 112 × 138 × 93,5; met richels: losse bak binnen 112 × 138 × 81. |
| DK9 | **Bekleden.** Elk dek is aan beide zijden bekleed (vlaktype vrij-plaat, BK3; tegen kromtrekken). Een vast dek is bekleed vóór het op de steunen komt. De onderkant krijgt het binnenpapier: je ziet haar in de cel eronder; een tussenbodem ligt helemaal in de doos en krijgt aan beide kanten het binnenpapier (besluit V40). Voorbeeld: dikte van een bekleed dek: 2 + 2 × 0,2 = 2,4. |
| DK10 | **Volgorde** (na MR23). Steunen plaatsen → wat in de cel hoort en niet door een opening kan → dek plaatsen → de modules van het niveau erboven. Verbinding: lijm op de bovenkant van de dragers. Recept: "plaat op de steunen" (lijm op de dragers, de plaat van boven, richtlijnen; zoals "bak op de steunen"); de zin noemt de soort drager: steunen, richels of schotten (besluit V42). Voorbeeld: Naaidoos met een tussenbodem in vak 1: 2 steunen van 118,5 × 45 → tussenbodem 117 × 148 → bak passen. De steunen en richels op een tussenbodem zijn een eigen onderdeel; zij komen ná "dek plaatsen" van die tussenbodem (besluit V83). |

### 27.15 Lade in een cel

**Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6) (bouwplan 0.8.6, 6.3; besluit K3). Voorbeeld: de Sieradendoos: netto 259,6 × 159,6, Hr = 109,8; de lade schuift naar voor. Doorsnede: `docs/0.8.6/schets/lade-in-cel.svg`.

| # | Regel |
| --- | --- |
| LC1 | **Waar** (MR7). In elke cel van de doos die een buitenwand raakt (MR26). De lade heeft een `kant`; het gereedschap Lade kiest en wisselt hem (MR26). Er is geen eigen gereedschap `kant` (MD16; besluit V62). Geweigerd, met reden en remedie: (a) de cel raakt geen buitenwand; (b) de kant is de achterwand en de rug van een kast ligt ervoor; (c) de cel ligt in een schuifbak, in een bak in een bak of bij een losse wand (27.29; V444); (d) de opening ligt achter de rand van het deksel (MR28). Voorbeeld: (a) de middelste cel van 3 × 3 vakken; (b) de Sieradendoos met de kant achter (rug K2); (c) een cel in de schuifbak van de Schrijfdoos, of in de bak in de bak van het voorbeeld Bak in bak; (d) de Lege basisdoos met deksel en niveau 1 van 48. |
| LC2 | **Dek erboven, vloer eronder.** Boven een lade ligt altijd een vast dek: een tussenbodem of een dichte bovenkant. Een lade op niveau 2 of hoger ligt op een tussenbodem. Het gereedschap Lade maakt beide erbij. De zijden van de drager onder het dek zijn afgeleid: de twee zijden langs de schuifrichting (K3). De keuze voor de zijden is dan grijs, met de reden. De soort is steun (standaard) of richel. De soort "vakken" kan niet: een cel met een lade heeft geen eigen ruimte. Voorbeeld: Sieradendoos, niveau 1 van 42: 2 steunen van 159,5 × 39 (links en rechts) en een tussenbodem van 258 × 158 (DK3, DK6). |
| LC3 | **Ladevak.** Met steunen: de ruimte tussen de twee steunen, de vloer en het dek. Met richels: de ruimte tussen de wanden, de vloer en de onderkant van de richels. De diepte loopt van de buitenkant van de wand tot de achtergrens van de cel; reikt de cel tot de achterwand, dan is D = Wi + t, zoals H11.4. De lade is de bouwsteen lade (H11.5) met dit vak: sl uit het ontwerp (standaard 1), tf = 0, r = 0. De stopstrook van H11.5 blijft. Het ladevak is gemeten na bekleden; in H11.5 is dat het vak − 2p. Voorbeeld: met steunen: ladevak 254,8 × 39,2, diepte 162; lade 253 × 37,5 × 160; bodem 249 × 156. Daarnaast met richels: ladevak 259,6 × 27; lade 258 × 25,5 × 160; mal 27 (de onderkant van de richel: 39 − 12). |
| LC4 | **Opening** (H30). Hoogte = het ladevak; de onderkant ligt op de vloer. Breedte bij een gedeeltelijke opening = het ladevak, naar buiten op 0,5 (voorstel). Een volle opening loopt over de hele lengte van de wandplaat: naast het ladefront zijn dan de koppen van de zijwanden en van de steunen te zien, zoals bij de romp (H11.4). De kop van een steun aan een opening is bekleed: de flap gaat om de kop (voorstel). Op niveau 1 loopt een opening door tot de onderrand van de wand (een volle opening: geen strook onder; een gedeeltelijke: een uitsparing): onder de opening blijft geen strook van 2 mm staan (voorstel). De strook boven = de wand − (t + p + het ladevak), naar beneden op 0,5. Voorbeeld: Sieradendoos, voorwand 264 × 112: strook boven 264 × 70,5; opening 264 × 41,5; met richels: strook boven 264 × 82,5. Gedeeltelijk: Lege basisdoos met 3 vakken, een lade voor in vak 2, niveau 1 van 30: uitsparing 61 × 29,5, 71,5 van de linkerrand; lade 58,5 × 25,5 × 130. |
| LC5 | **Vakken.** Een lade is een segment (LD1–LD5). Het paneel Vakken en het gereedschap Vakken (W) werken erop. Het segment-id is het pad van de cel (MA7). Voorbeeld: de lade van de Sieradendoos is het segment "0.0.0". |
| LC6 | **Kaders.** De lade is buiten (karton) ten minste 15 hoog en 30 breed (voorstel). Het gereedschap weigert; een maat die het kader breekt, geeft de melding `kader-lade` (MR22; besluit V60). Voorbeeld: Sieradendoos, niveau 1 van 19: lade 14,5 hoog: geweigerd (van 20: 15,5). Lege basisdoos met 6 vakken: lade 25 breed: geweigerd. Met een volle opening (besluit V60): Lege basisdoos van binnen 36 × 130 × 70, één vak, lade voor: lade 29 breed: geweigerd (van binnen 38 × 130 × 70: 31). |
| LC7 | **Beweging.** De lade schuift langs haar kant, over haar hele diepte. INV5: de baan is vrij. De lade hangt niet af van het deksel, behalve bij MR28. Voorbeeld: Sieradendoos: schuifweg 160 naar voor. |
| LC8 | **Onderdelen en samenvoeging.** Onderdeel van de soort `lade` (bestaat). Samenvoeging `ladePassen` (schuif, meet na; bestaat). Gelijke lades doen hun stappen samen (× n). Recept "lade in de opening" met de dubbele pijl (heen en terug, MH9). Voorbeeld: 2 gelijke lades van 58,5 × 25,5 × 130: "Lade bouwen (× 2)". |
| LC9 | **Gelijkheid.** Een lade in een cel heeft dezelfde delen als `bouwLade` met hetzelfde vak. Een wand met een volle opening heeft dezelfde stroken als de romp van H11.4 met dezelfde maten. Een test bewijst beide (MT11). Voorbeeld: romp Li 260, Hk 39,5, Hb 68,5: voorwand boven 264 × 70,5, gelijk aan de strook boven van de Sieradendoos (LC4). |

### 27.16 Klep en dekseltje

**Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6) (bouwplan 0.8.6, 6.4). Voorbeelden: de Theedoos en de Doos met luikjes: netto 239,6 × 89,6, Hr = 69,8; 3 vakken 78,27 × 89,6 (de korte zijden liggen tegen de achterwand en de voorwand). Doorsnede: `docs/0.8.6/schets/klep-met-scharniersteun.svg`.

| # | Regel |
| --- | --- |
| KP1 | **Waar.** Op het bovenste niveau van een vak, van de doos of van een losse bak. Niet in een cel met een lade (daar ligt een vast dek). Voorbeeld: Sieradendoos: niveau 1 heeft een lade en dus een tussenbodem; een klep kan alleen op niveau 2 (de cel is dan 109,8 − 41,6 = 68,2 hoog). Een cel met een lade weigert eerst met de regel van de lade (`ladeNiveau`, LC2), daarna met KP1 (besluit V76). |
| KP2 | **Dekseltje.** Een los dek met een greep. Het rust op de deksteunen. Samenvoeging: schuif, zoals "deksel passen"; recept "dekseltje past". Voorbeeld: Theedoos, elk vak: 2 deksteunen van 78 × 66,5; dekseltje 75,5 × 87 (DK5, DK6). Het dekseltje gaat recht omhoog, 15 boven de bovenrand, na het deksel (een `Ladebeweging`; besluit V74). Gelijke dekseltjes en kleppen zijn één soort (× n), in de stuklijst en de handleiding (besluit V75). |
| KP3 | **Klep.** Een dek met een linnen scharnier aan de zijde `kant` (standaard achter). Tussen de klep en de wand aan die zijde ligt de spleet g = t + 1 (H11.3). Aan de drie andere zijden: MS5. Voorbeeld: Doos met luikjes, vak 1, scharnier achter: 89,6 − 3 − 1,0 = 85,6 en 78,27 − 2,0 = 76,27, min 2p, naar beneden: klep 75,5 × 85; spleet 3. Een klep mag ook tegen een schot liggen: de scharniersteun staat dan tegen het schot (besluit V70). |
| KP4 | **Scharnier** (voorstel). Eén strook linnen aan de onderkant: 10 op de klep en 10 op de binnenkant van de scharniersteun, met daartussen de spleet tussen de klep en de scharniersteun: g − ts = 0,6 (BB8: breedte = spleet + 2 × 10); lengte = de klep − 4 (BB8). De maker zet de klep en de scharniersteun vlak op tafel aan het linnen. Daarna gaat de scharniersteun tegen de wand. Zo is geen maat op het werkstuk nodig. Recepten "klep en scharniersteun op het linnen" en "klep in de cel". Voorbeeld: Doos met luikjes, vak 1: linnen 20,6 × 71,5. De lijm komt op de buitenkant (de rug) van de scharniersteun, het vlak tegen de wand; in het lijmbeeld ligt de klep een halve slag gedraaid naast de doos, zodat de lijm te zien is (besluit V77). De strook op de scharniersteun ligt op zijn karton, zoals die op de klep (BC15; besluit V80). |
| KP5 | **Rusten.** De klep rust op de deksteunen aan de twee zijden haaks op het scharnier. Met de drager rondom ook op een steun aan de vrije rand. **Zijden (voorstel V31):** bij een klep zijn de zijden afgeleid, zoals bij de lade (LC2): de twee zijden haaks op het scharnier, plus de scharniersteun ertussen (zoals rondom, MR13); de keuze "rondom" blijft. Voorbeeld: Doos met luikjes, vak 1: 2 deksteunen van 89,5 × 66,5 en een scharniersteun van 73 × 66,5. Bij een klep telt de keuze lang of kort van de drager niet (besluit V71). |
| KP6 | **Volgorde van bekleden.** Bovenzijde bekleden → scharnier en lipje op de onderzijde → onderzijde bekleden. Het linnen ligt dus onder het papier van de onderzijde (zoals N49). Voorbeeld: klep 75,5 × 85: 1. bovenzijde; 2. linnen 20,6 × 71,5 en lipje 15 × 60; 3. onderzijde. |
| KP7 | **Beweging.** De klep draait van 0 tot ten minste 100° (INV5). Zij opent na het deksel of de kast van de basisdoos (MR29). Voorbeeld: Doos met luikjes, vak 1: 0 tot 100°, om de as boven de scharniersteun. Een klep die voor haar knop lager ligt (KP8), draait tot zij op de bovenrand van de wand rust: ten minste 90° (besluit V63). |
| KP8 | **Knop onder een deksel.** Ligt er een deksel of een kast boven de klep, dan ligt een klep (of een dekseltje) met een knop (knophoogte + 1) lager (zoals LT3). Voorbeeld: Theedoos met een knop van 10 hoog: 69,8 − 0,5 − 11 − 2,4 − 0,2 = 55,7 → 55,5 (deksteun). Ook in een losse bak (besluit V67). |
| KP9 | **Kaders.** De kleinste zijde (karton) van een klep of dekseltje is ten minste 30 (voorstel). Voorbeeld: Theedoos met 7 vakken: dekseltje 29,5 breed: geweigerd (met 6 vakken: 35,5). |

### 27.17 Deurtje

**Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6) (bouwplan 0.8.6, 6.5; besluit K4). Voorbeeld: de Doos met luikjes, vak 3, deurtje voor, scharnier links (van buiten gezien). De voorwand B is 244 × 72. De dichte bovenkant van vak 3 rust op steunen links en rechts (drager lang): met drager kort staat een deksteun voor de opening (DT1). Doorsnede: `docs/0.8.6/schets/deurtje-met-aanslag.svg`.

| # | Regel |
| --- | --- |
| DT1 | **Waar.** Zoals LC1 (a) t/m (d). Ook geweigerd: een cel met een lade, en een wand waar een steun van dit vak voor de opening staat (remedie: kies een andere drager). Het deurtje heeft een `kant` en een scharnierzijde: links of rechts, van buiten gezien. Voorbeeld: Doos met luikjes, vak 3, dichte bovenkant met drager kort: de deksteun van 78 × 66,5 staat voor de opening in de voorwand: geweigerd. |
| DT2 | **Opening.** De doorsnede van de cel aan die wand, met ten minste 8 wand rondom (OP3). Een deurtje heeft dus altijd een gat. Onder het deurtje blijft een drempel staan. De randen van het gat liggen naar binnen op 0,5. Voorbeeld: de doorsnede van de cel loopt van 165,93 tot 239,4 en van 2,2 tot 68,9; met 8 rondom: opening 70 × 56, 166 van de linkerrand en 8 van de onderrand; drempel 8 − 2,2 = 5,8 boven de vloer. |
| DT3 | **Deurtje.** Een plaat in de opening, vlak met de buitenkant van de wand (K4). Speling 1,0 per zijde (MS5). **Spleet aan de scharnierzijde (voorstel):** g = t + 1, zoals de spleet tussen twee platen van een kast (H11.3) en de deuren van D2 (H18.1); "Scharnieren tonen" (H21) toont het linnen in die spleet. De opening is bekleed (OP6): 2p kleiner. Voorbeeld: 70 − 0,4 − 1,0 − 3 = 65,6 en 56 − 0,4 − 2,0 = 53,6, min 2p, naar beneden: deurtje 65 × 53. |
| DT4 | **Scharnier onder het papier** (N49, N54, N55; zoals `deurenOpRomp` van D2). Buitenstrook van linnen op het kale karton, vóór buiten bekleden. Binnenstrook na buiten bekleden. Breedte g + 2 × 10 (BB8); lengte = het deurtje − 4. Voorbeeld: Doos met luikjes: linnen 23 × 49 (buiten en binnen). |
| DT5 | **Aanslag.** Een strook grijsbord van 10 breed aan de binnenkant van de wand, langs de vrije rand; 5 ervan ligt voor de opening (voorstel). Een schot of een steun op die plaats is ook een aanslag; dan vervalt de strook. **Lengte en een steun ernaast (voorstel V23):** de aanslag is zo lang als de opening hoog is; ligt er binnen de 10 een steun die de opening niet raakt, dan stopt de strook tegen die steun. Voorbeeld: vrije rand rechts op 236, de steun begint op 239,4: 239,4 − 231 = 8,4 → aanslag 8 × 56 (5 voor de opening, 3 op de wand). |
| DT6 | **Bekleden.** Het deurtje heeft een eigen vel buiten (omslag aan de drie vrije randen; geen omslag aan de scharnierrand, N54) en een spiegel binnen. De wand volgt OP6. Voorbeeld: deurtje 65 × 53: omslag 15 aan 3 randen; spiegel binnen 61 × 49 (2 van de rand). |
| DT7 | **Beweging.** Het deurtje draait naar buiten van 0 tot ten minste 110° (INV5, KB). "Scharnieren tonen" (H21) toont de stroken. Voorbeeld: Doos met luikjes, vak 3: 0 tot 110°, om de as op de buitenkant van de wand bij 166. |
| DT8 | Een deurtje maakt zijn cel bereikbaar (DK7). Voorbeeld: Doos met luikjes, vak 3: dichte bovenkant en een deurtje: geen melding; zonder deurtje: "Deze cel is niet bereikbaar". |

### 27.18 Greep

**Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6) (bouwplan 0.8.6, 6.6; besluit K8).

| # | Regel |
| --- | --- |
| GP1 | **Gesloten lijst per module.** Losse bak: lussen (MR20) · duimuitsparing · geen. Lade: lusje (LT1–LT5) · halve maan · knop. Klep, dekseltje, deurtje: lipje · knop. Schuifdeksel: lipje · knop · duimuitsparing (V360). Standaard (K8): lade lusje; klep, dekseltje en deurtje lipje; losse bak lussen, maar onder een vast dek geen (de cel is niet bereikbaar, DK7; besluit V39). Voorbeeld: Naaidoos, losse bak: lussen 2 × 80; Sieradendoos, lade: lusje 6 × 80; Theedoos, dekseltje: lipje 15 × 60. |
| GP2 | **Lipje** (voorstel). Een strook linnen, dubbel gevouwen, 15 breed, 15 vrij en 15 gelijmd; lengte 60. In het midden van de vrije rand, onder het papier van de onderzijde. Het lipje staat in de stuklijst. Voorbeeld: lipje 15 × 60, gevouwen 15 × 30, steekt 15 uit; Doos met luikjes, klep 75,5 breed: midden op 37,75. Bij een dekseltje: op de eerste rand zonder deksteun; in 3D ligt het vrije deel plat op de bovenkant gevouwen (besluit V64). |
| GP3 | **Halve maan en duimuitsparing.** Een uitsparing (OP1) in de bovenrand: een halve cirkel met straal 10 (voorstel; vrij te geven). Lade: in het front. Bak: in de twee korte wanden. Schuifdeksel: in de rand aan de schuifkant (V360). De vorm is een veelhoek met een boog in stappen van 10°, zoals D7 (H19.4). De bekleding volgt BK4. Voorbeeld: Sieradendoos: halve maan 20 × 10 in het front van 253 × 37,5, midden op 126,5; 19 punten (0°, 10° … 180°). Naaidoos, losse bak met duimuitsparing: in de korte wanden van 116 × 50,5, midden op 58. Tot stap K is de halve maan grijs, met de reden (besluit V85); de straal wordt vrij te geven in stap K (besluit V86). De zin noemt het midden (besluit V48). |
| GP4 | **Knop.** Een onderdeel dat de gebruiker koopt. Invoer: doorsnee en hoogte (voorstel: 10 en 10). In de stuklijst onder Hulpmiddelen. Recept: één beeld, "prik een gat en zet de knop vast". Een knop onder een deksel: KP8. Voorbeeld: knop 10 × 10 (doorsnee × hoogte); het dekseltje van de Theedoos ligt dan 11 lager. De plaats: op een dekseltje midden; op een klep midden op de breedte en 15 van de vrije rand; op een lade midden op het front (besluit V65). In de stuklijst: lengte = doorsnee, breedte = hoogte (besluit V66). Geen lijm: prik een gat en zet de knop vast (pen of splitpen); Nodig noemt alleen een priem, geen gewicht en geen droogtijd (besluit V78). |
| GP5 | Het gereedschap Greep (G) wisselt de greep van de module onder de muis, in de volgorde van GP1. De optiezone toont de keuzes van GP1. Voorbeeld: 3 klikken op de lade van de Sieradendoos: lusje → halve maan → knop → lusje. Ook bij het dek van een losse bak (besluit V72). |

### 27.19 Besluiten bij STOP 1 van 0.8.6 (6 dec 2026): K1–K10 en V14–V37

**Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6). De besluiten K1–K10 zijn genomen (6 dec 2026, bouwplan 0.8.6, hoofdstuk 3). Hier staan ze met de getallen van de voorbeelden. Daaronder de maten en keuzes die het bouwplan of dit document "voorstel" noemt. De gebruiker is akkoord met elk voorstel (V14–V37, 6 dec 2026; V38–V52 na stap D, 6 dec 2026; V53–V62 na stap E, 6 dec 2026; V63–V81 na stap F, 6 dec 2026; V82–V92 na stap G, 7 dec 2026; V93 bij stap I, 7 dec 2026; V94–V100 na stap I, 7 dec 2026); in de regels heet zo'n maat nog "voorstel", met het nummer van deze lijst.

| # | Besluit | Getallen |
| --- | --- | --- |
| K1 | Magneet op klep, deurtje of lade: naar 0.8.7. | Een klep rust op 2,4 breed (ts); een magneet van 10 × 10 vraagt een vlak van ten minste 20 × 20. |
| K2 | De richel is een keuze naast de steun; de steun blijft de standaard. | Naaidoos: richel 118,5 × 12 van 35,5 tot 47,5, mal 35,5; de cel eronder is 149,6 breed (met steunen 144,8). |
| K3 | Lade: twee dragers langs de schuifrichting, steunen of richels. | Sieradendoos: met steunen lade 253 × 37,5 × 160; met richels 258 × 25,5 × 160. |
| K4 | Deurtje in de wand, met aanslag en scharnier onder het papier. | Doos met luikjes: opening 70 × 56, deurtje 65 × 53, linnen 23 × 49, aanslag 8 × 56. |
| K5 | Vaste vakken boven een tussenbodem: wel (stap D, Ladedoos in stap L). | Lege basisdoos, niveau 1 van 34 met tussenbodem: vloer 33,6; cel 36,2; schot 35. |
| K6 | Achterstand (a) t/m (f). | Stap B klaar: W1 = 45 s; `npm test` 36,0 s; 4 referenties van 0.8.5 gewijzigd door B4. |
| K7 | Doorsnede in 3D, als laatste stap van de bediening; alleen 3D. | Geen getal in de kern (MU27); de schets `docs/0.8.6/schets/` is een tekening, geen weergave. |
| K8 | Standaard greep: lade lusje, klep/dekseltje/deurtje lipje, losse bak lussen. | Lusje 6 × 80; lipje 15 × 60; lussen 2 × 80. |
| K9 | Vier nieuwe kaarten. | Sieradendoos 260 × 160 × 110; Theedoos 240 × 90 × 70; Doos met luikjes 240 × 90 × 70; Ladedoos (stap L). |
| K10 | Vakken als steun. | Naaidoos, vak 1: dragend schot 118,5 × 47,5 (gewoon schot 46,5); draagvlak 2,4 over 118,5. |

| # | Voorstel | Waarde | Waar |
| --- | --- | --- | --- |
| V14 | Bovenkant van een dek onder de wandrand | 0,5 (MS6) | DK5 |
| V15 | Vast dek, per zijde | 0,5 (MS7) | DK6 |
| V16 | Klep en deurtje, per zijde (dekseltje: besluit B4) | 1,0 (MS5) | DK6, KP3, DT3 |
| V17 | Randen van een opening: gat tot de rand 8; tussen twee openingen 10; kleinste opening 20. Ook tussen een uitsparing en een zijrand 8 | 8 / 10 / 20 | OP3 |
| V18 | Lade: de kop van een steun aan een opening is bekleed; op niveau 1 geen strook onder de opening; een gedeeltelijke opening naar buiten op 0,5 | – | LC4 |
| V19 | Kaders van een lade (buiten, karton) | 15 hoog, 30 breed | LC6 |
| V20 | Scharnier van een klep: 10 op de klep, 10 op de scharniersteun, spleet g − ts = 0,6 ertussen; lengte klep − 4 | 20,6 × (klep − 4) | KP4 |
| V21 | Kleinste zijde van een klep of dekseltje | 30 | KP9 |
| V22 | Spleet van een deurtje aan de scharnierzijde: g = t + 1 (H11.3, H18.1); linnen g + 2 × 10 | 3; 23 breed | DT3, DT4 |
| V23 | Aanslag 10 breed, 5 voor de opening; zo lang als de opening hoog is; stopt tegen een steun die binnen de 10 ligt | 10 / 5; voorbeeld 8 × 56 | DT5 |
| V24 | Lipje 15 breed, 15 vrij, 15 gelijmd, lengte 60 | 15 × 60 | GP2 |
| V25 | Straal van halve maan en duimuitsparing | 10 | GP3 |
| V26 | Knop: doorsnee en hoogte | 10 × 10 | GP4 |
| V27 | Kleinste cel onder een richel | 12 + 15 = 27 | DR2 |
| V28 | Mal = de hoogte van de steun (karton) − 12, geen eigen afronding; lengte = de richel | 35,5 (Naaidoos) | DR4 |
| V29 | "De bak kan kantelen": per richting, de buitenste dragende schotten omvatten de beklede bak van ¼ tot ¾ | 48,27–101,33 tegen 37,95–111,65 | DR7 |
| V30 | Rand van het deksel: opening tot (Hi + t) − (hd − t) − 1 | 47 (Lege basisdoos) | MR28 |
| V31 | Zijden van de deksteunen bij een klep: afgeleid, haaks op het scharnier, plus de scharniersteun (zoals LC2) | Doos met luikjes: 2 × 89,5 × 66,5 en 73 × 66,5 | KP5 |
| V32 | Ladevak gemeten na bekleden; in `bouwLade` het vak + 2p; D = Wi + t | Sieradendoos 254,8 → lade 253 | LC3 |
| V33 | Flap in een gat: t + o, ten hoogste de halve opening | 17; gat 30 × 20: 10 | OP6 |
| V34 | Maten van de voorbeelden (de mockup; MU26 noemt geen maten). Sieradendoos met één vak (MU26), niet twee zoals de mockup | 260 × 160 × 110; 240 × 90 × 70 | 27.14 |
| V35 | Drager bij een deurtje: met drager kort staat een deksteun voor de opening en weigert het gereedschap Deurtje (DT1), met de remedie "Kies lange zijden". De kaart Doos met luikjes gebruikt drager lang | vak 3: 2 × 89,5 × 66,5 | DT1, MU26 |
| V36 | Met een tussenbodem ligt de vloer door het afronden van de steun tot 0,5 lager dan zonder (H1.1); zo laten, geen correctie | Naaidoos: 47,6 tegen 47,7 | DK3 |
| V37 | De lussen in het beeld "doos dicht" van de handleiding liggen nog niet plat (alleen in 3D, stap B6); dat komt in 0.9 met O5, niet in 0.8.6 (G1) | 3 referenties blijven gelijk | MR20 |
| V38 | Een losse bak onder richels staat tussen de richels (cel − 2 × ts, zoals onder steunen): hij moet er recht omhoog uit kunnen. De volle maat onder een richel geldt voor een lade (LC3), die horizontaal schuift | Naaidoos: losse bak onder richels binnen 112 × 138 (was 143) | DR3, DK8 |
| V39 | Lussen onder een dek: onder een vast dek standaard geen greep (niet bereikbaar); onder een dekseltje of klep liggen de lussen plat over de rand. Een lus telt mee in de botscontrole | lus 25 boven de rand; MS3 = 1,0; plat 0,6 | MR20, GP1, DK7 |
| V40 | De onderkant van een dek krijgt het binnenpapier; een tussenbodem (helemaal in de doos) aan beide kanten | Naaidoos: dichte bovenkant 117 × 148: boven sierpapier, onder binnenpapier | DK9 |
| V41 | De hoogte van een deksteun volgt DK5 en is niet te slepen | Naaidoos: deksteun 96,5 | DK5 |
| V42 | De lijmzin van "plaat op de steunen" noemt de soort drager (steunen, richels, schotten) | – | DK10 |
| V43 | Kleine punten van de handleiding uit stap D (label onder de loep, oog bij een doorzichtige voorwand, droogsymbool bij de lijm, vakmaten, label onder de zigzag, de delen van "schotten in een cel"): in stap M | blinde lezer D-2 t/m D-7 | MH10 |
| V44 | De flap van een gat is ten hoogste de halve opening en ten hoogste t + de afstand tot de plaatrand − 1 | DT2: onder en boven 9, links 17, rechts 9 | OP6 |
| V45 | `Plaat.uitsparingen` (de omvattende rechthoek van een uitsparing) hoort bij MD14, naast `gaten` | halve maan 20 × 10 op 116,5 en 27,5 | MD14 |
| V46 | Bij een rechthoekig gat: insnijden precies van hoek naar hoek, zonder H3-inkeping in de hoek van het gat; H3 geldt voor de buitenhoeken | gat 70 × 56 | OP6 |
| V47 | De sneden van een gat in de papieruitslag horen bij "na drogen snijden" | – | OP6 |
| V48 | De zin van een halve maan noemt het midden | "met het midden op 126,5 mm van links" | GP3, OP5 |
| V49 | `x0` en `x1` van een opening tellen vanaf de linkerrand van de wand, van buiten gezien; in de strook: x = rib + wand − x | – | MD15 |
| V50 | Meer gaten in één plaat: één beeld met alle maten; stuklijst "met n gaten" | – | OP8 |
| V51 | Een volle opening of een uitsparing aan de bovenrand van een strook, en een gat in een veelhoekplaat: pas bouwen als een module het vraagt. Stand 0.9.4: een vrij gat (ook met een vorm) in een wand of een schot is gebouwd (27.27, V386); een gat in een veelhoekplaat en een volle opening of uitsparing aan de bovenrand blijven later | – | OP7 |
| V52 | INV7 en de delen van een plaat met een gat worden gekoppeld aan de modules: in stap I (de lade) en stap J (het deurtje); bevestigd na het samenvoegen van spoor B (7 dec 2026) | – | OP9 |
| V53 | Een lade op niveau 2 of hoger: gat in het buitenvel (OP6) en de omslag om de bovenrand van de strook onder (WO); in stap I, na het samenvoegen van spoor B. Tot dan weigert het gereedschap (`ladeNiveau`) | – | LC2, LC4 |
| V54 | De gum haalt alleen het bovenste niveau weg (regel van 0.8.5); het voorbeeld van MR30 volgt | Sieradendoos: klik 3 weigert; klik 4 en 5 op niveau 2 | MR30 |
| V55 | Een spiegel van binnenpapier op de binnenkant van elke strook boven en onder een volle opening (WB, WO), ingeslagen om de rand bij de opening; een eigen stap na het binnenkruis; in stap I | – | LC4, OP6 |
| V56 | Onder de zij-omslag van een volle opening vervalt de hoek o × o van de omslag onder | o = 15 | BK1 |
| V57 | Lade passen zonder "Lijm en kwast", en het papier op de lade blijft te zien (KH5): in de modulaire doos nu; in de oudere templates (O4, O5) in 0.8.7, met nieuwe referenties | – | LC8 |
| V58 | Kleine punten van de blinde lezer bij stap E: E-1 (hoogte van de opening) in stap M; E-4, E-5, E-6 en E-8 in 0.8.7 | – | – |
| V59 | De greep van een lade in een cel is één van drie; een halve maan of knop vervangt het lusje. LT1 en LT2 gelden voor de greep "lusje" | lusje 6 × 80 | GP1, LT1, LT2 |
| V60 | De melding bij het kader van een lade heet `kader-lade`. Een tweede voorbeeld van LC6 met een volle opening komt in stap I | 15 hoog, 30 breed | LC6 |
| V61 | De volgorde van de kanten: voor, rechts, achter, links; een wand zonder volle opening wordt overgeslagen | – | MR26 |
| V62 | Geen gereedschap `kant`: het gereedschap Lade zet de lade aan de volgende kant (MD16) | – | LC1, MD16 |
| V63 | Een klep die lager ligt voor haar knop, draait tot zij op de bovenrand van de wand rust (ten minste 90°) | – | KP7, KP8 |
| V64 | Het lipje van een dekseltje komt op de eerste rand zonder deksteun; in 3D ligt het vrije deel plat op de bovenkant | lipje 15 × 60 | GP2 |
| V65 | De plaats van de knop: dekseltje midden; klep midden op de breedte en 15 van de vrije rand; lade midden op het front | klep 116 breed: 58 en 15 | GP4 |
| V66 | De knop in de stuklijst (Hulpmiddelen): lengte = doorsnee, breedte = hoogte | 10 × 10 | GP4 |
| V67 | KP8 geldt ook in een losse bak | knophoogte + 1 | KP8 |
| V68 | Richels van één niveau op twee dwarse zijden liggen tussen elkaar, zoals steunen | – | MR13, DR2 |
| V69 | De test MU26 (cellen) rekent met de cel = de vakmaat min de deksteunen (MR1) | 78,27 × 84,8 | MR1 |
| V70 | Een klep mag tegen een schot liggen; de scharniersteun staat tegen het schot | – | KP3, KP4 |
| V71 | Bij een klep telt de keuze lang of kort van de drager niet | – | KP5 |
| V72 | Het gereedschap Greep werkt ook op het dek van een losse bak | – | GP5 |
| V73 | Een scharnier van een module botst niet met het deksel of de kast van de basis (die zijn al open) | – | MR29 |
| V74 | Een dekseltje gaat recht omhoog, 15 boven de bovenrand, na het deksel | 15 | KP2, MR29 |
| V75 | Gelijke dekseltjes en kleppen zijn één soort (× n) | Theedoos: dekseltje × 3 | KP2, KP3 |
| V76 | Een cel met een lade: eerst de weigering van de lade (`ladeNiveau`), dan KP1 | – | KP1, LC2 |
| V77 | Klep plaatsen: lijm op de rug van de scharniersteun; in het lijmbeeld ligt de klep een halve slag gedraaid. In stap M: 14a in de stand van 14b van achteren gezien; 14c een rechte pijl naar de wand op de hoogte van de scharniersteun | – | KP4 |
| V78 | De knop wordt niet gelijmd: gat prikken en vastzetten; Nodig: een priem | – | GP4 |
| V79 | Een dekseltje of klep in een losse bak gaat erin vóór de losse bak in de doos gaat | – | MR24, KP2 |
| V80 | De linnen strook op de scharniersteun ligt op zijn karton | – | KP4 |
| V81 | Kleine punten van de blinde lezer bij stap F (F-5 maat "15 uit" van het lipje, F-6 vaknummer bij elk dekseltje, F-8 de naam "lipje"): in stap M | – | – |
| V82 | MT19 "Klep op vak 2" is "Klep op niveau 2": de Lege basisdoos heeft één vak; de lade op niveau 1, de klep op niveau 2 | – | MT19 |
| V83 | De steunen en richels op een tussenbodem zijn een eigen onderdeel en komen ná "dek plaatsen" van die tussenbodem | Naaidoos (DK4): steunen 1, tussenbodem, steunen 2 | DK4, DK10 |
| V84 | Lade, Klep, Greep en Vakken blijven na een klik gekozen en tonen de opties van hun cel; Niveau en Bak gaan terug naar Kiezen en kiezen geen cel (zoals 0.8.5, MT7) | – | MU15, MU16 |
| V85 | De halve maan is tot stap K zichtbaar maar grijs, met de reden; met `?proef=1` te kiezen | – | GP3, MU14 |
| V86 | Het lipje houdt vaste maten (V24) en heeft geen veld; de straal van de halve maan wordt vrij te geven in stap K | lipje 15 × 60; straal 10 | MU21, GP3 |
| V87 | De speling van een lade is één waarde voor alle lades van het ontwerp: het veld wijzigt de parameter sl (H11.5); geen speling per lade | sl = 1 | MU21 |
| V88 | De optiezone van Kiezen op een niveau toont de soort van de drager en Bovenkant dicht (of Tussenbodem); de zijden staan alleen in Eigenschappen › Cel (WB1: op 1280 breed past niet meer) | 1280 breed | MU29 |
| V89 | De chips Steun, Richel en Vakken hebben geen icoon | – | MU33 |
| V90 | De kaart Doos met luikjes (deurtje) komt in stap J; de Ladedoos (K5) in stap L | – | MU26 |
| V91 | Uiterste maten: geen werk in 0.8.6 (matrix 0 geldt voor de composities op hun eigen maat); een matrix van maten is een punt voor een later plan | 60 × 30 × 25; 600 × 40 × 40; 80 × 300 × 300 | – |
| V92 | De naam van een vakkensegment noemt de cel: "vak 1 · niveau 1", met "Lade · " of "Bak · " ervoor | Lade · vak 1 · niveau 1 | MD8 |
| V93 | Een wand met een gedeeltelijke opening (uitsparing of gat): het binnenkruis houdt zijn arm aan die kant; het binnenpapier ligt over de flappen van het buitenpapier en wordt na het drogen gelijk met de rand van de opening afgesneden ("na drogen snijden", zoals H15.3) | Lege basisdoos, 3 vakken, lade voor in vak 2: de arm voor krijgt een snede rond 61 × 29,5 | OP6, BK1 |
| V94 | Een smalle, hoge lade (de zijwand van de lade dekt de binnenkant van het front af): de lade ligt voor "lusje vastzetten" en het binnenvel op haar rug, het front boven (zoals de wand bij "papier insnijden" van een gat); alleen die beelden veranderen; in stap M | lade van ongeveer 62 × 90 (binnen 240 × 66 × 100) | BC2b, BC3, LC8 |
| V95 | BC19 bij een volle opening achter gaat mee met V94; in stap M | binnen 113 × 78 × 100 | BC19 |
| V96 | Het gat in het buitenvel tussen de stroken bij een volle opening op niveau 2 (V53) krijgt "papier insnijden" zoals een gat (van hoek naar hoek, de flappen om de randen), in de doos; in stap J | – | OP6, V53 |
| V97 | Het ladevak volgt de opening (naar buiten afgerond, OP3) en mag tot 0,5 breder zijn dan de cel; zo laten: de opening is de maat die de maker snijdt | tot 0,43 breder | LC3, OP3 |
| V98 | De maat van de flap (17) in beeld 3a van "papier insnijden" komt goed in het beeld; in stap J, met het deurtje | gat 70 × 56: flap 17 | OP6 |
| V99 | De strook om een wand met een volle opening ligt ook met de naad achter-links (BK1); de omslagen om de opening en om de bovenrand blijven twee rondes (de opening eerst); de referentie van de Sieradendoos wordt opnieuw geschreven (W4); in stap M | Sieradendoos | BK1, OP6 |
| V100 | Bij een strook om een wand met openingen krijgt de laatste wand van de strook een eigen ronde, met de kijkrichting van de ronde ervoor; de lipjes bij de opening horen bij de ronde van de omslagen (de zin noemt de opening); in stap M | twee-openingen, 3d en 3e | BK1, OP6 |
| V130 | **Besluit 0.8.7** (HS1, V122). De lijm op de onderkant van het dek, langs de rand, geldt bij een dek op steunen; de proef: in een van de vier camera's is de drager na het afsnijden van de wanden minder dan 60 % te zien. Op richels en dragende schotten houdt het dek zijn zin (DK10, V42) | reeks086-127: beeld 18a, 52 % → "Draai het dek om" | DK10, HS1 |
| V131 | **Besluit 0.8.7** (HS5, V99). De naad achter-links bij een volle opening geldt voor de strook van een modulaire doos; de romp van de ladekast (o3, o4: het ladevak) houdt zijn stand, want V99 noemt die niet (G1) | o3, o4: referenties gelijk | BK1, G1 |
| V132 | **Besluit 0.8.7** (HS5, V99). Ligt de volle opening in de wand achter of links (de wanden aan de naad), dan houdt de strook haar stand: de overlap zou in de opening vallen | Basisdoos standaard, lade achter | BK1 |
| V133 | **Besluit 0.8.7** (HS4, HS5). Een volle opening die tot de bovenrand loopt (de strook boven is vervallen, HS4), telt niet voor de naad achter-links (V99): daar heeft de strook geen omslag boven de opening | reeks086-010 klein: zonder dit BC3 in beeld 3c | BK1, HS4 |
| V134 | **Besluit 0.8.7** (HS4). Twee openingen tot de bovenrand in twee rondes: de tweede ronde zegt "Vouw de omslagen om de randen van de volgende opening en wrijf aan." | reeks086-171: zonder dit BC11 in 3e en 3j | BK1, BC11 |
| V135 | **Besluit 0.8.7** (HS6, V125). Een beeld kan codes noemen die er altijd staan (`codeNaast`); is het deel afgedekt (BT12a), dan staat de code naast het deel met een korte lijn. Zo bij "klep plaatsen" de scharniersteun | mt12-002: KS bij de klep | BT12a, V125 |
| V136 | **Besluit 0.8.7** (HS6, J-9). De oriëntatiekubus draait mee met de bodem A als die in het beeld gedraaid staat; anders volgt hij de camera (zoals voorheen) | Doos met luikjes 14a: V en B zichtbaar | BT11 |
| V137 | **Besluit 0.8.7** (HS7, V124). De naam van een uitslagdeel in de PDF komt uit de bestaande sleutels `uitslag.deel.<naam>` (dezelfde als het paneel Papier en Export › Uitslagen), niet uit nieuwe sleutels `uitslagdeel.<naam>` | "strook" → "Wrap-around strip" | TS4 |
| V138 | **Besluit 0.8.7** (HS8, V57). Geen lijm bij Nodig en het papier zichtbaar geldt voor "lade passen" in de oudere templates (o3, o4, o5, d2, d6); "deksel passen" en "kappen schuiven" blijven gelijk | o4 stap 16 | LC8, KH5 |
| V139 | **Besluit 0.8.7** (HS9, V109). Een opleg (BK2, front zonder frontplaat met een ander papier) op een front met een halve maan heeft dezelfde boog in haar bovenrand, ook 1 ruimer: midden − 1, straal + 1, om de 10° (D7) | Sieradendoos: opleg 251 × 35,5, boog midden 125,5, straal 11 | BK2, GP3 |
| V140 | **Besluit 0.8.7** (HS9, V110). Het kader `straal` meldt (geen weigering): een schot in de losse bak dat de korte wand binnen de straal van het midden raakt (`kader-straalSchot`), en een straal groter dan o − 2 (de arm van het binnenkruis eindigt o − 2 onder de rand, H15.3; `kader-straalKruis`). Een melding, zodat bestaande ontwerpen met straal 14 blijven | Naaidoos met duimuitsparing, straal 14 (o = 15): ten hoogste 13 | GP3, H15.3, MR22 |
| V141 | **Besluit 0.8.7** (HS9, P10). Een naam naast een smalle strook (`naamBuiten`) ligt niet over een ander deel van het vel | Naaidoos, linnenvel: P10 naast P9 | B5 (0.8.6) |
| V142 | **Besluit 0.8.7** (IZ3). De dikte van het vouwkarton in de vouw: de rillijn ligt in het midden van de vouw; tussen twee rillijnen de buitenmaat − d; een zijde van de rillijn tot de snijrand de hoogte − d ÷ 2. Het plateau is de buitenmaat, naar beneden op 0,5 | plateau 198,5 × 128,5 × 34,5: tussen de rillijnen 198 × 128; zijde 34,25 (vanaf 0.8.8 naar beneden op 0,5: 34, HS15) | IZ3, H1.1 |
| V143 | **Besluit 0.8.7** (IZ3). De lijmlippen aan de uiteinden van de lange zijden: 12 breed, zo lang als de zijde − 1, schuin (45°) aan de kant van het plateau; gelijmd aan de binnenkant van de korte zijde | lijmlip 12 × 33,25 (vanaf 0.8.8: 12 × 33, HS15) | IZ3 |
| V144 | **Besluit 0.8.7** (IZ7). Met lippen hangt het voorwerp half in het plateau (boven = h ÷ 2); een open uitsnede laat het voorwerp tot de vloer zakken en het plateau houdt de helft van de cel; meer uitsnedes met lippen: de laagste; naar beneden op 0,5 | flesje 24: 69,8 − 12 − 3 = 54,8 → 54,5 | IZ7 |
| V145 | **Besluit 0.8.7** (IZ6, K10). Is de halve uitsnede langer dan de hoogte van het plateau − 2, dan wordt de lip ingekort en is het midden van de uitsnede open | Ø 32 in een plateau van 12: lip 10, midden open Ø 12 | IZ6 |
| V146 | **Besluit 0.8.7** (IZ8). De binnenstraal (≥ 1,5) geldt voor de afgeronde rechthoek (standaard straal 5) en de afgeronde hoeken van een veelhoek; een rechthoek heeft scherpe hoeken | afgerond met straal 1: melding | IZ8, K6 |
| V147 | **Besluit 0.8.7** (IZ8). De indeling legt de rillijnen langs de lange zijden evenwijdig aan de looprichting; past de uitslag alleen gedraaid, dan volgt de melding | 306 × 216 (HS15; was 306,5 × 216,5) op 500 × 700: geen melding | IZ8, MD21 |
| V148 | **Besluit 0.8.7** (IZ9, MD19). De maten in het plateau (plaatsmaten, `x` en `y`) meten vanaf de rillijnen | uitsnede 122 × 42: 38 en 33 | IZ9 |
| V149 | **Besluit 0.8.7** (MG20). De strook boven een volle opening is een eigen plaat: MG6 meet vanaf de bovenkant van de opening (10 bij een blok 10 × 10), dat is meer dan de 3 van MG20 | 29,5 + 10 = 39,5 → 40 | MG6, MG20 |
| V150 | **Besluit 0.8.7** (MG22). Met een ladevanger: diepte = D − 4p − 0,1, naar beneden op 0,5; tussenlaag 0,5 tot 1,0 | D = 112: 110 → 111, tussenlaag 0,6 | H11.5, MG7 |
| V151 | **Besluit 0.8.7** (MG23, K8). Het magneetvlak is (grootste maat + 10) + de spleet aan de vrije rand breed, naar boven op 0,5, niet 20: zo ligt de magneet ook in de klep 10 van de rand (MG6). De steun: de deksteun − ts, naar beneden op 0,5 | KL1: 21,5 breed, steun 64 | MG6, K8 |
| V152 | **Besluit 0.8.7** (MG24, K8). De aanslag ligt (spleet + 10 + 10) voor de opening, naar boven op 0,5, niet 15: zo ligt de magneet ook in het deurtje 10 van de rand (MG6) | DE1: 22 voor de opening, 25 breed | MG6, K8 |
| V153 | **Besluit 0.8.7** (VN2, VN3). Een venster is ten minste 20 in elke richting (zoals OP3); het gat in de spiegel is 1 per zijde groter | 55 × 55: geweigerd; KL1: spiegel 37,5 × 47 | VN2, OP3 |
| V154 | **Besluit 0.8.7** (MG23). Bij een dekseltje is de vrije rand de rand met de greep; het dekseltje blijft los | Theedoos: de rand met het lipje | MG23, GP2 |

### 27.20 Testwaarden 0.8.6 (t = 2, p = 0,2)

| Voorbeeld | Waarden |
| --- | --- |
| Naaidoos met richels | richels 118,5 × 12 (2×), van 35,5 tot 47,5, papier 134,5 × 26; mal 118,5 × 35,5; cel niveau 1: 118,6 × 149,6 × 47,7 |
| Naaidoos met vakken als steun | dragend schot 118,5 × 47,5, papier 134,5 × 97; 2 vakken van 118,6 × 71,2 |
| Naaidoos met tussenbodem | steunen 118,5 × 45 (2×); tussenbodem 117 × 148; vloer 47,6; losse bak binnen 112 × 143 × 49 |
| Sieradendoos 260 × 160 × 110 | steunen 159,5 × 39 (2×); tussenbodem 258 × 158; vloer 41,6; ladevak 254,8 × 39,2 × 162; lade 253 × 37,5 × 160, bodem 249 × 156; voorwand: strook boven 264 × 70,5; halve maan 20 × 10 |
| Theedoos 240 × 90 × 70 met deksel | vakken 78,27 × 89,6; deksteunen 78 × 66,5 (2× per vak); dekseltje 75,5 × 87 (3×); lipje 15 × 60 (3×) |
| Doos met luikjes 240 × 90 × 70 | klep 75,5 × 85, deksteunen 89,5 × 66,5 (2×), scharniersteun 73 × 66,5, linnen 20,6 × 71,5; vak 3: opening 70 × 56 (166 en 8), deurtje 65 × 53, linnen 23 × 49 (2×), aanslag 8 × 56 |

### 27.21 Herstel van 0.8.6 (aanvulling op H27 en H30, vanaf 0.8.7)

**Akkoord 0.8.7** (besluit gebruiker, 7 dec 2026: akkoord met alle voorstellen en met K1–K10 bij STOP 1) (bouwplan 0.8.7, 7.1; uitgevoerd in stap B). De voorlopige besluiten van stap B staan in 27.19 (V130–V141). De test `tests/h27-herstel-087.test.ts` toetst elke regel in de code; `tests/h29-regeldocument.test.ts` toetst de voorbeelden hieronder.

| # | Regel |
| --- | --- |
| HS1 | **V122.** Ligt een dek op steunen die een module in het beeld afdekt, dan ligt de lijm op de onderkant van het dek, langs de rand (zoals bij een dek op schotten, DK10). Voorbeeld: reeks086-127, beeld 18a: de steunen zijn na het afsnijden van de wanden voor 52 % te zien (minder dan 60 %): "Draai het dek om. Smeer lijm op de onderkant, langs de randen." (V130) |
| HS2 | **V123.** Een richel aan de scharnierzijde van een klep vervalt: de scharniersteun is daar de drager (KP4). Het gereedschap toont dit in de geest. Voorbeeld: een klep met het scharnier rechts op een cel met richels aan 2 zijden: 1 richel (links) en 1 scharniersteun (rechts); zonder klep blijven er 2 richels. |
| HS3 | **V115** (K3). Twee volle openingen boven elkaar in één wand: weigering `weiger.openingBoven`, met de remedie "Zet de tweede lade aan een andere kant, of gebruik de Ladekast." In de code: `// BL1: later, zoals de Ladekast (bouwplan 0.8.7, 2.1)`. Voorbeeld: één vak met een lade voor op niveau 1 en een tweede lade voor op niveau 2: geweigerd; de tweede lade links: toegestaan. Stand 0.9.5: vervalt voor lades boven elkaar aan dezelfde kant (LK1). |
| HS4 | **V114** (K4). Een strook boven een volle opening die lager is dan 8 vervalt, met haar spiegel. De opening loopt tot de bovenrand. Voorbeeld: Ladedoos (240 × 150 × 80), lade rechts op niveau 2: de opening loopt van 31,5 tot de bovenrand (82); geen strook boven. De Sieradendoos houdt haar strook boven van 264 × 70,5 (8 of meer). |
| HS5 | **V95, V99, V100.** De volle opening in het binnenvel: de strook boven de opening is een eigen vel. De naad van een strook met openingen ligt achter-links (BK1), met de omslagen om de opening in een eigen ronde. De laatste wand van zo'n strook heeft een eigen ronde, met de kijkrichting van de ronde ervoor. Voorbeeld: Sieradendoos: de overlap van de strook ligt op de hoek achter-links; 2 rondes: eerst de opening, dan de bovenrand (V99). V100 bleef open (W10; zie het statusbestand). |
| HS6 | **Beelden.** V125: de code van de scharniersteun staat naast de plaat, met een korte lijn. V126: de deksteunen onder een dekseltje zijn gestippeld te zien. V127: een label ligt niet onder een pijl; anders staat het ernaast met een korte lijn. J-9: de kubus volgt de stand van de bak. V107: het beeld van de halve maan meet tot het midden, zoals de zin. Voorbeeld: Sieradendoos met halve maan, beeld 1b: 116,5 + 20 ÷ 2 = 126,5 tot het midden; Theedoos 16a: 6 deksteunen gestippeld (2 per vak, 3 vakken). |
| HS7 | **Engels.** V124: de namen van uitslagdelen komen uit de taal (`uitslag.deel.<naam>`, V137). V128: BC22 (ten hoogste 15 woorden) geldt ook voor de Engelse zin; de matrix toetst beide talen. V129: een maat in het vak "Nodig" volgt het getal van de taal. Voorbeeld: een Engelse zin van 16 woorden is een fout; "strook" heet "Wrap-around strip"; 0,5 wordt in het Engels 0.5. |
| HS8 | **V57** (K5). In de oudere templates: bij "lade passen" staat geen "Lijm en kwast" bij Nodig, en het papier op de lade is niet doorzichtig. Alleen deze twee wijzigingen. De gewijzigde referenties staan met naam in het changelog. Voorbeeld: 5 templates (o3, o4, o5, d2, d6); o4 stap 16 (V138). |
| HS9 | **Klein.** V108: "Achterkant lade" als LV alleen de achterkant is. V109: een opleg op een front met een halve maan heeft dezelfde boog. V110: het kader `straal` meldt een schot onder de duimuitsparing en een arm van het binnenkruis bij een grote straal. De naam van P10 op het linnenvel raakt geen ander deel. Voorbeeld: Sieradendoos met halve maan: LV1 "Achterkant lade"; opleg 251 × 35,5, boog midden 125,5, straal 11 (V139); Naaidoos met duimuitsparing: straal 14 > 15 − 2 = 13: melding (V140). |
| HS10 | **Opruimen zonder gedrag te veranderen.** `kern/modulair/modules.ts` wordt gesplitst in een bestand per module (drager, dek, lade, klep, deurtje, greep). Voorbeeld: `modules.ts` van 103 kB naar 25 kB, met 8 bestanden in `kern/modulair/module/`; de 30 referenties gelijk en de matrix 840 van 840, vóór en na. |

### 27.22 Herstel van 0.8.7 (vanaf 0.8.8)

**Akkoord STOP 1 van het bouwplan 0.8.8** (besluit gebruiker, 12 dec 2026: akkoord met de voorstellen 1–7 van STOP 1) (hoofdstuk 6.2; stap B). HS11–HS13 gaan over de repository en de tests (bouwplan 0.8.8, 6.1); zij hebben hier geen regel. De keuzes K6, K7 en K9 van het bouwplan volgen het voorstel; de gebruiker heeft ze bij STOP 1 goedgekeurd. De test `tests/h27-regeldocument-088.test.ts` rekent de voorbeelden na; `tests/h27-herstel-088.test.ts` toetst elke regel in de code (stap F). De regels voor de tekeningen (HS21–HS28) staan in 25.12.

| # | Regel |
| --- | --- |
| HS14 | **De straal in de uitsnede-editor.** Het veld "straal" toont de waarde waarmee de kern rekent. Een afgeronde rechthoek zonder eigen straal: 5 (V146). Een veelhoek zonder eigen straal: 0. De editor en de kern lezen de straal met dezelfde functie. Voorbeeld: Magneetdoos met inzet, de uitsnede van 122 × 42 (afgerond, zonder eigen straal): het veld toont 5 (was 0); de kern tekent de hoeken met straal 5. |
| HS15 | **Maten op het vel vouwkarton** (K7; blinde lezer E-5). Elke maat op het vel en in de beelden van de inzet is een veelvoud van 0,5. De zijde = de hoogte − d ÷ 2, naar beneden op 0,5 (H1.1: de inzet past ín de cel). De uitslag = tussen de rillijnen + 2 × de zijde. De lijmlip is zo lang als de zijde − 1. De som van de delen is gelijk aan het geheel. De gevouwen inzet is zijde + d ÷ 2 hoog; bij d = 0,5 is dat 0,25 lager dan de hoogte van IZ7. Dit vervangt "de hoogte − d ÷ 2" van IZ3 (V142). Voorbeeld: Lege basisdoos met inzet, hoogte 34,5: zijde 34,25 → 34; uitslag 198 + 2 × 34 = 266 bij 128 + 2 × 34 = 196 (was 266,5 × 196,5); lijmlip 12 × 33 (was 33,25); de inzet is 34,25 hoog (was 34,5). Magneetdoos met inzet, hoogte 54,5: zijde 54 (was 54,25); uitslag 306 × 216 (was 306,5 × 216,5); op het vel van de zijde tot de tweede rillijn 54 + 108 = 162 (was 162,25). |
| HS16 | **Een opening tot de bovenrand** (K9; O1). Loopt een opening tot de bovenrand van de wand (HS4), dan loopt het gat in het buitenvel ook tot de bovenrand van het vel. Het papier slaat om de twee zijden en om de onderkant van de opening; boven is geen flap. Voorbeeld: Lege basisdoos 240 × 150 × 100 met een tweede niveau en een lade voor op niveau 2: de opening loopt van 50,5 tot 102 (de bovenrand); het gat is 240 breed en 51,5 hoog; de flappen: onder 17, links 17, rechts 17 (t + o), boven 0 (was 1: t + 0 − 1). Schets: `buitenvel-o1`. |
| HS17 | **Steunen zonder papier** (O2). De steunen van een cel zijn losse platen; zij raken elkaar niet. Zij krijgen geen stap "skelet", ook niet als zij geen papier hebben: zij gaan dan kaal naar de stap "steunen plaatsen" (voorstel V207). Oorzaak van O2: in het ontwerp van V95 hebben de steunen geen papier; de handleiding maakte dan een skeletstap met "Zet ST1a rechtop op de tafel" en "Leg ST1b klaar naast het werkstuk" (BC23 en BC34). Het ontwerp is te bouwen: het gereedschap weigert niet. Voorbeeld: Basisdoos binnen 113 × 78 × 100 met een lade achter, zonder papier op de steunen: 2 steunen ST1 van 77,5 × 96,5; 11 stappen (was 12); BC23 en BC34: 0 (was 1 en 1). Met papier op de steunen: 15 stappen, 0 fouten, zoals nu. |
| HS18 | **Het vel van een aanslag met uitstek** (blinde lezer I-5; vervangt V183). Het vel volgt de vorm van de plaat. Het is zo lang als de plaat + 2 × 8 (de flappen, SC4) en op elke hoogte zo breed als 2 × de breedte van de plaat + t. In elke binnenhoek van het vel loopt een snede tot de plaat (voorstel V208). Voorbeeld: Doos met luikjes met magneet, AS1: de plaat is 56 hoog en 8 breed, met een uitstek van 20 hoog tot 25 breed (MG24). Het vel was een rechthoek van 72 × 52. Nu: 72 lang; 2 × 8 + 2 = 18 breed langs de strook en 2 × 25 + 2 = 52 breed over de 20 van het uitstek. Schets: `vel-aanslag`. |
| HS19 | **V100** (K6; O5). Een vel of een strook om de wanden van een bak met openingen: de laatste wand heeft een eigen ronde, vóór de ronde van de omslagen. Het beeld van die ronde houdt de kijkrichting van de ronde ervoor. De ronde van de omslagen noemt de openingen. Eén poging (K6): lukt het niet binnen drie pogingen (W10), dan sluit het punt, met de reden in deze regel. Voorbeeld: twee-openingen (240 × 150 × 100, twee lades voor), stap 3: nu 8 beelden (3a–3h); in 3e vouwt de lezer de omslagen en ook de laatste wand (links) en de overlap: 6 pijlen. Voorstel: 9 beelden; 3e "Vouw de laatste wand om de hoek en wrijf aan" (2 pijlen, met een nummer: HS28); 3f de omslagen; beide van voor-rechts, zoals 3d. Schets: `v100-voor-na`. **Gesloten (stap F, 13 dec 2026; K6, W10): niet gebouwd; stap 3 blijft zoals in 0.8.7 (8 beelden).** Drie pogingen: (1) de laatste wand en de overlap een eigen ronde, het beeld van voor-rechts telt niet mee in de kijkrichting van de stap: van voor-rechts is de linkerwand met een dichte geest niet te zien, BC2b + 1 (26 → 27); (2) daarbij het beeld van achter (KH4, `zonderGeest`): de regel werkte ook bij elke strook met een opening en splitste een wand van zijn eigen panelen, 91 ontwerpen met BC23 (vouwen zonder pijl); (3) alleen bij een kruis met echte omslagen: BC23 weg, maar 4 ontwerpen kregen meer fouten (BC3x bij reeks086-022, -135 en -150; BC2b bij reeks086-135 en -150; BC18 bij reeks086-028), en in ±220 ontwerpen daalde BC2b alleen omdat het nieuwe beeld van achter de meldingen van andere beelden van de stap opheft (BC2b telt een beeld van achter van dezelfde soort als vervanging). Dat verbergt bekende fouten en is geen herstel. Voorstel voor 0.9: eerst BC2b laten oordelen per beeld en zijn eigen beeld van achter; dan V100 opnieuw. **Stand 0.9.4 (O5-1, V407):** de poging aan V100 is gesloten. Een eigen ronde voor de laatste wand verandert de beelden van de oude kaart "twee-openingen" en van 212 ontwerpen van de matrix (G22), zij verandert de kijkrichting van de hele stap (één camera per groep) en geeft nieuwe fouten (BC16 in 51, BC41 in 30, BC11 en BC3 elk in 1 ontwerp). Voor een volgende poging is een besluit nodig dat de referentie van "twee-openingen" mag veranderen, met een begrenzing tot de strook met de naad achter links en een camera per ronde. |
| HS20 | **De naam van de inzet.** Het beeld en de zin noemen de inzet met zijn code, zoals elk ander deel; het vel noemt hem al zo. Voorbeeld: Magneetdoos met inzet: "Snijd VK1 uit vouwkarton: de omtrek, 306 × 216." en "Zet VK1 recht in vak 1, zonder lijm; rondom 0,5 mm ruimte." (was: "Snijd inzet uit vouwkarton …" en "Zet inzet recht in vak 1 …"); het label in de beelden 6d tot en met 7a is "VK1" (was "inzet"). |

**Besluiten 0.8.8** (eerst voorlopig, W6; V204–V212 goedgekeurd bij STOP 1, 12 dec 2026; V221–V237 bij STOP 3, 13 dec 2026; de besluiten V200–V203 en V213 gaan over het meten en de tests en staan alleen in `docs/status/0.8.8-herstel.md`):

| # | Besluit | Getal | Regel |
| --- | --- | --- | --- |
| V204 | HS15 bij een ander vouwkarton en bij een uitsnede: ook "tussen de rillijnen" (de buitenmaat − d) gaat naar beneden op 0,5. Een plaatsmaat van een uitsnede (van links en van voor) gaat naar beneden op 0,5; de maat van een uitsnede naar boven op 0,5 (het voorwerp past erin) | d = 0,4: 198,5 − 0,4 = 198,1 → 198; een plaatsmaat 15,25 → 15; een uitsnede 122,3 → 122,5 | HS15, H1.1 |
| V205 | HS15: de hoogte van IZ7 blijft de parameter van de inzet (34,5). Het 3D-model en de beelden tonen de echte hoogte: zijde + d ÷ 2 | 34 + 0,25 = 34,25 | HS15, IZ7 |
| V206 | HS16: een zijflap eindigt boven met een verstek van 45° op de bovenrand van de wand, zoals de V-inkeping van een hoek (H3). De omslag van de bovenrand stopt aan beide kanten van de opening | – | HS16, H3 |
| V207 | HS17 geldt voor elk onderdeel van de soort steun (steunen en richels van een cel) | 12 → 11 stappen | HS17 |
| V208 | HS18: de flappen van 8 zitten aan de twee korte einden van de plaat (boven en onder), zoals bij een schot; langs het uitstek zit geen extra flap | 56 + 2 × 8 = 72 | HS18, SC4 |
| V209 | HS22: een proefbeeld is een beeld met een van deze zinnen: de losse bak past (2 zinnen), de bakken passen (2), het deksel past, de lade loopt, het scharnier draait, de magneten trekken aan (klep; ladevanger), de inzet staat vlak, het voorwerp blijft onder de rand (1 voorwerp; meer voorwerpen). "Haaks" houdt de winkelhaak | 12 zinnen | HS22 |
| V210 | HS21: een magneet en een voorwerp zijn geen staal in de legenda: zij hebben hun naam in het beeld (BT13) | – | HS21 |
| V211 | HS28: de volgorde komt uit de vouwreeks: van twee delen van een vel die in één beeld vouwen en over elkaar komen, gaat het deel dat onder ligt eerst | 1 = de overlap, 2 = de wand | HS28 |
| V212 | HS23: de middenlijn is een streep-punt-lijn van 4 / 1 / 0,5 / 1 mm, 0,15 mm dik, zwart, en loopt 2 mm voorbij elke rand van het deel | – | HS23, BT8 |
| V220 | (vervallen, stap F) HS19 is gesloten (K6, W10); zie HS19 | – | HS19 |
| V221 | (stap F) HS18: een plaat die geen rechthoek is (de T van een aanslag met uitstek): het basispaneel van het vel ligt in het beeld op het deel van de plaat waar het bij hoort (de strook), niet in het midden van de omhullende rechthoek | modulair-mm-044: de strook van het vel op x 5,5 … 15,5 (was −5 … 5); BC19 100 % (was 95 %) | HS18, BR1, BC19 |
| V222 | (stap G) HS22: in het proefbeeld van de magneten is het tweede deel (dat op de eerste magneet komt) een geest met zijn code naast het deel (V125); het deel met de eerste magneet blijft daaronder te zien | Theedoos met magneten 16g: MV1 onder DS1, beide codes; Sieradendoos met ladevanger 2g: B onder LA1 | HS22, V125 |
| V223 | (stap G) HS25, BC38: een steun die de bak niet draagt, blijft zonder code (MH5, "tot op de steunen"); BC38 telt hem niet | – | HS25, MH5 |
| V224 | (stap G) HS25, BC38: het stuk dat uit een gat valt (OP8) is afval, geen deel: geen code | – | HS25, OP8 |
| V225 | (stap G) HS25, BC38: een mal (DR4) is gereedschap van restkarton; hij heeft zijn naam (BT13), geen code. De pen van een sluiting en een deel dat een ander deel volgt, hebben geen code (zoals tot nu) | – | HS25, DR4, BT13 |
| V226 | (stap G) HS25, BC38: een kartondeel is "te zien" als er ten minste 30 mm² op papier van vooraan ligt én dat ten minste 5 % van zijn eigen oppervlak op papier is, of als het klein is en (bijna) vrij ligt: ten minste 5 mm² en ten minste 80 % van zijn eigen oppervlak. De code van een plaat uit meer stukken (OP7) staat op het grootste stuk dat te zien is | venster 1a: een strook H van 19 mm² (vrij) krijgt "H"; luikjes 13d: WG1 op een stuk van 10 mm² (vrij); bakkentoren: de rand van een wand achter de andere helft (33 van 2693 mm², 1 %) niet | HS25, BT12a |
| V227 | (stap G) HS21: het voorbeeld van de Magneetdoos met inzet telt het symbool "controleer" van HS22 mee: 11 symbolen in de beelden; de legenda toont de 9 vaste en 3 extra (merk, ril, controleer) | was 10 en 2 extra | HS21, HS22 |
| V228 | (stap G) HS21: folie (een venster) heeft in de beelden en in de staal van de legenda de kleur #cfe6ee met dekking 0,25 (VN6); de staal is een plaat met een venster en de folie erover. Het rollabel "plaat" krijgt de code van de plaat erbij ("plaat KL1"); past dat niet, dan staat de code alleen | – | HS21, HS25, VN6 |
| V229 | (stap H) HS26, BC39: de lijn van een naam of een code eindigt op een plek waar het eigen deel vooraan ligt. Ligt het deel nergens vooraan (het ligt helemaal achter een ander deel), dan is er geen plek om op te eindigen: BC39 oordeelt dan niet over de lijn, BC2 en BC2b oordelen over het deel | Doos met luikjes 27c: de lijn van KS1 eindigt op KS1 (was KL1) | HS26, BC2 |
| V230 | (stap H) HS28: het nummer is een vet cijfer van 2,8 mm (H25.8) in de actiekleur, in een witte cirkel van Ø 4 mm met een rand van 0,3 mm in de actiekleur; de cirkel staat 0,6 mm vóór het begin van de pijl, tegen de richting van de pijl in. Twee nummers raken elkaar niet (0,5 mm lucht): een nummer schuift dan langs zijn pijl naar achteren, in stappen van 1 mm; de nummers liggen boven alle pijlen | Ladedoos 3d: nummer 3 lag onder nummer 5 en een pijl (blinde lezer H) | HS28, H25.8, HS26 |
| V231 | (stap H) HS24, HS27c: een loep op een deel van een vlak. Een smalle lijmstrook (de lijm onder het dek, zo breed als een steun): de loep staat op een stuk van 10 mm aan het eind van de eerste strook, met de arcering. Lijmlippen (de inzet): de loep staat op één lip, ten minste 3:1. Zijn er meer gelijke details, dan staat "× n" onder de loep, naast de vergroting | twee openingen 16a: loep 9:1, "× 2"; Magneetdoos met inzet 6f: loep 3:1, "× 4" | HS24, SH3 |
| V232 | (stap H) HS24: de stip op een magneet is in de loep ten minste 2 mm op papier; de loep vergroot zo nodig verder (naar boven afgerond op een heel getal). Een stip buiten de loep telt niet | stip 3 mm, schaal 0,25: 3 × 0,25 × 3 = 2,25 mm (vergroting 3) | HS24, SH3e |
| V233 | (stap H) HS23, BC37: een maat die niet op de rand van een deel begint, krijgt een getekende lijn: een peillijn van 10 mm op de hoogte van het begin (de speling op de bovenrand van de bak; de hoogte boven de tafel), de omtrek van de plaats op het vel (de spleet tussen opgetilde platen), of de rand zelf (de uitslag van de inzet is een kruis: l en b lopen tussen echte randen). In een beeld met een loep tekent de tekening geen maat onder 8 mm op papier en geen maat in de loep buiten de loep; BC37 oordeelt alleen over wat getekend is | bakkentoren 12b: de maat "hoog" begint op een peillijn op de tafel | HS23, BC37, MH5 |
| V234 | (stap H) HS27a: een ingesneden inkeping is een dun donker vlak (#9a917f, 0,05 mm) op de plaat, zonder code; het blijft te zien tot de magneet erin ligt | Sieradendoos met ladevanger 2c, 2d, 2e | HS27, MG5 |
| V235 | (stap H) LG-1: in het proefbeeld van de ladevanger liggen de twee magneten in de tekening; door de doorzichtige lade (een geest, V222) heen zijn ze te zien | Sieradendoos met ladevanger 2g | HS27, HS22, V222 |
| V236 | (stap H) LG-6, LG-7, F-4: de legenda zegt dat streepjes ook een snijlijn zijn en dat streep-punt het midden van een deel is; bij de kubus staat dat een zijde zonder V of B onder of achter ligt (in drie regels). Gebruikt de handleiding nummers bij pijlen (HS28), dan staat onder de symbolen een cirkel met 1: "Volgorde van de pijlen: eerst 1, dan 2" | – | HS21, HS23, HS28 |
| V237 | (stap H) HS27b: is een plaat met een gat (stukken, OP7) een geest en bedekt een vel dat nog niet is ingesneden het gat, dan tekent de geest de randen van het gat niet (anders lezen ze als het ingesneden gat in het vel). De randen van de stukken die geen geest zijn, blijven | Doos met venster 11c, 11d: de gestippelde rechthoek in het gat is weg | HS27, OP7 |

### 27.23 Materiaal: eigen borddikte, looprichting en tegenkasjeren (vanaf 0.9.2)

**Voorstel 0.9.2** (bouwplan 0.9, ronde 0.9.1 "materiaal", versie 0.9.2; 6.1; keuzes K6 en K7 volgens het voorstel). Bron: F8a, F11c, MR10, I12, E6, B3. De regels gelden voor de modulaire doos en de Magneetdoos (`herzien`); de oude kaarten veranderen niet tot ronde 0.9.6 (G22). Een bestaande regel gaat voor (E2): waar dit plan iets anders zegt, staat het verschil in de regel en in 27.24. Een besluit met een V-nummer staat in 27.24 (W6; eerst voorlopig, daarna akkoord van de gebruiker). De test `tests/h27-092.test.ts` rekent elk voorbeeld na met de bouwstenen van H11 en de modules van H27 (MT50). Schetsen: `docs/0.9.2/schets/`.

- De voorbeelden rekenen met t = 2 (de dikte van het ontwerp), p = 0,2 en de voorbeelden van 27.13 en 27.20: de **Naaidoos** (vak 1, niveau 2: cel 118,6 × 149,6 × 52,1; losse bak MA1 112 × 143), de **Doos met luikjes** (klep KL1 75,5 × 85, deurtje DE1 65 × 53), de **Sieradendoos** (lade 253 × 37,5 × 160) en de **Lege basisdoos** (bak 200 × 130 × 70).
- Met t_d wordt de eigen dikte van een deel bedoeld. Ontbreekt de dikte, dan is t_d = t.

**Eigen borddikte (DI).**

| # | Regel |
| --- | --- |
| DI1 | **Het veld** (K6, MR10). Een module en een drager hebben een optioneel veld voor hun dikte van grijsbord: de losse bak (ook de schuifbak), de lade, het dek (tussenbodem, dichte bovenkant, dekseltje, klep), het deurtje; de drager (steun, richel) van een niveau en de deksteunen van een dek. Niet: de inzet (vouwkarton, H29), de schotten, de aanslag, de mal en de basisdoos; die houden t (V300). Ontbreekt het veld, dan geldt t van het ontwerp. Voorbeeld: de Naaidoos zonder het veld: de losse bak rekent met t = 2 (MA1 112 × 143); met `"dikte": 1.5` op de losse bak rekent hij met 1,5 (DI3). |
| DI2 | **Welke kant groeit.** De dikte groeit weg van de kant die zijn maat van zijn eigenaar krijgt (ME1). **Losse bak en lade:** de buitenmaat volgt de cel en de pasregel (MR4, MS1; LC3, MS8). De dikte groeit dus naar binnen: de binnenmaat verandert (V297; het bouwplan zegt "naar buiten, de binnenmaat blijft": dat botst met MR4 en MS1, zie 27.24). **Dek:** de bovenkant blijft (DK3: de vloer erboven; DK5, MS6: 0,5 onder de wandrand); de dikte groeit naar beneden. **Deurtje:** de buitenkant blijft vlak met de buitenkant van de wand (DT3, K4); de dikte groeit naar binnen. **Drager:** de drager staat tegen de wand; de dikte groeit naar de cel toe. De cel wordt dan smaller en de app meldt dat (melding `dikteCel`; V303). Voorbeeld: de Naaidoos, vak 1, de steunen van niveau 2 met dikte 3: ts = 3 + 0,4 = 3,4; de cel van niveau 1 wordt 149,6 − 2 × 3,4 = 142,8 breed (met t: 144,8), dus 2 smaller: "De steunen in vak 1 zijn 3 mm dik: de cel eronder is 2 mm smaller (142,8 in plaats van 144,8)." De steun zelf blijft 118,5 × 47,5 (MR2); zijn papier: (118,5 + 2 × 8) × (2 × 47,5 + 3) = 134,5 × 98; draagvlak (DR12): 3,4 − 1,1 = 2,3. |
| DI3 | **Pasregels** (F8a). Elke regel met t gebruikt de dikte van het deel waar de regel over gaat (de tabel "Welke dikte" hieronder). Voorbeeld: de Naaidoos, de losse bak van vak 1 met dikte 1,5: Li = 118,6 − 2 × 1,0 − 2 × 0,2 − 2 × 1,5 = 113,2 → 113; Wi = 149,6 − 2 − 0,4 − 3 = 144,2 → 144; Hi = 52,1 − 1,0 − 0,2 − 1,5 = 49,4 → 49 (MR4, MR5). MA1 113 × 144; MB1 (113 + 2 × 1,5) × (49 + 1,5) = 116 × 50,5 (2×); MC1 144 × 50,5 (2×). Karton buiten 116 × 147 × 50,5; bekleed 116,4 × 147,4 × 50,7, gelijk aan de bak met t = 2: de speling blijft 1,1 per zijde. De bak is binnen 113 × 144 × 49 (met t = 2: 112 × 143 × 48,5). |
| DI4 | **Stuklijst en kartonindeling** (E6). De regel in de stuklijst toont de dikte. Een deel met een andere dikte komt op een eigen reeks vellen met die dikte ("Grijsbord 1,5 mm", dunste eerst, H24). Het snijoverzicht (HL3) heeft per dikte een eigen regel; het voorblad noemt elke dikte (GB4). Voorbeeld: de Naaidoos met de losse bak van 1,5: MA1 113 × 144 (1×), MB1 116 × 50,5 (2×) en MC1 144 × 50,5 (2×) staan met "1,5" in de stuklijst en op de vellen "Grijsbord 1,5 mm"; A, B, C, K1–K3, SK en ST1 blijven op de vellen van 2 mm. |
| DI5 | **Bediening.** Het gereedschap Dikte (sneltoets A, voorstel V302) werkt op de module of de drager onder de muis: zoals de diktegreep (B3), maar zonder de vraag "Doorvoeren of Uitzondering" (ME1, H8.4 geldt niet). De optiezone toont de dikte (een getalveld, van 1 tot en met 4 in stappen van 0,5; V301) en de knop "Zoals het ontwerp": die haalt het veld weg. Eén wijziging is één stap in "ongedaan maken". Voorbeeld: de Naaidoos, het gereedschap Dikte op de losse bak, de waarde 1,5: MA1 wordt 113 × 144 (DI3); "Zoals het ontwerp": weer 112 × 143. |
| DI6 | **Gelijkheid** (G21). Een ontwerp zonder het veld geeft dezelfde uitvoer als 0.9.1. De matrixhash blijft gelijk voor alle bestaande ontwerpen (zoals SD22). Een dikte gelijk aan t geeft dezelfde uitvoer als zonder het veld. Voorbeeld: de 1267 ontwerpen van de matrix (`tests/referenties/matrix-088.json`) en de 36 referenties zijn gelijk; de Naaidoos met `"dikte": 2` op de losse bak: MA1 112 × 143, zoals zonder. |

**Welke dikte** (DI3). De regel gebruikt de dikte van het deel in de tweede kolom; t van het ontwerp blijft voor de rest.

| Regel | Dikte | Voorbeeld (t_d = de eigen dikte) |
| --- | --- | --- |
| MR2, DR2, DR12 (steun, richel: ts, papier, draagvlak) | de drager | steun 3: ts = 3,4; papier 134,5 × 98; draagvlak 2,3 (DI2) |
| MR4, MR5, MR19 (losse bak, schuifbak) | de losse bak | bak 1,5: Li 113, Wi 144, Hi 49 (DI3) |
| MR18 (de kleinste hoogte van een niveau: 15 + t + p + 1) | de losse bak in die cel | bak 1,5: 15 + 1,5 + 0,2 + 1 = 17,7 (met t: 18,2) |
| DK3, DK4 (tussenbodem: de steun eronder) | het dek | tussenbodem 3 in de Naaidoos, vak 1, niveau 1 van 48: steun 48 − 0,2 − 3,4 = 44,4 → 44; vloer 44 + 0,2 + 3,4 = 47,6 (gelijk aan t = 2) |
| DK5, KP8 (bovenste niveau: de deksteun) | het dek | dichte bovenkant 3 in de Naaidoos, vak 2: 99,8 − 0,5 − 3,4 − 0,2 = 95,7 → 95,5; het dek ligt van 95,7 tot 99,1 |
| DK6 (de maat van het dek) | – (geen t) | vast dek 117 × 148, met elke dikte |
| DK9 (dikte van een bekleed dek) | het dek | 3 + 2 × 0,2 = 3,4 |
| KP3, KP4 (klep: de spleet g, het linnen) | de klep en de scharniersteun: g = de grootste van de twee + 1 (V298) | klep 3 in de Doos met luikjes, vak 1: g = 3 + 1 = 4; 89,6 − 4 − 1,0 − 0,4 = 84,2 → 84; klep 75,5 × 84; deksteun 69,8 − 0,5 − 3,4 − 0,2 = 65,7 → 65,5; linnen (4 − 2,4) + 2 × 10 = 21,6 breed, 75,5 − 4 = 71,5 lang |
| DT3, DT4 (deurtje: de spleet g, het linnen) | het deurtje: g = t_d + 1 (V299) | deurtje 3 in de Doos met luikjes, vak 3: 70 − 0,4 − 1,0 − 4 − 0,4 = 64,2 → 64; deurtje 64 × 53; linnen (4 + 2 × 10) × (53 − 4) = 24 × 49 |
| LC3 (de lade: bodem en zijwanden, H11.5) | de lade (de diepte D = Wi + t blijft t van de wand) | lade 1,5 in de Sieradendoos: buiten 253 × 37,5 × 160 (gelijk); bodem (253 − 3) × (160 − 3) = 250 × 157; zijwand 157 × 37,5 |
| LC3, LC4 (het ladevak tussen de steunen) | de drager | – |
| H3, H15 (bekleding van de losse bak, de lade, het dek, de klep en het deurtje: uitslag, omslag en de recepten, ook de halve maan) | het deel zelf (V310) | losse bak 4 in de Naaidoos: kruisvel 255 × 286 (met t: 251 × 282; elke arm 2 × (4 − 2) langer) |
| MG5 (de inkeping voor een magneet: t − d ≥ 0,5) | de plaat met de inkeping | een magneet 10 × 10 × 1,5 in een dekseltje van 1,5: 1,5 − 1,5 = 0 < 0,5: melding (MG5) |
| H11.1, H11.2, MR27, DR6, DT5, DR4, MR28 (basisdoos, schotten, aanslag, mal, rand van het deksel) | t van het ontwerp (V300) | – |

**Looprichting (LP).**

| # | Regel |
| --- | --- |
| LP1 | **Per deel** (F11c, I12). Elk kartondeel en elk deel van papier, linnen en vouwkarton heeft een looprichting: "x" (langs de lengte van het deel, de x van zijn uitslag), "y" (langs de breedte) of "vrij". De app kiest hem: papier en linnen volgens H5 en A11, vouwkarton volgens V147, zoals nu (`Uitslagdeel.looprichting`; null = vrij). Karton is standaard vrij: H5 geeft geen regel voor grijsbord en de indeling (H24) legt een kartondeel nu ook zonder looprichting (V304). De gebruiker kan de looprichting per deel vastzetten op x, y of vrij. De indeling houdt zich eraan: een deel met een looprichting draait op een vel met een looprichting alleen 0° of 180° (H5.1, B5; SM2). Voorbeeld: de Lege basisdoos, het buitenpapier P1 (kruis, 382 × 312): y, langs de hoogte van de lange armen (H5); de bodem A (200 × 130): vrij; A vastgezet op x: A ligt op A5 met de lengte langs de looprichting van het vel (N21). |
| LP2 | **Tekening.** De aftekentekening en de indeling tonen de looprichting van elk deel met x of y als een pijl met het teken ≋ in het deel (voorstel V306; schets `docs/0.9.2/schets/looprichting.svg`). Een vrij deel heeft geen pijl. Het snijoverzicht (HL3) noemt de looprichting in de kolom "Looprichting" (nu altijd "–"). Een nieuw teken komt pas na het akkoord van STOP 1 (W17). Voorbeeld: de Lege basisdoos: op het vel van P1 één pijl ≋ langs de y van de uitslag; op de vellen van het grijsbord geen pijl (alles vrij). |
| LP3 | **Melding "Looprichting dwars".** Een deel met een looprichting x of y, langer dan 150 (de langste zijde), waarvan de looprichting dwars staat op zijn vouwlijn of buiglijn, krijgt de melding "Looprichting dwars" met de remedie "Draai het deel op het vel". De vouwlijn is de richting die H5, A11 of V147 voor het deel vraagt; de buiglijn van een kartondeel is zijn rand met een linnen scharnier (V305). Voorbeeld: de Lege basisdoos, P1 (382 × 312) vastgezet op x: 382 > 150 en dwars op de hoogte van de lange armen: "Looprichting dwars: P1 loopt dwars op zijn vouwlijn." De klep KL1 van de Doos met luikjes (75,5 × 85) vastgezet dwars op het scharnier: geen melding (85 < 150). |

**Tegenkasjeren (TG).**

| # | Regel |
| --- | --- |
| TG1 | **Melding** (K7, F11c, I12). Een kartondeel groter dan 100 cm² (de lengte × de breedte van het karton) dat maar aan één kant bekleed is, krijgt de melding "Deze plaat kan krom trekken" met de remedie "Tegenkasjeren". Aan één kant bekleed: het bekledingsvlak van de ene kant heeft papier of linnen, dat van de andere kant niet, en die kant is niet over haar hele vlak op een ander deel gelijmd (V307). Elk dek is al aan beide kanten bekleed (DK9); de melding is voor de uitzonderingen (K7). Voorbeeld: de Lege basisdoos met een dichte bovenkant (198 × 128; 198 × 128 = 25 344 mm² = 253,44 cm² > 100) en geen papier op de onderkant: melding. De dichte bovenkant van de Doos met luikjes (DK1 76,5 × 88 = 67,32 cm²) zonder papier onder: geen melding. |
| TG2 | **Remedie.** Kiest de gebruiker "Tegenkasjeren", dan krijgt de stuklijst een vel kraftpapier van de maat van de plaat min 2 rondom (onder Hulpmiddelen, V308). De handleiding krijgt de stap "tegenkasjeren": het kraftpapier op de kale kant, vóór het bekleden van de andere kant, met het symbool "drogen" en een gewicht. Voorbeeld: de dichte bovenkant van 198 × 128: kraftpapier (198 − 2 × 2) × (128 − 2 × 2) = 194 × 124; de stap "Tegenkasjeren" komt vóór "dichte bovenkant bekleden" (schets `docs/0.9.2/schets/tegenkasjeren.svg`). |

**Gegevensmodel 0.9.2 (G21).** Elk nieuw veld is optioneel; een bestand zonder deze velden opent zoals in 0.9.1 (DI6). Een bestand met een veld dat de app niet kent, opent met een melding en zonder het veld (G21).

| Veld | Nu (0.9.1) | 0.9.2 | Regel |
| --- | --- | --- | --- |
| `LosseBak.dikte`, `Lade.dikte`, `Dek.dikte`, `Deur.dikte` | – | nieuw, optioneel: een getal van 1 tot en met 4, in stappen van 0,5 (V301) | DI1, DI5 |
| `Niveau.dragerDikte` (de drager van het niveau), `Dek.dragerDikte` (de deksteunen en de scharniersteun) | – | nieuw, optioneel, zoals hierboven | DI1, DI2 |
| `Plaat.dikte` (kern) | – (de stuklijst geeft elke regel t) | nieuw, optioneel: de eigen dikte van het deel; de stuklijst neemt haar over (`Stukregel.dikte`) | DI4 |
| `Ontwerp.looprichting` | – | nieuw, optioneel: per deel (de sleutel van het deel in de indeling: `karton:<code>` of het id van het papierdeel) `"x"`, `"y"` of `"vrij"` | LP1 |
| `Ontwerp.tegenkasjeren` | – | nieuw, optioneel: de lijst van de kale kanten (het id van het bekledingsvlak, H15.2) waar de gebruiker de remedie koos | TG2 |
| `kern/bestand.ts` (zod) | het schema van de boom | + de velden hierboven | G21 |
| Meldingen | `kader-*`, `inzet*`, … | + `dikteCel` (DI2), `looprichtingDwars` (LP3), `kromTrekken` (TG1), elk met een remedie (AR10) | DI2, LP3, TG1 |

### 27.24 Besluiten 0.9.2

**Besluiten 0.9.2** (bouwplan 0.9, ronde 0.9.1, W6). Elk besluit was eerst voorlopig en staat ook in de tabel "Voorlopig" van `docs/status/0.9.2-materiaal.md`, met de stap. Akkoord van de gebruiker (18 december 2026): V297–V309 bij STOP 1 ("ja, begin stap C"), V310 en V313 bij STOP 2 ("ja zo doen"), V311, V312, V314 en V315 bij STOP 3 ("ja, begin stap I"); bij STOP 3 ook mat-007 als bekend (V313).

| # | Besluit 0.9.2 | Getal | Regel |
| --- | --- | --- | --- |
| V297 | **Verschil met het bouwplan (E2).** K6 en DI2 van het bouwplan zeggen: "De dikte groeit naar buiten, de binnenmaat blijft (B3)." Voor een module in een cel botst dat met MR4 en MS1 (besluit B4: de buitenmaat volgt de cel, met 1,0 speling) en met LC3 en MS8 (de lade). Voorstel: de bestaande regels gaan voor. Een losse bak en een lade houden hun buitenmaat; de dikte gaat naar binnen. Bij een dek, een deurtje en een drager gaat de dikte weg van de vaste kant (DI2). De andere weg (de binnenmaat blijft, de buitenmaat groeit) maakt een dikkere bak te groot voor zijn cel: bak 3 in de Naaidoos: 112 + 2 × 3 + 0,4 = 118,4 in een cel van 118,6: speling 0,1 < 1,0 | bak 1,5: buiten 116,4 × 147,4 (gelijk), binnen 113 × 144 (was 112 × 143) | DI2, DI3, MR4 |
| V298 | KP3, KP4: de spleet aan de scharnierzijde van een klep is g = de grootste dikte van de klep en de scharniersteun + 1. Bij gelijke dikte is dat g = t + 1 (H11.3). Zo blijft tussen de klep en de scharniersteun ten minste 1 − 2p = 0,6 | klep 3, steun 2: g = 4; klep 2, steun 3: g = 4 (de spleet klep–steun 0,6) | KP3, KP4 |
| V299 | DT3, DT4: de spleet aan de scharnierzijde van een deurtje is g = de dikte van het deurtje + 1; de buitenkant blijft vlak met de wand. De aanslag (DT5) houdt t | deurtje 3: g = 4; 64 × 53 | DT3, DT4 |
| V300 | DI1: de schotten (H11.2, MR27, DR6), de aanslag (DT5), de mal (DR4) en de basisdoos houden t van het ontwerp. De schotten in een losse bak met een eigen dikte ook (een schot is geen module) | – | DI1 |
| V301 | DI5: een dikte is 1, 1,5, 2, 2,5, 3, 3,5 of 4. Een andere waarde weigert het veld, met de reden "Kies een dikte van 1 tot en met 4, in stappen van 0,5". Een dikte gelijk aan t blijft staan en geeft dezelfde uitvoer (DI6) | – | DI5, DI6 |
| V302 | DI5: het gereedschap heet "Dikte", met de sneltoets A (vrij; D is de deellijn). Het staat bij de modulaire gereedschappen, na Greep | – | DI5 |
| V303 | DI2: de melding `dikteCel` komt alleen als de drager dikker is dan t (de cel wordt smaller). Een dunnere drager maakt de cel groter: geen melding. De remedie: "Kies 'Zoals het ontwerp' als de cel haar maat moet houden" | steun 3: 2 smaller: melding; steun 1,5: 1 groter: geen melding | DI2 |
| V304 | LP1: karton is standaard "vrij", zoals de indeling sinds 0.6 (H24). Zo veranderen de vellen grijsbord van de bestaande ontwerpen niet (DI6, G22). Kiest de gebruiker bij STOP 1 dat de app voor karton zelf een looprichting kiest (een wand langs de hoogte, een plaat met een scharnier langs het scharnier), dan veranderen de grijsbordvellen van de modulaire kaarten | – | LP1 |
| V305 | LP3: de vouwlijn is de richting die de app voor het deel kiest (H5, A11, V147); de buiglijn van een kartondeel is zijn rand met een linnen scharnier (een klep, een deurtje, de platen van de kast). "Langer dan 150" is de langste zijde. Is de looprichting van het deel of van het vel onbekend, dan geen melding | P1 382 × 312 vastgezet op x: melding | LP3 |
| V306 | LP2: de pijl ligt in het midden van het deel, langs de looprichting, 12 mm op papier, met een punt aan beide einden; het teken ≋ staat in het midden van de pijl, 3 mm hoog. Is het deel kleiner dan 20 mm op papier, dan staat de pijl naast het label. De pijl raakt geen label en geen maat (BC39). Alleen op de kaarten van `herzien` (G22) | 12 mm, ≋ 3 mm | LP2, BC39 |
| V307 | TG1: een kant is bekleed als haar bekledingsvlak een laag met papier of linnen heeft (H15). Een kant die over haar hele vlak op een ander deel ligt (de bodem op de binnenbodem, een plaat die op een andere plaat gelijmd is) telt als bekleed. De 100 cm² gelden voor de maat van het karton in de stuklijst (afgerond, H1.1) | 198 × 128 = 253,44 cm² | TG1 |
| V308 | TG2: het kraftpapier staat in de stuklijst onder Hulpmiddelen (zoals de magneetfolie, 28.13), met de maat; de handleiding gebruikt het recept "plaat bekleden" (BK3) met het kraftpapier als vel en een eigen zin. De keuze staat in het ontwerp als het id van de kale kant (`Ontwerp.tegenkasjeren`) | 194 × 124 | TG2 |
| V309 | DI, LP, TG gelden in deze ronde voor de kaarten van `herzien` (modulair, magneetdoos). Een oude kaart heeft geen veld voor een eigen dikte; haar tekeningen krijgen geen pijl en geen nieuwe melding (G22) | – | G22 |
| V310 | DI3 (stap F): de bekleding van een deel met een eigen dikte rekent met die dikte: de uitslag (H3), de omslag over de rand en de recepten (H15; ook de halve maan bij een opening). Het vlak draagt de dikte (`VlakExtra.t`); ontbreekt die, dan t van het ontwerp. Zonder dit kwam het papier van een bak van 4 in het karton (BC41) | losse bak 4: kruisvel 255 × 286 (met t: 251 × 282) | DI3, H3, H15 |
| V311 | DI1, KP7, LC8 (na STOP 2; eerst voorlopig, akkoord bij STOP 3): dik karton in de beelden. (a) Een klep draait om de onderrand van haar beklede plaat; voorbij 90° zakt de bovenhoek van haar karton (p naast en t_d + p boven de as) tot het karton van de steunen eronder (p onder de as) bij θ = 180° − atan2(t_d + p, p) + asin(p / R), R = √((t_d + p)² + p²). Raakt zij zo vóór 100°, dan draait zij tot 1° daarvoor (de marge van KP8), ten minste 90°. Bij t_d = 2 raakt zij pas bij 100,4°: 100° blijft (DI6). (b) Het front van een lade (LC8) is de plaat aan de voorkant tot de grootste dikte van DIKTEN (4; was 3) | klep 2,5: 98,5° → 97,5°; klep 3: 97,2° → 96,2°; lade 4: het front LH1 (4 mm) is het actiedeel | DI1, KP7, LC8 |
| V312 | KH4, BC2b (na STOP 2; eerst voorlopig, akkoord bij STOP 3): bij "bak passen" (het beeld "de bak past") en bij "dek plaatsen" (de lijm op de drager) kiest een beeld van een kaart van `herzien` zijn camera zoals V274: haalt het doel in de camera van de groep geen 60 % als de geest afdekt, dan de eerste camera die dat wel haalt (eerst de tegenovergestelde), anders de beste. Een beeld dat 60 % haalt, verandert niet (DI6) | 60 % | KH4, BC2b |
| V313 | **Besluit van de gebruiker (STOP 2, 18 december 2026: "ja zo doen").** De rode ontwerpen van de matrixgroep "materiaal" met een gebrek dat al in 0.8.8 bestond en niet aan dik karton ligt, staan als bekend in `BEKEND_092` (zoals V276 en V294): `modulair-mat-034@groot` (BC3 in "klaar, open": de lade schuift in de wand van het deksel naast de doos; de maat groot). Ook `modulair-mat-007@klein` (BC3: een lade van 4 met een halve maan; de vouw legt het vel t/2 voorbij de hoek en vouwt de korte wand scheef; ook met t = 4 voor de hele doos): **bekend: besluit van de gebruiker bij STOP 3** (18 december 2026: "ja, begin stap I"). Herstel: later (O-092-4) | 034: 1 in beeld 31b; 007: 12 in 12d–12j | BC3 |
| V314 | DI4 (stap G, blinde lezer 0.9.2, G-1; eerst voorlopig, akkoord bij STOP 3): de kolom NODIG noemt bij een kartondeel met een eigen dikte die dikte op een regel onder de maat ("TB1  Tussenbodem  1×  117 × 148", daaronder "3 mm dik"; en: "3 mm thick"). Een deel met t krijgt niets (DI6): de lezer zag de dikte alleen op de vellen grijsbord | TB1 3 mm, MA1 1,5 mm | DI4 |
| V315 | LP2 (stap H, eigen paginacontrole 0.9.2; eerst voorlopig, akkoord bij STOP 3): (a) de legenda bovenaan een vel met een pijl noemt de pijl ≋ met het woord "looprichting" ("grain direction"); (b) de pijl houdt 1 mm lucht tot elke lijn van het deel (vouw, snede); (c) staat de pijl naast de naam (V306), dan mag zij ook buiten het vel liggen, tot 20 mm, maar niet in de kolom rechts of de voet; (d) de maten en hun verwijslijnen gaan om de pijl heen (een pijl is een hindernis zoals een naam). Alleen op de kaarten van `herzien` (G22) | 1 mm, 20 mm | LP2, V306, BC39 |

### 27.25 Dek, deur en wand: lint, geleider, klepstop, valse bodem, schuifdeksel, valklep, deurtje in een schot en losse tussenwand (vanaf 0.9.3)

**Voorstel 0.9.3** (bouwplan 0.9, ronde 0.9.2 "dek, deur en wand", versie 0.9.3; 6.2; keuzes K8, K9 en K10 volgens het voorstel). Bron: F1, F4a, F11a, I2, I3, I4, I5, 30.2. De regels gelden voor de modulaire doos en de Magneetdoos (`herzien`); de oude kaarten veranderen niet tot ronde 0.9.6 (G22). Een bestaande regel gaat voor (E2): waar het bouwplan iets anders zegt, staat het verschil in de regel en in 27.26. Een besluit met een V-nummer staat in 27.26 (W6; eerst voorlopig, akkoord bij STOP 1, 2 en 3). De test `tests/h27-093.test.ts` rekent elk voorbeeld na (MT50). Schetsen: `docs/0.9.3/schets/`.

- De voorbeelden rekenen met t = 2, p = 0,2, ts = t + 2p = 2,4, l = 0,3 (de dikte van linnen en lint) en de voorbeelden van 27.13 en 27.20: de **Doos met luikjes** (vak 1: klep KL1 75,5 × 85, scharnier achter, de as 66,7 boven de vloer; vak 3: deurtje DE1 in de voorwand B 244 × 72, opening 70 × 56 van 166 tot 236 en van 8 tot 64), de **Naaidoos** (vak 2: 118,6 × 149,6, Hr = 99,8) en de **Lege basisdoos** (200 × 130 × 70; netto 199,6 × 129,6, Hr = 69,8).
- De dikte van een dek, een deurtje en een drager is de eigen dikte van 27.23 (zonder veld: t).

**Bouwstenen: lint en geleider.**

| # | Regel |
| --- | --- |
| LI1 | **Lint** (bron K2, K3: 200 × 8). Een band van linnen of lint, 8 breed, l = 0,3 dik. Beide einden zijn gelijmd onder het papier van het vlak waar zij op liggen, met een lijmvlak van ten minste 20 per eind. De vrije lengte L ligt tussen de twee lijmvlakken. Het lint staat in de stuklijst onder Linnen: "lint 8 × (L + 2 × 20)", × het aantal. Lint heeft geen looprichting (vrij, zoals karton zonder keuze; V321). Voorbeeld: een klepstop met L = 69: lint 8 × 109 (69 + 2 × 20). |
| LI2 | **Lusje van lint** (voor een losse plaat; zoals het lipje van GP2, maar smaller). Een lint van 8 breed en 40 lang, dubbel gevouwen tot 8 × 20: 10 steekt uit, 10 is gelijmd onder het papier van de onderzijde, in het midden van een rand. In 3D en in de beelden ligt het vrije deel plat op de bovenkant gevouwen (zoals het lipje van een dekseltje, V64); het lusje is linnen, geen karton (V321). Voorbeeld: de valse bodem van 116 × 147 (VZ2): het lusje in het midden van de voorrand, op 58 van links; in de stuklijst "lusje 8 × 40". |
| GL1 | **Geleider.** Een strook grijsbord (dikte t) die met haar vlakke kant op de binnenkant van een wand gelijmd is, bekleed met het binnenpapier zoals een steun (MR2). Twee geleiders vormen een sleuf. De sleuf is (de beklede dikte van de plaat die erin glijdt) + 0,5 wijd: dikte + 2p + 0,5. De diepte van de sleuf is de beklede dikte van de geleider, ts (V322). Een geleider is ten minste 5 breed, gemeten langs de wand (het lijmvlak). Voorbeeld: een plaat van 2 in een sleuf: 2 + 0,4 + 0,5 = 2,9 wijd en 2,4 diep; geleider 5 breed. |

**Klepstop (KT).**

| # | Regel |
| --- | --- |
| KT1 | **Waar** (F1, I4). Een klep (27.16) en het deksel K3 van de basis scharnier (H11.3) of van de basis magneet (28.10; de voorklep K4 heeft geen klepstop, V356) kunnen een klepstop hebben: 1 of 2 linten (LI1) tussen de klep en de zijkant van de cel, haaks op het scharnier. Standaard: 2 linten bij een klep breder dan 150 (gemeten langs het scharnier), anders 1. Eén lint zit links bij een scharnier achter of voor, en achter bij een scharnier links of rechts (V320). Op de klep ligt het lint onder het papier van de onderzijde; aan de zijkant op het vlak dat naar de cel kijkt: de deksteun of het dragende schot (onder zijn papier, vóór het bekleden), of de wand onder een richel (onder het binnenpapier, vóór binnen bekleden). Voorbeeld: de Doos met luikjes, KL1 is 75,5 breed: 1 lint, op de deksteun links (89,5 × 66,5). De Naaidoos, het deksel K3 is 250,5 breed: 2 linten. |
| KT2 | **Hoek en lengte.** De gebruiker kiest de openingshoek α: van 90° tot en met 120°, standaard 100° (V318). Het lint is vast op de klep op afstand a van de scharnieras, en op de zijkant op afstand b onder de as en c vóór de as. Dan is de vrije lengte L = √(a² + b² + c² − 2ac·cos α + 2ab·sin α). **Controle van de formule van het bouwplan** (c = 0, het punt recht onder de as: L = √(a² + b² + 2ab·sin α)): de afstand is dan het grootst bij 90° (a + b), dus een lint voor α > 90° spant al bij 180° − α. Daarom ligt het punt op de zijkant recht onder het punt op de klep in de dichte stand: c = a (V316); de afstand groeit dan tot 180° − atan(b ÷ a). a = b = 30 (bouwplan); a ten hoogste de diepte van de klep haaks op de as − 20, b + 20 ten hoogste de hoogte van het vlak onder de as (V317). L naar beneden op 0,5 (H1.1: de klep gaat niet voorbij α); de app toont de hoek waarop het lint de klep stopt. Voorbeeld: de Doos met luikjes, KL1, a = b = c = 30, α = 100°: L = √(2700 + 312,6 + 1772,7) = 69,18 → 69; lint 8 × 109; de klep stopt op 99,1°; de grootste afstand ligt bij 135°. Met de formule van het bouwplan: L = 59,77; het lint spant bij 80,0° en de klep komt nooit op 100°. |
| KT3 | **Dicht.** In de dichte stand ligt het punt op de zijkant b recht onder het punt op de klep; het lint hangt als een lus. Het laagste punt van de lus ligt (L + b) ÷ 2 onder de as (V319). Dat punt ligt ten minste 5 boven de vloer van de cel onder de klep. Anders: de melding `klepstopLus` met de remedie "Kies een kleinere hoek". Voorbeeld: KL1: (69 + 30) ÷ 2 = 49,5 onder de as; de as ligt 66,7 boven de vloer: 66,7 − 49,5 = 17,2 ≥ 5, geen melding. In een cel met de as op 50: 0,5 < 5: melding. |
| KT4 | **Beweging.** Met een klepstop draait de klep van 0 tot de hoek waarop het lint spant (KT2). α is ten hoogste de hoek tot waar de klep zonder stop vrij draait (KP7, KP8, V311); kiest de gebruiker meer, dan weigert het veld met de reden "De klep raakt eerder de wand" en de remedie "Kies een kleinere hoek" (V318). INV5 en KB gebruiken de hoek van het lint. Voorbeeld: KL1 (vrij tot 100°): α = 100° gaat; een klep van 3 (V311: vrij tot 96,2°): de standaard wordt 96°; α = 100°: geweigerd. |

**Valse bodem (VZ).**

| # | Regel |
| --- | --- |
| VZ1 | **Soort** (F1, I2). Een nieuwe soort dek: `vals`, een losse plaat op niveau 1 van een vak (de plaats van een tussenbodem, DK1). Onder de plaat ligt het geheime vak. Het vak heeft ten hoogste 2 niveaus: op de plaat staat geen drager (DK4 geldt niet: de plaat is los) en geen lade (LC2: een lade ligt op een vast dek); een losse bak of een inzet op niveau 2 mag (V324). Voorbeeld: de Naaidoos, vak 2: niveau 1 het geheime vak, niveau 2 de rest (85,2 hoog). |
| VZ2 | **Maten.** De plaat rust op steunen rondom (MR13; de zijden zijn afgeleid, zoals LC2; soort steun). Het geheime vak (de hoogte van niveau 1, van vloer tot vloer, MR17) is standaard 15, ten minste 8 (V324); de kleinste hoogte van MR18 geldt hier niet (er staat geen module in). De steunen en de vloer volgen DK3 met de dikte van de plaat. De speling is 1,0 per zijde (MS5, zoals een dekseltje): de plaat = de netto maat van het vak − 2 × 1,0 − 2p, naar beneden op 0,5 (DK6). Voorbeeld: de Naaidoos, vak 2: steunen 15 − 0,2 − 2,4 = 12,4 → 12: 2 × 118,5 × 12 (achter, voor; zij lopen door) en 2 × 144,5 × 12 (links, rechts); vloer van niveau 2: 12 + 0,2 + 2,4 = 14,6; het geheime vak 113,8 × 144,8 × 12,2; de plaat 118,6 − 2,4 = 116,2 → 116 en 149,6 − 2,4 = 147,2 → 147; draagvlak per steun 2,4 − 1,1 = 1,3 (DR12). |
| VZ3 | **Bekleden.** Beide zijden met het binnenpapier van de bodem (DK9), zodat de plaat eruitziet als de bodem. Een lusje van lint (LI2) in het midden van de voorrand (V324), onder het papier van de onderzijde. Geen lipje, knop of duimuitsparing (GP1 geldt niet): het lusje is de enige greep. Voorbeeld: plaat 116 × 147: bovenzijde → lusje 8 × 40 → onderzijde; bekleed 116,4 × 147,4 × 2,4. |
| VZ4 | **Bereikbaar.** Het geheime vak is bereikbaar (DK7): de plaat is los en gaat recht omhoog, na het deksel en na de module op niveau 2 (MR29). Niveau 1 heeft geen module. Voorbeeld: de Naaidoos, vak 2 met een valse bodem: geen melding "niet bereikbaar"; een losse bak in niveau 1: geweigerd, met de remedie "Zet de bak op niveau 2". |

**Schuifdeksel (SF).**

| # | Regel |
| --- | --- |
| SF1 | **Soort** (K8, F1, I5). Een nieuwe soort dek: `schuif`, op het bovenste niveau van de doos of van een vak dat een buitenwand raakt (zoals LC1 a). De schuifkant (`kant`) is die buitenwand; standaard een korte wand (K8), rechts als beide even lang zijn (V323). Niet in een losse bak (LC1 c) en niet met de basis bak met Deksel (MR28: het deksel ligt erover). Voorbeeld: de Lege basisdoos, één vak: schuifkant rechts, de korte wand C van 130 × 72 (de lange wand B is 204 × 72). |
| SF2 | **Constructie.** Langs de twee wanden in de schuifrichting: de geleider onder is de deksteun (DK2, de zijden afgeleid zoals LC2); de geleider boven (GL1) zit erboven, met haar bovenkant gelijk met de bovenrand van de wand. Samen vormen zij een sleuf (GL1). De wand aan de schuifkant is lager tot onder de sleuf: (de onderkant van de sleuf boven de vloer) + t, naar beneden op 0,5 (een volle opening tot de bovenrand, HS4 en HS16). Voorbeeld: de Lege basisdoos, Hr = 69,8: geleider boven 5 hoog (V323), beklede onderkant op 69,8 − 0,2 − 5 − 0,2 = 64,4; sleuf 2,4 + 0,5 = 2,9 → onderkant 61,5; deksteun 61,5 − 0,2 = 61,3 → 61 (2 × 199,5 × 61, voor en achter); de sleuf is dan 64,4 − 61,2 = 3,2; de wand C rechts 61,2 + 2 = 63,2 → 63: 130 × 63 (was 130 × 72). |
| SF3 | **Maat.** Dwars: de netto maat tussen de wanden − 2 × 1,0 (MS5) − 2p, naar beneden op 0,5. Dat is "de netto breedte + 2 × (de diepte van de sleuf − 1,0)" van het bouwplan, met de breedte tussen de geleiders en de diepte ts (V322). In de schuifrichting: van 1,0 voor de wand tegenover de schuifkant tot de buitenkant van de lage wand: netto − 1,0 + t + 2p − 2p, naar beneden op 0,5. Het deksel is aan beide zijden bekleed (DK9). Greep aan de schuifkant: lipje (standaard), knop of duimuitsparing (GP2–GP4). Voorbeeld: de Lege basisdoos: dwars 129,6 − 2,0 − 0,4 = 127,2 → 127; lang 199,6 − 1,0 + 2,4 − 0,4 = 200,6 → 200,5; deksel 200,5 × 127; het deksel ligt 2,4 − 1,1 = 1,3 onder elke geleider. |
| SF4 | **Beweging.** Het deksel schuift langs de schuifrichting naar de schuifkant, over zijn hele lengte (zoals LC7, een `Ladebeweging`). INV5: de baan is vrij. Het opent na het deksel of de kast van de basisdoos (MR29). Voorbeeld: de Lege basisdoos: schuifweg 200,5 naar rechts. |

**Valklep (VL).**

| # | Regel |
| --- | --- |
| VL1 | **Scharnier onder of boven** (K9). `DeurScharnier` krijgt de waarden `onder` en `boven`. De opening, de spleet en het linnen volgen DT2–DT6, met de spleet g en het scharnier aan de onderrand of de bovenrand van de opening; de andere drie zijden 1,0 (MS5). Een valklep zit alleen in een buitenwand (V325). Voorbeeld: de Doos met luikjes, vak 3, scharnier boven: opening 70 × 56 (DT2); valklep 70 − 0,4 − 2,0 − 0,4 = 67,2 → 67 en 56 − 0,4 − 1,0 − 3 − 0,4 = 51,2 → 51; linnen 23 × 63 (g + 2 × 10; 67 − 4). |
| VL2 | **Onder.** Standaard met een klepstop (KT1) aan beide zijden, α = 90°. Zonder klepstop: de melding `klepValt` "De klep valt tot op de tafel" met de remedie "Kies een klepstop". De drempel (DT2) is ten minste 8 boven de vloer: de opening begint op ten minste t + p + 8, naar binnen op 0,5; zo past de strook linnen van 10 onder de opening op de wand (V325). a = b = c = 30, ten hoogste de hoogte van de klep − 20 (KT2, V317). Voorbeeld: de Doos met luikjes, vak 3, scharnier onder: opening van 10,5 (2,2 + 8 = 10,2) tot 64: 70 × 53,5; valklep 67 × (53,5 − 0,4 − 1,0 − 3 − 0,4 = 48,7 → 48,5); linnen 23 × 63; a = b = c = 48,5 − 20 = 28,5; L = 28,5 × √5 = 63,73 → 63,5; 2 linten 8 × 103,5; de klep stopt op 89,0°. |
| VL3 | **Boven.** De klep draait naar buiten van 0 tot 110° (DT7). De greep ligt in het midden van de onderrand. Geen klepstop. Voorbeeld: de Doos met luikjes, vak 3, scharnier boven: lipje midden op de onderrand van 67, op 33,5; beweging 0 tot 110° om de as op de buitenkant van de wand bij 64. |

**Deurtje in een schot (DH).**

| # | Regel |
| --- | --- |
| DH1 | **Waar** (F4a, 30.2). Een deurtje kan ook in een schot tussen twee cellen van de ruimte van de doos liggen. Het deurtje hoort bij de cel achter het schot (zoals bij een buitenwand); `kant` is de zijde van die cel met het schot, en het draait in de cel aan de andere kant (de cel ervoor). Scharnier links of rechts, gezien vanuit de cel ervoor (V326). Niet in een losse bak (LC1 c), niet in een losse wand (LW1). Voorbeeld: de Lege basisdoos met 2 vakken (2 : 1): vak 1 131,47 × 129,6, vak 2 65,73 × 124,8 met een dichte bovenkant (drager kort: steunen voor en achter); het deurtje van vak 2 in het schot links, het draait in vak 1. |
| DH2 | **Opening.** Een gat in het schot (OP1), met de randen van OP3 (ten minste 8 tot de rand van de plaat). Het schot staat op de vloer: de drempel is 8 boven de vloer. Het schot is een doorlopend schot of een kort schot van de methode doorlopend (O1). Met de methode kruis: geweigerd, met de remedie "Kies schotten in delen". Voorbeeld: het schot SK 129,5 × 68,5 (hs = 70 − 0,2 − 1 = 68,8 → 68,5): opening van 8 tot 121,5 en van 8 tot 60,5: 113,5 × 52,5; deurtje 113,5 − 0,4 − 1,0 − 3 − 0,4 = 108,7 → 108,5 en 52,5 − 0,4 − 2,0 − 0,4 = 49,7 → 49,5. |
| DH3 | **Scharnier en aanslag** zoals DT4 en DT5, maar binnen in de doos: de buitenstrook op het kale karton van het schot aan de kant van de cel ervoor, vóór het schot bekleden; de binnenstrook erna; de aanslag op de kant van de cel achter. Het schot is bekleed en heeft het scharnier en de aanslag vóór het in de doos komt ("schotten plaatsen", H11.2). Voorbeeld: linnen 23 × 45,5 (g + 2 × 10; 49,5 − 4); aanslag 10 × 52,5 (5 voor de opening). |
| DH4 | **Bereikbaar en beweging.** De cel achter het deurtje is bereikbaar als de cel ervoor bereikbaar is (DK7). Het deurtje draait van 0 tot 90° in de cel ervoor (V326: bij 110° raakt het de wand naast het scharnier). De cel ervoor is haaks op het schot ten minste het deurtje + g + 5 diep; anders geweigerd, met de remedie "Maak de cel ervoor groter". INV5: de draaibaan is vrij. Voorbeeld: vak 1 is 131,47 diep ≥ 108,5 + 3 + 5 = 116,5: het deurtje past. Met gelijke vakken (98,6 diep): geweigerd. |

**Losse tussenwand (LW).**

| # | Regel |
| --- | --- |
| LW1 | **Waar** (K10, F11a, I3). Een doorlopend schot van de methode doorlopend (O1) kan los zijn, in de ruimte van de doos of van een losse bak. Het staat tussen twee paar geleiders (GL1), één paar op elke wand aan de einden van het schot. Met de methode kruis: geweigerd (een kruis houdt de wand vast). Geen kort schot tegen de losse wand en geen drager (steun, richel) ertegen: geweigerd, met de remedie "Kies één vak in de rijen naast de losse wand" of "Kies de drager aan de andere zijden" (V327). Voorbeeld: de Lege basisdoos met 2 rijen (richting lengte): het doorlopende schot SL 199,5 × 68,5 tussen twee rijen van 199,6 × 63,6; los: op de wanden C links en rechts elk 2 geleiders. |
| LW2 | **Maten.** De wand is de netto lengte tussen de wanden − 2 × 0,5 − 2p lang en de netto hoogte − 1,0 − 2p hoog (V327: 1,0 in plaats van 0,5, zodat het lusje plat onder een dek past), beide naar beneden op 0,5. Aan beide zijden en aan de randen bekleed (BK3, zoals een dek). De sleuf: GL1 (t + 2p + 0,5). De geleiders zijn 5 breed en zo hoog als de wand. Een lusje van lint (LI2) in het midden van de bovenrand. Voorbeeld: de Lege basisdoos: 199,6 − 1,0 − 0,4 = 198,2 → 198 en 69,8 − 1,0 − 0,4 = 68,4 → 68: wand 198 × 68; sleuf 2,9; 4 geleiders 5 × 68; lusje op 99. |
| LW3 | **Beweging.** De wand gaat recht omhoog uit de doos, over zijn hele hoogte. Hij opent na het deksel (MR29). INV5: de baan is vrij. Voorbeeld: de Lege basisdoos: de wand gaat 68 + 15 omhoog (zoals het dekseltje, 15 boven de rand; V74). |
| LW4 | De cel achter de wand is een gewone cel. De app geeft haar geen naam "geheim" en geen eigen regel. De cellen naast de wand verliezen voor een module ts aan de wanden met geleiders (zoals een steun, MR2; V327). Voorbeeld: de Lege basisdoos met de losse wand: twee gewone vakken van 199,6 × 63,6; een losse bak erin rekent met 199,6 − 2 × 2,4 = 194,8. |

**Gegevensmodel 0.9.3 (G21).** Elk nieuw veld is optioneel; een bestand zonder deze velden opent zoals in 0.9.2. Een bestand met een veld dat de app niet kent, opent met een melding en zonder het veld (G21). Zie V330.

| Veld | Nu (0.9.2) | 0.9.3 | Regel |
| --- | --- | --- | --- |
| `DekSoort` | `vast` · `los` · `klep` | + `vals` (alleen op niveau 1, met een niveau erboven) · `schuif` (alleen op het bovenste niveau) | VZ1, SF1 |
| `Dek.kant` | de scharnierzijde van een klep | ook de schuifkant van een schuifdeksel | SF1 |
| `Dek.klepstop`, `Modulair.klepstop` | – | nieuw, optioneel: `{ hoek?: number; linten?: 1 \| 2 }` (hoek 90–120, standaard 100; linten afgeleid uit de breedte, KT1). `Dek.klepstop` alleen bij een klep; `Modulair.klepstop` voor het deksel K3 van de basis scharnier of de basis magneet (V356) | KT1, KT2 |
| `DeurScharnier` | `links` · `rechts` | + `onder` · `boven` | VL1 |
| `Deur.klepstop` | – | nieuw, optioneel, alleen bij `onder`: `{ hoek?, linten? }` of `"geen"`; ontbreekt = 2 linten, α = 90° | VL2 |
| `Deur.schot` | – (de kant is een buitenwand) | nieuw, optioneel: `true` = het deurtje ligt in het schot aan de zijde `kant` | DH1 |
| `Ruimte.losseWanden` | – | nieuw, optioneel: de nummers van de doorlopende schotten die los zijn (0 = het schot tussen rij 1 en rij 2) | LW1 |
| `kern/bestand.ts` (zod) | het schema van 0.9.2 | + de velden hierboven | G21 |
| Meldingen en weigeringen | `kader-*`, `dikteCel`, … | + `klepstopLus` (KT3), `klepValt` (VL2); weigeringen `klepstopHoek` (KT4), `valsNiveau` (VZ1, VZ4), `schuifKant` (SF1), `valklepSchot` (VL1), `deurSchotKruis` (DH2), `deurSchotCel` (DH4), `losseWandKruis`, `losseWandSchot`, `losseWandDrager` (LW1), elk met reden en remedie (AR10) | 27.25 |

### 27.26 Besluiten 0.9.3

**Besluiten 0.9.3** (bouwplan 0.9, ronde 0.9.2, W6). Elk besluit was eerst voorlopig en staat ook in de tabel "Voorlopig" van `docs/status/0.9.3-dek-deur-wand.md`, met de stap. Akkoord van de gebruiker: V316–V330 bij STOP 1 (18 december 2026, "Ja"), V331–V347 bij STOP 2 (19 december 2026, "Ja"), V348–V355 bij STOP 3 (19 december 2026, "ja"). V335 is vervallen (G22). V356–V362 komen uit het herstel na stap I (de open punten van tabel A van `docs/status/0.9.4-overdracht.md`); akkoord bij STOP R (19 december 2026, "ja").

| # | Besluit 0.9.3 | Getal | Regel |
| --- | --- | --- | --- |
| V316 | **Verschil met het bouwplan (KT2).** De formule L = √(a² + b² + 2ab·sin α) met het punt recht onder de as geeft de afstand bij α goed, maar die afstand is het grootst bij 90° (a + b). Een lint voor een hoek boven 90° spant dan al bij 180° − α: de klep stopt op 80° in plaats van 100°. Voorstel: het punt op de zijkant ligt recht onder het punt op de klep in de dichte stand (c = a vóór de as). Dan L = √(a² + b² + c² − 2ac·cos α + 2ab·sin α); de afstand groeit tot 180° − atan(b ÷ a) (135° bij a = b) | a = b = 30, α = 100°: plan 59,77 (stopt op 80,0°); voorstel 69,18 → 69 (stopt op 99,1°) | KT2 |
| V317 | KT2: a = b = c = 30 (bouwplan); a ten hoogste de diepte van de klep haaks op de as − 20 (het lijmvlak), b + 20 ten hoogste de hoogte van het vlak onder de as; b = c = a. L naar beneden op 0,5 (de klep gaat niet voorbij α); het lint is L + 2 × 20 | valklep 48,5 hoog: a = 28,5 | KT2, VL2 |
| V318 | **Verschil met het bouwplan (KT2).** De hoek gaat van 90° (niet 95°): VL2 vraagt 90°. α is ten hoogste de vrije hoek van de klep (KP7: 100°; KP8; V311); daarboven geweigerd. Is de vrije hoek kleiner dan 100°, dan is de standaard de vrije hoek, naar beneden op 1°. Een hoek boven 100° kan alleen bij het deksel K3 van de basis (scharnier of magneet, V356; het ligt niet in een cel) | klep 3: vrij tot 96,2° → standaard 96° | KT2, KT4 |
| V319 | **Verschil met het bouwplan (KT3).** Met het punt recht onder het punt op de klep hangt het lint als een lus van (L + b) ÷ 2 onder de as, niet L ÷ 2. De controle: dat punt ligt ten minste 5 boven de vloer van de cel | KL1: 49,5; de cel 66,7: ruimte 17,2 | KT3 |
| V320 | KT1: één lint links (scharnier achter of voor) of achter (scharnier links of rechts). Een klep met een klepstop krijgt haar onderzijde als laatste, als zij in de cel ligt: bovenzijde → scharnier en lipje → klep in de cel → lint op de klep → onderzijde bekleden (KP6 verandert alleen voor een klep met een klepstop). Het lint aan de zijkant gaat vóór het bekleden van de deksteun (of vóór binnen bekleden, onder een richel) | – | KT1, KP6 |
| V321 | LI1, LI2: lint is 0,3 dik (zoals linnen, l), heeft geen looprichting (geen pijl ≋) en staat in de stuklijst onder Linnen ("lint 8 × 109", "lusje 8 × 40"). In de tekening is lint linnen (de kleur en de legenda van linnen), geen karton (zie PH-092-13) | 0,3 | LI1, LI2 |
| V322 | **Verschil met het bouwplan (SF3, GL1).** Een strook grijsbord op de wand steekt t + 2p uit: de diepte van de sleuf is ts = 2,4, niet 5. "Een geleider is ten minste 5 breed" is de maat langs de wand. Dan is "de netto breedte + 2 × (de diepte − 1,0)" (de breedte tussen de geleiders) gelijk aan de netto maat tussen de wanden − 2 × 1,0. Het deksel ligt 1,3 onder elke geleider. Een diepere sleuf vraagt een geleider van twee lagen (4,8 diep; 3,7 onder de geleider): niet in het voorstel | 2,4; 1,3 | GL1, SF3 |
| V323 | SF: de geleider boven is 5 hoog (karton), met haar bovenkant gelijk met de bovenrand van de wand; de sleuf rekent met de dikte van het deksel (27.23); de deksteun gaat naar beneden op 0,5 (de sleuf wordt tot 0,5 wijder); de lage wand is de onderkant van de sleuf + t, naar beneden op 0,5. De schuifkant is standaard een korte buitenwand (K8), rechts als beide even lang zijn. Greep standaard het lipje | Lege basisdoos: sleuf 3,2; C 130 × 63 | SF1–SF3 |
| V324 | VZ: de 15 en de 8 zijn de hoogte van niveau 1 (van vloer tot vloer, MR17); het geheime vak zelf is dan 12,2 hoog. De drager van niveau 2 is afgeleid: steun, rondom. Het lusje zit in het midden van de voorrand. Het vak heeft ten hoogste 2 niveaus; op de plaat geen drager en geen lade | Naaidoos: steunen 12, vloer 14,6, plaat 116 × 147 | VZ1–VZ4 |
| V325 | VL: een valklep zit alleen in een buitenwand (niet in een schot). De drempel van 8 is boven de vloer gemeten (de opening begint op t + p + 8 van de onderrand, naar binnen op 0,5), zodat de strook linnen van 10 op de wand onder de opening past. Zonder klepstop: de melding `klepValt` (de app weigert niet, AR10) | opening vanaf 10,5 | VL1, VL2 |
| V326 | **Verschil met DT7 (DH4).** Een deurtje in een schot draait tot 90°, niet tot 110°: voorbij 90° raakt het de wand of de steun naast het scharnier (de ruimte daar is 8 + ts). De cel ervoor is ten minste het deurtje + g + 5 diep. Een deurtje in een schot alleen in de ruimte van de doos, scharnier links of rechts (gezien vanuit de cel ervoor) | 116,5 ≤ 131,47 | DH1, DH4 |
| V327 | **Verschil met het bouwplan (LW2).** De losse wand is de netto hoogte − 1,0 (niet − 0,5) − 2p hoog: het lusje (dubbel, 0,6) ligt dan plat onder een dek of deksel (zoals MS3 en de lussen van MR20). In de lengte 0,5 speling per zijde. Een kort schot of een drager tegen de losse wand: geweigerd (zij zouden aan de wand vastgelijmd worden). Een module in een vak naast de wand rekent aan de wanden met geleiders met ts minder (zoals een steun) | 198 × 68 | LW1, LW2, LW4 |
| V328 | 27.23: de valse bodem en het schuifdeksel hebben de eigen dikte van een dek (`Dek.dikte`); de geleider onder is de deksteun (`Dek.dragerDikte`). De losse wand en de geleider boven houden t, zoals schotten (V300); de sleuf rekent met de dikte van de plaat die erin glijdt | – | GL1, VZ2, SF2 |
| V329 | 27.23 (tegenkasjeren): de valse bodem, het schuifdeksel, de losse wand en de valklep zijn aan twee kanten bekleed (VZ3, SF3, LW2, DT6); een geleider is met haar achterkant op de wand gelijmd. Geen nieuwe melding `kromTrekken` | – | VZ3, SF3, LW2 |
| V330 | Het gegevensmodel van 27.25: de velden en meldingen van de tabel "Gegevensmodel 0.9.3". De valse bodem en het schuifdeksel zijn een soort van het dek (de module `dek`); de klepstop hoort bij de klep (de module `klep`); de valklep en het deurtje in een schot bij het deurtje (de module `deurtje`); de losse wand wordt een nieuwe `ModuleSoort` `losseWand` in het register (AR3, AR4). Lint en geleider zijn bouwstenen, geen module | 1 nieuwe module | G21, G24 |
| V331 | Stap C. LW1: geen drager tegen de losse wand, en ook niet tegen haar geleiders aan de wanden aan haar einden (kader `losseWandDrager`). | – | LW1 |
| V332 | Stap C. DH2: een schot met het gat van een deurtje is een eigen plaat (code SG), met de maat van het schot en zonder flap aan de scharnierzijde. In 3D zijn het blokken zonder naad (OP7). Het schotpapier gaat over de opening en wordt na het drogen ingesneden en omgeslagen (zoals BK1). | – | DH2, OP7 |
| V333 | Stap C. DH1, DH4, VL1: een deurtje in een schot alleen bij de methode doorlopend, niet als valklep en niet in een losse wand. De cel ervoor is ten minste deurtje + g + 5 diep (kaders `deurSchotKruis`, `valklepSchot`, `deurSchotCel`, `deurLosseWand`). | – | DH1, DH4 |
| V334 | Stap D. SF1: kan de afgeleide schuifkant (V323) niet, dan kiest de chip Schuifdeksel de eerste buitenwand die wel kan: voor, rechts, achter, links. | – | SF1 |
| V335 | **Vervallen (stap F, G22).** De wandmaat van een inzet in de zin veranderde 34 oude ontwerpen. De nieuwe ontwerpen zijn zonder V335 ook schoon. | – | – |
| V336 | Stap E. Een valse bodem, een schuifdeksel en een losse wand hebben eigen zinnen en noemen hun vak. Een valse bodem gaat op haar steunen zoals een dekseltje (VZ2); de wanden ervoor zijn laag afgesneden (KH5a). | – | VZ2, SF1, LW3 |
| V337 | Stap E. BC31: staat een valklep boven open, dan draagt het deurtje de doos. Die stand komt pas na de andere; het vel ligt op de tafel van het werkstuk. | – | VL3 |
| V338 | Stap E. DH3: bij een deurtje in een schot ligt het schot plat op de tafel, niet de doos; eigen uitleg. | – | DH3 |
| V339 | Stap E. DH3 (zoals DT4): in een schot ligt de binnenstrook ook onder het papier van het schot. Volgorde: buitenstrook, deurtje buiten bekleden, binnenstrook, schot bekleden. | – | DH3, DT4 |
| V340 | Stap E en F. DH2, BC10: het schot met het gat ligt in zijn eigen bekleedstap plat, met alle stukken. In het geheel staat het rechtop (twee asparen). Het insnijden van het papier begint bij het laatste beeld met dat schot; de code staat op het grootste stuk (BC38). | – | DH2, OP7 |
| V341 | Stap E. LW2, LI2: een losse wand ligt in haar eigen stappen plat, de eerste zijde boven (zoals een dek). Het lusje komt onder het papier van de tegenzijde: voor en achter, of rechts en links. | – | LW2, LI2 |
| V342 | Stap E. LI2: het lusje van lint (valse bodem, losse wand) gaat zoals het lipje: 10 gelijmd, 10 vrij. | 10 + 10 | LI2 |
| V343 | Stap E, aangepast in F (V320). KT1: het lint van de klepstop staat onder "Let op". Bij een klep: eerst op de deksteun, onder zijn papier; dan op de klep, onder het papier van de onderzijde. Bij een valklep: eerst op de klep, dan aan de zijkant. | 20 lijm | KT1 |
| V344 | Stap F. SF: geen schuifdeksel naar achter bij de basis scharnier of magneet (zoals LC1 a en MG19); de kader `schuifKant` wordt strenger. | – | SF1 |
| V345 | Stap F. N45: het stuk van een SG-schot boven de opening hoort bij de gastheer van zijn schot (zijn eerste stuk). Zonder dit ging het naar het deksel en ontstond een kring in de bouwvolgorde. | – | DH2 |
| V346 | Stap F. GP4: een knop op een deurtje dat recht (90°) open staat, meet langs de gedraaide plaat en hangt aan de buitenkant. Het beeld kiest de camera die de knop ziet (BC2b). Een schuine stand (110°) blijft zoals vroeger (G22). | – | GP4, DH4 |
| V347 | Stap F. N52, BC30 (V320): een stand waarin het onderdeel geen star geheel is, verliest van een stand die wat vastzit wel bijzet. Zo staat de doos bij de onderzijde van een klep met een klepstop. | – | KT1, N52 |
| V348 | Stap G (MT57, O-093-11). KT1, V320: bij de onderzijde van een klep met een klepstop ligt de doos op de kant van het scharnier. De klep staat 90° open en ligt plat, onderkant boven; de scharniersteun hoort bij de doos. Geen omdraaien. Notitie `klepstop.doosOpScharnier`. | – | KT1, N52 |
| V349 | Stap G (O-093-6, W16). KT1, KT3: de klepstop van het deksel K3 van de basis scharnier. Het lint loopt van de onderkant van K3 (a van de as) naar de binnenkant van de zijwand van de bak (b onder en c vóór de as), links en bij 2 linten ook rechts. In 3D hangt het lint aan het scharnier K3. In de handleiding: het eind op de wand vóór binnen bekleden (`klepstop.lintZijkantEerst`), het losse eind op het deksel als de bak in de kast staat (`klepstop.lintDeksel`, op het binnenpapier). De basis magneet: zie V356 (O-093-13). | a = b = c = 30 | KT1, KT3 |
| V350 | Stap G (MT57). KT1, V343: het eind van een lint aan de zijkant staat alleen in de stap die de kant naar de cel bekleedt (niet bij de buitenkant). Bij een valklep gaat het eind dat het eerst bekleed wordt het eerst vast: een schot wordt bekleed vóór het deurtje. "Het andere eind blijft los" staat één keer per stap. | – | KT1, VL2 |
| V351 | Stap G (O-093-10). KT1, VL2: het eind van het lint van een valklep aan de zijkant ligt op het karton dat er langs de as het dichtst bij ligt (wand, steun of schot), ten hoogste 20 ver. De cel is breder dan de klep; eerst hing het eind 6–11,5 mm naast de klep in de lucht. | ≤ 20 | KT1, VL2 |
| V352 | Stap G (MT57, blinde lezer 005). GP4, DH4: bij een knop op een deurtje dat 90° open staat, is het vlak onder de knop het doel. Het schot ervoor wordt laag afgesneden (KH5a), zoals binnen in een bak. Eerst wees de lezer het schot aan in plaats van het deurtje. Alleen gedraaid (G22). | – | GP4, DH4 |
| V353 | Stap G (MT57, NODIG 1–3). KT1: de notities van de klepstop noemen het deel zoals het op de tekening staat (ST1, niet ST1a). "Deze kant" en "de as" worden "de klep" en "het scharnier". Het losse eind op het deksel gaat vast ná het drogen, met het deksel recht open. | – | KT1 |
| V354 | Stap G (MT57, blinde lezer 031). SF2, GL1: bij het lijmen voor de geleiders kijkt de camera tegen de lijmkant aan, binnen in de bak (`inBak`, `kijkOp`). Eerst zag de lezer de buitenkant van de bak. | – | SF2, GL1 |
| V355 | Stap H (paginacontrole). SF2, HS4: de uitsparing van de lage wand aan de schuifkant volgt de cel. Ligt zij minder dan 8 van een eind van de wand, dan breekt die strook (HS4): de uitsparing loopt tot het eind. Eerst bleef een strook van 0,2 staan. De zin zegt dan "linksboven" of "rechtsboven", zonder maat "links". | < 8 → tot het eind | SF2 |
| V356 | Herstel (O-093-13). **Verschil met KT1:** de klepstop van de basis magneet zit op het deksel K3, zoals bij de basis scharnier (V349): het lint loopt van de onderkant van K3 (a van de as) naar de binnenkant van de zijwand van de bak (b onder en c vóór de as). De voorklep K4 hangt aan K3 en heeft geen lint: haar as draait met K3 mee, dus een punt "op de zijwand" zou meedraaien (MG14, MG21). K4 opent eerst tot 90° (MG21); K3 daarna tot de hoek van het lint (vrij tot 105°, MG16; standaard 100°). | Magneetdoos met lade: K3 stopt op 99,1° (L = 69) | KT1, KT2, MG21 |
| V357 | Herstel (PH-093-2). Het klaar-beeld van een valse bodem ("Klaar: … ligt los") en van een losse wand ("Klaar: … staat los") toont geen handeling: geen pijl en geen oranje contour (een beeld "controleren", zoals WS4); de bovenkant is het doel van de camera. HM6b (de pijl in het beeld "helemaal in") geldt daar niet. Het dekseltje (0.8.6) heeft dezelfde pijl; het blijft tot ronde 0.9.6 zoals het is (G22). | – | VZ2, LW3, HM6b |
| V358 | Herstel (O-093-16). H6, B5 (V141): op een kartonvel van een kaart met `herzien` ligt de naam van een deel niet over de naam van een ander deel. Ligt een naam erover en past hij niet in zijn eigen deel (0,5 mm rand), dan staat hij 90° gedraaid in het deel (leest van onder naar boven, zoals een maat), als hij dan past en vrij ligt; anders ernaast met een lijntje (B5). Een vel zonder namen over elkaar verandert niet (G22: ook niet bij de oude kaarten; de referenties en hashes bevatten geen vellen). Negen oude ontwerpen van de matrix hebben zo'n vel (richels RI1a/RI1b, MB1a/MB1b); geen voorbeeldkaart. Past er op het vel nergens een naam ernaast (wand-007, klein: zes geleiders van 5 aan de rand van een vol A5), dan blijft hij liggen waar hij lag | GE1a, GE1b: ernaast; ST2a: gedraaid | H6, B5 |
| V359 | Herstel (O-093-15 en PH-093-1). KT2, V317: een stap met een notitie van een klepstop begint met een eigen beeld (a) van het lint: het gelijmde deel (l = 20 mm, 8 mm breed, linnen, lijm, de lijmkant naar het karton) op het deel van de notitie, met de maat l en de maat van de notitie (a van het scharnier op een klep, h onder de bovenkant op een zijkant) en een peillijn waar het lint begint (BC23, HS23); het vrije eind een stukje (15 mm, afgebroken, BB6). Toont de stap één van gelijke delen ("SK1 (× 2)"), dan komt het lint op dat deel en noemt het beeld de code van de notitie; een deel dat plat ligt (de schotten), krijgt het lint boven. De notitie noemt de klep: "op KL1", "op DE1" (PH-093-1). De andere beelden schuiven een letter op. Alleen kaarten met een klepstop (G22: geen oude kaart) | dekDeurWand: lint op C2, ST1, KL1, DE1 en SK2 (schotten, plat) | KT2, V317 |
| V360 | Herstel (O-093-4). SF3, GP1, GP3, GP5: het schuifdeksel kan als greep ook de duimuitsparing hebben (de klep, het dekseltje en het deurtje niet). De Greep wisselt lipje → knop → duimuitsparing → lipje. De halve cirkel (straal 10, V25; vrij te geven, V86) ligt midden in de rand aan de schuifkant; OP3: 8 tot elke hoek en kleiner dan de plaat haaks op die rand, anders het kader `straal`. Het karton heeft de vorm met de boog (23 punten, zoals GP3); in 3D een liggend prisma. Het bovenvel (BK4): boven de boog geen omslag, de boog is een vouwlijn, het papier erin na het drogen om de 10° ingesneden tot t van de boog; de flappen gaan om de boog naar de onderzijde. De spiegel (2 binnen de rand) heeft een boog met het midden op haar rand en de straal + 1, vooraf uitgesneden (zoals VN3). De handleiding: de halve maan snijden (bij een zijrand: het midden vanaf onder), het papier in de boog insnijden en omvouwen. Een duimuitsparing op een klep of dekseltje is geen geldig bestand (G21) | de Lege basisdoos, schuifdeksel rechts: SH1 200,5 × 127, uitsparing 10 × 20 op x 190,5, y 53,5 (midden 63,5); straal 14: 14 × 28; straal 60: ten hoogste 55,5 | SF3, GP1, GP3, GP5, BK4 |
| V361 | Herstel (O-093-4). Een duimuitsparing gaat niet samen met een magneet (MG23: het magneetvlak ligt midden onder dezelfde rand) of een venster (OP7: de plaat met de boog is één stuk) in het schuifdeksel: het kader `duimSamen` met de remedie; de Greep slaat de duimuitsparing dan over | magneet op een schuifdeksel met duim: geweigerd; Greep met magneet: lipje → knop → lipje | MG23, VN1, SF3 |
| V362 | Herstel (O-093-18). SH1b, SH3a: het bijschrift onder een loep ("3:1") ligt niet op de eigen schaal van het beeld ("Schaal 1:n", rechtsonder in het kader). Een plaats van de loep waar het bijschrift de schaal raakt, telt als bedekt; staat de loep rechts naast de tekening, dan schuift hij omhoog tot boven de schaal. Zonder eigen schaal verandert niets (G22) | dekDeurWand 27a (het lint op KL1): de loep niet meer rechtsonder op "Schaal 1:5" | SH1b, SH3a, V359 |

### 27.27 Vrije vorm: één vorm, gat, venster, acrylspiegel, plateau met een bed en de maat van het voorwerp (vanaf 0.9.4)

**Voorstel 0.9.4** (bouwplan 0.9, ronde 0.9.3 "vrije vorm", versie 0.9.4; 6.3; keuzes K11, K12, K13 en K14 volgens het voorstel). Bron: F4b, F4c, F4d, F5, F6, O5, I6, I10, I14, MR8, M14, M16, M17 en de raakvlakken met 0.9.3 (`docs/status/0.9.4-overdracht.md`, hoofdstuk 3). De regels gelden voor de modulaire doos en de Magneetdoos (`herzien`); de oude kaarten veranderen niet tot ronde 0.9.6 (G22). De enige uitzondering is VV7: de referenties van de kaart "Inzet met eigen vorm" veranderen, met naam en reden. Een bestaande regel gaat voor (E2): waar het bouwplan iets anders zegt, staat het verschil in de regel en in 27.28 ("Verschil met …"). Een besluit met een V-nummer staat in 27.28 (W6; eerst voorlopig, akkoord bij STOP 1, 2 en 3). De test `tests/h27-094.test.ts` rekent elk voorbeeld na (MT50). Schetsen: `docs/0.9.4/schets/` (PNG in `docs/0.9.4/schets/png/`, gemaakt met `scripts/schets-094.py`).

- De voorbeelden rekenen met t = 2, p = 0,2, ts = 2,4, o = 15 en de voorbeelden van 27.13, 27.20 en 27.25: de **Doos met luikjes** (vak 1: klep KL1 75,5 × 85, scharnier achter; de beklede onderkant van de klep 66,7 boven de vloer), de **Naaidoos** (basis scharnier, deksel K3; vak 2: 118,6 × 149,6, Hr = 99,8) en de **Lege basisdoos** (200 × 130 × 70; netto 199,6 × 129,6, Hr = 69,8; de lange wand B is 204 × 72).
- Het voorwerp van de voorbeelden is het **flesje** van de voorwerpenlijst (afgeronde rechthoek 120 × 40 × 24, IZ5).
- **Twee woorden.** Het woord "spiegel" betekent in dit document al het binnenvel van een plaat (DT6, VN3, VN4, V55, V190: het papier 2 binnen de rand; in de code `spiegel`). De spiegel van K11 heet daarom **acrylspiegel** (SPI). Het woord "plateau" betekent al het bovenvlak van de gevouwen inzet (IZ3, IZ7). De nieuwe module heet `plateau` (zoals het bouwplan); in de tekst heet zij **plateau van grijsbord**, de codes van haar meldingen beginnen met `plateau` (niet met `inzet`). Zie V363.

**Eén vorm (VV).**

| # | Regel |
| --- | --- |
| VV1 | **Eén vorm** (F4b, F4c). Een vrij gat in een wand of een schot (VV5), een venster (VV6), een acrylspiegel (SPI1) en het gat van een plateau (BE2) hebben een **vorm**: de vormen van de uitsnede (K6 van 0.8.7: rechthoek, afgeronde rechthoek, cirkel, ovaal, veelhoek) of het SVG-pad (29.9). Een vorm heeft een midden (x, y), een omvattende rechthoek l × b en, waar nodig, een straal, punten en een draaiing (zoals een uitsnede, MD20). Eén type (`Vorm`) en één functie voor de omtrek (`omtrekVan`). Ook de halve maan en de duimuitsparing (GP3, V360) rekenen hun boog met die functie, met dezelfde punten als nu (19 boogpunten, om de 10°; G22). Voorbeeld: een cirkel van Ø 30 midden op de wand B van de Lege basisdoos: midden x = 102, y = 36; omvattende rechthoek 30 × 30, van 87 tot 117 en van 21 tot 51; de omtrek heeft 36 punten (VV2). |
| VV2 | **Boog** (F4b). Een boog van een vorm wordt een veelhoek in stappen van ten hoogste 10° en ten hoogste 3 mm per zijde. Een volle cirkel met straal r heeft dus n = de grootste van 36 en ⌈π ÷ asin(1,5 ÷ r)⌉ zijden; een ovaal rekent met de grootste halve as. Een vorm uit het SVG-pad houdt de punten van de parser (29.9; VV7). **Verschil met GP3 en de uitsnede (E2, G22):** de halve maan en de duimuitsparing houden hun stappen van 10° (19 punten, ook bij een straal boven 17,2, waar een zijde langer wordt dan 3), en de uitsnede van de inzet houdt 64 stukken per cirkel (IZ5); anders veranderen de referenties van de oude kaarten (V364). Voorbeeld: r = 10: 36 zijden van 1,74; r = 15: 36 zijden van 2,61; r = 20: 42 zijden van 2,99 (in stappen van 10° waren ze 3,49); r = 60: 126 zijden van 2,99. |
| VV3 | **Bekleden van een vrije opening** (F4b). Een eigen recept ("vrije opening insnijden"), niet de algemene vouwreeks (analyse 0.8.0: 211 panelen bij D7): één beeld insnijden en één beeld omvouwen, zoals het gat (OP6) en de boog (BK4). Het papier in de opening wordt van het midden uit ingesneden. **Flap:** de flap is t + o lang (OP6), ten hoogste de helft van de kleinste zijde van de omvattende rechthoek (V33) en ten hoogste t + de afstand tot de rand van de plaat − 1 (V44); het papier binnen de flappen wordt weggesneden. **Rechte rand:** één flap, zoals OP6. **Boog:** inkepingen, gelijk verdeeld langs de boog, ten hoogste 5 uit elkaar (n = ⌈lengte van de boog ÷ 5⌉), elk loodrecht op de rand, tot 1 van de rand van het karton. **Hoek:** een hoek van de vorm die kleiner is dan 180° (gezien vanuit de opening) krijgt één snede tot de hoek (zoals V46); een hoek groter dan 180° (het karton steekt in de opening) krijgt een inkeping op de bissectrice tot t van het hoekpunt (H19.4). Een rechthoek blijft het gat van OP6 (dezelfde lijnen, G22). **Verschil met BK4 (E2):** de halve maan en de duimuitsparing houden hun sneden om de 10° tot t van de boog (V365). Voorbeeld: het cirkelgat Ø 30 in de wand B (VV1): flap min(2 + 15; 15; 2 + 21 − 1) = 15: de hele cirkel is flap; de boog van 94,1 (36 zijden) krijgt ⌈94,1 ÷ 5⌉ = 19 inkepingen, 4,95 uit elkaar, elk 14 lang (van het midden tot 1 van de rand). |
| VV4 | **In 3D** (F4b, OP7). Een plaat met een vrij gat is één plaat (één `stuk`, geen naad). Door het gat kijk je heen; de beeldcontrole (BC2) telt het gat niet als dekking. Claude Code kiest de weg (een echte vorm met een gat, of stukken zonder naad zoals het plateau van de inzet, `stukken`) in stap C en schrijft de keuze met een test in het statusbestand. Het aantal vlakken per beeld blijft onder 3000 (TV1). Voorbeeld: de wand B 204 × 72 met het cirkelgat Ø 30: één plaat met 4 + 36 randvlakken. |
| VV5 | **Gat** (F4b). Een **vrij gat** is een gat (OP1) dat de gebruiker in een wand van een cel of in een schot zet (een kijkgat of een vingergat), met een vorm van VV1. De gebruiker kiest de vorm, de maat en het midden; de app kiest niets (OP2 geldt voor de lade en het deurtje). OP3 geldt voor de omvattende rechthoek: ten minste 8 tot de rand van de plaat, 10 tot een andere opening, ten minste 20 in elke richting; anders een weigering met reden en remedie. Er beweegt niets door een vrij gat: INV7 (OP9) geldt niet. Niet in een schot met een deurtje (27.25) en niet in de wand van een deurtje of een lade (de opening van DT2 en LC4 blijft een rechthoek): een weigering (V366). De stuklijst zegt "met gat (vorm) l × b"; een rechthoek houdt "met gat l × b" (OP4). Bekleden: VV3; aftekenen: OP5 met de plaatsmaten van de omvattende rechthoek en de vorm in de print 1:1 (zoals 29.9). Voorbeeld: de Lege basisdoos, cirkelgat Ø 30 midden in de wand B: 21 boven de onderrand en 87 van de zijrand (≥ 8); in de stuklijst "WG1 Wand met gat 204 × 72 met gat (cirkel) 30 × 30" (de code van een wand met een gat, OP4; V397). |
| VV6 | **Venster** (F4c). VN2 geldt met een vorm van VV1: ten minste 15 dek rondom de omvattende rechthoek; standaard blijft het venster een rechthoek (het dek − 20 rondom). x en y blijven de hoek van de omvattende rechthoek (MD25, V189). De folie blijft een rechthoek: de omvattende rechthoek + 2 × 10 (VN4). Het gat in het binnenvel (VN3: 1 groter per zijde) heeft de vorm van het venster, 1 groter rondom (V367). Bekleden: VV3. Voorbeeld: KL1 met een ovaal venster 35,5 × 45 op 20 van elke rand: flap min(17; 17,75; 2 + 20 − 1) = 17; de ovaal (48 zijden, VV2; omtrek 126,8) krijgt 26 inkepingen, 4,88 uit elkaar (8 van 16 tot de binnenrand; aan elke punt 9 tot de middensnede op de lange as, V395); folie 55,5 × 65; gat in het binnenvel een ovaal 37,5 × 47. |
| VV7 | **SVG-pad overal** (F5, wijziging 2). Het SVG-pad van 29.9 geldt ook voor een vrij gat, een venster, een acrylspiegel en het gat van een plateau (VV1). De parser `kern/svgpad.ts` verandert niet. **Verschil met het bouwplan (V368):** VV7 zegt dat het recept VV3 het voorlopige recept van 29.9 (de handleiding) vervangt voor een ingelezen vorm in een inzet. De inzet is vouwkarton en wordt niet bekleed (25.13); VV3 (insnijden en omvouwen van papier) geldt daar niet. Voorstel: in de inzet vervangt de **vorm van VV1** de omvattende rechthoek als richtlijn (29.9, HS23, BC37): het beeld "uitsnede snijden" toont de echte omtrek. Daarom veranderen de referenties van de kaart "Inzet met eigen vorm" (met naam en reden, stap F). Voorbeeld: een ingelezen vorm van 60 × 30 (29.9): het beeld toont de omtrek van de vorm (de punten van de parser), niet de rechthoek 60 × 30. |

**Acrylspiegel (SPI).**

| # | Regel |
| --- | --- |
| SPI1 | **Waar** (K11, F4d, I6). Een klep, een dekseltje en het deksel van de basisdoos (het deksel F van de basis bak met Deksel, MR15, en het deksel K3 van de basis scharnier en van de basis magneet) kunnen aan de binnenkant een acrylspiegel hebben (gekocht, een hulpmiddel, standaard 1 dik). De vorm is een vorm van VV1. Rondom blijft ten minste 15 plaat (zoals VN2); standaard de plaat − 20 rondom (zoals het venster). Eén acrylspiegel per plaat. Geweigerd, met reden en remedie: een acrylspiegel op een schuifdeksel (hij raakt bij het schuiven de lage wand van het schuifdeksel, 27.25), op een vaste bovenkant, een valse bodem of een tussenbodem; een acrylspiegel en een venster in één plaat; een knop op een dekseltje met een acrylspiegel (de knop zit midden met een pen door de plaat, GP4) (V369). Het scharnier, het lipje, de knop en een magneet liggen ten minste 5 van de acrylspiegel; de standaard wijkt aan die zijde zo ver als nodig (zoals VN5 en V188). Voorbeeld: KL1 75,5 × 85: acrylspiegel 35,5 × 45 × 1 (rechthoek, 20 van elke rand); een acrylspiegel van 47,5 × 57 (14 rondom): geweigerd (`spiegelRand`, ten minste 15). |
| SPI2 | **Lagen** (F4d). De acrylspiegel ligt op het kale karton van de binnenkant. Het binnenvel (de spiegel van DT6 en VN3, 2 binnen de rand) heeft een venster in de vorm van de acrylspiegel, 3 kleiner rondom, vooraf uitgesneden (zoals VN3); het binnenvel ligt dus 3 over de rand van de acrylspiegel. Volgorde (KP6, V320): bovenzijde bekleden → scharnier en lipje → (de klep in de cel → het lint van de klepstop) → acrylspiegel lijmen → binnenvel. Voorbeeld: KL1: binnenvel 71,5 × 81 met een venster van 29,5 × 39; de acrylspiegel 35,5 × 45 ligt er 3 onder. |
| SPI3 | **Dikte** (F4d). De acrylspiegel maakt de plaat in het midden dikker: zij hangt d (de dikte van de acrylspiegel) onder de beklede onderkant (het binnenvel ligt over haar rand; de p van het papier en de p van het karton vallen tegen elkaar weg). De rand van de plaat blijft t + 2p: zij rust op haar dragers zoals zonder acrylspiegel. **Verschil met het bouwplan (V370):** SPI3 zegt "KP8 en DK5 rekenen met die dikte". Volgens DK5 en 27.23 (eigen dikte) blijft de bovenkant van een dek op zijn plaats en groeit de dikte naar beneden (E2). Daarom: (a) de deksteun van een klep of dekseltje met een acrylspiegel blijft (DK5 rekent met de rand); de onderkant van de plaat voor DK8 (een module eronder, MS3) is de onderkant van de acrylspiegel; (b) een dek onder het deksel van de basisdoos met een acrylspiegel ligt d lager (zoals een knop, KP8: de acrylspiegel hangt d onder de bovenrand van de wand; een dek ligt 0,5 onder de rand, MS6). De klepstop (27.25, V316) en de vrije hoek (V311) veranderen niet: het lint ligt ten hoogste 8 van de zijrand en de acrylspiegel ten minste 15 (V371). In de stuklijst onder Hulpmiddelen: "Acrylspiegel (vorm) l × b × d". Voorbeeld: KL1 met een acrylspiegel van 1: deksteun 66,5 (blijft); het laagste punt van de klep dicht 66,7 − 1 = 65,7 boven de vloer. De Naaidoos, vak 2 met een dekseltje met een acrylspiegel van 1 en een losse bak eronder (DK8): de bak binnen 93,5 − 1 = 92,5 hoog. De Naaidoos met een acrylspiegel op K3: de deksteun van een dekseltje in vak 2: 99,8 − 0,5 − 2,4 − 0,2 − 1 = 95,7 → 95,5 (was 96,5). In de stuklijst: "Acrylspiegel (rechthoek) 35,5 × 45 × 1". |

**Plateau van grijsbord met een bed (BE).**

| # | Regel |
| --- | --- |
| BE1 | **Waar** (K13, F6, I14). Een nieuwe module `plateau` in een cel met een vloer (zoals IZ12): 1, 2 of 3 lagen grijsbord, op elkaar gelijmd, op steunen rondom (zoals de valse bodem, 27.25). Eén plateau per cel. Geweigerd, met reden en remedie: een cel met een andere module (een losse bak, een lade, een inzet), een cel met een eigen ruimte, een cel zonder vloer, een cel met een valse bodem of naast een losse wand (V372). Maten van de plaat: de netto maat van de cel − 2 × 1,0 − 2p, naar beneden op 0,5 (DK6, zoals de valse bodem); alle lagen even groot. Voorbeeld: de Naaidoos, vak 2 (118,6 × 149,6): het plateau 116 × 147; 3 lagen: 3 × 116 × 147. |
| BE2 | **Soorten** (F6). **Bed:** de onderste laag is vol; de lagen erboven hebben een gat in de vorm van het voorwerp (VV1). **Door:** alle lagen hebben het gat; het voorwerp zakt tot de vloer van de cel. Een bed heeft ten minste 2 lagen. Het gat ligt standaard midden in het plateau en houdt OP3 (8 tot de rand). Voorbeeld: de Naaidoos, vak 2, het flesje: bed met 3 lagen (2 lagen met een gat) of door met 3 lagen; het gat ligt 12,25 van de korte en 36,75 van de lange randen. |
| BE3 | **Maten** (F6, M14). Het gat (karton) = het voorwerp + 2 × speling + 2p, naar boven op 0,5 (het papier gaat in het gat, BE4; zoals DT3). De speling is standaard 1,0 (IZ5), vrij te geven (B15); bij glas zet de gebruiker 1,5 (er is geen veld voor glas). De diepte van het bed = het aantal lagen met een gat × t. Hoogte (IZ7: 3): bij **door** ligt de bovenkant van het voorwerp 3 onder de bovenkant van het plateau; bij **bed** ligt het plateau zo hoog dat het voorwerp 3 onder de bovenkant van de cel blijft, en ten hoogste 1,0 onder de bovenkant van de cel (MS3). Bovenkant plateau P = bij door de kleinste van (h + 3) en (Hc − 1,0); bij bed de kleinste van (Hc − 1,0) en (Hc − 3 − h + diepte). Steun = P − p − (n × t + 2p), naar beneden op 0,5; een steun lager dan 5 vervalt (het plateau ligt op de vloer). Een voorwerp hoger dan Hc − 3: weigering `plateauHoog` met de remedie "Maak de doos hoger". **Verschil met het bouwplan (V373):** BE3 noemt "speling 1,0, bij glas 1,5; IZ3" en "2 tot 3 onder"; de speling 1,0 is IZ5 (IZ3 is 0,5 per zijde voor de inzet), en de app kiest één getal: 3 (IZ7). Voorbeeld: de Naaidoos, vak 2 (Hc = 99,8), het flesje 120 × 40 × 24: gat 122,4 × 42,4 → 122,5 × 42,5 (afgerond, straal 5). Door, 3 lagen: P = min(27; 98,8) = 27; steun 27 − 0,2 − 6,4 = 20,4 → 20; P = 26,6; het flesje 2,6 onder de bovenkant. Bed, 3 lagen (diepte 4): P = min(98,8; 99,8 − 3 − 24 + 4 = 76,8) = 76,8; steun 76,8 − 6,6 = 70,2 → 70; P = 76,6; de bovenkant van het flesje op 76,6 − 4 + 24 = 96,6, 3,2 onder de bovenkant van de cel. |
| BE4 | **Bekleden** (F6, M16, M17). Het plateau is aan beide zijden bekleed (DK9). Het bovenste papier gaat in het gat (recept VV3): aandrukken met een vouwbeen, een X-snede van het midden uit (bij een rechthoek of een afgeronde rechthoek), inkepingen bij een boog. **Bed:** de flap is diepte + o lang, ten hoogste de helft van de kleinste zijde van het gat (V33); daarna een bedvel op de bodem van het bed: het gat − 2p − 2 × 1, naar beneden op 0,5. **Door:** het papier gaat om de rand van het gat naar onder: flap n × t + o, ten hoogste de helft van de kleinste zijde en ten hoogste n × t + de kleinste afstand van het gat tot de rand van de plaat − 1 (V44; aan de onderkant ligt de flap buiten het gat; V383); het onderste vel dekt de flappen (DK9). Voorbeeld: het flesje, bed: flap min(4 + 15; 21,25) = 19; bedvel 122,5 − 0,4 − 2 = 120,1 → 120 en 42,5 − 2,4 = 40,1 → 40: 120 × 40. Door: flap min(6 + 15; 21,25; 6 + 12,25 − 1) = 17,25. De hoeken van het gat (r = 5, scherper dan de flap) krijgen inkepingen van 4 tot het middelpunt van de boog en een middensnede naar de hoek van de binnenrand (V395). |
| BE5 | **Volgorde** (F6). Lagen op elkaar lijmen (de gaten op elkaar) → drogen onder gewicht → bovenzijde bekleden (VV3, BE4) → bedvel (bij bed) → onderzijde bekleden → steunen in de cel → plateau op de steunen. Voorbeeld: de Naaidoos, vak 2, bed: 3 lagen lijmen → drogen → bovenvel 158 × 189 (116 + 2 × (6 + 15) en 147 + 2 × 21) → bedvel 120 × 40 → onderzijde → steunen rondom van 70 hoog (2 × 118,5 × 70 en 2 × 144,5 × 70 zoals bij de valse bodem) → plateau erop. |

**De maat van het voorwerp (VM).**

| # | Regel |
| --- | --- |
| VM1 | **De cel neemt de maat van het voorwerp** (K14, MR8, I10). Een vak heeft een optioneel voorwerp uit de voorwerpenlijst (een kopie van de maten, zoals IZ5) en de keuze "maat van het voorwerp" (aan of uit). Aan: de netto maat van het vak (beide richtingen) = het voorwerp + 2 × speling (1,0) + de marge van de inhoud, naar boven op 0,5 (de cel moet het voorwerp houden). Marge: leeg 0; een inzet 2 × 0,5 (IZ3) + 2 × 6 (IZ8, de afstand tot de rillijn); een plateau 2p (het gat, BE3) + 2 × 8 (OP3) + 2p + 2 × 1,0 (BE1). Hoogte van de cel: ten minste het voorwerp + 3 (IZ7); met een plateau met bed + t + 2p (de onderste laag, op de vloer; BE3); met een plateau door staat het voorwerp op de vloer. Niet met de methode kruis (H12.6: de vakken van een rij liggen dan niet los van de andere rijen) en niet in een vak naast een losse wand: een melding (V374). Voorbeeld: het flesje 120 × 40 × 24: leeg vak 122 × 42; met een inzet 135 × 55; met een plateau 140,8 → 141 en 60,8 → 61. |
| VM2 | **Eigenaar** (F6, ME1, ME2). Het voorwerp is de eigenaar van de netto maat van zijn vak: het schrijft de vaste maat van het vak (`vastMm`, H12.3 punt 6) en van zijn rij (de grootste maat van de vakken met een voorwerp haaks op de rij). De vakindeling verdeelt de rest (V3). **Verschil met het bouwplan (V375):** VM2 zegt "Li en Wi volgen uit de vakken; Hi volgt uit het hoogste voorwerp". Volgens MA1 en ME1 zijn Li, Wi en Hi de invoer van de doos (de eigenaar van een wand); V5 zei "de doos volgt niet" (MR8 is nu gebouwd). Voorstel: de doos groeit en krimpt niet: Li, Wi en Hi = de grootste van de invoer en de maat die de vakken vragen (de vrije vakken ten minste 20, vmin, MA8 b), naar boven op 0,5. Een greep op een wand (ME1) onder die maat: geweigerd, met de remedie "Zet de maat van het voorwerp uit". Voorbeeld: de Lege basisdoos met een voorwerp van 220 × 60 × 80 in het enige vak: het vak 222 × 62; Li = 222 + 0,4 = 222,4 → 222,5; Wi blijft 130 (62 past); Hi: 80 + 3 + 0,2 = 83,2 → 83,5. |
| VM3 | **Melding** (F6). Twee vakken met een voorwerp in één rij die haaks op de rij een andere maat vragen: de rij neemt de grootste (VM2) en de app meldt het, met de rij en de remedie "Zet de voorwerpen in een andere rij" (`voorwerpRij`). Geen weigering (AR10). Voorbeeld: de Lege basisdoos met 2 vakken in rij 1, het flesje (42) en een pen 140 × 12 × 12 (14): de rij is 42; de melding noemt rij 1. |
| VM4 | **Losse bak** (F6). In een losse bak geldt hetzelfde: de ruimte van de bak groeit (MR16), daarna de bak, daarna de cel van de bak en de doos (een keten naar boven, MR4 omgekeerd): de cel = de bak (Li) + 2t + 2p + 2 × MS1, naar boven op 0,5 bij de doos. Voorbeeld: de Lege basisdoos met een losse bak met het voorwerp van 220 × 60 × 80: de bak Li = 222 + 0,4 = 222,4 → 222,5; de cel 222,5 + 4 + 0,4 + 2 = 228,9; de doos Li = 228,9 + 0,4 = 229,3 → 229,5. Hoogte: de bak Hi 83,5; de cel ten minste 83,5 + 2 + 0,2 + 1,0 = 86,7; de doos Hi = 86,9 → 87. |

**BC2b per beeld en de laatste wand (O5-1).**

| # | Regel |
| --- | --- |
| O5-1 | **BC2b per beeld** (O5, HS19). Een beeld dat BC2 of BC2b niet haalt, telt alleen als zijn **eigen** beeld van achter (KH4, het beeld dat direct erna komt, van dezelfde handeling) 60 % haalt; een ander beeld van achter in de stap telt niet meer. Een beeld dat BC2 haalt maar BC2b niet (de geest dekt af) en waar KH4a geen ander beeld toelaat, kiest de camera op de meting van BC2b (zoals V274 en V312). Alleen de kaarten met `herzien` (G22); de controle zelf geldt voor elk ontwerp van de matrix, en stap C telt wat zij meer vindt (V376). Daarna één poging aan V100 (HS19: de laatste wand van een strook met openingen in een eigen ronde, met de kijkrichting van de ronde ervoor). Lukt het niet binnen W10: gesloten, met de reden in HS19. Voorbeeld: O-093-12, "Steunen plaatsen" in een cel van 70 hoog, maat groot: 59 % in de camera van de groep als de geest afdekt; met de regel kiest het beeld een camera met ten minste 60 %. HS19: twee-openingen, stap 3: 8 beelden; met V100 9 (3e de laatste wand en de overlap, 3f de omslagen). |

**Raakvlakken met 0.9.3** (de overdracht, hoofdstuk 3; elk een besluit in 27.28): de acrylspiegel en de klepstop (V371), de acrylspiegel op het schuifdeksel (V369), de duimuitsparing en VV1 (VV1, V364), het deurtje in een schot en het vrije gat (V366), het plateau en de valse bodem of de losse wand (V372), de maat van het voorwerp en de losse wand (V374).

**Gegevensmodel 0.9.4 (G21).** Elk nieuw veld is optioneel; een bestand zonder deze velden opent zoals in 0.9.3. Een bestand met een veld dat de app niet kent, opent met een melding en zonder het veld (G21). Zie V377.

| Veld | Nu (0.9.3) | 0.9.4 | Regel |
| --- | --- | --- | --- |
| `Vorm` (nieuw type, `kern/bouwstenen/vorm.ts`) | de vorm zit alleen in `Uitsnede` | `{ vorm: UitsnedeVorm; x; y (het midden); l; b; straal?; punten?; draai?; naam?; bron?: "svg" }`; `Uitsnede` gebruikt hetzelfde deel (het bestand verandert niet); `omtrekVan(vorm, boog)` | VV1, VV2 |
| `Niveau.gaten` | – | nieuw, optioneel: `{ kant: Kant; schot?: true; vorm: Vorm }[]` (x en y vanaf links en vanaf onder op de plaat, OP5) | VV5 |
| `DekVenster` | `{ x, y, l, b, folie? }` (rechthoek) | + `vorm?`, `straal?`, `punten?`, `bron?` (ontbreekt = rechthoek; x en y blijven de hoek, V189) | VV6 |
| `Dek.acrylspiegel`, `Modulair.acrylspiegel` | – | nieuw, optioneel: `{ vorm?: Vorm; dikte?: number }` (dikte standaard 1; vorm ontbreekt = rechthoek, de plaat − 20 rondom). `Modulair.acrylspiegel` voor het deksel F of K3 | SPI1–SPI3 |
| `Module` | `LosseBak` · `Lade` · `Inzet` | + `Plateau { soort: "plateau"; type: "bed" \| "door"; lagen: 1 \| 2 \| 3; uitsnede?: Uitsnede (het gat, met een kopie van het voorwerp, IZ5); speling?: Parameter }` | BE1–BE3 |
| `Vak` | `{ aandeel; vastMm? }` | + `voorwerp?: Voorwerp` (kopie), `voorwerpMaat?: boolean` | VM1 |
| `Hulpmiddel` | `vorm?: "blok" \| "schijf"` | + `omtrek?: UitsnedeVorm` (de acrylspiegel) | SPI3 |
| `kern/bestand.ts` (zod) | het schema van 0.9.3 | + de velden hierboven | G21 |
| Meldingen en weigeringen | `kader-*`, `klepstopLus`, … | + meldingen `voorwerpRij` (VM3), `voorwerpLosseWand`, `voorwerpKruis` (VM1); weigeringen `gatRand`, `gatKlein` (VV5, OP3), `gatDeur` (VV5), `spiegelRand` (SPI1), `spiegelDek`, `spiegelVenster`, `spiegelKnop` (SPI1), `plateauCel`, `plateauHoog`, `plateauLagen` (BE1–BE3), `voorwerpMaat` (VM2), elk met reden en remedie (AR10) | 27.27 |

### 27.28 Besluiten 0.9.4

**Besluiten 0.9.4** (bouwplan 0.9, ronde 0.9.3, W6). Elk besluit is eerst voorlopig en staat ook in de tabel "Voorlopig" van `docs/status/0.9.4-vrije-vorm.md`, met de stap. Akkoord van de gebruiker: V363–V377 bij STOP 1 (19 december 2026, "ja"); V378–V427 (stap C tot en met F) bij STOP 2 (20 december 2026, "ja"); V428–V436 (stap G en H) bij STOP 3 (21 december 2026, "Ja"); V437 (stap I) is het herstel van O-094-16 zoals voorgesteld bij STOP 3. V438–V442 zijn het herstel na stap I (de open punten van 0.9.4, tabel A van `docs/status/0.9.5-overdracht.md`), akkoord bij STOP R (21 december 2026, "ja").

| # | Besluit 0.9.4 | Getal | Regel |
| --- | --- | --- | --- |
| V363 | Stap B; akkoord bij STOP 1. Twee namen die al bezet zijn: de spiegel van K11 heet **acrylspiegel** ("spiegel" is het binnenvel van DT6, VN3, VN4, V55, V190 en de code); het plateau van grijsbord houdt de module-id `plateau` (bouwplan), zijn meldingen beginnen met `plateau` (het plateau van de inzet heeft `inzetPlateau`). | – | SPI1, BE1 |
| V364 | Stap B; akkoord bij STOP 1. **Verschil met VV2 (E2, G22):** de halve maan en de duimuitsparing houden 19 punten in stappen van 10° (GP3), ook als een zijde langer is dan 3 (straal boven 17,2; V360 laat tot 55,5 toe); de uitsnede van de inzet houdt 64 stukken per cirkel. VV2 geldt voor het vrije gat, het venster, de acrylspiegel en het gat van een plateau. De omtrek komt uit één functie met de boogregel als keuze. | 10°; 3; 64 | VV1, VV2, GP3 |
| V365 | Stap B; akkoord bij STOP 1. **Verschil met VV3:** de halve maan en de duimuitsparing houden BK4 (sneden om de 10°, tot t van de boog); VV3 (om de 5, tot 1 van de rand) geldt voor een vrije opening. Een rechthoekig gat houdt OP6 (V46). De flap langs een boog en langs een schuine rand: ten hoogste de helft van de kleinste zijde van de omvattende rechthoek (de "halve opening" van V33). | 5; 1 | VV3, BK4, OP6 |
| V366 | Stap B; akkoord bij STOP 1; raakvlak deurtje in een schot). Een vrij gat niet in een schot met een deurtje en niet in de wand van een deurtje of een lade: weigering `gatDeur`. Het schot met de deur blijft in stukken (V345, G22); VV4 geldt voor een plaat met een vrij gat. De opening van DT2 en LC4 blijft een rechthoek. | – | VV5, V326, V345 |
| V367 | Stap B; akkoord bij STOP 1. VV6: het gat in het binnenvel (VN3) volgt de vorm van het venster, 1 groter rondom (een offset van de omtrek); de folie is de omvattende rechthoek + 2 × 10. | 1; 10 | VV6, VN3, VN4 |
| V368 | Stap B; akkoord bij STOP 1. **Verschil met VV7:** de inzet wordt niet bekleed (25.13), dus VV3 vervangt het recept van 29.9 niet; wel vervangt de vorm van VV1 de omvattende rechthoek als richtlijn in het beeld "uitsnede snijden" van een ingelezen vorm. De referenties van "Inzet met eigen vorm" veranderen daarom (naam en reden in stap F). | – | VV7, 29.9 |
| V369 | Stap B; akkoord bij STOP 1; raakvlak schuifdeksel). Geen acrylspiegel op een schuifdeksel (bij het schuiven raakt zij de lage wand: de lage wand volgt de onderkant van de sleuf, V323), op een vaste bovenkant, een valse bodem of een tussenbodem; niet samen met een venster in één plaat; geen knop op een dekseltje met een acrylspiegel. Elk een weigering met reden en remedie. | – | SPI1 |
| V370 | Stap B; akkoord bij STOP 1. **Verschil met SPI3 (E2: DK5 en 27.23):** de deksteun van een plaat met een acrylspiegel blijft (de plaat rust met haar rand); DK8 rekent met de onderkant van de acrylspiegel (d lager); een dek onder het deksel van de basisdoos met een acrylspiegel ligt d lager (zoals KP8). Zonder marge boven MS6 en MS3. De acrylspiegel telt niet in `Dek.dikte` (anders veranderen g, het linnen, de vrije hoek en de kartonvellen, V298, 27.23). | d = 1 | SPI3, DK5, DK8, KP8 |
| V371 | Stap B; akkoord bij STOP 1; raakvlak klepstop). **Verschil met het voorstel van de overdracht** ("de klepstop rekent met de dikte met spiegel"): de klepstop en de vrije hoek (V311 a) veranderen niet: de rand van de klep blijft t + 2p en het lint ligt ten hoogste 8 van de zijrand, de acrylspiegel ten minste 15. | 8; 15 | SPI3, V316, V311 |
| V372 | Stap B; akkoord bij STOP 1; raakvlak valse bodem en losse wand). Geen plateau in een cel met een valse bodem (onder of boven) of in een vak naast een losse wand: weigering `plateauCel`. | – | BE1, 27.25 |
| V373 | Stap B; akkoord bij STOP 1. **Verschil met BE3:** de speling is 1,0 (IZ5, niet IZ3) en vrij te geven; "bij glas 1,5" is een keuze van de gebruiker (geen veld); "2 tot 3 onder" wordt 3 (IZ7). Het gat in het karton is 2p groter (het papier gaat erin, zoals DT3), naar boven op 0,5. Een bed heeft ten minste 2 lagen. | 1,0; 3; 2p | BE2, BE3 |
| V374 | Stap B; akkoord bij STOP 1; raakvlak losse wand). "Maat van het voorwerp" niet in een vak naast een losse wand (`voorwerpLosseWand`) en niet met de methode kruis (`voorwerpKruis`): een melding; de keuze doet dan niets. | – | VM1, V327 |
| V375 | Stap B; akkoord bij STOP 1. **Verschil met VM2 (E2: MA1, ME1, V5):** Li, Wi en Hi blijven de invoer; de doos groeit tot de maat die de vakken vragen en krimpt niet (de grootste van beide). Een greep op een wand onder die maat: weigering `voorwerpMaat`. Het voorwerp schrijft `vastMm` van zijn vak en zijn rij (ME2 blijft: de vakmaat is de eigenaar, het voorwerp is haar bron). V5 vervalt: MR8 is gebouwd. | vmin 20 | VM2, ME1, ME2, V5 |
| V376 | Stap B; akkoord bij STOP 1. O5-1: BC2 en BC2b laten een beeld alleen vervangen door zijn eigen beeld van achter (het volgende beeld, `vanAchter`). De controle wordt strenger (G16 verbiedt alleen ruimer); wat zij meer vindt in de oude kaarten telt stap C en komt bij STOP 2 als `bekend` met een getal (de beelden van de oude kaarten veranderen niet, G22). | 60 % | O5-1, BC2b, HS19 |
| V377 | Stap B; akkoord bij STOP 1. Het gegevensmodel 0.9.4: de velden van de tabel in 27.27, alle optioneel (G21). | – | 27.27 |
| V378 | Stap C; akkoord bij STOP 2. De regels van 27.27 gelden voor de modulaire doos, ook voor de basis magneet (K3). De losse kaart Magneetdoos (template) krijgt in 0.9.4 geen acrylspiegel en geen vrij gat: zij is een oude kaart (G22); het omzetten is ronde 0.9.6. | – | SPI1, VV5 |
| V379 | Stap C; akkoord bij STOP 2. Drie weigeringen naast de tabel van 27.27: `celPlateau` (een losse bak, lade of inzet in een cel met een plateau), `plateauGat` (het gat van een plateau houdt OP3 niet: ten minste 8 tot de rand) en `gatVorm` (een vrij gat in een plaat met een eigen vorm, zoals een schuine wand). Eén acrylspiegel per plaat volgt uit het gegevensmodel (één veld). | 8 | BE1, BE2, VV5 |
| V380 | Stap C; akkoord bij STOP 2. De oorsprong van x en y. `Plateau.uitsnede` blijft een `Uitsnede` (soort "open"): x en y zijn het midden, vanaf de hoek linksvoor van het plateau (zoals de inzet, 29.9); standaard het midden van het plateau. `Niveau.gaten`: x en y zijn het midden van de vorm, vanaf links en vanaf onder op de plaat, gezien van buiten (OP5); een schot gezien van voor (een schot over de breedte) of van links (een schot over de lengte). `Dek.acrylspiegel` en `Modulair.acrylspiegel`: x en y zijn het midden, vanaf dezelfde hoek als het venster (V189). | – | VV1, VV5, SPI1, BE2 |
| V381 | Stap C; akkoord bij STOP 2. SPI3 (b): de acrylspiegel van het deksel van de basisdoos werkt als een knop (KP8): alles wat de knop lager zet (een dek, een schot, een module onder het deksel), zet de acrylspiegel d lager; met een knop en een acrylspiegel samen telt de som. Een klep onder zo'n deksel ligt dus d lager en haar vrije hoek (V311) volgt daaruit; V371 gaat over een klep met een eigen acrylspiegel. | d | SPI3, KP8, V371 |
| V382 | Stap C; akkoord bij STOP 2. BE3: de bodem van het bed ligt op P − diepte; de flap en het bedvel (samen minder dan 0,5) tellen niet mee: zij vallen binnen de 3 van IZ7. | 0,5 | BE3, BE4 |
| V383 | Stap C; akkoord bij STOP 2. BE4, door: de flap gaat om de rand van het gat naar de onderkant en ligt daar buiten het gat; V44 geldt dus: ten hoogste n × t + de kleinste afstand van het gat tot de rand − 1. Eén flap rondom (de kleinste). Het voorbeeld van stap B (21) was te lang: 17,25. | 17,25 | BE4, V44 |
| V384 | Stap C; akkoord bij STOP 2. Een wissel van de basis: een basis zonder deksel verliest `Modulair.acrylspiegel` (met een melding, zoals de klepstop); scharnier en magneet (beide K3) houden haar. | – | SPI1 |
| V385 | Stap C; akkoord bij STOP 2. SPI2 bij het deksel F en K3: het venster van 3 kleiner komt in het binnenvel van F (de bodem van het omgekeerde deksel) en in het gedeelde binnenvel van K3 (BB9), op de plaats van de acrylspiegel. | 3 | SPI2 |
| V386 | Stap C; akkoord bij STOP 2. VV4, de keuze: een plaat met een vrij gat is in 3D één plaat uit bolle stukken zonder naad rond de veelhoek van het gat (zoals het plateau van de inzet, `plateauStukken`); BC3 en de doorsnede blijven werken met bolle lichamen. De stukken hebben één naam en één regel in de stuklijst. | – | VV4 |
| V387 | Stap C; akkoord bij STOP 2. Het plateau staat alleen in een cel van de doos (niet in een losse bak: `plateauCel`) en heeft geen eigen dikte: het neemt t van de doos (27.23 later). | – | BE1 |
| V388 | Stap C; akkoord bij STOP 2. VM, de hoogte: alleen een vak in het bovenste niveau (direct onder het deksel of open) laat Hi groeien. In een lager niveau groeit de hoogte niet; past het voorwerp daar niet, dan een melding `voorwerpNiveau` met de remedie "Zet het voorwerp in het bovenste niveau". | – | VM1, VM2 |
| V389 | Stap C; akkoord bij STOP 2. VM2: `vastMm` van het vak wordt bij het bouwen afgeleid uit het voorwerp; het bestand bewaart alleen `voorwerp` en `voorwerpMaat`. "Gelijk" wist alleen een eigen `vastMm`; met het vak gaat ook zijn voorwerp weg. | – | VM2, V375 |
| V390 | Stap C; akkoord bij STOP 2. O5-1: het eigen beeld van achter is het volgende beeld van de stap met `vanAchter`, met dezelfde soort en groep. BC2 blijft ook de beelden van achter beoordelen (G16). De strengere regel draait als een eigen code (BC2c, "BC2b per beeld") naast BC2 en BC2b: de matrixhashes van de oude ontwerpen (`fouten`, `telling`) blijven gelijk (G22), en wat BC2c in de oude ontwerpen vindt, komt met een getal in een eigen lijst `BEKEND_094` (de nullijnen worden niet herschreven). O-093-12 krijgt een unittest, geen nieuw matrixontwerp. | 60 % | O5-1, V376 |
| V391 | Stap C; akkoord bij STOP 2. De nieuwe weigeringen zijn kadercodes (MR22: een volgorde die een kader breekt, wordt geweigerd; uit een bestand een melding `kader-…`), behalve `celPlateau` (alleen een weigering van het gereedschap, zoals `celInzet`; ook voor "Vakken" op een cel met een plateau) en `voorwerpMaat` (alleen de weigering van de greep op een wand: als kader zou elk gereedschap dat de doos laat groeien weigeren). | – | V379, VM2 |
| V392 | Stap C; akkoord bij STOP 2. VV2 voor een deel van een boog (de hoek van een afgeronde rechthoek of veelhoek): n = de grootste van ⌈hoek ÷ 10°⌉ en ⌈hoek ÷ (2 · asin(1,5 ÷ r))⌉; bij r ten hoogste 1,5 alleen de grens van 10°. De omtrek loopt tegen de klok in: een rechthoek vanaf linksonder, een afgeronde rechthoek vanaf het midden van de onderrand, een cirkel of ovaal vanaf hoek 0; een staande vorm wordt liggend gerekend en een kwart teruggedraaid (zoals de uitsnede). Een vorm uit het SVG-pad heeft geen straal (de bediening geeft hem er geen), zodat hij de punten van de parser houdt. | 10°; 1,5 | VV2 |
| V393 | Stap C; akkoord bij STOP 2. De verschuiving van een omtrek (V367 +1, SPI2 −3, de binnenrand van VV3): elk punt op de bissectrice; een punt aan de buitenkant van een hoek kleiner dan 60° wordt twee punten, elk 2 × de verschuiving van het hoekpunt. Een verschuiving naar binnen die de vorm niet toelaat (de omtrek snijdt zichzelf of verdwijnt), is een weigering van de plaat (`spiegelRand` bij SPI2); bij VV3 is er dan geen binnenrand. | 60°; 2 | V367, SPI2, VV3 |
| V394 | Stap C; akkoord bij STOP 2. VV3 bij een vorm uit punten (SVG of veelhoek): een punt ligt op een boog als de cirkel door het punt en zijn buren ten hoogste 0,5 van de zijden afwijkt (de grootste tolerantie van 29.9) en de rand er ten hoogste 45° draait; anders is het een hoek. Een cirkel of ovaal is helemaal boog. Een gesloten boog begint bij hoek 0 en meet langs de veelhoek (94,13 ÷ 19 = 4,95); een open boog krijgt ⌈L ÷ 5⌉ − 1 inkepingen erbinnen en één op elke aansluiting op een rechte rand. "Loodrecht op de rand" gaat voor "van het midden uit". V33 rekent met l × b van de vorm vóór de draai, V44 met de echte omtrek tegen de plaat. | 0,5; 45° | VV3 |
| V395 | Stap C; akkoord bij STOP 2. VV3: blijft er binnen de flappen geen papier over (de flap is de helft van de kleinste zijde), dan verbindt een middensnede de binnenste einden van de inkepingen en sneden, langs de omtrek (bij een rechthoek de middenas). Een inkeping loopt van de binnenrand tot 1 van de rand van het karton; raakt zij de binnenrand niet (een boog scherper dan de flap), dan loopt zij tot de middensnede. | 1 | VV3 |
| V396 | Stap C; akkoord bij STOP 2. VV7 veranderde 28 matrix-ids met dezelfde oorzaak als de kaart "Inzet met eigen vorm" (V368): `modulair-inzetEigen@standaard`, `@klein`, `@groot`, `modulair-vb-inzetEigen@standaard` en 24 × `modulair-svg-*`; bij 27 verandert alleen het beeldmodel; bij `modulair-svg-009@standaard` valt de bekende BC39 weg (4 in beeld 10b, V294). De referentie `modulair-inzetEigen` is opnieuw geschreven. | 28 | VV7, V368, V294 |
| V397 | Stap C; akkoord bij STOP 2. Het vrije gat (VV5): een wand met een gat heet WG# (de code van OP4, de nummering loopt door), een schot met een gat SO#; in de stuklijst "met gat (vorm) l × b" (een SVG-vorm heet "veelhoek"). Weigeringen naast V379: `gatPlaats` (alleen in een buitenwand van een cel of in een doorlopend schot, niet in een losse wand), `gatGeen` (een gat dat niet bestaat) en `gatSluiting` (geen vrij gat in de voorwand van de basis magneet: die wand wordt stukken en geen stuk draagt de hele sluiting). OP3 rekent een cirkel, ovaal of (afgeronde) rechthoek met een draai van een veelvoud van 90° met l × b, anders met de omvattende rechthoek van de omtrek; minder dan 3 punten of geen oppervlak is `gatKlein`. Een gat met een weigering wordt niet gebouwd (de melding blijft, MR22). In een schot meten x en y vanaf het begin van het schot (V380). | – | VV5, V379, V380 |
| V398 | Stap C; akkoord bij STOP 2. Een vrij gat ligt binnen het deel van de plaat dat bij de cel hoort (de breedte van het vak en de hoogte van het niveau), ten minste 8 van de aansluiting van een schot, drager of richel en ten minste 10 van een magneetinkeping of lus (OP3); anders `gatRand`. | 8; 10 | VV5, OP3 |
| V399 | Stap C; akkoord bij STOP 2. Het venster met een vorm en de acrylspiegel: (a) VN2 en VN5 gelden voor de rechthoek l × b én voor de omvattende rechthoek van de omtrek; een omtrek met minder dan 3 punten of zonder oppervlak is `vensterRand`; (b) een ovaal "37,5 × 47" is de veelhoek van VV2, ± 0,05; (c) het blok van de acrylspiegel loopt van de beklede onderkant tot d lager (materiaal zoals de folie, buiten de kartoncontroles); (d) de dikte in de bediening 1 tot 4 in stappen van 0,5 (zoals de dikten); (e) `spiegelRand` dekt: minder dan 15 rondom, minder dan 5 tot scharnier, lipje, knop of magneet, en een vorm die het venster van −3 niet toelaat; (f) klep ↔ dekseltje laat de acrylspiegel vallen (zoals het venster); (g) het binnenvel van F: x vanaf links, y vanaf de achterrand; van K3 (BB9): x vanaf de scharnierrand; (h) een acrylspiegel die niet gebouwd wordt, zet niets lager (DK8). | 0,05; 1–4 | VV6, SPI1–SPI3 |
| V400 | Stap C; akkoord bij STOP 2. V381 aangevuld: een schot, een losse bak of inzet zonder dek en de geleider of sleuf van een schuifdeksel zakken niet mee onder de acrylspiegel van F of K3 (de knop van KP8 zet ze ook niet lager). Komt zo'n deel boven de onderkant van de acrylspiegel (gemeten met haar omvattende rechthoek), dan de melding `acrylspiegel-ruimte` en de weigering `spiegelRuimte`. Met d = 1 past het in de voorbeeldkaarten (het schot ligt 1 onder de rand). | d | V381, SPI3 |
| V401 | Stap C; akkoord bij STOP 2. V384 anders: `Modulair.acrylspiegel` blijft bij "deksel uit" en bij "basis → bak" in het bestand staan (zoals de klepstop van de basis), wordt dan niet gebouwd en geeft de melding `acrylspiegel-basis`; met het deksel terug komt zij terug. Uitzetten kan altijd. | – | SPI1, V384 |
| V402 | Stap C; akkoord bij STOP 2. Het plateau: de vlakken `.boven`, `.bedvel` en `.onderzijde` (fase 6, na boven en bedvel, BE5); de steunen `steunen.plateau.<cel>` na de gewone steunen (de oude codes blijven); het plateau ligt los (recht omlaag in de cel); de bediening begint met een bed van 3 lagen; `Plateau.speling` gaat voor de speling van de uitsnede (anders 1,0); de onderzijde bij door heeft een gat 1 groter rondom (V367); het bedvel heeft de vorm van het gat (verschoven met p + 1), in de stuklijst de omvattende rechthoek naar beneden op 0,5 (het flesje: 120 × 40); plateaus met een andere steun of bovenkant zijn een andere soort; een uitsnede zonder oppervlak is geen gat (alle lagen vol). Geen plateau in een cel met een deurtje (`celDeur`; de aanslag botst met de steunen) en geen deurtje in een cel met een plateau (`celPlateau`). | – | BE1–BE5 |
| V403 | Stap C; akkoord bij STOP 2. BE3, `plateauHoog` bij een bed: met de echte bovenkant P (ook als de steun vervalt): geweigerd als P − diepte + h hoger is dan Hc − 3. | 3 | BE3 |
| V404 | Stap C; akkoord bij STOP 2. De maat van het voorwerp: (a) heeft een rij geen vrij vak, dan neemt het laatste vak met een vraag de rest (ten minste zijn vraag); (b) het niveau van het voorwerp is het hoogste niveau met een inzet of plateau, anders het bovenste; ook een vak onder een dekseltje of klep laat Hi groeien (V388); (c) de vraag telt de rand van de cel mee (steunen, deksteunen, geleiders, richels); (d) het voorwerp is de bron van de maat: een eigen `vastMm` van dat vak of die rij wordt overschreven (ME2); (e) het voorwerp ligt met l langs de doorlopende schotten en wordt niet gedraaid; (f) VM4 bij een schuifbak: langs de schuifas 2 × (bak + 2t + 2p); bij een eigen ruimte de netto vraag van de ruimte en haar hoogte; een lade kent geen voorwerp; (g) `voorwerpKruis` en `voorwerpLosseWand` gelden ook voor het buitenste vak van een losse bak of eigen ruimte met een voorwerp. | – | VM1–VM4 |
| V405 | Stap C; akkoord bij STOP 2. VM2: een vrij vak met inhoud vraagt meer dan vmin: met een losse bak of eigen ruimte de keten van VM4 (de som van de binnenvakken van ten minste vmin, de schotten, 2t + 2p + 2 × MS1); met een deurtje of lade ten minste zijn huidige maat. | vmin | VM2, V375 |
| V406 | Stap C; akkoord bij STOP 2. BC2c (V390): BC2c meldt alleen wat de strengere regel méér vindt dan BC2 en BC2b, één melding per beeld. De 38 bevindingen in de oude ontwerpen liggen alle in een bekleedstap; zij staan per beeld in `BEKEND_094` en mogen alleen dalen. BC2c zit niet in de beeldproef van de Studio tot STOP 2. De camera van O5-1 is een keuze per recept (`kiesZicht`, zoals V312; nu beeld b van "steunen plaatsen"), geen algemene regel: een algemene regel verandert 1144 van de 1476 matrixhashes (G22). | 38; 1144 | O5-1, V390 |
| V407 | Stap C; akkoord bij STOP 2. V100 (HS19) blijft dicht: zie de stand 0.9.4 in HS19. | – | O5-1, HS19 |
| V408 | Stap C; akkoord bij STOP 2. V405 aangevuld: een vrij vak met een deurtje of lade vraagt ten minste de kleinste maat waarbij het deurtje of de lade geen kader breekt (langs de rij en haaks erop, op 0,5), niet zijn huidige maat; zo kan de greep op een wand (V375) altijd terug naar een goede maat. Ook een vrij vak met een klep of ander dek, een inzet, een plateau of een vrij gat vraagt ten minste de kleinste maat volgens zijn kaders (bijv. een klep 30). Elk ander vrij vak houdt ten minste vmin. Krijgt een vrij vak met inhoud naar aandeel minder dan zijn ondergrens, dan krijgt het die als afgeleide maat (V389) en verdelen de andere vrije vakken de rest; in een losse bak of eigen ruimte bij de maat die de bak of ruimte vraagt. | vmin | VM2, V405 |
| V409 | Stap C; akkoord bij STOP 2. V404 (g) aangevuld: doet de keuze in een losse bak of eigen ruimte niets (kruis of losse wand buiten), dan vallen ook de afgeleide maten binnen weg; de meldingen van binnen blijven. | – | VM4, V404 |
| V410 | Stap C; akkoord bij STOP 2. `plateauHoog` ook als de bovenkant P hoger komt dan Hc − 1,0 (BE3), ook zonder voorwerp (bijv. een lage cel waar de steun vervalt). | 1,0 | BE3, V403 |
| V411 | Stap C; akkoord bij STOP 2. V398 aangevuld: een drager is ook een deksteun, de scharniersteun van een klep, een geleider van een losse wand, de magneetsteun en het magneetvlak van een klep of dekseltje (V151) en de aanslag van een deurtje (DT5); een steun telt als hij aan de zijde van het gat tegen de plaat staat of er met zijn kop tegen staat, van zijn voet tot zijn beklede bovenkant. De onderkant van een tussenbodem of vast dek telt als aansluiting (8). De 8 en de 10 worden gemeten zoals de 10 tussen twee openingen. De magneetinkeping is in de doos de ladevanger (MG22, het midden op 0,5 vanaf het begin van de plaat, V176), ook van een lade in een eigen ruimte als haar achtergrens een plaat van de doos is; de magneten en de lus van de basis magneet vallen onder `gatSluiting`. Een gat in een doorlopend schot mag ook als er aan de andere kant geen cel tegenover ligt; x meet vanaf het begin van het schot, van welke kant de cel ook ligt. | 8; 10 | V397, V398, V380 |
| V412 | Stap C; akkoord bij STOP 2. V395 aangevuld: (a) ook met een binnenrand krijgt een inkeping of snede die de binnenrand niet raakt een middensnede, van haar binnenste eind naar de dichtstbijzijnde hoek van de binnenrand; (b) een inkeping is loodrecht op de boog (tussen de normalen van de einden van de zijde; op een aansluiting de normaal van de rechte rand) en raakt de binnenrand als de middensnede niet verder dan de pijl van de zijden ligt; haar lengte is dan f − 1 plus ten hoogste die pijl (KL1: 16); (c) ook een snede naar een hoek (V46) stopt op de middensnede; (d) een boog met r ten hoogste 1 krijgt geen inkeping maar wel een middensnede van zijn middelpunt naar de hoek van de binnenrand; (e) einden die minder dan 0,01 uit elkaar liggen vallen samen; een middensnede korter dan 0,01 vervalt. | 0,01 | VV3, V395, V46 |
| V413 | Stap C; akkoord bij STOP 2. (a) V411 aangevuld: ook de steunen rondom een plateau (BE5, zoals bij de valse bodem) zijn dragers voor een vrij gat in de wand of het schot erachter: van de vloer van de cel tot hun beklede bovenkant. (b) V410 aangevuld: de reden en de melding van `plateauHoog` noemen beide grenzen: het voorwerp blijft ten minste 3 onder de bovenkant van de cel, het plateau ten minste 1,0. | 8 | BE5, V411 |
| V414 | Stap D; akkoord bij STOP 2. De bediening van een vrij gat zet bij een klik op een zijde een beginvoorstel: een cirkel Ø 20, midden in het deel van de cel op die plaat (langs de plaat het midden van het vak, in de hoogte het midden van het niveau), in het schot aan die zijde als er een is. Daarna zet de gebruiker vorm, maat en midden; de kaders toetsen het (het voorstel kan grijs zijn met de reden). Zonder voorwerp is de schakelaar "Maat van het voorwerp" grijs (`voorwerpGeen`). | Ø 20 | VM1, V398 |
| V415 | Stap E; akkoord bij STOP 2. Het recept VV3 in de handleiding (een vrij gat in een wand of schot, een venster met een vorm): (a) na het buitenvel het papier in het gat vanuit het midden insnijden (de sneden en inkepingen van de uitslag, de flap gemeten vanaf het laagste punt van de omtrek); (b) omvouwen: per zijde van de omtrek een deel tegen de rand (t) en de rest op de binnenkant; de flap per zijde reikt ten hoogste tot het midden van het gat (V395); ten hoogste vier vouwsymbolen (onder, rechts, boven, links; het vouwsymbool van 25.13). Het werkstuk staat zoals in het laatste beeld van de stap (niet in zijn rustende stand). | – | VV3, VV5, VV6 |
| V416 | Stap E; akkoord bij STOP 2. De acrylspiegel in de handleiding: een eigen stap (soort greep, kop "… acrylspiegel"), direct vóór het eerste binnenvel van het onderdeel (de onderzijde van een klep of dekseltje; bij het deksel F of K3 vóór het binnenvel van de kast). Twee beelden: lijm op het karton binnen de omtrek van de acrylspiegel, dan de acrylspiegel erop ("l × b"). Bij "nodig" de acrylspiegel met l × b × d. In de beelden blauwgrijs (#dfe8ef) met witte glansstrepen onder −35°; de legenda heeft er een staal voor (met acht stalen een kleiner vak, 24 × 25,5). | #dfe8ef | SPI2, SPI3 |
| V417 | Stap E; akkoord bij STOP 2. Het plateau in de handleiding (BE4, BE5): (a) in plaats van het skelet de stap "lagen lijmen": per laag vanaf de tweede de lijm op de bovenkant van de laag eronder (buiten het gat) en de laag erop, randen en gaten gelijk; dan aandrukken en drogen onder gewicht (de korte droogtijd, 10 min). Een plateau van één laag heeft die stap niet (snijden en bekleden in één, zoals een dek, DK9). (b) Het bovenvel: het plateau ligt met de bovenkant boven; na het omslaan het papier in het gat vanuit het midden insnijden (de flap van BE4) en bij een bed de flappen langs de wand van het bed en op de bodem drukken (90°), bij door om de rand naar de onderkant vouwen (180°). (c) "Plateau plaatsen": recht van boven in het vak, de zin noemt de lagen ("PV1 + PG1"). (d) De steunen rondom staan bij de andere steunen van de doos (eerder in de handleiding dan BE5 ze noemt); het plateau komt na zijn steunen. (e) Voor de beeldcontroles zijn de gelijmde lagen één plaat: één doelplaat (BC19), één bord van n × t (BC41) en één doos in de vouwreeks. | 10 min | BE4, BE5 |
| V418 | Stap E; akkoord bij STOP 2. BC3x in een bekleedstap van een wand met een vrij gat (21 mm²: het vel ligt over de bolle stukken rond de omtrek, VV4) blijft bekend, zoals elke BC3x in een bekleedstap (`BEKEND_IN_BEKLEEDSTAP`); geen nieuwe code. | 21 mm² | VV4, BC3x |
| V419 | Stap F; akkoord bij STOP 2. Een schot met een vrij gat ligt bij schotten bekleden (SC4, V340) plat als één plaat; de bolle stukken (prisma's, VV4) draaien mee: de as en de punten van elk prisma volgen dezelfde verwisseling van de assen als de doos (de draairichting van de veelhoek blijft). Eerder lag elk stuk in zijn oude assen: het vel lag voor 36 % op zijn doel en het papier stak door het karton (BC19, BC3). | – | SC4, V340, VV4 |
| V420 | Stap F; akkoord bij STOP 2. Het insnijden en omvouwen in het gat van een schot met een vrij gat (VV3) begint vanaf het laatste beeld van de stap met de stukken van dat schot, zoals bij een schot met een gat (SG, V340). Eerder begon het bij het laatste beeld (het andere schot, SK): de stukken stonden in de stand van het recept en het andere schot ontbrak (BC10). | – | VV3, V340 |
| V421 | Stap F; akkoord bij STOP 2. De flappen van het schotpapier (SC6 c) horen aan de einden van het hele schot: een schot met een vrij gat telt als één doos (de omhullende van zijn stukken). Eerder kreeg elk stuk vier flappen (38 stukken: 152 panelen in één vel, BC18). | – | SC6, VV4 |
| V422 | Stap F; de grens van de snelheid in het bouwplan, G22; akkoord bij STOP 2. Sneller rekenen met dezelfde uitkomst: (a) de naden van een plaat met stukken (H30, OP7) vergelijken alleen vlakken met een gemeenschappelijke hoek (gesorteerd op x), en onthouden de naden per groep blokken (de beelden van een stap delen hun blokken); (b) "papier buiten karton" slaat een lichaam over dat buiten de doos om de proefpunten van een paneel ligt. De 38 referenties en de 1476 oude hashes blijven gelijk. Een ovaal venster in een klep (81 stukken) kostte 2,8 s, nu 1,1 s; een rond gat in een schot 1,2 s, nu 0,4 s. | – | OP7 |
| V423 | Stap F; MT55; akkoord bij STOP 2. De nieuwe kaart in de groep Modulair: **Doos met grijpgat, bed en acrylspiegel** (`vrijeVorm`): de bak met deksel, 200 × 130 × 60, drie vakken in de lengte; het deksel met een acrylspiegel (SPI1, standaard); een rond grijpgat van 20 in het schot tussen vak 1 en vak 2 (VV5); in vak 3 een plateau met een bed van twee lagen voor een doosje van 36 × 24 × 15 (BE1–BE3). Een ovaal venster en een ovaal bed staan niet op de kaart: met het venster, en met het ovale bed (mediaan 1667 ms in de meting van stap F), kwam de kaart boven 1500 ms (de grens van een nieuw voorbeeld in het bouwplan); de vrije vorm van de kaart is het ronde grijpgat (O-094-11). 200 × 130 × 60: met 220 × 120 × 60 gaf "deksel binnen bekleden" in de maat klein BC2 (56 %, ook zonder acrylspiegel), met 200 × 120 × 60 BC2c (55 %; zonder acrylspiegel niet): O-094-9. | 200 × 130 × 60 | MT55, VV5, BE1, SPI1 |
| V424 | Stap F; MT53; akkoord bij STOP 2. De matrixgroep "vrije vorm": de assen maat × basis × gat × dek × acrylspiegel van de basis × plateau × voorwerp, paarsgewijs (35 ontwerpen, `modulair-vv-…`). Vakken 2 × 2; het gat in vak 0.0 (voorstel van V414, de eerste zijde die het kader aanneemt: voor, links, achter, rechts; ovaal 30 × 20, afgerond 32 × 20 met straal 5 en 30°); de klep in vak 1.0, het plateau in vak 1.1 en de maat van het voorwerp in vak 0.1, steeds met een ovaal doosje van 36 × 24 × 15 (een flesje van 120 past niet in het plateau). Een weigering van de kaders (zoals in de app) blijft een weigering; het ontwerp gaat zonder die stap verder. | 35 | MT53 |
| V425 | Stap F; akkoord bij STOP 2. Een schot met een vrij gat dat niet in het midden zit en in het laatste beeld plat ligt: past de vaste draaiing van het recept (180°) de stukken niet op de stukken van het recept (het gat komt gespiegeld), dan zoekt de handleiding de stand die past, zoals bij een staand schot (V340); zonder de beelden "omdraaien" en "terugdraaien". Gevonden met de kaart V423 in de maat groot (BC41: het papier in het gat lag naast het gat). | – | V340, VV3 |
| V426 | Stap F; akkoord bij STOP 2. De zichtbaarheid van een vlak (AZ1, PZ3; `zichtbaarheid` en `zichtPerZijvlak` in `kern/zicht.ts`) rekent de diepte uit punt 0 en het eerste paar punten daarna dat in beeld niet met punt 0 op één lijn ligt. Een bol stuk (VV4) kan beginnen met drie punten op één rand; met de eerste drie kreeg het hele vlak de diepte van punt 0 en lag het in een schuine kijkhoek vóór zijn buren. Gevonden met de kaart V423 (PZ3: de onderkant van een laag van het bed "zichtbaar" van onder). Liggen de eerste drie punten niet op één lijn, dan is de uitkomst dezelfde als eerst. | – | AZ1, PZ3, VV4 |
| V427 | Stap F; de grens van de snelheid in het bouwplan; akkoord bij STOP 2. INV5 (de vrije baan): per stap van 1 mm wordt elk bewegend blok één keer verschoven en zijn doos één keer berekend, de dozen van de rest één keer voor de hele baan; dezelfde paren in dezelfde volgorde, dezelfde uitkomst. Met de bolle stukken van de vrije vorm duurde INV5 voor de 35 ontwerpen van V424 4,0 s, nu 1,0 s. | – | INV5 |
| V428 | Stap G; akkoord bij STOP 3. Steunen plaatsen (MR23, beeld b) binnen in de bak: haalt het beeld na de geesten en het afsnijden geen 60 % als de geest afdekt (BC2b), dan wordt het deel dat het zicht het meest verbetert laag afgesneden (MR20), tot 60 % of tot er niets meer te winnen is (ten hoogste vier delen). Elk deel telt, ook een deel dat alleen minder dan 15 % bedekt (KH5): in een smal vak bedekken drie schotten de achterwand elk voor minder dan 15 %, samen voor bijna de helft. Het papier op een afgesneden deel gaat mee (V94). Een beeld dat 60 % haalt, verandert niet; alleen de herziene templates. Gevonden met de kaart V423 met een door-plateau (O-094-10: de steun van een door is laag, 13 mm; 58 %). | – | MR20, MR23, KH5 |
| V429 | Stap G; akkoord bij STOP 3. Het vel op een plateau-laag (BE4, BE5): de rechte stukken rond een rechthoekige uitsnede van een laag hebben een prisma in hun vorm (de laag ligt omgekeerd). Hun vlaknummers worden, zoals bij de bolle stukken (V386), die van de doos met dezelfde richting. Daarvoor lag het onderste vel van een door met een rechthoekige uitsnede op de zijkant van de laag (BC19: 2 %). Alleen de stukken van een plateau. Gevonden met de kaart V423 met een door-plateau (O-094-10). | – | BE4, BE5, V386 |
| V430 | Stap G; akkoord bij STOP 3. KH4, KH5: haalt een beeld in geen camera 60 % en ook geen beeld van achter (BC2 zou rood zijn), dan volgt eerst het papier van de stap dat al op een wand ligt die een geest is, die wand (O7; ook bij een wand met een vorm, zoals in een omgekeerde deksel). Daarna wordt het deel dat het doel het meest bedekt een geest, één voor één, ook onder 15 % (ten hoogste vier). Haalt het beeld zo 60 %, dan komt er geen beeld van achter; anders blijft het beeld zoals het was. Een beeld dat 60 % haalt of een goed beeld van achter heeft, verandert niet: de matrix (alle ontwerpen groen) blijft gelijk. Alleen de herziene templates (G1): de oude kaarten houden hun beelden (de referentie d2 heeft zo'n beeld). Gevonden met de kaart V423 in andere maten (O-094-9): "deksel binnen bekleden" in een lage deksel (het hoekje achter het papier van de voorwand, 50 %; de rand van de acrylspiegel over het binnenvel, SPI2, 56 %). | – | KH4, KH5, O7, SPI2 |
| V431 | Stap G; akkoord bij STOP 3. Blinde lezer G-1: Het vel op de onderkant van een plateau met een bed (BE5): eerst "Draai het plateau om", dan het vel, dan "Draai het plateau terug", zoals bij een door (de lezer las het vel onder de plaat, met een pijl omhoog, als "optillen"). | – | BE5, HM6c |
| V432 | Stap G; akkoord bij STOP 3. Blinde lezer G-2: Een vrij gat met een vorm (VV1, VV5; geen rechthoek): het uitgesneden stuk boven zijn plaats heeft die vorm, niet de omvattende rechthoek, en de zin noemt de vorm: "een rond gat van Ø 20 mm" (cirkel) of "een gat in de vorm van een ovaal van 30 × 20 mm"; de maten links en onder tot de rechthoek om het gat (OP5). De lezer sneed een vierkant. Een gat zonder vorm of met een rechthoek blijft zoals het was (G22). | – | VV1, VV5, OP5, OP8 |
| V433 | Stap G; akkoord bij STOP 3. Blinde lezer G-5: Het papier in een vrije opening zonder inkepingen (een rechthoek): "Snijd het papier in het gat van hoek naar hoek; flappen … mm" in plaats van "vanuit het midden in: 0 inkepingen". | – | VV3, OP8 |
| V434 | Stap G; akkoord bij STOP 3. Blinde lezer G-4: "Leg vel … op …" (W10): ligt het midden van het vel boven een gat (de bovenlaag van een plateau met een uitsnede), dan is de plaat in de zin de plaat waar de omtrek van het vel op ligt (PG1), niet de laag onder het gat (PV1). Het bedvel (BE4) ligt op de bodem van het bed: de onderste laag (PV1), ook bij drie lagen (daar noemde de zin PG1). Alleen de lagen van een plateau; ligt het midden op een plaat, dan verandert niets (G22). | – | W10, BE4 |
| V435 | Stap G; akkoord bij STOP 3. Blinde lezer G-3: Het bedvel (BE4) heeft een eigen omtrek en geen omslag: geen beeld "Knip de hoeken af". | – | BE4 |
| V436 | Stap H; akkoord bij STOP 3. Paginacontrole: op de aftekentekening (OP5) heeft een vrij gat met een vorm en zonder eigen omtrek (het venster van een klep) de omtrek van die vorm (VV2), niet de omvattende rechthoek; een rond gat (cirkel, l = b) heeft de maat "Ø 29" in plaats van "29 × 29". Ligt de naam van de plaat in een vrij gat, dan staat hij midden tussen de bovenrand van de plaat en het gat (daar ligt geen maat), als daar 8 mm is; anders blijft hij waar hij was. Een gat zonder vorm en een uitsparing blijven zoals ze waren (G22). | – | OP5, VV1, VV2 |
| V437 | Stap I; voorgesteld bij STOP 3 (O-094-16), akkoord. Het beeld "uitsnede snijden" van een ingelezen vorm in de inzet (VV7, V368): x, y en b vormen één ketting (SH3b), zoals bij een rechthoek. De hoek is het punt (linkse punt, voorste punt) van de omtrek: x van de linker rillijn tot de hoek, y van de voorste rillijn tot de hoek, b van de hoek tot de hoogte van het achterste punt; l blijft zoals in V368 (van het linkse punt tot een peillijn uit het rechtse punt; langs de achterkant gaf BC39 meer bevindingen in de matrix). Korte peillijnen uit het voorste, het achterste en het rechtse punt (BC37). Zo staat x in dezelfde loep als y en b. Met V368 liep x van de rillijn tot het linkse punt en viel x, korter dan 8 mm op papier, buiten de loep: de maat stond in de zin, niet in het beeld. Het voorstel bij STOP 3 (x langs de voorste rillijn) maakte de ketting te lang voor de loep bij 2:1 en is daarom zo uitgevoerd. Alleen een ingelezen vorm (bron "svg") in een inzet. | "Inzet met eigen vorm" 5b (print 1:1): 35,5, 42 en 44 in de loep 2:1, de tekst van de PDF gelijk aan 0.9.2 | VV7, SH3b, BC37 |
| V438 | Herstel (O-094-13, met PH-094-5); akkoord bij STOP R (21 december 2026, "ja"). Blinde lezer G-1 (beeld 047): het vel op de onderkant van een door-plateau en van een klep met een venster met een vorm (VV6) ligt na "Draai het plateau om" bovenop de plaat, met de pijl omlaag, en zijn gat boven het gat van de plaat. Na het omdraaien zit het prisma van een bol stuk (V386) in de vorm van het blok; de vlaknummers van zo'n stuk betekenen op de samengevoegde plaat niets: de plaat volgt dan altijd de normalen (zoals V429). Het midden van een gat in het vel ligt boven het gat van de plaat, niet op karton (VN3 keek alleen 0,5 buiten het gat, en het gat van het vel is 1 groter rondom, V367: het gat lag dan gespiegeld). Een holle vorm geeft geen midden. Alleen bolle stukken van 0.9.4; een rechthoekig venster en een bed (V431) veranderen niet (G22). PH-094-5 is een ander punt en klopt: de grijze baan in 12b is het kale karton van PV1 tussen de omslag van het bovenvel. | vv-afgerond-door 18c en 15b: P18 op PG1 en P14 op KL1, bovenop | BE4, BE5, V386, V429, V431, VN3 |
| V439 | Herstel (O-094-15); akkoord bij STOP R (21 december 2026, "ja"). Het bedvel (BE4) ligt in het gat: het midden van het vel op het midden van het gat, de lengte langs de lengte van de plaat. Het lag in het midden van PV1 en soms dwars: bij drie lagen 23,75 naast het gat (vv-022), in de kaart vrijeVorm dwars (36 over een gat van 26,5). De hoogte was al goed (de bodem van het bed); geen richtlijnen nodig. Alleen het bedvel van een plateau, niet in een omgedraaide, gekantelde of gedraaide stand (G22). | vv-schot-acryl 11b: het ovale bedvel 36 × 24 in het ovale gat | BE4, V434 |
| V440 | Herstel (PH-094-2); akkoord bij STOP R (21 december 2026, "ja"). "Leg vel … op PV1" (W10, V434): is de plaat uit de zin een laag van een plateau en is zij in het beeld helemaal een geest (BE5, KH5), dan draagt het vel haar code: het rollabel "plaat PV1", of de code alleen als dat niet past (HS25). Ook het vel op de onderkant van een door (PG1). Een plaat die te zien is, houdt haar eigen code; het vel verandert dan niet (G22). | vv-schot-acryl 11b: "plaat PV1" bij P11 | W10, V434, HS25, BR1a |
| V441 | Herstel (PH-094-3); akkoord bij STOP R (21 december 2026, "ja"). Bij het omdraaien van een plateau (V431, BE4) staat de hoek "180°" buiten de boog: boven het hoogste punt van de boog, of opzij of hoger (tot 6 mm) als daar iets ligt, vrij van randen, labels, maten en de boog zelf. Zij telt als tekst voor BC39 en de codes ontwijken haar. De andere draaipijlen (klep, deksel, dek met venster, inzet, legenda) blijven zoals zij zijn (G22; algemeen: PH-9). | vv-afgerond-door 18a en 18d: "180°" naast PG1, niet erop | V431, BC39, PH-9 |
| V442 | Herstel (PH-094-1); akkoord bij STOP R (21 december 2026, "ja"; de regelvraag: zoals V204). De getoonde maten van een vrij gat met een vorm (VV5, BE2, VV6) gaan op 0,5 (H1.1, aan het eind), zoals een uitsnede (V204): de plaatsmaten (links, onder) naar beneden, de maat (l × b) naar boven. Op het snijvel, in de stuklijst en in de zin dezelfde getallen. De vorm, de omtrek en de lijnen blijven exact (print 1:1). In het beeld van de handleiding staat het getoonde getal naast de maat; de maat zelf blijft exact, zodat de loep (SH3b) en de plaats van de labels niet veranderen. Een gat zonder vorm en een uitsparing houden hun exacte maten (G22). | PG1 van vv-afgerond-door: 38,81 / 22,26 / 38,44 × 26,48 → 38,5 / 22 / 38,5 × 26,5 | H1.1, V204, OP5, VV2 |

### 27.29 Lades: lade in een losse bak, ruimte in een lade, frontplaat en lades boven elkaar (vanaf 0.9.5)

**Voorstel 0.9.5** (bouwplan 0.9, ronde 0.9.4 "lades", versie 0.9.5; 6.4). Bron: F2 (de lade in een losse bak, de ruimte in een lade, de frontplaat), F3 en BL1 (lades boven elkaar; I15), H11.5, de lade in een cel (27.15) en de raakvlakken met 0.9.4 (`docs/status/0.9.5-overdracht.md`, hoofdstuk 3). De regels gelden voor de modulaire doos en de Magneetdoos (`herzien`). Elke nieuwe regel geldt alleen als het ontwerp de nieuwe keuze gebruikt: de oude kaarten veranderen niet (G22). Een bestaande regel gaat voor (E2): waar het bouwplan iets anders zegt, staat het verschil in de regel en in 27.30 ("Verschil met …"). Een besluit met een V-nummer staat in 27.30 (W6; eerst voorlopig, akkoord bij STOP 1, 2 en 3). De test `tests/h27-095.test.ts` rekent elk voorbeeld na (MT50). Schetsen: `docs/0.9.5/schets/` (PNG in `docs/0.9.5/schets/png/`, gemaakt met `scripts/schets-095.py`).

- De voorbeelden rekenen met t = 2, p = 0,2, ts = t + 2p = 2,4, sl = 1 en de voorbeelden van 27.13 en 27.15: de **Sieradendoos** (scharnier, 260 × 160 × 110; netto 259,6 × 159,6, Hr = 109,8; niveau 1 van 42 met een lade voor: lade 253 × 37,5 × 160, LB1 249 × 156, LV1 253 × 37,5, LZ1 156 × 37,5), de **Naaidoos** (scharnier, 240 × 150 × 100; vak 1: niveau 1 van 48 en op niveau 2 een losse bak met lussen: cel 118,6 × 149,6 × 52,1; bak binnen 112 × 143 × 48,5, karton 116 × 147 × 50,5; de ruimte van de bak netto 111,6 × 142,6, Hr = 48,3; MR4, MR16), de **Lege basisdoos** (200 × 130 × 70; de wand B 204 × 72) en de **Ladekast** (O5, de standaard: Bi 160, D 125, n 3, Hk 42; H11.6).
- **Twee namen.** De letter K15 betekent in dit document linnen op rol (H16.5); in het bouwplan is K15 de keuze "lade in een losse bak". In dit document heet die keuze LN1. De code LF is in H11.5 de frontplaat **in de opening** (O5, D2; tf = t, zij kost diepte). De frontplaat van een lade in een cel (FP1) ligt **óp de wand** over de opening en kost geen diepte. In de tekst heet zij **frontplaat**; in de stuklijst LF met een nummer (LF1, LF2, …), zoals de andere delen van een lade in een cel (LB1, LV1, LZ1). De plank tussen lades boven elkaar (LK1) heet **ladeplank**, code LG (vrij). Zie V443.

**Lade in een losse bak (LN).**

| # | Regel |
| --- | --- |
| LN1 | **Waar** (F2). Een lade kan in een cel van de ruimte van een losse bak staan (MR16), als die bak in een cel van de doos staat en geen schuifbak is (MR19). De cel raakt een wand van de bak (MR26 met de netto maat van de bak). De opening ligt in die wand van de bak (MB of MC); de doos krijgt geen opening. Voor de lade is de bak de gastheer: LC3 en LC4 rekenen met de ruimte van de bak (netto Li − 2p × Wi − 2p, Hr = Hi − p), met de dikte van de bak (zijn eigen dikte, 27.23) en met sl van het ontwerp. LC1 (c) verandert: geweigerd, met reden en remedie, blijft een lade (1) in een schuifbak (`ladeInSchuifbak`), (2) in een bak in een bak (`ladeBakDiep`) en (3) in een cel met een losse wand of naast een losse wand (`ladeLosseWand`; de losse wand van 27.25 schuift in een gleuf van de bak). LC1 (d) en MR28 (de rand van het deksel) gelden niet: de bak is al uit de doos als de lade opent (LN2). Het deurtje, het schuifdeksel en het deurtje in een schot blijven geweigerd in een losse bak (`deurInBak`); hun regels in 27.17 en 27.25 zeggen nu zelf "niet in een losse bak" (V444). Voorbeeld: de Naaidoos, de bak van vak 1 met 2 niveaus (afgeleid: 48,3 ÷ 2 = 24,15 → 24) en een lade rechts op niveau 1 van de bak (cel "0.0.1/0.0.0"): tussenbodem op steunen tegen de korte wanden B (LC2; de drager staat langs de schuifrichting): steun 24 − 0,2 − 2,4 = 21,4 → 21; het ladevak 142,6 − 2 × 2,4 = 137,8 breed en 21,2 hoog; diepte D = 111,6 + 0,2 + 2 + 0,2 = 114; lade 137,8 + 0,4 − 1,8 = 136,4 → 136 lang, 21,2 + 0,4 − 1,8 = 19,8 → 19,5 hoog, 114 − 0,2 − 1 − 0,6 = 112,2 → 112 diep; bodem 132 × 108, voor en achter 136 × 19,5, zijden 108 × 19,5. De wand C van de bak (143 × 50,5) is een volle opening: strook boven 50,5 − (2 + 0,2 + 21,2) = 27,1 → 27; opening 143 × 23,5. Een lade in de bak van de Schrijfdoos (een schuifbak): geweigerd. |
| LN2 | **Beweging** (F2, MR29). De lade opent pas als de bak uit de doos is. De bak met een lade krijgt een beweging omhoog: van zijn plaats tot 12 boven de rand van zijn gastheer (zoals "Uit elkaar", MU9). De lade heeft volgorde 2: zij schuift pas als de bak boven is. INV5 controleert die volgorde: eerst de baan van de bak (met zijn inhoud, de lade dicht) tegen de doos, dan de baan van de lade tegen de bak en de rest, met de bak boven. Een bak zonder lade krijgt geen beweging (G22: de oude kaarten veranderen niet). In 3D (`standBij`) en in de bediening heeft een doos met een lade in een bak drie fasen: deksel of kast, bak, lade; een doos zonder blijft bij twee fasen. "Uit elkaar" neemt de lade met de bak mee. De handleiding bouwt de lade vóór de bak in de doos gaat (MR24: de bak is helemaal klaar, ook zijn lade) (V445). Voorbeeld: de Naaidoos (LN1): de bak staat op 47,7 boven de beklede bodem, het karton van zijn bodem op 47,7 + p = 47,9; de rand van de doos ligt op 99,8; de bak gaat 99,8 − 47,9 + 12 = 63,9 omhoog (de formule van "Uit elkaar", vanaf het karton; V458); daarna schuift de lade 112 naar rechts. |
| LN3 | **Kaders** (F2, GP1). LC6 geldt in de bak (ten minste 15 hoog en 30 breed). Een bak met een lade heeft lussen of een duimuitsparing (GP1: hij moet eruit); de greep "geen" wordt geweigerd (`ladeBakGreep`, remedie "Kies lussen of een duimuitsparing"). Geweigerd, met reden en remedie: een lade in een korte wand van de bak (daar zitten de lussen of de duim, MR20, GP3; `ladeGreepwand`, remedie "Zet de lade in een lange wand"); een tussenbodem of dichte bovenkant boven de lade die hoger ligt dan de greep toelaat: de bovenkant van het beklede dek ligt ten minste 15 onder de rand van de bak bij lussen (de lus is 15 op de wand gelijmd) en ten minste de straal van de duim bij een duimuitsparing (`ladeBakDek`, remedie "Zet een niveau boven de lade"); een knop op een lade in een bak (hij steekt in de speling van 1,1, MS1; `ladeBakKnop`); een lade in een bak onder een vast dek van de doos (de bak kan er niet uit, DK7; `ladeBakOnderDek`) (V446). Voorbeeld: de Naaidoos (LN1): de lade 136 × 19,5 houdt LC6; het dek ligt van 21,2 tot 23,6 boven de vloer van de bak, 48,3 − 23,6 = 24,7 onder de rand (≥ 15): toegestaan. Met één niveau in de bak (een dichte bovenkant: deksteun 48,3 − 0,5 − 2,4 − 0,2 = 45,2 → 45): het dek ligt van 45,2 tot 47,6, 0,7 onder de rand: geweigerd (`ladeBakDek`). Een lade voor in de bak (de korte wand B met de lussen): geweigerd (`ladeGreepwand`). |

**Ruimte in een lade (LR).**

| # | Regel |
| --- | --- |
| LR1 | **Ruimte** (F2). Een lade in een cel kan een eigen ruimte hebben (zoals de losse bak, MR16): vakken in rijen, niveaus op steunen of richels, schotten en losse bakjes. De ruimte van de lade: netto = de lade binnen (karton) − 2p (LD4), Hr = H − t − p (de lade op haar bodem; zo blijft de schothoogte van LD4 gelijk). Ten hoogste 2 niveaus per vak. In de ruimte van een lade mag alleen: een vak, een niveau op steunen of richels, een schot en een losse bak (een **bakje**: geen schuifbak, geen bak in een bakje, geen lussen; de greep is een duimuitsparing of geen, standaard een duimuitsparing). Geweigerd, met reden en remedie (`ladeRuimte`): een lade, een deurtje, een klep of dekseltje, een vast dek, een inzet, een plateau van grijsbord en een bed (27.27), een losse wand (27.25), een vrij gat in een wand of schot van de ruimte (27.27, V366). De schotten in een lade heten LL en LS (zoals nu in een lade met vakken). De ruimte volgt de lade: wordt de lade lager door de opening (OP3), dan wordt Hr dat ook (V447). Voorbeeld: de lade van de Sieradendoos (253 × 37,5 × 160): de ruimte netto 249 − 0,4 = 248,6 × 156 − 0,4 = 155,6, Hr = 37,5 − 2 − 0,2 = 35,3. (a) Twee vakken in één rij: (248,6 − 2,4) ÷ 2 = 123,1 × 155,6; een schot LS1 155,5 × 34 (LD4: 35,5 − 0,2 − 1 = 34,3 → 34); in elk vak een bakje: binnen 123,1 − 2 − 0,4 − 4 = 116,7 → 116,5 × 155,6 − 6,4 = 149,2 → 149 × 35,3 − 1 − 0,2 − 2 = 32,1 → 32 (MR4, MR5); speling 1,1. (b) Twee niveaus: zie LR2. |
| LR2 | **Kaders** (F2, MA8, MR18). Een bakje in een lade is binnen ten minste 15 hoog (MA8 c) en elk niveau in een lade houdt MR18 (ten minste 15 + t + p + 1,0 = 18,2). Past dat niet, dan geeft de lade één melding `ladeInhoud` (niet één per bakje), met de remedie "Maak de lade hoger: maak het niveau van de lade in de doos hoger". LC6 blijft gelden; een lade zonder ruimte krijgt geen nieuwe melding (V448). Eén bakje (één niveau) past vanaf een lade van 15 + 1,0 + 0,2 + t + t + p = 20,4 hoog, dus H ≥ 20,5; twee niveaus met een afgeleide hoogte vanaf H = 40,5 (het niveau 1 van de lade dan ⌊38,3 ÷ 2⌋ = 19, steun 18,5, vloer 18,7 ≥ 18,2). Voorbeeld: de lade van de Sieradendoos met twee afgeleide niveaus: ⌊35,3 ÷ 2⌋ = 17; steun 17 − 0,2 = 16,8 → 16,5; vloer 16,7; niveau 1 is 16,7 hoog (< 18,2): de melding `ladeInhoud`. Met het niveau van de doos op 50 (vast): steun 50 − 0,2 − 2,4 = 47,4 → 47; het ladevak 47,2; de lade 47,2 + 0,4 − 1,8 = 45,8 → 45,5 hoog (253 en 160 blijven); Hr = 43,3; niveau 1 van de lade ⌊21,65⌋ = 21, steun 20,5, vloer 20,7; niveau 2 is 43,3 − 20,7 = 22,6 hoog; een bakje op niveau 2: binnen 248,6 − 6,4 = 242,2 → 242 × 149 × 22,6 − 3,2 = 19,4 → 19; geen melding. |
| LR3 | **Segment** (F2, LC5, LD1). De lade blijft een segment (LC5). Een lade met een ruimte heeft geen vakindeling van LC5: de ruimte heeft haar eigen vakken (een ruimte en een vakindeling samen: geweigerd, `ladeVakindeling`). Het paneel Vakken en het gereedschap Vakken werken op de ruimte van de lade zoals op die van een bak. Het pad van een cel in de lade: het pad van de cel van de lade, "/", het pad in de ruimte (MA7). Bouwen: de lade (H11.5) → de dragers en de schotten van de ruimte → de bakjes in hun vak (MR24). Voorbeeld: de Sieradendoos, de lade in cel "0.0.0" met twee vakken: de cellen "0.0.0/0.0.0" en "0.0.0/0.1.0"; de lade houdt LB1 249 × 156, LV1 253 × 37,5 en LZ1 156 × 37,5 (zoals zonder ruimte). |

**Frontplaat (FP).**

| # | Regel |
| --- | --- |
| FP1 | **Waar en dikte** (F2, H11.5, N14). Een lade in een cel kan een frontplaat hebben: een plaat grijsbord die op het front van de lade gelijmd wordt en vóór de wand ligt (niet in de opening, zoals de LF van O5). Standaard 3 dik; de gebruiker kan een eigen dikte kiezen (de eigen dikte van 27.23, 1 tot en met 4 in stappen van 0,5). De frontplaat kost geen diepte: de lade houdt haar maten (tf = 0, LC3); de frontplaat steekt d + 2p voor de wand uit (d = de dikte van de frontplaat). In de stuklijst LF1, LF2, … met de dikte, op een eigen reeks vellen "Grijsbord 3 mm" (27.23). Greep: een lusje gaat door een gleuf in de frontplaat en in het front (LT4); een knop staat midden op de frontplaat en de pen gaat door de frontplaat en het front (GP4). Geweigerd, met reden en remedie: een halve maan met een frontplaat (`frontplaatMaan`: de boog van de plaat en die van het front liggen d + spleet uit elkaar; remedie "Kies een lusje of een knop"); een frontplaat op een lade in een losse bak (`frontplaatBak`: zij steekt d + 2p = 3,4 in de speling van 1,1); een frontplaat aan de voorkant van de Magneetdoos (`frontplaatVoorklep`: zij raakt de voorklep K4, zoals een knop, MG19) (V449). Voorbeeld: de Sieradendoos, lade voor met een frontplaat van 3: de lade blijft 253 × 37,5 × 160 (met de LF van H11.5, tf = t, zou zij 162 − 0,2 − 1 − 2 − 0,6 = 158,2 → 158 diep zijn); de frontplaat steekt 3,4 voor de wand; LF1 264 × 44 × 3 (FP2). |
| FP2 | **Maat en plaats** (F2). De frontplaat = de opening + 2 × 3 (rondom 3 over de opening). Zij blijft binnen de buitenmaat van die kant van de doos (de wandplaat, ook als die opening is) en ten minste 0,5 boven de onderkant van de doos (de doos staat op haar bodem, niet op de frontplaat). Tussen twee frontplaten, en tussen een frontplaat en een andere opening of klep in dezelfde wand, ligt ten minste 2; past dat niet, dan wijkt elke frontplaat aan die kant de helft (naar binnen op 0,5). Met de rand van het deksel (MR28) geldt de bovenkant van de frontplaat: ten hoogste (Hi + t) − (hd − t) − 1. Twee gedeeltelijke openingen liggen ten minste 10 uit elkaar (OP3): hun frontplaten dus ten minste 4; de 2 geldt vooral voor lades boven elkaar (LK1) (V450). Voorbeeld: de Lege basisdoos met 3 vakken, niveau 1 van 30, lades voor in vak 2 en vak 3 (OP3): openingen 59 × 29,5 (x 71,5 tot 130,5) en 55 × 29,5 (x 141 tot 196), van y 0 tot 29,5; frontplaten van y 0,5 tot 32,5: LF1 65 × 32 (x 68,5 tot 133,5) en LF2 61 × 32 (x 138 tot 199); ertussen 4,5, rechts 5 tot de rand. De Sieradendoos: opening 264 × 41,5 (de hele wand); de frontplaat 264 × 44 (x 0 tot 264, y 0,5 tot 44,5). |
| FP3 | **Bekleden en recept** (F2, K1, BK2). De frontplaat wordt apart bekleed: omslag 12 rondom, hoeken van 45° (BK2, zoals de LF van H11.5); vel = de plaat + 2 × 12, de hoek k = 2 × (12 − d). Het front van de lade krijgt geen opleg (het ligt achter de frontplaat). Recept "frontplaat passen": de lade in de opening; de frontplaat tegen de wand houden; "Controleer de maat van de frontplaat tegen de opening: rondom 3 over de opening."; lijm op het front van de lade; de frontplaat erop drukken met de lade dicht; drogen onder gewicht (V451). Voorbeeld: LF1 65 × 32 × 3 van de Lege basisdoos: vel 89 × 56, k = 18; de Sieradendoos: LF1 264 × 44 × 3, vel 288 × 68. |

**Lades boven elkaar (LK).**

| # | Regel |
| --- | --- |
| LK1 | **Lades boven elkaar aan dezelfde kant** (F3, BL1, I15). In één vak mogen 2 of 3 lades boven elkaar aan dezelfde kant staan, op opeenvolgende niveaus, elk met een volle opening (het vak beslaat de hele wand). HS3 vervalt voor die lades; een deurtje of klep naast of boven een volle opening blijft geweigerd (`openingVol`, V118), en twee volle openingen boven elkaar met iets anders ertussen blijven `openingBoven`. De wand heeft één opening over alle lades: geen wandstrook tussen de lades. Tussen twee lades ligt een **ladeplank** (LG) zonder drager: van wand tot wand en tot de buitenkant van de wand die opening is (zoals de legplank van de Ladekast, O5); zij wordt geplaatst met een mal (GV3). Haar voorrand is bekleed en ligt in het zicht tussen de ladefronten (één vel om de plank: boven, onder en voor, zoals het vlak "legplank" van O5). Is de bovenste lade ook het bovenste niveau van de cel, dan ligt er een **bovenplaat** (ook LG) gelijk met de rand, in plaats van een dichte bovenkant op deksteunen (DK5). Maten: de ladeplank is de netto maat van het vak dwars (van wand tot wand; de koppen zijn niet bekleed) × de diepte van het ladevak − p (LC3), naar beneden op 0,5; de mal = (de netto maat dwars − 2) × het ladevak, naar beneden op 0,5; het ladevak = de hoogte van het niveau − (t + 2p), naar beneden op 0,5 (zoals DK3); de vloer van de lade erboven = de vloer + het ladevak + t + 2p; onder de bovenplaat Hr + p − (t + 2p). De zijwanden en de bodem blijven Wi lang (zoals de romp, H11.4 en LC4) (V452). Voorbeeld: een basisdoos van binnen 160 × 123 × 132 (Hr = 131,8), één vak, 3 lades voor, niveaus 44, 44 en de rest: het ladevak 44 − 2,4 = 41,6 → 41,5; vloer 2 = 43,9, vloer 3 = 87,8; het ladevak onder de bovenplaat 131,8 + 0,2 − 2,4 − 87,8 = 41,8; lades 158 × 40 × 123 (3×); ladeplanken en bovenplaat 159,5 × (125 − 0,2 = 124,8 → 124,5), 3×; mal 157,5 × 41,5; de wand voor is helemaal opening (strook boven 134 − (2,2 + 87,8 + 41,8) = 2,2 < 8, HS4). **Stand 0.9.6:** het aantal is vrij, 2 of meer (27.31; besluit van de gebruiker bij STOP 1). |
| LK2 | **Gelijkheid** (F3, MT11). Een modulaire doos met één vak en n lades boven elkaar aan de voorkant heeft dezelfde lades als de Ladekast (O5) met hetzelfde ladevak: dezelfde LB, LV en LZ (in de modulaire doos met een nummer: LB1, LV1, LZ1), hetzelfde aantal en dezelfde buitenmaat. Een test bewijst het, zoals LC9. **Verschil met het bouwplan (V453):** LK2 zegt "dezelfde delen als de Ladekast". De romp van de Ladekast (zijwanden Z over de volle diepte, platen P tussen de zijwanden, gelijmd vóór het bekleden) is niet het skelet van de modulaire doos (A, B, C, eerst bekleed; LK1 lijmt de ladeplank tussen de beklede wanden). De platen P zijn dus 0,5 groter dan de ladeplanken, de zijwanden Z t langer dan C. De gelijkheid van de hele romp hoort bij ronde 0.9.6 (omzetten en herzien). Voorbeeld: de Ladekast (Bi 160, D 125, n 3, Hk 42): LB 154 × 119 (3×), LV 158 × 40 (6×), LZ 119 × 40 (6×), buitenmaat 164 × 127 × 134. De doos van LK1: LB1 154 × 119 (3×), LV1 158 × 40 (6×), LZ1 119 × 40 (6×), buitenmaat 164 × 127 × 134; de ladeplanken 159,5 × 124,5 (P: 160 × 125). |
| LK3 | **Verwijzing** (FB4). De verwijzing `// BL1: later, zoals de Ladekast (bouwplan 0.8.7, 2.1)` in de code (bij HS3) wordt in stap C `// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)`. De rij van BL1 in 27.10 en in 30.2 blijft staan (MT49) en krijgt in stap C "; **klaar in 0.9.5** (LK1–LK3)", zoals BL2. HS3 krijgt "Stand 0.9.5: vervalt voor lades boven elkaar aan dezelfde kant (LK1)". De tests die de oude tekst eisen, veranderen met naam en reden (V454). Voorbeeld: in de code staat nu 1 verwijzing `// BL1` (bij HS3); na stap C 0. |

**Raakvlakken met 0.9.4** (de overdracht, hoofdstuk 3; elk een besluit in 27.30): de oude lade-kaarten (elke regel geldt alleen met de nieuwe keuze, V455), de lade in een losse bak tegen LC1 (c), de schuifbak en de losse wand (V444), INV5 en de snelheid (V445), het plateau, het bed en het vrije gat in een lade (V447), de frontplaat tegen de greep en de eigen dikte (V449), de spleet naast andere openingen (V450), LK1 tegen HS3 en de tussenbodem (V452), een nieuwe groep in de matrix (V456). De drie open punten V276, F-2 en O-092-4 veranderen oude ontwerpen (G22): een vraag bij STOP 1, niet gebouwd; bij STOP 1 naar ronde 0.9.6 (omzetten en herzien).

**Gegevensmodel 0.9.5 (G21).** Elk nieuw veld is optioneel; een bestand zonder deze velden opent zoals in 0.9.4. Een bestand met een veld dat de app niet kent, opent met een melding en zonder het veld (G21). Zie V457.

| Veld | Nu (0.9.4) | 0.9.5 | Regel |
| --- | --- | --- | --- |
| `Lade.ruimte` | – (de lade heeft `vakindeling?`) | nieuw, optioneel: `Ruimte` (zoals `LosseBak.ruimte`); niet samen met `vakindeling` | LR1–LR3 |
| `Lade.frontplaat` | – | nieuw, optioneel: `{ dikte?: number }` (dikte standaard 3) | FP1–FP3 |
| `Ladebeweging` (kern) | `naDeksel?` | + `naBak?: string` (de id van de beweging van de bak); de bak met een lade krijgt een beweging (`bak.<pad>`, omhoog, volgorde 1) | LN2 |
| Lades boven elkaar | geweigerd (`openingBoven`) | geen nieuw veld: lades aan dezelfde kant op opeenvolgende niveaus van één vak met een volle opening zijn LK1 | LK1 |
| `kern/bestand.ts` (zod) | het schema van 0.9.4 (de lade zonder `ruimte`) | + `ruimte` en `frontplaat` op de lade | G21 |
| Meldingen en weigeringen | `ladeInBak`, `openingBoven`, … | + weigeringen `ladeInSchuifbak`, `ladeBakDiep`, `ladeLosseWand` (LN1), `ladeBakGreep`, `ladeGreepwand`, `ladeBakDek`, `ladeBakKnop`, `ladeBakOnderDek` (LN3), `ladeRuimte`, `ladeVakindeling` (LR1, LR3), `frontplaatMaan`, `frontplaatBak`, `frontplaatVoorklep` (FP1); melding `ladeInhoud` (LR2); elk met reden en remedie (AR10). `ladeInBak` vervalt | 27.29 |

### 27.30 Besluiten 0.9.5

**Besluiten 0.9.5** (bouwplan 0.9, ronde 0.9.4, W6). Elk besluit is eerst voorlopig en staat ook in de tabel "Voorlopig" van `docs/status/0.9.5-lades.md`, met de stap. Akkoord van de gebruiker: V443–V457 bij STOP 1 (21 december 2026, "ja"): de halve maan met een frontplaat wordt geweigerd (V449), de ladeplank ligt tussen de beklede wanden (V452, V453), V276, F-2 en O-092-4 gaan naar ronde 0.9.6 (omzetten en herzien). V474 (de uitzondering op V455 voor LK1) kreeg akkoord na stap C (W7, "ja voorstel A"). V458–V473 (stap C) en V475–V489 (stap D, E en F) kregen akkoord bij STOP 2 ("akkoord", 22 december 2026). V490 kreeg akkoord bij STOP 2. V491–V513 (stap G en H) kregen akkoord bij STOP 3 ("Ja", 22 december 2026); PH-095-3, -4 en -6 (`docs/0.9.5/paginacontrole.md`) gaan naar ronde 0.9.6.

| # | Besluit 0.9.5 | Getal | Regel |
| --- | --- | --- | --- |
| V443 | Stap B; akkoord bij STOP 1. Twee namen: de keuze "lade in een losse bak" heet LN1 (K15 is in dit document linnen op rol, H16.5); de frontplaat van een lade in een cel ligt óp de wand en heet in de stuklijst LF met een nummer, de LF van H11.5 (in de opening, tf = t) blijft voor O5 en D2 zoals zij is. De plank tussen lades boven elkaar heet ladeplank, code LG (vrij). | – | LN1, FP1, LK1 |
| V444 | Stap B; akkoord bij STOP 1; raakvlak LC1 (c), schuifbak en losse wand. Een lade in een losse bak: alleen een bak in een cel van de doos, geen schuifbak, geen bak in een bak, niet in of naast een losse wand; drie weigeringen. LC1 (c) wordt: "de cel ligt in een schuifbak, in een bak in een bak of bij een losse wand (LN1)". Het deurtje (27.17), het schuifdeksel en het deurtje in een schot (27.25) verwijzen nu naar LC1 (c); hun tekst wordt "niet in een losse bak", hun weigering `deurInBak` blijft. Voor de lade rekent de bak met zijn eigen dikte en met sl van het ontwerp (de ruimte van de bak gebruikt nu t van de doos en sl = 1; geen oude kaart heeft een lade in een bak). MR28 geldt niet in een bak. | – | LN1, LC1 |
| V445 | Stap B; akkoord bij STOP 1; raakvlak INV5 en snelheid. De bak met een lade krijgt een beweging omhoog tot 12 boven de rand van zijn gastheer (de afstand van "Uit elkaar"); de lade volgorde 2 (`naBak`). INV5 rekent de baan van de bak alleen voor een bak met een lade (tijd, V427). Drie fasen in `standBij` alleen bij een lade in een bak; zonder blijft de stand gelijk (G22). De kaarten met een lade meet ik in stap F apart, om en om met de nulcode; niet verruimen. | 12 | LN2 |
| V446 | Stap B; akkoord bij STOP 1. De bak met een lade heeft lussen of een duimuitsparing; geen lade in de korte wand met de greep; het dek boven de lade ten minste 15 (lussen) of de straal (duim) onder de rand van de bak; geen knop; geen lade in een bak onder een vast dek van de doos. **Verschil met het bouwplan (E2):** LN3 zegt alleen "lussen of een duimuitsparing"; de lussen zitten aan de binnenkant van de korte wanden, 15 op de wand (MR20), de duim in de bovenrand (GP3): een dek hoger dan dat raakt de lus of ligt bloot. | 15; 10 | LN3 |
| V447 | Stap B; akkoord bij STOP 1; raakvlak plateau, bed en vrij gat. De ruimte van een lade: Hr = H − t − p; ten hoogste 2 niveaus; alleen vakken, niveaus, schotten en bakjes (een bakje: geen schuifbak, geen lussen, standaard een duimuitsparing; geen bak in een bakje). Geen lade, deurtje, klep, dekseltje, vast dek, inzet, plateau, bed, losse wand of vrij gat: weigering `ladeRuimte`. De schotten heten LL en LS. | 2 niveaus | LR1 |
| V448 | Stap B; akkoord bij STOP 1. Eén melding `ladeInhoud` per lade voor MA8 (c) en MR18 in haar ruimte, met de remedie "Maak de lade hoger: maak het niveau van de lade in de doos hoger" (de lade krijgt haar hoogte van het niveau, LC3). LC6 blijft. | 20,5; 40,5 | LR2 |
| V449 | Stap B; akkoord bij STOP 1; raakvlak greep en dikte. De frontplaat ligt óp de wand, standaard 3 dik, eigen dikte 1 tot 4; zij kost geen diepte. Greep: lusje (gleuf door plaat en front) of knop (op de plaat); **een halve maan met een frontplaat wordt geweigerd** (voorstel; de andere keuze: de halve maan in de plaat en in het front, twee bogen). Geen frontplaat op een lade in een bak en aan de voorkant van de Magneetdoos. **Verschil met het bouwplan (E2):** FP1 zegt "zoals H11.5"; de LF van H11.5 ligt in de opening en maakt de lade tf korter. | 3 | FP1 |
| V450 | Stap B; akkoord bij STOP 1; raakvlak spleet. Frontplaat = opening + 2 × 3, binnen de buitenmaat van de kant en ten minste 0,5 boven de onderkant van de doos (voorstel: anders staat de doos op de frontplaat); ten minste 2 tot een andere frontplaat, opening of klep in dezelfde wand (elk wijkt de helft); MR28 geldt voor de bovenkant van de frontplaat. | 3; 0,5; 2 | FP2 |
| V451 | Stap B; akkoord bij STOP 1. De frontplaat wordt apart bekleed (BK2, omslag 12); het front krijgt geen opleg; het recept "frontplaat passen" met de zin "Controleer de maat van de frontplaat tegen de opening: rondom 3 over de opening." (bron K1). | 12 | FP3 |
| V452 | Stap B; akkoord bij STOP 1; raakvlak HS3 en tussenbodem. Lades boven elkaar: 2 of 3 in één vak, opeenvolgende niveaus, dezelfde kant, volle opening. De plank ertussen is een ladeplank zonder drager (niet de tussenbodem van 27.14), gelijmd tussen de beklede wanden met een mal; boven de bovenste lade een bovenplaat gelijk met de rand. Het ladevak = de hoogte van het niveau − (t + 2p), naar beneden op 0,5. De zijwanden en de bodem blijven Wi (zoals de romp). | 41,5; mal 157,5 × 41,5 | LK1 |
| V453 | Stap B; akkoord bij STOP 1. **Verschil met het bouwplan (E2):** LK2 vergelijkt de lades (LB, LV, LZ), hun aantal en de buitenmaat met de Ladekast; niet de platen, de zijwanden en de mal (O5: 158 × 42; LK1: 157,5 × 41,5, tussen de beklede wanden). De platen P van O5 worden vóór het bekleden tussen de zijwanden gelijmd (160 × 125), de ladeplank van LK1 tussen de beklede wanden (159,5 × 124,5). De hele romp: ronde 0.9.6. | 160 × 125 tegen 159,5 × 124,5 | LK2 |
| V454 | Stap B; akkoord bij STOP 1. LK3 in stap C: de verwijzing `// BL1` wordt `// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)`; de rij van BL1 blijft (MT49) en krijgt "klaar in 0.9.5"; HS3 krijgt de stand 0.9.5; de tests met de oude tekst veranderen met naam en reden. | 1 → 0 | LK3 |
| V455 | Stap B; akkoord bij STOP 1; raakvlak oude lade-kaarten (G22). Elke regel van 27.29 geldt alleen als het ontwerp de nieuwe keuze gebruikt (een lade in een bak, een ruimte in een lade, een frontplaat, lades boven elkaar). Na elke wijziging: `git diff --numstat tests/referenties/` toont geen oud bestand; de matrixhashes van de oude ontwerpen blijven gelijk. | 0 | 27.29 |
| V456 | Stap B; akkoord bij STOP 1; raakvlak matrix (MT53). Een nieuwe groep `lade-*` in de matrix: lades boven elkaar (2 en 3), een lade in een losse bak, een frontplaat met een lusje en met een knop, een ruimte in een lade met 1 en 2 niveaus; paarsgewijs, zoals `vv-*` in 0.9.4. | – | 27.29 |
| V457 | Stap B; akkoord bij STOP 1. Het gegevensmodel 0.9.5: `Lade.ruimte`, `Lade.frontplaat`, `Ladebeweging.naBak`; geen veld voor lades boven elkaar. Een bestand zonder de velden opent zoals in 0.9.4 (G21). | – | 27.29 |
| V458 | Stap C; akkoord bij STOP 2. **Verschil met het voorbeeld van STOP 1:** de bak met een lade gaat omhoog met de formule van "Uit elkaar" (MU9): van het karton van zijn bodem (vloer + p) tot 12 boven de rand (`LUCHT`, één constante). De Naaidoos: 99,8 − 47,9 + 12 = 63,9; het voorbeeld van STOP 1 rekende vanaf de beklede bodem (64,1). | 63,9 (was 64,1) | LN2 |
| V459 | Stap C; akkoord bij STOP 2. Een lade krijgt een ruimte bij het eerste niveau of bakje in een cel van de lade (pad `<lade>/r.v.n`); een vakindeling (LC5) verhuist dan naar de ruimte. Vakken op een lade zonder ruimte blijft LC5 (G22); met een ruimte werkt Vakken op de ruimte. Hoogte alleen maakt geen ruimte. | – | LR1, LR3 |
| V460 | Stap C; akkoord bij STOP 2. "Een bak in een cel van de doos" is een losse bak direct in de ruimte van de doos; een bak in een eigen ruimte (MD13), in een bak of in een lade: `ladeBakDiep`. Een lade met een ruimte telt als laag (MA8 a): doos → bak → lade → bakje is de grens van 3. | 3 lagen | LN1, LR1 |
| V461 | Stap C; akkoord bij STOP 2. `ladeRuimte` vooraf per gereedschap (lade, deurtje, dek, inzet, plateau, gat, losse wand, venster, acrylspiegel, klepstop, magneet, voorwerp, schuifbak, bak in een bakje, lussen) en achteraf als nieuwe fout (meer dan 2 niveaus, een eigen ruimte, een bakje met schuif of lussen). Een richel in een lade houdt DR2 (de cel eronder 27 hoog); bij gewone ladehoogten zijn het steunen. | ≤ 2 niveaus | LR1 |
| V462 | Stap C; akkoord bij STOP 2. `ladeInhoud` is een melding van het bouwen, één per lade ({vak}, {niveau}), geen weigering; MR18, MR9 en MA8 (c) vallen in de ruimte van een lade weg (anders één kader per niveau of bakje); MA8 (b), LC6 en de straal van de duim blijven. | – | LR2 |
| V463 | Stap C; akkoord bij STOP 2. Een lade met een ruimte én een vakindeling (uit een bestand) opent; het bouwen gebruikt de ruimte en geeft één melding `ladeVakindeling` per lade; elk gereedschap in die lade wordt geweigerd met `ladeVakindeling` (de gum niet). | – | LR3 |
| V464 | Stap C; akkoord bij STOP 2. In de ruimte van een lade: schotten en steunen met t van het ontwerp (zoals in een bak, V300), Hr = H − (dikte van de lade) − p. De gastheer van de inhoud is de soort van de lade (`steunen.lade.<vak>`, bakjes `losseBak<n>`); de handleiding bouwt de lade, dan haar steunen en bakjes, dan "lade passen" (MR24). Bakjes en steunen schuiven mee met de lade; in het contract horen ze bij hun eigen module. | – | LR1, LR3 |
| V465 | Stap C; akkoord bij STOP 2. De frontplaat heeft een eigen gereedschap `{soort: "frontplaat", aan?, dikte?}` (niet het gereedschap Dikte); dikte 3 bewaart geen veld (`frontplaat: {}`, zoals bij de eigen dikte, 27.23). Met een frontplaat slaat de cyclus van Greep de halve maan over; kies je haar toch: `frontplaatMaan`. Een frontplaat op een cel zonder lade: `frontplaatGeen`. De reden van `frontplaatBak` noemt de echte uitsteek (d + 2p). | standaard 3, 1–4 | FP1 |
| V466 | Stap C; akkoord bij STOP 2. FP2: de frontplaat ligt binnen de wandplaat van de lade (bij links en rechts de C-plaat, Wi + 2p). Naast een opening zonder frontplaat wijkt alleen de frontplaat, het hele tekort (de opening kan niet wijken); door OP3 komt dat nu niet voor. Een klep in dezelfde wand komt in de modulaire doos niet voor. MR28 toetst de bovenkant van de frontplaat. | 2; 0,5 | FP2 |
| V467 | Stap C; akkoord bij STOP 2. De frontplaat is een eigen onderdeel (`frontplaat`, soort plaat) met de samenvoeging "frontplaat passen" na "lade passen"; het vel is het vlak `lade.front` met tf = d (BK2, omslag 12); het nummer LF volgt de soort (LF2 hoort bij LB2); de maat van de frontplaat staat in de sleutel van de soort. De knop staat op de plaat (d + 2p voor het front), het lusje gaat door plaat en front. De buitenmaat van de doos blijft die van het karton; INV6 telt de frontplaat niet mee, zoals de knop. | – | FP1, FP3 |
| V468 | Stap C; akkoord bij STOP 2. Een lade in een bak is een eigen soort (de sleutel van de bak erbij). De opening komt in de wand van de bak (`gastheer`), de stroken WB, WO, WU nummeren door na die van de doos; de bak met een lade is één soort per bak. | – | LN1 |
| V469 | Stap C; akkoord bij STOP 2. Drie fasen alleen als een lade `naBak` heeft: deksel, kast en `naDeksel` (⅓), de bak (⅔), de lade (× 0,6, zoals AZ2). De beweging van de bak neemt de bak, zijn lussen, steunen en dek mee, niet de lade (die heeft haar eigen verschuiving plus die van de bak). Contract: de bak volgorde 1, de lade volgorde 2. "Uit elkaar" telt de stijging van de bak mee (geen dubbele lift). | ⅓, ⅔ | LN2 |
| V470 | Stap C; akkoord bij STOP 2. LN3 "boven de lade": het dek van de cel van de lade én elk dek op een hoger niveau in hetzelfde vak van de bak. | 48,3 − 15 = 33,3 | LN3 |
| V471 | Stap C; akkoord bij STOP 2. Een LK-groep breekt door een deurtje, een vrij gat, een lade in een eigen ruimte of een schuifdeksel in die wand, of een klep of dekseltje op een lade-cel; een deurtje naast de groep geeft `openingVol`. 4 lades kunnen met het gereedschap niet (MA8 d); uit een bestand: `openingBoven`. | 2 of 3 | LK1 |
| V472 | Stap C; akkoord bij STOP 2. Ladeplanken en bovenplaat hebben één code (LG1, 3×) en één vel "legplank"; een mal (GV3) alleen onder een ladeplank, één per maat; elke lade schuift door haar eigen deel van de ene opening (INV7); de steunen van een niveau boven de groep staan op de bovenste ladeplank. | LG1 159,5 × 124,5 (3×); mal 157,5 × 41,5 | LK1, LK2 |
| V473 | Stap C; akkoord bij STOP 2. Een lade in een losse bak kan een ruimte hebben (LR1 geldt voor elke lade in een cel). | – | LR1, LN1 |
| V474 | Na stap C; akkoord ("ja voorstel A", 21 december 2026; W7). Uitzondering op V455: een oude matrixreeks met een stap die 0.9.4 weigerde (`openingBoven`) en die LK1 nu toelaat, mag veranderen: `modulair-reeks086-029@standaard` (de lade op 0.0.0 schuift door naar rechts, onder een lade rechts: een LK-groep). Zijn matrixhash wordt opnieuw geschreven, met naam en reden. Het vel van "bak buiten bekleden" (V276) wordt alleen voor een LK-groep hersteld (stap E); de 9 oude ontwerpen van V276 blijven tot 0.9.6. | 1 ontwerp van 1522 | LK1, V455 |
| V475 | Stap D; akkoord bij STOP 2. Bediening van een ruimte in een lade: Niveau en Vakken op de bodem LB van een open lade maken de ruimte (V459), het vak onder de muis bij een vakindeling; elders op een ladecel blijft het oude gedrag. Bak op een ladecel wordt een bakje in de lade (de weigering `celLade` vervalt alleen daar); lussen en schuif zijn bij een bakje grijs. | Niveau op LB1 → `0.0.0/0.0.0` | LR1, V459 |
| V476 | Stap D; akkoord bij STOP 2. 3D: een lade met `naBak` hangt in de groep van haar bak; Open en dicht krijgt de schuif "Losse bak"; Uit elkaar zet de bewegingen van de bak en `naBak` op 0 (geen dubbele lift). De frontplaat schuift mee, de ladeplanken staan vast. | – | LN2, FP1, LK1 |
| V477 | Stap D; akkoord bij STOP 2. Een cel in een LK-groep toont geen schakelaar Dek, geen klepchips en geen groep Dek, maar de uitleg "ladeplank boven deze lade" of "bovenplaat". De frontplaat is een chip met een dikteveld bij het gereedschap Lade, geen eigen knop in de werkbalk (het aantal gereedschappen blijft gelijk). | – | LK1, FP1 |
| V478 | Stap E; akkoord bij STOP 2. "Frontplaat passen": de volle zin van FP3 staat in de uitleg; in het beeld een korte zin met de code ("Houd LF1 tegen de wand: rondom 3 over de opening."), omdat de lange zin de beeldcontroles van lengte en code brak. Bij een lusje: "lade bouwen" snijdt nog geen gleuf; ná "frontplaat passen" één gleuf door plaat en front (B8); het papier wordt niet apart ingesneden. | – | FP3, B8 |
| V479 | Stap E; akkoord bij STOP 2. De hoekzin van de frontplaat volgt het vel: k = 2 (12 − d), dus de knip ligt d·√2 van de hoek (2,1 bij d = 1,5; 4,2 bij 3; 5,7 bij 4), niet 1,5 t + 0,5. De LF van de Ladekast en D2 houden hun zin (oud, zie Open). | d = 3 → 4,2 | FP3 |
| V480 | Stap E; akkoord bij STOP 2. Een lade zonder eigen dikte in een losse bak met een eigen dikte: vak, diepte en wand van de bak rekenen met de dikte van de bak, de lade zelf met t van het ontwerp. | bak 1,5, lade 2 | LN1, 27.23 |
| V481 | Stap E; akkoord bij STOP 2. In een lade noemt "steunen plaatsen" dat een richel alleen past als de cel eronder 27 hoog is (DR2). "Ladeplanken plaatsen" komt vóór "lade passen", met de mal bij de hulpmiddelen (met maat); de bovenplaat "gelijk met de rand". | mal 157,5 × 41,5 | LR3, LK2, V461 |
| V482 | Stap E; akkoord bij STOP 2. Namen: het onderdeel heet "Ladeplank" of "Ladeplank en bovenplaat" (niet "Legplank"); één frontplaat heet "Frontplaat", meer frontplaten met een nummer. De Ladekast houdt "Legplank" en "Frontplaten". | – | V443, LK1 |
| V483 | Stap E; akkoord bij STOP 2. Volgorde van de controles bij een lusje of knop op een frontplaat (B8): zo'n stap telt niet mee voor de samenvoegingen tot en met "frontplaat passen" van haar eigen lade, en moet ná "frontplaat passen" liggen (nieuwe controle). Voor elke andere stap en elke andere lade geldt de oude controle. | – | B8, FP3 |
| V484 | Stap F; akkoord bij STOP 2. De matrixgroep `lade-*`: 35 ontwerpen, paarsgewijs over maat, basis, plek (vak, losse bak, LK-groep van 2 of 3, twee lades naast elkaar), kant, ruimte, frontplaat, eigen dikte en materiaal; alleen combinaties die het gereedschap niet weigert; de paren die een regel verbiedt staan met die regel in de test. | 35 + kaart | MT53, V456 |
| V485 | Stap F; akkoord bij STOP 2. In een losse bak gelden LC1 (b) en MG19 wel: een lade achter in een bak onder een scharnier of magneet wordt geweigerd (LN1 zet alleen LC1 (d) en MR28 uit). Ook in de code van de wanden van de bak stonden voor en links verwisseld (hersteld). | – | LN1, LC1 |
| V486 | Stap F; akkoord bij STOP 2. Bij "klaar, open" ligt een los deksel 10 voorbij de open lade, alleen voor een lade met een frontplaat, een ruimte, in een LK-groep of in een losse bak. Het oude gebrek (deksel in de baan van een lade rechts) blijft in oude ontwerpen (zoals V313). | 10 | LN2, FP1 |
| V487 | Stap F; akkoord bij STOP 2. De kaart **Ladekastje met frontplaten** (210 × 150 × 100): twee lades voor boven elkaar met ladeplank en bovenplaat, elk met een frontplaat (dikte 3) en een knop; in de bovenste lade een ruimte met twee vakken 1 : 2 en een bakje. Drie lades waren te traag. De achterkant van een frontplaat hoort bij haar vlak (de omslag van 12 bekleedt haar). | 210 × 150 × 100 | LK1, FP1, LR1 |
| V488 | Stap F; akkoord bij STOP 2; valt onder V474; de steunwand is vervangen door V499. Het buitenvel van een bak met een LK-groep: ontbreekt een wand helemaal (volle opening), dan vouwt het vel met een spiegelbeeld van de tegenoverliggende wand als steun (alleen voor de vouwreeks); een kruis wordt dan een strook om drie wanden. Alleen bij een ladeplank; oude ontwerpen blijven gelijk. | – | LK1, V474 |
| V489 | Stap F; akkoord bij STOP 2. Sneller rekenen van het zicht (z-buffer per stuk tussen kruisingen, veelhoeken één keer in de kijkruimte, alleen de gevulde vakjes), met precies dezelfde uitkomst: alle matrixhashes en referenties gelijk. | kaart 1740 → 1488 ms | MT53, V445 |
| V490 | Akkoord bij STOP 2. Uitbreiding van V474: ook het vel van "bak binnen bekleden" wordt voor een LK-groep hersteld (bij een vierkante bodem lag het binnenkruis een kwart gedraaid). Alleen bij een ladeplank; oude ontwerpen blijven gelijk. | bodem 160 × 160 | LK1, V474, V488 |
| V491 | Stap G; akkoord bij STOP 3. Bij "schuif de lade helemaal in" is alleen het front het actiedeel; de pijl duwt naast het lusje tegen het front. Reden: de lezer nam het lusje als het deel dat geplaatst wordt. | – | LN2, LK3 |
| V492 | Stap G; akkoord bij STOP 3. Het lusje gaat zichtbaar van buiten door de gleuf: het hangt 28 van het front en de pijl eindigt op de gleuf. Reden: de gleuf was niet te zien. | 28 | FP3, LN1 |
| V493 | Stap G; akkoord bij STOP 3. De gleuf krijgt behalve de maat van opzij ook haar hoogte vanaf de onderrand, in zin en beeld: bij een frontplaat, in een losse bak, bij een LK-groep en bij een lade met een ruimte. Oude lades houden hun zin. | opzij 60, onder 26 | FP3, LN1, LK1 |
| V494 | Stap G; akkoord bij STOP 3. De maat bij het afknippen van de hoeken van de frontplaat ligt in het vlak van het vel, haaks op de knip, afgerond op 0,1. Reden: hij stond verticaal of in het karton. | 4,2 | FP3 |
| V495 | Stap G; akkoord bij STOP 3. Elk beeld van de strook om de bak en van de band om een losse bak noemt het vel met zijn P-code; de band noemt ook de wand met haar code. Reden: het vel las als de wand zelf. | – | LK1, LN1 |
| V496 | Stap G; akkoord bij STOP 3. De losse hoekjes van 45° bij een opening staan alleen in het beeld van het insmeren. Reden: zij bleven op de tafel liggen. | – | LN1, LK1 |
| V497 | Stap G; akkoord bij STOP 3. De ladeplank komt op de lijm van het vel en het vel vouwt om de rand die in de opening te zien is. Reden: het las als een vel dat dubbel gaat, en de vouw lag soms aan de verkeerde rand. | – | LK1 |
| V498 | Stap G; akkoord bij STOP 3. De frontplaat hangt bij het aandrukken 36 van het front (was 20). Reden: het lijmvlak met zijn code moet te zien zijn. | 36 | FP3 |
| V499 | Stap G; akkoord bij STOP 3. **Verandert een vel; vervangt de steunwand van V488.** Loopt de opening van een LK-groep van de onderrand tot de bovenrand, dan is het buitenvel een strook om de drie andere wanden, zonder naad, met aan elk eind t + 15 om de kopse kant. Ontbreekt een lange wand, dan zijn de twee korte wanden op het vel t korter. De rand van de bodem in de opening blijft van karton (O-095-27). Reden: het vel stak in de lucht. | vel P1 van de kaart 552 × 134 (was 743 breed) | LK1, V474, V488 |
| V500 | Stap G; akkoord bij STOP 3. Bij de lades van 0.9.5 heeft elke wand van de strook een eigen beeld en nummer: het begin is wand 1, dan 2, 3 (en 4). De omslagen naast de opening vouwen naar binnen. Reden: wanden ontbraken of waren verkeerd geteld. | – | LK1, V474 |
| V501 | Stap G; akkoord bij STOP 3. De frontplaat hangt bij het passen los voor de wand, met een pijl en de maat 3. Is de opening zo breed als de wand, dan noemt de zin de hoogte vanaf de onderrand, want "rondom 3" klopt daar niet. | 3; 52 van de onderrand | FP2, FP3 |
| V502 | Stap G; akkoord bij STOP 3. De mal onder de ladeplank staat in het beeld, met haar hoogte in beeld en zin. Reden: de lezer kon de hoogte niet zien. | mal 47,5 | LK1 |
| V503 | Stap G; akkoord bij STOP 3. Bij het insmeren van het bodemvel is de strook die al om de bak zit te zien. Reden: de bak leek weer kaal. | – | LN1, LK1 |
| V504 | Stap G; akkoord bij STOP 3. De strook en de band staan rechtop, met de bovenrand van het vel boven. Reden: in enkele ontwerpen lag het vel ondersteboven, zodat de zin de verkeerde rand noemde. Stap H: ook het vel van een bakje of losse bak met een duimuitsparing, bij de nieuwe keuzes. | – | LK1, LN1 |
| V505 | Stap G; akkoord bij STOP 3. De overlap van 5 gaat haaks om de hoek op de volgende wand, in een eigen beeld, vóór die wand. Reden: hij ging te laat en naar de verkeerde kant. Uitzondering: is de kop van de wand maar t breed, dan steekt de overlap 3 in de opening (PH-095-3, open). | 5 | LK1 |
| V506 | Stap G; akkoord bij STOP 3. De zin noemt precies wat er vouwt: "tegen de andere MC1" bij twee gelijke codes, en "de onderrand" als er niets om de opening vouwt. Stap H: ook bij twee openingen naast elkaar en bij de omslag boven een opening. | – | LN1, LK1 |
| V507 | Stap G; akkoord bij STOP 3. Bij de nieuwe keuzes ligt het binnenpapier van de strook boven of onder een opening ook links en achter aan de binnenkant. Oude ontwerpen houden het beeld (O-095-26). | – | LK1, LN1 |
| V508 | Stap G; akkoord bij STOP 3. **Verandert een vel.** Ontbreekt een wand, dan is het bodemvel aan die kant t korter, zodat het ook daar 1 binnen de rand ligt. Alleen als de hele wand ontbreekt; met een strook boven de opening blijft het vel zoals het was (PH-095-4, open). | bodemvel van de kaart 150 (was 152) | LK1, V499 |
| V509 | Stap G; akkoord bij STOP 3. Het deel van de strook dat vouwt heeft een hele contour, behalve langs zijn eigen vouwlijn. Reden: de lezer zag niet welk deel beweegt. | – | LK1 |
| V510 | Stap G; akkoord bij STOP 3. Bij "schuif de lade helemaal in" van een losse bak steekt de lade nog 40 uit, of een derde van haar diepte als dat minder is. Reden: de lade las als een los front. | 40 | LN2 |
| V511 | Stap G; akkoord bij STOP 3. Het vel onder de ladeplank draagt zijn P-code, de mal heet "mal" en de maat 3 van de frontplaat ligt bij de bovenhoek van de opening. | – | LK1, FP3 |
| V512 | Stap G; akkoord bij STOP 3. De nieuwe Engelse teksten van 0.9.5 zeggen overal "front panel". De vier oude teksten houden "front plate" (O-095-29). | – | FP1 |
| V513 | Stap H; akkoord bij STOP 3. Zitten er lades boven elkaar in hetzelfde vak, dan noemt "lade passen" ook het niveau. Andere lades houden "vak 1". Reden: twee zinnen met "vak 1" voor twee plaatsen. | vak 1, niveau 2 | LK3 |

### 27.31 Nieuwe vormen: toren, zwenkniveaus, ladetoren, eigen modules en sierkeuzes (vanaf 0.9.6)

**Voorstel 0.9.6** (bouwplan 0.9, ronde 0.9.5 "nieuwe vormen", versie 0.9.6; 6.5; de keuzes K16, K17 en K19 van het bouwplan). Bron: F10a (toren, zwenkniveaus, ladetoren, eigen modules; I7, I8, I9), F11b (sierkeuzes; I11), H17 (de Bakkentoren), H18.1 (D2), H11.3–H11.5, de lade in een cel (27.15), de lades van 27.29, de afbeelding van de ladetoren van de gebruiker (`docs/0.9.6/bron/ladetoren.jpg`, 22 december 2026) en de raakvlakken met 0.9.5 (`docs/status/0.9.6-overdracht.md`, hoofdstuk 3). De regels gelden voor de modulaire doos (`herzien`). Elke nieuwe regel geldt alleen als het ontwerp de nieuwe keuze gebruikt: de oude kaarten veranderen niet (G22). Een bestaande regel gaat voor (E2): waar het bouwplan iets anders zegt, staat het verschil in de regel en in 27.32 ("Verschil met …"). Een besluit met een V-nummer staat in 27.32 (W6; eerst voorlopig, akkoord bij STOP 1, 2 en 3). De test `tests/h27-096.test.ts` rekent elk voorbeeld na (MT50). Schetsen: `docs/0.9.6/schets/` (PNG in `docs/0.9.6/schets/png/`, gemaakt met `scripts/schets-096.py`).

- De voorbeelden rekenen met t = 2, p = 0,2, ts = t + 2p = 2,4, sl = 1, c = 1 en g = t + 1 = 3. De voorbeelden: de **Bakkentoren BT-a** (H17.4: Ab = Db = 117, n = 5, dak, H = 160; hb = 30) en **BT-e** (Ab = Db = 124, n = 2, deksel, hb = 62; H = 125), de **Lege basisdoos** (200 × 130 × 70; karton buiten 204 × 134 × 72), de **Naaidoos** (27.13), de **Zwenkdoos** (nieuw: 240 × 150 × 60 met twee bakken van 40 hoog) en de **Ladetoren** (nieuw: twee rompen van binnen 100 × 80 × 132 met elk 3 lades, en een middendeel van 60 diep).
- **Namen.** Een **romp** is een deel van de doos met een eigen ruimte (MA4): een bak van de toren, een zwenkbak of een romp van de ladetoren. Het middendeel van de ladetoren is geen romp: het heeft geen eigen ruimte (LO1). Het woord romp is in de legenda al "de vaste behuizing waarin een lade schuift" (H11.4); 27.31 gebruikt het ruimer (V543). Een bak van de toren is dus een ruimte met cellen, geen cel (het bouwplan zegt "elke bak is een cel"; zie V516). De regels over rompen hebben het voorvoegsel RP; het stond niet in de lijst van G25 en is vrij (V514). "K14" en "K23" in het bouwplan (bij de zwenkniveaus) zijn bronnen van de brainstorm 0.8.5, geen keuzes van het bouwplan 0.9. De splitpen is de **splitpen van de boekbinder**: een ronde kop met twee platte benen (ook: papierbinder).

**Meer rompen (RP).** Dit deel beslist het gegevensmodel voor de toren, de zwenkniveaus en de ladetoren samen (de overdracht, 3.1).

| # | Regel |
| --- | --- |
| RP1 | **Rompen** (F10a, MA4, MA6, MA7). Een modulair ontwerp heeft één of meer rompen. De eerste romp is `modulair.ruimte`, zoals nu: haar paden hebben geen voorvoegsel. Elke andere romp staat in het nieuwe, optionele veld `modulair.rompen`, onder haar naam: bij de toren `laag2` … `laag12`, bij de zwenkniveaus `zwenkLinks` en `zwenkRechts`, bij de ladetoren `rompRechts`. Een romp die in het veld ontbreekt, is een lege ruimte met één vak. Het pad van een cel in zo'n romp is de naam, een tilde en het gewone pad: `laag2~0.0.0`. De naam zit aan de eerste stap vast en is geen eigen deel met een schuine streep: de diepte van een cel (MA8 a) blijft het aantal schuine strepen. Het segment van een extra romp is haar naam. Het segment van de eerste romp komt uit de basis: "bak" bij bak, scharnier, magneet, zwenk en ladetoren (ongewijzigd), `laag1` bij de toren (zoals de Bakkentoren). Voor de basissen bak, scharnier en magneet is er precies één romp; hun paden, het segment "bak" en hun uitvoer blijven letterlijk gelijk (G21, G22). Zie V515. Voorbeeld: de toren BT-a heeft 5 rompen: `modulair.ruimte` (laag 1) en `laag2` … `laag5`; de cel van bak 3 is `laag3~0.0.0`; een cel in een losse bak in bak 2 van BT-e (de bovenste bak): `laag2~0.0.0/0.0.0` (diepte 1). De Naaidoos houdt "0.0.1" en "0.0.1/0.0.0". |
| RP2 | **Elke keuze op de basis is volledig** (de overdracht, 3.1). De code kiest nu op 11 plaatsen stil de Scharnierdoos voor elke basis die geen bak of magneet is. Vóór de eerste nieuwe basis komt er één tabel met per basis: de template, de plaat van het deksel, of er iets boven de doos ligt, de regel van de klepstop, de dichte wanden. TypeScript meldt dan elke basis die ontbreekt. Deze wijziging heeft geen nieuwe functie: alle referenties en alle matrixhashes blijven gelijk (G22). Per romp geeft de tabel de **dichte wanden**: een wand waar geen lade, deurtje of vrij gat in mag. Zie V517. Voorbeeld: 3 bestaande basissen (bak, scharnier, magneet) en 3 nieuwe (toren, zwenk, ladetoren): de tabel heeft 6 rijen; de 1568 matrixhashes en de 40 referenties zijn na deze stap gelijk. |
| RP3 | **Beweging** (KB1–KB4, INV5, MT54). Drie nieuwe, optionele velden op de berekende beweging; zij staan niet in het bestand. (a) `fase` op een scharnier en een lade: de fasen openen na elkaar, in gelijke delen van de schuif; binnen één fase blijft de bestaande `volgorde` van de scharnieren gelden (toren: deksel, helft, klep en lade; ladetoren: rompen, lades; zwenk: bakken, daarna wat in de doos zit). (b) `inScharnier` op een lade: de lade schuift eerst in de assen van haar romp en draait dan met de romp mee; in de kern en in 3D dezelfde volgorde. (c) `recht` op een scharnier met een ouder: zijn hoek is altijd min de hoek van de ouder, zodat het deel recht blijft (de zwenkbak op zijn arm). Een ontwerp zonder deze velden loopt door de oude code. Elk blok staat in ten hoogste één scharnier (KB1); een test weigert een blok in twee scharnieren. Zie V518. Voorbeeld: de toren BT-e met een klep en een lade heeft 3 fasen: het deksel 56 + 30 = 86 omhoog (fase 1), helft B 120° (fase 2), de klep 100° en de lade (fase 3). |
| RP4 | **Botsing van de nieuwe vormen** (KB1–KB4, INV5, G23). De controle van H17.6 slaat een scharnier met een ouder over, vergelijkt geen groepen met verschillende assen en laat lades weg. Voor de basissen toren, zwenk en ladetoren komt er daarom een eigen controle, KB5: de hele baan in de ruimte, in stappen waarbij het verste punt ten hoogste 1 mm beweegt; elke fase apart, alle fasen samen, en de eindstand met alle lades uit. Dichte lades tellen mee met hun romp, met hun frontplaat en hun greep. Twee delen die elkaar raken zonder in elkaar te zitten, botsen niet (de zwenkbak op de rand van de doos). De oude ontwerpen lopen niet door KB5; geen grens wordt ruimer (G23). De grens van KB5 wordt in stap C gemeten op de voorbeelden en vastgelegd met een besluit. Eerst rode tests met standen die echt botsen: de test zet de botsing rechtstreeks in de berekende blokken en beweging, buiten de afgeleide maten om (de naad en de armlengte zijn geen invoer). Zie V519. Voorbeeld: drie rode tests: een klep op de bovenste bak van BT-a onder het dak (zij raakt het dak bij 0,9°); twee knoppen van 10 tegenover elkaar in een ladetoren met een naad van 0,1; een zwenkbak met een arm van 60 in plaats van 70,5 (de bak zakt in de doos). |
| RP5 | **Handleiding en stuklijst** (MR21, MR24, N35). Elke stap en elke regel van de stuklijst noemt de romp: "Bak 2", "Romp links", "Middendeel", "Zwenkbak rechts". Rompen met dezelfde maten en dezelfde inhoud zijn één soort en worden één keer gebouwd, met "× n" (zoals MR21 en de bakken van de Bakkentoren). Een romp met een eigen inhoud of een eigen opening is een eigen soort, met eigen codes en eigen vlakken. Zie V520. Voorbeeld: BT-a zonder modules: één soort "Bak (× 5)", A × 5, B × 10, C × 10; met een lade in bak 1: "Bak 1" (eigen codes) en "Bak (× 4)". |
| RP6 | **Wisselen van basis** (MR22). Van bak, scharnier of magneet naar een nieuwe basis: de ruimte van de doos wordt de eerste romp; de andere rompen zijn leeg. Terug naar bak, scharnier of magneet: de eerste romp wordt de ruimte van de doos; hebben de andere rompen inhoud, dan weigert de app (`basisRompen`, reden "De andere bakken hebben nog inhoud", remedie "Maak ze eerst leeg"). De maten: de toren en de ladetoren hebben eigen invoer (TO1, LO1) en krijgen bij het wisselen hun standaard; bij de basis zwenk blijven Li, Wi en Hi, en krijgen alleen de hoogte van de bakken en de splitpen hun standaard. De app meldt welke maat veranderde (`basisMaat`). Past de inhoud daarna niet, dan gaat het wisselen toch door (MR22: een maat die een kader breekt, gaat door): de app meldt wat niet meer past, met de remedie. Zie V521. Voorbeeld: de Naaidoos (2 vakken, een losse bak) naar de basis toren: laag 1 krijgt de 2 vakken; de standaard Ab = Db = 117 geeft netto 112,1 × 112,1, Hr = 27,8: het niveau van 48 past niet: het wisselen gaat door, met de melding van het kader en de remedie "Kies minder lagen of maak de toren hoger". |

**Toren (TO).** De schets staat in `docs/0.9.6/schets/toren.svg`.

| # | Regel |
| --- | --- |
| TO1 | **Toren** (F10a, I8, H17). Een nieuwe basis `toren`: de constructie van de Bakkentoren, ongewijzigd. De invoer is die van H17.2 (Ab, Db, n, H of hb, dak of deksel, de scharnierhoek, de helft per laag, vo, vb, de schakelaars voor de afstand onder en boven (`meeOnder`, `meeBoven`; ontbreken zij, dan gelden zij als aan, zoals bij de Bakkentoren), c, v, j, sd, hd, de sluiting en de schakelaar "Bekleed alle bakken" (N35)), niet Li, Wi en Hi. Elke bak is een romp (RP1) met een eigen ruimte. Voor MR16 zijn de maten van die ruimte de binnenmaten van het karton van de bak: Li = de lengte van A, Wi = de breedte van A, Hi = de hoogte van B − t; netto Li − 2p × Wi − 2p, Hr = Hi − p. De kaders van MA8 gelden per bak; de bak telt daarin als de doos. De remedie van een kader over de hoogte in een torenbak is "Kies minder lagen of maak de toren hoger"; van een kader over de lengte of de breedte "Kies minder vakken of maak de toren breder". Het aantal lagen n blijft een maat van de toren (2 tot en met 12) en is geen niveau. Met de scharnierhoek voor spiegelen de kanten van de modules mee. In de handleiding ligt elk vel op een driehoek DD, buiten en binnen, met de lijmkant op het karton (V620, V622). **Verschil met het bouwplan (V516):** het bouwplan zegt "elke bak is een cel"; een bak is een ruimte met cellen (MA4). Voorbeeld: BT-a: A 112,5 × 112,5, B 116,5 × 30: Li × Wi × Hi = 112,5 × 112,5 × 28; netto 112,1 × 112,1, Hr = 27,8; één niveau (27,8 ÷ 2 = 13,9 → 13 < 18,2). BT-e: A 119,5 × 119,5, B 123,5 × 62: netto 119,1 × 119,1, Hr = 59,8; twee niveaus kunnen (29 en 31,1). |
| TO2 | **Modules in de toren** (F10a, I8). (a) **Klep of dekseltje** (27.16): alleen op de bovenste bak en alleen bij een toren met een deksel. Het deksel gaat eerst af (RP3). Bij een toren met een dak: geweigerd (`torenKlepDak`, reden "Het dak ligt te dicht boven de bak", remedie "Kies een deksel in plaats van een dak"). Op een bak die niet de bovenste is: geweigerd (`torenKlepLaag`, reden "Boven deze bak staat een andere bak", remedie "Zet de klep op de bovenste bak"). (b) **Lade onderin** (27.15): een lade in een cel van de onderste bak, als die bak in helft A zit, door de lange wand die niet tegen de toren zit (bij de scharnierhoek achter: voor). De lade ligt onder een dichte bovenkant of een tussenbodem (LC2) en opent pas als helft B open is (RP3, fase 3). Geweigerd, met reden en remedie: een lade in een wand tegen de toren of in de korte vrije wand, waar de baan onder bak 2 door loopt (`torenLadeWand`, reden "Deze wand is dicht of de lade schuift onder de volgende bak", remedie "Zet de lade aan de open kant"); een lade in een andere bak dan de onderste, of in de onderste bak als die in helft B zit (`torenLadeLaag`, reden "Een lade kan alleen in de onderste bak van de vaste helft", remedie "Zet de lade in bak 1 en bak 1 in helft A"); een knop of een frontplaat op die lade (`torenLadeGreep`, reden "De wand van de andere helft staat 1,1 voor de lade", remedie "Kies een lusje of een halve maan"). LC6 geldt: de lade is ten minste 15 hoog; dat past vanaf hb = 22 met een dichte bovenkant en vanaf hb = 41 met een open niveau erboven. (c) **De rest** van H27 geldt per bak, binnen de vrije hoogte. De vrije hoogte boven een bak is de afstand tot de eerstvolgende hogere bak in dezelfde helft; is die er niet, dan tot het dak (vb) of, bij een deksel, onbeperkt (het deksel is af). Bij de standaardverdeling (oneven lagen in helft A, even in helft B) is dat hb + 2v′. Een losse bak, een plateau of een inzet die daar niet uit kan, wordt geweigerd (`torenVrijeHoogte`, reden "Boven deze bak is te weinig ruimte om dit uit te nemen", remedie bij een deksel "Zet dit in de bovenste bak", bij een dak "Kies een deksel in plaats van een dak"). De regel "alleen de onderste bak" en "alleen de bovenste bak" komt uit het bouwplan (G20), niet uit de bouw. Zie V522 en V523. Voorbeeld: (a) BT-e, klep op bak 2 met het scharnier achter: klep 116,5 × 114,5 (119,1 − 2 − 0,4 = 116,7 → 116,5; 119,1 − 3 − 1 − 0,4 = 114,7 → 114,5), deksteunen 59,8 − 0,5 − 2,4 − 0,2 = 56,7 → 56,5. BT-a, klep op bak 5: de vrije hoogte is 1,7 op 107,5 diep, dus 0,9°: geweigerd. (b) BT-e, lade voor in bak 1 onder een dichte bovenkant: deksteun 56,5; het ladevak 114,3 breed en 56,7 hoog, D = 121,5; lade 112,5 × 55 × 119,5. BT-a (hb 30): deksteun 24,5; lade 105,5 × 23 × 112,5. Onder een dichte bovenkant is de strook boven de opening bij elke bakhoogte 3 (< 8): de voorwand van bak 1 is dan helemaal opening, bij BT-a en bij BT-e. (c) BT-a, een losse bak in bak 2 (binnen 105,5 × 105,5 × 24,5): hij moet 26,5 + 12 = 38,5 omhoog; vrij is 30 + 2 = 32: geweigerd. |
| TO3 | **Gelijkheid** (F10a, MA3, MT11). Een toren zonder modules geeft dezelfde uitvoer als de Bakkentoren met dezelfde invoer: de kartonstuklijst, de bekledingsvlakken, de blokken, de buitenmaat, de afgeleide maten, de scharnieren, de sluiting, de lagen, de segmenten en de volgorde van de stappen. Niet gelijk: de beelden en de zinnen van de handleiding en de letters op het snijvel (de toren is `herzien`, de Bakkentoren niet tot ronde 0.9.6). De kaart Bakkentoren verandert niet (G22). Een test bewijst het op BT-a, BT-e en BT-f, zoals MA3. Zie V524. Voorbeeld: BT-a als toren: WL 122 × 160 (2×), WK 118 × 160 (2×), DD 117 × 117 (4×), A 112,5 × 112,5 (5×), B 116,5 × 30 (10×), C 112,5 × 30 (10×); buitenmaat 122 × 122 × 160. |

**Zwenkniveaus (ZN).** De schets staat in `docs/0.9.6/schets/zwenkniveaus.svg`.

| # | Regel |
| --- | --- |
| ZN1 | **Zwenkniveaus** (F10a, I7, K17 van het bouwplan). Een nieuwe basis `zwenk`: een doos (H11.1, invoer Li, Wi, Hi) met twee bakken erop, links en rechts. Elke bak is een romp (RP1). De bakken zijn samen zo lang en precies zo breed als de doos, zodat de armen vlak liggen: Wi van de bak = Wi van de doos; Li van de bak = (de beklede lengte van de doos − c) ÷ 2 − 2p − 2t, naar beneden op 0,5; de hoogte hb van de bak (karton: de wand B) is invoer, standaard 40. Elke bak hangt aan 4 armen: 2 op de voorwand en 2 op de achterwand. Samen 8 armen en 16 splitpennen. De doos heeft geen deksel, geen kast en geen sluiting; een klep of dekseltje op een zwenkbak mag (27.16). De voor- en achterwand van de doos en van de bakken zijn dichte wanden (RP2): een lade, een deurtje of een vrij gat daar wordt geweigerd (`zwenkArmWand`, reden "Op deze wand draaien de armen", remedie "Kies de linker- of de rechterwand"). **Verduidelijking (V525):** K17 van het bouwplan zegt "op twee paar armen"; ZN1 van het bouwplan zegt "elke bak hangt aan twee paar armen". Dat laatste geldt: een bak die recht blijft, heeft aan elke kant twee armen nodig. Voorbeeld: de Zwenkdoos 240 × 150 × 60: bekleed 244,4 × 154,4 × 62,2; bak: Li = (244,4 − 1) ÷ 2 − 4,4 = 117,3 → 117, Wi = 150; bekleed 121,4 × 154,4 × 40,2; de ruimte van de bak netto 116,6 × 149,6, Hr = 37,8; tussen de bakken 244,4 − 2 × 121,4 = 1,6 (c = 1 en 0,6 van het afronden). |
| ZN2 | **Armen en draaipunten** (F10a). Een arm is 3 lagen grijsbord op elkaar gelijmd (3 × t = 6 dik; de lagen volgen de gestapelde lagen van het plateau in 27.27), 15 breed, bekleed. In de stuklijst: 3 platen per arm. De arm draait om een splitpen in de wand van de doos en om een splitpen in de wand van de bak. De draaipunten: in de doos 20 onder de rand, in de bak 20 boven zijn onderkant; de hoogte ertussen is dus 40. De bak rust open zo ver op de rand van de doos dat de kopwand hem draagt: ten minste ts + 2 = 4,4 (de eindstop). De armlengte (hart op hart) = √(40² + ((de bak − 4,4) ÷ 2)²), naar beneden op 0,5. De bak gaat van dicht naar open over een boog, blijft recht en komt op dezelfde hoogte uit; hij gaat halverwege (de armlengte − 40) omhoog. De twee armen van een paar liggen in één vlak, e uit elkaar; e × sin(de beginhoek) ≥ 15 + 1, e naar boven op 0,5. Elk draaipunt ligt ten minste 12 van een rand. Kaders, met reden en remedie: de doos is te kort als het verste draaipunt van de bak niet 12 van zijn eind blijft (`zwenkLengte`, reden "De armen passen niet op de bak", remedie "Maak de doos langer"); de bak is te laag als hb < 20 + 12 = 32, en de doos is te laag als Hi + t + p < 32 (beide `zwenkHoogte`, reden "De draaipunten passen niet in de wand", remedie "Maak de bak of de doos hoger"). De plaat van een arm = (de armlengte + 15) × 15. Zie V526–V528. Voorbeeld: de Zwenkdoos: armlengte √(1600 + 58,5²) = 70,87 → 70,5; de bak gaat 2 × √(70,5² − 40²) = 116,1 opzij en rust 121,4 − 116,1 = 5,3 op de rand; de beginhoek is 34,6°, de draai 110,9°; halverwege 30,5 omhoog; e = 16 ÷ sin 34,6° = 28,2 → 28,5; de draaipunten in de doos op 12 en 40,5 van de kopwand, in de bak (dicht) op 70,05 en 98,55 van zijn buiteneind (≤ 121,4 − 12 = 109,4); armplaat 85,5 × 15, 24 stuks. De kleinste doos is 177,5 lang. |
| ZN3 | **Splitpen en spel** (F10a). Een gat voor een splitpen heeft de doorsnee van de splitpen + 0,5. Te strak is stroef (de bronnen van de brainstorm 0.8.5). De doorsnee van de splitpen is invoer, standaard 4: het gat is 4,5. De lengte van de splitpen = de arm (3t + 2p) + de wand (t + 2p) + 6 om te spreiden, naar boven op 1. De splitpennen staan in de stuklijst onder Hulpmiddelen: 16 stuks, met doorsnee en lengte. De gaten gaan door het beklede bord (prikken, niet snijden). De benen liggen binnen plat tegen de wand, onder het binnenpapier (zoals het lusje, LT4): eerst buiten bekleden, dan de armen met de splitpennen, dan binnen bekleden. De buitenmaat van de doos telt de armen en de koppen mee: per kant 3t + 2p + 1,5. Zie V529. Voorbeeld: splitpen 4: gat 4,5; lengte 6,4 + 2,4 + 6 = 14,8 → 15; "Splitpen 4 × 15, 16 stuks"; de Zwenkdoos is buiten 154,4 + 2 × 7,9 = 170,2 breed. |
| ZN4 | **Beweging en botsing** (F10a, MT54). De arm is een scharnier; de bak is zijn kind met de tegengestelde hoek (`recht`, RP3). Zo blijft de bak in elke stand recht, in de kern en in 3D. KB5 (RP4) controleert de baan van elke bak apart en van beide samen, de armen van een paar tegen elkaar, en de eindstand met de doos open. Een test controleert bij elke stand dat de bak recht ligt en dat zijn onderkant in de dichte en in de open stand op de rand van de doos ligt. Nieuwe tekens in de tekening (W17, akkoord bij STOP 1; gebouwd in stap F, V624): het draaipunt (een stip met een ring) en een inzet met de doorsnede arm, wand en splitpen. De boogpijl bestaat al. Zie V530. Voorbeeld: de Zwenkdoos, de linker bak: bij 34,6° (dicht) 0 opzij en 0 omhoog; bij 90° 58,05 opzij en 30,5 omhoog; bij 145,4° (open) 116,1 opzij en 0 omhoog; de afstand tussen de twee armen is het kleinst in de dichte en de open stand: 28,5 × sin 34,6° = 16,2 (≥ 16). |

**Ladetoren (LO).** De schets staat in `docs/0.9.6/schets/ladetoren.svg`. In welke volgorde een romp bekleed wordt (V544, V597, V618, V623, V625), staat in `docs/0.9.6/schets/ladetoren-bekleden.svg`.

| # | Regel |
| --- | --- |
| LO1 | **Ladetoren** (F10a, I9, H18.1). Een nieuwe basis `ladetoren`, naar de afbeelding van de gebruiker: een vast **middendeel** met twee **rompen** met lades. De rompen scharnieren als deuren aan de twee voorranden van het middendeel. Dicht staan zij vóór het middendeel, met de ladefronten naar elkaar; open staan zij links en rechts ernaast, met de lades naar voren. De invoer: Li, Wi en Hi van één romp (de breedte van het front, de diepte en de hoogte van binnen) en de diepte Dm van het middendeel (standaard 60). De twee rompen hebben dezelfde maten en zijn elkaars spiegelbeeld; elk is een romp van RP1 (`modulair.ruimte` is de linker romp). Het middendeel is een bak (H11.1) op zijn kant, open naar voren: zijn bodem is de achterwand. Maten: de naad tussen de rompen (V623) is 0 als niets voor hun voorrand uitsteekt: de beklede rompen sluiten dan tegen elkaar. Een halve maan steekt niet uit. Een lusje zonder frontplaat ook niet: het front van die lade ligt 1 terug achter de voorrand van de romp (een lusje 0,6, naar boven op 0,5) en de lade is evenveel korter; het lusje hangt in die ruimte. Dat lusje is korter dan de 80 van LT5: dicht blijft het op zijn eigen front, ten minste 1 boven de onderrand (V623 (8)). Wat wel uitsteekt, telt aan beide kanten: 2 × de frontplaat (haar dikte + 2p) met een halve maan; 2 × (de frontplaat + 0,6) met een lusje erop; 2 × 0,6 bij het lipje van een deurtje; en 2 × wat uitsteekt + 1 bij een knop (zijn hoogte + p) of een etiketvak (1 + 2p), met de frontplaat als zij er is. De grootste telt voor het geheel: één knop is genoeg. Is de voorwand van een romp een volle opening voor lades, dan lopen haar wanden C door tot de voorrand (t langer), zodat ook de wanden van de rompen tegen elkaar sluiten; ontbreekt de voorwand helemaal, dan is ook A t dieper. Ligt boven die lade een vast dek (DK1) zonder strook WB ervoor, dan loopt ook het dek door tot de voorrand (het karton p erachter), zoals de bovenste ladeplank boven meer lades. Een strook boven of onder de opening (WB, WO) ligt tussen de wanden C (2t korter). De breedte van het middendeel (karton) = 2 × de beklede diepte van een romp + de naad − 2p, naar boven op 0,5; zijn hoogte = de hoogte van de romp (karton). Tussen het middendeel en de dichte rompen ligt c = 1. De as van een romp ligt op de voorrand van het middendeel. De scharnieren volgen de deuren van D2 (BB15, BB16): per romp een buitenstrook van linnen (2 × 10 + t) × (de hoogte − 4) en een binnenstrook 2 × 10 × (de hoogte − 4). In het middendeel kan onderin één lade (H11.4, H11.5); de nis erboven is leeg. Een sluiting over de naad is een keuze: geen (standaard) of pen en lus (H13). **Verschil met het bouwplan (V531):** het bouwplan zegt "twee rompen met lades, die met linnen om een middendeel scharnieren"; naar de afbeelding is het middendeel een vaste, open kast, met de rompen als deuren aan zijn voorranden. Voorbeeld: de Ladetoren: romp karton 104 × 84 × 134, bekleed 104,4 × 84,4 × 134,2; met lusjes is de naad van de formule 0; middendeel 2 × 84,4 + 0 − 0,4 = 168,4 → 168,5 breed, 60 diep, 134 hoog: A 164,5 × 130, B 168,5 × 60 (2×), C 130 × 60 (2×); bekleed 168,9 breed, dus de naad is 0,1; dicht 168,9 × 165,6 × 134,4 (diep 60,2 + 1 + 104,4; het middendeel is bekleed 134,4 hoog, de rompen 134,2); open 168,9 + 2 × (104,4 + 1) = 379,7 breed; linnen buiten 22 × 130 en binnen 20 × 130, elk 2×. Met 5 lades per romp heeft een romp A 100 × 82, B 104 × 134 (1×) en C 82 × 134 (2×). Met een knop van 10: naad 2 × 10,2 + 1 = 21,4; met een frontplaat van 3 en een halve maan: 2 × 3,4 = 6,8; met een lusje erop: 2 × (3,4 + 0,6) = 8; met een knop van 10 erop: 2 × (3,4 + 10,2) + 1 = 28,2. |
| LO2 | **Lades en beweging** (F10a, 27.15, 27.29). De lades van een romp zitten aan de voorkant: de kant die dicht naar de naad wijst. Zij volgen 27.15 en de lades boven elkaar van 27.29, met een vrij aantal per vak (LO3). De andere drie wanden van een romp zijn dichte wanden (RP2): de wand tegen het middendeel, de wand met het scharnier en de wand die dicht de voorkant van de toren is (`ladeTorenWand`, reden "Deze wand is dicht bij de ladetoren", remedie "Zet de lade aan de voorkant"). Een romp draait 90° open (ten hoogste 110°, zoals de deuren van D2). Een lade schuift pas als haar romp open is, in de assen van de romp (`inScharnier`, RP3). KB5 (RP4) toetst: elke romp apart, beide samen, en beide open met alle lades uit; dichte lades tellen mee met hun frontplaat en greep. De handleiding bouwt de romp één keer (× 2, RP5) als beide dezelfde inhoud hebben. **Verschil met het bouwplan (V532):** het bouwplan zegt "de scharnieren volgen het deurtje"; dat is een deurtje in een opening van dezelfde wand. De romp is een deur van D2. Voorbeeld: de Ladetoren, 3 lades voor per romp, niveaus 44, 44 en de rest: het ladevak 41,5; lades 98 × 40 × 79 (99,6 + 0,4 − 1,8 = 98,2 → 98; 82 − 1,8 − 1 = 79,2 → 79; de 1 is het front terug, LO1), 6 stuks; ladeplanken en bovenplaat 99,5 × 81,5, 6 stuks. Een lade in de wand tegen het middendeel: geweigerd. |
| LO3 | **Een vrij aantal lades boven elkaar** (F10a, 27.29; besluit van de gebruiker bij STOP 1). In elke modulaire doos, dus ook in een romp van de ladetoren, mogen in één vak 2 of meer lades boven elkaar aan dezelfde kant staan; "2 of 3" in 27.29 vervalt. Alles van de lades boven elkaar in 27.29 blijft gelden: opeenvolgende niveaus, elk een volle opening, een ladeplank tussen twee lades, een bovenplaat boven de bovenste. Het kader "ten hoogste 3 niveaus per vak" (MA8 d) blijft voor al het andere: de niveaus van één reeks lades boven elkaar tellen daarin samen als één niveau. Het aantal wordt begrensd door de hoogte: elke lade is ten minste 15 hoog (LC6); de kleinste hoogte van een niveau (18,2, 27.9) geldt niet voor een niveau van een reeks lades (V548). De gelijkheid met de Ladekast (27.29) geldt voor elk aantal voor de lades, de lengte en de breedte; de hoogte is 0,1 per lade lager, omdat de beklede ladeplank 2,4 dik is en de plaat van de Ladekast 2,5 telt (V549). Een oud ontwerp verandert niet (G22). Het gereedschap Niveau weigert een vierde niveau nog steeds als het geen lade van de reeks wordt; het gereedschap Lade "boven elkaar" voegt het niveau en de lade in één stap toe. Zie V546. Voorbeeld: de Ladetoren met 5 lades per romp (zoals de afbeelding), niveaus 26, 26, 26, 26 en de rest: het ladevak 26 − 2,4 = 23,6 → 23,5; lades 98 × 22 × 79 (23,5 − 1,4 = 22,1 → 22; 1 korter, LO1), 4 per romp, en de bovenste in de rest (cel 26, lade 98 × 24,5 × 79); samen 10 lades, 8 ladeplanken en 2 bovenplaten van 99,5 × 81,5. Zes lades van 15 vragen niveaus van ten minste 19: 15 + 1,4 = 16,4 → ladevak 16,5; 16,5 + 2,4 = 18,9 → 19. |

**Eigen modules (EG).**

| # | Regel |
| --- | --- |
| EG1 | **Bewaren** (F10a, K19 van het bouwplan). In het venster Opbouw: "Bewaar als module…". De app bewaart één cel met haar inhoud in de bibliotheek "Eigen modules", met een naam. Mee gaan: de module (losse bak, lade, inzet, plateau), het dek, het deurtje, de gaten, de eigen ruimte van de cel met alles erin, het voorwerp van een uitsnede, de eigen dikten, de vulling van een dek (SI1), het etiketvak van een lade (SI3), en een kopie van het vouwkarton van een inzet. Niet mee gaan: de hoogte en de drager van het niveau en het etiketvak op een wand van het vak (die horen bij het vak), het papier, de looprichting, het tegenkasjeren, het voorwerp van het vak en de keuze "de maat van het voorwerp". De app meldt bij het bewaren wat niet meegaat (`moduleNietMee`). De module onthoudt de netto maat van haar cel. Zie V533. Voorbeeld: de Naaidoos, de cel "0.0.1" (118,6 × 149,6 × 52,1) met de losse bak met lussen: de module "Bak met lussen" bewaart de bak en zijn ruimte, en de maat 118,6 × 149,6 × 52,1; de drager (kort) van niveau 2 gaat niet mee; niveau 2 heeft geen eigen hoogte (het is de rest boven niveau 1 van 48). |
| EG2 | **Plaatsen** (F10a, MR22, ME1). De gebruiker kiest een module in de bibliotheek en klikt op een lege cel; de geest toont de uitkomst (zoals elk gereedschap). De app speelt de bestaande gereedschappen na op een kopie, in een vaste volgorde: module of deurtje, het kale dek, de eigen ruimte, haar losse wanden, de niveaus en bakjes, de vrije gaten, daarna de details (venster, magneet, spiegel, klepstop, greep, dikte, vulling, etiketvak van een lade). Een lade houdt de kant die zij had: is die wand in de nieuwe cel geen buitenwand, dan weigert de app en wisselt hij de kant niet stil. Zo gelden alle kaders en weigeringen van H27 vanzelf. Afgeleide maten volgen de nieuwe cel; een vastgezette maat blijft. Past iets niet, dan weigert de app de hele module met de reden en de remedie van het gereedschap dat weigerde; niets verandert stil. Een cel die niet leeg is: geweigerd (`moduleCelVol`, reden "In deze cel zit al iets", remedie "Maak de cel eerst leeg"). Ongedaan maken zet de cel in één stap terug. **Verschil met het bouwplan (V534):** het bouwplan zegt "slepen"; nergens in de app wordt gesleept vanuit een venster. Klikken met de geest is de bestaande weg. Voorbeeld: "Bak met lussen" in de enige cel van de Lege basisdoos (199,6 × 129,6 × 69,8): de bak wordt binnen 193 × 123 × 66,5 (199,6 − 6,4 = 193,2 → 193; 129,6 − 6,4 = 123,2 → 123; 69,8 − 3,2 = 66,6 → 66,5). Een module met een lade voor in een cel die de voorwand niet raakt: geweigerd met de reden van de lade (LC1 a; MR26). |
| EG3 | **Opslag** (F10a, 26.1). De bibliotheek staat in `Documenten\Bound\Boxbuilder\Modules\modules.json`, naast de papierbibliotheek (PB2), met een versienummer. Export en import als JSON, per module of alles. Een module die niet te lezen is, wordt overgeslagen met een melding; de rest blijft. Een ontwerp bewaart een kopie van de module in zijn eigen boom, geen verwijzing: het bestand `.boxbuilder` krijgt voor de eigen modules geen nieuw veld. Het schema van een cel is hetzelfde voor een ontwerp en een module (één schema in `kern/bestand.ts`, met dezelfde melding over onbekende velden). **Verschil met het bouwplan (V535):** het bouwplan zegt "in de instellingen van de app, zoals de papierbibliotheek"; de papierbibliotheek staat in een map in Documenten. Voorbeeld: `modules.json` met versie 1 en 2 modules; de tweede is kapot: de app toont 1 module en de melding "1 module is niet gelezen" (`moduleNietGelezen`). |

**Sierkeuzes (SI).** De schets staat in `docs/0.9.6/schets/sierkeuzes.svg`.

| # | Regel |
| --- | --- |
| SI1 | **Gevuld deksel** (F11b, I11, K16 van het bouwplan). Een klep, een dekseltje of het deksel van de basis bak kan gevuld zijn: een laag vulling (vilt of watten, standaard 3 dik, 1 tot en met 5) op de plaat, onder het buitenpapier. De vulling ligt 5 binnen de rand van de plaat en bij een klep 10 vrij van de scharnierrand. Het buitenvel is rondom de dikte van de vulling groter: vel = de plaat + 2 × (de omslag + de vulling). Bij het deksel van de basis bak schuiven de vouwlijnen van het kruisvel de dikte van de vulling op. De vulling telt mee in de hoogte: een gevuld dekseltje of een gevulde klep ligt de dikte van de vulling lager (zoals een knop onder een deksel, KP8), en de controles op botsing en buitenmaat rekenen met plaat plus vulling. Geweigerd, met reden en remedie: een knop op een gevuld dek (`vullingGreep`, reden "Een knop houdt niet in de vulling", remedie "Kies een lipje"); een venster in een gevuld dek (`vullingVenster`, reden "Een venster kan niet door de vulling", remedie "Haal het venster of de vulling weg"); een vulling op een vast dek, een valse bodem of een schuifdeksel (`vullingDek`, reden "Dit dek kan niet gevuld worden", remedie "Kies een klep of een dekseltje"). Een lipje, een magneet, een klepstop en een acrylspiegel aan de binnenkant mogen. De handleiding krijgt een eigen zin voor het drogen: zonder gewicht. Het deksel K3 van de basis scharnier en magneet wordt in deze ronde niet gevuld: zijn buitenkant is één stuk linnen met de rug (H2.1). **Verschil met het bouwplan (V536):** het bouwplan noemt "het deksel van de basisdoos" zonder onderscheid. Voorbeeld: de klep van TO2 (116,5 × 114,5, omslag 15) met vulling 3: vulling 106,5 × 99,5 (116,5 − 10; 114,5 − 5 − 10); vel 152,5 × 150,5 (zonder vulling 146,5 × 144,5); de klep ligt 3 lager: de deksteunen 56,5 − 3 = 53,5. |
| SI2 | **Voetjes** (F11b, I11). 4 voetjes onder de doos, op 10 van elke hoek van de buitenmaat van de onderkant (karton): blokjes van grijsbord (3 lagen van t op elkaar, 10 × 10, bekleed met een strook om de vier zijden) of gekochte voetjes (een hulpmiddel, met doorsnee en hoogte als invoer). De onderkant is de bak (de bodem A met de wanden) bij de basis bak en zwenk, en de kastplaat K1 bij scharnier en magneet. Bij de basis toren en ladetoren draaien helften of rompen over de tafel: voetjes worden daar in deze ronde geweigerd (`voetjesBasis`, reden "De helften of rompen van deze doos draaien over de tafel", remedie "Kies voetjes bij een andere basis"). De voetjes komen ná het bekleden van de buitenkant en vóór het passen van losse delen, met een mal voor de plaats (GV3). De buitenmaat en de 3D-weergave tellen de voetjes mee: de doos staat op de voetjes, niet op de tafel. De code van het blokje in de stuklijst is VJ (vrij). De controle "het werkstuk rust op een vlak" (BC31) telt de voetjes mee, ook gekochte; haar grens wordt niet ruimer. Geweigerd: voetjes onder een doos korter of smaller dan 4 × 10 (het blokje; een gekocht voetje: 2 × (10 + de doorsnee), V558) (`voetjesKlein`, reden "De onderkant is te klein voor vier voetjes", remedie "Maak de doos groter of laat de voetjes weg"). Zie V537. Voorbeeld: de Lege basisdoos (onderkant 204 × 134): 4 voetjes met hun hoek op (10, 10), (184, 10), (10, 114) en (184, 114); VJ 10 × 10, 12 plaatjes; de doos wordt 3 × 2 = 6 hoger: buiten 72 + 6 = 78 (karton). |
| SI3 | **Etiketvak** (F11b, I11). Een verdiept vak op de buitenkant van een wand of van een frontplaat: een dun bord (1 dik) met een venster, op de wand gelijmd en bekleed zoals de frontplaat van 27.29 (apart bekleed, omslag 12 maar nooit breder dan de rand van het bord (V610), het papier in het venster omgeslagen). Standaard: venster 40 × 15, het bord rondom 15 groter. Het etiket schuift van boven achter het bord: het bord is op drie randen gelijmd, de bovenrand blijft open. Plaats: midden op de wand; op een frontplaat links van de greep, 2 ervan af; of een eigen x en y. Het bord blijft 2 binnen de rand van zijn wand of frontplaat, en ten minste 2 van een opening, een andere frontplaat, een greep of de rand van een deksel (MR28). Geweigerd, met reden en remedie: een etiketvak dat niet past (`etiketPast`, reden "Het etiketvak past niet op deze wand", remedie "Kies een kleiner etiketvak of een andere wand"); op een wand waar een voorklep, een kastplaat of een arm voor ligt (`etiketBedekt`, reden "Voor deze wand ligt een ander deel", remedie "Kies een andere wand"); op een ladefront zonder frontplaat (`etiketFront`, reden "Het front ligt in de opening en het bord van 1,4 zou klemmen", remedie "Kies een frontplaat"). Het venster mag kleiner zijn dan dat van een dek (30.3): ten minste 10 × 10. **Verschil met het bouwplan (V538):** het bouwplan zegt "bekleed zoals het bed"; het bord ligt óp de wand, zoals de frontplaat. Voorbeeld: de Lege basisdoos, de voorwand B 204 × 72: bord 70 × 45 × 1 (40 + 30; 15 + 30), van x 67 tot 137 en van y 13,5 tot 58,5; vel 94 × 69 (omslag 12). Op de frontplaat van de Sieradendoos (264 × 44): 45 past niet binnen 44 − 2 × 2: geweigerd; met een venster van 40 × 10 (bord 70 × 40): past: 40 hoog (44 − 2 × 2) en links van het lusje, van x 57 tot 127 (het lusje ligt van 129 tot 135). |

**Raakvlakken met 0.9.5** (de overdracht, hoofdstuk 3; elk een besluit in 27.32): één ruimte tegen meer rompen (V515), de stille terugval op de Scharnierdoos (V517), gekoppelde scharnieren, schuiven na draaien en de volgorde van openen (V518, V519), de handleiding met één doos (V520), wisselen van basis (V521), de klep onder het dak en de lade onderin (V522, V523), de gelijkheid met de Bakkentoren (V524), de eindstop en de armen van de zwenkbak (V525–V530), het middendeel van de ladetoren (V531, V532), wat bij een eigen module hoort en waar zij staat (V533–V535), de platen van een gevuld deksel (V536), voetjes en de buitenmaat (V537), het etiketvak (V538), de matrix (V539), de fouten in de documenten (V540), de omvang van de ronde (V541), het woord romp (V543), het bekleden van een romp met een ladeopening en een scharnier (V544) en de bekende fouten in het papier rond een ladeopening (V545). De open punten van 0.9.5 (`docs/status/0.9.5-lades.md`, "Open") horen bij ronde 0.9.6 (versie 0.9.7) en worden in deze ronde niet hersteld.

**Gegevensmodel 0.9.6 (G21).** Elk nieuw veld is optioneel; een bestand zonder deze velden opent zoals in 0.9.5. Een bestand met een veld dat de app niet kent, opent met een melding en zonder het veld (G21). De basis is een lijst met vaste waarden: een bestand met een nieuwe basis opent niet in 0.9.5. Zie V542.

| Veld | Nu (0.9.5) | 0.9.6 | Regel |
| --- | --- | --- | --- |
| `Modulair.basis` | bak, scharnier, magneet | + toren, zwenk, ladetoren | TO1, ZN1, LO1 |
| `Modulair.rompen` | – | nieuw, optioneel: per naam een romp met een `ruimte` | RP1 |
| Pad en segment | "rij.vak.niveau", delen met een schuine streep; segment "bak" | + een naam en een tilde vóór de eerste stap; het segment is de naam; het segment van de eerste romp is `laag1` bij de toren en blijft "bak" bij de andere basissen | RP1 |
| Invoer van de toren | – (template Bakkentoren: Ab, Db, n, …) | dezelfde parameters, bij de template modulair met de basis toren | TO1 |
| `Modulair.zwenk` | – | nieuw, optioneel: de hoogte van de bakken, de doorsnee van de splitpen | ZN1–ZN3 |
| `Modulair.ladetoren` | – | nieuw, optioneel: de diepte van het middendeel, de lade onderin, de sluiting | LO1 |
| Beweging (kern, niet in het bestand) | scharnier met `ouder`, `volgorde`, `module`; lade met `naDeksel`, `naBak` | + `fase`, `inScharnier`, `recht` | RP3 |
| `Dek.vulling`, `Modulair.vulling` | – | nieuw, optioneel: de dikte (standaard 3) | SI1 |
| `Modulair.voetjes` | – | nieuw, optioneel: blokjes of gekocht, met de maat | SI2 |
| `Niveau.etiketvak`, `Lade.etiketvak` | – | nieuw, optioneel: de kant, het venster, de rand, de plaats | SI3 |
| Eigen modules | – | geen veld in het ontwerp; een eigen bestand `modules.json` (versie 1) | EG1–EG3 |
| `kern/bestand.ts` (zod) | het schema van 0.9.5 | + de velden hierboven; het schema van een cel krijgt een naam en wordt gedeeld met de eigen modules | G21, EG3 |
| Meldingen en weigeringen | – | + de weigeringen `basisRompen` (RP6), `torenKlepDak`, `torenKlepLaag`, `torenLadeWand`, `torenLadeLaag`, `torenLadeGreep`, `torenVrijeHoogte` (TO2), `zwenkArmWand`, `zwenkLengte`, `zwenkHoogte` (ZN1, ZN2), `ladeTorenWand` (LO2), `moduleCelVol` (EG2), `vullingGreep`, `vullingVenster`, `vullingDek` (SI1), `voetjesBasis`, `voetjesKlein` (SI2), `etiketPast`, `etiketBedekt`, `etiketFront` (SI3), elk met reden en remedie (AR10); en de meldingen `basisMaat` (RP6), `moduleNietMee` (EG1), `moduleNietGelezen` (EG3) | 27.31 |

### 27.32 Besluiten 0.9.6

**Besluiten 0.9.6** (bouwplan 0.9, ronde 0.9.5, W6). Elk besluit is eerst voorlopig en staat ook in de tabel "Voorlopig" van `docs/status/0.9.6-vormen.md`, met de stap. STOP 1 (23 december 2026): "Alles akkoord behalve 2": V514–V545 zijn akkoord, met één wijziging: het aantal lades boven elkaar is vrij (V546, in plaats van "2 of 3" in V532). De gebruiker gaf daarbij toestemming om de grens van de snelheidstest voor dozen met veel lades zelf te verruimen (V547).

| # | Besluit 0.9.6 | Getal | Regel |
| --- | --- | --- | --- |
| V514 | Stap B; akkoord bij STOP 1. Namen: een romp is een deel met een eigen ruimte; het voorvoegsel RP is nieuw en vrij (het stond niet in de lijst van G25; het bouwplan krijgt het erbij). "K14" en "K23" bij de zwenkniveaus zijn bronnen van de brainstorm 0.8.5. De splitpen is de splitpen van de boekbinder (ronde kop, twee platte benen). | – | RP1, ZN3 |
| V515 | Stap B; akkoord bij STOP 1; raakvlak één ruimte, meer rompen. Het gegevensmodel: `modulair.ruimte` blijft de eerste romp; de andere staan in het optionele veld `modulair.rompen`, per naam. Het pad krijgt de naam en een tilde vóór de eerste stap (de dubbele punt en de punt scheiden al andere dingen in de code); het segment is de naam; bij de toren heet de eerste romp `laag1`. Een romp die ontbreekt, is leeg. Niet gekozen: elke torenbak als losse bak in een cel (2 tot 12 lagen tegen 3 niveaus; een losse bak is uitneembaar, een torenbak gelijmd). Ronde 0.9.6 kan de Bakkentoren hierop omzetten: zijn segmenten heten al `laag1` … `laagN`. | tilde | RP1 |
| V516 | Stap B; akkoord bij STOP 1. **Verschil met het bouwplan (E2):** het bouwplan zegt bij de toren "elke bak is een cel"; een bak is een romp met een ruimte en cellen (MA4). | – | TO1 |
| V517 | Stap B; akkoord bij STOP 1; raakvlak stille terugval. Eerst, zonder nieuwe functie: één tabel per basis, zodat elke keuze op de basis volledig is; alle oude hashes gelijk. Dit is de eerste commit van stap C. | 11 plaatsen | RP2 |
| V518 | Stap B; akkoord bij STOP 1; raakvlak schuiven na draaien en volgorde van openen. Drie optionele velden op de berekende beweging (`fase`, `inScharnier`, `recht`); niet in het bestand; een ontwerp zonder deze velden loopt door de oude code. Elk blok in ten hoogste één scharnier. | 3 velden | RP3 |
| V519 | Stap B; akkoord bij STOP 1; raakvlak botsing. Een eigen controle KB5 voor de nieuwe basissen: de baan in de ruimte, stap ten hoogste 1 mm voor het verste punt; raken is geen botsen. De grens wordt in stap C gemeten en met een eigen besluit vastgelegd. De oude ontwerpen lopen er niet door; geen grens wordt ruimer. Eerst drie rode tests. | 1 mm | RP4 |
| V520 | Stap B; akkoord bij STOP 1; raakvlak handleiding. Elke stap noemt de romp; gelijke rompen samen (× n); een romp met eigen inhoud is een eigen soort. | – | RP5 |
| V521 | Stap B; akkoord bij STOP 1; raakvlak wisselen van basis. De inhoud gaat naar de eerste romp; terug weigert de app zolang andere rompen inhoud hebben; toren en ladetoren krijgen hun standaardmaten met een melding, de basis zwenk houdt Li, Wi en Hi; een kader dat daarna breekt, wordt gemeld en houdt het wisselen niet tegen (MR22). | – | RP6 |
| V522 | Stap B; akkoord bij STOP 1; raakvlak klep onder het dak. Een klep of dekseltje alleen op de bovenste bak en alleen met een deksel; met een dak geweigerd. Niet gebouwd: een klep met een grote afstand vb, en een klep op een vak dat open naast het dak ligt. | 0,9° | TO2 |
| V523 | Stap B; akkoord bij STOP 1; raakvlak lade onderin. De lade zit in een cel van de onderste bak (helft A), door de vrije lange wand, onder een dichte bovenkant of tussenbodem; zij opent na helft B. De andere keuze (de mockup van 0.8.5): de lade vervangt de onderste bak, onder een dekplaat aan helft A. Onder een dichte bovenkant vervalt de strook boven de opening bij elke bakhoogte en heeft bak 1 drie wanden; met een tussenbodem en een open niveau erboven blijft er een strook. | hb ≥ 22; 41 | TO2 |
| V524 | Stap B; akkoord bij STOP 1; raakvlak gelijkheid. TO3 vergelijkt karton, vlakken, blokken, buitenmaat, afgeleide maten, scharnieren, sluiting, lagen, segmenten en de volgorde van de stappen; niet de beelden, de zinnen en de letters op het snijvel. De kaart Bakkentoren verandert niet. | 10 | TO3 |
| V525 | Stap B; akkoord bij STOP 1; raakvlak aantal armen. Verduidelijking van K17 ("op twee paar armen"): 4 armen per bak, 8 in totaal, 16 splitpennen, zoals ZN1 van het bouwplan ("elke bak hangt aan twee paar armen"). De brainstorm (I7) toont scharnierende panelen boven een middenbak; het bouwplan kiest armen zonder middenbak: dat volg ik. | 8; 16 | ZN1 |
| V526 | Stap B; akkoord bij STOP 1; raakvlak eindstop. De bak rust open met zijn bodem op de kopwand van de doos (ten minste ts + 2); dat is de stop. De andere keuze: de bak helemaal naast de doos met een lint als stop (het bouwplan noemt het lint van 27.25 bij de zwenkniveaus). | 4,4 | ZN2 |
| V527 | Stap B; akkoord bij STOP 1. De draaipunten 20 onder de rand van de doos en 20 boven de onderkant van de bak; elk draaipunt ten minste 12 van een rand; de arm 15 breed, 3 lagen van t (de dikte van het ontwerp; geen eigen dikte per laag in deze ronde); rechte einden. De armlengte naar beneden op 0,5. | 20; 12; 15 | ZN2 |
| V528 | Stap B; akkoord bij STOP 1. De kaders van de zwenkdoos: de kleinste lengte volgt uit de armen (177,5 bij de standaard), de bak ten minste 32 hoog, de doos buiten ten minste 32 hoog; de bak is zo breed als de doos. | 177,5; 32 | ZN2 |
| V529 | Stap B; akkoord bij STOP 1; raakvlak splitpen. Doorsnee invoer (4), gat + 0,5, lengte berekend, 16 stuks onder Hulpmiddelen; de benen onder het binnenpapier; de buitenmaat telt armen en koppen mee (per kant 3t + 2p + 1,5). | 4; 4,5; 15; 7,9 | ZN3 |
| V530 | Stap B; akkoord bij STOP 1; raakvlak beweging. De hoek van de bak komt altijd uit die van de arm (`recht`). Nieuwe tekens (W17): de splitpen en een inzet met de doorsnede; de gebruiker gaf bij STOP 1 akkoord (vraag 17). Gebouwd in stap F (V624). | 2 tekens | ZN4 |
| V531 | Stap B; akkoord bij STOP 1; raakvlak middendeel. **Verschil met het bouwplan (E2):** naar de afbeelding van de gebruiker is het middendeel een vaste, open kast (een bak op zijn kant), met de rompen als deuren aan zijn voorranden; dicht staan de fronten naar elkaar. Een lade onderin het middendeel is een keuze; de nis is leeg. De sluiting: geen of pen en lus; de gekochte sluiting van de afbeelding is niet gebouwd. De naad was 2,2 (gebouwd 2,6); sinds V623 is zij met lusjes 0 (gebouwd 0,1). | Dm 60; naad 0 (gebouwd 0,1) | LO1 |
| V532 | Stap B; akkoord bij STOP 1; raakvlak scharnier en dichte wanden. **Verschil met het bouwplan (E2):** de scharnieren volgen de deuren van D2 (BB15, BB16), niet het deurtje. Lades alleen aan de voorkant van een romp; het aantal boven elkaar is vrij (V546; het voorstel was 2 of 3). De breedte van de buitenstrook is die van BB16 (22); de wanden liggen hier in één vlak met c ertussen (10 + 1 + 10 = 21): stap C legt de breedte vast. | 22 × 130; 20 × 130 | LO1, LO2 |
| V533 | Stap B; akkoord bij STOP 1; raakvlak wat bij een module hoort. Eén cel: module, dek, deurtje, gaten, eigen ruimte, voorwerp van een uitsnede, eigen dikten, kopie van het vouwkarton. Niet: hoogte en drager van het niveau, papier, looprichting, tegenkasjeren, het voorwerp van het vak, de maat van het voorwerp. | – | EG1 |
| V534 | Stap B; akkoord bij STOP 1; raakvlak slepen en vaste maten. **Verschil met het bouwplan (E2):** plaatsen door klikken met de geest, niet door slepen. Plaatsen speelt de gereedschappen na; alleen in een lege cel; vastgezette maten blijven; de eerste weigering geldt voor de hele module. | – | EG2 |
| V535 | Stap B; akkoord bij STOP 1; raakvlak opslag en schema. **Verschil met het bouwplan (E2):** de bibliotheek staat in een map in Documenten, zoals de papierbibliotheek werkelijk doet, met een versienummer; een kapotte module wist de rest niet; één schema voor ontwerp en module. | versie 1 | EG3 |
| V536 | Stap B; akkoord bij STOP 1; raakvlak gevuld deksel. **Verschil met het bouwplan (E2):** gevuld kan een klep, een dekseltje en het deksel van de basis bak; K3 niet in deze ronde (de andere keuze: een los kussen op dun bord op K3). Vulling 3, 5 binnen de rand, 10 vrij van het scharnier; het dek ligt de vulling lager; geen knop en geen venster; drogen zonder gewicht. | 3; 5; 10 | SI1 |
| V537 | Stap B; akkoord bij STOP 1; raakvlak voetjes. 4 voetjes op 10 van elke hoek; blokjes 3 lagen 10 × 10 (code VJ) of gekocht; na het bekleden van de buitenkant, met een mal; de buitenmaat, 3D en BC31 tellen ze mee; niet bij de basis toren en ladetoren. | 10; 6 | SI2 |
| V538 | Stap B; akkoord bij STOP 1; raakvlak etiketvak. **Verschil met het bouwplan (E2):** het patroon van de frontplaat, niet dat van het bed. Bord 1 dik, venster 40 × 15, rand 15; de bovenrand open, zodat het etiket te wisselen is; niet op een ladefront zonder frontplaat. | 40 × 15; 15 | SI3 |
| V539 | Stap B; akkoord bij STOP 1. De matrix krijgt per nieuwe basis een eigen groep (`toren-*`, `zwenk-*`, `ladetoren-*`) en een groep `sier-*`, paarsgewijs, met vierkante maten erbij. De nieuwe basissen komen niet als waarde in een oude as. | 4 groepen | 27.31 |
| V540 | Stap B; akkoord bij STOP 1. Fouten in de documenten, pas na akkoord rechtzetten, alleen de tekst: H17.5 en H17.7 volgen N28 (de helften binnen bekleden vóór het verlijmen van de bakken); H18.1 noemt de twee stroken van BB16; LC1 (c) krijgt de tekst van 27.29; in het bouwplan "K14, K23" als bronnen van de brainstorm en bij de toren "een ruimte" in plaats van "een cel". Geen kaart en geen hash verandert. | 5 teksten | 27.31 |
| V541 | Stap B; akkoord bij STOP 1. De omvang: de ronde bouwt in de volgorde RP2, RP1 en RP3, toren, ladetoren, zwenkniveaus, sierkeuzes, eigen modules. De andere keuze bij STOP 1: de ronde splitsen (eerst rompen, toren, ladetoren en sierkeuzes; zwenkniveaus en eigen modules in een eigen ronde). | – | 27.31 |
| V542 | Stap B; akkoord bij STOP 1. Het gegevensmodel 0.9.6: `rompen`, de drie nieuwe waarden van de basis, `zwenk`, `ladetoren`, `vulling`, `voetjes`, `etiketvak`; elk optioneel. Een nieuwe waarde van de basis is geen nieuw veld: een bestand met de basis toren opent niet in 0.9.5. | – | 27.31 |
| V543 | Stap B; akkoord bij STOP 1. Het woord romp: in de legenda is een romp "de vaste behuizing waarin een lade schuift" (H11.4, de bouwsteen romp). 27.31 gebruikt het ruimer: elk deel van de doos met een eigen ruimte. Voor de romp van de ladetoren valt dat samen; een torenbak en een zwenkbak zijn een romp in de ruime zin. De andere keuze: het woord "doosdeel" en het veld `doosdelen`. | – | RP1 |
| V544 | Stap B; akkoord bij STOP 1; raakvlak lade en scharnier in één romp. De romp van de ladetoren heeft een ladeopening (strook rondom, 27.29) én een scharnier onder het papier (stuk per stuk, zoals de deuren van D2). Voorstel: de linnen stroken eerst; daarna de romp buiten stuk per stuk, waarbij het stuk van de wand met het scharnier op de scharnierrand stopt en de voorkant met de ladeopeningen haar vel van 27.29 houdt. Stap E legt de volgorde en de maten vast met een eigen besluit, met een schets vooraf. (Vastgelegd in V596, V597 en V625; de schets is achteraf in stap F gemaakt: `docs/0.9.6/schets/ladetoren-bekleden.svg`.) | – | LO1 |
| V545 | Stap B; akkoord bij STOP 1; raakvlak bekende fouten in het papier. Drie open punten van de paginacontrole van 0.9.5 (de overlap in de opening, het bodemvel bij een strook boven de opening, de zijomslag breder dan de stijl) komen in elke romp met lades terug. Voorstel: herstellen in ronde 0.9.6, zoals afgesproken; de ladetoren krijgt ze tot dan ook. De andere keuze: nu herstellen, alleen voor de nieuwe basissen (de oude hashes blijven gelijk). | 3 punten | LO2 |
| V546 | Stap B; akkoord bij STOP 1. Besluit van de gebruiker (23 december 2026: "Hoe dan ook moeten er een vrij aantal lades boven elkaar kunnen"): het aantal lades boven elkaar aan dezelfde kant is vrij, in elke modulaire doos. Nagekeken: in geen enkele branch was dit al gebouwd; de grens kwam uit het kader van 3 niveaus per vak (MA8 d, sinds 0.8.5); alleen de Ladekast en D2 hadden al een vrij aantal. Het kader van 3 niveaus blijft voor al het andere; een reeks lades telt als één niveau. Oude ontwerpen veranderen niet. | ≥ 2; lade ≥ 15 | LO3 |
| V547 | Stap B; akkoord bij STOP 1. Besluit van de gebruiker (23 december 2026: "Je mag die grens voor de snelheidstest van de ladekast wel zelf verruimen"): voor een doos met meer dan 3 lades boven elkaar mag de grens van de snelheidstest ruimer worden zonder te vragen. Elke verruiming krijgt een eigen besluit met de meting; de grenzen van de bestaande voorbeelden blijven. | – | LO3 |
| V548 | Stap C; voorlopig. **Tegenstrijdigheid opgelost:** LO3 zegt dat alleen de kleinste lade (15, LC6) het aantal begrenst; de kleinste netto hoogte van een niveau (18,2, voor een losse bak van 15) zou een ladevak van 16,5 weigeren. Voor een niveau van een reeks lades boven elkaar geldt die kleinste hoogte niet; LC6 blijft toetsen. Geldt ook voor reeksen van 2 en 3 lades; geen oud voorbeeld verandert. | ladevak ≥ 16,5 | LO3 |
| V549 | Stap C; voorlopig. **Verduidelijking:** de gelijkheid met de Ladekast geldt voor de lades (maten en aantallen), de lengte en de breedte. De buitenhoogte is in de modulaire doos 43,9n + 2,3 en in de Ladekast 44n + 2; tot en met 5 lades valt dat weg in het afronden, bij 6 lades is het 265,5 tegen 266. De tests leggen dat vast. | 0,1 per lade | LO3 |
| V550 | Stap C; voorlopig. De grens van KB5 (V519), gemeten op het voorbeeld Ladetoren: over de hele baan (dicht, elke romp apart tot 110°, beide samen, elke lade apart, alle lades uit) zit geen deel in een ander (diepste overlap 0). De grens is daarom 0,05: twee delen botsen als zij meer dan 0,05 in elkaar zitten; minder is raken. Dat is strenger dan de 0,3 van KB2; geen oude grens verandert. De vormen: dozen en convexe prisma's; een prisma dat niet convex is, telt als zijn omvattende doos (strenger). Het karton telt mee en de knoppen; stroken, lusjes en papier niet. De toren en de zwenkniveaus lopen pas door KB5 als hun beweging fasen heeft. | 0,05 | RP4 |
| V551 | Stap C; voorlopig; raakvlak scharnier. De breedte van de buitenstrook van een romp is 22 (BB16), niet 21: dezelfde stroken als D2, uit dezelfde functie. De strook ligt op de wand met het scharnier van de romp en op de zijwand van het middendeel; die liggen dicht in één vlak, met c + p = 1,2 tussen het karton. De as ligt op de beklede buitenhoek van de voorrand van het middendeel. | 22 × 130; 20 × 130 | LO1 |
| V552 | Stap C; voorlopig; raakvlak rompen. De linker romp is `modulair.ruimte` (segment `bak`), de rechter heet `rompRechts`. Elke romp rekent in haar eigen assen: voor = de kant met de lades; achter = de wand met het scharnier; links en rechts = de wand tegen het middendeel en de wand die dicht de voorkant van de toren is. De rechter romp staat een halve slag gedraaid tegenover de linker (een draaiing, geen spiegelbeeld): twee rompen met dezelfde inhoud hebben hetzelfde karton en zijn één set met × 2. Heeft de rechter romp een andere inhoud, dan krijgen haar delen een eigen code met R erachter (A wordt AR). | × 2; R | LO1, LO2, RP5 |
| V553 | Stap C; voorlopig. Het middendeel: de diepte Dm is 60 (30 tot 300; weigering `ladetorenDiepte`). De lade onderin heeft een ladevak van 42 hoog (zoals H11.4), over de hele breedte en diepte, met een tussenbodem erboven; de lade volgt H11.5, zonder frontplaat, met een lusje; zij schuift in de tweede fase, als de rompen open zijn. Past zij niet (lager dan 15, of hoger dan het middendeel): weigering `ladetorenLade`. Het middendeel in een andere basis: weigering `ladetorenBasis`. De sluiting met pen en lus over de naad was in stap C bewaard en gemeld (melding `ladetoren-sluiting`); sinds stap E is zij gebouwd en is de melding weg (V600). Wisselen naar de ladetoren zet Li, Wi en Hi op 100 × 80 × 132 (melding `basisMaat`). | Dm 60; ladevak 42 | LO1 |
| V554 | Stap C; voorlopig; raakvlak rompen. De zwenkniveaus: de doos is `modulair.ruimte` (segment `bak`), de bakken heten `zwenkLinks` en `zwenkRechts`. Elke bak rekent als een open bak (H11.1) met haar eigen Li, Wi en Hi (ZN1) en in dezelfde assen als de doos (geen draaiing, geen spiegelbeeld). De onderkant van het karton van een bak ligt op de beklede rand van de doos (62,2 in het voorbeeld); dicht is het geheel bekleed 102,4 hoog. De kartondelen van een bak krijgen de letter Z achter hun code (A wordt AZ, B wordt BZ, C wordt CZ); twee bakken met dezelfde inhoud zijn één set met × 2. Heeft de rechter bak een andere inhoud, dan krijgen haar delen ZR (AZR). De armplaat heeft de code ZA. | Z; ZR; ZA | ZN1, ZN2, RP5 |
| V555 | Stap C; voorlopig. De beweging van een zwenkbak in de gegevens (RP3 c, ZN4): per bak is de eerste arm (voor, het dichtst bij het buiteneind) het scharnier dat vrij draait, om zijn draaipunt in de doos, over de draai (110,9° in het voorbeeld); links om +z, rechts om −z. De bak is zijn kind met `recht`, om het draaipunt van die arm in de bak. De drie andere armen zijn kinderen van de bak met `recht`, elk om zijn eigen draaipunt in de bak. De hoek van een scharnier met `recht` is altijd min de hoek van zijn ouder; zijn eigen stand telt niet. Zo blijft de bak recht en blijft elke arm aan zijn twee draaipunten. KB5 bekijkt per bak alleen het vrije scharnier (elke bak apart en beide samen). | recht = − ouder | ZN4, RP3, RP4 |
| V556 | Stap C; voorlopig. De kaders `zwenkLengte` en `zwenkHoogte` zijn een weigering in het gereedschap van de zwenkniveaus (hb) en een melding bij een maat van de doos, bij het wisselen van de basis en uit een bestand (MR22: de wijziging gaat door); de app bouwt dan alleen de doos, de bakken en de armen niet. Een lade, een deurtje of een gat in een wand met armen uit een bestand wordt gemeld (`zwenk-zwenkArmWand`). De hoogte van de bakken en de splitpen in een andere basis: weigering `zwenkBasis`. Voor de doorsnee van de splitpen is er geen kader (alleen groter dan 0): 0, een negatief getal of geen getal weigert het gereedschap met `zwenkSplitpen` (reden "De doorsnee van de splitpen moet groter dan 0 zijn", remedie "Kies een doorsnee groter dan 0"); een hoogte van de bakken die geen getal is, met `zwenkHoogte` (herstel na de controle: het bestand leest alleen een getal groter dan 0). Gemeten op het voorbeeld Zwenkdoos: de diepste overlap over de hele baan is 0 (de grens van KB5 blijft 0,05, V550). | – | ZN1, ZN2, ZN3, RP4 |
| V557 | Stap C; voorlopig. Wat stap C van de zwenkniveaus nog niet bouwt: de bekleding van de armen (geen vlak, geen uitslag), de gaten en de splitpennen in 3D en in de tekeningen (de splitpennen staan wel onder Hulpmiddelen), en de stappen van de handleiding voor de armen (stap E). De onderdelen zijn het kleinste dat rekent: de doos, de zwenkbak (× 2) en de arm (× 8), met de samenvoeging "Zwenkbakken op de armen". Wat in de doos en in de bakken staat, telt bij zijn romp. Sinds stap E is dit gebouwd: de bekleding van de armen (V602), de gaten en de splitpennen in de stappen (V603, V604). | – | ZN2, ZN3, RP5 |
| V558 | Stap C; voorlopig. De delen van de sierkeuzes horen bij de plaat waar ze op zitten en zijn geen eigen onderdeel: de vulling (een blok van papier op de klep, het dekseltje of het deksel F; een regel onder Hulpmiddelen), het bord van een etiketvak (karton, code EV1, EV2 …, 1 dik, met het venster als gat; op het papier van de wand of van de frontplaat, dus 1 + p ervoor; het schuift met de lade mee) en de voetjes (blokjes: code VJ, 4 × 3 plaatjes; gekocht: een regel onder Hulpmiddelen, Ø 10 × 5 tenzij anders opgegeven). De buitenmaat: de voetjes en de vulling op het deksel F maken de doos hoger; een gevulde klep en een etiketvak niet (de klep ligt lager; het bord ligt óp de doos, zoals een frontplaat). De onderkant voor de voetjes: de bak (A met de wanden) of de kastplaat K1. Het etiketvak op een wand staat midden op de wandplaat, op een frontplaat links van de greep (2 ervan af) en midden in de hoogte; een eigen plaats (x, y) kan. De kleinste onderkant voor de voetjes is 2 × (10 + de zijde): de zijde is 10 bij het blokje (40, het "4 × 10" van SI2) en de doorsnee bij een gekocht voetje. Voorbeeld: een onderkant van 35 mag bij Ø 5 (kleinste 30); een onderkant van 44 is te klein bij Ø 20 (kleinste 60). | EV; VJ; Ø 10 × 5 | SI1, SI2, SI3 |
| V559 | Stap C; voorlopig. Weigeringen die de regel niet noemt (het kleinste dat een verkeerde invoer een eigen reden geeft): `vullingDikte` (buiten 1 tot en met 5), `voetjesMaat` (een gekocht voetje met een doorsnee of hoogte van 0 of minder), `etiketKlein` (een venster onder 10 × 10 of een rand van 0 of minder) en `etiketLade` (een etiketvak op een frontplaat in een cel zonder lade). `vullingDek` geldt ook voor het deksel van de doos als er geen los deksel is (de basis bak zonder deksel, en K3 van de kast: in deze ronde niet gevuld). `etiketBedekt` staat als kolom in de tabel van de basissen: scharnier achter; magneet achter en voor; zwenk voor en achter; toren en ladetoren alle wanden. Herstel na de controle: bij de zwenkniveaus ook de binnenwand van elke zwenkbak (de rechterwand van de linker bak en de linkerwand van de rechter): de andere bak staat er dicht 1,6 voor, en twee borden van 1,4 lagen in elkaar. `voetjesMaat` geldt ook voor een soort voetje die geen blokje en niet gekocht is. `etiketPast` geldt ook voor een wand van het vak die geen buitenwand van de doos is en voor een vak in een losse bak, een lade of een eigen ruimte. Een nieuwe fout is een weigering in het gereedschap; uit een bestand, na een maat of na het wisselen van de basis een melding (`sier-…`) en de keuze wordt niet gebouwd. Het gereedschap Dek zet een nieuw dek: de vulling van het oude dek gaat mee weg; de frontplaat weg: het etiketvak gaat mee weg. | 1–5; 10 × 10 | SI1, SI2, SI3, RP2, RP6 |
| V560 | Stap C; voorlopig. Wat stap C van de sierkeuzes nog niet bouwt: de bekleding van de voetjes (geen vlak, geen uitslag, geen mal), de stappen en de beelden van de handleiding voor de vulling, de voetjes en het etiketvak (stap E), en de bediening (stap D). In de toren worden de modules in een bak nog niet gebouwd (melding `toren-inhoud`): een gevulde klep op een bak van de toren rekent wel (de deksteunen 53,5), maar wordt daar nog niet getekend. De botsingscontrole: de vulling telt mee in KB5 (plaat plus vulling) en de voetjes tellen mee in BC31 (de doos staat op de voetjes); het etiketbord op een frontplaat telt mee in wat voor het front uitsteekt (LO1: 1 + 2p = 1,4). Sinds stap E is dit gebouwd (V606–V608). | 1,4 | SI1, SI2, SI3, LO1 |
| V561 | Stap C; voorlopig; raakvlak wat bij een module hoort. Het bewaren (`bewaarAlsModule`): een module is `{ id, naam, maat, cel, vouwkarton }`; `cel` heeft alleen de velden module, dek, deur, ruimte en gaten van het niveau. Het etiketvak op een wand gaat op geen enkele diepte mee (ook niet van een cel in de eigen ruimte: het ligt op een wand van de doos). De melding `moduleNietMee` noemt wat in dit ontwerp niet meegaat: het papier altijd (O-096-2); de hoogte alleen als het niveau er een heeft; de drager alleen boven niveau 1; de looprichting en het tegenkasjeren als het ontwerp ze gebruikt; het voorwerp en "de maat van het voorwerp" als het vak ze heeft. Alleen het vouwkarton van een inzet met een eigen materiaal wordt gekopieerd; een inzet zonder eigen materiaal volgt het vouwkarton van de doos waar zij in komt. Weigeringen die de regel niet noemt: een lege cel (`moduleLeeg`) en een naam van 0 of meer dan 80 tekens (`moduleNaam`). | 5 velden; naam 1–80 | EG1 |
| V562 | Stap C; voorlopig; raakvlak naspelen. Het plaatsen (`plaatsModule`) speelt `pasToe` na in de volgorde van EG2; binnen een ruimte per vak: eerst alle niveaus, dan de vastgezette hoogten, dan per niveau van onder naar boven de drager en de inhoud. Twee stappen staan buiten de vaste volgorde. (1) De duimuitsparing van een bak onder een dekseltje, een klep of een schuifdeksel komt meteen na de bak, vóór het dek (het gereedschap Greep werkt anders op het dek, GP5). (2) Herstel na de controle: de vastgezette speling van een dek (MS5) komt meteen na het kale dek, vóór het venster; zij bepaalt de maat van de plaat waar het venster tegen getoetst wordt (anders was een klep met een kleinere speling en een venster niet terug te zetten in haar eigen cel). Na het naspelen vergelijkt de app de cel met de module; staat zij er niet precies zo (een greep of een knop die door een ander deel van de cel wordt afgedekt, zoals een dekseltje met een knop boven een deurtje; inhoud in een vak dat niet meer bestaat), dan weigert de app de hele module (`moduleAnders`): niets verandert stil. Het gat van een plateau volgt de nieuwe plaat (27.27: midden in de plaat); alleen zijn voorwerp en een vastgezette speling blijven. De details zijn meer dan de acht woorden van EG2: ook de frontplaat van een lade, de lussen van een bak, de maten van een knop, de straal van een duimuitsparing of een halve maan, de vastgezette speling van een bak, en van een inzet het vouwkarton, de hoogte, de speling en de uitsnedes; elk met het gereedschap dat het in de bediening ook zet. De kopie van het vouwkarton komt op naam in de papiersoorten van het ontwerp; staat er al een vouwkarton met die naam, dan blijft dat van het ontwerp; een ontwerp zonder eigen vouwkarton krijgt eerst de standaard, zodat een inzet zonder eigen materiaal haar vouwkarton houdt. Een lade zet, zoals het gereedschap Lade, een vast dek op de cel eronder (LC2); verder verandert er buiten de cel niets. | 2 stappen buiten de volgorde | EG2 |
| V563 | Stap C; voorlopig; raakvlak opslag. `modules.json` is `{ versie: 1, modules: [...] }`. Niet gelezen wordt een module die het schema niet haalt, die leeg is of waarvan het id al voorkomt; zij blijft letterlijk op haar plaats in het bestand staan (ook na bewaren, hernoemen en verwijderen van andere modules), met één melding voor alle ("1 module is niet gelezen", `moduleNietGelezen`, met een reden en een remedie). Een bestand met een hoger versienummer: wat te lezen is, is te gebruiken en te exporteren; de app schrijft het bestand niet (weigering `moduleNieuwer`); is elke module te lezen, dan zegt de melding "De bibliotheek Eigen modules is alleen te lezen" (herstel na de controle; niet "is niet gelezen"). Een bestand dat geen JSON is of geen versienummer of lijst heeft: een lege bibliotheek met de melding; vóór de app een nieuw bestand schrijft, blijft het oude bewaard als `modules.onleesbaar.json` (daarna `-2`, `-3` …). Lezen of schrijven mislukt: weigering `moduleOpslag`. Een import komt erbij als kopie met een nieuw id (`module-1`, `module-2` …); namen hoeven niet uniek te zijn. De rechten van de app (`src-tauri/capabilities/default.json`: heel `Documenten\Bound`) gelden al voor de map; in `src-tauri` is niets veranderd. De kern leest en schrijft alleen tekst (`leesModules`, `schrijfModules`); de bestanden zitten achter `src/boxbuilder/ui/modulesopslag.ts`. | versie 1 | EG3 |
| V564 | Stap C; voorlopig; raakvlak modules in de toren. Vier vragen die TO2 openlaat; steeds het kleinste gekozen. (1) Een deurtje of een vrij gat in een wand van een torenbak die tegen de wand van de toren staat (bij de scharnierhoek achter: helft A achter en rechts, helft B voor en links): geweigerd (`torenWand`, reden "Deze wand staat tegen de wand van de toren", remedie "Kies een wand aan de open kant"). Een deurtje of een gat in een schot valt er niet onder. (2) TO2 (a) en (b) gelden op elke diepte: ook een klep, een dekseltje of een lade op een cel in een losse bak of in de eigen ruimte van een cel volgt de regel van de bak waarin zij staat (`torenKlepDak`, `torenKlepLaag`, `torenLadeLaag`, `torenLadeWand`). Nagerekend met KB5: in BT-e draait een klep op een losse bak in bak 1 (109,5 × 107,5) bij 96 % van haar 100° tegen de achterwand van de toren; met 3 lagen raakt zij al bij 39 % de bodem van bak 3 (vrij 62 + 2 = 64). Op een losse bak in de bovenste bak mag zij en botst zij niet. De regel van de greep (`torenLadeGreep`) geldt alleen voor een lade in een wand van de bak zelf. (3) De vrije hoogte van TO2 (c) telt het karton van het deel plus 12 lucht: een losse bak zijn binnenhoogte plus zijn bodem (BT-a: 24,5 + 2 + 12 = 38,5), een inzet haar hoogte, een plateau zijn platen (3 lagen van 2: 6 + 12 = 18; 1 laag: 2 + 12 = 14; in BT-a met 12 lagen is 14,4 vrij: 1 laag mag, 3 lagen niet). Alleen het deel in de bak zelf telt; wat in een losse bak staat, gaat met die bak mee. (4) De klepstop en de acrylspiegel van de basis (27.25, 27.27) horen bij een deksel met een scharnier of een plaat; de toren heeft die niet. Het gereedschap weigert ze al; uit een bestand werden zij stil genegeerd. Nu meldt het bouwen het (`toren-klepstop`, `toren-acrylspiegel`), met de remedie; gebouwd worden zij niet. | 12; 38,5; 18 | TO2 |
| V565 | Stap C; voorlopig; raakvlak bouw van de toren met modules. Een torenbak met inhoud (een module, een dek, een deurtje, een eigen ruimte, een vrij gat, meer dan één niveau of een losse tussenwand) bouwt de kern als een romp op de weg van de ladetoren en de zwenkniveaus: de bestaande motor rekent hem uit als een open bak met Li, Wi en Hi van TO1, in zijn eigen assen, en hij komt op de plaats van de bak van de Bakkentoren. De Bakkentoren laat die bak weg; een lege bak en een bak met alleen vakken bouwt de Bakkentoren zoals altijd (TO3: zonder zo'n bak is er geen verschil en zijn er geen fasen). Namen: de ids van een bak met inhoud beginnen met zijn naam en een tilde (`laag1~A`, `laag2~KL1a`), ook bij bak 1; de paden van bak 1 houden geen voorvoegsel (RP1). RP5: de codes krijgen T en het nummer van de eerste bak van hun soort (AT1, KL1T2); gelijke bakken in dezelfde helft zijn één set met × n; de lege bakken houden A, B en C met het aantal dat over is. RP3: met een deksel: het deksel fase 1, helft B fase 2, wat in de bakken zit fase 3; met een dak: helft B fase 1, de modules fase 2; een lade in een losse bak één fase later. Een bak in helft B draait met de helft mee (zijn blokken staan in het scharnier van de helft, de scharnieren van zijn modules hebben de helft als ouder); een bak in helft A staat vast. Met de scharnierhoek voor is de bak het spiegelbeeld (voor en achter verwisseld), met de draaizin van zijn scharnieren mee. RP4: een toren met zo'n bak loopt door KB5. Het deksel telt mee in de dichte stand en in zijn eigen fase; daarna is het af (TO2 a: het deksel gaat eerst af). Zonder die regel raakt de klep van het voorbeeld (114,5 diep, 100°) het deksel dat 86 hoger hangt. Een bak en de wanden van zijn eigen helft zijn één lichaam en worden niet met elkaar vergeleken. Gemeten op BT-e met klep en lade en BT-a met lade, met de scharnierhoek achter en voor: de diepste overlap is 0. De rode test van RP4: de klep onder het dak van BT-a zit bij de eerste graad in het dak. Wat TO2 weigert maar in een bestand staat, wordt gebouwd en gemeld (de melding van TO2 en, als het botst, INV5). De melding `toren-inhoud` vervalt; daarmee vervalt in V560 de zin dat de modules in een torenbak niet gebouwd worden (de gevulde klep op een torenbak wordt nu getekend). De onderdelen (het kleinste voor stap C; de handleiding is stap E): per soort bak met inhoud een onderdeel "Bak 1", "Bak 2" met een exemplaar per bak, de ladeplank en de lade; de lade past in haar bak. Nog niet: in het 3D-beeld blijft het deksel 86 boven de toren hangen terwijl de klep opengaat (stap D). | 0 | TO1, TO2, RP3, RP4, RP5 |
| V566 | Stap C; voorlopig; raakvlak modules in de toren (herstel na de controle). Een schuifdeksel (27.25) schuift door een buitenwand van zijn bak. TO2 noemt het niet; het valt onder "de rest" (TO2 c) en mag in elke bak. Schuift het door een wand die tegen de wand van de toren staat (de dichte wanden van V564, punt 1: helft A achter en rechts, helft B voor en links), dan kan het er niet uit: geweigerd met dezelfde code `torenWand` (reden "Deze wand staat tegen de wand van de toren", remedie "Kies een wand aan de open kant"). Zonder gekozen kant schuift het naar rechts (27.25): in een bak van helft A moet de gebruiker dus een kant kiezen (voor of links). Uit een bestand: de melding `toren-torenWand`; het wordt gebouwd en KB5 meldt de botsing (INV5). Nagerekend met KB5: in BT-e zit het schuifdeksel van bak 1 naar rechts of naar achter bij de eerste millimeter in de wand van helft A (2 diep); naar voor en naar links is de diepste overlap 0. Vóór dit besluit nam het gereedschap zo'n schuifdeksel aan en was INV5 rood. Tweede punt: een knop op een deurtje in een open wand van een torenbak (niet in een schot): de wand van de andere helft staat er dicht 1,1 voor, zoals bij de lade van TO2 (b); de knop zit er in de dichte stand in (INV5; het gereedschap nam hem aan). Geweigerd met de nieuwe code `torenDeurGreep` (reden "De wand van de andere helft staat 1,1 voor het deurtje", remedie "Kies een lipje"); het lipje (0,6) past. Uit een bestand: de melding `toren-torenDeurGreep`. Zoals `torenWand` staan deze twee nog niet in de rij TO2 van 27.31 en niet in de tabel "Meldingen en weigeringen"; bij akkoord worden zij daar bijgeschreven. | 0; 1,1 | TO2 |
| V567 | Stap C; voorlopig; raakvlak modules in de zwenkniveaus (herstel na de controle). Zeven keuzes die ZN1–ZN4 niet noemen; elk is eerst nagerekend met KB5 en de invarianten. (1) Onder de open bakken: de open bak rust 5,3 op de rand van de doos en ligt 5,3 − 2,4 = 2,9 over haar binnenruimte. Een klep, een dekseltje of een plateau op het bovenste niveau van een vak van de doos tegen haar linker- of rechterwand kan er niet langs (KB5: 1,39 in de wand van de bak): geweigerd met de nieuwe code `zwenkRand` (reden "De open zwenkbak ligt over dit vak: een klep, een dekseltje of een plateau kan er niet langs", remedie "Kies een vak dat niet tegen de linker- of de rechterwand ligt, of een schuifdeksel naar links of rechts"). In een losse bak in zo'n vak mag het dekseltje (het ligt een wand en een speling verder naar binnen) en een klep naar voor of achter; een klep naar links of rechts niet. Een vak in het midden (bij drie vakken), een lager niveau, een vast dek, een lade en een deurtje in de linker- of de rechterwand mogen. Een schuifdeksel (27.25) dat door de voorwand of de achterwand van de doos of van een bak schuift, schuift door de armen: geweigerd met de bestaande code `zwenkArmWand`; zonder gekozen kant schuift het in een bak naar voor: daar moet de gebruiker een kant kiezen. (2) De wand van een zwenkbak aan de naad (linker bak: rechts; rechter bak: links; de tabel van RP2 krijgt in de code het veld `naadWanden`; de rij RP2 noemt het nog niet): de andere bak staat er dicht 1,6 voor. Een lade met een knop (10), een deurtje en een schuifdeksel door die wand: geweigerd met de nieuwe code `zwenkNaadWand` (reden "De andere zwenkbak staat vlak voor deze wand", remedie "Kies de buitenwand van de bak"). Een lade met een lusje of een halve maan in die wand blijft mogen (ZN1: "een lade links of rechts"): zij kan open als de bakken uit zijn. Andere keuze: die wand dicht voor elke lade. (3) Een klep op een zwenkbak met het scharnier aan de naad draait open over de andere bak (zij helt 10° voorbij rechtop) en raakt daar een klep, een knop of een vulling: geweigerd met de nieuwe code `zwenkKlepNaad` (reden "De klep draait open over de andere zwenkbak", remedie "Kies een andere scharnierkant"), op elke diepte. (4) Een klep onder de rand van de doos of van een bak (in de eigen ruimte van een cel of in een losse bak, onder een hoger niveau) met het scharnier naar een wand van de romp ligt voorbij rechtop in die wand (2 in de eigen ruimte; in een losse bak scheelt het 1,5 tot 1,7): geweigerd met de nieuwe code `zwenkKlepWand` (reden "De klep ligt onder de rand en scharniert tegen de wand: zij kan niet open", remedie "Kies een scharnierkant die niet tegen de wand ligt, of zet de klep op het bovenste niveau"). Alleen in de zwenkniveaus; in de bestaande basissen bestaat hetzelfde gat en blijft het (G22). (5) Een frontplaat op een lade in een wand van de doos of van een bak steekt buiten de buitenmaat van ZN1 en ZN3 (247,2 tegen 244) of ligt aan de naad in de andere bak: geweigerd met de nieuwe code `zwenkFrontplaat` (reden "Een frontplaat steekt buiten de doos met de zwenkbakken", remedie "Kies een lade zonder frontplaat"). Andere keuze: de buitenmaat laten groeien. (6) KB5 (RP4, ZN4) toetst wat in of op een zwenkbak beweegt twee keer: met de bakken open en met de bakken dicht (de armen op 0°; de delen heten dan "bakken dicht: fase 2"); een lade door de naad doet dicht niet mee (zij kan alleen open met de bakken uit); wat in de doos zit, beweegt alleen met de bakken open. (7) De doorsnee van de splitpen: 2 tot en met 8 (was: groter dan 0). Het grootste gat is 8 + 0,5 = 8,5 en laat in de arm van 15 aan elke kant (15 − 8,5) / 2 = 3,25 karton, ten minste 3; onder 2 is een splitpen niet te koop. De code blijft `zwenkSplitpen`; de reden wordt "De doorsnee van de splitpen moet 2 tot en met 8 mm zijn", de remedie "Kies een doorsnee van 2 tot en met 8 mm (de standaard is 4 mm)". Voor alle rompen met fasen (RP3 a; ook de toren en de ladetoren): een plateau, een inzet of een losse bak in een cel onder een klep, een dekseltje, een schuifdeksel of een valse bodem komt een fase na dat dek (in dezelfde fase stootte het plateau tegen de dichte klep); een ontwerp zonder fasen verandert niet (G22). Uit een bestand wordt alles gebouwd en gemeld (`zwenk-zwenkRand`, `zwenk-zwenkNaadWand`, `zwenk-zwenkKlepNaad`, `zwenk-zwenkKlepWand`, `zwenk-zwenkFrontplaat`, `zwenk-zwenkSplitpen`); een andere wijziging gaat door. De nieuwe codes staan nog niet in de rijen ZN1–ZN3 van 27.31 en niet in de tabel "Meldingen en weigeringen"; bij akkoord worden zij daar bijgeschreven. | 2,9; 1,6; 2–8; 3,25 | ZN1–ZN4, RP2, RP3, RP4 |
| V568 | Stap C; voorlopig; raakvlak modules in de zwenkniveaus (herstel na de tweede controle). Een willekeurige lus over ketens van gereedschappen (3200 ontwerpen op de Zwenkdoos, elk door de invarianten) vond vier ketens die het gereedschap aanvaardde terwijl INV5 rood was; steeds het kleinste gekozen. (1) RP3 (a): "onder een dek een fase later" (V567) geldt voor elke beweging in de ruimte van een cel met een dek dat beweegt (haar losse bak of haar eigen ruimte): een klep, een dekseltje, een schuifdeksel, een deurtje en een lade daar openen een fase na dat dek, per dek erboven één fase. Vóór dit besluit draaide een klep in een losse bak in dezelfde fase als het dekseltje erboven en zat zij bij 1,3 % van haar hoek in dat dekseltje (2 diep). (2) KB5 (RP4): een dekseltje en een valse bodem neem je eraf: zij tellen mee in de dichte stand en in hun eigen fase en zijn daarna weg, zoals het losse deksel in de oude controle (MR29) en het deksel van de toren (V565). Zonder die regel raakt de klep eronder het dekseltje dat boven de bak blijft hangen (2 diep, bij 9 %). Punt 1 en 2 gelden voor alle rompen met fasen (ook de toren en de ladetoren); een ontwerp zonder fasen verandert niet (G22). (3) Een deurtje in de linker- of de rechterwand van de doos met het scharnier boven draait omhoog tegen de bodem van de open bak (KB5: 2 diep, bij 93 % van 110°): geweigerd met de nieuwe code `zwenkDeurBoven` (reden "Het deurtje draait omhoog tegen de open zwenkbak", remedie "Kies een scharnier links, rechts of onder"). De regel kijkt niet naar de maten (een laag deurtje in een hoge doos zou passen); in de buitenwand van een zwenkbak mag het scharnier boven. (4) Een knop op een schuifdeksel op het bovenste niveau van de doos steekt boven de rand en zit in de dichte stand in de bodem van de bak (2 diep): geweigerd met de nieuwe code `zwenkKnop` (reden "De knop steekt in de zwenkbak die op de doos ligt", remedie "Kies een lipje of een duimuitsparing"); op een zwenkbak mag de knop. (5) `zwenkRand` (V567) geldt ook voor een valse bodem in een vak van de doos tegen haar linker- of rechterwand, op elk niveau: zij gaat er helemaal uit en raakt de wand van de open bak (1,39 diep, bij 65 %; V571: eerder stond hier 0,91, de kern meet 1,39); de tekst van de weigering noemt de valse bodem (V571). Uit een bestand wordt alles gebouwd en gemeld (`zwenk-zwenkDeurBoven`, `zwenk-zwenkKnop`, `zwenk-zwenkRand`). Niet gedicht, voor de gebruiker (de open keuze van V567, punt 2): een lade met een lusje of een halve maan door de wand aan de naad schuift met de bakken open over de doos; met een klep, een dekseltje of een plateau in het middelste vak van de doos, of een dekseltje in een losse bak daar, is INV5 rood (2 diep, bij 68 %), en het gereedschap aanvaardt beide. De wand aan de naad dicht voor elke lade lost dat op. De nieuwe codes staan nog niet in de rijen ZN1–ZN4 van 27.31 en niet in de tabel "Meldingen en weigeringen"; bij akkoord worden zij daar bijgeschreven. | 2; 1,39; 93 % | ZN1, ZN4, RP3, RP4 |
| V569 | Stap C; voorlopig; herstel na de volledigheidscontrole van stap C (meer rompen en toren). (1) RP6: `pasToe` geeft alleen het nieuwe ontwerp of een weigering; de melding `basisMaat` van een wissel naar of van een basis met meer rompen komt uit `pasToeMeldingen` (dezelfde invoer als `pasToe`); de bediening (stap D) toont haar. (2) RP3: "elk blok in ten hoogste één scharnier" is een controle van de kern (`blokkenInTweeScharnieren`); INV5 meldt "KB1: blok … staat in twee scharnieren" bij elk ontwerp met fasen. (3) RP1, TO1: vier codes die al gebouwd waren en in geen besluit stonden: weigering `rompOnbekend` (een pad naar een romp die er niet is: "Deze bak bestaat niet in deze doos"), melding `romp-zonder-plaats` (inhoud van een romp die verdween: bewaard, niet gebouwd), en de remedies `torenKaderHoogte` ("Kies minder lagen of maak de toren hoger") en `torenKaderBreedte` ("Kies minder vakken of maak de toren breder") bij een kader in een torenbak. Die twee remedies gelden alleen in de toren: een kader in de ladetoren of in een zwenkbak houdt de remedie van het kader zelf. (4) TO1, RP5, N35: staat een bak van de toren als romp in de handleiding (zij heeft inhoud), dan houden de andere bakken hun eigen nummer in de vlakken per bak en in de groepen van N35 (bak 1, 3 en 4 naast de romp van bak 2; eerder schoven de nummers op). (5) RP5: rompen met een verschillende inhoud zijn twee onderdelen met een eigen naam: "Romp links" en "Romp rechts", "Zwenkbak links" en "Zwenkbak rechts"; gelijke rompen blijven één onderdeel (× 2). (6) ZN1, TO1, LO1: het gereedschap Deksel weigert per basis met een eigen tekst: `zwenkDeksel`, `torenDeksel`, `ladetorenDeksel`; de scharnierdoos en de magneetdoos houden `deksel`. Bij akkoord worden deze codes bijgeschreven in de tabel van 27.31. | 3 codes; 4 namen | RP1, RP3, RP5, RP6, TO1, ZN1, LO1 |
| V570 | Stap C; voorlopig; herstel na de volledigheidscontrole van stap C (ladetoren). (1) LO1: het gereedschap Ladetoren weigert een diepte of een ladevakhoogte die geen getal groter dan 0 is (`ladetorenDiepte`, `ladetorenLade`) en een sluiting die de kern niet kent (`ladetorenSluiting`, reden "Deze sluiting bestaat niet bij de ladetoren", remedie "Kies geen sluiting of pen en lus"); zo'n ontwerp was na het opslaan niet meer te openen. (2) LO2: de weigering `ladeTorenWand` houdt haar reden; de remedie noemt wat er in de dichte wand staat: "Zet de lade aan de voorkant", "Zet het deurtje aan de voorkant" of "Zet het gat aan de voorkant". (3) Drie dingen die gebouwd waren zonder besluit: (a) de greep van een deurtje in de voorwand van een romp telt mee in de naad, zoals de greep van een lade (het lipje 0,6; een knop zijn hoogte + p); zonder dat raken twee knoppen elkaar in de dichte stand; (b) de lade onderin wordt ook geweigerd als zij korter of minder diep wordt dan 30 (het kader van elke lade, LC6), niet alleen lager dan 15; (c) een lade onderin die uit een bestand komt en niet past, wordt gemeld en niet gebouwd (melding `ladetoren-ladetorenLade`). (4) LO2 tegen V550: "dichte lades tellen mee met hun frontplaat en greep" geldt voor de naad (LO1) en voor een knop in KB5; een lusje telt in de naad (0,6) en niet in KB5 (V550: lusjes niet); sinds V623 telt het alleen nog in de naad op een frontplaat. (5) De tussenbodem boven het ladevak krijgt een eigen vlak (`midden.tussenbodem`: boven, onder en de voorrand), zoals een legplank. (6) Niet beslist, voor de gebruiker: in welke stap de sluiting met pen en lus gebouwd wordt, en de plaats van de binnenstrook van het scharnier in de volgorde van de handleiding (hoort bij V544); beide zijn in stap E voorlopig beslist (V600 en V596). (7) De codes `ladetorenDiepte`, `ladetorenLade`, `ladetorenBasis`, `ladetorenSluiting` staan nog niet in de tabel van 27.31; bij akkoord worden zij daar bijgeschreven. | 30; 0,6 | LO1, LO2 |
| V571 | Stap C; voorlopig; herstel na de volledigheidscontrole van stap C (zwenkniveaus). (1) ZN3: de buitenmaat van de Zwenkdoos telt de armen en de koppen van de splitpennen: het karton 154 + 2 × 7,9 = 169,8 breed (bekleed 170,2, het getal van ZN3); eerder gaf de kern 166,8 (zonder de koppen). De blokken meten 166,8: de kop is geen blok. (2) ZN2: de melding van `zwenkHoogte` zegt welk deel te laag is: `zwenk-zwenkHoogteBak` ("De zwenkbakken zijn … mm hoog … Maak de bakken hoger") of `zwenk-zwenkHoogteDoos` ("De doos is buiten … mm hoog … Maak de doos hoger"); de weigering van het gereedschap houdt de ene tekst van ZN2 ("Maak de bak of de doos hoger"; V573: eerder stond hier dat zij de twee remedies al had). (3) De weigering en de melding `zwenkRand` noemen ook de valse bodem. (4) Het getal van V568 (5) is 1,39 (was 0,91): de kern meet 1,392 bij 65 %. (5) De gemeten getallen van V567 en V568 staan in een test met de echte kern (`tests/h27-096-volledig-zwenk.test.ts`). (6) Blijft zoals V557 zegt: de armen hebben nog geen vlak en geen uitslag (stap E). | 169,8; 1,39 | ZN2, ZN3, ZN4 |
| V572 | Stap C; voorlopig; herstel na de volledigheidscontrole van stap C (sierkeuzes en eigen modules). (1) SI1: "de controles op botsing en buitenmaat rekenen met plaat plus vulling" geldt bij elke basis: de vulling telt mee in INV1 (geen deel in een ander deel), INV5 (de baan; zij beweegt met haar plaat) en INV6 (de buitenmaat), ook bij de bak, de scharnierdoos en de magneetdoos; in de stuklijst (INV3) staat zij apart. Een test bewijst dat KB5 de vulling telt: twee gevulde kleppen tegenover elkaar in de zwenkbakken botsen in fase 2. (2) SI3: het bord van het etiketvak heet in de stuklijst "Bord etiketvak" (sleutel `deel.EV#`; eerder stond er alleen de code). (3) SI2: de test van BC31 met voetjes kan rood worden (vier ontwerpen; zonder de voetjes in de controle zijn alle vier rood). (4) EG2: een test bewijst dat een lade uit een module een vast dek op de cel eronder zet en dat er verder buiten de cel niets verandert (V562). (5) Blijft zoals V560 zegt: de voetjes hebben nog geen vlak, geen uitslag en geen mal; V560 noemt daar geen stap bij: voor de gebruiker. | 3 controles | SI1, SI2, SI3, EG2 |
| V573 | Stap C; voorlopig; raakvlak modules in de toren (herstel na het nakijken van het herstel van stap C). Een willekeurige lus over ketens van gereedschappen op de toren (3340 ontwerpen, elk door de invarianten; ook 1820 op de ladetoren en 1520 op de zwenkniveaus) vond in de toren twee ketens die het gereedschap aanvaardde terwijl INV5 rood was; steeds het kleinste gekozen. (1) Een knop op een schuifdeksel bovenaan in een bak van de toren steekt boven de rand van die bak: in de bodem van de bak erboven, in het dak of in het deksel (KB5: 2 diep in de dichte stand; in elke bak, aan elke kant, met een dak en met een deksel): geweigerd met de nieuwe code `torenKnop` (reden "De knop steekt in de bak, het dak of het deksel erboven", remedie "Kies een lipje of een duimuitsparing"), zoals `zwenkKnop` (V568). (2) Een deurtje met het scharnier boven draait 110° omhoog en komt boven de rand van zijn bak. In de open wand aan de kant van de andere helft (een bak van helft A: links; een bak van helft B: achter; met de scharnierhoek voor dezelfde wanden) raakt het de bak direct erboven, als die in de andere helft zit (KB5: 2 diep, bij 94 % van 110°; gemeten op BT-e met 2, 3 en 4 lagen, met een dak en met een deksel): geweigerd met de nieuwe code `torenDeurBoven` (reden "Het deurtje draait omhoog tegen de bak erboven", remedie "Kies een scharnier links, rechts of onder"). De regel kijkt niet naar de maten. In de andere open wand, in de bovenste bak en onder een bak van dezelfde helft mag het scharnier boven (KB5: 0). Uit een bestand wordt alles gebouwd en gemeld (`toren-torenKnop`, `toren-torenDeurBoven`). (3) Niet gedicht, voor de gebruiker: de regel van V567, punt 4 (een klep onder de rand die naar een wand van de romp scharniert) geldt alleen in de zwenkniveaus; in de toren en de ladetoren aanvaardt het gereedschap zo'n klep en is INV5 rood (in BT-e, in de eigen ruimte van een cel van bak 2: 2 diep, bij 97 %). (4) Niet gedicht, bestond al in de basis bak (de open punten van 0.9.5): een deurtje en een schuifdeksel door dezelfde wand, een plateau onder een vast dek of onder een lade (de melding `niet-bereikbaar`), en een klep of een dekseltje in de eigen ruimte van een cel onder een schuifdeksel of een dekseltje; KB5 meldt ze nu ook in de nieuwe basissen. De nieuwe codes staan nog niet in de rij TO2 van 27.31 en niet in de tabel "Meldingen en weigeringen"; bij akkoord worden zij daar bijgeschreven. | 2; 94 % | TO2, RP4 |
| V574 | Stap D; voorlopig. De bediening van de nieuwe basissen en van meer rompen in de Studio; steeds het kleinste gekozen. (1) De basiskeuze (MU40) toont zes chips: Bak · Scharnierdoos · Magneetdoos · Toren · Ladetoren · Zwenkniveaus (eerder drie; TO1, ZN1 en LO1 noemen elk "een nieuwe basis"). Een keuze die niet kan, is grijs met reden en remedie (`basisRompen`: "De andere bakken hebben nog inhoud. Maak ze eerst leeg."); na het wisselen staat onder de chips wat het wisselen veranderde (`basisMaat` en wat niet meer past, RP6). (2) De invoer per basis in Eigenschappen › Basisdoos: bij de toren de groep Bakken van H17.2 (Ab, Db, n, H of hb, dak of deksel, de scharnierhoek, de helft per laag, "Bekleed alle bakken"), in plaats van Li, Wi en Hi; bij de zwenkniveaus "Hoogte zwenkbakken" (hb) en "Doorsnee splitpen"; bij de ladetoren "Diepte middendeel" (Dm), "Lade onderin het middendeel" met haar ladevak, en "Sluiting met pen en lus". Elk veld gaat door het gereedschap (één stap in Ongedaan maken); een weigering staat onder het veld. (3) Werken in een romp: de Studio onthoudt de romp waarin gewerkt wordt. Zij is te kiezen met de chips "Werken in" (in de optiezone en in Eigenschappen › Basisdoos; een lege romp heeft een gestreepte rand), met haar knoop in Opbouw (één knoop per romp, met haar vakken, niveaus en modules eronder) en met een klik in 3D. De rompen van de toren en de zwenkniveaus liggen boven elkaar: van de cellen onder de muis tellen die van de romp waarin gewerkt wordt; ligt het punt niet in die romp, dan die van de romp van het deel onder de muis, en anders de eerste romp met een cel op dat punt. Wie iets in een romp zet of er een cel kiest, werkt daarna in die romp; een maat of keuze van de hele doos laat de romp gekozen. "Alleen deze" toont alleen de delen van die romp (de andere blijven in het ontwerp). (4) Elk gereedschap en elke keuze werkt in elke romp met het pad van RP1 (`laag2~0.0.0`): de keuzes van een cel worden op de romp berekend en daarna op het hele ontwerp gekeurd, zodat een weigering van de basis (TO2, ZN2, LO2) de chip grijs maakt met haar reden en remedie. (5) Bij de ladetoren staat per romp het aantal lades met de chip "Lade" (nog geen lade) of "Lade erboven" (LO3: het niveau en de lade in één stap). (6) De vakken van een romp (Vakken op haar ruimte) gaan door het gereedschap met het pad van de romp; de groep Vakken heet naar de romp ("Zwenkbak links", "Romp rechts"). Niet gedaan, voor de gebruiker: de editor van de uitsnedes, de greep van een venster en de rand van een deurtje kiezen nog niet per romp; de maatlijnen van een gekozen cel in een zwenkbak staan in de open stand op de plaats van de dichte stand. | 6 chips | RP1, RP6, TO1, ZN1, LO1, LO3 |
| V575 | Stap D; voorlopig; raakvlak modules in de zwenkbak (klein kernpunt van stap D). Een deurtje met het scharnier onder of boven in de buitenwand van een zwenkbak werd met een knop aanvaard terwijl INV5 rood was: de bak is laag (hb 40). Met het scharnier onder valt het deurtje 180° open en raakt de knop de wand en de bodem van de bak (KB5: 2 diep, bij 41 %) en daarna de korte wand van de doos; met het scharnier boven raakt de knop de wandstrook erboven (0,42 diep, bij 98 %). Het kleinste gekozen: geweigerd met de nieuwe code `zwenkDeurKnop` (reden "De knop raakt de wand of de bodem van de zwenkbak als het deurtje opengaat", remedie "Kies een lipje, of een scharnier links of rechts"). De regel kijkt niet naar de maten (zoals `zwenkDeurBoven`): gemeten op de Zwenkdoos raakt de knop vanaf hb 44 niets meer, maar dat hangt ook af van de doos eronder. Met een lipje, of met het scharnier links of rechts, mag het (KB5: 0). Uit een bestand wordt het gebouwd en gemeld (`zwenk-zwenkDeurKnop`), en KB5 noemt de delen die botsen (V576). Niet gedicht, voor de gebruiker: in de DOOS van de zwenkniveaus botst een knop op een deurtje met het scharnier onder ook als de doos laag is (gemeten bij Hi 38); die regel bestond al in de basis bak en is niet veranderd. De nieuwe code staat nog niet in de rij ZN2 van 27.31 en niet in de tabel "Meldingen en weigeringen"; bij akkoord wordt zij daar bijgeschreven. | 2; 0,42; hb 44 | ZN2, RP4 |
| V576 | Stap D; voorlopig. De botsingscontrole en de meldingen van de kern in de Studio. (1) KB5 loopt bij een doos met meer rompen (toren, zwenkniveaus, ladetoren) tijdens het ontwerpen, in de web worker van de controle van de handleiding: na de rust van 400 ms en na het oordeel van de handleiding, zodat het typen er niet op wacht (een nieuwe wijziging breekt de vraag af). Gemeten: 60 tot 150 ms per ontwerp (de voorbeelden; in de app 124 ms voor de Zwenkdoos met een deurtje); de rekentijd staat onder in het venster Meldingen ("Botsingscontrole: … ms"). Bij een doos met één romp loopt KB5 niet in de Studio (zoals voorheen). (2) Per paar delen dat botst één melding in het venster Meldingen, met de diepste overlap: "… en … botsen als de doos opengaat (… mm, bij … % van de beweging). Verplaats of verwijder een van de twee, of kies een andere greep of scharnierkant." Elk deel staat er met zijn romp, zijn naam en zijn code ("Zwenkbak links · Bodem zwenkbak (AZ)"); een klik op de melding kiest de cel van de module die botst. Het aantal telt mee in de chip Meldingen. (3) Bij een doos met meer rompen staat elke melding van de kern in het venster Meldingen, ook uit een bestand: die van TO2 (`toren-…`), ZN2 (`zwenk-…`), LO1 en LO2 (`ladetoren-…`) en RP6 (`romp-…`, `basisMaat`), met reden en remedie. Bij een doos met één romp blijft het venster zoals het was, behalve "niet bereikbaar" (V621). (4) Een weigering van een gereedschap staat bij de muis (een klik in 3D), als uitleg bij de grijze chip, of onder het veld (Eigenschappen), steeds met reden en remedie. | 400 ms; 60–150 ms | RP4, TO2, ZN2, LO2 |
| V577 | Stap D; voorlopig. De 3D-weergave en de beweging van de nieuwe basissen. (1) **Schuiven in fasen** (`zetInFasen`, RP3 a): bij een beweging met fasen houdt elke schuif van Open en dicht de volgorde aan. Opent iets van een fase, dan staat elke eerdere fase open (een scharnier op zijn eind, een lade minstens 60 %, het deksel van de toren helemaal omhoog); is iets van een fase niet helemaal open, dan is elke latere fase dicht. Zo zet de schuif van een lade van de ladetoren eerst de rompen 90° open, en schuiven de lades in voordat de rompen dichtgaan. De schuif Open – dicht speelt de fasen met een scharnier na elkaar, in gelijke delen. Zonder fasen (elk ontwerp van vóór 0.9.6, de toren zonder inhoud) blijft elke schuif zoals hij was. (2) **Het deksel van de toren is af** (`afInStand`, TO2 a; het "nog niet" van V565): zodra een beweging van een latere fase begint, is het deksel (en een dekseltje of valse bodem die KB5 als weg telt) in 3D uit beeld, zoals KB5 het al als weg rekent. Tot dan gaat het 86 recht omhoog. Terug op de toren: de schuif Deksel onder 1 sluit eerst alles van een latere fase. (3) **Rood uit KB5** (RP4): bij een beweging met fasen kleurt 3D de twee delen van elk paar dat KB5 meldt rood, in elke stand (dezelfde delen als het venster Meldingen, V576); de controle van H17.6 (helft B tegen een buurbak) loopt daar niet in 3D. Zonder fasen blijft de oude controle. (4) **De armen** (ZN2): 3D tekent een arm in zijn echte vorm (85,5 × 15 × 2, schuin), niet als omvattende doos; elk ander blok met een eigen vorm (de lip van een inzet) blijft zoals het was. (5) **De splitpennen** (ZN3; het "nog niet" van V557): op elk draaipunt staat buiten op de arm de kop als een schijf van doorsnee + 4 (8 bij een splitpen van 4) en 1,5 dik, messing; 16 stuks, alleen in 3D (niet in de blokken van de kern, de stuklijst blijft ZN3). De gaten zelf zijn in 3D niet getekend. (6) **Uit elkaar bij meer rompen** (MU9): de schuif staat aan bij elke doos met meer rompen die beweegt. Eerst speelt hij de hele beweging (alle fasen open), daarna tilt hij elke losse bak tot 12 boven de rand van zijn eigen romp (`rompBakken` in het plan: de losse bakken van elke romp op hun plaats; een blok van een andere romp gaat niet mee). Zonder losse bak speelt de schuif alleen de beweging. Bekend: een losse bak in een vak van de doos van de zwenkniveaus tegen de linker- of de rechterwand staat dan 1,39 in de open zwenkbak (de bak ligt 2,9 over dat vak, V567); een weigering of een andere weg is een keuze van de gebruiker. (7) **Half open** (SZ5) kijkt niet naar fasen. | 60 %; 86; 85,5 × 15 × 2; Ø + 4 × 1,5; 16; 12; 1,39 | RP3, RP4, TO2, ZN2, ZN3, LO2, MU9 |
| V578 | Stap D; voorlopig. De bediening van de sierkeuzes en de open punten van de lades (O-096-7, O-096-8, O-096-9). (1) **Sierkeuzes** (SI1–SI3): in de optiezone en in Eigenschappen, elke keuze door `pasToe`, grijs met de reden en de remedie. "Vulling": een chip bij het gereedschap Klep en in Eigenschappen › Dek, met de dikte (3 berekend, 1 tot en met 5); voor het losse deksel F een chip zonder gekozen cel en in Eigenschappen › Basisdoos, alleen als de doos een deksel heeft. "Voetjes": Geen · Blokjes · Gekocht, in de optiezone een keuzelijst zonder gekozen cel, in Eigenschappen › Basisdoos chips met de doorsnee en de hoogte van een gekocht voetje (10 × 5 berekend). "Etiketvak": op een wand een keuzelijst bij een gekozen cel en vier chips in Eigenschappen › Cel (één per cel; dezelfde kant nog eens haalt het weg); op de frontplaat een chip bij het gereedschap Lade en in Eigenschappen › Lade; het venster, de rand en de plaats van het bord als getallen (berekend of eigen). (2) **Wat blijft en wat gemeld wordt** (aanvulling op V559): klep ↔ dekseltje en een klep met een andere scharnierzijde houden de vulling; wordt het dek een schuifdeksel, een dicht dek of een valse bodem, dan gaat de vulling mee weg en meldt de app dat (`vullingWeg`: "De vulling is mee weggehaald: dit dek kan niet gevuld worden. Kies een klep of een dekseltje en zet de vulling opnieuw aan, of kies Ongedaan maken."); gaat de frontplaat van een lade met een etiketvak weg, dan meldt de app dat (`etiketWeg`: "Het etiketvak van deze lade is mee weggehaald: zonder frontplaat zou het bord in de opening klemmen. Zet de frontplaat terug en kies het etiketvak opnieuw, of kies Ongedaan maken."). De melding staat 12 s bij de muis; de gum op het dek of de lade zelf meldt niets. (3) **Lades boven elkaar** (LO3, O-096-7): de chip "Lade erboven" staat ook bij een lade in een losse bak, grijs met een eigen reden (`ladeBovenBak`: "Lades boven elkaar kunnen alleen in een vak van de doos zelf, niet in een losse bak, een lade of de vakken van een cel. Zet de reeks lades in een vak van de doos: kies daar een lade en dan Lade erboven."). De gum op een lade midden in een reeks is geweigerd met een eigen tekst (`gumReeks`: "Deze lade ligt midden in een reeks lades boven elkaar: zonder haar blijft er een leeg niveau tussen de andere lades. Haal de lades van boven af weg: eerst de bovenste lade van de reeks.") in plaats van `openingBoven`; de gum op de onderste en op de bovenste lade van een reeks blijft zoals hij was. (4) **Doel van Greep en Knop** (GP5, O-096-8): de gereedschappen Greep en Knop krijgen een optioneel doel, zoals Dikte: `module` (de lade of de losse bak), `deur` of `dek`. Zonder doel werken zij op het eerste deel van de cel (lade, deurtje, dek, losse bak), zoals altijd: geen oud ontwerp en geen oude klik op een cel met één deel verandert. Een klik met Greep (G) op een deel van een cel met meer delen wisselt de greep van dat deel; Eigenschappen › Greep toont dan "Greep van" met een chip per deel. Een doel dat niet in de cel staat is geweigerd (`greepDoel`: "In deze cel staat dat deel niet: geen lade of losse bak, geen deurtje of geen dek met een greep. Klik met Greep (G) op het deel zelf, of kies het deel in Eigenschappen › Greep."). Een eigen module met een deurtje en een dekseltje met een knop, of met twee knoppen in één cel, is zo te plaatsen. (5) **Vakken op een vak met één niveau** (MU31, O-096-9): het gereedschap Vakken of Indeling op een cel die het hele vak is (één niveau, geen dek) weigert met een eigen tekst (`vakkenCel`: "Deze cel is het hele vak (één niveau, geen dek): vakken in de cel kunnen hier nog niet. Geef het vak eerst een tweede niveau of een dek, of verdeel de ruimte eromheen met Vakken (W)."); een cel die niet bestaat houdt "Deze cel bestaat niet." | 3 doelen; 12 s | SI1, SI2, SI3, LO3, GP5, MU31 |
| V579 | Stap D; voorlopig. De bediening van de eigen modules (EG1–EG3); steeds het kleinste gekozen. (1) **Bewaren** (EG1): in het venster Opbouw staan onder de boom "Bewaar als module…" en "Eigen modules…". "Bewaar als module…" werkt op de gekozen cel; zonder cel is de knop grijs (nieuwe code `moduleKies`: "Er is geen cel gekozen. Kies in Opbouw of in 3D de cel die je als module wilt bewaren."), op een lege cel met `moduleLeeg`, bij een bibliotheek van een nieuwere versie met `moduleNieuwer`; een klik op de grijze knop zet de reden en de remedie onder de knop. De naam staat in een veld in het venster (leeg begin, ten hoogste 80 tekens; Enter bewaart, Esc sluit); een weigering (`moduleNaam`, `moduleOpslag`) staat onder het veld. Na het bewaren staat de melding `moduleNietMee` onder de knop, tot een andere cel gekozen wordt. Het ontwerp verandert niet (geen stap in Ongedaan maken). (2) **De bibliotheek** (EG3): het venster "Eigen modules" (menu Venster en de knop in Opbouw; ook bij een andere template te openen, plaatsen kan alleen in een modulaire doos). Per module: haar naam, de netto maat van haar cel (lengte × breedte × hoogte), Hernoemen (in de rij; Enter), Exporteren… en Weghalen. Weghalen vraagt eerst ("… weghalen uit de bibliotheek Eigen modules?", met het gevolg: dozen waarin de module al staat, veranderen niet; het kan niet ongedaan worden gemaakt). Onderaan "Importeren…" en "Alles exporteren…", met het bestandsvenster van de app (in de browser een upload en een download); een export heet naar de module of "Eigen modules", met de extensie .json. (3) **Plaatsen** (EG2): een klik op de naam kiest de module (nog een klik of Esc stopt; een gereedschap kiezen stopt ook; het gereedschap wordt Kiezen). De muis op een cel toont de geest: de blokken die erbij komen of anders worden, ook het vaste dek dat een lade op de cel eronder zet (LC2). De cel: de gekozen cel als die onder de muis ligt, anders de eerste lege cel onder de muis (de binnenste eerst), anders de eerste (`moduleDoel`). Kan het niet, dan is er geen geest en staat de reden met de remedie in het venster; de cel wordt niet rood gekleurd. De klik zet de module (één stap in Ongedaan maken, de cel is daarna gekozen, het plaatsen stopt) of toont de weigering bij de muis; er verandert dan niets. De melding `basisMaat` hoort bij het wisselen van basis (RP6) en komt bij het plaatsen niet voor: de afgeleide maten volgen de nieuwe cel zonder melding; de maat van de oude cel staat in de lijst. (4) **Een bestand dat niet te lezen is** (EG3, V563): het venster toont boven de lijst de melding met reden en remedie. Beschadigd (geen JSON, geen versienummer of geen lijst): de lijst is leeg en het bestand blijft onaangeroerd tot de eerste wijziging; dan bewaart de app het als `modules.onleesbaar.json` en zegt dat ("Het oude bestand modules.json was niet te lezen en is bewaard als …, in dezelfde map."). Nieuwer: de modules zijn te plaatsen en te exporteren; bewaren, hernoemen, weghalen en importeren zijn grijs met `moduleNieuwer`; het bestand blijft letterlijk gelijk. Niet te openen (geen rechten): een eigen reden en remedie (`melding.moduleNietGelezen.reden.opslag`), niet "geen versienummer"; een wijziging weigert met `moduleOpslag`. (5) **Een import** verandert het gekozen bestand nooit. De melding zegt hoeveel modules erbij kwamen ("2 modules geïmporteerd."), hoeveel niet gelezen zijn en waarom; een bestand dat geen export is: "Er is niets geïmporteerd." met de reden. Schrijven of lezen van een export mislukt: de nieuwe codes `moduleExport` en `moduleImport` (reden en remedie). (6) In `src-tauri` is niets veranderd: de map valt onder de rechten van `Documenten\Bound`, en een bestand uit het bestandsvenster is te lezen en te schrijven zoals een ontwerp (`dialog:allow-open`, `dialog:allow-save`). Niet gedaan, voor de gebruiker: de volgorde van de lijst wijzigen, zoeken, een plaatje per module, meer modules tegelijk plaatsen (vasthouden). | 80 tekens; 3 nieuwe codes | EG1, EG2, EG3 |
| V580 | Stap D; voorlopig. Herstel na het gebruik van de draaiende app door vier gebruikers; steeds het kleinste gekozen. (1) **Lade en Deurtje zonder kant** (MR26, MU15, MU18): weigert het HELE ontwerp de eerste kant (de wand met de armen van ZN2, een wand van de toren), dan komt de lade of het deurtje in de volgende kant die mag (voor, rechts, achter, links); mag geen kant en was de eerste reden `zwenkArmWand`, dan zegt de weigering dat (`zwenkArmVak`: "Op de voor- en de achterwand draaien de armen, en dit vak raakt de linker- of de rechterwand niet. Kies een vak tegen de linker- of de rechterwand."). (2) **De cel onder de muis bij meer rompen** (RP1; vervangt de volgorde van V574 (3)): eerst de romp van het deel onder de muis, dan de romp waarin gewerkt wordt, dan de andere; een klik op een wand telt tot 15 mm buiten de cel mee. Ook Kiezen (V) kiest zo de romp. (3) **Gum op een reeks lades** (LO3; akkoord van de gebruiker op 24 december 2026, ook bij één romp): de bovenste lade van een reeks op het bovenste niveau gaat altijd in één stap weg met haar ladeplank en haar niveau (er blijft geen leeg niveau achter); de onderste lade van een reeks van 3 of meer wordt geweigerd (`gumReeksOnder`: "Deze lade is de onderste van een reeks lades boven elkaar: zonder haar begint de reeks boven een dicht, leeg niveau en ligt een plaat in de opening van de lade erboven. Haal de lades van boven af weg: eerst de bovenste lade van de reeks."). (4) **Namen** (RP5): de statusbalk, de groepen en de kruimels noemen de romp ("Zwenkbak rechts · Bak buiten", "Bak 2"), niet het pad; de wortel van de kruimels heet naar de basis; de lagen van de toren heten "Bak n"; een kartondeel met de letters van een romp (ST1ZR, KL1T3) heet naar het deel en de romp ("Steun · Zwenkbak rechts"); de melding van het wisselen noemt de velden ("Hoogte zwenkbakken, Doorsnee splitpen"), niet de letters, en staat er tot de volgende handeling. (5) **Weigeringen en meldingen** (MB2): een weigering van een veld van de basis staat direct onder dat veld en het veld toont weer de waarde van het ontwerp; zij verdwijnt bij de volgende wijziging. Een gebroken kader van ZN2 (de bakken en de armen niet gebouwd) staat ook bij de maten in Basisdoos, en een romp die niet gebouwd is, is niet te kiezen (grijs met de reden). De botsingscontrole van H17.6 in de groep Bakken geldt niet voor een toren die in fasen beweegt (zij kent geen fasen en geen modules): daar staat een verwijzing naar het venster Meldingen (KB5, V577 (3)). Twee botsingen met dezelfde regel staan er één keer. De melding `torenVrijeHoogte` bij een deksel noemt alleen "Zet dit in de bovenste bak". (6) **Etiketvak** (SI3): past het standaard etiketvak niet (`etiketPast`), dan zijn het venster en de rand vóór het plaatsen te kiezen (bijvoorbeeld 30 × 10 met rand 5 op de wand van een zwenkbak). Een ander gereedschap dat een etiketvak dat er is in de weg zit (een gat, geen frontplaat meer), noemt dat etiketvak (`etiketInDeWeg`: "Het etiketvak in deze cel past dan niet meer. Haal eerst het etiketvak weg, of maak het kleiner of verplaats het."). (7) **3D en bediening**: de maatlijnen van een gekozen cel gaan mee met de romp in de open stand (V574 noemde dit als niet gedaan); het lusje van een lade in een doos met meer rompen hangt plat tegen het front (het stak door de wand van de romp ernaast); de optiezone schuift met het muiswiel en, bij meer rompen, met pijlen; Esc legt elk gereedschap weg; "Alleen deze" toont ook de inzet en de losse bak van de romp. Niet gedaan, voor de gebruiker: de namen van deze delen in de PDF (stap E); een grens voor de hoogte van de zwenkbakken naar boven; een schuif per romp. | 15; 3 | RP1, RP5, RP6, TO2, ZN2, LO3, SI3, MU15 |
| V581 | Stap D; voorlopig. De rest van stap D: herstel van de bediening en 3D na het gebruik van de draaiende app; steeds het kleinste gekozen, en bij één romp blijft alles zoals in 0.9.5. (1) **3D**: het etiketvak (SI3) is een bord met een echt venster (vier latten; de wand of het etiket is erdoor te zien); de vulling (SI1) heeft de kleur van het papier dat erover ligt; een vlak van een andere romp heeft de rol van hetzelfde vlak in de eerste romp, zodat de ladefronten van de linker en de rechter romp hetzelfde papier krijgen (een nieuw ontwerp; een bewaard bestand houdt zijn papier); de greepstip verdwijnt als de muis het beeld verlaat en volgt haar deel; "Uit elkaar" tilt een losse bak in een bak van de toren niet verder dan de onderkant van de bak erboven; het beeld past zich aan bij "Alleen deze" en bij een rompwissel. (2) **Open en dicht** (RP3): elke schuif noemt haar romp ("Romp links · Lade 1", "Bak 1 · Lade", "Bak 5 · Klep", "Lade onderin"); de lades tellen per romp vanaf 1 en een enkele lade heeft geen nummer; elke romp van de ladetoren en elke klep of elk deurtje heeft een eigen schuif, die de fasen op orde houdt; het deksel van de toren is het eerste deel van de schuif Open – dicht en gaat zichtbaar omhoog: de schuif heeft dan 3 delen van 1/3 (het deksel, helft B, de modules). (3) **Namen** (RP5): Eigenschappen › Sluiting noemt de romp en de lade, geen pad, en toont geen lusje van een lade met een knop; de groep van de maten heet "Romp" bij de ladetoren en "Doos" bij de zwenkniveaus (niet "Bak"); lange labels breken af in plaats van afgekapt te worden; "Maten tonen" staat op de romp waarin gewerkt wordt; een melding van de kern noemt haar romp en, bij een gebroken kader, de remedie; Ongedaan maken heet "Vakken" na een andere vakindeling; de helft van een bak heet bij de modulaire toren "Helft van bak n" (de tekst van de Bakkentoren blijft); de hulptekst van de gum bij meer rompen noemt de module; de tip van een eigen module begint met haar hele naam. (4) **Etiketvak** (SI3): ligt voor elke wand van de cel een ander deel (een bak van de toren, een romp van de ladetoren), dan zegt de remedie "In deze cel is geen wand vrij voor een etiketvak: laat het etiketvak hier weg"; kan een frontplaat hier niet, dan zegt het grijze etiketvak op de lade dat ("Een frontplaat kan hier niet: een etiketvak op deze lade kan dus ook niet"). (5) **Kiezen** bij meer rompen: een klik op een lade kiest de cel van die lade (lades boven elkaar liggen in het bovenaanzicht op dezelfde plaats); de maatlijnen volgen. (6) **Toren, scharnierhoek voor** (TO1): de tekst van een kant noemt de kant zoals de gebruiker haar ziet (voor en achter wisselen; bij een deurtje links en rechts); het ontwerp bewaart de kant van de bak. (7) **Esc** legt bij één romp alleen Niveau en Bak weg, zoals in 0.9.5; bij meer rompen elk gereedschap (V580 (7) gold voor elke doos). De gum op een reeks lades van V580 (3) blijft voor elke doos: het gereedschap "Lade erboven" maakt het niveau en de lade in één stap, en het lege niveau was daarna niet weg te halen. Niet gedaan: een klik met Kiezen precies op het lusje kiest de cel niet (het lusje is een sleepgreep); tussenstanden met twee rompen op een verschillende stand zijn niet met KB5 gekeurd (elk scharnier apart en alle samen wel). | 3 delen van 1/3 | RP1, RP3, RP5, TO1, LO1, LO3, SI1, SI3, EG1 |
| V582 | Stap D; voorlopig. **De lade onderin het middendeel van de ladetoren kan een knop krijgen** (LO1 zegt: met een lusje). De keuze Lusje of Knop staat in Eigenschappen › Basisdoos en wisselt met een klik van het gereedschap Greep op die lade; de lade staat met haar greep in Opbouw onder "Middendeel" (geen cel: niet te kiezen). Met een knop ligt het front 9,5 terug in de nis (de knop is 10 hoog en mag niet voor de rompen uitsteken: 10 + 2p − c = 9,4, naar boven op 0,5) en is de lade 9,5 korter; het lusje en zijn band vervallen en de knop staat bij de hulpmiddelen. Wordt de lade daardoor te kort, dan weigert het gereedschap met de reden en de remedie van het kader van de lade. Een klik met Greep op een deel zonder greep doet bij meer rompen niet stil niets: de app zegt waarop Greep werkt. Voorbeeld: de Ladetoren met een lade onderin: het front 9,5 terug; KB5 over de hele beweging: geen botsing. | 9,5 | LO1, LO2 |
| V583 | Stap D; akkoord bij STOP 2; vooraf, 24 december 2026. **Een keuze van de toren die TO2 breekt** voor wat er al in een bak staat (dak of deksel, de scharnierhoek, de helft van een laag), is geweigerd: de reden staat onder de keuze met de bak erbij, de keuze springt terug en het ontwerp verandert niet. Dat volgt MR22 ("een gereedschap dat niet kan, wordt geweigerd") en V574 (2) ("een weigering staat onder het veld"). Een maat (Ab, Db, het aantal, H, hb) gaat wel door, met de melding en de remedie (MR22). De tekst: "Dat kan niet: bak {bak}: {reden} Haal dat deel eerst weg (Gum) of zet het in een andere bak; kies daarna opnieuw." Voorbeeld: een toren met een deksel en een klep op bak 5: "Dak" is geweigerd ("Het dak ligt te dicht boven de bak"); bak 1 met een lade naar helft B: geweigerd ("Een lade kan alleen in de onderste bak van de vaste helft"). Vóór dit besluit ging de keuze door en stond er een melding of een botsing in Meldingen. | 3 keuzes | TO1, TO2 |
| V584 | Stap D; akkoord bij STOP 2; vooraf, 24 december 2026. **De hoogte van de zwenkbakken heeft een grens naar boven**: hb is ten hoogste de lengte van de bak (karton: Li van de bak + 2t). ZN1 en ZN2 geven alleen de grens naar beneden (32); zonder grens werd een bak van 500 op een doos van 60 aanvaard. De gebruiker koos deze grens ("lijkt me goed"). Het gereedschap weigert (`zwenkHoog`, reden "Een zwenkbak van {hoogte} mm is hoger dan hij lang is (ten hoogste {max} mm): hij hangt dan wankel aan zijn armen", remedie "Maak de bakken lager (ten hoogste {max} mm) of de doos langer"); een bestand of een kleinere doos met zo'n bak wordt gemeld (`zwenk-zwenkHoog`) en wel gebouwd. Voorbeeld: de Zwenkdoos: de bak is 117 + 4 = 121 lang: hb 121 mag, 121,5 en 500 niet. | 121 | ZN1, ZN2 |
| V585 | Stap E; voorlopig. **Een romp met eigen inhoud is in de handleiding een losse doos.** De app rekent hem apart uit: een modulaire doos met de basis bak, zonder deksel, met de maten en de ruimte van de romp en het papier van zijn vlakken. De stappen en de beelden van die doos zijn de stappen van de romp; de codes en de vellen heten zoals in het geheel (B1 wordt BT1, P4 wordt P14). Het karton is gelijk aan dat van de romp in het geheel. Een template geeft per soort romp een regel in `modulair.rompDelen`; de rest is voor elke doos met meer rompen hetzelfde. Voorbeeld: een toren met een deksel, een lade in bak 1 en een klep op bak 2: twee losse dozen. Een romp zonder eigen inhoud en een doos met één romp: zoals het was (G22). | 2 | RP5, TO1 |
| V586 | Stap E; voorlopig. **De volgorde.** De stappen van een romp staan bij elkaar op de plaats van zijn onderdeel, met de romp in de kop ("Bak 1: Bak bouwen"). "Karton snijden" en "Klaar" staan één keer, voor de hele doos. Gelijke rompen worden samen gebouwd, met × n in de kop en op de beelden van het bekleden, en met de vellen van elke romp onder Nodig. Daarna gaat de romp als één deel het geheel in. De regel "ga intussen verder met" noemt geen romp die al af is. Voorbeeld: vier bakken met dezelfde inzet in bak 2 en bak 4: "Bakken 2, 4: Bak buiten bekleden (× 2)", vellen P6 en P7. | × 2 | RP5, TO3 |
| V587 | Stap E; voorlopig. **De beeldcontroles gelden voor het geheel en voor elke losse doos**, met dezelfde grenzen en met de nummers van de handleiding. Geen controle is ruimer of uit. Voorbeeld: de 15 torens van `tests/h27-096-handleiding.zwaar.test.ts`: 0 tellende meldingen. Twee controles kennen de nieuwe vormen: BC30 rekent een bord dat op meer dragers geplakt wordt (SI3) niet als een verbinding tussen die dragers, en GV5 (24 uur drogen vóór de klep) telt de stap "Sluiting over de naad" van de ladetoren niet mee: de naad is geen klep (V600). | 0 | RP5 |
| V588 | Stap E; voorlopig. **Bakken verlijmen in de basis toren**: elke bak, leeg of met inhoud, gaat per laag in zijn helft, zoals bij de Bakkentoren. Alleen de helften staan open. Een lade, een ladeplank en de schotten van een indeling zitten al in hun bak en gaan mee; de schotten gaan met "Zet de schotten in de bak" in hun bak. De stap toont elke bak één keer en heeft daarom geen × n. Voorbeeld: twee bakken: bak 1 in helft A, bak 2 in helft B op 63 mm, aandrukken: 3 beelden. | 3 beelden; 63 | TO1, TO2, TO3 |
| V589 | Stap E; voorlopig. **De open toren** in het beeld "Klaar" en op het voorblad: het deksel staat naast de open toren op de tafel, 20 mm ernaast. Een lade staat zo ver uit als vrij is van de pen en de band. Voorbeeld: een klep op de bovenste bak staat open zonder dat het deksel erboven hangt. | 20 | TO1, TO2 |
| V590 | Stap E; voorlopig. **Het binnenvel van een bak met een opening over een hele wand** (drie wanden) ligt in de losse doos in de stand waarin elk wandpaneel op zijn eigen wand komt; een paneel is ten minste 5 mm breed. Voorbeeld: bak 1 met een lade: het vel heeft drie wandpanelen. | 5 | RP5, TO2 |
| V591 | Stap E; voorlopig. **De sluiting en de hoogte van een laag** in de basis toren: het beeld van de sluiting toont de helften open, en de maat van de hoogte heeft een tweede peillijn bij de bak. Zo blijven de controles BC2b en BC37 op 0. Voorbeeld: bak 2 op 63 mm boven de tafel. | 2 peillijnen | TO1, TO3 |
| V592 | Stap E; voorlopig. **De namen.** Elke regel van de stuklijst, het snijoverzicht, de uitslagen, de bouwvolgorde en de meldingen noemt de romp: een kartondeel met de romp erachter ("Klep · Bak 2"), een vel of een vlak met de romp ervoor ("Bak 2 · Bak buiten"). De PDF en de app nemen de naam uit dezelfde bron (`teken/rompnamen.ts`). In het snijoverzicht breken de cellen Code en Vel af. Voorbeeld: KL1T2 is "Klep · Bak 2". | – | RP5 |
| V593 | Stap E; voorlopig. **Het deksel passen op de basis toren**: het deksel gaat over de toren heen. De zin noemt de toren ("Zet het deksel op de toren.") en geen vak; onder Nodig staat geen lijm. | – | TO1, TO3 |
| V594 | Stap E; voorlopig. **Snijafval van een uitslag is geen papier in de beelden.** Bij een wand die helemaal opening is, houdt de uitslag een driehoekje van een paar millimeter over. In de beelden van een losse romp staat het niet als een los stukje papier. In de uitslag zelf staat het nog; een doos met één romp blijft zoals zij was (G22). | – | RP5 |
| V595 | Stap E; voorlopig. **De lussen in de dichte toren**: de lus van een lade en de lussen van een losse bak zijn slap. In de beelden van de dichte basis toren (deksel passen, klaar, voorblad) liggen zij naar binnen, achter de helften en onder het deksel; eerder staken zij door het karton. In de open toren staan zij zoals altijd. Voorbeeld: een losse bak in bak 2: de lussen steken 25 boven de losse bak uit (tot 148,9; de bodem van het deksel ligt op 125) en liggen in de dichte toren onder het deksel. | 25 | TO1, TO2 |
| V596 | Stap E; voorlopig. **De bouwvolgorde van de ladetoren** (het besluit dat V544 aan stap E laat). (1) Karton snijden; het middendeel bouwen; de rompen bouwen. (2) De linnen stroken van elk scharnier op het kale karton, vóór het bekleden: binnen 10 mm op elke plaat, buiten half op de romp en half op het middendeel. (3) Het middendeel helemaal af: buiten, binnen, de tussenbodem, de lade onderin. (4) De rompen: elke romp buiten; de sluiting (V600); elke romp binnen; de ladeplanken; de lades. De losse romp staat in de beelden van stap 4 zonder het middendeel; een regel onder Nodig zegt dat hij er al aan hangt. Voorbeeld: de binnenstrook ligt 10 mm op C van de romp en 10 mm op NC van het middendeel. | 10 mm | LO1, RP5 |
| V597 | Stap E; voorlopig. **De vellen van de ladetoren.** De strook van 27.29 om een romp wordt op de hoek van het scharnier geknipt: links op de hoek achter-rechts, rechts op de hoek achter-links. Elk stuk stopt op die hoek, zonder flap; het papier gaat niet over het linnen naar het middendeel. In de handleiding ligt elk stuk op zijn eigen wanden. Bij een romp zonder open wand ligt de naad van de strook op die hoek: de strook blijft één stuk, zonder overlap. Het middendeel is stuk per stuk; de korte wanden hebben geen omslag aan de open rand (daar ligt het linnen; het binnenvel loopt eroverheen, V625). Bij gelijke rompen toont de handleiding de linker romp (× 2) en noemt zij de vellen van de rechter romp, haar spiegelbeeld. Voorbeeld: een romp van 104 × 84 × 134 met lades heeft de stukken 205 × 166 en 101 × 166 (vóór V623 2 korter: 203 en 99); zonder lades één strook van 376 × 166. | 205 × 166; 101 × 166; 376 × 166 | LO1, RP5 |
| V598 | Stap E; voorlopig. **De tussenbodem en de lade onderin** zijn eigen onderdelen met eigen stappen. De tussenbodem wordt bekleed als een ladeplank en komt op een mal van de hoogte van het ladevak (42). De lade past erin na de tussenbodem. De stap voor het lusje staat er alleen bij een lade die zelf een lusje heeft, niet bij een lade met een knop of zonder greep. | 42 | LO1, V553 |
| V599 | Stap E; voorlopig. **Karton snijden met veel delen** (O-096-5, BC39). Heeft een ladetoren of een van haar rompen meer dan 60 kartondelen, dan ligt elk deel één keer op de tafel; de zin is "Snijd de delen zo vaak als op het snijoverzicht staat." Past de lijst onder Nodig dan niet op de bladzijde, dan staat er per deel één regel: de code, het aantal en de maat. Tot en met 60 delen, en bij elke andere doos, blijft het beeld zoals het was (G22). Voorbeeld: 10 lades per romp geeft meer dan 60 delen. | 60 | LO3, V546 |
| V600 | Stap E; voorlopig. **De sluiting over de naad is gebouwd** (LO1, H13; dit vervangt de laatste zin over de sluiting in V553). De pen ligt op de buitenwand van de rechter romp (C2), de lus op die van de linker romp (C1); dicht staan die twee wanden aan de voorkant van de toren, met de naad ertussen. Het midden van de lus ligt 12 van de rand; de vrije lengte van het lipje telt de naad mee. De stap "Sluiting over de naad" komt na het buitenvel en vóór het binnenvel van de rompen, met de rompen open; in het laatste beeld zijn zij dicht. De melding `ladetoren-sluiting` vervalt. Een gekochte metalen sluiting zoals op de afbeelding is niet gebouwd (O-096-3). | 12 | LO1, V553 |
| V601 | Stap E; voorlopig. **De bouwvolgorde van de zwenkniveaus** (ZN3). (1) Karton snijden. (2) De doos: bouwen, buiten bekleden, de gaten; dan de zwenkbak (× 2) hetzelfde. (3) De arm (× 8): de drie lagen verlijmen, bekleden, de gaten. (4) De armen met splitpennen op de doos, dan de doos binnen bekleden en haar inhoud plaatsen. (5) De zwenkbakken op de armen, dan de zwenkbakken binnen bekleden en hun inhoud plaatsen. Het binnenvel en het bodemvel dekken zo de lippen van de splitpennen af. Een zwenkbak hangt bij zijn binnenvel al aan de armen; zijn beelden tonen hem los en een regel onder Nodig zegt het. Het buitenlinnen van een deurtje komt vóór de armen. In de beelden met de open doos blijft een losse inzet in haar vak liggen. Voorbeeld: de doos van ZN1 heeft 15 stappen. | 15 | ZN3, RP5 |
| V602 | Stap E; voorlopig. **De bekleding van een arm** (ZN2; dit bouwt wat V557 openliet). Eén vel per arm, om de drie gelijmde lagen heen: de omslag boven en onder is de dikte van de arm plus de helft van zijn breedte min 0,5, zodat de twee flappen elkaar op de binnenkant bijna raken. Er komt geen los vel op de binnenkant: die ligt tegen de wand. De drie lagen gelden in de vouw en in de beeldproef als één plaat. Zonder papier op de armen: geen vel en geen stap. Voorbeeld: t = 2, arm 85,5 × 15 × 6: omslag 6 + 7,5 − 0,5 = 13, acht vellen van 111,5 × 41. | 13; 111,5 × 41 | ZN2, V557 |
| V603 | Stap E; voorlopig. **Twee samenvoegingen met splitpennen** (ZN3): de armen op de doos en de zwenkbakken op de armen, elk met acht splitpennen onder Hulpmiddelen, zonder lijm en zonder droogtijd. De laatste twee beelden zijn een controle met het bestaande symbool: dicht liggen de bakken precies op de rand van de doos (ZN1), open draaien zij vrij naar buiten (ZN4). Een splitpen is getekend met zijn kop. De stip met ring en de doorsnede arm, wand en splitpen van V530 (akkoord bij STOP 1) kwamen erbij in stap F (V624). | 8 + 8 | ZN3, ZN4, V530 |
| V604 | Stap E; voorlopig. **De aftekentekening van de draaipunten** (ZN2, ZN3): een eigen stap "gaten voor de splitpennen" na het buitenvel van de doos, van de zwenkbak en van de arm: de wand of de arm plat, het gat op ware grootte met zijn merk en de maten vanaf de randen, daarna "Prik alle gaten". Het gat is de doorsnede van de splitpen plus 0,5. Voorbeeld: splitpen 4: gat 4,5; acht gaten in de doos, vier per zwenkbak, twee per arm. | 4,5; 8, 4 en 2 | ZN2, ZN3 |
| V605 | Stap E; voorlopig. **Een romp waarvan een wand helemaal ontbreekt** (toren, ladetoren, zwenkniveaus): het buitenvel is ook bij één gewone lade een strook om de drie andere wanden, zonder naad, zoals bij de lades boven elkaar van 27.29. Het vel had daar een baan papier over de open kant, en in de beelden vouwde de strook schuin en lag de opening op de wand ertegenover. Dozen met één romp houden hun oude vel. Is een wand van een romp even groot als de bodem (een zwenkbak van 121 hoog), dan begint het kruis op de bodem. Voorbeeld: de zwenkdoos met een lade rechts: 676 × 94 in plaats van 803 × 94. | 676 × 94 | RP5, V590 |
| V606 | Stap E; voorlopig. **Het etiketvak in de handleiding** (SI3): een eigen onderdeel. Snijden en bekleden is één stap; daarna gaat het bord op de afgewerkte wand of op de losse frontplaat, als eerste samenvoeging, met lijmstroken links, rechts en onder van de halve rand, ten hoogste 6 mm breed; de bovenrand blijft open. Per wand één stap; gelijke borden op dezelfde soort plaat: één stap met × n en n vellen in de papierlijst en de uitslag (er stond één vel voor twee borden). Het venster is in de beelden een gat; is de wand afgesneden of doorzichtig, dan is het bord dat ook. Het lusje van een lade zit op de frontplaat, niet op het bord. Voor de handleiding vervangt dit de plaats in V558. Voorbeeld: twee borden 70 × 45: 2 vellen van 94 × 69. | 6 | SI3, V538, V558 |
| V607 | Stap E; voorlopig. **De voetjes in de handleiding** (SI2): een eigen onderdeel. De laagjes op elkaar lijmen, bekleden met een strook van 45 × 6 (4 × 10 + 5 overlap; hoogte 3 × 2) uit een rest van het buitenpapier (geen vlak en geen uitslag), en onder de doos plakken: de doos omgedraaid, met een mal van 60 × 10. Bij een kast pas als de bak op de kast staat, bij de zwenkniveaus na de bakken, altijd vóór losse of schuivende delen. Een gekocht voetje heeft alleen de laatste stap. Op het kartonvel staat de naam van een laagje (VJ1 … VJ12) klein in het laagje zelf; ernaast vielen de namen over elkaar. | 45 × 6 | SI2, V537, V560 |
| V608 | Stap E; voorlopig. **De vulling in de handleiding** (SI1): een eigen stap vóór het bovenvel (lijm 5 binnen de rand, 10 vrij van het scharnier; de vulling niet platdrukken). Vanaf die stap droogt het deel in elke stap zonder gewicht; daarbij staat geen nieuw teken (W17), alleen de zin. Het kruisvel van een gevuld deksel van de bak is in de beelden getekend zonder de extra dikte van de vulling; de maten op de uitslag en onder Nodig kloppen wel. | 5; 10 | SI1, V536 |
| V609 | Stap E; voorlopig. **Veel gelijke delen in een beeld** (LO3, ZN2): bij meer dan 9 gelijke lades staat de code in "lade passen" één keer op de stapel, en in een zwenkdoos ligt elk deel één keer op de tafel bij Karton snijden (24 lagen van de armen). Zo blijven de beeldcontroles 0 zonder een ruimere grens, ook bij 4, 8 en 12 lades in een gewone basisdoos (O-096-5). | 9 | LO3, ZN2, V599 |
| V610 | Stap E; voorlopig. **De omslag van het etiketvak** (SI3): 12, maar nooit breder dan de rand van het bord. Bij een smallere rand viel de omslag over het venster. Voorbeeld: bord 70 × 40 met rand 10: vel 90 × 60 (omslag 10) in plaats van 94 × 64. | 90 × 60 | SI3 |
| V611 | Stap F; voorlopig. **Vier voorbeeldkaarten** (MT55): Toren met lade en klep (BT-e: bakken 124 × 124, hoogte 62, lade in bak 1, klep op bak 2), Ladetoren (de doos van de foto: per romp 5 lades met een knop, een lade onderin het middendeel, pen en lus in plaats van de gekochte haakjes, O-096-3), Zwenkdoos (het voorbeeld van ZN1) en Doos met gevuld deksel, voetjes en etiketvak (de Lege basisdoos met deksel, vulling 3, blokjes en een venster van 60 × 20, rand 5). Een eigen gegevenslijst (`VOORBEELDEN_VORMEN`), zodat de metingen van de oudere kaarten gelijk blijven. Zoeken zonder resultaat in Templates en Ontwerpen geeft "Niets gevonden" met de gezochte tekst. | 4 kaarten | TO1, LO1, ZN1, SI1, SI2, SI3 |
| V612 | Stap F; voorlopig. **De matrix van de nieuwe vormen** (MT53): twee paarsgewijze reeksen. (1) `modulair-vorm-*`: toren met dak, toren met deksel, ladetoren en zwenkdoos, met inhoud per romp, 4, 8 en 12 lades, een eigen module, vulling, voetjes, etiketvak en drie maten. (2) `modulair-vormdoos-*`: dezelfde keuzes op de gewone basisdozen. Een paar dat een regel verbiedt, staat met die regel in de lijst. Samen met de vier kaarten in drie maten 112 ontwerpen erbij: 1680 in plaats van 1568. | 112 | MT53, LO3, EG2 |
| V613 | Stap F; voorlopig. **Elk deel één keer bij Karton snijden** (V599): vanaf meer dan 45 delen (V599 zei 60), en ook in een gewone basisdoos met 4 of meer ladeplanken (LO3). Met 8 lades, tussen 45 en 60 delen, lagen er codes op elkaar. | 45 | LO3, V599 |
| V614 | Stap F; voorlopig. **Het zicht bij veel lades en in een toren** (KH4, KH5, MR20). Een beeld van een samenvoeging dat ook met een beeld van achter geen 60 % haalt, snijdt de delen ervoor laag af. Tot acht delen worden een geest, zo nodig twee tegelijk. Staat het werkstuk op een deel dat een geest is, dan wordt dat deel weer dicht. Past een laag van een toren niet langs de pen, dan gaan pen en lipje een halve slag opzij, met de zin "Buig de pen opzij." Alleen waar een beeldcontrole anders rood is; geen controle is ruimer gemaakt. | 8; 60 % | TO1, LO3, KH4, KH5 |
| V615 | Stap F; voorlopig. **Wat de matrix in de nieuwe vormen herstelde**: de bovenplaat van de ladetoren rekent met de afgeronde wandhoogte (Hi 137,7: 139,5), zodat zij niet boven de wand uitsteekt; de onderkant van de voetjes blijft kaal en de binnenkant van een zwenkarm telt mee als bekleed vlak; de maatlijnen en de namen van de maten kennen de toren en de ladetoren. | 139,5 | LO1, SI2, ZN3, H1.1 |
| V616 | Stap F; voorlopig. **Rood in 3D bij een toren** (H17.6): de inhoud van een bak draait mee met zijn helft: een klep, een lipje en een lus. Zij telden als stilstaand; een klep op bak 2 maakte de wanden van haar eigen bak al bij 1° rood. | 1° | TO2, RP4 |
| V617 | Stap F; voorlopig. **Snelheid**: de proef rekent het zicht van een beeld en de vlakken van een blok één keer; blokken die samen bewegen, krijgen hun stand één keer; de tests draaien met 64 MB voor korte waarden. Dezelfde uitkomst: alle 1568 matrixhashes zijn gelijk. De snelheidsgrens voor een reeks lades (V547) is niet verruimd. | 64 MB | MU11, V547 |
| V618 | Stap F; voorlopig. Uit het nakijken: **De handleiding van de ladetoren na het nakijken** (LO1, LO3). (1) De strook linnen van een scharnier is niet meer te zien zodra er papier op de plaat ligt: zij ligt eronder. (2) De stap "Sluiting over de naad" (ook in de toren) noemt onder Nodig de pennen, de lipjes, het linnen band voor de lus met zijn lengte en het mes. De lengte van het band voor één lus is de afstand van de sneden + 2 × (de hoogte van de lus + t) + 2 × 15 (S5a). De tekst noemt de romp bij de plaat (beide heten C), telt de plaats vanaf de onderkant en geeft de afstand van de twee sneden tot de rand; het beeld toont die afstand en de naam van de romp, en de loep vergroot ten hoogste 7 keer. (3) In een romp van een doos met meer rompen drogen de ladeplanken tegelijk: een mal per ladeplank, met het aantal per romp onder Nodig en het totaal in de stuklijst; de beelden dragen × 2 bij twee gelijke rompen. (4) De maat van de mal onder de tussenbodem staat aan het eind dat in beeld is, en het beeld van het plaatsen toont de achterwand en beide zijwanden. Een doos met één romp en de Bakkentoren veranderen niet (G22). Voorbeeld: t = 2, afstand 10, hoogte 4: 10 + 2 × 6 + 30 = 52; de sneden op 12 − 5 = 7 en 12 + 5 = 17; twee rompen met elk 5 lades: 2 × 4 = 8 mallen. | 52; 7 en 17; 8 | LO1, LO3, S5a, GV3, V600 |
| V619 | Stap F; voorlopig. Uit het nakijken: **De voetjes en de splitpennen in de handleiding** (SI2, ZN3). De mal voor de voetjes (60 × 10) staat ook in de stuklijst. De stap "Voetjes onder de doos lijmen" noemt onder Nodig de vier voetjes, de meetlat en het potlood. Van boven vallen de voetjes achter de wanden (zij staan 10 naar binnen); de zin bij het terugdraaien zegt dat. Een doorzichtige doos met de voetjes erin is geprobeerd: BC2b keurt dat beeld af (0 %), en de controle is niet verruimd. De koppen van de splitpennen blijven ook in "Klaar", op het voorblad en bij de voetjes te zien. Voorbeeld: de Zwenkdoos toont in "Klaar" 16 koppen. | 60 × 10; 16 | SI2, ZN3, GV3, V607 |
| V620 | Stap F; voorlopig. **Een toren met dak van 73 × 73: helft B buiten bekleden** (O-096-39; BR4, KH4, BC2c). (1) Het vel om een driehoek van de basis toren ligt met de lijmkant op het karton. Bij twee bijna gelijke rechte zijden paste het gespiegeld even goed; dan stond de helft op haar kop, met het vel erbovenop. (2) Omslagen op twee evenwijdige kanten zijn vanuit geen enkele camera samen te zien. Het eigen beeld van achter toont dan de omslagen die het beeld zelf niet laat zien; de andere zijn daar al gevouwen, en de nummers beginnen weer bij 1. Alleen waar BC2c anders rood is, en alleen als elke omslag in één van de twee beelden 60 % haalt. Geen controle is ruimer gemaakt. | 60 % | TO1, V614, BR4, KH4, BC2c |
| V621 | Stap F; akkoord bij STOP 2; vooraf, 24 december 2026. **Een cel die niet bereikbaar is, staat bij elke doos in het venster Meldingen** (DK7; O-096-26, antwoord van de gebruiker: ja). V576 (3) zette de meldingen van de kern alleen bij een doos met meer rompen in dat venster. Nu staat "Deze cel is niet bereikbaar (vak {vak}, niveau {niveau}): er ligt een vast dek op. …" er ook bij één romp, en zij telt mee op de chip Meldingen. De andere meldingen van de kern blijven bij één romp in het venster Stuklijst, zoals vóór 0.9.6. Voorbeeld: de Ladedoos zonder de lade in vak 3. Geen berekening, tekening of handleiding verandert. | 1 melding | DK7, V576 |
| V622 | Stap F; voorlopig. **De vellen op de driehoeken DD van een toren met dak: lijmkant op het karton, ook binnen** (TO1, BR4, HL8a; aanvulling op V620). In de stap "helft binnen bekleden" lag het binnenvel van DD in de handleiding met de lijmkant van het karton af; daardoor stond de helft op haar kop. Twee oorzaken. (1) De keuze van V620 (de stand met de lijmkant op het karton) gold alleen voor het buitenvel; nu ook voor het binnenvel. (2) Van de twee vellen van een helft (DD onder en DD boven) is het tweede het spiegelbeeld van het eerste (HL8a). Het binnenvel ligt op de andere kant van DD dan het buitenvel: zijn de rechte zijden ongelijk, dan past het eerste vel niet op de binnenkant van de onderste DD, het tweede wel. Het beeld toont dan dat tweede vel; "× 2" en de P-code blijven. Met de scharnierhoek voor (M9) geldt hetzelfde voor het buitenvel. De vellen, de uitslagen en de aftekentekeningen veranderen niet, en geen controle is ruimer gemaakt. De oude Bakkentoren blijft zoals zij was (G22, O-096-46). Voorbeeld: Ab × Db = 124 × 124: helft B staat rechtop en het vel ligt 2 (t) boven de tafel, op de onderste DD; 140 × 160: hetzelfde in beide helften, met het tweede vel. | 2 vellen; t = 2 | TO1, V620, BR4, HL8a, M9 |
| V623 | Stap F; akkoord bij STOP 2; vooraf, 24 december 2026. **Geen naad in de ladetoren bij lusjes en halve manen** (LO1, H18.1). Besluit van de gebruiker: "Ik wil niet dat er een naad is bij de ladetoren wanneer er linnen lusjes of uitsparingen als grepen gebruikt worden." **Voorlopige uitwerking:** (1) Een halve maan, of geen lades: de naad van de formule is 0. Het middendeel blijft naar boven op 0,5 afgerond (H1.1), dus gebouwd is de naad 0 tot 0,4. (2) Een lade met een lusje zonder frontplaat: ook 0. Haar front ligt 1 terug achter de voorrand van de romp en de lade is 1 korter (0,6, naar boven op 0,5); haar achterwand en de ladeplanken blijven staan. Het lusje raakt dicht het lusje en de romp ertegenover niet. Dit geldt ook als een andere greep de naad openhoudt, zodat een lade niet verandert door haar buren. Alleen de ladetoren (kolom `lusjeTerug` van de tabel van RP2); de lade onderin het middendeel houdt haar lusje in c = 1. De handleiding zegt bij "Lade passen" hoever het front terug ligt. (3) Een knop: 2 × (zijn hoogte + p) + 1, zoals het was; één knop is genoeg voor het geheel. (4) Een losse frontplaat: 2 × (haar dikte + 2p) met een halve maan; + 2 × 0,6 met een lusje erop; met een knop of een etiketvak zoals het was (met de 1). (5) Het lipje van een deurtje in de voorwand: 2 × 0,6; de knop zoals het was. (6) De wanden: zijn de lades de hele voorkant van een romp, dan eindigden haar wanden C 2 achter het vlak van de voorwand die er niet is; dicht bleef daar, ook met een naad van 0, 4 open. Alleen in de ladetoren lopen de wanden C nu door tot de voorrand (t langer) en is A t dieper (de kolom `wandenDoor` van RP2); het vel om de drie wanden, het binnenvel en het bodemvel volgen (V597: 205 en 101 in plaats van 203 en 99). Blijft er een strook boven of onder de opening, dan ligt zij tussen de wanden C (2t korter); de vellen blijven dan gelijk. De rompen raken elkaar dan of liggen tot 0,4 los; draaien kan, want elk punt van een romp beweegt vanaf het begin van de naad af (KB5: geen botsing). De sluiting met pen en lus (V600) meet van wand C tot wand C: het lipje is met lusjes 6,5 korter (de vrije lengte 24,5, was 31) en met knoppen 4 korter (46, was 50). Voorbeeld: de Ladetoren met lusjes: middendeel 168,5 breed (was 171), naad 0,1 (was 2,6), lades 98 × 22 × 79 (was 80), A 100 × 82 en C 82 × 134 (was 80). De kaart Ladetoren heeft knoppen: haar naad blijft 21,4; alleen haar platen A en C en hun vellen zijn 2 langer. (7) In de handleiding mag een wand van de open romp (een kwartslag gedraaid) nu ook laag afgesneden worden (KH5a, het vangnet van V614), als een beeld van een samenvoeging anders geen 60 % van het doel laat zien: de lade onderin het middendeel. (8) **Het lusje is in de ladetoren zo lang als zijn front toelaat** (in plaats van de 80 van LT5; herstel na het nalezen). Een lusje van 80 steekt 22,6 uit; op een front van 22 hangt het 11,6 onder de lade en klemt het dicht tussen de rompen. Nu: de snede op de halve hoogte van de lade, maar ten minste 9 boven de onderrand; buiten blijft ten hoogste (de snede − 1) en nooit meer dan bij LT5 (22,6; op een frontplaat van 3 is dat 19,2); de lijmeinden zijn ten hoogste 15 en lopen niet verder dan de bovenrand en de ladebodem (met een frontplaat ligt het binnenpapier er al: p minder), naar beneden op 0,5. De lengte = 2 × buiten + 2 × (t + 2p), met een frontplaat + 2 × (haar dikte + 2p), + de twee lijmeinden, naar beneden op 0,5. Op een frontplaat telt de onderrand van die plaat. Gelijke lades krijgen één lengte. Dit geldt voor elk lusje aan een lade van een romp en aan de lade onderin het middendeel. Voorbeeld: lade 98 × 22: snede op 11, buiten 9,85, lijmeinden 11 en 9, lengte 44,5; de bovenste (24,5 hoog): 49; de laagste lade (15 hoog): snede op 9, buiten 7,85, lengte 33,5; een hoge lade: 80. 3D, de stuklijst en de handleiding rekenen met dezelfde lengte. Het lipje van een deurtje (GP2) ligt om zijn eigen rand en klemt niet. (9) De handleiding zet de maten in de zin onder het beeld en in het beeld zelf: het front 1 achter de voorrand, de lengte van het lusje, hoe ver het buiten blijft en de lijmeinden. De loep toont beide lijmeinden; "Nodig" van de stap noemt het band met zijn lengte en het mes; bij lusjes van meer lengten noemt de stuklijst bij elke lengte de fronten (LV1, LV2, NLV). (10) **Het dek boven een lade** (herstel na de tweede controle). Met één lade per romp ligt er geen ladeplank op, maar het vaste dek DK1; dat eindigde 3 achter de voorrand, zodat van boven 6,5 open bleef (karton tot karton). Het dek loopt nu voor door tot de voorrand (het karton p erachter); links, rechts en achter blijft de speling 0,5 (MS7). Van boven is er dan 0,9 karton tot karton: 0,5 naad en 2 × p, met het papier erop 0,1. Een klep, een los dekseltje en een schuifdeksel houden hun speling: zij bewegen, en hun lipje steekt uit (O-096-54). | naad 0 (gebouwd 0 tot 0,4); front 1 terug; A en C 2 langer; lusje ten hoogste 80 | LO1, LO2, LO3, LT5, BV3, V531, V553, V570, V597, V600 |
| V624 | Stap F; akkoord bij STOP 1; vraag 17 (V530); de uitwerking voorlopig. **De twee tekens van de zwenkniveaus** (W17; ZN3, ZN4; een aanvulling op 25.2.3). (1) **Het draaipunt:** een zwarte stip met een zwarte ring (straal 1,1 mm op papier, met een witte rand) op het hart van de splitpen, boven op de delen. Zij staat waar de lezer een draaipunt nodig heeft: bij "Steek een splitpen door elke arm" (de armen op de doos: 4 per kant, op het gat in elke arm; de bakken op de armen: 8 per kant, ook de punten die al vastzitten) en bij de proef "Zwenk open" (de 8 aan de voorkant). Een splitpen die nog onderweg is, heeft zelf geen stip: bij de armen hangt hij 60 los voor zijn arm, met de naam "splitpen". Een pijl die op een draaipunt eindigt, stopt voor de ring. Een loep toont de stippen in haar detail ook. (2) **De inzet "doorsnede":** in de cirkel van de loep (zoals de inzet "van boven", V287) recht door het hart van een splitpen, langs de arm; buiten is boven. De lagen liggen op volgorde en op één schaal, uit `zwenkMaten`: de kop 1,5, de beklede arm (3 × t en 2 × p), de wand met haar buitenpapier (t + p; de kleur van het deel waar de benen op liggen: de doos of de zwenkbak) en de benen (1 dik, 6 aan elke kant van het hart), met de splitpen in zijn gat. Het binnenpapier staat er niet in: dat komt pas in de volgende stap (V601). Zonder papier op de armen (V602) heeft de arm geen papierlaag. De namen kop, arm, wand en benen staan erbij; de benen hebben de actiekleur. Zij staat één keer per samenvoeging, bij "Vouw binnen de benen plat". (3) De legenda heeft voor elk teken een regel, alleen bij een ontwerp dat het gebruikt; de pijlen staan daar dichter op elkaar, zodat de regels van de symbolen ten minste 5,6 mm uit elkaar staan. Voorbeeld: de Zwenkdoos: de lagen 1,5 + 6,4 + 2,2 + 1 = 11,1; de splitpen 4 in het gat 4,5; de kop 8; 24 + 8 = 32 stippen in 5 beelden, 2 doorsneden. | 2 tekens; 32; 2; 11,1 | ZN3, ZN4, V530, V603, 25.2.3 |
| V625 | Stap F; voorlopig; 24 december 2026. **Geen kaal karton bij het scharnier van de ladetoren** (LO1, H15.3, N49, N54; herstel van V597). (1) **De oorzaak.** Een arm van het binnenkruis is Hi − o + 2 (H15.3): hij rekent op de omslag van 15 van het buitenvel. De korte wanden NC van het middendeel hebben die omslag niet (N54, V597): daar ligt 10 linnen. Tussen het linnen (0 tot 10 van de voorrand) en het papier (vanaf 13) bleef 3 mm karton kaal, bij elke maat en dikte. (2) **De regel.** Op een wand met het linnen van een scharnier loopt het binnenpapier over het linnen heen, tot 2 van de rand (N49: het scharnier ligt onder het papier; 2 is de afstand van elke spiegel, BB9, BK3): de arm op NC is Hi − 2; op de bodem en het dak NB blijft hij Hi − o + 2. Het papier komt niet in de spleet: 2 linnen blijft bij de rand te zien en het scharnier draait vrij. Met een lade onderin is er naast de lade ten minste 0,9, van karton tot karton (H11.5: per kant (4p + sl) ÷ 2, met p 0,2 en sl 1). Daar gaan het papier van de lade (p, 0,2), het linnen (0,3) en het binnenpapier (p, 0,2) nog af: er blijft per kant ten minste 0,2 vrij (sl ÷ 2 − 0,3, bij elke p). (3) **Een lage arm.** Is Hi − o + 2 kleiner dan 3, dan heeft het kruis alleen de armen op NC. (4) **De handleiding.** Is de achterwand vierkant, dan past het vel ook een kwart gedraaid; de lange armen liggen altijd op NC. (5) **De rompen.** Daar speelt het niet: het linnen ligt op de buitenkant van B1 en C, onder het buitenvel; binnen in een romp ligt geen linnen. (6) **De voorranden in beeld.** In 3D en in "Klaar" bleven randen grijs die papier hebben: de randen en de boog van een ladefront met een halve maan (het buitenvel slaat er 15 omheen, BK4) en de voorrand van de ladeplanken en de bovenplaat (27.29). De vellen klopten; alleen de kleur is hersteld, alleen in de ladetoren. Een gewone doos met een halve maan houdt haar beeld (G22; O-096-56). Voorbeeld: Li 100, Wi 80, Hi 132, Dm 60, t 2: het binnenvel van het middendeel is 276,5 × 220 (het was 254,5 × 220). De schets: `docs/0.9.6/schets/ladetoren-bekleden.svg`, plaatje 2. | arm op NC: Hi − 2 (56); vel 276,5 × 220; 2 linnen in zicht | LO1, H15.3, N49, N54, V597 |
| V626 | Stap F; voorlopig; 24 december 2026. **Herstel na de eindcontrole van V624 en V625.** (1) **De voorrand van NC is linnen** (LO1, V597): het buitenvel van het middendeel heeft daar geen omslag en de binnenstrook van het scharnier loopt eroverheen. In 3D en in "Klaar" had de rand toch de kleur van het buitenpapier; nu die van het linnen. Alleen de kleur; geen vel verandert. (2) **Elk paar benen in beeld** (ZN3, KH5a): bij "Vouw binnen de benen plat" is elk paar benen op zich voor ten minste 60 % te zien; ligt er een achter een zijwand (splitpen 2, in de hoek), dan is die wand laag afgesneden. Zo ligt het cirkeltje van de doorsnede altijd op benen die te zien zijn. (3) **De namen in de doorsnede** vallen heel binnen de cirkel, 0,6 mm naast het gat; bij een brede splitpen (8) is de doorsnede daarvoor kleiner getekend. (4) **De losse splitpen bij de zwenkbakken** hangt 60 voor haar arm (het was 30), zoals bij de armen op de doos: zij ligt vrij van elke stip. De loep toont één pen met haar pijl en haar stip. (5) **Het zicht bij "middendeel binnen bekleden"**: door de langere armen (V625) is het papier in enkele beelden iets minder te zien als een doorzichtig deel meetelt als dicht (BC2b, een telling): in vijf ladetorens van de matrix één keer meer. Geen controle is rood en geen grens is ruimer. | voorrand NC: linnen; elk paar benen ≥ 60 %; pen 60 voor de arm | LO1, ZN3, ZN4, V597, V624, V625 |

## 28. Magneetsluiting (vanaf 0.8.5)

**Status: akkoord (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.5).** De voorstellen V8 … V12 (28.8) zijn besluiten. Bron: het plan 0.8.5 (MG1–MG12, 7.3 Template Magneetdoos), de besluiten B5 en B12 en het bouwplan 0.8.5 (MM1–MM12). Dit hoofdstuk bevat alleen wat 0.8.5 bouwt. De rest staat in 28.6.

- De nummers MG1–MG12 zijn de nummers van het plan. Nieuwe regels: MG13–MG16.
- De voorbeelden: **Magneetdoos** 200 × 110 × 70 (voorstel V8), t = 2, p = 0,2, l = 0,3, uk = 3, g = 3, magneet blok 10 × 10 × 1,5. De test `tests/h27-h28-regeldocument.test.ts` rekent elk voorbeeld na.

### 28.1 Soort en magneet

| # | Regel |
| --- | --- |
| MG1 | `Sluiting` krijgt een soort: "pen" (pen en lus, H13), "magneet" of "geen". Zonder soort: het gedrag van 0.8.4 (`aantal` 0 = geen sluitpennen, SP1). In 0.8.5 werkt de soort magneet alleen op de template Magneetdoos (MG14); die heeft de keuze "Magneet" en "Geen" (voorstel V12). Het aantal paren volgt S3 (1, 2 of 3), of de gebruiker kiest het. Voorbeeld: voorwand 204 lang (90 … 250) → 2 paren. Li = 80 → 1 paar op 42; Li = 260 → 3 paren op 58, 132 en 206. |
| MG3 | Een paar is **magneet + magneet** (standaard, besluit B12) of **magneet + staalplaatje**. Het staalplaatje is 4 groter in lengte en breedte (schijf: in doorsnee) en even dik als de magneet; het zit in de voorklep, de magneet in de voorwand (voorstel V11). Voorbeeld: bij een blok 10 × 10 × 1,5 hoort een staalplaatje 14 × 14 × 1,5; 2 paren = 2 magneten en 2 staalplaatjes. |
| MG4 | Standaardmagneet (besluit B5): **blok 10 × 10 × 1,5** (1,5 = de dikte). Vormen: blok en schijf. Keuzelijst: blok 10 × 10 × 1,5 · blok 10 × 5 × 1 · schijf Ø 10 × 1 · schijf Ø 10 × 1,5 · eigen maat. Een blok ligt met zijn zijden evenwijdig aan de randen van de plaat. De magneten staan in de stuklijst onder Hulpmiddelen. Voorbeeld: 2 paren magneet + magneet: "4 magneten blok 10 × 10 × 1,5". |

### 28.2 Plaats

| # | Regel |
| --- | --- |
| MG2 | Een **magneetpaar** = twee plaatsen die in de dichte stand tegenover elkaar liggen. Er is één bron: de plaats op de voorwand. De app rekent de plaats in de voorklep daaruit, via de dichte stand. Het paar klopt dus altijd (± 0,1). Voorbeeld: voorwand 204 lang, x = 45 → in K4 (210,5 lang): 45 + (210,5 − 204) ÷ 2 = 48,25 van de rand; beide liggen 57 van de middenlijn. |
| MG12 | **Plaats op maat.** Elk paar heeft twee maten op de voorwand: x = van de linkerrand van de voorwand (buitenmaat, van voren gezien), y = van de onderkant van de voorwand. De gebruiker typt ze, of sleept de magneet over de wand met het gereedschap Sluiting: stap 1, met Alt 0,1 (bouwplan MM10, zoals SG3). "Symmetrisch" (standaard aan) spiegelt de paren om het midden van de wand (SG4). Een versleepte plaats is vastgezet; de knop Automatisch zet MG13 terug (SG6). De regel "boven de hoogste opening in de wand" is een functie met een lijst openingen; in 0.8.5 is die lijst leeg. Voorbeeld: paar 1 naar x = 60 slepen met symmetrie aan → paar 2 op 204 − 60 = 144; y blijft 11. |
| MG13 | **Automatische plaats** (bouwplan MM3). Langs de lengte: de verdeling van S3 over de lengte van de voorwand (afstand tot het eind 0,22 × lengte, minstens 30), afgerond op 1 (voorstel V10). In de hoogte: het midden op (grootste maat ÷ 2 + 5) van de vrije rand van de voorklep, naar boven op 1. Voorbeeld: voorwand 204 × 72: 0,22 × 204 = 44,88 → x = 45 en 159; de vrije rand van K4 ligt 0,5 boven de onderkant van de voorwand: y = 0,5 + 10 = 10,5 → 11. Dat is 57 links en rechts van de middenlijn; in K4: 48,25 en 162,25 van de rand, 10,5 van de vrije rand. |
| MG6 | **Grenzen** (bouwplan MM4). Het midden van een magneet ligt ten minste (grootste maat ÷ 2 + 5) van elke rand van zijn plaat (de voorwand en de voorklep). Tussen de middens van twee paren ligt ten minste 40 (zoals SG5). Slepen stopt bij een grens; een getypte maat buiten een grens geeft een melding met remedie. Voorbeeld: blok 10 × 10: 10 ÷ 2 + 5 = 10; y = 8 is te laag: "De magneet ligt 8 van de rand (minimum 10). Sleep hem naar binnen of kies Automatisch." |

### 28.3 Inkeping, verstopt en tussenlaag

| # | Regel |
| --- | --- |
| MG5 | **Inkeping in het grijsbord** (besluit B5). Diepte = de dikte van de magneet; lengte en breedte = de magneet + 0,5 (schijf: doorsnee + 0,5). De magneet ligt vlak met het bord. De inkeping gaat niet door de plaat: er blijft ten minste 0,5 bord over. Anders een melding: "Gebruik een dunnere magneet of dikker bord." De kartonindeling verandert niet. Voorbeeld: blok 10 × 10 × 1,5 → inkeping 10,5 × 10,5, 1,5 diep; bij t = 2 blijft 2 − 1,5 = 0,5 over: de grens, geen melding. Bij t = 1,5 blijft 0 over: melding. |
| MG5a | **Altijd verstopt** (besluit B5). De magneet in de voorwand ligt aan de buitenkant van de wand, onder de buitenbekleding van de bak. De magneet in de voorklep ligt aan de binnenkant van K4, onder de binnenbekleding van de kast. In de klare doos is geen magneet zichtbaar. De 3D-weergave toont de magneten alleen met het gereedschap Sluiting of met "Scharnieren tonen" (H21). Voorbeeld: de Magneetdoos met 2 paren toont in 3D 0 magneten, en met het gereedschap Sluiting 4. |
| MG8 | De magneet komt **vóór het bekleden van zijn plaat** (zoals het scharnier onder het papier, N49). Voorwand: na het skelet van de bak, vóór "bak buiten bekleden". Voorklep: vóór K4 op het linnen komt. De bekleding zelf is de enige laag over de magneet; geen extra strook. Voorbeeld: over de magneet in de voorwand ligt 1 laag papier (p = 0,2). |
| MG7 | De app toont de **tussenlaag** in mm: alle lagen tussen de twee magneten in de dichte stand, plus de speling. Lagen: het papier van de bak (p), het binnenvel van de kast (p, BB9) en, waar de magneet onder de omslag van het linnen ligt (15 vanaf de rand, H2.1), het linnen (l). Speling: de afronding van de diepte van de kast. Melding als de tussenlaag groter is dan 1,0 en de magneet 1,0 of dunner is: "Kies een dikkere magneet." De app toont geen houdkracht in gram. Voorbeeld: Magneetdoos, magneet op 10,5 van de vrije rand (onder de omslag): 0,2 + 0,3 + 0,2 + 0,1 = 0,8. |
| MG9 | De **aftekentekening** toont elke inkeping met haar maat: langs de lengte gemeten vanaf de middenlijn van de plaat, in de hoogte vanaf de onderrand (voorwand) of de vrije rand (K4). De print 1:1 toont de omtrek van de inkeping. Voorbeeld: voorwand 204 × 72: 2 inkepingen, het midden 57 links en 57 rechts van de middenlijn en 11 boven de onderrand. K4 210,5 × 72: 57 links en rechts, 10,5 van de vrije rand. |

### 28.4 Template Magneetdoos

| # | Regel |
| --- | --- |
| MG14 | **Template `magneetdoos`** (kaart in de groep Dozen). De bak van O2 (H11.1) in een kast met een scharnierende voorklep K4: de rij K1 – K2 – K3 – K4 op het linnen, met de spleet g = t + 1 tussen alle platen (H11.3; K3–K4 is een scharnier, geen vaste hoek). Invoer: Li, Wi, Hi. Kast (voorstel V8; de diepte zoals O4): K1 = K3 = (Lo + 2uk) × (Wo + 2t); K2 = (Lo + 2uk) × Ho; K4 = (Lo + 2uk) × (Ho − 0,5); naar boven op 0,5. De bak staat tegen de rug. K4 hangt onder de voorrand van K3, tegen de voorwand, en stopt 0,5 boven K1. Voorbeeld: 200 × 110 × 70 → bak karton buiten 204 × 114 × 72, bekleed 204,4 × 114,4 × 72,2; K1 = K3 = 210,5 × 118,5; K2 = 210,5 × 72,5; K4 = 210,5 × 72; doos 210,5 × 118,5 × 76,5; linnen 240,5 × 420,5. |
| MG15 | Afgeleid en vrij te geven (B15): uk (1,5t), g (t + 1) en de hoogte van K4 (Ho − 0,5). Vakken in de bak: H12, zoals O2. Voorbeeld: uk = 3, g = 3, K4 = 72 hoog. Met K4 vastgezet op 50 stopt de voorklep 22,5 boven K1 en ligt de automatische plaats op y = 22,5 + 10 = 32,5 → 33. |
| MG16 | **Open en dicht.** De voorklep K4 draait om de voorrand van K3 naar buiten en opent eerst. Daarna draait het deksel K3 (met K4) om de rug, zoals O2. Botsingscontrole (KB, H17.6): K4 is vrij van 0 tot ten minste 90°; het deksel daarna van 0 tot 105°. De templatekaart toont dezelfde volgorde. Voorbeeld: volgorde 1 = K4 (90°), volgorde 2 = K3 met K4 (105°). |

### 28.5 Handleiding en PDF

| # | Regel |
| --- | --- |
| MG10 | **Recept** (stap van de soort `sluiting`, één handeling per beeld): (a) teken de inkeping af, (b) snijd de omtrek in en pel de lagen weg tot de diepte van de magneet, (c) zet een stip op de pool die naar buiten wijst, (d) lijm de magneet vlak in de voorwand, (e) leg de tweede magneet op de eerste en zet de stip, (f) lijm de tweede magneet in K4, (g) houd K4 tegen de voorwand en controleer vóór het bekleden. Beeld (g) heeft geen pijl en geen symbool (besluit 0.8.7, STOP 3, blinde lezer K-3: het symbool "aandrukken" paste niet bij "controleer"); dat geldt ook voor de proef van de ladevanger en van een klep, dekseltje of deurtje (MG22–MG24). Een loep waar de magneet kleiner is dan 8 mm op papier (BC7). Bij magneet + staalplaatje vervallen (c) en (e). Voorbeeld: 7 handelingen (a–g); de maten in beeld (a) van de Magneetdoos: 57 vanaf de middenlijn en 11 vanaf de onderrand. |
| MG11 | Heeft het ontwerp magneten, dan krijgt het voorblad van de PDF één regel over veiligheid: houd magneten weg van kinderen (inslikken), van een pacemaker en van een bankpas. Voorbeeld: de Magneetdoos met 2 paren: 1 regel op het voorblad; dezelfde doos met de soort "geen": 0 regels. |

### 28.6 Later (niet in 0.8.5)

| Onderwerp | Wanneer |
| --- | --- |
| Magneet op een klep, een deurtje of een lade (ladevanger) | 0.8.6 |
| "Boven de hoogste opening in de wand" met echte openingen (MG12) | 0.8.6 |
| Plaat met gaten en inkepingen aan de rand (AR12); 0.8.5 heeft alleen de inkeping van MG5 | 0.8.6 |
| Magneetdoos als basisdoos van de modulaire doos | 0.8.7 |
| Pen en lus op de Magneetdoos; magneetfolie | 0.9 (kandidaat) (F7) |
**Stand 0.9.0:** pen en lus op de Magneetdoos staat in 28.12, magneetfolie in 28.13 (bouwplan 0.9, ronde 0.9.0).

### 28.7 Botsingen met het plan en de mockup

1. **Spleet van de voorklep.** De bron bij het plan noemt 1,5 tot 2 × t. H11.3 geldt: g = t + 1 (bij t = 2: 3).
2. **Afstand tot de rand.** Plan MG6: grootste maat + 5. Bouwplan MM4: grootste maat ÷ 2 + 5. Het bouwplan geldt (MG6).
3. **Stap bij het slepen.** Plan MG12: 0,5. Bouwplan MM10: 1, met Alt 0,1 (zoals SG3). Het bouwplan geldt.
4. **Tussenlaag.** Plan MG8: "2 × 0,2 = 0,4 plus de speling". Dat telt de omslag van het linnen niet mee. H2.1 geldt: het linnen heeft 15 omslag rondom, ook op de binnenkant van K4. Met de automatische plaats (MG13) ligt de magneet onder die omslag: 0,7 plus de speling (V9).
5. **Diepte van de kast.** Plan 7.3: "de kast van O2 met een scharnierende K4". De kast van O2 steekt uk = 3 vóór de bak uit. K4 hangt dan 3 van de voorwand en de magneten sluiten niet. MG14 neemt daarom de diepte van O4 (H11.3), zonder uk aan de voorkant (V8).
6. **Mockup.** De mockup tekent K1 tot aan de voorwand en K4 0,6 daarvoor. De mockup is geen bron (G8); MG14 geldt.

### 28.8 Besluiten bij STOP 1 (6 dec 2026)

De gebruiker is akkoord met elk voorstel. Bij V9 geldt: de tussenlaag telt het linnen mee; de automatische plaats blijft zoals in MG13.

| # | Vraag | Besluit |
| --- | --- | --- |
| V8 | Het bouwplan geeft geen formule voor de diepte van K1 en K3 en geen standaardmaat van de Magneetdoos. | MG14: K1 = K3 = (Lo + 2uk) × (Wo + 2t), K4 = Ho − 0,5; standaard 200 × 110 × 70 (zoals de mockup). |
| V9 | Met de automatische plaats ligt de magneet in K4 onder de omslag van het linnen; de rand van de omslag (15) ligt dan op de magneet (5,5 tot 15,5 van de vrije rand). | MG7 telt het linnen mee (0,8 in het voorbeeld). Andere keuze: de automatische plaats buiten de omslag: het midden op 15 + grootste maat ÷ 2 + 2 = 22 van de vrije rand; de tussenlaag is dan 0,5. |
| V10 | S3 geeft plaatsen zoals 44,88. Dat meet slecht. | MG13: de automatische plaats afronden op 1 (x) en naar boven op 1 (y). |
| V11 | Het plan noemt geen dikte van het staalplaatje en geen plaat. | MG3: even dik als de magneet; het staal in de voorklep. |
| V12 | Welke soorten sluiting heeft de Magneetdoos? | "Magneet" (standaard) en "Geen". Pen en lus: later. |

### 28.9 Testwaarden (t = 2, p = 0,2, l = 0,3)

| Voorbeeld | Waarden |
| --- | --- |
| Magneetdoos 200 × 110 × 70 | K1 = K3 = 210,5 × 118,5; K2 = 210,5 × 72,5; K4 = 210,5 × 72; doos 210,5 × 118,5 × 76,5; linnen 240,5 × 420,5 |
| Magneten | blok 10 × 10 × 1,5, 2 paren, 4 stuks; inkeping 10,5 × 10,5 × 1,5; voorwand: x = 45 en 159, y = 11; K4: 48,25 en 162,25 van de rand, 10,5 van de vrije rand; tussenlaag 0,8 |

### 28.10 Magneetdoos als basisdoos (vanaf 0.8.7)

**Akkoord 0.8.7** (besluit gebruiker, 7 dec 2026: akkoord met alle voorstellen en met K1–K10 bij STOP 1) (bouwplan 0.8.7, stap C, 7.3). `Modulair.basis` krijgt de waarde "magneet" (MD23). De voorbeelden: **Magneetdoos met inzet** (200 × 110 × 70, één vak, een inzet, H29) en **Magneetdoos met lade** (200 × 110 × 70, één vak; niveau 1 van 30 met een lade voor en een tussenbodem; niveau 2 leeg). De test `tests/h29-regeldocument.test.ts` rekent elk voorbeeld na.

| # | Regel |
| --- | --- |
| MG17 | Met de basis "magneet" staat de bak van de modulaire doos in de kast K1–K4 van MG14. Voor de bak gelden alle regels van H27. Voor de kast gelden MG14–MG16. Bij "magneet" gelden de velden van de template `magneetdoos`: de hoogte van K4 (MG15) en de sluiting (MD23). Voorbeeld: Magneetdoos met inzet: bak karton buiten 204 × 114 × 72; de cel 199,6 × 109,6 × 69,8 (MR1); de kast zoals MG14. |
| MG18 | **Gelijkheid.** Een modulaire doos met de basis "magneet", één vak, één niveau en geen module geeft de stuklijst en de stappen van de template `magneetdoos` met dezelfde maten (zoals MK3). Voorbeeld: 200 × 110 × 70: K1 = K3 = 210,5 × 118,5; K2 = 210,5 × 72,5; K4 = 210,5 × 72; 2 paren magneten op x = 45 en 159, y = 11 (28.9). |
| MG19 | **Openingen en de kast.** Achter: geweigerd (de rug, K2). Voor: toegestaan; de voorklep K4 ligt ervoor en opent eerst (MG16, MR29). Een knop aan de voorkant is geweigerd (hij raakt K4); een lusje en een halve maan mogen. Links en rechts: vrij. Elke weigering heeft een reden en een remedie (MR22). Voorbeeld: Magneetdoos met lade 200 × 110 × 70: een lade voor: toegestaan; een lade achter: geweigerd, "Zet de lade aan de voorkant of aan een zijkant"; de greep knop op de lade voor: geweigerd, "Kies een lusje of een halve maan". |
| MG20 | **Magneten boven de hoogste opening** (MG12). De lijst openingen is nu echt (H30). De automatische plaats ligt ten minste 3 boven de hoogste opening in de voorwand en volgt MG6. **Maat (voorstel, V149):** de strook boven een volle opening is een eigen plaat (H11.4); MG6 meet dus vanaf de bovenkant van de opening: het midden ligt ten minste (grootste maat ÷ 2 + 5) boven de opening; dat is meer dan 3 + grootste maat ÷ 2. Naar boven op 1 (V10). In K4 ligt de magneet 0,5 lager (de vrije rand van K4, MG13). Is er geen plaats, dan volgt een melding met de remedie "Maak de opening lager of zet de lade aan een andere kant". Voorbeeld: Magneetdoos met lade: de opening voor loopt van 0 tot 29,5; strook boven 204 × 42,5; y = 29,5 + 10 = 39,5 → y = 40 (de automatische plaats van MG13, y = 11, ligt in de opening); in K4 39,5 van de vrije rand. Niveau 1 van 60: 59,5 + 10 = 69,5 > 72 − 10 = 62: geen plaats, melding. |
| MG21 | De voorklep K4 valt over de hele voorwand. Een deurtje of een lade aan de voorkant ligt in de dichte stand achter K4: INV5 en INV7 tellen K4 als het deel dat eerst opent. Voorbeeld: Magneetdoos met lade: volgorde 1 = K4 (90°), 2 = de lade (naar voren); het deksel K3 (105°) is voor de lade niet nodig. |

### 28.11 Magneet op een lade, klep, dekseltje of deurtje (vanaf 0.8.7)

**Akkoord 0.8.7** (besluit gebruiker, 7 dec 2026: akkoord met alle voorstellen en met K1–K10 bij STOP 1) (bouwplan 0.8.7, stap C, 7.4; keuze K8). `Lade.vanger?`, `Dek.magneet?` en `Deur.magneet?`: elk `{ magneet, paar: "magneet" | "staal", plaats? }`, zoals `sluiting.magneet` (MD24). Doorsneden: `docs/0.8.7/schets/ladevanger`, `magneetvlak-klep` en `aanslag-magneet`. De voorbeelden: de Magneetdoos met lade (28.10) en de Doos met luikjes (27.17: klep KL1 75,5 × 85 in vak 1, deurtje DE1 65 × 53 in vak 3), magneet blok 10 × 10 × 1,5.

**Botsing met het bouwplan (K8, MG6).** K8 noemt een magneetvlak van 20 breed en een aanslag die 15 voor de opening ligt ("een magneet van 10 × 10 heeft 20 × 20 nodig"). MG6 vraagt (grootste maat ÷ 2 + 5) = 10 tot elke rand van **elke** plaat van het paar: ook tot de vrije rand van de klep of het deurtje. Die rand ligt een spleet (MS5) van de wand of de opening. Met 20 en 15 ligt de magneet in de klep 8,8 en in het deurtje 3,4 van de rand. Voorstel (V151, V152): MG6 blijft; het vlak en de aanslag worden zo breed als MG6 met de spleet vraagt.

| # | Regel |
| --- | --- |
| MG22 | **Ladevanger.** Eén of twee paren (S3, ten hoogste 2). De ene magneet ligt in de buitenkant van de achterwand van de lade, de andere in de achtergrens van het ladevak (wand of schot). Beide liggen in een inkeping (MG5) en onder het papier (MG5a). Met een ladevanger vervalt de stopstrook van H11.5: de lade is zo diep dat de tussenlaag (MG7) ten hoogste 1,0 is (voorstel). **Diepte (voorstel, V150):** diepte = D − 4p − 0,1, naar beneden op 0,5 (H11.5 met 0,1 in plaats van de 1 van de stopstrook); de tussenlaag = 2p + de rest, dus 0,5 tot 1,0. Voorbeeld: Magneetdoos met lade, D = 112: diepte 110 → 111; bodem 189 × 107; tussenlaag 0,6 (0,4 papier + 0,2 lucht). 2 paren: lade 193 lang, 0,22 × 193 = 42,46 → 42 en 151 van de linkerrand; 54,5 links en rechts van de middenlijn, in de lade en in de achterwand. |
| MG23 | **Klep en dekseltje** (K8). Het magneetvlak is een plaat van grijsbord, over de lengte van de vrije rand, op een eigen steun tegen de wand aan die zijde; de bovenkant ligt op de hoogte van de deksteunen. De klep rust erop. De ene magneet ligt in de bovenkant van het magneetvlak, de andere in de onderkant van de klep. Een cel die korter is dan 60 haaks op de vrije rand krijgt geen magneet: weigering met reden. **Breedte (voorstel, V151):** (grootste maat + 10) + de spleet tussen de vrije rand van de klep en het vlak, naar boven op 0,5; het midden van de magneet ligt 10 van de vrije rand van de klep. De steun: de deksteun − ts, naar beneden op 0,5 (zoals DK3). **Dekseltje (voorstel, V154):** de vrije rand is de rand met de greep (lipje of knop); het vlak houdt het dekseltje dicht, het blijft los. Voorbeeld: Doos met luikjes, KL1 (scharnier achter, vrije rand voor): 10 + 10 + 1,2 = 21,2 → 21,5; magneetvlak 73 × 21,5 op een steun van 73 × 64 (66,5 − 2,4 = 64,1 → 64); 1 paar in het midden; de magneet 10 van de vrije rand van de klep en 11,2 van de wand. Een cel van 55 haaks op de vrije rand: geweigerd. **Lijm in de handleiding** (besluit 0.8.7, STOP 3, blinde lezer K-1): het beeld "Smeer lijm op de bak, op de plaats van het magneetvlak" toont de lijm op de bovenkant van de magneetsteun (2 breed, over de lengte van de steun), met een loep op een stuk van 6 mm van de strook. De steun is het actiedeel (BC21); in de loep ligt de lijm tussen de contouren (BC25). Voorbeeld: Theedoos met magneten: 3 stroken van 2 × 84. |
| MG24 | **Deurtje** (K8). De aanslag is op de plaats van de magneet breder: één plaat, met een uitstek van (grootste maat + 10) hoog. De ene magneet ligt in de aanslag, de andere in de binnenkant van het deurtje. **Breedte (voorstel, V152):** voor de opening = de spleet aan de vrije rand van het deurtje + 10 + 10, naar boven op 0,5; achter de wand blijft de aanslag zoals DT; het midden van de magneet ligt 10 van de vrije rand van het deurtje, in de hoogte in het midden van het deurtje. Voorbeeld: Doos met luikjes, DE1 (scharnier links): 1,6 + 10 + 10 = 21,6 → 22 voor de opening; met 3 achter de wand: de aanslag is daar 25 breed (elders 8: 5 voor, 3 achter), het uitstek 20 hoog. |
| MG25 | MG6 (afstand tot de rand), MG7 (tussenlaag) en MG11 (veiligheid op het voorblad) gelden voor elk paar. Het recept is MG10, één keer per paar, vóór het bekleden van de twee platen. Voorbeeld: de ladevanger met 2 paren: 2 × 7 handelingen (MG10, a–g); 1 regel over veiligheid op het voorblad. |
| MG26 | Een magneet op een module is een keuze per module. Standaard: geen. Voorbeeld: Magneetdoos met lade: 0 paren op de lade tot de gebruiker de ladevanger kiest; Doos met luikjes: 0 op KL1 en 0 op DE1. |

### 28.12 Pen en lus op de Magneetdoos (vanaf 0.9.0)

**Akkoord van de gebruiker bij STOP 1 van het bouwplan 0.9, ronde 0.9.0 (14 december 2026)** (hoofdstuk 6.0, F7, keuze K4; stap B). De sluiting van de template `magneetdoos` en van de basis "magneet" (MG17) krijgt de soort "pen" (MG1). H13 (S1–S10) geldt zonder wijziging. De voorbeelden: de Magneetdoos 200 × 110 × 70 (28.9) en de Magneetdoos met lade (28.10). De test `tests/h28-090.test.ts` rekent elk voorbeeld na. Schets 0.9.0: `pen-lus-magneetdoos` (de doorsnede dicht en open, het vooraanzicht). De besluiten V251–V253 staan onder de tabel.

**Botsing met het bouwplan (PN1, MG14).** Het plan zegt: "de pen aan een lipje op de binnenkant van K4, de lus door twee sneden in de voorwand van de bak". K4 hangt over de hele voorwand (MG14: K4 = Ho − 0,5). De lus moet op de voorwand liggen, **onder** de vrije rand van K4: anders ligt K4 op de lus en kan de pen er niet in (S2: de lus zit op het vlak waar de klep op valt; O4: de lus ligt 12 onder de naad). Met pen en lus is K4 daarom lager (PN1, V251).

| # | Regel |
| --- | --- |
| PN1 | **Soort en hoogte van K4.** De Magneetdoos heeft de keuze "Magneet" (standaard), "Pen en lus" en "Geen" (MG1; was "Magneet" en "Geen", V12). Met pen en lus zijn er geen magneten, geen inkepingen en geen regel over veiligheid op het voorblad (MG11). De pen zit aan een lipje op de binnenkant van K4; de lus zit op de buitenkant van de voorwand, door twee sneden (S2, S5). **De afgeleide hoogte van K4** is met pen en lus: K4 = Ho − 0,5 − 27 − (de bovenkant van de hoogste opening in de voorwand), naar boven op 0,5. De 27 is: 10 (de onderste snede tot de onderkant van de wand of tot de opening, zoals het lusje in SG5) + 5 (de helft van de afstand van de sneden, S5) + 12 (van het midden van de lus tot de klepkant, zoals O4). K4 blijft vrij te geven (MG15). Voorbeeld: Magneetdoos 200 × 110 × 70: Ho = 72,2; K4 = 72,2 − 0,5 − 27 = 44,7 → 45 (met magneet: 72). De vrije rand van K4 ligt 72,5 − 45 = 27,5 boven de onderkant van de voorwand. Het midden van de lus ligt 12 lager: op 15,5. De sneden liggen op 10,5 en 20,5 (10 uit elkaar, elk 7 lang); de lus is 4 hoog (S5). De andere platen veranderen niet: K1 = K3 = 210,5 × 118,5; K2 = 210,5 × 72,5. |
| PN1a | **Lipje, pen en stuklijst.** De vrije lengte van het lipje = de afstand van de klepkant tot het midden van de lus + 12 (S4). Het lijmvlak is 25 (S4) en ligt op de binnenkant van K4, haaks op de vrije rand. K4 is daarom ten minste 30 hoog (25 + 5). De stuklijst noemt per sluiting een pen, een lipje en een lus (H13); de magneten vervallen. Voorbeeld: 12 + 12 = 24 vrij; het lipje is 8 × 49 (24 + 25); 2 sluitingen: 2 pennen 30 × 7 × 3, 2 lipjes 8 × 49, 2 lussen van band 6; 0 magneten, 0 inkepingen, 0 regels over veiligheid. De uiteinden van de lus liggen op de binnenkant van de voorwand (S5a): het bovenste 15 lang, het onderste 10,5 − 2 = 8,5 lang (tot de bodem). |
| PN2 | **Plaats van de lus.** Langs de lengte: S3 over de lengte van de voorwand (1, 2 of 3 sluitingen; afstand tot het eind 0,22 × de lengte, ten minste 30). De voorwand is de bron, zoals bij de magneten (MG2); de plaats in K4 volgt uit de dichte stand. Slepen, symmetrie en de grenzen volgen SG3–SG6. In de hoogte: de onderste snede ligt ten minste 10 boven de bovenkant van de hoogste opening in de voorwand (zoals MG20). Is K4 dan lager dan 30, of is een vastgezette K4 te hoog voor de lus, dan volgt een melding met de remedie "Maak de opening lager of kies een magneet". Voorbeeld: voorwand 204 lang: 2 sluitingen op 0,22 × 204 = 44,88 en 159,12 van de linkerrand; in K4 (210,5 lang): 44,88 + 3,25 = 48,13 en 162,37. Li = 80 (voorwand 84): 1 sluiting op 42. Magneetdoos met lade: de opening voor loopt van 0 tot 29,5: K4 = 72,2 − 0,5 − 27 − 29,5 = 15,2 → 15,5; dat is lager dan 30: melding. Met K4 vastgezet op 72 (de hele voorwand): er is geen plaats voor de lus: melding. |
| PN3 | **Moment en recept.** De lus komt ná het buiten bekleden van de bak en vóór het binnen bekleden (S6): de uiteinden liggen onder het binnenpapier. Het lipje komt ná het linnen van de kast en vóór het binnenvel van de kast. De bak is een romp (S10): de sluiting wordt gemaakt met de kast plat en de bak er los in; de bak wordt pas daarna vastgelijmd. De stap gebruikt het bestaande recept SU2a (vijf handelingen) en de geometrie van SU1; het lusje (SU3) is niet nodig. Voorbeeld: de Magneetdoos met pen en lus heeft 10 stappen (met magneet ook 10): 1 karton · 2 bak: skelet · 3 bak: buiten · 4 kast: buiten · 5 kast: scharnier binnen · 6 sluiting (a sneden in de voorwand, b de band door de sneden, c de band binnen vastlijmen, d het lipje met de pen op K4, e de proef in de stand dicht) · 7 bak: binnen · 8 kast: binnen · 9 de bak op de kast · 10 klaar. De stap "magneten" vervalt. |

**Besluiten 0.9.0, pen en lus** (W6; akkoord van de gebruiker bij STOP 1, 14 december 2026: het voorstel geldt):

| # | Vraag | Voorstel |
| --- | --- | --- |
| V251 | K4 hangt over de hele voorwand; waar ligt de lus? | K4 wordt lager: K4 = Ho − 0,5 − 27 − de opening (PN1). De onderkant van de voorwand (27,5 in het voorbeeld) blijft dan in het zicht, met het papier van de bak. Andere keuze: K4 houdt haar hoogte en de gebruiker zet haar zelf lager (dan is de standaard een melding). |
| V252 | Welke rand is de bron van S3: K4 (210,5) of de voorwand (204)? | De voorwand, zoals MG2 en MG13. De plaats wordt niet afgerond (H13 geldt zonder wijziging; O4 rondt ook niet af). |
| V253 | S6 vraagt: na buiten, vóór binnen. De lus zit op de bak, het lipje op de kast. | Eén stap "sluiting" na "kast: scharnier binnen" en vóór "bak: binnen" en "kast: binnen" (PN3), met de bak los in de kast (S10). |
| V260 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** PN3 zegt: "de sluiting wordt gemaakt met de kast plat en de bak er los in". Hoe toont het recept dat? | De beelden a–c (sneden, band, band binnen vast) tonen de bak alleen, rechtop op de tafel; beeld d (het lipje) toont de kast plat; beeld e (de proef) toont de bak los in de kast, dicht. De lus zit laag op de voorwand (15,5): van binnen gezien dekt de zijwand de uiteinden van de lus ernaast af (BC2b: 59 %, grens 60 %). In beeld c zijn daarom de uiteinden van één lus het actiedeel, met het symbool "× 2" (zoals de loep van SU2g); de lijm staat onder alle uiteinden. Voorbeeld: Magneetdoos met pen en lus: stap 6 heeft 5 beelden; beeldcontrole: geen bevinding in deze stap. |

### 28.13 Magneetfolie (vanaf 0.9.0)

**Akkoord van de gebruiker bij STOP 1 van het bouwplan 0.9, ronde 0.9.0 (14 december 2026)** (hoofdstuk 6.0, F7, keuze K5; stap B). Een paar van de sluiting van de Magneetdoos (de template en de basis "magneet") kan ook folie + folie zijn. De voorbeelden: de Magneetdoos 200 × 110 × 70 (28.9), t = 2, p = 0,2, l = 0,3. De test `tests/h28-090.test.ts` rekent elk voorbeeld na. Schets 0.9.0: `magneetfolie` (de doorsnede onder het papier en op het papier, het vooraanzicht). De besluiten V254–V257 staan onder de tabel. "Magneetfolie" is niet de folie van het venster (VN4).

**Botsing met het bouwplan (MF1, MF2, H2.1).** MF1 zegt: de lengte is de vrije rand min 2 × 10, "langs de vrije rand". MF2 zegt: de tussenlaag is ten hoogste 0,5. Het linnen heeft 15 omslag rondom op de binnenkant van K4 (H2.1). Een strook tot 10 van elk eind en dicht langs de vrije rand ligt onder die omslag: de tussenlaag is daar 0,2 + 0,3 + 0,2 + 0,1 = 0,8 (MG7, V9), en de app zou altijd melden. H2.1 en MF2 gaan voor: de strook ligt buiten de omslag (MF1, V254).

| # | Regel |
| --- | --- |
| MF1 | **Paar en strook.** Een paar is magneet + magneet, magneet + staal (MG3) of **folie + folie**. Bij folie is er één paar: twee stroken magneetfolie, één op de buitenkant van de voorwand en één op de binnenkant van K4, in de dichte stand recht tegenover elkaar (MG2). Een strook is 10 breed en 0,5 dik (standaard; de dikte is vrij te geven). **Lengte** = de vrije rand van K4 − 2 × (15 + 2), naar beneden op 0,5: de strook blijft 2 buiten de omslag van het linnen aan elk eind. **Plaats:** het midden van de strook ligt 15 + 10 ÷ 2 + 2 = 22 van de vrije rand van K4 (de plaats buiten de omslag van V9). De strook ligt onder het papier: op de voorwand onder het buitenpapier van de bak, in K4 onder het binnenvel van de kast (MG5a, MG8). Er is geen inkeping en geen aftekenen van een inkeping (MG5, MG9 vervallen); de aftekentekening toont de omtrek van de strook. Voorbeeld: Magneetdoos 200 × 110 × 70: de vrije rand is 210,5: 210,5 − 34 = 176,5; 2 stroken 176,5 × 10. In K4: van 17 tot 193,5 van de rand, het midden 22 van de vrije rand (van 17 tot 27). Op de voorwand (204 lang): van 13,75 tot 190,25, het midden op 0,5 + 22 = 22,5 boven de onderkant. |
| MF1a | **De diepte van de kast.** De folie ligt niet in een inkeping: zij maakt de voorwand en K4 elk 0,5 dikker. De kast is daarom 2 × de dikte van de folie dieper, zodat K4 recht hangt: K1 = K3 = (Lo + 2uk) × (Wo + 2t + 2f), naar boven op 0,5 (MG14 met f = de dikte van de folie). Met de folie op het papier (MF2) geldt hetzelfde. Voorbeeld: 114,4 + 4 + 2 × 0,5 = 119,4 → 119,5: K1 = K3 = 210,5 × 119,5 (met magneet: 118,5). K2 en K4 veranderen niet. |
| MF2 | **Tussenlaag.** De tussenlaag (MG7) telt de lagen tussen de twee stroken in de dichte stand, plus de speling 0,1. Bij folie is zij ten hoogste 0,5. Is zij groter (dikker papier, of een strook die de gebruiker onder de omslag sleept), dan volgt een melding met de remedie "Leg de folie op het papier". Met die remedie ligt elke strook op het papier (zelfklevende folie, na het bekleden); de tussenlaag is dan alleen de speling. Voorbeeld: Magneetdoos, automatische plaats: 0,2 (papier van de bak) + 0,2 (binnenvel van de kast) + 0,1 = 0,5: geen melding. Dezelfde strook op 10,5 van de vrije rand (onder de omslag): 0,2 + 0,3 + 0,2 + 0,1 = 0,8: melding. Met papier van 0,3: 0,3 + 0,3 + 0,1 = 0,7: melding. Op het papier: 0,1. |
| MF3 | **Stuklijst, voorblad en recept.** De folie staat in de stuklijst onder Hulpmiddelen, met lengte × breedte: "2 stroken magneetfolie 176,5 × 10"; met de remedie van MF2: "2 stroken zelfklevende magneetfolie 176,5 × 10". Het voorblad krijgt geen regel over veiligheid (MG11 geldt alleen voor magneten). Het recept is een stap van de soort `sluiting`, vóór het bekleden van de twee platen (MG8): (a) teken de strook af op de voorwand en op K4 (22 uit de vrije rand, 17 van elk eind), (b) lijm strook 1 op de voorwand, (c) leg strook 2 op strook 1: zij zoekt zelf haar plaats; zet een merk op de kant die naar je toe wijst, (d) lijm strook 2 met het merk naar de plaat op K4, op de lijnen, (e) houd K4 tegen de voorwand en controleer vóór het bekleden of de stroken aantrekken. Met de folie op het papier komt de stap ná het bekleden, vóór "de bak op de kast". Voorbeeld: Magneetdoos met folie: 2 stroken, 0 magneten, 0 inkepingen, 0 regels over veiligheid; 10 stappen (zoals met magneet); de stap folie heeft 5 beelden (de stap magneten heeft er 7). |

**Besluiten 0.9.0, magneetfolie** (W6; akkoord van de gebruiker bij STOP 1, 14 december 2026: het voorstel geldt):

| # | Vraag | Voorstel |
| --- | --- | --- |
| V254 | MF1 (− 2 × 10, langs de vrije rand) geeft overal 0,8 en dus altijd de melding van MF2. | De strook ligt buiten de omslag: lengte = de vrije rand − 2 × 17 (176,5 in plaats van 190,5), het midden 22 van de vrije rand. Dan is de tussenlaag 0,5. |
| V255 | Hoe dik is de folie, en wat doet zij met de kast? | 0,5 dik (vrij te geven). De kast is 2 × 0,5 dieper (K1 = K3 = 210,5 × 119,5), zodat K4 recht hangt. Andere keuze: de kast blijft 118,5 en K4 staat onderaan 1 naar buiten. |
| V256 | Waar is folie te kiezen? | Alleen bij de sluiting van de Magneetdoos (de template en de basis "magneet"). Niet bij de ladevanger, de klep, het dekseltje en het deurtje (MG22–MG24): daar is geen vrije rand met plaats voor een strook (G20). |
| V257 | Hoe staat folie in het bestand (G21)? | `Magneet.paar` krijgt de waarde "folie"; bij folie is `b` de breedte (10) en `d` de dikte (0,5). Nieuw en optioneel: `Magneet.opPapier` (MF2). Een bestand van 0.8.8 heeft deze waarden niet en opent gelijk. |
| V258 | **Besluit (stap D; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** MF1 zegt: "de dikte is vrij te geven". Welke dikte neemt de bediening aan? | 0,3 tot 1,5, in stappen van 0,1 (gangbare magneetfolie). Een getypte waarde daarbuiten wordt de dichtste grens. Voorbeeld: 0,8 → K1 = K3 = 210,5 × 120 (114,4 + 4 + 1,6 = 120); 9 → 1,5. Het bestand kent geen grens (V257). |
| V259 | **Besluit (stap E; eerst voorlopig, W6; akkoord van de gebruiker bij STOP 2, 14 december 2026).** MF3 noemt bij het aftekenen "22 uit de vrije rand, 17 van elk eind"; een zin heeft ten hoogste 15 woorden (BC22) en de maat 17 is op schaal te klein om te tekenen (SH3: < 8 mm op papier). En: hoe gaat het recept met de folie op het papier? | **De zin** noemt de hoogten en de middenlijn: "Teken op B2 en K4 de strook af: op de middenlijn, 22,5 en 22 hoog." Het beeld toont de omtrek van de strook (176,5 × 10) en de middenlijn van de plaat; de strook ligt midden in de lengte, dus 17 van elk eind van K4 (13,75 op de voorwand). **De kop** van de stap is "Bak: magneetfolie". **Op het papier (MF2)** heeft de stap 6 beelden: (a) aftekenen op de voorwand, (b) strook 1 plakken, (c) strook 2 op strook 1 met een merk, (d) de kast plat: aftekenen op K4, (e) strook 2 plakken, (f) de bak in de kast, K4 dicht: de proef. Zelfklevende folie: geen lijm, geen gewicht en geen droogtijd onder Nodig (wel het vouwbeen, om aan te drukken). Voorbeeld: Magneetdoos met folie op het papier: stap 8 "Bak: magneetfolie", 6 beelden; onder Nodig "2 stroken zelfklevende magneetfolie 176,5 × 10". |

## 29. Gevouwen inzet (vanaf 0.8.7)

**Akkoord 0.8.7** (besluit gebruiker, 7 dec 2026: akkoord met alle voorstellen en met K1–K10 bij STOP 1) (bouwplan 0.8.7, stap C). Bron: het plan 0.8.5 (8.2, besluit B6, IZ1–IZ11) en het bouwplan 0.8.7 (7.2, IZ1–IZ16; hoofdstuk 5 en 6, MD18–MD22). Een maat met "voorstel" geeft het bouwplan niet; een besluit met een V-nummer staat in 27.19 als "Voorlopig 0.8.7" (W6). De inzet en de steun zijn twee functies; zij delen geen code, geen materiaal en geen gereedschap (B6, G12).

- De voorbeelden rekenen met t = 2, p = 0,2 en vouwkarton d = 0,5. **Lege basisdoos** (bak 200 × 130 × 70, één vak; cel 199,6 × 129,6 × 69,8), **Magneetdoos met inzet** (basis magneet 200 × 110 × 70, één vak; cel 199,6 × 109,6 × 69,8; een flesje van 120 × 40 × 24 op zijn kant, bijlage 2 van het bouwplan) en de **Lege basisdoos met 3 vakken** (OP3).
- Doorsneden en schetsen: `docs/0.8.7/schets/` (`inzet-uitslag`, `uitsnede-lippen`, `inzet-in-cel`). De test `tests/h29-regeldocument.test.ts` rekent elk voorbeeld na.

### 29.1 Begrippen

| Begrip | Betekenis |
| --- | --- |
| **Gevouwen inzet** (kort: inzet) | Eén stuk vouwkarton: een plateau, vier zijden en vier lijmlippen. De inzet staat los in een cel en houdt een voorwerp op zijn plaats. |
| **Vouwkarton** | Een materiaal naast grijsbord, papier en linnen. Standaard 350 g, 0,5 dik. Niet bekleed. |
| **Plateau** | Het vlakke bovendeel van een inzet. |
| **Uitsnede** | Een gat in het plateau voor een voorwerp. Open of met lippen. |
| **Lip** | Een deel van het plateau in een uitsnede dat omlaag vouwt en het voorwerp klemt. |
| **Lijmlip** | Een lip op de hoek van een zijde. Hij lijmt twee zijden aan elkaar. |
| **Rillijn** | Een lijn waar de maker het vouwkarton indrukt en vouwt. Gestreept getekend. |
| **Voorwerp** | Het ding dat in een uitsnede ligt: naam, vorm en maten. |
| **Vingeruitsparing** | Een halve cirkel aan de rand van een uitsnede om het voorwerp te pakken. |

### 29.2 Materiaal, maten en hoogte

| # | Regel |
| --- | --- |
| IZ1 | Een inzet is één stuk vouwkarton: een plateau, vier zijden en vier lijmlippen. Hij staat op de vloer van de cel. Hij gebruikt geen drager en hij draagt niets. Voorbeeld: de Magneetdoos met inzet heeft 1 inzet: 1 stuk met 1 plateau, 4 zijden en 4 lijmlippen; hij staat op de beklede bodem (de vloer op 0). |
| IZ2 | Vouwkarton wordt niet bekleed. De kleur van het materiaal is de kleur van de inzet. Vouwkarton is een categorie in de papierbibliotheek (H26, MD21): naam, gewicht, dikte, kleur, velformaat, looprichting. Voorbeeld: de standaard "Vouwkarton 350 g": 0,5 dik, vel 500 × 700; 0 vellen papier op de inzet. |
| IZ3 | **Maten.** Plateau = de netto maat van de cel − 2 × de speling (standaard 0,5 per zijde), naar beneden op 0,5 (H1.1: de inzet past ín de cel). Het plateau is de buitenmaat van de gevouwen inzet. De zijden zijn zo hoog als het plateau (IZ7). **Dikte in de vouw (voorstel, V142):** de rillijn ligt in het midden van de vouw; tussen twee rillijnen ligt de buitenmaat − d; een zijde loopt van de rillijn tot de snijrand: de hoogte − d ÷ 2. Uitslag = (tussen de rillijnen + 2 × zijde) in beide richtingen; dat is (lengte + 2 × hoogte − 2d) × (breedte + 2 × hoogte − 2d). **Lijmlippen (voorstel, V143):** vier, aan de uiteinden van de twee lange zijden, 12 breed (van de rillijn), zo lang als de zijde − 1, met een schuine kant van 45° aan de kant van het plateau, zodat de lip niet in de vouw van het plateau komt. De lijmlip lijmt aan de binnenkant van de korte zijde. Voorbeeld: Lege basisdoos, cel 199,6 × 129,6 × 69,8: plateau 198,5 × 128,5 (199,6 − 1 = 198,6 → 198,5), hoogte 34,5 (IZ7); tussen de rillijnen 198 × 128; zijde 34,25 → 34 (HS15, vanaf 0.8.8: naar beneden op 0,5); uitslag 266 × 196 (was 266,5 × 196,5); lijmlip 12 × 33 (4×; was 33,25). |
| IZ7 | **Hoogte van het plateau** = de hoogte van de cel − de hoogte van het voorwerp boven het plateau − 3, naar beneden op 0,5. **Boven het plateau (voorstel, V144):** met lippen hangt het voorwerp half in het plateau (zoals op de afbeelding `magneetdoos`): boven = h ÷ 2. Een open uitsnede laat het voorwerp tot de vloer zakken; het plateau houdt dan de standaard. Zonder voorwerp, of met alleen open uitsnedes: de helft van de hoogte van de cel (voorstel). Met meer uitsnedes met lippen geldt de laagste hoogte. Raakt het voorwerp het deksel of een dek (open: h + 3 > de hoogte van de cel; met lippen: de hoogte zou kleiner zijn dan 10, IZ13), dan volgt een melding met de remedie "Kies een hogere cel of zet het voorwerp plat". De hoogte is een `Parameter`: berekend, en vrij te geven (MD18, B15). Voorbeeld: Lege basisdoos zonder voorwerp: 69,8 ÷ 2 = 34,9 → 34,5. Magneetdoos met inzet, flesje 24 dik met lippen: 69,8 − 12 − 3 = 54,8 → 54,5; de bovenkant van het flesje ligt op 66,5, 3,3 onder de rand. Een voorwerp van 70 hoog in een open uitsnede in de Lege basisdoos: 70 + 3 > 69,8: melding. |
| IZ13 | **Kaders** (voorstel). Plateau ten minste 40 × 40. Hoogte van de zijden ten minste 10 en ten hoogste de hoogte van de cel − 3. Het gereedschap weigert een cel waarin dat niet past; een maat die het kader breekt (getypt of vrijgegeven), geeft een melding met remedie (MR22). Voorbeeld: Magneetdoos met inzet: hoogte ten hoogste 69,8 − 3 = 66,8. Een vak van 40,6 breed: 40,6 → 39,5 < 40: geweigerd, "Maak het vak breder of kies minder vakken". Een cel van 12 hoog: 10 + 3 > 12: geweigerd. |

### 29.3 Uitsnede

| # | Regel |
| --- | --- |
| IZ4 | De vormen van een uitsnede (K6): rechthoek, afgeronde rechthoek, cirkel, ovaal en veelhoek (punten slepen, hoeken afronden). Een inzet heeft nul of meer uitsnedes. `Uitsnede.vorm` is een gesloten lijst die een waarde erbij kan krijgen; de veelhoek bewaart zijn punten in mm (BL5). Geen SVG-pad inlezen (BL2, 29.6; sinds 0.9.1 wel: 29.9, de SV-regels; vanaf 0.9.4 ook voor een vrij gat, een venster, een acrylspiegel en het gat van een plateau: 27.27). Voorbeeld: Bak met inzet: 0 uitsnedes; Magneetdoos met inzet: 1 (afgerond, straal 5); Inzet met drie uitsnedes: 3. |
| IZ5 | De gebruiker geeft de maat van het voorwerp (MD20, uit de voorwerpenlijst of getypt). Uitsnede = voorwerp + 2 × speling (standaard 1,0). De uitsnede bewaart een kopie van de maten. De uitsnede is vrij te geven: dan volgt zij het voorwerp niet meer. Voorbeeld: flesje 120 × 40 × 24 → uitsnede 122 × 42. Vrijgegeven en op 130 gezet: het flesje wordt 125 lang, de uitsnede blijft 130. |
| IZ6 | Een uitsnede is **open** (het voorwerp zakt tot de vloer) of **met lippen** (K10). Rechthoek en afgeronde rechthoek: twee lippen langs de lange zijden (H-snede: een snede in het midden over de lengte en de twee korte zijden; rillijnen langs de lange zijden). Cirkel en ovaal: acht lippen (stersnede: acht sneden van het midden naar de rand, om de 45°; een rillijn langs de rand). Veelhoek: alleen open. Een lip is ten hoogste zo lang als de hoogte van het plateau − 2 (voorstel). **Te lang (voorstel, V145):** is de halve uitsnede langer, dan wordt de lip ingekort en is het midden open. Voorbeeld: Magneetdoos met inzet, uitsnede 122 × 42: 2 lippen van 122 × 21; ten hoogste 52,5. Cirkel Ø 30 → uitsnede Ø 32 in de Lege basisdoos (34,5): 8 lippen van 16. Dezelfde cirkel in een plateau van 12 hoog: lip 10, midden open, Ø 12. |
| IZ8 | **Controles**, elk met een melding en een remedie: binnenstraal ≥ 1,5; afstand tussen twee uitsnedes en van een uitsnede tot een rillijn ≥ 6; de uitslag past op het vel; een vouwlijn dwars op de looprichting. Een vingeruitsparing is 15 breed (een halve cirkel, Ø 15, aan een korte rand van de uitsnede). **Hoeken (voorstel, V146):** de binnenstraal geldt voor de afgeronde rechthoek (standaard straal 5) en de afgeronde hoeken van een veelhoek; een rechthoek heeft scherpe hoeken (met het mes). **Looprichting (voorstel, V147):** de indeling van de vellen legt de rillijnen langs de lange zijden evenwijdig aan de looprichting; past de uitslag alleen gedraaid op het vel, dan volgt de melding. Voorbeeld: Magneetdoos met inzet: uitslag 306 × 216 past op 500 × 700 (HS15; was 306,5 × 216,5); de uitsnede ligt 38 van de rillijn; met de vingeruitsparing rechts: 38 − 7,5 = 30,5 ≥ 6. Twee uitsnedes 4 uit elkaar: melding "Schuif de uitsnedes uit elkaar (ten minste 6)". Afgeronde rechthoek met straal 1: melding (minimum 1,5). |

### 29.4 Plaats, beweging en invariant

| # | Regel |
| --- | --- |
| IZ11 | De inzet is een onderdeel van de soort `inzet` (nieuw in de gesloten lijst; G7), met een samenvoeging "inzet" in zijn cel (verbinding: los). Voorbeeld: Magneetdoos met inzet: 1 onderdeel `inzet` (IZ1), met de samenvoeging "Inzet in vak 1". |
| IZ12 | **Waar.** In een cel met een vloer, van de doos of van een losse bak. Eén inzet per cel. Geweigerd, met reden en remedie: een cel met een lade, met een losse bak of met een eigen ruimte; een cel zonder vloer (de cel ligt op een drager zonder tussenbodem). Voorbeeld: Sieradendoos: vak 1, niveau 1 (de lade): geweigerd; niveau 2 (de losse bak): geweigerd; in de losse bak, vak 1 van 3: toegestaan. |
| IZ14 | **Beweging.** De inzet is los: hij gaat recht omhoog uit de cel. "Uit elkaar" tilt hem op. INV5: de baan is vrij als wat boven de cel ligt open is (het deksel, de klep of het dekseltje opent eerst). Voorbeeld: Magneetdoos met inzet: eerst K4 (90°), dan het deksel K3 (105°), dan de inzet 54,5 recht omhoog. |
| IZ15 | **Invariant INV8.** Elke uitsnede ligt binnen het plateau met de marge van IZ8 (6). Twee uitsnedes overlappen niet. De omtrek van de uitslag is één gesloten lijn zonder kruising. Voorbeeld: de uitsnede 122 × 42 ligt 38 en 33 van de rillijnen; de omtrek van de uitslag van 306 × 216 (HS15) heeft 1 lus en 0 kruisingen. |
| IZ16 | **Gelijke inzetten** in gelijke cellen doen hun stappen samen (× n). Voorbeeld: Lege basisdoos met 3 vakken: elk vak 64,93 × 129,6 → plateau 63,5 × 128,5; de stappen van de inzet één keer, met "× 3". |

### 29.5 Uitvoer en handleiding

| # | Regel |
| --- | --- |
| IZ9 | **Uitvoer:** de uitslag met snijlijnen (vol) en rillijnen (gestreept) in de weergave Uitslag, in de indeling van de vellen en in de print 1:1. `TemplateResultaat.vouwkarton` (MD22) heeft per deel een omtrek, snijlijnen en rillijnen; de stuklijst krijgt de groep "Vouwkarton". Elke uitsnede heeft twee plaatsmaten (vanaf de linkerrand en de voorrand van het plateau) en haar maat. **Meten (voorstel, V148):** de maten in het plateau meten vanaf de rillijnen (de rand van het plateau op het vel); `x` en `y` van MD19 ook. Voorbeeld: Magneetdoos met inzet: uitsnede in het midden, plaatsmaten 38 en 33; maat 122 × 42; stuklijst: "Vouwkarton: inzet 306 × 216, 1×" (HS15; was 306,5 × 216,5). |
| IZ10 | **Handleiding**, een eigen recept (niet de vouwreeks van de bekleding): (a) snijd de omtrek, (b) snijd de uitsnedes, (c) ril de vouwlijnen, (d) vouw de zijden omlaag, (e) lijm de vier lijmlippen, (f) zet de inzet in de cel, (g) leg het voorwerp erin en controleer. Met lippen: tussen (c) en (d) "vouw de lippen omlaag". Voorbeeld: Bak met inzet: 7 handelingen (a–g); Magneetdoos met inzet: 8. |

### 29.6 Later (niet in 0.8.7)

| Onderwerp | Wanneer |
| --- | --- |
| BL2: een SVG-pad inlezen als uitsnede van een inzet (IZ4 van het plan 0.8.5; I16). De app zet het pad om in een veelhoek; de gebruiker schaalt en plaatst de vorm in de uitsnede-editor. In 0.8.7: rechthoek, afgeronde rechthoek, cirkel, ovaal of veelhoek met vrije punten (K6). | 0.9 (kandidaat) (F5); **klaar in 0.9.1** (hotfix, SV1–SV11, 29.9); was: later, de gebruiker kiest de versie |
| Plateau van grijsbord; verdiept bed van gelijmde lagen (I14) | 0.9 (kandidaat) (F6); **klaar in 0.9.4** (27.27) |
| De cel neemt de maat van het voorwerp over (MR8) | 0.9 (kandidaat) (F6); **klaar in 0.9.4** (27.27) |

### 29.7 Keuzes van het bouwplan 0.8.7 (K1–K10), voor STOP 1

Zonder antwoord van de gebruiker geldt het voorstel (bouwplan 0.8.7, hoofdstuk 3). De getallen komen uit de voorbeelden van dit hoofdstuk, 27.21, 28.10, 28.11 en 30.3.

| # | Keuze | Voorstel | Getallen |
| --- | --- | --- | --- |
| K1 | Volgorde | Herstel → inzet → Magneetdoos als basisdoos → magneet op modules → venster | 12 stappen (A–L), 3 stops |
| K2 | Wachten bij een stop | Wachten bij STOP 1, 2 en 3; tussen de stops niet (W6) | 3 stops |
| K3 | V115: twee lades boven elkaar aan dezelfde kant | Weigeren met de remedie "Zet de tweede lade aan een andere kant, of gebruik de Ladekast" (HS3); bewaard als BL1 | 1 weigering |
| K4 | V114: een smalle strook boven een volle opening | Lager dan 8: de strook vervalt, de opening loopt tot de bovenrand (HS4) | Ladedoos: van 31,5 tot 82 |
| K5 | V57: "lade passen" in de oudere templates | Herstellen in een eigen stap (HS8) | 5 templates (o3, o4, o5, d2, d6) |
| K6 | Vormen van een uitsnede | Rechthoek, afgeronde rechthoek, cirkel, ovaal, veelhoek; geen SVG-pad (BL2; sinds 0.9.1 wel: 29.9 en 27.27) | 5 vormen |
| K7 | Voorwerpenlijst | Klein: naam, vorm, l, b, h; in de bibliotheek | flesje 120 × 40 × 24 → uitsnede 122 × 42 |
| K8 | Aanslagvlak voor een magneet | Klep en dekseltje: een magneetvlak op een steun; deurtje: een bredere aanslag op de plaats van de magneet. Het bouwplan noemt 20 en 15; met MG6 en de spleet wordt het 21,5 en 22 (V151, V152) | magneetvlak 73 × 21,5 op een steun van 73 × 64; aanslag 25 breed, 22 voor de opening |
| K9 | Venster | Een open gat (standaard), of met folie tussen het dek en de spiegel | KL1 75,5 × 85: venster 35,5 × 45, folie 55,5 × 65 |
| K10 | Uitsnede met lippen | Rechthoek en afgerond: 2 lippen (H-snede); cirkel en ovaal: 8 (stersnede); veelhoek: open | 2 lippen van 122 × 21; 8 lippen van 16 |

### 29.8 Testwaarden (t = 2, p = 0,2, d = 0,5)

| Voorbeeld | Waarden |
| --- | --- |
| Lege basisdoos 200 × 130 × 70 met inzet | cel 199,6 × 129,6 × 69,8; plateau 198,5 × 128,5 × 34,5; tussen de rillijnen 198 × 128; zijde 34 (HS15; was 34,25); uitslag 266 × 196 (was 266,5 × 196,5); lijmlip 12 × 33 (4×; was 33,25) |
| Magneetdoos met inzet 200 × 110 × 70 | cel 199,6 × 109,6 × 69,8; flesje 120 × 40 × 24; uitsnede 122 × 42 met 2 lippen van 21, plaatsmaten 38 en 33; plateau 198,5 × 108,5 × 54,5; uitslag 306 × 216 (HS15; was 306,5 × 216,5) |
| Lege basisdoos met 3 vakken | vak 64,93 × 129,6; plateau 63,5 × 128,5 (3×) |

### 29.9 SVG-pad als uitsnede (vanaf 0.9.1)

**Voorstel 0.9.1** (hotfix 0.9.1, "Bound – hotfix 0.9.1 SVG-pad als uitsnede", hoofdstuk 4; keuzes HK1–HK4 volgens het voorstel). Bron: F5, BL2, I16, K12 van het bouwplan 0.9. De gebruiker leest een SVG-pad in als uitsnede van een inzet. De vorm wordt een gewone veelhoek (IZ4, K10: alleen open); het ontwerp bewaart de punten in mm, niet de SVG (BL5). Een bestaande regel gaat voor (E2). Een besluit met een V-nummer staat in 29.10 als "Voorlopig 0.9.1" (W6). De test `tests/h29-091.test.ts` rekent elk voorbeeld na.

- De voorbeelden gebruiken de **Lege basisdoos met inzet** (29.8): plateau tussen de rillijnen 198 × 128, hoogte 34,5. Het midden van het plateau is (99, 64) (V148).

| # | Regel |
| --- | --- |
| SV1 | **Inlezen** (K12). De uitsnede-editor krijgt de knop "SVG inlezen". De gebruiker kiest een SVG-bestand, of plakt tekst: een heel SVG-bestand, één `<path>`-element of alleen de waarde van `d`. De app leest de commando's M, L, H, V, C, S, Q, T, A en Z, absoluut (hoofdletter) en relatief (kleine letter): 10 commando's, 20 schrijfwijzen. Een M met meer coördinatenparen is een M gevolgd door L's (zoals SVG). Voorbeeld: de plaktekst `M0 0 H80 V40 H0 Z` geeft 4 segmenten en de punten (0, 0), (80, 0), (80, 40), (0, 40); `m0 0 h80 v40 h-80 z` geeft dezelfde punten. |
| SV2 | **Eén vorm.** Het bestand heeft precies één `path` met één deelpad. Andere elementen (`rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, tekst, afbeelding) negeert de app, met een melding die ze telt. Twee of meer paden of deelpaden: weigering met de reden "Het bestand heeft meer dan één vorm" en de remedie "Voeg de vormen samen in je tekenprogramma". Geen pad: weigering "Het bestand heeft geen pad". Voorbeeld: een bestand met één `rect`, één `text` en één `path`: de vorm van het pad, met de melding "2 elementen genegeerd"; `M0 0 H10 V10 Z M20 0 H30 V10 Z` (twee deelpaden): weigering. |
| SV3 | **Transformaties en eenheden.** De app past `transform` toe van het pad en van elke groep erboven, van binnen naar buiten (matrix, translate, scale, rotate, skewX, skewY). `width` en `height` met een eenheid (mm, cm, in = 25,4 mm, pt = 25,4 ÷ 72 mm, pc = 12 pt, px = 25,4 ÷ 96 mm) en de `viewBox` geven de beginmaat in mm: 1 eenheid van de `viewBox` = `width` ÷ de breedte van de `viewBox` (bij een andere verhouding de kleinste van de twee, zoals "meet"). Zonder `viewBox` is 1 eenheid 1 px. Zonder eenheid (of in %): de vorm krijgt een beginmaat van 80 % van de kleinste zijde van het plateau, voor zijn langste zijde (voorlopig, V289). `<use>` of `clip-path`: weigering met de reden "Het bestand gebruikt `<use>` of `clip-path`" en de remedie "Zet de vorm om in een gewoon pad". Voorbeeld: `width="80mm" height="40mm" viewBox="0 0 160 80"`: 1 eenheid = 0,5 mm; `H160` is 80 mm. `width="2in"`: 50,8 mm. `width="72pt"`: 25,4 mm. Zonder eenheid in de Lege basisdoos: 0,8 × 128 = 102,4 mm voor de langste zijde; een vorm van 160 × 80 eenheden wordt 102,4 × 51,2. `transform="translate(10 0) scale(2)"` op `M0 0 H10 V5 H0 Z`: de punten (10, 0), (30, 0), (30, 10), (10, 10). |
| SV4 | **Controle** (K12). Het pad is gesloten: het eindigt op Z, of het eindpunt ligt binnen 0,01 (in de eenheden van `d`) van het beginpunt. Het kruist zichzelf niet. Het oppervlak is groter dan 0. Anders: weigering met de reden en het nummer van het segment (het eerste tekenende commando is segment 1; de L's na een M tellen mee). Voorbeeld: `M0 0 L10 0 L10 10` is open: weigering "Het pad is niet gesloten (segment 2 eindigt op 10, 10)". `M0 0 L10 0 L10 10 L0.005 0.004` is gesloten (0,0064 < 0,01). `M0 0 L10 10 L10 0 L0 10 Z` (een strik): weigering "Het pad kruist zichzelf (segment 1 en 3)". `M0 0 L10 0 L20 0 Z`: weigering "De vorm heeft geen oppervlak". |
| SV5 | **Omzetten naar een veelhoek.** Op de maat bij "Plaatsen" wordt een curve of boog een veelhoek met een afwijking van ten hoogste 0,2 mm (een boog met straal r: stappen van ten hoogste 2 · acos(1 − 0,2 ÷ r); een curve: halveren tot de punten van de curve binnen 0,2 van de koorde liggen). Daarna vereenvoudigt de app de veelhoek (Douglas–Peucker, tolerantie 0,2). Ten hoogste 120 punten (HK2). Zijn het er meer, dan gaat de tolerantie in stappen van 0,1 omhoog tot 0,5. Zijn het er dan nog meer: weigering met de reden "De vorm heeft te veel detail" en de remedie "Vereenvoudig de vorm in je tekenprogramma". Voorbeeld: een cirkel van Ø 80 (twee bogen A): stap ten hoogste 2 · acos(1 − 0,2 ÷ 40) = 0,2001 rad, dus 16 stappen per halve cirkel, 32 punten; de grootste afwijking is 40 · (1 − cos(π ÷ 32)) = 0,193 mm; Douglas–Peucker houdt alle 32 (een punt weglaten geeft 0,768 > 0,2). Een zaagtand van 200 tanden van 2 mm diep op 100 mm: 400 punten, ook bij 0,5: weigering. |
| SV6 | **Plaatsen** (K12). Een venster toont de vorm, de maat in mm (breedte en hoogte, met vaste verhouding) en een naam (standaard de naam van het bestand zonder `.svg`, of "Eigen vorm"). Met "Plaatsen" komt de vorm in het midden van het plateau. Daarna is de vorm een gewone veelhoek: slepen, draaien, schalen, punten slepen. Ongedaan maken neemt het plaatsen terug in één stap. Voorbeeld: een vorm van 80 × 40; de gebruiker typt 60 als breedte: de hoogte wordt 30. Plaatsen in de Lege basisdoos: midden (99, 64); de punten liggen van 69 tot 129 en van 49 tot 79. Ctrl + Z: de lijst van uitsnedes is weer zoals vóór het plaatsen. |
| SV7 | **Controles van de uitsnede.** De bestaande regels gelden zonder wijziging: IZ8 (binnenstraal, afstanden, marges), V146 (de straal van de hoeken), K10 (een veelhoek is alleen open). Nieuw: een deel van de vorm dat smaller is dan 3 krijgt de melding "Te smal om te snijden", met de plaats in de editor. Smal is (voorlopig, V290): twee randen van de veelhoek die geen hoekpunt delen en tegenover elkaar liggen (de richtingen verschillen meer dan 120°), op minder dan 3 van elkaar, met het midden van de kortste verbinding binnen de vorm. De plaats is dat midden. Voorbeeld: een T-vorm met een poot van 2 breed en 20 lang: melding, op de poot; een poot van 3 breed: geen melding. |
| SV8 | **Gegevens** (G21). `Uitsnede.vorm` blijft `veelhoek`. Nieuwe optionele velden: `naam` (tekst, ten hoogste 80 tekens) en `bron` (`"svg"`). Het ontwerp bewaart de punten in mm, niet de SVG (K12). Een bestand van 0.9.0 en van 0.8.8 opent met dezelfde uitvoer. Voorbeeld: `{ "vorm": "veelhoek", "x": 99, "y": 64, "l": 60, "b": 30, "soort": "open", "punten": [[-30, -15], [30, -15], [30, 15], [-30, 15]], "naam": "Eigen vorm", "bron": "svg" }`. |
| SV9 | **Uitvoer.** De vorm staat op de aftekentekening en in de print 1:1 als snijmal (IZ9). De handleiding gebruikt het bestaande recept voor een uitsnede die geen rechthoek is (HS23, BC37: de omvattende rechthoek als richtlijn). Een test controleert dat de print 1:1 de vorm op ± 0,1 mm toont. Voorbeeld: een vorm van 60 × 30 meet op de print 1:1 60 ± 0,1 bij 30 ± 0,1 mm. |
| SV10 | **Code.** De parser staat in een eigen bestand: `src/boxbuilder/kern/svgpad.ts`. Zijn uitvoer is een lijst van punten in mm. Hij kent de inzet niet, zodat ronde "vrije vorm" hem zonder wijziging gebruikt (bouwplan 0.9, 6.3). Het lezen van het XML (de elementen, de groepen, de attributen) gebeurt in de bediening met `DOMParser`. De kern krijgt alleen `d`, de lijst van transformaties, `width`, `height` en `viewBox`. Geen nieuwe bibliotheek (W7). De verwijzing `// BL2` in `uitsnede.ts` wordt een verwijzing naar SV1–SV10 (FB4). BL2, I16 en F5 krijgen de staat "klaar" in het statusbestand en in 29.6. Voorbeeld: `leesSvgPad({ d: "M0 0 H80 V40 H0 Z" })` kent geen plateau en geen uitsnede. |
| SV11 | **Tests.** (a) Een test per commando, absoluut en relatief, met bestanden in `tests/fixtures/svg/`. (b) Een boog A met elke combinatie van large-arc en sweep. (c) Een weigering voor: een open pad, een pad dat zichzelf kruist, twee deelpaden, twee paden, `<use>`, te veel detail. (d) Transformaties en eenheden (SV3). (e) De parser rekent een pad van 2000 segmenten in minder dan 50 ms (bouwplan 0.9, hoofdstuk 7). (f) Playwright (MT56): inlezen, plaatsen, ongedaan maken, de vorm in 3D. (g) Een nieuwe voorbeeldkaart in de groep Modulair, "Inzet met eigen vorm" (MT55). (h) De matrix krijgt de as "uitsnede uit SVG", paarsgewijs (MT53). (i) Een vorm van 120 punten: het aantal vlakken per beeld blijft onder 3000 (TV1). Voorbeeld: (b) heeft 4 bogen (large-arc 0 of 1 × sweep 0 of 1) van (0, 0) naar (10, 0) met straal 10: de kleine boog is 60° (de pijl 10 · (1 − cos 30°) = 1,34), de grote 300°. |

**Gegevensmodel 0.9.1 (G21).** Elk nieuw veld is optioneel; een bestand zonder deze velden opent zoals in 0.9.0.

| Veld | Nu (0.9.0) | 0.9.1 | Regel |
| --- | --- | --- | --- |
| `Uitsnede.vorm` | rechthoek, afgerond, cirkel, ovaal, veelhoek | gelijk; een ingelezen vorm is `veelhoek` | SV8 |
| `Uitsnede.punten` | punten in mm, ten opzichte van het midden (BL5) | gelijk; ook voor een ingelezen vorm | SV8 |
| `Uitsnede.naam` | – | nieuw, optioneel (tekst, ≤ 80 tekens) | SV6, SV8 |
| `Uitsnede.bron` | – | nieuw, optioneel: `"svg"` | SV8 |
| `kern/bestand.ts` (zod) | het schema van de uitsnede | + `naam`, + `bron` | SV8 |
| Meldingen | `inzetRand`, `inzetStraal`, `inzetOverlap`, `inzetAfstand`, `inzetVel`, … | + `inzetSmal` ("Te smal om te snijden", met de plaats) | SV7 |

### 29.10 Voorlopige besluiten 0.9.1

**Voorlopig 0.9.1** (hotfix 0.9.1, W6). Elk besluit staat ook in de tabel "Voorlopig" van `docs/status/0.9.1-svg.md`, met de stap.

| # | Besluit (voorlopig 0.9.1) | Waar in de code |
| --- | --- | --- |
| V289 | SV3: zonder eenheid geldt 80 % van de kleinste zijde van het plateau voor de **langste** zijde van de vorm; de verhouding blijft. | `kern/svgpad.ts` |
| V290 | SV7: "smaller dan 3" = twee randen zonder gedeeld hoekpunt, tegenover elkaar (meer dan 120° verschil in richting), op minder dan 3, met het midden van de verbinding in de vorm. Een scherpe punt van twee rechte randen is niet smal (het mes snijdt haar). De melding geldt voor elke veelhoek. | `kern/bouwstenen/inzet.ts` |
| V291 | SV10: de uitvoer van de parser is een veelhoek in mm met het midden op (0; 0), de y omhoog en tegen de klok in; zo neemt de editor hem zonder omrekenen over. Kruist de vorm pas na het vereenvoudigen, dan is de reden "kruist" zonder nummer van een segment. | `kern/svgpad.ts` |
| V292 | SV6: "Plaatsen" zet het midden van de omvattende rechthoek van de **punten** (na het afvlakken; een afgevlakte boog ligt tot 0,2 binnen de echte) in het midden van het plateau. Voorbeeld: de sleutel van de kaart "Inzet met eigen vorm" (130 × 50 in het bestand) staat op (99, 64) met de omvattende rechthoek 126,85 × 44. | `kern/svgpad.ts` |
| V293 | SV11 h: de as "uitsnede uit SVG" van de matrix: maat × basis × vakken × plaats van de inzet (bodem, onder een niveau, in een losse bak) × zes eigen vormen × grootte (35, 60, 90 % van de ruimte in het plateau zonder 7 aan elke kant, IZ15) × draai (0°, 30°), paarsgewijs: 27 combinaties; wat het gereedschap weigert, telt niet mee (24 ontwerpen). | `tests/helpers/composities.ts` (`matrix091Svg`) |
| V294 | **Besluit (akkoord van de gebruiker bij de STOP na stap E, 15 december 2026: "leg vast als bekend").** BC39 vindt in twee ontwerpen van de as "uitsnede uit SVG" botsende maten in het snijbeeld van de inzet (het bestaande recept "uitsnede snijden", IZ9, V148, HS23/BC37): `modulair-svg-009@standaard` (beeld 10b, 4 bevindingen; ook met een gewone rechthoek van dezelfde maat) en `modulair-svg-010@standaard` (beeld 8b, 3). Niet hersteld in 0.9.1 (HG1: alleen SV1–SV11). De twee staan met naam, beeld en aantal in de lijst `BEKEND_091` van de matrix: die bevindingen tellen apart als "bekend" en mogen alleen dalen; meer bevindingen, een ander beeld, een andere code of een ander ontwerp is rood. Herstel in een latere ronde (tabel "Open" van de status, O-091-1). | `tests/helpers/composities.ts` (`BEKEND_091`) |
| V295 | SV9, na de blinde lezer (stap F, F-1): een vrije vorm heeft geen maten om uit te zetten. Het snijbeeld van een uitsnede met `bron: "svg"` houdt het bestaande recept (HS23, BC37: de omvattende rechthoek als richtlijn), maar de zin verwijst naar de mal: "Snijd langs de mal (print 1:1): 127 × 44, 35,5 van links, 42 van voor." (`beeld.inzetUitsnedeSvg`). Een uitsnede zonder `bron` houdt de zin van 0.9.0 (HG2). | `kern/instructie/inzet.ts` |
| V296 | **Besluit (antwoord van de gebruiker na de STOP van stap F, 15 december 2026: "mal op buitenkant").** O-091-3: een vorm uit een SVG is vaak niet symmetrisch. De print 1:1 toont hem ongespiegeld, zoals in het SVG-bestand en van boven op het plateau. Elke tegel van een vel met zo'n vorm krijgt onderaan de regel "Leg de mal op de buitenkant." (`print.malBuitenkant`). Een vel zonder vorm uit een SVG verandert niet (HG2). | `pdf/handleiding.ts`, `teken/tegel.ts` |

## 30. Opening (vanaf 0.8.6)

**Akkoord 0.8.6** (besluit gebruiker, 6 dec 2026; STOP 1 van het bouwplan 0.8.6); bouwplan 0.8.6, 6.2; de voorstellen staan in 27.19 en zijn besluiten. H29 blijft vrij voor de gevouwen inzet (0.8.7). Dit hoofdstuk is de enige bron voor een opening (G10): de lade (27.15), het deurtje (27.17) en de halve maan en de duimuitsparing (27.18) gebruiken het. Een volle opening bestaat al (BK1 en de romp met ladevak, H11.4); een uitsparing aan de rand bestaat al als veelhoek (H19.1, de boog van D7). Nieuw is het gat. De voorbeelden rekenen met t = 2, p = 0,2, o = 15; de Doos met luikjes (27.17) heeft een voorwand B van 244 × 72. De test `tests/h27-h30-regeldocument.test.ts` rekent elk voorbeeld na.

### 30.1 Regels (OP)

| # | Regel |
| --- | --- |
| OP1 | Drie bewerkingen van een plaat: inkeping (niet door; bestaat, H28), uitsparing (door, aan de rand; bestaat als veelhoek), gat (door, binnen de omtrek; nieuw). Voorbeeld: inkeping 10,5 × 10,5, 1,5 diep (magneet, MG5); uitsparing 20 × 10 (halve maan, GP3); gat 70 × 56 (deurtje, DT2). |
| OP2 | Een opening is vol of gedeeltelijk. **De app kiest**, de gebruiker niet. Vol: het vak van de cel beslaat de hele lengte van de wand (er ligt geen ander vak aan die wand). De wand bestaat dan uit een strook onder en een strook boven de opening (H11.4); een strook met hoogte 0 vervalt. Gedeeltelijk: een uitsparing als de opening de onderrand of de bovenrand van de plaat raakt, anders een gat. Voorbeeld: Sieradendoos (één vak): vol, strook boven 264 × 70,5, geen strook onder (LC4). Lege basisdoos met 3 vakken, lade in vak 2 op niveau 1: uitsparing 61 × 29,5. Doos met luikjes, vak 3: gat 70 × 56. |
| OP3 | **Randen** (voorstel). Tussen een gat en de rand van de plaat: ten minste 8; ook tussen een uitsparing en een zijrand (voorstel V17). Tussen twee openingen in één wand: ten minste 10; elke opening wijkt de helft. Past dat niet, dan wordt de opening smaller (naar binnen op 0,5); de lade of het deurtje volgt de opening. Wordt de opening kleiner dan 20: weigering met reden en remedie ("Maak de doos hoger" of "Kies minder vakken"). Voorbeeld: Lege basisdoos met 3 vakken, lades voor in vak 2 en vak 3, niveau 1 van 30: tussen de openingen 6,5: vak 2 eindigt op 130,5 en vak 3 begint op 141; vak 3 eindigt op 196 (8 van de rand). Een deurtje in een bak met Hi = 33: de opening is 19 hoog, minder dan 20: geweigerd. |
| OP4 | **Stuklijst.** Eén regel per plaat, met de toevoeging "met gat l × b" of "met uitsparing". De kartonindeling rekent met de omvattende rechthoek. Voorbeeld: Doos met luikjes: B voor 244 × 72 met gat 70 × 56; in de kartonindeling 244 × 72. |
| OP5 | **Aftekentekening.** Elke opening heeft twee plaatsmaten (vanaf de linkerrand en vanaf de onderrand) en haar lengte en hoogte. De print 1:1 toont de omtrek. Voorbeeld: B voor van de Doos met luikjes: plaatsmaten 166 en 8; maat 70 × 56. Een uitsparing (halve maan): de zin noemt het midden; de maten in het beeld blijven de plaatsmaten van de omvattende rechthoek (besluit V48). |
| OP6 | **Bekleden** (BK1, uitgebreid). Een opening krijgt de omslag o naar binnen, zoals een bovenrand. Hoeken volgens H3. Bij een gat: het papier in de opening insnijden van hoek naar hoek en de flappen om de randen vouwen. Een flap is t + o lang; is de flap langer dan de halve opening, dan wordt hij ingekort tot de halve opening (voorstel V33); en ten hoogste t + de afstand van de opening tot de plaatrand − 1, zodat hij 1 mm binnen de plaat blijft (H3; besluit V44). Recept "papier in de opening insnijden". Voorbeeld: gat 70 × 56: flap 2 + 15 = 17 aan elke rand; gat 30 × 20: flap 10 aan de lange randen. Bij een rechthoekig gat: insnijden precies van hoek naar hoek, zonder H3-inkeping in de hoek van het gat (besluit V46). De sneden van het gat staan in de papieruitslag bij "na drogen snijden" (besluit V47). Aan de binnenkant: het binnenkruis houdt zijn arm; het binnenpapier wordt na het drogen gelijk met de rand van een gedeeltelijke opening afgesneden (besluit V93). |
| OP7 | **In 3D en in de beelden is een plaat met een gat één plaat.** Geen naad. Door een gat kijk je heen: de beeldcontrole (BC2) telt een gat niet als dekking. In stap H1 onderzoekt Claude Code hoe: een echte vorm met een gat in `Blok3D`, of gesplitste blokken zonder naad. De keuze staat in het statusbestand, met een test. Voorbeeld: B voor van de Doos met luikjes: één plaat 244 × 72 met een gat van 70 × 56; geen lijn tussen de delen naast het gat. Nog niet: een volle opening of uitsparing aan de bovenrand van een strook, en een gat in een veelhoekplaat (besluit V51). Sinds 0.9.4 (27.27, V386): een plaat met een vrij gat (met of zonder vorm) is in 3D één plaat uit bolle stukken zonder naad. |
| OP8 | **Recept "opening snijden"** in de stap karton: één beeld per plaat met een gat of uitsparing, met de maten van OP5. Voorbeeld: Doos met luikjes: 1 beeld, B voor, met 166, 8 en 70 × 56. Meer gaten in één plaat: één beeld met alle maten; stuklijst "met n gaten" (besluit V50). |
| OP9 | **Invariant INV7.** Elke opening heeft precies één deel dat erdoor beweegt (lade) of erin draait (deurtje). In de dichte stand ligt geen ander blok in de opening. Voorbeeld: Doos met luikjes: 1 opening, 1 deurtje van 65 × 53; dicht ligt in de 70 × 56 alleen het deurtje. Gekoppeld aan de modules in stap I en J (besluit V52). |

### 30.2 Later (niet in 0.8.6)

| Onderwerp | Wanneer |
| --- | --- |
| Venster in een klep | 0.8.7 |
| Een opening in een schot (deurtje in een schot) | 0.9 (kandidaat) (F4); gebouwd in 0.9.3: het deurtje in een schot (27.25) |
| Een gat dat geen rechthoek is (behalve de boog van GP3) | 0.9 (kandidaat) (F4); gebouwd in 0.9.4: het vrije gat met een vorm (27.27) |
| Een venster dat geen rechthoek is; spiegel (spiegelglas in een klep of een deksel) | 0.9 (kandidaat) (F4); gebouwd in 0.9.4: het venster met een vorm en de acrylspiegel (27.27) |
| BL1: lades boven elkaar aan dezelfde kant, met de constructie van de Ladekast. Eén opening over alle lades; de tussenbodem loopt door tot de buitenkant van de wand; zijn voorrand is bekleed en ligt in het zicht tussen de ladefronten, zoals de legplank van de Ladekast (O5). Geen wandstrook tussen de lades. In 0.8.7 weigert de app twee volle openingen boven elkaar in één wand (HS3; I15) | 0.9 (kandidaat) (F3), bij het omzetten van de Ladekast naar een modulaire beschrijving; **klaar in 0.9.5** (LK1–LK3) |

### 30.3 Venster (vanaf 0.8.7)

**Akkoord 0.8.7** (besluit gebruiker, 7 dec 2026: akkoord met alle voorstellen en met K1–K10 bij STOP 1) (bouwplan 0.8.7, stap C, 7.5; keuze K9). `Dek.venster?: { x, y, l, b, folie? }` (MD25). Doorsnede: `docs/0.8.7/schets/venster-folie`. Het voorbeeld: de klep KL1 van de Doos met luikjes (75,5 × 85, 27.17), o = 15.

| # | Regel |
| --- | --- |
| VN1 | Een venster is een gat (OP1) in een dek van de soort vast (dichte bovenkant), los of klep. Niet in een tussenbodem. Eén venster per dek. Voorbeeld: Doos met luikjes: venster in KL1 (klep, vak 1) en in DK1 (dichte bovenkant, vak 3) toegestaan; in een tussenbodem geweigerd; een tweede venster in KL1: geweigerd. |
| VN2 | Het venster is een rechthoek (een venster met een vorm: 27.27, vanaf 0.9.4). Rondom blijft ten minste 15 dek staan (voorstel). Standaard: het dek − 20 rondom. Een dek dat daarvoor te klein is, krijgt geen venster: weigering met reden. **Kleinste venster (voorstel, V153):** 20 in elke richting (zoals de opening, OP3). Voorbeeld: KL1 75,5 × 85: venster 35,5 × 45, op 20 van elke rand. Een dekseltje van 55 × 55: 55 − 40 = 15 < 20: geweigerd. |
| VN3 | **Bekleden** volgt OP6: het bovenvel krijgt de omslag om de randen van het gat; de spiegel aan de onderkant heeft een gat dat 2 groter is (voorstel; 1 per zijde, over de flappen). Voorbeeld: KL1: flap 17 (t + o; de halve opening is 17,75; ten hoogste 2 + 20 − 1 = 21); gat in de spiegel 37,5 × 47. |
| VN4 | **Folie** (K9). Een vel van (venster + 2 × 10) ligt tussen de onderkant van het dek en de spiegel, op de flappen. Het staat in de stuklijst onder Hulpmiddelen. Zonder folie is het venster een open gat (standaard). Voorbeeld: KL1: folie 55,5 × 65. |
| VN5 | Het scharnier, het lipje, de knop en een magneet liggen ten minste 5 van het venster (voorstel). Past dat niet: weigering met reden en remedie ("Maak het venster kleiner"). Voorbeeld: KL1 met een magneet (MG23) aan de vrije rand: midden 10 van de rand, de magneet tot 15; het venster op 20: 20 − 10 − 5 = 5: past precies. |
| VN6 | In 3D en in de beelden kijk je door het venster (OP7). De folie is een doorzichtig vlak. Voorbeeld: KL1 dicht: door het gat van 35,5 × 45 is de cel van vak 1 te zien; de beeldcontrole (BC2) telt het venster niet als dekking. |

### 30.4 Voorlopige besluiten 0.8.7, stappen D–J

**Voorlopig 0.8.7** (bouwplan 0.8.7, W6). Tussen STOP 1 en STOP 3 nam Claude Code bij een open vraag zijn voorstel en voerde het uit; de gebruiker ziet ze bij STOP 3 bij elkaar. Elk besluit staat ook in de tabel "Voorlopig" van `docs/status/0.8.7-inzet.md`, met de stap.

| # | Besluit (voorlopig 0.8.7) | Waar in de code |
| --- | --- | --- |
| V155 | IZ3: de lijmlip is min(12, zijde − 1) breed; bij een lage zijde (cel van 12 hoog) wordt de lip een driehoek. | `bouwstenen/inzet.ts` |
| V156 | IZ10: zonder uitsnede valt (b) weg. Na (e) een beeld "Draai inzet om" (de blinde lezer): (c)–(e) gebeuren met het plateau op de tafel; "vouw de zijden omlaag" is gezien vanaf de goede kant. Bak met inzet: a, c, d, e, omdraaien, f, g = 7 beelden. | `instructie/inzet.ts` |
| V157 | IZ14: in de stand "open" gaat de inzet uit de cel tot zijn onderrand 5 mm boven de rand (anders lijkt hij een deksel). | `module/inzet.ts` |
| V158 | IZ12: een inzet staat op een vloer; boven steunen (zonder tussenbodem) weigert het gereedschap (`inzetVloer`). | `gereedschap.ts` |
| V159 | IZ10: met lippen 9 beelden (a, b, c, lippen, d, e, omdraaien, f, g); het regeldocument noemt er 8 (het omdraaien is V156). | `instructie/inzet.ts` |
| V160 | IZ8: de vinger zit aan de korte rand rechts (staand: boven); bij de cirkel rechts; een veelhoek krijgt geen vinger. | `bouwstenen/uitsnede.ts` |
| V161 | IZ6: de stersnede ligt op de parameterhoeken van de ellips (k · 45°); een te lange lip wordt radiaal ingekort; een plat midden wordt een snede. | `bouwstenen/uitsnede.ts` |
| V162 | IZ6: een sterlip vouwt langs de raaklijn aan de boog (3D), zodat zij buiten het voorwerp staat. | `module/inzet.ts` |
| V163 | IZ5: de uitsnede volgt het voorwerp zolang zij een speling heeft; een veelhoekig voorwerp geeft een rechthoekige veelhoek. | `bouwstenen/uitsnede.ts` |
| V164 | IZ10 (g): het voorwerp heeft een eigen kleur en de vorm zonder speling; met lippen hangt het half in het plateau; bij meer voorwerpen één beeld "Leg de n voorwerpen erin". | `instructie/inzet.ts` |
| V165 | IZ8: de afstand wordt langs de vorm gemeten (met vinger); nieuwe melding `inzetAfstand`; de plaatsmaten zijn de omvattende rechthoek zonder vinger; in (b) de maten van de grootste uitsnede. | `bouwstenen/inzet.ts` |
| V166 | Tekening: de naad tussen twee zichtbare buurvlakken van één deel met bijna dezelfde richting (≤ 12°) is geen rand (geen streepjes op een rond voorwerp); de omtrek blijft. | `instructie/raster.ts` |
| V167 | MU38, K7: de voorwerpenlijst staat in localStorage (`bound.boxbuilder.voorwerpen`), zoals de materiaalprofielen; beheer in de editor (uitklapdeel "Voorwerpenlijst"), niet in een eigen venster. | `ui/voorwerpen.svelte.ts`, `Uitsnedeeditor.svelte` |
| V168 | MU36, MU37: Esc tijdens het tekenen van een veelhoek stopt het tekenen; anders sluit Esc de editor zonder te bewaren. "Sluiten en bewaren" is één stap in de geschiedenis van de Studio; een weigering blijft als melding in de editor. Een veelhoek krijgt geen vinger en geen lippen (V160). | `Uitsnedeeditor.svelte` |
| V169 | EX3: het vouwkarton staat als eigen knop onder "Papier en linnen" in het exportscherm (aan of uit zoals een papiersoort). | `kern/export-soorten.ts` |
| V170 | MG20: boven een volle opening gaan de inkepingen van de voorwand naar de strook WB (een eigen code; geen blok); de wand van de magneet in de bouwstappen is die strook. | `kern/modulair/bouw.ts` |
| V171 | De matrix krijgt de basis magneet als aparte reeks (`matrix087Magneet`, 71 ontwerpen); de nummers van de reeks van 0.8.6 blijven gelijk. | `tests/helpers/composities.ts` |
| V172 | MU40: of een basisdoos een module breekt, beslist `pasToe` (dezelfde weigering als bij het gereedschap), voor alle drie de basisdozen. | `kern/modulair/gereedschap.ts`, `bediening.ts` |
| V173 | Het paneel Sluiting toont de magneten ook bij de modulaire doos met de basis Magneetdoos (MM10). | `ui/Sluitingpaneel.svelte` |
| V174 | Een code naast haar deel (V127): niet op een ander deel, de lijn niet door een andere tekst en liefst alleen over het eigen deel; de lijn begint aan de rand van de tekst. | `teken/beeld.ts` |
| V175 | HM4d: staat de lade met alle scharnieren open nog vast, dan alleen de kast open (de andere delen aan een scharnier blijven dicht). | `kern/instructie/samenvoegen.ts` |
| V176 | MG22: in de hoogte het midden van de achterwand van de lade, naar beneden op 0,5; de plaats in de achtergrens op 0,5 afgerond (de afwijking, ten hoogste 0,25, valt binnen de inkeping). | `kern/modulair/module/vanger.ts` |
| V177 | De achterkant van een lade met een ladevanger is een eigen plaat (code LA1, "Achterkant lade met magneten"); de voorkant blijft LV1. | `module/lade.ts` |
| V178 | Het recept van de ladevanger (MG10) werkt met beide platen plat op tafel, vóór het skelet van de doos en van de lade; g is de proef (LA1 op B, inkeping op inkeping). | `kern/instructie/vanger.ts`, `kern/handleiding.ts` |
| V179 | MU41: in de optiezone is de magneet een keuzelijst (vier chips passen niet op één regel); Ladevanger, het paar en Automatisch zijn chips. De magneten van de vanger liggen in de dichte doos binnen: slepen kan aan de greep, ook als de magneet achter een ander deel ligt. | `ui/studio/Studio.svelte` |
| V180 | De matrix krijgt de ladevanger als eigen reeks (`matrix087Vanger`: de combinaties van MT12 waarin de lade er staat, plus een vanger, om en om met staalplaatje); wordt de lade later te laag, dan geldt de melding `magneet-lade-laag` (MG6). | `tests/helpers/composities.ts` |
| V181 | MG23: een magneet op een klep of dekseltje alleen in een cel zonder module of ruimte, met een vloer (de bodem of een vast dek eronder); de magneetsteun staat op die vloer. Anders weigert het gereedschap (`weiger.magneetCel`) en meldt de kern `magneet-cel`. Het regeldocument zegt niet waar de steun staat als de cel niet leeg is. | `module/klep.ts`, `gereedschap.ts` |
| V182 | MG23: het lipje van de klep (papier) ligt tussen de klep en het magneetvlak; de magneet ligt onder het lipje. De tussenlaag (MG7) aan de vrije rand is daardoor groter dan papier 2p. | `module/klep.ts`, `module/vanger.ts` |
| V183 | MG24: de aanslag met uitstek wordt bekleed met een rechthoekig vel van de nieuwe lengte; het papier volgt de vorm van het uitstek niet (blinde lezer I-5). | `module/deurtje.ts` |
| V184 | MG24: de zin `beeld.aanslagPlaats` noemt de grootste uitsteekmaat (voor + uitstek). | `kern/modulair/modules.ts` |
| V185 | MU41: slepen bij een klep is niet begrensd tot het magneetvlak; de kern meldt `magneet-rand` als de magneet te dicht bij de rand komt. | `ui/studio/Studio.svelte`, `module/vanger.ts` |
| V186 | MG25, HL8: gelijke paren (hetzelfde onderdeel van de wand en de klep, dezelfde plaats in beide) zijn één stap met × n. | `kern/handleiding.ts` |
| V187 | De matrix krijgt de magneet op een module als eigen reeks (`matrix087Module`, 51 ontwerpen). | `tests/helpers/composities.ts` |
| V188 | VN2, VN5: het standaardvenster (20 rondom) wijkt aan een zijde met scharnier, lipje, knop of magneet zo ver als VN5 vraagt (5 van het venster). | `module/venster.ts` |
| V189 | MD25: x vanaf de linkerrand, y vanaf de voorrand van de plaat (zoals OP5); in de Studio "Venster van links", "Venster van voor". | `kern/modulair/boom.ts` |
| V190 | VN3: het bovenvel ligt met de lijmkant naar de lezer (gespiegeld langs x, zoals de strook); de spiegel niet. Het gat van de spiegel is 1 groter per zijde, vooraf uitgesneden (geen insnijden). | `bekleding/vormen.ts` |
| V191 | VN6: de folie in 3D 0,05 dik, doorzichtig; in de beelden met dekking 0,25. | `module/venster.ts` |
| V192 | VN4: de folie bij een klep of dekseltje na het lipje en vóór de onderzijde; bij een dichte bovenkant tussen boven- en onderzijde. Folie en spiegel met het dek omgedraaid. | `kern/handleiding.ts` |
| V193 | VN4: de folie heeft geen code; zij staat in Nodig als hulpmiddel met haar maat (`hulpmiddel.folie`). In het lijmbeeld is de plaat het actiedeel. | `instructie/greep.ts` |
| V194 | De matrix krijgt het venster als eigen reeks (`matrix087Venster`: de paarsgewijze combinaties van MT12 met een klep, dekseltje of dichte bovenkant, om en om met folie; 23 ontwerpen; een te klein dek weigert, VN2). | `tests/helpers/composities.ts` |
| V195 | MU42: slepen van het venster alleen in de dichte stand; een klik is een sleep zonder verschuiving; dubbelklik = de standaard. Het venster is een optie van Klep (geen eigen gereedschap; het register MU48 blijft gelijk). | `ui/studio/Studio.svelte` |
| V196 | OM1 (J-1, J-4): "Draai om" alleen als het deel nog niet omgedraaid ligt; in een omgedraaide stap toont de kubus B onder in elk beeld na "Draai om". Een plaat met gat telt bij de geesten als één plaat (V104 ook buiten de bak). | `instructie/stappen.ts`, `instructie/camera.ts` |
