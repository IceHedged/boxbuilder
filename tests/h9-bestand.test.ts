// H9: datamodel en .boxbuilder-bestand (opslaan en openen).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { nieuwOntwerp } from "../src/boxbuilder/kern/ontwerp";
import { voorbeeldOntwerp } from "./voorbeeld";

function voorbeeldUitRegeldocument(): string {
  const doc = readFileSync(
    new URL("../docs/Boxbuilder – bekleedregels kartonnage.md", import.meta.url),
    "utf8",
  );
  const blok = /## 9\.4[\s\S]*?```json\r?\n([\s\S]*?)```/.exec(doc);
  if (!blok?.[1]) throw new Error("JSON-voorbeeld H9.4 niet gevonden");
  return blok[1];
}

describe("H9 opslaan en openen", () => {
  it("opslaan → openen geeft hetzelfde ontwerp", () => {
    const ontwerpen = [
      nieuwOntwerp("nl"),
      nieuwOntwerp("en"),
      voorbeeldOntwerp({ binnenbodem: "papier" }),
      voorbeeldOntwerp({
        u: { waarde: 14, bron: "nagemeten", status: "vastgezet" },
        hd: { waarde: 21, bron: "gebruiker", status: "vastgezet" },
        nagemeten: { binnenmaatBak: { lengte: 110.6 }, kraagBuiten: { lengte: 110.5, breedte: 70.5 } },
      }),
    ];
    for (const ontwerp of ontwerpen) {
      const gelezen = leesOntwerp(schrijfOntwerp(ontwerp));
      expect(gelezen).toEqual({ ok: true, ontwerp });
    }
  });

  it("opslaan → openen geeft dezelfde maten", () => {
    const ontwerp = voorbeeldOntwerp();
    const gelezen = leesOntwerp(schrijfOntwerp(ontwerp));
    if (!gelezen.ok) throw new Error("niet gelezen");
    expect(berekenMaten(gelezen.ontwerp)).toEqual(berekenMaten(ontwerp));
  });

  it("het voorbeeld uit H9.4 opent zonder fout", () => {
    const gelezen = leesOntwerp(voorbeeldUitRegeldocument());
    expect(gelezen.ok).toBe(true);
    if (gelezen.ok) {
      expect(gelezen.ontwerp.parameters.Li?.waarde).toBe(112);
      expect(berekenMaten(gelezen.ontwerp).delen.F).toMatchObject({ lengte: 112.5, breedte: 72.5 });
    }
  });
});

describe("H9 fout bestand geeft een melding", () => {
  const geldig = () => JSON.parse(schrijfOntwerp(nieuwOntwerp())) as Record<string, unknown>;
  const lees = (data: unknown) => leesOntwerp(JSON.stringify(data));

  it("geen JSON", () => {
    expect(leesOntwerp("dit is geen ontwerp")).toEqual({
      ok: false,
      fouten: [{ code: "geen-json", pad: "" }],
    });
  });

  it("nieuwere schemaversie", () => {
    expect(lees({ ...geldig(), schema: 3 })).toEqual({
      ok: false,
      fouten: [{ code: "nieuwere-versie", pad: "schema" }],
    });
  });

  it("Li ontbreekt", () => {
    const data = geldig() as { parameters: Record<string, unknown> };
    delete data.parameters.Li;
    expect(lees(data)).toEqual({ ok: false, fouten: [{ code: "ontbreekt", pad: "parameters.Li" }] });
  });

  it("negatieve maat", () => {
    const data = geldig() as { parameters: { Wi: { waarde: number } } };
    data.parameters.Wi.waarde = -5;
    expect(lees(data)).toEqual({
      ok: false,
      fouten: [{ code: "te-klein", pad: "parameters.Wi.waarde" }],
    });
  });

  it("tekst in plaats van getal", () => {
    const data = geldig() as { instellingen: { t: unknown } };
    data.instellingen.t = "2";
    expect(lees(data)).toEqual({
      ok: false,
      fouten: [{ code: "verkeerd-type", pad: "instellingen.t" }],
    });
  });

  it("onbekende binnenbodem", () => {
    const data = geldig() as { instellingen: { binnenbodem: unknown } };
    data.instellingen.binnenbodem = "hout";
    expect(lees(data)).toEqual({
      ok: false,
      fouten: [{ code: "onbekende-waarde", pad: "instellingen.binnenbodem" }],
    });
  });

  it("onbekend template", () => {
    const res = lees({ ...geldig(), template: "lade" });
    expect(res).toEqual({ ok: false, fouten: [{ code: "onbekende-waarde", pad: "template" }] });
  });
});
