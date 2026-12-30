# Bound – plan 0.9.10: koppeling met de papierlade en export voor de Kobo

27 december 2026, bijgewerkt op 29 december 2026. Status: alle keuzes gemaakt, klaar om te bouwen. Staat op de branch `plan-0.9.10`.

Dit plan heette eerder 0.9.8 en 0.9.9. Die nummers zijn gebruikt voor het hoofdmenu en het onderhoud. Is 0.9.10 bezet, neem dan het volgende nummer.

Deel 1, de papierlade: hoofdstuk 3, 4 en 5. Deel 2, de Kobo: hoofdstuk 11. De andere hoofdstukken gelden voor allebei. De delen hangen niet van elkaar af: loopt het ene vast, dan kan het andere uitkomen.

**Bekeken:** GitHub `IceHedged/boxbuilder`, `main` op `v0.9.9` (29 december). Er is niets in de repo veranderd.

**Nieuw op 29 december:** de gebruiker draait en zoomt het beeld van een papier zelf in de papierlade. Het palet en alle andere voorbeelden in Bound tonen altijd precies dat beeld (PL4, PL5, PL9, PL13, PL14).

## 1. Kort

- Bound leest straks naam, soort, beeld en velmaat uit de papierlade (`Documenten\Atelier Zadoks\Papierlade\papierlade.js`; het formaat staat in hoofdstuk 12).
- Het palet en de kaarten tonen het beeld uit de papierlade, met dezelfde draaiing en dezelfde zoom. Een wijziging daar is binnen enkele seconden in Bound te zien.
- Het patroon staat in 3D op ware grootte, omdat de maat van het beeld en de maat van het vel uit elkaar gaan.
- Bestaande ontwerpen blijven hun papier vinden: de lade bewaart de id's van Bound.
- De rekenkern van de dozen, de uitslagen en de handleiding veranderen niet.
- Het exportscherm krijgt een regel "Kobo": de handleiding met één handeling per pagina, als `.cbz`, met een voorblad met titel en de afgemaakte doos (hoofdstuk 11).
- Omvang: vijf stappen, één STOP. Deel 1: één nieuw kernbestand en aanpassingen in ongeveer acht bestaande bestanden. Deel 2: drie nieuwe bestanden en aanpassingen in het exportscherm en de vertalingen.

## 2. Wat er veranderd is tot en met 0.9.9

0.9.7, 0.9.8 en 0.9.9 zitten in `main`. Vergeleken met de stand waarop dit plan is geschreven (`d054ee8b` voor de papierlade, `57bb4668` voor de Kobo):

| Bestand | Stand |
|---|---|
| `kern/papierbibliotheek.ts`, `ui/bibliotheekopslag.svelte.ts`, `ui/Palet.svelte`, `kern/bekleding/papieruv.ts`, `src-tauri/capabilities/` | ongewijzigd |
| `ui/Papierbibliotheek.svelte`, `ui/Papierpaneel.svelte`, `ui/WareGrootte.svelte`, `ui/Weergave3D.svelte` | klein: stijl, teksten, namen van panelen |
| `ui/studio/Studio.svelte` | 229 regels, maar het deel dat papier naar 3D brengt, is hetzelfde |
| `teken/beeld.ts`, `kern/instructie/camera.ts`, `kern/instructie/overig.ts` | groot (Kobo). De kopregels van `beeldSvg`, `tekenInstelling`, `tekenGebied`, `maatOpPapier`, `labelFouten` en `handleidingLui` zijn gelijk |
| `ui/export/ExportScherm.svelte`, `pdf/handleiding.ts`, `teken/stapblad.ts` | klein |

Paragraaf 25.14 en 26.9 van het regelboek zijn nog vrij. De Kobo-proef (11.2) is niet opnieuw gedraaid op 0.9.9.

**Werkwijze sinds 0.9.9:** `CLAUDE.md` in de repo is vernieuwd. De meetlat (`npm run meetlat:klein`) moet gelijk blijven, de basislijn in `tests/gouden/` verandert niet zonder akkoord, en `controle:volledig` hoort bij het eind. De naam van een vorm staat alleen in haar eigen map: dit plan heeft geen code per vorm nodig.

## 3. Wat er nu misgaat

Een `PapierRegel` heeft één `breedte` en `hoogte`, voor het vel én voor het beeld. `lm_roze_marmer` staat er met 300 mm, terwijl de scan 207,9 mm laat zien: het patroon is 44 % te groot. Zet je de goede velmaat erin, dan klopt het snijplan maar niet het patroon. Daarom heeft Bound twee maten nodig.

## 4. Proef met de echte gegevens

Een tijdelijke test op `0.9.7-omzetten` zette de hele papierlade om naar `PapierRegel`:

- 163 materialen, allemaal goedgekeurd door het bestaande zod-schema.
- 53 van de 54 oude papieren vinden hun regel via `bound.id`. De 54e, `sp (34)` (`pbmxp8rkkw`), is hetzelfde papier als `japans_waaiers` en staat in de lade als `bound_ook` bij P031.
- De bestaande tests van H26 zijn groen (56).
- Op 29 december herhaald op `v0.9.9`: weer 163 goedgekeurd en 56 groen.

Niet geprobeerd: de texturen in 3D en het lezen in de Tauri-app.

## 5. Regels (nieuwe paragraaf 26.9, voorvoegsel PL)

| # | Regel |
|---|---|
| PL1 | **Bron.** Bestaat `papierlade.js`, dan komen de papieren daaruit. De tekst na het eerste `window.PAPIERLADE = ` is JSON, gecontroleerd met zod. Onbekende velden zijn geen fout. |
| PL2 | **Id.** De id in Bound is `bound.id`; ontbreekt die, dan het nummer van de lade (P047). `bound_ook` is een tweede id voor hetzelfde papier. Een bestaand ontwerp houdt zo zijn papier. |
| PL3 | **Twee maten.** `PapierRegel` krijgt `beeldmaat {breedte, hoogte}` (optioneel). 3D (PR2) gebruikt de beeldmaat; de papierindeling en de PDF gebruiken de velmaat. Zonder `beeldmaat` geldt de velmaat, zoals nu. |
| PL4 | **Beeld voor 3D.** Het eerste beeld van het materiaal (`beelden[0]`), in de stand van de lade: `draai` graden met de klok mee (KZ6a). Bound maakt er een werkbeeld van volgens PB5, al gedraaid, en bewaart dat in `Papierbibliotheek\lade\`. Bij 90 en 270 wisselen breedte en hoogte van de beeldmaat. De zoom uit de lade geldt niet in 3D: daar staat het patroon altijd op ware grootte (PL3). Opnieuw als `draai`, of datum of grootte van de bron verandert. Pas maken als een ontwerp het papier gebruikt. |
| PL5 | **Palet en voorbeelden: altijd het beeld van de lade.** Elk voorbeeld van een papier uit de lade is `tegels\<id>.jpg`, ongewijzigd: het staal in het palet, de kaart in de papierbibliotheek en de miniatuur in het papierpaneel. De tegel is vierkant en al gedraaid en ingezoomd zoals in de lade. Bound vult het hele vak met de hele tegel en rekent zelf geen uitsnede, schaal of draaiing. Het staal op schaal 1 : 10 (controle 0.8.4) blijft alleen voor papier uit de oude bibliotheek. De kaarten laden hun beeld pas als ze in beeld komen (163 tegels zijn samen 53 MB). |
| PL6 | **Velmaat onbekend** (nu al het linnen en P029): geen vel in het ontwerp. Linnen krijgt dan de standaardbaan (G2), papier de status "geen-maat". Bound verzint geen maat. |
| PL7 | **Soort.** `linnen` blijft linnen; `papier` en `origami` worden papier. Een onbekende soort (later garen of karton) slaat Bound over. |
| PL8 | **Alleen lezen.** Bound schrijft niets in de papierlade. Bij een papier uit de lade vervallen Bewerken, Verwijderen en Categorie wijzigen; daarvoor staat er "Tonen in Verkenner", dat `papierlade.html` aanwijst. |
| PL9 | **Bijwerken, ook terwijl Bound open is.** Bound kijkt naar de datum van `papierlade.js`: bij focus, en elke 2 seconden zolang het venster zichtbaar is. Alleen bij een verandering leest het opnieuw. Is `tegel_versie` van een materiaal anders, dan laadt Bound die tegel opnieuw. De papierlade schrijft eerst de tegel en daarna `papierlade.js`; is de tegel toch niet leesbaar, dan blijft het vorige beeld staan en probeert Bound het bij de volgende ronde. PB23 en PB24 gelden: het open ontwerp krijgt de nieuwe waarden. |
| PL10 | **Voorraad.** Het papierpaneel toont wat er ligt, bijvoorbeeld "In de lade: 1 × 290 × 410, 1 × 260 × 120". De knop "Reken met wat er ligt" zet die stukken als vellen in het ontwerp. De bestaande indeling (H5, H9.3) zegt dan of het past. Is het papier op, dan een melding. Zonder de knop verandert het aantal vellen niet. |
| PL11 | **De oude bibliotheek blijft.** Papieren in `bibliotheek.json` waarvan de id niet in de lade staat, blijven zichtbaar en te bewerken, ook vouwkarton. Er wordt niets verwijderd of omgezet. |
| PL12 | **Geen lade, of een fout bestand:** Bound werkt met de oude bibliotheek. Bij een fout bestand komt er een melding; bij een ontbrekende map niet. |
| PL13 | **Draaien doe je in de lade.** `draai` is 0, 90, 180 of 270; ontbreekt het veld, dan 0. Het zegt alleen hoe het beeld getoond wordt. `vel`, `voorraad`, `looprichting`, `uitsnede` en de maten in `beelden` blijven in de stand van de scan. Snijplan, vellen en PDF veranderen dus niet door draaien. Bound heeft geen eigen knop om een voorbeeld te draaien of te zoomen. |
| PL14 | **Draai per vlak blijft.** De draai die de gebruiker op een vlak van de doos zet (PO1, PO2), komt bovenop de stand uit de lade. "Ware grootte" (PW) toont het grote beeld ook in de stand van de lade. |

**Rechten (Tauri).** Alleen lezen, alleen deze mappen: `$DOCUMENT/Atelier Zadoks/Papierlade/**` en `$DOCUMENT/Atelier Zadoks/Foto's/Scans/Cropped/Origami/**`. Zet de map bij de leesrechten (`exists`, `stat`, `read-file`, `read-text-file`), niet in de algemene `fs:scope`, want die geldt ook voor schrijven.

## 6. Keuzes

**Besloten door de gebruiker: overal (a).** KZ1 tot en met KZ5 op 27-12-2026, KZ6 op 29-12-2026. De kolom "Anders" blijft staan als uitleg.

| # | Vraag | Gekozen | Anders |
|---|---|---|---|
| KZ1 | Wanneer begint de code? | (a) Na 0.9.7, 0.9.8 en 0.9.9, vanaf `main`. Dat is nu zo. | – |
| KZ2 | Waar voeg je papier toe? | (a) Alleen in de papierlade; de knop in Bound blijft voor vouwkarton. | (b) Ook in Bound, dat dan in de lade schrijft. Dat maakt de ronde groter. |
| KZ3 | Afboeken vanuit Bound | (a) Niet in deze ronde. Bound toont en rekent met de voorraad; afboeken doe je in de papierlade. | (b) Na het exporteren vraagt Bound: "Vel afboeken?" Extra stap, met schrijfrechten en een reservekopie zoals in `papierlade.html`. |
| KZ4 | Vlak groter dan de scan in 3D (vaak 217 mm breed) | (a) Het patroon herhaalt, zoals nu (PR2). Er is dan een naad te zien. | (b) Bij grote vlakken de foto van het hele vel, als die er is: geen naad, wel doffere kleuren. |
| KZ5 | Doos op het voorblad voor de Kobo | (a) Open, met de inzet of lades op hun plaats. Kan de doos niet open, dan zoals hij is. | (b) Dicht. |
| KZ6 | Draaien in de lade en papier op een doos | (a) 3D draait mee. Boven in de lade is boven op het vlak. Heb je in een bestaand ontwerp een vlak al met de hand gedraaid omdat het papier verkeerd stond, dan zet je dat vlak één keer terug. | (b) Alleen de voorbeelden draaien; op de doos blijft het papier zoals het was. Dan staan het palet en de doos verschillend. |

## 7. Werkplan

| Stap | Wat | Klaar als |
|---|---|---|
| **0. Papierlade** (buiten Bound) | **Klaar op 29-12-2026.** Alle 163 materialen hebben `kleur` (gemiddelde kleur van `beelden[0]`, B5). `papierlade.html` en de scankaart vullen het in bij nieuw papier. Nieuw: `draai` en `tegel_versie`, en draaien in `papierlade.html`. | – |
| **A. Controle en regels** | Hoofdstuk 8 uitvoeren. 26.9 in het regeldocument. Een kleine proeflade in `tests/fixtures/papierlade/`, in het formaat van hoofdstuk 12: een handscan, een onbekende velmaat, een dubbele id, een papier dat op is, een origamivel, een papier met `draai` 90 en een met 180. | Regels en proeflade staan erin. |
| **B. Kern** | Nieuw `kern/papierlade.ts` (zuiver): lezen, omzetten, samenvoegen met de oude regels (PL1, PL2, PL6, PL7, PL11). `beeldmaat` in `PapierRegel` en in het schema. `draai` lezen en de beeldmaat wisselen (PL4, PL13). Voorraad naar vellen (PL10). | `tests/h26-papierlade.test.ts` groen; de tests van H26 ongewijzigd groen. |
| **C. Opslag en scherm** | `bibliotheekopslag` (lade zoeken, gedraaide werkbeelden, elke 2 seconden kijken, tegels vernieuwen), leesrechten, `Studio.svelte` (beeldmaat naar 3D), kaarten, palet, papierpaneel, vertalingen. | Playwright groen, met de proeflade in het geheugen. |
| **D. Kobo** | Hoofdstuk 11: 25.14 in het regeldocument, `teken/kobopagina.ts`, `teken/kobolijst.ts`, `ui/export/kobo.ts`, de regel in het exportscherm, vertalingen. | De tests van 11.6 groen; alle referenties gelijk. |
| **STOP** | De gebruiker probeert de .msi met de echte papierlade en de echte Kobo (lijst hieronder). | Akkoord. |
| **E. Afronden** | Versie 0.9.10, changelog, statusbestand, `controle:volledig`, pull request op "klaar". | CI groen, met de .msi. |

**Te proberen bij STOP:**

1. Een bestaand ontwerp openen: elk papier is er nog.
2. `lm_roze_marmer` op een doos: meet een krul in het patroon na met een liniaal op het echte vel.
3. `groen_marmer` kiezen, "Reken met wat er ligt": het snijplan gebruikt de drie echte stukken.
4. Linnen kiezen: geen verzonnen velmaat.
5. In `papierlade.html` iets afboeken, terug naar Bound: het nieuwe stuk staat er.
6. Bound en de papierlade naast elkaar zetten. Draai `olifantjes_blauwwit` een kwartslag en zoom in: binnen enkele seconden staat precies dat beeld in het palet, op de kaart en in het papierpaneel.
7. `konijn_kleur` op een doos: de konijnen staan rechtop, in het palet en op de doos. Draai daarna één vlak met de hand: alleen dat vlak verandert.
8. De map `Papierlade` even hernoemen: Bound start gewoon, met de oude bibliotheek.
9. De magneetdoos met inzet exporteren voor de Kobo, staand en liggend, en op de Kobo zetten: het voorblad staat vooraan en de tekst is scherp.
10. Het bestand uit Bound naast de proef leggen: de pagina's zien er hetzelfde uit.
11. Een doos met veel delen (Ladetoren): de lijst "Leg klaar" loopt door over meer pagina's en is goed te lezen.

**Tests voor draaien en zoom:**

- Het staal, de kaart en de miniatuur tonen dezelfde beeldpunten als het tegelbestand (vergelijking van beeld).
- `draai` 0, 90, 180 en 270: het punt linksboven in de tegel ligt op een vlak in 3D ook linksboven van het midden.
- `draai` 180 in de lade en 90 op het vlak: het patroon staat 270 gedraaid (PL14). Een ander vlak met hetzelfde papier staat op 180.
- `draai` verandert, `tegel_versie` gaat omhoog: het palet en het papier op de doos wisselen van beeld zonder dat het venster focus krijgt.
- `draai` verandert: vellen, snijplan, stuklijst en PDF blijven gelijk.

**Tests in getallen:** 100 mm op het model is bij `lm_roze_marmer` 100 / 207,9 = 0,481 van de beeldbreedte (nu 0,333). Snijplan, stuklijst en PDF van alle referenties blijven gelijk; geen referentie wordt bijgewerkt. Gebeurt dat toch, dan is er iets mis.

## 8. Controle vóór de start

```
git fetch origin
git diff --stat v0.9.9 origin/main -- src/boxbuilder/kern/papierbibliotheek.ts src/boxbuilder/ui/bibliotheekopslag.svelte.ts src/boxbuilder/ui/Papierbibliotheek.svelte src/boxbuilder/ui/WareGrootte.svelte src/boxbuilder/ui/Palet.svelte src/boxbuilder/ui/Papierpaneel.svelte src/boxbuilder/ui/Weergave3D.svelte src/boxbuilder/ui/studio/Studio.svelte src/boxbuilder/kern/bekleding/papieruv.ts src-tauri/capabilities src/boxbuilder/teken/beeld.ts src/boxbuilder/teken/stapblad.ts src/boxbuilder/teken/labelcontrole.ts src/boxbuilder/kern/instructie/camera.ts src/boxbuilder/kern/instructie/overig.ts src/boxbuilder/pdf/handleiding.ts src/boxbuilder/ui/export/ExportScherm.svelte
```

Verwacht: leeg. Staat er iets in de lijst: lees die wijziging eerst en pas dit plan aan.

Voor deel 2: laat de labelcontrole eerst op alle referentiekaarten lopen op het Kobo-formaat. De tekencode is sinds de proef van 11.2 flink veranderd, dus de twee fouten die daar staan en de aantallen beelden kunnen anders zijn.

## 9. Niet in deze ronde

- Schrijven in de papierlade vanuit Bound, ook niet de draaiing of de uitsnede.
- Een beeld een paar graden rechtzetten. Draaien gaat per kwartslag.
- De generators (plat, kadogire): die krijgen hun eigen koppeling in `az-huisstijl.js`.
- De papierlade op de telefoon.
- Automatisch een naadloos patroon maken uit een scan.
- Steekbindingen voor de Kobo. Dat is de volgende ronde, met de stappen uit `stab/teken/stappenblad.ts`.
- Handelingen samenvoegen op één pagina. De gebruiker kiest voor elke handeling een eigen pagina.
- Andere e-readers of een vrij te kiezen schermmaat.
- Rechtstreeks naar de Kobo schrijven. Het bestand wordt met de kabel overgezet.
- Een foto of 3D-beeld met het echte papier op het voorblad.

## 10. Startprompt voor de cloudsessie

Is 0.9.10 bezet als de sessie begint, neem dan het volgende nummer, ook in de namen van de branches.

```
Ronde 0.9.10: koppeling met de papierlade en export voor de Kobo.
Antwoorden: KZ1a KZ2a KZ3a KZ4a KZ5a KZ6a.

Het plan staat op de branch plan-0.9.10. Haal hem eerst op:
git fetch origin main plan-0.9.10

Lees CLAUDE.md, "docs/Bound – plan 0.9.10 papierlade en Kobo.md" (op die branch) en
hoofdstuk 25 en 26 van het regelboek (via docs/regels-index.md).

Begin met de controle van hoofdstuk 8. Raakt een wijziging dit plan: stop en meld het.

Maak de branch 0.9.10-papierlade-kobo van origin/main, neem de commit met het plan over
en open een concept-pull-request.
Voer stap A tot en met D uit. Stap 0 is klaar. Verander geen referentie, geen uitslag en
niets aan de handleiding op A4. De meetlat blijft gelijk.
Bound schrijft niets in de papierlade.
Het palet toont altijd de tegel van de lade: zelfde draaiing, zelfde zoom (PL5, PL9).
Op de doos draait het papier mee met de lade, op ware grootte (PL4, PL14).
De Kobo-export (hoofdstuk 11) gebruikt de bestaande tekenfuncties en verandert ze niet.
Je kunt niet bij de pc van de gebruiker: gebruik de proeflade en hoofdstuk 12.

Stop na D met een .msi uit de CI en de lijst om te proberen (hoofdstuk 7).
Push alleen naar 0.9.10-papierlade-kobo. Niets samenvoegen, geen tag, geen release.
```

## 11. Deel 2: export voor de Kobo

### 11.1 Wat de gebruiker wil

De handleiding op de e-reader naast het werk, met één handeling per pagina. Een proef buiten Bound is op het echte apparaat bekeken (Kobo Aura Edition 2, N236):

- De schermtest klopt bij **758 × 1024** beeldpunten.
- Letters en maten zijn goed te lezen. Tikken om te bladeren gaat goed, staand en liggend.
- **Elke handeling houdt een eigen pagina.**
- **De eerste pagina wordt een voorblad met een titel en een beeld van de afgemaakte doos.** De lijst "Leg klaar" komt daarna.

De proefbestanden staan in `Atelier Zadoks\Kobo\`. De versie met `_v2` heeft het voorblad en is het voorbeeld voor de opmaak. De code van de proef staat in `Kobo\bron\`; dat is een voorbeeld, geen code om over te nemen. Deze map staat op de pc: een cloudsessie kan er niet bij. De regels van 11.3 zijn daarom genoeg om te bouwen, en de gebruiker vergelijkt bij STOP.

### 11.2 Proef met alle dozen

Een tijdelijke test op `0.9.7-omzetten` (`57bb4668`) zette 45 ontwerpen op het Kobo-formaat: de 44 referentiekaarten en de magneetdoos met inzet van de gebruiker. Samen 3068 beelden, staand en liggend.

- De bestaande labelcontrole (BC39) vindt in twee beelden een fout: Toren 1a (staand en liggend, twee codes op een rand) en één beeld van Bak in bak (alleen liggend). Los dit op met een groter kader voor dat ene beeld (zoals bij de loep, KO6), niet in `beeld.ts`.
- De langste zin is 79 tekens. De langste kop is 71 tekens en heeft dus twee regels nodig.
- De lijst "Leg klaar" wordt lang: tot 19 soorten kartondelen en 51 vellen papier (Ladetoren).
- De langste handleiding is die van de Toren: 150 handelingen.

Niet geprobeerd: het omzetten naar png in de app zelf. De proef gebruikte een losse browser.

### 11.3 Regels (nieuwe paragraaf 25.14, voorvoegsel KO)

| # | Regel |
|---|---|
| KO1 | **Bestand.** `<naam> – Kobo staand.cbz` en `<naam> – Kobo liggend.cbz`, in dezelfde map als de PDF. Een cbz is een zip met `001.png`, `002.png` en verder. Elke pagina is 758 × 1024 beeldpunten, in grijs. |
| KO2 | **Volgorde.** Voorblad, "Leg klaar" (karton; papier, linnen en vouwkarton; gereedschap), daarna elke handeling. |
| KO3 | **Voorblad.** Bovenaan de naam van het ontwerp als titel (ten hoogste drie regels, anders een kleinere letter), daaronder de buitenmaat. In het midden de afgemaakte doos, zo groot als past. Onderaan het aantal stappen en handelingen. Geen codes, pijlen of symbolen in de tekening. |
| KO4 | **De doos op het voorblad** (KZ5a). Het laatste beeld van de stap "Klaar": open als de doos open kan, anders het enige beeld. Een inzet ligt op zijn plaats. Nu tekent de open stand hem zwevend boven de bak; de stap "Klaar" zelf blijft zo. |
| KO5 | **Een handeling per pagina.** Elk beeld van het beeldmodel is één pagina, ook een beeld "van achter gezien". Boven: stapnummer, kop en plaats in de stap (4/7). Midden: de tekening. Daaronder de zin. Onder: een balk met één vak per stap, "9 van 62" en "nog 53". |
| KO6 | **Tekening.** `beeldSvg`, in een kader van 68 × 58 mm (staand) of 68 × 56 mm (liggend), vergroot tot de breedte van het scherm. Zo worden codes en maten vanzelf groter. Een beeld met een loep krijgt een kader dat 1,2 × zo groot is, zodat de loep minder afdekt. |
| KO7 | **Schaal.** Beelden die op A4 dezelfde schaal hebben binnen een stap, houden ook hier één schaal: de grootste die voor alle past. De tekst "Schaal 1:n" vervalt, want op een scherm klopt die niet. |
| KO8 | **Grijs.** De Kobo krijgt een eigen set kleuren. Actie is zwart. Papier wordt lichtgrijs, middengrijs of bijna wit, zodat twee soorten naast elkaar te onderscheiden zijn. Codes zijn zwart met een witte rand. De kleuren van de A4-handleiding veranderen niet. |
| KO9 | **Zin.** Dezelfde zinnen als op A4, letter Libron, 42 beeldpunten (5 mm). Alleen de zin van "Karton snijden" krijgt een eigen versie: "zoals in de lijst vooraan" in plaats van "zoals op het snijoverzicht". Geen regeleinde tussen een getal en zijn eenheid, of tussen "vel" en "P2". |
| KO10 | **Drogen.** De droogtijd staat onder de zin bij het beeld met het symbool "drogen". Heeft de stap dat symbool niet, dan bij het laatste beeld van de stap. |
| KO11 | **Lijst.** Per soort papier een kopje. Vellen na elkaar met dezelfde naam en maat staan op één regel ("P7–P9"). Past de lijst niet, dan een volgende pagina ("2 van 5"). De letter wordt niet kleiner. |
| KO12 | **Liggend.** Tekening links, zin rechts. De pagina is een kwartslag linksom gedraaid opgeslagen, dus ook 758 × 1024. De kant voor "volgende" ligt dan onderaan (geprobeerd op de Kobo: werkt). |
| KO13 | **Taal.** De taal van de export (EX5), ook voor de lijst en het voorblad. |

### 11.4 In het exportscherm

- Nieuwe regel **Kobo**, onder Handleiding, met de knoppen Staand en Liggend. Achter de regel staat het aantal pagina's.
- Standaard uit, zodat een bestaande export hetzelfde blijft. De keuze wordt onthouden, met de andere keuzes.
- Het voorbeeld toont de Kobo-pagina's. Een liggende pagina staat daar rechtop.
- Staat alleen Kobo aan, dan werkt Exporteren ook. Nu kijkt de knop alleen naar de PDF en de uitslagen.
- Afdrukken slaat de Kobo-pagina's over.
- Tijdens het maken staat er hoe ver hij is ("Kobo 40 van 66"). Het scherm blijft bruikbaar.
- Is een pagina niet te maken, dan een melding en geen half bestand.

### 11.5 Bestanden

| Bestand | Wat |
|---|---|
| `teken/kobopagina.ts` (nieuw) | Voorblad en handelingen als SVG-tekst, lui zoals `handleidingLui`. Zonder DOM. |
| `teken/kobolijst.ts` (nieuw) | De lijst "Leg klaar" samenstellen en over pagina's verdelen. Zonder DOM. |
| `ui/export/kobo.ts` (nieuw) | SVG naar png met een canvas, grijs maken, draaien, inpakken. |
| `ui/export/ExportScherm.svelte` | De regel, het voorbeeld en het opslaan (11.4). |
| `i18n/nl.json`, `en.json` | Ongeveer vijftien sleutels. |

- **Png:** dezelfde weg als `png()` in het exportscherm van StabApp. Let op: een SVG als afbeelding ziet de letters van de app niet. Libron moet als base64 in elke SVG staan, anders kiest de browser een andere letter.
- **Zip:** `fflate`, dat er al is, zonder compressie. Geen nieuwe bibliotheek.
- **Rechten:** geen nieuwe. De bestanden gaan naar `Documenten\Bound`, waar Bound al mag schrijven.

### 11.6 Tests

- **Alle 44 referentiekaarten, staand en liggend** (zware test, duurt ruim een minuut): geen fout van de labelcontrole, ook niet in de beelden van 11.2; elke zin, kop en lijst past op de pagina.
- **Gewone test, snel:** de kaart `modulair-magneetInzet` geeft een voorblad, de lijst en daarna precies één pagina per beeld (57 op `57bb4668`; tel opnieuw). Bij de Ladetoren staat elk deel en elk vel precies één keer in de lijst.
- **Voorblad:** de inzet ligt in de bak. Een bak zonder deksel geeft het ene beeld.
- **Playwright:** exporteren met alleen Kobo aan geeft een zip met opeenvolgende nummers; elke png is 758 × 1024, grijs en niet leeg; de letter is Libron.
- **A4 onveranderd:** alle referenties en de PDF blijven gelijk.

## 12. Het formaat van de papierlade

De map `Documenten\Atelier Zadoks\Papierlade\` op de pc van de gebruiker:

| Bestand | Wat |
|---|---|
| `papierlade.js` | De enige bron, UTF-8. Eerst commentaar, dan `window.PAPIERLADE = ` en daarna JSON. Eén regel per materiaal. |
| `tegels\<id>.jpg` | Vierkante tegel, tot 1000 px, al gedraaid en ingezoomd. Eén per materiaal. |
| `beelden\` | De scans. |
| `papierlade-klein.js`, `papierlade.html`, `reservekopie\` | Voor de pagina zelf. Bound gebruikt ze niet, behalve om `papierlade.html` aan te wijzen (PL8). |

Er zijn nu 163 materialen: 46 papier, 11 linnen, 106 origami. Alle maten zijn in mm.

| Veld | Wat |
|---|---|
| `id` | `P` papier, `L` linnen, `O` origami, met drie cijfers. Verandert nooit. |
| `naam`, `groep`, `herkomst`, `opmerking` | Tekst, mag leeg zijn. `groep` wordt de categorie in Bound (ten hoogste 40 tekens, PC1). |
| `soort` | `papier`, `linnen` of `origami`; later meer (PL7). |
| `vel` | `{breedte, hoogte}` van het hele vel, of `null` als dat onbekend is. |
| `velmaat`, `bevestigd` | Hoe zeker de maat is. Bound gebruikt dit niet. |
| `voorraad` | `[{breedte, hoogte, aantal}]`. `null` = niet geteld, `[]` = op. |
| `looprichting` | `"breedte"`, `"hoogte"` of `null`. |
| `kleur` | Gemiddelde kleur, hex. Wordt `kleur` in Bound (B5). |
| `kleuren` | Een paar kleuren uit het beeld, hex. De eerste kan `hoofdkleur` worden (PK1). |
| `beelden` | `[{bestand, toont, breedte, hoogte, bron}]`. `bestand` is een pad vanaf de map `Papierlade`, met `/`, en kan met `../` beginnen. `breedte` en `hoogte` zeggen hoeveel mm het beeld laat zien. `toont` is `"vel"` of `"deel"`. |
| `uitsnede` | `{x, y, zijde}`: het vierkant van de tegel, in mm in het eerste beeld, vóór het draaien. Bound rekent hier niet mee (PL5). |
| `draai` | 90, 180 of 270, met de klok mee. Ontbreekt = 0. |
| `tegel_versie` | Telt op bij elke nieuwe tegel. Ontbreekt = 0. |
| `bound` | `{id, breedte, hoogte}`: het papier in de oude bibliotheek van Bound, of `null`. Alleen `id` telt (PL2). |
| `bound_ook` | Een tweede id in de oude bibliotheek (tekst, geen object); komt alleen voor bij P031. |
| `gebruikt`, `nieuw`, `toegevoegd` | Voor de pagina zelf. |

Een veld kan ontbreken en er kunnen velden bij komen: dat is geen fout (PL1).

Zeven echte regels, te gebruiken voor de proeflade. De scans en tegels zelf staan niet in de repo: maak daarvoor kleine proefbeelden met een duidelijke linkerbovenhoek.

```js
/* Papierlade van Atelier Zadoks. Eén regel per materiaal, alle maten in mm.
   Leesbaar voor de generators (window.PAPIERLADE) en voor Bound (de tekst na het eerste '=' is JSON).
   Wie dit bestand schrijft, laat velden die hij niet kent staan. Uitleg: zie de specificatie van de papierlade. */
window.PAPIERLADE = {"versie": 1, "bijgewerkt": "2026-12-29", "maten": "mm", "materialen": [
{"id": "P014", "naam": "konijn_kleur", "soort": "papier", "groep": "Dieren", "vel": {"breedte": 500, "hoogte": 700}, "velmaat": "bekend", "bevestigd": true, "voorraad": [{"breedte": 500, "hoogte": 700, "aantal": 1}], "looprichting": null, "kleur": "#a6824e", "kleuren": ["#c0a044", "#7e683e", "#8d978f", "#cd5a30"], "beelden": [{"bestand": "beelden/P014_patroon.jpg", "toont": "deel", "breedte": 399.4, "hoogte": 216.8, "bron": "sp (27) 217x385mm.JPG"}, {"bestand": "beelden/P014_vel.jpg", "toont": "vel", "breedte": 498, "hoogte": 700, "bron": "Bound"}], "opmerking": "", "bound": {"id": "pbmxa7eg2r", "breedte": 500, "hoogte": 700}, "uitsnede": {"x": 95.7, "y": 58.4, "zijde": 100.0}, "herkomst": "", "draai": 180, "tegel_versie": 1},
{"id": "P021", "naam": "groen_marmer", "soort": "papier", "groep": "Gemarmerd", "vel": {"breedte": 290, "hoogte": 410}, "velmaat": "bekend", "bevestigd": true, "voorraad": [{"breedte": 290, "hoogte": 410, "aantal": 1}, {"breedte": 260, "hoogte": 120, "aantal": 1}, {"breedte": 120, "hoogte": 140, "aantal": 1}], "looprichting": null, "kleur": "#5c5632", "kleuren": ["#565632", "#474c2e", "#685b33", "#805f34"], "beelden": [{"bestand": "beelden/P021_patroon.jpg", "toont": "deel", "breedte": 216.8, "hoogte": 360.0, "bron": "PTDC0005.JPG"}, {"bestand": "beelden/P021_scan.jpg", "toont": "deel", "breedte": 204.6, "hoogte": 295, "bron": "Bound (Brother)"}], "opmerking": "", "bound": {"id": "pbmxalbn1a", "breedte": 204.6, "hoogte": 295}, "uitsnede": {"x": 48.4, "y": 120.0, "zijde": 120.0}, "herkomst": ""},
{"id": "P027", "naam": "lm_roze_marmer", "soort": "papier", "groep": "Gemarmerd", "vel": {"breedte": 300, "hoogte": 90}, "velmaat": "bekend", "bevestigd": true, "voorraad": [{"breedte": 300, "hoogte": 90, "aantal": 1}, {"breedte": 90, "hoogte": 100, "aantal": 1}], "looprichting": null, "kleur": "#995f57", "kleuren": ["#935650", "#a76f65", "#7b3c38", "#bc8f7e"], "beelden": [{"bestand": "beelden/P027_scan.jpg", "toont": "deel", "breedte": 207.9, "hoogte": 294.9, "bron": "Brother, CCE_000001.pdf, blz. 7"}], "opmerking": "", "bound": {"id": "pbmxa8j4dt", "breedte": 300, "hoogte": 426.7}, "uitsnede": {"x": 39.0, "y": 82.4, "zijde": 129.9}, "herkomst": "Loogmans, Amsterdam"},
{"id": "P029", "naam": "okerbruin_marmer", "soort": "papier", "groep": "Gemarmerd", "vel": null, "velmaat": "onbekend", "bevestigd": false, "voorraad": null, "looprichting": null, "kleur": "#6d503c", "kleuren": ["#694a39", "#7a5941", "#534333", "#90694c"], "beelden": [{"bestand": "beelden/P029_patroon.jpg", "toont": "deel", "breedte": 219.4, "hoogte": 216.8, "bron": "PTDC0010.JPG"}, {"bestand": "beelden/P029_scan.jpg", "toont": "deel", "breedte": 203.5, "hoogte": 295, "bron": "Bound (Brother)"}], "opmerking": "Vel niet gevonden op 27-12-2026.", "bound": {"id": "pbmxalb8av", "breedte": 203.5, "hoogte": 295}, "uitsnede": {"x": 60.1, "y": 58.4, "zijde": 100.0}, "herkomst": ""},
{"id": "P031", "naam": "japans_waaiers", "soort": "papier", "groep": "Japans", "vel": {"breedte": 500, "hoogte": 700}, "velmaat": "bekend", "bevestigd": true, "voorraad": [{"breedte": 500, "hoogte": 700, "aantal": 1}], "looprichting": null, "kleur": "#b4887a", "kleuren": ["#af9f91", "#c64635", "#85746b", "#dbd5c4"], "beelden": [{"bestand": "beelden/P031_patroon.jpg", "toont": "deel", "breedte": 438.8, "hoogte": 216.8, "bron": "sp (34) 217x423mm.JPG"}, {"bestand": "beelden/P031_vel.jpg", "toont": "vel", "breedte": 502, "hoogte": 701, "bron": "Bound"}], "opmerking": "", "bound": {"id": "pbmxa7m6ld", "breedte": 500, "hoogte": 700}, "bound_ook": "pbmxp8rkkw", "uitsnede": {"x": 337.9, "y": 70.9, "zijde": 75.0}, "herkomst": ""},
{"id": "L001", "naam": "linnen_donkerblauw", "soort": "linnen", "groep": "Linnen", "vel": null, "velmaat": "onbekend", "bevestigd": false, "voorraad": null, "looprichting": null, "kleur": "#191c2d", "kleuren": ["#191d2e", "#1a1f31", "#17192a", "#161623"], "beelden": [{"bestand": "beelden/L001_scan.jpg", "toont": "deel", "breedte": 207.9, "hoogte": 295, "bron": "Bound (Brother)"}], "opmerking": "", "bound": {"id": "pbmxalfyt5", "breedte": 207.9, "hoogte": 295}, "uitsnede": {"x": 74.0, "y": 117.5, "zijde": 59.9}, "herkomst": ""},
{"id": "O050", "naam": "Yuhzen Batch A (2)", "soort": "origami", "groep": "Yuhzen Batch A", "vel": {"breedte": 150, "hoogte": 150}, "velmaat": "bekend", "bevestigd": true, "voorraad": [{"breedte": 150, "hoogte": 150, "aantal": 1}], "looprichting": null, "kleur": "#b45d53", "kleuren": ["#df4538", "#ee9a62", "#a35c5e", "#564c80", "#506558"], "beelden": [{"bestand": "../Foto's/Scans/Cropped/Origami/Yuhzen Batch A (2).jpg", "toont": "vel", "breedte": 150, "hoogte": 150, "bron": "Epson"}], "opmerking": "", "bound": null, "uitsnede": {"x": 52.5, "y": 52.5, "zijde": 45.0}, "herkomst": ""}
]}
```
