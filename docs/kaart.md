# De kaart van Boxbuilder

Gemaakt door `node scripts/kaart.ts`. Niet met de hand wijzigen. De regelnummers wijzen naar `docs/Boxbuilder – bekleedregels kartonnage.md`.

## Vormen

### ladetoren

- Bron: `src/boxbuilder/vormen/ladetoren/aansluiting.ts`, `src/boxbuilder/vormen/ladetoren/handleiding.ts`, `src/boxbuilder/vormen/ladetoren/index.ts`, `src/boxbuilder/vormen/ladetoren/paneel.svelte`, `src/boxbuilder/vormen/ladetoren/regels.ts`, `src/boxbuilder/vormen/ladetoren/rompen-dicht.ts`, `src/boxbuilder/vormen/ladetoren/voorbeelden.ts`
- Tests: `tests/vormen/ladetoren/h27-096-handleiding-ladetoren.test.ts`, `tests/vormen/ladetoren/h27-096-handleiding-ladetoren.zwaar.test.ts`, `tests/vormen/ladetoren/h27-096-herstel-ef.zwaar.test.ts`, `tests/vormen/ladetoren/h27-096-ladetoren-herstel.test.ts`, `tests/vormen/ladetoren/h27-096-ladetoren-naad.zwaar.test.ts`, `tests/vormen/ladetoren/h27-096-ladetoren.test.ts`, `tests/vormen/ladetoren/h27-096-scharnier-dekking.test.ts`, `tests/vormen/ladetoren/h27-096-vooraf-w1.zwaar.test.ts`, `tests/h27-096-ladetoren-naad.test.ts`, `tests/h27-096-ladetoren-stop2.test.ts`
- Regelboek: 27.31 (regel 3890–3970)
- Kaart in het hoofdmenu: Ladetoren (`ladetoren`)
- Uitleg: `src/boxbuilder/vormen/ladetoren/CLAUDE.md`

### toren

- Bron: `src/boxbuilder/vormen/toren/aansluiting.ts`, `src/boxbuilder/vormen/toren/bouwen.ts`, `src/boxbuilder/vormen/toren/index.ts`, `src/boxbuilder/vormen/toren/regels.ts`, `src/boxbuilder/vormen/toren/voorbeelden.ts`
- Tests: `tests/ui/vormen/toren/deellijn-toren-097.spec.ts`, `tests/vormen/toren/h27-096-toren-herstel.test.ts`, `tests/vormen/toren/h27-096-toren-inhoud.test.ts`, `tests/vormen/toren/h27-096-toren.test.ts`, `tests/vormen/toren/h27-097-deellijn-toren.test.ts`, `tests/h27-097-herzien-toren.test.ts`, `tests/h27-097-herzien-toren.zwaar.test.ts`
- Regelboek: 27.31 (regel 3890–3970)
- Kaart in het hoofdmenu: Toren met lade en klep (`toren`)
- Uitleg: `src/boxbuilder/vormen/toren/CLAUDE.md`

### zwenk

- Bron: `src/boxbuilder/vormen/zwenk/KantelBediening.svelte`, `src/boxbuilder/vormen/zwenk/KapBediening.svelte`, `src/boxbuilder/vormen/zwenk/OpbouwBediening.svelte`, `src/boxbuilder/vormen/zwenk/RompBediening.svelte`, `src/boxbuilder/vormen/zwenk/RompModule.svelte`, `src/boxbuilder/vormen/zwenk/SjablonenScherm.svelte`, `src/boxbuilder/vormen/zwenk/aansluiting.ts`, `src/boxbuilder/vormen/zwenk/afleiding.ts`, `src/boxbuilder/vormen/zwenk/armstel.ts`, `src/boxbuilder/vormen/zwenk/beeld.ts`, `src/boxbuilder/vormen/zwenk/boorgaten.ts`, `src/boxbuilder/vormen/zwenk/boorstap.ts`, `src/boxbuilder/vormen/zwenk/bouwhulp.ts`, `src/boxbuilder/vormen/zwenk/bouwplan.ts`, `src/boxbuilder/vormen/zwenk/controles.ts`, `src/boxbuilder/vormen/zwenk/eronder.ts`, `src/boxbuilder/vormen/zwenk/fouten.ts`, `src/boxbuilder/vormen/zwenk/handleiding-beweging.ts`, `src/boxbuilder/vormen/zwenk/handleiding-bij.ts`, `src/boxbuilder/vormen/zwenk/handleiding-boren.ts`, `src/boxbuilder/vormen/zwenk/handleiding-gaten.ts`, `src/boxbuilder/vormen/zwenk/handleiding-gereedschap.ts`, `src/boxbuilder/vormen/zwenk/handleiding-hoek.ts`, `src/boxbuilder/vormen/zwenk/handleiding-kap.ts`, `src/boxbuilder/vormen/zwenk/handleiding-pennen.ts`, `src/boxbuilder/vormen/zwenk/handleiding-rand.ts`, `src/boxbuilder/vormen/zwenk/handleiding-trap-binnen.ts`, `src/boxbuilder/vormen/zwenk/handleiding-trap.ts`, `src/boxbuilder/vormen/zwenk/handleiding.ts`, `src/boxbuilder/vormen/zwenk/handvat-vraag.ts`, `src/boxbuilder/vormen/zwenk/handvatnotities.ts`, `src/boxbuilder/vormen/zwenk/hoeklinnen.ts`, `src/boxbuilder/vormen/zwenk/hoekstap.ts`, `src/boxbuilder/vormen/zwenk/index.ts`, `src/boxbuilder/vormen/zwenk/kantel-remedie.ts`, `src/boxbuilder/vormen/zwenk/kapstappen.ts`, `src/boxbuilder/vormen/zwenk/koppeling/armplaats.ts`, `src/boxbuilder/vormen/zwenk/koppeling/ketting.ts`, `src/boxbuilder/vormen/zwenk/koppeling/onder.ts`, `src/boxbuilder/vormen/zwenk/koppeling/scharnier.ts`, `src/boxbuilder/vormen/zwenk/koppeling/trap.ts`, `src/boxbuilder/vormen/zwenk/modules.ts`, `src/boxbuilder/vormen/zwenk/namen.ts`, `src/boxbuilder/vormen/zwenk/onder-kap.ts`, `src/boxbuilder/vormen/zwenk/opbouw-bediening.ts`, `src/boxbuilder/vormen/zwenk/opbouw-handvat.ts`, `src/boxbuilder/vormen/zwenk/opbouw-kap.ts`, `src/boxbuilder/vormen/zwenk/opbouw-lagen.ts`, `src/boxbuilder/vormen/zwenk/opbouw-romp.ts`, `src/boxbuilder/vormen/zwenk/opbouw.ts`, `src/boxbuilder/vormen/zwenk/paneel.svelte`, `src/boxbuilder/vormen/zwenk/regels.ts`, `src/boxbuilder/vormen/zwenk/romp-module.ts`, `src/boxbuilder/vormen/zwenk/rompnotities.ts`, `src/boxbuilder/vormen/zwenk/schaal.ts`, `src/boxbuilder/vormen/zwenk/sjabloonmodel.ts`, `src/boxbuilder/vormen/zwenk/splitpennen.ts`, `src/boxbuilder/vormen/zwenk/stapnotities.ts`, `src/boxbuilder/vormen/zwenk/trap-bouw.ts`, `src/boxbuilder/vormen/zwenk/trap-regels.ts`, `src/boxbuilder/vormen/zwenk/vakregels.ts`, `src/boxbuilder/vormen/zwenk/voorbeeld-opbouw.ts`, `src/boxbuilder/vormen/zwenk/voorbeelden.ts`, `src/boxbuilder/vormen/zwenk/zones.ts`
- Tests: `tests/ui/vormen/zwenk/opbouw-handvat.spec.ts`, `tests/ui/vormen/zwenk/opbouw-kap.spec.ts`, `tests/ui/vormen/zwenk/opbouw-lagen.spec.ts`, `tests/ui/vormen/zwenk/opbouw-module.spec.ts`, `tests/ui/vormen/zwenk/opbouw-nieuw.spec.ts`, `tests/ui/vormen/zwenk/opbouw-nok.spec.ts`, `tests/ui/vormen/zwenk/opbouw-sjablonen.spec.ts`, `tests/ui/vormen/zwenk/opbouw-stop3.spec.ts`, `tests/ui/vormen/zwenk/opbouw-venster.spec.ts`, `tests/ui/vormen/zwenk/opbouw.spec.ts`, `tests/vormen/zwenk/afleiding.test.ts`, `tests/vormen/zwenk/boor-cricut.test.ts`, `tests/vormen/zwenk/boor-handleiding.test.ts`, `tests/vormen/zwenk/boor-nieuw.test.ts`, `tests/vormen/zwenk/boor-tekening.test.ts`, `tests/vormen/zwenk/boorgaten.test.ts`, `tests/vormen/zwenk/h27-096-handleiding-zwenk-2.test.ts`, `tests/vormen/zwenk/h27-096-handleiding-zwenk-w1.zwaar.test.ts`, `tests/vormen/zwenk/h27-096-handleiding-zwenk.test.ts`, `tests/vormen/zwenk/h27-096-handleiding-zwenk.zwaar.test.ts`, `tests/vormen/zwenk/h27-096-zwenk-herstel.test.ts`, `tests/vormen/zwenk/h27-096-zwenk-inhoud.test.ts`, `tests/vormen/zwenk/h27-096-zwenk-inhoud.zwaar.test.ts`, `tests/vormen/zwenk/h27-096-zwenk-meldingen.zwaar.test.ts`, `tests/vormen/zwenk/h27-096-zwenk-tekens.test.ts`, `tests/vormen/zwenk/h27-096-zwenk.test.ts`, `tests/vormen/zwenk/opbouw-bediening-kap.test.ts`, `tests/vormen/zwenk/opbouw-bediening-lagen.test.ts`, `tests/vormen/zwenk/opbouw-bediening-nakijk.test.ts`, `tests/vormen/zwenk/opbouw-bediening.test.ts`, `tests/vormen/zwenk/opbouw-beeld.test.ts`, `tests/vormen/zwenk/opbouw-bouwer.test.ts`, `tests/vormen/zwenk/opbouw-combinaties-stappen.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-combinaties.test.ts`, `tests/vormen/zwenk/opbouw-combinaties.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-controles.test.ts`, `tests/vormen/zwenk/opbouw-eronder.test.ts`, `tests/vormen/zwenk/opbouw-eronder.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-grens.test.ts`, `tests/vormen/zwenk/opbouw-handleiding.test.ts`, `tests/vormen/zwenk/opbouw-handleiding.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-handvat-dikte.test.ts`, `tests/vormen/zwenk/opbouw-handvat-kant.test.ts`, `tests/vormen/zwenk/opbouw-handvat-kant.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-handvat-vel.test.ts`, `tests/vormen/zwenk/opbouw-hoeklinnen.test.ts`, `tests/vormen/zwenk/opbouw-hoeklinnen.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-kantel-remedie.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-kap-beelden.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-kap-binnen.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-kap.test.ts`, `tests/vormen/zwenk/opbouw-kap.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-lagen.test.ts`, `tests/vormen/zwenk/opbouw-lagen.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-modules-lagen.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-modules-voorbeelden.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-modules.test.ts`, `tests/vormen/zwenk/opbouw-modules.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-nakijk-kern.test.ts`, `tests/vormen/zwenk/opbouw-namen.test.ts`, `tests/vormen/zwenk/opbouw-nok.test.ts`, `tests/vormen/zwenk/opbouw-nok.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-onthouden.test.ts`, `tests/vormen/zwenk/opbouw-pas.test.ts`, `tests/vormen/zwenk/opbouw-romp-module.test.ts`, `tests/vormen/zwenk/opbouw-romp-module.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-scharnierstap.test.ts`, `tests/vormen/zwenk/opbouw-sjablonen.test.ts`, `tests/vormen/zwenk/opbouw-snelheid.test.ts`, `tests/vormen/zwenk/opbouw-stappen-kap.test.ts`, `tests/vormen/zwenk/opbouw-stappen-lagen.test.ts`, `tests/vormen/zwenk/opbouw-stappen-trap.test.ts`, `tests/vormen/zwenk/opbouw-stappen.test.ts`, `tests/vormen/zwenk/opbouw-stop3.test.ts`, `tests/vormen/zwenk/opbouw-trap.test.ts`, `tests/vormen/zwenk/opbouw-trap.zwaar.test.ts`, `tests/vormen/zwenk/opbouw-volgorde.test.ts`, `tests/vormen/zwenk/opbouw-voorbeelden.zwaar.test.ts`, `tests/vormen/zwenk/opbouw.test.ts`, `tests/vormen/zwenk/rompletters.test.ts`, `tests/h27-096-volledig-zwenk.test.ts`, `tests/h27-096-zwenk-inhoud-2.test.ts`, `tests/h27-096-zwenk-meldingen.test.ts`
- Regelboek: 27.31 (regel 3890–3970), 27.35 (regel 4532–4837)
- Kaart in het hoofdmenu: Zwenkdoos (`zwenkdoos`)
- Uitleg: `src/boxbuilder/vormen/zwenk/CLAUDE.md`

## Modules

Het contract van elke module (teksten, meldingen, tests) staat in `src/boxbuilder/kern/modulair/soorten.ts`.

### steun

- Bron: `src/boxbuilder/kern/modulair/steun.ts`, `src/boxbuilder/kern/modulair/steunflap.ts`, `src/boxbuilder/kern/modulair/module/drager.ts`
- Tests van het contract: `tests/h27-modulair.test.ts`, `tests/h27-modules.test.ts`
- Andere tests met deze naam: `tests/h27-097-steunflap.test.ts`
- Regelboek: 27.3 (regel 2888–2915), 27.23 (regel 3378–3441)
- Voorbeelden: `naaidoos`, `schrijfdoos`

### losseBak

- Bron: `src/boxbuilder/kern/modulair/losse-bak.ts`, `src/boxbuilder/kern/modulair/module/bak.ts`
- Tests van het contract: `tests/h27-modulair.test.ts`, `tests/h27-modules.test.ts`, `tests/h27-095-bak.test.ts`
- Andere tests met deze naam: `tests/h17-bakkentoren.test.ts`
- Regelboek: 27.29 (regel 3760–3811)
- Voorbeelden: `naaidoos`, `schrijfdoos`, `bakInBak`

### dek

- Bron: `src/boxbuilder/kern/modulair/module/dek.ts`, `src/boxbuilder/kern/modulair/module/ladeplank.ts`, `src/boxbuilder/kern/modulair/dek-onder-dek.ts`
- Tests van het contract: `tests/h27-dek.test.ts`, `tests/h27-bediening-g.test.ts`
- Andere tests met deze naam: `tests/h11-h17-deksels.test.ts`, `tests/h11-o4-l-deksel.test.ts`, `tests/h4-kraag-deksel.test.ts`, `tests/ui/dek-deur-wand-093.spec.ts`, `tests/ui/deksels.spec.ts`
- Regelboek: 27.14 (regel 3096–3112), 27.23 (regel 3378–3441), 27.25 (regel 3468–3549)
- Voorbeelden: `sieradendoos`, `naaidoos`

### lade

- Bron: `src/boxbuilder/kern/modulair/module/lade.ts`, `src/boxbuilder/kern/modulair/module/vanger.ts`
- Tests van het contract: `tests/h27-lade.test.ts`, `tests/h27-bediening-g.test.ts`, `tests/h27-095-ruimte.test.ts`, `tests/h27-095-frontplaat.test.ts`, `tests/h27-095-bak.test.ts`, `tests/h27-095-boven.test.ts`
- Andere tests met deze naam: `tests/h11-frontplaat.test.ts`, `tests/h12-lades-bewerken.test.ts`, `tests/h27-096-lades.test.ts`, `tests/h27-096-lades.zwaar.test.ts`, `tests/h27-096-ladetoren-naad.test.ts`, `tests/h27-096-ladetoren-stop2.test.ts`, `tests/h27-097-lades.test.ts`, `tests/h27-097-lades.zwaar.test.ts`, `tests/h27-lade-i.test.ts`, `tests/h27-ladedoos.test.ts`, `tests/h28-ladevanger.test.ts`, `tests/h28-ladevanger.zwaar.test.ts`, `tests/ui/lades-095.spec.ts`, `tests/ui/lades-kaart-095.spec.ts`, `tests/ui/lades.spec.ts`, `tests/ui/vanger-087.spec.ts`
- Regelboek: 12.8 (regel 1295–1304), 27.29 (regel 3760–3811)
- Voorbeelden: `sieradendoos`

### klep

- Bron: `src/boxbuilder/kern/modulair/module/klep.ts`, `src/boxbuilder/kern/modulair/module/venster.ts`, `src/boxbuilder/kern/modulair/module/acrylspiegel.ts`, `src/boxbuilder/kern/modulair/klep-wand.ts`
- Tests van het contract: `tests/h27-klep.test.ts`, `tests/h27-greep-f.test.ts`, `tests/h27-beeld-f.test.ts`, `tests/h27-bediening-g.test.ts`
- Andere tests met deze naam: `tests/h27-097-kubusklep.test.ts`, `tests/h30-venster.test.ts`, `tests/h30-venster.zwaar.test.ts`, `tests/ui-boxbuilder/systeemvensters.test.ts`, `tests/ui/venster-087.spec.ts`
- Regelboek: 27.16 (regel 3129–3144), 27.23 (regel 3378–3441), 27.25 (regel 3468–3549), 27.27 (regel 3604–3672), 30.3 (regel 5162–5174)
- Voorbeelden: `theedoos`, `luikjes`, `leeg`

### deurtje

- Bron: `src/boxbuilder/kern/modulair/module/deurtje.ts`
- Tests van het contract: `tests/h27-deurtje.test.ts`, `tests/h27-bediening-g.test.ts`
- Andere tests met deze naam: –
- Regelboek: 27.25 (regel 3468–3549)
- Voorbeelden: `luikjes`

### losseWand

- Bron: `src/boxbuilder/kern/modulair/module/wand.ts`
- Tests van het contract: `tests/h27-093-kern.test.ts`
- Andere tests met deze naam: `tests/h27-097-wandnamen.test.ts`, `tests/ui/dek-deur-wand-093.spec.ts`
- Regelboek: 27.25 (regel 3468–3549)
- Voorbeelden: –

### inzet

- Bron: `src/boxbuilder/kern/modulair/module/inzet.ts`, `src/boxbuilder/kern/modulair/uitsnede-bewerking.ts`
- Tests van het contract: `tests/h29-inzet.test.ts`, `tests/h29-inzet-module.test.ts`
- Andere tests met deze naam: `tests/h29-091.test.ts`, `tests/h29-bediening.test.ts`, `tests/h29-regeldocument.test.ts`, `tests/h29-svgpad-uitvoer.test.ts`, `tests/h29-svgpad-uitvoer.zwaar.test.ts`, `tests/h29-svgpad.test.ts`, `tests/h29-uitsnede.test.ts`, `tests/ui/inzet-087.spec.ts`
- Regelboek: 29.2 (regel 5019–5028), 29.3 (regel 5029–5037), 29.4 (regel 5038–5047), 29.5 (regel 5048–5054), 29.9 (regel 5088–5118)
- Voorbeelden: –

### plateau

- Bron: `src/boxbuilder/kern/modulair/module/plateau.ts`
- Tests van het contract: `tests/h27-094-plateau.test.ts`
- Andere tests met deze naam: –
- Regelboek: 27.27 (regel 3604–3672)
- Voorbeelden: –
