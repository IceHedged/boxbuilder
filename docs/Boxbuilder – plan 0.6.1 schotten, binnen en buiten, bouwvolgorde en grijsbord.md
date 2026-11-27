# Boxbuilder – plan 0.6.1: schotten, binnen en buiten, bouwvolgorde, grijsbord en vrij boetseren

27 nov 2026. Basis: versie 0.6.0, plan 0.6, het regeldocument (H1–H24), de PDF-exports in `boxbuilder.dev/exports_0.6/` (Bakkentoren – diagonaal open N, Bakkentoren – vierkant open N, Clamshell met lade N, Clamshell met lade_vrij + .boxbuilder, KabinetN, Kubus – diagonale klep N, Ladekast met diagonale deuren N, Ladekast N, Middenklep met kopkappen N, Veelhoekbak N), de code van 0.6.0 en de feedback van 27 nov. Alle maten in mm. "H" = hoofdstuk van het regeldocument. Regelnummers in de code gelden voor 0.6.0.

**Doel van 0.6.1:** de fouten van 0.6.0 herstellen en de bouwvolgorde praktischer maken.

1. Schotten in een bestaande bak, lade of laag: juist onderdeel, juiste plaats in de volgorde, juiste tekening en vouwreeks.
2. Binnen en buiten van een vlak per exemplaar (bak, lade), niet per heel vlak. Dit herstelt de bakkentoren en de molenwiek.
3. Het penseel kleurt precies de zijde waarop de gebruiker klikt, ook bij prisma's.
4. Elke zichtbare zijde van het karton kan bekleed worden (D2 romp, D6 koker, bakkentoren dak).
5. Een bouwvolgorde voor echte mensen: groot bekleden vóór inzetten, inzetten los bekleden en daarna plaatsen, zo weinig mogelijk losse vellen.
6. Kabinet: K4 op de juiste plaats; linnen stroken zijn linnen.
7. D3 en D4 krijgen vakken. D7 krijgt de schakelaar "Hele bovenkant als klep".
8. Veelhoekbak: kraagpapier in één stuk volgens H4.
9. Grijsbord: geen ontbrekende delen, gedeelde sneden. A5 blijft standaard; A4 als een deel niet op A5 past of als de gebruiker A4 kiest.
10. Vrij boetseren: de handleiding neemt de nieuwe maten over.

Alles komt in één versie: 0.6.1.

## 0. Besluiten

| # | Besluit | Status |
| --- | --- | --- |
| N23 | **Schotten per segment.** Elk segment met schotten is een eigen onderdeel `schotten.<segment>`. Het hoort bij zijn eigen bak (romp, dekselbak, lade, laag). | voorstel |
| N24 | **Schotten vóór samenvoegen.** Schotten komen in de bak direct na "binnen bekleden" van die bak, vóór de bak op de kast komt en vóór de lade in de romp schuift. | voorstel |
| N25 | **Binnen en buiten per exemplaar.** De zijde "binnen" van een blokzijde wijst naar het midden van zijn eigen exemplaar (één bak, één lade), niet naar het midden van het hele vlak. | voorstel |
| N26 | **Elke zichtbare zijde heeft een vlak.** Elke kartonzijde die dicht of open zichtbaar is, hoort bij een bekledingsvlak. Een test bewaakt dit. | voorstel |
| N27 | **Inzetten los bekleden** (regel GV). Legplanken, schotten en kraag worden los bekleed en daarna in de al beklede romp of bak gezet. Eerst de romp binnen in één stuk. | bevestigd 27 nov (ladekast), voorstel voor de andere templates |
| N28 | **Bakkentoren: helft binnen vóór bakken.** De binnenkant van een helft wordt bekleed vóórdat de bakken erin komen. Dit herstelt een fout in plan 0.6 (6.9). | voorstel |
| N29 | **Grijsbord: A5 standaard.** A4 alleen als een deel niet op A5 past, of als de gebruiker A4 kiest. Doel 1: alle delen staan op een vel. Doel 2: zo weinig mogelijk vellen. Doel 3: zo veel mogelijk gedeelde sneden. Een A4 dat nodig is, wordt ook met kleine delen gevuld. | bevestigd 27 nov (vervangt GB3) |
| N30 | **Gedeelde snede tussen rechthoeken.** Tussen twee rechthoekige delen is geen tussenruimte. De tussenruimte (2) blijft alleen naast een polygoon. | voorstel |
| N31 | **Vrij boetseren: één effectief ontwerp.** Stuklijst, 3D, handleiding, papier en grijsbord gebruiken dezelfde blokken: template + parameters + uitzonderingen + het open wijzigingslog. | voorstel |
| N32 | **D7 "Hele bovenkant als klep"** (schakelaar, standaard uit). Aan: één klep over Lo × Wo, scharnier achter langs de lengte, geen vaste bovenplaten; openen = kappen eraf. | bevestigd 27 nov |
| N33 | **Veelhoekbak: kraagpapier in één stuk** volgens H4 (binnen helemaal, over de bovenrand, 20 buiten). Het papier houdt de kraagdelen samen. Eerst papier, dan de kraagdelen erop. | bevestigd 27 nov, uitwerking voorstel |
| N34 | **Linnen blijft linnen.** Een scharnierstrook (buiten of binnen) heeft altijd de rol Linnen, ook als de kast buiten sierpapier heeft. | voorstel |
| N35 | **Bakkentoren: schakelaar "Bekleed alle bakken"** (standaard aan). Aan: één vlak voor alle bakken (zoals nu). Uit: elke bak heeft eigen vlakken (`bak<i>.buiten`, `bak<i>.binnen`); de gebruiker bekleedt per bak. | bevestigd 27 nov |

## 1. Bevindingen en oorzaken

Ik heb de PDF's van `exports_0.6` pagina voor pagina bekeken en de code van 0.6.0 gelezen.

| # | Probleem (feedback of PDF) | Oorzaak in de code |
| --- | --- | --- |
| F1 | Schotten van de clamshell met lade: één tekening met SL, SL en SK door elkaar; vakdiagram met 2 vakken, maar er zijn 2 soorten SL (209,5 × 44 en 203,5 × 39,5). Schotten komen ná "Romp op K1" en "Dekselbak op K3". | `kern/onderdelen.ts` r. 67–70: één onderdeel `schotten` voor alle blokken met groep "schot", uit alle segmenten (romp, dekselbak, lade). `schottenPlaatsen(basis)` heeft een vaste basis ("romp" bij O3/O4, "bak" bij O1/O2). `segment` = het eerste segment met meer dan 1 vak. De samenvoeging komt na de andere samenvoegingen in de lijst. |
| F2 | Ladekast: SL (3×) en SK (6×) in de stuklijst en papier P23–P31, maar geen stap "schotten". Bakkentoren: SL, SK in de stuklijst, geen stap. | `onderdelen.ts` r. 124–125 (`o5`) en r. 128–145 (`bakkentoren`): geen definitie voor groep "schot". De blokken krijgen de fout "blok zonder onderdeel"; de export toont de fout niet. |
| F3 | Vouwreeks van een schot: "bodem of eerste wand plaatsen", "de andere wanden aandrukken". | Het vlaktype `schotpapier` heeft in H23.3 geen eigen fases; de generator valt terug op "binnen". |
| F4 | Tekst "Bekleed de binnenkant van de bak. De schotten komen daarna" bij een romp zonder schotten, een helft, de middenklep. Stap "binnenlinnen" van D7 zegt "Bekleed de buitenkant". Kraag van D3 zegt "Bekleed elk schot". | De tekst komt uit de stapsoort, niet uit het onderdeel en het vlaktype. Er is geen voorwaarde "heeft schotten". |
| F5 | Bakkentoren (beide types): de bovenste bakken aan elke kant hebben de bodem binnen altijd in sierpapier. Binnenpapier op de bak kleurt ook de buitenkant. | `kern/bekleding/vlakken.ts` r. 311–345, `blokzijden()`: de zijde "binnen" wijst naar het midden van de omhulling van **alle** blokken van het vlak (r. 315–327). Het vlak `bak.buiten`/`bak.binnen` bevat alle bakken van de toren (`templates/bakkentoren.ts` r. 190–191, zonder `alleen`). Voor een bodem boven het midden van de toren is "binnen" dan de onderkant. Ook één wand per bak (de wand aan de kant van het midden) wisselt binnen en buiten. |
| F6 | Bakkentoren: het penseel reageert niet goed. | (a) F5. (b) Een prisma (driehoek DD van dak en bodem) krijgt in 3D één kleur, dubbelzijdig (`drie-d/weergave.ts` r. 214). (c) `helftA.binnen`/`helftB.binnen` bevatten alleen de wanden W, niet DD (`bakkentoren.ts` r. 202–208): de binnenkant van dak en bodem heeft geen vlak. Een klik daar kiest `helft.buiten`. (d) `vlakVan()` in `ui/App.svelte` r. 131 gebruikt de doosregel van `blokzijden`, ook voor een prisma. |
| F7 | Molenwiek: een klik met het penseel binnen kleurt ook delen van de buitenkant. | (a) Zelfde oorzaak als F5: de 4 lades staan in 4 kwadranten; `lade.binnen` en `lade.buiten` rekenen met het midden van de hele molenwiek. Bij de helft van de zijwanden (bijv. LZ1a) wisselen binnen en buiten. (b) De koker heeft geen vlak `koker.binnen` (`templates/d6-molenwiek.ts` r. 77–80); het kruisschot KS heeft geen vlak. |
| F8 | Ladekast met diagonale deuren: het skelet waarin de lades liggen kan niet bekleed worden. | `templates/d2-diagonale-deuren.ts` r. 92: `romp.buiten` is weggefilterd ("verborgen achter de mantel"). Bij open deuren zijn de zijwanden Z, de voorkanten en de top van de romp zichtbaar. Een klik daar vindt geen vlak. `romp.binnen` heeft 25 losse stukken papier (P14–P38). |
| F9 | Kabinet: K4 op de verkeerde plek (stap 5, 7, 8: K4 naast of op K3, niet in de rij op het linnen). | `kern/onderdelen.ts` r. 309–355, `platteKast()`: K3–K4 is een vaste hoek (L-deksel, `vasteK4`, afstand t). De uitklap om die as geeft een verkeerde plaats (as of draairichting). Claude Code bevestigt de precieze oorzaak met een test. |
| F10 | Kabinet: "Sierpapier 2 – P3…P6 Kast buiten – scharnier1…4": de linnen stroken staan als sierpapier in de lijst. Geen pagina "Linnen". | De stroken onder het papier (N22) zijn delen van het vlak `kast.buiten` en krijgen het papier van dat vlak. |
| F11 | D3 en D4: geen paneel "Vakken". | `d3-kubus.ts` r. 140 en `d4-vleugelkubus.ts` r. 88: `segmenten: {}`. |
| F12 | Veelhoekbak: kraagpapier P7 is een rechthoek 329,48 × 134,6 zonder vouwlijnen en zonder hoekbehandeling; het label zegt "stuk per stuk"; stap 5 "Kraag bouwen" lijmt 8 losse delen zonder papier; de vouwreeks toont "papier plat, plaat erop". | `templates/veelhoekbak.ts` r. 124: `polyVlak("kraag", …, rechthoekDeel(…))` en `zijden(kraagIds, "buiten", "links")`: één zijde, geen vouwlijn op de bovenrand, geen insnijding per hoek. De kraag heeft geen eigen vlaktype. |
| F13 | Vrij boetseren (`Clamshell met lade_vrij`): het log verlaagt RZ1, RZ2, RA en SK1 met 11 en 9,5. De PDF toont RA 69 × 46, RZ 32 × 46 (oud) en het voorblad toont de oude hoogte. Alleen RV (uitzondering) is nieuw. | Het log (`wijzigingslog`) is nog niet doorgevoerd ("Parameters aanpassen" niet gekozen). `blokkenMetLog()` (`kern/vrij/log.ts`) werkt alleen in 3D. Stuklijst, handleiding, papier en grijsbord rekenen met de parameters en `onderdelen` (uitzonderingen). Het open log wordt genegeerd. Ook de uitzondering RV heeft een rare maat (lengte 69, breedte 2, dikte 18): de as-regel van B5 ("y = dikte") past niet bij een staande wand. |
| F14 | Clamshell met lade N: K2 (226 × 97), G (220 × 97) en RA (214 × 94,5) staan op geen enkel vel; kolom "Vel" = "–". | `kern/kartonindeling.ts` r. 155: de laatste `deelIn(gewoon, …)` wordt niet gecontroleerd op `gelukt`. De zoektocht per formaat (r. 141–148) gebruikt een andere volgorde dan de laatste indeling. Delen vallen stil weg. |
| F15 | Overbodige ruimte tussen delen (Ladekast N vel 11: LV2 en LV3 4 mm uit elkaar, LV1 en LV2 wel één snee). | `kern/indeling.ts` r. 211–234, `sluitAan()`: een deel schuift maar één keer g op. Na twee tussenruimtes (LV3 op x = 84) is de rest 4; het deel raakt zijn buur niet en schuift niet. Ook: elk deel krijgt eerst tussenruimte g (r. 127–128), ook tussen twee rechthoeken. |
| F16 | Ladekast: 13 vellen A5, veel rest. | Geen fout: met alleen A5 zijn 13 vellen het minimum (de platen 160 × 125 laten te weinig rest; mijn proef met een guillotine-indeling zonder tussenruimte). De rest zit vooral in F15. Besluit N29: A5 blijft standaard. |
| F17 | Ladekast: de romp wordt met alle legplanken als één skelet gebouwd; daarna 15 losse stukken binnenpapier (P5–P19). | BV1/BV2 van plan 0.6 kennen geen "inzet". De legplanken P horen bij het skelet van de romp (`onderdelen.ts` r. 125: romp = groep "kast"). |
| F18 | Bakkentoren: "Bakken verlijmen" vóór "Helft binnen bekleden". Een helft met bakken erin is niet meer goed te bekleden. | Plan 0.6, 6.9 en de samenvoeging `bakkenVerlijmen` (`onderdelen.ts` r. 141: `voor: { helftA: 6 }`). Fout in mijn plan 0.6. |

## 2. Schotten in een bestaande bak (aanvulling H12, nieuw H12.9)

### 2.1 Regels

| # | Regel |
| --- | --- |
| SC1 | **Eén onderdeel per segment** (N23). Elk segment met ten minste één schot geeft een onderdeel `schotten.<segment>` (soort "schotten"). Het onderdeel weet zijn **gastheer**: het onderdeel waarin het segment ligt (bak, romp, dekselbak, lade × n, bak × n van de bakkentoren). |
| SC2 | **Gastheer uit de geometrie.** De gastheer is het onderdeel waarvan de binnenruimte het segment bevat. Geen vaste naam per template. Test: elk schot ligt binnen de omhulling van zijn gastheer. |
| SC3 | **Volgorde** (N24, BV2 fase 6b): skelet gastheer → buiten → binnen → **schotten bekleden** → **schotten plaatsen** → daarna pas samenvoegen (op de kast, in de romp, in de toren). Bij herhaling (lades, bakken): schotten × n, direct na "binnen bekleden (× n)". |
| SC4 | **Schotten bekleden**: tekening van één schot per soort (SL, SK), los, plat op de tafel, met "× n". Geen samengesteld kruis. Bij methode "kruis": tweede tekening met de inkeping. |
| SC5 | **Schotten plaatsen**: tekening van de gastheer **alleen**, open, binnen bekleed (AZ2), de schotten in de accentkleur met een pijl van boven. Het vakdiagram van **dit** segment staat ernaast. Kop: "Schotten in de <gastheer> plaatsen", bijv. "Schotten in de dekselbak plaatsen". |
| SC6 | **Vouwreeks schotpapier** (aanvulling H23.3): a. papier plat, schot op de middellijn · b. papier over de bovenrand naar de andere zijde · c. flappen van 8 aan de uiteinden omvouwen · d. (methode kruis) inkeping door papier en karton snijden. |
| SC7 | **Geen "schotten"-tekst zonder schotten** (zie 9). |
| SC8 | **Lade met schotten**: zelfde regels. Gastheer = de lade (× n). De stap komt vóór "Lade passen". |

### 2.2 Tests

- SC-a: clamshell met lade met 2 vakken in de romp en 2 vakken in de dekselbak: 2 onderdelen `schotten.<romp>` en `schotten.<dekselbak>`, elk met zijn eigen vakdiagram; beide stappen "plaatsen" komen vóór "Romp op K1" en "Dekselbak op K3".
- SC-b: ladekast O5 met 3 lades, elk 2 × 2 vakken (huidige export): stap "Schotten in de lade plaatsen (× 3)" bestaat, vóór "Lade passen". Geen blok zonder onderdeel (OD1).
- SC-c: bakkentoren met vakken in laag 2: stap "Schotten in bak 2 plaatsen", vóór "Bakken verlijmen".
- SC-d: OD1 is een **harde fout** in de export: een blok zonder onderdeel geeft een melding in de app en een rode test.

## 3. Binnen en buiten per exemplaar (aanvulling H15, nieuw H15.7)

| # | Regel |
| --- | --- |
| BZ1 | **Exemplaar als referentie** (N25). `Blokzijde` krijgt het veld `exemplaar?: string` (bijv. "lade3", "laag2"). `blokzijden()` rekent het midden per exemplaar: de omhulling van de blokken van dat exemplaar. Zonder `exemplaar`: één exemplaar (zoals nu). |
| BZ2 | **Vlakken met herhaling vullen het veld.** `ladeVlakken`, de bakken van de bakkentoren, de kappen van D7, de deuren van D2, de schalen van D4: elke blokzijde krijgt haar exemplaar. Gebruik de exemplaren van de onderdelen (`Onderdeel.exemplaren`) als één bron. |
| BZ3 | **Bodem en plaat expliciet.** Een bodem, dak of plaat in een bak krijgt een expliciete zijde met `alleen`, zoals `ladeVlakken` nu al doet: bij een bak binnen = "boven", buiten = "onder"; bij een deksel dat omgekeerd ligt omgekeerd. Ook in `bakBuiten`/`bakBinnen` voor elke template. |
| BZ4 | **Randen per exemplaar.** De omslag op de randen (r. 330–335) rekent ook met de omhulling van het exemplaar. |
| BZ5 | **Test geen overlap**: voor elke template en preset: geen blokzijde in twee vlakken met een verschillende zijde (binnen en buiten), behalve de bewuste lagen (CH6: binnenpapier óver binnenlinnen). |
| BZ6 | **Test richting**: voor elke blokzijde "binnen" wijst de normaal van de gekozen zijde naar het midden van haar exemplaar; voor "buiten" ervan weg. Voor alle templates, ook bakkentoren D1/D5 met n = 2 … 12 en D6. |

**Testgevallen:**

- BZ-a: bakkentoren D1, 5 lagen: de bodem A van laag 5 heeft binnen = "boven", buiten = "onder". Binnenpapier op `bak.binnen` verandert geen zijde van `bak.buiten`.
- BZ-b: D6: LZ1a binnen = +x (naar het midden van lade 1), LZ1b binnen = −x.
- BZ-c: de huidige tests van O5 en O3 (lades boven elkaar) blijven groen.

## 4. Penseel en zichtbare zijden (aanvulling H16.6)

| # | Regel |
| --- | --- |
| PZ1 | **Eén bron voor zijden.** `vlakVan()` (App), de kleuren in 3D, de handleiding en de vouwreeks gebruiken dezelfde functie: `vlakIndexen()` (`kern/zicht.ts`). Die kent doos en prisma. `blokzijden()` wordt een hulpfunctie van `vlakIndexen()`. |
| PZ2 | **Prisma per zijvlak.** Een prisma krijgt in 3D een kleur per zijvlak (materiaalgroep per vlak), niet één kleur dubbelzijdig. De klik geeft het index van het zijvlak terug (`trefZijde`). |
| PZ3 | **Dekkingstest zichtbare zijden** (N26). Voor elke template en preset, in de stand dicht en open (`standVan`, t = 0 en t = 1): elk zijvlak van een kartonblok dat voor ≥ 5 % zichtbaar is uit een van de 6 kijkhoeken (`zichtbaarheid`), hoort bij een vlak. Uitzondering: een lijst bewust verborgen zijden per template (bijv. de onderkant van een romp op K1), met een reden in de code. De test noemt blok, zijde en stand. |
| PZ4 | **Rooktest penseel** (Playwright): voor bakkentoren D1, D5 en D6: klik met Binnenpapier op de binnenkant van de bovenste bak en van een lade: alleen zijden van het binnenvlak veranderen van kleur (pixelvergelijking van 4 vaste punten buiten). |

## 5. Gebruiksvriendelijke bouwvolgorde (nieuw H20.9, regel GV)

Echte mensen bouwen deze dozen. Efficiëntie en handigheid gaan voor. BV1–BV7 blijven gelden; GV voegt deze regels toe.

| # | Regel |
| --- | --- |
| GV1 | **Groot vóór klein.** Bekleed een romp, bak of helft binnen in zo weinig mogelijk stukken, **vóór** er een inzet in komt. Een inzet = legplank, schot, kraag, tussenbodem. |
| GV2 | **Inzetten los** (N27). Een inzet wordt los bekleed (alle zichtbare zijden en de voorkant) en daarna in de al beklede gastheer gezet. De inzet is een eigen onderdeel. |
| GV3 | **Mal bij plaatsen.** Een stap die een inzet op hoogte zet, geeft een mal: een strook grijsbord (of een lade) met de vakhoogte. Tekst: "Zet een mal van <h> mm op de bodem; zet de legplank erop." De mal staat in de stuklijst bij "Hulpmiddelen" en op het grijsbord (rest). |
| GV4 | **Binnenwerk vóór samenvoegen.** Alles in een bak (schotten, kraag, binnenpapier) komt vóór de bak aan de kast, de toren of de romp vastzit. Uitzondering: wat pas na het passen bekend is (A10, "meet na"). |
| GV5 | **Gelijke delen in één reeks.** Gelijke onderdelen (n lades, n bakken, 2 deuren) doen elke stap samen (× n). Volgorde: alle skeletten → alle buiten → alle binnen. Zo droogt lijm bij de eerste terwijl je de volgende maakt. |
| GV6 | **Droogtijd.** Elke stap heeft een droogtijd (kort: 10 min onder gewicht; lang: 24 uur). Na een lange droogtijd volgt, als het kan, een stap aan een ander onderdeel. De handleiding toont "Laat drogen; ga intussen verder met <onderdeel>". |
| GV7 | **Minder stukken papier.** Per vlak: het minste aantal stukken dat H2 toestaat. Test: aantal stukken papier per template; de waarde mag niet stijgen ten opzichte van 0.6.0, en daalt voor ladekast en D2 (zie 6). |
| GV8 | **Minder omdraaien.** Opeenvolgende stappen aan hetzelfde onderdeel staan bij elkaar. Een onderdeel wordt niet opnieuw opgepakt na een samenvoeging, behalve voor een stap uit GV4 (meet na). |
| GV9 | **Volgordetest** (naast BV6): GV1 (geen binnen bekleden ná het plaatsen van een inzet in die gastheer), GV2, GV4 en GV5. De test noemt elke fout. |

**Bron:** in cartonnage worden vakken en schotten los bekleed en pas daarna in de beklede doos gelijmd; een binnenbekleding na het plaatsen van schotten geeft veel kleine stukken en slechte hoeken. Dit volgt uit H4 (kraag los bekleed, daarna in de bak) en H11.2 (schotpapier).

## 6. Correcties per template

### 6.1 Ladekast (O5) – romp en legplanken

Nieuwe onderdelen en volgorde (N27):

1. **Romp** (skelet): zijwanden Z, achterwand R, bodem P1 en top P(n+1). Geen legplanken. Een open doos aan de voorkant.
2. Romp buiten bekleden (kruis of strook, zoals nu).
3. **Romp binnen bekleden** in één stuk: binnen-kruis zonder voorarm (bodem, 2 zijden, achter, top), of een strook rondom + achterwand (Claude Code kiest volgens H2 en noemt de keuze in H10).
4. **Legplanken** (onderdeel × (n − 1)): elk vel om de plank, beide zijden en de voorkant; de zijkanten en de achterkant blijven vrij (verborgen). Vouwreeks: plaat met omslag over de voorrand.
5. **Legplanken plaatsen** met een mal (GV3): van onder naar boven. Mal = ladevakhoogte (Hk + speling).
6. Lades (× n): skelet → buiten → lusje → binnen → schotten (SC8) → passen.

Testgevallen (O5 standaard, 3 lades):

- Aantal stukken binnenpapier van de romp: 1 (was 15). Plus 2 vellen voor de legplanken.
- Stap "Legplanken plaatsen (× 2)" na "Romp binnen bekleden"; geen binnenbekleding van de romp na die stap (GV9).
- De stuklijst houdt P (4×); de handleiding noemt P1 en P4 bij de romp, P2 en P3 bij de legplanken.
- 3D: de legplanken hebben hun eigen vlak `legplank` (binnenpapier standaard).

### 6.2 Ladekast met diagonale deuren (D2)

- **`romp.buiten` terug** (F8): de zichtbare delen bij open deuren: zijwanden Z, voorkanten, top en bodem buiten de middendriehoeken. Claude Code bepaalt welke zijden verborgen zijn met PZ3, niet met een aanname.
- Romp en legplanken zoals 6.1 (25 stukken binnenpapier → 1 + legplanken).
- Test: PZ3 groen voor D2 in de stand open; een klik met het penseel op een zijwand Z (open) kleurt `romp.buiten`.

### 6.3 Kabinet (O4)

- **K4 plat op het linnen** (F9). Eerst een test: in `platteKast` liggen K0–K4 in één vlak (y gelijk binnen 0,01), in de volgorde K0, K1, K2, K3, K4 langs één as, zonder overlap; spleten g, en t tussen K3 en K4 (vaste hoek). Daarna de oorzaak herstellen.
- **Linnen stroken** (F10, N34): de buitenscharnieren onder het papier krijgen een eigen vlak `kast.scharnieren` met de rol Linnen. Ze staan op de pagina "Linnen", niet bij Sierpapier 2.
- **Schotten** (SC): in de romp, direct na "Romp binnen bekleden", vóór "Romp op K1".

### 6.4 Clamshell met lade (O3) en clamshell (O3a)

- Schotten per segment (SC1–SC5): romp en dekselbak elk apart, vóór de samenvoeging met de kast.
- Lade met schotten: SC8.

### 6.5 Bakkentoren – diagonaal open en – vierkant open

- **Binnen en buiten** per bak (BZ1–BZ3, F5).
- **Dak en bodem binnen** (F6c): `helftA.binnen` en `helftB.binnen` bevatten ook DA1/DA2 en DB1/DB2 (binnenzijde). Polygoon met spiegel − 2.
- **Prisma per zijvlak** (PZ2).
- **Volgorde** (N28, GV1, GV4): helften skelet → scharnier (linnen) → helften buiten → sluiting (BV4) → **helften binnen** → bakken (× n): skelet → buiten → binnen → schotten → **bakken verlijmen** → deksel (D5).
- **Schakelaar "Bekleed alle bakken"** (N35) in het paneel Bakkentoren, standaard aan. Uit: per bak eigen vlakken `bak<i>.buiten` en `bak<i>.binnen`, met de toewijzing van "alle bakken" als start. Het penseel kleurt dan alleen de bak waarop de gebruiker klikt. Zelfde gedrag als "Alle lades / Per lade" (H12.8). De handleiding: aan = één reeks "Bak … (× n)"; uit = bakken met een eigen papier krijgen een eigen reeks, gelijke bakken blijven samen (GV5). Een bestand van 0.6 opent met de schakelaar aan.
- Test: schakelaar uit, Sierpapier 2 op `bak3.binnen`: alleen bak 3 verandert; stuklijst en papier tonen bak 3 apart; PDF heeft een reeks voor bak 3 en een reeks "(× 4)" voor de andere bakken (D1, 5 lagen).

### 6.6 Kubus – diagonale klep (D3) en Vleugelkubus (D4)

- **Vakken** (F11): D3 krijgt segment "bak" (binnen de kraag: netto = bak binnen − 2 × (kraag t + p)); schothoogte ≤ de laagste kraagrand − 1. D4 krijgt segment "middenbak". De schalen krijgen geen vakken (open punt V4).
- Paneel "Vakken" verschijnt voor beide; standaard 1 vak (geen schotten).
- D3: de schotten komen na "Kraag plaatsen"; de kraag komt na de binnenbekleding van de bak (GV1).
- Test: D3 met 2 × 2 vakken: stuklijst met SL en SK; stap "Schotten in de bak plaatsen"; KB: de klep botst niet met de schotten (KB1–KB4).

### 6.7 Molenwiek (D6)

- **Binnen en buiten per lade** (BZ1, F7a).
- **`koker.binnen`** (F7b): bovenkant van A, onderkant van T, binnenkant HW1–HW4 en beide zijden van het kruisschot KS. Standaard Binnenpapier. Bouwvolgorde (GV1): koker skelet zonder KS → koker binnen → **kruisschot los bekleden** (beide zijden, met de halve inkepingen) → kruisschot plaatsen → koker dichtmaken met T → koker buiten. Claude Code controleert of de koker zonder T stevig genoeg is; anders T eerst en KS van voren in de vakken (meld de keuze in H10).
- PZ3 groen voor D6 met alle lades open.

### 6.8 Middenklep met kopkappen (D7) – schakelaar "Hele bovenkant als klep" (N32)

- Schakelaar in het paneel (naast "Uitsparing"), standaard uit. Bestanden van 0.6 houden "uit".
- **Aan:**
  - Geen vaste bovenplaten BP. De klep MK = Lo × Wo (op de wanden, zoals de vaste platen nu).
  - Scharnier achter langs de hele lengte: linnen (Lo − 4) × (2 × 15 + j), op de achterwand B1.
  - Openen: de kappen gaan eraf (schuif "kappen" tot ekb + 5, de kap is los). Daarna de klep 0–110°. `standVan`: eerst de kappen eraf, dan de klep.
  - De invoer e en ov vervallen (geen Lm). De kappen hebben e niet nodig (N15: ek = Lo/2 + 0,5). De velden e en ov zijn grijs.
  - KB: klep botst zolang een kap op de doos zit; vrij als beide kappen eraf zijn.
  - Uitsparing in de kappen: blijft optioneel (de twee halve cirkels vormen één greep in het midden; hier om de kappen eraf te trekken).
- Testgeval (t = 2, p = 0,2; doos binnen 220 × 110 × 50): Lo 224, Wo 114; MK 224 × 114; scharnier 220 × 31; geen BP in de stuklijst; KB vrij pas bij kappen eraf.
- Voorblad open en templatekaart: kappen eraf (naast de doos), klep open.

### 6.9 Veelhoekbak – kraag (N33, aanvulling H18.6)

Principe: de kraag is n losse kraagdelen D. Het papier houdt ze samen. Het papier moet dus uit één stuk zijn en ook de bekleding van de kraag zijn (H4: binnen helemaal, over de bovenrand, 20 omlaag aan de buitenkant; niet tot onder, want dat deel is niet te zien).

| # | Regel |
| --- | --- |
| VK1 | **Nieuw vlaktype `veelhoek-kraag`.** Eén strook, lengte = n × ak (binnenzijde van een kraagdeel) + overlap 15; hoogte = kraaghoogte + t + 20 (A5, H4). |
| VK2 | **Vouwlijnen in de uitslag**: een vouwlijn per hoek (n − 1) over de binnenhoogte; de vouwlijn van de bovenrand (R2: alleen de eerste vouw). |
| VK3 | **Insnijding per hoek in de omslag**: van de buitenrand van het papier tot de vouwlijn van de bovenrand. Buiten is de omtrek groter dan binnen; zonder insnijding scheurt of plooit het papier. Claude Code rekent de spleet die buiten per hoek open gaat (verwacht 2t · tan(180°/n), 1,66 bij n = 8, t = 2) en zet het getal in de stap. Zie open punt V5 (variant B lost de spleet op). |
| VK4 | **Bouwvolgorde** (vervangt "Kraag bouwen"): a. papier plat, lijmkant boven · b. kraagdelen op het papier, binnenkant op het papier, tegen elkaar, met de eerste vouwlijn op de rand · c. rollen tot een n-hoek, overlap 15 vastlijmen · d. omslag over de bovenrand naar buiten, per hoek ingesneden · e. kraag in de bak (de omslag zit boven de bakrand). |
| VK5 | **Eén stap** "Kraag maken en bekleden" met deze vouwreeks (VR1: ≥ 3 inzetten), daarna "Kraag in de bak". Geen aparte stap "Kraag bouwen" zonder papier. |
| VK6 | **3D**: het vlak bekleedt de binnenzijde, de bovenrand en de buitenzijde tot 20 onder de bovenrand (niet de hele buitenzijde). Als de 3D-blokken de buitenzijde alleen als geheel kunnen kleuren: de hele buitenzijde in de kleur, met een opmerking in H10. |
| VK7 | **Label**: "Kraag: Binnenpapier (strook rondom)", niet "stuk per stuk". |

Testgeval (n = 8, W 100, kraag 8 × 39 × 112,5, t = 2): strook ≈ 8 × ak + 15 lang, 112,5 + 2 + 20 = 134,5 hoog (de huidige 134,6 controleren); 7 vouwlijnen + 1 bovenrandlijn; 8 insnijdingen; vouwreeks 5 fases. Controleer ak en de lengte tegen H18.6 (VH7). Volgt een maat niet uit de regels: stop en meld in H10.

## 7. Grijsbord: indeling over vellen (aanvulling H24, vervangt GB3)

### 7.1 Fouten eerst

| # | Regel |
| --- | --- |
| GB6 | **Geen deel kwijt** (F14). De indeling controleert `gelukt`. Lukt de laatste indeling niet: één vel meer van het kleinste passende formaat en opnieuw. Test: voor elke template en preset staat elk deel uit de stuklijst op precies één vel (som van de aantallen gelijk). De kolom "Vel" heeft nooit "–". |
| GB7 | **Gedeelde snede** (F15, N30). Tussen twee rechthoekige delen is de tussenruimte 0: de rand is één snee. Tussenruimte 2 alleen naast een polygoon (H19.1). `sluitAan()` vervalt; de plaatsing zelf legt rechthoeken tegen elkaar. |
| GB8 | **Velrand.** Instelling "Velrand bijsnijden" (standaard 0, keuze 0 / 2 / 5): een rand die eerst recht gesneden wordt. Het snijoverzicht noemt hem. |

### 7.2 Betere indeling

| # | Regel |
| --- | --- |
| GB9 | **Doelen** (N29): 1. elk deel op een vel · 2. zo weinig mogelijk vellen van het gekozen formaat · 3. zo veel mogelijk gedeelde sneden · 4. kleine vellen eerst in de lijst (GB3, doel 2). |
| GB10 | **A4 alleen als nodig.** Eerst de delen die niet op A5 passen: zo weinig mogelijk A4. Vul de rest van die A4-vellen met andere delen. Daarna A5 voor wat over is. Een A4 alleen voor delen die op A5 passen, komt er niet. |
| GB11 | **Methode**: guillotine (rechte doorlopende sneden, H5). Probeer meer volgordes (oppervlak, lange zijde, korte zijde, hoogte) en meer keuzeregels (beste korte zijde, beste oppervlak, beste lange zijde), beide richtingen met looprichting (A11). Kies de beste volgens GB9. Groepeer gelijke delen (zelfde maat) in een blok met gedeelde sneden vóór het plaatsen. Rekentijd < 300 ms per template (meet in de test). |
| GB12 | **Rest tonen.** Elk vel noemt het grootste restdeel (b × h) als "Rest (bruikbaar)". |
| GB13 | **Paneel Grijsbord**: keuze "Formaat" = A5 (A4 als nodig) (standaard) / A4 / een eigen formaat uit GB2. Met A4 gekozen: alle delen op A4. |

### 7.3 Testwaarden (t = 2, tussenruimte 0)

- Ladekast standaard (O5, 3 lades, 2 × 2 vakken per lade zoals de export): 13 × A5, geen A4. Met A4 gekozen: ten hoogste 6 × A4.
- Clamshell met lade (export van 27 nov): alle 21 delen op een vel. Op A4 komen K1, K3, K2, G, RA en RV (passen niet op A5): 4 × A4 (K1 + RV, K3, K2 + G, RA + andere delen). De andere delen vullen de rest van die vellen, daarna A5. Met A4 gekozen: ten hoogste 7 × A4.
- Ladekast vel met LV: LV1, LV2, LV3 naast elkaar met 2 gedeelde sneden (x = 40 en x = 80), geen rest van 4 ertussen.
- Kraagdoos (snapshot `h24-grijsbord`): aantal vellen ≤ 4 × A5; verandert de snapshot, noem het in CHANGELOG.md.

Mijn waarden komen uit een proef met een standaard guillotine-indeling (rectpack, 4 keuzeregels) zonder tussenruimte, en voor de 4 × A4 uit een indeling met de hand. Claude Code mag beter scoren. Scoort het slechter: stop en meld het verschil.

## 8. Vrij boetseren naar handleiding (aanvulling H8, nieuw H8.5)

### 8.1 Probleem

Na vrij boetseren blijven de wijzigingen in het log staan tot de gebruiker "Parameters aanpassen" kiest. De export gebruikt alleen parameters en uitzonderingen. Het log telt niet mee. Zo komt de handleiding niet overeen met wat de gebruiker in 3D ziet (F13).

### 8.2 Regels

| # | Regel |
| --- | --- |
| VB1 | **Eén effectief ontwerp** (N31): `effectiefResultaat(o)` = template(parameters) → uitzonderingen en vrije onderdelen (`pasOnderdelenToe`) → open log (`blokkenMetLog`). 3D, stuklijst, handleiding, papier, grijsbord, vakdiagram en voorblad gebruiken alleen deze functie. |
| VB2 | **Export met open log**: een dialoog vóór de export: "Er zijn wijzigingen uit vrij boetseren die nog niet zijn doorgevoerd." Knoppen: **Doorvoeren en exporteren** (standaard; `pasToe` met de standaardkeuzes) · **Exporteren zoals in 3D** (het log wordt per blok een uitzondering) · **Annuleren**. Nooit stil negeren. |
| VB3 | **Maten uit de blokken.** Een kartondeel met een uitzondering of uit het log krijgt zijn maat uit zijn blok: de twee grootste maten = lengte × breedte, de kleinste = dikte (B3). Dit herstelt de rare maat van RV (69 × 2 × 18 → 69 × 18, dikte 2). Test: voor elk blok is `dikte` = kleinste blokmaat. |
| VB4 | **Papier volgt.** Een vlak met ten minste één gewijzigd blok krijgt zijn maat (Lo, Wo, Ho) uit de omhulling van zijn blokken per exemplaar (BZ1). Past de uitslag dan niet bij de regels van het vlaktype (bijv. wanden met een verschillende hoogte): een melding "Papier van <vlak> past niet meer: controleer de uitslag" en een uitslag stuk per stuk (BK3) per gewijzigd blok. |
| VB5 | **Schotten en vakken volgen.** Het vakdiagram rekent met de effectieve schotmaten en de effectieve binnenmaat. |
| VB6 | **Bestandstest**: `Clamshell met lade_vrij.boxbuilder` (in `tests/fixtures/0.6/`): met "Doorvoeren": de romp is 11 lager (RA 69 × 35, RZ 32 × 35, RV volgens de vertaling), SK 9,5 lager, en het voorblad 3D toont dezelfde hoogte als de 3D-weergave (OS1). Met "Zoals in 3D": dezelfde maten als uitzonderingen. In beide gevallen: papier van de romp past bij de nieuwe hoogte. |

**Let op:** de waarden in VB6 volgen uit het log (−11 op de bovenrand van wanden van 46). Rekent de vertaling (H8.3) een andere hoogte uit (bijv. door de tussenbodem of Hb vastgezet): stop en meld het verschil in H10.

## 9. Teksten van de stappen (aanvulling H20.1)

| # | Regel |
| --- | --- |
| TX1 | De tekst van een stap volgt uit **stapsoort × vlaktype × onderdeel × eigenschappen** (heeft schotten, heeft lusje, heeft scharnieren, omgedraaid). Geen vaste zin per stapsoort. |
| TX2 | Een zin over schotten, lussen, lusjes of scharnieren staat er alleen als het onderdeel ze heeft. |
| TX3 | De werkwoorden passen bij het vlak: "binnenlinnen" → "Lijm het linnen over de spleet …", niet "Bekleed de buitenkant". Kraag → "kraag", niet "schot". |
| TX4 | Test: voor elke template en preset bevat geen staptekst het woord "schot" als het onderdeel geen schotten heeft; "binnen bekleden" bevat niet "buitenkant"; een kraagstap bevat niet "schot". Uitbreidbaar met een lijst verboden combinaties. |

## 10. Werkplan (versie 0.6.1)

Elke stap begint met de tests (rood). Doe de stappen in deze volgorde.

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| W0 | **Regeldocument**: H12.9 (SC), H15.7 (BZ), H16.6 (PZ), H20.9 (GV), H24 (GB6–GB13), H8.5 (VB), H18.5 (D7 hele klep), H18.6 (VK), H20.1 (TX); besluiten N23–N35 in H10; de fout van plan 0.6 (6.9) in H10 als correctie. | Regels staan in `docs/`. |
| W1 | **Grijsbord fouten** (GB6, GB7). Eerst, omdat delen nu wegvallen. | GB6 groen voor alle templates; LV-testwaarde 7.3. |
| W2 | **Binnen en buiten per exemplaar** (BZ1–BZ6). | BZ-a, BZ-b, BZ-c; BZ5 en BZ6 voor alle templates. |
| W3 | **Penseel en zichtbare zijden** (PZ1–PZ4). | PZ3 groen voor alle templates (met de lijst verborgen zijden); PZ4 Playwright. |
| W4 | **Schotten per segment** (SC1–SC8), OD1 als harde fout. | SC-a … SC-d. |
| W5 | **Bouwvolgorde GV** (GV1–GV9) en teksten (TX1–TX4). | GV9 en TX4 groen; BV6 en HL9 blijven groen. |
| W6 | **Templates**: ladekast (6.1), D2 (6.2), kabinet (6.3), clamshells (6.4), bakkentoren (6.5), D3/D4 (6.6), D6 (6.7), D7 (6.8), veelhoekbak (6.9). | Elk punt van hoofdstuk 6 heeft een test; testgevallen letterlijk. |
| W7 | **Grijsbord beter** (GB8–GB13). | Testwaarden 7.3; rekentijd < 300 ms. |
| W8 | **Vrij boetseren** (VB1–VB6). | VB6 met het bestand uit `exports_0.6`. |
| W9 | **Export** van elke template naar `docs/0.6.1/pdf/` (ook de 11 bestanden uit `exports_0.6` opnieuw, met dezelfde instellingen), elke pagina als PNG. | Controlelijst 11 per PDF in `docs/0.6.1/controle.md`. |
| W10 | **Release 0.6.1** + atelierproef ladekast (nieuwe volgorde met legplanken) met alleen de PDF. | Elke afwijking is een issue. Release v0.6.1. |

**Risico's:**

- **PZ3 (zichtbare zijden)** kan veel bewuste uitzonderingen vinden. Begin met de templates uit de feedback (bakkentoren, D2, D6); zet elke uitzondering met reden in de lijst.
- **GV in alle templates** verandert veel snapshots. Noem elke veranderde snapshot in CHANGELOG.md, met de reden (GV-regel).
- **Grijsbord (GB11)**: een zoektocht over volgordes en formaten kan traag worden bij veel delen (D2: 60+ delen). Zet een tijdslimiet en neem de beste tot dan.
- **D6 zonder T** (6.7): de volgorde hangt af van de stevigheid; Claude Code kiest en meldt.

## 11. Controlelijst per PDF (W9)

Vink per template af in `docs/0.6.1/controle.md`. Plan 0.6, hoofdstuk 12 blijft gelden; deze punten komen erbij:

- [ ] Elk deel uit de stuklijst staat op een vel grijsbord; geen "–" in de kolom Vel.
- [ ] A5 standaard; A4 alleen voor delen die niet op A5 passen (of A4 gekozen).
- [ ] Geen ruimte tussen twee rechthoekige delen die één snee kunnen delen.
- [ ] Schotten: eigen stap per gastheer, vóór het samenvoegen; tekening van de gastheer met de schotten; eigen vakdiagram.
- [ ] Inzetten (legplank, schot, kraag) los bekleed, daarna geplaatst; geen binnenbekleding na een inzet.
- [ ] Geen zin over schotten, lusjes of scharnieren zonder die delen.
- [ ] Linnen stroken op de pagina "Linnen".
- [ ] Kast plat: alle platen in één rij, K4 achter K3 (kabinet).
- [ ] Bakkentoren: helft binnen vóór bakken; bodem van elke bak binnen in binnenpapier.
- [ ] Veelhoekbak: kraagpapier in één stuk met vouwlijnen en insnijdingen.
- [ ] Vrij boetseren: maten in stuklijst en tekeningen = maten in 3D.

## 12. Opdracht voor Claude Code

```
Lees docs/Boxbuilder – plan 0.6.1 schotten, binnen en buiten, bouwvolgorde en grijsbord.md
helemaal, en ook het regeldocument, plan 0.6 en CHANGELOG.md (0.6.0).
Bekijk de PDF's in de map boven de repo (boxbuilder.dev/exports_0.6/) en het bestand
"Clamshell met lade_vrij.boxbuilder". Kopieer dat bestand naar tests/fixtures/0.6/.
Voer W0 t/m W10 uit, in die volgorde. Begin elke stap met de tests (rood).
Regels:
- Bevestig elke oorzaak uit hoofdstuk 1 eerst met een rode test. Klopt een oorzaak niet:
  noem de echte oorzaak in H10 en ga door.
- Schotten: één onderdeel per segment, met zijn gastheer uit de geometrie (SC1, SC2);
  plaatsen vóór het samenvoegen (SC3, N24).
- Binnen en buiten per exemplaar (BZ1). Eén bron voor zijden: vlakIndexen (PZ1).
- Elke zichtbare kartonzijde heeft een vlak (PZ3); uitzonderingen met reden in de code.
- Bouwvolgorde volgens GV1–GV9 naast BV1–BV7. Inzetten los bekleden, daarna plaatsen.
- Grijsbord: geen deel kwijt (GB6), gedeelde snede tussen rechthoeken (GB7),
  A5 standaard, A4 alleen als nodig of gekozen (GB9–GB11).
- Vrij boetseren: één effectief ontwerp (VB1); nooit een open log stil negeren (VB2).
- OD1 (blok zonder onderdeel) is een harde fout in test en export.
- Alle bestaande tests blijven groen, behalve waar dit plan ze bewust verandert.
  Noem elke veranderde snapshot en testwaarde in CHANGELOG.md, met de regel.
- Elke regel krijgt een verwijzing, bijv. // H12.9, SC3: schotten vóór samenvoegen
Gebruik de testwaarden uit 2.2, 3, 6.1, 6.8, 6.9, 7.3 en 8.2 letterlijk. Volgt een testwaarde
niet uit de formules, of spreekt een PDF of bestand dit plan tegen: stop, en meld het
verschil in H10. Geen stille correctie.
Commit na elke groene stap. Push na W4, W8 en W10. Werk CHANGELOG.md bij.
Maak schermafdrukken in docs/0.6.1/: na W2 (bakkentoren 5 lagen, bak 5 binnen in
binnenpapier), W3 (D6 met penseel binnen, lades open), W4 (clamshell met lade: twee
stappen schotten), W6 (ladekast stap legplanken plaatsen; kabinet kast plat; D7 hele
klep open; veelhoekbak kraag vouwreeks; bakkentoren "Bekleed alle bakken" uit), W7 (ladekast grijsbord), W8 (vrij-bestand:
voorblad en stap 2).
Exporteer na W9 de PDF van elke template naar docs/0.6.1/pdf/.
```

## 13. Open punten

| # | Punt | Voorstel |
| --- | --- | --- |
| V1 | Bakkentoren: papier per bak? | Besloten (N35): schakelaar "Bekleed alle bakken". |
| V2 | Grijsbord: standaardformaat? | Besloten (N29): A5, A4 als nodig of gekozen. |
| V3 | D7 hele klep: plaats van het scharnier? | Besloten (N32): achter langs de lengte. |
| V4 | D4: ook vakken in de schalen? | Nee in 0.6.1; alleen de middenbak. |
| V5 | Veelhoekbak, kraag in één stuk papier: welke variant? **A** (6.9 nu): papier binnen is het scharnier; buiten 20 omslag met een insnijding per hoek; per hoek gaat buiten een spleet van 2t · tan(180°/n) open (1,66 bij n = 8, t = 2), in de zichtbare uitsteek. **B**: papier buiten is het scharnier (zoals de strook rondom van de bak, spleet g tussen de kraagdelen); het papier gaat over de bovenrand en loopt binnen tot de bodem van de kraag. Binnen is de omtrek kleiner: per hoek een V-inkeping op de bovenrand en daaronder een strook van g breed eruit, zodat de binnenpanelen in elke binnenhoek stomp tegen elkaar komen. Geen open spleet; buiten loopt het papier wel tot onder (onzichtbaar, iets meer papier). De kraag wordt 2p dikker buiten: Wk controleren met H4. **C**: kraagdelen in verstek, eerst als karton gelijmd; daarna papier zoals A. Lost de spleet niet op. | **B** (zie antwoord 27 nov); wacht op keuze. Bij B: VK1 hoogte = kraaghoogte (buiten) + t + kraaghoogte (binnen) − 2; VK3 wordt V-inkeping + strook g; VK4 b wordt "kraagdelen op het papier, buitenkant op het papier, spleet g". |
| V6 | Ladekast: romp binnen als binnen-kruis zonder voorarm of als strook + achterwand? | Claude Code kiest volgens H2 en meldt. |
