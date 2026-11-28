// Plan 0.7: hulp voor de UI-tests van StabApp Studio.
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

/** Lotus importeren in de Bibliotheek en naar Export (stab.spec.ts en stab-snelheid.spec.ts). */
export async function importeerLotus(page: Page) {
  await importeer(page, "lotus");
}

/** Een referentiepatroon importeren in de Bibliotheek en naar Export. */
export async function importeer(page: Page, naam: string) {
  await page.goto("/");
  const kiezer = page.waitForEvent("filechooser");
  await page.getByRole("button", { name: "Importeren .json" }).click();
  const tekst = readFileSync(`tests/stab/referentie/patronen/${naam}.json`, "utf8");
  await (await kiezer).setFiles({ name: `${naam}.json`, mimeType: "application/json", buffer: Buffer.from(tekst) });
  await page.locator("[data-ontwerp]").first().click();
  await page.getByRole("button", { name: "Naar Export" }).click();
}

/** Een echte PNG (effen kleur) van b × h pixels, voor de foto als onderlaag (N5). */
export function maakPng(b: number, h: number): Buffer {
  const crcTabel = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf: Buffer) => {
    let c = 0xffffffff;
    for (const x of buf) c = crcTabel[(c ^ x) & 0xff]! ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const stuk = (soort: string, data: Buffer) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(soort, "ascii"), data]);
    const c = Buffer.alloc(4);
    c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(b, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  const rij = Buffer.concat([Buffer.from([0]), Buffer.alloc(b * 3, 0x9a)]);
  const ruw = Buffer.concat(Array.from({ length: h }, () => rij));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), stuk("IHDR", ihdr), stuk("IDAT", deflateSync(ruw)), stuk("IEND", Buffer.alloc(0))]);
}
