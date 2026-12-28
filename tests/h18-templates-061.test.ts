// Plan 0.6.1, W6: correcties per template (hoofdstuk 6), testgevallen letterlijk.
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { alleBakken, alleVlakken, perBak, toewijzing, vulBekleding } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { leesOntwerp, schrijfOntwerp } from "../src/boxbuilder/kern/bestand";
import { eigenBlokken, onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { dekking, handleidingStappen, stapBlokken, volgordeFouten } from "../src/boxbuilder/kern/handleiding";
import { vouwreeks } from "../src/boxbuilder/kern/bekleding/vouwreeks";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { vlakIndexen, vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { botsingVan } from "../src/boxbuilder/kern/botsing";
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
    expect(berekenTemplate(o).hulpmiddelen).toEqual([{ code: "mal", lengte: 158, breedte: 42, aantal: 2, extra: true }]);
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

describe("6.3 kabinet (O4)", () => {
  it("F9: K4 plat op het linnen: K0–K4 in één vlak, op één as, zonder overlap; spleten g, en t tussen K3 en K4", () => {
    const o = nieuwOntwerpVan("o4", "nl");
    const r = berekenTemplate(o);
    const kast = onderdelenVan(r).onderdelen.find((x) => x.id === "kast")!;
    const platen = eigenBlokken(r, kast).filter((b) => /^K\d$/.test(b.id));
    const y = platen.map((b) => b.min[1]);
    for (const w of y) expect(w).toBeCloseTo(y[0]!, 2);
    const z = [...platen].sort((a, b) => a.min[2] - b.min[2]);
    const rij = z.map((b) => b.id);
    expect([rij, [...rij].reverse()]).toContainEqual(["K0", "K1", "K2", "K3", "K4"]);
    const spleten = z.slice(1).map((b, i) => Math.round((b.min[2] - z[i]!.max[2]) * 100) / 100);
    const t = o.instellingen.t ?? 2;
    expect(spleten).toEqual(rij[0] === "K4" ? [t, t + 1, t + 1, t + 1] : [t + 1, t + 1, t + 1, t]);
  });

  it("F10, N34: linnen stroken onder sierpapier staan bij Linnen, niet bij het sierpapier", () => {
    const o = nieuwOntwerpVan("o4", "nl");
    const sier = o.papiersoorten!.find((p) => p.naam === "Sierpapier 2")!.id;
    o.bekleding = (o.bekleding ?? []).map((b) => (b.vlakken === "kast.buiten" ? { ...b, papier: sier } : b));
    const r = berekenTemplate(o);
    const papier = berekenPapier(o, r);
    const sierDelen = papier.find((p) => p.papier.id === sier)!.keuzes.flatMap((k) => k.optie.delen.map((d) => `${k.laag}:${d.naam}`));
    expect(sierDelen.filter((d) => /scharnier/.test(d))).toEqual([]);
    const linnen = papier.find((p) => p.papier.soort === "linnen")!;
    expect(linnen.keuzes.map((k) => k.laag)).toContain("kast.scharnieren");
    const h = handleidingStappen(o, r);
    expect(dekking(o, r, h)).toEqual([]);
    expect(volgordeFouten(o, r, h)).toEqual([]);
  });

  it("schot in de romp direct na romp binnen, vóór “Romp op K1”", () => {
    const o = vulBekleding({ ...nieuwOntwerpVan("o4", "nl"), segmenten: { bakBoven: { vakindeling: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] } } } });
    const k = koppen(o);
    expect(k.indexOf("Schot in de romp plaatsen")).toBeGreaterThan(k.indexOf("Romp binnen bekleden"));
    expect(k.indexOf("Schot in de romp plaatsen")).toBeLessThan(k.indexOf("Romp op K1"));
  });
});

describe("6.5 bakkentoren: schakelaar “Bekleed alle bakken” (N35)", () => {
  it("uit, Sierpapier 2 op bak3.binnen: alleen bak 3 verandert; papier toont bak 3 apart; een reeks voor bak 3 en een reeks (× 4)", () => {
    const basis = nieuwOntwerpVan("bakkentoren", "nl");
    const apart = perBak(basis);
    const sier = apart.papiersoorten!.find((p) => p.naam === "Sierpapier 2")!.id;
    const o: Ontwerp = { ...apart, bekleding: [...(apart.bekleding ?? []).filter((b) => b.vlakken !== "bak3.binnen"), { vlakken: "bak3.binnen", papier: sier, methode: "automatisch" }] };
    const r = berekenTemplate(o);
    const vlakken = alleVlakken(o, r);
    const papier = toewijzing(o, vlakken);
    expect(vlakken.filter((v) => /^bak\d\.binnen$/.test(v.id)).map((v) => `${v.id}=${papier[v.id] === sier ? "sier2" : "binnen"}`)).toEqual(["bak1.binnen=binnen", "bak2.binnen=binnen", "bak3.binnen=sier2", "bak4.binnen=binnen", "bak5.binnen=binnen"]);
    // het penseel: bak3.binnen kleurt alleen de blokken van laag 3
    expect([...vlakIndexen(vlakken.find((v) => v.id === "bak3.binnen")!, r.blokken).keys()].every((id) => id.startsWith("L3"))).toBe(true);
    // papier: bak 3 apart
    const lagen = berekenPapier(o, r).find((p) => p.papier.id === sier)!.keuzes.map((k) => k.laag);
    expect(lagen).toEqual(["bak3.binnen"]);
    // handleiding: een reeks voor bak 3 en een reeks (× 4)
    const k = koppen(o);
    expect(k).toContain("Bak 3 binnen bekleden");
    expect(k).toContain("Bak binnen bekleden (× 4)");
    const h = handleidingStappen(o, r);
    expect(dekking(o, r, h)).toEqual([]);
    expect(volgordeFouten(o, r, h)).toEqual([]);
    // terug naar aan: alle bakken één vlak met het papier van bak 1
    const terug = alleBakken(o);
    expect(terug.bakkenApart).toBeUndefined();
    expect(alleVlakken(terug, berekenTemplate(terug)).some((v) => v.id === "bak.binnen")).toBe(true);
  });

  it("een bestand van 0.6 opent met de schakelaar aan; het ontwerp bewaart de keuze", () => {
    const o = perBak(nieuwOntwerpVan("bakkentoren", "nl"));
    const r = leesOntwerp(schrijfOntwerp(o));
    expect(r.ok && r.ontwerp.bakkenApart).toBe(true);
    expect(nieuwOntwerpVan("bakkentoren", "nl").bakkenApart).toBeUndefined();
  });
});

describe("6.6 kubus – diagonale klep (D3) en vleugelkubus (D4): vakken (F11)", () => {
  const vakken = { vakindeling: { richting: "lengte" as const, methode: "doorlopend" as const, rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }] } };
  it("standaard 1 vak (geen schotten); het segment bestaat (paneel Vakken)", () => {
    expect(Object.keys(berekenTemplate(nieuwOntwerpVan("d3", "nl")).segmenten)).toEqual(["bak"]);
    expect(Object.keys(berekenTemplate(nieuwOntwerpVan("d4", "nl")).segmenten)).toEqual(["middenbak"]);
    expect(berekenTemplate(nieuwOntwerpVan("d3", "nl")).blokken.some((b) => b.groep === "schot")).toBe(false);
  });
  it("D3 met 2 × 2 vakken: SL en SK; “Schotten in de bak plaatsen” ná de kraag; schothoogte ≤ kraagrand − 1; KB: de klep botst niet", () => {
    const o = vulBekleding({ ...nieuwOntwerpVan("d3", "nl"), segmenten: { bak: vakken } });
    const r = berekenTemplate(o);
    const codes = effectieveStuklijst(o, r).karton.map((d) => d.code);
    expect(codes).toContain("SL");
    expect(codes).toContain("SK");
    const k = koppen(o);
    expect(k.indexOf("Schotten in de bak plaatsen")).toBeGreaterThan(k.indexOf("Kraag plaatsen"));
    const hk = r.afgeleid.hk!;
    for (const b of r.blokken.filter((x) => x.groep === "schot")) expect(b.max[1]).toBeLessThanOrEqual(hk - 1 + 1e-9);
    const kb = botsingVan(r)!;
    expect(kb.samen).toEqual({});
    const h = handleidingStappen(o, r);
    expect(dekking(o, r, h)).toEqual([]);
    expect(volgordeFouten(o, r, h)).toEqual([]);
  });
  it("D4 met vakken in de middenbak: “Schotten in de middenbak plaatsen”", () => {
    const o = vulBekleding({ ...nieuwOntwerpVan("d4", "nl"), segmenten: { middenbak: vakken } });
    expect(koppen(o)).toContain("Schotten in de middenbak plaatsen");
  });
});

describe("6.7 molenwiek (D6)", () => {
  it("koker.binnen (F7b): A boven, T onder, de halve wanden binnen en beide zijden van het kruisschot; standaard binnenpapier", () => {
    const o = nieuwOntwerpVan("d6", "nl");
    const r = berekenTemplate(o);
    const vlakken = alleVlakken(o, r);
    const v = vlakken.find((x) => x.id === "koker.binnen")!;
    const ix = vlakIndexen(v, r.blokken);
    expect([...ix.keys()].sort()).toEqual(["A", "HW1", "HW2", "HW3", "HW4", "KS1", "KS2", "T"]);
    expect(ix.get("KS1")!.size).toBe(2);
    expect(ix.get("KS2")!.size).toBe(2);
    expect(toewijzing(o, vlakken)["koker.binnen"]).toBe(o.papiersoorten!.find((x) => x.naam === "Binnenpapier")!.id);
  });
});

describe("6.8 middenklep met kopkappen (D7): “Hele bovenkant als klep” (N32)", () => {
  const met = (aan: boolean) => {
    const o = nieuwOntwerpVan("d7", "nl");
    o.instellingen = { ...o.instellingen, t: 2 };
    if (aan) o.parameters.heleKlep = { waarde: 1, bron: "gebruiker", status: "vastgezet" };
    return o;
  };
  it("testgeval: Lo 224, Wo 114; MK 224 × 114; scharnier 220 × 22 (N50: 2 × 10 + t); geen BP in de stuklijst", () => {
    const o = met(true);
    const r = berekenTemplate(o);
    expect([r.afgeleid.Lo, r.afgeleid.Wo]).toEqual([224, 114]);
    const s = effectieveStuklijst(o, r).karton;
    const mk = s.find((d) => d.code === "MK")!;
    expect([mk.lengte, mk.breedte]).toEqual([224, 114]);
    expect(s.some((d) => d.code === "BP")).toBe(false);
    const sch = r.linnenScharnieren!.find((x) => x.platen.includes("MK"))!;
    // BB8: 2 × 10 + j
    expect([sch.lengte, sch.breedte]).toEqual([220, 22]);
  });
  it("KB: de klep botst zolang een kap op de doos zit; vrij pas als de kappen eraf zijn", () => {
    const r = berekenTemplate(met(true));
    expect(Object.keys(botsingVan(r, { kappen: 0.5 })!.samen)).toContain("MK");
    expect(botsingVan(r, { kappen: 1 })!.samen).toEqual({});
    // open: de kappen staan naast de doos (helemaal eraf)
    expect(r.lades![0]!.afstand).toBeGreaterThan(r.afgeleid.ekb!);
  });
  it("standaard uit; een bestand van 0.6 houdt de vaste bovenplaten", () => {
    const r = berekenTemplate(met(false));
    expect(effectieveStuklijst(met(false), r).karton.some((d) => d.code === "BP")).toBe(true);
  });
});

describe("6.9 veelhoekbak: kraag in één stuk papier (N33, variant B, AF7)", () => {
  const ontwerp = () => {
    const o = nieuwOntwerpVan("veelhoek", "nl");
    for (const [k, w] of Object.entries({ W: 100, Hi: 100, bovenkant: 2 })) o.parameters[k] = { waarde: w, bron: "gebruiker", status: "vastgezet" };
    return vulBekleding(o);
  };
  it("n = 8, W 100, kraag 8 × 39 × 112,5 (exact ak 39,18, hoogte 112,6), t = 2: één strook 8 × (ak + g) + 15 lang, 2 × 112,6 + 2 − 2 hoog", () => {
    const o = ontwerp();
    const r = berekenTemplate(o);
    expect(r.afgeleid.ak).toBeCloseTo(39.18, 2);
    expect(r.afgeleid.kraag).toBeCloseTo(112.6, 6);
    const g = 2 * 2 * Math.tan(Math.PI / 8);
    const delen = berekenPapier(o, r).flatMap((p) => p.keuzes).find((k) => k.laag === "kraag")!.optie.delen;
    expect(delen).toHaveLength(1);
    const u = delen[0]!.uitslag!;
    expect(u.breedte).toBeCloseTo(8 * (r.afgeleid.ak! + g) + 15, 3);
    expect(u.hoogte).toBeCloseTo(2 * 112.6 + 2 - 2, 3);
    // VK2: 7 vouwlijnen per hoek + 1 bovenrand; VK3: 7 V-inkepingen met de strook g eruit (5 hoekpunten per hoek)
    expect(u.vouwlijnen).toHaveLength(8);
    expect(u.contour).toHaveLength(6 + 7 * 5);
  });
  it("VK5: één stap “Kraag maken en bekleden” met de vouwreeks (5 fases), daarna “Kraag in de bak”; geen stap “Kraag bouwen”", () => {
    const o = ontwerp();
    const r = berekenTemplate(o);
    const k = koppen(o);
    expect(k).toContain("Kraag maken en bekleden");
    expect(k).not.toContain("Kraag bouwen");
    expect(k.indexOf("Kraag in de bak")).toBeGreaterThan(k.indexOf("Kraag maken en bekleden"));
    const v = r.bekleding.find((x) => x.id === "kraag")!;
    const keuze = berekenPapier(o, r).flatMap((p) => p.keuzes).find((x) => x.laag === "kraag")!;
    const s = handleidingStappen(o, r).find((x) => x.vlak === "kraag")!;
    const fases = vouwreeks(v, keuze.optie.delen.map((d) => d.uitslag!), stapBlokken(r, s), { t: 2, zijden: vlakIndexen(v, r.blokken) });
    expect(fases.map((f) => f.tekst.sleutel)).toEqual(["vouw.kraagPlat", "vouw.kraagDelen", "vouw.kraagRollen", "vouw.kraagOver", "vouw.kraagInBak"]);
    expect(keuze.optie.methode).toBe("strook");
  });
  it("VK6: het vlak bekleedt de kraagdelen binnen, de bovenrand en buiten", () => {
    const o = ontwerp();
    const r = berekenTemplate(o);
    const ix = vlakIndexen(r.bekleding.find((x) => x.id === "kraag")!, r.blokken);
    for (let i = 1; i <= 8; i++) expect(ix.get(`D${i}`)!.size).toBe(3);
  });
});
