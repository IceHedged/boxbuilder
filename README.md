# Bound

Ontwerp- en bewerkingspakket voor boekbinders (Windows). Bij de start kies je een module: **StabApp Studio** (Japanse steekbinding; in opbouw in versie 0.7, zie [plan 0.7](docs/Bound%20%E2%80%93%20plan%200.7%20StabApp%20Studio%20in%20Bound%20%28audit%20en%20nieuwbouw%29.md)) of **Boxbuilder 3D Suite**.

## Boxbuilder 3D Suite

Kartonnage: ontwerp een **doosje met kraag** en krijg alle karton- en papierdelen, uitslagen, aftekentekeningen en een bouwhandleiding als PDF. In het Nederlands en het Engels.

De regels staan in [docs/](docs/):

- [Bekleedregels kartonnage](docs/Boxbuilder%20%E2%80%93%20bekleedregels%20kartonnage.md) – elke maat en formule (H1 … H10)
- [Techniek, omvang 0.1 en bouwplan](docs/Boxbuilder%20%E2%80%93%20techniek%2C%20omvang%200.1%20en%20bouwplan.md) – wat versie 0.1 kan en hoe het gebouwd is
- [Plan 0.4: bakkentoren, nieuwe templates en deellijn](docs/Boxbuilder%20%E2%80%93%20plan%200.4%20bakkentoren%2C%20nieuwe%20templates%20en%20deellijn.md) – wat versie 0.4 toevoegt (H17–H19)
- [Plan 0.5: handleidingen, penseel, scharnieren en templates](docs/Boxbuilder%20%E2%80%93%20plan%200.5%20handleidingen%2C%20penseel%2C%20scharnieren%20en%20templates.md) – wat versie 0.5 toevoegt (H20–H22)

## Installeren

Download `Boxbuilder_0.5.0_x64_en-US.msi` bij de [release v0.5.0](../../releases) en start het. De app gebruikt WebView2; dat zit al in Windows 10 en 11.

## Gebruik

1. **Bak (binnenmaat):** vul Li, Wi en Hi in. Het 3D-model en de kartondelen volgen direct.
2. **Papier:** geef per papiersoort de vellen die je hebt (of laat leeg: dan noemt de app het kleinste vel per deel). Kies per laag welk papier. De app kiest kruis of band + 2 stroken en meldt "past", "krap" of "past niet" met de reden.
3. **PDF…:** maakt de handleiding: stuklijst, bouwstappen 1–9 en per vel een aftekentekening. De taal volgt de taalkeuze van de app.
4. **Na meten:** kraag en deksel pas snijden na meten op het werkstuk (⟲ meet na). Vul de gemeten maat in bij **Nagemeten** en maak een nieuwe PDF.
5. **Opslaan…** bewaart het ontwerp als `.boxbuilder`-bestand.

## Afwijking gevonden?

Klopt een maat, tekening of stap niet bij het bouwen? Maak een issue met het sjabloon **Afwijking bij het bouwen** en voeg het `.boxbuilder`-bestand en de PDF toe.

## Ontwikkelen

```
npm install
npm test             # Vitest: rekenkern, tekeningen, PDF
npm run test:ui      # Playwright: rooktest van het scherm
npm run check        # svelte-check / TypeScript
npm run tauri dev    # app starten
npm run tauri build  # .msi bouwen
```

Werkafspraken staan in [CLAUDE.md](CLAUDE.md). CI ([build.yml](.github/workflows/build.yml)) draait de tests en bouwt een `.msi`; een tag `v*` maakt een release.

Lettertype in de PDF: DejaVu Sans (vrije licentie, zie `node_modules/dejavu-fonts-ttf/LICENSE`).
