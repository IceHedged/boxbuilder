// H27.25 (bouwplan 0.9, ronde 0.9.2, versie 0.9.3, stap D): de bediening van klepstop, valse bodem, schuifdeksel,
// valklep, deurtje in een schot en losse wand. Elke keuze gaat door `pasToe` (MK4); een keuze die een kader breekt, is
// grijs met de reden (MB2).
import { describe, expect, it } from "vitest";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { celOp, type Ruimte } from "../src/boxbuilder/kern/modulair/boom";
import { deurKeuzes, greepKeuzes, vensterKeuzes, klepGereedschap, klepKeuzes, klepstopKeuzes, klepstopLinten, losseWandKeuzes, schuifGereedschap } from "../src/boxbuilder/kern/modulair/bediening";
import { isWeigering, pasToe, type Gereedschap } from "../src/boxbuilder/kern/modulair/gereedschap";
import { voorbeeld, type VoorbeeldNaam } from "../src/boxbuilder/kern/modulair/voorbeelden";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { opbouwBoom, uitElkaar, uitElkaarWeg } from "../src/boxbuilder/kern/modulair/plaats";

const metRuimte = (naam: VoorbeeldNaam, ruimte: Ruimte): Ontwerp => {
  const o = voorbeeld(naam);
  return { ...o, modulair: { ...o.modulair!, ruimte } };
};
const doe = (o: Ontwerp, g: Gereedschap, pad: string): Ontwerp => {
  const uit = pasToe(o, g, pad);
  if (isWeigering(uit)) throw new Error(uit.reden);
  return uit;
};
const reden = (o: Ontwerp, g: Gereedschap, pad: string) => {
  const uit = pasToe(o, g, pad);
  return isWeigering(uit) ? uit.reden : undefined;
};
const niveau = (o: Ontwerp, pad: string) => celOp(o.modulair!, pad)!.niveau;
const vakken = (aandelen: number[], methode: "doorlopend" | "kruis" = "doorlopend"): Ruimte["vakindeling"] => ({ richting: "lengte", methode, rijen: [{ aandeel: 1, vakken: aandelen.map((aandeel) => ({ aandeel })) }] });
const rijen = (methode: "doorlopend" | "kruis" = "doorlopend"): Ruimte["vakindeling"] => ({ richting: "lengte", methode, rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] });

describe("H27.25, MU16, SF1, VZ1: de chips van het dek", () => {
  it("bovenste niveau: Klep · Dekseltje · Schuifdeksel · Dicht; lager: Tussenbodem · Valse bodem", () => {
    expect(klepKeuzes(voorbeeld("luikjes"), "0.0.0").map((k) => k.waarde)).toEqual(["klep", "los", "schuif", "vast"]);
    expect(klepKeuzes(voorbeeld("naaidoos"), "0.0.0").map((k) => k.waarde)).toEqual(["vast", "vals"]);
  });

  it("VZ1: de valse bodem op niveau 1 van de Naaidoos (een losse bak op niveau 2 mag, V324); op het bovenste niveau geweigerd", () => {
    const o = voorbeeld("naaidoos");
    const vals = klepKeuzes(o, "0.0.0").find((k) => k.waarde === "vals")!;
    expect(vals.weigering).toBeUndefined();
    const na = doe(o, vals.gereedschap, "0.0.0");
    expect(niveau(na, "0.0.0").dek).toEqual({ soort: "vals" });
    expect(klepKeuzes(na, "0.0.0").find((k) => k.waarde === "vals")!.aan).toBe(true);
    expect(reden(o, { soort: "dek", dek: { soort: "vals" } }, "0.0.1")).toBe("weiger.valsNiveau.reden");
    // VZ3: geen greep (het lusje), VN1: geen venster
    expect(greepKeuzes(na, "0.0.0", false)).toEqual([]);
    expect(reden(na, { soort: "greep", greep: "knop" }, "0.0.0")).toBe("weiger.greep.reden");
    expect(vensterKeuzes(na, "0.0.0")).toBeNull();
    expect(reden(na, { soort: "venster", aan: true }, "0.0.0")).toBe("weiger.vensterDek.reden");
  });

  it("SF1, V323, V334: het schuifdeksel in het middelste vak van de Doos met luikjes: geen buitenwand aan een korte zijde", () => {
    const k = klepKeuzes(voorbeeld("luikjes"), "0.1.0").find((x) => x.waarde === "schuif")!;
    expect(k.weigering).toBeUndefined();
    // het middelste vak heeft alleen voor en achter een buitenwand: V334 kiest voor
    expect(k.gereedschap).toEqual({ soort: "dek", dek: { soort: "schuif", kant: "voor" } });
  });

  it("SF1, V334: vak 1 van de luikjes schuift naar links (de afgeleide kant rechts is een schot)", () => {
    const o = voorbeeld("luikjes");
    const g = schuifGereedschap(o, "0.0.0");
    expect(g).toEqual({ soort: "dek", dek: { soort: "schuif", kant: "voor" } });
    const na = doe(o, g, "0.0.0");
    expect(niveau(na, "0.0.0").dek?.soort).toBe("schuif");
    // SF3: een greep (lipje, knop; V360: en de duimuitsparing); VN1: geen venster
    expect(greepKeuzes(na, "0.0.0", false).map((k) => k.waarde)).toEqual(["lipje", "knop", "duim"]);
    expect(vensterKeuzes(na, "0.0.0")).toBeNull();
    // de schuifkant: een buitenwand kan, een schot niet (kader schuifKant)
    expect(reden(na, { soort: "dek", dek: { soort: "schuif", kant: "links" } }, "0.0.0")).toBeUndefined();
    expect(reden(na, { soort: "dek", dek: { soort: "schuif", kant: "rechts" } }, "0.0.0")).toBe("weiger.schuifKant.reden");
  });

  it("V344 (zoals LC1 a en MG19): met de basis scharnier of magneet niet naar achter (de rug van de kast)", () => {
    for (const basis of ["scharnier", "magneet"] as const) {
      const o = doe(voorbeeld("luikjes"), { soort: "basis", basis }, "");
      expect(reden(o, { soort: "dek", dek: { soort: "schuif", kant: "achter" } }, "0.0.0"), basis).toBe("weiger.schuifKant.reden");
      expect(schuifGereedschap(o, "0.0.0"), basis).toEqual({ soort: "dek", dek: { soort: "schuif", kant: "voor" } });
    }
    // de basis bak: achter kan
    expect(reden(voorbeeld("luikjes"), { soort: "dek", dek: { soort: "schuif", kant: "achter" } }, "0.0.0")).toBeUndefined();
  });
});

describe("H27.25, KT1, VL2: de klepstop", () => {
  it("KT1: een klep krijgt een klepstop; de hoek 90–120 (anders geweigerd); de linten 1 of 2", () => {
    const o = voorbeeld("luikjes");
    const ks = klepstopKeuzes(o, "0.0.0")!;
    expect(ks.aan.aan).toBe(false);
    expect(ks.hoek).toEqual({ waarde: 100, vrij: false });
    const aan = doe(o, ks.aan.gereedschap, "0.0.0");
    expect(niveau(aan, "0.0.0").dek?.klepstop).toEqual({});
    const k2 = klepstopKeuzes(aan, "0.0.0")!;
    expect(k2.aan.aan).toBe(true);
    expect(k2.linten.map((l) => l.waarde)).toEqual(["1", "2"]);
    const een = doe(aan, k2.linten[0]!.gereedschap, "0.0.0");
    expect(niveau(een, "0.0.0").dek?.klepstop).toEqual({ linten: 1 });
    expect(reden(aan, { soort: "klepstop", klepstop: { hoek: 130 } }, "0.0.0")).toBe("weiger.klepstopBereik.reden");
    expect(reden(aan, { soort: "klepstop", klepstop: { hoek: 89 } }, "0.0.0")).toBe("weiger.klepstopBereik.reden");
    const hoek = doe(aan, { soort: "klepstop", klepstop: { hoek: 95 } }, "0.0.0");
    expect(klepstopKeuzes(hoek, "0.0.0")!.hoek).toEqual({ waarde: 95, vrij: true });
    // uit: het veld weg (G21: zoals 0.8.8)
    expect(niveau(doe(hoek, { soort: "klepstop", klepstop: null }, "0.0.0"), "0.0.0").dek).toEqual({ soort: "klep" });
    // KP3: de klep een andere scharnierzijde: de klepstop blijft
    expect(niveau(doe(hoek, klepGereedschap(hoek, "0.0.0", "klep", "links"), "0.0.0"), "0.0.0").dek).toEqual({ soort: "klep", kant: "links", klepstop: { hoek: 95 } });
  });

  it("KT1: een dekseltje en een cel zonder klep hebben geen klepstop", () => {
    expect(klepstopKeuzes(voorbeeld("theedoos"), "0.0.0")).toBeUndefined();
    expect(reden(voorbeeld("theedoos"), { soort: "klepstop", klepstop: {} }, "0.0.0")).toBe("weiger.klepstopKlep.reden");
  });

  it("KT1: het deksel van de scharnierdoos (pad \"\"); bij de basis bak niet", () => {
    const o = voorbeeld("naaidoos");
    expect(klepstopKeuzes(o, "")!.aan.aan).toBe(false);
    expect(doe(o, { soort: "klepstop", klepstop: { linten: 2 } }, "").modulair!.klepstop).toEqual({ linten: 2 });
    expect(klepstopKeuzes(voorbeeld("leeg"), "")).toBeUndefined();
    expect(reden(voorbeeld("leeg"), { soort: "klepstop", klepstop: {} }, "")).toBe("weiger.klepstopKlep.reden");
  });

  it("VL1, VL2: de valklep (scharnier onder) heeft standaard een klepstop (90°); uit = \"geen\"", () => {
    const o = voorbeeld("luikjes");
    const dk = deurKeuzes(o, "0.2.0");
    expect(dk.scharnieren.map((k) => k.waarde)).toEqual(["links", "rechts", "onder", "boven"]);
    const onder = doe(o, dk.scharnieren[2]!.gereedschap, "0.2.0");
    expect(niveau(onder, "0.2.0").deur?.scharnier).toBe("onder");
    const ks = klepstopKeuzes(onder, "0.2.0")!;
    expect(ks.valklep).toBe(true);
    expect(ks.aan.aan).toBe(true);
    expect(ks.hoek.waarde).toBe(90);
    const zonder = doe(onder, ks.aan.gereedschap, "0.2.0");
    expect(niveau(zonder, "0.2.0").deur?.klepstop).toBe("geen");
    const weer = doe(zonder, klepstopKeuzes(zonder, "0.2.0")!.aan.gereedschap, "0.2.0");
    expect(niveau(weer, "0.2.0").deur?.klepstop).toBeUndefined();
    // een deurtje links of rechts heeft geen klepstop
    expect(klepstopKeuzes(o, "0.2.0")).toBeUndefined();
  });
});

describe("H27.25, KT1, KT3, VL2: de linten in 3D (klepstopLinten)", () => {
  it("de klep van vak 1: één lint aan het scharnier klep.0.0.0; de valklep: twee aan deurtje.0.2.0; zonder klepstop geen", () => {
    const o = voorbeeld("luikjes");
    expect(klepstopLinten(berekenTemplate(o))).toEqual([]);
    const klep = klepstopLinten(berekenTemplate(doe(o, { soort: "klepstop", klepstop: {} }, "0.0.0")));
    expect(klep.map((l) => l.draai)).toEqual(["klep.0.0.0"]);
    // KT2: het punt op de klep ligt onder de klep (de onderkant van KL1a, y 69,1); het punt op de zijkant eronder
    expect(klep[0]!.klep[1]).toBeCloseTo(69.1, 6);
    expect(klep[0]!.zijkant[1]).toBeLessThan(klep[0]!.klep[1]);
    const val = klepstopLinten(berekenTemplate(doe(o, { soort: "deur", scharnier: "onder" }, "0.2.0")));
    expect(val.map((l) => l.draai)).toEqual(["deurtje.0.2.0", "deurtje.0.2.0"]);
  });
});

describe("27.26 V349 (stap G, O-093-6): het lint van de klepstop van de basis scharnier in 3D", () => {
  it("de Naaidoos (K3 250,5 breed): twee linten aan het scharnier K3; de basis magneet ook aan K3 (V356, O-093-13)", () => {
    const o = voorbeeld("naaidoos");
    expect(o.modulair!.basis).toBe("scharnier");
    const l = klepstopLinten(berekenTemplate(doe(o, { soort: "klepstop", klepstop: {} }, "")));
    expect(l.map((x) => x.draai)).toEqual(["K3", "K3"]);
    expect(l[0]!.zijkant[1]).toBeLessThan(l[0]!.klep[1]);
    const m = voorbeeld("magneetLade");
    expect(m.modulair!.basis).toBe("magneet");
    expect(new Set(klepstopLinten(berekenTemplate(doe(m, { soort: "klepstop", klepstop: {} }, ""))).map((x) => x.draai))).toEqual(new Set(["K3"]));
  });
});

describe("27.26 V351 (stap G, O-093-10): het anker van het lint van de valklep ligt op het karton ernaast", () => {
  it("de Doos met luikjes, vak 3, valklep onder: het punt op de zijkant ligt op een kartonvlak, buiten de klep", () => {
    const r = berekenTemplate(doe(voorbeeld("luikjes"), { soort: "deur", scharnier: "onder" }, "0.2.0"));
    const l = klepstopLinten(r);
    expect(l.length).toBe(2);
    const klep = r.blokken.find((b) => b.id === "DE1a")!;
    for (const x of l) {
      expect(x.zijkant[0] < klep.min[0] || x.zijkant[0] > klep.max[0]).toBe(true);
      const raakt = r.blokken.some((b) => (b.materiaal ?? "karton") === "karton" && b.id !== "DE1a" && (Math.abs(b.min[0] - x.zijkant[0]) < 1e-6 || Math.abs(b.max[0] - x.zijkant[0]) < 1e-6) && b.min[1] <= x.zijkant[1] && x.zijkant[1] <= b.max[1] && b.min[2] <= x.zijkant[2] && x.zijkant[2] <= b.max[2]);
      expect(raakt).toBe(true);
    }
  });
});

describe("27.26 O-093-7 (stap G): de losse wand staat in Opbouw", () => {
  it("in de doos en in een losse bak, vóór de vakken, met het nummer van haar schot", () => {
    const o = metRuimte("leeg", { vakindeling: rijen(), inhoud: { "0.0": [{ module: { soort: "bak", ruimte: { vakindeling: rijen(), inhoud: {}, losseWanden: [0] } } }] }, losseWanden: [0] });
    const boom = opbouwBoom(o);
    expect(boom.kinderen[0]).toEqual({ soort: "wand", nummer: 1, kinderen: [] });
    const bak = boom.kinderen[1]!.kinderen[0]!.kinderen[0]!;
    expect(bak.soort).toBe("bak");
    expect(bak.kinderen[0]).toEqual({ soort: "wand", nummer: 1, pad: "0.0.0", kinderen: [] });
    expect(opbouwBoom(voorbeeld("luikjes")).kinderen.some((k) => k.soort === "wand")).toBe(false);
  });
});

describe("H27.25, DH1: het deurtje in een schot", () => {
  const twee = () => {
    const o = metRuimte("leeg", { vakindeling: vakken([2, 1]), inhoud: { "0.1": [{ dek: { soort: "vast" } }] } });
    return doe(o, { soort: "deur" }, "0.1.0");
  };

  it("de schakelaar In het schot zet het deurtje in het schot naar de cel ervoor; terug: weer een buitenwand", () => {
    const o = twee();
    // DT1, V35: voor en achter staan de steunen van de dichte bovenkant (drager kort): de eerste wand die kan is rechts
    expect(niveau(o, "0.1.0").deur).toEqual({ kant: "rechts", scharnier: "links" });
    const dk = deurKeuzes(o, "0.1.0");
    expect(dk.schot?.aan).toBe(false);
    expect(dk.schot?.weigering).toBeUndefined();
    const schot = doe(o, dk.schot!.gereedschap, "0.1.0");
    expect(niveau(schot, "0.1.0").deur).toEqual({ kant: "links", scharnier: "links", schot: true });
    expect(deurKeuzes(schot, "0.1.0").schot?.aan).toBe(true);
    // in het schot: een buitenwand is geen keuze
    expect(deurKeuzes(schot, "0.1.0").kanten.find((k) => k.waarde === "voor")!.weigering?.reden).toBe("weiger.deurSchotGeen.reden");
    const terug = doe(schot, deurKeuzes(schot, "0.1.0").schot!.gereedschap, "0.1.0");
    expect(niveau(terug, "0.1.0").deur).toEqual({ kant: "rechts", scharnier: "links" });
  });

  it("DH4: met gelijke vakken is de cel ervoor te ondiep: grijs met de reden; DH2: bij kruis ook", () => {
    const o = doe(metRuimte("leeg", { vakindeling: vakken([1, 1]), inhoud: { "0.1": [{ dek: { soort: "vast" } }] } }), { soort: "deur" }, "0.1.0");
    expect(deurKeuzes(o, "0.1.0").schot?.weigering?.reden).toBe("weiger.deurSchotCel.reden");
    const kruis = doe(metRuimte("leeg", { vakindeling: vakken([2, 1], "kruis"), inhoud: { "0.1": [{ dek: { soort: "vast" } }] } }), { soort: "deur" }, "0.1.0");
    expect(deurKeuzes(kruis, "0.1.0").schot?.weigering?.reden).toBe("weiger.deurSchotKruis.reden");
  });

  it("VL1: een valklep in een schot wordt geweigerd", () => {
    const schot = doe(twee(), { soort: "deur", schot: true }, "0.1.0");
    expect(deurKeuzes(schot, "0.1.0").scharnieren.find((k) => k.waarde === "onder")!.weigering?.reden).toBe("weiger.valklepSchot.reden");
  });
});

describe("H27.25, LW1: de losse wand", () => {
  it("één schakelaar per doorlopend schot tussen twee rijen; aan en uit (uit: het veld weg, G21)", () => {
    const o = metRuimte("leeg", { vakindeling: rijen(), inhoud: {} });
    const lw = losseWandKeuzes(o, "");
    expect(lw.map((k) => [k.waarde, k.aan, k.weigering])).toEqual([["1", false, undefined]]);
    const aan = doe(o, lw[0]!.gereedschap, "");
    expect(aan.modulair!.ruimte.losseWanden).toEqual([0]);
    expect(losseWandKeuzes(aan, "")[0]!.aan).toBe(true);
    const uit = doe(aan, losseWandKeuzes(aan, "")[0]!.gereedschap, "");
    expect("losseWanden" in uit.modulair!.ruimte).toBe(false);
    expect(reden(o, { soort: "losseWand", wand: 1, aan: true }, "")).toBe("weiger.losseWandGeen.reden");
  });

  it("één rij: geen schakelaar; kruis of een kort schot ertegen: grijs met de reden", () => {
    expect(losseWandKeuzes(voorbeeld("luikjes"), "")).toEqual([]);
    expect(losseWandKeuzes(metRuimte("leeg", { vakindeling: rijen("kruis"), inhoud: {} }), "")[0]!.weigering?.reden).toBe("weiger.losseWandKruis.reden");
    const kort: Ruimte["vakindeling"] = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }, { aandeel: 1 }] }, { aandeel: 1, vakken: [{ aandeel: 1 }] }] };
    expect(losseWandKeuzes(metRuimte("leeg", { vakindeling: kort, inhoud: {} }), "")[0]!.weigering?.reden).toBe("weiger.losseWandSchot.reden");
  });

  it("een losse wand in een losse bak (pad van de cel met de bak)", () => {
    const o = voorbeeld("naaidoos");
    const bak = doe(o, { soort: "vakken", bewerking: { soort: "rij-erbij" } }, "0.0.1");
    const lw = losseWandKeuzes(bak, "0.0.1");
    expect(lw.length).toBe(1);
    const aan = doe(bak, lw[0]!.gereedschap, "0.0.1");
    const ruimte = (celOp(aan.modulair!, "0.0.1")!.niveau.module as { ruimte: Ruimte }).ruimte;
    expect(ruimte.losseWanden).toEqual([0]);
  });
});

describe("H27.25, LW2, MU9: Uit elkaar met een losse wand", () => {
  const y = (r: ReturnType<typeof berekenTemplate>, f: number, id: string) => uitElkaar(r, r.blokken, f).find((b) => b.id === id)!.min[1];

  it("de wand stijgt uit haar sleuven (met haar lusje) tot 12 boven de rand van de doos; de geleiders blijven staan", () => {
    const r = berekenTemplate(doe(metRuimte("leeg", { vakindeling: rijen(), inhoud: {} }), { soort: "losseWand", wand: 0, aan: true }, ""));
    const wand = r.blokken.find((b) => b.id === "TW1a")!;
    const rand = Math.max(...r.blokken.filter((b) => b.groep === "bak").map((b) => b.max[1]));
    expect(uitElkaarWeg(r)).toBeCloseTo(rand - wand.min[1] + 12, 9);
    expect(y(r, 1, "TW1a")).toBeCloseTo(rand + 12, 9);
    expect(y(r, 1, "lusjeLint.TW1a.rand") - r.blokken.find((b) => b.id === "lusjeLint.TW1a.rand")!.min[1]).toBeCloseTo(uitElkaarWeg(r), 9);
    expect(y(r, 1, "GW1a")).toBe(r.blokken.find((b) => b.id === "GW1a")!.min[1]);
  });

  it("in een losse bak: de wand en haar geleiders gaan mee met de bak; de wand stijgt daarna verder", () => {
    const binnen: Ruimte = { vakindeling: rijen(), inhoud: {}, losseWanden: [0] };
    const o = metRuimte("leeg", { vakindeling: vakken([1]), inhoud: { "0.0": [{ module: { soort: "bak", ruimte: binnen } }] } });
    const r = berekenTemplate(o);
    const bak = r.modulair!.bakken[0]!.exemplaren[0]!;
    const wand = r.blokken.find((b) => b.id === "TW1a")!;
    const rand = Math.max(...r.blokken.filter((b) => b.groep === "bak").map((b) => b.max[1]));
    const wegBak = rand - bak.min[1] + 12;
    const wegWand = bak.max[1] - wand.min[1] + 12;
    expect(y(r, 1, "GW1a") - r.blokken.find((b) => b.id === "GW1a")!.min[1]).toBeCloseTo(wegBak, 9);
    expect(y(r, 1, "TW1a") - wand.min[1]).toBeCloseTo(wegBak + wegWand, 9);
  });
});
