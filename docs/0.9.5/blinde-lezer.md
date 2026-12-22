# Blinde lezer 0.9.5 (MT57, MH13)

Stap G van ronde 0.9.4 "lades" (versie 0.9.5). De blinde lezer leest de nieuwe en de gewijzigde beelden van deze ronde. Hij is een aparte agent zonder context. Hij krijgt een map met beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, met de legenda's, drie keer de kolom NODIG en twee pagina's met een vel. Per beeld schrijft hij op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. Daarna is elke rij beoordeeld met de maat van MH13: **een verschil in handeling, deel of plaats is een fout.**

| Ronde | Map | Echte zinnen | Antwoord | Inhoud |
| --- | --- | --- | --- | --- |
| g1 | `docs/0.9.5/blind-g1/` | `blind-g1-steekproef.json` | `blind-g1-antwoord.json` | 60 beelden van zeven ontwerpen, 3 keer NODIG, 2 vellen, de legenda's |
| g2 | `docs/0.9.5/blind-g2/` | `blind-g2-steekproef.json` | nog niet gelezen | 26 herstelde of verwante beelden, 7 legenda's |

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

Beelden maken:

```
MAP=docs/0.9.5 EXPORT085=1 ZWAAR=1 KAART=ladekastje,lade-niveau-lusje,lade-in-bak,lk-niveau-boven,lk-scharnier,lk-magneet,lk-vierkant npx vitest run tests/h27-export-085.zwaar.test.ts
BEELDEN="ladekastje:3e,5b,5c,6a,6b,10a,11a,12c,12e,13a,13b,13c,14a,19a,23a,24a,27a,29b;lade-niveau-lusje:15b,15c,19a,20a,23a,23b,24a,24b,24c,29b;lade-in-bak:9d,10c,13c,18b,21b,26a,27a,27b,27c,32a,33b;lk-niveau-boven:5b,10a,11b,12b,24c,25c,39b;lk-scharnier:3e,6a,31a,39b;lk-magneet:4d,4e,16c,38a,40b;lk-vierkant:3d,4b,4d,4e,4f" NODIG="ladekastje:10,17;lade-in-bak:13" BLADEN="ladekastje:38,42" ZAAD=95 node scripts/blind-090.cjs docs/0.9.5/svg docs/0.9.5/blind-g1 docs/0.9.5/blind-g1-steekproef.json
BEELDEN="ladekastje:3e,5c,12c,13c;lade-niveau-lusje:24a,24b;lade-in-bak:10c,10d,21a,21b,27b,27c;lk-niveau-boven:9c,24c,25c;lk-scharnier:3b,3d,32a,32b;lk-magneet:4c,4d,16c,33a,33b;lk-vierkant:3d,5c" ZAAD=96 node scripts/blind-090.cjs docs/0.9.5/svg docs/0.9.5/blind-g2 docs/0.9.5/blind-g2-steekproef.json
```

De beelden van g1 zijn gemaakt vóór het herstel; dezelfde opdracht geeft nu de herstelde beelden.

## Uitkomst

| | g1 |
| --- | --- |
| Beelden met een zin | 60 |
| Goed gelezen (handeling, deel en plaats gelijk) | 56 |
| Verschil in handeling, deel of plaats (MH13) | **4** (011, 016, 032, 041), alle vier van deze ronde, alle vier hersteld |
| Een zin die niet klopt, maar een beeld dat goed gelezen is | 2 (015, 024); hersteld |
| Een maat of hulplijn die verkeerd staat of ontbreekt | 5 (031, 046, 055: de hoekmaat; 037: de hoogte van de gleuf; 019: de code van het front); hersteld |
| NODIG (3) en vel (2) | goed gelezen; één vraag over een oude naam (nodig-3, O-095-10) |
| Tweede lezing (g2) | klaargezet: 26 beelden |
| Bevindingen | G-1 … G-7 hersteld; G-8 … G-14 en G-16 open; G-15 gesloten met een reden |

## Verschillen (MH13)

| Nr. | Beeld | Zin | De lezer | Oordeel |
| --- | --- | --- | --- | --- |
| 011 | lade-in-bak 27b | "Schuif de lade helemaal in vak 1 van losse bak 1." | plaats het kleine stukje en meet na | **Verschil in handeling en deel.** Het lusje had een oranje contour en de pijl wees erop. **Hersteld (G-1).** |
| 016, 032 | lade-in-bak 21b, lade-niveau-lusje 24b | "Steek het lusje door de snede." | het lusje onder of achter de wand; geen sleuf te zien | **Verschil in plaats.** De pijl bedekte de gleuf en het lusje hing vlak voor het front. **Hersteld (G-2).** |
| 041 | lk-magneet 4d | "Vouw de strook om naar wand 1, de lange wand, en wrijf aan." | klap wand B op | **Verschil in deel.** Het vel had het label "strook" en geen P-code; het las als de wand zelf. **Hersteld (G-4).** |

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

Een herstel verandert de beelden van bestaande kaarten. Geen van deze punten gaf een verschil in handeling, deel of plaats.

| Bevinding | Beelden | Punt | Voorstel |
| --- | --- | --- | --- |
| G-8, O-095-9 | 003, 017, 018, 023, 056 | Een los cijfer 1 zonder cirkel is het vaknummer (HM6); het leest als een volgorde. | "vak 1" in plaats van "1" |
| G-9, O-095-10 | nodig-3 | Een losse bak die breder dan lang is: "Lange wand" 116 en "Korte wand" 143. | de namen naar de maat, of "zijwand" en "voor- en achterwand" |
| G-10, O-095-11 | 001, 011, 018, 051, 052, 060 | De lussen van een losse bak zijn grijs en hebben geen code. | in elk beeld één keer het label "lus" |
| G-11, O-095-12 | 039, 050, 054 | De hoogte van een lade- of legplank staat in de uitleg (de mal), niet in het beeld. | een beeld met de mal, zoals bij richels |
| G-12, O-095-13 | 018, 019, 022, 025, 044, 052, 060 | Lange aanwijslijnen kruisen het beeld en elkaar. | een code zonder zichtbaar vlak van betekenis weglaten |
| G-13, O-095-14 | 011, 005, 010 | Het teken "meet na" of een controle zonder maat of pijl in het beeld (de maat staat in de zin of de uitleg). | het teken alleen met een maat |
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
