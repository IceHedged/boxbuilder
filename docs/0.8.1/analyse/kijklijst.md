# Analyse 0.8.1 – kijklijst voor de visuele controle

Beelden in de matrix: 7018. Elk beeld staat op een contactblad (126 bladen); elk contactblad wordt bekeken.
PNG's op volle grootte: 2750 (groep 1: 1190 in 22 gevallen; groep 2: 1560 in 70 gevallen). Groep 3: 34 gevallen op het contactblad.

- Groep 1: de standaardkaarten en de fixtures. Elk PNG.
- Groep 2: een geval met een optie. De PNG's van de stappen die anders zijn dan in het standaardgeval; de rest op het contactblad.
- Groep 3: klein, groot en de exports van de gebruiker. Het contactblad; bij twijfel het PNG.

| geval | groep | beelden | PNG's | vergeleken met | stappen die anders zijn |
| --- | ---: | ---: | ---: | --- | --- |
| `kraagdoos-std` | 1 | 65 | 65 | – |  |
| `kraagdoos-bodem-papier` | 2 | 55 | 16 | `kraagdoos-std` | 2. Bak bouwen · 3. Bak buiten bekleden · 4. Bak binnen bekleden · 7. Kraag in de bak |
| `kraagdoos-methode-kruis` | 2 | 65 | 0 | `kraagdoos-std` |  |
| `kraagdoos-methode-band` | 2 | 77 | 24 | `kraagdoos-std` | 3. Bak buiten bekleden · 9. Deksel buiten bekleden |
| `kraagdoos-methode-strook` | 2 | 69 | 16 | `kraagdoos-std` | 3. Bak buiten bekleden · 9. Deksel buiten bekleden |
| `kraagdoos-methode-stuk` | 2 | 73 | 20 | `kraagdoos-std` | 3. Bak buiten bekleden · 9. Deksel buiten bekleden |
| `kraagdoos-binnen-kaal` | 2 | 57 | 0 | `kraagdoos-std` |  |
| `kraagdoos-klein` | 3 | 60 | 0 | `kraagdoos-std` |  |
| `kraagdoos-groot` | 3 | 64 | 0 | `kraagdoos-std` |  |
| `kraagdoos-export-100` | 3 | 62 | 0 | `kraagdoos-std` |  |
| `kraagdoos-export-20` | 3 | 66 | 0 | `kraagdoos-std` |  |
| `o1-std` | 1 | 28 | 28 | – |  |
| `o1-pennenbak` | 1 | 24 | 24 | – |  |
| `o1-pennenbak-deksel` | 2 | 45 | 23 | `o1-pennenbak` | 1. Karton snijden · 7. Deksel bouwen · 8. Deksel buiten bekleden · 9. Deksel binnen bekleden (omgedraaid) · 10. Deksel passen · 11. Klaar |
| `o1-deksel` | 2 | 48 | 22 | `o1-std` | 1. Karton snijden · 7. Deksel bouwen · 8. Deksel buiten bekleden · 9. Deksel binnen bekleden (omgedraaid) · 10. Deksel passen · 11. Klaar |
| `o1-kruis` | 2 | 28 | 3 | `o1-std` | 6. Schotten in de bak plaatsen · 7. Klaar |
| `o1-geen-schot` | 2 | 18 | 2 | `o1-std` | 1. Karton snijden · 5. Klaar |
| `o1-breedte` | 2 | 28 | 0 | `o1-std` |  |
| `o1-methode-band` | 2 | 34 | 12 | `o1-std` | 3. Bak buiten bekleden |
| `o1-methode-strook` | 2 | 31 | 9 | `o1-std` | 3. Bak buiten bekleden |
| `o1-methode-stuk` | 2 | 33 | 11 | `o1-std` | 3. Bak buiten bekleden |
| `o1-klein` | 3 | 23 | 0 | `o1-std` |  |
| `o1-groot` | 3 | 24 | 0 | `o1-std` |  |
| `o2-std` | 1 | 45 | 45 | – |  |
| `o2-li150` | 1 | 45 | 45 | – |  |
| `o2-sjabloon-een` | 2 | 51 | 10 | `o2-std` | 7. Kast: scharnieren onder papier · 9. Kast: binnenlinnen |
| `o2-sjabloon-buitenBinnen` | 2 | 51 | 10 | `o2-std` | 7. Kast: scharnieren onder papier · 9. Kast: binnenlinnen |
| `o2-geen-schot` | 2 | 39 | 8 | `o2-std` | 1. Karton snijden · 8. Bak op de kast · 9. Klaar |
| `o2-kruis` | 2 | 49 | 18 | `o2-std` | 1. Karton snijden · 5. Schotten (bak) buiten bekleden · 6. Schotten in de bak plaatsen · 10. Bak op de kast · 11. Klaar |
| `o2-binnen-kaal` | 2 | 34 | 9 | `o2-std` | 6. Kast buiten bekleden · 7. Kast: binnenscharnieren |
| `o2-klein` | 3 | 42 | 0 | `o2-std` |  |
| `o2-groot` | 3 | 45 | 0 | `o2-std` |  |
| `o3a-std` | 1 | 52 | 52 | – |  |
| `o3a-sjabloon-een` | 2 | 60 | 10 | `o3a-std` | 8. Kast: scharnieren onder papier · 10. Kast: binnenlinnen |
| `o3a-sjabloon-dekselBakBinnen` | 2 | 60 | 10 | `o3a-std` | 8. Kast: scharnieren onder papier · 10. Kast: binnenlinnen |
| `o3a-klein` | 3 | 52 | 0 | `o3a-std` |  |
| `o3a-groot` | 3 | 52 | 0 | `o3a-std` |  |
| `o3-std` | 1 | 74 | 74 | – |  |
| `o3-sjabloon-een` | 2 | 82 | 10 | `o3-std` | 8. Kast: scharnieren onder papier · 10. Kast: binnenlinnen |
| `o3-vakken` | 2 | 80 | 21 | `o3-std` | 1. Karton snijden · 5. Schotten (romp) bouwen · 6. Schotten in de romp plaatsen · 12. Romp op K1 · 13. Dekselbak op K3 · 18. Schotten (lade) bouwen · 19. Schotten in de lade plaatsen · 20. Lade passen · 21. Klaar |
| `o3-vrij` | 1 | 83 | 83 | – |  |
| `o3-klein` | 3 | 73 | 0 | `o3-std` |  |
| `o3-groot` | 3 | 74 | 0 | `o3-std` |  |
| `o4-std` | 1 | 77 | 77 | – |  |
| `o4-sjabloon-een` | 2 | 89 | 20 | `o4-std` | 7. Kast: scharnieren onder papier · 9. Kast: binnenlinnen |
| `o4-sluiting-1` | 2 | 77 | 32 | `o4-std` | 7. Kast buiten bekleden · 8. Kast: binnenscharnieren · 9. Kast: sluiting · 10. Kast binnen bekleden · 11. Romp op K1 · 16. Lade passen · 17. Klaar |
| `o4-sluiting-3` | 2 | 78 | 20 | `o4-std` | 9. Kast: sluiting · 10. Kast binnen bekleden · 11. Romp op K1 · 16. Lade passen · 17. Klaar |
| `o4-geen-schot` | 2 | 71 | 10 | `o4-std` | 1. Karton snijden · 9. Romp op K1 · 14. Lade passen · 15. Klaar |
| `o4-lade-vakken` | 2 | 83 | 15 | `o4-std` | 1. Karton snijden · 5. Schotten (romp) buiten bekleden · 16. Schotten (lade) buiten bekleden · 17. Schotten in de lade plaatsen · 18. Lade passen · 19. Klaar |
| `o4-klein` | 3 | 77 | 0 | `o4-std` |  |
| `o4-groot` | 3 | 77 | 0 | `o4-std` |  |
| `o5-std` | 1 | 48 | 48 | – |  |
| `o5-frontplaat` | 2 | 54 | 30 | `o5-std` | 1. Karton snijden · 7. Lade bouwen · 8. Lade buiten bekleden · 9. Lade: lusje · 10. Lade binnen bekleden · 11. Lade: front bekleden · 12. Lade passen · 13. Klaar |
| `o5-n1` | 2 | 44 | 19 | `o5-std` | 3. Romp buiten bekleden · 4. Romp binnen bekleden · 9. Lade passen · 10. Klaar |
| `o5-per-lade` | 2 | 62 | 26 | `o5-std` | 8. Lade buiten bekleden – vlak.lade1.buiten · 9. Lade buiten bekleden – vlak.lade2.buiten · 10. Lade buiten bekleden – vlak.lade3.buiten · 12. Lade binnen bekleden – vlak.lade1.binnen · 13. Lade binnen bekleden – vlak.lade2.binnen · 14. Lade binnen bekleden – vlak.lade3.binnen |
| `o5-lade-vakken` | 2 | 51 | 8 | `o5-std` | 1. Karton snijden · 11. Schotten (lade) bouwen · 12. Schotten in lade 1, 2 plaatsen · 13. Lade passen · 14. Klaar |
| `o5-hk-per-lade` | 2 | 57 | 22 | `o5-std` | 1. Karton snijden · 8. Lade buiten bekleden · 10. Lade binnen bekleden |
| `o5-klein` | 3 | 49 | 0 | `o5-std` |  |
| `o5-groot` | 3 | 48 | 0 | `o5-std` |  |
| `chitsu-A-std` | 1 | 25 | 25 | – |  |
| `chitsu-B-std` | 1 | 28 | 28 | – |  |
| `chitsu-C-std` | 1 | 28 | 28 | – |  |
| `chitsu-A-dunne-linnen` | 2 | 25 | 22 | `chitsu-A-std` | 2. Kast buiten bekleden · 3. Kast: binnenlinnen · 4. Kast: sluiting · 5. Kast binnen bekleden |
| `chitsu-B-dunne-linnen` | 2 | 35 | 32 | `chitsu-B-std` | 2. Kast buiten bekleden · 3. Kast: binnenlinnen · 4. Kast: sluiting · 5. Kast binnen bekleden |
| `chitsu-A-sjabloon-een` | 2 | 36 | 11 | `chitsu-A-std` | 2. Kast: scharnieren onder papier · 4. Kast: binnenlinnen |
| `chitsu-B-sjabloon-een` | 2 | 50 | 22 | `chitsu-B-std` | 2. Kast: scharnieren onder papier · 4. Kast: binnenlinnen |
| `chitsu-A-sluiting-1` | 2 | 25 | 13 | `chitsu-A-std` | 4. Kast: sluiting · 5. Kast binnen bekleden · 6. Klaar |
| `chitsu-C-verhouding` | 2 | 28 | 0 | `chitsu-C-std` |  |
| `chitsu-A-klein` | 3 | 24 | 0 | `chitsu-A-std` |  |
| `chitsu-A-groot` | 3 | 24 | 0 | `chitsu-A-std` |  |
| `chitsu-B-klein` | 3 | 29 | 0 | `chitsu-B-std` |  |
| `chitsu-B-groot` | 3 | 27 | 0 | `chitsu-B-std` |  |
| `bakkentoren-std` | 1 | 71 | 71 | – |  |
| `bakkentoren-d5` | 1 | 68 | 68 | – |  |
| `bakkentoren-3-lagen` | 1 | 83 | 83 | – |  |
| `bakkentoren-scharnier-voor` | 2 | 71 | 51 | `bakkentoren-std` | 2. Helft A bouwen · 3. Helft B bouwen · 4. Helften: scharnier van linnen · 5. Helft A buiten bekleden · 6. Helft B buiten bekleden · 7. Helft A: sluiting · 8. Helft A binnen bekleden · 9. Helft B binnen bekleden · 13. Bakken verlijmen |
| `bakkentoren-helft-gewisseld` | 2 | 71 | 6 | `bakkentoren-std` | 13. Bakken verlijmen |
| `bakkentoren-per-bak` | 2 | 71 | 13 | `bakkentoren-std` | 11. Bak buiten bekleden · 12. Bak binnen bekleden |
| `bakkentoren-vakken` | 2 | 74 | 12 | `bakkentoren-std` | 1. Karton snijden · 13. Schotten (bak) bouwen · 14. Schotten in bak 1, 2 plaatsen · 15. Bakken verlijmen · 16. Klaar |
| `bakkentoren-deksel-5` | 2 | 71 | 61 | `bakkentoren-std` | 1. Karton snijden · 2. Helft A bouwen · 3. Helft B bouwen · 4. Helften: scharnier van linnen · 5. Helft A buiten bekleden · 6. Helft A binnen bekleden · 7. Helft B buiten bekleden · 8. Helft B binnen bekleden · 11. Bak binnen bekleden · 12. Bakken verlijmen · 13. Deksel bouwen · 14. Deksel buiten bekleden · 15. Deksel binnen bekleden (omgedraaid) · 16. Deksel passen · 17. Klaar |
| `bakkentoren-n2` | 2 | 67 | 11 | `bakkentoren-std` | 12. Bak binnen bekleden · 13. Bakken verlijmen · 14. Klaar |
| `bakkentoren-n12` | 2 | 77 | 66 | `bakkentoren-std` | 2. Helft A bouwen · 3. Helft B bouwen · 4. Helften: scharnier van linnen · 5. Helft A buiten bekleden · 6. Helft B buiten bekleden · 7. Helft A: sluiting · 8. Helft A binnen bekleden · 9. Helft B binnen bekleden · 12. Bak binnen bekleden · 13. Bakken verlijmen · 14. Klaar |
| `bakkentoren-klein` | 3 | 64 | 0 | `bakkentoren-std` |  |
| `bakkentoren-groot` | 3 | 65 | 0 | `bakkentoren-std` |  |
| `d2-std` | 1 | 101 | 101 | – |  |
| `d2-frontplaat` | 2 | 107 | 30 | `d2-std` | 1. Karton snijden · 14. Lade bouwen · 15. Lade buiten bekleden · 16. Lade: lusje · 17. Lade binnen bekleden · 18. Lade: front bekleden · 19. Lade passen · 20. Klaar |
| `d2-n1` | 2 | 97 | 67 | `d2-std` | 3. Romp buiten bekleden · 4. Romp binnen bekleden · 5. Deur bouwen · 6. Deur buiten bekleden · 7. Deur binnen bekleden · 10. Middendriehoeken op de romp · 11. Deuren op de romp · 16. Lade passen · 17. Klaar |
| `d2-deellijn` | 2 | 101 | 51 | `d2-std` | 1. Karton snijden · 7. Deur bouwen · 8. Deur buiten bekleden · 9. Deur binnen bekleden · 12. Middendriehoeken op de romp · 13. Deuren op de romp · 18. Lade passen |
| `d2-per-lade` | 2 | 115 | 26 | `d2-std` | 15. Lade buiten bekleden – vlak.lade1.buiten · 16. Lade buiten bekleden – vlak.lade2.buiten · 17. Lade buiten bekleden – vlak.lade3.buiten · 19. Lade binnen bekleden – vlak.lade1.binnen · 20. Lade binnen bekleden – vlak.lade2.binnen · 21. Lade binnen bekleden – vlak.lade3.binnen |
| `d2-klein` | 3 | 102 | 0 | `d2-std` |  |
| `d2-groot` | 3 | 101 | 0 | `d2-std` |  |
| `d3-std` | 1 | 69 | 69 | – |  |
| `d3-scharnier-rechts` | 2 | 67 | 14 | `d3-std` | 8. Kraag bouwen · 9. Kraag buiten bekleden · 10. Kraag plaatsen · 11. Klep: scharnier van linnen |
| `d3-horizontaal` | 2 | 67 | 60 | `d3-std` | 2. Bak bouwen · 3. Bak buiten bekleden · 4. Bak binnen bekleden · 5. Klep bouwen · 6. Klep buiten bekleden · 7. Klep binnen bekleden (omgedraaid) · 9. Kraag buiten bekleden · 10. Kraag plaatsen · 11. Klep: scharnier van linnen |
| `d3-hoek-tot-hoek` | 2 | 68 | 64 | `d3-std` | 1. Karton snijden · 2. Bak bouwen · 3. Bak buiten bekleden · 4. Bak binnen bekleden · 5. Klep bouwen · 6. Klep buiten bekleden · 7. Klep binnen bekleden (omgedraaid) · 9. Kraag buiten bekleden · 10. Kraag plaatsen · 11. Klep: scharnier van linnen · 12. Klaar |
| `d3-vakken` | 2 | 73 | 9 | `d3-std` | 1. Karton snijden · 5. Schotten (bak) bouwen · 12. Schotten in de bak plaatsen · 13. Klep: scharnier van linnen · 14. Klaar |
| `d3-klein` | 3 | 69 | 0 | `d3-std` |  |
| `d3-groot` | 3 | 67 | 0 | `d3-std` |  |
| `d4-std` | 1 | 49 | 49 | – |  |
| `d4-sluiting-pen` | 2 | 51 | 13 | `d4-std` | 8. Schaal: sluiting · 9. Schaal binnen bekleden · 10. Klaar |
| `d4-vakken` | 2 | 52 | 14 | `d4-std` | 1. Karton snijden · 5. Schotten (middenbak) bouwen · 6. Schotten in de middenbak plaatsen · 8. Schalen: scharnieren van linnen · 11. Klaar |
| `d4-klein` | 3 | 50 | 0 | `d4-std` |  |
| `d4-groot` | 3 | 50 | 0 | `d4-std` |  |
| `d6-std` | 1 | 45 | 45 | – |  |
| `d6-per-lade` | 2 | 66 | 33 | `d6-std` | 6. Lade buiten bekleden – vlak.lade1.buiten · 7. Lade buiten bekleden – vlak.lade2.buiten · 8. Lade buiten bekleden – vlak.lade3.buiten · 9. Lade buiten bekleden – vlak.lade4.buiten · 11. Lade binnen bekleden – vlak.lade1.binnen · 12. Lade binnen bekleden – vlak.lade2.binnen · 13. Lade binnen bekleden – vlak.lade3.binnen · 14. Lade binnen bekleden – vlak.lade4.binnen |
| `d6-lade-vakken` | 2 | 48 | 11 | `d6-std` | 1. Karton snijden · 9. Schotten (lade) bouwen · 10. Schotten in lade 1 plaatsen · 11. Lade passen · 12. Klaar |
| `d6-klein` | 3 | 44 | 0 | `d6-std` |  |
| `d6-groot` | 3 | 46 | 0 | `d6-std` |  |
| `d7-std` | 1 | 59 | 59 | – |  |
| `d7-uitsparing-uit` | 2 | 59 | 26 | `d7-std` | 1. Karton snijden · 9. Kap bouwen · 10. Kap buiten bekleden · 11. Kap binnen bekleden |
| `d7-heleklep` | 2 | 55 | 30 | `d7-std` | 1. Karton snijden · 2. Binnendoos bouwen · 3. Binnendoos buiten bekleden – Doos buiten · 4. Binnendoos buiten bekleden – Middenklep buiten · 5. Binnendoos: binnenlinnen · 6. Binnendoos binnen bekleden – Doos binnen · 7. Binnendoos binnen bekleden – Middenklep binnen · 11. Kappen over de doos schuiven · 12. Klaar |
| `d7-heleklep-zonder-uitsparing` | 2 | 55 | 55 | `d7-std` | 1. Karton snijden · 2. Binnendoos bouwen · 3. Binnendoos buiten bekleden – Doos buiten · 4. Binnendoos buiten bekleden – Middenklep buiten · 5. Binnendoos: binnenlinnen · 6. Binnendoos binnen bekleden – Doos binnen · 7. Binnendoos binnen bekleden – Middenklep binnen · 8. Kap bouwen · 9. Kap buiten bekleden · 10. Kap binnen bekleden · 11. Kappen over de doos schuiven · 12. Klaar |
| `d7-sjabloon-linnenBinnen` | 2 | 59 | 0 | `d7-std` |  |
| `d7-klein` | 3 | 61 | 0 | `d7-std` |  |
| `d7-groot` | 3 | 58 | 0 | `d7-std` |  |
| `veelhoek-std` | 1 | 23 | 23 | – |  |
| `veelhoek-opgezet` | 2 | 50 | 29 | `veelhoek-std` | 1. Karton snijden · 5. Deksel bouwen · 6. Deksel buiten bekleden · 7. Deksel binnen bekleden (omgedraaid) · 8. Deksel passen · 9. Klaar |
| `veelhoek-kraag` | 2 | 68 | 68 | `veelhoek-std` | 1. Karton snijden · 2. Bak bouwen · 3. Bak buiten bekleden · 4. Bak binnen bekleden · 5. Kraag maken en bekleden · 6. Kraag in de bak · 7. Deksel bouwen · 8. Deksel buiten bekleden · 9. Deksel binnen bekleden (omgedraaid) · 10. Deksel passen · 11. Klaar |
| `veelhoek-verstek` | 2 | 23 | 0 | `veelhoek-std` |  |
| `veelhoek-vgroef` | 2 | 23 | 0 | `veelhoek-std` |  |
| `veelhoek-kraag-vgroef` | 2 | 69 | 69 | `veelhoek-std` | 1. Karton snijden · 2. Bak bouwen · 3. Bak buiten bekleden · 4. Bak binnen bekleden · 5. Kraag maken en bekleden · 6. Kraag in de bak · 7. Deksel bouwen · 8. Deksel buiten bekleden · 9. Deksel binnen bekleden (omgedraaid) · 10. Deksel passen · 11. Klaar |
| `veelhoek-n3` | 2 | 20 | 19 | `veelhoek-std` | 2. Bak bouwen · 3. Bak buiten bekleden · 4. Bak binnen bekleden · 5. Klaar |
| `veelhoek-n5` | 2 | 59 | 59 | `veelhoek-std` | 1. Karton snijden · 2. Bak bouwen · 3. Bak buiten bekleden · 4. Bak binnen bekleden · 5. Kraag maken en bekleden · 6. Kraag in de bak · 7. Deksel bouwen · 8. Deksel buiten bekleden · 9. Deksel binnen bekleden (omgedraaid) · 10. Deksel passen · 11. Klaar |
| `veelhoek-n12` | 2 | 28 | 27 | `veelhoek-std` | 2. Bak bouwen · 3. Bak buiten bekleden · 4. Bak binnen bekleden · 5. Klaar |
| `veelhoek-klein` | 3 | 22 | 0 | `veelhoek-std` |  |
| `veelhoek-groot` | 3 | 23 | 0 | `veelhoek-std` |  |
