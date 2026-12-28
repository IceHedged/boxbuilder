# Inventaris kern: wie kijkt op `herzien`, op `modulair` of op de boom

25 december 2026 – Stap B van ronde 0.9.6 (versie 0.9.7)

Dit rapport is de lijst van plan 0.9.7, hoofdstuk 7, stap B (1), voor `src/boxbuilder/kern/` (alle submappen) en `src/koppeling/`. Het noemt elke plaats die op de schakelaar `herzien` kijkt (`kern/herzien.ts`), elke plaats die direct op de template `modulair` of `magneetdoos` kijkt, en per bestand de plaatsen die op de boom of het plan van een modulaire doos kijken (`r.modulair`, `o.modulair`). De code is gelezen op commit `aad7d201` (branch `0.9.7-omzetten`). Er is niets gebouwd en niets gedraaid: geen test, geen meting. **Niet nagegaan:** wat een oude kaart in de praktijk aan beelden verliest of wint (dat is de meting van stap B (2)); de mappen `teken/`, `pdf/`, `ui/` en `drie-d/` (alleen de uitgangen van de vlag staan in hoofdstuk 5); de 176 regels binnen `kern/modulair/` die `.modulair` lezen (dat is de module zelf, soort S, niet per regel bekeken); of het lichte deel van de referenties het aantal beelden per stap bevat.

## 1. De schakelaar nu

| Plaats | Inhoud |
|---|---|
| `kern/herzien.ts:8` | `HERZIEN_085 = ["modulair", "magneetdoos"]` |
| `kern/herzien.ts:9` | `herzien(r) = HERZIEN_085.includes(r.template)`; neemt elk object met een `template` (ontwerp, resultaat) |
| `kern/instructie/recept.ts:20-21` | voert beide opnieuw uit voor de recepten |

De schakelaar wordt op vier manieren gelezen: `herzien(c.r)` (resultaat), `herzien(o)` (ontwerp), `herzien({ template })` en `HERZIEN_085.includes(m.template)` (het beeldmodel; `m.template` komt uit `kern/instructie/stappen.ts:466`). De schakelaar kent alleen de naam van de template, geen preset en geen parameters.

`src/koppeling/`: geen enkele plaats. `koppeling/boekdoos.ts:9-10` roept alleen `nieuwOntwerpVan` en `dikten` aan.

## 2. Plaatsen die op `herzien` kijken (39)

Soort: **B** = alleen beeld of tekst van de handleiding; **R** = rekenuitkomst; **S** = structuur. "Oude kaart" = wat er gebeurt als een oude template in de lijst komt.

| # | Plaats | Voorwaarde | Wat verandert als zij waar is | Soort | Oude kaart in de lijst |
|---|---|---|---|---|---|
| 1 | `instructie/recept.ts:59` | herzien | elk beeld krijgt `papierVolgt`: een paneel dat in deze stap geplakt is, volgt zijn blok (geest of afgesneden); gelezen in `instructie/camera.ts:217` | B | elk beeld met papier op een wand die geest wordt, verandert |
| 2 | `instructie/samenvoegen.ts:346` | herzien en geen strak contact | lijmbeeld: `inBak` en `vanBinnen` (wanden laag afgesneden, camera van binnen) | B | elke samenvoeging "lijm" zonder strak contact |
| 3 | `instructie/samenvoegen.ts:377` | herzien en verbinding "inzet" | beeld "plaatsen": de snede van het volgende beeld (`snedeAls`) en de maat tot de wand | B | schotten plaatsen (elke kaart met een vakindeling): extra maat, wanden afgesneden |
| 4 | `instructie/samenvoegen.ts:413` | herzien, verbinding "schuif" | beeld "zit op": een pijl die op het deel eindigt (BT6) | B | deksel passen (o.a. Kraagdoos, Bakkentoren met deksel) |
| 5 | `instructie/samenvoegen.ts:428` | herzien en een klep met scharniersteun | `kiesCamera` | B | geen gevolg: `klepKs` bestaat alleen bij een klep van een module |
| 6 | `instructie/samenvoegen.ts:435` | herzien en (inzet, klep, of lijm zonder strak contact) | beeld "aandrukken": `inBak` | B | schotten en gelijmde delen aandrukken: wanden laag afgesneden in plaats van doorzichtig |
| 7 | `instructie/samenvoegen.ts:436` | herzien, lijm zonder strak contact, geen klep | beeld "aandrukken": `vanBinnen` | B | als 6 |
| 8 | `instructie/bekleden/index.ts:481` | herzien **of** `o.modulair.losVan` | het kruisvel begint op het paneel in het midden van het vel (BC16), niet op het grootste paneel | B | elke oude kaart met een kruisvel om een bak: de ligging van het vel in alle beelden van die stap kan wisselen |
| 9 | `instructie/bekleden/index.ts:1403` | herzien en het beeld heeft vouwen | geen boogpijlen, geen symbool "aandrukken"; de plaat blijft dicht (HT8, V277) | B | elk vouwbeeld van elke kaart |
| 10 | `instructie/modulair.ts:119` | herzien | steun tegen de wand: `kiesZicht` | B | geen gevolg: dit recept loopt alleen voor een steun van een module |
| 11 | `instructie/modulair.ts:122` | herzien | steun: `snijTotZicht` | B | geen gevolg (als 10) |
| 12 | `instructie/modulair.ts:214` | herzien | lijm op de drager: `kiesZicht` | B | geen gevolg (als 10) |
| 13 | `instructie/modulair.ts:525` | herzien | losse bak past in zijn vak: `kiesZicht` | B | geen gevolg (als 10) |
| 14 | `instructie/bouwen.ts:147` | herzien, staande wand die niet op de vloer staat | de maat van de opening eronder en een andere zin ("…Boven") | B | een oude kaart met een wandstrook boven een opening krijgt een maat en een andere zin; welke kaarten: niet nagegaan |
| 15 | `instructie/vanger.ts:195` | herzien | label "magneet" op het paar | B | geen gevolg: de ladevanger bestaat alleen in een modulaire doos |
| 16 | `instructie/overig.ts:399` | herzien en het contact is alleen een snijkant (< 25 mm²) | pen en lipje: het beeld zonder lijmvlak (zoals zonder contact) | B | elke kaart met pen en lus |
| 17 | `instructie/overig.ts:457` | herzien | de pen krijgt haar naam in het beeld (PN3) | B | elke kaart met pen en lus |
| 18 | `instructie/overig.ts:483` | herzien | de proef: namen "lus" en "pen" in het beeld | B | elke kaart met pen en lus |
| 19 | `instructie/overig.ts:558` | herzien **en** `nieuweVorm096` (toren, zwenk, ladetoren, losse romp) | lusje van een lade: van buiten gezien | B (S) | geen gevolg: vraagt een plan van 0.9.6 |
| 20 | `instructie/overig.ts:559` | herzien **en** `r.modulair` **en** (nieuwe lade of ladeplank) | lusje: het zicht van 0.9.5 | B (S) | geen gevolg: vraagt `r.modulair`. De lades van O5, D2 en de Bakkentoren houden hun oude beeld |
| 21 | `instructie/stappen.ts:410` | herzien, via `isProefZin(sleutel, nieuw)` (`instructie/handeling.ts:221`) | ook `beeld.sluitProef` krijgt het symbool "controleer"; "haaks" en "aandrukken" vervallen daar | B | elke kaart met pen en lus |
| 22 | `instructie/stappen.ts:490-491` | herzien, via `zetVouwsymbolen(b, nieuw)` (`instructie/vouw.ts:209`) | vouwbeelden krijgen het vouwsymbool; anders wordt `vouwen` gewist | B | elk vouwbeeld van elke kaart |
| 23 | `instructie/magneet.ts:260` (gebruikt op 261 en 263) | herzien | magneetproef: de magneet in de voorwand in beeld, met label | B | geen gevolg: `r.magneet` bestaat alleen bij de Magneetdoos en de basis magneet (`templates/magneetdoos.ts:97`) |
| 24 | `instructie/magneet.ts:454` | herzien | magneetfolie: de pijl eindigt op de plaats van de strook | B | geen gevolg (als 23) |
| 25 | `instructie/magneet.ts:489` | herzien | als 24, tweede strook | B | geen gevolg (als 23) |
| 26 | `handleiding.ts:1013`, via `platteSchotten(b, metVorm)` (`handleiding.ts:1026`, 1063-1066) | herzien, schotten of steun in fase 3 | een plaat met een prisma houdt haar vorm als zij plat ligt (V278) | B | alleen als een schot van een oude kaart een prisma heeft; niet nagegaan |
| 27 | `materiaal.ts:65` (aangeroepen in `templates/index.ts:135`) | herzien(o) | meldingen `kromTrekken` en `looprichtingDwars`; hulpmiddel "kraft" | **R** | zie hoofdstuk 7, R1 |
| 28 | `materiaal.ts:90` (gebruikt in `handleiding.ts:503`, `instructie/stappen.ts:59`, `bekleding/papier.ts:33`) | herzien(o) en `o.tegenkasjeren` | de stap "Tegenkasjeren", het kraftvel, de kale kant telt als bekleed | **R** | zie R2 |
| 29 | `bekleding/papier.ts:145` | herzien(ontwerp) en `o.looprichting` heeft sleutels | de looprichting van papierdelen volgt de keuze van de gebruiker (indeling op het vel); alleen dan vult zij `appRichting`, en alleen dan kan `bekleding/papier.ts:129-134` de melding `looprichtingDwars` op een **papierdeel** geven (langer dan 150, dwars vastgezet) | **R** | zie R3 |
| 30 | `kartonindeling.ts:508` (`grijsbordKeuze`) | herzien({ template }) | `stukLetter: true` en de looprichting per kartondeel in de instelling | **R** | zie R4 |
| 31 | `instructie/controle.ts:1294` (BC36) | `HERZIEN_085.includes(m.template)` | de controle eist "controleer" ook op `beeld.sluitProef` | B (controle) | de controle wordt strenger; past bij rij 21 |
| 32 | `instructie/controle.ts:1522` (BC41) | niet herzien → de controle geeft niets terug | de controle van het vouwsymbool loopt | B (controle) | de kaart krijgt BC41 erbij: een controle meer (mag, G16) |
| 33 | `instructie/handeling.ts:241` (`stippelPapier`) | herzien en een patroon | staal "stippen" in de legenda | B | legenda van een kaart met papier in bijna de kleur van karton |
| 34 | `instructie/handeling.ts:268` | herzien en een strook magneetfolie | staal "magneetfolie" in de legenda | B | geen gevolg: geen magneetfolie op een oude kaart |
| 35 | `instructie/camera.ts:738` | herzien | `plaatOnderVel`: een plaat met een gat onder een vel is één vlak (HT1) | B | elke oude kaart met een gat onder een vel (welke: niet nagegaan) |
| 36 | `instructie/camera.ts:753` | herzien | als 35, in het beeld van achter | B | als 35 |
| 37 | `instructie/camera.ts:765` | herzien, het beeld en het beeld van achter halen geen 60 % | `geestTotZicht`: delen worden geest; er komt dan **geen** beeld van achter | B | het aantal beelden van een stap kan dalen |
| 38 | `instructie/camera.ts:832` | herzien | als 35, aan het eind | B | als 35 |
| 39 | `instructie/camera.ts:836` | herzien | `groteStip`: de stip in de loep is ten minste 3 mm | B | geen gevolg zonder magneet met stip; niet nagegaan voor andere stippen |

Alleen commentaar, geen code: `instructie/controle.ts:1377`, `instructie/handeling.ts:132, 214, 227, 238, 276, 436, 496`, `instructie/gat.ts:3`, `instructie/vouw.ts:3, 204`, `instructie/bekleden/index.ts:448, 1401`, `instructie/modulair.ts:118`, `instructie/vanger.ts:194`, `instructie/overig.ts:394`, `instructie/camera.ts:764, 830, 835`, `snijoverzicht.ts:29`, `materiaal.ts:3, 60`, `bekleding/papier.ts:140`, `kartonindeling.ts:56, 442, 444`, `templates/index.ts:134`. `bestand.ts:441` is de meldingscode `chitsu-herzien` van een migratie: geen schakelaar.

## 3. Plaatsen die direct op de template `modulair` of `magneetdoos` kijken (15 toetsen)

| # | Plaats | Voorwaarde | Wat verandert | Soort | Oude kaart in de lijst |
|---|---|---|---|---|---|
| T1 | `instructie/camera.ts:724` | `m.template === "modulair"` | `voetDicht`: de voetjes | S | geen gevolg: geen voetjes |
| T2 | `instructie/camera.ts:770` | `m.template === "modulair"` | `vangnetZicht` (V614, `camera.ts:547`): het laatste vangnet voor BC2b en BC2c | **B** | **krijgt het vangnet niet** (de Magneetdoos ook niet) |
| T3 | `bestand.ts:366` | modulair met de basis toren | de verplichte invoer is die van de Bakkentoren | S | geen gevolg |
| T4 | `templates/lades.ts:17` | `r.template === "modulair"` | geen ladesegmenten `lade1…` (een lade is al een cel) | S | geen gevolg; telt wel bij het omzetten (zie 8) |
| T5 | `templates/index.ts:215` | `template === "modulair"` | een nieuw ontwerp krijgt een boom | S | geen gevolg |
| T6 | `templates/index.ts:303` | `o.template === "modulair"` | `kaartNaam` geeft altijd `template.modulair` | S (naam) | geen gevolg; telt bij het omzetten |
| T7 | `verborgen.ts:16` | sleutel `modulair` | de onderkant van een voetje is bewust verborgen | S | geen gevolg |
| T8 | `maatlijnen.ts:174` | `PER_TEMPLATE.modulair` (gekozen in `maatlijnen.ts:392`) | de maatlijnen van de modulaire doos | S | geen gevolg: elke template heeft haar eigen rij |
| T9 | `maatlijnen.ts:227` | `PER_TEMPLATE.magneetdoos` | de maatlijnen van de Magneetdoos | S | geen gevolg |
| T10 | `modulair/romp-los.ts:26` | modulair en rompen in lagen | `inLagen` | S | geen gevolg |
| T11 | `modulair/romp-bediening.ts:364` | niet modulair of één romp → leeg | de keuze van de romp | S | geen gevolg |
| T12 | `modulair/romp-bediening.ts:597` | niet modulair of geen toren → false | `gespiegeld` | S | geen gevolg |
| T13 | `modulair/klep-wand.ts:29` | niet modulair of één romp → leeg | kleppen onder de rand | S | geen gevolg |
| T14 | `modulair/plaats.ts:91` | modulair met meer rompen | de vakindeling gaat naar de boom van de romp | S | geen gevolg |
| T15 | `modulair/plaats.ts:92` | modulair | de vakindeling gaat naar de boom; anders naar `segmenten` | S | geen gevolg; telt bij het omzetten |

Geen toets, wel de naam: de lijsten `ontwerp.ts:36, 64, 66`; het register `templates/index.ts:118-119`; de kaarten `templates/index.ts:239, 256-291`; `BASIS` (`modulair/basis.ts:18, 121`: de basis magneet rekent met de template `magneetdoos`); het zetten van `template: "modulair"` in `modulair/bouw.ts:337, 442`, `modulair/romp-los.ts:77`, `modulair/ladetoren.ts:815`; `templates/magneetdoos.ts:116, 159`.

Andere toetsen op een template (geen `modulair`, ter volledigheid): `handleiding.ts:192, 195, 913`, `instructie/stappen.ts:758, 760`, `bestand.ts:433-463`, `templates/index.ts:195, 300, 301`, `bekleding/toewijzing.ts:215`, `vrij/vertaal.ts:195, 383`, `scharnieren.ts:387`.

## 4. Plaatsen die op de boom of het plan kijken (`r.modulair`, `o.modulair`, `nieuweVorm096`): soort S

Buiten `kern/modulair/`: 124 regels code (was 120; de nakijker vond er 4 bij, zie "Nagekeken"). De telling bevat ook de aanroepen van `inLagen(c.o)` (`modulair/romp-los.ts:26`: template `modulair` met rompen in lagen), bijvoorbeeld `instructie/samenvoegen.ts:149, 167, 907, 952`. Per bestand (aantal): regels.

- `bestand.ts` (1): 366
- `botsing.ts` (1): 226 – met een plan telt de inhoud mee in de botsing
- `botsing-baan.ts` (4): 425, 452, 459, 462
- `handleiding.ts` (19): 442, 469, 627, 629, 694, 745, 747, 756, 757, 784, 787, 852, 854, 946, 1015, 1112, 1118, 1123, 1285 – stappenlijst en ligging van modules
- `instructie/bekleden/index.ts` (16): 328, 366, 418, 422, 439, 441, 459, 481, 577, 578, 594, 602, 711, 985, 1154, 1252
- `instructie/geheel.ts` (2): 187, 201
- `instructie/inzet.ts` (1): 34
- `instructie/modulair.ts` (3): 41, 163, 284
- `instructie/opening.ts` (3): 162, 294, 314
- `instructie/overig.ts` (8): 60, 61, 168, 193, 258, 360, 558, 559
- `instructie/plateau.ts` (1): 77
- `instructie/proef.ts` (1): 140
- `instructie/recept.ts` (1): 173 (`nieuweVorm096`)
- `instructie/samenvoegen.ts` (18): 83, 85, 149, 155, 160, 167, 282, 421, 622, 624, 627, 633, 637, 729, 755, 871, 907, 952
- `instructie/scharnier.ts` (2): 144, 168
- `instructie/sier.ts` (2): 174, 247
- `instructie/stappen.ts` (15): 177, 228, 366, 381, 397, 429, 543, 646, 653, 673, 682, 689, 721, 766, 775
- `instructie/werkstuk.ts` (5): 43, 46, 121, 140 (`metMaanRanden(o)`, `modulair/maanrand.ts:12`), 154
- `instructie/zwenk.ts` (3): 75, 196, 219
- `invarianten.ts` (2): 326, 353
- `maatlijnen.ts` (6): 91, 92 (`isToren`), 94, 95 (`isLadetoren`), 176, 179 (het gebruik, binnen `PER_TEMPLATE.modulair`)
- `materiaal.ts` (2): 52, 53 – de buiglijnen komen alleen uit kleppen en deurtjes van modules
- `onderdelen.ts` (5): 130, 138, 185, 318, 331
- `sluiting3d.ts` (1): 79
- `templates/bakkentoren.ts` (1): 344
- `templates/index.ts` (1): 215

Drie van deze regels staan ook in hoofdstuk 2 (rij 8, 19, 20). Binnen `kern/modulair/`: 176 regels code lezen `.modulair` (**niet bevestigd:** de nakijker telt er 172 met `grep \.modulair\b` zonder commentaarregels; het verschil is de zoekweg); dat is de module zelf en is niet per regel bekeken.

Een oude template heeft geen `r.modulair` en geen `o.modulair`. Geen van deze plaatsen is dus waar voor een oude kaart, ook niet met `herzien` aan. Zij worden wel waar voor O1, O2 en de Bakkentoren **na het omzetten** (zie 8).

## 5. Waar de vlag de kern verlaat (niet onderzocht, alleen genoemd)

`ui/Grijsbordpaneel.svelte:39`, `ui/Papierpaneel.svelte:63, 298`, `teken/stapblad.ts:167`, `teken/legenda.ts:40`, `pdf/handleiding.ts:401, 406`, en via `instelling.stukLetter` `pdf/handleiding.ts:275-298`; `teken/beeld.ts` leest `t.herzien` op ruim twintig plaatsen (HT3, HT5, HT2 b). Buiten de kern staan 18 toetsen `template === "modulair"` of `"magneetdoos"` (geteld met grep, door de nakijker bevestigd: 18; niet gelezen). Eén daarvan is een **tweede kopie van de lijst**: `ui/studio/Studio.svelte:1030` (`controleAan = modulair || template === "magneetdoos"`); zij leest `herzien` niet en loopt dus niet mee als de lijst groeit (wat `controleAan` doet: niet nagegaan). Verder (toegevoegd door de nakijker): `grijsbordKeuze` krijgt de template in `ui/Grijsbordpaneel.svelte:29`, `ui/export/ExportScherm.svelte:322`, `ui/studio/Studio.svelte:1515` en `pdf/handleiding.ts:364`; `stukLetter` wordt ook gelezen in `teken/aftekentekening.ts:518, 607` (`plaatLabels`) en `pdf/handleiding.ts:126`; de looprichting van karton gaat naar het snijoverzicht in `pdf/handleiding.ts:385` (`kern/snijoverzicht.ts:33, 52-53`).

## 6. Aantallen per soort

| Soort | Aantal | Waar |
|---|---|---|
| B | 36 | 35 van de 39 `herzien`-plaatsen (waarvan 2 controles: BC36, BC41) en T2 |
| R | 4 | rij 27, 28, 29, 30 |
| S | 14 + 124 (+ 172 à 176 binnen `kern/modulair/`) | T1, T3–T15; hoofdstuk 4 |

Van de 35 plaatsen B op `herzien` hebben er 12 geen gevolg voor een oude kaart (rij 5, 10–13, 15, 19, 20, 23–25, 34), omdat het recept of het deel alleen in een modulaire doos of een Magneetdoos bestaat. Rij 26 en 39 hebben waarschijnlijk geen gevolg (niet nagegaan). De andere 21 veranderen beelden van oude kaarten.

## 7. De plaatsen van soort R, één voor één

| # | Plaats | Gevolg voor een oude kaart in de lijst | Oordeel |
|---|---|---|---|
| R1 | `materiaal.ts:65` | `kromTrekken` vraagt twee vlakken van het type `vrij-plaat` op dezelfde plaat, waarvan één bekleed (`materiaal.ts:28-34`). Buiten `kern/modulair/` maakt alleen `bekleding/vlakken.ts:458` zo'n vlak (een vrij onderdeel, één vlak per plaat): geen paar, dus geen melding. `looprichtingDwars` **op een kartondeel** vraagt een buiglijn; die komt alleen uit `r.modulair` (`materiaal.ts:52-53`). | Gelezen: uit `materiaal.ts` geen nieuwe melding en geen kraft op een oude kaart. Niet gemeten. Let op: dezelfde code `looprichtingDwars` komt ook uit `bekleding/papier.ts:134` (zie R3). |
| R2 | `materiaal.ts:90` | vraagt `o.tegenkasjeren` en een kale kant (zie R1): er is geen kale kant | Geen gevolg voor een oude kaart. |
| R3 | `bekleding/papier.ts:145` | alleen als het bestand het veld `looprichting` heeft met een sleutel van een papierdeel. Het schema staat het veld bij elke template toe (`bestand.ts:269`). De bediening biedt de keuze nu alleen bij `herzien` (`ui/Papierpaneel.svelte:298`). | Een bestaand oud bestand heeft het veld niet: geen verandering. Na het aanzetten kan de gebruiker het kiezen; dan verandert de indeling van het papier door zijn eigen keuze. Dat is een nieuwe functie op de kaart, geen wijziging van een oud bestand. **Hersteld door de nakijker:** met die keuze kan een oude kaart ook de melding `looprichtingDwars` krijgen: `bekleding/papier.ts:129-134` geeft haar voor een papierdeel langer dan 150 (`DWARS_LENGTE`, `materiaal.ts:15`) dat dwars op de richting van de app is vastgezet. Die tak hangt niet aan `r.modulair`, alleen (via `appRichting`, gevuld in `papier.ts:151`) aan `herzien` en het veld `looprichting`. |
| R4 | `kartonindeling.ts:508` | (a) `stukLetter`: een stuk van een code die op een cijfer eindigt, heet op het snijvel "B1a", "B1b" in plaats van "B11", "B12" (`kartonindeling.ts:60-64`). Maten en aantallen blijven. De volgorde van gelijke delen loopt op het label (`kartonindeling.ts:269`): bij meer dan 26 gelijke stukken kan de plaats van een label op het vel wisselen (niet gemeten). (b) de looprichting van karton: alleen met het veld `looprichting` (als R3). | (a) **verandert de naam op het snijvel van oude kaarten.** Dat is geen maat en geen stuklijst, maar wel de uitkomst van de kartonindeling. Vraagt een besluit of een zin in de regel (HZ1: "een kaart in de lijst krijgt ook de functies van 0.9.0 en 0.9.1"). |

Samengevat: `herzien` aan verandert van een oude kaart **geen maat, geen stuklijst en geen melding**, zolang het bestand geen `looprichting` heeft (met `looprichting`: de indeling van papier en karton volgt de keuze, en de melding `looprichtingDwars` op een papierdeel is mogelijk, R3; `tegenkasjeren` doet op een oude kaart niets, R2). In `tests/fixtures` en `docs` staat geen bestand met een van de twee velden (grep door de nakijker; andere mappen niet nagegaan). Wat wel verandert buiten de beelden: de namen van stukken op het snijvel (R4 a), en de gebruiker krijgt de keuzes looprichting en tegenkasjeren (waarbij tegenkasjeren op een oude kaart niets doet, R2). Of het aantal beelden per stap (rij 37) in het lichte deel van de referenties staat: niet nagegaan.

## 8. Wat een oude kaart in `herzien` NIET krijgt

| Plaats | Wat de modulaire doos heeft | Gevolg |
|---|---|---|
| `instructie/camera.ts:770` (T2) | het vangnet voor BC2b en BC2c (V614) | Een oude kaart die BC2b of BC2c niet haalt, wordt niet gered. De Magneetdoos heeft het vangnet ook niet. Voorstel: bij STOP 1 beslissen of het vangnet onder `herzien` komt; dat kan beelden van de Magneetdoos veranderen (laag 3). |
| `instructie/overig.ts:558-559` (rij 19, 20) | het lusje van een lade van buiten gezien (0.9.5, 0.9.6) | De lades van O5, D2 en de Bakkentoren houden het oude beeld van het lusje. |
| `instructie/bekleden/index.ts:328, 439, 441, 459, 578` | de bekleding van een bak met lades boven elkaar of met een ladeplank (band om drie wanden, begin op de bodem) | Vraagt `r.modulair`. O5 Ladekast krijgt dit niet; het is ook een andere romp (plan 0.9.7, 3.3). |
| `materiaal.ts:52-53` en `materiaal.ts:28` | de meldingen `looprichtingDwars` en `kromTrekken` | Een oude kaart krijgt `kromTrekken` nooit en `looprichtingDwars` **op een kartondeel** nooit: zij heeft geen klep of deurtje van een module en geen plaat met twee vlakken `vrij-plaat`. (Hersteld door de nakijker: `looprichtingDwars` **op een papierdeel** krijgt zij wel, `bekleding/papier.ts:134`, zie R3.) De regel moet dat zeggen, anders belooft HZ1 "de functies van 0.9.1" te veel. |
| `instructie/samenvoegen.ts:428`, `instructie/modulair.ts:119, 122, 214, 525` | `kiesCamera`, `kiesZicht`, `snijTotZicht` | Deze vlaggen staan alleen in recepten van modules. Een gewone samenvoeging van een oude kaart kiest haar camera niet op de meting van BC2b. |
| `instructie/recept.ts:173` en elk gebruik van `nieuweVorm096` | het herstel van 0.9.6 na de blinde lezer | Geldt alleen voor toren, zwenkdoos, ladetoren en losse rompen. Ook een modulaire doos met één romp krijgt het niet (overdracht 3.2 zegt hetzelfde). |
| `sluiting3d.ts:79` | de band van de lus op de plaat (ladetoren, toren) | De oude Bakkentoren krijgt dit niet. |

Bij het **omzetten** (O1, O2, Bakkentoren worden `template: "modulair"`) worden de toetsen T2, T4, T6, T15 en alle plaatsen van hoofdstuk 4 waar. Punten om in stap B (4) na te lezen: `templates/lades.ts:17` (geen segmenten `lade1…` meer), `templates/index.ts:303` (de naam wordt `template.modulair`), `modulair/plaats.ts:92` (de vakindeling staat in de boom, niet in `segmenten`), `bestand.ts:366` (de invoer van de toren).

## 9. Voorstel voor de schakelaar (niets gebouwd)

1. **Eén lijst, één naam.** `HERZIEN` in `kern/herzien.ts`, met de templates erin. `HERZIEN_085` blijft één ronde bestaan als andere naam voor dezelfde lijst (buiten de kern lezen `teken/stapblad.ts` en `teken/legenda.ts` haar), of wordt in één commit hernoemd. De functie `herzien(x)` blijft de enige ingang; de 11 plaatsen die nu `HERZIEN_085.includes(m.template)` schrijven (`camera.ts` 5, `handeling.ts` 2, `controle.ts` 2, en buiten de kern `teken/stapblad.ts:167`, `teken/legenda.ts:40`) gaan naar `herzien(m)`. Dan staat de toets op één plaats.
2. **Per template, niet per kaart.** De schakelaar kent alleen `template` (het beeldmodel heeft geen preset). "Per kaart" van HZ2 wordt dus "per template": Chitsu A, B en C gaan samen; de Pennenbak gaat met `o1`; D5 gaat met `bakkentoren`. Wil de gebruiker Chitsu A los van B en C, dan moet de schakelaar ook de parameters lezen en moet het beeldmodel die krijgen: dat is meer werk en raakt elke plaats van hoofdstuk 2. Voorstel: niet doen.
3. **Aanzetten = één regel.** Een template komt in de lijst in de commit van haar kaart (C2), samen met haar nieuwe referentie en het schrappen uit `nullijn.json`. Een kaart die buiten de lijst blijft (HZ2), staat er niet in, met de reden in de tabel "Open". De tak "niet herzien" blijft dan nodig en blijft staan.
4. **Geen tweede schakelaar.** De vier plaatsen R hangen aan dezelfde lijst. Daardoor krijgt een kaart in de lijst ook de namen "B1a" op het snijvel en de keuzes looprichting en tegenkasjeren. De regel HZ1 moet dat noemen. Wil de gebruiker dat niet, dan is het alternatief een tweede lijst voor "materiaal en snijvel" (R); dat is een keuze voor STOP 1.
5. **Het vangnet (T2).** Beslis apart of `camera.ts:770` onder `herzien` komt. Nu kijkt het op `modulair`.
6. **Een test die de lijst bewaakt:** elke template staat in `HERZIEN` of in een lijst "bewust buiten", met een reden. Zo valt een nieuwe template niet stil tussen de twee.

## 10. Afwijkingen tussen de documenten en de code

- Plan 0.9.7 (3.2, 7) en HZ1/HZ2 van het bouwplan 0.9 schrijven `HERZIEN`; de code heeft `HERZIEN_085` (`kern/herzien.ts:8`).
- Het commentaar in `kern/herzien.ts:2-4` zegt dat de 19 bestaande kaarten hun beelden houden (G1). Dat geldt in deze ronde niet meer.
- `kartonindeling.ts:56-57` zegt bij `stukLetter` "MC1a, MC1b"; `kartonindeling.ts:442` zegt nog "MC1.1 in plaats van MC11". De code doet het eerste (`kartonindeling.ts:63-64`).
- De overdracht (3.3) zegt: een kaart in de lijst krijgt "ook de functies van 0.9.1". Gelezen in de code krijgt een oude kaart de keuzes wel, maar de melding `kromTrekken` nooit, en `looprichtingDwars` alleen op een papierdeel (`bekleding/papier.ts:134`), niet op een kartondeel (hoofdstuk 7, R1 en R3).
- De overdracht (3.3) noemt "plaatsen die direct op `modulair` kijken" zonder ze te tellen. Het zijn er in de kern 15, waarvan 1 een beeld verandert (T2).
- Het regeldocument heeft nog geen 27.33 en 27.34 (de laatste kop is 27.32, regel 3803). Dat is werk van stap B (5), geen fout.
- `templates/d7-middenklep.ts:168` zegt in commentaar "bovenplaat = vrij-plaat"; de regel eronder maakt een `polyVlak` zonder dat type. Buiten `kern/modulair/` staat het type `vrij-plaat` alleen in `bekleding/vlakken.ts:458` (toegevoegd door de nakijker; welk type `polyVlak` geeft: niet nagegaan).
- De verwijzingen van de overdracht 3.2 kloppen: `KAARTEN` staat op `templates/index.ts:233`, `BASIS` op `modulair/basis.ts:115`, `basisOntwerp` op `modulair/bouw.ts:63`, `kaartNaam` geeft `template.modulair` op `templates/index.ts:303`.

## Nagekeken

Onafhankelijke nakijker, 25 december 2026, op commit `aad7d201`. Alleen gelezen (Grep, sed, git); niets gedraaid, geen test, geen meting.

**Gecontroleerd en bevestigd**

1. `kern/herzien.ts:8-9`: de lijst en de functie staan er zoals beschreven.
2. Het aantal 39 (hoofdstuk 2): eigen grep op `herzien(` en `HERZIEN_085.includes` in de kern geeft dezelfde 39 regels code; de regels met alleen commentaar kloppen.
3. Het aantal 15 (hoofdstuk 3): eigen grep op `template ===` / `!==` en op de sleutels `modulair:` / `magneetdoos:` geeft dezelfde 15 plaatsen. Er is geen toets `=== "magneetdoos"` in de kern.
4. `src/koppeling/`: geen `herzien`, geen `modulair`, geen `magneetdoos` (`koppeling/boekdoos.ts:9-10`).
5. `instructie/camera.ts:770` kijkt op `m.template === "modulair"` en roept `vangnetZicht` (`camera.ts:547`); de Magneetdoos valt er dus buiten.
6. `instructie/camera.ts:765`: met `geestTotZicht` komt er geen beeld van achter (`continue` vóór regel 766).
7. `instructie/overig.ts:558-559`: beide vragen een plan (`nieuweVorm096`, `instructie/recept.ts:173`; `c.r.modulair`).
8. `instructie/bekleden/index.ts:481`: `herzien(c.r) || c.o.modulair?.losVan !== undefined`.
9. `instructie/stappen.ts:410` met `isProefZin` (`instructie/handeling.ts:221`) en `stappen.ts:490-491` met `zetVouwsymbolen` (`instructie/vouw.ts:209`).
10. `handleiding.ts:1013` → `platteSchotten(b, metVorm)` (`handleiding.ts:1026`, 1063).
11. `materiaal.ts:65` en `:90`; `kaleKanten` vraagt een paar `vrij-plaat` op dezelfde blokken (`materiaal.ts:28-34`); buiglijnen alleen uit `r.modulair` (`materiaal.ts:52-53`); aanroep in `templates/index.ts:135`.
12. `bekleding/vlakken.ts:458` is buiten `kern/modulair/` de enige plaats die een vlak `vrij-plaat` maakt (één blok per vlak).
13. `bestand.ts:269` en `:271`: het schema staat `looprichting` en `tegenkasjeren` bij elke template toe.
14. `kartonindeling.ts:508`, `:60-64` (`plaatLabels`), `:269` (volgorde op naam, dan op label).
15. `ui/Papierpaneel.svelte:63, 298`, `ui/Grijsbordpaneel.svelte:39`, `teken/stapblad.ts:167`, `teken/legenda.ts:40`, `pdf/handleiding.ts:401, 406`.
16. De 11 plaatsen met `HERZIEN_085.includes` (camera 5, handeling 2, controle 2, stapblad 1, legenda 1).
17. De 18 toetsen op `modulair` of `magneetdoos` buiten de kern.
18. Documenten: `KAARTEN` op `templates/index.ts:233`, `BASIS` op `modulair/basis.ts:115`, `basisOntwerp` op `modulair/bouw.ts:63`; het regeldocument eindigt op 27.32 (regel 3803); het plan 0.9.7 schrijft `HERZIEN` (regel 74, 83, 164, 166, 176); de overdracht 3.3 (regel 117, 119).
19. De regels van hoofdstuk 4: de 120 genoemde regels staan alle in een eigen grep (`.modulair`, `nieuweVorm096(`, `inLagen(`).

**Fout en hersteld**

- **`looprichtingDwars` op een oude kaart.** Het rapport zei (hoofdstuk 7 R1, hoofdstuk 8, hoofdstuk 10) dat een oude kaart deze melding nooit krijgt. Dat is alleen waar voor een kartondeel (`materiaal.ts`). `bekleding/papier.ts:129-134` geeft dezelfde code voor een papierdeel, en die tak hangt alleen aan `herzien` en het veld `looprichting` (via `papier.ts:145` en `:151`). Hersteld in rij 29, R1, R3, de samenvatting van hoofdstuk 7, hoofdstuk 8 en hoofdstuk 10.
- **Hoofdstuk 4, de telling.** 120 → 124 regels: `instructie/werkstuk.ts:140` en `maatlijnen.ts:91, 176, 179` ontbraken. De kop zei niet dat de aanroepen van `inLagen` meetellen; dat staat er nu.

**Toegevoegd**

- Hoofdstuk 5: `ui/studio/Studio.svelte:1030` is een tweede, losse kopie van de lijst (modulair of magneetdoos); de aanroepers van `grijsbordKeuze`; de lezers van `stukLetter` in `teken/aftekentekening.ts` en `pdf/handleiding.ts:126`.
- Hoofdstuk 10: het commentaar in `templates/d7-middenklep.ts:168`.
- Voor het voorstel van hoofdstuk 9: de test "elke template in de lijst of bewust buiten" moet ook `Studio.svelte:1030` raken, anders blijft de bediening op de oude twee namen staan.

**Blijft onzeker (niet bevestigd of niet nagegaan)**

- Het getal 176 binnen `kern/modulair/` (eigen telling: 172).
- De kolom "Oude kaart in de lijst" van de rijen 1–9, 14, 16–18, 21, 22, 26, 33, 35–39 is uit de code gelezen, niet gemeten: welke oude kaarten het raakt en hoeveel beelden, is de meting van stap B (2).
- "12 zonder gevolg, 2 waarschijnlijk niet, 21 veranderen beelden": de 12 zijn per rij nagelezen op de voorwaarde (rij 5, 10–13, 15, 19, 20, 23–25, 34); dat de recepten van `instructie/modulair.ts` en `instructie/vanger.ts` nooit voor een oude template lopen, is niet per aanroeper nagegaan.
- R4 (a): welke oude kaarten een code hebben die op een cijfer eindigt met een aantal boven 1 zonder eigen blok-id's (alleen dan verandert de naam op het snijvel): niet nagegaan. Of de wissel van plaats boven 26 gelijke stukken in de praktijk voorkomt: niet nagegaan.
- Plaatsen die niet op `modulair` kijken maar op een veld dat alleen een modulaire doos vult (`l.vrijVanDeksel`, `l.naBak`, `r.lagen`, `GROEP_LADEPLANK`, `s.celRuimte`, `s.klep`): niet geteld; zij zijn soort S.
- Of een bestaand bestand van een gebruiker buiten de repo de velden `looprichting` of `tegenkasjeren` heeft: niet na te gaan. De bediening bood ze alleen bij `herzien` (`ui/Papierpaneel.svelte:298`); het schema weigert ze niet.
