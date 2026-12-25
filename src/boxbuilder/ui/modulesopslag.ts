// H27, 27.31 EG3 (V535; 0.9.6, stap C): de bibliotheek "Eigen modules" op schijf: de dunne laag tussen de kern
// (kern/modulair/eigen-module.ts: lezen, schrijven, export en import als tekst, zonder bijwerkingen) en de bestanden.
// In de app (Tauri): Documenten\Bound\Boxbuilder\Modules\modules.json, naast de papierbibliotheek (PB2; de rechten van
// src-tauri/capabilities/default.json gelden al voor heel Documenten\Bound). In de browser (ontwikkelen, Playwright) en in
// de tests: in het geheugen (`GeheugenBestanden`). De bediening (stap D, V579): ui/eigenmodules.svelte.ts en
// ui/studio/EigenModules.svelte.
import type { Bestanden } from "../../stab/bibliotheek/bibliotheek";
import { hernoemModule, importeerModules, leesModules, metModule, MODULE_BESTAND, MODULE_MAP, moduleIds, nieuweModuleId, schrijfModules, zonderModule, exporteerModules, type EigenModule, type ModuleBibliotheek, type ModuleMelding } from "../kern/modulair/eigen-module";
import type { Weigering } from "../kern/modulair/gereedschap";

const weiger = (code: string): Weigering => ({ reden: `weiger.${code}.reden`, remedie: `weiger.${code}.remedie` });

/** EG3: de naam waaronder een bestand dat niet te lezen is, bewaard blijft vóór de app een nieuw bestand schrijft. */
export const ONLEESBAAR = "modules.onleesbaar.json";

/** De uitkomst van een wijziging: de bibliotheek zoals zij nu op schijf staat, of een weigering (er is niets geschreven). */
export type Opslaguitkomst =
  | {
      bibliotheek: ModuleBibliotheek;
      meldingen: ModuleMelding[];
      module?: EigenModule;
      /** EG3 (stap D; V579): de naam waaronder het bestand dat niet te lezen was, bij deze wijziging bewaard is. */
      onleesbaar?: string;
    }
  | Weigering;

/** EG3: de bibliotheek "Eigen modules" in een map; `fs` is de laag die leest en schrijft (in tests het geheugen). */
export class ModulesOpslag {
  constructor(
    private fs: Bestanden,
    readonly map: string,
  ) {}

  get pad(): string {
    return `${this.map}/${MODULE_BESTAND}`;
  }

  private async tekst(): Promise<string | null> {
    return (await this.fs.bestaat(this.pad)) ? await this.fs.lees(this.pad) : null;
  }

  /** EG3: de bibliotheek lezen. Een bestand dat niet te openen is: een lege bibliotheek met de staat "ongeldig" en de melding. */
  async laad(): Promise<ModuleBibliotheek> {
    try {
      return leesModules(await this.tekst());
    } catch {
      // EG3 (stap D; V579): het bestand is er, maar is niet te openen: de reden en de remedie van `moduleOpslag`
      // (niet "geen versienummer"); een wijziging weigert dan ook met `moduleOpslag` en schrijft niets
      return { ...leesModules("{}"), meldingen: [{ code: "moduleNietGelezen", waarden: { aantal: 0, reden: "opslag" } }] };
    }
  }

  /**
   * EG3: één wijziging: lezen, wijzigen, schrijven. Een bibliotheek van een nieuwere versie wordt niet geschreven
   * (`moduleNieuwer`: er gaat niets verloren). Een bestand dat niet te lezen is, blijft eerst bewaard onder
   * `modules.onleesbaar.json` (of -2, -3 …). De regels die niet gelezen zijn, komen letterlijk terug in het bestand.
   */
  private async wijzig(f: (b: ModuleBibliotheek) => { modules: EigenModule[]; meldingen?: ModuleMelding[]; module?: EigenModule } | Weigering): Promise<Opslaguitkomst> {
    try {
      const oud = await this.tekst();
      const b = leesModules(oud);
      if (b.staat === "nieuwer") return weiger("moduleNieuwer");
      const uit = f(b);
      if ("reden" in uit) return uit;
      await this.fs.maakMap(this.map);
      let onleesbaar: string | undefined;
      if ((b.staat === "geen-json" || b.staat === "ongeldig") && oud !== null) {
        let naam = ONLEESBAAR;
        for (let i = 2; await this.fs.bestaat(`${this.map}/${naam}`); i++) naam = ONLEESBAAR.replace(".json", `-${i}.json`);
        await this.fs.schrijf(`${this.map}/${naam}`, oud);
        onleesbaar = naam;
      }
      const nieuw = schrijfModules(uit.modules, b.overgeslagen);
      await this.fs.schrijf(this.pad, nieuw);
      return { bibliotheek: leesModules(nieuw), meldingen: uit.meldingen ?? [], ...(uit.module ? { module: uit.module } : {}), ...(onleesbaar ? { onleesbaar } : {}) };
    } catch {
      return weiger("moduleOpslag");
    }
  }

  /** EG1: een module in de bibliotheek bewaren; zij krijgt een id dat nog niet in het bestand staat. */
  bewaar(m: EigenModule): Promise<Opslaguitkomst> {
    return this.wijzig((b) => {
      const module = { ...m, id: nieuweModuleId(moduleIds(b)) };
      return { modules: metModule(b.modules, module), module };
    });
  }

  verwijder(id: string): Promise<Opslaguitkomst> {
    return this.wijzig((b) => ({ modules: zonderModule(b.modules, id) }));
  }

  hernoem(id: string, naam: string): Promise<Opslaguitkomst> {
    return this.wijzig((b) => {
      const uit = hernoemModule(b.modules, id, naam);
      return Array.isArray(uit) ? { modules: uit } : uit;
    });
  }

  /** EG3: import van een export (één module of alles): elke gelezen module komt erbij met een nieuw id. */
  importeer(tekst: string): Promise<Opslaguitkomst> {
    return this.wijzig((b) => {
      // de ids van de regels die niet gelezen zijn, blijven bezet
      const bezet = moduleIds(b).filter((id) => !b.modules.some((m) => m.id === id)).map((id) => ({ id }) as EigenModule);
      const uit = importeerModules([...b.modules, ...bezet], tekst);
      return { modules: uit.modules.filter((m) => !bezet.includes(m)), meldingen: uit.meldingen };
    });
  }

  /** EG3: export als JSON: alles, of alleen de modules met deze ids. */
  async exporteer(ids?: readonly string[]): Promise<string> {
    const b = await this.laad();
    return exporteerModules(ids ? b.modules.filter((m) => ids.includes(m.id)) : b.modules);
  }
}

const SLEUTEL = "bound.boxbuilder.modules";
let opslag: Promise<ModulesOpslag> | null = null;

/**
 * EG3, PB2: de opslag van de app: in Tauri de map Documenten\Bound\Boxbuilder\Modules; in de browser het geheugen,
 * bewaard in localStorage (zoals de papierbibliotheek).
 */
export function modulesOpslag(): Promise<ModulesOpslag> {
  opslag ??= (async () => {
    const { inTauri, TauriBestanden } = await import("../../stab/bibliotheek/tauri-bestanden");
    if (inTauri()) {
      const { documentDir, join } = await import("@tauri-apps/api/path");
      const doc = (await documentDir()).replaceAll("\\", "/");
      return new ModulesOpslag(new TauriBestanden(), (await join(doc, ...MODULE_MAP)).replaceAll("\\", "/"));
    }
    const { GeheugenBestanden } = await import("../../stab/bibliotheek/bibliotheek");
    const bewaar = (g: InstanceType<typeof GeheugenBestanden>) => {
      try {
        localStorage.setItem(SLEUTEL, g.naarJson());
      } catch {
        /* te groot of geen opslag: alleen in het geheugen */
      }
    };
    let opgeslagen: string | null = null;
    try {
      opgeslagen = globalThis.localStorage?.getItem(SLEUTEL) ?? null;
    } catch {
      opgeslagen = null;
    }
    return new ModulesOpslag(opgeslagen ? GeheugenBestanden.vanJson(opgeslagen, bewaar) : new GeheugenBestanden(bewaar), MODULE_MAP.join("/"));
  })();
  return opslag;
}

/** Voor de tests: opnieuw beginnen. */
export function vergeetModulesOpslag(): void {
  opslag = null;
}
