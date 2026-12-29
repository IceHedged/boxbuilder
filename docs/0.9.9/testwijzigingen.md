# Wijzigingen in testbestanden (R7)

Alleen paden: van een import, van een gelezen bestand, of van de map waar een test een beeld schrijft. Geen verwachte waarde is veranderd, tenzij hieronder apart genoemd.

| Commit | Testbestanden | Wijziging |
| --- | --- | --- |
| basis-wissel | `h27-096-rompen`, `h27-096-toren-herstel` | import van `basisWissel` uit `kern/modulair/basis-wissel` |
| zwenkdoos V7 | 18 bestanden met `zwenk` of `0.96` in de naam en twee helpers | imports naar `vormen/zwenk/` |
| zwenkdoos V7 | `h27-096.test.ts` regel 157 | leest de bron van `kern` én van `vormen` (de code is verhuisd) |
| C1 | 31 bestanden in `tests/ui/` | een schermbeeld gaat naar `test-results/docs/…` in plaats van `docs/…` |
| ladetoren vooraf | `h27-096-zwenk-inhoud-2` | `ladeFase` en `onderDek` uit `kern/modulair/romp-plaats` |
| ladetoren V7 | 11 bestanden | imports naar `vormen/ladetoren/` |
| I2 | 22 testbestanden en 1 schermtest | verplaatst naar `tests/vormen/<vorm>/` en `tests/ui/vormen/toren/`; alleen de paden van de imports; de namen in `package.json` |
| toren V7 | 10 bestanden | imports naar `vormen/toren/` |

## De versie (stap J3)

`tests/start/s0-bound.test.ts` legt het versienummer vast. Zes keer `0.9.8` is daar `0.9.9` geworden. Dit is de enige verwachte waarde die is veranderd; J3 vraagt deze versie en de test moet haar volgen. De naam van de test is gelijk gebleven.
