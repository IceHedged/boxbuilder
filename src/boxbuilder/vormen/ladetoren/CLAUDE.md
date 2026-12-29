# De vorm ladetoren

Een vast middendeel (een bak op zijn kant, open naar voren) met twee rompen met lades. De rompen scharnieren als deuren aan de voorranden van het middendeel. In de code heet de basis `ladetoren`.

## Regelboek

Hoofdstuk 27.31, regels LO1 tot en met LO3, met RP1, RP3, RP5 en RP6 voor dozen met meer rompen; het papier in 27.29 (LK1). Zoek de regelnummers van het bestand op in `docs/regels-index.md` en lees alleen dat stuk.

## Bestanden

| Bestand | Inhoud |
| --- | --- |
| `index.ts` | de lichte aansluitingen: rompen, namen, schuiven, eigenschappen van de handleiding |
| `regels.ts` | de maten, de regels, het bouwen en het bouwplan |
| `aansluiting.ts` | de aansluitingen op bouwen, gereedschap en invoer |
| `handleiding.ts`, `rompen-dicht.ts` | de rompen dicht tijdens het bekleden van het middendeel |
| `voorbeelden.ts` | de kaart Ladetoren en het kale voorbeeld |
| `paneel.svelte` | de velden in Eigenschappen › Basisdoos |

Het contract staat in `kern/contract/vorm.ts`. Buiten deze map staat de naam van de vorm niet in de code (ST3).

## Controle

```bash
npm run controle -- ladetoren
```
