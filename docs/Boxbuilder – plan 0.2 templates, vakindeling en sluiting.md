# Boxbuilder – plan 0.2: templates, vakindeling en sluiting

26 nov 2026. Basis: de bevestigde ontwerpen O1–O5 en chitsu A, B, C (chat van 26 nov 2026), het regeldocument (H1–H10), het bouwplan 0.1 en update 0.1.1. Alle maten in mm. "H" = hoofdstuk van het regeldocument.

**Status:** de ontwerpen zijn bevestigd. De open punten zijn besloten (hoofdstuk 0). Dit document is het bouwplan voor versie 0.2. Het vervangt de richting "Na 0.1" (0.2 … 0.5) in het bouwplan 0.1.

## 0. Besluiten (26 nov 2026)

| # | Besluit |
| --- | --- |
| C1 | **Eén update (0.2)** met: de nieuwe templates en bouwstenen, de vakindeling, de sluiting, én de functies die eerst voor 0.2 en 0.3 gepland waren: strook rondom, stuk per stuk, print 1:1 over A4 en vrij boetseren (H8). |
| C2 | **Methode "kruis"** (schotten met halve inkeping) komt in 0.2. |
| C3 | **Kleinste vak vmin = 20, verhouding hoogstens 1 : 4** zijn de standaardwaarden. Beide zijn instellingen. |
| C4 | **Schotten slepen** in het diagram en in 3D komt in 0.2. |
| C5 | De ontwerpen O1–O5 en chitsu A, B, C zijn bevestigd, met de interpretaties uit de chat (O4: scharnier K3/K4, naad op de tussenbodem; chitsu B: stofkleppen zonder bord; chitsu C: kopkleppen 0,37 : 0,63). |

**Besluiten bij T0 (26 nov 2026):**

| # | Besluit |
| --- | --- |
| D1 | Kastplaten: de testwaarden in 3.6 gelden letterlijk. Per template staat in H11.3 van welke buitenmaat K1 en K3 uitgaan. |
| D2 | O3 standaard: Li 210, Wi 144,5, Hk 45, Hb 45,5. O4 standaard (uit de testwaarden): Li 170, Wi 130, Hk 45, Hb 80. |
| D3 | Strook rondom: hoogte Ho + t + 2o; test 391 × 100 (niet 115). |
| D4 | Chitsu B: F naar boven; chitsu C: F1 naar beneden. O5-lades hebben een frontplaat tf = t. |

**Niet in 0.2:** lijmfunctie en groepen (H7), uitneembare inzetbakjes, templates "deksel over bak" en "lade/schuifdoos" uit H7 (de bouwsteen lade bestaat wel), papierdikte per soort, schuine hoeken, ongedaan maken, macOS en Linux.

## Legenda (aanvulling)

| Term | Betekenis |
| --- | --- |
| bouwsteen | herbruikbaar deel van een ontwerp: bak, schotten, kast, romp, lade, platenrij, sluiting |
| template | vaste samenstelling van bouwstenen (kraagdoos, O1 … O5, chitsu A, B, C) |
| segment | een vlak van een doos dat vakken kan krijgen (bijv. "bak" van O1, "bak boven" van O4) |
| vakindeling | richting, methode, rijen en vakken van één segment |
| ts | dikte bekleed schot = t + 2p |
| hs | schothoogte |
| vmin | kleinste vakzijde (instelling, standaard 20) |
| vmax | grootste verhouding van een vak (instelling, standaard 4) |
| sl | ladespeling, totaal per richting (standaard 1,0) |
| g | spleet tussen kastplaten (standaard t + 1) |
| uk | uitsteek van de kast aan de zijkanten (standaard 1,5t) |
| c | speling dekselbak over de romp (O3), totaal (standaard 1,0) |
| r | terugligging van de ladefront (O4) |
| Hb, Hk, Hr, Hd | binnenhoogte bak boven, hoogte ladevak, romphoogte, binnenhoogte dekselbak |
| Bi, D, n | binnenbreedte, binnendiepte en aantal lades (O5) |
| Wc, Hc, Tc | inhoudsmaat chitsu met ruimte: breedte, hoogte, dikte |
| K0 … K4 | kastplaten: K0 onderklep, K1 bodemplaat, K2 rug, K3 dekselplaat, K4 bovenklep |
| P1, P2, P3, S1, S2, E, F | chitsu: binnenklep, bodem, buitenklep, wand (lussen), wand (rug), kopwand, kopklep |
| tegel | één A4-pagina van een vel dat op ware grootte (1:1) geprint wordt |

## 1. Uitgangspunten

1. **Eén rekenkern met bouwstenen.** Elke template is een samenstelling van bouwstenen. Een regel staat op één plaats en geldt voor alle templates.
2. **De inhoud of de binnenmaat is de invoer.** De gebruiker voert de maat in die hij nodig heeft. De app rekent alle delen uit.
3. **De bestaande regels blijven geldig.** H1.1 (afronden), H2/H3 (bekleden), H5/H6 (indeling, potloodtekening R1–R8) gelden ook voor de nieuwe delen.
4. **Status "afgeleid / vastgezet"** (B2) geldt ook voor vakmaten en kastmaten. Een vastgezette maat blijft staan als de doos verandert.
5. **De kraagdoos blijft werken.** Oude bestanden (schema 1) openen zonder verlies.
6. **Gebruiksvriendelijk en overzichtelijk.** De gebruiker kiest uit voorbeelden (varianten, templatekaarten) in plaats van een leeg formulier.

## 2. Architectuur

### 2.1 Code

```
src/kern/bouwstenen/  bak.ts, schotten.ts, vakindeling.ts, kast.ts, romp.ts, lade.ts,
                      platenrij.ts (chitsu), sluiting.ts
src/kern/templates/   kraagdoos.ts, o1-vakkenbak.ts, o2-scharnierdoos.ts, o3-clamshell.ts,
                      o4-kabinet.ts, o5-ladekast.ts, chitsu-a.ts, chitsu-b.ts, chitsu-c.ts,
                      index.ts (register: id → parameters, standaard, bereken, segmenten, eigenaars)
src/kern/vrij/        log.ts (H8.1), vertaal.ts (H8.3), eigenaars.ts (H8.2 per template)
src/kern/tegels.ts    print 1:1 over A4 (hoofdstuk 7)
src/teken/vakdiagram.ts   eenvoudig SVG-diagram van een vakindeling (zijbalk en PDF)
src/ui/Templatekeuze.svelte, Vakkenpaneel.svelte, Variantkaart.svelte,
       Onderdelenlijst.svelte, VrijPopup.svelte
```

De bestaande `maten.ts` wordt `templates/kraagdoos.ts`. Hij gebruikt de bouwsteen `bak.ts`.

### 2.2 Datamodel (schema 2)

```ts
type TemplateId = "kraagdoos" | "o1" | "o2" | "o3" | "o4" | "o5" | "chitsuA" | "chitsuB" | "chitsuC";

interface Ontwerp {                           // aanvulling op schema 1
  schema: 2;
  template: TemplateId;
  modus: "parametrisch" | "vrij";
  parameters: Record<string, Parameter>;      // per template andere namen (2.3)
  segmenten?: Record<string, Segment>;        // sleutel = segment-id van de template
  sluiting?: Sluiting;                        // O4 en chitsu
  wijzigingslog?: Wijziging[];                // H8.1, B4
  onderdelen?: Record<string, Onderdeel>;     // B5: alleen uitzonderingen en vrije delen
}

interface Segment { vakindeling?: Vakindeling; schotHoogte?: Parameter; }

interface Vakindeling {
  richting: "lengte" | "breedte";             // richting van de doorlopende schotten
  methode: "doorlopend" | "kruis";            // 4.6
  rijen: Rij[];
}
interface Rij { aandeel: number; vastMm?: number; vakken: Vak[]; }
interface Vak { aandeel: number; vastMm?: number; }

interface Sluiting {
  aantal: "auto" | number;                    // S3
  penLengte: number;                          // S1, standaard 30
  lusPositie?: Parameter;                     // S7: bron "nagemeten" na proefvouw
}
```

Migratie: schema 1 → schema 2 zet `template: "kraagdoos"`. Een test opent het voorbeeld van 0.1.0 en vergelijkt alle maten.

### 2.3 Parameters per template

| Template | Invoer (bron "gebruiker") | Afgeleid (status "afgeleid", vast te zetten) |
| --- | --- | --- |
| kraagdoos | Li, Wi, Hi, u, s | hd |
| O1 vakkenbak | Li, Wi, Hi, segment "bak" | hs |
| O2 scharnierdoos | Li, Wi, Hi, segment "bak" | hs, uk, g |
| O3 clamshell | Li, Wi, Hb, Hk, segment "bak boven" | Hd, c, uk, g |
| O4 kabinet | Li, Wi, Hb, Hk, segment "bak boven", sluiting | naadhoogte, r, uk, g |
| O5 ladekast | Bi, D, n, Hk (gelijk of per lade) | – |
| chitsu A/B/C | inhoud W, H, T (of aantal × dikte) | Wc, Hc, Tc, g, sluiting |

Presets: O1 "pennenbak" (120 × 46 × 72, 1 schot op 78), O2 "speelkaarten" (2 vakken 66 × 92), chitsu "3 × A5 × 5".

### 2.4 Templatekeuze

"Nieuw ontwerp" toont een kaart per template: een kleine isometrische tekening, naam en buitenmaat van de standaard. Eén klik opent de template met de standaardmaten.

## 3. Regels per bouwsteen en template (nieuw H11)

Afronden volgens H1.1: delen ín iets naar beneden op 0,5, delen óm iets naar boven op 0,5. Standaard t = 2, p = 0,2, l = 0,3, sl = 1,0, g = 3, uk = 3.

### 3.1 Bak (bestaat)

A = Li × Wi; B = (Li + 2t) × (Hi + t), 2×; C = Wi × (Hi + t), 2×. Wanden staan om de bodem. Bekleed buiten: Lo = Li + 2t + 2p.

### 3.2 Schotten (uit de vakindeling, hoofdstuk 4)

- ts = t + 2p. hs = Hi − p − 1, naar beneden (H7: schot 1 lager dan de wand; het schot staat op de beklede bodem).
- **Methode "doorlopend":** doorlopende schotten over de netto lengte A, naar beneden, aantal = rijen − 1. Korte schotten per rij: lengte = rijmaat, aantal = vakken in de rij − 1.
- **Methode "kruis"** (4.6): elk schot loopt door. Inkeping breedte ts + 0,3, diepte hs / 2. Schotten in de ene richting ingekeept van boven, in de andere richting van onder.
- Schotpapier = (lengte + 2 × 8) × (2 × hs + t). Flappen van 8 op de wanden. Bij "kruis": papier rond het schot vóór het inkepen; daarna de inkeping door papier en karton snijden.
- Volgorde: bak binnen bekleden → schotten bekleden → doorlopende schotten → korte schotten.

### 3.3 Kast (O2, O3, O4)

- De rug staat óp K1 en ónder K3. K1 en K3 steken t achter de inhoud uit.
- Zonder klep (O2): K1 = K3 = (Lo + 2uk) × (Wo + t + uk). K2 = (Lo + 2uk) × Ho.
- Spleet tussen platen g = t + 1. Linnen in één stuk, omslag 15 (bekleding "kast", 6.1).
- **Algemene regel voor overslaande platen:** een plaat die later sluit, ligt over de rand van de vorige laag. Elke volgende wand is één t hoger; de buitenste klep is één t breder. De app leidt dit af uit het aantal lagen.

### 3.4 Romp met ladevak (O3, O4)

Hr = t + Hk + t + Hb. A en T (tussenbodem) = Li × Wi. Achterwand (Li + 2t) × Hr. Voorwand boven (Li + 2t) × (Hb + t). Zijwanden Wi × Hr, 2×.

### 3.5 Lade (O3, O4, O5)

Vak (karton) B × H × D, bekleed met p.

- Lade buiten (karton) = vak − 2p − sl − 2p, naar beneden.
- Diepte = D − p − 1 − tf − 3p − r, naar beneden. tf = dikte frontplaat (0 als er geen is). r = terugligging (0 als de front gelijk ligt met de voorkant).
- Delen: bodem (L − 2t) × (D − 2t); voor/achter L × H, 2×; zij (D − 2t) × H, 2×; frontplaat L × H (als tf > 0).
- De 1 mm achter vult de gebruiker na passen met een stopstrook ("meet na", A10).
- Trekker: lintje, knop of ring. Als een klep voor de lade sluit: r = dikte van de trekker + 1.

### 3.6 Templates – formules en testwaarden

| Template | Kern van de regel | Testwaarden (standaard) |
| --- | --- | --- |
| O1 | bak + schotten | 225 × 150 × 35 → buiten 229 × 154 × 37; hs = 33,5; lang schot 224,5 × 33,5; kort schot 73,5 × 33,5 (4×) |
| O2 | bak op kast | bak 135 × 92,5 × 24; K1 = K3 = 145,5 × 102; K2 = 145,5 × 26,5; doos 145,5 × 102 × 30,5 |
| O3 | romp op K1; dekselbak met 3 wanden (open aan de rugkant) op K3 valt over de romp tot op K1 | dekselbak binnen = romp buiten + 2p + c; Hd = romp + 0,5 → 216 × 150,5 × 95; G 220 × 97; H 150,5 × 97 (2×); K1 = K3 = 226 × 157,5; K2 = 226 × 97; doos 226 × 157,5 × 101 |
| O4 | romp + kast: K0 onderklep (scharnier aan K1), K4 bovenklep (scharnier aan K3) | K1 = K3 = (Lo + 2uk) × (Wo + 2p + 2t) = 180 × 138,5; K2 = 180 × 129; K0 = 180 × (2t + Hk) = 180 × 49; K4 = 180 × (Hr − K0 − 0,5) = 180 × 79,5; lade zonder frontplaat, r = 4 → 168 × 43, bodem 164 × 122; doos 180 × 138,5 × 133 |
| O5 | zijwanden over de volle hoogte; bodem, legplanken en top tussen de zijwanden; achterwand achter alles | Z = D × (nHk + (n + 1)t) = 125 × 134 (2×); P = Bi × D = 160 × 125 (4×); R = 164 × 134; lade 158 × 40, bodem 154 × 117 (3×); kast 164 × 127 × 134 |
| chitsu A | P1 – S1 – P2 – S2 – P3; kopse kanten open | Wc = W + 2, Hc = H + 2, Tc = T + 1; S1 = Tc + 2t; S2 = Tc + 3t; P3 = Wc + t → 150 × 212 / 20 / 150 / 22 / 152; dicht 154 × 212 × 22; linnen 536 × 242 |
| chitsu B | A + kopwanden E + stofkleppen zonder bord | lengte P1, S1, S2, P3 = Hc + 2t = 216; E = Wc × (Tc + t) = 150 × 18; F = (Wc − 2) × 0,3Hc = 148 × 64; dicht 154 × 216 × 22 |
| chitsu C | B met kopkleppen van bord die samen een volle laag vormen | S1 = Tc + 3t = 22; S2 = Tc + 4t = 24; E = Wc × (Tc + 2t) = 150 × 20; F1 = 0,37Hc = 78; F2 = Hc − F1 − 1 = 133; dicht 154 × 216 × 24 |

**Meldingen:** chitsu: Tc > 0,4 × Wc → "Inhoud te dik voor een chitsu. Kies O2 of O3." O5: Hk < 20 → "Lade te laag." O2/O3: hs > ruimte onder het deksel → "Schot raakt het deksel."

## 4. Vakindeling (nieuw H12)

### 4.1 Doel

De gebruiker kiest snel en overzichtelijk hoe een segment in vakken wordt verdeeld. De app toont varianten in plaats van een leeg formulier. Daarna past de gebruiker de gekozen variant aan met knoppen of door te slepen. Een werkend prototype staat in de chat van 26 nov 2026; dit hoofdstuk beschrijft dezelfde logica.

### 4.2 Constructie

Een vakindeling bestaat uit **doorlopende schotten** in één richting en **korte schotten in delen** per rij (methode O1). Zo bekleedt de gebruiker elk schot apart, zonder inkeping. Elke indeling is: richting + rijen + vakken per rij. Elke rij mag een ander aantal vakken hebben. Bij een regelmatig raster kan de gebruiker kiezen voor "kruis" (4.6).

### 4.3 Regels voor de varianten (generator)

| # | Regel |
| --- | --- |
| V1 | **Invoer:** aantal vakken n (1–24) en de netto binnenmaat van het segment op dat moment: Lb × Wb (na binnenbekleding). ts = t + 2p. |
| V2 | **Kandidaten:** richting ∈ {lengte, breedte} × verdeling van n over r rijen (r ≤ 5, hoogstens 8 vakken per rij) × rijmaat ∈ {gelijk, naar aantal vakken (gelijk oppervlak), gulden snede 1,618 : 1 (alleen bij r = 2)} × vakken ∈ {gelijk, één dubbel vak in de langste rij (alleen als die rij ≥ 3 vakken heeft)}. |
| V3 | **Maat:** rijmaat = (B − (r − 1) ts) × aandeel / som. Vakmaat = (A − (k − 1) ts) × aandeel / som. A = lengte van de doorlopende schotten, B = de andere richting. Vastgezette maten (vastMm) eerst; de rest verdeelt naar aandeel. |
| V4 | **Filter:** elke vakzijde ≥ vmin. Verhouding van elk vak ≤ 1 : vmax. |
| V5 | **Dubbelen weg:** twee kandidaten met dezelfde vakken op dezelfde plaats (na draaien) tellen één keer. |
| V6 | **Keuze van hoogstens 8 varianten:** de eerste is de meest regelmatige (kleinste som van gemiddelde \|ln verhouding\| en ln(Amax / Amin)). Elke volgende variant heeft de grootste afstand tot de al gekozen varianten. Kenmerken: aantal rijen, spreiding van oppervlak, gemiddelde verhouding, aantal verschillende vakmaten, richting. |
| V7 | **Deterministisch:** dezelfde invoer geeft dezelfde varianten in dezelfde volgorde. |
| V8 | **Geen variant mogelijk:** melding "Geen indeling met vakken van minstens {vmin} mm. Kies minder vakken." |

### 4.4 Zijbalk: paneel "Vakken"

1. **Openen:** het paneel verschijnt als de gebruiker een segment kiest: klik in 3D op de bak, of klik in de lijst "Onderdelen". Bij O1 is het segment direct gekozen.
2. **Invulveld "Aantal vakken":** een getal intypen. Na 150 ms verschijnen de varianten. Geen knop nodig.
3. **Varianten:** een raster van eenvoudige diagrammen (2 kolommen). Elk diagram toont de buitenrand van het segment in de echte verhouding en de vakken. Onderschrift: "rijen 3 + 3" of "kolommen 2 + 1". De huidige indeling is altijd de eerste kaart, "Huidig".
4. **Kiezen:** één klik zet de variant in het ontwerp. 3D, stuklijst en uitslagen veranderen direct.
5. **Bewerken** (onder de varianten):
   - een groot diagram met de netto vakmaat in elk vak (mm, op 0,5);
   - per rij: vakken − / + en rijmaat − / + (stap 1 mm, Shift = 5 mm);
   - **schot slepen** in het diagram en in 3D (4.5);
   - knoppen: Rij erbij, Rij weg, Draai, Gelijk verdelen, Terug naar varianten;
   - keuze methode: "doorlopend" of "kruis" (alleen zichtbaar als het raster regelmatig is).
6. **Vastzetten:** een maat die de gebruiker zelf instelt, krijgt de status "vastgezet" (slotje bij de rij of het vak). Klik op het slotje = weer afgeleid. Wijzigt de doos, dan blijven vastgezette maten staan; de rest verdeelt naar aandeel. Past het niet meer, dan geeft de app een melding en noemt hij de rij.
7. **Validatie direct bij de bewerking:** een bewerking die V4 breekt, gaat niet door. De melding zegt welk vak te klein is.
8. **Aantal opnieuw intypen:** nieuwe varianten. "Huidig" blijft de eerste kaart. Zo kan de gebruiker altijd terug.

### 4.5 Schotten slepen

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

### 4.6 Methode "kruis"

- Alleen bij een regelmatig raster: alle rijen hebben hetzelfde aantal vakken en de vakgrenzen liggen in elkaars verlengde. Andere indelingen kunnen niet met "kruis".
- Inkeping: breedte ts + 0,3, diepte hs / 2. **Afwijking van H7** ("t + 0,3"): het schot is al bekleed als het in elkaar schuift (H7: "bekleden vóór het in elkaar schuiven"). H7 wordt aangepast.
- Voordeel: minder delen, stevig raster. Nadeel: het papier moet rond de inkeping netjes gesneden worden. De handleiding toont de inkeping in een inzet (R5).

### 4.7 Segmenten in de templates

| Template | Segment | Standaard |
| --- | --- | --- |
| O1 | bak | 3 + 3 |
| O2 | bak | 2 kolommen (speelkaarten) |
| O3 | bak boven | 1 vak (geen schotten) |
| O4 | bak boven | 2 kolommen, 1 : 2 |
| O5 | elke lade (later) | 1 vak |

De schothoogte is een parameter per segment (standaard Hi − p − 1 of Hb − p − 1).

### 4.8 Uitvoer

Schotten als kartondelen in de stuklijst. Schotpapier in de papierindeling (H5). Een vakdiagram met maten in de handleiding, bij de bouwstap "schotten plaatsen". De volgorde volgt 3.2.

## 5. Sluiting met pen en lus (nieuw H13)

| # | Regel |
| --- | --- |
| S1 | Pen 24–36 (standaard 30, breedte ca. 7, dikte ca. 3). Lipje: linnen band 8 breed. Lus: linnen band 6 breed. |
| S2 | De pen zit aan de klep die als laatste sluit. De lus zit op het vlak waar die klep op valt. De pen ligt evenwijdig aan de rand; de lus staat haaks op de rand. |
| S3 | Rand ≤ 250: 2 sluitingen; > 250: 3. Afstand tot het eind 0,22 × lengte, minstens 30. |
| S4 | Vrije lengte lipje = afstand van de klepkant tot het midden van de lus + 12. Lijmvlak ≥ 25. |
| S5 | Lus: 2 sneden evenwijdig aan de rand, afstand = penbreedte + 3, snedelengte = lusbreedte + 1, hoogte lus = pendikte + 1. |
| S6 | Moment: ná de buitenbekleding, vóór de binnenbekleding. |
| S7 | Eerst proefvouwen om de echte inhoud; daarna klepkant en lus markeren. De lusplaats is een "meet na"-maat (A10). |
| S8 | Volgorde: sneden → lus → pen aan lipje → lipje eerst bij de rand lijmen, sluiten, controleren → heel lijmvlak → vulpapier → binnenpapier → open drogen onder gewicht. |
| S9 | Spanning: dicht ligt het lipje vlak. Corrigeer ±1. |
| S10 | Dozen met een romp: de sluiting maken terwijl de kast plat ligt; proefvouw met de romp los erin; de romp pas vastlijmen na het drogen. |

Toepassing: O4: pen aan K4, lus op K0, 12 onder de naad, vrije lengte 24,5, 45 van de zijkanten. Chitsu: pen aan P3, lus op S1, midden van S1; vrije lengte 24 (A, B) of 25 (C).

In de app is de sluiting een bouwsteen. In de handleiding staat stap S8 op het goede moment (na "buitenbekleding", vóór "binnenbekleding"). In de stuklijst staan pen, lipje en lus.

## 6. Bekleden: nieuwe delen, strook rondom, stuk per stuk

### 6.1 Bekleding "kast" (O2, O3, O4, chitsu)

- Platen op linnen in één stuk, met spleet g tussen de platen en omslag 15 rondom.
- Chitsu B en C: kruisvorm. Twee stukken linnen: één voor de rij P1 … P3, één voor de kolom E – F – P2 – E – F. Overlap 15 op P2 (onder P2 verborgen).
- Binnenbekleding per plaat: plaat − 2 rondom. Over scharnieren: binnenscharnier van linnen, breedte g + 2 × 15.
- Looprichting van linnen en papier evenwijdig aan de scharnieren (A11).

### 6.2 Bekleding van bakken, rompen, lades en dekselbakken

De keuzelogica van H2 geldt (kruis → band + 2 stroken → strook rondom → stuk per stuk). Dekselbak O3 heeft 3 wanden: kruis zonder arm aan de rugkant.

### 6.3 Strook rondom (H2, B7)

- Strook = 2(Lo + Wo) + 5 overlap + 2 overmaat lang, Ho + t + 2o hoog (H2).
- Begin 5 mm om een achterhoek. Einde na drogen precies op dezelfde hoekrib snijden.
- Losse bodem 1 mm kleiner rondom, over de omgevouwen flappen.
- Inkepingen bij de hoeken volgens H3.
- Test: bak 116 × 76 × 68, o = 15 → strook 391 × 100 (D3).

### 6.4 Stuk per stuk (H2)

- Elk vlak los. Elke verticale naad heeft één flap (A13), bij de lange wanden.
- Bodem- en bovenstuk 1 mm kleiner rondom.
- De app meldt deze methode altijd als laatste keuze, met het aantal naden.

### 6.5 Keuzelogica

Stap 5 van H2 werkt nu echt: als kruis en band niet passen, probeert de app strook rondom en daarna stuk per stuk. De melding "past niet" verschijnt alleen als ook stuk per stuk niet past.

## 7. Print 1:1 over A4 (A13)

| # | Regel |
| --- | --- |
| P1 | Schaal 1:1. De PDF-pagina heeft het formaat A4. De printinstructie staat op elke tegel: "Print op werkelijke grootte (100 %)". |
| P2 | Een vel wordt verdeeld in tegels. Bruikbaar per tegel: 190 × 277 (staand) of 277 × 190 (liggend), marge 10. Overlap 10 → stap 180 × 267. De app kiest de oriëntatie met de minste tegels. |
| P3 | Elke tegel: kruisjes op de hoeken van de overlap, tegelcode (rij + kolom, bijv. B2) en pijlen naar de buren. |
| P4 | Op elke tegel staat een controlevierkant van 50 × 50. Meet het na het printen. |
| P5 | Alleen tegels met inhoud worden geprint. Een overzichtspagina toont het tegelraster op het vel. |
| P6 | De lijnen komen uit de potloodtekening (R1–R8). Een maat wordt nooit over een tegelrand verdeeld; het label schuift naar één tegel. |
| P7 | De print 1:1 is een eigen hoofdstuk in de PDF, na de aftekentekeningen. Keuze in het exportvenster: "aftekentekening", "print 1:1" of beide. |

Test: vel 500 × 350 → 3 × 2 tegels staand of 2 × 2 liggend → de app kiest liggend (4 tegels).

## 8. Vrij boetseren (H8) voor alle templates

### 8.1 Wat er komt

- Toggle "vrij boetseren" (H7). Delen verslepen en schalen met pijlen in 3D. Aparte diktegreep (B3).
- Wijzigingslog (H8.1, B4) in het bestand. Vertaalregels H8.3. Pop-up H8.4 met voor/na in 3D.
- Onderdelen alleen opslaan bij uitzondering of vrij (B5).

### 8.2 Eigenaarstabellen voor de nieuwe templates (aanvulling H8.2)

Bepalende delen eerst; volgende delen rekenen mee bij doorvoeren.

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

### 8.3 Testgevallen (aanvulling H8.5)

| # | Handeling in vrij boetseren | Verwacht resultaat |
| --- | --- | --- |
| 19 | O1: schot tussen vak 1 en 2 +10 | vak 1 +10, vak 2 −10; beide vastgezet; andere vakken gelijk |
| 20 | O1: Li +20, vak 1 vastgezet | vak 1 gelijk; de andere vakken van die rij verdelen +20 |
| 21 | O1: nieuw schot over een hele rij | vraag Doorvoeren (vakindeling +1 vak) / Uitzondering (vrij onderdeel) |
| 22 | O1: schot 1 hoger dan de wand | hs vastgezet; waarschuwing hs > Hi − p |
| 23 | O2: alleen K3 3 breder | vraag: Doorvoeren (uk +3, K1 mee) of Uitzondering op K3 |
| 24 | O3: dekselwand 1 lager | Hd vastgezet; waarschuwing Hd < romp + 0,5 |
| 25 | O4: naad 10 hoger | K0 +10, K4 −10; naadhoogte vastgezet |
| 26 | O4: ladefront 2 naar voren | r = 2; waarschuwing r < dikte trekker + 1 |
| 27 | O5: middelste legplank 5 omhoog | lade eronder +5, lade erboven −5; kast gelijk |
| 28 | chitsu A: S1 en S2 3 hoger | T +3; S1, S2 +3; vrije lengte lipje +3 |
| 29 | chitsu B: alleen P3 2 breder | vraag: Uitzondering op P3 (regel 3) |
| 30 | O1 vakindeling via paneel na vrij boetseren (test 19) | vastgezette maten uit test 19 staan in het paneel met slotje |

(Test 27 lezen als: de lade onder de plank wordt 5 hoger, de lade erboven 5 lager; de kasthoogte blijft gelijk.)

### 8.4 Regel voor vakindeling en vrij boetseren

Een schot slepen in het paneel "Vakken" (4.5) is een parametrische bewerking: het verandert vastMm. Een schot slepen in vrij boetseren komt in het log en wordt bij uitschakelen vertaald naar dezelfde vastMm (eigenaarstabel O1). Beide wegen geven hetzelfde ontwerp. Test 30 controleert dit.

## 9. 3D, uitslagen en handleiding

- **3D:** een generieke weergave uit blokken. Elk scharnier heeft een as. Eén schuif "open – dicht" draait alle kleppen in de goede volgorde (chitsu: E → F → S1/P1 → S2/P3). Een lade schuift uit met een eigen schuif. Klik op een segment = paneel "Vakken". Knop "bovenaanzicht" voor slepen (SL9).
- **Uitslagen:** nieuw type "kastbekleding" (6.1). Strook rondom en stuk per stuk (6.3, 6.4).
- **Aftekentekening:** kartondelen zijn rechthoeken. R1–R8 blijven gelden. Gedeelde sneden worden vaker mogelijk (P-platen van O5, K1 = K3).
- **Handleiding:** per template een vaste stappenreeks. De stappen komen uit de bouwstenen: bak bouwen, bak bekleden, schotten, kast bekleden, sluiting (S8), binnenbekleding, romp vastlijmen, lade passen + stopstrook. Vakdiagram bij "schotten plaatsen". Print 1:1 als laatste hoofdstuk (P7).

## 10. Werkplan

Elke stap heeft een testbaar resultaat. Doe de stappen in deze volgorde. Begin elke stap met de tests (rood).

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| T0 | **Regeldocument:** H11 (hoofdstuk 3), H12 (hoofdstuk 4), H13 (hoofdstuk 5); H2/H3 aanvullen met 6.1–6.5; H6 aanvullen met P1–P7; H7 aanpassen (inkeping ts + 0,3; schotten in 0.2); H8.2 en H8.5 aanvullen (hoofdstuk 8); H10 met C1–C5. Bouwplan 0.1: "Na 0.1" verwijst naar dit document. | Regels staan in `docs/`. Elke regel heeft een nummer. |
| T1 | **Datamodel schema 2** + migratie + zod-schema (inclusief wijzigingslog en onderdelen). | Het voorbeeld van 0.1.0 opent, slaat op als schema 2 en geeft dezelfde maten. Een fout bestand geeft een melding. |
| T2 | **Bouwstenen in de kern:** bak, schotten (doorlopend en kruis), kast, romp, lade, platenrij, sluiting. Kraagdoos gebruikt bouwsteen bak. | Alle bestaande tests groen. Tests per bouwsteen met de testwaarden uit 3.6. |
| T3 | **Templates O1 en O2** (+ presets) en **templatekeuze** (2.4). | Testwaarden O1 en O2. Templatekeuze → 3D toont de doos. |
| T4 | **Vakindeling in de kern:** V1–V8, vastzetten, schotten als delen, methode kruis. | n = 6 op O1 (225 × 150) geeft 8 varianten, de eerste is 3 + 3; n = 1 geeft 1 variant; n = 2 op 135 × 92,5 geeft geen dubbelen; geen vak < vmin; zelfde invoer → zelfde uitvoer; een vastgezette rij blijft gelijk bij een andere Li; kruis alleen bij een regelmatig raster; rekentijd n = 24 < 50 ms. |
| T5 | **Paneel "Vakken"** + segment kiezen in 3D en lijst + **schotten slepen** (SL1–SL9). | Playwright: getal typen → varianten; klik → 3D verandert; + / − werkt; slepen verandert twee vakken en zet ze vast; ongeldige bewerking → melding, ontwerp gelijk. Handtest: een indeling instellen kost minder dan 30 s. |
| T6 | **Templates O3, O4, O5.** | Testwaarden uit 3.6. O4: r = 4; K0 + K4 + 0,5 = Hr. |
| T7 | **Chitsu A, B, C + sluiting.** Invoer: inhoud of aantal × dikte. | Testwaarden 3 × A5 × 5. Melding bij te dikke inhoud. Sluiting volgens S3/S4. |
| T8 | **Bekleden:** kastbekleding (6.1), strook rondom (6.3), stuk per stuk (6.4), keuzelogica (6.5). | Test 6.3 (391 × 115). Een vel waarop kruis en band niet passen → strook rondom. Snapshots. |
| T9 | **Print 1:1** (P1–P7). | Test 500 × 350 → 4 tegels liggend. Print één tegel; controlevierkant = 50,0 ± 0,5. |
| T10 | **3D generiek** (scharnieren, open/dicht, lade, bovenaanzicht) en aftekening nieuwe delen. | Snapshots. Vouwproef met een geprinte uitslag van chitsu A. |
| T11 | **Handleiding per template.** | PDF per template opent; geen tekst buiten de pagina; stap "sluiting" staat tussen buiten- en binnenbekleding; vakdiagram bij "schotten plaatsen". |
| T12 | **Vrij boetseren:** eerst de testgevallen 1–30 als automatische tests (H8.6), dan log, vertaalregels, diktegreep en pop-up. | Alle 30 testgevallen groen. Test 30: paneel en vrij boetseren geven hetzelfde ontwerp. |
| T13 | **Release 0.2 + atelierproeven:** O1 met 6 vakken (doorlopend), O1 met kruis, chitsu A, één doos met print 1:1, met alleen de PDF. | Elke afwijking is een issue. Release v0.2.0 met .msi. |

**Risico's:**

- **Schotten lijmen op papier**, niet op karton (afwijking van "karton op karton"). Controleren in de atelierproef van O1.
- **Spleet g = t + 1** is mogelijk te ruim bij dun linnen. Na de eerste chitsu nameten. g blijft een instelling.
- **Generator bij grote n:** grens r ≤ 5, ≤ 8 per rij, n ≤ 24.
- **Omvang van 0.2:** groot. Daarom staat vrij boetseren (T12) als laatste functie. Als de planning schuift, kan T12 als 0.2.x volgen zonder de rest op te houden.
- **Interpretaties (C5):** na de atelierproef bevestigen.

## 11. Opdracht voor Claude Code

```
Lees docs/Boxbuilder – plan 0.2 templates, vakindeling en sluiting.md helemaal,
en ook het regeldocument, het bouwplan 0.1 en update 0.1.1.
Voer T0 t/m T13 uit, in die volgorde.
Begin elke stap met de tests (rood), pas daarna de code aan.
Regels: één rekenkern met bouwstenen; geen regel dubbel in de code.
Elke regel krijgt een verwijzing, bijvoorbeeld: // H11.3: K1 = (Lo + 2uk) × (Wo + t + uk)
De generator voor vakindeling is deterministisch (V7) en heeft geen DOM.
Gebruik de testwaarden uit 3.6, 6.3, 7 en 10 letterlijk.
Commit na elke stap waarin de tests groen zijn. Push na T5, T9 en T13.
Maak na T5 schermafdrukken van het paneel "Vakken" (n = 6 op O1, n = 3 op O2,
een gesleept schot) en zet ze in docs/0.2/.
Werk CHANGELOG.md bij per afgeronde stap.
```
