# Omzetten: het gegevensmodel en de invoertabel (OZ1–OZ3, EK4)

25 december 2026. Stap B van ronde 0.9.6 (versie 0.9.7).

Dit rapport beschrijft, uit de code gelezen, hoe een ontwerp van O1 Vakkenbak (met de Pennenbak), O2 Scharnierdoos en de Bakkentoren (met D5) een modulair ontwerp wordt: elke invoer en haar plaats in de modulaire doos, wat niet één op één overgaat, de vrije modus (EK4), de bestanden in `tests/fixtures/`, de plaats van de omzetfunctie, de naam in het menu en het opslaan. **Niet nagegaan:** er is geen test en geen rekenwerk gedraaid (SD3: de snelheidsmeting loopt). Elke uitspraak over gelijkheid steunt op het lezen van de code en van de tests MA3 en TO3, niet op een meting. De code van oudere versies dan 0.9.6 is niet gelezen (geen tags in deze kloon). De hoofdstukken H12 en H13 van het regeldocument zijn niet gelezen, H11.6 en 17.3 alleen met zoeken. Zie hoofdstuk 9.

Afkortingen van paden: `kern/` = `src/boxbuilder/kern/`, `ui/` = `src/boxbuilder/ui/`.

---

## 1. Hoe het nu werkt (de rekenmotor bestaat al)

| Feit | Bron |
| --- | --- |
| De basis `bak` rekent met de template `o1`, `scharnier` met `o2`, `toren` met `bakkentoren`. | `kern/modulair/basis.ts:117`, `:119`, `:124` |
| `basisOntwerp` maakt van het modulaire ontwerp het ontwerp dat de oude template leest. | `kern/modulair/bouw.ts:63-82` |
| Bak en scharnier: `parameters.deksel` van het bestand wordt **weggehaald** en opnieuw gezet uit `modulair.deksel`. | `kern/modulair/bouw.ts:72-77`; `basis.ts:143` |
| Bak en scharnier: `segmenten.bak.vakindeling` wordt **overschreven** met `modulair.ruimte.vakindeling`. De rest van `segmenten.bak` (de schothoogte) blijft. | `kern/modulair/bouw.ts:78` |
| Toren: `segmenten.laagK.vakindeling` wordt voor elke laag 1 … n **overschreven** met de vakindeling van de romp (`modulair.ruimte` voor laag 1, `modulair.rompen.laagK.ruimte` voor de andere). | `kern/modulair/bouw.ts:67-71`; `kern/modulair/rompen.ts:95-98` |
| Een romp die ontbreekt, is één leeg vak. | `kern/modulair/rompen.ts:95-98`; `kern/modulair/boom.ts:535-537` |
| De toren leest dezelfde parameters als de Bakkentoren (Ab, Db, n, …). Wat ontbreekt, krijgt de standaard. | `kern/modulair/rompen.ts:26-31`; `kern/bestand.ts:366` |
| Het resultaat van een modulaire doos heeft `template: "modulair"` en een extra veld `modulair` (de cellen). | `kern/modulair/bouw.ts:337`, `:391`, `:442` |
| De gelijkheid is getest: MA3 op 5 gevallen (O1 3+3, O1 één vak, O1 met deksel, O2 2 vakken, O2 kruis 2 × 2); TO3 op BT-a (D1), BT-e (D5) en BT-f. | `tests/h27-modulair.test.ts:63-98`; `tests/h27-096-toren.test.ts:36-38`, `:97-110`; `tests/h27-096-handleiding.test.ts:69-75` |

**Gevolg.** "Het ontwerp krijgt `template: "modulair"` en een boom" (overdracht 3.2) is niet genoeg. Een omzetting die alleen dat doet, verliest de vakindeling (alles wordt één vak) en het deksel van O1. De omzetfunctie moet drie dingen verhuizen: de vakindeling, de standaard-vakindeling van de template als het bestand er geen heeft, en de schakelaar Deksel.

---

## 2. De invoertabel

Kolom "Eén op één?": **ja** = hetzelfde veld, dezelfde waarde. **verhuist** = dezelfde waarde in een ander veld. **n.v.t.** = de oude template leest het veld niet.

### 2.1 Velden die voor alle drie de templates gelijk zijn

| Invoer in het bestand | Eenheid, grenzen | Plaats in het modulaire ontwerp | Eén op één? |
| --- | --- | --- | --- |
| `schema` | 1 of 2; wordt 2 bij lezen (`kern/bestand.ts:240`, `:479`; `kern/ontwerp.ts:309`) | `schema` | ja |
| `naam` | tekst (`bestand.ts:241`) | `naam` | ja |
| `template` | `o1`, `o2`, `bakkentoren` (`ontwerp.ts:36`) | `template: "modulair"` en `modulair.basis` = `bak`, `scharnier`, `toren` (`boom.ts:386`) | **nee: wordt twee velden.** De oude naam staat daarna nergens meer in het bestand (zie hoofdstuk 7 en 8). |
| `modus` | `parametrisch` of `vrij` (`bestand.ts:243`) | `modus` | `parametrisch`: ja. `vrij`: **bestaat niet in de modulaire doos** (hoofdstuk 3). |
| `taal` | `nl`, `en` | `taal` | ja |
| `instellingen.t, l, sk, o, f, binnenbodem, vmin, vmax` | mm; t, o, f, vmin, vmax > 0; l, sk ≥ 0 (`bestand.ts:246-254`) | dezelfde velden; `basisOntwerp` geeft het hele ontwerp door (`bouw.ts:74-75`) | ja |
| `instellingen.pas` | – | alleen de modulaire doos leest het; ontbreekt = standaard (`ontwerp.ts:186-187`) | n.v.t. (een oud bestand heeft het niet) |
| `materiaalprofiel` | naam | zelfde veld | ja |
| `papiersoorten` (id, naam, kleur, soort, vellen, rol, palet, bibliotheek, samenPlaatsen) | `bestand.ts:211-236` | zelfde veld | ja |
| `bekleding[]` (`vlakken`, `papier`, `methode`, `o`, `f`, `draai`) | `bestand.ts:286-299` | zelfde veld; de sleutels per vlak: zie 2.2–2.4 | ja, zolang er geen module in de doos staat |
| `tegenkasjeren` (vlak-ids) | `bestand.ts:271` | zelfde veld | ja (zelfde vlak-ids) |
| `looprichting` (`karton:<code>` of het id van het papierdeel) | `bestand.ts:269` | zelfde veld | ja (zelfde codes: MA3 en TO3 vergelijken `karton`) |
| `grijsbord` (formaten, formaat, velrand, samenPlaatsen) | `bestand.ts:273-285` | zelfde veld | ja |
| `wijzigingslog` | de handelingen van Vrij boetseren (`bestand.ts:343-356`) | zelfde veld, maar de app kan het in een modulaire doos niet bewerken | **nee: zie hoofdstuk 3** |
| `onderdelen` | uitzonderingen, vrije en verwijderde delen; sleutel = blok-id (`ontwerp.ts:164-173`, `:275`) | zelfde veld; de kern leest het zonder naar de template te kijken (`kern/stuklijst.ts:92-99`; `kern/bekleding/toewijzing.ts:36`) | **nee: zie hoofdstuk 3** |
| `nagemeten` | alleen de kraagdoos (`ontwerp.ts:194-199`) | – | n.v.t. |
| `ladesApart`, `lusjes` | lades | – | n.v.t. (geen lades in deze drie templates) |
| `bron` (boek) | de koppeling maakt alleen chitsu, O3a en kraagdoos (`src/koppeling/boekdoos.ts:28-35`) | zelfde veld | n.v.t. |

### 2.2 O1 Vakkenbak (met de preset Pennenbak)

| Invoer | Eenheid, grenzen | Plaats in het modulaire ontwerp | Eén op één? |
| --- | --- | --- | --- |
| `parameters.Li`, `Wi`, `Hi` | mm; verplicht en > 0 (`bestand.ts:363-372`; `ontwerp.ts:42`); geen bovengrens. Standaard 225 × 150 × 35 (`kern/templates/o1-vakkenbak.ts:80`) | `parameters.Li`, `Wi`, `Hi` (`ontwerp.ts:64`) | ja |
| `parameters.deksel` | 0 of 1; schakelaar "Heeft deksel", standaard uit (`o1-vakkenbak.ts:37`, `:83`) | `modulair.deksel` (waar/onwaar; `boom.ts:388`) | **verhuist.** Blijft de parameter staan zonder `modulair.deksel`, dan verdwijnt het deksel (`bouw.ts:72-77`). |
| `parameters.hd` | mm; afgeleid max(15; 0,35 × Ho) naar boven op 1; vastgezet = eigen waarde (`o1-vakkenbak.ts:18-22`) | `parameters.hd` (`bouw.ts:916`) | ja |
| `segmenten.bak.schotHoogte` (hs) | mm > 0; afgeleid Hi − p − 1 of vastgezet (`kern/templates/gemeen.ts:72`) | blijft `segmenten.bak.schotHoogte` (`bouw.ts:78`) | ja in de kern. De bediening: zie 4.1 nr. 5. |
| `segmenten.bak.vakindeling` (richting; methode doorlopend of kruis; rijen met aandeel en vastMm; vakken met aandeel en vastMm) | `bestand.ts:55-60`; standaard 3 + 3 (`o1-vakkenbak.ts:84`) | `modulair.ruimte.vakindeling` (`boom.ts:171-173`); zelfde type | **verhuist.** Ontbreekt zij in het bestand: de standaard van de template (3 + 3) invullen, want de modulaire doos kent die standaard niet (`gemeen.ts:58` tegenover `boom.ts:535-537`). |
| andere sleutels in `segmenten` | O1 leest alleen "bak" (`o1-vakkenbak.ts:31`) | blijven liggen, ongebruikt | n.v.t. |
| `sluiting` | O1 leest het veld niet | blijft liggen, ongebruikt | **bestaat niet** in de basis bak |
| Papier per vlak | `bak.buiten`, `bak.binnen`, `schotten`; met deksel ook `deksel.buiten`, `deksel.binnen` (`o1-vakkenbak.ts:34`, `:58-61`) | dezelfde sleutels (MA3: `bekleding` gelijk, `tests/h27-modulair.test.ts:86`) | ja |
| **Pennenbak** (preset) | Li 120, Wi 46, Hi 72; één rij, twee vakken, het eerste `vastMm: 78` (`o1-vakkenbak.ts:88-90`) | parameters en `modulair.ruimte.vakindeling` met `vastMm` (het schema van de boom kent `vastMm`, `bestand.ts:55`) | verhuist. De stuklijst komt uit dezelfde code (`O1.bereken`, `bouw.ts:364`). MA3 test geen geval met `vastMm`: nog te meten in stap C. |

### 2.3 O2 Scharnierdoos

| Invoer | Eenheid, grenzen | Plaats in het modulaire ontwerp | Eén op één? |
| --- | --- | --- | --- |
| `parameters.Li`, `Wi`, `Hi` | mm; verplicht en > 0; standaard 135 × 92,5 × 24 (`kern/templates/o2-scharnierdoos.ts:67`) | zelfde parameters | ja |
| `parameters.uk` | mm; afgeleid 1,5 t; vastgezet = eigen waarde (`o2-scharnierdoos.ts:20`) | `parameters.uk` (`bouw.ts:916`) | ja |
| `parameters.g` | mm; afgeleid t + 1; vastgezet = eigen waarde (`o2-scharnierdoos.ts:21`) | `parameters.g` | ja |
| `segmenten.bak.schotHoogte` (hs) | als O1; melding `schot-raakt-deksel` als hs > Hi − p (`o2-scharnierdoos.ts:27`) | blijft `segmenten.bak.schotHoogte` | ja in de kern |
| `segmenten.bak.vakindeling` | standaard 2 vakken (`o2-scharnierdoos.ts:69`) | `modulair.ruimte.vakindeling` | **verhuist**; ontbreekt zij: de standaard 2 vakken invullen |
| `sluiting` | O2 leest het veld niet | blijft liggen, ongebruikt | **bestaat niet** in de basis scharnier |
| Papier per vlak | `bak.buiten`, `bak.binnen`, `schotten`, `kast.buiten`, `kast.binnen` (`o2-scharnierdoos.ts:48-53`); met sierpapier op de kast rekent de app zelf het vlak `kast.scharnieren` erbij (`kern/templates/index.ts:149-166`, voor elke template) | dezelfde sleutels (MA3) | ja |
| preset "speelkaarten" | gelijk aan de standaard; staat niet in `KAARTEN` (`o2-scharnierdoos.ts:70`) | – | n.v.t. |

### 2.4 Bakkentoren (met de preset D5)

Alle parameters blijven `parameters.<naam>`: de basis toren leest ze met dezelfde functie `torenMaten` (`kern/templates/bakkentoren.ts:54-101`; `kern/modulair/rompen.ts:26-31`).

| Invoer | Eenheid, grenzen | Plaats in het modulaire ontwerp | Eén op één? |
| --- | --- | --- | --- |
| `Ab`, `Db` | mm; verplicht en > 0 (`ontwerp.ts:52`; `bestand.ts:366-372`); standaard 117 (`bakkentoren.ts:314`) | zelfde | ja |
| `n` | aantal bakken; 2 … 12; daarbuiten zet de kern n op de grens, met de melding `lagen-grens` (`bakkentoren.ts:22`, `:64-65`, `:135`) | zelfde | ja |
| `H` | mm; ontbreekt = 160 (`bakkentoren.ts:89`) | zelfde | ja |
| `vast` | 0 = totale hoogte vast, 1 = bakhoogte vast (`bakkentoren.ts:71`) | zelfde | ja |
| `hb` | mm; ontbreekt = 30; melding `bak-te-laag` als hb − t < 20 (`bakkentoren.ts:86`, `:137`) | zelfde | ja |
| `bovenkant` | 0 = dak, 1 = deksel (D5) (`bakkentoren.ts:61`) | zelfde; `modulair.deksel` bestaat bij de toren niet (`basis.ts:21-22`) | ja |
| `scharnierhoek` | 0 = achter, 1 = voor (`bakkentoren.ts:62`) | zelfde | ja |
| `helft1` … `helftN` | 0 = A, 1 = B; ontbreekt = oneven A, even B (`bakkentoren.ts:31-35`) | zelfde | ja |
| `c`, `v`, `j` | mm; tellen alleen met status "vastgezet", anders 1 (`bakkentoren.ts:56-58`; `gemeen.ts:23-26`) | zelfde | ja |
| `meeOnder`, `meeBoven` | 0 of 1; ontbreekt = 1 (een bestand van 0.8.1 of ouder) (`bakkentoren.ts:75-76`) | zelfde | ja |
| `vo`, `vb` | mm ≥ 0; ontbreekt = 1 (`bakkentoren.ts:77-78`) | zelfde | ja |
| `hd` | mm; afgeleid 0,45 × H naar beneden op 1; ten hoogste H; melding onder 15 (`bakkentoren.ts:214-216`) | zelfde | ja |
| `sd` | mm; ontbreekt = 1,5 (`bakkentoren.ts:215`) | zelfde | ja |
| `segmenten.laagK.vakindeling` (K = 1 … n) | standaard één vak (`bakkentoren.ts:37`, `:193`) | K = 1: `modulair.ruimte.vakindeling`; K ≥ 2: `modulair.rompen.laagK.ruimte.vakindeling` (`boom.ts:390-397`) | **verhuist.** Ontbreekt zij: niets invullen (één vak is ook de standaard van een romp). |
| `segmenten.laagK.schotHoogte` | als O1 | blijft `segmenten.laagK.schotHoogte` (`bouw.ts:69`) | ja in de kern |
| `segmenten.laagK` met K > n | de Bakkentoren negeert ze; bij meer lagen gelden zij weer | K ≤ 12: kan in `modulair.rompen`, maar geeft dan de melding `romp-zonder-plaats` (`bouw.ts:332`; `rompen.ts:200-203`). K > 12: past niet in het schema van `rompen` (`bestand.ts:189`) | **nee: keuze nodig** (vraag 4) |
| `sluiting` (aantal: auto of getal, 0 = geen; `penLengte`; `lusPositie`; `posities`) | pen en lus, alleen met dak (`bakkentoren.ts:293`; `kern/bouwstenen/sluiting.ts:35-55`) | `sluiting` (zelfde veld; `basisOntwerp` geeft het door) | ja (TO3 vergelijkt `sluiting`) |
| `bakkenApart` en de lagen `bak1.buiten` … `bakN.binnen` | "Bekleed alle bakken" uit (`ontwerp.ts:281`; `toewijzing.ts:69-83`) | zelfde velden | ja volgens TO1 (regeldocument regel 3744); niet in de gevallen van de TO3-test: nog te meten |
| Papier per vlak | `helftA.buiten`, `helftB.buiten`, `bak.buiten`, `bak.binnen`, `helftA.binnen`, `helftB.binnen`, `scharnier`; met deksel ook `deksel.buiten`, `deksel.binnen` (`bakkentoren.ts:258`, `:271-272`, `:279`, `:285-286`, `:290`). De schotten van de toren hebben geen eigen vlak. | dezelfde sleutels (TO3: `bekleding` gelijk) | ja |
| **D5** (preset) | Ab = Db = 124, n = 2, `bovenkant` 1, `vast` 1, hb = 62 (`bakkentoren.ts:329`), met H = 160 uit de standaardinvoer en `meeOnder` 0, `meeBoven` 0, vo = vb = 1 (`bakkentoren.ts:316`; `kern/templates/index.ts:199`, `:210`) | zelfde parameters | ja (BT-e in de TO3-test is D5) |

---

## 3. De vrije modus en eigen onderdelen (EK4)

### 3.1 Waar de app weigert

| Wat | Bron |
| --- | --- |
| De enige weigering staat in de bediening: het gereedschap Vrij boetseren is grijs bij `template === "modulair"`, met de tekst `box.gr.vrijModulair`. | `ui/studio/Studio.svelte:937` (en `:988`) |
| De tekst: "Niet bij een modulaire doos: een module volgt de maat van haar cel". | `src/i18n/nl.json:2941`; `src/i18n/en.json:2941` |
| De kern en het schema weigeren niets: een bestand met `template: "modulair"` en `modus: "vrij"` of `onderdelen` leest zonder fout. | `kern/bestand.ts:243`, `:358`; geen controle in `:363-373` |
| In de vrije modus is elk ander gereedschap grijs. In een modulaire doos is ook Vrij boetseren zelf grijs. Een modulair ontwerp met `modus: "vrij"` kan de gebruiker dus niet meer verlaten met het gereedschap. | `ui/studio/Studio.svelte:935-937` |

Het plan 0.9.7 (3.4) zegt "de app weigert haar". Dat klopt voor de bediening, niet voor de kern. Zet de omzetfunctie een bestand in de vrije modus toch om, dan zit de gebruiker vast.

### 3.2 Welke velden het laten zien

| Veld | Betekenis | Bron |
| --- | --- | --- |
| `modus: "vrij"` | het ontwerp staat in Vrij boetseren | `kern/ontwerp.ts:254`; gezet in `ui/studio/Studio.svelte:243` |
| `wijzigingslog` (niet leeg) | open handelingen van Vrij boetseren; bestaat alleen zolang de modus vrij is (bij verlaten gewist) | `Studio.svelte:244`, `:250-252`; `kern/vrij/vertaal.ts:363-364`, `:371-372` |
| `onderdelen` (ten minste één sleutel) | eigen onderdelen: status `uitzondering` (eigen maat), `vrij` (verplaatst of nieuw) of `verwijderd`. Zij blijven bestaan ná de vrije modus. | `kern/ontwerp.ts:164-173`; `kern/vrij/vertaal.ts:356-357`, `:483-487` |
| `sluiting` | O1 en O2 lezen het veld niet. De Bakkentoren leest het (pen en lus), en de basis toren leest het op dezelfde manier. | `kern/templates/bakkentoren.ts:293` |

### 3.3 Voorstel voor de voorwaarde (EK4)

> Een bestand met de template `o1`, `o2` of `bakkentoren` **houdt de oude template** als ten minste één van deze drie waar is:
> 1. `modus` is `"vrij"`;
> 2. `wijzigingslog` bestaat en heeft ten minste één regel;
> 3. `onderdelen` bestaat en heeft ten minste één sleutel (welke status ook).
>
> In elk ander geval wordt het bestand omgezet. Het veld `sluiting` telt niet mee: bij O1 en O2 doet het niets, bij de Bakkentoren gaat het één op één over.
>
> Een bestand dat de oude template houdt, verandert niet: niet bij het openen en niet bij het opslaan. Een nieuw ontwerp vanuit het menu is altijd modulair.

De voorwaarde kijkt alleen naar velden van het bestand. Zij is daardoor een zuivere functie zonder rekenwerk.

Drie punten bij deze voorwaarde (toegevoegd bij het nakijken; zij volgen uit het voorstel, niet uit de code):

- De voorwaarde geldt bij elk openen opnieuw. Een bestand dat de oude template hield, wordt bij een volgend openen wél omgezet als de gebruiker intussen de vrije modus heeft verlaten zonder eigen onderdelen en het zo heeft opgeslagen.
- Een omgezet bestand en een nieuw ontwerp van deze vijf kaarten kunnen niet meer naar Vrij boetseren (`ui/studio/Studio.svelte:937`). Dat is wat het plan 0.9.7 (3.4) zegt: "Na het omzetten verliest de gebruiker deze functie op die kaarten."
- Niet beslist in het plan: is de oude template die zo'n bestand houdt, `herzien` (nieuwe beelden) of niet? Zie vraag 7.

Over "een eigen sluiting": dat is geen reden om de oude template te houden (zie 3.2). Het staat toch als vraag 1, omdat de overdracht (3.7, vraag 4) het noemt.

---

## 4. Wat de ene kan en de andere niet

### 4.1 De oude template kan het, de modulaire basis niet (of anders)

| Nr. | Wat | Oude template | Modulaire doos | Soort |
| --- | --- | --- | --- | --- |
| 1 | Vrij boetseren, eigen onderdelen | O1, O2, Bakkentoren: ja | grijs (`ui/studio/Studio.svelte:937`) | functie; EK4 |
| 2 | Schakelaar "Heeft deksel" als parameter | `o1-vakkenbak.ts:83`; getoond als schakelaar (`ui/studio/Eigenschappen.svelte:267-270`) | het veld `modulair.deksel`; `MODULAIR` heeft geen schakelaars (`bouw.ts:911-921`) | ander veld |
| 3 | Het gereedschap en het paneel Deellijn bij de Bakkentoren | `ui/studio/Studio.svelte:928`, `:939`; `ui/studio/Eigenschappen.svelte:78`, `:374`, `:529` | niet bij `modulair`. De scharnierhoek staat wel in het paneel Bakken (`ui/Bakkentorenpaneel.svelte:113-117`). | bediening (stap D) |
| 4 | "Naar alle lagen" (de vakindeling van één bak kopiëren) | `ui/Bakkentorenpaneel.svelte:70-75`, `:159-161` | vervalt (`:159`: alleen als `!inModulair`) | bediening |
| 5 | hs vastzetten in Eigenschappen | schrijft `segmenten.<id>.schotHoogte` voor elk segment van de template (`ui/studio/Eigenschappen.svelte:129-131`) | `MODULAIR.segmenten` is leeg (`bouw.ts:918`): de lus schrijft niets. Een vastgezette hs uit een oud bestand telt wel in de kern, maar lijkt in de app niet meer te wijzigen. **Uit de code gelezen, niet in de app geprobeerd.** | bediening; mogelijk een fout |
| 6 | De notitie over de diagonaal in de stap "helft A bouwen" | alleen als `r.template === "bakkentoren"` (`kern/instructie/stappen.ts:760`; tekst `src/i18n/nl.json:669`) | vervalt bij de toren (het resultaat heeft `template: "modulair"`) | een zin; vraag 5 |
| 7 | De naam van de kaart op het voorblad van de PDF, in de lijst Ontwerpen en in het venster Info | "Vakkenbak", "Pennenbak", "Scharnierdoos", "Bakkentoren – diagonaal open", "Bakkentoren – vierkant open" (`kern/templates/index.ts:298-308`; `src/i18n/nl.json:195-196`, `:201`, `:513`, `:515`) | "Modulaire doos" (`index.ts:303`; `nl.json:857`). Gebruikt in `src/boxbuilder/pdf/handleiding.ts:381`, `ui/hoofdmenu/OntwerpenTab.svelte:26`, `ui/studio/Studio.svelte:1815`. | naam; hoofdstuk 7 |
| 8 | Het woord bij Ab en Db | de Bakkentoren is een kast: "breedte" (`ui/begrippen.ts:81`, `:302-305`) | `modulair` staat niet in `KASTEN`: "lengte" | een woord (stap D, E) |
| 9 | Het segment "bak" is direct gekozen bij een nieuw ontwerp | alleen bij `o1` (`ui/studio/Studio.svelte:824`) | niet | bediening |
| 10 | De dikte t in het paneel Bakken | `ui/Bakkentorenpaneel.svelte:190-193` | staat bij Materiaal (`:190`: alleen als `!inModulair`) | bediening |
| 11 | De oude beelden en zinnen van de handleiding | `herzien` is uit (`kern/herzien.ts:8-9`) | `herzien` is aan voor `modulair`. Dit is wat OZ3 wil. | bedoeld |
| 12 | De naam van hd bij O1 met deksel (toegevoegd bij het nakijken) | "Hoogte deksel hd" (`src/i18n/nl.json:814`, de sleutel `param.o1.hd`) | "Wandhoogte deksel hd" (`nl.json:21`): `paramNaam` zoekt `param.<template>.<naam>` en er is geen `param.modulair.hd` (`ui/namen.ts:114-117`). Niet in de app bekeken. | een naam (stap D, E) |
| 13 | De namen van de delen A, B, C, F, G, H van de toren in de bediening (toegevoegd) | "Bodem bak", "Lange wand bak", "Korte wand bak", "Bodem deksel", "Lange wand deksel", "Korte wand deksel" (`nl.json:524-529`, `deel.bakkentoren.*`) | `kartonNaam` zoekt bij `modulair` eerst `deel.modulair.<code>`, dan `deel.<code>`, en pas daarna `deel.bakkentoren.<code>` (`ui/namen.ts:38`): A, B, C, F, G, H krijgen "Bodem", "Lange wand", "Korte wand", "Dekselplaat", "Lange dekselwand", "Korte dekselwand" (`nl.json:36-43`). WL, WK en DD houden hun naam (geen `deel.WL` in `nl.json`). De handleiding zoekt wel eerst bij de Bakkentoren (`src/boxbuilder/teken/rompnamen.ts:63`). `ui/Templateresultaat.svelte:27-33` heeft die terugval niet. **Uit de code gelezen; niet bevestigd in de app.** | namen (stap D, E) |
| 14 | Het begrip (woord, groep, pictogram) van n, c, v, hd, `meeOnder`, `meeBoven` van de toren (toegevoegd) | eigen regels `n@bakkentoren` … `sd@bakkentoren` (`ui/begrippen.ts:237-249`) | alleen Ab, Db, H, hb, vo, vb en sd hebben een regel `@modulair` (`ui/begrippen.ts:251-257`). n valt terug op de regel van de lades (`:186`), c op die van de dekselbak (`:194`), hd op `:196`; v, `meeOnder` en `meeBoven` hebben geen regel. Wat de gebruiker daarvan ziet: niet nagegaan (geldt nu al voor de kaart "Toren met lade en klep"). | bediening (stap D) |

### 4.2 De modulaire doos doet iets wat de oude template niet doet

| Nr. | Wat | Bron | Gevolg voor een oud bestand |
| --- | --- | --- | --- |
| 1 | **Een extra melding `kader-vak`** als een zijde van een vak kleiner is dan vmin (MA8 b). De oude template geeft al `vak-te-klein`; de modulaire doos geeft beide. | `kern/modulair/kaders.ts:96`; `kern/modulair/bouw.ts:367`, `:387`; oud: `kern/templates/gemeen.ts:68-70`; teksten `src/i18n/nl.json:228`, `:1033` | de meldingen zijn niet gelijk; de maten en de stuklijst wel. Geldt ook per bak van de toren (`bouw.ts:294-298`). Geen grens wordt ruimer (G16). |
| 2 | Het resultaat heeft `template: "modulair"` en het veld `modulair` (de cellen). | `bouw.ts:337`, `:391` | de referenties krijgen een ander veld `template` (MA3 haalt het er in de test af: `tests/h27-modulair.test.ts:92-97`) |
| 3 | De vakindeling wijzigen loopt door `pasToe` en kan geweigerd worden op de kaders. | `kern/modulair/plaats.ts:88-93`; `ui/Vakkenpaneel.svelte:46-56` | bediening. Welke bewerkingen anders uitvallen: niet nagegaan. |
| 4 | Keuzes van de toren (dak of deksel, scharnierhoek, helft) kunnen geweigerd worden als er iets in een bak staat (TO2). | `kern/modulair/toren.ts:418-432`; `ui/Bakkentorenpaneel.svelte:32-46` | geen, zolang de bakken leeg zijn of alleen vakken hebben |
| 5 | Het vlak `schotten` heet `schotten.bak` zodra een losse bak eigen schotten heeft. | `bouw.ts:439`, `:445` | niet bij het omzetten zelf; pas als de gebruiker later een losse bak met schotten plaatst. Of het papier dan meegaat: niet nagegaan. |
| 6 | Een torenbak met inhoud (module, dek, meer niveaus) bouwt de motor zelf, met eigen codes (A → AT1) en genummerde vlakken. | `kern/modulair/toren.ts:150`, `:159-166`; `kern/templates/bakkentoren.ts:260-273` | niet bij het omzetten: een bak met alleen vakken bouwt de Bakkentoren (TO3) |
| 7 | Nieuwe mogelijkheden: niveaus, losse bakken, lades, kleppen, deurtjes, inzetten; de klepstop (scharnier), de acrylspiegel en de vulling (deksel), voetjes (niet bij de toren), wisselen van basis. | `boom.ts:384-409`; `basis.ts:117-124`; `kern/modulair/toren.ts:357-408` | – |

### 4.3 Grenzen van parameters

| Punt | Uitkomst | Bron |
| --- | --- | --- |
| Het schema | Voor en na gelijk: elke parameter ≥ 0; de invoer verplicht en > 0. De omzetting komt ná het schema: geen bestand wordt erdoor geweigerd. | `kern/bestand.ts:261`, `:363-372` |
| Li, Wi, Hi | Geen bovengrens en geen ondergrens boven 0, in beide. | `bestand.ts:363-372` |
| n van de toren | 2 … 12 in beide: dezelfde code. | `kern/templates/bakkentoren.ts:22`, `:64-65`; `ui/Bakkentorenpaneel.svelte:91` |
| vmin | De enige kader die een doos zonder modules raakt: de extra melding van 4.2 nr. 1. De andere kaders vragen een module, een dek, een deurtje of meer niveaus (de hoogte van een niveau alleen bij meer dan één niveau). | `kern/modulair/kaders.ts:96`, `:101` |
| Conclusie | Een oud bestand met een waarde "buiten de kaders" verliest geen maat en geen deel. Het kan één melding meer krijgen. | – |

### 4.4 De andere punten van de opdracht

| Punt | Uitkomst |
| --- | --- |
| Papiersleutels per vlak | Blijven gelijk (2.2–2.4). Uitzondering later: 4.2 nr. 5 en 6. |
| De deellijn | De toren heeft een vaste diagonaal; de keuze is alleen de scharnierhoek (`ui/Deellijnpaneel.svelte:77-79`). De parameter blijft. Het gereedschap en het paneel Deellijn vervallen (4.1 nr. 3). De spleet j heeft geen veld in het paneel Bakken (`ui/Bakkentorenpaneel.svelte:188-211`); zij komt alleen uit het bestand. |
| De sluiting | O1 en O2: geen. Bakkentoren: pen en lus bij een dak, één op één (2.4). |
| Het aantal bakken | 2 … 12, gelijk. Lagen boven n: vraag 4. |
| Het dak en D5 | De parameter `bovenkant`; gelijk. `modulair.deksel` bestaat bij de toren niet (`basis.ts:124`). |
| De vakindeling per bak | Verhuist naar de romp van die bak (2.4). |
| De methode van de schotten | Het veld `methode` (doorlopend of kruis) zit in de vakindeling en verhuist mee. De terugval "kruis is niet regelmatig → doorlopend, met de melding" staat in de oude template en blijft (`kern/templates/gemeen.ts:62-66`). MA3 test kruis alleen bij O2 (`tests/h27-modulair.test.ts:69`). |

---

## 5. De bestanden in `tests/fixtures/`

Geteld met zoeken op `"template": "o1"`, `"o2"`, `"bakkentoren"` en `"o5"` in alle submappen (115 bestanden). **Het getal 11 van het plan klopt.**

Nageteld door de nakijker met een eigen telling per bestand: 115 bestanden in 12 submappen = 75 `.boxbuilder`, 30 `.svg`, 10 `.json`. Van de 75: 2 o1, 5 o2, 4 bakkentoren, 2 o5, 27 modulair, 35 andere. Buiten `tests/fixtures/` staat geen `.boxbuilder`-bestand in de kloon. In heel `tests/fixtures/` heeft één bestand `modus: "vrij"`, `onderdelen`, `wijzigingslog` of `sluiting`: `tests/fixtures/0.6/Clamshell met lade_vrij.boxbuilder` (template o3). Geen van de 11.

| Nr. | Pad | Template | Preset | Vrije modus | Eigen onderdelen | Eigen sluiting | Bijzonder |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `tests/fixtures/0.4/o1.boxbuilder` | o1 | geen (standaard 225 × 150 × 35, 3 + 3) | nee | nee | nee | `segmenten.bak` staat in het bestand |
| 2 | `tests/fixtures/0.4/o1-buitenBinnen.boxbuilder` | o1 | geen | nee | nee | nee | zelfde invoer als 1 |
| 3 | `tests/fixtures/0.4/o2.boxbuilder` | o2 | geen (standaard 135 × 92,5 × 24, 2 vakken) | nee | nee | nee | kast in linnen |
| 4 | `tests/fixtures/0.4/o2-buitenBinnen.boxbuilder` | o2 | geen | nee | nee | nee | kast in sierpapier (p1) |
| 5 | `tests/fixtures/0.4/o2-linnenBinnen.boxbuilder` | o2 | geen | nee | nee | nee | – |
| 6 | `tests/fixtures/0.4/o2-en-eigen.boxbuilder` | o2 | geen | nee | nee | nee | taal en; een eigen papiersoort p9 op `bak.binnen`. "Eigen" in de naam is het papier, geen eigen onderdeel. |
| 7 | `tests/fixtures/0.8/scharnierdoos-li150.boxbuilder` | o2 | geen (Li = 150) | nee | nee | nee | het vaste palet (5 soorten) |
| 8 | `tests/fixtures/0.4/bakkentoren.boxbuilder` | bakkentoren | D1 (Ab = Db = 117, n = 5, H = 160) | nee | nee | nee | geen `segmenten`; geen `meeOnder`, `meeBoven`, `vo`, `vb` (het gedrag van vóór 0.8.2) |
| 9 | `tests/fixtures/0.4/bakkentoren-buitenBinnen.boxbuilder` | bakkentoren | D1 | nee | nee | nee | `scharnier` in sierpapier (p1) |
| 10 | `tests/fixtures/0.4/bakkentoren-linnenBinnen.boxbuilder` | bakkentoren | D1 | nee | nee | nee | – |
| 11 | `tests/fixtures/0.8/bakkentoren-3-lagen-bak1-sier2.boxbuilder` | bakkentoren | geen (n = 3) | nee | nee | nee | `bakkenApart: true`; `bak1.binnen` in p3 |

Met de template `o5` (blijft een eigen template, EK3): `tests/fixtures/0.4/o5.boxbuilder` en `tests/fixtures/0.4/o5-buitenBinnen.boxbuilder` (elk Bi 160, D 125, n 3, Hk 42; parametrisch, geen onderdelen, geen sluiting).

**Wat ontbreekt in de 11 bestanden** (alle 11: `modus: "parametrisch"`, geen `onderdelen`, geen `wijzigingslog`, geen `sluiting`):

- geen Pennenbak en geen D5;
- geen O1 met deksel;
- geen bestand zonder `segmenten.bak` bij O1 of O2 (de standaard van de template);
- geen toren met een vakindeling per laag, een omgewisselde helft, de scharnierhoek voor, `vast` = 1, of eigen c, v, j, vo, vb;
- geen vrije modus en geen eigen onderdelen (de voorwaarde van EK4).

De overdracht (3.2) stelt drie kleine bestanden voor de vrije modus voor. Voorstel: maak in stap C ook bestanden voor de eerste vier punten, geschreven met de code van 0.9.6.

---

## 6. De omzetfunctie: waar en wat niet mag veranderen

### 6.1 Voorstel

| Punt | Voorstel | Bron of reden |
| --- | --- | --- |
| Plaats | Eén nieuw bestand in de kern, bijvoorbeeld `kern/modulair/omzetten.ts`, met twee zuivere functies: `houdtOudeTemplate(o)` (de voorwaarde van 3.3) en `zetOm(o)` (geeft hetzelfde object terug als er niets om te zetten is). | geen DOM, geen bijwerking (CLAUDE.md) |
| Wat `zetOm` doet | (1) `template: "modulair"`, `modulair.basis` uit de oude template. (2) De vakindeling naar de boom; bij O1 en O2 de standaard van de template als zij ontbreekt. (3) O1: `parameters.deksel` = 1 → `modulair.deksel: true`; de parameter gaat weg. (4) Toren: laag 1 naar `modulair.ruimte`, laag 2 … n naar `modulair.rompen`; een laag met één vak krijgt geen regel. (5) Al het andere blijft. | hoofdstuk 1 en 2 |
| Bij het openen | In `leesOntwerp`, ná het schema en ná `migreerBekleding`. | `kern/bestand.ts:472-480` |
| Bij een nieuw ontwerp | In `openTemplate`, direct na `nieuwOntwerpVan`. | `ui/BoxApp.svelte:51-58` |
| De kaart in het menu | `modelVanKaart` blijft `nieuwOntwerpVan` zonder omzetten gebruiken: de blokken zijn gelijk (MA3, TO3). | `ui/hoofdmenu/modellen.ts:14-22` |
| Geen kringverwijzing | `bestand.ts` haalt de templates al binnen via `bekleding/toewijzing.ts`. | `kern/bestand.ts:5`; `kern/bekleding/toewijzing.ts:4` |
| De lijst Ontwerpen | Leest elke regel met `leesOntwerp`: daar werkt de omzetting vanzelf. | `ui/hoofdmenu/ontwerpen.svelte.ts:56-59` |

### 6.2 Wat niet mag veranderen

| Punt | Reden |
| --- | --- |
| `nieuwOntwerpVan("o1")`, `("o1", …, "pennenbak")`, `("o2")`, `("bakkentoren")`, `("bakkentoren", …, "d5")` geven wat zij gaven (`kern/templates/index.ts:193-230`). | Tests die daar letterlijk op bouwen: **109 regels in 49 testbestanden** (o1: 48 regels in 26 bestanden; o2: 33 in 22; bakkentoren: 28 in 16). Daarbovenop 20 testbestanden die over `KAARTEN` lopen. In totaal gebruiken 104 testbestanden `nieuwOntwerpVan` (416 regels). Geteld met zoeken, ruwweg. |
| De templates `O1`, `O2` en `BAKKENTOREN` zelf, en hun regels in `TEMPLATE_INFO`. | De modulaire basissen rekenen ermee (`kern/modulair/bouw.ts:49-50`); EK4: bestanden in de vrije modus houden ze. |
| De regels van `KAARTEN` voor deze vijf kaarten. | hoofdstuk 7 |
| `leesOntwerp` voor elk ander bestand. | G21 |
| De schemaversie (2). | `kern/ontwerp.ts:309` |

**Let op.** 68 testbestanden gebruiken `leesOntwerp`. Tests die een bestand van O1, O2 of de Bakkentoren lezen en daarna `template === "o1"` of de oude stappen verwachten, worden rood zodra `leesOntwerp` omzet (gezien: `tests/h16-palet.test.ts:74`, `tests/h20-terminologie.test.ts:17`, `tests/helpers/kaarten-08.ts`, `tests/helpers/composities.ts`). De volledige lijst is niet gemaakt.

**Toegevoegd bij het nakijken.** De getallen hierboven zijn nageteld en kloppen (109 regels in 49 bestanden; 416 aanroepen in 104 bestanden; `KAARTEN` in 20; `leesOntwerp` in 68). Twee groepen ontbreken in die telling:

- 79 regels in 50 testbestanden roepen `nieuwOntwerpVan` aan met een variabele (een lus over een lijst templates, bijvoorbeeld `tests/h15-handleiding.test.ts:15`, `tests/h20-onderdelen.test.ts:13`). Hoeveel daarvan o1, o2 of bakkentoren raken: niet geteld. Zij blijven groen zolang `nieuwOntwerpVan` niet verandert.
- De Playwright-tests in `tests/ui/` (66 bestanden; `playwright.config.ts:17`) openen een kaart via het menu, dus via `openTemplate`. 25 van die bestanden noemen een van de vijf kaarten (geteld met zoeken op de sleutels en de namen; ruwweg). Na het omzetten krijgen zij een modulair ontwerp: andere panelen (4.1 nr. 3, 4, 10), andere namen (4.1 nr. 7, 12, 13). Voorbeelden: `tests/ui/penseel-zijden.spec.ts:29-30`, `tests/ui/analyse-081-export.spec.ts:12`, `:15`, `tests/ui/aantal-velden.spec.ts:23`. Welke rood worden: niet nagegaan (niets gedraaid).

De enige plaatsen in `src/` waar een ontwerp de app binnenkomt, zijn `leesOntwerp` (aangeroepen in `ui/studio/Studio.svelte:593` en `ui/hoofdmenu/ontwerpen.svelte.ts:57`) en `nieuwOntwerpVan` (in `ui/BoxApp.svelte:54`, `ui/hoofdmenu/modellen.ts:19`, de voorbeelden van de modulaire doos en `src/koppeling/boekdoos.ts:28-35`, die geen o1, o2 of bakkentoren maakt). Twee aanroepen van `zetOm` zijn dus genoeg.

---

## 7. De naam en de plaats in het menu (OZ1)

**De plaats.** Het menu leest `KAARTEN` en kiest de groep op de sleutel `template` of `template-preset` (`ui/hoofdmenu/groepen.ts:4`, `:12`, `:21-25`). Blijven de regels `o1`, `o1-pennenbak`, `o2`, `bakkentoren` en `bakkentoren-d5` staan (`kern/templates/index.ts:235-237`, `:247-248`), dan houdt elke kaart haar plaats (Dozen, Kasten en lades), haar naam op de kaart en haar plaatje. Wordt een kaart een preset van `modulair`, dan verhuist zij naar de groep Modulair (`groepen.ts:15`, `:24`) en heet haar sleutel anders.

**De naam van het ontwerp.** `kaartNaam` geeft voor elk modulair ontwerp `template.modulair` = "Modulaire doos" (`index.ts:302-303`). Na het omzetten staat dat op het voorblad van de PDF, in de lijst Ontwerpen en in het venster Info (4.1 nr. 7). Het bestand bewaart de oude template niet. Er zijn twee manieren:

| | Manier | Gevolg |
| --- | --- | --- |
| a | Een nieuw, optioneel veld in het ontwerp, bijvoorbeeld `kaart: "o1" \| "o2" \| "bakkentoren"`, gezet door `zetOm`. `kaartNaam` leest het en kiest de preset zoals nu (Pennenbak: Li, Wi en Hi gelijk aan de preset, `index.ts:304-307`; D5: `bovenkant` = 1, `index.ts:301`). | Geen modulaire referentie verandert. G21 staat een optioneel veld toe. De overdracht (3.2) stelde "geen nieuw veld" voor. |
| b | Geen veld. `kaartNaam` leidt de naam af uit de basis, zolang de doos geen inhoud heeft. | Ook de kaart "Lege basisdoos" (basis bak, één vak) heet dan "Vakkenbak" op haar voorblad: een modulaire uitvoer verandert (laag 3 van de overdracht 3.1). |

Toegevoegd bij het nakijken:

- Een nieuw veld moet ook in het schema (`kern/bestand.ts:239-362`). Staat het er niet, dan valt het bij het lezen weg met de melding `onbekend-veld` (`kern/bestand.ts:477-478`, G21). Een app van 0.9.6 die een omgezette Vakkenbak of Scharnierdoos opent (zij kent de basis bak en scharnier), laat het veld `kaart` vallen met die melding.
- De titel van de PDF is `ontwerp.naam`, niet `kaartNaam` (`src/boxbuilder/pdf/handleiding.ts:381`: `kaartNaam` is een los argument van het voorblad). Een nieuw ontwerp uit het menu krijgt als `naam` de naam van de kaart (`ui/BoxApp.svelte:54`), zonder naam de id van de template (`kern/templates/index.ts:203`; de fixtures heten "o1", "o2", "bakkentoren"). De naam van het ontwerp blijft bij het omzetten dus staan; alleen de regel "kaart" op het voorblad, in de lijst Ontwerpen en in het venster Info wordt "Modulaire doos".

**Voorstel voor de regel (OZ1):**

> De kaarten Vakkenbak, Pennenbak, Scharnierdoos, Bakkentoren – diagonaal open en Bakkentoren – vierkant open houden hun regel in `KAARTEN`: dezelfde template, dezelfde preset, dezelfde naam, dezelfde plaats in het menu. Het menu maakt het ontwerp met `nieuwOntwerpVan` en zet het daarna om (`zetOm`). Het omgezette ontwerp onthoudt zijn kaart (het veld `kaart`). `kaartNaam` geeft voor zo'n ontwerp de naam van de kaart zolang de doos geen inhoud heeft (geen module, dek, deurtje, eigen ruimte, vrij gat of tweede niveau), en daarna `template.modulair`.

De laatste zin volgt de bestaande regel "een modulaire doos is geen kaart meer zodra de boom verandert" (`index.ts:302`). Zie vraag 2.

---

## 8. Opslaan is eenrichting: bevestigd

| Feit | Bron |
| --- | --- |
| `schrijfOntwerp` schrijft het ontwerp zoals het in het geheugen staat: na het omzetten met `template: "modulair"` en de boom. | `kern/bestand.ts:503-505` |
| Het schema leest `template` uit de vaste lijst. Een app die "modulair" niet kent, weigert het bestand (`onbekende-waarde`). Volgens het commentaar bestaat "modulair" sinds 0.8.5. | `kern/bestand.ts:242`, `:401-402`; `kern/ontwerp.ts:35-36` |
| Een app die "modulair" wel kent, opent het bestand als modulaire doos, nooit als O1. De vakindeling staat dan in de boom, niet meer in `segmenten`. | `kern/bestand.ts:339`; hoofdstuk 1 |
| De basis `toren` bestaat volgens het commentaar sinds 0.9.6. Een oudere app weigert een omgezette Bakkentoren op het veld `basis`. | `kern/modulair/boom.ts:385-386`; `kern/bestand.ts:195` |
| Het openen zelf verandert het bestand op schijf niet. De app onthoudt de tekst van het omgezette ontwerp als "bewaard"; pas bij opslaan wordt het bestand overschreven. | `ui/BoxApp.svelte:66-70` |
| Een bestand dat de oude template houdt (EK4), wordt ongewijzigd teruggeschreven. | volgt uit 3.3 |

**Conclusie:** na één keer opslaan opent geen oudere versie van Bound het bestand nog als Vakkenbak, Scharnierdoos of Bakkentoren. De code van die oudere versies zelf is niet gelezen.

---

## 9. Afwijkingen in de documenten

| Nr. | Document | Wat er staat | Wat de code zegt |
| --- | --- | --- | --- |
| 1 | Plan 0.9.7, 3.4 | "De app weigert haar" (de vrije modus bij een modulaire doos). | Alleen de bediening maakt het gereedschap grijs (`ui/studio/Studio.svelte:937`). De kern en het schema weigeren niets (3.1). |
| 2 | Overdracht 3.2 | "Omzetten is: het ontwerp krijgt `template: "modulair"` en een boom." | Niet genoeg: de vakindeling en de schakelaar Deksel moeten verhuizen, en de standaard-vakindeling van O1 (3 + 3) en O2 (2) moet ingevuld worden (`kern/modulair/bouw.ts:72-78`). |
| 3 | Regeldocument 27.2, MA3 (regel 2715) | Gelijk: kartonstuklijst, bekledingsvlakken, stappenlijst. | De meldingen zijn niet altijd gelijk: de extra `kader-vak` (4.2 nr. 1). MA3 zegt niets over meldingen. |
| 4 | Regeldocument 27.31, TO3 (regel 3746) | "De kaart Bakkentoren verandert niet (G22)" en "de Bakkentoren [is] niet [herzien] tot ronde 0.9.6". | Geldt na deze ronde niet meer; de nieuwe regel (27.33) moet dat zeggen. |
| 5 | Bouwplan 0.9, 6.6, OZ1 (regel 323) | Noemt O5; noemt de Pennenbak en D5 niet. | EK3: O5 blijft een eigen template. De Pennenbak en D5 zijn presets van `o1` en `bakkentoren` (`kern/templates/index.ts:236`, `:248`) en gaan vanzelf mee. |
| 6 | Bouwplan 0.9, OZ2 (regel 324) | "Een bestand van zo'n template opent als een modulair ontwerp." | Met EK4 niet elk bestand: de voorwaarde van 3.3. |
| 7 | Overdracht 3.2 | "Geen bestand van die templates in `tests/fixtures/` heeft de vrije modus, eigen `onderdelen` of een eigen `sluiting`." | Klopt (hoofdstuk 5). |
| 8 | Regeldocument 17.2 (regels 1541-1553) | De tabel van de invoer noemt vo, vb, `meeOnder`, `meeBoven`, hd en sd niet. | TO1 (regel 3744) en de code noemen ze wel (`kern/templates/bakkentoren.ts:75-78`, `:214-215`). 17.3 is niet gelezen: mogelijk staan zij daar. |

---

## 10. Vragen voor STOP 1

| Nr. | Vraag | Voorstel (a) | Andere keuze (b) |
| --- | --- | --- | --- |
| 1 | Wanneer houdt een oud bestand de oude template (EK4)? | Bij `modus: "vrij"`, een niet-leeg `wijzigingslog` of ten minste één eigen onderdeel. De sluiting telt niet. | Ook een Bakkentoren met een eigen sluiting houdt de oude template. |
| 2 | Welke naam toont de app na het omzetten? | Een optioneel veld `kaart` in het bestand; de naam van de kaart zolang de doos geen inhoud heeft, daarna "Modulaire doos". | Geen veld: de naam volgt uit de basis. De "Lege basisdoos" heet dan ook "Vakkenbak" op haar voorblad. |
| 3 | Komt er een melding bij het openen van een omgezet bestand? | Ja, één regel: het ontwerp is nu een modulaire doos; na opslaan opent een oudere versie van Bound het niet meer. | Geen melding (de maten en de stuklijst zijn gelijk). |
| 4 | Een Bakkentoren-bestand met een vakindeling voor een laag boven n. | Zij blijft in `segmenten` staan: geen nieuwe melding. Bij meer lagen komt zij niet vanzelf terug. | Zij gaat naar `rompen` (tot laag 12): zij komt terug bij meer lagen, maar het bestand opent met de melding "De bak … bestaat niet meer". |
| 5 | De notitie over de diagonaal (4.1 nr. 6). | Zij geldt ook voor de basis toren. De referentie van de kaart "Toren met lade en klep" verandert dan, met naam en reden. | Zij vervalt bij de omgezette Bakkentoren. |
| 6 | De extra melding `kader-vak` (4.2 nr. 1). | Zij blijft: een oud bestand met een te smal vak krijgt twee meldingen. Geen controle minder (G16). | De oude melding `vak-te-klein` vervalt bij een modulaire doos (dat is een controle minder in de tekst, niet in de toets). |
| 7 | (toegevoegd bij het nakijken) Een bestand dat de oude template houdt (EK4): krijgt het de nieuwe beelden (`herzien`) of de oude? | De oude templates o1, o2 en bakkentoren blijven buiten `HERZIEN`: zo'n bestand en de 109 testregels die op `nieuwOntwerpVan("o1" …)` bouwen, houden hun beelden en referenties. | Ook o1, o2 en bakkentoren gaan in `HERZIEN`: één soort beelden, maar de referenties van die tests veranderen en de beeldcontroles moeten ook daar 0 fouten geven (HZ5n). |

---

## 11. Niet nagegaan

- Geen test en geen berekening gedraaid. De gelijkheid van de 11 bestanden na het omzetten is niet gemeten.
- De Pennenbak (`vastMm`), een O1 of O2 met een vastgezette hs, een toren met `bakkenApart`, een omgewisselde helft, de scharnierhoek voor of eigen c, v, j, vo, vb: niet in de gevallen van MA3 en TO3.
- Of een eigen onderdeel in een modulair ontwerp in elke uitvoer goed uitkomt (de kern leest het; de handleiding is niet gelezen).
- hs vastzetten in een modulaire doos (4.1 nr. 5): alleen uit de code gelezen.
- Welke bewerkingen van het paneel Vakken in een modulaire doos anders uitvallen.
- Of het papier van `schotten` meegaat naar `schotten.bak` (4.2 nr. 5).
- De code van versies vóór 0.9.6 (hoofdstuk 8 steunt op het commentaar in de huidige code).
- Of de naam van de kaart in de referenties van de PDF's staat (in `tests/referenties/modulair-leeg.json` en `modulair-toren.json` staat "Modulaire doos" niet).
- De volledige lijst van tests die rood worden als `leesOntwerp` omzet.
- De volledige lijst van plaatsen die op `modulair` kijken: dat is punt (1) van stap B, een ander rapport. Hier staan alleen de plaatsen die de invoer raken.
- De namen van 4.1 nr. 12, 13 en 14 (hd, de delen van de toren, de begrippen): uit de code gelezen, niet in de app of in een uitvoer bekeken.
- Een vastgezette hs samen met een module in dezelfde doos: de cellen rekenen hs met de formule (`kern/modulair/cellen.ts:612`, `:828`, `:1200`); of dat botst met een vastgezette hs uit een oud bestand, is niet nagegaan.
- Of de maat van een vak in `kader-vak` (`kern/modulair/kaders.ts:96`: `min(v.b, v.h)`) precies dezelfde is als in `vak-te-klein` (`kern/bouwstenen/vakindeling.ts:113-115`: `min(v, rij.maat)`): niet bevestigd. Is zij anders, dan kan een bestand `kader-vak` krijgen zonder `vak-te-klein` of omgekeerd.
- Welke van de 25 Playwright-bestanden en van de 50 testbestanden met een lus rood worden.
- Regeldocument H12 en H13 zijn niet gelezen; H11.6 en 17.3 alleen met zoeken. De tabel "Open" van `docs/status/0.9.6-vormen.md` is voor dit rapport niet gelezen.

---

## Nagekeken

Door een onafhankelijke nakijker, 25 december 2026. Alleen gelezen; niets gedraaid (SD3).

**Wat is gecontroleerd** (elk in de code of het document opgezocht, met de genoemde regel):

- Hoofdstuk 1: `basis.ts:117`, `:119`, `:124`, `:143`; `bouw.ts:63-82` (het weghalen van `deksel`, het overschrijven van de vakindeling, de lagen van de toren); `rompen.ts:26-31`, `:95-98`, `:200-203`; `bouw.ts:337`, `:391`, `:442`; de vijf gevallen van MA3 (`tests/h27-modulair.test.ts:63-98`) en de drie van TO3 (`tests/h27-096-toren.test.ts:97-110`, `tests/h27-096-handleiding.test.ts:69-75`).
- Hoofdstuk 2: de regels van `o1-vakkenbak.ts`, `o2-scharnierdoos.ts`, `bakkentoren.ts`, `gemeen.ts`, `ontwerp.ts`, `boom.ts` en het schema in `bestand.ts` (alle genoemde regels); de standaard-vakindeling (`gemeen.ts:58` tegenover `boom.ts:535-537`); wie `sluiting` leest (alleen `bakkentoren.ts:293` van deze drie).
- Hoofdstuk 3: `Studio.svelte:935-937`, `:243-252`; `nl.json:2941`, `en.json:2941` (de sleutel staat op één plaats in de code); het schema weigert niets; `vertaal.ts:356-372`, `:483-487`; het plan 0.9.7 regels 97-102.
- Hoofdstuk 4: `kaders.ts:96`, `:101`; `bouw.ts:294-298`, `:332`, `:367`, `:387`, `:439`, `:445`, `:911-921`; `Eigenschappen.svelte:129-131`; `stappen.ts:760`; `index.ts:298-308`; `begrippen.ts:81`, `:302-305`; `Bakkentorenpaneel.svelte` (alle genoemde regels); `herzien.ts:8-9`; `plaats.ts:88-93`; `Deellijnpaneel.svelte:77-79`; de teksten in `nl.json`.
- Hoofdstuk 5: de 11 bestanden en de 2 van o5 nageteld; vier bestanden geopend en vergeleken met de tabel.
- Hoofdstuk 6 en 7: `bestand.ts:472-480`, `:503-505`; `BoxApp.svelte:50-70`; `groepen.ts`; `modellen.ts:14-22`; `ontwerpen.svelte.ts:56-59`; alle tellingen van de tests.
- Hoofdstuk 8 en 9: `bestand.ts:189`, `:195`, `:242`; de regels 2715, 3744, 3746 en 1541-1553 van het regeldocument; de regels 323-324 van het bouwplan 0.9; de overdracht 3.2.

**Wat fout was.** Geen fout gevonden in een regelnummer, een getal of een bewering van het rapport. Alle nagekeken beweringen (ruim 40) kloppen met de code.

**Wat is toegevoegd.**

- 4.1 nr. 12, 13 en 14: drie verschillen in namen die het rapport miste (hd van O1; de delen A, B, C, F, G, H van de toren in de bediening; de begrippen van n, c, v, hd, `meeOnder`, `meeBoven`).
- 3.3: de gevolgen van de voorwaarde (zij geldt bij elk openen opnieuw; geen weg terug naar Vrij boetseren) en de open vraag over `herzien` voor een bestand dat de oude template houdt (vraag 7).
- 5: de telling per soort bestand, en het ene bestand met de vrije modus in de fixtures (o3).
- 6.2: de 79 testregels met een variabele en de 25 Playwright-bestanden die een kaart via het menu openen; de bevestiging dat er maar twee ingangen zijn.
- 7: een nieuw veld moet in het schema (G21), en de titel van de PDF is de naam van het ontwerp, niet `kaartNaam`.
- 11: vier punten.

**Wat onzeker blijft** ("niet bevestigd"):

- 4.1 nr. 5 (hs vastzetten in een modulaire doos schrijft niets): de code zegt het (`Eigenschappen.svelte:131` met `bouw.ts:918`), maar het is niet in de app geprobeerd. Het geldt dan nu al voor elke modulaire doos.
- 4.1 nr. 12, 13, 14: uit de code gelezen, niet in beeld bevestigd.
- 4.2 nr. 1: dat `kader-vak` en `vak-te-klein` op precies dezelfde maat toetsen, is niet bevestigd.
- 4.2 nr. 3 tot 6 (`toren.ts:150`, `:159-166`, `:418-432`; `Vakkenpaneel.svelte:46-56`): de regelnummers zijn niet nagelopen.
- Hoofdstuk 8: de code van versies vóór 0.9.6 is niet gelezen (geen tags in de kloon); "sinds 0.8.5" en "sinds 0.9.6" steunen op commentaar.
- Geen enkele gelijkheid is gemeten: de 11 bestanden, de Pennenbak, `bakkenApart`, een vastgezette hs, een omgewisselde helft.
