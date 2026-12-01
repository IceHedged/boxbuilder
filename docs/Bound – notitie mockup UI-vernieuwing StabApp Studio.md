# Bound – notitie mockup UI-vernieuwing StabApp Studio

1 dec 2026. Hoort bij het plan "UI-vernieuwing StabApp Studio (mockups, werkbalk, menu's, palet)". Er is geen code van Bound veranderd.

## Wat klaar is

- **Mockup** (K4–K6): `docs/ui-mockup/studio-mockup.html` (één bestand, ook als artifact gepubliceerd). Schermen M1–M16 plus een pagina MC met de controles MC1–MC7, live gemeten.
- **Iconen** (K2): 81 SVG's in `img/icons/ui/`. De 34 bestaande zijn vectoriseringen van de PNG's in `docs/img.zip` (zelfde vormen, getraceerd en vereenvoudigd, 22 × 22 op een raster van 24). Alleen de pijlen (`repeat`, `undo`, `redo`, `turn_upright`, `export`, `import`, `move`, `fit_to_frame`, `resize`, `insert_motif`, `achterkant`) zijn opnieuw opgebouwd met één punt: gevulde gelijkbenige driehoek, breedte : lengte = 4 : 3 (de punt van `repeat`), geschaald met de schacht. De overige 47 (6.4 en interfacevormen) zijn nieuw getekend in lijndikte 2,5. De PNG's zijn niet veranderd. `patterrns` heet nu `patterns`.
- **Palet** (K3): tokens in de mockup en op M16. Nog niet in `src/gedeeld/thema.css` (dat is Bound-code).

## Controles (stand na K6)

| # | Resultaat |
|---|---|
| MC1 | 10 woorden buiten de menubalk in M1 (grens 12; woorden van twee letters of meer, eenheden mm en cm tellen mee) |
| MC2 | Canvas 90,0 % op 1440 × 900 en 87,5 % op 1280 × 720 |
| MC3 | Alle 31 regels uit 3.1 en 3.2 gevonden (tabel op de pagina MC) |
| MC4 | 486 knoppen met alleen een icoon in 14 schermen, 0 zonder tooltip |
| MC5 | Geen tekst in vermiljoen, geen kleur buiten de tokens (14 schermen) |
| MC6 | Werkbalk op 1280 px in alle schermen 36 px, nooit een tweede regel |
| MC7 | 13 pijliconen hebben dezelfde punt (4 : 3), naast `repeat` op M15 |

## Keuzes die ik zelf maakte (standaardkeuzes uit hoofdstuk 9 en eenvoudigste uitleg)

- V1 `repeat` = Omdraaien bij een kruising; Opnieuw = gespiegelde `undo`. V2 Taal in Beeld > Taal. V3 start en Boxbuilder niet in deze stijl. V4 twee rijen, met een vergelijkend beeld met drie rijen in M2. V5 Hand ja, Zoom grijs. V6 versienummer: aan de gebruiker.
- Gewone pagina als artifact, niet het Design-type (dat is een canvas met artboards, geen interactieve mockup).
- Ontwerp: echt lotus 210 (`tests/stab/referentie/lotus/210`). Bindingsdiepte 40 mm (standaard van Nieuw; de data bevat geen diepte). Rugrand bovenaan.
- Het echte lotus heeft geen kruising zonder gat. In M3 is lijn 10–14 toegevoegd.
- Hulpteksten in de statusbalk zijn korte eigen teksten ("Klik of sleep een kader"). De huidige `stab.studio.hint.*` zijn te lang voor MC1.
- Gereedschap "Afhechtlijn" (code) heet in de mockup "Bindlijn" (plan). Filter Omslagen toegevoegd (de code heeft alleen alles, gaten, lijnen).
- Bibliotheek en motieven zijn echte referentiedata (8 patronen, 6 motieven, 2 ongeldig).
- Alt-onderstreping van menuletters (DM7) en kader slepen, Verplaatsen en Kopiëren zijn niet uitgewerkt: de mockup toont ze niet werkend.
- Menu Bewerken en Beeld zijn tot 12 regels teruggebracht (DM4): Zoom (Inzoomen, Uitzoomen) is een submenu.

## Open punten

- De statuschip heeft geen regel voor "naaibaar met alleen waarschuwingen" (het echte lotus heeft er één: drukste gat 1, 7 steken). M1 toont zoals in het plan "naaibaar".
- Sneltoetsen voor Hand (spatie), Zoom (Z) en Hernummeren zijn mijn voorstel, niet gecontroleerd tegen de bestaande toetsen.
- De originele iconen hebben sterk wisselende lijndikte (1,0 tot 5,6 op 24). Ik heb die niet gelijkgetrokken, behalve bij de pijlen. De 47 nieuwe iconen zijn lichter (2,5) dan de zware originelen (`box`, `save`, `hole`).
- Ik heb de fijne details (IR5) niet vereenvoudigd, omdat de gebruiker de vormen wil behouden.
- Donkere modus valt buiten de mockup (KL5).
- Bound-code wijzigen (thema.css, de Studio-schermen) is nog niet gedaan. Dat is het volgende plan.
