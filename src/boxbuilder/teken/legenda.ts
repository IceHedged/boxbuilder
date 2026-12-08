// H25.8, LY7 (plan 0.8, N46): de legenda-pagina na het voorblad: de drie kanalen (kleur = materiaal, contour =
// actie, arcering = lijm), de pijlen, alle symbolen (3.3), een voorbeeld van een geest, een loep, een richtlijn, een
// maat en de oriëntatiekubus. De voorbeelden zijn echte beelden (beeld.ts), op de schaal van een echt beeld.
import { nieuwBeeld, SYMBOLEN, SYMBOLEN_EXTRA, type Beeld, type BeeldDeel, type Beeldmodel, type PijlSoort } from "../kern/instructie/handeling";
import { KLEUR } from "../kern/instructie/kleur";
import type { Blok3D, Vec3 } from "../kern/ruimte";
import { beeldSvg } from "./beeld";
import { breek, pagina, PAGINA, tekst, type HandleidingTeksten } from "./handleiding";
import { BLAD, kernTekst, tekenInstelling } from "./stapblad";
import { symboolSvg } from "./symbolen";

const doos = (id: string, min: Vec3, max: Vec3, code = ""): Blok3D => ({ id, code, groep: "bak", materiaal: "karton", min, max });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest", extra: Partial<BeeldDeel> = {}): BeeldDeel => ({ blok: b, rol, ...(b.code ? { code: b.code } : {}), ...extra });

/** Een voorbeeldbeeld (passend in zijn kader). */
function voorbeeld(x: Partial<Beeld>): Beeld {
  return nieuwBeeld(0, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "legenda", zin: { sleutel: "" }, ...x });
}

export function legendaPagina(model: Beeldmodel, tk: HandleidingTeksten, papier: { kleur: string; linnen?: boolean }[], voet: string): string {
  const uit: string[] = [];
  uit.push(tekst(BLAD.marge, 14, tk.t("legenda.kop"), 6, 'font-weight="bold"'));
  uit.push(`<path d="M${BLAD.marge} ${BLAD.kop} L${PAGINA.b - BLAD.marge} ${BLAD.kop}" stroke="#222" stroke-width="0.3"/>`);
  const kader = (x: number, y: number, b: number, h: number) => ({ x, y, b, h });
  const teken = (b: Beeld, k: ReturnType<typeof kader>) => beeldSvg(b, { ...tekenInstelling(model, tk, k), letter: false });
  const onder = (k: ReturnType<typeof kader>, t: string) => breek(t, k.b, 3).slice(0, 3).map((r, i) => tekst(k.x, k.y + k.h + 4 + i * 3.9, r, 3));
  const sier = papier.find((p) => !p.linnen)?.kleur ?? "#7fb3d5";
  const linnen = papier.find((p) => p.linnen)?.kleur ?? "#9c8f7a";
  // 1. kanalen: karton, papier, linnen (kleur = materiaal)
  uit.push(tekst(BLAD.marge, 30, tk.t("legenda.kanalen"), 3.6, 'font-weight="bold"'));
  const plaat = doos("P", [0, 0, 0], [60, 2, 40], "A");
  const mat = (kleur: string, soort: "papier" | "linnen") => ({ soort, rol: soort, kleur, vlak: "v", stap: 1 });
  // H29 (bouwplan 0.8.7, blinde lezer D-4): een vierde staal "Vouwkarton" als de handleiding een inzet heeft; zonder
  // inzet staan de drie stalen op hun plaats van 0.8.5 (G1)
  const vouwkarton = model.stappen.flatMap((s) => s.beelden).flatMap((b) => b.delen.flatMap((d) => d.bekleed ?? [])).map((x) => x.materiaal).find((m) => m.soort === "papier" && m.rol === "vouwkarton");
  const [kb, ks] = vouwkarton ? [42, 45] : [56, 60];
  const k1 = kader(BLAD.marge, 33, kb, 40);
  uit.push(teken(voorbeeld({ delen: [deel(plaat)] }), k1), ...onder(k1, tk.t("legenda.karton")));
  const k2 = kader(BLAD.marge + ks, 33, kb, 40);
  uit.push(teken(voorbeeld({ delen: [deel(plaat, "rest", { bekleed: [0, 1, 2, 3, 4, 5].map((index) => ({ index, materiaal: mat(sier, "papier") })) })] }), k2), ...onder(k2, tk.t("legenda.papier")));
  const k3 = kader(BLAD.marge + 2 * ks, 33, kb, 40);
  uit.push(teken(voorbeeld({ delen: [deel(plaat, "rest", { bekleed: [0, 1, 2, 3, 4, 5].map((index) => ({ index, materiaal: mat(linnen, "linnen") })) })] }), k3), ...onder(k3, tk.t("legenda.linnen")));
  if (vouwkarton && vouwkarton.soort === "papier") {
    const k3b = kader(BLAD.marge + 3 * ks, 33, kb, 40);
    uit.push(teken(voorbeeld({ delen: [deel(plaat, "rest", { bekleed: [0, 1, 2, 3, 4, 5].map((index) => ({ index, materiaal: { ...mat(vouwkarton.kleur, "papier"), rol: "vouwkarton" } })) })] }), k3b), ...onder(k3b, tk.t("legenda.vouwkarton")));
  }
  // contour = actie, arcering = lijm, geest = doorzichtig
  const wand = doos("W", [0, 2, 0], [60, 32, 2], "B");
  const bodem = doos("A", [0, 0, 0], [60, 2, 40], "A");
  const k4 = kader(BLAD.marge, 85, 56, 50);
  uit.push(teken(voorbeeld({ delen: [deel(bodem), deel(wand, "actie")] }), k4), ...onder(k4, tk.t("legenda.actie")));
  const k5 = kader(BLAD.marge + 60, 85, 56, 50);
  uit.push(teken(voorbeeld({ delen: [deel(bodem, "gastheer")], lijm: [{ blok: "A", index: 2, punten: [[0, 2, 0], [60, 2, 0], [60, 2, 6], [0, 2, 6]] }] }), k5), ...onder(k5, tk.t("legenda.lijm")));
  const k6 = kader(BLAD.marge + 120, 85, 56, 50);
  const voor = doos("V", [0, 2, 38], [60, 32, 40], "B");
  uit.push(teken(voorbeeld({ delen: [deel(bodem), deel(wand), deel(voor, "rest", { geest: true })], doel: [{ blok: "A", index: 2 }] }), k6), ...onder(k6, tk.t("legenda.geest")));
  // richtlijnen, maat, loep, kubus
  const k7 = kader(BLAD.marge, 150, 56, 35);
  const zweef = doos("W", [0, 20, 0], [60, 50, 2], "B");
  uit.push(
    teken(
      voorbeeld({
        delen: [deel(bodem), deel(zweef, "actie")],
        richtlijnen: [
          { van: [0, 20, 0], naar: [0, 2, 0] },
          { van: [60, 20, 0], naar: [60, 2, 0] },
          { van: [60, 20, 2], naar: [60, 2, 2] },
        ],
        pijlen: [{ soort: "recht", van: [30, 50, 1], naar: [30, 33, 1] }],
      }),
      k7,
    ),
    ...onder(k7, tk.t("legenda.richtlijn")),
  );
  const k8 = kader(BLAD.marge + 60, 150, 56, 35);
  // SH3: een klein voorbeeld, zodat de loep ernaast past
  const a = doos("K1", [0, 0, 0], [20, 2, 20], "K1");
  const b = doos("K2", [23, 0, 0], [40, 2, 20], "K2");
  uit.push(teken(voorbeeld({ delen: [deel(a), deel(b)], maten: [{ van: [20, 2, 20], naar: [23, 2, 20], waarde: 3, naam: "j", hoofd: true }], schaal: 0.4, loep: { midden: [21.5, 2, 20], straal: 13 / (4 * 0.4), vergroting: 4 } }), k8), ...onder(k8, `${tk.t("legenda.maat")} · ${tk.t("legenda.loep")}`));
  const k9 = kader(BLAD.marge + 120, 150, 27, 35);
  const k9b = kader(BLAD.marge + 149, 150, 27, 35);
  uit.push(teken(voorbeeld({ delen: [deel(wand)] }), k9), teken(voorbeeld({ delen: [deel(wand)], omgedraaid: true }), k9b), ...onder({ ...k9, b: 56 }, tk.t("legenda.kubus")));
  // pijlen en symbolen (rechts). Bouwplan 0.8.6, MH9: de dubbele pijl en de nieuwe symbolen alleen als de handleiding ze
  // gebruikt; zonder die staat alles op de plaats van 0.8.5 (G1).
  const beelden = model.stappen.flatMap((s) => s.beelden);
  const extraPijl = beelden.some((b) => b.pijlen.some((p) => p.soort === "heenEnTerug"));
  const extraSym = SYMBOLEN_EXTRA.filter((x) => beelden.some((b) => b.symbolen.some((y) => y.soort === x)));
  const nieuw = extraPijl || extraSym.length > 0;
  const pijlSoorten: PijlSoort[] = ["recht", "boog", "zigzag", "draai", ...(extraPijl ? ["heenEnTerug" as const] : [])];
  const symbolen = [...SYMBOLEN, ...extraSym];
  const pijlStap = nieuw ? 19 : 23;
  const symKop = nieuw ? 33 + pijlSoorten.length * pijlStap + 4 : 132;
  const symStap = nieuw ? Math.min(6.6, (194 - (symKop + 3)) / symbolen.length) : 6.6;
  const symMaat = Math.min(5.6, symStap - 0.6);
  const X = 190;
  uit.push(tekst(X, 30, tk.t("legenda.pijlen"), 3.6, 'font-weight="bold"'));
  const pk = (y: number) => kader(X, y, 34, 22);
  const pijl = (soort: PijlSoort, y: number) => {
    const k = pk(y);
    // BT6a: de pijlen op hun echte grootte (vaste lengte, punt op de as)
    const p =
      soort === "boog"
        ? { soort, van: [0, 2, 30] as Vec3, naar: [0, 40, 0] as Vec3, via: [0, 34, 26] as Vec3 }
        : soort === "draai"
          ? { soort, van: [0, 2, 20] as Vec3, naar: [40, 2, 20] as Vec3, tekst: "180°" }
          : soort === "recht"
            ? { soort, van: [0, 2, 20] as Vec3, naar: [10, 2, 20] as Vec3, vast: "begin" as const }
            : { soort, van: [0, 2, 20] as Vec3, naar: [40, 2, 20] as Vec3 };
    uit.push(beeldSvg(voorbeeld({ pijlen: [p], schaal: 0.3 }), { ...tekenInstelling(model, tk, k), letter: false, klein: true }), tekst(X + 37, y + 12, tk.t(`legenda.pijl${soort[0]!.toUpperCase()}${soort.slice(1)}`), 3));
  };
  pijlSoorten.forEach((p, i) => pijl(p, 33 + i * pijlStap));
  uit.push(tekst(X, symKop, tk.t("legenda.symbolen"), 3.6, 'font-weight="bold"'));
  symbolen.forEach((s, i) => {
    const y = symKop + 3 + i * symStap;
    uit.push(symboolSvg(s, X, y, symMaat, { actie: model.actiekleur, lijm: model.lijmkleur }, s === "drogen" ? kernTekst(tk, "24 u") : s === "herhaal" ? "× 3" : undefined));
    uit.push(tekst(X + 8, y + 4, tk.t(`symbool.${s}`), 3));
  });
  for (const [i, r] of breek(tk.t("legenda.tafel"), 95, 3).entries()) uit.push(tekst(X, 197 + i * 3.9, r, 3, `fill="${KLEUR.lijn}"`));
  uit.push(tekst(BLAD.marge, PAGINA.h - 5, voet, 2.8, 'fill="#555"'));
  return pagina(uit, tk.t("legenda.kop"));
}
