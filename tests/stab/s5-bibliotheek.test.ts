// Plan 0.7, S5 (lijst J1, J2, K9): de Bibliotheek zonder scherm, in een bestandssysteem in het geheugen.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { Bibliotheek, GeheugenBestanden, Motieven, neemOver } from "../../src/stab/bibliotheek/bibliotheek";
import { Ontwerp } from "../../src/stab/kern/ontwerp";

const ROOT = "D/Bound/Steekbinding/Patronen";
const MOT = "D/Bound/Steekbinding/Motieven";
const nieuw = () => new Bibliotheek(new GeheugenBestanden(), ROOT);

describe("J1: patronen", () => {
  it("nieuw, lijst, dupliceren, hernoemen, verwijderen; de lijst ververst (H2)", async () => {
    const b = nieuw();
    const a = await b.nieuw(Ontwerp.nieuw("Test figure"));
    expect(a.name).toBe("test-figure");
    expect(a.path).toBe(`${ROOT}/test-figure/test-figure_pattern.json`);
    expect(await b.fs.bestaat(`${ROOT}/test-figure/exports`)).toBe(true);
    const c = await b.dupliceer(a);
    expect(c.title).toBe("Test figure copy");
    expect(c.name).toBe("test-figure-copy");
    expect((await b.items()).map((i) => i.name)).toEqual(["test-figure-copy", "test-figure"]); // laatst gewijzigd eerst
    expect((await b.items("", "title")).map((i) => i.title)).toEqual(["Test figure", "Test figure copy"]);
    expect((await b.items("copy")).length).toBe(1);
    const r = await b.hernoem(c, "Funnel band");
    expect(r.name).toBe("funnel-band");
    expect(await b.fs.bestaat(`${ROOT}/test-figure-copy`)).toBe(false);
    expect(await b.fs.bestaat(`${ROOT}/funnel-band/test-figure-copy_pattern.json`)).toBe(false);
    await b.verwijder(r);
    expect((await b.items()).map((i) => i.name)).toEqual(["test-figure"]);
  });
  it("unieke namen en het pad van de reservekopie", async () => {
    const b = nieuw();
    await b.nieuw(Ontwerp.nieuw("Lotus"));
    const t = await b.nieuw(Ontwerp.nieuw("Lotus"));
    expect(t.name).toBe("lotus-2");
    expect(b.reservePad("lotus")).toBe(`${ROOT}/lotus/lotus_pattern.autosave.json`);
  });
  it("importeren en openen heen en terug; een nieuwere reservekopie wordt gevonden (A5)", async () => {
    const b = nieuw();
    const tekst = readFileSync("tests/stab/referentie/patronen/tornado-210.json", "utf8");
    const it2 = await b.importeer(tekst);
    const d = await b.open(it2);
    expect(d.holes.size).toBe(it2.holes);
    expect(it2.holes).toBe(Object.keys(JSON.parse(tekst).holes).length);
    expect(await b.nieuwereReserve(it2)).toBeNull();
    d.voegGatToe(5, 35);
    await b.bewaarReserve(d, it2.name);
    expect(await b.nieuwereReserve((await b.item(it2.name))!)).toBe(b.reservePad(it2.name));
    await expect(b.importeer('{"a": 1}')).rejects.toThrow();
  });
});

describe("J2: motieven", () => {
  const bestand = (n: string) => JSON.stringify((JSON.parse(readFileSync(`tests/stab/referentie/motieven/${n}`, "utf8")) as { bestand: unknown }).bestand);
  it("importeren (weigert een bestaande naam), filters, sterren, dupliceren als concept", async () => {
    const fs = new GeheugenBestanden();
    const m = new Motieven(fs, MOT);
    const r = await m.importeer([
      { naam: "lotus-flower_motif.json", tekst: bestand("lotus-flower_motif.json") },
      { naam: "tornado-funnel_motif.json", tekst: bestand("tornado-funnel_motif.json") },
      { naam: "verkeerd.json", tekst: "{}" },
    ]);
    expect(r.gedaan.length).toBe(2);
    expect(r.geweigerd).toEqual([["verkeerd.json", "name"]]);
    expect((await m.importeer([{ naam: "lotus-flower_motif.json", tekst: "{}" }])).geweigerd[0]![1]).toBe("exists");
    const alle = await m.alle();
    expect(alle.map((x) => x.stam)).toEqual(["lotus-flower", "tornado-funnel"]);
    const verwacht = (n: string) => (JSON.parse(readFileSync(`tests/stab/referentie/motieven/${n}_motif.json`, "utf8")) as { problems: unknown[] }).problems.length === 0;
    expect(alle.map((x) => x.geldig)).toEqual(alle.map((x) => verwacht(x.stam)));
    expect(alle.filter((x) => Motieven.past(x, { kenmerk: "twist" })).map((x) => x.stam)).toEqual(["tornado-funnel"]);
    await m.beoordeel(alle[0]!, 4);
    expect(JSON.parse(await fs.lees(alle[0]!.pad)).rating).toBe(4);
    await expect(m.beoordeel(alle[0]!, 7)).rejects.toThrow();
    const kopie = await m.dupliceerAlsConcept(alle[0]!);
    expect(kopie).toBe(`${MOT}/lotus-flower-copy_motif.json`);
    const k = JSON.parse(await fs.lees(kopie));
    expect([k.status, k.name]).toEqual(["draft", "lotus-flower-copy"]);
    expect(await m.dupliceerAlsConcept(alle[0]!)).toBe(`${MOT}/lotus-flower-copy-2_motif.json`);
  });
});

describe("K9: de StabApp-mappen overnemen", () => {
  it("kopieert ontwerpen en motieven; het origineel blijft; niets wordt overschreven", async () => {
    const fs = new GeheugenBestanden();
    await fs.schrijf("D/StabApp/Library/lotus/lotus_pattern.json", readFileSync("tests/stab/referentie/patronen/lotus.json", "utf8"));
    await fs.schrijf("D/StabApp/Library/lotus/thumbnail.png", "x");
    await fs.schrijf("D/StabApp/Motifs/stars_motif.json", "{}");
    expect(await neemOver(fs, "D/StabApp", ROOT, MOT)).toEqual([1, 1]);
    expect(await fs.bestaat("D/StabApp/Library/lotus/lotus_pattern.json")).toBe(true);
    expect((await new Bibliotheek(fs, ROOT).items()).map((i) => i.name)).toEqual(["lotus"]);
    expect(await neemOver(fs, "D/StabApp", ROOT, MOT)).toEqual([0, 0]);
  });
});
