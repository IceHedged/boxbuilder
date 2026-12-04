# Bound – plan 0.8.2: bakafstand, kabinet zonder sluitpennen, papierbibliotheek, exportmelding en templatekaarten

Plan voor Claude Code. Vijf delen: A t/m E. Doe de delen in deze volgorde. Elk deel is één commit (deel E: vier commits, E1 t/m E4).

## 0. Vooraf

| # | Regel |
| --- | --- |
| V1 | Lees eerst `CLAUDE.md`. Alle werkafspraken blijven geldig: Nederlandse namen in de code, alle teksten uit `nl.json` en `en.json`, een verwijzing per regel, een test per regel. |
| V2 | docs/ is leidend. Elke nieuwe regel uit dit plan gaat eerst in het regeldocument (`docs/Boxbuilder – bekleedregels kartonnage.md`), in het hoofdstuk dat in het deel staat. Daarna in de code. |
| V3 | De regelcodes in dit plan (BA, GS, PB, PR, PO, EM, TN) zijn een voorstel. Controleer met `grep` dat een code nog vrij is. Is een code bezet, kies een vrije code en noteer dat in de commit. |
| V4 | `src/boxbuilder/kern/bestand.ts` controleert het bestand met zod. `z.object` gooit onbekende velden weg. Een nieuw veld in `Ontwerp` moet dus ook in het zod-schema. Anders verdwijnt het bij Openen. Test dit per deel: bewaren → openen → het veld is er nog. |
| V5 | Oude bestanden (0.8.1 en ouder) openen zonder melding en geven dezelfde maten als in 0.8.1. Geen nieuwe `SCHEMAVERSIE` als alle nieuwe velden optioneel zijn. |
| V6 | Zet de versie op 0.8.2 in `package.json`, `src-tauri/tauri.conf.json` en `src-tauri/Cargo.toml`. |
| V7 | W7 blijft: geen nieuwe bibliotheek zonder reden in `CHANGELOG.md`. Voor dit plan is geen nieuwe bibliotheek nodig (three, @tauri-apps/plugin-fs en plugin-dialog zijn er al). |

### Besluiten in dit plan (de gebruiker kan ze nog wijzigen)

| # | Besluit |
| --- | --- |
| B1 | Bakkentoren, nieuw ontwerp: de onderste en de bovenste bak blijven standaard op hun plaats (beide schakelaars "beweegt mee" uit). Een oud bestand opent met beide schakelaars aan (gedrag van 0.8.1). |
| B2 | "Geen sluitpennen" is in 0.8.2 alleen zichtbaar bij het kabinet (O4). De kern maakt het mogelijk voor elke template met een sluiting. |
| B3 | Oriëntatie van een papier: stappen van 90°. Geen vrije hoek. |
| B4 | Een ontwerp bewaart een verwijzing naar het papier in de bibliotheek, niet de scan zelf. Ontbreekt de scan (ander pc), dan toont 3D de kleur van het papier. |
| B5 | De papiertextuur is alleen voor de 3D-weergave. De PDF (handleiding, aftekentekening) blijft met de kleur. De kleur van een bibliotheekpapier is de gemiddelde kleur van de scan. |

---

## A. Templatekaarten: alleen de naam

**Nu:** onder elke kaart in "Nieuw ontwerp" staan de naam en de buitenmaat ("buiten 117 × 117 × 160").

| # | Regel |
| --- | --- |
| TN1 | Verwijder de regel met de buitenmaat onder elke kaart in `src/boxbuilder/ui/Templatekeuze.svelte`. Verwijder ook het veld `buiten` in `Kaart` en de berekening daarvan. |
| TN2 | De naam blijft. De tekening en de beweging bij hover (TK1–TK4) blijven. |
| TN3 | Wordt de sleutel `keuze.buiten` nergens meer gebruikt, verwijder hem dan uit `nl.json` en `en.json`. |
| TN4 | Pas de kopregel in `Templatekeuze.svelte` aan ("tekening, naam en buitenmaat" → "tekening en naam") en de regel in H20 (TK) van het regeldocument. |
| TN5 | Zoek tests die de buitenmaat op de kaart controleren (`grep -rn "keuze.buiten\|buiten " tests/`). Pas ze aan. |
| TN6 | Test: open "Nieuw ontwerp". Op geen enkele kaart staat een maat. Elke kaart heeft een naam. |

## B. PDF-export van Boxbuilder: melding "Map openen"

**Nu:** StabApp Studio toont na een export de melding "Map openen in Verkenner?" (plan 0.7.4, C; `src/stab/ui/export/MapOpenen.svelte`). Boxbuilder doet dat niet.

| # | Regel |
| --- | --- |
| EM1 | Verplaats `MapOpenen.svelte` en `plaats.ts` naar `src/gedeeld/ui/`. Pas de imports in StabApp Studio aan. StabApp Studio werkt daarna precies zoals in 0.8.1. |
| EM2 | `kiesEnSchrijfBinair` en `kiesEnSchrijf` in `src/boxbuilder/ui/bestanden.ts` geven het pad terug (`string`), of `null` bij annuleren. In de browser (ontwikkelen) geven ze `""` terug: er is geen pad. Pas alle aanroepen aan. |
| EM3 | Na een geslaagde PDF-export in Boxbuilder (functie `pdf()` in `App.svelte`) verschijnt de melding naast de knop "Handleiding (PDF)" in de kopbalk. Gebruik `MapOpenen` met dezelfde sleutels `export.open_folder.ask` en `export.open_folder.button`. |
| EM4 | Klik op "Openen": de melding sluit en Bound opent de map met het nieuwe bestand gekozen. Gebruik de bestaande Rust-opdracht `toon_in_verkenner` met het pad uit EM2. |
| EM5 | De melding sluit ook met Esc, met een klik buiten de melding en bij een nieuwe export. Geen sluiting op tijd. |
| EM6 | Geen melding als: de gebruiker annuleert, de export mislukt, of er geen pad is (browser). Een melding "past niet" (`handleiding.pastNiet`) en de melding "Map openen" mogen samen zichtbaar zijn. |
| EM7 | Controleer dat de CSS-variabelen van de melding (`--papier`, `--inkt`, `--rand`, `--schaduw`) ook in het scherm van Boxbuilder bestaan. Zo niet: zet ze in `src/gedeeld/thema.css`. |
| EM8 | Test (Playwright, Tauri-functies nagebootst): exporteer een PDF. De melding staat naast de knop. Klik "Openen": `toon_in_verkenner` krijgt het pad, de melding is weg. Annuleer een export: geen melding. |

## C. Kabinet: optie "Geen sluitpennen"

**Nu:** het kabinet (O4) heeft altijd pen en lus (H13: pen aan K4, lus op K0). `Sluiting.aantal` is `"auto"` of een getal ≥ 1. Er is geen keuze in de UI.

| # | Regel |
| --- | --- |
| GS1 | Regeldocument H13: nieuwe regel. "Sluiting `aantal` = 0: geen sluitpennen. Geen pen, geen lipje, geen lus. Vanaf 0.8.2, keuze bij O4." Voeg bij O4 (H11.6) een verwijzing toe. |
| GS2 | `Sluiting.aantal` wordt `"auto" \| number` met 0 toegestaan. Pas het zod-schema aan: `z.number().int().nonnegative()`. |
| GS3 | `bouwSluiting` geeft `undefined` als `aantal` 0 is. De template O4 zet dan geen veld `sluiting` in het resultaat. Controleer alle plaatsen die `resultaat.sluiting` lezen: 3D (`sluiting3d.ts`, `sluitDelen` in `App.svelte`), stuklijst, handleiding (stap "Sluiting maken", `huitleg.binnenNaSluiting`), `Templateresultaat.svelte`, `Sluitingpaneel.svelte`, botsingscontrole. Zonder sluiting: geen fout, geen lege kop, geen stap. |
| GS4 | Andere maten van O4 veranderen niet: K0, K4, naad, r (trekker) en linnen blijven gelijk. Alleen pen, lipje en lus vallen weg. |
| GS5 | UI: het paneel "Sluiting" toont bij O4 altijd een keuze met twee knoppen (radio): "Pen en lus" en "Geen sluitpennen". Sleutels: `sluitingpaneel.penEnLus`, `sluitingpaneel.geen`. EN: "Pin and loop", "No closure pins". Het paneel blijft dus zichtbaar zonder sluiting. Maak dit afhankelijk van een veld in `TemplateInfo` (bijv. `sluitingKeuze: true` bij O4), niet van een vaste template-naam in de UI. |
| GS6 | "Geen sluitpennen" zet `o.sluiting.aantal = 0` en verwijdert `posities`. "Pen en lus" zet `aantal = "auto"`. Bij "Geen sluitpennen" verdwijnen de regels over plaatsen, symmetrie en "Automatisch" uit het paneel. |
| GS7 | Test (kern): O4 met `aantal` 0 → geen `sluiting`, stuklijst zonder pen, lipje en lus, handleiding zonder stap Sluiting, alle andere maten gelijk aan O4 standaard. Bewaren → openen: `aantal` blijft 0. Test (UI): kies "Geen sluitpennen" → in 3D geen pen en geen lus. Kies "Pen en lus" → alles terug. |

## D. Bakkentoren: onderste en bovenste bak op hun plaats houden

**Nu (H17.3, alleen met dak):** de afstand onder de onderste bak, tussen de bakken en boven de bovenste bak is overal v. Bij een andere v schuiven de onderste en de bovenste bak mee. Met deksel staat de onderste bak op tafel en is er geen afstand onder of boven.

**Doel:** de gebruiker verandert v (afstand tussen de bakken). De onderste en de bovenste bak blijven op hun plaats. Twee aparte schakelaars laten de onderste of de bovenste bak toch meebewegen.

| # | Regel |
| --- | --- |
| BA1 | Regeldocument H17.3: drie afstanden. vo = afstand onder de onderste bak (tussen bodem en laag 1). vb = afstand boven de bovenste bak (tussen laag n en dak). v = afstand tussen twee bakken. Met dak: H = 2t + n·hb + vo + vb + (n − 1)·v. |
| BA2 | Twee schakelaars per ontwerp: "Onderste bak beweegt mee" en "Bovenste bak beweegt mee". Aan = de afstand aan die kant is v (gedrag van 0.8.1). Uit = de afstand aan die kant blijft vast (vo of vb) als v verandert. Parameters: `meeOnder`, `meeBoven` (1 = aan, 0 = uit), `vo`, `vb`. |
| BA3 | Standaard (B1): nieuw ontwerp: beide schakelaars uit, vo = vb = 1. Bestand zonder `meeOnder` / `meeBoven`: beide aan (zelfde maten als 0.8.1). |
| BA4 | Een schakelaar gaat uit: de afstand aan die kant krijgt de huidige waarde (zoals `zetVast` bij K2). Een schakelaar gaat aan: de afstand aan die kant wordt v. |
| BA5 | **Totale hoogte vast.** hb = (H − 2t − vo − vb − (n − 1)·v) / n, naar beneden op 0,5 (H1.1). De rest uit de afronding (0 … 0,5·n) gaat naar een kant die meebeweegt. Volgorde: (a) bovenste bak beweegt mee → de rest boven; (b) anders onderste bak beweegt mee → de rest onder; (c) beide vast → de rest gelijk verdeeld over de n − 1 afstanden tussen de bakken (de echte afstand is dan iets groter dan v). Zo staat een vaste bak exact op zijn plaats: onderkant laag 1 op t + vo, bovenkant laag n op H − t − vb. |
| BA6 | **Bakhoogte vast.** H volgt uit BA1. De onderste bak blijft op t + vo. De bovenste bak houdt vb tot het dak; de toren wordt hoger of lager. Zet dit in de uitleg van het paneel. |
| BA7 | Onderkant bak laag i (vervangt de regel in H17.3): z = t + vo + (i − 1)(hb + v′), met v′ = de echte afstand tussen de bakken uit BA5. Met deksel verandert niets: z = (i − 1)(hb + v). |
| BA8 | Met deksel (D5) zijn de schakelaars en vo, vb niet zichtbaar en zonder effect. |
| BA9 | UI (`Bakkentorenpaneel.svelte`, groep Instellingen): onder "Speling tussen lagen v" de twee schakelaars (checkbox). Is een schakelaar uit, dan staat eronder een getalveld "Afstand onder vo" of "Afstand boven vb" (te wijzigen, min 0). Sleutels: `bt.meeOnder`, `bt.meeBoven`, `bt.vo`, `bt.vb`, `bt.uitlegVast`. EN: "Bottom box moves", "Top box moves", "Gap below vo", "Gap above vb". |
| BA10 | `afgeleid` krijgt `vo`, `vb` en `vTussen` (v′). Stuklijst, handleiding, botsingscontrole en 3D gebruiken alleen `lagen[].y0` en `afgeleid`: controleer dat geen code zelf nog `t + v + (i − 1)(hb + v)` uitrekent (`grep -rn "hb + v\|(n + 1)" src/boxbuilder`). |
| BA11 | Test (kern, `tests/h17-bakkentoren.test.ts`): D1 standaard (H 160, n 5, v 1), beide vast. Zet v op 3. De onderkant van laag 1 blijft gelijk. De bovenkant van laag n blijft gelijk. hb wordt kleiner. Zet "onderste beweegt mee" aan en v op 3: laag 1 schuift 2 omhoog. Oud bestand zonder de nieuwe parameters: alle y0 en hb gelijk aan 0.8.1. Bakhoogte vast: laag 1 blijft, H groeit met 2·(n − 1). Met deksel: geen verschil met 0.8.1. |

## E. Papierbibliotheek met scans en papier in 3D

### E1. De bibliotheek (opslag en beheer)

| # | Regel |
| --- | --- |
| PB1 | Regeldocument: nieuw hoofdstuk "26. Papierbibliotheek en papier in 3D (vanaf 0.8.2)" met de regels PB, PR en PO uit dit plan. |
| PB2 | De bibliotheek staat op schijf, zoals de steekbinding (K9): `Documenten\Bound\Boxbuilder\Papierbibliotheek\`. Per papier: de scan (origineel), een werkbeeld en één regel in `bibliotheek.json`. In de browser (ontwikkelen, Playwright): in het geheugen, zoals `GeheugenBestanden`. |
| PB3 | Een regel in `bibliotheek.json`: `id` (uniek, blijft gelijk), `naam`, `breedte` en `hoogte` in mm, `looprichting` (optioneel: "breedte" of "hoogte"), `soort` ("papier" of "linnen"), `kleur` (gemiddelde kleur van de scan, hex), `origineel` (bestandsnaam), `werkbeeld` (bestandsnaam), `toegevoegd` (datum). Controleer het bestand met zod. |
| PB4 | Toegestane scans: JPG, PNG, WebP. Een ander formaat (bijv. TIFF): melding "Dit formaat kan Bound niet lezen. Bewaar de scan als JPG of PNG." Het bestand komt niet in de bibliotheek. |
| PB5 | Werkbeeld: de scan verkleind tot de lange zijde ≤ 4096 px (en ≤ `maxTextureSize` van de grafische kaart), als JPG kwaliteit 0,9. Maak het met `createImageBitmap` en een canvas. Het origineel verandert niet. |
| PB6 | Toevoegen: een venster "Papierbibliotheek" met een raster van kaarten (miniatuur, naam, maat in mm). Knop "Scan toevoegen…" (meer bestanden tegelijk). Per nieuwe scan een formulier: naam (standaard de bestandsnaam), breedte, hoogte, looprichting, soort. Knoppen "Bewaren" en "Annuleren". |
| PB7 | Maat voorinvullen: heeft de scan een resolutie (dpi in JFIF of PNG `pHYs`), vul dan breedte en hoogte in uit pixels en dpi. De gebruiker kan de maat altijd wijzigen. |
| PB8 | Verhouding controleren: wijkt (breedte / hoogte in mm) meer dan 2 % af van (breedte / hoogte in pixels), dan toont het formulier een waarschuwing: "De verhouding van de scan past niet bij de maat. Het patroon wordt dan uitgerekt." Twee knoppen: "Hoogte uit de scan nemen" (breedte blijft, hoogte = breedte × px-hoogte / px-breedte) en "Toch bewaren". |
| PB9 | Bewerken: naam, maat, looprichting en soort zijn te wijzigen (contextmenu of dubbelklik). PB8 geldt ook hier. |
| PB10 | Verwijderen: knop en toets Del, met bevestiging. De bestanden gaan naar de prullenbak van Windows (bestaande Rust-opdracht `naar_prullenbak`). Ontwerpen die het papier gebruiken, werken door met de kleur (B4). |
| PB11 | Dezelfde naam bestaat al: vraag "Vervangen" / "Beide bewaren" ("<naam> 2") / "Annuleren" (zoals D4 in plan 0.7.4). |
| PB12 | Test (kern en UI): voeg twee scans toe (een PNG met dpi, een JPG zonder dpi). De PNG krijgt de maat uit de dpi. Een TIFF geeft de melding uit PB4. Een verkeerde verhouding geeft de waarschuwing uit PB8. Herstart: de bibliotheek is er nog. Verwijder een papier: weg uit de lijst. |

### E2. Papier uit de bibliotheek kiezen ("+ Papier toevoegen")

| # | Regel |
| --- | --- |
| PB13 | De knop "+ Papier toevoegen" in het palet (`Palet.svelte`) en de knop "+ papiersoort" in het papierpaneel openen een klein menu (popup, `plaats.ts`) met twee regels: "Nieuw papier (kleur)" (het gedrag van nu, `voegPapierToe`) en "Uit de bibliotheek…". |
| PB14 | "Uit de bibliotheek…" opent de Papierbibliotheek in kiesstand. Een klik (of dubbelklik) op een kaart: het papier komt in het palet als extra rol, het penseel staat aan met dit papier, het venster sluit. Meer papieren tegelijk kiezen mag (Ctrl-klik, knop "Toevoegen"). |
| PB15 | `Papiersoort` krijgt het optionele veld `bibliotheek` (id uit PB3). Neem ook in zod op (V4). Bij het kiezen krijgt de papiersoort: naam, kleur (gemiddelde kleur), soort, en één vel met de maat en de looprichting uit de bibliotheek (`aantal` 1). Zo werkt de papierindeling (H16, aftekentekening) direct met de echte velmaat. |
| PB16 | In het palet en in het papierpaneel toont een bibliotheekpapier een kleine miniatuur in plaats van de kleurstip. De naam en de vellen blijven te wijzigen. De kleur blijft te wijzigen (voor de PDF). |
| PB17 | Een al gekozen bibliotheekpapier opnieuw kiezen geeft geen tweede rol: het penseel gaat aan met de bestaande rol. |
| PB18 | Test: kies een papier uit de bibliotheek. Het palet heeft een extra rol met miniatuur. Het penseel staat aan. Het papierpaneel toont één vel met de maat van de scan. Bewaren → openen: `bibliotheek` is er nog. |

### E3. Het papier op het 3D-model

| # | Regel |
| --- | --- |
| PR1 | Een vlak met een bibliotheekpapier toont in 3D de scan als textuur. Een vlak met een gewoon papier toont de kleur (zoals nu). Het oplichten (oranje, `staat.oplichten`) en het hover-effect van het penseel gaan vóór de textuur. |
| PR2 | **Ware maat, niet rekken.** 1 mm op het model = 1 mm op het papier. De schaal is in beide richtingen gelijk. Een vlak dat kleiner is dan het vel toont een deel van het vel. Een vlak dat groter is dan het vel toont het patroon herhaald (dat is ook zo bij twee vellen naast elkaar; de papierindeling geeft al een melding). |
| PR3 | **Rechtop (standaard).** Bepaal per zijvlak de richting "boven" van het beeld: de wereldrichting omhoog (+y), geprojecteerd op het vlak. Is die projectie bijna nul (een liggend vlak: bodem, deksel, dak), dan is "boven" de richting naar achter (−z). "Rechts" = boven × normaal, zodat het beeld van buiten gezien niet gespiegeld is. Dit geldt ook voor prisma's en schuine vlakken. |
| PR4 | **Doorlopend patroon.** De UV-coördinaten zijn wereldmaten in mm (in de gesloten stand), langs "rechts" en "boven" uit PR3. Zo sluiten twee vlakken in hetzelfde vlak (bijv. twee blokken van één bekledingsvlak) naadloos aan. Het midden van de scan ligt op het midden van het bekledingsvlak (omvattende doos van al zijn zijvlakken). Op een hoek (twee vlakken haaks) mag een naad in het patroon zitten. |
| PR5 | De UV-coördinaten horen bij de geometrie van het blok in de gesloten stand. Een klep, deksel of helft die draait of schuift, neemt het patroon mee. |
| PR6 | Techniek (`src/boxbuilder/drie-d/weergave.ts`): `Zijdekleuren` krijgt een tweede vorm voor een zijde: `{ kleur, papier: { bibliotheek, breedte, hoogte, draai, midden } }`. Eén `THREE.Texture` per bibliotheekpapier, gedeeld door alle vlakken (wrap `RepeatWrapping`, `SRGBColorSpace`, mipmaps, `anisotropy` = maximum). Schaal, draai en midden staan in de UV's, niet in de textuur. Laad het werkbeeld met `readFile` → `Blob` → `createImageBitmap` (geen wijziging in de CSP of het asset-protocol nodig). |
| PR7 | Laadt de textuur nog, of ontbreekt het werkbeeld (B4), dan toont het vlak de kleur. Geen foutmelding in 3D. In het papierpaneel staat bij dat papier: "Scan niet gevonden in de bibliotheek." |
| PR8 | Geheugen: ruim een textuur op (`dispose`) als geen vlak het papier meer gebruikt en bij het sluiten van het ontwerp. |
| PR9 | `kleurenInBeeld()` (rooktest) meldt voor een vlak met textuur de id van het bibliotheekpapier. Maak een tweede hulpfunctie `uvVan(blokId, zijde)` voor de tests. |
| PR10 | Test (kern, geen DOM): een functie `papierUv(zijvlak, vlakMidden, papier, draai)` in `src/boxbuilder/kern/` (geen three). Een staand vlak van 100 × 50 met een vel van 200 × 100: de UV-breedte is 0,5 en de UV-hoogte is 0,5 (geen rek). Boven op het staande vlak = v groter. Een liggend vlak: boven = −z. Twee blokken naast elkaar in één vlak: de UV loopt door. Test (UI): bekleed de buitenkant van de scharnierdoos met een bibliotheekpapier. De textuur is zichtbaar. Open het deksel: het patroon gaat mee. |

### E4. Oriëntatie aanpassen

| # | Regel |
| --- | --- |
| PO1 | Per bekledingsvlak een draai: 0°, 90°, 180° of 270° (B3). Veld `draai` (optioneel) in `Bekledingslaag`, ook in zod (V4). Ontbreekt = 0° = rechtop (PR3). |
| PO2 | De draai draait het beeld om het midden uit PR4. Bij 90° en 270° wisselen breedte en hoogte van het vel. Er is nooit rek (PR2). |
| PO3 | Tool in 3D: het penseel staat uit. Klik op een vlak met een bibliotheekpapier. Een kleine popup verschijnt bij de muis (`plaats.ts` met `punt`). Inhoud: knop ⟲ (−90°), knop ⟳ (+90°), knop "Rechtop" (terug naar 0°), en de huidige hoek. Geen titel. Esc of een klik buiten de popup sluit hem. |
| PO4 | Sneltoets: het penseel staat aan, de muis staat op een vlak met een bibliotheekpapier. Toets R = +90°, Shift+R = −90°. Niet tijdens typen in een veld (zoals PS4). |
| PO5 | In het paneel "Papier per vlak" (`Toewijzing.svelte`) staat bij een vlak met een bibliotheekpapier dezelfde ⟲ / ⟳ en de hoek. |
| PO6 | Een draai verandert alleen 3D. Geen invloed op uitslagen, papierindeling, looprichting of PDF in 0.8.2. |
| PO7 | Sleutels: `papier.draai`, `papier.draaiLinks`, `papier.draaiRechts`, `papier.rechtop`. EN: "Orientation", "Rotate left", "Rotate right", "Upright". |
| PO8 | Test: draai een vlak 90°. De UV-richting "boven" draait mee. Bewaren → openen: de draai blijft. "Rechtop" zet de draai op 0°. Andere vlakken met hetzelfde papier veranderen niet. |

---

## F. Afronden

| # | Regel |
| --- | --- |
| F1 | Draai `npm test` en `npm run check`. Draai de Playwright-tests van de delen (`npm run test:ui`). |
| F2 | Proef met de hand in `npm run tauri dev`: TN6, EM8, GS7, BA11, PB12, PB18, PR10, PO8. |
| F3 | Schrijf de wijzigingen in `CHANGELOG.md` onder 0.8.2. Noem de nieuwe regelcodes, de nieuwe velden in het bestand (`meeOnder`, `meeBoven`, `vo`, `vb`, `sluiting.aantal = 0`, `bibliotheek`, `draai`) en de verplaatsing van `MapOpenen` naar `src/gedeeld/ui/`. |
| F4 | Niet in 0.8.2 (later, na overleg): de scan in de PDF (aftekentekening, handleiding); een vrije hoek en verschuiven van het patroon; een doorlopend patroon om een hoek; "Geen sluitpennen" bij chitsu en bakkentoren; de melding "Map openen" na een SVG-export. |
| F5 | Stop en vraag alleen bij een regel die onduidelijk is of een besluit B1–B5 dat niet werkt (W5). |
