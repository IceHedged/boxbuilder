# Archief: wat uit docs/ is weggehaald

Onderhoud 0.9.9, stap B3. Deze bestanden las geen test, geen script en geen bron; het bewijs is `docs/0.9.9/gelezen.txt` en `docs/0.9.9/blijft.txt`.
**Alles is terug te vinden bij de tag `v0.9.8`**, bijvoorbeeld met `git show v0.9.8:docs/0.9.7/…` of op https://github.com/IceHedged/boxbuilder/tree/v0.9.8/docs.

Vóór: 11990 bestanden, 2321 MB. Na: 820 bestanden, 34 MB. Weg: 11170 bestanden, 2287 MB.

| Map | Weg | MB weg | Gebleven | MB gebleven |
| --- | --- | --- | --- | --- |
| `docs/ (losse bestanden)` | 2 | 0.4 | 43 | 2.1 |
| `docs/0.1.1` | 5 | 0.5 | 0 | 0.0 |
| `docs/0.2` | 4 | 0.2 | 0 | 0.0 |
| `docs/0.3` | 3 | 0.3 | 0 | 0.0 |
| `docs/0.4` | 3 | 0.3 | 0 | 0.0 |
| `docs/0.5` | 293 | 18.2 | 0 | 0.0 |
| `docs/0.6` | 341 | 25.5 | 1 | 0.0 |
| `docs/0.6.1` | 540 | 42.1 | 1 | 0.0 |
| `docs/0.7.3` | 1 | 0.1 | 0 | 0.0 |
| `docs/0.8` | 825 | 83.2 | 24 | 8.5 |
| `docs/0.8.2` | 1 | 0.2 | 0 | 0.0 |
| `docs/0.8.5` | 456 | 51.6 | 1 | 0.0 |
| `docs/0.8.6` | 965 | 124.0 | 9 | 0.1 |
| `docs/0.8.7` | 2184 | 480.0 | 15 | 0.8 |
| `docs/0.8.8` | 2145 | 508.8 | 36 | 1.5 |
| `docs/0.9.0` | 363 | 157.9 | 49 | 3.7 |
| `docs/0.9.1` | 45 | 5.3 | 2 | 0.0 |
| `docs/0.9.2` | 362 | 162.4 | 7 | 0.1 |
| `docs/0.9.3` | 234 | 92.6 | 6 | 0.1 |
| `docs/0.9.4` | 235 | 80.4 | 17 | 1.1 |
| `docs/0.9.5` | 325 | 112.2 | 15 | 0.8 |
| `docs/0.9.6` | 669 | 150.9 | 24 | 1.2 |
| `docs/0.9.7` | 1122 | 184.5 | 59 | 4.1 |
| `docs/referentie` | 1 | 0.1 | 0 | 0.0 |
| `docs/ui-mockup` | 4 | 0.1 | 1 | 0.0 |
| `docs/ui-mockup-boxbuilder` | 37 | 5.3 | 1 | 0.0 |
| `docs/ui-mockup-modulair` | 5 | 0.2 | 2 | 0.0 |

## Branches die weg kunnen (niet verwijderd)

Elke branch zit helemaal in `main` (`git merge-base --is-ancestor`). De cloudsessie mocht geen branch verwijderen; zij staan er dus nog. Weghalen kan op https://github.com/IceHedged/boxbuilder/branches. Daarna terughalen kan met `git push origin <commit>:refs/heads/<naam>`.

| Branch | Commit |
| --- | --- |
| `0.7.2-studio` | `2aea5f1bda2a24c01de4dff59481ebdf431393c7` |
| `0.7.2-wikkel` | `a91255878c6bd169ca140ed693e18345b5b015c6` |
| `0.7.3-binnenkant` | `60c561e831f51a3856dc24b0d800d2499b3a3666` |
| `0.8.4-ci-marge` | `865a147a6c485fa017082703d7c891fc5443b3ac` |
| `0.8.4-ui-boxbuilder` | `0febb60380e365a8cceda14e055baa10a7a54199` |
| `0.8.5-ci-mu11` | `ec9fb4352ce2bd501a6f72d50e7a8573cf2b4ef0` |
| `0.8.5-modulair` | `a0c20e8fd5ff39f85b59ecb45975be0ea0c1e299` |
| `0.8.6-modulair` | `b5f56f64829001e6622e99d22da76633c882bb54` |
| `0.8.7-inzet` | `050901a62a6e6a9173c9cbd3222337c192c85ba4` |
| `0.8.8-herstel` | `3da7446aadbbf0b3707abff7bc3ece5841222f04` |
| `0.9.0-beeldtaal` | `65f7af1067deb019f491db4e49f00ce54c361db1` |
| `0.9.2-materiaal` | `f943779f81c4ce40bfaa0af8ee45d96c77f27af6` |
| `0.9.3-dek-deur-wand` | `a87908f00d97b50edb05b8226005b08825abbf3b` |
| `0.9.4-vrije-vorm` | `493d0e01c002279d4c4d4f601079e1a62558c6fa` |
| `0.9.5-lades` | `a623e06a8031bdff04b2d406980174ccebe56297` |
| `0.9.6-vormen` | `855c7ff9cd137699dbe2e0756e156247b1ec8c53` |
| `0.9.7-omzetten` | `fdd470f8be4fe28df3d961161c3f05c6777b6a28` |
| `0.9.8-visueel` | `3849293b0be2edd737ad8b5bf11eb9fca99379b8` |
| `claude/funny-curie-vkanns` | `6b19f0033ccbcc854435a6333036a314be609b9b` |
| `claude/relaxed-pascal-1cmeex` | `da736d2a921984797c0ca25a2836ff636f75e9ce` |
| `claude/stoic-franklin-dhdwiy` | `1e5a060dcb89b3ec42a717a3cb28ecac0c51c105` |
| `claude/upbeat-keller-qqiita` | `b06eb613f99ab6ca86753509cef1a082271e50f6` |
| `hotfix-0.9.1-svg` | `fb135f19417098c970d676559032c387af774cc3` |
| `plan-0.8.2` | `8cc888218f79f006e1ad64a942e02a1dcc44c2e6` |
| `plan-0.8.7` | `811b2a08ba3af813f1b0552421e532fa504244fa` |
| `plan-0.8.8` | `8ff24fe860e131ee7564eb4ee94ae2241ef014fd` |

Blijven in elk geval staan: `claude/gracious-archimedes-954ywn`, `plan-0.9` en `plan-0.9.7` (eigen commits), en `claude/gifted-davinci-ahermm` (de werkbranch van deze cloudsessie; hij zit wel in `main`).
