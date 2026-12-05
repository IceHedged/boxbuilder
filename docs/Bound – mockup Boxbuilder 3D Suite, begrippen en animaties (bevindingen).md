# Bound – mockup Boxbuilder 3D Suite: begrippen en animaties (bevindingen)

4 dec 2026, bijgewerkt 5 dec. Hoort bij "Bound – bouwplan 0.8.4 UI-vernieuwing Boxbuilder 3D Suite.md". Mockup: `docs/ui-mockup-boxbuilder/index.html` (ook als artifact: https://claude.ai/artifact/XCvEShywrcT6Qw27uqBDsB, privé). De mockup gebruikt de echte vormen uit de kern (stand 4 dec): `standVan` en `vlakkenVan`, 33 standen per template. Het Export-scherm toont 21 echte pagina's van de D2 (`maakHandleidingVan`).

De besluiten staan in het bouwplan (BB-B1 t/m BB-B20). Dit document bewaart de metingen.

## 1. Begrippen

**Overzicht nu:** 84 korte labels in 19 templates, 39 zonder naam op het scherm. Letters met meer betekenissen: `H`, `W`, `L`, `S`, `n`, `Hb`, `Mx`/`Mz`/`Mh`, `a`, `g`, `s`. Fout gevonden: bij de D2 tonen `Mx`, `Mz`, `Mh` de tekst "Middenbak …" van de Vleugelkubus; het is de mantel.

**Vijf regels:**

1. Een woord, geen letter. De letter blijft intern en in de tooltip.
2. Het deel staat in de kop van de groep (Kast, Lade, Deksel, Kap). Het veld zegt alleen het begrip.
3. Binnen, buiten of inhoud staat één keer, als label in de kop van de groep.
4. Eén richting, één icoon. Dozen: lengte × breedte × hoogte. Kasten en lades (O3, O4, O5, D2, D6, bakkentorens): breedte × diepte × hoogte. Het icoon toont de richting (x, z, y).
5. Elk begrip heeft één icoon: de doos licht, wat je meet vol, met dezelfde lijn van 2,5 en ronde uiteinden.

**Begrippen:** lengte · breedte (x), breedte · diepte (z), hoogte (y), lengte (los deel), dikte, aantal, speling, afstand, uitsteek, overlap, omslag, flap, terugligging, straal, hoek, punt. **Plaats:** binnen, buiten, inhoud, berekend (slot). De volledige tabel oud → nieuw: mockup scherm 6 en `data.js` (`NIEUW`).

## 2. Animaties van de templatekaarten (gemeten 4 en 5 dec)

| # | Probleem | Oorzaak |
| --- | --- | --- |
| A1 | **Model verspringt** bij het begin en het einde van de hover (tot 10,7 px; Chitsu, D3, D2, Clamshell, Bakkentoren, Vleugelkubus, Doosje met kraag, Kabinet). | `Templatekeuze.svelte` toont stil `templatekaartFrames(r, 1)[0]` (kader van 2 standen) en bij hover `templatekaartFrames(r, 24)` (kader van 25 standen). Bij het laatste beeld toont `tekening()` weer de stille SVG. |
| A2 | **Niet soepel.** | 24 losse SVG-teksten via `{@html}`; `Math.round` per 1/24, lineair. |
| A3 | **Klein en pixelig.** | Vaste 160 × 110; 20–65 px per 100 mm; randen 0,2 eenheid. |
| A4 | **D7: deel van de bovenplaat weg** in de laatste beelden. | Schilder-volgorde in `tafereelSvg`: vanaf beeld 22 van 24 tekent hij de bak (A, B, C) na kap KU1. De vorm zelf is goed. |
| A5 | **Vleugelkubus door de tafel.** | De scharnieren `schaalL` en `schaalR` (as op y = 0, x = ±49) draaien 180°. Bij 90° liggen SZL en SZR plat op de tafel (normaal (0, −1, 0), y = 0). Daarna gaan de vleugels tot 95 mm door de tafel. `tafelHoeken` geeft 0,5. Kubus – diagonale klep: `tafelHoeken` 0,8 (96° van 120°). |
| A6 | **Deksel van het Doosje met kraag door de kraag.** | `dekselMatrix` verschuift en draait het deksel vanaf f = 0. Dicht zitten de dekselwanden tot y = 68, de kraag gaat tot y = 82,9: bij f 0,05–0,15 gaat het deksel door de kraag. Voorstel (getest in de mockup): eerst recht omhoog, dan opzij met een halve slag, dan omlaag; eindstand gelijk. `scripts/stand-voorstel.diff`. |
| A7 | **Chitsu: alle kleppen tegelijk open, ze gaan door elkaar** (mockup van 5 dec). | De kern heeft de juiste volgorde al (`scharnierHoeken` met `volgorde`: S2/P3 → S1/P1 → F → E). Het exportscript van de mockup gaf voor TK8 elk scharnier de stand `t × tafelHoeken` en zette zo de volgorde buiten werking. Hersteld: `scharnierHoeken(…, t)[id] / hoek × tafelHoeken`. Bouwplan TK11. |
| A8 | **Bakkentoren – vierkant open (D5): de helft draait door het deksel.** | `standBij` schuift het deksel (lade `deksel`, 86 mm omhoog) en draait `helftB` tegelijk. Alleen lades met `botsing` (D7) gaan eerst. Voorstel: ook een lade `deksel` gaat eerst, als er scharnieren zijn. Eindstand gelijk. Bouwplan TK12, `scripts/stand-voorstel.diff`. |
| A9 | **Vakkenbak, Pennenbak, Veelhoekbak: een kleine puls bij hover.** | Die modellen bewegen niet (0 mm), maar de kaart krimpt en groeit toch: het kader groot heeft 6 % marge, het kader klein 4 %. Voorstel: geen hover-reeks als de standen gelijk zijn. Bouwplan TK13. |

**Oplossing:** zie het bouwplan, hoofdstuk 9 (TK1–TK14): stil groot, bij hover krimpen, openen, dichten, groeien; WebGL; `tafelHoeken` met de volgorde van de kern; deksel in drie fasen; D5 eerst het deksel af; stille modellen zonder hover-reeks; meer tijd per extra stap.

**Sprong per template (px op de kaart van 160 × 110):** Chitsu A, B, C 10,7 · Kubus – diagonale klep 5,4 · Ladekast met diagonale deuren 4,9 · Clamshell 4,3 · Bakkentoren – vierkant open 4,3 · Vleugelkubus 3,8 · Bakkentoren – diagonaal open 3,8 · Doosje met kraag 3,3 · Kabinet 1,3. Zonder sprong: Vakkenbak, Pennenbak, Scharnierdoos, Clamshell met lade, Ladekast, Molenwiek, Middenklep, Veelhoekbak.

## 3. Andere bevinding

| # | Bevinding |
| --- | --- |
| X1 | De tegeloverzichten van de print 1:1 (bijv. pagina 79 en 81 van de D2) hebben een `<text>` met twee keer `font-size` ("Attribute font-size redefined"). Geen geldige XML. Herstellen in de bouw. |

## 4. Bestanden van de mockup

`docs/ui-mockup-boxbuilder/`: `index.html`, `basis.css` (stijl van de StabApp-mockup), `bb.css`, `libron.css`, `iconen.js`, `data.js`, `motor.js` (WebGL-kaarten en Studio), `app.js`, `modellen.json` (vlakken uit de kern, 33 standen, met `tafelHoeken`, de volgorde van de kern, het nieuwe deksel en D5 eerst het deksel af; per template ook `stappen`), `oud.json` (de oude SVG-beelden), `pag/` (21 pagina's van de D2). Scripts in `scripts/`: `bbiconen.py` en `trace.py` (iconen), `export3d.ts` (modellen), `oud.ts`, `pagexp.ts`, `stand-voorstel.diff`.
