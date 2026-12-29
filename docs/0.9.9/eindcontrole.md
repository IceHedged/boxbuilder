# Eindcontrole 0.9.9 (stap J2)

Op de code van `8fdcd814`; daarna veranderden alleen documenten. Basis: `bea8ebdd` (v0.9.8).

| Regel | Uitkomst | Bewijs |
| --- | --- | --- |
| R1 | voldaan | `npm run controle:volledig`: elk deel gelijk. 222 kaarten en bestanden, 1701 ontwerpen, het scherm, 11941 namen van tests. Elke commit in `src/` had een gelijke meetlat-klein |
| R2 | voldaan | geen commit is teruggedraaid; geen verschil in de uitvoer na een vastgelegde commit |
| R3 | voldaan | `git diff f5d4faf6 HEAD -- tests/gouden` toont alleen `BASIS`, toegevoegd in stap A7. De CI controleert dit |
| R4 | voldaan | `git diff --stat bea8ebdd HEAD` van het verboden gebied: alleen de versie in drie bestanden van `src-tauri/` en 21 nieuwe regels in `CHANGELOG.md`, geen regel weg |
| R5 | voldaan | code is verplaatst of via het register aangeroepen; de uitvoer is teken voor teken gelijk |
| R6 | voldaan | `kern/bestand.ts` en `kern/modulair/boom.ts`: geen verschil |
| R7 | voldaan, met één uitzondering | `testwijzigingen.md`. De enige andere verwachte waarde is het versienummer in `tests/start/s0-bound.test.ts`: J3 vraagt versie 0.9.9 en die test noemt de versie |
| R8 | voldaan | deel 5: elke naam van de basislijn bestaat, met dezelfde uitkomst; 9 en 27 namen erbij. Ook in de CI (taak `testlijst`) |
| R9 | voldaan | `dependencies` en `devDependencies`: geen verschil |
| R10 | voldaan | alleen `onderhoud-0.9.9` is gepusht; één poging om een oude branch te verwijderen (B4) is niet gelukt; geen samenvoeging, tag of release |
| R11 | voldaan | de keuzes staan in het statusbestand |
| R12 | voldaan | de lijst "Overgeslagen" in het statusbestand |
| R13 | niet nodig | de basislijn was twee keer gelijk; vijf mutaties gaven vijf keer rood; `main` en de volle controle waren groen |
| R14 | voldaan | `gelezen.txt`, `blijft.txt`, `docs/archief.md`. Eén bestand dat een schermtest in de browser opent, is teruggezet |
| R15 | voldaan | na de volle controle toont `git status` geen bestand van een test (alleen het statusbestand, dat met de hand werd bijgewerkt) |

## De volledige CI-run

https://github.com/IceHedged/boxbuilder/actions/runs/52536622717: groen op elk deel, met de .msi (`bound-msi`).

Bij de eerste poging was één van de vier Windows-delen rood: twee schermtests met 3D (MO5 en DI5) haalden op een trage machine hun tijdgrens van 30 s niet. Dezelfde tests waren groen in de drie eerdere runs en op Linux. Alleen dat deel is opnieuw gedraaid; daarna was het groen. De tests zijn niet veranderd.
