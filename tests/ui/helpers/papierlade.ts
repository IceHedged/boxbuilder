// Plan 0.9.10 (H26.9): de proeflade in het geheugen van de browser: localStorage `bound.papierlade`, in het formaat van
// GeheugenBestanden. Een test kan haar veranderen terwijl de app open is, zoals papierlade.html dat doet.
import { readdirSync, readFileSync } from "node:fs";
import type { Page } from "@playwright/test";

const BRON = "tests/fixtures/papierlade";
export const LADE = "Atelier Zadoks/Papierlade";
const SLEUTEL = "bound.papierlade";

export class Proeflade {
  bestanden = new Map<string, { data: Buffer; t: number }>();
  private klok = 1;
  constructor() {
    for (const p of (readdirSync(BRON, { recursive: true }) as string[]).map((x) => x.replaceAll("\\", "/")).filter((x) => /\.(jpg|js)$/.test(x))) this.zet(`Atelier Zadoks/${p}`, readFileSync(`${BRON}/${p}`));
  }
  zet(pad: string, data: Buffer | string) {
    this.bestanden.set(pad, { data: Buffer.from(data as string), t: this.klok++ });
  }
  tekst(): string {
    return this.bestanden.get(`${LADE}/papierlade.js`)!.data.toString("utf8");
  }
  /** Eén materiaal wijzigen (papierlade.js krijgt een nieuwe datum). */
  wijzig(nummer: string, doe: (m: Record<string, unknown>) => void) {
    const [kop, json] = [this.tekst().split("window.PAPIERLADE = ")[0], JSON.parse(this.tekst().split("window.PAPIERLADE = ")[1]!)];
    doe(json.materialen.find((m: { id: string }) => m.id === nummer));
    this.zet(`${LADE}/papierlade.js`, `${kop}window.PAPIERLADE = ${JSON.stringify(json)}`);
  }
  tegel(nummer: string): Buffer {
    return this.bestanden.get(`${LADE}/tegels/${nummer}.jpg`)!.data;
  }
  json(): string {
    return JSON.stringify({ m: [LADE], b: [...this.bestanden].map(([k, v]) => [k, null, v.data.toString("base64"), v.t]) });
  }
  async bewaar(page: Page) {
    await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [SLEUTEL, this.json()]);
  }
}

export const ladeInBrowser = (page: Page) => page.evaluate((k) => localStorage.getItem(k), SLEUTEL);
