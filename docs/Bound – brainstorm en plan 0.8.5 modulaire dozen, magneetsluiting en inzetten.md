# Bound – brainstorm en plan 0.8.5: modulaire dozen, magneetsluiting en inzetten

5 dec 2026. Basis: Bound 0.8.4 (`package.json`), de code in `src/boxbuilder/`, de 14 afbeeldingen in `img/0.8.5/`, de analyse 0.7.1, plan 0.8 en bouwplan 0.8.4, en webonderzoek in zeven talen (hoofdstuk 15). Status: **besluiten genomen (5 dec, hoofdstuk 14); de mockup is klaar (5 dec, hoofdstuk 11.1) en bijgewerkt na de eerste reactie van de gebruiker (6 dec, hoofdstuk 11.2)**. Volgende stap: uw oordeel over de mockup, daarna het bouwplan voor Claude Code. Er is nog geen code in de app geschreven.

**Bijgewerkt 5 dec (na de besluiten):** de magneet is een blok van 10 × 10 × 1,5, verstopt onder de bekleding (7.2). De inzet is een **gevouwen inzet** van vouwkarton: een eigen functie, los van de steunen (hoofdstuk 8).

Alle maten in mm. "H" = hoofdstuk van het regeldocument. Elk nieuw getal in dit document is een **voorstel**. Het regeldocument beslist (CLAUDE.md: docs/ is leidend).

---

## 0. Samenvatting

1. Een modulaire doos is een **basisdoos** met **vakken**. Elk vak heeft één of meer **niveaus**. Een vak op één niveau is een **cel**. Een cel krijgt een **module**: losse bak, lade, inzet, klep, deurtje.
2. De gebruiker kiest een gereedschap en klikt op een cel. De app rekent alle maten uit. Een maat heeft altijd één eigenaar.
3. De modulaire doos gebruikt **dezelfde handleiding-motor** als de templates. Er komt geen tweede motor. Een modulair ontwerp wordt vertaald naar hetzelfde `TemplateResultaat`, dezelfde onderdelen en dezelfde samenvoegingen.
4. Een module is pas zichtbaar in de app als zijn **contract** compleet is: maten, 3D, onderdeel, samenvoeging, bekleding met recept, teksten en tests. Zo voorkomen we een nieuw debug-drama.
5. De **magneetsluiting** wordt een derde soort sluiting naast "pen en lus" en "geen". De **Magneetdoos** wordt een template: scharnierdoos met voorklep en magneten.
6. De **gevouwen inzet** (support box) is één stuk vouwkarton van 350 g met een uitsnede op maat, per cel. Hij is een eigen functie met een eigen materiaal. Hij heeft niets te maken met de steunen van grijsbord. De uitslag is 1:1 af te drukken.
7. Eerst de mockups (hoofdstuk 11), dan het fundament zonder zichtbare wijziging, dan de modules in kleine stappen.
8. Advies voor de bouw: één hoofdchat die integreert, met agents in eigen werkmappen. Niet meerdere losse chats op dezelfde bestanden.

---

## 1. Wat de afbeeldingen tonen

| Afbeelding | Principe | Module in dit plan |
| --- | --- | --- |
| `modulair_a1`, `a2` | Doos met 2 vakken. Het linker vak heeft een verlaagde binnenwand. Daarop ligt een losse bak. Onder de bak is ruimte. | Niveau + richel + losse bak |
| `modulair_b1` | 2 losse bakken naast elkaar in een doos met klepdeksel. Lussen van lint om te tillen. | Losse bak + lus |
| `modulair_c1` | Bak met vakken, half zo lang als de doos. De bak schuift over de onderruimte. | Schuifbak (losse bak korter dan het vak) |
| `modulair_d1`, `d2` | Schuifdeksel, lade aan de voorkant en lade aan de zijkant, duimuitsparing in de lade. | Lade in een cel, tussenbodem, greep |
| `bakkentoren_klep`, `klep_en_lade` | Toren met een klep op de bovenste bak, een lade onderin en een spiegel in de klep. | Klep, lade, venster (later op de toren) |
| `bakkentoren_vierwanden`, `zeshoek`, `zeshoek_diagonaleklep` | Torens met 4 of 6 wanden en uitdraaiende bakken. | Later (0.9) |
| `ladetoren` | Twee ladekasten die open scharnieren om een middendeel. | Later (0.9): romp aan romp |
| `magneetdoos` | Kast om een bak, voorklep met 2 magneten van 1 mm, inzet met uitsnede. | Magneetsluiting, template Magneetdoos, inzet |
| `magneetdoos_niveaus` | Twee zijbakken op scharnierende panelen boven een middenbak. | Later (0.9): zwenkniveau |

---

## 2. Onderzoek: kartonnagetechnieken

Drie agents deden het webonderzoek. Ik las vijf hoofdbronnen zelf na (gemerkt met ✓ in hoofdstuk 15). "Afgeleid" = berekend uit een snijlijst, niet letterlijk in de bron.

### 2.1 Hoe een losse bak wordt gedragen

| Techniek | Bron | Voor de app |
| --- | --- | --- |
| **Steunstroken** (Frans: tasseaux): 2 beklede stroken van 180 × 45 in een romp van 110 hoog. De bovenste bak rust erop. | K1 ✓ | Module **steun**. Dit is het basisprincipe van de gebruiker. |
| **Verhoogde binnenwand** (hausses): binnenwand van bord van 3, 50 hoog in een romp van 100, gelijmd na het binnen bekleden. | K3 | Module **richel** (rondom). |
| 4 steunstroken in één vak voor een klein bakje. | K1 ✓ | Steun per vak. |
| Losse afstandhouders onder een "dubbele bodem", met lussen van raffia om te tillen. | K16 | Valse bodem + lus. |
| Randstrook van 5 breed rond de bovenrand; binnenwanden passen eronder. | K15 | Niet in v1. |

Spelingen uit de bronnen: een klein bakje heeft ongeveer 2 totaal op kaal karton (K1, afgeleid). Een dekseltje van 51 in een vak van 53 (K1 ✓). Een lade heeft 2 tot 3 rondom bij hobbywerk (K7) en 1,5 tot 2,5 per zijde in de fabriek (K20). Een los deksel klemt bij een spleet onder 0,2 en wiebelt boven 1,0 (K22). Bekleding telt 0,5 tot 1 per vlak (K18); boeklinnen 1 (K19).

### 2.2 Niveaus, lades, kleppen

- **Lade onder een bak in één romp.** Een losse voorklep geeft de lade vrij (K1 ✓, K2).
- **Geheim vak.** Een valse bodem boven de steunstroken; een losse tussenwand met een verborgen bakje (K1 ✓).
- **Zwenkniveaus** (naaidoos): armen op splitpennen of schroeven. Te strak = stroef (K14, K23).
- **Dekseltje op richels.** Stroken van 12 breed tegen de wanden van het vak; knop van 14 × 14 (K1 ✓).
- **Scharnierspleet.** De bronnen zijn het niet eens: 1 × de borddikte (K5), 2 × (K4, K11), 3 × bij dubbele wanden (K10). De app houdt zijn eigen regel (H21).
- **Klep openhouden.** 2 linten van 200 × 8; de lengte geeft iets meer dan 90° (K2, K3).
- **Lade.** Losse frontplaat van bord van 3, groter dan de lade; controleer de maat vóór het lijmen (K1 ✓). Aanslag: strook op de bodem van de huls of een lint (K20, K21). Greep: halve maan, lus door het front, duimuitsparing, leren lipje (K20, K21).
- **Schotten.** Stomp gelijmd of met inkepingen. Dunner bord (1 of 1,5) komt veel voor (K8, K18).

### 2.3 Fouten die makers melden

| Fout | Oplossing uit de bronnen | Voor de app |
| --- | --- | --- |
| Deksel of bak klemt: bekleding vergeten. | Passen op kaal karton (K6, K18). | De app telt de bekleding al mee (p). Voeg een stap "pas vóór het bekleden" toe. |
| Wanden trekken krom. | 24 uur persen; beide zijden bekleden (K1, K6). | Bestaande droogtijd; tegenkasjeren als melding. |
| Nominaal 2 mm is 1,8 tot 2,2. | Meten (K6). | Bestaat: materiaalprofiel en Nagemeten. |
| Lade klemt of rammelt. | Meer speling; binnenpapier 1 tot 2 onder de rand (K20). | Pasregels per module (5.4). |

---

## 3. Onderzoek: andere ontwerpsoftware

| Les | Gezien bij | Bron |
| --- | --- | --- |
| Een binnenruimte is een cel die je kiest. Daarna voeg je een plank, deur of lade toe. Wat niet kan, is grijs. | Polyboard | S1 ✓ |
| Delen worden afgeleid uit ruimtes plus regels. De delen zelf worden niet bewaard. Regels (speling, beslag) staan in uitwisselbare regelbladen. | Polyboard | S2 |
| Een verdeling is "vast" of "naar verhouding". | Polyboard | S1 ✓ |
| Eén blok als begin; klik op een vlak om uit te breiden. 18 proefpersonen gaven 6,1 van 7 voor leerbaarheid. Dubbelklik houdt een gereedschap vast. | Kyub | S3 |
| Waarschuwingen met oorzaak en remedie; regressietest vóór elke commit. | Boardgame Insert Toolkit | S4 |
| De bouwvolgorde is data, los van de pagina-opmaak. Een submodel heeft eigen stappen. | BrickLink Studio | S5, S6 |
| Volledig automatische volgorde zonder regie werkt slecht. Automatische oplossers falen op lijm en scharnieren. | LDD, AutoAssembler | S7, S8 |
| **Valkuil:** een echte botsing zonder melding. | IKEA PAX | S9 |
| **Valkuil:** regels die geldige ontwerpen blokkeren; lijsten met dubbele of ontbrekende delen. | IKEA METOD | S11 |
| **Valkuil:** een verborgen voorwaarde ("kies eerst de romp"). | IKEA PAX | S10 |
| **Valkuil:** opgenomen stappen opnieuw afspelen; verwijzingen breken als de vorm verandert. | ArtiosCAD, Fusion, FreeCAD | S12, S13, S14 |
| **Valkuil:** automatische gokken die de gebruiker steeds moet verbeteren. | Figma | S21 |
| **Valkuil:** uitvoer zonder bouwinstructie; onverklaarde grenzen. | Boxes.py, MakerCase | S16, S17 |

**Gevolg voor Boxbuilder:** wij hebben al wat de andere pakketten missen: de bouwinstructie. Het model moet een **boom van cellen met regels** zijn, geen logboek van handelingen. Het wijzigingslog van vrij boetseren is een logboek; het blijft voor de templates, maar het modulaire model gebruikt het niet.

---

## 4. Begrippen

Gebruik deze woorden in de code, de tests en de documenten. Gebruik geen synoniemen.

| Begrip | Betekenis |
| --- | --- |
| **Basisdoos** | De buitenste doos: bak of romp, met zijn deksel of kast. |
| **Vak** | Een deel van de plattegrond, tussen wanden en schotten (bestaat: H12). |
| **Niveau** | Een laag in de hoogte van één vak. Niveau 1 is onder. |
| **Cel** | Eén vak op één niveau. De cel is het doel van elk gereedschap. |
| **Module** | Wat in of aan een cel zit: losse bak, lade, inzet, klep, deurtje. |
| **Drager** | Waar een niveau op rust: steun, richel, tussenbodem of de bak eronder. |
| **Steun** | Een beklede strook van grijsbord tegen een binnenwand. De bovenkant draagt een bak of een tussenbodem. Een steun houdt geen voorwerp vast. |
| **Gevouwen inzet** | Eén stuk vouwkarton met een plateau, een uitsnede en vier zijden die omlaag vouwen. Hij staat los in een cel en houdt één voorwerp op zijn plaats. Hij draagt geen bak. |
| **Vouwkarton** | Nieuw materiaal: dun karton (standaard 350 g, 0,5 dik) dat je rilt en vouwt. Niet bekleed. |
| **Richel** | Steunen rondom (vier wanden). |
| **Tussenbodem** | Een vaste plaat tussen twee niveaus. De ruimte eronder is dicht. |
| **Greep** | Lus, lipje, knop, duimuitsparing. |
| **Pasregel** | Een speling of marge van een module (bijv. "losse bak: 1,0 per zijde"). |
| **Contract** | Alles wat een module moet leveren voordat de app hem toont (10.3). |

---

## 5. Het model

### 5.1 Opbouw

```
Ontwerp.modulair
  basis      soort: bak · bak met los deksel · scharnierdoos · (later: clamshell, magneetdoos, kast, toren)
  cel (wortel)
    indeling   Vakindeling (bestaand type: rijen, vakken, aandeel of vastMm)
    vak[r.v]
      niveaus[]            van onder naar boven
        hoogte             Parameter (afgeleid of vastgezet)
        drager             bodem · steun · richel · tussenbodem · stapel
        module             leeg · bak · lade · inzet
          (bak) cel        een bak heeft zelf weer een cel: vakken en niveaus
        toevoegingen       klep · deurtje · greep · magneet
```

| # | Regel |
| --- | --- |
| MD1 | De boom is **declaratief**. Hij bewaart keuzes en vastgezette maten. Hij bewaart geen delen en geen handelingen. |
| MD2 | Een bak heeft zelf een cel. Zo heeft de onderste ruimte vakken, en de bak erboven ook. Diepte van de boom: ten hoogste 3. |
| MD3 | Het bestand `.boxbuilder` houdt zijn vorm (G2). `modulair` is een nieuw optioneel veld. Er komt één nieuwe template-id: `modulair`. |
| MD4 | De 15 bestaande templates veranderen niet in 0.8.5. Later krijgt elke template een modulaire beschrijving, één voor één, met bewijs (12, fase 6). |
| MD5 | Een vakmaat en een niveauhoogte zijn "naar verhouding" of "vast" (`aandeel` of `vastMm`; dit bestaat al voor vakken). |

### 5.2 Modules

| Module | Wat | Drager of voorwaarde | Hergebruik in de kern |
| --- | --- | --- | --- |
| **Niveau** | Verdeelt een vak in de hoogte. | Kiest een drager. | Nieuw |
| **Steun** | 2 stroken tegen de korte wanden, of 4 (richel). Schakelaar per vak: "draagt een bak". | Staat op de beklede bodem. | Bouwsteen schotten (strook, schotpapier) |
| **Losse bak** | Bak die je uittilt. Met of zonder vakken. Met lussen van lint. | Steun, richel, tussenbodem of stapel. | Bouwsteen bak, segment, schotten |
| **Schuifbak** | Losse bak die korter is dan het vak; hij schuift over de steunen. | Steun langs de lange wanden. | Losse bak |
| **Tussenbodem** | Vaste plaat. Maakt de ruimte eronder dicht. | Steun of richel. | Legplank |
| **Lade** | Lade in een cel die aan een buitenwand ligt. De app maakt de opening in de wand en de tussenbodem erboven. | Buitenwand. | Bouwsteen lade, frontplaat, lusje |
| **Klep** | Scharnierklep op een cel of op een bak, met lipje (strook linnen als standaard). Of een los dekseltje met knop op een richel. | Bovenste niveau, of een bak. | Linnen scharnier (D3, D7) |
| **Deurtje** | Scharnierend luik in een wand van een cel. | Buitenwand of schot. | Deur (D2), linnen scharnier |
| **Gevouwen inzet** | Eén stuk vouwkarton met uitsnede (hoofdstuk 8). | Staat op de bodem van de cel. Geen steun nodig. | Nieuw: bouwsteen, materiaal en recept |
| **Magneet** | Paar in een klep en zijn aanslagvlak (hoofdstuk 7). | Klep, deurtje, kast, lade. | Sluiting (H13) |
| **Greep** | Lus, lipje, knop, duimuitsparing, halve maan. | Bak, lade, klep, deurtje. | Lusje (LT) |

### 5.3 Rekenregels (voorstel voor H27)

| # | Regel |
| --- | --- |
| MR1 | De netto maat van een cel volgt uit de binnenmaat van de basisdoos, de vakindeling (H12) en de niveaus. |
| MR2 | Een steun is zo hoog als het niveau eronder. Een steun maakt de netto lengte van de cel eronder 2 × (t + 2p) korter. |
| MR3 | Schakelaar "schotten dragen mee": de schotten van het niveau eronder krijgen de hoogte van de steun. De bak rust dan ook op de schotten. |
| MR4 | Losse bak, buitenmaat (bekleed) = netto maat van de cel − 2 × pasregel "losse bak". |
| MR5 | De bovenrand van de bovenste bak ligt ten minste 1 onder de bovenrand van de wand. |
| MR6 | Een tussenbodem zonder lade of deurtje eronder geeft de melding "Niveau 1 is niet bereikbaar". Remedie in de melding: maak een lade, een deurtje, of kies steunen. |
| MR7 | Een lade of een deurtje kan in elke cel die een buitenwand raakt: voor, achter, links of rechts (besluit 6 dec). De module heeft een `kant`; nog een klik kiest de volgende wand. Geweigerd, met reden: een cel die geen buitenwand raakt; de achterwand als de rug van een kast ervoor ligt; een cel in een losse bak. |
| MR14 | **Bovenkant dicht** (besluit 6 dec): een schakelaar op het bovenste niveau van een vak. Een vaste plaat sluit het vak af. Een dichte cel zonder deurtje of lade geeft de melding "Deze cel is niet bereikbaar". |
| MR15 | **Deksel** (besluit 6 dec): een schakelaar op de basisdoos Bak. Een los deksel zonder kraag; randhoogte = 0,35 × de hoogte van de doos, tussen 15 en 40 (berekend; de gebruiker kan de maat vrijgeven en zelf invullen, B15). De basisdoos "bak met los deksel" vervalt als aparte soort. |
| MR16 | **Bak in bak** (besluit 6 dec): een losse bak heeft dezelfde boom als de doos (rijen, vakken, niveaus). Kaders: ten hoogste 3 lagen (doos › bak › bak › bak); elke zijde van een vak ≥ 20; binnenhoogte van een bak ≥ 15; ten hoogste 4 vakken per rij en 3 rijen. Elke weigering noemt de reden en de remedie. |
| MR8 | Van binnen naar buiten: de gebruiker zet de netto maat van een cel vast (slot). De basisdoos volgt. |
| MR9 | Twee vastgezette maten die samen niet passen: de app waarschuwt en noemt beide maten. De app corrigeert niet stil (zoals H8.3 regel 6). |
| MR11 | Een cel met een klep: de module in die cel blijft onder de richels van de klep (bovenkant module ≤ onderkant richel − 1). Gevonden in de mockup (11.1). |
| MR12 | Staan er steunen van twee niveaus aan dezelfde zijde, dan staat de hoge steun tegen de wand en de lage steun daarbinnen. Een steun loopt nooit door een lade: hij staat op de dekplaat van de lade. Gevonden in de mockup (11.1). |
| MR13 | Keuze per niveau: steunen aan de 2 korte zijden van het vak (standaard, B3), aan de 2 lange zijden, of een richel rondom. |
| MR10 | Elke module kan een eigen borddikte hebben (bijv. bakken van 1,5 in een doos van 2,5). Standaard: de dikte van het materiaalprofiel. |

### 5.4 Pasregels (voorstel; de gebruiker bevestigt in besluit B4)

De pasregels komen in het materiaalprofiel (bouwplan 0.8.4, hoofdstuk 8), in een nieuwe groep. Alle waarden gelden **na** bekleden; de app telt p al mee.

| Pasregel | Voorstel | Bereik in de bronnen |
| --- | --- | --- |
| Losse bak in cel, per zijde | 1,0 | ongeveer 1 per zijde op kaal karton (K1, afgeleid); 0,3–0,8 fabriek, deksel (K22) |
| Schuifbak, per zijde dwars op de schuifrichting | 1,0 | – |
| Lade in cel, per zijde | bestaande regel H11.5 | 1,5–2,5 (K20); 2–3 rondom (K7) |
| Lade, in de hoogte | bestaande regel H11.5 | ongeveer 2 (K1, afgeleid); 3–8 (K20) |
| Los dekseltje in vak, per zijde | 1,0 | 1 (K1 ✓) |
| Bovenrand bak onder de wandrand | 1,0 | – |
| Richel voor een dekseltje, breedte | 12 | 12 (K1 ✓) |
| Scharnierspleet klep en deurtje | bestaande regel H21 | 1 × tot 3 × t (K4, K5, K10) |

### 5.5 Eén eigenaar per maat

| # | Regel |
| --- | --- |
| ME1 | Elke greep in 3D (wand, schot, niveaulijn, rand van een bak) heeft één eigenaar: één parameter in de boom. Slepen schrijft direct in die parameter. Er is geen pop-up "Doorvoeren of Uitzondering". |
| ME2 | Een maat die volgt uit een andere maat toont het slot (`slot`, BB-B12). Een klik op het slot zet hem vast. |
| ME3 | De eigenaarstabel (`kern/vrij/eigenaars.ts`) krijgt geen regels per modulair ontwerp. Elke module levert zijn eigen grepen (contract, 10.3). |

---

## 6. Bediening: "verbeterd vrij boetseren"

### 6.1 Gereedschap

Een nieuwe groep in het gereedschapsvenster, onder een scheidingslijn. De letters zijn een voorstel; controleer op botsingen (GR4).

| Toets | Gereedschap | Klik op | Resultaat |
| --- | --- | --- | --- |
| W | Vakken (bestaat) | vak | splitsen, samenvoegen, schot slepen |
| N | Niveau | vak | nieuw niveau met steunen; sleep voor de hoogte; de drager (2 korte zijden · 2 lange zijden · rondom) kiest u in de optiezone. Het gereedschap Steun (H) is vervallen (besluit 6 dec): het deed hetzelfde. |
| K | Bak | cel | losse bak; optiezone: lussen, schuifbak, vakken |
| L | Lade | cel aan een buitenwand | lade; de app maakt opening en tussenbodem |
| C | Klep | cel of bak | scharnierklep; klik op een rand kiest de scharnierkant |
| U | Deurtje | wand van een cel | luik; klik op een rand kiest de scharnierkant |
| X | Inzet | cel | plateau; opent de uitsnede-editor |
| A | Magneet | klep, deurtje, voorklep | magneetpaar; slepen langs de rand |
| G | Greep | bak, lade, klep, deurtje | lus · lipje · knop · duimuitsparing |
| E | Gum (bestaat) | module | haalt de module weg; de cel wordt leeg |

| # | Regel |
| --- | --- |
| MB1 | **Voorbeeld vóór de klik.** De muis boven een cel toont de module als geest (doorzichtig). Zo ziet de gebruiker het resultaat vóór de klik. |
| MB2 | **Grijs met reden.** Kan een gereedschap niet op een cel, dan toont de tooltip de reden en de remedie. Geen verborgen voorwaarden (les IKEA, S10). |
| MB3 | **Vasthouden.** Dubbelklik op een gereedschap houdt het vast voor meer cellen (les Kyub, S3). Esc = Kiezen. |
| MB4 | **Kiezen in lagen.** Eén klik kiest het vak, de volgende klik de cel, de volgende de module. De optiezone toont het pad: Doos › Vak 2 › Niveau 2 › Bak. |
| MB5 | **Slepen = maat.** Elke greep heeft één eigenaar (5.5). Tijdens het slepen staat de maat op het model (bestaat: maat op het model, 6.7 van bouwplan 0.8.4). |
| MB6 | **Kopiëren.** Ctrl+C en Ctrl+V op een module; "Vul alle vakken" in de optiezone. |
| MB7 | **Ongedaan maken** werkt per handeling (bestaat: `geschiedenis.ts`). |

### 6.2 Zien wat binnen zit

| # | Hulpmiddel | Werking |
| --- | --- | --- |
| MZ1 | **Uit elkaar** (schuif in de werkbalk) | Elke losse module schuift omhoog of naar buiten langs zijn eigen baan. Dezelfde bron als "Open en dicht" (`standBij`). |
| MZ2 | **Doorsnede** (schuif) | Een snijvlak door de doos; de delen vóór het vlak zijn een geest. |
| MZ3 | **Venster Opbouw** | De boom: basisdoos › vakken › niveaus › modules. Klik kiest in 3D. Sleep een module naar een andere cel. Een oog-icoon verbergt een module. |
| MZ4 | **Venster Bouwvolgorde** (alleen lezen in v1) | De onderdelen en samenvoegingen in de volgorde van de handleiding. Zo ziet de gebruiker vroeg hoe de doos gebouwd wordt (les Studio, S5). |

### 6.3 Begin en voorbeelden

- Hoofdmenu › Templates krijgt een derde groep: **Modulair**. Eerste kaart: "Lege basisdoos".
- Daarnaast **voorbeelden** die een gewone modulaire boom zijn: Naaidoos (2 vakken, bak op steunen), Sieradendoos (bak met vakken boven een lade), Theedoos (rij vakken met dekseltjes), Schrijfdoos (schuifbak). De gebruiker past ze vrij aan.
- Later: een eigen module of een hele indeling bewaren als voorbeeld (bibliotheek "Eigen modules").

---

## 7. Magneetsluiting

### 7.1 Wat het onderzoek zegt

| Onderwerp | Bevinding | Bron |
| --- | --- | --- |
| Inbedden met de hand | Druk de magneet in het bord, snijd de cirkel licht in, pel lagen weg tot de magneet vlak ligt, één druppel lijm. Bord van 2,5 gaat makkelijker dan 2. | M1 ✓ |
| Plaats | Eén magneet aan de buitenkant van de voorwand van de bak, één in de voorklep. | M1 ✓, M2 ✓ |
| Maat | Ø 6 × 1 en Ø 10 × 1 bij hobbywerk; Ø 10–18 × 0,8–2 in de industrie. | M1 ✓, M2 ✓, M5 |
| Pool | Controleer de richting vóór het lijmen van de tweede magneet. Dit is de fout die het meest voorkomt. | M2 ✓, M8 |
| Magneet + staal | Geen poolfout; minder kracht en minder bereik; het staal breder dan de magneet. Magneet + magneet centreert zichzelf. | M1 ✓, M3 ✓, M6 |
| Tussenlaag | Elke laag tussen de magneten kost kracht. Rekenvoorbeeld (schijf 12,7 × 3,2 op staal): 0,5 mm → 55 %, 1 mm → 37 %, 2 mm → 20 %. Dunne schijven verliezen sneller. Een extra laag kraft over de magneet verzwakte de sluiting merkbaar. | M7, M1 ✓ |
| Uitlijnen | Meet beide magneten vanaf één vast punt (middenlijn), niet vanaf een afgewerkte rand. Tolerantie ± 1,5. | M8, M5 |
| Scharnier | De klep moet eerst recht sluiten; een sterkere magneet herstelt geen scheve klep. Spleet 1,5 tot 2 × t. | M1 ✓, M8 |
| Bult door het papier | Een magneet die niet vlak ligt, geeft een bult in het papier; dunne magneten helpen (M3 ✓). Verzinking te ondiep = bult; te diep = minder kracht (M20). | M3 ✓, M20 |
| Veiligheid | Afstand tot bankpas en pacemaker; inslikgevaar bij meer dan één magneet; bros; alleen droog. | M10, M11, M12 |
| Alternatief | Magneetfolie: geen gat, maar werkt alleen bij bijna direct contact. | M3 ✓, M19 |

### 7.2 Voorstel (H28)

| # | Regel |
| --- | --- |
| MG1 | `Sluiting` krijgt een soort: **pen en lus** · **magneet** · **geen**. De magneet gebruikt de bestaande plaatsen langs de rand (S3: 1, 2 of 3; slepen SG3–SG6; symmetrie). |
| MG2 | Een **magneetpaar** = twee plaatsen die in de dichte stand tegenover elkaar liggen. De app rekent de tweede plaats uit de eerste via de dichte stand (`standVan`). De gebruiker plaatst dus één punt; het paar klopt altijd. |
| MG3 | Paar: **magneet + magneet** (standaard) of **magneet + staalplaatje** (staal 4 groter in doorsnee). |
| MG4 | Standaardmagneet (besluit B5): **blok 10 × 10 × 1,5** (1,5 = dikte). Twee vormen: blok en schijf. Keuzelijst: blok 10 × 10 × 1,5, blok 10 × 5 × 1, schijf Ø 10 × 1, schijf Ø 10 × 1,5, eigen maat. De magneten staan in de stuklijst onder Hulpmiddelen. |
| MG5 | **Inkeping in het grijsbord** (besluit B5): diepte = dikte van de magneet; lengte en breedte = magneet + 0,5 (schijf: doorsnee + 0,5). De magneet ligt vlak met het bord. Bij t = 2 en een magneet van 1,5 blijft 0,5 bord over: dat is de grens. Melding als t − dikte magneet < 0,5 ("gebruik een dunnere magneet of dikker bord"). |
| MG5a | **Altijd verstopt** (besluit B5): de magneet in de klep ligt onder de binnenbekleding; de magneet in de wand ligt onder de buitenbekleding. Geen magneet is zichtbaar in de klare doos. De 3D-weergave toont de magneten alleen met het gereedschap Magneet of in de doorsnede. |
| MG6 | Afstand van het midden van de magneet tot de rand van de plaat ≥ grootste maat van de magneet + 5. Afstand tussen twee paren ≥ 40 (zoals SG5). Een blok ligt met zijn zijden evenwijdig aan de rand. |
| MG7 | De app toont de **tussenlaag** in mm: alle lagen papier, linnen en lijm tussen de twee magneten, plus de speling. Melding boven 1,0 bij een magneet van 1 dik. De app toont geen houdkracht in gram: de bronnen geven daarvoor geen betrouwbare formule. |
| MG8 | De magneet komt **vóór het bekleden** van zijn plaat (fase 2, zoals het scharnier onder het papier, BV2). De bekleding zelf is de enige laag over de magneet; geen extra strook. Met p = 0,2 is de tussenlaag 2 × 0,2 = 0,4 plus de speling. |
| MG9 | De aftekentekening toont elke inkeping met zijn maat, gemeten vanaf de middenlijn van de plaat. De print 1:1 toont de omtrek van de inkeping. |
| MG10 | Handleiding, nieuw recept: (a) teken de inkeping af, (b) snijd de omtrek in en pel de lagen weg tot de diepte van de magneet, (c) zet een stip op de pool die naar buiten wijst, (d) lijm de magneet vlak, (e) leg de tweede magneet op de eerste en zet de stip, (f) lijm de tweede magneet, (g) klap dicht en controleer vóór het bekleden. |
| MG12 | **Plaats op maat** (besluit 6 dec): elk paar heeft twee maten: "van links" en "hoogte" op de voorwand. De gebruiker typt ze of sleept de magneet over de wand (stap 0,5). "Symmetrisch" spiegelt de paren. Automatisch: de app zet de magneten boven de hoogste opening in de wand (lade, deurtje), ≥ 3 van de opening. Een magneet in of bij een opening geeft een melding. |
| MG11 | Het voorblad van de PDF krijgt één regel over veiligheid (kinderen, pacemaker, bankpas) als het ontwerp magneten heeft. |

### 7.3 Template Magneetdoos

- Vorm: **scharnierdoos (O2) + voorklep**. De kast heeft vier platen: bodem, rug, deksel, voorklep. De bak staat op de bodemplaat. De voorklep valt over de voorwand van de bak.
- De magneten zitten in de voorklep (binnenkant) en in de voorwand van de bak (buitenkant), zoals op de afbeelding.
- De bouwsteen kast (`kern/bouwstenen/kast.ts`) kent de bovenklep K4 al (kabinet O4). De Magneetdoos is dus: de kast van O2 met een scharnierende K4. De spleet is de bestaande regel g = t + 1 (bij t = 2: 3 = 1,5 × t; dit ligt in het bereik 1,5 tot 2 × t van bron M1).
- De hoogte van K4 is een nieuwe invoer (standaard: de hoogte van de voorwand − 0,5, zoals bij O4).
- De Magneetdoos is ook een basisdoos van de modulaire doos (fase 5). Dan krijgt hij vakken, niveaus en een inzet.
- De magneet werkt daarna op elke klep, elk deurtje en elke lade (als ladevanger).

---

## 8. Inzet (support box)

### 8.1 Wat het onderzoek zegt

- Speling rond het voorwerp: 0,5 tot 1,0 rondom voor harde voorwerpen, 1 tot 2 voor glas (M14). Karton ongeveer 1,6 per zijde (M15).
- De bovenkant van het voorwerp ligt 2 tot 3 onder het vlak van de inzet of onder het deksel (M14).
- Binnenhoeken met een straal van 1 tot 2; vingeruitsparing 10 tot 19 breed; 6 tot 10 tussen twee uitsnedes (M14, M15).
- Verdiept bed met de hand: dun bord met een venster op een vol bord lijmen. Het papier met een vouwbeen in het bed drukken, een kleine X snijden (M16). Bij een boog: inkepingen op regelmatige afstand (M17).

### 8.2 Besluit B6: de gevouwen inzet is een eigen functie (H29)

De gevouwen inzet en de steun zijn twee verschillende functies. Zij delen geen code, geen materiaal en geen gereedschap.

| | **Steun** (hoofdstuk 5) | **Gevouwen inzet** (dit hoofdstuk) |
| --- | --- | --- |
| Doel | Draagt een bak of een tussenbodem. | Houdt één voorwerp op zijn plaats. |
| Materiaal | Grijsbord, bekleed. | Vouwkarton van 350 g (ongeveer 0,5 dik), niet bekleed. |
| Vorm | Rechte strook. | Eén uitslag: plateau met uitsnede, vier zijden die omlaag vouwen, vier lijmlippen. |
| Maken | Snijden, bekleden, tegen de wand lijmen. | Snijden, rillen, vouwen, de hoeken lijmen. |
| Vast of los | Vast in de doos. | Los in de cel; u neemt hem uit. |
| Gereedschap | H Steun | X Inzet |
| Stuklijst | Karton | Nieuwe groep: Vouwkarton |
| Kern | Bouwsteen schotten | Nieuwe bouwsteen, nieuw materiaal, nieuwe uitslag, nieuw recept |

| # | Regel |
| --- | --- |
| IZ1 | Een gevouwen inzet is **één stuk vouwkarton**: een plateau, vier zijden en vier lijmlippen op de hoeken. Hij staat op de bodem van de cel. Hij gebruikt geen steun en hij draagt geen bak. |
| IZ2 | **Vouwkarton** is een nieuw materiaal naast grijsbord, papier en linnen: naam, gewicht (standaard 350 g), dikte (standaard 0,5), kleur en velformaat. Het krijgt een eigen categorie in de papierbibliotheek. Vouwkarton wordt niet bekleed: de kleur van het karton is de kleur van de inzet. |
| IZ3 | Maten: plateau = netto maat van de cel − 2 × speling (standaard 0,5 per zijde). Hoogte van de zijden = hoogte van het plateau. Uitslag = (lengte + 2 × hoogte) × (breedte + 2 × hoogte), plus de lijmlippen (12 breed, met een schuine kant). |
| IZ4 | De **uitsnede-editor** is een bovenaanzicht van het plateau op ware verhouding. Vormen: rechthoek, afgeronde rechthoek, cirkel, ovaal, veelhoek, vrije vorm (punten tekenen of een SVG-pad inlezen). Meer uitsnedes per inzet. |
| IZ5 | De gebruiker geeft de maat van het **voorwerp**. Uitsnede = voorwerp + 2 × speling (standaard 1,0). |
| IZ6 | Twee soorten uitsnede: **open** (het voorwerp zakt door het plateau tot de bodem) en **met lippen** (lippen in de uitsnede vouwen omlaag en klemmen het voorwerp, zoals op de afbeelding `magneetdoos`). |
| IZ7 | Hoogte van het plateau = hoogte van de cel − hoogte van het voorwerp boven het plateau − 3. Melding als het voorwerp het deksel raakt. |
| IZ8 | Controles: binnenstraal ≥ 1,5; afstand tussen uitsnedes en tot de vouwlijn ≥ 6; vingeruitsparing (optie) 15 breed; de uitslag past op het vel; melding als een vouwlijn dwars op de looprichting ligt. |
| IZ9 | Uitvoer: de **uitslag** met snijlijnen (vol) en rillijnen (gestreept), in de weergave Uitslag, in de indeling van de vellen en in de print 1:1. |
| IZ10 | Handleiding, een eigen recept (niet de vouwreeks van de bekleding): (a) snijd de omtrek, (b) snijd de uitsnede, (c) ril de vier vouwlijnen, (d) vouw de zijden omlaag, (e) lijm de vier lippen, (f) zet de inzet in de cel, (g) leg het voorwerp erin en controleer. |
| IZ11 | De inzet is een eigen onderdeel (soort `inzet`, nieuw in de gesloten lijst, AR5) met een samenvoeging "inzet" in zijn cel. |

**Niet in deze functie:** een plateau van grijsbord, een verdiept bed van gelijmde lagen, een venster in een klep en een duimuitsparing. Die horen bij "plaat met uitsparingen" (AR12) en staan bij de ideeën (hoofdstuk 9).

---

## 9. Meer ideeën (voor de gebruiker om uit te kiezen)

| # | Idee | Fase |
| --- | --- | --- |
| I1 | **Gestapelde bakken** met lussen die plat vouwen. | 2 |
| I2 | **Valse bodem** met lint: geheim vak. | 4 |
| I3 | **Losse tussenwand** die je uittrekt (geheim vak erachter). | later |
| I4 | **Klepstop:** lint dat de klep op iets meer dan 90° houdt; de app rekent de lengte uit de hoek. | 4 |
| I5 | **Schuifdeksel** in sponningen (afbeelding d1). | later |
| I6 | **Venster of spiegel** in een klep (afbeelding klep_en_lade). | 5 |
| I7 | **Zwenkniveaus** op scharnierende panelen (afbeelding magneetdoos_niveaus). | 6 |
| I8 | **Toren-modules:** klep op de bovenste bak, lade onderin de bakkentoren. | 6 |
| I9 | **Ladetoren:** twee rompen die om een middendeel scharnieren. | 6 |
| I10 | **Voorwerpenlijst:** bewaar de maten van voorwerpen (pen, horloge, flesje) en sleep ze in een cel; de cel neemt de maat over. | 5 |
| I11 | **Sierkeuzes** per module: gevuld deksel (watten), voetjes, schuine onderplaat, etiketvak. | later |
| I12 | **Looprichting per deel** en "tegenkasjeren" als melding tegen kromtrekken. | later |
| I13 | **Proefpas-stap** in de PDF vóór het bekleden van elke losse module. | 2 |
| I14 | **Plateau van grijsbord** met een uitsnede of een verdiept bed, bekleed (kartonnage-variant van de inzet; techniek van AR12). | later |
| I15 | **Lades boven elkaar aan dezelfde kant, met de constructie van de Ladekast** (bewaard op 7 dec 2026; bouwplan 0.8.7, 2.1, BL1). Eén opening over alle lades; de tussenbodem loopt door tot de buitenkant van de wand; zijn voorrand is bekleed en ligt in het zicht, zoals de legplank van O5. In 0.8.7 weigert de app twee volle openingen boven elkaar in één wand. | 6 (0.9) |
| I16 | **Een SVG-pad inlezen als uitsnede van een inzet** (bewaard op 7 dec 2026; bouwplan 0.8.7, 2.1, BL2; IZ4). De app zet het pad om in een veelhoek; de gebruiker schaalt en plaatst de vorm in de uitsnede-editor. In 0.8.7 is de uitsnede een rechthoek, afgeronde rechthoek, cirkel, ovaal of veelhoek met vrije punten. | later |

---

## 10. Architectuur: de handleidingen blijven kloppen

### 10.1 Lessen uit 0.7.1 tot 0.8.1

| # | Les | Bron |
| --- | --- | --- |
| L1 | Een tekening is geen momentopname van 3D. Elk beeld komt uit een **recept** met één handeling. | analyse 0.7.1, O1, O4 |
| L2 | Zonder beeldtest vindt niemand de fout. De tests lopen op het beeldmodel (data) en ze bestaan **vóór** de code. | O8; plan 0.8, H12 |
| L3 | Een algemene generator faalt op een nieuwe vorm (boog van D7). Een nieuwe vorm krijgt een eigen recept. | analyse 0.8.0 |
| L4 | Een samenvoeging zegt zelf op welke plaat, in welke richting en in welke fase. Niet raden uit het contact. | R1–R4; HM4 |
| L5 | Eén bron voor "open" en voor de volgorde. | AZ4, TK11 |
| L6 | Elke interne naam heeft een tekst in beide talen. | R18, TS4 |
| L7 | Alles tegelijk bouwen en aan het einde testen gaf twee dagen debuggen. Bouw in dunne plakken; elke plak eindigt met een goede PDF. | 0.8.1 |

### 10.2 Wat er nu is (gecontroleerd in de code)

- De stroom is: `Ontwerp` → `TemplateInfo.bereken` → `TemplateResultaat` (karton, blokken, bekleding, scharnieren, lades, sluiting) → `onderdelenVan` → `handleidingStappen` → `maakBeeldmodel` (een recept per soort stap) → beeldcontrole → tekening → PDF.
- De recepten zijn **al algemeen**: één per soort stap (`karton`, `bouw`, `bekleed`, `scharnieren`, `sluiting`, `lusje`, `samenvoegen`, `klaar`) en één per vlaktype.
- De beeldcontrole (BC1 en verder, `kern/instructie/controle.ts`) stopt de export bij een fout.
- **Wat per template vast staat:** de onderdelen en samenvoegingen (`definities()` in `kern/onderdelen.ts`, een `switch` op de template), de eigenaarstabel, de begrippen, de maatlijnen en enkele uitzonderingen in `handleiding.ts`, `stappen.ts` en `scharnieren.ts`.
- Een `Plaat` kan een veelhoek zijn (`vorm`), maar heeft **geen gaten**.

### 10.3 Ontwerpregels

| # | Regel |
| --- | --- |
| AR1 | **Eén motor.** Een modulair ontwerp wordt vertaald naar `TemplateResultaat` plus een **bouwplan** (onderdelen en samenvoegingen). Daarna loopt alles door de bestaande stroom. |
| AR2 | **Bouwplan als data.** De definities gaan uit de `switch` in `onderdelen.ts` naar een veld dat elke template zelf teruggeeft (`bouwplan`). Bewijs: het beeldmodel van alle 19 kaarten en de fixtures is vóór en na gelijk (AR8). |
| AR3 | **Contract per module.** Een module levert: (1) maten met afronding, (2) blokken, (3) onderdeel met soort, (4) samenvoeging met verbinding, plaat, richting en fase, (5) bekledingsvlakken met een type dat een recept heeft, (6) beweging met volgorde, (7) grepen met eigenaar, (8) maatlijnen en begrippen, (9) teksten in `nl.json` en `en.json`, (10) meldingen met remedie, (11) tests. |
| AR4 | **Status per module:** `proef` of `vrij`. De app toont alleen `vrij`. Een module wordt `vrij` als de matrix (AR6) nul fouten geeft. |
| AR5 | **Gesloten lijsten.** De soorten onderdeel, verbinding, vlaktype en stap blijven gesloten lijsten. Een nieuw lid = een nieuw recept + een regel in het regeldocument + een beeldtest. |
| AR6 | **Compositiematrix.** Een generator maakt geldige ontwerpen: elke module × elke drager × elke basisdoos × 2 maten, plus willekeurige bomen (vaste seed, diepte ≤ 3). Voor elk ontwerp: `maakBeeldmodel` + alle beeldcontroles = 0 fouten. Een klein deel draait in `npm test` (W1: < 20 s); de rest in `test:zwaar`. |
| AR7 | **Invarianten** bij elke berekening (goedkoop, in de kern): geen overlap van karton in de dichte stand; elk blok in precies één onderdeel; elke plaat van de stuklijst heeft een blok en andersom; elk vlak heeft een recept; elke cel is bereikbaar; elke beweging heeft een vrije baan. |
| AR8 | **Referenties.** Van elk referentieontwerp bewaren we de genormaliseerde uitvoer: stuklijst, stappenlijst met zinnen, beeldmodel. Een verschil is zichtbaar als diff en staat in CHANGELOG.md (W4). Geen vergelijking van pixels (les S22). |
| AR9 | **Controle tijdens het ontwerpen.** Na elke wijziging draait de handleiding-controle op de achtergrond (web worker; de kern heeft geen DOM). De statusbalk toont "Handleiding: goed" of het aantal fouten; een klik kiest de cel. De gebruiker ziet een fout dus bij het ontwerpen, niet bij de export. Meet eerst de rekentijd; boven 2 s: controleer per onderdeel. |
| AR10 | **Niet blokkeren zonder reden.** Een regel die een ontwerp weigert, noemt de oorzaak en de remedie. Een regel die alleen een risico meldt, weigert niet (lessen S9, S11). |
| AR11 | **Blinde lezer** per nieuw recept (plan 0.8, W10): een agent zonder context krijgt het beeld zonder zin en schrijft wat hij moet doen. |
| AR12 | **Plaat met uitsparingen** is een eigen bouwstap vóór lade-in-cel, deurtje en venster: gat (door), verzinking (niet door), inkeping (aan de rand). Met stuklijst, aftekentekening, kartonindeling, 3D en beeldmodel. De magneet heeft alleen de verzinking (de inkeping van MG5) nodig. De gevouwen inzet gebruikt AR12 niet: hij is van vouwkarton en heeft een eigen uitslag. |

### 10.4 Welke module gebruikt welk recept

| Module | Onderdeel (soort) | Samenvoeging | Recept bestaat | Nieuw werk |
| --- | --- | --- | --- | --- |
| Losse bak | bak | schuif (zoals `dekselPassen`) | bouwen, bekleden, schotten | beeld "bak op de steunen" |
| Steun, richel | steun (nieuw; lijkt op schotten) | inzet, na binnen bekleden van de gastheer (zoals `schotten plaatsen`) | schot bekleden | plaatsen tegen de wand, met maat |
| Tussenbodem | legplank | inzet (zoals `legplankenPlaatsen`, met mal) | ja | gastheer is een bak, geen romp |
| Lade | lade, frontplaat | schuif (`ladePassen`) | ja | opening in de wand (AR12), aanslag |
| Scharnierklep | deksel | linnen (zoals `klepScharnier`, D3 en D7) | ja | lipje, klepstop |
| Los dekseltje | plaat | schuif | plaat bekleden | knop |
| Deurtje | deur | linnen (zoals `deurenOpRomp`, D2) | ja | opening in de wand (AR12) |
| Magneet | – (hoort bij de sluiting) | stap `sluiting`, fase 2 | nee | recept MG10 |
| Gevouwen inzet | inzet (nieuw) | inzet | nee | materiaal vouwkarton, uitslag met rillijnen, recept IZ10 |

De eerste vijf rijen gebruiken bijna alleen bestaande recepten. Daarom komen zij eerst.

---

## 11. Mockups

**Plaats:** `docs/ui-mockup-modulair/index.html`. De mockup gebruikt de stijl en de iconen van de huidige app (`docs/ui-mockup-boxbuilder/`: `basis.css`, `bb.css`, `iconen.js`, `motor.js`) en de Studio van 0.8.4 (menubalk, werkbalk, gereedschapsvenster, optiezone, Eigenschappen, statusbalk). Ook als artifact.

**Rekenmodel in de mockup:** een klein script (`cellen.js`) maakt de blokken uit een boom van cellen (5.1) met de pasregels van 5.4. De mockup rekent dus echt; hij is ook de eerste proef van het model.

| # | Scherm | Toont |
| --- | --- | --- |
| M1 | Studio, basisdoos met 2 vakken en 2 niveaus (zoals `modulair_a1`) | Gereedschap Niveau; niveaulijn slepen; maat op het model; Eigenschappen met de groep Cel |
| M2 | Gereedschap Steun en Bak | Geest vóór de klik; steun aan 2 zijden of rondom; losse bak met lussen; bak met vakken |
| M3 | Gereedschap Lade | Cel aan de voorwand wordt een lade; de app maakt opening en tussenbodem; grijs met reden op een cel in het midden |
| M4 | Gereedschap Klep en Deurtje | Scharnierkant kiezen op een rand; lipje van linnen; los dekseltje met knop; open en dicht |
| M5 | Vensters Opbouw en Bouwvolgorde, schuiven Uit elkaar en Doorsnede | De boom; slepen van een module; de volgorde van de handleiding |
| M6 | Magneetdoos (template) | Gereedschap Magneet; blok 10 × 10 × 1,5; paar slepen langs de rand; magneten verstopt onder de bekleding; doorsnede met de inkepingen; tussenlaag in mm; melding bij te dun bord |
| M7 | Gevouwen inzet met uitsnede-editor | Bovenaanzicht van het plateau; vormen; voorwerp-maat en speling; de uitslag met rillijnen; 3D-voorbeeld; duidelijk een ander materiaal dan de steunen |
| M8 | Bakkentoren met klep op de bovenste bak en lade onderin (zoals `bakkentoren_klep_en_lade`) | Dezelfde gereedschappen op een toren (toekomstbeeld) |
| M9 | Export | 4 voorbeeldpagina's: steun plaatsen, bak passen, magneet in de inkeping, inzet vouwen (getekend in de stijl van het stapblad) |
| M10 | Hoofdmenu › Templates | Groep Modulair met "Lege basisdoos" en de voorbeelden; kaart Magneetdoos |

| # | Regel |
| --- | --- |
| MK1 | Elke functie uit het bericht van de gebruiker staat in ten minste één scherm: trays met en zonder vakken, lade, scharnierklep met lipje, steun per vak, deurtje en luikje per vak, gereedschap met één klik, magneet, inzet met vrije uitsnede. Een tabel in de mockup bewijst dit. |
| MK2 | Nieuwe iconen (niveau, steun, bak, lade, klep, deurtje, inzet, magneet, greep, opbouw, uit-elkaar, doorsnede): getekend met `scripts/bbiconen.py` (IC3). De gebruiker keurt ze goed. |
| MK3 | De schermen M1–M7 zijn interactief (klik met een gereedschap op een cel). M8–M10 zijn stilstaand. |
| MK4 | Na de mockup: een kort document met bevindingen (zoals bij 0.8.4) en de besluiten. Pas daarna het bouwplan voor Claude Code. |

---

### 11.1 De mockup is gemaakt (5 dec 2026)

**Plaats:** `docs/ui-mockup-modulair/` (open `index.html`; zie `LEESMIJ.md`) en als artifact. 11 schermen: 1 Niveau · 2 Steun en bak · 3 Lade · 4 Klep en deurtje · 5 Opbouw en volgorde · 6 Magneetdoos · 7 Gevouwen inzet · 8 Toren (later) · 9 Export · 10 Hoofdmenu · 11 Functies en iconen. De schermen 1 t/m 7 zijn interactief: alle gereedschappen werken op elke doos.

**Getest:** het proefmodel (`cellen.js`) met alle 11 voorbeelden × 11 gereedschappen × elke cel, daarna nog 8 gereedschappen: 0 overlappende kartondelen, 0 ongeldige maten. Alle schermen geopend en bediend in een browser (Playwright): 0 fouten.

**Bevindingen uit het bouwen van het proefmodel**

| # | Bevinding | Gevolg |
| --- | --- | --- |
| MV1 | Een eenvoudige test "geen twee kartondelen overlappen" over alle voorbeelden en gereedschappen vond in de eerste ronde 3723 gevallen in 3 soorten fouten. Na 3 herstellingen: 0. | Dit bevestigt AR6 en AR7: de matrix en de invarianten vinden fouten in minuten, vóór er één tekening is. |
| MV2 | Een klep en een bak (of inzet) in dezelfde cel botsen: de richels van de klep staan waar de bak wil staan. | Nieuwe regel MR11. |
| MV3 | Steunen van een derde niveau liepen door de bak van het tweede niveau en door een lade. | Nieuwe regel MR12. |
| MV4 | "De korte zijden" is niet eenduidig. In een doos van 240 × 150 met 2 vakken is elk vak 119 × 150: de korte wanden van het vak liggen dan vóór en achter, niet links en rechts. | Nieuwe regel MR13 en open vraag B10. |
| MV5 | Een lade en een deurtje hebben een opening in de voorwand nodig. De mockup tekent de wand als een plaat met gaten. | Bevestigt AR12 (plaat met uitsparingen) als eigen bouwstap vóór lade en deurtje. |
| MV6 | Bij t = 2 en een magneet van 1,5 blijft precies 0,5 bord over: de grens van MG5. | De app meldt niets bij t = 2 en waarschuwt bij t = 1,5. Overweeg bord van 2,5 voor de voorklep en de voorwand. |
| MV7 | Kiezen van een cel werkt goed met cellen als onzichtbare volumes: een klik op de wand kiest de cel erachter; nog een klik kiest de cel eronder. Bij 3 niveaus is "Uit elkaar" nodig om te zien wat u kiest. | MB4 en MZ1 blijven zoals ze zijn. |
| MV8 | De geest vóór de klik (MB1) is goedkoop: pas het gereedschap toe op een kopie en toon alleen de blokken die anders zijn. | Zo kan de app het ook doen; geen aparte code per gereedschap. |

**Wat de mockup niet doet:** geen bekleding; Penseel, Pipet, Sluiting en Meten zijn alleen getekend; de vrije vorm van de uitsnede is alleen een knop; de 4 exportpagina's zijn getekend door een eenvoudige tekenaar in de mockup, niet door de stapblad-motor.

---

### 11.2 Ronde 2: de eerste reactie van de gebruiker verwerkt (6 dec 2026)

De eerste reactie was positief. Verwerkt in de mockup en in dit plan:

| # | Opmerking | Verwerkt |
| --- | --- | --- |
| R2-1 | Schotten in een losse bak, en daarin weer een bak. | MR16. Het gereedschap Vakken (W) werkt ook op een vak van een bak. Scherm 2. |
| R2-2 | Een lade moet ook aan de achterzijde kunnen. | MR7 herzien: elke buitenwand. De oude grens (alleen de voorwand) was een fout in de mockup, geen echte grens. Scherm 3 (3 × 3: alleen de middelste cel weigert). |
| R2-3 | Een schakelaar om de bovenkant van een vak af te dichten. | MR14. Scherm 4. |
| R2-4 | Een schakelaar "deksel" voor een open bak. | MR15. Knop in de optiezone en schakelaar in Eigenschappen. |
| R2-5 | Niveau en Steun doen hetzelfde. | Juist. Steun is vervallen; de drager is een keuze bij Niveau (6.1). |
| R2-6 | De ronde uitsparing in de lade van scherm 5 rendert fout. | Fout in de mockup: de halve maan was een rond gat met zijn midden op de bovenrand. Een gat mag de omtrek niet kruisen. Nu is de halve maan een hap uit de omtrek. Les voor AR12: een **inkeping aan de rand** is een ander soort uitsparing dan een **gat**; de kern moet beide soorten kennen en een gat dat de omtrek raakt weigeren. |
| R2-7 | Magneten op maat plaatsen, ook boven een lade. | MG12. Scherm 6 (Magneetdoos met lade). |
| R2-8 | Het bestaande icoon voor de deur gebruiken; de nieuwe iconen in `img/icons/0.8.5/` toepassen. | Deurtje gebruikt `deur`. De 7 iconen van de gebruiker zijn omgezet naar het raster van 24 (`img/icons/0.8.5/*.svg`): bekleding, klep (onderbreking in de lijn gesloten), magneet, opbouw getraceerd; volgorde, inzet, niveau met standaardpijlen. Nog voorstellen: bak, greep, uit elkaar, doorsnede. |
| R2-9 | Twee foute beelden in de export (7a, 12b). | Zie MV9 hieronder. |

**MV9: waarom de exportbeelden fout waren.** De 4 pagina's kwamen niet uit de stapblad-motor. De mockup had een eigen, snelle tekenaar die vlakken sorteert op afstand (het schildersalgoritme). Dat is dezelfde techniek die in 0.7.1 fout R15 gaf. Gevolg in 12b: een vlak van de doos lag over de bodem van de bak, en een wand van de bak ontbrak. Het beeld 7a was dubbelzinnig: de steun hing 70 mm boven zijn plaats, zonder richtlijnen en zonder doelvlak, en leek daardoor buiten de bak. Er liep geen enkele controle op deze beelden; één blik op een verkleinde schermafdruk was de enige toets. Dat is precies les L2.

**Herstel:** de eigen tekenaar is weg. De beelden komen nu uit de dieptebuffer van three.js, met richtlijnen, omtrek van de eindplaats en lijmvlak. Elke pagina heeft een beeldcontrole, zichtbaar onder de pagina's: BC2 (zichtbaar deel van het actiedeel ≥ 60 %), BC3 (geen karton door karton) en de eindplaats binnen de omtrek van de doos. Gemeten: BC2 100 % op 7 beelden en 80,5 % op 4a; BC3 0 op alle 8. Proef: met dichte wanden meet 7b 0 % en 12b 54,7 %; de controle keurt die af.

**Grenzen van deze controle (eerlijk):** BC2 telt een doorzichtige wand niet als dekking. De eindplaats-proef alleen had het oude 7a niet gevonden; dat beeld was dubbelzinnig, niet onjuist. Dubbelzinnigheid vindt alleen de blinde lezer (AR11).

| # | Nieuwe regel |
| --- | --- |
| AR13 | **Geen tweede tekenaar, ook niet in een mockup of een proef.** Een beeld van een handeling komt uit de motor van de app, of het krijgt dezelfde controles. Een beeld zonder controle mag niet aan de gebruiker getoond worden als "zo wordt het". |
| AR14 | Elk nieuw recept krijgt de blinde lezer (AR11) vóór de gebruiker het ziet. De cijfers van de beeldcontrole staan in het statusbestand. |

**Getest in ronde 2:** proefmodel: 56 reeksen, 2240 stappen (1440 gelukt, 800 geweigerd met reden), tot 3 lagen diep, 25 314 modellen gebouwd: 0 overlappende kartondelen. Browser: 11 schermen, 61 controles, 0 fouten.

**Besluiten in de mockup die u moet kennen:** klik = de binnenste cel onder de muis; Alt + klik = de cel eromheen. Vakken (W) halveert een vak. Gum op een leeg vak in een bak haalt het schot weg; bij het laatste vak de bak. Een lade in een dichte cel gebruikt de dichte plaat als dekplaat. Een wijziging van een maat in Eigenschappen toetst de kaders van MR16 nog niet; de app meldt alleen wat niet meer past.

---

## 12. Fasen

Elke fase begint met de tests (rood) en eindigt met groene tests, een PDF-controle en een stop voor de gebruiker.

| Fase | Inhoud | Resultaat | Versie (voorstel) |
| --- | --- | --- | --- |
| 0 | Besluiten (14), mockups (11), bevindingen. Regeldocument: concept H27 (modulair), H28 (magneet), H29 (gevouwen inzet). | Akkoord van de gebruiker | – |
| 1 | **Fundament, geen zichtbare wijziging.** Referenties van alle 19 kaarten (AR8). Bouwplan als data (AR2). Contract en register (AR3, AR4). Invarianten (AR7). Generator voor de matrix (AR6), eerst met bestaande bouwstenen. | Alle bestaande tests groen; uitvoer gelijk | 0.8.5 |
| 2 | **Modulair v1.** Template `modulair`; basisdoos (bak, bak met los deksel, scharnierdoos); vakken; niveaus; steun en richel; losse bak (met vakken, lussen, stapelen, schuifbak). Gereedschap N, H, K. Vensters Opbouw en Bouwvolgorde. Controle tijdens het ontwerpen (AR9). | De dozen van `modulair_a`, `b`, `c` met een goede PDF | 0.8.5 |
| 3 | **Magneet** (spoor B, parallel aan fase 2): verzinking (deel van AR12), sluiting soort magneet (MG1–MG11), template Magneetdoos. | Magneetdoos met een goede PDF | 0.8.5 |
| 4 | Plaat met uitsparingen (AR12). Lade in cel, tussenbodem, klep, dekseltje, deurtje, grepen, klepstop, valse bodem. Gereedschap L, C, U, G. Magneet op elke klep. | De doos van `modulair_d` en luikjes per vak | 0.8.6 |
| 5 | Gevouwen inzet: materiaal vouwkarton, uitslag, uitsnede-editor, recept (IZ1–IZ11). Magneetdoos als basisdoos. Voorwerpenlijst. Venster in een klep (AR12). | De doos van `magneetdoos` compleet | 0.8.7 |
| 6 | Volledige modulariteit: toren, zwenkniveaus, ladetoren, veelhoek. Bestaande templates krijgen één voor één een modulaire beschrijving (bewijs: gelijke uitvoer). Eigen modules. | Elke template is te bewerken met de gereedschappen | 0.9 |

Fase 1 is de belangrijkste. Hij kost tijd en de gebruiker ziet niets nieuws. Maar hij maakt elke latere fase veilig.

---

## 13. Inzet van agents en chats

**Advies: één hoofdchat die integreert, met agents in eigen werkmappen (git worktree). Niet meerdere losse chats op dezelfde code.**

Redenen:
- Bijna elke module raakt dezelfde bestanden: `onderdelen.ts`, `handleiding.ts`, `nl.json`, `en.json`, `CHANGELOG.md`. Losse chats geven samenvoeg-conflicten en verschillende uitleg van dezelfde regel.
- Fase 1 kan niet parallel: iedereen bouwt erop.
- Na fase 1 is het werk wel te verdelen, omdat het contract (AR3) de grens van elke module vastlegt.

| Rol | Wie | Taak |
| --- | --- | --- |
| Integrator | hoofdchat (Claude Code in de repo) | Fase 1 zelf. Daarna: opdrachten uitdelen, samenvoegen, alle tests draaien, statusbestand bijhouden. |
| Test-agent | subagent, vóór de bouw | Schrijft de rode tests uit het plan en het regeldocument. Ziet de implementatie niet. |
| Module-agent | subagent per module, eigen worktree | Bouwt één module volgens het contract. Mag alleen de eigen bestanden en "alleen toevoegen" in de taalbestanden wijzigen. |
| UI-agent | subagent, eigen worktree | Gereedschap en vensters volgens de mockup, tegen de vaste interface van de kern. |
| Blinde lezer | aparte agent zonder context | Leest de beelden van elk nieuw recept (AR11). |
| Controleur | aparte agent | Leest elk samenvoeg-verzoek tegen het contract en het regeldocument. |

Parallel te doen: spoor A (fase 2) en spoor B (fase 3, magneet) na fase 1. In fase 4: lade, klep en deurtje naast elkaar, na AR12. Een aparte chat is wel goed voor werk dat los staat van de code: deze mockups, het regeldocument, en de blinde lezer.

Werkregels zoals in bouwplan 0.8.4 (SP1–SP8): eigen branch, commit na elke groene stap, statusbestand `docs/status/0.8.5-*.md`, stops voor de gebruiker.

---

## 14. Besluiten (gebruiker, 5 dec 2026)

| # | Onderwerp | Besluit |
| --- | --- | --- |
| B1 | Versies | **In delen:** 0.8.5 (fundament, modulair v1, Magneetdoos), 0.8.6, 0.8.7, 0.9 (hoofdstuk 12). |
| B2 | Basisdozen in v1 | **Akkoord:** bak, bak met los deksel, scharnierdoos. Magneetdoos en clamshell daarna. |
| B3 | Standaard drager | **Akkoord:** steunen aan de 2 korte zijden. Richel rondom als keuze. |
| B4 | Pasregels (5.4) | **Akkoord:** losse bak 1,0 per zijde; dekseltje 1,0; rand 1,0 onder de wand. |
| B5 | Magneet | **Blok 10 × 10 × 1,5** (1,5 = dikte). De magneten zijn verstopt onder de binnen- en de buitenbekleding. Daarvoor komt een inkeping in het grijsbord (MG4, MG5, MG5a). |
| B6 | Inzet | **De gevouwen inzet is een eigen, nieuwe functie, los van de steunen van grijsbord.** Duidelijk onderscheid (8.2). |
| B7 | Modulaire doos als eigen groep; templates pas in 0.9 omzetten | **Akkoord.** |
| B8 | Vrij boetseren blijft voor templates; in de modulaire doos vervangen de grepen het | **Akkoord.** |
| B9 | Sneltoetsen N, H, K, L, C, U, X, A, G | **Akkoord.** |

**Open na B5:** magneet + magneet of magneet + staalplaatje als standaard. Tot een besluit: magneet + magneet (MG3).

**Besluiten 6 dec 2026 (na ronde 2):**

| # | Onderwerp | Besluit |
| --- | --- | --- |
| B10 | Steunen | De korte zijden van het **vak** zijn de standaard. De keuze "2 lange zijden" blijft altijd beschikbaar (MR13). |
| B11 | Iconen | Het icoon voor Bouwvolgorde is vervangen door een nieuw icoon van de gebruiker (3 dozen onder elkaar met 2 boogpijlen; bron `img/icons/0.8.5/volgorde.png`). De pijlen zijn standaardpijlen. De andere omgezette iconen blijven. |
| B13 | Maatvelden | Een maat in Eigenschappen toetst de kaders van MR16 nog niet in de mockup; de gebruiker vindt dit goed voor de mockup. In de app toetst elke invoer de kaders (AR10). |
| B12 | Magneetpaar | **Magneet + magneet** is de standaard. Magneet + staalplaatje blijft een keuze (MG3). |
| B14 | Iconen | De 4 voorstellen bak, greep, uit elkaar en doorsnede zijn **akkoord**. |
| B15 | Berekende maten | Een maat met een slot in de mockup (bijv. de randhoogte van het deksel, de speling, de hoogte van het plateau) is in de app **niet vergrendeld**. Het slot betekent "berekend". Een klik op het slot geeft de maat vrij; de gebruiker typt dan een eigen waarde (ME2; bouwplan 0.8.4, EV5). De mockup toont deze velden alleen-lezen; dat is een grens van de mockup. |
| B16 | Vakken | De bestaande bediening van vakken **blijft**: gereedschap Vakken (W), de optiezone (rij erbij, rij weg, vakken ±, methode doorlopend of kruis), Eigenschappen › Vakken, het bovenaanzicht (T) met de verdeling en het slepen van een schot. De modulaire doos gebruikt dezelfde vakindeling (H12) voor de doos en voor elke losse bak; elke bak is een segment, zoals een lade nu. De mockup heeft alleen een eenvoudige versie (vak ±, rij ±, halveren). |

**Geen open vragen.** De volgende stap is het bouwplan voor Claude Code.

---

## 15. Bronnen

✓ = door mij nagelezen. De andere bronnen zijn gelezen door de onderzoeksagents.

**Kartonnage**
- K1 ✓ Belzépha, Ultimate boîte à bijoux (FR): http://aufildebelzepha.blogspot.com/2016/05/tuto-de-lultimate-boite-bijoux.html
- K2 Belzépha, Boîte Arlequin (FR): http://aufildebelzepha.blogspot.com/2013/08/tuto-de-la-boite-bijoux-arlequin.html
- K3 L'Eclat de Verre, Coffret à bijoux (FR): https://blog.eclatdeverre.com/coffret-a-bijoux-diy/
- K4 Cartonnage et compagnie, Boîte échelle (FR): https://www.cartonnageetcompagnie.com/article-28051042.html
- K5 Blog en carton, charnières (FR): https://blogencarton.net/2023/06/charniere-cartonnage/
- K6 Artisan d'art, boîte en cartonnage (FR): https://artisandart.fr/boite-cartonnage/
- K7 Forum Création facile, boîte à tiroirs (FR): https://creationfacile.forumactif.info/t1604-tuto-pour-une-boite-a-tiroirs-en-cartonnage
- K8 Magcart'one, boîte à thé (FR): https://magcartone.over-blog.com/article-comment-faire-une-boite-a-the-103169698.html
- K10 Indiana University, clamshell box (US): https://libpres.sitehost.iu.edu/manual/treatments/clam/clam.html
- K11 Guild of Book Workers, Uthuppuru 2025 (US): https://guildofbookworkers.org/sites/default/files/media/documents/uthuppurustandardshandout25.pdf
- K14 Papercraft Post, cantilever sewing box (EN): http://thepapercraftpost.blogspot.com/2012/09/cantilever-sewing-box-tutorial.html
- K15 Müller, Schachteln mit Flachdeckel (DE): https://mueller-buch.de/files/cto_layout/pdf-dateien/Flachdeckel.pdf
- K16 Segni e Impronta, doppio fondo (IT): https://www.segnieimpronta.com/tutorial/cartonaggio-scatola-portaoggetti-con-doppio-fonddo/
- K18 Manualia, Cartonaje paso a paso (ES): https://manualia.net/cartonaje-paso-a-paso
- K19 Stichting Handboekbinden, rekenhulp dozen (NL): https://stichting-handboekbinden.eu/tutorials/rekenhulp-dozen-maken-onder-constructie-8-7-2020/
- K20 LeXiang, drawer box structure (CN): https://www.le9.cn/en/knowledge/detail/chouttihe-structure-design
- K21 Customboxez, drawer boxes (UK): https://customboxez.co.uk/packaging/styles/drawer-boxes
- K22 Huamei, two-piece rigid box (CN): https://huamei.io/blogs/two-piece-rigid-box-manufacturer
- K23 Paminatelier, boîte à couture (FR): https://www.paminatelier.com/2019/05/boite-a-couture-a-faire-soi-meme.html
- Japans (geen spelingen gevonden): https://kokka-fabric.com/craft-sewing/drawer_box/ · https://atelier-handmade.com/creation/35567.html

**Magneet en inzet**
- M1 ✓ Cartonnage et compagnie, Boîte livre fermeture aimants (FR): https://www.cartonnageetcompagnie.com/article-21148787.html
- M2 ✓ supermagnete, Design your own gift box (DE/CH): https://www.supermagnete.de/eng/Magnet-applications/Design-your-own-gift-box
- M3 ✓ Amazing Magnets, Designing premium magnetic box closures (US): https://amazingmagnets.com/magnetology/designing-premium-magnetic-box-closures
- M4 Fairy's Fingers, fermoirs en cartonnage (FR): https://www.fairysfingers.com/comment-poser-fermoirs-cartonnage
- M5 Lion Paper, magnetic closure engineering guide (CN): https://www.lionpaper-istyle.com/post/magnetic-planner-closure-engineering-guide
- M6 K&J Magnetics, Magnets vs. Steel (US): https://www.kjmagnetics.com/blog/magnets-vs-steel
- M7 Total Element, air gaps (US): https://totalelement.com/blogs/about-neodymium-magnets/how-air-gaps-impact-magnet-strength
- M8 Tiny Box Company, magnet placement (UK): https://www.tinyboxcompany.co.uk/blog/post/magnet-placement-gift-boxes
- M10 supermagnete, safe distance: https://www.supermagnete.de/eng/faq/What-is-the-safe-distance-that-I-need-to-keep-to-my-devices
- M11 supermagnete, safety: https://www.supermagnete.de/eng/safety-neodymium
- M12 first4magnets, hazards (UK): https://www.first4magnets.com/neodymium-magnet-information/hazards-of-neodymium-magnets
- M14 Tiny Box Company, bespoke inserts (UK): https://www.tinyboxcompany.co.uk/blog/post/bespoke-inserts-that-protect-and-present
- M15 4over4, custom boxes with inserts (US): https://www.4over4.com/.well-known/okf/guide/custom-boxes-with-inserts-the-complete-guide.md
- M16 Talas, creating label wells (US): https://blog.talasonline.com/post/creating-label-wells
- M17 = K11
- M19 h-b-bird, magneetfolie (JP): https://ameblo.jp/h-b-bird/entry-11919516578.html
- M20 Zenpack, custom rigid box packaging (US): https://www.zenpack.us/blog/custom-rigid-box-packaging/

**Software**
- S1 ✓ Polyboard, basic design: https://wooddesigner.org/help-centre/polyboard-basic-design/
- S2 Polyboard, manufacturing methods: https://wooddesigner.org/help-centre/polyboard-manufacturing-methods/
- S3 Kyub, CHI 2019: https://hpi.de/oldsite/fileadmin/user_upload/fachgebiete/baudisch/publications/2019_CHI_Kyub_Boxel_Paper.pdf
- S4 The Boardgame Insert Toolkit: https://github.com/dppdppd/The-Boardgame-Insert-Toolkit
- S5 Studio instruction maker (Eurobricks): https://www.eurobricks.com/forum/forums/topic/167643-studio-v2-instruction-maker-a-blueprint-and-ldd-killer/page/2
- S6 Studio Help, page design: https://studiohelp.bricklink.com/hc/en-us/articles/5628150379927
- S7 LDD instructions (Brick Owl): https://forum.brickowl.com/discussion/7103/ldd-instructions
- S8 AutoAssembler, UIST 2021: https://hpi.de/oldsite/fileadmin/user_upload/fachgebiete/baudisch/projects/autoAssembler/82_2021-UIST-Roumen-AutoAssembly.pdf
- S9 IKEA PAX, botsing scharnier en lade: https://www.hausbau-forum.de/en/threads/ikea-pax-wardrobe-door-hinge-and-drawer-collision.21772
- S10 IKEA PAX planner: https://www.hausbau-forum.de/en/threads/ikea-pax-planner-defective-experiences.21821
- S11 IKEA METOD planner: https://www.hausbau-forum.de/en/threads/conclusion-ikea-metod-3d-online-planner.20658
- S12 ArtiosCAD StyleMaker: https://www.scribd.com/document/451531435/20-StyleMaker
- S13 FreeCAD, good practices: https://hackaday.com/2025/09/11/freecad-foray-good-practices
- S14 Fusion, parametrics gone awry: https://forums.autodesk.com/t5/fusion-support/help-with-parametrics-gone-awry/m-p/12434627
- S16 Boxes.py review: https://magazine.raspberrypi.com/articles/boxes-py-review
- S17 LightBurn forum, box making software: https://forum.lightburnsoftware.com/t/looking-for-a-better-box-making-software/163424
- S21 Figma forum, auto layout: https://forum.figma.com/ask-the-community-7/are-the-automatic-auto-layout-settings-frustrating-anyone-else-32528
- S22 Golden testing a CAD library: https://fooqux.com/article/5084

**Niet gevonden:** Nederlandse en Duitse handleidingen voor magneten in kartonnage; Japanse spelingen; afstand van een magneet tot de rand (MG6 is een eigen voorstel); een betrouwbare formule voor de houdkracht door papier.
