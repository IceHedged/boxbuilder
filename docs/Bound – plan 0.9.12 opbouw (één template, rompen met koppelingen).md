# Bound – plan 0.9.12: de opbouw (één template, rompen met koppelingen)

31 december 2026, tweede versie, met aanvulling 1 (hoofdstuk 15: boren, armen van 2 lagen). Status: de keuzes van de gebruiker zijn gemaakt; fase A stelt nog ten hoogste vijf vragen. Staat op de branch `plan-0.9.12`.

Is 0.9.12 bezet, neem dan het volgende nummer, ook in de naam van de branch.

**Bekeken:** GitHub `IceHedged/boxbuilder`, `main` op `7a8fe226` (tag `v0.9.11`). Gelezen: `CLAUDE.md`, `docs/werkwijze.md`, `docs/kaart.md`, `docs/0.9.9/aansluitingen.md`, `tests/structuur.test.ts` en `tests/structuur.json`, `scripts/controle.ts`, de kop van `scripts/meetlat.ts`, `kern/contract/` (4 bestanden), de hele map `vormen/zwenk/` (van `regels.ts` de kop, de typen en de lijst van functies), `kern/modulair/basis.ts`, `rompen.ts`, `register.ts`, `contract.ts`, `zet-om.ts`, de kop van `romp-bediening.ts` en van elk bestand in `kern/templates/`, en 27.31 en 27.33 van het regelboek. Niet gelezen: de rest. Hoofdstuk 13 zegt wat de sessie eerst zelf controleert.

**Maat:** groot (`docs/werkwijze.md`): een andere opbouw van een vorm, met nieuwe regels.

**Dit plan staat op zichzelf.** De tekeningen bij dit plan staan in het voorstel van de gebruiker (een Claude-document, niet in de repo). De sessie heeft ze niet nodig. De foto's van de zes dozen staan in `img/zwenk/`.

**Anders dan de eerste versie van dit plan (commit `f925019`):** (1) de opbouw komt in de bestaande vorm `zwenk`, niet in een nieuwe vorm; (2) alle zes dozen komen in deze ene ronde; (3) hoofdstuk 4 zegt hoe de ronde de structuur van 0.9.9 gebruikt.

## 1. Kort

- De vorm zwenkdoos wordt een **opbouw**: een boom van rompen. Elke romp hangt met een koppeling aan haar ouder. De gebruiker combineert bakken, armen, lades, kleppen en uitneembare bakken vrij.
- Na deze ronde bouwt de gebruiker de zes dozen van de foto's, en elke variant daarvan, uit één kaart: "Zwenkdoos".
- De opbouw komt **in** `src/boxbuilder/vormen/zwenk/`. Er komt geen nieuwe basis en geen nieuwe vorm. Een zwenkdoos van nu is de opbouw met de standaard: een doos met twee zwenkbakken. Haar bestand, haar paden en haar uitvoer veranderen niet: `meetlat:klein` heeft de zwenkdoos in drie maten en bewijst dat bij elke commit.
- De andere vormen en templates veranderen niet.
- Acht fasen, drie stops. Bij de tweede stop bouwt de gebruiker een proefstuk van de trap in karton.

## 2. Besluiten van de gebruiker (31 december 2026)

| # | Besluit |
| --- | --- |
| B1 | De hoogste mate van vrijheid: elke romp, elke koppeling en elke module is een eigen, bewerkbaar deel. |
| B2 | De boom is ten hoogste 4 lagen diep. De eerste romp is laag 0; de diepste romp staat op laag 4. Een module in een cel telt niet als laag. |
| B3 | Ontwerpen van 0.9.x hoeven niet te worden omgezet. Zij openen en werken zoals nu. |
| B4 | Eén template is het einddoel. |
| B5 | Elke module die bestaat of gepland staat, moet met elke andere te combineren zijn. Alleen een regel met een reden mag een combinatie weigeren. |
| B6 | Het materiaal van nu: armen van grijsbord met splitpennen, scharnieren van linnen, handvatten van bekleed grijsbord. Metalen beslag komt later. |
| B7 | De eindstop van de trap is een stopnok; de open hoek is 100°. |
| B8 | De handleiding bouwt van onder naar boven. |
| B9 | De template heet in het scherm "Zwenkdoos". |
| B10 | Het hele plan voor de zes dozen komt in één versie, niet in drie. |
| B11 tot en met B16 | Aanvulling 1: de gaten boren, armen van 2 lagen, kruisjes op het grijsbord. Zie hoofdstuk 15. |

## 3. Omvang

**In 0.9.12:** alles wat de zes dozen vragen.

| Doos | Foto | Wat zij vraagt |
| --- | --- | --- |
| 6 | `zwenk6.jpg` | middenbak (vast), handvatschot, 2 zwenkbakken (ketting, 1 laag), schotten |
| 2 | `zwenk2.jpg` | + een klep met klepstop op elke zwenkbak, een lade in de doos onder de middenbak |
| 4 | `zwenk4.jpg` | + 2 lagen zwenkbakken per kant, de doos op een ladevak met een lade over de volle lengte, voetjes |
| 5 | `zwenk5.jpg` | + 3 lagen per kant, elke hogere bak korter, de doos op een ladekast, een deksel op de middenbak |
| 1 en 3 | `zwenk1.jpg`, `zwenk3a`–`3c.JPG` | de trap (één armstel draagt 3 bakjes), een kap van 2 schalen met linnen scharnieren, een handvat van grijsbord, een sluiting over de naad |

Daarbij: de koppeling Los op de rand (een uitneembare bak), en "Bewaar als module" voor een romp.

**Niet in 0.9.12** (later; bouw het niet "alvast"):

- De bestaande templates en basissen als voorbeeld in de opbouw (Scharnierdoos, Ladetoren, D2 tot en met D7 en de andere). Daarvoor zijn nodig: de soorten plaat en huls, de plaatsen naast, om en over, de koppelingen Schuif en Draai, de module Kraag, de schuine deellijn.
- Metalen beslag (strip, scharnier, koffersluiting, handvat).
- Een sierband over meer rompen en een sierplaat met een vrije contour.
- Een contract en een register voor toebehoren. De bestaande toebehoren (greep, etiketvak, voetjes, sier) werken zoals nu, per romp.

## 4. De structuur van 0.9.9 gebruiken

De ronde volgt de structuur van het onderhoud 0.9.9. Dit hoofdstuk gaat vóór elke andere zin van dit plan.

| # | Regel |
| --- | --- |
| SR1 | **Eén map.** Alle nieuwe code van de opbouw staat in `src/boxbuilder/vormen/zwenk/`. Alle nieuwe tests staan in `tests/vormen/zwenk/` en `tests/ui/vormen/zwenk/`, zonder versie in de naam (ST7). De controle is `npm run controle -- zwenk`. |
| SR2 | **De gedeelde code kent de vorm niet bij naam** (ST3). `tests/structuur.json` staat voor de zwenkdoos op 2 vermeldingen, in `kern/modulair/basis.ts`. De lijst wordt alleen korter. Een nieuwe vermelding is fout. |
| SR3 | **Drie lagen en het paneel** (`docs/0.9.9/aansluitingen.md`). Licht: `index.ts`, zonder import van de regels. Regels: `aansluiting.ts` met `regels.ts` en `beeld.ts`. Handleiding: `handleiding.ts`. Paneel: `paneel.svelte` via `ui/studio/vormpanelen.ts`. Elk nieuw bestand hoort bij precies één laag. Geen nieuwe kring (ST6). |
| SR4 | **Een nieuwe aansluiting is optioneel.** Heeft de gedeelde code een gegeven van de opbouw nodig, dan komt er een optionele functie in `kern/contract/vorm.ts`. Ontbreekt zij bij een andere vorm, dan doet de gedeelde code wat zij nu doet. Elke nieuwe aansluiting komt in een eigen commit; `meetlat:klein` is gelijk. Werk daarna `docs/0.9.9/aansluitingen.md` bij. |
| SR5 | **Geen import uit een andere vorm** (ST2), ook niet uit `vormen/ladetoren/` voor het scharnier of de sluiting. Gebruik de gedeelde bouwstenen in `kern/`. |
| SR6 | **Een groot bestand groeit niet** (ST5). Op de lijst staan onder andere: `vormen/zwenk/regels.ts` (762), `kern/modulair/boom.ts` (783), `bouw.ts` (820), `gereedschap.ts` (1696), `cellen.ts` (1645), `romp-bediening.ts` (688), `modules.ts` (719), `module/klep.ts` (627), `module/gedeeld.ts` (677), `kern/handleiding.ts`, `kern/instructie/stappen.ts`, `samenvoegen.ts`, `overig.ts`, `ui/studio/Studio.svelte` (2831), `Eigenschappen.svelte` (688), `Modulairpaneel.svelte` (737), `drie-d/weergave.ts`. Nieuwe code komt dus in nieuwe bestanden van ten hoogste 600 regels. Een regel erbij in een bestand van de lijst kan alleen als er in dezelfde commit een regel uit gaat, of na een eigen commit die code verplaatst. |
| SR7 | **Verplaatsen en veranderen zijn aparte commits** (vaste regel 3). Fase B haalt eerst code uit `regels.ts` naar nieuwe bestanden in dezelfde map, zonder een getal, formule, tekst of volgorde te veranderen. |
| SR8 | **De meetlat beslist** (vaste regel 1). `KLEIN` bevat `modulair-zwenkdoos` in de maten standaard, klein en groot. Die drie blijven gelijk na elke commit. Dat is het bewijs dat een zwenkdoos van nu niet verandert. |
| SR9 | **De basislijn** (`tests/gouden/`) verandert alleen in een eigen commit, na akkoord bij STOP 3 (vaste regel 2). De nieuwe voorbeelden komen dan in de basislijn; `KLEIN` krijgt dan één nieuw voorbeeld. |
| SR10 | **Elke regel heeft een verwijzing in de code en een test.** De regels van hoofdstuk 7 komen in het regelboek, in de eerstvolgende vrije paragraaf van hoofdstuk 27, en in `docs/regels-index.md`. |
| SR11 | **Verslag.** `docs/kaart.md` komt uit `node scripts/kaart.ts`. De `CLAUDE.md` van de vorm krijgt de nieuwe bestanden. Eén statusbestand van ten hoogste 80 regels. Open punten in `docs/open.md`; het punt "Meer dan twee zwenklagen" (regel 33) en O-096-12 worden daar bijgewerkt. Geen beelden in de repo. |
| SR12 | **Tests** (`docs/werkwijze.md`). Een test toetst de app, niet een document. Een test van meer dan 1 s heet `….zwaar.test.ts`. `npm test` blijft binnen de grens van CW1; meet het aan het eind van elke fase. |

## 5. Begrippen

| Begrip | Betekenis |
| --- | --- |
| Romp | Een deel met een eigen plaats in de boom (RP1). Twee soorten in deze ronde: bak en schaal. |
| Bak | Een romp met een eigen ruimte: vakindeling en modules. |
| Schaal | Een deel van een bak: een lange wand, een half dak en twee halve kopwanden. Zij heeft geen ruimte en geen modules. Twee schalen vormen de kap. |
| Knoop | De gegevens van één romp in de boom: ouder, plaats, koppeling, maten. |
| Laag | Het aantal koppelingen tussen een romp en de eerste romp. |
| Plaats | Waar de romp op de ouder zit: een zone op de rand (links, midden, rechts, heleRand), een lange rand (voor, achter; alleen voor een schaal), of een cel. |
| Koppeling | vast, los, zwenk (met een armstel), scharnier. |
| Armstel | De 4 armen van één zwenkkoppeling: 2 op de voorwand, 2 op de achterwand. Soort: ketting of trap. |
| Ketting | Elke arm heeft 2 draaipunten. Eén romp per armstel. Een bak kan de bak erboven dragen. |
| Trap | Elke strip heeft een draaipunt per bakje. Eén armstel draagt 2 tot en met 4 bakjes. |
| Middenbak | Een bak op de zone midden met de koppeling Vast. |
| Handvatschot | Een schot dat boven de rand uitsteekt en een greepgat heeft. |
| Eisen en aanbod | Wat een bouwsteen nodig heeft (een vrije zone, een dichte wand) en wat hij bezet. |

## 6. Gegevens

Het bestaande model blijft (RP1): de eerste romp is `modulair.ruimte`; elke andere romp staat onder haar naam in `modulair.rompen`; een pad in een romp is `naam~pad`. De opbouw voegt één optioneel veld toe aan het bestaande veld van de vorm (`Zwenk` in `boom.ts`). De typen staan in een nieuw bestand in de map van de vorm; `boom.ts` leest ze als type (zoals `kern/contract/vorm.ts` nu `ZwenkMaten` leest) en groeit niet (SR6).

```ts
// vormen/zwenk/opbouw.ts (typen en standaarden; geen DOM)
interface Opbouw {
  /** De knopen, onder de naam van hun romp. De eerste romp heeft geen knoop. */
  knopen: Record<string, Knoop>;
  /** De armstellen, onder hun naam (a1, a2, …). */
  armstellen?: Record<string, Armstel>;
  /** "Zet eronder": de eerste romp is een ladevak of een ladekast; de doos is dan een knoop. */
}
interface Knoop {
  /** De naam van de ouder; ontbreekt: de eerste romp. */
  ouder?: string;
  soort?: "bak" | "schaal";                                   // ontbreekt: bak
  plaats: { op: "links" | "midden" | "rechts" | "heleRand" }  // een bak op de rand
        | { rand: "voor" | "achter" }                         // een schaal op een lange rand
        | { cel: string };                                    // een bak in een cel
  koppeling: { soort: "vast" }
           | { soort: "los"; speling?: Parameter }
           | { soort: "zwenk"; armstel: string }
           | { soort: "scharnier"; hoek?: Parameter };        // linnen (B6)
  titel?: string;                                             // de naam voor de gebruiker
  maten?: { Li?: Parameter; Wi?: Parameter; Hi?: Parameter }; // ontbreekt een maat: afgeleid (OB5)
  gelijkAan?: string;                                         // BD5
}
interface Armstel {
  soort: "ketting" | "trap";
  lagen?: number;        // grijsbord; standaard 3 (ZN2), of 2 bij de werkwijze boren (BO2)
  breedte?: Parameter;   // standaard 15
  splitpen?: Parameter;  // doorsnee; standaard 4 (ZN3), of 3 bij de werkwijze boren (BO3)
  openHoek?: Parameter;  // alleen trap; standaard 100 (B7)
}
```

| # | Regel |
| --- | --- |
| GG1 | **De standaard.** Ontbreekt `opbouw`, dan geldt de zwenkdoos van nu: twee bakken `zwenkLinks` en `zwenkRechts` op de zones links en rechts, elk met een armstel ketting met de waarden van `ZWENK`. Er staat dan niets in het bestand (G21). De velden `hb` en `splitpen` blijven werken. |
| GG2 | **Namen.** De bakken op links en rechts van de doos houden de namen `zwenkLinks` en `zwenkRechts`. Zo blijft elk pad in een bestaand bestand geldig. Elke andere romp krijgt een naam `r1`, `r2`, … van de app. Een naam verandert niet meer. De gebruiker ziet `titel`, of een afgeleide naam ("Zwenkbak links, laag 2", "Middenbak", "Kap voor"). |
| GG3 | **Het schema** (`kern/bestand.ts`) leest en schrijft het veld. Een waarde buiten dit hoofdstuk wordt geweigerd. Een bestand van 0.9.11 leest en schrijft gelijk aan nu. |
| GG4 | **De wijziging.** Zodra de gebruiker iets aan de boom verandert, schrijft de app de hele boom in het veld, ook de twee standaardbakken. Is de boom weer gelijk aan de standaard, dan verdwijnt het veld. |
| GG5 | **Codes van de delen** (RP5). De letters `Z` en `ZR` van nu blijven voor de twee standaardbakken. Voor elke andere soort romp stelt fase A een schema voor (voorstel: `M` voor de middenbak, `Z2`, `Z3`, … per soort zwenkbak in de volgorde van de boom, `K` voor een schaal, `T` voor een bakje van de trap) en vraagt het bij STOP 1. |

## 7. Regels

De voorvoegsels ET, OB, KL, ZO, AK, AT, SA, MO, PA, BN, VG, KA, BD, HB, OU, GG en SR zijn vrij in `docs/regels-index.md`; controleer dat in fase A. De voorbeelden rekenen met t = 2, p = 0,2, ts = 2,4 en c = 1.

### 7.1 Eén template (ET)

| # | Regel |
| --- | --- |
| ET1 | **Eén kaart.** De zes dozen en hun varianten komen uit de kaart "Zwenkdoos" (sleutel `zwenkdoos`). De kaart opent de zwenkdoos van nu. De andere voorbeelden staan in de bibliotheek van voorbeelden (hoofdstuk 8). |
| ET2 | **Geen regel op naam.** Geen regel noemt een voorbeeld of een vaste combinatie. Elke regel leest de boom. |
| ET3 | **Eisen en aanbod.** De opbouw leidt per romp af wat de tabel `BASIS` nu voor de hele basis vastlegt (7.9). Een module leest die afleiding via het contract van de vorm. |
| ET4 | **Contract per koppeling.** Elke koppeling staat in een eigen bestand en levert: karton, blokken, onderdelen, samenvoegingen, bekleding, beweging, maatlijnen, teksten, meldingen en tests (zoals AR3 voor een module). Een nieuwe koppeling in een latere ronde is een nieuw bestand en één regel in de lijst van de vorm. |
| ET5 | **Weigeren met reden.** Een weigering heeft een code, een reden en een remedie (AR10). |
| ET6 | **Parameters.** Elke maat is afgeleid of vastgezet. De app wijzigt een vastgezette maat nooit zelf. |

### 7.2 De boom (OB)

| # | Regel |
| --- | --- |
| OB1 | Een ontwerp heeft precies één eerste romp (laag 0). Zij staat op de tafel. Haar maten zijn de invoer Li, Wi, Hi (H11.1). |
| OB2 | Elke andere romp heeft precies één ouder, één plaats en één koppeling. |
| OB3 | De diepste romp staat op laag 4 (B2). Laag 5: weigering `opbouwLaag`, reden "De opbouw is ten hoogste 4 lagen diep", remedie "Hang de romp aan een lagere romp". |
| OB4 | Een romp deelt met het ontwerp: t, p, de pasregels, de instellingen en de bekleding. Zij heeft eigen: haar soort, haar ruimte, haar maten, haar koppeling en haar plaats. |
| OB5 | Een maat die ontbreekt, is afgeleid uit de ouder en de plaats (7.4). Een vastgezette maat die niet past: weigering `opbouwMaat` met de grootste waarde die past. |
| OB6 | Verwijdert de gebruiker een romp, dan vervallen haar kinderen en haar armstel. De app vraagt eerst, en noemt wat vervalt. |
| OB7 | Rompen met dezelfde maten, dezelfde inhoud en dezelfde koppeling zijn één soort: één keer gebouwd, met "× n" (RP5). |
| OB8 | **Zet eronder.** De gebruiker zet een nieuwe eerste romp onder het ontwerp: een ladevak of een ladekast. De oude eerste romp wordt een knoop met de koppeling Vast op heleRand. Alle lagen schuiven één op. Komt een romp daardoor op laag 5: weigering `opbouwLaag`. De ruimte van de doos blijft `modulair.ruimte`; fase A stelt voor hoe de nieuwe eerste romp in het model staat zonder dat een bestaand pad verandert, en meldt het bij STOP 1. |

### 7.3 Koppelingen (KL)

| # | Regel |
| --- | --- |
| KL1 | **Vast.** De romp is op de rand van de ouder gelijmd, met haar bodem op de rand. De handleiding geeft een stap "lijmen" met de maat tot de kopwand. |
| KL2 | **Los.** Op de rand: de romp rust op de rand van de ouder en tegen de buren; geen armen; de pasregel van de losse bak geldt langs Li (MS1). In een cel: de bestaande module losse bak, ongewijzigd. |
| KL3 | **Zwenk.** De romp hangt met een armstel aan de ouder (7.5, 7.6). Zij blijft recht (RP3, `recht`). |
| KL4 | **Scharnier.** Alleen voor een schaal, op een lange rand van de ouder (7.7). Van linnen (B6). |
| KL5 | De gebruiker kan de koppeling van een romp wijzigen als de plaats haar aanneemt: vast, los en zwenk op een zone; scharnier op een lange rand. De app rekent opnieuw en meldt wat niet meer past (PA2). |

### 7.4 Zones op de rand (ZO)

Lb = de beklede lengte van de ouder. m = de beklede lengte van de middenbak. "Links–rechts" loopt langs Li.

| # | Regel |
| --- | --- |
| ZO1 | Een zone bevat ten hoogste één romp. De zone heleRand sluit links, midden en rechts uit. Bezet: weigering `opbouwZone`. Uitzondering: de bakjes van één trap delen de zone heleRand. |
| ZO2 | **Links en rechts zonder midden** (ZN1, ongewijzigd): Li van de romp = (Lb − c) ÷ 2 − 2p − 2t, naar beneden op 0,5. |
| ZO3 | **Links en rechts met midden:** Li van de romp = (Lb − m − 2c) ÷ 2 − 2p − 2t, naar beneden op 0,5. |
| ZO4 | **Midden:** Li van de middenbak is invoer; standaard 56 (karton buiten 60); kleinst 30. Zij staat in het midden van de lengte. |
| ZO5 | Wi van een romp op de rand = Wi van de ouder, min de inspringing van ZO8. Hi van een zwenkbak: standaard hb − t met hb = 40 (ZN1). Hi van de middenbak: standaard de hoogte van alle lagen zwenkbakken naast haar; de gebruiker mag haar hoger of lager maken. |
| ZO6 | **Meer lagen.** Op een zwenkbak kan een zwenkbak hangen, op de zone heleRand van die bak, tot laag 4. Haar lengte volgt uit haar ouder zoals ZO2 uit de doos volgt, maar zonder te delen door 2: Li = Lb van de ouder − 2p − 2t − `korter`. |
| ZO7 | **Korter per laag.** `korter` is 0 (standaard) of een waarde van de gebruiker (doos 5). De bak blijft aan de kant van het midden gelijk met haar ouder; zij is korter aan de buitenkant. |
| ZO8 | **Inspringing.** Onder een kap staat een romp binnen de kap: aan elke lange zijde ts + de dikte van de arm + de kop van de splitpen + 1; aan elke kopse zijde ts + 1. Zonder kap is de inspringing 0. |
| ZO9 | De gebruiker kan de lengte van links en rechts apart vastzetten. De som met het midden en de naden mag niet groter zijn dan Lb. |

Voorbeeld ZO2 (de Zwenkdoos, 240 × 150 × 60): Lb = 244,4; Li = (244,4 − 1) ÷ 2 − 0,4 − 4 = 117,3 → 117; de beklede bak is 121,4; de naad is 244,4 − 2 × 121,4 = 1,6.

Voorbeeld ZO3 (300 × 150 × 60 met een middenbak van 56): Lb = 304,4; m = 60,4; Li = (304,4 − 60,4 − 2) ÷ 2 − 4,4 = 116,6 → 116,5; de beklede bak is 120,9; over: 304,4 − 60,4 − 2 × 120,9 = 2,2, dus 1,1 aan elke kant van de middenbak.

### 7.5 Armstel, ketting (AK)

| # | Regel |
| --- | --- |
| AK1 | De regels ZN2, ZN3 en ZN4 gelden ongewijzigd voor elke ketting: de armlengte, de draaipunten, de eindstop (de bak rust ten minste ts + 2 op de rand), de splitpen, het gat, de baan. |
| AK2 | De rekenfunctie van één armstel krijgt als invoer: de beklede lengte van de bak, de plaats van de kopwand van de ouder, de hoogte van het draaipunt en de velden van het armstel. Zij krijgt niet het ontwerp. Zo geldt zij voor laag 1 tot en met 4, met en zonder middenbak. De functies komen uit `regels.ts` (`zwenkMaten`, `zwenkPlaats`, `armAfstand`, de bouw van een arm, `splitpenBlokken`) en gaan in fase B naar `vormen/zwenk/armstel.ts` (SR7). |
| AK3 | **Meer lagen.** De ouder van laag n is de bak van laag n − 1. De draaipunten van twee armstellen in dezelfde wand staan ten minste 12 van elkaar (ZN2, `rand`). Staan zij dichter: de app schuift het armstel van de hogere laag langs de wand; kan dat niet: weigering `armstelPlaats`. |
| AK4 | De armen van een hogere laag liggen in hetzelfde vlak als die van de lagere laag als zij elkaar in geen stand raken (BN1). Anders liggen zij één armdikte verder naar buiten; de buitenmaat telt dat mee. |
| AK5 | Met een middenbak zwenkt een bak naar buiten, van de middenbak af. |
| AK6 | Een bak die open staat, rust op de rand van haar ouder. Een bak op laag 2 staat dus open naast laag 1, die open naast de doos staat (de foto's 4 en 5). |
| AK7 | De velden van een armstel: lagen 2 tot en met 4 (standaard 3; bij de werkwijze boren 2, BO2), breedte 10 tot en met 25 (standaard 15), splitpen binnen het kader van ZN3. Buiten het kader: weigering met de grens. |

### 7.6 Armstel, trap (AT)

Bij de trap heeft elk bakje zijn draaipunten op een andere plaats in de wand. Dicht staan de bakjes recht boven elkaar en ligt de strip schuin. Open staat de strip op de open hoek; de bakjes staan dan hoger en verder opzij, met ruimte ertussen (foto's 1 en 3c).

| # | Regel |
| --- | --- |
| AT1 | Eén armstel van de soort trap draagt 2 tot en met 4 bakjes (standaard 3). Alle bakjes zijn kinderen van dezelfde ouder en zijn gelijk (één soort, × n). |
| AT2 | De afstand d tussen twee draaipunten op de strip is gelijk voor alle bakjes. Dicht: de beklede hoogte van een bakje = d × sin(α), met α de hoek dicht (standaard 30°). De draaipunten verspringen per bakje d × cos(α) langs de wand. |
| AT3 | Het eerste draaipunt zit in de ouder, 15 onder de rand. Het draaipunt van een bakje zit 15 boven haar onderkant. (Voorstel; ZN2 gebruikt 20 en 20 bij een bak van 40. De proef beslist.) |
| AT4 | Open: de strip staat op de open hoek β = 100° (B7). Een stopnok van 3 lagen grijsbord, 15 × 15, op de wand van de ouder houdt de eerste strip tegen. De plaats van de nok volgt uit β en de breedte van de strip. |
| AT5 | Per zijde twee evenwijdige strips, met een afstand e langs de wand: e × sin(α) ≥ de breedte van de strip + 1, e naar boven op 0,5 (zoals ZN2). |
| AT6 | De strip is van grijsbord in lagen, bekleed (B6). Haar lengte is (n × d) + de breedte. Standaard 3 lagen, breedte 15; bij de werkwijze boren 2 lagen (BO2). |
| AT7 | De bakjes staan binnen de kap (ZO8). Het laatste draaipunt blijft ten minste 12 van het eind van het bakje; anders: weigering `trapLengte` met de kleinste lengte. |
| AT8 | **Proef.** De waarden van AT2 tot en met AT6 zijn een voorstel. Fase E maakt een proefstuk. De gebruiker bouwt het bij STOP 2 en geeft de uitkomst: het aantal lagen, de breedte, α, de plaats van de nok. Fase F neemt die waarden als standaard. |

### 7.7 Schaal en kap (SA)

De kap heeft dezelfde constructie als de schalen van de Vleugelkubus (H18.3 in het regelboek; `kern/templates/d4-vleugelkubus.ts`): lees die regels en gebruik dezelfde formules. Het bestand van de template wordt niet gewijzigd en niet geïmporteerd als het de naam van de template draagt; gedeelde bouwstenen in `kern/bouwstenen/` en `kern/scharnieren.ts` mag de vorm aanroepen.

| # | Regel |
| --- | --- |
| SA1 | Een schaal bestaat uit: een lange wand, een half dak en twee halve kopwanden. Zij staat op een lange rand (voor of achter) van de ouder. Twee schalen vormen samen de kap; de naad loopt langs Li over het midden van het dak. |
| SA2 | De buitenmaat van de kap is gelijk aan de buitenmaat van de ouder (de wanden staan op de rand). De binnenhoogte = de hoogte van alles wat op de rand staat, dicht, + 2. |
| SA3 | Het scharnier is van linnen, op de onderste buitenribbe van de lange wand (H18.3, M5), met de stroken van BB8. De open hoek: tot de schaal op de tafel rust; de app berekent die hoek. |
| SA4 | De naad tussen de twee schalen is c. Een sluiting over de naad: de bestaande sluitingen (pen en lus, lint, magneet), één of twee, op het dak. |
| SA5 | **Handvat van grijsbord** (B6). Een beugel in de vorm van een U, uit 2 lagen grijsbord, bekleed: buiten 120 × 45, been 15 breed. Elk been draait om een splitpen in het dak van één schaal, 10 van de naad. De beugel ligt plat op het dak en klapt omhoog. (Voorstel; vraag bij STOP 1.) |
| SA6 | Een schaal heeft geen ruimte en neemt geen modules aan. Zij neemt wel een sluiting, een handvat en sier aan. |
| SA7 | Een kap en een zwenkkoppeling ketting naar buiten sluiten elkaar niet uit; de baancontrole beslist (BN1). Een kap vraagt wel de inspringing van ZO8 voor elke romp op de rand. |

### 7.8 Modules in een romp (MO)

| # | Regel |
| --- | --- |
| MO1 | Elke bak in de boom, op elke laag, neemt de 9 modules van het register aan, met hun bestaande regels. Een module weet niet op welke laag haar romp staat. |
| MO2 | **Klep.** Het dek van de soort klep (27.16) mag op elke bak waar niets op de rand staat: de bovenste zwenkbak, de middenbak. Op een romp die beweegt, heeft de klep altijd een klepstop (KT1). De klep scharniert aan de wand aan de buitenkant van de doos (doos 2 en 4). |
| MO3 | **Handvatschot.** Een schot dwars op Li, in het midden van de middenbak, met de keuze "handvat". Het steekt `uitsteek` boven de rand uit (standaard 40; 25 tot en met 80) en heeft een greepgat van 80 × 25 met ronde einden (straal 12,5), 12 onder de bovenrand. De bovenhoeken zijn rond (straal 12). Twee lagen grijsbord (DI1). Is de bak smaller dan 110: het gat is Wi − 30 breed; onder 50: weigering `handvatSmal`. |
| MO4 | **Lade onder de middenbak** (doos 2): de bestaande lade in een cel met een dichte bovenkant (LC2), in het deel van de voorwand dat vrij is (7.9). |
| MO5 | **Ladevak en ladekast** (doos 4 en 5, OB8): een eerste romp met lades naar voren: één lade over de volle lengte, of een vakindeling met lades boven elkaar (LK1). De wanden C lopen door tot de voorrand (zoals `wandenDoor`). Boven een ladevak ligt een dichte bovenkant (LC2); daarop staat de doos. |
| MO6 | "Bewaar als module" (EG1) bewaart een romp met haar inhoud, haar koppeling, haar armstel en haar kinderen. Plaatsen: EG2; de maten volgen de nieuwe plaats. |

### 7.9 Eisen en aanbod: wat de opbouw afleidt (ET3)

De rij van de basis in `BASIS` blijft zoals zij is. De opbouw geeft per romp dezelfde gegevens via nieuwe, optionele aansluitingen in de lichte laag (SR4). Voor de standaard (GG1) geeft elke aansluiting precies de waarde van de tabel; `meetlat:klein` bewijst dat.

| Gegeven in `BASIS` | In de opbouw afgeleid uit |
| --- | --- |
| `dichteWanden` | Per romp en per wand het **deel** dat dicht is: van elk draaipunt 12 naar links en naar rechts (ZN2), en elk deel waar een andere romp of een schaal dicht voor staat. Een lade, een deurtje of een vrij gat mag in het vrije deel. |
| `naadWanden` | Een wand waar een andere romp minder dan 2 × 1,4 voor staat (V567). |
| `etiketBedekt`, `etiketBedektRomp` | De wanden met armen, en de wanden waar een romp of een schaal voor staat. |
| `voetjes` | Ja: de eerste romp beweegt niet over de tafel. Onder een schaal die open op de tafel rust, liggen geen voetjes in de weg: de app rekent de open hoek met de hoogte van de voetjes. |
| `deksel` | Wat op de rand van de romp ligt: per zone een romp, of niets. |
| `wandenDoor`, `lusjeTerug` | Voor een eerste romp met lades (MO5). |
| `bovenBuiten` | Ja voor een romp waar niets boven ligt. |

De dichte wand is nu een hele wand (`dichteWandenVan`). Een dicht **deel** is nieuw. Is dat te groot om zonder risico te bouwen (hoofdstuk 13, vraag 3), dan blijft de wand met draaipunten helemaal dicht en krijgt de lade van doos 2 haar plaats via een eerste romp met een ladevak (MO5). Meld de keuze bij STOP 1.

### 7.10 Controles: pas, baan, volgorde, kantelen (PA, BN, VG, KA)

De volgorde bij elke wijziging: pas → baan → volgorde → kantelen.

| # | Regel |
| --- | --- |
| PA1 | De app leidt elke maat af (OB5). Past een vastgezette maat niet: weigering met de reden en de grootste waarde die past. |
| PA2 | Wijzigt een ouder van maat, dan volgen de afgeleide kinderen. Een vastgezet kind dat niet meer past: een melding, geen stille wijziging. |
| BN1 | De bestaande controle KB5 (RP4) toetst de hele baan van elke romp die beweegt, met alles wat erin, erop en eraan hangt: tegen de middenbak, de andere bakken, een open klep, de schalen en de armen van een andere laag. |
| BN2 | Een bak op laag n beweegt met laag n − 1 mee (RP3, een scharnier met een ouder). De controle toetst elke laag apart, alle lagen samen, en de eindstand. |
| BN3 | De trap wordt getoetst met de kap open. Met de kap dicht mag de trap niet bewegen: dat is geen botsing maar de volgorde (VG1). |
| VG1 | De app bepaalt de volgorde van openen met de bestaande fasen (RP3): eerst de kap, dan de zwenkbakken van onder naar boven of de trap, dan wat in de doos zit, dan de kleppen, dan de lades. De schuif Alles in 3D en de handleiding gebruiken haar. |
| VG2 | Bestaat er geen volgorde zonder botsing: een melding met de twee delen die elkaar blokkeren. |
| KA1 | De app berekent het zwaartepunt langs Li en langs Wi, dicht en open. Het moet ten minste `marge` binnen de randen van het grondvlak van de eerste romp liggen. Anders: melding `opbouwKantelt` met het geval en een remedie ("Maak de doos langer", "Kies minder lagen", "Zet de voetjes verder naar buiten"). |
| KA2 | De massa: karton uit de stuklijst (oppervlak × gewicht; voorstel 1250 g per m² bij 2 mm, evenredig met de dikte); lading 0,5 kg per liter inhoud van een bak. Papier telt niet mee. |
| KA3 | De gevallen: alles leeg; alles vol; alleen de bakken aan één kant vol en open; de trap vol en open. |
| KA4 | `marge` (standaard 10), het gewicht van het karton en de lading zijn instellingen in het materiaalprofiel. Kantelen is een melding, geen weigering. |

### 7.11 Bediening (BD)

Het venster Opbouw bestaat (`ui/studio/Opbouw.svelte`, 114 regels; het kan nu alleen kiezen). De knopen komen uit `opbouwBomen`; een vorm voegt knopen toe via `eigenKnopen`. De velden van de vorm staan in `vormen/zwenk/paneel.svelte`. Nieuwe schermcode van de opbouw komt in nieuwe onderdelen in de map van de vorm, niet in `Studio.svelte`, `Eigenschappen.svelte` of `Modulairpaneel.svelte` (SR6).

| # | Regel |
| --- | --- |
| BD1 | **Romp toevoegen.** De knop "+ Romp" in het venster Opbouw. De plaatsen van de gekozen ouder die vrij zijn, lichten op in 3D. De gebruiker kiest een plaats, daarna een koppeling. De app stelt de maten voor. Een plaats die niet kan, toont haar reden. |
| BD2 | Een klik op een romp in 3D kiest haar in het venster, en andersom. |
| BD3 | **Verplaatsen.** Slepen in het venster naar een andere ouder of plaats. Alles wat aan de romp hangt, gaat mee. Weigeringen: OB3, ZO1, PA1. |
| BD4 | **Eigenschappen van een romp** (het paneel van de vorm): titel, soort, koppeling, plaats, armstel (soort, lagen, breedte, splitpen), Li, Wi, Hi (elk afgeleid of vastgezet), `korter`, en "Werk in deze romp" (de bestaande keuze "Werken in"). |
| BD5 | **Gelijk houden.** Links en rechts zijn standaard gekoppeld (`gelijkAan`), ook per laag: een wijziging in de ene geldt voor de andere, gespiegeld. De gebruiker kan dit per paar uitzetten. |
| BD6 | **Snelle keuzes** boven in het paneel: "Middenbak", "Laag erbij" (links en rechts samen), "Trap", "Kap", "Zet eronder: ladevak". Elke keuze doet hetzelfde als de stappen van BD1 en is daarna vrij te wijzigen. |
| BD7 | Elke romp die beweegt, heeft een schuif (`schuiven.ts`). "Alles open" volgt VG1. |
| BD8 | Elke weigering toont reden en remedie in de statusbalk, zoals nu. |

### 7.12 Handleiding van onder naar boven (HB)

| # | Regel |
| --- | --- |
| HB1 | De handleiding loopt per laag: eerst laag 0, dan laag 1, tot en met laag 4 (B8). |
| HB2 | Elke romp wordt eerst los gebouwd en bekleed, met haar modules (BV1, GV1, GV2). Gelijke rompen samen (OB7, GV5). |
| HB3 | Daarna het samenvoegen, van onder naar boven. Per ouder: eerst de vaste rompen, dan de rompen aan een armstel, dan de losse rompen, als laatste de kap. |
| HB4 | (Bij de werkwijze boren geldt 15.4 in plaats van deze regel.) Een armstel is een eigen onderdeel. De bestaande stappen van de zwenkdoos gelden voor elke laag: gaten aftekenen en prikken, armen lijmen en bekleden, armen met splitpennen op de ouder, de bak op de armen (`armenOpDoos`, `bakkenOpArmen`). |
| HB5 | De middenbak wordt gelijmd vóór de armen op de doos komen. Een stopnok wordt gelijmd vóór de strips. |
| HB6 | Uitzondering op HB2: een linnen scharnier komt vóór de buitenbekleding (BV5). Een schaal wordt dus eerst met het scharnier aan de ouder gezet en daarna buiten bekleed. |
| HB7 | De trap: eerst alle bakjes, dan de strips op de ouder, dan de bakjes van onder naar boven op de strips, met de strip rechtop. |
| HB8 | De laatste stap controleert de beweging in de volgorde van VG1. |
| HB9 | De stuklijst en elke stap noemen de romp met haar titel (RP5). |

### 7.13 Oude ontwerpen (OU)

| # | Regel |
| --- | --- |
| OU1 | Een zwenkdoos van 0.9.x opent, rekent en schrijft zoals nu (B3, GG1). Er is geen omzetting. |
| OU2 | De andere vormen, basissen en templates krijgen geen nieuwe functie en geen andere uitvoer. |
| OU3 | Een nieuwe functie van de zwenkdoos komt alleen in de opbouw. |

## 8. De voorbeelden

De maten zijn een voorstel uit de foto's; de foto's hebben geen maat. De gebruiker beslist bij STOP 1. De voorbeelden staan in `vormen/zwenk/voorbeelden.ts` (H10).

| Voorbeeld | Opbouw | Maten (binnen, karton) |
| --- | --- | --- |
| **Zwenkdoos** (bestaat) | Doos, 2 zwenkbakken. | 240 × 150 × 60, hb 40. Ongewijzigd. |
| **Doos 6** | Doos met 3 vakken. Middenbak met handvatschot en een dwarsschot. 2 zwenkbakken, elk met één schot. | Doos 300 × 150 × 60. Middenbak 56 lang, uitsteek 40. Zwenkbakken hb 60. |
| **Doos 2** | Doos met 3 vakken; in het middelste een lade naar voren. Middenbak met handvatschot. 2 zwenkbakken, elk met klep en klepstop. | Doos 320 × 140 × 70. Middenbak 76 lang. hb 45. |
| **Doos 4** | Ladevak met één lade (zet eronder). Doos. Middenbak. 2 × 2 zwenkbakken; de bovenste met klep. Voetjes. | Ladevak 320 × 150 × 42. Doos 320 × 150 × 40. hb 40 per laag. |
| **Doos 5** | Ladekast met 3 rijen lades. Doos. Middenbak met een dekseltje. 2 × 3 zwenkbakken, `korter` 15 per laag, elk met vakken. | Ladekast 360 × 180 × 130. Doos 360 × 180 × 40. hb 40 per laag. |
| **Doos 1 en 3** | Onderbak. Trap van 3 bakjes. Kap van 2 schalen met een handvat en twee sluitingen. | Onderbak 260 × 180 × 60. Bakjes 30 hoog. |
| **Doos met uitneembare bak** | Doos; middenbak; links een losse romp op de rand. | 240 × 150 × 60. |
| **Trap, proefstuk** | Onderbak met één trap van 3 bakjes, zonder kap. Voor AT8. | 200 × 120 × 50. Bakjes 30 hoog. |

Doos 5 gebruikt de grens van 4 lagen volledig: ladekast (0), doos (1), drie lagen bakken (2, 3, 4).

## 9. Wat er wel en niet verandert

| Bestand | Wat |
| --- | --- |
| `vormen/zwenk/opbouw.ts` (nieuw) | De typen en standaarden van hoofdstuk 6; de boom lezen, de lagen tellen, de standaard (GG1, GG4). |
| `vormen/zwenk/armstel.ts`, `bouwplan.ts`, `fouten.ts` (nieuw, verplaatst uit `regels.ts`) | Fase B (SR7). Daarna heeft `regels.ts` minder dan 600 regels en gaat het van de lijst van ST5. |
| `vormen/zwenk/zones.ts`, `afleiding.ts`, `controles.ts`, `schaal.ts`, `koppeling/vast.ts`, `los.ts`, `ketting.ts`, `trap.ts`, `scharnier.ts` (nieuw) | 7.3 tot en met 7.10. |
| `vormen/zwenk/handleiding.ts` en nieuwe bestanden ernaast | 7.12. |
| `vormen/zwenk/paneel.svelte` en nieuwe onderdelen ernaast; `ui/studio/Opbouw.svelte` | 7.11. |
| `vormen/zwenk/index.ts`, `aansluiting.ts`, `beeld.ts`, `voorbeelden.ts`, `CLAUDE.md` | De aansluitingen lezen de boom; de nieuwe voorbeelden. |
| `kern/contract/vorm.ts` | Nieuwe, optionele aansluitingen (SR4). |
| `kern/modulair/boom.ts`, `kern/bestand.ts` | Het veld `opbouw` als type en in het schema (SR6: `boom.ts` groeit niet). |
| De plaatsen in de gedeelde code die een nieuwe aansluiting aanroepen | Alleen de aanroep, per aansluiting een eigen commit (SR4, SR6). |
| `kern/modulair/module/` | MO3 (handvatschot) en wat MO2 en MO4 vragen. Kies in fase A het kleinste: een keuze op een bestaand schot, of een nieuwe module in het register met haar eigen contract. |
| `src/i18n/nl.json`, `en.json` | De nieuwe sleutels. |
| `tests/vormen/zwenk/`, `tests/ui/vormen/zwenk/` (nieuw) | Hoofdstuk 10. |
| Regelboek, `docs/regels-index.md`, `docs/kaart.md`, `docs/0.9.9/aansluitingen.md`, `CHANGELOG.md`, `docs/open.md`, statusbestand | SR10, SR11. |

**Niet aanraken:** `kern/templates/`, `vormen/toren/`, `vormen/ladetoren/`, `kern/cricut/` (behalve voor 15.3), `pdf/`, `src/stab/`, elke referentie, `tests/gouden/` (behalve volgens SR9), elke bestaande test van de zwenkdoos (vaste regel 4). De Cricut-export werkt op de bestaande uitslagen; controleer met één test dat doos 6 er zonder fout doorheen gaat.

Geen nieuwe bibliotheek. Is een wijziging buiten deze lijst toch nodig: doe alleen het kleinste dat nodig is, in een eigen commit, en noem het in het rapport.

## 10. Tests

De tests bouwen hun ontwerpen in de code, uit de voorbeelden van hoofdstuk 8.

**Snel (bij `npm test`):**

- GG1, OU1: een ontwerp zonder `opbouw` en hetzelfde ontwerp met de standaardboom uitgeschreven geven hetzelfde resultaat. GG3: lezen en schrijven; een bestand van 0.9.11; een waarde buiten het schema. GG4: het veld verdwijnt bij de standaard.
- OB3: laag 5 geeft `opbouwLaag`; doos 5 past precies. OB6, OB7. OB8: zet eronder schuift de lagen; met 4 lagen erboven geweigerd.
- ZO1 tot en met ZO9: de twee voorbeelden van 7.4; twee rompen op één zone; een vastgezette lengte die niet past; `korter` 15 op laag 3 en 4 van doos 5; de inspringing onder een kap.
- KL1: de middenbak staat in het midden, haar bodem op de rand. KL2: een losse romp op de rand heeft geen armen en geen splitpennen. KL5: een koppeling wijzigen.
- AK1: de armlengte, de draaipunten, de eindstop en de splitpennen van een zwenkbak met middenbak volgen ZN2 en ZN3. AK3: de draaipunten van laag 1 en laag 2 in één wand staan ten minste 12 uit elkaar; `armstelPlaats`. AK6: laag 2 staat open naast laag 1. AK7: de grenzen.
- AT1, AT2, AT5, AT6, AT7: de maten van het proefstuk; dicht staan de bakjes recht boven elkaar; open is de afstand tussen twee bakjes d × sin(β) omhoog; `trapLengte`.
- SA1 tot en met SA5: de delen van een schaal van doos 1; de buitenmaat van de kap is die van de onderbak; de open hoek; het handvat ligt binnen het dak van één schaal.
- 7.9: voor de standaard geeft elke aansluiting de waarde van `BASIS`; de dichte delen van de voorwand van doos 2 (of de hele wand, volgens het besluit van STOP 1).
- MO2: een klep op een zwenkbak heeft een klepstop; een klep op een bak met een bak erboven wordt geweigerd. MO3: het handvatschot van doos 6; `handvatSmal`. MO5: het ladevak van doos 4.
- BN1 tot en met BN3: proefontwerpen die echt botsen (eerst rood, zoals RP4): een te lange middenbak; een klep die tegen de bak erboven komt; de trap tegen een dichte kap.
- VG1: de fasen van doos 2, doos 4 en doos 1.
- KA1 tot en met KA3: een korte doos met drie volle lagen aan één kant kantelt; doos 6 niet; de trap vol en open op een korte onderbak kantelt.
- OB7, HB9: twee gelijke zwenkbakken zijn één soort; met een schot in één bak twee soorten.
- HB1 tot en met HB8: de volgorde van de stappen van doos 6, doos 4 en doos 1.
- De structuurtest is groen en `tests/structuur.json` is niet langer geworden.

**Zwaar:** de hele handleiding van elk voorbeeld: de beeldcontroles 0; elk voorbeeld in drie maten door de invarianten; de Cricut-export van doos 6.

**Matrix:** de voorbeelden komen in de matrix, met de 9 modules in de doos, in de middenbak, in een zwenkbak van laag 1 en in de bovenste zwenkbak (MO1). Verwacht: nul rood, of een weigering met reden.

**Playwright (`tests/ui/vormen/zwenk/`):** een romp toevoegen op een vrije plaats; een bezette plaats toont haar reden; slepen; gelijk houden aan en uit; de snelle keuzes van BD6; de schuiven; een voorbeeld openen.

**Wat draait wanneer:**

| Moment | Opdracht |
| --- | --- |
| Na elke commit die `src/boxbuilder/` raakt | `npm run controle -- zwenk` (haar tests, de structuur, `meetlat:klein`) |
| Eind van elke fase | `npm run controle:volledig` |
| Bij elke stop | "Run workflow" in GitHub (de .msi, CW6) |

## 11. Werkplan

| Fase | Wat | Klaar als |
| --- | --- | --- |
| **A. Controle en regels** | Hoofdstuk 13. De regels van hoofdstuk 7 in het regelboek en in `regels-index.md`. De voorbeelden nagerekend. | **STOP 1:** ten hoogste vijf vragen, elk met een voorstel; daarnaast de tabel met de maten van hoofdstuk 8 ter bevestiging. |
| **B. Verplaatsen** | SR7: `regels.ts` splitsen in `armstel.ts`, `bouwplan.ts`, `fouten.ts`. Alleen verplaatsen. `tests/structuur.json` wordt korter. | `controle -- zwenk` groen; `meetlat:klein` gelijk. |
| **C. Fundament** | Hoofdstuk 6: het veld, het schema, de boom, de standaard. De armstelfunctie met haar nieuwe invoer (AK2). De aansluitingen van 7.9 voor de standaard. De bestaande zwenkdoos loopt nu door de boom. | `meetlat:klein` gelijk; alle bestaande tests van de zwenkdoos groen, ongewijzigd; `controle:volledig` groen. |
| **D. Een laag** | Vast, Los, zones, middenbak, handvatschot, klep, lade (7.3, 7.4, 7.8). Pas, baan, volgorde, kantelen (7.10). Kern, 3D, bediening (7.11), handleiding (7.12), matrix. | Doos 6, doos 2 en de doos met uitneembare bak: alle tests groen. |
| **E. Meer lagen en het proefstuk** | ZO6, ZO7, AK3 tot en met AK6, OB8, MO5. Kern, 3D, bediening, handleiding, matrix. Daarna de kern en de handleiding van de trap, genoeg voor het voorbeeld "Trap, proefstuk". | **STOP 2:** de .msi met doos 6, 2, 4 en 5; de PDF van het proefstuk. De gebruiker probeert de vier dozen en bouwt het proefstuk in karton. |
| **F. Trap en kap** | 7.6 met de uitkomst van de proef; 7.7. Kern, 3D, bediening, handleiding, matrix. | Doos 1 en 3: alle tests groen. |
| **G. Geheel** | MO6. De zware tests en de matrix van alle voorbeelden. `npm test` binnen CW1. De `CLAUDE.md` van de vorm, `docs/kaart.md`, `docs/0.9.9/aansluitingen.md`. | **STOP 3:** de .msi; de gebruiker bouwt doos 6 met alleen de PDF en geeft akkoord op de basislijn (SR9). |
| **H. Afronden** | De basislijn in een eigen commit. Versie 0.9.12, changelog, statusbestand, `docs/open.md`, pull request op "klaar". | CI groen, met de .msi. |

**Regels voor de sessie:**

- Een functie is klaar als zij in de kern, in 3D, in de bediening, in de handleiding en in de matrix staat. Daarom doet elke fase D, E en F alle vijf.
- Tussen de stops wacht de sessie niet. Zij kiest haar voorstel, noemt het "voorlopig" en schrijft het in het statusbestand.
- Wel stoppen: `meetlat:klein` is niet gelijk en de oorzaak is niet in één commit te herstellen; een referentie verandert; een bestaande test van de zwenkdoos moet anders; een controle of grens moet ruimer; een regel van dit plan botst met het regelboek; iets uit "Niet in 0.9.12" lijkt nodig.
- Blijft een fout na drie pogingen: schrijf het op in het statusbestand en ga verder met de volgende stap die er niet van afhangt.
- Is de ronde te groot voor één sessie: het statusbestand en de hervatprompt (14.1) dragen haar over. Sla geen fase over en knip geen functie weg om tijd te winnen.

**Agents en workflows.** De fasen B en C raken dezelfde bestanden en gaan na elkaar, in één sessie. Naast elkaar mag: het onderzoek van fase A (alleen lezen); in fase D, E en F de koppelingen die elk in een eigen bestand staan, en de tests, de bediening en de handleiding van één functie, elk in een eigen werkmap, als zij niet dezelfde bestanden raken. De hoofdsessie voegt samen en draait `controle -- zwenk` na elke samenvoeging. Tijdens een run van de meetlat loopt er niets anders.

**Te proberen bij STOP 2:**

1. Een zwenkdoos van 0.9.11 openen en exporteren: dezelfde bestanden als in 0.9.11.
2. De voorbeelden doos 6, 2, 4 en 5 openen. De schuiven: open en dicht.
3. Een romp toevoegen, verplaatsen en verwijderen. De snelle keuzes "Middenbak" en "Laag erbij".
4. De middenbak langer maken: volgen de zwenkbakken? Een laag korter maken.
5. Klopt de melding over kantelen met wat u verwacht?
6. **Het proefstuk van de trap in karton.** Meet en meld: draait de trap soepel; hoeveel lagen heeft de strip nodig; blijft de trap open staan tegen de nok; is 30° dicht en 100° open goed; zakken de bakjes door?

**Te proberen bij STOP 3:**

1. Doos 1 en 3: de kap open, de trap uit, alles terug.
2. Het handvat en de sluiting.
3. De PDF van doos 6: bouwt u de doos met alleen de PDF? Elke twijfel bij een beeld is een punt voor `docs/open.md`.
4. "Bewaar als module": een zwenkbak met een klep bewaren en op een andere doos plaatsen.

## 12. Het einddoel na deze ronde

Na 0.9.12 is de zwenkdoos een vrije opbouw. Het einddoel van B4 (één template voor alle dozen) vraagt daarna: de soorten plaat en huls, de plaatsen naast, om en over, de koppelingen Schuif en Draai, en per bestaande template een voorbeeld met een gelijkheidstest (zoals TO3 en OZ3). Het gegevensmodel van hoofdstuk 6 heeft daar plaats voor: een nieuwe soort, plaats of koppeling is een nieuwe waarde en een nieuw bestand in `koppeling/`. Dat werk heeft een eigen plan.

## 13. Controle vóór de start (fase A)

```
git fetch origin
git diff --stat v0.9.11 origin/main -- src/boxbuilder/kern/contract src/boxbuilder/vormen src/boxbuilder/kern/modulair src/boxbuilder/ui/studio tests/structuur.test.ts tests/structuur.json scripts/meetlat.ts scripts/controle.ts
```

Verwacht: leeg. Staat er iets in de lijst: lees die wijziging eerst en pas dit plan aan.

Zoek daarna uit in de code. Wijkt iets af van dit plan: meld het bij STOP 1, met een voorstel.

1. **De boom op RP1.** Dragen `rompNamen`, `eigenMaat`, `rompPlaatsen`, `gelijkeRompen`, `letters` en `zwenkendeBakken` een aantal rompen dat uit het ontwerp volgt? Welke gedeelde code neemt nog precies twee zwenkbakken aan?
2. **Fase B.** Welke delen van `regels.ts` (762 regels) gaan naar `armstel.ts`, `bouwplan.ts` en `fouten.ts` zonder een kring (ST6)? Welke functies lezen het ontwerp en krijgen in fase C een eigen invoer (AK2)?
3. **7.9.** Welke gedeelde code leest `dichteWanden`, `naadWanden`, `etiketBedekt` en `deksel` van `BASIS`? Hoeveel aansluitingen zijn nodig? Wat is het kleinste dat nodig is voor een dicht **deel** van een wand; is het te groot, neem dan de terugval van 7.9.
4. **OB8.** Hoe staat een eerste romp onder de doos in het model, zonder dat `modulair.ruimte` of een bestaand pad verandert?
5. **RP3 en KB5.** Dragen `fase`, `recht` en `inScharnier` een keten van 3 lagen (een bak op een bak op een bak) en een trap (meer blokken aan één scharnier)? Wat ontbreekt?
6. **MO2, MO3.** Mag een klep nu al op een zwenkbak (de fixture `zwenk-valklep-knop`)? Kan een schot hoger zijn dan de wand en een vrij gat dragen?
7. **SA.** Welke gedeelde bouwstenen heeft de vorm voor een schaal en een linnen scharnier, zonder import uit een template of een andere vorm (SR5)? Wat ontbreekt, en waar hoort het in `kern/`?
8. **BD.** Hoe krijgt `Opbouw.svelte` de knoppen en het slepen zonder dat een bestand van de lijst van SR6 groeit?
9. **HB.** Welke bestaande stappen en beelden van de zwenkdoos gelden voor een romp met een andere naam en op een hogere laag? Welke zijn nieuw (middenbak lijmen, nok, strip, schaal)?
10. **De matrix en de meetlat.** Hoe komen de nieuwe voorbeelden in de matrix? Wat meldt de volle meetlat (`controle:volledig`) over een voorbeeld dat nog niet in de basislijn staat, en hoe blijft die melding tot STOP 3 zichtbaar zonder een fout te verbergen?
11. **De voorbeelden van 7.4.** Reken ZO2 en ZO3 na met `bouwBak` en `rondKarton`.

## 14. Startprompt voor de cloudsessie

De prompt voor aanvulling 1 staat in 15.7.

```
Ronde 0.9.12: de opbouw van de zwenkdoos (rompen met koppelingen, de zes dozen).

Het plan staat op de branch plan-0.9.12. Haal hem eerst op:
git fetch origin main plan-0.9.12

Lees CLAUDE.md, docs/werkwijze.md, docs/0.9.9/aansluitingen.md en
"docs/Bound – plan 0.9.12 opbouw (één template, rompen met koppelingen).md" (op die branch).
Lees src/boxbuilder/vormen/zwenk/CLAUDE.md, kern/contract/vorm.ts en tests/structuur.test.ts.
Lees uit het regelboek alleen 27.31 (RP1 tot en met RP6, ZN1 tot en met ZN4) en, voor fase F,
H18.3, via docs/regels-index.md. Lees geen ander plan.

Dit is werk van de maat groot. Maak de branch 0.9.12-opbouw van origin/main, neem de commits
met het plan over en open een concept-pull-request.

Begin met fase A: de controle van hoofdstuk 13 en de regels in het regelboek.
Stop daarna (STOP 1) met ten hoogste vijf vragen, elk met een voorstel, en met de maten
van de voorbeelden van hoofdstuk 8.
Voer daarna de fasen B tot en met H uit, in die volgorde, met STOP 2 na E en STOP 3 na G.
Bouw elke regel van hoofdstuk 7. Bouw niets uit "Niet in 0.9.12" (hoofdstuk 3).

Hoofdstuk 4 (SR1 tot en met SR12) gaat vóór alles:
- Alle nieuwe code in src/boxbuilder/vormen/zwenk/, alle nieuwe tests in tests/vormen/zwenk/
  en tests/ui/vormen/zwenk/. Geen nieuwe vorm, geen nieuwe basis.
- De gedeelde code kent de vorm niet bij naam. Een gegeven van de opbouw gaat via een
  nieuwe, optionele aansluiting in kern/contract/vorm.ts, in een eigen commit.
- Een bestand van de lijst van ST5 groeit niet. Nieuwe code komt in nieuwe bestanden
  van ten hoogste 600 regels. Geen import uit een andere vorm. Geen nieuwe kring.
- Verplaatsen en veranderen zijn aparte commits. Fase B verplaatst alleen.
- meetlat:klein blijft gelijk na elke commit: de zwenkdoos van nu verandert niet.
  Geen bestaande test van de zwenkdoos verandert, verdwijnt of wordt zachter.
- De basislijn (tests/gouden/) verandert pas na mijn akkoord bij STOP 3.

Verder:
- Een functie is klaar als zij in de kern, in 3D, in de bediening, in de handleiding
  en in de matrix staat.
- Alleen de bestanden van hoofdstuk 9. Verbeter niets wat de opdracht niet vraagt.
- Tussen de stops wacht je niet: kies je voorstel, noem het "voorlopig", schrijf het in
  het statusbestand. Stop wel in de gevallen van hoofdstuk 11.
- De fasen B en C gaan na elkaar in één sessie. Naast elkaar mag alleen wat hoofdstuk 11
  onder "Agents en workflows" noemt.
- Draai de controles op de momenten van hoofdstuk 10.
- Na elke fase: vastleggen, pushen, het statusbestand (docs/status/0.9.12-opbouw.md,
  ten hoogste 80 regels) als laatste.
Je kunt niet bij de pc van de gebruiker. Stuur een beeld dat ik moet zien in het gesprek.
Een rapport heeft ten hoogste 15 regels, in eenvoudig Nederlands.

Bij elke stop: een .msi uit de CI (Run workflow) en de lijst om te proberen (hoofdstuk 11).
Push alleen naar 0.9.12-opbouw. Niets samenvoegen, geen tag, geen release.
```

### 14.1 Hervatprompt

Begin een cloudsessie op de branch `0.9.12-opbouw`.

```
Ronde 0.9.12, hervatten.
Lees docs/status/0.9.12-opbouw.md en
"docs/Bound – plan 0.9.12 opbouw (één template, rompen met koppelingen).md".
Draai npm ci en npm run controle -- zwenk. Ga verder bij de eerste fase die niet "klaar" is.
Een fase die "bezig" was: git status en git log tonen of de commit er is; zo niet, begin
de fase opnieuw vanaf een schone werkmap. Alle regels van de startprompt gelden.
```

## 15. Aanvulling 1: de gaten boren, armen van 2 lagen (31 december 2026)

De gebruiker heeft een proef gedaan met grijsbord van 2 mm en splitpennen (Kangaro nr. 2, been 12 mm, breedste punt 3 mm). Twee lagen grijsbord zijn genoeg voor een arm. Een gat van 3 mm, geboord met een kolomboor, geeft een stevige verbinding. Deze aanvulling gaat vóór hoofdstuk 7 waar zij iets anders zegt. Hoofdstuk 4 (SR1 tot en met SR12) blijft gelden. De sessie bouwt de aanvulling vanaf fase D.

### 15.1 Besluiten van de gebruiker

| # | Besluit |
| --- | --- |
| B11 | Een arm van 2 lagen grijsbord (4 mm) is de standaard voor nieuwe ontwerpen. |
| B12 | De splitpen is 3 mm; het gat is 3,0 mm, in de arm en in de wand. Geen speling. |
| B13 | De gaten worden geboord vóór het bouwen: in de handleiding tussen snijden en bouwen. |
| B14 | De Cricut tekent op het grijsbord, naast de code, een kruisje van 5 mm op elke plaats van een gat. Dezelfde kruisjes staan op de aftekentekening en op de print 1:1. |
| B15 | De armen: de twee lagen lijmen, boren, naadloos bekleden. De bouwer prikt het gat opnieuw open door het papier, met een priem of een schroefpons, op het moment dat hij de armen aan de romp zet. |
| B16 | Dit geldt alleen voor nieuwe ontwerpen. Een bewaarde zwenkdoos houdt 3 lagen, splitpen 4, gat 4,5 en de stap "aftekenen en prikken". De strip van de trap begint ook met 2 lagen; het proefstuk bij STOP 2 beslist. |

### 15.2 De werkwijze in het ontwerp (BO)

Het voorvoegsel BO is vrij in `docs/regels-index.md`; controleer dat.

| # | Regel |
| --- | --- |
| BO1 | **Een veld.** `modulair.zwenk.gaten?: "boren"`. Ontbreekt het veld, dan geldt de werkwijze van nu ("prikken"): alle standaarden, stappen, tekeningen en bestanden zijn gelijk aan nu. De invoer van de meetlat (`modulair-zwenkdoos`) heeft het veld niet en blijft gelijk (SR8). |
| BO2 | **Standaarden bij boren:** een arm en een strip hebben 2 lagen; de splitpen is 3; het gat is de doorsnee van de splitpen (speling 0); het been van de splitpen is 12. De andere maten van `ZWENK` blijven. De gebruiker kan elke waarde per armstel wijzigen (AK7). |
| BO3 | **Nieuwe ontwerpen.** Elk nieuw ontwerp van de kaart "Zwenkdoos" en elk nieuw voorbeeld van hoofdstuk 8 krijgt `gaten: "boren"` bij het maken. Het bestaande voorbeeld en de bestaande fixtures krijgen het niet. |
| BO4 | **Schakelaar.** Het paneel van de vorm heeft de keuze "Gaten: boren / aftekenen en prikken". Wisselen zet de standaarden van BO2 om; een waarde die de gebruiker zelf heeft vastgezet, blijft. |
| BO5 | **Het been.** Het been van de splitpen is bij boren een gegeven (standaard 12; invoer 8 tot en met 25), geen uitkomst. De controle: been ≥ de beklede arm + de beklede wand + `spreiden`. De regel van nu rekent met `spreiden` = 6 (ZN3). Met 2 lagen en t = 2 is het pakket 4,4 + 2,4 = 6,8 en blijft er 5,2 over. De proef van de gebruiker was stevig; bij boren is `spreiden` daarom ten minste 5 (voorstel, voorlopig). Te kort: melding `splitpenKort` met de kleinste lengte, geen weigering. |
| BO6 | **De stuklijst.** De hulpmiddelen noemen de splitpen met doorsnee en been ("Splitpen 3 mm, been 12 mm", met het aantal), een boor van de gatmaat, en een priem of schroefpons. |
| BO7 | **Welke delen een boorgat hebben:** elke laag van een arm en van een strip, elke wand met een draaipunt (van de doos en van elke bak), het dak van een schaal met een handvat (SA5) en de beugel van het handvat. De lijst komt uit de boom, niet uit een vaste lijst. |
| BO8 | **Eén bron.** De plaatsen van de boorgaten komen uit dezelfde functie als de draaipunten van het armstel (AK2). De vorm geeft ze aan de gedeelde code via één nieuwe, optionele aansluiting (voorstel: `boorgaten(r)`: per code van een kartondeel de punten op de plaat en de doorsnee). Een eigen commit; `meetlat:klein` gelijk (SR4). |

### 15.3 Kruisjes op het grijsbord

| # | Regel |
| --- | --- |
| BO9 | **Het kruisje.** Twee lijnen van 5 mm, haaks, met het midden op het midden van het gat, evenwijdig aan de randen van het deel. |
| BO10 | **Cricut.** De kruisjes staan in de groep `schrijven`, bij de code (CR7a). Zij zijn paden van één lijn, zoals de lijnletters. De code blijft ten minste 2 mm van een kruisje. Elk exemplaar van een deel krijgt zijn kruisjes, ook beide lagen van een arm. De Cricut snijdt een boorgat niet. Een eigen keuze "boorgaten met de pen" onder de regel Cricut, standaard aan; uit: geen kruisjes in het snijbestand. De legkaart toont de kruisjes en zegt: "Boor op elk kruisje een gat van {d} mm." |
| BO11 | **Aftekentekening en print 1:1.** Dezelfde kruisjes, op dezelfde plaats. De aftekentekening geeft bij elk kruisje de twee maten tot de randen van het deel (zoals de stap "aftekenen" nu doet), zodat wie met de hand snijdt het kruisje kan overnemen. |
| BO12 | Een ontwerp zonder het veld `gaten` heeft geen kruisjes: het snijbestand, de legkaart, de aftekentekening en de print zijn gelijk aan nu (CR13). |
| BO13 | `teken/aftekentekening.ts` staat op de lijst van ST5 en groeit niet (SR6). Het tekenen van de kruisjes komt in een nieuw bestand; de aanroep kost geen regel erbij of volgt na een eigen commit die verplaatst. Hetzelfde geldt voor elk ander bestand van de lijst. In `kern/cricut/` mag alleen wat BO10 vraagt. |

### 15.4 De handleiding bij boren

De volgorde bij de werkwijze boren. Zij vervangt HB4 en de stap "gaten aftekenen en prikken" voor een ontwerp met het veld.

| # | Regel |
| --- | --- |
| BO14 | **Armen lijmen.** Direct na het snijden: lijm de lagen van elke arm en elke strip op elkaar, de randen gelijk, het deel met de kruisjes boven. Laat onder gewicht drogen. |
| BO15 | **Boren.** Eén stap, tussen het snijden en het bouwen: "Boor op elk kruisje een gat van 3 mm." De stap noemt de delen en het aantal gaten per deel, en het totaal. De armen worden geboord door alle lagen. De wanden worden los geboord, vóór het bouwen van de bak. Het beeld toont de delen plat met hun kruisjes. Wie met de hand snijdt: de stap verwijst naar de aftekentekening (BO11). |
| BO16 | **Bouwen en bekleden**, zoals nu. Een arm wordt naadloos bekleed: het papier dekt de gaten. De wand wordt buiten bekleed over de gaten. |
| BO17 | **Prikken bij het bevestigen.** In de stap waarin de armen aan een romp gaan (`armenOpDoos`, `bakkenOpArmen`, en voor elke laag en voor de trap dezelfde stap): "Prik elk gat open door het papier, met een priem of een schroefpons." Eerst de gaten van de wand, van binnen naar buiten door het buitenpapier; dan de gaten van de arm. Daarna de splitpen erdoor en de benen spreiden. Het binnenpapier van de wand komt daarna, over de benen, zoals nu (V601). |
| BO18 | De beelden: de stap Boren krijgt een eigen recept (een boor boven een kruisje, met zijn naam). Het prikken gebruikt de bestaande priem (V636). Geen beeld toont nog "aftekenen" bij een ontwerp met boren. |
| BO19 | De zinnen komen in beide talen. De zin `huitleg.armLagen` noemt het aantal lagen uit het ontwerp ({n}), niet "drie". De bestaande zinnen voor de werkwijze prikken veranderen niet. |

### 15.5 Tests

Alles in `tests/vormen/zwenk/`, behalve de test van de Cricut-export, die bij de bestaande tests van de export hoort.

- BO1, BO12: een zwenkdoos zonder het veld geeft dezelfde handleiding, stuklijst, aftekentekening en snijbestanden als nu; `meetlat:klein` gelijk.
- BO2: met het veld: arm 2 lagen (4,0 karton), splitpen 3, gat 3,0, been 12; de buitenmaat en de inspringing (ZO8) rekenen met de dunnere arm.
- BO4: wisselen zet de standaarden om; een vastgezette waarde blijft.
- BO5: been 12 bij 2 lagen geeft geen melding; been 12 bij 4 lagen geeft `splitpenKort`.
- BO6: de hulpmiddelen van doos 6.
- BO7, BO8: elk draaipunt van elk armstel heeft precies één boorgat in elk deel dat het raakt, op dezelfde plaats (± 0,01) als het draaipunt in 3D; doos 6: 8 armen × 2 lagen × 2 gaten, 8 gaten in de doos, 4 per zwenkbak.
- BO9, BO10: in het snijbestand staat per boorgat één kruisje van 5 × 5 in `schrijven`, met het midden op het gat; geen cirkel in `snijden` op die plaats; de code ligt ten minste 2 mm van elk kruisje; de keuze uit geeft geen kruisjes.
- BO11: de aftekentekening en de print van doos 6 hebben hetzelfde aantal kruisjes op dezelfde plaatsen als het snijbestand.
- BO14 tot en met BO17: de volgorde van de stappen van doos 6: snijden, armen lijmen, boren, bouwen, bekleden, armen op de doos (met prikken), bakken op de armen (met prikken). Geen stap "aftekenen en prikken".
- BO19: een arm van 2 lagen geeft "twee" of "2" in de zin, niet "drie".

### 15.6 Wat er bij komt in hoofdstuk 9 en 11

- Bestanden: `vormen/zwenk/boorgaten.ts` (nieuw), een nieuw bestand in `teken/` voor het kruisje, een nieuw recept voor de stap Boren in de map van de vorm, `kern/cricut/` (alleen BO10), de aftekentekening en de print (alleen de aanroep), `ui/export/` (alleen de keuze van BO10), `src/i18n/`.
- Fase D bouwt de aanvulling voor de armen van de ketting. Fase E en F gebruiken haar voor meer lagen, de strip van de trap en het handvat.
- Bij STOP 2 probeert de gebruiker ook: een snijbestand van het grijsbord van doos 6 op de Cricut: staan de kruisjes op de goede plaats; past een arm van 2 lagen met een gat van 3 mm; is het been van 12 mm lang genoeg?
- Het proefstuk van de trap heeft de werkwijze boren en strips van 2 lagen.

### 15.7 Prompt voor de lopende sessie (fase D)

```
Aanvulling 1 op het plan 0.9.12: de gaten boren, armen van 2 lagen.

Ik heb een proef gedaan met grijsbord en splitpennen. Het plan heeft een nieuw hoofdstuk 15.
Haal het op en neem de commit over op 0.9.12-opbouw:
git fetch origin plan-0.9.12

Lees hoofdstuk 15 van
"docs/Bound – plan 0.9.12 opbouw (één template, rompen met koppelingen).md" helemaal.
Lees uit kern/cricut/ alleen letters.ts en verzamelen.ts, en het begin van
vormen/zwenk/handleiding.ts (de stap "gaten aftekenen en prikken").

Maak eerst af waar je in fase D mee bezig bent tot de volgende commit. Doe daarna dit:
1. Zet de regels BO1 tot en met BO19 in het regelboek (27.35) en in regels-index.md.
2. Bouw hoofdstuk 15 in fase D, voor de armen van de ketting: het veld, de standaarden,
   de aansluiting voor de boorgaten, de kruisjes (Cricut, aftekentekening, print 1:1),
   de handleiding (armen lijmen, boren, prikken bij het bevestigen), de stuklijst, de tests.
3. Gebruik het in fase E en F voor meer lagen, de strip van de trap en het handvat.

Vaste punten:
- Een zwenkdoos zonder het veld "gaten" verandert niet: meetlat:klein blijft gelijk en
  geen bestaande test verandert. De invoer van de meetlat krijgt het veld niet.
- Hoofdstuk 4 blijft gelden. aftekentekening.ts en de andere bestanden van de lijst van ST5
  groeien niet. In kern/cricut/ alleen wat BO10 vraagt.
- De Cricut snijdt een boorgat niet; zij tekent een kruisje.
- BO5 (spreiden ten minste 5 bij boren) is voorlopig: controleer het met ZN3 en meld bij
  STOP 2 wat je vindt.
- Past iets van hoofdstuk 15 niet op de code: kies het kleinste dat het doel haalt, noem het
  "voorlopig" in het statusbestand en meld het bij STOP 2. Stop niet.

Werk het statusbestand bij: een regel "Aanvulling 1 (boren)" onder fase D.
Ga daarna verder met fase D en E tot STOP 2.
```
