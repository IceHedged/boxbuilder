// Lettertypen voor PDF-tests, van schijf (B9: Libron uit src/gedeeld/lettertype, met DejaVu Sans als reserve voor pijlen en dergelijke).
import { readFileSync } from "node:fs";
import type { Letters } from "../../src/gedeeld/pdf/letters";

const letter = (naam: string) => readFileSync(new URL(`../../src/gedeeld/lettertype/${naam}`, import.meta.url)).toString("base64");

export const testLetters = async (): Promise<Letters> => ({
  regulier: letter("Libron-Regular.ttf"),
  vet: letter("Libron-Bold.ttf"),
  reserveRegulier: letter("DejaVuSans.ttf"),
  reserveVet: letter("DejaVuSans-Bold.ttf"),
  cursief: letter("Libron-Italic.ttf"),
  vetCursief: letter("Libron-BoldItalic.ttf"),
});
