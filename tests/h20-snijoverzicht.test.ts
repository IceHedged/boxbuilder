// H20, HL3 (plan 0.5, 20.3, Q2): snijoverzicht grijsbord. O5 (3 lades): één tekening per uniek formaat, "× 9" bij
// lade voor/achter/front 158 × 40.
import { metFrontplaat } from "./voorbeeld";
import { describe, expect, it } from "vitest";
import { snijoverzicht } from "../src/boxbuilder/kern/snijoverzicht";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { snijoverzichtPagina } from "../src/boxbuilder/teken/handleiding";
import { teksten } from "../src/boxbuilder/pdf/handleiding";

const o5 = () => {
  const o = metFrontplaat(nieuwOntwerpVan("o5", "nl"));
  const r = berekenTemplate(o);
  return { o, r, s: effectieveStuklijst(o, r) };
};

describe("HL3: snijoverzicht", () => {
  it("Q2: O5 lade voor/achter (6×) en front (3×) zijn één regel 158 × 40, × 9", () => {
    const regels = snijoverzicht(o5().s);
    const r = regels.find((x) => x.lengte === 158 && x.breedte === 40)!;
    expect(r.codes).toEqual(["LV", "LF"]);
    expect(r.aantal).toBe(9);
  });

  it("elk uniek formaat één keer", () => {
    const regels = snijoverzicht(o5().s);
    const sleutels = regels.map((x) => `${x.lengte}×${x.breedte}×${x.dikte}`);
    expect(new Set(sleutels).size).toBe(sleutels.length);
  });

  it("de tekening: één deel per regel, '× 9' naast lade voor/achter/front, de tabel ernaast (snapshot)", () => {
    const { o, r, s } = o5();
    const svg = snijoverzichtPagina(o.naam, r.template, snijoverzicht(s), teksten("nl"), "voet");
    expect(svg.match(/data-deel=/g)!.length).toBe(snijoverzicht(s).length);
    expect(svg).toContain("× 9");
    expect(svg).toContain("LV, LF");
    expect(svg).toMatchSnapshot();
  });

  it("polygonen tonen hun vorm (veelhoekbak: bodem als 8-hoek)", () => {
    const o = nieuwOntwerpVan("veelhoek", "nl");
    const r = berekenTemplate(o);
    const regels = snijoverzicht(effectieveStuklijst(o, r));
    expect(regels.find((x) => x.codes.includes("A"))!.vorm).toHaveLength(8);
    const svg = snijoverzichtPagina(o.naam, r.template, regels, teksten("nl"), "voet");
    expect(svg).toMatch(/<polygon[^>]*data-deel="A"/);
  });
});
