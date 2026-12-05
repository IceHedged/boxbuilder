# Boxbuilder – analyse 0.7.1: waarom de handleidingen niet werken

30 nov 2026. Basis: Bound 0.7.1 (package.json), de code in `src/boxbuilder/`, en de PDF-handleidingen van alle 19 templatekaarten. Dit is een analyse, geen plan. Het plan volgt hierna.

## 0. Werkwijze

- In Bound (de app) heb ik ontwerpen geopend, bewerkt en geëxporteerd: scharnierdoos (Li 150) en bakkentoren diagonaal open (3 lagen, "Bekleed alle bakken" uit, bak 1 binnen in Sierpapier 2). De PDF's staan in `boxbuilder.dev/analyse 01 …pdf` en `analyse 02 …pdf`.
- Daarna heb ik de kern buiten de app gedraaid (`maakHandleidingVan`) voor alle 19 kaarten met de standaardmaten: 694 pagina's, 212 stappen, 30 samenvoegstappen, 99 pagina's met een vouwreeks. De pagina's zijn gelijk aan de export uit de app (controle: scharnierdoos, pagina 6 en 12).
- Ik heb elke stap gelezen als een beginner: "Wat moet ik nu doen, en wat zie ik op de tekening?"
- Daarna heb ik de oorzaak in de code gezocht.

## 1. Kern van het probleem

De tekeningen worden niet ontworpen als uitleg. Ze zijn een automatische momentopname van het 3D-model:

1. Een algoritme kiest de **kijkhoek** op "zichtbaarheid van de doelzijden". Het weet niet wat "boven" is voor de lezer.
2. Een algoritme kiest de **verschuiving** van het nieuwe deel uit het verschil van twee middelpunten. Het weet niet hoe je een deel echt plaatst.
3. De **kleur** zegt alleen "nieuw" (oker) of "oud" (grijs). Eerder werk (papier, linnen) verdwijnt.
4. De **vouwreeks** is een algemene generator. Voor vlakken die niet op zijn model passen (scharnier, schot, plaat, kast binnen, dekselbak zonder bodem) vult hij aan met "vel los boven zijn plaats" en zet er een tekst uit een vaste lijst bij.
5. De **tekenvolgorde** is een schildersalgoritme op omhullende dozen. Bij gedraaide platen en delen die elkaar raken, gaat de volgorde fout.

Elke tekening is dus "technisch afgeleid", maar niemand controleert of de tekening de handeling laat zien. Er is geen test die naar het beeld kijkt.

## 2. Soorten fouten (R1–R14)

Aantallen gelden voor de 19 standaardkaarten.

### A. Plaatsing en beweging (samenvoegstappen)

| # | Fout | Voorbeelden | Oorzaak in de code |
| --- | --- | --- | --- |
| R1 | **Nieuw deel beweegt de verkeerde kant op.** Het deel zakt door de bodem of staat er opzij naast. De pijl wijst dan omhoog of opzij. | o2 st. 10 "Bak op de kast" (bak 20 mm onder K1); o3 st. 10 en o4 st. 11 "Romp op K1" (romp 49–53 mm omlaag); o3a st. 10; bakkentoren st. 13 en D5 st. 12 (bakken 100 mm opzij, door de wanden); app-export bakkentoren 3 lagen (bakken bovenop de toren). 7 van de 30 samenvoegstappen. | `kern/handleiding.ts` `verschuivingVan()`: bij `verbinding === "lijm"` is de richting = midden(nieuw) − midden(rest). De rest is de kast in `samenStand` **open** (K3 omhoog), dus het midden van de rest ligt hoog of achter. De richting volgt niet uit de contactzijde. |
| R2 | **Delen die al vast zitten, bewegen niet mee.** | o4 st. 11: de romp schuift, het schot SK (al in de romp gelijmd) blijft zweven. | `aanzichtVan()`: `nieuweDelen` = alleen de blokken van het laatste onderdeel. Eerdere samenvoegingen (schotten, legplanken) horen niet bij de bewegende groep. |
| R3 | **Gastheer in een stand die niet past bij de handeling.** | o2 st. 10 en o3 st. 11: kast helemaal open, terwijl de tekst zegt "Klap de kast dicht over de romp"; D7 st. 12: middenklep open terwijl de kappen eroverheen schuiven. | `samenStand()`: één regel voor alle samenvoegingen (`open = 1` als er scharnieren zijn). |
| R4 | **Lade half in een vak, plus nog 40 % extra.** Lades staan los naast de romp; niet zichtbaar in welk vak. | D2 st. 18 (lades naast de romp), D6 st. 9 (4 lades ver weg, 1 onzichtbaar), o3 st. 16. | `samenStand` zet `lades: 0,5` én `verschuivingVan` schuift nog 0,4 × maat. Geen markering van het doelvak. |

### B. Kijkhoek

| # | Fout | Voorbeelden | Oorzaak |
| --- | --- | --- | --- |
| R5 | **Tekening van onder, zonder dat de lezer het weet.** Het model staat dan ondersteboven; "boven" en "onder" in de tekst kloppen niet met het beeld. | 23 van 212 stappen. Ook samenvoegstappen: o5/D2 "Legplanken plaatsen", D3 "Klep: scharnier", D4 "Schalen: scharnieren", o2 "Bak op de kast", o3a st. 7 (binnen bekleden van onder). | `kiesKijk()` (`kern/zicht.ts`): onder 40 % zichtbaarheid kiest hij de beste van alle 6 hoeken, ook "onder-…". Bij een bekleedstap buiten staat alleen "boven-voor-rechts" in de voorkeur; daarna valt hij terug op alle hoeken. Geen tekst "omgedraaid" of symbool. |
| R6 | **Hoofdtekening en vouwreeks uit een andere hoek.** Links K3-K2-K1, rechts K1-K2-K3. | o2 st. 7, o3 st. 8, alle "Lade buiten bekleden". | `vouwInzetten()`: een kijkhoek van onder wordt voor de inzetten vervangen door "boven-voor-rechts". |
| R7 | **Elke tekening op een andere schaal.** Een schot van 92 mm is even groot als een kast van 226 mm. Geen houvast. | o2 st. 5 (schot SK), "Lade: lusje" (lusje bijna onzichtbaar). | `pasIn()` past elk tafereel in zijn kader. Geen vaste schaal per handleiding; geen detailvergroting. |

### C. Kleur en geheugen van eerder werk

| # | Fout | Voorbeelden | Oorzaak |
| --- | --- | --- | --- |
| R8 | **Eerder papier en linnen verdwijnen.** Na "Bak buiten bekleden" is de bak weer grijs; een al beklede bak die je op de kast lijmt, is kaal oker karton. Voorblad en "Klaar" zijn helemaal grijs. | Alle templates. o2 st. 4 (buiten grijs), st. 10 (bak oker), st. 11 en voorblad (geen sierpapier, geen linnen). | `tekenBlokken()` (`teken/handleiding.ts`): kleur = linnenstrook / ACCENT (nieuw) / GRIJS. Alleen de zijden van het vlak van **deze** stap krijgen de papierkleur. Er is geen "staat van het werkstuk na stap n". |
| R9 | **Linnen in twee kleuren.** De scharnierstroken zijn altijd donkerblauw (#3b4f7a); de rest van het linnen heeft de paletkleur. Een beginner denkt: twee materialen. | o2 st. 7–9, o3 st. 8–11, kabinet, chitsu. | `LINNEN_STROOK` is een vaste kleur. |
| R10 | **"Nieuw" (oker) is dezelfde kleur als karton.** Een nieuw maar al bekleed deel lijkt onbekleed. | Alle samenvoegstappen. | `ACCENT = "#d9a441"` is zowel "nieuw" als de kartonkleur van stap 1 en "bouwen". |

### D. Scharnieren

| # | Fout | Voorbeelden | Oorzaak |
| --- | --- | --- | --- |
| R11 | **Strook dwars, of helemaal niet.** Fase a: de strook ligt dwars bovenop het dak, los in de lucht. Fase b: geen strook te zien. Fase c: geen strook, gelijk aan b. | Bakkentoren en D5 st. 4, D2 st. 13 "Deuren op de romp", D3 st. 11, D4 st. 6, D7 st. 6. | `vouwreeks()`: een strook is één rechthoek zonder vouwlijn → één fase. VR1 eist ≥ 3 fases, dus komen er "vel los boven" (h + 25) en "vel boven zijn plaats" (0,3 h + 6) bij. Daarna krijgen die fases de teksten "strook op plaat 1", "over de spleet op plaat 2", "proefvouwen". `plaatsBasis()` legt de strook op de doelgroep die het best op maat past; dat is het dak, niet de ribbe. In de hoofdtekening is de strook een dunne lijn op een hoek, vaak achter een wand. |
| R12 | **Plaat K2 (rug) is weg onder de stroken; overlap niet zichtbaar.** Twee binnenscharnieren van 33 mm op een rug van 26,5 mm overlappen 3,5 mm. De tekening toont twee blauwe banden en geen K2. | o2 st. 8–9, o3 st. 9. | Stroken worden als blokken getekend; geen doorzicht, geen maatlijn. |

### E. Vouwreeksen

| # | Fout | Voorbeelden | Oorzaak |
| --- | --- | --- | --- |
| R13 | **Fase-tekst past niet bij het deel of herhaalt.** "bodem of eerste wand plaatsen" bij een vlakke plaat; "deel 2/3/4 (spiegel) erbij, naad op de rand" bij kast binnen; "schot op de middellijn" bij een legplank; "omslaan op de bodem" bij een dekselbak zonder bodem; c en d hebben dezelfde tekst. 22 van 99 vouwreeks-pagina's hebben een dubbele fase-tekst. | o2 st. 4 en 9, o3 st. 6–7, o4 st. 10, o5 st. 5, chitsu st. 5. | `vouwreeks()`: `VOUWSOORT[vlak.type]` met een vaste tekstlijst; `tekst[Math.min(k + 1, len − 1)]` herhaalt de laatste tekst; VR4 "elk volgend deel" met "(spiegel)"; VR1 vult aan met losse vellen. |
| R14 | **Papier zweeft of snijdt door de wanden.** Fase a: vel op 0,6 h + 10 boven de bak, lijkt een deksel. Fase b: vel halverwege de wanden. Laag contrast (beige op beige, grijs skelet). Bij chitsu en kabinet: geen papier te zien in fase b–f. | Elke "binnen bekleden"; dekselbak binnen (o3 st. 7); chitsu st. 5; kabinet st. 10. | `vouwreeks()` fase "binnen": vaste lift `h * 0.6 + 10`; de rondes gebruiken `platBij()` tussenstanden die door het skelet gaan; `plaatsBasis()` negeert `binnen` (`void binnen`). |

### F. Tekenen en samenstelling

| # | Fout | Voorbeelden | Oorzaak |
| --- | --- | --- | --- |
| R15 | **Verkeerde tekenvolgorde.** Een deel achter een wand wordt erover getekend, of omgekeerd. | D2 st. 12: de driehoek onder de bodem staat tussen de legplanken; o3 st. 11 en o2 st. 10: dekselbak en K3 door elkaar. | `tekenvolgorde()` (`teken/isometrie.ts`): sorteert op omhullende dozen. Gedraaide platen en gestapelde delen geven een kring; dan kiest hij "het verste blok". |
| R16 | **Delen van het onderdeel ontbreken in de hoofdtekening.** | Bakkentoren st. 5–6 (helft buiten: alleen WK, WL weg); kabinet st. 10 (K4 weg, pennen op K2); o2 st. 9 (K2 weg, K3 schuin). | Combinatie van `stand` (scharnieren open in `eigenDraaiing`), `doorsnede` (AZ2: wanden weglaten) en `opTafel()`. De lezer ziet niet dat een wand is weggelaten. |
| R17 | **Sluiting half getekend.** Pen te zien, lus niet; pennen zweven los van de plaat. | Chitsu A/B/C st. 4, kabinet st. 9, bakkentoren st. 7. | Alleen de pen is een blok; de lus en de sneden zijn geen geometrie. |
| R18 | **Interne namen in de PDF.** "bak2 bouwen (× 2)", "Onderdeel: onderdeel.bak2", "helftA.buiten", "bak1.binnen", "koker.binnen" op de papierpagina's. | App-export bakkentoren met "Bekleed alle bakken" uit; papierpagina's van D4, D6, bakkentoren. | `tekstVan()` valt terug op de sleutel zonder prefix; `laagNaam()` kent de nieuwe vlakken per exemplaar niet. |

## 3. Wat een beginner mist (ook als niets "fout" is)

- **Eén handeling per beeld.** Nu toont één beeld het eindresultaat van de stap. "Lijm de bak op K1, tegen de rug, met de uitsteek uk aan de voorkant" heeft drie handelingen; geen ervan is te zien.
- **Waar komt de lijm.** Geen lijmvlak, geen arcering op de hoofdtekening.
- **Waar precies.** Geen maat of aanslag (uitsteek uk, mal 42 mm, "tegen de rug"). De mal van GV3 is niet getekend.
- **Binnen in een gesloten deel.** Schotten, legplanken, bakken en lades verdwijnen achter wanden. Een wand weglaten (doorsnede) maakt het model vreemd.
- **Oriëntatie.** Geen tafel, geen "voorkant"-markering, geen pijl "draai om".
- **Herkenbaarheid tussen stappen.** Hetzelfde onderdeel heeft per stap een andere hoek, schaal en kleur.

## 4. De ideeën van de gebruiker, getoetst

| Idee | Lost op | Opmerking |
| --- | --- | --- |
| Meer plaatjes per stap | R1–R4, R13–R14, deel van §3 | Alleen als elk plaatje één handeling is (voor → actie → na). Meer plaatjes van de huidige generator geven meer van dezelfde fouten. |
| Skelet transparant bij een inzet | R15, R16, §3 "binnen" | Werkt goed met een vaste kijkhoek van boven-voor. Transparante wanden met lijnen; het nieuwe deel vol. Vervangt de doorsnede (AZ2). |

## 5. Oorzaken samengevat

| Oorzaak | Fouten |
| --- | --- |
| O1 Geen model van de handeling (plaatsen, schuiven, omklappen) per samenvoeging | R1, R2, R3, R4 |
| O2 Automatische kijkhoek zonder regel "altijd van boven, tenzij expliciet omgedraaid" | R5, R6 |
| O3 Geen werkstuk-staat per stap (welke zijden al bekleed zijn, met welk papier) | R8, R9, R10 |
| O4 Eén algemene vouwgenerator met vaste tekstlijst en opvulfases | R11, R13, R14 |
| O5 Schildersalgoritme op omhullende dozen | R15 |
| O6 Elk tafereel apart geschaald; delen weggelaten zonder aanduiding | R7, R12, R16 |
| O7 Geometrie voor sluiting ontbreekt; tekstsleutels ontbreken | R17, R18 |
| O8 Geen beeldtest: de tests controleren dekking en volgorde, niet wat de tekening toont | alle |

## 6. Bestanden

- App-exports: `boxbuilder.dev/analyse 01 Scharnierdoos Li150.pdf`, `boxbuilder.dev/analyse 02 Bakkentoren 3 lagen bak1 sier2.pdf`.
- Code met de oorzaken: `kern/handleiding.ts` (`samenStand`, `verschuivingVan`, `aanzichtVan`), `kern/zicht.ts` (`kiesKijk`), `teken/handleiding.ts` (`tekenBlokken`, `stapPaginaH20`), `teken/tafereel.ts`, `teken/isometrie.ts` (`tekenvolgorde`), `kern/bekleding/vouwreeks.ts` (`vouwreeks`, `plaatsBasis`), `pdf/inzetten.ts` (`vouwInzetten`).
