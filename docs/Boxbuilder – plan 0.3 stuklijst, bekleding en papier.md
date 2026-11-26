# Boxbuilder – plan 0.3: stuklijst, bekleding en papier voor alle templates

26 nov 2026. Basis: versie 0.2.0 (CHANGELOG), plan 0.2, het regeldocument (H1–H13). Alle maten in mm. "H" = hoofdstuk van het regeldocument.

**Doel van 0.3:**

1. De stuklijst volgt de uitzonderingen en vrije delen uit vrij boetseren.
2. Elke template krijgt bekleding: uitslagen, papierindeling, aftekentekening en print 1:1, in de app en in de PDF.
3. De gebruiker kiest per bekledingsvlak een papiersoort. Voorbeeld: buitenkant deksel = papier 1, buitenkant bak = papier 2, binnenkant deksel en bak = papier 3.

## 0. Huidige stand (0.2.0)

| Onderdeel | Stand | Plaats in de code |
| --- | --- | --- |
| Stuklijst templates | `TemplateResultaat.karton` uit de parameters. Een uitzondering staat in `ontwerp.onderdelen`, maar de stuklijst leest die niet. Alleen 3D toont de eigen maat. | `kern/templates/*.ts`, `kern/vrij/vertaal.ts` (`uitzondering`), `ui/Templateresultaat.svelte` |
| Uitslagen | Bouwfuncties zijn al algemeen (`bouwKruis`, `bouwBand`, `bouwStrook`, `bouwStukPerStuk`, `bouwKastbekleding`). `berekenUitslagen` werkt alleen met de `Maten` van de kraagdoos. | `kern/uitslag.ts` |
| Papier | `LaagId` heeft alleen de 5 lagen van de kraagdoos. `berekenPapier` werkt alleen met `Maten`. | `kern/papier.ts`, `ui/Papierpaneel.svelte` |
| Papier per laag | Bestaat voor de kraagdoos (keuze per laag in het papierpaneel). Bij de nieuwe templates is `bekleding: []`. | `kern/templates/index.ts` (`nieuwOntwerpVan`) |
| Linnen | Een aparte lijst `resultaat.linnen`, geen papiersoort. | `kern/templates/type.ts` |
| App-scherm | Uitslagen en papierpaneel alleen als `template === "kraagdoos"`. | `ui/App.svelte` |

## 1. Besluiten in dit plan (voorstel, te bevestigen)

| # | Besluit |
| --- | --- |
| F1 | **Eén effectieve stuklijst in de kern.** Stuklijst in de app, grijsbordindeling, handleiding, PDF en print 1:1 lezen allemaal dezelfde functie. |
| F2 | **Bekledingsvlak** is het nieuwe basisbegrip voor papier. Elke template geeft een lijst van zijn bekledingsvlakken. Elk vlak krijgt één papiersoort en één methode. |
| F3 | **Linnen is een papiersoort** met `soort: "linnen"` (dikte l). De aparte lijst `resultaat.linnen` vervalt. Binnenscharnieren blijven altijd linnen. |
| F4 | Toewijzen kan op drie manieren: per vlak in de lijst, met een sjabloon (één klik) en met een penseel in 3D. |
| F5 | Een uitzondering verandert de bekleding niet stil. De bekleding rekent met de grootste maat van het vlak en de app geeft een melding. |

## 2. Effectieve stuklijst (nieuw H14)

### 2.1 Regels

| # | Regel |
| --- | --- |
| E1 | **Functie.** `effectieveStuklijst(ontwerp, resultaat)` geeft de stuklijst na uitzonderingen en vrije delen. Elke andere uitvoer gebruikt deze functie (F1). |
| E2 | **Van blok naar plaat.** Een kartondeel (code, lengte × breedte) hoort bij één of meer 3D-blokken met dezelfde code. De plaatmaten zijn de twee maten van het blok die niet de dikte-as zijn. Dikte-as = de as met maat t (of de maat van de diktegreep). De app koppelt elke as aan "lengte" of "breedte" door de parametrische blokmaat te vergelijken met de plaatmaat (verschil < 0,01). |
| E3 | **Uitzondering splitst de regel.** Een uitzondering op één exemplaar haalt dat exemplaar uit de regel. Voorbeeld: "H 150,5 × 97, 2×" wordt "H 150,5 × 97, 1×" en "H2 150,5 × 100, 1×, eigen maat". |
| E4 | **Weergave.** Een regel met eigen maat krijgt het icoon van de uitzondering (goud, zoals in 3D). Kleine grijze tekst: de parametrische maat ("parameter: 97"). |
| E5 | **Afronden.** Een eigen maat wordt afgerond zoals het deel zelf (H1.1: ín of óm). Intern blijft de maat exact. |
| E6 | **Andere dikte** (diktegreep). De regel toont de dikte. In de grijsbordindeling komt het deel op een eigen vel met die dikte ("grijsbord 3 mm"). |
| E7 | **Vrije delen** komen in een eigen groep "Vrije delen", met de code uit het log (bijv. "V1") en de maat. Ze komen ook in de grijsbordindeling. |
| E8 | **Verwijderd deel** (H8.1, "verwijderd"): de regel telt één exemplaar minder. Bij aantal 0 staat de regel doorgestreept, met de melding uit H8.3, regel 5. |
| E9 | **Gevolgen voor de bekleding:** zie 3.6. |

### 2.2 Tests

| # | Geval | Verwacht |
| --- | --- | --- |
| ES1 | Kraagdoos, testgeval 2 uit H8.5 (B-voor +5, Uitzondering) | B 116 × 68 1×; B1 121 × 68 1× eigen maat |
| ES2 | O3: H1 3 hoger, Uitzondering | H 150,5 × 97 1×; H1 150,5 × 100 1× eigen maat (parameter 97) |
| ES3 | O1: nieuw los schot, Uitzondering (testgeval 21) | groep "Vrije delen": V1 met de maat uit het log |
| ES4 | O5: diktegreep P3 → 3 | P 160 × 125 3× (t 2); P3 160 × 125 1× (t 3); grijsbordindeling met een vel van 3 mm |
| ES5 | Uitzondering daarna opgeheven | stuklijst gelijk aan de parametrische stuklijst |
| ES6 | Handleiding en grijsbordindeling na ES2 | dezelfde maten als de stuklijst in de app |

## 3. Bekledingsvlakken (nieuw H15)

### 3.1 Begrip

Een **bekledingsvlak** is een samenhangend deel van de buiten- of binnenkant dat met één papiersoort bekleed wordt. Het heeft:

```ts
interface Bekledingsvlak {
  id: string;                  // bijv. "deksel.buiten", "bak.binnen", "lade.front"
  groep: "buiten" | "binnen" | "lade" | "schotten" | "kast" | "vrij";
  type: VlakType;              // bepaalt de uitslag (3.3)
  maat: { Lo: number; Wo: number; Ho: number };   // karton-buitenmaat of binnenmaat, zie type
  randen: { boven: "omslag" | "verborgen"; onder: "omslag" | "bodem" | "verborgen" };
  openingen?: { wand: "voor" | "achter" | "links" | "rechts"; z0: number; z1: number }[];
  zichtbaar: "dicht" | "open" | "nooit";
  blokken: { id: string; zijde: "buiten" | "binnen" }[];   // 3D: welke vlakken kleuren
  stap: string;                // bouwstap in de handleiding (moment van bekleden)
}
```

`TemplateResultaat` krijgt een veld `bekleding: Bekledingsvlak[]`. De kraagdoos krijgt dezelfde lijst. Zijn 5 lagen worden bekledingsvlakken. De oude laag-ids werken als alias (migratie 4.3).

### 3.2 Vlakken per template

| Template | Bekledingsvlakken (groep) |
| --- | --- |
| kraagdoos | bak.buiten, deksel.buiten (buiten); kraag, bak.binnenbodem, deksel.binnen (binnen) |
| O1 | bak.buiten (buiten); bak.binnen (binnen); schotten |
| O2 | bak.buiten (buiten, onder = verborgen op K1); bak.binnen (binnen); schotten; kast.buiten, kast.binnen (kast) |
| O3 | dekselbak.buiten (buiten); romp.buiten, bak.binnen, dekselbak.binnen (binnen); lade.buiten, lade.binnen, lade.front (lade); schotten; kast.buiten (kast) |
| O4 | romp.buiten (buiten, opening voor de lade); bak.binnen (binnen); lade.buiten, lade.binnen, lade.front (lade); schotten; kast.buiten, kast.binnen (kast) |
| O5 | korpus.buiten (buiten); korpus.binnen (binnen, optioneel); lade.buiten, lade.binnen, lade.front (lade, voor alle lades samen, of per lade) |
| chitsu A, B, C | kast.buiten (kast, standaard linnen); kast.binnen (binnen, per plaat) |
| vrije delen | vrij.V1 … (vrij, standaard geen bekleding) |

`zichtbaar = "nooit"` (bijv. de onderkant van een bak op K1) krijgt geen papier, tenzij de gebruiker dat kiest.

### 3.3 Vlaktypen en hun uitslag

| Type | Uitslag | Regel |
| --- | --- | --- |
| `bak-buiten` | keuzelogica H2: kruis → band + 2 stroken → strook rondom → stuk per stuk | bestaand (H2, H3) |
| `bak-buiten-zonder-bodem` | strook rondom (standaard), kruis mag ook | onderrand verborgen: omslag 0, alleen 2 mm overmaat, na drogen gelijk snijden |
| `wand-3` (dekselbak O3) | strook om 3 wanden | lengte = 2(Wd + t) + (Ld + 2t) + 2 × 2 overmaat (gelijk snijden aan de rugkant); hoogte = (Hd + t) + o; bovenrand onder K3 zonder omslag |
| `opening` | in elke uitslag: een opening in een wand krijgt dezelfde omslag o naar binnen als een bovenrand; hoeken van de opening volgens H3 (inkeping 45°) | nieuw: BK1 |
| `binnen-kruis` | bodem + 4 armen, lange armen met zijflap | midden = Li × Wi; armhoogte = Hi − o + 2 (2 mm over de omslag, zoals H4 binnen-deksel); H4 binnen-deksel blijft de regel voor de kraagdoos |
| `kast-buiten` | `bouwKastbekleding` (H2.1) | bestaand; chitsu B/C: twee stukken, overlap 15 op P2 |
| `kast-binnen` | spiegel per plaat = plaat − 2 rondom; binnenscharnier linnen g + 2 × 15 | bestaand (H2.1) |
| `schotpapier` | (lengte + 2 × 8) × (2 × hs + t) | bestaand (H11.2) |
| `lade-front` | met frontplaat (tf > 0): frontplaat apart bekleden, omslag 12 rondom, hoek 45°, daarna op de lade lijmen; zonder frontplaat: opleg = front − 1 rondom, alleen als het papier anders is dan lade.buiten | nieuw: BK2 |
| `vrij-plaat` | plaat + omslag 15 rondom, één zijde, hoeken 45° | nieuw: BK3 |

### 3.4 Testwaarden (o = 15, t = 2)

| Vlak | Verwacht |
| --- | --- |
| O1 bak.buiten, kruis | 337 × 262 (229 + 2(37 + 2 + 15); 154 + 108) |
| O1 bak.binnen, binnen-kruis | 269 × 194 (225 + 2 × 22; 150 + 2 × 22) |
| O2 kast.buiten | 266,5 × 175,5 (102 + 3 + 26,5 + 3 + 102 + 30; 145,5 + 30) |
| O3 dekselbak.buiten, wand-3 | 529 × 112 (2 × 152,5 + 220 + 4; 97 + 15) |
| chitsu A kast.buiten | 536 × 242 (bestaand) |
| kraagdoos | alle bestaande tests blijven groen (zelfde uitslagen) |

### 3.5 Bouwvolgorde

Elk vlak heeft een `stap`. De handleiding zet de bekleedstap op die plek. Vaste volgorde per bouwsteen:

- bak buiten → bak binnen → schotten;
- kast buiten → sluiting (S8) → kast binnen;
- dekselbak buiten en binnen vóór het vastlijmen op K3;
- lade buiten → lade binnen → front.

### 3.6 Uitzonderingen en bekleding (F5)

- Bij kruis en band rekent het vlak met de omvattende maat (de grootste maat van de delen in het vlak). Melding: "Bekleding volgt de grootste maat van {deel}. Controleer na het bouwen."
- Bij strook rondom en stuk per stuk rekent elk wanddeel met zijn eigen maat (exact).
- Een vrij deel heeft standaard geen bekleding. De gebruiker kan een papier kiezen (type `vrij-plaat`).

## 4. Papier per onderdeel (nieuw H16)

### 4.1 Datamodel

```ts
interface Papiersoort {        // aanvulling
  id: string; naam: string; kleur: string; vellen: Vel[];
  soort: "papier" | "linnen";  // F3; dikte p of l
}
interface Bekledingslaag {     // bestaat; "vlakken" wordt één vlak-id
  papier: string | null;       // null = niet bekleden
  vlakken: string;             // vlak-id uit 3.2
  methode: "automatisch" | "kruis" | "band" | "strook" | "stuk";
  o?: number; f?: number;
}
```

### 4.2 Standaardtoewijzing per template

Bij een nieuw ontwerp: groep "buiten" en "lade.front" = Sierpapier; groep "binnen", "schotten" en lade.binnen = Binnenpapier; groep "kast": kast.buiten = Linnen, kast.binnen = Binnenpapier. Een nieuwe template krijgt dus nooit meer `bekleding: []`.

### 4.3 Migratie

Schema 2 blijft. Het veld `soort` ontbreekt → "papier". De kraagdoos: buiten-bak → bak.buiten, buiten-deksel → deksel.buiten, binnenbodem → bak.binnenbodem, binnen-deksel → deksel.binnen. "buitenkant" en "binnenkant" (H9.4) blijven aliassen. Bestaande `resultaat.linnen` → een papiersoort "Linnen" (soort linnen) met kast.buiten. Test: elk bestand van 0.2.0 opent met dezelfde uitslagen.

### 4.4 Paneel "Papier" (zijbalk, alle templates)

1. **Papiersoorten** (bestaand): naam, kleur, soort (papier / linnen), vellen. Knop "Papier toevoegen". Geen grens aan het aantal.
2. **Toewijzen:** de vlakken van de template, gegroepeerd (Buiten, Binnen, Lade, Schotten, Kast, Vrij). Per vlak: naam, keuzelijst papiersoort (met kleurstip), methode, status (past / krap / past niet). Meer vlakken tegelijk kiezen (Shift / Ctrl) en één papier geven.
3. **Sjablonen** (één klik, daarna vrij aan te passen):
   - "Eén papier overal";
   - "Buiten + binnen";
   - "Deksel / bak / binnen": deksel buiten = papier 1, bak buiten = papier 2, binnenkant deksel en bak = papier 3 (het voorbeeld van de gebruiker); bij templates zonder deksel valt het sjabloon weg;
   - "Linnen buiten + papier binnen" (kast-templates, chitsu).

   Een sjabloon maakt ontbrekende papiersoorten aan ("Papier 1", "Papier 2", "Papier 3") en vraagt niets.
4. **Penseel in 3D:** kies een papiersoort, klik op een vlak in 3D. Alle blokzijden van dat bekledingsvlak krijgen het papier. Bij hover toont de app de vlaknaam. Esc = penseel uit.
5. **3D-kleur per vlak:** elke blokzijde krijgt de kleur van zijn papiersoort (`blokken[].zijde`). Niet beklede zijden tonen de kleur van grijsbord.
6. **Controle:** een vlak met `zichtbaar` "dicht" of "open" zonder papier → melding "Niet bekleed: {vlak}". Dit is geen fout: de gebruiker kan karton zichtbaar laten.
7. **Status per papiersoort** (bestaand H9.3): past / krap / past niet, met reden; zonder velmaat het kleinste vel per deel.

### 4.5 Papierindeling

`berekenPapier(ontwerp, resultaat)` werkt met de bekledingsvlakken, niet meer met `Maten`. Per papiersoort: alle delen van alle vlakken met dat papier, keuzelogica H2 per vlak, indeling H5 op de vellen, A8 bij te weinig ruimte. Linnen volgt dezelfde indeling op linnenbanen (vel = baan, bijv. 1000 × 700, looprichting A11).

## 5. App-schermen en PDF

| Scherm / uitvoer | Wat verandert |
| --- | --- |
| Stuklijst | uit E1, met eigen maten, vrije delen, dikte; papier per soort (oppervlak en aantal vellen) en linnen als papiersoort |
| Uitslagen | voor elk vlak een uitslag (snij-, vouw- en overmaatlijnen); per groep in te klappen; klik op een uitslag = vlak oplichten in 3D |
| Papier | paneel 4.4 voor alle templates |
| Aftekentekening | per vel van elke papiersoort (R1–R8), ook linnen; grijsbord volgens E6 |
| Print 1:1 | ook voor papier- en linnenvellen (P1–P7) |
| Handleiding | bekleedstappen per vlak op het moment uit 3.5, met papiernaam en kleurstip; stuklijst per papiersoort |
| `App.svelte` | de keuze `template === "kraagdoos"` voor uitslagen en papier vervalt |

## 6. Werkplan (versie 0.3)

Elke stap begint met de tests (rood). Doe de stappen in deze volgorde.

| # | Stap | Testbaar resultaat |
| --- | --- | --- |
| W0 | **Regeldocument:** H14 (hoofdstuk 2), H15 (hoofdstuk 3, met BK1–BK3), H16 (hoofdstuk 4); H9 datamodel; H10 met F1–F5. | Regels staan in `docs/`. |
| W1 | **Effectieve stuklijst** in de kern (E1–E8) + stuklijst in de app + grijsbordindeling + handleiding gebruiken hem. | ES1–ES6 groen. |
| W2 | **Datamodel:** `Papiersoort.soort`, bekleding per vlak-id, `papier: null`, migratie 4.3, standaardtoewijzing 4.2. | Elk bestand van 0.2.0 opent; kraagdoos geeft dezelfde uitslagen; een nieuwe O3 heeft een bekleding voor elk vlak uit 3.2. |
| W3 | **Bekledingsvlakken per template** in de kern (3.1, 3.2), met de koppeling aan 3D-blokzijden. | Per template: de lijst met vlak-ids uit 3.2; maten per vlak; elke zichtbare blokzijde hoort bij precies één vlak. |
| W4 | **Uitslagen generiek:** vlaktypen 3.3 (nieuw: bak-buiten-zonder-bodem, wand-3, opening, binnen-kruis, lade-front, vrij-plaat); uitzonderingen 3.6. | Testwaarden 3.4; kraagdoos-snapshots gelijk; melding bij een uitzondering in een kruis. |
| W5 | **Papier generiek:** `berekenPapier(ontwerp, resultaat)`, linnen als soort, status, indeling. | Testtabel: O2 met 3 papieren en linnen op vellen 500 × 350 → status en reden per soort; zonder velmaat het kleinste vel per deel. |
| W6 | **Paneel "Papier"** voor alle templates: toewijzen, sjablonen, meer vlakken kiezen, penseel in 3D, kleur per vlak. | Playwright: sjabloon "Deksel / bak / binnen" op O3 → 3 papiersoorten, 3D toont 3 kleuren; penseel op de voorwand van de dekselbak → dekselbak.buiten krijgt het papier. |
| W7 | **Uitslagen-scherm, aftekentekening en print 1:1** voor alle vlakken en papiersoorten. | Snapshots per template; print 1:1 van een linnenvel van chitsu A. |
| W8 | **Handleiding:** bekleedstappen per vlak (3.5), stuklijst per papiersoort, eigen maten (E4). | PDF per template; elke bekleedstap noemt een papier; de stap "kast binnen" staat na "sluiting". |
| W9 | **Release 0.3 + atelierproeven:** O2 met papier 1 / 2 / 3 en linnen; O3 met lade en ander frontpapier; één doos met een uitzondering. | Elke afwijking is een issue. Release v0.3.0. |

**Risico's:**

- **Koppeling blok → plaat (E2)** bij vierkante platen (lengte = breedte): de app kan de as niet onderscheiden. Oplossing: elk blok krijgt bij het maken een veld `plaatAssen` (welke as is lengte, welke is breedte). Dat is ook beter voor de 3D-code.
- **Kleur per blokzijde** vraagt een materiaal per zijde in Three.js (6 materialen per blok). Controleer de snelheid bij O5 met 3 lades en schotten.
- **Binnen-kruis met schotten:** binnen eerst bekleden, dan de schotten (3.5). De handleiding moet dat duidelijk tonen.

## 7. Opdracht voor Claude Code

```
Lees docs/Boxbuilder – plan 0.3 stuklijst, bekleding en papier.md helemaal,
en ook het regeldocument en plan 0.2.
Voer W0 t/m W9 uit, in die volgorde. Begin elke stap met de tests (rood).
Regels:
- Eén effectieve stuklijst (E1). Geen uitvoer leest TemplateResultaat.karton direct.
- Papier rekent met bekledingsvlakken, niet met de Maten van de kraagdoos.
- De kraagdoos blijft gelijk: alle bestaande tests en snapshots blijven groen.
- Elke regel krijgt een verwijzing, bijv. // H15, BK1: opening krijgt omslag o naar binnen
Gebruik de testwaarden uit 2.2, 3.4 en 6 letterlijk.
Commit na elke groene stap. Push na W3, W6 en W9. Werk CHANGELOG.md bij.
Maak na W6 schermafdrukken van het paneel "Papier" (O3 met sjabloon
"Deksel / bak / binnen") en zet ze in docs/0.3/.
```

## 8. Open punten

1. **F5:** is de omvattende maat bij kruis en band goed? Of moet een uitzondering bij kruis de methode automatisch naar stuk per stuk zetten?
2. **O5 lades:** één toewijzing voor alle lades (standaard), of ook per lade een eigen papier?
3. **Linnen op vellen:** standaard baan 1000 × 700, of een rol (breedte × vrije lengte)?
