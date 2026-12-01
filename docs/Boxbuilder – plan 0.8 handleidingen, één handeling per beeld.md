# Boxbuilder – plan 0.8: handleidingen, één handeling per beeld

30 nov 2026. Basis: Bound 0.7.1, de analyse 0.7.1 (`docs/Boxbuilder – analyse 0.7.1 waarom de handleidingen niet werken.md`), de code in `src/boxbuilder/` en de PDF's `boxbuilder.dev/analyse 01 Scharnierdoos Li150.pdf` en `analyse 02 Bakkentoren 3 lagen bak1 sier2.pdf`. Alle maten in mm. "H" = hoofdstuk van het regeldocument. "R" = fout uit de analyse 0.7.1.

**Doel van 0.8:** elke tekening in de handleiding toont één handeling. De lezer ziet zonder twijfel: welk deel, welke handeling, welke plaats, welke kant boven, waar de lijm komt. Een tekening die meer dan één betekenis kan hebben, is een fout. Een test vindt die fout vóór de export.

**Uitgangspunt:** duidelijkheid gaat voor alles. Meer pagina's, meer beelden en een nieuwe opmaak zijn goed. Kortere PDF's zijn geen doel.

---

## 0. Begrippen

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

## 1. Controle van de analyse: fouten en oorzaken

Ik heb elke oorzaak uit de analyse in de code nagezocht en de twee PDF's pagina voor pagina bekeken. Alle 18 oorzaken kloppen. Ik vond vijf extra fouten (R19–R23) en twee aanvullingen.

| # | Fout | Oorzaak bevestigd | Plaats in de code (0.7.1) | Aanvulling |
| --- | --- | --- | --- | --- |
| R1 | Nieuw deel beweegt de verkeerde kant op | ja | `kern/handleiding.ts` `verschuivingVan()` r. 520–526: richting = midden(nieuw) − midden(rest) | De rest staat in `samenStand` open (r. 453). Bij de scharnierdoos st. 10 hangt K3 naar beneden en staat de bak boven op een schuine kast (PDF 01, p. 12). |
| R2 | Vaste delen bewegen niet mee | ja | `aanzichtVan()` r. 566: `nieuweDelen` = alleen de blokken van `s.delen.at(-1)` | – |
| R3 | Gastheer in de verkeerde stand | ja | `samenStand()` r. 452–456: één regel, `open = 1` bij elk scharnier | – |
| R4 | Lade half in een vak, plus 40 % | ja | `samenStand` `lades: 0,5` én `verschuivingVan` r. 520 + r. 527–528 (0,4 × maat) | – |
| R5 | Tekening van onder zonder melding | ja | `kern/zicht.ts` `kiesKijk()` r. 196–205: valt terug op alle 6 kijkhoeken | Ook stappen zonder vlak (samenvoegen, scharnieren) vallen terug op "onder" (`voorkeur = vanBoven`, daarna `KIJKEN`). |
| R6 | Hoofdtekening en vouwreeks uit een andere hoek | ja | `pdf/inzetten.ts` r. 66 | De scharnier-inzetten (r. 53) nemen de kijkhoek van de stap over, ook "onder". |
| R7 | Elke tekening op een eigen schaal | ja | `teken/tafereel.ts` `pasIn()` r. 124 en `teken/isometrie.ts` `pasIn()` r. 139 | Er zijn twee functies `pasIn` en twee tekenwegen (zie R21). |
| R8 | Eerder papier verdwijnt | ja | `teken/handleiding.ts` `tekenBlokken()` r. 663; voorblad r. 585 vast grijs | – |
| R9 | Linnen in twee kleuren | ja | `LINNEN_STROOK` r. 380 en `LINNEN` r. 24 vast `#3b4f7a` | – |
| R10 | "Nieuw" = kartonkleur | ja | `ACCENT` r. 378 | – |
| R11 | Strook dwars of afwezig | ja | `kern/bekleding/vouwreeks.ts` r. 609–625: opvulfases (h + 25, 0,3 h + 6), daarna de laatste 3 fases met vaste teksten | – |
| R12 | K2 weg onder de stroken | ja | stroken als massieve blokken; geen doorzicht, geen maatlijn | – |
| R13 | Fase-tekst past niet of herhaalt | ja | `vouwreeks()` r. 52–63 (vaste lijst), r. 585 `tekst[Math.min(k, len − 1)]` | De drie takken van de ternary op r. 585 zijn gelijk. De tekst hangt af van een index, niet van wat er gebeurt. |
| R14 | Papier zweeft of snijdt door de wanden | ja | `vouwreeks()` r. 564 (lift `h * 0.6 + 10`), `plaatsBasis()` r. 395 (`void binnen`), `platBij()` | Geen test controleert of papier door karton gaat. |
| R15 | Verkeerde tekenvolgorde | ja | `teken/isometrie.ts` `tekenvolgorde()` r. 90–121 | `tafereel.ts` r. 196–243 kiest de "drager" van papier met een marge van 0,8 mm. Papier dat niet op een zijvlak ligt, komt in de gewone sortering en zweeft. |
| R16 | Delen ontbreken | ja | `stapBlokken()` r. 469 (`doorsnede`), `eigenDraaiing` | – |
| R17 | Sluiting half getekend | ja | `kern/sluiting3d.ts`: pen, lipje en band als dozen; geen sneden, lus niet als vorm | – |
| R18 | Interne namen in de PDF | ja | `teken/handleiding.ts` `tekstVan()` r. 653; `pdf/handleiding.ts` r. 370 (`tk.t("onderdeel.bak2")` geeft de sleutel terug) | Twee plaatsen. |

**Extra fouten:**

| # | Fout | Voorbeeld | Oorzaak |
| --- | --- | --- | --- |
| R19 | **Beelden te klein, pagina leeg.** Een inzet is ten hoogste 57 × 44 mm; de titel van een inzet is 2,3 mm (6,5 pt). De hoofdtekening is 88 mm breed. Een groot deel van de pagina is wit. | PDF 01 p. 5, 6, 9, 11; PDF 02 p. 13–17 | `stapPaginaH20()` r. 758 en r. 793–801: vaste kaders. |
| R20 | **Karton snijden in oker, snijoverzicht in grijs.** Dezelfde delen hebben twee kleuren. | PDF 01 p. 2 en 3 | `stapPaginaH20()` r. 761: alle delen `nieuw`. |
| R21 | **Twee tekenwegen.** `isometrie.ts` (oud, H6) en `tafereel.ts` (H20) hebben elk een `pasIn`, een kleurregel en een volgorde. | – | Code van 0.1 is blijven staan naast 0.6. |
| R22 | **Uitslag op een andere schaal en zonder verband met de 3D-tekening.** Het detail "Uitslag P2" linksonder heeft geen namen van panelen. De lezer ziet niet welk paneel op welke wand komt. | PDF 01 p. 5, 6 | `uitslagDetail()` r. 413. |
| R23 | **Geen lijm en geen aanslag in de hoofdtekening.** | alle stappen | Geen geometrie voor lijmvlak en aanslag. |

**Conclusie:** de fouten hebben één kern. De tekening wordt afgeleid uit het 3D-model met algemene regels (middelpunten, zichtbaarheid, vaste tekstlijsten). Niemand beschrijft de handeling zelf. Een reparatie per fout lost dit niet op. Dit plan vervangt de afleiding door een **handelingsmodel**: elke stap is een reeks handelingen in data; het beeld en de zin komen allebei uit die data; tests controleren het beeld.

---

## 2. Besluiten

| # | Besluit | Status |
| --- | --- | --- |
| N36 | **Eén handeling per beeld.** Een stap heeft 1 tot n beelden. Elk beeld toont één handeling, met één zin. | voorstel |
| N37 | **Altijd van boven.** De camera kijkt altijd van boven op de tafel. Een tekening van onder bestaat niet meer. Moet de lezer aan de onderkant werken, dan is er een beeld "Draai om". | voorstel |
| N38 | **Kleur = materiaal.** Karton is grijs, papier en linnen hebben hun echte paletkleur, in elk beeld en in elke stap na het bekleden. De kleur zegt nooit "nieuw". | voorstel |
| N39 | **Contour = actie.** Het actiedeel krijgt een dikke contour in de actiekleur. Pijlen hebben dezelfde kleur. | voorstel |
| N40 | **Arcering = lijm.** Een lijmvlak heeft een vaste arcering. Dit geldt voor papier, linnen en karton. | voorstel |
| N41 | **Doorzicht, niet weglaten.** Een deel dat de handeling verbergt, wordt een geest. Geen enkel deel van het werkstuk verdwijnt. Dit vervangt de doorsnede (AZ2). | voorstel |
| N42 | **Handelingsmodel.** Elke samenvoeging, bekleding, scharnier en sluiting heeft een recept in data. De richting van een beweging komt uit het contactvlak en een vrije baan, niet uit middelpunten. | voorstel |
| N43 | **Eén schaal per onderdeel.** Alle beelden van één onderdeel hebben dezelfde schaal en dezelfde camera. Een klein detail krijgt een loep. | voorstel |
| N44 | **Nieuwe opmaak.** A4 liggend, kolom "Nodig" links, een raster van grote beelden rechts, ten minste 9 pt tekst. Een stap mag over meer pagina's lopen. | voorstel |
| N45 | **Beeldcontrole is een harde test.** De export stopt bij een fout van de beeldcontrole (hoofdstuk 12). | voorstel |
| N46 | **Legenda vooraan.** Na het voorblad komt een pagina met alle kleuren, lijnen en symbolen. | voorstel |
| N47 | **Eén tekenweg.** Alle templates (ook de kraagdoos van 0.1) gebruiken het nieuwe beeldmodel. De oude weg (`isometrie.ts` `tafereel()`, `stapPagina()`, `hoekuitsnede()`) verdwijnt. | voorstel |

---

## 3. Beeldtaal

### 3.1 Drie kanalen

Een beeld gebruikt drie kanalen. Elk kanaal heeft één betekenis. Een kanaal heeft nooit twee betekenissen.

| Kanaal | Betekenis | Waarde |
| --- | --- | --- |
| **Vulkleur** | Het materiaal | Karton `#cfccc4` (grijsbord). Papier en linnen: de kleur uit het palet. Elke zijde heeft de kleur van haar bekleding volgens de werkstukstaat. |
| **Contour** | De handeling: "dit deel" | Actiedeel: contour 0,6 mm in de actiekleur, met een witte rand van 0,3 mm erbuiten. Andere delen: lijn 0,2 mm `#333`. |
| **Arcering** | Lijm | Lijnen onder 45°, 0,15 mm, afstand 1,2 mm, kleur lijm. Alleen op het vlak waar de lezer lijm aanbrengt. |

### 3.2 Regels

| # | Regel |
| --- | --- |
| BT1 | **Actiekleur** `#e8590c` (oranje). Ligt een papierkleur van het palet binnen ΔE 25 (CIEDE2000) van de actiekleur, dan gebruikt de hele PDF `#1971c2` (blauw). Eén actiekleur per PDF. |
| BT2 | **Lijmkleur** `#2b8a3e` (groen). Zelfde regel: binnen ΔE 25 van een papierkleur → `#7048e8` (paars). Eén lijmkleur per PDF. |
| BT3 | **Contrast papier en karton.** Ligt een papierkleur binnen ΔE 12 van de kartonkleur, dan krijgt dat papier een fijn stippelpatroon (0,15 mm stippen, afstand 1,5 mm). Zo ziet de lezer altijd: bekleed of niet. |
| BT4 | **Linnen** heeft de kleur van zijn paletrol (N34), in alle beelden. Geen vaste kleur `#3b4f7a`. Linnen krijgt een patroon van fijne kruislijnen (weefsel), zodat het van papier te onderscheiden is. |
| BT5 | **Geest:** vulling in de eigen kleur met dekking 0,12; lijn 0,2 mm `#8a8a8a`. Een beeld met een geest heeft rechtsboven het symbool "doorzichtig". |
| BT6 | **Pijlen** in de actiekleur, 0,5 mm, met een gevulde punt van 2,5 mm. Soorten: rechte pijl (verplaatsen), boogpijl om een as (vouwen, klappen), dubbele zigzag (aandrukken, wrijven), ronde pijl met "180°" (omdraaien). Een pijl begint aan het actiedeel en eindigt op het doel. |
| BT7 | **Richtlijnen:** bij plaatsen lopen dunne streeplijnen (0,15 mm, actiekleur, 1 / 1) van 2 tot 4 hoeken van het actiedeel naar dezelfde hoeken op het doel. Zo ziet de lezer de precieze plaats. |
| BT8 | **Maatlijnen** zwart, 0,15 mm, getal 3 mm hoog. Alleen een maat die de lezer nodig heeft voor deze handeling (aanslag, uitsteek, spleet, overlap, mal). |
| BT9 | **Fout-beeld (✗)** alleen voor een valkuil uit de lijst in H25.6 (start: lijm op de verkeerde kant van het papier; looprichting dwars). Het fout-beeld is klein (de helft van een beeld), met een rood ✗ en naast het goede beeld met een groen ✓. |
| BT10 | **Tafel.** Elk beeld heeft een tafelvlak: een lichte rechthoek `#f4f2ee` onder het werkstuk, met de rand "VOOR" aan de voorkant. |
| BT11 | **Oriëntatiekubus.** Elk beeld heeft linksonder een kubus van 6 mm. De zijde "V" (voor) en de zijde "B" (boven) zijn gemarkeerd. Na "Draai om" staat "B" onder; dat is te zien. |

### 3.3 Symbolen

Een vaste set, in `teken/symbolen.ts`. Geen ander symbool zonder een regel in H25.

| Symbool | Betekenis |
| --- | --- |
| Penseel met arcering | Lijm aanbrengen |
| Twee zigzagpijlen | Aandrukken, wrijven met het vouwbeen |
| Ronde pijl "180°" | Werkstuk omdraaien |
| Klok + gewicht | Drogen (kort: "10 min"; lang: "24 u") |
| Mes | Snijden |
| Winkelhaak | Controleren of het haaks is |
| ⟲ | Meet na |
| Oog met streeplijn | Doorzichtig getekend (geest) |
| × n | Herhaal voor n gelijke delen |

---

## 4. Kijkhoek, oriëntatie, schaal en loep

| # | Regel |
| --- | --- |
| KH1 | **Alleen van boven.** De camera is een van de vier kijkhoeken "boven-…" (N37). `onder-voor-rechts` en `onder-voor-links` verdwijnen uit `KIJKEN`. Een test faalt als een beeldmodel een andere camera heeft. |
| KH2 | **Werkstuk draait, camera blijft.** Moet de lezer aan de onderkant of de binnenkant van een omgekeerd deel werken, dan heeft de stap een beeld "Draai om" (symbool 180°, de as van de draaiing getekend). In de beelden daarna ligt het deel omgedraaid op de tafel. De oriëntatiekubus toont dat. Dit vervangt `omgedraaid` zonder melding (AZ3). |
| KH3 | **Eén camera per onderdeel.** Alle beelden van een onderdeel (skelet, bekleden, scharnieren, sluiting) hebben dezelfde camera. De keuze: de camera "boven-…" waarin de som van de zichtbaarheid van alle actiedelen van dat onderdeel het grootst is (met geest, KH5). Bij gelijke waarde: `boven-voor-rechts`. Een samenvoeging heeft de camera van de gastheer. |
| KH4 | **Tweede beeld van een andere kant.** Haalt een actiedeel minder dan 60 % zichtbaarheid (ook met geest), dan krijgt de stap een extra beeld van de tegenovergestelde camera ("boven-achter-…"). Titel: "Zelfde handeling, van achter gezien". De oriëntatiekubus toont de draaiing. |
| KH5 | **Geest in plaats van weglaten.** Elk deel dat meer dan 15 % van de geprojecteerde oppervlakte van het actiedeel of van het doelvlak bedekt, wordt een geest (BT5). Het actiedeel en het doelvlak zijn nooit een geest. `doorsneden()` en `doorsnede` verdwijnen. |
| SH1 | **Eén schaal per onderdeel** (N43). De schaal komt uit de grootste omhulling van het onderdeel in al zijn beelden (ook met het papier plat ernaast). Alle beelden van het onderdeel gebruiken die schaal. |
| SH2 | **Een samenvoeging** heeft één schaal voor al haar beelden, uit de omhulling van de begin- en de eindstand. |
| SH3 | **Loep.** Is het actiedeel of de belangrijkste maat in het beeld kleiner dan 8 mm op papier (korte zijde), dan krijgt het beeld een loep: diameter 45 mm, vergroting 2:1, 3:1 of 4:1 (de kleinste die 8 mm haalt), een dunne lijn naar de plaats, de vergroting in de rand ("3:1"). Voorbeelden: linnen strook, spleet j, overlap op K2, lusje, pen, sneden van de lus. |
| SH4 | **Schaal op de pagina.** Rechtsonder op elke stappagina: "Schaal 1:n" voor de beelden van die pagina. Op de pagina "Nodig" (LY3) staan de delen op een vaste schaal met een schaalbalk van 50 mm. |

---

## 5. Werkstukstaat

| # | Regel |
| --- | --- |
| WS1 | **Nieuwe functie** `werkstukStaat(o, r, stappen): Staat[]` in `kern/instructie/werkstuk.ts`. Per stap (vóór en na): de bestaande blokken, hun matrix, hun stand, en per zijvlak (blok-id + index uit `vlakkenVan`) het materiaal: `karton`, of `{ papier: rol-id, vlak: vlak-id, stap: n }`. |
| WS2 | **Eén bron.** Na een bekleedstap van vlak v zijn alle zijvlakken van `vlakIndexen(v)` bekleed met het papier van v. Na een scharnierstap is de strook een blok met materiaal linnen. Na een sluitingstap bestaan pen, lus en lipje. |
| WS3 | **Elk beeld leest de staat.** Een beeld van stap n toont de staat vóór stap n plus de handeling. Het eindbeeld van stap n is gelijk aan de staat na stap n. |
| WS4 | **Voorblad en Klaar** tonen de staat na de laatste stap: alle papier en linnen in kleur (dicht en open). |
| WS5 | **Test:** voor elke template en preset: een zijvlak dat in stap k bekleed is, heeft in elk beeld van stap > k de kleur van zijn papier (behalve als het geest is: dan dezelfde kleur, met lage dekking). |

---

## 6. Handelingsmodel (samenvoegen)

### 6.1 Gegevens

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

### 6.2 Regels

| # | Regel |
| --- | --- |
| HM1 | **Contactvlak.** In de eindstand zoekt `contactVlakken(actie, rest)` alle paren zijvlakken die elkaar raken: tegengestelde normaal (cos < −0,999), in hetzelfde vlak (≤ 0,1 mm), overlap > 1 mm². |
| HM2 | **Richting uit een vrije baan.** Kandidaten voor de richting: de normalen van de contactvlakken van de gastheer, van het actiedeel af gezien (dus de richting waarin het actiedeel weg kan). Volgorde van voorkeur: 1. omhoog (+y: de lezer zet het deel van boven neer); 2. de richting van een open zijde van de gastheer (een vak, een lade-opening, de open kant van een helft); 3. de andere normalen. Voor elke kandidaat: veeg het actiedeel over afstand d (HM5) en controleer met `kern/botsing.ts` dat het geen ander blok raakt. De eerste vrije kandidaat wint. Geen vrije baan: harde fout "geen vrije baan voor <samenvoeging>" in test en export. |
| HM3 | **Wat vastzit, beweegt mee.** Het actiedeel = de blokken van het nieuwe onderdeel plus alle blokken die in eerdere samenvoegingen aan dat onderdeel zijn vastgezet (transitieve sluiting). Voorbeeld: romp + schot SK (o4 st. 11). |
| HM4 | **Stand van de gastheer per soort.** `plaatsen` op een kast met scharnieren: de kast plat open op de tafel (alle platen in één vlak, scharnieren op 180° of de vlakke stand). `dichtklappen`: begin open (zoals de vorige stap), eind dicht, met tussenbeelden op 90° als de hoek > 120°. `schuiven` van een lade: de lade vóór haar eigen vak, op de as van het vak, daarna helemaal in (stand 0). Een kap van D7: de klep dicht. Een template mag een andere stand opgeven met een reden in de code. `samenStand()` verdwijnt. |
| HM5 | **Afstand.** Beginstand = eindstand + richting × d, met d = max(15, 0,5 × de maat van het actiedeel langs de richting), en groot genoeg zodat de omhullingen niet overlappen + 5 mm. |
| HM6 | **Doelvak markeren.** Bij `schuiven` in een vak (lade, kap): het vak krijgt een contour in de actiekleur (streeplijn) en het nummer van de lade. Bij n lades: n beelden "Lade k in vak k", of één beeld met alle lades als ze gelijk zijn, met de nummers. |
| HM7 | **Drie beelden per samenvoeging met lijm.** a. lijm op het contactvlak van de gastheer (arcering, symbool penseel) · b. het actiedeel boven of vóór zijn plaats, richtlijnen (BT7), pijl, aanslagmaten · c. op zijn plaats, aandrukken (zigzag), droogsymbool. Bij `schuiven` zonder lijm: twee beelden (b, c). |
| HM8 | **Aanslag uit de geometrie.** Een contactvlak dat geen lijm krijgt, maar de plaats bepaalt (tegen de rug, tegen een wand), wordt een aanslag: maatlijn 0 met het woord "tegen …". Een afstand tot een rand (uitsteek uk, mal) wordt een maatlijn met het getal. De template geeft de naam van de maat; de waarde komt uit de geometrie. |
| HM9 | **Mal (GV3).** Bij een legplank: de mal staat getekend op de bodem van het vak (grijs, met de maat), de legplank erop. Na het plaatsen: beeld "Haal de mal weg". |

### 6.3 Testgevallen (standaardmaten van elke kaart)

- **o2 st. 10 "Bak op de kast"**: kast plat open; beeld b: bak.min.y > K1.max.y; de voetafdruk van de bak (x, z) ligt binnen K1 met de uitsteek uk aan de voorkant en de rug als aanslag; beeld c: bak.min.y = K1.max.y (± 0,05). Richting = (0, −1, 0) van begin naar eind.
- **o3 st. 10, o3a st. 10, o4 st. 11 "Romp op K1"**: zoals o2; bij o4 beweegt SK mee (HM3).
- **o2 st. 11 / o3 st. 11 "Klap de kast dicht"**: begin open, eind dicht, tussenbeeld 90°; boogpijl om de as K1–K2.
- **Bakkentoren st. 13, D5 st. 12, app-export 3 lagen "Bakken verlijmen"**: per laag een beeld; elke bak komt van de open kant van zijn helft (of van boven als die baan vrij is); geen botsing in de hele baan; eindstand = de hoogte uit `r.lagen` (y0).
- **D2 st. 18, D6 st. 9, o3 st. 16 lades**: elke lade vóór haar eigen vak, vak gemarkeerd met het nummer, eind: lade helemaal in.
- **D7 st. 12 "Kappen schuiven"**: middenklep dicht; kappen van de kop naar het midden.
- Voor alle 30 samenvoegstappen van de 19 kaarten: 0 botsingen in de baan, 0 bewegingen tegen de richting in (analyse: 7 van 30).

---

## 7. Recepten per soort stap

Een recept is data: een lijst handelingen met rollen. De zin en het beeld komen uit hetzelfde recept. Geen vaste tekstlijst per index.

### 7.1 Skelet bouwen

| # | Regel |
| --- | --- |
| RC1 | **Bouwrecept uit de geometrie.** De plaat die het grootste contact met de tafel heeft, ligt eerst (bodem). Daarna komen de delen die de bodem raken, per code, langste eerst (B vóór C). Daarna de delen die alleen wanden raken (dak, schuine plaat). |
| RC2 | **Beelden:** a. bodem op de tafel · per code: lijm op de rand (arcering op de smalle zijde van de wand die de bodem raakt) en de wand(en) op hun plaats met richtlijnen (HM7, zonder apart lijmbeeld als de lijm op de wand zelf zit) · laatste: controleren met de winkelhaak. Gelijke wanden (2 × B) in één beeld. |
| RC3 | **Volgorde en aanslag uit het regeldocument** (H1: lange wanden over de kopse kanten van de korte wanden) staan als maatlijn of als aanslag in het beeld. |

### 7.2 Bekleden (vervangt VR1–VR6)

| # | Regel |
| --- | --- |
| BR1 | **Panelen met een rol.** De uitslaggenerator (`kern/bekleding/uitslagen.ts`, `vormen.ts`) geeft elk paneel een rol: `bodem`, `langeWand`, `korteWand`, `flap`, `omslag`, `plaat`, `rug`, `strook`, `overlap`, `inkeping`. De generator maakt de panelen zelf, dus hij kent de rol. `panelen()` in `vouwreeks.ts` zoekt de rol niet meer uit de geometrie. |
| BR2 | **Recept per vlaktype.** Elk vlaktype (H15.3) heeft een recept: een lijst handelingen op rollen. Voorbeeld `bak-buiten` (kruis): 1. vel plat, lijmkant boven, lijm (arcering) · 2. zet de bak met de bodem op het vel, op de merktekens (richtlijnen naar de hoeken van het bodempaneel) · 3. vouw de lange wanden omhoog (boogpijlen) · 4. vouw de flappen om de hoek · 5. vouw de korte wanden omhoog · 6. vouw de omslag naar binnen en druk aan. Een recept heeft geen opvulstap. |
| BR3 | **Recepten in 0.8:** kruis (bak buiten, deksel buiten), strook rondom (met overlap op een hoek), binnen-kruis, binnen stuk per stuk, kast plat (platen op het linnen, spleten, hoeken, omslag), plaat met omslag (legplank, front, vrije plaat), schot, polygoon, veelhoek-kraag (VK4), binnenlinnen, kast binnen (plaat per plaat). Elk vlaktype in `VOUWSOORT` heeft een recept. Test: geen vlaktype zonder recept. |
| BR4 | **Eerste beeld: het vel.** Het eerste beeld van een bekleedstap is het echte vel (de uitslag, zelfde P-code als de printpagina), plat op de tafel, op de schaal van het onderdeel (SH1). De panelen hebben hun rolnaam in kleine letters ("bodem", "lange wand"). Dezelfde namen staan op de 3D-panelen in de volgende beelden. Dit vervangt het losse detail "Uitslag P…" (R22). |
| BR5 | **Papier nooit door karton.** In elk beeld ligt elk paneel op of buiten het karton. Test: geen punt van papier meer dan 0,05 mm binnen een kartonblok (`afstand()` in `vouwreeks.ts` geeft al de diepte). |
| BR6 | **Binnen bekleden.** Het vel gaat niet "zwevend boven de bak". Beelden: a. vel plat, lijm · b. het vel losjes voorgevouwen (wanden van het vel op de hoek waarbij het vel juist door de opening past, min. 2 mm vrij), boven de opening, pijl omlaag; de voorste wanden van de bak zijn geest · c. bodem aandrukken · d. lange wanden aandrukken · e. korte wanden aandrukken. De voorvouwhoek komt uit een berekening (vrij van het karton), niet uit een vaste lift. |
| BR7 | **Elk beeld verandert iets.** Twee opeenvolgende beelden met dezelfde staat bestaan niet. Twee beelden met dezelfde zin in één stap bestaan niet. |
| BR8 | **Gedeelde vellen.** Heeft een vlak meer vellen (P4, P5, P6), dan heeft elk vel zijn eigen beelden met zijn P-code en zijn plaats. Geen "deel 2/3/4 (spiegel) erbij". |
| BR9 | **Aantal beelden.** Geen maximum van 6 en geen minimum van 3 meer. Het recept bepaalt het aantal. Een stap met meer dan 6 beelden loopt door op de volgende pagina (LY5). |

### 7.3 Linnen scharnieren

| # | Regel |
| --- | --- |
| SN1 | **Strook als vel, niet als blok.** Een strook is een dun vel (dikte 0,3 in de tekening) met een vouwlijn op de as van de spleet. |
| SN2 | **Recept buitenscharnier (platen plat):** a. platen op de tafel met spleet j, maatlijn j (loep als j < 8 mm op papier) · b. lijm op de strook (arcering), strook boven de spleet, de middellijn van de strook boven het midden van de spleet, maten "15 · j · 15" · c. strook neerleggen en aandrukken, ook in de spleet (zigzag) · d. proefvouwen: de plaat 90° omhoog (boogpijl), de strook volgt. |
| SN3 | **Recept scharnier tussen staande delen** (bakkentoren helften, D-templates): de delen in de stand waarin de lezer werkt (meestal dicht, naast elkaar), de camera van het onderdeel; de strook verticaal over de ribbe; beelden zoals SN2 b–d. De strook staat op de ribbe die het scharnier vormt, niet op een dak of een andere groep (R11). |
| SN4 | **Binnenscharnieren met overlap.** Overlappen twee stroken op een plaat (o2: 2 × 33 op een rug K2 van 26,5 → overlap 3,5), dan: K2 blijft zichtbaar (de stroken met dekking 0,7), een loep met de maat van de overlap, en de volgorde: eerst strook K1–K2, dan strook K2–K3 erover. |
| SN5 | **Test:** elke strook ligt in zijn eindbeeld binnen 0,1 mm op beide platen; de middellijn ligt binnen 0,5 mm van het midden van de spleet; geen strook "los boven". |

### 7.4 Sluiting en lusje

| # | Regel |
| --- | --- |
| SU1 | **Geometrie.** `sluiting3d.ts` maakt ook: de twee sneden van de lus (lijnen op de plaat), de lus als gebogen band (3 segmenten: door snede 1, over de plaat, door snede 2), het lipje en de pen op de plaat (geen zwevende pen, R17). |
| SU2 | **Recept sluiting:** a. sneden aftekenen en snijden (mes, maten: afstand sneden, lengte snede) · b. band door de sneden halen (lus, hoogte als maat) · c. band aan de binnenkant vastlijmen · d. lipje met pen aan de andere plaat lijmen (vrije lengte als maat) · e. proef: lus over de pen. Loep bij elk detail < 8 mm. |
| SU3 | **Recept lusje:** a. plaats op het front (maat) · b. snede · c. lusje door de snede, aan de binnenkant vastlijmen. |

### 7.5 Omdraaien

| # | Regel |
| --- | --- |
| OM1 | Een recept dat aan de onderkant of de binnenkant van een omgekeerd deel werkt, begint met een beeld `omdraaien` (KH2). Na het werk volgt, als de volgende stap het nodig heeft, een beeld "Draai terug". |

---

## 8. Tekenvolgorde

| # | Regel |
| --- | --- |
| TV1 | **BSP-boom.** `teken/bsp.ts` zet alle zijvlakken (blokken, papier, linnen, geesten) in een BSP-boom en tekent van achter naar voor, met splitsing van vlakken die elkaar snijden. Dit vervangt `tekenvolgorde()` en de "drager"-regels in `tafereel.ts` (R15). Aantal vlakken per beeld < 3000: de rekentijd blijft klein. |
| TV2 | **Papier op een zijvlak** krijgt een verschuiving van 0,05 mm langs de normaal (naar buiten), zodat het altijd vóór zijn karton ligt. |
| TV3 | **Orakeltest.** Het raster van `zichtbaarheid()` (z-buffer) is het orakel. Voor elk beeld van elke kaart: op 2000 punten is het vlak dat de BSP-volgorde bovenaan tekent, gelijk aan de winnaar van de z-buffer, in ≥ 99,5 % van de punten. Randen tellen niet (een punt binnen 0,3 mm van een rand slaat de test over). |

---

## 9. Opmaak van de pagina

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

## 10. Teksten bij de beelden

| # | Regel |
| --- | --- |
| TS1 | **Eén zin per beeld**, gebiedende wijs, werkwoord eerst, ten hoogste 15 woorden. Vorm: werkwoord + actiedeel + plaats (+ maat). Voorbeeld: "Zet de bak op K1, tegen de rug, 3 mm van de voorrand." |
| TS2 | **De zin komt uit de handeling:** `zin` = sleutel per `HandelingSoort` + rol van het actiedeel + rol of code van de gastheer + aanslagmaten. Geen vaste lijst per index. |
| TS3 | **De zin noemt wat het beeld toont.** Test: elk actiedeel met een contour staat in de zin (code of rolnaam); elke maatlijn in het beeld staat in de zin of in de kolom "Nodig". |
| TS4 | **Geen interne namen** (R18). Test op de tekst van elke PDF: geen woord dat past op `/\b(onderdeel|vlak|laag|samen|tstap|huitleg|hkop)\.[\w.]+/`, `/\b[a-z]+[A-Z]\w*\.(buiten|binnen)\b/`, `/\bbak\d+\b/` of een andere sleutel uit `nl.json`. Exemplaren krijgen een naam uit een sleutel met een getal: "Bak 2", "Lade 3", "Laag 2 (helft B)". |
| TS5 | **Taal:** korte zinnen, actieve vorm, één handeling per zin, vaste woorden uit hoofdstuk 0 (zie de regels ASD-STE100, toegepast op het Nederlands). Beide taalbestanden (`nl.json`, `en.json`) krijgen dezelfde sleutels. |

---

## 11. Architectuur

```
src/boxbuilder/kern/instructie/      (nieuw, geen DOM)
  handeling.ts        types Handeling, Beeld, Beeldmodel
  werkstuk.ts         werkstukStaat (WS1–WS5)
  contact.ts          contactVlakken, vrije baan (HM1, HM2, met kern/botsing.ts)
  samenvoegen.ts      recepten voor samenvoegingen (HM1–HM9)
  bouwen.ts           recept skelet (RC1–RC3)
  bekleden/           een recept per vlaktype (BR1–BR9)
  scharnier.ts        SN1–SN5
  sluiting.ts         SU1–SU3
  camera.ts           KH1–KH5, SH1–SH3 (camera, geest, schaal, loep)
  stappen.ts          stap → Beeld[] (gebruikt handleidingStappen voor volgorde en droogtijd)
  controle.ts         beeldcontrole (hoofdstuk 12)
src/boxbuilder/teken/
  bsp.ts              TV1–TV3
  beeld.ts            één Beeld → SVG (kanalen, pijlen, richtlijnen, maten, loep, kubus)
  symbolen.ts         3.3
  stapblad.ts         opmaak LY1–LY9
  legenda.ts          LY7
```

| # | Regel |
| --- | --- |
| AR1 | `handleidingStappen()` (volgorde BV/GV, droogtijd, dekking HL9) blijft de bron voor de **volgorde**. Het nieuwe `stappen.ts` maakt per stap de beelden. |
| AR2 | **Weg:** `aanzichtVan`, `verschuivingVan`, `samenStand`, `doorsneden`, `vouwInzetten`, de opvulfases van `vouwreeks()`, `isometrie.ts` `tafereel()` / `tekenvolgorde()` / `pasIn()`, `stapPagina()`, `hoekuitsnede()`, `tekenBlokken()` met ACCENT/GRIJS. Verwijder pas als de tests van het nieuwe pad groen zijn. |
| AR3 | `vouw()` en `platBij()` uit `vouwreeks.ts` blijven als rekenhulp voor de vouwstanden van de recepten. |
| AR4 | De kraagdoos (0.1, `Stap`, `tafereel`) gaat over naar het nieuwe pad (N47). |
| AR5 | Het beeldmodel is JSON-baar. `scripts/beeldmodel.ts` schrijft het beeldmodel van een kaart naar `docs/0.8/beeldmodel/<kaart>.json`, zodat een fout zonder PDF te lezen is. |

---

## 12. Beeldcontrole (tests)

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

De oude tests HL9 (dekking), BV6, GV9 blijven groen.

**Rode start.** Schrijf BC1–BC15 eerst en draai ze op de code van 0.7.1. De aantallen moeten de analyse bevestigen (bijv. BC1: 23 beelden van onder; BC4: 7 van 30 samenvoegingen; BC11: 22 vouwreeksen met een dubbele zin). Wijkt een aantal af: noem het verschil in H10 en ga door.

**Blinde lezer (W10).** Een aparte agent zonder deze context krijgt alleen de PNG van een beeld, zonder zin. De agent schrijft in één zin wat hij moet doen. Vergelijk met de zin van het beeld. Steekproef: alle samenvoegbeelden, alle scharnierbeelden, en per recept 2 bekleedstappen. Elk verschil is een issue in `docs/0.8/blinde-lezer.md` met beeld, verwachte zin en gelezen zin. Doel: 0 verschillen in de handeling, de plaats en het actiedeel.

---

## 13. Werkplan (versie 0.8.0)

Begin elke stap met de tests (rood). Commit na elke groene stap.

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| W0 | **Regeldocument**: nieuw H25 "Beeldtaal van de handleiding" (BT, KH, SH, WS, HM, RC, BR, SN, SU, OM, TV, LY, TS, BC); besluiten N36–N47 in H10; AZ1–AZ3, AZ6 en VR1–VR6 vervallen (verwijzing naar H25). | Regels staan in `docs/`. |
| W1 | **Beeldcontrole rood** (BC1–BC15) op 0.7.1, met een tijdelijke omzetting van het oude aanzicht naar het beeldmodel. Fixtures in `tests/fixtures/0.8/`. | Aantallen in H10 naast de analyse. |
| W2 | **Werkstukstaat en beeldmodel** (WS1–WS5, AR5). | WS5 groen; `docs/0.8/beeldmodel/` voor alle kaarten. |
| W3 | **Tekenen**: BSP (TV1–TV3), kanalen en symbolen (BT1–BT11, 3.3), `beeld.ts`, legenda (LY7). | BC8, BC13 groen. |
| W4 | **Camera, geest, schaal, loep** (KH1–KH5, SH1–SH4) en **opmaak** (LY1–LY9). | BC1, BC2, BC6, BC7, BC10 groen voor de bestaande stappen. |
| **STOP 1** | **Proefbladen.** Maak met het nieuwe pad deze 6 pagina's van de scharnierdoos (standaard): legenda, "Bak bouwen", "Bak buiten bekleden", "Kast buiten bekleden", "Kast: binnenscharnieren", "Bak op de kast". Exporteer naar `docs/0.8/proef/` als PDF en PNG. **Stop en vraag de gebruiker om een oordeel over de beeldtaal.** Ga pas door na een akkoord. Verwerk de opmerkingen in H25. | Akkoord van de gebruiker. |
| W5 | **Samenvoegen** (HM1–HM9). | Testgevallen 6.3; BC3, BC4, BC5 groen. |
| W6 | **Skelet bouwen** (RC1–RC3) en **omdraaien** (OM1). | Elke skeletstap heeft beelden per code; BC11 groen. |
| W7 | **Bekleden** (BR1–BR9): eerst de rollen in de uitslaggenerator, dan de recepten. | BC3 (papier), BC11, BC14 groen; testgevallen 14.1. |
| W8 | **Scharnieren** (SN1–SN5) en **sluiting, lusje** (SU1–SU3). | BC15 groen; testgevallen 14.2. |
| W9 | **Teksten en namen** (TS1–TS5); oude code weg (AR2, AR4). | BC12 groen; `npm run check` zonder ongebruikte code. |
| W10 | **Export en controle.** Alle 19 kaarten en de 2 fixtures naar `docs/0.8/pdf/`, elke pagina als PNG, één contactblad per kaart (`docs/0.8/contact/`). Controlelijst 15 per PDF in `docs/0.8/controle.md`. Blinde lezer (hoofdstuk 12). | Controlelijst afgevinkt; blinde lezer 0 verschillen. |
| **STOP 2** | **Oordeel gebruiker** over de contactbladen van scharnierdoos, bakkentoren (3 lagen), ladekast, kabinet, D2 en D7. | Akkoord. |
| W11 | **Release 0.8.0** + atelierproef: de gebruiker bouwt de scharnierdoos met alleen de PDF. Elke twijfel bij een beeld is een issue. | Release v0.8.0. |

**Risico's:**

- **Paginaaantal.** Meer beelden geven meer pagina's (schatting: 1,5 tot 2 × de 694 pagina's van de 19 kaarten). Dat is aanvaard (doel). Gelijke delen blijven samen (× n, GV5).
- **Vrije baan (HM2)** kan bij de bakkentoren of D2 geen baan vinden als de bouwvolgorde zelf fout is. Dat is dan een fout in de volgorde, geen tekenfout: meld het in H10 met het voorstel voor een andere volgorde.
- **Rollen van panelen (BR1)** raken alle uitslaggenerators. Begin met kruis en strook (de meeste stappen); laat de andere generators eerst een rol "paneel" geven en vul ze per recept aan.
- **BSP-rekentijd.** Meet per beeld; grens 50 ms. Te traag: eerst samenvoegen van coplanaire vlakken per blok.

---

## 14. Testgevallen per recept

### 14.1 Bekleden

- **o2 st. 3 "Bak buiten bekleden"** (strook P1, 508 × 45): a. vel plat, lijm · b. bak met de eerste wand op het begin van de strook, onderrand op de merklijn (maten uit de uitslag) · c. tot e. bak rollen, één wand per beeld · f. overlap op de hoek (maat uit de uitslag) · g. onderkant omslaan · h. bovenrand naar binnen omslaan. De volgorde van de omslagen volgt H2; volgt die niet uit H2: stop en meld. Geen beeld "los boven".
- **o2 st. 4 "Bak binnen bekleden"** (kruis P2, 172 × 114,5): eerste beeld = vel P2 met de rollen; b. vel voorgevouwen boven de opening, voorwanden geest; papier raakt nergens karton (BR5).
- **o2 st. 7 "Kast buiten bekleden"** (P7, linnen): a. vel plat, lijm · b. K1, K2, K3 op het vel, spleet 3 (maat, loep) · c. hoeken 45° afknippen, hoekmarge 3,5 (maat) · d. omslag lange zijden · e. omslag korte zijden, hoekvouw instoppen (loep). De camera is gelijk aan die van "binnenscharnieren" (KH3).
- **o3 st. 7 "Dekselbak binnen"**: beeld "Draai om" vóór het bekleden (KH2, OM1); daarna van boven.
- **Bakkentoren app-export, bak 1 binnen Sierpapier 2**: in alle beelden na die stap is de binnenkant van bak 1 in Sierpapier 2 (WS5), ook bij "Bakken verlijmen" en "Klaar".

### 14.2 Scharnieren en sluiting

- **o2 st. 8 "Kast: binnenscharnieren"**: twee strookbeelden na elkaar (K1–K2, dan K2–K3), K2 zichtbaar onder de stroken, loep met overlap 3,5 en rug 26,5.
- **Bakkentoren st. 4 "Helften: scharnier van linnen"**: de strook staat verticaal op de ribbe tussen WK en WL, niet op het dak (SN3).
- **Chitsu A st. 4, kabinet st. 9, bakkentoren st. 7 "Sluiting"**: pen op de plaat (geen afstand), lus door twee sneden, maten uit `r.sluiting` (afstand sneden, snede, hoogte, vrije lengte).

---

## 15. Controlelijst per PDF (W10)

Vink per kaart af in `docs/0.8/controle.md`. Plan 0.6 (12) en 0.6.1 (11) blijven gelden.

- [ ] Legenda-pagina na het voorblad.
- [ ] Geen beeld van onder; elke draaiing heeft een beeld "Draai om".
- [ ] Elk beeld: één handeling, één zin, één actiedeel met contour.
- [ ] Lijm altijd als arcering, op de juiste kant.
- [ ] Papier en linnen blijven in kleur na het bekleden; voorblad en Klaar in kleur.
- [ ] Linnen overal dezelfde kleur, met weefselpatroon.
- [ ] Geen deel verdwijnt; wat iets verbergt, is een geest.
- [ ] Elk nieuw deel komt van boven of uit een open zijde, met richtlijnen naar zijn plaats.
- [ ] Wat al vastzit, beweegt mee.
- [ ] Lades vóór hun eigen vak, vak gemarkeerd, daarna helemaal in.
- [ ] Stroken op de spleet, met maat; overlap op de rug zichtbaar.
- [ ] Sluiting compleet: sneden, lus, lipje, pen op de plaat.
- [ ] Dezelfde camera en schaal binnen een onderdeel; loep bij kleine details.
- [ ] Tekst ≥ 8 pt; zinnen bij beelden 9 pt; beelden ≥ 70 × 70 mm.
- [ ] Geen interne namen.

---

## 16. Opdracht voor Claude Code

```
Lees deze documenten helemaal:
- docs/Boxbuilder – plan 0.8 handleidingen, één handeling per beeld.md
- docs/Boxbuilder – analyse 0.7.1 waarom de handleidingen niet werken.md
- het regeldocument (docs/Boxbuilder – bekleedregels kartonnage.md), plan 0.6, plan 0.6.1
- CHANGELOG.md
Bekijk de PDF's boxbuilder.dev/analyse 01 Scharnierdoos Li150.pdf en
analyse 02 Bakkentoren 3 lagen bak1 sier2.pdf. Maak de twee ontwerpen na als fixtures in
tests/fixtures/0.8/.

Voer W0 t/m W11 uit, in die volgorde. Begin elke stap met de tests (rood).

Regels:
- Eén handeling per beeld (N36). De zin en het beeld komen uit dezelfde handeling (TS2).
- Camera altijd van boven (N37, KH1). Het werkstuk draait, de camera niet (KH2).
- Kleur = materiaal, contour = actie, arcering = lijm (N38–N40). Geen andere betekenis
  voor een kleur.
- Geen deel weglaten; een deel dat iets verbergt, wordt een geest (N41, KH5).
- Richting van een beweging uit contactvlak + vrije baan (HM1, HM2), nooit uit
  middelpunten. Geen vrije baan = harde fout.
- Recepten met rollen (BR1, BR2). Geen opvulbeeld, geen tekst per index.
- Papier nooit door karton (BR5). Tekenvolgorde met BSP en orakeltest (TV1, TV3).
- De export stopt bij een fout van de beeldcontrole (N45).
- STOP 1 na W4: maak de 6 proefbladen en vraag de gebruiker om een oordeel. Ga niet
  verder zonder akkoord. STOP 2 na W10.
- Stop ook bij een regel die onduidelijk is of bij een recept dat niet uit het
  regeldocument volgt: meld het in H10 met een voorstel. Geen stille keuze.
- Elke regel krijgt een verwijzing, bijv. // H25, HM2: richting uit een vrije baan
- Alle bestaande tests blijven groen, behalve waar dit plan ze bewust verandert. Noem
  elke veranderde snapshot in CHANGELOG.md met de regel.
- Geen nieuwe bibliotheek zonder reden in CHANGELOG.md (W7 van CLAUDE.md).
Gebruik de testgevallen uit 6.3, 14.1 en 14.2 letterlijk. Volgt een waarde niet uit de
geometrie, of spreekt een PDF dit plan tegen: stop en meld het verschil in H10.
Commit na elke groene stap. Push na W4, W8 en W11. Werk CHANGELOG.md bij.
```

---

## 17. Open punten

| # | Punt | Voorstel |
| --- | --- | --- |
| V1 | Versienummer: 0.8.0 of 0.7.3? | 0.8.0: de opmaak en de tekenweg veranderen helemaal. |
| V2 | Actiekleur oranje of een andere kleur? | Oranje `#e8590c`; de gebruiker beslist bij STOP 1. |
| V3 | Fout-beelden (✗, BT9): welke valkuilen erbij? | Start met 2 (lijmkant, looprichting). De atelierproef (W11) vult de lijst aan. |
| V4 | Handen tekenen (zoals IKEA)? | Nee in 0.8: pijlen en symbolen zijn genoeg en zijn te testen. Opnieuw bekijken na de blinde lezer. |
| V5 | Een stap als korte animatie (GIF of video) in de app? | Niet in 0.8. Het beeldmodel (AR5) maakt dit later mogelijk. |
