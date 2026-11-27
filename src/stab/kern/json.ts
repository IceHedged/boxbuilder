// Plan 0.7, B4/B5: JSON lezen met de volgorde van de sleutels uit het bestand.
// JavaScript zet sleutels die een getal zijn altijd oplopend ("297", "210" → "210", "297"); Python houdt de
// volgorde van het bestand. Die volgorde telt: de eerste maat van een patroon (sizes_of) en de volgorde van
// de gaten van een instance (gelijke stand bij het drukste gat, volgorde van meldingen).

const volgorde = new WeakMap<object, string[]>();

/** De sleutels van een object in de volgorde van het bestand (of de gewone volgorde). */
export function sleutels(o: object): string[] {
  return volgorde.get(o) ?? Object.keys(o);
}

/** Geeft `naar` dezelfde sleutelvolgorde als `van` (na een kopie). */
export function kopieerVolgorde(van: object, naar: object): void {
  const v = volgorde.get(van);
  if (v) volgorde.set(naar, [...v]);
}

/** Zet een volgorde voor een object (bijv. na het samenstellen van een instance). */
export function zetVolgorde(o: object, v: string[]): void {
  const gewoon = Object.keys(o);
  if (gewoon.length === v.length && gewoon.some((k, i) => k !== v[i])) volgorde.set(o, v);
}

/** JSON.parse, maar onthoudt de volgorde van de sleutels waar JavaScript die anders zou geven. */
export function leesJson(tekst: string): unknown {
  // eerst de gewone parser: geeft de juiste foutmeldingen en de waarden
  const waarde: unknown = JSON.parse(tekst);
  // het bestand opnieuw scannen: per object de sleutels in de volgorde van de tekst
  const lijsten = scanSleutels(tekst);
  // koppel de objecten in tekstvolgorde (diepte eerst) aan de gescande lijsten
  let n = 0;
  const koppel = (w: unknown) => {
    if (Array.isArray(w)) w.forEach(koppel);
    else if (w && typeof w === "object") {
      const ks = lijsten[n++] ?? Object.keys(w);
      zetVolgorde(w, ks);
      for (const k of ks) koppel((w as Record<string, unknown>)[k]);
    }
  };
  koppel(waarde);
  return waarde;
}

/** Per object (in tekstvolgorde, diepte eerst) de sleutels zoals ze in de tekst staan. */
function scanSleutels(t: string): string[][] {
  const uit: string[][] = [];
  const stapel: { lijst: string[] | null; verwachtSleutel: boolean }[] = [];
  let i = 0;
  while (i < t.length) {
    const c = t[i]!;
    if (c === '"') {
      let j = i + 1;
      let s = "";
      while (t[j] !== '"') {
        if (t[j] === "\\") {
          s += JSON.parse(`"${t.slice(j, t[j + 1] === "u" ? j + 6 : j + 2)}"`);
          j += t[j + 1] === "u" ? 6 : 2;
        } else s += t[j++];
      }
      const top = stapel[stapel.length - 1];
      if (top?.lijst && top.verwachtSleutel) {
        top.lijst.push(s);
        top.verwachtSleutel = false;
      }
      i = j + 1;
      continue;
    }
    if (c === "{") {
      const lijst: string[] = [];
      uit.push(lijst);
      stapel.push({ lijst, verwachtSleutel: true });
    } else if (c === "[") stapel.push({ lijst: null, verwachtSleutel: false });
    else if (c === "}" || c === "]") stapel.pop();
    else if (c === ",") {
      const top = stapel[stapel.length - 1];
      if (top?.lijst) top.verwachtSleutel = true;
    }
    i++;
  }
  return uit;
}

/** Diepe kopie die de sleutelvolgorde meeneemt. */
export function kloonJson<T>(w: T): T {
  if (Array.isArray(w)) return w.map(kloonJson) as T;
  if (w && typeof w === "object") {
    const uit: Record<string, unknown> = {};
    for (const k of Object.keys(w)) uit[k] = kloonJson((w as Record<string, unknown>)[k]);
    kopieerVolgorde(w, uit);
    return uit as T;
  }
  return w;
}
