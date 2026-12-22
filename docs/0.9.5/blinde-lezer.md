# Blinde lezer 0.9.5 (MT57, MH13)

Stap G van ronde 0.9.4 "lades" (versie 0.9.5). De blinde lezer leest de nieuwe en de gewijzigde beelden van deze ronde. Hij is een aparte agent zonder context. Hij krijgt een map met beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, met de legenda's, drie keer de kolom NODIG en twee pagina's met een vel. Per beeld schrijft hij op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. Daarna is elke rij beoordeeld met de maat van MH13: **een verschil in handeling, deel of plaats is een fout.**

| Ronde | Map | Echte zinnen | Antwoord | Inhoud |
| --- | --- | --- | --- | --- |
| g1 | `docs/0.9.5/blind-g1/` | `blind-g1-steekproef.json` | `blind-g1-antwoord.json` | 60 beelden van zeven ontwerpen, 3 keer NODIG, 2 vellen, de legenda's |
| g2 | `docs/0.9.5/blind-g2/` | `blind-g2-steekproef.json` | `blind-g2-antwoord.json` | 26 herstelde of verwante beelden, 7 legenda's |
| g3 | `docs/0.9.5/blind-g3/` | `blind-g3-steekproef.json` | `blind-g3-antwoord.json` | 34 herstelde of verwante beelden van elf ontwerpen, gelezen door twee lezers (ieder de helft), met de legenda's |

De zeven ontwerpen:

| Naam | Ontwerp | Waarom | Beelden |
| --- | --- | --- | --- |
| ladekastje | de kaart "Ladekastje met frontplaten" (MT55) | LK-groep van 2, frontplaat met knop, bakje en schot in een lade | 18 |
| lade-niveau-lusje | `modulair-lade-012@klein`, een niveau in de lade | steunen en niveau in een lade, frontplaat met lusje | 10 |
| lade-in-bak | een lade in een losse bak (LN1) | losse bak met een tussenbodem en een lade met een bak | 11 |
| lk-niveau-boven | `modulair-lade-008@klein`, een LK-groep met een niveau erboven | ladeplank, strook, steunen, frontplaat | 7 |
| lk-scharnier | `modulair-lade-031@klein`, een LK-groep bij een scharnier | strook om de bak, drie lades met frontplaat | 4 |
| lk-magneet | `modulair-lade-016@klein`, een LK-groep in een Magneetdoos | strook om de bak, frontplaat van 1,5 | 5 |
| lk-vierkant | `modulair-lade-vierkant-2-voor` | binnenvel bij een vierkante bodem (V490) | 5 |

Bij g3 komen er vier bij: bak-achter (`modulair-lade-001`, een lade achter in een losse bak), bak-links (`modulair-lade-029`, links), fp-naast-links en fp-naast-rechts (`modulair-lade-022` en `-017`, twee frontplaten naast elkaar, links en rechts).

Beelden maken:

```
MAP=docs/0.9.5 EXPORT085=1 ZWAAR=1 KAART=ladekastje,lade-niveau-lusje,lade-in-bak,lk-niveau-boven,lk-scharnier,lk-magneet,lk-vierkant npx vitest run tests/h27-export-085.zwaar.test.ts
BEELDEN="ladekastje:3e,5b,5c,6a,6b,10a,11a,12c,12e,13a,13b,13c,14a,19a,23a,24a,27a,29b;lade-niveau-lusje:15b,15c,19a,20a,23a,23b,24a,24b,24c,29b;lade-in-bak:9d,10c,13c,18b,21b,26a,27a,27b,27c,32a,33b;lk-niveau-boven:5b,10a,11b,12b,24c,25c,39b;lk-scharnier:3e,6a,31a,39b;lk-magneet:4d,4e,16c,38a,40b;lk-vierkant:3d,4b,4d,4e,4f" NODIG="ladekastje:10,17;lade-in-bak:13" BLADEN="ladekastje:38,42" ZAAD=95 node scripts/blind-090.cjs docs/0.9.5/svg docs/0.9.5/blind-g1 docs/0.9.5/blind-g1-steekproef.json
BEELDEN="ladekastje:3e,5c,12c,13c;lade-niveau-lusje:24a,24b;lade-in-bak:10c,10d,21a,21b,27b,27c;lk-niveau-boven:9c,24c,25c;lk-scharnier:3b,3d,32a,32b;lk-magneet:4c,4d,16c,33a,33b;lk-vierkant:3d,5c" ZAAD=96 node scripts/blind-090.cjs docs/0.9.5/svg docs/0.9.5/blind-g2 docs/0.9.5/blind-g2-steekproef.json
BEELDEN="ladekastje:3b,3c,3d,3e,3f,3g,27a;lade-niveau-lusje:3g;lade-in-bak:10b,10c,10d,10e,10f,10g,10h,10i,27b;lk-niveau-boven:3g,10a,24c;lk-scharnier:5b,6b,32a,37a;lk-magneet:4d,4e,16c;lk-vierkant:5c,9a;fp-naast-rechts:27a;fp-naast-links:35a;bak-links:19a,25b;bak-achter:6f" ZAAD=97 node scripts/blind-090.cjs docs/0.9.5/svg docs/0.9.5/blind-g3 docs/0.9.5/blind-g3-steekproef.json
```

De beelden van g1, g2 en g3 zijn gemaakt vóór het herstel dat op hun lezing volgde; dezelfde opdracht geeft nu de herstelde beelden. (stap 10 van lade-in-bak heeft nu tien beelden, 10a–10j.)

## Uitkomst

| | g1 | g2 | g3 |
| --- | --- | --- | --- |
| Beelden met een zin | 60 | 26 | 34 |
| Goed gelezen (handeling, deel en plaats gelijk) | 54 | 22 | 30 |
| Verschil in handeling, deel of plaats (MH13) | **6** (011, 016, 027, 032, 034, 041), alle zes van deze ronde, alle zes hersteld (027 en 034 pas na de controle van stap G) | **4** (007, 018, 019, 026), alle vier van deze ronde, alle vier hersteld | **4** (004, 005, 017, 031), alle vier van deze ronde, alle vier hersteld |
| Een zin die niet klopt, maar een beeld dat goed gelezen is | 2 (015, 024); hersteld | 1 (006); hersteld | 1 (017, ook bij de verschillen geteld); hersteld |
| Een maat of hulplijn die verkeerd staat of ontbreekt | 5 (031, 046, 055: de hoekmaat; 037: de hoogte van de gleuf; 019: de code van het front); hersteld | 3 (011, 025: de oranje lijn op de knip; 013: de hoogte van de gleuf); hersteld | 1 (028: de maat achter de plaat); hersteld |
| NODIG (3) en vel (2) | goed gelezen; één vraag over een oude naam (nodig-3, O-095-10) | niet in de steekproef | niet in de steekproef |
| Bevindingen | G-1 … G-7, G-11 en G-13 (de frontplaat) hersteld; G-8, G-9, G-10, G-12, G-14 en G-16 open; G-15 gesloten met een reden | G-1 … G-5 en G-7 goed gelezen; G-6 opnieuw hersteld; G-17 … G-20 hersteld; G-10, G-13 en O-095-15 hersteld bij een lade in een losse bak | G-25 … G-30 hersteld (lezers); G-31 … G-35 hersteld (controle); open O-095-23 … O-095-29 |

## Verschillen (MH13)

| Nr. | Beeld | Zin | De lezer | Oordeel |
| --- | --- | --- | --- | --- |
| 011 | lade-in-bak 27b | "Schuif de lade helemaal in vak 1 van losse bak 1." | plaats het kleine stukje en meet na | **Verschil in handeling en deel.** Het lusje had een oranje contour en de pijl wees erop. **Hersteld (G-1).** |
| 016, 032 | lade-in-bak 21b, lade-niveau-lusje 24b | "Steek het lusje door de snede." | het lusje onder of achter de wand; geen sleuf te zien | **Verschil in plaats.** De pijl bedekte de gleuf en het lusje hing vlak voor het front. **Hersteld (G-2).** |
| 041 | lk-magneet 4d | "Vouw de strook om naar wand 1, de lange wand, en wrijf aan." | klap wand B op | **Verschil in deel.** Het vel had het label "strook" en geen P-code; het las als de wand zelf. **Hersteld (G-4).** |
| 027, 034 | lk-magneet 38a, lk-scharnier 31a | "Houd LF3 (LF1) tegen de wand: rondom 3 over de opening." | controleer of de lade past of loopt | **Verschil in handeling en deel.** De plaat stond al op haar plaats, zonder pijl en zonder maat. Eerst ten onrechte als goed geteld. **Hersteld na de controle (G-13).** 049 (ladekastje 27a) is een grensgeval: de lezer noemt de plaat, maar vraagt of zij al vastzit; hetzelfde herstel. |

## Bevindingen

### G-1: de lade helemaal inschuiven (hersteld)

Bij een lade met een lusje was het lusje een actiedeel en eindigde de pijl op het lusje. Nu is alleen het front het actiedeel, en de pijl duwt naast het lusje tegen het front.

### G-2: het lusje door de gleuf (hersteld)

De pijl eindigt nu op de gleuf en het lusje hangt 28 mm van het front, dus de gleuf is te zien, ook in de loep. Bij het nakijken bleek een front achter in beeld van binnen getekend (lk-magneet 33a, 33b): de pijl liep over de bovenrand. Snijden en insteken tonen nu altijd de buitenkant. De lezer miste ook de hoogte van de gleuf (037): de zin en het beeld geven haar nu ("opzij 60, onder 26 mm").

### G-3: hoeken afknippen van de frontplaat (hersteld)

De frontplaat staat rechtop, maar de maat was getekend voor een liggende plaat: verticaal, of zelfs in het karton (031, 046, 055). Nu ligt zij in het vlak van het vel, van een bovenhoek van de plaat haaks op de knip, en het getal is rond zoals in de zin (4,2; 5,7; 2,1).

### G-4: de strook om de bak en de band om de losse bak (hersteld)

Elk beeld van de strook bij een LK-groep noemt nu het vel (P1), in het beeld en in de zin. Bij een losse bak met een lade zei de zin "Vouw de korte wand omhoog tegen de bak"; het beeld toont het vel dat om de hoek gaat, en zo las de lezer het (024). Nu: "Vouw het vel om de hoek tegen MB1 en wrijf aan."

### G-5: losse driehoekjes op de tafel (hersteld)

De sneden van 45° bij de opening maken kleine hoekjes die eraf vallen. Zij bleven in elk volgend beeld op de tafel liggen (014, 057). Nu staan zij alleen in het beeld van het insmeren.

### G-6: het vel om de ladeplank (hersteld)

De zin zei "over de bovenrand", maar de plank ligt plat (015). Nu: "Vouw het vel om de voorrand naar de onderkant en wrijf aan."

### G-7: de frontplaat aandrukken (hersteld)

De frontplaat hing 20 mm van het front en de lijn van LV1 eindigde op de plaat (019). Nu hangt zij 36 mm ervan, en de lijn van LV1 komt op het groene lijmvlak uit. De lijn begint nog wel bij de rand van de plaat.

### Open: oude recepten (niet hersteld, G22)

Een herstel verandert de beelden van bestaande kaarten. Geen van deze punten gaf een verschil in handeling, deel of plaats. G-11 en een deel van G-13 stonden hier ten onrechte: de ladeplank en de frontplaat zijn nieuw in 0.9.5. Zij zijn na de controle hersteld (zie "Herstel na de controle").

| Bevinding | Beelden | Punt | Voorstel |
| --- | --- | --- | --- |
| G-8, O-095-9 | 003, 017, 018, 023, 056 | Een los cijfer 1 zonder cirkel is het vaknummer (HM6); het leest als een volgorde. | "vak 1" in plaats van "1" |
| G-9, O-095-10 | nodig-3 | Een losse bak die breder dan lang is: "Lange wand" 116 en "Korte wand" 143. | de namen naar de maat, of "zijwand" en "voor- en achterwand" |
| G-10, O-095-11 | 001, 011, 018, 051, 052, 060 | De lussen van een losse bak zijn grijs en hebben geen code. | in elk beeld één keer het label "lus" |
| G-11, O-095-12 | – | De hoogte van een **legplank** (oude kaarten) staat in de uitleg (de mal), niet in het beeld. De ladeplank (039, 050, 054, 035): hersteld. | een beeld met de mal, zoals nu bij de ladeplank |
| G-12, O-095-13 | 018, 019, 022, 025, 044, 052, 060 | Lange aanwijslijnen kruisen het beeld en elkaar. | een code zonder zichtbaar vlak van betekenis weglaten |
| G-13, O-095-14 | – | Het teken "meet na" zonder maat in het beeld, bij de oude lades. De frontplaat (005, 010, 027, 034, 049) en de lade in een losse bak (011): hersteld. | het teken alleen met een maat |
| G-14, O-094-14 | 036, 053, 059 | Steunen: de lijm op de achterkant is niet te zien, en de wrijfpijl staat op de bodem. | met O-094-14: de wand als rest, de pijl op de steun |

De snede voor een lusje zonder frontplaat geeft nog geen hoogte in de zin (lade-in-bak 21a); dat is de zin van alle oude lades (O-095-15; voorstel: dezelfde zin als bij de frontplaat).

### G-15: gesloten met een reden

- **Geen lijm in het beeld** (001, 017, 025, 039, 045, 052): de lijm staat in het beeld ervoor of in NODIG; "los" en "gelijmd" staan in de zin en de uitleg. De lezer krijgt die niet.
- **LF1 staat klaar naast de kast** (009) en **LF1 rechtop** (021): het deel voor het volgende beeld (HM7 a) en de eerste stand van het recept; de handeling leest hij goed.
- **LG1 staat op twee platen** (009, 023) en LV1 op twee wanden: gelijke delen hebben dezelfde code.
- **"op B", "op C"**, de breuklijn en de streeplijnen (002, 013, 026, 047, 057): het vel wordt goed gelezen.
- **De kubus en de V-kant** (010, 027, 038, 044): de lade gaat open aan de kant die in het ontwerp staat; de kubus draait mee met de camera.
- **Klaar-beelden** (004, 038, 043, 044, 051, 058): zij hebben geen handeling; de lezer leest dat ook zo.
- **0,5 mm van het vel af** (vel-1): dat is de maat van het deel op een A4-vel.

### G-16: gewicht op een staand front (open, O-095-16)

Twee keer vraagt de lezer hoe hij gewicht legt op een front dat rechtop staat (008, 019). De zin en de uitleg van frontplaat passen zeggen alleen "laat drogen onder gewicht" (FP3). Geen verschil in handeling, deel of plaats. Voorstel, een keuze voor de gebruiker: "Leg de doos op zijn achterkant, met het gewicht op de frontplaat", of klemmen in plaats van gewicht.

## Tweede lezing (g2)

Een andere lezer zonder context las 26 beelden: de herstelde beelden van g1 en verwante beelden uit andere ontwerpen. Van de vier verschillen van g1 zijn er drie weg: de lade schuift nu met haar front naar binnen (003), het lusje gaat door de gleuf (004, 016, 017, 023) en de strook leest als vel (002, 014, 021, 024). Het vierde, de losse bak, toonde een nieuw gebrek (007).

### Verschillen (MH13)

| Nr. | Beeld | Zin | De lezer | Oordeel |
| --- | --- | --- | --- | --- |
| 018, 019, 026 | lk-vierkant 5c, lk-niveau-boven 9c, ladekastje 5c | "Vouw het vel om de voorrand naar de onderkant en wrijf aan." | vouw het vel dubbel op zichzelf; "of er iets tussen zit"; 019 vouwt van achter naar voren | **Verschil in deel en handeling** (019 ook in plaats). De plank LG1 was niet te zien. **Hersteld (G-6, G-20).** |
| 007 | lade-in-bak 10d | "Vouw de omslagen om de randen van de opening en wrijf aan." | acht pijlen; "een uitstekend stukje links, niet te begrijpen" | **Verschil in plaats.** Het beeld was fout: de opening van het vel lag bij de achterwand. **Hersteld (G-17).** |

003, 011, 020 en 025 zijn goed gelezen, met een twijfel die ook hersteld is. De andere 18 zijn goed gelezen.

### G-6, opnieuw: het vel om de ladeplank (hersteld)

Het vel lag boven op de plank en ging er onderdoor. Van boven gezien is dat een vel dat dubbel gaat. Nu ligt het vel met de lijm naar boven, komt LG1 op de achterste helft ("Leg LG1 op de lijm van vel P14, op de merktekens") en gaat de voorste helft over de plank ("Vouw het vel om de voorrand over LG1 en wrijf aan"). De code LG1 staat in beide beelden. De plank is aan beide kanten geheel bekleed, dus het werkstuk is hetzelfde.

### G-17: de band om een losse bak met een lade (hersteld)

De band vouwde als een kruis vanaf het midden van het vel. De opening van het vel kwam zo bij MC1, tegenover de opening van de bak, en een omslag ging door de bodem omhoog. Nu gaat de band als strook om de bak: begin tegen MB1, dan om de hoek tegen WB1, MB1 en MC1, dan de omslagen. Elke zin noemt de wand met haar code. In de andere ontwerpen met een lade in een losse bak paste de band ook ondersteboven (lade-009, -023, -024) of vanaf de wand ertegenover (lade-001, -029) even goed. De stand telt nu waarbij de opening van het vel bij de opening van de bak ligt; de omslagen gaan haaks onder de bodem en haaks om de kopse kant van de wand.

### G-18: de hoeken van de frontplaat (hersteld)

De oranje lijn liep langs het vel, maar niet langs de vier schuine hoeken: juist daar wordt gesneden (011, 025). Bij een plaat van 1,5 (015) liep zij wel door. Nu altijd.

### G-19: de zin bij de omslagen onder en om de opening (hersteld)

In 006 vouwen drie omslagen onder de bodem en één om de rand van de opening. De zin noemde alleen de opening. Nu: "Vouw de omslagen onder de bodem en om de opening, en wrijf aan."

### G-20: de vouw aan de zichtbare rand van de ladeplank (hersteld)

De lezer van 019 vouwde van achter naar voren, en zo stond het in het beeld: de vouw lag aan de achterrand van de plank, de zin zei voorrand. Een vel past in twee standen even goed op de plank. In 14 van de 27 bekeken ontwerpen met een ladeplank lag de vouw aan de verkeerde kant (de rand die in de opening te zien is, bleef dan kaal in de beelden). Nu ligt zij altijd aan de kant van de lades.

### Lade in een losse bak: G-10, G-13 en O-095-15 (hersteld, alleen daar)

De lezer zag de lussen van de bak en het lusje als strookjes om de speling te vullen (003, 020), en "meet na" zonder maat. In 27b en 27c staan nu de namen "lus" en "lusje"; "meet na" staat niet meer bij 27b (het beeld erna is de controle). De gleuf in het front (013) heeft nu ook haar hoogte: "Snijd een snede van 6 mm in LV1: opzij 68, onder 11,7 mm"; dat geldt ook bij een LK-groep zonder frontplaat. Het front is niet langer kaal grijs.

### Open na g2

| Bevinding | Beelden | Punt | Voorstel |
| --- | --- | --- | --- |
| O-095-17 | 006, 007 | Meer pijlen dan nummers: een pijl zonder nummer heeft geen vaste volgorde (HS28). De lezer weet dat niet; ook een oud recept. | een regel in de legenda, of elke pijl een nummer |
| O-095-18 | 006, 010, 014 | De zigzaglijn (het vel is afgebroken getekend, BB6) staat niet in de legenda. | een regel in de legenda |
| O-095-19 | 004, 005, 008, 016, 017, 022, 023 | Hoe ver het lusje naar binnen gaat, staat niet in dit beeld; de maat p loopt tot het midden van de gleuf, maar dat staat er niet. De zinnen van alle lades (G22). | "tot het midden" in de uitleg van lusje |
| O-095-15 | – | De oude lades zonder nieuwe keuze houden de snede zonder hoogte (G22). | dezelfde zin als nu bij een losse bak |
| O-095-20 | 013 | **Hersteld in stap H** (`werkstukStaat`: het buitenvel van elke lade zonder frontplaat dekt ook het front; zie `paginacontrole.md`). Was: Bij een LK-groep zonder frontplaat kan het front in het snijbeeld nog kaal grijs zijn. Met het doelvlak verandert daar de camera van de hele lade, en worden twee binnenbeelden slechter. | een doelvlak dat niet meetelt voor de camera van de groep |

| O-095-21 | g1: 040 | Bij een frontplaat rechts ligt de plaat die wacht links achter de doos, en is zij grotendeels verborgen (`naast` in `frontplaat.ts`). De handeling leest de lezer goed. | de plaat vóór de doos leggen |
| O-095-22 | – | `modulair-lade-032@klein`: een lade met een opening van een deel van de wand, zonder keuze van 0.9.5, houdt het oude recept: de vierde wand zit in "Vouw alle omslagen", en de losse hoekjes blijven liggen (G22). | hetzelfde recept als bij de nieuwe lades (G-5, G-22) |

G-8, G-9, G-10, G-12, G-14 en G-16 (gewicht op een staand front: 001, 009) blijven staan. Zonder verschil en gesloten zoals in G-15: geen lijmteken bij het vouwen (002, 006, 010, 012, 014, 018, 021, 024, 026: de lijm staat in het beeld ervoor), de V-kant van de kubus (004, 008, 020), LG1 of LV1 op twee delen (001, 013, 016), één hoek bemaat (011, 015, 025: de zin zegt "de hoeken"), "wand C" bij een vierkante bodem (010: alle wanden zijn even lang; de zin zegt "lange wand").

### Zelf nagekeken

De nieuwe beelden: ladekastje 3e, 5a–5c, 12c, 13c, 23a; lade-in-bak 10a–10h, 21a, 21b, 27b, 27c; lk-niveau-boven 9b, 9c, 25c; lk-magneet 16c; lade-niveau-lusje 24a; en de band om de losse bak in lade-001, -009, -023, -024 en -029.

### Herstel na de controle (niet blind gelezen)

De controle van stap G vond fouten die beide lezers niet zagen of die verkeerd geteld waren. Het herstel hieronder, en alles wat na g2 is hersteld (G-6 opnieuw, G-10, G-17 … G-20 en de gleufhoogte), is **niet opnieuw blind gelezen**; het is alleen zelf nagekeken en met tests vastgelegd (`tests/h27-095-herstel-g2.zwaar.test.ts`, `tests/h27-095-strook-drie.test.ts`).

- **G-13, de frontplaat passen (hersteld):** de plaat hangt 36 mm los voor de wand, met een pijl, richtlijnen en de maat 3 in het beeld: "Houd LF1 los tegen de wand: rondom 3 over de opening." Is de opening zo breed als de wand (elke LK-groep over de hele wand), dan klopt "rondom 3 over de opening" niet: de plaat stopt aan het eind van de wand (FP2). Dan: "Houd LF2 los voor de opening, in het midden, 52 van de onderrand", met die hoogte in het beeld (0,5 staat alleen in de zin).
- **G-11, de ladeplank (hersteld):** de mal ligt in het beeld onder de voorrand van de plank, met haar hoogte: "Zet de ladeplank op de mal van 47,5 mm, tussen de wanden" en "Druk de ladeplank aan op de mal van 47,5 mm."
- **G-21, het buitenvel van een LK-groep (hersteld):** ontbreekt de wand van de opening helemaal, dan was het vel toch een strook om vier wanden, en een stuk stak in de lucht (lade-025, lade-028). Nu is het vel een strook om de drie wanden, zonder naad, met aan elk eind een omslag om de kopse kant (2) en 15 naar binnen. De maat van dit vel verandert dus ook op de vellen.
- **G-22, de wanden van de strook (hersteld):** een wand zat in "Vouw de bovenrand" of "Vouw de omslagen", of de telling begon bij 1 of sloeg een nummer over. Nu heeft elke wand een eigen beeld: het begin is wand 1, dan wand 2, 3 (en 4).
- **G-23, de omslagen naast de opening (hersteld):** in lade-007, -008 en -012 stak een omslag van 13 mm naar buiten. Hij vouwt nu om de rand naar binnen. Oude kaarten met hetzelfde beeld (Ladedoos) blijven zoals zij zijn (G22).
- **G-24, het vel van de bodem (hersteld):** in lade-in-bak 10i was de losse bak weer kaal; in het insmeerbeeld staat de strook er nu om, ook bij een LK-groep. In 10j is het voorste stuk MB1 doorzichtig: het dekt de bodem af die op het vel komt (KH5). Dat blijft; het oogteken staat erbij.

De twaalf beelden van g1 met een opmerking die hierboven nog niet genoemd zijn, en 051:

| Beeld | Vraag van de lezer | Afgehandeld |
| --- | --- | --- |
| 012 (knop) | geen teken voor prikken of vastzetten; 24,8 is lastig af te zetten | gesloten: de zin zegt beide ("Prik een gat …", "Zet de knop vast"); het recept van elke knop (G22); de maat is het midden van de lade |
| 020 (schot in lade) | van waar tot waar loopt 67,5; geen lijm | gesloten: de maat loopt van de wand tot de peillijn van het schot (HS23), hetzelfde recept als in elke bak (G22); de lijm: G-15 |
| 028 (spiegel boven de opening) | de richting van de vouw; grijze stroken zonder code | gesloten: goed gelezen; het recept van BK1 bij elke lade (G22). De grijze stroken zijn de lussen: G-10 |
| 029 (front van de frontplaat) | het karton heeft geen code; geen volgorde bij de pijlen | gesloten: het vel dekt de plaat af en 12c noemt LF1; de volgorde: O-095-17 |
| 030 (losse bak in de lade) | waarop rust de bak | gesloten: de zin zegt "tot op de steunen"; de steunen zijn in de stappen ervoor geplaatst |
| 033 (WB1 lijmen) | de loep bedekt de punt van de pijl; weinig groen | gesloten: goed gelezen, met de juiste maat; het recept van elke strook boven een opening (G22) |
| 034 (frontplaat) | past de lade | een verschil: hersteld (G-13) |
| 035 (ladeplank aandrukken) | hoogte; de pijl alleen op de bovenste plank | de hoogte: hersteld (G-11); één wrijfpijl per beeld (MH1), de zin noemt het deel |
| 040 (lijm op LV1) | de streeplijn binnen de lijm; LF1 verborgen | de streeplijn is de rand waar de plaat komt (gesloten); LF1 verborgen: open, O-095-21 |
| 042 (lusje binnen) | geen maat, geen groen | gesloten: het lusje zit al in de gleuf, die de plaats geeft; het recept van alle lades (G22), met O-095-19 |
| 048 (strook lk-scharnier 3e) | om de hoek of naar binnen; het lange stuk steekt los uit | hersteld (G-21, G-22): elke wand eerst, dan de omslag om de kopse kant |
| 049 (frontplaat 2) | zit de plaat al vast; geen maat | hersteld (G-13) |
| 051 (klaar, open) | de losse bak zweeft boven de doos | gesloten: een klaar-beeld (G-15). De lade in een losse bak schuift pas als de bak uit de doos is (LN2, B5); het open beeld toont hem daarom erboven |

De punten van deze ronde uit de lezingen zijn O-095-9 … O-095-22. Hersteld binnen 0.9.5: O-095-12 (ladeplank), O-095-14 (frontplaat, losse bak), O-095-15 (losse bak en LK-groep); hun rest in oude ontwerpen blijft open. De andere zijn open.

Zelf nagekeken na dit herstel: ladekastje stap 3, 6, 13 en 27; lk-niveau-boven 3, 10, 25 en 33; lk-scharnier 3, 6, 31, 34 en 37; lade-in-bak 10a–10j; en stap 3 van lade-005 en -019.

## Derde lezing (g3)

Twee andere lezers zonder context lazen samen 34 beelden (ieder 17): het herstel na de controle, de tweede keer herstelde beelden en verwante beelden uit andere ontwerpen. Goed gelezen: de ladeplank (007, 019, 022, 024), de frontplaat op haar plaats (008, 020, 023, 028), de gleuf met haar hoogte (001, 002, 027), de hoeken (032, 034) en de meeste beelden van de strook en de band.

### Verschillen (MH13)

| Nr. | Beeld | Zin | De lezer | Oordeel |
| --- | --- | --- | --- | --- |
| 004 | ladekastje 3c | "Vouw de strook om naar wand 2, de lange wand, en wrijf aan." | het papier gaat links tegen C; het zit al op B | **Verschil in deel en plaats.** Het deel dat vouwt had geen contour: al zijn randen zijn vouwlijnen. **Hersteld (G-25).** |
| 005, 031 | bak-links 25b, lade-in-bak 27b | "Schuif de lade helemaal in vak 1 van losse bak 1." | zet de losse ladevoorkant in de opening | **Verschil in deel.** De lade stond al dicht; alleen haar front was te zien. **Hersteld (G-27).** |
| 017 | bak-achter 6f | "Vouw de lange zijden om en wrijf aan." | vouw het laatste stuk om de hoek tegen MC1 | **Verschil in handeling:** het beeld is goed en goed gelezen, de zin was fout. **Hersteld (G-26).** |

### Hersteld na g3

- **G-25, de contour van de strook:** het deel dat vouwt heeft nu rondom een oranje lijn; alleen zijn eigen vouwlijn blijft een streep-puntlijn. Ook de losse stukjes oranje lijn (010, 011, 017) en het begin zonder contour (012, 021) zijn weg.
- **G-26, twee wanden met dezelfde code:** "Vouw het vel om de hoek tegen de andere MC1 en wrijf aan."
- **G-27, de lade in de losse bak:** zij steekt in dit beeld nog 40 uit. De zijden en het bakje zijn te zien en de pijl duwt haar erin.
- **G-28, het vel onder de ladeplank (022):** het vrije deel draagt zijn code (P16), niet "omslag".
- **G-29, de mal (007, 024):** het grijze strookje heet in het beeld "mal".
- **G-30, de maat 3 van de frontplaat (028, 023):** de maat ligt bij de bovenhoek van de opening. De loep toont nu die hoek.

### Alle andere opmerkingen van g3

| Beelden | Vraag van de lezer | Afgehandeld |
| --- | --- | --- |
| 003, 013, 018, 033 | waarop komen de onderflappen: binnen op de wand of onder de bodem | open, O-095-23. De bodem is weggelaten om de flappen te tonen; de zin zegt "onder de bodem" |
| 003, 013, 018, 026, 029, 033 | pijlen zonder nummer | open, O-095-17 |
| 004, 009, 012, 016, 021, 030 | de zigzaglijn staat niet in de legenda | open, O-095-18 |
| 001, 002, 027 | loopt de maat tot het midden of tot het begin van de gleuf; waarvoor is de gleuf | open, O-095-19 (de maat); gesloten: het lusje komt in het volgende beeld, en de zin noemt wat gesneden wordt |
| 027 | LV1 is grijs aan de buitenkant | hersteld in stap H, O-095-20 |
| 003, 013, 014, 025, 026, 033 | een doorzichtige wand heeft geen code | gesloten: een geest draagt geen code (KH5); hij staat er alleen om erdoorheen te kijken |
| 006, 009, 010, 011, 012, 016, 017, 021, 025, 030 | geen lijm- of wrijfteken | gesloten (G-15): de lijm staat in het beeld ervoor, "wrijf aan" in de zin |
| 008, 020, 023, 028 | passen of ook lijmen | gesloten (G-15): het vinkje is passen; de lijm komt in het volgende beeld |
| 005, 018, 023, 028, 030, 031 | de kant V van de kubus; het werkstuk is gedraaid zonder teken | gesloten (G-15): de lade gaat open aan de kant van het ontwerp; de kubus is het teken van de camera |
| 005, 031 | de lussen zweven | gesloten voor deze beelden: zij heten "lus"; de rest: O-095-11 |
| 005 | WB1 is buiten gestippeld | een echte fout, hersteld (G-34) |
| 007 | de hoogte staat alleen bij het onderste LG1 | gesloten: de mallen zijn gelijk en de zin noemt de maat; de andere twee liggen op dezelfde mal |
| 008, 016, 020, 028, 030 | codes en hulplijnen lopen door elkaar | open, O-095-13 |
| 012, 021 | geen maat van de overstek | gesloten: de merktekens op het vel geven de plaats (H25) |
| 014, 015 | waar komt het vel; P3 ligt deels achter de bak | gesloten: goed gelezen; de plaats staat in het volgende beeld |
| 014 | "Schaal 1:5" staat niet in de legenda | open, O-095-24 |
| 019 | P8 en LG1 op hetzelfde vlak | gesloten: goed gelezen; LG1 ligt tussen de twee helften (G-6) |
| 020 | 54 valt samen met de bovenrand van LF3 | open, O-095-25 |
| 021 | P1 en C staan naast elkaar | gesloten: het vel en de wand waar het op komt (BR1a) |
| 022 | geen maat voor de plaats | gesloten: de merktekens |
| 032, 034 | één hoek bemaat; de contour loopt om het hele vel; de plaat staat rechtop of ligt achter het papier | gesloten: "de hoeken" in de zin; de contour loopt om het actiedeel met de knippen (G-18); de stand is die van het recept, en de streeplijn is de rand van de plaat |

## Slot van stap G: de tweede controle

De tweede controle vond fouten die geen lezer zag: het beeld was te lezen, maar het klopte niet. Alles alleen bij de nieuwe keuzes van 0.9.5 (G22).

- **G-31, de strook lag ondersteboven (hersteld):** in lade-025, -028, -030, twee vierkante ontwerpen en `modulair-reeks086-029` lag de bovenrand van het vel onder. De omslagen zijn 17 en 15, dus het verschil viel niet op. "Vouw de bovenrand" vouwde dan de onderrand.
- **G-32, de zin bij de onderrand (hersteld):** in lade-006, -011, -017, -022 en -033 zei 3g "om de randen van de opening", maar alles vouwt onder de bodem.
- **G-33, de overlap van 5 (hersteld):** ligt de opening naast de naad, dan vouwde de overlap naar binnen. Nu gaat hij om de hoek, in een eigen beeld (lade-004, -018, -020, -029 en een vierkant ontwerp).
- **G-34, het binnenpapier van de strook boven de opening (hersteld):** bij links en achter lag het vel op de buitenkant. In oude ontwerpen is dit nog zo: O-095-26.
- **G-35, het bodemvel (hersteld):** waar een wand ontbreekt, stak het vel 1 over de rand van de bodem. Het is daar nu 2 korter en ligt overal 1 binnen de rand.
- **Engels:** de nieuwe teksten van 0.9.5 zeggen overal "front panel". Vier oude teksten zeggen "front plate": O-095-29.

### Open na g3

| Bevinding | Beelden | Punt | Voorstel |
| --- | --- | --- | --- |
| O-095-23 | 003, 013, 018, 033 | Bij de omslagen onder de bodem is de bodem niet te zien. | de bodem doorzichtig met zijn code |
| O-095-24 | 014 | "Schaal 1:5" staat niet in de legenda. | een regel in de legenda |
| O-095-25 | 020 | De maat van de voet (54) loopt naast de zwevende plaat en eindigt op dezelfde hoogte als haar bovenrand. | een loep, of de maat aan de andere kant |
| O-095-26 | – | Oude ontwerpen met een lade links of achter: het binnenpapier van de strook boven de opening ligt in de beelden op de buitenkant (bijvoorbeeld `modulair-reeks086-087` en `-130`). | hetzelfde herstel als G-34; het verandert oude kaarten |
| O-095-27 | – | Ontbreekt een wand (LK-groep over de volle hoogte), dan blijft de rand van de bodem (2 hoog) in de opening van karton: de strook gaat er niet om, het bodemvel ligt eronder. | een omslag aan het bodemvel, om die rand op de bodem |
| O-095-28 | – | NODIG geeft één maat voor twee vellen ("P1, P2 · 676 × 134"), ook als zij verschillen. Een oud recept. | de maat per vel |
| O-095-29 | – | Engels: "front plate" in vier oude teksten, "front panel" in de nieuwe. (Stap H: er stonden nog twee nieuwe teksten met "front plate"; die zijn hersteld.) | overal "front panel" |

De losse punten O-095-9 … O-095-22 blijven open zoals hierboven. O-095-22 (`modulair-lade-032`) houdt het oude recept.

### Niet opnieuw blind gelezen

Alles wat na g3 is hersteld (G-25 … G-35) is **niet opnieuw blind gelezen**. Het is zelf nagekeken en met tests vastgelegd (`tests/h27-095-herstel-g3.zwaar.test.ts`, `tests/h27-095-strook-drie.test.ts`). Zelf nagekeken: ladekastje 3b–3d; fp-naast-links 3g, 27a en 35a; fp-naast-rechts 27a; bak-achter 6c, 6f en 23b; bak-links 8b, 8c en 25b; lade-in-bak 10b, 10d en 27b; lk-scharnier 5b, 6a en 6b; lk-niveau-boven 10a; lade-004 3c, 3g en 5b; lade-025 3b, 3c, 3e en 3f; en 3f–3h van lade-030 en van het vierkante ontwerp met drie lades rechts.
