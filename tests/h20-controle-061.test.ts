// Plan 0.6.1, W9, hoofdstuk 11: controlelijst per PDF. Elk punt wordt voor elke PDF van docs/0.6.1/pdf/ nagerekend
// (dezelfde ontwerpen als tests/h20-export.test.ts). Met CONTROLE=1 schrijft de test de tabel in docs/0.6.1/controle-tabel.md.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { gvFouten, handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { grijsbordKeuze, grijsbordPerDikte } from "../src/boxbuilder/kern/kartonindeling";
import { eigenBlokken, onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { effectieveStuklijst, teSnijden } from "../src/boxbuilder/kern/stuklijst";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { vlakIndexen, vlakkenVan } from "../src/boxbuilder/kern/zicht";
import type { Aftekening } from "../src/boxbuilder/kern/aftekenen";
import { vertaal, vul, type Sleutel } from "../src/i18n";
import { gevallen } from "./exports-061";

type Uitslag = "✓" | "n.v.t." | string;
const A5 = { breedte: 148, hoogte: 210 };
const past = (d: { b: number; h: number }, f: { breedte: number; hoogte: number }) => (d.b <= f.breedte + 1e-9 && d.h <= f.hoogte + 1e-9) || (d.h <= f.breedte + 1e-9 && d.b <= f.hoogte + 1e-9);
const tekst = (t: { sleutel: string; sleutels?: Record<string, string>; waarden?: Record<string, string> }) =>
  vul(vertaal("nl", t.sleutel as Sleutel), { ...Object.fromEntries(Object.entries(t.sleutels ?? {}).map(([k, s]) => [k, vertaal("nl", s as Sleutel)])), ...(t.waarden ?? {}) });

/** De 11 punten van hoofdstuk 11 voor één ontwerp. */
function controle(naam: string, o: Ontwerp): Uitslag[] {
  const r = berekenTemplate(o);
  const s = effectieveStuklijst(o, r);
  const k = grijsbordKeuze(o.grijsbord);
  const reeksen = grijsbordPerDikte(s, k.formaten, k.instelling);
  const vellen = reeksen.flatMap((x) => x.vellen);
  const stappen = o.template === "kraagdoos" ? [] : handleidingStappen(o, r);
  const { onderdelen } = onderdelenVan(r);
  const uit: Uitslag[] = [];
  // 1. elk deel op een vel; geen "–" in de kolom Vel
  const nodig = teSnijden(s).reduce((t, x) => t + x.aantal, 0);
  uit.push(vellen.flatMap((v) => v.aftekening.delen).length === nodig ? "✓" : "✗ delen kwijt");
  // 2. A5 standaard; A4 alleen voor delen die niet op A5 passen
  // SM5 (H5.1, 0.8.3): een paar (samen geplaatst) telt als één deel: de omvattende rechthoek van zijn leden
  const blokken = (delen: Aftekening["delen"]) =>
    [...new Map(delen.map((d) => [d.paar ?? d.label, delen.filter((e) => (e.paar ?? e.label) === (d.paar ?? d.label))])).values()].map((g) => ({
      b: Math.max(...g.map((d) => d.x + d.breedte)) - Math.min(...g.map((d) => d.x)),
      h: Math.max(...g.map((d) => d.y + d.hoogte)) - Math.min(...g.map((d) => d.y)),
    }));
  const a4Nodig = vellen.filter((v) => v.naam === "A4").every((v) => blokken(v.aftekening.delen).some((d) => !past(d, A5)));
  uit.push(vellen.every((v) => v.naam === "A5" || v.naam === "A4" || v.naam === "op maat") && a4Nodig ? "✓" : "✗ A4 zonder reden");
  // 3. geen ruimte tussen twee rechthoekige delen die één snee kunnen delen: een spleet van 0 < x < 2 tussen buren is
  // een fout als een van beide delen naar de ander kan schuiven zonder een gedeelde snee aan zijn andere kant te verliezen
  let spleet = false;
  for (const v of vellen) {
    const d = v.aftekening.delen.filter((x) => x.deel.uitslag!.contour.length === 4);
    const raakt = (p: (typeof d)[number], kant: "links" | "rechts" | "boven" | "onder") =>
      d.some((c) => {
        if (c === p) return false;
        const oy = Math.min(p.y + p.hoogte, c.y + c.hoogte) - Math.max(p.y, c.y) > 1;
        const ox = Math.min(p.x + p.breedte, c.x + c.breedte) - Math.max(p.x, c.x) > 1;
        if (kant === "links") return oy && Math.abs(c.x + c.breedte - p.x) < 0.01;
        if (kant === "rechts") return oy && Math.abs(p.x + p.breedte - c.x) < 0.01;
        if (kant === "boven") return ox && Math.abs(c.y + c.hoogte - p.y) < 0.01;
        return ox && Math.abs(p.y + p.hoogte - c.y) < 0.01;
      });
    for (const a of d) for (const b of d) {
      if (a === b) continue;
      const overlapY = Math.min(a.y + a.hoogte, b.y + b.hoogte) - Math.max(a.y, b.y) > 1;
      const gx = b.x - (a.x + a.breedte);
      const overlapX = Math.min(a.x + a.breedte, b.x + b.breedte) - Math.max(a.x, b.x) > 1;
      const gy = b.y - (a.y + a.hoogte);
      if (overlapY && gx > 0.01 && gx < 1.99 && (!raakt(a, "links") || !raakt(b, "rechts"))) spleet = true;
      if (overlapX && gy > 0.01 && gy < 1.99 && (!raakt(a, "boven") || !raakt(b, "onder"))) spleet = true;
    }
  }
  uit.push(spleet ? "✗ spleet" : "✓");
  const gv = o.template === "kraagdoos" ? [] : gvFouten(o, r, stappen);
  // 4. schotten: eigen stap per gastheer, vóór het samenvoegen, met een eigen vakdiagram
  const schotten = onderdelen.filter((x) => x.soort === "schotten");
  if (schotten.length === 0) uit.push("n.v.t.");
  else {
    const ok = schotten.every((x) => stappen.some((st) => st.samenvoeging?.startsWith("schottenPlaatsen") && st.segment && st.id.endsWith(x.id.slice("schotten.".length))));
    uit.push(ok && !gv.some((f) => f.startsWith("GV4")) ? "✓" : "✗ schotten");
  }
  // 5. inzetten los bekleed, daarna geplaatst; geen binnenbekleding na een inzet
  uit.push(gv.some((f) => /^GV[12]/.test(f)) ? "✗ inzet" : "✓");
  // 6. geen zin over schotten, lusjes of scharnieren zonder die delen (TX4)
  let tx = true;
  for (const st of stappen) {
    const x = onderdelen.find((d) => d.id === st.onderdeel);
    if (!x) continue;
    const u = tekst(st.uitleg).toLowerCase();
    const heeftSchotten = x.soort === "schotten" || onderdelen.some((d) => d.gastheer?.id === x.id) || (o.template === "d6" && x.id === "romp");
    // H27.25, LI2 (0.9.3): een valse bodem en een losse wand hebben een lusje van lint (een blok "lusjeLint.…")
    const lusjeLint = x.blokken.some((id) => id.startsWith("lusjeLint."));
    if ((/schot/.test(u) && !heeftSchotten) || (/lusje/.test(u) && x.soort !== "lade" && !lusjeLint)) tx = false;
  }
  uit.push(tx ? "✓" : "✗ tekst");
  // 7. linnen stroken op de pagina Linnen (geen scharnierstrook bij een ander papier)
  const papier = berekenPapier(o, r);
  const strookElders = papier.filter((p) => p.papier.soort !== "linnen").some((p) => p.keuzes.some((kz) => kz.optie.delen.some((d) => d.uitslag?.naam === "scharnier")));
  const heeftStroken = (r.linnenScharnieren ?? []).length > 0;
  uit.push(!heeftStroken ? "n.v.t." : strookElders ? "✗ strook bij sierpapier" : "✓");
  // 8. kast plat: alle platen in één rij (K4 achter K3 bij het kabinet)
  const kast = onderdelen.find((x) => x.soort === "kast");
  if (!kast) uit.push("n.v.t.");
  else {
    const platen = eigenBlokken(r, kast).filter((b) => b.materiaal === "karton" && !b.volgt && b.groep !== "pen");
    const y = platen.map((b) => b.min[1]);
    uit.push(y.every((w) => Math.abs(w - y[0]!) < 0.01) ? "✓" : "✗ kast niet plat");
  }
  // 9. bakkentoren: helft binnen vóór de bakken; bodem van elke bak binnen in binnenpapier
  if (o.template !== "bakkentoren") uit.push("n.v.t.");
  else {
    const i = (id: string) => stappen.findIndex((st) => st.id === id);
    const volgorde = i("helftA.binnen:helftA.binnen") < i("samen.bakkenVerlijmen") && i("helftB.binnen:helftB.binnen") < i("samen.bakkenVerlijmen");
    const binnen = alleVlakken(o, r).filter((v) => /^bak\d*\.binnen$/.test(v.id));
    const bodems = r.blokken.filter((b) => /^L\d+A$/.test(b.id));
    const boven = bodems.every((b) => binnen.some((v) => vlakkenVan(b).some((f) => f.normaal[1] > 0.99 && vlakIndexen(v, r.blokken).get(b.id)?.has(f.index))));
    uit.push(volgorde && boven ? "✓" : "✗ bakkentoren");
  }
  // 10. veelhoekbak: kraagpapier in één stuk met vouwlijnen en insnijdingen
  const kraag = papier.flatMap((p) => p.keuzes).find((kz) => kz.laag === "kraag" && o.template === "veelhoek");
  if (!kraag) uit.push("n.v.t.");
  else {
    const u = kraag.optie.delen[0]!.uitslag!;
    uit.push(kraag.optie.delen.length === 1 && u.vouwlijnen.length > 1 && u.contour.length > 8 ? "✓" : "✗ kraag");
  }
  // 11. vrij boetseren: maten in stuklijst en tekeningen = maten in 3D (het vrij-bestand is na Doorvoeren geëxporteerd)
  // (MT55, V423: de kaart modulair-vrijeVorm is geen vrij boetseren)
  uit.push(/vrij/.test(naam) && !naam.startsWith("modulair-") ? (s.karton.find((d) => d.code === "RA")?.breedte === 35 ? "✓" : "✗ vrij") : "n.v.t.");
  return uit;
}

describe("Hoofdstuk 11: controlelijst per PDF", () => {
  const rijen: string[] = [];
  for (const { naam, o } of gevallen()) {
    it(naam, () => {
      const uit = controle(naam, o);
      rijen.push(`| ${naam} | ${uit.join(" | ")} |`);
      expect(uit.filter((x) => x.startsWith("✗"))).toEqual([]);
    });
  }
  it.skipIf(!process.env.CONTROLE)("tabel schrijven", () => {
    writeFileSync("docs/0.6.1/controle-tabel.md", ["| PDF | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |", ...rijen].join("\n") + "\n");
  });
});
