# Blinde lezer 0.9.0 (MT57, MH13, W3)

Stap G van ronde 0.9.0. De blinde lezer is een aparte agent zonder context (AG10). Hij krijgt alleen een map met beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, en de legenda's ("Zo lees je de tekeningen") van de handleidingen waar de beelden uit komen. Hij schrijft per beeld op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. Een tweede agent zet zijn antwoord naast de echte zin (streng: "goed" alleen als handeling, deel, plaats, maat en hulpmiddel alle in het antwoord staan). Daarna beoordeel ik elke rij met de maat van MH13: **een verschil in handeling, deel of plaats is een fout.**

| Ronde | Map | Echte zinnen | Antwoord | Inhoud |
| --- | --- | --- | --- | --- |
| g1 | `docs/0.9.0/blind-g1/` | `blind-g1-steekproef.json` | `blind-g1-antwoord.json` | 24 beelden, 2 vellen (HT6), 2 keer NODIG (HT7), 5 legenda's |
| g2 | `docs/0.9.0/blind-g2/` | `blind-g2-steekproef.json` | `blind-g2-antwoord.json` | 28 beelden, 1 vel, 1 keer NODIG, 6 legenda's |
| g3 | `docs/0.9.0/blind-g3/` | `blind-g3-steekproef.json` | `blind-g3-antwoord.json` | 15 herstelde beelden, 6 legenda's; een tweede lezer (een nieuwe agent, ook zonder context) |

## De steekproef (V283)

MT57 zegt "alle nieuwe en gewijzigde beelden". In deze ronde verandert bijna elk beeld van een kaart met `herzien` (HT1–HT3, VT1): 265 vouwbeelden alleen al in de 15 voorbeelden. De lezer kreeg daarom een steekproef (voorlopig besluit V283):

- alle beelden van de nieuwe recepten: pen en lus (Magneetdoos met pen en lus 7a–7e; de template 6d en 6e), magneetfolie met lijm (3a–3e) en magneetfolie op het papier (8a, 8b, 8d, 8e, 8f): 17 beelden;
- 35 beelden met de regels HT1–HT8, VT1 en VT2 uit acht kaarten (Sieradendoos, Ladedoos, Doos met venster, Magneetdoos met inzet, Theedoos met magneten, Doos met luikjes met magneet, Magneetdoos met pen en lus, de matrixkaart `klep-andere-camera` van V274);
- 3 vellen (HT6) en 3 keer de kolom NODIG (HT7).

Samen 52 beelden in twee mappen. Voorstel voor de gebruiker (tabel "Open" in het statusbestand): zo laten, of een ronde met alle vouwbeelden vóór de release.

Beelden maken (de SVG's komen uit de volledige export):

```
MAP=<map> EXPORT085=1 ZWAAR=1 npx vitest run tests/h27-export-085.zwaar.test.ts
BEELDEN="magneetFolie:3a,3b,3c,3d,3e;magneetPen:4d,7a,7b,7c,7d,7e,8e,9b,10e,11c;folie-op-papier:8a,8b,8d,8e,8f;magneetdoos-pen:6d,6e;klep-andere-camera:31b,31c" BLADEN=… NODIG=… ZAAD=… node scripts/blind-090.cjs <map>/svg docs/0.9.0/blind-g1 docs/0.9.0/blind-g1-steekproef.json
BEELDEN="sieradendoos:3g,3h;magneetInzet:3c,3g,6a,6c,6d,6e;theedoosMagneet:14d,16e,16g,18d;ladedoos:3c,3d,3e,3g,3h,3i;venster:11b,11c,11d,11f,11g;luikjesMagneet:11c,11d,11g,20c,20d" … node scripts/blind-090.cjs <map>/svg docs/0.9.0/blind-g2 docs/0.9.0/blind-g2-steekproef.json
BEELDEN="ladedoos:3d;folie-op-papier:8b,8e;theedoosMagneet:14d,18d;luikjesMagneet:20a,20b,20c,20d;magneetPen:4d,7c,7d,7e;magneetdoos-pen:6d,6e" ZAAD=93 node scripts/blind-090.cjs <map>/svg docs/0.9.0/blind-g3 docs/0.9.0/blind-g3-steekproef.json
```

`scripts/blind-090.cjs` is nieuw in deze ronde: het kiest beelden op hun nummer (`ontwerp:7a,7b`) in plaats van op het recept, en neemt ook vellen en de kolom NODIG mee.

## Uitkomst in het kort

| | g1 | g2 | samen |
| --- | --- | --- | --- |
| Beelden met een zin | 24 | 28 | 52 |
| Tabel van de hulpagent: goed / deels / fout | 10 / 14 / 0 | 8 / 19 / 1 | 18 / 33 / 1 |
| Verschil in handeling, deel of plaats (MH13) | 6 | 6 | **12** |
| waarvan hersteld in stap G | 6 | 4 | **10** |
| waarvan open, met voorstel | 0 | 2 | **2** |

"Deels" in de tabel van de hulpagent is strenger dan MH13: daar telt ook een maat, een hulpmiddel of het aanwrijven dat de lezer niet noemt. De ene "fout" van de hulpagent (Ladedoos 3c) is volgens MH13 geen verschil: de lezer las handeling, deel en plaats zoals het beeld en de regel ze bedoelen; de zin past niet bij het beeld (O-1).

De twee open verschillen zijn Sieradendoos 3g en Ladedoos 3i: de lezer las een gat in een wand niet als gat. Dat is punt B-8 van 0.8.7, in het oude recept "bak buiten bekleden"; deze ronde heeft dat recept niet veranderd (O-2).

## Ronde g1: per beeld

| Nr. | Beeld | Echte zin | De lezer | Tabel van de hulpagent | Uitkomst (MH13) |
| --- | --- | --- | --- | --- | --- |
| g1 001 | Magneetdoos met magneetfolie 3b | Lijm een strook folie op B2, binnen de lijnen. | Lijm op de voorste lange wand B in de afgetekende baan; duw de strook folie tegen de wand. | goed | gelijk |
| g1 002 | Magneetdoos met magneetfolie 3e | Houd K4 tegen B2 en controleer vóór het bekleden of de stroken aantrekken. | Zet K4 rechtop tegen de voorste wand B; controleer of hij past en blijft zitten (aantrekt). | deels | gelijk (de proef; "aantrekt" gelezen) |
| g1 003 | Magneetdoos met pen en lus 7a | Snijd 4 sneden van 6 mm in B, 10 mm uit elkaar. | Snijd in wand B twee sneden boven elkaar, 6 mm lang, 10 mm uit elkaar, op twee plaatsen. | goed | gelijk |
| g1 004 | Magneetfolie op het papier 8f | Zet de bak in de kast, sluit K4 en controleer of de stroken aantrekken. | Doos is dicht; controleer of K4 over de hele lengte vlak tegen de voorwand sluit en blijft zitten. | deels | gelijk (de proef) |
| g1 005 | Template Magneetdoos, pen en lus 6d | Lijm het lipje met de pen op K4; het lipje is 24 mm. | Lijm twee lipjes op de buitenste lange rand van K4, bij elk uiteinde één; maat 24 mm. | deels | **verschil**: de lijm en de pen niet gelezen → G-3, hersteld |
| g1 006 | Matrix sl-012 (klep, V274) 31b | Zet de klep in het vak, de scharniersteun tegen de linkerwand. | Laat KL1 met hangende KS1 recht omlaag in de doos zakken, links achterin; KS1 schuift het vak in. | deels | gelijk in handeling en deel; de wand niet gelezen ("links achterin") → S-1 |
| g1 007 | Template Magneetdoos, pen en lus 6e | Sluit de doos: de lus gaat over de pen. | Doos is dicht; duw op twee plaatsen de sluiting vast naar de wand, de stukjes grijpen in elkaar. | deels | **verschil**: lus en pen niet gelezen, geen proefsymbool → G-3, hersteld |
| g1 008 | Magneetfolie op het papier 8b | Plak een strook folie op B2, binnen de lijnen, en druk aan. | Leg de strook folie tegen de voorste wand B op de gestreepte rechthoek en druk aan. | goed | gelijk; de lijn door het woord → G-5, hersteld |
| g1 009 | Magneetdoos met pen en lus 10e | Vouw K4 90° omhoog: het scharnier draait licht. | Klap K4 omhoog om de vouw naast K3 tot hij rechtop staat; controleer of hij scharniert. | goed | gelijk |
| g1 010 | Magneetfolie op het papier 8d | Leg de kast plat. Teken op K4 de strook af: midden, 22 uit de rand. | Meet op K4 22 mm vanaf de buitenste lange rand en teken de strook af, in de lengte midden. | goed | gelijk |
| g1 011 | Magneetdoos met magneetfolie 3a | Teken op B2 en K4 de strook af: op de middenlijn, 22,5 en 22 hoog. | Teken twee stroken af: op wand B 22,5 mm boven de onderrand, op K4 22 mm vanaf de rand. | goed | gelijk |
| g1 012 | Magneetdoos met pen en lus 7c | Lijm de uiteinden van de band aan de binnenkant vast en druk aan. | Lijm binnen tegen voorwand B de twee uiteinden van het band vast, druk aan; herhaal voor de tweede plek. | goed | gelijk; de lijn begint in het woord → G-5, hersteld |
| g1 013 | Magneetfolie op het papier 8e | Plak de tweede strook op K4, binnen de lijnen, met het merk naar de plaat. | Leg de tweede strook van boven op K4, op de gestreepte rechthoek, en druk aan. | deels | **verschil in plaats**: de pijl wees het scharnier aan → G-4, hersteld; het merk → S-2 |
| g1 014 | Magneetdoos met pen en lus 7e | Sluit de doos: de lus gaat over de pen. | Doos is dicht; duw links en rechts de sluiting vast naar de wand, de gekruiste stukjes grijpen in elkaar. | deels | **verschil**: als 6e → G-3, hersteld |
| g1 015 | Magneetdoos met pen en lus 7b | Haal de band door de sneden; de lus staat 4 mm hoog. | Steek op twee plaatsen band van buiten door de twee sneden in B; buiten blijft een lus van 4 mm. | goed | gelijk |
| g1 016 | Magneetdoos met magneetfolie 3d | Lijm de tweede strook op K4, binnen de lijnen, met het merk naar de plaat. | Breng lijm aan op K4 in de afgetekende baan en leg de tweede strook van boven erop. | deels | gelijk; het merk → S-2 |
| g1 017 | Matrix sl-012 (klep, V274) 31c | Druk de scharniersteun KS1 tegen de linkerwand; laat drogen onder gewicht. | Druk KL1 en KS1 aan, in de richting van de pijl bij KS1; 24 uur drogen onder gewicht. | deels | gelijk in handeling; de wand niet gelezen → S-1 |
| g1 018 | Magneetdoos met pen en lus 11c | Druk de bak aan en laat drogen onder een gewicht. | Druk de bak van binnen aan, wrijf over de bodem tussen de schotten; 24 uur drogen onder gewicht. | goed | gelijk |
| g1 019 | Magneetdoos met magneetfolie 3c | Leg de tweede strook op de eerste. Merk de kant naar je toe. | Leg de tweede strook op de eerste, schuif vanaf links; zet een potloodmerk op de strook bij het linkereind. | deels | gelijk; het merk is als merk gelezen → O-7 |
| g1 020 | Magneetfolie op het papier 8a | Teken op B2 de strook af: op de middenlijn, 22,5 hoog. | Meet op wand B 22,5 mm omhoog vanaf de onderrand en teken de strook af, midden op de wand. | goed | gelijk |
| g1 021 | Magneetdoos met pen en lus 9b | Druk de schotten aan en laat drogen onder een gewicht. | Zet schot SK dwars in de bak, lipjes tegen de wanden B; druk aan, 10 minuten drogen onder gewicht. | deels | gelijk (aandrukken en drogen, SK) |
| g1 022 | Magneetdoos met pen en lus 8e | Druk de flap van vel P2 aan tegen de wand. | Wrijf papier P2 in de vier staande hoeken aan; de smalle randjes gaan om de hoek op wanden C. | deels | gelijk (P2 aandrukken; de flappen op de wanden) |
| g1 023 | Magneetdoos met pen en lus 7d | Lijm het lipje met de pen op K4; het lipje is 24 mm. | Lijm twee lipjes op de buitenste lange rand van K4, bij elk uiteinde één; maat 24 mm. | deels | **verschil**: als 6d → G-3, hersteld |
| g1 024 | Magneetdoos met pen en lus 4d | Houd het schot rechtop. Vouw de flappen van 8 mm haaks naar buiten. | Wand staat rechtop; vouw links en rechts de strook papier P3 om de kopse kant, naar beide zijden. | deels | **verschil**: "om de kopse kant" in plaats van haaks naar buiten → G-1, hersteld |

## Ronde g2: per beeld

| Nr. | Beeld | Echte zin | De lezer | Tabel van de hulpagent | Uitkomst (MH13) |
| --- | --- | --- | --- | --- | --- |
| g2 001 | Sieradendoos 3g | Vouw de omslagen om de randen van de opening en wrijf aan. | Vouw de strook van P1 onder langs de voorwand om de onderrand, en twee lipjes om de staande hoeken. | deels | **verschil in plaats**: de opening niet als opening gelezen (B-8 van 0.8.7) → O-2 |
| g2 002 | Magneetdoos met inzet 6c | Ril de gestreepte lijnen met vouwbeen en liniaal; een zijde is 54 breed. | Ril de gestreepte lijnen in VK1 met het vouwbeen, 54 mm uit de buitenrand; ook de lange sleufzijden. | deels | gelijk |
| g2 003 | Theedoos met magneten 14d | Houd de magneetsteun rechtop. Vouw de flappen van 8 mm haaks naar buiten. | Plaat staat rechtop; vouw boven en onder de uitstekende helften om, op voor- en achterkant; drie delen. | deels | **verschil**: op de plaat in plaats van haaks naar buiten → G-1, hersteld |
| g2 004 | Ladedoos 3h | Snijd het papier in het gat van hoek naar hoek; flappen 17 mm. | Snijd papier P2 in langs de streepjeslijn, 17 mm uit de rand, bij de hoeken schuin naar de hoek. | deels | gelijk in handeling en maat; het gat niet als gat gelezen → O-2 |
| g2 005 | Doos met venster 11d | Vouw de korte zijden om en stop de hoekvouw in. | Vouw de twee stroken van P10 evenwijdig aan KS1 om de rand van de plaat en wrijf aan. | deels | gelijk in handeling en deel; de hoekvouw niet gelezen → O-4 |
| g2 006 | Ladedoos 3d | Vouw de omslag naar binnen en wrijf aan (vel P1). | Vouw de randen van P1 in drie genummerde stappen over de bovenrand van de bak naar binnen. | deels | gelijk; de cijfers stonden niet in de legenda → G-6, hersteld |
| g2 007 | Theedoos met magneten 16e | Leg een tweede magneet op de eerste en zet er een stip op. | Leg de tweede magneet van boven op strook MV1 en zet een potloodstip op de bovenkant. | deels | gelijk (de eerste magneet ligt in MV1) |
| g2 008 | Magneetdoos met inzet 6e | Vouw de vier zijden van VK1 haaks om langs de rillijnen. | Vouw de vier wanden van VK1 langs de rillijnen een kwartslag omhoog tot een bakje. | goed | gelijk |
| g2 009 | Sieradendoos 3h | Vouw de bovenrand naar binnen en wrijf aan. | Vouw de rand van P1 rondom over de bovenrand naar binnen en omlaag; wrijf aan. | goed | gelijk; de cijfers → G-6, hersteld |
| g2 010 | Theedoos met magneten 16g | Leg DS1 op MV1, inkeping op inkeping, en controleer of de magneten aantrekken. | Leg DS1 plat over MV1, magneet eronder; controleer of het past en of de magneet aantrekt. | deels | gelijk (de proef) |
| g2 011 | Ladedoos 3i | Vouw de flappen om de randen van het gat en wrijf ze aan. | Vouw de ingesneden strook van P2 langs de onderste rand in drie delen om; wrijf aan. | deels | **verschil in plaats**: het gat niet als gat gelezen → O-2 |
| g2 012 | Magneetdoos met inzet 6d | Vouw de 2 lippen haaks om, naar dezelfde kant als de zijden. | Vouw de twee lange flappen van de sleuf in VK1 een kwartslag omhoog, tot ze rechtop staan. | goed | gelijk |
| g2 013 | Doos met luikjes met magneet 11d | Lijm de magneet vlak in de inkeping in AS1, met de stip naar boven. | Breng lijm aan op het lipje van AS1 en zet de magneet erop, stip naar boven. | deels | gelijk in handeling; de inkeping gelezen als "lipje" → O-6 |
| g2 014 | Doos met luikjes met magneet 20c | Vouw het vel over de bovenrand en wrijf aan. | Vouw strook P18 om de staande vouwlijn om de lange rand van de lat; vouw ook een klein stukje om. | deels | **verschil**: het beeld niet begrepen → G-2, hersteld |
| g2 015 | Doos met luikjes met magneet 11g | Leg DE1 op AS1, inkeping op inkeping, en controleer of de magneten aantrekken. | Leg DE1 plat over AS1, magneet eronder; controleer of het past en of de magneet aantrekt. | deels | gelijk (de proef) |
| g2 016 | Doos met venster 11g | Vouw de flappen om de randen van het gat en wrijf ze aan. | Vouw de vier flappen van P10 in de opening naar buiten om de randen; wrijf aan. | goed | gelijk |
| g2 017 | Magneetdoos met inzet 3c | Zet op elke magneet voor B2 een stip: die kant wijst straks naar buiten. | Zet met potlood een stip op de bovenkant van de magneet; twee magneten liggen los voor K4. | deels | gelijk |
| g2 018 | Theedoos met magneten 18d | Til het deel op. Vouw de flappen van 8 mm haaks naar buiten. | Plaat ligt plat; vouw aan elk kort uiteinde de twee delen om, op boven- en onderkant; drie delen. | deels | **verschil**: op de plaat in plaats van haaks naar buiten → G-1, hersteld |
| g2 019 | Doos met venster 11f | Snijd het papier in het gat van hoek naar hoek; flappen 17 mm. | Snijd het papier in de opening: rechthoek op 17 mm binnen de rand, schuine sneden naar de hoeken. | goed | gelijk |
| g2 020 | Magneetdoos met inzet 3g | Houd K4 tegen B2 en controleer vóór het bekleden of de magneten aantrekken. | Klap K4 omhoog tegen de voorkant van de bak; controleer of de twee magneten hem vasthouden. | goed | gelijk (de proef) |
| g2 021 | Doos met venster 11b | Leg vel P10 op KL1, op de merktekens, en wrijf het glad. | Breng P10 en KL1 recht van boven op elkaar; grijze lijnen tonen waar KL1 komt. | deels | gelijk in handeling; welk deel beweegt niet gelezen → O-3 |
| g2 022 | Doos met luikjes met magneet 11c | Zet op de magneet voor AS1 een stip: die kant wijst straks naar DE1. | Zet met potlood een stip op de bovenkant van de losse magneet; DE1 en AS1 blijven liggen. | goed | gelijk |
| g2 023 | Doos met luikjes met magneet 20d | Houd de aanslag rechtop. Vouw de flappen van 8 mm haaks naar buiten. | Vouw aan beide uiteinden van de lat de uitstekende stukjes papier P18 om de kopse kant. | deels | **verschil**: het beeld niet begrepen → G-2 en G-1, hersteld |
| g2 024 | Magneetdoos met inzet 6a | Snijd VK1 uit vouwkarton: de omtrek, 306 × 216. | Snijd VK1 uit vouwkarton langs de oranje contour, 306 × 216 mm, met een trapje op elke hoek. | goed | gelijk |
| g2 025 | Ladedoos 3g | Zet de bak met de bodem op het vel, op de merktekens (vel P2). | Zet de hele bak recht omlaag op het blauwe vel op tafel; langs de randen zit lijm. | deels | gelijk; het vel heeft geen code in het beeld → O-2 |
| g2 026 | Ladedoos 3e | Vouw de flap om de hoek en wrijf aan (vel P1). | Vouw de strook van P1 voor de voorwand om de onderrand omhoog; wrijf aan; rechts papier om de hoek. | deels | gelijk in handeling; welke flap eerst (B-9 van 0.8.7) → O-2 |
| g2 027 | Ladedoos 3c | Vouw de lange wand omhoog tegen de bak en wrijf aan (vel P1). | Vouw papier P1 om de twee staande hoeken van korte wand C, op voorwand en achterwand. | fout | gelijk in handeling, deel en plaats (het vel om de staande hoeken, op de voor- en de achterwand); het woord "omhoog" in de zin past niet bij dit beeld → O-1 |
| g2 028 | Doos met venster 11c | Vouw de lange zijden om en wrijf aan. | Vouw de twee stroken van P10 haaks op KS1 om de rand, plat tegen de andere kant. | deels | gelijk |

## Hersteld in stap G

| # | Regel | Wat de lezer las | Herstel | Besluit | Test |
| --- | --- | --- | --- | --- | --- |
| G-1 | HT8, flappen haaks | Magneetdoos met pen en lus 4d: "vouw de strook papier om de kopse kant van de wand"; Theedoos met magneten 14d en 18d: "de ene helft op de voorkant, de andere op de achterkant van de plaat"; "geen maat". | Zoals de schets `flappen-haaks` van STOP 1: de plaat dicht getekend met haar code ernaast, per vouwlijn een eigen kwartboog, de maat 8 in het beeld. **Na twee pogingen nog niet opgelost: zie "Tweede lezer" en O-8.** | V277 | `tests/h25-stapg-090.test.ts`, G-1 (3) |
| G-2 | HS18, aanslag met uitstek (T) | Doos met luikjes met magneet 20c en 20d: "Dit beeld begrijp ik niet goed. Ik zie niet wat AS1 hier is." | De plat gelegde plaat houdt haar T-vorm; het vel ligt op de T (het basispaneel is de T-zijde); in "flappen haaks" staat de plaat op haar strook. | V278 | G-2 (2); `tests/h27-herstel-088.zwaar.test.ts`, HS18 (2) |
| G-3 | PN3, pen en lus | 6d en 7d: "geen groene arcering, dus waar precies de lijm komt is niet te zien"; 6e en 7e: "wat de twee gekruiste stukken zijn staat er niet bij", "geen pictogram". | Het lijmdeel van het lipje (25 × 8) op K4; de proef heeft het symbool "controleer"; de namen "pen" en "lus" in het beeld. | V279 | G-3 (2) |
| G-4 | MF3, strook folie | Folie op het papier 8e: "de pijl … eindigt in het scharnier tussen K3 en K4"; tweede lezer bij 8b: "de pijl eindigt op de bovenrand van de wand". | De pijl van de eerste en van de tweede strook eindigt met haar punt op de plaats van de strook. | V281 | G-4 (2) |
| G-5 | HT3, naam met lijn | 8b: "de aanwijslijn loopt dwars door het woord 'folie'"; 7c: "begint in het woord zelf". | De lijn begint aan de rand van het vak van de tekst. | V280 | G-5 |
| G-6 | HS28, volgordecijfer | Ladedoos 3d: "cijfers niet in de legenda". | De regel "Volgorde van de pijlen" staat in de legenda ook als het nummer aan een vouwsymbool staat. | V282 | G-6 |
| G-7 | VT1, gestreepte boog | Tweede lezer bij 20c: "de twee gestreepte kromme pijlen staan niet in de legenda". | De legenda zegt: "Gestreept: de pijl gaat achter het vel langs." | V284 | `tests/h25-090.test.ts`, VT1 |

## Tweede lezer (g3): de herstelde beelden

Een nieuwe agent zonder context las de 15 beelden die door G-1 … G-6 veranderd zijn.

| Beeld | Echte zin | De tweede lezer | Uitkomst |
| --- | --- | --- | --- |
| Ladedoos 3d | Vouw de omslag naar binnen en wrijf aan (vel P1). | "sla de stroken van P1 … over de bovenrand naar binnen, eerst 1 …, dan 2 …, dan 3"; "oranje cirkels 1, 2, 3 = volgorde van de pijlen" | gelijk; G-6 werkt. Het midden van het beeld blijft vol ("een kluwen"): O-2. |
| Folie op het papier 8e | Plak de tweede strook op K4, binnen de lijnen, met het merk naar de plaat. | "Leg de 'tweede strook' … recht van boven op K4 …, binnen de dunne oranje stippelomtrek, en druk/wrijf hem aan." | gelijk; G-4 werkt. |
| Folie op het papier 8b | Plak een strook folie op B2, binnen de lijnen, en druk aan. | "Zet de 'strook folie' … tegen de buitenkant van de voorste lange wand B … op de dunne oranje streepjesomtrek"; "de pijl … eindigt op de bovenrand van de wand" | gelijk in handeling, deel en plaats; de pijl daarna hersteld (G-4, eerste strook). |
| Magneetdoos met pen en lus 7c | (lijm voor de band) | "breng daar lijm aan en druk aan", twee vlakjes met de naam "band" | gelijk; G-5 werkt (geen opmerking meer over de lijn). |
| Magneetdoos met pen en lus 7d, template 6d | Lijm het lipje met de pen op K4; het lipje is 24 mm. | "Lijm aan de vrije lange rand van K4 op twee plekken een lipje vast op de binnenkant van K4 (groene arcering), zo dat de pen buiten de rand van K4 uitkomt." | gelijk; G-3 werkt. Open: de maat 24 eindigt in het lege vlak (O-6). |
| Magneetdoos met pen en lus 7e, template 6e | Sluit de doos: de lus gaat over de pen. | "Proef de sluiting op twee plekken aan de voorkant: de pen gaat door de lus" | gelijk; G-3 werkt. |
| Doos met luikjes met magneet 20a, 20b | Leg vel P18 plat …; Leg AS1a plat op het vel, op de merktekens. | handeling gelijk; "de T van de plaat en de T van het papier wijzen tegen elkaar in" | **verschil in plaats** → hersteld (G-2, het basispaneel is de T-zijde). Daarna door mij bekeken: de twee T’s wijzen dezelfde kant op. |
| Doos met luikjes met magneet 20c | Vouw het vel over de bovenrand en wrijf aan. | "Vouw de randen van het papier om de kanten van AS1"; de gestreepte pijlen niet begrepen | gelijk in handeling en deel; de gestreepte boog → G-7. |
| Magneetdoos met pen en lus 4d, Theedoos met magneten 14d en 18d, Doos met luikjes met magneet 20d | Houd … rechtop. Vouw de flappen van 8 mm haaks naar buiten. | De plaat met haar code en de maat 8 gelezen. Maar: "aan elk einde staan twee pijlen die tegen elkaar in wijzen"; "begin- en eindstand zijn niet te onderscheiden"; "vouw die strook … om het einde van de plaat". | **verschil in handeling**: "om het einde" in plaats van "haaks naar buiten". Twee pogingen (stap E, stap G) hebben HT8 niet opgelost → O-8. |

## Gesloten met een reden

| # | Beeld | Wat de lezer zei | Reden |
| --- | --- | --- | --- |
| S-1 | `klep-andere-camera` 31b en 31c | De wand waar de klep tegen komt niet gelezen ("links achterin"). | Handeling en deel gelijk. Het beeld volgt V274 (bij STOP 2 besloten): de camera kijkt van de andere kant en de windroos zegt dat. De wand heeft haar code in het beeld. |
| S-2 | Folie op het papier 8e en 8c, Magneetfolie 3c | "Met het merk naar de plaat": het merk is niet te zien. | Het merk zit op de kant die naar de plaat gaat: in het beeld ligt die onder. De zin zegt het; een teken op een kant die niet te zien is, helpt niet. |
| S-3 | De proefbeelden (3e, 8f, 7e, 6e, Theedoos, Luikjes) | "Controleren" gelezen als een toestand, niet als een handeling. | De lezer noemt de proef en wat er getoetst wordt; BC36 (het symbool "controleer") werkt. Bekend punt B-4 van 0.8.6. |
| S-4 | 20b → 20c (aanslag bekleden) | "Het papier ligt hier boven op de plaat terwijl de plaat in 20b op het papier werd gelegd; een omdraai-teken ontbreekt." | Er wordt niet omgedraaid: het vel wordt om de bovenrand over de plaat gevouwen. Het beeld toont de eindstand met de beginstand als geest (KH5). Hoort bij het schotrecept van 0.8.x. |
| S-5 | Legenda | "Aandrukken" en "omdraaien" staan elk twee keer in de legenda. | Twee verschillende tekens met elk hun regel (HS21); geen wijziging in deze ronde. |
| S-6 | Legenda van de template | De titel "magneetdoos-sl-pen". | Een kaart van de matrix zonder naam in de UI; een gebruiker ziet de naam van zijn ontwerp. |

## Open, met een voorstel

| # | Beeld | Wat de lezer zei | Voorstel |
| --- | --- | --- | --- |
| O-1 | Ladedoos 3c | De zin "Vouw … omhoog tegen de bak" past niet bij een strook die om staande hoeken gaat; de lezer las het beeld goed. | Oud recept "bak buiten" (strook). De zin per soort vouw kiezen (om de hoek / omhoog). Met V276 naar ronde 0.9.4. |
| O-2 | Sieradendoos 3g, Ladedoos 3i, 3h, 3g, 3e | Een gat in een wand niet als gat gelezen (B-8 van 0.8.7); het vel zonder code in het beeld; welke flap eerst (B-9); 3d blijft vol. | De code van de wand met het gat in het beeld; de volgorde ook op een vouw zonder boog. Ronde 0.9.4 (met O-1). |
| O-3 | Doos met venster 11b | Welk deel beweegt, is niet te zien: het vel heeft geen actiecontour. | Al zo in 0.8.8 (vergeleken). De actiecontour op het vel in "vel op de plaat". Voorstel: ronde 0.9.4. |
| O-4 | Doos met venster 11d | De hoekvouw (schuin) niet gelezen. | Een loep op één hoek. Voorstel: ronde 0.9.4. |
| O-5 | Alle kaarten met BT3 | De stippen op papier (BT3) staan niet in de legenda: "het beige vlak met stippen". | Een regel in de legenda: "gestippeld: papier in een lichte kleur". Een nieuw teken in de legenda: wacht op akkoord (W17). |
| O-6 | Pen en lus 6d/7d; Magneetdoos met inzet | De maat 24 van het lipje eindigt in het lege vlak; de inkeping gelezen als "lipje"; de kleur van de magneet zonder label. | De maat langs het lipje zelf zetten; een naam bij de inkeping. Klein; kan in stap I of in 0.9.1. |
| O-7 | Magneetfolie 3c; legenda | Het "merk" op de strook heeft geen label; folie en band staan niet als materiaal in de legenda. | Een regel "magneetfolie" bij de materialen in de legenda (HS21: alleen als de handleiding het gebruikt). Wacht op akkoord (W17). |
| O-8 | **HT8, flappen haaks** (4d, 14d, 18d, 20d) | Na twee pogingen: "per rand twee pijlen in tegengestelde richting"; begin- en eindstand niet te onderscheiden. | Geen derde poging met dezelfde tekens. Voorstel: een klein bovenaanzicht als inzet in het beeld (de plaat als streep, de twee flappen als een T, elk met haar kwartboog), zoals de inzet van een loep. Dat is een nieuw teken: het wacht op akkoord (W17). Tot dan zegt de zin wat het beeld niet zegt ("haaks naar buiten"). |
| O-9 | Vellen en NODIG | De looprichting als '//' en "recht 3" niet begrepen; "Kleinste vel"; het silhouet van KL1 en AS1 in NODIG is een rechthoek; de schaal "1,1:1". | De looprichting is van F8a en F11c (een latere ronde). Het silhouet met de echte vorm: voorstel voor 0.9.1 (HT7 zegt "silhouet"). |

## Wat de lezer goed las

De nieuwe recepten: magneetfolie met lijm (3a–3e) en op het papier (8a–8f) zijn in handeling, deel en plaats goed gelezen, op de pijl van de strook na (G-4). Het vouwsymbool van VT1 (streep-punt-lijn met een boog) is in elk beeld als "vouw om deze lijn" gelezen; de richting klopt overal waar één boog per lijn staat. De proefsymbolen (BC36) zijn in elk proefbeeld gelezen. De codes naast de delen (HT1, HT2) zijn gelezen; geen enkel verschil in deel kwam door een code die ontbrak, behalve G-1 (de plaat zonder code, hersteld).

## Stap I: de inzet "van boven" (O-8, HT8; besluit 1 van STOP 3)

De gebruiker koos bij STOP 3: "bouwen in stap I". De inzet is gebouwd (regeldocument V287). Een lezer zonder kennis van de handleiding kreeg twee beelden zonder de zin eronder: Doos met luikjes met magneet 23d en Magneetdoos met pen en lus 4d.

| Vraag | Wat de lezer las |
| --- | --- |
| Wat moet de maker doen? | "De twee smalle stroken die bij het korte eind van de plaat voorbij de rand uitsteken, haaks omvouwen, één naar voren en één naar achteren." |
| Van welke kant kijk je in de cirkel? | "Je kijkt van boven op het eind van de plaat." |
| De balk, de gestreepte en de dikke lijnen, de bogen | de plaat op haar dikte; "de stand van de flappen vóór het vouwen"; "de flappen na het vouwen, haaks op de plaat, één omhoog en één omlaag"; "de vouwbeweging, van de gestreepte stand naar de oranje stand" |
| Hoeveel flappen, naar welke kant, welke hoek? | "Twee flappen op dit eind, elk naar een andere kant van de plaat, elk over ongeveer 90°. Samen met de plaat vormen ze een T." |
| Het getal 8 | "De lengte van de bovenste flap", vermoedelijk in mm |
| Ligt de plaat aan de juiste kant? | ja, in beide beelden |

**O-8 is hiermee opgelost:** de lezer leest naar welke kant elke flap vouwt. Wat hij nog noemt (niet hersteld, in de tabel "Open" van het statusbestand als O-10):

- Het hoofdbeeld is aan de einden van de plaat druk: de oranje contour van de flap, de vouwlijn en de gestreepte omtrek liggen over elkaar; het korte schuine streepje boven elk eind begrijpt hij niet.
- "× 2" kan twee einden, twee flappen of twee platen zijn (het betekent: twee gelijke platen).
- Gestreept heeft twee betekenissen: in de inzet "vóór het vouwen", bij het oog rechtsboven "verborgen".
- Het cirkeltje staat om de onderhoek, terwijl de inzet "van boven" is.
- De maat 8 staat bij één flap; een eenheid staat er niet bij (de legenda zegt: maten in mm).

