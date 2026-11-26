# Boxbuilder – plan 0.5: handleidingen, penseel, scharnieren, sluitingen en herziene templates

26 nov 2026. Basis: versie 0.4.0 (CHANGELOG), plan 0.2, 0.3, 0.4, het regeldocument (H1–H19), de bronfoto's in `img/` en de PDF-exports in `boxbuilder.dev/`. Alle maten in mm. "H" = hoofdstuk van het regeldocument.

**Doel van 0.5:**

1. Elke handleiding (behalve de bakkentoren) toont echte bouwstappen, bekleedstappen en een snijoverzicht van het grijsbord. Norm: de PDF van het doosje met kraag.
2. Eén penseel met een vast palet in elk ontwerp.
3. Een weergave "Scharnieren tonen" in 3D.
4. Pennen, lussen en lusjes zijn zichtbaar in 3D en te verslepen.
5. Lades zijn in elk ontwerp te bewerken en in vakken te delen.
6. Herziene templates: clamshell (2 typen), kabinet O4, vakkenbak O1 met deksel, bakkentoren met deksel, chitsu A/B/C, D7 kopkappen.
7. Nieuwe template: veelhoekbak.

Alles komt in één versie: 0.5.0.

## 0. Besluiten

| # | Besluit | Status |
| --- | --- | --- |
| N1 | Alle handleidingen behalve de bakkentoren worden opnieuw gemaakt volgens H20 (hoofdstuk 2). Norm: "Doosje met kraag.pdf". | bevestigd |
| N2 | Clamshell wordt twee templates: **O3a clamshell** (klassieke drop-spine) en **O3b clamshell met lade** (de huidige O3). | bevestigd |
| N3 | Kabinet O4: K3 en K4 zijn samen één **L-deksel**. Scharnier op de rug (K2–K3). K0 valt naar voren. | bevestigd |
| N4 | Penseel: **vast palet van 5 + gum**, plus de knop "Papier toevoegen" voor extra soorten. Hetzelfde in elk ontwerp. | bevestigd |
| N5 | Bronfoto's staan in `img/`. Claude Code leest ze bij de stappen voor chitsu, O4 en D7. | bevestigd |
| N6 | Chitsu A, B, C worden één familie **chitsu** met drie presets (hoofdstuk 8.5). | bevestigd |
| N7 | D7 wordt opnieuw gebouwd volgens foto `img/box7.jpg`: vaste bovenplaten, middenklep, kappen schuiven ov = 10 over de klep (hoofdstuk 8.6). | bevestigd |
| N8 | Veelhoekbak: n = 5–12, hoek "strook" standaard. Bovenkant: **geen, opgezet deksel of kraag + deksel** (hoofdstuk 8.7). | bevestigd |
| N9 | Aantal-velden krijgen een eigen veldtype zonder "mm" (hoofdstuk 6). | besloten |
| N10 | **Hoekmarge** bij een hoek van 45° in linnen op platen: hm = 1,5 × t + 0,5 (t = 2 → 3,5; t = 3 → 5). Geldt voor alle kast- en platenrij-bekleding. | bevestigd |

## 1. Huidige stand (0.4.0) en problemen

| Onderdeel | Probleem | Plaats in de code |
| --- | --- | --- |
| Handleiding templates | Elke stap toont dezelfde dichte doos (zie "Chitsu A.pdf": stap 1–5 tonen hetzelfde blok). Geen bekleedstappen met tekening. Geen snijoverzicht van het grijsbord. Geen pen, lipje of lus in de tekening. | `src/pdf/templatehandleiding.ts`, `src/teken/templatehandleiding.ts`, `src/kern/templates/stappen.ts` |
| Handleiding kraagdoos | Goed: elke stap heeft een eigen tekening, delen liggen los in stap 1, detailinzetten bij het bekleden (a, b, c). | `src/teken/handleiding.ts`, `src/kern/stappen.ts` |
| Clamshell | Alleen met lade. | `o3-clamshell.ts` |
| Chitsu | Constructie klopt niet met de foto's: geen linnen in één stuk met hoeken op 45°, geen binnenlinnen over de smalle platen, kopkleppen van B zonder bord. | `chitsu.ts`, `platenrij.ts` |
| O4 kabinet | Het bovenste deksel gaat niet volledig open. | `o4-kabinet.ts`, `drie-d/weergave.ts` |
| D7 | Kappen staan vast; de middenklep is fout. | `d7-middenklep.ts` |
| Aantal bakken | Het veld staat tussen de maten en heeft het label "mm". | `Bakkentorenpaneel.svelte`, `Getalveld.svelte` |
| Penseel | Verschilt per template; geen vast palet. | `Papierpaneel.svelte`, `Toewijzing.svelte` |
| Scharnieren, sluiting | Niet zichtbaar in 3D. | `drie-d/weergave.ts` |

## 2. Handleiding (nieuw H20)

### 2.1 Regels

| # | Regel |
| --- | --- |
| HL1 | **Eén generator.** Alle templates gebruiken de route van de kraagdoos (`teken/handleiding.ts`). `templatehandleiding.ts` vervalt. De bakkentoren behoudt zijn huidige PDF. |
| HL2 | **Voorblad:** isometrie dicht en open, buitenmaat, stuklijst karton, papier per paletrol, linnen (rol of vel), overige materialen (pennen, lint, lusjes). |
| HL3 | **Snijoverzicht grijsbord** (pagina 2): elk uniek formaat één keer getekend, alle delen op dezelfde schaal. Label: code en maat in het deel. Bij aantal > 1: groot "× n" naast het deel. Naast de tekening altijd een tabel: code, naam, maat, aantal, dikte, looprichting. Delen met dezelfde maat uit verschillende bouwstenen worden één regel (bijv. 3 lades → "lade voor/achter 158 × 40 × 6"). Polygonen tonen hun vorm. |
| HL4 | **Bouwstap = eigen tekening.** Elke stap toont het werkstuk in de toestand van die stap. Nieuwe delen in de accentkleur, eerdere delen grijs, lijmvlakken gearceerd. Alleen de laatste stap toont het eindresultaat. |
| HL5 | **Bekleedstap per bekledingsvlak.** Tekening met het vlak in de kleur van zijn paletrol; naam van het papier en de P-code van de uitslag; volgorde (bodem → wanden → flappen → omslag); detailinzetten zoals stap 5 van de kraagdoos (a. plooi, b. omslag, c. over de flap). |
| HL6 | **Scharnierstap.** Elk linnen scharnier (buiten en binnen) staat in een stap met tekening, stripmaat en plaats. |
| HL7 | **Sluiting en lusje.** Eigen stap met inzet: sneden, lus, lipje, pen, maten langs de rand (uit S3 of de versleepte plaats, hoofdstuk 5). Lusje van een lade: gleuf in het front, uiteinden binnen verlijmd (LT4). |
| HL8 | **Herhaalde bouwstenen** (n lades, n bakken): de stappen één keer, met "× n" en een tabel met de verschillen (zoals de bakkentoren). |
| HL9 | **Dekkingstest.** Elk kartondeel komt in ten minste één bouwstap. Elk bekledingsvlak met papier staat in precies één bekleedstap. Elk scharnier, elke sluiting en elk lusje staat in een stap. Geen stap toont alleen het eindresultaat, behalve "Klaar". De test noemt elk ontbrekend item. |
| HL10 | **Volgorde in de PDF:** voorblad → snijoverzicht → bouw- en bekleedstappen → aftekentekeningen grijsbord → papier → linnen → print 1:1. |

### 2.2 Stappenbibliotheek per bouwsteen

Elke bouwsteen levert zijn stappen met tekening. Een template zet ze in volgorde (H15, 3.5).

| Bouwsteen | Stappen |
| --- | --- |
| bak | karton snijden → karkas lijmen → linnen in de binnenhoeken → schuren → buiten bekleden → binnen bekleden |
| schotten | bekleden → (kruis: inkepen) → plaatsen, met vakdiagram |
| kast / platenrij | platen op linnen → hoeken 45° → omslag → binnenscharnieren → sluiting → binnenpapier |
| romp | als bak, plus tussenbodem en voorwand boven |
| lade | karkas → buiten → binnen → front → gleuf + lusje → passen + stopstrook |
| deksel | karkas → buiten → binnen → passen |
| sluiting | zie HL7 |

### 2.3 Tests

- Snapshot van het snijoverzicht voor O5 (3 lades): één tekening per uniek formaat, "× 6" bij lade voor/achter.
- HL9 groen voor alle templates behalve de bakkentoren.
- Chitsu A: de stappen tonen de platen op het linnen, de hoeken van 45°, het binnenlinnen op S1 en S2, de pen met lipje en de lus.

## 3. Penseel en palet (aanvulling H16)

| # | Regel |
| --- | --- |
| PS1 | Vast palet in elk ontwerp: **Sierpapier 1, Sierpapier 2, Sierpapier 3, Binnenpapier, Linnen**, plus **Gum** (geen bekleding). Knop "Papier toevoegen" maakt extra rollen (Sierpapier 4 …). |
| PS2 | Elke rol is een papiersoort (naam, kleur, vellen of rol). De gebruiker kan naam en kleur veranderen. |
| PS3 | Eén component `Palet.svelte` voor alle templates, ook kraagdoos en bakkentoren. Plaats: boven de 3D-weergave, altijd zichtbaar. |
| PS4 | Klik op een rol = penseel aan. Klik op een vlak in 3D = het bekledingsvlak krijgt die rol. Hover toont de vlaknaam. Sneltoetsen 1–5 = rollen, 0 = gum, Esc = penseel uit. |
| PS5 | Penseel werkt ook in de lijst "Toewijzen" en op de uitslagen. |
| PS6 | Scharnieren zijn altijd linnen (F3). Het penseel verandert ze niet. |
| PS7 | Migratie: "Sierpapier" → Sierpapier 1, "Binnenpapier" → Binnenpapier, soort linnen → Linnen, andere soorten → extra rollen in de bestaande volgorde. Test: elk bestand van 0.4 opent met dezelfde kleuren. |

## 4. Scharnieren tonen (nieuw, regel SZ)

| # | Regel |
| --- | --- |
| SZ1 | Schakelaar **"Scharnieren"** in de werkbalk van de 3D-weergave (icoon + sneltoets S). |
| SZ2 | Aan: het grijsbord wordt 35 % doorzichtig. Elk linnen scharnier wordt een vlakke strook in een vaste accentkleur. Buitenscharnier = vol; binnenscharnier = gearceerd. De draaias is een stippellijn. |
| SZ3 | Hover op een strook: "Binnenscharnier S1–P2 · linnen 36 × 210". Klik: de strook licht op en de lijst toont de bekleedstap. |
| SZ4 | Een legenda rechtsonder (buiten / binnen / as). |
| SZ5 | Knop "Half open" naast de schakelaar: zet de schuif open – dicht op 45°, zodat de scharnieren te zien zijn. |
| SZ6 | De stroken komen uit de kern (`scharnieren: Scharnier[]` in `TemplateResultaat`: platen, as, zijde, maat). Dezelfde lijst geeft de stuklijst (linnen) en HL6. |

## 5. Pen, lus en lusje in 3D (nieuw, regel SG)

| # | Regel |
| --- | --- |
| SG1 | 3D toont elke sluiting: pen (staaf 30 × 7 × 3, kleur been), lipje (band 8, linnen), lus (band 6, boog van pendikte + 1). Dicht: de pen zit in de lus. |
| SG2 | Elk lusje van een lade is zichtbaar (band 6, vrije lengte 25). |
| SG3 | **Verslepen:** hover toont een greep (bolletje). Slepen beweegt de sluiting alleen langs zijn rand (1 as). Stap 1 mm; Alt = 0,1. |
| SG4 | **Symmetrie** standaard aan: de andere sluitingen spiegelen om het midden. Shift tijdens slepen = alleen deze sluiting. |
| SG5 | Grenzen: ≥ 30 van het eind (S3); afstand tussen twee sluitingen ≥ 40. Lusje: binnen het front, ≥ 10 van de rand. |
| SG6 | Na loslaten: plaats "vastgezet" (slotje) in het paneel "Sluiting". Dubbelklik op de greep = terug naar automatisch (S3). |
| SG7 | Stuklijst, vrije lengte lipje (S4) en handleiding (HL7) gebruiken de nieuwe plaats. |

## 6. Aantal-velden

- `Getalveld` krijgt `soort: "maat" | "aantal" | "hoek"`. Aantal: alleen hele getallen, knoppen − / +, eenheid als woord ("bakken", "lades", "vakken", "zijden").
- Aantal-velden staan in een eigen groep "Aantal", boven de maten.
- Test: geen aantal-veld toont "mm" (Playwright, alle templates).

## 7. Lades bewerken (alle templates met lades)

- Templates: O3b, O4, O5, D2, D6 (bakkentoren heeft dit al).
- Elke lade is een segment "lade i". Klik op een lade in 3D of in de lijst = paneel **"Lade"**: hoogte (waar de template dat toelaat, bijv. O5 Hk per lade), lusje (plaats), papier (Alle lades / Per lade, K14), vakindeling (paneel "Vakken", H12).
- Knop "Kopieer naar alle lades" (zelfde vakindeling).
- Schothoogte in een lade = lade binnenhoogte − p − 1.
- Test: O5, lade 2 → 3 vakken, kopieer naar alle lades → 9 korte schotten in de stuklijst.

## 8. Templates

### 8.1 O3a clamshell (drop-spine, nieuw)

Bron: `img/box5.jpg`. Twee bakken met elk 3 wanden (kop, voet, voorkant), open aan de rug. Binnenbak op K1, buitenbak op K3, rug K2.

- Invoer: inhoud L × W × T. Ruimte: Li = L + 2, Wi = W + 1, Ti = T + 1.
- Binnenbak: bodem Li × Wi; kop/voet Wi × (Ti + t), 2×; voorwand (Li + 2t) × (Ti + t). Buiten: (Li + 2t) × (Wi + t) × (Ti + t).
- Buitenbak binnen = binnenbak buiten + 2p + c (c = 1,0), hoogte = binnenbak buiten hoogte + p + 0,5. Zelfde opbouw met 3 wanden.
- Kast: regels H11.3 (rug op K1, onder K3; K2 = Ho buitenbak + 0,5; uk aan 3 kanten).
- Opdracht: werk de formules uit in H11 met een testgeval (inhoud 210 × 148 × 20). Bij een tegenspraak: stop en meld in H10.

O3b = huidige O3 (romp, lade, dekselbak). Templatekaart en naam: "Clamshell met lade".

### 8.2 O4 kabinet (herzien)

Bron: `img/box1.png`.

- **L-deksel:** K3 (boven) en K4 (bovenklep voor) zijn één rigide groep. K4 staat onder de voorrand van K3 (verlijmd, hoek met linnen versterkt binnen).
- Scharnier deksel: op de rug, K2–K3. Scharnier voorklep: K1–K0.
- Botsing (KB): deksel vrij van 0 tot ten minste 180° (tegen de rug); K0 vrij van 0 tot 90° (plat op tafel). Test in `tests/` met de standaardmaten.
- Sluiting blijft: pen aan K4, lus op K0.
- De lade schuift uit als K0 open is; de bak boven is bereikbaar als het deksel open is.

### 8.3 O1 vakkenbak: "Heeft deksel"

- Schakelaar "Heeft deksel" (standaard uit). Aan: een opgezet deksel over de bak.
- F = (bak buiten + 2p + s), s = 1,0 totaal, naar boven op 0,5. G = (F lengte + 2t) × hd, H = F breedte × hd. hd = max(15, 0,35 × Ho), naar boven op 1; vast te zetten.
- Testgeval (225 × 150 × 35): F 230,5 × 155,5; G 234,5 × 15; H 155,5 × 15.
- Nieuwe bekledingsvlakken: deksel.buiten, deksel.binnen. Sjabloon "Deksel / bak / binnen" werkt dan ook voor O1.

### 8.4 Bakkentoren met deksel

- Nieuwe velden in het paneel: dekselhoogte hd (afgeleid 0,45 × H, vast te zetten), speling sd (standaard 1,5; dekselbak binnen = S + sd).
- Grens: hd ≤ H. Waarschuwing bij hd < 15.
- Het veld "aantal bakken" volgt hoofdstuk 6.

### 8.5 Chitsu (herzien, één familie)

Bron: `img/chitsua1–4`, `chitsub1–3`, `chitsuc1–3`. Standaard handboekbindmethode.

**Opbouw (alle presets):**

1. Platen in een rij: P1 – S1 – P2 – S2 – P3. S1 en S2 zijn de **dunne platen** (zijwanden). Met kopkleppen ook in de kolom: F – E – P2 – E – F.
2. **Buitenlinnen in één stuk** (bij kopkleppen: kruisvorm in één stuk). Spleet g tussen de platen. Omslag 15.
3. **Hoeken 45°:** knip elke buitenhoek op 45°, met **hoekmarge hm = 1,5 × t + 0,5** tussen de knip en het hoekpunt van het grijsbord (N10; t = 2 → 3,5). Binnenhoeken van het kruis: insnijden tot g/2 voor de hoek van P2; de flappen vouwen om.
4. **Binnenlinnen** op elke dunne plaat (S1, S2, E): één strook over de plaat en beide spleten, 15 op de buurplaten. Breedte = S + 2g + 2 × 15. Lengte = plaatlengte − 2. Dit is de verbinding en het scharnier.
5. **Sluiting** (S8): pennen aan P3, lussen op S1. Ná het buitenlinnen, vóór het binnenpapier.
6. **Binnenpapier** per plaat, plaat − 2 rondom, óver het binnenlinnen. Optie "Dunne platen in linnen laten" (zoals foto a2): dan geen papier op S en E.

**Lagenregel** (blijft): elke laag die later sluit, ligt over de rand van de vorige. Volgorde: F → P1 → P3. Elke volgende wand is één t hoger; P3 is één t breder.

**Presets:**

| Preset | Kopkleppen | Verhouding F1 : F2 | Bron |
| --- | --- | --- | --- |
| A | nee | – | a1–a4 |
| B | ja, van bord | 0,5 : 0,5 (naad in het midden) | b1–b3 |
| C | ja, van bord | 0,37 : 0,63 | c1–c3 |

- F1 + F2 + 1 = Hc (de kleppen sluiten tegen elkaar en vormen één laag).
- Testgeval A (3 × A5 × 5): platen gelijk aan plan 0.2 (150 × 212 / 20 / 150 / 22 / 152); linnen 536 × 242; binnenlinnen S1 = 20 + 6 + 30 = 56 × 210; S2 = 58 × 210; hoekmarge 3,5 in de uitslag (t = 2). Met t = 3: hoekmarge 5.
- Opdracht: bekijk de foto's in `img/` en controleer verhoudingen, scharnieren en de plaats van de pennen. Elk verschil met deze tekst: stop en meld in H10.

### 8.6 D7 middenklep met kopkappen (herbouw)

Bron: `img/box7.jpg`.

- **Binnendoos:** bodem, 4 wanden, en bovenaan twee **vaste bovenplaten** aan de uiteinden. In het midden een **middenklep**, gelijk met de vaste platen, scharnier aan de achterrand (linnen). Lintje (trekker) aan de voorrand.
- **Kopkappen (2×):** een koker met één dicht eind (boven, onder, voor, achter, kopse kant). Binnenmaat = doos buiten + 2p + 1. De kap schuift over het eind van de doos.
- **Slot:** dicht schuiven de kappen ov = 10 over de randen van de middenklep. Dan kan de klep niet open. Schuif de kappen ≥ ov naar buiten (of eraf): de klep is vrij.
- **Uitsparing:** halve cirkel (straal ru) in de bovenkant van elke kap, aan de binnenrand. Optioneel (standaard aan).
- Formules (t = 2): Lo = Li + 2t. Lengte middenklep Lm = Lo − 2(e − t) + 2·ov. Vaste bovenplaat = (Lo − Lm)/2 − j/2 (j = 1).
- Testgeval: doos binnen 220 × 110 × 50, e = 70, ov = 10 → Lo 224; Lm 108; vaste plaat 57,5 (2×).
- 3D: schuif "kappen" (0 = dicht, ov + 5 = vrij), daarna schuif "klep" 0–110°. Botsing (KB): klep botst bij kappen dicht.

### 8.7 Veelhoekbak (nieuw)

Bron: chat van 26 nov 2026 (achthoekige bak).

- Invoer: aantal zijden n (5–12, standaard 8), W binnen over de vlakken, Hi. Bovenkant: **geen**, **opgezet deksel** of **kraag + deksel** (N8).
- Hoekmethode: **strook** (standaard: rechte kanten op een strook, spleet g = 2t · tan(180°/n)), **verstek** (180°/n per kant), **V-groef** (één strook, 0,3 bord heel).
- Zijde binnen a = W · tan(180°/n). Wanden a × (Hi + t), n×, om de bodem. Bodem: regelmatige n-hoek, W over de vlakken.
- Opgezet deksel: binnen over de vlakken Wd = W + 2t + 2p + s (s = 1,0), naar boven op 0,5; hd zoals 8.3.
- Kraag + deksel (regels van de kraagdoos, H1/H4, toegepast op de n-hoek): Wb = W − 2p (binnen bekleed). Kraag n stroken op een strook (zelfde hoekmethode als de bak), dikte k = t + 2p. Kraag binnen over de vlakken Wk = Wb − 2k − sk (sk = 0,2); zijde ak = Wk · tan(180°/n); hoogte Hi + u − db. Kraag buiten = Wk + 2k. Dekselplaat over de vlakken = kraag buiten + s + 4p (A3), naar boven op 0,5; dekselwanden om de plaat, hd = u + 1 + t. Kraag en deksel krijgen "meet na" (A10).
- Bekleding: strook rondom (lengte n · ao + 15); V-inkepingen van 45° boven en onder bij elke hoek; bodem en dekselplaat als polygoon met omslag en inkeping op de bissectrice tot t van het hoekpunt (BK4).
- Testgeval (n = 8, W = 120, Hi = 60, t = 2): a = 49,7 (exact 49,706); g = 1,66; wand 49,7 × 62 (8×); buitenzijde 51,36; strook buiten 425,9 lang; opgezet deksel binnen 125,5.
- Testgeval kraag (zelfde bak, u = 15, p = 0,2, db = 2,4): Wk = 114,6; ak = 47,5; kraaghoogte 72,6; kraag buiten 119,4; dekselplaat 121. Volgt een waarde niet uit de regels van H1/H4: stop en meld in H10.
- Gebruikt polygoonplaten (X1) en de effectieve stuklijst.

## 9. Werkplan (versie 0.5)

Elke stap begint met de tests (rood). Doe de stappen in deze volgorde.

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| Y0 | **Regeldocument:** H20 (HL1–HL10), PS1–PS7 in H16, SZ1–SZ6, SG1–SG7, H11/H18 voor O3a, O4, O1-deksel, chitsu, D7, veelhoekbak; H10 met N1–N9. | Regels staan in `docs/`. |
| Y1 | **Aantal-velden** (hoofdstuk 6). | Playwright: geen aantal-veld met "mm". |
| Y2 | **Palet en penseel** (PS1–PS7), voor alle templates. | Playwright: penseel 2 op de dekselbak van O3b; sneltoets 0 = gum; bestanden van 0.4 openen met dezelfde kleuren. |
| Y3 | **Scharnieren in de kern** (`scharnieren[]`) + **weergave "Scharnieren"** (SZ1–SZ6). | Elke template: elke spleet heeft een scharnier; linnen in de stuklijst = som van de stroken. Schermafdruk chitsu A half open. |
| Y4 | **Sluiting en lusjes in 3D**, verslepen (SG1–SG7). | Playwright: pen van chitsu A 20 naar het midden slepen → beide pennen verschuiven (symmetrie); paneel toont slotje; PDF toont de nieuwe maat. |
| Y5 | **Lades bewerken** (hoofdstuk 7). | Test O5 uit hoofdstuk 7. |
| Y6 | **O3a en O3b** (8.1). | Formules en testgeval in H11; templatekaarten "Clamshell" en "Clamshell met lade". |
| Y7 | **O4 L-deksel** (8.2). | KB: deksel vrij tot 180°, K0 tot 90°. |
| Y8 | **O1 deksel** en **bakkentoren deksel** (8.3, 8.4). | Testwaarden 8.3; bakkentoren hd vastzetten werkt. |
| Y9 | **Chitsu-familie** (8.5): buitenlinnen in één stuk, hoeken 45° met hm (N10, ook voor O2–O4), binnenlinnen op dunne platen, presets A/B/C, kopkleppen van bord. | Testgeval A (t = 2 en t = 3); uitslag kruis B in één stuk; snapshots. |
| Y10 | **D7** (8.6). | Testgeval 8.6; KB: klep botst bij kappen dicht, vrij bij kappen open. |
| Y11 | **Veelhoekbak** (8.7): geen, opgezet deksel, kraag + deksel. | Testgevallen 8.7 (strook, verstek, kraag); n = 5 en n = 12 rekenen zonder fout. |
| Y12 | **Handleiding H20**: generator, stappenbibliotheek, snijoverzicht, bekleedstappen, scharnier- en sluitingsstappen. | HL9 groen voor alle templates behalve de bakkentoren; snapshot snijoverzicht O5. |
| Y13 | **PDF-export** van elke template naar `docs/0.5/pdf/` en pagina's als PNG. | Elke PDF opent; geen tekst buiten de pagina; ik vergelijk ze met "Doosje met kraag.pdf". |
| Y14 | **Release 0.5.0 + atelierproeven:** chitsu A, O3a, veelhoekbak 8-hoek, met alleen de PDF. | Elke afwijking is een issue. Release v0.5.0. |

**Risico's:**

- **Omvang van Y12.** Elke bouwsteen heeft eigen tekeningen nodig. Begin met bak, kast/platenrij en lade; die dekken de meeste templates.
- **Doorzichtig grijsbord** (SZ2) en 6 materialen per blok: controleer de snelheid bij O5 met 3 lades.
- **Verslepen in 3D** botst met draaien van de camera. Greep alleen bij hover; camera stopt tijdens slepen.
- **Chitsu-migratie:** oude bestanden van chitsu B en C hebben andere maten (B had stofkleppen zonder bord). De app opent ze als preset B of C en geeft een melding.

## 10. Opdracht voor Claude Code

```
Lees docs/Boxbuilder – plan 0.5 handleidingen, penseel, scharnieren en templates.md
helemaal, en ook het regeldocument en plan 0.2, 0.3 en 0.4.
Bekijk de bronfoto's in img/ (box1, box5, box7, chitsua1–4, chitsub1–3, chitsuc1–3)
voordat je Y7, Y9 en Y10 begint.
Bekijk de PDF "Doosje met kraag" (export van de kraagdoos) als norm voor Y12.
Voer Y0 t/m Y14 uit, in die volgorde. Begin elke stap met de tests (rood).
Regels:
- Eén handleidinggenerator voor alle templates (HL1). De PDF van de bakkentoren
  verandert niet. templatehandleiding.ts vervalt.
- Elke bouwstap heeft een eigen tekening van het werkstuk in die toestand (HL4).
  De dekkingstest HL9 is verplicht en blijft groen.
- Eén palet en één penseel in alle templates (PS1–PS7). Bestanden van 0.4 openen
  met dezelfde kleuren.
- Scharnieren en sluitingen komen uit de kern (SZ6, SG7). 3D, stuklijst en PDF
  lezen dezelfde lijst.
- Chitsu: buitenlinnen in één stuk, hoeken 45° met hoekmarge 1,5 × t + 0,5,
  binnenlinnen op elke dunne plaat, binnenpapier daarover (8.5).
- Alle bestaande tests blijven groen, behalve waar dit plan ze bewust verandert
  (chitsu, O3, O4, D7). Noem elke veranderde snapshot in CHANGELOG.md.
- Elke regel krijgt een verwijzing, bijv. // H20, HL3: elk uniek formaat één keer, met × n
Gebruik de testwaarden uit 2.3, 7, 8.3, 8.5, 8.6 en 8.7 letterlijk. Als een
testwaarde niet uit de formules volgt, of een foto spreekt dit plan tegen: stop,
en meld het verschil in H10. Geen stille correctie.
Commit na elke groene stap. Push na Y5, Y11 en Y14. Werk CHANGELOG.md bij.
Maak schermafdrukken en zet ze in docs/0.5/: na Y2 (palet), Y3 (chitsu A half
open met scharnieren), Y4 (pen slepen), Y9 (chitsu B open), Y10 (D7 kappen open).
Exporteer na Y13 de PDF van elke template naar docs/0.5/pdf/.
```

## 11. Open punten

Geen. Alle keuzes zijn besloten (hoofdstuk 0).
