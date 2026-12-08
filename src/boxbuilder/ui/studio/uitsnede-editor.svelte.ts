// Bouwplan 0.8.7, MU35, MU36: welke inzet de uitsnede-editor bewerkt (de knop "Uitsnedes bewerken" in Eigenschappen
// opent hem; de Studio toont het venster). null = dicht.
export const uitsnedeEditor = $state<{ pad: string | null }>({ pad: null });
