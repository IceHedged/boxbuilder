// Interactieve 3D-weergave (bouwplan H1: Three.js, alleen in de app).
// Draaien, zoomen, deksel open en dicht, een kleur per papiersoort (bouwplan H2).
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { omhulling, type Blok3D } from "./blokken";
import { scharnierHoeken, type Ladebeweging, type Scharnier, type SleepAs, type Vec3 } from "../kern/ruimte";
import { ZIJDEN6, type Zijde6 } from "../kern/bekleding/vlakken";

/** H16.4, punt 5: kleur per blokzijde (blok-id → zijde → kleur). */
export type Zijdekleuren = Record<string, Partial<Record<Zijde6, string>>>;

/** Plan 0.2, hoofdstuk 9: scharnieren en lades van het model. */
export interface Beweging {
  scharnieren?: Scharnier[];
  lades?: Ladebeweging[];
}

/** H21, SZ1–SZ5: weergave "Scharnieren": grijsbord doorzichtig, stroken in de accentkleur, assen gestippeld. */
export interface ScharnierWeergave {
  aan: boolean;
  assen: { punt: Vec3; richting: Vec3; lengte: number; draai?: string }[];
  /** SZ3: de aangeklikte strook licht op. */
  gekozen?: string | null;
}

// SZ2: vaste accentkleur van de linnen scharnieren; een gekozen strook licht op
const KLEUR_SCHARNIER = 0xd6336c;
const KLEUR_SCHARNIER_GEKOZEN = 0xff9f1c;
// SZ2: het grijsbord wordt 35 % doorzichtig
const DOORZICHTIG = 0.35;

// H6: grijsbord grijs.
const KLEUR_KARTON = 0x9a9a96;
const KLEUR_PAPIER = 0xe8dcc8;
const KLEUR_RAND = 0x3a3a3a;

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
  private dekselHoogte = 0;
  private dekselOpzij = 0;
  private dekselMidden = new THREE.Vector3();
  private readonly kader = { midden: new THREE.Vector3(), straal: 0 };
  /** Zolang de gebruiker niet zelf draait of zoomt, past de camera zich aan het venster aan. */
  private zelfBewogen = false;
  private frame = 0;
  private weg = false;
  private eersteKeer = true;
  // H12.3, H12.5: segment kiezen door te klikken; schot slepen in het bovenaanzicht (SL9).
  private readonly raycaster = new THREE.Raycaster();
  private blokPerId = new Map<string, Blok3D>();
  private boven = false;
  private sleep: { blok: Blok3D; as: 0 | 2; start: number; y: number } | null = null;
  private klik: { blok: Blok3D; x: number; y: number; zijde?: Zijde6 | null } | null = null;
  onKies?: (b: Blok3D, zijde?: Zijde6) => void;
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
  private greep = new THREE.Mesh(new THREE.SphereGeometry(3, 16, 12), new THREE.MeshBasicMaterial({ color: 0x1f6feb, depthTest: false }));
  private sluitSleep: { blok: Blok3D; start: THREE.Vector2; perMm: THREE.Vector2 } | null = null;
  onSluiting?: (s: SleepAs, deltaMm: number, klaar: boolean, opties: { fijn: boolean; alleen: boolean }) => void;
  onSluitingAuto?: (s: SleepAs) => void;
  private vorigeGreep: { id: string; tijd: number } | null = null;

  constructor(private readonly houder: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setClearColor(0xfaf8f4);
    houder.appendChild(this.renderer.domElement);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xb0a890, 2.2));
    const zon = new THREE.DirectionalLight(0xffffff, 1.6);
    zon.position.set(300, 600, 400);
    this.scene.add(zon);
    this.scene.add(this.model);
    this.scene.add(this.grepen);
    this.greep.visible = false;
    this.greep.renderOrder = 5;
    this.scene.add(this.greep);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.addEventListener("start", () => (this.zelfBewogen = true));
    this.controls.addEventListener("change", () => this.vraagTeken());

    const doek = this.renderer.domElement;
    doek.addEventListener("pointerdown", this.neer);
    doek.addEventListener("pointermove", this.beweeg);
    doek.addEventListener("pointerup", this.op);
    doek.addEventListener("dblclick", this.dubbel);

    this.waarneming = new ResizeObserver(() => this.pasGrootteAan());
    this.waarneming.observe(houder);
    this.pasGrootteAan();
    this.vraagTeken();
  }

  /** Bouwt het model opnieuw op uit de blokken; de kijkhoek blijft staan. */
  private laatste: { blokken: Blok3D[]; kleuren: Record<string, string>; beweging?: Beweging; zijden?: Zijdekleuren; scharnierWeergave?: ScharnierWeergave } = { blokken: [], kleuren: {} };
  /** SZ5: "Half open": elke klep op deze hoek (radialen); null = de schuif "open – dicht" geldt. */
  private vasteHoek: number | null = null;
  private scharnierAan = false;
  /** H16.4, punt 4: penseel aan; bij hover meldt de weergave blok en zijde. */
  private penseel = false;
  onZweef?: (b: Blok3D | null, zijde: Zijde6 | null) => void;
  private scharnierGroepen = new Map<string, { groep: THREE.Group; s: Scharnier }>();
  private ladeGroepen = new Map<string, { groep: THREE.Group; tegen?: THREE.Group; l: Ladebeweging }>();
  private openStand = 0;
  private ladeStand: Record<string, number> = {};

  private vlakPerId = new Map<string, THREE.Mesh>();
  private rood: string[] = [];

  /** KB3: onderdelen die bij de huidige stand botsen, worden rood. */
  zetRood(ids: string[]): void {
    this.rood = ids;
    const set = new Set(ids);
    for (const [id, vlak] of this.vlakPerId) {
      for (const m of [vlak.material].flat() as THREE.MeshStandardMaterial[]) {
        m.userData.basis ??= m.color.getHex();
        m.color.setHex(set.has(id) ? 0xd03030 : (m.userData.basis as number));
      }
    }
    this.vraagTeken();
  }

  /** Camera opnieuw om het model zetten (bijv. na een andere template). */
  herkader(): void {
    this.eersteKeer = true;
    this.zelfBewogen = false;
    this.toon(this.laatste.blokken, this.laatste.kleuren, this.laatste.beweging, this.laatste.zijden, this.laatste.scharnierWeergave);
  }

  /** SZ2: arcering voor een binnenscharnier (schuine strepen in de accentkleur). */
  private static arcering(): THREE.CanvasTexture {
    const doek = document.createElement("canvas");
    doek.width = doek.height = 32;
    const c = doek.getContext("2d")!;
    c.fillStyle = "#ffffff";
    c.fillRect(0, 0, 32, 32);
    c.strokeStyle = "#d6336c";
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

    // Hoofdstuk 9: elk scharnier is een draaipunt (THREE.Group) op zijn as; ouders eerst.
    this.scharnierGroepen.clear();
    this.ladeGroepen.clear();
    const scharnieren = beweging?.scharnieren ?? [];
    const metScharnieren = scharnieren.length > 0;
    const blokNaarScharnier = new Map<string, Scharnier>();
    const gedaan = new Set<string>();
    while (gedaan.size < scharnieren.length) {
      const volgende = scharnieren.find((s) => !gedaan.has(s.id) && (!s.ouder || gedaan.has(s.ouder)));
      if (!volgende) break;
      gedaan.add(volgende.id);
      const groep = new THREE.Group();
      groep.name = `scharnier:${volgende.id}`;
      const ouder = volgende.ouder ? this.scharnierGroepen.get(volgende.ouder) : undefined;
      const basis = ouder ? ouder.s.punt : [0, 0, 0];
      groep.position.set(volgende.punt[0] - basis[0]!, volgende.punt[1] - basis[1]!, volgende.punt[2] - basis[2]!);
      (ouder ? ouder.groep : this.model).add(groep);
      this.scharnierGroepen.set(volgende.id, { groep, s: volgende });
      for (const b of volgende.blokken) blokNaarScharnier.set(b, volgende);
    }
    const blokNaarLade = new Map<string, THREE.Group>();
    for (const l of beweging?.lades ?? []) {
      const groep = new THREE.Group();
      groep.name = `lade:${l.id}`;
      this.model.add(groep);
      for (const b of l.blokken) blokNaarLade.set(b, groep);
      // 8.6 (D7): de tweede kap schuift dezelfde afstand de andere kant op
      let tegen: THREE.Group | undefined;
      if (l.tegen?.length) {
        tegen = new THREE.Group();
        tegen.name = `lade:${l.id}:tegen`;
        this.model.add(tegen);
        for (const b of l.tegen) blokNaarLade.set(b, tegen);
      }
      this.ladeGroepen.set(l.id, tegen ? { groep, tegen, l } : { groep, l });
    }

    const dekselBlokken = blokken.filter((b) => b.groep === "deksel");
    const dekselOm = dekselBlokken.length > 0 ? omhulling(dekselBlokken) : null;
    this.dekselMidden.set(
      0,
      dekselOm ? (dekselOm.min[1] + dekselOm.max[1]) / 2 : 0,
      0,
    );
    this.dekselHoogte = dekselOm ? dekselOm.max[1] - dekselOm.min[1] : 0;

    for (const b of blokken) {
      const maat = new THREE.Vector3(b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]);
      const geometrie = b.prisma ? Weergave.prisma(b) : new THREE.BoxGeometry(maat.x, maat.y, maat.z);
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
            color: gekozenStrook ? KLEUR_SCHARNIER_GEKOZEN : b.groep === "scharnier-binnen" ? 0xffffff : KLEUR_SCHARNIER,
            ...(b.groep === "scharnier-binnen" && !gekozenStrook ? { map: Weergave.arcering() } : {}),
            roughness: 0.8,
            side: THREE.DoubleSide,
          })
        : perZijde && !b.uitzondering && !b.vrij && !b.prisma
          ? ZIJDEN6.map((z) => new THREE.MeshStandardMaterial({ color: perZijde[z] ?? (b.materiaal === "karton" ? KLEUR_KARTON : KLEUR_PAPIER), roughness: 0.9 }))
          : new THREE.MeshStandardMaterial({
              // H19.1: een prisma krijgt één kleur (de eerste beklede zijde), dubbelzijdig
              color: b.prisma && perZijde ? (Object.values(perZijde)[0] ?? basis) : basis,
              roughness: 0.9,
              side: b.prisma ? THREE.DoubleSide : THREE.FrontSide,
            });
      // SZ2: met "Scharnieren" aan is het grijsbord 35 % doorzichtig
      if (this.scharnierAan && !isStrook) {
        for (const m of [materiaal].flat()) {
          m.transparent = true;
          m.opacity = DOORZICHTIG;
          m.depthWrite = false;
        }
      }
      const vlak = new THREE.Mesh(geometrie, materiaal);
      if (isStrook) vlak.renderOrder = 2;
      this.vlakPerId.set(b.id, vlak);
      const rand = new THREE.LineSegments(
        new THREE.EdgesGeometry(geometrie),
        new THREE.LineBasicMaterial({ color: KLEUR_RAND }),
      );
      const deel = new THREE.Group();
      deel.add(vlak, rand);
      deel.name = b.id;
      deel.position.set(
        (b.min[0] + b.max[0]) / 2,
        (b.min[1] + b.max[1]) / 2,
        (b.min[2] + b.max[2]) / 2,
      );
      // SZ2: een strook volgt zijn plaat
      const scharnier = blokNaarScharnier.get(b.volgt ?? b.id);
      const lade = blokNaarLade.get(b.volgt ?? b.id);
      if (scharnier) {
        deel.position.sub(new THREE.Vector3(...scharnier.punt));
        this.scharnierGroepen.get(scharnier.id)!.groep.add(deel);
      } else if (lade) {
        lade.add(deel);
      } else if (b.groep === "deksel" && !metScharnieren) {
        deel.position.sub(this.dekselMidden);
        this.deksel.add(deel);
      } else {
        this.model.add(deel);
      }
    }

    // SZ2: de draaias als stippellijn; een as van een beweging draait mee met zijn ouder
    if (scharnierWeergave?.aan) {
      for (const a of scharnierWeergave.assen) {
        const r = new THREE.Vector3(...a.richting).multiplyScalar(a.lengte / 2 + 6);
        const groep = a.draai ? this.scharnierGroepen.get(a.draai) : undefined;
        const basis = groep ? new THREE.Vector3(0, 0, 0) : new THREE.Vector3(...a.punt);
        const lijn = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([basis.clone().sub(r), basis.clone().add(r)]),
          new THREE.LineDashedMaterial({ color: 0x222222, dashSize: 4, gapSize: 3, depthTest: false }),
        );
        lijn.computeLineDistances();
        lijn.renderOrder = 3;
        lijn.name = "as";
        (groep ? groep.groep : this.model).add(lijn);
      }
    }

    if (blokken.length === 0) return;
    const bak = omhulling(blokken.filter((b) => b.groep !== "deksel"));
    const alles = omhulling(blokken);
    this.dekselOpzij = metScharnieren ? 0 : bak.max[0] - bak.min[0] + 30;
    this.zetDekselStand();
    this.zetOpen(this.openStand);
    for (const [id, f] of Object.entries(this.ladeStand)) this.zetLade(id, f);
    this.tekenGrepen();
    this.zetRood(this.rood);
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
  private kaderIn(): void {
    if (this.kader.straal === 0) return;
    const zacht = this.zacht();
    const midden = this.kader.midden.clone();
    midden.x += (zacht * this.dekselOpzij) / 2;
    const straal = this.kader.straal + (zacht * this.dekselOpzij) / 2;
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.camera.aspect);
    const afstand = (straal * 1.15) / Math.sin(Math.min(vfov, hfov) / 2);
    const richting = new THREE.Vector3(1.6, 1.2, 2.2).normalize();
    this.controls.target.copy(midden);
    this.camera.position.copy(midden).addScaledVector(richting, afstand);
    this.controls.update();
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
      const kegel = new THREE.Mesh(new THREE.ConeGeometry(grootte * 0.4, grootte, 16), new THREE.MeshBasicMaterial({ color: 0xd9822b }));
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

  /** Hoofdstuk 9: schuif "open – dicht" (0 = dicht, 1 = open); kleppen draaien in de goede volgorde. */
  zetOpen(stand: number): void {
    this.openStand = stand;
    const scharnieren = [...this.scharnierGroepen.values()].map((x) => x.s);
    const hoeken = scharnierHoeken(scharnieren, stand);
    for (const { groep, s } of this.scharnierGroepen.values()) {
      // SZ5: "Half open": elke klep op de vaste hoek (niet verder dan helemaal open)
      const hoek = this.vasteHoek !== null ? Math.sign(s.hoek) * Math.min(Math.abs(s.hoek), this.vasteHoek) : (hoeken[s.id] ?? 0);
      groep.setRotationFromAxisAngle(new THREE.Vector3(...s.as), hoek);
    }
    // zolang de gebruiker niet zelf draait: de camera volgt de open vorm (chitsu open is veel breder)
    if (this.scharnierGroepen.size > 0 && !this.zelfBewogen && !this.boven) {
      this.model.updateMatrixWorld(true);
      const doos = new THREE.Box3().setFromObject(this.model);
      if (!doos.isEmpty()) {
        doos.getCenter(this.kader.midden);
        this.kader.straal = doos.getSize(new THREE.Vector3()).length() / 2;
        this.kaderIn();
      }
    }
    this.vraagTeken();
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
    x.groep.position.set(...(x.l.richting.map((r) => r * x.l.afstand * stand) as [number, number, number]));
    x.tegen?.position.set(...(x.l.richting.map((r) => -r * x.l.afstand * stand) as [number, number, number]));
    this.vraagTeken();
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

  private treffer(e: PointerEvent): Blok3D | null {
    return this.trefZijde(e)?.blok ?? null;
  }

  /** Blok en zijde onder de muis (de zijde uit de materiaalgroep van de doos: +x, −x, +y, −y, +z, −z). */
  private trefZijde(e: PointerEvent): { blok: Blok3D; zijde: Zijde6 | null } | null {
    this.straalVan(e);
    const treffers = this.raycaster.intersectObjects(this.model.children, true);
    // SZ3: met "Scharnieren" aan gaan de stroken voor (het grijsbord is doorzichtig)
    if (this.scharnierAan) treffers.sort((x, y) => Number(!Weergave.isStrook(x.object)) - Number(!Weergave.isStrook(y.object)));
    for (const i of treffers) {
      if (!i.object.visible || !(i.object instanceof THREE.Mesh)) continue;
      let o: THREE.Object3D | null = i.object;
      while (o && !this.blokPerId.has(o.name)) o = o.parent;
      if (o) {
        const index = i.face?.materialIndex;
        return { blok: this.blokPerId.get(o.name)!, zijde: index !== undefined ? (ZIJDEN6[index] ?? null) : null };
      }
    }
    return null;
  }

  /** H16.4, punt 5: de kleuren van de zichtbare vlakken in beeld (voor de rooktest). */
  kleurenInBeeld(): string[] {
    const set = new Set<string>();
    this.model.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !o.visible) return;
      for (const m of [o.material].flat()) if (m instanceof THREE.MeshStandardMaterial) set.add(`#${m.color.getHexString()}`);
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
  /** H19.1: prisma rond het midden van zijn omvattende doos (polygoon loodrecht op `as`, geëxtrudeerd). */
  private static prisma(b: Blok3D): THREE.BufferGeometry {
    const { as, punten } = b.prisma!;
    const [a, c] = as === 0 ? [1, 2] : as === 1 ? [0, 2] : [0, 1];
    const m = [0, 1, 2].map((i) => (b.min[i]! + b.max[i]!) / 2);
    const vorm = new THREE.Shape(punten.map(([u, v]) => new THREE.Vector2(u - m[a]!, v - m[c]!)));
    const diepte = b.max[as]! - b.min[as]!;
    const g = new THREE.ExtrudeGeometry(vorm, { depth: diepte, bevelEnabled: false });
    g.translate(0, 0, -diepte / 2);
    // vormvlak (u, v, w) → wereldassen (a, c, as)
    const pos = g.attributes.position!;
    const p = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      p.fromBufferAttribute(pos, i);
      const w = [0, 0, 0];
      w[a] = p.x;
      w[c] = p.y;
      w[as] = p.z;
      pos.setXYZ(i, w[0]!, w[1]!, w[2]!);
    }
    // spiegelen kan de omloop omdraaien: normalen opnieuw en dubbelzijdig tekenen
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
        this.sluitSleep = { blok: greep, start: new THREE.Vector2(e.clientX, e.clientY), perMm: this.schermLangs(w.punt, w.richting) };
        this.controls.enabled = false;
        this.renderer.domElement.setPointerCapture(e.pointerId);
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
      this.klik = { blok: b, x: e.clientX, y: e.clientY, zijde: this.trefZijde(e)?.zijde ?? null };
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
    const l = s.perMm.lengthSq();
    return l > 1e-9 ? muis.dot(s.perMm) / l : 0;
  }

  private beweeg = (e: PointerEvent): void => {
    if (this.sluitSleep) {
      this.onSluiting?.(this.sluitSleep.blok.sleep!, this.sluitDelta(e), false, { fijn: e.altKey, alleen: e.shiftKey });
      return;
    }
    // SG3: hover toont een greep (bolletje) op een pen, lus of lusje
    if (!this.vrij && !this.penseel && !this.boven) {
      const b = this.trefSleep(e);
      const w = b?.sleep ? this.blokInWereld(b.id, b.sleep.as) : null;
      this.greep.visible = w !== null;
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
      return;
    }
    // SL1: de cursor verandert boven een schot
    if (this.boven) {
      const b = this.treffer(e);
      this.renderer.domElement.style.cursor = b?.greep ? (Weergave.as(b) === 0 ? "ew-resize" : "ns-resize") : "";
    }
  };

  private op = (e: PointerEvent): void => {
    if (this.sluitSleep) {
      this.onSluiting?.(this.sluitSleep.blok.sleep!, this.sluitDelta(e), true, { fijn: e.altKey, alleen: e.shiftKey });
      this.sluitSleep = null;
      this.controls.enabled = true;
      return;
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
    if (this.klik && Math.hypot(e.clientX - this.klik.x, e.clientY - this.klik.y) < 4) this.onKies?.(this.klik.blok, this.klik.zijde ?? undefined);
    this.klik = null;
  };

  /** SG6: dubbelklik op de greep = terug naar automatisch (S3). */
  private dubbel = (e: MouseEvent): void => {
    // (de dubbelklik zelf wordt in "neer" herkend; hier alleen de standaardactie tegenhouden)
    if (this.trefSleep(e as PointerEvent)) e.preventDefault();
  };

  zetDeksel(open: boolean): void {
    this.dekselDoel = open ? 1 : 0;
    this.vraagTeken();
  }

  vernietig(): void {
    this.weg = true;
    cancelAnimationFrame(this.frame);
    this.waarneming.disconnect();
    this.controls.dispose();
    const doek = this.renderer.domElement;
    doek.removeEventListener("pointerdown", this.neer);
    doek.removeEventListener("pointermove", this.beweeg);
    doek.removeEventListener("pointerup", this.op);
    doek.removeEventListener("dblclick", this.dubbel);
    this.toon([]);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  /** Open: deksel boogt omhoog, draait een halve slag en ligt ondersteboven naast de bak. */
  private zetDekselStand(): void {
    const zacht = this.zacht();
    const dicht = this.dekselMidden;
    const open = new THREE.Vector3(this.dekselOpzij, this.dekselHoogte / 2, 0);
    this.deksel.position.lerpVectors(dicht, open, zacht);
    this.deksel.position.y += Math.sin(Math.PI * zacht) * this.dekselHoogte * 2;
    this.deksel.rotation.z = -Math.PI * zacht;
  }

  private pasGrootteAan(): void {
    const { clientWidth: b, clientHeight: h } = this.houder;
    if (b === 0 || h === 0) return;
    this.renderer.setSize(b, h, false);
    this.camera.aspect = b / h;
    this.camera.updateProjectionMatrix();
    if (!this.zelfBewogen) this.kaderIn();
    this.vraagTeken();
  }

  /** Alleen tekenen als er iets verandert (zuinig, en snel genoeg zonder grafische kaart). */
  private vraagTeken(): void {
    if (this.frame === 0 && !this.weg) this.frame = requestAnimationFrame(this.teken);
  }

  private teken = (): void => {
    this.frame = 0;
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
    this.renderer.render(this.scene, this.camera);
    if (bezig) this.vraagTeken();
  };
}
