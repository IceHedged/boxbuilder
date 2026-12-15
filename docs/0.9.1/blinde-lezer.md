# Blinde lezer 0.9.1 (MT57, MH13)

Stap F van hotfix 0.9.1. De blinde lezer leest alleen de PDF van de nieuwe kaart "Inzet met eigen vorm" (`inzetEigen`). Hij is een aparte agent zonder context. Hij krijgt een map met beelden als PNG, zonder de zin eronder, in een vaste gemengde volgorde, met de legenda, de kolom NODIG en het vel vouwkarton. Per beeld schrijft hij op wat hij zou doen, welke tekens hij leest en wat hij niet begrijpt. Daarna beoordeel ik elke rij met de maat van MH13: **een verschil in handeling, deel of plaats is een fout.**

| Ronde | Map | Echte zinnen | Antwoord | Inhoud |
| --- | --- | --- | --- | --- |
| f1 | `docs/0.9.1/blind-f1/` | `blind-f1-steekproef.json` | `blind-f1-antwoord.json` | alle 27 beelden van de kaart, 1 vel, 1 keer NODIG, de legenda |
| f2 | (alleen het antwoord hieronder) | – | – | stap 5b en de twee bladen van de print 1:1 na het herstel; een tweede lezer, ook zonder context |

Beelden maken:

```
MAP=<map> EXPORT085=1 ZWAAR=1 KAART=inzetEigen npx vitest run tests/h27-export-085.zwaar.test.ts
BEELDEN="inzetEigen:1a,2a,2b,2c,2d,3a,3b,3c,3d,3e,3f,4a,4b,4c,4d,4e,4f,5a,5b,5c,5d,5e,5f,6a,6b,7a,7b" BLADEN="inzetEigen:16" NODIG="inzetEigen:8" ZAAD=91 node scripts/blind-090.cjs <map>/svg docs/0.9.1/blind-f1 docs/0.9.1/blind-f1-steekproef.json
```

De echte zinnen in `blind-f1-steekproef.json` zijn die van vóór het herstel (de zin van 5b was "Snijd de uitsnede van 127 × 44, 35,5 van links, 42 van voor.").

## Uitkomst

| | f1 |
| --- | --- |
| Beelden met een zin | 27 |
| Verschil in handeling, deel of plaats (MH13) | **0** |
| Bevinding over de nieuwe vorm (SV9) | **1 (F-1), hersteld** |
| Bevindingen over bestaande recepten (0.8.x, niet in deze hotfix) | 14 (9 in f1, 5 in f2), open (O-091-2) |
| Nieuw in f2, alleen voor een vrije vorm | 1 (spiegeling, O-091-3), besloten en gebouwd (V296) |

## F-1: de sleutel is niet uit te meten (hersteld)

De lezer: "De sleutel heeft op het vel geen enkele maat … Met 5b (127, 35,5, 42, 44) kan ik hem niet volledig uitzetten; een mal of 1:1-tekening ontbreekt."

Een vrije vorm heeft geen maten die je kunt uitzetten. SV9 zet hem daarom in de print 1:1, maar de handleiding verwees daar niet naar, en de PDF van de kaart had de print 1:1 niet.

Herstel, alleen voor een uitsnede met `bron: "svg"` (zo verandert geen bestaande uitvoer, HG2):

- De zin van het snijbeeld is nu `beeld.inzetUitsnedeSvg`: "Snijd langs de mal (print 1:1): 127 × 44, 35,5 van links, 42 van voor." (en: "Cut along the 1:1 template: …"). De maten blijven: de omvattende rechthoek en zijn plaats.
- `inzetUitslag` geeft de naam van de vorm door (`svgNaam`); de instructie kiest daarmee de zin.
- De PDF's in `docs/0.9.1/pdf/` hebben nu de print 1:1 (`PRINT=1` bij de export): 33 bladzijden, het vel vouwkarton op blad A1 (bladzijde 32) en B1 (bladzijde 33), met de sleutel en het controlevierkant van 50 × 50.
- Tests: `tests/h29-svgpad-uitvoer.test.ts` (de zin met `bron: "svg"`, en dezelfde veelhoek zonder `bron` houdt de zin van 0.9.0). De matrix en BC22 (ten hoogste 15 woorden, 2 regels) zijn groen met de nieuwe zin.

## F-2: de tweede lezer (na het herstel)

Een nieuwe agent, zonder context, kreeg alleen stap 5b (bladzijde 8) en de bladen A1 en B1 van de print 1:1 (bladzijde 32 en 33), na het herstel. Hij mat met het controlevierkant van 50 × 50 na.

- **F-1 is opgelost.** Hij vindt de vorm op ware grootte ("de kop en de steel op pagina 32 (A1), de punt op pagina 33 (B1)"), meet 127 × 44 en de plaats (42 van de rillijnen links en rechts, 35,5 van boven en onder) op ongeveer 0,5 mm, en schrijft: "Plak A1 en B1 samen, leg de mal op VK1 en snijd langs de lijn."
- **Nieuw en alleen voor een vrije vorm: de spiegeling (O-091-3, besloten: V296).** Een sleutel is niet symmetrisch; niets zegt of de mal op de binnenkant of de buitenkant van VK1 gaat. Het regeldocument zegt niet welke kant de print 1:1 toont (IZ7, IZ9, SV9). Ik vul dat niet zelf in. Voorstel: de print toont de vorm zoals je hem van boven op het plateau ziet; de print 1:1 van een uitsnede met `bron: "svg"` krijgt een regel "Leg de mal op de buitenkant." Dit was een keuze voor de gebruiker. **Besluit van de gebruiker: "mal op buitenkant" (V296).** De print 1:1 toont de vorm al ongespiegeld; elke tegel van het vel krijgt onderaan "Leg de mal op de buitenkant." (test in `tests/h29-svgpad-uitvoer.test.ts`).
- De andere punten horen bij bestaande uitvoer en staan hieronder (10–14): geen nummer van het blad in de zin; hoe je twee bladen samenvoegt; "35,5 van links" volgt de isometrie, niet de print; de kop "vel 1 van 1" op een uitslag van twee bladen; 5a noemt alleen de omvattende maat 266 × 196.

## Bevindingen over bestaande recepten (niet hersteld, O-091-2)

Deze punten horen bij recepten van 0.8.x en 0.9.0, die de kaart alleen hergebruikt. Een herstel verandert de uitvoer van bestaande kaarten (HG2) en valt buiten SV1–SV11 (HG1). Ik herstel ze niet en zet ze in de tabel "Open".

| Nr. | Beeld | Bevinding | Waarom niet nu |
| --- | --- | --- | --- |
| 1 | NODIG | Alleen het vouwkarton van de inzet staat erin, niet het grijsbord en het papier van de bak. | De kolom NODIG hoort bij de stap (HT7, 0.9.0); zo op alle modulaire kaarten. |
| 2 | 2d, NODIG | De winkelhaak staat niet in NODIG. | Recept van de bak (0.8.x). |
| 3 | 2b, 2c | Komen de wanden op of om de bodem? | Recept van de bak (0.8.x). |
| 4 | 5d, 5e | De kubus toont "V" (bovenkant onder), terwijl de wanden omhoog staan. | Camera van de inzet "van boven" (V287, 0.9.0). |
| 5 | 6a, 7a | Door het gat zie je de wanden B en C in plaats van de bodem A. | Doorzicht in het eindbeeld (0.9.0); bij een rechthoek hetzelfde. |
| 6 | 7b | "Doos open" lijkt alsof de inzet op de doos ligt. | Eindbeeld van de modulaire doos (0.9.0). |
| 7 | 5b | Van welk punt meet je 35,5 en 42? | Zin van 0.9.0 ("van links", "van voor"); geldt voor elke uitsnede. |
| 8 | vel | De legenda noemt "na drogen snijden", maar die lijn staat niet op dit vel. | De legenda is per handleiding (HS21), niet per vel. |
| 9 | NODIG, vel | 266 × 196 in NODIG, 196 × 266 in het controleblok. | Beide uit 0.8.x; de volgorde van de maten verschilt per plaats. |
| 10 | 5b (f2) | Geen nummer of naam van het blad (A1, B1) in de zin. | De zin van de print 1:1 noemt nergens bladen (0.8.5); zo voor elke mal. |
| 11 | print (f2) | Niet uitgelegd hoe je twee bladen samenvoegt (overlap, kruisjes). | Print 1:1 van 0.8.x; de legenda van de print. |
| 12 | 5b (f2) | "35,5 van links, 42 van voor" volgt de isometrie; op de rechtop gelegde print is het andersom. | Zie 7; geldt voor elke uitsnede. |
| 13 | print (f2) | "A1" lijkt een papierformaat; "vel 1 van 1" terwijl de uitslag over twee bladen loopt. | Kop van de print 1:1 (0.8.x). |
| 14 | 5a (f2) | "266 × 196" noemt alleen de omvattende maat van een uitslag met lippen. | Recept van de inzet (0.8.x); bij elke inzet. |
