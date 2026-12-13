# 0.8.8, stap I – eigen controle van elke pagina van drie kaarten

Drie kaarten, elke pagina bekeken (een aparte agent per kaart, op de contactbladen en de losse pagina's; Claude Code heeft de punten daarna zelf nagekeken):

| Kaart | Pagina's | Contactbladen |
|---|---|---|
| Doos met venster (`venster.pdf`) | 58 | `docs/0.8.8/contact/venster-01.png` … `-15.png` |
| Sieradendoos met ladevanger (`sieradendoosVanger.pdf`) | 62 | `docs/0.8.8/contact/sieradendoosVanger-01.png` … `-16.png` |
| Magneetdoos met inzet, Engels (`magneetInzet-en.pdf`) | 27 | `docs/0.8.8/contact/magneetInzet-en-01.png` … `-07.png` |

## Hersteld in stap I (test eerst rood: `tests/h27-paginacontrole-088.test.ts`, 7 tests, op v0.8.7 6 rood)

| Punt | Was | Nu |
|---|---|---|
| Snijoverzicht, Engels (p. 2) | De koppen "Thickness" en "Sheet" lagen over elkaar ("ThickrSheet"). | Een kop die breder is dan zijn kolom, schuift de volgende kolommen op (1 mm lucht). In het Nederlands blijven de kolommen gelijk. |
| Getal in een maat, Engels (p. 6) | "4 magnets, block, 10 × 10 × 1,5" (komma). | "10 × 10 × 1.5": elk decimaal getal in een waarde van een zin krijgt de notatie van de taal. |
| Vouwkarton, Engels (p. 1, 11, 27) | "Vouwkarton 350 g". | "Folding board 350 g": de standaard heeft in een Engels ontwerp een Engelse naam (zoals "Decorative paper 1"). |
| Voorwerp, Engels (p. 13) | "Put Flesje in the cut-out". | "Put Bottle in the cut-out" (het voorbeeld in het Engels). |
| Magneten onder "Tools", Engels (p. 1) | "Tools:" boven de magneten. | "Supplies:" (in het Nederlands "Hulpmiddelen"). |
| Linnen (p. 1, alle kaarten) | "Linnen (linnen)", "Cloth (cloth)". | "Linnen", "Cloth"; een andere naam houdt "(linnen)". |

Geen Nederlands woord meer in de tekst van de Engelse PDF (de teksten uit de SVG's nagelopen).

## Gezien, niet veranderd (al zo in 0.8.7; voorstel)

Elk punt hieronder staat ook in 0.8.7 (de SVG's van `docs/0.8.7/` nagekeken). Het zijn geen punten van het herstel van 0.8.8 (HS11–HS29); de gebruiker beslist bij STOP 3.

| # | Punt | Waar | Voorstel |
|---|---|---|---|
| PC-1 | Labels op randlijnen, oranje contouren of maatlijnen; een lijn van een naam die bij een pijlpunt eindigt; "op A" en "omslag" met weinig contrast op de arcering. | veel beelden van de drie kaarten | 0.9: BC39 ook randen, maatlijnen en middenlijnen als hindernis (LH-3), en een witte rand om een label op een arcering. |
| PC-2 | In het symbool "drogen" ligt de tijd ("24 u", "10 min") over het gewicht. | p. 3 en elk beeld met drogen | 0.9: de tijd naast het symbool. |
| PC-3 | De vellen (grijsbord, papier, linnen, vouwkarton) hebben geen paginavoet met nummer en geen schaal. | Doos met venster p. 35–58, Sieradendoos met ladevanger p. 36–62, Engels p. 19–27 | 0.9: de voet "… pagina N van M" en de schaal op elk vel. |
| PC-4 | Op een vel staan de lengtes van een snijlijn tussen twee delen aan de kant van het andere deel (venster vel 1: "209,5" bij F, "205,5" bij G1). Het controleblok is juist. | de vellen grijsbord | Te onderzoeken in 0.9: welke lengte bij welke kant hoort (regeldocument, het snijvel). |
| PC-5 | Interne namen met een punt op de vellen ("ST1.1", "MB1.1", "MC1.1"), terwijl de zinnen "ST1a", "MB1a" zeggen. | vellen grijsbord en papier | 0.9: één schrijfwijze (de zin en het vel). |
| PC-6 | Maten dicht op elkaar of op de velrand; een gedraaide "8" leest als "∞"; een snijlijn op de velrand is nauwelijks te zien. | vellen | 0.9. |
| PC-7 | In de kolom NODIG zijn de silhouetten van platen soms lager dan op schaal, of ontbreken. | Sieradendoos met ladevanger p. 9, 16, 19, 25, 29 | 0.9: nakijken. |
| PC-8 | "De tafel; …" onder de symbolen leest als een los stuk zin. | p. 3 | 0.9: "Grijs vlak: de tafel." |

Geen lege beelden, geen ontbrekende zinnen, geen nummers van pijlen over elkaar (het oranje "1" in Sieradendoos met ladevanger 28a is het nummer van vak 1, zoals de zin zegt).
