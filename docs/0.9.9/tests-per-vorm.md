# De tests per vorm (stap I1)

Een bestand hoort bij een vorm als zijn naam de vorm noemt, of als het alleen voorbeelden van die vorm gebruikt. Een bestand dat twee vormen of ook andere kaarten toetst, blijft in `tests/`. Eén losse vergelijking met een andere kaart ("dit verandert niet") telt niet als toetsen.

| Vorm | Bestand in `tests/vormen/<vorm>/` |
| --- | --- |
| zwenk | `h27-096-handleiding-zwenk.test.ts` |
| zwenk | `h27-096-handleiding-zwenk-2.test.ts` |
| zwenk | `h27-096-handleiding-zwenk-w1.zwaar.test.ts` |
| zwenk | `h27-096-handleiding-zwenk.zwaar.test.ts` |
| zwenk | `h27-096-zwenk-herstel.test.ts` |
| zwenk | `h27-096-zwenk-inhoud.test.ts` |
| zwenk | `h27-096-zwenk-inhoud.zwaar.test.ts` |
| zwenk | `h27-096-zwenk-meldingen.zwaar.test.ts` |
| zwenk | `h27-096-zwenk-tekens.test.ts` |
| zwenk | `h27-096-zwenk.test.ts` |
| ladetoren | `h27-096-handleiding-ladetoren.test.ts` |
| ladetoren | `h27-096-handleiding-ladetoren.zwaar.test.ts` |
| ladetoren | `h27-096-ladetoren-herstel.test.ts` |
| ladetoren | `h27-096-ladetoren-naad.zwaar.test.ts` |
| ladetoren | `h27-096-ladetoren.test.ts` |
| ladetoren | `h27-096-scharnier-dekking.test.ts` |
| ladetoren | `h27-096-vooraf-w1.zwaar.test.ts` |
| ladetoren | `h27-096-herstel-ef.zwaar.test.ts` |
| toren | `h27-096-toren-herstel.test.ts` |
| toren | `h27-096-toren-inhoud.test.ts` |
| toren | `h27-096-toren.test.ts` |
| toren | `h27-097-deellijn-toren.test.ts` |
| toren | `ui/vormen/toren/deellijn-toren-097.spec.ts` |

## Gebleven, met de reden

| Bestand | Reden |
| --- | --- |
| `h27-096-volledig-zwenk`, `h27-096-handleiding.zwaar` | het regelboek noemt hun pad (V571, V587) en het regelboek verandert niet (R4) |
| `h27-096-ladetoren-naad`, `h27-096-ladetoren-stop2` | toetsen ook de toren en de zwenkdoos |
| `h27-096-zwenk-inhoud-2`, `h27-096-zwenk-meldingen` | toetsen ook de ladetoren en de toren |
| `h17-bakkentoren`, `h27-097-herzien-toren` (twee) | toetsen de oude kaart Bakkentoren |
| `h27-096-blind…`, `-eindmeting`, `-herstel-ef`, `-kaarten`, `-stap-g-nakijken`, `-tekens-herstel`, `-vooraf`, `-handleiding-sier` en de bestanden van 0.9.7 | toetsen meer vormen of andere kaarten |
| de schermtests `vormen-096-…` | elk bestand toetst meer vormen |
