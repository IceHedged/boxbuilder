# 0.9.4, stap H – eigen controle van elke pagina van twee kaarten

Ik heb twee kaarten pagina voor pagina gecontroleerd. Per deel bekeek een aparte agent zonder kennis van de ronde elke losse pagina op volle grootte (100 dpi). Daarna heb ik de punten zelf nagekeken. Per punt heb ik bepaald of het door deze ronde komt of al zo was in 0.9.2 of 0.9.3 (`docs/0.9.2/pdf/`, `docs/0.9.3/pdf/`).

| Kaart | Pagina's | Contactbladen | Verslag van de agent |
|---|---|---|---|
| Doos met grijpgat, bed en acrylspiegel (`docs/0.9.4/pdf/vrijeVorm.pdf`), nieuw in deze ronde | 43 | `docs/0.9.4/contact/vrijeVorm-01.png` … `-11.png` | `paginacontrole/vrijeVorm-1.md` (p. 1–22, 20 punten) en `vrijeVorm-2.md` (p. 23–43, 23 punten) |
| `vv-afgerond-door` (`modulair-vv-001@standaard`): een afgerond gat, een rond venster in de klep, een door-plateau met een ovaal gat | 52 | `docs/0.9.4/contact/vv-afgerond-door-01.png` … `-13.png` | `paginacontrole/vv-afgerond-door-1.md` (p. 1–26, 35 punten) en `vv-afgerond-door-2.md` (p. 27–52, 31 punten) |
| De kaart in het Engels (`docs/0.9.4/pdf/vrijeVorm-en.pdf`) | 43 | `docs/0.9.4/contact/vrijeVorm-en-01.png` … | alleen de taal (zie hieronder) |

De agenten keken naar de uitvoer van vóór het herstel V436 (zie hieronder). De PDF's en de contactbladen zijn daarna opnieuw gemaakt. De agenten meldden wat zij zagen, niet of het fout is; veel punten zijn klein of "onzeker". Op de 95 pagina's vonden zij geen leeg beeld, geen beeld zonder zin en geen afgesneden zin.

## De uitvoer van deze ronde

- `docs/0.9.4/pdf/` bevat de kaart (nl en en) en vijf ontwerpen, samen 355 pagina's. De contactbladen staan in `docs/0.9.4/contact/` (4 pagina's per blad, 91 bladen). De vijf ontwerpen zijn:
  - `vv-afgerond-door` (`vv-001@standaard`);
  - `vv-schot-acryl` (`vv-022@standaard`): een gat in een schot, de acrylspiegel op het dek en de basis, en een bed van drie lagen;
  - `vv-ovaal-bed` (`vv-008@standaard`);
  - `vv-ovaal-groot` (`vv-028@groot`): een door van drie lagen;
  - `vv-kaart-door` (de kaart met een door-plateau, V428, V429).
- **De oude kaarten (G22).** Ik heb 30 oude PDF's opnieuw gemaakt, na V436, samen 1477 pagina's:
  - de 20 kaarten van `VOORBEELDEN` van 0.9.2 (`inzetEigen` met de print 1:1) en `materiaal-en`;
  - `bak-camera`, `klep-dik` en `lade-dik`;
  - de zes `ddw-…`, `dekDeurWand` en `dekDeurWand-en`.

  Ik heb ze vergeleken met `docs/0.9.2/pdf/` en `docs/0.9.3/pdf/`. Het aantal pagina's is gelijk, de tekst (`pdftotext`) is gelijk en het beeld (40 dpi, grijs) is gelijk, met één uitzondering: "Inzet met eigen vorm" p. 8, beeld 5b. Daar mist de maat "35,5" (O-094-16, een gevolg van VV7 en V368). Daarom staan de oude PDF's niet nog eens in `docs/0.9.4/pdf/`.

## Hersteld in stap H (V436, voorlopig)

| Punt | Was | Nu |
|---|---|---|
| **Het ronde venster van de klep is vierkant op het snijvel** (vv-afgerond-door p. 29: "KL1 … 29 × 29"; in de beelden 20a en 20b en op de vellen papier P13 en P14 is het rond). | `gatenOpVel` tekende een gat zonder eigen omtrek als de omvattende rechthoek. Een venster (VV6) heeft wel een vorm, maar geen omtrek. | De omtrek komt uit de vorm (VV2); een rond gat heeft de maat "Ø 29". Een gat zonder vorm blijft een rechthoek (G22). |
| **De naam van de plaat stond niet in het deel** (vrijeVorm p. 29: SO1 en KL1; p. 30: PG1; vv-afgerond-door p. 29: PG1 en KL1). | De naam stond in het midden van de plaat, en daar lag het witte gat eroverheen. | Bij een vrij gat staat de naam tussen de bovenrand van de plaat en het gat, als daar 8 mm is. Een plaat zonder vrij gat verandert niet. |

Test: `tests/h27-greep.test.ts` ("V436"). Nagekeken op vrijeVorm p. 29 en 30 en vv-afgerond-door p. 29: de namen staan er en KL1 is rond met "Ø 29". Op vrijeVorm p. 30 raakt "PG1" de maatlijn van de rasterlijn 62,5 (zie PH-094-7).

## De Engelse PDF

`vrijeVorm-en.pdf` heeft 43 pagina's. Ik heb de tekst nagelopen met een lijst van Nederlandse woorden en er geen gevonden. Alleen "bed" komt voor, en dat is ook Engels. De nieuwe teksten van deze ronde staan er in het Engels:
- "Cut a round hole, Ø 20 mm, in SO1: left 54 …"
- "acrylic mirror"
- "Turn the platform over." en "Turn the platform back over."

"ThicknessSheet" in de tabelkop van het snijoverzicht is al zo in 0.9.2 (PH-092).

## Gezien bij de regels van deze ronde, niet hersteld (voorstel; de gebruiker beslist bij STOP 3)

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| PH-094-1 | **De gatmaten van een afgerond of ovaal gat zijn niet afgerond:** "38,44 × 26,48", "38,81" en "22,26". De omvattende rechthoek van een gedraaide vorm (VV2) staat er tot op 0,01 mm. | vv-afgerond-door p. 29 en 51 ("84,85") | De maten op het snijvel afronden op 0,5 (H1.1, aan het eind). Dat is een besluit: de vorm zelf blijft exact. |
| PH-094-2 | **"Leg vel P12 op PV1", maar PV1 heeft geen label in beeld 11b.** Het plateau is doorzichtig en alleen P12 heeft een naam. | vrijeVorm p. 15 | Het label van de plaat uit de zin in het beeld zetten (zoals bij "op WG1"). |
| PH-094-3 | **De labels "180°" en "PG1" liggen over elkaar en over de boogpijl** bij "Draai het plateau om" en "terug" (V431). | vv-afgerond-door p. 22 en 25 (15c, 18a, 18d) | Het label van de hoek buiten de boog zetten. Met PH-9. |
| PH-094-4 | **De labels PG1, PV1 en P11 staan onder elkaar op het plateau,** en PG1 staat op de pijl. | vrijeVorm p. 14 (10b, 10f) | Met PH-9 (een label op een pijl). |
| PH-094-5 | **Na het omdraaien staat PV1 als een grijze baan in beeld 12b.** De agent twijfelt of het beeld klopt. Dit is onzeker. | vrijeVorm p. 16 | Bekijken met O-094-13 (het door-plateau na het omdraaien). |
| PH-094-6 | **Het gat in het papier ("na drogen snijden", rood gestippeld) heeft geen maat en geen plaats.** | vv-afgerond-door p. 35, 37, 47, 48, 51 en 52 | Geen wijziging. Volgens V93 en VV3 snijdt men na het drogen langs de rand van het gat in het karton, dus een maat is niet nodig. Hooguit de legenda "na drogen snijden: langs de rand van het karton". |
| PH-094-7 | **"PG1" raakt de maatlijn van de rasterlijn 62,5 boven het gat** (na V436). | vrijeVorm p. 30 | Klein. De naam opzij zetten als er een lijn door loopt; dat raakt alle vellen (G22). Later. |

## Gezien, al zo in 0.9.2 of 0.9.3 (voorstel)

Elk punt hieronder staat ook in de uitvoer van 0.9.2 of 0.9.3, of hoort bij een recept van vóór deze ronde.

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| PH-093-3 | Het stapnummer van twee cijfers valt buiten het zwarte blok. | elke stap 10 of hoger | Al open (later; G22). |
| PH-092-8 | De zin noemt een code met volgnummer, het beeld zonder: SK2, SK1, SL1, ST1a, ST2a, ST3a, C2, B1/B2. | vrijeVorm p. 8; vv-afgerond-door p. 5, 9, 10, 12, 14, 15 | PH-8 (een eigen ronde). |
| PH-093-4 | Twee schotten van verschillende maat hebben beide de code "SK" (98,5 × 85 en 98,5 × 62), en "Schotpapier SK" komt twee keer voor. | vv-afgerond-door p. 1, 2, 4, 34, 39, 40 | Met PH-093-4: een volgnummer per schot. |
| PH-092 (snijoverzicht) | Het witte gat valt over de naam en de maat in het snijoverzicht, en de tabelkop luidt "AantalDikteVel". | vrijeVorm p. 2; vv-afgerond-door p. 2 | Al open (de naam naast het gat, zoals V436 op het vel). |
| PH-092-7 | De naam van een papierdeel staat op een vouwlijn of raakt het teken van de looprichting. | bijna elk vel papier | Met PH-5. |
| PH-092 (vel) | Een eenvoudig vel papier zonder maten in de tekening (alleen in de titel en het controleblok), en een gat in een binnenvel zonder maat. Nagekeken in 0.9.2: "Doos met venster" p. 52 (P11) heeft hetzelfde. | vrijeVorm p. 36 (P6, het gat voor de acrylspiegel) en p. 42 (P12); vv-afgerond-door p. 36 | Later, met O-092-9. |
| PH-092 (detail) | De tekst "recht 1" in een detailvakje wordt door een lijn geraakt. | vrijeVorm p. 31–33; vv-afgerond-door p. 35, 37 | Later. |
| PH-093-6 | NODIG noemt vellen die niet in de beelden staan (P5, P10, P12), want een groep vellen deelt één maat. | vrijeVorm p. 8; vv-afgerond-door p. 14 | Met PH-093-6. |
| O-094-14 | Steunen: de lijm in het beeld past niet bij de zin (8a, 8c). | vrijeVorm p. 12 | Al open (stap G). |
| PH-092 (kubus) | V en B op de oriëntatiekubus zijn half doorzichtig. | vv-afgerond-door p. 18–24 | Later. |
| – | Een zin in het enkelvoud ("zet hem") bij twee delen G of H; "Rest (bruikbaar)"; "Schaal 1:10" onder aan de pagina naast een eigen schaal per beeld. | vrijeVorm p. 4, 18; vv-afgerond-door p. 33 | Recepten van vóór 0.9.3; later. |

## Wat ik zelf heb nagekeken

- Elke pagina met een vrij gat, een venster met een vorm of een plateau:
  - in vrijeVorm: p. 14–16, 29, 30, 36 en 42;
  - in vv-afgerond-door: p. 20–29, 47, 48 en 51.
- Na het herstel V436: de drie snijvellen hierboven, op 100 dpi.
- De oude kaarten: alle 1477 pagina's met een script (tekst en beeld) tegen 0.9.2 en 0.9.3.
- Het binnenvel met een gat zonder maat in 0.9.2 ("Doos met venster" p. 52).
- De overige punten van de verslagen heb ik gelezen en per soort in de tabellen hierboven ondergebracht. Ik heb ze niet elk afzonderlijk op de pagina nagekeken.
