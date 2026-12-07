# Bound – bouwplan 0.8.7, deel A: herstel, gevouwen inzet, Magneetdoos als basisdoos, magneet op modules, venster

> Dit is deel A van 2 (hoofdstuk 0 t/m 7: staat, omvang, keuzes, cloud, begrippen, gegevens, regels). Deel B heeft hoofdstuk 8 t/m 15 (handleiding, bediening, grenzen, tests, werkplan, agents, werkregels, opdracht) en de bijlage.

**Datum:** 7 december 2026.
**Voor:** Claude Code (uitvoering, in een cloudsessie) en de gebruiker (besluiten).
**Vorige documenten:** het plan 0.8.5 (hoofdstuk 7, 8, 9, 12), het bouwplan 0.8.5, het bouwplan 0.8.6, het regeldocument (H27, H28, H30), `docs/status/0.8.6-modulair.md`, `docs/0.8.6/blinde-lezer.md`.
**Bekeken voor dit document:** de repo op 7 december 2026 (branch `0.8.6-modulair`, versie 0.8.6), het statusbestand en het changelog van 0.8.6, vier pagina's uit de PDF's van 0.8.6, de CI-workflow, `playwright.config.ts` en de documentatie van Claude Code voor cloudsessies.

---

## 0. Samenvatting

- 0.8.7 bouwt fase 5 van het plan: de **gevouwen inzet** van vouwkarton, de **Magneetdoos als basisdoos**, de **magneet op een lade, klep of deurtje** en het **venster in een klep**.
- 0.8.7 begint met **herstel van 0.8.6**: de matrix naar 0 en de open punten V95 t/m V129.
- Het werk kan draaien **terwijl de pc uit staat**: in een cloudsessie van Claude Code op de GitHub-repo. Hoofdstuk 4 heeft de regels. De bijlage in deel B zegt hoe de gebruiker de sessie start.
- De eerste cloudsessie is ook de eerste keer dat de tests op Linux lopen. Stap A meet dat, vóór er iets verandert.
- Drie stops. Tussen de stops wacht Claude Code niet op een antwoord: hij neemt zijn voorstel, noemt het "voorlopig" en gaat door.
- Na de tweede stop kan 0.8.7 uitkomen (herstel, inzet, Magneetdoos als basisdoos). De rest kan dan in 0.8.7.1.

---

## 1. Uitgangspunt: de staat van 0.8.6

| Onderwerp | Staat |
| --- | --- |
| Stappen A t/m N van het bouwplan 0.8.6 | Alle klaar. Versie 0.8.6 is samengevoegd in `main` (pull request #13, 7 dec 2026). |
| Tests | `npm test`: 4492 groen, 39 s. Playwright: 197 groen, 22 overgeslagen. Referenties: 30. |
| Matrix | 838 van 840 groen. Rood: V122 en V123. |
| Kaarten | 27: de 23 van 0.8.5 en Sieradendoos, Theedoos, Doos met luikjes, Ladedoos. |
| Rekentijd van de controle | Ten hoogste 1,5 s in Node (Sieradendoos, Doos met luikjes). Niet gemeten in de browser. |

Open punten die 0.8.7 oppakt (stap B):

| # | Punt |
| --- | --- |
| V122 | Matrix rood: een losse bak met een eigen dek dekt in het beeld "lijm op de steunen" de steunen af. |
| V123 | Matrix rood: een richel aan de scharnierzijde van een klep; het beeld toont lijm zonder lijmvlak. |
| V115 | Twee lades boven elkaar aan dezelfde kant geven delen die elkaar overlappen. Geen besluit. |
| V114 | Een wandstrook van 3 mm boven een volle opening is broos. Geen besluit. |
| V95, V99, V100 | Bekleding rond een opening: het binnenvel bij een volle opening; de naad van de strook; een eigen ronde voor de laatste wand. |
| J-9 | De kubus in het beeld volgt de bak niet. |
| V107–V110 | De maat van de halve maan in het beeld; de naam "Achterkant lade"; de boog in een opleg; het kader `straal`. |
| V124–V129 | Engels (namen van uitslagdelen, zinnen langer dan 15 woorden, komma in maten) en drie beelden (code van de scharniersteun, deksteunen niet te zien, label onder een pijl). |
| V57 | Twee fouten bij "lade passen" in de oudere templates (O4, O5 en de andere lades). |
| B-1 t/m B-3 | Punten van de blinde lezer bij de Magneetdoos. |
| Klein | MR29 is niet bekeken in 3D. De naam van P10 op het linnenvel raakt P9. De rij "N … open" staat nog in het overzicht van het statusbestand. `kern/modulair/modules.ts` is 103 kB. |

Lessen uit 0.8.6:

| # | Les | Gevolg in 0.8.7 |
| --- | --- | --- |
| LS8 | De schermtests liepen niet van stap H tot N. Aan het eind waren er 5 rood. | Playwright loopt na elke stap met bediening en bij elke stop (W11). |
| LS9 | De lijst "Open voor 0.8.7" miste vier punten. | Het statusbestand heeft één tabel "Open" met elk V-nummer en zijn staat (W12). |
| LS10 | Vier oude referenties veranderden in stap M2, buiten G1. | Een oude referentie verandert alleen in een stap die dit bouwplan noemt (G1, W9). |
| LS11 | De matrix was bij de release niet 0. | De matrix is 0 bij elke stop. Lukt dat niet, dan staat het bovenaan het rapport (W2). |

---

## 2. Omvang

| In 0.8.7 | Niet in 0.8.7 |
| --- | --- |
| Draaien in de cloud: nulmeting op Linux, Playwright met Chrome (hoofdstuk 4) | De .msi lokaal bouwen (de CI op GitHub doet dat) |
| Herstel van 0.8.6: de tabel in hoofdstuk 1 | `herzien` voor alle oude kaarten; kraagdoos en chitsu (0.9) |
| **Gevouwen inzet** van vouwkarton: materiaal, uitslag, uitsnedes, lippen, recept (H29) | Plateau van grijsbord; verdiept bed van gelijmde lagen (I14, later) |
| **Uitsnede-editor** en een kleine **voorwerpenlijst** | Een SVG-pad inlezen als uitsnede (K6, later); "de cel neemt de maat van het voorwerp over" (MR8, later) |
| **Magneetdoos als basisdoos** | Pen en lus op de Magneetdoos; magneetfolie |
| **Magneet op een lade** (ladevanger), **klep, dekseltje en deurtje** | Houdkracht in gram |
| **Venster** in een klep, dekseltje of dichte bovenkant | Spiegel; een venster dat geen rechthoek is |
| Kaarten: Magneetdoos met inzet, Magneetdoos met lade, Doos met venster | Klepstop, valse bodem, schuifdeksel, valklep, lade in een losse bak, frontplaat (later) |
| | Toren, zwenkniveaus, oude templates omzetten (0.9) |

Bouw niets uit de rechterkolom "alvast".

### 2.1 Bewaard voor later

De gebruiker wil deze twee ideeën bewaren (7 dec 2026). Zij horen niet bij 0.8.7. Zij mogen niet verloren gaan.

| # | Idee | Wat 0.8.7 doet | Wanneer |
| --- | --- | --- | --- |
| BL1 | **Lades boven elkaar aan dezelfde kant, met de constructie van de Ladekast.** Eén opening over alle lades. De tussenbodem loopt door tot de buitenkant van de wand. Zijn voorrand is bekleed en ligt in het zicht tussen de ladefronten, zoals de legplank van de Ladekast (O5). Geen wandstrook tussen de lades. | De app weigert twee volle openingen boven elkaar in één wand (K3, HS3). | 0.9, bij het omzetten van de Ladekast naar een modulaire beschrijving. |
| BL2 | **Een SVG-pad inlezen als uitsnede van een inzet** (IZ4 van het plan 0.8.5). De app zet het pad om in een veelhoek. De gebruiker schaalt en plaatst de vorm in de uitsnede-editor. | De uitsnede is een rechthoek, afgeronde rechthoek, cirkel, ovaal of veelhoek met vrije punten (K6). | Later; de gebruiker kiest de versie. |

| # | Regel |
| --- | --- |
| BL3 | Claude Code neemt BL1 en BL2 in stap C over in het regeldocument: BL1 in de tabel "Later" van 27.10 en van 30.2; BL2 in de tabel "Later" van H29. Een test controleert dat beide rijen er staan. |
| BL4 | De weigering van HS3 heeft in de code de verwijzing `// BL1: later, zoals de Ladekast (bouwplan 0.8.7, 2.1)`. De vormenlijst van de uitsnede heeft de verwijzing `// BL2: SVG-pad inlezen, later`. |
| BL5 | De ontwerpen van 0.8.7 sluiten BL1 en BL2 niet uit: `Uitsnede.vorm` is een gesloten lijst die een waarde erbij kan krijgen; de veelhoek bewaart zijn punten in mm, zodat een ingelezen pad dezelfde gegevens gebruikt. |
| BL6 | BL1 en BL2 staan ook als I15 en I16 in hoofdstuk 9 van het plan 0.8.5, en in de tabel "Open" van het statusbestand met de staat "bewaard". |

---

## 3. Keuzes voor de gebruiker

Elke keuze heeft een voorstel. **Zonder antwoord geldt het voorstel.** De gebruiker kan een keuze veranderen vóór de start, of bij STOP 1.

| # | Keuze | Voorstel | Waarom |
| --- | --- | --- | --- |
| K1 | **Volgorde.** | Herstel → inzet → Magneetdoos als basisdoos → magneet op modules → venster. | De inzet is de wens uit het eerste bericht. De magneet op een klep vraagt het meeste nieuwe ontwerp en komt daarom laat. |
| K2 | **Wachten bij een stop.** | Claude Code wacht bij STOP 1, STOP 2 en STOP 3. Tussen de stops wacht hij niet (W6). | STOP 1 heeft de nieuwe regels en doorsneden. Alles daarna bouwt daarop. De gebruiker kan vanaf zijn telefoon antwoorden. Wil de gebruiker dat de sessie doorloopt, dan zet hij in de startprompt: "Wacht niet bij STOP 1 en STOP 2." |
| K3 | **V115: twee lades boven elkaar aan dezelfde kant.** | Het gereedschap weigert, met de remedie "Zet de tweede lade aan een andere kant, of gebruik de Ladekast". | Klein en veilig. De goede constructie is die van de Ladekast (één opening, de rand van de tussenbodem in het zicht). Die komt met het omzetten van de templates in 0.9. Bewaard als BL1 (2.1). |
| K4 | **V114: een smalle strook boven een volle opening.** | Is de strook lager dan 8, dan vervalt zij; de opening loopt tot de bovenrand. | Een strook van 3 mm breekt. |
| K5 | **V57: "lade passen" in de oudere templates.** | Wel herstellen, in een eigen stap (B6). Er veranderen ongeveer 21 oude referenties; alleen door deze twee fouten. | Het besluit V57 van 0.8.6 zei dit al. |
| K6 | **Vormen van een uitsnede.** | Rechthoek, afgeronde rechthoek, cirkel, ovaal en veelhoek (punten slepen, hoeken afronden). Geen SVG-pad inlezen. | De veelhoek met vrije punten geeft elke vorm. Een SVG-pad inlezen is een eigen functie. Bewaard als BL2 (2.1). |
| K7 | **Voorwerpenlijst.** | Klein: naam, vorm, lengte, breedte, hoogte. Bewaard in de bibliotheek. De gebruiker kiest een voorwerp in de uitsnede-editor. | De uitsnede volgt dan de maat van het voorwerp (IZ5). |
| K8 | **Aanslagvlak voor een magneet op een klep of deurtje.** | Klep en dekseltje: een **magneetvlak**, een plaat van 20 breed onder de vrije rand, op een steun. Deurtje: de aanslag wordt 20 breed op de plaats van de magneet. Claude Code toont beide als doorsnede bij STOP 1. | Een magneet van 10 × 10 heeft 20 × 20 nodig (MG6). |
| K9 | **Venster.** | Een open gat (standaard), of met een vel folie tussen het dek en de spiegel. | De folie is een hulpmiddel in de stuklijst. |
| K10 | **Uitsnede met lippen.** | Rechthoek en afgeronde rechthoek: twee lippen langs de lange zijden (H-snede). Cirkel en ovaal: acht punten (stersnede). Veelhoek: alleen open. | Zo houdt de inzet op de afbeelding `magneetdoos` zijn voorwerp vast. |

---

## 4. Onbeheerd draaien in de cloud

Een cloudsessie van Claude Code draait op een machine van Anthropic, op een verse kopie van de GitHub-repo. De sessie loopt door als de pc van de gebruiker uit staat. De gebruiker volgt en stuurt de sessie vanaf elk apparaat. Bron: `https://code.claude.com/docs/en/claude-code-on-the-web` en `https://code.claude.com/docs/en/cloud-environments`.

| # | Regel |
| --- | --- |
| CL1 | **Bron is GitHub.** De sessie werkt op `IceHedged/boxbuilder`. Alles wat de sessie nodig heeft, staat in de repo op GitHub: dit bouwplan (deel A en B), het bouwplan 0.8.6, het plan 0.8.5, het regeldocument. Ontbreekt een document, dan stopt Claude Code en meldt hij het. |
| CL2 | **Begin.** Dit bouwplan staat op de branch `plan-0.8.7` (van `main`, 7 dec 2026, na pull request #13). Maak de branch `0.8.7-inzet` van `plan-0.8.7`. Is `main` daarna veranderd, voeg `main` dan eerst samen in de nieuwe branch en meld het. Open meteen een concept-pull-request (draft) naar `main`. |
| CL3 | **De machine.** Linux, 4 processorkernen, 16 GB geheugen, 30 GB schijf. Node 22 staat klaar (de CI gebruikt 24). Chrome staat op het pad in `CHROME_PATH`. Er is geen Windows, geen Edge en geen venster van de app. |
| CL4 | **Playwright.** `playwright.config.ts` gebruikt nu Edge (`channel: "msedge"`). Maak dit afhankelijk van het systeem: op Windows en in de CI blijft het Edge; op Linux gebruikt de test de Chrome van `CHROME_PATH`. Geen test verandert. Toont Chrome zonder grafische kaart geen 3D, zoek dan de juiste startopties; lukt dat niet, meld het (W10). |
| CL5 | **De app.** De Tauri-app en de .msi bouwen niet in de cloud. De bediening loopt als gebouwde webversie (`npm run build`, `npm run preview`) met Playwright, zoals de schermtests. De .msi komt uit de CI op GitHub (windows-latest). |
| CL6 | **De CI is de Windows-controle.** Na elke push bij een stop leest Claude Code de uitkomst van de CI (`gh pr checks`). Een rode CI is een fout van de stap. |
| CL7 | **Tijd per opdracht.** Een opdracht op de voorgrond mag ten hoogste 10 minuten duren; op de achtergrond ongeveer 30 minuten. De hele matrix duurde lokaal 11 minuten. Draai de matrix daarom in delen (`vitest --shard`) of op de achtergrond met een logbestand. Een afgebroken loop telt niet als groen. |
| CL8 | **Na elke stap: vastleggen, pushen, status bijwerken.** Een sessie die stil ligt, kan haar machine verliezen. Wat niet gepusht is, is dan weg. |
| CL9 | **Hervatten.** Het statusbestand `docs/status/0.8.7-inzet.md` begint met een tabel: stap, staat, laatste commit. Een nieuwe sessie leest die tabel en gaat verder bij de eerste stap die niet "klaar" is (de hervatprompt staat in deel B, hoofdstuk 15). |
| CL10 | **Zichtbaar op een telefoon.** PDF's, beelden per pagina en schermbeelden van de bediening staan in `docs/0.8.7/` op de branch. Elke PDF krijgt een **contactblad**: één PNG met alle pagina's klein. Bij een stop zet Claude Code het rapport ook als commentaar in het pull request, met de paden. |
| CL11 | **Hulpprogramma's.** Het nakijken van een PDF gebruikte `pdftotext` en een omzetting naar PNG. Stap A controleert of die er zijn. Zo niet: installeer ze (`apt-get install -y poppler-utils`) of gebruik een pakket uit npm; meld wat is gekozen. |
| CL12 | **Netwerk.** De standaardomgeving bereikt npm en GitHub. Is een ander adres nodig, dan stopt Claude Code niet: hij meldt het en kiest een weg zonder dat adres. |
| CL13 | **Limieten.** De sessie telt mee voor de limieten van het abonnement. Stopt de sessie op een limiet, dan gaat een nieuwe sessie verder met CL9. |
| CL14 | **Niet in de cloud.** Niets samenvoegen in `main`, geen tag, geen release. Het pull request blijft concept tot de gebruiker bij STOP 3 akkoord geeft. |

---

## 5. Begrippen (nieuw)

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
| **Ladevanger** | Een magneetpaar dat een lade dicht houdt. |
| **Magneetvlak** | Een plaat van grijsbord onder de vrije rand van een klep of dekseltje, met een magneet erin. |
| **Venster** | Een gat (H30) in een dek, om in de cel te kijken. |
| **Folie** | Een doorzichtig vel achter een venster. |
| **Voorlopig** | Een voorstel dat Claude Code heeft uitgevoerd zonder antwoord van de gebruiker (W6). |

---

## 6. Gegevens

Alle velden zijn optioneel. Een bestand van 0.8.6 opent en geeft dezelfde uitvoer (G2).

| # | Regel |
| --- | --- |
| MD18 | `Module = LosseBak \| Lade \| Inzet`. `Inzet = { soort: "inzet", materiaal?, hoogte?, speling?, uitsnedes: Uitsnede[] }`. `hoogte` en `speling` zijn een `Parameter`: berekend, en vrij te geven (B15). |
| MD19 | `Uitsnede = { vorm, x, y, l, b, straal?, punten?, draai?, soort: "open" \| "lippen", vinger?, voorwerp?, speling? }` met `vorm: "rechthoek" \| "afgerond" \| "cirkel" \| "ovaal" \| "veelhoek"`. `x` en `y` zijn het midden van de uitsnede, gemeten vanaf de hoek linksvoor van het plateau. |
| MD20 | `Voorwerp = { id, naam, vorm, l, b, h }`. De lijst staat in de bibliotheek, naast de materiaalprofielen. Een uitsnede bewaart een kopie van de maten, niet alleen het id. |
| MD21 | **Vouwkarton** is een categorie in de papierbibliotheek (H26): naam, gewicht, dikte, kleur, velformaat, looprichting. Eén standaard: "Vouwkarton 350 g", 0,5 dik, 500 × 700. |
| MD22 | `TemplateResultaat` krijgt `vouwkarton`: de delen van vouwkarton, elk met een omtrek, snijlijnen en rillijnen. De stuklijst krijgt de groep "Vouwkarton". |
| MD23 | `Modulair.basis: "bak" \| "scharnier" \| "magneet"`. Bij "magneet" gelden de velden van de template `magneetdoos` (hoogte van K4, de sluiting). |
| MD24 | `Lade.vanger?`, `Dek.magneet?` en `Deur.magneet?`: elk `{ magneet, paar: "magneet" \| "staal", plaats? }`, zoals `sluiting.magneet` (H28). |
| MD25 | `Dek.venster?: { x, y, l, b, folie? }`. Alleen bij de soorten vast (dichte bovenkant), los en klep. |
| MD26 | `pasToe` krijgt de gereedschappen `inzet`, `uitsnede`, `magneetModule` en `venster`. Elke weigering heeft een reden en een remedie (MR22). |

---

## 7. Regels (voorstel voor het regeldocument)

Claude Code schrijft deze regels in stap C uit in het regeldocument, elk met een voorbeeld met getallen dat een test narekent. Waar "voorstel" staat, bevestigt de gebruiker de maat bij STOP 1.

### 7.1 Herstel van 0.8.6 (aanvulling op H27 en H30)

| # | Regel |
| --- | --- |
| HS1 | **V122.** Ligt een dek op steunen die een module in het beeld afdekt, dan ligt de lijm op de onderkant van het dek, langs de rand (zoals bij een dek op schotten). |
| HS2 | **V123.** Een richel aan de scharnierzijde van een klep vervalt: de scharniersteun is daar de drager (KP4). Het gereedschap toont dit in de geest. |
| HS3 | **V115** (K3). Twee volle openingen boven elkaar in één wand: weigering `weiger.openingBoven`, met de remedie van K3. |
| HS4 | **V114** (K4). Een strook boven een volle opening die lager is dan 8 vervalt, met haar spiegel. De opening loopt tot de bovenrand. |
| HS5 | **V95, V99, V100.** De volle opening in het binnenvel: de strook boven de opening is een eigen vel. De naad van een strook met openingen ligt achter-links (BK1), met de omslagen om de opening in een eigen ronde. De laatste wand van zo'n strook heeft een eigen ronde, met de kijkrichting van de ronde ervoor. Deze drie raken `bekleding/vouwreeks.ts`. Lukt een punt niet binnen W10, dan blijft het open en gaat de stap door. |
| HS6 | **Beelden.** V125: de code van de scharniersteun staat naast de plaat, met een korte lijn. V126: de deksteunen onder een dekseltje zijn gestippeld te zien. V127: een label ligt niet onder een pijl; anders staat het ernaast met een korte lijn. J-9: de kubus volgt de stand van de bak. V107: het beeld van de halve maan meet tot het midden, zoals de zin. |
| HS7 | **Engels.** V124: de namen van uitslagdelen komen uit `uitslagdeel.<naam>` in nl en en. V128: BC22 (ten hoogste 15 woorden) geldt ook voor de Engelse zin; de matrix toetst beide talen. V129: een maat in het vak "Nodig" volgt het getal van de taal. |
| HS8 | **V57** (K5). In de oudere templates: bij "lade passen" staat geen "Lijm en kwast" bij Nodig, en het papier op de lade is niet doorzichtig. Alleen deze twee wijzigingen. De gewijzigde referenties staan met naam in het changelog. |
| HS9 | **Klein.** V108: "Achterkant lade" als LV alleen de achterkant is. V109: een opleg op een front met een halve maan heeft dezelfde boog. V110: het kader `straal` meldt een schot onder de duimuitsparing en een arm van het binnenkruis bij een grote straal. De naam van P10 op het linnenvel raakt geen ander deel. |
| HS10 | **Opruimen zonder gedrag te veranderen.** `kern/modulair/modules.ts` wordt gesplitst in een bestand per module (drager, dek, lade, klep, deurtje, greep). Bewijs: de 30 referenties en de matrix zijn gelijk vóór en na. |

### 7.2 Gevouwen inzet (nieuw hoofdstuk H29)

De regels IZ1 t/m IZ11 van het plan 0.8.5 (8.2) gelden. Hieronder staan ze kort, met de aanvullingen.

| # | Regel |
| --- | --- |
| IZ1 | Een inzet is één stuk vouwkarton: een plateau, vier zijden en vier lijmlippen. Hij staat op de vloer van de cel. Hij gebruikt geen drager en hij draagt niets. |
| IZ2 | Vouwkarton wordt niet bekleed. De kleur van het materiaal is de kleur van de inzet (MD21). |
| IZ3 | Plateau = de netto maat van de cel min de speling (standaard 0,5 per zijde). De zijden zijn zo hoog als het plateau. Uitslag = (lengte + 2 × hoogte) × (breedte + 2 × hoogte), plus vier lijmlippen van 12 breed met een schuine kant. De lijmlippen zitten aan de twee lange zijden. Claude Code stelt in stap C voor hoe de dikte van het vouwkarton in de vouw telt. |
| IZ4 | De vormen van een uitsnede: K6. Een inzet heeft nul of meer uitsnedes. |
| IZ5 | De gebruiker geeft de maat van het voorwerp. Uitsnede = voorwerp + 2 × speling (standaard 1,0). De uitsnede is vrij te geven: dan volgt zij het voorwerp niet meer. |
| IZ6 | Een uitsnede is **open** (het voorwerp zakt tot de vloer) of **met lippen** (K10). Een lip is ten hoogste zo lang als de hoogte van het plateau min 2 (voorstel). |
| IZ7 | Hoogte van het plateau = hoogte van de cel − de hoogte van het voorwerp boven het plateau − 3. Zonder voorwerp: de helft van de hoogte van de cel (voorstel). Raakt het voorwerp het deksel of een dek, dan volgt een melding met remedie. |
| IZ8 | Controles, elk met een melding en een remedie: binnenstraal ≥ 1,5; afstand tussen twee uitsnedes en van een uitsnede tot een vouwlijn ≥ 6; de uitslag past op het vel; een vouwlijn dwars op de looprichting. Een vingeruitsparing is 15 breed. |
| IZ9 | Uitvoer: de uitslag met snijlijnen (vol) en rillijnen (gestreept) in de weergave Uitslag, in de indeling van de vellen en in de print 1:1. Elke uitsnede heeft twee plaatsmaten (vanaf de linkerrand en de voorrand van het plateau) en haar maat. |
| IZ10 | Handleiding, een eigen recept: (a) snijd de omtrek, (b) snijd de uitsnedes, (c) ril de vouwlijnen, (d) vouw de zijden omlaag, (e) lijm de vier lijmlippen, (f) zet de inzet in de cel, (g) leg het voorwerp erin en controleer. Met lippen: tussen (c) en (d) "vouw de lippen omlaag". |
| IZ11 | De inzet is een onderdeel van de soort `inzet` (nieuw in de gesloten lijst; G7), met een samenvoeging "inzet" in zijn cel (verbinding: los). |
| IZ12 | **Waar.** In een cel met een vloer, van de doos of van een losse bak. Eén inzet per cel. Geweigerd, met reden en remedie: een cel met een lade, met een losse bak of met een eigen ruimte; een cel zonder vloer. |
| IZ13 | **Kaders** (voorstel). Plateau ten minste 40 × 40. Hoogte van de zijden ten minste 10 en ten hoogste de hoogte van de cel min 3. Het gereedschap weigert; een maat die het kader breekt, geeft een melding. |
| IZ14 | **Beweging.** De inzet is los: hij gaat recht omhoog uit de cel. "Uit elkaar" tilt hem op. INV5: de baan is vrij als wat boven de cel ligt open is. |
| IZ15 | **Invariant INV8.** Elke uitsnede ligt binnen het plateau met de marge van IZ8. Twee uitsnedes overlappen niet. De omtrek van de uitslag is één gesloten lijn zonder kruising. |
| IZ16 | **Gelijke inzetten** in gelijke cellen doen hun stappen samen (× n). |

### 7.3 Magneetdoos als basisdoos (H28, nieuw 28.10)

| # | Regel |
| --- | --- |
| MG17 | Met de basis "magneet" staat de bak van de modulaire doos in de kast K1–K4 van MG14. Voor de bak gelden alle regels van H27. Voor de kast gelden MG14–MG16. |
| MG18 | **Gelijkheid.** Een modulaire doos met de basis "magneet", één vak, één niveau en geen module geeft de stuklijst en de stappen van de template `magneetdoos` met dezelfde maten (zoals MK3). |
| MG19 | **Openingen en de kast.** Achter: geweigerd (de rug). Voor: toegestaan; de voorklep K4 ligt ervoor en opent eerst (MG16, MR29). Een knop aan de voorkant is geweigerd (hij raakt K4); een lusje en een halve maan mogen. Links en rechts: vrij. |
| MG20 | **Magneten boven de hoogste opening** (MG12). De lijst openingen is nu echt. De automatische plaats ligt ten minste 3 boven de hoogste opening in de voorwand en volgt MG6. Is er geen plaats, dan volgt een melding met de remedie "Maak de opening lager of zet de lade aan een andere kant". |
| MG21 | De voorklep K4 valt over de hele voorwand. Een deurtje of een lade aan de voorkant ligt in de dichte stand achter K4: INV5 en INV7 tellen K4 als het deel dat eerst opent. |

### 7.4 Magneet op een lade, klep, dekseltje of deurtje (H28, nieuw 28.11)

| # | Regel |
| --- | --- |
| MG22 | **Ladevanger.** Eén of twee paren. De ene magneet ligt in de buitenkant van de achterwand van de lade, de andere in de achtergrens van het ladevak (wand of schot). Beide liggen in een inkeping (MG5) en onder het papier (MG5a). Met een ladevanger vervalt de stopstrook van H11.5: de lade is zo diep dat de tussenlaag (MG7) ten hoogste 1,0 is (voorstel). |
| MG23 | **Klep en dekseltje** (K8). Het magneetvlak is een plaat van grijsbord van 20 breed, over de lengte van de vrije rand, op een eigen steun tegen de wand aan die zijde. De klep rust erop. De ene magneet ligt in de bovenkant van het magneetvlak, de andere in de onderkant van de klep. Een cel die korter is dan 60 haaks op de vrije rand krijgt geen magneet: weigering met reden. |
| MG24 | **Deurtje** (K8). De aanslag is op de plaats van de magneet 20 breed; 15 ervan ligt voor de opening. De ene magneet ligt in de aanslag, de andere in de binnenkant van het deurtje. |
| MG25 | MG6 (afstand tot de rand), MG7 (tussenlaag) en MG11 (veiligheid op het voorblad) gelden voor elk paar. Het recept is MG10, één keer per paar, vóór het bekleden van de twee platen. |
| MG26 | Een magneet op een module is een keuze per module. Standaard: geen. |

### 7.5 Venster (H30, nieuw 30.3)

| # | Regel |
| --- | --- |
| VN1 | Een venster is een gat (OP1) in een dek van de soort vast (dichte bovenkant), los of klep. Niet in een tussenbodem. Eén venster per dek. |
| VN2 | Het venster is een rechthoek. Rondom blijft ten minste 15 dek staan (voorstel). Standaard: het dek min 20 rondom. Een dek dat daarvoor te klein is, krijgt geen venster: weigering met reden. |
| VN3 | **Bekleden** volgt OP6: het bovenvel krijgt de omslag om de randen van het gat; de spiegel aan de onderkant heeft een gat dat 2 groter is (voorstel). |
| VN4 | **Folie** (K9). Een vel van (venster + 2 × 10) ligt tussen de onderkant van het dek en de spiegel. Het staat in de stuklijst onder Hulpmiddelen. |
| VN5 | Het scharnier, het lipje, de knop en een magneet liggen ten minste 5 van het venster (voorstel). Past dat niet: weigering met reden en remedie. |
| VN6 | In 3D en in de beelden kijk je door het venster (OP7). De folie is een doorzichtig vlak. |
