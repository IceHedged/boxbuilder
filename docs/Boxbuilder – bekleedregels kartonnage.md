# Boxbuilder – bekleedregels kartonnage

Nov 25, 2026 · @Ice · bijgewerkt 25 nov 2026 met besluiten A1–A13 en B1–B7 (zie hoofdstuk 10)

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

**Verwijzingen**

| Term | Betekenis |
| --- | --- |
| H1 … H10 | hoofdstuk van dit regeldocument (H1.1 = paragraaf 1.1) |
| A1 … A13 | besluit uit blok A (nodig voor versie 0.1) |
| B1 … B7 | besluit uit blok B (voor latere versies) |
| M0 … M8 | mijlpaal in het bouwplan |
| 0.1, 0.2 … | versie van de app |

**Overig**

| Term | Betekenis |
| --- | --- |
| PVA | witte houtlijm (polyvinylacetaat) |
| 3D | driedimensionaal |
| UI | scherm en bediening van de app |
| PDF | bestand van de handleiding |
| SVG | vectortekening (voor uitslagen en bouwstappen) |
| JSON | tekstformaat van een .boxbuilder-bestand |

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

**Kruis (voorkeur):**

- Midden = bodem Lo × Wo; vouwlijnen op de bodemribben.
- Lange armen (B): breedte Lo, hoogte Ho + t + o, met zijflap f aan beide kanten, alleen in de wandzone. Flap begint 1 mm onder de omslaglijn, eindigt 45° schuin naar het hoekpunt van de bodem.
- Korte armen (C): breedte Wo, hoogte Ho + t + o, zonder flappen; rand valt precies op de hoekrib, over de flappen.
- Geen naden op de onderkant: bodemranden zijn vouwen.

**Band + 2 stroken (als kruis niet past):**

- Band = bovenkant + beide korte armen; korte armen krijgen zijflap aan één kant.
- Strook S1 met flap aan beide einden, strook S2 zonder flap. Zo ligt onder elke verticale naad een flap.
- Lange stroken met bovenrand precies op de bovenrib; na drogen gelijk snijden.

**Strook rondom:** begint 5 mm om een achterhoek (overlap). Het einde krijgt 2 mm overmaat en wordt na drogen precies op dezelfde hoekrib gesneden. Lengte = 2(Lo + Wo) + 5 + 2. Losse bodem 1 mm kleiner rondom over de omgevouwen flappen.

**Keuzelogica:**

1. Probeer per laag de stappen hieronder, op elk vel van de gebruiker, in beide oriëntaties. Kies de eerste die past.
   1. Kruis met standaard o en f.
   2. Kruis met o en f verlaagd tot hun minimum. Alleen waar de omslag later bedekt is (H3).
   3. Band + 2 stroken met standaard o en f.
   4. Band + 2 stroken met o en f verlaagd.
   5. Strook rondom, dan stuk per stuk (zelfde volgorde: eerst standaard, dan verlaagd).
2. De app meldt welke methode gekozen is en waarom ("kruis past niet: 112,5 > 108").
3. Verlaagde o of f toont de app als waarschuwing.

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
2. Karkas lijmen (PVA), haaks zetten.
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
| R6 | **Gedeelde snee.** Twee delen met een rechte buitenrand komen tegen elkaar, zonder tussenruimte. De gedeelde rand is één snijlijn met één liniaalwaarde. Het controleblok noemt hem: "x 154 is één snee". Bij randen die niet recht zijn, blijft de tussenruimte 2 (krap 1). |
| R7 | **Geen opvulling over het vel.** Geen afvalvlak en geen rasterlijnen over het hele vel. Wel: velrand dik (met "vanaf linkerrand" en "vanaf bovenrand"), delen in een lichte kleur, vouwlijnen gestippeld, snijlijnen dik. |
| R8 | **Controleblok** blijft: totaalmaten en plaats per deel, plus de gedeelde sneden. |

Tekst minimaal: alleen maten, namen van delen (A, B, S1…) en één regel per inzet. De uitslagweergave in de app (scherm "Uitslagen") mag alle lijnen blijven tonen; R1–R8 gelden voor de potloodtekening in de PDF.

**Per bouwstap (3D):**

- Isometrisch aanzicht, vaste kijkhoek, één stap per paneel; stapnummer + kop van max. 5 woorden + één regel uitleg.
- Bij bekleden: uitsnede van één hoek (40 mm per wand), plat → omhoog → over de flap.
- Verborgen flappen als gestippelde lijn zichtbaar.
- Doorsnede met maatlijnen voor kraag, deksel en binnenmaat.

**Print (vanaf versie 0.2):** uitslagen op ware grootte (1:1) als aparte pagina's, met een controlevierkant van 50 × 50 mm; verdelen over meerdere A4's met overlapmarkering. Versie 0.1 geeft alleen aftekentekeningen.

## 7. App-besluiten en open punten

**Besloten:**

- **Parametrisch als basis**, met een **toggle "vrij boetseren"**. Parametrisch: delen zijn gekoppeld via de regels hierboven; één maat wijzigen rekent de rest mee. Vrij: koppelingen los, delen verslepen en schalen met pijlen; de bekleedregels blijven gelden.
- **Lijmfunctie is kernfunctie**, nodig voor eigen ontwerpen met uitneembare bakjes en vakverdelingen. Selecteer delen → app toont contactvlakken → gebruiker bevestigt → delen worden één groep die als geheel te verplaatsen en te schalen is.
- Opslaan en openen van ontwerpen; export naar PDF.
- **Dikte** wijzigt de gebruiker met een aparte greep, niet door een vlak te verslepen. Dikte groeit naar buiten; de binnenmaat blijft gelijk.

**Regels voor inzetbakjes en vakken (uit te werken):**

- Uitneembaar bakje: buitenmaat = binnenmaat ontvangende bak − 1 (0,5 speling per kant, na bekleding). Optie: duimgat of lintje om uit te nemen.
- Tussenschotten: kruisverbinding met halve inkeping; inkeping breedte t + 0,3, diepte halve schothoogte. Schot 1 lager dan de wand of kraag.
- Schotten bekleden: papier over de bovenrand, beide zijden, vóór het in elkaar schuiven.

**Uit te werken vóór versie 0.5:** per template een hoofdstuk met maatregels (zoals H1 en H4) en een uitgewerkt voorbeeld, voor deksel over bak, scharnierdoos (scharnier, g) en lade (huls).

**Beslist op de open punten:**

- **Lijmen:** alleen snap rand-op-vlak; geen schuine hoeken in de eerste versie.
- **Terugschakelen van vrij boetseren:** parametrische koppelingen blijven bewaard. Na bewerkingen in vrij boetseren verschijnt bij uitschakelen een pop-up met drie keuzes:
  - parameters aanpassen aan de nieuwe vorm;
  - vorm terugzetten naar de parameters;
  - blijf in vrij boetseren.
- **Templates bij de start:** doosje met kraag, deksel over bak, scharnierdoos (cassette), lade/schuifdoos.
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

### 8.6 Volgende stappen

1. Testgevallen aanvullen tot elke rij in elke eigenaarstabel minstens één keer getest wordt.
2. Per testgeval vastleggen wat de pop-up precies toont.
3. De tabel overnemen als automatische test in de code, vóór de functie gebouwd wordt.

## 9. Datamodel

Een ontwerp wordt opgeslagen als één JSON-bestand (`.boxbuilder`, met schemaversie). Alles in mm. Het bestand bevat alleen wat de gebruiker bepaalt; uitslagen, vel-indeling en stappenplan worden altijd opnieuw berekend. Sleutels zijn voluit geschreven (bijv. `breedte`, niet `b`).

### 9.1 Opgeslagen gegevens

| Object | Velden | Toelichting |
| --- | --- | --- |
| Ontwerp | schemaversie, naam, template, modus (parametrisch / vrij), taal | Eén per bestand |
| Instellingen | t (standaard bordikte), p (papierdikte, vast 0,2), l, sk, standaard o, f, s, binnenbodem (karton / papier) | Overschrijfbaar per ontwerp |
| Parameter | naam (Li, Wi, Hi, u, hd, s, g, hl), waarde, bron (template / gebruiker / nagemeten), status (afgeleid / vastgezet) | "Nagemeten" = werkelijke maat uit het atelier |
| Onderdeel | id, code (A, B, D…), lengte, breedte, dikte, positie, rotatie, status (uitzondering / vrij) | Alleen opgeslagen bij status uitzondering of vrij. Gekoppelde delen berekent de app. |
| Vlak | onderdeel-id, zijde (boven, onder, voor, achter, links, rechts), eigenaar-parameter, zichtbaarheid (buiten / binnen / verborgen) | 6 per onderdeel; eigenaar volgt uit de eigenaarstabel (hoofdstuk 8) |
| Lijmnaad | rand van onderdeel X, vlak van onderdeel Y, bevestigd (ja/nee) | Alleen rand-op-vlak |
| Groep | id, onderdelen, lijmnaden | Ontstaat na lijmen; beweegt en schaalt als geheel |
| Papiersoort | id, naam, kleur in app, vellen (lijst, mag leeg zijn) | Kleur alleen voor weergave |
| Vel | breedte, hoogte, aantal, looprichting (optioneel) | Beschikbaar papier van de gebruiker |
| Bekledingslaag | papiersoort-id, vlakken, methode (automatisch / kruis / band / strook / stuk), o, f | Buiten, binnen, kraag, binnenbodem, schotten elk een laag |
| Linnen | onderdelen of hoeken, breedte | Standaard 15 |
| Nagemeten | binnenmaat bak (lengte, breedte: Lb, Wb bij de bovenrand), buitenmaat kraag (lengte, breedte) | Elk veld optioneel; leeg = berekende maat. Een lagere kraag is parameter u met bron "nagemeten" (H8.2: u → hd). |
| Wijzigingslog | onderdeel, vlak, as, verschuiving, tijdstip | Alleen tijdens vrij boetseren. Wordt mee opgeslagen. Gewist na "Parameters aanpassen" of "Vorm terugzetten". |

### 9.2 Berekende gegevens (niet opgeslagen)

| Object | Inhoud |
| --- | --- |
| Onderdeel (gekoppeld) | Maten en positie uit de parameters |
| Uitslagdeel | Contour (snijlijnen), vouwlijnen, flappen, inkepingen, "na drogen snijden"-randen, label (P1, S1…) |
| Vel-indeling | Per vel: geplaatste uitslagdelen met x/y vanaf linker- en bovenrand, gedeelde sneden, resterende speling |
| Status per papiersoort | Past / krap / past niet, met reden en alternatief |
| Stuklijst | Karton per onderdeel, papier per soort, linnen in mm |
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
| B7 | Strook rondom: lengte 2(Lo + Wo) + 5 overlap + 2 overmaat. | H2 |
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
