# Blinde lezer 0.9.4 (MT57, MH13)

Stap G van ronde 0.9.3 "vrije vorm" (versie 0.9.4). De blinde lezer leest de nieuwe en de gewijzigde beelden van deze ronde. Hij is een aparte agent zonder context. Hij krijgt een map met beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, met de legenda's, drie keer de kolom NODIG en één pagina met een vel. Per beeld schrijft hij op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. Daarna beoordeel ik elke rij met de maat van MH13: **een verschil in handeling, deel of plaats is een fout.**

De 50 beelden zijn over drie lezers verdeeld (elk een derde, met alle legenda's). Lezer 1 gaf beeld-017 niet terug; een vierde lezer las het apart (`opmerking` in het antwoord).

| Ronde | Map | Echte zinnen | Antwoord | Inhoud |
| --- | --- | --- | --- | --- |
| g1 | `docs/0.9.4/blind-g1/` | `blind-g1-steekproef.json` | `blind-g1-antwoord.json` | 50 beelden van zes ontwerpen, 3 keer NODIG, 1 vel, 6 legenda's |
| g2 | `docs/0.9.4/blind-g2/` | `blind-g2-steekproef.json` | `blind-g2-antwoord.json` | 15 herstelde beelden (V431–V435), één nieuwe lezer, 6 legenda's |

De zes ontwerpen:

| Naam | Ontwerp | Waarom | Beelden |
| --- | --- | --- | --- |
| vrijeVorm | de kaart "Doos met grijpgat, bed en acrylspiegel" (V423) | rond grijpgat in een schot (1b, 5e, 5f), plateau met bed: lagen (9a, 9b), steunen (8a–8e), bekleden (10b–10f, 11b, 12b), plaatsen (13a), acrylspiegel (16b, 16c, 17c), klaar (19b) | 21 |
| vv-afgerond-door | `modulair-vv-001@standaard` | afgerond gat in de wand (1b, 3j), rond venster in de klep (11f), door-plateau (17e, 17f, 18a, 18c, 19a), steunen (10d), klaar (20b) | 10 |
| vv-schot-acryl | `modulair-vv-022@standaard` | gat in een schot (5m), drie lagen (9d), bed (10f, 11c, 12b), plaatsen (13a) | 6 |
| vv-ovaal-bed | `modulair-vv-008@standaard` | ovaal venster in de klep (1c), ovaal gat in de wand (3h), ovaal bed (18f, 19c) | 4 |
| vv-ovaal-groot | `modulair-vv-028@groot` | rond venster in de klep, groot (1c, 11f), acrylspiegel in het deksel (23b), klaar (26b) | 4 |
| vv-kaart-door | `modulair-vv-kaart-door-rechthoek` | de kaart met een door-plateau (O-094-10, V428, V429): steunen (8b), bekleden (10e, 10f, 11c), plaatsen (12a) | 5 |

Beelden maken:

```
MAP=docs/0.9.4 EXPORT085=1 ZWAAR=1 KAART=vrijeVorm,vv-afgerond-door,vv-schot-acryl,vv-ovaal-bed,vv-ovaal-groot,vv-kaart-door npx vitest run tests/h27-export-085.zwaar.test.ts
BEELDEN="vrijeVorm:1b,1c,5e,5f,6a,8a,8b,8d,8e,9a,9b,10b,10e,10f,11b,12b,13a,16b,16c,17c,19b;vv-afgerond-door:1b,3j,10d,11f,17e,17f,18a,18c,19a,20b;vv-schot-acryl:5m,9d,10f,11c,12b,13a;vv-ovaal-bed:1c,3h,18f,19c;vv-ovaal-groot:1c,11f,23b,26b;vv-kaart-door:8b,10e,10f,11c,12a" NODIG="vrijeVorm:13,14,20" BLADEN="vrijeVorm:41" ZAAD=94 node scripts/blind-090.cjs docs/0.9.4/svg docs/0.9.4/blind-g1 docs/0.9.4/blind-g1-steekproef.json
```

## Uitkomst

| | g1 |
| --- | --- |
| Beelden met een zin | 50 |
| Goed gelezen (handeling, deel en plaats gelijk) | 38 |
| Verschil in handeling, deel of plaats (MH13) | **12**: 11 in een beeld van deze ronde, 1 in een recept van vóór deze ronde (049) |
| Verschil in een beeld van deze ronde, na herstel | **1** open (047, O-094-13); 9 hersteld (V431, V432, V434, V435); 1 gesloten met een reden (001) |
| Een zin die niet klopt, maar goed gelezen | 2 (004, 009: "0 inkepingen"); hersteld (V433) |
| NODIG (3) en vel (1) | goed gelezen; één vraag (het gat in PG1), gesloten |
| Tweede lezing (g2) | 15 herstelde beelden: 14 goed, 1 twijfel over de plaats (O-094-15) |
| Bevindingen | G-1 … G-8: 4 hersteld (G-2 … G-5), 1 hersteld voor een bed en open voor een door (G-1, O-094-13), 3 gesloten met een reden (G-6 … G-8) |

De nieuwe beelden leest hij grotendeels goed. Voorbeelden: het papier in een rond of ovaal gat stervormig insnijden en de flappen omvouwen (5e, 5f, 13, 3h, 17e, 17f); de lagen van het plateau lijmen en op elkaar leggen, gaten gelijk (9a, 9b, 9d); de steunen in het vak zetten en op hoogte aandrukken (8b, 8d, 8e, 10d); het plateau recht van boven in het vak laten zakken (13a, 19a, 12a); de acrylspiegel in de bak of het deksel leggen en aandrukken (16b, 16c, 23b); het plateau omdraaien (18a).

## Verschillen (MH13)

| Nr. | Beeld | Zin | De lezer | Oordeel |
| --- | --- | --- | --- | --- |
| 005, 044 | vv-schot-acryl 12b, vrijeVorm 12b | "Leg vel P12 (P13) op PV1, op de merktekens, en wrijf het glad." | "Til het papier op" (pijl omhoog) | **Verschil in handeling.** Het vel op de onderkant van een bed kwam van onder, met een pijl omhoog. **Hersteld (V431):** eerst "Draai het plateau om", dan het vel van boven met een pijl omlaag, dan "Draai het plateau terug", zoals bij een door. |
| 047 | vv-afgerond-door 18c | "Leg vel P18 op PG1, op de merktekens, en wrijf het glad." | "Til of keer het vel" | **Verschil in handeling.** Een door: het plateau is al omgedraaid (18a), maar het vel ligt in het beeld nog onder de plaat. **Open: O-094-13** (G-1). |
| 037, 014, 024, 048 | vrijeVorm 1b, vv-afgerond-door 1b, vv-ovaal-bed 1c, vv-ovaal-groot 1c | "Snijd in SO1 een gat van 20 × 20 mm …" | "Snijd een vierkant van 20 × 20 mm" | **Verschil in deel (de vorm).** Het uitgesneden stuk was de rechthoek om het gat, en de zin gaf l × b. **Hersteld (V432):** het stuk heeft de vorm van het gat; de zin: "een rond gat van Ø 20 mm", "een gat in de vorm van een ovaal van 30 × 20 mm". |
| 036, 045 | vv-ovaal-bed 19c, vv-schot-acryl 11c | "Knip de hoeken af onder 45°, 3,5 mm van de plaat." | "Snijd een ovaal uit het papier, 3,5 mm van de rand" | **Verschil in handeling.** Het bedvel (BE4) heeft geen hoeken en geen omslag. **Hersteld (V435):** geen beeld "hoeken afknippen" voor het bedvel. |
| 050 | vrijeVorm 10b | "Leg vel P11 op PV1, op de merktekens, en wrijf het glad." | "Leg het karton op het vel" | **Verschil in deel.** De zin noemde PV1, de laag onder het gat; het vel ligt op PG1. **Hersteld (V434):** "Leg vel P11 op PG1". Welk deel beweegt (vel of plaat) is het recept "plaat bekleden" (BK3) van vóór deze ronde: O-092-8. |
| 001 | vrijeVorm 10f | "Druk de flappen in het bed: langs de wand en op de bodem." | "Snijd het papier kruiselings in, sla de flappen om" | **Een handeling te veel** (insnijden). De sneden van 10e staan als context in 10f. In de reeks komt eerst 10e (insnijden), dan 10f. **Gesloten:** het beeld 10f toont de sneden van het vorige beeld, zoals bij elk gat (VV3); de handeling van 10f (omvouwen en aandrukken) leest hij goed. |
| 049 | vrijeVorm 8a | "Smeer lijm op de achter- en de voorwand, waar de steunen ST1 komen." | "Lijm op de buitenkant van de wanden B en C" | **Verschil in plaats.** De oranje omtrek van de hele wanden leest als lijm op de buitenkant. Recept "steunen" (MR23, 0.8.x), op elke kaart met steunen. **Open: O-094-14** (een herstel verandert de beelden van bestaande kaarten, G22). |

## Bevindingen

### G-1: het vel op de onderkant van een plateau (hersteld voor een bed, V431; open voor een door, O-094-13)

Drie lezers lazen een pijl omhoog onder het plateau als "optillen" (005, 044, 047). Bij een bed kwam het vel van onder, zonder omdraaien: nu "Draai het plateau om", het vel, "Draai het plateau terug" (V431, ook in de beelden: 12a–12d van de kaart). Bij een door staat "Draai het plateau om" er al (18a), maar in 18c ligt het vel nog onder de plaat: het vel komt op het vlak dat de stukken van de laag in hun eigen vorm hebben (een prisma met een rand in het gat), niet het vlak van de samengevoegde doos (`heleStukken` in `kern/bekleding/vouwreeks.ts`). De vlaknummers omzetten zoals bij V429 legde het gat in drie ontwerpen gespiegeld (BC19 88–93 % in vv-014, vv-030 en vv-032). Open als O-094-13, met dit voorstel: de vlaknummers van de stukken met een rand alleen omzetten na het omdraaien van het plateau (het vlak `.onderzijde`), en het gat meespiegelen.

### G-2: een rond of ovaal gat snijden (hersteld, V432)

Vier lezers sneden een vierkant (037, 014, 024, 048): het stuk boven het gat was de rechthoek om het gat, de zin gaf l × b. Nu heeft het stuk de vorm van het gat (een prisma van de omtrek, zoals de uitsparingen), en de zin noemt de vorm en de middellijn: "Snijd in SO1 een rond gat van Ø 20 mm: links 54,8, onder 19,9 mm (tot de rechthoek om het gat)." Een gat zonder vorm of met een rechthoek blijft zoals het was (G22).

### G-3: hoeken afknippen bij het bedvel (hersteld, V435)

Het bedvel (BE4) is een vel zonder omslag met een eigen omtrek: er is niets af te knippen. Twee lezers zochten de 3,5 mm bij het ovaal (036, 045). Het beeld valt weg.

### G-4: "Leg vel P11 op PV1" (hersteld, V434)

Het midden van het bovenvel ligt boven het gat van PG1; de plaat het dichtst bij het midden was PV1 (onder het gat). Nu: ligt geen plaat onder het midden, dan de plaat waar de omtrek van het vel op ligt (PG1). Ligt het midden op een plaat, dan verandert niets. Bij het nakijken van de nieuwe beelden vond ik dezelfde fout bij het bedvel van een plateau met drie lagen (vv-schot-acryl 11b: "Leg vel P11 op PG1"): het bedvel ligt nu op de onderste laag (PV1, BE4).

### G-5: "0 inkepingen" (hersteld, V433)

Een rechthoekige uitsnede in een plateau heeft geen inkepingen; de zin zei "Snijd vanuit het midden in: 0 inkepingen". De lezers sneden goed (van hoek naar hoek), maar de zin klopte niet. Nu: "Snijd het papier in het gat van hoek naar hoek; flappen 13,3 mm."

### G-6: NODIG toont PG1 zonder gat (gesloten)

De silhouetten in de kolom NODIG zijn de buitenmaat van elke plaat (HT7 a), ook bij een wand met een gat (WG1) of een klep met een venster (KL1). Het gat wordt in stap 1 (karton) gesneden, met zijn maten en, sinds V432, zijn vorm. Geen herstel.

### G-7: lijm bij plaatsen, codes en de kubus met alleen V (gesloten)

Elke lezer vroeg of er lijm komt bij het plaatsen van een plateau, een laag of de acrylspiegel (13a, 9b, 16c), wat codes als SK, SL, WG1, PV1 betekenen, en wat een kubus met alleen V betekent. Zulke vragen kwamen ook in 0.9.3 (G-8). De lijm staat in het beeld ervoor (9a, 16b) en in NODIG; de codes staan in NODIG met hun naam ("PV1 Plateau, volle laag"), en in de zin; de kubus staat in de legenda. Geen verschil in handeling, deel of plaats.

### G-8: wat meet de flap, hoeveel inkepingen (gesloten)

Bij het insnijden in een rond gat vroegen de lezers wat de maat meet (13,3, 14,5, 17) en hoeveel insnijdingen er zijn. De zin geeft beide ("21 inkepingen, flappen 13,3 mm"), en de loep toont de flap van de rand van het gat. De lezer krijgt de zin niet. Geen herstel.

## Tweede lezing (g2): de herstelde beelden

Een nieuwe lezer las 15 herstelde beelden van dezelfde zes ontwerpen (`ZAAD=95`):

```
BEELDEN="vrijeVorm:1b,10b,10e,12a,12c,12d;vv-schot-acryl:1c,11b,12c;vv-ovaal-bed:1c,19b,20c;vv-ovaal-groot:1c;vv-afgerond-door:1b;vv-kaart-door:10e" ZAAD=95 node scripts/blind-090.cjs docs/0.9.4/svg docs/0.9.4/blind-g2 docs/0.9.4/blind-g2-steekproef.json
```

| | g2 |
| --- | --- |
| Beelden | 15 |
| Goed gelezen | **14** |
| Een gat met zijn vorm (V432): rond, ovaal, afgerond | 5 van 5 (002, 009, 010, 011, 015) |
| Omdraaien, het vel van boven op PV1, terugdraaien (V431) | 5 van 5 (013, 005, 006, 012, 007) |
| Van hoek naar hoek insnijden (V433), het vel op PG1 (V434) | 3 van 3 (008, 014, 004) |
| Twijfel over de plaats | 1: 003 (vv-schot-acryl 11b, het bedvel) |

**003 (O-094-15, open).** Het bedvel hangt recht boven de bodem van het bed, maar boven de bovenste laag: in de isometrie staat het daardoor naast het gat (bij drie lagen het verst). De lezer weet niet of het in het gat, over het gat of ernaast komt; bij twee lagen (001, vv-ovaal-bed 19b; en 011 in g1) leest hij "in het gat". Voorstel: richtlijnen van het vel tot de bodem van het bed, of het vel lager laten hangen (in het gat). Geen verschil in handeling of deel; de zin noemt PV1 (V434).

## Bevindingen over bestaande recepten (niet hersteld)

- **049 (O-094-14):** de lijm voor de steunen (MR23): de oranje omtrek van de hele wand leest als lijm op de buitenkant. Een herstel verandert de beelden van alle kaarten met steunen (G22, W7); voorstel voor een volgende ronde: de wand als rest, alleen de lijmstrook als actie.
- **050 (O-092-8):** "plaat bekleden" (BK3): welk deel beweegt, het vel of de plaat. Al open sinds 0.9.2.
