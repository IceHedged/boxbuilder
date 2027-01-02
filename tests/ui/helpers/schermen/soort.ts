// Plan 0.9.8, TT5 en TT6: de lijst van schermen, vensters, dialogen en lege toestanden van heel Bound.
// Eén regel per scherm: hoe je het opent, welke componenten het toont en welke vlakken een vel zijn (IN2).
// Een nieuw scherm hoort in deze lijst: tests/gedeeld/thema-schermen.test.ts wordt rood als een component
// van de UI in geen enkele regel staat.
import type { Page } from "@playwright/test";

export type SchermModule = "start" | "stab" | "boxbuilder" | "kaft";

export interface Scherm {
  /** vaste naam, ook de naam van het referentiebeeld (kleine letters, cijfers en streepjes) */
  id: string;
  module: SchermModule;
  /** wat de gebruiker ziet, in gewone woorden */
  naam: string;
  /** de Svelte-bestanden die dit scherm toont, vanaf src/ (bijv. "boxbuilder/ui/Palet.svelte") */
  componenten: string[];
  /** opent het scherm; de pagina staat al op "/" in de module van `module` */
  open: (page: Page) => Promise<void>;
  /** IN2: selectors van vellen (altijd licht). TT5 slaat ze over; TT6 dekt ze af. */
  vel?: string[];
  /** TT6: selectors van vlakken die in licht mogen veranderen (TH9) of die bewegen; worden afgedekt */
  masker?: string[];
  /** TT6: zoveel beeldpunten mogen in licht verschillen (alleen met een reden in commentaar) */
  speling?: number;
  /** TT6: dit scherm heeft in licht geen vast beeld (bijv. een animatie); geen referentie */
  geenReferentie?: string;
}
