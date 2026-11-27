// Plan 0.6.1, W6: correcties per template (hoofdstuk 6), testgevallen letterlijk.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/kern/bekleding/papier";
import { alleVlakken, toewijzing, vulBekleding } from "../src/kern/bekleding/toewijzing";
import { eigenBlokken, onderdelenVan } from "../src/kern/onderdelen";
import { dekking, handleidingStappen, volgordeFouten } from "../src/kern/handleiding";
import type { Ontwerp } from "../src/kern/ontwerp";
import { effectieveStuklijst } from "../src/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/kern/templates";
import { vlakIndexen, vlakkenVan } from "../src/kern/zicht";
import { vertaal, vul, type Sleutel } from "../src/i18n";

const tekst = (t: { sleutel: string; sleutels?: Record<string, string>; waarden?: Record<string, string> }) =>
  vul(vertaal("nl", t.sleutel as Sleutel), { ...Object.fromEntries(Object.entries(t.sleutels ?? {}).map(([k, s]) => [k, vertaal("nl", s as Sleutel)])), ...(t.waarden ?? {}) });
const koppen = (o: Ontwerp) => handleidingStappen(o, berekenTemplate(o)).map((s) => `${tekst(s.kop)}${s.herhaling ? ` (× ${s.herhaling})` : ""}`);
const stukken = (o: Ontwerp, vlak: string) => berekenPapier(o, berekenTemplate(o)).flatMap((x) => x.keuzes).find((k) => k.laag === vlak)?.optie.delen.length ?? 0;

describe("6.1 ladekast (O5): romp en legplanken (N27)", () => {
  const o = nieuwOntwerpVan("o5", "nl");
  it("romp binnen in 1 stuk (was 15), plus 2 vellen voor de legplanken", () => {
    expect(stukken(o, "romp.binnen")).toBe(1);
    expect(stukken(o, "legplank")).toBe(2);
  });
  it("stap “Legplanken plaatsen (× 2)” na “Romp binnen bekleden”, met de mal", () => {
    const k = koppen(o);
    const plaatsen = k.indexOf("Legplanken plaatsen (× 2)");
    expect(plaatsen).toBeGreaterThan(k.indexOf("Romp binnen bekleden"));
    expect(k.indexOf("Romp binnen bekleden")).toBeGreaterThanOrEqual(0);
    const s = handleidingStappen(o, berekenTemplate(o)).find((x) => x.samenvoeging === "legplankenPlaatsen")!;
    expect(tekst(s.uitleg)).toContain("mal van 42 mm");
    expect(berekenTemplate(o).hulpmiddelen).toEqual([{ code: "mal", lengte: 158, breedte: 42, aantal: 1 }]);
  });
  it("de stuklijst houdt P (4×); de handleiding noemt P1 en P4 bij de romp, P2 en P3 bij de legplanken", () => {
    const r = berekenTemplate(o);
    const p = effectieveStuklijst(o, r).karton.find((d) => d.code === "P")!;
    expect(p.aantal).toBe(4);
    const stappen = handleidingStappen(o, r);
    expect(stappen.find((s) => s.onderdeel === "romp" && s.bouw.includes("P"))!.delen!.P).toEqual(["P1", "P4"]);
    expect(stappen.find((s) => s.onderdeel === "legplank" && s.bouw.includes("P"))!.delen!.P).toEqual(["P2", "P3"]);
  });
  it("3D: de legplanken hebben hun eigen vlak “legplank”, standaard binnenpapier", () => {
    const r = berekenTemplate(o);
    const vlakken = alleVlakken(o, r);
    const v = vlakken.find((x) => x.id === "legplank")!;
    expect([...vlakIndexen(v, r.blokken).keys()]).toEqual(["P2", "P3"]);
    const binnen = o.papiersoorten!.find((x) => x.naam === "Binnenpapier")!.id;
    expect(toewijzing(o, vlakken).legplank).toBe(binnen);
  });
});

describe("6.2 ladekast met diagonale deuren (D2)", () => {
  const o = nieuwOntwerpVan("d2", "nl");
  it("romp.buiten terug; een klik op een zijwand Z (open) kleurt romp.buiten", () => {
    const r = berekenTemplate(o);
    const v = alleVlakken(o, r).find((x) => x.id === "romp.buiten")!;
    const z1 = vlakkenVan(r.blokken.find((b) => b.id === "Z1")!);
    const buiten = z1.find((f) => f.normaal[0] < -0.99)!;
    expect(vlakIndexen(v, r.blokken).get("Z1")?.has(buiten.index)).toBe(true);
  });
  it("romp binnen in 1 stuk (was 25) plus de legplanken", () => {
    expect(stukken(o, "romp.binnen")).toBe(1);
    expect(stukken(o, "legplank")).toBe(2);
  });
});
