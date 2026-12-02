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
  it("importeren (D3, D4), filters, dupliceren als concept", async () => {
    const fs = new GeheugenBestanden();
    const m = new Motieven(fs, MOT);
    const r = await m.importeer([
      { naam: "lotus-blossom_motif.json", tekst: bestand("lotus-blossom_motif.json") },
      { naam: "stars_motif.json", tekst: bestand("stars_motif.json") },
      { naam: "verkeerd.json", tekst: "{}" },
    ]);
    expect(r.gedaan.length).toBe(2);
    expect(r.geweigerd).toEqual([["verkeerd.json", "name"]]);
    // D4: zonder keuze wordt een bestaande naam geweigerd (annuleren), nooit stil overschreven
    expect((await m.importeer([{ naam: "lotus-blossom_motif.json", tekst: bestand("lotus-blossom_motif.json") }])).geweigerd[0]![1]).toBe("exists");
    // D3: een ongeldig of onleesbaar motief komt niet in de bibliotheek, met de reden
    const ongeldig = await m.importeer([{ naam: "leeg_motif.json", tekst: "{}" }, { naam: "kapot_motif.json", tekst: "{" }]);
    expect(ongeldig.gedaan).toEqual([]);
    expect(ongeldig.geweigerd.map((g) => g[1])).toEqual(["invalid", "unreadable"]);
    expect(await fs.bestaat(`${MOT}/leeg_motif.json`)).toBe(false);
    const alle = await m.alle();
    expect(alle.map((x) => x.stam)).toEqual(["lotus-blossom", "stars"]);
    const verwacht = (n: string) => (JSON.parse(readFileSync(`tests/stab/referentie/motieven/${n}_motif.json`, "utf8")) as { problems: unknown[] }).problems.length === 0;
    expect(alle.map((x) => x.geldig)).toEqual(alle.map((x) => verwacht(x.stam)));
    const kenmerk = alle[1]!.kenmerken[0]!;
    expect(alle.filter((x) => Motieven.past(x, { kenmerk })).map((x) => x.stam)).toContain("stars");
    const kopie = await m.dupliceerAlsConcept(alle[0]!);
    expect(kopie).toBe(`${MOT}/lotus-blossom-copy_motif.json`);
    const k = JSON.parse(await fs.lees(kopie));
    expect([k.status, k.name]).toEqual(["draft", "lotus-blossom-copy"]);
    expect(await m.dupliceerAlsConcept(alle[0]!)).toBe(`${MOT}/lotus-blossom-copy-2_motif.json`);
  });
});

describe("plan 0.7.4: status, motieven toevoegen en verwijderen", () => {
  it("B1, B5, B7: twee statussen; delivered wordt sewn; de status wijzigen bewaart het bestand", async () => {
    const b = nieuw();
    const a = await b.nieuw(Ontwerp.nieuw("Statustest"));
    expect(a.status).toBe("draft");
    await b.zetStatus(a, "sewn");
    expect((await b.item(a.name))!.status).toBe("sewn");
    await expect(b.zetStatus(a, "delivered")).rejects.toThrow();
    // een oud bestand met delivered wordt als genaaid gelezen en bij de volgende bewaring sewn
    const data = JSON.parse(await b.fs.lees(a.path));
    data.status = "delivered";
    await b.fs.schrijf(a.path, JSON.stringify(data));
    const oud = (await b.item(a.name))!;
    expect(oud.status).toBe("sewn");
    await b.bewaar(await b.open(oud), a.name);
    expect(JSON.parse(await b.fs.lees(a.path)).status).toBe("sewn");
  });
  const motiefTekst = (n: string) => JSON.stringify((JSON.parse(readFileSync(`tests/stab/referentie/motieven/${n}`, "utf8")) as { bestand: unknown }).bestand);
  it("D1: een oud veld rating wordt genegeerd", async () => {
    const fs = new GeheugenBestanden();
    const data = { ...JSON.parse(motiefTekst("stars_motif.json")), rating: 5 };
    await fs.schrijf(`${MOT}/stars_motif.json`, JSON.stringify(data));
    const [m] = await new Motieven(fs, MOT).alle();
    expect("beoordeling" in m!).toBe(false);
  });
  it("D4: bij dezelfde naam vervangen of beide bewaren", async () => {
    const fs = new GeheugenBestanden();
    const m = new Motieven(fs, MOT);
    const tekst = motiefTekst("stars_motif.json");
    await m.importeer([{ naam: "stars_motif.json", tekst }]);
    const beide = await m.importeer([{ naam: "stars_motif.json", tekst }], () => "both");
    expect(beide.gedaan).toEqual([`${MOT}/stars-2_motif.json`]);
    expect(JSON.parse(await fs.lees(beide.gedaan[0]!)).name).toBe("stars-2");
    const nieuweTitel = JSON.stringify({ ...JSON.parse(tekst), title: "Vervangen" });
    await m.importeer([{ naam: "stars_motif.json", tekst: nieuweTitel }], () => "replace");
    expect(JSON.parse(await fs.lees(`${MOT}/stars_motif.json`)).title).toBe("Vervangen");
    expect((await m.alle()).length).toBe(2);
  });
  it("D5, D6, D9: een motief verwijderen (prullenbak); een patroon met dat motief verandert niet", async () => {
    const fs = new GeheugenBestanden();
    const m = new Motieven(fs, MOT);
    const r = await m.importeer([
      { naam: "stars_motif.json", tekst: motiefTekst("stars_motif.json") },
      { naam: "ongeldig_motif.json", tekst: "{}" },
    ]);
    expect([r.gedaan.length, r.geweigerd.length]).toEqual([1, 1]); // één nieuw motief, één melding
    const b = new Bibliotheek(fs, ROOT);
    const a = await b.nieuw(Ontwerp.nieuw("Met motief"));
    const voor = await fs.lees(a.path);
    await m.verwijder(await m.alle());
    expect((await m.alle()).length).toBe(0);
    expect(await fs.lees(a.path)).toBe(voor);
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
