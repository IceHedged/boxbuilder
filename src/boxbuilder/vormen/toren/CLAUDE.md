# De vorm toren

De Bakkentoren (H17) als modulaire doos: twee helften die diagonaal opendraaien, met 2 tot en met 12 bakken boven elkaar. Elke bak is een romp en kan inhoud hebben. In de code heet de basis `toren`.

## Regelboek

Hoofdstuk 27.31, regels TO1 tot en met TO3, met RP1, RP3, RP5 en RP6 voor dozen met meer rompen; de maten in hoofdstuk 17. Zoek de regelnummers van het bestand op in `docs/regels-index.md` en lees alleen dat stuk.

## Bestanden

| Bestand | Inhoud |
| --- | --- |
| `index.ts` | de lichte aansluitingen: rompen, maten van een bak, namen |
| `regels.ts` | wat in een bak mag, de plaats van een bak, het bouwplan, de keuzes |
| `bouwen.ts` | het bouwen van de hele toren |
| `aansluiting.ts` | de aansluitingen op bouwen, gereedschap en invoer |
| `voorbeelden.ts` | de kaart Toren met lade en klep, en twee kale voorbeelden |

Er is geen `paneel.svelte` en geen `handleiding.ts`: de toren deelt het paneel (`ui/Bakkentorenpaneel.svelte`), de maten (`kern/templates/bakkentoren.ts`) en de beelden van de open toren met de oude kaart Bakkentoren. Een wijziging daar raakt dus ook die kaart.

Het contract staat in `kern/contract/vorm.ts`.

## Controle

```bash
npm run controle -- toren
```
