// Plan 0.7, S7, N8 (4.8): versies van een patroon, zonder scherm.
import { describe, expect, it } from "vitest";
import { Bibliotheek, GeheugenBestanden } from "../../src/stab/bibliotheek/bibliotheek";
import { Versies, versieBestand } from "../../src/stab/bibliotheek/versies";
import { Ontwerp } from "../../src/stab/kern/ontwerp";
import { bewaarTekst } from "../../src/stab/kern/project";

const ROOT = "D/Bound/Steekbinding/Patronen";
const opzet = () => {
  const b = new Bibliotheek(new GeheugenBestanden(), ROOT);
  return { b, v: new Versies(b) };
};
/** Zoals de Studio opslaat: patroon bewaren en daarna een versie (VS1). */
async function sla(b: Bibliotheek, v: Versies, d: Ontwerp, nu: Date) {
  const it = await b.bewaar(d, d.name);
  await v.maak(it.name, await b.fs.lees(it.path), nu);
  return it;
}
const tijd = (m: number) => new Date(2026, 10, 27, 14, m, 5);

describe("N8: versies", () => {
  it("VS6: 3 keer opslaan met een wijziging → 3 versies; terugzetten van de eerste → 4 versies, patroon gelijk aan de eerste", async () => {
    const { b, v } = opzet();
    const d = Ontwerp.nieuw("Proef");
    const it0 = await b.nieuw(d);
    d.voegGatToe(20, 20);
    await sla(b, v, d, tijd(1));
    const eerste = await b.fs.lees(it0.path);
    d.voegGatToe(40, 20);
    await sla(b, v, d, tijd(2));
    d.voegGatToe(60, 20);
    const it = await sla(b, v, d, tijd(3));
    const lijst = await v.lijst(it.name);
    expect(lijst.length).toBe(3);
    // nieuwste eerst; samenvatting en verschil met de vorige (VS3)
    expect(lijst.map((x) => x.gaten)).toEqual([3, 2, 1]);
    expect(lijst[0]!.verschil).toEqual({ gaten: 1, lijnen: 0, omslagen: 0 });
    expect(lijst[2]!.verschil).toBeNull();
    expect(lijst[0]!.tijd).toBe(tijd(3).getTime());
    await v.terugzetten(it.name, lijst[2]!.bestand, await b.fs.lees(it.path), tijd(4));
    expect((await v.lijst(it.name)).length).toBe(4);
    expect(await b.fs.lees(it.path)).toBe(eerste);
  });

  it("VS2: in <naam>.versies naast het patroon, bestandsnaam met datum en tijd; ten hoogste 50, de oudste vervalt", async () => {
    const { b, v } = opzet();
    const it = await b.nieuw(Ontwerp.nieuw("Rij"));
    const tekst = await b.fs.lees(it.path);
    expect(versieBestand(tijd(1))).toBe("2026-11-27 14.01.05.000.json");
    for (let i = 0; i < 52; i++) await v.maak(it.name, tekst, new Date(2026, 10, 27, 10, i, 0));
    const namen = await b.fs.bestandenIn(`${ROOT}/rij/rij.versies`);
    expect(namen.filter((n) => n.endsWith(".json") && n !== "namen.json").length).toBe(50);
    expect(namen).not.toContain("2026-11-27 10.00.00.000.json");
    expect(namen).not.toContain("2026-11-27 10.01.00.000.json");
    expect(namen).toContain("2026-11-27 10.51.00.000.json");
  });

  it("twee keer opslaan in dezelfde milliseconde: twee versies", async () => {
    const { b, v } = opzet();
    const it = await b.nieuw(Ontwerp.nieuw("Snel"));
    const tekst = await b.fs.lees(it.path);
    await v.maak(it.name, tekst, tijd(1));
    await v.maak(it.name, tekst, tijd(1));
    expect((await v.lijst(it.name)).length).toBe(2);
  });

  it("VS5: een versie met een naam vervalt niet; de naam blijft bij de versie", async () => {
    const { b, v } = opzet();
    const it = await b.nieuw(Ontwerp.nieuw("Naam"));
    const tekst = await b.fs.lees(it.path);
    const eerste = await v.maak(it.name, tekst, new Date(2026, 10, 1, 9, 0, 0));
    await v.geefNaam(it.name, eerste, "genaaid 27 nov");
    for (let i = 0; i < 55; i++) await v.maak(it.name, tekst, new Date(2026, 10, 27, 10, i, 0));
    const lijst = await v.lijst(it.name);
    expect(lijst.length).toBe(50);
    const oud = lijst.find((x) => x.bestand === eerste)!;
    expect(oud.naam).toBe("genaaid 27 nov");
    await v.geefNaam(it.name, eerste, null);
    expect((await v.lijst(it.name)).find((x) => x.bestand === eerste)!.naam).toBeNull();
  });

  it("hernoemen neemt de versies mee", async () => {
    const { b, v } = opzet();
    const it = await b.nieuw(Ontwerp.nieuw("Oud"));
    await v.maak(it.name, await b.fs.lees(it.path), tijd(1));
    const r = await b.hernoem(it, "Nieuw");
    expect(r.name).toBe("nieuw");
    expect((await v.lijst("nieuw")).length).toBe(1);
  });

  it("VS4: lezen van een versie (voor Bekijken); een onleesbare versie wordt overgeslagen in de lijst", async () => {
    const { b, v } = opzet();
    const d = Ontwerp.nieuw("Lees");
    const it = await b.nieuw(d);
    const tekst = bewaarTekst(d.bewaarPatroon());
    const f = await v.maak(it.name, tekst, tijd(1));
    expect(await v.lees(it.name, f)).toBe(tekst);
    await b.fs.schrijf(`${v.map(it.name)}/2026-11-27 15.00.00.000.json`, "{kapot");
    expect((await v.lijst(it.name)).map((x) => x.bestand)).toEqual([f]);
  });
});
