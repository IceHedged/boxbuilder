# Boxbuilder – plan 0.6: handleidingen per onderdeel, vouwreeksen, grijsbord A5 en templatekeuze

27 nov 2026. Basis: versie 0.5.0, plan 0.5, het regeldocument (H1–H21), de PDF-exports in `boxbuilder.dev/` (Scharnierdoos1, Clamshell1, Clamshell met lade1, Vakkenbak1, Vakkenbak – Pennenbak2, Kabinet, Ladekast1, Chitsu1/2, Bakkentoren1, D2, D3, D4, D6, Veelhoekbak) en de feedback van 27 nov. Alle maten in mm. "H" = hoofdstuk van het regeldocument.

**Doel van 0.6:**

1. Elke bekleedstap toont met ten minste 3 kleine tekeningen hoe het vel papier vouwt en lijmt (vouwreeks). De tekeningen komen uit de echte uitslag.
2. Elk onderdeel (bak, deksel, dekselbak, lade, romp, kast, kap) wordt eerst los gebouwd, los bekleed en los getekend. Daarna volgt een aparte stap "samenvoegen".
3. Elke tekening toont het juiste aanzicht: binnen bekleden = binnenkant zichtbaar; deksel binnen = deksel omgedraaid; open = echt open.
4. Eén vaste bouwvolgorde voor scharnieren, lussen, pennen en lusjes (regel BV).
5. Correcties per template (hoofdstuk 6).
6. Grijsbord in vellen A5 (of A4), met een eigen formaat.
7. Templatekeuze: nieuwe namen en een korte animatie bij hover.
8. Eén consistente terminologie (skelet, romp, kast).
9. Geen raster meer in de PDF.

Alles komt in één versie: 0.6.0.

## 0. Besluiten

| # | Besluit | Status |
| --- | --- | --- |
| N11 | **Vouwreeks**: elke bekleedstap krijgt ten minste 3 inzetten (a, b, c …) uit de echte uitslag (hoofdstuk 3). | bevestigd |
| N12 | **Onderdelen eerst los** (BV1). Elk onderdeel krijgt eigen pagina's. Samenvoegen is een eigen stap. | bevestigd |
| N13 | **Bouwvolgorde** per onderdeel: skelet → scharnieren onder papier → buiten bekleden → binnenscharnieren → lusjes, lussen en pennen → binnen bekleden → samenvoegen (BV2–BV5). | bevestigd |
| N14 | **Frontplaat van een lade** (LF) wordt optioneel, **standaard uit**. Schakelaar "Frontplaat" per lade. Besluit D4 (O5: tf = t) vervalt. | bevestigd 27 nov |
| N15 | **D7 kopkappen raken elkaar in het midden** als ze dicht zijn. De middenklep blijft. Openen: elke kap schuift ≥ Lm/2 + 5 naar buiten, of gaat eraf (hoofdstuk 6.12). | bevestigd 27 nov |
| N16 | **Bakkentoren in de algemene generator.** De uitzondering in HL1 vervalt. "Diagonaal open" = basis/D1, "vierkant open" = preset D5. | bevestigd 27 nov (naam D5) |
| N17 | **Grijsbord**: standaard vellen A5; A4 als een deel niet op A5 past; eigen formaten in te voeren (hoofdstuk 7). | bevestigd |
| N18 | **Terminologie**: skelet (toestand), romp (behuizing met ladevak), kast (platen op linnen). "Karkas" en "korpus" vervallen (hoofdstuk 9). Engels: frame, body, case. | bevestigd 27 nov |
| N19 | **Templatekeuze**: 19 kaarten met de namen uit hoofdstuk 8; animatie één keer bij hover. | bevestigd |
| N21 | **Looprichting** van de standaardvellen A5 en A4: langs de lange zijde. | bevestigd 27 nov |
| N22 | **Chitsu met sierpapier buiten**: linnen scharnierstroken over elke spleet, vóór het sierpapier (BV5); daarna het sierpapier (hoofdstuk 6.8). | bevestigd 27 nov |
| N20 | **Code op elk vlak**: elk kartondeel toont zijn code (K3, A, B …) klein op zijn grootste zichtbare zijde, in elke bouw-, scharnier- en samenvoegstap. | bevestigd |

## 1. Huidige stand (0.5.0) en oorzaken

Ik heb de PDF's en de code bekeken. De oorzaken zitten vooral in de opbouw van `src/kern/handleiding.ts`.

| Probleem (feedback) | Oorzaak in de code |
| --- | --- |
| Bekleedstap toont één uitslag ("a. Uitslag P1"), geen vouwvolgorde. | `stapPaginaH20` (`teken/handleiding.ts`, r. 674) tekent alleen `vlak.detail` (de contour). De kraagdoos heeft een eigen route met `hoekuitsnede(fase 0/1/2)`; de templates gebruiken die niet. |
| Elke stap heet "Deksel lijmen" (O1, veelhoekbak); het aanzicht verandert niet. | De kop komt uit `tstap.<id>.kop`. Eén `StapId` (`dekselBouwen`) geeft 3 pagina's (bouw, buiten, binnen) met dezelfde kop. De camera is altijd dezelfde vaste isometrie van boven. |
| Binnen bekleden toont de dichte buitenkant (O3a, O3). | `open` is alleen waar voor `kastBekleden`, `binnenlinnen`, `kastBinnen`, `sluiting` (const `OPEN`). Een bakstap toont de doos in de gesloten stand van het geheel. |
| Lade onzichtbaar in de clamshell met lade (stap 10–15 tonen dezelfde dichte doos). | Elke stap tekent de blokken van het hele model (`handleidingBlokken(r)`) op hun eindplaats. Er is geen begrip "onderdeel apart". |
| Bovenklep clamshell open fout; D2-deuren en D3 open fout op het voorblad. | Het voorblad gebruikt `blokkenInStand(…, 1)` met andere scharnierassen of standen dan de 3D-weergave (`drie-d/weergave.ts`). Twee bronnen voor "open". |
| Dekselplaat K3 van de scharnierdoos is een dik blok. | Waarschijnlijk wisselen dikte en hoogte bij de draaiing in `blokkenInStand` (of K3 krijgt de wandhoogte als dikte). Claude Code controleert dit eerst met een test. |
| Lusje na het bekleden van de hele lade (binnen + buiten). | `handleidingStappen` zet de lusjestap ná `laatsteLade` (= `ladeBekleden`, inclusief binnen). |
| Scharnieren te laat (D4, chitsu met sierpapier, kabinet). | `REEKS` zet `scharnierMaken` ná de bekleding; restscharnieren gaan naar het einde ("vóór Klaar"). |
| Buitenbekleding chitsu met sierpapier ontbreekt. | De bekleedstap volgt alleen `kast.buiten` als linnen. Met sierpapier op de buitenkant ontbreekt een stap (Claude Code bevestigt de precieze oorzaak met een test, hoofdstuk 6.7). |
| Lade met "twee voorwanden" (3D en PDF). | O5: tf = t (besluit D4): voor/achter LV (2×) plus frontplaat LF. Zie N14. |
| Raster op elke pagina in Edge. | Niet zichtbaar met poppler, cairo of pdfium (de motor van Edge). Zie hoofdstuk 10. |
| Grijsbord op één vel 1000 × 700. | `kartonindeling.ts` gebruikt één groot vel. |

## 2. Onderdelen en tafereel per stap (aanvulling H20)

### 2.1 Onderdelen in de kern

Nieuw in `TemplateResultaat`:

```ts
interface Onderdeel {
  id: string;            // "bak", "deksel", "dekselbak", "romp", "kast", "lade", "kap.links" …
  soort: "bak" | "deksel" | "dekselbak" | "romp" | "kast" | "lade" | "kap" | "helft" | "deur" | "schaal" | "kraag" | "schotten";
  blokken: string[];     // blok-ids van dit onderdeel (ook sluiting, lusje, scharnierstrook)
  scharnieren: string[]; // linnen scharnieren binnen dit onderdeel
  plaats: Matrix4;       // van het eigen assenstelsel naar de plaats in het geheel (dicht)
  herhaling?: number;    // n lades, n bakken (HL8)
  na?: string[];         // onderdelen die eerst klaar moeten zijn (bijv. lade na romp voor het passen)
}
onderdelen: Onderdeel[];
samenvoegingen: { id: string; delen: string[]; verbinding: "lijm" | "linnen" | "schuif" | "inzet"; scharnieren: string[] }[];
```

| # | Regel |
| --- | --- |
| OD1 | Elke template levert zijn onderdelen. Elk blok hoort bij precies één onderdeel. Test: geen blok zonder onderdeel, geen blok in twee onderdelen. |
| OD2 | Een onderdeel wordt in zijn **eigen assenstelsel** getekend: de bodem op de tafel, de opening naar boven, los van de rest. |
| OD3 | Een **samenvoegstap** toont de betrokken onderdelen, het nieuwe onderdeel in de accentkleur, met een pijl van de losse plaats naar de eindplaats (verschoven met 40 % van zijn maat). |
| OD4 | De onderdelen per template staan in tabel 6. Claude Code vult de tabel aan als een template meer onderdelen heeft. |

### 2.2 Aanzicht van een stap

Nieuw veld `aanzicht` in `HStap`:

```ts
aanzicht: {
  onderdelen: string[];                  // wat de tekening toont
  stand: Record<string, number>;         // scharnier-id → 0 (dicht) … 1 (open); lade-id → uitschuif 0 … 1
  kijk: "boven-voor-rechts" | "boven-voor-links" | "boven-achter-rechts" | "boven-achter-links"
      | "onder-voor-rechts" | "onder-voor-links";
  omgedraaid: boolean;                   // onderdeel 180° om de lengteas (deksel binnen)
  doorsnede?: { as: "x" | "z"; waarde: number }; // optioneel: wand weggesneden om binnen te tonen
}
```

| # | Regel |
| --- | --- |
| AZ1 | **Kijkhoek automatisch**: kies uit de 6 kijkhoeken de hoek met het grootste zichtbare oppervlak van de blokzijden van het vlak (of van de nieuwe delen). Test: het vlak van de stap is voor ≥ 40 % van zijn oppervlak zichtbaar. |
| AZ2 | **Binnen bekleden**: het onderdeel staat open (alle eigen scharnieren op 1, lades 60 % uit). Kijk van boven in de bak. Is het vlak dan nog < 40 % zichtbaar: gebruik een doorsnede door de voorste wand. |
| AZ3 | **Deksel en klep binnen**: `omgedraaid = true`. De binnenkant ligt boven. De kop zegt "Deksel binnen bekleden (omgedraaid)". |
| AZ4 | **Open = één bron.** Voorblad, handleiding en 3D gebruiken dezelfde functie `standVan(r, t)` met dezelfde scharnierassen en dezelfde hoeken. Test (OS1): voor elke template zijn de blokcoördinaten van het voorblad "open" gelijk aan die van de 3D-weergave met de schuif op 1 (tolerantie 0,01). |
| AZ5 | **Unieke kop per stap**: kop = stapsoort + onderdeel + vlak, bijv. "Deksel bouwen", "Deksel buiten bekleden", "Deksel binnen bekleden". Test: twee stappen hebben nooit dezelfde kop, behalve bij herhaling (HL8). |
| AZ6 | **Code op het vlak** (N20): elk kartondeel in een bouw-, scharnier- of samenvoegstap toont zijn code op zijn grootste zichtbare zijde, geprojecteerd in het vlak (affiene matrix van die zijde). Letter ≥ 1,6 mm; geen code als de zijde < 8 mm is. De code staat ook in de bekleedstap op het skelet (grijs). |
| AZ7 | **Dunne platen blijven dun.** Een plaat heeft altijd dikte t, ook na draaien. Test: voor elke plaat K0–K4, P1–P3, S1, S2, E, F is de kleinste blokmaat = t in elke stand. |

## 3. Vouwreeks per bekledingsvlak (nieuw H22)

### 3.1 Regels

| # | Regel |
| --- | --- |
| VR1 | Elke bekleedstap krijgt een **vouwreeks**: ten minste 3 inzetten (a, b, c, …, hoogstens 6), in een kolom rechts van de hoofdtekening, zoals stap 5 van de kraagdoos. |
| VR2 | **Waarheidsgetrouw**: de inzetten gebruiken de contour, de vouwlijnen, de inkepingen en de hoekmarges van de echte uitslag (dezelfde P-code als de printpagina). Geen schema of vaste figuur. |
| VR3 | Elke inzet toont: het skelet (grijs, met codes), het papier in de kleur van zijn paletrol, de vouwen van die fase met een pijl (draairichting), lijmvlakken gearceerd. Al gevouwen papier blijft zichtbaar. |
| VR4 | **Vellen in delen**: is het papier gesplitst (vel te klein, eigen papierformaat), dan toont de reeks elk deel en de naad of overlap als eigen fase ("c. tweede deel, 15 over het eerste"). |
| VR5 | Onder elke inzet één korte regel tekst (≤ 12 woorden), uit i18n. |
| VR6 | Test: elk `VlakType` (H15.3) heeft een fasedefinitie; elke bekleedstap van elke template heeft ≥ 3 fases; elke fase verandert ten minste één vouw of één deel. |

### 3.2 Kern

Nieuw: `src/kern/bekleding/vouwreeks.ts`.

1. Lees de uitslag van het vlak als een **boom van panelen**: elk paneel is een polygoon; elke vouwlijn is een rand tussen twee panelen. De wortel is het **lijmbasispaneel** (het paneel dat eerst op het karton gaat, bijv. de bodem).
2. Elk paneel krijgt een doelhoek (90° voor een wand, 180° voor een omslag) en een fase (tabel 3.3).
3. `vouwreeks(vlak, uitslag, skelet): VouwFase[]`. Elke fase geeft de 3D-polygonen van het papier na die fase. Starre vouw om de vouwlijn (rotatiematrix om de lijn).
4. `teken/vouwreeks.ts` tekent elke fase in de isometrie van de stap (AZ1), schaal per inzet.

### 3.3 Fases per vlaktype

Claude Code controleert deze lijst tegen H15.3 en vult aan. Elk type heeft ten minste 3 fases.

| Vlaktype | Fases |
| --- | --- |
| kruis (bak buiten) | a. papier plat, bodem van het skelet erop · b. lange wanden omhoog, flappen om de hoek · c. korte wanden omhoog, over de flappen · d. omslag naar binnen |
| strook rondom | a. strook plat, beginlijn gemarkeerd · b. skelet rollen: wand 1 en 2 op de strook · c. rondom tot de overlap · d. onder inkepen en omslaan op de bodem · e. boven omslaan naar binnen |
| stuk per stuk | a. bodem · b. lange wanden met hoekflappen · c. korte wanden over de flappen · d. omslag |
| plaat (rechthoek, met omslag) | a. papier plat, plaat erop · b. hoeken afknippen met hoekmarge · c. lange zijden om · d. korte zijden om, hoekvouw ingestopt |
| kast / platenrij op linnen | a. platen op het linnen, spleten g · b. hoeken 45° met hm (N10) · c. omslag lange zijden · d. omslag korte zijden |
| binnen (spiegel − 2) | a. vel ingelijmd · b. bodem of eerste wand plaatsen · c. de andere wanden in de volgorde van H15.4 |
| polygoon (bodem, deksel veelhoek) | a. papier plat, plaat erop · b. inkepingen op de bissectrice tot t van het hoekpunt (BK4) · c. elke tweede zijde om · d. de andere zijden om |
| schuine rand (deellijn, BK4) | a. papier plat · b. vouw langs de schuine rand · c. omslag |
| scharnierstrook (linnen) | a. strook gelijmd op plaat 1 · b. over de spleet op plaat 2 · c. scharnier proefvouwen |

### 3.4 Tests

- Snapshot vouwreeks kraagdoos (P1 kruis): gelijk aan de huidige inzetten a, b, c in kraagdoos stap 5 (plus d. omslag).
- O2: kast buiten (linnen, P2): 4 fases; hoekknip op 45° met hm = 3,5 (t = 2).
- Veelhoekbak 8-hoek: strook buiten 425,9 lang, 5 fases, 8 V-inkepingen boven en onder zichtbaar.
- Een vel dat in 2 delen gesplitst is: de reeks heeft een fase "naad".

## 4. Bouwvolgorde (nieuwe regel BV, aanvulling H20)

| # | Regel |
| --- | --- |
| BV1 | **Onderdelen eerst los.** Elk onderdeel wordt volledig gebouwd, bekleed en getekend (OD2) voordat het in een samenvoegstap aan het geheel komt. Voorbeelden: clamshell met lade = romp → dekselbak → kast → romp en dekselbak op de kast (linnen scharnier) → lade → lade passen. Ladekast = romp → lades → lades passen. |
| BV2 | **Volgorde per onderdeel:** 1. skelet lijmen · 2. scharnieren die onder sierpapier liggen · 3. buiten bekleden · 4. binnenscharnieren · 5. lusjes, lussen, lipjes en pennen · 6. binnen bekleden · 7. samenvoegen. |
| BV3 | **Lusje van een lade:** gleuf (6 + 1) in de voorwand van het skelet (stap 1) → buiten bekleden, papier bij de gleuf insnijden en naar binnen vouwen → lusje door de gleuf, uiteinden 15 binnen verlijmd → binnen bekleden (het papier dekt de uiteinden). Vervangt LT4 en de plaats van de lusjestap in `handleiding.ts`. |
| BV4 | **Lus en lipje van een sluiting:** zelfde logica: ná buiten bekleden, vóór binnen bekleden. De uiteinden liggen onder het binnenpapier (S8). |
| BV5 | **Scharnieren onder sierpapier:** het linnen komt vóór het sierpapier. Het sierpapier loopt over het scharnier; de handleiding toont de snede of de vouw van het papier op de spleet. Binnenscharnieren komen ná buiten bekleden en vóór binnen bekleden. |
| BV6 | **Volgordetest** (naast HL9): voor elk onderdeel en elk paar stappen geldt BV2. Voor elk lusje, elke lus en elk binnenscharnier: index(buiten bekleden) < index(item) < index(binnen bekleden). Voor elk scharnier onder sierpapier: index(scharnier) < index(buiten bekleden). De test noemt elke fout. |
| BV7 | `REEKS` in `kern/templates/stappen.ts` vervalt. De reeks volgt uit de onderdelen (tabel 6), BV2 en de samenvoegingen. Een template geeft alleen de volgorde van zijn onderdelen en samenvoegingen op. |

Bron voor BV3: in cartonnage maakt men eerst het lint aan het front vast en lijmt men daarna pas de binnenbekleding van de lade ([ink drawers, trueelena](https://git.trueelena.org/crafts/craft_patterns/tree/source/bookbinding/cartonnage/ink_drawers/index.rst?h=inks)); ook bij een deksel gaat het lint door het gat, de uiteinden worden plat verlijmd en pas daarna komt de binnenplaat ([Lineco-instructie](https://www.lineco.com/pub/media/resources/BBHK130INST.pdf)).

## 5. Pagina-opbouw van de handleiding (aanvulling HL10)

Volgorde: voorblad → snijoverzicht grijsbord (met vel A5/A4) → per onderdeel (in de volgorde van BV1): bouw-, scharnier-, bekleed- en lusjestappen → samenvoegstappen → Klaar (dicht en open) → aftekentekeningen grijsbord, **één pagina per vel** → papier → linnen → print 1:1.

- Elk onderdeel begint op een nieuwe pagina met een kleine tussenkop ("Onderdeel: Lade (× 3)") en een kleine tekening van het onderdeel los.
- Het voorblad toont dicht en open (AZ4). Bij lades: open = lades 60 % uit. Bij D7: kappen uit, klep open.

## 6. Correcties per template

Onderdelen per template (OD4) en de specifieke punten. Elk punt krijgt een test.

### 6.1 Doosje met kraag

- Onderdelen: bak, kraag, deksel. Blijft de norm. De vouwreeks (VR) vervangt de huidige vaste inzetten; het resultaat moet gelijk blijven (snapshot).

### 6.2 Vakkenbak en Pennenbak (O1, preset pennenbak)

- Onderdelen: bak, schotten, deksel (als "Heeft deksel" aan).
- Het deksel krijgt **eigen pagina's**: "Deksel bouwen" (los, op de tafel), "Deksel buiten bekleden" (vouwreeks), "Deksel binnen bekleden" (omgedraaid, AZ3). Daarna "Deksel passen" (samenvoegen: deksel boven de bak met pijl).
- Test: geen twee stappen met de kop "Deksel lijmen" (AZ5); de binnenstap heeft `omgedraaid = true`.

### 6.3 Scharnierdoos (O2)

- Onderdelen: bak, kast (K1, K2, K3), schotten.
- K3 is een **dunne plaat** (AZ7). Test eerst: blokmaten van K3 in stand 0 en 1.
- **Scharnier in 2 of meer tekeningen**, elk met de codes op de platen (AZ6) en de maat van de strook:
  a. buitenlinnen: K1, K2, K3 op het linnen, spleet g tussen de platen;
  b. binnenscharnier K1–K2: strook over de spleet, 15 op elke plaat;
  c. binnenscharnier K2–K3: idem.
- Volgorde (BV2): kast buiten (linnen) → binnenscharnieren → kast binnen → bak op de kast.

### 6.4 Clamshell (O3a)

- Onderdelen: binnenbak, buitenbak, kast.
- Binnenbak en buitenbak: elk los, binnen bekleden toont de binnenkant (AZ2). De bakken hebben 3 wanden; de open rugzijde naar de kijker als dat het meeste binnenvlak toont.
- **Bovenklep open**: de vorm moet gelijk zijn aan de 3D-weergave (AZ4, test OS1). Controleer as en draaipunt van K3 met de buitenbak.

### 6.5 Clamshell met lade (O3)

- Onderdelen: romp, dekselbak, kast, lade (× n).
- Volgorde (BV1): romp bouwen en bekleden → **dekselbak apart** bouwen, buiten en binnen bekleden → kast (linnen, binnenscharnieren) → romp op K1 en dekselbak op K3 (samenvoegen, met **linnen scharnier** in een heldere tekening) → **lade apart** (skelet, buiten, lusje, binnen) → lade passen (lade half in de romp, kast open).
- Bovenklep open: test OS1.

### 6.6 Kabinet (O4)

- Onderdelen: romp (bak boven + ladevak), kast (K0, K1, K2, L-deksel K3 + K4), lade.
- Volgorde (BV5): **eerst alle scharnieren** (K2–K3 rug, K1–K0, hoek K3–K4 binnen) → **dan de hele buitenkant** bekleden. Elk vlak in zijn eigen paletkleur: in de PDF van 27 nov heeft de klep buiten en de buitenkant van de binnenste bak een ander sierpapier; elk krijgt zijn eigen bekleedstap en vouwreeks.
- **Sluiting**: eigen stap met tekening: pen aan K4 met lipje, lus op K0, sneden en maten (HL7), ná buiten en vóór binnen (BV4).
- **Lade**: los getekend (BV1), lusje volgens BV3, daarna lade passen (K0 open, lade half uit).

### 6.7 Ladekast (O5)

- Onderdelen: romp (was korpus), lade (× n).
- **Frontplaat (N14)**: schakelaar "Frontplaat" in het paneel Lade, standaard uit. Uit: tf = 0, geen LF in stuklijst, 3D, PDF en vlak `lade.front` vervalt. Aan: zoals nu (tf = t). Migratie: bestanden van 0.5 met O5 houden de frontplaat (aan) en tonen een melding.
- 3D: zonder frontplaat heeft de lade één voorwand. Test: lade O5 standaard heeft 4 wanden en geen LF.
- Voorblad open: lades 60 % uit (nu dicht).
- Lusje: BV3.

### 6.8 Chitsu A, B, C

- Onderdelen: kast (platenrij), bij B en C ook de kopkleppen in de kruisvorm.
- **Buitenbekleding met sierpapier**: als `kast.buiten` een andere rol dan Linnen heeft, komen de stappen: platen op het papier (of linnen scharnierstroken + sierpapier, zie hieronder) → hoeken 45° → omslag. Elk met vouwreeks.
- Volgorde (BV2): buiten bekleden → binnenlinnen (scharnieren op S1, S2, E) → sluiting (pennen, lussen) → binnen bekleden.
- **Constructie met sierpapier buiten (N22):** een buitenscharnierstrook van linnen over elke spleet (BV5: vóór het sierpapier). Strookbreedte = g + 2 × 15, lengte = plaatlengte. Daarna het sierpapier over de platen en de stroken. Claude Code kiest papier in één stuk of per plaat volgens H2 (keuzevolgorde) en legt de regel vast in H11.7. Volgt een maat niet uit de regels: stop en meld in H10.
- Test: chitsu A met Sierpapier 1 op `kast.buiten` heeft een bekleedstap met ≥ 3 fases, en BV6 is groen.

### 6.9 Bakkentoren – diagonaal open (basis/D1) en – vierkant open (D5)

- De bakkentoren gaat naar de algemene generator (N16). De oude PDF-route (`pdf/bakkentoren.ts`, `teken/bakkentoren.ts`) vervalt na de test.
- Onderdelen: helft A, helft B, bak (× n), deksel (D5).
- Volgorde: helften skelet → scharnier (linnen over de volle hoogte, BV5) → helften buiten → bakken los (skelet, buiten, binnen) → bakken verlijmen per laag → helften binnen → sluiting of deksel.
- Controleer eerst: verschillen de basis en preset D1? Zo ja: stop en meld welke naam "diagonaal open" krijgt.

### 6.10 Ladekast met diagonale deuren (D2)

- Onderdelen: romp (O5), deur links, deur rechts, middendriehoeken, lade (× n).
- **Deuren open op het voorblad**: test OS1. De deuren draaien om de achterste verticale ribben (H18.1).
- Scharnieren (BV5), lusjes (BV3), lades los (BV1).

### 6.11 Kubus – diagonale klep (D3), Vleugelkubus (D4), Molenwiek (D6)

- D3: open render op het voorblad volgens OS1. Onderdelen: bak, klep (deksel), kraag.
- D4: scharnieren vóór de buitenbekleding van de schalen (BV5). Onderdelen: middenbak, schaal (× 2), sluiting.
- D6: onderdelen: romp (koker met kruisschot), lade (× 4). Lades eerst los bouwen en bekleden, lusje volgens BV3, daarna plaatsen.

### 6.12 Middenklep met kopkappen (D7, N15)

Nieuwe maat van de kap (langs de lengte L). De kappen raken elkaar in het midden als ze dicht zijn.

- Kap binnen (doorsnede) blijft: doos buiten + 2p + 1.
- Kap binnenlengte ek = Lo/2 + 0,5 (0,5 speling tussen het eind van de doos en de kopse plaat).
- Kap buitenlengte e = ek + t + 2p (kopse plaat met bekleding).
- Dicht: de voorranden van de kappen raken (naad 0) op Lo/2 + 0,5 + t + 2p van elk eind van de doos buiten.
- Middenklep: Lm en vaste bovenplaat blijven (H18.5). De kappen dekken nu de hele klep.
- Openen: schuif "kappen" van 0 tot Lm/2 + 5 (of "eraf"). Grens: overlap van de kap op de doos na schuiven ≥ 20; anders een melding.
- Uitsparing: de twee halve cirkels vormen samen één greep in het midden (blijft optioneel, standaard aan).
- Testgeval (t = 2, p = 0,2; doos binnen 220 × 110 × 50 → Lo 224, Lm 108): ek = 112,5; e = 114,9; schuif open = 59; overlap na schuiven = 112,5 − 59 = 53,5 ≥ 20.
- KB: klep botst bij kappen < Lm/2 + 5; klep vrij daarboven.
- Opdracht: controleer met `img/box7.jpg` en H18.5. Volgt een waarde niet uit de regels: stop en meld in H10.

### 6.13 Veelhoekbak

Fouten in `Veelhoekbak.pdf` (27 nov):

- Stap 6 "Kraag plaatsen": één kraagwand staat buiten en onder de bak. Controleer de draaiing van de kraagwanden (hoek 360°/n per wand) in de handleiding tegen de 3D-weergave.
- Stap 6 en 7 hebben dezelfde kop; stap 8, 9 en 10 heten alle drie "Deksel lijmen" (AZ5).
- Stap 4 en 5 "Bak binnen bekleden" (twee vlakken, binnen en binnenbodem): unieke kop (AZ5).
- De hoeken van de strook tonen een spleet in het skelet; dat klopt (g = 1,66), maar de bekleedstap moet de strook óver de spleet tonen (vouwreeks, strook rondom).
- Onderdelen: bak, kraag, deksel. Deksel los en omgedraaid voor binnen (AZ3).

### 6.14 Tabel onderdelen

| Template | Onderdelen (volgorde BV1) | Samenvoegen |
| --- | --- | --- |
| Doosje met kraag | bak, kraag, deksel | kraag in bak (lijm), deksel passen |
| Vakkenbak, Pennenbak | bak, schotten, deksel | schotten plaatsen, deksel passen |
| Scharnierdoos | bak, kast, schotten | bak op kast (lijm), schotten |
| Clamshell | binnenbak, buitenbak, kast | binnenbak op K1, buitenbak op K3 |
| Clamshell met lade | romp, dekselbak, kast, lade × n | romp op K1, dekselbak op K3, lade passen |
| Kabinet | romp, kast, lade | romp op K1 (S10: na drogen sluiting), lade passen |
| Ladekast | romp, lade × n | lades passen |
| Chitsu A/B/C | kast | – |
| Bakkentoren (2×) | helft A, helft B, bak × n, (deksel) | bakken verlijmen, deksel passen |
| D2 | romp, deur × 2, middendriehoek, lade × n | deuren op romp (linnen), lades passen |
| D3 | bak, klep, kraag | klep (linnen), kraag |
| D4 | middenbak, schaal × 2 | schalen (linnen), sluiting |
| D6 | romp (koker), lade × 4 | lades passen |
| D7 | binnendoos (met klep), kap × 2 | klep (linnen), kappen schuiven |
| Veelhoekbak | bak, (kraag), (deksel) | kraag, deksel passen |

## 7. Grijsbord in vellen (nieuw H23)

| # | Regel |
| --- | --- |
| GB1 | Standaard: vellen **A5, 148 × 210**. Een deel dat niet op A5 past (in geen van beide richtingen, met snijmarge en looprichting), gaat op **A4, 210 × 297**. Past een deel niet op A4: melding "Groter vel nodig voor <code>" en een vel op maat (het grootste formaat uit GB2, anders de kleinste rechthoek). |
| GB2 | Paneel **"Grijsbord"** (bij de stuklijst): lijst van beschikbare formaten, standaard A5 en A4. Knop "Formaat toevoegen": breedte × hoogte, naam, looprichting (standaard: langs de lange zijde), optioneel een aantal op voorraad. De lijst staat in de app-instellingen; het ontwerp bewaart de gekozen lijst (zo opent een bestand altijd met dezelfde indeling). |
| GB3 | Indeling: `kartonindeling.ts` wordt een indeling over **meer vellen**. Doel 1: zo weinig mogelijk vellen; doel 2: kleine vellen eerst. Guillotine-sneden (rechte doorlopende sneden), looprichting volgens H5. Delen met dezelfde maat liggen bij elkaar. |
| GB4 | PDF: elk vel krijgt een eigen aftekenpagina "Grijsbord – vel 2 van 5 (A5, 148 × 210)", 1:1 als het op de pagina past. Het snijoverzicht krijgt een kolom "Vel". Het voorblad toont "Grijsbord: 4 × A5, 1 × A4, dikte t". |
| GB5 | Tests: kraagdoos standaard → aantal vellen en indeling (snapshot); een deel 200 × 160 gaat op A4; een deel 320 × 220 geeft de melding; met een eigen formaat 500 × 350 komt alles op één vel. |

## 8. Templatekeuze

### 8.1 Namen

De kaarten en de PDF-titels gebruiken deze namen (i18n `template.*` en `preset.*`; Engels in `en.json`):

| # | Naam | Template / preset |
| --- | --- | --- |
| 1 | Doosje met kraag | kraagdoos |
| 2 | Vakkenbak | o1 |
| 3 | Pennenbak | o1 + preset pennenbak |
| 4 | Scharnierdoos | o2 |
| 5 | Clamshell | o3a |
| 6 | Clamshell met lade | o3 |
| 7 | Kabinet | o4 |
| 8 | Ladekast | o5 |
| 9 | Chitsu A | chitsu + A |
| 10 | Chitsu B – kleppen symmetrisch | chitsu + B |
| 11 | Chitsu C – kleppen asymmetrisch | chitsu + C |
| 12 | Bakkentoren – diagonaal open | bakkentoren (basis/D1, zie 6.9) |
| 13 | Bakkentoren – vierkant open | bakkentoren + D5 |
| 14 | Ladekast met diagonale deuren | d2 |
| 15 | Kubus – diagonale klep | d3 |
| 16 | Vleugelkubus | d4 |
| 17 | Molenwiek | d6 |
| 18 | Middenklep met kopkappen | d7 |
| 19 | Veelhoekbak | veelhoek |

- Spelling: "asymmetrisch" (met één s aan het begin en "mm"); "Ladekast" met hoofdletter; overal een kastlijn (–) tussen naam en variant.
- Codes (O1, D2 …) verdwijnen uit de zichtbare namen. In de code blijven de ids.
- Andere presets (bijv. Speelkaarten) blijven te kiezen in het paneel van de template.

### 8.2 Animatie bij hover

| # | Regel |
| --- | --- |
| TK1 | Bij hover (muis of focus met toetsenbord) speelt de kaart **één keer** de beweging: dicht → open (0,8 s), 0,4 s stil, open → dicht (0,8 s). Geen lus. Een nieuwe hover speelt opnieuw. |
| TK2 | Beweging uit de kern (`standVan(r, t)`, AZ4): deksels gaan omhoog, kleppen en deuren draaien, lades schuiven 60 % uit, D7: eerst kappen uit, dan klep open; bakkentoren: helften draaien. |
| TK3 | Techniek: SVG-frames (24 per beweging) met de isometrie van `templatekaart.ts`, gemaakt bij de eerste hover en bewaard. Geen WebGL per kaart. |
| TK4 | `prefers-reduced-motion`: geen animatie; de kaart toont bij hover de open stand. |
| TK5 | Test (Playwright): hover op "Clamshell met lade" wisselt ten minste 10 frames en eindigt op het dichte frame; met reduced motion één wissel. |

## 9. Terminologie (N18, bevestigd)

### 9.1 Huidige termen

| Term | Herkomst | Waar in de app | Betekenis nu |
| --- | --- | --- | --- |
| karkas | meubelmakerij ("carcass": de ruwe kastconstructie zonder afwerking) | kraagdoos stap 2 "Karkas lijmen", H5, H20 (stappenbibliotheek) | de onbeklede kartonconstructie van een bak of lade (een **toestand**) |
| korpus | meubelmakerij ("corpus": het lichaam van een kast) | O5 en D2: `korpus.buiten`, `korpus.binnen`, H18.1, G6, L1 | de vaste behuizing met ladevakken (een **onderdeel**) |
| romp | eigen keuze in plan 0.2 | O3 en O4: `romp.buiten`, "Romp lijmen", "Romp vastlijmen" | de vaste behuizing met ladevak (een **onderdeel**) |
| kast | boekbinderij ("kastband": platen op linnen) | O2, O3, O4, chitsu: K0–K4, `kast.buiten` | de platen op linnen die de doos omhullen |

Problemen: "karkas" is een toestand, "korpus" en "romp" zijn onderdelen. "Korpus" en "romp" betekenen hetzelfde in verschillende templates. Geen van beide is gangbaar in cartonnage.

### 9.2 Besluit

| Term | Betekenis | Vervangt |
| --- | --- | --- |
| **skelet** | de onbeklede kartonconstructie van een onderdeel (toestand). "Skelet van de bak lijmen", "Skelet van de lade lijmen". | karkas |
| **romp** | de vaste behuizing waarin een lade schuift (met of zonder bak boven). O3, O4, O5, D2, D6. | korpus |
| **kast** | platen verbonden met linnen (kastband). Blijft. In de UI de eerste keer met uitleg: "Kast (platen op linnen)". | – |
| **bak** | bodem + wanden, open aan de bovenkant. Blijft. | – |
| **deksel, dekselbak, klep, kap, kraag, lade, schot** | blijven zoals in de legenda van het regeldocument. | – |

Engels: skelet = frame, romp = body, kast = case.

### 9.3 Uitvoering

- TM1: i18n: alle teksten met karkas/korpus → skelet/romp. Test: `nl.json` en `en.json` hebben geen "karkas", "korpus", "carcass", "corpus".
- TM2: code: `korpus` → `romp` in ids van vlakken en delen (`korpus.buiten` → `romp.buiten`). Migratie in `bestand.ts`: oude vlak-ids in een opgeslagen toewijzing worden de nieuwe ids. Test: een bestand van 0.5 (O5, D2) opent met dezelfde kleuren.
- TM3: regeldocument: legenda aanvullen met skelet; H5, H11, H15, H18, H20 aanpassen; besluit N18 in H10.
- TM4: de naam "Ladekast" (template) blijft; dat is geen onderdeelnaam.

## 10. Raster in de PDF

Bevinding: de PDF's (bijv. Scharnierdoos1.pdf) tonen in poppler, cairo en pdfium (de motor van Edge) geen raster; de witte vlakken zijn overal 255. Jij ziet het raster in Microsoft Edge.

Stappen voor Claude Code:

1. Open een export in Edge met Playwright (`channel: "msedge"`), zoom 100 % en 200 %, maak schermafdrukken van een lege zone. Zoek het raster.
2. Waarschijnlijke oorzaken, test elk:
   a. de witte achtergrond `<rect>` in `pagina()` (`teken/handleiding.ts`): svg2pdf zet hem met een clip en een standaard lijndikte (`0.567 w`); verwijder de rect (de pagina is al wit);
   b. naden tussen aangrenzende vlakken (anti-aliasing) in de isometrie: teken aangrenzende vlakken met een stroke in de vulkleur (0,05) of voeg ze samen;
   c. de tegelpagina's van het papier (P2, P5): controleer of het tegelraster op andere pagina's terechtkomt.
3. Test: schermafdruk van Edge, lege zone, alle pixels ≥ 250, op elke pagina van 3 exports (kraagdoos, O2, O5).
4. Lukt het niet om het raster te zien: stop en vraag mij een schermafdruk.

## 11. Werkplan (versie 0.6)

Elke stap begint met de tests (rood). Doe de stappen in deze volgorde.

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| Z0 | **Regeldocument**: H20 (OD, AZ, BV, HL10 nieuw), H22 vouwreeks, H23 grijsbord, H18.5 (D7 nieuw), H11.5 (frontplaat optioneel), terminologie (9), H10 met N11–N20. | Regels staan in `docs/`. |
| Z1 | **Raster** (10) en **unieke koppen** (AZ5). | Edge-test 10.3; geen dubbele kop in alle templates. |
| Z2 | **Terminologie** (9.3), met migratie. | TM1, TM2 groen. |
| Z3 | **Onderdelen in de kern** (2.1, tabel 6.14) voor alle templates. | OD1 groen voor alle templates. |
| Z4 | **Tafereel en aanzicht**: `standVan` als één bron (AZ4), kijkhoek (AZ1), open (AZ2), omdraaien (AZ3), codes op vlakken (AZ6), dunne platen (AZ7). | OS1 groen voor alle templates; AZ7 groen; snapshot scharnierdoos stap K3. |
| Z5 | **Bouwvolgorde** (BV1–BV7): reeks uit onderdelen; `REEKS` vervalt. | BV6 en HL9 groen voor alle templates. |
| Z6 | **Vouwreeks** (3): kern, tekening, fases per vlaktype. | VR6 en tests 3.4 groen. |
| Z7 | **Templates** 6.2–6.13 in de volgorde: O1, O2, O3a, O3, O4, O5 (frontplaat), chitsu, bakkentoren, D2, D3, D4, D6, D7, veelhoekbak. | Elk punt van hoofdstuk 6 heeft een test; testgeval D7 (6.12) letterlijk. |
| Z8 | **Grijsbord** (7). | GB5 groen. |
| Z9 | **Templatekeuze** (8). | TK5 groen; namen 8.1 in UI en PDF-titels. |
| Z10 | **Export** van elke template (ook Pennenbak, Chitsu A/B/C, beide bakkentorens, kabinet met 2 sierpapieren, chitsu A met sierpapier buiten) naar `docs/0.6/pdf/` en elke pagina als PNG. | Controlelijst 12 per PDF afgevinkt in `docs/0.6/controle.md`. |
| Z11 | **Release 0.6.0** + atelierproef: clamshell met lade en ladekast met alleen de PDF. | Elke afwijking is een issue. Release v0.6.0. |

**Risico's:**

- **Omvang van Z5 en Z6.** Begin met de bak (kruis, strook) en de lade; die dekken de meeste templates. Daarna kast/platenrij, daarna polygoon.
- **Kijkhoek automatisch (AZ1)** kan rare hoeken kiezen. Zet per stapsoort een voorkeur (bouw: boven-voor-rechts) en wijk alleen af onder 40 % zichtbaarheid.
- **Bakkentoren naar de generator (N16)**: vergelijk de nieuwe PDF pagina voor pagina met de oude; de inhoud mag niet minder worden.
- **Frontplaat uit (N14)** verandert de diepte van de lade (tf = 0). Noem elke veranderde testwaarde in CHANGELOG.md.

## 12. Controlelijst per PDF (Z10)

Vink per template af in `docs/0.6/controle.md`:

- [ ] Voorblad open = 3D open (deuren, kleppen, lades uit).
- [ ] Elk onderdeel heeft eigen pagina's en staat los op de tekening.
- [ ] Elke bekleedstap heeft ≥ 3 inzetten uit de echte uitslag.
- [ ] Binnen bekleden toont de binnenkant; deksel binnen is omgedraaid.
- [ ] Codes op de vlakken (K3, A, B …) leesbaar.
- [ ] Scharnieren onder sierpapier vóór de buitenbekleding; binnenscharnieren tussen buiten en binnen.
- [ ] Lusje, lus en pen ná buiten, vóór binnen.
- [ ] Dunne platen zijn dun.
- [ ] Geen dubbele koppen.
- [ ] Grijsbord: één pagina per vel, A5/A4 vermeld.
- [ ] Geen raster in Edge.
- [ ] Naam van de template volgens 8.1.

## 13. Opdracht voor Claude Code

```
Lees docs/Boxbuilder – plan 0.6 handleidingen per onderdeel, vouwreeksen en grijsbord.md
helemaal, en ook het regeldocument en plan 0.5.
Bekijk de PDF's in de map boven de repo (boxbuilder.dev/: Scharnierdoos1, Clamshell1,
Clamshell met lade1, Vakkenbak1, Vakkenbak – Pennenbak2, Kabinet, Ladekast1, Chitsu2,
Bakkentoren1, D2, D3, D4, D6, Veelhoekbak) en de norm "Doosje met kraag".
Bekijk img/box7.jpg vóór 6.12 (D7).
Voer Z0 t/m Z11 uit, in die volgorde. Begin elke stap met de tests (rood).
Regels:
- Elk onderdeel eerst los bouwen, bekleden en tekenen; samenvoegen is een eigen stap (BV1).
- Bouwvolgorde per onderdeel volgens BV2. De volgordetest BV6 en de dekkingstest HL9
  zijn verplicht en blijven groen.
- "Open" heeft één bron: standVan (AZ4). Voorblad, handleiding, 3D en templatekaart
  gebruiken die functie. Test OS1 voor elke template.
- Elke bekleedstap heeft een vouwreeks van ≥ 3 inzetten uit de echte uitslag (VR1–VR6).
- Elke stap heeft een unieke kop (AZ5). Elk kartondeel toont zijn code (AZ6).
- Frontplaat van een lade: optioneel, standaard uit (N14). D7: kappen raken in het
  midden (6.12). Bakkentoren in de algemene generator (N16).
- Grijsbord in vellen A5/A4 met eigen formaten (H23).
- Terminologie: skelet, romp, kast (hoofdstuk 9), met migratie van oude bestanden.
- Alle bestaande tests blijven groen, behalve waar dit plan ze bewust verandert.
  Noem elke veranderde snapshot en testwaarde in CHANGELOG.md.
- Elke regel krijgt een verwijzing, bijv. // H20, BV3: lusje ná buiten, vóór binnen
Gebruik de testwaarden uit 3.4, 6.12 en 7 letterlijk. Als een testwaarde niet uit de
formules volgt, of een foto of PDF spreekt dit plan tegen: stop, en meld het verschil in
H10. Geen stille correctie. Dit geldt ook voor de maten van de chitsu met sierpapier buiten (6.8, N22).
Commit na elke groene stap. Push na Z5, Z9 en Z11. Werk CHANGELOG.md bij.
Maak schermafdrukken in docs/0.6/: na Z1 (Edge zonder raster), Z4 (clamshell met lade
open = 3D), Z6 (vouwreeks kraagdoos en O2 kast), Z7 (O1 deksel binnen omgedraaid, D7
kappen dicht en open), Z8 (grijsbord vel 1 A5), Z9 (hover-animatie, 3 frames).
Exporteer na Z10 de PDF van elke template naar docs/0.6/pdf/.
```

## 14. Open punten

| # | Punt | Status |
| --- | --- | --- |
| V1 | Terminologie skelet / romp / kast; Engels frame / body / case. | besloten (N18) |
| V2 | Looprichting A5 en A4: langs de lange zijde. | besloten (N21) |
| V3 | Raster: als Claude Code het in Edge niet ziet, een schermafdruk van de gebruiker (10, stap 4). | open, alleen als nodig |
| V4 | Chitsu met sierpapier buiten: linnen scharnierstroken onder het sierpapier. | besloten (N22) |
