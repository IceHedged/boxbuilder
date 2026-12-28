# Schetsen voor STOP 1 (ronde 0.9.6, versie 0.9.7)

25 december 2026. Gemaakt met `scripts/schets-097.py`; de PNG's met `scripts/svg-naar-png.cjs` (SCHAAL=1: 1200 breed).

```
python3 scripts/schets-097.py docs/0.9.7/schets
SCHAAL=1 node scripts/svg-naar-png.cjs docs/0.9.7/schets docs/0.9.7/schets
```

Elke schets toont links "nu" en rechts "straks (voorstel)", met onderaan de vraag. Het zijn schetsen, niet op schaal. De getallen komen uit de rapporten in `docs/0.9.7/stap-b/`; "afgeleid" betekent: berekend in het rapport, niet gemeten. Er is niets gedraaid (geen test, geen handleiding).

| Nr. | Schets | Punt | Vraag voor de gebruiker | Bron |
|---|---|---|---|---|
| 1 | `omzetten` | OZ1–OZ3: een Vakkenbak, Scharnierdoos of Bakkentoren wordt een modulaire doos; stuklijst en maten gelijk, beelden en zinnen van de modulaire doos | Akkoord met omzetten zo? Welke naam toont de app daarna: de naam van de kaart (veld `kaart`, voorstel) of "Modulaire doos"? | `omzetten-invoertabel.md`, hoofdstuk 1, 2.1–2.4, 7, 8 en 10 (vraag 2) |
| 2 | `vrije-modus` | EK4: een oud bestand met de vrije modus, een wijzigingslog of eigen onderdelen houdt de oude template; anders wordt het modulair | Is deze voorwaarde goed? Houdt zo'n bestand zijn oude beelden (voorstel) of krijgt het de nieuwe? | `omzetten-invoertabel.md`, 3.1–3.3 en hoofdstuk 10 (vraag 1 en 7); plan 0.9.7, 3.4 |
| 3 | `lus-plat` | V37 / O-096-38: de lus van een losse bak steekt in "doos dicht" 25 door het deksel; straks ligt de band omgevouwen plat | Dikte 0,6 (a, MR20; een testgrens gaat van 0,3 naar 0,6) of 0,3 (b, de code nu)? Ook in de toren? | `groep-m-beeld-botsing.md`, punt 8 en punt 0.5 |
| 4 | `lijm-lus` | B-5: de lijm op de wand ligt onder de lus en is niet te zien; voorstel: de lus opgetild, de lijm als arcering, geen nieuw teken | B-5 zo herstellen, of met een loep? D-5 sluiten met een reden? | `groep-m-beeld-botsing.md`, punt 9 |
| 5 | `vel-lade-lusje` | O-096-50: het binnenvel gaat 7 tegen de voorwand op en dekt de einden van het lusje niet; straks tot 2 onder de rand (één arm 11 langer, afgeleid) | a) Voor elke lade met een lusje (de papierstuklijst van O3, O4, O5, D2 en D6 verandert, 12 vellen), of b) alleen nieuwe en modulaire dozen? | `groep-m-papier.md`, punt 7 |
| 6 | `vel-d7` | O-096-55: D7, 3 mm kaal karton op de achterwand B1; het binnenvel 294 × 184 wordt 294 × 195 (afgeleid) | a) De arm op B1 tot 2 onder de rand (de papierstuklijst van D7 verandert), of b) D7 zo laten? | `groep-m-papier.md`, punt 10 |
| 7 | `vel-bodem-opening` | PH-095-4: het bodemvel steekt 1 over de rand van A bij een volle ladeopening; t korter (Ladedoos 242 × 152 wordt 242 × 150, afgeleid). O-096-52: de voorrand van bodem A is kaal; een omslag van 15 op de bovenkant | 1: t korter voor elk ontwerp (a), of het vel houden en gelijk snijden (b)? 2: een omslag om de voorrand (a), of de rand blijft karton en wordt grijs getekend (b)? | `groep-m-papier.md`, punt 2 en punt 8 |
| 8 | `strook-drie-wanden` | V276 met O-096-35: een bak met één lade over een hele wand heeft nu een baan papier over de open kant (803 × 94); straks een strook om drie wanden (676 × 94, het voorbeeld van V605) | a) Het vel herstellen, ook in oude modulaire bestanden (de stuklijst verandert), of b) alleen het beeld en de zin? | `groep-m-papier.md`, punt 5 |
| 9 | `naad-en-omslag` | PH-095-3: van de overlap van 5 hangt 3 in de opening; de naad naar een hoek zonder opening. PH-095-6: de zijomslag van 15 is breder dan een stijl van 8; de omslag zo breed als de stijl, vanaf t boven de bodem | 1: de naad verleggen (a), of de overlap altijd t breed (b; de strook wordt 3 korter)? 2: zo breed als de stijl en t boven de bodem (a), of alleen t boven de bodem (b)? | `groep-m-papier.md`, punt 1 en punt 3 |
| 10 | `snede-lus` | O-096-44: de zin en het beeld zeggen een snede van 6; S5 zegt lusbreedte + 1 = 7; het band blijft 6 breed | Bevestigen: a) 7 in de zin en het beeld, het band blijft 6, of b) ook het band 7 (de stuklijst verandert)? | `groep-m-papier.md`, punt 11 |
| 11 | `kraagdoos-binnenbodem` | INV3: de kartonnen binnenbodem van de Kraagdoos staat in 3D maar niet in de stuklijst | Akkoord met één regel erbij in de stuklijst (111 × 71 bij de standaardmaat)? | `herzien-per-kaart.md`, 3.1 |

## Schetsen voor STOP 2 (stap C1, mechanisme T3)

Gemaakt met `scripts/schets-097-t3.py`; de PNG's met `scripts/svg-naar-png.cjs` (SCHAAL=1). Een nieuwe regel in de legenda of een nieuw teken komt er pas na akkoord (W17).

| Schets | Punt | Vraag voor de gebruiker | Bron |
|---|---|---|---|
| `legenda-regels` | O-095-17, O-095-18, O-095-24, PH-092-2 (kleur), PH-092-11, PH-15 en blinde lezer 0.9.3 nr. 3 en 4: elf regels (nl en en), alleen als het teken in de handleiding of op het vel staat | a) Alle regels (voorstel), b) alleen de regels die je noemt, of c) geen? | `docs/status/0.9.7-omzetten.md`, groep T, T3 |
| `kantelpijl` | O-096-79: de pijl van 90° zegt niet om welke rand een deel kantelt en naar welke kant | a) De rand dik en de stand erna gestreept (voorstel), b) alleen de rand, of c) een zin die de rand noemt? | `docs/0.9.6/blinde-lezer.md:125` |

## Wat de schetsen niet tonen

- De matrixaantallen in de voetregels zijn schattingen uit de rapporten, niet geteld.
- Schets 5: de hoogte van de lade en de plaats van de snede zijn getekend om het punt te laten zien; alleen 7, 2, 11 en 15 komen uit het rapport.
- Schets 3: waar de platte band precies ligt ("plat naar binnen", MR20) is naar de tekst van de regel getekend, niet naar de blokken van `lusPlat`.
- Schets 4: het rondje "lijm" staat voor het bestaande lijmsymbool; het echte symbool is niet nagetekend.
- Schets 8 en 9: de bak en de hoek hebben geen maten uit een ontwerp; alleen de genoemde getallen (803, 676, 94, 5, 3, 2, 15, 8) komen uit het rapport.
