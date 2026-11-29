// Plan 0.7.2, deel G (FW8): het resultaat van Formaat wijzigen in de Bibliotheek bewaren (zonder scherm).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Bibliotheek, GeheugenBestanden } from "../../src/stab/bibliotheek/bibliotheek";
import { bewaarFormaat } from "../../src/stab/bibliotheek/formaat";
import { Versies } from "../../src/stab/bibliotheek/versies";
import { wijzigFormaat } from "../../src/stab/kern/formaat";
import { leesJson } from "../../src/stab/kern/json";
import type { Patroon } from "../../src/stab/kern/patroon";

const ROOT = "D/Bound/Steekbinding/Patronen";
const tortoise = () => leesJson(readFileSync("tests/stab/referentie/patronen/tortoise-99.json", "utf8")) as Patroon;

describe("FW8: kopie of dit patroon", () => {
  it("Als kopie: een nieuw patroon '<titel> <maat>'; het eerste patroon blijft zoals het was", async () => {
    const bib = new Bibliotheek(new GeheugenBestanden(), ROOT);
    const it0 = await bib.importeer(JSON.stringify(tortoise()));
    const voor = await bib.fs.lees(it0.path);
    const r = wijzigFormaat(tortoise(), { rug: 210, diepte: 10, langsRug: "midden", inDiepte: "vast" });
    const kopie = await bewaarFormaat(bib, it0, tortoise(), r, true);
    expect(kopie.title).toBe("Thirds - tortoise shell 210");
    expect(kopie.spine).toBe(210);
    expect(kopie.name).not.toBe(it0.name);
    expect(await bib.fs.lees(it0.path)).toBe(voor);
  });
  it("Niet als kopie: eerst een versie van de oude stand (N8), daarna verandert het patroon zelf", async () => {
    const bib = new Bibliotheek(new GeheugenBestanden(), ROOT);
    const it0 = await bib.importeer(JSON.stringify(tortoise()));
    const r = wijzigFormaat(tortoise(), { rug: 210, diepte: 10, langsRug: "midden", inDiepte: "vast" });
    const nu = await bewaarFormaat(bib, it0, tortoise(), r, false);
    expect(nu.name).toBe(it0.name);
    expect(nu.spine).toBe(210);
    expect((await new Versies(bib).lijst(it0.name)).length).toBe(1);
    expect((await bib.items()).length).toBe(1);
  });
});
