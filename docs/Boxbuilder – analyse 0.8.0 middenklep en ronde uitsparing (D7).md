# Analyse 0.8.0: middenklep vastgelijmd en ronde uitsparing (D7)

Bron: export "Middenklep met kopkappen" (v0.8.0, 1 dec 2026), Li 100, Wi 110, Hi 50, hele klep aan. Code: tag v0.8.0 (c5c26a4). Opnieuw berekend met `maakBeeldmodel`; de uitkomst is gelijk aan de PDF.

Let op: de lokale map `boxbuilder` staat op een oudere `main` (266fda). `origin/main` = v0.8.0. Doe eerst `git pull`.

## Besluit gebruiker (1 dec 2026): middenklep met linnen buiten en binnen, één vel buiten

- De middenklep MK is geen deel van het skelet. MK wordt niet op de wanden gelijmd.
- MK hangt aan de achterwand met twee stroken linnen: één buiten en één binnen, 10 mm op elke plaat (BB8).
- De buitenstrook komt vóór de buitenbekleding (onder het papier).
- De buitenbekleding van de doos is **één vel**: het kruis van de doos loopt over de achterwand en het scharnier door op de buitenkant van MK. Het aparte vel `middenklep.buiten` (P2) vervalt.
- MK krijgt een omslag langs de drie vrije randen (voor, links, rechts) naar de onderkant. Langs de achterrand (het scharnier) is er geen omslag.
- De binnenstrook komt ná de buitenbekleding en vóór de binnenbekleding (fase 4).

Volgorde in de handleiding:
1. Skelet bouwen: A, C1 en C2, B1 en B2. Zonder MK.
2. Buitenstrook: MK en de doos (B1) met de naad j ertussen; strook 10 mm op B1 en 10 mm op MK.
3. Buiten bekleden met één vel: doos en klep.
4. Binnenstrook: klep open, strook over de naad, 10 mm op B1 en 10 mm op MK (SN6).
5. Binnen bekleden: doos binnen, middenklep binnen.

### Nog te bepalen (niet zelf invullen)
- De extra ruimte in het vel over de scharnierrand, zodat de klep 110° open kan zonder dat het papier scheurt.
- De vorm van de inkeping waar het kruis (wanden C1, C2) en het paneel van de klep bij de achterhoeken samenkomen.
- Hoe het vel met de vaste bovenplaten werkt als "Hele bovenkant als klep" uit staat.

### Aanpassingen in het regeldocument
- H18.5: bekleding en scharnier van de middenklep volgens dit besluit.
- SN6: binnenstrook blijft; nieuw: buitenstrook onder het papier.
- Tabel H15 (D7): `middenklep.buiten` vervalt; `doos.buiten` krijgt het paneel van de klep.

## Probleem 1: stap 2d lijmt MK op de wanden

### Oorzaak
1. `kern/onderdelen.ts`, case `d7`: het onderdeel `binnendoos` neemt groep `bak` én `klep`. MK is dus een deel van het skelet.
2. `kern/handleiding.ts`: de skeletstap neemt alle kale kartondelen van het onderdeel in `nieuw`. MK zit erbij.
3. `kern/instructie/bouwen.ts`, `skeletBouwen`: geen controle op een plaat die draait (`r.scharnieren`, `middenklep` = [MK]). MK raakt B1, B2, C1, C2 → `beeld.plaatOp` → "Lijm MK plat op C1, C2, B1 en B2".

### Ook fout (zelfde klep)
4. `kern/scharnieren.ts`, `strookParen`: voor D7 komt er één strook (`MK-B1.buiten`, 100 × 21). Er is geen tweede strook.
5. `vlakFase`: het vlak `scharnier` krijgt fase 4. De strook komt dus ná buiten bekleden (stap 5 in de PDF).
6. `doos.buiten` en `middenklep.buiten` zijn twee aparte vellen (P1 en P2). De klep wordt niet met de rest bekleed.

### Voorstel (volgens het besluit)
- Maak de klep een eigen onderdeel `klep` met samenvoeging `klepScharnier` (verbinding linnen), zoals D3. Buitenstrook onder het papier (fase 2, `voor` de buitenbekleding), binnenstrook in fase 4.
- `strookParen` voor D7: twee stroken (buiten en binnen), 10 mm op elke plaat (BB8).
- `d7-middenklep.ts`: `doos.buiten` krijgt het paneel van MK aan de bovenrand van B1; vlak `middenklep.buiten` weg.
- Het recept voor buiten bekleden moet een vel aankunnen dat over twee onderdelen loopt (doos en klep, na de samenvoeging).

## Probleem 2: de ronde uitsparing rendert fout

### Oorzaak
`kern/bekleding/vouwreeks.ts`, `panelen()`, regel 142–157: elke vouwlijn die binnen het vel stopt, wordt verlengd tot de contour. De boog bestaat uit 19 korte vouwlijnen (om de 10°). Elk stuk wordt een raaklijn over het hele vel.

Gevolg (gemeten):
- Het vel "kap" valt uiteen in 211 tot 244 panelen.
- Het grootste paneel (basis) is een stuk van 25 × 50 mm. Dat past het best op KC → "Leg vel … op KC" (fout vlak).
- De raaklijnen zijn vouwlijnen; zij worden gestreept getekend → de waaier van lijnen in 9b.
- Elk klein paneel vouwt apart naar de dichtste plek op het karton → de "verfrommelde" stukken in 9e, 9f, 9h, 9i.

### Proef
Verleng een vouwlijn niet als zijn eind op het eind van een andere vouwlijn ligt (keten van de boog). Resultaat: één paneel van 54,5 × 119,5, geen waaier meer. Maar de omslagen van de boog verdwijnen dan ook. De boog-vouwlijnen moeten aan de punt van de inkeping vastgemaakt worden (kort stuk van lengte t), niet als raaklijn verlengd.

### Tweede fout (zichtbaar na de proef)
Het vel met de boog gaat naar KB in plaats van KU. KU en KB hebben dezelfde omhulling (54,5 × 119,5). `plaatsBasis` en `pasVorm` vergelijken alleen de maat en de afstand van papier tot karton, niet de vorm van het vlak (de uitsparing). Bij kap.binnen gaat het vel met de boog naar KA. Een controle "dekt het vel het vlak van de plaat" lost dit op.

### BSP
De BSP (`teken/bsp.ts`) splitst ook langs de 19 zijvlakken van het prisma KU. Die sneden worden niet als rand getekend. Dit is niet de oorzaak van het beeld, wel extra rekenwerk.
