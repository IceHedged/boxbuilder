# Bound – plan 0.9.12: de opbouw (één template, rompen met koppelingen)

31 december 2026. Status: de keuzes van de gebruiker zijn gemaakt; fase A stelt nog ten hoogste vijf vragen. Staat op de branch `plan-0.9.12`.

Is 0.9.12 bezet, neem dan het volgende nummer, ook in de naam van de branch.

**Bekeken:** GitHub `IceHedged/boxbuilder`, `main` op `7a8fe226` (tag `v0.9.11`). Gelezen: `CLAUDE.md`, `docs/werkwijze.md`, `docs/kaart.md`, `kern/contract/` (4 bestanden), `vormen/zwenk/index.ts` en de kop van `regels.ts`, `kern/modulair/basis.ts`, `rompen.ts`, de kop van `romp-bediening.ts`, `register.ts`, `contract.ts`, `zet-om.ts`, de kop van elk bestand in `kern/templates/`, en 27.31 en 27.33 van het regelboek. Niet gelezen: de rest. Hoofdstuk 12 zegt wat de sessie eerst zelf controleert.

**Maat:** groot (`docs/werkwijze.md`): een nieuwe vorm en een andere opbouw van de code.

**Dit plan staat op zichzelf.** De tekeningen bij dit plan staan in het voorstel van de gebruiker (een Claude-document, niet in de repo). De sessie heeft ze niet nodig.

## 1. Kort

- Bound krijgt één template voor dozen: de **opbouw**. Een ontwerp is een boom van rompen. Elke romp hangt met een koppeling aan haar ouder.
- Het einddoel: elke doos die Bound nu kent of plant, is een voorbeeld in deze ene template. Dat einddoel vraagt meer rondes (hoofdstuk 3).
- **Ronde 0.9.12** bouwt het fundament en de eerste twee zwenkdozen van de foto's: doos 6 en doos 2 (`img/zwenk/zwenk6.jpg`, `zwenk2.jpg`). Dat is: een doos, een vaste middenbak met een handvatschot, twee zwenkbakken op armen van grijsbord (één laag), een klep op een zwenkbak, een lade in de doos, en een uitneembare bak.
- De opbouw komt als een nieuwe vorm in `src/boxbuilder/vormen/opbouw/`, naast toren, ladetoren en zwenk. De bestaande vormen en templates veranderen niet van uitvoer: `meetlat:klein` blijft gelijk.
- Zeven fasen, twee stops.

## 2. Besluiten van de gebruiker (31 december 2026)

| # | Besluit |
| --- | --- |
| B1 | De hoogste mate van vrijheid: elke romp, elke koppeling en elke module is een eigen, bewerkbaar deel. |
| B2 | De boom is ten hoogste 4 lagen diep. De eerste romp is laag 0; de diepste romp staat op laag 4. Een module in een cel telt niet als laag. |
| B3 | Ontwerpen van 0.9.x openen niet als boom. Er komt geen omzetting. Zij openen met hun oude basis en werken zoals nu. |
| B4 | Eén template is het einddoel. |
| B5 | Elke module die bestaat of gepland staat, moet met elke andere te combineren zijn. Alleen een regel met een reden mag een combinatie weigeren. |
| B6 | Het materiaal van nu: armen van grijsbord met splitpennen, scharnieren van linnen, handvatten van bekleed grijsbord. Metalen beslag komt later. |
| B7 | De eindstop van de trap is een stopnok; de open hoek is 100° (ronde 0.9.14). |
| B8 | De handleiding bouwt van onder naar boven. |
| B9 | De template heet in het scherm "Zwenkdoos". In de code heet zij `opbouw`. |

## 3. Het hele pad en de omvang van deze ronde

| Ronde | Inhoud | Bewijs |
| --- | --- | --- |
| **0.9.12 (dit plan)** | Fundament. De vorm `opbouw`: boom, plaatsen op de rand, koppelingen Vast, Los en Zwenk (ketting, 1 laag). Middenbak, handvatschot, klep op een zwenkbak. Baan, volgorde, kantelen. Handleiding van onder naar boven. | Doos 6 en doos 2 |
| 0.9.13 | Ketting op laag 2 tot en met 4. "Zet eronder". Lades over de volle lengte in een eigen ladevak. Korter per laag. | Doos 4 en 5 |
| 0.9.14 | Eerst een proef in karton. Dan de trap, de romp van de soort schaal, de koppeling Scharnier van linnen op elke ribbe, het handvat van bekleed grijsbord. | Doos 1 en 3 |
| Daarna, deel B | De bestaande basissen en templates worden voorbeelden in de opbouw, elk met een gelijkheidstest (zoals TO3 en OZ3). De plaatsen naast, om, over; de soort plaat; de module Kraag; de schuine deellijn; de halve wand. | Eén template in "Nieuw" |
| Daarna, deel C | Huls en Schuif (C5), Draai (C4), deksel over bak (G7), metalen beslag (C7). | Elk `vrij` na de matrix |

**Niet in 0.9.12:** alles van 0.9.13 en later. Bouw het niet "alvast". Het gegevensmodel van hoofdstuk 5 heeft wel al de plaats voor die waarden, zodat een later bestand geen ander schema nodig heeft.

## 4. Begrippen

| Begrip | Betekenis |
| --- | --- |
| Romp | Een deel met een eigen plaats in de boom en een eigen ruimte (RP1). In 0.9.12 is elke romp een bak. Later ook: plaat, schaal, huls. |
| Knoop | De gegevens van één romp in de boom: haar ouder, haar plaats, haar koppeling en haar maten. |
| Laag | Het aantal koppelingen tussen een romp en de eerste romp. |
| Plaats | Waar de romp op de ouder zit. In 0.9.12: een zone op de rand (links, midden, rechts, heleRand) of een cel. |
| Koppeling | De verbinding met de ouder. In 0.9.12: vast, los, zwenk. |
| Armstel | De 4 armen van één zwenkkoppeling: 2 op de voorwand en 2 op de achterwand. |
| Middenbak | Een romp op de zone midden met de koppeling Vast. |
| Handvatschot | Een schot in een bak dat boven de rand uitsteekt en een greepgat heeft. |
| Eisen en aanbod | Wat een bouwsteen nodig heeft (een vrije zone, een dichte wand) en wat hij bezet. |

## 5. Gegevens

Het bestaande model blijft (RP1): de eerste romp is `modulair.ruimte`; elke andere romp staat onder haar naam in `modulair.rompen`; een pad in een romp is `naam~pad`. De opbouw voegt één optioneel veld toe: `modulair.opbouw`. Een bestand zonder dit veld verandert niet (G21).

```ts
// kern/modulair/boom.ts (alleen typen en standaarden; geen naam van een vorm buiten haar map: ST3 geldt)
interface Opbouw {
  /** De knopen, onder de naam van hun romp (r1, r2, …). De eerste romp heeft geen knoop. */
  knopen: Record<string, Knoop>;
  /** De armstellen, onder hun naam (a1, a2, …). */
  armstellen?: Record<string, Armstel>;
  /** De maten van de eerste romp staan in de invoer van het ontwerp (Li, Wi, Hi), zoals nu. */
}
interface Knoop {
  /** De naam van de ouder; ontbreekt: de eerste romp. */
  ouder?: string;
  plaats: { op: "links" | "midden" | "rechts" | "heleRand" } | { cel: string };
  koppeling: { soort: "vast" } | { soort: "los"; speling?: Parameter } | { soort: "zwenk"; armstel: string };
  /** De naam voor de gebruiker; ontbreekt: de naam uit de plaats en de koppeling ("Zwenkbak links", "Middenbak"). */
  titel?: string;
  /** Lengte, breedte en hoogte van het karton (binnen); ontbreekt een maat: afgeleid (OB5). */
  maten?: { Li?: Parameter; Wi?: Parameter; Hi?: Parameter };
  /** BD5: de naam van de romp waaraan deze gelijk blijft. */
  gelijkAan?: string;
}
interface Armstel {
  soort: "ketting";            // "trap" komt in 0.9.14
  lagen?: number;              // grijsbord; standaard 3 (ZN2)
  breedte?: Parameter;         // standaard 15
  splitpen?: Parameter;        // doorsnee; standaard 4 (ZN3)
}
```

Regels voor het schema:

- De namen `r1`, `r2`, … en `a1`, … maakt de app. Zij veranderen niet meer. De gebruiker ziet `titel` of de afgeleide naam.
- De waarden `plaat`, `schaal`, `huls`, `naast`, `om`, `over`, `ribbe`, `hoek`, `scharnier`, `schuif`, `draai` en `trap` staan niet in het schema van 0.9.12. Het schema weigert ze.
- De tabel `BASIS` krijgt een rij voor de nieuwe basis en de waarde `"boom"` voor `rompen`. TypeScript meldt elke plaats die de nieuwe basis nog niet kent (RP2).

## 6. Regels

De regels komen in het regelboek, in de eerstvolgende vrije paragraaf van hoofdstuk 27 (verwacht 27.35), met de besluiten in de paragraaf erna. De voorvoegsels ET, OB, KL, ZO, AK, MO, PA, BN, VG, KA, BD, HB en OU zijn vrij in `docs/regels-index.md`. (In het voorstel van de gebruiker heten OB, KL, BN, VG en OU nog OP, KP, BA, VO en OD; die waren bezet.)

De voorbeelden rekenen met t = 2, p = 0,2, ts = 2,4 en c = 1.

### 6.1 Eén template (ET)

| # | Regel |
| --- | --- |
| ET1 | **Eén template.** De opbouw is aan het eind de enige template voor een nieuw ontwerp. In 0.9.12 staat zij naast de bestaande. |
| ET2 | **Vier soorten bouwstenen:** romp, koppeling, module, toebehoren. |
| ET3 | **Geen regel op naam.** Geen regel van de opbouw noemt een voorbeeld of een vaste combinatie. De structuurtest bewaakt de naam van de vorm (ST3). |
| ET4 | **Eisen en aanbod.** De opbouw leidt per romp af wat de tabel `BASIS` nu per basis met de hand vastlegt (6.7). Een module leest die afleiding, niet de naam van de basis. |
| ET5 | **Contract.** Elke koppeling levert wat een module nu levert (AR3): karton, blokken, onderdelen, samenvoegingen, bekleding, beweging, grepen, maatlijnen, teksten, meldingen en tests. |
| ET6 | **Weigeren met reden.** Een weigering heeft een code, een reden en een remedie (AR10). |
| ET7 | **Parameters.** Elke maat is een parameter: afgeleid of vastgezet. De app wijzigt een vastgezette maat nooit zelf. |

### 6.2 De boom (OB)

| # | Regel |
| --- | --- |
| OB1 | Een ontwerp heeft precies één eerste romp (laag 0). Zij staat op de tafel. Haar maten zijn de invoer Li, Wi, Hi (H11.1). |
| OB2 | Elke andere romp heeft precies één ouder, één plaats en één koppeling. |
| OB3 | De diepste romp staat op laag 4 (B2). Een romp op laag 5: weigering `opbouwLaag`, reden "De opbouw is ten hoogste 4 lagen diep", remedie "Hang de romp aan een lagere romp". In 0.9.12 komt een romp op de rand alleen op laag 1 (6.4, ZO6); een romp in een cel volgt de bestaande regels van de losse bak. |
| OB4 | Een romp deelt met het ontwerp: t, p, de pasregels, de instellingen en de bekleding. Zij heeft eigen: haar ruimte, haar maten, haar koppeling en haar plaats. |
| OB5 | Een maat die ontbreekt, is afgeleid uit de ouder en de plaats (6.4). Een vastgezette maat die niet past: weigering `opbouwMaat` met de grootste waarde die past. |
| OB6 | Verwijdert de gebruiker een romp, dan vervallen haar kinderen en haar armstel. De app vraagt eerst, en noemt wat vervalt. |
| OB7 | Rompen met dezelfde maten, dezelfde inhoud en dezelfde koppeling zijn één soort: zij worden één keer gebouwd, met "× n" (RP5). |

### 6.3 Koppelingen (KL)

| # | Regel |
| --- | --- |
| KL1 | **Vast.** De romp is op de rand van de ouder gelijmd, met haar bodem op de rand. De handleiding geeft een stap "lijmen" met de maat tot de kopwand. |
| KL2 | **Los.** De romp ligt los. Op de rand: zij rust op de rand van de ouder en op de buren; geen armen. In een cel: de bestaande module losse bak (MR4, MS1), ongewijzigd. Eén rekenregel, twee ingangen. |
| KL3 | **Zwenk, ketting.** De romp hangt met een armstel aan de ouder (6.5). Zij blijft recht. In 0.9.12: alleen op de zones links en rechts van laag 0. |
| KL4 | De gebruiker kan de koppeling van een romp wijzigen. De app rekent opnieuw en meldt wat niet meer past (PA2). |
| KL5 | Elke koppeling staat in een eigen bestand in `vormen/opbouw/koppeling/` en levert het contract van ET5. Een nieuwe koppeling in een latere ronde is een nieuw bestand en een regel in het register van de vorm. |

### 6.4 Zones op de rand (ZO)

Lb = de beklede lengte van de ouder. m = de beklede lengte van de middenbak. De richting "links–rechts" loopt langs Li.

| # | Regel |
| --- | --- |
| ZO1 | Een zone bevat ten hoogste één romp. De zone heleRand sluit de drie andere uit. Bezet: weigering `opbouwZone`. |
| ZO2 | **Links en rechts zonder midden** (ZN1, ongewijzigd): Li van de romp = (Lb − c) ÷ 2 − 2p − 2t, naar beneden op 0,5. |
| ZO3 | **Links en rechts met midden:** Li van de romp = (Lb − m − 2c) ÷ 2 − 2p − 2t, naar beneden op 0,5. |
| ZO4 | **Midden:** Li van de middenbak is invoer; standaard 56 (karton buiten 60). Kleinst: 30. Zij staat in het midden van de lengte. |
| ZO5 | Wi van elke romp op de rand = Wi van de ouder. Hi van een zwenkbak: standaard hb − t met hb = 40 (ZN1). Hi van de middenbak: standaard gelijk aan de zwenkbakken; de gebruiker mag haar hoger maken. |
| ZO6 | In 0.9.12 staat een romp op de rand alleen op de eerste romp. Op een andere ouder: weigering `opbouwLater`, reden "Meer lagen komen in een volgende versie". |
| ZO7 | De gebruiker kan de lengte van links en rechts apart vastzetten. De som met het midden en de naden mag niet groter zijn dan Lb. |

Voorbeeld ZO2 (de Zwenkdoos van ZN1, 240 × 150 × 60): Lb = 244,4; Li = (244,4 − 1) ÷ 2 − 0,4 − 4 = 117,3 → 117; de beklede bak is 121,4; de naad is 244,4 − 2 × 121,4 = 1,6.

Voorbeeld ZO3 (voorstel, 300 × 150 × 60 met een middenbak van 56): Lb = 304,4; m = 60,4; Li = (304,4 − 60,4 − 2) ÷ 2 − 4,4 = 116,6 → 116,5; de beklede bak is 120,9; over: 304,4 − 60,4 − 2 × 120,9 = 2,2, dus 1,1 aan elke kant van de middenbak. Reken dit na in fase A; klopt het niet met de code, stop en meld.

### 6.5 Armstel, ketting (AK)

| # | Regel |
| --- | --- |
| AK1 | De regels ZN2, ZN3 en ZN4 gelden ongewijzigd voor elke zwenkkoppeling: de armlengte, de draaipunten, de eindstop (de bak rust ten minste ts + 2 op de rand), de splitpen, het gat, de baan. |
| AK2 | De rekenregels van ZN1 tot en met ZN4 staan nu in `vormen/zwenk/regels.ts`. Een vorm importeert niets uit een andere vorm (ST2). De zuivere functies (`zwenkMaten`, `zwenkPlaats`, `armAfstand`, de bouw van één arm, `splitpenBlokken`) verhuizen daarom naar de kern (voorstel: `kern/bouwstenen/armstel.ts`), in een eigen commit die alleen verplaatst (vaste regel 3). De vorm zwenk roept ze daarna aan. `meetlat:klein` is gelijk. |
| AK3 | De functie krijgt de lengte van de bak en de plaats van de kopwand als invoer, niet het ontwerp. Zo werkt zij met en zonder middenbak. |
| AK4 | Met een middenbak zwenkt een bak naar buiten, van de middenbak af. De baan mag de middenbak niet raken (BN1). |
| AK5 | Een wand met draaipunten is een dichte wand (6.7). |
| AK6 | Een armstel heeft eigen velden: het aantal lagen (2 tot en met 4; standaard 3), de breedte (10 tot en met 25; standaard 15) en de doorsnee van de splitpen (het kader van ZN3). Buiten het kader: weigering met de grens. |

### 6.6 Modules in een romp (MO)

| # | Regel |
| --- | --- |
| MO1 | Elke bak in de boom neemt de 9 modules van het register aan, met hun bestaande regels. Een module weet niet op welke laag haar romp staat. |
| MO2 | **Klep op een zwenkbak.** Het dek van de soort klep (27.16) mag op een zwenkbak en op de middenbak. Op een romp die beweegt, heeft de klep altijd een klepstop (KT1). De klep scharniert aan de wand aan de buitenkant van de doos, zodat zij open van de doos af wijst (doos 2). |
| MO3 | **Handvatschot.** Een schot van de vakindeling (dwars op Li, in het midden van de middenbak) krijgt de keuze "handvat". Het schot steekt dan `uitsteek` boven de rand uit (standaard 40; 25 tot en met 80) en heeft een greepgat van 80 × 25 met ronde einden (straal 12,5), 12 onder de bovenrand. De bovenhoeken zijn rond (straal 12). Het schot is van twee lagen grijsbord (DI1). Het greepgat is een vrij gat (VV1) dat de app zelf plaatst. Is de bak smaller dan 80 + 2 × 15: het gat is Wi − 30 breed; onder 50: weigering `handvatSmal`. |
| MO4 | Een lade in de doos onder de middenbak (doos 2) is de bestaande lade in een cel met een dichte bovenkant (LC2). De voorwand en de achterwand van de doos zijn dicht waar de draaipunten zitten (6.7), niet over hun hele lengte: een lade in het deel van de voorwand onder de middenbak mag. |
| MO5 | "Bewaar als module" (EG1) bewaart in 0.9.12 een romp met haar inhoud, haar koppeling en haar armstel. Plaatsen: EG2. |

### 6.7 Eisen en aanbod: wat de opbouw afleidt (ET4)

De tabel `BASIS` blijft voor de bestaande basissen zoals zij is. Voor de nieuwe basis geeft een functie per romp dezelfde gegevens, afgeleid uit de boom. De gedeelde code vraagt ze via het contract van de vorm (`kern/contract/vorm.ts`). Is er nog geen aansluiting voor: voeg haar toe, optioneel, in een eigen commit; `meetlat:klein` is gelijk.

| Gegeven in `BASIS` | In de opbouw afgeleid uit |
| --- | --- |
| `dichteWanden` | Per romp en per wand het **deel** van de wand dat dicht is: van elk draaipunt 12 naar links en naar rechts (ZN2), en elk deel waar een andere romp dicht voor staat. Een lade, een deurtje of een vrij gat mag in het vrije deel. |
| `naadWanden` | Een wand waar een andere romp minder dan 2 × 1,4 voor staat (V567). |
| `etiketBedekt` | De wanden met armen, en de wanden waar een romp voor staat. |
| `voetjes` | Ja: de eerste romp beweegt niet over de tafel. |
| `deksel` | Wat op de rand van de romp ligt: per zone een romp, of niets. Een zone zonder romp is open. |
| `klepstop`, `dekselPlaat`, `rug`, `voorklep`, `kast` | In 0.9.12: geen (er zijn nog geen platen). |
| `bovenBuiten` | Ja voor een romp waar niets boven ligt. |

### 6.8 Controles: pas, baan, volgorde, kantelen (PA, BN, VG, KA)

De volgorde bij elke wijziging: pas → baan → volgorde → kantelen.

| # | Regel |
| --- | --- |
| PA1 | De app leidt elke maat af (OB5). Past een vastgezette maat niet: weigering met de reden en de grootste waarde die past. |
| PA2 | Wijzigt een ouder van maat, dan volgen de afgeleide kinderen. Een vastgezet kind dat niet meer past: een melding, geen stille wijziging. |
| BN1 | De bestaande controle KB5 (RP4) toetst de hele baan van elke romp die beweegt, met alles wat erin en erop zit: tegen de middenbak, tegen de andere zwenkbak, tegen een open klep. |
| BN2 | Een open klep op een zwenkbak zwenkt mee. De controle toetst de klep open en dicht. |
| VG1 | De app bepaalt de volgorde van openen met de bestaande fasen (RP3): eerst de zwenkbakken, dan wat in de doos zit, dan de kleppen op de bakken. De schuif Alles in 3D en de handleiding gebruiken haar. |
| VG2 | Bestaat er geen volgorde zonder botsing: een melding met de twee delen die elkaar blokkeren. |
| KA1 | De app berekent het zwaartepunt langs Li in de dichte stand en met alle zwenkbakken open. Het zwaartepunt moet ten minste `marge` binnen de kopse randen van het grondvlak van de eerste romp liggen. Anders: melding `opbouwKantelt`, remedie "Maak de doos langer of de bakken korter". |
| KA2 | De massa: karton uit de stuklijst (oppervlak × gewicht; voorstel 1250 g per m² bij 2 mm, evenredig met de dikte); lading 0,5 kg per liter inhoud van een bak. Papier telt niet mee. |
| KA3 | Drie gevallen: alles leeg; alles vol; alleen de bakken aan één kant vol en open. De melding noemt het geval. |
| KA4 | `marge` (standaard 10), het gewicht van het karton en de lading zijn instellingen in het materiaalprofiel. Kantelen is een melding, geen weigering. |

### 6.9 Bediening (BD)

Het venster Opbouw bestaat (`ui/studio/Opbouw.svelte`, `opbouwBomen`, `RompKnoop`). De opbouw gebruikt het; er komt geen tweede venster.

| # | Regel |
| --- | --- |
| BD1 | **Romp toevoegen.** De knop "+ Romp" in het venster Opbouw. De vrije zones van de gekozen ouder lichten op in 3D. De gebruiker kiest een zone, daarna een koppeling. De app stelt de maten voor. Een zone die niet kan, toont haar reden. |
| BD2 | Een klik op een romp in 3D kiest haar in het venster, en andersom (bestaat voor rompen; controleer). |
| BD3 | **Verplaatsen.** Slepen in het venster naar een andere zone. Alles wat aan de romp hangt, gaat mee. Weigeringen: OB3, ZO1, PA1. |
| BD4 | **Eigenschappen van een romp:** titel, koppeling, zone, armstel (lagen, breedte, splitpen), Li, Wi, Hi (elk afgeleid of vastgezet), en de knop "Werk in deze romp" (de bestaande keuze "Werken in"). |
| BD5 | **Gelijk houden.** Links en rechts zijn standaard gekoppeld (`gelijkAan`): een wijziging in de ene geldt voor de andere, gespiegeld. De gebruiker kan dit per paar uitzetten. |
| BD6 | Elke romp die beweegt, heeft een schuif (bestaat: `schuiven.ts`). "Alles open" volgt VG1. |
| BD7 | **De kaart.** Het hoofdmenu krijgt een kaart voor de opbouw met de naam "Zwenkdoos" (B9). De bestaande kaart met die naam (de basis zwenk, sleutel `zwenkdoos`) heet voortaan "Zwenkdoos, 1 laag" in beide talen (Engels: "Cantilever box, 1 tier"). Haar sleutel, haar plaats en haar uitvoer veranderen niet. |
| BD8 | Het scherm weigert nooit zonder tekst: elke weigering toont reden en remedie in de statusbalk, zoals nu. |

### 6.10 Handleiding van onder naar boven (HB)

| # | Regel |
| --- | --- |
| HB1 | De handleiding loopt per laag: eerst laag 0, dan laag 1. |
| HB2 | Elke romp wordt eerst los gebouwd en bekleed, met haar modules (BV1, GV1, GV2). Gelijke rompen samen (OB7, GV5). |
| HB3 | Daarna het samenvoegen, van onder naar boven. Per ouder: eerst de vaste rompen, dan de rompen aan een armstel, dan de losse rompen. |
| HB4 | Een armstel is een eigen onderdeel. De bestaande stappen van de vorm zwenk gelden: gaten aftekenen en prikken, armen lijmen en bekleden, armen met splitpennen op de doos, de bak op de armen (`armenOpDoos`, `bakkenOpArmen`). De beelden komen uit dezelfde functies (verhuisd zoals AK2, als de handleiding ze nodig heeft). |
| HB5 | De middenbak wordt gelijmd vóór de armen op de doos komen: daarna kan de bouwer er niet meer bij. |
| HB6 | De laatste stap controleert de beweging in de volgorde van VG1. |
| HB7 | De stuklijst en elke stap noemen de romp met haar titel (RP5). |

### 6.11 Oude ontwerpen (OU)

| # | Regel |
| --- | --- |
| OU1 | Een ontwerp van 0.9.x opent met zijn oude basis en werkt zoals nu (B3). |
| OU2 | De bestaande basissen en templates krijgen in 0.9.12 geen nieuwe functie en geen andere uitvoer. |
| OU3 | **Gelijkheid.** Een opbouw met twee zwenkbakken zonder middenbak, met de standaard van ZN1, geeft dezelfde kartonstuklijst, bekledingsvlakken, buitenmaat, afgeleide maten, armen en splitpennen als de basis zwenk met dezelfde invoer (zoals TO3). Anders mogen zijn: de namen van de rompen in het bestand en de titels. Een test bewijst het op de Zwenkdoos in de drie maten van de meetlat. |
| OU4 | Een nieuwe functie komt alleen in de opbouw. |

## 7. De voorbeelden

De maten zijn een voorstel uit de foto's; de foto's hebben geen maat. De gebruiker beslist bij STOP 1.

| Voorbeeld | Opbouw | Maten (binnen, karton) |
| --- | --- | --- |
| **Doos 6** ("Naaidoos met middenbak") | Doos met 3 vakken langs Li. Middenbak (vast) met een handvatschot en één dwarsschot. 2 zwenkbakken (ketting), elk met één schot. | Doos 300 × 150 × 60. Middenbak 56 lang, Hi 68, uitsteek 40. Zwenkbakken hb 60. |
| **Doos 2** ("Naaidoos met kleppen en lade") | Doos met 3 vakken langs Li; in het middelste vak een lade naar voren onder een dichte bovenkant. Middenbak (vast) met een handvatschot. 2 zwenkbakken (ketting), elk met een klep en een klepstop. | Doos 320 × 140 × 70. Middenbak 76 lang. Zwenkbakken hb 45. Lade: het middelste vak. |
| **Opbouw, kaal** | Doos met 2 zwenkbakken, zonder middenbak. Voor OU3. | 240 × 150 × 60, hb 40. |
| **Doos met uitneembare bak** | Doos; middenbak (vast); links een losse romp op de rand; rechts niets. Voor KL1 en KL2. | 240 × 150 × 60. |

## 8. Wat er wel en niet verandert

| Bestand | Wat |
| --- | --- |
| `src/boxbuilder/vormen/opbouw/` (nieuw) | `index.ts` (de lichte laag), `regels.ts` (maten, bouw, bouwplan), `aansluiting.ts`, `afleiding.ts` (6.7), `controles.ts` (6.8), `koppeling/vast.ts`, `los.ts`, `zwenk.ts`, `handleiding.ts`, `voorbeelden.ts`, `paneel.svelte`, `CLAUDE.md`. Elk bestand ten hoogste 600 regels (ST5). |
| `src/boxbuilder/kern/bouwstenen/armstel.ts` (nieuw, verplaatst) | AK2. |
| `src/boxbuilder/vormen/zwenk/regels.ts` | Alleen de verplaatsing van AK2. Geen andere wijziging. |
| `src/boxbuilder/kern/contract/` | De nieuwe vorm in de drie registers. Nieuwe, optionele aansluitingen als 6.7 of 6.9 ze vraagt, elk in een eigen commit. |
| `src/boxbuilder/kern/modulair/boom.ts`, `basis.ts`, het schema van het bestand | Het veld `opbouw`, de basis, de rij in `BASIS` (hoofdstuk 5). |
| `src/boxbuilder/kern/modulair/module/` | Alleen MO3 (handvatschot) en wat MO2 en MO4 vragen om het vrije deel van een wand te lezen. |
| `src/boxbuilder/ui/studio/Opbouw.svelte`, Eigenschappen | BD1 tot en met BD6. |
| Het hoofdmenu, `src/i18n/nl.json`, `en.json` | BD7 en de nieuwe sleutels. |
| `tests/vormen/opbouw/`, `tests/ui/vormen/opbouw/` (nieuw) | Hoofdstuk 9. |
| Regelboek, `docs/regels-index.md`, `docs/kaart.md` (via het script), `CHANGELOG.md`, `docs/open.md`, statusbestand | De regels en het verslag. |

**Niet aanraken:** `kern/templates/`, `vormen/toren/`, `vormen/ladetoren/`, `kern/cricut/`, `pdf/`, `src/stab/`, elke referentie, `tests/gouden/` (behalve `BASIS` volgens hoofdstuk 10). De Cricut-export werkt op de bestaande uitslagen en hoeft niet te veranderen; controleer dat met één test.

Geen nieuwe bibliotheek. Is een wijziging buiten deze lijst toch nodig: doe alleen het kleinste dat nodig is, in een eigen commit, en noem het in het rapport.

## 9. Tests

Alles in `tests/vormen/opbouw/`. De tests bouwen hun ontwerpen in de code, uit de voorbeelden van hoofdstuk 7. Een test van meer dan 1 s heet `….zwaar.test.ts`.

**Snel (bij `npm test`):**

- Schema: een bestand met `opbouw` leest en schrijft gelijk; een bestand van 0.9.11 leest gelijk aan nu; een waarde van een latere ronde wordt geweigerd.
- OB3: een romp op laag 5 geeft `opbouwLaag`. ZO6: een romp op de rand van een zwenkbak geeft `opbouwLater`.
- ZO1: twee rompen op één zone; heleRand naast links.
- ZO2: de Zwenkdoos geeft Li 117 en naad 1,6. ZO3: het voorbeeld van 6.4.
- ZO4, ZO5, ZO7: de grenzen en een vastgezette lengte die niet past (OB5, PA1).
- KL1: de middenbak staat in het midden; haar bodem ligt op de rand. KL2: een losse romp op de rand heeft geen armen en geen splitpennen; haar stuklijst is die van een bak.
- AK1: de armlengte, de draaipunten, de eindstop en de splitpennen van een zwenkbak met middenbak volgen ZN2 en ZN3 met de lengte van die bak.
- AK6: de grenzen van lagen, breedte en splitpen.
- 6.7: de dichte delen van de voorwand van doos 2: dicht bij de draaipunten, vrij onder de middenbak; een lade daar mag, een lade bij een draaipunt geeft de bestaande weigering.
- MO2: een klep op een zwenkbak heeft een klepstop; zonder klepstop wordt zij geweigerd. De klep scharniert aan de buitenwand.
- MO3: het handvatschot van doos 6: hoogte = Hi + 40, gat 80 × 25 op 12 onder de rand, twee lagen; de smalle bak; `handvatSmal`.
- BN1: een proefontwerp waarin de middenbak te lang is en de baan raakt, geeft de melding van KB5 (zet de botsing eerst rood, zoals RP4).
- VG1: de fasen van doos 2: bakken, lade, kleppen.
- KA1 tot en met KA3: een korte doos met hoge, volle bakken geeft `opbouwKantelt` in het geval "één kant vol en open"; doos 6 geeft geen melding.
- OB7, HB7: twee gelijke zwenkbakken zijn één soort (× 2); met een schot in één bak twee soorten.
- HB1 tot en met HB6: de volgorde van de stappen van doos 6: doos, middenbak, zwenkbakken, armen, middenbak lijmen, armen op de doos, bakken op de armen, controle.
- OU3: de gelijkheid met de basis zwenk, in de drie maten.
- BD7: de twee kaarten hebben een andere naam in beide talen; de sleutel `zwenkdoos` bestaat nog.
- ET3: de structuurtest is groen (ST2, ST3, ST5, ST6).
- De Cricut-export van doos 6 geeft geen fout en stap 8 van de export slaagt.

**Zwaar:** de hele handleiding van de vier voorbeelden: de beeldcontroles 0; de vier voorbeelden in de drie maten door de invarianten.

**Matrix:** de vier voorbeelden komen als kaarten in de matrix, met de 9 modules in een zwenkbak, in de middenbak en in de doos (MO1). Verwacht: nul rood, of een weigering met reden.

**Playwright (`tests/ui/vormen/opbouw/`):** een romp toevoegen op een vrije zone; een bezette zone toont haar reden; slepen naar een andere zone; gelijk houden aan en uit; de schuiven; de kaart opent doos 6.

**Wat draait wanneer:**

| Moment | Opdracht |
| --- | --- |
| Na elke commit die `src/boxbuilder/` raakt | `npm run controle -- opbouw` en `npm run meetlat:klein` |
| Na een commit die `vormen/zwenk/` of `kern/bouwstenen/armstel.ts` raakt | ook `npm run controle -- zwenk` |
| Eind van elke fase | `npm run controle:volledig` |
| Bij elke stop | "Run workflow" in GitHub (de .msi, CW6) |

## 10. Werkplan

| Fase | Wat | Klaar als |
| --- | --- | --- |
| **A. Controle en regels** | Hoofdstuk 12. De regels van hoofdstuk 6 in het regelboek en in `regels-index.md`. De voorbeelden nagerekend. | **STOP 1:** ten hoogste vijf vragen, elk met een voorstel; de maten van hoofdstuk 7. |
| **B. Verplaatsen** | AK2: de rekenregels van het armstel naar de kern. Alleen verplaatsen. | `controle -- zwenk` groen; `meetlat:klein` gelijk. |
| **C. Fundament** | Hoofdstuk 5: het veld, het schema, de basis, de rij in `BASIS`, de vorm in de registers. De afleidingen van 6.7. De boom met Vast en Los (6.2 tot en met 6.4). | De snelle tests van schema, OB, ZO, KL1, KL2; `meetlat:klein` gelijk; `controle:volledig` groen. |
| **D. Zwenk en modules** | 6.5 en 6.6. De controles van 6.8. | De snelle tests van AK, MO, BN, VG, KA, OU3. |
| **E. Bediening en 3D** | 6.9. De schuiven, "Uit elkaar", de kaart. | Playwright groen. Een schermbeeld van doos 6 open en dicht in het gesprek. |
| **F. Handleiding, stuklijst, matrix** | 6.10. De vier voorbeelden. De matrix. | De zware tests en de matrix groen; `controle:volledig` groen. |
| **STOP 2** | De gebruiker probeert de .msi, bouwt doos 6 met alleen de PDF, en geeft akkoord op het verzetten van `tests/gouden/BASIS`. | Akkoord. |
| **G. Afronden** | Versie 0.9.12, changelog, statusbestand (ten hoogste 80 regels), `docs/open.md`, `docs/kaart.md`, de `CLAUDE.md` van de vorm, pull request op "klaar". | CI groen, met de .msi. |

**Regels voor de sessie:**

- Een functie is klaar als zij in de kern, in 3D, in de bediening, in de handleiding en in de matrix staat.
- Verplaatsen en veranderen zijn aparte commits (vaste regel 3).
- `meetlat:klein` blijft gelijk in elke fase. Deel 4 meldt het regelboek en `src/i18n`: dat is verwacht. De nieuwe naam van de bestaande kaart (BD7) verandert een tekst in het hoofdmenu; meldt de meetlat daardoor een verschil in deel 1 of 2, stop en meld het vóór je verder gaat. Verzet `BASIS` één keer, in een eigen commit, na het akkoord bij STOP 2.
- Tussen de stops wacht de sessie niet. Zij kiest haar voorstel, noemt het "voorlopig" en schrijft het in het statusbestand.
- Wel stoppen: een referentie verandert; een controle of grens moet ruimer; een regel van dit plan botst met het regelboek; een functie van een latere ronde lijkt nodig; een bestand van 0.9.11 opent anders.
- Blijft een fout na drie pogingen: schrijf het op in het statusbestand en ga verder met de volgende stap die er niet van afhangt.

**Agents en workflows.** De fasen B, C en D raken dezelfde bestanden en gaan na elkaar: één sessie, geen parallelle agents. Wel naast elkaar mag: het onderzoek van fase A (alleen lezen), en in fase E en F de tests en de handleiding naast de bediening, elk in een eigen werkmap, als zij niet dezelfde bestanden raken. De hoofdsessie voegt samen en draait de meetlat.

**Te proberen bij STOP 2:**

1. Een bestaand ontwerp van 0.9.11 openen en exporteren: dezelfde bestanden als in 0.9.11.
2. De kaart "Zwenkdoos" openen: doos 6. De schuiven: bakken open en dicht.
3. Een romp toevoegen, verplaatsen en verwijderen in het venster Opbouw.
4. De middenbak langer en hoger maken: volgen de zwenkbakken?
5. Een klep op een zwenkbak; een lade onder de middenbak.
6. De PDF van doos 6: bouwt u de doos met alleen de PDF? Elke twijfel bij een beeld is een punt voor `docs/open.md`.
7. Klopt de melding over kantelen met wat u in het echt verwacht?

## 11. Niet in deze ronde

- Meer lagen, "Zet eronder", korter per laag, lades over de volle lengte (0.9.13).
- De trap, de schaal, het scharnier, het handvat van grijsbord (0.9.14).
- De soorten plaat en huls; de plaatsen naast, om en over; Schuif en Draai; het omzetten van bestaande templates; metalen beslag.
- Een sierband over meer rompen en een sierplaat met een vrije contour (doos 3 en 6): later, bij de toebehoren.
- Een contract en een register voor toebehoren: later, bij deel B. In 0.9.12 werken de bestaande toebehoren (greep, etiketvak, voetjes, sier) zoals nu, per romp.

## 12. Controle vóór de start (fase A)

```
git fetch origin
git diff --stat v0.9.11 origin/main -- src/boxbuilder/kern/contract src/boxbuilder/vormen src/boxbuilder/kern/modulair src/boxbuilder/ui/studio/Opbouw.svelte tests/structuur.test.ts scripts/meetlat.ts
```

Verwacht: leeg. Staat er iets in de lijst: lees die wijziging eerst en pas dit plan aan.

Zoek daarna uit in de code. Wijkt iets af van dit plan: stop en meld het bij STOP 1.

1. **RP1 en de boom.** Kan `rompNamen`, `eigenMaat` en `rompPlaatsen` van het contract een vorm dragen waarvan het aantal rompen uit het ontwerp volgt, met namen `r1`, `r2`, …? Welke code neemt nog precies twee of n gelijke rompen aan?
2. **AK2.** Welke functies van `vormen/zwenk/regels.ts` (762 regels) zijn zuiver en kunnen naar de kern zonder de naam van de vorm (ST3)? Welke lezen `BASIS.zwenk` of `modulair.zwenk` en hebben eerst een invoer nodig (AK3)?
3. **6.7.** Op hoeveel plaatsen leest de gedeelde code een kolom van `BASIS` rechtstreeks? Kan elke plaats de afleiding via het contract krijgen zonder dat de uitvoer van een bestaande basis verandert? Dichte wanden zijn nu hele wanden (`dichteWandenVan`): wat is het kleinste dat nodig is voor een dicht **deel** van een wand (MO4)? Is dat te groot voor deze ronde: meld het, met het voorstel "de hele voorwand blijft dicht, de lade van doos 2 gaat naar 0.9.13".
4. **MO2.** Mag een klep nu al op een zwenkbak van de basis zwenk (de fixture `zwenk-valklep-knop`)? Wat zegt KB5 over een open klep tijdens het zwenken?
5. **MO3.** Kan een schot van de vakindeling hoger zijn dan de wand en een vrij gat dragen, of is het handvatschot een nieuwe module in het register (met haar eigen contract)? Kies het kleinste; meld de keuze.
6. **BD.** Wat kan `Opbouw.svelte` nu: kiezen, slepen, een knoop toevoegen? Wat ontbreekt voor BD1 en BD3?
7. **HB.** Kan de bestaande handleiding van de vorm zwenk (365 regels) de stappen leveren voor een romp met een andere naam en een middenbak ertussen?
8. **De matrix.** Hoe komt een nieuwe vorm in de matrix en in `KLEIN` van de meetlat? De vier voorbeelden komen in de matrix; `KLEIN` verandert pas met het akkoord van STOP 2.
9. **De voorbeelden van 6.4.** Reken ZO2 en ZO3 na met `bouwBak` en `rondKarton`.

## 13. Startprompt voor de cloudsessie

```
Ronde 0.9.12: de opbouw (één template, rompen met koppelingen).

Het plan staat op de branch plan-0.9.12. Haal hem eerst op:
git fetch origin main plan-0.9.12

Lees CLAUDE.md, docs/werkwijze.md en
"docs/Bound – plan 0.9.12 opbouw (één template, rompen met koppelingen).md" (op die branch).
Lees src/boxbuilder/vormen/zwenk/CLAUDE.md en kern/contract/vorm.ts.
Lees uit het regelboek alleen 27.31 (RP1 tot en met RP6, ZN1 tot en met ZN4) en 27.33 (OZ3),
via docs/regels-index.md. Lees geen ander plan.

Dit is werk van de maat groot. Maak de branch 0.9.12-opbouw van origin/main, neem de commit
met het plan over en open een concept-pull-request.

Begin met fase A: de controle van hoofdstuk 12 en de regels in het regelboek.
Stop daarna (STOP 1) met ten hoogste vijf vragen, elk met een voorstel, en met de maten
van de voorbeelden van hoofdstuk 7.
Voer na mijn antwoord de fasen B tot en met F uit, in die volgorde.
Bouw elke regel van hoofdstuk 6. Bouw niets uit hoofdstuk 11 en niets van een latere ronde
(hoofdstuk 3), ook niet "alvast".

Vaste punten:
- De meetlat beslist: meetlat:klein blijft gelijk na elke commit. De bestaande vormen,
  templates en referenties veranderen niet van uitvoer.
- Verplaatsen en veranderen zijn aparte commits. Fase B verplaatst alleen.
- Een vorm importeert niets uit een andere vorm; de naam van de vorm staat alleen in
  haar eigen map (tests/structuur.test.ts). Geen bestand boven 600 regels.
- Alleen de bestanden van hoofdstuk 8. Verbeter niets wat de opdracht niet vraagt.
- Geen test weg, overgeslagen of zachter. Geen grens ruimer.
- Een bestand van 0.9.11 opent en rekent zoals nu.
- Een functie is klaar als zij in de kern, in 3D, in de bediening, in de handleiding
  en in de matrix staat.
- Tussen de stops wacht je niet: kies je voorstel, noem het "voorlopig", schrijf het in
  het statusbestand. Stop wel in de gevallen van hoofdstuk 10.
- Werk in één sessie voor de fasen B, C en D. Start geen parallelle agents of workflow
  voor werk dat dezelfde bestanden raakt. Naast elkaar mag alleen wat hoofdstuk 10 noemt.
- Draai de controles op de momenten van hoofdstuk 9.
- Na elke fase: vastleggen, pushen, het statusbestand (docs/status/0.9.12-opbouw.md,
  ten hoogste 80 regels) als laatste.
Je kunt niet bij de pc van de gebruiker. Stuur een beeld dat ik moet zien in het gesprek.

Stop na F (STOP 2) met een .msi uit de CI (Run workflow) en de lijst om te proberen
(hoofdstuk 10). Verzet tests/gouden/BASIS pas na mijn akkoord.
Push alleen naar 0.9.12-opbouw. Niets samenvoegen, geen tag, geen release.
```

### 13.1 Hervatprompt

Begin een cloudsessie op de branch `0.9.12-opbouw`.

```
Ronde 0.9.12, hervatten.
Lees docs/status/0.9.12-opbouw.md en
"docs/Bound – plan 0.9.12 opbouw (één template, rompen met koppelingen).md".
Draai npm ci en npm run meetlat:klein. Ga verder bij de eerste fase die niet "klaar" is.
Een fase die "bezig" was: git status en git log tonen of de commit er is; zo niet, begin
de fase opnieuw vanaf een schone werkmap. Alle regels van de startprompt gelden.
```
