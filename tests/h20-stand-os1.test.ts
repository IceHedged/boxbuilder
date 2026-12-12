// H20.5 (plan 0.6, Z4): AZ4 "open = één bron" (test OS1) en AZ7 "dunne platen blijven dun".
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { maakBoom, zetDekselGroep, zetLadeGroep, zetScharnieren } from "../src/boxbuilder/drie-d/boom";
import { handleidingBlokken } from "../src/boxbuilder/kern/handleiding";
import { TEMPLATES, type TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { blokMaten, hoekenVan, type Blok3D } from "../src/boxbuilder/kern/ruimte";
import { standBij, standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../src/boxbuilder/kern/templates";

const gevallen: [TemplateId, string | undefined][] = TEMPLATES.flatMap((id) => [[id, undefined] as [TemplateId, undefined], ...TEMPLATE_INFO[id].presets.map((p) => [id, p.id] as [TemplateId, string])]);

/** De blokhoeken zoals de 3D-weergave ze toont (bewegingsboom van Three.js). */
function hoeken3D(blokken: Blok3D[], r: ReturnType<typeof berekenTemplate>, t: number): Map<string, THREE.Vector3[]> {
  const model = new THREE.Group();
  const deksel = new THREE.Group();
  model.add(deksel);
  const boom = maakBoom(model, deksel, blokken, r);
  const delen = new Map<string, THREE.Group>();
  for (const b of blokken) {
    const deel = new THREE.Group();
    deel.position.set((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2);
    boom.plaats(b, deel);
    delen.set(b.id, deel);
  }
  const s = standBij(r, t);
  // AZ4, MR29: zoals de Studio (schuif Alles): de stand per scharnier uit standBij
  zetScharnieren(boom, s.open, null, s.scharnieren);
  for (const x of boom.ladeGroepen.values()) zetLadeGroep(x, s.lades[x.l.id] ?? 0);
  zetDekselGroep(boom.deksel, s.deksel);
  model.updateMatrixWorld(true);
  const uit = new Map<string, THREE.Vector3[]>();
  for (const b of blokken) {
    const midden = new THREE.Vector3((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2);
    uit.set(b.id, hoekenVan(b).map((p) => new THREE.Vector3(...p).sub(midden).applyMatrix4(delen.get(b.id)!.matrixWorld)));
  }
  return uit;
}

describe("AZ4, OS1: voorblad open = 3D open", () => {
  it.each(gevallen)("%s %s", (id, preset) => {
    const o = nieuwOntwerpVan(id, "nl", preset);
    const r = berekenTemplate(o);
    const blokken = handleidingBlokken(r);
    for (const t of [1, 0.5]) {
      const drie = hoeken3D(blokken, r, t);
      const voorblad = standVan(r, t, blokken);
      for (const b of voorblad) {
        const verwacht = drie.get(b.id)!;
        hoekenVan(b).forEach((p, i) => {
          const q = verwacht[i]!;
          expect(Math.max(Math.abs(p[0] - q.x), Math.abs(p[1] - q.y), Math.abs(p[2] - q.z)), `${b.id} hoek ${i} bij ${t}`).toBeLessThan(0.01);
        });
      }
    }
  });
});

describe("AZ7: dunne platen blijven dun", () => {
  const PLATEN = /^(K[0-4]|P[1-3]|S[12]|E\d?|F\d?)$/;
  it.each(gevallen)("%s %s: kleinste blokmaat = t in elke stand", (id, preset) => {
    const o = nieuwOntwerpVan(id, "nl", preset);
    const r = berekenTemplate(o);
    const t = o.instellingen.t ?? 2;
    for (const stand of [0, 0.3, 0.5, 1]) {
      for (const b of standVan(r, stand).filter((x) => PLATEN.test(x.code) && x.materiaal === "karton" && !x.prisma && !x.vorm?.prisma)) {
        const dichtBlok = r.blokken.find((x) => x.id === b.id)!;
        // de dikte in de gesloten stand is de maat van de plaat (t of de dikte van een chitsuplaat)
        const dikte = blokMaten(dichtBlok)[0];
        expect(blokMaten(b)[0], `${b.id} bij ${stand}`).toBeCloseTo(dikte, 6);
        // een beklede kraag (k = t + 2p) en de chitsuplaten hebben een eigen dikte
        if (id !== "chitsu" && b.groep !== "kraag") expect(dikte, b.id).toBeCloseTo(t, 6);
      }
    }
  });

  it("O2: K3 is een dunne plaat in stand 0 en 1 (geen dik blok)", () => {
    const o = nieuwOntwerpVan("o2", "nl");
    const r = berekenTemplate(o);
    for (const stand of [0, 1]) {
      const k3 = standVan(r, stand).find((b) => b.id === "K3")!;
      const [d, b, l] = blokMaten(k3);
      expect(d).toBeCloseTo(2, 6);
      expect(b).toBeCloseTo(102, 6);
      expect(l).toBeCloseTo(145.5, 6);
    }
  });
});
