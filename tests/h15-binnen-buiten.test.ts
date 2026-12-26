// H15.7 (plan 0.6.1, W2, N25): binnen en buiten per exemplaar (BZ1–BZ6).
import { describe, expect, it } from "vitest";
import { blokzijden, type Bekledingsvlak, type Zijde6 } from "../src/boxbuilder/kern/bekleding/vlakken";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { omhulling, type Blok3D } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import type { TemplateResultaat } from "../src/boxbuilder/kern/templates/type";

const par = (waarde: number) => ({ waarde, bron: "gebruiker" as const, status: "vastgezet" as const });
const zijdenVan = (r: TemplateResultaat, vlak: string, blok: string): Zijde6[] => {
  const v = r.bekleding.find((x) => x.id === vlak)!;
  return blokzijden(v, r.blokken).find((z) => z.id === blok)?.zijden ?? [];
};
const toren = (n: number, preset?: string): Ontwerp => {
  const o = nieuwOntwerpVan("bakkentoren", "nl", preset);
  o.parameters.n = par(n);
  return o;
};

/** Alle gevallen: elke kaart, de bakkentoren D1 en D5 met n = 2 … 12. */
function gevallen(): { naam: string; o: Ontwerp }[] {
  const uit = KAARTEN.map((k) => ({ naam: `${k.template}${k.preset ? ` ${k.preset}` : ""}`, o: nieuwOntwerpVan(k.template, "nl", k.preset) }));
  for (let n = 2; n <= 12; n++) {
    uit.push({ naam: `bakkentoren D1 n = ${n}`, o: toren(n) });
    uit.push({ naam: `bakkentoren D5 n = ${n}`, o: toren(n, "d5") });
  }
  return uit;
}

const AS: Record<Zijde6, [number, number]> = { links: [0, -1], rechts: [0, 1], onder: [1, -1], boven: [1, 1], achter: [2, -1], voor: [2, 1] };
const dunste = (b: Blok3D) => {
  const m = [0, 1, 2].map((i) => b.max[i]! - b.min[i]!);
  return m.indexOf(Math.min(...m));
};

describe("BZ-a, BZ-b: testgevallen", () => {
  it("BZ-a: bakkentoren D1, 5 lagen: de bodem van laag 5 heeft binnen = boven, buiten = onder", () => {
    const r = berekenTemplate(toren(5));
    expect(zijdenVan(r, "bak.binnen", "L5A")).toEqual(["boven"]);
    expect(zijdenVan(r, "bak.buiten", "L5A")).toContain("onder");
    expect(zijdenVan(r, "bak.buiten", "L5A")).not.toContain("boven");
    // ook de bovenste bak aan de andere kant
    expect(zijdenVan(r, "bak.binnen", "L4A")).toEqual(["boven"]);
  });

  it("BZ-b: D6: LZ1a binnen = +x (naar het midden van lade 1), LZ1b binnen = −x", () => {
    const r = berekenTemplate(nieuwOntwerpVan("d6", "nl"));
    expect(zijdenVan(r, "lade.binnen", "LZ1a")).toEqual(["rechts"]);
    expect(zijdenVan(r, "lade.binnen", "LZ1b")).toEqual(["links"]);
    expect(zijdenVan(r, "lade.buiten", "LZ1a")).toContain("links");
    expect(zijdenVan(r, "lade.buiten", "LZ1b")).toContain("rechts");
  });
});

describe("BZ5: geen blokzijde in twee vlakken met een andere zijde", () => {
  for (const { naam, o } of gevallen()) {
    it(naam, () => {
      const r = berekenTemplate(o);
      const fouten: string[] = [];
      const wie = new Map<string, string>();
      for (const v of r.bekleding) {
        for (const z of blokzijden(v, r.blokken)) {
          for (const s of z.zijden) {
            const k = `${z.id}.${s}`;
            const eerder = wie.get(k);
            // CH6: binnenpapier óver binnenlinnen is een bewuste laag
            const laag = (a: string, b: string) => [a, b].includes("binnenlinnen");
            if (eerder && eerder !== v.id && !laag(eerder, v.id)) fouten.push(`${k}: ${eerder} en ${v.id}`);
            else wie.set(k, v.id);
          }
        }
      }
      expect(fouten).toEqual([]);
    });
  }
});

describe("BZ6: binnen wijst naar het midden van het exemplaar, buiten ervan weg", () => {
  for (const { naam, o } of gevallen()) {
    it(naam, () => {
      const r = berekenTemplate(o);
      const { onderdelen } = onderdelenVan(r);
      const perId = new Map(r.blokken.map((b) => [b.id, b]));
      // het exemplaar van een blok: de blokken van zijn onderdeel (bij herhaling: van zijn exemplaar)
      const exemplaar = new Map<string, Blok3D[]>();
      for (const od of onderdelen) {
        for (const ex of od.exemplaren.length ? od.exemplaren : [od.blokken]) {
          // (0.9.7, stap C2, V748: zonder de trekker van de D7: een lint van 0,3 op één kant van de klep verschuift het midden van de plaat niet)
          const bl = ex.map((id) => perId.get(id)).filter((b): b is Blok3D => !!b && !b.id.startsWith("trekker."));
          for (const b of bl) exemplaar.set(b.id, bl);
        }
      }
      const fouten: string[] = [];
      for (const v of r.bekleding as Bekledingsvlak[]) {
        // vlakken die in de vlakte liggen (kast op linnen, polygoonvlakken van een helft) hebben geen bak als exemplaar
        if (v.type === "kast-buiten" || v.type === "kast-binnen" || v.type === "binnenlinnen") continue;
        for (const z of v.blokken) {
          if (z.alleen) continue;
          const b = perId.get(z.id);
          const ex = exemplaar.get(z.id);
          if (!b || !ex) continue;
          const zijden = blokzijden(v, r.blokken).find((x) => x.id === z.id && x.zijde === z.zijde)?.zijden ?? [];
          const d = dunste(b);
          const s = zijden.find((x) => AS[x][0] === d);
          if (!s) continue;
          const om = omhulling(ex);
          const midden = (om.min[d]! + om.max[d]!) / 2;
          const c = (b.min[d]! + b.max[d]!) / 2;
          if (Math.abs(c - midden) < 1e-6) continue; // een blok in het midden (schot): beide zijden
          const naarMidden = Math.sign(midden - c) === AS[s][1];
          if (naarMidden !== (z.zijde === "binnen")) fouten.push(`${v.id} ${z.id} ${z.zijde}: ${s}`);
        }
      }
      expect(fouten).toEqual([]);
    });
  }
});
