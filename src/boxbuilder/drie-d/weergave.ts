// Interactieve 3D-weergave (bouwplan H1: Three.js, alleen in de app).
// Draaien, zoomen, deksel open en dicht, een kleur per papiersoort (bouwplan H2).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { omhulling, type Blok3D } from "./blokken";
import { themaGewijzigd, themaKleur } from "../../gedeeld/thema";
import { type Ladebeweging, type Scharnier, type SleepAs, type Vec3 } from "../kern/ruimte";
import { eigenDoos, maakBoom, zetDekselGroep, zetLadeGroep, zetScharnieren, type Boom } from "./boom";
import { lusPlat } from "../kern/modulair/lus";
import { platteLussen } from "./lussen";
import { raamGeometrie } from "./raam";
import { GROEP_LUS } from "../kern/modulair/modules";
import { ZIJDEN6, type Zijde6 } from "../kern/bekleding/vlakken";
import { vlakkenVan } from "../kern/zicht";
import { papierAssen, uvVanPunt, type Draai } from "../kern/bekleding/papieruv";
import { stukRanden } from "../kern/stuk";

/**
 * H16.4, punt 5; H16.6, PZ1, PZ2: kleur per zijvlak (blok-id → index uit `vlakkenVan` → kleur). Een doos: 0 … 5 in de
 * volgorde +x, −x, +y, −y, +z, −z (ZIJDEN6); een prisma: 2 kappen en dan de zijden.
 */
export type Zijdekleuren = Record<string, Record<number, string | ZijdePapier>>;

/**
 * H26, PR6 (plan 0.8.2): een zijde met een papier uit de bibliotheek: de kleur (zolang de scan laadt of als hij
 * ontbreekt, PR7) en de maat van het vel, de draai (PO1) en het midden van het bekledingsvlak (PR4).
 */
export interface ZijdePapier {
  kleur: string;
  papier: { bibliotheek: string; breedte: number; hoogte: number; draai: Draai; midden: Vec3 };
}

/** Plan 0.2, hoofdstuk 9: scharnieren en lades van het model. */
export interface Beweging {
  scharnieren?: Scharnier[];
  lades?: Ladebeweging[];
  /**
   * H27.25, KT1, KT3 (bouwplan 0.9, 0.9.3): de linten van een klepstop: het punt op de klep (draait mee met het scharnier
   * `draai`) en het punt op de zijkant, in de dichte stand. 3D tekent het lint als een lijn ertussen.
   */
  linten?: { draai: string; klep: Vec3; zijkant: Vec3 }[];
  /** MR20, HZ4 (0.9.7, stap D; V839): per losse bak haar blokken (`losseBakken`): van een bedekte bak liggen beide lussen plat. */
  bakken?: string[][];
}

/** H21, SZ1–SZ5: weergave "Scharnieren": grijsbord doorzichtig, stroken in de accentkleur, assen gestippeld. */
export interface ScharnierWeergave {
  aan: boolean;
  assen: { punt: Vec3; richting: Vec3; lengte: number; draai?: string }[];
  /** SZ3: de aangeklikte strook licht op. */
  gekozen?: string | null;
}

// SZ2: vaste accentkleur van de linnen scharnieren; een gekozen strook licht op
/** Bouwplan 0.8.4 (GD4, KL3): de scharnieren in vermiljoen uit het thema (was roze #d6336c). */
function vermiljoen(): string {
  return themaKleur("--vermiljoen"); // IN4: de enige weg naar een kleur van de UI
}
/** Plan 0.9.8, IN4: een token van thema.css als getal voor three.js (0xrrggbb). */
const tokenHex = (naam: string): number => Number.parseInt(themaKleur(naam).slice(1), 16);
const KLEUR_SCHARNIER = (): number => tokenHex("--vermiljoen");
const KLEUR_SCHARNIER_GEKOZEN = 0xff9f1c;
// SZ2: het grijsbord wordt 35 % doorzichtig
const DOORZICHTIG = 0.35;

// H6: grijsbord grijs.
const KLEUR_KARTON = 0x9a9a96;
const KLEUR_PAPIER = 0xe8dcc8;
// Plan 0.9.8, IN3 (U2, besluit K2): de kleuren van de 3D-ruimte komen uit thema.css. Het vlak is het werkvlak en de
// assen zijn inkt, in beide thema's. De lijn, de greep, de pijl en de botsing liggen op het model en zijn de waarden
// van vóór 0.9.8 (#3a3a3a, #1f6feb, #d9822b, #d03030). De materialen, het licht en de arcering blijven vast (IN1).
const KLEUR_RUIMTE = (): number => tokenHex("--ruimte");
const KLEUR_RAND = (): number => tokenHex("--ruimte-lijn");
const KLEUR_AS = (): number => tokenHex("--ruimte-as");
const KLEUR_GREEP = (): number => tokenHex("--ruimte-greep");
const KLEUR_PIJL = (): number => tokenHex("--ruimte-pijl");
const KLEUR_BOTSING = (): number => tokenHex("--ruimte-botsing");

export class Weergave {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(35, 1, 1, 10000);
  private readonly controls: OrbitControls;
  private readonly model = new THREE.Group();
  private readonly deksel = new THREE.Group();
  private readonly waarneming: ResizeObserver;
  private dekselOpen = 0; // 0 = dicht, 1 = open
  private dekselDoel = 0;
  private dekselBoom: Boom["deksel"] = { groep: this.deksel, midden: new THREE.Vector3(), opzij: 0, hoogte: 0, optil: 0, ids: new Set() };
  private readonly kader = { midden: new THREE.Vector3(), straal: 0 };
  /** Zolang de gebruiker niet zelf draait of zoomt, past de camera zich aan het venster aan. */
  private zelfBewogen = false;
  /** V846: de gebruiker houdt de camera vast (tussen "start" en "end" van OrbitControls); `kadert`: de app zet haar zelf. */
  private camerahand = false;
  private kadert = false;
  private frame = 0;
  private weg = false;
  private eersteKeer = true;
  // H12.3, H12.5: segment kiezen door te klikken; schot slepen in het bovenaanzicht (SL9).
  private readonly raycaster = new THREE.Raycaster();
  private blokPerId = new Map<string, Blok3D>();
  private boven = false;
  private sleep: { blok: Blok3D; as: 0 | 2; start: number; y: number } | null = null;
  private klik: { blok: Blok3D; x: number; y: number; zijde?: number | null; punt?: Vec3 | null } | null = null;
  /** SG3: het deel waar de greep (het bolletje) bij hoort. */
  private greepBlok: string | null = null;
  /** Rooktest (V580): de greep staat in beeld. */
  get greepInBeeld(): boolean {
    return this.greep.visible;
  }
  onKies?: (b: Blok3D, zijde?: number, extra?: { punt: Vec3 | null; alt: boolean; dubbel: boolean }) => void;
  // H27, MU2–MU5: een gereedschap dat een cel aanwijst: het punt onder de muis (in de maten van het ontwerp)
  private wijzen = false;
  onWijs?: (raak: { blok: Blok3D; punt: Vec3 } | null) => void;
  private readonly geest = new THREE.Group();
  private vorigeKlik = 0;
  // H8, plan 0.2 hoofdstuk 8: vrij boetseren: vlak verschuiven met pijlen, deel verslepen
  private vrij = false;
  private selectie: string | null = null;
  private readonly grepen = new THREE.Group();
  private vlakSleep: { id: string; vlak: string; as: 0 | 1 | 2; start: THREE.Vector2; perMm: THREE.Vector2 } | null = null;
  private deelSleep: { id: string; y: number; start: THREE.Vector3 } | null = null;
  onVlak?: (id: string, vlak: string, as: "x" | "y" | "z", deltaMm: number, klaar: boolean) => void;
  onVerplaats?: (id: string, dx: number, dz: number, klaar: boolean) => void;
  onSleep?: (b: Blok3D, deltaMm: number, klaar: boolean, fijn: boolean) => void;
  // SG3–SG6: pen, lus en lusje verslepen langs één as; dubbelklik = terug naar automatisch
  private greep = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), new THREE.MeshBasicMaterial({ color: KLEUR_GREEP(), depthTest: false }));
  private sluitSleep: { blok: Blok3D; bezig: boolean; start: THREE.Vector2; perMm: THREE.Vector2; perMm2?: THREE.Vector2 } | null = null;
  onSluiting?: (s: SleepAs, deltaMm: number, klaar: boolean, opties: { fijn: boolean; alleen: boolean; delta2?: number }) => void;
  onSluitingAuto?: (s: SleepAs) => void;
  private vorigeGreep: { id: string; tijd: number } | null = null;
  /** MO5: na elk beeld (camera, zoom, open en dicht): de maatlijnen volgen. */
  onTeken?: () => void;

  constructor(private readonly houder: HTMLElement) {
    // LG3: het doek kán doorzichtig (alpha: true), maar wist standaard dekkend (alfa 1): het beeld is dan gelijk aan vroeger
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.zetAchtergrond();
    houder.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb0a890, 2.2));
    const zon = new THREE.DirectionalLight(0xffffff, 1.6);
    zon.position.set(300, 600, 400);
    this.scene.add(zon);
    this.scene.add(this.model);
    this.scene.add(this.grepen);
    this.scene.add(this.geest);
    this.greep.visible = false;
    this.greep.renderOrder = 5;
    this.scene.add(this.greep);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    // V846 (0.9.7, stap D): pas als de gebruiker de camera echt draait, schuift of zoomt, volgt zij het model niet meer; een klik
    // (ook om een cel te kiezen) telt niet
    this.controls.addEventListener("start", () => (this.camerahand = true));
    this.controls.addEventListener("end", () => (this.camerahand = false));
    this.controls.addEventListener("change", () => {
      if (this.camerahand && !this.kadert) this.zelfBewogen = true;
      this.vraagTeken();
    });

    const doek = this.renderer.domElement;
    doek.addEventListener("pointerdown", this.neer);
    doek.addEventListener("pointermove", this.beweeg);
    doek.addEventListener("pointerup", this.op);
    doek.addEventListener("pointerleave", this.verlaat);
    doek.addEventListener("dblclick", this.dubbel);

    this.waarneming = new ResizeObserver(() => this.pasGrootteAan());
    this.waarneming.observe(houder);
    this.pasGrootteAan();
    this.vraagTeken();
    // IN4: bij een wissel van het thema opnieuw tekenen (vernietig() meldt af)
    this.themaAf = themaGewijzigd(() => this.themaOpnieuw());
  }

  private readonly themaAf: () => void;
  private doorzichtig = false;
  private laatsteGeest: { nieuw: Blok3D[]; weg: Blok3D[] } = { nieuw: [], weg: [] };

  /** IN3: de achtergrond van de ruimte; LG3: met het logo erachter wist het doek naar alfa 0. */
  private zetAchtergrond(): void {
    this.renderer.setClearColor(KLEUR_RUIMTE(), this.doorzichtig ? 0 : 1);
  }

  /**
   * Plan 0.9.8, LG3: met `aan` is het doek doorzichtig waar geen model staat (het logo van de CSS-laag is dan te zien);
   * zonder is het dekkend, zoals vóór 0.9.8. De houder krijgt in dat geval zelf de kleur var(--ruimte) (CSS).
   */
  zetDoorzichtig(aan: boolean): void {
    if (this.doorzichtig === aan) return;
    this.doorzichtig = aan;
    this.zetAchtergrond();
    this.vraagTeken();
  }

  /** IN4: het thema is gewisseld: de achtergrond, de greep en de scène krijgen de nieuwe kleuren; de camera blijft staan. */
  private themaOpnieuw(): void {
    if (this.weg) return;
    this.zetAchtergrond();
    this.greep.material.color.setHex(KLEUR_GREEP());
    // de arcering leest --vermiljoen: bij een wissel een nieuwe textuur (de oude vrijgeven)
    this.arceerTex?.dispose();
    this.arceerTex = null;
    // zoals herkader(), maar zonder eersteKeer en zelfBewogen: de kijkhoek en de zoom blijven
    this.toon(this.laatste.blokken, this.laatste.kleuren, this.laatste.beweging, this.laatste.zijden, this.laatste.scharnierWeergave);
    this.zetGeest(this.laatsteGeest.nieuw, this.laatsteGeest.weg);
    this.vraagTeken();
  }

  /** Bouwt het model opnieuw op uit de blokken; de kijkhoek blijft staan. */
  // K7, MU27: de doorsnede (0 … 1) en haar snijvlak (normaal naar achter: alles vóór het vlak valt weg)
  private doorsnede = 0;
  private snijvlak: THREE.Plane | null = null;
  private laatste: { blokken: Blok3D[]; kleuren: Record<string, string>; beweging?: Beweging; zijden?: Zijdekleuren; scharnierWeergave?: ScharnierWeergave } = { blokken: [], kleuren: {} };
  /** SZ5: "Half open": elke klep op deze hoek (radialen); null = de schuif "open – dicht" geldt. */
  private vasteHoek: number | null = null;
  private scharnierAan = false;
  /** H16.4, punt 4: penseel aan; bij hover meldt de weergave blok en zijde. */
  private penseel = false;
  onZweef?: (b: Blok3D | null, zijde: number | null) => void;
  private scharnierGroepen = new Map<string, { groep: THREE.Group; s: Scharnier }>();
  private ladeGroepen = new Map<string, { groep: THREE.Group; tegen?: THREE.Group; l: Ladebeweging }>();
  private openStand = 0;
  /** Bouwplan 0.8.6, B6 (O9): de lussen staand (open doos) en plat (dichte doos). */
  private lusDelen: { deel: THREE.Object3D; plat: boolean; lus: string }[] = [];
  /** O-097-9 (V839): de lussen die in deze stand plat liggen. */
  private lussenPlatNu: string[] = [];
  /** H27.25, KT1: de linten van de klepstop: de lijn en haar twee ankers (het ene draait mee met de klep). */
  private lintLijnen: { lijn: THREE.Line; klep: THREE.Object3D; zijkant: THREE.Object3D }[] = [];
  private ladeStand: Record<string, number> = {};

  private vlakPerId = new Map<string, THREE.Mesh>();
  private rood: string[] = [];
  /** PR6: één textuur per bibliotheekpapier, gedeeld door alle vlakken (null = laadt nog of ontbreekt). */
  private texturen = new Map<string, { tex: THREE.Texture | null }>();
  /** PR6: het werkbeeld van een bibliotheekpapier (null = niet gevonden, B4). */
  papierBron?: (id: string) => Promise<Blob | null>;
  /** PR9: na elk beeld (de rooktest leest de kleuren). */
  naToon?: () => void;

  /** PR6: de textuur van een bibliotheekpapier; de eerste vraag start het laden. */
  private textuur(id: string): THREE.Texture | null {
    const t = this.texturen.get(id);
    if (t) return t.tex;
    const item: { tex: THREE.Texture | null } = { tex: null };
    this.texturen.set(id, item);
    void this.laadTextuur(id, item);
    return null;
  }

  /** PR6: werkbeeld → Blob → createImageBitmap (geen asset-protocol nodig); wrap, sRGB, mipmaps, anisotropie. */
  private async laadTextuur(id: string, item: { tex: THREE.Texture | null }): Promise<void> {
    let blob: Blob | null = null;
    try {
      blob = (await this.papierBron?.(id)) ?? null;
    } catch {
      blob = null;
    }
    // PR7: ontbreekt het werkbeeld, dan blijft de kleur (geen foutmelding in 3D)
    if (!blob || this.weg || this.texturen.get(id) !== item) return;
    let beeld: ImageBitmap;
    try {
      // v = 1 is de bovenkant van de scan (PR3)
      beeld = await createImageBitmap(blob, { imageOrientation: "flipY" });
    } catch {
      return;
    }
    if (this.weg || this.texturen.get(id) !== item) {
      beeld.close();
      return;
    }
    const tex = new THREE.Texture(beeld);
    tex.flipY = false;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    tex.needsUpdate = true;
    item.tex = tex;
    this.toon(this.laatste.blokken, this.laatste.kleuren, this.laatste.beweging, this.laatste.zijden, this.laatste.scharnierWeergave);
  }

  /** PR7, PR8: de bibliotheek is veranderd: alle texturen opnieuw laden. */
  herlaadPapier(): void {
    for (const t of this.texturen.values()) t.tex?.dispose();
    this.texturen.clear();
    this.toon(this.laatste.blokken, this.laatste.kleuren, this.laatste.beweging, this.laatste.zijden, this.laatste.scharnierWeergave);
  }

  /** PR1, PR6: het materiaal van één zijvlak: kleur, of de scan als textuur. */
  private zijdeMateriaal(z: string | ZijdePapier | undefined, b: Blok3D, gebruikt: Set<string>): THREE.MeshStandardMaterial {
    if (z === undefined) return new THREE.MeshStandardMaterial({ color: b.materiaal === "karton" ? KLEUR_KARTON : KLEUR_PAPIER, roughness: 0.9 });
    if (typeof z === "string") return new THREE.MeshStandardMaterial({ color: z, roughness: 0.9 });
    gebruikt.add(z.papier.bibliotheek);
    const tex = this.textuur(z.papier.bibliotheek);
    if (!tex) return new THREE.MeshStandardMaterial({ color: z.kleur, roughness: 0.9 });
    const m = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.9 });
    // PR9: de rooktest leest de id van het bibliotheekpapier
    m.userData.bibliotheek = z.papier.bibliotheek;
    return m;
  }

  /**
   * PR2–PR5: UV's van de zijvlakken met een bibliotheekpapier: wereldmaten in mm (gesloten stand) langs "rechts" en
   * "boven" (PR3), met het midden van het bekledingsvlak (PR4). De UV's horen bij de geometrie: een klep die draait,
   * neemt het patroon mee (PR5).
   */
  private static zetUv(g: THREE.BufferGeometry, b: Blok3D, perZijde: Record<number, string | ZijdePapier>): void {
    if (!Object.values(perZijde).some((z) => typeof z === "object")) return;
    const pos = g.getAttribute("position");
    const nor = g.getAttribute("normal");
    let uv = g.getAttribute("uv") as THREE.BufferAttribute | undefined;
    if (!uv) {
      uv = new THREE.Float32BufferAttribute(new Float32Array(pos.count * 2), 2);
      g.setAttribute("uv", uv);
    }
    const index = g.getIndex();
    const c: Vec3 = [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2];
    for (const groep of g.groups) {
      const z = perZijde[groep.materialIndex ?? -1];
      if (!z || typeof z === "string") continue;
      const punten = new Set<number>();
      for (let k = groep.start; k < groep.start + groep.count; k++) punten.add(index ? index.getX(k) : k);
      const eerste = punten.values().next().value;
      if (eerste === undefined) continue;
      const assen = papierAssen([nor.getX(eerste), nor.getY(eerste), nor.getZ(eerste)], z.papier.draai);
      for (const v of punten) {
        const [u, w] = uvVanPunt([pos.getX(v) + c[0], pos.getY(v) + c[1], pos.getZ(v) + c[2]], assen, z.papier.midden, z.papier);
        uv.setXY(v, u, w);
      }
    }
    uv.needsUpdate = true;
  }

  /** PR9: de UV's van een zijvlak (voor de tests). */
  uvVan(blokId: string, zijde: number): [number, number][] {
    const vlak = this.vlakPerId.get(blokId);
    if (!vlak) return [];
    const g = vlak.geometry;
    const uv = g.getAttribute("uv");
    const index = g.getIndex();
    const groep = g.groups.find((x) => x.materialIndex === zijde);
    if (!uv || !groep) return [];
    const punten = new Set<number>();
    for (let k = groep.start; k < groep.start + groep.count; k++) punten.add(index ? index.getX(k) : k);
    return [...punten].map((v) => [uv.getX(v), uv.getY(v)]);
  }

  /** KB3: onderdelen die bij de huidige stand botsen, worden rood. */
  zetRood(ids: string[]): void {
    this.rood = ids;
    const set = new Set(ids);
    const botsing = KLEUR_BOTSING();
    for (const [id, vlak] of this.vlakPerId) {
      for (const m of [vlak.material].flat() as THREE.MeshStandardMaterial[]) {
        m.userData.basis ??= m.color.getHex();
        m.color.setHex(set.has(id) ? botsing : (m.userData.basis as number));
      }
    }
    this.vraagTeken();
  }

  /**
   * Bouwplan 0.8.4, DW2: het gekozen deel gloeit in vermiljoen (mengsel met zijn eigen kleur); de andere delen van
   * hetzelfde segment (lade, bak) licht. Een gloed (emissive), zodat de kleur van het papier en het rood blijven.
   */
  zetGekozen(deel: string | null): void {
    this.gekozen = deel;
    const blok = deel ? this.blokPerId.get(deel) : undefined;
    const segment = blok?.segment;
    const kleur = new THREE.Color(vermiljoen());
    for (const [id, vlak] of this.vlakPerId) {
      const b = this.blokPerId.get(id);
      const sterkte = id === deel ? 0.55 : segment && b?.segment === segment ? 0.15 : 0;
      for (const m of [vlak.material].flat() as THREE.MeshStandardMaterial[]) {
        if (!m.emissive) continue;
        m.emissive.copy(sterkte > 0 ? kleur : new THREE.Color(0x000000));
        m.emissiveIntensity = sterkte;
      }
    }
    this.vraagTeken();
  }
  private gekozen: string | null = null;

  /** Camera opnieuw om het model zetten (bijv. na een andere template). */
  herkader(): void {
    this.eersteKeer = true;
    this.zelfBewogen = false;
    this.toon(this.laatste.blokken, this.laatste.kleuren, this.laatste.beweging, this.laatste.zijden, this.laatste.scharnierWeergave);
  }

  /** SZ2: één textuur voor alle gearceerde stroken; material.dispose() ruimt een map niet op, dus hier bewaard en vrijgegeven. */
  private arceerTex: THREE.CanvasTexture | null = null;

  /** SZ2: arcering voor een binnenscharnier (schuine strepen in de accentkleur). */
  private static arcering(): THREE.CanvasTexture {
    const doek = document.createElement("canvas");
    doek.width = doek.height = 32;
    const c = doek.getContext("2d")!;
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 32, 32);
    c.strokeStyle = vermiljoen();
    c.lineWidth = 6;
    for (let i = -32; i <= 64; i += 12) {
      c.beginPath();
      c.moveTo(i, 0);
      c.lineTo(i + 32, 32);
      c.stroke();
    }
    const tex = new THREE.CanvasTexture(doek);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    return tex;
  }

  toon(blokken: Blok3D[], kleuren: Record<string, string> = {}, beweging?: Beweging, zijden?: Zijdekleuren, scharnierWeergave?: ScharnierWeergave): void {
    this.laatste = { blokken, kleuren, ...(beweging ? { beweging } : {}), ...(zijden ? { zijden } : {}), ...(scharnierWeergave ? { scharnierWeergave } : {}) };
    this.scharnierAan = scharnierWeergave?.aan ?? false;
    // SG3 (0.9.6, stap D; V580): de greep (het bolletje) hoort bij een pen, lus of lusje onder de muis: is dat deel er niet
    // meer (een ander ontwerp geopend, het lusje weg), dan is de greep ook weg
    if (this.greep.visible && !blokken.some((b) => b.id === this.greepBlok && b.sleep)) {
      this.greep.visible = false;
      this.greepBlok = null;
    }
    for (const groep of [this.model, this.deksel]) {
      for (const kind of [...groep.children]) {
        if (kind === this.deksel) continue;
        groep.remove(kind);
        kind.traverse((o) => {
          if (o instanceof THREE.Mesh || o instanceof THREE.Line) {
            o.geometry.dispose();
            for (const m of [o.material].flat() as THREE.Material[]) m.dispose();
          }
        });
      }
    }
    this.model.add(this.deksel);
    this.blokPerId = new Map(blokken.map((b) => [b.id, b]));
    this.vlakPerId.clear();
    // PR8: de texturen die in dit beeld gebruikt worden; de andere gaan weg
    const gebruikt = new Set<string>();

    // Hoofdstuk 9, AZ4: de bewegingsboom (scharnieren, lades, los deksel) komt uit boom.ts, met de maten uit de kern
    const boom = maakBoom(this.model, this.deksel, blokken, beweging);
    this.scharnierGroepen = boom.scharnierGroepen;
    this.ladeGroepen = boom.ladeGroepen;
    this.dekselBoom = boom.deksel;
    this.maakLinten(beweging?.linten ?? []);

    // B6 (O9): elke lus van band ook plat (`lusPlat`); `zetLussen` toont de staande of de platte
    this.lusDelen = [];
    const plat = new Set<string>();
    const lussen = new Set<string>();
    const vanLus = new Map<string, string>();
    const metPlat = blokken.flatMap((b) => {
      const wand = b.groep === GROEP_LUS && b.volgt ? this.blokPerId.get(b.volgt) : undefined;
      if (!wand) return [b];
      lussen.add(b.id);
      const p = lusPlat(b, wand);
      for (const x of p) (plat.add(x.id), vanLus.set(x.id, b.id));
      return [b, ...p];
    });
    // H30, OP7: een plaat met een gat (blokken van één stuk) krijgt één omtrek, zonder naad
    const stukLijnen = metPlat.some((b) => b.stuk !== undefined) ? stukRanden(metPlat) : new Map<string, [Vec3, Vec3][]>();
    for (const b of metPlat) {
      // ZN2 (0.9.6, stap D; V577): een arm van de zwenkniveaus staat schuin: 3D tekent zijn echte doos (`vorm`, AZ7), niet
      // de omvattende doos. Alleen de armen: elk ander blok met een vorm blijft zoals het was (G22)
      const echt = eigenDoos(b);
      const maat = echt ? new THREE.Vector3(...echt.maat) : new THREE.Vector3(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]);
      // SI3 (0.9.6, stap D; V581): het bord van een etiketvak met zijn venster (een echt gat), niet als dichte plaat
      const raam = b.venster && !b.prisma && !echt ? raamGeometrie([maat.x, maat.y, maat.z], b.venster.rand) : null;
      const geometrie = b.prisma ? Weergave.prisma(b) : (raam?.vlak ?? new THREE.BoxGeometry(maat.x, maat.y, maat.z));
      // Kleur van het papier van de laag; zonder papier grijsbord grijs (H6).
      // B5: een uitzondering (eigen maat) en een vrij onderdeel vallen op
      const basis = b.uitzondering ? 0xd9a441 : b.vrij ? 0x8fb3a0 : (kleuren[b.groep] ?? (b.materiaal === "karton" ? KLEUR_KARTON : KLEUR_PAPIER));
      const perZijde = zijden?.[b.id];
      // H16.4, punt 5: elke blokzijde de kleur van haar papiersoort; niet bekleed: grijsbord
      const isStrook = b.groep === "scharnier-buiten" || b.groep === "scharnier-binnen";
      const gekozenStrook = isStrook && scharnierWeergave?.gekozen && b.id.startsWith(`${scharnierWeergave.gekozen}:`);
      const materiaal = isStrook
        ? new THREE.MeshStandardMaterial({
            // SZ2: buitenscharnier vol, binnenscharnier gearceerd; SZ3: gekozen strook licht op
            color: gekozenStrook ? KLEUR_SCHARNIER_GEKOZEN : b.groep === "scharnier-binnen" ? 0xffffff : KLEUR_SCHARNIER(),
            ...(b.groep === "scharnier-binnen" && !gekozenStrook ? { map: (this.arceerTex ??= Weergave.arcering()) } : {}),
            roughness: 0.8,
            side: THREE.DoubleSide,
          })
        : perZijde && !b.uitzondering && !b.vrij
          ? // PZ2: elk zijvlak (ook van een prisma) zijn eigen kleur
            // H26, PR1: een bibliotheekpapier toont de scan als textuur; het oplichten (een kleur) gaat vóór
            Array.from({ length: b.prisma ? b.prisma.punten.length + 2 : 6 }, (_, i) => this.zijdeMateriaal(perZijde[i], b, gebruikt))
          : new THREE.MeshStandardMaterial({ color: basis, roughness: 0.9 });
      // SZ2: met "Scharnieren" aan is het grijsbord 35 % doorzichtig
      if (this.scharnierAan && !isStrook) {
        for (const m of [materiaal].flat()) {
          m.transparent = true;
          m.opacity = DOORZICHTIG;
          m.depthWrite = false;
        }
      }
      if (perZijde && !isStrook && !b.uitzondering && !b.vrij) Weergave.zetUv(geometrie, b, perZijde);
      const vlak = new THREE.Mesh(geometrie, materiaal);
      if (isStrook) vlak.renderOrder = 2;
      this.vlakPerId.set(b.id, vlak);
      const lijnen = stukLijnen.get(b.id);
      const rand = new THREE.LineSegments(
        lijnen ? Weergave.lijnenRond(lijnen, b) : (raam?.rand ?? new THREE.EdgesGeometry(geometrie)),
        new THREE.LineBasicMaterial({ color: KLEUR_RAND() }),
      );
      const deel = new THREE.Group();
      deel.add(vlak, rand);
      deel.name = b.id;
      deel.position.set(
        (b.min[0] + b.max[0]) / 2,
        (b.min[1] + b.max[1]) / 2,
        (b.min[2] + b.max[2]) / 2,
      );
      if (echt) {
        // het midden van de eigen doos in de wereld, en haar draaiing op het deel
        deel.position.set(...echt.midden);
        deel.quaternion.copy(echt.draai);
      }
      // SZ2: een strook volgt zijn plaat
      boom.plaats(b, deel);
      if (lussen.has(b.id) || plat.has(b.id)) this.lusDelen.push({ deel, plat: plat.has(b.id), lus: vanLus.get(b.id) ?? b.id });
    }

    // SZ2: de draaias als stippellijn; een as van een beweging draait mee met zijn ouder
    if (scharnierWeergave?.aan) {
      for (const a of scharnierWeergave.assen) {
        const r = new THREE.Vector3(...a.richting).multiplyScalar(a.lengte / 2 + 6);
        const groep = a.draai ? this.scharnierGroepen.get(a.draai) : undefined;
        const basis = groep ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(...a.punt);
        const lijn = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([basis.clone().sub(r), basis.clone().add(r)]),
          new THREE.LineDashedMaterial({ color: KLEUR_AS(), dashSize: 4, gapSize: 3, depthTest: false }),
        );
        lijn.computeLineDistances();
        lijn.renderOrder = 3;
        lijn.name = "as";
        (groep ? groep.groep : this.model).add(lijn);
      }
    }

    // PR8: een textuur die geen vlak meer gebruikt, gaat weg (ook bij het sluiten: toon([]))
    for (const [id, t] of this.texturen) {
      if (gebruikt.has(id)) continue;
      t.tex?.dispose();
      this.texturen.delete(id);
    }
    this.naToon?.();

    this.pasDoorsnedeToe();
    if (blokken.length === 0) return;
    const alles = omhulling(blokken);
    this.zetDekselStand();
    this.zetOpen(this.openStand);
    for (const [id, f] of Object.entries(this.ladeStand)) this.zetLade(id, f);
    this.zetAf(this.af);
    this.tekenGrepen();
    this.zetRood(this.rood);
    this.zetGekozen(this.gekozen);
    // direct na het opbouwen kloppen de wereldmatrices (een klik vóór het volgende beeld raakt anders niets)
    this.scene.updateMatrixWorld(true);

    if (this.eersteKeer) {
      this.eersteKeer = false;
      this.kader.midden.set(0, (alles.max[1] + alles.min[1]) / 2, 0);
      this.kader.straal =
        0.5 *
        Math.hypot(
          alles.max[0] - alles.min[0],
          alles.max[1] - alles.min[1],
          alles.max[2] - alles.min[2],
        );
      this.kaderIn();
    }
    this.vraagTeken();
  }

  /**
   * Camera zo plaatsen dat het model in beeld past, ook in een smal venster.
   * Met open deksel schuift het kader mee, zodat bak en deksel allebei te zien zijn.
   */
  private kaderIn(kijk?: THREE.Vector3): void {
    if (this.kader.straal === 0) return;
    const zacht = this.zacht();
    const midden = this.kader.midden.clone();
    midden.x += (zacht * this.dekselBoom.opzij) / 2;
    const straal = this.kader.straal + (zacht * this.dekselBoom.opzij) / 2;
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.camera.aspect);
    const afstand = (straal * 1.15) / Math.sin(Math.min(vfov, hfov) / 2);
    const richting = kijk ?? new THREE.Vector3(1.6, 1.2, 2.2).normalize();
    this.controls.target.copy(midden);
    this.camera.position.copy(midden).addScaledVector(richting, afstand);
    this.kadert = true;
    this.controls.update();
    this.kadert = false;
  }

  private zacht(): number {
    const f = this.dekselOpen;
    return f * f * (3 - 2 * f);
  }

  /** H8: vrij boetseren aan of uit; in vrij boetseren krijgt het gekozen deel pijlen op zijn vlakken. */
  zetVrij(aan: boolean, selectie: string | null): void {
    this.vrij = aan;
    this.selectie = aan ? selectie : null;
    this.tekenGrepen();
  }

  private static readonly VLAKKEN: { vlak: string; as: 0 | 1 | 2; teken: 1 | -1 }[] = [
    { vlak: "rechts", as: 0, teken: 1 },
    { vlak: "links", as: 0, teken: -1 },
    { vlak: "boven", as: 1, teken: 1 },
    { vlak: "onder", as: 1, teken: -1 },
    { vlak: "voor", as: 2, teken: 1 },
    { vlak: "achter", as: 2, teken: -1 },
  ];

  /** Zes pijlen (kegels) op de middens van de vlakken van het gekozen deel. */
  private tekenGrepen(): void {
    for (const kind of [...this.grepen.children]) {
      this.grepen.remove(kind);
      if (kind instanceof THREE.Mesh) {
        kind.geometry.dispose();
        (kind.material as THREE.Material).dispose();
      }
    }
    const b = this.selectie ? this.blokPerId.get(this.selectie) : undefined;
    if (!this.vrij || !b) {
      this.vraagTeken();
      return;
    }
    const midden = [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2];
    const grootte = Math.max(4, Math.min(10, this.kader.straal / 15));
    for (const v of Weergave.VLAKKEN) {
      const kegel = new THREE.Mesh(new THREE.ConeGeometry(grootte * 0.4, grootte, 16), new THREE.MeshBasicMaterial({ color: KLEUR_PIJL() }));
      const plek = [...midden] as [number, number, number];
      plek[v.as] = (v.teken > 0 ? b.max[v.as] : b.min[v.as]) + v.teken * grootte * 0.9;
      kegel.position.set(...plek);
      // de kegel wijst naar buiten langs de as
      const richting = new THREE.Vector3(0, 0, 0);
      richting.setComponent(v.as, v.teken);
      kegel.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), richting);
      kegel.name = `greep:${b.id}:${v.vlak}`;
      this.grepen.add(kegel);
    }
    this.vraagTeken();
  }

  /**
   * SG3 (0.9.6, stap D; V581): de greep (het bolletje) hoort bij zijn deel: hij staat op het midden van zijn blok, ook
   * als dat blok daarna beweegt (een schuif van Open en dicht, Uit elkaar); is het blok er niet meer: weg.
   */
  private volgGreep(): void {
    if (!this.greep.visible || this.greepBlok === null) return;
    const b = this.blokPerId.get(this.greepBlok);
    const w = b?.sleep ? this.blokInWereld(b.id, b.sleep.as) : null;
    if (w) this.greep.position.copy(w.punt);
    else {
      this.greep.visible = false;
      this.greepBlok = null;
    }
  }

  /** SG3 (V581): de muis verlaat het doek: de greep hoort bij het deel onder de muis en is dan weg (niet tijdens het slepen). */
  private verlaat = (): void => {
    if (this.sluitSleep || !this.greep.visible) return;
    this.greep.visible = false;
    this.greepBlok = null;
    this.renderer.domElement.style.cursor = "";
    this.vraagTeken();
  };

  /** SG3: midden (wereld) van een blok en de wereldrichting van een as van dat blok (volgt open kleppen). */
  private blokInWereld(id: string, as: 0 | 1 | 2): { punt: THREE.Vector3; richting: THREE.Vector3 } | null {
    let deel: THREE.Object3D | undefined;
    this.model.traverse((o) => {
      if (!deel && o.name === id) deel = o;
    });
    if (!deel) return null;
    deel.updateWorldMatrix(true, false);
    const punt = deel.localToWorld(new THREE.Vector3());
    const richting = new THREE.Vector3().setComponent(as, 1).transformDirection(deel.matrixWorld);
    return { punt, richting };
  }

  /** Schermrichting (px per mm) langs een wereldrichting door een punt. */
  private schermLangs(punt: THREE.Vector3, richting: THREE.Vector3): THREE.Vector2 {
    const r = this.renderer.domElement.getBoundingClientRect();
    const scherm = (p: THREE.Vector3) => {
      const q = p.clone().project(this.camera);
      return new THREE.Vector2(((q.x + 1) / 2) * r.width, ((1 - q.y) / 2) * r.height);
    };
    return scherm(punt.clone().addScaledVector(richting, 10)).sub(scherm(punt)).divideScalar(10);
  }

  /** Rooktest (SG3): schermpunt van een blok en de px per mm langs zijn sleepas. */
  sleepInfo(id: string): { x: number; y: number; perMm: { x: number; y: number } } | null {
    const b = this.blokPerId.get(id);
    if (!b?.sleep) return null;
    const w = this.blokInWereld(id, b.sleep.as);
    if (!w) return null;
    const q = w.punt.clone().project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    const per = this.schermLangs(w.punt, w.richting);
    return { x: r.left + ((q.x + 1) / 2) * r.width, y: r.top + ((1 - q.y) / 2) * r.height, perMm: { x: per.x, y: per.y } };
  }

  /** Schermrichting (px per mm) van een as door een punt. */
  private schermPerMm(punt: THREE.Vector3, as: 0 | 1 | 2): THREE.Vector2 {
    const r = this.renderer.domElement.getBoundingClientRect();
    const scherm = (p: THREE.Vector3) => {
      const q = p.clone().project(this.camera);
      return new THREE.Vector2(((q.x + 1) / 2) * r.width, ((1 - q.y) / 2) * r.height);
    };
    const verder = punt.clone();
    verder.setComponent(as, verder.getComponent(as) + 10);
    return scherm(verder).sub(scherm(punt)).divideScalar(10);
  }

  /**
   * Bouwplan 0.8.6, B6 (O9): in een dichte doos (alle kleppen dicht, of het losse deksel op de doos) liggen de lussen
   * plat; anders staan zij.
   * MR20, HZ4 (0.9.7, stap D; V839, O-097-9 (b)): ook in een open doos, of zonder klep en zonder deksel, ligt een lus
   * plat zodra er iets op haar bak ligt (`lussenBedekt`, dezelfde regel als in de handleiding).
   */
  private zetLussen(): void {
    const klep = this.scharnierGroepen.size > 0 && this.vasteHoek === null && this.openStand < 0.02;
    const deksel = this.dekselBoom.ids.size > 0 && this.dekselOpen < 0.02;
    const dicht = klep || deksel;
    if (!this.lusDelen.length) return void (this.lussenPlatNu = []);
    const { blokken, beweging } = this.laatste;
    const vast = this.vasteHoek;
    const per = vast === null ? this.scharnierStand : Object.fromEntries((beweging?.scharnieren ?? []).map((s) => [s.id, s.hoek === 0 ? 0 : Math.min(1, vast / Math.abs(s.hoek))]));
    const bedekt = dicht ? null : platteLussen({ blokken, ...(beweging?.scharnieren ? { scharnieren: beweging.scharnieren } : {}), ...(beweging?.lades ? { lades: beweging.lades } : {}) }, { open: this.openStand, lades: this.ladeStand, deksel: this.dekselOpen, scharnieren: per }, beweging?.bakken ?? [], this.af);
    for (const { deel, plat, lus } of this.lusDelen) deel.traverse((o) => (o.visible = plat === (bedekt?.has(lus) ?? true)));
    this.lussenPlatNu = [...new Set(this.lusDelen.filter((x) => bedekt?.has(x.lus) ?? true).map((x) => x.lus))];
  }

  /** De lussen van band die nu plat liggen (voor de rooktest; V839). */
  lussenPlatInBeeld(): string[] {
    return this.lussenPlatNu;
  }

  /** AZ4, MR29: de stand per scharnier uit standBij (leeg = alle scharnieren volgen `stand`). */
  private scharnierStand: Record<string, number> = {};

  /** Hoofdstuk 9: schuif "open – dicht" (0 = dicht, 1 = open); kleppen draaien in de goede volgorde. */
  zetOpen(stand: number, per?: Record<string, number>): void {
    this.openStand = stand;
    if (per !== undefined) this.scharnierStand = per;
    zetScharnieren({ scharnierGroepen: this.scharnierGroepen }, stand, this.vasteHoek, this.scharnierStand);
    this.zetLussen();
    this.volgOpenVorm();
    this.vraagTeken();
  }

  /**
   * Zolang de gebruiker niet zelf draait: de camera volgt de open vorm (chitsu open is veel breder). TO2 (0.9.7, stap D;
   * V840, O-096-30): ook het deksel van de toren dat omhoog gaat blijft in beeld; wat af is (V565) telt niet mee.
   */
  private volgOpenVorm(): void {
    if (this.scharnierGroepen.size === 0 || this.zelfBewogen || this.boven) return;
    this.model.updateMatrixWorld(true);
    const doos = new THREE.Box3();
    this.model.traverseVisible((o) => {
      const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
      if (!g) return;
      if (!g.boundingBox) g.computeBoundingBox();
      if (g.boundingBox) doos.union(g.boundingBox.clone().applyMatrix4(o.matrixWorld));
    });
    if (doos.isEmpty()) return;
    doos.getCenter(this.kader.midden);
    this.kader.straal = doos.getSize(new THREE.Vector3()).length() / 2;
    this.kaderIn();
  }

  /** SZ5: "Half open" (hoek in graden) of terug naar de schuif (null). */
  zetVasteHoek(graden: number | null): void {
    this.vasteHoek = graden === null ? null : (graden * Math.PI) / 180;
    this.zetOpen(this.openStand);
  }

  /** Hoofdstuk 9: een lade schuift uit met een eigen schuif (0 = dicht, 1 = uit). */
  zetLade(id: string, stand: number): void {
    this.ladeStand[id] = stand;
    const x = this.ladeGroepen.get(id);
    if (!x) return;
    zetLadeGroep(x, stand);
    this.zetLussen();
    if (id === "deksel") this.volgOpenVorm();
    this.vraagTeken();
  }

  /** TO2 (a), V565 (0.9.6, stap D; V577): de bewegingen (lades) die af zijn: uit beeld en niet aan te klikken. */
  private af: string[] = [];

  /**
   * TO2 (a), V565 (0.9.6, stap D; V577): het deksel van de toren (en een dekseltje of een valse bodem) is na zijn fase af:
   * zodra een latere fase begint, is het uit beeld (de kern: `afInStand`; KB5 telt het dan ook niet meer mee).
   */
  zetAf(ids: string[]): void {
    this.af = ids;
    const set = new Set(ids);
    for (const [id, x] of this.ladeGroepen) {
      x.groep.visible = !set.has(id);
      if (x.tegen) x.tegen.visible = !set.has(id);
    }
    this.zetLussen();
    if (ids.includes("deksel")) this.volgOpenVorm();
    this.vraagTeken();
  }

  /** De bewegingen die uit beeld zijn (voor de rooktest). */
  afInBeeld(): string[] {
    return [...this.ladeGroepen].filter(([, x]) => !x.groep.visible).map(([id]) => id);
  }

  /**
   * K7, MU27 (bouwplan 0.8.6, stap L): de doorsnede. Een snijvlak evenwijdig aan de voorwand; wat ervoor ligt, valt weg.
   * 0 = geen doorsnede, 1 = tot de achterwand. Alleen de weergave: geen kern, geen invloed op de handleiding.
   */
  zetDoorsnede(deel: number): void {
    this.doorsnede = Math.max(0, Math.min(1, deel));
    this.pasDoorsnedeToe();
    this.vraagTeken();
  }

  /** De diepte van het snijvlak volgt de doos in rust (een open lade of deksel verschuift het niet). */
  private pasDoorsnedeToe(): void {
    const blokken = this.laatste.blokken;
    if (this.doorsnede <= 0 || blokken.length === 0) {
      this.renderer.clippingPlanes = [];
      return;
    }
    const alles = omhulling(blokken);
    // de voorkant is +z (MD15); het vlak houdt z ≤ constant
    this.snijvlak ??= new THREE.Plane(new THREE.Vector3(0, 0, -1), 0);
    this.snijvlak.constant = alles.max[2] - this.doorsnede * (alles.max[2] - alles.min[2]);
    this.renderer.clippingPlanes = [this.snijvlak];
  }

  /** SL9: camera loodrecht boven het segment; draaien uit, deksel verborgen. */
  zetBovenaanzicht(aan: boolean): void {
    this.boven = aan;
    this.controls.enableRotate = !aan;
    this.deksel.visible = !aan;
    // SL9: in het bovenaanzicht zijn de kleppen open, zodat de vakken te zien zijn
    if (aan && this.scharnierGroepen.size > 0) this.zetOpen(1);
    if (aan) {
      const midden = this.kader.midden.clone();
      const vfov = THREE.MathUtils.degToRad(this.camera.fov);
      const afstand = (this.kader.straal * 1.1) / Math.sin(vfov / 2);
      this.controls.target.copy(midden);
      // klein beetje +z zodat de rugkant (−z) boven in beeld staat
      this.camera.position.set(midden.x, midden.y + afstand, midden.z + 0.001);
      this.controls.update();
    } else {
      this.zelfBewogen = false;
      this.kaderIn();
    }
    this.vraagTeken();
  }

  private straalVan(e: PointerEvent): void {
    const r = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
  }

  /** SG3: een pen, lus of lusje onder de muis, ook als hij achter het grijsbord ligt (ze zijn klein). */
  private trefSleep(e: PointerEvent): Blok3D | null {
    this.straalVan(e);
    for (const i of this.raycaster.intersectObjects(this.model.children, true)) {
      let o: THREE.Object3D | null = i.object;
      while (o && !this.blokPerId.has(o.name)) o = o.parent;
      const b = o ? this.blokPerId.get(o.name) : undefined;
      if (b?.sleep) return b;
    }
    return null;
  }

  /**
   * H27, MU4 (MB1): de geest vóór de klik: de blokken die erbij komen (doorzichtig) en die weggaan (vermiljoen).
   * De geest hoort niet bij het model: een klik gaat er dwars doorheen.
   */
  zetGeest(nieuw: Blok3D[], weg: Blok3D[]): void {
    for (const k of [...this.geest.children]) {
      this.geest.remove(k);
      if (k instanceof THREE.Mesh) {
        k.geometry.dispose();
        (k.material as THREE.Material).dispose();
      }
    }
    const zet = (b: Blok3D, kleur: string) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]),
        new THREE.MeshBasicMaterial({ color: kleur, transparent: true, opacity: 0.45, depthWrite: false }),
      );
      m.position.set((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, (b.min[2] + b.max[2]) / 2);
      m.renderOrder = 4;
      this.geest.add(m);
    };
    this.laatsteGeest = { nieuw, weg };
    // IN4: wat erbij komt in inkt, wat weggaat in vermiljoen (de tokens; in licht gelijk aan GEEST_NIEUW en GEEST_WEG van kleuren.ts)
    for (const b of nieuw) zet(b, themaKleur("--inkt"));
    for (const b of weg) zet(b, themaKleur("--vermiljoen"));
    this.vraagTeken();
  }

  /** MU2–MU5: een gereedschap dat een cel aanwijst, aan of uit. */
  zetWijzen(aan: boolean): void {
    this.wijzen = aan;
    if (!aan) this.onWijs?.(null);
  }

  /** Rooktest (MT7): het schermpunt van een punt in de maten van het ontwerp. */
  schermpuntVanPunt(p: Vec3): { x: number; y: number } {
    const q = new THREE.Vector3(...p).project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: r.left + ((q.x + 1) / 2) * r.width, y: r.top + ((1 - q.y) / 2) * r.height };
  }

  /** Rooktest (bouwplan 0.8.6, MT23): het id van het zichtbare blok onder een schermpunt (zoals een klik), of null. */
  blokOp(x: number, y: number): string | null {
    return this.trefZijde({ clientX: x, clientY: y } as PointerEvent)?.blok.id ?? null;
  }

  private treffer(e: PointerEvent): Blok3D | null {
    return this.trefZijde(e)?.blok ?? null;
  }

  /** PZ2: blok en zijvlak onder de muis (de index van de materiaalgroep = de index uit `vlakkenVan`). */
  private trefZijde(e: PointerEvent): { blok: Blok3D; zijde: number | null; punt: Vec3 } | null {
    this.straalVan(e);
    const treffers = this.raycaster.intersectObjects(this.model.children, true);
    // SZ3: met "Scharnieren" aan gaan de stroken voor (het grijsbord is doorzichtig)
    if (this.scharnierAan) treffers.sort((x, y) => Number(!Weergave.isStrook(x.object)) - Number(!Weergave.isStrook(y.object)));
    for (const i of treffers) {
      if (!i.object.visible || !(i.object instanceof THREE.Mesh)) continue;
      let o: THREE.Object3D | null = i.object;
      while (o && !this.blokPerId.has(o.name)) o = o.parent;
      // V577: een deel in een groep die af is (het deksel van de toren na zijn fase), is niet aan te klikken
      let zichtbaar = true;
      for (let x: THREE.Object3D | null = o; x; x = x.parent) zichtbaar &&= x.visible;
      if (o && zichtbaar) {
        const index = i.face?.materialIndex;
        const blok = this.blokPerId.get(o.name)!;
        // het punt in de maten van het ontwerp: een deel staat om zijn midden, ook als zijn groep open staat
        o.updateWorldMatrix(true, false);
        const l = o.worldToLocal(i.point.clone());
        // 1 mm vóór het vlak (langs de normaal): een punt op de binnenkant van een wand ligt dan ín de cel ervoor
        if (i.face) l.addScaledVector(i.face.normal, 1);
        const punt: Vec3 = [l.x + (blok.min[0] + blok.max[0]) / 2, l.y + (blok.min[1] + blok.max[1]) / 2, l.z + (blok.min[2] + blok.max[2]) / 2];
        return { blok, zijde: index ?? null, punt };
      }
    }
    return null;
  }

  /** H16.4, punt 5: de kleuren van de zichtbare vlakken in beeld (voor de rooktest). */
  kleurenInBeeld(): string[] {
    const set = new Set<string>();
    this.model.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !o.visible) return;
      // PR9: een vlak met textuur meldt de id van het bibliotheekpapier
      for (const m of [o.material].flat()) if (m instanceof THREE.MeshStandardMaterial) set.add(m.userData.bibliotheek ? String(m.userData.bibliotheek) : `#${m.color.getHexString()}`);
    });
    return [...set].sort();
  }

  /** Schermpunt (clientX, clientY) van het midden van een zijde van een blok (voor de rooktest van het penseel). */
  schermpuntVan(id: string, zijde: Zijde6): { x: number; y: number } | null {
    const b = this.blokPerId.get(id);
    let deel: THREE.Object3D | undefined;
    this.model.traverse((o) => {
      if (!deel && o.name === id) deel = o;
    });
    if (!b || !deel) return null;
    const i = ZIJDEN6.indexOf(zijde);
    const as = Math.floor(i / 2);
    const teken = i % 2 === 0 ? 1 : -1;
    const p = new THREE.Vector3();
    p.setComponent(as, (teken * (b.max[as]! - b.min[as]!)) / 2);
    deel.updateWorldMatrix(true, false);
    const q = deel.localToWorld(p).project(this.camera);
    const r = this.renderer.domElement.getBoundingClientRect();
    return { x: r.left + ((q.x + 1) / 2) * r.width, y: r.top + ((1 - q.y) / 2) * r.height };
  }

  /**
   * Rooktest (bouwplan 0.9, 0.9.5, MT56): het midden van een blok in de stand van nu (lades, bak, scharnieren), in de
   * maten van het ontwerp (mm). Geen blok in beeld: null.
   */
  blokMidden(id: string): [number, number, number] | null {
    let deel: THREE.Object3D | undefined;
    this.model.traverse((o) => {
      if (!deel && o.name === id) deel = o;
    });
    if (!deel) return null;
    deel.updateWorldMatrix(true, false);
    const p = this.model.worldToLocal(new THREE.Vector3().setFromMatrixPosition(deel.matrixWorld));
    return [p.x, p.y, p.z];
  }

  /** H16.4, punt 4: penseel aan of uit. */
  zetPenseel(aan: boolean): void {
    this.penseel = aan;
    this.renderer.domElement.style.cursor = aan ? "crosshair" : "";
    if (!aan) this.onZweef?.(null, null);
  }

  /** Snijpunt van de muisstraal met het vlak y = hoogte (wereldmaat in mm). */
  private punt(e: PointerEvent, hoogte: number): THREE.Vector3 | null {
    this.straalVan(e);
    return this.raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -hoogte), new THREE.Vector3());
  }

  /** De as waarlangs een schot schuift: zijn dunste richting (x of z). */
  /**
   * H19.1, PZ2: prisma rond het midden van zijn omvattende doos, met een materiaalgroep per zijvlak in de volgorde van
   * `vlakkenVan` (2 kappen, dan de zijden), zodat elk zijvlak zijn eigen kleur krijgt en een klik het zijvlak geeft.
   */
  /** H30, OP7: randen (wereld) als lijnstukken rond het midden van een blok. */
  private static lijnenRond(lijnen: [Vec3, Vec3][], b: Blok3D): THREE.BufferGeometry {
    const m = [0, 1, 2].map((i) => (b.min[i]! + b.max[i]!) / 2);
    const punten = lijnen.flatMap(([p, q]) => [p, q]).flatMap((p) => [p[0] - m[0]!, p[1] - m[1]!, p[2] - m[2]!]);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(punten, 3));
    return g;
  }

  private static prisma(b: Blok3D): THREE.BufferGeometry {
    const m = [0, 1, 2].map((i) => (b.min[i]! + b.max[i]!) / 2);
    const plat: Blok3D = { ...b };
    delete plat.vorm;
    const posities: number[] = [];
    const g = new THREE.BufferGeometry();
    for (const f of vlakkenVan(plat)) {
      const p = f.punten.map((q) => new THREE.Vector3(q[0] - m[0]!, q[1] - m[1]!, q[2] - m[2]!));
      // driehoeken in het vlak van het zijvlak (ook een niet-bolle kap)
      const n = new THREE.Vector3(...f.normaal);
      const u = p[1]!.clone().sub(p[0]!).normalize();
      const w = n.clone().cross(u);
      const vlak2 = p.map((q) => new THREE.Vector2(q.clone().sub(p[0]!).dot(u), q.clone().sub(p[0]!).dot(w)));
      const driehoeken = THREE.ShapeUtils.triangulateShape(vlak2, []);
      const begin = posities.length / 3;
      for (const [a, c, d] of driehoeken) {
        // tegen de klok in van buiten gezien (de normaal naar buiten)
        const rij = THREE.ShapeUtils.isClockWise([vlak2[a!]!, vlak2[c!]!, vlak2[d!]!]) ? [a!, d!, c!] : [a!, c!, d!];
        for (const k of rij) posities.push(p[k]!.x, p[k]!.y, p[k]!.z);
      }
      g.addGroup(begin, posities.length / 3 - begin, f.index);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(posities, 3));
    g.computeVertexNormals();
    return g;
  }

  private static isStrook(o: THREE.Object3D): boolean {
    let p: THREE.Object3D | null = o;
    while (p && !p.name.includes(".buiten:") && !p.name.includes(".binnen:")) p = p.parent;
    return p !== null;
  }

  private static as(b: Blok3D): 0 | 2 {
    return b.max[0] - b.min[0] < b.max[2] - b.min[2] ? 0 : 2;
  }

  /** V841: deze grepen (met Kiezen te slepen) zijn ook een deel van de doos: pas vanaf 4 px is het slepen. */
  private static readonly KLIK_OF_SLEEP: readonly SleepAs["soort"][] = ["lusje", "etiketvak"];

  private neer = (e: PointerEvent): void => {
    if (this.vrij && this.grepen.children.length > 0) {
      this.straalVan(e);
      const raak = this.raycaster.intersectObjects(this.grepen.children, false)[0];
      if (raak) {
        const [, id, vlak] = raak.object.name.split(":") as [string, string, string];
        const as = Weergave.VLAKKEN.find((v) => v.vlak === vlak)!.as;
        this.vlakSleep = { id, vlak, as, start: new THREE.Vector2(e.clientX, e.clientY), perMm: this.schermPerMm(raak.object.position.clone(), as) };
        this.controls.enabled = false;
        this.renderer.domElement.setPointerCapture(e.pointerId);
        return;
      }
    }
    const greep = !this.vrij && !this.penseel && !this.boven ? this.trefSleep(e) : null;
    // SG6: dubbelklik op de greep (twee keer neer binnen 400 ms) = terug naar automatisch
    if (greep?.sleep && this.vorigeGreep && this.vorigeGreep.id === greep.id && e.timeStamp - this.vorigeGreep.tijd < 400) {
      this.vorigeGreep = null;
      this.onSluitingAuto?.(greep.sleep);
      return;
    }
    if (greep) this.vorigeGreep = { id: greep.id, tijd: e.timeStamp };
    // SG3: een pen, lus of lusje verslepen langs zijn rand; de camera staat stil
    if (greep?.sleep) {
      const w = this.blokInWereld(greep.id, greep.sleep.as);
      if (w) {
        const w2 = greep.sleep.as2 === undefined ? null : this.blokInWereld(greep.id, greep.sleep.as2);
        this.sluitSleep = { blok: greep, bezig: !Weergave.KLIK_OF_SLEEP.includes(greep.sleep.soort), start: new THREE.Vector2(e.clientX, e.clientY), perMm: this.schermLangs(w.punt, w.richting), ...(w2 ? { perMm2: this.schermLangs(w2.punt, w2.richting) } : {}) };
        this.controls.enabled = false;
        this.renderer.domElement.setPointerCapture(e.pointerId);
        // V841 (O-096-30): een klik zonder slepen (< 4 px) op het lusje of het etiketvak kiest de cel, zoals een klik ernaast
        const onder = this.sluitSleep.bezig ? null : this.trefZijde(e);
        this.klik = onder ? { blok: onder.blok, x: e.clientX, y: e.clientY, zijde: onder.zijde, punt: onder.punt } : null;
        return;
      }
    }
    const b = this.treffer(e);
    if (this.vrij && b && b.id === this.selectie) {
      // H8: het gekozen deel verslepen in het horizontale vlak (verplaatsen, H8.1)
      const p = this.punt(e, b.max[1]);
      if (p) {
        this.deelSleep = { id: b.id, y: b.max[1], start: p };
        this.controls.enabled = false;
        this.renderer.domElement.setPointerCapture(e.pointerId);
        return;
      }
    }
    if (!b) return;
    if (this.boven && b.greep) {
      const as = Weergave.as(b);
      const p = this.punt(e, b.max[1]);
      if (!p) return;
      this.sleep = { blok: b, as, start: as === 0 ? p.x : p.z, y: b.max[1] };
      this.controls.enabled = false;
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } else {
      const raak = this.trefZijde(e);
      this.klik = { blok: b, x: e.clientX, y: e.clientY, zijde: raak?.zijde ?? null, punt: raak?.punt ?? null };
    }
  };

  private vlakDelta(e: PointerEvent): number {
    const s = this.vlakSleep!;
    const muis = new THREE.Vector2(e.clientX, e.clientY).sub(s.start);
    const lengte = s.perMm.lengthSq();
    return lengte > 1e-9 ? muis.dot(s.perMm) / lengte : 0;
  }

  private deelDelta(e: PointerEvent): { dx: number; dz: number } {
    const s = this.deelSleep!;
    const p = this.punt(e, s.y);
    return p ? { dx: p.x - s.start.x, dz: p.z - s.start.z } : { dx: 0, dz: 0 };
  }

  private sluitDelta(e: PointerEvent): number {
    const s = this.sluitSleep!;
    const muis = new THREE.Vector2(e.clientX, e.clientY).sub(s.start);
    if (s.perMm2) return this.sluitDelta2(e)[0];
    const l = s.perMm.lengthSq();
    return l > 1e-9 ? muis.dot(s.perMm) / l : 0;
  }

  /** MM10: slepen over een vlak: de muis = a × (px per mm langs as 1) + b × (px per mm langs as 2). */
  private sluitDelta2(e: PointerEvent): [number, number] {
    const s = this.sluitSleep!;
    const m = new THREE.Vector2(e.clientX, e.clientY).sub(s.start);
    const u = s.perMm;
    const v = s.perMm2!;
    const det = u.x * v.y - u.y * v.x;
    if (Math.abs(det) < 1e-9) return [0, 0];
    return [(m.x * v.y - m.y * v.x) / det, (u.x * m.y - u.y * m.x) / det];
  }

  private sluitOpties(e: PointerEvent): { fijn: boolean; alleen: boolean; delta2?: number } {
    return { fijn: e.altKey, alleen: e.shiftKey, ...(this.sluitSleep?.perMm2 ? { delta2: this.sluitDelta2(e)[1] } : {}) };
  }

  private beweeg = (e: PointerEvent): void => {
    if (this.sluitSleep) {
      if (!this.sluitSleep.bezig && this.sluitSleep.start.distanceTo(new THREE.Vector2(e.clientX, e.clientY)) >= 4) this.sluitSleep.bezig = true;
      if (this.sluitSleep.bezig) this.onSluiting?.(this.sluitSleep.blok.sleep!, this.sluitDelta(e), false, this.sluitOpties(e));
      return;
    }
    // SG3: hover toont een greep (bolletje) op een pen, lus of lusje
    if (!this.vrij && !this.penseel && !this.boven) {
      const b = this.trefSleep(e);
      const w = b?.sleep ? this.blokInWereld(b.id, b.sleep.as) : null;
      this.greep.visible = w !== null;
      this.greepBlok = w && b ? b.id : null;
      if (w) this.greep.position.copy(w.punt);
      this.renderer.domElement.style.cursor = w ? "grab" : "";
      this.vraagTeken();
    }
    if (this.vlakSleep) {
      this.onVlak?.(this.vlakSleep.id, this.vlakSleep.vlak, (["x", "y", "z"] as const)[this.vlakSleep.as], this.vlakDelta(e), false);
      return;
    }
    if (this.deelSleep) {
      const d = this.deelDelta(e);
      this.onVerplaats?.(this.deelSleep.id, d.dx, d.dz, false);
      return;
    }
    if (this.sleep) {
      const p = this.punt(e, this.sleep.y);
      if (p) this.onSleep?.(this.sleep.blok, (this.sleep.as === 0 ? p.x : p.z) - this.sleep.start, false, e.altKey);
      return;
    }
    if (this.penseel || this.scharnierAan) {
      const raak = this.trefZijde(e);
      this.onZweef?.(raak?.blok ?? null, raak?.zijde ?? null);
      // bouwplan 0.8.6, B6 (MU20): de gum is een penseelstand; op een modulaire doos wijst hij ook een cel aan (geest,
      // statusbalk)
      if (this.wijzen && e.buttons === 0) this.onWijs?.(raak ? { blok: raak.blok, punt: raak.punt } : null);
      return;
    }
    // MU4: een gereedschap dat een cel aanwijst: het punt onder de muis (niet tijdens draaien van de camera)
    if (this.wijzen && e.buttons === 0) {
      const raak = this.trefZijde(e);
      this.onWijs?.(raak ? { blok: raak.blok, punt: raak.punt } : null);
    }
    // SL1: de cursor verandert boven een schot
    if (this.boven) {
      const b = this.treffer(e);
      this.renderer.domElement.style.cursor = b?.greep ? (Weergave.as(b) === 0 ? "ew-resize" : "ns-resize") : "";
    }
  };

  private op = (e: PointerEvent): void => {
    if (this.sluitSleep) {
      const { blok, bezig } = this.sluitSleep;
      if (bezig) this.onSluiting?.(blok.sleep!, this.sluitDelta(e), true, this.sluitOpties(e));
      this.sluitSleep = null;
      this.controls.enabled = true;
      if (bezig) {
        this.klik = null;
        return;
      }
    }
    if (this.vlakSleep) {
      this.onVlak?.(this.vlakSleep.id, this.vlakSleep.vlak, (["x", "y", "z"] as const)[this.vlakSleep.as], this.vlakDelta(e), true);
      this.vlakSleep = null;
      this.controls.enabled = true;
      return;
    }
    if (this.deelSleep) {
      const d = this.deelDelta(e);
      this.onVerplaats?.(this.deelSleep.id, d.dx, d.dz, true);
      this.deelSleep = null;
      this.controls.enabled = true;
      return;
    }
    if (this.sleep) {
      const p = this.punt(e, this.sleep.y);
      const delta = p ? (this.sleep.as === 0 ? p.x : p.z) - this.sleep.start : 0;
      this.onSleep?.(this.sleep.blok, delta, true, e.altKey);
      this.sleep = null;
      this.controls.enabled = true;
      return;
    }
    if (this.klik && Math.hypot(e.clientX - this.klik.x, e.clientY - this.klik.y) < 4) {
      // MU6: een dubbelklik (twee keer binnen 400 ms) houdt het gereedschap vast
      const dubbel = e.timeStamp - this.vorigeKlik < 400;
      this.vorigeKlik = e.timeStamp;
      this.onKies?.(this.klik.blok, this.klik.zijde ?? undefined, { punt: this.klik.punt ?? null, alt: e.altKey, dubbel });
    }
    this.klik = null;
  };

  /** SG6: dubbelklik op de greep = terug naar automatisch (S3). */
  private dubbel = (e: MouseEvent): void => {
    // (de dubbelklik zelf wordt in "neer" herkend; hier alleen de standaardactie tegenhouden)
    if (this.trefSleep(e as PointerEvent)) e.preventDefault();
  };

  /** 0 = dicht, 1 = open (bouwplan 0.8.4: ook een tussenstand uit het venster Open en dicht). */
  zetDeksel(open: boolean | number): void {
    this.dekselDoel = typeof open === "number" ? Math.max(0, Math.min(1, open)) : open ? 1 : 0;
    this.vraagTeken();
  }

  /**
   * H27.31, RP1 (0.9.6, stap D; V581): het kader van de camera op deze blokken ("Alleen deze": de delen van één romp),
   * of (null) weer op het hele model. Wie zelf gedraaid heeft, houdt zijn kijkrichting; de afstand en het midden passen
   * zich aan, zodat de romp het beeld vult en niet buiten beeld valt.
   */
  kaderOp(blokken: Blok3D[] | null): void {
    const lijst = blokken?.length ? blokken : this.laatste.blokken;
    if (lijst.length === 0) return;
    const alles = omhulling(lijst);
    const midY = (alles.max[1] + alles.min[1]) / 2;
    if (blokken?.length) this.kader.midden.set((alles.max[0] + alles.min[0]) / 2, midY, (alles.max[2] + alles.min[2]) / 2);
    else this.kader.midden.set(0, midY, 0);
    this.kader.straal = 0.5 * Math.hypot(alles.max[0] - alles.min[0], alles.max[1] - alles.min[1], alles.max[2] - alles.min[2]);
    const kijk = this.camera.position.clone().sub(this.controls.target);
    this.kaderIn(this.zelfBewogen && kijk.lengthSq() > 0 ? kijk.normalize() : undefined);
    this.vraagTeken();
  }

  /** RP1 (V581): het kader van de camera (voor de tests): het midden en de straal. */
  kaderInfo(): { midden: Vec3; straal: number; doel: Vec3 } {
    return { midden: this.kader.midden.toArray() as Vec3, straal: this.kader.straal, doel: this.controls.target.toArray() as Vec3 };
  }

  /** Bouwplan 0.8.4, Ctrl+0: Passend. De camera volgt het model weer. */
  passend(): void {
    this.zelfBewogen = false;
    this.kaderIn();
    this.vraagTeken();
  }

  /**
   * Bouwplan 0.8.4, 6.1 (T6): het canvas blijft even groot; een vast venster rechts (Eigenschappen) laat het model
   * in het midden van de vrije ruimte staan (verschuiving van het beeld, niet van het canvas).
   */
  zetVrijeRuimte(rechts: number): void {
    if (this.rechts === rechts) return;
    this.rechts = rechts;
    this.pasGrootteAan();
  }
  private rechts = 0;

  vernietig(): void {
    this.weg = true;
    this.themaAf(); // IN4
    cancelAnimationFrame(this.frame);
    this.waarneming.disconnect();
    this.controls.dispose();
    const doek = this.renderer.domElement;
    doek.removeEventListener("pointerdown", this.neer);
    doek.removeEventListener("pointermove", this.beweeg);
    doek.removeEventListener("pointerup", this.op);
    doek.removeEventListener("pointerleave", this.verlaat);
    doek.removeEventListener("dblclick", this.dubbel);
    this.toon([]);
    this.arceerTex?.dispose();
    this.arceerTex = null;
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  /** Open: deksel boogt omhoog, draait een halve slag en ligt ondersteboven naast de bak. */
  private zetDekselStand(): void {
    zetDekselGroep(this.dekselBoom, this.dekselOpen);
    this.zetLussen();
  }

  private pasGrootteAan(): void {
    const { clientWidth: b, clientHeight: h } = this.houder;
    if (b === 0 || h === 0) return;
    this.renderer.setSize(b, h, false);
    // 6.1: het midden van de vrije ruimte links van een vast venster
    const vrij = Math.max(b * 0.4, b - this.rechts);
    this.camera.aspect = vrij / h;
    if (this.rechts > 0) this.camera.setViewOffset(vrij, h, -(b - vrij) / 2, 0, b, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    if (!this.zelfBewogen) this.kaderIn();
    this.vraagTeken();
  }

  /** Alleen tekenen als er iets verandert (zuinig, en snel genoeg zonder grafische kaart). */
  private vraagTeken(): void {
    if (this.frame === 0 && !this.weg) this.frame = requestAnimationFrame(this.teken);
  }

  /**
   * H27.25, KT1, KT3: een lint per klepstop. De ankers hangen in de groep van het scharnier (de klep) en in de groep
   * erboven (de zijkant; een losse bak die omhoog gaat, neemt beide mee). De groepen staan nog dicht (hoek 0).
   */
  private maakLinten(linten: NonNullable<Beweging["linten"]>): void {
    this.lintLijnen = [];
    if (!linten.length) return;
    this.model.updateMatrixWorld(true);
    for (const l of linten) {
      const groep = this.scharnierGroepen.get(l.draai)?.groep;
      if (!groep) continue;
      const anker = (ouder: THREE.Object3D, p: Vec3) => {
        const a = new THREE.Object3D();
        a.position.copy(ouder.worldToLocal(this.model.localToWorld(new THREE.Vector3(...p))));
        ouder.add(a);
        return a;
      };
      const klep = anker(groep, l.klep);
      const zijkant = anker(groep.parent ?? this.model, l.zijkant);
      const lijn = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...l.zijkant), new THREE.Vector3(...l.klep)]), new THREE.LineBasicMaterial({ color: KLEUR_SCHARNIER() }));
      lijn.name = "lint";
      lijn.renderOrder = 2;
      this.model.add(lijn);
      this.lintLijnen.push({ lijn, klep, zijkant });
    }
  }

  /** KT1: de linten volgen de klep (vóór elk beeld). */
  private werkLintenBij(): void {
    if (!this.lintLijnen.length) return;
    this.model.updateMatrixWorld(true);
    const v = new THREE.Vector3();
    for (const { lijn, klep, zijkant } of this.lintLijnen) {
      const pos = lijn.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (const [i, a] of [zijkant, klep].entries()) {
        this.model.worldToLocal(a.getWorldPosition(v));
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      pos.needsUpdate = true;
      lijn.geometry.computeBoundingSphere();
    }
  }

  /** Rooktest (bouwplan 0.9, 0.9.3, MT56): het aantal linten van klepstoppen in beeld en hun lengte (mm). */
  lintenInBeeld(): number[] {
    this.werkLintenBij();
    const v = new THREE.Vector3();
    const w = new THREE.Vector3();
    return this.lintLijnen.map(({ lijn }) => {
      const pos = lijn.geometry.getAttribute("position") as THREE.BufferAttribute;
      return Math.round(v.fromBufferAttribute(pos, 0).distanceTo(w.fromBufferAttribute(pos, 1)) * 10) / 10;
    });
  }

  private teken = (): void => {
    this.frame = 0;
    this.werkLintenBij();
    let bezig = false;
    if (this.dekselOpen !== this.dekselDoel) {
      bezig = true;
      const stap = 0.05;
      this.dekselOpen =
        this.dekselDoel > this.dekselOpen
          ? Math.min(this.dekselDoel, this.dekselOpen + stap)
          : Math.max(this.dekselDoel, this.dekselOpen - stap);
      this.zetDekselStand();
      if (!this.zelfBewogen) this.kaderIn();
    }
    // met demping blijft de camera nog even uitlopen; update() meldt dat
    if (this.controls.update()) bezig = true;
    this.volgGreep();
    this.renderer.render(this.scene, this.camera);
    this.onTeken?.();
    if (bezig) this.vraagTeken();
  };

  /**
   * Bouwplan 0.8.4, MO2, MO5: schermpunten (px in het canvas) van punten in wereldcoördinaten van het dichte model.
   * Een punt dat een blok volgt (deksel, klep, lade), beweegt met dat blok mee; een punt van een verborgen deel
   * (bovenaanzicht) of achter de camera is null.
   */
  naarScherm(punten: { p: [number, number, number]; volgt?: string }[]): ({ x: number; y: number } | null)[] {
    const doek = this.renderer.domElement;
    const b = doek.clientWidth;
    const h = doek.clientHeight;
    this.scene.updateMatrixWorld();
    const delen = new Map<string, THREE.Object3D>();
    const deel = (id: string) => {
      if (delen.size === 0) this.scene.traverse((o) => o.name && !delen.has(o.name) && delen.set(o.name, o));
      return delen.get(id);
    };
    const zichtbaar = (o: THREE.Object3D) => {
      for (let x: THREE.Object3D | null = o; x; x = x.parent) if (!x.visible) return false;
      return true;
    };
    return punten.map(({ p, volgt }) => {
      const v = new THREE.Vector3(...p);
      if (volgt) {
        const d = deel(volgt);
        const blok = this.blokPerId.get(volgt);
        if (d && blok) {
          if (!zichtbaar(d)) return null;
          v.sub(new THREE.Vector3((blok.min[0] + blok.max[0]) / 2, (blok.min[1] + blok.max[1]) / 2, (blok.min[2] + blok.max[2]) / 2));
          d.localToWorld(v);
        }
      }
      const q = v.project(this.camera);
      if (q.z > 1 || q.z < -1) return null;
      return { x: ((q.x + 1) / 2) * b, y: ((1 - q.y) / 2) * h };
    });
  }
}
